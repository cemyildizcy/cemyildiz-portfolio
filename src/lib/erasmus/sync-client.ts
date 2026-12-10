import {
  createInitialUserState,
  type ErasmusUserState,
  type SyncMode,
  validateAndMergeImportedState,
} from "@/lib/erasmus/engine";

const LEGACY_LOCAL_STORAGE_KEY = "erasmus_local_v1";
const USER_STORAGE_PREFIX = "erasmus42_state_";

export interface AuthUser {
  id: number;
  username: string;
  displayName: string;
}

export type AuthType = "user" | "pin" | null;

export interface AuthStatusResponse {
  mode: SyncMode;
  initialized: boolean;
  authenticated: boolean;
  authType: AuthType;
  user: AuthUser | null;
  lockedUntil: number | null;
  multiUser: boolean;
}

export class SyncApiError extends Error {
  status: number;
  code?: string;
  retryAfterSec?: number;
  lockedUntil?: number;
  attemptsRemaining?: number;

  constructor(
    message: string,
    status: number,
    extra?: {
      code?: string;
      retryAfterSec?: number;
      lockedUntil?: number;
      attemptsRemaining?: number;
    },
  ) {
    super(message);
    this.name = "SyncApiError";
    this.status = status;
    this.code = extra?.code;
    this.retryAfterSec = extra?.retryAfterSec;
    this.lockedUntil = extra?.lockedUntil;
    this.attemptsRemaining = extra?.attemptsRemaining;
  }
}

export function getLocalStorageKey(username?: string | null): string {
  const clean = username?.trim().toLowerCase();
  if (!clean || clean === "pin-legacy") {
    return LEGACY_LOCAL_STORAGE_KEY;
  }
  return `${USER_STORAGE_PREFIX}${clean}`;
}

export function loadLocalState(username?: string | null): ErasmusUserState {
  if (typeof window === "undefined") return createInitialUserState();
  try {
    const key = getLocalStorageKey(username);
    const raw = window.localStorage.getItem(key);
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

export function saveLocalState(
  state: ErasmusUserState,
  username?: string | null,
): void {
  if (typeof window === "undefined") return;
  try {
    const key = getLocalStorageKey(username);
    window.localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function hasSubstantialProgress(state: ErasmusUserState): boolean {
  if (state.attempts.length > 0) return true;
  if (state.mockExams.length > 0) return true;
  if (Object.keys(state.vocabProgress).length > 0) return true;
  if (Object.values(state.bookTicks).some(Boolean)) return true;
  for (const dp of Object.values(state.dayProgress)) {
    if (dp.completedAt) return true;
    if (Object.values(dp.steps).some(Boolean)) return true;
    if (Object.values(dp.resourceTicks).some(Boolean)) return true;
  }
  return false;
}

function normalizeLockedUntil(rawLock: unknown): number | null {
  if (typeof rawLock !== "number" || !Number.isFinite(rawLock)) return null;
  return rawLock < 1e12 ? rawLock * 1000 : rawLock;
}

function parseAuthUser(raw: unknown): AuthUser | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.username !== "string" || typeof r.displayName !== "string") {
    return null;
  }
  return {
    id: typeof r.id === "number" ? r.id : 0,
    username: r.username,
    displayName: r.displayName,
  };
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
    authType?: AuthType;
    user?: unknown;
    lockedUntil?: number | null;
    locked_until?: number | null;
    multiUser?: boolean;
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
      authType: null,
      user: null,
      lockedUntil: null,
      multiUser: false,
    };
  }

  if (!res.ok || !res.data) {
    return {
      mode: "local",
      initialized: false,
      authenticated: true,
      authType: null,
      user: null,
      lockedUntil: null,
      multiUser: false,
    };
  }

  const lockedUntil = normalizeLockedUntil(
    res.data.lockedUntil ?? res.data.locked_until ?? null,
  );
  const user = parseAuthUser(res.data.user);
  const authType: AuthType =
    res.data.authType === "user" || res.data.authType === "pin"
      ? res.data.authType
      : res.data.authenticated
        ? user && user.username !== "pin-legacy"
          ? "user"
          : "pin"
        : null;

  return {
    mode: "vps",
    initialized: Boolean(res.data.initialized),
    authenticated: Boolean(res.data.authenticated),
    authType,
    user,
    lockedUntil,
    multiUser: res.data.multiUser !== false,
  };
}

export async function registerAccount(params: {
  username: string;
  displayName: string;
  password: string;
  initialState?: ErasmusUserState;
}): Promise<AuthUser> {
  const res = await fetchJson<{
    ok?: boolean;
    user?: unknown;
    error?: string;
    message?: string;
  }>("auth/register", {
    method: "POST",
    body: JSON.stringify({
      username: params.username.trim().toLowerCase(),
      displayName: params.displayName.trim(),
      password: params.password,
      ...(params.initialState ? { initialState: params.initialState } : {}),
    }),
  });

  if (!res.ok) {
    throw new SyncApiError(
      res.data?.message ||
        (res.status === 409
          ? "Bu kullanıcı adı zaten alınmış."
          : "Hesap oluşturulamadı. Bilgileri kontrol edin."),
      res.status,
      { code: res.data?.error },
    );
  }

  const user = parseAuthUser(res.data?.user);
  if (!user) {
    return {
      id: 0,
      username: params.username.trim().toLowerCase(),
      displayName: params.displayName.trim() || params.username.trim().toLowerCase(),
    };
  }
  return user;
}

export async function loginAccount(params: {
  username: string;
  password: string;
}): Promise<AuthUser> {
  const res = await fetchJson<{
    ok?: boolean;
    user?: unknown;
    error?: string;
    message?: string;
    retryAfterSec?: number;
    retry_after?: number;
    retryAfter?: number;
    lockedUntil?: number;
    locked_until?: number;
    attemptsRemaining?: number;
    attempts_remaining?: number;
  }>("auth/login", {
    method: "POST",
    body: JSON.stringify({
      username: params.username.trim().toLowerCase(),
      password: params.password,
    }),
  });

  if (!res.ok) {
    const lockedUntil =
      normalizeLockedUntil(res.data?.lockedUntil ?? res.data?.locked_until) ?? undefined;
    const left = res.data?.attemptsRemaining ?? res.data?.attempts_remaining;
    const msg =
      res.status === 429
        ? res.data?.message || "Çok fazla hatalı deneme. 15 dakika kilitlendi."
        : res.data?.message ||
          (typeof left === "number"
            ? `Kullanıcı adı veya şifre hatalı. Kalan deneme: ${left}`
            : "Kullanıcı adı veya şifre hatalı.");

    throw new SyncApiError(msg, res.status, {
      code: res.data?.error,
      retryAfterSec:
        res.data?.retryAfterSec ?? res.data?.retry_after ?? res.data?.retryAfter,
      lockedUntil,
      attemptsRemaining: left,
    });
  }

  const user = parseAuthUser(res.data?.user);
  if (!user) {
    return {
      id: 0,
      username: params.username.trim().toLowerCase(),
      displayName: params.username.trim().toLowerCase(),
    };
  }
  return user;
}

export async function fetchCurrentUser(): Promise<{
  authType: AuthType;
  user: AuthUser;
} | null> {
  const res = await fetchJson<{
    ok?: boolean;
    authType?: AuthType;
    user?: unknown;
  }>("auth/me", { method: "GET" });
  if (!res.ok || !res.data) return null;
  const user = parseAuthUser(res.data.user);
  if (!user) return null;
  return {
    authType: res.data.authType ?? "user",
    user,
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
    retryAfter?: number;
    lockedUntil?: number;
    locked_until?: number;
    attemptsRemaining?: number;
    attempts_remaining?: number;
  }>("auth/login", {
    method: "POST",
    body: JSON.stringify({ pin }),
  });

  if (!res.ok) {
    const lockedUntil =
      normalizeLockedUntil(res.data?.lockedUntil ?? res.data?.locked_until) ?? undefined;
    const left = res.data?.attemptsRemaining ?? res.data?.attempts_remaining;
    const msg =
      res.status === 429
        ? "Çok fazla hatalı deneme. 15 dk kilitlendi."
        : typeof left === "number"
          ? `Hatalı PIN. Kalan deneme hakkı: ${left}`
          : res.data?.message || "Hatalı PIN. Tekrar deneyin.";

    throw new SyncApiError(msg, res.status, {
      retryAfterSec:
        res.data?.retryAfterSec ?? res.data?.retry_after ?? res.data?.retryAfter,
      lockedUntil,
      attemptsRemaining: left,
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
  if (!candidate || typeof candidate !== "object") return null;
  return validateAndMergeImportedState(createInitialUserState(), candidate, "replace");
}

export async function pushVpsState(state: ErasmusUserState): Promise<boolean> {
  const res = await fetchJson("state", {
    method: "PUT",
    body: JSON.stringify({ state, updatedAt: state.updatedAt }),
  });
  return res.ok;
}
