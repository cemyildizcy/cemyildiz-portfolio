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
    absolute: "ExoMind — A Local Second Brain for Your AI Agents",
  },
  description:
    "Open-source local second brain for AI agents. ExoMind v0.4.0 runs in plain Markdown and SQLite across daily workflows, personal OS vaults, and software projects with pinned rules, 10-tool native stdio MCP, read-only truth audit, and safe rollback (pip install exomind).",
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
    title: "ExoMind — A Local Second Brain for Your AI Agents",
    description:
      "Plain Markdown and SQLite second brain for AI agents—built for daily workflows, personal OS vaults, and software projects. Pinned rules, native stdio MCP, +0.1876 MRR over Vector RAG, 94.77% LoCoMo TCR, 19.8 ms mean latency.",
    images: [
      {
        url: "/exomind/media/teaser-poster-tr.jpg?v=5",
        width: 1920,
        height: 1080,
        alt: "ExoMind — A Local Second Brain for Your AI Agents",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ExoMind — A Local Second Brain for Your AI Agents",
    description:
      "pip install exomind · Open-source local second brain in plain Markdown + SQLite with native stdio MCP for your AI agents.",
    images: ["/exomind/media/teaser-poster-tr.jpg?v=5"],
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
