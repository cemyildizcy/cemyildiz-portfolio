import type { Metadata } from "next";
import React from "react";
import { ExoMindDocs } from "@/components/exomind/ExoMindDocs";

export const metadata: Metadata = {
  title: {
    absolute: "ExoMind Docs — CLI & Python SDK Reference",
  },
  description:
    "Quickstart, CLI commands, Python API, and workspace layout documentation for ExoMind (pip install exomind).",
};

export default function ExoMindDocsPage() {
  return <ExoMindDocs />;
}
