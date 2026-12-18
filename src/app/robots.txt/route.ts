export const dynamic = "force-dynamic";

const EXOMIND_HOSTS = new Set(["exomind.tr", "www.exomind.tr"]);

function extractHostname(request: Request): string {
  const raw =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "";
  return raw.split(",")[0].trim().split(":")[0].toLowerCase();
}

export function GET(request: Request): Response {
  const hostname = extractHostname(request);

  if (EXOMIND_HOSTS.has(hostname)) {
    const body = [
      "User-agent: *",
      "Allow: /",
      "",
      "Sitemap: https://www.exomind.tr/sitemap.xml",
      "",
    ].join("\n");

    return new Response(body, {
      status: 200,
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "public, max-age=3600",
      },
    });
  }

  const portfolioBody = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /private/",
    "Disallow: /ilactakip",
    "Disallow: /ilactakip/",
    "Disallow: /api/ilactakip/",
    "Disallow: /erasmus",
    "Disallow: /erasmus/",
    "Disallow: /api/erasmus/",
    "Disallow: /exomind",
    "Disallow: /exomind/",
    "",
    "Sitemap: https://cemyildiz.net/sitemap.xml",
    "",
  ].join("\n");

  return new Response(portfolioBody, {
    status: 200,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
