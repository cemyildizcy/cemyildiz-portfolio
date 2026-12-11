"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check, Copy, FileCode2, FolderTree, RotateCcw, Terminal } from "lucide-react";
import type { Lang } from "./exomindData";

interface TerminalWalkthroughProps {
  lang: Lang;
}

type StepKey = "install" | "init" | "recall" | "python";
type PreviewFileKey = "profile.yaml" | "Core.md" | "Goals.md" | "Rules.md";

interface TerminalLine {
  kind: "cmd" | "prompt" | "out" | "accent" | "muted";
  text: string;
}

interface WalkthroughStep {
  key: StepKey;
  tabLabel: { tr: string; en: string };
  copySnippet: string;
  defaultFile: PreviewFileKey;
  lines: { tr: TerminalLine[]; en: TerminalLine[] };
}

const STEPS: WalkthroughStep[] = [
  {
    key: "install",
    tabLabel: { tr: "1. Kurulum", en: "1. Install" },
    copySnippet: "pip install exomind\nexomind info",
    defaultFile: "profile.yaml",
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
    defaultFile: "Core.md",
    lines: {
      tr: [
        { kind: "cmd", text: "$ exomind init" },
        { kind: "accent", text: "[1/5] Dil seçimi (tr/en): tr" },
        { kind: "prompt", text: "[2/5] Kullanıcı & bağlam: Araştırmacı · Ajan Sistemleri" },
        { kind: "prompt", text: "[3/5] Ajan kimliği & tonu: ExoMind · direkt, yüksek sinyal" },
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
        { kind: "prompt", text: "[2/5] User & context: Researcher · Autonomous Agents" },
        { kind: "prompt", text: "[3/5] Agent identity & tone: ExoMind · direct, high-signal" },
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
    defaultFile: "Rules.md",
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
    user_name="Researcher",
    project_name="Orion Agent",
    rules=["Always use PostgreSQL in production, never SQLite."],
)
ws = init_exomind_workspace(profile)
pipeline = create_offline_pipeline(arm="arm4", token_budget=1000)
decision = pipeline.query("Which database for production?", current_turn=12)
print(decision.selected_cards[0].eta_sem, decision.tokens_used)`,
    defaultFile: "Goals.md",
    lines: {
      tr: [
        { kind: "cmd", text: "from exomind import ExoMindProfile, init_exomind_workspace, create_offline_pipeline" },
        { kind: "out", text: "" },
        { kind: "out", text: 'profile = ExoMindProfile(language="tr", project_name="Orion Agent",' },
        { kind: "out", text: '                         rules=["Üretimde daima PostgreSQL kullan."])' },
        { kind: "out", text: "ws = init_exomind_workspace(profile)" },
        { kind: "out", text: 'pipeline = create_offline_pipeline(arm="arm4", token_budget=1000)' },
        { kind: "accent", text: 'decision = pipeline.query("Üretimde hangi DB?", current_turn=12)' },
        { kind: "muted", text: "# decision.tokens_used <= 1000 · decision.selected_cards[0].eta_graph" },
      ],
      en: [
        { kind: "cmd", text: "from exomind import ExoMindProfile, init_exomind_workspace, create_offline_pipeline" },
        { kind: "out", text: "" },
        { kind: "out", text: 'profile = ExoMindProfile(language="en", project_name="Orion Agent",' },
        { kind: "out", text: '                         rules=["Always use PostgreSQL in production."])' },
        { kind: "out", text: "ws = init_exomind_workspace(profile)" },
        { kind: "out", text: 'pipeline = create_offline_pipeline(arm="arm4", token_budget=1000)' },
        { kind: "accent", text: 'decision = pipeline.query("Which DB for production?", current_turn=12)' },
        { kind: "muted", text: "# decision.tokens_used <= 1000 · decision.selected_cards[0].eta_graph" },
      ],
    },
  },
];

const WORKSPACE_FILES: Record<
  PreviewFileKey,
  { note: string; content: { tr: string; en: string } }
> = {
  "profile.yaml": {
    note: "ExoMindProfile",
    content: {
      tr: `language: tr
project_name: Orion Agent
project_slug: orion-agent
arm: arm4
token_budget: 1000
rule_budget_cap: 250
weights: [0.50, 0.05, 0.45]`,
      en: `language: en
project_name: Orion Agent
project_slug: orion-agent
arm: arm4
token_budget: 1000
rule_budget_cap: 250
weights: [0.50, 0.05, 0.45]`,
    },
  },
  "Core.md": {
    note: "identity & tone",
    content: {
      tr: `# ExoMind — Çekirdek Kimlik
- Rol: Bilişsel Düşünme Ortağı
- Ton: direkt, yüksek sinyal
- Proje: Orion Agent (orion-agent)
- Nedensel Maske: t_i < t_q`,
      en: `# ExoMind — Core Identity
- Role: Cognitive Thinking Partner
- Tone: direct, high-signal
- Project: Orion Agent (orion-agent)
- Causal Mask: t_i < t_q`,
    },
  },
  "Goals.md": {
    note: "project milestones",
    content: {
      tr: `# Proje Hedefleri
- [x] B=1000 token bütçesi altında 0 ihlal
- [x] LoCoMo %94.77 token sıkıştırması
- [ ] Özel alan varlık grafı genişletmesi`,
      en: `# Project Goals
- [x] Enforce 0 violations under B=1000 cap
- [x] Achieve 94.77% LoCoMo token compression
- [ ] Extend domain entity concept graph`,
    },
  },
  "Rules.md": {
    note: "M_rule · ω=5.0",
    content: {
      tr: `# Değişmez Kurallar (M_rule, ω = 5.0)
- Üretimde daima PostgreSQL kullan, asla SQLite kullanma.
- Mimari kararlarda dosya yolu ve token maliyetini belirt.`,
      en: `# Invariant Rules (M_rule, ω = 5.0)
- Always use PostgreSQL in production, never SQLite.
- Cite file paths and token overhead in decisions.`,
    },
  },
};

export function TerminalWalkthrough({ lang }: TerminalWalkthroughProps) {
  const [activeKey, setActiveKey] = useState<StepKey>("init");
  const [selectedFile, setSelectedFile] = useState<PreviewFileKey>("Core.md");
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
    <motion.section
      id="walkthrough"
      aria-labelledby="exomind-terminal-title"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="border-b border-[#E2DDD5] bg-[#EFECE6]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
        <div className="space-y-2.5 mb-8">
          <div
            className="inline-flex items-center gap-2 text-[0.72rem] uppercase tracking-[0.08em] text-[#1D4ED8]"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>
              {lang === "tr"
                ? "HIZLI BAŞLANGIÇ · CLI & PYTHON SDK"
                : "QUICKSTART · CLI & PYTHON SDK"}
            </span>
          </div>
          <h2
            id="exomind-terminal-title"
            className="text-[clamp(1.65rem,3.1vw,2.25rem)] leading-[1.15] tracking-[-0.03em] font-semibold text-[#0D1117]"
          >
            {lang === "tr"
              ? "Kurulumdan 5 adımlı bilişsel çalışma alanına."
              : "From pip install to a 5-step cognitive workspace."}
          </h2>
          <p className="text-[0.94rem] text-[#4B5563] max-w-[66ch] leading-[1.68]">
            {lang === "tr"
              ? "Her proje kendi yalıtılmış .exomind/<proje>/ dizininde Markdown kartları, SQLite FTS5 ve değişmez kural dosyasıyla yaşar. Sağdaki dosya ağacına tıklayarak üretilen dosyaları inceleyin."
              : "Every project lives in an isolated .exomind/<project>/ workspace backed by Markdown cards, SQLite FTS5, and invariant rules. Click any file in the workspace tree to inspect its structure."}
          </p>
        </div>

        {/* Morphing layoutId Step Tabs */}
        <div
          role="tablist"
          aria-label="ExoMind CLI Walkthrough Steps"
          className="inline-flex flex-wrap gap-1.5 mb-5 p-1 bg-[#FFFFFF] border border-[#E2DDD5] rounded-[3px]"
        >
          {STEPS.map((step) => {
            const isActive = step.key === activeKey;
            return (
              <button
                key={step.key}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => {
                  setActiveKey(step.key);
                  setSelectedFile(step.defaultFile);
                }}
                className={`relative px-3.5 py-2 rounded-[2px] text-[0.76rem] transition-colors cursor-pointer ${
                  isActive ? "text-[#FFFFFF] font-semibold" : "text-[#4B5563] hover:text-[#0D1117]"
                }`}
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {isActive && (
                  <motion.span
                    layoutId="exomind-cli-tab"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 bg-[#1D4ED8] rounded-[2px]"
                  />
                )}
                <span className="relative z-10">{step.tabLabel[lang]}</span>
              </button>
            );
          })}
        </div>

        {/* High-Contrast Console + Clickable File Previewer Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: High-Contrast #0D1117 Terminal */}
          <div className="lg:col-span-7 border border-[#1F2937] bg-[#0D1117] rounded-[4px] overflow-hidden flex flex-col">
            <div
              className="flex items-center justify-between border-b border-[#1F2937] px-4 py-2.5 bg-[#111827]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <div className="flex items-center gap-2 text-[0.72rem] text-[#9CA3AF]">
                <FileCode2 className="h-3.5 w-3.5 text-[#60A5FA]" />
                <span>
                  {activeKey === "python" ? "python3 · exomind_demo.py" : "shell · exomind CLI"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReplayNonce((n) => n + 1)}
                  className="inline-flex items-center gap-1 border border-[#374151] bg-[#0D1117] hover:border-[#60A5FA] text-[#9CA3AF] hover:text-[#E6EDF3] text-[0.68rem] px-2 py-1 rounded-[2px] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>{lang === "tr" ? "Tekrar" : "Replay"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 border border-[#374151] bg-[#0D1117] hover:border-[#34D399] text-[#E6EDF3] text-[0.68rem] px-2 py-1 rounded-[2px] transition-colors cursor-pointer"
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
                      <Copy className="h-3 w-3 text-[#9CA3AF]" />
                      <span>{lang === "tr" ? "Kodu Kopyala" : "Copy Code"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div
              className="p-5 bg-[#0D1117] text-[0.8rem] leading-[1.78] min-h-[260px] overflow-x-auto"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              {currentLines.slice(0, visibleCount).map((line, i) => {
                const colorClass =
                  line.kind === "cmd"
                    ? "text-[#60A5FA] font-semibold"
                    : line.kind === "accent"
                      ? "text-[#FBBF24]"
                      : line.kind === "prompt"
                        ? "text-[#E6EDF3]"
                        : line.kind === "muted"
                          ? "text-[#6B7280]"
                          : "text-[#34D399]";
                return (
                  <div key={`${activeKey}-${i}`} className={`${colorClass} whitespace-pre`}>
                    {line.text || "\u00A0"}
                  </div>
                );
              })}
              {visibleCount < currentLines.length && (
                <span className="inline-block w-2 h-4 bg-[#60A5FA] animate-pulse align-middle mt-1" />
              )}
            </div>
          </div>

          {/* Right: Clickable .exomind/<project>/ File Inspector */}
          <div className="lg:col-span-5 border border-[#E2DDD5] bg-[#FFFFFF] rounded-[4px] overflow-hidden flex flex-col">
            <div
              className="flex items-center justify-between border-b border-[#E2DDD5] px-4 py-2.5 bg-[#F8F7F4]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <div className="flex items-center gap-2 text-[0.72rem] text-[#0D1117] font-medium">
                <FolderTree className="h-3.5 w-3.5 text-[#B45309]" />
                <span>.exomind/orion-agent/</span>
              </div>
              <span className="text-[0.66rem] text-[#6B7280]">
                {lang === "tr" ? "Dosya seçin" : "Click to inspect"}
              </span>
            </div>

            {/* Clickable file buttons */}
            <div
              className="p-3 border-b border-[#E2DDD5] bg-[#F8F7F4] grid grid-cols-2 gap-1.5"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              {(Object.keys(WORKSPACE_FILES) as PreviewFileKey[]).map((fileKey) => {
                const active = selectedFile === fileKey;
                return (
                  <button
                    key={fileKey}
                    type="button"
                    onClick={() => setSelectedFile(fileKey)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-[2px] border text-left text-[0.72rem] transition-colors cursor-pointer ${
                      active
                        ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8] font-semibold"
                        : "border-[#E2DDD5] bg-[#FFFFFF] text-[#4B5563] hover:border-[#1D4ED8]"
                    }`}
                  >
                    <span className="truncate">{fileKey}</span>
                    <span className="text-[0.62rem] text-[#6B7280] ml-1 hidden sm:inline">
                      {WORKSPACE_FILES[fileKey].note}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected file content */}
            <div
              className="p-4 bg-[#FFFFFF] flex-1 text-[0.76rem] leading-[1.7] text-[#0D1117] overflow-x-auto"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <div className="text-[0.68rem] text-[#6B7280] mb-2">
                .exomind/orion-agent/{selectedFile}
              </div>
              <pre className="m-0 whitespace-pre-wrap text-[#0D1117]">
                {WORKSPACE_FILES[selectedFile].content[lang]}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
