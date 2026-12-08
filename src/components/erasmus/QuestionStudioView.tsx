"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BookMarked,
  Check,
  Clock,
  Flag,
  Layers,
  Play,
  RotateCcw,
  Target,
} from "lucide-react";
import type {
  ErasmusQuestion,
  ErasmusSection,
  MockExamPreset,
  MockExamPresetId,
  QuestionDifficulty,
} from "@/data/erasmus/types";
import { getQuestionsByTopicSorted, getTopicGroups } from "@/data/erasmus";
import {
  type ChoiceKey,
  computeEsoguExamScore,
  computePlacementScore,
  type ErasmusSettings,
  getCefrBand,
  type MistakeEntry,
  type MockExamRecord,
} from "@/lib/erasmus/engine";
import {
  DIFFICULTY_BADGE_STYLES,
  DifficultyLadderStrip,
  QuestionCard,
  type QuestionCardItem,
} from "@/components/erasmus/QuestionCard";
import { CheckStampSvg } from "@/components/erasmus/CheckStampSvg";

export type StudioSubMode = "topic" | "mock" | "autopsy";

interface QuestionStudioViewProps {
  questions: ErasmusQuestion[];
  questionsById: Map<string, ErasmusQuestion>;
  mockPresets: MockExamPreset[];
  buildMockQuestions: (presetId: MockExamPresetId) => ErasmusQuestion[];
  activeMistakes: MistakeEntry[];
  resolvedMistakeCount: number;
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
  onCompleteMockExam: (record: MockExamRecord, wrongQuestions: { q: ErasmusQuestion; selected: ChoiceKey }[]) => void;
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

export function QuestionStudioView({
  questions,
  questionsById,
  mockPresets,
  buildMockQuestions,
  activeMistakes,
  resolvedMistakeCount,
  mockHistory,
  settings,
  initialSectionDrill,
  initialMockPreset,
  onRecordAttempt,
  onCompleteMockExam,
}: QuestionStudioViewProps) {
  const [subMode, setSubMode] = useState<StudioSubMode>(() =>
    initialMockPreset ? "mock" : "topic",
  );
  const [topicDrillKind, setTopicDrillKind] = useState<"ladder" | "section">(() =>
    initialSectionDrill ? "section" : "ladder",
  );
  const [topicFilter, setTopicFilter] = useState("");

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

  const startSectionDrill = (section: ErasmusSection, count: number) => {
    const pool = questions.filter((q) => q.section === section);
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
    const label = SECTION_ORDER.find((s) => s.id === section)?.label ?? section;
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
    setMockSession({
      preset,
      items,
      index: 0,
      answers: {},
      flagged: {},
      secondsLeft: preset.durationMinutes * 60,
      showBlankWarning: false,
      result: null,
    });
  };

  const startAutopsyRound = () => {
    const items = activeMistakes
      .map((m) => questionsById.get(m.questionId))
      .filter((q): q is ErasmusQuestion => Boolean(q))
      .slice(0, 15);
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

  const finishMockExam = (force = false) => {
    if (!mockSession) return;
    const answeredCount = Object.keys(mockSession.answers).length;
    const blankCount = mockSession.items.length - answeredCount;
    if (blankCount > 0 && !force) {
      setMockSession((prev) => (prev ? { ...prev, showBlankWarning: true } : prev));
      return;
    }

    let correctCount = 0;
    const breakdown: Record<string, { correct: number; total: number }> = {};
    const wrongQuestions: { q: ErasmusQuestion; selected: ChoiceKey }[] = [];

    for (const q of mockSession.items) {
      const sel = mockSession.answers[q.id];
      const bucket = breakdown[q.section] ?? { correct: 0, total: 0 };
      bucket.total += 1;
      if (sel === q.answer) {
        correctCount += 1;
        bucket.correct += 1;
      } else if (sel) {
        wrongQuestions.push({ q, selected: sel });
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
    setMockSession((prev) =>
      prev ? { ...prev, showBlankWarning: false, result: record } : prev,
    );
  };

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
                  AFAD +10 ile Yerleştirme: <strong className="text-[var(--ink-primary)]">{placement.toFixed(2)}p</strong> · Süre: {formatTimer(r.durationSeconds)}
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
              {activeMistakes.length > 0 && (
                <button
                  type="button"
                  onClick={startAutopsyRound}
                  className="erasmus-btn-primary inline-flex min-h-[40px] items-center gap-1.5 px-4 font-mono-tech text-xs"
                >
                  <span>Yanlış Otopsisi Defterine Geç ({activeMistakes.length})</span>
                </button>
              )}
            </div>
          </div>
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
              onClick={() => setMockSession(null)}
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
      {/* Alt Sekme Seçici */}
      <div className="grid grid-cols-3 gap-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5">
        {[
          { id: "topic" as const, label: "Konu & Bölüm Drill", icon: Layers },
          { id: "mock" as const, label: "Süreli Deneme", icon: Target },
          {
            id: "autopsy" as const,
            label: `Otopsi Defteri (${activeMistakes.length})`,
            icon: BookMarked,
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
              Sınav Bölümleri (9 Bölüm)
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
                return (
                  <div
                    key={sec.id}
                    className="flex flex-col justify-between rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-sm font-medium text-[var(--ink-primary)]">
                          {sec.label}
                        </h3>
                        <div className="mt-0.5 font-mono-tech text-[11px] text-[var(--ink-muted)]">
                          ESOGÜ ağırlık: {sec.weight}
                        </div>
                      </div>
                      <span className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[11px] tabular-nums text-[var(--ink-muted)]">
                        {available} soru
                      </span>
                    </div>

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

      {/* 3) YANLIŞ OTOPSİSİ DEFTERİ */}
      {subMode === "autopsy" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div>
              <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                2× Ardışık Doğru Kuralı (0 → 1 → 2)
              </div>
              <div className="font-display mt-0.5 text-base font-medium text-[var(--ink-primary)] tabular-nums">
                Aktif Kuyruk: {activeMistakes.length} · Temizlenen: {resolvedMistakeCount}
              </div>
            </div>
            <button
              type="button"
              disabled={activeMistakes.length === 0}
              onClick={startAutopsyRound}
              data-testid="start-autopsy-btn"
              className="erasmus-btn-primary inline-flex min-h-[40px] items-center gap-1.5 px-4 font-mono-tech text-xs font-medium disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Otopsi Turunu Başlat</span>
            </button>
          </div>

          {activeMistakes.length === 0 ? (
            <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 text-center">
              <Check className="mx-auto h-6 w-6 text-[var(--status-live)]" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-[var(--ink-primary)]">
                Otopsi defteri tertemiz.
              </p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Drill veya denemede yanlış yaptığın sorular otomatik buraya düşer ve 2 kez üst üste doğru yapana kadar tutulur.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {activeMistakes.slice(0, 20).map((m) => {
                const q = questionsById.get(m.questionId);
                return (
                  <div
                    key={m.questionId}
                    className="flex items-center justify-between gap-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-mono-tech text-[11px] text-[var(--erasmus-accent)]">
                        {q?.sectionLabelTr ?? m.section} · {q?.source ?? m.questionId}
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
    </div>
  );
}
