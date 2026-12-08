#!/usr/bin/env python3
"""
Zero-dependency Python 3.12 stdlib sync & PIN auth API for cemyildiz.net/erasmus.

Bind: 127.0.0.1:3210 (configurable via ERASMUS_HOST, ERASMUS_PORT)
Storage: SQLite in WAL mode (ERASMUS_DB_PATH)
Auth: 4-digit PIN hashed with scrypt (16-byte salt), 5-attempt / 15-min lockout (429),
      SHA-256 hashed bearer session tokens, and X-Proxy-Secret verification.
"""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import re
import secrets
import signal
import sqlite3
import sys
import threading
import time
from contextlib import contextmanager
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

DEFAULT_HOST = "127.0.0.1"
DEFAULT_PORT = 3210
DEFAULT_DB_PATH = "/var/lib/erasmus-api/erasmus.db"

PIN_RE = re.compile(r"^\d{4}$")
MAX_FAILED_ATTEMPTS = 5
LOCKOUT_SECONDS = 15 * 60  # 15 minutes
SESSION_TTL_SECONDS = 30 * 24 * 60 * 60  # 30 days
MAX_BODY_BYTES = 2 * 1024 * 1024  # 2 MiB

SCRYPT_N = 16384
SCRYPT_R = 8
SCRYPT_P = 1
SCRYPT_DKLEN = 32


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def hash_pin(pin: str, salt_hex: str) -> str:
    salt = bytes.fromhex(salt_hex)
    derived = hashlib.scrypt(
        pin.encode("utf-8"),
        salt=salt,
        n=SCRYPT_N,
        r=SCRYPT_R,
        p=SCRYPT_P,
        dklen=SCRYPT_DKLEN,
    )
    return derived.hex()


def hash_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


class ErasmusStore:
    """Thread-safe SQLite WAL store for PIN auth, sessions, and app state."""

    def __init__(self, db_path: str) -> None:
        self.db_path = db_path
        self._lock = threading.RLock()
        if db_path != ":memory:":
            Path(db_path).parent.mkdir(parents=True, exist_ok=True)
        self._init_schema()

    @contextmanager
    def _connect(self):
        conn = sqlite3.connect(self.db_path, timeout=5.0)
        try:
            conn.row_factory = sqlite3.Row
            conn.execute("PRAGMA journal_mode=WAL;")
            conn.execute("PRAGMA synchronous=NORMAL;")
            conn.execute("PRAGMA foreign_keys=ON;")
            conn.execute("PRAGMA busy_timeout=5000;")
            with conn:
                yield conn
        finally:
            conn.close()

    def _init_schema(self) -> None:
        with self._lock, self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS auth_config (
                    id INTEGER PRIMARY KEY CHECK (id = 1),
                    pin_salt TEXT NOT NULL,
                    pin_hash TEXT NOT NULL,
                    failed_attempts INTEGER NOT NULL DEFAULT 0,
                    locked_until INTEGER,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS sessions (
                    token_hash TEXT PRIMARY KEY,
                    created_at INTEGER NOT NULL,
                    expires_at INTEGER NOT NULL,
                    last_used_at INTEGER NOT NULL
                );

                CREATE TABLE IF NOT EXISTS app_state (
                    id INTEGER PRIMARY KEY CHECK (id = 1),
                    revision INTEGER NOT NULL DEFAULT 0,
                    payload_json TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                """
            )

    def check_health(self) -> dict[str, Any]:
        with self._lock, self._connect() as conn:
            conn.execute("SELECT 1").fetchone()
            mode_row = conn.execute("PRAGMA journal_mode;").fetchone()
            journal_mode = mode_row[0] if mode_row else "unknown"
        return {
            "ok": True,
            "service": "erasmus-api",
            "storage": "sqlite",
            "journalMode": journal_mode,
            "time": utc_now_iso(),
        }

    def _prune_expired_sessions(self, conn: sqlite3.Connection, now_ts: int) -> None:
        conn.execute("DELETE FROM sessions WHERE expires_at <= ?", (now_ts,))

    def _create_session(self, conn: sqlite3.Connection, now_ts: int) -> str:
        raw_token = secrets.token_urlsafe(32)
        tok_hash = hash_token(raw_token)
        expires_at = now_ts + SESSION_TTL_SECONDS
        conn.execute(
            """
            INSERT INTO sessions (token_hash, created_at, expires_at, last_used_at)
            VALUES (?, ?, ?, ?)
            """,
            (tok_hash, now_ts, expires_at, now_ts),
        )
        return raw_token

    def validate_session(self, raw_token: str | None, now_ts: int | None = None) -> bool:
        if not raw_token:
            return False
        now = int(time.time()) if now_ts is None else now_ts
        tok_hash = hash_token(raw_token)
        with self._lock, self._connect() as conn:
            self._prune_expired_sessions(conn, now)
            row = conn.execute(
                "SELECT expires_at FROM sessions WHERE token_hash = ?",
                (tok_hash,),
            ).fetchone()
            if not row or int(row["expires_at"]) <= now:
                return False
            conn.execute(
                "UPDATE sessions SET last_used_at = ? WHERE token_hash = ?",
                (now, tok_hash),
            )
            return True

    def auth_status(self, raw_token: str | None, now_ts: int | None = None) -> dict[str, Any]:
        now = int(time.time()) if now_ts is None else now_ts
        with self._lock, self._connect() as conn:
            self._prune_expired_sessions(conn, now)
            auth_row = conn.execute(
                "SELECT locked_until FROM auth_config WHERE id = 1"
            ).fetchone()
            initialized = auth_row is not None
            locked_until = None
            if auth_row and auth_row["locked_until"] is not None:
                lu = int(auth_row["locked_until"])
                if lu > now:
                    locked_until = lu

            authenticated = False
            if raw_token:
                tok_hash = hash_token(raw_token)
                sess = conn.execute(
                    "SELECT expires_at FROM sessions WHERE token_hash = ?",
                    (tok_hash,),
                ).fetchone()
                if sess and int(sess["expires_at"]) > now:
                    authenticated = True

        return {
            "initialized": initialized,
            "authenticated": authenticated,
            "lockedUntil": locked_until,
        }

    def setup_pin(self, pin: str, now_ts: int | None = None) -> tuple[int, dict[str, Any]]:
        if not isinstance(pin, str) or not PIN_RE.match(pin):
            return HTTPStatus.BAD_REQUEST, {
                "error": "invalid_pin",
                "message": "PIN must be exactly 4 digits.",
            }

        now = int(time.time()) if now_ts is None else now_ts
        now_iso = utc_now_iso()
        salt_hex = secrets.token_bytes(16).hex()
        pin_hash = hash_pin(pin, salt_hex)

        with self._lock, self._connect() as conn:
            existing = conn.execute("SELECT id FROM auth_config WHERE id = 1").fetchone()
            if existing is not None:
                return HTTPStatus.CONFLICT, {"error": "already_initialized"}

            conn.execute(
                """
                INSERT INTO auth_config (
                    id, pin_salt, pin_hash, failed_attempts, locked_until, created_at, updated_at
                ) VALUES (1, ?, ?, 0, NULL, ?, ?)
                """,
                (salt_hex, pin_hash, now_iso, now_iso),
            )
            raw_token = self._create_session(conn, now)

        return HTTPStatus.CREATED, {
            "ok": True,
            "initialized": True,
            "authenticated": True,
            "token": raw_token,
        }

    def login_pin(
        self, pin: str, now_ts: int | None = None
    ) -> tuple[int, dict[str, Any], dict[str, str]]:
        now = int(time.time()) if now_ts is None else now_ts
        with self._lock, self._connect() as conn:
            row = conn.execute(
                """
                SELECT pin_salt, pin_hash, failed_attempts, locked_until
                FROM auth_config WHERE id = 1
                """
            ).fetchone()
            if row is None:
                return HTTPStatus.BAD_REQUEST, {"error": "not_initialized"}, {}

            locked_until = row["locked_until"]
            if locked_until is not None and int(locked_until) > now:
                retry_after = int(locked_until) - now
                return (
                    HTTPStatus.TOO_MANY_REQUESTS,
                    {
                        "error": "too_many_attempts",
                        "lockedUntil": int(locked_until),
                        "retryAfter": retry_after,
                    },
                    {"Retry-After": str(retry_after)},
                )

            if not isinstance(pin, str) or not PIN_RE.match(pin):
                return (
                    HTTPStatus.BAD_REQUEST,
                    {
                        "error": "invalid_pin",
                        "message": "PIN must be exactly 4 digits.",
                    },
                    {},
                )

            candidate_hash = hash_pin(pin, row["pin_salt"])
            if not hmac.compare_digest(candidate_hash, row["pin_hash"]):
                # If an old lockout already expired, start counting fresh from 0
                base_attempts = (
                    0
                    if (locked_until is not None and int(locked_until) <= now)
                    else int(row["failed_attempts"])
                )
                failed_attempts = base_attempts + 1
                now_iso = utc_now_iso()
                if failed_attempts >= MAX_FAILED_ATTEMPTS:
                    new_locked_until = now + LOCKOUT_SECONDS
                    conn.execute(
                        """
                        UPDATE auth_config
                        SET failed_attempts = ?, locked_until = ?, updated_at = ?
                        WHERE id = 1
                        """,
                        (failed_attempts, new_locked_until, now_iso),
                    )
                    return (
                        HTTPStatus.TOO_MANY_REQUESTS,
                        {
                            "error": "too_many_attempts",
                            "lockedUntil": new_locked_until,
                            "retryAfter": LOCKOUT_SECONDS,
                        },
                        {"Retry-After": str(LOCKOUT_SECONDS)},
                    )

                conn.execute(
                    """
                    UPDATE auth_config
                    SET failed_attempts = ?, locked_until = NULL, updated_at = ?
                    WHERE id = 1
                    """,
                    (failed_attempts, now_iso),
                )
                return (
                    HTTPStatus.UNAUTHORIZED,
                    {
                        "error": "invalid_credentials",
                        "attemptsRemaining": MAX_FAILED_ATTEMPTS - failed_attempts,
                    },
                    {},
                )

            # Successful login: reset failure counters and issue session token
            now_iso = utc_now_iso()
            conn.execute(
                """
                UPDATE auth_config
                SET failed_attempts = 0, locked_until = NULL, updated_at = ?
                WHERE id = 1
                """,
                (now_iso,),
            )
            self._prune_expired_sessions(conn, now)
            raw_token = self._create_session(conn, now)

        return (
            HTTPStatus.OK,
            {
                "ok": True,
                "authenticated": True,
                "token": raw_token,
            },
            {},
        )

    def logout(self, raw_token: str | None) -> dict[str, Any]:
        if raw_token:
            tok_hash = hash_token(raw_token)
            with self._lock, self._connect() as conn:
                conn.execute("DELETE FROM sessions WHERE token_hash = ?", (tok_hash,))
        return {"ok": True, "authenticated": False}

    def get_state(self) -> dict[str, Any]:
        with self._lock, self._connect() as conn:
            row = conn.execute(
                "SELECT revision, payload_json, updated_at FROM app_state WHERE id = 1"
            ).fetchone()
            if row is None:
                return {"revision": 0, "updatedAt": None, "state": None}
            return {
                "revision": int(row["revision"]),
                "updatedAt": row["updated_at"],
                "state": json.loads(row["payload_json"]),
            }

    def put_state(
        self, state_payload: Any, expected_revision: Any = None
    ) -> tuple[int, dict[str, Any]]:
        if not isinstance(state_payload, dict):
            return HTTPStatus.BAD_REQUEST, {
                "error": "invalid_state",
                "message": "state must be a JSON object.",
            }

        if expected_revision is not None and (
            isinstance(expected_revision, bool) or not isinstance(expected_revision, int)
        ):
            return HTTPStatus.BAD_REQUEST, {
                "error": "invalid_revision",
                "message": "expectedRevision must be an integer.",
            }

        serialized = json.dumps(state_payload, ensure_ascii=False, separators=(",", ":"))
        now_iso = utc_now_iso()

        with self._lock, self._connect() as conn:
            row = conn.execute(
                "SELECT revision, payload_json, updated_at FROM app_state WHERE id = 1"
            ).fetchone()
            current_rev = int(row["revision"]) if row is not None else 0

            if expected_revision is not None and expected_revision != current_rev:
                return HTTPStatus.CONFLICT, {
                    "error": "revision_conflict",
                    "revision": current_rev,
                    "updatedAt": row["updated_at"] if row is not None else None,
                    "state": json.loads(row["payload_json"]) if row is not None else None,
                }

            new_rev = current_rev + 1
            if row is None:
                conn.execute(
                    """
                    INSERT INTO app_state (id, revision, payload_json, updated_at)
                    VALUES (1, ?, ?, ?)
                    """,
                    (new_rev, serialized, now_iso),
                )
            else:
                conn.execute(
                    """
                    UPDATE app_state
                    SET revision = ?, payload_json = ?, updated_at = ?
                    WHERE id = 1
                    """,
                    (new_rev, serialized, now_iso),
                )

        return HTTPStatus.OK, {
            "ok": True,
            "revision": new_rev,
            "updatedAt": now_iso,
            "state": state_payload,
        }

    def export_data(self) -> dict[str, Any]:
        current = self.get_state()
        return {
            "version": 1,
            "service": "erasmus-api",
            "exportedAt": utc_now_iso(),
            "revision": current["revision"],
            "updatedAt": current["updatedAt"],
            "state": current["state"],
        }

    def import_data(self, state_payload: Any, mode: str = "replace") -> tuple[int, dict[str, Any]]:
        if mode not in ("replace", "merge"):
            return HTTPStatus.BAD_REQUEST, {
                "error": "invalid_mode",
                "message": "mode must be 'replace' or 'merge'.",
            }
        if not isinstance(state_payload, dict):
            return HTTPStatus.BAD_REQUEST, {
                "error": "invalid_state",
                "message": "state must be a JSON object.",
            }

        now_iso = utc_now_iso()
        with self._lock, self._connect() as conn:
            row = conn.execute(
                "SELECT revision, payload_json FROM app_state WHERE id = 1"
            ).fetchone()
            current_rev = int(row["revision"]) if row is not None else 0

            if mode == "merge" and row is not None:
                existing = json.loads(row["payload_json"])
                if isinstance(existing, dict):
                    merged = {**existing, **state_payload}
                else:
                    merged = state_payload
            else:
                merged = state_payload

            new_rev = current_rev + 1
            serialized = json.dumps(merged, ensure_ascii=False, separators=(",", ":"))
            if row is None:
                conn.execute(
                    """
                    INSERT INTO app_state (id, revision, payload_json, updated_at)
                    VALUES (1, ?, ?, ?)
                    """,
                    (new_rev, serialized, now_iso),
                )
            else:
                conn.execute(
                    """
                    UPDATE app_state
                    SET revision = ?, payload_json = ?, updated_at = ?
                    WHERE id = 1
                    """,
                    (new_rev, serialized, now_iso),
                )

        return HTTPStatus.OK, {
            "ok": True,
            "mode": mode,
            "revision": new_rev,
            "updatedAt": now_iso,
            "state": merged,
        }


class ErasmusHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True

    def __init__(
        self,
        server_address: tuple[str, int],
        store: ErasmusStore,
        proxy_secret: str,
        clock_fn=time.time,
    ) -> None:
        self.store = store
        self.proxy_secret = proxy_secret
        self.clock_fn = clock_fn
        super().__init__(server_address, ErasmusRequestHandler)


class ErasmusRequestHandler(BaseHTTPRequestHandler):
    server: ErasmusHTTPServer  # type: ignore[assignment]
    protocol_version = "HTTP/1.1"

    def log_message(self, format: str, *args: Any) -> None:
        if os.environ.get("ERASMUS_QUIET_LOGS") == "1":
            return
        sys.stderr.write(f"[erasmus-api] {self.address_string()} - {format % args}\n")

    def _send_json(
        self,
        status: int,
        payload: dict[str, Any],
        extra_headers: dict[str, str] | None = None,
    ) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(int(status))
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        if extra_headers:
            for key, value in extra_headers.items():
                self.send_header(key, value)
        self.end_headers()
        self.wfile.write(raw)

    def _get_bearer_token(self) -> str | None:
        auth_header = self.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:].strip()
            return token or None
        return None

    def _verify_proxy_secret(self) -> bool:
        expected = self.server.proxy_secret
        if not expected:
            return False
        provided = self.headers.get("X-Proxy-Secret", "")
        if not provided:
            return False
        return hmac.compare_digest(provided.encode("utf-8"), expected.encode("utf-8"))

    def _read_json_body(self) -> tuple[dict[str, Any] | None, tuple[int, dict[str, Any]] | None]:
        length_header = self.headers.get("Content-Length")
        if not length_header:
            return {}, None
        try:
            length = int(length_header)
        except ValueError:
            return None, (HTTPStatus.BAD_REQUEST, {"error": "invalid_content_length"})

        if length < 0:
            return None, (HTTPStatus.BAD_REQUEST, {"error": "invalid_content_length"})
        if length > MAX_BODY_BYTES:
            return None, (HTTPStatus.REQUEST_ENTITY_TOO_LARGE, {"error": "payload_too_large"})
        if length == 0:
            return {}, None

        raw = self.rfile.read(length)
        try:
            parsed = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            return None, (HTTPStatus.BAD_REQUEST, {"error": "invalid_json"})

        if not isinstance(parsed, dict):
            return None, (
                HTTPStatus.BAD_REQUEST,
                {"error": "invalid_json", "message": "JSON body must be an object."},
            )
        return parsed, None

    def _require_session(self) -> bool:
        token = self._get_bearer_token()
        now_ts = int(self.server.clock_fn())
        if not self.server.store.validate_session(token, now_ts=now_ts):
            self._send_json(HTTPStatus.UNAUTHORIZED, {"error": "unauthorized"})
            return False
        return True

    def _dispatch(self, method: str) -> None:
        path = urlparse(self.path).path.rstrip("/")

        # Health endpoint does not require proxy secret (local systemd/Caddy healthcheck)
        if method == "GET" and path == "/api/health":
            self._send_json(HTTPStatus.OK, self.server.store.check_health())
            return

        if not self._verify_proxy_secret():
            self._send_json(HTTPStatus.FORBIDDEN, {"error": "invalid_proxy_secret"})
            return

        now_ts = int(self.server.clock_fn())

        if method == "GET" and path == "/api/auth/status":
            status_payload = self.server.store.auth_status(
                self._get_bearer_token(), now_ts=now_ts
            )
            self._send_json(HTTPStatus.OK, status_payload)
            return

        if method == "POST" and path == "/api/auth/setup":
            body, err = self._read_json_body()
            if err:
                self._send_json(err[0], err[1])
                return
            assert body is not None
            code, payload = self.server.store.setup_pin(body.get("pin", ""), now_ts=now_ts)
            self._send_json(code, payload)
            return

        if method == "POST" and path == "/api/auth/login":
            body, err = self._read_json_body()
            if err:
                self._send_json(err[0], err[1])
                return
            assert body is not None
            code, payload, extra_headers = self.server.store.login_pin(
                body.get("pin", ""), now_ts=now_ts
            )
            self._send_json(code, payload, extra_headers=extra_headers)
            return

        if method == "POST" and path == "/api/auth/logout":
            payload = self.server.store.logout(self._get_bearer_token())
            self._send_json(HTTPStatus.OK, payload)
            return

        if method == "GET" and path == "/api/state":
            if not self._require_session():
                return
            self._send_json(HTTPStatus.OK, self.server.store.get_state())
            return

        if method == "PUT" and path == "/api/state":
            if not self._require_session():
                return
            body, err = self._read_json_body()
            if err:
                self._send_json(err[0], err[1])
                return
            assert body is not None
            code, payload = self.server.store.put_state(
                body.get("state"), expected_revision=body.get("expectedRevision")
            )
            self._send_json(code, payload)
            return

        if method == "GET" and path == "/api/export":
            if not self._require_session():
                return
            self._send_json(HTTPStatus.OK, self.server.store.export_data())
            return

        if method == "POST" and path == "/api/import":
            if not self._require_session():
                return
            body, err = self._read_json_body()
            if err:
                self._send_json(err[0], err[1])
                return
            assert body is not None
            mode = body.get("mode", "replace")
            code, payload = self.server.store.import_data(body.get("state"), mode=mode)
            self._send_json(code, payload)
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"error": "not_found"})

    def do_GET(self) -> None:
        self._dispatch("GET")

    def do_POST(self) -> None:
        self._dispatch("POST")

    def do_PUT(self) -> None:
        self._dispatch("PUT")


def create_server(
    host: str | None = None,
    port: int | None = None,
    db_path: str | None = None,
    proxy_secret: str | None = None,
    clock_fn=time.time,
) -> ErasmusHTTPServer:
    resolved_host = host if host is not None else os.environ.get("ERASMUS_HOST", DEFAULT_HOST)
    resolved_port = (
        port if port is not None else int(os.environ.get("ERASMUS_PORT", str(DEFAULT_PORT)))
    )
    resolved_db = (
        db_path if db_path is not None else os.environ.get("ERASMUS_DB_PATH", DEFAULT_DB_PATH)
    )
    resolved_secret = (
        proxy_secret
        if proxy_secret is not None
        else os.environ.get("ERASMUS_PROXY_SECRET", "").strip()
    )

    store = ErasmusStore(resolved_db)
    return ErasmusHTTPServer(
        (resolved_host, resolved_port),
        store=store,
        proxy_secret=resolved_secret,
        clock_fn=clock_fn,
    )


def main() -> None:
    proxy_secret = os.environ.get("ERASMUS_PROXY_SECRET", "").strip()
    if not proxy_secret:
        sys.stderr.write(
            "[erasmus-api] ERROR: ERASMUS_PROXY_SECRET environment variable is required.\n"
        )
        sys.exit(1)

    server = create_server(proxy_secret=proxy_secret)
    host, port = server.server_address[:2]
    sys.stderr.write(
        f"[erasmus-api] listening on http://{host}:{port} (db={server.store.db_path})\n"
    )

    def _shutdown(signum: int, _frame: Any) -> None:
        sys.stderr.write(f"[erasmus-api] received signal {signum}, shutting down...\n")
        threading.Thread(target=server.shutdown, daemon=True).start()

    signal.signal(signal.SIGTERM, _shutdown)
    signal.signal(signal.SIGINT, _shutdown)

    try:
        server.serve_forever()
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
