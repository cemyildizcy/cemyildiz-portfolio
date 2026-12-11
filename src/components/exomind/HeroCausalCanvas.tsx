"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Check, Copy, ExternalLink, FileText, Package, Terminal } from "lucide-react";
import type { Lang } from "./exomindData";

interface HeroCausalCanvasProps {
  lang: Lang;
}

interface GraphNode {
  id: number;
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  tier: "RULE" | "SEMANTIC" | "EPISODIC";
  label: string;
  radius: number;
  phase: number;
}

interface GraphEdge {
  from: number;
  to: number;
  pulseOffset: number;
}

const HERO_COPY = {
  tr: {
    eyebrow: "TÜBİTAK 2209-A · AÇIK KAYNAK BİLİŞSEL BELLEK MİMARİSİ",
    titleBefore: "Kayan pencereleri bırakın.",
    titleSerif: "Açıklanabilir",
    titleAfter: "bilişsel bellek.",
    subtitle:
      "ExoMind (CogMem-MCDM), uzun ufuklu yapay zekâ ajanlarında düz top-k semantik aramanın yerine üç dikey eksenli (Semantik, Ebbinghaus Zamansal Kalıcılık, Nedensel Kavram Grafı PPR) çok kriterli karar kapısı ve sabitlenmiş kural bütçesi (B_rule ≤ 250) koyar.",
    copyDone: "Kopyalandı",
    copyCmd: "Kopyala",
    ctaGithub: "GitHub Deposu",
    ctaPypi: "PyPI Paketi",
    ctaPaper: "PDF Bildiri (IEEE)",
    canvasTitle: "NEDENSEL KAVRAM GRAFI · CANLI PPR ALANI",
    canvasHint: "İmleci düğümler üzerinde gezdirin",
    legendRule: "M_rule · ω=5.0",
    legendSem: "M_sem · C_sem",
    legendEpi: "M_epi · R(t)",
    telemetry: [
      { label: "Genel MRR (Arm 4)", value: "0.8584", sub: "+0.1876 vs Semantik" },
      { label: "LoCoMo TCR", value: "94.77%", sub: "B = 1000 token" },
      { label: "Ortalama Gecikme", value: "19.83 ms", sub: "Nedensel sorgu başına" },
      { label: "Bütçe İhlali", value: "0 / 48.855", sub: "Kesin L_used ≤ B" },
    ],
  },
  en: {
    eyebrow: "TÜBİTAK 2209-A · OPEN-SOURCE COGNITIVE MEMORY",
    titleBefore: "Beyond flat top-k retrieval.",
    titleSerif: "Explainable",
    titleAfter: "cognitive memory.",
    subtitle:
      "ExoMind (CogMem-MCDM) replaces flat semantic retrieval in long-horizon AI agents with a strictly causal three-axis decision gate—Dense Semantics, Ebbinghaus Temporal Retention, and Causal Concept-Graph PPR—paired with a pinned invariant rule cap (B_rule ≤ 250).",
    copyDone: "Copied",
    copyCmd: "Copy",
    ctaGithub: "GitHub Repo",
    ctaPypi: "PyPI Package",
    ctaPaper: "IEEE Paper (PDF)",
    canvasTitle: "CAUSAL CONCEPT GRAPH · LIVE PPR FIELD",
    canvasHint: "Move cursor across memory nodes",
    legendRule: "M_rule · ω=5.0",
    legendSem: "M_sem · C_sem",
    legendEpi: "M_epi · R(t)",
    telemetry: [
      { label: "Overall MRR (Arm 4)", value: "0.8584", sub: "+0.1876 vs Semantic" },
      { label: "LoCoMo TCR", value: "94.77%", sub: "at B = 1000 tokens" },
      { label: "Mean Latency", value: "19.83 ms", sub: "per causal query" },
      { label: "Budget Violations", value: "0 / 48,855", sub: "Strict L_used ≤ B" },
    ],
  },
} as const;

function buildInitialGraph(width: number, height: number): {
  nodes: GraphNode[];
  edges: GraphEdge[];
} {
  // Deterministic 22-node causal topology (t_0 -> t_q left to right)
  const specs: Array<{
    rx: number;
    ry: number;
    tier: "RULE" | "SEMANTIC" | "EPISODIC";
    label: string;
  }> = [
    { rx: 0.12, ry: 0.18, tier: "RULE", label: "M_rule:01" },
    { rx: 0.34, ry: 0.14, tier: "RULE", label: "M_rule:02" },
    { rx: 0.62, ry: 0.16, tier: "RULE", label: "B_rule≤250" },
    { rx: 0.86, ry: 0.22, tier: "RULE", label: "Gate PIN" },

    { rx: 0.14, ry: 0.44, tier: "SEMANTIC", label: "bge-m3" },
    { rx: 0.28, ry: 0.36, tier: "SEMANTIC", label: "HNSW" },
    { rx: 0.42, ry: 0.48, tier: "SEMANTIC", label: "CSR PPR" },
    { rx: 0.56, ry: 0.38, tier: "SEMANTIC", label: "C_sem" },
    { rx: 0.71, ry: 0.46, tier: "SEMANTIC", label: "C_graph" },
    { rx: 0.86, ry: 0.5, tier: "SEMANTIC", label: "S(c,q)" },
    { rx: 0.22, ry: 0.58, tier: "SEMANTIC", label: "entity" },
    { rx: 0.5, ry: 0.62, tier: "SEMANTIC", label: "w₁=0.50" },
    { rx: 0.77, ry: 0.66, tier: "SEMANTIC", label: "w₃=0.45" },

    { rx: 0.1, ry: 0.74, tier: "EPISODIC", label: "t-72h" },
    { rx: 0.24, ry: 0.84, tier: "EPISODIC", label: "t-48h" },
    { rx: 0.38, ry: 0.76, tier: "EPISODIC", label: "R(Δt)" },
    { rx: 0.52, ry: 0.86, tier: "EPISODIC", label: "S₀=450h" },
    { rx: 0.66, ry: 0.78, tier: "EPISODIC", label: "β=0.69" },
    { rx: 0.82, ry: 0.84, tier: "EPISODIC", label: "B=1000" },
    { rx: 0.32, ry: 0.66, tier: "EPISODIC", label: "nᵢ=2" },
    { rx: 0.61, ry: 0.56, tier: "EPISODIC", label: "t_i<t_q" },
    { rx: 0.45, ry: 0.28, tier: "SEMANTIC", label: "η_attr" },
  ];

  const nodes: GraphNode[] = specs.map((s, idx) => {
    const x = s.rx * width;
    const y = s.ry * height;
    return {
      id: idx,
      x,
      y,
      baseX: x,
      baseY: y,
      vx: 0,
      vy: 0,
      tier: s.tier,
      label: s.label,
      radius: s.tier === "RULE" ? 6.5 : s.tier === "SEMANTIC" ? 5.2 : 4.2,
      phase: idx * 0.7,
    };
  });

  // Strictly causal edges (from lower rx to higher rx)
  const edgePairs: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 3],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 8],
    [8, 9],
    [4, 10],
    [10, 11],
    [11, 12],
    [12, 9],
    [13, 14],
    [14, 15],
    [15, 16],
    [16, 17],
    [17, 18],
    [10, 19],
    [19, 15],
    [6, 20],
    [20, 8],
    [5, 21],
    [21, 7],
    [21, 2],
    [7, 3],
    [11, 20],
    [17, 12],
    [18, 9],
  ];

  const edges: GraphEdge[] = edgePairs.map(([from, to], idx) => ({
    from,
    to,
    pulseOffset: (idx * 0.17) % 1,
  }));

  return { nodes, edges };
}

export function HeroCausalCanvas({ lang }: HeroCausalCanvasProps) {
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -999,
    y: -999,
    active: false,
  });
  const t = HERO_COPY[lang];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("pip install exomind");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let width = canvas.clientWidth || 540;
    let height = canvas.clientHeight || 360;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = canvas.clientWidth || 540;
      height = canvas.clientHeight || 360;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    let graph = buildInitialGraph(width, height);

    const onResize = () => {
      resize();
      graph = buildInitialGraph(width, height);
    };
    window.addEventListener("resize", onResize);

    const drawFrame = (timeMs: number) => {
      const sec = timeMs * 0.001;
      const ptr = pointerRef.current;

      // 1. Warm stone canvas background (#EFECE6) + subtle dot grid
      ctx.fillStyle = "#EFECE6";
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = "#D4CEC4";
      const step = 22;
      for (let gx = 14; gx < width; gx += step) {
        for (let gy = 14; gy < height; gy += step) {
          ctx.fillRect(gx, gy, 1.2, 1.2);
        }
      }

      // 2. Update node positions (spring back to base + subtle cursor attraction)
      for (const node of graph.nodes) {
        const driftX = prefersReduced ? 0 : Math.cos(sec * 0.7 + node.phase) * 2.4;
        const driftY = prefersReduced ? 0 : Math.sin(sec * 0.85 + node.phase) * 2.4;
        let targetX = node.baseX + driftX;
        let targetY = node.baseY + driftY;

        if (ptr.active && !prefersReduced) {
          const dx = ptr.x - node.baseX;
          const dy = ptr.y - node.baseY;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && dist > 1) {
            const pull = ((140 - dist) / 140) * 18;
            targetX += (dx / dist) * pull;
            targetY += (dy / dist) * pull;
          }
        }

        node.x += (targetX - node.x) * 0.14;
        node.y += (targetY - node.y) * 0.14;
      }

      // 3. Draw directed causal edges + Swiss Cobalt PPR pulse waves
      for (const edge of graph.edges) {
        const a = graph.nodes[edge.from];
        const b = graph.nodes[edge.to];
        const isRuleEdge = a.tier === "RULE" && b.tier === "RULE";

        const nearPointer =
          ptr.active &&
          (Math.hypot(ptr.x - a.x, ptr.y - a.y) < 135 ||
            Math.hypot(ptr.x - b.x, ptr.y - b.y) < 135);

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = isRuleEdge
          ? "rgba(180, 83, 9, 0.55)"
          : nearPointer
            ? "rgba(29, 78, 216, 0.72)"
            : "rgba(51, 65, 85, 0.26)";
        ctx.lineWidth = nearPointer || isRuleEdge ? 1.5 : 1;
        ctx.stroke();

        // Traveling PPR signal pulse dot
        if (!prefersReduced) {
          const speed = nearPointer ? 0.55 : 0.24;
          const p = (sec * speed + edge.pulseOffset) % 1;
          const px = a.x + (b.x - a.x) * p;
          const py = a.y + (b.y - a.y) * p;

          ctx.beginPath();
          ctx.arc(px, py, nearPointer ? 2.8 : 1.9, 0, Math.PI * 2);
          ctx.fillStyle = isRuleEdge ? "#B45309" : "#1D4ED8";
          ctx.fill();
        }
      }

      // 4. Draw nodes (RULE = ochre diamond, SEMANTIC = cobalt circle, EPISODIC = emerald square)
      ctx.font = '500 9.5px "JetBrains Mono", ui-monospace, monospace';
      for (const node of graph.nodes) {
        const near =
          ptr.active && Math.hypot(ptr.x - node.x, ptr.y - node.y) < 120;

        if (node.tier === "RULE") {
          ctx.save();
          ctx.translate(node.x, node.y);
          ctx.rotate(Math.PI / 4);
          const s = near ? 10 : 8.5;
          ctx.fillStyle = "#B45309";
          ctx.fillRect(-s / 2, -s / 2, s, s);
          ctx.strokeStyle = "#F8F7F4";
          ctx.lineWidth = 1.25;
          ctx.strokeRect(-s / 2, -s / 2, s, s);
          ctx.restore();
        } else if (node.tier === "SEMANTIC") {
          ctx.beginPath();
          ctx.arc(node.x, node.y, near ? node.radius + 1.5 : node.radius, 0, Math.PI * 2);
          ctx.fillStyle = "#1D4ED8";
          ctx.fill();
          ctx.strokeStyle = "#F8F7F4";
          ctx.lineWidth = 1.4;
          ctx.stroke();
        } else {
          const s = near ? 8.5 : 7;
          ctx.fillStyle = "#047857";
          ctx.fillRect(node.x - s / 2, node.y - s / 2, s, s);
          ctx.strokeStyle = "#F8F7F4";
          ctx.lineWidth = 1.2;
          ctx.strokeRect(node.x - s / 2, node.y - s / 2, s, s);
        }

        // Crisp node label
        ctx.fillStyle = near ? "#0D1117" : "#4B5563";
        ctx.fillText(node.label, node.x + 9, node.y + 3);
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section
      aria-labelledby="exomind-hero-title"
      className="border-b border-[#E2DDD5] bg-[#F8F7F4]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
        {/* Eyebrow row */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 flex flex-wrap items-center gap-3"
        >
          <span
            className="inline-flex items-center gap-2 border border-[#E2DDD5] bg-[#FFFFFF] px-2.5 py-1 rounded-[2px] text-[0.7rem] tracking-[0.06em] text-[#4B5563]"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            <span className="h-1.5 w-1.5 rounded-[1px] bg-[#1D4ED8]" />
            {t.eyebrow}
          </span>
          <span
            className="text-[0.72rem] text-[#6B7280]"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            MIT · Python 3.11+ · N=464 Hold-Out
          </span>
        </motion.div>

        {/* Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Editorial Typography & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <h1
              id="exomind-hero-title"
              className="text-[clamp(2.25rem,4.6vw,3.55rem)] leading-[1.06] tracking-[-0.03em] text-[#0D1117] font-semibold"
            >
              <span className="block text-[#4B5563] font-medium text-[clamp(1.6rem,3vw,2.25rem)] mb-1">
                {t.titleBefore}
              </span>
              <span
                className="italic font-normal text-[#1D4ED8] text-[1.1em] mr-2.5"
                style={{ fontFamily: "var(--font-exomind-serif), Georgia, serif" }}
              >
                {t.titleSerif}
              </span>
              <span>{t.titleAfter}</span>
            </h1>

            <p className="text-[0.98rem] leading-[1.72] text-[#4B5563] max-w-[54ch]">
              {t.subtitle}
            </p>

            {/* High-Contrast pip install exomind capsule */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
              <div
                className="flex items-center justify-between gap-3 border border-[#1F2937] bg-[#0D1117] px-3.5 py-2.5 rounded-[3px] min-w-[270px]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                <div className="flex items-center gap-2.5 text-[0.86rem] text-[#E6EDF3]">
                  <Terminal className="h-4 w-4 text-[#60A5FA] shrink-0" />
                  <span className="text-[#6B7280] select-none">$</span>
                  <code>pip install exomind</code>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 border border-[#374151] bg-[#161B22] hover:border-[#60A5FA] px-2 py-1 rounded-[2px] text-[0.7rem] text-[#E6EDF3] transition-colors cursor-pointer"
                  aria-label="pip install exomind"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#34D399]" />
                      <span className="text-[#34D399]">{t.copyDone}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#9CA3AF]" />
                      <span>{t.copyCmd}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Direct CTAs */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href="https://github.com/cemyildizcy/exomind"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-[#FFFFFF] font-medium text-[0.86rem] px-4 py-2.5 rounded-[3px] transition-colors"
              >
                <span>{t.ctaGithub}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://pypi.org/project/exomind/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#E2DDD5] bg-[#FFFFFF] hover:border-[#1D4ED8] text-[#0D1117] text-[0.86rem] px-4 py-2.5 rounded-[3px] transition-colors"
              >
                <Package className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span>{t.ctaPypi}</span>
              </a>
              <a
                href="/exomind/ExoMind_TUBITAK_2209A_Paper.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#E2DDD5] bg-[#FFFFFF] hover:border-[#B45309] text-[#0D1117] text-[0.86rem] px-4 py-2.5 rounded-[3px] transition-colors"
              >
                <FileText className="h-3.5 w-3.5 text-[#B45309]" />
                <span>{t.ctaPaper}</span>
              </a>
            </div>
          </motion.div>

          {/* Right: 60fps High-DPI Interactive Causal Graph Canvas */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="border border-[#E2DDD5] bg-[#FFFFFF] rounded-[4px] overflow-hidden">
              <div
                className="flex items-center justify-between border-b border-[#E2DDD5] px-4 py-2.5 bg-[#F8F7F4]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                <span className="text-[0.68rem] tracking-[0.06em] text-[#4B5563]">
                  {t.canvasTitle}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[0.68rem] text-[#047857]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#047857]" />
                  t_i &lt; t_q · 60fps
                </span>
              </div>

              <div className="relative h-[320px] sm:h-[348px] w-full bg-[#EFECE6]">
                <canvas
                  ref={canvasRef}
                  className="block w-full h-full cursor-crosshair"
                  aria-label="Interactive causal concept graph showing M_rule, M_sem, and M_epi memory nodes"
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    pointerRef.current = {
                      x: e.clientX - rect.left,
                      y: e.clientY - rect.top,
                      active: true,
                    };
                  }}
                  onMouseLeave={() => {
                    pointerRef.current.active = false;
                  }}
                />
                <div
                  className="pointer-events-none absolute bottom-2.5 right-3 bg-[#F8F7F4]/95 border border-[#E2DDD5] px-2 py-0.5 rounded-[2px] text-[0.66rem] text-[#4B5563]"
                  style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
                >
                  {t.canvasHint}
                </div>
              </div>

              <div
                className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2DDD5] px-4 py-2.5 bg-[#F8F7F4] text-[0.7rem] text-[#4B5563]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rotate-45 bg-[#B45309] inline-block" />
                    {t.legendRule}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#1D4ED8] inline-block" />
                    {t.legendSem}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 bg-[#047857] inline-block" />
                    {t.legendEpi}
                  </span>
                </div>
                <span className="text-[#6B7280]">S = 0.50·C_s + 0.05·C_t + 0.45·C_g</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 4-column Architectural Telemetry Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-[#E2DDD5] bg-[#FFFFFF] rounded-[3px] divide-y lg:divide-y-0 lg:divide-x divide-[#E2DDD5]">
          {t.telemetry.map((item) => (
            <div key={item.label} className="p-4 sm:p-5">
              <div
                className="text-[0.7rem] uppercase tracking-[0.06em] text-[#6B7280]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {item.label}
              </div>
              <div
                className="mt-1.5 text-[1.45rem] sm:text-[1.6rem] font-semibold tracking-[-0.02em] text-[#0D1117] tabular-nums"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {item.value}
              </div>
              <div
                className="mt-1 text-[0.72rem] text-[#4B5563]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                {item.sub}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
