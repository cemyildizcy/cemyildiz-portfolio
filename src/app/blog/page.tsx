import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getAllPosts } from "@/lib/blog";

export const metadata = {
  title: "Seçilmiş yazılar | Cem Yıldız",
  description: "Makine öğrenmesi yolculuğundan seçilmiş teknik notlar.",
};

export default function Blog() {
  const posts = getAllPosts();

  return (
    <main className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/"
        className="inline-flex min-h-[44px] items-center gap-1.5 font-mono-tech text-xs text-[var(--ink-muted)] no-underline hover:text-[var(--accent-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Ana sayfaya dön</span>
      </Link>

      <header className="mt-6 max-w-[780px] border-b border-[var(--border-hairline)] pb-8">
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--accent-primary)]">
          ÖĞRENME GÜNLÜĞÜ / SEÇKİ · {posts.length} YAZI
        </p>
        <h1 className="mt-2 font-serif-display text-[clamp(2.2rem,5vw,3.8rem)] font-normal leading-[1.04] tracking-tight text-[var(--ink-primary)]">
          Seçilmiş yazılar
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
          Her günlük not değil; projelerimde tekrar dönüp baktığım {posts.length} temel teknik konu.
        </p>
      </header>

      <section className="mt-8 grid gap-4" aria-label="Yazılar">
        {posts.map((post) => (
          <article
            key={post.slug}
            className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 transition-colors hover:border-[var(--border-strong)]"
          >
            <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[var(--ink-muted)]">
              <time dateTime={post.date}>
                {new Date(`${post.date}T00:00:00`).toLocaleDateString("tr-TR")}
              </time>
              <span>·</span>
              <span>{post.readTime}</span>
            </div>

            <h2 className="mt-2 font-serif-display text-2xl font-normal text-[var(--ink-primary)]">
              <Link
                href={`/blog/${post.slug}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 no-underline hover:text-[var(--accent-primary)]"
              >
                <span>{post.title}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
              </Link>
            </h2>

            <p className="mt-2 max-w-[72ch] text-sm leading-relaxed text-[var(--ink-muted)]">
              {post.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[11px] text-[var(--ink-muted)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
