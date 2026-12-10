"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CalendarClock,
  ChevronDown,
  Cloud,
  HelpCircle,
  LogOut,
  Moon,
  Sun,
  User,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import type { SyncMode } from "@/lib/erasmus/engine";
import type { AuthType, AuthUser } from "@/lib/erasmus/sync-client";

interface TopBarProps {
  syncMode: SyncMode;
  authenticated: boolean;
  authType: AuthType;
  user: AuthUser | null;
  vpsAvailable: boolean;
  isSyncing: boolean;
  daysUntilExam: number;
  streakDays: number;
  onSyncBadgeClick: () => void;
  onLogoutClick: () => void;
  onOpenGuide: () => void;
}

export function TopBar({
  syncMode,
  authenticated,
  authType,
  user,
  vpsAvailable,
  isSyncing,
  daysUntilExam,
  streakDays,
  onSyncBadgeClick,
  onLogoutClick,
  onOpenGuide,
}: TopBarProps) {
  const { theme, toggleTheme } = useApp();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [accountMenuOpen]);

  const isCloudAuthed = syncMode === "vps" && authenticated;
  const canConnectVps = vpsAvailable && !authenticated;

  const accountDisplayName =
    user?.displayName ||
    (authType === "pin" ? "PIN Hesabı" : user?.username || "Hesap");

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
      <div className="mx-auto flex h-14 max-w-[920px] items-center justify-between gap-1.5 px-3 sm:gap-2 sm:px-6">
        {/* Left: Brand + Account / Sync Control */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1.5 font-mono-tech text-xs tracking-tight">
            <span className="font-medium text-[var(--ink-primary)]">erasmus</span>
            <span className="hidden text-[var(--ink-muted)] md:inline">
              .cemyildiz.net
            </span>
          </div>

          {isCloudAuthed ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((v) => !v)}
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
                data-testid="erasmus-account-badge"
                className="inline-flex min-h-[32px] max-w-[140px] items-center gap-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 font-mono-tech text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] sm:max-w-[190px]"
                title={
                  isSyncing
                    ? "Bulut senkronizasyonu kaydediliyor..."
                    : `${accountDisplayName} · Bulut senkron aktif`
                }
              >
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-[1px]"
                  style={{
                    backgroundColor: isSyncing
                      ? "var(--erasmus-accent)"
                      : "var(--status-live)",
                  }}
                  aria-hidden="true"
                />
                <User
                  className="hidden h-3 w-3 shrink-0 text-[var(--ink-muted)] sm:inline"
                  aria-hidden="true"
                />
                <span className="truncate">
                  {isSyncing ? "Kaydediliyor" : accountDisplayName}
                </span>
                <ChevronDown
                  className="h-3 w-3 shrink-0 text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  data-testid="erasmus-account-menu"
                  className="absolute left-0 mt-1.5 w-60 rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3"
                >
                  <div className="border-b border-[var(--border-hairline)] pb-2.5">
                    <div className="truncate text-xs font-medium text-[var(--ink-primary)]">
                      {accountDisplayName}
                    </div>
                    {user?.username && authType === "user" && (
                      <div className="mt-0.5 truncate font-mono-tech text-[11px] text-[var(--ink-muted)]">
                        @{user.username}
                      </div>
                    )}
                    <div className="mt-1.5 flex items-center gap-1.5 font-mono-tech text-[10px] text-[var(--status-live)]">
                      <span
                        className="h-1.5 w-1.5 rounded-[1px] bg-[var(--status-live)]"
                        aria-hidden="true"
                      />
                      <span>
                        {isSyncing ? "Senkronize ediliyor..." : "Bulut senkron aktif"}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    data-testid="erasmus-logout-btn"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onLogoutClick();
                    }}
                    className="mt-2.5 flex w-full items-center gap-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 font-mono-tech text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--erasmus-danger)] hover:text-[var(--ink-primary)]"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hesap Değiştir / Çıkış</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onSyncBadgeClick}
              data-testid="erasmus-sync-badge"
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-[2px] border px-2 py-0.5 font-mono-tech text-[11px] transition-colors hover:border-[var(--erasmus-accent)] hover:text-[var(--ink-primary)]"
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
                canConnectVps
                  ? "Hesap oluştur veya giriş yap — cihazlar arası bulut senkronu aç"
                  : "Yerel tarayıcı modu aktif (yedekleme ayarları için tıkla)"
              }
            >
              {canConnectVps ? (
                <Cloud
                  className="h-3 w-3 shrink-0 text-[var(--erasmus-accent)]"
                  aria-hidden="true"
                />
              ) : (
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[var(--erasmus-accent)]"
                  aria-hidden="true"
                />
              )}
              <span className="truncate">
                {canConnectVps ? "Giriş Yap" : "Yerel Mod"}
              </span>
            </button>
          )}
        </div>

        {/* Right: Countdown + Guide + Theme */}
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
            onClick={onOpenGuide}
            aria-label="Kullanım rehberini aç"
            data-testid="erasmus-guide-btn"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 font-mono-tech text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--erasmus-accent)] hover:text-[var(--ink-primary)] sm:min-h-[40px] sm:px-2.5"
            title="4 adımlık kullanım rehberi"
          >
            <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Rehber</span>
          </button>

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
        </div>
      </div>
    </header>
  );
}
