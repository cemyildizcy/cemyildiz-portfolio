"use client";

import React, { useEffect, useMemo, useState } from "react";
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
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] border transition-colors duration-150 cursor-pointer ${
            copied
              ? "border-[#34D399]/40 bg-[#34D399]/10 text-[#34D399]"
              : "border-transparent text-[#D1D5DB] hover:text-[#FFFFFF] hover:bg-white/[0.08]"
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#34D399]" />
              <span>{lang === "tr" ? "Kopyalandı" : "Copied"}</span>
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
  { key: "uv-tool", label: "uv tool", cmd: "uv tool install exomind" },
  { key: "uv", label: "uv pip", cmd: "uv pip install exomind" },
  { key: "dense", label: "pip[dense]", cmd: 'pip install "exomind[dense]"' },
  {
    key: "dev",
    label: "Dev",
    cmd: 'git clone https://github.com/cemyildizcy/exomind.git\ncd exomind\nuv pip install -e ".[dev,research]"',
  },
] as const;

const DOCS_NAV = {
  tr: [
    { id: "quickstart", label: "1. Hızlı Kurulum", keywords: "kurulum quickstart pip uv tool init non-interactive mcp hooks" },
    { id: "when-to-use", label: "2. Mimari Karşılaştırma", keywords: "karşılaştırma vector rag sliding window fark audit rollback" },
    { id: "cli", label: "3. CLI & 12-Araç MCP", keywords: "init import claude.md cursorrules mcp serve export ingest prompt hooks list inspect supersede forget sync doctor audit update rollback threads thread close compact remember recall jev exomind_context exomind_session_end" },
    { id: "mobile", label: "4. Mobil & Remote HTTP", keywords: "mobil mobile gemini chatgpt claude serve export ingest prompt oauth 2.1 openapi 3.1 cloudflare tailscale" },
    { id: "python", label: "5. Python SDK", keywords: "pipeline memorycard memorytier ollama huggingface" },
    { id: "workspace", label: "6. Çalışma Alanı & Notlar", keywords: "exomind rules core goals sqlite version backups hygiene obsidian windows utf-8 git sync" },
    { id: "release", label: "7. Sürüm v0.6.3, Lisans & Atıf", keywords: "v0.6.3 176 mit bibtex pdf katkı jev" },
  ],
  en: [
    { id: "quickstart", label: "1. Local Quickstart", keywords: "install quickstart pip uv tool init non-interactive mcp hooks" },
    { id: "when-to-use", label: "2. Architecture Comparison", keywords: "comparison vector rag sliding window audit rollback" },
    { id: "cli", label: "3. CLI & 12-Tool MCP", keywords: "init import claude.md cursorrules mcp serve export ingest prompt hooks list inspect supersede forget sync doctor audit update rollback threads thread close compact remember recall jev exomind_context exomind_session_end" },
    { id: "mobile", label: "4. Mobile & Remote HTTP", keywords: "mobile gemini chatgpt claude serve export ingest prompt oauth 2.1 openapi 3.1 cloudflare tailscale" },
    { id: "python", label: "5. Python SDK", keywords: "pipeline memorycard memorytier ollama huggingface" },
    { id: "workspace", label: "6. Workspace Layout & Notes", keywords: "exomind rules core goals sqlite version backups hygiene obsidian windows utf-8 git sync" },
    { id: "release", label: "7. Release v0.6.3, License & Cite", keywords: "v0.6.3 176 mit bibtex pdf contribute jev" },
  ],
} as const;

export function ExoMindDocs() {
  const [lang, setLang] = useState<Lang>("en");
  const [searchQuery, setSearchQuery] = useState("");
  const [installKey, setInstallKey] = useState<(typeof INSTALL_TABS)[number]["key"]>("pip");
  const [bibCopied, setBibCopied] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const paramLang = params.get("lang")?.toLowerCase();
      if (paramLang === "tr" || paramLang === "en") {
        setLang(paramLang);
        window.localStorage.setItem("exomind-lang", paramLang);
        return;
      }
      const stored = window.localStorage.getItem("exomind-lang");
      if (stored === "tr" || stored === "en") {
        setLang(stored);
        return;
      }
      const browserLang = window.navigator.language.toLowerCase().startsWith("tr")
        ? "tr"
        : "en";
      setLang(browserLang);
    } catch {
      // Fallback to SSR default ("en")
    }
  }, []);

  const handleSelectLang = (nextLang: Lang) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem("exomind-lang", nextLang);
      const url = new URL(window.location.href);
      url.searchParams.set("lang", nextLang);
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // Ignore storage/history failures in restricted contexts
    }
  };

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
      ? `# 1. 7 adımlık kurulum sihirbazıyla mevcut klasörde veya yeni <AdSoyad>OS klasöründe başlat
exomind init

# 2. Mevcut CLAUDE.md / .cursorrules kurallarını otomatik içe aktar (varsa)
exomind import

# 3. Sabit bir kural ve bir karar notu kaydet
exomind remember "Üretimde daima PostgreSQL kullan, asla SQLite kullanma." --rule
exomind remember "PgBouncer bağlantı havuzu testi 19.8 ms ortalama gecikme verdi."

# 4. Kurulu ajanları algıla, yerel kancaları ve 12 araçlı stdio MCP sunucusunu bağla
exomind hooks install --auto --mcp

# 5. 1000 token bütçesi içinde üç eksenli skoruyla hatırlama sorgusu çalıştır
# (isteğe bağlı fail-open Jev yeniden sıralama & injection taraması için --jev ekleyin)
exomind recall "Üretim veritabanı olarak ne seçmeliyiz?"

# 6. Açık iş başlıklarını yönet, salt-okunur doğruluk denetimi ve sürüm kontrolü yap
exomind threads
exomind audit
exomind doctor --fix
exomind update --check`
      : `# 1. Run the 7-step setup wizard (current folder or new <NameSurname>OS personal folder)
exomind init

# 2. Auto-import existing CLAUDE.md / .cursorrules rules (if present)
exomind import

# 3. Pin an invariant rule and record a technical decision
exomind remember "Always use PostgreSQL in production; never use SQLite." --rule
exomind remember "PgBouncer pooling benchmark measured 19.8 ms mean query latency."

# 4. Auto-detect installed agents and wire hooks + 12-tool stdio MCP
exomind hooks install --auto --mcp

# 5. Run a budgeted recall with three-axis score attribution
# (pass --jev for optional fail-open Jev reranking & injection screening)
exomind recall "Which database should we use in production?"

# 6. Manage threads, run read-only truth audit, live diagnostics, and safe update check
exomind threads
exomind audit
exomind doctor --fix
exomind update --check`;

  const pythonSdkCode =
    lang === "tr"
      ? `from exomind import (
    ExoMindProfile,
    init_exomind_workspace,
    load_active_workspace,  # mevcut çalışma alanını açmak için
)

profile = ExoMindProfile(
    language="tr",
    user_name="Cem",
    project_name="Orion Agent",
    rules=["Üretimde daima PostgreSQL kullan, asla SQLite kullanma."],
)
ws = init_exomind_workspace("./my-project", profile)
ws.remember("PgBouncer bağlantı havuzu testi 19.8 ms ortalama gecikme verdi.")

decision = ws.recall("Üretimde hangi DB kullanılmalı?", budget_total=1000)
b_map = {b.card_id: b for b in decision.ranked_breakdowns}

for rule in decision.pinned_rules:
    print("rule", rule.text)
for card in decision.selected_cards:
    print(card.tier.value, round(b_map[card.card_id].score, 3), card.text)
for hit in decision.vault_hits:
    print("vault", hit.path, round(hit.score, 3))`
      : `from exomind import (
    ExoMindProfile,
    init_exomind_workspace,
    load_active_workspace,  # reopen an existing workspace
)

profile = ExoMindProfile(
    language="en",
    user_name="Cem",
    project_name="Orion Agent",
    rules=["Always use PostgreSQL in production; never use SQLite."],
)
ws = init_exomind_workspace("./my-project", profile)
ws.remember("PgBouncer pooling benchmark measured 19.8 ms mean latency.")

decision = ws.recall("Which database is required in production?", budget_total=1000)
b_map = {b.card_id: b for b in decision.ranked_breakdowns}

for rule in decision.pinned_rules:
    print("rule", rule.text)
for card in decision.selected_cards:
    print(card.tier.value, round(b_map[card.card_id].score, 3), card.text)
for hit in decision.vault_hits:
    print("vault", hit.path, round(hit.score, 3))`;

  const pythonBackendCode =
    lang === "tr"
      ? `from exomind import OllamaLlamaCppBackend, HuggingFaceNF4Backend

# Yerel Ollama modeli (llama3:8b, qwen2.5:7b vb.)
backend = OllamaLlamaCppBackend(
    model_name="llama3:8b",
    base_url="http://127.0.0.1:11434",
)

# Veya 4-bit NF4 yerel HuggingFace GPU modeli (exomind[dense] ile)
# backend = HuggingFaceNF4Backend(
#     model_id="meta-llama/Meta-Llama-3-8B-Instruct",
#     device_map="auto",
# )`
      : `from exomind import OllamaLlamaCppBackend, HuggingFaceNF4Backend

# Local Ollama backend (llama3:8b, qwen2.5:7b, etc.)
backend = OllamaLlamaCppBackend(
    model_name="llama3:8b",
    base_url="http://127.0.0.1:11434",
)

# Or 4-bit NF4 local HuggingFace GPU backend (requires exomind[dense])
# backend = HuggingFaceNF4Backend(
#     model_id="meta-llama/Meta-Llama-3-8B-Instruct",
#     device_map="auto",
# )`;

  const workspaceTreeCode =
    lang === "tr"
      ? `.exomind/
├── active.json            # Aktif proje işaretçisi (üst dizin araması destekli)
├── version.json           # Şema sürümü (v2) ve 24s çevrimdışı sürüm önbelleği
├── backups/               # SHA-256 geçiş öncesi yedekleri (exomind rollback)
└── orion-agent/
    ├── profile.yaml       # Proje profili ve bütçe ayarları
    ├── Core.md            # Ajan kimliği ve proje bağlamı
    ├── Rules.md           # Sabit değişmez kurallar (zaman bozunmasından muaf)
    ├── Goals.md           # Proje hedefleri
    ├── Last-Session.md    # Oturum kimliğiyle tekilleştirilmiş devir kartları
    ├── Threads.md         # Açık ve kapatılan iş başlıkları (exomind threads)
    ├── Journal.md         # Kilometre taşı günlüğü
    ├── daily/             # Otomatik günlük oturum logları (YYYY-MM-DD.md)
    ├── knowledge/         # Derlenmiş bilgi notları (index.md + concepts/)
    ├── receipts/          # Okunabilir fişler: 2026-12-13_0634_paycore-stripe-webhook.md
    ├── archive/           # compact ve supersede ile arşivlenen eski kayıtlar
    ├── cards/             # Markdown bellek kartları
    ├── memory.sqlite      # Yerel SQLite FTS5 (WAL) + nedensel indeks
    └── .obsidian/         # İsteğe bağlı: --obsidian ile Graph View + Dashboard.md`
      : `.exomind/
├── active.json            # Active project pointer (supports parent-dir lookup)
├── version.json           # Schema version (v2) and 24h offline update cache
├── backups/               # SHA-256 pre-migration snapshots (exomind rollback)
└── orion-agent/
    ├── profile.yaml       # Project profile and token budget settings
    ├── Core.md            # Agent identity and repository scope
    ├── Rules.md           # Pinned invariant rules (exempt from decay)
    ├── Goals.md           # Project milestones
    ├── Last-Session.md    # Session-ID deduplicated handoff cards
    ├── Threads.md         # Open & closed work streams (exomind threads)
    ├── Journal.md         # Milestone journal
    ├── daily/             # Daily session logs (YYYY-MM-DD.md)
    ├── knowledge/         # Synthesized knowledge notes (index.md + concepts/)
    ├── receipts/          # Readable slugs: 2026-12-13_0634_paycore-stripe-webhook.md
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
              href="/"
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
                className="hidden sm:inline-block text-[0.68rem] font-semibold px-2 py-0.5 rounded-[4px] bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] tabular-nums"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                v0.6.3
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
                  onClick={() => handleSelectLang(code)}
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
              className="flex flex-row lg:flex-col flex-nowrap lg:flex-wrap overflow-x-auto lg:overflow-visible exomind-scroll gap-1 pb-1 lg:pb-0"
            >
              {filteredNav.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="px-3 py-2 rounded-[6px] text-[0.8rem] lg:text-[0.84rem] font-semibold text-[#4B5563] hover:text-[#0B0D12] hover:bg-[#F3F4F6] whitespace-nowrap lg:whitespace-normal shrink-0 transition-colors"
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
                ? "Yerel kurulum, CLI komutları, 12 araçlı MCP sunucusu (stdio + Remote HTTP / OpenAPI 3.1 / OAuth 2.1), mobil köprü, kanca yaşam döngüsü, Python SDK ve düz Markdown çalışma alanı."
                : "Local setup, CLI commands, 12-tool MCP server (stdio + Remote HTTP / OpenAPI 3.1 / OAuth 2.1), mobile bridge, agent lifecycle hooks, Python SDK, and plain Markdown workspace layout."}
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
                  ExoMind v0.6.3 çekirdek paketi 50 MB altındadır ve harici veritabanı gerektirmez.
                  Yoğun vektör gömme (
                  <code className="bg-[#F3F4F6] px-1.5 py-0.5 rounded-[3px] text-[0.86em] text-[#0B0D12]">
                    bge-m3
                  </code>{" "}
                  + FAISS) veya NLP ekleri isteğe bağlı olarak kurulabilir:
                </>
              ) : (
                <>
                  The ExoMind v0.6.3 core install is under 50 MB with zero external database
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
                  ? "Tek Promptla Ajanına Kurdur (Antigravity / Claude Code / Codex / Cursor / OpenCode / Hermes)"
                  : "Install with One Prompt in Your AI Agent"}
              </h3>
              <p className="text-[0.9rem] leading-[1.65] text-[#4B5563]">
                {lang === "tr"
                  ? "Aşağıdaki promptu ajanına yapıştır; ExoMind v0.6.3 paketini global kursun, kurulum sihirbazını sohbet içinde önerilerle çalıştırsın, Dokümanlar altında ~/Documents/<AdSoyad>OS ana klasörünü oluşturup bağlasın ve yeni sohbeti o klasörde açmanı göstersin:"
                  : "Paste this prompt into your AI agent to install ExoMind v0.6.3 globally, walk you through the setup wizard with helpful suggestions, create and wire ~/Documents/<NameSurname>OS, and guide you to open a new chat in that folder:"}
              </p>
              <CodeBlock
                lang={lang}
                label={lang === "tr" ? "tek prompt · ajan kurulumu" : "one prompt · agent setup"}
                code={
                  lang === "tr"
                    ? `ExoMind v0.6.3 yerel ikinci beynini benim için temiz ve düzenli şekilde kur:
1. **ExoMind'ı global olarak kur:** \`uv tool install exomind\` (veya \`pip install -U exomind\`) çalıştır. Geçici sohbet klasörüne \`.venv\` açıp hapsetme.
2. **Kurulum sihirbazını sohbet içinde çalıştır — varsayılanlarla ASLA atlama!**
   Geçici/tarihli sohbet klasöründe (\`Documents/Codex/2026-...\` veya \`work/exomind-sihirbaz...\` gibi) ASLA \`.exomind/\` oluşturma. Önce bana adım adım sor ve **her adımda kısa önerilerde bulun**:
   - Dil (\`tr\`/\`en\`), adım ve kısa bağlamım (örneklerle yardımcı ol).
   - Ajan adı (örn. \`Oryen\` / \`Nova\` / \`Atlas\`), rolü, tonu; bağlamıma göre 2-3 hedef önerisi, 2-3 başlangıç değişmez kuralı (\`omega=5.0\`) ve isteğe bağlı Obsidian Vault modu.
3. **Ana klasörü Dokümanlar (Documents) altında belirle ve tek temiz kurulumu yap:**
   Adıma göre \`~/Documents/<AdSoyad>OS\` (Türkçe karakterler ASCII + PascalCase + \`OS\`, örn. \`~/Documents/CemYildizOS\` veya \`~/Documents/OnurOS\`) yolunu öner ve onaylat. Klasörü oluşturup gerçek yanıtlarımla başlat:
   \`exomind init --dir "<ana_klasor>" --lang tr --user "<ad>" --context "<baglam>" --agent "<ajan>" --role "<rol>" --tone "<ton>" --project "<klasor_adi>" --goal "<hedefler>" --rules "<kurallar>" --import-existing --non-interactive\` (Obsidian istersem \`--obsidian\` ekle).
4. \`exomind hooks install --auto --mcp --dir "<ana_klasor>"\` çalıştır (Codex kullanıyorsam \`~/.codex/config.toml\` içinde \`<ana_klasor>\` yolunu \`trust_level = "trusted"\` olarak işaretle), ardından \`exomind doctor --dir "<ana_klasor>"\` ve \`exomind audit --dir "<ana_klasor>"\` ile doğrula.
5. Sonunda \`<ana_klasor>\` tam yolunu ve \`<ana_klasor>/.exomind/<proje>/\` bellek konumunu göster; **bu kurulum sohbetini kapatıp ajanında \`<ana_klasor>\` klasörünü açarak YENİ BİR SOHBET başlatmamı söyle** (tüm ExoMind hafızası düzenli şekilde burada birikecek).`
                    : `Install and wire ExoMind v0.6.3 local second brain for me:
1. **Install ExoMind globally:** Run \`uv tool install exomind\` (or \`pip install -U exomind\`). Do not trap it inside a temporary chat \`.venv\`.
2. **Run the setup wizard in chat — NEVER silently skip it with defaults!**
   NEVER create \`.exomind/\` inside a disposable/dated chat folder (like \`Documents/Codex/2026-...\` or \`work/exomind-wizard...\`). Ask me step-by-step and **offer helpful suggestions at each step**:
   - Language (\`en\`/\`tr\`), my name, and short context (with examples).
   - Agent name (e.g. \`Oryen\` / \`Nova\` / \`Atlas\`), role, tone; 2-3 tailored goal suggestions, 2-3 starter invariant rules (\`omega=5.0\`), and optional Obsidian Vault mode.
3. **Set the main folder inside Documents and initialize once:**
   Propose \`~/Documents/<NameSurname>OS\` in ASCII PascalCase based on my name (e.g. \`~/Documents/CemYildizOS\`, \`~/Documents/AliceSmithOS\`) and confirm the path. Create it and initialize once with my real answers:
   \`exomind init --dir "<main_folder>" --lang en --user "<name>" --context "<context>" --agent "<agent>" --role "<role>" --tone "<tone>" --project "<folder_name>" --goal "<goals>" --rules "<rules>" --import-existing --non-interactive\` (add \`--obsidian\` if requested).
4. Run \`exomind hooks install --auto --mcp --dir "<main_folder>"\` (if using Codex, also mark \`<main_folder>\` as \`trust_level = "trusted"\` in \`~/.codex/config.toml\`), then verify with \`exomind doctor --dir "<main_folder>"\` and \`exomind audit --dir "<main_folder>"\`.
5. Finish by showing the exact \`<main_folder>\` path and \`<main_folder>/.exomind/<project>/\` memory location, and **tell me to close this setup chat, open \`<main_folder>\` in my agent, and start a NEW CHAT there** so all ExoMind memory stays organized in one place.`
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
                ? "Tek seferlik kısa sohbetlerde ham bağlam yeterlidir. Haftalarca süren günlük işlerde, araştırma kasalarında ve yazılım projelerinde ikinci beyin yapısı belirleyici olur:"
                : "Raw context windows work for short one-off chats. Across multi-session daily workflows, personal vaults, and software projects, explicit second-brain mechanics matter:"}
            </p>
            <div className="border border-[#E5E7EB] rounded-[8px] overflow-x-auto">
              <table className="w-full text-left border-collapse text-[0.84rem] min-w-[600px]">
                <thead>
                  <tr className="bg-[#F8F9FB] border-b border-[#E5E7EB] text-[#4B5563]">
                    <th className="py-3 px-4 font-bold">{lang === "tr" ? "Özellik" : "Capability"}</th>
                    <th className="py-3 px-4 font-bold">{lang === "tr" ? "Kayan Pencere" : "Sliding Window"}</th>
                    <th className="py-3 px-4 font-bold">Vector RAG</th>
                    <th className="py-3 px-4 font-bold text-[#2563EB]">ExoMind v0.6.3</th>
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
                    [
                      lang === "tr" ? "Denetim & güvenli yükseltme" : "Audit & safe upgrades",
                      lang === "tr" ? "Yok" : "None",
                      lang === "tr" ? "Yok" : "None",
                      lang === "tr"
                        ? "Salt-okunur audit + SHA-256 rollback"
                        : "Read-only audit + SHA-256 rollback",
                    ],
                    [
                      lang === "tr" ? "Kancalar & injection taraması" : "Hooks & injection screening",
                      lang === "tr" ? "Yok" : "None",
                      lang === "tr" ? "Yok" : "None",
                      lang === "tr"
                        ? "6 yaşam döngüsü kancası + opsiyonel fail-open Jev"
                        : "6 lifecycle hooks + optional fail-open Jev",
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
              {lang === "tr" ? "3. CLI & 12-Araç MCP Referansı" : "3. CLI & 12-Tool MCP Reference"}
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
            <div className="border border-[#E5E7EB] rounded-[8px] overflow-hidden max-w-full">
              <div className="hidden md:grid md:grid-cols-12 bg-[#F8F9FB] border-b border-[#E5E7EB] text-[0.8rem] font-bold text-[#4B5563]">
                <div className="md:col-span-5 py-3 px-4">{lang === "tr" ? "Komut" : "Command"}</div>
                <div className="md:col-span-7 py-3 px-4">{lang === "tr" ? "Açıklama" : "Description"}</div>
              </div>
              <div className="divide-y divide-[#E5E7EB] text-[0.82rem]">
                {[
                  [
                    "exomind init [--dir PATH] [--non-interactive] [--import-existing] [--obsidian] [--force]",
                    lang === "tr"
                      ? "7 adımlık kurulum sihirbazıyla mevcut klasörde veya yeni <AdSoyad>OS klasöründe .exomind/<proje>/ dizinini kurar ve açılacak klasör + ilk açılış yönergesini gösterir."
                      : "Runs the 7-step setup wizard (current folder or new <NameSurname>OS folder) to scaffold .exomind/<project>/ and prints the folder to open plus first-launch instructions.",
                  ],
                  [
                    "exomind import [PATH] [--dry-run] [--json]",
                    lang === "tr"
                      ? "Mevcut CLAUDE.md, .cursorrules, AGENTS.md veya düz Markdown kural dosyalarını otomatik tarar, tekilleştirir ve değişmez kural olarak Rules.md + SQLite içine aktarır."
                      : "Auto-discovers existing CLAUDE.md, .cursorrules, AGENTS.md, or Markdown rule files, deduplicates entries, and imports them as pinned rules into Rules.md + SQLite.",
                  ],
                  [
                    "exomind mcp [--dir PATH]",
                    lang === "tr"
                      ? "Sıfır ağır bağımlılıkla 12 araçlı native stdio JSON-RPC 2.0 MCP sunucusunu başlatır: exomind_recall (opsiyonel jev parametreli), exomind_remember, exomind_list, exomind_supersede, exomind_forget, exomind_status, exomind_doctor, exomind_threads, exomind_thread_close, exomind_audit, exomind_context (tek çağrılık bağlam paketi) ve exomind_session_end (oturum devir kaydı)."
                      : "Starts the 12-tool native stdio JSON-RPC 2.0 MCP server exposing exomind_recall (with optional jev parameter), exomind_remember, exomind_list, exomind_supersede, exomind_forget, exomind_status, exomind_doctor, exomind_threads, exomind_thread_close, exomind_audit, exomind_context (1-call compiled bundle), and exomind_session_end (handoff persistence).",
                  ],
                  [
                    "exomind serve [--public-url URL] [--generate-token] [--read-only] [--rate-limit 60]",
                    lang === "tr"
                      ? "Saf Python stdlib ThreadingHTTPServer ile Remote HTTP MCP (/mcp), OpenAPI 3.1 (/openapi.json, x-openai-isConsequential: false) ve OAuth 2.1 PKCE/DCR sunucusunu başlatır. Loopback dışı veya --public-url kullanıldığında token zorunludur; 64 KB gövde sınırı ve IP başına hız sınırlaması uygular."
                      : "Starts the pure-stdlib ThreadingHTTPServer exposing Streamable HTTP MCP (/mcp), OpenAPI 3.1 (/openapi.json with x-openai-isConsequential: false), and OAuth 2.1 PKCE/DCR. Enforces a mandatory token on non-loopback or --public-url binds, 64 KB body cap, and per-IP rate limiting.",
                  ],
                  [
                    "exomind export [--out PATH] [--budget 12000] [--format md|json] [--no-redact] [--query Q]",
                    lang === "tr"
                      ? "Rules, Core, Goals, açık Threads, son oturumlar ve kartları orantılı token bütçesiyle tek dosyada derler. sk-, ghp_, AIza ve Bearer gizli anahtarlarını varsayılan olarak sansürler; EXOMIND_EXPORT_PATH veya profile.yaml ile otomatik dışa aktarır."
                      : "Compiles Rules, Core, Goals, open Threads, recent sessions, and top cards into a proportional token-budgeted bundle. Redacts sk-, ghp_, AIza, and Bearer secrets by default; supports automatic fail-open export via EXOMIND_EXPORT_PATH or profile.yaml.",
                  ],
                  [
                    "exomind ingest <inbox.md> [--clear] [--json]",
                    lang === "tr"
                      ? "Mobilden toplanan düz Markdown notlarını SHA-256 tekilleştirme ile (ingested-hashes.json) yerel belleğe aktarır. RULE:/KURAL: satırlarını sabit kurala, THREAD:/KONU: satırlarını açık başlığa yönlendirir."
                      : "Ingests mobile-captured Markdown notes with SHA-256 idempotency (ingested-hashes.json). Routes RULE:/KURAL: lines to pinned rules and THREAD:/KONU: lines to open threads.",
                  ],
                  [
                    "exomind prompt [--agent TARGET] [--lang en|tr] [--public-url URL]",
                    lang === "tr"
                      ? "6 masaüstü (claude, codex, cursor, opencode, hermes, antigravity) ve 3 mobil hedef (chatgpt-mobile, gemini-mobile, claude-mobile) için kopyala-yapıştır kurulum promptu üretir."
                      : "Generates ready-to-paste setup prompts for 6 desktop coding agents (claude, codex, cursor, opencode, hermes, antigravity) and 3 mobile targets (chatgpt-mobile, gemini-mobile, claude-mobile).",
                  ],
                  [
                    "exomind hooks install --auto [--mcp] / detect / uninstall",
                    lang === "tr"
                      ? "Algılanan ajanlar (claude, codex, cursor, opencode, hermes, antigravity) için venv-uyumlu kanca ve MCP yapılandırmasını (.mcp.json, .codex/config.toml, .cursor/mcp.json) kurar veya kaldırır."
                      : "Detects installed agents (claude, codex, cursor, opencode, hermes, antigravity) and installs or uninstalls venv-safe hooks + MCP config (.mcp.json, .codex/config.toml, .cursor/mcp.json).",
                  ],
                  [
                    "exomind hook session-start | user-prompt | post-tool | pre-compact | stop | session-end",
                    lang === "tr"
                      ? "6 yaşam döngüsü kancası: açılışta bütçeli bağlam + pasif Memory hygiene ve önbellek sürüm uyarısı (0 ağ çağrısı); tur içi prompt, araç düzenlemesi, sıkıştırma öncesi, durdurma ve kapanışta okunabilir fiş adları (2026-12-13_0634_paycore-stripe-webhook.md) yazar."
                      : "6 lifecycle hooks: injects budgeted context plus passive Memory hygiene and cached update notices (zero network I/O) on start; tracks prompts, tool edits, pre-compact snapshots, stops, and writes human-readable receipt slugs (2026-12-13_0634_paycore-stripe-webhook.md) on exit.",
                  ],
                  [
                    lang === "tr"
                      ? 'exomind threads [--all | --closed] / thread close "<başlık>"'
                      : 'exomind threads [--all | --closed] / thread close "<title>"',
                    lang === "tr"
                      ? "Threads.md içindeki açık veya kapalı iş başlıklarını listeler; biten bir başlığı --note ile çözüm notu ekleyerek Closed Threads bölümüne taşır."
                      : "Lists open or closed work streams in Threads.md; moves completed topics to Closed Threads with an optional --note resolution.",
                  ],
                  [
                    "exomind audit [--stale-days 14] [--no-git] [--json]",
                    lang === "tr"
                      ? "Tamamen salt-okunur doğruluk denetimi: SQLite'ı ?mode=ro ile açar; kopuk dosya referanslarını, eski açık konuları, kural/DB sapmasını, eski kanca yollarını ve git durumunu raporlar."
                      : "Strictly read-only truth audit: opens SQLite via ?mode=ro to flag dead file refs, stale open threads, Rules.md/SQLite drift, stale hook paths, and git status mismatches.",
                  ],
                  [
                    "exomind update [--check | --yes | --no-migrate | --dismiss VER]",
                    lang === "tr"
                      ? "24 saatlik çevrimdışı önbellekli PyPI sürüm kontrolü, SHA-256 geçiş öncesi yedeği ve şema/kanca göçü çalıştırır. Kullanıcı Markdown notlarına asla dokunmaz (User Data Sanctuary)."
                      : "Runs 24h cached PyPI check, SHA-256 pre-migration backup snapshot, and safe schema/hook migration. Never overwrites user Markdown notes (User Data Sanctuary).",
                  ],
                  [
                    "exomind rollback [--list | --to BACKUP_ID] [--json]",
                    lang === "tr"
                      ? ".exomind/backups/ altındaki SHA-256 doğrulamalı yedekleri listeler ve yönetilen kanca/şema dosyalarını kullanıcı notlarına dokunmadan geri yükler."
                      : "Lists SHA-256 verified snapshots in .exomind/backups/ and restores managed hook/schema files without touching user Markdown notes or SQLite data.",
                  ],
                  [
                    "exomind sync / doctor [--fix] [--json]",
                    lang === "tr"
                      ? "Rules.md ile SQLite'ı çift yönlü eşitler ve sağlam SQLite varken bile Git'ten gelen yeni/değişmiş cards/*.md dosyalarını artımlı işler; doctor canlı stdio MCP (initialize+ping), kanca çalıştırılabilirliği, Rules.md 250-token sınırı, kilit ve git çakışma işaretlerini denetler (--fix ile güvenli onarım)."
                      : "Reconciles Rules.md and SQLite in both directions and incrementally indexes new or changed cards/*.md pulled from Git even when SQLite is healthy; doctor probes live stdio MCP (initialize+ping), hook executability, Rules.md 250-token cap, locks, and git conflict markers (--fix applies safe repairs).",
                  ],
                  [
                    lang === "tr"
                      ? 'exomind remember "<metin>" [--rule]'
                      : 'exomind remember "<text>" [--rule]',
                    lang === "tr"
                      ? "Yeni bir konuşma notu veya sabit kural (--rule) kaydeder; aktif kurallarla çelişki tespit ederse yazma anında uyarı verir."
                      : "Stores a memory card or pinned invariant rule (--rule), issuing a write-time warning if it conflicts with an active rule.",
                  ],
                  [
                    lang === "tr"
                      ? 'exomind recall "<sorgu>" [--budget 1000] [--jev]'
                      : 'exomind recall "<query>" [--budget 1000] [--jev]',
                    lang === "tr"
                      ? "Hibrit SQLite FTS5 BM25 + semantik + gerçek saat Ebbinghaus puanlamasıyla bütçe içi kartları döndürür; telemetriyi yalnızca SQLite'ta günceller (cards/*.md kirlenmez). Opsiyonel --jev (veya EXOMIND_JEV_ENABLED / profile.yaml) ile fail-open Jev yeniden sıralama ve prompt injection karantinası uygular."
                      : "Runs hybrid SQLite FTS5 BM25 + semantic + wall-clock Ebbinghaus recall within budget, updating telemetry strictly in SQLite (cards/*.md stay untouched). Optional --jev (or EXOMIND_JEV_ENABLED / profile.yaml) applies fail-open Jev reranking and prompt-injection quarantine.",
                  ],
                  [
                    "exomind list / inspect / supersede / forget",
                    lang === "tr"
                      ? "Kart ve kuralları listeler, tekil kartı inceler, eski bir kuralı yeni metinle değiştirip arşivler (supersede) veya kaydı yumuşak biçimde arşivler (forget)."
                      : "Lists cards/rules, inspects a single card, replaces a rule while archiving the prior version (supersede), or soft-archives a card (forget).",
                  ],
                  [
                    "exomind compact [--keep 5] / receipt / status / demo",
                    lang === "tr"
                      ? "Eski Last-Session kartlarını silmeden archive/ altına taşır, okunabilir fiş kaydeder, aktif proje özetini veya yerleşik demoyu çalıştırır."
                      : "Non-destructively archives older Last-Session cards into archive/, records readable receipts, prints project status, or runs the built-in demo.",
                  ],
                ].map(([cmd, desc]) => (
                  <div
                    key={cmd}
                    className="grid grid-cols-1 md:grid-cols-12 gap-1.5 md:gap-4 p-4 hover:bg-[#F8F9FB]/70 transition-colors"
                  >
                    <div className="md:col-span-5 min-w-0">
                      <code
                        className="block text-[0.78rem] font-semibold leading-[1.55] text-[#0B0D12] whitespace-pre-wrap break-words"
                        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                      >
                        {cmd}
                      </code>
                    </div>
                    <div className="md:col-span-7 text-[#4B5563] leading-[1.6] min-w-0">{desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 4. MOBILE & REMOTE HTTP BRIDGE (v0.6.3) */}
          <section id="mobile" className="scroll-mt-20 space-y-4">
            <h2 className="text-[1.55rem] font-extrabold tracking-[-0.03em] text-[#0B0D12]">
              {lang === "tr"
                ? "4. Mobil & Remote HTTP Köprüsü (v0.6.3)"
                : "4. Mobile & Remote HTTP Bridge (v0.6.3)"}
            </h2>
            <p className="text-[0.94rem] leading-[1.7] text-[#4B5563]">
              {lang === "tr"
                ? "ExoMind v0.6.3, sıfır yeni çalışma zamanı bağımlılığıyla (saf Python stdlib) aynı yerel Markdown + SQLite belleğini mobil Claude, ChatGPT ve Gemini uygulamalarına bağlar:"
                : "ExoMind v0.6.3 bridges your local Markdown + SQLite vault to native mobile Claude, ChatGPT, and Gemini apps with zero new runtime dependencies (pure Python stdlib):"}
            </p>
            <CodeBlock
              lang={lang}
              label={
                lang === "tr"
                  ? "v0.6.3 · mobil köprü (serve / export / ingest / prompt)"
                  : "v0.6.3 · mobile bridge (serve / export / ingest / prompt)"
              }
              code={
                lang === "tr"
                  ? `# 1. Canlı Remote HTTP MCP (OAuth 2.1) + OpenAPI 3.1 (ChatGPT / Claude / Gemini Mobil)
exomind serve --public-url https://exomind.example.com --generate-token

# 2. Sunucusuz Gemini Mobil akışı: gizli anahtarları sansürlenmiş bağlam paketi + mobil not alımı
exomind export --out ~/GoogleDrive/ExoMind-Context.md --budget 12000
exomind ingest ~/GoogleDrive/Mobile-Inbox.md --clear

# 3. Terminal yazmadan 9 hedef için kopyala-yapıştır kurulum promptu üret
exomind prompt --agent claude-mobile --lang tr
exomind prompt --agent chatgpt-mobile --lang tr
exomind prompt --agent gemini-mobile --lang tr`
                  : `# 1. Live Remote HTTP MCP (OAuth 2.1) + OpenAPI 3.1 (ChatGPT / Claude / Gemini Mobile)
exomind serve --public-url https://exomind.example.com --generate-token

# 2. Zero-server Gemini Mobile flow: secret-redacted bundle + SHA-256 deduped mobile ingest
exomind export --out ~/GoogleDrive/ExoMind-Context.md --budget 12000
exomind ingest ~/GoogleDrive/Mobile-Inbox.md --clear

# 3. Generate copy-paste setup prompts for all 9 desktop + mobile targets
exomind prompt --agent claude-mobile --lang en
exomind prompt --agent chatgpt-mobile --lang en
exomind prompt --agent gemini-mobile --lang en`
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[0.84rem]">
              <div className="border border-[#E5E7EB] bg-[#F8F9FB] rounded-[8px] p-4 space-y-1.5">
                <div className="font-bold text-[#0B0D12]">Mobile Gemini</div>
                <p className="m-0 text-[#4B5563] leading-[1.6]">
                  {lang === "tr"
                    ? "Sunucusuz: exomind export ile Google Drive üzerinden canlı Skill/Gem. Canlı: exomind serve ile OAuth 2.1 PKCE/DCR Remote MCP."
                    : "Zero-server: exomind export to a Google Drive live Skill/Gem. Live: exomind serve Remote MCP with OAuth 2.1 PKCE/DCR."}
                </p>
              </div>
              <div className="border border-[#E5E7EB] bg-[#F8F9FB] rounded-[8px] p-4 space-y-1.5">
                <div className="font-bold text-[#0B0D12]">Mobile ChatGPT</div>
                <p className="m-0 text-[#4B5563] leading-[1.6]">
                  {lang === "tr"
                    ? "Cloudflare Tunnel veya Tailscale Funnel arkasında /openapi.json Custom GPT Action. x-openai-isConsequential: false ile Always Allow destekler."
                    : "Custom GPT Action via /openapi.json behind Cloudflare Tunnel or Tailscale Funnel. Sets x-openai-isConsequential: false for Always Allow."}
                </p>
              </div>
              <div className="border border-[#E5E7EB] bg-[#F8F9FB] rounded-[8px] p-4 space-y-1.5">
                <div className="font-bold text-[#0B0D12]">Mobile Claude</div>
                <p className="m-0 text-[#4B5563] leading-[1.6]">
                  {lang === "tr"
                    ? "claude.ai Özel Bağlayıcı üzerinden Streamable HTTP (/mcp) + OAuth 2.1; iOS/Android uygulamasına otomatik senkronlanır ve exomind_context ile tek çağrıda bağlam yükler."
                    : "Streamable HTTP (/mcp) + OAuth 2.1 Custom Connector on claude.ai; auto-syncs to iOS/Android and loads full state in 1 call via exomind_context."}
                </p>
              </div>
            </div>
          </section>

          {/* 5. PYTHON SDK */}
          <section id="python" className="scroll-mt-20 space-y-4">
            <h2 className="text-[1.55rem] font-extrabold tracking-[-0.03em] text-[#0B0D12]">
              {lang === "tr" ? "5. Python SDK" : "5. Python SDK"}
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

          {/* 6. WORKSPACE LAYOUT & NOTES */}
          <section id="workspace" className="scroll-mt-20 space-y-4">
            <h2 className="text-[1.55rem] font-extrabold tracking-[-0.03em] text-[#0B0D12]">
              {lang === "tr" ? "6. Çalışma Alanı & Pratik Notlar" : "6. Workspace Layout & Practical Notes"}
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
                  <strong className="text-[#0B0D12]">
                    {lang === "tr" ? "Kullanıcı Verisi Koruması (User Data Sanctuary):" : "User Data Sanctuary:"}
                  </strong>{" "}
                  {lang === "tr"
                    ? "exomind update ve exomind rollback yalnızca yönetilen kanca, MCP ve şema dosyalarına dokunur; Core.md, Rules.md, Last-Session.md, Threads.md, cards/, daily/ ve receipts/ dosyaları hiçbir zaman ezilmez veya silinmez."
                    : "exomind update and exomind rollback operate exclusively on managed hook, MCP, and schema files; Core.md, Rules.md, Last-Session.md, Threads.md, cards/, daily/, and receipts/ are never overwritten or deleted."}
                </li>
                <li>
                  <strong className="text-[#0B0D12]">
                    {lang === "tr" ? "Salt-Okunur Doğruluk Denetimi & Pasif Hijyen:" : "Read-Only Truth Audit & Passive Hygiene:"}
                  </strong>{" "}
                  {lang === "tr"
                    ? "exomind audit SQLite'ı ?mode=ro ile açarak diske tek bayt yazmadan kopuk referansları ve eski konuları raporlar; hook session-start ise ağ çağrısı yapmadan tek satırlık Memory hygiene ve önbellek sürüm uyarısı üretir."
                    : "exomind audit opens SQLite in ?mode=ro to verify dead refs and stale threads without writing to disk; hook session-start emits 1-line Memory hygiene and cached update notices with zero network calls."}
                </li>
                <li>
                  <strong className="text-[#0B0D12]">Windows UTF-8:</strong>{" "}
                  {lang === "tr"
                    ? "Giriş noktasında stdout/stderr otomatik UTF-8'e alınır; cp857/cp1252 Windows konsollarında Türkçe karakterler hata vermez."
                    : "ExoMind reconfigures stdout/stderr to UTF-8 at CLI entry so Windows cp857/cp1252 consoles never crash on Unicode characters."}
                </li>
                <li>
                  <strong className="text-[#0B0D12]">
                    {lang === "tr" ? "İsteğe Bağlı Fail-Open Jev Katmanı (--jev):" : "Optional Fail-Open Jev Layer (--jev):"}
                  </strong>{" "}
                  {lang === "tr"
                    ? "Varsayılan kapalıdır (sıfır bağımlılık, offline-first). --jev, EXOMIND_JEV_ENABLED veya profile.yaml ile açıldığında recall() çıktısını jev rerank ile yeniden sıralar ve prompt injection bayraklı kartları (dropped_injection_ids / local_screen_ids) karantinaya alır; M_rule sabit kurallarına dokunmaz. Jev yoksa, hata verirse veya zaman aşımına uğrarsa sessizce yerel MCDM'ye döner."
                    : "Disabled by default (zero extra dependencies, offline-first). When enabled via --jev, EXOMIND_JEV_ENABLED, or profile.yaml, recall() reranks results with jev rerank and quarantines prompt-injection flagged cards (dropped_injection_ids / local_screen_ids) without touching pinned M_rule entries. Falls back silently to local MCDM if Jev is missing, errors, or times out."}
                </li>
                <li>
                  <strong className="text-[#0B0D12]">
                    {lang === "tr" ? "Git-Sync-Safe Recall & Artımlı Sync:" : "Git-Sync-Safe Recall & Incremental Sync:"}
                  </strong>{" "}
                  {lang === "tr"
                    ? "recall() çağrıları cards/*.md dosyalarını değiştirmez; erişim telemetrisi yalnızca memory.sqlite içinde tutulur. exomind sync ise sağlam SQLite varken bile Git'ten gelen yeni veya güncellenmiş Markdown kartlarını artımlı indeksler."
                    : "recall() never mutates cards/*.md; access telemetry is stored strictly inside memory.sqlite. exomind sync incrementally indexes added or edited Markdown cards pulled from Git even when SQLite is healthy."}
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

          {/* 7. RELEASE NOTES, LICENSE & CITE */}
          <section id="release" className="scroll-mt-20 space-y-4">
            <h2 className="text-[1.55rem] font-extrabold tracking-[-0.03em] text-[#0B0D12]">
              {lang === "tr" ? "7. Sürüm Notları, Lisans & Atıf" : "7. Release Notes, License & Citation"}
            </h2>
            <div className="border border-[#E5E7EB] rounded-[8px] p-5 space-y-3 text-[0.88rem] text-[#4B5563]">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="text-[0.72rem] font-bold px-2 py-0.5 rounded-[4px] bg-[#0B0D12] text-[#FFFFFF] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  v0.6.3
                </span>
                <span className="font-semibold text-[#0B0D12]">
                  {lang === "tr"
                    ? "exomind import (CLAUDE.md / .cursorrules otomatik içe aktarma), Remote HTTP MCP + OpenAPI 3.1 + OAuth 2.1 (exomind serve), Gizli Anahtar Sansürlü Taşınabilir Paket & Mobil Alım (exomind export / ingest), 9 Hedefli Kurulum Promptu (exomind prompt), 12 Araçlı MCP (exomind_context, exomind_session_end) (176/176 test)"
                    : "exomind import (CLAUDE.md / .cursorrules auto-import), Remote HTTP MCP + OpenAPI 3.1 + OAuth 2.1 (exomind serve), Secret-Redacted Portable Export & Mobile Ingest (exomind export / ingest), 9-Target Setup Prompt Generator (exomind prompt), 12-Tool MCP (exomind_context, exomind_session_end) (176/176 tests)"}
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
