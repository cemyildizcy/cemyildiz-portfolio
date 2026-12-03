"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import type { BlogPost } from "@/lib/blog";

export function BlogIndexClient({ posts }: { posts: BlogPost[] }) {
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

      <header className="mt-6 max-w-[780px] border-b border-[var(--border-hairline)] pb-8">
        <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.08em]">
          <span className="text-[var(--accent-primary)]">
            {locale === "tr"
              ? `ÖĞRENME GÜNLÜĞÜ / SEÇKİ · ${posts.length} YAZI`
              : `TECHNICAL WRITING · ${posts.length} ARTICLES`}
          </span>
          {locale === "en" && (
            <span className="text-[var(--ink-muted)]">· Written in Turkish</span>
          )}
        </div>
        <h1 className="mt-2 font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.04] text-[var(--ink-primary)]">
          {locale === "tr" ? "Seçilmiş yazılar" : "Selected Writing"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
          {locale === "tr"
            ? `Her günlük not değil; projelerimde tekrar dönüp baktığım ${posts.length} temel teknik konu.`
            : `Not every daily note; ${posts.length} core technical notes I revisit across projects.`}
        </p>
      </header>

      <section
        className="mt-8 grid gap-4"
        aria-label={locale === "tr" ? "Yazılar" : "Articles"}
      >
        {posts.map((post) => (
          <article
            key={post.slug}
            className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 transition-colors hover:border-[var(--border-strong)]"
          >
            <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[var(--ink-muted)]">
              <time dateTime={post.date}>
                {new Date(`${post.date}T00:00:00`).toLocaleDateString(
                  locale === "tr" ? "tr-TR" : "en-US",
                )}
              </time>
              <span>·</span>
              <span>{post.readTime}</span>
              {locale === "en" && (
                <>
                  <span>·</span>
                  <span>Written in Turkish</span>
                </>
              )}
            </div>

            <h2 className="mt-2 font-display text-2xl text-[var(--ink-primary)]">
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
                  className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[11px] text-[var(--ink-muted)]"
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

export function BlogPostClient({
  post,
  renderedHtml,
}: {
  post: BlogPost;
  renderedHtml: string;
}) {
  const { locale } = useApp();

  return (
    <main className="mx-auto max-w-[840px] px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/blog"
        className="inline-flex min-h-[44px] items-center gap-1.5 font-mono-tech text-xs text-[var(--ink-muted)] no-underline hover:text-[var(--accent-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{locale === "tr" ? "Seçilmiş yazılar" : "Selected Writing"}</span>
      </Link>

      <article className="mt-6">
        <header className="border-b border-[var(--border-hairline)] pb-7">
          <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs">
            <span className="text-[var(--accent-primary)]">
              <time dateTime={post.date}>{post.date}</time> · {post.readTime}{" "}
              {locale === "tr" ? "okuma" : "read"}
            </span>
            {locale === "en" && (
              <span className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] text-[var(--ink-muted)]">
                Written in Turkish
              </span>
            )}
          </div>
          <h1 className="mt-3 font-display text-[clamp(2rem,4.5vw,3.3rem)] leading-[1.08] text-[var(--ink-primary)]">
            {post.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--ink-muted)]">
            {post.description}
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[11px] text-[var(--ink-muted)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </header>

        <div
          className="article-body mt-8"
          dangerouslySetInnerHTML={{ __html: renderedHtml }}
        />
      </article>
    </main>
  );
}
