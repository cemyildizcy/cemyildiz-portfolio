"use client";

import React from "react";
import { motion } from "motion/react";
import type { Lang } from "./exomindData";

interface ArchitectureStoryProps {
  lang: Lang;
}

const STORY_COPY = {
  tr: {
    eyebrow: "MİMARİ HİKÂYE · 3 KATMANLI BİLİŞSEL TASARIM",
    title: "Bellek neden tek bir vektör deposu değildir?",
    subtitle:
      "Düz vektör araması, yeni geçici sohbetleri kalıcı kullanıcı kurallarıyla aynı havuza atar. ExoMind, bilişsel psikolojideki konsolidasyon ilkelerini kesin token bütçesi altında üç aşamada uygular.",
    acts: [
      {
        num: "01",
        tag: "KATMANLI DEPOLAMA",
        title: "3 Katmanlı Hafıza",
        desc: "Her konuşma turu önem ağırlığına göre Epizodik (M_ep, ω=1–2), Semantik (M_sem, ω=3) ve Değişmez Kural (M_rule, ω=5) katmanlarına ayrılır. Markdown kartları, SQLite FTS5 ve BAAI/bge-m3 1024-d HNSW indeksi senkron çalışır.",
        metric: "Markdown + SQLite FTS5 + bge-m3",
      },
      {
        num: "02",
        tag: "ZAMANSAL & GRAF",
        title: "Ebbinghaus & Nedensel PPR",
        desc: "Sorgu anında yalnızca kesin geçmiş kartlar (t_i < t_q) değerlendirilir. Ebbinghaus/ACT-R bozunumu (S₀=450.49s, β=0.6928) eskiyeni yumuşakça düşürürken, seyrek CSR Personalized PageRank nedensel varlık zincirlerini öne çıkarır.",
        metric: "ΔMRR = +0.1876 · p_holm = 3.08e-55",
      },
      {
        num: "03",
        tag: "BÜTÇE & GÜVENLİK",
        title: "Kural Kilidi & Çelişki Kapısı",
        desc: "Kullanıcı kısıtları B_rule ≤ 250 token koruma şeridinde sabitlenir; kalan B_dyn bütçesi Eq. (5) MCDM skoruyla doldurulur (0 bütçe ihlali). Arm 5'teki deterministik tek geçişli kapı, yanıtı aktif kurallara karşı denetler.",
        metric: "B_rule ≤ 250 · 0 / 48.855 İhlal",
      },
    ],
  },
  en: {
    eyebrow: "ARCHITECTURAL STORY · 3-TIER COGNITIVE DESIGN",
    title: "Why memory is not a flat vector store.",
    subtitle:
      "Flat top-k retrieval pools ephemeral chit-chat with invariant user constraints. ExoMind enforces cognitive consolidation under strict token budgets across three composable stages.",
    acts: [
      {
        num: "01",
        tag: "TIERED STORAGE",
        title: "3-Tier Cognitive Store",
        desc: "Every dialogue turn is routed by importance weight into Episodic (M_ep, ω=1–2), Semantic (M_sem, ω=3), or Invariant Rule (M_rule, ω=5) tiers—backed by human-readable Markdown cards, SQLite FTS5, and a causal BAAI/bge-m3 HNSW index.",
        metric: "Markdown + SQLite FTS5 + bge-m3",
      },
      {
        num: "02",
        tag: "TEMPORAL & GRAPH",
        title: "Ebbinghaus & Causal PPR",
        desc: "Only strictly past cards (t_i < t_q) enter scoring. Calibrated Ebbinghaus/ACT-R decay (S₀=450.49h, β=0.6928) modulates temporal persistence while sparse CSR Personalized PageRank surfaces multi-hop causal entities.",
        metric: "ΔMRR = +0.1876 · p_holm = 3.08e-55",
      },
      {
        num: "03",
        tag: "BUDGET & GUARDRAIL",
        title: "Rule Lock & Contradiction Gate",
        desc: "Invariant rules are pinned inside a protected B_rule ≤ 250 token lane while remaining B_dyn is packed greedily by Eq. (5) MCDM score (0 violations). Arm 5 adds a deterministic single-pass contradiction check before output.",
        metric: "B_rule ≤ 250 · 0 / 48,855 Violations",
      },
    ],
  },
} as const;

export function ArchitectureStory({ lang }: ArchitectureStoryProps) {
  const t = STORY_COPY[lang];

  return (
    <section
      id="architecture"
      aria-labelledby="exomind-story-title"
      className="border-b border-[#E2DDD5] bg-[#EFECE6]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-2.5 mb-10"
        >
          <div
            className="text-[0.72rem] uppercase tracking-[0.08em] text-[#1D4ED8]"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            {t.eyebrow}
          </div>
          <h2
            id="exomind-story-title"
            className="text-[clamp(1.65rem,3.1vw,2.35rem)] leading-[1.15] tracking-[-0.03em] font-semibold text-[#0D1117]"
          >
            {t.title}
          </h2>
          <p className="text-[0.95rem] text-[#4B5563] max-w-[66ch] leading-[1.68]">
            {t.subtitle}
          </p>
        </motion.div>

        {/* Animated SVG Connector Rail (desktop) */}
        <div className="hidden lg:block mb-4 px-12" aria-hidden="true">
          <svg viewBox="0 0 960 28" className="w-full h-7 overflow-visible">
            <motion.path
              d="M 20 14 L 480 14 L 940 14"
              fill="none"
              stroke="#1D4ED8"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
            <circle cx="20" cy="14" r="4" fill="#047857" />
            <circle cx="480" cy="14" r="4" fill="#1D4ED8" />
            <rect
              x="936"
              y="10"
              width="8"
              height="8"
              transform="rotate(45 940 14)"
              fill="#B45309"
            />
          </svg>
        </div>

        {/* 3-Act Architectural Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {t.acts.map((act, idx) => {
            const accent =
              idx === 0 ? "#047857" : idx === 1 ? "#1D4ED8" : "#B45309";
            return (
              <motion.article
                key={act.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="border border-[#E2DDD5] bg-[#FFFFFF] rounded-[4px] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between border-b border-[#E2DDD5] pb-3">
                    <span
                      className="text-[2rem] leading-none italic"
                      style={{
                        fontFamily: "var(--font-exomind-serif), Georgia, serif",
                        color: accent,
                      }}
                    >
                      {act.num}
                    </span>
                    <span
                      className="text-[0.68rem] uppercase tracking-[0.08em] text-[#6B7280]"
                      style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                    >
                      {act.tag}
                    </span>
                  </div>
                  <h3 className="text-[1.15rem] font-semibold tracking-[-0.02em] text-[#0D1117]">
                    {act.title}
                  </h3>
                  <p className="text-[0.88rem] leading-[1.68] text-[#4B5563]">
                    {act.desc}
                  </p>
                </div>

                <div
                  className="pt-3 border-t border-[#E2DDD5] text-[0.72rem] font-medium"
                  style={{
                    fontFamily: "var(--font-exomind-mono), monospace",
                    color: accent,
                  }}
                >
                  {act.metric}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
