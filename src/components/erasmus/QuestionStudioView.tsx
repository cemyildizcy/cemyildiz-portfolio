"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BookA,
  BookMarked,
  Check,
  Clock,
  Flag,
  Layers,
  Lock,
  Play,
  RotateCcw,
  Target,
  X,
} from "lucide-react";
import type {
  ErasmusQuestion,
  ErasmusSection,
  MockExamPreset,
  MockExamPresetId,
  QuestionDifficulty,
} from "@/data/erasmus/types";
import {
  ERASMUS_SECTION_META,
  getQuestionsByTopicSorted,
  getTopicGroups,
} from "@/data/erasmus";
import {
  type ChoiceKey,
  computeEsoguExamScore,
  computePlacementScore,
  type ErasmusSettings,
  getCefrBand,
  isMistakeDue,
  type MistakeEntry,
  type MockExamRecord,
  type VocabCard,
  type VocabProgressEntry,
  type VocabRating,
  type WeakSectionStat,
} from "@/lib/erasmus/engine";
import {
  DIFFICULTY_BADGE_STYLES,
  DifficultyLadderStrip,
  QuestionCard,
  type QuestionCardItem,
} from "@/components/erasmus/QuestionCard";
import { VocabFlashcardsView } from "@/components/erasmus/VocabFlashcardsView";
import { CheckStampSvg } from "@/components/erasmus/CheckStampSvg";

export type StudioSubMode = "topic" | "mock" | "autopsy" | "vocab";
type MockReviewFilter = "all" | "wrong" | "blank" | "correct";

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

const SECTION_ORDER: { id: ErasmusSection; label: string; weight: string }[] = [
  { id: "cloze_test", label: "Cloze Test", weight: "40s · 50p" },
  { id: "reading_comprehension", label: "Reading", weight: "13s · 16.25p" },
  { id: "closest_meaning", label: "Closest Meaning", weight: "5s · 6.25p" },
  { id: "situation", label: "Situation", weight: "5s · 6.25p" },
  { id: "sentence_completion", label: "Sentence Completion", weight: "4s · 5p" },
  { id: "dialogue_completion", label: "Dialogue", weight: "4s · 5p" },
  { id: "paragraph_completion", label: "Paragraph Completion", weight: "3s · 3.75p" },
  { id: "translation_en_to_tr", label: "Translation EN→TR", weight: "2s · 2.5p" },
  { id: "translation_tr_to_en", label: "Translation TR→EN", weight: "2s · 2.5p" },
  { id: "irrelevant_sentence", label: "Irrelevant Sentence", weight: "2s · 2.5p" },
];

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

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatRemainingLock(nextReviewAt?: string | null): string | null {
  if (!nextReviewAt) return null;
  const diffMs = Date.parse(nextReviewAt) - Date.now();
  if (!Number.isFinite(diffMs) || diffMs <= 0) return null;
  const totalMin = Math.ceil(diffMs / 60_000);
  if (totalMin < 60) return `${totalMin} dk sonra açılır`;
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  return mins > 0 ? `${hours}s ${mins}dk sonra` : `${hours} saat sonra`;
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
  const [topicDrillKind, setTopicDrillKind] = useState<"ladder" | "section">(() =>
    initialSectionDrill ? "section" : "ladder",
  );
  const [topicFilter, setTopicFilter] = useState("");
  const [autopsyScope, setAutopsyScope] = useState<"due" | "all">("due");
  const [autopsySectionFilter, setAutopsySectionFilter] = useState<string>("all");
  const [mockReviewFilter, setMockReviewFilter] = useState<MockReviewFilter>("all");

  // Active drill / autopsy runner state
  const [drillSession, setDrillSession] = useState<{
    kind: "studio" | "autopsy";
    title: string;
    items: ErasmusQuestion[];
    index: number;
    answers: Record<string, ChoiceKey>;
    finished: boolean;
    isLadder?: boolean;
    ladderHeading?: string;
  } | null>(() => {
    if (!initialSectionDrill) return null;
    const pool = questions.filter((q) => q.section === initialSectionDrill).slice(0, 5);
    if (pool.length === 0) return null;
    const label = SECTION_ORDER.find((s) => s.id === initialSectionDrill)?.label ?? initialSectionDrill;
    return {
      kind: "studio",
      title: `${label} · ${pool.length} Soru`,
      items: pool,
      index: 0,
      answers: {},
      finished: false,
    };
  });

  // Active timed mock exam state
  const [mockSession, setMockSession] = useState<{
    preset: MockExamPreset;
    items: ErasmusQuestion[];
    index: number;
    answers: Record<string, ChoiceKey>;
    flagged: Record<string, boolean>;
    secondsLeft: number;
    showBlankWarning: boolean;
    showExitConfirm: boolean;
    result: MockExamRecord | null;
  } | null>(() => {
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
  });

  const sectionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const q of questions) {
      counts[q.section] = (counts[q.section] ?? 0) + 1;
    }
    return counts;
  }, [questions]);

  const clozeSplit = useMemo(() => {
    let withPassage = 0;
    let withoutPassage = 0;
    for (const q of questions) {
      if (q.section !== "cloze_test") continue;
      if (q.passage && q.passage.trim().length > 0) withPassage += 1;
      else withoutPassage += 1;
    }
    return { withPassage, withoutPassage };
  }, [questions]);

  const dueMistakes = useMemo(
    () => activeMistakes.filter((m) => isMistakeDue(m)),
    [activeMistakes],
  );
  const lockedMistakes = useMemo(
    () => activeMistakes.filter((m) => !isMistakeDue(m)),
    [activeMistakes],
  );

  const autopsyAvailableSections = useMemo(() => {
    const set = new Set<string>();
    for (const m of activeMistakes) set.add(m.section);
    return Array.from(set);
  }, [activeMistakes]);

  const filteredAutopsyMistakes = useMemo(() => {
    const base = autopsyScope === "due" ? dueMistakes : activeMistakes;
    if (autopsySectionFilter === "all") return base;
    return base.filter((m) => m.section === autopsySectionFilter);
  }, [activeMistakes, autopsyScope, autopsySectionFilter, dueMistakes]);

  const topicGroups = useMemo(() => getTopicGroups(questions), [questions]);

  const filteredTopicGroups = useMemo(() => {
    const q = topicFilter.trim().toLocaleLowerCase("tr");
    if (!q) return topicGroups;
    return topicGroups.filter(
      (g) =>
        g.labelTr.toLocaleLowerCase("tr").includes(q) ||
        g.slug.toLowerCase().includes(q),
    );
  }, [topicFilter, topicGroups]);

  const startTopicLadder = (topicSlug: string, officialOnly = false) => {
    const sorted = getQuestionsByTopicSorted(topicSlug, questions);
    const items = officialOnly ? sorted.filter((q) => q.isOfficialPast) : sorted;
    if (items.length === 0) return;
    const label = items[0]?.topicLabelTr ?? topicSlug;
    setMockSession(null);
    setSubMode("topic");
    setDrillSession({
      kind: "studio",
      title: `${label} · ${officialOnly ? "Yalnız Çıkmış" : "Kolay → Zor"} (${items.length} Soru)`,
      items,
      index: 0,
      answers: {},
      finished: false,
      isLadder: true,
      ladderHeading: `${label} · ${items.length} soru · Kolay'dan Zirve'ye (Seviye 1 → 4)`,
    });
  };

  const startSectionDrill = (
    section: ErasmusSection,
    count: number,
    clozeFilter: "all" | "passage" | "grammar" = "all",
  ) => {
    let pool = questions.filter((q) => q.section === section);
    if (section === "cloze_test" && clozeFilter === "passage") {
      pool = pool.filter((q) => Boolean(q.passage && q.passage.trim().length > 0));
    } else if (section === "cloze_test" && clozeFilter === "grammar") {
      pool = pool.filter((q) => !q.passage || q.passage.trim().length === 0);
    }
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
    if (shuffled.length === 0) return;
    const baseLabel = SECTION_ORDER.find((s) => s.id === section)?.label ?? section;
    const label =
      section === "cloze_test" && clozeFilter === "passage"
        ? "Pasajlı Cloze Test"
        : section === "cloze_test" && clozeFilter === "grammar"
          ? "Temel Gramer / Kelime Pratiği"
          : baseLabel;
    setMockSession(null);
    setSubMode("topic");
    setDrillSession({
      kind: "studio",
      title: `${label} · ${shuffled.length} Soru`,
      items: shuffled,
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

  const startAutopsyRound = (entriesOverride?: MistakeEntry[]) => {
    const source = entriesOverride ?? filteredAutopsyMistakes;
    const items = source
      .map((m) => questionsById.get(m.questionId))
      .filter((q): q is ErasmusQuestion => Boolean(q));
    if (items.length === 0) return;
    setMockSession(null);
    setSubMode("autopsy");
    setDrillSession({
      kind: "autopsy",
      title: `Yanlış Otopsisi Turu · ${items.length} Soru`,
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
          prev ? { ...prev, showBlankWarning: true, showExitConfirm: false } : prev,
        );
        return;
      }

      let correctCount = 0;
      const breakdown: Record<string, { correct: number; total: number }> = {};
      const wrongQuestions: { q: ErasmusQuestion; selected: ChoiceKey | null }[] = [];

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

      const estimatedScore = computeEsoguExamScore(correctCount, mockSession.items.length);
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
          ? { ...prev, showBlankWarning: false, showExitConfirm: false, result: record }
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
    if (mockSession.result) {
      const r = mockSession.result;
      const placement = computePlacementScore(
        r.estimatedScore,
        settings.gno4,
        settings.afadBonus,
      );
      const cefr = getCefrBand(r.estimatedScore);

      const reviewRows = mockSession.items.map((q, idx) => {
        const sel = mockSession.answers[q.id] ?? null;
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
        mockReviewFilter === "all"
          ? reviewRows
          : reviewRows.filter((row) => row.status === mockReviewFilter);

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
                  {r.correctCount} / {r.totalQuestions} Doğru · Tahmini Dil: {r.estimatedScore}p ({cefr})
                </h2>
                <p className="mt-1 font-mono-tech text-xs text-[var(--ink-muted)] tabular-nums">
                  {settings.afadBonus ? "AFAD +10 ile " : ""}Yerleştirme:{" "}
                  <strong className="text-[var(--ink-primary)]">{placement.toFixed(2)}p</strong> · Yanlış:{" "}
                  <strong className="text-[var(--erasmus-danger)]">{reviewCounts.wrong}</strong> · Boş:{" "}
                  <strong className="text-[var(--erasmus-warn)]">{reviewCounts.blank}</strong> · Süre:{" "}
                  {formatTimer(r.durationSeconds)}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-2 border-t border-[var(--border-hairline)] pt-4 sm:grid-cols-2">
              {Object.entries(r.breakdown).map(([sec, stat]) => {
                const label = SECTION_ORDER.find((s) => s.id === sec)?.label ?? sec;
                const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
                return (
                  <div
                    key={sec}
                    className="flex items-center justify-between rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tech text-xs"
                  >
                    <span className="text-[var(--ink-primary)]">{label}</span>
                    <span className="tabular-nums text-[var(--ink-muted)]">
                      <strong className={pct >= 65 ? "text-[var(--status-live)]" : "text-[var(--erasmus-accent)]"}>
                        {stat.correct}/{stat.total}
                      </strong>{" "}
                      ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setMockSession(null)}
                className="erasmus-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 px-4 font-mono-tech text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Stüdyoya Dön</span>
              </button>
              {dueMistakes.length > 0 && (
                <button
                  type="button"
                  onClick={() => startAutopsyRound(dueMistakes)}
                  className="erasmus-btn-primary inline-flex min-h-[40px] items-center gap-1.5 px-4 font-mono-tech text-xs"
                >
                  <span>Otopsi Defterine Geç ({dueMistakes.length} Vadesi Gelen)</span>
                </button>
              )}
            </div>
          </div>

          {/* Soru-Soru Detaylı İnceleme (Doğru / Yanlış / Boş + Tüm Şıklar + Türkçe Açıklama) */}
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
                  Yanlış ve boş bırakılan sorular otomatik olarak Otopsi Defteri&apos;ne eklendi.
                </p>
              </div>
              <div className="flex flex-wrap gap-1">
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
                    onClick={() => setMockReviewFilter(f.id)}
                    data-testid={`mock-review-filter-${f.id}`}
                    className="rounded-[2px] border px-2.5 py-1 font-mono-tech text-[11px] transition-colors"
                    style={{
                      borderColor:
                        mockReviewFilter === f.id
                          ? "var(--erasmus-accent)"
                          : "var(--border-hairline)",
                      backgroundColor:
                        mockReviewFilter === f.id
                          ? "var(--erasmus-accent-soft)"
                          : "var(--bg-elevated)",
                      color:
                        mockReviewFilter === f.id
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
                          Q{idx + 1}
                        </span>
                        <span className="text-[var(--ink-muted)]">
                          {q.section === "cloze_test"
                            ? q.passage
                              ? "Pasajlı Cloze Test"
                              : "Temel Gramer / Kelime Pratiği"
                            : q.sectionLabelTr}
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
                                <Check className="h-3.5 w-3.5 text-[var(--status-live)]" aria-hidden="true" />
                              ) : isSelected ? (
                                <X className="h-3.5 w-3.5 text-[var(--erasmus-danger)]" aria-hidden="true" />
                              ) : (
                                key
                              )}
                            </span>
                            <span className="text-[var(--ink-primary)]">
                              <strong className="font-mono-tech">{key})</strong> {q.options[key]}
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

    const currentQ = mockSession.items[mockSession.index];
    const answeredCount = Object.keys(mockSession.answers).length;
    const blankCount = mockSession.items.length - answeredCount;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setMockSession((prev) =>
                  prev
                    ? { ...prev, showExitConfirm: true, showBlankWarning: false }
                    : prev,
                )
              }
              data-testid="mock-back-btn"
              className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              aria-label="Denemeden çık"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div>
              <div className="font-mono-tech text-xs font-semibold text-[var(--ink-primary)]">
                {mockSession.preset.title}
              </div>
              <div className="font-mono-tech text-[11px] text-[var(--ink-muted)] tabular-nums">
                Cevaplanan: {answeredCount}/{mockSession.items.length}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-mono-tech text-xs font-semibold tabular-nums text-[var(--ink-primary)]">
              <Clock className="h-3.5 w-3.5 text-[var(--erasmus-accent)]" aria-hidden="true" />
              <span>{formatTimer(mockSession.secondsLeft)}</span>
            </div>
            <button
              type="button"
              onClick={() => finishMockExam(false)}
              data-testid="finish-mock-btn"
              className="erasmus-btn-primary min-h-[38px] px-3.5 font-mono-tech text-xs font-medium"
            >
              Sınavı Bitir
            </button>
          </div>
        </div>

        {mockSession.showExitConfirm && (
          <div
            role="alert"
            data-testid="mock-exit-confirm-banner"
            className="erasmus-autopsy-enter flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[var(--erasmus-danger)] bg-[var(--erasmus-danger-soft)] p-3.5 text-xs text-[var(--ink-primary)]"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--erasmus-danger)]" aria-hidden="true" />
              <span>
                <strong>Aktif deneme devam ediyor!</strong> Çıkarsan bu denemedeki mevcut cevapların kaydedilmeden kapanır.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setMockSession((prev) => (prev ? { ...prev, showExitConfirm: false } : prev))
                }
                className="erasmus-btn-secondary px-3 py-1.5 font-mono-tech text-xs"
              >
                Denemeye Devam Et
              </button>
              <button
                type="button"
                onClick={() => setMockSession(null)}
                data-testid="confirm-exit-mock-btn"
                className="rounded-[2px] border border-[var(--erasmus-danger)] bg-[var(--erasmus-danger)] px-3 py-1.5 font-mono-tech text-xs font-medium text-white"
              >
                Denemeden Çık
              </button>
            </div>
          </div>
        )}

        {mockSession.showBlankWarning && (
          <div
            role="alert"
            data-testid="blank-warning-banner"
            className="erasmus-autopsy-enter flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[var(--erasmus-warn)] bg-[var(--erasmus-warn-soft)] p-3.5 text-xs text-[var(--ink-primary)]"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--erasmus-warn)]" aria-hidden="true" />
              <span>
                <strong>{blankCount} soru boş!</strong> ESOGÜ&apos;de yanlış doğruyu götürmez — boş bırakma.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setMockSession((prev) => (prev ? { ...prev, showBlankWarning: false } : prev))
                }
                className="erasmus-btn-secondary px-3 py-1.5 font-mono-tech text-xs"
              >
                Boşlara Dön
              </button>
              <button
                type="button"
                onClick={() => finishMockExam(true)}
                className="erasmus-btn-primary px-3 py-1.5 font-mono-tech text-xs"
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
              indexLabel={`Q${mockSession.index + 1}/${mockSession.items.length}`}
              selectedChoice={mockSession.answers[currentQ.id] ?? null}
              hideFeedback
              onSelect={(choice) =>
                setMockSession((prev) =>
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
                  setMockSession((prev) =>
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
                className="erasmus-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 px-3 font-mono-tech text-xs"
              >
                <Flag
                  className="h-3.5 w-3.5"
                  style={{
                    color: mockSession.flagged[currentQ.id]
                      ? "var(--erasmus-warn)"
                      : "var(--ink-muted)",
                  }}
                  aria-hidden="true"
                />
                <span>{mockSession.flagged[currentQ.id] ? "İşaretli" : "İşaretle"}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={mockSession.index === 0}
                  onClick={() =>
                    setMockSession((prev) =>
                      prev ? { ...prev, index: Math.max(0, prev.index - 1) } : prev,
                    )
                  }
                  className="erasmus-btn-secondary min-h-[38px] px-3 font-mono-tech text-xs disabled:opacity-40"
                >
                  ← Önceki
                </button>
                <button
                  type="button"
                  disabled={mockSession.index + 1 >= mockSession.items.length}
                  onClick={() =>
                    setMockSession((prev) =>
                      prev
                        ? {
                            ...prev,
                            index: Math.min(prev.items.length - 1, prev.index + 1),
                          }
                        : prev,
                    )
                  }
                  className="erasmus-btn-primary min-h-[38px] px-3.5 font-mono-tech text-xs disabled:opacity-40"
                >
                  Sonraki →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Soru Navigasyon Izgarası */}
        <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
          <div className="mb-2 font-mono-tech text-[11px] uppercase text-[var(--ink-muted)]">
            Soru Haritası
          </div>
          <div className="grid grid-cols-10 gap-1 sm:grid-cols-16">
            {mockSession.items.map((q, idx) => {
              const isCurr = idx === mockSession.index;
              const isAns = Boolean(mockSession.answers[q.id]);
              const isFlag = Boolean(mockSession.flagged[q.id]);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() =>
                    setMockSession((prev) => (prev ? { ...prev, index: idx } : prev))
                  }
                  className="h-7 rounded-[2px] border font-mono-tech text-[11px] tabular-nums"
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

  // --- ACTIVE DRILL / AUTOPSY RUNNER ---
  if (drillSession) {
    if (drillSession.finished) {
      const correctCount = drillSession.items.filter(
        (q) => drillSession.answers[q.id] === q.answer,
      ).length;
      return (
        <div className="erasmus-step-enter rounded-[2px] border border-[var(--status-live)] bg-[var(--bg-elevated)] p-5">
          <div className="flex items-start gap-3">
            <CheckStampSvg size={28} />
            <div>
              <div className="font-mono-tech text-[11px] uppercase text-[var(--status-live)]">
                {drillSession.title} · Tamamlandı
              </div>
              <h2 className="font-display mt-0.5 text-lg font-medium text-[var(--ink-primary)] tabular-nums">
                {correctCount} / {drillSession.items.length} Doğru (
                {Math.round((correctCount / Math.max(1, drillSession.items.length)) * 100)}%)
              </h2>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Yanlış yapılan sorular otomatik olarak Otopsi Defteri&apos;ne (2× ardışık doğru kuralı) kaydedildi.
              </p>
            </div>
          </div>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setDrillSession(null)}
              className="erasmus-btn-primary min-h-[40px] px-4 font-mono-tech text-xs"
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
            className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Stüdyo</span>
          </button>
          <span className="font-mono-tech text-xs font-medium text-[var(--ink-primary)]">
            {drillSession.title}
          </span>
          <span className="font-mono-tech text-xs tabular-nums text-[var(--ink-muted)]">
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
              `${drillSession.title} · Kolay'dan Zirve'ye`
            }
            onSelectIndex={(idx) =>
              setDrillSession((prev) => (prev ? { ...prev, index: idx } : prev))
            }
          />
        )}

        {q && (
          <QuestionCard
            question={toCardItem(q)}
            indexLabel={`${drillSession.kind === "autopsy" ? "OTOPSİ" : "DRILL"} ${drillSession.index + 1}/${drillSession.items.length}`}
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
                setDrillSession((prev) => (prev ? { ...prev, finished: true } : prev));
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

  // --- STUDIO LANDING VIEW ---
  return (
    <div className="space-y-4">
      {/* Zayıf Konu Radarı (En Düşük Doğruluk Oranlı 3 Bölüm) */}
      <section
        data-testid="studio-weak-radar"
        className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5"
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            <Target className="h-3.5 w-3.5 text-[var(--erasmus-danger)]" aria-hidden="true" />
            <span>Zayıf Konu Radarı</span>
          </div>
          <span className="font-mono-tech text-[10px] text-[var(--ink-muted)]">
            En düşük doğruluk oranlı 3 bölüm
          </span>
        </div>

        {weakSections.length === 0 ? (
          <p className="font-mono-tech text-xs text-[var(--ink-muted)]">
            İlk sorularını çözdüğünde en zayıf 3 sınav bölümün burada otomatik sıralanır.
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
                      ({ws.correct}/{ws.total})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => startSectionDrill(ws.section as ErasmusSection, 5)}
                    data-testid={`weak-section-drill-${ws.section}`}
                    className="erasmus-btn-primary shrink-0 px-2.5 py-1 font-mono-tech text-[11px]"
                  >
                    5 Soru
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Alt Sekme Seçici (4 Sekme) */}
      <div className="grid grid-cols-2 gap-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 sm:grid-cols-4">
        {[
          { id: "topic" as const, label: "Konu & Bölüm", icon: Layers },
          { id: "mock" as const, label: "Süreli Deneme", icon: Target },
          {
            id: "autopsy" as const,
            label: `Otopsi (${dueMistakes.length}/${activeMistakes.length})`,
            icon: BookMarked,
          },
          {
            id: "vocab" as const,
            label: `Kelime (${vocabDeck.length})`,
            icon: BookA,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubMode(tab.id)}
              data-testid={`studio-mode-${tab.id}`}
              className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-[2px] border px-2 font-mono-tech text-xs font-medium transition-colors"
              style={{
                borderColor: active ? "var(--erasmus-accent)" : "transparent",
                backgroundColor: active ? "var(--bg-elevated)" : "transparent",
                color: active ? "var(--ink-primary)" : "var(--ink-muted)",
              }}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1) KONUYA GÖRE ÇIKMIŞLAR (KOLAY -> ZOR) & SINAV BÖLÜMLERİ */}
      {subMode === "topic" && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              onClick={() => setTopicDrillKind("ladder")}
              data-testid="studio-topic-ladder-btn"
              className="min-h-[38px] rounded-[2px] border px-2.5 font-mono-tech text-xs font-medium transition-colors"
              style={{
                borderColor:
                  topicDrillKind === "ladder" ? "var(--erasmus-accent)" : "transparent",
                backgroundColor:
                  topicDrillKind === "ladder" ? "var(--bg-elevated)" : "transparent",
                color:
                  topicDrillKind === "ladder"
                    ? "var(--ink-primary)"
                    : "var(--ink-muted)",
              }}
            >
              Konuya Göre Çıkmışlar (Kolay → Zor)
            </button>
            <button
              type="button"
              onClick={() => setTopicDrillKind("section")}
              data-testid="studio-section-drill-btn"
              className="min-h-[38px] rounded-[2px] border px-2.5 font-mono-tech text-xs font-medium transition-colors"
              style={{
                borderColor:
                  topicDrillKind === "section" ? "var(--erasmus-accent)" : "transparent",
                backgroundColor:
                  topicDrillKind === "section" ? "var(--bg-elevated)" : "transparent",
                color:
                  topicDrillKind === "section"
                    ? "var(--ink-primary)"
                    : "var(--ink-muted)",
              }}
            >
              Sınav Bölümleri ({SECTION_ORDER.length} Bölüm)
            </button>
          </div>

          {topicDrillKind === "ladder" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5">
                <div className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
                  <strong className="text-[var(--ink-primary)]">
                    {topicGroups.length} Konu
                  </strong>{" "}
                  · Seçtiğin konudaki tüm çıkmış ve kademeli sorular{" "}
                  <strong className="text-[var(--ink-primary)]">
                    Seviye 1 → Seviye 4
                  </strong>{" "}
                  sırasıyla gelir.
                </div>
                <input
                  type="search"
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  placeholder="Konu ara (Simple Present, Bağlaç, Passive...)"
                  aria-label="Konu ara"
                  data-testid="topic-search-input"
                  className="min-h-[34px] w-full rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 font-mono-tech text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] sm:w-64"
                />
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {filteredTopicGroups.map((group) => {
                  const practiceCount = group.totalCount - group.officialCount;
                  return (
                    <div
                      key={group.slug}
                      data-testid={`topic-card-${group.slug}`}
                      className="flex flex-col justify-between rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-sm font-medium text-[var(--ink-primary)]">
                            {group.labelTr}
                          </h3>
                          <span className="shrink-0 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[11px] tabular-nums text-[var(--ink-primary)]">
                            {group.totalCount} soru
                          </span>
                        </div>

                        <div className="mt-1 font-mono-tech text-[11px] text-[var(--ink-muted)] tabular-nums">
                          {group.officialCount} çıkmış
                          {practiceCount > 0 ? ` · ${practiceCount} kademeli pratik` : ""}
                        </div>

                        {/* Seviye 1 -> 4 Dağılım Şeridi */}
                        <div className="mt-2.5 flex flex-wrap gap-1 font-mono-tech text-[10px] tabular-nums">
                          {([1, 2, 3, 4] as QuestionDifficulty[]).map((lvl) => {
                            const count = group.difficultyCounts[lvl] ?? 0;
                            const st = DIFFICULTY_BADGE_STYLES[lvl];
                            return (
                              <span
                                key={lvl}
                                className="rounded-[2px] border px-1.5 py-0.5"
                                style={{
                                  borderColor:
                                    count > 0 ? st.colorVar : "var(--border-hairline)",
                                  backgroundColor:
                                    count > 0 ? st.softVar : "var(--bg-surface)",
                                  color: count > 0 ? st.colorVar : "var(--ink-muted)",
                                  opacity: count > 0 ? 1 : 0.45,
                                }}
                              >
                                S{lvl}: {count}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => startTopicLadder(group.slug, false)}
                          data-testid={`start-topic-${group.slug}`}
                          className="erasmus-btn-primary flex-1 min-h-[36px] px-2.5 font-mono-tech text-xs font-medium"
                        >
                          Kolay → Zor ({group.totalCount})
                        </button>
                        {group.officialCount > 0 &&
                          group.officialCount < group.totalCount && (
                            <button
                              type="button"
                              onClick={() => startTopicLadder(group.slug, true)}
                              className="erasmus-btn-secondary min-h-[36px] px-2.5 font-mono-tech text-xs"
                            >
                              Çıkmış ({group.officialCount})
                            </button>
                          )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {SECTION_ORDER.map((sec) => {
                const available = sectionCounts[sec.id] ?? 0;
                const isCloze = sec.id === "cloze_test";
                return (
                  <div
                    key={sec.id}
                    className="flex flex-col justify-between rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-sm font-medium text-[var(--ink-primary)]">
                          {isCloze
                            ? "Pasajlı Cloze Test & Temel Gramer / Kelime"
                            : sec.label}
                        </h3>
                        <div className="mt-0.5 font-mono-tech text-[11px] text-[var(--ink-muted)]">
                          ESOGÜ ağırlık: {sec.weight}
                        </div>
                        {isCloze && (
                          <div className="mt-1 font-mono-tech text-[10px] text-[var(--ink-muted)] tabular-nums">
                            Pasajlı Cloze: {clozeSplit.withPassage} · Temel Gramer/Kelime:{" "}
                            {clozeSplit.withoutPassage}
                          </div>
                        )}
                      </div>
                      <span className="shrink-0 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[11px] tabular-nums text-[var(--ink-muted)]">
                        {available} soru
                      </span>
                    </div>

                    {isCloze ? (
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={clozeSplit.withPassage === 0}
                          onClick={() => startSectionDrill("cloze_test", 10, "passage")}
                          className="erasmus-btn-primary min-h-[36px] px-2 font-mono-tech text-[11px] disabled:opacity-40"
                        >
                          Pasajlı Cloze (10)
                        </button>
                        <button
                          type="button"
                          disabled={clozeSplit.withoutPassage === 0}
                          onClick={() => startSectionDrill("cloze_test", 10, "grammar")}
                          className="erasmus-btn-secondary min-h-[36px] px-2 font-mono-tech text-[11px] disabled:opacity-40"
                        >
                          Temel Gramer (10)
                        </button>
                      </div>
                    ) : (
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          disabled={available === 0}
                          onClick={() => startSectionDrill(sec.id, 5)}
                          className="erasmus-btn-secondary flex-1 min-h-[36px] font-mono-tech text-xs disabled:opacity-40"
                        >
                          5 Soru
                        </button>
                        <button
                          type="button"
                          disabled={available === 0}
                          onClick={() => startSectionDrill(sec.id, 10)}
                          className="erasmus-btn-primary flex-1 min-h-[36px] font-mono-tech text-xs disabled:opacity-40"
                        >
                          10 Soru
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 2) SÜRELİ DENEME MOTORU */}
      {subMode === "mock" && (
        <div className="space-y-3">
          <div className="grid gap-2.5 sm:grid-cols-2">
            {mockPresets.map((preset) => (
              <div
                key={preset.id}
                className="flex flex-col justify-between rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] text-[var(--erasmus-accent)]">
                    <span>{preset.questionCount} SORU</span>
                    <span>{preset.durationMinutes} DK</span>
                  </div>
                  <h3 className="font-display mt-1 text-base font-medium text-[var(--ink-primary)]">
                    {preset.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {preset.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startMockExam(preset.id)}
                  data-testid={`start-mock-${preset.id}`}
                  className="erasmus-btn-primary mt-3 inline-flex min-h-[40px] items-center justify-center gap-1.5 font-mono-tech text-xs font-medium"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Denemeyi Başlat</span>
                </button>
              </div>
            ))}
          </div>

          {mockHistory.length > 0 && (
            <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
              <div className="mb-2 font-mono-tech text-[11px] uppercase text-[var(--ink-muted)]">
                Geçmiş Deneme Sonuçları ({mockHistory.length})
              </div>
              <div className="space-y-1.5">
                {[...mockHistory].reverse().slice(0, 6).map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-tech text-xs"
                  >
                    <span className="text-[var(--ink-primary)]">{m.presetTitle}</span>
                    <span className="tabular-nums text-[var(--ink-muted)]">
                      {m.correctCount}/{m.totalQuestions} ·{" "}
                      <strong className="text-[var(--status-live)]">{m.estimatedScore}p</strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3) YANLIŞ OTOPSİSİ DEFTERİ (24 SAAT SRS KİLİTLİ) */}
      {subMode === "autopsy" && (
        <div className="space-y-3">
          <div className="space-y-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Zaman Aralıklı 2× Doğru Kuralı (1. Doğru → 24s Kilit → 2. Doğru)
                </div>
                <div className="font-display mt-0.5 text-base font-medium text-[var(--ink-primary)] tabular-nums">
                  Vadesi Gelen: {dueMistakes.length} · 24s Bekleyen: {lockedMistakes.length} · Temizlenen:{" "}
                  {resolvedMistakeCount}
                </div>
              </div>
              <button
                type="button"
                disabled={filteredAutopsyMistakes.length === 0}
                onClick={() => startAutopsyRound()}
                data-testid="start-autopsy-btn"
                className="erasmus-btn-primary inline-flex min-h-[40px] items-center gap-1.5 px-4 font-mono-tech text-xs font-medium disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Otopsi Turunu Başlat ({filteredAutopsyMistakes.length})</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setAutopsyScope("due")}
                  data-testid="autopsy-filter-due"
                  className="rounded-[2px] border px-2.5 py-1 font-mono-tech text-[11px] transition-colors"
                  style={{
                    borderColor:
                      autopsyScope === "due"
                        ? "var(--erasmus-accent)"
                        : "var(--border-hairline)",
                    backgroundColor:
                      autopsyScope === "due"
                        ? "var(--erasmus-accent-soft)"
                        : "var(--bg-elevated)",
                    color:
                      autopsyScope === "due"
                        ? "var(--ink-primary)"
                        : "var(--ink-muted)",
                  }}
                >
                  Vadesi Gelenler ({dueMistakes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setAutopsyScope("all")}
                  data-testid="autopsy-filter-all"
                  className="rounded-[2px] border px-2.5 py-1 font-mono-tech text-[11px] transition-colors"
                  style={{
                    borderColor:
                      autopsyScope === "all"
                        ? "var(--erasmus-accent)"
                        : "var(--border-hairline)",
                    backgroundColor:
                      autopsyScope === "all"
                        ? "var(--erasmus-accent-soft)"
                        : "var(--bg-elevated)",
                    color:
                      autopsyScope === "all"
                        ? "var(--ink-primary)"
                        : "var(--ink-muted)",
                  }}
                >
                  Tüm Aktif Hatalar ({activeMistakes.length})
                </button>
              </div>

              {autopsyAvailableSections.length > 0 && (
                <select
                  value={autopsySectionFilter}
                  onChange={(e) => setAutopsySectionFilter(e.target.value)}
                  aria-label="Otopsi bölüm filtresi"
                  data-testid="autopsy-section-filter"
                  className="min-h-[30px] rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2 font-mono-tech text-[11px] text-[var(--ink-primary)]"
                >
                  <option value="all">Tüm Bölümler</option>
                  {autopsyAvailableSections.map((sec) => {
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
          </div>

          {filteredAutopsyMistakes.length === 0 ? (
            <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 text-center">
              <Check className="mx-auto h-6 w-6 text-[var(--status-live)]" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-[var(--ink-primary)]">
                {activeMistakes.length === 0
                  ? "Otopsi defteri tertemiz."
                  : "Şu an vadesi gelen hata yok."}
              </p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                {activeMistakes.length === 0
                  ? "Drill veya denemede yanlış/boş yaptığın sorular buraya düşer; 1. doğrudan 24 saat sonra 2. doğruyla kapanır."
                  : `${lockedMistakes.length} soru 24 saatlik SRS kilidinde bekliyor. İstersen "Tüm Aktif Hatalar" filtresiyle görebilirsin.`}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredAutopsyMistakes.map((m) => {
                const q = questionsById.get(m.questionId);
                const due = isMistakeDue(m);
                const lockLabel = !due ? formatRemainingLock(m.nextReviewAt) : null;
                return (
                  <div
                    key={m.questionId}
                    className="flex items-center justify-between gap-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono-tech text-[11px] text-[var(--erasmus-accent)]">
                        <span>
                          {q?.section === "cloze_test"
                            ? q.passage
                              ? "Pasajlı Cloze Test"
                              : "Temel Gramer / Kelime"
                            : q?.sectionLabelTr ?? m.section}
                        </span>
                        <span>·</span>
                        <span>{q?.source ?? m.questionId}</span>
                        {lockLabel && (
                          <span className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--erasmus-warn)] bg-[var(--erasmus-warn-soft)] px-1.5 py-0.5 text-[10px] text-[var(--erasmus-warn)]">
                            <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                            <span>{lockLabel}</span>
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-[var(--ink-primary)]">
                        {q?.stem ?? m.questionId}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 font-mono-tech text-xs">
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
              })}
            </div>
          )}
        </div>
      )}

      {/* 4) KELİME & BAĞLAÇ SRS KARTLARI */}
      {subMode === "vocab" && (
        <VocabFlashcardsView
          deck={vocabDeck}
          vocabProgress={vocabProgress}
          currentDay={currentDay}
          onRateCard={onRateVocabCard}
        />
      )}
    </div>
  );
}
