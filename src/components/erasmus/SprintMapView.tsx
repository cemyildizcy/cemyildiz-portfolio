"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  FileCheck2,
  Flame,
  Headphones,
  Play,
  ShieldAlert,
  Zap,
} from "lucide-react";
import type { ErasmusDayPlan } from "@/data/erasmus/types";
import type { DayProgressRecord } from "@/lib/erasmus/engine";
import { getImmersionResourceKey } from "@/components/erasmus/ImmersionShelfView";

interface SprintMapViewProps {
  days: ErasmusDayPlan[];
  dayProgressMap: Record<number, DayProgressRecord>;
  todayDayNumber: number;
  selectedDayNumber: number;
  onOpenDayInToday: (dayNumber: number) => void;
}

interface WeekGroup {
  week: number;
  phaseTitle: string;
  items: ErasmusDayPlan[];
  completedCount: number;
  containsToday: boolean;
  startDay: number;
  endDay: number;
}

export function SprintMapView({
  days,
  dayProgressMap,
  todayDayNumber,
  selectedDayNumber,
  onOpenDayInToday,
}: SprintMapViewProps) {
  const weeks = useMemo<WeekGroup[]>(() => {
    const map = new Map<number, { title: string; items: ErasmusDayPlan[] }>();
    for (const d of days) {
      const weekNum = Math.min(6, Math.max(1, d.phase || Math.ceil(d.day / 7)));
      const existing = map.get(weekNum);
      if (existing) {
        existing.items.push(d);
      } else {
        map.set(weekNum, { title: d.phaseTitle, items: [d] });
      }
    }

    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([week, data]) => {
        const sorted = data.items.slice().sort((a, b) => a.day - b.day);
        const completedCount = sorted.filter((d) => Boolean(dayProgressMap[d.day]?.completedAt)).length;
        return {
          week,
          phaseTitle: data.title,
          items: sorted,
          completedCount,
          containsToday: sorted.some((d) => d.day === todayDayNumber),
          startDay: sorted[0]?.day ?? (week - 1) * 7 + 1,
          endDay: sorted[sorted.length - 1]?.day ?? week * 7,
        };
      });
  }, [days, dayProgressMap, todayDayNumber]);

  const initialWeek = useMemo(() => {
    const match = weeks.find((w) => w.items.some((d) => d.day === selectedDayNumber));
    return match?.week ?? 1;
  }, [weeks, selectedDayNumber]);

  const [activeWeek, setActiveWeek] = useState<number>(initialWeek);
  const [showAllWeeks, setShowAllWeeks] = useState<boolean>(false);
  const [inspectedDay, setInspectedDay] = useState<number>(selectedDayNumber);

  const completedTotal = useMemo(
    () => days.filter((d) => Boolean(dayProgressMap[d.day]?.completedAt)).length,
    [days, dayProgressMap],
  );
  const progressPct = days.length > 0 ? Math.round((completedTotal / days.length) * 100) : 0;

  const visibleWeeks = useMemo(
    () => (showAllWeeks ? weeks : weeks.filter((w) => w.week === activeWeek)),
    [showAllWeeks, weeks, activeWeek],
  );

  const activePlan = days.find((d) => d.day === inspectedDay) ?? days[0];
  const activeProgress = activePlan ? dayProgressMap[activePlan.day] : undefined;

  const jumpToToday = () => {
    const todayWeek = weeks.find((w) => w.containsToday)?.week ?? 1;
    setActiveWeek(todayWeek);
    setShowAllWeeks(false);
    setInspectedDay(todayDayNumber);
  };

  return (
    <div className="space-y-4">
      {/* Üst Özet + İlerleme Çubuğu */}
      <div className="space-y-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              42 Günlük Sprint Haritası · 6 Haftalık Faz
            </div>
            <div className="font-display mt-0.5 flex items-baseline gap-2 text-lg font-medium text-[var(--ink-primary)] tabular-nums">
              <span>
                {completedTotal} / {days.length} Gün Tamamlandı
              </span>
              <span className="font-mono-tech text-xs text-[var(--erasmus-accent)]">
                %{progressPct}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={jumpToToday}
              className="rounded-[2px] border border-[var(--erasmus-accent)] bg-[var(--erasmus-accent-soft)] px-2.5 py-1.5 font-mono-tech text-[11px] font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
            >
              Bugün · Gün {String(todayDayNumber).padStart(2, "0")}
            </button>

            <button
              type="button"
              onClick={() => setShowAllWeeks((prev) => !prev)}
              className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-mono-tech text-[11px] text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              {showAllWeeks ? "Tek Hafta Görünümü" : "Tüm 6 Hafta"}
            </button>
          </div>
        </div>

        {/* Keskin 2px İlerleme Şeridi */}
        <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-[var(--bg-elevated)]">
          <div
            className="h-full bg-[var(--erasmus-accent)] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Minimal Gösterge */}
        <div className="flex flex-wrap items-center gap-4 font-mono-tech text-[11px] text-[var(--ink-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-[1px] bg-[var(--status-live)]" />
            Tamamlandı
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-[1px] bg-[var(--erasmus-warn)]" />
            10 dk Kurtarma / Final
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-[1px] bg-[var(--erasmus-accent)]" />
            Bugünün Günü
          </span>
        </div>
      </div>

      {/* 6 Haftalık Temiz Faz Sekme Şeridi */}
      <div
        role="tablist"
        aria-label="6 haftalık sprint fazları"
        className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6"
      >
        {weeks.map((w) => {
          const isSelected = !showAllWeeks && w.week === activeWeek;
          const allDone = w.items.length > 0 && w.completedCount === w.items.length;

          return (
            <button
              key={w.week}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setActiveWeek(w.week);
                setShowAllWeeks(false);
                if (!w.items.some((d) => d.day === inspectedDay)) {
                  const preferred = w.containsToday ? todayDayNumber : w.startDay;
                  setInspectedDay(preferred);
                }
              }}
              className="flex flex-col justify-between rounded-[2px] border p-2.5 text-left transition-colors"
              style={{
                borderColor: isSelected
                  ? "var(--erasmus-accent)"
                  : allDone
                    ? "var(--status-live)"
                    : "var(--border-hairline)",
                backgroundColor: isSelected
                  ? "var(--erasmus-accent-soft)"
                  : "var(--bg-elevated)",
              }}
            >
              <div className="flex items-center justify-between gap-1 font-mono-tech text-[11px]">
                <span
                  className="font-semibold"
                  style={{
                    color: isSelected ? "var(--erasmus-accent)" : "var(--ink-primary)",
                  }}
                >
                  Hafta {w.week}
                </span>
                <span className="flex items-center gap-1 tabular-nums text-[var(--ink-muted)]">
                  {w.containsToday && (
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--erasmus-accent)]"
                      title="Bugün bu haftada"
                    />
                  )}
                  {w.completedCount}/{w.items.length}
                </span>
              </div>

              <div className="mt-1 truncate text-[11px] text-[var(--ink-muted)]">
                {w.phaseTitle}
              </div>
              <div className="mt-1 font-mono-tech text-[10px] text-[var(--ink-muted)] tabular-nums">
                G{String(w.startDay).padStart(2, "0")}–G{String(w.endDay).padStart(2, "0")}
              </div>
            </button>
          );
        })}
      </div>

      {/* Seçili Hafta (veya Tüm 6 Hafta) Gün Kartları */}
      <div className="space-y-4">
        {visibleWeeks.map((group) => (
          <section
            key={group.week}
            className="space-y-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 sm:p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
              <div className="flex items-center gap-2">
                <span className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--erasmus-accent)]">
                  Hafta {group.week}
                </span>
                <span className="text-[var(--ink-muted)]">·</span>
                <h2 className="font-display text-sm font-medium text-[var(--ink-primary)]">
                  {group.phaseTitle}
                </h2>
              </div>
              <span className="font-mono-tech text-[11px] text-[var(--ink-muted)] tabular-nums">
                {group.completedCount} / {group.items.length} gün tamam
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((d) => {
                const prog = dayProgressMap[d.day];
                const isDone = Boolean(prog?.completedAt);
                const isRescue = isDone && prog?.mode === "rescue";
                const isToday = d.day === todayDayNumber;
                const isInspected = d.day === inspectedDay;
                const isMock = d.mode === "mock" || Boolean(d.mockPresetId);
                const videoCount = d.videos.length;
                const drillCount = d.drillQuestionIds.length;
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
                    className="group flex flex-col justify-between rounded-[2px] border p-3 text-left transition-colors"
                    style={{
                      borderColor: isInspected
                        ? "var(--erasmus-accent)"
                        : isToday
                          ? "var(--erasmus-accent)"
                          : isDone
                            ? isRescue
                              ? "var(--erasmus-warn)"
                              : "var(--status-live)"
                            : "var(--border-hairline)",
                      borderLeftWidth: isToday ? "3px" : "1px",
                      backgroundColor: isInspected
                        ? "var(--erasmus-accent-soft)"
                        : isDone
                          ? isRescue
                            ? "var(--erasmus-warn-soft)"
                            : "var(--erasmus-live-soft)"
                          : "var(--bg-elevated)",
                    }}
                  >
                    {/* Üst Satır: Gün No + Bugün Etiketi + Durum Tiki */}
                    <div className="flex w-full items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-mono-tech text-[11px]">
                        <span className="font-semibold text-[var(--ink-primary)] tabular-nums">
                          GÜN {String(d.day).padStart(2, "0")}
                        </span>
                        <span className="text-[var(--ink-muted)]">·</span>
                        <span className="text-[var(--ink-muted)]">
                          {d.dateLabel.split(" ").slice(0, 2).join(" ")}
                        </span>
                        {isToday && (
                          <span className="rounded-[2px] bg-[var(--erasmus-accent)] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
                            Bugün
                          </span>
                        )}
                      </div>

                      {isDone ? (
                        isRescue ? (
                          <span className="inline-flex items-center gap-0.5 rounded-[2px] bg-[var(--erasmus-warn-soft)] px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold text-[var(--erasmus-warn)]">
                            <Zap className="h-3 w-3" aria-hidden="true" />
                            10 dk
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 rounded-[2px] bg-[var(--erasmus-live-soft)] px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold text-[var(--status-live)]">
                            <Check className="h-3 w-3" aria-hidden="true" />
                            Tamam
                          </span>
                        )
                      ) : isMock ? (
                        <span className="inline-flex items-center gap-0.5 font-mono-tech text-[10px] font-semibold text-[var(--erasmus-accent)]">
                          <Flame className="h-3 w-3" aria-hidden="true" />
                          Deneme
                        </span>
                      ) : d.isFinalMaintenance ? (
                        <span className="font-mono-tech text-[10px] font-semibold text-[var(--erasmus-warn)]">
                          Final
                        </span>
                      ) : stepsDoneCount > 0 ? (
                        <span className="font-mono-tech text-[10px] text-[var(--erasmus-accent)] tabular-nums">
                          {stepsDoneCount}/4
                        </span>
                      ) : null}
                    </div>

                    {/* Orta Satır: Konu Başlığı */}
                    <h3 className="font-display mt-2 line-clamp-2 text-sm font-medium leading-snug text-[var(--ink-primary)]">
                      {d.title}
                    </h3>

                    {/* Alt Satır: Kritik Meta (Süre · Video · Test) */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--border-hairline)] pt-2 font-mono-tech text-[10px] text-[var(--ink-muted)] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        ~{d.estimatedMinutes} dk
                      </span>

                      <span className="inline-flex items-center gap-1">
                        <Play
                          className={`h-3 w-3 ${
                            videoCount > 0 ? "text-[var(--erasmus-accent)]" : "text-[var(--ink-muted)]"
                          }`}
                          aria-hidden="true"
                        />
                        {videoCount > 0 ? `${videoCount} Video` : "Videosuz"}
                      </span>

                      <span className="inline-flex items-center gap-1">
                        <FileCheck2 className="h-3 w-3" aria-hidden="true" />
                        {isMock ? "Tam Deneme" : `${drillCount} Soru`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Seçili Gün Detay & Çalışmaya Başla Paneli */}
      {activePlan && (
        <section
          data-testid="sprint-day-detail"
          className="erasmus-step-enter rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                <span className="font-semibold text-[var(--erasmus-accent)]">
                  GÜN {String(activePlan.day).padStart(2, "0")}
                </span>
                <span>·</span>
                <span>{activePlan.dateLabel}</span>
                <span>·</span>
                <span>~{activePlan.estimatedMinutes} dk</span>
                {activePlan.day === todayDayNumber && (
                  <span className="rounded-[2px] bg-[var(--erasmus-accent)] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    Bugün
                  </span>
                )}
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
                Video & Kitap Görevleri
              </div>
              {activePlan.videos.length === 0 && activePlan.bookTasks.length === 0 ? (
                <p className="text-xs text-[var(--ink-muted)]">
                  Ekstra video/kitap görevi yok — doğrudan deneme & taktik odağı.
                </p>
              ) : (
                <>
                  {activePlan.videos.map((v, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-1.5 text-xs text-[var(--ink-primary)]"
                    >
                      <Play
                        className="h-3 w-3 shrink-0 text-[var(--erasmus-accent)]"
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {v.title} ({v.durationMin} dk)
                      </span>
                    </div>
                  ))}
                  {activePlan.bookTasks.map((b, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]"
                    >
                      <BookOpen
                        className="h-3 w-3 shrink-0 text-[var(--ink-muted)]"
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {b.bookTitle}: {b.range}
                      </span>
                    </div>
                  ))}
                </>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="font-mono-tech text-[11px] uppercase text-[var(--ink-muted)]">
                Günün Taktiği & Test Durumu
              </div>
              <p className="text-xs font-medium text-[var(--ink-primary)]">
                {activePlan.dailyTacticTitle}
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
                {activePlan.drillLabel} · Durum:{" "}
                <strong className="text-[var(--ink-primary)]">
                  {activeProgress?.completedAt
                    ? activeProgress.mode === "rescue"
                      ? "Tamamlandı (10 dk Kurtarma)"
                      : "Tamamlandı"
                    : "Açık"}
                </strong>
              </p>

              {activePlan.immersionVideos && activePlan.immersionVideos.length > 0 && (
                <div className="border-t border-[var(--border-hairline)] pt-2">
                  <div className="font-mono-tech text-[10px] uppercase text-[var(--ink-muted)]">
                    Pasif Maruz Kalma
                  </div>
                  {activePlan.immersionVideos.map((imm) => {
                    const listened = Boolean(
                      activeProgress?.resourceTicks?.[getImmersionResourceKey(imm.id)],
                    );
                    return (
                      <div
                        key={imm.id}
                        className="mt-1 flex items-center gap-1.5 text-xs text-[var(--ink-primary)]"
                      >
                        <Headphones
                          className={`h-3 w-3 shrink-0 ${
                            listened ? "text-[var(--status-live)]" : "text-[var(--erasmus-accent)]"
                          }`}
                          aria-hidden="true"
                        />
                        <span className={`truncate ${listened ? "line-through text-[var(--ink-muted)]" : ""}`}>
                          {imm.title} ({imm.durationMin} dk · {imm.cefrLevel})
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
