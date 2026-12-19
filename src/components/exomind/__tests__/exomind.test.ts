import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "@/proxy";
import { GET as getRobots } from "@/app/robots.txt/route";
import { GET as getSitemap } from "@/app/sitemap.xml/route";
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
    process.env.EXOMIND_SUMMARY_PATH ??
      path.resolve(__dirname, "../../../../../exomind/results/tables/statistical_summary.json")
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

describe("ExoMind v0.6.3 brand hygiene, anti-slop & playback invariants", () => {
  const repoRoot = path.resolve(__dirname, "../../../..");
  const sourceFiles = [
    "src/app/(exomind)/exomind/layout.tsx",
    "src/app/(exomind)/exomind/exomind.css",
    "src/app/(exomind)/exomind/page.tsx",
    "src/app/(exomind)/exomind/docs/page.tsx",
    "src/components/exomind/ExoMindSite.tsx",
    "src/components/exomind/KeynoteHero.tsx",
    "src/components/exomind/KeynoteFilmSection.tsx",
    "src/components/exomind/VideoBentoSection.tsx",
    "src/components/exomind/AgentIntegrationSection.tsx",
    "src/components/exomind/HookLifecycleSection.tsx",
    "src/components/exomind/KeynoteProofSection.tsx",
    "src/components/exomind/ExoMindVideoPlayer.tsx",
    "src/components/exomind/ExoMindDocs.tsx",
    "src/components/exomind/exomindData.ts",
  ].map((rel) => ({
    rel,
    content: fs.readFileSync(path.join(repoRoot, rel), "utf-8"),
  }));

  it("contains zero retired tagline or banned AI-slop phrases", () => {
    const bannedPatterns = [
      /unutmay[ıi]\s+bilen/i,
      /knows\s+what\s+to\s+forget/i,
      /knows\s+how\s+to\s+forget/i,
      /s[ıi]f[ıi]r\s+unutma/i,
      /zero\s+forgetting/i,
      /devrim\s+niteli[ğg]inde/i,
      /saniyeler\s+i[çc]inde/i,
      /ak[ıi]ll[ıi]ca/i,
      /sorunsuz/i,
      /kilidini\s+a[çc]/i,
      /\bgracefully\b/i,
      /\bcleanly\b/i,
      /\bsleek\b/i,
      /\bseamlessly\b/i,
      /\bsupercharge\b/i,
      /\brevolutionary\b/i,
      /not\s+just\s+keyword/i,
      /yaln[ıi]zca\s+benzer\s+kelimeleri\s+de[ğg]il/i,
      /30\s+g[üu]n\s+ileri\s+sar/i,
      /fast-forward\s+30\s+days/i,
      /<Sparkles\b/,
      /OBSIDIAN GRAPH PREVIEW/,
    ];

    for (const file of sourceFiles) {
      for (const pattern of bannedPatterns) {
        expect(
          pattern.test(file.content),
          `${file.rel} matched forbidden pattern ${pattern}`
        ).toBe(false);
      }
    }
  });

  it("contains zero portfolio orange or rusty amber color leaks", () => {
    const forbiddenHex = [/#e86a33/i, /#ea580c/i, /#a4351d/i, /#b45309/i, /#fffbeb/i];
    for (const file of sourceFiles) {
      for (const hex of forbiddenHex) {
        expect(
          hex.test(file.content),
          `${file.rel} contains forbidden off-brand hex ${hex}`
        ).toBe(false);
      }
    }
  });

  it("enforces autoPlay={false} and loop={false} on narrated ExoMindVideoPlayer and uses a single focused flagship video", () => {
    const player = sourceFiles.find((f) => f.rel.endsWith("ExoMindVideoPlayer.tsx"))!;
    expect(player.content).toContain("autoPlay={false}");
    expect(player.content).toContain("loop={false}");

    const teaserVideoRefs = sourceFiles.filter((f) =>
      /exomind-teaser-(?:tr|en)\.mp4/.test(f.content)
    );
    expect(teaserVideoRefs.map((f) => f.rel)).toEqual([
      "src/components/exomind/KeynoteFilmSection.tsx",
    ]);

    const playerUsages = sourceFiles.filter((f) => f.content.includes("<ExoMindVideoPlayer"));
    expect(playerUsages.map((f) => f.rel)).toEqual([
      "src/components/exomind/KeynoteFilmSection.tsx",
    ]);
  });

  it("reflects approved v0.6.3 hero positioning, 6 lifecycle hooks, 12-tool MCP, exomind import, mobile bridge, audit, rollback, and non-interactive init parity", () => {
    const hero = sourceFiles.find((f) => f.rel.endsWith("KeynoteHero.tsx"))!;
    expect(hero.content).toContain("Ajanların için yerel ikinci beyin.");
    expect(hero.content).toContain("A local second brain for your AI agents.");
    expect(hero.content).not.toContain("Kodlama ajanları için yerel bellek.");
    expect(hero.content).not.toContain("Local-first memory for coding agents.");
    expect(hero.content).toContain("v0.6.3");
    expect(hero.content).not.toContain("v0.6.1");
    expect(hero.content).not.toContain("v0.5.0");
    expect(hero.content).not.toContain("v0.4.0");
    expect(hero.content).not.toContain("optional Jev");
    expect(hero.content).not.toContain("opsiyonel Jev");
    expect(hero.content).toContain("OpenAPI 3.1");
    expect(hero.content).toContain("OAuth 2.1");
    expect(hero.content).toContain("176/176");

    const layout = sourceFiles.find((f) => f.rel.endsWith("layout.tsx"))!;
    expect(layout.content).toContain("A Local Second Brain for Your AI Agents");
    expect(layout.content).not.toContain("Local-First Memory for Coding Agents");
    expect(layout.content).toContain('<html lang="en"');
    expect(layout.content).not.toContain("cemyildiz.net");
    expect(layout.content).not.toContain("cemyildiz-theme");
    expect(layout.content).toContain("v0.6.3");
    expect(layout.content).not.toContain("v0.6.1");
    expect(layout.content).toContain("SoftwareApplication");
    expect(layout.content).toContain("teaser-poster-en.jpg?v=8");
    expect(layout.content).not.toContain("v0.5.0");

    const film = sourceFiles.find((f) => f.rel.endsWith("KeynoteFilmSection.tsx"))!;
    expect(film.content).toContain("v0.6.3");
    expect(film.content).not.toContain("v0.6.1");
    expect(film.content).toContain("exomind import");
    expect(film.content).toContain("exomind-teaser-en.mp4?v=8");
    expect(film.content).toContain("exomind-teaser-tr.mp4?v=8");
    expect(film.content).not.toContain("v0.5.0");
    expect(film.content).not.toContain("exomind audit && exomind doctor");

    const docs = sourceFiles.find((f) => f.rel.endsWith("ExoMindDocs.tsx"))!;
    expect(docs.content).toContain("v0.6.3");
    expect(docs.content).not.toContain("v0.6.1");
    expect(docs.content).not.toContain("v0.5.0");
    expect(docs.content).not.toContain("v0.4.0");
    expect(docs.content).toContain('useState<Lang>("en")');
    expect(docs.content).toContain("exomind import");
    expect(docs.content).toContain("uv tool install exomind");
    expect(docs.content).toContain("cd exomind");
    expect(docs.content).not.toContain('git clone https://github.com/cemyildizcy/exomind.git && uv pip install');
    expect(docs.content).toContain("exomind mcp");
    expect(docs.content).toContain("exomind serve");
    expect(docs.content).toContain("exomind export");
    expect(docs.content).toContain("exomind ingest");
    expect(docs.content).toContain("exomind prompt");
    expect(docs.content).toContain("exomind_context");
    expect(docs.content).toContain("exomind_session_end");
    expect(docs.content).toContain("exomind hooks install --auto --mcp");
    expect(docs.content).toContain('init_exomind_workspace("./my-project", profile)');
    expect(docs.content).toContain("decision.ranked_breakdowns");
    expect(docs.content).toContain("decision.vault_hits");
    expect(docs.content).toContain("load_active_workspace");
    expect(docs.content).not.toContain("pipeline.query");
    expect(docs.content).not.toContain("card.score");
    expect(docs.content).not.toContain("card.content");
    expect(docs.content).toContain("# 6. Açık iş başlıklarını yönet");
    expect(docs.content).toContain("# 6. Manage threads");
    expect(docs.content).toContain("https://www.exomind.tr/kurulum.md");
    expect(docs.content).toContain("https://www.exomind.tr/setup.md");
    expect(docs.content).toContain("~/Documents/<AdSoyad>OS");
    expect(docs.content).toContain("YENİ BİR SOHBET");
    expect(docs.content).toContain("exomind update");
    expect(docs.content).toContain("exomind rollback");
    expect(docs.content).toContain("exomind audit");
    expect(docs.content).toContain("exomind threads");
    expect(docs.content).toContain("thread close");
    expect(docs.content).toContain("exomind_threads");
    expect(docs.content).toContain("exomind_thread_close");
    expect(docs.content).toContain("exomind_audit");
    expect(docs.content).toContain("Memory hygiene");
    expect(docs.content).toContain("User Data Sanctuary");
    expect(docs.content).toContain("176/176");
    expect(docs.content).not.toContain("144/144");
    expect(docs.content).toContain("--jev");
    expect(docs.content).toContain("user-prompt");
    expect(docs.content).toContain("post-tool");
    expect(docs.content).toContain("pre-compact");
    expect(docs.content).toContain("stop");
    expect(docs.content).toContain(".codex/config.toml");
    expect(docs.content).toContain("2026-12-13_0634_paycore-stripe-webhook.md");
    expect(docs.content).toContain("exomind sync");
    expect(docs.content).toContain("lang={lang}");
    expect(docs.content).not.toContain("5 soruluk");
    expect(docs.content).not.toContain("5-step");

    const site = sourceFiles.find((f) => f.rel.endsWith("ExoMindSite.tsx"))!;
    expect(site.content).toContain("v0.6.3");
    expect(site.content).toContain('useState<Lang>("en")');
    expect(site.content).not.toContain("v0.6.1");
    expect(site.content).not.toContain("v0.5.0");
    expect(site.content).not.toContain("v0.4.0");
    expect(site.content).toContain("lang={lang}");

    const agents = sourceFiles.find((f) => f.rel.endsWith("AgentIntegrationSection.tsx"))!;
    expect(agents.content).toContain("v0.6.3");
    expect(agents.content).not.toContain("v0.6.1");
    expect(agents.content).not.toContain("v0.5.0");
    expect(agents.content).not.toContain("v0.4.0");
    expect(agents.content).toContain('useState<AgentKey>("claude")');
    expect(agents.content).toContain("Windsurf");
    expect(agents.content).toContain(".agents/skills/exomind/SKILL.md");
    expect(agents.content).not.toContain(".agents/rules/exomind.md");
    expect(agents.content).toContain(".cursor/rules/exomind.mdc + .cursor/mcp.json + .mcp.json");
    expect(agents.content).toContain("kullanıcıyı terminale yönlendirme");
    expect(agents.content).toContain('trust_level = "trusted"');
    expect(agents.content).toContain("https://www.exomind.tr/kurulum.md");
    expect(agents.content).toContain("https://www.exomind.tr/setup.md");
    expect(agents.content).toContain("~/Documents/<AdSoyad>OS");
    expect(agents.content).toContain("YENİ BİR SOHBET");
    expect(agents.content).toContain(".codex/config.toml");
    expect(agents.content).toContain("exomind serve");
    expect(agents.content).toContain("exomind export");
    expect(agents.content).toContain("exomind ingest");
    expect(agents.content).toContain("exomind prompt --agent");
    expect(agents.content).toContain("exomind_context");
    expect(agents.content).toContain("exomind_session_end");

    const kurulumMd = fs.readFileSync(path.join(repoRoot, "public/exomind/kurulum.md"), "utf-8");
    expect(kurulumMd).toContain("~/Documents/<AdSoyad>OS");
    expect(kurulumMd).toContain('trust_level = "trusted"');
    expect(kurulumMd).toContain("--import-existing");
    expect(kurulumMd).toContain("YENİ BİR SOHBET");

    const setupMd = fs.readFileSync(path.join(repoRoot, "public/exomind/setup.md"), "utf-8");
    expect(setupMd).toContain("~/Documents/<NameSurname>OS");
    expect(setupMd).toContain('trust_level = "trusted"');
    expect(setupMd).toContain("--import-existing");
    expect(setupMd).toContain("NEW CHAT");

    const docsPage = sourceFiles.find((f) => f.rel.endsWith("docs/page.tsx"))!;
    expect(docsPage.content).toContain("v0.6.3");
    expect(docsPage.content).not.toContain("v0.6.1");
    expect(docsPage.content).toContain("SoftwareApplication");
    expect(docsPage.content).toContain("teaser-poster-en.jpg?v=8");
    expect(docsPage.content).not.toContain("v0.5.0");
    expect(docsPage.content).not.toContain("v0.4.0");

    const css = sourceFiles.find((f) => f.rel.endsWith("exomind.css"))!;
    expect(css.content).toContain(".exomind-root code");
    expect(css.content).toContain("--font-exomind-mono");
    expect(css.content).toContain('"calt" 0');
  });

  it("isolates exomind.tr from portfolio chrome and providers via layout segment (host-rewrite safe)", () => {
    const siteChrome = fs.readFileSync(
      path.join(repoRoot, "src/components/layout/SiteChrome.tsx"),
      "utf8"
    );
    const appProviders = fs.readFileSync(
      path.join(repoRoot, "src/components/providers/AppProviders.tsx"),
      "utf8"
    );
    expect(siteChrome).toContain("useSelectedLayoutSegment");
    expect(siteChrome).toContain('segment === "exomind"');
    expect(siteChrome).not.toContain('pathname?.startsWith("/exomind")');
    expect(appProviders).toContain("useSelectedLayoutSegment");
    expect(appProviders).toContain('segment === "exomind"');
  });
});

describe("exomind.tr 100% host isolation (proxy, robots.txt, sitemap.xml)", () => {
  const makeRequest = (host: string, pathnameWithSearch: string) =>
    new NextRequest(`https://${host}${pathnameWithSearch}`, {
      headers: { host },
    });

  it("rewrites valid exomind.tr / www.exomind.tr routes without apex<->www redirect loops", () => {
    for (const host of ["exomind.tr", "www.exomind.tr"]) {
      const rootRes = proxy(makeRequest(host, "/"));
      expect(rootRes.status).toBe(200);
      expect(rootRes.headers.get("location")).toBeNull();
      expect(rootRes.headers.get("x-middleware-rewrite")).toMatch(/\/exomind$/);

      const docsRes = proxy(makeRequest(host, "/docs"));
      expect(docsRes.headers.get("x-middleware-rewrite")).toMatch(/\/exomind\/docs$/);

      const docsSlashRes = proxy(makeRequest(host, "/docs/"));
      expect(docsSlashRes.headers.get("x-middleware-rewrite")).toMatch(/\/exomind\/docs$/);

      const paperRes = proxy(makeRequest(host, "/paper.pdf"));
      expect(paperRes.headers.get("x-middleware-rewrite")).toMatch(
        /\/exomind\/ExoMind_TUBITAK_2209A_Paper\.pdf$/
      );

      for (const iconPath of ["/favicon.ico", "/icon.svg", "/apple-touch-icon.png"]) {
        const iconRes = proxy(makeRequest(host, iconPath));
        expect(iconRes.headers.get("x-middleware-rewrite")).toMatch(/\/exomind\/logo\.svg$/);
      }

      for (const passPath of [
        "/robots.txt",
        "/sitemap.xml",
        "/_next/static/chunks/main.js",
        "/exomind/media/exomind-teaser-en.mp4",
        "/exomind/logos/claude.svg",
        "/exomind/logo.svg",
        "/exomind/kurulum.md",
        "/exomind/setup.md",
      ]) {
        const passRes = proxy(makeRequest(host, passPath));
        expect(passRes.headers.get("x-middleware-next")).toBe("1");
      }

      const kurulumRes = proxy(makeRequest(host, "/kurulum.md"));
      expect(kurulumRes.headers.get("x-middleware-rewrite")).toBe(
        `https://${host}/exomind/kurulum.md`
      );
      const setupRes = proxy(makeRequest(host, "/setup.md"));
      expect(setupRes.headers.get("x-middleware-rewrite")).toBe(
        `https://${host}/exomind/setup.md`
      );
    }
  });

  it("canonicalizes /exomind and /exomind/docs via 308 on exomind.tr", () => {
    const res1 = proxy(makeRequest("www.exomind.tr", "/exomind?lang=tr"));
    expect(res1.status).toBe(308);
    expect(res1.headers.get("location")).toBe("https://www.exomind.tr/?lang=tr");

    const res2 = proxy(makeRequest("www.exomind.tr", "/exomind/docs?lang=en"));
    expect(res2.status).toBe(308);
    expect(res2.headers.get("location")).toBe("https://www.exomind.tr/docs?lang=en");
  });

  it("returns standalone #0B0D12 ExoMind 404 for all portfolio/API paths on www.exomind.tr", async () => {
    const blockedPaths = [
      "/ilactakip",
      "/ilactakip/dashboard",
      "/api/ilactakip/status",
      "/erasmus",
      "/blog",
      "/updates",
      "/work/exomind",
      "/rover",
      "/os",
      "/nonexistent-page",
    ];

    for (const p of blockedPaths) {
      const res = proxy(makeRequest("www.exomind.tr", p));
      expect(res.status, `Expected 404 for ${p}`).toBe(404);
      const html = await res.text();
      expect(html).toContain("#0B0D12");
      expect(html).toContain("ExoMind");
      expect(html).not.toContain("cemyildiz.net");
      expect(html).not.toContain("ilactakip");
      expect(html).not.toContain("erasmus");
    }
  });

  it("returns 404 with zero redirect for cemyildiz.net/exomind* and passes normal portfolio routes", () => {
    const portRoot = proxy(makeRequest("cemyildiz.net", "/exomind?lang=en"));
    expect(portRoot.status).toBe(404);
    expect(portRoot.headers.get("location")).toBeNull();

    const portDocs = proxy(makeRequest("www.cemyildiz.net", "/exomind/docs"));
    expect(portDocs.status).toBe(404);
    expect(portDocs.headers.get("location")).toBeNull();

    const portBlog = proxy(makeRequest("cemyildiz.net", "/blog"));
    expect(portBlog.headers.get("x-middleware-next")).toBe("1");
  });

  it("serves host-isolated robots.txt with zero cross-domain leaks", async () => {
    const exoRes = getRobots(
      new Request("https://www.exomind.tr/robots.txt", {
        headers: { host: "www.exomind.tr" },
      })
    );
    const exoText = await exoRes.text();
    expect(exoText).toBe("User-agent: *\nAllow: /\n\nSitemap: https://www.exomind.tr/sitemap.xml\n");
    expect(exoText).not.toContain("cemyildiz.net");
    expect(exoText).not.toContain("ilactakip");
    expect(exoText).not.toContain("erasmus");

    const portRes = getRobots(
      new Request("https://cemyildiz.net/robots.txt", {
        headers: { host: "cemyildiz.net" },
      })
    );
    const portText = await portRes.text();
    expect(portText).toContain("Disallow: /ilactakip");
    expect(portText).toContain("Disallow: /erasmus");
    expect(portText).toContain("Disallow: /exomind");
    expect(portText).toContain("Sitemap: https://cemyildiz.net/sitemap.xml");
  });

  it("serves host-isolated sitemap.xml with zero cross-domain leaks", async () => {
    const exoRes = getSitemap(
      new Request("https://www.exomind.tr/sitemap.xml", {
        headers: { host: "www.exomind.tr" },
      })
    );
    const exoXml = await exoRes.text();
    expect(exoXml).toContain("<loc>https://www.exomind.tr</loc>");
    expect(exoXml).toContain("<loc>https://www.exomind.tr/docs</loc>");
    expect(exoXml).toContain("<loc>https://www.exomind.tr/paper.pdf</loc>");
    expect(exoXml).not.toContain("cemyildiz.net");
    expect(exoXml).not.toContain("ilactakip");
    expect(exoXml).not.toContain("erasmus");

    const portRes = getSitemap(
      new Request("https://cemyildiz.net/sitemap.xml", {
        headers: { host: "cemyildiz.net" },
      })
    );
    const portXml = await portRes.text();
    expect(portXml).toContain("<loc>https://cemyildiz.net</loc>");
    expect(portXml).toContain("<loc>https://cemyildiz.net/blog</loc>");
    expect(portXml).not.toContain("/exomind");
    expect(portXml).not.toContain("exomind.tr");
  });
});
