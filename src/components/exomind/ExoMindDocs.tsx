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
    <div className="rounded-[8px] overflow-hidden border border-[#1F2937] bg-[#0A0B0E] my-4">
      <div
        className="flex items-center justify-between px-4 py-2 bg-[#11131A] border-b border-white/[0.08] text-[0.72rem] text-[#9CA3AF]"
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
  {
    key: "github",
    label: "GitHub",
    cmd: "pip install git+https://github.com/cemyildizcy/exomind.git",
  },
  {
    key: "dev",
    label: "Dev",
    cmd: 'git clone https://github.com/cemyildizcy/exomind.git && uv pip install -e ".[dev]"',
  },
] as const;

const DOCS_NAV = {
  tr: [
    { id: "ten-minutes", label: "1. 10 Dakikada ExoMind", keywords: "kurulum quickstart pip uv init demo" },
    { id: "when-to-use", label: "2. Ne Zaman ExoMind?", keywords: "karşılaştırma vector rag sliding window fark" },
    { id: "cli", label: "3. CLI Referansı", keywords: "init status remember recall demo info komut" },
    { id: "python", label: "4. Python SDK & Veri Yapıları", keywords: "pipeline memorycard memorytier ollama huggingface" },
    { id: "workspace", label: "5. Hafıza Yapısı & Gotchas", keywords: "exomind rules core goals sqlite windows utf-8" },
    { id: "release", label: "6. Sürüm Notları, Lisans & Atıf", keywords: "v1.0 mit bibtex pdf katkı" },
  ],
  en: [
    { id: "ten-minutes", label: "1. 10 Minutes to ExoMind", keywords: "install quickstart pip uv init demo" },
    { id: "when-to-use", label: "2. When to Use ExoMind?", keywords: "comparison vector rag sliding window" },
    { id: "cli", label: "3. CLI Reference", keywords: "init status remember recall demo info commands" },
    { id: "python", label: "4. Python SDK & Data Types", keywords: "pipeline memorycard memorytier ollama huggingface" },
    { id: "workspace", label: "5. Workspace Layout & Gotchas", keywords: "exomind rules core goals sqlite windows utf-8" },
    { id: "release", label: "6. Release Notes, License & Cite", keywords: "v1.0 mit bibtex pdf contribute" },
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

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#0A0B0E] overflow-x-clip">
      {/* Sticky Clean Light Docs Header */}
      <header className="sticky top-0 z-40 h-14 bg-[#FFFFFF] border-b border-[#E5E7EB]">
        <div className="mx-auto max-w-[1220px] h-full px-4 sm:px-10 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <Link
              href="/exomind"
              className="inline-flex items-center gap-1.5 text-[0.82rem] font-semibold text-[#4B5563] hover:text-[#0A0B0E] transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>ExoMind</span>
            </Link>
            <span className="h-4 w-[1px] bg-[#E5E7EB] shrink-0" />
            <div className="inline-flex items-center gap-2 min-w-0">
              <ExoMindMark size={20} tone="light" showWordmark={false} />
              <span className="text-[0.84rem] sm:text-[0.88rem] font-bold text-[#0A0B0E] truncate">
                {lang === "tr" ? "Dokümantasyon" : "Documentation"}
              </span>
              <span
                className="hidden sm:inline-block text-[0.68rem] font-semibold px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                v0.2.0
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
              className="inline-flex items-center rounded-full p-0.5 bg-[#F3F4F6] border border-[#E5E7EB]"
            >
              {(["tr", "en"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`text-[0.68rem] font-bold uppercase px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${
                    lang === code
                      ? "bg-[#0A0B0E] text-[#FFFFFF]"
                      : "text-[#6B7280] hover:text-[#0A0B0E]"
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

            {/* Instant Search / Filter Input */}
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === "tr" ? "Dokümanlarda ara..." : "Filter sections..."}
                aria-label={lang === "tr" ? "Dokümanlarda ara" : "Filter documentation sections"}
                className="w-full pl-8 pr-3 py-2 text-[0.8rem] bg-[#F9FAFB] border border-[#E5E7EB] rounded-[6px] text-[#0A0B0E] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <nav aria-label="Documentation sections" className="flex flex-row lg:flex-col flex-wrap gap-1">
              {filteredNav.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="px-3 py-2 rounded-[6px] text-[0.84rem] font-semibold text-[#4B5563] hover:text-[#0A0B0E] hover:bg-[#F3F4F6] transition-colors"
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
                className="inline-flex items-center gap-1.5 font-semibold text-[#B45309] hover:underline"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>{lang === "tr" ? "IEEE Bildiri (PDF)" : "IEEE Paper (PDF)"}</span>
              </a>
            </div>
          </div>
        </aside>

        {/* Documentation Article */}
        <main className="lg:col-span-9 min-w-0 w-full max-w-[800px] space-y-16">
          {/* Intro */}
          <div className="space-y-3 border-b border-[#E5E7EB] pb-8">
            <h1 className="text-[clamp(2rem,4vw,2.9rem)] font-extrabold tracking-[-0.04em] leading-[1.08] text-[#0A0B0E]">
              {lang === "tr" ? "ExoMind Dokümantasyonu" : "ExoMind Documentation"}
            </h1>
            <p className="text-[1.02rem] leading-[1.7] text-[#4B5563]">
              {lang === "tr"
                ? "ExoMind, yapay zekâ ajanlarına kalıcı, bütçe kontrollü ve açıklanabilir hafıza kazandıran açık kaynaklı bir Python kütüphanesi ve CLI aracıdır. Python 3.11+ üzerinde ek sunucu gerektirmeden yerel olarak çalışır."
                : "ExoMind is an open-source Python library and CLI that gives AI agents persistent, token-budgeted, explainable memory. Runs locally on Python 3.11+ with zero external infrastructure."}
            </p>
          </div>

          {/* 1. 10 MINUTES TO EXOMIND */}
          <section id="ten-minutes" className="scroll-mt-24 space-y-4">
            <h2 className="text-[1.6rem] font-extrabold tracking-[-0.03em] text-[#0A0B0E]">
              {lang === "tr" ? "1. 10 Dakikada ExoMind" : "1. 10 Minutes to ExoMind"}
            </h2>
            <p className="text-[0.94rem] leading-[1.7] text-[#4B5563]">
              {lang === "tr"
                ? "Paketi kurun, proje çalışma alanını başlatın, bir kural kilitleyin ve ilk bütçeli hatırlama sorgunuzu çalıştırın:"
                : "Install the package, initialize your project workspace, pin an invariant rule, and run your first budgeted recall:"}
            </p>

            {/* 4-Pill Install Command Switcher */}
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F3F4F6] border border-[#E5E7EB]">
              {INSTALL_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setInstallKey(tab.key)}
                  className={`px-3.5 py-1 rounded-full text-[0.74rem] font-bold transition-colors cursor-pointer ${
                    installKey === tab.key
                      ? "bg-[#0A0B0E] text-[#FFFFFF]"
                      : "text-[#4B5563] hover:text-[#0A0B0E]"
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
              label="end-to-end 5-step walkthrough"
              code={`# 1. 5 soruluk sihirbazla .exomind/<proje>/ alanını oluştur
exomind init

# 2. Sabit bir kural ve geçici bir not kaydet
exomind remember "Üretimde daima PostgreSQL kullan, asla SQLite kullanma."
exomind remember "PgBouncer bağlantı havuzu testi 19.8 ms ortalama gecikme verdi."

# 3. 1000 token bütçesi içinde en alakalı anıları açıklamasıyla çek
exomind recall "Üretim veritabanı olarak ne seçmeliyiz?"

# 4. Yerleşik uçtan uca demoyu gör
exomind demo`}
            />

            <div className="pt-2 space-y-2">
              <h3 className="text-[1.15rem] font-extrabold tracking-[-0.02em] text-[#0A0B0E]">
                {lang === "tr"
                  ? "Tek Promptla Ajanına Kurdur (Claude Code / Codex / Hermes / OpenCode)"
                  : "Install with One Prompt in Your AI Agent"}
              </h3>
              <p className="text-[0.9rem] leading-[1.65] text-[#4B5563]">
                {lang === "tr"
                  ? "Aşağıdaki tek promptu ajanına yapıştır; kurulumu, .exomind/ kurulumunu ve CLAUDE.md / AGENTS.md bağlantısını kendisi tamamlasın:"
                  : "Paste this single prompt into your coding agent to install ExoMind, initialize .exomind/, and wire CLAUDE.md / AGENTS.md automatically:"}
              </p>
              <CodeBlock
                lang={lang}
                label={lang === "tr" ? "tek prompt · ajan kurulumu" : "one prompt · agent setup"}
                code={
                  lang === "tr"
                    ? `Bu projeye ExoMind'ı kalıcı bilişsel bellek olarak kur ve bağla:
1. Terminalde \`pip install exomind\` çalıştır.
2. \`exomind init\` ile \`.exomind/<proje>/\` alanını oluştur ve sabit kurallarımızı \`Rules.md\` dosyasına kilitle.
3. Ajan talimat dosyasına (CLAUDE.md / AGENTS.md) her oturum başında \`exomind recall\` çağırma ve önemli kararları \`exomind remember\` ile kaydetme kuralını ekle.`
                    : `Install and wire ExoMind as persistent cognitive memory for this project:
1. Run \`pip install exomind\` in the terminal.
2. Initialize \`.exomind/<project>/\` with \`exomind init\` and pin our invariant rules in \`Rules.md\`.
3. Update the agent instruction file (CLAUDE.md / AGENTS.md) to run \`exomind recall\` at session start and persist key decisions via \`exomind remember\`.`
                }
              />
            </div>
          </section>

          {/* 2. WHEN TO USE EXOMIND */}
          <section id="when-to-use" className="scroll-mt-24 space-y-4">
            <h2 className="text-[1.6rem] font-extrabold tracking-[-0.03em] text-[#0A0B0E]">
              {lang === "tr" ? "2. Ne Zaman ExoMind Kullanmalıyım?" : "2. When to Use ExoMind?"}
            </h2>
            <p className="text-[0.94rem] leading-[1.7] text-[#4B5563]">
              {lang === "tr"
                ? "Kısa tek seferlik sohbetlerde standart bağlam yeterlidir. Ancak haftalarca süren proje ve ajan akışlarında fark hızla büyür:"
                : "For short one-off chats, a raw prompt is fine. For multi-session agents and long-horizon projects, memory structure matters:"}
            </p>
            <div className="border border-[#E5E7EB] rounded-[8px] overflow-x-auto">
              <table className="w-full text-left border-collapse text-[0.84rem] min-w-[600px]">
                <thead>
                  <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[#4B5563]">
                    <th className="py-3 px-4 font-bold">{lang === "tr" ? "Özellik" : "Capability"}</th>
                    <th className="py-3 px-4 font-bold">{lang === "tr" ? "Kayan Pencere" : "Sliding Window"}</th>
                    <th className="py-3 px-4 font-bold">Vector RAG</th>
                    <th className="py-3 px-4 font-bold text-[#2563EB]">ExoMind</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {[
                    [
                      lang === "tr" ? "Uzun sohbet hatırlama" : "Long-horizon recall",
                      lang === "tr" ? "Eski mesajlar silinir" : "Old turns dropped",
                      lang === "tr" ? "Orta (tek adım)" : "Moderate (single-hop)",
                      lang === "tr" ? "Yüksek (+18.8 MRR)" : "High (+18.8 MRR)",
                    ],
                    [
                      lang === "tr" ? "Gereksiz sohbeti ayıklama" : "Noise attenuation",
                      lang === "tr" ? "Sadece süreye göre keser" : "Hard cutoff only",
                      lang === "tr" ? "Eski gürültü geri gelir" : "Old noise resurfaces",
                      lang === "tr" ? "Doğal zaman + pekiştirme" : "Natural decay + reinforcement",
                    ],
                    [
                      lang === "tr" ? "Koyduğun kuralları koruma" : "Invariant rule lock",
                      lang === "tr" ? "Hayır" : "No",
                      lang === "tr" ? "Hayır" : "No",
                      lang === "tr" ? "Korumalı kural şeridi" : "Protected pinned rule lane",
                    ],
                    [
                      lang === "tr" ? "Token bütçesi kontrolü" : "Strict token budget",
                      lang === "tr" ? "Evet" : "Yes",
                      lang === "tr" ? "Kısmi (top-k)" : "Approximate (top-k)",
                      lang === "tr" ? "Kesin (0 ihlal, %94.8 tasarruf)" : "Strict (0 violations, 94.8% TCR)",
                    ],
                    [
                      lang === "tr" ? "Seçim açıklaması" : "Explainable selection",
                      lang === "tr" ? "Yok" : "None",
                      lang === "tr" ? "Sadece benzerlik skoru" : "Cosine score only",
                      lang === "tr" ? "3 eksenli şeffaf paylar" : "3-axis transparent attribution",
                    ],
                  ].map(([feat, sw, rag, exo]) => (
                    <tr key={feat}>
                      <td className="py-3 px-4 font-semibold text-[#0A0B0E]">{feat}</td>
                      <td className="py-3 px-4 text-[#6B7280]">{sw}</td>
                      <td className="py-3 px-4 text-[#6B7280]">{rag}</td>
                      <td className="py-3 px-4 font-semibold text-[#0A0B0E] bg-[#EFF6FF]/60">{exo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 3. CLI REFERENCE */}
          <section id="cli" className="scroll-mt-24 space-y-4">
            <h2 className="text-[1.6rem] font-extrabold tracking-[-0.03em] text-[#0A0B0E]">
              {lang === "tr" ? "3. CLI Referansı" : "3. CLI Reference"}
            </h2>
            <p className="text-[0.94rem] leading-[1.7] text-[#4B5563]">
              {lang === "tr"
                ? "Günlük kullanımda tüm bellek işlemlerini doğrudan terminalden yönetebilirsiniz:"
                : "Manage your agent memory directly from the terminal:"}
            </p>
            <div className="border border-[#E5E7EB] rounded-[8px] overflow-x-auto max-w-full">
              <table className="w-full text-left border-collapse text-[0.84rem] min-w-[540px]">
                <thead>
                  <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[#4B5563]">
                    <th className="py-3 px-4 font-bold">{lang === "tr" ? "Komut" : "Command"}</th>
                    <th className="py-3 px-4 font-bold">{lang === "tr" ? "Ne İşe Yarar?" : "Description"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {[
                    [
                      "exomind init [--obsidian | --no-obsidian]",
                      lang === "tr"
                        ? "6 adımlı sihirbazla .exomind/<proje>/ dizinini, kuralları ve isteğe bağlı Obsidian Graph View'ı oluşturur."
                        : "Runs the 6-step wizard to scaffold .exomind/<project>/, pin rules, and optionally enable Obsidian Graph View.",
                    ],
                    [
                      "exomind hooks install --agent <agent>",
                      lang === "tr"
                        ? "claude, codex, cursor, opencode, hermes, antigravity veya all için otomatik oturum kancalarını kurar."
                        : "Idempotently installs automatic session hooks for claude, codex, cursor, opencode, hermes, antigravity, or all.",
                    ],
                    [
                      "exomind hook session-start",
                      lang === "tr"
                        ? "Yeni oturum açılışında Core, Rules, Last-Session, Threads ve ilgili anıları bütçe içinde enjekte eder."
                        : "Emits a token-budgeted context injection block (Core, Rules, Last-Session, Threads, MCDM recall).",
                    ],
                    [
                      'exomind hook session-end --summary "..."',
                      lang === "tr"
                        ? "Oturum sonunda daily/ logunu, Last-Session kartını, Threads'i ve SQLite hafızasını otomatik günceller."
                        : "Appends daily logs, updates Last-Session/Threads in place, syncs rules/facts, and emits a receipt.",
                    ],
                    [
                      'exomind receipt --summary "..."',
                      lang === "tr"
                        ? "Kaynak dosya bağlantılı iş fişi (receipt) kaydeder."
                        : "Records a source-linked work receipt cleanly.",
                    ],
                    [
                      "exomind doctor [--json]",
                      lang === "tr"
                        ? "Çalışma alanı dosyalarını, SQLite bütünlüğünü, Rules.md eşleşmesini ve kurulu kancaları denetler."
                        : "Audits workspace health, SQLite integrity, Rules.md parity, installed hooks, and optional Obsidian config.",
                    ],
                    [
                      "exomind compact [--keep 5]",
                      lang === "tr"
                        ? "Eski Last-Session kartlarını silmeden archive/ altına taşır."
                        : "Non-destructively archives older Last-Session cards into archive/ while keeping recent handoffs lean.",
                    ],
                    [
                      'exomind remember "<metin>" [--rule]',
                      lang === "tr"
                        ? "Yeni bir konuşma notunu veya sabit kuralı (--rule) kaydedip indeksler."
                        : "Stores and indexes a new memory turn or pinned invariant rule (--rule).",
                    ],
                    [
                      'exomind recall "<sorgu>" [--budget 1000]',
                      lang === "tr"
                        ? "Bütçe içinde en alakalı kartları ve şeffaf katkı paylarını getirir."
                        : "Retrieves top budgeted memory cards with transparent attribution scores.",
                    ],
                    [
                      "exomind status / demo / info",
                      lang === "tr"
                        ? "Aktif proje durumunu gösterir, yerleşik demoyu çalıştırır veya sürüm/parametre bilgisini yazdırır."
                        : "Shows active project status, runs the built-in demo, or prints package version & config details.",
                    ],
                  ].map(([cmd, desc]) => (
                    <tr key={cmd}>
                      <td
                        className="py-3 px-4 font-semibold text-[#0A0B0E] whitespace-nowrap"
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

          {/* 4. PYTHON SDK & DATA TYPES */}
          <section id="python" className="scroll-mt-24 space-y-4">
            <h2 className="text-[1.6rem] font-extrabold tracking-[-0.03em] text-[#0A0B0E]">
              {lang === "tr" ? "4. Python SDK & Çekirdek Veri Yapıları" : "4. Python SDK & Core Data Types"}
            </h2>
            <p className="text-[0.94rem] leading-[1.7] text-[#4B5563]">
              {lang === "tr"
                ? "ExoMind'ı doğrudan kendi Python ajanınıza veya yerel LLM hattınıza (Ollama / HuggingFace NF4) bağlayın:"
                : "Integrate ExoMind directly into your Python agent or local LLM pipeline (Ollama / HuggingFace NF4):"}
            </p>
            <CodeBlock
              lang={lang}
              label="python · workspace & recall"
              code={`from exomind import (
    ExoMindProfile,
    init_exomind_workspace,
    create_offline_pipeline,
    MemoryTier,
    MemoryCard,
    CausalQuery,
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
    print(card.tier, card.score, card.content)`}
            />
            <CodeBlock
              lang={lang}
              label="python · local LLM backends (Ollama / HuggingFace NF4)"
              code={`from exomind import OllamaLlamaCppBackend, HuggingFaceNF4Backend

# Yerel Ollama (llama3:8b, qwen2.5:7b vb.)
backend = OllamaLlamaCppBackend(model_name="llama3:8b")

# Veya 4-bit NF4 yerel HuggingFace GPU modeli
# backend = HuggingFaceNF4Backend(model_id="meta-llama/Meta-Llama-3-8B-Instruct")`}
            />
          </section>

          {/* 5. WORKSPACE LAYOUT & GOTCHAS */}
          <section id="workspace" className="scroll-mt-24 space-y-4">
            <h2 className="text-[1.6rem] font-extrabold tracking-[-0.03em] text-[#0A0B0E]">
              {lang === "tr" ? "5. Proje Hafıza Yapısı & Sık Sorulanlar (Gotchas)" : "5. Workspace Layout & Gotchas"}
            </h2>
            <CodeBlock
              lang={lang}
              label=".exomind/<project>/"
              code={`.exomind/
├── active.json            # Aktif proje işaretçisi
└── orion-agent/
    ├── profile.yaml       # Proje profili ve bütçe ayarları
    ├── Core.md            # Ajan kimliği ve çalışma tonu
    ├── Rules.md           # Kilitli değişmez kurallar (asla silinmez)
    ├── Goals.md           # Proje hedefleri
    ├── Last-Session.md    # Oturum devir kartları (compact ile arşivlenir)
    ├── Threads.md         # Açık iş hikâyeleri
    ├── Journal.md         # Kilometre taşı günlüğü
    ├── daily/             # Otomatik günlük oturum logları (YYYY-MM-DD.md)
    ├── knowledge/         # Derlenmiş bilgi notları (index.md + concepts/)
    ├── receipts/          # Kaynak bağlantılı iş fişleri
    ├── archive/           # Arşivlenen eski oturum kartları
    ├── cards/             # Markdown bellek kartları
    ├── memory.sqlite      # Yerel SQLite FTS5 + nedensel indeks
    └── .obsidian/         # (İsteğe bağlı: --obsidian ile Graph View + Dashboard.md)`}
            />
            <div className="border border-[#E5E7EB] bg-[#F9FAFB] rounded-[8px] p-5 space-y-3 text-[0.88rem] text-[#4B5563]">
              <div className="font-bold text-[#0A0B0E]">
                {lang === "tr" ? "Dikkat Edilmesi Gerekenler (Gotchas)" : "Practical Gotchas"}
              </div>
              <ul className="m-0 pl-5 space-y-2 list-disc">
                <li>
                  <strong className="text-[#0A0B0E]">Windows UTF-8:</strong>{" "}
                  {lang === "tr"
                    ? "PowerShell üzerinde Türkçe karakterlerle çalışırken $OutputEncoding UTF-8 kullanın; tüm ExoMind dosyaları UTF-8 olarak yazılır."
                    : "All ExoMind Markdown and SQLite files are strictly UTF-8 encoded."}
                </li>
                <li>
                  <strong className="text-[#0A0B0E]">Nedensel Sıralama (t_i &lt; t_q):</strong>{" "}
                  {lang === "tr"
                    ? "Sorgu anındaki turdan daha yeni veya aynı turdaki kartlar veri sızıntısını önlemek için otomatik maskelenir."
                    : "Cards from the current or future turn are strictly masked to prevent temporal leakage."}
                </li>
                <li>
                  <strong className="text-[#0A0B0E]">Kural Bütçesi Önceliği (250 token):</strong>{" "}
                  {lang === "tr"
                    ? "Sabitlenen kurallar toplam 250 token sınırını aşarsa en yüksek öncelikli kurallar korunur; toplam bütçe asla aşılmaz."
                    : "Pinned rules are capped at 250 tokens so dynamic context is never starved and total budget is never violated."}
                </li>
                <li>
                  <strong className="text-[#0A0B0E]">
                    {lang === "tr"
                      ? "İsteğe Bağlı Obsidian Vault (--obsidian):"
                      : "Optional Obsidian Vault (--obsidian):"}
                  </strong>{" "}
                  {lang === "tr"
                    ? "Obsidian zorunlu değildir — ExoMind tek başına CLI ve Python ile tam çalışır. Yalnızca görsel Graph View ve şık Markdown gezintisi isterseniz exomind init --obsidian kullanabilirsiniz."
                    : "Obsidian is 100% optional—ExoMind runs standalone via CLI and Python. Enable exomind init --obsidian purely if you want a visual Graph View and note browsing."}
                </li>
              </ul>
            </div>
          </section>

          {/* 6. RELEASE NOTES, LICENSE & CITE */}
          <section id="release" className="scroll-mt-24 space-y-4">
            <h2 className="text-[1.6rem] font-extrabold tracking-[-0.03em] text-[#0A0B0E]">
              {lang === "tr" ? "6. Sürüm Notları, Lisans & Atıf" : "6. Release Notes, License & Citation"}
            </h2>
            <div className="border border-[#E5E7EB] rounded-[8px] p-5 space-y-3 text-[0.88rem] text-[#4B5563]">
              <div className="flex items-center gap-2">
                <span
                  className="text-[0.72rem] font-bold px-2.5 py-0.5 rounded-full bg-[#0A0B0E] text-[#FFFFFF]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  v0.2.0
                </span>
                <span className="font-semibold text-[#0A0B0E]">
                  {lang === "tr"
                    ? "Otomatik Hook Motoru, Süreklilik Katmanı & İsteğe Bağlı Obsidian (99/99 test · %95 kapsam)"
                    : "Automatic Hooks Engine, Continuity Layer & Optional Obsidian (99/99 tests · 95% coverage)"}
                </span>
              </div>
              <p className="m-0 leading-[1.65]">
                {lang === "tr"
                  ? "Kaynak kodu MIT lisansı altındadır. LoCoMo değerlendirme verisi CC BY-NC 4.0 üst lisansına tabidir. Hata bildirimi veya katkı için GitHub deposunu kullanabilirsiniz."
                  : "Source code is MIT licensed. Derived LoCoMo evaluation data follows CC BY-NC 4.0 upstream terms. Contributions and issues are welcome on GitHub."}
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleCopyBib}
                  className="inline-flex items-center gap-1.5 border border-[#D1D5DB] hover:border-[#0A0B0E] bg-[#FFFFFF] px-4 py-2 rounded-full text-[0.8rem] font-bold text-[#0A0B0E] transition-colors cursor-pointer"
                >
                  {bibCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#059669]" />
                      <span className="text-[#059669]">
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
                  className="inline-flex items-center gap-1.5 bg-[#0A0B0E] hover:bg-[#1F2937] text-[#FFFFFF] px-4 py-2 rounded-full text-[0.8rem] font-bold transition-colors"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>{lang === "tr" ? "IEEE Bildiri (PDF)" : "IEEE Paper (PDF)"}</span>
                </a>
                <a
                  href="https://github.com/cemyildizcy/exomind/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-[#D1D5DB] hover:border-[#2563EB] bg-[#FFFFFF] px-4 py-2 rounded-full text-[0.8rem] font-bold text-[#0A0B0E] transition-colors"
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
