"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MotionConfig } from "motion/react";
import { ExternalLink, Menu, X } from "lucide-react";
import { ExoMindMark } from "./ExoMindMark";
import { KeynoteHero } from "./KeynoteHero";
import { KeynoteFilmSection } from "./KeynoteFilmSection";
import { VideoBentoSection } from "./VideoBentoSection";
import { AgentIntegrationSection } from "./AgentIntegrationSection";
import { HookLifecycleSection } from "./HookLifecycleSection";
import { KeynoteProofSection } from "./KeynoteProofSection";
import type { Lang } from "./exomindData";

export function ExoMindSite() {
  const [lang, setLang] = useState<Lang>("en");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const paramLang = params.get("lang")?.toLowerCase();
      if (paramLang === "tr" || paramLang === "en") {
        setLang(paramLang);
        window.localStorage.setItem("exomind-lang", paramLang);
        return;
      }
      const stored = window.localStorage.getItem("exomind-lang");
      if (stored === "tr" || stored === "en") {
        setLang(stored);
        return;
      }
      const browserLang = window.navigator.language.toLowerCase().startsWith("tr")
        ? "tr"
        : "en";
      setLang(browserLang);
    } catch {
      // Fallback to SSR default ("en")
    }
  }, []);

  const handleSelectLang = (nextLang: Lang) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem("exomind-lang", nextLang);
      const url = new URL(window.location.href);
      url.searchParams.set("lang", nextLang);
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // Ignore storage/history failures in restricted contexts
    }
  };

  const navLinks =
    lang === "tr"
      ? [
          { href: "#film", label: "Tanıtım" },
          { href: "#agents", label: "Prompt & Kurulum" },
          { href: "#architecture", label: "Mimari" },
          { href: "#lifecycle", label: "Kancalar" },
          { href: "#results", label: "Sonuçlar" },
          { href: "/docs", label: "Dokümantasyon", isRoute: true },
        ]
      : [
          { href: "#film", label: "Overview" },
          { href: "#agents", label: "Setup Prompt" },
          { href: "#architecture", label: "Architecture" },
          { href: "#lifecycle", label: "Hooks" },
          { href: "#results", label: "Benchmarks" },
          { href: "/docs", label: "Docs", isRoute: true },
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
                v0.6.2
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

            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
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
                      onClick={() => handleSelectLang(code)}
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

              {/* Mobile Section Navigation Toggle */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                className="md:hidden inline-flex items-center justify-center p-1.5 rounded-[6px] border border-white/[0.12] bg-[#11141C] text-[#E5E7EB] hover:text-[#FFFFFF] cursor-pointer"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Clean Mobile Dropdown Navigation */}
          {mobileMenuOpen && (
            <nav
              aria-label="Mobile ExoMind navigation"
              className="md:hidden border-b border-white/[0.08] bg-[#0B0D12]/98 backdrop-blur-md px-5 py-3.5 space-y-1"
            >
              {navLinks.map((item) =>
                item.isRoute ? (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 text-[0.88rem] font-semibold text-[#D1D5DB] hover:text-[#FFFFFF]"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 text-[0.88rem] font-semibold text-[#D1D5DB] hover:text-[#FFFFFF]"
                  >
                    {item.label}
                  </a>
                )
              )}
              <a
                href="https://github.com/cemyildizcy/exomind"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-1.5 py-2 text-[0.84rem] font-semibold text-[#9CA3AF] hover:text-[#FFFFFF]"
              >
                <span>GitHub</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </nav>
          )}
        </header>

        {/* User-First Flow: Hero -> Single Flagship Film -> Copy Prompt & Install -> Architecture -> Hooks -> Benchmarks */}
        <main id="top">
          <KeynoteHero lang={lang} />
          <KeynoteFilmSection lang={lang} />
          <AgentIntegrationSection lang={lang} />
          <VideoBentoSection lang={lang} />
          <HookLifecycleSection lang={lang} />
          <KeynoteProofSection lang={lang} />
        </main>
      </div>
    </MotionConfig>
  );
}
