"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Bus,
  Check,
  Clock,
  Coffee,
  ExternalLink,
  Headphones,
  Moon,
  RotateCcw,
} from "lucide-react";
import type {
  DayImmersionItem,
  ErasmusDayPlan,
  ImmersionCefrLevel,
  ImmersionContext,
} from "@/data/erasmus";
import type { DayProgressRecord } from "@/lib/erasmus/engine";

export function getImmersionResourceKey(itemId: string): string {
  return `immersion:${itemId}`;
}

export const IMMERSION_CONTEXT_META: Record<
  ImmersionContext,
  {
    labelTr: string;
    shortLabelTr: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  sleep: {
    labelTr: "Uyku Öncesi",
    shortLabelTr: "Uyku",
    icon: Moon,
  },
  commute: {
    labelTr: "Otobüs / Yol",
    shortLabelTr: "Yol",
    icon: Bus,
  },
  anytime: {
    labelTr: "Boş Vakit",
    shortLabelTr: "Boş Vakit",
    icon: Coffee,
  },
};

const CEFR_STYLE: Record<string, { color: string; bg: string }> = {
  A1: { color: "var(--erasmus-lvl1)", bg: "var(--erasmus-lvl1-soft)" },
  A2: { color: "var(--erasmus-lvl2)", bg: "var(--erasmus-lvl2-soft)" },
  B1: { color: "var(--erasmus-lvl3)", bg: "var(--erasmus-lvl3-soft)" },
  "B1+": { color: "var(--erasmus-lvl4)", bg: "var(--erasmus-lvl4-soft)" },
  B2: { color: "var(--erasmus-lvl4)", bg: "var(--erasmus-lvl4-soft)" },
};

function getCefrStyle(level: ImmersionCefrLevel): { color: string; bg: string } {
  return (
    CEFR_STYLE[level] ?? {
      color: "var(--ink-primary)",
      bg: "var(--bg-surface)",
    }
  );
}

interface ImmersionItemCardProps {
  item: DayImmersionItem;
  listened: boolean;
  onToggleListened: () => void;
  compact?: boolean;
}

export function ImmersionItemCard({
  item,
  listened,
  onToggleListened,
  compact = false,
}: ImmersionItemCardProps) {
  const ctxMeta = IMMERSION_CONTEXT_META[item.context] ?? IMMERSION_CONTEXT_META.anytime;
  const CtxIcon = ctxMeta.icon;
  const cefrStyle = getCefrStyle(item.cefrLevel);

  return (
    <article
      data-testid={`immersion-item-${item.id}`}
      className="rounded-[2px] border bg-[var(--bg-elevated)] p-3.5 transition-colors sm:p-4"
      style={{
        borderColor: listened ? "var(--status-live)" : "var(--border-hairline)",
        backgroundColor: listened ? "var(--erasmus-live-soft)" : "var(--bg-elevated)",
      }}
    >
      {/* Üst Rozet Satırı: Kullanım Bağlamı · CEFR · Format · Süre · Kanal */}
      <div className="flex flex-wrap items-center gap-1.5 font-mono-tech text-[11px]">
        <span
          className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-medium text-[var(--ink-primary)]"
          data-testid={`immersion-context-${item.id}`}
        >
          <CtxIcon className="h-3 w-3 text-[var(--erasmus-accent)]" aria-hidden="true" />
          <span>{ctxMeta.labelTr}</span>
        </span>

        <span
          className="rounded-[2px] border px-1.5 py-0.5 font-semibold tabular-nums"
          style={{
            borderColor: cefrStyle.color,
            backgroundColor: cefrStyle.bg,
            color: cefrStyle.color,
          }}
        >
          {item.cefrLevel}
        </span>

        <span className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[var(--ink-muted)]">
          {item.format}
        </span>

        <span className="inline-flex items-center gap-1 text-[var(--ink-muted)] tabular-nums">
          <Clock className="h-3 w-3" aria-hidden="true" />
          <span>{item.durationMin} dk</span>
        </span>

        <span className="text-[var(--ink-muted)]" aria-hidden="true">
          ·
        </span>

        <span className="truncate text-[var(--ink-muted)]">{item.channel}</span>
      </div>

      {/* Başlık */}
      <h3
        className={`font-display mt-2 font-medium leading-snug ${
          compact ? "text-sm" : "text-sm sm:text-base"
        } ${listened ? "text-[var(--ink-muted)] line-through" : "text-[var(--ink-primary)]"}`}
      >
        {item.title}
      </h3>

      {/* Neden Bugün + Nasıl Dinlemeli */}
      <div className="mt-2.5 space-y-2 text-xs leading-relaxed">
        <p className="text-[var(--ink-primary)]">
          <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Neden bugün?{" "}
          </span>
          <span>{item.whyTodayTr}</span>
        </p>

        <div className="rounded-[2px] border-l-2 border-[var(--erasmus-accent)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[var(--ink-muted)]">
          <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[var(--erasmus-accent)]">
            Nasıl dinlemeli?{" "}
          </span>
          <span className="text-[var(--ink-primary)]">{item.listenTipTr}</span>
        </div>
      </div>

      {/* Aksiyon Satırı: Tek Tık YouTube + Dinledim Toggle */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          data-testid={`immersion-open-${item.id}`}
          className="erasmus-btn-primary inline-flex min-h-[38px] items-center gap-1.5 px-3.5 font-mono-tech text-xs font-medium"
        >
          <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
          <span>YouTube&apos;da Aç</span>
          <ExternalLink className="h-3 w-3 opacity-85" aria-hidden="true" />
        </a>

        <button
          type="button"
          onClick={onToggleListened}
          aria-pressed={listened}
          data-testid={`immersion-toggle-${item.id}`}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border px-3 font-mono-tech text-xs font-medium transition-colors"
          style={{
            borderColor: listened ? "var(--status-live)" : "var(--border-strong)",
            backgroundColor: listened ? "var(--erasmus-live-soft)" : "var(--bg-surface)",
            color: listened ? "var(--status-live)" : "var(--ink-primary)",
          }}
        >
          <Check
            className={`h-3.5 w-3.5 ${listened ? "opacity-100" : "opacity-45"}`}
            aria-hidden="true"
          />
          <span>{listened ? "Dinlendi" : "Dinledim"}</span>
        </button>
      </div>
    </article>
  );
}

interface ImmersionShelfViewProps {
  days: ErasmusDayPlan[];
  dayProgressMap: Record<number, DayProgressRecord>;
  todayDayNumber: number;
  selectedDayNumber: number;
  onToggleImmersionTick: (dayNumber: number, itemId: string) => void;
  onOpenDayInToday: (dayNumber: number) => void;
}

type ContextFilter = "all" | ImmersionContext;
type LevelFilter = "all" | "A1" | "A2" | "B1" | "B1+";

interface FlattenedImmersionRow {
  dayPlan: ErasmusDayPlan;
  item: DayImmersionItem;
  listened: boolean;
}

export function ImmersionShelfView({
  days,
  dayProgressMap,
  todayDayNumber,
  selectedDayNumber,
  onToggleImmersionTick,
  onOpenDayInToday,
}: ImmersionShelfViewProps) {
  const [contextFilter, setContextFilter] = useState<ContextFilter>("all");
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("all");
  const [onlyUnlistened, setOnlyUnlistened] = useState<boolean>(false);

  const allRows = useMemo<FlattenedImmersionRow[]>(() => {
    const rows: FlattenedImmersionRow[] = [];
    for (const dayPlan of days) {
      const items = dayPlan.immersionVideos ?? [];
      const ticks = dayProgressMap[dayPlan.day]?.resourceTicks ?? {};
      for (const item of items) {
        rows.push({
          dayPlan,
          item,
          listened: Boolean(ticks[getImmersionResourceKey(item.id)]),
        });
      }
    }
    return rows;
  }, [days, dayProgressMap]);

  const totalCount = allRows.length;
  const listenedCount = useMemo(
    () => allRows.filter((r) => r.listened).length,
    [allRows],
  );
  const progressPct = totalCount > 0 ? Math.round((listenedCount / totalCount) * 100) : 0;

  const contextCounts = useMemo(() => {
    const counts: Record<ImmersionContext, number> = {
      sleep: 0,
      commute: 0,
      anytime: 0,
    };
    for (const row of allRows) {
      if (row.item.context in counts) {
        counts[row.item.context] += 1;
      }
    }
    return counts;
  }, [allRows]);

  const filteredRows = useMemo(() => {
    return allRows.filter((row) => {
      if (contextFilter !== "all" && row.item.context !== contextFilter) return false;
      if (levelFilter !== "all" && row.item.cefrLevel !== levelFilter) return false;
      if (onlyUnlistened && row.listened) return false;
      return true;
    });
  }, [allRows, contextFilter, levelFilter, onlyUnlistened]);

  const hasActiveFilter =
    contextFilter !== "all" || levelFilter !== "all" || onlyUnlistened;

  const resetFilters = () => {
    setContextFilter("all");
    setLevelFilter("all");
    setOnlyUnlistened(false);
  };

  const scrollToDay = (dayNumber: number) => {
    const el = document.getElementById(`immersion-day-${dayNumber}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const CONTEXT_TABS: { id: ContextFilter; label: string; count: number }[] = [
    { id: "all", label: "Tümü", count: totalCount },
    { id: "sleep", label: "Uyku Öncesi", count: contextCounts.sleep },
    { id: "commute", label: "Otobüs / Yol", count: contextCounts.commute },
    { id: "anytime", label: "Boş Vakit", count: contextCounts.anytime },
  ];

  const LEVEL_OPTIONS: LevelFilter[] = ["all", "A1", "A2", "B1", "B1+"];

  return (
    <div className="space-y-4" data-testid="immersion-shelf-view">
      {/* Üst Özet & Sayaç */}
      <section className="space-y-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--erasmus-accent)]">
              <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Gece &amp; Yolculuk · 42 Günlük Pasif Maruz Kalma</span>
            </div>
            <div className="font-display mt-1 flex flex-wrap items-baseline gap-2 text-lg font-medium text-[var(--ink-primary)] tabular-nums">
              <span data-testid="immersion-progress-counter">
                {listenedCount} / {totalCount} Dinlendi
              </span>
              <span className="font-mono-tech text-xs text-[var(--erasmus-accent)]">
                %{progressPct}
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Ders veya gramer anlatımı yok. Otobüste, yürürken ya da uyumadan önce sadece İngilizce sesine maruz kalmak için seçilmiş 42 kayıt.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (hasActiveFilter) resetFilters();
              window.setTimeout(() => scrollToDay(todayDayNumber), 40);
            }}
            className="rounded-[2px] border border-[var(--erasmus-accent)] bg-[var(--erasmus-accent-soft)] px-2.5 py-1.5 font-mono-tech text-[11px] font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
          >
            Bugün · Gün {String(todayDayNumber).padStart(2, "0")}
          </button>
        </div>

        {/* Keskin 2px İlerleme Şeridi */}
        <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-[var(--bg-elevated)]">
          <div
            className="erasmus-bar-fill h-full bg-[var(--erasmus-accent)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Filtre Çubuğu: Bağlam + CEFR Seviye + Sadece Dinlenmeyenler */}
      <section className="space-y-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 sm:p-4">
        {/* Bağlam Filtresi */}
        <div
          role="group"
          aria-label="Dinleme bağlamı filtresi"
          className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
        >
          {CONTEXT_TABS.map((tab) => {
            const active = contextFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setContextFilter(tab.id)}
                data-testid={`immersion-filter-ctx-${tab.id}`}
                aria-pressed={active}
                className="flex min-h-[38px] items-center justify-between gap-2 rounded-[2px] border px-2.5 py-1.5 font-mono-tech text-xs transition-colors"
                style={{
                  borderColor: active
                    ? "var(--erasmus-accent)"
                    : "var(--border-hairline)",
                  backgroundColor: active
                    ? "var(--erasmus-accent-soft)"
                    : "var(--bg-elevated)",
                  color: active ? "var(--ink-primary)" : "var(--ink-muted)",
                }}
              >
                <span className="truncate font-medium">{tab.label}</span>
                <span className="tabular-nums text-[10px] opacity-80">{tab.count}</span>
              </button>
            );
          })}
        </div>

        {/* Alt Satır: CEFR Seviye + Dinlenmeyenler */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-2.5">
          <div
            role="group"
            aria-label="CEFR seviye filtresi"
            className="flex flex-wrap items-center gap-1.5"
          >
            <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              Seviye:
            </span>
            {LEVEL_OPTIONS.map((lvl) => {
              const active = levelFilter === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  data-testid={`immersion-filter-lvl-${lvl}`}
                  aria-pressed={active}
                  className="min-h-[32px] rounded-[2px] border px-2 py-1 font-mono-tech text-[11px] font-medium transition-colors"
                  style={{
                    borderColor: active
                      ? "var(--erasmus-accent)"
                      : "var(--border-hairline)",
                    backgroundColor: active
                      ? "var(--erasmus-accent-soft)"
                      : "var(--bg-elevated)",
                    color: active ? "var(--ink-primary)" : "var(--ink-muted)",
                  }}
                >
                  {lvl === "all" ? "Tümü" : lvl}
                </button>
              );
            })}
          </div>

          <label className="inline-flex min-h-[32px] cursor-pointer items-center gap-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--ink-primary)]">
            <input
              type="checkbox"
              checked={onlyUnlistened}
              onChange={(e) => setOnlyUnlistened(e.target.checked)}
              data-testid="immersion-filter-unlistened"
              className="h-3.5 w-3.5 accent-[var(--erasmus-accent)]"
            />
            <span>Sadece Dinlenmeyenler</span>
          </label>
        </div>
      </section>

      {/* Sonuç Bilgisi */}
      {hasActiveFilter && (
        <div className="flex items-center justify-between gap-2 px-0.5 font-mono-tech text-xs text-[var(--ink-muted)]">
          <span className="tabular-nums">
            <strong className="text-[var(--ink-primary)]">{filteredRows.length}</strong> /{" "}
            {totalCount} kayıt gösteriliyor
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-[var(--erasmus-accent)] hover:underline"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Filtreleri Sıfırla</span>
          </button>
        </div>
      )}

      {/* Liste */}
      {filteredRows.length === 0 ? (
        <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-center">
          <p className="text-sm font-medium text-[var(--ink-primary)]">
            {totalCount === 0
              ? "Pasif maruz kalma listesi yükleniyor."
              : "Bu filtrelere uyan kayıt bulunamadı."}
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="erasmus-btn-secondary mt-3 inline-flex min-h-[36px] items-center gap-1.5 px-3 font-mono-tech text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tüm 42 Günü Göster</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredRows.map(({ dayPlan, item, listened }) => {
            const isToday = dayPlan.day === todayDayNumber;
            const isSelected = dayPlan.day === selectedDayNumber;

            return (
              <section
                key={item.id}
                id={`immersion-day-${dayPlan.day}`}
                className="rounded-[2px] border bg-[var(--bg-surface)] p-3 sm:p-3.5"
                style={{
                  borderColor: isToday
                    ? "var(--erasmus-accent)"
                    : "var(--border-hairline)",
                  borderLeftWidth: isToday ? "3px" : "1px",
                }}
              >
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5 font-mono-tech text-[11px]">
                    <span className="font-semibold text-[var(--erasmus-accent)] tabular-nums">
                      GÜN {String(dayPlan.day).padStart(2, "0")}
                    </span>
                    <span className="text-[var(--ink-muted)]">·</span>
                    <span className="text-[var(--ink-muted)]">{dayPlan.dateLabel}</span>
                    {isToday && (
                      <span className="rounded-[2px] bg-[var(--erasmus-accent)] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
                        Bugün
                      </span>
                    )}
                    {!isToday && isSelected && (
                      <span className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[var(--ink-muted)]">
                        Seçili Gün
                      </span>
                    )}
                    <span className="text-[var(--ink-muted)]">·</span>
                    <span className="truncate font-sans text-xs font-medium text-[var(--ink-primary)]">
                      {dayPlan.title}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenDayInToday(dayPlan.day)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2 py-1 font-mono-tech text-[10px] text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                  >
                    <span>Günü Aç</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>

                <ImmersionItemCard
                  item={item}
                  listened={listened}
                  onToggleListened={() => onToggleImmersionTick(dayPlan.day, item.id)}
                  compact
                />
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
