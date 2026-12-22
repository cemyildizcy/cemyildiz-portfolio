"use client";

import Link from "next/link";
import { useApp } from "@/components/providers/AppProviders";

export const EMAIL = "cemyildizcy@hotmail.com";
export const CV = { tr: "/documents/Cem_Yildiz_CV_TR.pdf", en: "/documents/Cem_Yildiz_CV.pdf" };

export function Header() {
  const { locale, setLocale } = useApp();
  const tr = locale === "tr";
  return (
    <header className="top">
      <a className="skip" href="#icerik">{tr ? "İçeriğe geç" : "Skip to content"}</a>
      <Link href="/" className="top-name">Cem Yıldız</Link>
      <nav aria-label={tr ? "Ana menü" : "Main menu"}>
        <Link href="/#exomind">{tr ? "Projeler" : "Projects"}</Link>
        <Link href="/blog">{tr ? "Yazılar" : "Writing"}</Link>
        <Link href="/updates">{tr ? "Günlük" : "Log"}</Link>
        <Link href="/#hakkimda">{tr ? "Hakkımda" : "About"}</Link>
      </nav>
      <div className="lang" role="group" aria-label={tr ? "Dil" : "Language"}>
        {(["tr", "en"] as const).map((l) => (
          <button key={l} type="button" aria-pressed={locale === l} onClick={() => setLocale(l)} aria-label={l === "tr" ? "Türkçe" : "English"}>
            {l.toUpperCase()}
          </button>
        ))}
      </div>
    </header>
  );
}

export function Footer() {
  const { locale } = useApp();
  const tr = locale === "tr";
  return (
    <footer className="end" id="iletisim">
      <h2>{tr ? "Bana yaz" : "Write to me"}</h2>
      <a className="end-mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
      <p>
        {tr
          ? "Yapay zekâ, ajan sistemleri veya makine öğrenmesi üzerine staj, ortak proje ya da bir soru için."
          : "For internships, joint projects or questions about AI, agent systems and machine learning."}
      </p>
      <nav aria-label={tr ? "Bağlantılar" : "Links"}>
        <a href="https://github.com/cemyildizcy">GitHub</a>
        <a href="https://www.linkedin.com/in/cemyildizcy/">LinkedIn</a>
        <a href="https://x.com/overfitcem">X</a>
        <a href={CV[locale]}>{tr ? "Özgeçmiş (PDF)" : "CV (PDF)"}</a>
      </nav>
    </footer>
  );
}
