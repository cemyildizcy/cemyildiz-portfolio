"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { BarChart3, Download, Info, ShieldAlert, TrendingUp } from "lucide-react";
import {
  ABLATION_ARMS,
  BENCHMARK_META,
  BUDGET_SENSITIVITY,
  CONTRADICTION_ARMS,
  H1B_SUMMARY,
  PAIRWISE_COMPARISONS,
  type Lang,
} from "./exomindData";

interface BenchmarkExplorerProps {
  lang: Lang;
}

type BenchTab = "ablation" | "cr" | "budget";

const BENCH_COPY = {
  tr: {
    eyebrow: "DOĞRULANMIŞ HOLD-OUT DENEYLERİ · statistical_summary.json",
    title: "İstatistiksel Benchmark & Ablasyon Gezgini",
    subtitle:
      "Tüm metrikler %80 hold-out test kümesinde konuşma düzeyinde bağımsız ortalama (sıfır pseudo-replication), eşleştirilmiş Wilcoxon işaretli sıra testi (α = 0.05), Holm-Bonferroni düzeltmesi ve 1.000 yinelemeli %95 Bootstrap güven aralığı (seed=42) ile hesaplanmıştır.",
    tabs: {
      ablation: "5 Kollu Ablasyon (N=464 · 3.257 sorgu)",
      cr: "Kural Çelişkisi CR% (Llama-3-8B & Qwen-2.5-7B)",
      budget: "Bütçe Duyarlılığı (B=500..2000)",
    },
    honestNoteTitle: "Dürüst Bilimsel Not",
    ablationNote:
      "Arm 4, Arm 2'ye (Yalnız Semantik) kıyasla MRR'de +0.1876 istatistiksel olarak yüksek anlamlı kazanç sağlar (p_holm = 3.08×10⁻⁵⁵, r_rb = +0.896). Arm 4 ile Arm 3 (Semantik+Graf) arasındaki +0.0009 MRR farkı istatistiksel olarak anlamlı değildir (p_holm = 0.2788); ana erişim sıçraması nedensel kavram grafından gelirken, Ebbinghaus zamansal kanalı MRR'yi düşürmeden açıklanabilir zamansal atıf (η_temp = %16.18) ekler.",
    crNote:
      "Arm 5 (Deterministik Çelişki Kapısı), dondurulmuş yerel 7B–8B modellerde harici kural çelişkisini (CR%) tutarlı biçimde düşürür: Llama-3-8B'de -6.11 pp (%68.75 → %62.64), Qwen-2.5-7B'de -5.69 pp (%76.94 → %71.25), havuzlanmış -5.90 pp. Ancak N=40 bağımsız test diyaloğunda eşleştirilmiş test α=0.05 eşiğini geçmez (p_raw = 0.2352, p_holm = 0.7055, FAIL_TO_REJECT_H0b).",
    budgetNote:
      "Sıkı B=500 token bütçesinde havuzlanmış genel TCR %46.28'e yükselirken Arm 4, 0.8568 MRR ve 0.9521 Recall@5 performansını korur (0 bütçe ihlali / 65.140 satır). Uzun ufuklu LoCoMo alt kümesinde ise B=1000'de TCR %94.77'ye ulaşır.",
    paperTitle: "TÜBİTAK 2209-A Tam Araştırma Bildirisi (IEEE Format)",
    paperSub:
      "Matematiksel formülasyonlar Eq. (1)–(5), tam ablasyon tabloları, Risk B-planı kıyaslamaları ve yeniden üretilebilirlik protokolü.",
    paperCta: "PDF İndir (259 KB)",
  },
  en: {
    eyebrow: "VERIFIED HOLD-OUT BENCHMARKS · statistical_summary.json",
    title: "Statistical Benchmark & Ablation Explorer",
    subtitle:
      "All metrics are computed on the 80% hold-out test split via conversation-level aggregation (zero pseudo-replication), paired Wilcoxon signed-rank tests (α = 0.05), Holm-Bonferroni correction, and 1,000-iteration 95% Bootstrap CIs (seed=42).",
    tabs: {
      ablation: "5-Arm Ablation (N=464 · 3,257 queries)",
      cr: "Rule Contradiction CR% (Llama-3-8B & Qwen-2.5-7B)",
      budget: "Budget Sensitivity (B=500..2000)",
    },
    honestNoteTitle: "Honest Scientific Note",
    ablationNote:
      "Arm 4 achieves a highly significant +0.1876 MRR gain over Arm 2 (Semantic-Only) (p_holm = 3.08×10⁻⁵⁵, r_rb = +0.896). The +0.0009 MRR delta between Arm 4 and Arm 3 (Semantic+Graph) is non-significant (p_holm = 0.2788); the causal concept graph drives the primary retrieval gain while Ebbinghaus retention adds explainable temporal attribution (η_temp = 16.18%) without hurting MRR.",
    crNote:
      "Arm 5 (Deterministic Contradiction Gate) consistently lowers external rule contradiction rates across both frozen local 7B–8B models: -6.11 pp on Llama-3-8B (68.75% → 62.64%), -5.69 pp on Qwen-2.5-7B (76.94% → 71.25%), and -5.90 pp pooled. However, at N=40 independent test dialogues the paired Wilcoxon test does not cross α=0.05 (p_raw = 0.2352, p_holm = 0.7055, FAIL_TO_REJECT_H0b).",
    budgetNote:
      "Under a tight B=500 token cap, pooled overall TCR climbs to 46.28% while Arm 4 preserves 0.8568 MRR and 0.9521 Recall@5 (0 budget violations across 65,140 rows). On long-horizon LoCoMo dialogues, B=1000 reaches 94.77% TCR.",
    paperTitle: "TÜBİTAK 2209-A Full Research Paper (IEEE Format)",
    paperSub:
      "Mathematical formulation Eq. (1)–(5), full ablation tables, B-plan stress benchmarks, and end-to-end reproducibility protocol.",
    paperCta: "Download PDF (259 KB)",
  },
} as const;

export function BenchmarkExplorer({ lang }: BenchmarkExplorerProps) {
  const [tab, setTab] = useState<BenchTab>("ablation");
  const [selectedBudget, setSelectedBudget] = useState<500 | 1000 | 1500 | 2000>(1000);

  const t = BENCH_COPY[lang];
  const activeBudgetData =
    BUDGET_SENSITIVITY.find((b) => b.budget === selectedBudget) ?? BUDGET_SENSITIVITY[1];

  return (
    <motion.section
      id="benchmarks"
      aria-labelledby="exomind-bench-title"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="border-b border-[#E2DDD5] bg-[#F8F7F4]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
        {/* Header */}
        <div className="space-y-2.5 mb-8">
          <div
            className="inline-flex items-center gap-2 text-[0.72rem] uppercase tracking-[0.08em] text-[#B45309]"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>{t.eyebrow}</span>
          </div>
          <h2
            id="exomind-bench-title"
            className="text-[clamp(1.65rem,3.1vw,2.25rem)] leading-[1.15] tracking-[-0.03em] font-semibold text-[#0D1117]"
          >
            {t.title}
          </h2>
          <p className="text-[0.94rem] text-[#4B5563] max-w-[70ch] leading-[1.68]">
            {t.subtitle}
          </p>
        </div>

        {/* Morphing layoutId Tabs */}
        <div
          role="tablist"
          aria-label="ExoMind Benchmark Views"
          className="inline-flex flex-wrap gap-1.5 mb-6 p-1 bg-[#FFFFFF] border border-[#E2DDD5] rounded-[3px]"
        >
          {(
            [
              { id: "ablation", icon: BarChart3, label: t.tabs.ablation },
              { id: "cr", icon: ShieldAlert, label: t.tabs.cr },
              { id: "budget", icon: TrendingUp, label: t.tabs.budget },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-[2px] text-[0.74rem] transition-colors cursor-pointer ${
                  active ? "text-[#FFFFFF] font-semibold" : "text-[#4B5563] hover:text-[#0D1117]"
                }`}
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {active && (
                  <motion.span
                    layoutId="exomind-bench-tab"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 bg-[#1D4ED8] rounded-[2px]"
                  />
                )}
                <Icon className="h-3.5 w-3.5 relative z-10" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: 5-ARM ABLATION */}
        {tab === "ablation" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border border-[#E2DDD5] bg-[#FFFFFF] p-4 rounded-[3px]">
                <div
                  className="text-[0.7rem] uppercase tracking-[0.06em] text-[#047857] font-semibold"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  Arm 4 vs Arm 2 (MRR)
                </div>
                <div
                  className="mt-1 text-[1.35rem] font-semibold text-[#0D1117] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  +{PAIRWISE_COMPARISONS.arm4VsArm2.meanDiff.toFixed(4)}
                </div>
                <div
                  className="mt-1 text-[0.7rem] text-[#6B7280] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  95% CI [+{PAIRWISE_COMPARISONS.arm4VsArm2.diffCiLow.toFixed(4)}, +
                  {PAIRWISE_COMPARISONS.arm4VsArm2.diffCiHigh.toFixed(4)}] · p_holm = 3.08e-55
                </div>
              </div>

              <div className="border border-[#E2DDD5] bg-[#FFFFFF] p-4 rounded-[3px]">
                <div
                  className="text-[0.7rem] uppercase tracking-[0.06em] text-[#1D4ED8] font-semibold"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  LoCoMo Long-Horizon (Arm 4)
                </div>
                <div
                  className="mt-1 text-[1.35rem] font-semibold text-[#0D1117] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  94.77% TCR
                </div>
                <div
                  className="mt-1 text-[0.7rem] text-[#6B7280] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  LoCoMo MRR 0.4073 vs Arm 2 0.3263 · B = 1000 tok
                </div>
              </div>

              <div className="border border-[#E2DDD5] bg-[#FFFFFF] p-4 rounded-[3px]">
                <div
                  className="text-[0.7rem] uppercase tracking-[0.06em] text-[#B45309] font-semibold"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  Arm 4 Runtime &amp; Safety
                </div>
                <div
                  className="mt-1 text-[1.35rem] font-semibold text-[#0D1117] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  19.83 ms
                </div>
                <div
                  className="mt-1 text-[0.7rem] text-[#6B7280] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  {BENCHMARK_META.budgetViolations} /{" "}
                  {BENCHMARK_META.nAblationRows.toLocaleString("en-US")}{" "}
                  {lang === "tr" ? "bütçe ihlali" : "budget violations"} · r_rb = +0.896
                </div>
              </div>
            </div>

            <div className="border border-[#E2DDD5] bg-[#FFFFFF] rounded-[4px] overflow-hidden">
              <div
                className="grid grid-cols-12 gap-3 border-b border-[#E2DDD5] px-4 py-2.5 bg-[#EFECE6] text-[0.68rem] uppercase tracking-[0.05em] text-[#4B5563] font-semibold"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                <div className="col-span-12 md:col-span-3">Arm</div>
                <div className="col-span-6 md:col-span-4">Overall MRR [95% CI]</div>
                <div className="col-span-6 md:col-span-3">Recall@5 [95% CI]</div>
                <div className="hidden md:block md:col-span-2 text-right">Latency</div>
              </div>

              <div className="divide-y divide-[#E2DDD5]">
                {ABLATION_ARMS.map((arm) => {
                  const isArm4 = arm.armId === "arm4";
                  return (
                    <div
                      key={arm.armId}
                      className={`grid grid-cols-12 gap-3 items-center px-4 py-3.5 ${
                        isArm4 ? "bg-[#EFF6FF]/70" : "bg-[#FFFFFF]"
                      }`}
                    >
                      <div className="col-span-12 md:col-span-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-[1px] shrink-0 ${
                              isArm4 ? "bg-[#1D4ED8]" : "bg-[#6B7280]"
                            }`}
                          />
                          <span
                            className={`text-[0.86rem] ${
                              isArm4 ? "font-semibold text-[#0D1117]" : "text-[#0D1117]"
                            }`}
                          >
                            {arm.label[lang]}
                          </span>
                        </div>
                        {arm.etaSem > 0 && (
                          <div
                            className="mt-1.5 flex items-center gap-1 text-[0.66rem] text-[#6B7280] tabular-nums"
                            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                          >
                            <span className="text-[#1D4ED8]">
                              η_s {(arm.etaSem * 100).toFixed(1)}%
                            </span>
                            <span>·</span>
                            <span className="text-[#047857]">
                              η_t {(arm.etaTemp * 100).toFixed(1)}%
                            </span>
                            <span>·</span>
                            <span className="text-[#334155]">
                              η_g {(arm.etaGraph * 100).toFixed(1)}%
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="col-span-6 md:col-span-4 space-y-1">
                        <div
                          className="flex items-baseline justify-between text-[0.76rem] tabular-nums"
                          style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                        >
                          <span className={isArm4 ? "text-[#1D4ED8] font-semibold" : "text-[#0D1117]"}>
                            {arm.mrr.mean.toFixed(4)}
                          </span>
                          <span className="text-[0.66rem] text-[#6B7280]">
                            [{arm.mrr.ciLow.toFixed(4)}, {arm.mrr.ciHigh.toFixed(4)}]
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[#EFECE6] border border-[#E2DDD5] rounded-[1px] overflow-hidden">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ type: "spring", stiffness: 260, damping: 28 }}
                            style={{
                              width: `${arm.mrr.mean * 100}%`,
                              transformOrigin: "left",
                            }}
                            className={`h-full ${isArm4 ? "bg-[#1D4ED8]" : "bg-[#334155]"}`}
                          />
                        </div>
                      </div>

                      <div className="col-span-6 md:col-span-3 space-y-1">
                        <div
                          className="flex items-baseline justify-between text-[0.76rem] tabular-nums"
                          style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                        >
                          <span className="text-[#0D1117]">{arm.recallAt5.mean.toFixed(4)}</span>
                          <span className="text-[0.66rem] text-[#6B7280]">
                            [{arm.recallAt5.ciLow.toFixed(3)}, {arm.recallAt5.ciHigh.toFixed(3)}]
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[#EFECE6] border border-[#E2DDD5] rounded-[1px] overflow-hidden">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ type: "spring", stiffness: 260, damping: 28 }}
                            style={{
                              width: `${arm.recallAt5.mean * 100}%`,
                              transformOrigin: "left",
                            }}
                            className="h-full bg-[#047857]"
                          />
                        </div>
                      </div>

                      <div
                        className="hidden md:block md:col-span-2 text-right text-[0.76rem] text-[#4B5563] tabular-nums"
                        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                      >
                        {arm.latencyMs.mean.toFixed(2)} ms
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-l-2 border-[#1D4ED8] bg-[#FFFFFF] border-y border-r border-y-[#E2DDD5] border-r-[#E2DDD5] p-4 rounded-r-[3px] flex gap-3">
              <Info className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
              <div className="text-[0.84rem] text-[#4B5563] leading-[1.65]">
                <span
                  className="text-[0.72rem] uppercase tracking-[0.05em] text-[#0D1117] font-semibold mr-2"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  {t.honestNoteTitle}:
                </span>
                {t.ablationNote}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: RULE CONTRADICTION CR% */}
        {tab === "cr" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border border-[#E2DDD5] bg-[#FFFFFF] p-4 rounded-[3px]">
                <div
                  className="text-[0.7rem] uppercase tracking-[0.06em] text-[#1D4ED8] font-semibold"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  llama3:8b (Arm 4 → Arm 5)
                </div>
                <div
                  className="mt-1 text-[1.35rem] font-semibold text-[#0D1117] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  68.75% → 62.64%
                </div>
                <div
                  className="mt-1 text-[0.72rem] text-[#047857] font-medium tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  Δ = {H1B_SUMMARY.llamaDiffPp.toFixed(2)} pp (N=40 tr_rules)
                </div>
              </div>

              <div className="border border-[#E2DDD5] bg-[#FFFFFF] p-4 rounded-[3px]">
                <div
                  className="text-[0.7rem] uppercase tracking-[0.06em] text-[#B45309] font-semibold"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  qwen2.5:7b (Arm 4 → Arm 5)
                </div>
                <div
                  className="mt-1 text-[1.35rem] font-semibold text-[#0D1117] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  76.94% → 71.25%
                </div>
                <div
                  className="mt-1 text-[0.72rem] text-[#047857] font-medium tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  Δ = {H1B_SUMMARY.qwenDiffPp.toFixed(2)} pp (N=40 tr_rules)
                </div>
              </div>

              <div className="border border-[#E2DDD5] bg-[#FFFFFF] p-4 rounded-[3px]">
                <div
                  className="text-[0.7rem] uppercase tracking-[0.06em] text-[#334155] font-semibold"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  Pooled H1b Decision
                </div>
                <div
                  className="mt-1 text-[1.15rem] font-semibold text-[#0D1117] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  {H1B_SUMMARY.decision}
                </div>
                <div
                  className="mt-1 text-[0.7rem] text-[#6B7280] tabular-nums"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  Δ = {H1B_SUMMARY.pooledDiffPp.toFixed(2)} pp · p_raw ={" "}
                  {H1B_SUMMARY.pRaw.toFixed(4)} · p_holm = {H1B_SUMMARY.pHolm.toFixed(4)}
                </div>
              </div>
            </div>

            <div className="border border-[#E2DDD5] bg-[#FFFFFF] rounded-[4px] overflow-hidden">
              <div
                className="grid grid-cols-12 gap-3 border-b border-[#E2DDD5] px-4 py-2.5 bg-[#EFECE6] text-[0.68rem] uppercase tracking-[0.05em] text-[#4B5563] font-semibold"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                <div className="col-span-12 md:col-span-2">Arm</div>
                <div className="col-span-6 md:col-span-5">
                  llama3:8b External CR% (Lower is Better)
                </div>
                <div className="col-span-6 md:col-span-5">
                  qwen2.5:7b External CR% (Lower is Better)
                </div>
              </div>
              <div className="divide-y divide-[#E2DDD5]">
                {CONTRADICTION_ARMS.map((row) => {
                  const isArm5 = row.armId === "arm5";
                  return (
                    <div
                      key={row.armId}
                      className={`grid grid-cols-12 gap-3 items-center px-4 py-3.5 ${
                        isArm5 ? "bg-[#ECFDF5]/70" : "bg-[#FFFFFF]"
                      }`}
                    >
                      <div
                        className="col-span-12 md:col-span-2 text-[0.8rem] text-[#0D1117]"
                        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                      >
                        <span className={isArm5 ? "text-[#047857] font-semibold" : ""}>
                          {row.armId.toUpperCase()}
                        </span>
                      </div>

                      <div className="col-span-6 md:col-span-5 space-y-1">
                        <div
                          className="flex justify-between text-[0.74rem] tabular-nums"
                          style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                        >
                          <span className={isArm5 ? "text-[#047857] font-semibold" : "text-[#0D1117]"}>
                            {(row.llama3Cr.mean * 100).toFixed(2)}%
                          </span>
                          <span className="text-[0.66rem] text-[#6B7280]">
                            [{(row.llama3Cr.ciLow * 100).toFixed(1)},{" "}
                            {(row.llama3Cr.ciHigh * 100).toFixed(1)}]%
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[#EFECE6] border border-[#E2DDD5] rounded-[1px] overflow-hidden">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ type: "spring", stiffness: 260, damping: 28 }}
                            style={{
                              width: `${row.llama3Cr.mean * 100}%`,
                              transformOrigin: "left",
                            }}
                            className={`h-full ${isArm5 ? "bg-[#047857]" : "bg-[#1D4ED8]"}`}
                          />
                        </div>
                      </div>

                      <div className="col-span-6 md:col-span-5 space-y-1">
                        <div
                          className="flex justify-between text-[0.74rem] tabular-nums"
                          style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                        >
                          <span className={isArm5 ? "text-[#047857] font-semibold" : "text-[#0D1117]"}>
                            {(row.qwen25Cr.mean * 100).toFixed(2)}%
                          </span>
                          <span className="text-[0.66rem] text-[#6B7280]">
                            [{(row.qwen25Cr.ciLow * 100).toFixed(1)},{" "}
                            {(row.qwen25Cr.ciHigh * 100).toFixed(1)}]%
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[#EFECE6] border border-[#E2DDD5] rounded-[1px] overflow-hidden">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ type: "spring", stiffness: 260, damping: 28 }}
                            style={{
                              width: `${row.qwen25Cr.mean * 100}%`,
                              transformOrigin: "left",
                            }}
                            className={`h-full ${isArm5 ? "bg-[#047857]" : "bg-[#B45309]"}`}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-l-2 border-[#B45309] bg-[#FFFFFF] border-y border-r border-y-[#E2DDD5] border-r-[#E2DDD5] p-4 rounded-r-[3px] flex gap-3">
              <Info className="h-4 w-4 text-[#B45309] shrink-0 mt-0.5" />
              <div className="text-[0.84rem] text-[#4B5563] leading-[1.65]">
                <span
                  className="text-[0.72rem] uppercase tracking-[0.05em] text-[#0D1117] font-semibold mr-2"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  {t.honestNoteTitle}:
                </span>
                {t.crNote}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: BUDGET SENSITIVITY */}
        {tab === "budget" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className="text-[0.76rem] text-[#4B5563]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {lang === "tr"
                  ? "Token Bütçesi Seçin (65.140 satır · 0 bütçe ihlali):"
                  : "Select Token Budget (65,140 rows · 0 budget violations):"}
              </span>
              <div className="flex gap-2">
                {BUDGET_SENSITIVITY.map((bp) => {
                  const active = bp.budget === selectedBudget;
                  return (
                    <button
                      key={bp.budget}
                      type="button"
                      onClick={() => setSelectedBudget(bp.budget)}
                      className={`text-[0.76rem] px-3 py-1.5 rounded-[2px] border transition-colors cursor-pointer ${
                        active
                          ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8] font-semibold"
                          : "border-[#E2DDD5] bg-[#FFFFFF] text-[#4B5563] hover:border-[#1D4ED8]"
                      }`}
                      style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                    >
                      B = {bp.budget}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border border-[#E2DDD5] bg-[#FFFFFF] rounded-[4px] overflow-hidden">
              <div
                className="grid grid-cols-12 gap-3 border-b border-[#E2DDD5] px-4 py-2.5 bg-[#EFECE6] text-[0.68rem] uppercase tracking-[0.05em] text-[#4B5563] font-semibold"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                <div className="col-span-3">Arm (B={selectedBudget})</div>
                <div className="col-span-4">MRR</div>
                <div className="col-span-3">Recall@5</div>
                <div className="col-span-2 text-right">Pooled TCR</div>
              </div>
              <div className="divide-y divide-[#E2DDD5]">
                {(["arm1", "arm2", "arm3", "arm4", "arm5"] as const).map((armId) => {
                  const m = activeBudgetData.arms[armId];
                  const isArm4 = armId === "arm4";
                  return (
                    <div
                      key={armId}
                      className={`grid grid-cols-12 gap-3 items-center px-4 py-3.5 ${
                        isArm4 ? "bg-[#EFF6FF]/70" : "bg-[#FFFFFF]"
                      }`}
                    >
                      <div
                        className="col-span-3 text-[0.8rem] text-[#0D1117]"
                        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                      >
                        <span className={isArm4 ? "text-[#1D4ED8] font-semibold" : ""}>
                          {armId.toUpperCase()}
                        </span>
                      </div>
                      <div className="col-span-4 space-y-1">
                        <div
                          className="text-[0.76rem] tabular-nums text-[#0D1117] font-medium"
                          style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                        >
                          {m.mrr.toFixed(4)}
                        </div>
                        <div className="h-2 w-full bg-[#EFECE6] border border-[#E2DDD5] rounded-[1px] overflow-hidden">
                          <div
                            style={{ width: `${m.mrr * 100}%` }}
                            className={`h-full transition-all duration-300 ${
                              isArm4 ? "bg-[#1D4ED8]" : "bg-[#334155]"
                            }`}
                          />
                        </div>
                      </div>
                      <div
                        className="col-span-3 text-[0.76rem] text-[#047857] font-medium tabular-nums"
                        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                      >
                        {m.recallAt5.toFixed(4)}
                      </div>
                      <div
                        className="col-span-2 text-right text-[0.76rem] text-[#B45309] font-medium tabular-nums"
                        style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                      >
                        {(m.tcr * 100).toFixed(2)}%
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-l-2 border-[#047857] bg-[#FFFFFF] border-y border-r border-y-[#E2DDD5] border-r-[#E2DDD5] p-4 rounded-r-[3px] flex gap-3">
              <Info className="h-4 w-4 text-[#047857] shrink-0 mt-0.5" />
              <div className="text-[0.84rem] text-[#4B5563] leading-[1.65]">
                <span
                  className="text-[0.72rem] uppercase tracking-[0.05em] text-[#0D1117] font-semibold mr-2"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  {t.honestNoteTitle}:
                </span>
                {t.budgetNote}
              </div>
            </div>
          </div>
        )}

        {/* Academic Paper Download Card */}
        <div className="mt-8 border border-[#E2DDD5] bg-[#FFFFFF] rounded-[4px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-[1rem] font-semibold text-[#0D1117]">{t.paperTitle}</h3>
            <p className="text-[0.84rem] text-[#4B5563]">{t.paperSub}</p>
          </div>
          <a
            href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 shrink-0 border border-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#1D4ED8] text-[#1D4ED8] hover:text-[#FFFFFF] font-medium text-[0.82rem] px-4 py-2.5 rounded-[3px] transition-colors"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.paperCta}</span>
          </a>
        </div>
      </div>
    </motion.section>
  );
}
