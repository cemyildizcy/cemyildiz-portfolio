"use client";

import Link from "next/link";
import { useApp } from "@/components/providers/AppProviders";
import { SET_BY_SLUG } from "@/components/masa/sets";
import { allProjects, tableProjects, type Project } from "@/data/projects";
import { filmSrc } from "./Film";
import { longDate } from "./format";

const H = {
  tr: { why: "Neden yaptım", how: "Nasıl çalışıyor", results: "Ne çıktı", mine: "Benim payım", ai: "Yapay zekânın payı", limits: "Yapamadıkları", stack: "Araçlar", updated: "Güncelleme", next: "Sıradaki proje", home: "Masaya dön" },
  en: { why: "Why I made it", how: "How it works", results: "What came out", mine: "My part", ai: "AI's part", limits: "What it can't do", stack: "Tools", updated: "Updated", next: "Next project", home: "Back to the table" },
};

export function WorkPage({ slug }: { slug: string }) {
  const { locale } = useApp();
  const p = allProjects.find((x) => x.slug === slug) as Project;
  const h = H[locale];
  const set = SET_BY_SLUG[p.slug];
  const i = tableProjects.indexOf(p);
  const next = tableProjects[(i + 1) % tableProjects.length];
  const nextSet = SET_BY_SLUG[next.slug]!;
  const vars = { "--paint": set?.paint ?? "#f5bd1f", "--ink": set?.ink ?? "#0e1640" } as React.CSSProperties;

  return (
    <main id="icerik">
      <header className="case-top" data-plain={!set || undefined} style={vars}>
        {set && (
          <picture className="still">
            <source media="(max-aspect-ratio: 9/10)" srcSet={`/masa/${set.id}-t.webp`} />
            <img src={`/masa/${set.id}-w.webp`} alt="" width={1920} height={1080} fetchPriority="high" />
          </picture>
        )}
        <div className="set-text">
          <p className="state">{p.state[locale]}</p>
          <h1>{p.name[locale]}</h1>
          <p className="lead">{p.short[locale]}</p>
          {p.object && <p className="object">{p.object[locale]}</p>}
          <div className="actions">
            {p.links.map((l, n) => <a key={l.href} className={n ? "link" : "btn"} href={l.href}>{l.label[locale]}</a>)}
          </div>
        </div>
      </header>

      <div className="case">
        <aside>
          <dl>
            {p.facts.map((f) => (
              <div key={f.label.tr}><dt>{f.label[locale]}</dt><dd>{f.value[locale]}</dd></div>
            ))}
            <div><dt>{h.stack}</dt><dd>{p.stack.join(", ")}</dd></div>
            <div><dt>{h.updated}</dt><dd><time dateTime={p.updated}>{longDate(p.updated, locale)}</time></dd></div>
          </dl>
        </aside>
        <article>
          <h2>{h.why}</h2>
          <p>{p.why[locale]}</p>
          {p.media.map((m) => {
            const tall = m.height > m.width;
            const f = filmSrc(m, locale);
            return (
              <figure key={m.src} data-tall={tall || undefined}>
                {m.kind === "image" ? (
                  <img src={m.src} alt={m.alt[locale]} width={m.width} height={m.height} loading="lazy" />
                ) : (
                  <video key={f.src} src={f.src} poster={f.poster} width={m.width} height={m.height} controls playsInline preload="none" aria-label={m.alt[locale]}>
                    {f.captions && <track kind="captions" src={f.captions} srcLang={locale} label={locale === "tr" ? "Türkçe" : "English"} />}
                  </video>
                )}
                <figcaption>{m.note[locale]}</figcaption>
              </figure>
            );
          })}
          <h2>{h.how}</h2>
          {p.how[locale].map((x) => <p key={x}>{x}</p>)}
          <h2>{h.results}</h2>
          <ul>{p.results[locale].map((x) => <li key={x}>{x}</li>)}</ul>
          <h2>{h.limits}</h2>
          <p>{p.limits[locale]}</p>
          <h2>{h.mine}</h2>
          <p>{p.mine[locale]}</p>
          <h2>{h.ai}</h2>
          <p>{p.ai[locale]}</p>
        </article>
      </div>

      <nav className="next" aria-label={h.next} style={{ "--paint": nextSet.paint, "--ink": nextSet.ink } as React.CSSProperties}>
        <Link href={`/work/${next.slug}`}><span>{h.next}</span><b>{next.name[locale]}</b></Link>
        <Link className="link" href={`/#${set ? p.slug : ""}`}>{h.home}</Link>
      </nav>
    </main>
  );
}
