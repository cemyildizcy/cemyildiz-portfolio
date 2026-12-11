"use client";

import React from "react";

interface ExoMindMarkProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

/**
 * Cinema Obsidian ExoMind Monogram:
 * - Outer broken circular orbit (#F3F4F6) representing bounded context window B
 * - Inner concentric half-arc (#93C5FD Optical Ice) representing semantic + PPR core
 * - Anchored invariant rule diamond (#D4A359 Brushed Champagne-Brass) at 2 o'clock
 */
export function ExoMindMark({
  size = 26,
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
        <path
          d="M 27.6 13.5 A 12 12 0 1 1 21.8 5.5"
          stroke="#F3F4F6"
          strokeWidth="1.5"
          strokeLinecap="square"
        />
        <path
          d="M 10.6 11.8 A 6.8 6.8 0 1 0 21.6 19.8"
          stroke="#93C5FD"
          strokeWidth="1.5"
          strokeLinecap="square"
        />
        <circle cx="16" cy="16" r="1.9" fill="#F3F4F6" />
        <rect
          x="24.5"
          y="4.2"
          width="5"
          height="5"
          rx="0.5"
          transform="rotate(45 24.5 4.2)"
          fill="#D4A359"
        />
      </svg>
      {showWordmark && (
        <span className="inline-flex items-baseline gap-2">
          <span className="text-[1.12rem] tracking-[-0.03em] text-[#F3F4F6] leading-none">
            <span className="font-semibold">Exo</span>
            <span
              className="italic font-normal text-[1.24rem] ml-[1px] text-[#E5E7EB]"
              style={{ fontFamily: "var(--font-exomind-serif), Georgia, serif" }}
            >
              Mind
            </span>
          </span>
        </span>
      )}
    </span>
  );
}
