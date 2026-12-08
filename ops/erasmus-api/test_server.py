import contextlib
import http.client
import json
import os
import sqlite3
import tempfile
import threading
import unittest
from pathlib import Path

import server as erasmus_server


class FakeClock:
    def __init__(self, start: float = 1_765_000_000.0) -> None:
        self.now = start

    def __call__(self) -> float:
        return self.now

    def advance(self, seconds: float) -> None:
        self.now += seconds


class ErasmusApiServerTests(unittest.TestCase):
    PROXY_SECRET = "test-super-secret-value-123456"

    def setUp(self) -> None:
        os.environ["ERASMUS_QUIET_LOGS"] = "1"
        self.tmp_dir = tempfile.TemporaryDirectory()
        self.db_path = str(Path(self.tmp_dir.name) / "erasmus.db")
        self.clock = FakeClock()
        self.httpd = erasmus_server.create_server(
            host="127.0.0.1",
            port=0,
            db_path=self.db_path,
            proxy_secret=self.PROXY_SECRET,
            clock_fn=self.clock,
        )
        self.host, self.port = self.httpd.server_address[:2]
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self) -> None:
        self.httpd.shutdown()
        self.httpd.server_close()
        self.thread.join(timeout=3)
        self.tmp_dir.cleanup()

    def request_json(
        self,
        method: str,
        path: str,
        body: dict | None = None,
        *,
        secret: str | None = PROXY_SECRET,
        token: str | None = None,
    ) -> tuple[int, dict, dict[str, str]]:
        conn = http.client.HTTPConnection(self.host, self.port, timeout=5)
        headers: dict[str, str] = {"Accept": "application/json"}
        if secret is not None:
            headers["X-Proxy-Secret"] = secret
        if token is not None:
            headers["Authorization"] = f"Bearer {token}"

        raw_body: bytes | None = None
        if body is not None:
            raw_body = json.dumps(body).encode("utf-8")
            headers["Content-Type"] = "application/json"

        conn.request(method, path, body=raw_body, headers=headers)
        resp = conn.getresponse()
        raw = resp.read().decode("utf-8")
        resp_headers = {k.lower(): v for k, v in resp.getheaders()}
        conn.close()
        return resp.status, json.loads(raw), resp_headers

    def test_health_endpoint_no_secret_required_and_wal_enabled(self) -> None:
        status, data, headers = self.request_json("GET", "/api/health", secret=None)
        self.assertEqual(status, 200)
        self.assertTrue(data["ok"])
        self.assertEqual(data["service"], "erasmus-api")
        self.assertEqual(data["storage"], "sqlite")
        self.assertEqual(data["journalMode"].lower(), "wal")
        self.assertEqual(headers.get("cache-control"), "no-store")

    def test_proxy_secret_rejected_when_missing_or_wrong(self) -> None:
        status_missing, data_missing, _ = self.request_json(
            "GET", "/api/auth/status", secret=None
        )
        self.assertEqual(status_missing, 403)
        self.assertEqual(data_missing["error"], "invalid_proxy_secret")

        status_wrong, data_wrong, _ = self.request_json(
            "GET", "/api/state", secret="wrong-secret"
        )
        self.assertEqual(status_wrong, 403)
        self.assertEqual(data_wrong["error"], "invalid_proxy_secret")

    def test_unauthenticated_protected_endpoints_return_401(self) -> None:
        for method, path, body in [
            ("GET", "/api/state", None),
            ("PUT", "/api/state", {"state": {"day": 1}}),
            ("GET", "/api/export", None),
            ("POST", "/api/import", {"state": {"day": 1}}),
        ]:
            with self.subTest(method=method, path=path):
                status, data, _ = self.request_json(method, path, body=body)
                self.assertEqual(status, 401)
                self.assertEqual(data["error"], "unauthorized")

    def test_pin_setup_validation_and_hashing(self) -> None:
        status, data, _ = self.request_json("GET", "/api/auth/status")
        self.assertEqual(status, 200)
        self.assertEqual(
            data, {"initialized": False, "authenticated": False, "lockedUntil": None}
        )

        # Invalid PIN formats rejected
        for bad_pin in ["", "123", "12345", "abcd"]:
            code, err, _ = self.request_json("POST", "/api/auth/setup", {"pin": bad_pin})
            self.assertEqual(code, 400)
            self.assertEqual(err["error"], "invalid_pin")

        # Valid 4-digit PIN succeeds
        code, setup_data, _ = self.request_json("POST", "/api/auth/setup", {"pin": "4242"})
        self.assertEqual(code, 201)
        self.assertTrue(setup_data["ok"])
        self.assertTrue(setup_data["initialized"])
        self.assertTrue(setup_data["authenticated"])
        token = setup_data["token"]
        self.assertIsInstance(token, str)
        self.assertGreater(len(token), 20)

        # Duplicate setup rejected
        dup_code, dup_data, _ = self.request_json("POST", "/api/auth/setup", {"pin": "9999"})
        self.assertEqual(dup_code, 409)
        self.assertEqual(dup_data["error"], "already_initialized")

        # Verify DB stores scrypt hash + 16-byte salt and SHA-256 token hash (no plaintext)
        with contextlib.closing(sqlite3.connect(self.db_path)) as conn:
            pin_salt, pin_hash = conn.execute(
                "SELECT pin_salt, pin_hash FROM auth_config WHERE id = 1"
            ).fetchone()
            self.assertEqual(len(bytes.fromhex(pin_salt)), 16)
            self.assertNotIn("4242", pin_hash)
            self.assertEqual(len(bytes.fromhex(pin_hash)), 32)

            (stored_tok_hash,) = conn.execute("SELECT token_hash FROM sessions").fetchone()
            self.assertNotEqual(stored_tok_hash, token)
            self.assertEqual(stored_tok_hash, erasmus_server.hash_token(token))

    def test_pin_login_lockout_429_and_recovery_after_15_minutes(self) -> None:
        code, setup_data, _ = self.request_json("POST", "/api/auth/setup", {"pin": "2027"})
        self.assertEqual(code, 201)

        # First 4 failed attempts return 401 with decrementing attemptsRemaining
        for attempt in range(1, 5):
            st, body, _ = self.request_json("POST", "/api/auth/login", {"pin": "0000"})
            self.assertEqual(st, 401)
            self.assertEqual(body["error"], "invalid_credentials")
            self.assertEqual(body["attemptsRemaining"], 5 - attempt)

        # 5th failed attempt triggers 15-minute lockout (429)
        st5, body5, headers5 = self.request_json("POST", "/api/auth/login", {"pin": "0000"})
        self.assertEqual(st5, 429)
        self.assertEqual(body5["error"], "too_many_attempts")
        self.assertEqual(body5["retryAfter"], 900)
        self.assertEqual(headers5.get("retry-after"), "900")

        # Even correct PIN is blocked while lockout is active
        st_locked, body_locked, _ = self.request_json(
            "POST", "/api/auth/login", {"pin": "2027"}
        )
        self.assertEqual(st_locked, 429)
        self.assertEqual(body_locked["error"], "too_many_attempts")

        # Auth status exposes lockedUntil
        st_status, status_body, _ = self.request_json("GET", "/api/auth/status")
        self.assertEqual(st_status, 200)
        self.assertIsNotNone(status_body["lockedUntil"])

        # Advance 15 minutes + 1 second -> login succeeds again
        self.clock.advance(901)
        st_ok, login_body, _ = self.request_json("POST", "/api/auth/login", {"pin": "2027"})
        self.assertEqual(st_ok, 200)
        self.assertTrue(login_body["authenticated"])
        self.assertTrue(login_body["token"])

    def test_logout_invalidates_session(self) -> None:
        _, setup_data, _ = self.request_json("POST", "/api/auth/setup", {"pin": "1357"})
        token = setup_data["token"]

        st_before, _, _ = self.request_json("GET", "/api/state", token=token)
        self.assertEqual(st_before, 200)

        st_out, out_body, _ = self.request_json("POST", "/api/auth/logout", token=token)
        self.assertEqual(st_out, 200)
        self.assertFalse(out_body["authenticated"])

        st_after, _, _ = self.request_json("GET", "/api/state", token=token)
        self.assertEqual(st_after, 401)

    def test_state_read_write_and_revision_conflict(self) -> None:
        _, setup_data, _ = self.request_json("POST", "/api/auth/setup", {"pin": "8080"})
        token = setup_data["token"]

        # Initial empty state
        st0, data0, _ = self.request_json("GET", "/api/state", token=token)
        self.assertEqual(st0, 200)
        self.assertEqual(data0, {"revision": 0, "updatedAt": None, "state": None})

        # Save initial state
        progress_v1 = {
            "settings": {"gno100": 65.0, "afadBonus": True, "targetLangScore": 70.0},
            "dayProgress": {"1": {"stepWarmup": True, "mode": "full"}},
            "mistakes": {"q-2024-14": {"wrongCount": 1, "masteryStreak": 0}},
        }
        st1, data1, _ = self.request_json(
            "PUT",
            "/api/state",
            {"state": progress_v1, "expectedRevision": 0},
            token=token,
        )
        self.assertEqual(st1, 200)
        self.assertTrue(data1["ok"])
        self.assertEqual(data1["revision"], 1)
        self.assertIsNotNone(data1["updatedAt"])
        self.assertEqual(data1["state"], progress_v1)

        # Read back persisted state
        st_read, read_data, _ = self.request_json("GET", "/api/state", token=token)
        self.assertEqual(st_read, 200)
        self.assertEqual(read_data["revision"], 1)
        self.assertEqual(read_data["state"], progress_v1)

        # Stale expectedRevision returns 409 conflict
        st_conflict, conflict_data, _ = self.request_json(
            "PUT",
            "/api/state",
            {"state": {"stale": True}, "expectedRevision": 0},
            token=token,
        )
        self.assertEqual(st_conflict, 409)
        self.assertEqual(conflict_data["error"], "revision_conflict")
        self.assertEqual(conflict_data["revision"], 1)

        # Matching expectedRevision increments to revision 2
        progress_v2 = {**progress_v1, "lastActiveDay": 2}
        st2, data2, _ = self.request_json(
            "PUT",
            "/api/state",
            {"state": progress_v2, "expectedRevision": 1},
            token=token,
        )
        self.assertEqual(st2, 200)
        self.assertEqual(data2["revision"], 2)
        self.assertEqual(data2["state"]["lastActiveDay"], 2)

    def test_export_and_import_replace_and_merge(self) -> None:
        _, setup_data, _ = self.request_json("POST", "/api/auth/setup", {"pin": "7777"})
        token = setup_data["token"]

        initial_state = {
            "settings": {"gno100": 70.0, "afadBonus": True},
            "dayProgress": {"1": {"completed": True}},
        }
        self.request_json("PUT", "/api/state", {"state": initial_state}, token=token)

        # Export
        st_exp, exported, _ = self.request_json("GET", "/api/export", token=token)
        self.assertEqual(st_exp, 200)
        self.assertEqual(exported["version"], 1)
        self.assertEqual(exported["service"], "erasmus-api")
        self.assertEqual(exported["revision"], 1)
        self.assertEqual(exported["state"], initial_state)

        # Import merge
        st_merge, merged, _ = self.request_json(
            "POST",
            "/api/import",
            {"mode": "merge", "state": {"mockExams": [{"id": "m1", "score": 62.5}]}},
            token=token,
        )
        self.assertEqual(st_merge, 200)
        self.assertEqual(merged["revision"], 2)
        self.assertEqual(merged["state"]["settings"], initial_state["settings"])
        self.assertEqual(len(merged["state"]["mockExams"]), 1)

        # Import replace (re-importing original export bundle)
        st_rep, replaced, _ = self.request_json(
            "POST",
            "/api/import",
            {"mode": "replace", "state": exported["state"]},
            token=token,
        )
        self.assertEqual(st_rep, 200)
        self.assertEqual(replaced["revision"], 3)
        self.assertEqual(replaced["state"], initial_state)
        self.assertNotIn("mockExams", replaced["state"])


if __name__ == "__main__":
    unittest.main()
