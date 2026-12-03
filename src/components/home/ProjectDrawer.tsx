"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import type { Locale, Project } from "@/data/projects";
import { uiCopy } from "@/data/site-copy";
import { ProjectDiagram } from "@/components/diagrams/ProjectDiagrams";
import { trapFocusOnTab } from "@/lib/utils";

export function ProjectDrawer({
  project,
  locale,
  onClose,
}: {
  project: Project | null;
  locale: Locale;
  onClose: () => void;
}) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (project) {
      openerRef.current = document.activeElement as HTMLElement | null;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => closeBtnRef.current?.focus());
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    } else if (openerRef.current) {
      openerRef.current.focus();
      openerRef.current = null;
    }
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "Tab") {
        trapFocusOnTab(dialogRef.current, event);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-project-title"
      data-testid="project-drawer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="flex h-full w-full max-w-[680px] flex-col border-l border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-3">
          <div className="min-w-0">
            <p className="truncate font-mono-tech text-[11px] uppercase tracking-wider text-[var(--accent-primary)]">
              {project.status[locale]}
            </p>
            <p className="truncate font-mono-tech text-[11px] text-[var(--ink-muted)]">
              {project.role[locale]} · {project.year}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={uiCopy.drawer.close[locale]}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 font-mono-tech text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>{uiCopy.drawer.close[locale]}</span>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-6 sm:px-7">
          <header>
            <h2
              id="drawer-project-title"
              className="font-display text-3xl leading-tight text-[var(--ink-primary)] sm:text-4xl"
            >
              {project.title[locale]}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)]">
              {project.short[locale]}
            </p>

            {/* Key metrics */}
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {project.metrics.map((metric) => (
                <div
                  key={metric.value + metric.label.tr}
                  className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5"
                >
                  <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                    {metric.label[locale]}
                  </div>
                  <div className="mt-0.5 font-mono-tech text-sm font-semibold text-[var(--ink-primary)]">
                    {metric.valueLocalized?.[locale] ?? metric.value}
                  </div>
                </div>
              ))}
            </div>
          </header>

          {/* 1. Problem & Constraints */}
          <section className="border-t border-[var(--border-hairline)] pt-5">
            <h3 className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
              {uiCopy.drawer.sections.problem[locale]}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-primary)]">
              {project.premise[locale]}
            </p>
          </section>

          {/* 2. System Architecture */}
          <section className="border-t border-[var(--border-hairline)] pt-5">
            <h3 className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
              {uiCopy.drawer.sections.architecture[locale]}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
              {project.architectureSummary[locale]}
            </p>
            <div className="mt-4 overflow-hidden rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2">
              {project.diagramType ? (
                <ProjectDiagram type={project.diagramType} locale={locale} />
              ) : project.image ? (
                <div className="flex justify-center rounded-[2px] bg-[var(--bg-elevated)] p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.image.src}
                    alt={project.image.alt[locale]}
                    width={project.image.width}
                    height={project.image.height}
                    className={`max-h-[340px] w-auto rounded-[2px] object-contain ${
                      project.image.src.endsWith(".svg") ? "svg-theme-adapt" : ""
                    }`}
                  />
                </div>
              ) : null}
            </div>
          </section>

          {/* 3. Engineering Decisions (Trade-offs) */}
          <section className="border-t border-[var(--border-hairline)] pt-5">
            <h3 className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
              {uiCopy.drawer.sections.tradeoffs[locale]}
            </h3>
            <div className="mt-3 space-y-3">
              {project.tradeoffs.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5"
                >
                  <div className="text-sm font-semibold text-[var(--ink-primary)]">
                    {item.decision[locale]}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {item.rationale[locale]}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Verified Results & Limitations */}
          <section className="border-t border-[var(--border-hairline)] pt-5">
            <h3 className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
              {uiCopy.drawer.sections.evidence[locale]}
            </h3>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[var(--ink-primary)]">
              {project.evidence[locale].map((ev) => (
                <li key={ev}>{ev}</li>
              ))}
            </ul>
            <div className="mt-4 rounded-[2px] border border-[var(--border-hairline)] border-l-2 border-l-[var(--accent-primary)] bg-[var(--bg-surface)] p-3.5">
              <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                {uiCopy.showcase.limitLabel[locale]}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-primary)]">
                {project.limits[locale]}
              </p>
            </div>
          </section>

          {/* 5. Full Case Page & External Links */}
          <section className="border-t border-[var(--border-hairline)] pt-5">
            <h3 className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
              {uiCopy.drawer.sections.links[locale]}
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href={project.caseHref}
                onClick={onClose}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] bg-[var(--accent-primary)] px-4 font-mono-tech text-xs font-semibold text-[var(--accent-ink)] no-underline transition-opacity hover:opacity-90"
              >
                <span>{uiCopy.drawer.openFullCase[locale]}</span>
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
                    onClick={isInternal ? onClose : undefined}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 font-mono-tech text-xs text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent-primary)]"
                  >
                    <span>{ext.label[locale]}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
