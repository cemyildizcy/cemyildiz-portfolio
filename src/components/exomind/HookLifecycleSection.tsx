"use client";

import React, { useState } from "react";
import { Check, Copy, FolderTree } from "lucide-react";
import type { Lang } from "./exomindData";

interface HookLifecycleSectionProps {
  lang: Lang;
}

const HOOK_COPY = {
  tr: {
    eyebrow: "YAŞAM DÖNGÜSÜ & DÜZ MARKDOWN",
    heading: "Oturum açılırken yükler, biterken kaydeder.",
    sub: "Yerel yaşam döngüsü kancaları ve native stdio MCP sunucusu oturum başında bütçeli bağlamı verir; iş bitince transkript özeti, günlük kayıt ve kaynaklı fiş üretir.",
    stages: [
      {
        num: "01",
        title: "Oturum Başlangıcı",
        cmd: "exomind hook session-start",
        desc: "Oturum açıldığında Core.md, sabit Rules.md kısıtları, son devir kartı ve açık başlıklar bütçe içinde enjekte edilir.",
        files: ["Core.md", "Rules.md", "Last-Session.md"],
      },
      {
        num: "02",
        title: "Native MCP & Hatırlama",
        cmd: "exomind mcp",
        desc: "Ajanlar kabuk komutu yazmadan doğrudan stdio MCP araçlarıyla (exomind_recall, exomind_remember) hibrit FTS5 + nedensel sorgu çalıştırır.",
        files: ["memory.sqlite", "Threads.md"],
      },
      {
        num: "03",
        title: "Oturum Kapanışı & Kayıt",
        cmd: "exomind hook session-end",
        desc: "Ajan kancasından gelen stdin JSON ve transkript yolunu okur; oturum kimliğiyle tekilleştirilmiş devir kartı, daily/ kaydı ve fiş yazar.",
        files: ["daily/YYYY-MM-DD.md", "receipts/"],
      },
      {
        num: "04",
        title: "Eşitleme & Kural Döngüsü",
        cmd: "exomind sync · doctor --fix",
        desc: "Elle düzenlediğin Markdown dosyalarını SQLite diziniyle çift yönlü eşitler; supersede ve forget komutlarıyla eski kuralları arşivler.",
        files: ["Rules.md", "archive/"],
      },
    ],
    markdownEyebrow: "İSTEĞE BAĞLI GÖRSEL KATMAN",
    markdownTitle: "Düz Markdown gerçek kaynaktır; dilersen Obsidian ile gez.",
    markdownDesc:
      "Obsidian zorunlu değildir; çekirdek tüm özellikleriyle yalnızca düz Markdown ve SQLite üzerinde çalışır. Kurulumda --obsidian bayrağını eklersen bağlantı haritası ve Dashboard.md hazır gelir.",
    obsidianCmd: "exomind init --obsidian",
    copy: "Kopyala",
    copied: "Kopyalandı",
    treeTitle: ".exomind/<proje>/ · Git ile izlenebilir dosya düzeni",
    treeCode: `.exomind/
├── active.json            # Aktif proje işaretçisi (üst dizin araması)
└── orion-agent/
    ├── profile.yaml       # Proje profili ve token bütçesi ayarları
    ├── Core.md            # Ajan kimliği ve proje bağlamı
    ├── Rules.md           # Sabit kurallar (değişmez şerit, ω=5.0)
    ├── Last-Session.md    # Oturum kimliğiyle tekilleştirilmiş devir kartları
    ├── Threads.md         # Açık iş başlıkları
    ├── daily/             # Otomatik günlük oturum logları
    ├── receipts/          # Kaynak dosya bağlantılı iş fişleri
    ├── archive/           # compact ve supersede ile arşivlenen kayıtlar
    ├── memory.sqlite      # Yerel SQLite FTS5 (WAL) + nedensel dizin
    └── .obsidian/         # Yalnızca --obsidian ile üretilir`,
  },
  en: {
    eyebrow: "LIFECYCLE & PLAIN MARKDOWN",
    heading: "Injects on start. Persists on exit.",
    sub: "Local lifecycle hooks and the native stdio MCP server load budgeted context when a session opens, then write transcript summaries, daily logs, and source-linked receipts on exit.",
    stages: [
      {
        num: "01",
        title: "Session Start",
        cmd: "exomind hook session-start",
        desc: "When a chat opens, Core.md, pinned Rules.md constraints, the latest handoff card, and open threads load within budget.",
        files: ["Core.md", "Rules.md", "Last-Session.md"],
      },
      {
        num: "02",
        title: "Native MCP & Recall",
        cmd: "exomind mcp",
        desc: "Agents call typed stdio MCP tools (exomind_recall, exomind_remember) directly for hybrid FTS5 + causal retrieval without shell overhead.",
        files: ["memory.sqlite", "Threads.md"],
      },
      {
        num: "03",
        title: "Session End & Capture",
        cmd: "exomind hook session-end",
        desc: "Reads hook stdin JSON and transcript_path, deduplicates by session_id, updates Last-Session.md in place, and writes daily logs and receipts.",
        files: ["daily/YYYY-MM-DD.md", "receipts/"],
      },
      {
        num: "04",
        title: "Sync & Rule Lifecycle",
        cmd: "exomind sync · doctor --fix",
        desc: "Reconciles manual Markdown edits with SQLite in both directions and archives retired constraints via supersede and forget.",
        files: ["Rules.md", "archive/"],
      },
    ],
    markdownEyebrow: "OPTIONAL VISUAL LAYER",
    markdownTitle: "Plain Markdown is truth; browse in Obsidian when you want.",
    markdownDesc:
      "Obsidian is never required. The core runs standalone on plain Markdown and SQLite so you can read, diff, and revert every note in Git. Pass --obsidian during init to add Graph View and Dashboard.md.",
    obsidianCmd: "exomind init --obsidian",
    copy: "Copy",
    copied: "Copied",
    treeTitle: ".exomind/<project>/ · Git-friendly local workspace",
    treeCode: `.exomind/
├── active.json            # Active project pointer (walks up parent dirs)
└── orion-agent/
    ├── profile.yaml       # Project profile and token budget config
    ├── Core.md            # Agent identity and project scope
    ├── Rules.md           # Pinned invariant constraints (ω=5.0)
    ├── Last-Session.md    # Session-ID deduplicated handoff cards
    ├── Threads.md         # Open work streams
    ├── daily/             # Daily session logs (YYYY-MM-DD.md)
    ├── receipts/          # Source-linked work receipts
    ├── archive/           # Archived cards from compact and supersede
    ├── memory.sqlite      # Local SQLite FTS5 (WAL) + causal index
    └── .obsidian/         # Generated only when --obsidian is passed`,
  },
} as const;

export function HookLifecycleSection({ lang }: HookLifecycleSectionProps) {
  const [copiedObsidian, setCopiedObsidian] = useState(false);
  const t = HOOK_COPY[lang];

  const handleCopyObsidian = async () => {
    try {
      await navigator.clipboard.writeText(t.obsidianCmd);
      setCopiedObsidian(true);
      setTimeout(() => setCopiedObsidian(false), 1600);
    } catch {
      setCopiedObsidian(false);
    }
  };

  return (
    <section
      id="lifecycle"
      aria-labelledby="exomind-hooks-title"
      className="scroll-mt-16 bg-[#0B0D12] text-[#F9FAFB] py-20 lg:py-24 border-t border-white/[0.08]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-10 space-y-14">
        {/* Header */}
        <div className="max-w-[700px]">
          <p
            className="text-[0.72rem] font-semibold tracking-[0.08em] text-[#60A5FA] mb-3"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            {t.eyebrow}
          </p>
          <h2
            id="exomind-hooks-title"
            className="text-[clamp(1.95rem,3.8vw,2.95rem)] font-extrabold tracking-[-0.04em] leading-[1.06] text-[#FFFFFF]"
          >
            {t.heading}
          </h2>
          <p className="mt-3.5 text-[1rem] leading-[1.68] text-[#A1A7B3]">{t.sub}</p>
        </div>

        {/* 4-Stage Architectural Pipeline Ledger (clean hairline dividers, zero jumpy hover swaps) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border border-white/[0.1] rounded-[8px] overflow-hidden bg-[#11141C]">
          {t.stages.map((stage, idx) => (
            <div
              key={stage.num}
              className={`p-6 flex flex-col justify-between gap-5 ${
                idx > 0 ? "border-t md:border-t-0 border-white/[0.08]" : ""
              } ${idx % 2 === 1 ? "md:border-l border-white/[0.08]" : ""} ${
                idx >= 2 ? "md:border-t lg:border-t-0 border-white/[0.08]" : ""
              } ${idx > 0 ? "lg:border-l lg:border-white/[0.08]" : ""}`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[0.72rem] font-bold text-[#D4A359]"
                    style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                  >
                    {stage.num}
                  </span>
                  <code
                    className="text-[0.68rem] text-[#60A5FA] truncate"
                    style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                  >
                    {stage.cmd}
                  </code>
                </div>
                <h3 className="text-[1.02rem] font-bold tracking-[-0.02em] text-[#FFFFFF]">
                  {stage.title}
                </h3>
                <p className="text-[0.84rem] leading-[1.62] text-[#A1A7B3] m-0">
                  {stage.desc}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/[0.08]">
                {stage.files.map((f) => (
                  <span
                    key={f}
                    className="text-[0.68rem] px-2 py-0.5 rounded-[4px] bg-white/[0.05] border border-white/[0.08] text-[#D1D5DB]"
                    style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Plain Markdown Tree + Optional Obsidian Layer (replaces fake 5-circle SVG & Sparkles) */}
        <div className="rounded-[10px] overflow-hidden bg-[#11141C] border border-white/[0.1] grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p
                className="text-[0.7rem] font-semibold tracking-[0.08em] text-[#D4A359] m-0"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {t.markdownEyebrow}
              </p>
              <h3 className="text-[1.45rem] sm:text-[1.7rem] font-extrabold tracking-[-0.03em] leading-[1.15] text-[#FFFFFF]">
                {t.markdownTitle}
              </h3>
              <p className="text-[0.92rem] leading-[1.68] text-[#A1A7B3] m-0">
                {t.markdownDesc}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="inline-flex items-center justify-between gap-3 bg-[#080A0F] border border-white/[0.12] px-3.5 py-2 rounded-[6px] text-[0.78rem] text-[#F9FAFB]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                <div>
                  <span className="text-[#60A5FA] mr-1.5">$</span>
                  <code>{t.obsidianCmd}</code>
                </div>
                <button
                  type="button"
                  onClick={handleCopyObsidian}
                  aria-label="Copy obsidian init command"
                  className="inline-flex items-center gap-1 text-[0.7rem] text-[#D1D5DB] hover:text-[#FFFFFF] px-2 py-0.5 rounded-[4px] bg-white/[0.06] hover:bg-white/[0.12] transition-colors cursor-pointer"
                >
                  {copiedObsidian ? (
                    <>
                      <Check className="h-3 w-3 text-[#34D399]" />
                      <span className="text-[#34D399]">{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>{t.copy}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Authentic Monospace Workspace Directory Tree */}
          <div className="lg:col-span-6 bg-[#080A0F] border-t lg:border-t-0 lg:border-l border-white/[0.08] flex flex-col">
            <div
              className="flex items-center gap-2 px-5 py-3 bg-[#0E1118] border-b border-white/[0.08] text-[0.72rem] text-[#A1A7B3]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <FolderTree className="h-3.5 w-3.5 text-[#D4A359] shrink-0" />
              <span className="truncate">{t.treeTitle}</span>
            </div>
            <pre
              className="m-0 p-5 text-[0.74rem] leading-[1.68] text-[#D1D5DB] overflow-x-auto flex-1"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <code>{t.treeCode}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
