"use client";

import React from "react";

interface ExoMindMarkProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

/**
 * Standalone ExoMind Brand Emblem:
 * Nested Split-Ring Orbital Monogram on 1.5px architectural strokes:
 * - Outer broken circular orbit (#0D1117) representing bounded context window B
 * - Inner concentric half-arc (#1D4ED8) representing semantic + causal graph core
 * - Solid rotated diamond rule node (#B45309) anchored at the 2 o'clock break
 */
export function ExoMindMark({
  size = 28,
  showWordmark = true,
  className = "",
}: ExoMindMarkProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer broken circular orbit (bounded context window B) */}
        <path
          d="M 27.6 13.5 A 12 12 0 1 1 21.8 5.5"
          stroke="#0D1117"
          strokeWidth="1.65"
          strokeLinecap="square"
        />
        {/* Inner concentric half-arc (Swiss Cobalt semantic + PPR core) */}
        <path
          d="M 10.6 11.8 A 6.8 6.8 0 1 0 21.6 19.8"
          stroke="#1D4ED8"
          strokeWidth="1.65"
          strokeLinecap="square"
        />
        {/* Subtle inner center node */}
        <circle cx="16" cy="16" r="2.1" fill="#0D1117" />
        {/* Anchored invariant rule diamond at 2 o'clock break (Ochre-Amber #B45309) */}
        <rect
          x="24.5"
          y="4.2"
          width="5.2"
          height="5.2"
          rx="0.6"
          transform="rotate(45 24.5 4.2)"
          fill="#B45309"
        />
      </svg>
      {showWordmark && (
        <span className="inline-flex items-baseline gap-2">
          <span className="text-[1.16rem] tracking-[-0.03em] text-[#0D1117] leading-none">
            <span className="font-semibold">Exo</span>
            <span
              className="italic font-normal text-[1.28rem] ml-[1px]"
              style={{ fontFamily: "var(--font-exomind-serif), Georgia, serif" }}
            >
              Mind
            </span>
          </span>
          <span
            className="text-[0.65rem] uppercase tracking-[0.08em] text-[#4B5563] border border-[#E2DDD5] bg-[#EFECE6] px-1.5 py-0.5 rounded-[2px]"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            v1.0
          </span>
        </span>
      )}
    </span>
  );
}
