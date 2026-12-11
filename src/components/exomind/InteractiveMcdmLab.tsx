"use client";

import React, { useMemo, useState } from "react";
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
  1.0: "#8E95A4",
  2.0: "#34D399",
  3.0: "#38BDF8",
  5.0: "#E85D2A",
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
    cardsTitle: "Bütçeli Bellek Kartları & Gerçek Zamanlı η Atıf Çubukları",
    pinnedBadge: "SABİTLENMİŞ KURAL",
    selectedBadge: "SEÇİLDİ",
    excludedBadge: "BÜTÇE DIŞI",
    stabilityLabel: "S_eff",
  },
  en: {
    eyebrow: "LIVE SIMULATOR · EQ. (2) & EQ. (5)",
    title: "Interactive Ebbinghaus & Explainable MCDM Lab",
    subtitle:
      "Manipulate elapsed time, reinforcement count, and token budget under the frozen validation parameters (S₀ = 450.49 h, β = 0.6928, w = [0.50, 0.05, 0.45]) to inspect live decay curves, pinned rule invariance, and stacked η attribution bars.",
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
    cardsTitle: "Budgeted Memory Cards & Real-Time η Attribution Bars",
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

  // Build SVG polylines for omega in {1.0, 2.0, 3.0, 5.0} over t in [0, 720]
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
    <section
      id="mcdm-lab"
      aria-labelledby="exomind-lab-title"
      className="border-b border-[#222630] bg-[#090A0D]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 font-mono-tech text-[0.72rem] uppercase tracking-[0.08em] text-[#E85D2A]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{t.eyebrow}</span>
            </div>
            <h2
              id="exomind-lab-title"
              className="font-display text-[clamp(1.6rem,3vw,2.2rem)] leading-[1.15] tracking-[-0.03em] text-[#F4F3EE]"
            >
              {t.title}
            </h2>
            <p className="text-[0.94rem] text-[#8E95A4] max-w-[68ch] leading-[1.65]">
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
            className="inline-flex items-center gap-1.5 self-start md:self-auto border border-[#222630] bg-[#111318] hover:border-[#E85D2A] text-[#F4F3EE] font-mono-tech text-[0.76rem] px-3 py-2 rounded-[3px] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#8E95A4]" />
            <span>{t.reset}</span>
          </button>
        </div>

        {/* Controls + Ebbinghaus Chart Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Interactive Controls + Budget Gauge */}
          <div className="lg:col-span-5 border border-[#222630] bg-[#111318] rounded-[4px] p-5 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              {/* Delta t slider */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="slider-delta-t"
                    className="font-mono-tech text-[0.78rem] text-[#F4F3EE]"
                  >
                    {t.deltaLabel}
                  </label>
                  <span className="font-mono-tech text-[0.82rem] text-[#34D399] tabular-nums">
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
                  className="telemetry-slider"
                />
                <div className="mt-1.5 flex justify-between font-mono-tech text-[0.68rem] text-[#8E95A4]">
                  <span>0 h</span>
                  <span>168 h (7d)</span>
                  <span>360 h (15d)</span>
                  <span>720 h (30d)</span>
                </div>
              </div>

              {/* Reinforcement n_i slider */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="slider-reinforcement"
                    className="font-mono-tech text-[0.78rem] text-[#F4F3EE]"
                  >
                    {t.reinfLabel}
                  </label>
                  <span className="font-mono-tech text-[0.82rem] text-[#38BDF8] tabular-nums">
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
                  className="telemetry-slider"
                />
                <div className="mt-1.5 flex justify-between font-mono-tech text-[0.68rem] text-[#8E95A4]">
                  <span>0</span>
                  <span>2</span>
                  <span>5</span>
                  <span>10</span>
                </div>
              </div>

              {/* Token Budget B selector */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono-tech text-[0.78rem] text-[#F4F3EE]">
                    {t.budgetLabel}
                  </span>
                  <span className="font-mono-tech text-[0.78rem] text-[#E85D2A] tabular-nums">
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
                        className={`font-mono-tech text-[0.8rem] py-2 rounded-[2px] border transition-colors cursor-pointer ${
                          active
                            ? "border-[#E85D2A] bg-[#231410] text-[#F4F3EE] font-semibold"
                            : "border-[#222630] bg-[#090A0D] text-[#8E95A4] hover:border-[#8E95A4]"
                        }`}
                      >
                        {b}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Budget Allocation Gauge */}
            <div className="border-t border-[#222630] pt-4 space-y-2.5">
              <div className="flex items-center justify-between font-mono-tech text-[0.74rem]">
                <span className="text-[#8E95A4]">{t.budgetGauge}</span>
                <span className="text-[#F4F3EE] tabular-nums">
                  {pack.totalTokensUsed} / {pack.budgetTotal} tok
                </span>
              </div>
              <div className="h-3 w-full bg-[#090A0D] border border-[#222630] rounded-[2px] overflow-hidden flex">
                <div
                  style={{ width: `${rulePct}%` }}
                  className="h-full bg-[#E85D2A] transition-all duration-300"
                  title={t.pinnedRuleCap}
                />
                <div
                  style={{ width: `${dynPct}%` }}
                  className="h-full bg-[#38BDF8] transition-all duration-300"
                  title={t.dynamicPack}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[0.7rem] text-[#8E95A4]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 bg-[#E85D2A] rounded-[1px]" />
                  {t.pinnedRuleCap}: {pack.ruleTokensUsed} tok
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 bg-[#38BDF8] rounded-[1px]" />
                  {t.dynamicPack}: {pack.dynamicTokensUsed} tok
                </span>
              </div>
            </div>
          </div>

          {/* Right: Live Ebbinghaus Curves SVG */}
          <div className="lg:col-span-7 border border-[#222630] bg-[#111318] rounded-[4px] p-5 flex flex-col justify-between">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <div>
                <h3 className="font-mono-tech text-[0.8rem] font-semibold text-[#F4F3EE]">
                  {t.curveTitle}
                </h3>
                <p className="font-mono-tech text-[0.72rem] text-[#8E95A4] mt-0.5">
                  {t.curveSub} · S₀ = 450.49h, β = 0.6928
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {curves.map((c) => (
                  <span
                    key={c.omega}
                    className="inline-flex items-center gap-1.5 border border-[#222630] bg-[#090A0D] px-2 py-0.5 rounded-[2px] font-mono-tech text-[0.7rem] tabular-nums"
                  >
                    <span
                      className="h-2 w-2 rounded-[1px]"
                      style={{ backgroundColor: c.color }}
                    />
                    <span className="text-[#8E95A4]">ω={c.omega.toFixed(1)}</span>
                    <span className="text-[#F4F3EE]">
                      {(c.currentR * 100).toFixed(1)}%
                    </span>
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-[#090A0D] border border-[#222630] rounded-[3px] p-2">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-auto block"
                role="img"
                aria-label="Ebbinghaus temporal retention curves across omega importance weights"
              >
                {/* Horizontal grid lines */}
                {[0, 0.25, 0.5, 0.75, 1.0].map((v) => {
                  const y = padT + (1 - v) * plotH;
                  return (
                    <g key={v}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={chartW - padR}
                        y2={y}
                        stroke="#1A1E27"
                        strokeWidth="1"
                      />
                      <text
                        x={padL - 8}
                        y={y + 3}
                        textAnchor="end"
                        fill="#8E95A4"
                        fontSize="9"
                        fontFamily="var(--font-geist-mono), monospace"
                      >
                        {v.toFixed(2)}
                      </text>
                    </g>
                  );
                })}

                {/* X-axis ticks */}
                {[0, 180, 360, 540, 720].map((h) => {
                  const x = padL + (h / 720) * plotW;
                  return (
                    <g key={h}>
                      <line
                        x1={x}
                        y1={padT}
                        x2={x}
                        y2={padT + plotH}
                        stroke="#1A1E27"
                        strokeWidth="1"
                      />
                      <text
                        x={x}
                        y={chartH - 10}
                        textAnchor="middle"
                        fill="#8E95A4"
                        fontSize="9"
                        fontFamily="var(--font-geist-mono), monospace"
                      >
                        {h}h
                      </text>
                    </g>
                  );
                })}

                {/* Curves */}
                {curves.map((c) => (
                  <polyline
                    key={c.omega}
                    fill="none"
                    stroke={c.color}
                    strokeWidth={c.omega === 5.0 ? "2" : "1.6"}
                    points={c.points}
                  />
                ))}

                {/* Live vertical Delta_t cursor */}
                <line
                  x1={cursorX}
                  y1={padT}
                  x2={cursorX}
                  y2={padT + plotH}
                  stroke="#F4F3EE"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />

                {/* Intersection dots */}
                {curves.map((c) => (
                  <circle
                    key={`dot-${c.omega}`}
                    cx={c.currentX}
                    cy={c.currentY}
                    r="3.5"
                    fill="#090A0D"
                    stroke={c.color}
                    strokeWidth="2"
                  />
                ))}
              </svg>
            </div>

            {/* Effective Stability Readout */}
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {curves.map((c) => (
                <div
                  key={`stab-${c.omega}`}
                  className="border border-[#222630] bg-[#090A0D] px-2.5 py-1.5 rounded-[2px] font-mono-tech text-[0.7rem]"
                >
                  <span className="text-[#8E95A4]">
                    {t.stabilityLabel} (ω={c.omega.toFixed(1)})
                  </span>
                  <div className="text-[#F4F3EE] tabular-nums mt-0.5">
                    {c.sEff.toFixed(0)} h
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Decaying vs Pinned Memory Cards + Real-Time Stacked Attribution Bars */}
        <div className="mt-6 border border-[#222630] bg-[#111318] rounded-[4px] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222630] px-5 py-3 bg-[#0D0F14]">
            <h3 className="font-mono-tech text-[0.78rem] font-semibold uppercase tracking-[0.05em] text-[#F4F3EE]">
              {t.cardsTitle}
            </h3>
            <div className="flex flex-wrap items-center gap-4 font-mono-tech text-[0.7rem] text-[#8E95A4]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 bg-[#38BDF8] rounded-[1px]" />
                η_sem (w₁=0.50)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 bg-[#34D399] rounded-[1px]" />
                η_temp (w₂=0.05)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 bg-[#F59E0B] rounded-[1px]" />
                η_graph (w₃=0.45)
              </span>
            </div>
          </div>

          <div className="divide-y divide-[#222630]">
            {pack.cards.map((card) => {
              const etaSemPct = card.mcdm.etaSem * 100;
              const etaTempPct = card.mcdm.etaTemp * 100;
              const etaGraphPct = card.mcdm.etaGraph * 100;

              return (
                <div
                  key={card.id}
                  className={`p-4 sm:px-5 transition-opacity duration-200 ${
                    card.selected ? "bg-[#111318] opacity-100" : "bg-[#0B0C10] opacity-55"
                  }`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                    {/* Card meta & content */}
                    <div className="lg:col-span-6 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {card.pinned ? (
                          <span className="inline-flex items-center gap-1 border border-[#E85D2A] bg-[#231410] text-[#E85D2A] font-mono-tech text-[0.68rem] px-1.5 py-0.5 rounded-[2px]">
                            <Lock className="h-3 w-3" />
                            {t.pinnedBadge}
                          </span>
                        ) : card.selected ? (
                          <span className="border border-[#34D399]/50 bg-[#0F241C] text-[#34D399] font-mono-tech text-[0.68rem] px-1.5 py-0.5 rounded-[2px]">
                            {t.selectedBadge}
                          </span>
                        ) : (
                          <span className="border border-[#222630] bg-[#090A0D] text-[#8E95A4] font-mono-tech text-[0.68rem] px-1.5 py-0.5 rounded-[2px]">
                            {t.excludedBadge}
                          </span>
                        )}
                        <span className="font-mono-tech text-[0.7rem] text-[#8E95A4]">
                          {card.tier} · ω={card.omega.toFixed(1)} · {card.tokens} tok
                        </span>
                      </div>
                      <div className="font-medium text-[0.94rem] text-[#F4F3EE]">
                        {card.title[lang]}
                      </div>
                      <p className="text-[0.82rem] text-[#8E95A4] leading-[1.5]">
                        {card.excerpt[lang]}
                      </p>
                    </div>

                    {/* Scores */}
                    <div className="lg:col-span-2 flex lg:flex-col justify-between gap-1 font-mono-tech text-[0.74rem] tabular-nums">
                      <div>
                        <span className="text-[#8E95A4]">S(c,q) </span>
                        <span className="text-[#F4F3EE] font-semibold">
                          {card.mcdm.score.toFixed(4)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#8E95A4]">C_temp </span>
                        <span className="text-[#34D399]">
                          {card.cTemp.toFixed(3)}
                        </span>
                      </div>
                    </div>

                    {/* Stacked Attribution Bar */}
                    <div className="lg:col-span-4 space-y-1.5">
                      <div className="h-3 w-full bg-[#090A0D] border border-[#222630] rounded-[2px] overflow-hidden flex">
                        <div
                          style={{ width: `${etaSemPct}%` }}
                          className="h-full bg-[#38BDF8] transition-all duration-300"
                        />
                        <div
                          style={{ width: `${etaTempPct}%` }}
                          className="h-full bg-[#34D399] transition-all duration-300"
                        />
                        <div
                          style={{ width: `${etaGraphPct}%` }}
                          className="h-full bg-[#F59E0B] transition-all duration-300"
                        />
                      </div>
                      <div className="flex justify-between font-mono-tech text-[0.68rem] tabular-nums">
                        <span className="text-[#38BDF8]">
                          η_sem {etaSemPct.toFixed(1)}%
                        </span>
                        <span className="text-[#34D399]">
                          η_temp {etaTempPct.toFixed(1)}%
                        </span>
                        <span className="text-[#F59E0B]">
                          η_graph {etaGraphPct.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
