"use client";

import React, { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, Check, Copy, ExternalLink, Play, Terminal } from "lucide-react";
import type { Lang } from "./exomindData";

interface KeynoteHeroProps {
  lang: Lang;
}

const HERO_COPY = {
  tr: {
    badge: "Açık Kaynak Yapay Zekâ Bellek Motoru",
    title: "Unutmayı bilen yapay zekâ belleği.",
    subtitle:
      "Yapay zekâ sohbeti kapatınca her şeyi unutur ya da tüm geçmişi okuyup kafası karışır. ExoMind gereksiz sohbeti zamanla unutur, sık kullandığın bilgileri sağlamlaştırır ve koyduğun kuralları asla çiğnetmez.",
    copyDone: "Kopyalandı",
    copyCmd: "Kopyala",
    watchFilm: "Tanıtım Filmini İzle",
    scrollHint: "Keşfetmek için kaydır",
  },
  en: {
    badge: "Open-Source AI Memory Engine",
    title: "AI memory that knows what to forget.",
    subtitle:
      "AI agents either forget everything between sessions or drown in raw chat history. ExoMind lets noise fade naturally, strengthens knowledge you reuse, and locks your rules so they are never broken.",
    copyDone: "Copied",
    copyCmd: "Copy",
    watchFilm: "Watch Launch Film",
    scrollHint: "Scroll to explore",
  },
} as const;

export function KeynoteHero({ lang }: KeynoteHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);
  const t = HERO_COPY[lang];

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const contentScale = useTransform(scrollYProgress, [0, 1], [1, 0.93]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("pip install exomind");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="exomind-hero-title"
      className="relative min-h-[100svh] w-full flex flex-col items-center justify-center overflow-hidden bg-[#040507] text-[#F9FAFB] px-6 sm:px-10 pt-24 pb-14"
    >
      {/* Full-bleed edge-to-edge 3D cinema loop with scroll parallax */}
      <motion.div
        style={{ scale: videoScale }}
        className="absolute inset-0 z-0 overflow-hidden bg-[#040507]"
      >
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster="/exomind/media/hero-poster.jpg"
          src="/exomind/media/hero-loop.mp4"
          className="h-full w-full object-cover object-center opacity-85"
          aria-hidden="true"
        />
        {/* Clean linear center readability scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(4,5,7,0.68) 0%, rgba(4,5,7,0.58) 50%, rgba(4,5,7,0.88) 100%)",
          }}
        />
      </motion.div>

      {/* Centered Monumental Keynote Composition */}
      <motion.div
        style={{ scale: contentScale, opacity: contentOpacity }}
        className="relative z-10 mx-auto max-w-[880px] text-center flex flex-col items-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2 border border-white/[0.14] bg-[#0B0C10]/85 px-3.5 py-1.5 rounded-full text-[0.76rem] font-medium text-[#D1D5DB] mb-7"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
          <span>{t.badge}</span>
        </motion.div>

        <motion.h1
          id="exomind-hero-title"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="text-[clamp(2.75rem,6.8vw,5.65rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-[#FFFFFF]"
        >
          {t.title}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 text-[1.04rem] sm:text-[1.16rem] leading-[1.68] text-[#D1D5DB] max-w-[60ch] font-normal"
        >
          {t.subtitle}
        </motion.p>

        {/* Centered Command Pill + Primary White Pill CTA */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full"
        >
          <a
            href="#film"
            className="inline-flex items-center justify-center gap-2.5 bg-[#FFFFFF] hover:bg-[#F3F4F6] text-[#0A0B0E] font-bold text-[0.92rem] px-6 py-3.5 rounded-full transition-colors min-w-[210px]"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>{t.watchFilm}</span>
          </a>

          <div
            className="inline-flex items-center justify-between gap-3 border border-white/[0.16] bg-[#0B0C10]/90 px-4 py-2.5 rounded-full min-w-[265px]"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            <div className="flex items-center gap-2 text-[0.84rem] text-[#F9FAFB]">
              <Terminal className="h-3.5 w-3.5 text-[#60A5FA] shrink-0" />
              <span className="text-[#6B7280] select-none">$</span>
              <code>pip install exomind</code>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy pip install exomind"
              className="inline-flex items-center gap-1 bg-white/[0.1] hover:bg-white/[0.18] text-[#F9FAFB] text-[0.72rem] px-2.5 py-1 rounded-full transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-[#34D399]" />
                  <span className="text-[#34D399]">{t.copyDone}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>{t.copyCmd}</span>
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Quiet Ghost Links */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="mt-6 flex items-center gap-6 text-[0.84rem] font-medium text-[#9CA3AF]"
        >
          <a
            href="https://github.com/cemyildizcy/exomind"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-[#FFFFFF] transition-colors"
          >
            <span>GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <span className="text-white/[0.2]">·</span>
          <a
            href="https://pypi.org/project/exomind/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-[#FFFFFF] transition-colors"
          >
            <span>PyPI</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <span className="text-white/[0.2]">·</span>
          <a
            href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-[#FFFFFF] transition-colors"
          >
            <span>PDF</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </motion.div>
      </motion.div>

      {/* Subtle Scroll Cue */}
      <a
        href="#film"
        aria-label={t.scrollHint}
        className="relative z-10 mt-14 inline-flex items-center gap-2 text-[0.76rem] font-medium text-[#9CA3AF] hover:text-[#FFFFFF] transition-colors"
      >
        <span>{t.scrollHint}</span>
        <ArrowDown className="h-3.5 w-3.5" />
      </a>
    </section>
  );
}
