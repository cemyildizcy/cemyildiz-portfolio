"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { Check, Copy, FileText, Play, Terminal } from "lucide-react";
import type { Lang } from "./exomindData";

interface CinemaVideoHeroProps {
  lang: Lang;
}

const HERO_COPY = {
  tr: {
    index: "COGNITIVE MEMORY ENGINE · V1.0 · TÜBİTAK 2209-A",
    line1: "Zihin gibi",
    line1Italic: "eskiyen,",
    line2: "yasa gibi",
    line2Italic: "duran bellek.",
    subtitle:
      "Uzun ufuklu yapay zekâ ajanları için düz vektör aramasının ötesinde: Ebbinghaus zamansal bozunumu, nedensel kavram grafı PPR ve sabitlenmiş kural bütçesi (B_rule ≤ 250).",
    copyDone: "Kopyalandı",
    copyCmd: "Kopyala",
    watchFilm: "Filmi İzle",
    readPaper: "Bildiri (PDF)",
    telemetry: [
      { label: "GENEL MRR (ARM 4)", value: "0.8584", detail: "+0.1876 vs Vektör RAG" },
      { label: "LOCOMO SIKIŞTIRMA", value: "94.77%", detail: "B = 1000 token TCR" },
      { label: "KAPI GECİKMESİ", value: "19.83 ms", detail: "Nedensel t_i < t_q" },
      { label: "WILCOXON ANLAMLILIK", value: "3.08e-55", detail: "p_holm · 0 bütçe ihlali" },
    ],
  },
  en: {
    index: "COGNITIVE MEMORY ENGINE · V1.0 · TÜBİTAK 2209-A",
    line1: "Memory that",
    line1Italic: "decays like a mind,",
    line2: "and holds",
    line2Italic: "like a law.",
    subtitle:
      "Beyond flat vector retrieval for long-horizon AI agents: calibrated Ebbinghaus decay, causal concept-graph PPR, and hard-pinned invariant rules (B_rule ≤ 250).",
    copyDone: "Copied",
    copyCmd: "Copy",
    watchFilm: "Watch Film",
    readPaper: "Read Paper (PDF)",
    telemetry: [
      { label: "OVERALL MRR (ARM 4)", value: "0.8584", detail: "+0.1876 vs Vector RAG" },
      { label: "LOCOMO COMPRESSION", value: "94.77%", detail: "at B = 1000 token TCR" },
      { label: "GATE LATENCY", value: "19.83 ms", detail: "Strict causal t_i < t_q" },
      { label: "WILCOXON P_HOLM", value: "3.08e-55", detail: "0 / 48,855 budget violations" },
    ],
  },
} as const;

export function CinemaVideoHero({ lang }: CinemaVideoHeroProps) {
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
      className="relative min-h-[100svh] w-full flex flex-col justify-between overflow-hidden bg-[#050608] border-b border-white/[0.09]"
    >
      {/* Full-bleed looping 3D obsidian-glass cinema video */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#050608]">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster="/exomind/media/hero-poster.jpg"
          src="/exomind/media/hero-loop.mp4"
          className="h-full w-full object-cover object-center opacity-90"
          aria-hidden="true"
        />
        {/* Crisp directional obsidian vignette (NO radial glow) */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(5,6,8,0.92) 0%, rgba(5,6,8,0.68) 44%, rgba(5,6,8,0.22) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-44"
          style={{
            background:
              "linear-gradient(180deg, rgba(5,6,8,0) 0%, rgba(5,6,8,0.96) 100%)",
          }}
        />
      </div>

      {/* Top spacer for 48px floating rail */}
      <div className="h-16 shrink-0" />

      {/* Left-anchored asymmetric editorial composition */}
      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-6 sm:px-10 py-12 lg:py-16">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-[740px] space-y-7"
        >
          <div
            className="inline-flex items-center gap-2.5 text-[0.7rem] tracking-[0.14em] uppercase text-[#9CA3AF]"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            <span className="h-1.5 w-1.5 rotate-45 bg-[#D4A359] inline-block" />
            <span>{t.index}</span>
          </div>

          <h1
            id="exomind-hero-title"
            className="text-[clamp(3rem,6.8vw,6.15rem)] leading-[0.95] tracking-[-0.03em] text-[#F3F4F6] font-normal"
            style={{ fontFamily: "var(--font-exomind-serif), Georgia, serif" }}
          >
            <span className="block">
              {t.line1}{" "}
              <em className="italic text-[#93C5FD]">{t.line1Italic}</em>
            </span>
            <span className="block mt-1">
              {t.line2}{" "}
              <em className="italic text-[#D4A359]">{t.line2Italic}</em>
            </span>
          </h1>

          <p className="text-[1rem] sm:text-[1.06rem] leading-[1.7] text-[#9CA3AF] max-w-[52ch] font-normal">
            {t.subtitle}
          </p>

          {/* Tactile install bar + primary actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div
              className="flex items-center justify-between gap-4 border border-white/[0.14] bg-[#0C0E13] px-4 py-2.5 rounded-[2px] min-w-[265px]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <div className="flex items-center gap-2.5 text-[0.84rem] text-[#F3F4F6]">
                <Terminal className="h-3.5 w-3.5 text-[#D4A359] shrink-0" />
                <span className="text-[#6B7280] select-none">$</span>
                <code>pip install exomind</code>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 border border-white/[0.12] hover:border-[#93C5FD] px-2 py-1 rounded-[2px] text-[0.68rem] text-[#E5E7EB] transition-colors cursor-pointer"
                aria-label="Copy pip install exomind"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-[#34D399]" />
                    <span className="text-[#34D399]">{t.copyDone}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 text-[#9CA3AF]" />
                    <span>{t.copyCmd}</span>
                  </>
                )}
              </button>
            </div>

            <a
              href="#film-theater"
              className="inline-flex items-center gap-2 bg-[#F3F4F6] hover:bg-[#FFFFFF] text-[#050608] font-medium text-[0.84rem] px-4 py-2.5 rounded-[2px] transition-colors"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{t.watchFilm}</span>
            </a>

            <a
              href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-white/[0.14] hover:border-[#D4A359] bg-[#050608]/80 text-[#E5E7EB] text-[0.84rem] px-4 py-2.5 rounded-[2px] transition-colors"
            >
              <FileText className="h-3.5 w-3.5 text-[#D4A359]" />
              <span>{t.readPaper}</span>
            </a>
          </div>
        </motion.div>
      </div>

      {/* Bottom 1px hairline verified telemetry rail */}
      <div className="relative z-10 border-t border-white/[0.09] bg-[#050608]/90">
        <div className="mx-auto max-w-[1280px] px-6 sm:px-10 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.09]">
          {t.telemetry.map((item) => (
            <div key={item.label} className="py-4 lg:px-5 first:lg:pl-0 last:lg:pr-0">
              <div
                className="text-[0.65rem] tracking-[0.12em] uppercase text-[#6B7280]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {item.label}
              </div>
              <div
                className="mt-1 text-[1.25rem] sm:text-[1.4rem] font-medium text-[#F3F4F6] tabular-nums"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {item.value}
              </div>
              <div
                className="mt-0.5 text-[0.68rem] text-[#9CA3AF]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {item.detail}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
