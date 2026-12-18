import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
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
  metadataBase: new URL("https://www.exomind.tr"),
  title: {
    absolute: "ExoMind — A Local Second Brain for Your AI Agents",
  },
  description:
    "Open-source local second brain for AI agents. ExoMind v0.6.0 runs in plain Markdown and SQLite across desktop coding agents and native mobile Claude, ChatGPT, and Gemini apps with pinned rules, 6 lifecycle hooks, 12-tool MCP (stdio + Remote HTTP / OpenAPI 3.1 / OAuth 2.1), portable export/ingest, read-only truth audit, and safe rollback (pip install exomind).",
  alternates: {
    canonical: "https://www.exomind.tr",
  },
  icons: {
    icon: "/exomind/logo.svg",
  },
  openGraph: {
    type: "website",
    url: "https://www.exomind.tr",
    siteName: "ExoMind",
    title: "ExoMind — Ajanların için yerel ikinci beyin.",
    description:
      "ExoMind v0.6.0: düz Markdown ve SQLite içinde çalışan açık kaynaklı yerel ikinci beyin. Sabit kurallar, 6 kanca, 12 araçlı MCP (stdio + Remote HTTP / OpenAPI 3.1 / OAuth 2.1), mobil köprü, Vector RAG üzerinde +0.1876 MRR ve 19.8 ms ortalama gecikme.",
    images: [
      {
        url: "/exomind/media/teaser-poster-tr.jpg?v=7",
        width: 1920,
        height: 1080,
        alt: "ExoMind — Ajanların için yerel ikinci beyin.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ExoMind — Ajanların için yerel ikinci beyin.",
    description:
      "pip install exomind · ExoMind v0.6.0: düz Markdown + SQLite yerel ikinci beyin, 6 kanca, 12 araçlı MCP (stdio + Remote HTTP / OpenAPI 3.1 / OAuth 2.1) ve mobil köprü.",
    images: ["/exomind/media/teaser-poster-tr.jpg?v=7"],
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
      <Analytics />
    </div>
  );
}
