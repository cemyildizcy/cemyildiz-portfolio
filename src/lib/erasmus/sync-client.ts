import {
  createInitialUserState,
  type ErasmusUserState,
  type SyncMode,
  validateAndMergeImportedState,
} from "@/lib/erasmus/engine";

const LOCAL_STORAGE_KEY = "erasmus_local_v1";

export interface AuthStatusResponse {
  mode: SyncMode;
  initialized: boolean;
  authenticated: boolean;
  lockedUntil: number | null;
}

export class SyncApiError extends Error {
  status: number;
  retryAfterSec?: number;
  lockedUntil?: number;

  constructor(
    message: string,
    status: number,
    extra?: { retryAfterSec?: number; lockedUntil?: number },
  ) {
    super(message);
    this.name = "SyncApiError";
    this.status = status;
    this.retryAfterSec = extra?.retryAfterSec;
    this.lockedUntil = extra?.lockedUntil;
  }
}

export function loadLocalState(): ErasmusUserState {
  if (typeof window === "undefined") return createInitialUserState();
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return createInitialUserState();
    const parsed = JSON.parse(raw);
    const validated = validateAndMergeImportedState(
      createInitialUserState(),
      parsed,
      "replace",
    );
    return validated ?? createInitialUserState();
  } catch {
    return createInitialUserState();
  }
}

export function saveLocalState(state: ErasmusUserState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchJson<T>(
  path: string,
  init?: RequestInit,
): Promise<{ status: number; ok: boolean; data: T | null }> {
  try {
    const res = await fetch(`/api/erasmus/${path}`, {
      ...init,
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    });
    let data: T | null = null;
    try {
      data = (await res.json()) as T;
    } catch {
      data = null;
    }
    return { status: res.status, ok: res.ok, data };
  } catch {
    return { status: 0, ok: false, data: null };
  }
}

export async function checkAuthStatus(): Promise<AuthStatusResponse> {
  const res = await fetchJson<{
    initialized?: boolean;
    authenticated?: boolean;
    lockedUntil?: number | null;
    locked_until?: number | null;
    mode?: string;
    error?: string;
  }>("auth/status", { method: "GET" });

  if (
    res.status === 0 ||
    res.status === 502 ||
    res.status === 503 ||
    res.data?.error === "sync_not_configured" ||
    res.data?.error === "upstream_unreachable" ||
    res.data?.mode === "local"
  ) {
    return {
      mode: "local",
      initialized: false,
      authenticated: true,
      lockedUntil: null,
    };
  }

  if (!res.ok || !res.data) {
    return {
      mode: "local",
      initialized: false,
      authenticated: true,
      lockedUntil: null,
    };
  }

  const rawLock = res.data.lockedUntil ?? res.data.locked_until ?? null;
  const lockedUntil =
    typeof rawLock === "number"
      ? rawLock < 1e12
        ? rawLock * 1000
        : rawLock
      : null;

  return {
    mode: "vps",
    initialized: Boolean(res.data.initialized),
    authenticated: Boolean(res.data.authenticated),
    lockedUntil,
  };
}

export async function setupVpsPin(pin: string): Promise<void> {
  const res = await fetchJson<{ error?: string; message?: string }>("auth/setup", {
    method: "POST",
    body: JSON.stringify({ pin }),
  });
  if (!res.ok) {
    throw new SyncApiError(
      res.data?.message || res.data?.error || "PIN kurulumu başarısız.",
      res.status,
    );
  }
}

export async function loginVpsPin(pin: string): Promise<void> {
  const res = await fetchJson<{
    error?: string;
    message?: string;
    retryAfterSec?: number;
    retry_after?: number;
    lockedUntil?: number;
    locked_until?: number;
    attemptsRemaining?: number;
    attempts_remaining?: number;
  }>("auth/login", {
    method: "POST",
    body: JSON.stringify({ pin }),
  });

  if (!res.ok) {
    const rawLock = res.data?.lockedUntil ?? res.data?.locked_until;
    const lockedUntil =
      typeof rawLock === "number"
        ? rawLock < 1e12
          ? rawLock * 1000
          : rawLock
        : undefined;
    const left = res.data?.attemptsRemaining ?? res.data?.attempts_remaining;
    const msg =
      res.status === 429
        ? "Çok fazla hatalı deneme. 15 dk kilitlendi."
        : typeof left === "number"
          ? `Hatalı PIN. Kalan deneme hakkı: ${left}`
          : res.data?.message || "Hatalı PIN. Tekrar deneyin.";

    throw new SyncApiError(msg, res.status, {
      retryAfterSec:
        res.data?.retryAfterSec ??
        res.data?.retry_after ??
        (res.data as { retryAfter?: number } | null)?.retryAfter,
      lockedUntil,
    });
  }
}

export async function logoutVps(): Promise<void> {
  await fetchJson("auth/logout", { method: "POST" });
}

export async function pullVpsState(): Promise<ErasmusUserState | null> {
  const res = await fetchJson<{ state?: unknown; data?: unknown } & Partial<ErasmusUserState>>(
    "state",
    { method: "GET" },
  );
  if (!res.ok || !res.data) return null;

  const candidate = res.data.state ?? res.data.data ?? res.data;
  return validateAndMergeImportedState(createInitialUserState(), candidate, "replace");
}

export async function pushVpsState(state: ErasmusUserState): Promise<boolean> {
  const res = await fetchJson("state", {
    method: "PUT",
    body: JSON.stringify({ state, updatedAt: state.updatedAt }),
  });
  return res.ok;
}
