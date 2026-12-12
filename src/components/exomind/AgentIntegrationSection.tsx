"use client";

import React, { useRef, useState } from "react";
import { motion } from "motion/react";
import { Check, Copy, Pause, Play, Sparkles, Volume2, VolumeX } from "lucide-react";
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
    configTarget: "CLAUDE.md",
    prompt: {
      tr: `Bu projeye ExoMind'ı kalıcı bilişsel bellek olarak kur ve bağla:
1. Terminalde \`pip install exomind\` komutunu çalıştır.
2. Proje kökünde \`exomind init\` ile \`.exomind/\` çalışma alanını oluştur; proje kurallarımızı \`Rules.md\` dosyasına kilitle.
3. \`CLAUDE.md\` içine şu kuralı ekle: Her yeni oturumda yanıt vermeden önce \`exomind recall "<konu>"\` ile ilgili anıları ve sabit kuralları yükle; önemli kararları \`exomind remember\` ile kaydet.`,
      en: `Install and wire ExoMind as persistent cognitive memory for this project:
1. Run \`pip install exomind\` in the terminal.
2. Initialize \`.exomind/\` via \`exomind init\` and pin our invariant project constraints in \`Rules.md\`.
3. Update \`CLAUDE.md\`: at the start of every session, run \`exomind recall "<topic>"\` before answering and persist key architectural decisions with \`exomind remember\`.`,
    },
  },
  {
    key: "openai",
    name: "ChatGPT / Codex",
    logo: "/exomind/logos/openai.svg",
    configTarget: "AGENTS.md",
    prompt: {
      tr: `Bu projede kalıcı hafıza için ExoMind kurulumunu tamamla:
1. \`pip install exomind\` ile kütüphaneyi kur.
2. \`exomind init\` çalıştırarak \`.exomind/<proje>/\` dizinini (Core.md, Rules.md, Goals.md) hazırla.
3. \`AGENTS.md\` dosyasına her görev başında \`exomind recall\` ile kilitli kuralları ve geçmiş bağlamı okuma, görev sonunda \`exomind remember\` ile önemli çıktıları kaydetme talimatını ekle.`,
      en: `Set up ExoMind as persistent project memory for Codex:
1. Install the package with \`pip install exomind\`.
2. Run \`exomind init\` to create \`.exomind/<project>/\` (Core.md, Rules.md, Goals.md).
3. Add a rule to \`AGENTS.md\` instructing the agent to run \`exomind recall\` before starting each task and save verified decisions with \`exomind remember\`.`,
    },
  },
  {
    key: "hermes",
    name: "Hermes Agent",
    logo: "/exomind/logos/hermes.svg",
    configTarget: "~/.hermes/config.yaml",
    prompt: {
      tr: `Hermes Agent ortamıma ExoMind bilişsel belleğini entegre et:
1. \`pip install exomind\` kurulumunu yap ve proje klasöründe \`exomind init\` çalıştır.
2. \`~/.hermes/config.yaml\` çalışma protokolüne oturum açılışında \`exomind recall\`, kritik karar sonrası \`exomind remember\` çağrısı yapan bellek kancasını ekle.
3. Kurulumu \`exomind status\` ile doğrula.`,
      en: `Integrate ExoMind cognitive memory into my Hermes Agent setup:
1. Run \`pip install exomind\` and initialize \`.exomind/\` with \`exomind init\`.
2. Wire \`~/.hermes/config.yaml\` so Hermes queries \`exomind recall\` at session start and stores key decisions via \`exomind remember\`.
3. Verify the workspace with \`exomind status\`.`,
    },
  },
  {
    key: "grok",
    name: "Grok",
    logo: "/exomind/logos/grok.svg",
    configTarget: "System Prompt / CLI",
    prompt: {
      tr: `Bu proje boyunca ExoMind bellek akışını kullanmanı istiyorum:
1. Yerel ortamda \`pip install exomind && exomind init\` çalıştırarak \`.exomind/\` klasörünü hazırladım.
2. Her yeni sohbette benden \`exomind recall "<konu>"\` çıktısını iste veya araç erişimin varsa doğrudan çalıştır; \`Rules.md\` içindeki sabit kuralları asla çiğneme.
3. Önemli kararların sonunda kaydetmem için tek satırlık \`exomind remember "..."\` komutu öner.`,
      en: `Use ExoMind as our persistent memory workflow for this project:
1. Local workspace is initialized via \`pip install exomind && exomind init\` under \`.exomind/\`.
2. Before answering new-session questions, run (or request) \`exomind recall "<topic>"\` and strictly respect all pinned constraints in \`Rules.md\`.
3. At the end of key decisions, emit a one-line \`exomind remember "..."\` command to persist them.`,
    },
  },
  {
    key: "deepseek",
    name: "DeepSeek",
    logo: "/exomind/logos/deepseek.svg",
    configTarget: "System Prompt / API",
    prompt: {
      tr: `Bu projede ExoMind ile bütçeli uzun dönem hafıza kullanıyoruz:
1. \`pip install exomind\` ve \`exomind init\` ile proje hafızası \`.exomind/\` altında oluşturuldu.
2. Yanıt üretirken önce \`exomind recall\` tarafından getirilen kilitli kurallara (Rules.md) ve ilişkili kartlara uy.
3. Yeni bir mimari kısıt belirlediğimizde \`exomind remember "KURAL: ..."\` kaydı üret.`,
      en: `We use ExoMind for budgeted long-term memory in this project:
1. Project memory lives in \`.exomind/\` via \`pip install exomind && exomind init\`.
2. Ground every response in the pinned \`Rules.md\` constraints and top recalled cards from \`exomind recall\`.
3. Whenever we agree on a new invariant, output an \`exomind remember "RULE: ..."\` entry to lock it.`,
    },
  },
  {
    key: "opencode",
    name: "OpenCode",
    logo: "/exomind/logos/opencode.svg",
    configTarget: ".opencode/instructions.md",
    prompt: {
      tr: `OpenCode çalışma alanıma ExoMind'ı bağla:
1. \`pip install exomind\` kur ve \`exomind init\` ile \`.exomind/<proje>/\` klasörünü oluştur.
2. \`.opencode/instructions.md\` dosyasına şu akışı yaz: Yeni görevlerde önce \`exomind recall\` ile ilgili hafızayı ve sabit kuralları çek; tamamlanan kararları \`exomind remember\` ile kaydet.`,
      en: `Wire ExoMind into my OpenCode workspace:
1. Run \`pip install exomind\` and initialize \`.exomind/<project>/\` with \`exomind init\`.
2. Add to \`.opencode/instructions.md\`: query \`exomind recall\` before starting tasks to load pinned rules and relevant context, and persist major decisions via \`exomind remember\`.`,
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
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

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

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.muted = muted;
      void v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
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

          {/* Right 5 cols: Sleek Agent Workflow Video Player */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="lg:col-span-5 border border-white/[0.12] bg-[#0F1117] rounded-[12px] overflow-hidden flex flex-col"
          >
            <div className="relative aspect-video w-full bg-[#0A0B0E] flex-1">
              <video
                key={videoSrc}
                ref={videoRef}
                playsInline
                muted={muted}
                preload="metadata"
                poster={posterSrc}
                src={videoSrc}
                onClick={togglePlay}
                onEnded={() => setPlaying(false)}
                className="h-full w-full object-cover cursor-pointer"
              />
              {!playing && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={t.videoPlay}
                  className="absolute inset-0 flex items-center justify-center bg-[#040507]/35 hover:bg-[#040507]/20 transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5 bg-[#FFFFFF] text-[#0A0B0E] font-bold text-[0.82rem] px-5 py-2.5 rounded-full shadow-lg">
                    <Play className="h-3.5 w-3.5 fill-current text-[#2563EB]" />
                    <span>{t.videoPlay}</span>
                  </span>
                </button>
              )}
            </div>

            <div
              className="px-4 py-2.5 bg-[#141720] border-t border-white/[0.08] flex items-center justify-between text-[0.72rem] text-[#9CA3AF]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex items-center gap-1 text-[#FFFFFF] hover:text-[#60A5FA] cursor-pointer"
                >
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{playing ? t.videoPause : t.videoPlay}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (videoRef.current) {
                      videoRef.current.muted = !muted;
                    }
                    setMuted((m) => !m);
                  }}
                  aria-label={muted ? "Unmute" : "Mute"}
                  className="text-[#9CA3AF] hover:text-[#FFFFFF] cursor-pointer ml-1"
                >
                  {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </button>
              </div>
              <span>{t.videoBadge}</span>
            </div>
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
