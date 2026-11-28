"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  Layers,
  Terminal,
} from "lucide-react";
import {
  getProject,
  primaryProjects,
  type Project,
  type ProjectCategory,
} from "@/data/projects";
import {
  competencyMatrix,
  timelineEntries,
  uiCopy,
} from "@/data/site-copy";
import type { BlogPost } from "@/lib/blog";
import type { Publication } from "@/lib/publications";
import { useApp } from "@/components/providers/AppProviders";
import { HeroTopology } from "@/components/home/HeroTopology";
import { ProjectDiagram } from "@/components/diagrams/ProjectDiagrams";
import { ProjectDrawer } from "@/components/home/ProjectDrawer";
import { PidSimulatorLab } from "@/components/lab/PidSimulatorLab";
import { FsrsCurveLab } from "@/components/lab/FsrsCurveLab";

type FilterValue = "all" | ProjectCategory;

const VALID_FILTERS: FilterValue[] = [
  "all",
  "ai-agents",
  "robotics-sim",
  "applied-ml",
  "product",
];

function isValidFilter(val: string | null): val is FilterValue {
  return val !== null && (VALID_FILTERS as string[]).includes(val);
}

export function HomeClient({
  updates,
  posts,
}: {
  updates: Publication[];
  posts: BlogPost[];
}) {
  const { locale, openPalette } = useApp();
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [expandedTimeline, setExpandedTimeline] = useState<Record<string, boolean>>({
    "earendil-team": true,
  });

  const syncFromUrl = useCallback(() => {
    const sp = new URLSearchParams(window.location.search);
    const f = sp.get("filter");
    setActiveFilter(isValidFilter(f) ? f : "all");
    const p = sp.get("project");
    if (p && getProject(p)) {
      setSelectedSlug(getProject(p)!.slug);
    } else {
      setSelectedSlug(null);
    }
  }, []);

  useEffect(() => {
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    window.addEventListener("portfolio-url-sync", syncFromUrl);
    return () => {
      window.removeEventListener("popstate", syncFromUrl);
      window.removeEventListener("portfolio-url-sync", syncFromUrl);
    };
  }, [syncFromUrl]);

  const updateQuery = useCallback(
    (nextFilter: FilterValue, nextProject: string | null) => {
      const sp = new URLSearchParams(window.location.search);
      if (nextFilter === "all") {
        sp.delete("filter");
      } else {
        sp.set("filter", nextFilter);
      }
      if (nextProject) {
        sp.set("project", nextProject);
      } else {
        sp.delete("project");
      }
      const qs = sp.toString();
      const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
      window.history.replaceState(null, "", nextUrl);
    },
    [],
  );

  const handleFilterChange = useCallback(
    (filter: FilterValue) => {
      setActiveFilter(filter);
      updateQuery(filter, selectedSlug);
    },
    [selectedSlug, updateQuery],
  );

  const handleOpenProject = useCallback(
    (slug: string) => {
      setSelectedSlug(slug);
      updateQuery(activeFilter, slug);
    },
    [activeFilter, updateQuery],
  );

  const handleCloseDrawer = useCallback(() => {
    setSelectedSlug(null);
    updateQuery(activeFilter, null);
  }, [activeFilter, updateQuery]);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText("cemyildizcy@hotmail.com").catch(() => {});
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const toggleTimelineItem = (id: string) => {
    setExpandedTimeline((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredProjects = useMemo(() => {
    if (activeFilter === "all") return primaryProjects;
    return primaryProjects.filter((p) => p.category === activeFilter);
  }, [activeFilter]);

  const drawerProject: Project | null = useMemo(
    () => (selectedSlug ? getProject(selectedSlug) ?? null : null),
    [selectedSlug],
  );

  return (
    <main className="mx-auto max-w-[1120px] px-4 sm:px-6">
      {/* ── 1. HERO & INTERACTIVE TOPOLOGY (7/5 ASYMMETRIC GRID) ── */}
      <section
        aria-labelledby="hero-title"
        className="grid grid-cols-1 gap-8 border-b border-[var(--border-hairline)] py-10 sm:py-14 lg:grid-cols-12 lg:items-start lg:gap-10"
      >
        <div className="space-y-6 lg:col-span-7">
          <div className="flex items-center gap-3.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/profile.jpg"
              alt={locale === "tr" ? "Cem Yıldız profil fotoğrafı" : "Cem Yıldız profile portrait"}
              width={400}
              height={400}
              className="h-12 w-12 shrink-0 rounded-[4px] border border-[var(--border-hairline)] object-cover grayscale"
            />
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--accent-primary)]">
              {uiCopy.hero.eyebrow}
            </p>
          </div>

          <h1
            id="hero-title"
            className="font-serif-display text-[clamp(2.4rem,5.2vw,4.15rem)] font-normal leading-[1.03] tracking-[-0.02em] text-[var(--ink-primary)]"
          >
            {uiCopy.hero.titlePre[locale]}
            <em className="italic text-[var(--accent-primary)]">
              {uiCopy.hero.titleItalic[locale]}
            </em>
            {uiCopy.hero.titlePost[locale]}
          </h1>

          <p className="max-w-[60ch] text-base leading-relaxed text-[var(--ink-muted)]">
            {uiCopy.hero.description[locale]}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href="#projects"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[var(--accent-primary)] px-4 font-mono-tech text-xs font-semibold text-[var(--accent-ink)] no-underline transition-opacity hover:opacity-90"
            >
              <span>{uiCopy.hero.ctaProjects[locale]}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={openPalette}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 font-mono-tech text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)]"
            >
              <Terminal className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>⌘K {uiCopy.hero.ctaPalette[locale]}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyEmail}
              data-testid="hero-copy-email"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 font-mono-tech text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)]"
            >
              {copiedEmail ? (
                <Check className="h-3.5 w-3.5 text-[var(--status-live)]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              )}
              <span>
                {copiedEmail
                  ? `${uiCopy.hero.ctaCopied[locale]} · cemyildizcy@hotmail.com`
                  : uiCopy.hero.ctaCopyEmail[locale]}
              </span>
            </button>

            <a
              href="/llms.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border border-[var(--border-hairline)] px-3.5 font-mono-tech text-xs font-medium text-[var(--ink-muted)] no-underline transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{uiCopy.hero.ctaLlms}</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <HeroTopology locale={locale} onSelectFilter={handleFilterChange} />
        </div>
      </section>

      {/* ── 2. ENGINEERING SHOWCASE (#projects) ── */}
      <section
        id="projects"
        aria-labelledby="projects-heading"
        className="border-b border-[var(--border-hairline)] py-14 sm:py-16"
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--accent-primary)]">
              {uiCopy.showcase.kicker[locale]}
            </p>
            <h2
              id="projects-heading"
              className="mt-2 font-serif-display text-[clamp(2rem,4vw,3.1rem)] font-normal leading-tight tracking-tight text-[var(--ink-primary)]"
            >
              {uiCopy.showcase.title[locale]}
            </h2>
            <p className="mt-2 max-w-[56ch] text-sm text-[var(--ink-muted)]">
              {uiCopy.showcase.subtitle[locale]}
            </p>
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label={locale === "tr" ? "Proje kategori filtreleri" : "Project category filters"}
            data-testid="project-filters"
          >
            {VALID_FILTERS.map((filterKey) => {
              const isSelected = activeFilter === filterKey;
              return (
                <button
                  key={filterKey}
                  type="button"
                  onClick={() => handleFilterChange(filterKey)}
                  aria-pressed={isSelected}
                  data-filter={filterKey}
                  className={`min-h-[44px] rounded-[4px] border px-3 font-mono-tech text-xs transition-colors ${
                    isSelected
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] font-semibold text-[var(--accent-ink)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {uiCopy.showcase.filters[filterKey][locale]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredProjects.map((project) => {
            const isFeatured = Boolean(project.featured);
            return (
              <article
                key={project.slug}
                data-testid={`project-card-${project.slug}`}
                className={`flex flex-col justify-between rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 transition-colors hover:border-[var(--border-strong)] ${
                  isFeatured ? "md:col-span-2" : ""
                }`}
              >
                <div
                  className={
                    isFeatured
                      ? "grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center"
                      : "flex flex-col gap-5"
                  }
                >
                  <div className={isFeatured ? "space-y-4 lg:col-span-6" : "space-y-3.5"}>
                    <div className="flex flex-wrap items-center gap-2">
                      {isFeatured && (
                        <span className="rounded-[3px] bg-[var(--accent-soft)] px-2 py-0.5 font-mono-tech text-[10px] font-semibold tracking-wider text-[var(--accent-primary)]">
                          {uiCopy.showcase.featuredBadge[locale]}
                        </span>
                      )}
                      <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
                        {project.status[locale]}
                      </span>
                    </div>

                    <h3 className="font-serif-display text-[clamp(1.5rem,2.4vw,2rem)] font-normal leading-snug tracking-tight text-[var(--ink-primary)]">
                      {project.title[locale]}
                    </h3>

                    <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                      {project.short[locale]}
                    </p>

                    {/* Telemetry metrics */}
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {project.metrics.slice(0, 3).map((metric) => (
                        <div
                          key={metric.value + metric.label.tr}
                          className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2"
                        >
                          <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                            {metric.label[locale]}
                          </div>
                          <div className="mt-0.5 font-mono-tech text-xs font-semibold text-[var(--ink-primary)]">
                            {metric.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Tech stack pills */}
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[11px] text-[var(--ink-muted)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Limitation */}
                    <p className="border-l-2 border-[var(--border-strong)] pl-3 text-xs leading-relaxed text-[var(--ink-muted)]">
                      <strong className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-primary)]">
                        {uiCopy.showcase.limitLabel[locale]}:{" "}
                      </strong>
                      {project.limits[locale]}
                    </p>
                  </div>

                  {/* Visual: custom architecture SVG or real verified product/chart image */}
                  <div className={isFeatured ? "lg:col-span-6" : ""}>
                    {project.diagramType ? (
                      <div className="overflow-hidden rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2">
                        <ProjectDiagram type={project.diagramType} locale={locale} />
                      </div>
                    ) : project.image ? (
                      <figure className="overflow-hidden rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2">
                        <div
                          className={`flex items-center justify-center rounded-[3px] p-2 ${
                            project.image.src.endsWith(".svg")
                              ? "bg-white"
                              : "bg-[var(--bg-canvas)]"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={project.image.src}
                            alt={project.image.alt[locale]}
                            width={project.image.width}
                            height={project.image.height}
                            className={
                              project.slug === "gundem-ai"
                                ? "max-h-[300px] w-auto rounded-[4px] object-contain"
                                : "max-h-[240px] w-full object-contain"
                            }
                          />
                        </div>
                      </figure>
                    ) : null}
                  </div>
                </div>

                {/* Card actions */}
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-4">
                  <button
                    type="button"
                    onClick={() => handleOpenProject(project.slug)}
                    data-testid={`open-drawer-${project.slug}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] bg-[var(--accent-primary)] px-3.5 font-mono-tech text-xs font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90"
                  >
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uiCopy.showcase.openDrawer[locale]}</span>
                  </button>

                  <Link
                    href={project.caseHref}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 font-mono-tech text-xs text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent-primary)]"
                  >
                    <span>{uiCopy.showcase.fullPage[locale]}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>

                  {project.links.map((ext) => (
                    <a
                      key={ext.href}
                      href={ext.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1 rounded-[4px] border border-[var(--border-hairline)] px-3 font-mono-tech text-xs text-[var(--ink-muted)] no-underline transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
                    >
                      <span>{ext.label[locale]}</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ── 3. CRAFT & LAB (#lab) ── */}
      <section
        id="lab"
        aria-labelledby="lab-heading"
        className="border-b border-[var(--border-hairline)] py-14 sm:py-16"
      >
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--accent-primary)]">
          {uiCopy.lab.kicker[locale]}
        </p>
        <h2
          id="lab-heading"
          className="mt-2 font-serif-display text-[clamp(2rem,4vw,3.1rem)] font-normal leading-tight tracking-tight text-[var(--ink-primary)]"
        >
          {uiCopy.lab.title[locale]}
        </h2>
        <p className="mt-2 max-w-[62ch] text-sm text-[var(--ink-muted)]">
          {uiCopy.lab.subtitle[locale]}
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <PidSimulatorLab locale={locale} />
          <FsrsCurveLab locale={locale} />
        </div>
      </section>

      {/* ── 4. EXPERIENCE & JOURNEY TIMELINE (#timeline) ── */}
      <section
        id="timeline"
        aria-labelledby="timeline-heading"
        className="border-b border-[var(--border-hairline)] py-14 sm:py-16"
      >
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--accent-primary)]">
          {uiCopy.timeline.kicker[locale]}
        </p>
        <h2
          id="timeline-heading"
          className="mt-2 font-serif-display text-[clamp(2rem,4vw,3.1rem)] font-normal leading-tight tracking-tight text-[var(--ink-primary)]"
        >
          {uiCopy.timeline.title[locale]}
        </h2>

        <div className="mt-8 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
          {timelineEntries.map((item) => {
            const isExpanded = Boolean(expandedTimeline[item.id]);
            return (
              <article key={item.id} className="grid grid-cols-1 gap-4 py-6 md:grid-cols-12">
                <div className="md:col-span-4">
                  <time className="font-mono-tech text-xs font-semibold tracking-wider text-[var(--accent-primary)]">
                    {item.period}
                  </time>
                  <p className="mt-1 font-mono-tech text-xs text-[var(--ink-muted)]">
                    {item.org[locale]}
                  </p>
                </div>

                <div className="space-y-3 md:col-span-8">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                      {item.title[locale]}
                    </h3>
                    <button
                      type="button"
                      onClick={() => toggleTimelineItem(item.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex min-h-[44px] items-center gap-1 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 font-mono-tech text-[11px] text-[var(--ink-muted)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
                    >
                      <span>
                        {isExpanded
                          ? uiCopy.timeline.collapse[locale]
                          : uiCopy.timeline.expand[locale]}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                    {item.summary[locale]}
                  </p>

                  {isExpanded && (
                    <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[var(--ink-primary)]">
                      {item.details[locale].map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  )}

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[11px] text-[var(--ink-muted)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ── 5. 4-COLUMN TECHNICAL COMPETENCY MATRIX (#stack) ── */}
      <section
        id="stack"
        aria-labelledby="stack-heading"
        className="border-b border-[var(--border-hairline)] py-14 sm:py-16"
      >
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--accent-primary)]">
          {uiCopy.stack.kicker[locale]}
        </p>
        <h2
          id="stack-heading"
          className="mt-2 font-serif-display text-[clamp(2rem,4vw,3.1rem)] font-normal leading-tight tracking-tight text-[var(--ink-primary)]"
        >
          {uiCopy.stack.title[locale]}
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {competencyMatrix.map((col) => (
            <div
              key={col.id}
              className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4"
            >
              <div className="border-b border-[var(--border-hairline)] pb-3">
                <span className="font-mono-tech text-[11px] text-[var(--accent-primary)]">
                  {col.code}
                </span>
                <h3 className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">
                  {col.title[locale]}
                </h3>
              </div>
              <ul className="mt-3 space-y-2.5">
                {col.items.map((item) => (
                  <li key={item.name}>
                    <div className="text-xs font-semibold text-[var(--ink-primary)]">
                      {item.name}
                    </div>
                    <div className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
                      {item.detail[locale]}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ── 6. UPDATES & WRITING PREVIEW (#journal) ── */}
      <section
        id="journal"
        aria-labelledby="journal-heading"
        className="py-14 sm:py-16"
      >
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--accent-primary)]">
          {uiCopy.journal.kicker[locale]}
        </p>
        <h2
          id="journal-heading"
          className="mt-2 font-serif-display text-[clamp(2rem,4vw,3.1rem)] font-normal leading-tight tracking-tight text-[var(--ink-primary)]"
        >
          {uiCopy.journal.title[locale]}
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Updates & Blog Editorial List (8 cols) */}
          <div className="space-y-8 lg:col-span-8">
            <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <span className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
                  {locale === "tr" ? "Çalışma Günlüğü" : "Work Journal"}
                </span>
                <Link
                  href="/updates"
                  className="inline-flex min-h-[44px] items-center gap-1 font-mono-tech text-xs text-[var(--accent-primary)] no-underline hover:underline"
                >
                  <span>{uiCopy.journal.allUpdates[locale]}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="divide-y divide-[var(--border-hairline)]">
                {updates.map((entry) => (
                  <article key={entry.id} className="py-4 first:pt-3 last:pb-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] text-[var(--ink-muted)]">
                      <time dateTime={entry.date}>{entry.date}</time>
                      <span>·</span>
                      <span className="text-[var(--accent-primary)]">{entry.status}</span>
                    </div>
                    <h3 className="mt-1.5 text-base font-semibold text-[var(--ink-primary)]">
                      <Link
                        href={`/updates/${entry.id}`}
                        className="inline-flex min-h-[44px] items-center no-underline hover:text-[var(--accent-primary)]"
                      >
                        {entry.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-[var(--ink-muted)]">{entry.summary}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <span className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
                  {locale === "tr" ? "Seçilmiş Teknik Yazılar" : "Technical Writing"}
                </span>
                <Link
                  href="/blog"
                  className="inline-flex min-h-[44px] items-center gap-1 font-mono-tech text-xs text-[var(--accent-primary)] no-underline hover:underline"
                >
                  <span>{uiCopy.journal.allPosts[locale]}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="divide-y divide-[var(--border-hairline)]">
                {posts.map((post) => (
                  <article key={post.slug} className="py-3.5 first:pt-3 last:pb-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] text-[var(--ink-muted)]">
                      <time dateTime={post.date}>{post.date}</time>
                      <span>·</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h3 className="mt-1 text-base font-medium text-[var(--ink-primary)]">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="inline-flex min-h-[44px] items-center no-underline hover:text-[var(--accent-primary)]"
                      >
                        {post.title}
                      </Link>
                    </h3>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* AI Review Desk Card (4 cols) */}
          <div
            aria-labelledby="review-desk-card-title"
            role="region"
            className="flex flex-col justify-between self-start rounded-[6px] border border-[var(--border-hairline)] border-l-2 border-l-[var(--accent-primary)] bg-[var(--bg-surface)] p-5 lg:col-span-4"
          >
            <div>
              <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--accent-primary)]">
                LIVE SSE BENCH
              </span>
              <h3
                id="review-desk-card-title"
                className="mt-2 font-serif-display text-2xl font-normal text-[var(--ink-primary)]"
              >
                {uiCopy.journal.reviewDeskTitle[locale]}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                {uiCopy.journal.reviewDeskDesc[locale]}
              </p>
            </div>
            <div className="mt-5">
              <Link
                href="/ai-inceleme-masasi"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] bg-[var(--accent-primary)] px-4 font-mono-tech text-xs font-semibold text-[var(--accent-ink)] no-underline transition-opacity hover:opacity-90"
              >
                <span>{uiCopy.journal.reviewDeskCta[locale]}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ProjectDrawer
        project={drawerProject}
        locale={locale}
        onClose={handleCloseDrawer}
      />
    </main>
  );
}
