"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { uiCopy } from "@/data/site-copy";
import { useApp } from "@/components/providers/AppProviders";

export function Footer() {
  const { locale, openCv } = useApp();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText("cemyildizcy@hotmail.com").catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-[var(--ink-primary)]">
            {uiCopy.footer.location[locale]}
          </p>
          <p className="font-mono-tech text-xs text-[var(--ink-muted)]">
            {uiCopy.footer.updated[locale]}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[var(--status-live)]" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            )}
            <span>
              {copied ? uiCopy.footer.copied[locale] : "cemyildizcy@hotmail.com"}
            </span>
          </button>

          <a
            href="https://github.com/cemyildizcy"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--ink-muted)] no-underline transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
          >
            GitHub
          </a>

          <a
            href="https://www.linkedin.com/in/cemyildizcy/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--ink-muted)] no-underline transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
          >
            LinkedIn
          </a>

          <button
            type="button"
            onClick={openCv}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
          >
            {uiCopy.footer.cv[locale]}
          </button>

          <Link
            href="/os"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--ink-muted)] no-underline transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
          >
            CemYildizOS
          </Link>

          <Link
            href="/ai-inceleme-masasi"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--ink-muted)] no-underline transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
          >
            {uiCopy.footer.reviewDesk[locale]}
          </Link>

          <a
            href="/llms.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-hairline)] px-3 font-mono-tech text-xs text-[var(--ink-muted)] no-underline transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
          >
            /llms.txt
          </a>
        </div>
      </div>
    </footer>
  );
}
