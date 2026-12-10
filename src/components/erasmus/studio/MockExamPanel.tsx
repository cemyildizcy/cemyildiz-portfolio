"use client";

import React, { useMemo } from "react";
import { Clock, FileText, History, Play } from "lucide-react";
import type { MockExamPreset, MockExamPresetId } from "@/data/erasmus/types";
import type { MockExamRecord } from "@/lib/erasmus/engine";

interface MockExamPanelProps {
  mockPresets: MockExamPreset[];
  mockHistory: MockExamRecord[];
  onStartMock: (presetId: MockExamPresetId) => void;
}

export function MockExamPanel({
  mockPresets,
  mockHistory,
  onStartMock,
}: MockExamPanelProps) {
  const latestByPreset = useMemo(() => {
    const map = new Map<string, MockExamRecord>();
    for (const rec of mockHistory) {
      map.set(rec.presetId, rec);
    }
    return map;
  }, [mockHistory]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {mockPresets.map((preset) => {
          const last = latestByPreset.get(preset.id);
          return (
            <article
              key={preset.id}
              className="flex flex-col justify-between rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 transition-colors hover:border-[var(--border-strong)]"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono-tech text-[11px] tabular-nums text-[var(--ink-muted)]">
                    <span className="inline-flex items-center gap-1 text-[var(--erasmus-accent)] font-semibold">
                      <FileText className="h-3 w-3" aria-hidden="true" />
                      {preset.questionCount} Soru
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {preset.durationMinutes} dk
                    </span>
                  </div>

                  {last && (
                    <span className="rounded-[2px] border border-[var(--status-live)] bg-[var(--erasmus-live-soft)] px-2 py-0.5 font-mono-tech text-[11px] font-semibold tabular-nums text-[var(--status-live)]">
                      Son: {last.estimatedScore}p ({last.correctCount}/
                      {last.totalQuestions})
                    </span>
                  )}
                </div>

                <h3 className="font-display mt-2 text-base font-medium text-[var(--ink-primary)]">
                  {preset.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                  {preset.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onStartMock(preset.id)}
                data-testid={`start-mock-${preset.id}`}
                className="erasmus-btn-primary mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-wide"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{last ? "Sınavı Tekrar Başlat" : "Sınavı Başlat"}</span>
              </button>
            </article>
          );
        })}
      </div>

      {mockHistory.length > 0 && (
        <section className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <div className="mb-2.5 flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Son Deneme Sonuçların ({mockHistory.length})</span>
          </div>
          <div className="space-y-1.5">
            {[...mockHistory]
              .reverse()
              .slice(0, 5)
              .map((m) => (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-tech text-xs"
                >
                  <span className="font-medium text-[var(--ink-primary)]">
                    {m.presetTitle}
                  </span>
                  <span className="tabular-nums text-[var(--ink-muted)]">
                    {m.correctCount}/{m.totalQuestions} doğru ·{" "}
                    <strong className="text-[var(--status-live)]">
                      {m.estimatedScore}p
                    </strong>
                  </span>
                </div>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
