"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/projects";
import type { PublicProject } from "@/lib/publications";
import { useApp } from "@/components/providers/AppProviders";
import { ProjectDiagram } from "@/components/diagrams/ProjectDiagrams";

export function WorkCaseClient({
  catalogProject,
  publicEntry,
}: {
  catalogProject?: Project;
  publicEntry?: PublicProject;
}) {
  const { locale } = useApp();

  if (catalogProject) {
    const p = catalogProject;
    return (
      <main className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6 sm:py-14">
        <Link
          href="/#projects"
          className="inline-flex min-h-[44px] items-center gap-1.5 font-mono-tech text-xs text-[var(--ink-muted)] no-underline hover:text-[var(--accent-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{locale === "tr" ? "Projelere dön" : "Back to projects"}</span>
        </Link>

        <header className="mt-6 max-w-[820px] border-b border-[var(--border-hairline)] pb-8">
          <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs">
            <span className="text-[var(--accent-primary)]">{p.status[locale]}</span>
            <span className="text-[var(--ink-muted)]">·</span>
            <span className="text-[var(--ink-muted)]">{p.role[locale]}</span>
            <span className="text-[var(--ink-muted)]">·</span>
            <span className="text-[var(--ink-muted)]">{p.year}</span>
          </div>

          <h1 className="mt-3 font-serif-display text-[clamp(2.2rem,5vw,3.8rem)] font-normal leading-[1.05] tracking-tight text-[var(--ink-primary)]">
            {p.title[locale]}
          </h1>

          <p className="mt-4 max-w-[66ch] text-base leading-relaxed text-[var(--ink-muted)]">
            {p.short[locale]}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {p.metrics.map((metric) => (
              <div
                key={metric.value + metric.label.tr}
                className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3"
              >
                <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  {metric.label[locale]}
                </div>
                <div className="mt-0.5 font-mono-tech text-sm font-semibold text-[var(--ink-primary)]">
                  {metric.value}
                </div>
              </div>
            ))}
          </div>
        </header>

        <div className="mt-8 grid max-w-[920px] gap-8">
          {(p.diagramType || p.image) && (
            <section className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4">
              <p className="mb-3 font-mono-tech text-xs uppercase tracking-wider text-[var(--accent-primary)]">
                {locale === "tr" ? "Sistem Mimarisi & Çıktı" : "System Architecture & Artifact"}
              </p>
              <p className="mb-4 text-sm leading-relaxed text-[var(--ink-muted)]">
                {p.architectureSummary[locale]}
              </p>
              {p.diagramType ? (
                <ProjectDiagram type={p.diagramType} locale={locale} />
              ) : p.image ? (
                <div
                  className={`flex justify-center rounded-[4px] border border-[var(--border-hairline)] p-3 ${
                    p.image.src.endsWith(".svg") ? "bg-white" : "bg-[var(--bg-surface)]"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.image.src}
                    alt={p.image.alt[locale]}
                    width={p.image.width}
                    height={p.image.height}
                    className="max-h-[440px] w-auto rounded-[4px] object-contain"
                  />
                </div>
              ) : null}
            </section>
          )}

          <section className="border-t border-[var(--border-hairline)] pt-6">
            <h2 className="font-serif-display text-2xl font-normal text-[var(--ink-primary)]">
              {locale === "tr" ? "Problem" : "Problem & Constraints"}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-primary)]">
              {p.premise[locale]}
            </p>
          </section>

          <section className="border-t border-[var(--border-hairline)] pt-6">
            <h2 className="font-serif-display text-2xl font-normal text-[var(--ink-primary)]">
              {locale === "tr" ? "Mühendislik Kararları (Trade-off)" : "Engineering Trade-offs"}
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {p.tradeoffs.map((t, idx) => (
                <div
                  key={idx}
                  className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                >
                  <div className="text-sm font-semibold text-[var(--ink-primary)]">
                    {t.decision[locale]}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {t.rationale[locale]}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="border-t border-[var(--border-hairline)] pt-6">
            <h2 className="font-serif-display text-2xl font-normal text-[var(--ink-primary)]">
              {locale === "tr" ? "Ortaya çıkan proje" : "Verified Evidence"}
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--ink-primary)]">
              {p.evidence[locale].map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="grid gap-6 border-t border-[var(--border-hairline)] pt-6 sm:grid-cols-2">
            <div>
              <h2 className="font-serif-display text-2xl font-normal text-[var(--ink-primary)]">
                {locale === "tr" ? "Ne yaptım?" : "My Contribution"}
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--ink-primary)]">
                {p.contribution[locale].map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-serif-display text-2xl font-normal text-[var(--ink-primary)]">
                {locale === "tr" ? "Yapay zekânın katkısı" : "Role of AI"}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                {p.aiRole[locale]}
              </p>
            </div>
          </section>

          <section className="border-t border-[var(--border-hairline)] pt-6">
            <h2 className="font-serif-display text-2xl font-normal text-[var(--ink-primary)]">
              {locale === "tr" ? "Ne öğrendim, sınırlar neler?" : "Limitations & Open Scope"}
            </h2>
            <p className="mt-2.5 rounded-[4px] border border-[var(--border-hairline)] border-l-2 border-l-[var(--accent-primary)] bg-[var(--bg-surface)] p-4 text-sm leading-relaxed text-[var(--ink-primary)]">
              {p.limits[locale]}
            </p>
          </section>

          {p.links.length > 0 && (
            <nav
              aria-label={locale === "tr" ? "Proje bağlantıları" : "Project links"}
              className="flex flex-wrap gap-2.5 border-t border-[var(--border-hairline)] pt-6"
            >
              {p.links.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 font-mono-tech text-xs text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent-primary)]"
                >
                  <span>{item.label[locale]}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ))}
            </nav>
          )}
        </div>
      </main>
    );
  }

  if (publicEntry) {
    return (
      <main className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6 sm:py-14">
        <Link
          href="/#projects"
          className="inline-flex min-h-[44px] items-center gap-1.5 font-mono-tech text-xs text-[var(--ink-muted)] no-underline hover:text-[var(--accent-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{locale === "tr" ? "Projelere dön" : "Back to projects"}</span>
        </Link>

        <header className="mt-6 max-w-[820px] border-b border-[var(--border-hairline)] pb-8">
          <p className="font-mono-tech text-xs text-[var(--accent-primary)]">
            {publicEntry.status}
          </p>
          <h1 className="mt-3 font-serif-display text-[clamp(2.2rem,5vw,3.8rem)] font-normal leading-[1.05] tracking-tight text-[var(--ink-primary)]">
            {publicEntry.title}
          </h1>
          <p className="mt-4 max-w-[66ch] text-base leading-relaxed text-[var(--ink-muted)]">
            {publicEntry.short}
          </p>
        </header>

        <div className="mt-8 grid max-w-[920px] gap-8">
          <section>
            <h2 className="font-serif-display text-2xl font-normal text-[var(--ink-primary)]">
              Problem
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-primary)]">
              {publicEntry.premise}
            </p>
          </section>

          <section className="border-t border-[var(--border-hairline)] pt-6">
            <h2 className="font-serif-display text-2xl font-normal text-[var(--ink-primary)]">
              Ortaya çıkan proje
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--ink-primary)]">
              {publicEntry.evidence.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="grid gap-6 border-t border-[var(--border-hairline)] pt-6 sm:grid-cols-2">
            <div>
              <h2 className="font-serif-display text-2xl font-normal text-[var(--ink-primary)]">
                Ne yaptım?
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--ink-primary)]">
                {publicEntry.contribution.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-serif-display text-2xl font-normal text-[var(--ink-primary)]">
                Yapay zekânın katkısı
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                {publicEntry.aiRole}
              </p>
            </div>
          </section>

          <section className="border-t border-[var(--border-hairline)] pt-6">
            <h2 className="font-serif-display text-2xl font-normal text-[var(--ink-primary)]">
              Ne öğrendim, sınırlar neler?
            </h2>
            <p className="mt-2.5 rounded-[4px] border border-[var(--border-hairline)] border-l-2 border-l-[var(--accent-primary)] bg-[var(--bg-surface)] p-4 text-sm leading-relaxed text-[var(--ink-primary)]">
              {publicEntry.limits}
            </p>
          </section>

          {publicEntry.links.length > 0 && (
            <nav
              aria-label="Proje bağlantıları"
              className="flex flex-wrap gap-2.5 border-t border-[var(--border-hairline)] pt-6"
            >
              {publicEntry.links.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 font-mono-tech text-xs text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent-primary)]"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ))}
            </nav>
          )}
        </div>
      </main>
    );
  }

  return null;
}
