"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Copy, Download, ExternalLink, Info } from "lucide-react";
import {
  ABLATION_ARMS,
  BENCHMARK_META,
  BUDGET_SENSITIVITY,
  CONTRADICTION_ARMS,
  H1B_SUMMARY,
  PAIRWISE_COMPARISONS,
  type Lang,
} from "./exomindData";

interface KeynoteProofSectionProps {
  lang: Lang;
}

type BenchTab = "ablation" | "cr" | "budget";

const BIBTEX = `@inproceedings{yildiz2026exomind,
  title     = {ExoMind: Cognitive-Inspired Multi-Criteria Decision Making Memory Architecture for Budgeted Long-Term LLM Conversations},
  author    = {Y{\\i}ld{\\i}z, Cem},
  year      = {2026},
  url       = {https://exomind.tr},
  note      = {T{\\"U}B{\\.I}TAK 2209-A Research Project, Eski{\\c{s}}ehir Osmangazi University}
}`;

const PROOF_COPY = {
  tr: {
    eyebrow: "DENEYSEL DOĞRULAMA · TÜBİTAK 2209-A",
    heading: "Bağımsız test setinde ölçülmüş sonuçlar.",
    sub: "464 bağımsız diyalog ve 3.257 sorguda kayan pencere ve standart vektör aramasına karşı ölçüldü. Tüm ham loglar ve istatistik betikleri açık kaynak.",
    metrics: [
      { value: "+0.1876", label: "MRR Artışı", detail: "Vektör RAG'a göre (p_holm = 3.08e-55)" },
      { value: "%94.77", label: "LoCoMo Sıkıştırma", detail: "Uzun diyaloglarda token tasarrufu (TCR)" },
      { value: "19.8 ms", label: "Ortalama Gecikme", detail: "Nedensel sorgu başına çalışma süresi" },
      { value: "0", label: "Bütçe İhlali", detail: "48.855 test sorgusunun tamamında" },
    ],
    drawerBtnOpen: "Akademik Ablasyon Tabloları ve IEEE Bildiri",
    drawerBtnClose: "Akademik Tabloları Gizle",
    tabs: {
      ablation: "5 Kollu Ablasyon (N=464)",
      cr: "Kural Çelişkisi CR% (7B–8B)",
      budget: "Bütçe Duyarlılığı (500..2000)",
    },
    honestTitle: "Dürüst Bilimsel Not",
    ablationNote:
      "Arm 4, Arm 2'ye (Yalnız Semantik) kıyasla MRR'de +0.1876 anlamlı kazanç sağlar (p_holm = 3.08e-55, r_rb = +0.896). Arm 4 vs Arm 3 (+0.0009 MRR, p_holm = 0.2788) istatistiksel olarak anlamlı değildir; birincil sıçrama nedensel PPR grafından gelirken, Ebbinghaus kanalı MRR'yi düşürmeden açıklanabilir zamansal pay (η_temp = %16.18) ekler.",
    crNote:
      "Arm 5 harici kural çelişkisini her iki dondurulmuş modelde tutarlı biçimde düşürür: Llama-3-8B -6.11 pp (%68.75 → %62.64), Qwen-2.5-7B -5.69 pp (%76.94 → %71.25), havuzlanmış -5.90 pp. Ancak N=40 bağımsız diyalogda α=0.05 eşiği aşılmaz (p_raw = 0.2352, p_holm = 0.7055, FAIL_TO_REJECT_H0b).",
    budgetNote:
      "Sıkı B=500 bütçesinde havuzlanmış TCR %46.28'e çıkarken Arm 4, 0.8568 MRR ve 0.9521 Recall@5'i korur (0 bütçe ihlali / 65.140 satır). Uzun ufuklu LoCoMo'da B=1000 ile TCR %94.77'dir.",
    paperCta: "IEEE Bildiri (PDF)",
    bibCta: "BibTeX Kopyala",
    bibDone: "Kopyalandı",
    footerLine1: "ExoMind · Açık Kaynak (MIT)",
    footerLine2: "TÜBİTAK 2209-A Araştırma Projesi · Eskişehir Osmangazi Üniversitesi",
    docsLabel: "Dokümantasyon",
  },
  en: {
    eyebrow: "EMPIRICAL VALIDATION · TÜBİTAK 2209-A",
    heading: "Measured on held-out long-horizon benchmarks.",
    sub: "Evaluated against sliding-window and semantic-only baselines across 464 independent dialogues and 3,257 queries. Raw logs and test scripts are open source.",
    metrics: [
      { value: "+0.1876", label: "MRR Lift", detail: "Over Vector RAG (p_holm = 3.08e-55)" },
      { value: "94.77%", label: "LoCoMo TCR", detail: "Token compression on long dialogues" },
      { value: "19.8 ms", label: "Mean Latency", detail: "Per causal retrieval query" },
      { value: "0", label: "Budget Violations", detail: "Across all 48,855 test queries" },
    ],
    drawerBtnOpen: "Inspect Ablation Tables & IEEE Paper",
    drawerBtnClose: "Hide Academic Tables",
    tabs: {
      ablation: "5-Arm Ablation (N=464)",
      cr: "Rule Contradiction CR% (7B–8B)",
      budget: "Budget Sensitivity (500..2000)",
    },
    honestTitle: "Honest Scientific Note",
    ablationNote:
      "Arm 4 achieves +0.1876 MRR over Arm 2 (Semantic-Only) (p_holm = 3.08e-55, r_rb = +0.896). Arm 4 vs Arm 3 (+0.0009 MRR, p_holm = 0.2788) is non-significant; the causal PPR graph drives the primary gain while Ebbinghaus adds explainable temporal attribution (η_temp = 16.18%) without hurting MRR.",
    crNote:
      "Arm 5 consistently lowers external rule contradictions across both frozen local 7B–8B models: Llama-3-8B -6.11 pp (68.75% → 62.64%), Qwen-2.5-7B -5.69 pp (76.94% → 71.25%), pooled -5.90 pp. However, at N=40 independent dialogues the paired test does not cross α=0.05 (p_raw = 0.2352, p_holm = 0.7055, FAIL_TO_REJECT_H0b).",
    budgetNote:
      "At tight B=500, pooled overall TCR reaches 46.28% while Arm 4 retains 0.8568 MRR and 0.9521 Recall@5 (0 violations / 65,140 rows). Long-horizon LoCoMo achieves 94.77% TCR at B=1000.",
    paperCta: "IEEE Paper (PDF)",
    bibCta: "Copy BibTeX",
    bibDone: "Copied",
    footerLine1: "ExoMind · Open Source (MIT)",
    footerLine2: "TÜBİTAK 2209-A Research Project · Eskişehir Osmangazi University",
    docsLabel: "Docs",
  },
} as const;

export function KeynoteProofSection({ lang }: KeynoteProofSectionProps) {
  const pathname = usePathname();
  const docsHref = pathname?.startsWith("/exomind") ? "/exomind/docs" : "/docs";
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tab, setTab] = useState<BenchTab>("ablation");
  const [selectedBudget, setSelectedBudget] = useState<500 | 1000 | 1500 | 2000>(1000);
  const [bibCopied, setBibCopied] = useState(false);

  const t = PROOF_COPY[lang];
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
      id="results"
      aria-labelledby="exomind-proof-title"
      className="scroll-mt-16 bg-[#FFFFFF] text-[#0B0D12] py-14 sm:py-20 lg:py-28"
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
            id="exomind-proof-title"
            className="text-[clamp(2rem,4.2vw,3.15rem)] font-extrabold tracking-[-0.04em] leading-[1.06] text-[#0B0D12] text-balance"
          >
            {t.heading}
          </h2>
          <p className="mt-3.5 text-[1rem] leading-[1.68] text-[#4B5563]">
            {t.sub}
          </p>
        </div>

        {/* Clean Symmetrical 2x2 (Mobile) / 4x1 (Desktop) Metric Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#E5E7EB]">
          {t.metrics.map((m, idx) => (
            <div
              key={m.label}
              className={`py-5 sm:py-7 px-3 sm:px-6 lg:px-7 ${
                idx < 2 ? "border-b border-[#E5E7EB] lg:border-b-0" : ""
              } ${idx % 2 === 1 ? "border-l border-[#E5E7EB]" : ""} ${
                idx > 0 ? "lg:border-l lg:border-[#E5E7EB]" : ""
              } ${idx === 0 ? "pl-0 lg:pl-0" : ""} ${idx === 2 ? "pl-0 lg:pl-7" : ""} ${
                idx === 3 ? "lg:pr-0" : ""
              }`}
            >
              <div className="text-[clamp(1.85rem,3.6vw,3rem)] font-extrabold tracking-[-0.04em] leading-none text-[#0B0D12] tabular-nums">
                {m.value}
              </div>
              <div className="mt-3 text-[0.9rem] font-bold text-[#0B0D12]">
                {m.label}
              </div>
              <div className="mt-1 text-[0.78rem] leading-[1.5] text-[#6B7280]">{m.detail}</div>
            </div>
          ))}
        </div>

        {/* Action Row: Collapsible Academic Drawer Trigger + Direct Paper PDF & BibTeX */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            aria-expanded={drawerOpen}
            className="inline-flex items-center gap-2.5 border border-[#D1D5DB] hover:border-[#0B0D12] bg-[#F8F9FB] px-4 py-2.5 rounded-[6px] text-[0.84rem] font-bold text-[#0B0D12] transition-colors cursor-pointer"
          >
            <span>{drawerOpen ? t.drawerBtnClose : t.drawerBtnOpen}</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${
                drawerOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyBib}
              className={`inline-flex items-center gap-1.5 border px-3.5 py-2 rounded-[6px] text-[0.8rem] font-semibold transition-colors duration-150 cursor-pointer ${
                bibCopied
                  ? "border-[#15803D]/40 bg-[#F0FDF4] text-[#15803D]"
                  : "border-[#E5E7EB] hover:border-[#0B0D12] text-[#374151]"
              }`}
            >
              {bibCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#15803D]" />
                  <span>{t.bibDone}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{t.bibCta}</span>
                </>
              )}
            </button>
            <a
              href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#0B0D12] hover:bg-[#1F2430] text-[#FFFFFF] px-4 py-2 rounded-[6px] text-[0.8rem] font-bold transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t.paperCta}</span>
            </a>
          </div>
        </div>

        {/* Collapsible Verified Scientific Drawer (100% statistical_summary.json parity) */}
        <AnimatePresence initial={false}>
          {drawerOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-7 border border-[#E5E7EB] bg-[#F8F9FB] rounded-[8px] p-5 sm:p-7 space-y-6">
                {/* 3 Scientific Tabs */}
                <div
                  role="tablist"
                  aria-label="Academic benchmark tables"
                  className="flex flex-wrap gap-2 border-b border-[#E5E7EB] pb-4"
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
                        className={`px-3.5 py-2 rounded-[6px] text-[0.78rem] font-semibold transition-colors cursor-pointer ${
                          active
                            ? "bg-[#0B0D12] text-[#FFFFFF]"
                            : "bg-[#FFFFFF] border border-[#E5E7EB] text-[#4B5563] hover:text-[#0B0D12]"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                {tab === "ablation" && (
                  <div className="space-y-5">
                    <div
                      className="text-[0.75rem] text-[#4B5563]"
                      style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                    >
                      Arm 4 vs Arm 2: ΔMRR = +{PAIRWISE_COMPARISONS.arm4VsArm2.meanDiff.toFixed(4)} ·
                      p_holm = 3.08e-55 · r_rb = +0.896 · Budget Violations ={" "}
                      {BENCHMARK_META.budgetViolations}/{BENCHMARK_META.nAblationRows}
                    </div>
                    <div className="overflow-x-auto bg-[#FFFFFF] border border-[#E5E7EB] rounded-[6px]">
                      <table className="w-full text-left border-collapse text-[0.8rem]">
                        <thead>
                          <tr className="border-b border-[#E5E7EB] bg-[#F3F4F6] text-[#4B5563]">
                            <th className="py-3 px-4 font-semibold">Arm</th>
                            <th className="py-3 px-4 font-semibold">Overall MRR [95% CI]</th>
                            <th className="py-3 px-4 font-semibold">Recall@5</th>
                            <th className="py-3 px-4 font-semibold">LoCoMo TCR</th>
                            <th className="py-3 px-4 font-semibold text-right">Latency</th>
                          </tr>
                        </thead>
                        <tbody
                          className="divide-y divide-[#E5E7EB] tabular-nums"
                          style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                        >
                          {ABLATION_ARMS.map((arm) => (
                            <tr
                              key={arm.armId}
                              className={arm.armId === "arm4" ? "bg-[#EFF6FF] font-semibold" : ""}
                            >
                              <td className="py-3 px-4 text-[#0B0D12]">{arm.label[lang]}</td>
                              <td className="py-3 px-4 text-[#0B0D12]">
                                {arm.mrr.mean.toFixed(4)} [{arm.mrr.ciLow.toFixed(4)},{" "}
                                {arm.mrr.ciHigh.toFixed(4)}]
                              </td>
                              <td className="py-3 px-4 text-[#0B0D12]">
                                {arm.recallAt5.mean.toFixed(4)}
                              </td>
                              <td className="py-3 px-4 text-[#2563EB]">
                                {(arm.locomoTcr * 100).toFixed(2)}%
                              </td>
                              <td className="py-3 px-4 text-right text-[#4B5563]">
                                {arm.latencyMs.mean.toFixed(2)} ms
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="text-[0.82rem] text-[#4B5563] leading-[1.65] flex gap-2 m-0">
                      <Info className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#0B0D12]">{t.honestTitle}:</strong> {t.ablationNote}
                      </span>
                    </p>
                  </div>
                )}

                {tab === "cr" && (
                  <div className="space-y-5">
                    <div
                      className="text-[0.75rem] text-[#4B5563]"
                      style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                    >
                      tr_rules (N=40) · Pooled Arm 5 vs Arm 4: Δ ={" "}
                      {H1B_SUMMARY.pooledDiffPp.toFixed(2)} pp · p_raw ={" "}
                      {H1B_SUMMARY.pRaw.toFixed(4)} · p_holm = {H1B_SUMMARY.pHolm.toFixed(4)} (
                      {H1B_SUMMARY.decision})
                    </div>
                    <div className="overflow-x-auto bg-[#FFFFFF] border border-[#E5E7EB] rounded-[6px]">
                      <table className="w-full text-left border-collapse text-[0.8rem]">
                        <thead>
                          <tr className="border-b border-[#E5E7EB] bg-[#F3F4F6] text-[#4B5563]">
                            <th className="py-3 px-4 font-semibold">Arm</th>
                            <th className="py-3 px-4 font-semibold">llama3:8b CR% [95% CI]</th>
                            <th className="py-3 px-4 font-semibold">qwen2.5:7b CR% [95% CI]</th>
                          </tr>
                        </thead>
                        <tbody
                          className="divide-y divide-[#E5E7EB] tabular-nums"
                          style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                        >
                          {CONTRADICTION_ARMS.map((row) => (
                            <tr
                              key={row.armId}
                              className={row.armId === "arm5" ? "bg-[#EFF6FF] font-semibold" : ""}
                            >
                              <td className="py-3 px-4 text-[#0B0D12]">{row.armId.toUpperCase()}</td>
                              <td className="py-3 px-4 text-[#0B0D12]">
                                {(row.llama3Cr.mean * 100).toFixed(2)}% [
                                {(row.llama3Cr.ciLow * 100).toFixed(1)},{" "}
                                {(row.llama3Cr.ciHigh * 100).toFixed(1)}]%
                              </td>
                              <td className="py-3 px-4 text-[#0B0D12]">
                                {(row.qwen25Cr.mean * 100).toFixed(2)}% [
                                {(row.qwen25Cr.ciLow * 100).toFixed(1)},{" "}
                                {(row.qwen25Cr.ciHigh * 100).toFixed(1)}]%
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="text-[0.82rem] text-[#4B5563] leading-[1.65] flex gap-2 m-0">
                      <Info className="h-4 w-4 text-[#8C6220] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#0B0D12]">{t.honestTitle}:</strong> {t.crNote}
                      </span>
                    </p>
                  </div>
                )}

                {tab === "budget" && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap gap-2">
                      {BUDGET_SENSITIVITY.map((bp) => (
                        <button
                          key={bp.budget}
                          type="button"
                          onClick={() => setSelectedBudget(bp.budget)}
                          className={`px-3 py-1.5 rounded-[6px] text-[0.76rem] font-semibold cursor-pointer ${
                            selectedBudget === bp.budget
                              ? "bg-[#2563EB] text-[#FFFFFF]"
                              : "bg-[#FFFFFF] border border-[#E5E7EB] text-[#4B5563] hover:text-[#0B0D12]"
                          }`}
                          style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                        >
                          B = {bp.budget}
                        </button>
                      ))}
                    </div>
                    <div className="overflow-x-auto bg-[#FFFFFF] border border-[#E5E7EB] rounded-[6px]">
                      <table className="w-full text-left border-collapse text-[0.8rem]">
                        <thead>
                          <tr className="border-b border-[#E5E7EB] bg-[#F3F4F6] text-[#4B5563]">
                            <th className="py-3 px-4 font-semibold">Arm (B={selectedBudget})</th>
                            <th className="py-3 px-4 font-semibold">MRR</th>
                            <th className="py-3 px-4 font-semibold">Recall@5</th>
                            <th className="py-3 px-4 font-semibold text-right">Pooled TCR</th>
                          </tr>
                        </thead>
                        <tbody
                          className="divide-y divide-[#E5E7EB] tabular-nums"
                          style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                        >
                          {(["arm1", "arm2", "arm3", "arm4", "arm5"] as const).map((armId) => {
                            const m = activeBudgetData.arms[armId];
                            return (
                              <tr
                                key={armId}
                                className={armId === "arm4" ? "bg-[#EFF6FF] font-semibold" : ""}
                              >
                                <td className="py-3 px-4 text-[#0B0D12]">{armId.toUpperCase()}</td>
                                <td className="py-3 px-4 text-[#0B0D12]">{m.mrr.toFixed(4)}</td>
                                <td className="py-3 px-4 text-[#2563EB]">
                                  {m.recallAt5.toFixed(4)}
                                </td>
                                <td className="py-3 px-4 text-right text-[#8C6220]">
                                  {(m.tcr * 100).toFixed(2)}%
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <p className="text-[0.82rem] text-[#4B5563] leading-[1.65] flex gap-2 m-0">
                      <Info className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#0B0D12]">{t.honestTitle}:</strong> {t.budgetNote}
                      </span>
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Clean Open-Source Footer */}
        <footer className="mt-14 sm:mt-20 pt-6 sm:pt-8 border-t border-[#E5E7EB] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="text-[0.88rem] font-bold text-[#0B0D12]">{t.footerLine1}</div>
            <p className="text-[0.8rem] text-[#6B7280] m-0">{t.footerLine2}</p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-[0.82rem] font-semibold text-[#374151]">
            <Link href={docsHref} className="hover:text-[#2563EB] transition-colors">
              {t.docsLabel}
            </Link>
            <a
              href="https://github.com/cemyildizcy/exomind"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#2563EB] transition-colors"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://pypi.org/project/exomind/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#2563EB] transition-colors"
            >
              <span>PyPI</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://www.instagram.com/exomind.tr/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#2563EB] transition-colors"
            >
              <span>Instagram</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#2563EB] transition-colors"
            >
              <span>IEEE PDF</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
