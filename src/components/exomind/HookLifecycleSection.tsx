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
    sub: "6 yaşam döngüsü kancası (session-start, user-prompt, post-tool, pre-compact, stop, session-end) ve native stdio MCP sunucusu oturum boyunca bütçeli bağlamı yönetir; recall sırasında cards/*.md dosyalarını kirletmez.",
    stages: [
      {
        num: "01",
        title: "6 Yaşam Döngüsü Kancası",
        cmd: "session-start · user-prompt · post-tool · pre-compact · stop · session-end",
        desc: "Açılışta Core.md, sabit Rules.md, son devir kartı ve açık konular bütçe içinde yüklenir; tur içi çağrı, araç kullanımı, sıkıştırma öncesi ve kapanışta otomatik iz bırakır.",
        files: ["Core.md", "Rules.md", "Last-Session.md"],
      },
      {
        num: "02",
        title: "12 MCP Aracı & Uzak Köprü",
        cmd: "exomind mcp · exomind serve",
        desc: "Ajanlar 12 tipli MCP aracıyla (exomind_context ve exomind_session_end dahil) yerel stdio veya Remote HTTP / OpenAPI 3.1 / OAuth 2.1 üzerinden çalışır; opsiyonel Jev katmanı gerektiğinde sonuçları yeniden sıralar.",
        files: ["memory.sqlite", "Threads.md"],
      },
      {
        num: "03",
        title: "Git-Sync-Safe Recall & Sync",
        cmd: "exomind sync · threads · thread close",
        desc: "recall() telemetriyi yalnızca SQLite'ta günceller, cards/*.md dosyalarını kirletmez. exomind sync sağlam SQLite varken bile Git'ten gelen yeni veya değişmiş kartları artımlı işler.",
        files: ["cards/", "daily/YYYY-MM-DD.md"],
      },
      {
        num: "04",
        title: "Denetim, Güncelleme & Rollback",
        cmd: "audit · doctor --fix · update · rollback",
        desc: "exomind audit SQLite'ı salt-okunur (?mode=ro) denetler; doctor --fix canlı MCP el sıkışmasını sınar; update & rollback kullanıcı Markdown notlarına asla dokunmaz.",
        files: ["version.json", "backups/"],
      },
    ],
    markdownEyebrow: "KULLANICI VERİSİ KORUMASI & İSTEĞE BAĞLI OBSİDİAN",
    markdownTitle: "Düz Markdown gerçek kaynaktır; güncellemeler notlarına dokunmaz.",
    markdownDesc:
      "Obsidian zorunlu değildir; çekirdek yalnızca düz Markdown ve SQLite ile çalışır. exomind update ve exomind rollback geçiş öncesi SHA-256 yedek alır ve kullanıcı notlarını (Core.md, Rules.md, receipts/) asla ezmez.",
    obsidianCmd: "exomind init --obsidian",
    copy: "Kopyala",
    copied: "Kopyalandı",
    treeTitle: ".exomind/ · Git ile izlenebilir alan",
    treeCode: `.exomind/
├── active.json       # Aktif proje işaretçisi
├── version.json      # Şema v2 + 24s önbellek
├── backups/          # SHA-256 yedekleri (rollback)
└── orion-agent/
    ├── profile.yaml  # Profil ve token bütçesi
    ├── Core.md       # Ajan kimliği ve bağlam
    ├── Rules.md      # Sabit kurallar (ω=5.0)
    ├── Last-Session.md # Devir kartları (session_id)
    ├── Threads.md    # Açık/kapalı konular
    ├── daily/        # Günlük oturum logları
    ├── receipts/
    │   └── 2026-12-13_0634_paycore-stripe-webhook.md
    ├── archive/      # compact + supersede arşivi
    ├── memory.sqlite # SQLite FTS5 (WAL) + graf
    └── .obsidian/    # Yalnızca --obsidian ile`,
  },
  en: {
    eyebrow: "LIFECYCLE & PLAIN MARKDOWN",
    heading: "Injects on start. Persists on exit.",
    sub: "6 lifecycle hooks (session-start, user-prompt, post-tool, pre-compact, stop, session-end) and the native stdio MCP server manage budgeted context across the full session without dirtying cards/*.md during recall.",
    stages: [
      {
        num: "01",
        title: "6 Lifecycle Hooks",
        cmd: "session-start · user-prompt · post-tool · pre-compact · stop · session-end",
        desc: "Loads Core.md, pinned Rules.md, latest handoff card, and open threads within budget; tracks prompts, tool edits, pre-compaction state, stops, and session handoffs.",
        files: ["Core.md", "Rules.md", "Last-Session.md"],
      },
      {
        num: "02",
        title: "12-Tool MCP & Remote Bridge",
        cmd: "exomind mcp · exomind serve",
        desc: "Agents invoke 12 typed MCP tools (including exomind_context and exomind_session_end) over local stdio or Remote HTTP / OpenAPI 3.1 / OAuth 2.1; optional fail-open Jev screening is documented in /docs.",
        files: ["memory.sqlite", "Threads.md"],
      },
      {
        num: "03",
        title: "Git-Sync-Safe Recall & Sync",
        cmd: "exomind sync · threads · thread close",
        desc: "recall() updates telemetry strictly inside SQLite so cards/*.md stay untouched. exomind sync incrementally indexes added or edited Markdown cards pulled from Git even when SQLite is healthy.",
        files: ["cards/", "daily/YYYY-MM-DD.md"],
      },
      {
        num: "04",
        title: "Audit, Update & Rollback",
        cmd: "audit · doctor --fix · update · rollback",
        desc: "exomind audit verifies truth via read-only SQLite (?mode=ro); doctor --fix probes live MCP/hooks; update & rollback enforce User Data Sanctuary on all Markdown notes.",
        files: ["version.json", "backups/"],
      },
    ],
    markdownEyebrow: "USER DATA SANCTUARY & OPTIONAL OBSIDIAN",
    markdownTitle: "Plain Markdown is truth; upgrades never touch your notes.",
    markdownDesc:
      "Obsidian is never required. The core runs standalone on plain Markdown and SQLite so you can diff and revert every note in Git. exomind update and rollback take SHA-256 pre-migration snapshots while keeping user Markdown files untouched.",
    obsidianCmd: "exomind init --obsidian",
    copy: "Copy",
    copied: "Copied",
    treeTitle: ".exomind/ · Git-friendly workspace",
    treeCode: `.exomind/
├── active.json       # Active project pointer
├── version.json      # Schema v2 + 24h update cache
├── backups/          # SHA-256 snapshots (rollback)
└── orion-agent/
    ├── profile.yaml  # Profile & token budget
    ├── Core.md       # Agent identity & scope
    ├── Rules.md      # Pinned constraints (ω=5.0)
    ├── Last-Session.md # Deduplicated handoff cards
    ├── Threads.md    # Open & closed streams
    ├── daily/        # Daily session logs
    ├── receipts/
    │   └── 2026-12-13_0634_paycore-stripe-webhook.md
    ├── archive/      # compact + supersede archive
    ├── memory.sqlite # SQLite FTS5 (WAL) + graph
    └── .obsidian/    # Only when --obsidian passed`,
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
      className="scroll-mt-16 bg-[#0B0D12] text-[#F9FAFB] py-14 sm:py-20 lg:py-24 border-t border-white/[0.08]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-10 space-y-10 sm:space-y-14">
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
            className="text-[clamp(1.95rem,3.8vw,2.95rem)] font-extrabold tracking-[-0.04em] leading-[1.06] text-[#FFFFFF] text-balance"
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
              className={`p-5 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5 ${
                idx > 0 ? "border-t md:border-t-0 border-white/[0.08]" : ""
              } ${idx % 2 === 1 ? "md:border-l border-white/[0.08]" : ""} ${
                idx >= 2 ? "md:border-t lg:border-t-0 border-white/[0.08]" : ""
              } ${idx > 0 ? "lg:border-l lg:border-white/[0.08]" : ""}`}
            >
              <div className="space-y-2.5 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[0.72rem] font-bold text-[#D4A359]"
                    style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                  >
                    {stage.num}
                  </span>
                </div>
                <h3 className="text-[1.02rem] font-bold tracking-[-0.02em] text-[#FFFFFF]">
                  {stage.title}
                </h3>
                <div className="pt-0.5">
                  <code
                    className="block text-[0.7rem] leading-[1.48] text-[#60A5FA] whitespace-normal break-words"
                    style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                  >
                    {stage.cmd}
                  </code>
                </div>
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
          <div className="lg:col-span-6 p-5 sm:p-9 flex flex-col justify-between gap-5 sm:gap-6">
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
                  className={`inline-flex items-center gap-1 text-[0.7rem] px-2 py-0.5 rounded-[4px] border transition-colors duration-150 cursor-pointer ${
                    copiedObsidian
                      ? "border-[#34D399]/40 bg-[#34D399]/10 text-[#34D399]"
                      : "border-transparent text-[#D1D5DB] hover:text-[#FFFFFF] bg-white/[0.06] hover:bg-white/[0.12]"
                  }`}
                >
                  {copiedObsidian ? (
                    <>
                      <Check className="h-3 w-3 text-[#34D399]" />
                      <span>{t.copied}</span>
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
              className="flex items-center gap-2 px-5 py-3 bg-[#0E1118] border-b border-white/[0.08] text-[0.72rem] leading-[1.45] text-[#A1A7B3]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <FolderTree className="h-3.5 w-3.5 text-[#D4A359] shrink-0" />
              <span className="whitespace-normal break-words">{t.treeTitle}</span>
            </div>
            <pre
              className="m-0 p-5 text-[0.72rem] leading-[1.68] text-[#D1D5DB] overflow-x-auto flex-1"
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
