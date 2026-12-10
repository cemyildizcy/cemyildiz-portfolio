"use client";

import React, { useState } from "react";
import { Calendar, ChevronDown, ChevronUp, Shield } from "lucide-react";
import {
  type ErasmusSettings,
  getLocalTodayIso,
  type ScoreTelemetry,
} from "@/lib/erasmus/engine";
import { useAnimatedNumber } from "@/components/erasmus/useAnimatedNumber";

interface PlacementTelemetryStripProps {
  telemetry: ScoreTelemetry;
  settings: ErasmusSettings;
  onUpdateSettings: (patch: Partial<ErasmusSettings>) => void;
}

export function PlacementTelemetryStrip({
  telemetry,
  settings,
  onUpdateSettings,
}: PlacementTelemetryStripProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [gnoDraft, setGnoDraft] = useState(settings.gno4.toFixed(2));

  const animatedLang = useAnimatedNumber(telemetry.estimatedLangScore, 420);
  const animatedPlacement = useAnimatedNumber(telemetry.placementScore, 420);

  const barPct = Math.max(0, Math.min(100, telemetry.estimatedLangScore));
  const barColor =
    telemetry.estimatedLangScore >= 65
      ? "var(--status-live)"
      : telemetry.estimatedLangScore >= 46
        ? "var(--erasmus-accent)"
        : "var(--erasmus-danger)";

  const handleGnoCommit = () => {
    const parsed = Number.parseFloat(gnoDraft.replace(",", "."));
    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 4) {
      const rounded = Math.round(parsed * 100) / 100;
      setGnoDraft(rounded.toFixed(2));
      onUpdateSettings({ gno4: rounded });
    } else {
      setGnoDraft(settings.gno4.toFixed(2));
    }
  };

  return (
    <section
      aria-label="Canlı ESOGÜ Puan ve Yerleştirme Telemetrisi"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]"
    >
      <div className="mx-auto max-w-[920px] px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          {/* Sol: Tahmini Dil Puanı */}
          <div className="flex items-baseline gap-2">
            <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              Dil Tahmini
            </span>
            <span
              data-testid="telemetry-lang-score"
              className="font-mono-tech text-base font-semibold tabular-nums text-[var(--ink-primary)]"
            >
              {Math.round(animatedLang)}p
            </span>
            <span className="font-mono-tech text-[11px] tabular-nums text-[var(--ink-muted)]">
              ({telemetry.estimatedCorrectOutOf80}/80 · {telemetry.cefrBand})
            </span>
          </div>

          {/* Sağ: AFAD +10 + GNO Yerleştirme Puanı (tıklanınca GNO düzenleyici açılır) */}
          <button
            type="button"
            onClick={() => {
              setGnoDraft(settings.gno4.toFixed(2));
              setEditorOpen((prev) => !prev);
            }}
            data-testid="telemetry-placement-toggle"
            className="inline-flex items-center gap-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 py-1 text-left transition-colors hover:border-[var(--border-strong)]"
          >
            {settings.afadBonus && (
              <span className="inline-flex items-center gap-1 rounded-[2px] bg-[var(--erasmus-live-soft)] px-1.5 py-0.5 font-mono-tech text-[10px] font-medium text-[var(--status-live)]">
                <Shield className="h-3 w-3" aria-hidden="true" />
                AFAD +10
              </span>
            )}
            <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
              Yerleştirme
            </span>
            <span
              data-testid="telemetry-placement-score"
              className="font-mono-tech text-sm font-semibold tabular-nums text-[var(--ink-primary)]"
            >
              {animatedPlacement.toFixed(2)}p
            </span>
            {editorOpen ? (
              <ChevronUp className="h-3.5 w-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Orta: 0-100 Baraj (46) -> Güvenli (60) -> Hedef (65+) Dolum Çubuğu */}
        <div className="mt-2">
          <div className="relative h-2 w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
            <div
              className="erasmus-bar-fill h-full rounded-[1px]"
              style={{
                width: `${barPct}%`,
                backgroundColor: barColor,
              }}
            />
            {/* 46p Baraj işaretçisi */}
            <div
              className="absolute top-[-3px] bottom-[-3px] w-[2px] bg-[var(--ink-muted)]"
              style={{ left: "46%" }}
              title="46p Baraj (37/80)"
            />
            {/* 65p Altın Hedef işaretçisi */}
            <div
              className="absolute top-[-3px] bottom-[-3px] w-[2px] bg-[var(--status-live)]"
              style={{ left: "65%" }}
              title="65p Altın Hedef (52/80)"
            />
          </div>

          <div className="mt-1 flex items-center justify-between font-mono-tech text-[10px] text-[var(--ink-muted)]">
            <span>0</span>
            <span className={telemetry.aboveThreshold ? "text-[var(--status-live)]" : "text-[var(--erasmus-danger)]"}>
              Baraj 46p (37/80)
            </span>
            <span className="text-[var(--ink-primary)]">
              Hedef {settings.targetLangScore}p+
            </span>
            <span>100</span>
          </div>
        </div>

        {/* Açılır GNO & AFAD +10 Düzenleyici */}
        {editorOpen && (
          <div
            data-testid="telemetry-settings-panel"
            className="erasmus-autopsy-enter mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3"
          >
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 font-mono-tech text-xs text-[var(--ink-muted)]">
                <span>GNO (4&apos;lük):</span>
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  max="4"
                  value={gnoDraft}
                  onChange={(e) => setGnoDraft(e.target.value)}
                  onBlur={handleGnoCommit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleGnoCommit();
                  }}
                  data-testid="gno-input"
                  className="w-20 rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-1 font-mono-tech text-xs text-[var(--ink-primary)] tabular-nums"
                />
                <span className="text-[11px] text-[var(--ink-muted)]">
                  = {telemetry.gno100.toFixed(2)} YÖK
                </span>
              </label>

              <button
                type="button"
                onClick={() => onUpdateSettings({ afadBonus: !settings.afadBonus })}
                data-testid="afad-toggle-btn"
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-[2px] border px-2.5 font-mono-tech text-xs transition-colors"
                style={{
                  borderColor: settings.afadBonus
                    ? "var(--status-live)"
                    : "var(--border-hairline)",
                  backgroundColor: settings.afadBonus
                    ? "var(--erasmus-live-soft)"
                    : "var(--bg-canvas)",
                  color: settings.afadBonus
                    ? "var(--status-live)"
                    : "var(--ink-muted)",
                }}
              >
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                <span>AFAD +10 {settings.afadBonus ? "Aktif" : "Kapalı"}</span>
              </button>

              <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[var(--ink-muted)]">
                <label className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[var(--erasmus-accent)]" aria-hidden="true" />
                  <span>Sprint Başlangıç:</span>
                  <input
                    type="date"
                    value={settings.sprintStartDate}
                    onChange={(e) => {
                      if (e.target.value) {
                        onUpdateSettings({ sprintStartDate: e.target.value });
                      }
                    }}
                    data-testid="sprint-start-date-input"
                    className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-1 font-mono-tech text-xs text-[var(--ink-primary)] tabular-nums"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ sprintStartDate: getLocalTodayIso() })}
                  data-testid="sprint-start-today-btn"
                  className="rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1 font-mono-tech text-[11px] text-[var(--ink-primary)] transition-colors hover:border-[var(--erasmus-accent)]"
                >
                  Bugünden Başlat
                </button>
              </div>
            </div>

            <div className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
              Formül: 0.50×Dil + 0.50×YÖK{settings.afadBonus ? " + 10 AFAD" : ""}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
