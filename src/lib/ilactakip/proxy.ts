export const SESSION_COOKIE_NAME = "ilactakip_session";
export const SESSION_MAX_AGE_SECONDS = 2592000; // 30 days

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,80}$/;
const DATE_PARAM_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const EXACT_ALLOWED_PATHS = new Set<string>([
  "health",
  "auth/status",
  "auth/setup",
  "auth/login",
  "auth/logout",
  "auth/pin",
  "state",
  "medications",
  "logs/set",
  "export",
  "import",
]);

function isUnsafeSegment(seg: string): boolean {
  if (!seg || seg.length > 80) return true;
  if (seg === "." || seg === "..") return true;
  if (/[\/\\?#%\x00-\x1f\x7f\s]/.test(seg)) return true;
  return false;
}

/**
 * Validates catch-all route segments against a strict allowlist.
 * Prevents SSRF and path traversal.
 */
export function validateProxyPath(segments: string[] | undefined): string | null {
  if (!Array.isArray(segments) || segments.length === 0 || segments.length > 2) {
    return null;
  }

  for (const seg of segments) {
    if (typeof seg !== "string" || isUnsafeSegment(seg)) {
      return null;
    }
  }

  const joined = segments.join("/");
  if (EXACT_ALLOWED_PATHS.has(joined)) {
    return joined;
  }

  if (segments.length === 2 && segments[0] === "medications" && SAFE_ID_REGEX.test(segments[1])) {
    return joined;
  }

  return null;
}

/**
 * Builds the upstream VPS API URL safely, allowing only validated query parameters.
 */
export function buildUpstreamUrl(
  baseUrl: string,
  validatedPath: string,
  searchParams?: URLSearchParams,
): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const url = new URL(`${cleanBase}/v1/${validatedPath}`);

  if (validatedPath === "state" && searchParams) {
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    if (from && DATE_PARAM_REGEX.test(from)) {
      url.searchParams.set("from", from);
    }
    if (to && DATE_PARAM_REGEX.test(to)) {
      url.searchParams.set("to", to);
    }
  }

  return url.toString();
}

export function shouldSetSessionCookie(validatedPath: string, method: string): boolean {
  return (
    method.toUpperCase() === "POST" &&
    (validatedPath === "auth/setup" || validatedPath === "auth/login")
  );
}

export function shouldClearSessionCookie(validatedPath: string, method: string): boolean {
  return method.toUpperCase() === "POST" && validatedPath === "auth/logout";
}

/**
 * Strips raw `token` from auth responses before returning JSON to the browser.
 */
export function stripTokenFromPayload(payload: unknown): {
  sanitized: unknown;
  token: string | null;
} {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { sanitized: payload, token: null };
  }

  const record = payload as Record<string, unknown>;
  if (typeof record.token === "string" && record.token.length > 0) {
    const { token, ...rest } = record;
    return { sanitized: rest, token: token as string };
  }

  return { sanitized: payload, token: null };
}
