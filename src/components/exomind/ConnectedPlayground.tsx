"use client";

import React, { useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { CornerDownLeft, Lock, RotateCcw, Terminal } from "lucide-react";
import {
  SIM_MEMORY_CARDS,
  computeEbbinghausRetention,
  computeMcdmScore,
  packTokenBudget,
  type Lang,
  type SimMemoryCard,
} from "./exomindData";

interface ConnectedPlaygroundProps {
  lang: Lang;
}

type PreviewFileKey = "Rules.md" | "Core.md" | "profile.yaml";

interface LogEntry {
  id: number;
  kind: "cmd" | "ok" | "rule" | "meta" | "err";
  text: string;
}

const BUDGET_OPTIONS = [500, 1000, 1500, 2000] as const;

interface TactileScrubProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  accentColor: string;
  onChange: (next: number) => void;
}

function TactileScrub({
  id,
  label,
  value,
  min,
  max,
  step,
  displayValue,
  accentColor,
  onChange,
}: TactileScrubProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const raw = min + ratio * (max - min);
    const snapped = Math.round(raw / step) * step;
    onChange(Math.max(min, Math.min(max, snapped)));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[0.8rem]">
        <span id={id} className="font-semibold text-[#D1D5DB]">
          {label}
        </span>
        <span
          className="font-semibold tabular-nums"
          style={{ color: accentColor, fontFamily: "var(--font-exomind-mono), monospace" }}
        >
          {displayValue}
        </span>
      </div>

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-labelledby={id}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) updateFromClientX(e.clientX);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") {
            e.preventDefault();
            onChange(Math.min(max, value + step));
          } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
            e.preventDefault();
            onChange(Math.max(min, value - step));
          }
        }}
        className="relative h-9 bg-[#050608] border border-white/[0.12] rounded-[6px] cursor-ew-resize select-none touch-none px-3 flex items-center"
      >
        <div className="relative w-full h-[3px] bg-white/[0.14] rounded-full pointer-events-none">
          <div
            style={{ width: `${pct}%`, backgroundColor: accentColor }}
            className="h-full rounded-full"
          />
        </div>
        <div
          style={{
            left: `calc(12px + (100% - 24px) * ${pct / 100})`,
            borderColor: accentColor,
          }}
          className="pointer-events-none absolute h-4 w-4 rounded-full -translate-x-1/2 bg-[#090A0D] border-2"
        />
      </div>
    </div>
  );
}

const PLAYGROUND_COPY = {
  tr: {
    heading: "Canlı Dene: Terminal + Akıllı Bellek Birlikte",
    guide1:
      "1. Soldaki terminale bir kural ekle veya hazır komutlara tıkla → sağdaki hafızaya anında kilitlenir.",
    guide2:
      "2. Zaman çubuğunu ileri çek → gereksiz sohbetlerin elenip kuralların en üstte sabit kaldığını canlı gör.",
    placeholder: 'Komut yazın (örn. exomind remember "KURAL: Asla SQLite kullanma")',
    quickLabel: "Tek Tıkla Dene:",
    quickCmds: [
      'exomind remember "KURAL: Yanıtlarda daima Türkçe kullan."',
      'exomind remember "Redis önbellek süresi 15 dakika olacak."',
      'exomind recall "veritabanı"',
      "exomind rules",
      "clear",
    ],
    timeLabel: "Geçen Zaman",
    reinfLabel: "Hatırlatma / Tekrar",
    budgetLabel: "Hafıza Bütçesi",
    reset: "Sıfırla",
    pinnedBadge: "KİLİTLİ KURAL",
    selectedBadge: "HATIRLANDI",
    evictedBadge: "ELENDİ",
    meaning: "Anlam",
    freshness: "Tazelik",
    links: "Bağlantı",
  },
  en: {
    heading: "Try It Live: Terminal + Visual Memory Connected",
    guide1:
      "1. Add a rule in the left terminal or click a preset command → it locks immediately into the live memory on the right.",
    guide2:
      "2. Drag the time scrubber forward → watch casual chat drop out while your rules stay pinned at the top.",
    placeholder: 'Type a command (e.g. exomind remember "RULE: Never use SQLite")',
    quickLabel: "Try with one click:",
    quickCmds: [
      'exomind remember "RULE: Always reply with file paths included."',
      'exomind remember "Redis cache TTL is set to 15 minutes."',
      'exomind recall "PostgreSQL"',
      "exomind rules",
      "clear",
    ],
    timeLabel: "Elapsed Time",
    reinfLabel: "Reinforcements",
    budgetLabel: "Memory Budget",
    reset: "Reset",
    pinnedBadge: "PINNED RULE",
    selectedBadge: "ACTIVE",
    evictedBadge: "EVICTED",
    meaning: "Meaning",
    freshness: "Freshness",
    links: "Links",
  },
} as const;

export function ConnectedPlayground({ lang }: ConnectedPlaygroundProps) {
  const [cards, setCards] = useState<SimMemoryCard[]>(SIM_MEMORY_CARDS);
  const [deltaHours, setDeltaHours] = useState<number>(168);
  const [reinforcements, setReinforcements] = useState<number>(2);
  const [budget, setBudget] = useState<number>(1000);
  const [inputVal, setInputVal] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<PreviewFileKey>("Rules.md");
  const nextIdRef = useRef<number>(10);

  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 1,
      kind: "meta",
      text: "ExoMind Canlı Kum Havuzu hazır · Soldan komut verin, sağdaki hafıza anında güncellensin.",
    },
  ]);

  const t = PLAYGROUND_COPY[lang];

  const pack = useMemo(
    () => packTokenBudget(cards, deltaHours, reinforcements, budget),
    [cards, deltaHours, reinforcements, budget]
  );

  const appendLogs = (entries: Array<Omit<LogEntry, "id">>) => {
    setLogs((prev) => {
      const next = [...prev];
      for (const e of entries) {
        nextIdRef.current += 1;
        next.push({ id: nextIdRef.current, ...e });
      }
      return next.slice(-18);
    });
  };

  const executeCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();

    if (lower === "clear") {
      setLogs([{ id: ++nextIdRef.current, kind: "meta", text: "Terminal temizlendi." }]);
      return;
    }

    if (lower.startsWith("exomind remember")) {
      const body = trimmed
        .slice("exomind remember".length)
        .trim()
        .replace(/^["']|["']$/g, "");
      if (!body) {
        appendLogs([
          { kind: "cmd", text: `$ ${trimmed}` },
          { kind: "err", text: 'Örnek: exomind remember "KURAL: Asla SQLite kullanma"' },
        ]);
        return;
      }
      const isRule =
        /^(kural|rule):/i.test(body) ||
        /\b(always|never|daima|asla|must|zorunlu)\b/i.test(body);
      const cleanText = body.replace(/^(kural|rule):\s*/i, "");
      const newCard: SimMemoryCard = {
        id: `live-${++nextIdRef.current}`,
        tier: isRule ? "RULE" : "SEMANTIC",
        omega: isRule ? 5.0 : 3.0,
        tokens: Math.max(24, Math.min(95, cleanText.split(/\s+/).length * 6)),
        baseCSem: 0.89,
        baseCGraph: 0.82,
        ageOffsetHours: 0,
        title: {
          tr: isRule ? "Yeni Sabit Kural (Canlı)" : "Yeni Semantik Bilgi (Canlı)",
          en: isRule ? "New Pinned Rule (Live)" : "New Semantic Fact (Live)",
        },
        excerpt: { tr: cleanText, en: cleanText },
        entities: ["live"],
      };
      setCards((prev) => [newCard, ...prev]);
      if (isRule) setSelectedFile("Rules.md");
      appendLogs([
        { kind: "cmd", text: `$ ${trimmed}` },
        {
          kind: isRule ? "rule" : "ok",
          text: isRule
            ? `✓ Kural sağdaki koruma şeridine kilitlendi (${newCard.tokens} tok).`
            : `✓ Bilgi sağdaki hafızaya eklendi (${newCard.tokens} tok).`,
        },
      ]);
      return;
    }

    if (lower.startsWith("exomind recall")) {
      const q = trimmed
        .slice("exomind recall".length)
        .trim()
        .replace(/^["']|["']$/g, "")
        .toLowerCase();
      const top = pack.cards
        .filter((c) => c.selected)
        .sort((a, b) => {
          const aHit = a.excerpt[lang].toLowerCase().includes(q) ? 1 : 0;
          const bHit = b.excerpt[lang].toLowerCase().includes(q) ? 1 : 0;
          if (aHit !== bHit) return bHit - aHit;
          return b.mcdm.score - a.mcdm.score;
        })
        .slice(0, 2);

      appendLogs([
        { kind: "cmd", text: `$ ${trimmed}` },
        ...top.map((item) => {
          const cTemp = computeEbbinghausRetention(item.effectiveDeltaHours, item.omega, reinforcements);
          const sc = computeMcdmScore(item.baseCSem, cTemp, item.baseCGraph);
          return {
            kind: item.pinned ? ("rule" as const) : ("ok" as const),
            text: `→ [${item.pinned ? "KURAL" : item.tier}] ${item.excerpt[lang]} (skor ${sc.score.toFixed(2)})`,
          };
        }),
      ]);
      return;
    }

    if (lower === "exomind rules") {
      setSelectedFile("Rules.md");
      const rules = cards.filter((c) => c.tier === "RULE");
      appendLogs([
        { kind: "cmd", text: `$ ${trimmed}` },
        ...rules.map((r) => ({
          kind: "rule" as const,
          text: `  • ${r.excerpt[lang]} (${r.tokens} tok)`,
        })),
      ]);
      return;
    }

    appendLogs([
      { kind: "cmd", text: `$ ${trimmed}` },
      { kind: "meta", text: 'Komutlar: exomind remember "...", exomind recall "...", exomind rules, clear' },
    ]);
  };

  const liveFiles = useMemo<Record<PreviewFileKey, string>>(() => {
    const rules = cards.filter((c) => c.tier === "RULE");
    return {
      "Rules.md": `# Sabit Kurallar (Asla Unutulmaz)\n${rules
        .map((r) => `- ${r.excerpt[lang]}`)
        .join("\n")}`,
      "Core.md": `# ExoMind Çalışma Alanı\n- Aktif Kart: ${cards.length}\n- Bütçe: ${pack.totalTokensUsed} / ${pack.budgetTotal} token\n- Korunan Kural Bütçesi: ${pack.ruleTokensUsed} / 250 token`,
      "profile.yaml": `project: orion-agent\ntoken_budget: ${budget}\nelapsed_hours: ${deltaHours}\nreinforcements: ${reinforcements}\ncards_count: ${cards.length}`,
    };
  }, [cards, lang, pack.totalTokensUsed, pack.budgetTotal, pack.ruleTokensUsed, budget, deltaHours, reinforcements]);

  const rulePct = Math.min(100, (pack.ruleTokensUsed / pack.budgetTotal) * 100);
  const dynPct = Math.min(100 - rulePct, (pack.dynamicTokensUsed / pack.budgetTotal) * 100);

  return (
    <section
      id="playground"
      aria-labelledby="exomind-playground-title"
      className="bg-[#090A0D] text-[#F9FAFB] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-6 sm:px-10">
        {/* Heading + Friendly 2-Step Guide */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-[740px]">
            <h2
              id="exomind-playground-title"
              className="text-[clamp(2rem,4.2vw,3.1rem)] font-extrabold tracking-[-0.04em] leading-[1.08] text-[#FFFFFF]"
            >
              {t.heading}
            </h2>
            <div className="space-y-1.5 text-[0.94rem] text-[#D1D5DB] leading-[1.6]">
              <p className="m-0">{t.guide1}</p>
              <p className="m-0 text-[#9CA3AF]">{t.guide2}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setCards(SIM_MEMORY_CARDS);
              setDeltaHours(168);
              setReinforcements(2);
              setBudget(1000);
            }}
            className="inline-flex items-center gap-1.5 self-start border border-white/[0.14] hover:border-[#60A5FA] px-3.5 py-2 rounded-[6px] text-[0.78rem] font-medium text-[#E5E7EB] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.reset}</span>
          </button>
        </div>

        {/* Connected Split: Left Live Terminal + File Preview | Right Live Visual Memory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT 5 COLS: Interactive Terminal + Live .exomind/ File Preview */}
          <div className="lg:col-span-5 space-y-4">
            <div className="border border-white/[0.12] bg-[#0F1117] rounded-[10px] overflow-hidden">
              <div className="flex items-center justify-between border-b border-white/[0.1] px-4 py-2.5 bg-[#141720]">
                <span
                  className="inline-flex items-center gap-2 text-[0.74rem] text-[#D1D5DB]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  <Terminal className="h-3.5 w-3.5 text-[#60A5FA]" />
                  <span>exomind CLI</span>
                </span>
                <span className="text-[0.68rem] font-semibold text-[#34D399]">CANLI</span>
              </div>

              {/* Quick commands */}
              <div className="p-3 border-b border-white/[0.08] bg-[#0B0D12] flex flex-wrap gap-1.5">
                {t.quickCmds.map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    onClick={() => executeCommand(cmd)}
                    className="border border-white/[0.12] hover:border-[#60A5FA] bg-[#141720] px-2.5 py-1 rounded-[4px] text-[0.68rem] text-[#E5E7EB] transition-colors cursor-pointer"
                    style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                  >
                    {cmd.length > 36 ? `${cmd.slice(0, 34)}…` : cmd}
                  </button>
                ))}
              </div>

              {/* Output log */}
              <div
                className="p-4 bg-[#050608] h-[230px] overflow-y-auto space-y-1.5 text-[0.76rem] leading-[1.65]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {logs.map((entry) => {
                  const cls =
                    entry.kind === "cmd"
                      ? "text-[#FFFFFF] font-semibold"
                      : entry.kind === "rule"
                        ? "text-[#D4A359]"
                        : entry.kind === "ok"
                          ? "text-[#34D399]"
                          : entry.kind === "err"
                            ? "text-[#F87171]"
                            : "text-[#9CA3AF]";
                  return (
                    <div key={entry.id} className={`${cls} break-words`}>
                      {entry.text}
                    </div>
                  );
                })}
              </div>

              {/* Real keyboard input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  executeCommand(inputVal);
                  setInputVal("");
                }}
                className="border-t border-white/[0.1] bg-[#0F1117] px-3.5 py-2.5 flex items-center gap-2"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                <span className="text-[#60A5FA] text-[0.8rem] select-none">$</span>
                <input
                  type="text"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  placeholder={t.placeholder}
                  aria-label="ExoMind CLI input"
                  className="flex-1 bg-transparent text-[0.78rem] text-[#FFFFFF] placeholder:text-[#6B7280] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Run command"
                  className="inline-flex items-center gap-1 bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] px-2.5 py-1 rounded-[4px] text-[0.7rem] cursor-pointer"
                >
                  <CornerDownLeft className="h-3 w-3" />
                </button>
              </form>
            </div>

            {/* Live .exomind/ Workspace File Preview */}
            <div className="border border-white/[0.12] bg-[#0F1117] rounded-[10px] overflow-hidden">
              <div
                className="grid grid-cols-3 border-b border-white/[0.1] divide-x divide-white/[0.1] bg-[#141720]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {(["Rules.md", "Core.md", "profile.yaml"] as const).map((fileKey) => (
                  <button
                    key={fileKey}
                    type="button"
                    onClick={() => setSelectedFile(fileKey)}
                    className={`py-2 text-[0.7rem] transition-colors cursor-pointer ${
                      selectedFile === fileKey
                        ? "bg-[#0F1117] text-[#D4A359] font-semibold"
                        : "text-[#9CA3AF] hover:text-[#FFFFFF]"
                    }`}
                  >
                    {fileKey}
                  </button>
                ))}
              </div>
              <pre
                className="m-0 p-4 text-[0.74rem] leading-[1.65] text-[#D1D5DB] overflow-x-auto whitespace-pre-wrap"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {liveFiles[selectedFile]}
              </pre>
            </div>
          </div>

          {/* RIGHT 7 COLS: Live Visual Memory Simulator (Shared State!) */}
          <div className="lg:col-span-7 border border-white/[0.12] bg-[#0F1117] rounded-[10px] p-5 sm:p-6 space-y-6">
            {/* Tactile Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <TactileScrub
                id="pg-time-scrub"
                label={t.timeLabel}
                value={deltaHours}
                min={0}
                max={720}
                step={6}
                displayValue={`${(deltaHours / 24).toFixed(1)} ${lang === "tr" ? "gün" : "days"}`}
                accentColor="#34D399"
                onChange={setDeltaHours}
              />
              <TactileScrub
                id="pg-reinf-scrub"
                label={t.reinfLabel}
                value={reinforcements}
                min={0}
                max={10}
                step={1}
                displayValue={`${reinforcements} ${lang === "tr" ? "kez" : "hits"}`}
                accentColor="#60A5FA"
                onChange={setReinforcements}
              />
            </div>

            {/* Budget Bar + Selector */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-white/[0.08]">
              <div className="space-y-1.5 flex-1">
                <div className="flex justify-between text-[0.76rem]">
                  <span className="text-[#9CA3AF] font-medium">{t.budgetLabel}</span>
                  <span
                    className="text-[#FFFFFF] tabular-nums"
                    style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                  >
                    {pack.totalTokensUsed} / {pack.budgetTotal} token
                  </span>
                </div>
                <div className="h-2 w-full bg-[#050608] rounded-full overflow-hidden flex">
                  <div
                    style={{ width: `${rulePct}%` }}
                    className="h-full bg-[#D4A359] transition-all duration-300"
                  />
                  <div
                    style={{ width: `${dynPct}%` }}
                    className="h-full bg-[#3B82F6] transition-all duration-300"
                  />
                </div>
              </div>

              <div className="inline-flex border border-white/[0.12] rounded-[6px] overflow-hidden shrink-0">
                {BUDGET_OPTIONS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBudget(b)}
                    className={`px-2.5 py-1.5 text-[0.72rem] font-semibold transition-colors cursor-pointer ${
                      budget === b
                        ? "bg-[#3B82F6] text-[#FFFFFF]"
                        : "bg-[#050608] text-[#9CA3AF] hover:text-[#FFFFFF]"
                    }`}
                    style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Spring-Reordering Memory Rows */}
            <div className="divide-y divide-white/[0.08] border-t border-white/[0.08]">
              {pack.cards.map((card) => {
                const etaSem = card.mcdm.etaSem * 100;
                const etaTemp = card.mcdm.etaTemp * 100;
                const etaGraph = card.mcdm.etaGraph * 100;
                return (
                  <motion.div
                    key={card.id}
                    layout
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className={`py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-opacity ${
                      card.selected ? "opacity-100" : "opacity-35"
                    }`}
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[0.68rem] font-bold">
                        {card.pinned ? (
                          <span className="inline-flex items-center gap-1 text-[#D4A359]">
                            <Lock className="h-3 w-3" />
                            {t.pinnedBadge}
                          </span>
                        ) : card.selected ? (
                          <span className="text-[#34D399]">{t.selectedBadge}</span>
                        ) : (
                          <span className="text-[#6B7280]">{t.evictedBadge}</span>
                        )}
                        <span className="text-[#6B7280] font-normal">
                          · {card.tokens} token
                        </span>
                      </div>
                      <div className="text-[0.88rem] font-semibold text-[#F9FAFB] truncate">
                        {card.excerpt[lang]}
                      </div>
                    </div>

                    <div className="sm:w-[190px] shrink-0 space-y-1">
                      <div className="h-2 w-full bg-[#050608] rounded-full overflow-hidden flex">
                        <div style={{ width: `${etaSem}%` }} className="h-full bg-[#3B82F6]" />
                        <div style={{ width: `${etaTemp}%` }} className="h-full bg-[#34D399]" />
                        <div style={{ width: `${etaGraph}%` }} className="h-full bg-[#D4A359]" />
                      </div>
                      <div
                        className="flex justify-between text-[0.64rem] text-[#9CA3AF] tabular-nums"
                        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                      >
                        <span>
                          {t.meaning} {etaSem.toFixed(0)}%
                        </span>
                        <span>
                          {t.freshness} {etaTemp.toFixed(0)}%
                        </span>
                        <span>
                          {t.links} {etaGraph.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
