import type { Metadata } from "next";
import React from "react";
import { ExoMindDocs } from "@/components/exomind/ExoMindDocs";

export const metadata: Metadata = {
  title: {
    absolute: "ExoMind Docs — CLI, MCP Server & Python SDK Reference",
  },
  description:
    "ExoMind v0.4.0 local second brain documentation: setup, CLI reference, 10-tool native stdio MCP server, read-only truth audit, safe self-update and rollback, automatic agent hooks, Python SDK, and plain Markdown workspace.",
};

export default function ExoMindDocsPage() {
  return <ExoMindDocs />;
}
