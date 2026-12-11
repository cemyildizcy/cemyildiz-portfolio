"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, FileCode2, FolderTree, RotateCcw, Terminal } from "lucide-react";
import type { Lang } from "./exomindData";

interface TerminalWalkthroughProps {
  lang: Lang;
}

type StepKey = "install" | "init" | "recall" | "python";

interface TerminalLine {
  kind: "cmd" | "prompt" | "out" | "accent" | "muted";
  text: string;
}

interface WalkthroughStep {
  key: StepKey;
  tabLabel: { tr: string; en: string };
  copySnippet: string;
  lines: { tr: TerminalLine[]; en: TerminalLine[] };
  highlightedFiles: string[];
}

const STEPS: WalkthroughStep[] = [
  {
    key: "install",
    tabLabel: { tr: "1. Kurulum", en: "1. Install" },
    copySnippet: "pip install exomind\nexomind info",
    highlightedFiles: [],
    lines: {
      tr: [
        { kind: "cmd", text: "$ pip install exomind" },
        { kind: "muted", text: "Collecting exomind..." },
        { kind: "out", text: "Successfully installed exomind-1.0.0" },
        { kind: "cmd", text: "$ exomind info" },
        { kind: "accent", text: "ExoMind (CogMem-MCDM) v1.0.0 · MIT · Python 3.11+" },
        {
          kind: "out",
          text: "Frozen Arm 4/5: w=(0.50, 0.05, 0.45) · S0=450.49h · beta=0.6928 · B_rule<=250",
        },
      ],
      en: [
        { kind: "cmd", text: "$ pip install exomind" },
        { kind: "muted", text: "Collecting exomind..." },
        { kind: "out", text: "Successfully installed exomind-1.0.0" },
        { kind: "cmd", text: "$ exomind info" },
        { kind: "accent", text: "ExoMind (CogMem-MCDM) v1.0.0 · MIT · Python 3.11+" },
        {
          kind: "out",
          text: "Frozen Arm 4/5: w=(0.50, 0.05, 0.45) · S0=450.49h · beta=0.6928 · B_rule<=250",
        },
      ],
    },
  },
  {
    key: "init",
    tabLabel: { tr: "2. exomind init", en: "2. exomind init" },
    copySnippet: "exomind init",
    highlightedFiles: [
      ".exomind/active.json",
      ".exomind/orion-agent/profile.yaml",
      ".exomind/orion-agent/Core.md",
      ".exomind/orion-agent/Goals.md",
      ".exomind/orion-agent/Rules.md",
    ],
    lines: {
      tr: [
        { kind: "cmd", text: "$ exomind init" },
        { kind: "accent", text: "[1/5] Dil seçimi (tr/en): tr" },
        { kind: "prompt", text: "[2/5] Kullanıcı adı & bağlam: Cem · AI Ajan Mimarı" },
        { kind: "prompt", text: "[3/5] Ajan kimliği & tonu: Oryen · direkt, yüksek sinyal" },
        { kind: "prompt", text: "[4/5] Proje & hedefler: Orion Agent · B=1000 bütçeli bellek" },
        {
          kind: "prompt",
          text: "[5/5] Değişmez Kurallar (M_rule, ω=5.0): Üretimde daima PostgreSQL kullan",
        },
        { kind: "out", text: "✓ Çalışma alanı oluşturuldu: .exomind/orion-agent/" },
      ],
      en: [
        { kind: "cmd", text: "$ exomind init" },
        { kind: "accent", text: "[1/5] Language (en/tr): en" },
        { kind: "prompt", text: "[2/5] User name & context: Cem · AI Agent Architect" },
        { kind: "prompt", text: "[3/5] Agent identity & tone: Oryen · direct, high-signal" },
        { kind: "prompt", text: "[4/5] Project & goals: Orion Agent · B=1000 budgeted memory" },
        {
          kind: "prompt",
          text: "[5/5] Invariant Rules (M_rule, ω=5.0): Always use PostgreSQL in production",
        },
        { kind: "out", text: "✓ Workspace initialized: .exomind/orion-agent/" },
      ],
    },
  },
  {
    key: "recall",
    tabLabel: { tr: "3. Hatırla & Çağır", en: "3. Remember & Recall" },
    copySnippet:
      'exomind remember "Always use PostgreSQL for production storage, never SQLite."\nexomind recall "Which database should we use in production?"',
    highlightedFiles: [
      ".exomind/orion-agent/cards/",
      ".exomind/orion-agent/index.sqlite3",
    ],
    lines: {
      tr: [
        {
          kind: "cmd",
          text: '$ exomind remember "Üretimde daima PostgreSQL kullan, asla SQLite kullanma."',
        },
        { kind: "out", text: "✓ Kart yazıldı: tier=RULE · ω=5.0 · tokens=19 · FTS5 + HNSW güncel" },
        {
          kind: "cmd",
          text: '$ exomind recall "Üretim ortamında hangi veritabanını seçmeliyiz?"',
        },
        {
          kind: "accent",
          text: "[PINNED M_rule] S=0.842 · η_sem=54.1% · η_temp=5.9% · η_graph=40.0%",
        },
        {
          kind: "out",
          text: "  → Üretimde daima PostgreSQL kullan, asla SQLite kullanma. (19/1000 tok)",
        },
      ],
      en: [
        {
          kind: "cmd",
          text: '$ exomind remember "Always use PostgreSQL for production storage, never SQLite."',
        },
        { kind: "out", text: "✓ Stored card: tier=RULE · ω=5.0 · tokens=18 · FTS5 + HNSW synced" },
        {
          kind: "cmd",
          text: '$ exomind recall "Which database should we use in production?"',
        },
        {
          kind: "accent",
          text: "[PINNED M_rule] S=0.842 · η_sem=54.1% · η_temp=5.9% · η_graph=40.0%",
        },
        {
          kind: "out",
          text: "  → Always use PostgreSQL for production storage, never SQLite. (18/1000 tok)",
        },
      ],
    },
  },
  {
    key: "python",
    tabLabel: { tr: "4. Python API", en: "4. Python API" },
    copySnippet: `from exomind import ExoMindProfile, init_exomind_workspace, create_offline_pipeline

profile = ExoMindProfile(
    language="en",
    user_name="Cem",
    project_name="Orion Agent",
    rules=["Always use PostgreSQL in production, never SQLite."],
)
ws = init_exomind_workspace(profile)
pipeline = create_offline_pipeline(arm="arm4", token_budget=1000)
decision = pipeline.query("Which database for production?", current_turn=12)
print(decision.selected_cards[0].eta_sem, decision.tokens_used)`,
    highlightedFiles: [
      ".exomind/orion-agent/profile.yaml",
      ".exomind/orion-agent/cards/",
      ".exomind/orion-agent/index.sqlite3",
    ],
    lines: {
      tr: [
        { kind: "cmd", text: "from exomind import ExoMindProfile, init_exomind_workspace, create_offline_pipeline" },
        { kind: "out", text: "" },
        { kind: "out", text: 'profile = ExoMindProfile(language="tr", user_name="Cem", project_name="Orion Agent",' },
        { kind: "out", text: '                         rules=["Üretimde daima PostgreSQL kullan."])' },
        { kind: "out", text: "ws = init_exomind_workspace(profile)" },
        { kind: "out", text: 'pipeline = create_offline_pipeline(arm="arm4", token_budget=1000)' },
        { kind: "accent", text: 'decision = pipeline.query("Üretimde hangi DB?", current_turn=12)' },
        { kind: "muted", text: "# decision.tokens_used <= 1000 · decision.selected_cards[0].eta_graph" },
      ],
      en: [
        { kind: "cmd", text: "from exomind import ExoMindProfile, init_exomind_workspace, create_offline_pipeline" },
        { kind: "out", text: "" },
        { kind: "out", text: 'profile = ExoMindProfile(language="en", user_name="Cem", project_name="Orion Agent",' },
        { kind: "out", text: '                         rules=["Always use PostgreSQL in production."])' },
        { kind: "out", text: "ws = init_exomind_workspace(profile)" },
        { kind: "out", text: 'pipeline = create_offline_pipeline(arm="arm4", token_budget=1000)' },
        { kind: "accent", text: 'decision = pipeline.query("Which DB for production?", current_turn=12)' },
        { kind: "muted", text: "# decision.tokens_used <= 1000 · decision.selected_cards[0].eta_graph" },
      ],
    },
  },
];

const FILE_TREE = [
  { path: ".exomind/", depth: 0, note: "workspace root" },
  { path: ".exomind/active.json", depth: 1, note: "active project pointer" },
  { path: ".exomind/orion-agent/", depth: 1, note: "project slug" },
  { path: ".exomind/orion-agent/profile.yaml", depth: 2, note: "ExoMindProfile" },
  { path: ".exomind/orion-agent/Core.md", depth: 2, note: "identity & tone" },
  { path: ".exomind/orion-agent/Goals.md", depth: 2, note: "project milestones" },
  { path: ".exomind/orion-agent/Rules.md", depth: 2, note: "M_rule · ω=5.0" },
  { path: ".exomind/orion-agent/cards/", depth: 2, note: "Markdown memory cards" },
  { path: ".exomind/orion-agent/index.sqlite3", depth: 2, note: "SQLite FTS5 + metadata" },
];

export function TerminalWalkthrough({ lang }: TerminalWalkthroughProps) {
  const [activeKey, setActiveKey] = useState<StepKey>("init");
  const [replayNonce, setReplayNonce] = useState<number>(0);
  const [animState, setAnimState] = useState<{ key: string; count: number }>({
    key: "init-tr-0",
    count: 0,
  });
  const [copied, setCopied] = useState<boolean>(false);

  const activeStep = STEPS.find((s) => s.key === activeKey) ?? STEPS[0];
  const currentLines = activeStep.lines[lang];
  const animKey = `${activeKey}-${lang}-${replayNonce}`;
  const visibleCount = animState.key === animKey ? animState.count : 0;

  useEffect(() => {
    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 1;
      setAnimState({ key: animKey, count: idx });
      if (idx >= currentLines.length) {
        window.clearInterval(timer);
      }
    }, 150);

    return () => window.clearInterval(timer);
  }, [animKey, currentLines.length]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeStep.copySnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="walkthrough"
      aria-labelledby="exomind-terminal-title"
      className="border-b border-[#222630] bg-[#090A0D]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
        <div className="space-y-2.5 mb-8">
          <div className="inline-flex items-center gap-2 font-mono-tech text-[0.72rem] uppercase tracking-[0.08em] text-[#38BDF8]">
            <Terminal className="h-3.5 w-3.5" />
            <span>
              {lang === "tr"
                ? "HIZLI BAŞLANGIÇ · CLI & PYTHON SDK"
                : "QUICKSTART · CLI & PYTHON SDK"}
            </span>
          </div>
          <h2
            id="exomind-terminal-title"
            className="font-display text-[clamp(1.6rem,3vw,2.2rem)] leading-[1.15] tracking-[-0.03em] text-[#F4F3EE]"
          >
            {lang === "tr"
              ? "Kurulumdan 5 adımlı bilişsel çalışma alanına."
              : "From pip install to a 5-step cognitive workspace."}
          </h2>
          <p className="text-[0.94rem] text-[#8E95A4] max-w-[66ch] leading-[1.65]">
            {lang === "tr"
              ? "Her proje kendi yalıtılmış .exomind/<proje>/ dizininde Markdown kartları, SQLite FTS5 ve değişmez kural dosyasıyla yaşar. Tek komutla başlatın veya doğrudan Python hattına bağlayın."
              : "Every project lives in an isolated .exomind/<project>/ workspace backed by Markdown cards, SQLite FTS5, and invariant rules. Initialize via CLI or plug directly into Python."}
          </p>
        </div>

        {/* Step Tabs */}
        <div
          role="tablist"
          aria-label="ExoMind CLI Walkthrough Steps"
          className="flex flex-wrap gap-2 mb-5"
        >
          {STEPS.map((step) => {
            const isActive = step.key === activeKey;
            return (
              <button
                key={step.key}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveKey(step.key)}
                className={`font-mono-tech text-[0.78rem] px-3.5 py-2 rounded-[3px] border transition-colors cursor-pointer ${
                  isActive
                    ? "border-[#E85D2A] bg-[#231410] text-[#F4F3EE] font-semibold"
                    : "border-[#222630] bg-[#111318] text-[#8E95A4] hover:border-[#8E95A4] hover:text-[#F4F3EE]"
                }`}
              >
                {step.tabLabel[lang]}
              </button>
            );
          })}
        </div>

        {/* Terminal + File Tree Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Interactive Animated Terminal */}
          <div className="lg:col-span-8 border border-[#222630] bg-[#111318] rounded-[4px] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between border-b border-[#222630] px-4 py-2.5 bg-[#0D0F14]">
              <div className="flex items-center gap-2 font-mono-tech text-[0.72rem] text-[#8E95A4]">
                <FileCode2 className="h-3.5 w-3.5 text-[#E85D2A]" />
                <span>
                  {activeKey === "python" ? "python3 · exomind_demo.py" : "shell · exomind CLI"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReplayNonce((n) => n + 1)}
                  className="inline-flex items-center gap-1 border border-[#222630] bg-[#090A0D] hover:border-[#38BDF8] text-[#8E95A4] hover:text-[#F4F3EE] font-mono-tech text-[0.7rem] px-2 py-1 rounded-[2px] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>{lang === "tr" ? "Tekrar" : "Replay"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 border border-[#222630] bg-[#090A0D] hover:border-[#E85D2A] text-[#F4F3EE] font-mono-tech text-[0.7rem] px-2 py-1 rounded-[2px] transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-[#34D399]" />
                      <span className="text-[#34D399]">
                        {lang === "tr" ? "Kopyalandı" : "Copied"}
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 text-[#8E95A4]" />
                      <span>{lang === "tr" ? "Kodu Kopyala" : "Copy Code"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="p-5 bg-[#090A0D] font-mono-tech text-[0.82rem] leading-[1.75] min-h-[250px] overflow-x-auto">
              {currentLines.slice(0, visibleCount).map((line, i) => {
                const colorClass =
                  line.kind === "cmd"
                    ? "text-[#F4F3EE] font-semibold"
                    : line.kind === "accent"
                      ? "text-[#E85D2A]"
                      : line.kind === "prompt"
                        ? "text-[#38BDF8]"
                        : line.kind === "muted"
                          ? "text-[#8E95A4]"
                          : "text-[#34D399]";
                return (
                  <div key={`${activeKey}-${i}`} className={`${colorClass} whitespace-pre`}>
                    {line.text || "\u00A0"}
                  </div>
                );
              })}
              {visibleCount < currentLines.length && (
                <span className="inline-block w-2 h-4 bg-[#E85D2A] animate-pulse align-middle mt-1" />
              )}
            </div>
          </div>

          {/* Right: Live .exomind/<project>/ File Tree Preview */}
          <div className="lg:col-span-4 border border-[#222630] bg-[#111318] rounded-[4px] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between border-b border-[#222630] px-4 py-2.5 bg-[#0D0F14]">
              <div className="flex items-center gap-2 font-mono-tech text-[0.72rem] text-[#8E95A4]">
                <FolderTree className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>.exomind/&lt;project&gt;/</span>
              </div>
              <span className="font-mono-tech text-[0.68rem] text-[#8E95A4]">
                UTF-8 · LOCAL
              </span>
            </div>

            <div className="p-4 bg-[#090A0D] flex-1 font-mono-tech text-[0.76rem] space-y-1.5">
              {FILE_TREE.map((node) => {
                const isHighlighted = activeStep.highlightedFiles.includes(node.path);
                const shortName =
                  node.path === ".exomind/"
                    ? ".exomind/"
                    : node.path.endsWith("/")
                      ? node.path.split("/").slice(-2).join("/")
                      : node.path.split("/").pop();
                return (
                  <div
                    key={node.path}
                    style={{ paddingLeft: `${node.depth * 14}px` }}
                    className={`flex items-center justify-between gap-2 py-1 px-2 rounded-[2px] border transition-colors ${
                      isHighlighted
                        ? "border-[#E85D2A]/70 bg-[#231410] text-[#F4F3EE]"
                        : "border-transparent text-[#8E95A4]"
                    }`}
                  >
                    <span className="truncate">
                      {node.depth > 0 ? "├─ " : ""}
                      {shortName}
                    </span>
                    <span
                      className={`text-[0.66rem] shrink-0 ${
                        isHighlighted ? "text-[#E85D2A]" : "text-[#5F6675]"
                      }`}
                    >
                      {node.note}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
