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
    eyebrow: "TEK FİLMDE EXOMIND",
    title: "Tanıtım, kurulum ve canlı ajan akışı.",
    subtitle:
      "Yerel Markdown + SQLite mimarisinden 3 eksenli puanlama motoruna, sıfır terminal kurulumundan ölçülen sonuçlara kadar tüm ExoMind akışını tek filmde izle.",
    play: "Filmi Oynat",
    pause: "Duraklat",
    replay: "Tekrar İzle",
    badge: "TR Sesli · 1080p",
    film: {
      src: "/exomind/media/exomind-teaser-tr.mp4?v=8",
      poster: "/exomind/media/teaser-poster-tr.jpg?v=8",
      captionSrc: "/exomind/media/exomind-teaser-tr.vtt?v=8",
      captionLang: "tr",
      captionLabel: "Türkçe",
      defaultDuration: 124.77,
      chapters: [
        { time: 0, label: "00:00 · Giriş & Vizyon" },
        { time: 14.2, label: "00:14 · Yerel Depolama" },
        { time: 30.53, label: "00:30 · Kural & MCDM" },
        { time: 46.63, label: "00:46 · Kurulum" },
        { time: 61.1, label: "01:01 · Ertesi Gün" },
        { time: 76.67, label: "01:16 · Kayıt & Bakım" },
        { time: 89.9, label: "01:29 · Ölçülen Sonuçlar" },
        { time: 108.33, label: "01:48 · Kapanış" },
      ],
    },
    setupHeading: "Üç komutta yerel kurulum",
    setupSub:
      "Bulut hesabı veya harici veritabanı sunucusu yok. Tüm ikinci beyin çalışma alanındaki .exomind/ dizininde düz Markdown ve SQLite olarak tutulur.",
    copy: "Kopyala",
    copied: "Kopyalandı",
    specHeading: "Çalışma Ortamı Özellikleri",
    specs: [
      { key: "Çekirdek Paket", val: "v0.6.5 · Python 3.11+ · <50 MB" },
      { key: "Depolama", val: "Düz Markdown + SQLite FTS5 (WAL)" },
      { key: "MCP Sunucusu", val: "12 araç · stdio + Remote HTTP / OAuth 2.1" },
      { key: "Mobil Köprü", val: "serve · export · ingest · prompt (OpenAPI 3.1)" },
      { key: "Yaşam Döngüsü", val: "6 kanca · audit · doctor --fix · rollback" },
      { key: "Doğrulama", val: "176/176 test · exomind[dense] · --obsidian" },
    ],
    walkthrough: (installCmd: string) => `# 1. Çekirdek paketi kur (<50 MB)
${installCmd}

# 2. .exomind/ çalışma alanını başlat ve varsa CLAUDE.md / .cursorrules kurallarını içe aktar
exomind init
exomind import

# 3. Kurulu ajanları algıla, kancaları ve 12 araçlı MCP'yi bağla
exomind hooks install --auto --mcp

# 4. Salt-okunur doğruluk denetimi ve canlı sağlık kontrolü çalıştır
exomind audit
exomind doctor`,
  },
  en: {
    eyebrow: "EXOMIND IN ONE FILM",
    title: "Overview, live setup, and memory engine.",
    subtitle:
      "Watch the complete ExoMind workflow in one film: local Markdown + SQLite architecture, three-axis scoring, zero-terminal agent setup, next-day recall, and verified benchmarks.",
    play: "Play Film",
    pause: "Pause",
    replay: "Watch Again",
    badge: "EN Audio · 1080p",
    film: {
      src: "/exomind/media/exomind-teaser-en.mp4?v=8",
      poster: "/exomind/media/teaser-poster-en.jpg?v=8",
      captionSrc: "/exomind/media/exomind-teaser-en.vtt?v=8",
      captionLang: "en",
      captionLabel: "English",
      defaultDuration: 139.77,
      chapters: [
        { time: 0, label: "00:00 · Overview & Vision" },
        { time: 15.07, label: "00:15 · Local Storage" },
        { time: 32.2, label: "00:32 · Rules & MCDM" },
        { time: 53.37, label: "00:53 · Setup" },
        { time: 68.77, label: "01:08 · Next-Day Recall" },
        { time: 85.5, label: "01:25 · Save & Maintain" },
        { time: 100.77, label: "01:40 · Benchmarks" },
        { time: 121.93, label: "02:01 · Get Started" },
      ],
    },
    setupHeading: "Running locally in three commands",
    setupSub:
      "No cloud account or external database server. Your entire second brain stays inside .exomind/ in your workspace as plain Markdown and SQLite.",
    copy: "Copy",
    copied: "Copied",
    specHeading: "Runtime Specification",
    specs: [
      { key: "Core Package", val: "v0.6.5 · Python 3.11+ · <50 MB" },
      { key: "Storage", val: "Plain Markdown + SQLite FTS5 (WAL)" },
      { key: "MCP Server", val: "12 tools · stdio + Remote HTTP / OAuth 2.1" },
      { key: "Mobile Bridge", val: "serve · export · ingest · prompt (OpenAPI 3.1)" },
      { key: "Lifecycle & Audit", val: "6 hooks · audit · doctor --fix · rollback" },
      { key: "Verified", val: "176/176 tests · exomind[dense] · --obsidian" },
    ],
    walkthrough: (installCmd: string) => `# 1. Install lean core package (<50 MB)
${installCmd}

# 2. Initialize .exomind/ and auto-import existing CLAUDE.md / .cursorrules rules
exomind init
exomind import

# 3. Auto-detect installed agents and wire hooks + 12-tool MCP
exomind hooks install --auto --mcp

# 4. Run read-only truth audit and live health diagnostics
exomind audit
exomind doctor`,
  },
} as const;

const INSTALL_METHODS = [
  { key: "pip", label: "pip", cmd: "pip install exomind" },
  { key: "uv", label: "uv tool", cmd: "uv tool install exomind" },
  { key: "dense", label: "pip[dense]", cmd: 'pip install "exomind[dense]"' },
  {
    key: "github",
    label: "GitHub",
    cmd: "pip install git+https://github.com/cemyildizcy/exomind.git",
  },
] as const;

export function KeynoteFilmSection({ lang }: KeynoteFilmSectionProps) {
  const [installMethod, setInstallMethod] =
    useState<(typeof INSTALL_METHODS)[number]["key"]>("pip");
  const [copiedBlock, setCopiedBlock] = useState(false);

  const t = FILM_COPY[lang];
  const currentFilm = t.film;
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
      className="scroll-mt-16 bg-[#FFFFFF] text-[#0B0D12] py-14 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-10">
        {/* Left-Aligned Editorial Header (Single Focused Flagship Film — zero tab clutter) */}
        <div className="max-w-[680px] mb-6 sm:mb-8">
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

        {/* Authoritative Single 16:9 Flagship Video Stage */}
        <div className="rounded-[10px] overflow-hidden border border-[#E5E7EB] shadow-[0_20px_60px_-24px_rgba(11,13,18,0.22)]">
          <ExoMindVideoPlayer
            key={currentFilm.src}
            src={currentFilm.src}
            poster={currentFilm.poster}
            captionSrc={currentFilm.captionSrc}
            captionLang={currentFilm.captionLang}
            captionLabel={currentFilm.captionLabel}
            defaultDuration={currentFilm.defaultDuration}
            chapters={currentFilm.chapters}
            playLabel={t.play}
            pauseLabel={t.pause}
            replayLabel={t.replay}
            badgeText={t.badge}
          />
        </div>

        {/* Compact Local Quickstart + Hairline Runtime Spec (replaces 8-pill soup & redundant step cards) */}
        <div className="mt-10 sm:mt-16 pt-8 sm:pt-12 border-t border-[#E5E7EB] grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-start">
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
