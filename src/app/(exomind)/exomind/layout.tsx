import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Fira_Code, Manrope } from "next/font/google";
import React from "react";
import "../../globals.css";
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
  metadataBase: new URL("https://www.exomind.tr"),
  title: {
    absolute: "ExoMind — A Local Second Brain for Your AI Agents",
  },
  description:
    "Open-source local MCP memory and second brain for AI agents. ExoMind v0.6.2 runs in plain Markdown and SQLite across Claude Code, Codex, Cursor, OpenCode, Hermes, Antigravity, and mobile AI apps with pinned rules, 6 lifecycle hooks, 12-tool MCP (stdio + Remote HTTP / OpenAPI 3.1 / OAuth 2.1), exomind import, read-only audit, and safe rollback (pip install exomind).",
  alternates: {
    canonical: "https://www.exomind.tr",
  },
  icons: {
    icon: "/exomind/logo.svg",
    shortcut: "/exomind/logo.svg",
  },
  openGraph: {
    type: "website",
    url: "https://www.exomind.tr",
    siteName: "ExoMind",
    title: "ExoMind — Local MCP Memory & Second Brain for AI Agents",
    description:
      "ExoMind v0.6.2: open-source local MCP memory and second brain in plain Markdown + SQLite for Claude Code, Codex, Cursor, and mobile AI apps. Pinned rules, 6 lifecycle hooks, 12-tool MCP, exomind import, +0.1876 MRR over Vector RAG at 19.8 ms latency.",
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
    title: "ExoMind — Local MCP Memory & Second Brain for AI Agents",
    description:
      "pip install exomind · ExoMind v0.6.2: local Markdown + SQLite MCP memory & second brain for AI agents with 6 hooks, 12-tool MCP (stdio + Remote HTTP / OAuth 2.1), and exomind import.",
    images: ["/exomind/media/teaser-poster-en.jpg?v=8"],
  },
};

const EXOMIND_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "ExoMind",
      applicationCategory: "DeveloperApplication",
      applicationSubCategory: "AI Agent Memory & MCP Server",
      operatingSystem: "Windows, macOS, Linux",
      softwareRequirements: "Python 3.11+",
      softwareVersion: "0.6.2",
      license: "https://opensource.org/licenses/MIT",
      url: "https://www.exomind.tr",
      downloadUrl: "https://pypi.org/project/exomind/",
      codeRepository: "https://github.com/cemyildizcy/exomind",
      description:
        "Open-source local MCP memory and second brain for AI coding agents in plain Markdown and SQLite with pinned rules, 6 lifecycle hooks, and 12-tool MCP server.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@type": "WebSite",
      name: "ExoMind",
      url: "https://www.exomind.tr",
      description:
        "ExoMind — Local MCP Memory & Second Brain for AI Agents (Python 3.11+, MIT).",
    },
  ],
};

export default function ExoMindLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${manrope.variable} ${firaCode.variable}`}>
      <body
        className="exomind-root"
        style={{
          fontFamily: "var(--font-exomind-sans), ui-sans-serif, system-ui, sans-serif",
          backgroundColor: "#0B0D12",
          color: "#F9FAFB",
          margin: 0,
        }}
      >
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(EXOMIND_JSON_LD) }}
        />
        <Analytics />
      </body>
    </html>
  );
}
