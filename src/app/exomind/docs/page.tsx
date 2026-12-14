import type { Metadata } from "next";
import React from "react";
import { ExoMindDocs } from "@/components/exomind/ExoMindDocs";

export const metadata: Metadata = {
  title: {
    absolute: "ExoMind Docs — CLI, MCP Server & Python SDK Reference",
  },
  description:
    "ExoMind v0.4.0 local second brain documentation: setup, CLI reference, 10-tool native stdio MCP server, read-only truth audit, safe self-update and rollback, automatic agent hooks, Python SDK, and plain Markdown workspace.",
  alternates: {
    canonical: "https://www.exomind.tr/docs",
  },
  openGraph: {
    type: "website",
    url: "https://www.exomind.tr/docs",
    siteName: "ExoMind",
    title: "ExoMind Docs — CLI, MCP Server & Python SDK Reference",
    description:
      "ExoMind v0.4.0 local second brain documentation: setup, CLI reference, 10-tool native stdio MCP server, read-only truth audit, safe self-update and rollback, automatic agent hooks, and Python SDK.",
    images: [
      {
        url: "/exomind/media/teaser-poster-tr.jpg?v=6",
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
      "ExoMind v0.4.0 CLI, 10-tool native stdio MCP server, read-only truth audit, safe rollback, and Python SDK documentation.",
    images: ["/exomind/media/teaser-poster-tr.jpg?v=6"],
  },
};

export default function ExoMindDocsPage() {
  return <ExoMindDocs />;
}
