"use client";

import { useEffect, useRef } from "react";
import type { Locale, ProjectMedia } from "@/data/projects";

export const filmSrc = (m: ProjectMedia, locale: Locale) => ({
  src: m.src.replace("{lang}", locale),
  poster: m.poster?.replace("{lang}", locale),
  captions: m.captions?.[locale],
});

export function FilmDialog({ media, locale, open, onClose }: { media: ProjectMedia; locale: Locale; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const f = filmSrc(media, locale);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="film" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-label={media.alt[locale]}>
      {open && (
        <>
          <video key={f.src} src={f.src} poster={f.poster} controls autoPlay playsInline>
            {f.captions && <track kind="captions" src={f.captions} srcLang={locale} label={locale === "tr" ? "Türkçe" : "English"} />}
          </video>
          <button type="button" className="film-close" onClick={onClose}>{locale === "tr" ? "Kapat" : "Close"}</button>
        </>
      )}
    </dialog>
  );
}
