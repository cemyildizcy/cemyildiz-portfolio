"use client";

import React, { useRef, useState } from "react";
import { motion } from "motion/react";
import { Check, Copy, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import type { Lang } from "./exomindData";

interface KeynoteFilmSectionProps {
  lang: Lang;
}

const FILM_COPY = {
  tr: {
    title: "İzle ve saniyeler içinde öğren.",
    subtitle:
      "Önce ExoMind'ın ne işe yaradığını kısa tanıtım filminde izle; ardından kurulum ve günlük kullanımı adım adım anlatan animasyonlu rehbere geç.",
    play: "Filmi Oynat",
    pause: "Duraklat",
    replay: "Başa Sar",
    badge: "TR Sesli · 1080p",
    videos: {
      teaser: {
        tab: "1. ExoMind Nedir? (Tanıtım Filmi)",
        src: "/exomind/media/exomind-teaser-tr.mp4",
        poster: "/exomind/media/teaser-poster-tr.jpg",
        defaultDuration: 84,
        chapters: [
          { time: 0.0, label: "00:00 · Sorun" },
          { time: 14.2, label: "00:14 · Üç Katman" },
          { time: 32.9, label: "00:33 · Şeffaf Karar" },
          { time: 49.5, label: "00:50 · Sonuçlar" },
          { time: 71.3, label: "01:11 · Başla" },
        ],
      },
      setup: {
        tab: "2. Kurulum ve Kullanım Rehberi (Animasyonlu)",
        src: "/exomind/media/exomind-setup-tr.mp4",
        poster: "/exomind/media/setup-poster-tr.jpg",
        defaultDuration: 42,
        chapters: [
          { time: 0, label: "00:00 · pip install" },
          { time: 10, label: "00:10 · exomind init" },
          { time: 21, label: "00:21 · Hatırla & Çağır" },
          { time: 32, label: "00:32 · Python API" },
        ],
      },
      agents: {
        tab: "3. Ajanlarla Kullanım",
        src: "/exomind/media/exomind-agents-tr.mp4",
        poster: "/exomind/media/agents-poster-tr.jpg",
        defaultDuration: 89,
        chapters: [
          { time: 0.0, label: "00:00 · Kopyala" },
          { time: 12.1, label: "00:12 · Canlı Kurulum" },
          { time: 34.4, label: "00:34 · Arka Plan" },
          { time: 54.1, label: "00:54 · 3 Gün Sonra" },
          { time: 75.2, label: "01:15 · Başla" },
        ],
      },
    },
    stepsHeading: "3 Adımda Kurulum ve Kullanım",
    stepsSub:
      "Karmaşık sunucu kurulumu veya bulut aboneliği yok. Kendi bilgisayarında tek komutla başla.",
    steps: [
      {
        num: "1",
        title: "Paketi Kur",
        desc: "Python 3.11+ ortamında ExoMind'ı saniyeler içinde indir.",
        code: "pip install exomind",
      },
      {
        num: "2",
        title: "Projeyi Tanıt",
        desc: "5 soruluk Türkçe/İngilizce sihirbazla projeni ve değişmez kurallarını kaydet.",
        code: "exomind init",
      },
      {
        num: "3",
        title: "Hatırla & Çağır",
        desc: "Terminalden veya Python kodundan bilgi ekle; en doğru bağlamı anında çek.",
        code: 'exomind recall "veritabanı kuralı"',
      },
    ],
  },
  en: {
    title: "Watch and get started in seconds.",
    subtitle:
      "Start with the short launch film to see what ExoMind solves, then switch to the animated step-by-step setup and daily usage guide.",
    play: "Play Film",
    pause: "Pause",
    replay: "Replay",
    badge: "EN Audio · 1080p",
    videos: {
      teaser: {
        tab: "1. What is ExoMind? (Launch Film)",
        src: "/exomind/media/exomind-teaser-en.mp4",
        poster: "/exomind/media/teaser-poster-en.jpg",
        defaultDuration: 84,
        chapters: [
          { time: 0.0, label: "00:00 · Problem" },
          { time: 14.3, label: "00:14 · Three Tiers" },
          { time: 31.9, label: "00:32 · Explainable" },
          { time: 50.2, label: "00:50 · Proof" },
          { time: 70.9, label: "01:11 · Start" },
        ],
      },
      setup: {
        tab: "2. Setup & Usage Guide (Animated)",
        src: "/exomind/media/exomind-setup-en.mp4",
        poster: "/exomind/media/setup-poster-en.jpg",
        defaultDuration: 43,
        chapters: [
          { time: 0, label: "00:00 · pip install" },
          { time: 10, label: "00:10 · exomind init" },
          { time: 22, label: "00:22 · Remember & Recall" },
          { time: 33, label: "00:33 · Python API" },
        ],
      },
      agents: {
        tab: "3. Using with AI Agents",
        src: "/exomind/media/exomind-agents-en.mp4",
        poster: "/exomind/media/agents-poster-en.jpg",
        defaultDuration: 90,
        chapters: [
          { time: 0.0, label: "00:00 · Copy & Paste" },
          { time: 12.5, label: "00:13 · Live Setup" },
          { time: 35.3, label: "00:35 · Behind the Scenes" },
          { time: 53.5, label: "00:54 · 3 Days Later" },
          { time: 75.1, label: "01:15 · Start" },
        ],
      },
    },
    stepsHeading: "Up and Running in 3 Steps",
    stepsSub:
      "No cloud lock-in or heavy infrastructure. Install locally and attach to any agent workflow.",
    steps: [
      {
        num: "1",
        title: "Install Package",
        desc: "Install ExoMind from PyPI on Python 3.11+ in seconds.",
        code: "pip install exomind",
      },
      {
        num: "2",
        title: "Initialize Workspace",
        desc: "Run the 5-step onboarding wizard to set your project goals and locked rules.",
        code: "exomind init",
      },
      {
        num: "3",
        title: "Remember & Recall",
        desc: "Store turns from CLI or Python and retrieve the sharpest context under budget.",
        code: 'exomind recall "database rule"',
      },
    ],
  },
} as const;

const INSTALL_METHODS = [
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

const STACK_PILLS = [
  "Python 3.11+",
  "Ollama",
  "HuggingFace",
  "FAISS HNSW",
  "SQLite FTS5",
  "NetworkX",
  "BAAI/bge-m3",
  "MIT License",
] as const;

function formatTime(sec: number): string {
  const total = Math.max(0, Math.floor(sec));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function KeynoteFilmSection({ lang }: KeynoteFilmSectionProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [activeVideo, setActiveVideo] = useState<"teaser" | "setup" | "agents">("teaser");
  const [installMethod, setInstallMethod] = useState<(typeof INSTALL_METHODS)[number]["key"]>("pip");
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(84);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const t = FILM_COPY[lang];
  const currentFilm = t.videos[activeVideo];

  const switchFilm = (key: "teaser" | "setup" | "agents") => {
    if (key === activeVideo) return;
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    setActiveVideo(key);
    setPlaying(false);
    setProgress(0);
    setCurrentTime(0);
    setDuration(t.videos[key].defaultDuration);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.muted = muted;
      void v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const seekTo = (sec: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min(duration, sec));
    setCurrentTime(v.currentTime);
    setProgress(duration > 0 ? (v.currentTime / duration) * 100 : 0);
  };

  const copySnippet = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 1500);
    } catch {
      setCopiedCode(null);
    }
  };

  return (
    <section
      id="film"
      aria-labelledby="exomind-film-title"
      className="bg-[#FFFFFF] text-[#0A0B0E] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
        {/* Centered Editorial Intro */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-[680px] mx-auto mb-12"
        >
          <h2
            id="exomind-film-title"
            className="text-[clamp(2.1rem,4.5vw,3.5rem)] font-extrabold tracking-[-0.04em] leading-[1.06] text-[#0A0B0E]"
          >
            {t.title}
          </h2>
          <p className="mt-4 text-[1.02rem] leading-[1.7] text-[#4B5563]">
            {t.subtitle}
          </p>
        </motion.div>

        {/* 2-Pill Video Switcher */}
        <div className="flex justify-center mb-7">
          <div
            role="tablist"
            aria-label="ExoMind video selector"
            className="inline-flex flex-wrap justify-center gap-1.5 p-1.5 rounded-full bg-[#F3F4F6] border border-[#E5E7EB]"
          >
            {(["teaser", "setup", "agents"] as const).map((key) => {
              const active = activeVideo === key;
              return (
                <button
                  key={key}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => switchFilm(key)}
                  className={`px-4 sm:px-5 py-2 rounded-full text-[0.8rem] font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0A0B0E] text-[#FFFFFF]"
                      : "text-[#4B5563] hover:text-[#0A0B0E]"
                  }`}
                >
                  {t.videos[key].tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Oversized Floating 16:9 Hardware-Bezel Video Theater */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[12px] overflow-hidden bg-[#0A0B0E] border border-[#E5E7EB] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.22)]"
        >
          <div className="relative aspect-video w-full bg-[#0A0B0E]">
            <video
              key={currentFilm.src}
              ref={videoRef}
              playsInline
              muted={muted}
              preload="metadata"
              poster={currentFilm.poster}
              src={currentFilm.src}
              onClick={togglePlay}
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                setCurrentTime(v.currentTime);
                if (v.duration && Number.isFinite(v.duration)) {
                  setDuration(v.duration);
                  setProgress((v.currentTime / v.duration) * 100);
                }
              }}
              onEnded={() => setPlaying(false)}
              className="h-full w-full object-cover cursor-pointer"
            />

            {!playing && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label={t.play}
                className="absolute inset-0 flex items-center justify-center bg-[#040507]/30 hover:bg-[#040507]/15 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-3 bg-[#FFFFFF] text-[#0A0B0E] font-bold text-[0.88rem] px-6 py-3.5 rounded-full shadow-lg">
                  <Play className="h-4 w-4 fill-current text-[#2563EB]" />
                  <span>{t.play}</span>
                  <span className="text-[0.74rem] font-medium text-[#6B7280] pl-1 border-l border-[#E5E7EB]">
                    {t.badge}
                  </span>
                </span>
              </button>
            )}
          </div>

          {/* Sleek Minimal Transport Bar */}
          <div
            className="px-5 py-3.5 bg-[#0A0B0E] border-t border-white/[0.1] space-y-2.5"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            <div
              role="slider"
              tabIndex={0}
              aria-label="Film timeline"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(currentTime)}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                seekTo(ratio * duration);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") seekTo(currentTime + 2);
                if (e.key === "ArrowLeft") seekTo(currentTime - 2);
              }}
              className="relative h-4 flex items-center cursor-pointer"
            >
              <div className="h-[3px] w-full bg-white/[0.14] rounded-full overflow-hidden">
                <div
                  style={{ width: `${progress}%` }}
                  className="h-full bg-[#3B82F6] transition-[width] duration-100"
                />
              </div>
              <div
                style={{ left: `${progress}%` }}
                className="absolute h-3 w-3 rounded-full bg-[#FFFFFF] -translate-x-1/2"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-[0.72rem] text-[#9CA3AF]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex items-center gap-1.5 bg-white/[0.1] hover:bg-white/[0.18] text-[#FFFFFF] px-3 py-1 rounded-full transition-colors cursor-pointer"
                >
                  {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  <span>{playing ? t.pause : t.play}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    seekTo(0);
                    if (videoRef.current) {
                      videoRef.current.muted = muted;
                      void videoRef.current.play();
                      setPlaying(true);
                    }
                  }}
                  aria-label={t.replay}
                  className="p-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.16] text-[#D1D5DB] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Unmute" : "Mute"}
                  className="p-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.16] text-[#D1D5DB] cursor-pointer"
                >
                  {muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                </button>
                <span className="tabular-nums text-[#9CA3AF] ml-1">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              <div className="hidden md:flex items-center gap-1.5">
                {currentFilm.chapters.map((ch) => (
                  <button
                    key={ch.label}
                    type="button"
                    onClick={() => seekTo(ch.time)}
                    className="px-2.5 py-1 rounded-full text-[0.68rem] text-[#D1D5DB] hover:bg-white/[0.12] transition-colors cursor-pointer"
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Ecosystem & Stack Compatibility Strip (NumPy / scikit-learn pattern) */}
        <div className="mt-20 pt-10 border-t border-[#E5E7EB]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
            <span className="text-[0.84rem] font-bold text-[#4B5563]">
              {lang === "tr"
                ? "Mevcut yığınınla doğrudan çalışır"
                : "Works natively with your stack"}
            </span>
            <div className="flex flex-wrap gap-2">
              {STACK_PILLS.map((pill) => (
                <span
                  key={pill}
                  className="px-3 py-1 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-[0.74rem] font-semibold text-[#374151]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-[620px]">
              <h3 className="text-[clamp(1.6rem,3vw,2.2rem)] font-extrabold tracking-[-0.035em] text-[#0A0B0E]">
                {t.stepsHeading}
              </h3>
              <p className="mt-2 text-[0.96rem] text-[#4B5563] leading-[1.65]">
                {t.stepsSub}
              </p>
            </div>

            {/* Interactive 4-pill Install Command Switcher */}
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] self-start">
              {INSTALL_METHODS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setInstallMethod(m.key)}
                  className={`px-3 py-1 rounded-full text-[0.74rem] font-bold transition-colors cursor-pointer ${
                    installMethod === m.key
                      ? "bg-[#0A0B0E] text-[#FFFFFF]"
                      : "text-[#4B5563] hover:text-[#0A0B0E]"
                  }`}
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.steps.map((step, idx) => {
              const activeCode =
                idx === 0
                  ? (INSTALL_METHODS.find((m) => m.key === installMethod)?.cmd ?? step.code)
                  : step.code;
              const isCopied = copiedCode === activeCode;
              return (
                <motion.div
                  key={step.num}
                  whileHover={{ y: -3 }}
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  className="border border-[#E5E7EB] hover:border-[#D1D5DB] bg-[#F9FAFB] rounded-[10px] p-6 flex flex-col justify-between gap-5 transition-colors"
                >
                  <div className="space-y-2.5">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0A0B0E] text-[#FFFFFF] text-[0.78rem] font-bold">
                      {step.num}
                    </span>
                    <h4 className="text-[1.1rem] font-bold tracking-[-0.02em] text-[#0A0B0E]">
                      {step.title}
                    </h4>
                    <p className="text-[0.88rem] leading-[1.6] text-[#4B5563]">
                      {step.desc}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => copySnippet(activeCode)}
                    className="w-full flex items-center justify-between gap-2 bg-[#0A0B0E] hover:bg-[#111827] text-[#F9FAFB] px-3.5 py-2.5 rounded-[6px] text-[0.76rem] transition-colors cursor-pointer text-left"
                    style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                  >
                    <span className="truncate">
                      <span className="text-[#6B7280] mr-1.5">$</span>
                      {activeCode}
                    </span>
                    {isCopied ? (
                      <Check className="h-3.5 w-3.5 text-[#34D399] shrink-0" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-[#9CA3AF] shrink-0" />
                    )}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
