"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Delete, ShieldCheck } from "lucide-react";

interface PinGateProps {
  initialized: boolean;
  initialLockedUntil: number | null;
  onSetup: (pin: string) => Promise<void>;
  onLogin: (pin: string) => Promise<void>;
  onContinueLocal: () => void;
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
  onSetup,
  onLogin,
  onContinueLocal,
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
          setError("PIN kodları eşleşmedi. Baştan girin.");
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
          setError(
            err instanceof Error ? err.message : "PIN oluşturulamadı. Tekrar deneyin.",
          );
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
        const maybeErr = err as { status?: number; retryAfterSec?: number; lockedUntil?: number; message?: string };
        if (maybeErr.status === 429) {
          const until =
            typeof maybeErr.lockedUntil === "number"
              ? maybeErr.lockedUntil
              : Date.now() + Number(maybeErr.retryAfterSec ?? 900) * 1000;
          setLockedUntil(until);
          setNowMs(Date.now());
          setError("Çok fazla hatalı deneme. 15 dk kilitlendi.");
        } else {
          setError(maybeErr.message || "Hatalı PIN. Tekrar deneyin.");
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
      ? "VPS Senkron PIN Oluştur"
      : "PIN Kodunu Doğrula"
    : "ESOGÜ 42G · 4 Haneli PIN";

  const subtext = !initialized
    ? setupFirstPin === null
      ? "Telefon ve bilgisayar arası senkronizasyon için 4 haneli PIN belirle."
      : "Onaylamak için aynı 4 haneli PIN kodunu tekrar gir."
    : "VPS ilerleme kaydını açmak için 4 haneli PIN kodunu gir.";

  return (
    <div className="mx-auto flex min-h-[calc(100svh-3.5rem)] max-w-[400px] flex-col justify-center px-4 py-10">
      <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
        <div className="mb-6 border-b border-[var(--border-hairline)] pb-4">
          <div className="mb-2 flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--erasmus-accent)]" aria-hidden="true" />
            <span>VPS Senkron Kilidi</span>
          </div>
          <h1 className="font-display text-xl font-medium text-[var(--ink-primary)]">
            {heading}
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
            {subtext}
          </p>
        </div>

        <div
          className="mb-5 flex items-center justify-center gap-3"
          aria-label={`Girilen hane sayısı: ${pin.length} / 4`}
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
                    ? "var(--erasmus-accent)"
                    : filled
                      ? "var(--border-strong)"
                      : "var(--border-hairline)",
                }}
              >
                {filled && (
                  <span
                    className="h-2.5 w-2.5 rounded-[2px] bg-[var(--erasmus-accent)]"
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>

        <div className="mb-5 min-h-[2.25rem]">
          {isLocked ? (
            <div
              role="alert"
              className="rounded-[2px] border-l-2 border-[var(--erasmus-danger)] bg-[var(--erasmus-danger-soft)] px-3 py-2 text-xs text-[var(--ink-primary)]"
            >
              <span>Geçici kilit. Kalan süre: </span>
              <span className="font-mono-tech font-medium tabular-nums">
                {formatCountdown(remainingSec)}
              </span>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-[2px] border-l-2 border-[var(--erasmus-danger)] bg-[var(--erasmus-danger-soft)] px-3 py-2 text-xs text-[var(--ink-primary)]"
            >
              {error}
            </div>
          ) : submitting ? (
            <p className="text-center font-mono-tech text-xs text-[var(--ink-muted)]">
              Doğrulanıyor...
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Sayısal tuş takımı">
          {KEYPAD_ROWS.flat().map((digit) => (
            <button
              key={digit}
              type="button"
              disabled={submitting || isLocked}
              onClick={() => handleDigit(digit)}
              className="erasmus-btn-secondary flex min-h-[52px] items-center justify-center font-mono-tech text-lg font-medium disabled:opacity-40"
            >
              {digit}
            </button>
          ))}

          <button
            type="button"
            disabled={submitting || isLocked}
            onClick={handleClear}
            className="erasmus-btn-secondary flex min-h-[52px] items-center justify-center font-mono-tech text-xs text-[var(--ink-muted)] disabled:opacity-40"
          >
            Temizle
          </button>

          <button
            type="button"
            disabled={submitting || isLocked}
            onClick={() => handleDigit("0")}
            className="erasmus-btn-secondary flex min-h-[52px] items-center justify-center font-mono-tech text-lg font-medium disabled:opacity-40"
          >
            0
          </button>

          <button
            type="button"
            disabled={submitting || isLocked}
            onClick={handleBackspace}
            aria-label="Son haneyi sil"
            className="erasmus-btn-secondary flex min-h-[52px] items-center justify-center text-[var(--ink-muted)] disabled:opacity-40"
          >
            <Delete className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={onContinueLocal}
          className="mt-5 w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 font-mono-tech text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
        >
          PIN girmeden Yerel Modda devam et →
        </button>
      </div>
    </div>
  );
}
