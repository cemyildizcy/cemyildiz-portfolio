"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Delete, ShieldCheck } from "lucide-react";
import type { SyncMode } from "@/lib/ilactakip/types";
import { ApiClientError } from "@/lib/ilactakip/client";
import { LocalApiError } from "@/lib/ilactakip/local-store";

interface PinGateProps {
  initialized: boolean;
  initialLockedUntil: number | null;
  syncMode: SyncMode;
  onSetup: (pin: string) => Promise<void>;
  onLogin: (pin: string) => Promise<void>;
}

const KEYPAD_ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
];

function formatCountdown(remainingSec: number): string {
  const m = Math.floor(remainingSec / 60);
  const s = remainingSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function PinGate({
  initialized,
  initialLockedUntil,
  syncMode,
  onSetup,
  onLogin,
}: PinGateProps) {
  const [pin, setPin] = useState("");
  const [setupFirstPin, setSetupFirstPin] = useState<string | null>(null);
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

  const submitPin = useCallback(
    async (candidate: string) => {
      if (submitting || isLocked) return;

      if (!initialized) {
        if (setupFirstPin === null) {
          setSetupFirstPin(candidate);
          setPin("");
          setError(null);
          return;
        }
        if (candidate !== setupFirstPin) {
          setError("PIN kodları eşleşmedi. Lütfen baştan girin.");
          setSetupFirstPin(null);
          setPin("");
          return;
        }

        setSubmitting(true);
        setError(null);
        try {
          await onSetup(candidate);
        } catch (err) {
          setPin("");
          setSetupFirstPin(null);
          if (err instanceof ApiClientError || err instanceof LocalApiError) {
            setError("PIN oluşturulamadı. Lütfen tekrar deneyin.");
          } else {
            setError("Bağlantı hatası oluştu.");
          }
        } finally {
          setSubmitting(false);
        }
        return;
      }

      setSubmitting(true);
      setError(null);
      try {
        await onLogin(candidate);
      } catch (err) {
        setPin("");
        if (err instanceof ApiClientError || err instanceof LocalApiError) {
          if (err.status === 429) {
            const until =
              typeof err.data.lockedUntil === "number"
                ? err.data.lockedUntil
                : Date.now() + Number(err.data.retryAfterSec ?? 900) * 1000;
            setLockedUntil(until);
            setNowMs(Date.now());
            setError("Çok fazla hatalı deneme. Geçici olarak kilitlendi.");
          } else if (err.status === 401) {
            const left =
              typeof err.data.attemptsRemaining === "number"
                ? err.data.attemptsRemaining
                : null;
            setError(
              left !== null
                ? `Hatalı PIN. Kalan deneme hakkı: ${left}`
                : "Hatalı PIN. Tekrar deneyin.",
            );
          } else {
            setError("Giriş yapılamadı. Tekrar deneyin.");
          }
        } else {
          setError("Sunucuya ulaşılamadı.");
        }
      } finally {
        setSubmitting(false);
      }
    },
    [initialized, isLocked, onLogin, onSetup, setupFirstPin, submitting],
  );

  const handleDigit = useCallback(
    (digit: string) => {
      if (submitting || isLocked) return;
      setError(null);
      setPin((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next.length === 4) {
          void submitPin(next);
        }
        return next;
      });
    },
    [isLocked, submitPin, submitting],
  );

  const handleBackspace = useCallback(() => {
    if (submitting || isLocked) return;
    setPin((prev) => prev.slice(0, -1));
  }, [isLocked, submitting]);

  const handleClear = useCallback(() => {
    if (submitting || isLocked) return;
    setPin("");
    setError(null);
  }, [isLocked, submitting]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === "Escape") {
        e.preventDefault();
        handleClear();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleBackspace, handleClear, handleDigit]);

  const heading = !initialized
    ? setupFirstPin === null
      ? "4 Haneli PIN Oluştur"
      : "PIN Kodunu Doğrula"
    : "4 Haneli PIN";

  const subtext = !initialized
    ? setupFirstPin === null
      ? "Kişisel ilaç defterini korumak için 4 haneli bir PIN belirle."
      : "Onaylamak için aynı 4 haneli PIN kodunu tekrar gir."
    : "Devam etmek için 4 haneli erişim kodunu gir.";

  return (
    <div className="mx-auto flex min-h-[calc(100svh-3.5rem)] max-w-[400px] flex-col justify-center px-4 py-10">
      <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
        <div className="mb-6 border-b border-[var(--border-hairline)] pb-4">
          <div className="mb-2 flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Kişisel Defter Kilidi</span>
          </div>
          <h1 className="font-display text-xl font-medium text-[var(--ink-primary)]">
            {heading}
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
            {subtext}
          </p>
        </div>

        {/* 4-digit visual indicator */}
        <div
          className="mb-5 flex items-center justify-center gap-3"
          aria-label={`Girilen hane sayısı: ${pin.length} / 4`}
          data-testid="pin-dots"
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pin.length;
            const active = idx === pin.length && !isLocked && !submitting;
            return (
              <div
                key={idx}
                className="flex h-12 w-12 items-center justify-center rounded-[2px] border bg-[var(--bg-canvas)] transition-colors"
                style={{
                  borderColor: active
                    ? "var(--accent-primary)"
                    : filled
                      ? "var(--border-strong)"
                      : "var(--border-hairline)",
                }}
              >
                {filled && (
                  <span
                    className="h-2.5 w-2.5 rounded-[2px] bg-[var(--accent-primary)]"
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Status / Error / Lockout countdown */}
        <div className="mb-5 min-h-[2.25rem]">
          {isLocked ? (
            <div
              role="alert"
              data-testid="pin-lockout"
              className="rounded-[2px] border-l-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-3 py-2 text-xs text-[var(--ink-primary)]"
            >
              <span>Çok fazla hatalı deneme. Kalan süre: </span>
              <span className="font-mono-tech font-medium tabular-nums">
                {formatCountdown(remainingSec)}
              </span>
            </div>
          ) : error ? (
            <div
              role="alert"
              data-testid="pin-error"
              className="rounded-[2px] border-l-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-3 py-2 text-xs text-[var(--ink-primary)]"
            >
              {error}
            </div>
          ) : submitting ? (
            <p className="text-center font-mono-tech text-xs text-[var(--ink-muted)]">
              Doğrulanıyor...
            </p>
          ) : null}
        </div>

        {/* Hairline 3x4 numeric keypad */}
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Sayısal tuş takımı">
          {KEYPAD_ROWS.flat().map((digit) => (
            <button
              key={digit}
              type="button"
              disabled={submitting || isLocked}
              onClick={() => handleDigit(digit)}
              data-testid={`pin-key-${digit}`}
              className="flex min-h-[52px] items-center justify-center rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono-tech text-lg font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] active:border-[var(--accent-primary)] disabled:opacity-40"
            >
              {digit}
            </button>
          ))}

          <button
            type="button"
            disabled={submitting || isLocked}
            onClick={handleClear}
            data-testid="pin-key-clear"
            className="flex min-h-[52px] items-center justify-center rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono-tech text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] disabled:opacity-40"
          >
            Temizle
          </button>

          <button
            type="button"
            disabled={submitting || isLocked}
            onClick={() => handleDigit("0")}
            data-testid="pin-key-0"
            className="flex min-h-[52px] items-center justify-center rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono-tech text-lg font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] active:border-[var(--accent-primary)] disabled:opacity-40"
          >
            0
          </button>

          <button
            type="button"
            disabled={submitting || isLocked}
            onClick={handleBackspace}
            aria-label="Son haneyi sil"
            data-testid="pin-key-backspace"
            className="flex min-h-[52px] items-center justify-center rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] disabled:opacity-40"
          >
            <Delete className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {syncMode === "local" && (
          <p className="mt-5 border-t border-[var(--border-hairline)] pt-3 font-mono-tech text-[11px] leading-relaxed text-[var(--ink-muted)]">
            Sunucu senkronizasyonu bağlı değil — PIN ve kayıtlar yalnızca bu tarayıcıda tutulur.
          </p>
        )}
      </div>
    </div>
  );
}
