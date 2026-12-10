"use client";

import React from "react";
import { CalendarClock, Cloud, Lock, Moon, Sun } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import type { SyncMode } from "@/lib/erasmus/engine";

interface TopBarProps {
  syncMode: SyncMode;
  authenticated: boolean;
  vpsAvailable: boolean;
  vpsInitialized: boolean;
  isSyncing: boolean;
  daysUntilExam: number;
  streakDays: number;
  onSyncBadgeClick: () => void;
  onLockClick: () => void;
}

export function TopBar({
  syncMode,
  authenticated,
  vpsAvailable,
  vpsInitialized,
  isSyncing,
  daysUntilExam,
  streakDays,
  onSyncBadgeClick,
  onLockClick,
}: TopBarProps) {
  const { theme, toggleTheme } = useApp();

  const canConnectVps = vpsAvailable && !authenticated;
  const badgeLabel = isSyncing
    ? "Kaydediliyor"
    : syncMode === "vps"
      ? "Bulut Senkron"
      : canConnectVps
        ? vpsInitialized
          ? "Yerel · PIN Giriş"
          : "Yerel · PIN Kur"
        : "Yerel Mod";

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
      <div className="mx-auto flex h-14 max-w-[920px] items-center justify-between gap-1.5 px-3 sm:gap-2 sm:px-6">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1.5 font-mono-tech text-xs tracking-tight">
            <span className="hidden text-[var(--ink-muted)] sm:inline">cemyildiz.net</span>
            <span className="hidden text-[var(--border-strong)] sm:inline">/</span>
            <span className="font-medium text-[var(--ink-primary)]">erasmus</span>
          </div>

          <button
            type="button"
            onClick={onSyncBadgeClick}
            data-testid="erasmus-sync-badge"
            className="inline-flex min-h-[30px] items-center gap-1.5 rounded-[2px] border px-2 py-0.5 font-mono-tech text-[11px] transition-colors hover:border-[var(--erasmus-accent)] hover:text-[var(--ink-primary)]"
            style={{
              borderColor: canConnectVps
                ? "var(--erasmus-accent)"
                : "var(--border-hairline)",
              backgroundColor: canConnectVps
                ? "var(--erasmus-accent-soft)"
                : "var(--bg-surface)",
              color: canConnectVps ? "var(--ink-primary)" : "var(--ink-muted)",
            }}
            title={
              syncMode === "vps"
                ? "VPS bulut senkronizasyonu aktif"
                : canConnectVps
                  ? "4 haneli PIN ile bulut senkronizasyonunu açmak için tıkla"
                  : "Yerel tarayıcı modu aktif (yedekleme ayarları için tıkla)"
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
            {canConnectVps && (
              <Cloud className="h-3 w-3 shrink-0 text-[var(--erasmus-accent)]" aria-hidden="true" />
            )}
            <span className="truncate">{badgeLabel}</span>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <div
            data-testid="exam-countdown-pill"
            className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-1 font-mono-tech text-[11px] text-[var(--ink-primary)] sm:gap-1.5 sm:px-2"
            title="ESOGÜ Erasmus+ Yabancı Dil Sınavı: 19 Ocak 2027 Salı 09:30"
          >
            <CalendarClock
              className="h-3.5 w-3.5 shrink-0 text-[var(--erasmus-accent)]"
              aria-hidden="true"
            />
            <span className="tabular-nums">
              <span className="hidden sm:inline">19 Oca · </span>
              <strong>{daysUntilExam}g</strong>
            </span>
            {streakDays > 0 && (
              <span
                data-testid="topbar-streak-badge"
                className="inline-flex items-center border-l border-[var(--border-hairline)] pl-1 text-[var(--status-live)] tabular-nums sm:pl-1.5"
                title={`${streakDays} günlük çalışma serisi`}
              >
                {streakDays}g<span className="hidden sm:inline">&nbsp;seri</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Açık temaya geç" : "Koyu temaya geç"}
            data-testid="erasmus-theme-toggle"
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] sm:min-h-[40px] sm:min-w-[40px]"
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
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 font-mono-tech text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] sm:min-h-[40px] sm:px-2.5"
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
