"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { motion } from "motion/react";
import { FastForward, Lock, RotateCcw } from "lucide-react";
import type { Lang } from "./exomindData";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface VideoBentoSectionProps {
  lang: Lang;
}

const BENTO_COPY = {
  tr: {
    heading: "İnsan hafızası gibi çalışan dört ilke.",
    sub: "Tüm geçmişi körü körüne yapay zekâya yığmak yerine, neyin kalacağına ve neyin gideceğine akıllıca karar verir.",
    tileA: {
      tag: "Doğal Unutma & Pekiştirme",
      title: "Gereksiz sohbeti zamanla unutur.",
      desc: "Bir kez geçen küçük detaylar günler içinde yumuşakça geri plana çekilir. Sık başvurduğun önemli bilgiler ise her tekrarda daha da sağlamlaşır.",
    },
    tileB: {
      tag: "Sabit Kural Kilidi",
      title: "Koyduğun kurallar asla silinmez.",
      desc: "Kritik tercihlerini ve kısıtlarını ayrı bir koruma şeridine kilitler. Aradan aylar geçse de yapay zekâ kurallarını unutmaz.",
      btnForward: "30 gün ileri sar",
      btnReset: "Bugüne dön",
      ruleText: "Üretimde daima PostgreSQL kullan.",
      chatText: "Dünkü geçici log denemesi notu...",
      locked: "KİLİTLİ · %100",
      faded: "Zamanla silindi",
      fresh: "Taze · %92",
    },
    tileC: {
      tag: "Şeffaf Puanlama",
      title: "Neden o bilgiyi seçtiğini gösterir.",
      desc: "Kara kutu gibi davranmaz. Bir anının neden öne çıkarıldığını üç anlaşılır pay halinde raporlar.",
      bars: [
        { label: "Anlam Uyumu", pct: 57.9, color: "#2563EB" },
        { label: "Bağlantı Ağı", pct: 25.9, color: "#D4A359" },
        { label: "Zaman Tazeliği", pct: 16.2, color: "#059669" },
      ],
    },
    tileD: {
      tag: "İlişkisel Bağlantı Ağı",
      title: "Haftalar önceki bilgileri birbirine bağlar.",
      desc: "Yalnızca benzer kelimeleri değil, aynı proje veya kavram etrafındaki ilişkili konuşmaları da bulup getirir. Standart vektör aramasına göre +18.8 puan daha isabetlidir.",
    },
  },
  en: {
    heading: "Four principles inspired by human memory.",
    sub: "Instead of dumping every past message into the prompt, ExoMind decides what fades, what strengthens, and what stays locked forever.",
    tileA: {
      tag: "Natural Forgetting & Reinforcement",
      title: "Noise fades cleanly over time.",
      desc: "One-off small talk recedes gracefully over days, while frequently reused knowledge grows stronger every time you rely on it.",
    },
    tileB: {
      tag: "Pinned Rule Protection",
      title: "Your rules are never forgotten.",
      desc: "Critical constraints live in a protected lane that never decays, no matter how long the conversation runs.",
      btnForward: "Fast-forward 30 days",
      btnReset: "Back to today",
      ruleText: "Always use PostgreSQL in production.",
      chatText: "Temporary debug log note from yesterday...",
      locked: "LOCKED · 100%",
      faded: "Faded out",
      fresh: "Fresh · 92%",
    },
    tileC: {
      tag: "Transparent Decisions",
      title: "See why every memory was chosen.",
      desc: "No black-box retrieval. Every recalled memory shows a clear breakdown of what drove its selection.",
      bars: [
        { label: "Meaning Match", pct: 57.9, color: "#2563EB" },
        { label: "Concept Links", pct: 25.9, color: "#D4A359" },
        { label: "Time Freshness", pct: 16.2, color: "#059669" },
      ],
    },
    tileD: {
      tag: "Relational Concept Links",
      title: "Connects related context across weeks.",
      desc: "Finds linked facts across separate sessions—not just keyword matches—delivering +18.8 points higher recall precision than standard vector RAG.",
    },
  },
} as const;

export function VideoBentoSection({ lang }: VideoBentoSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [fastForwarded, setFastForwarded] = useState(false);
  const t = BENTO_COPY[lang];

  useGSAP(
    () => {
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) return;

      gsap.from(".bento-tile", {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="architecture"
      ref={sectionRef}
      aria-labelledby="exomind-bento-title"
      className="bg-[#F5F5F7] text-[#0A0B0E] py-24 lg:py-32 border-t border-[#E5E7EB]"
    >
      <div className="mx-auto max-w-[1200px] px-6 sm:px-10">
        <div className="max-w-[680px] mb-12">
          <h2
            id="exomind-bento-title"
            className="text-[clamp(2rem,4.2vw,3.2rem)] font-extrabold tracking-[-0.04em] leading-[1.06] text-[#0A0B0E]"
          >
            {t.heading}
          </h2>
          <p className="mt-4 text-[1.02rem] leading-[1.68] text-[#4B5563]">
            {t.sub}
          </p>
        </div>

        {/* Asymmetric 2-Row Video-Backed Architectural Bento */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* TILE A: Wide 7-col Dark Cinema Video (decay-loop.mp4) */}
          <motion.article
            whileHover={{ y: -4 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="bento-tile lg:col-span-7 relative min-h-[380px] rounded-[12px] overflow-hidden bg-[#0B0C10] text-[#FFFFFF] flex flex-col justify-end p-7 sm:p-9 border border-black/10 hover:border-white/25 transition-colors"
          >
            <video
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              poster="/exomind/media/decay-poster.jpg"
              src="/exomind/media/decay-loop.mp4"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-90"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(11,12,16,0.12) 0%, rgba(11,12,16,0.45) 48%, rgba(11,12,16,0.92) 100%)",
              }}
            />
            <div className="relative z-10 max-w-[46ch] space-y-2.5">
              <div className="text-[0.76rem] font-semibold text-[#60A5FA]">
                {t.tileA.tag}
              </div>
              <h3 className="text-[1.6rem] sm:text-[1.85rem] font-extrabold tracking-[-0.03em] leading-[1.12]">
                {t.tileA.title}
              </h3>
              <p className="text-[0.92rem] leading-[1.65] text-[#D1D5DB]">
                {t.tileA.desc}
              </p>
            </div>
          </motion.article>

          {/* TILE B: 5-col Pure White Interactive Rule Lock Demo */}
          <motion.article
            whileHover={{ y: -4 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="bento-tile lg:col-span-5 rounded-[12px] bg-[#FFFFFF] border border-[#E5E7EB] hover:border-[#D1D5DB] p-7 sm:p-8 flex flex-col justify-between gap-6 transition-colors"
          >
            <div className="space-y-2.5">
              <div className="text-[0.76rem] font-semibold text-[#B45309]">
                {t.tileB.tag}
              </div>
              <h3 className="text-[1.55rem] font-extrabold tracking-[-0.03em] leading-[1.15] text-[#0A0B0E]">
                {t.tileB.title}
              </h3>
              <p className="text-[0.9rem] leading-[1.65] text-[#4B5563]">
                {t.tileB.desc}
              </p>
            </div>

            {/* Mini interactive 30-day fast-forward demo */}
            <div className="space-y-3">
              <div className="border border-[#B45309]/35 bg-[#FFFBEB] rounded-[8px] p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Lock className="h-4 w-4 text-[#B45309] shrink-0" />
                  <span className="text-[0.84rem] font-semibold text-[#0A0B0E] truncate">
                    {t.tileB.ruleText}
                  </span>
                </div>
                <span className="text-[0.72rem] font-bold text-[#B45309] shrink-0">
                  {t.tileB.locked}
                </span>
              </div>

              <motion.div
                animate={{
                  opacity: fastForwarded ? 0.3 : 1,
                  scale: fastForwarded ? 0.98 : 1,
                }}
                transition={{ duration: 0.35 }}
                className="border border-[#E5E7EB] bg-[#F9FAFB] rounded-[8px] p-3.5 flex items-center justify-between gap-3"
              >
                <span className="text-[0.84rem] text-[#4B5563] truncate">
                  {t.tileB.chatText}
                </span>
                <span className="text-[0.72rem] font-medium text-[#6B7280] shrink-0">
                  {fastForwarded ? t.tileB.faded : t.tileB.fresh}
                </span>
              </motion.div>

              <button
                type="button"
                onClick={() => setFastForwarded((v) => !v)}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#0A0B0E] hover:bg-[#1F2937] text-[#FFFFFF] text-[0.82rem] font-semibold py-2.5 px-4 rounded-[8px] transition-colors cursor-pointer"
              >
                {fastForwarded ? (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{t.tileB.btnReset}</span>
                  </>
                ) : (
                  <>
                    <FastForward className="h-3.5 w-3.5" />
                    <span>{t.tileB.btnForward}</span>
                  </>
                )}
              </button>
            </div>
          </motion.article>

          {/* TILE C: 5-col Pure White Transparent Attribution Bars */}
          <motion.article
            whileHover={{ y: -4 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="bento-tile lg:col-span-5 rounded-[12px] bg-[#FFFFFF] border border-[#E5E7EB] hover:border-[#D1D5DB] p-7 sm:p-8 flex flex-col justify-between gap-6 transition-colors"
          >
            <div className="space-y-2.5">
              <div className="text-[0.76rem] font-semibold text-[#2563EB]">
                {t.tileC.tag}
              </div>
              <h3 className="text-[1.55rem] font-extrabold tracking-[-0.03em] leading-[1.15] text-[#0A0B0E]">
                {t.tileC.title}
              </h3>
              <p className="text-[0.9rem] leading-[1.65] text-[#4B5563]">
                {t.tileC.desc}
              </p>
            </div>

            <div className="space-y-4">
              {t.tileC.bars.map((bar) => (
                <div key={bar.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[0.82rem] font-semibold text-[#0A0B0E]">
                    <span>{bar.label}</span>
                    <span className="tabular-nums text-[#4B5563]">%{bar.pct}</span>
                  </div>
                  <div className="h-2.5 w-full bg-[#F3F4F6] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${bar.pct}%` }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      style={{ backgroundColor: bar.color }}
                      className="h-full rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.article>

          {/* TILE D: Wide 7-col Dark Cinema Video (graph-ppr-loop.mp4) */}
          <motion.article
            whileHover={{ y: -4 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="bento-tile lg:col-span-7 relative min-h-[380px] rounded-[12px] overflow-hidden bg-[#0B0C10] text-[#FFFFFF] flex flex-col justify-end p-7 sm:p-9 border border-black/10 hover:border-white/25 transition-colors"
          >
            <video
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              poster="/exomind/media/graph-ppr-poster.jpg"
              src="/exomind/media/graph-ppr-loop.mp4"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-90"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(11,12,16,0.12) 0%, rgba(11,12,16,0.45) 48%, rgba(11,12,16,0.92) 100%)",
              }}
            />
            <div className="relative z-10 max-w-[48ch] space-y-2.5">
              <div className="text-[0.76rem] font-semibold text-[#D4A359]">
                {t.tileD.tag}
              </div>
              <h3 className="text-[1.6rem] sm:text-[1.85rem] font-extrabold tracking-[-0.03em] leading-[1.12]">
                {t.tileD.title}
              </h3>
              <p className="text-[0.92rem] leading-[1.65] text-[#D1D5DB]">
                {t.tileD.desc}
              </p>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
