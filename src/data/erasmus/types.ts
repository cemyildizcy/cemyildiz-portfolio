export type ChoiceKey = "A" | "B" | "C" | "D";

export type ErasmusSection =
  | "cloze_test"
  | "reading_comprehension"
  | "closest_meaning"
  | "situation"
  | "sentence_completion"
  | "dialogue_completion"
  | "paragraph_completion"
  | "translation_en_to_tr"
  | "translation_tr_to_en"
  | "irrelevant_sentence";

export type QuestionSourceTag =
  | "esogu_2024"
  | "esogu_2020"
  | "esogu_2018"
  | "esogu_2017"
  | "hakkari_erasmus"
  | "adapted_tr_exam"
  | "topic_ladder";

export type QuestionDifficulty = 1 | 2 | 3 | 4;

export interface ErasmusTopicGroup {
  slug: string;
  labelTr: string;
  totalCount: number;
  officialCount: number;
  difficultyCounts: Record<QuestionDifficulty, number>;
  questions: ErasmusQuestion[];
}

export interface TopicGuideExample {
  en: string;
  tr: string;
}

export interface TopicGuide {
  id: string;
  title: string;
  coreRule: string;
  summary: string;
  examples: [TopicGuideExample, TopicGuideExample];
  commonTrap: string;
}

export interface ErasmusQuestion {
  id: string;
  section: ErasmusSection;
  sectionLabelTr: string;
  source: string;
  source_tag: QuestionSourceTag;
  year: number | null;
  passage?: string;
  stem: string;
  options: Record<ChoiceKey, string>;
  answer: ChoiceKey;
  tactic_hint_tr: string;
  explanation_tr: string;
  subtopic?: string;
  topic: string;
  topicLabelTr: string;
  topicGuideId?: string;
  difficulty: QuestionDifficulty;
  isOfficialPast: boolean;
}

export type DayMode = "normal" | "finals" | "mock";

export type MockExamPresetId =
  | "esogu_2024"
  | "esogu_2018"
  | "esogu_2020"
  | "esogu_2017"
  | "karma_80"
  | "half_40"
  | "core_53";

export interface MockExamPreset {
  id: MockExamPresetId;
  title: string;
  subtitle: string;
  questionCount: number;
  durationMinutes: number;
  description: string;
}

export interface DayVideoItem {
  title: string;
  url: string;
  durationMin: number;
  watchNote?: string;
}

export type ImmersionContext = "sleep" | "commute" | "anytime";

export type ImmersionCefrLevel = CefrBand | "B1+";

export interface DayImmersionItem {
  id: string;
  videoId: string;
  title: string;
  channel: string;
  url: string;
  durationMin: number;
  context: ImmersionContext;
  cefrLevel: ImmersionCefrLevel;
  format: string;
  whyTodayTr: string;
  listenTipTr: string;
}

export interface DayBookTask {
  book: "ceviriyle_ogren_1" | "reader_at_work_1" | "summary";
  bookTitle: string;
  range: string;
  roiTag: "TUT" | "HIZLI GEÇ" | "ATLA" | "ALTIN ROI" | "SEÇİLİ";
  action: string;
}

export interface DayPdfTask {
  code: string;
  title: string;
  url: string;
  task: string;
}

export interface DayRescuePackage {
  durationMin: 10;
  steps: string[];
  questionIds: string[];
}

export interface ErasmusDayPlan {
  day: number;
  date: string;
  dateLabel: string;
  phase: 1 | 2 | 3 | 4 | 5 | 6;
  phaseTitle: string;
  title: string;
  topicFocusTr: string;
  topicSlugs: string[];
  mode: DayMode;
  isFinalMaintenance: boolean;
  finalExamNote?: string;
  adminAlert?: string;
  estimatedMinutes: number;
  warmupQuestionIds: string[];
  videos: DayVideoItem[];
  immersionVideos?: DayImmersionItem[];
  bookTasks: DayBookTask[];
  pdfTask?: DayPdfTask;
  dailyTacticId: string;
  dailyTacticTitle: string;
  dailyTacticSummary: string;
  drillQuestionIds: string[];
  drillLabel: string;
  mockPresetId?: MockExamPresetId;
  rescuePackage: DayRescuePackage;
}

export interface TacticCard {
  id: string;
  section: ErasmusSection;
  title: string;
  questionCount2024: number;
  pointsWeight: number;
  priorityLabel: string;
  oneLiner: string;
  algorithmSteps: string[];
  signals: string[];
  traps: string[];
  bustedMyth: string;
}

export interface ResourceItem {
  id: string;
  code: string;
  title: string;
  category: "official_esogu" | "online_cloze_reading" | "tablet_pdf" | "vocab_grammar";
  url: string;
  phaseUsage: string;
  description: string;
}

export type BookRoiDecision = "TUT" | "HIZLI GEÇ" | "ATLA";

export interface BookRoiRow {
  id: string;
  book: "ceviriyle_ogren_1" | "reader_at_work_1";
  bookTitle: string;
  decision: BookRoiDecision;
  unitsOrTexts: string;
  topics: string;
  examImpact: string;
  rule: string;
}

export interface TacticsAndResourcesData {
  tactics: TacticCard[];
  bookRoi: BookRoiRow[];
  resources: ResourceItem[];
}

export interface MistakeRecord {
  questionId: string;
  section: ErasmusSection;
  wrongCount: number;
  masteryStreak: number;
  status: "active" | "resolved";
  lastWrongAt: string;
  lastReviewedAt?: string;
}

export interface QuestionAttemptRecord {
  questionId: string;
  section: ErasmusSection;
  selected: ChoiceKey;
  correct: boolean;
  timestamp: string;
  mode: "warmup" | "drill" | "studio" | "autopsy" | "mock" | "rescue";
}

export interface DayCompletionRecord {
  day: number;
  mode: "full" | "rescue" | "finals";
  stepWarmup: boolean;
  stepStudy: boolean;
  stepTactic: boolean;
  stepDrill: boolean;
  checkedResources: string[];
  completedAt?: string;
}

export interface MockExamResultRecord {
  id: string;
  presetId: MockExamPresetId;
  totalQuestions: number;
  correctCount: number;
  examScore: number;
  durationSeconds: number;
  completedAt: string;
  sectionBreakdown: Partial<Record<ErasmusSection, { correct: number; total: number }>>;
}

export interface ErasmusProgressState {
  version: number;
  gno: number;
  hasAfad: boolean;
  targetExamScore: number;
  currentDay: number;
  dayProgress: Record<number, DayCompletionRecord>;
  attempts: QuestionAttemptRecord[];
  mistakes: Record<string, MistakeRecord>;
  mockHistory: MockExamResultRecord[];
  updatedAt: string;
}

export type CefrBand = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export interface PlacementScoreResult {
  examScore: number;
  gno4: number;
  gno100: number;
  afadBonus: number;
  placementScore: number;
  cefrBand: CefrBand;
  aboveThreshold: boolean;
}

export interface EstimatedExamScoreResult {
  estimatedScore: number;
  estimatedCorrectOutOf80: number;
  cefrBand: CefrBand;
  confidence: "baseline" | "low" | "medium" | "high";
  sampleSize: number;
}
