"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Check, Copy, ExternalLink, FileText, Search } from "lucide-react";
import { ExoMindMark } from "./ExoMindMark";
import type { Lang } from "./exomindData";

function CodeBlock({
  code,
  label,
  lang,
}: {
  code: string;
  label?: string;
  lang: Lang;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-[8px] overflow-hidden border border-[#1F2430] bg-[#0B0D12] my-4">
      <div
        className="flex items-center justify-between px-4 py-2 bg-[#11141C] border-b border-white/[0.08] text-[0.72rem] text-[#9CA3AF]"
        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
      >
        <span>{label ?? "shell"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-[#D1D5DB] hover:text-[#FFFFFF] transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#34D399]" />
              <span className="text-[#34D399]">
                {lang === "tr" ? "Kopyalandı" : "Copied"}
              </span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>{lang === "tr" ? "Kopyala" : "Copy"}</span>
            </>
          )}
        </button>
      </div>
      <pre
        className="m-0 p-4 text-[0.8rem] leading-[1.7] text-[#F3F4F6] overflow-x-auto"
        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

const BIBTEX = `@inproceedings{yildiz2026exomind,
  title     = {ExoMind: Cognitive-Inspired Multi-Criteria Decision Making Memory Architecture for Budgeted Long-Term LLM Conversations},
  author    = {Y{\\i}ld{\\i}z, Cem},
  year      = {2026},
  url       = {https://exomind.tr},
  note      = {T{\\"U}B{\\.I}TAK 2209-A Research Project, Eski{\\c{s}}ehir Osmangazi University}
}`;

const INSTALL_TABS = [
  { key: "pip", label: "pip", cmd: "pip install exomind" },
  { key: "uv", label: "uv", cmd: "uv pip install exomind" },
  { key: "dense", label: "pip[dense]", cmd: 'pip install "exomind[dense]"' },
  {
    key: "dev",
    label: "Dev",
    cmd: 'git clone https://github.com/cemyildizcy/exomind.git && uv pip install -e ".[dev,research]"',
  },
] as const;

const DOCS_NAV = {
  tr: [
    { id: "quickstart", label: "1. Hızlı Kurulum", keywords: "kurulum quickstart pip uv init mcp hooks" },
    { id: "when-to-use", label: "2. Mimari Karşılaştırma", keywords: "karşılaştırma vector rag sliding window fark" },
    { id: "cli", label: "3. CLI & MCP Referansı", keywords: "init mcp hooks list inspect supersede forget sync doctor compact remember recall" },
    { id: "python", label: "4. Python SDK", keywords: "pipeline memorycard memorytier ollama huggingface" },
    { id: "workspace", label: "5. Çalışma Alanı & Notlar", keywords: "exomind rules core goals sqlite obsidian windows utf-8" },
    { id: "release", label: "6. Sürüm v0.3.0, Lisans & Atıf", keywords: "v0.3.0 mit bibtex pdf katkı" },
  ],
  en: [
    { id: "quickstart", label: "1. Local Quickstart", keywords: "install quickstart pip uv init mcp hooks" },
    { id: "when-to-use", label: "2. Architecture Comparison", keywords: "comparison vector rag sliding window" },
    { id: "cli", label: "3. CLI & MCP Reference", keywords: "init mcp hooks list inspect supersede forget sync doctor compact remember recall" },
    { id: "python", label: "4. Python SDK", keywords: "pipeline memorycard memorytier ollama huggingface" },
    { id: "workspace", label: "5. Workspace Layout & Notes", keywords: "exomind rules core goals sqlite obsidian windows utf-8" },
    { id: "release", label: "6. Release v0.3.0, License & Cite", keywords: "v0.3.0 mit bibtex pdf contribute" },
  ],
} as const;

export function ExoMindDocs() {
  const [lang, setLang] = useState<Lang>("tr");
  const [searchQuery, setSearchQuery] = useState("");
  const [installKey, setInstallKey] = useState<(typeof INSTALL_TABS)[number]["key"]>("pip");
  const [bibCopied, setBibCopied] = useState(false);

  const filteredNav = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = DOCS_NAV[lang];
    if (!q) return list;
    return list.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.keywords.toLowerCase().includes(q)
    );
  }, [lang, searchQuery]);

  const activeInstallCmd =
    INSTALL_TABS.find((t) => t.key === installKey)?.cmd ?? INSTALL_TABS[0].cmd;

  const handleCopyBib = async () => {
    try {
      await navigator.clipboard.writeText(BIBTEX);
      setBibCopied(true);
      setTimeout(() => setBibCopied(false), 1800);
    } catch {
      setBibCopied(false);
    }
  };

  const walkthroughCode =
    lang === "tr"
      ? `# 1. 6 adımlık sihirbazla .exomind/<proje>/ alanını oluştur
exomind init

# 2. Sabit bir kural ve bir karar notu kaydet
exomind remember "Üretimde daima PostgreSQL kullan, asla SQLite kullanma." --rule
exomind remember "PgBouncer bağlantı havuzu testi 19.8 ms ortalama gecikme verdi."

# 3. Kurulu ajanları algıla, yerel kancaları ve native stdio MCP sunucusunu bağla
exomind hooks install --auto --mcp

# 4. 1000 token bütçesi içinde üç eksenli skoruyla hatırlama sorgusu çalıştır
exomind recall "Üretim veritabanı olarak ne seçmeliyiz?"

# 5. Kuralları listele, gerektiğinde supersede ile güncelle veya senkronize et
exomind list --tier rule
exomind sync
exomind doctor --fix`
      : `# 1. Initialize .exomind/<project>/ with the 6-step wizard
exomind init

# 2. Pin an invariant rule and record a technical decision
exomind remember "Always use PostgreSQL in production; never use SQLite." --rule
exomind remember "PgBouncer pooling benchmark measured 19.8 ms mean query latency."

# 3. Auto-detect installed agents and wire hooks + native stdio MCP
exomind hooks install --auto --mcp

# 4. Run a budgeted recall with three-axis score attribution
exomind recall "Which database should we use in production?"

# 5. Inspect rules, reconcile manual Markdown edits, and run health checks
exomind list --tier rule
exomind sync
exomind doctor --fix`;

  const pythonSdkCode =
    lang === "tr"
      ? `from exomind import (
    ExoMindProfile,
    init_exomind_workspace,
    create_offline_pipeline,
    GateDecision,
)

profile = ExoMindProfile(
    language="tr",
    user_name="Cem",
    project_name="Orion Agent",
    rules=["Üretimde daima PostgreSQL kullan, asla SQLite kullanma."],
)
ws = init_exomind_workspace(profile)

pipeline = create_offline_pipeline(arm="arm4", token_budget=1000)
decision: GateDecision = pipeline.query("Üretimde hangi DB kullanılmalı?", current_turn=12)

for card in decision.selected_cards:
    print(card.tier, card.score, card.content)`
      : `from exomind import (
    ExoMindProfile,
    init_exomind_workspace,
    create_offline_pipeline,
    GateDecision,
)

profile = ExoMindProfile(
    language="en",
    user_name="Cem",
    project_name="Orion Agent",
    rules=["Always use PostgreSQL in production; never use SQLite."],
)
ws = init_exomind_workspace(profile)

pipeline = create_offline_pipeline(arm="arm4", token_budget=1000)
decision: GateDecision = pipeline.query("Which database is required in production?", current_turn=12)

for card in decision.selected_cards:
    print(card.tier, card.score, card.content)`;

  const pythonBackendCode =
    lang === "tr"
      ? `from exomind import OllamaLlamaCppBackend, HuggingFaceNF4Backend

# Yerel Ollama modeli (llama3:8b, qwen2.5:7b vb.)
backend = OllamaLlamaCppBackend(model_name="llama3:8b")

# Veya 4-bit NF4 yerel HuggingFace GPU modeli (exomind[dense] ile)
# backend = HuggingFaceNF4Backend(model_id="meta-llama/Meta-Llama-3-8B-Instruct")`
      : `from exomind import OllamaLlamaCppBackend, HuggingFaceNF4Backend

# Local Ollama backend (llama3:8b, qwen2.5:7b, etc.)
backend = OllamaLlamaCppBackend(model_name="llama3:8b")

# Or 4-bit NF4 local HuggingFace GPU backend (requires exomind[dense])
# backend = HuggingFaceNF4Backend(model_id="meta-llama/Meta-Llama-3-8B-Instruct")`;

  const workspaceTreeCode =
    lang === "tr"
      ? `.exomind/
├── active.json            # Aktif proje işaretçisi (üst dizin araması destekli)
└── orion-agent/
    ├── profile.yaml       # Proje profili ve bütçe ayarları
    ├── Core.md            # Ajan kimliği ve proje bağlamı
    ├── Rules.md           # Sabit değişmez kurallar (zaman bozunmasından muaf)
    ├── Goals.md           # Proje hedefleri
    ├── Last-Session.md    # Oturum kimliğiyle tekilleştirilmiş devir kartları
    ├── Threads.md         # Açık iş başlıkları
    ├── Journal.md         # Kilometre taşı günlüğü
    ├── daily/             # Otomatik günlük oturum logları (YYYY-MM-DD.md)
    ├── knowledge/         # Derlenmiş bilgi notları (index.md + concepts/)
    ├── receipts/          # Kaynak bağlantılı iş fişleri
    ├── archive/           # compact ve supersede ile arşivlenen eski kayıtlar
    ├── cards/             # Markdown bellek kartları
    ├── memory.sqlite      # Yerel SQLite FTS5 (WAL) + nedensel indeks
    └── .obsidian/         # İsteğe bağlı: --obsidian ile Graph View + Dashboard.md`
      : `.exomind/
├── active.json            # Active project pointer (supports parent-dir lookup)
└── orion-agent/
    ├── profile.yaml       # Project profile and token budget settings
    ├── Core.md            # Agent identity and repository scope
    ├── Rules.md           # Pinned invariant rules (exempt from decay)
    ├── Goals.md           # Project milestones
    ├── Last-Session.md    # Session-ID deduplicated handoff cards
    ├── Threads.md         # Open work streams
    ├── Journal.md         # Milestone journal
    ├── daily/             # Daily session logs (YYYY-MM-DD.md)
    ├── knowledge/         # Synthesized knowledge notes (index.md + concepts/)
    ├── receipts/          # Source-linked work receipts
    ├── archive/           # Archived cards from compact and supersede
    ├── cards/             # Plain Markdown memory cards
    ├── memory.sqlite      # Local SQLite FTS5 (WAL) + causal index
    └── .obsidian/         # Optional: generated only via --obsidian`;

  return (
    <div lang={lang} className="min-h-screen bg-[#FFFFFF] text-[#0B0D12] overflow-x-clip">
      {/* Sticky Clean Architectural Docs Header */}
      <header className="sticky top-0 z-40 h-14 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E5E7EB]">
        <div className="mx-auto max-w-[1220px] h-full px-4 sm:px-10 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <Link
              href="/exomind"
              className="inline-flex items-center gap-1.5 text-[0.82rem] font-semibold text-[#4B5563] hover:text-[#0B0D12] transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>ExoMind</span>
            </Link>
            <span className="h-4 w-[1px] bg-[#E5E7EB] shrink-0" />
            <div className="inline-flex items-center gap-2 min-w-0">
              <ExoMindMark size={20} tone="light" showWordmark={false} />
              <span className="text-[0.84rem] sm:text-[0.88rem] font-bold text-[#0B0D12] truncate">
                {lang === "tr" ? "Dokümantasyon" : "Documentation"}
              </span>
              <span
                className="hidden sm:inline-block text-[0.68rem] font-semibold px-2 py-0.5 rounded-[4px] bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                v0.3.0
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://github.com/cemyildizcy/exomind"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 text-[0.8rem] font-semibold text-[#4B5563] hover:text-[#2563EB]"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <div
              role="group"
              aria-label="Language switch"
              className="inline-flex items-center rounded-[6px] p-0.5 bg-[#F3F4F6] border border-[#E5E7EB]"
            >
              {(["tr", "en"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`text-[0.68rem] font-bold uppercase px-2.5 py-0.5 rounded-[4px] transition-colors cursor-pointer ${
                    lang === code
                      ? "bg-[#0B0D12] text-[#FFFFFF]"
                      : "text-[#6B7280] hover:text-[#0B0D12]"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout: Sticky Left Sidebar with Live Search + Docs Content */}
      <div className="mx-auto max-w-[1220px] px-4 sm:px-10 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Sidebar */}
        <aside className="lg:col-span-3 min-w-0">
          <div className="lg:sticky lg:top-24 space-y-5">
            <div className="inline-flex items-center gap-2 text-[0.74rem] font-bold uppercase tracking-[0.06em] text-[#2563EB]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>{lang === "tr" ? "Kütüphane Rehberi" : "Library Reference"}</span>
            </div>

            {/* Instant Search / Filter Input (single crisp cobalt focus ring, zero double border) */}
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === "tr" ? "Dokümanlarda ara..." : "Filter sections..."}
                aria-label={lang === "tr" ? "Dokümanlarda ara" : "Filter documentation sections"}
                className="w-full pl-8 pr-3 py-2 text-[0.8rem] bg-[#F8F9FB] border border-[#E5E7EB] rounded-[6px] text-[#0B0D12] placeholder:text-[#9CA3AF] focus:outline-none focus-visible:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/25"
              />
            </div>

            <nav
              aria-label="Documentation sections"
              className="flex flex-row lg:flex-col flex-wrap gap-1"
            >
              {filteredNav.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="px-3 py-2 rounded-[6px] text-[0.84rem] font-semibold text-[#4B5563] hover:text-[#0B0D12] hover:bg-[#F3F4F6] transition-colors"
                >
                  {item.label}
                </a>
              ))}
              {filteredNav.length === 0 && (
                <span className="px-3 py-2 text-[0.8rem] text-[#9CA3AF]">
                  {lang === "tr" ? "Eşleşen bölüm yok." : "No matching sections."}
                </span>
              )}
            </nav>

            <div className="pt-4 border-t border-[#E5E7EB] space-y-2 text-[0.8rem]">
              <a
                href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#8C6220] hover:underline"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>{lang === "tr" ? "IEEE Bildiri (PDF)" : "IEEE Paper (PDF)"}</span>
              </a>
            </div>
          </div>
        </aside>

        {/* Documentation Article */}
        <main className="lg:col-span-9 min-w-0 w-full max-w-[820px] space-y-16">
          {/* Intro */}
          <div className="space-y-3 border-b border-[#E5E7EB] pb-8">
            <h1 className="text-[clamp(2rem,4vw,2.85rem)] font-extrabold tracking-[-0.04em] leading-[1.08] text-[#0B0D12]">
              {lang === "tr" ? "ExoMind Dokümantasyonu" : "ExoMind Documentation"}
            </h1>
            <p className="text-[1rem] leading-[1.7] text-[#4B5563] m-0">
              {lang === "tr"
                ? "Yerel kurulum, CLI komutları, native stdio MCP sunucusu, kanca yaşam döngüsü, Python SDK ve düz Markdown çalışma alanı dosya düzeni."
                : "Local setup, CLI commands, native stdio MCP server, agent lifecycle hooks, Python SDK, and plain Markdown workspace layout."}
            </p>
          </div>

          {/* 1. QUICKSTART */}
          <section id="quickstart" className="scroll-mt-20 space-y-4">
            <h2 className="text-[1.55rem] font-extrabold tracking-[-0.03em] text-[#0B0D12]">
              {lang === "tr" ? "1. Hızlı Kurulum" : "1. Local Quickstart"}
            </h2>
            <p className="text-[0.94rem] leading-[1.7] text-[#4B5563]">
              {lang === "tr" ? (
                <>
                  ExoMind v0.3.0 çekirdek paketi 50 MB altındadır ve harici veritabanı gerektirmez.
                  Yoğun vektör gömme (
                  <code className="bg-[#F3F4F6] px-1.5 py-0.5 rounded-[3px] text-[0.86em] text-[#0B0D12]">
                    bge-m3
                  </code>{" "}
                  + FAISS) veya NLP ekleri isteğe bağlı olarak kurulabilir:
                </>
              ) : (
                <>
                  The ExoMind v0.3.0 core install is under 50 MB with zero external database
                  servers. Dense embedding (
                  <code className="bg-[#F3F4F6] px-1.5 py-0.5 rounded-[3px] text-[0.86em] text-[#0B0D12]">
                    bge-m3
                  </code>{" "}
                  + FAISS) and NLP extras are opt-in:
                </>
              )}
            </p>

            {/* 4-Tab Install Switcher */}
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[6px] bg-[#F3F4F6] border border-[#E5E7EB]">
              {INSTALL_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setInstallKey(tab.key)}
                  className={`px-3 py-1 rounded-[4px] text-[0.74rem] font-bold transition-colors cursor-pointer ${
                    installKey === tab.key
                      ? "bg-[#0B0D12] text-[#FFFFFF]"
                      : "text-[#4B5563] hover:text-[#0B0D12]"
                  }`}
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <CodeBlock lang={lang} label={`install · ${installKey}`} code={activeInstallCmd} />

            <CodeBlock
              lang={lang}
              label={lang === "tr" ? "uçtan uca yerel akış" : "end-to-end local walkthrough"}
              code={walkthroughCode}
            />

            <div className="pt-2 space-y-2">
              <h3 className="text-[1.12rem] font-extrabold tracking-[-0.02em] text-[#0B0D12]">
                {lang === "tr"
                  ? "Tek Promptla Ajanına Kurdur (Claude Code / Codex / Cursor / OpenCode / Hermes / Antigravity)"
                  : "Install with One Prompt in Your Coding Agent"}
              </h3>
              <p className="text-[0.9rem] leading-[1.65] text-[#4B5563]">
                {lang === "tr"
                  ? "Aşağıdaki promptu ajanına yapıştır; paketi kursun, .exomind/ alanını başlatsın, kancalar + native MCP sunucusunu bağlasın ve exomind doctor ile doğrulasın:"
                  : "Paste this prompt into your coding agent to install ExoMind v0.3.0, initialize .exomind/, wire hooks + native MCP, and verify with exomind doctor:"}
              </p>
              <CodeBlock
                lang={lang}
                label={lang === "tr" ? "tek prompt · ajan kurulumu" : "one prompt · agent setup"}
                code={
                  lang === "tr"
                    ? `Bu projeye ExoMind v0.3.0 yerel belleğini, kancalarını ve native MCP sunucusunu kur:
1. Terminalde \`pip install -U exomind\` çalıştır.
2. Proje kökünde \`exomind init\` çalıştır ve değişmez kurallarımızı \`Rules.md\` dosyasına sabitle.
3. \`exomind hooks install --auto --mcp\` ile yerel kancaları ve native stdio MCP sunucusunu bağla, ardından \`exomind doctor\` ile doğrula.`
                    : `Install and wire ExoMind v0.3.0 local memory, hooks, and native MCP server for this repository:
1. Run \`pip install -U exomind\` in the terminal.
2. Run \`exomind init\` in the project root and pin our invariant rules in \`Rules.md\`.
3. Run \`exomind hooks install --auto --mcp\` to wire local lifecycle hooks and the stdio MCP server, then verify with \`exomind doctor\`.`
                }
              />
            </div>
          </section>

          {/* 2. ARCHITECTURE COMPARISON */}
          <section id="when-to-use" className="scroll-mt-20 space-y-4">
            <h2 className="text-[1.55rem] font-extrabold tracking-[-0.03em] text-[#0B0D12]">
              {lang === "tr" ? "2. Mimari Karşılaştırma" : "2. Architecture Comparison"}
            </h2>
            <p className="text-[0.94rem] leading-[1.7] text-[#4B5563]">
              {lang === "tr"
                ? "Tek seferlik kısa sohbetlerde ham bağlam yeterlidir. Haftalarca süren çok oturumlu kodlama akışlarında bellek yapısı belirleyici olur:"
                : "Raw context windows work for short one-off chats. Across multi-session coding workflows, explicit memory mechanics matter:"}
            </p>
            <div className="border border-[#E5E7EB] rounded-[8px] overflow-x-auto">
              <table className="w-full text-left border-collapse text-[0.84rem] min-w-[600px]">
                <thead>
                  <tr className="bg-[#F8F9FB] border-b border-[#E5E7EB] text-[#4B5563]">
                    <th className="py-3 px-4 font-bold">{lang === "tr" ? "Özellik" : "Capability"}</th>
                    <th className="py-3 px-4 font-bold">{lang === "tr" ? "Kayan Pencere" : "Sliding Window"}</th>
                    <th className="py-3 px-4 font-bold">Vector RAG</th>
                    <th className="py-3 px-4 font-bold text-[#2563EB]">ExoMind v0.3.0</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {[
                    [
                      lang === "tr" ? "Uzun sohbet hatırlama" : "Long-horizon recall",
                      lang === "tr" ? "Eski mesajlar düşer" : "Old turns dropped",
                      lang === "tr" ? "Orta (tek adım)" : "Moderate (single-hop)",
                      lang === "tr" ? "Yüksek (+0.1876 MRR)" : "High (+0.1876 MRR)",
                    ],
                    [
                      lang === "tr" ? "Gürültü süzme" : "Noise attenuation",
                      lang === "tr" ? "Yalnızca sabit kesme" : "Hard cutoff only",
                      lang === "tr" ? "Eski gürültü geri gelir" : "Old noise resurfaces",
                      lang === "tr" ? "Saat tabanlı Ebbinghaus + pekiştirme" : "Wall-clock Ebbinghaus + reinforcement",
                    ],
                    [
                      lang === "tr" ? "Değişmez kural koruması" : "Invariant rule lane",
                      lang === "tr" ? "Yok" : "None",
                      lang === "tr" ? "Yok" : "None",
                      lang === "tr" ? "Sabit Rules.md şeridi + supersede" : "Pinned Rules.md lane + supersede",
                    ],
                    [
                      lang === "tr" ? "Token bütçesi" : "Token budget",
                      lang === "tr" ? "Sabit" : "Fixed",
                      lang === "tr" ? "Yaklaşık (top-k)" : "Approximate (top-k)",
                      lang === "tr" ? "Kesin (0 ihlal, %94.77 LoCoMo TCR)" : "Strict (0 violations, 94.77% LoCoMo TCR)",
                    ],
                    [
                      lang === "tr" ? "Seçim açıklaması" : "Recall explainability",
                      lang === "tr" ? "Yok" : "None",
                      lang === "tr" ? "Yalnızca kosinüs skoru" : "Cosine score only",
                      lang === "tr" ? "3 eksenli η katkı payları" : "3-axis η score breakdown",
                    ],
                  ].map(([feat, sw, rag, exo]) => (
                    <tr key={feat}>
                      <td className="py-3 px-4 font-semibold text-[#0B0D12]">{feat}</td>
                      <td className="py-3 px-4 text-[#6B7280]">{sw}</td>
                      <td className="py-3 px-4 text-[#6B7280]">{rag}</td>
                      <td className="py-3 px-4 font-semibold text-[#0B0D12] bg-[#EFF6FF]/60">{exo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 3. CLI & MCP REFERENCE */}
          <section id="cli" className="scroll-mt-20 space-y-4">
            <h2 className="text-[1.55rem] font-extrabold tracking-[-0.03em] text-[#0B0D12]">
              {lang === "tr" ? "3. CLI & MCP Referansı" : "3. CLI & MCP Reference"}
            </h2>
            <p className="text-[0.94rem] leading-[1.7] text-[#4B5563]">
              {lang === "tr" ? (
                <>
                  Tüm komutlar alt dizinlerden yukarı doğru{" "}
                  <code className="bg-[#F3F4F6] px-1.5 py-0.5 rounded-[3px] text-[0.86em] text-[#0B0D12]">
                    .exomind/
                  </code>{" "}
                  çalışma alanını otomatik bulur ve Windows UTF-8 konsol uyumludur.{" "}
                  <code className="bg-[#F3F4F6] px-1.5 py-0.5 rounded-[3px] text-[0.86em] text-[#0B0D12]">
                    python -m exomind
                  </code>{" "}
                  doğrudan desteklenir:
                </>
              ) : (
                <>
                  Every command walks up parent directories to locate{" "}
                  <code className="bg-[#F3F4F6] px-1.5 py-0.5 rounded-[3px] text-[0.86em] text-[#0B0D12]">
                    .exomind/
                  </code>
                  , enforces UTF-8 console output on Windows, and works via both{" "}
                  <code className="bg-[#F3F4F6] px-1.5 py-0.5 rounded-[3px] text-[0.86em] text-[#0B0D12]">
                    exomind
                  </code>{" "}
                  and{" "}
                  <code className="bg-[#F3F4F6] px-1.5 py-0.5 rounded-[3px] text-[0.86em] text-[#0B0D12]">
                    python -m exomind
                  </code>
                  :
                </>
              )}
            </p>
            <div className="border border-[#E5E7EB] rounded-[8px] overflow-x-auto max-w-full">
              <table className="w-full text-left border-collapse text-[0.82rem] min-w-[580px]">
                <thead>
                  <tr className="bg-[#F8F9FB] border-b border-[#E5E7EB] text-[#4B5563]">
                    <th className="py-3 px-4 font-bold">{lang === "tr" ? "Komut" : "Command"}</th>
                    <th className="py-3 px-4 font-bold">{lang === "tr" ? "Açıklama" : "Description"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {[
                    [
                      "exomind init [--obsidian | --no-obsidian] [--force]",
                      lang === "tr"
                        ? "6 adımlık sihirbazla .exomind/<proje>/ dizinini kurar. Mevcut çalışma alanını --force olmadan ezmez."
                        : "Runs the 6-step setup wizard to scaffold .exomind/<project>/. Guards existing workspaces unless --force is passed.",
                    ],
                    [
                      "exomind mcp [--dir PATH]",
                      lang === "tr"
                        ? "Sıfır ağır bağımlılıkla native stdio JSON-RPC 2.0 MCP sunucusunu başlatır (exomind_recall, exomind_remember, exomind_list, exomind_supersede, exomind_forget, exomind_status, exomind_doctor)."
                        : "Starts the native stdio JSON-RPC 2.0 MCP server exposing exomind_recall, exomind_remember, exomind_list, exomind_supersede, exomind_forget, exomind_status, and exomind_doctor.",
                    ],
                    [
                      "exomind hooks install --auto [--mcp] / detect / uninstall",
                      lang === "tr"
                        ? "Projede algılanan ajanlar (claude, codex, cursor, opencode, hermes, antigravity) için venv-uyumlu kanca ve MCP yapılandırmasını algılar, kurar veya kaldırır."
                        : "Detects installed agents (claude, codex, cursor, opencode, hermes, antigravity) and installs or uninstalls venv-safe hooks + optional MCP config.",
                    ],
                    [
                      "exomind hook session-start / session-end",
                      lang === "tr"
                        ? "Açılışta bütçeli bağlamı enjekte eder; kapanışta stdin JSON ve transcript_path okuyarak session_id bazlı tekilleştirilmiş devir kartı ve günlük kayıt yazar."
                        : "Injects budgeted context at start; on exit reads stdin JSON and transcript_path to upsert a session_id-deduplicated handoff card and daily log.",
                    ],
                    [
                      'exomind remember "<metin>" [--rule]',
                      lang === "tr"
                        ? "Yeni bir konuşma notu veya sabit kural (--rule) kaydeder; aktif kurallarla çelişki tespit ederse uyarı verir."
                        : "Stores a memory card or pinned invariant rule (--rule), issuing a write-time warning if it conflicts with an active rule.",
                    ],
                    [
                      'exomind recall "<sorgu>" [--budget 1000]',
                      lang === "tr"
                        ? "Hibrit SQLite FTS5 BM25 + semantik + gerçek saat Ebbinghaus puanlamasıyla bütçe içi kartları ve katkı paylarını döndürür."
                        : "Runs hybrid SQLite FTS5 BM25 + semantic + wall-clock Ebbinghaus recall within budget with score breakdowns.",
                    ],
                    [
                      "exomind list / inspect / supersede / forget",
                      lang === "tr"
                        ? "Kart ve kuralları listeler, tekil kartı inceler, eski bir kuralı yeni metinle değiştirip arşivler (supersede) veya kaydı yumuşak biçimde arşivler (forget)."
                        : "Lists cards/rules, inspects a single card, replaces a rule while archiving the prior version (supersede), or soft-archives a card (forget).",
                    ],
                    [
                      "exomind sync / doctor [--fix] [--json]",
                      lang === "tr"
                        ? "Elle düzenlenen Rules.md ile SQLite dizinini çift yönlü eşitler; bütünlük ve kanca sağlığını denetler (--fix ile onarır)."
                        : "Reconciles manual Rules.md edits with SQLite in both directions; audits workspace integrity and hooks (--fix auto-repairs drift).",
                    ],
                    [
                      "exomind compact [--keep 5] / receipt",
                      lang === "tr"
                        ? "Eski Last-Session kartlarını silmeden archive/ altına taşır veya kaynak bağlantılı iş fişi (receipt) kaydeder."
                        : "Non-destructively archives older Last-Session cards into archive/ or records a source-linked work receipt.",
                    ],
                    [
                      "exomind status / demo / info / --version",
                      lang === "tr"
                        ? "Aktif proje özetini, yerleşik demoyu, yapılandırma parametrelerini veya sürüm bilgisini yazdırır."
                        : "Prints active project summary, runs the built-in demo, shows package metadata, or outputs CLI version.",
                    ],
                  ].map(([cmd, desc]) => (
                    <tr key={cmd}>
                      <td
                        className="py-3 px-4 font-semibold text-[#0B0D12] whitespace-nowrap"
                        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                      >
                        {cmd}
                      </td>
                      <td className="py-3 px-4 text-[#4B5563]">{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 4. PYTHON SDK */}
          <section id="python" className="scroll-mt-20 space-y-4">
            <h2 className="text-[1.55rem] font-extrabold tracking-[-0.03em] text-[#0B0D12]">
              {lang === "tr" ? "4. Python SDK" : "4. Python SDK"}
            </h2>
            <p className="text-[0.94rem] leading-[1.7] text-[#4B5563]">
              {lang === "tr"
                ? "ExoMind'ı doğrudan kendi Python ajanınıza veya yerel LLM hattınıza (Ollama / HuggingFace NF4) bağlayın:"
                : "Embed ExoMind directly inside your Python agent or local LLM pipeline (Ollama / HuggingFace NF4):"}
            </p>
            <CodeBlock
              lang={lang}
              label="python · workspace & recall"
              code={pythonSdkCode}
            />
            <CodeBlock
              lang={lang}
              label="python · local LLM backends (Ollama / HuggingFace NF4)"
              code={pythonBackendCode}
            />
          </section>

          {/* 5. WORKSPACE LAYOUT & NOTES */}
          <section id="workspace" className="scroll-mt-20 space-y-4">
            <h2 className="text-[1.55rem] font-extrabold tracking-[-0.03em] text-[#0B0D12]">
              {lang === "tr" ? "5. Çalışma Alanı & Pratik Notlar" : "5. Workspace Layout & Practical Notes"}
            </h2>
            <CodeBlock
              lang={lang}
              label={lang === "tr" ? ".exomind/<proje>/" : ".exomind/<project>/"}
              code={workspaceTreeCode}
            />
            <div className="border border-[#E5E7EB] bg-[#F8F9FB] rounded-[8px] p-5 space-y-3 text-[0.88rem] text-[#4B5563]">
              <div className="font-bold text-[#0B0D12]">
                {lang === "tr" ? "Önemli Teknik Ayrıntılar" : "Key Technical Notes"}
              </div>
              <ul className="m-0 pl-5 space-y-2 list-disc">
                <li>
                  <strong className="text-[#0B0D12]">Windows UTF-8:</strong>{" "}
                  {lang === "tr"
                    ? "v0.3.0 giriş noktasında stdout/stderr otomatik UTF-8'e alınır; cp857/cp1252 Windows konsollarında Türkçe karakterler hata vermez."
                    : "ExoMind v0.3.0 reconfigures stdout/stderr to UTF-8 at CLI entry so Windows cp857/cp1252 consoles never crash on Unicode characters."}
                </li>
                <li>
                  <strong className="text-[#0B0D12]">
                    {lang === "tr" ? "Nedensel Maskeleme (t_i < t_q):" : "Causal Masking (t_i < t_q):"}
                  </strong>{" "}
                  {lang === "tr"
                    ? "Sorgu anındaki veya sonraki turlardaki kartlar zamansal sızıntıyı önlemek için otomatik olarak maskelenir."
                    : "Cards from the current or future turns are masked to prevent temporal leakage."}
                </li>
                <li>
                  <strong className="text-[#0B0D12]">
                    {lang === "tr" ? "Kural Bütçesi Sınırı (250 token):" : "Pinned Rule Cap (250 tokens):"}
                  </strong>{" "}
                  {lang === "tr"
                    ? "Sabitlenen kurallar en fazla 250 token kullanır; dinamik bağlam alanı korunur ve toplam bütçe hiçbir zaman aşılmaz."
                    : "Pinned rules are capped at 250 tokens so dynamic context is never starved and the total token budget is never exceeded."}
                </li>
                <li>
                  <strong className="text-[#0B0D12]">
                    {lang === "tr" ? "İsteğe Bağlı Obsidian (--obsidian):" : "Optional Obsidian (--obsidian):"}
                  </strong>{" "}
                  {lang === "tr"
                    ? "Obsidian zorunlu değildir; çekirdek yalnızca düz Markdown ve SQLite ile tam çalışır. Görsel bağlantı haritası isterseniz kurulumda exomind init --obsidian kullanabilirsiniz."
                    : "Obsidian is optional. The core runs standalone on plain Markdown and SQLite. Pass exomind init --obsidian only if you want Obsidian Graph View."}
                </li>
              </ul>
            </div>
          </section>

          {/* 6. RELEASE NOTES, LICENSE & CITE */}
          <section id="release" className="scroll-mt-20 space-y-4">
            <h2 className="text-[1.55rem] font-extrabold tracking-[-0.03em] text-[#0B0D12]">
              {lang === "tr" ? "6. Sürüm Notları, Lisans & Atıf" : "6. Release Notes, License & Citation"}
            </h2>
            <div className="border border-[#E5E7EB] rounded-[8px] p-5 space-y-3 text-[0.88rem] text-[#4B5563]">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="text-[0.72rem] font-bold px-2 py-0.5 rounded-[4px] bg-[#0B0D12] text-[#FFFFFF]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  v0.3.0
                </span>
                <span className="font-semibold text-[#0B0D12]">
                  {lang === "tr"
                    ? "Native stdio MCP, <50 MB Çekirdek, Hibrit FTS5 + Gerçek Saat Bozunumu, Kural Yaşam Döngüsü ve İki Yönlü Sync (111/111 test · %92 kapsam)"
                    : "Native stdio MCP, <50 MB Core, Hybrid FTS5 + Wall-Clock Decay, Rule Lifecycle & Two-Way Sync (111/111 tests · 92% coverage)"}
                </span>
              </div>
              <p className="m-0 leading-[1.65]">
                {lang === "tr"
                  ? "Kaynak kodu MIT lisansı altındadır. LoCoMo değerlendirme verisi CC BY-NC 4.0 üst lisansına tabidir. Hata bildirimi veya katkı için GitHub deposunu kullanabilirsiniz."
                  : "Source code is MIT licensed. Derived LoCoMo evaluation data follows CC BY-NC 4.0 upstream terms. Contributions and issue reports are welcome on GitHub."}
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleCopyBib}
                  className="inline-flex items-center gap-1.5 border border-[#D1D5DB] hover:border-[#0B0D12] bg-[#FFFFFF] px-3.5 py-2 rounded-[6px] text-[0.8rem] font-bold text-[#0B0D12] transition-colors cursor-pointer"
                >
                  {bibCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#15803D]" />
                      <span className="text-[#15803D]">
                        {lang === "tr" ? "BibTeX Kopyalandı" : "BibTeX Copied"}
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{lang === "tr" ? "BibTeX Kopyala" : "Copy BibTeX"}</span>
                    </>
                  )}
                </button>
                <a
                  href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#0B0D12] hover:bg-[#1F2430] text-[#FFFFFF] px-3.5 py-2 rounded-[6px] text-[0.8rem] font-bold transition-colors"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>{lang === "tr" ? "IEEE Bildiri (PDF)" : "IEEE Paper (PDF)"}</span>
                </a>
                <a
                  href="https://github.com/cemyildizcy/exomind/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-[#D1D5DB] hover:border-[#2563EB] bg-[#FFFFFF] px-3.5 py-2 rounded-[6px] text-[0.8rem] font-bold text-[#0B0D12] transition-colors"
                >
                  <span>GitHub Issues</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
