"use client";

import React, { useState } from "react";
import { Check, Copy, ExternalLink, FileText, Package, Terminal } from "lucide-react";
import type { Lang } from "./exomindData";

interface HeroArchitectureCanvasProps {
  lang: Lang;
}

const HERO_COPY = {
  tr: {
    eyebrow: "TÜBİTAK 2209-A · AÇIK KAYNAK BİLİŞSEL BELLEK MİMARİSİ",
    titleA: "Kayan pencereleri bırakın.",
    titleB: "Açıklanabilir, bütçeli bilişsel bellek.",
    subtitle:
      "ExoMind (CogMem-MCDM), uzun ufuklu LLM konuşmalarında düz top-k semantik aramanın yerine üç dikey eksenli (Semantik, Ebbinghaus Zamansal Kalıcılık, Nedensel Kavram Grafı PPR) çok kriterli karar kapısı ve sabitlenmiş kural bütçesi (B_rule ≤ 250) koyar.",
    copyDone: "Kopyalandı",
    copyCmd: "Kopyala",
    ctaGithub: "GitHub Deposu",
    ctaPypi: "PyPI Paketi",
    ctaPaper: "PDF Bildiri (IEEE)",
    telemetry: [
      { label: "MRR (Arm 4)", value: "0.8584", sub: "+0.1876 vs Semantik" },
      { label: "LoCoMo TCR", value: "94.77%", sub: "B = 1000 token" },
      { label: "Gecikme", value: "19.83 ms", sub: "Ortalama sorgu" },
      { label: "Bütçe İhlali", value: "0 / 48.855", sub: "Kesin L_used ≤ B" },
    ],
    diagramLabel: "CANLI MİMARİ AKIŞ · t_i < t_q NEDENSEL MASKELEME",
    tierRule: "M_rule · ω = 5.0",
    tierRuleSub: "Sabitlenen Kural (B_rule ≤ 250)",
    tierSem: "M_sem · ω = 3.0",
    tierSemSub: "BAAI/bge-m3 1024-d HNSW",
    tierEpi: "M_epi · ω = 1.0–2.0",
    tierEpiSub: "Ebbinghaus R(t) Bozunum",
    gateTitle: "AÇIKLANABİLİR MCDM KAPISI",
    gateEq: "S = 0.50·C_sem + 0.05·C_temp + 0.45·C_graph",
    outTitle: "BÜTÇELİ BAĞLAM",
    outSub: "L_used ≤ B · η_sem + η_temp + η_graph = 1",
  },
  en: {
    eyebrow: "TÜBİTAK 2209-A · OPEN-SOURCE COGNITIVE MEMORY ARCHITECTURE",
    titleA: "Beyond flat top-k retrieval.",
    titleB: "Explainable, budgeted cognitive memory.",
    subtitle:
      "ExoMind (CogMem-MCDM) replaces flat semantic retrieval in long-horizon LLM conversations with a strictly causal three-axis decision gate—Dense Semantics, Ebbinghaus Temporal Retention, and Causal Concept-Graph PPR—paired with a pinned invariant rule budget (B_rule ≤ 250).",
    copyDone: "Copied",
    copyCmd: "Copy",
    ctaGithub: "GitHub Repo",
    ctaPypi: "PyPI Package",
    ctaPaper: "IEEE Paper (PDF)",
    telemetry: [
      { label: "MRR (Arm 4)", value: "0.8584", sub: "+0.1876 vs Semantic" },
      { label: "LoCoMo TCR", value: "94.77%", sub: "at B = 1000 tokens" },
      { label: "Mean Latency", value: "19.83 ms", sub: "per causal query" },
      { label: "Budget Violations", value: "0 / 48,855", sub: "Strict L_used ≤ B" },
    ],
    diagramLabel: "LIVE ARCHITECTURE FLOW · STRICT t_i < t_q CAUSAL MASK",
    tierRule: "M_rule · ω = 5.0",
    tierRuleSub: "Pinned Rules (B_rule ≤ 250)",
    tierSem: "M_sem · ω = 3.0",
    tierSemSub: "BAAI/bge-m3 1024-d HNSW",
    tierEpi: "M_epi · ω = 1.0–2.0",
    tierEpiSub: "Ebbinghaus R(t) Decay",
    gateTitle: "EXPLAINABLE MCDM GATE",
    gateEq: "S = 0.50·C_sem + 0.05·C_temp + 0.45·C_graph",
    outTitle: "BUDGETED CONTEXT",
    outSub: "L_used ≤ B · η_sem + η_temp + η_graph = 1",
  },
} as const;

export function HeroArchitectureCanvas({ lang }: HeroArchitectureCanvasProps) {
  const [copied, setCopied] = useState(false);
  const t = HERO_COPY[lang];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("pip install exomind");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-labelledby="exomind-hero-title"
      className="relative border-b border-[#222630] bg-[#090A0D]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
        {/* Eyebrow */}
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 border border-[#222630] bg-[#111318] px-2.5 py-1 rounded-[2px] font-mono-tech text-[0.72rem] tracking-[0.06em] text-[#8E95A4]">
            <span className="h-1.5 w-1.5 rounded-[1px] bg-[#E85D2A]" />
            {t.eyebrow}
          </span>
          <span className="font-mono-tech text-[0.72rem] text-[#8E95A4]">
            MIT · Python 3.11+ · N=464 Hold-Out
          </span>
        </div>

        {/* Main Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Typography & CTAs */}
          <div className="lg:col-span-6 space-y-6">
            <h1
              id="exomind-hero-title"
              className="font-display text-[clamp(2.15rem,4.4vw,3.35rem)] leading-[1.08] tracking-[-0.035em] text-[#F4F3EE]"
            >
              <span className="block text-[#8E95A4]">{t.titleA}</span>
              <span className="block mt-1">{t.titleB}</span>
            </h1>

            <p className="text-[0.98rem] leading-[1.7] text-[#8E95A4] max-w-[56ch]">
              {t.subtitle}
            </p>

            {/* One-click pip install bar */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
              <div className="flex items-center justify-between gap-3 border border-[#222630] bg-[#111318] px-3.5 py-2.5 rounded-[3px] min-w-[260px]">
                <div className="flex items-center gap-2.5 font-mono-tech text-[0.88rem] text-[#F4F3EE]">
                  <Terminal className="h-4 w-4 text-[#E85D2A] shrink-0" />
                  <span className="text-[#8E95A4] select-none">$</span>
                  <code>pip install exomind</code>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 border border-[#222630] bg-[#090A0D] hover:border-[#E85D2A] px-2 py-1 rounded-[2px] font-mono-tech text-[0.72rem] text-[#F4F3EE] transition-colors cursor-pointer"
                  aria-label="pip install exomind"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#34D399]" />
                      <span className="text-[#34D399]">{t.copyDone}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#8E95A4]" />
                      <span>{t.copyCmd}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Direct CTAs */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href="https://github.com/cemyildizcy/exomind"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#E85D2A] hover:bg-[#d65120] text-[#090A0D] font-medium text-[0.86rem] px-4 py-2.5 rounded-[3px] transition-colors"
              >
                <span>{t.ctaGithub}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://pypi.org/project/exomind/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#222630] bg-[#111318] hover:border-[#38BDF8] text-[#F4F3EE] text-[0.86rem] px-4 py-2.5 rounded-[3px] transition-colors"
              >
                <Package className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>{t.ctaPypi}</span>
              </a>
              <a
                href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#222630] bg-[#111318] hover:border-[#F59E0B] text-[#F4F3EE] text-[0.86rem] px-4 py-2.5 rounded-[3px] transition-colors"
              >
                <FileText className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>{t.ctaPaper}</span>
              </a>
            </div>
          </div>

          {/* Right Live Kinetic SVG Architecture Diagram */}
          <div className="lg:col-span-6">
            <div className="border border-[#222630] bg-[#111318] rounded-[4px] overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#222630] px-4 py-2.5 bg-[#0D0F14]">
                <span className="font-mono-tech text-[0.7rem] tracking-[0.06em] text-[#8E95A4]">
                  {t.diagramLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[0.68rem] text-[#34D399]">
                  <span className="h-1.5 w-1.5 rounded-[1px] bg-[#34D399] animate-pulse" />
                  CAUSAL OK
                </span>
              </div>

              <div className="p-4 sm:p-5 bg-[#090A0D]">
                <svg
                  viewBox="0 0 600 340"
                  className="w-full h-auto block"
                  role="img"
                  aria-label="ExoMind 3-Tier Cognitive Memory and Explainable MCDM Gate Architecture"
                >
                  <defs>
                    <pattern
                      id="exomind-microgrid"
                      width="24"
                      height="24"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 24 0 L 0 0 0 24"
                        fill="none"
                        stroke="#161922"
                        strokeWidth="1"
                      />
                    </pattern>
                    <marker
                      id="arrow-vermilion"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="5"
                      markerHeight="5"
                      orient="auto"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#E85D2A" />
                    </marker>
                    <marker
                      id="arrow-cyan"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="5"
                      markerHeight="5"
                      orient="auto"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
                    </marker>
                    <marker
                      id="arrow-emerald"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="5"
                      markerHeight="5"
                      orient="auto"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#34D399" />
                    </marker>
                    <marker
                      id="arrow-gold"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="5"
                      markerHeight="5"
                      orient="auto"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B" />
                    </marker>
                  </defs>

                  <rect width="600" height="340" fill="url(#exomind-microgrid)" />

                  {/* LEFT COLUMN: 3 MEMORY TIERS */}
                  {/* Tier 1: Pinned Rule */}
                  <g>
                    <rect
                      x="18"
                      y="24"
                      width="196"
                      height="68"
                      rx="3"
                      fill="#111318"
                      stroke="#E85D2A"
                      strokeWidth="1.25"
                    />
                    <rect x="18" y="24" width="4" height="68" fill="#E85D2A" />
                    <text
                      x="34"
                      y="48"
                      fill="#F4F3EE"
                      fontSize="11.5"
                      fontFamily="var(--font-geist-mono), monospace"
                      fontWeight="600"
                    >
                      {t.tierRule}
                    </text>
                    <text
                      x="34"
                      y="68"
                      fill="#8E95A4"
                      fontSize="10"
                      fontFamily="var(--font-geist-sans), sans-serif"
                    >
                      {t.tierRuleSub}
                    </text>
                    <rect
                      x="166"
                      y="34"
                      width="38"
                      height="16"
                      rx="2"
                      fill="#231410"
                      stroke="#E85D2A"
                      strokeWidth="0.75"
                    />
                    <text
                      x="185"
                      y="45"
                      textAnchor="middle"
                      fill="#E85D2A"
                      fontSize="8.5"
                      fontFamily="var(--font-geist-mono), monospace"
                    >
                      PIN
                    </text>
                  </g>

                  {/* Tier 2: Semantic */}
                  <g>
                    <rect
                      x="18"
                      y="132"
                      width="196"
                      height="68"
                      rx="3"
                      fill="#111318"
                      stroke="#222630"
                      strokeWidth="1.25"
                    />
                    <rect x="18" y="132" width="4" height="68" fill="#38BDF8" />
                    <text
                      x="34"
                      y="156"
                      fill="#F4F3EE"
                      fontSize="11.5"
                      fontFamily="var(--font-geist-mono), monospace"
                      fontWeight="600"
                    >
                      {t.tierSem}
                    </text>
                    <text
                      x="34"
                      y="176"
                      fill="#8E95A4"
                      fontSize="10"
                      fontFamily="var(--font-geist-sans), sans-serif"
                    >
                      {t.tierSemSub}
                    </text>
                  </g>

                  {/* Tier 3: Episodic */}
                  <g>
                    <rect
                      x="18"
                      y="240"
                      width="196"
                      height="68"
                      rx="3"
                      fill="#111318"
                      stroke="#222630"
                      strokeWidth="1.25"
                    />
                    <rect x="18" y="240" width="4" height="68" fill="#34D399" />
                    <text
                      x="34"
                      y="264"
                      fill="#F4F3EE"
                      fontSize="11.5"
                      fontFamily="var(--font-geist-mono), monospace"
                      fontWeight="600"
                    >
                      {t.tierEpi}
                    </text>
                    <text
                      x="34"
                      y="284"
                      fill="#8E95A4"
                      fontSize="10"
                      fontFamily="var(--font-geist-sans), sans-serif"
                    >
                      {t.tierEpiSub}
                    </text>
                  </g>

                  {/* CAUSAL EDGES WITH ANIMATED PULSES */}
                  {/* Pinned Rule bypass to Budgeted Output */}
                  <path
                    id="path-rule-pin"
                    d="M 214 58 L 434 58 L 434 114"
                    fill="none"
                    stroke="#E85D2A"
                    strokeWidth="1.4"
                    strokeDasharray="5 4"
                    className="exomind-dash-flow"
                    markerEnd="url(#arrow-vermilion)"
                  />
                  <text
                    x="324"
                    y="48"
                    textAnchor="middle"
                    fill="#E85D2A"
                    fontSize="9"
                    fontFamily="var(--font-geist-mono), monospace"
                  >
                    B_rule ≤ 250 (direct pin)
                  </text>

                  {/* Semantic -> MCDM Gate (C_sem) */}
                  <path
                    d="M 214 156 L 284 156"
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    className="exomind-dash-flow"
                    markerEnd="url(#arrow-cyan)"
                  />
                  <text
                    x="249"
                    y="147"
                    textAnchor="middle"
                    fill="#38BDF8"
                    fontSize="9"
                    fontFamily="var(--font-geist-mono), monospace"
                  >
                    C_sem
                  </text>

                  {/* Causal Concept Graph PPR edge (Semantic + Episodic -> Gate) */}
                  <path
                    d="M 214 180 C 248 180, 248 196, 284 196"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    className="exomind-dash-flow-slow"
                    markerEnd="url(#arrow-gold)"
                  />
                  <text
                    x="248"
                    y="212"
                    textAnchor="middle"
                    fill="#F59E0B"
                    fontSize="9"
                    fontFamily="var(--font-geist-mono), monospace"
                  >
                    C_graph
                  </text>

                  {/* Episodic -> MCDM Gate (C_temp) */}
                  <path
                    d="M 214 274 L 252 274 L 252 224 L 284 224"
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    className="exomind-dash-flow"
                    markerEnd="url(#arrow-emerald)"
                  />
                  <text
                    x="252"
                    y="290"
                    textAnchor="middle"
                    fill="#34D399"
                    fontSize="9"
                    fontFamily="var(--font-geist-mono), monospace"
                  >
                    C_temp
                  </text>

                  {/* CENTER: EXPLAINABLE MCDM GATE */}
                  <g>
                    <rect
                      x="286"
                      y="116"
                      width="130"
                      height="136"
                      rx="3"
                      fill="#111318"
                      stroke="#222630"
                      strokeWidth="1.5"
                    />
                    <rect x="286" y="116" width="130" height="22" fill="#181C24" />
                    <text
                      x="351"
                      y="130.5"
                      textAnchor="middle"
                      fill="#F4F3EE"
                      fontSize="8.5"
                      fontFamily="var(--font-geist-mono), monospace"
                      fontWeight="600"
                    >
                      MCDM GATE · Eq.(5)
                    </text>

                    {/* Weight bars inside Gate */}
                    <text
                      x="298"
                      y="156"
                      fill="#38BDF8"
                      fontSize="9"
                      fontFamily="var(--font-geist-mono), monospace"
                    >
                      w1 = 0.50
                    </text>
                    <rect x="298" y="162" width="106" height="5" fill="#1B202A" />
                    <rect x="298" y="162" width="53" height="5" fill="#38BDF8" />

                    <text
                      x="298"
                      y="184"
                      fill="#34D399"
                      fontSize="9"
                      fontFamily="var(--font-geist-mono), monospace"
                    >
                      w2 = 0.05
                    </text>
                    <rect x="298" y="190" width="106" height="5" fill="#1B202A" />
                    <rect x="298" y="190" width="14" height="5" fill="#34D399" />

                    <text
                      x="298"
                      y="212"
                      fill="#F59E0B"
                      fontSize="9"
                      fontFamily="var(--font-geist-mono), monospace"
                    >
                      w3 = 0.45
                    </text>
                    <rect x="298" y="218" width="106" height="5" fill="#1B202A" />
                    <rect x="298" y="218" width="48" height="5" fill="#F59E0B" />

                    <text
                      x="351"
                      y="241"
                      textAnchor="middle"
                      fill="#8E95A4"
                      fontSize="8.5"
                      fontFamily="var(--font-geist-mono), monospace"
                    >
                      t_i &lt; t_q · CSR PPR
                    </text>
                  </g>

                  {/* Gate -> Output */}
                  <path
                    d="M 416 184 L 446 184"
                    fill="none"
                    stroke="#F4F3EE"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                    className="exomind-dash-flow"
                  />

                  {/* RIGHT: BUDGETED CONTEXT PACK */}
                  <g>
                    <rect
                      x="448"
                      y="116"
                      width="134"
                      height="136"
                      rx="3"
                      fill="#111318"
                      stroke="#222630"
                      strokeWidth="1.5"
                    />
                    <rect x="448" y="116" width="134" height="22" fill="#181C24" />
                    <text
                      x="515"
                      y="130.5"
                      textAnchor="middle"
                      fill="#F4F3EE"
                      fontSize="8.5"
                      fontFamily="var(--font-geist-mono), monospace"
                      fontWeight="600"
                    >
                      {t.outTitle}
                    </text>

                    {/* Stacked budget visual */}
                    <rect x="460" y="148" width="110" height="18" rx="1.5" fill="#2A1711" stroke="#E85D2A" strokeWidth="1" />
                    <text x="515" y="160" textAnchor="middle" fill="#E85D2A" fontSize="8.5" fontFamily="var(--font-geist-mono), monospace">
                      B_rule ≤ 250 tok
                    </text>

                    <rect x="460" y="172" width="110" height="32" rx="1.5" fill="#131B24" stroke="#38BDF8" strokeWidth="1" />
                    <text x="515" y="186" textAnchor="middle" fill="#38BDF8" fontSize="8.5" fontFamily="var(--font-geist-mono), monospace">
                      B_dyn = B − B_rule
                    </text>
                    <text x="515" y="198" textAnchor="middle" fill="#8E95A4" fontSize="8" fontFamily="var(--font-geist-mono), monospace">
                      Greedy S(c_i, q)
                    </text>

                    {/* Stacked eta attribution bar */}
                    <text x="460" y="220" fill="#8E95A4" fontSize="8" fontFamily="var(--font-geist-mono), monospace">
                      Arm 4 η shares:
                    </text>
                    <rect x="460" y="226" width="63.7" height="7" fill="#38BDF8" />
                    <rect x="523.7" y="226" width="17.8" height="7" fill="#34D399" />
                    <rect x="541.5" y="226" width="28.5" height="7" fill="#F59E0B" />
                    <text x="460" y="244" fill="#8E95A4" fontSize="7.5" fontFamily="var(--font-geist-mono), monospace">
                      57.9% · 16.2% · 25.9%
                    </text>
                  </g>

                  {/* Footer formula strip */}
                  <text
                    x="300"
                    y="324"
                    textAnchor="middle"
                    fill="#8E95A4"
                    fontSize="9.5"
                    fontFamily="var(--font-geist-mono), monospace"
                  >
                    {t.gateEq}
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* 4-column Architectural Telemetry Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-[#222630] bg-[#111318] rounded-[3px] divide-y lg:divide-y-0 lg:divide-x divide-[#222630]">
          {t.telemetry.map((item) => (
            <div key={item.label} className="p-4 sm:p-5">
              <div className="font-mono-tech text-[0.72rem] uppercase tracking-[0.06em] text-[#8E95A4]">
                {item.label}
              </div>
              <div className="mt-1.5 font-mono-tech text-[1.45rem] sm:text-[1.6rem] font-semibold tracking-[-0.02em] text-[#F4F3EE]">
                {item.value}
              </div>
              <div className="mt-1 font-mono-tech text-[0.74rem] text-[#8E95A4]">
                {item.sub}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
