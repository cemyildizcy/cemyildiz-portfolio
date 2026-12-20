export const dynamic = "force-dynamic";

export function GET(): Response {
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
