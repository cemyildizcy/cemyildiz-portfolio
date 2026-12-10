"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  BookA,
  BookMarked,
  Layers,
  Target,
} from "lucide-react";
import type {
  ErasmusQuestion,
  ErasmusSection,
  MockExamPreset,
  MockExamPresetId,
} from "@/data/erasmus/types";
import { getTopicGroups } from "@/data/erasmus";
import {
  type ChoiceKey,
  computeEsoguExamScore,
  type ErasmusSettings,
  isMistakeDue,
  type MistakeEntry,
  type MockExamRecord,
  type VocabCard,
  type VocabProgressEntry,
  type VocabRating,
  type WeakSectionStat,
} from "@/lib/erasmus/engine";
import {
  DifficultyLadderStrip,
  QuestionCard,
} from "@/components/erasmus/QuestionCard";
import { VocabFlashcardsView } from "@/components/erasmus/VocabFlashcardsView";
import { CheckStampSvg } from "@/components/erasmus/CheckStampSvg";
import { SECTION_ORDER, toCardItem } from "./studio/studioShared";
import { TopicPracticePanel } from "./studio/TopicPracticePanel";
import { MockExamPanel } from "./studio/MockExamPanel";
import {
  MockExamRunner,
  type MockReviewFilter,
  type MockSessionState,
} from "./studio/MockExamRunner";
import { AutopsyPanel } from "./studio/AutopsyPanel";

export type StudioSubMode = "topic" | "mock" | "autopsy" | "vocab";

interface QuestionStudioViewProps {
  questions: ErasmusQuestion[];
  questionsById: Map<string, ErasmusQuestion>;
  mockPresets: MockExamPreset[];
  buildMockQuestions: (presetId: MockExamPresetId) => ErasmusQuestion[];
  activeMistakes: MistakeEntry[];
  resolvedMistakeCount: number;
  weakSections: WeakSectionStat[];
  vocabDeck: VocabCard[];
  vocabProgress: Record<string, VocabProgressEntry>;
  currentDay: number;
  mockHistory: MockExamRecord[];
  settings: ErasmusSettings;
  initialSectionDrill: ErasmusSection | null;
  initialMockPreset: MockExamPresetId | null;
  onRecordAttempt: (
    q: ErasmusQuestion,
    selected: ChoiceKey,
    usedHint: boolean,
    sourceMode: "studio" | "autopsy" | "mock_40" | "mock_53" | "mock_80",
  ) => void;
  onCompleteMockExam: (
    record: MockExamRecord,
    wrongQuestions: { q: ErasmusQuestion; selected: ChoiceKey | null }[],
  ) => void;
  onRateVocabCard: (cardId: string, rating: VocabRating) => void;
  onMockActiveChange?: (active: boolean) => void;
}

interface DrillSessionState {
  kind: "studio" | "autopsy";
  title: string;
  items: ErasmusQuestion[];
  index: number;
  answers: Record<string, ChoiceKey>;
  finished: boolean;
  isLadder?: boolean;
  ladderHeading?: string;
}

export function QuestionStudioView({
  questions,
  questionsById,
  mockPresets,
  buildMockQuestions,
  activeMistakes,
  resolvedMistakeCount,
  weakSections,
  vocabDeck,
  vocabProgress,
  currentDay,
  mockHistory,
  settings,
  initialSectionDrill,
  initialMockPreset,
  onRecordAttempt,
  onCompleteMockExam,
  onRateVocabCard,
  onMockActiveChange,
}: QuestionStudioViewProps) {
  const [subMode, setSubMode] = useState<StudioSubMode>(() =>
    initialMockPreset ? "mock" : "topic",
  );
  const [mockReviewFilter, setMockReviewFilter] =
    useState<MockReviewFilter>("all");

  // Active drill / autopsy runner state
  const [drillSession, setDrillSession] = useState<DrillSessionState | null>(
    () => {
      if (!initialSectionDrill) return null;
      const pool = questions
        .filter((q) => q.section === initialSectionDrill)
        .slice(0, 5);
      if (pool.length === 0) return null;
      const label =
        SECTION_ORDER.find((s) => s.id === initialSectionDrill)?.label ??
        initialSectionDrill;
      return {
        kind: "studio",
        title: `${label} · ${pool.length} Soru`,
        items: pool,
        index: 0,
        answers: {},
        finished: false,
      };
    },
  );

  // Active timed mock exam state
  const [mockSession, setMockSession] = useState<MockSessionState | null>(
    () => {
      if (!initialMockPreset) return null;
      const preset = mockPresets.find((p) => p.id === initialMockPreset);
      if (!preset) return null;
      const items = buildMockQuestions(initialMockPreset);
      return {
        preset,
        items,
        index: 0,
        answers: {},
        flagged: {},
        secondsLeft: preset.durationMinutes * 60,
        showBlankWarning: false,
        showExitConfirm: false,
        result: null,
      };
    },
  );

  const dueMistakes = useMemo(
    () => activeMistakes.filter((m) => isMistakeDue(m)),
    [activeMistakes],
  );
  const lockedMistakes = useMemo(
    () => activeMistakes.filter((m) => !isMistakeDue(m)),
    [activeMistakes],
  );

  const topicGroups = useMemo(() => getTopicGroups(questions), [questions]);

  const startPracticeSession = (config: {
    title: string;
    items: ErasmusQuestion[];
    isLadder?: boolean;
    ladderHeading?: string;
  }) => {
    if (config.items.length === 0) return;
    setMockSession(null);
    setSubMode("topic");
    setDrillSession({
      kind: "studio",
      title: config.title,
      items: config.items,
      index: 0,
      answers: {},
      finished: false,
      isLadder: config.isLadder,
      ladderHeading: config.ladderHeading,
    });
  };

  const startQuickSectionDrill = (section: ErasmusSection, count: number) => {
    const pool = questions.filter((q) => q.section === section);
    const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
    if (picked.length === 0) return;
    const label =
      SECTION_ORDER.find((s) => s.id === section)?.label ?? section;
    setMockSession(null);
    setDrillSession({
      kind: "studio",
      title: `${label} · ${picked.length} Soru`,
      items: picked,
      index: 0,
      answers: {},
      finished: false,
    });
  };

  const startMockExam = (presetId: MockExamPresetId) => {
    const preset = mockPresets.find((p) => p.id === presetId);
    if (!preset) return;
    const items = buildMockQuestions(presetId);
    setDrillSession(null);
    setSubMode("mock");
    setMockReviewFilter("all");
    setMockSession({
      preset,
      items,
      index: 0,
      answers: {},
      flagged: {},
      secondsLeft: preset.durationMinutes * 60,
      showBlankWarning: false,
      showExitConfirm: false,
      result: null,
    });
  };

  const startAutopsyRound = (entries: MistakeEntry[]) => {
    const items = entries
      .map((m) => questionsById.get(m.questionId))
      .filter((q): q is ErasmusQuestion => Boolean(q));
    if (items.length === 0) return;
    setMockSession(null);
    setSubMode("autopsy");
    setDrillSession({
      kind: "autopsy",
      title: `Yanlış Otopsisi · ${items.length} Soru`,
      items,
      index: 0,
      answers: {},
      finished: false,
    });
  };

  const isMockRunning = Boolean(mockSession && !mockSession.result);

  useEffect(() => {
    onMockActiveChange?.(isMockRunning);
  }, [isMockRunning, onMockActiveChange]);

  const finishMockExam = useCallback(
    (force = false) => {
      if (!mockSession || mockSession.result) return;
      const answeredCount = Object.keys(mockSession.answers).length;
      const blankCount = mockSession.items.length - answeredCount;
      if (blankCount > 0 && !force) {
        setMockSession((prev) =>
          prev
            ? { ...prev, showBlankWarning: true, showExitConfirm: false }
            : prev,
        );
        return;
      }

      let correctCount = 0;
      const breakdown: Record<string, { correct: number; total: number }> = {};
      const wrongQuestions: {
        q: ErasmusQuestion;
        selected: ChoiceKey | null;
      }[] = [];

      for (const q of mockSession.items) {
        const sel = mockSession.answers[q.id];
        const bucket = breakdown[q.section] ?? { correct: 0, total: 0 };
        bucket.total += 1;
        if (sel === q.answer) {
          correctCount += 1;
          bucket.correct += 1;
        } else {
          // Both wrong AND blank (!sel) questions enter the Mistake Autopsy Notebook
          wrongQuestions.push({ q, selected: sel ?? null });
        }
        breakdown[q.section] = bucket;
      }

      const estimatedScore = computeEsoguExamScore(
        correctCount,
        mockSession.items.length,
      );
      const durationSeconds = Math.max(
        1,
        mockSession.preset.durationMinutes * 60 - mockSession.secondsLeft,
      );

      const record: MockExamRecord = {
        id: `mock_${Date.now()}`,
        presetId: mockSession.preset.id,
        presetTitle: mockSession.preset.title,
        totalQuestions: mockSession.items.length,
        correctCount,
        estimatedScore,
        durationSeconds,
        breakdown,
        completedAt: new Date().toISOString(),
      };

      onCompleteMockExam(record, wrongQuestions);
      setMockReviewFilter(wrongQuestions.length > 0 ? "wrong" : "all");
      setMockSession((prev) =>
        prev
          ? {
              ...prev,
              showBlankWarning: false,
              showExitConfirm: false,
              result: record,
            }
          : prev,
      );
    },
    [mockSession, onCompleteMockExam],
  );

  // Mock exam countdown timer
  useEffect(() => {
    if (!isMockRunning) return;
    const timer = window.setInterval(() => {
      setMockSession((prev) => {
        if (!prev || prev.result) return prev;
        if (prev.secondsLeft <= 1) {
          return { ...prev, secondsLeft: 0 };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isMockRunning]);

  // Auto-submit when timer hits 0
  const autoFinishedRef = useRef(false);
  useEffect(() => {
    if (!mockSession || mockSession.result) {
      autoFinishedRef.current = false;
      return;
    }
    if (mockSession.secondsLeft === 0 && !autoFinishedRef.current) {
      autoFinishedRef.current = true;
      finishMockExam(true);
    }
  }, [finishMockExam, mockSession]);

  // --- ACTIVE TIMED MOCK EXAM RUNNER ---
  if (mockSession) {
    return (
      <MockExamRunner
        session={mockSession}
        settings={settings}
        dueMistakes={dueMistakes}
        reviewFilter={mockReviewFilter}
        onChangeReviewFilter={setMockReviewFilter}
        onUpdateSession={setMockSession}
        onFinish={finishMockExam}
        onExit={() => setMockSession(null)}
        onStartAutopsyDue={() => startAutopsyRound(dueMistakes)}
      />
    );
  }

  // --- ACTIVE PRACTICE / AUTOPSY RUNNER ---
  if (drillSession) {
    if (drillSession.finished) {
      const correctCount = drillSession.items.filter(
        (q) => drillSession.answers[q.id] === q.answer,
      ).length;
      const pct = Math.round(
        (correctCount / Math.max(1, drillSession.items.length)) * 100,
      );
      return (
        <div className="erasmus-step-enter rounded-[2px] border border-[var(--status-live)] bg-[var(--bg-elevated)] p-5">
          <div className="flex items-start gap-3">
            <CheckStampSvg size={28} />
            <div>
              <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--status-live)]">
                {drillSession.title} · Tamamlandı
              </div>
              <h2 className="font-display mt-0.5 text-lg font-medium text-[var(--ink-primary)] tabular-nums">
                {correctCount} / {drillSession.items.length} Doğru (%{pct})
              </h2>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Yanlış yaptığın sorular otomatik olarak Yanlış Otopsisi&apos;ne
                eklendi.
              </p>
            </div>
          </div>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setDrillSession(null)}
              className="erasmus-btn-primary min-h-[42px] px-5 font-mono-tech text-xs font-medium"
            >
              Stüdyoya Dön
            </button>
          </div>
        </div>
      );
    }

    const q = drillSession.items[drillSession.index];
    const mistakeEntry = activeMistakes.find((m) => m.questionId === q?.id);

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5">
          <button
            type="button"
            onClick={() => setDrillSession(null)}
            className="inline-flex min-h-[34px] items-center gap-1.5 font-mono-tech text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Stüdyo</span>
          </button>
          <span className="truncate font-mono-tech text-xs font-medium text-[var(--ink-primary)]">
            {drillSession.title}
          </span>
          <span className="shrink-0 font-mono-tech text-xs tabular-nums text-[var(--ink-muted)]">
            {drillSession.index + 1}/{drillSession.items.length}
          </span>
        </div>

        {drillSession.isLadder && drillSession.items.length > 0 && (
          <DifficultyLadderStrip
            questions={drillSession.items}
            currentIndex={drillSession.index}
            answers={drillSession.answers}
            heading={
              drillSession.ladderHeading ??
              `${drillSession.title} · Kolay'dan Zor'a`
            }
            onSelectIndex={(idx) =>
              setDrillSession((prev) => (prev ? { ...prev, index: idx } : prev))
            }
          />
        )}

        {q && (
          <QuestionCard
            question={toCardItem(q)}
            indexLabel={`${drillSession.kind === "autopsy" ? "OTOPSİ" : "PRATİK"} ${drillSession.index + 1}/${drillSession.items.length}`}
            selectedChoice={drillSession.answers[q.id] ?? null}
            masteryStreak={
              drillSession.kind === "autopsy"
                ? mistakeEntry?.masteryStreak ?? 0
                : undefined
            }
            onSelect={(choice, usedHint) => {
              setDrillSession((prev) =>
                prev
                  ? { ...prev, answers: { ...prev.answers, [q.id]: choice } }
                  : prev,
              );
              onRecordAttempt(q, choice, usedHint, drillSession.kind);
            }}
            onNext={() => {
              if (drillSession.index + 1 < drillSession.items.length) {
                setDrillSession((prev) =>
                  prev ? { ...prev, index: prev.index + 1 } : prev,
                );
              } else {
                setDrillSession((prev) =>
                  prev ? { ...prev, finished: true } : prev,
                );
              }
            }}
            nextLabel={
              drillSession.index + 1 < drillSession.items.length
                ? "Sonraki Soru"
                : "Seti Bitir"
            }
          />
        )}
      </div>
    );
  }

  // --- OPTIONAL SECONDARY VOCAB DECK VIEW ---
  if (subMode === "vocab") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5">
          <button
            type="button"
            onClick={() => setSubMode("topic")}
            className="inline-flex min-h-[34px] items-center gap-1.5 font-mono-tech text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Stüdyoya Dön</span>
          </button>
          <span className="font-mono-tech text-xs font-medium text-[var(--ink-primary)]">
            Kelime &amp; Bağlaç Kartları ({vocabDeck.length})
          </span>
        </div>

        <VocabFlashcardsView
          deck={vocabDeck}
          vocabProgress={vocabProgress}
          currentDay={currentDay}
          onRateCard={onRateVocabCard}
        />
      </div>
    );
  }

  // --- STUDIO LANDING VIEW (3 CRYSTAL-CLEAR PRIMARY MODES) ---
  const PRIMARY_MODES: {
    id: "topic" | "mock" | "autopsy";
    title: string;
    subtitle: string;
    badge?: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: "topic",
      title: "Konu Pratiği",
      subtitle:
        "Seçtiğin konu ve zorlukta anında 10'lu pratik seti başlat.",
      icon: Layers,
    },
    {
      id: "mock",
      title: "Tam Deneme Sınavı",
      subtitle:
        "Gerçek ESOGÜ çıkmış denemelerini süre tutarak çöz, puanını gör.",
      badge: `${mockPresets.length} Sınav`,
      icon: Target,
    },
    {
      id: "autopsy",
      title: "Yanlış Otopsisi",
      subtitle:
        "Hatalı sorularını akıllı tekrarla temizle, zayıf konularını kapat.",
      badge:
        dueMistakes.length > 0
          ? `${dueMistakes.length} Bugün`
          : activeMistakes.length > 0
            ? `${activeMistakes.length} Aktif`
            : undefined,
      icon: BookMarked,
    },
  ];

  return (
    <div className="space-y-5">
      {/* 3 Ana Mod Seçici */}
      <div className="space-y-2">
        <div className="grid gap-2.5 sm:grid-cols-3">
          {PRIMARY_MODES.map((mode) => {
            const Icon = mode.icon;
            const active = subMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setSubMode(mode.id)}
                data-testid={`studio-mode-${mode.id}`}
                aria-pressed={active}
                className="flex min-h-[88px] flex-col justify-between rounded-[2px] border p-3.5 text-left transition-colors"
                style={{
                  borderColor: active
                    ? "var(--erasmus-accent)"
                    : "var(--border-hairline)",
                  backgroundColor: active
                    ? "var(--bg-elevated)"
                    : "var(--bg-surface)",
                  boxShadow: active
                    ? "inset 0 2px 0 0 var(--erasmus-accent)"
                    : "none",
                }}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active
                          ? "text-[var(--erasmus-accent)]"
                          : "text-[var(--ink-muted)]"
                      }`}
                    />
                    <span className="font-display text-sm font-semibold text-[var(--ink-primary)]">
                      {mode.title}
                    </span>
                  </div>
                  {mode.badge && (
                    <span
                      className="shrink-0 rounded-[2px] border px-1.5 py-0.5 font-mono-tech text-[10px] tabular-nums"
                      style={{
                        borderColor:
                          mode.id === "autopsy" && dueMistakes.length > 0
                            ? "var(--erasmus-accent)"
                            : "var(--border-hairline)",
                        color:
                          mode.id === "autopsy" && dueMistakes.length > 0
                            ? "var(--erasmus-accent)"
                            : "var(--ink-muted)",
                      }}
                    >
                      {mode.badge}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-snug text-[var(--ink-muted)]">
                  {mode.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {vocabDeck.length > 0 && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setSubMode("vocab")}
              data-testid="studio-mode-vocab"
              className="inline-flex min-h-[32px] items-center gap-1.5 font-mono-tech text-[11px] text-[var(--ink-muted)] transition-colors hover:text-[var(--erasmus-accent)]"
            >
              <BookA className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kelime &amp; Bağlaç Kartları ({vocabDeck.length}) →</span>
            </button>
          </div>
        )}
      </div>

      {/* 1) KONU PRATİĞİ */}
      {subMode === "topic" && (
        <TopicPracticePanel
          questions={questions}
          topicGroups={topicGroups}
          onStartPractice={startPracticeSession}
        />
      )}

      {/* 2) TAM DENEME SINAVI */}
      {subMode === "mock" && (
        <MockExamPanel
          mockPresets={mockPresets}
          mockHistory={mockHistory}
          onStartMock={startMockExam}
        />
      )}

      {/* 3) YANLIŞ OTOPSİSİ (AKILLI TEKRAR + ZAYIF KONU RADARI) */}
      {subMode === "autopsy" && (
        <AutopsyPanel
          questionsById={questionsById}
          activeMistakes={activeMistakes}
          dueMistakes={dueMistakes}
          lockedMistakes={lockedMistakes}
          resolvedMistakeCount={resolvedMistakeCount}
          weakSections={weakSections}
          onStartAutopsy={startAutopsyRound}
          onQuickSectionDrill={startQuickSectionDrill}
        />
      )}
    </div>
  );
}
