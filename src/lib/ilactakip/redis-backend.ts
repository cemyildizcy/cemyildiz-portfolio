import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Zero-dependency Upstash Redis / Vercel KV backend for İlaç Takip.
 * Talks to the Upstash REST API with native fetch.
 */

export const KEY_AUTH = "ilactakip:v1:auth";
export const KEY_SESS_PREFIX = "ilactakip:v1:sess:";
export const KEY_MEDS = "ilactakip:v1:medications";
export const KEY_LOGS = "ilactakip:v1:logs";
export const SESSION_TTL_SECONDS = 2592000;
const MAX_FAILED = 5;
const LOCK_MS = 15 * 60 * 1000;

export interface RedisConfig {
  url: string;
  token: string;
}

export function getRedisConfig(env: NodeJS.ProcessEnv = process.env): RedisConfig | null {
  const pairs: Array<[string | undefined, string | undefined]> = [
    [env.UPSTASH_REDIS_REST_URL, env.UPSTASH_REDIS_REST_TOKEN],
    [env.KV_REST_API_URL, env.KV_REST_API_TOKEN],
  ];
  for (const [url, token] of pairs) {
    if (url?.trim() && token?.trim()) {
      return { url: url.trim().replace(/\/+$/, ""), token: token.trim() };
    }
  }
  return null;
}

async function redis(cfg: RedisConfig, command: Array<string | number>): Promise<unknown> {
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as { result?: unknown; error?: string };
  if (!res.ok || data.error) throw new Error("redis_error");
  return data.result ?? null;
}

/**
 * Storage abstraction. The request handler below is shared by every backend
 * (Redis, Private Vercel Blob) so the API contract and security rules cannot drift.
 * Keys passed to a store are the KEY_* constants; session ids are sha256 hex digests.
 */
export interface Store {
  backend: string;
  getJson<T>(key: string, fallback: T): Promise<T>;
  setJson(key: string, value: unknown): Promise<void>;
  /** Write only if absent. Returns false when the key already exists. */
  setJsonIfAbsent(key: string, value: unknown): Promise<boolean>;
  createSession(hash: string): Promise<void>;
  hasSession(hash: string): Promise<boolean>;
  deleteSession(hash: string): Promise<void>;
}

export function redisStore(cfg: RedisConfig): Store {
  return {
    backend: "redis",
    async getJson<T>(key: string, fallback: T): Promise<T> {
      const raw = await redis(cfg, ["GET", key]);
      if (typeof raw !== "string") return fallback;
      try {
        return JSON.parse(raw) as T;
      } catch {
        return fallback;
      }
    },
    async setJson(key, value) {
      await redis(cfg, ["SET", key, JSON.stringify(value)]);
    },
    async setJsonIfAbsent(key, value) {
      return (await redis(cfg, ["SET", key, JSON.stringify(value), "NX"])) !== null;
    },
    async createSession(hash) {
      await redis(cfg, ["SET", KEY_SESS_PREFIX + hash, "1", "EX", SESSION_TTL_SECONDS]);
    },
    async hasSession(hash) {
      return (await redis(cfg, ["GET", KEY_SESS_PREFIX + hash])) !== null;
    },
    async deleteSession(hash) {
      await redis(cfg, ["DEL", KEY_SESS_PREFIX + hash]);
    },
  };
}

// ---------- types ----------
type Json = Record<string, unknown>;
interface AuthRecord {
  salt: string;
  hash: string;
  failedAttempts: number;
  lockedUntil: number | null;
}
interface Med {
  id: string;
  name: string;
  dosage: string;
  category: string;
  mealRule: string;
  timeSlots: string[];
  frequency: string;
  customDays: number[];
  stockCount: number | null;
  lowStockThreshold: number | null;
  notes: string;
  archived: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
interface Log {
  id: string;
  medicationId: string;
  date: string;
  timeSlot: string;
  status: "taken" | "skipped";
  takenAt: string;
  note: string;
}

export interface BackendRequest {
  method: string;
  path: string[];
  query: URLSearchParams;
  body: unknown;
  sessionToken?: string;
}
export interface BackendResult {
  status: number;
  body: unknown;
  headers?: Record<string, string>;
  /** "set" => create session cookie with sessionToken; "clear" => remove cookie. */
  cookie?: { action: "set"; token: string } | { action: "clear" };
}

class HttpError extends Error {
  constructor(
    public status: number,
    public payload: Json,
  ) {
    super(String(payload.error));
  }
}
const bad = (message: string) => new HttpError(400, { error: "validation_error", message });

// ---------- validation ----------
const CATEGORIES = ["vitamin", "supplement", "medication"];
const MEAL_RULES = ["empty", "with_food", "any"];
const TIME_SLOTS = ["morning", "noon", "evening", "night", "prn"];
const FREQUENCIES = ["daily", "every_other_day", "weekdays", "custom"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ID_RE = /^[A-Za-z0-9_-]{1,80}$/;
const PIN_RE = /^[0-9]{4}$/;

function validDate(v: unknown, field: string): string {
  if (typeof v !== "string" || !DATE_RE.test(v)) throw bad(`${field} must be YYYY-MM-DD`);
  const d = new Date(`${v}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) {
    throw bad(`${field} is not a valid calendar date`);
  }
  return v;
}
function validId(v: unknown, field: string): string {
  if (typeof v !== "string" || !ID_RE.test(v)) throw bad(`${field} must be 1-80 chars of [A-Za-z0-9_-]`);
  return v;
}
function validStr(v: unknown, field: string, max: number, required = false): string {
  if (v === undefined || v === null) {
    if (required) throw bad(`${field} is required`);
    return "";
  }
  if (typeof v !== "string") throw bad(`${field} must be a string`);
  const t = v.trim();
  if (required && !t) throw bad(`${field} cannot be empty`);
  if (t.length > max) throw bad(`${field} exceeds max length ${max}`);
  return t;
}
function validOptInt(v: unknown, field: string): number | null {
  if (v === undefined || v === null) return null;
  if (typeof v !== "number" || !Number.isInteger(v) || v < 0 || v > 1_000_000) {
    throw bad(`${field} must be a non-negative integer or null`);
  }
  return v;
}
function validEnum(v: unknown, allowed: string[], field: string): string {
  if (typeof v !== "string" || !allowed.includes(v)) throw bad(`${field} must be one of ${allowed.join(", ")}`);
  return v;
}
function validSlots(v: unknown): string[] {
  if (!Array.isArray(v) || v.length === 0 || v.length > TIME_SLOTS.length) throw bad("timeSlots must be a non-empty array");
  const out = new Set<string>();
  for (const s of v) out.add(validEnum(s, TIME_SLOTS, "timeSlots"));
  return TIME_SLOTS.filter((s) => out.has(s));
}
function validDays(v: unknown): number[] {
  if (!Array.isArray(v) || v.length > 7) throw bad("customDays must be an array");
  const out = new Set<number>();
  for (const d of v) {
    if (typeof d !== "number" || !Number.isInteger(d) || d < 0 || d > 6) throw bad("customDays must be integers 0..6");
    out.add(d);
  }
  return [...out].sort((a, b) => a - b);
}
function validSort(v: unknown): number {
  if (typeof v !== "number" || !Number.isInteger(v) || v < -10000 || v > 100000) throw bad("sortOrder must be an integer");
  return v;
}
function validBool(v: unknown, field: string): boolean {
  if (typeof v !== "boolean") throw bad(`${field} must be a boolean`);
  return v;
}
function asObject(v: unknown): Json {
  if (!v || typeof v !== "object" || Array.isArray(v)) throw bad("Request body must be a JSON object");
  return v as Json;
}

function buildMedication(p: Json, id: string, now: string, createdAt?: string, updatedAt?: string): Med {
  return {
    id,
    name: validStr(p.name, "name", 120, true),
    dosage: validStr(p.dosage, "dosage", 80),
    category: validEnum(p.category ?? "supplement", CATEGORIES, "category"),
    mealRule: validEnum(p.mealRule ?? "any", MEAL_RULES, "mealRule"),
    timeSlots: validSlots(p.timeSlots ?? ["morning"]),
    frequency: validEnum(p.frequency ?? "daily", FREQUENCIES, "frequency"),
    customDays: validDays(p.customDays ?? []),
    stockCount: validOptInt(p.stockCount, "stockCount"),
    lowStockThreshold: validOptInt(p.lowStockThreshold, "lowStockThreshold"),
    notes: validStr(p.notes, "notes", 500),
    archived: p.archived === undefined ? false : validBool(p.archived, "archived"),
    sortOrder: p.sortOrder === undefined ? 0 : validSort(p.sortOrder),
    createdAt: createdAt ?? now,
    updatedAt: updatedAt ?? now,
  };
}

function patchMedication(med: Med, p: Json, now: string): Med {
  const next = { ...med };
  if ("name" in p) next.name = validStr(p.name, "name", 120, true);
  if ("dosage" in p) next.dosage = validStr(p.dosage, "dosage", 80);
  if ("category" in p) next.category = validEnum(p.category, CATEGORIES, "category");
  if ("mealRule" in p) next.mealRule = validEnum(p.mealRule, MEAL_RULES, "mealRule");
  if ("timeSlots" in p) next.timeSlots = validSlots(p.timeSlots);
  if ("frequency" in p) next.frequency = validEnum(p.frequency, FREQUENCIES, "frequency");
  if ("customDays" in p) next.customDays = validDays(p.customDays);
  if ("stockCount" in p) next.stockCount = validOptInt(p.stockCount, "stockCount");
  if ("lowStockThreshold" in p) next.lowStockThreshold = validOptInt(p.lowStockThreshold, "lowStockThreshold");
  if ("notes" in p) next.notes = validStr(p.notes, "notes", 500);
  if ("archived" in p) next.archived = validBool(p.archived, "archived");
  if ("sortOrder" in p) next.sortOrder = validSort(p.sortOrder);
  next.updatedAt = now;
  return next;
}

// ---------- crypto ----------
function hashPin(pin: string, salt: Buffer): Buffer {
  return scryptSync(pin, salt, 64);
}
function verifyPin(pin: string, rec: AuthRecord): boolean {
  const expected = Buffer.from(rec.hash, "hex");
  const actual = hashPin(pin, Buffer.from(rec.salt, "hex"));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
function sha256(v: string): string {
  return createHash("sha256").update(v).digest("hex");
}
function newAuthRecord(pin: string): AuthRecord {
  const salt = randomBytes(16);
  return { salt: salt.toString("hex"), hash: hashPin(pin, salt).toString("hex"), failedAttempts: 0, lockedUntil: null };
}

export function istanbulDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

// ---------- handler ----------
export function handleRedisRequest(cfg: RedisConfig, req: BackendRequest): Promise<BackendResult> {
  return handleStoreRequest(redisStore(cfg), req);
}

export async function handleStoreRequest(cfg: Store, req: BackendRequest): Promise<BackendResult> {
  try {
    return await route(cfg, req);
  } catch (err) {
    if (err instanceof HttpError) {
      const headers: Record<string, string> = {};
      if (typeof err.payload.retryAfterSec === "number") headers["Retry-After"] = String(err.payload.retryAfterSec);
      return { status: err.status, body: err.payload, headers };
    }
    return { status: 502, body: { error: "storage_unreachable" } };
  }
}

async function createSession(cfg: Store): Promise<string> {
  const token = randomBytes(32).toString("hex");
  await cfg.createSession(sha256(token));
  return token;
}

async function isAuthed(cfg: Store, token?: string): Promise<boolean> {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return false;
  return cfg.hasSession(sha256(token));
}

function lockedError(until: number): HttpError {
  const retryAfterSec = Math.max(1, Math.ceil((until - Date.now()) / 1000));
  return new HttpError(429, { error: "locked", retryAfterSec, lockedUntil: until });
}

async function route(cfg: Store, req: BackendRequest): Promise<BackendResult> {
  const method = req.method.toUpperCase();
  const path = req.path.join("/");
  const ok = (body: unknown, status = 200): BackendResult => ({ status, body });

  if (method === "GET" && path === "health") {
    return ok({ ok: true, service: "ilactakip", backend: cfg.backend });
  }

  const auth = await cfg.getJson<AuthRecord | null>(KEY_AUTH, null);

  if (method === "GET" && path === "auth/status") {
    const authenticated = auth ? await isAuthed(cfg, req.sessionToken) : false;
    const lockedUntil = auth?.lockedUntil && auth.lockedUntil > Date.now() ? auth.lockedUntil : null;
    return ok({ initialized: !!auth, authenticated, lockedUntil });
  }

  if (method === "POST" && path === "auth/setup") {
    const body = asObject(req.body);
    if (typeof body.pin !== "string" || !PIN_RE.test(body.pin)) throw bad("PIN must be exactly 4 digits");
    if (auth) throw new HttpError(409, { error: "already_initialized" });
    // NX-style guard against concurrent setup
    const created = await cfg.setJsonIfAbsent(KEY_AUTH, newAuthRecord(body.pin));
    if (!created) throw new HttpError(409, { error: "already_initialized" });
    const token = await createSession(cfg);
    return { status: 200, body: { ok: true }, cookie: { action: "set", token } };
  }

  if (method === "POST" && path === "auth/login") {
    const body = asObject(req.body);
    if (!auth) throw new HttpError(409, { error: "not_initialized" });
    if (auth.lockedUntil && auth.lockedUntil > Date.now()) throw lockedError(auth.lockedUntil);
    const pin = typeof body.pin === "string" ? body.pin : "";
    if (!PIN_RE.test(pin) || !verifyPin(pin, auth)) {
      const failed = (auth.lockedUntil && auth.lockedUntil <= Date.now() ? 0 : auth.failedAttempts) + 1;
      const next: AuthRecord = { ...auth, failedAttempts: failed, lockedUntil: null };
      if (failed >= MAX_FAILED) {
        next.failedAttempts = 0;
        next.lockedUntil = Date.now() + LOCK_MS;
      }
      await cfg.setJson(KEY_AUTH, next);
      if (next.lockedUntil) throw lockedError(next.lockedUntil);
      throw new HttpError(401, { error: "invalid_pin", attemptsRemaining: MAX_FAILED - failed });
    }
    await cfg.setJson(KEY_AUTH, { ...auth, failedAttempts: 0, lockedUntil: null });
    const token = await createSession(cfg);
    return { status: 200, body: { ok: true }, cookie: { action: "set", token } };
  }

  if (method === "POST" && path === "auth/logout") {
    if (req.sessionToken && /^[a-f0-9]{64}$/.test(req.sessionToken)) {
      await cfg.deleteSession(sha256(req.sessionToken));
    }
    return { status: 200, body: { ok: true }, cookie: { action: "clear" } };
  }

  // everything below requires an initialized store and a valid session
  if (!auth || !(await isAuthed(cfg, req.sessionToken))) {
    throw new HttpError(401, { error: "unauthorized" });
  }

  if (method === "POST" && path === "auth/pin") {
    const body = asObject(req.body);
    if (typeof body.newPin !== "string" || !PIN_RE.test(body.newPin)) throw bad("newPin must be exactly 4 digits");
    if (auth.lockedUntil && auth.lockedUntil > Date.now()) throw lockedError(auth.lockedUntil);
    const current = typeof body.currentPin === "string" ? body.currentPin : "";
    if (!PIN_RE.test(current) || !verifyPin(current, auth)) {
      const failed = auth.failedAttempts + 1;
      const next: AuthRecord = { ...auth, failedAttempts: failed, lockedUntil: null };
      if (failed >= MAX_FAILED) {
        next.failedAttempts = 0;
        next.lockedUntil = Date.now() + LOCK_MS;
      }
      await cfg.setJson(KEY_AUTH, next);
      if (next.lockedUntil) throw lockedError(next.lockedUntil);
      throw new HttpError(401, { error: "invalid_pin", attemptsRemaining: MAX_FAILED - failed });
    }
    await cfg.setJson(KEY_AUTH, newAuthRecord(body.newPin)); // current session stays valid
    return ok({ ok: true });
  }

  if (method === "GET" && path === "state") {
    const from = req.query.get("from");
    const to = req.query.get("to");
    if (from) validDate(from, "from");
    if (to) validDate(to, "to");
    const [medications, logs] = await Promise.all([
      cfg.getJson<Med[]>(KEY_MEDS, []),
      cfg.getJson<Log[]>(KEY_LOGS, []),
    ]);
    const filtered = logs.filter((l) => (!from || l.date >= from) && (!to || l.date <= to));
    return ok({ medications, logs: filtered, serverDate: istanbulDate() });
  }

  if (method === "POST" && path === "medications") {
    const body = asObject(req.body);
    const meds = await cfg.getJson<Med[]>(KEY_MEDS, []);
    const med = buildMedication(body, randomUUID(), new Date().toISOString());
    meds.push(med);
    await cfg.setJson(KEY_MEDS, meds);
    return ok({ medication: med }, 201);
  }

  if (req.path[0] === "medications" && req.path.length === 2) {
    const id = validId(req.path[1], "id");
    const meds = await cfg.getJson<Med[]>(KEY_MEDS, []);
    const idx = meds.findIndex((m) => m.id === id);
    if (idx < 0) throw new HttpError(404, { error: "not_found" });
    if (method === "PATCH") {
      meds[idx] = patchMedication(meds[idx], asObject(req.body), new Date().toISOString());
      await cfg.setJson(KEY_MEDS, meds);
      return ok({ medication: meds[idx] });
    }
    if (method === "DELETE") {
      meds.splice(idx, 1);
      const logs = (await cfg.getJson<Log[]>(KEY_LOGS, [])).filter((l) => l.medicationId !== id);
      await cfg.setJson(KEY_MEDS, meds);
      await cfg.setJson(KEY_LOGS, logs);
      return ok({ ok: true, deletedId: id });
    }
  }

  if (method === "POST" && path === "logs/set") {
    const p = asObject(req.body);
    const medicationId = validId(p.medicationId, "medicationId");
    const date = validDate(p.date, "date");
    const timeSlot = validEnum(p.timeSlot, TIME_SLOTS, "timeSlot");
    const status = validEnum(p.status, ["taken", "skipped", "pending"], "status");
    const note = "note" in p ? validStr(p.note, "note", 300) : null;

    const [meds, logs] = await Promise.all([cfg.getJson<Med[]>(KEY_MEDS, []), cfg.getJson<Log[]>(KEY_LOGS, [])]);
    const med = meds.find((m) => m.id === medicationId);
    if (!med) throw new HttpError(404, { error: "not_found" });
    const idx = logs.findIndex((l) => l.medicationId === medicationId && l.date === date && l.timeSlot === timeSlot);
    const prev = idx >= 0 ? logs[idx].status : "pending";

    const wasTaken = prev === "taken";
    const isTaken = status === "taken";
    if (!wasTaken && isTaken && med.stockCount !== null) med.stockCount = Math.max(0, med.stockCount - 1);
    if (wasTaken && !isTaken && med.stockCount !== null) med.stockCount += 1;
    if (wasTaken !== isTaken) med.updatedAt = new Date().toISOString();

    let log: Log | null = null;
    if (status === "pending") {
      if (idx >= 0) logs.splice(idx, 1);
    } else if (idx >= 0) {
      log = { ...logs[idx], status: status as Log["status"], note: note ?? logs[idx].note };
      if (prev !== status) log.takenAt = new Date().toISOString();
      logs[idx] = log;
    } else {
      log = {
        id: randomUUID(),
        medicationId,
        date,
        timeSlot,
        status: status as Log["status"],
        takenAt: new Date().toISOString(),
        note: note ?? "",
      };
      logs.push(log);
    }
    await cfg.setJson(KEY_MEDS, meds);
    await cfg.setJson(KEY_LOGS, logs);
    return ok({ log, medication: med });
  }

  if (method === "GET" && path === "export") {
    const [medications, logs] = await Promise.all([
      cfg.getJson<Med[]>(KEY_MEDS, []),
      cfg.getJson<Log[]>(KEY_LOGS, []),
    ]);
    return ok({ version: 1, exportedAt: new Date().toISOString(), medications, logs });
  }

  if (method === "POST" && path === "import") {
    const p = asObject(req.body);
    const mode = validEnum(p.mode, ["merge", "replace"], "mode");
    if (!Array.isArray(p.medications) || !Array.isArray(p.logs)) throw bad("medications and logs must be arrays");
    if (p.medications.length > 2000 || p.logs.length > 100000) throw bad("import too large");
    const now = new Date().toISOString();
    const importedMeds = p.medications.map((raw) => {
      const o = asObject(raw);
      const id = o.id ? validId(o.id, "id") : randomUUID();
      return buildMedication(
        o,
        id,
        now,
        typeof o.createdAt === "string" ? validStr(o.createdAt, "createdAt", 64) : now,
        typeof o.updatedAt === "string" ? validStr(o.updatedAt, "updatedAt", 64) : now,
      );
    });
    const importedLogs: Log[] = p.logs.map((raw) => {
      const o = asObject(raw);
      return {
        id: o.id ? validId(o.id, "log.id") : randomUUID(),
        medicationId: validId(o.medicationId, "log.medicationId"),
        date: validDate(o.date, "log.date"),
        timeSlot: validEnum(o.timeSlot, TIME_SLOTS, "log.timeSlot"),
        status: validEnum(o.status, ["taken", "skipped"], "log.status") as Log["status"],
        takenAt: validStr(o.takenAt, "log.takenAt", 64),
        note: validStr(o.note, "log.note", 300),
      };
    });

    let meds: Med[];
    let logs: Log[];
    if (mode === "replace") {
      meds = importedMeds;
      logs = importedLogs;
    } else {
      meds = await cfg.getJson<Med[]>(KEY_MEDS, []);
      logs = await cfg.getJson<Log[]>(KEY_LOGS, []);
      for (const m of importedMeds) {
        const i = meds.findIndex((x) => x.id === m.id);
        if (i >= 0) meds[i] = m;
        else meds.push(m);
      }
      for (const l of importedLogs) {
        const i = logs.findIndex(
          (x) => x.id === l.id || (x.medicationId === l.medicationId && x.date === l.date && x.timeSlot === l.timeSlot),
        );
        if (i >= 0) logs[i] = l;
        else logs.push(l);
      }
    }
    const medIds = new Set(meds.map((m) => m.id));
    logs = logs.filter((l) => medIds.has(l.medicationId));
    await cfg.setJson(KEY_MEDS, meds);
    await cfg.setJson(KEY_LOGS, logs);
    return ok({ ok: true, mode, importedMedications: importedMeds.length, importedLogs: importedLogs.length });
  }

  throw new HttpError(404, { error: "not_found" });
}
