"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { Check, Copy, Download, Info } from "lucide-react";
import {
  ABLATION_ARMS,
  BENCHMARK_META,
  BUDGET_SENSITIVITY,
  CONTRADICTION_ARMS,
  H1B_SUMMARY,
  PAIRWISE_COMPARISONS,
  type Lang,
} from "./exomindData";

interface BenchmarkLedgerProps {
  lang: Lang;
}

type BenchTab = "ablation" | "cr" | "budget";

const BIBTEX = `@inproceedings{yildiz2026cogmem,
  title     = {CogMem-MCDM: Cognitive-Inspired Multi-Criteria Decision Making Memory Architecture for Budgeted Long-Term LLM Conversations},
  author    = {Y{\\i}ld{\\i}z, Cem},
  year      = {2026},
  note      = {T{\\"U}B{\\.I}TAK 2209-A Research Project, Eski{\\c{s}}ehir Osmangazi University}
}`;

const LEDGER_COPY = {
  tr: {
    index: "05 / 05 · DOĞRULANMIŞ DENEY DEFTERİ · statistical_summary.json",
    title: "Kanıtlanmış",
    titleItalic: "istatistiksel",
    titleEnd: "sonuçlar.",
    subtitle:
      "%80 hold-out test kümesi (N=464 bağımsız diyalog, 3.257 sorgu, 3 tohum). Eşleştirilmiş Wilcoxon testi (α = 0.05), Holm-Bonferroni düzeltmesi ve 1.000 yinelemeli %95 Bootstrap güven aralığı.",
    tabs: {
      ablation: "5 Kollu Ablasyon",
      cr: "Dışsal CR% (7B–8B)",
      budget: "Bütçe Pareto (500..2000)",
    },
    honestTitle: "Dürüst Bilimsel Not",
    ablationNote:
      "Arm 4, Arm 2'ye (Yalnız Semantik) kıyasla MRR'de +0.1876 anlamlı kazanç sağlar (p_holm = 3.08e-55, r_rb = +0.896). Arm 4 vs Arm 3 (+0.0009 MRR, p_holm = 0.2788) istatistiksel olarak anlamlı değildir; birincil sıçrama nedensel PPR grafından gelir, Ebbinghaus kanalı MRR'yi düşürmeden açıklanabilir zamansal pay (η_temp = %16.18) ekler.",
    crNote:
      "Arm 5 harici kural çelişkisini her iki dondurulmuş modelde tutarlı biçimde düşürür: Llama-3-8B -6.11 pp (%68.75 → %62.64), Qwen-2.5-7B -5.69 pp (%76.94 → %71.25), havuzlanmış -5.90 pp. Ancak N=40 bağımsız diyalogda α=0.05 eşiği aşılmaz (p_raw = 0.2352, p_holm = 0.7055, FAIL_TO_REJECT_H0b).",
    budgetNote:
      "Sıkı B=500 bütçesinde havuzlanmış TCR %46.28'e çıkarken Arm 4, 0.8568 MRR ve 0.9521 Recall@5'i korur (0 bütçe ihlali / 65.140 satır). Uzun ufuklu LoCoMo'da B=1000 ile TCR %94.77'dir.",
    paperTitle: "TÜBİTAK 2209-A Tam Bildiri (IEEE PDF)",
    paperCta: "PDF İndir (259 KB)",
    bibCta: "BibTeX Kopyala",
    bibDone: "BibTeX Kopyalandı",
  },
  en: {
    index: "05 / 05 · VERIFIED BENCHMARK LEDGER · statistical_summary.json",
    title: "Verified",
    titleItalic: "statistical",
    titleEnd: "evidence.",
    subtitle:
      "80% hold-out test split (N=464 independent dialogues, 3,257 queries, 3 seeds). Paired Wilcoxon signed-rank tests (α = 0.05), Holm-Bonferroni correction, and 1,000-iteration 95% Bootstrap CIs.",
    tabs: {
      ablation: "5-Arm Ablation",
      cr: "External CR% (7B–8B)",
      budget: "Budget Pareto (500..2000)",
    },
    honestTitle: "Honest Scientific Note",
    ablationNote:
      "Arm 4 achieves +0.1876 MRR over Arm 2 (Semantic-Only) (p_holm = 3.08e-55, r_rb = +0.896). Arm 4 vs Arm 3 (+0.0009 MRR, p_holm = 0.2788) is non-significant; the causal PPR graph drives the primary gain while Ebbinghaus adds explainable temporal attribution (η_temp = 16.18%) without hurting MRR.",
    crNote:
      "Arm 5 consistently lowers external rule contradictions across both frozen local 7B–8B models: Llama-3-8B -6.11 pp (68.75% → 62.64%), Qwen-2.5-7B -5.69 pp (76.94% → 71.25%), pooled -5.90 pp. However, at N=40 independent dialogues the paired test does not cross α=0.05 (p_raw = 0.2352, p_holm = 0.7055, FAIL_TO_REJECT_H0b).",
    budgetNote:
      "At tight B=500, pooled overall TCR reaches 46.28% while Arm 4 retains 0.8568 MRR and 0.9521 Recall@5 (0 violations / 65,140 rows). Long-horizon LoCoMo achieves 94.77% TCR at B=1000.",
    paperTitle: "TÜBİTAK 2209-A Full Paper (IEEE PDF)",
    paperCta: "Download PDF (259 KB)",
    bibCta: "Copy BibTeX",
    bibDone: "BibTeX Copied",
  },
} as const;

export function BenchmarkLedger({ lang }: BenchmarkLedgerProps) {
  const [tab, setTab] = useState<BenchTab>("ablation");
  const [selectedBudget, setSelectedBudget] = useState<500 | 1000 | 1500 | 2000>(1000);
  const [bibCopied, setBibCopied] = useState(false);

  const t = LEDGER_COPY[lang];
  const activeBudgetData =
    BUDGET_SENSITIVITY.find((b) => b.budget === selectedBudget) ?? BUDGET_SENSITIVITY[1];

  const handleCopyBib = async () => {
    try {
      await navigator.clipboard.writeText(BIBTEX);
      setBibCopied(true);
      setTimeout(() => setBibCopied(false), 1800);
    } catch {
      setBibCopied(false);
    }
  };

  return (
    <section
      id="benchmarks"
      aria-labelledby="exomind-bench-title"
      className="border-b border-white/[0.09] bg-[#050608] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3">
            <div
              className="text-[0.7rem] tracking-[0.14em] uppercase text-[#D4A359]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              {t.index}
            </div>
            <h2
              id="exomind-bench-title"
              className="text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[1.02] tracking-[-0.025em] text-[#F3F4F6] font-normal"
              style={{ fontFamily: "var(--font-exomind-serif), Georgia, serif" }}
            >
              {t.title} <em className="italic text-[#D4A359]">{t.titleItalic}</em>{" "}
              {t.titleEnd}
            </h2>
          </div>
          <p className="text-[0.9rem] text-[#9CA3AF] max-w-[50ch] leading-[1.68]">
            {t.subtitle}
          </p>
        </div>

        {/* Morphing layoutId Ledger Tabs */}
        <div
          role="tablist"
          aria-label="ExoMind Benchmark Ledger"
          className="inline-flex flex-wrap gap-1 mb-8 border-b border-white/[0.12] w-full pb-2"
        >
          {(
            [
              { id: "ablation", label: t.tabs.ablation },
              { id: "cr", label: t.tabs.cr },
              { id: "budget", label: t.tabs.budget },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`relative px-4 py-2 text-[0.76rem] transition-colors cursor-pointer ${
                  active ? "text-[#F3F4F6] font-semibold" : "text-[#6B7280] hover:text-[#E5E7EB]"
                }`}
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {active && (
                  <motion.span
                    layoutId="exomind-ledger-tab"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 -bottom-[9px] h-[2px] bg-[#D4A359]"
                  />
                )}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: 5-ARM ABLATION LEDGER */}
        {tab === "ablation" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 border-y border-white/[0.09] divide-y md:divide-y-0 md:divide-x divide-white/[0.09]">
              <div className="py-5 md:pr-6">
                <div
                  className="text-[0.66rem] uppercase tracking-[0.1em] text-[#34D399]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  ARM 4 VS ARM 2 (MRR)
                </div>
                <div
                  className="mt-1.5 text-[1.6rem] text-[#F3F4F6] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  +{PAIRWISE_COMPARISONS.arm4VsArm2.meanDiff.toFixed(4)}
                </div>
                <div
                  className="mt-1 text-[0.7rem] text-[#9CA3AF] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  p_holm = 3.08e-55 · r_rb = +0.896
                </div>
              </div>
              <div className="py-5 md:px-6">
                <div
                  className="text-[0.66rem] uppercase tracking-[0.1em] text-[#93C5FD]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  LOCOMO LONG-HORIZON
                </div>
                <div
                  className="mt-1.5 text-[1.6rem] text-[#F3F4F6] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  94.77% TCR
                </div>
                <div
                  className="mt-1 text-[0.7rem] text-[#9CA3AF] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  LoCoMo MRR 0.4073 vs Arm 2 0.3263
                </div>
              </div>
              <div className="py-5 md:pl-6">
                <div
                  className="text-[0.66rem] uppercase tracking-[0.1em] text-[#D4A359]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  BUDGET SAFETY &amp; LATENCY
                </div>
                <div
                  className="mt-1.5 text-[1.6rem] text-[#F3F4F6] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  19.83 ms
                </div>
                <div
                  className="mt-1 text-[0.7rem] text-[#9CA3AF] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  {BENCHMARK_META.budgetViolations} /{" "}
                  {BENCHMARK_META.nAblationRows.toLocaleString("en-US")} violations
                </div>
              </div>
            </div>

            {/* Swiss-style borderless horizontal hairline ledger */}
            <div className="overflow-x-auto">
              <div className="min-w-[680px]">
                <div
                  className="grid grid-cols-12 gap-4 border-b border-white/[0.14] pb-3 text-[0.66rem] uppercase tracking-[0.1em] text-[#6B7280]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  <div className="col-span-4">Arm</div>
                  <div className="col-span-4">Overall MRR [95% CI]</div>
                  <div className="col-span-2">Recall@5</div>
                  <div className="col-span-2 text-right">Latency</div>
                </div>
                <div className="divide-y divide-white/[0.08]">
                  {ABLATION_ARMS.map((arm) => {
                    const isArm4 = arm.armId === "arm4";
                    return (
                      <div
                        key={arm.armId}
                        className={`grid grid-cols-12 gap-4 items-center py-4 ${
                          isArm4 ? "bg-white/[0.025]" : ""
                        }`}
                      >
                        <div className="col-span-4">
                          <div
                            className={`text-[0.88rem] ${
                              isArm4 ? "text-[#D4A359] font-semibold" : "text-[#F3F4F6]"
                            }`}
                          >
                            {arm.label[lang]}
                          </div>
                          {arm.etaSem > 0 && (
                            <div
                              className="mt-1 text-[0.65rem] text-[#6B7280] tabular-nums"
                              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                            >
                              η_s {(arm.etaSem * 100).toFixed(1)}% · η_t{" "}
                              {(arm.etaTemp * 100).toFixed(1)}% · η_g{" "}
                              {(arm.etaGraph * 100).toFixed(1)}%
                            </div>
                          )}
                        </div>
                        <div className="col-span-4 space-y-1.5">
                          <div
                            className="flex justify-between text-[0.76rem] tabular-nums"
                            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                          >
                            <span className={isArm4 ? "text-[#D4A359] font-semibold" : "text-[#F3F4F6]"}>
                              {arm.mrr.mean.toFixed(4)}
                            </span>
                            <span className="text-[0.66rem] text-[#6B7280]">
                              [{arm.mrr.ciLow.toFixed(4)}, {arm.mrr.ciHigh.toFixed(4)}]
                            </span>
                          </div>
                          <div className="h-[3px] w-full bg-white/[0.08] overflow-hidden">
                            <div
                              style={{ width: `${arm.mrr.mean * 100}%` }}
                              className={`h-full ${isArm4 ? "bg-[#D4A359]" : "bg-[#93C5FD]"}`}
                            />
                          </div>
                        </div>
                        <div
                          className="col-span-2 text-[0.76rem] text-[#34D399] tabular-nums"
                          style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                        >
                          {arm.recallAt5.mean.toFixed(4)}
                        </div>
                        <div
                          className="col-span-2 text-right text-[0.76rem] text-[#9CA3AF] tabular-nums"
                          style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                        >
                          {arm.latencyMs.mean.toFixed(2)} ms
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="border-l-2 border-[#D4A359] pl-4 py-1 flex gap-3 text-[0.84rem] text-[#9CA3AF] leading-[1.68]">
              <Info className="h-4 w-4 text-[#D4A359] shrink-0 mt-1" />
              <p className="m-0">
                <strong className="text-[#F3F4F6] font-medium mr-1.5">{t.honestTitle}:</strong>
                {t.ablationNote}
              </p>
            </div>
          </div>
        )}

        {/* TAB 2: EXTERNAL CR% */}
        {tab === "cr" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 border-y border-white/[0.09] divide-y md:divide-y-0 md:divide-x divide-white/[0.09]">
              <div className="py-5 md:pr-6">
                <div
                  className="text-[0.66rem] uppercase tracking-[0.1em] text-[#93C5FD]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  LLAMA3:8B (ARM 4 → ARM 5)
                </div>
                <div
                  className="mt-1.5 text-[1.45rem] text-[#F3F4F6] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  68.75% → 62.64%
                </div>
                <div
                  className="mt-1 text-[0.7rem] text-[#34D399] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  Δ = {H1B_SUMMARY.llamaDiffPp.toFixed(2)} pp
                </div>
              </div>
              <div className="py-5 md:px-6">
                <div
                  className="text-[0.66rem] uppercase tracking-[0.1em] text-[#D4A359]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  QWEN2.5:7B (ARM 4 → ARM 5)
                </div>
                <div
                  className="mt-1.5 text-[1.45rem] text-[#F3F4F6] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  76.94% → 71.25%
                </div>
                <div
                  className="mt-1 text-[0.7rem] text-[#34D399] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  Δ = {H1B_SUMMARY.qwenDiffPp.toFixed(2)} pp
                </div>
              </div>
              <div className="py-5 md:pl-6">
                <div
                  className="text-[0.66rem] uppercase tracking-[0.1em] text-[#9CA3AF]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  POOLED H1B DECISION
                </div>
                <div
                  className="mt-1.5 text-[1.2rem] text-[#F3F4F6] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  {H1B_SUMMARY.decision}
                </div>
                <div
                  className="mt-1 text-[0.7rem] text-[#9CA3AF] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  p_raw = {H1B_SUMMARY.pRaw.toFixed(4)} · p_holm = {H1B_SUMMARY.pHolm.toFixed(4)}
                </div>
              </div>
            </div>

            <div className="divide-y divide-white/[0.08] border-b border-white/[0.09]">
              {CONTRADICTION_ARMS.map((row) => {
                const isArm5 = row.armId === "arm5";
                return (
                  <div
                    key={row.armId}
                    className={`grid grid-cols-12 gap-4 items-center py-4 ${
                      isArm5 ? "bg-white/[0.025]" : ""
                    }`}
                  >
                    <div
                      className={`col-span-2 text-[0.8rem] ${
                        isArm5 ? "text-[#34D399] font-semibold" : "text-[#F3F4F6]"
                      }`}
                      style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                    >
                      {row.armId.toUpperCase()}
                    </div>
                    <div className="col-span-5 space-y-1">
                      <div
                        className="flex justify-between text-[0.74rem] tabular-nums"
                        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                      >
                        <span className="text-[#F3F4F6]">
                          {(row.llama3Cr.mean * 100).toFixed(2)}%
                        </span>
                        <span className="text-[0.65rem] text-[#6B7280]">
                          llama3:8b [{(row.llama3Cr.ciLow * 100).toFixed(1)},{" "}
                          {(row.llama3Cr.ciHigh * 100).toFixed(1)}]%
                        </span>
                      </div>
                      <div className="h-[3px] w-full bg-white/[0.08]">
                        <div
                          style={{ width: `${row.llama3Cr.mean * 100}%` }}
                          className={`h-full ${isArm5 ? "bg-[#34D399]" : "bg-[#93C5FD]"}`}
                        />
                      </div>
                    </div>
                    <div className="col-span-5 space-y-1">
                      <div
                        className="flex justify-between text-[0.74rem] tabular-nums"
                        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                      >
                        <span className="text-[#F3F4F6]">
                          {(row.qwen25Cr.mean * 100).toFixed(2)}%
                        </span>
                        <span className="text-[0.65rem] text-[#6B7280]">
                          qwen2.5:7b [{(row.qwen25Cr.ciLow * 100).toFixed(1)},{" "}
                          {(row.qwen25Cr.ciHigh * 100).toFixed(1)}]%
                        </span>
                      </div>
                      <div className="h-[3px] w-full bg-white/[0.08]">
                        <div
                          style={{ width: `${row.qwen25Cr.mean * 100}%` }}
                          className={`h-full ${isArm5 ? "bg-[#34D399]" : "bg-[#D4A359]"}`}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-l-2 border-[#D4A359] pl-4 py-1 flex gap-3 text-[0.84rem] text-[#9CA3AF] leading-[1.68]">
              <Info className="h-4 w-4 text-[#D4A359] shrink-0 mt-1" />
              <p className="m-0">
                <strong className="text-[#F3F4F6] font-medium mr-1.5">{t.honestTitle}:</strong>
                {t.crNote}
              </p>
            </div>
          </div>
        )}

        {/* TAB 3: BUDGET PARETO */}
        {tab === "budget" && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className="text-[0.74rem] text-[#9CA3AF]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                65,140 rows · 0 budget violations · B ∈ {"{500, 1000, 1500, 2000}"}
              </span>
              <div className="inline-flex border border-white/[0.12] divide-x divide-white/[0.12] rounded-[2px] overflow-hidden">
                {BUDGET_SENSITIVITY.map((bp) => {
                  const active = bp.budget === selectedBudget;
                  return (
                    <button
                      key={bp.budget}
                      type="button"
                      onClick={() => setSelectedBudget(bp.budget)}
                      className={`px-3 py-1.5 text-[0.74rem] transition-colors cursor-pointer ${
                        active
                          ? "bg-[#D4A359] text-[#050608] font-semibold"
                          : "bg-[#0C0E13] text-[#9CA3AF] hover:text-[#F3F4F6]"
                      }`}
                      style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                    >
                      B={bp.budget}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="divide-y divide-white/[0.08] border-y border-white/[0.09]">
              {(["arm1", "arm2", "arm3", "arm4", "arm5"] as const).map((armId) => {
                const m = activeBudgetData.arms[armId];
                const isArm4 = armId === "arm4";
                return (
                  <div
                    key={armId}
                    className={`grid grid-cols-12 gap-4 items-center py-4 ${
                      isArm4 ? "bg-white/[0.025]" : ""
                    }`}
                  >
                    <div
                      className={`col-span-3 text-[0.8rem] ${
                        isArm4 ? "text-[#D4A359] font-semibold" : "text-[#F3F4F6]"
                      }`}
                      style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                    >
                      {armId.toUpperCase()} (B={selectedBudget})
                    </div>
                    <div className="col-span-4 space-y-1">
                      <div
                        className="text-[0.76rem] text-[#F3F4F6] tabular-nums"
                        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                      >
                        MRR {m.mrr.toFixed(4)}
                      </div>
                      <div className="h-[3px] w-full bg-white/[0.08]">
                        <div
                          style={{ width: `${m.mrr * 100}%` }}
                          className={`h-full ${isArm4 ? "bg-[#D4A359]" : "bg-[#93C5FD]"}`}
                        />
                      </div>
                    </div>
                    <div
                      className="col-span-3 text-[0.76rem] text-[#34D399] tabular-nums"
                      style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                    >
                      R@5 {m.recallAt5.toFixed(4)}
                    </div>
                    <div
                      className="col-span-2 text-right text-[0.76rem] text-[#D4A359] tabular-nums"
                      style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                    >
                      {(m.tcr * 100).toFixed(2)}% TCR
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-l-2 border-[#34D399] pl-4 py-1 flex gap-3 text-[0.84rem] text-[#9CA3AF] leading-[1.68]">
              <Info className="h-4 w-4 text-[#34D399] shrink-0 mt-1" />
              <p className="m-0">
                <strong className="text-[#F3F4F6] font-medium mr-1.5">{t.honestTitle}:</strong>
                {t.budgetNote}
              </p>
            </div>
          </div>
        )}

        {/* Paper PDF Download + BibTeX Copy Strip */}
        <div className="mt-12 pt-8 border-t border-white/[0.09] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[1rem] text-[#F3F4F6] font-medium">{t.paperTitle}</div>
            <div
              className="text-[0.72rem] text-[#6B7280]"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              Eq. (1)–(5) · Hold-out tables · Reproducibility scripts · MIT License
            </div>
          </div>
          <div
            className="flex flex-wrap items-center gap-2.5"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            <button
              type="button"
              onClick={handleCopyBib}
              className="inline-flex items-center gap-1.5 border border-white/[0.14] hover:border-[#93C5FD] px-3.5 py-2 rounded-[2px] text-[0.74rem] text-[#E5E7EB] transition-colors cursor-pointer"
            >
              {bibCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#34D399]" />
                  <span className="text-[#34D399]">{t.bibDone}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#9CA3AF]" />
                  <span>{t.bibCta}</span>
                </>
              )}
            </button>
            <a
              href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-[#D4A359] hover:bg-[#c59348] text-[#050608] font-semibold px-4 py-2 rounded-[2px] text-[0.74rem] transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t.paperCta}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
