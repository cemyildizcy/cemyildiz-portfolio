"use client";

import React, { useEffect, useState } from "react";
import { Archive, Trash2, X } from "lucide-react";
import {
  CATEGORY_LABELS,
  FREQUENCY_LABELS,
  MEAL_RULE_LABELS,
  QUICK_ADD_TEMPLATES,
  TIME_SLOTS_ORDERED,
  TIME_SLOT_META,
  WEEKDAY_SHORT,
  type Frequency,
  type MealRule,
  type Medication,
  type MedicationCategory,
  type MedicationInput,
  type QuickAddTemplate,
  type TimeSlot,
} from "@/lib/ilactakip/types";

interface MedicationDrawerProps {
  open: boolean;
  editing: Medication | null;
  initialTemplate?: QuickAddTemplate | null;
  onClose: () => void;
  onSave: (input: MedicationInput, editingId?: string) => Promise<void>;
  onArchive: (med: Medication) => Promise<void>;
  onDelete: (med: Medication) => Promise<void>;
}

export function MedicationDrawer({
  open,
  editing,
  initialTemplate,
  onClose,
  onSave,
  onArchive,
  onDelete,
}: MedicationDrawerProps) {
  const [name, setName] = useState(() => editing?.name ?? initialTemplate?.name ?? "");
  const [dosage, setDosage] = useState(
    () => editing?.dosage ?? initialTemplate?.dosage ?? "1 kapsül",
  );
  const [category, setCategory] = useState<MedicationCategory>(
    () => editing?.category ?? initialTemplate?.category ?? "supplement",
  );
  const [mealRule, setMealRule] = useState<MealRule>(
    () => editing?.mealRule ?? initialTemplate?.mealRule ?? "with_food",
  );
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>(() => {
    if (editing && editing.timeSlots.length > 0) return [...editing.timeSlots];
    if (initialTemplate && initialTemplate.timeSlots.length > 0) {
      return [...initialTemplate.timeSlots];
    }
    return ["morning"];
  });
  const [frequency, setFrequency] = useState<Frequency>(
    () => editing?.frequency ?? initialTemplate?.frequency ?? "daily",
  );
  const [customDays, setCustomDays] = useState<number[]>(() =>
    editing && editing.customDays.length > 0 ? [...editing.customDays] : [0, 2, 4],
  );
  const [stockCount, setStockCount] = useState<string>(() => {
    const val = editing ? editing.stockCount : initialTemplate ? initialTemplate.stockCount : 30;
    return val != null ? String(val) : "";
  });
  const [lowStockThreshold, setLowStockThreshold] = useState<string>(() => {
    const val = editing
      ? editing.lowStockThreshold
      : initialTemplate
        ? initialTemplate.lowStockThreshold
        : 7;
    return val != null ? String(val) : "";
  });
  const [notes, setNotes] = useState(() => editing?.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const applyTemplate = (tpl: QuickAddTemplate) => {
    setName(tpl.name);
    setDosage(tpl.dosage);
    setCategory(tpl.category);
    setMealRule(tpl.mealRule);
    setTimeSlots([...tpl.timeSlots]);
    setFrequency(tpl.frequency);
    setStockCount(tpl.stockCount != null ? String(tpl.stockCount) : "");
    setLowStockThreshold(
      tpl.lowStockThreshold != null ? String(tpl.lowStockThreshold) : "",
    );
    setError(null);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const toggleSlot = (slot: TimeSlot) => {
    setTimeSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  const toggleCustomDay = (dayIndex: number) => {
    setCustomDays((prev) =>
      prev.includes(dayIndex)
        ? prev.filter((d) => d !== dayIndex)
        : [...prev, dayIndex].sort((a, b) => a - b),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Lütfen bir ad girin.");
      return;
    }
    if (timeSlots.length === 0) {
      setError("En az bir zaman dilimi seçmelisiniz.");
      return;
    }
    if (frequency === "custom" && customDays.length === 0) {
      setError("Seçili günler için en az bir gün işaretleyin.");
      return;
    }

    const parsedStock =
      stockCount.trim() === "" ? null : Math.max(0, Number.parseInt(stockCount, 10));
    const parsedThreshold =
      lowStockThreshold.trim() === ""
        ? null
        : Math.max(0, Number.parseInt(lowStockThreshold, 10));

    if (parsedStock !== null && Number.isNaN(parsedStock)) {
      setError("Kalan stok geçerli bir sayı olmalı.");
      return;
    }
    if (parsedThreshold !== null && Number.isNaN(parsedThreshold)) {
      setError("Uyarı eşiği geçerli bir sayı olmalı.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave(
        {
          name: trimmedName,
          dosage: dosage.trim() || "1 adet",
          category,
          mealRule,
          timeSlots,
          frequency,
          customDays: frequency === "custom" ? customDays : [],
          stockCount: parsedStock,
          lowStockThreshold: parsedThreshold,
          notes: notes.trim(),
        },
        editing?.id,
      );
      onClose();
    } catch {
      setError("Kayıt sırasında bir hata oluştu. Tekrar deneyin.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-label={editing ? "Kaydı düzenle" : "Yeni kayıt ekle"}
      data-testid="medication-drawer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-[480px] flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              {editing ? "Kayıt Düzenle" : "Yeni Kayıt"}
            </p>
            <h2 className="font-display text-lg font-medium text-[var(--ink-primary)]">
              {editing ? editing.name : "İlaç veya Takviye Ekle"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] text-[var(--ink-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-5">
          {!editing && (
            <div className="mb-5 border-b border-[var(--border-hairline)] pb-4">
              <p className="mb-2 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Hızlı Şablonlar
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_ADD_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => applyTemplate(tpl)}
                    data-testid={`quick-chip-${tpl.id}`}
                    className="min-h-[36px] rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-[2px] border-l-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-3 py-2 text-xs text-[var(--ink-primary)]"
            >
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="med-name"
                  className="mb-1 block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
                >
                  Ad *
                </label>
                <input
                  id="med-name"
                  data-testid="med-name-input"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Örn. Omega-3"
                  className="min-h-[44px] w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="med-dosage"
                  className="mb-1 block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
                >
                  Doz
                </label>
                <input
                  id="med-dosage"
                  data-testid="med-dosage-input"
                  type="text"
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  placeholder="Örn. 1 kapsül, 1000 IU"
                  className="min-h-[44px] w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <span className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Kategori
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(CATEGORY_LABELS) as MedicationCategory[]).map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className="min-h-[40px] rounded-[2px] border px-2 text-xs font-medium transition-colors"
                      style={{
                        borderColor: active
                          ? "var(--accent-primary)"
                          : "var(--border-hairline)",
                        backgroundColor: active
                          ? "var(--accent-soft)"
                          : "var(--bg-surface)",
                        color: "var(--ink-primary)",
                      }}
                    >
                      {CATEGORY_LABELS[cat]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Meal rule */}
            <div>
              <span className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Öğün Kuralı
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(MEAL_RULE_LABELS) as MealRule[]).map((rule) => {
                  const active = mealRule === rule;
                  return (
                    <button
                      key={rule}
                      type="button"
                      onClick={() => setMealRule(rule)}
                      className="min-h-[40px] rounded-[2px] border px-2 text-xs font-medium transition-colors"
                      style={{
                        borderColor: active
                          ? "var(--accent-primary)"
                          : "var(--border-hairline)",
                        backgroundColor: active
                          ? "var(--accent-soft)"
                          : "var(--bg-surface)",
                        color: "var(--ink-primary)",
                      }}
                    >
                      {MEAL_RULE_LABELS[rule]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time slots */}
            <div>
              <span className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Zaman Dilimleri *
              </span>
              <div className="flex flex-wrap gap-1.5">
                {TIME_SLOTS_ORDERED.map((slot) => {
                  const active = timeSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => toggleSlot(slot)}
                      data-testid={`slot-toggle-${slot}`}
                      aria-pressed={active}
                      className="min-h-[40px] rounded-[2px] border px-3 text-xs font-medium transition-colors"
                      style={{
                        borderColor: active
                          ? "var(--accent-primary)"
                          : "var(--border-hairline)",
                        backgroundColor: active
                          ? "var(--accent-soft)"
                          : "var(--bg-surface)",
                        color: "var(--ink-primary)",
                      }}
                    >
                      {TIME_SLOT_META[slot].label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Frequency */}
            <div>
              <span className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Sıklık
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(FREQUENCY_LABELS) as Frequency[]).map((freq) => {
                  const active = frequency === freq;
                  return (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => setFrequency(freq)}
                      className="min-h-[40px] rounded-[2px] border px-2.5 text-xs font-medium transition-colors"
                      style={{
                        borderColor: active
                          ? "var(--accent-primary)"
                          : "var(--border-hairline)",
                        backgroundColor: active
                          ? "var(--accent-soft)"
                          : "var(--bg-surface)",
                        color: "var(--ink-primary)",
                      }}
                    >
                      {FREQUENCY_LABELS[freq]}
                    </button>
                  );
                })}
              </div>

              {frequency === "custom" && (
                <div className="mt-2 grid grid-cols-7 gap-1">
                  {WEEKDAY_SHORT.map((label, idx) => {
                    const active = customDays.includes(idx);
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => toggleCustomDay(idx)}
                        aria-pressed={active}
                        className="min-h-[38px] rounded-[2px] border font-mono-tech text-[11px] transition-colors"
                        style={{
                          borderColor: active
                            ? "var(--accent-primary)"
                            : "var(--border-hairline)",
                          backgroundColor: active
                            ? "var(--accent-primary)"
                            : "var(--bg-surface)",
                          color: active ? "var(--accent-ink)" : "var(--ink-muted)",
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Stock */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="med-stock"
                  className="mb-1 block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
                >
                  Kalan Stok
                </label>
                <input
                  id="med-stock"
                  data-testid="med-stock-input"
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={stockCount}
                  onChange={(e) => setStockCount(e.target.value)}
                  placeholder="Boş = takip yok"
                  className="min-h-[44px] w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 font-mono-tech text-sm text-[var(--ink-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="med-threshold"
                  className="mb-1 block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
                >
                  Uyarı Eşiği
                </label>
                <input
                  id="med-threshold"
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(e.target.value)}
                  placeholder="Örn. 7"
                  className="min-h-[44px] w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 font-mono-tech text-sm text-[var(--ink-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label
                htmlFor="med-notes"
                className="mb-1 block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
              >
                Not
              </label>
              <textarea
                id="med-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="İsteğe bağlı hatırlatma notu..."
                className="w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            {editing && (
              <div className="border-t border-[var(--border-hairline)] pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await onArchive(editing);
                      onClose();
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[2px] border border-[var(--border-hairline)] px-3 text-xs text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                  >
                    <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Arşivle</span>
                  </button>

                  {!confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[2px] border border-[var(--border-hairline)] px-3 text-xs text-[var(--ink-muted)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Kalıcı Sil</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="min-h-[40px] rounded-[2px] border border-[var(--border-hairline)] px-2.5 text-xs text-[var(--ink-muted)]"
                      >
                        Vazgeç
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await onDelete(editing);
                          onClose();
                        }}
                        className="min-h-[40px] rounded-[2px] border border-[var(--accent-primary)] bg-[var(--accent-primary)] px-3 text-xs font-medium text-[var(--accent-ink)]"
                      >
                        Evet, Sil
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-end gap-2 border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-[2px] border border-[var(--border-hairline)] px-4 text-xs text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={saving}
              data-testid="med-save-btn"
              className="min-h-[44px] rounded-[2px] border border-[var(--accent-primary)] bg-[var(--accent-primary)] px-5 text-xs font-medium text-[var(--accent-ink)] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Kaydediliyor..." : editing ? "Güncelle" : "Kaydet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
