"use client";

import React, { useMemo, useState } from "react";
import { Play, Search } from "lucide-react";
import type {
  ErasmusQuestion,
  ErasmusSection,
  ErasmusTopicGroup,
} from "@/data/erasmus/types";
import { getQuestionsByTopicSorted } from "@/data/erasmus";
import { SECTION_ORDER } from "./studioShared";

export type PracticeDifficulty = "all" | "easy" | "medium" | "hard" | "ladder";
export type PracticeCount = 5 | 10 | 20 | "all";

interface TopicPracticePanelProps {
  questions: ErasmusQuestion[];
  topicGroups: ErasmusTopicGroup[];
  onStartPractice: (config: {
    title: string;
    items: ErasmusQuestion[];
    isLadder?: boolean;
    ladderHeading?: string;
  }) => void;
}

const DIFFICULTY_OPTIONS: { id: PracticeDifficulty; label: string }[] = [
  { id: "all", label: "Karışık" },
  { id: "easy", label: "Kolay" },
  { id: "medium", label: "Orta" },
  { id: "hard", label: "Zor" },
  { id: "ladder", label: "Kolay → Zor" },
];

const COUNT_OPTIONS: { value: PracticeCount; label: string }[] = [
  { value: 5, label: "5 Soru" },
  { value: 10, label: "10 Soru" },
  { value: 20, label: "20 Soru" },
  { value: "all", label: "Tümü" },
];

function matchesDifficulty(
  q: ErasmusQuestion,
  difficulty: PracticeDifficulty,
): boolean {
  if (difficulty === "all" || difficulty === "ladder") return true;
  if (difficulty === "easy") return q.difficulty === 1;
  if (difficulty === "medium") return q.difficulty === 2;
  return q.difficulty >= 3;
}

export function TopicPracticePanel({
  questions,
  topicGroups,
  onStartPractice,
}: TopicPracticePanelProps) {
  const [browseBy, setBrowseBy] = useState<"topic" | "section">("topic");
  const [selectedTopicSlug, setSelectedTopicSlug] = useState<string>("all");
  const [selectedSection, setSelectedSection] = useState<ErasmusSection | "all">(
    "all",
  );
  const [difficulty, setDifficulty] = useState<PracticeDifficulty>("all");
  const [count, setCount] = useState<PracticeCount>(10);
  const [officialOnly, setOfficialOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const sectionCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const q of questions) {
      map[q.section] = (map[q.section] ?? 0) + 1;
    }
    return map;
  }, [questions]);

  const visibleTopicGroups = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase("tr");
    if (!q) return topicGroups;
    return topicGroups.filter(
      (g) =>
        g.labelTr.toLocaleLowerCase("tr").includes(q) ||
        g.slug.toLowerCase().includes(q),
    );
  }, [searchQuery, topicGroups]);

  const basePool = useMemo(() => {
    if (browseBy === "topic") {
      if (selectedTopicSlug === "all") return questions;
      return getQuestionsByTopicSorted(selectedTopicSlug, questions);
    }
    if (selectedSection === "all") return questions;
    return questions.filter((q) => q.section === selectedSection);
  }, [browseBy, questions, selectedSection, selectedTopicSlug]);

  const filteredPool = useMemo(() => {
    return basePool.filter((q) => {
      if (officialOnly && !q.isOfficialPast) return false;
      return matchesDifficulty(q, difficulty);
    });
  }, [basePool, difficulty, officialOnly]);

  const officialInBaseCount = useMemo(
    () => basePool.filter((q) => q.isOfficialPast).length,
    [basePool],
  );

  const selectedLabel = useMemo(() => {
    if (browseBy === "topic") {
      if (selectedTopicSlug === "all") return "Tüm Konular";
      return (
        topicGroups.find((g) => g.slug === selectedTopicSlug)?.labelTr ??
        selectedTopicSlug
      );
    }
    if (selectedSection === "all") return "Tüm Sınav Bölümleri";
    return (
      SECTION_ORDER.find((s) => s.id === selectedSection)?.label ??
      selectedSection
    );
  }, [browseBy, selectedSection, selectedTopicSlug, topicGroups]);

  const selectedSectionWeight = useMemo(() => {
    if (browseBy !== "section" || selectedSection === "all") return null;
    return SECTION_ORDER.find((s) => s.id === selectedSection)?.weight ?? null;
  }, [browseBy, selectedSection]);

  const targetCount =
    count === "all"
      ? filteredPool.length
      : Math.min(count, filteredPool.length);

  const difficultyLabel =
    DIFFICULTY_OPTIONS.find((d) => d.id === difficulty)?.label ?? "Karışık";

  const handleStart = () => {
    if (filteredPool.length === 0) return;

    let ordered: ErasmusQuestion[];
    if (difficulty === "ladder") {
      ordered = [...filteredPool].sort((a, b) => a.difficulty - b.difficulty);
    } else {
      ordered = [...filteredPool].sort(() => Math.random() - 0.5);
    }

    const picked = count === "all" ? ordered : ordered.slice(0, count);
    if (picked.length === 0) return;

    const isLadder = difficulty === "ladder";
    onStartPractice({
      title: `${selectedLabel} · ${difficultyLabel} (${picked.length} Soru)`,
      items: picked,
      isLadder,
      ladderHeading: isLadder
        ? `${selectedLabel} · ${picked.length} soru · Kolay'dan Zor'a`
        : undefined,
    });
  };

  return (
    <div className="space-y-4">
      {/* 1. Konu veya Sınav Bölümü Seçimi */}
      <section className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-medium text-[var(--ink-primary)]">
              1. Konu seç
            </h3>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
              Tek bir konuya odaklan veya tüm havuzdan karışık çöz.
            </p>
          </div>

          <div className="inline-flex rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-0.5">
            <button
              type="button"
              onClick={() => setBrowseBy("topic")}
              data-testid="studio-topic-ladder-btn"
              className="min-h-[32px] rounded-[2px] px-2.5 font-mono-tech text-[11px] font-medium transition-colors"
              style={{
                backgroundColor:
                  browseBy === "topic"
                    ? "var(--erasmus-accent-soft)"
                    : "transparent",
                color:
                  browseBy === "topic"
                    ? "var(--ink-primary)"
                    : "var(--ink-muted)",
              }}
            >
              Konular ({topicGroups.length})
            </button>
            <button
              type="button"
              onClick={() => setBrowseBy("section")}
              data-testid="studio-section-drill-btn"
              className="min-h-[32px] rounded-[2px] px-2.5 font-mono-tech text-[11px] font-medium transition-colors"
              style={{
                backgroundColor:
                  browseBy === "section"
                    ? "var(--erasmus-accent-soft)"
                    : "transparent",
                color:
                  browseBy === "section"
                    ? "var(--ink-primary)"
                    : "var(--ink-muted)",
              }}
            >
              Sınav Bölümleri ({SECTION_ORDER.length})
            </button>
          </div>
        </div>

        {browseBy === "topic" && (
          <div className="relative mt-3">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Konu ara (Simple Present, Bağlaç, Passive...)"
              aria-label="Konu ara"
              data-testid="topic-search-input"
              className="min-h-[38px] w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] pl-8 pr-3 font-mono-tech text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--erasmus-accent)] focus:outline-none"
            />
          </div>
        )}

        {/* Temiz Chip Izgarası */}
        {browseBy === "topic" ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {!searchQuery.trim() && (
              <button
                type="button"
                onClick={() => setSelectedTopicSlug("all")}
                data-testid="topic-card-all"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-xs transition-colors"
                style={{
                  borderColor:
                    selectedTopicSlug === "all"
                      ? "var(--erasmus-accent)"
                      : "var(--border-hairline)",
                  backgroundColor:
                    selectedTopicSlug === "all"
                      ? "var(--erasmus-accent-soft)"
                      : "var(--bg-elevated)",
                  color:
                    selectedTopicSlug === "all"
                      ? "var(--ink-primary)"
                      : "var(--ink-secondary, var(--ink-muted))",
                }}
              >
                <span className="font-medium">Tümü (Karışık)</span>
                <span className="font-mono-tech text-[10px] tabular-nums text-[var(--ink-muted)]">
                  {questions.length}
                </span>
              </button>
            )}

            {visibleTopicGroups.map((group) => {
              const active = selectedTopicSlug === group.slug;
              return (
                <button
                  key={group.slug}
                  type="button"
                  onClick={() => setSelectedTopicSlug(group.slug)}
                  data-testid={`topic-card-${group.slug}`}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-xs transition-colors"
                  style={{
                    borderColor: active
                      ? "var(--erasmus-accent)"
                      : "var(--border-hairline)",
                    backgroundColor: active
                      ? "var(--erasmus-accent-soft)"
                      : "var(--bg-elevated)",
                    color: active
                      ? "var(--ink-primary)"
                      : "var(--ink-secondary, var(--ink-muted))",
                  }}
                >
                  <span className={active ? "font-semibold" : "font-medium"}>
                    {group.labelTr}
                  </span>
                  <span className="font-mono-tech text-[10px] tabular-nums text-[var(--ink-muted)]">
                    {group.totalCount}
                  </span>
                </button>
              );
            })}

            {visibleTopicGroups.length === 0 && (
              <p className="py-2 font-mono-tech text-xs text-[var(--ink-muted)]">
                &ldquo;{searchQuery}&rdquo; ile eşleşen konu bulunamadı.
              </p>
            )}
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedSection("all")}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-xs transition-colors"
              style={{
                borderColor:
                  selectedSection === "all"
                    ? "var(--erasmus-accent)"
                    : "var(--border-hairline)",
                backgroundColor:
                  selectedSection === "all"
                    ? "var(--erasmus-accent-soft)"
                    : "var(--bg-elevated)",
                color:
                  selectedSection === "all"
                    ? "var(--ink-primary)"
                    : "var(--ink-muted)",
              }}
            >
              <span className="font-medium">Tüm Bölümler</span>
              <span className="font-mono-tech text-[10px] tabular-nums text-[var(--ink-muted)]">
                {questions.length}
              </span>
            </button>

            {SECTION_ORDER.map((sec) => {
              const available = sectionCounts[sec.id] ?? 0;
              const active = selectedSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  disabled={available === 0}
                  onClick={() => setSelectedSection(sec.id)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-xs transition-colors disabled:opacity-40"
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
                  <span className={active ? "font-semibold" : "font-medium"}>
                    {sec.label}
                  </span>
                  <span className="font-mono-tech text-[10px] tabular-nums text-[var(--ink-muted)]">
                    {available}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. Zorluk ve Soru Sayısı */}
      <section className="grid gap-4 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:grid-cols-2">
        <div>
          <div className="mb-2 font-display text-sm font-medium text-[var(--ink-primary)]">
            2. Zorluk seviyesi
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DIFFICULTY_OPTIONS.map((opt) => {
              const active = difficulty === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDifficulty(opt.id)}
                  data-testid={`practice-difficulty-${opt.id}`}
                  className="min-h-[36px] rounded-[2px] border px-3 font-mono-tech text-xs transition-colors"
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
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="mb-2 font-display text-sm font-medium text-[var(--ink-primary)]">
            3. Kaç soru çözmek istiyorsun?
          </div>
          <div className="flex flex-wrap gap-1.5">
            {COUNT_OPTIONS.map((opt) => {
              const active = count === opt.value;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => setCount(opt.value)}
                  data-testid={`practice-count-${opt.value}`}
                  className="min-h-[36px] rounded-[2px] border px-3 font-mono-tech text-xs transition-colors"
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
                  {opt.label}
                </button>
              );
            })}
          </div>

          {officialInBaseCount > 0 && officialInBaseCount < basePool.length && (
            <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2 font-mono-tech text-[11px] text-[var(--ink-muted)]">
              <input
                type="checkbox"
                checked={officialOnly}
                onChange={(e) => setOfficialOnly(e.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--erasmus-accent)]"
              />
              <span>Sadece çıkmış sorular ({officialInBaseCount})</span>
            </label>
          )}
        </div>
      </section>

      {/* 3. Tek Büyük Net Aksiyon */}
      <div className="flex flex-col justify-between gap-3 rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="font-display text-base font-medium text-[var(--ink-primary)]">
            {selectedLabel}
          </div>
          <div className="mt-0.5 font-mono-tech text-xs text-[var(--ink-muted)] tabular-nums">
            {difficultyLabel}
            {officialOnly ? " · Yalnız çıkmışlar" : ""}
            {selectedSectionWeight ? ` · ESOGÜ: ${selectedSectionWeight}` : ""}
            {" · "}
            <strong className="text-[var(--ink-primary)]">
              {filteredPool.length} soru hazır
            </strong>
          </div>
        </div>

        <button
          type="button"
          disabled={targetCount === 0}
          onClick={handleStart}
          data-testid="start-practice-btn"
          className="erasmus-btn-primary inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 px-6 font-mono-tech text-xs font-semibold uppercase tracking-wide disabled:opacity-40"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {targetCount > 0
              ? `Pratiğe Başla (${targetCount} Soru)`
              : "Bu Filtrede Soru Yok"}
          </span>
        </button>
      </div>
    </div>
  );
}
