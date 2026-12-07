import { describe, expect, it } from "vitest";
import {
  addDays,
  computeAdherenceMatrix,
  computeDailySummary,
  computeOverdueItems,
  computeStreak,
  getWeekdayMondayZero,
  isLowStock,
  isMedicationScheduledOnDate,
  isSlotOverdueToday,
} from "../schedule";
import type { DoseLog, Medication } from "../types";

function makeMed(overrides: Partial<Medication> = {}): Medication {
  return {
    id: "med-1",
    name: "Omega-3",
    dosage: "1 kapsül",
    category: "supplement",
    mealRule: "with_food",
    timeSlots: ["morning"],
    frequency: "daily",
    customDays: [],
    stockCount: 30,
    lowStockThreshold: 7,
    notes: "",
    archived: false,
    sortOrder: 0,
    createdAt: "2026-12-01T08:00:00.000Z",
    updatedAt: "2026-12-01T08:00:00.000Z",
    ...overrides,
  };
}

function makeLog(overrides: Partial<DoseLog> = {}): DoseLog {
  return {
    id: "log-1",
    medicationId: "med-1",
    date: "2026-12-08",
    timeSlot: "morning",
    status: "taken",
    takenAt: "2026-12-08T05:30:00.000Z",
    note: "",
    ...overrides,
  };
}

describe("ilactakip schedule logic", () => {
  it("computes Monday=0..Sunday=6 weekdays accurately", () => {
    // 2026-12-07 is Monday
    expect(getWeekdayMondayZero("2026-12-07")).toBe(0);
    // 2026-12-08 is Tuesday
    expect(getWeekdayMondayZero("2026-12-08")).toBe(1);
    // 2026-12-13 is Sunday
    expect(getWeekdayMondayZero("2026-12-13")).toBe(6);
  });

  it("handles daily, weekdays, every_other_day, custom, and archived schedules", () => {
    const daily = makeMed({ frequency: "daily" });
    expect(isMedicationScheduledOnDate(daily, "2026-12-12")).toBe(true);

    const archived = makeMed({ archived: true });
    expect(isMedicationScheduledOnDate(archived, "2026-12-08")).toBe(false);

    const weekdays = makeMed({ frequency: "weekdays" });
    expect(isMedicationScheduledOnDate(weekdays, "2026-12-07")).toBe(true); // Mon
    expect(isMedicationScheduledOnDate(weekdays, "2026-12-12")).toBe(false); // Sat
    expect(isMedicationScheduledOnDate(weekdays, "2026-12-13")).toBe(false); // Sun

    const eod = makeMed({
      frequency: "every_other_day",
      createdAt: "2026-12-01T08:00:00.000Z",
    });
    expect(isMedicationScheduledOnDate(eod, "2026-12-01")).toBe(true);
    expect(isMedicationScheduledOnDate(eod, "2026-12-02")).toBe(false);
    expect(isMedicationScheduledOnDate(eod, "2026-12-03")).toBe(true);

    const custom = makeMed({ frequency: "custom", customDays: [0, 2, 4] });
    expect(isMedicationScheduledOnDate(custom, "2026-12-07")).toBe(true); // Mon
    expect(isMedicationScheduledOnDate(custom, "2026-12-08")).toBe(false); // Tue
    expect(isMedicationScheduledOnDate(custom, "2026-12-09")).toBe(true); // Wed
  });

  it("detects overdue slots on today only and never flags PRN", () => {
    const at1400 = new Date(2026, 11, 8, 14, 0, 0);
    expect(isSlotOverdueToday("morning", "2026-12-08", "2026-12-08", at1400)).toBe(true);
    expect(isSlotOverdueToday("noon", "2026-12-08", "2026-12-08", at1400)).toBe(false);
    expect(isSlotOverdueToday("prn", "2026-12-08", "2026-12-08", at1400)).toBe(false);
    expect(isSlotOverdueToday("morning", "2026-12-07", "2026-12-08", at1400)).toBe(false);

    const meds = [
      makeMed({ id: "m1", timeSlots: ["morning", "evening"] }),
      makeMed({ id: "m2", name: "Magnezyum", timeSlots: ["morning", "prn"] }),
    ];
    const logs = [makeLog({ medicationId: "m1", date: "2026-12-08", timeSlot: "morning" })];
    const overdue = computeOverdueItems(meds, logs, "2026-12-08", at1400);
    expect(overdue).toHaveLength(1);
    expect(overdue[0].medication.id).toBe("m2");
    expect(overdue[0].timeSlot).toBe("morning");
  });

  it("computes daily summary excluding PRN from denominator", () => {
    const meds = [
      makeMed({ id: "m1", timeSlots: ["morning", "evening"] }),
      makeMed({ id: "m2", timeSlots: ["prn"] }),
    ];
    const logs = [
      makeLog({ medicationId: "m1", timeSlot: "morning", status: "taken" }),
      makeLog({ id: "l2", medicationId: "m2", timeSlot: "prn", status: "taken" }),
    ];
    const summary = computeDailySummary(meds, logs, "2026-12-08");
    expect(summary.total).toBe(2);
    expect(summary.taken).toBe(1);
    expect(summary.pending).toBe(1);
    expect(summary.prnTaken).toBe(1);
    expect(summary.percent).toBe(50);
  });

  it("computes consecutive streak without breaking on incomplete today", () => {
    const meds = [makeMed({ id: "med-1", timeSlots: ["morning"] })];
    const today = "2026-12-08";
    const logs: DoseLog[] = [
      makeLog({ id: "l1", date: addDays(today, -1) }),
      makeLog({ id: "l2", date: addDays(today, -2) }),
      makeLog({ id: "l3", date: addDays(today, -3) }),
    ];
    // Today not taken yet -> streak is still 3 from yesterday
    expect(computeStreak(meds, logs, today)).toBe(3);

    // Once today is taken -> streak becomes 4
    logs.push(makeLog({ id: "l0", date: today }));
    expect(computeStreak(meds, logs, today)).toBe(4);
  });

  it("builds a 14-day adherence matrix ending on today", () => {
    const meds = [makeMed({ id: "med-1", timeSlots: ["morning"] })];
    const logs = [makeLog({ date: "2026-12-08" })];
    const matrix = computeAdherenceMatrix(meds, logs, "2026-12-08", 14);
    expect(matrix).toHaveLength(14);
    expect(matrix[13].date).toBe("2026-12-08");
    expect(matrix[13].isToday).toBe(true);
    expect(matrix[13].percent).toBe(100);
    expect(matrix[0].date).toBe("2026-11-25");
    expect(matrix[0].percent).toBe(0);
  });

  it("flags low stock accurately", () => {
    expect(isLowStock(makeMed({ stockCount: 7, lowStockThreshold: 7 }))).toBe(true);
    expect(isLowStock(makeMed({ stockCount: 8, lowStockThreshold: 7 }))).toBe(false);
    expect(isLowStock(makeMed({ stockCount: null, lowStockThreshold: 7 }))).toBe(false);
  });
});
