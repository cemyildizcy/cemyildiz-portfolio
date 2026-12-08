"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Animates a numeric value smoothly via requestAnimationFrame (ease-out cubic).
 * Automatically snaps immediately when prefers-reduced-motion is enabled.
 */
export function useAnimatedNumber(target: number, durationMs = 420): number {
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    const startVal = currentRef.current;
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (Math.abs(target - startVal) < 0.001 || reducedMotion) {
      currentRef.current = target;
      const snapId = window.requestAnimationFrame(() => {
        setDisplay(target);
      });
      return () => window.cancelAnimationFrame(snapId);
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = startVal + (target - startVal) * eased;
      currentRef.current = next;
      setDisplay(next);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentRef.current = target;
        setDisplay(target);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return display;
}
