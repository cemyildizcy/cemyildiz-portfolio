"use client";

import React from "react";

interface ExoMindMarkProps {
  size?: number;
  tone?: "dark" | "light";
  showWordmark?: boolean;
  className?: string;
}

/**
 * Clean Neo-Grotesk ExoMind Emblem:
 * Split-ring orbital monogram + anchored gold rule diamond,
 * adaptive for both Dark Cinema and Pure White Apple Keynote stages.
 */
export function ExoMindMark({
  size = 24,
  tone = "dark",
  showWordmark = true,
  className = "",
}: ExoMindMarkProps) {
  const ringStroke = tone === "dark" ? "#F9FAFB" : "#0A0B0E";
  const innerStroke = tone === "dark" ? "#60A5FA" : "#2563EB";
  const pinFill = tone === "dark" ? "#D4A359" : "#B45309";
  const textColor = tone === "dark" ? "text-[#F9FAFB]" : "text-[#0A0B0E]";

  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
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
          stroke={ringStroke}
          strokeWidth="1.8"
          strokeLinecap="square"
        />
        <path
          d="M 10.6 11.8 A 6.8 6.8 0 1 0 21.6 19.8"
          stroke={innerStroke}
          strokeWidth="1.8"
          strokeLinecap="square"
        />
        <circle cx="16" cy="16" r="2" fill={ringStroke} />
        <rect
          x="24.5"
          y="4.2"
          width="5"
          height="5"
          rx="0.6"
          transform="rotate(45 24.5 4.2)"
          fill={pinFill}
        />
      </svg>
      {showWordmark && (
        <span
          className={`text-[1.06rem] font-extrabold tracking-[-0.04em] leading-none ${textColor}`}
        >
          ExoMind
        </span>
      )}
    </span>
  );
}
