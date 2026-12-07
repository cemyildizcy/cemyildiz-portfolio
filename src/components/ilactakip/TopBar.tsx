"use client";

import React from "react";
import { Lock, Moon, Plus, Settings, Sun } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import type { SyncMode } from "@/lib/ilactakip/types";

interface TopBarProps {
  syncMode: SyncMode;
  authenticated: boolean;
  isSyncing: boolean;
  onAddClick: () => void;
  onSettingsClick: () => void;
  onLockClick: () => void;
}

export function TopBar({
  syncMode,
  authenticated,
  isSyncing,
  onAddClick,
  onSettingsClick,
  onLockClick,
}: TopBarProps) {
  const { theme, toggleTheme } = useApp();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
      <div className="mx-auto flex h-14 max-w-[920px] items-center justify-between gap-2 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex items-center gap-1.5 font-mono-tech text-xs tracking-tight">
            <span className="hidden text-[var(--ink-muted)] sm:inline">cemyildiz.net</span>
            <span className="hidden text-[var(--border-strong)] sm:inline">/</span>
            <span className="font-medium text-[var(--ink-primary)]">ilactakip</span>
          </div>

          <span
            data-testid="sync-status-badge"
            className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[11px] text-[var(--ink-muted)]"
            title={
              syncMode === "vps"
                ? "Cihazlar arası sunucu senkronizasyonu aktif"
                : "Sunucu bağlantısı yapılandırılmadı; veriler bu tarayıcıda saklanıyor"
            }
          >
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-[2px]"
              style={{
                backgroundColor:
                  syncMode === "vps"
                    ? "var(--status-live)"
                    : "var(--accent-primary)",
              }}
              aria-hidden="true"
            />
            <span>
              {isSyncing
                ? "Senkronize ediliyor"
                : syncMode === "vps"
                  ? "Senkronize"
                  : "Yerel Mod"}
            </span>
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {authenticated && (
            <button
              type="button"
              onClick={onAddClick}
              data-testid="add-medication-btn"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[2px] border border-[var(--accent-primary)] bg-[var(--accent-primary)] px-3 text-xs font-medium text-[var(--accent-ink)] transition-opacity hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ekle</span>
            </button>
          )}

          {authenticated && (
            <button
              type="button"
              onClick={onSettingsClick}
              aria-label="Ayarlar ve yedekleme"
              data-testid="settings-btn"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Açık temaya geç" : "Koyu temaya geç"}
            data-testid="ilactakip-theme-toggle"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {authenticated && (
            <button
              type="button"
              onClick={onLockClick}
              aria-label="Oturumu kilitle"
              data-testid="lock-btn"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[var(--border-hairline)] px-2.5 font-mono-tech text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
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
