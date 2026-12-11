"use client";

import React, { useEffect, useState } from "react";
import { MotionConfig, motion, useScroll, useSpring } from "motion/react";
import { ExternalLink, FileText } from "lucide-react";
import { ExoMindMark } from "./ExoMindMark";
import { CinemaVideoHero } from "./CinemaVideoHero";
import { PinnedArchitectureScroll } from "./PinnedArchitectureScroll";
import { ProductFilmTheater } from "./ProductFilmTheater";
import { InteractiveMcdmLab } from "./InteractiveMcdmLab";
import { LiveCliSandbox } from "./LiveCliSandbox";
import { BenchmarkLedger } from "./BenchmarkLedger";
import type { Lang } from "./exomindData";

export function ExoMindSite() {
  const [lang, setLang] = useState<Lang>("tr");
  const [scrolled, setScrolled] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems =
    lang === "tr"
      ? [
          { href: "#architecture", label: "Mimari" },
          { href: "#mcdm-lab", label: "Enstrüman" },
          { href: "#benchmarks", label: "Deneyler" },
        ]
      : [
          { href: "#architecture", label: "Architecture" },
          { href: "#mcdm-lab", label: "Instrument" },
          { href: "#benchmarks", label: "Benchmarks" },
        ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#050608] text-[#F3F4F6] selection:bg-[#93C5FD]/20 selection:text-[#F3F4F6]">
        {/* Top 2px Optical Ice Reading Progress Rail */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX, transformOrigin: "0%" }}
          className="fixed top-0 left-0 right-0 h-[2px] bg-[#93C5FD] z-50"
        />

        {/* Minimal 48px Floating Top Rail (borderless until scrolled, solid dark canvas) */}
        <header
          className={`fixed top-0 inset-x-0 z-40 h-12 transition-colors duration-300 ${
            scrolled
              ? "bg-[#050608]/95 border-b border-white/[0.09]"
              : "bg-transparent border-b border-transparent"
          }`}
        >
          <div className="mx-auto max-w-[1280px] h-full px-6 sm:px-10 flex items-center justify-between gap-4">
            <a href="#top" aria-label="ExoMind Home">
              <ExoMindMark size={24} />
            </a>

            <div className="flex items-center gap-6">
              <nav
                aria-label="ExoMind sections"
                className="hidden md:flex items-center gap-6"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {navItems.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="text-[0.72rem] uppercase tracking-[0.08em] text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors"
                  >
                    {item.label}
                  </a>
                ))}
                <a
                  href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[0.72rem] uppercase tracking-[0.08em] text-[#D4A359] hover:text-[#F3F4F6] transition-colors"
                >
                  <FileText className="h-3 w-3" />
                  <span>PDF</span>
                </a>
              </nav>

              {/* Micro TR / EN Toggle */}
              <div
                role="group"
                aria-label="Language switch"
                className="inline-flex items-center border border-white/[0.12] bg-[#0C0E13] rounded-[2px] p-0.5"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {(["tr", "en"] as const).map((code) => {
                  const active = lang === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLang(code)}
                      className={`text-[0.66rem] uppercase px-2 py-0.5 rounded-[1px] transition-colors cursor-pointer ${
                        active
                          ? "bg-[#F3F4F6] text-[#050608] font-semibold"
                          : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                      }`}
                    >
                      {code}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </header>

        {/* 6-Act Cinema Flow */}
        <main id="top">
          <CinemaVideoHero lang={lang} />
          <PinnedArchitectureScroll lang={lang} />
          <ProductFilmTheater lang={lang} />
          <InteractiveMcdmLab lang={lang} />
          <LiveCliSandbox lang={lang} />
          <BenchmarkLedger lang={lang} />
        </main>

        {/* Quiet Academic Colophon Footer */}
        <footer className="bg-[#050608] py-14">
          <div className="mx-auto max-w-[1280px] px-6 sm:px-10 flex flex-col md:flex-row md:items-start justify-between gap-8">
            <div className="space-y-3 max-w-[58ch]">
              <ExoMindMark size={22} />
              <p className="text-[0.82rem] text-[#9CA3AF] leading-[1.68]">
                {lang === "tr"
                  ? "ExoMind (CogMem-MCDM), Eskişehir Osmangazi Üniversitesi Matematik ve Bilgisayar Bilimleri Bölümü bünyesinde yürütülen TÜBİTAK 2209-A araştırma projesinin açık kaynaklı (MIT) bellek mimarisidir."
                  : "ExoMind (CogMem-MCDM) is an open-source (MIT) cognitive memory architecture developed under a TÜBİTAK 2209-A research grant at Eskişehir Osmangazi University."}
              </p>
              <p
                className="text-[0.68rem] text-[#6B7280]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                C. Yıldız (2026) · CogMem-MCDM · MIT License · Python 3.11+
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-6 text-[0.74rem] text-[#9CA3AF]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <a
                href="https://github.com/cemyildizcy/exomind"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#F3F4F6] transition-colors"
              >
                <span>GitHub</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="https://pypi.org/project/exomind/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#F3F4F6] transition-colors"
              >
                <span>PyPI</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#D4A359] transition-colors"
              >
                <span>{lang === "tr" ? "PDF Bildiri" : "Paper PDF"}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
