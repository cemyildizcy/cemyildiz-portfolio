"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { ExoMindVideoPlayer } from "./ExoMindVideoPlayer";
import type { Lang } from "./exomindData";

interface KeynoteFilmSectionProps {
  lang: Lang;
}

const FILM_COPY = {
  tr: {
    eyebrow: "ÜRÜN TANITIMI & YEREL KURULUM",
    title: "Üç dakikada çalışma düzeni.",
    subtitle:
      "Mimariyi kısa tanıtımda izle; ardından yerel kurulum, otomatik kancalar ve çoklu ajan akışına geç.",
    play: "Filmi Oynat",
    pause: "Duraklat",
    replay: "Tekrar İzle",
    badge: "TR Sesli · 1080p",
    videos: {
      teaser: {
        tab: "01 · ExoMind Nedir?",
        src: "/exomind/media/exomind-teaser-tr.mp4",
        poster: "/exomind/media/teaser-poster-tr.jpg",
        defaultDuration: 60,
        chapters: [
          { time: 0.0, label: "00:00 · Sorun" },
          { time: 14.2, label: "00:14 · Üç Katman" },
          { time: 32.9, label: "00:33 · Şeffaf Karar" },
          { time: 49.5, label: "00:50 · Sonuçlar" },
        ],
      },
      usage: {
        tab: "02 · Kurulum & Otomatik Kancalar",
        src: "/exomind/media/exomind-usage-tr.mp4",
        poster: "/exomind/media/usage-poster-tr.jpg",
        defaultDuration: 66,
        chapters: [
          { time: 0.0, label: "00:00 · Init" },
          { time: 14.4, label: "00:14 · Hooks & MCP" },
          { time: 25.9, label: "00:26 · Oturum Döngüsü" },
          { time: 41.6, label: "00:42 · Doctor & Sync" },
        ],
      },
      agents: {
        tab: "03 · Çoklu Ajan Akışı",
        src: "/exomind/media/exomind-agents-tr.mp4",
        poster: "/exomind/media/agents-poster-tr.jpg",
        defaultDuration: 75,
        chapters: [
          { time: 0.0, label: "00:00 · Prompt & MCP" },
          { time: 15.0, label: "00:15 · Canlı Kurulum" },
          { time: 35.0, label: "00:35 · Ortak Bellek" },
          { time: 55.0, label: "00:55 · Oturum Devri" },
        ],
      },
    },
    setupHeading: "Üç komutta yerel kurulum",
    setupSub:
      "Bulut hesabı veya harici veritabanı sunucusu yok. Tüm bellek proje kökündeki .exomind/ dizininde düz Markdown ve SQLite olarak tutulur.",
    copy: "Kopyala",
    copied: "Kopyalandı",
    specHeading: "Çalışma Ortamı Özellikleri",
    specs: [
      { key: "Çekirdek Paket", val: "v0.4.0 · Python 3.11+ · <50 MB" },
      { key: "Depolama", val: "Düz Markdown + SQLite FTS5 (WAL)" },
      { key: "MCP Sunucusu", val: "Native stdio JSON-RPC · 10 araç" },
      { key: "Kurulum & Kancalar", val: "exomind init [--non-interactive]" },
      { key: "Güncelleme & Denetim", val: "update · rollback · audit · doctor --fix" },
      { key: "İsteğe Bağlı Ekler", val: "exomind[dense] · exomind[nlp] · --obsidian" },
    ],
    walkthrough: (installCmd: string) => `# 1. Çekirdek paketi kur (<50 MB)
${installCmd}

# 2. .exomind/ çalışma alanını başlat (non-TTY ortamda otomatik non-interactive)
exomind init

# 3. Kurulu ajanları algıla, kancaları ve 10 araçlı MCP'yi bağla
exomind hooks install --auto --mcp

# 4. Salt-okunur doğruluk denetimi ve canlı sağlık kontrolü çalıştır
exomind audit && exomind doctor`,
  },
  en: {
    eyebrow: "OVERVIEW & LOCAL SETUP",
    title: "See how it runs in three minutes.",
    subtitle:
      "Watch the short overview of the scoring engine, then step through local setup, lifecycle hooks, and multi-agent sessions.",
    play: "Play Film",
    pause: "Pause",
    replay: "Watch Again",
    badge: "EN Audio · 1080p",
    videos: {
      teaser: {
        tab: "01 · What is ExoMind?",
        src: "/exomind/media/exomind-teaser-en.mp4",
        poster: "/exomind/media/teaser-poster-en.jpg",
        defaultDuration: 60,
        chapters: [
          { time: 0.0, label: "00:00 · Problem" },
          { time: 14.3, label: "00:14 · Three Tiers" },
          { time: 31.9, label: "00:32 · Explainable" },
          { time: 50.2, label: "00:50 · Proof" },
        ],
      },
      usage: {
        tab: "02 · Setup & Auto-Hooks",
        src: "/exomind/media/exomind-usage-en.mp4",
        poster: "/exomind/media/usage-poster-en.jpg",
        defaultDuration: 66,
        chapters: [
          { time: 0.0, label: "00:00 · Init" },
          { time: 14.4, label: "00:14 · Hooks & MCP" },
          { time: 26.2, label: "00:26 · Auto Session" },
          { time: 41.9, label: "00:42 · Doctor & Sync" },
        ],
      },
      agents: {
        tab: "03 · Multi-Agent Workflow",
        src: "/exomind/media/exomind-agents-en.mp4",
        poster: "/exomind/media/agents-poster-en.jpg",
        defaultDuration: 75,
        chapters: [
          { time: 0.0, label: "00:00 · Prompt & MCP" },
          { time: 15.0, label: "00:15 · Live Setup" },
          { time: 35.0, label: "00:35 · Shared Memory" },
          { time: 55.0, label: "00:55 · Handoff" },
        ],
      },
    },
    setupHeading: "Running locally in three commands",
    setupSub:
      "No cloud account or external database server. All memory stays inside .exomind/ in your repository as plain Markdown and SQLite.",
    copy: "Copy",
    copied: "Copied",
    specHeading: "Runtime Specification",
    specs: [
      { key: "Core Package", val: "v0.4.0 · Python 3.11+ · <50 MB" },
      { key: "Storage", val: "Plain Markdown + SQLite FTS5 (WAL)" },
      { key: "MCP Server", val: "Native stdio JSON-RPC · 10 tools" },
      { key: "Setup & Hooks", val: "exomind init [--non-interactive]" },
      { key: "Update & Audit", val: "update · rollback · audit · doctor --fix" },
      { key: "Optional Extras", val: "exomind[dense] · exomind[nlp] · --obsidian" },
    ],
    walkthrough: (installCmd: string) => `# 1. Install lean core package (<50 MB)
${installCmd}

# 2. Initialize .exomind/ (auto non-interactive fallback on non-TTY)
exomind init

# 3. Auto-detect installed agents and wire hooks + 10-tool MCP
exomind hooks install --auto --mcp

# 4. Run read-only truth audit and live health diagnostics
exomind audit && exomind doctor`,
  },
} as const;

const INSTALL_METHODS = [
  { key: "pip", label: "pip", cmd: "pip install exomind" },
  { key: "uv", label: "uv", cmd: "uv pip install exomind" },
  { key: "dense", label: "pip[dense]", cmd: 'pip install "exomind[dense]"' },
  {
    key: "github",
    label: "GitHub",
    cmd: "pip install git+https://github.com/cemyildizcy/exomind.git",
  },
] as const;

export function KeynoteFilmSection({ lang }: KeynoteFilmSectionProps) {
  const [activeVideo, setActiveVideo] = useState<"teaser" | "usage" | "agents">("teaser");
  const [installMethod, setInstallMethod] =
    useState<(typeof INSTALL_METHODS)[number]["key"]>("pip");
  const [copiedBlock, setCopiedBlock] = useState(false);

  const t = FILM_COPY[lang];
  const currentFilm = t.videos[activeVideo];
  const currentInstallCmd =
    INSTALL_METHODS.find((m) => m.key === installMethod)?.cmd ?? INSTALL_METHODS[0].cmd;
  const walkthroughCode = t.walkthrough(currentInstallCmd);

  const handleCopyWalkthrough = async () => {
    try {
      await navigator.clipboard.writeText(walkthroughCode);
      setCopiedBlock(true);
      setTimeout(() => setCopiedBlock(false), 1600);
    } catch {
      setCopiedBlock(false);
    }
  };

  return (
    <section
      id="film"
      aria-labelledby="exomind-film-title"
      className="scroll-mt-16 bg-[#FFFFFF] text-[#0B0D12] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-10">
        {/* Left-Aligned Editorial Header + Architectural Film Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-[620px]">
            <p
              className="text-[0.72rem] font-semibold tracking-[0.08em] text-[#2563EB] mb-3"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              {t.eyebrow}
            </p>
            <h2
              id="exomind-film-title"
              className="text-[clamp(2rem,4vw,3.1rem)] font-extrabold tracking-[-0.04em] leading-[1.06] text-[#0B0D12] text-balance"
            >
              {t.title}
            </h2>
            <p className="mt-3.5 text-[1rem] leading-[1.68] text-[#4B5563]">
              {t.subtitle}
            </p>
          </div>

          {/* Crisp Bordered Film Switcher (horizontally scrollable single-row on mobile, inline on desktop) */}
          <div
            role="tablist"
            aria-label="ExoMind video selector"
            className="flex flex-nowrap sm:inline-flex sm:flex-wrap gap-1.5 border border-[#E5E7EB] bg-[#F8F9FB] p-1 rounded-[8px] w-full sm:w-auto overflow-x-auto exomind-scroll self-start lg:self-end"
          >
            {(["teaser", "usage", "agents"] as const).map((key) => {
              const active = activeVideo === key;
              return (
                <button
                  key={key}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveVideo(key)}
                  className={`px-3 sm:px-3.5 py-2 rounded-[6px] text-[0.75rem] sm:text-[0.78rem] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0B0D12] text-[#FFFFFF]"
                      : "text-[#4B5563] hover:text-[#0B0D12] hover:bg-[#FFFFFF]"
                  }`}
                >
                  {t.videos[key].tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Authoritative 16:9 Video Stage (single home for all 3 narrated films) */}
        <div className="rounded-[10px] overflow-hidden border border-[#E5E7EB] shadow-[0_20px_60px_-24px_rgba(11,13,18,0.22)]">
          <ExoMindVideoPlayer
            key={currentFilm.src}
            src={currentFilm.src}
            poster={currentFilm.poster}
            defaultDuration={currentFilm.defaultDuration}
            chapters={currentFilm.chapters}
            playLabel={t.play}
            pauseLabel={t.pause}
            replayLabel={t.replay}
            badgeText={t.badge}
          />
        </div>

        {/* Compact Local Quickstart + Hairline Runtime Spec (replaces 8-pill soup & redundant step cards) */}
        <div className="mt-16 pt-12 border-t border-[#E5E7EB] grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h3 className="text-[1.45rem] font-extrabold tracking-[-0.03em] text-[#0B0D12]">
                  {t.setupHeading}
                </h3>
                <p className="mt-1.5 text-[0.92rem] leading-[1.65] text-[#4B5563] max-w-[54ch]">
                  {t.setupSub}
                </p>
              </div>
            </div>

            <div className="rounded-[8px] overflow-hidden border border-[#1F2430] bg-[#0B0D12]">
              <div
                className="flex flex-nowrap items-center justify-between gap-2 px-3 sm:px-4 py-2.5 bg-[#11141C] border-b border-white/[0.08]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                <div className="flex items-center gap-1 overflow-x-auto exomind-scroll min-w-0">
                  {INSTALL_METHODS.map((m) => (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setInstallMethod(m.key)}
                      className={`px-2 sm:px-2.5 py-1 rounded-[4px] text-[0.68rem] sm:text-[0.72rem] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        installMethod === m.key
                          ? "bg-[#2563EB] text-[#FFFFFF]"
                          : "text-[#9CA3AF] hover:text-[#FFFFFF]"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleCopyWalkthrough}
                  className={`inline-flex items-center gap-1.5 text-[0.68rem] sm:text-[0.72rem] px-2 sm:px-2.5 py-1 rounded-[4px] border shrink-0 transition-colors duration-150 cursor-pointer ${
                    copiedBlock
                      ? "border-[#34D399]/40 bg-[#34D399]/10 text-[#34D399]"
                      : "border-transparent text-[#D1D5DB] hover:text-[#FFFFFF] bg-white/[0.05] hover:bg-white/[0.12]"
                  }`}
                >
                  {copiedBlock ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#34D399]" />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{t.copy}</span>
                    </>
                  )}
                </button>
              </div>

              <pre
                className="m-0 p-4 sm:p-5 text-[0.75rem] sm:text-[0.8rem] leading-[1.72] text-[#E5E7EB] whitespace-pre-wrap break-words sm:whitespace-pre sm:overflow-x-auto"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                <code>{walkthroughCode}</code>
              </pre>
            </div>
          </div>

          <div className="lg:col-span-5">
            <h3
              className="text-[0.74rem] font-bold uppercase tracking-[0.08em] text-[#4B5563] mb-4"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              {t.specHeading}
            </h3>
            <dl className="divide-y divide-[#E5E7EB] border-y border-[#E5E7EB]">
              {t.specs.map((row) => (
                <div
                  key={row.key}
                  className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4"
                >
                  <dt className="text-[0.82rem] font-semibold text-[#0B0D12] shrink-0">
                    {row.key}
                  </dt>
                  <dd
                    className="m-0 text-[0.78rem] text-[#4B5563] sm:text-right"
                    style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                  >
                    {row.val}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
