"use client";

import React, { useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import type { Lang } from "./exomindData";

interface ProductFilmTheaterProps {
  lang: Lang;
}

const FILM_COPY = {
  tr: {
    index: "02 / 05 · ÜRÜN TANITIM FİLMİ",
    title: "28 saniyede",
    titleItalic: "ExoMind.",
    subtitle:
      "Durumsuz LLM unutkanlığından üç katmanlı bilişsel belleğe, doğrulanmış +0.1876 MRR sıçramasına ve tek komutluk `exomind init` kurulumuna.",
    play: "Oynat",
    pause: "Duraklat",
    replay: "Başa Sar",
    mute: "Sesi Kapat",
    unmute: "Sesi Aç",
    chapters: [
      { time: 0, label: "00:00 · Sorun" },
      { time: 4.5, label: "00:05 · 3 Katman" },
      { time: 12.4, label: "00:12 · Kanıt" },
      { time: 22.1, label: "00:22 · CLI" },
    ],
  },
  en: {
    index: "02 / 05 · PRODUCT LAUNCH FILM",
    title: "ExoMind in",
    titleItalic: "28 seconds.",
    subtitle:
      "From stateless LLM amnesia to three-tier cognitive memory, verified +0.1876 MRR lift, and single-command `exomind init` onboarding.",
    play: "Play",
    pause: "Pause",
    replay: "Replay",
    mute: "Mute",
    unmute: "Unmute",
    chapters: [
      { time: 0, label: "00:00 · Problem" },
      { time: 4.5, label: "00:05 · 3 Tiers" },
      { time: 12.4, label: "00:12 · Proof" },
      { time: 22.1, label: "00:22 · CLI" },
    ],
  },
} as const;

export function ProductFilmTheater({ lang }: ProductFilmTheaterProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(28);

  const t = FILM_COPY[lang];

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

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seekTo(ratio * duration);
  };

  return (
    <section
      id="film-theater"
      aria-labelledby="exomind-film-title"
      className="border-b border-white/[0.09] bg-[#050608] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3">
            <div
              className="text-[0.7rem] tracking-[0.14em] uppercase text-[#93C5FD]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              {t.index}
            </div>
            <h2
              id="exomind-film-title"
              className="text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[1.02] tracking-[-0.025em] text-[#F3F4F6] font-normal"
              style={{ fontFamily: "var(--font-exomind-serif), Georgia, serif" }}
            >
              {t.title} <em className="italic text-[#D4A359]">{t.titleItalic}</em>
            </h2>
          </div>
          <p className="text-[0.94rem] text-[#9CA3AF] max-w-[48ch] leading-[1.68]">
            {t.subtitle}
          </p>
        </div>

        {/* Full-width 16:9 Cinema Letterbox Frame */}
        <div className="border border-white/[0.1] bg-[#0C0E13] rounded-[2px] overflow-hidden">
          <div className="relative aspect-video w-full bg-[#050608] group">
            <video
              ref={videoRef}
              playsInline
              muted={muted}
              preload="metadata"
              poster="/exomind/media/teaser-poster.jpg"
              src="/exomind/media/exomind-teaser.mp4"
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

            {/* Minimalist Center Play Trigger when paused */}
            {!playing && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label={t.play}
                className="absolute inset-0 flex items-center justify-center bg-[#050608]/35 transition-colors hover:bg-[#050608]/20 cursor-pointer"
              >
                <span className="inline-flex items-center gap-3 border border-white/[0.22] bg-[#050608]/90 px-5 py-3 rounded-[2px] text-[#F3F4F6]">
                  <Play className="h-4 w-4 fill-current text-[#D4A359]" />
                  <span
                    className="text-[0.76rem] uppercase tracking-[0.12em]"
                    style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                  >
                    {t.play} · {lang === "tr" ? "TR Sesli · 1080p" : "TR Audio · 1080p"}
                  </span>
                </span>
              </button>
            )}
          </div>

          {/* Custom Tactile Cinema Transport Bar */}
          <div
            className="border-t border-white/[0.09] px-4 sm:px-5 py-3 bg-[#0C0E13] space-y-2.5"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            {/* Interactive hairline scrub track */}
            <div
              role="slider"
              tabIndex={0}
              aria-label="Film timeline"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(currentTime)}
              onClick={handleTrackClick}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") seekTo(currentTime + 2);
                if (e.key === "ArrowLeft") seekTo(currentTime - 2);
              }}
              className="relative h-4 flex items-center cursor-pointer group"
            >
              <div className="h-[2px] w-full bg-white/[0.14] overflow-hidden">
                <div
                  style={{ width: `${progress}%` }}
                  className="h-full bg-[#D4A359] transition-[width] duration-100"
                />
              </div>
              <div
                style={{ left: `${progress}%` }}
                className="absolute h-2.5 w-1 bg-[#F3F4F6] -translate-x-1/2"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-[0.72rem] text-[#9CA3AF]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex items-center gap-1.5 border border-white/[0.12] hover:border-[#93C5FD] px-2.5 py-1 rounded-[2px] text-[#F3F4F6] transition-colors cursor-pointer"
                >
                  {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  <span>{playing ? t.pause : t.play}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    seekTo(0);
                    if (videoRef.current) {
                      void videoRef.current.play();
                      setPlaying(true);
                    }
                  }}
                  aria-label={t.replay}
                  className="inline-flex items-center gap-1 border border-white/[0.12] hover:border-[#93C5FD] px-2 py-1 rounded-[2px] text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? t.unmute : t.mute}
                  className="inline-flex items-center gap-1 border border-white/[0.12] hover:border-[#93C5FD] px-2 py-1 rounded-[2px] text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors cursor-pointer"
                >
                  {muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                </button>
                <span className="tabular-nums text-[#6B7280] ml-1">
                  00:{String(Math.floor(currentTime)).padStart(2, "0")} / 00:
                  {String(Math.round(duration)).padStart(2, "0")}
                </span>
              </div>

              <div className="hidden md:flex items-center gap-2">
                {t.chapters.map((ch) => (
                  <button
                    key={ch.label}
                    type="button"
                    onClick={() => seekTo(ch.time)}
                    className="px-2 py-1 text-[0.68rem] text-[#9CA3AF] hover:text-[#F3F4F6] border border-transparent hover:border-white/[0.1] rounded-[2px] transition-colors cursor-pointer"
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
