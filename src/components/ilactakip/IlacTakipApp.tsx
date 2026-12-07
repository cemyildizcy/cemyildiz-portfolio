"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  RotateCcw,
  SkipForward,
} from "lucide-react";
import { createClient } from "@/lib/ilactakip/client";
import {
  addDays,
  computeAdherenceMatrix,
  computeDailySummary,
  computeOverdueItems,
  computeStreak,
  formatLocalDate,
  formatTakenTime,
  formatTurkishDate,
  indexLogs,
  isLowStock,
  isMedicationScheduledOnDate,
  makeLogKey,
} from "@/lib/ilactakip/schedule";
import {
  MEAL_RULE_SHORT,
  QUICK_ADD_TEMPLATES,
  TIME_SLOTS_ORDERED,
  TIME_SLOT_META,
  type DoseLog,
  type DoseStatus,
  type Medication,
  type MedicationInput,
  type QuickAddTemplate,
  type SyncMode,
  type TimeSlot,
} from "@/lib/ilactakip/types";
import { TopBar } from "./TopBar";
import { PinGate } from "./PinGate";
import { AdherenceMatrix } from "./AdherenceMatrix";
import { MedicationDrawer } from "./MedicationDrawer";
import { SettingsDrawer } from "./SettingsDrawer";

export function IlacTakipApp() {
  const clientRef = useRef(createClient());

  const [booting, setBooting] = useState(true);
  const [syncMode, setSyncMode] = useState<SyncMode>("vps");
  const [initialized, setInitialized] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [bootError, setBootError] = useState<string | null>(null);

  const [todayDate, setTodayDate] = useState<string>(() => formatLocalDate(new Date()));
  const [selectedDate, setSelectedDate] = useState<string>(() => formatLocalDate(new Date()));
  const [medications, setMedications] = useState<Medication[]>([]);
  const [logs, setLogs] = useState<DoseLog[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const [medDrawerOpen, setMedDrawerOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<Medication | null>(null);
  const [initialTemplate, setInitialTemplate] = useState<QuickAddTemplate | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const loadState = useCallback(async (anchorDate?: string) => {
    const base = anchorDate ?? formatLocalDate(new Date());
    const from = addDays(base, -45);
    const to = addDays(base, 1);
    setIsSyncing(true);
    try {
      const data = await clientRef.current.getState(from, to);
      setMedications(data.medications);
      setLogs(data.logs);
      if (data.serverDate) {
        setTodayDate(data.serverDate);
        setSelectedDate((prev) => prev || data.serverDate);
      }
      setBannerError(null);
    } catch {
      setBannerError("Veriler yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.");
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const runAuthCheck = useCallback(async () => {
    try {
      const { status, mode } = await clientRef.current.getAuthStatus();
      setSyncMode(mode);
      setInitialized(status.initialized);
      setAuthenticated(status.authenticated);
      setLockedUntil(status.lockedUntil);
      if (status.authenticated) {
        await loadState();
      }
    } catch {
      setBootError("İlaç Takip servisine ulaşılamadı. Lütfen biraz sonra tekrar deneyin.");
    } finally {
      setBooting(false);
    }
  }, [loadState]);

  const retryAuth = useCallback(() => {
    setBooting(true);
    setBootError(null);
    void runAuthCheck();
  }, [runAuthCheck]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { status, mode } = await clientRef.current.getAuthStatus();
        if (!active) return;
        setSyncMode(mode);
        setInitialized(status.initialized);
        setAuthenticated(status.authenticated);
        setLockedUntil(status.lockedUntil);
        if (status.authenticated) {
          await loadState();
        }
      } catch {
        if (!active) return;
        setBootError("İlaç Takip servisine ulaşılamadı. Lütfen biraz sonra tekrar deneyin.");
      } finally {
        if (active) setBooting(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadState]);

  const handleSetupPin = async (pin: string) => {
    await clientRef.current.setupPin(pin);
    setInitialized(true);
    setAuthenticated(true);
    await loadState();
  };

  const handleLogin = async (pin: string) => {
    await clientRef.current.login(pin);
    setAuthenticated(true);
    setLockedUntil(null);
    await loadState();
  };

  const handleLock = async () => {
    try {
      await clientRef.current.logout();
    } catch {
      // Ignore logout transport errors, still lock local UI
    }
    setAuthenticated(false);
    setMedications([]);
    setLogs([]);
  };

  const handleSaveMedication = async (input: MedicationInput, editingId?: string) => {
    if (editingId) {
      const { medication } = await clientRef.current.updateMedication(editingId, input);
      setMedications((prev) => prev.map((m) => (m.id === editingId ? medication : m)));
    } else {
      const { medication } = await clientRef.current.createMedication(input);
      setMedications((prev) => [...prev, medication]);
    }
  };

  const handleArchiveMedication = async (med: Medication) => {
    const { medication } = await clientRef.current.updateMedication(med.id, {
      archived: true,
    });
    setMedications((prev) => prev.map((m) => (m.id === med.id ? medication : m)));
  };

  const handleUnarchiveMedication = async (med: Medication) => {
    const { medication } = await clientRef.current.updateMedication(med.id, {
      archived: false,
    });
    setMedications((prev) => prev.map((m) => (m.id === med.id ? medication : m)));
  };

  const handleDeleteMedication = async (med: Medication) => {
    await clientRef.current.deleteMedication(med.id);
    setMedications((prev) => prev.filter((m) => m.id !== med.id));
    setLogs((prev) => prev.filter((l) => l.medicationId !== med.id));
  };

  const handleSetDoseStatus = async (
    med: Medication,
    timeSlot: TimeSlot,
    nextStatus: DoseStatus,
  ) => {
    const prevLogs = logs;
    const prevMeds = medications;
    const key = makeLogKey(med.id, selectedDate, timeSlot);
    const existing = logs.find(
      (l) =>
        l.medicationId === med.id &&
        l.date === selectedDate &&
        l.timeSlot === timeSlot,
    );
    const prevStatus: DoseStatus = existing ? existing.status : "pending";

    // Optimistic log update
    const nextLogs = logs.filter(
      (l) => makeLogKey(l.medicationId, l.date, l.timeSlot) !== key,
    );
    if (nextStatus !== "pending") {
      nextLogs.push({
        id: existing?.id ?? `opt_${med.id}_${selectedDate}_${timeSlot}`,
        medicationId: med.id,
        date: selectedDate,
        timeSlot,
        status: nextStatus,
        takenAt: new Date().toISOString(),
        note: "",
      });
    }

    // Optimistic stock adjustment matching backend contract
    const nextMeds = medications.map((m) => {
      if (m.id !== med.id || m.stockCount == null) return m;
      let stock = m.stockCount;
      if (prevStatus !== "taken" && nextStatus === "taken") {
        stock = Math.max(0, stock - 1);
      } else if (prevStatus === "taken" && nextStatus !== "taken") {
        stock = stock + 1;
      }
      return { ...m, stockCount: stock };
    });

    setLogs(nextLogs);
    setMedications(nextMeds);
    setBannerError(null);

    try {
      const res = await clientRef.current.setLog({
        medicationId: med.id,
        date: selectedDate,
        timeSlot,
        status: nextStatus,
      });

      setMedications((curr) =>
        curr.map((m) => (m.id === res.medication.id ? res.medication : m)),
      );
      setLogs((curr) => {
        const filtered = curr.filter(
          (l) => makeLogKey(l.medicationId, l.date, l.timeSlot) !== key,
        );
        return res.log ? [...filtered, res.log] : filtered;
      });
    } catch {
      // Rollback on failure
      setLogs(prevLogs);
      setMedications(prevMeds);
      setBannerError("Kayıt güncellenemedi. Değişiklik geri alındı.");
    }
  };

  const activeMeds = useMemo(
    () => medications.filter((m) => !m.archived).sort((a, b) => a.sortOrder - b.sortOrder),
    [medications],
  );
  const archivedMeds = useMemo(
    () => medications.filter((m) => m.archived),
    [medications],
  );
  const logMap = useMemo(() => indexLogs(logs), [logs]);

  const dailySummary = useMemo(
    () => computeDailySummary(activeMeds, logs, selectedDate),
    [activeMeds, logs, selectedDate],
  );

  const streak = useMemo(
    () => computeStreak(activeMeds, logs, todayDate),
    [activeMeds, logs, todayDate],
  );

  const overdueItems = useMemo(
    () =>
      selectedDate === todayDate
        ? computeOverdueItems(activeMeds, logs, todayDate, new Date())
        : [],
    [activeMeds, logs, selectedDate, todayDate],
  );

  const adherenceDays = useMemo(
    () => computeAdherenceMatrix(activeMeds, logs, todayDate, 14),
    [activeMeds, logs, todayDate],
  );

  const groupedSlots = useMemo(() => {
    return TIME_SLOTS_ORDERED.map((slot) => {
      const items = activeMeds.filter(
        (m) =>
          isMedicationScheduledOnDate(m, selectedDate) &&
          m.timeSlots.includes(slot),
      );
      return { slot, items };
    }).filter((g) => g.items.length > 0);
  }, [activeMeds, selectedDate]);

  const isViewingToday = selectedDate === todayDate;
  const canGoNext = selectedDate < todayDate;

  const openNewWithTemplate = (tpl?: QuickAddTemplate) => {
    setEditingMed(null);
    setInitialTemplate(tpl ?? null);
    setMedDrawerOpen(true);
  };

  const openEdit = (med: Medication) => {
    setEditingMed(med);
    setInitialTemplate(null);
    setMedDrawerOpen(true);
  };

  return (
    <div className="min-h-svh bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <TopBar
        syncMode={syncMode}
        authenticated={authenticated}
        isSyncing={isSyncing}
        onAddClick={() => openNewWithTemplate()}
        onSettingsClick={() => setSettingsOpen(true)}
        onLockClick={() => void handleLock()}
      />

      {booting ? (
        <div className="mx-auto flex min-h-[60svh] max-w-[920px] items-center justify-center px-4">
          <p className="font-mono-tech text-xs text-[var(--ink-muted)]">
            Defter yükleniyor...
          </p>
        </div>
      ) : bootError ? (
        <div className="mx-auto max-w-[480px] px-4 py-16">
          <div className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <p className="font-mono-tech text-xs uppercase tracking-wider text-[var(--accent-primary)]">
              Bağlantı Hatası
            </p>
            <p className="mt-2 text-sm text-[var(--ink-primary)]">{bootError}</p>
            <button
              type="button"
              onClick={retryAuth}
              className="mt-4 min-h-[44px] rounded-[2px] border border-[var(--border-strong)] px-4 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent-primary)]"
            >
              Tekrar Dene
            </button>
          </div>
        </div>
      ) : !authenticated ? (
        <PinGate
          initialized={initialized}
          initialLockedUntil={lockedUntil}
          syncMode={syncMode}
          onSetup={handleSetupPin}
          onLogin={handleLogin}
        />
      ) : (
        <main className="mx-auto max-w-[920px] space-y-6 px-4 py-6 sm:px-6 sm:py-8">
          {/* Date Navigator + Daily Summary Header */}
          <section className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedDate((d) => addDays(d, -1))}
                  aria-label="Önceki gün"
                  data-testid="prev-day-btn"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>

                <div className="min-w-0 px-1">
                  <div className="flex items-center gap-2">
                    <h1
                      data-testid="ledger-date-heading"
                      className="font-display text-lg font-medium text-[var(--ink-primary)] sm:text-xl"
                    >
                      {formatTurkishDate(selectedDate)}
                    </h1>
                    {isViewingToday && (
                      <span className="rounded-[2px] border border-[var(--accent-primary)] bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider text-[var(--accent-primary)]">
                        Bugün
                      </span>
                    )}
                  </div>
                  <p className="font-mono-tech text-xs text-[var(--ink-muted)] tabular-nums">
                    {selectedDate}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!canGoNext}
                  onClick={() => setSelectedDate((d) => addDays(d, 1))}
                  aria-label="Sonraki gün"
                  data-testid="next-day-btn"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>

                {!isViewingToday && (
                  <button
                    type="button"
                    onClick={() => setSelectedDate(todayDate)}
                    className="ml-1 min-h-[40px] rounded-[2px] border border-[var(--border-strong)] px-2.5 font-mono-tech text-xs text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                  >
                    Bugüne Dön
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 border-t border-[var(--border-hairline)] pt-3 sm:border-t-0 sm:pt-0">
                <div className="text-left sm:text-right">
                  <p
                    data-testid="daily-summary-ratio"
                    className="font-mono-tech text-sm font-medium text-[var(--ink-primary)] tabular-nums"
                  >
                    {dailySummary.taken} / {dailySummary.total} alındı · %{dailySummary.percent}
                  </p>
                  <p className="font-mono-tech text-xs text-[var(--ink-muted)] tabular-nums">
                    Seri: {streak} gün
                    {dailySummary.prnTaken > 0
                      ? ` · Ekstra: ${dailySummary.prnTaken}`
                      : ""}
                  </p>
                </div>
              </div>
            </div>

            {/* Crisp 2px progress track */}
            <div className="mt-4 h-[3px] w-full overflow-hidden rounded-[2px] bg-[var(--border-hairline)]">
              <div
                className="h-full transition-all duration-200"
                style={{
                  width: `${dailySummary.percent}%`,
                  backgroundColor:
                    dailySummary.total > 0 && dailySummary.taken === dailySummary.total
                      ? "var(--status-live)"
                      : "var(--accent-primary)",
                }}
              />
            </div>
          </section>

          {bannerError && (
            <div
              role="alert"
              className="rounded-[2px] border-l-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-4 py-3 text-xs text-[var(--ink-primary)]"
            >
              {bannerError}
            </div>
          )}

          {/* Overdue callout band */}
          {overdueItems.length > 0 && (
            <div
              role="status"
              data-testid="overdue-band"
              className="flex items-start gap-3 rounded-[2px] border border-[var(--border-hairline)] border-l-2 border-l-[var(--accent-primary)] bg-[var(--accent-soft)] px-4 py-3"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                aria-hidden="true"
              />
              <div className="text-xs leading-relaxed text-[var(--ink-primary)]">
                <span className="font-medium">Geciken dozlar: </span>
                <span>
                  Bugün önceki zaman dilimlerinden{" "}
                  <strong className="font-mono-tech tabular-nums">
                    {overdueItems.length}
                  </strong>{" "}
                  kayıt hâlâ işaretlenmedi (
                  {overdueItems
                    .slice(0, 3)
                    .map(
                      (i) =>
                        `${i.medication.name} · ${TIME_SLOT_META[i.timeSlot].label}`,
                    )
                    .join(", ")}
                  {overdueItems.length > 3 ? ` +${overdueItems.length - 3}` : ""}).
                </span>
              </div>
            </div>
          )}

          {/* Main Editorial Ledger */}
          {activeMeds.length === 0 ? (
            <section
              data-testid="empty-ledger"
              className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8"
            >
              <p className="font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                Boş Defter
              </p>
              <h2 className="mt-1 font-display text-lg font-medium text-[var(--ink-primary)]">
                Henüz takip edilen bir ilaç veya takviye yok.
              </h2>
              <p className="mt-1 max-w-[52ch] text-sm text-[var(--ink-muted)]">
                Aşağıdaki genel takviye şablonlarından birini seçerek veya kendi
                kaydını oluşturarak günlük defterini başlat.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {QUICK_ADD_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => openNewWithTemplate(tpl)}
                    data-testid={`empty-chip-${tpl.id}`}
                    className="min-h-[44px] rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                  >
                    + {tpl.label}
                  </button>
                ))}
              </div>
            </section>
          ) : groupedSlots.length === 0 ? (
            <section className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
              <p className="text-sm text-[var(--ink-muted)]">
                Bu tarih için planlanmış doz bulunmuyor.
              </p>
            </section>
          ) : (
            <div className="space-y-5">
              {groupedSlots.map(({ slot, items }) => {
                const slotMeta = TIME_SLOT_META[slot];
                const slotTakenCount = items.filter(
                  (m) =>
                    logMap.get(makeLogKey(m.id, selectedDate, slot))?.status ===
                    "taken",
                ).length;

                return (
                  <section
                    key={slot}
                    aria-label={slotMeta.label}
                    data-testid={`slot-section-${slot}`}
                  >
                    <div className="mb-2 flex items-baseline justify-between px-0.5">
                      <div className="flex items-baseline gap-2.5">
                        <h2 className="font-mono-tech text-xs font-medium uppercase tracking-wider text-[var(--ink-primary)]">
                          {slotMeta.label}
                        </h2>
                        <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
                          {slotMeta.range}
                        </span>
                      </div>
                      <span className="font-mono-tech text-xs text-[var(--ink-muted)] tabular-nums">
                        {slotTakenCount} / {items.length}
                      </span>
                    </div>

                    <div className="divide-y divide-[var(--border-hairline)] rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                      {items.map((med) => {
                        const log = logMap.get(
                          makeLogKey(med.id, selectedDate, slot),
                        );
                        const isTaken = log?.status === "taken";
                        const isSkipped = log?.status === "skipped";
                        const lowStock = isLowStock(med);

                        return (
                          <div
                            key={`${med.id}-${slot}`}
                            data-testid={`dose-row-${med.id}-${slot}`}
                            className="flex flex-col gap-3 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4"
                          >
                            <div className="flex min-w-0 items-start gap-3 sm:items-center">
                              {/* 44px tactile check target */}
                              <button
                                type="button"
                                onClick={() =>
                                  void handleSetDoseStatus(
                                    med,
                                    slot,
                                    isTaken ? "pending" : "taken",
                                  )
                                }
                                aria-pressed={isTaken}
                                aria-label={
                                  isTaken
                                    ? `${med.name} alımını geri al`
                                    : `${med.name} alındı olarak işaretle`
                                }
                                data-testid={`dose-check-${med.id}-${slot}`}
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border"
                                style={{
                                  borderColor: isTaken
                                    ? "var(--accent-primary)"
                                    : "var(--border-strong)",
                                  backgroundColor: isTaken
                                    ? "var(--accent-primary)"
                                    : "var(--bg-canvas)",
                                  color: isTaken
                                    ? "var(--accent-ink)"
                                    : "var(--ink-muted)",
                                }}
                              >
                                {isTaken && (
                                  <Check className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
                                )}
                              </button>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                  <span
                                    className="text-sm font-medium"
                                    style={{
                                      color: isSkipped
                                        ? "var(--ink-muted)"
                                        : "var(--ink-primary)",
                                      textDecoration: isSkipped
                                        ? "line-through"
                                        : "none",
                                    }}
                                  >
                                    {med.name}
                                  </span>
                                  <span className="font-mono-tech text-xs text-[var(--ink-muted)]">
                                    {med.dosage} · {MEAL_RULE_SHORT[med.mealRule]}
                                  </span>
                                </div>

                                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono-tech text-[11px]">
                                  {med.stockCount != null && (
                                    <span
                                      data-testid={`dose-stock-${med.id}-${slot}`}
                                      className="tabular-nums"
                                      style={{
                                        color: lowStock
                                          ? "var(--accent-primary)"
                                          : "var(--ink-muted)",
                                        fontWeight: lowStock ? 600 : 400,
                                      }}
                                    >
                                      Kalan: {med.stockCount}
                                      {lowStock ? " · Azaldı" : ""}
                                    </span>
                                  )}
                                  {med.notes && (
                                    <span className="truncate text-[var(--ink-muted)]">
                                      {med.notes}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Right-side timestamp & actions */}
                            <div className="flex shrink-0 items-center justify-between gap-2 pl-14 sm:justify-end sm:pl-0">
                              {isTaken && log ? (
                                <div className="flex items-center gap-2">
                                  <span
                                    data-testid={`dose-timestamp-${med.id}-${slot}`}
                                    className="font-mono-tech text-xs text-[var(--status-live)] tabular-nums"
                                  >
                                    {formatTakenTime(log.takenAt)}&apos;de alındı
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleSetDoseStatus(med, slot, "pending")
                                    }
                                    data-testid={`dose-undo-${med.id}-${slot}`}
                                    className="inline-flex min-h-[36px] items-center gap-1 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 font-mono-tech text-[11px] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                                  >
                                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                                    <span>Geri al</span>
                                  </button>
                                </div>
                              ) : isSkipped ? (
                                <div className="flex items-center gap-2">
                                  <span className="font-mono-tech text-xs text-[var(--ink-muted)]">
                                    Atlandı
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleSetDoseStatus(med, slot, "pending")
                                    }
                                    className="inline-flex min-h-[36px] items-center gap-1 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 font-mono-tech text-[11px] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                                  >
                                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                                    <span>Geri al</span>
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleSetDoseStatus(med, slot, "skipped")
                                  }
                                  data-testid={`dose-skip-${med.id}-${slot}`}
                                  className="inline-flex min-h-[36px] items-center gap-1 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 font-mono-tech text-[11px] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                                >
                                  <SkipForward className="h-3 w-3" aria-hidden="true" />
                                  <span>Atla</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => openEdit(med)}
                                aria-label={`${med.name} düzenle`}
                                data-testid={`dose-edit-${med.id}-${slot}`}
                                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[2px] text-[var(--ink-muted)] hover:bg-[var(--bg-canvas)] hover:text-[var(--ink-primary)]"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          {/* 14-Day Adherence Matrix */}
          <AdherenceMatrix
            days={adherenceDays}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />
        </main>
      )}

      <MedicationDrawer
        key={`${editingMed?.id ?? "new"}-${initialTemplate?.id ?? "blank"}-${medDrawerOpen ? "open" : "closed"}`}
        open={medDrawerOpen}
        editing={editingMed}
        initialTemplate={initialTemplate}
        onClose={() => setMedDrawerOpen(false)}
        onSave={handleSaveMedication}
        onArchive={handleArchiveMedication}
        onDelete={handleDeleteMedication}
      />

      <SettingsDrawer
        key={settingsOpen ? "settings-open" : "settings-closed"}
        open={settingsOpen}
        syncMode={syncMode}
        archivedMedications={archivedMeds}
        onClose={() => setSettingsOpen(false)}
        onChangePin={async (cur, next) => {
          await clientRef.current.changePin(cur, next);
        }}
        onExport={() => clientRef.current.exportData()}
        onImport={async (payload) => {
          await clientRef.current.importData(payload);
          await loadState(todayDate);
        }}
        onUnarchive={handleUnarchiveMedication}
        onLock={handleLock}
      />
    </div>
  );
}
