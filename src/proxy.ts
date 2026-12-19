import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const EXOMIND_HOSTS = new Set(["exomind.tr", "www.exomind.tr"]);
const PORTFOLIO_HOSTS = new Set(["cemyildiz.net", "www.cemyildiz.net"]);

const EXOMIND_STATIC_PREFIXES = [
  "/_next/",
  "/_vercel/",
  "/exomind/media/",
  "/exomind/logos/",
];

const EXOMIND_STATIC_EXACT = new Set([
  "/exomind/logo.svg",
  "/exomind/ExoMind_TUBITAK_2209A_Paper.pdf",
  "/exomind/kurulum.md",
  "/exomind/setup.md",
  "/robots.txt",
  "/sitemap.xml",
]);

const EXOMIND_ICON_PATHS = new Set([
  "/favicon.ico",
  "/icon.svg",
  "/apple-touch-icon.png",
]);

function extractHostname(request: NextRequest): string {
  const raw =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "";
  return raw.split(",")[0].trim().split(":")[0].toLowerCase();
}

function buildExoMind404Response(): NextResponse {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>404 — ExoMind</title>
  <link rel="icon" href="/exomind/logo.svg" type="image/svg+xml" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #0B0D12;
      color: #F9FAFB;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      padding: 24px;
    }
    main {
      max-width: 480px;
      width: 100%;
      border: 1px solid rgba(255, 255, 255, 0.1);
      background-color: #11141C;
      border-radius: 10px;
      padding: 36px 32px;
      text-align: left;
    }
    .code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.78rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      color: #D4A359;
      margin-bottom: 12px;
    }
    h1 {
      font-size: 1.75rem;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: #FFFFFF;
      margin-bottom: 12px;
    }
    p {
      font-size: 0.94rem;
      line-height: 1.65;
      color: #A1A7B3;
      margin-bottom: 24px;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    a.primary {
      display: inline-flex;
      align-items: center;
      padding: 10px 18px;
      border-radius: 6px;
      background-color: #FFFFFF;
      color: #0B0D12;
      font-size: 0.86rem;
      font-weight: 700;
      text-decoration: none;
    }
    a.secondary {
      display: inline-flex;
      align-items: center;
      padding: 10px 18px;
      border-radius: 6px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: #E5E7EB;
      font-size: 0.86rem;
      font-weight: 600;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <main>
    <div class="code">EXOMIND · 404</div>
    <h1>Page not found.</h1>
    <p>This route does not exist on exomind.tr. Return to the ExoMind home page or open the CLI &amp; MCP documentation.</p>
    <div class="actions">
      <a class="primary" href="/">Back to ExoMind</a>
      <a class="secondary" href="/docs">Documentation</a>
    </div>
  </main>
</body>
</html>`;

  return new NextResponse(html, {
    status: 404,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export function proxy(request: NextRequest) {
  const hostname = extractHostname(request);
  const { pathname, search } = request.nextUrl;

  const isExoMindHost = EXOMIND_HOSTS.has(hostname);

  if (isExoMindHost) {
    if (pathname === "/") {
      return NextResponse.rewrite(new URL("/exomind", request.url));
    }
    if (pathname === "/docs" || pathname === "/docs/") {
      return NextResponse.rewrite(new URL("/exomind/docs", request.url));
    }
    if (pathname === "/paper.pdf") {
      return NextResponse.rewrite(
        new URL("/exomind/ExoMind_TUBITAK_2209A_Paper.pdf", request.url)
      );
    }
    if (pathname === "/kurulum.md") {
      return NextResponse.rewrite(new URL("/exomind/kurulum.md", request.url));
    }
    if (pathname === "/setup.md") {
      return NextResponse.rewrite(new URL("/exomind/setup.md", request.url));
    }
    if (EXOMIND_ICON_PATHS.has(pathname)) {
      return NextResponse.rewrite(new URL("/exomind/logo.svg", request.url));
    }
    if (EXOMIND_STATIC_EXACT.has(pathname)) {
      return NextResponse.next();
    }
    if (pathname === "/exomind" || pathname === "/exomind/") {
      return NextResponse.redirect(new URL(`/${search}`, request.url), 308);
    }
    if (pathname === "/exomind/docs" || pathname === "/exomind/docs/") {
      return NextResponse.redirect(new URL(`/docs${search}`, request.url), 308);
    }
    if (EXOMIND_STATIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
      return NextResponse.next();
    }
    return buildExoMind404Response();
  }

  if (PORTFOLIO_HOSTS.has(hostname)) {
    if (pathname === "/exomind" || pathname.startsWith("/exomind/")) {
      return new NextResponse("Not Found", {
        status: 404,
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "no-store",
        },
      });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
