"use client";

import React, { useEffect, useRef } from "react";
import { ArrowUpRight, Download, FileText, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

export function CvModal() {
  const { cvOpen, closeCv, locale } = useApp();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (cvOpen) {
      openerRef.current = document.activeElement as HTMLElement | null;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => closeBtnRef.current?.focus());

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          closeCv();
        }
      };
      window.addEventListener("keydown", onKeyDown);

      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener("keydown", onKeyDown);
      };
    }

    if (openerRef.current) {
      openerRef.current.focus();
      openerRef.current = null;
    }
  }, [cvOpen, closeCv]);

  if (!cvOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      data-testid="cv-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeCv();
      }}
    >
      <div className="flex h-[88vh] w-full max-w-[920px] flex-col overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 id="cv-modal-title" className="font-display truncate text-base text-[var(--ink-primary)]">
              {locale === "tr" ? "Cem Yıldız — Özgeçmiş (CV)" : "Cem Yıldız — Curriculum Vitae"}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/documents/Cem_Yildiz_CV.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 text-xs font-medium text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent-primary)]"
            >
              <span>{locale === "tr" ? "Yeni sekme" : "New tab"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <a
              href="/documents/Cem_Yildiz_CV.pdf"
              download
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-semibold text-[var(--accent-ink)] no-underline transition-opacity hover:opacity-90"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === "tr" ? "PDF İndir" : "Download PDF"}</span>
            </a>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeCv}
              aria-label={locale === "tr" ? "CV önizlemeyi kapat" : "Close CV preview"}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-[var(--bg-surface)]">
          <iframe
            src="/documents/Cem_Yildiz_CV.pdf#view=FitH"
            title={locale === "tr" ? "Cem Yıldız CV PDF Önizleme" : "Cem Yıldız CV PDF Preview"}
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
