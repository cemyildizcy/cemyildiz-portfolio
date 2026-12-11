import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  metadataBase: new URL("https://exomind.cemyildiz.net"),
  title: {
    default: "ExoMind — Explainable Cognitive Memory Architecture (CogMem-MCDM)",
    template: "%s | ExoMind",
  },
  description:
    "TÜBİTAK 2209-A open-source cognitive memory architecture for budgeted long-term LLM conversations: BAAI/bge-m3 semantics, Ebbinghaus temporal retention, causal concept-graph PPR, and pinned invariant rules (pip install exomind).",
  alternates: {
    canonical: "https://exomind.cemyildiz.net",
  },
  openGraph: {
    type: "website",
    url: "https://exomind.cemyildiz.net",
    siteName: "ExoMind",
    title: "ExoMind — Explainable Cognitive Memory Architecture (CogMem-MCDM)",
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
  return <>{children}</>;
}
