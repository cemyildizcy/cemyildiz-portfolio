export type ChoiceKey = "A" | "B" | "C" | "D";

export type StudyMode = "full" | "rescue" | "final_maintenance";
export type SyncMode = "vps" | "local";

export type StepKey = "warmup" | "study" | "tactic" | "drill";
export type VocabRating = "again" | "hard" | "good";
export type CefrBand = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export const AUTOPSY_LOCK_MS = 24 * 60 * 60 * 1000;

export interface ErasmusSettings {
  gno4: number; // 2.00..4.00, default 2.50
  afadBonus: boolean; // default true (+10 points)
  targetLangScore: number; // default 65
  sprintStartDate: string; // YYYY-MM-DD local date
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
  selected: ChoiceKey | null;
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
  masteryStreak: number; // 0 -> 1 (24h lock) -> 2 (resolved)
  status: "active" | "resolved";
  lastWrongAt: string;
  lastReviewedAt: string | null;
  nextReviewAt?: string | null;
}

export interface VocabCard {
  id: string;
  term: string;
  tr: string;
  category: string;
  level: string;
  day: number;
  examTip: string;
  exampleEn: string;
  exampleTr: string;
}

export interface VocabProgressEntry {
  cardId: string;
  intervalMinutes: number; // 10 (again) | 1440 (hard 1d) | 4320 (good 3d) | 10080 (good 7d)
  reps: number;
  lapses: number;
  nextReviewAt: string;
  lastReviewedAt: string;
  lastRating: VocabRating;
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
  vocabProgress: Record<string, VocabProgressEntry>;
}

export interface ScoreTelemetry {
  estimatedLangScore: number;
  estimatedCorrectOutOf80: number;
  cefrBand: CefrBand;
  gno100: number;
  placementScore: number;
  aboveThreshold: boolean;
  deltaToTarget: number;
  sampleSize: number;
}

export interface WeakSectionStat {
  section: string;
  correct: number;
  total: number;
  accuracyPct: number;
}

export function getLocalTodayIso(now = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Istanbul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);
    const y = parts.find((p) => p.type === "year")?.value;
    const m = parts.find((p) => p.type === "month")?.value;
    const d = parts.find((p) => p.type === "day")?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback below
  }
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const DEFAULT_SETTINGS: ErasmusSettings = {
  gno4: 2.5,
  afadBonus: true,
  targetLangScore: 65,
  sprintStartDate: getLocalTodayIso(),
  examDate: "2027-01-19",
};

export function createInitialUserState(): ErasmusUserState {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    settings: { ...DEFAULT_SETTINGS, sprintStartDate: getLocalTodayIso() },
    dayProgress: {},
    attempts: [],
    mistakes: {},
    mockExams: [],
    bookTicks: {},
    vocabProgress: {},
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

export function getCefrBand(score: number): CefrBand {
  if (score >= 96) return "C2";
  if (score >= 76) return "C1";
  if (score >= 61) return "B2";
  if (score >= 46) return "B1";
  if (score >= 31) return "A2";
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
 * using the time-gated 2x consecutive correct SRS rule:
 * - Wrong (or blank in mock): streak = 0, status = active, immediately due.
 * - 1st correct: streak = 1, status = active, locked for 24h (nextReviewAt = +24h).
 * - 2nd correct after >=24h: streak = 2, status = resolved.
 * - Solving again before nextReviewAt does NOT bypass the 24h lock.
 */
export function recordAttemptInState(
  state: ErasmusUserState,
  input: Omit<QuestionAttemptRecord, "id" | "createdAt">,
  nowIso = new Date().toISOString(),
): ErasmusUserState {
  const nowMs = Date.parse(nowIso);
  const safeNowMs = Number.isFinite(nowMs) ? nowMs : Date.now();

  const attempt: QuestionAttemptRecord = {
    ...input,
    id: `att_${safeNowMs}_${Math.random().toString(36).slice(2, 7)}`,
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
      nextReviewAt: nowIso,
    };
  } else if (existing && existing.status === "active") {
    if (existing.masteryStreak === 0) {
      nextMistakes[input.questionId] = {
        ...existing,
        masteryStreak: 1,
        status: "active",
        lastReviewedAt: nowIso,
        nextReviewAt: new Date(safeNowMs + AUTOPSY_LOCK_MS).toISOString(),
      };
    } else {
      const dueMs = existing.nextReviewAt ? Date.parse(existing.nextReviewAt) : 0;
      const isDue = !existing.nextReviewAt || !Number.isFinite(dueMs) || safeNowMs >= dueMs;
      if (isDue) {
        const nextStreak = existing.masteryStreak + 1;
        nextMistakes[input.questionId] = {
          ...existing,
          masteryStreak: nextStreak,
          status: nextStreak >= 2 ? "resolved" : "active",
          lastReviewedAt: nowIso,
          nextReviewAt: nextStreak >= 2 ? null : new Date(safeNowMs + AUTOPSY_LOCK_MS).toISOString(),
        };
      } else {
        // Early practice before 24h lock expires: record review timestamp, keep lock intact
        nextMistakes[input.questionId] = {
          ...existing,
          lastReviewedAt: nowIso,
        };
      }
    }
  }

  const nextAttempts = [...state.attempts, attempt].slice(-600);

  return {
    ...state,
    updatedAt: nowIso,
    attempts: nextAttempts,
    mistakes: nextMistakes,
  };
}

export function isMistakeDue(
  entry: MistakeEntry,
  nowIso = new Date().toISOString(),
): boolean {
  if (entry.status !== "active") return false;
  if (!entry.nextReviewAt) return true;
  const dueMs = Date.parse(entry.nextReviewAt);
  const nowMs = Date.parse(nowIso);
  if (!Number.isFinite(dueMs) || !Number.isFinite(nowMs)) return true;
  return nowMs >= dueMs;
}

export function getActiveMistakes(state: ErasmusUserState): MistakeEntry[] {
  return Object.values(state.mistakes)
    .filter((m) => m.status === "active")
    .sort((a, b) => b.lastWrongAt.localeCompare(a.lastWrongAt));
}

export function getDueMistakes(
  state: ErasmusUserState,
  nowIso = new Date().toISOString(),
): MistakeEntry[] {
  return getActiveMistakes(state).filter((m) => isMistakeDue(m, nowIso));
}

export function getLockedMistakes(
  state: ErasmusUserState,
  nowIso = new Date().toISOString(),
): MistakeEntry[] {
  return getActiveMistakes(state).filter((m) => !isMistakeDue(m, nowIso));
}

export function getResolvedMistakes(state: ErasmusUserState): MistakeEntry[] {
  return Object.values(state.mistakes)
    .filter((m) => m.status === "resolved")
    .sort((a, b) => (b.lastReviewedAt ?? "").localeCompare(a.lastReviewedAt ?? ""));
}

/**
 * Computes weakest exam sections from state.attempts (lowest accuracy first).
 */
export function computeWeakSections(
  attempts: QuestionAttemptRecord[],
  limit = 3,
): WeakSectionStat[] {
  const bySection = new Map<string, { correct: number; total: number }>();
  for (const att of attempts) {
    if (!att.section) continue;
    const cur = bySection.get(att.section) ?? { correct: 0, total: 0 };
    cur.total += 1;
    if (att.isCorrect) cur.correct += 1;
    bySection.set(att.section, cur);
  }

  const stats: WeakSectionStat[] = [];
  for (const [section, { correct, total }] of bySection.entries()) {
    if (total === 0) continue;
    stats.push({
      section,
      correct,
      total,
      accuracyPct: Math.round((correct / total) * 100),
    });
  }

  return stats
    .sort((a, b) => a.accuracyPct - b.accuracyPct || b.total - a.total)
    .slice(0, limit);
}

/**
 * Updates SRS scheduling for a vocabulary / connector flashcard:
 * - again (Bilmiyorum): 10 minutes
 * - hard (Zorlandım): 1 day (1440 min)
 * - good (Biliyorum): 3 days (4320 min) -> 7 days (10080 min)
 */
export function reviewVocabCardInState(
  state: ErasmusUserState,
  cardId: string,
  rating: VocabRating,
  nowIso = new Date().toISOString(),
): ErasmusUserState {
  const nowMs = Date.parse(nowIso);
  const safeNowMs = Number.isFinite(nowMs) ? nowMs : Date.now();
  const prev = state.vocabProgress[cardId];

  let intervalMinutes: number;
  let reps: number;
  let lapses = prev?.lapses ?? 0;

  if (rating === "again") {
    intervalMinutes = 10;
    reps = 0;
    lapses += 1;
  } else if (rating === "hard") {
    intervalMinutes = 1440; // 1 day
    reps = Math.max(1, prev?.reps ?? 0);
  } else {
    // good: 3 days -> 7 days
    if (!prev || prev.reps === 0 || prev.intervalMinutes < 4320) {
      intervalMinutes = 4320; // 3 days
    } else {
      intervalMinutes = 10080; // 7 days
    }
    reps = (prev?.reps ?? 0) + 1;
  }

  const entry: VocabProgressEntry = {
    cardId,
    intervalMinutes,
    reps,
    lapses,
    nextReviewAt: new Date(safeNowMs + intervalMinutes * 60_000).toISOString(),
    lastReviewedAt: nowIso,
    lastRating: rating,
  };

  return {
    ...state,
    updatedAt: nowIso,
    vocabProgress: {
      ...state.vocabProgress,
      [cardId]: entry,
    },
  };
}

export function isVocabCardDue(
  entry: VocabProgressEntry | undefined,
  nowIso = new Date().toISOString(),
): boolean {
  if (!entry) return true;
  const dueMs = Date.parse(entry.nextReviewAt);
  const nowMs = Date.parse(nowIso);
  if (!Number.isFinite(dueMs) || !Number.isFinite(nowMs)) return true;
  return nowMs >= dueMs;
}

export function getDailyVocabCards(
  deck: VocabCard[],
  vocabProgress: Record<string, VocabProgressEntry>,
  dayNumber: number,
  limit = 8,
  nowIso = new Date().toISOString(),
): VocabCard[] {
  if (deck.length === 0) return [];
  const selected: VocabCard[] = [];
  const used = new Set<string>();

  // 1) Due cards from earlier reviews (highest priority)
  const reviewedDue = deck.filter((c) => {
    const p = vocabProgress[c.id];
    return Boolean(p) && isVocabCardDue(p, nowIso);
  });
  for (const c of reviewedDue) {
    if (selected.length >= limit) break;
    selected.push(c);
    used.add(c.id);
  }

  // 2) Unseen cards assigned to today (or closest day <= today)
  const todayCards = deck.filter(
    (c) => !used.has(c.id) && c.day === dayNumber && !vocabProgress[c.id],
  );
  for (const c of todayCards) {
    if (selected.length >= limit) break;
    selected.push(c);
    used.add(c.id);
  }

  // 3) Fill remaining slots up to limit with nearest unseen cards
  if (selected.length < limit) {
    const unseen = deck
      .filter((c) => !used.has(c.id) && !vocabProgress[c.id])
      .sort((a, b) => Math.abs(a.day - dayNumber) - Math.abs(b.day - dayNumber));
    for (const c of unseen) {
      if (selected.length >= limit) break;
      selected.push(c);
      used.add(c.id);
    }
  }

  // 4) If everything has been seen, include today's cards for quick refresh
  if (selected.length === 0) {
    return deck.filter((c) => c.day === dayNumber).slice(0, limit);
  }

  return selected;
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
  sprintStartDate = getLocalTodayIso(),
  now = new Date(),
): { currentDay: number; daysUntilExam: number; isFinalsWindow: boolean; todayIso: string } {
  const todayIso = getLocalTodayIso(now);

  const startMs = Date.parse(`${sprintStartDate}T00:00:00Z`);
  const todayMs = Date.parse(`${todayIso}T00:00:00Z`);
  const examMs = Date.parse("2027-01-19T00:00:00Z");

  const safeStartMs = Number.isFinite(startMs) ? startMs : todayMs;
  const diffDays = Math.floor((todayMs - safeStartMs) / 86_400_000) + 1;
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

function mergeDayProgressRecord(
  a: DayProgressRecord | undefined,
  b: DayProgressRecord | undefined,
): DayProgressRecord {
  if (!a) return b!;
  if (!b) return a;

  const mergedSteps: Record<StepKey, boolean> = {
    warmup: Boolean(a.steps.warmup || b.steps.warmup),
    study: Boolean(a.steps.study || b.steps.study),
    tactic: Boolean(a.steps.tactic || b.steps.tactic),
    drill: Boolean(a.steps.drill || b.steps.drill),
  };

  const mergedTicks: Record<string, boolean> = { ...a.resourceTicks };
  for (const [k, v] of Object.entries(b.resourceTicks)) {
    mergedTicks[k] = Boolean(mergedTicks[k] || v);
  }

  const mode: StudyMode =
    a.mode === "full" || b.mode === "full"
      ? "full"
      : b.updatedAt >= a.updatedAt
        ? b.mode
        : a.mode;

  const isRescue = mode === "rescue";
  const allDone = isRescue
    ? mergedSteps.warmup && mergedSteps.tactic && mergedSteps.drill
    : mergedSteps.warmup && mergedSteps.study && mergedSteps.tactic && mergedSteps.drill;

  const completedCandidates = [a.completedAt, b.completedAt].filter(
    (x): x is string => Boolean(x),
  );
  const completedAt =
    completedCandidates.length > 0
      ? completedCandidates.sort()[0]
      : allDone
        ? (b.updatedAt >= a.updatedAt ? b.updatedAt : a.updatedAt)
        : null;

  return {
    day: a.day,
    mode,
    steps: mergedSteps,
    resourceTicks: mergedTicks,
    completedAt,
    updatedAt: b.updatedAt >= a.updatedAt ? b.updatedAt : a.updatedAt,
  };
}

/**
 * Losslessly merges local and remote/incoming ErasmusUserState objects:
 * - Attempts & mock exams are deduplicated by id and sorted chronologically
 * - Day progress merges completed steps & resource ticks with logical OR
 * - Mistakes (Otopsi) keep max wrongCount and newer review state
 * - Vocab SRS progress keeps newer review state per card
 * - Book ticks merge with logical OR
 */
export function mergeUserStates(
  local: ErasmusUserState,
  remote: ErasmusUserState,
  nowIso = new Date().toISOString(),
): ErasmusUserState {
  const attemptMap = new Map<string, QuestionAttemptRecord>();
  for (const a of local.attempts) attemptMap.set(a.id, a);
  for (const a of remote.attempts) {
    if (!attemptMap.has(a.id)) attemptMap.set(a.id, a);
  }
  const mergedAttempts = Array.from(attemptMap.values())
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .slice(-600);

  const mockMap = new Map<string, MockExamRecord>();
  for (const m of local.mockExams) mockMap.set(m.id, m);
  for (const m of remote.mockExams) {
    if (!mockMap.has(m.id)) mockMap.set(m.id, m);
  }
  const mergedMocks = Array.from(mockMap.values()).sort((a, b) =>
    a.completedAt.localeCompare(b.completedAt),
  );

  const mergedDayProgress: Record<number, DayProgressRecord> = {};
  const dayKeys = new Set<number>([
    ...Object.keys(local.dayProgress).map(Number),
    ...Object.keys(remote.dayProgress).map(Number),
  ]);
  for (const d of dayKeys) {
    if (!Number.isFinite(d)) continue;
    mergedDayProgress[d] = mergeDayProgressRecord(
      local.dayProgress[d],
      remote.dayProgress[d],
    );
  }

  const mergedMistakes: Record<string, MistakeEntry> = { ...local.mistakes };
  for (const [qId, rem] of Object.entries(remote.mistakes)) {
    const loc = mergedMistakes[qId];
    if (!loc) {
      mergedMistakes[qId] = rem;
      continue;
    }
    const locTs = loc.lastReviewedAt ?? loc.lastWrongAt;
    const remTs = rem.lastReviewedAt ?? rem.lastWrongAt;
    const newer = remTs >= locTs ? rem : loc;
    mergedMistakes[qId] = {
      ...newer,
      wrongCount: Math.max(loc.wrongCount, rem.wrongCount),
    };
  }

  const mergedBookTicks: Record<string, boolean> = { ...local.bookTicks };
  for (const [k, v] of Object.entries(remote.bookTicks)) {
    mergedBookTicks[k] = Boolean(mergedBookTicks[k] || v);
  }

  const mergedVocab: Record<string, VocabProgressEntry> = {
    ...(local.vocabProgress ?? {}),
  };
  for (const [cardId, rem] of Object.entries(remote.vocabProgress ?? {})) {
    const loc = mergedVocab[cardId];
    if (!loc || rem.lastReviewedAt >= loc.lastReviewedAt) {
      mergedVocab[cardId] = rem;
    }
  }

  const settings =
    remote.updatedAt && local.updatedAt && remote.updatedAt >= local.updatedAt
      ? remote.settings
      : local.settings;

  return {
    version: 1,
    updatedAt: nowIso,
    settings,
    dayProgress: mergedDayProgress,
    attempts: mergedAttempts,
    mistakes: mergedMistakes,
    mockExams: mergedMocks,
    bookTicks: mergedBookTicks,
    vocabProgress: mergedVocab,
  };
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
        : getLocalTodayIso(),
    examDate:
      typeof candidate.settings.examDate === "string"
        ? candidate.settings.examDate
        : DEFAULT_SETTINGS.examDate,
  };

  const incoming: ErasmusUserState = {
    version: 1,
    updatedAt:
      typeof candidate.updatedAt === "string"
        ? candidate.updatedAt
        : new Date().toISOString(),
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
    vocabProgress:
      candidate.vocabProgress && typeof candidate.vocabProgress === "object"
        ? candidate.vocabProgress
        : {},
  };

  if (mode === "replace") return incoming;

  return mergeUserStates(current, incoming);
}
