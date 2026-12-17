import type { Metadata } from "next";
import React from "react";
import { ExoMindDocs } from "@/components/exomind/ExoMindDocs";

export const metadata: Metadata = {
  title: {
    absolute: "ExoMind Docs — CLI, MCP Server & Python SDK Reference",
  },
  description:
    "ExoMind v0.5.0 local second brain documentation: setup, CLI reference, 10-tool native stdio MCP server, 6 lifecycle hooks, optional fail-open Jev reranking and injection screening, read-only truth audit, safe self-update and rollback, Python SDK, and plain Markdown workspace.",
  alternates: {
    canonical: "https://www.exomind.tr/docs",
  },
  openGraph: {
    type: "website",
    url: "https://www.exomind.tr/docs",
    siteName: "ExoMind",
    title: "ExoMind Docs — CLI, MCP Server & Python SDK Reference",
    description:
      "ExoMind v0.5.0 local second brain documentation: setup, CLI reference, 10-tool native stdio MCP server, 6 lifecycle hooks, optional fail-open Jev layer, read-only truth audit, safe self-update and rollback, and Python SDK.",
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
      "ExoMind v0.5.0 CLI, 10-tool native stdio MCP server, 6 lifecycle hooks, optional Jev layer, read-only truth audit, safe rollback, and Python SDK documentation.",
    images: ["/exomind/media/teaser-poster-tr.jpg?v=7"],
  },
};

export default function ExoMindDocsPage() {
  return <ExoMindDocs />;
}
