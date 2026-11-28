import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getPublications, statusLabel } from "@/lib/publications";

export const metadata = {
  title: "Çalışma günlüğü",
  description: "Projelerden, deneylerden ve üretim sürecinden gerçek çalışma notları.",
};

export default function UpdatesPage() {
  const entries = getPublications();

  return (
    <main className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/"
        className="inline-flex min-h-[44px] items-center gap-1.5 font-mono-tech text-xs text-[var(--ink-muted)] no-underline hover:text-[var(--accent-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Ana sayfaya dön</span>
      </Link>

      <header className="mt-6 grid grid-cols-1 gap-6 border-b border-[var(--border-hairline)] pb-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--accent-primary)]">
            WORK JOURNAL · {entries.length} KAYIT
          </p>
          <h1 className="mt-2 font-serif-display text-[clamp(2.2rem,5vw,3.8rem)] font-normal leading-[1.02] tracking-tight text-[var(--ink-primary)]">
            Yaparken öğrendiklerim.
          </h1>
        </div>
        <p className="text-sm leading-relaxed text-[var(--ink-muted)] md:col-span-5">
          Yeni projeler, küçük ilerlemeler ve geride kalan gerçek çıktılar. Bitmeyen iş burada bitmiş gibi görünmez.
        </p>
      </header>

      <div className="mt-8 divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
        {entries.map((entry) => (
          <article key={entry.id} className="py-6">
            <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[var(--ink-muted)]">
              <time dateTime={entry.date}>
                {new Intl.DateTimeFormat("tr-TR", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }).format(new Date(entry.date + "T12:00:00Z"))}
              </time>
              <span>·</span>
              <span className="text-[var(--accent-primary)]">{statusLabel(entry.status)}</span>
            </div>
            <h2 className="mt-2 font-serif-display text-2xl font-normal text-[var(--ink-primary)] sm:text-3xl">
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
                <span>Çalışmayı oku</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
