"use client";

import React from "react";

interface ExoMindLogoProps {
  size?: number;
  theme?: "dark" | "light";
  showWordmark?: boolean;
  className?: string;
}

/**
 * Approved ExoMind Brand Mark (Variant 1 — Swiss Hexagonal Split-Bracket):
 * - Left outer half-hexagon bracket: Electric Cobalt (#2563EB)
 * - Right outer half-hexagon bracket: Brushed Champagne Brass (#D4A359)
 * - Center solid hexagon core: Pure White (#FFFFFF) on dark, Deep Obsidian (#0B0D12) on light
 */
export function ExoMindLogo({
  size = 26,
  theme = "dark",
  showWordmark = true,
  className = "",
}: ExoMindLogoProps) {
  const coreFill = theme === "dark" ? "#FFFFFF" : "#0B0D12";
  const textColor = theme === "dark" ? "text-[#F9FAFB]" : "text-[#0B0D12]";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Left outer half-hexagon bracket — Electric Cobalt */}
        <polygon
          points="28.6,5.46 7.32,17.75 7.32,46.25 28.6,58.54 28.6,50.54 14.25,42.25 14.25,21.75 28.6,13.46"
          fill="#2563EB"
        />
        {/* Right outer half-hexagon bracket — Brushed Champagne Brass */}
        <polygon
          points="35.4,5.46 56.68,17.75 56.68,46.25 35.4,58.54 35.4,50.54 49.75,42.25 49.75,21.75 35.4,13.46"
          fill="#D4A359"
        />
        {/* Center solid hexagon core */}
        <polygon
          points="32,19.8 42.57,25.9 42.57,38.1 32,44.2 21.43,38.1 21.43,25.9"
          fill={coreFill}
        />
      </svg>
      {showWordmark && (
        <span
          className={`text-[1.08rem] font-extrabold tracking-[-0.04em] leading-none ${textColor}`}
        >
          ExoMind
        </span>
      )}
    </span>
  );
}
