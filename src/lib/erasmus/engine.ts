export type ChoiceKey = "A" | "B" | "C" | "D";

export type StudyMode = "full" | "rescue" | "final_maintenance";
export type SyncMode = "vps" | "local";

export type StepKey = "warmup" | "study" | "tactic" | "drill";

export interface ErasmusSettings {
  gno4: number; // 2.00..4.00, default 2.50
  afadBonus: boolean; // default true (+10 points)
  targetLangScore: number; // default 65
  sprintStartDate: string; // "2026-12-08"
  examDate: string; // "2027-01-19"
}

export interface DayProgressRecord {
  day: number; // 1..42
  mode: StudyMode;
  steps: Record<StepKey, boolean>;
  resourceTicks: Record<string, boolean>;
  completedAt: string | null;
  updatedAt: string;
}

export interface QuestionAttemptRecord {
  id: string;
  questionId: string;
  section: string;
  selected: ChoiceKey;
  isCorrect: boolean;
  usedHint: boolean;
  sourceMode: "warmup" | "drill" | "studio" | "autopsy" | "mock_40" | "mock_53" | "mock_80";
  day?: number;
  createdAt: string;
}

export interface MistakeEntry {
  questionId: string;
  section: string;
  wrongCount: number;
  masteryStreak: number; // 0 -> 1 -> 2 (resolved at 2 consecutive correct)
  status: "active" | "resolved";
  lastWrongAt: string;
  lastReviewedAt: string | null;
}

export interface MockExamRecord {
  id: string;
  presetId: string;
  presetTitle: string;
  totalQuestions: number;
  correctCount: number;
  estimatedScore: number;
  durationSeconds: number;
  breakdown: Record<string, { correct: number; total: number }>;
  completedAt: string;
}

export interface ErasmusUserState {
  version: 1;
  updatedAt: string;
  settings: ErasmusSettings;
  dayProgress: Record<number, DayProgressRecord>;
  attempts: QuestionAttemptRecord[];
  mistakes: Record<string, MistakeEntry>;
  mockExams: MockExamRecord[];
  bookTicks: Record<string, boolean>;
}

export interface ScoreTelemetry {
  estimatedLangScore: number;
  estimatedCorrectOutOf80: number;
  cefrBand: "A1" | "A2" | "B1" | "B2" | "C1";
  gno100: number;
  placementScore: number;
  aboveThreshold: boolean;
  deltaToTarget: number;
  sampleSize: number;
}

export const DEFAULT_SETTINGS: ErasmusSettings = {
  gno4: 2.5,
  afadBonus: true,
  targetLangScore: 65,
  sprintStartDate: "2026-12-08",
  examDate: "2027-01-19",
};

export function createInitialUserState(): ErasmusUserState {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    settings: { ...DEFAULT_SETTINGS },
    dayProgress: {},
    attempts: [],
    mistakes: {},
    mockExams: [],
    bookTicks: {},
  };
}

export function roundHalfUp(value: number): number {
  return Math.floor(value + 0.5);
}

export function gno4ToYok100(gno4: number): number {
  const clamped = Math.max(0, Math.min(4, Number.isFinite(gno4) ? gno4 : 2.5));
  if (clamped >= 2.0) {
    return Math.round(((clamped * 70 + 20) / 3) * 100) / 100;
  }
  return Math.round(clamped * 26.665 * 100) / 100;
}

export function computeEsoguExamScore(correctCount: number, totalQuestions = 80): number {
  if (totalQuestions <= 0) return 0;
  const scaled80 = (correctCount / totalQuestions) * 80;
  return Math.max(0, Math.min(100, roundHalfUp(scaled80 * 1.25)));
}

export function computePlacementScore(
  langScore: number,
  gno4: number,
  afadBonus: boolean,
): number {
  const gno100 = gno4ToYok100(gno4);
  const raw = 0.5 * langScore + 0.5 * gno100 + (afadBonus ? 10 : 0);
  return Math.round(raw * 100) / 100;
}

export function getCefrBand(score: number): "A1" | "A2" | "B1" | "B2" | "C1" {
  if (score >= 85) return "C1";
  if (score >= 70) return "B2";
  if (score >= 50) return "B1";
  if (score >= 35) return "A2";
  return "A1";
}

/**
 * Estimates current ESOGÜ language score from mock exams + recent attempts,
 * anchored gently to Cem's baseline (36p = 9/25 Cambridge) when sample size is small.
 */
export function computeScoreTelemetry(state: ErasmusUserState): ScoreTelemetry {
  const baselineScore = 36; // 9/25 Cambridge starting point
  const recentAttempts = state.attempts.slice(-80);
  const sampleSize = recentAttempts.length;

  let estimatedLangScore = baselineScore;

  if (state.mockExams.length > 0 && sampleSize > 0) {
    const latestMock = state.mockExams[state.mockExams.length - 1];
    const attemptAcc =
      recentAttempts.filter((a) => a.isCorrect).length / sampleSize;
    const attemptScore = Math.round(attemptAcc * 100);
    estimatedLangScore = roundHalfUp(latestMock.estimatedScore * 0.65 + attemptScore * 0.35);
  } else if (state.mockExams.length > 0) {
    estimatedLangScore = state.mockExams[state.mockExams.length - 1].estimatedScore;
  } else if (sampleSize > 0) {
    const correct = recentAttempts.filter((a) => a.isCorrect).length;
    const rawAccScore = (correct / sampleSize) * 100;
    // Bayesian blend with prior weight = 12 questions at baselineScore
    const priorWeight = 12;
    const blended =
      (baselineScore * priorWeight + rawAccScore * sampleSize) /
      (priorWeight + sampleSize);
    estimatedLangScore = roundHalfUp(blended);
  }

  estimatedLangScore = Math.max(0, Math.min(100, estimatedLangScore));
  const estimatedCorrectOutOf80 = Math.min(80, Math.round(estimatedLangScore / 1.25));
  const gno100 = gno4ToYok100(state.settings.gno4);
  const placementScore = computePlacementScore(
    estimatedLangScore,
    state.settings.gno4,
    state.settings.afadBonus,
  );

  return {
    estimatedLangScore,
    estimatedCorrectOutOf80,
    cefrBand: getCefrBand(estimatedLangScore),
    gno100,
    placementScore,
    aboveThreshold: estimatedLangScore >= 46,
    deltaToTarget: Math.max(0, state.settings.targetLangScore - estimatedLangScore),
    sampleSize,
  };
}

/**
 * Applies a single question attempt and updates the Mistake Autopsy Notebook
 * using the strict 2x consecutive correct mastery rule (0 -> 1 -> 2).
 */
export function recordAttemptInState(
  state: ErasmusUserState,
  input: Omit<QuestionAttemptRecord, "id" | "createdAt">,
  nowIso = new Date().toISOString(),
): ErasmusUserState {
  const attempt: QuestionAttemptRecord = {
    ...input,
    id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: nowIso,
  };

  const nextMistakes = { ...state.mistakes };
  const existing = nextMistakes[input.questionId];

  if (!input.isCorrect) {
    nextMistakes[input.questionId] = {
      questionId: input.questionId,
      section: input.section,
      wrongCount: (existing?.wrongCount ?? 0) + 1,
      masteryStreak: 0,
      status: "active",
      lastWrongAt: nowIso,
      lastReviewedAt: nowIso,
    };
  } else if (existing && existing.status === "active") {
    const nextStreak = existing.masteryStreak + 1;
    nextMistakes[input.questionId] = {
      ...existing,
      masteryStreak: nextStreak,
      status: nextStreak >= 2 ? "resolved" : "active",
      lastReviewedAt: nowIso,
    };
  }

  const nextAttempts = [...state.attempts, attempt].slice(-600);

  return {
    ...state,
    updatedAt: nowIso,
    attempts: nextAttempts,
    mistakes: nextMistakes,
  };
}

export function getActiveMistakes(state: ErasmusUserState): MistakeEntry[] {
  return Object.values(state.mistakes)
    .filter((m) => m.status === "active")
    .sort((a, b) => b.lastWrongAt.localeCompare(a.lastWrongAt));
}

export function getResolvedMistakes(state: ErasmusUserState): MistakeEntry[] {
  return Object.values(state.mistakes)
    .filter((m) => m.status === "resolved")
    .sort((a, b) => (b.lastReviewedAt ?? "").localeCompare(a.lastReviewedAt ?? ""));
}

export function getDayProgress(
  state: ErasmusUserState,
  dayNumber: number,
  defaultMode: StudyMode = "full",
): DayProgressRecord {
  const existing = state.dayProgress[dayNumber];
  if (existing) return existing;
  return {
    day: dayNumber,
    mode: defaultMode,
    steps: { warmup: false, study: false, tactic: false, drill: false },
    resourceTicks: {},
    completedAt: null,
    updatedAt: state.updatedAt,
  };
}

export function updateDayStep(
  state: ErasmusUserState,
  dayNumber: number,
  step: StepKey,
  completed: boolean,
  mode: StudyMode,
  nowIso = new Date().toISOString(),
): ErasmusUserState {
  const current = getDayProgress(state, dayNumber, mode);
  const nextSteps = { ...current.steps, [step]: completed };
  const isRescue = mode === "rescue";
  const allDone = isRescue
    ? nextSteps.warmup && nextSteps.tactic && nextSteps.drill
    : nextSteps.warmup && nextSteps.study && nextSteps.tactic && nextSteps.drill;

  const updated: DayProgressRecord = {
    ...current,
    mode,
    steps: nextSteps,
    completedAt: allDone ? current.completedAt ?? nowIso : null,
    updatedAt: nowIso,
  };

  return {
    ...state,
    updatedAt: nowIso,
    dayProgress: {
      ...state.dayProgress,
      [dayNumber]: updated,
    },
  };
}

export function toggleDayResourceTick(
  state: ErasmusUserState,
  dayNumber: number,
  resourceId: string,
  defaultMode: StudyMode = "full",
  nowIso = new Date().toISOString(),
): ErasmusUserState {
  const current = getDayProgress(state, dayNumber, defaultMode);
  const nextTicks = {
    ...current.resourceTicks,
    [resourceId]: !current.resourceTicks[resourceId],
  };

  return {
    ...state,
    updatedAt: nowIso,
    dayProgress: {
      ...state.dayProgress,
      [dayNumber]: {
        ...current,
        resourceTicks: nextTicks,
        updatedAt: nowIso,
      },
    },
  };
}

export function getTodaySprintDay(
  sprintStartDate = "2026-12-08",
  now = new Date(),
): { currentDay: number; daysUntilExam: number; isFinalsWindow: boolean; todayIso: string } {
  // Format today in Europe/Istanbul if available, fallback to UTC+3
  let todayIso: string;
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Istanbul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);
    const y = parts.find((p) => p.type === "year")?.value ?? "2026";
    const m = parts.find((p) => p.type === "month")?.value ?? "12";
    const d = parts.find((p) => p.type === "day")?.value ?? "08";
    todayIso = `${y}-${m}-${d}`;
  } catch {
    todayIso = now.toISOString().slice(0, 10);
  }

  const startMs = Date.parse(`${sprintStartDate}T00:00:00Z`);
  const todayMs = Date.parse(`${todayIso}T00:00:00Z`);
  const examMs = Date.parse("2027-01-19T00:00:00Z");

  const diffDays = Math.floor((todayMs - startMs) / 86_400_000) + 1;
  const currentDay = Math.max(1, Math.min(42, diffDays));
  const daysUntilExam = Math.max(0, Math.ceil((examMs - todayMs) / 86_400_000));
  const isFinalsWindow = todayIso >= "2027-01-04" && todayIso <= "2027-01-14";

  return { currentDay, daysUntilExam, isFinalsWindow, todayIso };
}

export function computeStreak(state: ErasmusUserState, upToDay: number): number {
  let streak = 0;
  for (let d = upToDay; d >= 1; d--) {
    if (state.dayProgress[d]?.completedAt) {
      streak++;
    } else if (d < upToDay) {
      break;
    }
  }
  return streak;
}

export function validateAndMergeImportedState(
  current: ErasmusUserState,
  raw: unknown,
  mode: "merge" | "replace",
): ErasmusUserState | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<ErasmusUserState>;
  if (candidate.version !== 1 || !candidate.settings) return null;

  const cleanSettings: ErasmusSettings = {
    gno4:
      typeof candidate.settings.gno4 === "number" &&
      candidate.settings.gno4 >= 0 &&
      candidate.settings.gno4 <= 4
        ? candidate.settings.gno4
        : DEFAULT_SETTINGS.gno4,
    afadBonus: Boolean(candidate.settings.afadBonus),
    targetLangScore:
      typeof candidate.settings.targetLangScore === "number"
        ? Math.max(46, Math.min(100, candidate.settings.targetLangScore))
        : DEFAULT_SETTINGS.targetLangScore,
    sprintStartDate:
      typeof candidate.settings.sprintStartDate === "string"
        ? candidate.settings.sprintStartDate
        : DEFAULT_SETTINGS.sprintStartDate,
    examDate:
      typeof candidate.settings.examDate === "string"
        ? candidate.settings.examDate
        : DEFAULT_SETTINGS.examDate,
  };

  const incoming: ErasmusUserState = {
    version: 1,
    updatedAt: new Date().toISOString(),
    settings: cleanSettings,
    dayProgress:
      candidate.dayProgress && typeof candidate.dayProgress === "object"
        ? candidate.dayProgress
        : {},
    attempts: Array.isArray(candidate.attempts) ? candidate.attempts.slice(-600) : [],
    mistakes:
      candidate.mistakes && typeof candidate.mistakes === "object"
        ? candidate.mistakes
        : {},
    mockExams: Array.isArray(candidate.mockExams) ? candidate.mockExams : [],
    bookTicks:
      candidate.bookTicks && typeof candidate.bookTicks === "object"
        ? candidate.bookTicks
        : {},
  };

  if (mode === "replace") return incoming;

  const seenAttemptIds = new Set(current.attempts.map((a) => a.id));
  const mergedAttempts = [
    ...current.attempts,
    ...incoming.attempts.filter((a) => !seenAttemptIds.has(a.id)),
  ].slice(-600);

  const seenMockIds = new Set(current.mockExams.map((m) => m.id));
  const mergedMocks = [
    ...current.mockExams,
    ...incoming.mockExams.filter((m) => !seenMockIds.has(m.id)),
  ];

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    settings: incoming.settings,
    dayProgress: { ...current.dayProgress, ...incoming.dayProgress },
    attempts: mergedAttempts,
    mistakes: { ...current.mistakes, ...incoming.mistakes },
    mockExams: mergedMocks,
    bookTicks: { ...current.bookTicks, ...incoming.bookTicks },
  };
}
