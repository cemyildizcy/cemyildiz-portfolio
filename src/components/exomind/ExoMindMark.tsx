"use client";

import React from "react";
import { ExoMindLogo } from "./ExoMindLogo";

interface ExoMindMarkProps {
  size?: number;
  tone?: "dark" | "light";
  showWordmark?: boolean;
  className?: string;
}

export function ExoMindMark({
  size = 26,
  tone = "dark",
  showWordmark = true,
  className = "",
}: ExoMindMarkProps) {
  return (
    <ExoMindLogo
      size={size}
      theme={tone}
      showWordmark={showWordmark}
      className={className}
    />
  );
}
