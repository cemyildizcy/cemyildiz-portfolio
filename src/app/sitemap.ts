import type { MetadataRoute } from "next";
import { allProjects, getProject } from "@/data/projects";
import { getAllPosts } from "@/lib/blog";
import { getPublications } from "@/lib/publications";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://cemyildiz.net";
  return [
    { url: base, priority: 1 },
    { url: `${base}/blog`, priority: 0.8 },
    { url: `${base}/updates`, priority: 0.8 },
    { url: `${base}/ai-inceleme-masasi`, priority: 0.7 },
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
}
