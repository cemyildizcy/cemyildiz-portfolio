"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { SETS } from "@/components/masa/sets";
import type { Masa } from "@/components/masa/scene";
import { studies, tableProjects } from "@/data/projects";
import { CV, EMAIL } from "./Chrome";
import { FilmDialog } from "./Film";
import { longDate } from "./format";

export interface HomeEntry {
  href: string;
  title: string;
  date: string;
}

const COPY = {
  tr: {
    intro: "Eskişehir'de matematik ve bilgisayar bilimleri okuyorum. Yapay zekâ ajanlarına hafıza, rovera yazılım, telefona uygulama yapıyorum.",
    now: "Şu anki işim: ExoMind",
    more: "Projenin tamamı",
    film: "Filmi izle",
    tap: "Taşlara dokunabilirsin.",
    studies: "Daha küçük işler",
    writing: "Yazılar",
    allWriting: "Bütün yazılar",
    log: "Günlük",
    allLog: "Günlüğün tamamı",
    about: "Hakkımda",
    aboutText: [
      "Üniversiteye 2024'te Nevşehir'de matematikle başladım, bir yıl sonra Eskişehir Osmangazi Üniversitesi Matematik ve Bilgisayar Bilimleri bölümüne geçtim. 3. sınıftayım, 2028'de mezun olacağım.",
      "Yapay zekâ ajanları, makine öğrenmesi ve derin öğrenmede uzmanlaşmak istiyorum. Bu yüzden ders notu biriktirmek yerine çalışan bir şey yapıp nerede bozulduğuna bakıyorum.",
      "Kod yazarken yapay zekâ araçlarını yoğun kullanıyorum. Neyin yapılacağına, neyin doğru olduğuna ve neyin yayınlanacağına ben karar veriyorum. Her projenin sayfasında yapay zekânın ne yaptığı ve projenin neyi yapamadığı yazıyor.",
    ],
    teams: "Yer aldığım ekipler",
    teamList: [
      ["IEEE ESTÜ Earendil Rover Team", "Yazılım ekibi, Ekim 2026'dan beri"],
      ["ESTÜ Blockchain Topluluğu", "Yazılım ekibi, Aralık 2026'dan beri"],
    ],
    cv: "Özgeçmişi aç",
    mail: "E-posta gönder",
    photo: "Cem Yıldız",
  },
  en: {
    intro: "I study mathematics and computer science in Eskişehir, Türkiye. I build memory for AI agents, software for a rover and an app for your phone.",
    now: "My current work: ExoMind",
    more: "The full project",
    film: "Watch the film",
    tap: "You can tap the tiles.",
    studies: "Smaller work",
    writing: "Writing",
    allWriting: "All articles",
    log: "Log",
    allLog: "The full log",
    about: "About me",
    aboutText: [
      "I started university in 2024 with mathematics in Nevşehir and moved a year later to Mathematics and Computer Science at Eskişehir Osmangazi University. I'm in my third year and will graduate in 2028.",
      "I want to specialise in AI agents, machine learning and deep learning. So instead of collecting lecture notes, I build something that runs and look at where it breaks.",
      "I use AI tools heavily when I write code. I decide what gets built, what counts as correct and what gets published. Every project page says what AI did and what the project can't do.",
    ],
    teams: "Teams I'm on",
    teamList: [
      ["IEEE ESTÜ Earendil Rover Team", "Software team, since October 2026"],
      ["ESTÜ Blockchain Community", "Software team, since December 2026"],
    ],
    cv: "Open my CV",
    mail: "Send an email",
    photo: "Cem Yıldız",
  },
};

/** Drives the 3D table from the scroll position. Without WebGL, or with reduced motion, the stills stay. */
function useTable(root: React.RefObject<HTMLDivElement | null>, canvas: React.RefObject<HTMLCanvasElement | null>) {
  const [live, setLive] = useState(false);
  const masa = useRef<Masa | null>(null);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || conn?.saveData) return;
    let gone = false;
    const stop = new AbortController();
    const { signal } = stop;
    const sections = Array.from(el.querySelectorAll<HTMLElement>("[data-set]"));
    const tail = el.querySelector<HTMLElement>("[data-rest]")!;

    const read = () => {
      const vh = innerHeight;
      let t = 0;
      let hold = 0;
      sections.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        if (r.top <= 0) {
          t = i + 1 + (i < sections.length - 1 ? Math.min(1, Math.max(0, (vh - r.bottom) / vh)) : 0);
          if (i === 1) hold = Math.min(1, -r.top / Math.max(1, r.height - vh));
        } else if (i === 0) t = Math.min(1, Math.max(0, 1 - r.top / vh));
      });
      sections.forEach((s, i) => s.toggleAttribute("data-on", Math.abs(t - (i + 1)) < 0.3));
      masa.current?.set(t, hold);
      masa.current?.run(!document.hidden && tail.getBoundingClientRect().top > 0);
    };

    const start = async () => {
      try {
        const { createMasa } = await import("@/components/masa/scene");
        const m = await createMasa(cv);
        if (gone) return m.dispose();
        masa.current = m;
        setLive(true);
        read();
        addEventListener("scroll", read, { passive: true, signal });
        document.addEventListener("visibilitychange", read, { signal });
        addEventListener("pointermove", (e) => e.pointerType === "mouse" && m.pointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1), { passive: true, signal });
        let width = cv.clientWidth;
        let height = cv.clientHeight;
        const ro = new ResizeObserver(() => {
          if (cv.clientWidth === width && cv.clientHeight === height) return;
          width = cv.clientWidth;
          height = cv.clientHeight;
          m.resize();
          read();
        });
        ro.observe(cv);
        signal.addEventListener("abort", () => ro.disconnect());
        cv.addEventListener("webglcontextlost", () => {
          if (gone) return;
          masa.current = null;
          m.run(false);
          setLive(false);
        }, { signal });
      } catch (error) {
        console.warn("3D table unavailable, keeping the stills.", error);
      }
    };
    const idle = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 200));
    const go = () => idle(() => void (gone || start()));
    if (document.readyState === "complete") go();
    else addEventListener("load", go, { once: true, signal });
    return () => {
      gone = true;
      stop.abort();
      masa.current?.dispose();
      masa.current = null;
    };
  }, [root, canvas]);

  const poke = useCallback((e: React.MouseEvent) => void masa.current?.poke(e.clientX, e.clientY), []);
  return { live, poke };
}

function Still({ name, eager }: { name: string; eager?: boolean }) {
  return (
    <picture className="still">
      <source media="(max-aspect-ratio: 9/10)" srcSet={`/masa/${name}-t.webp`} />
      <img src={`/masa/${name}-w.webp`} alt="" width={1920} height={1080} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="async" />
    </picture>
  );
}

export function HomePage({ posts, updates }: { posts: HomeEntry[]; updates: HomeEntry[] }) {
  const { locale } = useApp();
  const c = COPY[locale];
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { live, poke } = useTable(root, canvas);
  const [film, setFilm] = useState(false);

  return (
    <main id="icerik" ref={root} className="home" data-live={live || undefined}>
      <canvas ref={canvas} className="stage" aria-hidden="true" />

      <section className="hero">
        <Still name="masa" eager />
        <h1 className="sr">Cem Yıldız</h1>
        <div className="hero-band">
          <p>{c.intro}</p>
          <a className="btn" href="#exomind">{c.now}</a>
        </div>
      </section>

      {tableProjects.map((p, i) => {
        const set = SETS[i];
        return (
          <section key={p.slug} id={p.slug} data-set={set.id} className="set" style={{ "--paint": set.paint, "--ink": set.ink } as React.CSSProperties} onClick={set.id === "lobi" ? poke : undefined}>
            <div className="set-pin">
              <Still name={set.id} />
              <div className="set-text">
                <p className="state">{p.state[locale]}</p>
                <h2>{p.name[locale]}</h2>
                <p className="lead">{p.short[locale]}</p>
                {p.object && (
                  <p className="object">
                    {p.object[locale]}
                    {set.id === "lobi" && live ? ` ${c.tap}` : ""}
                  </p>
                )}
                <div className="actions">
                  {p.slug === "exomind" && (
                    <button type="button" className="btn" onClick={() => setFilm(true)}>{c.film}</button>
                  )}
                  <Link className={p.slug === "exomind" ? "link" : "btn"} href={`/work/${p.slug}`}>{c.more}</Link>
                  {p.links.slice(0, 2).map((l) => (
                    <a key={l.href} className="link" href={l.href}>{l.label[locale]}</a>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })}

      <div className="rest" data-rest>
        <section className="row">
          <h2>{c.studies}</h2>
          <ul className="studies">
            {studies.map((s) => (
              <li key={s.slug}>
                <h3><Link href={`/work/${s.slug}`}>{s.name[locale]}</Link></h3>
                <p>{s.short[locale]}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="row about" id="hakkimda">
          <div>
            <h2>{c.about}</h2>
            <img src="/images/profile.jpg" alt={c.photo} width={400} height={400} loading="lazy" />
          </div>
          <div>
            {c.aboutText.map((x) => <p key={x}>{x}</p>)}
            <h3>{c.teams}</h3>
            <ul className="teams">
              {c.teamList.map(([name, role]) => <li key={name}><b>{name}</b> {role}</li>)}
            </ul>
            <div className="actions">
              <a className="btn" href={CV[locale]}>{c.cv}</a>
              <a className="link" href={`mailto:${EMAIL}`}>{c.mail}</a>
            </div>
          </div>
        </section>

        <div className="pair">
          {([[c.writing, posts, "/blog", c.allWriting], [c.log, updates, "/updates", c.allLog]] as const).map(([title, list, href, all]) => (
            <section key={href}>
              <h2>{title}</h2>
              <ul className="list" lang="tr">
                {list.map((e) => (
                  <li key={e.href}>
                    <Link href={e.href}>{e.title}</Link>
                    <time dateTime={e.date}>{longDate(e.date, locale)}</time>
                  </li>
                ))}
              </ul>
              <Link className="link" href={href}>{all}</Link>
            </section>
          ))}
        </div>
      </div>
      <FilmDialog media={tableProjects[0].media[0]} locale={locale} open={film} onClose={() => setFilm(false)} />
    </main>
  );
}
