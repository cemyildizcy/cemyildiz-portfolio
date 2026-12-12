import type { Metadata } from "next";
import React from "react";
import { ExoMindDocs } from "@/components/exomind/ExoMindDocs";

export const metadata: Metadata = {
  title: {
    absolute: "ExoMind Docs — CLI, MCP Server & Python SDK Reference",
  },
  description:
    "Local setup, CLI reference, native stdio MCP server, automatic agent hooks, Python SDK, and plain Markdown workspace documentation for ExoMind v0.3.0.",
};

export default function ExoMindDocsPage() {
  return <ExoMindDocs />;
}
