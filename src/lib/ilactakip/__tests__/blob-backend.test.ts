import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

const blobs = vi.hoisted(() => new Map<string, string>());
const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  put: vi.fn(),
  del: vi.fn(),
}));

vi.mock("@vercel/blob", () => ({ get: mocks.get, put: mocks.put, del: mocks.del }));

import { handleBlobRequest, hasBlobConfig } from "../blob-backend";
import type { BackendResult } from "../redis-backend";

const AUTH = "ilactakip/v1/auth.json";
const sessKey = (tok: string) => `ilactakip/v1/sessions/${createHash("sha256").update(tok).digest("hex")}.json`;

beforeEach(() => {
  blobs.clear();
  token = undefined;
  mocks.get.mockReset().mockImplementation(async (pathname: string, opts: Record<string, unknown>) => {
    expect(opts).toEqual({ access: "private", useCache: false });
    const v = blobs.get(pathname);
    if (v === undefined) return null;
    return { statusCode: 200, stream: new Response(v).body };
  });
  mocks.put.mockReset().mockImplementation(async (pathname: string, body: string, opts: Record<string, unknown>) => {
    expect(opts).toMatchObject({ access: "private", addRandomSuffix: false, contentType: "application/json" });
    if (!opts.allowOverwrite && blobs.has(pathname)) throw new Error("exists");
    blobs.set(pathname, body);
    return { pathname };
  });
  mocks.del.mockReset().mockImplementation(async (pathname: string) => {
    blobs.delete(pathname);
  });
});

let token: string | undefined;
async function call(
  method: string,
  path: string,
  body?: unknown,
  opts: { auth?: boolean } = {},
): Promise<BackendResult> {
  const [p, q] = path.split("?");
  const res = await handleBlobRequest({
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

describe("config", () => {
  it("detects BLOB_READ_WRITE_TOKEN", () => {
    expect(hasBlobConfig({ BLOB_READ_WRITE_TOKEN: "x" } as never)).toBe(true);
    expect(hasBlobConfig({ BLOB_READ_WRITE_TOKEN: " " } as never)).toBe(false);
    expect(hasBlobConfig({} as never)).toBe(false);
  });
});

describe("auth", () => {
  it("health and status before setup", async () => {
    expect((await call("GET", "health")).body).toEqual({ ok: true, service: "ilactakip", backend: "blob" });
    expect((await call("GET", "auth/status")).body).toEqual({
      initialized: false,
      authenticated: false,
      lockedUntil: null,
    });
  });

  it("setup stores salted hash + session blob, never returns token, blocks second setup", async () => {
    expect((await call("POST", "auth/setup", { pin: "12a4" })).status).toBe(400);
    const res = await call("POST", "auth/setup", { pin: "1234" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
    expect(res.cookie?.action).toBe("set");
    const rec = JSON.parse(blobs.get(AUTH)!);
    expect(rec.salt).toHaveLength(32);
    expect(JSON.stringify(rec)).not.toContain("1234");
    expect(JSON.stringify(res.body)).not.toContain(token!);
    const sess = JSON.parse(blobs.get(sessKey(token!))!);
    expect(sess.expiresAt).toBeGreaterThan(Date.now() + 29 * 86400 * 1000);
    expect((await call("POST", "auth/setup", { pin: "5678" })).status).toBe(409);
    expect((await call("GET", "auth/status")).body).toMatchObject({ initialized: true, authenticated: true });
  });

  it("locks after 5 failures with 429 + Retry-After, then login works after lock expiry", async () => {
    await call("POST", "auth/setup", { pin: "1234" });
    for (let i = 0; i < 4; i++) {
      expect((await call("POST", "auth/login", { pin: "0000" }, { auth: false })).status).toBe(401);
    }
    const locked = await call("POST", "auth/login", { pin: "0000" }, { auth: false });
    expect(locked.status).toBe(429);
    expect((locked.body as { retryAfterSec: number }).retryAfterSec).toBeGreaterThan(800);
    expect(locked.headers?.["Retry-After"]).toBeDefined();
    expect((await call("POST", "auth/login", { pin: "1234" }, { auth: false })).status).toBe(429);
    const rec = JSON.parse(blobs.get(AUTH)!);
    rec.lockedUntil = Date.now() - 1000;
    blobs.set(AUTH, JSON.stringify(rec));
    const ok = await call("POST", "auth/login", { pin: "1234" }, { auth: false });
    expect(ok.status).toBe(200);
    expect(ok.body).toEqual({ ok: true });
    expect(ok.cookie?.action).toBe("set");
    expect(JSON.parse(blobs.get(AUTH)!).failedAttempts).toBe(0);
  });

  it("logout deletes the session blob; unauthenticated access is 401", async () => {
    await call("POST", "auth/setup", { pin: "1234" });
    const key = sessKey(token!);
    expect(blobs.has(key)).toBe(true);
    expect((await call("GET", "state")).status).toBe(200);
    const res = await call("POST", "auth/logout");
    expect(res.cookie).toEqual({ action: "clear" });
    expect(mocks.del).toHaveBeenCalledWith(key);
    expect(blobs.has(key)).toBe(false);
    expect((await call("GET", "state")).status).toBe(401);
  });

  it("expired sessions are rejected and cleaned up", async () => {
    await call("POST", "auth/setup", { pin: "1234" });
    const key = sessKey(token!);
    blobs.set(key, JSON.stringify({ expiresAt: Date.now() - 1 }));
    expect((await call("GET", "state")).status).toBe(401);
    expect(blobs.has(key)).toBe(false);
    expect((await call("GET", "auth/status")).body).toMatchObject({ authenticated: false });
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

  it("storage failure maps to 502", async () => {
    mocks.get.mockRejectedValueOnce(new Error("boom"));
    expect((await call("GET", "auth/status")).status).toBe(502);
  });
});

describe("data", () => {
  beforeEach(async () => {
    await call("POST", "auth/setup", { pin: "1234" });
  });

  const newMed = async (extra: Record<string, unknown> = {}) =>
    (await call("POST", "medications", { name: "Test Takviye", dosage: "1 tablet", stockCount: 2, ...extra })).body as {
      medication: { id: string };
    };

  it("medication CRUD", async () => {
    const created = await call("POST", "medications", { name: "Test Takviye" });
    expect(created.status).toBe(201);
    const id = (created.body as { medication: { id: string } }).medication.id;
    const patched = await call("PATCH", `medications/${id}`, { archived: true, notes: "n" });
    expect((patched.body as { medication: { archived: boolean } }).medication.archived).toBe(true);
    expect((await call("PATCH", `medications/${id}`, { category: "bogus" })).status).toBe(400);
    expect((await call("PATCH", "medications/missing", { notes: "x" })).status).toBe(404);
    const state = (await call("GET", "state?from=2020-01-01&to=2030-01-01")).body as { medications: unknown[] };
    expect(state.medications).toHaveLength(1);
    expect(blobs.has("ilactakip/v1/medications.json")).toBe(true);
    expect((await call("DELETE", `medications/${id}`)).body).toEqual({ ok: true, deletedId: id });
    expect(((await call("GET", "state")).body as { medications: unknown[] }).medications).toHaveLength(0);
  });

  it("logs/set decrements and restores stock, is idempotent, cascades on delete", async () => {
    const { medication } = await newMed({ stockCount: 1 });
    const base = { medicationId: medication.id, date: "2026-03-01", timeSlot: "morning" };
    type R = { log: { status: string } | null; medication: { stockCount: number } };
    let r = (await call("POST", "logs/set", { ...base, status: "taken" })).body as R;
    expect(r.medication.stockCount).toBe(0);
    r = (await call("POST", "logs/set", { ...base, status: "taken" })).body as R;
    expect(r.medication.stockCount).toBe(0);
    r = (await call("POST", "logs/set", { ...base, status: "skipped" })).body as R;
    expect(r.medication.stockCount).toBe(1);
    r = (await call("POST", "logs/set", { ...base, status: "taken" })).body as R;
    expect(r.medication.stockCount).toBe(0);
    r = (await call("POST", "logs/set", { ...base, status: "pending" })).body as R;
    expect(r.log).toBeNull();
    expect(r.medication.stockCount).toBe(1);
    await call("POST", "logs/set", { ...base, status: "skipped" });
    expect(((await call("GET", "state?from=2026-03-02&to=2026-03-05")).body as { logs: unknown[] }).logs).toHaveLength(0);
    expect(((await call("GET", "state?from=2026-03-01&to=2026-03-01")).body as { logs: unknown[] }).logs).toHaveLength(1);
    expect((await call("POST", "logs/set", { ...base, status: "weird" })).status).toBe(400);
    expect((await call("POST", "logs/set", { ...base, medicationId: "nope", status: "taken" })).status).toBe(404);
    await call("DELETE", `medications/${medication.id}`);
    expect(JSON.parse(blobs.get("ilactakip/v1/logs.json")!)).toHaveLength(0);
  });

  it("export / import merge and replace", async () => {
    const { medication } = await newMed();
    await call("POST", "logs/set", { medicationId: medication.id, date: "2026-03-01", timeSlot: "night", status: "taken" });
    type E = { version: number; medications: unknown[]; logs: unknown[] };
    const exp = (await call("GET", "export")).body as E;
    expect(exp.version).toBe(1);
    expect(exp.medications).toHaveLength(1);
    expect(exp.logs).toHaveLength(1);
    const merged = await call("POST", "import", { mode: "merge", medications: exp.medications, logs: exp.logs });
    expect(merged.body).toMatchObject({ ok: true, mode: "merge", importedMedications: 1, importedLogs: 1 });
    expect(((await call("GET", "export")).body as E).medications).toHaveLength(1);
    expect((await call("POST", "import", { mode: "bogus", medications: [], logs: [] })).status).toBe(400);
    await call("POST", "import", { mode: "replace", medications: [{ id: "m1", name: "Yeni" }], logs: [] });
    const after = (await call("GET", "export")).body as E;
    expect(after.medications).toHaveLength(1);
    expect(after.logs).toHaveLength(0);
  });
});
