"use client";

import React, { useMemo, useState } from "react";
import type { Locale } from "@/data/projects";
import { uiCopy } from "@/data/site-copy";
import { computeFsrsCurve } from "@/lib/labs";

export function FsrsCurveLab({ locale }: { locale: Locale }) {
  const [stability, setStability] = useState(12);
  const [targetRecall, setTargetRecall] = useState(0.9);

  const curve = useMemo(
    () => computeFsrsCurve(stability, targetRecall),
    [stability, targetRecall],
  );

  const width = 480;
  const height = 210;
  const padL = 42;
  const padR = 14;
  const padT = 16;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const mapX = (day: number) => padL + (day / curve.horizonDays) * plotW;
  const mapY = (r: number) => padT + plotH - ((r - 0.5) / 0.5) * plotH;

  const pathD = curve.points
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"}${mapX(pt.day).toFixed(1)},${mapY(
          Math.max(0.5, Math.min(1, pt.retention)),
        ).toFixed(1)}`,
    )
    .join(" ");

  const optX = mapX(curve.optimalDay);
  const optY = mapY(targetRecall);

  return (
    <article
      className="flex flex-col justify-between rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5"
      data-testid="lab-fsrs"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--accent-primary)]">
            {uiCopy.lab.fsrs.tag}
          </span>
          <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
            R(t) = (1 + t/(9S))⁻¹
          </span>
        </div>

        <h3 className="mt-2 font-display text-2xl text-[var(--ink-primary)]">
          {uiCopy.lab.fsrs.title[locale]}
        </h3>
        <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
          {uiCopy.lab.fsrs.desc[locale]}
        </p>

        {/* Quick stability presets */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {[3, 12, 30].map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setStability(days)}
              aria-pressed={stability === days}
              className={`min-h-[44px] rounded-[2px] border px-2.5 font-mono-tech text-[11px] transition-colors ${
                stability === days
                  ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] font-semibold text-[var(--ink-primary)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
              }`}
            >
              S = {days} {uiCopy.lab.fsrs.daysUnit[locale]}
            </button>
          ))}
        </div>

        {/* SVG Chart */}
        <div className="mt-4 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full"
            role="img"
            aria-label={
              locale === "tr"
                ? "FSRS unutma eğrisi ve optimum tekrar günü grafiği"
                : "FSRS forgetting curve and optimal review interval chart"
            }
          >
            {[0.5, 0.7, 0.85, 1.0].map((tick) => {
              const ty = mapY(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    y1={ty}
                    x2={width - padR}
                    y2={ty}
                    stroke="var(--border-hairline)"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 6}
                    y={ty + 3}
                    textAnchor="end"
                    fill="var(--ink-muted)"
                    fontSize="9"
                    fontFamily="var(--font-geist-mono), monospace"
                  >
                    {Math.round(tick * 100)}%
                  </text>
                </g>
              );
            })}

            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const d = Math.round(curve.horizonDays * frac);
              const tx = mapX(d);
              return (
                <g key={frac}>
                  <line
                    x1={tx}
                    y1={padT}
                    x2={tx}
                    y2={height - padB}
                    stroke="var(--border-hairline)"
                    strokeWidth="1"
                  />
                  <text
                    x={tx}
                    y={height - 10}
                    textAnchor="middle"
                    fill="var(--ink-muted)"
                    fontSize="9"
                    fontFamily="var(--font-geist-mono), monospace"
                  >
                    {d}d
                  </text>
                </g>
              );
            })}

            {/* Target retention threshold */}
            <line
              x1={padL}
              y1={optY}
              x2={width - padR}
              y2={optY}
              stroke="var(--status-live)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />

            {/* Optimal day drop line */}
            <line
              x1={optX}
              y1={optY}
              x2={optX}
              y2={height - padB}
              stroke="var(--accent-primary)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />

            {/* Curve */}
            <path
              d={pathD}
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />

            {/* Intersection node */}
            <circle
              cx={optX}
              cy={optY}
              r="4.5"
              fill="var(--bg-elevated)"
              stroke="var(--accent-primary)"
              strokeWidth="2"
            />
            <text
              x={Math.min(width - padR - 50, optX + 8)}
              y={Math.max(padT + 12, optY - 8)}
              fill="var(--ink-primary)"
              fontSize="9.5"
              fontFamily="var(--font-geist-mono), monospace"
              fontWeight="600"
            >
              t* = {curve.optimalDay.toFixed(1)}d
            </text>
          </svg>
        </div>

        {/* Sliders */}
        <div className="mt-4 grid items-stretch gap-4 sm:grid-cols-2">
          <label className="flex h-full flex-col justify-between gap-2">
            <span className="flex items-center justify-between gap-2 whitespace-nowrap font-mono-tech text-xs">
              <span className="text-[var(--ink-muted)]">{uiCopy.lab.fsrs.stabilityLabel[locale]}</span>
              <span className="font-semibold text-[var(--ink-primary)]">{stability}d</span>
            </span>
            <input
              type="range"
              min="1"
              max="60"
              step="1"
              value={stability}
              onChange={(e) => setStability(Number(e.target.value))}
              className="telemetry-slider"
            />
          </label>

          <label className="flex h-full flex-col justify-between gap-2">
            <span className="flex items-center justify-between gap-2 whitespace-nowrap font-mono-tech text-xs">
              <span className="text-[var(--ink-muted)]">{uiCopy.lab.fsrs.targetLabel[locale]}</span>
              <span className="font-semibold text-[var(--ink-primary)]">
                {Math.round(targetRecall * 100)}%
              </span>
            </span>
            <input
              type="range"
              min="0.7"
              max="0.97"
              step="0.01"
              value={targetRecall}
              onChange={(e) => setTargetRecall(Number(e.target.value))}
              className="telemetry-slider"
            />
          </label>
        </div>
      </div>

      {/* Readout */}
      <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[var(--border-hairline)] pt-4">
        <div>
          <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
            {uiCopy.lab.fsrs.optimalDay[locale]}
          </div>
          <div className="mt-0.5 font-mono-tech text-sm font-semibold text-[var(--accent-primary)]" data-testid="fsrs-optimal-day">
            {curve.optimalDay.toFixed(1)} {uiCopy.lab.fsrs.daysUnit[locale]}
          </div>
        </div>
        <div>
          <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
            S
          </div>
          <div className="mt-0.5 font-mono-tech text-sm font-semibold text-[var(--ink-primary)]">
            {stability} {uiCopy.lab.fsrs.daysUnit[locale]}
          </div>
        </div>
        <div>
          <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
            R_target
          </div>
          <div className="mt-0.5 font-mono-tech text-sm font-semibold text-[var(--ink-primary)]">
            {Math.round(targetRecall * 100)}%
          </div>
        </div>
      </div>
    </article>
  );
}
