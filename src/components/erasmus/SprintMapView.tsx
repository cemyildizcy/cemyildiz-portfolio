"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, BookOpen, Check, Flame, Play, ShieldAlert, Zap } from "lucide-react";
import type { ErasmusDayPlan } from "@/data/erasmus/types";
import type { DayProgressRecord } from "@/lib/erasmus/engine";

interface SprintMapViewProps {
  days: ErasmusDayPlan[];
  dayProgressMap: Record<number, DayProgressRecord>;
  todayDayNumber: number;
  selectedDayNumber: number;
  onOpenDayInToday: (dayNumber: number) => void;
}

export function SprintMapView({
  days,
  dayProgressMap,
  todayDayNumber,
  selectedDayNumber,
  onOpenDayInToday,
}: SprintMapViewProps) {
  const [inspectedDay, setInspectedDay] = useState<number>(selectedDayNumber);

  const phases = useMemo(() => {
    const map = new Map<number, { phase: number; title: string; items: ErasmusDayPlan[] }>();
    for (const d of days) {
      const existing = map.get(d.phase);
      if (existing) {
        existing.items.push(d);
      } else {
        map.set(d.phase, { phase: d.phase, title: d.phaseTitle, items: [d] });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.phase - b.phase);
  }, [days]);

  const completedTotal = days.filter((d) => Boolean(dayProgressMap[d.day]?.completedAt)).length;
  const activePlan = days.find((d) => d.day === inspectedDay) ?? days[0];
  const activeProgress = activePlan ? dayProgressMap[activePlan.day] : undefined;

  return (
    <div className="space-y-4">
      {/* Üst Özet + Gösterge */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div>
          <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            42 Günlük Mekanik Sprint Matrisi (8 Ara 2026 → 18 Oca 2027)
          </div>
          <div className="font-display mt-0.5 text-lg font-medium text-[var(--ink-primary)] tabular-nums">
            {completedTotal} / 42 Gün Damgalandı
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono-tech text-[11px] text-[var(--ink-muted)]">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-[1px] bg-[var(--status-live)]" />
            ✓ Tamamlandı
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-[1px] bg-[var(--erasmus-warn)]" />
            ⚡ 10 dk / F Final
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-[1px] border border-[var(--erasmus-accent)]" />
            Bugün
          </span>
        </div>
      </div>

      {/* 6 Faz × 7 Gün Izgara */}
      <div className="space-y-3">
        {phases.map((group) => (
          <section
            key={group.phase}
            className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5"
          >
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <h2 className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
                Faz {group.phase} · {group.title}
              </h2>
              <span className="font-mono-tech text-[11px] text-[var(--ink-muted)] tabular-nums">
                {group.items.filter((d) => dayProgressMap[d.day]?.completedAt).length}/
                {group.items.length}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {group.items.map((d) => {
                const prog = dayProgressMap[d.day];
                const isDone = Boolean(prog?.completedAt);
                const isRescue = isDone && prog?.mode === "rescue";
                const isToday = d.day === todayDayNumber;
                const isInspected = d.day === inspectedDay;
                const isMock = d.mode === "mock" || Boolean(d.mockPresetId);
                const stepsDoneCount = prog
                  ? [
                      prog.steps.warmup,
                      prog.steps.study,
                      prog.steps.tactic,
                      prog.steps.drill,
                    ].filter(Boolean).length
                  : 0;

                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => setInspectedDay(d.day)}
                    data-testid={`sprint-day-${d.day}`}
                    className="relative flex min-h-[60px] flex-col justify-between rounded-[2px] border p-2 text-left transition-colors"
                    style={{
                      borderColor: isInspected
                        ? "var(--erasmus-accent)"
                        : isToday
                          ? "var(--border-strong)"
                          : isDone
                            ? isRescue
                              ? "var(--erasmus-warn)"
                              : "var(--status-live)"
                            : "var(--border-hairline)",
                      borderTopWidth: d.isFinalMaintenance ? "3px" : "1px",
                      borderTopColor: d.isFinalMaintenance
                        ? "var(--erasmus-warn)"
                        : undefined,
                      backgroundColor: isDone
                        ? isRescue
                          ? "var(--erasmus-warn-soft)"
                          : "var(--erasmus-live-soft)"
                        : isInspected
                          ? "var(--erasmus-accent-soft)"
                          : "var(--bg-elevated)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-1 font-mono-tech text-[11px]">
                      <span className="font-semibold text-[var(--ink-primary)] tabular-nums">
                        {String(d.day).padStart(2, "0")}
                      </span>
                      {isDone ? (
                        isRescue ? (
                          <Zap className="h-3 w-3 text-[var(--erasmus-warn)]" aria-hidden="true" />
                        ) : (
                          <Check className="h-3 w-3 text-[var(--status-live)]" aria-hidden="true" />
                        )
                      ) : isMock ? (
                        <Flame className="h-3 w-3 text-[var(--erasmus-accent)]" aria-hidden="true" />
                      ) : d.isFinalMaintenance ? (
                        <span className="text-[10px] font-bold text-[var(--erasmus-warn)]">F</span>
                      ) : null}
                    </div>

                    <div className="truncate font-mono-tech text-[10px] text-[var(--ink-muted)]">
                      {isToday && !isDone ? `${stepsDoneCount}/4` : d.dateLabel.split(" ").slice(0, 2).join(" ")}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Seçili Gün Detay Paneli */}
      {activePlan && (
        <section
          data-testid="sprint-day-detail"
          className="erasmus-step-enter rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                <span className="text-[var(--erasmus-accent)]">
                  GÜN {String(activePlan.day).padStart(2, "0")}
                </span>
                <span>·</span>
                <span>{activePlan.dateLabel}</span>
                <span>·</span>
                <span>~{activePlan.estimatedMinutes} dk</span>
                {activePlan.isFinalMaintenance && (
                  <span className="inline-flex items-center gap-1 rounded-[2px] bg-[var(--erasmus-warn-soft)] px-1.5 py-0.5 text-[var(--erasmus-warn)]">
                    <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                    Final Bakım
                  </span>
                )}
              </div>
              <h3 className="font-display mt-1 text-base font-medium text-[var(--ink-primary)]">
                {activePlan.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => onOpenDayInToday(activePlan.day)}
              data-testid="open-selected-day-btn"
              className="erasmus-btn-primary inline-flex min-h-[40px] items-center gap-1.5 px-4 font-mono-tech text-xs font-medium"
            >
              <span>Bu Günü Çalış</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <div className="font-mono-tech text-[11px] uppercase text-[var(--ink-muted)]">
                Video & Kaynaklar
              </div>
              {activePlan.videos.map((v, idx) => (
                <div key={idx} className="flex items-center gap-1.5 text-xs text-[var(--ink-primary)]">
                  <Play className="h-3 w-3 shrink-0 text-[var(--erasmus-accent)]" aria-hidden="true" />
                  <span className="truncate">
                    {v.title} ({v.durationMin} dk)
                  </span>
                </div>
              ))}
              {activePlan.bookTasks.map((b, idx) => (
                <div key={idx} className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                  <BookOpen className="h-3 w-3 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                  <span className="truncate">
                    {b.bookTitle}: {b.range}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <div className="font-mono-tech text-[11px] uppercase text-[var(--ink-muted)]">
                Günün Taktiği & Drill
              </div>
              <p className="text-xs font-medium text-[var(--ink-primary)]">
                {activePlan.dailyTacticTitle}
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
                {activePlan.drillLabel} · Durum:{" "}
                <strong className="text-[var(--ink-primary)]">
                  {activeProgress?.completedAt ? "Tamamlandı" : "Açık"}
                </strong>
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
