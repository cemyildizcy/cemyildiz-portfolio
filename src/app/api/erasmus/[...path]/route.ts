import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SESSION_COOKIE_NAME = "erasmus_session";
const SESSION_MAX_AGE_SECONDS = 2592000; // 30 days
const UPSTREAM_TIMEOUT_MS = 10_000;

const ALLOWED_METHODS_BY_PATH: Record<string, ReadonlySet<string>> = {
  health: new Set(["GET"]),
  "auth/status": new Set(["GET"]),
  "auth/me": new Set(["GET"]),
  "auth/register": new Set(["POST"]),
  "auth/setup": new Set(["POST"]),
  "auth/login": new Set(["POST"]),
  "auth/logout": new Set(["POST"]),
  state: new Set(["GET", "PUT"]),
  export: new Set(["GET"]),
  import: new Set(["POST"]),
};

function isUnsafeSegment(seg: string): boolean {
  if (!seg || seg.length > 80) return true;
  if (seg === "." || seg === "..") return true;
  if (/[\/\\?#%\x00-\x1f\x7f\s]/.test(seg)) return true;
  return false;
}

function validateProxyPath(segments: string[] | undefined): string | null {
  if (!Array.isArray(segments) || segments.length === 0 || segments.length > 2) {
    return null;
  }

  for (const seg of segments) {
    if (typeof seg !== "string" || isUnsafeSegment(seg)) {
      return null;
    }
  }

  const joined = segments.join("/");
  return Object.prototype.hasOwnProperty.call(ALLOWED_METHODS_BY_PATH, joined)
    ? joined
    : null;
}

function buildUpstreamUrl(baseUrl: string, validatedPath: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const apiBase = cleanBase.endsWith("/api") ? cleanBase : `${cleanBase}/api`;
  return new URL(`${apiBase}/${validatedPath}`).toString();
}

function shouldSetSessionCookie(validatedPath: string, method: string): boolean {
  return (
    method === "POST" &&
    (validatedPath === "auth/register" ||
      validatedPath === "auth/setup" ||
      validatedPath === "auth/login")
  );
}

function shouldClearSessionCookie(validatedPath: string, method: string): boolean {
  return method === "POST" && validatedPath === "auth/logout";
}

function stripTokenFromPayload(payload: unknown): {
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

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function handleProxy(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse> {
  const { path } = await context.params;
  const validatedPath = validateProxyPath(path);

  if (!validatedPath) {
    return NextResponse.json(
      { error: "invalid_path" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const method = request.method.toUpperCase();
  const allowedMethods = ALLOWED_METHODS_BY_PATH[validatedPath];
  if (!allowedMethods.has(method)) {
    return NextResponse.json(
      { error: "method_not_allowed" },
      { status: 405, headers: { "Cache-Control": "no-store" } },
    );
  }

  const baseUrl = process.env.ERASMUS_API_URL?.trim();
  const proxySecret = process.env.ERASMUS_PROXY_SECRET?.trim();
  if (!baseUrl || !proxySecret) {
    return NextResponse.json(
      { error: "sync_not_configured", mode: "local" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  let upstreamUrl: string;
  try {
    upstreamUrl = buildUpstreamUrl(baseUrl, validatedPath);
  } catch {
    return NextResponse.json(
      { error: "sync_not_configured", mode: "local" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const headers = new Headers();
  headers.set("Accept", "application/json");
  headers.set("X-Proxy-Secret", proxySecret);

  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (sessionToken) {
    headers.set("Authorization", `Bearer ${sessionToken}`);
  }

  let body: string | undefined;
  if (method !== "GET" && method !== "HEAD" && method !== "DELETE") {
    const rawBody = await request.text();
    if (rawBody.length > 0) {
      headers.set("Content-Type", "application/json");
      body = rawBody;
    }
  }

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch(upstreamUrl, {
      method,
      headers,
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    return NextResponse.json(
      { error: "upstream_unreachable", mode: "local" },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }

  const contentType = upstreamResponse.headers.get("content-type") ?? "";
  let responseBody: unknown = null;
  if (contentType.includes("application/json")) {
    try {
      responseBody = await upstreamResponse.json();
    } catch {
      responseBody = { error: "invalid_upstream_json" };
    }
  } else {
    const text = await upstreamResponse.text();
    responseBody = text ? { message: text } : {};
  }

  let tokenToSet: string | null = null;
  if (shouldSetSessionCookie(validatedPath, method) && upstreamResponse.ok) {
    const { sanitized, token } = stripTokenFromPayload(responseBody);
    responseBody = sanitized;
    tokenToSet = token;
  }

  const responseHeaders: Record<string, string> = {
    "Cache-Control": "no-store",
  };
  const retryAfter = upstreamResponse.headers.get("retry-after");
  if (retryAfter) {
    responseHeaders["Retry-After"] = retryAfter;
  }

  const response = NextResponse.json(responseBody, {
    status: upstreamResponse.status,
    headers: responseHeaders,
  });

  if (tokenToSet) {
    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: tokenToSet,
      ...cookieOptions(SESSION_MAX_AGE_SECONDS),
    });
  }

  if (shouldClearSessionCookie(validatedPath, method)) {
    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: "",
      ...cookieOptions(0),
    });
  }

  return response;
}

export async function GET(request: NextRequest, context: RouteContext) {
  return handleProxy(request, context);
}

export async function POST(request: NextRequest, context: RouteContext) {
  return handleProxy(request, context);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return handleProxy(request, context);
}
