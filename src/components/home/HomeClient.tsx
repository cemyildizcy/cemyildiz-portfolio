"use client";

import React, { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
} from "lucide-react";
import {
  getProject,
  primaryProjects,
  type Project,
  type ProjectCategory,
} from "@/data/projects";
import { timelineEntries, uiCopy } from "@/data/site-copy";
import type { BlogPost } from "@/lib/blog";
import { statusLabel, type Publication } from "@/lib/publications";
import { useApp } from "@/components/providers/AppProviders";
import { ProjectDrawer } from "@/components/home/ProjectDrawer";
import { HeroShowcase } from "@/components/home/HeroShowcase";
import { ProjectDiagram } from "@/components/diagrams/ProjectDiagrams";
import { PidSimulatorLab } from "@/components/lab/PidSimulatorLab";
import { FsrsCurveLab } from "@/components/lab/FsrsCurveLab";

type FilterValue = "all" | ProjectCategory;

const VALID_FILTERS: FilterValue[] = [
  "all",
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

  const flagshipProjects = useMemo(
    () => (activeFilter === "all" ? filteredProjects.filter((p) => p.featured) : []),
    [activeFilter, filteredProjects],
  );

  const indexProjects = useMemo(
    () =>
      activeFilter === "all"
        ? filteredProjects.filter((p) => !p.featured)
        : filteredProjects,
    [activeFilter, filteredProjects],
  );

  const drawerProject: Project | null = useMemo(
    () => (selectedSlug ? getProject(selectedSlug) ?? null : null),
    [selectedSlug],
  );

  return (
    <main className="mx-auto max-w-[1040px] px-4 sm:px-6">
      {/* ── 1. HERO: UNBOXED IDENTITY + REAL FIELD ARTIFACT ── */}
      <section
        aria-labelledby="hero-title"
        className="grid grid-cols-1 gap-10 border-b border-[var(--border-hairline)] py-12 sm:py-18 lg:grid-cols-12 lg:items-start lg:gap-12"
      >
        <div className="space-y-6 lg:col-span-7">
          {/* Unboxed, full-color portrait + concise identity */}
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/profile.jpg"
              alt={locale === "tr" ? "Cem Yıldız portre fotoğrafı" : "Cem Yıldız portrait"}
              width={400}
              height={400}
              className="h-20 w-20 shrink-0 rounded-[2px] border border-[var(--border-hairline)] object-cover object-top sm:h-24 sm:w-24"
            />
            <div className="min-w-0 space-y-1">
              <p className="text-base font-medium text-[var(--ink-primary)]">
                Cem Yıldız
              </p>
              <p className="font-mono-tech text-xs text-[var(--ink-muted)]">
                {uiCopy.hero.eyebrow[locale]}
              </p>
            </div>
          </div>

          <h1
            id="hero-title"
            className="text-[clamp(2.1rem,4.3vw,3.3rem)] font-medium leading-[1.08] tracking-[-0.035em] text-[var(--ink-primary)]"
          >
            {uiCopy.hero.titlePre[locale]}
            <span className="text-[var(--accent-primary)]">
              {uiCopy.hero.titleItalic[locale]}
            </span>
            {uiCopy.hero.titlePost[locale]}
          </h1>

          <p className="max-w-[58ch] text-[15.5px] leading-[1.68] text-[var(--ink-muted)]">
            {uiCopy.hero.description[locale]}
          </p>

          {/* Clean action bar: 1 primary action + plain editorial links */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
            <a
              href="#projects"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] bg-[var(--accent-primary)] px-4 text-sm font-medium text-[var(--accent-ink)] no-underline transition-opacity hover:opacity-90"
            >
              <span>{uiCopy.hero.ctaProjects[locale]}</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={openCv}
              data-testid="hero-cv-preview"
              className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--ink-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--accent-primary)]"
            >
              {uiCopy.hero.ctaCv[locale]}
            </button>

            <button
              type="button"
              onClick={handleCopyEmail}
              data-testid="hero-copy-email"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono-tech text-xs text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
            >
              {copiedEmail ? (
                <Check className="h-3.5 w-3.5 text-[var(--status-live)]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {copiedEmail
                  ? `${uiCopy.hero.ctaCopied[locale]} · cemyildizcy@hotmail.com`
                  : "cemyildizcy@hotmail.com"}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[var(--ink-muted)]">
            <a
              href="https://github.com/cemyildizcy"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 no-underline transition-colors hover:text-[var(--ink-primary)]"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href="https://www.linkedin.com/in/cemyildizcy/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 no-underline transition-colors hover:text-[var(--ink-primary)]"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
            <Link
              href="/os"
              className="inline-flex min-h-[44px] items-center gap-1 no-underline transition-colors hover:text-[var(--ink-primary)]"
            >
              <span>CemYildizOS</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
            <a
              href="/llms.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 font-mono-tech no-underline transition-colors hover:text-[var(--ink-primary)]"
            >
              <span>{uiCopy.hero.ctaLlms}</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Right column: Rotating showcase of Cem's own built products */}
        <HeroShowcase locale={locale} />
      </section>

      {/* ── 2. SELECTED WORK (#projects): EDITORIAL FEATURED + SCANNABLE INDEX ── */}
      <section
        id="projects"
        aria-labelledby="projects-heading"
        className="border-b border-[var(--border-hairline)] py-16 sm:py-20"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h2
              id="projects-heading"
              className="text-[clamp(1.65rem,3vw,2.25rem)] font-medium leading-tight tracking-[-0.03em] text-[var(--ink-primary)]"
            >
              {uiCopy.showcase.title[locale]}
            </h2>
            <p className="mt-1.5 max-w-[52ch] text-sm text-[var(--ink-muted)]">
              {uiCopy.showcase.subtitle[locale]}
            </p>
          </div>

          <div
            className="flex shrink-0 flex-wrap gap-x-4 gap-y-1 border-b border-[var(--border-hairline)] lg:flex-nowrap"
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
                  className={`-mb-px min-h-[44px] whitespace-nowrap border-b-2 px-1 text-xs font-medium transition-colors ${
                    isSelected
                      ? "border-[var(--accent-primary)] text-[var(--ink-primary)]"
                      : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {uiCopy.showcase.filters[filterKey][locale]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tier A: Flagship real-artifact showcases (box-free hairline rows) */}
        {flagshipProjects.length > 0 && (
          <div className="mt-10 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
            {flagshipProjects.map((project) => (
              <article
                key={project.slug}
                data-testid={`project-card-${project.slug}`}
                className="grid grid-cols-1 gap-8 py-10 lg:grid-cols-12 lg:items-center lg:gap-10"
              >
                <div className="space-y-4 lg:col-span-6">
                  <p className="font-mono-tech text-xs text-[var(--ink-muted)]">
                    {project.year} · {project.status[locale]}
                  </p>

                  <h3 className="text-2xl font-medium leading-snug tracking-[-0.025em] text-[var(--ink-primary)]">
                    {project.title[locale]}
                  </h3>

                  <p className="text-[15px] leading-relaxed text-[var(--ink-muted)]">
                    {project.short[locale]}
                  </p>

                  {/* Bare typographic metrics line — no nested stat boxes */}
                  <p className="font-mono-tech text-xs text-[var(--ink-primary)]">
                    {project.metrics
                      .slice(0, 3)
                      .map((m) => `${m.label[locale]}: ${m.valueLocalized?.[locale] ?? m.value}`)
                      .join("  ·  ")}
                  </p>

                  <p className="font-mono-tech text-xs text-[var(--ink-muted)]">
                    {project.stack.join(" · ")}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenProject(project.slug)}
                      data-testid={`open-drawer-${project.slug}`}
                      className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--ink-primary)] underline decoration-[var(--accent-primary)] underline-offset-4 transition-colors hover:text-[var(--accent-primary)]"
                    >
                      {uiCopy.showcase.openDrawer[locale]}
                    </button>

                    <Link
                      href={project.caseHref}
                      className="inline-flex min-h-[44px] items-center gap-1 text-sm text-[var(--ink-muted)] no-underline transition-colors hover:text-[var(--ink-primary)]"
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
                          className="inline-flex min-h-[44px] items-center gap-1 text-sm text-[var(--ink-muted)] no-underline transition-colors hover:text-[var(--ink-primary)]"
                        >
                          <span>{ext.label[locale]}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      );
                    })}
                  </div>
                </div>

                {(project.diagramType || project.image) && (
                  <div className="lg:col-span-6">
                    <div className="overflow-hidden rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2">
                      {project.diagramType ? (
                        <ProjectDiagram type={project.diagramType} locale={locale} />
                      ) : project.image ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={project.image.src}
                          alt={project.image.alt[locale]}
                          width={project.image.width}
                          height={project.image.height}
                          className={
                            project.slug === "gundem-ai"
                              ? "mx-auto max-h-[340px] w-auto object-contain py-3"
                              : "w-full object-cover"
                          }
                        />
                      ) : null}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {/* Tier B: Scannable engineering index (no boxes, no white SVG patches) */}
        <div
          className={`divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] ${
            flagshipProjects.length > 0 ? "mt-2" : "mt-10"
          }`}
        >
          {indexProjects.map((project) => (
            <article
              key={project.slug}
              data-testid={`project-card-${project.slug}`}
              className="grid grid-cols-1 gap-4 py-6 transition-colors hover:bg-[var(--bg-surface)]/40 md:grid-cols-12 md:items-baseline md:px-2"
            >
              <div className="md:col-span-3">
                <p className="font-mono-tech text-xs text-[var(--ink-muted)]">
                  {project.year} · {project.shortTitleLocalized?.[locale] ?? project.shortTitle}
                </p>
                <p className="mt-1 font-mono-tech text-xs text-[var(--ink-primary)]">
                  {project.metrics[0]?.label[locale]}:{" "}
                  {project.metrics[0]?.valueLocalized?.[locale] ?? project.metrics[0]?.value}
                </p>
              </div>

              <div className="space-y-1.5 md:col-span-6">
                <h3 className="text-base font-medium text-[var(--ink-primary)]">
                  {project.title[locale]}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                  {project.short[locale]}
                </p>
                <p className="font-mono-tech text-xs text-[var(--ink-muted)]">
                  {project.stack.join(" · ")}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 md:col-span-3 md:justify-end">
                <button
                  type="button"
                  onClick={() => handleOpenProject(project.slug)}
                  data-testid={`open-drawer-${project.slug}`}
                  className="inline-flex min-h-[44px] items-center text-xs font-medium text-[var(--ink-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--accent-primary)]"
                >
                  {uiCopy.showcase.openDrawer[locale]}
                </button>
                <Link
                  href={project.caseHref}
                  className="inline-flex min-h-[44px] items-center gap-0.5 text-xs text-[var(--ink-muted)] no-underline transition-colors hover:text-[var(--ink-primary)]"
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
                      className="inline-flex min-h-[44px] items-center gap-0.5 text-xs text-[var(--ink-muted)] no-underline transition-colors hover:text-[var(--ink-primary)]"
                    >
                      <span>{ext.label[locale]}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── 3. INTERACTIVE LAB (#lab): LIVE MATHEMATICAL MODELS ── */}
      <section
        id="lab"
        aria-labelledby="lab-heading"
        className="border-b border-[var(--border-hairline)] py-16 sm:py-20"
      >
        <h2
          id="lab-heading"
          className="text-[clamp(1.65rem,3vw,2.25rem)] font-medium leading-tight tracking-[-0.03em] text-[var(--ink-primary)]"
        >
          {uiCopy.lab.title[locale]}
        </h2>
        <p className="mt-1.5 max-w-[62ch] text-sm text-[var(--ink-muted)]">
          {uiCopy.lab.subtitle[locale]}
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <PidSimulatorLab locale={locale} />
          <FsrsCurveLab locale={locale} />
        </div>
      </section>

      {/* ── 4. EXPERIENCE & EDUCATION (#timeline) ── */}
      <section
        id="timeline"
        aria-labelledby="timeline-heading"
        className="border-b border-[var(--border-hairline)] py-16 sm:py-20"
      >
        <h2
          id="timeline-heading"
          className="text-[clamp(1.65rem,3vw,2.25rem)] font-medium leading-tight tracking-[-0.03em] text-[var(--ink-primary)]"
        >
          {uiCopy.timeline.title[locale]}
        </h2>

        <div className="mt-8 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
          {timelineEntries.map((item) => {
            const isExpanded = Boolean(expandedTimeline[item.id]);
            return (
              <article key={item.id} className="grid grid-cols-1 gap-4 py-6 md:grid-cols-12">
                <div className="md:col-span-4">
                  <time className="font-mono-tech text-xs text-[var(--ink-primary)]">
                    {item.period[locale]}
                  </time>
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">
                    {item.org[locale]}
                  </p>
                </div>

                <div className="space-y-2.5 md:col-span-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="text-base font-medium text-[var(--ink-primary)]">
                      {item.title[locale]}
                    </h3>
                    <button
                      type="button"
                      onClick={() => toggleTimelineItem(item.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex min-h-[44px] items-center gap-1 font-mono-tech text-xs text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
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

                  <p className="pt-1 font-mono-tech text-xs text-[var(--ink-muted)]">
                    {item.tags.join(" · ")}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ── 5. WRITING, UPDATES & TOOLS (#journal) — BOX-FREE EDITORIAL LISTS ── */}
      <section
        id="journal"
        aria-labelledby="journal-heading"
        className="py-16 sm:py-20"
      >
        <h2
          id="journal-heading"
          className="text-[clamp(1.65rem,3vw,2.25rem)] font-medium leading-tight tracking-[-0.03em] text-[var(--ink-primary)]"
        >
          {uiCopy.journal.title[locale]}
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Technical Writing (7 cols) */}
          <div className="lg:col-span-7">
            <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-3">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <h3 className="font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                  {locale === "tr" ? "Teknik Yazılar" : "Technical Writing"}
                </h3>
                {locale === "en" && (
                  <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
                    · Written in Turkish
                  </span>
                )}
              </div>
              <Link
                href="/blog"
                className="inline-flex min-h-[44px] items-center gap-1 text-xs text-[var(--ink-muted)] no-underline transition-colors hover:text-[var(--ink-primary)]"
              >
                <span>{uiCopy.journal.allPosts[locale]}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="divide-y divide-[var(--border-hairline)]">
              {posts.map((post) => (
                <article
                  key={post.slug}
                  className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <h4 className="text-sm font-medium text-[var(--ink-primary)]">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex min-h-[44px] items-center no-underline transition-colors hover:text-[var(--accent-primary)]"
                    >
                      {post.title}
                    </Link>
                  </h4>
                  <time
                    dateTime={post.date}
                    className="shrink-0 font-mono-tech text-xs text-[var(--ink-muted)]"
                  >
                    {post.date}
                  </time>
                </article>
              ))}
            </div>
          </div>

          {/* Work Journal & Live Tools (5 cols) */}
          <div className="space-y-10 lg:col-span-5">
            <div>
              <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-3">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h3 className="font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                    {locale === "tr" ? "Çalışma Günlüğü" : "Work Journal"}
                  </h3>
                  {locale === "en" && (
                    <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
                      · Written in Turkish
                    </span>
                  )}
                </div>
                <Link
                  href="/updates"
                  className="inline-flex min-h-[44px] items-center gap-1 text-xs text-[var(--ink-muted)] no-underline transition-colors hover:text-[var(--ink-primary)]"
                >
                  <span>{uiCopy.journal.allUpdates[locale]}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="divide-y divide-[var(--border-hairline)]">
                {updates.map((entry) => (
                  <article key={entry.id} className="py-4">
                    <div className="flex items-center gap-2 font-mono-tech text-xs text-[var(--ink-muted)]">
                      <time dateTime={entry.date}>{entry.date}</time>
                      <span>·</span>
                      <span>{statusLabel(entry.status, locale)}</span>
                    </div>
                    <h4 className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
                      <Link
                        href={`/updates/${entry.id}`}
                        className="inline-flex min-h-[44px] items-center no-underline transition-colors hover:text-[var(--accent-primary)]"
                      >
                        {entry.title}
                      </Link>
                    </h4>
                    <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                      {entry.summary}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            <div className="border-t border-[var(--border-hairline)] pt-5">
              <h3 className="font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                {locale === "tr" ? "Canlı Araçlar" : "Live Instruments"}
              </h3>
              <div className="mt-3 divide-y divide-[var(--border-hairline)]">
                <div className="py-3">
                  <Link
                    href="/os"
                    className="inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-[var(--ink-primary)] no-underline transition-colors hover:text-[var(--accent-primary)]"
                  >
                    <span>CemYildizOS</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                    {locale === "tr"
                      ? "Markdown tabanlı kişisel hafıza ve ajan kurulum protokolü (/os.md)."
                      : "Markdown-first personal memory and agent bootstrap protocol (/os.md)."}
                  </p>
                </div>

                <div className="py-3">
                  {/* /rover is a static HTML app (public/rover via rewrite), so it needs a full page load. */}
                  {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                  <a
                    href="/rover"
                    className="inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-[var(--ink-primary)] no-underline transition-colors hover:text-[var(--accent-primary)]"
                  >
                    <span>Earendil Rover</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                    {locale === "tr"
                      ? "IEEE ESTÜ Earendil Rover otonomi, telemetri ve görev vitrini."
                      : "IEEE ESTÜ Earendil Rover autonomy, telemetry, and mission showcase."}
                  </p>
                </div>
              </div>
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
