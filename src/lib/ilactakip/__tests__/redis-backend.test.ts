import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getRedisConfig,
  handleRedisRequest,
  KEY_AUTH,
  KEY_SESS_PREFIX,
  type BackendResult,
  type RedisConfig,
} from "../redis-backend";

const cfg: RedisConfig = { url: "https://redis.example.test", token: "test-token" };
let store: Map<string, string>;
let commands: Array<Array<string | number>>;

beforeEach(() => {
  store = new Map();
  commands = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init: RequestInit) => {
      expect((init.headers as Record<string, string>).Authorization).toBe("Bearer test-token");
      const cmd = JSON.parse(init.body as string) as Array<string | number>;
      commands.push(cmd);
      const [op, key, val, ...rest] = cmd as string[];
      let result: unknown = null;
      if (op === "GET") result = store.get(key) ?? null;
      else if (op === "SET") {
        if (rest.includes("NX") && store.has(key)) result = null;
        else {
          store.set(key, val);
          result = "OK";
        }
      } else if (op === "DEL") result = store.delete(key) ? 1 : 0;
      return new Response(JSON.stringify({ result }), { status: 200 });
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());

let token: string | undefined;
async function call(
  method: string,
  path: string,
  body?: unknown,
  opts: { auth?: boolean } = {},
): Promise<BackendResult> {
  const [p, q] = path.split("?");
  const res = await handleRedisRequest(cfg, {
    method,
    path: p.split("/"),
    query: new URLSearchParams(q ?? ""),
    body,
    sessionToken: opts.auth === false ? undefined : token,
  });
  if (res.cookie?.action === "set") token = res.cookie.token;
  if (res.cookie?.action === "clear") token = undefined;
  return res;
}

beforeEach(() => {
  token = undefined;
});

describe("env detection", () => {
  it("prefers Upstash vars, falls back to KV vars, else null", () => {
    expect(getRedisConfig({ UPSTASH_REDIS_REST_URL: "https://a/", UPSTASH_REDIS_REST_TOKEN: "t" } as never)).toEqual({
      url: "https://a",
      token: "t",
    });
    expect(getRedisConfig({ KV_REST_API_URL: "https://b", KV_REST_API_TOKEN: "k" } as never)).toEqual({
      url: "https://b",
      token: "k",
    });
    expect(getRedisConfig({ KV_REST_API_URL: "https://b" } as never)).toBeNull();
  });
});

describe("auth", () => {
  it("health and status before setup", async () => {
    expect((await call("GET", "health")).body).toEqual({ ok: true, service: "ilactakip", backend: "redis" });
    expect((await call("GET", "auth/status")).body).toEqual({
      initialized: false,
      authenticated: false,
      lockedUntil: null,
    });
  });

  it("setup validates PIN, stores hash, never returns token, blocks second setup", async () => {
    expect((await call("POST", "auth/setup", { pin: "12a4" })).status).toBe(400);
    expect((await call("POST", "auth/setup", { pin: "123" })).status).toBe(400);
    const res = await call("POST", "auth/setup", { pin: "1234" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
    expect(res.cookie?.action).toBe("set");
    const rec = JSON.parse(store.get(KEY_AUTH)!);
    expect(rec.salt).toHaveLength(32);
    expect(JSON.stringify(rec)).not.toContain("1234");
    expect([...store.keys()].some((k) => k.startsWith(KEY_SESS_PREFIX))).toBe(true);
    expect(commands.some((c) => c[0] === "SET" && String(c[1]).startsWith(KEY_SESS_PREFIX) && c[3] === "EX" && c[4] === 2592000)).toBe(true);
    expect((await call("POST", "auth/setup", { pin: "5678" })).status).toBe(409);
    expect((await call("GET", "auth/status")).body).toMatchObject({ initialized: true, authenticated: true });
  });

  it("locks after 5 failures with 429 + Retry-After, then login works after reset", async () => {
    await call("POST", "auth/setup", { pin: "1234" });
    for (let i = 0; i < 4; i++) {
      expect((await call("POST", "auth/login", { pin: "0000" }, { auth: false })).status).toBe(401);
    }
    const locked = await call("POST", "auth/login", { pin: "0000" }, { auth: false });
    expect(locked.status).toBe(429);
    expect(locked.body).toMatchObject({ error: "locked" });
    expect((locked.body as { retryAfterSec: number }).retryAfterSec).toBeGreaterThan(800);
    expect(locked.headers?.["Retry-After"]).toBeDefined();
    // correct PIN still refused during lock
    expect((await call("POST", "auth/login", { pin: "1234" }, { auth: false })).status).toBe(429);
    expect(((await call("GET", "auth/status", undefined, { auth: false })).body as { lockedUntil: number }).lockedUntil).toBeGreaterThan(Date.now());
    // expire lock
    const rec = JSON.parse(store.get(KEY_AUTH)!);
    rec.lockedUntil = Date.now() - 1000;
    store.set(KEY_AUTH, JSON.stringify(rec));
    const ok = await call("POST", "auth/login", { pin: "1234" }, { auth: false });
    expect(ok.status).toBe(200);
    expect(ok.body).toEqual({ ok: true });
    expect(JSON.parse(store.get(KEY_AUTH)!).failedAttempts).toBe(0);
  });

  it("logout deletes session key; unauthenticated data access is 401", async () => {
    await call("POST", "auth/setup", { pin: "1234" });
    expect((await call("GET", "state")).status).toBe(200);
    const res = await call("POST", "auth/logout");
    expect(res.cookie).toEqual({ action: "clear" });
    expect([...store.keys()].some((k) => k.startsWith(KEY_SESS_PREFIX))).toBe(false);
    expect((await call("GET", "state")).status).toBe(401);
  });

  it("changes PIN", async () => {
    await call("POST", "auth/setup", { pin: "1234" });
    expect((await call("POST", "auth/pin", { currentPin: "9999", newPin: "4321" })).status).toBe(401);
    expect((await call("POST", "auth/pin", { currentPin: "1234", newPin: "43" })).status).toBe(400);
    expect((await call("POST", "auth/pin", { currentPin: "1234", newPin: "4321" })).body).toEqual({ ok: true });
    await call("POST", "auth/logout");
    expect((await call("POST", "auth/login", { pin: "1234" }, { auth: false })).status).toBe(401);
    expect((await call("POST", "auth/login", { pin: "4321" }, { auth: false })).status).toBe(200);
  });
});

describe("data", () => {
  beforeEach(async () => {
    await call("POST", "auth/setup", { pin: "1234" });
  });

  const newMed = async (extra: Record<string, unknown> = {}) =>
    (await call("POST", "medications", { name: "Test Takviye", dosage: "1 tablet", stockCount: 2, ...extra })).body as {
      medication: { id: string; stockCount: number | null; archived: boolean };
    };

  it("medication CRUD", async () => {
    const created = await call("POST", "medications", { name: "Test Takviye" });
    expect(created.status).toBe(201);
    const id = (created.body as { medication: { id: string } }).medication.id;
    const patched = await call("PATCH", `medications/${id}`, { archived: true, notes: "n" });
    expect(patched.status).toBe(200);
    expect((patched.body as { medication: { archived: boolean } }).medication.archived).toBe(true);
    expect((await call("PATCH", `medications/${id}`, { category: "bogus" })).status).toBe(400);
    expect((await call("POST", "medications", { name: "" })).status).toBe(400);
    expect((await call("PATCH", "medications/missing", { notes: "x" })).status).toBe(404);
    const state = (await call("GET", "state?from=2020-01-01&to=2030-01-01")).body as {
      medications: unknown[];
      serverDate: string;
    };
    expect(state.medications).toHaveLength(1);
    expect(state.serverDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect((await call("DELETE", `medications/${id}`)).body).toEqual({ ok: true, deletedId: id });
    expect(((await call("GET", "state")).body as { medications: unknown[] }).medications).toHaveLength(0);
  });

  it("logs/set is idempotent and adjusts stock with floor 0, filters by date", async () => {
    const { medication } = await newMed({ stockCount: 1 });
    const base = { medicationId: medication.id, date: "2026-03-01", timeSlot: "morning" };
    let r = (await call("POST", "logs/set", { ...base, status: "taken" })).body as {
      log: { status: string };
      medication: { stockCount: number };
    };
    expect(r.log.status).toBe("taken");
    expect(r.medication.stockCount).toBe(0);
    r = (await call("POST", "logs/set", { ...base, status: "taken" })).body as typeof r; // idempotent
    expect(r.medication.stockCount).toBe(0);
    r = (await call("POST", "logs/set", { ...base, status: "skipped" })).body as typeof r; // restore
    expect(r.medication.stockCount).toBe(1);
    r = (await call("POST", "logs/set", { ...base, status: "taken" })).body as typeof r;
    expect(r.medication.stockCount).toBe(0);
    const pending = (await call("POST", "logs/set", { ...base, status: "pending" })).body as {
      log: unknown;
      medication: { stockCount: number };
    };
    expect(pending.log).toBeNull();
    expect(pending.medication.stockCount).toBe(1);
    await call("POST", "logs/set", { ...base, status: "skipped" });
    expect(((await call("GET", "state?from=2026-03-02&to=2026-03-05")).body as { logs: unknown[] }).logs).toHaveLength(0);
    expect(((await call("GET", "state?from=2026-03-01&to=2026-03-01")).body as { logs: unknown[] }).logs).toHaveLength(1);
    expect((await call("POST", "logs/set", { ...base, status: "weird" })).status).toBe(400);
    expect((await call("POST", "logs/set", { ...base, medicationId: "nope", status: "taken" })).status).toBe(404);
    // delete cascades logs
    await call("DELETE", `medications/${medication.id}`);
    expect(JSON.parse(store.get("ilactakip:v1:logs")!)).toHaveLength(0);
  });

  it("export / import merge and replace", async () => {
    const { medication } = await newMed();
    await call("POST", "logs/set", {
      medicationId: medication.id,
      date: "2026-03-01",
      timeSlot: "night",
      status: "taken",
    });
    const exp = (await call("GET", "export")).body as {
      version: number;
      medications: unknown[];
      logs: unknown[];
      exportedAt: string;
    };
    expect(exp.version).toBe(1);
    expect(exp.medications).toHaveLength(1);
    expect(exp.logs).toHaveLength(1);

    const merged = await call("POST", "import", { mode: "merge", medications: exp.medications, logs: exp.logs });
    expect(merged.body).toMatchObject({ ok: true, mode: "merge", importedMedications: 1, importedLogs: 1 });
    expect(((await call("GET", "export")).body as typeof exp).medications).toHaveLength(1);

    expect((await call("POST", "import", { mode: "bogus", medications: [], logs: [] })).status).toBe(400);
    expect((await call("POST", "import", { mode: "merge", medications: [{ name: "" }], logs: [] })).status).toBe(400);

    await call("POST", "import", {
      mode: "replace",
      medications: [{ id: "m1", name: "Yeni" }],
      logs: [],
    });
    const after = (await call("GET", "export")).body as typeof exp;
    expect(after.medications).toHaveLength(1);
    expect(after.logs).toHaveLength(0);
  });
});
