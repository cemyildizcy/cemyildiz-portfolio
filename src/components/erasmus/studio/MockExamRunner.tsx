"use client";

import React from "react";
import { AlertTriangle, ArrowLeft, Check, Clock, Flag, X } from "lucide-react";
import type { ErasmusQuestion, MockExamPreset } from "@/data/erasmus/types";
import {
  type ChoiceKey,
  computePlacementScore,
  type ErasmusSettings,
  getCefrBand,
  type MistakeEntry,
  type MockExamRecord,
} from "@/lib/erasmus/engine";
import { QuestionCard } from "@/components/erasmus/QuestionCard";
import { CheckStampSvg } from "@/components/erasmus/CheckStampSvg";
import { formatTimer, SECTION_ORDER, toCardItem } from "./studioShared";

export type MockReviewFilter = "all" | "wrong" | "blank" | "correct";

export interface MockSessionState {
  preset: MockExamPreset;
  items: ErasmusQuestion[];
  index: number;
  answers: Record<string, ChoiceKey>;
  flagged: Record<string, boolean>;
  secondsLeft: number;
  showBlankWarning: boolean;
  showExitConfirm: boolean;
  result: MockExamRecord | null;
}

interface MockExamRunnerProps {
  session: MockSessionState;
  settings: ErasmusSettings;
  dueMistakes: MistakeEntry[];
  reviewFilter: MockReviewFilter;
  onChangeReviewFilter: (filter: MockReviewFilter) => void;
  onUpdateSession: React.Dispatch<React.SetStateAction<MockSessionState | null>>;
  onFinish: (force?: boolean) => void;
  onExit: () => void;
  onStartAutopsyDue: () => void;
}

export function MockExamRunner({
  session,
  settings,
  dueMistakes,
  reviewFilter,
  onChangeReviewFilter,
  onUpdateSession,
  onFinish,
  onExit,
  onStartAutopsyDue,
}: MockExamRunnerProps) {
  // --- COMPLETED RESULT & QUESTION-BY-QUESTION REVIEW ---
  if (session.result) {
    const r = session.result;
    const placement = computePlacementScore(
      r.estimatedScore,
      settings.gno4,
      settings.afadBonus,
    );
    const cefr = getCefrBand(r.estimatedScore);

    const reviewRows = session.items.map((q, idx) => {
      const sel = session.answers[q.id] ?? null;
      const status: "correct" | "wrong" | "blank" =
        sel === null ? "blank" : sel === q.answer ? "correct" : "wrong";
      return { q, idx, sel, status };
    });
    const reviewCounts = {
      all: reviewRows.length,
      correct: reviewRows.filter((row) => row.status === "correct").length,
      wrong: reviewRows.filter((row) => row.status === "wrong").length,
      blank: reviewRows.filter((row) => row.status === "blank").length,
    };
    const visibleReviewRows =
      reviewFilter === "all"
        ? reviewRows
        : reviewRows.filter((row) => row.status === reviewFilter);

    return (
      <div className="erasmus-step-enter space-y-4">
        <div className="rounded-[2px] border border-[var(--status-live)] bg-[var(--bg-elevated)] p-5">
          <div className="flex items-start gap-3">
            <CheckStampSvg size={28} />
            <div>
              <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--status-live)]">
                Deneme Tamamlandı · {r.presetTitle}
              </div>
              <h2 className="font-display mt-0.5 text-xl font-medium text-[var(--ink-primary)] tabular-nums">
                {r.correctCount} / {r.totalQuestions} Doğru · Tahmini Dil:{" "}
                {r.estimatedScore}p ({cefr})
              </h2>
              <p className="mt-1 font-mono-tech text-xs text-[var(--ink-muted)] tabular-nums">
                {settings.afadBonus ? "AFAD +10 ile " : ""}Yerleştirme:{" "}
                <strong className="text-[var(--ink-primary)]">
                  {placement.toFixed(2)}p
                </strong>{" "}
                · Yanlış:{" "}
                <strong className="text-[var(--erasmus-danger)]">
                  {reviewCounts.wrong}
                </strong>{" "}
                · Boş:{" "}
                <strong className="text-[var(--erasmus-warn)]">
                  {reviewCounts.blank}
                </strong>{" "}
                · Süre: {formatTimer(r.durationSeconds)}
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-2 border-t border-[var(--border-hairline)] pt-4 sm:grid-cols-2">
            {Object.entries(r.breakdown).map(([sec, stat]) => {
              const label =
                SECTION_ORDER.find((s) => s.id === sec)?.label ?? sec;
              const pct =
                stat.total > 0
                  ? Math.round((stat.correct / stat.total) * 100)
                  : 0;
              return (
                <div
                  key={sec}
                  className="flex items-center justify-between rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tech text-xs"
                >
                  <span className="text-[var(--ink-primary)]">{label}</span>
                  <span className="tabular-nums text-[var(--ink-muted)]">
                    <strong
                      className={
                        pct >= 65
                          ? "text-[var(--status-live)]"
                          : "text-[var(--erasmus-accent)]"
                      }
                    >
                      {stat.correct}/{stat.total}
                    </strong>{" "}
                    (%{pct})
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onExit}
              className="erasmus-btn-secondary inline-flex min-h-[42px] items-center gap-1.5 px-4 font-mono-tech text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Stüdyoya Dön</span>
            </button>
            {dueMistakes.length > 0 && (
              <button
                type="button"
                onClick={onStartAutopsyDue}
                className="erasmus-btn-primary inline-flex min-h-[42px] items-center gap-1.5 px-4 font-mono-tech text-xs"
              >
                <span>
                  Yanlış Otopsisine Geç ({dueMistakes.length} Soru)
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Soru-Soru İnceleme */}
        <section
          data-testid="mock-review-section"
          className="space-y-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
            <div>
              <h3 className="font-display text-base font-medium text-[var(--ink-primary)]">
                Soru-Soru Sınav İncelemesi
              </h3>
              <p className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
                Yanlış ve boş bıraktığın sorular otomatik olarak Yanlış
                Otopsisi&apos;ne eklendi.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: `Tümü (${reviewCounts.all})` },
                  { id: "wrong", label: `Yanlış (${reviewCounts.wrong})` },
                  { id: "blank", label: `Boş (${reviewCounts.blank})` },
                  { id: "correct", label: `Doğru (${reviewCounts.correct})` },
                ] as { id: MockReviewFilter; label: string }[]
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onChangeReviewFilter(f.id)}
                  data-testid={`mock-review-filter-${f.id}`}
                  className="min-h-[34px] rounded-[2px] border px-2.5 font-mono-tech text-[11px] transition-colors"
                  style={{
                    borderColor:
                      reviewFilter === f.id
                        ? "var(--erasmus-accent)"
                        : "var(--border-hairline)",
                    backgroundColor:
                      reviewFilter === f.id
                        ? "var(--erasmus-accent-soft)"
                        : "var(--bg-elevated)",
                    color:
                      reviewFilter === f.id
                        ? "var(--ink-primary)"
                        : "var(--ink-muted)",
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {visibleReviewRows.length === 0 ? (
            <p className="py-4 text-center font-mono-tech text-xs text-[var(--ink-muted)]">
              Bu filtrede soru yok.
            </p>
          ) : (
            <div className="space-y-3">
              {visibleReviewRows.map(({ q, idx, sel, status }) => (
                <article
                  key={q.id}
                  data-testid={`mock-review-item-${idx + 1}`}
                  className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3.5"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-semibold text-[var(--ink-primary)]">
                        S{idx + 1}
                      </span>
                      <span className="text-[var(--ink-muted)]">
                        {q.sectionLabelTr}
                      </span>
                    </div>
                    <span
                      className="rounded-[2px] border px-2 py-0.5 font-semibold uppercase"
                      style={{
                        borderColor:
                          status === "correct"
                            ? "var(--status-live)"
                            : status === "blank"
                              ? "var(--erasmus-warn)"
                              : "var(--erasmus-danger)",
                        color:
                          status === "correct"
                            ? "var(--status-live)"
                            : status === "blank"
                              ? "var(--erasmus-warn)"
                              : "var(--erasmus-danger)",
                      }}
                    >
                      {status === "correct"
                        ? `Doğru (${q.answer})`
                        : status === "blank"
                          ? `Boş · Doğru ${q.answer}`
                          : `Yanlış (${sel}) · Doğru ${q.answer}`}
                    </span>
                  </div>

                  {q.passage && (
                    <div className="mb-2.5 max-h-36 overflow-y-auto rounded-[2px] border-l-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs leading-relaxed text-[var(--ink-primary)]">
                      {q.passage}
                    </div>
                  )}

                  <p className="mb-2.5 text-sm font-medium leading-relaxed text-[var(--ink-primary)]">
                    {q.stem}
                  </p>

                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {(["A", "B", "C", "D"] as ChoiceKey[]).map((key) => {
                      const isAnswer = key === q.answer;
                      const isSelected = key === sel;
                      return (
                        <div
                          key={key}
                          className="flex items-start gap-2 rounded-[2px] border px-2.5 py-1.5 text-xs"
                          style={{
                            borderColor: isAnswer
                              ? "var(--status-live)"
                              : isSelected
                                ? "var(--erasmus-danger)"
                                : "var(--border-hairline)",
                            backgroundColor: isAnswer
                              ? "var(--erasmus-live-soft)"
                              : isSelected
                                ? "var(--erasmus-danger-soft)"
                                : "var(--bg-surface)",
                          }}
                        >
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center font-mono-tech text-[11px] font-semibold">
                            {isAnswer ? (
                              <Check
                                className="h-3.5 w-3.5 text-[var(--status-live)]"
                                aria-hidden="true"
                              />
                            ) : isSelected ? (
                              <X
                                className="h-3.5 w-3.5 text-[var(--erasmus-danger)]"
                                aria-hidden="true"
                              />
                            ) : (
                              key
                            )}
                          </span>
                          <span className="text-[var(--ink-primary)]">
                            <strong className="font-mono-tech">{key})</strong>{" "}
                            {q.options[key]}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {q.explanation_tr && (
                    <div className="mt-2.5 rounded-[2px] border-l-2 border-[var(--erasmus-accent)] bg-[var(--bg-surface)] px-3 py-2 text-xs leading-relaxed text-[var(--ink-primary)]">
                      <strong className="font-mono-tech text-[10px] uppercase text-[var(--erasmus-accent)]">
                        Açıklama:{" "}
                      </strong>
                      {q.explanation_tr}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // --- ACTIVE TIMED EXAM VIEW ---
  const currentQ = session.items[session.index];
  const answeredCount = Object.keys(session.answers).length;
  const blankCount = session.items.length - answeredCount;
  const progressPct =
    session.items.length > 0
      ? Math.round((answeredCount / session.items.length) * 100)
      : 0;

  return (
    <div className="space-y-4">
      <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                onUpdateSession((prev) =>
                  prev
                    ? {
                        ...prev,
                        showExitConfirm: true,
                        showBlankWarning: false,
                      }
                    : prev,
                )
              }
              data-testid="mock-back-btn"
              className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              aria-label="Denemeden çık"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div>
              <div className="font-display text-sm font-medium text-[var(--ink-primary)]">
                {session.preset.title}
              </div>
              <div className="font-mono-tech text-[11px] text-[var(--ink-muted)] tabular-nums">
                Cevaplanan: {answeredCount}/{session.items.length} (%{progressPct}
                )
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 font-mono-tech text-xs font-semibold tabular-nums text-[var(--ink-primary)]">
              <Clock
                className="h-3.5 w-3.5 text-[var(--erasmus-accent)]"
                aria-hidden="true"
              />
              <span>{formatTimer(session.secondsLeft)}</span>
            </div>
            <button
              type="button"
              onClick={() => onFinish(false)}
              data-testid="finish-mock-btn"
              className="erasmus-btn-primary min-h-[38px] px-4 font-mono-tech text-xs font-semibold"
            >
              Sınavı Bitir
            </button>
          </div>
        </div>

        {/* İlerleme Çizgisi */}
        <div className="mt-3 h-1 w-full bg-[var(--border-hairline)]">
          <div
            className="h-full bg-[var(--erasmus-accent)] transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {session.showExitConfirm && (
        <div
          role="alert"
          data-testid="mock-exit-confirm-banner"
          className="erasmus-autopsy-enter flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[var(--erasmus-danger)] bg-[var(--erasmus-danger-soft)] p-3.5 text-xs text-[var(--ink-primary)]"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle
              className="h-4 w-4 shrink-0 text-[var(--erasmus-danger)]"
              aria-hidden="true"
            />
            <span>
              <strong>Aktif deneme devam ediyor!</strong> Çıkarsan bu denemedeki
              mevcut cevapların kaydedilmeden kapanır.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateSession((prev) =>
                  prev ? { ...prev, showExitConfirm: false } : prev,
                )
              }
              className="erasmus-btn-secondary min-h-[36px] px-3 font-mono-tech text-xs"
            >
              Denemeye Devam Et
            </button>
            <button
              type="button"
              onClick={onExit}
              data-testid="confirm-exit-mock-btn"
              className="min-h-[36px] rounded-[2px] border border-[var(--erasmus-danger)] bg-[var(--erasmus-danger)] px-3 font-mono-tech text-xs font-medium text-white"
            >
              Denemeden Çık
            </button>
          </div>
        </div>
      )}

      {session.showBlankWarning && (
        <div
          role="alert"
          data-testid="blank-warning-banner"
          className="erasmus-autopsy-enter flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[var(--erasmus-warn)] bg-[var(--erasmus-warn-soft)] p-3.5 text-xs text-[var(--ink-primary)]"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle
              className="h-4 w-4 shrink-0 text-[var(--erasmus-warn)]"
              aria-hidden="true"
            />
            <span>
              <strong>{blankCount} soru boş!</strong> ESOGÜ&apos;de yanlış
              doğruyu götürmez — boş bırakma.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateSession((prev) =>
                  prev ? { ...prev, showBlankWarning: false } : prev,
                )
              }
              className="erasmus-btn-secondary min-h-[36px] px-3 font-mono-tech text-xs"
            >
              Boşlara Dön
            </button>
            <button
              type="button"
              onClick={() => onFinish(true)}
              className="erasmus-btn-primary min-h-[36px] px-3 font-mono-tech text-xs"
            >
              Yine de Bitir
            </button>
          </div>
        </div>
      )}

      {currentQ && (
        <div className="space-y-3">
          <QuestionCard
            question={toCardItem(currentQ)}
            indexLabel={`S${session.index + 1}/${session.items.length}`}
            selectedChoice={session.answers[currentQ.id] ?? null}
            hideFeedback
            onSelect={(choice) =>
              onUpdateSession((prev) =>
                prev
                  ? {
                      ...prev,
                      answers: { ...prev.answers, [currentQ.id]: choice },
                    }
                  : prev,
              )
            }
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateSession((prev) =>
                  prev
                    ? {
                        ...prev,
                        flagged: {
                          ...prev.flagged,
                          [currentQ.id]: !prev.flagged[currentQ.id],
                        },
                      }
                    : prev,
                )
              }
              className="erasmus-btn-secondary inline-flex min-h-[42px] items-center gap-1.5 px-3.5 font-mono-tech text-xs"
            >
              <Flag
                className="h-3.5 w-3.5"
                style={{
                  color: session.flagged[currentQ.id]
                    ? "var(--erasmus-warn)"
                    : "var(--ink-muted)",
                }}
                aria-hidden="true"
              />
              <span>
                {session.flagged[currentQ.id] ? "İşaretli" : "İşaretle"}
              </span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={session.index === 0}
                onClick={() =>
                  onUpdateSession((prev) =>
                    prev
                      ? { ...prev, index: Math.max(0, prev.index - 1) }
                      : prev,
                  )
                }
                className="erasmus-btn-secondary min-h-[42px] px-4 font-mono-tech text-xs disabled:opacity-40"
              >
                ← Önceki
              </button>
              <button
                type="button"
                disabled={session.index + 1 >= session.items.length}
                onClick={() =>
                  onUpdateSession((prev) =>
                    prev
                      ? {
                          ...prev,
                          index: Math.min(
                            prev.items.length - 1,
                            prev.index + 1,
                          ),
                        }
                      : prev,
                  )
                }
                className="erasmus-btn-primary min-h-[42px] px-4 font-mono-tech text-xs disabled:opacity-40"
              >
                Sonraki →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Soru Haritası */}
      <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] text-[var(--ink-muted)]">
          <span className="uppercase tracking-wider">Soru Haritası</span>
          <span className="tabular-nums">
            Boş: {blankCount} · İşaretli:{" "}
            {Object.values(session.flagged).filter(Boolean).length}
          </span>
        </div>
        <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10 md:grid-cols-16">
          {session.items.map((q, idx) => {
            const isCurr = idx === session.index;
            const isAns = Boolean(session.answers[q.id]);
            const isFlag = Boolean(session.flagged[q.id]);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() =>
                  onUpdateSession((prev) =>
                    prev ? { ...prev, index: idx } : prev,
                  )
                }
                className="min-h-[32px] rounded-[2px] border font-mono-tech text-[11px] tabular-nums transition-colors"
                style={{
                  borderColor: isCurr
                    ? "var(--erasmus-accent)"
                    : isFlag
                      ? "var(--erasmus-warn)"
                      : isAns
                        ? "var(--status-live)"
                        : "var(--border-hairline)",
                  backgroundColor: isCurr
                    ? "var(--erasmus-accent)"
                    : isAns
                      ? "var(--erasmus-live-soft)"
                      : "var(--bg-elevated)",
                  color: isCurr ? "#ffffff" : "var(--ink-primary)",
                }}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
