import type { Metadata } from "next";
import { Fira_Code, Manrope } from "next/font/google";
import React from "react";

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
    absolute: "ExoMind — Explainable Cognitive Memory for AI Agents",
  },
  description:
    "Open-source cognitive memory architecture for AI agents: forgets irrelevant noise over time, reinforces important context, and never breaks pinned user rules (pip install exomind).",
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
    title: "ExoMind — Explainable Cognitive Memory for AI Agents",
    description:
      "AI memory that knows what to forget and what to lock forever. +18.8 MRR over Vector RAG, 94.77% LoCoMo token compression, 19.8 ms latency.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ExoMind — Explainable Cognitive Memory for AI Agents",
    description:
      "pip install exomind · Cognitive memory for long-term AI agents.",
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
        backgroundColor: "#040507",
        color: "#0A0B0E",
      }}
    >
      {children}
    </div>
  );
}
