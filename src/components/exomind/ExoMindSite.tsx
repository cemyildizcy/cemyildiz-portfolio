"use client";

import React, { useState } from "react";
import { MotionConfig, motion, useScroll, useSpring } from "motion/react";
import { ExternalLink, FileText, Globe } from "lucide-react";
import { ExoMindMark } from "./ExoMindMark";
import { HeroCausalCanvas } from "./HeroCausalCanvas";
import { ArchitectureStory } from "./ArchitectureStory";
import { InteractiveMcdmLab } from "./InteractiveMcdmLab";
import { TerminalWalkthrough } from "./TerminalWalkthrough";
import { BenchmarkExplorer } from "./BenchmarkExplorer";
import type { Lang } from "./exomindData";

export function ExoMindSite() {
  const [lang, setLang] = useState<Lang>("tr");
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const navItems =
    lang === "tr"
      ? [
          { href: "#architecture", label: "Mimari" },
          { href: "#mcdm-lab", label: "MCDM Lab" },
          { href: "#walkthrough", label: "CLI & SDK" },
          { href: "#benchmarks", label: "Benchmark" },
        ]
      : [
          { href: "#architecture", label: "Architecture" },
          { href: "#mcdm-lab", label: "MCDM Lab" },
          { href: "#walkthrough", label: "CLI & SDK" },
          { href: "#benchmarks", label: "Benchmarks" },
        ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F8F7F4] text-[#0D1117] selection:bg-[#1D4ED8]/15 selection:text-[#0D1117]">
        {/* Scoped Warm Archival Ivory slider styling (Swiss Cobalt thumb, zero portfolio orange) */}
        <style>{`
          input[type="range"].exomind-slider {
            -webkit-appearance: none;
            appearance: none;
            width: 100%;
            height: 4px;
            border-radius: 2px;
            background: #E2DDD5;
            cursor: pointer;
          }
          input[type="range"].exomind-slider::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 15px;
            height: 15px;
            border-radius: 2px;
            background: #1D4ED8;
            border: 2px solid #FFFFFF;
            box-shadow: 0 0 0 1px #1D4ED8;
            cursor: pointer;
          }
          input[type="range"].exomind-slider::-moz-range-thumb {
            width: 15px;
            height: 15px;
            border-radius: 2px;
            background: #1D4ED8;
            border: 2px solid #FFFFFF;
            box-shadow: 0 0 0 1px #1D4ED8;
            cursor: pointer;
          }
        `}</style>

        {/* Top 2px Swiss Cobalt Reading Progress Rail */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX, transformOrigin: "0%" }}
          className="fixed top-0 left-0 right-0 h-[2px] bg-[#1D4ED8] z-50"
        />

        {/* Standalone Product Navbar (zero portfolio branding) */}
        <header className="sticky top-0 z-40 border-b border-[#E2DDD5] bg-[#F8F7F4]">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8 h-14 flex items-center justify-between gap-4">
            <a href="#top" aria-label="ExoMind Home">
              <ExoMindMark size={28} />
            </a>

            <nav
              aria-label="ExoMind sections"
              className="hidden md:flex items-center gap-6"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-[0.75rem] text-[#4B5563] hover:text-[#1D4ED8] transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[0.75rem] text-[#B45309] hover:text-[#0D1117] transition-colors font-medium"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>PDF</span>
              </a>
            </nav>

            {/* Instant TR / EN Toggle */}
            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label="Language switch"
                className="inline-flex items-center border border-[#E2DDD5] bg-[#FFFFFF] rounded-[2px] p-0.5"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                <Globe className="h-3.5 w-3.5 text-[#6B7280] mx-1.5" />
                {(["tr", "en"] as const).map((code) => {
                  const active = lang === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLang(code)}
                      className={`text-[0.7rem] uppercase px-2 py-1 rounded-[2px] transition-colors cursor-pointer ${
                        active
                          ? "bg-[#1D4ED8] text-[#FFFFFF] font-semibold"
                          : "text-[#4B5563] hover:text-[#0D1117]"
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

        {/* Main Content */}
        <main id="top">
          <HeroCausalCanvas lang={lang} />
          <ArchitectureStory lang={lang} />
          <InteractiveMcdmLab lang={lang} />
          <TerminalWalkthrough lang={lang} />
          <BenchmarkExplorer lang={lang} />
        </main>

        {/* Crisp Academic Citation & Open-Source Footer */}
        <footer className="bg-[#EFECE6] py-12">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8 flex flex-col md:flex-row md:items-start justify-between gap-8">
            <div className="space-y-2.5 max-w-[56ch]">
              <ExoMindMark size={24} />
              <p className="text-[0.82rem] text-[#4B5563] leading-[1.6]">
                {lang === "tr"
                  ? "ExoMind (CogMem-MCDM), Eskişehir Osmangazi Üniversitesi Matematik ve Bilgisayar Bilimleri Bölümü bünyesinde yürütülen TÜBİTAK 2209-A araştırma projesinin açık kaynaklı (MIT) bellek mimarisidir."
                  : "ExoMind (CogMem-MCDM) is an open-source (MIT) cognitive memory architecture developed under a TÜBİTAK 2209-A research grant at Eskişehir Osmangazi University."}
              </p>
              <p
                className="text-[0.7rem] text-[#6B7280]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                Citation: C. Yıldız (2026). CogMem-MCDM: Cognitive-Inspired Multi-Criteria Decision Making Memory Architecture for Budgeted Long-Term LLM Conversations.
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-5 text-[0.76rem] text-[#4B5563]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <a
                href="https://github.com/cemyildizcy/exomind"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#1D4ED8] transition-colors"
              >
                <span>GitHub</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="https://pypi.org/project/exomind/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#1D4ED8] transition-colors"
              >
                <span>PyPI</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#B45309] transition-colors"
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
