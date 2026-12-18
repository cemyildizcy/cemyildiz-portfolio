import type { Metadata } from "next";
import React from "react";
import { ExoMindDocs } from "@/components/exomind/ExoMindDocs";

export const metadata: Metadata = {
  title: {
    absolute: "ExoMind Docs — CLI, MCP Server & Python SDK Reference",
  },
  description:
    "ExoMind v0.6.0 local second brain documentation: setup, CLI reference, 12-tool MCP (stdio + Remote HTTP / OpenAPI 3.1 / OAuth 2.1), exomind serve/export/ingest/prompt, 6 lifecycle hooks, read-only truth audit, safe rollback, Python SDK, and plain Markdown workspace.",
  alternates: {
    canonical: "https://www.exomind.tr/docs",
  },
  openGraph: {
    type: "website",
    url: "https://www.exomind.tr/docs",
    siteName: "ExoMind",
    title: "ExoMind Docs — CLI, MCP Server & Python SDK Reference",
    description:
      "ExoMind v0.6.0 local second brain documentation: setup, CLI reference, 12-tool MCP (stdio + Remote HTTP / OpenAPI 3.1 / OAuth 2.1), mobile bridge (serve/export/ingest/prompt), 6 lifecycle hooks, read-only truth audit, safe rollback, and Python SDK.",
    images: [
      {
        url: "/exomind/media/teaser-poster-tr.jpg?v=7",
        width: 1920,
        height: 1080,
        alt: "ExoMind Docs — CLI, MCP Server & Python SDK Reference",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ExoMind Docs — CLI, MCP Server & Python SDK Reference",
    description:
      "ExoMind v0.6.0 CLI, 12-tool MCP (stdio + Remote HTTP / OpenAPI 3.1 / OAuth 2.1), mobile bridge, 6 lifecycle hooks, read-only truth audit, safe rollback, and Python SDK documentation.",
    images: ["/exomind/media/teaser-poster-tr.jpg?v=7"],
  },
};

export default function ExoMindDocsPage() {
  return <ExoMindDocs />;
}
