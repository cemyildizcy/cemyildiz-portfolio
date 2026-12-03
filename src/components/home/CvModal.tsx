"use client";

import React, { useEffect, useRef } from "react";
import { ArrowUpRight, Download, FileText, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { trapFocusOnTab } from "@/lib/utils";

export function CvModal() {
  const { cvOpen, closeCv, locale } = useApp();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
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
          return;
        }
        if (event.key === "Tab") {
          trapFocusOnTab(dialogRef.current, event);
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      data-testid="cv-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeCv();
      }}
    >
      <div
        ref={dialogRef}
        className="flex h-[88vh] max-h-[900px] w-full max-w-[920px] flex-col overflow-hidden rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
            <h2 id="cv-modal-title" className="truncate text-sm font-medium text-[var(--ink-primary)]">
              {locale === "tr" ? "Cem Yıldız — Özgeçmiş (CV)" : "Cem Yıldız — Curriculum Vitae"}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/documents/Cem_Yildiz_CV.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--border-strong)]"
            >
              <span>{locale === "tr" ? "Yeni sekme" : "New tab"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <a
              href="/documents/Cem_Yildiz_CV.pdf"
              download
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] bg-[var(--accent-primary)] px-3.5 text-xs font-medium text-[var(--accent-ink)] no-underline transition-opacity hover:opacity-90"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === "tr" ? "PDF İndir" : "Download PDF"}</span>
            </a>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeCv}
              aria-label={locale === "tr" ? "CV önizlemeyi kapat" : "Close CV preview"}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Desktop / tablet inline PDF preview (navpanes=0 avoids left dark gutter) */}
        <div className="hidden flex-1 overflow-hidden bg-[var(--bg-canvas)] sm:block">
          <iframe
            src="/documents/Cem_Yildiz_CV.pdf#navpanes=0&view=FitH"
            title={locale === "tr" ? "Cem Yıldız CV PDF Önizleme" : "Cem Yıldız CV PDF Preview"}
            className="block h-full w-full border-0 bg-transparent"
          />
        </div>

        {/* Mobile fallback for browsers that do not render PDFs inside an iframe */}
        <div className="flex flex-1 flex-col items-center justify-center gap-5 bg-[var(--bg-surface)] p-6 text-center sm:hidden">
          <div className="space-y-2">
            <p className="font-mono-tech text-xs uppercase tracking-wider text-[var(--accent-primary)]">
              Cem_Yildiz_CV.pdf
            </p>
            <p className="max-w-[34ch] text-sm leading-relaxed text-[var(--ink-muted)]">
              {locale === "tr"
                ? "Mobil tarayıcılar gömülü PDF önizlemeyi her zaman desteklemez. CV'yi doğrudan yeni sekmede açabilir veya cihazına indirebilirsin."
                : "Mobile browsers often block inline PDF frames. Open the CV directly in a new tab or download it."}
            </p>
          </div>

          <div className="flex w-full max-w-xs flex-col gap-2.5">
            <a
              href="/documents/Cem_Yildiz_CV.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[2px] bg-[var(--accent-primary)] px-4 text-sm font-medium text-[var(--accent-ink)] no-underline transition-opacity hover:opacity-90"
            >
              <span>{locale === "tr" ? "PDF'i Yeni Sekmede Aç" : "Open PDF in New Tab"}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="/documents/Cem_Yildiz_CV.pdf"
              download
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 text-sm font-medium text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent-primary)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{locale === "tr" ? "PDF İndir" : "Download PDF"}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
