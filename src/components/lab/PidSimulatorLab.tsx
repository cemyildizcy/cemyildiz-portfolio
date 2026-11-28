"use client";

import React, { useMemo, useState } from "react";
import type { Locale } from "@/data/projects";
import { uiCopy } from "@/data/site-copy";
import { PID_PRESETS, simulatePidResponse, type PidParams } from "@/lib/labs";

export function PidSimulatorLab({ locale }: { locale: Locale }) {
  const [params, setParams] = useState<PidParams>(PID_PRESETS.critical);
  const [activePreset, setActivePreset] = useState<"critical" | "underdamped" | "overdamped" | null>(
    "critical",
  );

  const sim = useMemo(() => simulatePidResponse(params, 10, 0.02), [params]);

  const width = 480;
  const height = 210;
  const padL = 38;
  const padR = 14;
  const padT = 16;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const yMax = Math.max(1.5, Math.min(2.2, Math.ceil(sim.peakValue * 4) / 4));
  const mapX = (t: number) => padL + (t / 10) * plotW;
  const mapY = (y: number) => padT + plotH - (Math.max(0, Math.min(yMax, y)) / yMax) * plotH;

  const pathD = sim.points
    .map((pt, i) => `${i === 0 ? "M" : "L"}${mapX(pt.t).toFixed(1)},${mapY(pt.y).toFixed(1)}`)
    .join(" ");

  const setpointY = mapY(1.0);

  const applyPreset = (key: "critical" | "underdamped" | "overdamped") => {
    setParams(PID_PRESETS[key]);
    setActivePreset(key);
  };

  return (
    <article
      className="flex flex-col justify-between rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5"
      data-testid="lab-pid"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--accent-primary)]">
            {uiCopy.lab.pid.tag}
          </span>
          <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
            dt = 0.02s · Euler
          </span>
        </div>

        <h3 className="mt-2 font-serif-display text-2xl font-normal tracking-tight text-[var(--ink-primary)]">
          {uiCopy.lab.pid.title[locale]}
        </h3>
        <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
          {uiCopy.lab.pid.desc[locale]}
        </p>

        {/* Presets */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {(["critical", "underdamped", "overdamped"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(key)}
              aria-pressed={activePreset === key}
              className={`min-h-[44px] rounded-[4px] border px-2.5 font-mono-tech text-[11px] transition-colors ${
                activePreset === key
                  ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] font-semibold text-[var(--ink-primary)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {uiCopy.lab.pid.presets[key][locale]}
            </button>
          ))}
        </div>

        {/* SVG Chart */}
        <div className="mt-4 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full"
            role="img"
            aria-label={
              locale === "tr"
                ? "PID kontrol basamak tepkisi grafiği"
                : "PID control step response chart"
            }
          >
            {[0, 0.5, 1.0, yMax].map((tick) => {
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
                    {tick.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {[0, 2.5, 5, 7.5, 10].map((sec) => {
              const tx = mapX(sec);
              return (
                <g key={sec}>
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
                    {sec}s
                  </text>
                </g>
              );
            })}

            {/* Setpoint line */}
            <line
              x1={padL}
              y1={setpointY}
              x2={width - padR}
              y2={setpointY}
              stroke="var(--status-live)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <text
              x={width - padR - 4}
              y={setpointY - 5}
              textAnchor="end"
              fill="var(--status-live)"
              fontSize="9"
              fontFamily="var(--font-geist-mono), monospace"
            >
              r(t) = 1.0
            </text>

            {/* Step response path */}
            <path
              d={pathD}
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Sliders */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="block space-y-1.5">
            <span className="flex items-center justify-between font-mono-tech text-xs">
              <span className="text-[var(--ink-muted)]">Kp</span>
              <span className="font-semibold text-[var(--ink-primary)]">{params.kp.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min="0.2"
              max="12"
              step="0.1"
              value={params.kp}
              onChange={(e) => {
                setActivePreset(null);
                setParams((p) => ({ ...p, kp: Number(e.target.value) }));
              }}
              className="telemetry-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="flex items-center justify-between font-mono-tech text-xs">
              <span className="text-[var(--ink-muted)]">Ki</span>
              <span className="font-semibold text-[var(--ink-primary)]">{params.ki.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min="0"
              max="6"
              step="0.05"
              value={params.ki}
              onChange={(e) => {
                setActivePreset(null);
                setParams((p) => ({ ...p, ki: Number(e.target.value) }));
              }}
              className="telemetry-slider"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="flex items-center justify-between font-mono-tech text-xs">
              <span className="text-[var(--ink-muted)]">Kd</span>
              <span className="font-semibold text-[var(--ink-primary)]">{params.kd.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min="0"
              max="6"
              step="0.05"
              value={params.kd}
              onChange={(e) => {
                setActivePreset(null);
                setParams((p) => ({ ...p, kd: Number(e.target.value) }));
              }}
              className="telemetry-slider"
            />
          </label>
        </div>
      </div>

      {/* Metrics */}
      <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[var(--border-hairline)] pt-4">
        <div>
          <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
            {uiCopy.lab.pid.metrics.overshoot[locale]}
          </div>
          <div className="mt-0.5 font-mono-tech text-sm font-semibold text-[var(--ink-primary)]" data-testid="pid-overshoot">
            {sim.overshootPct.toFixed(1)}%
          </div>
        </div>
        <div>
          <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
            {uiCopy.lab.pid.metrics.settling[locale]}
          </div>
          <div className="mt-0.5 font-mono-tech text-sm font-semibold text-[var(--ink-primary)]" data-testid="pid-settling">
            {sim.settlingTimeSec !== null ? `${sim.settlingTimeSec.toFixed(2)}s` : ">10.0s"}
          </div>
        </div>
        <div>
          <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
            {uiCopy.lab.pid.metrics.sse[locale]}
          </div>
          <div className="mt-0.5 font-mono-tech text-sm font-semibold text-[var(--ink-primary)]" data-testid="pid-sse">
            {sim.steadyStateError.toFixed(3)}
          </div>
        </div>
      </div>
    </article>
  );
}
