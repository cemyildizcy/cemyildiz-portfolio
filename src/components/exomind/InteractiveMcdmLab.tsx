"use client";

import React, { useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { Lock, RotateCcw } from "lucide-react";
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
  2.0: "#34D399",
  3.0: "#93C5FD",
  5.0: "#D4A359",
};

interface TactileScrubTrackProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  accentColor: string;
  ticks: Array<{ value: number; label: string }>;
  onChange: (next: number) => void;
}

/**
 * Custom Braun / Teenage-Engineering tactile pointer-drag scrub track.
 * Full pointer capture + keyboard ARIA slider support without native range controls.
 */
function TactileScrubTrack({
  id,
  label,
  value,
  min,
  max,
  step,
  displayValue,
  accentColor,
  ticks,
  onChange,
}: TactileScrubTrackProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const raw = min + ratio * (max - min);
    const snapped = Math.round(raw / step) * step;
    onChange(Math.max(min, Math.min(max, snapped)));
  };

  return (
    <div className="space-y-2.5">
      <div
        className="flex items-baseline justify-between"
        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
      >
        <span id={id} className="text-[0.72rem] uppercase tracking-[0.1em] text-[#9CA3AF]">
          {label}
        </span>
        <span className="text-[0.86rem] font-medium tabular-nums" style={{ color: accentColor }}>
          {displayValue}
        </span>
      </div>

      {/* Tactile scrub track */}
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-labelledby={id}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) {
            updateFromClientX(e.clientX);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") {
            e.preventDefault();
            onChange(Math.min(max, value + step));
          } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
            e.preventDefault();
            onChange(Math.max(min, value - step));
          } else if (e.key === "Home") {
            e.preventDefault();
            onChange(min);
          } else if (e.key === "End") {
            e.preventDefault();
            onChange(max);
          }
        }}
        className="relative h-10 bg-[#050608] border border-white/[0.12] rounded-[2px] cursor-ew-resize select-none touch-none px-3 flex items-center"
      >
        {/* Calibrated ruler ticks */}
        <div className="absolute inset-x-3 inset-y-0 flex items-center justify-between pointer-events-none">
          {Array.from({ length: 21 }).map((_, idx) => (
            <span
              key={idx}
              className={`w-[1px] ${
                idx % 5 === 0 ? "h-4 bg-white/[0.24]" : "h-2 bg-white/[0.1]"
              }`}
            />
          ))}
        </div>

        {/* Active hairline fill */}
        <div className="relative w-full h-[2px] bg-white/[0.1] pointer-events-none">
          <div
            style={{ width: `${pct}%`, backgroundColor: accentColor }}
            className="h-full"
          />
        </div>

        {/* Machined detent thumb */}
        <div
          style={{
            left: `calc(12px + (100% - 24px) * ${pct / 100})`,
            borderColor: accentColor,
          }}
          className="pointer-events-none absolute top-1.5 bottom-1.5 w-3 -translate-x-1/2 bg-[#0C0E13] border flex items-center justify-center"
        >
          <span className="h-3 w-[1px]" style={{ backgroundColor: accentColor }} />
        </div>
      </div>

      {/* Tick labels */}
      <div
        className="flex justify-between text-[0.65rem] text-[#6B7280] tabular-nums"
        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
      >
        {ticks.map((tk) => (
          <button
            key={tk.label}
            type="button"
            onClick={() => onChange(tk.value)}
            className="hover:text-[#F3F4F6] transition-colors cursor-pointer"
          >
            {tk.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const LAB_COPY = {
  tr: {
    index: "03 / 05 · DOKUNSAL ENSTRÜMAN · EQ. (2) & EQ. (5)",
    title: "Kalibre edilmiş",
    titleItalic: "Ebbinghaus & MCDM",
    titleEnd: "osiloskopu.",
    subtitle:
      "Dondurulmuş doğrulama parametreleriyle (S₀ = 450.49s, β = 0.6928, w = [0.50, 0.05, 0.45]) kadranları sürükleyin; bellek satırlarının canlı yay fiziğiyle yeniden sıralanmasını ve η katkı paylarını izleyin.",
    reset: "Sıfırla",
    deltaLabel: "Geçen Süre (Δt)",
    reinfLabel: "Pekiştirme Sayısı (nᵢ)",
    budgetLabel: "Token Bütçesi (B)",
    pinnedBadge: "KİLİTLİ M_rule",
    selectedBadge: "SEÇİLDİ",
    excludedBadge: "DIŞARIDA",
    oscTitle: "EQ. (2) EBBINGHAUS OSİLOSKOPU · ω ∈ {1, 2, 3, 5}",
    ledgerTitle: "BÜTÇELİ BELLEK SIRALAMASI · CANLI η ATIFLARI",
  },
  en: {
    index: "03 / 05 · TACTILE INSTRUMENT · EQ. (2) & EQ. (5)",
    title: "Calibrated",
    titleItalic: "Ebbinghaus & MCDM",
    titleEnd: "oscilloscope.",
    subtitle:
      "Drag the calibrated scrub tracks under frozen validation parameters (S₀ = 450.49h, β = 0.6928, w = [0.50, 0.05, 0.45]) to watch memory rows reorder with spring physics alongside live η attribution bars.",
    reset: "Reset",
    deltaLabel: "Elapsed Time (Δt)",
    reinfLabel: "Reinforcements (nᵢ)",
    budgetLabel: "Token Budget (B)",
    pinnedBadge: "PINNED M_rule",
    selectedBadge: "SELECTED",
    excludedBadge: "EVICTED",
    oscTitle: "EQ. (2) EBBINGHAUS OSCILLOSCOPE · ω ∈ {1, 2, 3, 5}",
    ledgerTitle: "BUDGETED MEMORY LEDGER · LIVE η ATTRIBUTIONS",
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

  const chartW = 580;
  const chartH = 220;
  const padL = 40;
  const padR = 16;
  const padT = 16;
  const padB = 28;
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
  const dynPct = Math.min(100 - rulePct, (pack.dynamicTokensUsed / pack.budgetTotal) * 100);

  return (
    <section
      id="mcdm-lab"
      aria-labelledby="exomind-lab-title"
      className="border-b border-white/[0.09] bg-[#050608] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
        {/* Asymmetric Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="space-y-3">
            <div
              className="text-[0.7rem] tracking-[0.14em] uppercase text-[#D4A359]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              {t.index}
            </div>
            <h2
              id="exomind-lab-title"
              className="text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[1.02] tracking-[-0.025em] text-[#F3F4F6] font-normal"
              style={{ fontFamily: "var(--font-exomind-serif), Georgia, serif" }}
            >
              {t.title} <em className="italic text-[#93C5FD]">{t.titleItalic}</em>{" "}
              {t.titleEnd}
            </h2>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <p className="text-[0.9rem] text-[#9CA3AF] max-w-[46ch] leading-[1.68]">
              {t.subtitle}
            </p>
            <button
              type="button"
              onClick={() => {
                setDeltaHours(168);
                setReinforcements(2);
                setBudget(1000);
              }}
              className="inline-flex items-center gap-1.5 shrink-0 border border-white/[0.14] hover:border-[#93C5FD] px-3 py-2 rounded-[2px] text-[0.72rem] text-[#E5E7EB] transition-colors cursor-pointer self-start"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#9CA3AF]" />
              <span>{t.reset}</span>
            </button>
          </div>
        </div>

        {/* Instrument Console Deck */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-white/[0.09] bg-[#0C0E13] rounded-[2px] divide-y lg:divide-y-0 lg:divide-x divide-white/[0.09]">
          {/* Left: Tactile Scrub Controls */}
          <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-7">
            <div className="space-y-7">
              <TactileScrubTrack
                id="scrub-delta-t"
                label={t.deltaLabel}
                value={deltaHours}
                min={0}
                max={720}
                step={6}
                displayValue={`${deltaHours} h (${(deltaHours / 24).toFixed(1)} d)`}
                accentColor="#34D399"
                ticks={[
                  { value: 0, label: "0h" },
                  { value: 168, label: "7d" },
                  { value: 360, label: "15d" },
                  { value: 720, label: "30d" },
                ]}
                onChange={setDeltaHours}
              />

              <TactileScrubTrack
                id="scrub-reinforcement"
                label={t.reinfLabel}
                value={reinforcements}
                min={0}
                max={10}
                step={1}
                displayValue={`n = ${reinforcements}`}
                accentColor="#93C5FD"
                ticks={[
                  { value: 0, label: "0" },
                  { value: 2, label: "2" },
                  { value: 5, label: "5" },
                  { value: 10, label: "10" },
                ]}
                onChange={setReinforcements}
              />

              {/* Segmented Budget Selector */}
              <div className="space-y-2.5">
                <div
                  className="flex items-baseline justify-between"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  <span className="text-[0.72rem] uppercase tracking-[0.1em] text-[#9CA3AF]">
                    {t.budgetLabel}
                  </span>
                  <span className="text-[0.84rem] text-[#D4A359] tabular-nums">
                    B = {budget} tok
                  </span>
                </div>
                <div className="grid grid-cols-4 border border-white/[0.12] divide-x divide-white/[0.12] rounded-[2px] overflow-hidden">
                  {BUDGET_OPTIONS.map((b) => {
                    const active = budget === b;
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBudget(b)}
                        className={`py-2.5 text-[0.76rem] transition-colors cursor-pointer ${
                          active
                            ? "bg-[#D4A359] text-[#050608] font-semibold"
                            : "bg-[#050608] text-[#9CA3AF] hover:text-[#F3F4F6]"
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

            {/* Budget Hairline Meter */}
            <div
              className="border-t border-white/[0.09] pt-5 space-y-2"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <div className="flex justify-between text-[0.7rem]">
                <span className="text-[#9CA3AF]">L_used ≤ B</span>
                <span className="text-[#F3F4F6] tabular-nums">
                  {pack.totalTokensUsed} / {pack.budgetTotal} tok
                </span>
              </div>
              <div className="h-2 w-full bg-[#050608] border border-white/[0.1] flex overflow-hidden">
                <div
                  style={{ width: `${rulePct}%` }}
                  className="h-full bg-[#D4A359] transition-all duration-300"
                />
                <div
                  style={{ width: `${dynPct}%` }}
                  className="h-full bg-[#93C5FD] transition-all duration-300"
                />
              </div>
              <div className="flex justify-between text-[0.66rem] text-[#6B7280] tabular-nums">
                <span className="text-[#D4A359]">B_rule: {pack.ruleTokensUsed} / 250</span>
                <span className="text-[#93C5FD]">B_dyn: {pack.dynamicTokensUsed}</span>
              </div>
            </div>
          </div>

          {/* Right: Oscilloscope SVG */}
          <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-4">
            <div
              className="flex flex-wrap items-center justify-between gap-2 text-[0.68rem]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <span className="text-[#9CA3AF] tracking-[0.08em]">{t.oscTitle}</span>
              <div className="flex flex-wrap gap-3 tabular-nums">
                {curves.map((c) => (
                  <span key={c.omega} className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5" style={{ backgroundColor: c.color }} />
                    <span className="text-[#6B7280]">ω={c.omega.toFixed(0)}</span>
                    <span className="text-[#F3F4F6]">{(c.currentR * 100).toFixed(1)}%</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-[#050608] border border-white/[0.09] rounded-[2px] p-2">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-auto block"
                role="img"
                aria-label="Calibrated Ebbinghaus retention oscilloscope"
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
                        stroke="rgba(255,255,255,0.06)"
                        strokeWidth="1"
                      />
                      <text
                        x={padL - 8}
                        y={y + 3}
                        textAnchor="end"
                        fill="#6B7280"
                        fontSize="8.5"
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
                        stroke="rgba(255,255,255,0.06)"
                        strokeWidth="1"
                      />
                      <text
                        x={x}
                        y={chartH - 8}
                        textAnchor="middle"
                        fill="#6B7280"
                        fontSize="8.5"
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
                    strokeWidth={c.omega === 5.0 ? "2" : "1.5"}
                    points={c.points}
                  />
                ))}

                <line
                  x1={cursorX}
                  y1={padT}
                  x2={cursorX}
                  y2={padT + plotH}
                  stroke="#F3F4F6"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />

                {curves.map((c) => (
                  <circle
                    key={`dot-${c.omega}`}
                    cx={c.currentX}
                    cy={c.currentY}
                    r="3.5"
                    fill="#050608"
                    stroke={c.color}
                    strokeWidth="1.8"
                  />
                ))}
              </svg>
            </div>

            <div
              className="grid grid-cols-2 sm:grid-cols-4 border border-white/[0.09] divide-x divide-white/[0.09] bg-[#050608]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              {curves.map((c) => (
                <div key={`stab-${c.omega}`} className="px-3 py-2 text-[0.68rem]">
                  <div className="text-[#6B7280]">S_eff (ω={c.omega.toFixed(0)})</div>
                  <div className="text-[#F3F4F6] tabular-nums mt-0.5">{c.sEff.toFixed(0)} h</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Unboxed Hairline Spring-Reordering Memory Ledger */}
        <div className="mt-10">
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.12] pb-3 text-[0.68rem] uppercase tracking-[0.1em] text-[#9CA3AF]"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            <span>{t.ledgerTitle}</span>
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-[#93C5FD]">
                <span className="h-1.5 w-1.5 bg-[#93C5FD]" /> η_sem
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#34D399]">
                <span className="h-1.5 w-1.5 bg-[#34D399]" /> η_temp
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#D4A359]">
                <span className="h-1.5 w-1.5 bg-[#D4A359]" /> η_graph
              </span>
            </div>
          </div>

          <div className="divide-y divide-white/[0.08]">
            {pack.cards.map((card) => {
              const etaSemPct = card.mcdm.etaSem * 100;
              const etaTempPct = card.mcdm.etaTemp * 100;
              const etaGraphPct = card.mcdm.etaGraph * 100;

              return (
                <motion.div
                  key={card.id}
                  layout
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className={`py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center transition-opacity ${
                    card.selected ? "opacity-100" : "opacity-40"
                  }`}
                >
                  <div className="lg:col-span-6 space-y-1">
                    <div
                      className="flex flex-wrap items-center gap-2.5 text-[0.66rem]"
                      style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                    >
                      {card.pinned ? (
                        <span className="inline-flex items-center gap-1 text-[#D4A359] font-semibold">
                          <Lock className="h-3 w-3" />
                          {t.pinnedBadge}
                        </span>
                      ) : card.selected ? (
                        <span className="text-[#34D399]">{t.selectedBadge}</span>
                      ) : (
                        <span className="text-[#6B7280]">{t.excludedBadge}</span>
                      )}
                      <span className="text-[#6B7280]">
                        {card.tier} · ω={card.omega.toFixed(1)} · {card.tokens} tok
                      </span>
                    </div>
                    <div className="text-[0.94rem] text-[#F3F4F6] font-medium">
                      {card.title[lang]}
                    </div>
                    <p className="text-[0.82rem] text-[#9CA3AF]">{card.excerpt[lang]}</p>
                  </div>

                  <div
                    className="lg:col-span-2 flex lg:flex-col justify-between gap-1 text-[0.74rem] tabular-nums"
                    style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                  >
                    <div>
                      <span className="text-[#6B7280]">S </span>
                      <span className="text-[#F3F4F6] font-medium">
                        {card.mcdm.score.toFixed(4)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6B7280]">R </span>
                      <span className="text-[#34D399]">{card.cTemp.toFixed(3)}</span>
                    </div>
                  </div>

                  <div className="lg:col-span-4 space-y-1.5">
                    <div className="h-2 w-full bg-[#0C0E13] border border-white/[0.09] flex overflow-hidden">
                      <div
                        style={{ width: `${etaSemPct}%` }}
                        className="h-full bg-[#93C5FD] transition-all duration-300"
                      />
                      <div
                        style={{ width: `${etaTempPct}%` }}
                        className="h-full bg-[#34D399] transition-all duration-300"
                      />
                      <div
                        style={{ width: `${etaGraphPct}%` }}
                        className="h-full bg-[#D4A359] transition-all duration-300"
                      />
                    </div>
                    <div
                      className="flex justify-between text-[0.66rem] tabular-nums"
                      style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                    >
                      <span className="text-[#93C5FD]">{etaSemPct.toFixed(1)}%</span>
                      <span className="text-[#34D399]">{etaTempPct.toFixed(1)}%</span>
                      <span className="text-[#D4A359]">{etaGraphPct.toFixed(1)}%</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
