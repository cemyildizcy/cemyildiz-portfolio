"use client";

import React, { useEffect, useState } from "react";
import { MotionConfig, motion, useScroll, useSpring } from "motion/react";
import { Check, Copy } from "lucide-react";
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
  const [pastHero, setPastHero] = useState(false);
  const [copiedNav, setCopiedNav] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      setPastHero(window.scrollY > window.innerHeight * 0.72);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks =
    lang === "tr"
      ? [
          { href: "#film", label: "Film" },
          { href: "#architecture", label: "Mimari" },
          { href: "#agents", label: "Ajanlar" },
          { href: "#results", label: "Sonuçlar" },
          { href: "/exomind/docs", label: "Dokümantasyon" },
        ]
      : [
          { href: "#film", label: "Film" },
          { href: "#architecture", label: "Architecture" },
          { href: "#agents", label: "Agents" },
          { href: "#results", label: "Results" },
          { href: "/exomind/docs", label: "Docs" },
        ];

  const handleNavCopy = async () => {
    try {
      await navigator.clipboard.writeText("pip install exomind");
      setCopiedNav(true);
      setTimeout(() => setCopiedNav(false), 1600);
    } catch {
      setCopiedNav(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#040507] selection:bg-[#2563EB]/20">
        {/* Subtle 2px top reading progress hairline */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX, transformOrigin: "0%" }}
          className="fixed top-0 left-0 right-0 h-[2px] bg-[#3B82F6] z-[60]"
        />

        {/* Centered Floating Adaptive Pill Navbar (solid crisp surface) */}
        <header className="fixed top-4 inset-x-0 z-50 px-4 pointer-events-none flex justify-center">
          <div
            className={`pointer-events-auto inline-flex items-center gap-3 sm:gap-5 px-4 sm:px-5 h-12 rounded-full border shadow-lg transition-colors duration-300 ${
              pastHero
                ? "bg-[#FFFFFF] border-[#E5E7EB] text-[#0A0B0E]"
                : "bg-[#0B0C10]/95 border-white/[0.14] text-[#F9FAFB]"
            }`}
          >
            <a href="#top" aria-label="ExoMind Home">
              <ExoMindMark size={22} tone={pastHero ? "light" : "dark"} />
            </a>

            <nav aria-label="ExoMind navigation" className="hidden md:flex items-center gap-5">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={`text-[0.82rem] font-semibold transition-colors ${
                    pastHero
                      ? "text-[#4B5563] hover:text-[#0A0B0E]"
                      : "text-[#D1D5DB] hover:text-[#FFFFFF]"
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              {/* TR / EN Switch */}
              <div
                role="group"
                aria-label="Language switch"
                className={`inline-flex items-center rounded-full p-0.5 border ${
                  pastHero
                    ? "bg-[#F3F4F6] border-[#E5E7EB]"
                    : "bg-[#141720] border-white/[0.12]"
                }`}
              >
                {(["tr", "en"] as const).map((code) => {
                  const active = lang === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLang(code)}
                      className={`text-[0.68rem] font-bold uppercase px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                        active
                          ? pastHero
                            ? "bg-[#0A0B0E] text-[#FFFFFF]"
                            : "bg-[#FFFFFF] text-[#0A0B0E]"
                          : pastHero
                            ? "text-[#6B7280] hover:text-[#0A0B0E]"
                            : "text-[#9CA3AF] hover:text-[#FFFFFF]"
                      }`}
                    >
                      {code}
                    </button>
                  );
                })}
              </div>

              {/* Quick pip install CTA */}
              <button
                type="button"
                onClick={handleNavCopy}
                className={`hidden sm:inline-flex items-center gap-1.5 text-[0.76rem] font-bold px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
                  pastHero
                    ? "bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF]"
                    : "bg-[#FFFFFF] hover:bg-[#E5E7EB] text-[#0A0B0E]"
                }`}
              >
                {copiedNav ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>{lang === "tr" ? "Kopyalandı" : "Copied"}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>pip install</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Alternating Keynote Flow: Dark Cinema -> Pure White -> Cool Silver Bento -> Dark Agents -> White Hooks/Obsidian -> White Proof */}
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
