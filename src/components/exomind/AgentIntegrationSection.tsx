"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { Check, Copy, Sparkles } from "lucide-react";
import { ExoMindVideoPlayer } from "./ExoMindVideoPlayer";
import type { Lang } from "./exomindData";

interface AgentIntegrationSectionProps {
  lang: Lang;
}

type AgentKey = "claude" | "openai" | "hermes" | "grok" | "deepseek" | "opencode";

interface AgentSpec {
  key: AgentKey;
  name: string;
  logo: string;
  configTarget: string;
  prompt: { tr: string; en: string };
}

const AGENTS: AgentSpec[] = [
  {
    key: "claude",
    name: "Claude Code",
    logo: "/exomind/logos/claude.svg",
    configTarget: ".claude/settings.json + CLAUDE.md",
    prompt: {
      tr: `Bu projeye ExoMind v0.2.0 kalıcı bilişsel belleğini ve otomatik oturum kancalarını kur:
1. Terminalde \`pip install -U exomind\` komutunu çalıştır.
2. Proje kökünde \`exomind init\` çalıştır (görsel Graph View istersem \`--obsidian\` ekle, zorunlu değil).
3. \`exomind hooks install --agent claude\` çalıştırarak \`.claude/settings.json\` SessionStart/Stop kancalarını ve \`CLAUDE.md\` talimatını otomatik bağla; \`exomind doctor\` ile doğrula.`,
      en: `Install ExoMind v0.2.0 persistent cognitive memory and automatic lifecycle hooks for this project:
1. Run \`pip install -U exomind\` in the terminal.
2. Run \`exomind init\` in the project root (add \`--obsidian\` only if you want optional Obsidian Graph View).
3. Run \`exomind hooks install --agent claude\` to wire \`.claude/settings.json\` SessionStart/Stop hooks + \`CLAUDE.md\`, then verify with \`exomind doctor\`.`,
    },
  },
  {
    key: "openai",
    name: "ChatGPT / Codex",
    logo: "/exomind/logos/openai.svg",
    configTarget: "AGENTS.md",
    prompt: {
      tr: `Bu projede ExoMind v0.2.0 kalıcı hafızasını kur ve otomatik bağla:
1. \`pip install -U exomind\` ile kütüphaneyi kur.
2. \`exomind init\` ile \`.exomind/<proje>/\` süreklilik alanını (Core.md, Rules.md, Last-Session.md, Threads.md) hazırla.
3. \`exomind hooks install --agent codex\` çalıştırarak \`AGENTS.md\` bellek kancasını yaz ve \`exomind doctor\` ile doğrula.`,
      en: `Set up ExoMind v0.2.0 persistent project memory for Codex:
1. Install the package with \`pip install -U exomind\`.
2. Run \`exomind init\` to scaffold \`.exomind/<project>/\` (Core.md, Rules.md, Last-Session.md, Threads.md).
3. Run \`exomind hooks install --agent codex\` to wire \`AGENTS.md\` and verify with \`exomind doctor\`.`,
    },
  },
  {
    key: "hermes",
    name: "Hermes Agent",
    logo: "/exomind/logos/hermes.svg",
    configTarget: ".hermes/exomind-hooks.yaml",
    prompt: {
      tr: `Hermes Agent ortamıma ExoMind v0.2.0 bilişsel belleğini entegre et:
1. \`pip install -U exomind\` kur ve proje klasöründe \`exomind init\` çalıştır.
2. \`exomind hooks install --agent hermes\` ile \`.hermes/exomind-hooks.yaml\` otomatik session-start / session-end kancalarını kur.
3. Kurulumu \`exomind doctor\` ile doğrula.`,
      en: `Integrate ExoMind v0.2.0 cognitive memory into my Hermes Agent setup:
1. Run \`pip install -U exomind\` and initialize \`.exomind/\` with \`exomind init\`.
2. Run \`exomind hooks install --agent hermes\` to install \`.hermes/exomind-hooks.yaml\` lifecycle hooks.
3. Verify the workspace with \`exomind doctor\`.`,
    },
  },
  {
    key: "grok",
    name: "Grok",
    logo: "/exomind/logos/grok.svg",
    configTarget: "System Prompt + exomind hook",
    prompt: {
      tr: `Bu proje boyunca ExoMind v0.2.0 bellek akışını kullanmanı istiyorum:
1. Yerel ortamda \`pip install -U exomind && exomind init\` çalıştırarak \`.exomind/\` klasörünü hazırladım (görsel Graph View istersem \`--obsidian\` ekliyorum, zorunlu değil).
2. Her yeni sohbette \`exomind hook session-start\` çıktısını bağlam olarak al; \`Rules.md\` içindeki sabit kuralları asla çiğneme.
3. Oturum sonunda tek satırlık \`exomind hook session-end --summary "..."\` komutu öner.`,
      en: `Use ExoMind v0.2.0 as our persistent memory workflow for this project:
1. Local workspace is initialized via \`pip install -U exomind && exomind init\` under \`.exomind/\` (optional \`--obsidian\` for visual Graph View).
2. Ground every new session with \`exomind hook session-start\` output and strictly respect all pinned constraints in \`Rules.md\`.
3. At session end, emit a one-line \`exomind hook session-end --summary "..."\` command to persist decisions and logs.`,
    },
  },
  {
    key: "deepseek",
    name: "DeepSeek",
    logo: "/exomind/logos/deepseek.svg",
    configTarget: "System Prompt + exomind hook",
    prompt: {
      tr: `Bu projede ExoMind v0.2.0 ile bütçeli uzun dönem hafıza kullanıyoruz:
1. \`pip install -U exomind && exomind init\` ile proje hafızası \`.exomind/\` altında oluşturuldu.
2. Yanıt üretirken \`exomind hook session-start\` ve \`exomind recall\` ile gelen kilitli kurallara (Rules.md) ve aktif Threads'e uy.
3. İş bittiğinde \`exomind hook session-end --summary "..."\` ve gerekirse \`exomind doctor\` ile doğrulama öner.`,
      en: `We use ExoMind v0.2.0 for budgeted long-term memory in this project:
1. Project memory lives in \`.exomind/\` via \`pip install -U exomind && exomind init\`.
2. Ground every response in pinned \`Rules.md\` constraints and active Threads returned by \`exomind hook session-start\` / \`exomind recall\`.
3. Wrap up sessions with \`exomind hook session-end --summary "..."\` and verify health with \`exomind doctor\`.`,
    },
  },
  {
    key: "opencode",
    name: "OpenCode",
    logo: "/exomind/logos/opencode.svg",
    configTarget: ".opencode/plugins/exomind.js",
    prompt: {
      tr: `OpenCode çalışma alanıma ExoMind v0.2.0 kalıcı belleğini bağla:
1. \`pip install -U exomind\` kur ve \`exomind init\` ile \`.exomind/<proje>/\` klasörünü oluştur (Obsidian isteğe bağlı: \`--obsidian\`).
2. \`exomind hooks install --agent opencode\` çalıştırarak \`.opencode/plugins/exomind.js\` otomatik oturum kancasını kur.
3. Kurulumu \`exomind doctor\` ile doğrula.`,
      en: `Wire ExoMind v0.2.0 persistent memory into my OpenCode workspace:
1. Run \`pip install -U exomind\` and initialize \`.exomind/<project>/\` with \`exomind init\` (optional \`--obsidian\`).
2. Run \`exomind hooks install --agent opencode\` to install the \`.opencode/plugins/exomind.js\` lifecycle plugin.
3. Verify the setup with \`exomind doctor\`.`,
    },
  },
];

const COPY = {
  tr: {
    heading: "Ajanına tek promptla kurdur.",
    sub: "Kullandığın yapay zekâ ajanını seç, hazır promptu kopyala ve sohbete yapıştır. Kurulumu, proje kurallarını ve oturumlar arası hatırlamayı ajan kendisi ayarlar.",
    copyPrompt: "Promptu Kopyala",
    copied: "Kopyalandı",
    targetLabel: "Otomatik bağlanan dosya:",
    behindHeading: "Arka Planda Ne Oluyor?",
    steps: [
      {
        num: "01",
        title: "Promptu Yapıştır",
        desc: "Ajan terminalde pip install exomind ve exomind init komutlarını kendisi çalıştırır.",
      },
      {
        num: "02",
        title: "Kuralları Kilitle",
        desc: "Proje profilin .exomind/ altına yazılır, ajan talimat dosyasına bellek kancası eklenir.",
      },
      {
        num: "03",
        title: "Sıfır Unutma",
        desc: "Günler sonra yeni oturum açtığında ajan yanıt vermeden önce exomind recall ile kurallarını hatırlar.",
      },
    ],
    videoPlay: "Ajan Akışını İzle",
    videoPause: "Duraklat",
    videoBadge: "TR Sesli · 1080p",
  },
  en: {
    heading: "Install with one prompt in your AI agent.",
    sub: "Pick your coding agent, copy the tailored prompt, and paste it in. Your agent installs ExoMind, initializes project memory, and wires its own instructions automatically.",
    copyPrompt: "Copy Prompt",
    copied: "Copied",
    targetLabel: "Auto-wired config:",
    behindHeading: "What Happens Behind the Scenes?",
    steps: [
      {
        num: "01",
        title: "Paste One Prompt",
        desc: "Your agent runs pip install exomind and exomind init automatically in the project root.",
      },
      {
        num: "02",
        title: "Lock Project Rules",
        desc: "Creates .exomind/ files and wires the agent's native instruction file (CLAUDE.md, AGENTS.md, etc.).",
      },
      {
        num: "03",
        title: "Zero Forgetting",
        desc: "Days later in a fresh session, the agent calls exomind recall first and respects every pinned rule.",
      },
    ],
    videoPlay: "Watch Agent Workflow",
    videoPause: "Pause",
    videoBadge: "EN Audio · 1080p",
  },
} as const;

export function AgentIntegrationSection({ lang }: AgentIntegrationSectionProps) {
  const [activeKey, setActiveKey] = useState<AgentKey>("claude");
  const [copied, setCopied] = useState(false);

  const t = COPY[lang];
  const agent = AGENTS.find((a) => a.key === activeKey) ?? AGENTS[0];
  const videoSrc = `/exomind/media/exomind-agents-${lang}.mp4`;
  const posterSrc = `/exomind/media/agents-poster-${lang}.jpg`;

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(agent.prompt[lang]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <motion.section
      id="agents"
      aria-labelledby="exomind-agents-title"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="bg-[#090A0D] text-[#F9FAFB] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1200px] px-6 sm:px-10">
        {/* Header */}
        <div className="max-w-[700px] mb-10">
          <h2
            id="exomind-agents-title"
            className="text-[clamp(2rem,4.2vw,3.2rem)] font-extrabold tracking-[-0.04em] leading-[1.06] text-[#FFFFFF]"
          >
            {t.heading}
          </h2>
          <p className="mt-4 text-[1.02rem] leading-[1.68] text-[#9CA3AF]">
            {t.sub}
          </p>
        </div>

        {/* 6-Agent Selector Bar with Authentic Logos + layoutId spring */}
        <div
          role="tablist"
          aria-label="Select AI coding agent"
          className="flex flex-wrap gap-2 mb-6"
        >
          {AGENTS.map((item) => {
            const active = item.key === activeKey;
            return (
              <motion.button
                key={item.key}
                role="tab"
                type="button"
                aria-selected={active}
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 420, damping: 28 }}
                onClick={() => {
                  setActiveKey(item.key);
                  setCopied(false);
                }}
                className={`relative inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full border text-[0.84rem] font-bold transition-colors cursor-pointer ${
                  active
                    ? "border-[#FFFFFF] text-[#0A0B0E]"
                    : "border-white/[0.14] bg-[#11131A] text-[#D1D5DB] hover:border-white/[0.35] hover:text-[#FFFFFF]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="exomind-agent-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 bg-[#FFFFFF] rounded-full"
                  />
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.logo}
                  alt=""
                  width={18}
                  height={18}
                  className={`relative z-10 h-[18px] w-[18px] object-contain ${
                    active ? "" : "brightness-0 invert"
                  }`}
                />
                <span className="relative z-10">{item.name}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Tailored Prompt Box + Embedded Behind-the-Scenes Video */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 7 cols: 1-Click Copy Tailored Prompt */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="lg:col-span-7 border border-white/[0.12] bg-[#0F1117] text-[#F9FAFB] rounded-[12px] overflow-hidden flex flex-col justify-between"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-[#141720] border-b border-white/[0.08]">
              <div className="inline-flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-[#D4A359]" />
                <span className="text-[0.84rem] font-bold text-[#FFFFFF]">{agent.name}</span>
                <span
                  className="text-[0.7rem] text-[#9CA3AF] border border-white/[0.12] px-2 py-0.5 rounded-full"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  {t.targetLabel} {agent.configTarget}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCopyPrompt}
                className="inline-flex items-center gap-1.5 bg-[#FFFFFF] hover:bg-[#E5E7EB] text-[#0A0B0E] font-bold text-[0.76rem] px-3.5 py-1.5 rounded-full transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#059669]" />
                    <span className="text-[#059669]">{t.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{t.copyPrompt}</span>
                  </>
                )}
              </button>
            </div>

            <pre
              className="m-0 p-5 sm:p-6 text-[0.84rem] leading-[1.75] text-[#E5E7EB] whitespace-pre-wrap flex-1"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              {agent.prompt[lang]}
            </pre>
          </motion.div>

          {/* Right 5 cols: Pro Agent Workflow Video Player */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="lg:col-span-5 border border-white/[0.12] bg-[#0F1117] rounded-[12px] overflow-hidden flex flex-col justify-center"
          >
            <ExoMindVideoPlayer
              key={videoSrc}
              src={videoSrc}
              poster={posterSrc}
              defaultDuration={88}
              playLabel={t.videoPlay}
              pauseLabel={t.videoPause}
              replayLabel={lang === "tr" ? "Tekrar İzle" : "Watch Again"}
              badgeText={t.videoBadge}
              compact
              className="w-full"
            />
          </motion.div>
        </div>

        {/* Visual "Arka Planda Ne Oluyor?" 3-Step Strip */}
        <div className="mt-12 pt-8 border-t border-white/[0.1]">
          <div className="text-[0.82rem] font-extrabold uppercase tracking-[0.06em] text-[#9CA3AF] mb-5">
            {t.behindHeading}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.steps.map((s) => (
              <div key={s.num} className="space-y-1.5">
                <div
                  className="text-[0.74rem] font-bold text-[#60A5FA]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  {s.num}
                </div>
                <h3 className="text-[1rem] font-bold text-[#FFFFFF]">{s.title}</h3>
                <p className="text-[0.86rem] leading-[1.6] text-[#9CA3AF] m-0">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
