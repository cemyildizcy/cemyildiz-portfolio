import type { Metadata } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import React from "react";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-exomind-serif",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-exomind-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-exomind-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://exomind.cemyildiz.net"),
  title: {
    absolute: "ExoMind — Explainable Cognitive Memory for AI Agents",
  },
  description:
    "Open-source cognitive memory architecture (CogMem-MCDM) for budgeted long-term LLM conversations: BAAI/bge-m3 semantics, Ebbinghaus temporal retention, causal concept-graph PPR, and pinned invariant rules (pip install exomind).",
  alternates: {
    canonical: "https://exomind.cemyildiz.net",
  },
  openGraph: {
    type: "website",
    url: "https://exomind.cemyildiz.net",
    siteName: "ExoMind",
    title: "ExoMind — Explainable Cognitive Memory Architecture",
    description:
      "Replace flat top-k retrieval with a strictly causal, token-budgeted 3-axis MCDM memory gate. 0.8584 MRR (p_holm = 3.08e-55 vs Semantic-Only), 94.77% LoCoMo TCR, 19.83 ms latency.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ExoMind — Explainable Cognitive Memory Architecture",
    description:
      "pip install exomind · Budgeted long-term LLM memory with Ebbinghaus decay, causal PPR graph, and pinned invariant rules.",
  },
};

export default function ExoMindLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${instrumentSerif.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} exomind-root`}
      style={{
        fontFamily: "var(--font-exomind-sans), ui-sans-serif, system-ui, sans-serif",
        backgroundColor: "#050608",
        color: "#F3F4F6",
      }}
    >
      {children}
    </div>
  );
}
