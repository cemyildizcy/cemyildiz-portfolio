"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "@/data/projects";

interface ShowcaseSlide {
  id: string;
  src: string;
  href: string;
  title: { tr: string; en: string };
  caption: { tr: string; en: string };
  alt: { tr: string; en: string };
  fit: "contain" | "cover";
}

const SLIDES: ShowcaseSlide[] = [
  {
    id: "gundem-ai",
    src: "/images/projects/gundemai/bugunun-gundemi.png",
    href: "/work/gundem-ai",
    title: { tr: "GündemAI", en: "GündemAI" },
    caption: { tr: "Android & Web · Kotlin, Compose, Room", en: "Android & Web · Kotlin, Compose, Room" },
    alt: {
      tr: "GündemAI Android uygulaması Bugünün Gündemi ekranı",
      en: "GündemAI Android application daily briefing screen",
    },
    fit: "contain",
  },
  {
    id: "earendil-gcs",
    src: "/rover/assets/images/gcs-console.png",
    href: "/work/earendil-rover",
    title: { tr: "Earendil Yer Kontrol Yazılımı", en: "Earendil Ground Control SW" },
    caption: { tr: "4-Profil Kontrol · ROS 2, Gazebo, ESP32", en: "4-Profile Control · ROS 2, Gazebo, ESP32" },
    alt: {
      tr: "Earendil Rover 4 profilli yer kontrol istasyonu yazılım arayüzü",
      en: "Earendil Rover 4-profile ground control station software interface",
    },
    fit: "cover",
  },
  {
    id: "wc2026",
    src: "/images/projects/wc2026/champion-probabilities.png",
    href: "/work/wc2026-ai-simulator",
    title: { tr: "WC2026 AI Simülatörü", en: "WC2026 AI Simulator" },
    caption: { tr: "Poisson & Monte Carlo · Olasılık Dağılımı", en: "Poisson & Monte Carlo · Probability Distribution" },
    alt: {
      tr: "WC2026 AI Simülatörü şampiyonluk olasılıkları grafiği",
      en: "WC2026 AI Simulator championship probabilities chart",
    },
    fit: "contain",
  },
  {
    id: "sleepinfo",
    src: "/images/projects/sleepinfo/hero.png",
    href: "/work/sleepinfo",
    title: { tr: "SleepInfo", en: "SleepInfo" },
    caption: { tr: "Uyku & Kronotip Web Uygulaması", en: "Sleep & Chronotype Web App" },
    alt: {
      tr: "SleepInfo web uygulaması ana arayüzü",
      en: "SleepInfo web application main interface",
    },
    fit: "cover",
  },
];

const ROTATE_MS = 4500;

export function HeroShowcase({ locale }: { locale: Locale }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = SLIDES[index];
  const prevSlide = () => setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const nextSlide = () => setIndex((prev) => (prev + 1) % SLIDES.length);

  return (
    <figure
      data-testid="hero-artifact"
      className="space-y-2 lg:col-span-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Link
        href={current.href}
        className="block overflow-hidden rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--border-strong)]"
      >
        <div className="flex aspect-[4/3] w-full items-center justify-center bg-[var(--bg-surface)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.src}
            alt={current.alt[locale]}
            width={1200}
            height={900}
            className={
              current.fit === "contain"
                ? "h-full w-full object-contain p-3"
                : "h-full w-full object-cover"
            }
          />
        </div>
      </Link>

      <figcaption className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={current.href}
            className="inline-flex min-h-[44px] items-center gap-1 font-mono-tech text-xs text-[var(--ink-primary)] no-underline transition-colors hover:text-[var(--accent-primary)]"
          >
            <span className="truncate">{current.title[locale]}</span>
            <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
          </Link>
          <p className="-mt-2.5 truncate font-mono-tech text-[11px] text-[var(--ink-muted)]">
            {current.caption[locale]}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <span className="mr-1 font-mono-tech text-xs text-[var(--ink-muted)]">
            0{index + 1}/0{SLIDES.length}
          </span>
          <button
            type="button"
            onClick={prevSlide}
            aria-label={locale === "tr" ? "Önceki ürün görseli" : "Previous product visual"}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label={locale === "tr" ? "Sonraki ürün görseli" : "Next product visual"}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
