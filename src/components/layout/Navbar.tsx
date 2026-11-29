"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Moon, Sun, X } from "lucide-react";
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
    { href: "/#lab", label: uiCopy.header.nav.lab[locale], external: false },
    { href: "/os", label: "OS", external: false },
    { href: "/rover", label: "Rover", external: true },
    { href: "/updates", label: uiCopy.header.nav.updates[locale], external: false },
    { href: "/blog", label: uiCopy.header.nav.blog[locale], external: false },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
      <div className="mx-auto flex h-13 max-w-[1040px] items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center text-[15px] font-medium tracking-[-0.02em] text-[var(--ink-primary)] no-underline transition-colors hover:text-[var(--accent-primary)]"
        >
          Cem Yıldız
        </Link>

        <nav
          aria-label={locale === "tr" ? "Ana gezinme" : "Main navigation"}
          className="hidden items-center gap-1 md:flex"
        >
          {navLinks.map((item) =>
            item.external ? (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[44px] items-center px-2.5 text-[13.5px] text-[var(--ink-muted)] no-underline transition-colors hover:text-[var(--ink-primary)]"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[44px] items-center px-2.5 text-[13.5px] text-[var(--ink-muted)] no-underline transition-colors hover:text-[var(--ink-primary)]"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={locale === "tr" ? "Switch language to English" : "Dili Türkçeye çevir"}
            data-testid="lang-toggle"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 font-mono-tech text-xs text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
          >
            <span className={locale === "tr" ? "font-medium text-[var(--ink-primary)]" : ""}>
              TR
            </span>
            <span className="mx-0.5 opacity-40">/</span>
            <span className={locale === "en" ? "font-medium text-[var(--ink-primary)]" : ""}>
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
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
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
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 font-mono-tech text-xs text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
          >
            ⌘K
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={uiCopy.header.menuToggle[locale]}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-[var(--ink-primary)] md:hidden"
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
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 md:hidden">
          <nav
            aria-label={locale === "tr" ? "Mobil gezinme" : "Mobile navigation"}
            className="flex flex-col divide-y divide-[var(--border-hairline)]"
          >
            {navLinks.map((item) =>
              item.external ? (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] items-center text-sm text-[var(--ink-primary)] no-underline"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] items-center text-sm text-[var(--ink-primary)] no-underline"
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
