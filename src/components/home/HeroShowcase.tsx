"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale, ProjectDiagramType } from "@/data/projects";
import { ProjectDiagram } from "@/components/diagrams/ProjectDiagrams";

interface ShowcaseSlide {
  id: string;
  tag: { tr: string; en: string };
  href: string;
  title: { tr: string; en: string };
  caption: { tr: string; en: string };
  diagramType?: ProjectDiagramType;
  image?: {
    src: string;
    alt: { tr: string; en: string };
    specs: { label: { tr: string; en: string }; value: { tr: string; en: string } }[];
  };
}

const SLIDES: ShowcaseSlide[] = [
  {
    id: "gundem-ai",
    tag: { tr: "ÜRÜN · GOOGLE PLAY & VPS v2", en: "PRODUCT · GOOGLE PLAY & VPS v2" },
    href: "/work/gundem-ai",
    title: { tr: "GündemAI", en: "GündemAI" },
    caption: {
      tr: "Kotlin, Compose, Room & Fastify/PostgreSQL VPS API",
      en: "Kotlin, Compose, Room & Fastify/PostgreSQL VPS API",
    },
    image: {
      src: "/images/projects/gundemai/bugunun-gundemi.png",
      alt: {
        tr: "GündemAI Android uygulaması Bugünün Gündemi ekranı",
        en: "GündemAI Android application daily briefing screen",
      },
      specs: [
        {
          label: { tr: "İSTEMCİ", en: "CLIENT" },
          value: { tr: "Kotlin · Compose · Room · Media3", en: "Kotlin · Compose · Room · Media3" },
        },
        {
          label: { tr: "SUNUCU v2", en: "BACKEND v2" },
          value: { tr: "Node 24 · Fastify · PostgreSQL", en: "Node 24 · Fastify · PostgreSQL" },
        },
        {
          label: { tr: "DOĞRULAMA", en: "VERIFIED" },
          value: { tr: "562+ test · 0 lintDebug", en: "562+ tests · 0 lintDebug" },
        },
      ],
    },
  },
  {
    id: "deprem-eews",
    tag: { tr: "SİNYAL & SİMÜLASYON · MATLAB", en: "DSP & SIMULATION · MATLAB" },
    href: "/work/deprem-eews",
    title: { tr: "Türkiye Deprem EEWS", en: "Türkiye Earthquake EEWS" },
    caption: {
      tr: "IU.ANTO 3 eksen sismogramı, 53 blok Simulink & çift LSTM+Mw ağı",
      en: "IU.ANTO 3-axis seismograms, 53-block Simulink & dual LSTM+Mw",
    },
    diagramType: "eews",
  },
  {
    id: "bike-demand-temporal-ml",
    tag: { tr: "UYGULAMALI ML · ZAMANSAL REGRESYON", en: "APPLIED ML · TEMPORAL REGRESSION" },
    href: "/work/bike-demand-temporal-ml",
    title: { tr: "Bike Demand — Temporal ML", en: "Bike Demand — Temporal ML" },
    caption: {
      tr: "17.379 UCI kaydı, kronolojik %70/%15/%15 ayrım & MAE 77.79",
      en: "17,379 UCI records, chronological 70/15/15 split & MAE 77.79",
    },
    diagramType: "bike-demand",
  },
  {
    id: "fashion-mnist-numpy-capacity",
    tag: { tr: "DERİN ÖĞRENME · SAF NUMPY", en: "DEEP LEARNING · PURE NUMPY" },
    href: "/work/fashion-mnist-numpy-capacity",
    title: { tr: "Fashion-MNIST — Pure NumPy MLP", en: "Fashion-MNIST — Pure NumPy MLP" },
    caption: {
      tr: "Framework olmadan 128–64 ReLU MLP, %87.03 doğruluk & 0.8692 macro-F1",
      en: "Zero-framework 128–64 ReLU MLP, 87.03% accuracy & 0.8692 macro-F1",
    },
    diagramType: "fashion-mnist",
  },
];

const ROTATE_MS = 5000;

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
      className="space-y-3 lg:col-span-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="overflow-hidden rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--border-strong)]">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
          <span className="truncate text-[var(--accent-primary)]">{current.tag[locale]}</span>
          <span className="shrink-0 tabular-nums">
            0{index + 1} / 0{SLIDES.length}
          </span>
        </div>

        <Link href={current.href} className="block bg-[var(--bg-elevated)] p-3 no-underline">
          {current.image ? (
            <div className="grid grid-cols-12 items-center gap-3.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
              <div className="col-span-5 flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={current.image.src}
                  alt={current.image.alt[locale]}
                  width={1080}
                  height={1920}
                  className="max-h-[210px] w-auto rounded-[2px] border border-[var(--border-hairline)] object-contain"
                />
              </div>
              <div className="col-span-7 space-y-2.5 divide-y divide-[var(--border-hairline)]">
                {current.image.specs.map((spec) => (
                  <div key={spec.label.en} className="pt-2 first:pt-0">
                    <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                      {spec.label[locale]}
                    </div>
                    <div className="mt-0.5 font-mono-tech text-xs text-[var(--ink-primary)]">
                      {spec.value[locale]}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : current.diagramType ? (
            <ProjectDiagram type={current.diagramType} locale={locale} />
          ) : null}
        </Link>
      </div>

      <figcaption className="flex items-start justify-between gap-3">
        <Link
          href={current.href}
          className="group block min-h-[44px] min-w-0 flex-1 py-0.5 no-underline"
        >
          <span className="inline-flex items-center gap-1 font-mono-tech text-xs font-medium text-[var(--ink-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
            <span>{current.title[locale]}</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </span>
          <span className="mt-0.5 block font-mono-tech text-[11px] leading-relaxed text-[var(--ink-muted)]">
            {current.caption[locale]}
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={prevSlide}
            aria-label={locale === "tr" ? "Önceki ürün görseli" : "Previous product visual"}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[var(--border-hairline)] text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label={locale === "tr" ? "Sonraki ürün görseli" : "Next product visual"}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[var(--border-hairline)] text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
