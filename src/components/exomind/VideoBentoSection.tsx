"use client";

import React from "react";
import { Lock } from "lucide-react";
import type { Lang } from "./exomindData";

interface VideoBentoSectionProps {
  lang: Lang;
}

const BENTO_COPY = {
  tr: {
    eyebrow: "BELLEK MİMARİSİ",
    heading: "Dört mekanikle çalışan bellek kapısı.",
    sub: "Her bellek kartı anlam uyumu, nedensel bağlantı ve zaman tazeliğine göre puanlanır; yalnızca token bütçesine sığan en yüksek sinyal bağlama girer.",
    tileA: {
      tag: "EBBINGHAUS + PEKİŞTİRME",
      title: "Sinyal güçlenir, gürültü geri çekilir.",
      desc: "Tek seferlik sohbet detayları gerçek saat akışıyla düşük önceliğe iner. Oturumlar boyunca tekrar başvurulan kararlar her erişimde kalıcılık kazanır.",
    },
    tileB: {
      tag: "SABİT KURAL ŞERİDİ",
      title: "Değişmez kurallar ayrı şeritte sabitlenir.",
      desc: "Rules.md içindeki kısıtlar zaman bozunmasından muaf tutulur (B_rule ≤ 250 token). Bir karar değiştiğinde supersede komutu eski kuralı arşivleyerek çelişkiyi kapatır.",
      ruleBadge: "SABİT · ω=5.0",
      ruleText: "Üretimde daima PostgreSQL kullan.",
      cmdLine: 'exomind supersede rule-01 "PostgreSQL 16 + PgBouncer"',
      statusLine: "Rules.md <-> memory.sqlite senkron · eski kayıt arşivlendi",
    },
    tileC: {
      tag: "ÜÇ EKSENLİ ŞEFFAF SKOR",
      title: "Her hatırlama kararının puanı görünür.",
      desc: "Her seçilen kart üç eksendeki katkı payını (η_sem + η_graph + η_temp = 1) doğrudan raporlar.",
      bars: [
        { label: "Anlam Uyumu (η_sem)", pct: 57.9, color: "#2563EB" },
        { label: "Nedensel Graf (η_graph)", pct: 25.9, color: "#D4A359" },
        { label: "Zaman Tazeliği (η_temp)", pct: 16.2, color: "#334155" },
      ],
    },
    tileD: {
      tag: "NEDENSEL KAVRAM GRAFI (PPR)",
      title: "Ayrı oturumlardaki kararları birbirine bağlar.",
      desc: "Sorgu varlıklarından başlatılan seyrek CSR PPR (t_i < t_q), farklı oturumlardaki ilişkili kararları ortaya çıkarır ve standart vektör aramasına göre +0.1876 MRR artışı sağlar.",
    },
  },
  en: {
    eyebrow: "MEMORY ARCHITECTURE",
    heading: "A memory gate built on four mechanics.",
    sub: "Every memory card is scored across meaning, causal links, and recency. Only the highest-ranked context within your token budget enters the prompt.",
    tileA: {
      tag: "EBBINGHAUS + REINFORCEMENT",
      title: "Reused knowledge strengthens; noise fades.",
      desc: "One-off chat chatter decays as wall-clock hours pass. Decisions referenced across sessions gain stability with every recall.",
    },
    tileB: {
      tag: "PINNED RULE LANE",
      title: "Invariant rules stay pinned in a dedicated lane.",
      desc: "Constraints in Rules.md are exempt from decay (B_rule ≤ 250 tokens). When a decision changes, exomind supersede retires the old entry with an audit trail.",
      ruleBadge: "PINNED · ω=5.0",
      ruleText: "Always use PostgreSQL in production.",
      cmdLine: 'exomind supersede rule-01 "PostgreSQL 16 + PgBouncer"',
      statusLine: "Rules.md <-> memory.sqlite synced · prior rule archived",
    },
    tileC: {
      tag: "THREE-AXIS ATTRIBUTION",
      title: "Every recall exposes its exact score breakdown.",
      desc: "Every recalled card reports its exact normalized share across all three scoring axes (η_sem + η_graph + η_temp = 1).",
      bars: [
        { label: "Semantic Match (η_sem)", pct: 57.9, color: "#2563EB" },
        { label: "Causal Graph (η_graph)", pct: 25.9, color: "#D4A359" },
        { label: "Recency Decay (η_temp)", pct: 16.2, color: "#334155" },
      ],
    },
    tileD: {
      tag: "CAUSAL CONCEPT GRAPH (PPR)",
      title: "Links related decisions across separate sessions.",
      desc: "Sparse CSR Personalized PageRank (t_i < t_q) walks shared project entities to surface related prior decisions, delivering +0.1876 MRR over semantic-only RAG.",
    },
  },
} as const;

export function VideoBentoSection({ lang }: VideoBentoSectionProps) {
  const t = BENTO_COPY[lang];

  return (
    <section
      id="architecture"
      aria-labelledby="exomind-bento-title"
      className="scroll-mt-16 bg-[#F8F9FB] text-[#0B0D12] py-14 sm:py-20 lg:py-28 border-t border-[#E5E7EB]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-10">
        <div className="max-w-[680px] mb-8 sm:mb-12">
          <p
            className="text-[0.72rem] font-semibold tracking-[0.08em] text-[#2563EB] mb-3"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            {t.eyebrow}
          </p>
          <h2
            id="exomind-bento-title"
            className="text-[clamp(2rem,4vw,3.1rem)] font-extrabold tracking-[-0.04em] leading-[1.06] text-[#0B0D12] text-balance"
          >
            {t.heading}
          </h2>
          <p className="mt-3.5 text-[1rem] leading-[1.68] text-[#4B5563]">
            {t.sub}
          </p>
        </div>

        {/* Asymmetric 12-Col Architectural Grid (static editorial tiles, zero gimmicks) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* TILE 1: 7-col Decay Loop Visual (uncropped 16:9 top stage on mobile, full-bleed overlay on sm+) */}
          <article className="lg:col-span-7 relative sm:min-h-[360px] rounded-[10px] overflow-hidden bg-[#0B0D12] text-[#FFFFFF] flex flex-col sm:justify-end border border-[#0B0D12]">
            <div className="relative aspect-video w-full sm:aspect-auto sm:absolute sm:inset-0 bg-[#0B0D12]">
              <video
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                poster="/exomind/media/decay-poster.jpg"
                src="/exomind/media/decay-loop.mp4"
                aria-hidden="true"
                className="h-full w-full object-contain sm:object-cover opacity-90 sm:opacity-80"
              />
              <div
                aria-hidden="true"
                className="hidden sm:block absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(11,13,18,0.18) 0%, rgba(11,13,18,0.52) 48%, rgba(11,13,18,0.95) 100%)",
                }}
              />
            </div>
            <div className="relative z-10 p-5 sm:p-8 max-w-[48ch] space-y-2 border-t border-white/[0.08] sm:border-t-0">
              <div
                className="text-[0.7rem] font-semibold tracking-[0.08em] text-[#60A5FA]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {t.tileA.tag}
              </div>
              <h3 className="text-[1.35rem] sm:text-[1.7rem] font-extrabold tracking-[-0.03em] leading-[1.14]">
                {t.tileA.title}
              </h3>
              <p className="text-[0.88rem] sm:text-[0.9rem] leading-[1.64] text-[#D1D5DB] m-0">
                {t.tileA.desc}
              </p>
            </div>
          </article>

          {/* TILE 2: 5-col Pinned Rule Lane & Supersede Spec (replaces fake 30-day mini-game) */}
          <article className="lg:col-span-5 rounded-[10px] bg-[#FFFFFF] border border-[#E5E7EB] hover:border-[#D1D5DB] transition-colors duration-150 p-5 sm:p-8 flex flex-col justify-between gap-5 sm:gap-6">
            <div className="space-y-2.5">
              <div
                className="text-[0.7rem] font-semibold tracking-[0.08em] text-[#8C6220]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {t.tileB.tag}
              </div>
              <h3 className="text-[1.45rem] font-extrabold tracking-[-0.03em] leading-[1.15] text-[#0B0D12]">
                {t.tileB.title}
              </h3>
              <p className="text-[0.9rem] leading-[1.64] text-[#4B5563] m-0">
                {t.tileB.desc}
              </p>
            </div>

            {/* Authentic Rules.md + Supersede CLI Snapshot */}
            <div className="space-y-2.5">
              <div className="border border-[#D4A359]/45 bg-[#FAF6EE] rounded-[6px] px-3.5 py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Lock className="h-3.5 w-3.5 text-[#8C6220] shrink-0" />
                  <span className="text-[0.82rem] font-semibold leading-[1.4] text-[#0B0D12]">
                    {t.tileB.ruleText}
                  </span>
                </div>
                <span
                  className="text-[0.68rem] font-bold text-[#8C6220] shrink-0"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  {t.tileB.ruleBadge}
                </span>
              </div>

              <div
                className="rounded-[6px] bg-[#0B0D12] border border-[#1F2430] p-3.5 text-[0.74rem] leading-[1.6] text-[#E5E7EB] space-y-1.5"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                <div className="whitespace-pre-wrap break-words">
                  <span className="text-[#60A5FA] mr-1.5 select-none">$</span>
                  <code>{t.tileB.cmdLine}</code>
                </div>
                <div className="text-[#D4A359] text-[0.7rem] leading-[1.5]">
                  {t.tileB.statusLine}
                </div>
              </div>
            </div>
          </article>

          {/* TILE 3: 5-col Verified 3-Axis Attribution Breakdown */}
          <article className="lg:col-span-5 rounded-[10px] bg-[#FFFFFF] border border-[#E5E7EB] hover:border-[#D1D5DB] transition-colors duration-150 p-5 sm:p-8 flex flex-col justify-between gap-5 sm:gap-6">
            <div className="space-y-2.5">
              <div
                className="text-[0.7rem] font-semibold tracking-[0.08em] text-[#2563EB]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {t.tileC.tag}
              </div>
              <h3 className="text-[1.45rem] font-extrabold tracking-[-0.03em] leading-[1.15] text-[#0B0D12]">
                {t.tileC.title}
              </h3>
              <p className="text-[0.9rem] leading-[1.64] text-[#4B5563] m-0">
                {t.tileC.desc}
              </p>
            </div>

            <div className="space-y-3.5">
              {t.tileC.bars.map((bar) => (
                <div key={bar.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[0.8rem] font-semibold text-[#0B0D12]">
                    <span>{bar.label}</span>
                    <span
                      className="tabular-nums text-[#4B5563]"
                      style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                    >
                      {lang === "tr" ? `%${bar.pct}` : `${bar.pct}%`}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#ECEEF2] rounded-[2px] overflow-hidden">
                    <div
                      style={{ width: `${bar.pct}%`, backgroundColor: bar.color }}
                      className="h-full rounded-[2px]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>

          {/* TILE 4: 7-col Causal Graph Loop Visual (uncropped 16:9 top stage on mobile, full-bleed overlay on sm+) */}
          <article className="lg:col-span-7 relative sm:min-h-[360px] rounded-[10px] overflow-hidden bg-[#0B0D12] text-[#FFFFFF] flex flex-col sm:justify-end border border-[#0B0D12]">
            <div className="relative aspect-video w-full sm:aspect-auto sm:absolute sm:inset-0 bg-[#0B0D12]">
              <video
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                poster="/exomind/media/graph-ppr-poster.jpg"
                src="/exomind/media/graph-ppr-loop.mp4"
                aria-hidden="true"
                className="h-full w-full object-contain sm:object-cover opacity-90 sm:opacity-80"
              />
              <div
                aria-hidden="true"
                className="hidden sm:block absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(11,13,18,0.18) 0%, rgba(11,13,18,0.52) 48%, rgba(11,13,18,0.95) 100%)",
                }}
              />
            </div>
            <div className="relative z-10 p-5 sm:p-8 max-w-[48ch] space-y-2 border-t border-white/[0.08] sm:border-t-0">
              <div
                className="text-[0.7rem] font-semibold tracking-[0.08em] text-[#D4A359]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {t.tileD.tag}
              </div>
              <h3 className="text-[1.35rem] sm:text-[1.7rem] font-extrabold tracking-[-0.03em] leading-[1.14]">
                {t.tileD.title}
              </h3>
              <p className="text-[0.88rem] sm:text-[0.9rem] leading-[1.64] text-[#D1D5DB] m-0">
                {t.tileD.desc}
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
