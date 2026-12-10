"use client";

import React, { useMemo, useState } from "react";
import { Check, Lock, RotateCcw, Target } from "lucide-react";
import type { ErasmusQuestion, ErasmusSection } from "@/data/erasmus/types";
import { ERASMUS_SECTION_META } from "@/data/erasmus";
import {
  isMistakeDue,
  type MistakeEntry,
  type WeakSectionStat,
} from "@/lib/erasmus/engine";
import { formatRemainingLock } from "./studioShared";

interface AutopsyPanelProps {
  questionsById: Map<string, ErasmusQuestion>;
  activeMistakes: MistakeEntry[];
  dueMistakes: MistakeEntry[];
  lockedMistakes: MistakeEntry[];
  resolvedMistakeCount: number;
  weakSections: WeakSectionStat[];
  onStartAutopsy: (entries: MistakeEntry[]) => void;
  onQuickSectionDrill: (section: ErasmusSection, count: number) => void;
}

export function AutopsyPanel({
  questionsById,
  activeMistakes,
  dueMistakes,
  lockedMistakes,
  resolvedMistakeCount,
  weakSections,
  onStartAutopsy,
  onQuickSectionDrill,
}: AutopsyPanelProps) {
  const [scope, setScope] = useState<"due" | "locked" | "all">("due");
  const [sectionFilter, setSectionFilter] = useState<string>("all");

  const availableSections = useMemo(() => {
    const set = new Set<string>();
    for (const m of activeMistakes) set.add(m.section);
    return Array.from(set);
  }, [activeMistakes]);

  const filterBySection = (list: MistakeEntry[]) =>
    sectionFilter === "all"
      ? list
      : list.filter((m) => m.section === sectionFilter);

  const visibleDue = useMemo(
    () => filterBySection(dueMistakes),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dueMistakes, sectionFilter],
  );
  const visibleLocked = useMemo(
    () => filterBySection(lockedMistakes),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lockedMistakes, sectionFilter],
  );

  const actionableList =
    scope === "due"
      ? visibleDue
      : scope === "locked"
        ? visibleLocked
        : [...visibleDue, ...visibleLocked];

  const renderMistakeRow = (m: MistakeEntry, locked: boolean) => {
    const q = questionsById.get(m.questionId);
    const lockLabel = locked ? formatRemainingLock(m.nextReviewAt) : null;
    return (
      <div
        key={m.questionId}
        className="flex items-center justify-between gap-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2.5"
        style={{ opacity: locked ? 0.8 : 1 }}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 font-mono-tech text-[11px]">
            <span className="font-medium text-[var(--erasmus-accent)]">
              {q?.sectionLabelTr ?? m.section}
            </span>
            {q?.topicLabelTr && (
              <>
                <span className="text-[var(--ink-muted)]">·</span>
                <span className="text-[var(--ink-muted)]">{q.topicLabelTr}</span>
              </>
            )}
            {lockLabel && (
              <span className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--erasmus-warn)] bg-[var(--erasmus-warn-soft)] px-1.5 py-0.5 text-[10px] text-[var(--erasmus-warn)]">
                <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                <span>{lockLabel}</span>
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-[var(--ink-primary)]">
            {q?.stem ?? m.questionId}
          </p>
        </div>

        <div
          className="flex shrink-0 items-center gap-1.5 font-mono-tech text-xs"
          title="Kapanması için 24 saat arayla 2 doğru gerekir"
        >
          {[0, 1].map((slot) => (
            <span
              key={slot}
              className="inline-block h-2.5 w-2.5 rounded-[1px] border"
              style={{
                borderColor:
                  slot < m.masteryStreak
                    ? "var(--status-live)"
                    : "var(--border-strong)",
                backgroundColor:
                  slot < m.masteryStreak ? "var(--status-live)" : "transparent",
              }}
            />
          ))}
          <span className="tabular-nums text-[var(--ink-muted)]">
            {m.masteryStreak}/2
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Zayıf Konu Radarı — Sade Özet Barı */}
      <section
        data-testid="studio-weak-radar"
        className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5"
      >
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
            <Target
              className="h-3.5 w-3.5 text-[var(--erasmus-accent)]"
              aria-hidden="true"
            />
            <span>En çok zorlandığın 3 konu</span>
          </div>
          <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
            Tek tıkla pratik yap
          </span>
        </div>

        {weakSections.length === 0 ? (
          <p className="text-xs text-[var(--ink-muted)]">
            Soru çözmeye başladığında en çok zorlandığın 3 bölüm burada
            listelenir.
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-3">
            {weakSections.map((ws) => {
              const meta = ERASMUS_SECTION_META[ws.section as ErasmusSection];
              const label = meta?.shortLabelTr ?? ws.section;
              return (
                <div
                  key={ws.section}
                  data-testid={`weak-section-${ws.section}`}
                  className="flex items-center justify-between gap-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium text-[var(--ink-primary)]">
                      {label}
                    </div>
                    <div className="font-mono-tech text-[11px] tabular-nums text-[var(--ink-muted)]">
                      <strong
                        className={
                          ws.accuracyPct < 50
                            ? "text-[var(--erasmus-danger)]"
                            : ws.accuracyPct < 70
                              ? "text-[var(--erasmus-warn)]"
                              : "text-[var(--status-live)]"
                        }
                      >
                        %{ws.accuracyPct}
                      </strong>{" "}
                      doğru ({ws.correct}/{ws.total})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onQuickSectionDrill(ws.section as ErasmusSection, 5)
                    }
                    data-testid={`weak-section-drill-${ws.section}`}
                    className="erasmus-btn-secondary min-h-[34px] shrink-0 px-2.5 font-mono-tech text-[11px] font-medium"
                  >
                    Pratik Yap
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Akıllı Tekrar Özet & Başlat */}
      <section className="space-y-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3 font-mono-tech text-xs tabular-nums">
              <span className="text-[var(--ink-primary)]">
                Bugün tekrar:{" "}
                <strong className="text-[var(--erasmus-accent)]">
                  {dueMistakes.length}
                </strong>
              </span>
              <span className="text-[var(--ink-muted)]">·</span>
              <span className="text-[var(--ink-muted)]">
                24s kilitli:{" "}
                <strong className="text-[var(--ink-primary)]">
                  {lockedMistakes.length}
                </strong>
              </span>
              <span className="text-[var(--ink-muted)]">·</span>
              <span className="text-[var(--ink-muted)]">
                Temizlenen:{" "}
                <strong className="text-[var(--status-live)]">
                  {resolvedMistakeCount}
                </strong>
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Yanlış veya boş sorular buraya gelir; 24 saat arayla 2 kez doğru
              çözdüğünde defterden kapanır.
            </p>
          </div>

          <button
            type="button"
            disabled={actionableList.length === 0}
            onClick={() => onStartAutopsy(actionableList)}
            data-testid="start-autopsy-btn"
            className="erasmus-btn-primary inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 px-5 font-mono-tech text-xs font-semibold uppercase tracking-wide disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tekrara Başla ({actionableList.length})</span>
          </button>
        </div>

        {/* Filtre Çubuğu */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setScope("due")}
              data-testid="autopsy-filter-due"
              className="min-h-[34px] rounded-[2px] border px-2.5 font-mono-tech text-[11px] transition-colors"
              style={{
                borderColor:
                  scope === "due"
                    ? "var(--erasmus-accent)"
                    : "var(--border-hairline)",
                backgroundColor:
                  scope === "due"
                    ? "var(--erasmus-accent-soft)"
                    : "var(--bg-elevated)",
                color:
                  scope === "due" ? "var(--ink-primary)" : "var(--ink-muted)",
              }}
            >
              Bugün Tekrarı Gelen ({dueMistakes.length})
            </button>
            <button
              type="button"
              onClick={() => setScope("locked")}
              data-testid="autopsy-filter-locked"
              className="min-h-[34px] rounded-[2px] border px-2.5 font-mono-tech text-[11px] transition-colors"
              style={{
                borderColor:
                  scope === "locked"
                    ? "var(--erasmus-accent)"
                    : "var(--border-hairline)",
                backgroundColor:
                  scope === "locked"
                    ? "var(--erasmus-accent-soft)"
                    : "var(--bg-elevated)",
                color:
                  scope === "locked"
                    ? "var(--ink-primary)"
                    : "var(--ink-muted)",
              }}
            >
              24s Kilitli ({lockedMistakes.length})
            </button>
            <button
              type="button"
              onClick={() => setScope("all")}
              data-testid="autopsy-filter-all"
              className="min-h-[34px] rounded-[2px] border px-2.5 font-mono-tech text-[11px] transition-colors"
              style={{
                borderColor:
                  scope === "all"
                    ? "var(--erasmus-accent)"
                    : "var(--border-hairline)",
                backgroundColor:
                  scope === "all"
                    ? "var(--erasmus-accent-soft)"
                    : "var(--bg-elevated)",
                color:
                  scope === "all" ? "var(--ink-primary)" : "var(--ink-muted)",
              }}
            >
              Tümü ({activeMistakes.length})
            </button>
          </div>

          {availableSections.length > 0 && (
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              aria-label="Otopsi bölüm filtresi"
              data-testid="autopsy-section-filter"
              className="min-h-[34px] rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 font-mono-tech text-[11px] text-[var(--ink-primary)]"
            >
              <option value="all">Tüm Bölümler</option>
              {availableSections.map((sec) => {
                const meta = ERASMUS_SECTION_META[sec as ErasmusSection];
                return (
                  <option key={sec} value={sec}>
                    {meta?.shortLabelTr ?? sec}
                  </option>
                );
              })}
            </select>
          )}
        </div>
      </section>

      {/* Bugün Tekrarı Gelenler vs 24s Kilitli Bekleyenler Listesi */}
      {activeMistakes.length === 0 ? (
        <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 text-center">
          <Check
            className="mx-auto h-6 w-6 text-[var(--status-live)]"
            aria-hidden="true"
          />
          <p className="mt-2 font-display text-sm font-medium text-[var(--ink-primary)]">
            Yanlış defterin tertemiz.
          </p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Pratik veya denemede yanlış ya da boş bıraktığın sorular otomatik
            olarak burada toplanır.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {(scope === "due" || scope === "all") && (
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                <span>Bugün Tekrarı Gelenler ({visibleDue.length})</span>
              </div>
              {visibleDue.length === 0 ? (
                <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-4 text-center text-xs text-[var(--ink-muted)]">
                  Şu an tekrarı gelen soru yok.
                  {visibleLocked.length > 0 &&
                    ` ${visibleLocked.length} soru 24 saatlik kilit süresinde bekliyor.`}
                </div>
              ) : (
                <div className="space-y-1.5">
                  {visibleDue.map((m) => renderMistakeRow(m, !isMistakeDue(m)))}
                </div>
              )}
            </div>
          )}

          {(scope === "locked" || (scope === "all" && visibleLocked.length > 0)) && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                <Lock className="h-3 w-3 text-[var(--erasmus-warn)]" aria-hidden="true" />
                <span>24 Saat Kilitli Bekleyenler ({visibleLocked.length})</span>
              </div>
              {visibleLocked.length === 0 ? (
                <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-4 text-center text-xs text-[var(--ink-muted)]">
                  24 saatlik kilit altında bekleyen soru yok.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {visibleLocked.map((m) => renderMistakeRow(m, true))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
