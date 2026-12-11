"use client";

import React, { useMemo, useRef, useState } from "react";
import { CornerDownLeft, FolderTree, Terminal } from "lucide-react";
import {
  computeEbbinghausRetention,
  computeMcdmScore,
  type Lang,
} from "./exomindData";

interface LiveCliSandboxProps {
  lang: Lang;
}

type PreviewFileKey = "profile.yaml" | "Core.md" | "Rules.md" | "Goals.md";

interface SandboxMemory {
  id: string;
  tier: "RULE" | "SEMANTIC" | "EPISODIC";
  omega: number;
  text: string;
  tokens: number;
  ageHours: number;
}

interface LogEntry {
  id: number;
  kind: "cmd" | "ok" | "rule" | "meta" | "err";
  text: string;
}

const INITIAL_MEMORIES: SandboxMemory[] = [
  {
    id: "m-01",
    tier: "RULE",
    omega: 5.0,
    text: "Always use PostgreSQL in production; never SQLite.",
    tokens: 18,
    ageHours: 96,
  },
  {
    id: "m-02",
    tier: "SEMANTIC",
    omega: 3.0,
    text: "Sparse CSR Personalized PageRank runs causally over t_i < t_q edges.",
    tokens: 24,
    ageHours: 18,
  },
  {
    id: "m-03",
    tier: "EPISODIC",
    omega: 1.5,
    text: "Benchmarked PgBouncer connection pooling at 19.83 ms average latency.",
    tokens: 21,
    ageHours: 48,
  },
];

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9çğıöşü\s]+/gi, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function scoreOverlap(query: string, text: string): number {
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return 0.45;
  const tSet = new Set(tokenize(text));
  let hits = 0;
  for (const w of qTokens) {
    if (tSet.has(w)) hits += 1;
  }
  return Math.min(0.96, 0.35 + (hits / qTokens.length) * 0.61);
}

const CLI_COPY = {
  tr: {
    index: "04 / 05 · CANLI CLI KUM HAVUZU",
    title: "Gerçek",
    titleItalic: "exomind",
    titleEnd: "komutlarını deneyin.",
    subtitle:
      "Statik kod ekranı değil: doğrudan komut yazın veya aşağıdaki hızlı komutlara tıklayın. Her `remember` ve `recall` çağrısı tarayıcı içi MCDM puanlayıcısını çalıştırır ve `.exomind/` dosyalarını canlı günceller.",
    placeholder: 'Komut yazın (örn. exomind recall "PostgreSQL")',
    quickLabel: "Hızlı Komutlar:",
    inspectorLabel: "CANLI .exomind/orion-agent/ DOSYALARI",
  },
  en: {
    index: "04 / 05 · LIVE INTERACTIVE CLI SANDBOX",
    title: "Run real",
    titleItalic: "exomind",
    titleEnd: "commands live.",
    subtitle:
      "Not a static code screenshot: type commands or click presets below. Every `remember` and `recall` runs the deterministic in-browser MCDM scorer and mutates the live `.exomind/` workspace files.",
    placeholder: 'Type command (e.g. exomind recall "PostgreSQL")',
    quickLabel: "Quick Commands:",
    inspectorLabel: "LIVE .exomind/orion-agent/ WORKSPACE",
  },
} as const;

const QUICK_COMMANDS = [
  "exomind init",
  'exomind remember "RULE: Never expose raw API keys in client bundles."',
  'exomind recall "PostgreSQL production"',
  "exomind rules",
  "exomind inspect",
  "help",
  "clear",
];

export function LiveCliSandbox({ lang }: LiveCliSandboxProps) {
  const [memories, setMemories] = useState<SandboxMemory[]>(INITIAL_MEMORIES);
  const [initialized, setInitialized] = useState<boolean>(true);
  const [selectedFile, setSelectedFile] = useState<PreviewFileKey>("Rules.md");
  const [inputVal, setInputVal] = useState<string>("");
  const nextIdRef = useRef<number>(10);
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 1,
      kind: "meta",
      text: "ExoMind Interactive Sandbox v1.0 · Arm 4 w=(0.50, 0.05, 0.45) · B=1000 · B_rule<=250",
    },
    {
      id: 2,
      kind: "ok",
      text: 'Type "help" or click any command below to mutate live memory & .exomind/ files.',
    },
  ]);

  const t = CLI_COPY[lang];

  const appendLogs = (entries: Array<Omit<LogEntry, "id">>) => {
    setLogs((prev) => {
      const next = [...prev];
      for (const e of entries) {
        nextIdRef.current += 1;
        next.push({ id: nextIdRef.current, ...e });
      }
      return next.slice(-26);
    });
  };

  const executeCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    const lower = trimmed.toLowerCase();

    if (lower === "clear") {
      setLogs([
        {
          id: ++nextIdRef.current,
          kind: "meta",
          text: "Console cleared. Workspace state preserved.",
        },
      ]);
      return;
    }

    if (lower === "help") {
      appendLogs([
        { kind: "cmd", text: `$ ${trimmed}` },
        { kind: "meta", text: "Available commands:" },
        { kind: "ok", text: "  exomind init                 — initialize .exomind/orion-agent/" },
        { kind: "ok", text: '  exomind remember "<text>"    — store card (prefix RULE: to pin)' },
        { kind: "ok", text: '  exomind recall "<query>"     — run Eq. (5) MCDM gate + η shares' },
        { kind: "ok", text: "  exomind rules                — list hard-pinned M_rule invariants" },
        { kind: "ok", text: "  exomind inspect              — show token budget & card summary" },
        { kind: "ok", text: "  clear                        — clear terminal output" },
      ]);
      return;
    }

    if (lower === "exomind init") {
      setInitialized(true);
      setSelectedFile("Core.md");
      appendLogs([
        { kind: "cmd", text: `$ ${trimmed}` },
        { kind: "meta", text: "[1/5] Language: tr/en · [2/5] Context loaded · [3/5] Tone: high-signal" },
        { kind: "meta", text: "[4/5] Project: Orion Agent · [5/5] Pinned Rules: B_rule <= 250" },
        { kind: "ok", text: "✓ Workspace synced: .exomind/orion-agent/{profile.yaml,Core.md,Rules.md,Goals.md}" },
      ]);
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
          { kind: "err", text: 'Usage: exomind remember "Always use PostgreSQL in production."' },
        ]);
        return;
      }
      const isRule =
        /^rule:/i.test(body) ||
        /\b(always|never|daima|asla|must|zorunlu)\b/i.test(body);
      const cleanText = body.replace(/^rule:\s*/i, "");
      const newCard: SandboxMemory = {
        id: `m-${String(memories.length + 1).padStart(2, "0")}`,
        tier: isRule ? "RULE" : "SEMANTIC",
        omega: isRule ? 5.0 : 3.0,
        text: cleanText,
        tokens: Math.max(8, Math.round(cleanText.split(/\s+/).length * 1.4)),
        ageHours: 0,
      };
      setMemories((prev) => [newCard, ...prev]);
      if (isRule) setSelectedFile("Rules.md");
      appendLogs([
        { kind: "cmd", text: `$ ${trimmed}` },
        {
          kind: isRule ? "rule" : "ok",
          text: `✓ Stored ${newCard.id}: tier=${newCard.tier} · ω=${newCard.omega.toFixed(1)} · ${newCard.tokens} tok`,
        },
      ]);
      return;
    }

    if (lower.startsWith("exomind recall")) {
      const query = trimmed
        .slice("exomind recall".length)
        .trim()
        .replace(/^["']|["']$/g, "");
      const scored = memories
        .map((m) => {
          const cSem = scoreOverlap(query || "production", m.text);
          const cTemp =
            m.tier === "RULE"
              ? 1.0
              : computeEbbinghausRetention(m.ageHours, m.omega, 1);
          const cGraph = Math.min(0.95, cSem * 0.92);
          const mcdm = computeMcdmScore(cSem, cTemp, cGraph);
          return { m, mcdm };
        })
        .sort((a, b) => {
          if (a.m.tier === "RULE" && b.m.tier !== "RULE") return -1;
          if (b.m.tier === "RULE" && a.m.tier !== "RULE") return 1;
          return b.mcdm.score - a.mcdm.score;
        })
        .slice(0, 3);

      const lines: Array<Omit<LogEntry, "id">> = [
        { kind: "cmd", text: `$ ${trimmed}` },
        {
          kind: "meta",
          text: `Causal MCDM Gate (t_i < t_q · w=[0.50, 0.05, 0.45]) — top ${scored.length} cards:`,
        },
      ];
      for (const item of scored) {
        const prefix = item.m.tier === "RULE" ? "[PINNED M_rule]" : `[${item.m.tier}]`;
        lines.push({
          kind: item.m.tier === "RULE" ? "rule" : "ok",
          text: `  ${prefix} S=${item.mcdm.score.toFixed(3)} · η=(${(item.mcdm.etaSem * 100).toFixed(0)}% / ${(item.mcdm.etaTemp * 100).toFixed(0)}% / ${(item.mcdm.etaGraph * 100).toFixed(0)}%) — ${item.m.text}`,
        });
      }
      appendLogs(lines);
      return;
    }

    if (lower === "exomind rules") {
      setSelectedFile("Rules.md");
      const ruleCards = memories.filter((m) => m.tier === "RULE");
      const used = ruleCards.reduce((s, c) => s + c.tokens, 0);
      appendLogs([
        { kind: "cmd", text: `$ ${trimmed}` },
        { kind: "meta", text: `Pinned M_rule invariants (${used} / 250 tok):` },
        ...ruleCards.map((rc) => ({
          kind: "rule" as const,
          text: `  [ω=5.0 · ${rc.tokens}t] ${rc.text}`,
        })),
      ]);
      return;
    }

    if (lower === "exomind inspect") {
      setSelectedFile("profile.yaml");
      const totalTok = memories.reduce((s, c) => s + c.tokens, 0);
      const ruleCount = memories.filter((m) => m.tier === "RULE").length;
      appendLogs([
        { kind: "cmd", text: `$ ${trimmed}` },
        {
          kind: "ok",
          text: `Workspace: .exomind/orion-agent/ · initialized=${initialized} · cards=${memories.length} (rules=${ruleCount}) · tokens=${totalTok}/1000`,
        },
      ]);
      return;
    }

    appendLogs([
      { kind: "cmd", text: `$ ${trimmed}` },
      { kind: "err", text: `Unknown command "${trimmed}". Type "help" for available commands.` },
    ]);
  };

  // Live file contents reflecting current sandbox state
  const liveFiles = useMemo<Record<PreviewFileKey, string>>(() => {
    const rules = memories.filter((m) => m.tier === "RULE");
    const totalTok = memories.reduce((s, c) => s + c.tokens, 0);
    return {
      "profile.yaml": `project_name: Orion Agent
project_slug: orion-agent
arm: arm4
token_budget: 1000
rule_budget_cap: 250
weights: [0.50, 0.05, 0.45]
s0_hours: 450.49
beta: 0.6928
active_cards: ${memories.length}
tokens_indexed: ${totalTok}`,
      "Core.md": `# ExoMind — Core Identity
- Status: ${initialized ? "ACTIVE" : "UNINITIALIZED"}
- Role: Cognitive Memory Engine
- Causal Constraint: t_i < t_q
- Embedding Index: BAAI/bge-m3 (1024-d)`,
      "Rules.md": `# Invariant Rules (M_rule, ω = 5.0, B_rule ≤ 250)
${rules.map((r) => `- [${r.id} · ${r.tokens}t] ${r.text}`).join("\n")}`,
      "Goals.md": `# Project Milestones
- [x] Enforce 0 budget violations (L_used ≤ B)
- [x] Achieve 94.77% LoCoMo token compression
- [x] Verified Arm 4 MRR 0.8584 (p_holm = 3.08e-55)`,
    };
  }, [memories, initialized]);

  return (
    <section
      id="walkthrough"
      aria-labelledby="exomind-cli-title"
      className="border-b border-white/[0.09] bg-[#050608] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3">
            <div
              className="text-[0.7rem] tracking-[0.14em] uppercase text-[#34D399]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              {t.index}
            </div>
            <h2
              id="exomind-cli-title"
              className="text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[1.02] tracking-[-0.025em] text-[#F3F4F6] font-normal"
              style={{ fontFamily: "var(--font-exomind-serif), Georgia, serif" }}
            >
              {t.title} <em className="italic text-[#93C5FD]">{t.titleItalic}</em>{" "}
              {t.titleEnd}
            </h2>
          </div>
          <p className="text-[0.92rem] text-[#9CA3AF] max-w-[48ch] leading-[1.68]">
            {t.subtitle}
          </p>
        </div>

        {/* Clickable quick-command strip */}
        <div
          className="flex flex-wrap items-center gap-2 mb-5"
          style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
        >
          <span className="text-[0.68rem] uppercase tracking-[0.08em] text-[#6B7280] mr-1">
            {t.quickLabel}
          </span>
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => executeCommand(cmd)}
              className="border border-white/[0.12] hover:border-[#93C5FD] bg-[#0C0E13] px-2.5 py-1 rounded-[2px] text-[0.7rem] text-[#E5E7EB] transition-colors cursor-pointer"
            >
              {cmd.length > 34 ? `${cmd.slice(0, 32)}…` : cmd}
            </button>
          ))}
        </div>

        {/* Interactive Console + Live File Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-white/[0.1] bg-[#0C0E13] rounded-[2px] divide-y lg:divide-y-0 lg:divide-x divide-white/[0.1]">
          {/* Left: Playable Terminal */}
          <div className="lg:col-span-7 flex flex-col">
            <div
              className="flex items-center justify-between border-b border-white/[0.09] px-4 py-2.5 text-[0.7rem] text-[#9CA3AF]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <span className="inline-flex items-center gap-2">
                <Terminal className="h-3.5 w-3.5 text-[#93C5FD]" />
                <span>exomind interactive shell</span>
              </span>
              <span className="text-[#34D399]">LIVE STATE</span>
            </div>

            <div
              className="p-5 bg-[#050608] flex-1 min-h-[280px] max-h-[340px] overflow-y-auto space-y-1.5 text-[0.78rem] leading-[1.68]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              {logs.map((entry) => {
                const cls =
                  entry.kind === "cmd"
                    ? "text-[#F3F4F6] font-semibold"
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

            {/* Real keyboard input prompt */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                executeCommand(inputVal);
                setInputVal("");
              }}
              className="border-t border-white/[0.1] bg-[#0C0E13] px-4 py-2.5 flex items-center gap-2.5"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <span className="text-[#93C5FD] text-[0.82rem] select-none">$</span>
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder={t.placeholder}
                aria-label="ExoMind CLI input"
                className="flex-1 bg-transparent text-[0.8rem] text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Run command"
                className="inline-flex items-center gap-1 border border-white/[0.14] hover:border-[#93C5FD] px-2.5 py-1 rounded-[2px] text-[0.68rem] text-[#E5E7EB] cursor-pointer"
              >
                <CornerDownLeft className="h-3 w-3" />
                <span>Run</span>
              </button>
            </form>
          </div>

          {/* Right: Live Clickable .exomind/ Workspace Inspector */}
          <div className="lg:col-span-5 flex flex-col">
            <div
              className="flex items-center justify-between border-b border-white/[0.09] px-4 py-2.5 text-[0.7rem] text-[#9CA3AF]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <span className="inline-flex items-center gap-2">
                <FolderTree className="h-3.5 w-3.5 text-[#D4A359]" />
                <span>{t.inspectorLabel}</span>
              </span>
            </div>

            <div
              className="grid grid-cols-4 border-b border-white/[0.09] divide-x divide-white/[0.09] bg-[#050608]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              {(["profile.yaml", "Core.md", "Rules.md", "Goals.md"] as const).map(
                (fileKey) => {
                  const active = selectedFile === fileKey;
                  return (
                    <button
                      key={fileKey}
                      type="button"
                      onClick={() => setSelectedFile(fileKey)}
                      className={`py-2 px-2 text-[0.68rem] truncate transition-colors cursor-pointer ${
                        active
                          ? "bg-[#0C0E13] text-[#D4A359] font-semibold"
                          : "text-[#6B7280] hover:text-[#E5E7EB]"
                      }`}
                    >
                      {fileKey}
                    </button>
                  );
                }
              )}
            </div>

            <div
              className="p-5 bg-[#0C0E13] flex-1 text-[0.76rem] leading-[1.72] text-[#E5E7EB] overflow-x-auto"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <div className="text-[0.66rem] text-[#6B7280] mb-3">
                .exomind/orion-agent/{selectedFile}
              </div>
              <pre className="m-0 whitespace-pre-wrap text-[#E5E7EB]">
                {liveFiles[selectedFile]}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
