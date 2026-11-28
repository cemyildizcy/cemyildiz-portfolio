import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getAllPosts, getPost } from "@/lib/blog";
import { renderMarkdown } from "@/lib/markdown";

export function generateStaticParams() {
  return getAllPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const post = getPost((await params).slug);
  return post
    ? { title: `${post.title} | Cem Yıldız`, description: post.description }
    : {};
}

export default async function Post({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  return (
    <main className="mx-auto max-w-[840px] px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/blog"
        className="inline-flex min-h-[44px] items-center gap-1.5 font-mono-tech text-xs text-[var(--ink-muted)] no-underline hover:text-[var(--accent-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Seçilmiş yazılar</span>
      </Link>

      <article className="mt-6">
        <header className="border-b border-[var(--border-hairline)] pb-7">
          <p className="font-mono-tech text-xs text-[var(--accent-primary)]">
            <time dateTime={post.date}>{post.date}</time> · {post.readTime} okuma
          </p>
          <h1 className="mt-3 font-serif-display text-[clamp(2rem,4.5vw,3.3rem)] font-normal leading-[1.08] tracking-tight text-[var(--ink-primary)]">
            {post.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--ink-muted)]">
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
        </header>

        <div
          className="article-body mt-8"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(post.content) }}
        />
      </article>
    </main>
  );
}
