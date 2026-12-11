"use client";

import React from "react";

interface ExoMindMarkProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

/**
 * Custom minimal geometric SVG emblem for ExoMind:
 * 3 layered architectural strata frames (Episodic, Semantic, Invariant Rule)
 * anchored by a Signal Vermilion-Amber (#E85D2A) rule pin.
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
        {/* Outer architectural frame */}
        <rect
          x="1.5"
          y="1.5"
          width="29"
          height="29"
          rx="2.5"
          fill="#111318"
          stroke="#222630"
          strokeWidth="1.25"
        />
        {/* Strata 1: Episodic (bottom, Emerald) */}
        <path
          d="M7 22.5H25"
          stroke="#34D399"
          strokeWidth="1.5"
          strokeLinecap="square"
        />
        <rect x="7" y="21" width="3" height="3" fill="#34D399" />
        {/* Strata 2: Semantic + Graph (middle, Cyan -> Gold) */}
        <path
          d="M7 16H25"
          stroke="#38BDF8"
          strokeWidth="1.5"
          strokeLinecap="square"
        />
        <rect x="14.5" y="14.5" width="3" height="3" fill="#F59E0B" />
        {/* Strata 3: Invariant Rule (top, Alabaster) */}
        <path
          d="M7 9.5H20"
          stroke="#F4F3EE"
          strokeWidth="1.5"
          strokeLinecap="square"
        />
        {/* Vertical causal spine */}
        <path
          d="M16 9.5V22.5"
          stroke="#222630"
          strokeWidth="1.25"
          strokeDasharray="2 2"
        />
        {/* Anchored Rule Pin (Vermilion-Amber #E85D2A) */}
        <rect x="21.5" y="7.5" width="4" height="4" rx="0.5" fill="#E85D2A" />
      </svg>
      {showWordmark && (
        <span className="inline-flex items-baseline gap-1.5">
          <span className="font-display text-[1.05rem] font-semibold tracking-[-0.03em] text-[#F4F3EE]">
            ExoMind
          </span>
          <span className="font-mono-tech text-[0.68rem] uppercase tracking-[0.08em] text-[#8E95A4] border border-[#222630] bg-[#111318] px-1.5 py-0.5 rounded-[2px]">
            MCDM
          </span>
        </span>
      )}
    </span>
  );
}
