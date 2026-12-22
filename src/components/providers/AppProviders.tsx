"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";
import type { Locale } from "@/data/projects";

export type ThemeMode = "dark" | "light";

interface AppContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const THEME_KEY = "cemyildiz-theme";
const LANG_KEY = "cemyildiz-lang";
const PREFS_EVENT = "cemyildiz-prefs-change";

function subscribePrefs(callback: () => void) {
  window.addEventListener(PREFS_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(PREFS_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getThemeSnapshot(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") return stored;
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "light" || attr === "dark") return attr;
  } catch {
    // Ignore storage access restrictions
  }
  return "dark";
}

function getLocaleSnapshot(): Locale {
  try {
    const stored = window.localStorage.getItem(LANG_KEY);
    if (stored === "tr" || stored === "en") return stored;
    const attr = document.documentElement.getAttribute("lang");
    if (attr === "tr" || attr === "en") return attr;
  } catch {
    // Ignore storage access restrictions
  }
  return "tr";
}

function getServerTheme(): ThemeMode {
  return "dark";
}

function getServerLocale(): Locale {
  return "tr";
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribePrefs, getThemeSnapshot, getServerTheme);
  const locale = useSyncExternalStore(subscribePrefs, getLocaleSnapshot, getServerLocale);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("lang", locale);
  }, [locale]);

  const setTheme = useCallback((next: ThemeMode) => {
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore
    }
    window.dispatchEvent(new Event(PREFS_EVENT));
  }, []);

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = getThemeSnapshot() === "dark" ? "light" : "dark";
    setTheme(next);
  }, [setTheme]);

  const setLocale = useCallback((next: Locale) => {
    document.documentElement.setAttribute("lang", next);
    try {
      window.localStorage.setItem(LANG_KEY, next);
    } catch {
      // Ignore
    }
    window.dispatchEvent(new Event(PREFS_EVENT));
  }, []);

  const toggleLocale = useCallback(() => {
    const next: Locale = getLocaleSnapshot() === "tr" ? "en" : "tr";
    setLocale(next);
  }, [setLocale]);

  return (
    <AppContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        locale,
        setLocale,
        toggleLocale,
      }}
    >
      {children}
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
