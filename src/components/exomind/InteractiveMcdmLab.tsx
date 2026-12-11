"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Lock, RotateCcw, SlidersHorizontal } from "lucide-react";
import {
  EXOMIND_PARAMS,
  SIM_MEMORY_CARDS,
  computeEbbinghausRetention,
  computeEffectiveStability,
  packTokenBudget,
  type Lang,
  type OmegaLevel,
} from "./exomindData";

interface InteractiveMcdmLabProps {
  lang: Lang;
}

const BUDGET_OPTIONS = [500, 1000, 1500, 2000] as const;

const OMEGA_COLORS: Record<OmegaLevel, string> = {
  1.0: "#6B7280",
  2.0: "#047857",
  3.0: "#1D4ED8",
  5.0: "#B45309",
};

const LAB_COPY = {
  tr: {
    eyebrow: "CANLI SİMÜLATÖR · EQ. (2) & EQ. (5)",
    title: "İnteraktif Ebbinghaus & Açıklanabilir MCDM Laboratuvarı",
    subtitle:
      "Doğrulama kümesinde kalibre edilen dondurulmuş parametrelerle (S₀ = 450.49 saat, β = 0.6928, w = [0.50, 0.05, 0.45]) geçen süre, pekiştirme sayısı ve token bütçesinin kart sıralamasını ve η katkı paylarını nasıl değiştirdiğini canlı gözlemleyin.",
    reset: "Varsayılana Dön",
    deltaLabel: "Geçen Süre (Δt)",
    hoursUnit: "saat",
    daysUnit: "gün",
    reinfLabel: "Pekiştirme Sayısı (nᵢ)",
    reinfUnit: "tekrar",
    budgetLabel: "Toplam Token Bütçesi (B)",
    curveTitle: "Eq. (2) Ebbinghaus / ACT-R Zamansal Kalıcılık Eğrileri",
    curveSub: "S_eff = S₀ · ω · (1 + β · ln(1 + nᵢ))",
    budgetGauge: "Bütçe Kullanımı (Kesin L_used ≤ B)",
    pinnedRuleCap: "Sabitlenen Kural (B_rule ≤ 250)",
    dynamicPack: "Dinamik MCDM Paketi (B_dyn)",
    pinnedLaneTitle: "Korumalı Kural Şeridi · M_rule (B_rule ≤ 250)",
    dynamicLaneTitle: "Dinamik MCDM Sıralaması · Canlı Yaylı Yeniden Sıralama",
    pinnedBadge: "SABİTLENMİŞ KURAL",
    selectedBadge: "SEÇİLDİ",
    excludedBadge: "BÜTÇE DIŞI",
    stabilityLabel: "S_eff",
  },
  en: {
    eyebrow: "LIVE SIMULATOR · EQ. (2) & EQ. (5)",
    title: "Interactive Ebbinghaus & Explainable MCDM Lab",
    subtitle:
      "Manipulate elapsed time, reinforcement count, and token budget under frozen validation parameters (S₀ = 450.49 h, β = 0.6928, w = [0.50, 0.05, 0.45]) to watch memory cards physically reorder via spring physics alongside live η attribution bars.",
    reset: "Reset Defaults",
    deltaLabel: "Elapsed Time (Δt)",
    hoursUnit: "h",
    daysUnit: "d",
    reinfLabel: "Reinforcements (nᵢ)",
    reinfUnit: "hits",
    budgetLabel: "Total Token Budget (B)",
    curveTitle: "Eq. (2) Ebbinghaus / ACT-R Temporal Retention Curves",
    curveSub: "S_eff = S₀ · ω · (1 + β · ln(1 + nᵢ))",
    budgetGauge: "Budget Allocation (Strict L_used ≤ B)",
    pinnedRuleCap: "Pinned Rules (B_rule ≤ 250)",
    dynamicPack: "Dynamic MCDM Pack (B_dyn)",
    pinnedLaneTitle: "Protected Invariant Lane · M_rule (B_rule ≤ 250)",
    dynamicLaneTitle: "Dynamic MCDM Ranking · Live Spring Reordering",
    pinnedBadge: "PINNED RULE",
    selectedBadge: "SELECTED",
    excludedBadge: "EVICTED",
    stabilityLabel: "S_eff",
  },
} as const;

export function InteractiveMcdmLab({ lang }: InteractiveMcdmLabProps) {
  const [deltaHours, setDeltaHours] = useState<number>(168);
  const [reinforcements, setReinforcements] = useState<number>(2);
  const [budget, setBudget] = useState<number>(1000);

  const t = LAB_COPY[lang];

  const pack = useMemo(
    () => packTokenBudget(SIM_MEMORY_CARDS, deltaHours, reinforcements, budget),
    [deltaHours, reinforcements, budget]
  );

  const pinnedCards = useMemo(() => pack.cards.filter((c) => c.pinned), [pack.cards]);
  const dynamicCards = useMemo(() => pack.cards.filter((c) => !c.pinned), [pack.cards]);

  const chartW = 540;
  const chartH = 210;
  const padL = 42;
  const padR = 18;
  const padT = 16;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const curves = useMemo(() => {
    const steps = 48;
    return EXOMIND_PARAMS.omegaLevels.map((omega) => {
      const pts: string[] = [];
      for (let i = 0; i <= steps; i++) {
        const h = (i / steps) * 720;
        const r = computeEbbinghausRetention(h, omega, reinforcements);
        const x = padL + (h / 720) * plotW;
        const y = padT + (1 - r) * plotH;
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      const currentR = computeEbbinghausRetention(deltaHours, omega, reinforcements);
      const currentX = padL + (deltaHours / 720) * plotW;
      const currentY = padT + (1 - currentR) * plotH;
      const sEff = computeEffectiveStability(omega, reinforcements);
      return {
        omega,
        points: pts.join(" "),
        currentR,
        currentX,
        currentY,
        sEff,
        color: OMEGA_COLORS[omega],
      };
    });
  }, [deltaHours, reinforcements, plotH, plotW]);

  const cursorX = padL + (deltaHours / 720) * plotW;
  const rulePct = Math.min(100, (pack.ruleTokensUsed / pack.budgetTotal) * 100);
  const dynPct = Math.min(
    100 - rulePct,
    (pack.dynamicTokensUsed / pack.budgetTotal) * 100
  );

  return (
    <motion.section
      id="mcdm-lab"
      aria-labelledby="exomind-lab-title"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="border-b border-[#E2DDD5] bg-[#F8F7F4]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-2.5">
            <div
              className="inline-flex items-center gap-2 text-[0.72rem] uppercase tracking-[0.08em] text-[#1D4ED8]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{t.eyebrow}</span>
            </div>
            <h2
              id="exomind-lab-title"
              className="text-[clamp(1.65rem,3.1vw,2.25rem)] leading-[1.15] tracking-[-0.03em] font-semibold text-[#0D1117]"
            >
              {t.title}
            </h2>
            <p className="text-[0.94rem] text-[#4B5563] max-w-[68ch] leading-[1.68]">
              {t.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDeltaHours(168);
              setReinforcements(2);
              setBudget(1000);
            }}
            className="inline-flex items-center gap-1.5 self-start md:self-auto border border-[#E2DDD5] bg-[#FFFFFF] hover:border-[#1D4ED8] text-[#0D1117] text-[0.76rem] px-3 py-2 rounded-[3px] transition-colors cursor-pointer"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#4B5563]" />
            <span>{t.reset}</span>
          </button>
        </div>

        {/* Controls + Ebbinghaus Chart Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Interactive Controls + Budget Gauge */}
          <div className="lg:col-span-5 border border-[#E2DDD5] bg-[#FFFFFF] rounded-[4px] p-5 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              {/* Delta t slider */}
              <div>
                <div
                  className="flex items-center justify-between mb-2"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  <label
                    htmlFor="slider-delta-t"
                    className="text-[0.78rem] font-medium text-[#0D1117]"
                  >
                    {t.deltaLabel}
                  </label>
                  <span className="text-[0.8rem] font-semibold text-[#047857] tabular-nums">
                    {deltaHours} {t.hoursUnit} ({(deltaHours / 24).toFixed(1)}{" "}
                    {t.daysUnit})
                  </span>
                </div>
                <input
                  id="slider-delta-t"
                  type="range"
                  min={0}
                  max={720}
                  step={6}
                  value={deltaHours}
                  onChange={(e) => setDeltaHours(Number(e.target.value))}
                  className="exomind-slider"
                />
                <div
                  className="mt-1.5 flex justify-between text-[0.68rem] text-[#6B7280]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  <span>0 h</span>
                  <span>168 h (7d)</span>
                  <span>360 h (15d)</span>
                  <span>720 h (30d)</span>
                </div>
              </div>

              {/* Reinforcement n_i slider */}
              <div>
                <div
                  className="flex items-center justify-between mb-2"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  <label
                    htmlFor="slider-reinforcement"
                    className="text-[0.78rem] font-medium text-[#0D1117]"
                  >
                    {t.reinfLabel}
                  </label>
                  <span className="text-[0.8rem] font-semibold text-[#1D4ED8] tabular-nums">
                    n = {reinforcements} {t.reinfUnit}
                  </span>
                </div>
                <input
                  id="slider-reinforcement"
                  type="range"
                  min={0}
                  max={10}
                  step={1}
                  value={reinforcements}
                  onChange={(e) => setReinforcements(Number(e.target.value))}
                  className="exomind-slider"
                />
                <div
                  className="mt-1.5 flex justify-between text-[0.68rem] text-[#6B7280]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  <span>0</span>
                  <span>2</span>
                  <span>5</span>
                  <span>10</span>
                </div>
              </div>

              {/* Token Budget B selector */}
              <div>
                <div
                  className="flex items-center justify-between mb-2"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  <span className="text-[0.78rem] font-medium text-[#0D1117]">
                    {t.budgetLabel}
                  </span>
                  <span className="text-[0.78rem] font-semibold text-[#B45309] tabular-nums">
                    B = {budget} tok
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {BUDGET_OPTIONS.map((b) => {
                    const active = budget === b;
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBudget(b)}
                        className={`text-[0.78rem] py-2 rounded-[2px] border transition-colors cursor-pointer ${
                          active
                            ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8] font-semibold"
                            : "border-[#E2DDD5] bg-[#F8F7F4] text-[#4B5563] hover:border-[#1D4ED8]"
                        }`}
                        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                      >
                        {b}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Budget Allocation Gauge */}
            <div
              className="border-t border-[#E2DDD5] pt-4 space-y-2.5"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <div className="flex items-center justify-between text-[0.74rem]">
                <span className="text-[#4B5563]">{t.budgetGauge}</span>
                <span className="text-[#0D1117] font-semibold tabular-nums">
                  {pack.totalTokensUsed} / {pack.budgetTotal} tok
                </span>
              </div>
              <div className="h-3 w-full bg-[#EFECE6] border border-[#E2DDD5] rounded-[2px] overflow-hidden flex">
                <div
                  style={{ width: `${rulePct}%` }}
                  className="h-full bg-[#B45309] transition-all duration-300"
                  title={t.pinnedRuleCap}
                />
                <div
                  style={{ width: `${dynPct}%` }}
                  className="h-full bg-[#1D4ED8] transition-all duration-300"
                  title={t.dynamicPack}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[0.7rem] text-[#4B5563]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 bg-[#B45309] rounded-[1px]" />
                  {t.pinnedRuleCap}: {pack.ruleTokensUsed} tok
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 bg-[#1D4ED8] rounded-[1px]" />
                  {t.dynamicPack}: {pack.dynamicTokensUsed} tok
                </span>
              </div>
            </div>
          </div>

          {/* Right: Live Ebbinghaus Curves SVG */}
          <div className="lg:col-span-7 border border-[#E2DDD5] bg-[#FFFFFF] rounded-[4px] p-5 flex flex-col justify-between">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <div>
                <h3
                  className="text-[0.8rem] font-semibold text-[#0D1117]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  {t.curveTitle}
                </h3>
                <p
                  className="text-[0.72rem] text-[#6B7280] mt-0.5"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  {t.curveSub} · S₀ = 450.49h, β = 0.6928
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {curves.map((c) => (
                  <span
                    key={c.omega}
                    className="inline-flex items-center gap-1.5 border border-[#E2DDD5] bg-[#F8F7F4] px-2 py-0.5 rounded-[2px] text-[0.7rem] tabular-nums"
                    style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                  >
                    <span
                      className="h-2 w-2 rounded-[1px]"
                      style={{ backgroundColor: c.color }}
                    />
                    <span className="text-[#4B5563]">ω={c.omega.toFixed(1)}</span>
                    <span className="text-[#0D1117] font-medium">
                      {(c.currentR * 100).toFixed(1)}%
                    </span>
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-[#F8F7F4] border border-[#E2DDD5] rounded-[3px] p-2">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-auto block"
                role="img"
                aria-label="Ebbinghaus temporal retention curves across omega importance weights"
              >
                {[0, 0.25, 0.5, 0.75, 1.0].map((v) => {
                  const y = padT + (1 - v) * plotH;
                  return (
                    <g key={v}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={chartW - padR}
                        y2={y}
                        stroke="#E2DDD5"
                        strokeWidth="1"
                      />
                      <text
                        x={padL - 8}
                        y={y + 3}
                        textAnchor="end"
                        fill="#6B7280"
                        fontSize="9"
                        fontFamily="var(--font-exomind-mono), monospace"
                      >
                        {v.toFixed(2)}
                      </text>
                    </g>
                  );
                })}

                {[0, 180, 360, 540, 720].map((h) => {
                  const x = padL + (h / 720) * plotW;
                  return (
                    <g key={h}>
                      <line
                        x1={x}
                        y1={padT}
                        x2={x}
                        y2={padT + plotH}
                        stroke="#E2DDD5"
                        strokeWidth="1"
                      />
                      <text
                        x={x}
                        y={chartH - 10}
                        textAnchor="middle"
                        fill="#6B7280"
                        fontSize="9"
                        fontFamily="var(--font-exomind-mono), monospace"
                      >
                        {h}h
                      </text>
                    </g>
                  );
                })}

                {curves.map((c) => (
                  <polyline
                    key={c.omega}
                    fill="none"
                    stroke={c.color}
                    strokeWidth={c.omega === 5.0 ? "2.2" : "1.7"}
                    points={c.points}
                  />
                ))}

                <line
                  x1={cursorX}
                  y1={padT}
                  x2={cursorX}
                  y2={padT + plotH}
                  stroke="#0D1117"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />

                {curves.map((c) => (
                  <circle
                    key={`dot-${c.omega}`}
                    cx={c.currentX}
                    cy={c.currentY}
                    r="3.8"
                    fill="#FFFFFF"
                    stroke={c.color}
                    strokeWidth="2"
                  />
                ))}
              </svg>
            </div>

            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {curves.map((c) => (
                <div
                  key={`stab-${c.omega}`}
                  className="border border-[#E2DDD5] bg-[#F8F7F4] px-2.5 py-1.5 rounded-[2px] text-[0.7rem]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  <span className="text-[#6B7280]">
                    {t.stabilityLabel} (ω={c.omega.toFixed(1)})
                  </span>
                  <div className="text-[#0D1117] font-semibold tabular-nums mt-0.5">
                    {c.sEff.toFixed(0)} h
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Protected Ochre-Amber Pinned Rule Rail */}
        <div className="mt-6 border border-[#B45309]/40 bg-[#FFFBEB] rounded-[4px] overflow-hidden">
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b border-[#B45309]/25 px-5 py-2.5 text-[0.74rem] font-semibold uppercase tracking-[0.05em] text-[#B45309]"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" />
              {t.pinnedLaneTitle}
            </span>
            <span>{pack.ruleTokensUsed} / 250 tok</span>
          </div>
          <div className="divide-y divide-[#B45309]/20">
            {pinnedCards.map((card) => {
              const etaSemPct = card.mcdm.etaSem * 100;
              const etaTempPct = card.mcdm.etaTemp * 100;
              const etaGraphPct = card.mcdm.etaGraph * 100;
              return (
                <motion.div
                  key={card.id}
                  layout
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="p-4 sm:px-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
                >
                  <div className="lg:col-span-6 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center gap-1 bg-[#B45309] text-[#FFFFFF] text-[0.65rem] px-1.5 py-0.5 rounded-[2px]"
                        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                      >
                        <Lock className="h-2.5 w-2.5" />
                        {t.pinnedBadge}
                      </span>
                      <span
                        className="text-[0.7rem] text-[#92400E]"
                        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                      >
                        {card.tier} · ω={card.omega.toFixed(1)} · {card.tokens} tok
                      </span>
                    </div>
                    <div className="font-semibold text-[0.94rem] text-[#0D1117]">
                      {card.title[lang]}
                    </div>
                    <p className="text-[0.82rem] text-[#4B5563]">{card.excerpt[lang]}</p>
                  </div>
                  <div
                    className="lg:col-span-2 flex lg:flex-col justify-between gap-1 text-[0.74rem] tabular-nums"
                    style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                  >
                    <div>
                      <span className="text-[#6B7280]">S(c,q) </span>
                      <span className="text-[#0D1117] font-semibold">
                        {card.mcdm.score.toFixed(4)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6B7280]">C_temp </span>
                      <span className="text-[#047857] font-medium">1.000</span>
                    </div>
                  </div>
                  <div className="lg:col-span-4 space-y-1.5">
                    <div className="h-3 w-full bg-[#FFFFFF] border border-[#B45309]/30 rounded-[2px] overflow-hidden flex">
                      <div
                        style={{ width: `${etaSemPct}%` }}
                        className="h-full bg-[#1D4ED8] transition-all duration-300"
                      />
                      <div
                        style={{ width: `${etaTempPct}%` }}
                        className="h-full bg-[#047857] transition-all duration-300"
                      />
                      <div
                        style={{ width: `${etaGraphPct}%` }}
                        className="h-full bg-[#334155] transition-all duration-300"
                      />
                    </div>
                    <div
                      className="flex justify-between text-[0.68rem] tabular-nums"
                      style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                    >
                      <span className="text-[#1D4ED8]">η_s {etaSemPct.toFixed(1)}%</span>
                      <span className="text-[#047857]">η_t {etaTempPct.toFixed(1)}%</span>
                      <span className="text-[#334155]">η_g {etaGraphPct.toFixed(1)}%</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Live Spring-Reordering Dynamic MCDM Cards */}
        <div className="mt-5 border border-[#E2DDD5] bg-[#FFFFFF] rounded-[4px] overflow-hidden">
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2DDD5] px-5 py-3 bg-[#EFECE6]"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            <h3 className="text-[0.76rem] font-semibold uppercase tracking-[0.05em] text-[#0D1117]">
              {t.dynamicLaneTitle}
            </h3>
            <div className="flex flex-wrap items-center gap-4 text-[0.7rem] text-[#4B5563]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 bg-[#1D4ED8] rounded-[1px]" />
                η_sem (w₁=0.50)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 bg-[#047857] rounded-[1px]" />
                η_temp (w₂=0.05)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 bg-[#334155] rounded-[1px]" />
                η_graph (w₃=0.45)
              </span>
            </div>
          </div>

          <div className="divide-y divide-[#E2DDD5]">
            {dynamicCards.map((card) => {
              const etaSemPct = card.mcdm.etaSem * 100;
              const etaTempPct = card.mcdm.etaTemp * 100;
              const etaGraphPct = card.mcdm.etaGraph * 100;

              return (
                <motion.div
                  key={card.id}
                  layout
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className={`p-4 sm:px-5 ${
                    card.selected ? "bg-[#FFFFFF]" : "bg-[#F8F7F4] opacity-60"
                  }`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                    <div className="lg:col-span-6 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {card.selected ? (
                          <span
                            className="border border-[#047857]/35 bg-[#ECFDF5] text-[#047857] text-[0.66rem] font-semibold px-1.5 py-0.5 rounded-[2px]"
                            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                          >
                            {t.selectedBadge}
                          </span>
                        ) : (
                          <span
                            className="border border-[#E2DDD5] bg-[#EFECE6] text-[#6B7280] text-[0.66rem] px-1.5 py-0.5 rounded-[2px]"
                            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                          >
                            {t.excludedBadge}
                          </span>
                        )}
                        <span
                          className="text-[0.7rem] text-[#6B7280]"
                          style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                        >
                          {card.tier} · ω={card.omega.toFixed(1)} · {card.tokens} tok
                        </span>
                      </div>
                      <div className="font-semibold text-[0.94rem] text-[#0D1117]">
                        {card.title[lang]}
                      </div>
                      <p className="text-[0.82rem] text-[#4B5563] leading-[1.5]">
                        {card.excerpt[lang]}
                      </p>
                    </div>

                    <div
                      className="lg:col-span-2 flex lg:flex-col justify-between gap-1 text-[0.74rem] tabular-nums"
                      style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                    >
                      <div>
                        <span className="text-[#6B7280]">S(c,q) </span>
                        <span className="text-[#0D1117] font-semibold">
                          {card.mcdm.score.toFixed(4)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#6B7280]">C_temp </span>
                        <span className="text-[#047857] font-medium">
                          {card.cTemp.toFixed(3)}
                        </span>
                      </div>
                    </div>

                    <div className="lg:col-span-4 space-y-1.5">
                      <div className="h-3 w-full bg-[#EFECE6] border border-[#E2DDD5] rounded-[2px] overflow-hidden flex">
                        <div
                          style={{ width: `${etaSemPct}%` }}
                          className="h-full bg-[#1D4ED8] transition-all duration-300"
                        />
                        <div
                          style={{ width: `${etaTempPct}%` }}
                          className="h-full bg-[#047857] transition-all duration-300"
                        />
                        <div
                          style={{ width: `${etaGraphPct}%` }}
                          className="h-full bg-[#334155] transition-all duration-300"
                        />
                      </div>
                      <div
                        className="flex justify-between text-[0.68rem] tabular-nums"
                        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                      >
                        <span className="text-[#1D4ED8]">
                          η_s {etaSemPct.toFixed(1)}%
                        </span>
                        <span className="text-[#047857]">
                          η_t {etaTempPct.toFixed(1)}%
                        </span>
                        <span className="text-[#334155]">
                          η_g {etaGraphPct.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
