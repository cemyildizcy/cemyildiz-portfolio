"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, Moon, Sun, X } from "lucide-react";
import { uiCopy } from "@/data/site-copy";
import { useApp } from "@/components/providers/AppProviders";

export function Navbar() {
  const { theme, toggleTheme, locale, toggleLocale, openPalette } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/#projects", label: uiCopy.header.nav.projects[locale] },
    { href: "/#lab", label: uiCopy.header.nav.lab[locale] },
    { href: "/updates", label: uiCopy.header.nav.updates[locale] },
    { href: "/blog", label: uiCopy.header.nav.blog[locale] },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95">
      <div className="mx-auto flex h-12 max-w-[1120px] items-center justify-between gap-2 px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center font-mono-tech text-sm font-semibold tracking-tight text-[var(--ink-primary)] no-underline hover:text-[var(--accent-primary)]"
          >
            cem.yildiz
          </Link>
          <span
            className="hidden items-center gap-1.5 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[11px] text-[var(--ink-muted)] lg:inline-flex"
            aria-label={uiCopy.header.status[locale]}
          >
            <span
              className="h-1.5 w-1.5 rounded-full bg-[var(--status-live)]"
              aria-hidden="true"
            />
            <span>{uiCopy.header.status[locale]}</span>
          </span>
        </div>

        <nav
          aria-label={locale === "tr" ? "Ana gezinme" : "Main navigation"}
          className="hidden items-center gap-1 md:flex"
        >
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[44px] items-center px-2.5 text-[13px] font-medium text-[var(--ink-muted)] no-underline transition-colors hover:text-[var(--ink-primary)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={locale === "tr" ? "Switch language to English" : "Dili Türkçeye çevir"}
            data-testid="lang-toggle"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 font-mono-tech text-[11px] font-semibold tracking-wider text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)]"
          >
            <span className={locale === "tr" ? "text-[var(--accent-primary)]" : "text-[var(--ink-muted)]"}>
              TR
            </span>
            <span className="mx-1 text-[var(--ink-muted)]">/</span>
            <span className={locale === "en" ? "text-[var(--accent-primary)]" : "text-[var(--ink-muted)]"}>
              EN
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark"
                ? locale === "tr"
                  ? "Açık temaya geç"
                  : "Switch to light theme"
                : locale === "tr"
                  ? "Koyu temaya geç"
                  : "Switch to dark theme"
            }
            data-testid="theme-toggle"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={openPalette}
            aria-label={uiCopy.header.cmdButton[locale]}
            data-testid="cmd-palette-trigger"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 font-mono-tech text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)]"
          >
            ⌘K
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={uiCopy.header.menuToggle[locale]}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 md:hidden">
          <nav
            aria-label={locale === "tr" ? "Mobil gezinme" : "Mobile navigation"}
            className="grid grid-cols-2 gap-1.5"
          >
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-h-[44px] items-center rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 text-sm font-medium text-[var(--ink-primary)] no-underline"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
