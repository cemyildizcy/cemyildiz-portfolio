"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { BookA, Check, Layers, RotateCw, Sparkles } from "lucide-react";
import {
  getDailyVocabCards,
  isVocabCardDue,
  type VocabCard,
  type VocabProgressEntry,
  type VocabRating,
} from "@/lib/erasmus/engine";

interface VocabFlashcardsViewProps {
  deck: VocabCard[];
  vocabProgress: Record<string, VocabProgressEntry>;
  currentDay: number;
  compact?: boolean;
  dailyLimit?: number;
  onRateCard: (cardId: string, rating: VocabRating) => void;
}

type DeckFilterMode = "today" | "due" | "all";

const CATEGORY_LABELS_TR: Record<string, string> = {
  conjunction: "Bağlaçlar",
  academic_vocab: "Akademik Kelime",
  phrasal_verb: "Phrasal Verb",
  preposition: "Edat / Preposition",
};

function getCategoryLabel(cat: string): string {
  return CATEGORY_LABELS_TR[cat] ?? cat;
}

export function VocabFlashcardsView({
  deck,
  vocabProgress,
  currentDay,
  compact = false,
  dailyLimit = 8,
  onRateCard,
}: VocabFlashcardsViewProps) {
  const [filterMode, setFilterMode] = useState<DeckFilterMode>(
    compact ? "today" : "due",
  );
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
  const [sessionReviewed, setSessionReviewed] = useState<Record<string, VocabRating>>({});
  const [cursor, setCursor] = useState(0);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const c of deck) {
      if (c.category) set.add(c.category);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, "tr"));
  }, [deck]);

  const stats = useMemo(() => {
    let mastered = 0;
    let dueCount = 0;
    let seen = 0;
    for (const c of deck) {
      const p = vocabProgress[c.id];
      if (p) {
        seen += 1;
        if (p.intervalMinutes >= 4320) mastered += 1;
        if (isVocabCardDue(p)) dueCount += 1;
      } else {
        dueCount += 1;
      }
    }
    return { total: deck.length, seen, mastered, dueCount };
  }, [deck, vocabProgress]);

  const queue = useMemo(() => {
    if (deck.length === 0) return [];
    const byCategory =
      categoryFilter === "all"
        ? deck
        : deck.filter((c) => c.category === categoryFilter);

    if (compact || filterMode === "today") {
      return getDailyVocabCards(byCategory, vocabProgress, currentDay, dailyLimit);
    }
    if (filterMode === "due") {
      const due = byCategory.filter((c) => isVocabCardDue(vocabProgress[c.id]));
      return due.length > 0 ? due : byCategory.slice(0, 20);
    }
    return byCategory;
  }, [categoryFilter, compact, currentDay, dailyLimit, deck, filterMode, vocabProgress]);

  // Filter out cards already rated as hard/good in this session (keep "again" in rotation)
  const activeQueue = useMemo(() => {
    return queue.filter((c) => {
      const r = sessionReviewed[c.id];
      return !r || r === "again";
    });
  }, [queue, sessionReviewed]);

  const safeCursor =
    activeQueue.length > 0 ? cursor % activeQueue.length : 0;
  const currentCard = activeQueue[safeCursor] ?? null;
  const isFlipped = Boolean(currentCard && flippedCardId === currentCard.id);
  const currentProg = currentCard ? vocabProgress[currentCard.id] : undefined;
  const nextGoodLabel =
    currentProg && currentProg.reps >= 1 && currentProg.intervalMinutes >= 4320
      ? "7 gün"
      : "3 gün";

  const handleRate = useCallback(
    (rating: VocabRating) => {
      if (!currentCard) return;
      onRateCard(currentCard.id, rating);
      setSessionReviewed((prev) => ({ ...prev, [currentCard.id]: rating }));
      setFlippedCardId(null);
      if (rating === "again" && activeQueue.length > 1) {
        setCursor((c) => (c + 1) % activeQueue.length);
      } else {
        setCursor(0);
      }
    },
    [activeQueue.length, currentCard, onRateCard],
  );

  // Keyboard shortcuts when not in compact mode (Space to flip, 1/2/3 to rate)
  useEffect(() => {
    if (compact || !currentCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.code === "Space") {
        e.preventDefault();
        setFlippedCardId((prev) => (prev === currentCard.id ? null : currentCard.id));
        return;
      }
      if (!isFlipped) return;
      if (e.key === "1") {
        e.preventDefault();
        handleRate("again");
      } else if (e.key === "2") {
        e.preventDefault();
        handleRate("hard");
      } else if (e.key === "3") {
        e.preventDefault();
        handleRate("good");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [compact, currentCard, handleRate, isFlipped]);

  if (deck.length === 0) {
    return (
      <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 text-center font-mono-tech text-xs text-[var(--ink-muted)]">
        Kelime & bağlaç destesi henüz yüklenmedi.
      </div>
    );
  }

  const reviewedCount = Object.values(sessionReviewed).filter((r) => r !== "again").length;

  return (
    <div data-testid="vocab-flashcards-view" className="space-y-3">
      {/* Üst Özet & Filtreler (Full modda) */}
      {!compact && (
        <div className="space-y-2.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookA className="h-4 w-4 text-[var(--erasmus-accent)]" aria-hidden="true" />
              <span className="font-display text-sm font-medium text-[var(--ink-primary)]">
                Kelime & Bağlaç SRS Kartları
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] tabular-nums text-[var(--ink-muted)]">
              <span>
                Toplam: <strong className="text-[var(--ink-primary)]">{stats.total}</strong>
              </span>
              <span>·</span>
              <span>
                Öğrenilen (3g+):{" "}
                <strong className="text-[var(--status-live)]">{stats.mastered}</strong>
              </span>
              <span>·</span>
              <span>
                Vadesi Gelen:{" "}
                <strong className="text-[var(--erasmus-accent)]">{stats.dueCount}</strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: "today", label: `Gün ${currentDay} (${dailyLimit})` },
                  { id: "due", label: "Vadesi Gelenler" },
                  { id: "all", label: "Tüm Deste" },
                ] as { id: DeckFilterMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setFilterMode(m.id);
                    setCursor(0);
                    setFlippedCardId(null);
                  }}
                  className="rounded-[2px] border px-2.5 py-1 font-mono-tech text-[11px] transition-colors"
                  style={{
                    borderColor:
                      filterMode === m.id
                        ? "var(--erasmus-accent)"
                        : "var(--border-hairline)",
                    backgroundColor:
                      filterMode === m.id
                        ? "var(--erasmus-accent-soft)"
                        : "var(--bg-elevated)",
                    color:
                      filterMode === m.id
                        ? "var(--ink-primary)"
                        : "var(--ink-muted)",
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {categories.length > 1 && (
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCursor(0);
                  setFlippedCardId(null);
                }}
                aria-label="Kelime kategorisi filtresi"
                className="min-h-[30px] rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2 font-mono-tech text-[11px] text-[var(--ink-primary)]"
              >
                <option value="all">Tüm Kategoriler ({deck.length})</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {getCategoryLabel(cat)}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      )}

      {/* Aktif Kart veya Tur Tamamlandı */}
      {!currentCard ? (
        <div
          data-testid="vocab-session-complete"
          className="rounded-[2px] border border-[var(--status-live)] bg-[var(--bg-elevated)] p-5 text-center"
        >
          <Check className="mx-auto h-5 w-5 text-[var(--status-live)]" aria-hidden="true" />
          <p className="mt-1.5 font-display text-sm font-medium text-[var(--ink-primary)]">
            Bu turdaki kelime & bağlaç kartları tamamlandı ({reviewedCount} kart).
          </p>
          <p className="mt-1 font-mono-tech text-[11px] text-[var(--ink-muted)]">
            Kartlar SRS takvimine kaydedildi (10 dk / 1 gün / 3 gün → 7 gün).
          </p>
          <button
            type="button"
            onClick={() => {
              setSessionReviewed({});
              setCursor(0);
              setFlippedCardId(null);
            }}
            className="erasmus-btn-secondary mt-3 inline-flex min-h-[36px] items-center gap-1.5 px-3 font-mono-tech text-xs"
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tekrar Gözden Geçir</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {/* Kart Gövdesi */}
          <button
            type="button"
            onClick={() =>
              setFlippedCardId((prev) =>
                prev === currentCard.id ? null : currentCard.id,
              )
            }
            data-testid="vocab-card-surface"
            className="erasmus-step-enter block w-full rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4 text-left transition-colors hover:border-[var(--erasmus-accent)] sm:p-5"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2 font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[var(--erasmus-accent)]">
                  {getCategoryLabel(currentCard.category)}
                </span>
                <span className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[var(--ink-primary)]">
                  {currentCard.level}
                </span>
                <span>GÜN {currentCard.day}</span>
              </div>
              <span className="tabular-nums">
                {reviewedCount + 1}/{queue.length}
              </span>
            </div>

            <div className="py-2 text-center">
              <div
                data-testid="vocab-card-term"
                className="font-display text-xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-2xl"
              >
                {currentCard.term}
              </div>

              {!isFlipped ? (
                <div className="mt-3 inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-[var(--ink-muted)]">
                  <Layers className="h-3.5 w-3.5 text-[var(--erasmus-accent)]" aria-hidden="true" />
                  <span>
                    Anlamı, sınav ipucunu ve örneği görmek için tıkla
                    {!compact ? " (Space)" : ""}
                  </span>
                </div>
              ) : (
                <div
                  data-testid="vocab-card-back"
                  className="erasmus-autopsy-enter mt-4 space-y-2.5 border-t border-[var(--border-hairline)] pt-3.5 text-left"
                >
                  <div className="text-center text-base font-semibold text-[var(--status-live)]">
                    {currentCard.tr}
                  </div>

                  {currentCard.examTip && (
                    <div className="rounded-[2px] border-l-2 border-[var(--erasmus-accent)] bg-[var(--erasmus-accent-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--ink-primary)]">
                      <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-semibold uppercase text-[var(--erasmus-accent)]">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        Sınav İpucu:{" "}
                      </span>
                      {currentCard.examTip}
                    </div>
                  )}

                  {(currentCard.exampleEn || currentCard.exampleTr) && (
                    <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs leading-relaxed">
                      <p className="font-medium text-[var(--ink-primary)]">
                        {currentCard.exampleEn}
                      </p>
                      <p className="mt-1 text-[var(--ink-muted)]">
                        {currentCard.exampleTr}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </button>

          {/* 3 SRS Değerlendirme Butonu */}
          {isFlipped && (
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleRate("again")}
                data-testid="vocab-rate-again"
                className="flex min-h-[44px] flex-col items-center justify-center rounded-[2px] border border-[var(--erasmus-danger)] bg-[var(--erasmus-danger-soft)] px-2 py-1.5 font-mono-tech text-xs font-medium text-[var(--erasmus-danger)] transition-opacity hover:opacity-90"
              >
                <span>Bilmiyorum</span>
                <span className="text-[10px] opacity-80">10 dk</span>
              </button>

              <button
                type="button"
                onClick={() => handleRate("hard")}
                data-testid="vocab-rate-hard"
                className="flex min-h-[44px] flex-col items-center justify-center rounded-[2px] border border-[var(--erasmus-warn)] bg-[var(--erasmus-warn-soft)] px-2 py-1.5 font-mono-tech text-xs font-medium text-[var(--erasmus-warn)] transition-opacity hover:opacity-90"
              >
                <span>Zorlandım</span>
                <span className="text-[10px] opacity-80">1 gün</span>
              </button>

              <button
                type="button"
                onClick={() => handleRate("good")}
                data-testid="vocab-rate-good"
                className="flex min-h-[44px] flex-col items-center justify-center rounded-[2px] border border-[var(--status-live)] bg-[var(--erasmus-live-soft)] px-2 py-1.5 font-mono-tech text-xs font-medium text-[var(--status-live)] transition-opacity hover:opacity-90"
              >
                <span>Biliyorum</span>
                <span className="text-[10px] opacity-80">{nextGoodLabel}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
