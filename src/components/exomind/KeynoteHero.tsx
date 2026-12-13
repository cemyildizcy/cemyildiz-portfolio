"use client";

import React, { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Check, Copy, ExternalLink, Play } from "lucide-react";
import type { Lang } from "./exomindData";

interface KeynoteHeroProps {
  lang: Lang;
}

const HERO_COPY = {
  tr: {
    eyebrow: "EXOMIND v0.4.0 · YEREL BELLEK MOTORU",
    title: "Kodlama ajanları için yerel bellek.",
    subtitle:
      "ExoMind, proje bağlamını düz Markdown ve SQLite içinde puanlar, ilişkilendirir ve zamanla süzer. Değişmez kuralların her oturumda sabit kalır; token bütçesi hiç aşılmaz.",
    watchFilm: "Tanıtımı İzle",
    copyDone: "Kopyalandı",
    copyCmd: "Kopyala",
    specs: [
      { label: "Çekirdek", value: "<50 MB · Python 3.11+" },
      { label: "Protokol", value: "Native stdio MCP · 10 araç" },
      { label: "Güvence", value: "Salt-okunur audit · rollback" },
      { label: "Lisans", value: "MIT · TÜBİTAK 2209-A" },
    ],
  },
  en: {
    eyebrow: "EXOMIND v0.4.0 · LOCAL MEMORY ENGINE",
    title: "Local-first memory for coding agents.",
    subtitle:
      "ExoMind scores, links, and decays project context in plain Markdown and SQLite. Invariant rules stay pinned across sessions inside a strict token budget.",
    watchFilm: "Watch Overview",
    copyDone: "Copied",
    copyCmd: "Copy",
    specs: [
      { label: "Core", value: "<50 MB · Python 3.11+" },
      { label: "Protocol", value: "Native stdio MCP · 10 tools" },
      { label: "Safety", value: "Read-only audit · safe rollback" },
      { label: "License", value: "MIT · TÜBİTAK 2209-A" },
    ],
  },
} as const;

export function KeynoteHero({ lang }: KeynoteHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);
  const t = HERO_COPY[lang];

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);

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
      ref={sectionRef}
      aria-labelledby="exomind-hero-title"
      className="relative min-h-[calc(100svh-56px)] w-full flex flex-col justify-between overflow-hidden bg-[#0B0D12] text-[#F9FAFB]"
    >
      {/* Background 3D loop offset visually with strong directional readability scrim */}
      <motion.div
        style={{ scale: videoScale }}
        className="absolute inset-0 z-0 overflow-hidden bg-[#0B0D12]"
      >
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster="/exomind/media/hero-poster.jpg"
          src="/exomind/media/hero-loop.mp4"
          className="h-full w-full object-cover object-center sm:object-right opacity-55 sm:opacity-60"
          aria-hidden="true"
        />
        {/* Strong left-side editorial scrim so zero wireframe lines collide with H1 text */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(95deg, rgba(11,13,18,0.97) 0%, rgba(11,13,18,0.88) 48%, rgba(11,13,18,0.42) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(11,13,18,0.5) 0%, rgba(11,13,18,0.08) 45%, rgba(11,13,18,0.96) 100%)",
          }}
        />
      </motion.div>

      {/* Main Editorial Left-Aligned Composition */}
      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 sm:px-10 pt-10 sm:pt-24 pb-10 sm:pb-12 flex-1 flex flex-col justify-center">
        <div className="max-w-[680px]">
          <p
            className="text-[0.74rem] font-semibold tracking-[0.08em] text-[#D4A359] mb-5"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            {t.eyebrow}
          </p>

          <h1
            id="exomind-hero-title"
            className="text-[clamp(2.5rem,5.8vw,4.75rem)] font-extrabold leading-[1.03] tracking-[-0.04em] text-[#FFFFFF] text-balance"
          >
            {t.title}
          </h1>

          <p className="mt-6 text-[1.02rem] sm:text-[1.12rem] leading-[1.68] text-[#C8CDD6] max-w-[56ch] font-normal">
            {t.subtitle}
          </p>

          {/* Architectural Rectangular Actions (zero pill-inside-pill) */}
          <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-3">
            <a
              href="#film"
              className="inline-flex items-center justify-center gap-2.5 bg-[#FFFFFF] hover:bg-[#E5E7EB] text-[#0B0D12] font-bold text-[0.9rem] px-5 py-3 rounded-[6px] transition-colors"
            >
              <Play className="h-3.5 w-3.5 fill-current text-[#2563EB]" />
              <span>{t.watchFilm}</span>
            </a>

            <div
              className="inline-flex items-center justify-between gap-4 border border-white/[0.14] hover:border-white/[0.24] bg-[#11141C] px-3.5 py-2.5 rounded-[6px] min-w-[260px] transition-colors duration-150"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <div className="flex items-center gap-2 text-[0.84rem] text-[#F9FAFB] min-w-0 overflow-x-auto exomind-scroll whitespace-nowrap">
                <span className="text-[#60A5FA] select-none">$</span>
                <code>pip install exomind</code>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy pip install exomind"
                className={`inline-flex items-center gap-1.5 border text-[0.72rem] font-medium px-2.5 py-1 rounded-[4px] transition-colors duration-150 cursor-pointer shrink-0 ${
                  copied
                    ? "border-[#34D399]/40 bg-[#34D399]/10 text-[#34D399]"
                    : "border-white/[0.12] bg-white/[0.05] hover:bg-white/[0.12] text-[#F9FAFB]"
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-[#34D399]" />
                    <span>{t.copyDone}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 text-[#A1A7B3]" />
                    <span>{t.copyCmd}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Direct Source Links */}
          <div
            className="mt-6 flex flex-wrap items-center gap-5 text-[0.8rem] font-medium text-[#9CA3AF]"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            <a
              href="https://github.com/cemyildizcy/exomind"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#FFFFFF] transition-colors"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="https://pypi.org/project/exomind/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#FFFFFF] transition-colors"
            >
              <span>PyPI</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#FFFFFF] transition-colors"
            >
              <span>IEEE PDF</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Grounded Architectural Spec Strip */}
      <div className="relative z-10 border-t border-white/[0.08] bg-[#0B0D12]/80">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-10 py-5 grid grid-cols-2 lg:grid-cols-4 gap-y-4 gap-x-6">
          {t.specs.map((spec) => (
            <div key={spec.label} className="space-y-0.5">
              <div
                className="text-[0.68rem] uppercase tracking-[0.06em] text-[#7D8594]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {spec.label}
              </div>
              <div
                className="text-[0.8rem] font-medium text-[#E5E7EB]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {spec.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
