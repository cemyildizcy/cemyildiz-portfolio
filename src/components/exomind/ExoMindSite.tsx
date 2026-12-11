"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ExternalLink, FileText, Globe } from "lucide-react";
import { ExoMindMark } from "./ExoMindMark";
import { HeroArchitectureCanvas } from "./HeroArchitectureCanvas";
import { InteractiveMcdmLab } from "./InteractiveMcdmLab";
import { TerminalWalkthrough } from "./TerminalWalkthrough";
import { BenchmarkExplorer } from "./BenchmarkExplorer";
import type { Lang } from "./exomindData";

function RevealBlock({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    setVisible(false);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -60px 0px", threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-500 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
      }`}
    >
      {children}
    </div>
  );
}

export function ExoMindSite() {
  const [lang, setLang] = useState<Lang>("tr");

  const navItems =
    lang === "tr"
      ? [
          { href: "#mcdm-lab", label: "MCDM Lab" },
          { href: "#walkthrough", label: "CLI & SDK" },
          { href: "#benchmarks", label: "Benchmark" },
        ]
      : [
          { href: "#mcdm-lab", label: "MCDM Lab" },
          { href: "#walkthrough", label: "CLI & SDK" },
          { href: "#benchmarks", label: "Benchmarks" },
        ];

  return (
    <div className="min-h-screen bg-[#090A0D] text-[#F4F3EE] selection:bg-[#E85D2A]/30 selection:text-[#F4F3EE]">
      {/* Scoped kinetic SVG keyframes (no purple glow, no glassmorphism) */}
      <style>{`
        @keyframes exomindDashFlow {
          from { stroke-dashoffset: 18; }
          to { stroke-dashoffset: 0; }
        }
        .exomind-dash-flow {
          animation: exomindDashFlow 1.6s linear infinite;
        }
        .exomind-dash-flow-slow {
          animation: exomindDashFlow 2.4s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .exomind-dash-flow,
          .exomind-dash-flow-slow {
            animation: none !important;
          }
        }
      `}</style>

      {/* Dedicated Architectural Product Header */}
      <header className="sticky top-0 z-40 border-b border-[#222630] bg-[#090A0D]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <a href="#top" aria-label="ExoMind Home">
              <ExoMindMark size={26} />
            </a>
            <span className="hidden sm:inline-block h-4 w-[1px] bg-[#222630]" />
            <a
              href="https://cemyildiz.net"
              className="hidden sm:inline-flex items-center gap-1 font-mono-tech text-[0.72rem] text-[#8E95A4] hover:text-[#F4F3EE] transition-colors"
            >
              <span>cemyildiz.net</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>

          <nav aria-label="ExoMind sections" className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="font-mono-tech text-[0.76rem] text-[#8E95A4] hover:text-[#F4F3EE] transition-colors"
              >
                {item.label}
              </a>
            ))}
            <a
              href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono-tech text-[0.76rem] text-[#F59E0B] hover:text-[#F4F3EE] transition-colors"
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
              className="inline-flex items-center border border-[#222630] bg-[#111318] rounded-[2px] p-0.5"
            >
              <Globe className="h-3.5 w-3.5 text-[#8E95A4] mx-1.5" />
              {(["tr", "en"] as const).map((code) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={`font-mono-tech text-[0.7rem] uppercase px-2 py-1 rounded-[2px] transition-colors cursor-pointer ${
                      active
                        ? "bg-[#E85D2A] text-[#090A0D] font-semibold"
                        : "text-[#8E95A4] hover:text-[#F4F3EE]"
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
        <HeroArchitectureCanvas lang={lang} />

        <RevealBlock>
          <InteractiveMcdmLab lang={lang} />
        </RevealBlock>

        <RevealBlock>
          <TerminalWalkthrough lang={lang} />
        </RevealBlock>

        <RevealBlock>
          <BenchmarkExplorer lang={lang} />
        </RevealBlock>
      </main>

      {/* Dedicated Architectural Footer */}
      <footer className="bg-[#090A0D] py-10">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <ExoMindMark size={22} />
            <p className="font-mono-tech text-[0.74rem] text-[#8E95A4]">
              {lang === "tr"
                ? "TÜBİTAK 2209-A Araştırma Projesi · Eskişehir Osmangazi Üniversitesi · MIT Lisansı"
                : "TÜBİTAK 2209-A Research Project · Eskişehir Osmangazi University · MIT License"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-mono-tech text-[0.76rem] text-[#8E95A4]">
            <a
              href="https://github.com/cemyildizcy/exomind"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#F4F3EE] transition-colors"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="https://pypi.org/project/exomind/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#F4F3EE] transition-colors"
            >
              <span>PyPI</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#F4F3EE] transition-colors"
            >
              <span>{lang === "tr" ? "PDF Bildiri" : "Paper PDF"}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="https://cemyildiz.net"
              className="inline-flex items-center gap-1 text-[#E85D2A] hover:text-[#F4F3EE] transition-colors"
            >
              <span>cemyildiz.net</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
