"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  X,
} from "lucide-react";
import type { ChoiceKey } from "@/lib/erasmus/engine";
import type { QuestionDifficulty } from "@/data/erasmus/types";
import { getTopicGuideForQuestion } from "@/data/erasmus/topic-guides";

export const DIFFICULTY_BADGE_STYLES: Record<
  QuestionDifficulty,
  {
    level: QuestionDifficulty;
    label: string;
    shortLabel: string;
    colorVar: string;
    softVar: string;
  }
> = {
  1: {
    level: 1,
    label: "Seviye 1 · Kolay",
    shortLabel: "1 · Kolay",
    colorVar: "var(--erasmus-lvl1)",
    softVar: "var(--erasmus-lvl1-soft)",
  },
  2: {
    level: 2,
    label: "Seviye 2 · Orta",
    shortLabel: "2 · Orta",
    colorVar: "var(--erasmus-lvl2)",
    softVar: "var(--erasmus-lvl2-soft)",
  },
  3: {
    level: 3,
    label: "Seviye 3 · Zor",
    shortLabel: "3 · Zor",
    colorVar: "var(--erasmus-lvl3)",
    softVar: "var(--erasmus-lvl3-soft)",
  },
  4: {
    level: 4,
    label: "Seviye 4 · Sınav Zirvesi",
    shortLabel: "4 · Zirve",
    colorVar: "var(--erasmus-lvl4)",
    softVar: "var(--erasmus-lvl4-soft)",
  },
};

export interface LadderQuestionItem {
  id: string;
  difficulty: QuestionDifficulty;
  answer: ChoiceKey;
  topicLabelTr?: string;
  isOfficialPast?: boolean;
}

interface DifficultyLadderStripProps {
  questions: LadderQuestionItem[];
  currentIndex: number;
  answers: Record<string, ChoiceKey>;
  heading: string;
  onSelectIndex?: (idx: number) => void;
}

export function DifficultyLadderStrip({
  questions,
  currentIndex,
  answers,
  heading,
  onSelectIndex,
}: DifficultyLadderStripProps) {
  if (questions.length === 0) return null;

  return (
    <div
      data-testid="difficulty-ladder-strip"
      className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tech text-[11px] font-medium text-[var(--ink-primary)]">
          {heading}
        </span>
        <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px] text-[var(--ink-muted)]">
          {([1, 2, 3, 4] as QuestionDifficulty[]).map((lvl) => {
            const st = DIFFICULTY_BADGE_STYLES[lvl];
            return (
              <span key={lvl} className="inline-flex items-center gap-1">
                <span
                  className="inline-block h-2 w-2 rounded-[1px]"
                  style={{ backgroundColor: st.colorVar }}
                />
                <span>{st.shortLabel}</span>
              </span>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {questions.map((q, idx) => {
          const st = DIFFICULTY_BADGE_STYLES[q.difficulty] ?? DIFFICULTY_BADGE_STYLES[2];
          const chosen = answers[q.id];
          const isAnswered = Boolean(chosen);
          const isCorrect = isAnswered && chosen === q.answer;
          const isCurrent = idx === currentIndex;

          const borderColor = isCurrent
            ? st.colorVar
            : isAnswered
              ? isCorrect
                ? "var(--status-live)"
                : "var(--erasmus-danger)"
              : st.colorVar;

          const backgroundColor = isAnswered
            ? isCorrect
              ? "var(--erasmus-live-soft)"
              : "var(--erasmus-danger-soft)"
            : isCurrent
              ? st.softVar
              : "var(--bg-surface)";

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onSelectIndex?.(idx)}
              data-testid={`ladder-slot-${idx}`}
              title={`Soru ${idx + 1} · ${st.label}${q.isOfficialPast ? " · Çıkmış" : " · Kademeli Pratik"}`}
              className="flex min-w-[44px] flex-1 basis-[44px] items-center justify-between gap-1 rounded-[2px] border px-2 py-1.5 font-mono-tech text-[11px] tabular-nums transition-colors"
              style={{
                borderColor,
                borderWidth: isCurrent ? "2px" : "1px",
                backgroundColor,
              }}
            >
              <span
                className="font-semibold"
                style={{
                  color: isAnswered
                    ? isCorrect
                      ? "var(--status-live)"
                      : "var(--erasmus-danger)"
                    : st.colorVar,
                }}
              >
                S{q.difficulty}
              </span>
              {isAnswered ? (
                isCorrect ? (
                  <Check
                    className="h-3 w-3 shrink-0 text-[var(--status-live)]"
                    aria-label="Doğru"
                  />
                ) : (
                  <X
                    className="h-3 w-3 shrink-0 text-[var(--erasmus-danger)]"
                    aria-label="Yanlış"
                  />
                )
              ) : (
                <span className="text-[10px] text-[var(--ink-muted)]">#{idx + 1}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface QuestionCardItem {
  id: string;
  section: string;
  sectionLabel: string;
  sourceLabel: string;
  topic?: string;
  subtopic?: string;
  topicGuideId?: string;
  topicLabelTr: string;
  difficulty: QuestionDifficulty;
  isOfficialPast: boolean;
  passage?: string | null;
  stem: string;
  options: Record<ChoiceKey, string>;
  answer: ChoiceKey;
  tacticHintTr: string;
  explanationTr: string;
}

interface QuestionCardProps {
  question: QuestionCardItem;
  indexLabel?: string;
  selectedChoice: ChoiceKey | null;
  hideFeedback?: boolean;
  masteryStreak?: number; // If defined, renders 2-box [● ○] autopsy tracker
  onSelect: (choice: ChoiceKey, usedHint: boolean) => void;
  onNext?: () => void;
  nextLabel?: string;
}

const CHOICES: ChoiceKey[] = ["A", "B", "C", "D"];
const KEY_TO_CHOICE: Record<string, ChoiceKey> = {
  "1": "A",
  "2": "B",
  "3": "C",
  "4": "D",
  a: "A",
  b: "B",
  c: "C",
  d: "D",
};

export function QuestionCard({
  question,
  indexLabel,
  selectedChoice,
  hideFeedback = false,
  masteryStreak,
  onSelect,
  onNext,
  nextLabel = "Sonraki Soru",
}: QuestionCardProps) {
  const [hintOpenForId, setHintOpenForId] = useState<string | null>(null);
  const [guideToggleMap, setGuideToggleMap] = useState<Record<string, boolean>>({});
  const hintOpen = hintOpenForId === question.id;

  const isAnswered = selectedChoice !== null;
  const isLocked = isAnswered && !hideFeedback;
  const isCorrect = isAnswered && selectedChoice === question.answer;

  const topicGuide = getTopicGuideForQuestion(question);
  // Yanlış cevapta Mini Konu Özeti otomatik açık; doğru cevapta tek tıkla açılır
  const isGuideOpen =
    question.id in guideToggleMap ? guideToggleMap[question.id] : !isCorrect;
  const toggleTopicGuide = () => {
    setGuideToggleMap((prev) => ({
      ...prev,
      [question.id]: !isGuideOpen,
    }));
  };

  // Keyboard shortcuts: 1-4 / A-D to answer, Enter / ArrowRight for next
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const lower = e.key.toLowerCase();
      const mapped = KEY_TO_CHOICE[lower];
      if (mapped && !isLocked) {
        e.preventDefault();
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          try {
            navigator.vibrate(8);
          } catch {
            // Ignore
          }
        }
        onSelect(mapped, hintOpen);
        return;
      }

      if ((e.key === "Enter" || e.key === "ArrowRight") && isAnswered && onNext) {
        e.preventDefault();
        onNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hintOpen, isAnswered, isLocked, onNext, onSelect]);

  return (
    <article
      key={question.id}
      className="erasmus-step-enter rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 sm:p-5"
    >
      {/* Üst meta şeridi: 3 keskin rozet (Zorluk Merdiveni + Konu + Kaynak) */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
        <div className="flex flex-wrap items-center gap-1.5 font-mono-tech text-[11px]">
          {indexLabel && (
            <span className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 uppercase tracking-wider text-[var(--ink-primary)]">
              {indexLabel}
            </span>
          )}
          {(() => {
            const diffStyle =
              DIFFICULTY_BADGE_STYLES[question.difficulty] ??
              DIFFICULTY_BADGE_STYLES[2];
            return (
              <span
                data-testid="question-difficulty-badge"
                className="rounded-[2px] border px-2 py-0.5 font-semibold tracking-tight"
                style={{
                  borderColor: diffStyle.colorVar,
                  backgroundColor: diffStyle.softVar,
                  color: diffStyle.colorVar,
                }}
              >
                {diffStyle.label}
              </span>
            );
          })()}
          <span
            data-testid="question-topic-badge"
            className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-0.5 font-medium text-[var(--ink-primary)]"
          >
            {question.topicLabelTr || question.sectionLabel}
          </span>
          {question.section === "cloze_test" && (
            <span
              data-testid="question-cloze-kind-badge"
              className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 text-[var(--ink-muted)]"
            >
              {question.passage
                ? "Pasajlı Cloze Test"
                : "Temel Gramer / Kelime Pratiği"}
            </span>
          )}
          <span
            data-testid="question-source-badge"
            className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 text-[var(--ink-muted)]"
          >
            {question.isOfficialPast
              ? `Çıkmış · ${question.sourceLabel}`
              : "Kademeli Pratik"}
          </span>
        </div>

        {typeof masteryStreak === "number" && (
          <div
            className="flex items-center gap-1.5 font-mono-tech text-[11px] text-[var(--ink-muted)]"
            title="Otopsi Defteri: 2 kez üst üste doğru yapıldığında kapanır"
          >
            <span>Otopsi</span>
            <span className="inline-flex items-center gap-1">
              {[0, 1].map((slot) => (
                <span
                  key={slot}
                  className="inline-block h-2.5 w-2.5 rounded-[1px] border"
                  style={{
                    borderColor:
                      slot < masteryStreak
                        ? "var(--status-live)"
                        : "var(--border-strong)",
                    backgroundColor:
                      slot < masteryStreak ? "var(--status-live)" : "transparent",
                  }}
                />
              ))}
            </span>
            <span className="tabular-nums">{masteryStreak}/2</span>
          </div>
        )}
      </div>

      {/* Pasaj / Paragraf (varsa) */}
      {question.passage && (
        <div className="mb-4 max-h-60 overflow-y-auto rounded-[2px] border-l-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-3 text-sm leading-relaxed text-[var(--ink-primary)]">
          {question.passage}
        </div>
      )}

      {/* Soru kökü */}
      <p className="mb-4 text-[15px] font-medium leading-relaxed text-[var(--ink-primary)]">
        {question.stem}
      </p>

      {/* 4 şık (A-D) */}
      <div className="grid gap-2" role="radiogroup" aria-label="Soru şıkları">
        {CHOICES.map((key, idx) => {
          const isSelected = selectedChoice === key;
          const isAnswer = question.answer === key;

          let stateClass = "";
          if (!hideFeedback && isAnswered) {
            if (isAnswer) {
              stateClass = "erasmus-choice-correct";
            } else if (isSelected && !isAnswer) {
              stateClass = "erasmus-choice-wrong";
            }
          } else if (hideFeedback && isSelected) {
            stateClass = "border-[var(--erasmus-accent)] bg-[var(--erasmus-accent-soft)]";
          }

          return (
            <button
              key={key}
              type="button"
              disabled={isLocked}
              onClick={() => {
                if (typeof navigator !== "undefined" && "vibrate" in navigator) {
                  try {
                    navigator.vibrate(8);
                  } catch {
                    // Ignore
                  }
                }
                onSelect(key, hintOpen);
              }}
              data-testid={`choice-${key}`}
              className={`erasmus-choice flex min-h-[48px] w-full items-start gap-3 px-3.5 py-2.5 text-left disabled:cursor-default ${stateClass}`}
            >
              <span
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] border font-mono-tech text-xs font-semibold"
                style={{
                  borderColor:
                    !hideFeedback && isAnswered && isAnswer
                      ? "var(--status-live)"
                      : !hideFeedback && isAnswered && isSelected && !isAnswer
                        ? "var(--erasmus-danger)"
                        : hideFeedback && isSelected
                          ? "var(--erasmus-accent)"
                          : "var(--border-strong)",
                  backgroundColor:
                    !hideFeedback && isAnswered && isAnswer
                      ? "var(--status-live)"
                      : !hideFeedback && isAnswered && isSelected && !isAnswer
                        ? "var(--erasmus-danger)"
                        : hideFeedback && isSelected
                          ? "var(--erasmus-accent)"
                          : "var(--bg-surface)",
                  color:
                    (!hideFeedback && isAnswered && (isAnswer || isSelected)) ||
                    (hideFeedback && isSelected)
                      ? "#ffffff"
                      : "var(--ink-primary)",
                }}
              >
                {!hideFeedback && isAnswered && isAnswer ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : !hideFeedback && isAnswered && isSelected && !isAnswer ? (
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  key
                )}
              </span>

              <span className="flex-1 text-sm leading-snug text-[var(--ink-primary)]">
                {question.options[key]}
              </span>

              <span className="hidden self-center font-mono-tech text-[10px] text-[var(--ink-muted)] sm:inline">
                {idx + 1}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tek tık Türkçe Taktik İpucu (cevap öncesi veya sınav dışı) */}
      {!hideFeedback && !isAnswered && question.tacticHintTr && (
        <div className="mt-3">
          {!hintOpen ? (
            <button
              type="button"
              onClick={() => setHintOpenForId(question.id)}
              data-testid="show-hint-btn"
              className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-tech text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              <Lightbulb className="h-3.5 w-3.5 text-[var(--erasmus-warn)]" aria-hidden="true" />
              <span>Türkçe Taktik İpucu</span>
            </button>
          ) : (
            <div
              data-testid="tactic-hint-box"
              className="erasmus-autopsy-enter rounded-[2px] border-l-2 border-[var(--erasmus-warn)] bg-[var(--erasmus-warn-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--ink-primary)]"
            >
              <span className="font-mono-tech font-semibold uppercase text-[var(--erasmus-warn)]">
                İpucu:{" "}
              </span>
              {question.tacticHintTr}
            </div>
          )}
        </div>
      )}

      {/* Anlık Çözüm Otopsisi */}
      {!hideFeedback && isAnswered && (
        <div
          data-testid="autopsy-panel"
          className="erasmus-autopsy-enter mt-4 rounded-[2px] border-l-2 bg-[var(--bg-surface)] p-3.5"
          style={{
            borderLeftColor: isCorrect ? "var(--status-live)" : "var(--erasmus-danger)",
          }}
        >
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span
              className="font-mono-tech text-xs font-semibold uppercase tracking-wide"
              style={{
                color: isCorrect ? "var(--status-live)" : "var(--erasmus-danger)",
              }}
            >
              {isCorrect
                ? `Doğru (${question.answer}) · +1.25p`
                : `Yanlış · Doğru cevap ${question.answer} (Otopsi Defterine Eklendi)`}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[var(--ink-primary)] sm:text-[13px]">
            {question.explanationTr}
          </p>

          {/* Mini Konu Özeti & Kilit Kural — yanlışta otomatik açık, doğruda tek tıkla açılır */}
          <div className="mt-3.5 border-t border-[var(--border-hairline)] pt-3">
            {!isGuideOpen ? (
              <button
                type="button"
                onClick={toggleTopicGuide}
                data-testid="toggle-topic-guide-btn"
                aria-expanded={false}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-mono-tech text-[11px] font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--erasmus-accent)] hover:text-[var(--erasmus-accent)]"
              >
                <BookOpen
                  className="h-3.5 w-3.5 text-[var(--erasmus-accent)]"
                  aria-hidden="true"
                />
                <span>Konu Özetini Gör</span>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
              </button>
            ) : (
              <div
                data-testid="topic-guide-panel"
                className="erasmus-autopsy-enter rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3 sm:p-3.5"
              >
                <div className="mb-2.5 flex items-start justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[var(--erasmus-accent)]">
                      <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Mini Konu Özeti &amp; Kilit Kural</span>
                    </div>
                    <h4 className="mt-0.5 text-xs font-semibold text-[var(--ink-primary)] sm:text-[13px]">
                      {topicGuide.title}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={toggleTopicGuide}
                    data-testid="toggle-topic-guide-btn"
                    aria-expanded={true}
                    className="inline-flex shrink-0 items-center gap-1 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 font-mono-tech text-[10px] text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                  >
                    <span>Gizle</span>
                    <ChevronUp className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>

                {/* Altın Kural */}
                <div
                  data-testid="topic-guide-core-rule"
                  className="mb-2.5 rounded-[2px] border-l-2 border-[var(--erasmus-accent)] bg-[var(--erasmus-accent-soft)] px-2.5 py-2 text-xs leading-relaxed text-[var(--ink-primary)]"
                >
                  <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[var(--erasmus-accent)]">
                    Altın Kural:{" "}
                  </span>
                  <span className="font-medium">{topicGuide.coreRule}</span>
                </div>

                {/* Anlaşılır Konu Özeti */}
                <p className="mb-2.5 text-xs leading-relaxed text-[var(--ink-primary)] sm:text-[13px]">
                  {topicGuide.summary}
                </p>

                {/* 2 Kısa Örnek */}
                <div className="mb-2.5 space-y-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5">
                  <div className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Örnekler
                  </div>
                  {topicGuide.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="border-l border-[var(--border-strong)] pl-2 text-xs leading-snug"
                    >
                      <div className="font-medium text-[var(--ink-primary)]">{ex.en}</div>
                      <div className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                        → {ex.tr}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Yaygın Tuzak */}
                <div
                  data-testid="topic-guide-common-trap"
                  className="flex items-start gap-2 rounded-[2px] border-l-2 border-[var(--erasmus-warn)] bg-[var(--erasmus-warn-soft)] px-2.5 py-2 text-xs leading-relaxed text-[var(--ink-primary)]"
                >
                  <AlertTriangle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--erasmus-warn)]"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[var(--erasmus-warn)]">
                      Yaygın Tuzak:{" "}
                    </span>
                    <span>{topicGuide.commonTrap}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {onNext && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={onNext}
                data-testid="next-question-btn"
                className="erasmus-btn-primary inline-flex min-h-[40px] items-center gap-1.5 px-4 font-mono-tech text-xs font-medium"
              >
                <span>{nextLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
