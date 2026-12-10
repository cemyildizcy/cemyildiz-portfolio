"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookA,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  FileText,
  Flame,
  Headphones,
  Play,
  ShieldAlert,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import type {
  ErasmusDayPlan,
  ErasmusQuestion,
  ErasmusSection,
  MockExamPresetId,
  TacticCard,
} from "@/data/erasmus/types";
import { ERASMUS_SECTION_META } from "@/data/erasmus";
import type {
  ChoiceKey,
  DayProgressRecord,
  StepKey,
  StudyMode,
  VocabCard,
  VocabProgressEntry,
  VocabRating,
  WeakSectionStat,
} from "@/lib/erasmus/engine";
import {
  DifficultyLadderStrip,
  QuestionCard,
  type QuestionCardItem,
} from "@/components/erasmus/QuestionCard";
import { VocabFlashcardsView } from "@/components/erasmus/VocabFlashcardsView";
import { CheckStampSvg } from "@/components/erasmus/CheckStampSvg";
import {
  getImmersionResourceKey,
  ImmersionItemCard,
} from "@/components/erasmus/ImmersionShelfView";

interface TodayFocusViewProps {
  dayPlan: ErasmusDayPlan;
  nextDayPlan: ErasmusDayPlan | null;
  dayProgress: DayProgressRecord;
  questionsById: Map<string, ErasmusQuestion>;
  tacticsById: Map<string, TacticCard>;
  vocabDeck: VocabCard[];
  vocabProgress: Record<string, VocabProgressEntry>;
  weakSections: WeakSectionStat[];
  isTodayFinalsWindow: boolean;
  onToggleResourceTick: (resourceId: string) => void;
  onCompleteStep: (step: StepKey, mode: StudyMode) => void;
  onRecordAttempt: (
    q: ErasmusQuestion,
    selected: ChoiceKey,
    usedHint: boolean,
    sourceMode: "warmup" | "drill",
  ) => void;
  onRateVocabCard: (cardId: string, rating: VocabRating) => void;
  onPracticeWeakSection: (section: ErasmusSection) => void;
  onLaunchMockFromDay: (presetId: MockExamPresetId) => void;
  onSelectDay: (dayNumber: number) => void;
  onOpenImmersionShelf?: () => void;
}

function toCardItem(q: ErasmusQuestion): QuestionCardItem {
  return {
    id: q.id,
    section: q.section,
    sectionLabel: q.sectionLabelTr,
    sourceLabel: q.source,
    topic: q.topic,
    topicLabelTr: q.topicLabelTr,
    difficulty: q.difficulty,
    isOfficialPast: q.isOfficialPast,
    passage: q.passage,
    stem: q.stem,
    options: q.options,
    answer: q.answer,
    tacticHintTr: q.tactic_hint_tr,
    explanationTr: q.explanation_tr,
  };
}

export function TodayFocusView({
  dayPlan,
  nextDayPlan,
  dayProgress,
  questionsById,
  tacticsById,
  vocabDeck,
  vocabProgress,
  weakSections,
  isTodayFinalsWindow,
  onToggleResourceTick,
  onCompleteStep,
  onRecordAttempt,
  onRateVocabCard,
  onPracticeWeakSection,
  onLaunchMockFromDay,
  onSelectDay,
  onOpenImmersionShelf,
}: TodayFocusViewProps) {
  const [rescueMode, setRescueMode] = useState<boolean>(
    dayProgress.mode === "rescue",
  );
  const [manualStep, setManualStep] = useState<StepKey | null>(null);
  const [sweepKey, setSweepKey] = useState(0);
  const [vocabOpen, setVocabOpen] = useState(false);

  // Local inline quiz cursors for warmup & drill
  const [warmupIdx, setWarmupIdx] = useState(0);
  const [warmupAnswers, setWarmupAnswers] = useState<Record<string, ChoiceKey>>({});
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillAnswers, setDrillAnswers] = useState<Record<string, ChoiceKey>>({});

  const isFinalsMode = dayPlan.isFinalMaintenance || isTodayFinalsWindow;
  const effectiveStudyMode: StudyMode = rescueMode
    ? "rescue"
    : isFinalsMode
      ? "final_maintenance"
      : "full";

  const stepOrder: { key: StepKey; shortLabel: string; title: string; duration: string }[] =
    useMemo(() => {
      if (rescueMode) {
        return [
          { key: "warmup", shortLabel: "1. Isınma", title: "2 dk Isınma (3 Soru)", duration: "~2 dk" },
          { key: "tactic", shortLabel: "2. Taktik", title: "Günün 15 sn Taktiği", duration: "~1 dk" },
          { key: "drill", shortLabel: "3. Kurtarma Drill", title: "5 Hızlı Soru + Otopsi", duration: "~7 dk" },
        ];
      }
      return [
        { key: "warmup", shortLabel: "1. Isınma", title: "2 dk Isınma (3 Soru)", duration: "~2 dk" },
        { key: "study", shortLabel: "2. Video & Kitap", title: "İzle, Oku & İşaretle", duration: `~${Math.max(15, dayPlan.estimatedMinutes - 20)} dk` },
        { key: "tactic", shortLabel: "3. Taktik", title: "Günün 15 sn Sınav Taktiği", duration: "~2 dk" },
        { key: "drill", shortLabel: "4. Drill / Deneme", title: dayPlan.drillLabel || "4-Şıklı ESOGÜ Drill", duration: "~15 dk" },
      ];
    }, [dayPlan.drillLabel, dayPlan.estimatedMinutes, rescueMode]);

  const firstIncompleteStep = useMemo<StepKey | null>(() => {
    for (const s of stepOrder) {
      if (!dayProgress.steps[s.key]) return s.key;
    }
    return null;
  }, [dayProgress.steps, stepOrder]);

  const activeStep: StepKey | null =
    manualStep && stepOrder.some((s) => s.key === manualStep)
      ? manualStep
      : firstIncompleteStep;

  const completedCount = stepOrder.filter((s) => dayProgress.steps[s.key]).length;
  const allStepsDone = completedCount === stepOrder.length;

  const warmupQuestions = useMemo(
    () =>
      dayPlan.warmupQuestionIds
        .map((id) => questionsById.get(id))
        .filter((q): q is ErasmusQuestion => Boolean(q)),
    [dayPlan.warmupQuestionIds, questionsById],
  );

  const drillQuestionIds = rescueMode
    ? dayPlan.rescuePackage.questionIds
    : dayPlan.drillQuestionIds;

  const drillQuestions = useMemo(
    () =>
      drillQuestionIds
        .map((id) => questionsById.get(id))
        .filter((q): q is ErasmusQuestion => Boolean(q)),
    [drillQuestionIds, questionsById],
  );

  const dailyTacticCard = tacticsById.get(dayPlan.dailyTacticId) ?? null;

  const markStepDone = (step: StepKey) => {
    onCompleteStep(step, effectiveStudyMode);
    setSweepKey((k) => k + 1);
    setManualStep(null);
  };

  // Warmup handlers
  const currentWarmupQ = warmupQuestions[warmupIdx] ?? null;
  const handleWarmupSelect = (choice: ChoiceKey, usedHint: boolean) => {
    if (!currentWarmupQ) return;
    setWarmupAnswers((prev) => ({ ...prev, [currentWarmupQ.id]: choice }));
    onRecordAttempt(currentWarmupQ, choice, usedHint, "warmup");
  };
  const handleWarmupNext = () => {
    if (warmupIdx + 1 < warmupQuestions.length) {
      setWarmupIdx((i) => i + 1);
    } else {
      markStepDone("warmup");
    }
  };

  // Drill handlers
  const currentDrillQ = drillQuestions[drillIdx] ?? null;
  const handleDrillSelect = (choice: ChoiceKey, usedHint: boolean) => {
    if (!currentDrillQ) return;
    setDrillAnswers((prev) => ({ ...prev, [currentDrillQ.id]: choice }));
    onRecordAttempt(currentDrillQ, choice, usedHint, "drill");
  };
  const handleDrillNext = () => {
    if (drillIdx + 1 < drillQuestions.length) {
      setDrillIdx((i) => i + 1);
    } else {
      markStepDone("drill");
    }
  };

  const drillCorrectCount = drillQuestions.filter(
    (q) => drillAnswers[q.id] === q.answer,
  ).length;
  const drillWrongCount = drillQuestions.filter(
    (q) => drillAnswers[q.id] && drillAnswers[q.id] !== q.answer,
  ).length;

  return (
    <div className="space-y-4">
      {/* Üst Bağlam Şeridi + 10 dk Kurtarma Anahtarı */}
      <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              <span className="font-semibold text-[var(--erasmus-accent)]">
                GÜN {String(dayPlan.day).padStart(2, "0")} / 42
              </span>
              <span>·</span>
              <span>{dayPlan.dateLabel}</span>
              <span>·</span>
              <span>FAZ {dayPlan.phase}: {dayPlan.phaseTitle}</span>
            </div>

            <h1 className="font-display mt-1 text-lg font-medium text-[var(--ink-primary)] sm:text-xl">
              {dayPlan.title}
            </h1>

            {dayPlan.topicFocusTr && (
              <div
                data-testid="day-topic-focus"
                className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono-tech text-xs"
              >
                <span className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Odak Konu
                </span>
                <span className="font-medium text-[var(--ink-primary)]">
                  {dayPlan.topicFocusTr}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setRescueMode((prev) => !prev);
              setManualStep(null);
            }}
            data-testid="rescue-mode-toggle"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-[2px] border px-3 font-mono-tech text-xs font-medium transition-colors"
            style={{
              borderColor: rescueMode
                ? "var(--erasmus-warn)"
                : "var(--border-strong)",
              backgroundColor: rescueMode
                ? "var(--erasmus-warn-soft)"
                : "var(--bg-elevated)",
              color: rescueMode ? "var(--erasmus-warn)" : "var(--ink-primary)",
            }}
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {rescueMode
                ? "10 dk Kurtarma Aktif (Kapat)"
                : "Bugün Havamda Değilim (10 dk)"}
            </span>
          </button>
        </div>

        {/* Rozetler: Final Bakım Modu / İdari Uyarı / Kurtarma */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {isFinalsMode && (
            <span
              data-testid="finals-mode-badge"
              className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--erasmus-warn)] bg-[var(--erasmus-warn-soft)] px-2 py-1 font-mono-tech text-[11px] font-medium text-[var(--erasmus-warn)]"
            >
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                FİNAL BAKIM MODU (20–30 dk)
                {dayPlan.finalExamNote ? ` · ${dayPlan.finalExamNote}` : ""}
              </span>
            </span>
          )}

          {rescueMode && (
            <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--erasmus-warn)] bg-[var(--erasmus-warn-soft)] px-2 py-1 font-mono-tech text-[11px] text-[var(--erasmus-warn)]">
              <Zap className="h-3 w-3" aria-hidden="true" />
              <span>Zinciri koruma modu: 3 ısınma + 15 sn taktik + 5 soru</span>
            </span>
          )}

          {dayPlan.adminAlert && (
            <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--erasmus-danger)] bg-[var(--erasmus-danger-soft)] px-2 py-1 font-mono-tech text-[11px] text-[var(--erasmus-danger)]">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{dayPlan.adminAlert}</span>
            </span>
          )}
        </div>

        {/* 4 Parçalı Geometrik İlerleme Şeridi (Mobilde 2×2, Masaüstünde 4×1) */}
        <div
          className={`mt-4 grid gap-1.5 ${
            stepOrder.length === 3 ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4"
          }`}
        >
          {stepOrder.map((step) => {
            const done = dayProgress.steps[step.key];
            const isCurrent = activeStep === step.key;
            return (
              <button
                key={`${step.key}-${done ? sweepKey : 0}`}
                type="button"
                onClick={() => setManualStep(step.key)}
                className={`group rounded-[2px] border px-2 py-1.5 text-left transition-colors ${
                  done ? "erasmus-progress-sweep" : ""
                }`}
                style={{
                  borderColor: isCurrent
                    ? "var(--erasmus-accent)"
                    : done
                      ? "var(--status-live)"
                      : "var(--border-hairline)",
                  backgroundColor: done
                    ? "var(--erasmus-live-soft)"
                    : isCurrent
                      ? "var(--erasmus-accent-soft)"
                      : "var(--bg-canvas)",
                }}
              >
                <div className="flex items-center justify-between gap-1 font-mono-tech text-[11px]">
                  <span
                    className="truncate font-medium"
                    style={{
                      color: done
                        ? "var(--status-live)"
                        : isCurrent
                          ? "var(--erasmus-accent)"
                          : "var(--ink-muted)",
                    }}
                  >
                    {step.shortLabel}
                  </span>
                  {done && (
                    <Check className="h-3 w-3 shrink-0 text-[var(--status-live)]" aria-hidden="true" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Gün Tamamlandı Telemetri Kartı */}
      {allStepsDone && !manualStep && (
        <section
          data-testid="day-complete-card"
          className="erasmus-step-enter rounded-[2px] border border-[var(--status-live)] bg-[var(--bg-elevated)] p-5"
        >
          <div className="flex items-start gap-3">
            <CheckStampSvg size={28} />
            <div className="min-w-0 flex-1">
              <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--status-live)]">
                {rescueMode
                  ? `Gün ${dayPlan.day} Kurtarıldı (10 dk)`
                  : `Gün ${dayPlan.day} Tamamlandı`}
              </div>
              <h2 className="font-display mt-0.5 text-lg font-medium text-[var(--ink-primary)]">
                Oturum kapandı — 42 günlük harita damgalandı.
              </h2>
              <div className="mt-3 flex flex-wrap gap-3 font-mono-tech text-xs text-[var(--ink-muted)]">
                <span>
                  Drill Doğru: <strong className="text-[var(--status-live)]">{drillCorrectCount}</strong>
                </span>
                <span>
                  Otopsiye Eklenen: <strong className="text-[var(--erasmus-danger)]">{drillWrongCount}</strong>
                </span>
                <span>
                  Adım: <strong className="text-[var(--ink-primary)]">{completedCount}/{stepOrder.length}</strong>
                </span>
              </div>
            </div>
          </div>

          {nextDayPlan && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3.5">
              <div className="font-mono-tech text-xs text-[var(--ink-muted)]">
                Yarın (Gün {nextDayPlan.day}):{" "}
                <span className="text-[var(--ink-primary)]">{nextDayPlan.title}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setWarmupIdx(0);
                  setDrillIdx(0);
                  setManualStep(null);
                  onSelectDay(nextDayPlan.day);
                }}
                className="erasmus-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 px-3 font-mono-tech text-xs"
              >
                <span>Gün {nextDayPlan.day}&apos;i Önizle</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* Tek Aktif Adım Akışı */}
      <div className="space-y-2.5">
        {stepOrder.map((step, index) => {
          const isDone = dayProgress.steps[step.key];
          const isOpen = activeStep === step.key;

          if (!isOpen) {
            return (
              <button
                key={step.key}
                type="button"
                onClick={() => setManualStep(step.key)}
                className="flex w-full items-center justify-between gap-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-left transition-colors hover:border-[var(--border-strong)]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] border font-mono-tech text-xs"
                    style={{
                      borderColor: isDone ? "var(--status-live)" : "var(--border-strong)",
                      backgroundColor: isDone ? "var(--erasmus-live-soft)" : "var(--bg-canvas)",
                      color: isDone ? "var(--status-live)" : "var(--ink-muted)",
                    }}
                  >
                    {isDone ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : index + 1}
                  </span>
                  <span className="truncate text-sm font-medium text-[var(--ink-primary)]">
                    {step.title}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-2 font-mono-tech text-[11px] text-[var(--ink-muted)]">
                  <span>{isDone ? "Tamamlandı" : step.duration}</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
              </button>
            );
          }

          return (
            <section
              key={step.key}
              data-testid={`active-step-${step.key}`}
              className="erasmus-step-enter rounded-[2px] border border-[var(--erasmus-accent)] bg-[var(--bg-surface)] p-4 sm:p-5"
            >
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-[2px] bg-[var(--erasmus-accent)] font-mono-tech text-xs font-semibold text-white">
                    {index + 1}
                  </span>
                  <h2 className="font-display text-base font-medium text-[var(--ink-primary)]">
                    {step.title}
                  </h2>
                </div>
                <span className="font-mono-tech text-xs text-[var(--ink-muted)]">
                  {step.duration}
                </span>
              </div>

              {/* ADIM 1: 2 DK ISINMA (3 SORU INLINE) */}
              {step.key === "warmup" && (
                <div className="space-y-3">
                  {currentWarmupQ ? (
                    <QuestionCard
                      question={toCardItem(currentWarmupQ)}
                      indexLabel={`ISINMA ${warmupIdx + 1}/${warmupQuestions.length}`}
                      selectedChoice={warmupAnswers[currentWarmupQ.id] ?? null}
                      onSelect={handleWarmupSelect}
                      onNext={handleWarmupNext}
                      nextLabel={
                        warmupIdx + 1 < warmupQuestions.length
                          ? "Sonraki Isınma Sorusu"
                          : "Isınmayı Bitir → Adım 2"
                      }
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => markStepDone("warmup")}
                      className="erasmus-btn-primary px-4 py-2.5 font-mono-tech text-xs"
                    >
                      Isınmayı Tamamla →
                    </button>
                  )}
                </div>
              )}

              {/* ADIM 2: VİDEO + KİTAP + PDF */}
              {step.key === "study" && (
                <div className="space-y-4">
                  {/* Videolar */}
                  {dayPlan.videos.length > 0 && (
                    <div className="space-y-2">
                      <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                        Video (Doğrulanmış YouTube)
                      </div>
                      {dayPlan.videos.map((v, vIdx) => {
                        const resId = `vid_${dayPlan.day}_${vIdx}`;
                        const checked = Boolean(dayProgress.resourceTicks[resId]);
                        return (
                          <div
                            key={resId}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3"
                          >
                            <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => onToggleResourceTick(resId)}
                                className="mt-1 h-4 w-4 accent-[var(--erasmus-accent)]"
                              />
                              <span className="min-w-0">
                                <span className={`block text-sm font-medium ${checked ? "line-through text-[var(--ink-muted)]" : "text-[var(--ink-primary)]"}`}>
                                  {v.title}
                                </span>
                                <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
                                  {v.durationMin} dk{v.watchNote ? ` · ${v.watchNote}` : ""}
                                </span>
                              </span>
                            </label>
                            <a
                              href={v.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="erasmus-btn-secondary inline-flex min-h-[36px] items-center gap-1.5 px-3 font-mono-tech text-xs"
                            >
                              <Play className="h-3.5 w-3.5 text-[var(--erasmus-accent)]" aria-hidden="true" />
                              <span>İzle</span>
                              <ExternalLink className="h-3 w-3 text-[var(--ink-muted)]" aria-hidden="true" />
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Kitap görevleri */}
                  {dayPlan.bookTasks.length > 0 && (
                    <div className="space-y-2">
                      <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                        Fiziksel Kitap Görevleri
                      </div>
                      {dayPlan.bookTasks.map((b, bIdx) => {
                        const resId = `book_${dayPlan.day}_${bIdx}`;
                        const checked = Boolean(dayProgress.resourceTicks[resId]);
                        return (
                          <label
                            key={resId}
                            className="flex cursor-pointer items-start gap-2.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => onToggleResourceTick(resId)}
                              className="mt-1 h-4 w-4 accent-[var(--erasmus-accent)]"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <BookOpen className="h-3.5 w-3.5 text-[var(--erasmus-accent)]" aria-hidden="true" />
                                <span className={`text-sm font-medium ${checked ? "line-through text-[var(--ink-muted)]" : "text-[var(--ink-primary)]"}`}>
                                  {b.bookTitle} · {b.range}
                                </span>
                                <span className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono-tech text-[10px] text-[var(--status-live)]">
                                  {b.roiTag}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-[var(--ink-muted)]">{b.action}</p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {/* Tablet PDF görevi */}
                  {dayPlan.pdfTask && (
                    <div className="space-y-2">
                      <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                        Tablet PDF / Online Görev
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3">
                        <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5">
                          <input
                            type="checkbox"
                            checked={Boolean(dayProgress.resourceTicks[`pdf_${dayPlan.day}`])}
                            onChange={() => onToggleResourceTick(`pdf_${dayPlan.day}`)}
                            className="mt-1 h-4 w-4 accent-[var(--erasmus-accent)]"
                          />
                          <span className="min-w-0">
                            <span className="flex items-center gap-1.5 text-sm font-medium text-[var(--ink-primary)]">
                              <FileText className="h-3.5 w-3.5 text-[var(--erasmus-accent)]" aria-hidden="true" />
                              <span>{dayPlan.pdfTask.title}</span>
                            </span>
                            <span className="mt-0.5 block text-xs text-[var(--ink-muted)]">
                              {dayPlan.pdfTask.task}
                            </span>
                          </span>
                        </label>
                        <a
                          href={dayPlan.pdfTask.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="erasmus-btn-secondary inline-flex min-h-[36px] items-center gap-1.5 px-3 font-mono-tech text-xs"
                        >
                          <span>Aç</span>
                          <ExternalLink className="h-3 w-3 text-[var(--ink-muted)]" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => markStepDone("study")}
                      data-testid="complete-study-btn"
                      className="erasmus-btn-primary inline-flex min-h-[42px] items-center gap-1.5 px-4 font-mono-tech text-xs font-medium"
                    >
                      <span>Bu Adımı Tamamladım → Günün Taktiği</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* ADIM 3: GÜNÜN SINAV TAKTİĞİ (15 SN HAP) */}
              {step.key === "tactic" && (
                <div className="space-y-4">
                  <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4">
                    <div className="mb-2 flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--erasmus-accent)]">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>15 Saniyelik Sınav Algoritması</span>
                    </div>
                    <h3 className="font-display text-base font-medium text-[var(--ink-primary)]">
                      {dayPlan.dailyTacticTitle}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-primary)]">
                      {dayPlan.dailyTacticSummary}
                    </p>

                    {dailyTacticCard && (
                      <div className="mt-3 space-y-2.5 border-t border-[var(--border-hairline)] pt-3">
                        <div className="flex flex-wrap gap-1.5">
                          {dailyTacticCard.signals.slice(0, 6).map((sig) => (
                            <span
                              key={sig}
                              className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[11px] text-[var(--ink-primary)]"
                            >
                              {sig}
                            </span>
                          ))}
                        </div>
                        {dailyTacticCard.traps[0] && (
                          <div className="rounded-[2px] border-l-2 border-[var(--erasmus-danger)] bg-[var(--erasmus-danger-soft)] px-3 py-2 text-xs text-[var(--ink-primary)]">
                            <strong className="font-mono-tech uppercase text-[var(--erasmus-danger)]">
                              Tuzak:{" "}
                            </strong>
                            {dailyTacticCard.traps[0]}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => markStepDone("tactic")}
                      data-testid="complete-tactic-btn"
                      className="erasmus-btn-primary inline-flex min-h-[42px] items-center gap-1.5 px-4 font-mono-tech text-xs font-medium"
                    >
                      <span>Taktiği Aldım → 4-Şıklı Drille Geç</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* ADIM 4: 4-ŞIKLI DRILL / DENEME */}
              {step.key === "drill" && (
                <div className="space-y-3">
                  {dayPlan.mockPresetId && !rescueMode && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[var(--erasmus-accent)] bg-[var(--erasmus-accent-soft)] p-3.5">
                      <div className="flex items-center gap-2 text-xs text-[var(--ink-primary)]">
                        <Flame className="h-4 w-4 text-[var(--erasmus-accent)]" aria-hidden="true" />
                        <span>
                          Bugün stratejik deneme günü! İstersen doğrudan süreli deneme motorunu başlatabilirsin.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onLaunchMockFromDay(dayPlan.mockPresetId!)}
                        className="erasmus-btn-primary inline-flex min-h-[38px] items-center gap-1.5 px-3.5 font-mono-tech text-xs"
                      >
                        <span>Denemeyi Başlat</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {drillQuestions.length > 0 && (
                    <DifficultyLadderStrip
                      questions={drillQuestions}
                      currentIndex={drillIdx}
                      answers={drillAnswers}
                      heading={
                        rescueMode
                          ? `Bugünün videosundaki konudan ${drillQuestions.length} kurtarma sorusu · Kolay'dan Zirve'ye`
                          : `Bugünün videosundaki konudan ${drillQuestions.length} soru · Kolay'dan Zirve'ye`
                      }
                      onSelectIndex={(idx) => setDrillIdx(idx)}
                    />
                  )}

                  {currentDrillQ ? (
                    <QuestionCard
                      question={toCardItem(currentDrillQ)}
                      indexLabel={`${rescueMode ? "KURTARMA" : "DRILL"} ${drillIdx + 1}/${drillQuestions.length}`}
                      selectedChoice={drillAnswers[currentDrillQ.id] ?? null}
                      onSelect={handleDrillSelect}
                      onNext={handleDrillNext}
                      nextLabel={
                        drillIdx + 1 < drillQuestions.length
                          ? "Sonraki Soru"
                          : "Günü Tamamla ✓"
                      }
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => markStepDone("drill")}
                      className="erasmus-btn-primary px-4 py-2.5 font-mono-tech text-xs"
                    >
                      Günü Tamamla ✓
                    </button>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Gece & Yolculuk · Pasif Maruz Kalma (Ders dışı, kulak dolgunluğu) */}
      {dayPlan.immersionVideos && dayPlan.immersionVideos.length > 0 && (
        <section
          data-testid="today-immersion-card"
          className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 sm:p-5"
        >
          <div className="mb-3 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--erasmus-accent)]">
                <Headphones className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Gece &amp; Yolculuk · Pasif Maruz Kalma</span>
              </div>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Ders değil, zorunlu değil — otobüste veya uyumadan önce sadece İngilizce kulağını açık tut.
              </p>
            </div>

            {onOpenImmersionShelf && (
              <button
                type="button"
                onClick={onOpenImmersionShelf}
                data-testid="open-immersion-shelf-btn"
                className="erasmus-btn-secondary inline-flex min-h-[34px] shrink-0 items-center gap-1.5 px-2.5 font-mono-tech text-[11px]"
              >
                <span>42 Günlük Kütüphane</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="space-y-3">
            {dayPlan.immersionVideos.map((item) => {
              const resKey = getImmersionResourceKey(item.id);
              const listened = Boolean(dayProgress.resourceTicks[resKey]);
              return (
                <ImmersionItemCard
                  key={item.id}
                  item={item}
                  listened={listened}
                  onToggleListened={() => onToggleResourceTick(resKey)}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Günlük Kelime & Bağlaç SRS Kartları (5–8 Kartlık Kısa Adım) */}
      {vocabDeck.length > 0 && (
        <section
          data-testid="today-vocab-card"
          className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
        >
          <button
            type="button"
            onClick={() => setVocabOpen((prev) => !prev)}
            data-testid="today-vocab-toggle"
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--bg-elevated)]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <BookA className="h-4 w-4 shrink-0 text-[var(--erasmus-accent)]" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-sm font-medium text-[var(--ink-primary)]">
                  Günlük Kelime &amp; Bağlaç Kartları (Gün {dayPlan.day})
                </div>
                <div className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
                  {rescueMode ? "5 hızlı kart · ~2 dk" : "8 SRS kartı · EN → TR + Sınav İpucu (~3 dk)"}
                </div>
              </div>
            </div>
            {vocabOpen ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
            )}
          </button>

          {vocabOpen && (
            <div className="border-t border-[var(--border-hairline)] p-4">
              <VocabFlashcardsView
                deck={vocabDeck}
                vocabProgress={vocabProgress}
                currentDay={dayPlan.day}
                compact
                dailyLimit={rescueMode ? 5 : 8}
                onRateCard={onRateVocabCard}
              />
            </div>
          )}
        </section>
      )}

      {/* Zayıf Konu Radarı (Kompakt Özet) */}
      {weakSections.length > 0 && (
        <section
          data-testid="today-weak-radar"
          className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              <Target className="h-3.5 w-3.5 text-[var(--erasmus-danger)]" aria-hidden="true" />
              <span>Zayıf Konu Radarı (En Düşük 3 Bölüm)</span>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {weakSections.map((ws) => {
              const meta =
                ERASMUS_SECTION_META[ws.section as ErasmusSection];
              const label = meta?.shortLabelTr ?? ws.section;
              return (
                <div
                  key={ws.section}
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
                            : "text-[var(--erasmus-warn)]"
                        }
                      >
                        %{ws.accuracyPct}
                      </strong>{" "}
                      ({ws.correct}/{ws.total})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPracticeWeakSection(ws.section as ErasmusSection)}
                    className="erasmus-btn-secondary shrink-0 px-2.5 py-1 font-mono-tech text-[11px]"
                  >
                    Çalış
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
