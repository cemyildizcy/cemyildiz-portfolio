import type { Metadata } from "next";
import React from "react";
import { ExoMindDocs } from "@/components/exomind/ExoMindDocs";

export const metadata: Metadata = {
  title: {
    absolute: "ExoMind Docs — CLI, MCP Server & Python SDK Reference",
  },
  description:
    "ExoMind v0.6.3 local MCP memory and second brain documentation: setup, exomind import (CLAUDE.md / .cursorrules), CLI reference, 12-tool MCP (stdio + Remote HTTP / OpenAPI 3.1 / OAuth 2.1), 6 lifecycle hooks, read-only truth audit, safe rollback, and Python SDK.",
  alternates: {
    canonical: "https://www.exomind.tr/docs",
  },
  openGraph: {
    type: "website",
    url: "https://www.exomind.tr/docs",
    siteName: "ExoMind",
    title: "ExoMind — Local MCP Memory & Second Brain for AI Agents (Docs)",
    description:
      "ExoMind v0.6.3 documentation: CLI reference, exomind import, 12-tool MCP server (stdio + Remote HTTP / OpenAPI 3.1 / OAuth 2.1), mobile bridge, 6 lifecycle hooks, read-only audit, safe rollback, and Python SDK.",
    images: [
      {
        url: "/exomind/media/teaser-poster-en.jpg?v=8",
        width: 1920,
        height: 1080,
        alt: "ExoMind — Local MCP Memory & Second Brain for AI Agents",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ExoMind — Local MCP Memory & Second Brain for AI Agents (Docs)",
    description:
      "ExoMind v0.6.3 CLI, exomind import, 12-tool MCP (stdio + Remote HTTP / OpenAPI 3.1 / OAuth 2.1), mobile bridge, 6 lifecycle hooks, audit, rollback, and Python SDK.",
    images: ["/exomind/media/teaser-poster-en.jpg?v=8"],
  },
};

const EXOMIND_DOCS_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "ExoMind",
      applicationCategory: "DeveloperApplication",
      applicationSubCategory: "AI Agent Memory & MCP Server",
      operatingSystem: "Windows, macOS, Linux",
      softwareRequirements: "Python 3.11+",
      softwareVersion: "0.6.3",
      license: "https://opensource.org/licenses/MIT",
      url: "https://www.exomind.tr/docs",
      downloadUrl: "https://pypi.org/project/exomind/",
      codeRepository: "https://github.com/cemyildizcy/exomind",
      description:
        "Technical documentation for ExoMind: local MCP memory server, CLI reference, exomind import, 6 lifecycle hooks, and Python SDK.",
    },
    {
      "@type": "WebSite",
      name: "ExoMind",
      url: "https://www.exomind.tr",
    },
  ],
};

export default function ExoMindDocsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(EXOMIND_DOCS_JSON_LD) }}
      />
      <ExoMindDocs />
    </>
  );
}
