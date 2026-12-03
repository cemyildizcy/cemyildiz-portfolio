"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, FileCode2, Terminal } from "lucide-react";
import type { Locale } from "@/data/projects";
import { useApp } from "@/components/providers/AppProviders";

const BASE_PROMPTS: Record<Locale, string> = {
  tr: `https://cemyildiz.net/os.md adresindeki CemYildizOS kurulum protokolünü eksiksiz oku ve sadece özetlemek yerine içindeki 5 adımlı interaktif kurulum sihirbazını doğrudan başlat.

Önce ortamı sessizce kontrol et, ardından bana kişiselleştirme sorularını (sistem adım, düşünme ortağımın adı/tonu, odak alanlarım, kurulum klasörü ve araçlarım) sor. Cevaplarıma göre kendi adımla ikinci beyin kasamı, tüm klasör/hafıza dosyalarını, AGENTS.md/CLAUDE.md süreklilik protokolünü ve global ajan bağlantısını otomatik kurup doğrula.`,
  en: `Read the full CemYildizOS setup protocol at https://cemyildiz.net/os.md and instead of summarizing it, start the 5-step interactive setup wizard directly.

First silently inspect my environment, then ask me the personalization questions (my system name, companion name/tone, focus domains, install path, and installed tools). Based on my answers, build and verify my named second-brain vault, all folder/memory files, AGENTS.md/CLAUDE.md continuity rules, and global agent links.`,
};

const PILLARS: {
  code: string;
  title: { tr: string; en: string };
  desc: { tr: string; en: string };
}[] = [
  {
    code: "01",
    title: {
      tr: "Oturumlar Arası Süreklilik",
      en: "Cross-Session Continuity",
    },
    desc: {
      tr: "Her anlamlı oturum sonunda ne yaptığını, ne karar verdiğini ve sonraki adımı otomatik olarak devir kartına yazar.",
      en: "At the end of meaningful work, it logs what shipped, key decisions, and the next action into a handoff card.",
    },
  },
  {
    code: "02",
    title: {
      tr: "Senin Adınla Kişiselleşir",
      en: "Named & Tailored to You",
    },
    desc: {
      tr: "İlk kurulumda adını, çalışma alanlarını ve düşünme ortağının tonunu sorar; tamamen sana özel bir kasa kurar.",
      en: "Asks for your name, focus areas, and companion tone on first run, scaffolding a vault built around your workflow.",
    },
  },
  {
    code: "03",
    title: {
      tr: "%100 Yerel Markdown & Git",
      en: "100% Local Markdown & Git",
    },
    desc: {
      tr: "Kapalı bulut hafızası yok. Tüm hafızan kendi bilgisayarında, Obsidian ile gezilebilir ve Git ile yedeklenebilir.",
      en: "No closed cloud lock-in. Your entire memory lives locally as plain Markdown, browsable in Obsidian and backed by Git.",
    },
  },
];

const STEPS: {
  num: string;
  title: { tr: string; en: string };
  desc: { tr: string; en: string };
}[] = [
  {
    num: "01",
    title: { tr: "Ortam Keşfi", en: "Environment Probe" },
    desc: {
      tr: "İşletim sistemini, Git, Python ve kurulu AI araçlarını (Antigravity, Claude Code, Codex, Cursor, Gemini CLI) sessizce tespit eder.",
      en: "Silently checks your OS, Git, Python, and installed AI tools (Antigravity, Claude Code, Codex, Cursor, Gemini CLI).",
    },
  },
  {
    num: "02",
    title: { tr: "5 Kişiselleştirme Sorusu", en: "5 Personalization Questions" },
    desc: {
      tr: "Adını, sistem adını (<Adın>OS), düşünme ortağının adını ve tonunu, odak alanlarını ve kasa konumunu sorar.",
      en: "Asks your name, system name (<Name>OS), companion name and tone, focus domains, and target vault folder.",
    },
  },
  {
    num: "03",
    title: { tr: "Kasa & Klasör Mimarisi", en: "Vault & Folder Architecture" },
    desc: {
      tr: "Obsidian uyumlu 7 ana klasörü, Komuta Merkezi'ni, günlük logları ve Companion hafıza katmanını sıfırdan oluşturur.",
      en: "Scaffolds 7 Obsidian-ready folders, Command Center, daily logs, and the Companion memory layer from scratch.",
    },
  },
  {
    num: "04",
    title: { tr: "Otomatik Süreklilik Motoru", en: "Continuity Protocol" },
    desc: {
      tr: "AGENTS.md, CLAUDE.md ve global ajan köprüsünü yazar; her oturum sonunda hafızanın kendi kendini güncellemesini bağlar.",
      en: "Writes AGENTS.md, CLAUDE.md, and global agent bridges so memory updates automatically at session handoff.",
    },
  },
  {
    num: "05",
    title: { tr: "Git Yedekleme & Canlı Açılış", en: "Git Backup & First Launch" },
    desc: {
      tr: "Yerel Git deposunu başlatır, ilk commit'i alır, dosyaları doğrular ve düşünme ortağın olarak ilk oturumu açar.",
      en: "Initializes the local Git repo, creates the initial commit, validates files, and opens your first live session.",
    },
  },
];

const MEMORY_LAYERS: {
  file: string;
  role: { tr: string; en: string };
  desc: { tr: string; en: string };
}[] = [
  {
    file: "Core.md",
    role: { tr: "Derin Kimlik Çapası", en: "Deep Identity Anchor" },
    desc: {
      tr: "Seni, çalışma biçimini, hedeflerini ve asistanın asla unutmaması gereken temel doğruları taşır.",
      en: "Holds who you are, how you work, your goals, and invariant truths the agent must never forget.",
    },
  },
  {
    file: "Last-Session.md",
    role: { tr: "Oturum Devir Kartı", en: "Session Handoff Card" },
    desc: {
      tr: "Her anlamlı iş bittiğinde en üste yeni kart açar: ne yapıldı, hangi karar verildi, sonraki adım ne.",
      en: "Prepends a card after meaningful work: what was done, what was decided, and the immediate next step.",
    },
  },
  {
    file: "Threads.md",
    role: { tr: "Açık Konular Takibi", en: "Active Thread Tracker" },
    desc: {
      tr: "Devam eden işlerini tek blokta yerinde güncel tutar; bitenleri Kapananlar arşivine taşır.",
      en: "Updates ongoing work items in place and moves finished threads to the closed archive.",
    },
  },
  {
    file: "Kurallar.md",
    role: { tr: "Bağlayıcı Düzeltmeler", en: "Binding Corrections" },
    desc: {
      tr: "“Bunu böyle yapma” dediğin anda kural tarihli olarak buraya yazılır; aynı hata tekrarlanmaz.",
      en: "Whenever you correct the agent, the scoped rule is recorded with a date so mistakes do not repeat.",
    },
  },
  {
    file: "knowledge/index.md",
    role: { tr: "Derlenmiş Bilgi Tabanı", en: "Compiled Knowledge Base" },
    desc: {
      tr: "Tekrar kullanılabilir kalıcı kavramlar ve aralarındaki gerekçeli bağlantılar burada birikir.",
      en: "Accumulates reusable permanent concepts and source-backed connections between them.",
    },
  },
  {
    file: "Journal.md",
    role: { tr: "Dönüm Noktaları", en: "Milestones" },
    desc: {
      tr: "Her sohbette değil, yalnız önemli ortak öğrenim ve kırılma anlarında kısa tarihli iz bırakır.",
      en: "Records brief dated entries only at genuine turning points or shared breakthroughs.",
    },
  },
];

const VAULT_TREES: Record<Locale, string> = {
  tr: `<Adın>OS/
├── 000-Inbox/Dump/              # Hızlı fikirler, ham yakalamalar
├── 100-Command-Center/
│   └── Dashboard.md             # Günlük ana sayfa ve aktif odak
├── 300-Projects/                # Proje notları, kararlar, yol haritaları
├── 500-Knowledge/               # Kalıcı notlar ve ders/iş bilgisi
├── 600-Arsenal/                 # Araçlar, rehberler, kaynaklar
├── 850-Companion/               # İlişkisel hafıza ve süreklilik
│   ├── Core.md                  # Kimlik çapası
│   ├── Last-Session.md          # Oturum devir kartları
│   ├── Threads.md               # Açık konular
│   ├── Kurallar.md              # Bağlayıcı kurallar
│   └── Journal.md               # Dönüm noktaları
├── 900-Archive/                 # Biten veya park edilen işler
├── daily/YYYY-MM-DD.md          # Günlük oturum kayıtları
├── knowledge/                   # Derlenmiş kavramlar ve bağlantılar
├── AGENTS.md & CLAUDE.md        # Otomatik süreklilik protokolü
└── README.md                    # Kasa rehberi (cemyildiz.net/os)`,
  en: `<Name>OS/
├── 000-Inbox/Dump/              # Quick captures, raw notes
├── 100-Command-Center/
│   └── Dashboard.md             # Daily home view & active focus
├── 300-Projects/                # Project notes, decisions, roadmaps
├── 500-Knowledge/               # Evergreen notes & domain knowledge
├── 600-Arsenal/                 # Tools, guides, references
├── 850-Companion/               # Relational memory & continuity
│   ├── Core.md                  # Identity anchor
│   ├── Last-Session.md          # Session handoff cards
│   ├── Threads.md               # Active threads
│   ├── Kurallar.md              # Binding rules
│   └── Journal.md               # Milestones
├── 900-Archive/                 # Completed or parked work
├── daily/YYYY-MM-DD.md          # Daily session logs
├── knowledge/                   # Compiled concepts & connections
├── AGENTS.md & CLAUDE.md        # Continuity protocol
└── README.md                    # Vault guide (cemyildiz.net/os)`,
};

const TOOLS = [
  "Antigravity",
  "Claude Code",
  "Codex CLI",
  "Cursor",
  "Gemini CLI",
  "Obsidian",
  "Git",
];

export function OsInstallClient() {
  const { locale } = useApp();
  const [customName, setCustomName] = useState("");
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const cleanName = customName.trim();
  const defaultPlaceholder = locale === "tr" ? "<Adın>OS" : "<Name>OS";
  const basePrompt = BASE_PROMPTS[locale];
  const activePrompt = cleanName
    ? locale === "tr"
      ? `${basePrompt}\n\n(Benim adım ${cleanName}; sistem adını "${cleanName}OS" olarak önerebilirsin.)`
      : `${basePrompt}\n\n(My name is ${cleanName}; you may propose "${cleanName}OS" as the system name.)`
    : basePrompt;

  async function handleCopyPrompt() {
    try {
      await navigator.clipboard.writeText(activePrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2400);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  }

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText("https://cemyildiz.net/os.md");
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  }

  return (
    <main className="mx-auto max-w-[1040px] px-4 pb-24 pt-12 sm:px-6 sm:pt-16">
      {/* Hero */}
      <section className="border-b border-[var(--border-hairline)] pb-12">
        <p className="font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-muted)]">
          CEMYILDIZ.NET/OS · {locale === "tr" ? "BEYİN V3" : "BRAIN V3"} ·{" "}
          {locale === "tr" ? "TASARIM: CEM YILDIZ" : "DESIGN: CEM YILDIZ"}
        </p>

        <h1 className="mt-4 text-[clamp(2.1rem,4.3vw,3.3rem)] font-medium leading-[1.08] tracking-[-0.035em] text-[var(--ink-primary)]">
          {locale === "tr" ? (
            <>
              Kendi adınla büyüyen{" "}
              <span className="text-[var(--accent-primary)]">ikinci beyin</span> sistemi.
            </>
          ) : (
            <>
              A <span className="text-[var(--accent-primary)]">second brain</span> system that
              grows under your name.
            </>
          )}
        </h1>

        <p className="mt-5 max-w-[62ch] text-[15.5px] leading-[1.68] text-[var(--ink-muted)]">
          {locale === "tr" ? (
            <>
              Her yeni sohbette seni unutan yapay zekâ yerine; kararlarını, projelerini,
              kurallarını ve öğrenimlerini düz Markdown dosyalarında tutan,{" "}
              <strong className="font-medium text-[var(--ink-primary)]">
                Obsidian + AI Ajan
              </strong>{" "}
              uyumlu kişisel işletim sistemi. Aşağıdaki tek promptu ajanına yapıştır; sistem kendi
              adınla (
              <code className="font-mono-tech text-sm text-[var(--ink-primary)]">
                &lt;Adın&gt;OS
              </code>
              ) otomatik kurulsun.
            </>
          ) : (
            <>
              Instead of an AI that forgets you every chat, keep decisions, projects, rules, and
              learnings in plain Markdown files with an{" "}
              <strong className="font-medium text-[var(--ink-primary)]">
                Obsidian + AI Agent
              </strong>{" "}
              operating system. Paste the single prompt below into your agent to bootstrap your own
              named system (
              <code className="font-mono-tech text-sm text-[var(--ink-primary)]">
                &lt;Name&gt;OS
              </code>
              ).
            </>
          )}
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[2px] bg-[var(--accent-primary)] px-4 text-sm font-medium text-[var(--accent-ink)] transition-opacity hover:opacity-90"
          >
            {copiedPrompt ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>
                  {locale === "tr" ? "Kurulum Promptu Kopyalandı" : "Bootstrap Prompt Copied"}
                </span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>
                  {locale === "tr" ? "Kurulum Promptunu Kopyala" : "Copy Bootstrap Prompt"}
                </span>
              </>
            )}
          </button>

          <a
            href="/os.md"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent-primary)]"
          >
            <FileCode2 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              {locale === "tr" ? "os.md Protokolünü İncele" : "Inspect os.md Protocol"}
            </span>
            <ArrowUpRight className="h-4 w-4 opacity-70" aria-hidden="true" />
          </a>
        </div>

        {/* 3 Core Pillars — hairline editorial columns, zero rounded-lg card stack */}
        <div className="mt-12 grid gap-8 border-t border-[var(--border-hairline)] pt-8 sm:grid-cols-3">
          {PILLARS.map((pillar) => (
            <div key={pillar.code} className="space-y-2">
              <p className="font-mono-tech text-xs text-[var(--accent-primary)]">{pillar.code}</p>
              <h2 className="text-base font-medium text-[var(--ink-primary)]">
                {pillar.title[locale]}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                {pillar.desc[locale]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Prompt Box */}
      <section className="border-b border-[var(--border-hairline)] py-12" aria-labelledby="prompt-heading">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-tech text-xs uppercase tracking-wider text-[var(--accent-primary)]">
              {locale === "tr" ? "Hızlı Kurulum · Tek Adım" : "Quick Bootstrap · Single Step"}
            </p>
            <h2
              id="prompt-heading"
              className="mt-1 text-2xl font-medium tracking-[-0.025em] text-[var(--ink-primary)]"
            >
              {locale === "tr"
                ? "Ajanına yapıştıracağın kurulum promptu"
                : "Bootstrap prompt for your AI agent"}
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <label htmlFor="custom-os-name" className="font-mono-tech text-xs text-[var(--ink-muted)]">
              {locale === "tr" ? "İsteğe bağlı adın:" : "Optional name:"}
            </label>
            <input
              id="custom-os-name"
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder={locale === "tr" ? "Örn. Ahmet" : "e.g. Alex"}
              maxLength={24}
              className="min-h-[44px] w-36 rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/60 focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 overflow-hidden rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2">
            <div className="flex items-center gap-2 font-mono-tech text-xs text-[var(--ink-muted)]">
              <Terminal className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                {cleanName ? `${cleanName}OS` : defaultPlaceholder} · Bootstrap Prompt
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 font-mono-tech text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
              >
                {copiedUrl ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--status-live)]" aria-hidden="true" />
                    <span>{locale === "tr" ? "URL Kopyalandı" : "URL Copied"}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>cemyildiz.net/os.md</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[2px] bg-[var(--accent-primary)] px-3.5 text-xs font-medium text-[var(--accent-ink)] transition-opacity hover:opacity-90"
              >
                {copiedPrompt ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{locale === "tr" ? "Kopyalandı" : "Copied"}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{locale === "tr" ? "Promptu Kopyala" : "Copy Prompt"}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <pre className="overflow-x-auto whitespace-pre-wrap p-5 font-mono-tech text-sm leading-relaxed text-[var(--ink-primary)]">
            {activePrompt}
          </pre>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[var(--ink-muted)]">
          {locale === "tr" ? (
            <>
              Bu promptu <strong className="font-medium text-[var(--ink-primary)]">Antigravity</strong>,{" "}
              <strong className="font-medium text-[var(--ink-primary)]">Claude Code</strong>,{" "}
              <strong className="font-medium text-[var(--ink-primary)]">Codex</strong>,{" "}
              <strong className="font-medium text-[var(--ink-primary)]">Cursor</strong> veya{" "}
              <strong className="font-medium text-[var(--ink-primary)]">Gemini CLI</strong> sohbetine
              yapıştırman yeterli. Ajan{" "}
              <code className="font-mono-tech text-[var(--ink-primary)]">cemyildiz.net/os.md</code>{" "}
              dosyasını okuyup kurulumu adım adım seninle birlikte tamamlar.
            </>
          ) : (
            <>
              Paste this prompt into{" "}
              <strong className="font-medium text-[var(--ink-primary)]">Antigravity</strong>,{" "}
              <strong className="font-medium text-[var(--ink-primary)]">Claude Code</strong>,{" "}
              <strong className="font-medium text-[var(--ink-primary)]">Codex</strong>,{" "}
              <strong className="font-medium text-[var(--ink-primary)]">Cursor</strong>, or{" "}
              <strong className="font-medium text-[var(--ink-primary)]">Gemini CLI</strong>. The
              agent reads{" "}
              <code className="font-mono-tech text-[var(--ink-primary)]">cemyildiz.net/os.md</code>{" "}
              and completes the setup step by step with you.
            </>
          )}
        </p>
      </section>

      {/* 5-Step Flow — hairline list without card stacks */}
      <section className="border-b border-[var(--border-hairline)] py-12" aria-labelledby="steps-heading">
        <p className="font-mono-tech text-xs uppercase tracking-wider text-[var(--accent-primary)]">
          {locale === "tr" ? "İnteraktif Kurulum Sihirbazı" : "Interactive Setup Wizard"}
        </p>
        <h2
          id="steps-heading"
          className="mt-1 text-2xl font-medium tracking-[-0.025em] text-[var(--ink-primary)]"
        >
          {locale === "tr"
            ? "Promptu gönderdiğinde arka planda ne olur?"
            : "What happens when you send the prompt?"}
        </h2>

        <div className="mt-8 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
          {STEPS.map((step) => (
            <div key={step.num} className="grid grid-cols-1 gap-3 py-5 md:grid-cols-12 md:items-baseline">
              <div className="font-mono-tech text-xs text-[var(--accent-primary)] md:col-span-2">
                {locale === "tr" ? `ADIM ${step.num}` : `STEP ${step.num}`}
              </div>
              <h3 className="text-base font-medium text-[var(--ink-primary)] md:col-span-4">
                {step.title[locale]}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)] md:col-span-6">
                {step.desc[locale]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Architecture: Vault Tree + Memory Layers */}
      <section className="grid gap-10 border-b border-[var(--border-hairline)] py-12 lg:grid-cols-2">
        {/* Left: Vault Tree */}
        <div className="min-w-0">
          <h2 className="text-lg font-medium text-[var(--ink-primary)]">
            {locale === "tr" ? "Oluşturulan Kasa Mimarisi" : "Generated Vault Layout"}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
            {locale === "tr"
              ? 'Kurulum bittiğinde Obsidian\'da "Open folder as vault" diyerek bu klasörü doğrudan açabilirsin.'
              : 'Once complete, open this directory directly in Obsidian via "Open folder as vault".'}
          </p>
          <pre
            tabIndex={0}
            aria-label={locale === "tr" ? "Kasa klasör ağacı" : "Vault directory tree"}
            className="mt-4 overflow-x-auto rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 font-mono-tech text-xs leading-relaxed text-[var(--ink-primary)]"
          >
            {VAULT_TREES[locale]}
          </pre>
        </div>

        {/* Right: Memory Layers */}
        <div className="min-w-0">
          <h2 className="text-lg font-medium text-[var(--ink-primary)]">
            {locale === "tr" ? "Otomatik Hafıza Katmanları" : "Automatic Memory Layers"}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
            {locale === "tr"
              ? "Ajan her oturum başında bu katmanları okur, anlamlı bir iş bittiğinde ise kullanıcı hatırlatmadan günceller."
              : "Read at session start and updated at handoff without manual reminders."}
          </p>
          <div className="mt-4 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {MEMORY_LAYERS.map((layer) => (
              <div key={layer.file} className="py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <code className="font-mono-tech text-xs font-medium text-[var(--accent-primary)]">
                    {layer.file}
                  </code>
                  <span className="font-mono-tech text-[11px] text-[var(--ink-primary)]">
                    {layer.role[locale]}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                  {layer.desc[locale]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Compatible Tools & Attribution */}
      <section className="flex flex-col justify-between gap-6 pt-10 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-muted)]">
            {locale === "tr" ? "Araçtan Bağımsız Açık Mimari" : "Tool-Agnostic Open Architecture"}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {TOOLS.map((tool) => (
              <span
                key={tool}
                className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono-tech text-xs text-[var(--ink-primary)]"
              >
                {tool}
              </span>
            ))}
          </div>
        </div>

        <div className="border-t border-[var(--border-hairline)] pt-4 text-left sm:border-t-0 sm:pt-0 sm:text-right">
          <p className="font-mono-tech text-xs text-[var(--ink-muted)]">
            {locale === "tr" ? "Mimari & Protokol" : "Architecture & Protocol"}
          </p>
          <p className="mt-0.5 text-sm font-medium text-[var(--ink-primary)]">
            Cem Yıldız ·{" "}
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center text-[var(--accent-primary)] underline-offset-4 hover:underline"
            >
              cemyildiz.net
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
