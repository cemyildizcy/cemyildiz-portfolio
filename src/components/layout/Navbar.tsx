"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Moon, Search, Sun, X } from "lucide-react";
import { uiCopy } from "@/data/site-copy";
import { useApp } from "@/components/providers/AppProviders";

export function Navbar() {
  const { theme, toggleTheme, locale, toggleLocale, openPalette } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const navLinks = [
    { href: "/#projects", label: uiCopy.header.nav.projects[locale], external: false },
    { href: "/os", label: "CemYildizOS", external: false },
    { href: "/rover", label: "Rover", external: true },
    { href: "/#lab", label: uiCopy.header.nav.lab[locale], external: false },
    { href: "/updates", label: uiCopy.header.nav.updates[locale], external: false },
    { href: "/blog", label: uiCopy.header.nav.blog[locale], external: false },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between gap-2 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="font-display inline-flex min-h-[44px] items-center text-[15px] font-semibold tracking-tight text-[var(--ink-primary)] no-underline transition-colors hover:text-[var(--accent-primary)]"
          >
            Cem Yıldız
          </Link>
          <span
            className="hidden items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-muted)] lg:inline-flex"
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
          className="hidden items-center gap-0.5 md:flex"
        >
          {navLinks.map((item) =>
            item.external ? (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[44px] items-center rounded-lg px-2.5 text-[13.5px] font-medium text-[var(--ink-muted)] no-underline transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[44px] items-center rounded-lg px-2.5 text-[13.5px] font-medium text-[var(--ink-muted)] no-underline transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={locale === "tr" ? "Switch language to English" : "Dili Türkçeye çevir"}
            data-testid="lang-toggle"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 font-mono-tech text-xs font-semibold tracking-wide text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)]"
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
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)]"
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
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 font-mono-tech text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)]"
          >
            <Search className="h-3.5 w-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
            <span className="hidden sm:inline">⌘K</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={uiCopy.header.menuToggle[locale]}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] md:hidden"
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
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 md:hidden">
          <nav
            aria-label={locale === "tr" ? "Mobil gezinme" : "Mobile navigation"}
            className="grid grid-cols-2 gap-2"
          >
            {navLinks.map((item) =>
              item.external ? (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 text-sm font-medium text-[var(--ink-primary)] no-underline"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 text-sm font-medium text-[var(--ink-primary)] no-underline"
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
