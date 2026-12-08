import { NextRequest, NextResponse } from "next/server";
import {
  buildUpstreamUrl,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  shouldClearSessionCookie,
  shouldSetSessionCookie,
  stripTokenFromPayload,
  validateProxyPath,
} from "@/lib/ilactakip/proxy";

import { handleBlobRequest, hasBlobConfig } from "@/lib/ilactakip/blob-backend";
import {
  getRedisConfig,
  handleRedisRequest,
  type BackendRequest,
  type BackendResult,
} from "@/lib/ilactakip/redis-backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/api/ilactakip",
    maxAge,
  };
}

async function handleBuiltin(
  request: NextRequest,
  path: string[],
  run: (req: BackendRequest) => Promise<BackendResult>,
): Promise<NextResponse> {
  const method = request.method.toUpperCase();
  let body: unknown = undefined;
  if (method !== "GET" && method !== "HEAD" && method !== "DELETE") {
    const raw = await request.text();
    if (raw.length > 0) {
      try {
        body = JSON.parse(raw);
      } catch {
        return NextResponse.json(
          { error: "validation_error", message: "invalid JSON" },
          { status: 400, headers: { "Cache-Control": "no-store" } },
        );
      }
    }
  }
  const result = await run({
    method,
    path,
    query: request.nextUrl.searchParams,
    body,
    sessionToken: request.cookies.get(SESSION_COOKIE_NAME)?.value,
  });
  const response = NextResponse.json(result.body, {
    status: result.status,
    headers: { "Cache-Control": "no-store", ...(result.headers ?? {}) },
  });
  if (result.cookie?.action === "set") {
    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: result.cookie.token,
      ...cookieOptions(SESSION_MAX_AGE_SECONDS),
    });
  } else if (result.cookie?.action === "clear") {
    response.cookies.set({ name: SESSION_COOKIE_NAME, value: "", ...cookieOptions(0) });
  }
  return response;
}

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function handleProxy(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  const { path } = await context.params;
  const validatedPath = validateProxyPath(path);

  if (!validatedPath) {
    return NextResponse.json(
      { error: "invalid_path" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const redisCfg = getRedisConfig();
  if (redisCfg) {
    return handleBuiltin(request, path, (req) => handleRedisRequest(redisCfg, req));
  }
  if (hasBlobConfig()) {
    return handleBuiltin(request, path, handleBlobRequest);
  }

  const baseUrl = process.env.ILACTAKIP_API_URL?.trim();
  if (!baseUrl) {
    return NextResponse.json(
      { error: "sync_not_configured", configured: false },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const proxySecret = process.env.ILACTAKIP_PROXY_SECRET?.trim() ?? "";
  const upstreamUrl = buildUpstreamUrl(baseUrl, validatedPath, request.nextUrl.searchParams);

  const headers = new Headers();
  headers.set("Accept", "application/json");
  if (proxySecret) {
    headers.set("X-Proxy-Secret", proxySecret);
  }

  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (sessionToken) {
    headers.set("Authorization", `Bearer ${sessionToken}`);
  }

  const method = request.method.toUpperCase();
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
    });
  } catch {
    return NextResponse.json(
      { error: "upstream_unreachable" },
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

  const response = NextResponse.json(responseBody, {
    status: upstreamResponse.status,
    headers: { "Cache-Control": "no-store" },
  });

  if (tokenToSet) {
    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: tokenToSet,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/api/ilactakip",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });
  }

  if (shouldClearSessionCookie(validatedPath, method)) {
    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: "",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/api/ilactakip",
      maxAge: 0,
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

export async function PATCH(request: NextRequest, context: RouteContext) {
  return handleProxy(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return handleProxy(request, context);
}
