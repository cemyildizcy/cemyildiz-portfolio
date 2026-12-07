export type TimeSlot = "morning" | "noon" | "evening" | "night" | "prn";

export type MealRule = "empty" | "with_food" | "any";

export type MedicationCategory = "vitamin" | "supplement" | "medication";

export type Frequency = "daily" | "every_other_day" | "weekdays" | "custom";

export type DoseStatus = "taken" | "skipped" | "pending";

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  category: MedicationCategory;
  mealRule: MealRule;
  timeSlots: TimeSlot[];
  frequency: Frequency;
  /** 0 = Pazartesi .. 6 = Pazar */
  customDays: number[];
  stockCount: number | null;
  lowStockThreshold: number | null;
  notes: string;
  archived: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface MedicationInput {
  name: string;
  dosage: string;
  category: MedicationCategory;
  mealRule: MealRule;
  timeSlots: TimeSlot[];
  frequency: Frequency;
  customDays: number[];
  stockCount: number | null;
  lowStockThreshold: number | null;
  notes: string;
  archived?: boolean;
  sortOrder?: number;
}

export interface DoseLog {
  id: string;
  medicationId: string;
  date: string; // YYYY-MM-DD
  timeSlot: TimeSlot;
  status: "taken" | "skipped";
  takenAt: string; // ISO UTC
  note: string;
}

export interface AuthStatus {
  initialized: boolean;
  authenticated: boolean;
  lockedUntil: number | null;
}

export interface StateResponse {
  medications: Medication[];
  logs: DoseLog[];
  serverDate: string;
}

export interface ExportPayload {
  version: number;
  exportedAt: string;
  medications: Medication[];
  logs: DoseLog[];
}

export type SyncMode = "vps" | "local";

export interface QuickAddTemplate {
  id: string;
  label: string;
  name: string;
  dosage: string;
  category: MedicationCategory;
  mealRule: MealRule;
  timeSlots: TimeSlot[];
  frequency: Frequency;
  stockCount: number | null;
  lowStockThreshold: number | null;
}

/**
 * Yalnızca genel takviye şablonları — kişisel reçeteli ilaç adı içermez.
 */
export const QUICK_ADD_TEMPLATES: QuickAddTemplate[] = [
  {
    id: "omega-3",
    label: "Omega-3",
    name: "Omega-3",
    dosage: "1 kapsül",
    category: "supplement",
    mealRule: "with_food",
    timeSlots: ["morning"],
    frequency: "daily",
    stockCount: 60,
    lowStockThreshold: 7,
  },
  {
    id: "magnezyum",
    label: "Magnezyum",
    name: "Magnezyum",
    dosage: "1 tablet",
    category: "supplement",
    mealRule: "with_food",
    timeSlots: ["night"],
    frequency: "daily",
    stockCount: 60,
    lowStockThreshold: 7,
  },
  {
    id: "d3",
    label: "D3 Vitamini",
    name: "D3 Vitamini",
    dosage: "1 damla",
    category: "vitamin",
    mealRule: "with_food",
    timeSlots: ["morning"],
    frequency: "daily",
    stockCount: 30,
    lowStockThreshold: 5,
  },
  {
    id: "b12",
    label: "B12",
    name: "B12",
    dosage: "1 tablet",
    category: "vitamin",
    mealRule: "empty",
    timeSlots: ["morning"],
    frequency: "daily",
    stockCount: 30,
    lowStockThreshold: 5,
  },
  {
    id: "cinko",
    label: "Çinko",
    name: "Çinko",
    dosage: "1 tablet",
    category: "supplement",
    mealRule: "with_food",
    timeSlots: ["evening"],
    frequency: "daily",
    stockCount: 60,
    lowStockThreshold: 7,
  },
  {
    id: "kreatin",
    label: "Kreatin",
    name: "Kreatin",
    dosage: "5 g (1 ölçek)",
    category: "supplement",
    mealRule: "any",
    timeSlots: ["noon"],
    frequency: "daily",
    stockCount: 60,
    lowStockThreshold: 7,
  },
  {
    id: "ozel-ilac",
    label: "Özel İlaç",
    name: "",
    dosage: "1 tablet",
    category: "medication",
    mealRule: "any",
    timeSlots: ["morning"],
    frequency: "daily",
    stockCount: 30,
    lowStockThreshold: 5,
  },
];

export const TIME_SLOT_META: Record<
  TimeSlot,
  { label: string; range: string; order: number }
> = {
  morning: { label: "Sabah", range: "06:00 – 12:00", order: 0 },
  noon: { label: "Öğle", range: "12:00 – 17:00", order: 1 },
  evening: { label: "Akşam", range: "17:00 – 22:00", order: 2 },
  night: { label: "Gece", range: "22:00 – 02:00", order: 3 },
  prn: { label: "Gerektiğinde", range: "İhtiyaç halinde", order: 4 },
};

export const TIME_SLOTS_ORDERED: TimeSlot[] = [
  "morning",
  "noon",
  "evening",
  "night",
  "prn",
];

export const MEAL_RULE_LABELS: Record<MealRule, string> = {
  empty: "Aç karnına",
  with_food: "Tok karnına",
  any: "Fark etmez",
};

export const MEAL_RULE_SHORT: Record<MealRule, string> = {
  empty: "Aç",
  with_food: "Tok",
  any: "Fark etmez",
};

export const CATEGORY_LABELS: Record<MedicationCategory, string> = {
  vitamin: "Vitamin",
  supplement: "Takviye",
  medication: "İlaç",
};

export const FREQUENCY_LABELS: Record<Frequency, string> = {
  daily: "Her gün",
  every_other_day: "Gün aşırı",
  weekdays: "Hafta içi",
  custom: "Seçili günler",
};

export const WEEKDAY_SHORT: string[] = [
  "Pzt",
  "Sal",
  "Çar",
  "Per",
  "Cum",
  "Cmt",
  "Paz",
];
