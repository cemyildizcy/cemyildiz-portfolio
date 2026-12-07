import type {
  AuthStatus,
  DoseLog,
  DoseStatus,
  ExportPayload,
  Medication,
  MedicationInput,
  StateResponse,
  SyncMode,
  TimeSlot,
} from "./types";
import { localStore } from "./local-store";

export class ApiClientError extends Error {
  status: number;
  data: Record<string, unknown>;

  constructor(status: number, data: Record<string, unknown>, message?: string) {
    super(message ?? String(data.error ?? "request_failed"));
    this.status = status;
    this.data = data;
  }
}

async function requestJson<T>(
  path: string,
  options?: { method?: string; body?: unknown },
): Promise<T> {
  const method = options?.method ?? "GET";
  const headers: Record<string, string> = { Accept: "application/json" };
  let body: string | undefined;

  if (options?.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  const res = await fetch(`/api/ilactakip/${path}`, {
    method,
    headers,
    body,
    credentials: "same-origin",
    cache: "no-store",
  });

  let data: Record<string, unknown> = {};
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    data = {};
  }

  if (!res.ok) {
    throw new ApiClientError(res.status, data);
  }

  return data as T;
}

export interface IlacTakipClient {
  mode: SyncMode;
  getAuthStatus(): Promise<{ status: AuthStatus; mode: SyncMode }>;
  setupPin(pin: string): Promise<{ ok: true }>;
  login(pin: string): Promise<{ ok: true }>;
  logout(): Promise<{ ok: true }>;
  changePin(currentPin: string, newPin: string): Promise<{ ok: true }>;
  getState(from: string, to: string): Promise<StateResponse>;
  createMedication(input: MedicationInput): Promise<{ medication: Medication }>;
  updateMedication(
    id: string,
    patch: Partial<MedicationInput>,
  ): Promise<{ medication: Medication }>;
  deleteMedication(id: string): Promise<{ ok: true; deletedId: string }>;
  setLog(payload: {
    medicationId: string;
    date: string;
    timeSlot: TimeSlot;
    status: DoseStatus;
    note?: string;
  }): Promise<{ log: DoseLog | null; medication: Medication }>;
  exportData(): Promise<ExportPayload>;
  importData(payload: {
    mode: "merge" | "replace";
    medications: Medication[];
    logs: DoseLog[];
  }): Promise<{ ok: true; mode: string; importedMedications: number; importedLogs: number }>;
}

export function createClient(): IlacTakipClient {
  let currentMode: SyncMode = "vps";

  return {
    get mode() {
      return currentMode;
    },

    async getAuthStatus() {
      try {
        const status = await requestJson<AuthStatus>("auth/status");
        currentMode = "vps";
        return { status, mode: "vps" };
      } catch (err) {
        if (
          err instanceof ApiClientError &&
          err.status === 503 &&
          err.data.error === "sync_not_configured"
        ) {
          currentMode = "local";
          return { status: localStore.getAuthStatus(), mode: "local" };
        }
        throw err;
      }
    },

    async setupPin(pin) {
      if (currentMode === "local") return localStore.setupPin(pin);
      return requestJson<{ ok: true }>("auth/setup", {
        method: "POST",
        body: { pin },
      });
    },

    async login(pin) {
      if (currentMode === "local") return localStore.login(pin);
      return requestJson<{ ok: true }>("auth/login", {
        method: "POST",
        body: { pin },
      });
    },

    async logout() {
      if (currentMode === "local") return localStore.logout();
      return requestJson<{ ok: true }>("auth/logout", { method: "POST" });
    },

    async changePin(currentPin, newPin) {
      if (currentMode === "local") return localStore.changePin(currentPin, newPin);
      return requestJson<{ ok: true }>("auth/pin", {
        method: "POST",
        body: { currentPin, newPin },
      });
    },

    async getState(from, to) {
      if (currentMode === "local") return localStore.getState(from, to);
      return requestJson<StateResponse>(
        `state?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
      );
    },

    async createMedication(input) {
      if (currentMode === "local") return localStore.createMedication(input);
      return requestJson<{ medication: Medication }>("medications", {
        method: "POST",
        body: input,
      });
    },

    async updateMedication(id, patch) {
      if (currentMode === "local") return localStore.updateMedication(id, patch);
      return requestJson<{ medication: Medication }>(
        `medications/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          body: patch,
        },
      );
    },

    async deleteMedication(id) {
      if (currentMode === "local") return localStore.deleteMedication(id);
      return requestJson<{ ok: true; deletedId: string }>(
        `medications/${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
    },

    async setLog(payload) {
      if (currentMode === "local") return localStore.setLog(payload);
      return requestJson<{ log: DoseLog | null; medication: Medication }>(
        "logs/set",
        {
          method: "POST",
          body: payload,
        },
      );
    },

    async exportData() {
      if (currentMode === "local") return localStore.exportData();
      return requestJson<ExportPayload>("export");
    },

    async importData(payload) {
      if (currentMode === "local") return localStore.importData(payload);
      return requestJson<{
        ok: true;
        mode: string;
        importedMedications: number;
        importedLogs: number;
      }>("import", {
        method: "POST",
        body: payload,
      });
    },
  };
}
