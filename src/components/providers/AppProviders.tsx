"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Locale } from "@/data/projects";
import { CommandPalette } from "@/components/command/CommandPalette";

export type ThemeMode = "dark" | "light";

interface AppContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  paletteOpen: boolean;
  openPalette: () => void;
  closePalette: () => void;
  togglePalette: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const THEME_KEY = "cemyildiz-theme";
const LANG_KEY = "cemyildiz-lang";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("dark");
  const [locale, setLocaleState] = useState<Locale>("tr");
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    try {
      const storedTheme = window.localStorage.getItem(THEME_KEY);
      if (storedTheme === "light" || storedTheme === "dark") {
        setThemeState(storedTheme);
        document.documentElement.setAttribute("data-theme", storedTheme);
      } else {
        const attrTheme = document.documentElement.getAttribute("data-theme");
        if (attrTheme === "light" || attrTheme === "dark") {
          setThemeState(attrTheme);
        } else {
          document.documentElement.setAttribute("data-theme", "dark");
        }
      }

      const storedLang = window.localStorage.getItem(LANG_KEY);
      if (storedLang === "tr" || storedLang === "en") {
        setLocaleState(storedLang);
        document.documentElement.setAttribute("lang", storedLang);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        window.localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.setAttribute("lang", next);
    try {
      window.localStorage.setItem(LANG_KEY, next);
    } catch {
      // Ignore
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => {
      const next: Locale = prev === "tr" ? "en" : "tr";
      document.documentElement.setAttribute("lang", next);
      try {
        window.localStorage.setItem(LANG_KEY, next);
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const togglePalette = useCallback(() => setPaletteOpen((prev) => !prev), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        locale,
        setLocale,
        toggleLocale,
        paletteOpen,
        openPalette,
        closePalette,
        togglePalette,
      }}
    >
      {children}
      <CommandPalette />
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProviders");
  }
  return ctx;
}
