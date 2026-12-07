import type { DoseLog, Medication, TimeSlot } from "./types";

const TURKISH_MONTHS = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

const TURKISH_DAYS = [
  "Pazar",
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
  "Cumartesi",
];

export function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseDateUTC(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}

export function addDays(dateStr: string, delta: number): string {
  const dt = parseDateUTC(dateStr);
  dt.setUTCDate(dt.getUTCDate() + delta);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function diffDays(fromDateStr: string, toDateStr: string): number {
  const a = parseDateUTC(fromDateStr).getTime();
  const b = parseDateUTC(toDateStr).getTime();
  return Math.round((b - a) / 86400000);
}

/**
 * Returns 0 = Pazartesi .. 6 = Pazar
 */
export function getWeekdayMondayZero(dateStr: string): number {
  const utcDay = parseDateUTC(dateStr).getUTCDay(); // 0=Sun..6=Sat
  return (utcDay + 6) % 7;
}

export function formatTurkishDate(dateStr: string): string {
  const dt = parseDateUTC(dateStr);
  const day = dt.getUTCDate();
  const month = TURKISH_MONTHS[dt.getUTCMonth()] ?? "";
  const weekday = TURKISH_DAYS[dt.getUTCDay()] ?? "";
  return `${day} ${month} ${weekday}`;
}

export function formatShortTurkishDate(dateStr: string): string {
  const dt = parseDateUTC(dateStr);
  const day = dt.getUTCDate();
  const month = TURKISH_MONTHS[dt.getUTCMonth()] ?? "";
  return `${day} ${month.slice(0, 3)}`;
}

export function formatTakenTime(isoStr: string): string {
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return "";
  const hh = String(dt.getHours()).padStart(2, "0");
  const mm = String(dt.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function getLastNDates(endDateStr: string, count: number): string[] {
  const dates: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    dates.push(addDays(endDateStr, -i));
  }
  return dates;
}

export function isMedicationScheduledOnDate(med: Medication, dateStr: string): boolean {
  if (med.archived) return false;
  if (!med.timeSlots || med.timeSlots.length === 0) return false;

  switch (med.frequency) {
    case "daily":
      return true;
    case "weekdays": {
      const wd = getWeekdayMondayZero(dateStr);
      return wd >= 0 && wd <= 4;
    }
    case "every_other_day": {
      const anchor =
        med.createdAt && /^\d{4}-\d{2}-\d{2}/.test(med.createdAt)
          ? med.createdAt.slice(0, 10)
          : "2026-01-01";
      const delta = diffDays(anchor, dateStr);
      return Math.abs(delta) % 2 === 0;
    }
    case "custom": {
      const wd = getWeekdayMondayZero(dateStr);
      return Array.isArray(med.customDays) && med.customDays.includes(wd);
    }
    default:
      return true;
  }
}

export function makeLogKey(medicationId: string, date: string, timeSlot: TimeSlot): string {
  return `${medicationId}::${date}::${timeSlot}`;
}

export function indexLogs(logs: DoseLog[]): Map<string, DoseLog> {
  const map = new Map<string, DoseLog>();
  for (const log of logs) {
    map.set(makeLogKey(log.medicationId, log.date, log.timeSlot), log);
  }
  return map;
}

/**
 * Returns true if a scheduled time slot on `dateStr` is past its expected window.
 * Only applies to `todayStr` (PRN is never overdue; future dates are never overdue).
 */
export function isSlotOverdueToday(
  slot: TimeSlot,
  dateStr: string,
  todayStr: string,
  now: Date,
): boolean {
  if (slot === "prn") return false;
  if (dateStr !== todayStr) return false;

  const hour = now.getHours();
  if (slot === "morning") return hour >= 12;
  if (slot === "noon") return hour >= 17;
  if (slot === "evening") return hour >= 22;
  return false;
}

export interface DailySummary {
  total: number;
  taken: number;
  skipped: number;
  pending: number;
  prnTaken: number;
  ratio: number;
  percent: number;
}

export function computeDailySummary(
  meds: Medication[],
  logs: DoseLog[],
  dateStr: string,
): DailySummary {
  const logMap = indexLogs(logs);
  let total = 0;
  let taken = 0;
  let skipped = 0;
  let prnTaken = 0;

  for (const med of meds) {
    if (!isMedicationScheduledOnDate(med, dateStr)) continue;
    for (const slot of med.timeSlots) {
      const log = logMap.get(makeLogKey(med.id, dateStr, slot));
      if (slot === "prn") {
        if (log?.status === "taken") prnTaken += 1;
        continue;
      }
      total += 1;
      if (log?.status === "taken") {
        taken += 1;
      } else if (log?.status === "skipped") {
        skipped += 1;
      }
    }
  }

  const pending = Math.max(0, total - taken - skipped);
  const ratio = total > 0 ? taken / total : 0;
  const percent = total > 0 ? Math.round(ratio * 100) : 0;

  return { total, taken, skipped, pending, prnTaken, ratio, percent };
}

export interface OverdueItem {
  medication: Medication;
  timeSlot: TimeSlot;
}

export function computeOverdueItems(
  meds: Medication[],
  logs: DoseLog[],
  todayStr: string,
  now: Date,
): OverdueItem[] {
  const logMap = indexLogs(logs);
  const items: OverdueItem[] = [];

  for (const med of meds) {
    if (!isMedicationScheduledOnDate(med, todayStr)) continue;
    for (const slot of med.timeSlots) {
      if (!isSlotOverdueToday(slot, todayStr, todayStr, now)) continue;
      const log = logMap.get(makeLogKey(med.id, todayStr, slot));
      if (!log) {
        items.push({ medication: med, timeSlot: slot });
      }
    }
  }

  return items;
}

/**
 * Consecutive days with 100% scheduled completion.
 * If today has scheduled items and is not yet complete, starts counting from yesterday
 * so an ongoing day doesn't prematurely zero out an active streak.
 */
export function computeStreak(
  meds: Medication[],
  logs: DoseLog[],
  todayStr: string,
  maxDays = 60,
): number {
  const todaySummary = computeDailySummary(meds, logs, todayStr);
  let streak = 0;
  let cursor = todayStr;

  if (todaySummary.total > 0 && todaySummary.taken === todaySummary.total) {
    streak = 1;
    cursor = addDays(todayStr, -1);
  } else {
    cursor = addDays(todayStr, -1);
  }

  for (let i = 0; i < maxDays; i++) {
    const summary = computeDailySummary(meds, logs, cursor);
    if (summary.total === 0) {
      // No scheduled items on this day — don't break, don't increment
      cursor = addDays(cursor, -1);
      continue;
    }
    if (summary.taken === summary.total) {
      streak += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }

  return streak;
}

export interface AdherenceDay {
  date: string;
  dayNum: string;
  shortLabel: string;
  taken: number;
  total: number;
  ratio: number;
  percent: number;
  isToday: boolean;
}

export function computeAdherenceMatrix(
  meds: Medication[],
  logs: DoseLog[],
  todayStr: string,
  days = 14,
): AdherenceDay[] {
  const dates = getLastNDates(todayStr, days);
  return dates.map((date) => {
    const summary = computeDailySummary(meds, logs, date);
    return {
      date,
      dayNum: date.slice(8, 10),
      shortLabel: formatShortTurkishDate(date),
      taken: summary.taken,
      total: summary.total,
      ratio: summary.ratio,
      percent: summary.percent,
      isToday: date === todayStr,
    };
  });
}

export function isLowStock(med: Medication): boolean {
  if (med.stockCount == null || med.lowStockThreshold == null) return false;
  return med.stockCount <= med.lowStockThreshold;
}
