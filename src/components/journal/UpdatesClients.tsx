"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { statusLabel, type Publication } from "@/lib/publications";

export function UpdatesIndexClient({ entries }: { entries: Publication[] }) {
  const { locale } = useApp();

  return (
    <main className="mx-auto max-w-[1040px] px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/"
        className="inline-flex min-h-[44px] items-center gap-1.5 font-mono-tech text-xs text-[var(--ink-muted)] no-underline hover:text-[var(--accent-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{locale === "tr" ? "Ana sayfaya dön" : "Back to home"}</span>
      </Link>

      <header className="mt-6 grid grid-cols-1 gap-6 border-b border-[var(--border-hairline)] pb-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.08em]">
            <span className="text-[var(--accent-primary)]">
              {locale === "tr"
                ? `ÇALIŞMA GÜNLÜĞÜ · ${entries.length} KAYIT`
                : `WORK JOURNAL · ${entries.length} ENTRIES`}
            </span>
            {locale === "en" && (
              <span className="text-[var(--ink-muted)]">· Written in Turkish</span>
            )}
          </div>
          <h1 className="mt-2 font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.04] text-[var(--ink-primary)]">
            {locale === "tr" ? "Yaparken öğrendiklerim." : "Notes from building."}
          </h1>
        </div>
        <p className="text-sm leading-relaxed text-[var(--ink-muted)] md:col-span-5">
          {locale === "tr"
            ? "Yeni projeler, küçük ilerlemeler ve geride kalan gerçek çıktılar. Bitmeyen iş burada bitmiş gibi görünmez."
            : "New projects, engineering milestones, and honest outputs. Work in progress is never presented as finished."}
        </p>
      </header>

      <div className="mt-8 divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
        {entries.map((entry) => (
          <article key={entry.id} className="py-6">
            <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[var(--ink-muted)]">
              <time dateTime={entry.date}>
                {new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-US", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }).format(new Date(entry.date + "T12:00:00Z"))}
              </time>
              <span>·</span>
              <span className="text-[var(--accent-primary)]">
                {statusLabel(entry.status, locale)}
              </span>
              {locale === "en" && (
                <>
                  <span>·</span>
                  <span>Written in Turkish</span>
                </>
              )}
            </div>
            <h2 className="mt-2 font-display text-2xl text-[var(--ink-primary)] sm:text-3xl">
              <Link
                href={`/updates/${entry.id}`}
                className="inline-flex min-h-[44px] items-center no-underline hover:text-[var(--accent-primary)]"
              >
                {entry.title}
              </Link>
            </h2>
            <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-[var(--ink-muted)]">
              {entry.summary}
            </p>
            <div className="mt-4">
              <Link
                href={`/updates/${entry.id}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 font-mono-tech text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
              >
                <span>{locale === "tr" ? "Çalışmayı oku" : "Read entry"}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

export function UpdateDetailClient({ entry }: { entry: Publication }) {
  const { locale } = useApp();

  return (
    <main className="mx-auto max-w-[840px] px-4 py-10 sm:px-6 sm:py-14">
      <article>
        <Link
          href="/updates"
          className="inline-flex min-h-[44px] items-center gap-1.5 font-mono-tech text-xs text-[var(--ink-muted)] no-underline hover:text-[var(--accent-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{locale === "tr" ? "Çalışma günlüğüne dön" : "Back to work journal"}</span>
        </Link>

        <header className="mt-6 border-b border-[var(--border-hairline)] pb-7">
          <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs">
            <span className="text-[var(--accent-primary)]">
              <time dateTime={entry.date}>{entry.date}</time> ·{" "}
              {statusLabel(entry.status, locale)}
            </span>
            {locale === "en" && (
              <span className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] text-[var(--ink-muted)]">
                Written in Turkish
              </span>
            )}
          </div>
          <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3.3rem)] leading-[1.06] text-[var(--ink-primary)]">
            {entry.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--ink-muted)]">
            {entry.summary}
          </p>
        </header>

        <div className="article-body mt-8">
          {entry.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <h2>{locale === "tr" ? "Ortaya çıkanlar" : "Outcomes"}</h2>
          <ul>
            {entry.outcomes.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <h2>{locale === "tr" ? "Açık kalanlar" : "Open limitations"}</h2>
          <p>{entry.limitations}</p>
        </div>

        <nav
          aria-label={locale === "tr" ? "Çalışma bağlantıları" : "Entry links"}
          className="mt-8 flex flex-wrap gap-2.5 border-t border-[var(--border-hairline)] pt-6"
        >
          {entry.links.map((link) => {
            const isInternal = link.href.startsWith("/");
            return (
              <a
                key={link.href}
                href={link.href}
                target={isInternal ? undefined : "_blank"}
                rel={isInternal ? undefined : "noopener noreferrer"}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 font-mono-tech text-xs text-[var(--ink-primary)] no-underline hover:border-[var(--accent-primary)]"
              >
                <span>{link.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            );
          })}
          {entry.type === "project" && (
            <Link
              href={`/work/${entry.id}`}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] bg-[var(--accent-primary)] px-4 font-mono-tech text-xs font-semibold text-[var(--accent-ink)] no-underline hover:opacity-90"
            >
              <span>{locale === "tr" ? "Proje dosyası" : "Project case"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </nav>
      </article>
    </main>
  );
}
