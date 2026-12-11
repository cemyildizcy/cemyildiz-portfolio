"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Lang } from "./exomindData";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface PinnedArchitectureScrollProps {
  lang: Lang;
}

const SCROLL_COPY = {
  tr: {
    index: "01 / 05 · ÜÇ KATMANLI MİMARİ",
    chapters: [
      {
        num: "01",
        tag: "EPİZODİK BOZUNUM · M_ep",
        title: "Geçici olan yumuşakça söner.",
        body: "Her konuşma turu zaman damgası ve önem ağırlığıyla (ω ∈ {1, 2}) kaydedilir. Kalibre edilen Ebbinghaus/ACT-R eğrisi (S₀ = 450.49 saat, β = 0.6928) tekrar edilmeyen gürültüyü bağlam dışına iter.",
        stat: "R(Δt) = exp(−Δt / S_eff)",
      },
      {
        num: "02",
        tag: "SEMANTİK & NEDENSEL PPR · M_sem",
        title: "Anlam, nedensel graf boyunca yayılır.",
        body: "Sorgu anında yalnızca kesin geçmiş kartlar (t_i < t_q) değerlendirilir. BAAI/bge-m3 yoğun vektör araması (w₁ = 0.50), seyrek CSR Personalized PageRank (w₃ = 0.45) ile birleşerek çok adımlı varlık zincirlerini yüzeye çıkarır.",
        stat: "ΔMRR = +0.1876 · p_holm = 3.08e-55",
      },
      {
        num: "03",
        tag: "SABİTLENEN KURAL MONOLİTİ · M_rule",
        title: "İlkeler, bağlam baskısında asla silinmez.",
        body: "Değişmez kullanıcı kuralları (ω = 5.0) B_rule ≤ 250 token koruma şeridinde kilitlenir. Kalan B_dyn bütçesi Eq. (5) MCDM skoruyla açgözlü doldurulur; 48.855 sorguda sıfır bütçe ihlali garanti edilir.",
        stat: "B_rule ≤ 250 · 0 / 48.855 İhlal",
      },
    ],
  },
  en: {
    index: "01 / 05 · THREE-TIER ARCHITECTURE",
    chapters: [
      {
        num: "01",
        tag: "EPISODIC DECAY · M_ep",
        title: "Noise fades cleanly with time.",
        body: "Every dialogue turn is stamped with elapsed time and discrete importance (ω ∈ {1, 2}). Calibrated Ebbinghaus/ACT-R decay (S₀ = 450.49 h, β = 0.6928) lets unreinforced chatter recede without abrupt sliding-window cliffs.",
        stat: "R(Δt) = exp(−Δt / S_eff)",
      },
      {
        num: "02",
        tag: "SEMANTIC & CAUSAL PPR · M_sem",
        title: "Meaning propagates along causal edges.",
        body: "Only strictly past cards (t_i < t_q) enter scoring. Dense BAAI/bge-m3 similarity (w₁ = 0.50) fuses with sparse CSR Personalized PageRank (w₃ = 0.45) to surface multi-hop causal entity chains.",
        stat: "ΔMRR = +0.1876 · p_holm = 3.08e-55",
      },
      {
        num: "03",
        tag: "HARD-PINNED RULE MONOLITH · M_rule",
        title: "Invariants hold under any budget pressure.",
        body: "User constraints (ω = 5.0) lock into a protected B_rule ≤ 250 token rail. Remaining dynamic budget B_dyn packs greedily by Eq. (5) MCDM score with zero budget violations across 48,855 queries.",
        stat: "B_rule ≤ 250 · 0 / 48,855 Violations",
      },
    ],
  },
} as const;

export function PinnedArchitectureScroll({ lang }: PinnedArchitectureScrollProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  const t = SCROLL_COPY[lang];

  useGSAP(
    () => {
      const el = containerRef.current;
      if (!el) return;

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isDesktop =
        typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches;

      if (prefersReduced || !isDesktop) return;

      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "+=180%",
        pin: true,
        scrub: 0.5,
        onUpdate: (self) => {
          const p = self.progress;
          setScrollProgress(p);
          if (p < 0.34) setActiveIdx(0);
          else if (p < 0.68) setActiveIdx(1);
          else setActiveIdx(2);
        },
      });
    },
    { scope: containerRef }
  );

  // Derived visual state for the living architectural stage
  const episodicOpacity = activeIdx === 0 ? 1 : 0.32;
  const semanticOpacity = activeIdx === 1 ? 1 : activeIdx === 2 ? 0.55 : 0.28;
  const ruleLocked = activeIdx === 2;

  return (
    <section
      id="architecture"
      ref={containerRef}
      aria-labelledby="exomind-arch-title"
      className="relative border-b border-white/[0.09] bg-[#050608] lg:min-h-[100svh] flex items-center"
    >
      <div className="mx-auto w-full max-w-[1280px] px-6 sm:px-10 py-20 lg:py-16">
        <div className="flex items-center justify-between border-b border-white/[0.09] pb-4 mb-10">
          <span
            className="text-[0.7rem] tracking-[0.14em] uppercase text-[#93C5FD]"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            {t.index}
          </span>
          <div
            className="flex items-center gap-3 text-[0.7rem] text-[#6B7280] tabular-nums"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            <span>0{activeIdx + 1} / 03</span>
            <div className="w-20 h-[2px] bg-white/[0.1] overflow-hidden">
              <div
                style={{ width: `${Math.max(12, scrollProgress * 100)}%` }}
                className="h-full bg-[#D4A359] transition-[width] duration-100"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column (40%): 3 Interactive/Scroll-Driven Editorial Chapters */}
          <div className="lg:col-span-5 space-y-6">
            <h2 id="exomind-arch-title" className="sr-only">
              ExoMind Three-Tier Cognitive Memory Architecture
            </h2>
            {t.chapters.map((ch, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={ch.num}
                  type="button"
                  onClick={() => {
                    setActiveIdx(idx);
                    setScrollProgress(idx === 0 ? 0.16 : idx === 1 ? 0.5 : 0.92);
                  }}
                  className={`w-full text-left border-l-2 pl-5 py-2 transition-all duration-300 cursor-pointer ${
                    isActive
                      ? idx === 2
                        ? "border-[#D4A359] opacity-100"
                        : idx === 1
                          ? "border-[#93C5FD] opacity-100"
                          : "border-[#34D399] opacity-100"
                      : "border-white/[0.1] opacity-40 hover:opacity-75"
                  }`}
                >
                  <div
                    className="flex items-center gap-2.5 text-[0.68rem] tracking-[0.12em] uppercase"
                    style={{
                      fontFamily: "var(--font-exomind-mono), monospace",
                      color:
                        idx === 2 ? "#D4A359" : idx === 1 ? "#93C5FD" : "#34D399",
                    }}
                  >
                    <span>{ch.num}</span>
                    <span>·</span>
                    <span>{ch.tag}</span>
                  </div>
                  <h3
                    className="mt-2 text-[clamp(1.45rem,2.4vw,2rem)] leading-[1.1] tracking-[-0.02em] text-[#F3F4F6] font-normal"
                    style={{ fontFamily: "var(--font-exomind-serif), Georgia, serif" }}
                  >
                    {ch.title}
                  </h3>
                  <p className="mt-2.5 text-[0.88rem] leading-[1.68] text-[#9CA3AF]">
                    {ch.body}
                  </p>
                  <div
                    className="mt-3 text-[0.72rem] text-[#E5E7EB]"
                    style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                  >
                    {ch.stat}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column (60%): Single Living Architectural Stage */}
          <div className="lg:col-span-7">
            <div className="border border-white/[0.09] bg-[#0C0E13] rounded-[2px] p-5 sm:p-7">
              <div
                className="flex items-center justify-between border-b border-white/[0.09] pb-3 mb-5 text-[0.68rem] text-[#6B7280]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                <span>EXOMIND · CAUSAL STRATA TELEMETRY</span>
                <span className="text-[#D4A359]">
                  {activeIdx === 0
                    ? "STAGE 01 · EBBINGHAUS DECAY"
                    : activeIdx === 1
                      ? "STAGE 02 · SPARSE CSR PPR"
                      : "STAGE 03 · RULE PIN LOCK"}
                </span>
              </div>

              <svg
                viewBox="0 0 640 380"
                className="w-full h-auto block"
                role="img"
                aria-label="Living three-tier cognitive memory architectural diagram"
              >
                {/* Hairline horizontal calibration grid */}
                {[64, 154, 244, 334].map((y) => (
                  <line
                    key={y}
                    x1="20"
                    y1={y}
                    x2="620"
                    y2={y}
                    stroke="rgba(255,255,255,0.05)"
                    strokeWidth="1"
                  />
                ))}

                {/* TOP STRATUM: HARD-PINNED INVARIANT RULE MONOLITH (BRASS #D4A359) */}
                <g
                  style={{
                    opacity: ruleLocked ? 1 : 0.45,
                    transition: "opacity 350ms ease",
                  }}
                >
                  <rect
                    x="44"
                    y="40"
                    width="552"
                    height="72"
                    rx="2"
                    fill={ruleLocked ? "rgba(212,163,89,0.12)" : "#080A0F"}
                    stroke={ruleLocked ? "#D4A359" : "rgba(212,163,89,0.35)"}
                    strokeWidth={ruleLocked ? "1.6" : "1"}
                  />
                  <rect x="44" y="40" width="4" height="72" fill="#D4A359" />
                  <text
                    x="64"
                    y="68"
                    fill="#F3F4F6"
                    fontSize="12"
                    fontFamily="var(--font-exomind-mono), monospace"
                    fontWeight="600"
                  >
                    TIER 03 · M_rule (ω = 5.0) — HARD-PINNED INVARIANT LANE
                  </text>
                  <text
                    x="64"
                    y="92"
                    fill="#D4A359"
                    fontSize="10.5"
                    fontFamily="var(--font-exomind-mono), monospace"
                  >
                    B_rule ≤ 250 tokens · Immune to Ebbinghaus Decay · Zero Eviction
                  </text>
                  <rect
                    x="518"
                    y="58"
                    width="60"
                    height="22"
                    rx="2"
                    fill={ruleLocked ? "#D4A359" : "transparent"}
                    stroke="#D4A359"
                    strokeWidth="1"
                  />
                  <text
                    x="548"
                    y="72.5"
                    textAnchor="middle"
                    fill={ruleLocked ? "#050608" : "#D4A359"}
                    fontSize="9.5"
                    fontFamily="var(--font-exomind-mono), monospace"
                    fontWeight="600"
                  >
                    LOCKED
                  </text>
                </g>

                {/* MIDDLE STRATUM: SEMANTIC + CAUSAL CONCEPT GRAPH PPR (ICE #93C5FD) */}
                <g
                  style={{
                    opacity: semanticOpacity,
                    transition: "opacity 350ms ease",
                  }}
                >
                  <rect
                    x="44"
                    y="148"
                    width="552"
                    height="88"
                    rx="2"
                    fill={activeIdx === 1 ? "rgba(147,197,253,0.08)" : "#080A0F"}
                    stroke={activeIdx === 1 ? "#93C5FD" : "rgba(147,197,253,0.28)"}
                    strokeWidth={activeIdx === 1 ? "1.6" : "1"}
                  />
                  <rect x="44" y="148" width="4" height="88" fill="#93C5FD" />
                  <text
                    x="64"
                    y="174"
                    fill="#F3F4F6"
                    fontSize="12"
                    fontFamily="var(--font-exomind-mono), monospace"
                    fontWeight="600"
                  >
                    TIER 02 · M_sem (ω = 3.0) — BAAI/bge-m3 + SPARSE CSR PPR
                  </text>
                  {/* Causal node chain */}
                  <line
                    x1="76"
                    y1="208"
                    x2="564"
                    y2="208"
                    stroke="#93C5FD"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                  {[90, 200, 320, 440, 550].map((cx, i) => (
                    <g key={cx}>
                      <circle
                        cx={cx}
                        cy="208"
                        r={activeIdx === 1 ? 6 : 4.5}
                        fill="#050608"
                        stroke="#93C5FD"
                        strokeWidth="1.8"
                      />
                      <text
                        x={cx}
                        y="227"
                        textAnchor="middle"
                        fill="#9CA3AF"
                        fontSize="8.5"
                        fontFamily="var(--font-exomind-mono), monospace"
                      >
                        {["t-5", "t-4", "t-3", "t-2", "t_q"][i]}
                      </text>
                    </g>
                  ))}
                </g>

                {/* BOTTOM STRATUM: EPISODIC EBBINGHAUS DECAY (EMERALD #34D399) */}
                <g
                  style={{
                    opacity: episodicOpacity,
                    transition: "opacity 350ms ease",
                  }}
                >
                  <rect
                    x="44"
                    y="272"
                    width="552"
                    height="82"
                    rx="2"
                    fill={activeIdx === 0 ? "rgba(52,211,153,0.08)" : "#080A0F"}
                    stroke={activeIdx === 0 ? "#34D399" : "rgba(52,211,153,0.28)"}
                    strokeWidth={activeIdx === 0 ? "1.6" : "1"}
                  />
                  <rect x="44" y="272" width="4" height="82" fill="#34D399" />
                  <text
                    x="64"
                    y="298"
                    fill="#F3F4F6"
                    fontSize="12"
                    fontFamily="var(--font-exomind-mono), monospace"
                    fontWeight="600"
                  >
                    TIER 01 · M_ep (ω = 1.0–2.0) — EBBINGHAUS DECAY R(Δt)
                  </text>
                  {/* Decay curve inside tier 1 */}
                  <path
                    d="M 68 312 Q 210 315, 360 330 T 572 344"
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="2"
                  />
                  <text
                    x="68"
                    y="344"
                    fill="#34D399"
                    fontSize="9.5"
                    fontFamily="var(--font-exomind-mono), monospace"
                  >
                    S₀ = 450.49 h · β = 0.6928 · Smooth temporal attenuation
                  </text>
                </g>

                {/* Vertical causal connectors */}
                <line
                  x1="320"
                  y1="272"
                  x2="320"
                  y2="236"
                  stroke="#34D399"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
                <line
                  x1="320"
                  y1="148"
                  x2="320"
                  y2="112"
                  stroke="#D4A359"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
