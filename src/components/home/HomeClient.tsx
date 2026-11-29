"use client";

import React, { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Cpu,
  FileText,
  Layers,
  Mail,
  Rocket,
} from "lucide-react";
import {
  getProject,
  primaryProjects,
  type Project,
  type ProjectCategory,
} from "@/data/projects";
import {
  competencyMatrix,
  currentFocusItems,
  timelineEntries,
  uiCopy,
} from "@/data/site-copy";
import type { BlogPost } from "@/lib/blog";
import type { Publication } from "@/lib/publications";
import { useApp } from "@/components/providers/AppProviders";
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

function subscribeUrlSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener("portfolio-url-sync", callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener("portfolio-url-sync", callback);
  };
}

function getUrlSearchSnapshot(): string {
  return window.location.search;
}

function getServerUrlSearch(): string {
  return "";
}

export function HomeClient({
  updates,
  posts,
}: {
  updates: Publication[];
  posts: BlogPost[];
}) {
  const { locale, openCv } = useApp();
  const urlSearch = useSyncExternalStore(
    subscribeUrlSearch,
    getUrlSearchSnapshot,
    getServerUrlSearch,
  );
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [expandedTimeline, setExpandedTimeline] = useState<Record<string, boolean>>({
    "earendil-team": true,
  });

  const { activeFilter, selectedSlug } = useMemo(() => {
    const sp = new URLSearchParams(urlSearch);
    const f = sp.get("filter");
    const p = sp.get("project");
    const matched = p ? getProject(p) : undefined;
    return {
      activeFilter: isValidFilter(f) ? f : ("all" as FilterValue),
      selectedSlug: matched ? matched.slug : null,
    };
  }, [urlSearch]);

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
      window.dispatchEvent(new Event("portfolio-url-sync"));
    },
    [],
  );

  const handleFilterChange = useCallback(
    (filter: FilterValue) => {
      updateQuery(filter, selectedSlug);
    },
    [selectedSlug, updateQuery],
  );

  const handleOpenProject = useCallback(
    (slug: string) => {
      updateQuery(activeFilter, slug);
    },
    [activeFilter, updateQuery],
  );

  const handleCloseDrawer = useCallback(() => {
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
      {/* ── 1. HERO & FULL-COLOR ENGINEER PROFILE (7/5 GRID) ── */}
      <section
        aria-labelledby="hero-title"
        className="hero-ambient grid grid-cols-1 gap-10 border-b border-[var(--border-hairline)] py-12 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-12"
      >
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--ink-muted)]">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[var(--status-live)]"
              aria-hidden="true"
            />
            <span>{uiCopy.hero.eyebrow[locale]}</span>
          </div>

          <h1
            id="hero-title"
            className="font-display text-[clamp(2.25rem,4.6vw,3.65rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[var(--ink-primary)]"
          >
            {uiCopy.hero.titlePre[locale]}
            <span className="text-[var(--accent-primary)]">
              {uiCopy.hero.titleItalic[locale]}
            </span>
            {uiCopy.hero.titlePost[locale]}
          </h1>

          <p className="max-w-[58ch] text-[15.5px] leading-relaxed text-[var(--ink-muted)] sm:text-base">
            {uiCopy.hero.description[locale]}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#projects"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 text-sm font-semibold text-[var(--accent-ink)] no-underline transition-opacity hover:opacity-90"
            >
              <span>{uiCopy.hero.ctaProjects[locale]}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={openCv}
              data-testid="hero-cv-preview"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)]"
            >
              <FileText className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>{uiCopy.hero.ctaCv[locale]}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyEmail}
              data-testid="hero-copy-email"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)]"
            >
              {copiedEmail ? (
                <Check className="h-4 w-4 text-[var(--status-live)]" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4 text-[var(--ink-muted)]" aria-hidden="true" />
              )}
              <span>
                {copiedEmail
                  ? `${uiCopy.hero.ctaCopied[locale]} · cemyildizcy@hotmail.com`
                  : uiCopy.hero.ctaCopyEmail[locale]}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm text-[var(--ink-muted)]">
            <a
              href="https://github.com/cemyildizcy"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 font-medium text-[var(--ink-muted)] no-underline transition-colors hover:text-[var(--ink-primary)]"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="https://www.linkedin.com/in/cemyildizcy/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 font-medium text-[var(--ink-muted)] no-underline transition-colors hover:text-[var(--ink-primary)]"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="/llms.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 font-mono-tech text-xs text-[var(--ink-muted)] no-underline transition-colors hover:text-[var(--ink-primary)]"
            >
              <span>{uiCopy.hero.ctaLlms}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Right column: Full-color portrait + Current Focus card */}
        <div className="lg:col-span-5">
          <div className="card-surface rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 sm:p-6">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <div className="relative shrink-0 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/profile.jpg"
                  alt={locale === "tr" ? "Cem Yıldız portre fotoğrafı" : "Cem Yıldız portrait"}
                  width={400}
                  height={400}
                  className="h-36 w-36 object-cover object-top sm:h-40 sm:w-40"
                />
              </div>

              <div className="min-w-0 space-y-1.5">
                <p className="font-display text-xl font-semibold text-[var(--ink-primary)]">
                  Cem Yıldız
                </p>
                <p className="text-sm font-medium text-[var(--accent-primary)]">
                  {locale === "tr" ? "AI Sistemleri & Robotik Yazılım" : "AI Systems & Robotics Software"}
                </p>
                <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                  {locale === "tr"
                    ? "ESOGÜ Mat & Bilgisayar Bilimleri · IEEE ESTÜ Earendil Rover"
                    : "ESOGÜ Math & CS · IEEE ESTÜ Earendil Rover"}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-[var(--border-hairline)] pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                {uiCopy.hero.focusHeading[locale]}
              </p>
              <dl className="mt-3 space-y-2.5">
                {currentFocusItems.map((item) => (
                  <div key={item.label.en} className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
                    <dt className="w-24 shrink-0 font-mono-tech text-xs font-medium text-[var(--accent-primary)]">
                      {item.label[locale]}
                    </dt>
                    <dd className="text-xs leading-relaxed text-[var(--ink-primary)]">
                      {item.value[locale]}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2 border-t border-[var(--border-hairline)] pt-4">
              <Link
                href="/os"
                className="inline-flex min-h-[44px] items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent-primary)]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Cpu className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>CemYildizOS</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
              </Link>

              <a
                href="/rover"
                className="inline-flex min-h-[44px] items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent-primary)]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Rocket className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>Earendil Rover</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
              </a>
            </div>
          </div>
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
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
              {uiCopy.showcase.kicker[locale]}
            </p>
            <h2
              id="projects-heading"
              className="mt-2 font-display text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold leading-tight tracking-tight text-[var(--ink-primary)]"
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
                  className={`min-h-[44px] rounded-lg border px-3.5 text-xs font-medium transition-colors ${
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
          {filteredProjects.map((project, index) => {
            const isFeatured = Boolean(project.featured);
            const isHeroFeature = index === 0 && isFeatured && activeFilter === "all";
            const isSingleCard = filteredProjects.length === 1;
            const spanFull = isHeroFeature || isSingleCard;
            return (
              <article
                key={project.slug}
                data-testid={`project-card-${project.slug}`}
                className={`card-surface flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 transition-colors hover:border-[var(--border-strong)] sm:p-6 ${
                  spanFull ? "md:col-span-2" : ""
                }`}
              >
                <div
                  className={
                    spanFull
                      ? "grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center"
                      : "flex flex-col gap-5"
                  }
                >
                  <div className={spanFull ? "space-y-4 lg:col-span-6" : "space-y-3.5"}>
                    <div className="flex flex-wrap items-center gap-2">
                      {isFeatured && (
                        <span className="rounded-md bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-primary)]">
                          {uiCopy.showcase.featuredBadge[locale]}
                        </span>
                      )}
                      <span className="text-xs font-medium text-[var(--ink-muted)]">
                        {project.status[locale]}
                      </span>
                    </div>

                    <h3 className="font-display text-[clamp(1.25rem,2vw,1.6rem)] font-semibold leading-snug tracking-tight text-[var(--ink-primary)]">
                      {project.title[locale]}
                    </h3>

                    <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                      {project.short[locale]}
                    </p>

                    {/* Clean typographic metrics strip */}
                    <div className="grid grid-cols-3 divide-x divide-[var(--border-hairline)] rounded-lg bg-[var(--bg-surface)] py-2.5">
                      {project.metrics.slice(0, 3).map((metric) => (
                        <div key={metric.value + metric.label.tr} className="px-3">
                          <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                            {metric.label[locale]}
                          </div>
                          <div className="mt-0.5 font-mono-tech text-xs font-semibold text-[var(--ink-primary)] sm:text-sm">
                            {metric.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Tech stack chips (clean, borderless) */}
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.slice(0, 5).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md bg-[var(--bg-surface)] px-2.5 py-1 font-mono-tech text-xs text-[var(--ink-muted)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Visual: architecture diagram or verified image */}
                  <div className={spanFull ? "lg:col-span-6" : ""}>
                    {project.diagramType ? (
                      <div className="overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2">
                        <ProjectDiagram type={project.diagramType} locale={locale} />
                      </div>
                    ) : project.image ? (
                      <figure className="overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2">
                        <div
                          className={`flex items-center justify-center rounded-md p-2 ${
                            project.image.src.endsWith(".svg")
                              ? "bg-[#f1efe9] ring-1 ring-black/10"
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
                                ? "max-h-[280px] w-auto rounded-md object-contain"
                                : "max-h-[230px] w-full object-contain"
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
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90"
                  >
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uiCopy.showcase.openDrawer[locale]}</span>
                  </button>

                  <Link
                    href={project.caseHref}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-xs font-medium text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent-primary)]"
                  >
                    <span>{uiCopy.showcase.fullPage[locale]}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>

                  {project.links.map((ext) => {
                    const isInternal = ext.href.startsWith("/");
                    return (
                      <a
                        key={ext.href}
                        href={ext.href}
                        target={isInternal ? undefined : "_blank"}
                        rel={isInternal ? undefined : "noopener noreferrer"}
                        className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-3 text-xs font-medium text-[var(--ink-muted)] no-underline transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
                      >
                        <span>{ext.label[locale]}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    );
                  })}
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
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
          {uiCopy.lab.kicker[locale]}
        </p>
        <h2
          id="lab-heading"
          className="mt-2 font-display text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold leading-tight tracking-tight text-[var(--ink-primary)]"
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
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
          {uiCopy.timeline.kicker[locale]}
        </p>
        <h2
          id="timeline-heading"
          className="mt-2 font-display text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold leading-tight tracking-tight text-[var(--ink-primary)]"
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
                    {item.period[locale]}
                  </time>
                  <p className="mt-1 text-xs font-medium text-[var(--ink-muted)]">
                    {item.org[locale]}
                  </p>
                </div>

                <div className="space-y-3 md:col-span-8">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                      {item.title[locale]}
                    </h3>
                    <button
                      type="button"
                      onClick={() => toggleTimelineItem(item.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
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
                        className="rounded-md bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono-tech text-xs text-[var(--ink-muted)]"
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
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
          {uiCopy.stack.kicker[locale]}
        </p>
        <h2
          id="stack-heading"
          className="mt-2 font-display text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold leading-tight tracking-tight text-[var(--ink-primary)]"
        >
          {uiCopy.stack.title[locale]}
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {competencyMatrix.map((col) => (
            <div
              key={col.id}
              className="card-surface rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5"
            >
              <div className="border-b border-[var(--border-hairline)] pb-3">
                <span className="font-mono-tech text-xs font-medium text-[var(--accent-primary)]">
                  {col.code}
                </span>
                <h3 className="mt-1 font-display text-sm font-semibold text-[var(--ink-primary)]">
                  {col.title[locale]}
                </h3>
              </div>
              <ul className="mt-3.5 space-y-3">
                {col.items.map((item) => (
                  <li key={item.name.en}>
                    <div className="text-xs font-semibold text-[var(--ink-primary)]">
                      {item.name[locale]}
                    </div>
                    <div className="mt-0.5 font-mono-tech text-xs text-[var(--ink-muted)]">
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
        className="border-b border-[var(--border-hairline)] py-14 sm:py-16"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
          {uiCopy.journal.kicker[locale]}
        </p>
        <h2
          id="journal-heading"
          className="mt-2 font-display text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold leading-tight tracking-tight text-[var(--ink-primary)]"
        >
          {uiCopy.journal.title[locale]}
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Updates & Blog Editorial List (8 cols) */}
          <div className="space-y-6 lg:col-span-8">
            <div className="card-surface rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
                  {locale === "tr" ? "Çalışma Günlüğü" : "Work Journal"}
                </span>
                <Link
                  href="/updates"
                  className="inline-flex min-h-[44px] items-center gap-1 text-xs font-medium text-[var(--accent-primary)] no-underline hover:underline"
                >
                  <span>{uiCopy.journal.allUpdates[locale]}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="divide-y divide-[var(--border-hairline)]">
                {updates.map((entry) => (
                  <article key={entry.id} className="py-4 first:pt-3 last:pb-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[var(--ink-muted)]">
                      <time dateTime={entry.date}>{entry.date}</time>
                      <span>·</span>
                      <span className="text-[var(--accent-primary)]">{entry.status}</span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-semibold text-[var(--ink-primary)]">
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

            <div className="card-surface rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
                  {locale === "tr" ? "Seçilmiş Teknik Yazılar" : "Technical Writing"}
                </span>
                <Link
                  href="/blog"
                  className="inline-flex min-h-[44px] items-center gap-1 text-xs font-medium text-[var(--accent-primary)] no-underline hover:underline"
                >
                  <span>{uiCopy.journal.allPosts[locale]}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="divide-y divide-[var(--border-hairline)]">
                {posts.map((post) => (
                  <article key={post.slug} className="py-3.5 first:pt-3 last:pb-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[var(--ink-muted)]">
                      <time dateTime={post.date}>{post.date}</time>
                      <span>·</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-medium text-[var(--ink-primary)]">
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
            className="card-surface flex flex-col justify-between self-start rounded-xl border border-[var(--border-hairline)] border-l-2 border-l-[var(--accent-primary)] bg-[var(--bg-surface)] p-5 lg:col-span-4"
          >
            <div>
              <span className="font-mono-tech text-xs font-medium text-[var(--accent-primary)]">
                {locale === "tr" ? "Canlı SSE Tezgâhı" : "Live SSE Bench"}
              </span>
              <h3
                id="review-desk-card-title"
                className="mt-2 font-display text-xl font-semibold text-[var(--ink-primary)]"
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
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-[var(--accent-ink)] no-underline transition-opacity hover:opacity-90"
              >
                <span>{uiCopy.journal.reviewDeskCta[locale]}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── 7. CLOSING CONTACT CTA ── */}
      <section aria-labelledby="contact-heading" className="py-14 sm:py-16">
        <div className="card-surface flex flex-col gap-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-[56ch] space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
              {uiCopy.contact.kicker[locale]}
            </p>
            <h2
              id="contact-heading"
              className="font-display text-xl font-semibold leading-snug text-[var(--ink-primary)] sm:text-2xl"
            >
              {uiCopy.contact.title[locale]}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
              {uiCopy.contact.desc[locale]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90"
            >
              {copiedEmail ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Mail className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {copiedEmail ? uiCopy.hero.ctaCopied[locale] : "cemyildizcy@hotmail.com"}
              </span>
            </button>

            <button
              type="button"
              onClick={openCv}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)]"
            >
              <FileText className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>{uiCopy.hero.ctaCv[locale]}</span>
            </button>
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
