"use client";

import Link from "next/link";
import { useApp } from "@/components/providers/AppProviders";
import type { BlogPost } from "@/lib/blog";
import { statusLabel, type Publication } from "@/lib/publications";
import { longDate } from "./format";

const EN_NOTE = "Written in Turkish.";

export type PostSummary = Omit<BlogPost, "content">;

export function PostList({ posts }: { posts: PostSummary[] }) {
  const { locale } = useApp();
  const tr = locale === "tr";
  return (
    <main id="icerik" className="page">
      <h1>{tr ? "Yazılar" : "Writing"}</h1>
      <p className="lead">{tr ? "Makine öğrenmesinde projelerim sırasında takıldığım ve sonra dönüp baktığım konular." : `Machine learning topics I got stuck on during projects and keep coming back to. ${EN_NOTE}`}</p>
      <ul className="entries" lang="tr">
        {posts.map((p) => (
          <li key={p.slug}>
            <h2><Link href={`/blog/${p.slug}`}>{p.title}</Link></h2>
            <p>{p.description}</p>
            <small><time dateTime={p.date}>{longDate(p.date, locale)}</time>, {p.readTime}</small>
          </li>
        ))}
      </ul>
    </main>
  );
}

export function PostPage({ post, html }: { post: PostSummary; html: string }) {
  const { locale } = useApp();
  const tr = locale === "tr";
  return (
    <main id="icerik" className="page">
      <Link className="link" href="/blog">{tr ? "Bütün yazılar" : "All articles"}</Link>
      <article lang="tr">
        <h1>{post.title}</h1>
        <p className="lead">{post.description}</p>
        <small><time dateTime={post.date}>{longDate(post.date, locale)}</time>, {post.readTime}{!tr && `. ${EN_NOTE}`}</small>
        <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      </article>
    </main>
  );
}

export function LogList({ entries }: { entries: Publication[] }) {
  const { locale } = useApp();
  const tr = locale === "tr";
  return (
    <main id="icerik" className="page">
      <h1>{tr ? "Günlük" : "Log"}</h1>
      <p className="lead">{tr ? "Projelerde ne değişti, ne yarım kaldı. Bitmeyen iş burada bitmiş gibi görünmez." : `What changed in the projects and what is still open. Unfinished work isn't shown as finished. ${EN_NOTE}`}</p>
      <ul className="entries" lang="tr">
        {entries.map((e) => (
          <li key={e.id}>
            <h2><Link href={`/updates/${e.id}`}>{e.title}</Link></h2>
            <p>{e.summary}</p>
            <small><time dateTime={e.date}>{longDate(e.date, locale)}</time>, {statusLabel(e.status, locale).toLocaleLowerCase(locale)}</small>
          </li>
        ))}
      </ul>
    </main>
  );
}

/** One public queue entry. Used for /updates/<id> and, for entries of type "project", /work/<id>. */
export function EntryPage({ entry, asProject }: { entry: Publication; asProject?: boolean }) {
  const { locale } = useApp();
  const tr = locale === "tr";
  const h = tr
    ? { problem: "Sorun", outcomes: "Ne çıktı", mine: "Benim payım", ai: "Yapay zekânın payı", limits: "Açık kalanlar" }
    : { problem: "The problem", outcomes: "What came out", mine: "My part", ai: "AI's part", limits: "Still open" };
  return (
    <main id="icerik" className="page">
      <Link className="link" href="/updates">{tr ? "Günlüğün tamamı" : "The full log"}</Link>
      <article lang="tr">
        <h1>{entry.title}</h1>
        <p className="lead">{entry.summary}</p>
        <small><time dateTime={entry.date}>{longDate(entry.date, locale)}</time>, {statusLabel(entry.status, locale).toLocaleLowerCase(locale)}{!tr && `. ${EN_NOTE}`}</small>
        <div className="prose">
          <h2>{h.problem}</h2>
          <p>{entry.problem}</p>
          {entry.paragraphs.map((x) => <p key={x}>{x}</p>)}
          <h2>{h.outcomes}</h2>
          <ul>{entry.outcomes.map((x) => <li key={x}>{x}</li>)}</ul>
          <h2>{h.mine}</h2>
          {entry.contribution.map((x) => <p key={x}>{x}</p>)}
          <h2>{h.ai}</h2>
          <p>{entry.aiRole}</p>
          <h2>{h.limits}</h2>
          <p>{entry.limitations}</p>
        </div>
        <div className="actions">
          {entry.links.map((l) => <a key={l.href} className="link" href={l.href}>{l.label}</a>)}
          {!asProject && entry.type === "project" && <Link className="link" href={`/work/${entry.id}`}>{tr ? "Proje sayfası" : "Project page"}</Link>}
        </div>
      </article>
    </main>
  );
}
