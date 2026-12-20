import { allProjects, getProject } from "@/data/projects";
import { getAllPosts } from "@/lib/blog";
import { getPublications } from "@/lib/publications";

export const dynamic = "force-dynamic";

interface SitemapEntry {
  url: string;
  lastModified?: Date;
  priority: number;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function renderSitemapXml(entries: SitemapEntry[]): string {
  const urls = entries
    .map((entry) => {
      const lastmodTag = entry.lastModified
        ? `<lastmod>${entry.lastModified.toISOString()}</lastmod>`
        : "";
      return `  <url><loc>${escapeXml(entry.url)}</loc>${lastmodTag}<priority>${entry.priority.toFixed(1)}</priority></url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function GET(): Response {
  const base = "https://cemyildiz.net";
  const entries: SitemapEntry[] = [
    { url: base, priority: 1.0 },
    { url: `${base}/blog`, priority: 0.8 },
    { url: `${base}/updates`, priority: 0.8 },
    { url: `${base}/os`, priority: 0.9 },
    { url: `${base}/rover`, priority: 0.9 },
    ...allProjects.map((p) => ({
      url: `${base}/work/${p.slug}`,
      priority: p.archived ? 0.6 : 0.8,
    })),
    ...getPublications().flatMap((p) => [
      {
        url: `${base}/updates/${p.id}`,
        lastModified: new Date(p.date),
        priority: 0.7,
      },
      ...(p.type === "project" && !getProject(p.id)
        ? [
            {
              url: `${base}/work/${p.id}`,
              lastModified: new Date(p.date),
              priority: 0.8,
            },
          ]
        : []),
    ]),
    ...getAllPosts().map((p) => ({
      url: `${base}/blog/${p.slug}`,
      lastModified: new Date(p.date),
      priority: 0.7,
    })),
  ];

  return new Response(renderSitemapXml(entries), {
    status: 200,
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
