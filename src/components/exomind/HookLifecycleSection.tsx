"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, FolderGit2, Layers, Sparkles } from "lucide-react";
import type { Lang } from "./exomindData";

interface HookLifecycleSectionProps {
  lang: Lang;
}

const HOOK_COPY = {
  tr: {
    heading: "Arka planda otomatik çalışan bellek döngüsü.",
    sub: "Her oturumda komut yazmak zorunda değilsin. Otomatik kancalar (hooks) oturum açıldığında hafızayı yükler, işin bitince özetleyip kilitli kuralları günceller.",
    steps: [
      {
        num: "01",
        title: "Session Start Hook",
        desc: "Yeni sohbet açıldığı anda Core.md, sabit Rules.md kuralları ve son oturum özeti bütçe içinde ajana enjekte edilir.",
        files: ["Core.md", "Rules.md", "Last-Session.md"],
        color: "#3B82F6",
      },
      {
        num: "02",
        title: "Günlük Ajan Sohbeti",
        desc: "Ajan sabit kurallarını çiğnemeden ve eski bağlamı hatırlayarak ilk denemede doğru yanıtı üretir.",
        files: ["Threads.md", "memory.sqlite"],
        color: "#10B981",
      },
      {
        num: "03",
        title: "Session End Hook + Receipt",
        desc: "Oturum bitiminde günlük kayıt (daily/) eklenir, Last-Session kartı güncellenir ve yeni kararlar kalıcı hafızaya yazılır.",
        files: ["daily/YYYY-MM-DD.md", "Last-Session.md", "Rules.md"],
        color: "#D4A359",
      },
      {
        num: "04",
        title: "Ertesi Gün Hatırlama",
        desc: "Haftalar sonra yeni bir oturum açtığında gereksiz sohbetler elenmiş, kurallar ve kritik kararlar hazır bekler.",
        files: ["knowledge/index.md", "memory.sqlite"],
        color: "#60A5FA",
      },
    ],
    obsidianBadge: "TAMAMEN İSTEĞE BAĞLI",
    obsidianTitle: "İstersen Obsidian Graph View ile görsel olarak gez.",
    obsidianDesc:
      "Obsidian zorunlu değildir — ExoMind tek başına terminal ve Python ile tam kapasite çalışır. Yalnızca görsel Graph View ve şık not görünümü isterseniz kurulumda tek tuşla Obsidian Vault modunu açabilirsiniz.",
    obsidianCmd: "exomind init --obsidian",
    obsidianLegend: [
      { label: "Rules.md (Kilitli)", color: "#D4A359" },
      { label: "Core.md", color: "#3B82F6" },
      { label: "Threads.md", color: "#10B981" },
      { label: "daily/ & knowledge/", color: "#9CA3AF" },
    ],
  },
  en: {
    heading: "Automatic memory lifecycle behind the scenes.",
    sub: "You never have to manually remind your agent. Native lifecycle hooks inject context at session start and persist decisions when work wraps up.",
    steps: [
      {
        num: "01",
        title: "Session Start Hook",
        desc: "As soon as a chat opens, Core.md, pinned Rules.md, and the latest handoff card are injected cleanly within budget.",
        files: ["Core.md", "Rules.md", "Last-Session.md"],
        color: "#3B82F6",
      },
      {
        num: "02",
        title: "Daily Agent Session",
        desc: "Your agent answers accurately on the first try—grounded in prior decisions and locked constraints.",
        files: ["Threads.md", "memory.sqlite"],
        color: "#10B981",
      },
      {
        num: "03",
        title: "Session End Hook + Receipt",
        desc: "On completion, daily logs append cleanly, Last-Session updates in place, and new facts/rules sync to SQLite.",
        files: ["daily/YYYY-MM-DD.md", "Last-Session.md", "Rules.md"],
        color: "#D4A359",
      },
      {
        num: "04",
        title: "Next-Day Recall",
        desc: "Weeks later in a fresh session, casual noise has faded while your rules and verified knowledge surface instantly.",
        files: ["knowledge/index.md", "memory.sqlite"],
        color: "#60A5FA",
      },
    ],
    obsidianBadge: "100% OPTIONAL",
    obsidianTitle: "Optional Obsidian Vault & Graph View support.",
    obsidianDesc:
      "Obsidian is never required—ExoMind runs standalone via CLI and Python. If you want a visual Graph View and sleek Markdown browsing, enable Obsidian mode with one flag during setup.",
    obsidianCmd: "exomind init --obsidian",
    obsidianLegend: [
      { label: "Rules.md (Pinned)", color: "#D4A359" },
      { label: "Core.md", color: "#3B82F6" },
      { label: "Threads.md", color: "#10B981" },
      { label: "daily/ & knowledge/", color: "#9CA3AF" },
    ],
  },
} as const;

export function HookLifecycleSection({ lang }: HookLifecycleSectionProps) {
  const [activeStep, setActiveStep] = useState(0);
  const t = HOOK_COPY[lang];
  const current = t.steps[activeStep];

  return (
    <section
      aria-labelledby="exomind-hooks-title"
      className="bg-[#FFFFFF] text-[#0A0B0E] py-24 lg:py-28 border-t border-[#E5E7EB]"
    >
      <div className="mx-auto max-w-[1200px] px-6 sm:px-10 space-y-14">
        {/* Header */}
        <div className="max-w-[700px]">
          <h2
            id="exomind-hooks-title"
            className="text-[clamp(1.95rem,4vw,3rem)] font-extrabold tracking-[-0.04em] leading-[1.06] text-[#0A0B0E]"
          >
            {t.heading}
          </h2>
          <p className="mt-4 text-[1rem] leading-[1.68] text-[#4B5563]">{t.sub}</p>
        </div>

        {/* Interactive 4-Step Animated Hook Conduit Flow */}
        <div className="space-y-6">
          {/* Desktop Animated Conduit SVG */}
          <div className="hidden lg:block px-12" aria-hidden="true">
            <svg viewBox="0 0 960 32" className="w-full h-8 overflow-visible">
              <line
                x1="20"
                y1="16"
                x2="940"
                y2="16"
                stroke="#E5E7EB"
                strokeWidth="2"
              />
              <motion.line
                x1="20"
                y1="16"
                x2={20 + (activeStep / 3) * 920}
                y2="16"
                stroke={current.color}
                strokeWidth="2.5"
                animate={{ x2: 20 + (activeStep / 3) * 920 }}
                transition={{ type: "spring", stiffness: 260, damping: 28 }}
              />
              {[0, 1, 2, 3].map((i) => {
                const cx = 20 + (i / 3) * 920;
                const reached = i <= activeStep;
                return (
                  <circle
                    key={i}
                    cx={cx}
                    cy="16"
                    r={i === activeStep ? 6.5 : 4.5}
                    fill={reached ? current.color : "#FFFFFF"}
                    stroke={reached ? current.color : "#D1D5DB"}
                    strokeWidth="2"
                  />
                );
              })}
            </svg>
          </div>

          {/* 4 Interactive Step Tiles */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {t.steps.map((step, idx) => {
              const isActive = idx === activeStep;
              return (
                <motion.button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  onMouseEnter={() => setActiveStep(idx)}
                  whileHover={{ y: -3 }}
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  className={`text-left rounded-[10px] p-5 border transition-colors cursor-pointer flex flex-col justify-between gap-4 ${
                    isActive
                      ? "bg-[#0A0B0E] text-[#FFFFFF] border-[#0A0B0E]"
                      : "bg-[#F9FAFB] text-[#0A0B0E] border-[#E5E7EB] hover:border-[#D1D5DB]"
                  }`}
                >
                  <div className="space-y-2">
                    <div
                      className="text-[0.72rem] font-bold"
                      style={{
                        color: step.color,
                        fontFamily: "var(--font-exomind-mono), monospace",
                      }}
                    >
                      {step.num}
                    </div>
                    <h3 className="text-[1.02rem] font-bold tracking-[-0.02em]">
                      {step.title}
                    </h3>
                    <p
                      className={`text-[0.84rem] leading-[1.6] m-0 ${
                        isActive ? "text-[#D1D5DB]" : "text-[#4B5563]"
                      }`}
                    >
                      {step.desc}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-current/10">
                    {step.files.map((f) => (
                      <span
                        key={f}
                        className={`text-[0.68rem] px-2 py-0.5 rounded-[4px] ${
                          isActive
                            ? "bg-white/[0.1] text-[#E5E7EB]"
                            : "bg-[#FFFFFF] border border-[#E5E7EB] text-[#4B5563]"
                        }`}
                        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Optional Obsidian Vault Showcase Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[12px] overflow-hidden bg-[#0A0B0E] text-[#F9FAFB] border border-[#1F2937] grid grid-cols-1 lg:grid-cols-12"
        >
          <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-[0.72rem] font-bold tracking-[0.06em] text-[#34D399]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{t.obsidianBadge}</span>
              </div>
              <h3 className="text-[1.5rem] sm:text-[1.75rem] font-extrabold tracking-[-0.03em] leading-[1.15] text-[#FFFFFF]">
                {t.obsidianTitle}
              </h3>
              <p className="text-[0.92rem] leading-[1.68] text-[#D1D5DB] m-0">
                {t.obsidianDesc}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <code
                className="inline-flex items-center gap-2 bg-[#141720] border border-white/[0.12] px-3.5 py-2 rounded-[6px] text-[0.8rem] text-[#F9FAFB]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                <FolderGit2 className="h-3.5 w-3.5 text-[#D4A359]" />
                <span>$ {t.obsidianCmd}</span>
              </code>
              <span className="inline-flex items-center gap-1.5 text-[0.76rem] text-[#9CA3AF]">
                <Layers className="h-3.5 w-3.5 text-[#60A5FA]" />
                <span>.obsidian/graph.json + [[wikilinks]]</span>
              </span>
            </div>
          </div>

          {/* Animated Dark Graph View Preview */}
          <div className="lg:col-span-5 bg-[#06070A] border-t lg:border-t-0 lg:border-l border-white/[0.08] p-6 flex flex-col justify-between gap-4">
            <div
              className="flex items-center justify-between text-[0.7rem] text-[#9CA3AF]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#D4A359]" />
                <span>OBSIDIAN GRAPH PREVIEW</span>
              </span>
              <span>OPTIONAL</span>
            </div>

            <svg
              viewBox="0 0 360 190"
              className="w-full h-auto block"
              role="img"
              aria-label="Optional Obsidian Graph View showing linked ExoMind companion notes"
            >
              {/* Edges */}
              {[
                [180, 95, 76, 48],
                [180, 95, 286, 52],
                [180, 95, 84, 148],
                [180, 95, 282, 146],
                [76, 48, 286, 52],
                [84, 148, 282, 146],
              ].map(([x1, y1, x2, y2], idx) => (
                <line
                  key={idx}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1.2"
                />
              ))}

              {/* Center Hub: Dashboard.md */}
              <circle cx="180" cy="95" r="10" fill="#3B82F6" />
              <text
                x="180"
                y="120"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="9.5"
                fontFamily="var(--font-exomind-mono), monospace"
              >
                Dashboard.md
              </text>

              {/* Rules.md (Gold) */}
              <circle cx="76" cy="48" r="8" fill="#D4A359" />
              <text
                x="76"
                y="32"
                textAnchor="middle"
                fill="#D4A359"
                fontSize="9"
                fontFamily="var(--font-exomind-mono), monospace"
              >
                Rules.md
              </text>

              {/* Core.md (Blue) */}
              <circle cx="286" cy="52" r="7" fill="#60A5FA" />
              <text
                x="286"
                y="36"
                textAnchor="middle"
                fill="#93C5FD"
                fontSize="9"
                fontFamily="var(--font-exomind-mono), monospace"
              >
                Core.md
              </text>

              {/* Threads.md (Emerald) */}
              <circle cx="84" cy="148" r="7" fill="#10B981" />
              <text
                x="84"
                y="170"
                textAnchor="middle"
                fill="#34D399"
                fontSize="9"
                fontFamily="var(--font-exomind-mono), monospace"
              >
                Threads.md
              </text>

              {/* daily/ & knowledge/ */}
              <circle cx="282" cy="146" r="6.5" fill="#9CA3AF" />
              <text
                x="282"
                y="168"
                textAnchor="middle"
                fill="#D1D5DB"
                fontSize="9"
                fontFamily="var(--font-exomind-mono), monospace"
              >
                daily/ · knowledge/
              </text>
            </svg>

            <div className="flex flex-wrap gap-3 text-[0.68rem] text-[#9CA3AF]">
              {t.obsidianLegend.map((item) => (
                <span key={item.label} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.label}</span>
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
