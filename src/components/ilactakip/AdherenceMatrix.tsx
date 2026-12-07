"use client";

import React from "react";
import type { AdherenceDay } from "@/lib/ilactakip/schedule";

interface AdherenceMatrixProps {
  days: AdherenceDay[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

export function AdherenceMatrix({
  days,
  selectedDate,
  onSelectDate,
}: AdherenceMatrixProps) {
  return (
    <section
      aria-label="14 günlük uyum matrisi"
      data-testid="adherence-matrix"
      className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-muted)]">
          Son 14 Gün · Uyum Matrisi
        </h2>
        <div className="flex items-center gap-3 font-mono-tech text-[11px] text-[var(--ink-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
              aria-hidden="true"
            />
            0%
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-[2px] bg-[var(--accent-soft)] border border-[var(--accent-primary)]"
              aria-hidden="true"
            />
            Kısmi
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-[2px] bg-[var(--status-live)]"
              aria-hidden="true"
            />
            Tam
          </span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-14">
        {days.map((day) => {
          const isSelected = day.date === selectedDate;
          const isComplete = day.total > 0 && day.taken === day.total;
          const isPartial = day.total > 0 && day.taken > 0 && day.taken < day.total;

          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelectDate(day.date)}
              data-testid={`adherence-day-${day.date}`}
              title={`${day.shortLabel}: ${day.taken}/${day.total} (%${day.percent})`}
              aria-label={`${day.shortLabel}, ${day.taken} / ${day.total} alındı`}
              aria-pressed={isSelected}
              className="flex min-h-[48px] flex-col items-center justify-between rounded-[2px] border px-1 py-1.5"
              style={{
                borderColor: isSelected
                  ? "var(--accent-primary)"
                  : "var(--border-hairline)",
                backgroundColor: isSelected
                  ? "var(--bg-elevated)"
                  : "var(--bg-canvas)",
              }}
            >
              <span
                className="font-mono-tech text-[11px] leading-none"
                style={{
                  color: day.isToday
                    ? "var(--accent-primary)"
                    : "var(--ink-muted)",
                  fontWeight: day.isToday || isSelected ? 600 : 400,
                }}
              >
                {day.dayNum}
              </span>

              <div
                className="mt-1.5 h-2.5 w-full rounded-[2px]"
                style={{
                  backgroundColor: isComplete
                    ? "var(--status-live)"
                    : isPartial
                      ? "var(--accent-primary)"
                      : "var(--bg-surface)",
                  opacity: isPartial ? 0.55 : 1,
                }}
              />

              <span className="mt-1 font-mono-tech text-[10px] leading-none text-[var(--ink-muted)] tabular-nums">
                {day.total > 0 ? `${day.taken}/${day.total}` : "—"}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
