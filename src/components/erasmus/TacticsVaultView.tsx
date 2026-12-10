"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  Lock,
  Scale,
  Search,
  Sparkles,
  Upload,
  X,
  Zap,
} from "lucide-react";
import type {
  BookRoiRow,
  ErasmusSection,
  ResourceItem,
  TacticCard,
} from "@/data/erasmus/types";
import type { ErasmusUserState, SyncMode } from "@/lib/erasmus/engine";
import tacticsAndResourcesRaw from "@/data/erasmus/tactics-and-resources.json";

interface TacticsVaultViewProps {
  tactics: TacticCard[];
  bookRoi: BookRoiRow[];
  resources: ResourceItem[];
  state: ErasmusUserState;
  syncMode: SyncMode;
  vpsAvailable: boolean;
  onPracticeSection: (section: ErasmusSection) => void;
  onToggleBookTick: (rowId: string) => void;
  onExportJson: () => void;
  onImportJson: (rawText: string, mode: "merge" | "replace") => string | null;
  onOpenPinGate: () => void;
}

type ExtendedTacticCard = TacticCard & {
  goldenRule?: string;
  miniExampleEn?: string;
  miniExampleTr?: string;
  examTrigger?: string;
  keywords?: string[];
};

interface GrammarShortcutItem {
  id: string;
  category: string;
  title: string;
  goldenRule: string;
  rules: string[];
  miniExampleEn: string;
  miniExampleTr: string;
  examTrigger: string;
  keywords?: string[];
}

interface ExamRuleItem {
  id: string;
  code: string;
  title: string;
  goldenRule: string;
  details: string[];
  examTrigger: string;
  keywords?: string[];
}

type VaultCategoryTab = "tactics" | "grammar" | "resources" | "rules";

const RAW_BUNDLE = tacticsAndResourcesRaw as {
  grammarShortcuts?: GrammarShortcutItem[];
  examRules?: ExamRuleItem[];
};

const GRAMMAR_SHORTCUTS: GrammarShortcutItem[] = Array.isArray(RAW_BUNDLE.grammarShortcuts)
  ? RAW_BUNDLE.grammarShortcuts
  : [];

const EXAM_RULES: ExamRuleItem[] = Array.isArray(RAW_BUNDLE.examRules)
  ? RAW_BUNDLE.examRules
  : [];

function normalizeTr(text: string): string {
  return text.toLocaleLowerCase("tr-TR").trim();
}

function matchesQuery(query: string, fields: Array<string | undefined>): boolean {
  if (!query) return true;
  return fields.some((field) => field && normalizeTr(field).includes(query));
}

export function TacticsVaultView({
  tactics,
  bookRoi,
  resources,
  state,
  syncMode,
  vpsAvailable,
  onPracticeSection,
  onToggleBookTick,
  onExportJson,
  onImportJson,
  onOpenPinGate,
}: TacticsVaultViewProps) {
  const [activeTab, setActiveTab] = useState<VaultCategoryTab>("tactics");
  const [searchQuery, setSearchQuery] = useState("");
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [bookFilter, setBookFilter] = useState<"all" | "ceviriyle_ogren_1" | "reader_at_work_1">("all");
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [importMode, setImportMode] = useState<"merge" | "replace">("merge");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const normalizedQuery = useMemo(() => normalizeTr(searchQuery), [searchQuery]);
  const isSearching = normalizedQuery.length > 0;

  const extendedTactics = tactics as ExtendedTacticCard[];

  const filteredTactics = useMemo(() => {
    if (!isSearching) return extendedTactics;
    return extendedTactics.filter((card) =>
      matchesQuery(normalizedQuery, [
        card.title,
        card.goldenRule,
        card.oneLiner,
        card.examTrigger,
        card.miniExampleEn,
        card.miniExampleTr,
        card.bustedMyth,
        ...card.algorithmSteps,
        ...card.signals,
        ...(card.keywords ?? []),
      ]),
    );
  }, [extendedTactics, isSearching, normalizedQuery]);

  const filteredGrammar = useMemo(() => {
    if (!isSearching) return GRAMMAR_SHORTCUTS;
    return GRAMMAR_SHORTCUTS.filter((item) =>
      matchesQuery(normalizedQuery, [
        item.title,
        item.category,
        item.goldenRule,
        item.miniExampleEn,
        item.miniExampleTr,
        item.examTrigger,
        ...item.rules,
        ...(item.keywords ?? []),
      ]),
    );
  }, [isSearching, normalizedQuery]);

  const filteredBooks = useMemo(() => {
    const byBook =
      bookFilter === "all"
        ? bookRoi
        : bookRoi.filter((r) => r.book === bookFilter);
    if (!isSearching) return byBook;
    return byBook.filter((row) =>
      matchesQuery(normalizedQuery, [
        row.bookTitle,
        row.decision,
        row.unitsOrTexts,
        row.topics,
        row.rule,
        row.examImpact,
      ]),
    );
  }, [bookFilter, bookRoi, isSearching, normalizedQuery]);

  const filteredResources = useMemo(() => {
    if (!isSearching) return resources;
    return resources.filter((res) =>
      matchesQuery(normalizedQuery, [
        res.code,
        res.title,
        res.description,
        res.phaseUsage,
      ]),
    );
  }, [isSearching, normalizedQuery, resources]);

  const filteredRules = useMemo(() => {
    if (!isSearching) return EXAM_RULES;
    return EXAM_RULES.filter((rule) =>
      matchesQuery(normalizedQuery, [
        rule.code,
        rule.title,
        rule.goldenRule,
        rule.examTrigger,
        ...rule.details,
        ...(rule.keywords ?? []),
      ]),
    );
  }, [isSearching, normalizedQuery]);

  const totalSearchMatches =
    filteredTactics.length +
    filteredGrammar.length +
    filteredBooks.length +
    filteredResources.length +
    filteredRules.length;

  const bookTickCount = useMemo(
    () => bookRoi.filter((row) => Boolean(state.bookTicks[row.id])).length,
    [bookRoi, state.bookTicks],
  );

  const toggleCard = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const setGroupOpen = (ids: string[], open: boolean) => {
    setOpenIds((prev) => {
      const next = { ...prev };
      for (const id of ids) next[id] = open;
      return next;
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const err = onImportJson(text, importMode);
      setImportStatus(
        err ? `Hata: ${err}` : `Yedek başarıyla içe aktarıldı (${importMode}).`,
      );
    } catch {
      setImportStatus("Dosya okunamadı.");
    } finally {
      e.target.value = "";
    }
  };

  const renderTacticAccordion = (card: ExtendedTacticCard) => {
    const isOpen = Boolean(openIds[card.id]);
    const golden = card.goldenRule ?? card.oneLiner;

    return (
      <article
        key={card.id}
        className="rounded-[2px] border bg-[var(--bg-elevated)] transition-colors"
        style={{
          borderColor: isOpen ? "var(--erasmus-accent)" : "var(--border-hairline)",
        }}
      >
        <button
          type="button"
          onClick={() => toggleCard(card.id)}
          aria-expanded={isOpen}
          className="flex w-full items-start justify-between gap-3 p-3.5 text-left"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tech text-[11px] font-semibold text-[var(--erasmus-accent)] tabular-nums">
                {card.questionCount2024} SORU · {card.pointsWeight}P
              </span>
              <h3 className="font-display text-sm font-medium text-[var(--ink-primary)] sm:text-base">
                {card.title}
              </h3>
            </div>
            <p className="mt-1.5 flex items-baseline gap-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
              <span className="shrink-0 rounded-[2px] bg-[var(--erasmus-accent-soft)] px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold uppercase text-[var(--erasmus-accent)]">
                Altın Kural
              </span>
              <span className="text-[var(--ink-primary)]">{golden}</span>
            </p>
          </div>

          <ChevronDown
            className={`mt-1 h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 ${
              isOpen ? "rotate-180 text-[var(--erasmus-accent)]" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        {isOpen && (
          <div className="space-y-3 border-t border-[var(--border-hairline)] px-3.5 pb-4 pt-3">
            {/* 3 Net Adım */}
            <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--ink-primary)]">
              {card.algorithmSteps.map((step, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="font-mono-tech text-[11px] font-semibold text-[var(--erasmus-accent)] tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>

            {/* Gerçek EN / TR Mini Örnek */}
            {(card.miniExampleEn || card.miniExampleTr) && (
              <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-xs">
                <div className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Mini Örnek (EN / TR)
                </div>
                {card.miniExampleEn && (
                  <p className="mt-1 font-mono-tech text-[12px] leading-relaxed text-[var(--ink-primary)]">
                    {card.miniExampleEn}
                  </p>
                )}
                {card.miniExampleTr && (
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {card.miniExampleTr}
                  </p>
                )}
              </div>
            )}

            {/* Sınavda bunu görürsen bunu işaretle */}
            {card.examTrigger && (
              <div className="rounded-[2px] border-l-2 border-[var(--erasmus-accent)] bg-[var(--erasmus-accent-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--ink-primary)]">
                <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[var(--erasmus-accent)]">
                  Sınavda bunu görürsen bunu işaretle:{" "}
                </span>
                <span>{card.examTrigger}</span>
              </div>
            )}

            {/* Sinyaller + Çürütülen Efsane + Pratik Butonu */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {card.signals.map((sig, idx) => (
                  <span
                    key={idx}
                    className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono-tech text-[10px] text-[var(--ink-muted)]"
                  >
                    {sig}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onPracticeSection(card.section)}
                className="erasmus-btn-secondary inline-flex min-h-[34px] items-center gap-1.5 px-3 font-mono-tech text-xs"
              >
                <span>5 Soru Çöz</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {card.bustedMyth && (
              <p className="border-t border-[var(--border-hairline)] pt-2 text-[11px] leading-relaxed text-[var(--ink-muted)]">
                <strong className="font-mono-tech text-[var(--erasmus-warn)]">
                  Tuzak / Efsane:{" "}
                </strong>
                {card.bustedMyth}
              </p>
            )}
          </div>
        )}
      </article>
    );
  };

  const renderGrammarAccordion = (item: GrammarShortcutItem) => {
    const isOpen = Boolean(openIds[item.id]);

    return (
      <article
        key={item.id}
        className="rounded-[2px] border bg-[var(--bg-elevated)] transition-colors"
        style={{
          borderColor: isOpen ? "var(--erasmus-accent)" : "var(--border-hairline)",
        }}
      >
        <button
          type="button"
          onClick={() => toggleCard(item.id)}
          aria-expanded={isOpen}
          className="flex w-full items-start justify-between gap-3 p-3.5 text-left"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tech text-[11px] font-semibold uppercase text-[var(--erasmus-accent)]">
                {item.category}
              </span>
              <h3 className="font-display text-sm font-medium text-[var(--ink-primary)] sm:text-base">
                {item.title}
              </h3>
            </div>
            <p className="mt-1.5 flex items-baseline gap-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
              <span className="shrink-0 rounded-[2px] bg-[var(--erasmus-accent-soft)] px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold uppercase text-[var(--erasmus-accent)]">
                Altın Kural
              </span>
              <span className="text-[var(--ink-primary)]">{item.goldenRule}</span>
            </p>
          </div>

          <ChevronDown
            className={`mt-1 h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 ${
              isOpen ? "rotate-180 text-[var(--erasmus-accent)]" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        {isOpen && (
          <div className="space-y-3 border-t border-[var(--border-hairline)] px-3.5 pb-4 pt-3">
            <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--ink-primary)]">
              {item.rules.map((rule, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="font-mono-tech text-[11px] font-semibold text-[var(--erasmus-accent)] tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>

            <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-xs">
              <div className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Mini Örnek (EN / TR)
              </div>
              <p className="mt-1 font-mono-tech text-[12px] leading-relaxed text-[var(--ink-primary)]">
                {item.miniExampleEn}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                {item.miniExampleTr}
              </p>
            </div>

            <div className="rounded-[2px] border-l-2 border-[var(--erasmus-accent)] bg-[var(--erasmus-accent-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--ink-primary)]">
              <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[var(--erasmus-accent)]">
                Sınavda bunu görürsen bunu işaretle:{" "}
              </span>
              <span>{item.examTrigger}</span>
            </div>
          </div>
        )}
      </article>
    );
  };

  const renderExamRuleAccordion = (rule: ExamRuleItem) => {
    const isOpen = Boolean(openIds[rule.id]);

    return (
      <article
        key={rule.id}
        className="rounded-[2px] border bg-[var(--bg-elevated)] transition-colors"
        style={{
          borderColor: isOpen ? "var(--erasmus-accent)" : "var(--border-hairline)",
        }}
      >
        <button
          type="button"
          onClick={() => toggleCard(rule.id)}
          aria-expanded={isOpen}
          className="flex w-full items-start justify-between gap-3 p-3.5 text-left"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tech text-[11px] font-semibold uppercase text-[var(--erasmus-accent)]">
                {rule.code}
              </span>
              <h3 className="font-display text-sm font-medium text-[var(--ink-primary)] sm:text-base">
                {rule.title}
              </h3>
            </div>
            <p className="mt-1.5 flex items-baseline gap-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
              <span className="shrink-0 rounded-[2px] bg-[var(--erasmus-accent-soft)] px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold uppercase text-[var(--erasmus-accent)]">
                Altın Kural
              </span>
              <span className="text-[var(--ink-primary)]">{rule.goldenRule}</span>
            </p>
          </div>

          <ChevronDown
            className={`mt-1 h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 ${
              isOpen ? "rotate-180 text-[var(--erasmus-accent)]" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        {isOpen && (
          <div className="space-y-3 border-t border-[var(--border-hairline)] px-3.5 pb-4 pt-3">
            <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--ink-primary)]">
              {rule.details.map((detail, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="font-mono-tech text-[11px] font-semibold text-[var(--erasmus-accent)] tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>{detail}</span>
                </li>
              ))}
            </ul>

            <div className="rounded-[2px] border-l-2 border-[var(--erasmus-accent)] bg-[var(--erasmus-accent-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--ink-primary)]">
              <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[var(--erasmus-accent)]">
                Sınavda bunu uygula:{" "}
              </span>
              <span>{rule.examTrigger}</span>
            </div>
          </div>
        )}
      </article>
    );
  };

  const tabs: Array<{
    id: VaultCategoryTab;
    label: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "tactics", label: "Sınav Taktikleri", count: tactics.length, icon: Sparkles },
    { id: "grammar", label: "Gramer Kısayolları", count: GRAMMAR_SHORTCUTS.length, icon: Zap },
    { id: "resources", label: "Kaynaklar & Kitaplar", count: bookRoi.length + resources.length, icon: BookOpen },
    { id: "rules", label: "Puan & ESOGÜ Kuralları", count: EXAM_RULES.length, icon: Scale },
  ];

  const allTacticsOpen =
    filteredTactics.length > 0 && filteredTactics.every((c) => Boolean(openIds[c.id]));
  const allGrammarOpen =
    filteredGrammar.length > 0 && filteredGrammar.every((c) => Boolean(openIds[c.id]));

  return (
    <div className="space-y-5">
      {/* Üst Arama + Kategori Sekmeleri */}
      <div className="space-y-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 sm:p-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Kasa içinde ara: bağlaç, passive, reading, modal, baraj, kitap..."
            aria-label="Taktik kasasında anlık ara"
            className="min-h-[42px] w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] py-2 pl-9 pr-9 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--erasmus-accent)] focus:outline-none"
          />
          {isSearching && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Aramayı temizle"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-[2px] p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* 4 Temiz Kategori Sekmesi */}
        <div
          role="tablist"
          aria-label="Taktik Kasası kategorileri"
          className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = !isSearching && activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSearchQuery("");
                  setActiveTab(tab.id);
                }}
                className="flex min-h-[40px] items-center justify-between gap-2 rounded-[2px] border px-3 py-2 text-left transition-colors"
                style={{
                  borderColor: active ? "var(--erasmus-accent)" : "var(--border-hairline)",
                  backgroundColor: active ? "var(--erasmus-accent-soft)" : "var(--bg-elevated)",
                  color: active ? "var(--ink-primary)" : "var(--ink-muted)",
                }}
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      active ? "text-[var(--erasmus-accent)]" : "text-[var(--ink-muted)]"
                    }`}
                  />
                  <span className="truncate font-display text-xs font-medium">{tab.label}</span>
                </span>
                <span className="font-mono-tech text-[10px] tabular-nums opacity-80">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ARAMA SONUÇLARI (Tüm kategorilerde anlık çapraz arama) */}
      {isSearching ? (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
            <span className="font-mono-tech text-xs text-[var(--ink-muted)] tabular-nums">
              &ldquo;{searchQuery.trim()}&rdquo; için{" "}
              <strong className="text-[var(--ink-primary)]">{totalSearchMatches}</strong> eşleşme
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="font-mono-tech text-xs text-[var(--erasmus-accent)] hover:underline"
            >
              Aramayı Temizle
            </button>
          </div>

          {totalSearchMatches === 0 && (
            <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-center">
              <p className="text-sm text-[var(--ink-primary)]">
                Eşleşen taktik, kural veya kaynak bulunamadı.
              </p>
              <p className="mt-1 font-mono-tech text-xs text-[var(--ink-muted)]">
                Örnek aramalar: bağlaç, passive, reading, tense, modal, baraj, reader
              </p>
            </div>
          )}

          {filteredTactics.length > 0 && (
            <section className="space-y-2">
              <h2 className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Sınav Taktikleri ({filteredTactics.length})
              </h2>
              <div className="space-y-2">{filteredTactics.map(renderTacticAccordion)}</div>
            </section>
          )}

          {filteredGrammar.length > 0 && (
            <section className="space-y-2">
              <h2 className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Gramer Kısayolları ({filteredGrammar.length})
              </h2>
              <div className="space-y-2">{filteredGrammar.map(renderGrammarAccordion)}</div>
            </section>
          )}

          {filteredRules.length > 0 && (
            <section className="space-y-2">
              <h2 className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Puan & ESOGÜ Kuralları ({filteredRules.length})
              </h2>
              <div className="space-y-2">{filteredRules.map(renderExamRuleAccordion)}</div>
            </section>
          )}

          {(filteredBooks.length > 0 || filteredResources.length > 0) && (
            <section className="space-y-2">
              <h2 className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Kaynaklar & Kitaplar ({filteredBooks.length + filteredResources.length})
              </h2>
              <div className="space-y-1.5">
                {filteredBooks.map((row) => {
                  const checked = Boolean(state.bookTicks[row.id]);
                  const badgeColor =
                    row.decision === "TUT"
                      ? "var(--status-live)"
                      : row.decision === "HIZLI GEÇ"
                        ? "var(--erasmus-warn)"
                        : "var(--erasmus-danger)";
                  return (
                    <label
                      key={row.id}
                      className="flex cursor-pointer items-start gap-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleBookTick(row.id)}
                        className="mt-1 h-4 w-4 accent-[var(--erasmus-accent)]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="rounded-[2px] border px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold"
                            style={{ borderColor: badgeColor, color: badgeColor }}
                          >
                            {row.decision}
                          </span>
                          <span
                            className={`text-sm font-medium ${
                              checked
                                ? "line-through text-[var(--ink-muted)]"
                                : "text-[var(--ink-primary)]"
                            }`}
                          >
                            {row.bookTitle} · {row.unitsOrTexts}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[var(--ink-muted)]">
                          {row.topics} —{" "}
                          <span className="text-[var(--ink-primary)]">{row.rule}</span>
                        </p>
                      </div>
                    </label>
                  );
                })}
                <div className="grid gap-2 pt-1 sm:grid-cols-2">
                  {filteredResources.map((res) => (
                    <a
                      key={res.id}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col justify-between rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3 transition-colors hover:border-[var(--border-strong)]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] text-[var(--ink-muted)]">
                          <span className="text-[var(--erasmus-accent)]">{res.code}</span>
                          <ExternalLink
                            className="h-3.5 w-3.5 group-hover:text-[var(--ink-primary)]"
                            aria-hidden="true"
                          />
                        </div>
                        <div className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
                          {res.title}
                        </div>
                        <p className="mt-1 text-xs text-[var(--ink-muted)]">{res.description}</p>
                      </div>
                      <div className="mt-2 font-mono-tech text-[10px] uppercase text-[var(--ink-muted)]">
                        {res.phaseUsage}
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>
      ) : (
        <>
          {/* SEKME 1: SINAV TAKTİKLERİ */}
          {activeTab === "tactics" && (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[var(--erasmus-accent)]" aria-hidden="true" />
                  <h2 className="font-display text-sm font-medium text-[var(--ink-primary)] sm:text-base">
                    {tactics.length} ESOGÜ Bölümü · Tıkla-Aç Taktik Kartları
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setGroupOpen(
                      filteredTactics.map((c) => c.id),
                      !allTacticsOpen,
                    )
                  }
                  className="font-mono-tech text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  {allTacticsOpen ? "Tümünü Kapat" : "Tümünü Aç"}
                </button>
              </div>

              <div className="space-y-2">
                {filteredTactics.map(renderTacticAccordion)}
              </div>
            </section>
          )}

          {/* SEKME 2: GRAMER KISAYOLLARI */}
          {activeTab === "grammar" && (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-[var(--erasmus-accent)]" aria-hidden="true" />
                  <h2 className="font-display text-sm font-medium text-[var(--ink-primary)] sm:text-base">
                    ESOGÜ Yüksek Getirili Gramer Kısayolları ({GRAMMAR_SHORTCUTS.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setGroupOpen(
                      filteredGrammar.map((c) => c.id),
                      !allGrammarOpen,
                    )
                  }
                  className="font-mono-tech text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  {allGrammarOpen ? "Tümünü Kapat" : "Tümünü Aç"}
                </button>
              </div>

              <div className="space-y-2">
                {filteredGrammar.map(renderGrammarAccordion)}
              </div>
            </section>
          )}

          {/* SEKME 3: KAYNAKLAR & KİTAPLAR */}
          {activeTab === "resources" && (
            <div className="space-y-6">
              <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[var(--erasmus-accent)]" aria-hidden="true" />
                    <h2 className="font-display text-sm font-medium text-[var(--ink-primary)] sm:text-base">
                      Kitap ROI Haritası
                    </h2>
                    <span className="font-mono-tech text-[11px] text-[var(--ink-muted)] tabular-nums">
                      ({bookTickCount}/{bookRoi.length})
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {[
                      { id: "all" as const, label: "Tümü" },
                      { id: "ceviriyle_ogren_1" as const, label: "Çeviriyle Öğren 1" },
                      { id: "reader_at_work_1" as const, label: "Reader at Work 1" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setBookFilter(f.id)}
                        className="rounded-[2px] border px-2 py-1 font-mono-tech text-[11px] transition-colors"
                        style={{
                          borderColor:
                            bookFilter === f.id
                              ? "var(--erasmus-accent)"
                              : "var(--border-hairline)",
                          backgroundColor:
                            bookFilter === f.id
                              ? "var(--erasmus-accent-soft)"
                              : "var(--bg-surface)",
                          color:
                            bookFilter === f.id
                              ? "var(--ink-primary)"
                              : "var(--ink-muted)",
                        }}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  {filteredBooks.map((row) => {
                    const checked = Boolean(state.bookTicks[row.id]);
                    const badgeColor =
                      row.decision === "TUT"
                        ? "var(--status-live)"
                        : row.decision === "HIZLI GEÇ"
                          ? "var(--erasmus-warn)"
                          : "var(--erasmus-danger)";

                    return (
                      <label
                        key={row.id}
                        className="flex cursor-pointer items-start gap-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleBookTick(row.id)}
                          className="mt-1 h-4 w-4 accent-[var(--erasmus-accent)]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="rounded-[2px] border px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold"
                              style={{ borderColor: badgeColor, color: badgeColor }}
                            >
                              {row.decision}
                            </span>
                            <span
                              className={`text-sm font-medium ${
                                checked
                                  ? "line-through text-[var(--ink-muted)]"
                                  : "text-[var(--ink-primary)]"
                              }`}
                            >
                              {row.bookTitle} · {row.unitsOrTexts}
                            </span>
                            <span className="ml-auto font-mono-tech text-[10px] text-[var(--ink-muted)]">
                              {row.examImpact}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[var(--ink-muted)]">
                            {row.topics} —{" "}
                            <span className="text-[var(--ink-primary)]">{row.rule}</span>
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-3">
                <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-2">
                  <FileText className="h-4 w-4 text-[var(--erasmus-accent)]" aria-hidden="true" />
                  <h2 className="font-display text-sm font-medium text-[var(--ink-primary)] sm:text-base">
                    Doğrulanmış Tablet PDF & Online Kaynaklar ({resources.length})
                  </h2>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  {resources.map((res) => (
                    <a
                      key={res.id}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col justify-between rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3.5 transition-colors hover:border-[var(--border-strong)]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] text-[var(--ink-muted)]">
                          <span className="text-[var(--erasmus-accent)]">{res.code}</span>
                          <ExternalLink
                            className="h-3.5 w-3.5 group-hover:text-[var(--ink-primary)]"
                            aria-hidden="true"
                          />
                        </div>
                        <div className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
                          {res.title}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                          {res.description}
                        </p>
                      </div>
                      <div className="mt-2 font-mono-tech text-[10px] uppercase text-[var(--ink-muted)]">
                        Kullanım: {res.phaseUsage}
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* SEKME 4: PUAN & ESOGÜ KURALLARI */}
          {activeTab === "rules" && (
            <section className="space-y-4">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { label: "Soru & Süre", value: "80 Soru · 120 dk" },
                  { label: "Şık & Kural", value: "4 Şık · Götürmez" },
                  { label: "ESOGÜ Barajı", value: "46p (37/80 · B1)" },
                  { label: "Güvenli Hedef", value: "60+ (48/80 · B2)" },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3"
                  >
                    <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                      {kpi.label}
                    </div>
                    <div className="font-mono-tech mt-1 text-xs font-semibold text-[var(--ink-primary)] tabular-nums sm:text-sm">
                      {kpi.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                {EXAM_RULES.map(renderExamRuleAccordion)}
              </div>
            </section>
          )}
        </>
      )}

      {/* ALT YARDIMCI ŞERİT: VPS SENKRON & JSON YEDEKLEME */}
      <section className="space-y-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[var(--ink-muted)]">
            <span className="uppercase tracking-wider">Veri & Senkron:</span>
            <strong className="text-[var(--ink-primary)]">
              {syncMode === "vps" ? "VPS SQLite (PIN Korumalı)" : "Yerel Tarayıcı"}
            </strong>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {vpsAvailable && syncMode === "local" && (
              <button
                type="button"
                onClick={onOpenPinGate}
                className="erasmus-btn-secondary inline-flex min-h-[34px] items-center gap-1.5 px-2.5 font-mono-tech text-[11px]"
              >
                <Lock className="h-3 w-3 text-[var(--erasmus-accent)]" aria-hidden="true" />
                <span>VPS PIN</span>
              </button>
            )}

            <button
              type="button"
              onClick={onExportJson}
              data-testid="export-json-btn"
              className="erasmus-btn-secondary inline-flex min-h-[34px] items-center gap-1.5 px-2.5 font-mono-tech text-[11px]"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              <span>JSON İndir</span>
            </button>

            <select
              value={importMode}
              onChange={(e) => setImportMode(e.target.value as "merge" | "replace")}
              aria-label="İçe aktarma modu"
              className="min-h-[34px] rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2 font-mono-tech text-[11px] text-[var(--ink-primary)]"
            >
              <option value="merge">Birleştir</option>
              <option value="replace">Üzerine Yaz</option>
            </select>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              data-testid="import-json-btn"
              className="erasmus-btn-secondary inline-flex min-h-[34px] items-center gap-1.5 px-2.5 font-mono-tech text-[11px]"
            >
              <Upload className="h-3 w-3" aria-hidden="true" />
              <span>JSON Yükle</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>

        {importStatus && (
          <p className="font-mono-tech text-xs text-[var(--erasmus-accent)]">
            {importStatus}
          </p>
        )}
      </section>
    </div>
  );
}
