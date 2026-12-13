"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MotionConfig } from "motion/react";
import { ExternalLink } from "lucide-react";
import { ExoMindMark } from "./ExoMindMark";
import { KeynoteHero } from "./KeynoteHero";
import { KeynoteFilmSection } from "./KeynoteFilmSection";
import { VideoBentoSection } from "./VideoBentoSection";
import { AgentIntegrationSection } from "./AgentIntegrationSection";
import { HookLifecycleSection } from "./HookLifecycleSection";
import { KeynoteProofSection } from "./KeynoteProofSection";
import type { Lang } from "./exomindData";

export function ExoMindSite() {
  const [lang, setLang] = useState<Lang>("tr");

  const navLinks =
    lang === "tr"
      ? [
          { href: "#film", label: "Tanıtım" },
          { href: "#architecture", label: "Mimari" },
          { href: "#agents", label: "Ajanlar" },
          { href: "#lifecycle", label: "Kancalar" },
          { href: "#results", label: "Sonuçlar" },
          { href: "/exomind/docs", label: "Dokümantasyon", isRoute: true },
        ]
      : [
          { href: "#film", label: "Overview" },
          { href: "#architecture", label: "Architecture" },
          { href: "#agents", label: "Agents" },
          { href: "#lifecycle", label: "Hooks" },
          { href: "#results", label: "Benchmarks" },
          { href: "/exomind/docs", label: "Docs", isRoute: true },
        ];

  return (
    <MotionConfig reducedMotion="user">
      <div lang={lang} className="min-h-screen bg-[#0B0D12] text-[#F9FAFB] overflow-x-clip">
        {/* Full-Width Consistent Obsidian Architectural Header (zero flicker or polarity clash) */}
        <header className="sticky top-0 z-50 h-14 border-b border-white/[0.08] bg-[#0B0D12]/95 text-[#F9FAFB] backdrop-blur-md">
          <div className="mx-auto max-w-[1200px] h-full px-5 sm:px-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <a
                href="#top"
                aria-label="ExoMind Home"
                className="inline-flex items-center shrink-0"
              >
                <ExoMindMark size={22} tone="dark" />
              </a>
              <span
                className="hidden sm:inline-block text-[0.68rem] font-semibold px-1.5 py-0.5 rounded-[4px] border bg-white/[0.04] border-white/[0.12] text-[#A1A7B3] tabular-nums"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                v0.4.0
              </span>
            </div>

            <nav
              aria-label="ExoMind navigation"
              className="hidden md:flex items-center gap-6"
            >
              {navLinks.map((item) =>
                item.isRoute ? (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="text-[0.82rem] font-semibold text-[#A1A7B3] hover:text-[#FFFFFF] transition-colors"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <a
                    key={item.href}
                    href={item.href}
                    className="text-[0.82rem] font-semibold text-[#A1A7B3] hover:text-[#FFFFFF] transition-colors"
                  >
                    {item.label}
                  </a>
                )
              )}
            </nav>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/exomind/docs"
                className="md:hidden text-[0.78rem] font-semibold text-[#A1A7B3] hover:text-[#FFFFFF] transition-colors"
              >
                {lang === "tr" ? "Doküman" : "Docs"}
              </Link>

              <a
                href="https://github.com/cemyildizcy/exomind"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1 text-[0.8rem] font-semibold text-[#A1A7B3] hover:text-[#FFFFFF] transition-colors"
              >
                <span>GitHub</span>
                <ExternalLink className="h-3 w-3" />
              </a>

              {/* Architectural TR / EN Segmented Control */}
              <div
                role="group"
                aria-label="Language switch"
                className="inline-flex items-center rounded-[6px] p-0.5 border bg-[#11141C] border-white/[0.12]"
              >
                {(["tr", "en"] as const).map((code) => {
                  const active = lang === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLang(code)}
                      className={`text-[0.68rem] font-bold uppercase px-2 py-1 rounded-[4px] transition-colors cursor-pointer ${
                        active
                          ? "bg-[#FFFFFF] text-[#0B0D12]"
                          : "text-[#9CA3AF] hover:text-[#FFFFFF]"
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

        {/* Cohesive 2-Tone Architecture: Dark Hero -> Light Overview & Mechanics -> Dark Agent/Hooks Workbench -> Light Benchmarks & Footer */}
        <main id="top">
          <KeynoteHero lang={lang} />
          <KeynoteFilmSection lang={lang} />
          <VideoBentoSection lang={lang} />
          <AgentIntegrationSection lang={lang} />
          <HookLifecycleSection lang={lang} />
          <KeynoteProofSection lang={lang} />
        </main>
      </div>
    </MotionConfig>
  );
}
