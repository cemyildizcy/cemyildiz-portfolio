import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ABLATION_ARMS,
  BENCHMARK_META,
  BUDGET_SENSITIVITY,
  CONTRADICTION_ARMS,
  EXOMIND_PARAMS,
  H1B_SUMMARY,
  PAIRWISE_COMPARISONS,
  SIM_MEMORY_CARDS,
  computeEbbinghausRetention,
  computeEffectiveStability,
  computeMcdmScore,
  packTokenBudget,
} from "../exomindData";

describe("ExoMind Eq. (2) Ebbinghaus / ACT-R retention", () => {
  it("computes effective stability S_eff = S_0 * omega * (1 + beta * ln(1 + n))", () => {
    const sEff0 = computeEffectiveStability(1.0, 0);
    expect(sEff0).toBeCloseTo(EXOMIND_PARAMS.s0Hours, 6);

    const sEffRule = computeEffectiveStability(5.0, 2);
    const expected =
      EXOMIND_PARAMS.s0Hours * 5.0 * (1 + EXOMIND_PARAMS.beta * Math.log(3));
    expect(sEffRule).toBeCloseTo(expected, 6);
  });

  it("returns 1.0 at delta_t = 0 and decays monotonically with time", () => {
    expect(computeEbbinghausRetention(0, 1.0, 0)).toBe(1);
    const r24 = computeEbbinghausRetention(24, 1.0, 0);
    const r168 = computeEbbinghausRetention(168, 1.0, 0);
    const r720 = computeEbbinghausRetention(720, 1.0, 0);

    expect(r24).toBeLessThan(1);
    expect(r168).toBeLessThan(r24);
    expect(r720).toBeLessThan(r168);
    expect(r720).toBeGreaterThan(0);
  });

  it("retains higher scores for higher omega and higher reinforcement count", () => {
    const rLowOmega = computeEbbinghausRetention(360, 1.0, 1);
    const rHighOmega = computeEbbinghausRetention(360, 5.0, 1);
    expect(rHighOmega).toBeGreaterThan(rLowOmega);

    const rNoReinf = computeEbbinghausRetention(360, 2.0, 0);
    const rManyReinf = computeEbbinghausRetention(360, 2.0, 8);
    expect(rManyReinf).toBeGreaterThan(rNoReinf);
  });
});

describe("ExoMind Eq. (5) Explainable MCDM gate", () => {
  it("computes exact weighted sum and normalized eta attributions summing to 1", () => {
    const res = computeMcdmScore(0.8, 0.6, 0.9);
    const expectedScore = 0.5 * 0.8 + 0.05 * 0.6 + 0.45 * 0.9;
    expect(res.score).toBeCloseTo(expectedScore, 10);
    expect(res.etaSem + res.etaTemp + res.etaGraph).toBeCloseTo(1, 10);
    expect(res.etaSem).toBeCloseTo((0.5 * 0.8) / expectedScore, 10);
    expect(res.etaTemp).toBeCloseTo((0.05 * 0.6) / expectedScore, 10);
    expect(res.etaGraph).toBeCloseTo((0.45 * 0.9) / expectedScore, 10);
  });

  it("re-normalizes weights cleanly when no causal graph seed exists", () => {
    const res = computeMcdmScore(0.8, 0.5, 0.9, undefined, false);
    expect(res.etaGraph).toBe(0);
    expect(res.effWeights.w3).toBe(0);
    expect(res.effWeights.w1 + res.effWeights.w2).toBeCloseTo(1, 10);
    expect(res.etaSem + res.etaTemp).toBeCloseTo(1, 10);
  });
});

describe("ExoMind strict token budget & pinned rule packing", () => {
  it("enforces L_used <= B and B_rule <= 250 across all budget levels", () => {
    for (const budget of [500, 1000, 1500, 2000]) {
      const packed = packTokenBudget(SIM_MEMORY_CARDS, 168, 2, budget);
      expect(packed.ruleTokensUsed).toBeLessThanOrEqual(EXOMIND_PARAMS.ruleBudgetCap);
      expect(packed.totalTokensUsed).toBeLessThanOrEqual(budget);
      const pinnedCards = packed.cards.filter((c) => c.pinned);
      expect(pinnedCards.length).toBeGreaterThan(0);
      expect(pinnedCards.every((c) => c.tier === "RULE")).toBe(true);
    }
  });
});

describe("ExoMind benchmark data parity with statistical_summary.json", () => {
  const summaryPath = path.resolve(
    "C:/Users/Cem/Projects/cogmem-mcdm/results/tables/statistical_summary.json"
  );

  it("matches frozen parameters and verified hold-out numbers from statistical_summary.json", () => {
    if (!fs.existsSync(summaryPath)) {
      // Allow CI environments outside local workstation to still validate internal invariants
      expect(ABLATION_ARMS).toHaveLength(5);
      expect(CONTRADICTION_ARMS).toHaveLength(5);
      expect(BUDGET_SENSITIVITY).toHaveLength(4);
      return;
    }

    const raw = JSON.parse(fs.readFileSync(summaryPath, "utf-8")) as {
      frozen_params: {
        arm4_arm5: { w1: number; w2: number; w3: number; s0_hours: number; beta: number };
      };
      retrieval_ablation: {
        n_rows: number;
        n_dialogues: number;
        budget_violations: number;
        overall_summaries: Array<{
          group: { arm_id: string };
          metric: string;
          mean: number;
          ci_low: number;
          ci_high: number;
        }>;
        per_dataset_summaries: Array<{
          group: { dataset: string; arm_id: string };
          metric: string;
          mean: number;
        }>;
        h1a: {
          comparisons: Array<{
            comparison_id: string;
            mean_diff: number;
            p_holm: number;
            rank_biserial: number;
          }>;
        };
      };
      llm_generation: {
        h1b: {
          decision: string;
          extra: { arm4_cr_pct_mean: number; arm5_cr_pct_mean: number };
        };
      };
    };

    // 1. Frozen params parity
    expect(EXOMIND_PARAMS.w1).toBeCloseTo(raw.frozen_params.arm4_arm5.w1, 6);
    expect(EXOMIND_PARAMS.w2).toBeCloseTo(raw.frozen_params.arm4_arm5.w2, 6);
    expect(EXOMIND_PARAMS.w3).toBeCloseTo(raw.frozen_params.arm4_arm5.w3, 6);
    expect(EXOMIND_PARAMS.s0Hours).toBeCloseTo(raw.frozen_params.arm4_arm5.s0_hours, 4);
    expect(EXOMIND_PARAMS.beta).toBeCloseTo(raw.frozen_params.arm4_arm5.beta, 4);

    // 2. Meta & 0 budget violations
    expect(BENCHMARK_META.nDialogues).toBe(raw.retrieval_ablation.n_dialogues);
    expect(BENCHMARK_META.nAblationRows).toBe(raw.retrieval_ablation.n_rows);
    expect(BENCHMARK_META.budgetViolations).toBe(raw.retrieval_ablation.budget_violations);

    // 3. Arm 4 MRR, Recall@5, Latency, LoCoMo TCR
    const findOverall = (armId: string, metric: string) =>
      raw.retrieval_ablation.overall_summaries.find(
        (x) => x.group.arm_id === armId && x.metric === metric
      );

    for (const arm of ABLATION_ARMS) {
      const mrr = findOverall(arm.armId, "mrr");
      const rec = findOverall(arm.armId, "recall_at_5");
      const lat = findOverall(arm.armId, "latency_ms");
      expect(mrr).toBeDefined();
      expect(rec).toBeDefined();
      expect(lat).toBeDefined();
      expect(arm.mrr.mean).toBeCloseTo(mrr!.mean, 5);
      expect(arm.recallAt5.mean).toBeCloseTo(rec!.mean, 5);
      expect(arm.latencyMs.mean).toBeCloseTo(lat!.mean, 4);
    }

    const locomoArm4Tcr = raw.retrieval_ablation.per_dataset_summaries.find(
      (x) => x.group.dataset === "locomo" && x.group.arm_id === "arm4" && x.metric === "tcr"
    );
    const arm4 = ABLATION_ARMS.find((a) => a.armId === "arm4")!;
    expect(arm4.locomoTcr).toBeCloseTo(locomoArm4Tcr!.mean, 5);

    // 4. H1a & H1b parity
    const cmp4v2 = raw.retrieval_ablation.h1a.comparisons.find(
      (c) => c.comparison_id === "H1a_arm4_vs_arm2_mrr"
    )!;
    expect(PAIRWISE_COMPARISONS.arm4VsArm2.meanDiff).toBeCloseTo(cmp4v2.mean_diff, 5);
    expect(PAIRWISE_COMPARISONS.arm4VsArm2.pHolm).toBeCloseTo(cmp4v2.p_holm, 58);

    expect(H1B_SUMMARY.decision).toBe(raw.llm_generation.h1b.decision);
    expect(H1B_SUMMARY.pooledArm4Cr.mean * 100).toBeCloseTo(
      raw.llm_generation.h1b.extra.arm4_cr_pct_mean,
      3
    );
    expect(H1B_SUMMARY.pooledArm5Cr.mean * 100).toBeCloseTo(
      raw.llm_generation.h1b.extra.arm5_cr_pct_mean,
      3
    );
  });
});
