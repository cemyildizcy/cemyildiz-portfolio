import type { Metadata } from "next";
import { Fira_Code, Manrope } from "next/font/google";
import React from "react";
import "./exomind.css";

const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  variable: "--font-exomind-sans",
  display: "swap",
});

const firaCode = Fira_Code({
  subsets: ["latin", "latin-ext"],
  variable: "--font-exomind-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://exomind.tr"),
  title: {
    absolute: "ExoMind — Local-First Memory for Coding Agents",
  },
  description:
    "Open-source local memory engine for coding agents. ExoMind v0.4.0 scores, links, and decays project context in plain Markdown and SQLite with pinned rules, 10-tool native stdio MCP, read-only truth audit, and safe rollback (pip install exomind).",
  alternates: {
    canonical: "https://exomind.tr",
  },
  icons: {
    icon: "/exomind/logo.svg",
  },
  openGraph: {
    type: "website",
    url: "https://exomind.tr",
    siteName: "ExoMind",
    title: "ExoMind — Local-First Memory for Coding Agents",
    description:
      "Plain Markdown and SQLite memory for coding agents. Pinned rules, native stdio MCP, +0.1876 MRR over Vector RAG, 94.77% LoCoMo TCR, 19.8 ms mean latency.",
    images: [
      {
        url: "/exomind/media/teaser-poster-tr.jpg",
        width: 1920,
        height: 1080,
        alt: "ExoMind — Local-First Memory for Coding Agents",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ExoMind — Local-First Memory for Coding Agents",
    description:
      "pip install exomind · Plain Markdown + SQLite memory with native stdio MCP for coding agents.",
    images: ["/exomind/media/teaser-poster-tr.jpg"],
  },
};

export default function ExoMindLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${manrope.variable} ${firaCode.variable} exomind-root`}
      style={{
        fontFamily: "var(--font-exomind-sans), ui-sans-serif, system-ui, sans-serif",
        backgroundColor: "#0B0D12",
        color: "#F9FAFB",
      }}
    >
      {children}
    </div>
  );
}
