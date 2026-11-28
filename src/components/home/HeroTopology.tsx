"use client";

import React, { useState } from "react";
import { ArrowDownRight } from "lucide-react";
import type { Locale, ProjectCategory } from "@/data/projects";
import { topologyNodes, uiCopy, type TopologyNodeId } from "@/data/site-copy";

const edges: [TopologyNodeId, TopologyNodeId][] = [
  ["ai-agents", "rover-sw"],
  ["ai-agents", "applied-ml"],
  ["rover-sw", "simulation"],
  ["simulation", "applied-ml"],
  ["ai-agents", "simulation"],
  ["rover-sw", "applied-ml"],
];

export function HeroTopology({
  locale,
  onSelectFilter,
}: {
  locale: Locale;
  onSelectFilter: (category: ProjectCategory) => void;
}) {
  const [activeId, setActiveId] = useState<TopologyNodeId>("rover-sw");
  const activeNode =
    topologyNodes.find((node) => node.id === activeId) ?? topologyNodes[0];

  const getNode = (id: TopologyNodeId) =>
    topologyNodes.find((node) => node.id === id)!;

  return (
    <div
      className="flex flex-col rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)]"
      data-testid="hero-topology"
    >
      <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-2.5">
        <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
          {uiCopy.hero.topologyTitle[locale]}
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-[var(--status-live)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-live)]" aria-hidden="true" />
          4 NODES
        </span>
      </div>

      <div className="telemetry-grid-bg relative p-4">
        <svg
          viewBox="0 0 360 250"
          className="h-auto w-full"
          aria-hidden="true"
        >
          {/* Orthogonal + diagonal telemetry conduits */}
          {edges.map(([fromId, toId]) => {
            const from = getNode(fromId);
            const to = getNode(toId);
            const isConnected = fromId === activeId || toId === activeId;
            return (
              <g key={`${fromId}-${toId}`}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={isConnected ? "var(--accent-primary)" : "var(--border-strong)"}
                  strokeWidth={isConnected ? 1.8 : 1}
                  strokeDasharray={isConnected ? "none" : "4 4"}
                  opacity={isConnected ? 0.95 : 0.45}
                />
                {isConnected && (
                  <circle
                    cx={(from.x + to.x) / 2}
                    cy={(from.y + to.y) / 2}
                    r="2.8"
                    fill="var(--accent-primary)"
                  />
                )}
              </g>
            );
          })}

          {/* Central hub marker */}
          <rect
            x="166"
            y="112"
            width="28"
            height="28"
            rx="3"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text
            x="180"
            y="130"
            textAnchor="middle"
            fill="var(--ink-muted)"
            fontSize="9"
            fontFamily="var(--font-geist-mono), monospace"
          >
            OS
          </text>

          {/* Node visuals */}
          {topologyNodes.map((node) => {
            const isActive = node.id === activeId;
            return (
              <g key={node.id}>
                <rect
                  x={node.x - 62}
                  y={node.y - 26}
                  width="124"
                  height="52"
                  rx="4"
                  fill="var(--bg-elevated)"
                  stroke={isActive ? "var(--accent-primary)" : "var(--border-strong)"}
                  strokeWidth={isActive ? 1.8 : 1}
                />
                <text
                  x={node.x - 50}
                  y={node.y - 7}
                  fill={isActive ? "var(--accent-primary)" : "var(--ink-muted)"}
                  fontSize="9.5"
                  fontFamily="var(--font-geist-mono), monospace"
                >
                  {node.code}
                </text>
                <circle
                  cx={node.x + 48}
                  cy={node.y - 11}
                  r="3"
                  fill={isActive ? "var(--status-live)" : "var(--border-strong)"}
                />
                <text
                  x={node.x - 50}
                  y={node.y + 13}
                  fill="var(--ink-primary)"
                  fontSize="12"
                  fontWeight="600"
                >
                  {node.label[locale]}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Accessible node selector strip */}
        <div
          className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4"
          role="group"
          aria-label={locale === "tr" ? "Sistem düğümleri" : "System topology nodes"}
        >
          {topologyNodes.map((node) => {
            const isActive = node.id === activeId;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setActiveId(node.id)}
                onMouseEnter={() => setActiveId(node.id)}
                onFocus={() => setActiveId(node.id)}
                aria-pressed={isActive}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-[4px] border px-2 py-1 font-mono-tech text-[11px] transition-colors ${
                  isActive
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] font-semibold text-[var(--ink-primary)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {node.label[locale]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live readout panel */}
      <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-tech text-xs font-semibold text-[var(--accent-primary)]">
            {activeNode.code} · {activeNode.label[locale]}
          </span>
          <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
            {activeNode.metrics[locale]}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[var(--ink-primary)]">
          {activeNode.summary[locale]}
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {activeNode.projects.map((proj) => (
              <span
                key={proj}
                className="rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono-tech text-[10px] text-[var(--ink-muted)]"
              >
                {proj}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              onSelectFilter(activeNode.filter);
              document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="inline-flex min-h-[44px] items-center gap-1 font-mono-tech text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>{uiCopy.hero.topologyJump[locale]}</span>
            <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
