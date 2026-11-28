import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getPublication, getPublications, statusLabel } from "@/lib/publications";

export function generateStaticParams() {
  return getPublications().map((entry) => ({ slug: entry.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const entry = getPublication((await params).slug);
  return entry ? { title: entry.title, description: entry.summary } : {};
}

export default async function UpdatePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const entry = getPublication((await params).slug);
  if (!entry) notFound();

  return (
    <main className="mx-auto max-w-[840px] px-4 py-10 sm:px-6 sm:py-14">
      <article>
        <Link
          href="/updates"
          className="inline-flex min-h-[44px] items-center gap-1.5 font-mono-tech text-xs text-[var(--ink-muted)] no-underline hover:text-[var(--accent-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Çalışma günlüğüne dön</span>
        </Link>

        <header className="mt-6 border-b border-[var(--border-hairline)] pb-7">
          <p className="font-mono-tech text-xs text-[var(--accent-primary)]">
            <time dateTime={entry.date}>{entry.date}</time> · {statusLabel(entry.status)}
          </p>
          <h1 className="mt-3 font-serif-display text-[clamp(2rem,5vw,3.5rem)] font-normal leading-[1.06] tracking-tight text-[var(--ink-primary)]">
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
          <h2>Ortaya çıkanlar</h2>
          <ul>
            {entry.outcomes.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <h2>Açık kalanlar</h2>
          <p>{entry.limitations}</p>
        </div>

        <nav
          aria-label="Çalışma bağlantıları"
          className="mt-8 flex flex-wrap gap-2.5 border-t border-[var(--border-hairline)] pt-6"
        >
          {entry.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 font-mono-tech text-xs text-[var(--ink-primary)] no-underline hover:border-[var(--accent-primary)]"
            >
              <span>{link.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ))}
          {entry.type === "project" && (
            <Link
              href={`/work/${entry.id}`}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] bg-[var(--accent-primary)] px-4 font-mono-tech text-xs font-semibold text-[var(--accent-ink)] no-underline hover:opacity-90"
            >
              <span>Proje dosyası</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </nav>
      </article>
    </main>
  );
}
