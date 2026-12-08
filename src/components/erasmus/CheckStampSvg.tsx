"use client";

import React from "react";

interface CheckStampSvgProps {
  size?: number;
  className?: string;
}

export function CheckStampSvg({ size = 24, className = "" }: CheckStampSvgProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`erasmus-stamp-pop shrink-0 ${className}`}
    >
      <rect
        x="1.5"
        y="1.5"
        width="21"
        height="21"
        rx="2"
        stroke="var(--status-live)"
        strokeWidth="1.75"
        fill="var(--erasmus-live-soft)"
      />
      <path
        d="M7 12.5L10.3 15.8L17.2 8.6"
        stroke="var(--status-live)"
        strokeWidth="2.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
        className="erasmus-check-path"
      />
    </svg>
  );
}
