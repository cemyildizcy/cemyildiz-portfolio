"use client";

import React from "react";
import { CalendarClock, Lock, Moon, Sun } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import type { SyncMode } from "@/lib/erasmus/engine";

interface TopBarProps {
  syncMode: SyncMode;
  authenticated: boolean;
  isSyncing: boolean;
  daysUntilExam: number;
  streakDays: number;
  onLockClick: () => void;
}

export function TopBar({
  syncMode,
  authenticated,
  isSyncing,
  daysUntilExam,
  streakDays,
  onLockClick,
}: TopBarProps) {
  const { theme, toggleTheme } = useApp();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
      <div className="mx-auto flex h-14 max-w-[920px] items-center justify-between gap-2 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex items-center gap-1.5 font-mono-tech text-xs tracking-tight">
            <span className="hidden text-[var(--ink-muted)] sm:inline">cemyildiz.net</span>
            <span className="hidden text-[var(--border-strong)] sm:inline">/</span>
            <span className="font-medium text-[var(--ink-primary)]">erasmus</span>
          </div>

          <span
            data-testid="erasmus-sync-badge"
            className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[11px] text-[var(--ink-muted)]"
            title={
              syncMode === "vps"
                ? "VPS SQLite senkronizasyonu aktif"
                : "Yerel tarayıcı modu aktif (VPS bağlandığında otomatik senkronize olur)"
            }
          >
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-[1px]"
              style={{
                backgroundColor:
                  syncMode === "vps"
                    ? "var(--status-live)"
                    : "var(--erasmus-accent)",
              }}
              aria-hidden="true"
            />
            <span>
              {isSyncing
                ? "Kaydediliyor"
                : syncMode === "vps"
                  ? "VPS Senkron"
                  : "Yerel Mod"}
            </span>
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <div
            data-testid="exam-countdown-pill"
            className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 font-mono-tech text-[11px] text-[var(--ink-primary)]"
            title="ESOGÜ Erasmus+ Yabancı Dil Sınavı: 19 Ocak 2027 Salı 09:30"
          >
            <CalendarClock
              className="h-3.5 w-3.5 text-[var(--erasmus-accent)]"
              aria-hidden="true"
            />
            <span className="tabular-nums">
              19 Oca · <strong>{daysUntilExam}g</strong>
            </span>
            {streakDays > 0 && (
              <span className="hidden border-l border-[var(--border-hairline)] pl-1.5 text-[var(--status-live)] sm:inline">
                {streakDays}g seri
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Açık temaya geç" : "Koyu temaya geç"}
            data-testid="erasmus-theme-toggle"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {syncMode === "vps" && authenticated && (
            <button
              type="button"
              onClick={onLockClick}
              aria-label="Oturumu kilitle"
              data-testid="erasmus-lock-btn"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 font-mono-tech text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Kilitle</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
