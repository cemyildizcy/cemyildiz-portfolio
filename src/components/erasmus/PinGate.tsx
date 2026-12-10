"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  ShieldCheck,
  UserPlus,
} from "lucide-react";

type AuthTab = "login" | "register";

export interface PinGateProps {
  initialized: boolean;
  initialLockedUntil: number | null;
  hasLocalProgress?: boolean;
  onLoginAccount: (params: { username: string; password: string }) => Promise<void>;
  onRegisterAccount: (params: {
    username: string;
    displayName: string;
    password: string;
    transferLocal: boolean;
  }) => Promise<void>;
  onLegacyPinLogin?: (pin: string) => Promise<void>;
  onContinueLocal: () => void;
}

const USERNAME_RE = /^[a-z0-9._-]{3,24}$/;

function formatCountdown(remainingSec: number): string {
  const m = Math.floor(remainingSec / 60);
  const s = remainingSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function PinGate({
  initialized,
  initialLockedUntil,
  hasLocalProgress = false,
  onLoginAccount,
  onRegisterAccount,
  onLegacyPinLogin,
  onContinueLocal,
}: PinGateProps) {
  const [tab, setTab] = useState<AuthTab>("login");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [transferLocalOverride, setTransferLocalOverride] = useState<boolean | null>(
    null,
  );
  const transferLocal = transferLocalOverride ?? hasLocalProgress;

  // Optional legacy 4-digit PIN drawer for backward compatibility
  const [showLegacyPin, setShowLegacyPin] = useState(false);
  const [legacyPin, setLegacyPin] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lockedUntil, setLockedUntil] = useState<number | null>(initialLockedUntil);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const remainingSec =
    lockedUntil && lockedUntil > nowMs
      ? Math.ceil((lockedUntil - nowMs) / 1000)
      : 0;
  const isLocked = remainingSec > 0;

  useEffect(() => {
    if (!lockedUntil) return;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (current >= lockedUntil) {
        setLockedUntil(null);
        setError(null);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockedUntil]);

  const switchTab = (next: AuthTab) => {
    setTab(next);
    setError(null);
    setShowLegacyPin(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || isLocked) return;

    const cleanUsername = username.trim().toLowerCase();

    if (tab === "register") {
      if (!USERNAME_RE.test(cleanUsername)) {
        setError(
          "Kullanıcı adı 3–24 karakter olmalı; yalnızca küçük harf, rakam ve . _ - içerebilir.",
        );
        return;
      }
      if (password.length < 6) {
        setError("Şifre en az 6 karakter olmalıdır.");
        return;
      }
      setSubmitting(true);
      setError(null);
      try {
        await onRegisterAccount({
          username: cleanUsername,
          displayName: displayName.trim() || cleanUsername,
          password,
          transferLocal: hasLocalProgress && transferLocal,
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Hesap oluşturulamadı. Bilgileri kontrol edip tekrar deneyin.",
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Login tab
    if (!cleanUsername || !password) {
      setError("Kullanıcı adı ve şifre gerekli.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onLoginAccount({ username: cleanUsername, password });
    } catch (err) {
      const maybeErr = err as {
        status?: number;
        retryAfterSec?: number;
        lockedUntil?: number;
        message?: string;
      };
      if (maybeErr.status === 429) {
        const until =
          typeof maybeErr.lockedUntil === "number"
            ? maybeErr.lockedUntil
            : Date.now() + Number(maybeErr.retryAfterSec ?? 900) * 1000;
        setLockedUntil(until);
        setNowMs(Date.now());
        setError("Çok fazla hatalı deneme. 15 dakika kilitlendi.");
      } else {
        setError(maybeErr.message || "Kullanıcı adı veya şifre hatalı.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleLegacySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onLegacyPinLogin || submitting || isLocked) return;
    if (!/^\d{4}$/.test(legacyPin)) {
      setError("Eski PIN 4 haneli rakam olmalıdır.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onLegacyPinLogin(legacyPin);
    } catch (err) {
      setLegacyPin("");
      const maybeErr = err as {
        status?: number;
        retryAfterSec?: number;
        lockedUntil?: number;
        message?: string;
      };
      if (maybeErr.status === 429) {
        const until =
          typeof maybeErr.lockedUntil === "number"
            ? maybeErr.lockedUntil
            : Date.now() + Number(maybeErr.retryAfterSec ?? 900) * 1000;
        setLockedUntil(until);
        setNowMs(Date.now());
        setError("Çok fazla hatalı deneme. 15 dakika kilitlendi.");
      } else {
        setError(maybeErr.message || "Hatalı PIN. Tekrar deneyin.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100svh-3.5rem)] max-w-[440px] flex-col justify-center px-4 py-8">
      <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
        {/* Header */}
        <div className="mb-5 border-b border-[var(--border-hairline)] pb-4">
          <div className="mb-2 flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            <ShieldCheck
              className="h-3.5 w-3.5 text-[var(--erasmus-accent)]"
              aria-hidden="true"
            />
            <span>Erasmus42 · Bulut Hesabı</span>
          </div>
          <h1 className="font-display text-xl font-medium text-[var(--ink-primary)]">
            {tab === "login" ? "Hesabına Giriş Yap" : "Yeni Hesap Oluştur"}
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
            {tab === "login"
              ? "Telefon ve bilgisayar arasında kendi ilerlemeni eşit tut. Her kullanıcının kaydı ayrıdır."
              : "Saniyeler içinde kendi hesabını aç. İlerlemen, yanlış otopsin ve denemelerin yalnız sana özel saklanır."}
          </p>
        </div>

        {/* Mode Tabs */}
        <div
          role="tablist"
          aria-label="Hesap işlemi seçimi"
          className="mb-5 grid grid-cols-2 gap-1 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "login"}
            data-testid="auth-tab-login"
            onClick={() => switchTab("login")}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[2px] font-mono-tech text-xs font-medium transition-colors"
            style={{
              backgroundColor:
                tab === "login" ? "var(--erasmus-accent)" : "transparent",
              color: tab === "login" ? "#ffffff" : "var(--ink-muted)",
            }}
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Giriş Yap</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "register"}
            data-testid="auth-tab-register"
            onClick={() => switchTab("register")}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[2px] font-mono-tech text-xs font-medium transition-colors"
            style={{
              backgroundColor:
                tab === "register" ? "var(--erasmus-accent)" : "transparent",
              color: tab === "register" ? "#ffffff" : "var(--ink-muted)",
            }}
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Hesap Oluştur</span>
          </button>
        </div>

        {/* Error / Lockout Alert */}
        {(isLocked || error) && (
          <div
            role="alert"
            data-testid="auth-error-banner"
            className="mb-4 rounded-[2px] border-l-2 border-[var(--erasmus-danger)] bg-[var(--erasmus-danger-soft)] px-3 py-2.5 text-xs text-[var(--ink-primary)]"
          >
            {isLocked ? (
              <>
                <span>Geçici kilit. Kalan süre: </span>
                <span className="font-mono-tech font-medium tabular-nums">
                  {formatCountdown(remainingSec)}
                </span>
              </>
            ) : (
              error
            )}
          </div>
        )}

        {/* Main Account Form */}
        {!showLegacyPin ? (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label
                htmlFor="erasmus-username"
                className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
              >
                Kullanıcı Adı
              </label>
              <input
                id="erasmus-username"
                data-testid="auth-username-input"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                disabled={submitting || isLocked}
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="ornek: cem"
                className="w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 font-mono-tech text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/60 focus:border-[var(--erasmus-accent)] focus:outline-none disabled:opacity-50"
              />
              {tab === "register" && (
                <p className="mt-1 font-mono-tech text-[10px] text-[var(--ink-muted)]">
                  3–24 karakter · küçük harf, rakam ve . _ -
                </p>
              )}
            </div>

            {tab === "register" && (
              <div>
                <label
                  htmlFor="erasmus-displayname"
                  className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
                >
                  Görünen Ad
                </label>
                <input
                  id="erasmus-displayname"
                  data-testid="auth-displayname-input"
                  type="text"
                  autoComplete="name"
                  disabled={submitting || isLocked}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="ornek: Cem"
                  className="w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/60 focus:border-[var(--erasmus-accent)] focus:outline-none disabled:opacity-50"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="erasmus-password"
                className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
              >
                Şifre
              </label>
              <div className="relative">
                <input
                  id="erasmus-password"
                  data-testid="auth-password-input"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    tab === "login" ? "current-password" : "new-password"
                  }
                  disabled={submitting || isLocked}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={tab === "register" ? "En az 6 karakter" : "••••••••"}
                  className="w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-2.5 pr-10 pl-3 font-mono-tech text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/60 focus:border-[var(--erasmus-accent)] focus:outline-none disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                  className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[2px] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Transfer local progress checkbox on Register when local data exists */}
            {tab === "register" && hasLocalProgress && (
              <label
                data-testid="auth-transfer-local-label"
                className="flex cursor-pointer items-start gap-2.5 rounded-[2px] border border-[var(--erasmus-accent)] bg-[var(--erasmus-accent-soft)] p-3 text-xs text-[var(--ink-primary)]"
              >
                <span className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                  <input
                    type="checkbox"
                    checked={transferLocal}
                    onChange={(e) => setTransferLocalOverride(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span
                    className="flex h-4 w-4 items-center justify-center rounded-[2px] border transition-colors"
                    style={{
                      borderColor: transferLocal
                        ? "var(--erasmus-accent)"
                        : "var(--border-strong)",
                      backgroundColor: transferLocal
                        ? "var(--erasmus-accent)"
                        : "var(--bg-canvas)",
                    }}
                  >
                    {transferLocal && (
                      <Check className="h-3 w-3 text-white" aria-hidden="true" />
                    )}
                  </span>
                </span>
                <span className="leading-snug">
                  <strong className="font-medium">
                    Cihazdaki mevcut ilerlemeyi bu hesaba aktar
                  </strong>
                  <span className="mt-0.5 block text-[11px] text-[var(--ink-muted)]">
                    Bu tarayıcıda kayıtlı gün, soru ve kelime ilerlemen yeni hesabına kayıpsız kopyalanır.
                  </span>
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={submitting || isLocked}
              data-testid="auth-submit-btn"
              className="erasmus-btn-primary mt-1 flex min-h-[44px] w-full items-center justify-center gap-2 font-mono-tech text-xs font-medium disabled:opacity-50"
            >
              <span>
                {submitting
                  ? "İşleniyor..."
                  : tab === "login"
                    ? "Giriş Yap"
                    : "Hesap Oluştur ve Başla"}
              </span>
              {!submitting && <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
            </button>
          </form>
        ) : (
          /* Legacy 4-digit PIN form */
          <form onSubmit={handleLegacySubmit} className="space-y-3.5">
            <div>
              <label
                htmlFor="erasmus-legacy-pin"
                className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
              >
                Eski 4 Haneli PIN
              </label>
              <input
                id="erasmus-legacy-pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                disabled={submitting || isLocked}
                value={legacyPin}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
                  setLegacyPin(digits);
                  if (error) setError(null);
                }}
                placeholder="••••"
                className="w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 text-center font-mono-tech text-lg tracking-[0.5em] text-[var(--ink-primary)] focus:border-[var(--erasmus-accent)] focus:outline-none disabled:opacity-50"
              />
              <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
                Eski tek-kullanıcılı PIN kaydındaki ilerlemeni çekmek için kullanabilir, ardından yeni hesabına aktarabilirsin.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowLegacyPin(false);
                  setError(null);
                }}
                className="erasmus-btn-secondary flex min-h-[42px] flex-1 items-center justify-center font-mono-tech text-xs"
              >
                Geri Dön
              </button>
              <button
                type="submit"
                disabled={submitting || isLocked || legacyPin.length !== 4}
                className="erasmus-btn-primary flex min-h-[42px] flex-1 items-center justify-center font-mono-tech text-xs disabled:opacity-50"
              >
                {submitting ? "Doğrulanıyor..." : "PIN ile Aç"}
              </button>
            </div>
          </form>
        )}

        {/* Secondary Footer Actions */}
        <div className="mt-5 space-y-2 border-t border-[var(--border-hairline)] pt-4">
          {initialized && onLegacyPinLogin && !showLegacyPin && tab === "login" && (
            <button
              type="button"
              onClick={() => {
                setShowLegacyPin(true);
                setError(null);
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-[2px] border border-transparent px-3 py-2 font-mono-tech text-[11px] text-[var(--ink-muted)] transition-colors hover:border-[var(--border-hairline)] hover:text-[var(--ink-primary)]"
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Eski 4 haneli PIN kaydıyla giriş yap</span>
            </button>
          )}

          <button
            type="button"
            onClick={onContinueLocal}
            data-testid="auth-continue-local-btn"
            className="w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 font-mono-tech text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
          >
            Hesap açmadan Yerel Modda devam et →
          </button>
        </div>
      </div>
    </div>
  );
}
