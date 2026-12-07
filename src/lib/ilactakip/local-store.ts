import type {
  AuthStatus,
  DoseLog,
  DoseStatus,
  ExportPayload,
  Medication,
  MedicationInput,
  StateResponse,
  TimeSlot,
} from "./types";
import { formatLocalDate } from "./schedule";

const STORAGE_KEY = "ilactakip_local_v1";
const SESSION_KEY = "ilactakip_local_session_v1";
const LOCKOUT_MS = 15 * 60 * 1000;
const MAX_FAILED = 5;

interface LocalDb {
  pinHash: string | null;
  failedAttempts: number;
  lockedUntil: number | null;
  medications: Medication[];
  logs: DoseLog[];
}

function defaultDb(): LocalDb {
  return {
    pinHash: null,
    failedAttempts: 0,
    lockedUntil: null,
    medications: [],
    logs: [],
  };
}

function readDb(): LocalDb {
  if (typeof window === "undefined") return defaultDb();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultDb();
    const parsed = JSON.parse(raw) as Partial<LocalDb>;
    return {
      pinHash: typeof parsed.pinHash === "string" ? parsed.pinHash : null,
      failedAttempts: typeof parsed.failedAttempts === "number" ? parsed.failedAttempts : 0,
      lockedUntil: typeof parsed.lockedUntil === "number" ? parsed.lockedUntil : null,
      medications: Array.isArray(parsed.medications) ? parsed.medications : [],
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
    };
  } catch {
    return defaultDb();
  }
}

function writeDb(db: LocalDb): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

function isLocalAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function setLocalAuthenticated(val: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (val) {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } else {
      window.sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore
  }
}

async function hashPin(pin: string): Promise<string> {
  const input = `ilactakip-local-v1:${pin}`;
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const bytes = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Fallback deterministic hash for non-secure contexts
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv_${(h >>> 0).toString(16)}`;
}

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export class LocalApiError extends Error {
  status: number;
  data: Record<string, unknown>;

  constructor(status: number, data: Record<string, unknown>, message?: string) {
    super(message ?? String(data.error ?? "local_error"));
    this.status = status;
    this.data = data;
  }
}

export const localStore = {
  getAuthStatus(): AuthStatus {
    const db = readDb();
    const now = Date.now();
    const lockedUntil = db.lockedUntil && db.lockedUntil > now ? db.lockedUntil : null;
    if (db.lockedUntil && !lockedUntil) {
      db.lockedUntil = null;
      db.failedAttempts = 0;
      writeDb(db);
    }
    return {
      initialized: db.pinHash !== null,
      authenticated: db.pinHash !== null && isLocalAuthenticated(),
      lockedUntil,
    };
  },

  async setupPin(pin: string): Promise<{ ok: true }> {
    if (!/^\d{4}$/.test(pin)) {
      throw new LocalApiError(400, { error: "invalid_pin" });
    }
    const db = readDb();
    if (db.pinHash !== null) {
      throw new LocalApiError(409, { error: "already_initialized" });
    }
    db.pinHash = await hashPin(pin);
    db.failedAttempts = 0;
    db.lockedUntil = null;
    writeDb(db);
    setLocalAuthenticated(true);
    return { ok: true };
  },

  async login(pin: string): Promise<{ ok: true }> {
    if (!/^\d{4}$/.test(pin)) {
      throw new LocalApiError(400, { error: "invalid_pin" });
    }
    const db = readDb();
    const now = Date.now();
    if (db.lockedUntil && db.lockedUntil > now) {
      const retryAfterSec = Math.ceil((db.lockedUntil - now) / 1000);
      throw new LocalApiError(429, {
        error: "locked",
        retryAfterSec,
        lockedUntil: db.lockedUntil,
      });
    }
    const candidate = await hashPin(pin);
    if (!db.pinHash || candidate !== db.pinHash) {
      db.failedAttempts += 1;
      if (db.failedAttempts >= MAX_FAILED) {
        db.lockedUntil = now + LOCKOUT_MS;
        db.failedAttempts = 0;
        writeDb(db);
        throw new LocalApiError(429, {
          error: "locked",
          retryAfterSec: Math.ceil(LOCKOUT_MS / 1000),
          lockedUntil: db.lockedUntil,
        });
      }
      writeDb(db);
      throw new LocalApiError(401, {
        error: "invalid_credentials",
        attemptsRemaining: MAX_FAILED - db.failedAttempts,
      });
    }
    db.failedAttempts = 0;
    db.lockedUntil = null;
    writeDb(db);
    setLocalAuthenticated(true);
    return { ok: true };
  },

  logout(): { ok: true } {
    setLocalAuthenticated(false);
    return { ok: true };
  },

  async changePin(currentPin: string, newPin: string): Promise<{ ok: true }> {
    if (!/^\d{4}$/.test(newPin)) {
      throw new LocalApiError(400, { error: "invalid_pin" });
    }
    const db = readDb();
    const currentHash = await hashPin(currentPin);
    if (!db.pinHash || currentHash !== db.pinHash) {
      throw new LocalApiError(401, { error: "invalid_credentials" });
    }
    db.pinHash = await hashPin(newPin);
    writeDb(db);
    return { ok: true };
  },

  getState(from: string, to: string): StateResponse {
    const db = readDb();
    const filteredLogs = db.logs.filter((l) => l.date >= from && l.date <= to);
    return {
      medications: [...db.medications].sort((a, b) => a.sortOrder - b.sortOrder),
      logs: filteredLogs,
      serverDate: formatLocalDate(new Date()),
    };
  },

  createMedication(input: MedicationInput): { medication: Medication } {
    const db = readDb();
    const nowIso = new Date().toISOString();
    const medication: Medication = {
      id: makeId("med"),
      name: input.name.trim(),
      dosage: input.dosage.trim(),
      category: input.category,
      mealRule: input.mealRule,
      timeSlots: input.timeSlots,
      frequency: input.frequency,
      customDays: input.customDays ?? [],
      stockCount: input.stockCount,
      lowStockThreshold: input.lowStockThreshold,
      notes: input.notes ?? "",
      archived: false,
      sortOrder: input.sortOrder ?? db.medications.length,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    db.medications.push(medication);
    writeDb(db);
    return { medication };
  },

  updateMedication(id: string, patch: Partial<MedicationInput>): { medication: Medication } {
    const db = readDb();
    const idx = db.medications.findIndex((m) => m.id === id);
    if (idx === -1) {
      throw new LocalApiError(404, { error: "not_found" });
    }
    const updated: Medication = {
      ...db.medications[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    db.medications[idx] = updated;
    writeDb(db);
    return { medication: updated };
  },

  deleteMedication(id: string): { ok: true; deletedId: string } {
    const db = readDb();
    db.medications = db.medications.filter((m) => m.id !== id);
    db.logs = db.logs.filter((l) => l.medicationId !== id);
    writeDb(db);
    return { ok: true, deletedId: id };
  },

  setLog(payload: {
    medicationId: string;
    date: string;
    timeSlot: TimeSlot;
    status: DoseStatus;
    note?: string;
  }): { log: DoseLog | null; medication: Medication } {
    const db = readDb();
    const medIdx = db.medications.findIndex((m) => m.id === payload.medicationId);
    if (medIdx === -1) {
      throw new LocalApiError(404, { error: "not_found" });
    }

    const existingIdx = db.logs.findIndex(
      (l) =>
        l.medicationId === payload.medicationId &&
        l.date === payload.date &&
        l.timeSlot === payload.timeSlot,
    );
    const prevStatus: DoseStatus =
      existingIdx >= 0 ? db.logs[existingIdx].status : "pending";

    const med = { ...db.medications[medIdx] };
    if (med.stockCount != null) {
      if (prevStatus !== "taken" && payload.status === "taken") {
        med.stockCount = Math.max(0, med.stockCount - 1);
      } else if (prevStatus === "taken" && payload.status !== "taken") {
        med.stockCount = med.stockCount + 1;
      }
      med.updatedAt = new Date().toISOString();
      db.medications[medIdx] = med;
    }

    let resultLog: DoseLog | null = null;
    if (payload.status === "pending") {
      if (existingIdx >= 0) {
        db.logs.splice(existingIdx, 1);
      }
    } else {
      const nextLog: DoseLog = {
        id: existingIdx >= 0 ? db.logs[existingIdx].id : makeId("log"),
        medicationId: payload.medicationId,
        date: payload.date,
        timeSlot: payload.timeSlot,
        status: payload.status,
        takenAt: new Date().toISOString(),
        note: payload.note ?? "",
      };
      if (existingIdx >= 0) {
        db.logs[existingIdx] = nextLog;
      } else {
        db.logs.push(nextLog);
      }
      resultLog = nextLog;
    }

    writeDb(db);
    return { log: resultLog, medication: med };
  },

  exportData(): ExportPayload {
    const db = readDb();
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      medications: db.medications,
      logs: db.logs,
    };
  },

  importData(payload: {
    mode: "merge" | "replace";
    medications: Medication[];
    logs: DoseLog[];
  }): { ok: true; mode: string; importedMedications: number; importedLogs: number } {
    const db = readDb();
    if (payload.mode === "replace") {
      db.medications = payload.medications;
      db.logs = payload.logs;
    } else {
      const medMap = new Map(db.medications.map((m) => [m.id, m]));
      for (const med of payload.medications) {
        medMap.set(med.id, med);
      }
      db.medications = Array.from(medMap.values());

      const logMap = new Map(
        db.logs.map((l) => [`${l.medicationId}::${l.date}::${l.timeSlot}`, l]),
      );
      for (const log of payload.logs) {
        logMap.set(`${log.medicationId}::${log.date}::${log.timeSlot}`, log);
      }
      db.logs = Array.from(logMap.values());
    }
    writeDb(db);
    return {
      ok: true,
      mode: payload.mode,
      importedMedications: payload.medications.length,
      importedLogs: payload.logs.length,
    };
  },
};
