export type Lang = "tr" | "en";

/**
 * Calibrated frozen parameters from results/calibration/frozen_params.json
 * (20% validation split, 116 dialogues, 941 queries, BAAI/bge-m3, seed=42).
 */
export const EXOMIND_PARAMS = {
  s0Hours: 450.4942031598986,
  beta: 0.692774390181536,
  w1: 0.5,
  w2: 0.05,
  w3: 0.45,
  ruleBudgetCap: 250,
  omegaLevels: [1.0, 2.0, 3.0, 5.0] as const,
} as const;

export type OmegaLevel = (typeof EXOMIND_PARAMS.omegaLevels)[number];

export interface McdmWeights {
  w1: number;
  w2: number;
  w3: number;
}

export interface McdmBreakdown {
  score: number;
  etaSem: number;
  etaTemp: number;
  etaGraph: number;
  effWeights: McdmWeights;
}

/**
 * Eq. (2) Reinforcement-modulated stability:
 * S_eff = S_0 * omega * (1 + beta * ln(1 + n_i))
 */
export function computeEffectiveStability(
  omega: number,
  reinforcements: number,
  s0Hours: number = EXOMIND_PARAMS.s0Hours,
  beta: number = EXOMIND_PARAMS.beta
): number {
  const safeN = Math.max(0, reinforcements);
  const safeOmega = Math.max(0.1, omega);
  return s0Hours * safeOmega * (1 + beta * Math.log(1 + safeN));
}

/**
 * Eq. (2) Ebbinghaus / ACT-R temporal retention:
 * C_temp(c_i, t_q) = exp(-Delta_t / S_eff)
 */
export function computeEbbinghausRetention(
  deltaHours: number,
  omega: number,
  reinforcements: number,
  s0Hours: number = EXOMIND_PARAMS.s0Hours,
  beta: number = EXOMIND_PARAMS.beta
): number {
  if (deltaHours <= 0) return 1;
  const sEff = computeEffectiveStability(omega, reinforcements, s0Hours, beta);
  const r = Math.exp(-deltaHours / sEff);
  return Math.max(0, Math.min(1, r));
}

/**
 * Eq. (5) Explainable Multi-Criteria Decision Making (MCDM) score & attribution:
 * S(c_i, q) = w1_eff * C_sem + w2_eff * C_temp + w3_eff * C_graph
 * eta_k = (w_k_eff * C_k) / S(c_i, q), sum(eta_k) = 1
 */
export function computeMcdmScore(
  cSem: number,
  cTemp: number,
  cGraph: number,
  weights: McdmWeights = {
    w1: EXOMIND_PARAMS.w1,
    w2: EXOMIND_PARAMS.w2,
    w3: EXOMIND_PARAMS.w3,
  },
  hasGraphSeed: boolean = true
): McdmBreakdown {
  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
  const sem = clamp01(cSem);
  const temp = clamp01(cTemp);
  const graph = hasGraphSeed ? clamp01(cGraph) : 0;

  let effW1 = weights.w1;
  let effW2 = weights.w2;
  let effW3 = hasGraphSeed ? weights.w3 : 0;

  const wSum = effW1 + effW2 + effW3;
  if (wSum > 0) {
    effW1 /= wSum;
    effW2 /= wSum;
    effW3 /= wSum;
  }

  const contribSem = effW1 * sem;
  const contribTemp = effW2 * temp;
  const contribGraph = effW3 * graph;
  const score = contribSem + contribTemp + contribGraph;

  if (score <= 1e-12) {
    return {
      score: 0,
      etaSem: 0,
      etaTemp: 0,
      etaGraph: 0,
      effWeights: { w1: effW1, w2: effW2, w3: effW3 },
    };
  }

  return {
    score,
    etaSem: contribSem / score,
    etaTemp: contribTemp / score,
    etaGraph: contribGraph / score,
    effWeights: { w1: effW1, w2: effW2, w3: effW3 },
  };
}

export type MemoryTierId = "RULE" | "SEMANTIC" | "EPISODIC";

export interface SimMemoryCard {
  id: string;
  tier: MemoryTierId;
  omega: OmegaLevel;
  tokens: number;
  baseCSem: number;
  baseCGraph: number;
  ageOffsetHours: number;
  title: { tr: string; en: string };
  excerpt: { tr: string; en: string };
  entities: string[];
}

export interface EvaluatedSimCard extends SimMemoryCard {
  effectiveDeltaHours: number;
  cTemp: number;
  mcdm: McdmBreakdown;
  selected: boolean;
  pinned: boolean;
  exclusionReason?: "budget" | "rule_cap";
}

export interface BudgetPackResult {
  cards: EvaluatedSimCard[];
  ruleTokensUsed: number;
  dynamicTokensUsed: number;
  totalTokensUsed: number;
  budgetTotal: number;
  ruleBudgetCap: number;
}

export const SIM_MEMORY_CARDS: SimMemoryCard[] = [
  {
    id: "rule-01",
    tier: "RULE",
    omega: 5.0,
    tokens: 112,
    baseCSem: 0.72,
    baseCGraph: 0.68,
    ageOffsetHours: 120,
    title: {
      tr: "Üretim Veritabanı Kısıtı",
      en: "Production Storage Invariant",
    },
    excerpt: {
      tr: "Üretim ortamında daima PostgreSQL kullan; SQLite yalnızca yerel testlerde izinlidir.",
      en: "Always use PostgreSQL in production; SQLite is strictly restricted to local tests.",
    },
    entities: ["PostgreSQL", "SQLite", "production"],
  },
  {
    id: "rule-02",
    tier: "RULE",
    omega: 5.0,
    tokens: 108,
    baseCSem: 0.64,
    baseCGraph: 0.61,
    ageOffsetHours: 168,
    title: {
      tr: "Yanıt Dili & Format Kuralı",
      en: "Response Format Invariant",
    },
    excerpt: {
      tr: "Tüm mimari kararlarda kaynak dosya yolunu ve token maliyetini açıkça belirt.",
      en: "Always cite source file paths and token overhead in architectural decisions.",
    },
    entities: ["architecture", "token-budget", "citation"],
  },
  {
    id: "sem-01",
    tier: "SEMANTIC",
    omega: 3.0,
    tokens: 245,
    baseCSem: 0.91,
    baseCGraph: 0.88,
    ageOffsetHours: 24,
    title: {
      tr: "Nedensel Kavram Grafı PPR Mimarisi",
      en: "Causal Concept-Graph PPR Architecture",
    },
    excerpt: {
      tr: "Sorgu varlıklarından başlatılan seyrek CSR PPR, zamansal sızıntıyı t_i < t_q ile engeller.",
      en: "Sparse CSR PPR seeded from query entities prevents temporal leakage via t_i < t_q.",
    },
    entities: ["PPR", "CSR", "causal-graph"],
  },
  {
    id: "sem-02",
    tier: "SEMANTIC",
    omega: 3.0,
    tokens: 260,
    baseCSem: 0.84,
    baseCGraph: 0.79,
    ageOffsetHours: 48,
    title: {
      tr: "BAAI/bge-m3 Yoğun Gömme & HNSW",
      en: "BAAI/bge-m3 Dense Embeddings & HNSW",
    },
    excerpt: {
      tr: "1024 boyutlu L2-normalize gömmeler üzerinde nedensel maskeli kosinüs benzerliği.",
      en: "Causally masked cosine similarity over 1024-d L2-normalized dense embeddings.",
    },
    entities: ["bge-m3", "HNSW", "C_sem"],
  },
  {
    id: "epi-01",
    tier: "EPISODIC",
    omega: 2.0,
    tokens: 280,
    baseCSem: 0.78,
    baseCGraph: 0.54,
    ageOffsetHours: 12,
    title: {
      tr: "Oturum #14: Bağlantı Havuzu Ayarı",
      en: "Session #14: Connection Pool Tuning",
    },
    excerpt: {
      tr: "PostgreSQL max_connections=100 ve PgBouncer transaction pooling geçişi tartışıldı.",
      en: "Discussed migrating to PgBouncer transaction pooling with max_connections=100.",
    },
    entities: ["PostgreSQL", "PgBouncer", "latency"],
  },
  {
    id: "epi-02",
    tier: "EPISODIC",
    omega: 1.0,
    tokens: 310,
    baseCSem: 0.62,
    baseCGraph: 0.25,
    ageOffsetHours: 96,
    title: {
      tr: "Oturum #07: Geçici Log Formatı Notu",
      en: "Session #07: Temporary Log Format Note",
    },
    excerpt: {
      tr: "Hata ayıklama sırasında geçici JSONL döküm formatı denendi, sonra kaldırıldı.",
      en: "Tested a temporary JSONL dump format during debugging, later removed.",
    },
    entities: ["JSONL", "debug"],
  },
  {
    id: "epi-03",
    tier: "EPISODIC",
    omega: 1.0,
    tokens: 340,
    baseCSem: 0.51,
    baseCGraph: 0.18,
    ageOffsetHours: 192,
    title: {
      tr: "Oturum #03: Eski Prototip Taslağı",
      en: "Session #03: Early Prototype Scratchpad",
    },
    excerpt: {
      tr: "İlk hafta denenen sabit kayan pencere (sliding window) taslak notları.",
      en: "Early draft notes from the first-week fixed sliding-window prototype.",
    },
    entities: ["sliding-window", "prototype"],
  },
];

/**
 * Deterministic token-budgeted selector with pinned rule cap (B_rule <= 250)
 * and greedy MCDM packing for dynamic cards. Guarantees totalTokensUsed <= budgetTotal.
 */
export function packTokenBudget(
  cards: SimMemoryCard[],
  deltaHours: number,
  reinforcements: number,
  budgetTotal: number,
  ruleBudgetCap: number = EXOMIND_PARAMS.ruleBudgetCap
): BudgetPackResult {
  const effectiveRuleCap = Math.min(ruleBudgetCap, budgetTotal);
  const evaluated: EvaluatedSimCard[] = cards.map((card) => {
    const effectiveDeltaHours = deltaHours + card.ageOffsetHours;
    const cTemp =
      card.tier === "RULE"
        ? 1.0
        : computeEbbinghausRetention(effectiveDeltaHours, card.omega, reinforcements);
    const mcdm = computeMcdmScore(card.baseCSem, cTemp, card.baseCGraph);
    return {
      ...card,
      effectiveDeltaHours,
      cTemp,
      mcdm,
      selected: false,
      pinned: false,
    };
  });

  // 1. Pin RULE cards up to B_rule <= 250
  let ruleTokensUsed = 0;
  const ruleCards = evaluated
    .filter((c) => c.tier === "RULE")
    .sort((a, b) => b.mcdm.score - a.mcdm.score);

  for (const rc of ruleCards) {
    if (ruleTokensUsed + rc.tokens <= effectiveRuleCap) {
      rc.selected = true;
      rc.pinned = true;
      ruleTokensUsed += rc.tokens;
    } else {
      rc.exclusionReason = "rule_cap";
    }
  }

  // 2. Greedily pack non-RULE cards into remaining dynamic budget B_dyn = B - B_rule_used
  let dynamicTokensUsed = 0;
  const dynamicBudget = Math.max(0, budgetTotal - ruleTokensUsed);
  const dynCards = evaluated
    .filter((c) => c.tier !== "RULE")
    .sort((a, b) => b.mcdm.score - a.mcdm.score);

  for (const dc of dynCards) {
    if (dynamicTokensUsed + dc.tokens <= dynamicBudget) {
      dc.selected = true;
      dynamicTokensUsed += dc.tokens;
    } else {
      dc.exclusionReason = "budget";
    }
  }

  // Sort display order: pinned rules first, then selected by score, then excluded by score
  const ordered = [...evaluated].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (a.selected !== b.selected) return a.selected ? -1 : 1;
    return b.mcdm.score - a.mcdm.score;
  });

  return {
    cards: ordered,
    ruleTokensUsed,
    dynamicTokensUsed,
    totalTokensUsed: ruleTokensUsed + dynamicTokensUsed,
    budgetTotal,
    ruleBudgetCap: effectiveRuleCap,
  };
}

/**
 * 100% verified benchmark summaries from
 * C:\Users\Cem\Projects\cogmem-mcdm\results\tables\statistical_summary.json
 */
export interface MetricCI {
  mean: number;
  ciLow: number;
  ciHigh: number;
}

export interface AblationArmRow {
  armId: "arm1" | "arm2" | "arm3" | "arm4" | "arm5";
  label: { tr: string; en: string };
  shortLabel: string;
  mrr: MetricCI;
  recallAt5: MetricCI;
  tcr: MetricCI;
  latencyMs: MetricCI;
  etaSem: number;
  etaTemp: number;
  etaGraph: number;
  locomoMrr: number;
  locomoTcr: number;
}

export const BENCHMARK_META = {
  nDialogues: 464,
  nQueries: 3257,
  nAblationRows: 48855,
  nBudgetRows: 65140,
  nLlmRows: 2558,
  nTrRulesDialogues: 40,
  nSeeds: 3,
  nBootstrap: 1000,
  alpha: 0.05,
  budgetViolations: 0,
  datasets: {
    msc: 416,
    tr_rules: 40,
    locomo: 8,
  },
} as const;

export const ABLATION_ARMS: AblationArmRow[] = [
  {
    armId: "arm1",
    shortLabel: "Arm 1",
    label: { tr: "Arm 1 · Kayan Pencere", en: "Arm 1 · Sliding Window" },
    mrr: { mean: 0.064956, ciLow: 0.061367, ciHigh: 0.068928 },
    recallAt5: { mean: 0.029735, ciLow: 0.020483, ciHigh: 0.039198 },
    tcr: { mean: 0.103997, ciLow: 0.091853, ciHigh: 0.116744 },
    latencyMs: { mean: 0.014831, ciLow: 0.011494, ciHigh: 0.019391 },
    etaSem: 0.0,
    etaTemp: 0.0,
    etaGraph: 0.0,
    locomoMrr: 0.004547,
    locomoTcr: 0.947518,
  },
  {
    armId: "arm2",
    shortLabel: "Arm 2",
    label: { tr: "Arm 2 · Yalnız Semantik", en: "Arm 2 · Semantic-Only" },
    mrr: { mean: 0.670832, ciLow: 0.651879, ciHigh: 0.687319 },
    recallAt5: { mean: 0.846295, ciLow: 0.828835, ciHigh: 0.86336 },
    tcr: { mean: 0.10673, ciLow: 0.093791, ciHigh: 0.119713 },
    latencyMs: { mean: 1.252153, ciLow: 1.207403, ciHigh: 1.294988 },
    etaSem: 0.979892,
    etaTemp: 0.0,
    etaGraph: 0.0,
    locomoMrr: 0.326335,
    locomoTcr: 0.94771,
  },
  {
    armId: "arm3",
    shortLabel: "Arm 3",
    label: { tr: "Arm 3 · Semantik + Graf", en: "Arm 3 · Semantic + Graph" },
    mrr: { mean: 0.857464, ciLow: 0.843147, ciHigh: 0.872357 },
    recallAt5: { mean: 0.953203, ciLow: 0.940845, ciHigh: 0.965083 },
    tcr: { mean: 0.105471, ciLow: 0.092633, ciHigh: 0.119272 },
    latencyMs: { mean: 19.795628, ciLow: 15.086717, ciHigh: 25.469375 },
    etaSem: 0.702857,
    etaTemp: 0.0,
    etaGraph: 0.295466,
    locomoMrr: 0.407802,
    locomoTcr: 0.947642,
  },
  {
    armId: "arm4",
    shortLabel: "Arm 4",
    label: { tr: "Arm 4 · Tam Bilişsel MCDM", en: "Arm 4 · Full Cognitive MCDM" },
    mrr: { mean: 0.858394, ciLow: 0.844233, ciHigh: 0.872852 },
    recallAt5: { mean: 0.952704, ciLow: 0.940329, ciHigh: 0.964214 },
    tcr: { mean: 0.105421, ciLow: 0.093981, ciHigh: 0.118411 },
    latencyMs: { mean: 19.831687, ciLow: 14.862616, ciHigh: 25.823544 },
    etaSem: 0.578945,
    etaTemp: 0.161811,
    etaGraph: 0.259244,
    locomoMrr: 0.407277,
    locomoTcr: 0.947653,
  },
  {
    armId: "arm5",
    shortLabel: "Arm 5",
    label: { tr: "Arm 5 · MCDM + Çelişki Kapısı", en: "Arm 5 · MCDM + Contradiction Gate" },
    mrr: { mean: 0.829074, ciLow: 0.81212, ciHigh: 0.845674 },
    recallAt5: { mean: 0.915858, ciLow: 0.899948, ciHigh: 0.931153 },
    tcr: { mean: 0.122818, ciLow: 0.110195, ciHigh: 0.136913 },
    latencyMs: { mean: 19.796897, ciLow: 14.844025, ciHigh: 26.00872 },
    etaSem: 0.575646,
    etaTemp: 0.163559,
    etaGraph: 0.260795,
    locomoMrr: 0.346049,
    locomoTcr: 0.947608,
  },
];

export const PAIRWISE_COMPARISONS = {
  arm4VsArm2: {
    meanDiff: 0.187562,
    diffCiLow: 0.169843,
    diffCiHigh: 0.203294,
    pRaw: 1.541619e-55,
    pHolm: 3.083238e-55,
    rankBiserial: 0.895653,
    significant: true,
  },
  arm4VsArm3: {
    meanDiff: 0.000929,
    diffCiLow: -0.001791,
    diffCiHigh: 0.003412,
    pRaw: 0.278847,
    pHolm: 0.278847,
    rankBiserial: 0.161582,
    significant: false,
  },
} as const;

export interface CrModelArmRow {
  armId: "arm1" | "arm2" | "arm3" | "arm4" | "arm5";
  llama3Cr: MetricCI;
  qwen25Cr: MetricCI;
  llama3LatencyMs: number;
  qwen25LatencyMs: number;
}

export const CONTRADICTION_ARMS: CrModelArmRow[] = [
  {
    armId: "arm1",
    llama3Cr: { mean: 0.654167, ciLow: 0.570833, ciHigh: 0.729167 },
    qwen25Cr: { mean: 0.620833, ciLow: 0.516563, ciHigh: 0.725 },
    llama3LatencyMs: 1195.42,
    qwen25LatencyMs: 1499.28,
  },
  {
    armId: "arm2",
    llama3Cr: { mean: 0.683333, ciLow: 0.5875, ciHigh: 0.779167 },
    qwen25Cr: { mean: 0.708333, ciLow: 0.616667, ciHigh: 0.795833 },
    llama3LatencyMs: 1438.78,
    qwen25LatencyMs: 1636.95,
  },
  {
    armId: "arm3",
    llama3Cr: { mean: 0.670833, ciLow: 0.579167, ciHigh: 0.758437 },
    qwen25Cr: { mean: 0.716667, ciLow: 0.629167, ciHigh: 0.800104 },
    llama3LatencyMs: 1485.55,
    qwen25LatencyMs: 1613.54,
  },
  {
    armId: "arm4",
    llama3Cr: { mean: 0.6875, ciLow: 0.608299, ciHigh: 0.766667 },
    qwen25Cr: { mean: 0.769444, ciLow: 0.684722, ciHigh: 0.845868 },
    llama3LatencyMs: 1502.6,
    qwen25LatencyMs: 1491.84,
  },
  {
    armId: "arm5",
    llama3Cr: { mean: 0.626389, ciLow: 0.527778, ciHigh: 0.719444 },
    qwen25Cr: { mean: 0.7125, ciLow: 0.625, ciHigh: 0.798611 },
    llama3LatencyMs: 1808.01,
    qwen25LatencyMs: 2311.42,
  },
];

export const H1B_SUMMARY = {
  pooledArm4Cr: { mean: 0.728472, ciLow: 0.663194, ciHigh: 0.8 },
  pooledArm5Cr: { mean: 0.669444, ciLow: 0.598576, ciHigh: 0.743073 },
  pooledDiffPp: -5.902778,
  llamaDiffPp: -6.111111,
  qwenDiffPp: -5.694444,
  pRaw: 0.235183,
  pHolm: 0.705548,
  rankBiserial: -0.217949,
  decision: "FAIL_TO_REJECT_H0b" as const,
} as const;

export interface BudgetPoint {
  budget: 500 | 1000 | 1500 | 2000;
  arms: Record<
    "arm1" | "arm2" | "arm3" | "arm4" | "arm5",
    { mrr: number; recallAt5: number; tcr: number; latencyMs: number }
  >;
}

export const BUDGET_SENSITIVITY: BudgetPoint[] = [
  {
    budget: 500,
    arms: {
      arm1: { mrr: 0.031273, recallAt5: 0.029735, tcr: 0.463204, latencyMs: 0.007134 },
      arm2: { mrr: 0.670183, recallAt5: 0.846295, tcr: 0.463901, latencyMs: 0.639422 },
      arm3: { mrr: 0.85735, recallAt5: 0.953203, tcr: 0.462818, latencyMs: 19.910592 },
      arm4: { mrr: 0.85675, recallAt5: 0.952106, tcr: 0.462754, latencyMs: 20.22455 },
      arm5: { mrr: 0.825282, recallAt5: 0.914171, tcr: 0.463726, latencyMs: 19.882111 },
    },
  },
  {
    budget: 1000,
    arms: {
      arm1: { mrr: 0.064956, recallAt5: 0.029735, tcr: 0.103997, latencyMs: 0.015375 },
      arm2: { mrr: 0.670832, recallAt5: 0.846295, tcr: 0.10673, latencyMs: 1.119633 },
      arm3: { mrr: 0.857464, recallAt5: 0.953203, tcr: 0.105471, latencyMs: 19.972185 },
      arm4: { mrr: 0.858394, recallAt5: 0.952704, tcr: 0.105421, latencyMs: 19.837751 },
      arm5: { mrr: 0.829074, recallAt5: 0.915858, tcr: 0.122818, latencyMs: 19.889786 },
    },
  },
  {
    budget: 1500,
    arms: {
      arm1: { mrr: 0.065785, recallAt5: 0.029735, tcr: 0.023593, latencyMs: 0.01249 },
      arm2: { mrr: 0.67091, recallAt5: 0.846295, tcr: 0.025032, latencyMs: 1.147896 },
      arm3: { mrr: 0.857497, recallAt5: 0.953203, tcr: 0.024757, latencyMs: 19.804609 },
      arm4: { mrr: 0.858367, recallAt5: 0.952717, tcr: 0.024753, latencyMs: 19.856965 },
      arm5: { mrr: 0.829619, recallAt5: 0.915846, tcr: 0.053872, latencyMs: 19.78751 },
    },
  },
  {
    budget: 2000,
    arms: {
      arm1: { mrr: 0.065793, recallAt5: 0.029735, tcr: 0.015677, latencyMs: 0.012548 },
      arm2: { mrr: 0.670924, recallAt5: 0.846295, tcr: 0.019462, latencyMs: 1.081391 },
      arm3: { mrr: 0.857501, recallAt5: 0.953203, tcr: 0.019461, latencyMs: 19.751876 },
      arm4: { mrr: 0.858373, recallAt5: 0.952732, tcr: 0.019461, latencyMs: 19.943137 },
      arm5: { mrr: 0.830049, recallAt5: 0.915846, tcr: 0.049999, latencyMs: 19.852783 },
    },
  },
];
