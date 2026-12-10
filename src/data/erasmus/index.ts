import questionsRaw from "./questions.json";
import curriculumRaw from "./curriculum-42.json";
import tacticsAndResourcesRaw from "./tactics-and-resources.json";
import vocabDeckRaw from "./vocab-deck.json";
import type {
  BookRoiRow,
  CefrBand,
  ErasmusDayPlan,
  ErasmusProgressState,
  ErasmusQuestion,
  ErasmusSection,
  ErasmusTopicGroup,
  EstimatedExamScoreResult,
  MockExamPreset,
  MockExamPresetId,
  PlacementScoreResult,
  QuestionDifficulty,
  ResourceItem,
  TacticCard,
  TacticsAndResourcesData,
} from "./types";

export * from "./types";

export interface VocabCard {
  id: string;
  term: string;
  tr: string;
  category: "conjunction" | "academic_vocab" | "phrasal_verb" | "preposition";
  level: string;
  day: number;
  examTip: string;
  exampleEn: string;
  exampleTr: string;
}

export const ERASMUS_QUESTIONS: ErasmusQuestion[] = questionsRaw as ErasmusQuestion[];
export const ERASMUS_CURRICULUM: ErasmusDayPlan[] = curriculumRaw as ErasmusDayPlan[];
export const ERASMUS_VOCAB_DECK: VocabCard[] = vocabDeckRaw as VocabCard[];

export function getVocabCardsForDay(day: number): VocabCard[] {
  return ERASMUS_VOCAB_DECK.filter((card) => card.day === day);
}

const tacticsBundle = tacticsAndResourcesRaw as TacticsAndResourcesData;
export const ERASMUS_TACTICS: TacticCard[] = tacticsBundle.tactics;
export const ERASMUS_BOOK_ROI: BookRoiRow[] = tacticsBundle.bookRoi;
export const ERASMUS_RESOURCES: ResourceItem[] = tacticsBundle.resources;

export const ERASMUS_EXAM_DATE_ISO = "2027-01-19";
export const ERASMUS_SPRINT_START_ISO = "2026-12-08";

export const ERASMUS_SECTION_ORDER: ErasmusSection[] = [
  "cloze_test",
  "closest_meaning",
  "situation",
  "sentence_completion",
  "dialogue_completion",
  "paragraph_completion",
  "translation_en_to_tr",
  "translation_tr_to_en",
  "irrelevant_sentence",
  "reading_comprehension",
];

export const ERASMUS_SECTION_META: Record<
  ErasmusSection,
  { labelTr: string; shortLabelTr: string; count2024: number; weight: number }
> = {
  cloze_test: {
    labelTr: "Cloze Test (Boşluk Doldurma)",
    shortLabelTr: "Cloze Test",
    count2024: 40,
    weight: 0.5,
  },
  reading_comprehension: {
    labelTr: "Okuma Parçası (Reading)",
    shortLabelTr: "Reading",
    count2024: 13,
    weight: 0.1625,
  },
  closest_meaning: {
    labelTr: "Yakın Anlam (Closest Meaning)",
    shortLabelTr: "Yakın Anlam",
    count2024: 4,
    weight: 0.05,
  },
  situation: {
    labelTr: "Durum (Situation)",
    shortLabelTr: "Durum",
    count2024: 4,
    weight: 0.05,
  },
  sentence_completion: {
    labelTr: "Cümle Tamamlama",
    shortLabelTr: "Cümle Tam.",
    count2024: 4,
    weight: 0.05,
  },
  dialogue_completion: {
    labelTr: "Diyalog Tamamlama",
    shortLabelTr: "Diyalog",
    count2024: 4,
    weight: 0.05,
  },
  paragraph_completion: {
    labelTr: "Paragraf Tamamlama",
    shortLabelTr: "Paragraf Tam.",
    count2024: 3,
    weight: 0.0375,
  },
  translation_en_to_tr: {
    labelTr: "Çeviri (İngilizce → Türkçe)",
    shortLabelTr: "EN → TR",
    count2024: 2,
    weight: 0.025,
  },
  translation_tr_to_en: {
    labelTr: "Çeviri (Türkçe → İngilizce)",
    shortLabelTr: "TR → EN",
    count2024: 2,
    weight: 0.025,
  },
  irrelevant_sentence: {
    labelTr: "Anlam Bütünlüğünü Bozan Cümle",
    shortLabelTr: "Akışı Bozan",
    count2024: 4,
    weight: 0.05,
  },
};

export const SECTION_LABELS: Record<ErasmusSection, string> = {
  cloze_test: ERASMUS_SECTION_META.cloze_test.labelTr,
  reading_comprehension: ERASMUS_SECTION_META.reading_comprehension.labelTr,
  closest_meaning: ERASMUS_SECTION_META.closest_meaning.labelTr,
  situation: ERASMUS_SECTION_META.situation.labelTr,
  sentence_completion: ERASMUS_SECTION_META.sentence_completion.labelTr,
  dialogue_completion: ERASMUS_SECTION_META.dialogue_completion.labelTr,
  paragraph_completion: ERASMUS_SECTION_META.paragraph_completion.labelTr,
  translation_en_to_tr: ERASMUS_SECTION_META.translation_en_to_tr.labelTr,
  translation_tr_to_en: ERASMUS_SECTION_META.translation_tr_to_en.labelTr,
  irrelevant_sentence: ERASMUS_SECTION_META.irrelevant_sentence.labelTr,
};

export const MOCK_EXAM_PRESETS: MockExamPreset[] = [
  {
    id: "esogu_2024",
    title: "ESOGÜ 2024 Resmi Tam Deneme",
    subtitle: "80 Soru · 120 dk · 02.02.2024 (%100 Dokunulmamış Final)",
    questionCount: 80,
    durationMinutes: 120,
    description:
      "En güncel resmi ESOGÜ Erasmus+ sınavının günlük drill'lerde hiç ifşa edilmemiş 80 soruluk, 4 şıklı final provası.",
  },
  {
    id: "esogu_2017" as MockExamPresetId,
    title: "ESOGÜ 2017 Resmi Deneme",
    subtitle: "70 Soru · 105 dk · 03.03.2017 Kitapçığı",
    questionCount: 70,
    durationMinutes: 105,
    description:
      "29 gerçek Cloze ve 16 Reading içeren 03.03.2017 resmi ESOGÜ Erasmus+ sınav kitapçığı.",
  },
  {
    id: "esogu_2018",
    title: "ESOGÜ 2018 Resmi Tam Deneme",
    subtitle: "80 Soru · 120 dk · 15.01.2018 Kitapçığı",
    questionCount: 80,
    durationMinutes: 120,
    description:
      "Gün 21 baraj aşımı denemesi için resmi 2018 ESOGÜ 80 soruluk kitapçık.",
  },
  {
    id: "esogu_2020",
    title: "ESOGÜ 2020 Resmi Tam Deneme",
    subtitle: "80 Soru · 120 dk · 2020-09 Havuzu",
    questionCount: 80,
    durationMinutes: 120,
    description:
      "Finaller öncesi Gün 27 güvenli band provası için 2020 resmi ESOGÜ karma 80 soru.",
  },
  {
    id: "karma_80",
    title: "Karma 80 Soru Tam Deneme",
    subtitle: "80 Soru · 120 dk · 2018–2024 + Uyarlama",
    questionCount: 80,
    durationMinutes: 120,
    description:
      "2024 resmi bölüm dağılımına (40 Cloze + 27 Hızlı Net + 13 Reading) tam sadık karma prova.",
  },
  {
    id: "half_40",
    title: "40 Soruluk Yarım Deneme",
    subtitle: "40 Soru · 60 dk · ESOGÜ Oranlı",
    questionCount: 40,
    durationMinutes: 60,
    description:
      "20 Cloze + 13 Hızlı Net + 7 Reading ile 60 dakikada tam sınav projeksiyonu.",
  },
  {
    id: "core_53",
    title: "%66.25 Ağırlık Merkezi Provası",
    subtitle: "53 Soru · 75 dk · 40 Cloze + 13 Reading",
    questionCount: 53,
    durationMinutes: 75,
    description:
      "Sınav puanının üçte ikisini oluşturan Cloze Test (40s) + Reading (13s) odak provası.",
  },
];

export const DIFFICULTY_META: Record<
  QuestionDifficulty,
  { level: QuestionDifficulty; labelTr: string; shortTr: string }
> = {
  1: { level: 1, labelTr: "Seviye 1 · Kolay (Isınma)", shortTr: "Kolay" },
  2: { level: 2, labelTr: "Seviye 2 · Orta (Temel Sınav)", shortTr: "Orta" },
  3: { level: 3, labelTr: "Seviye 3 · Zor (ESOGÜ Standart)", shortTr: "Zor" },
  4: { level: 4, labelTr: "Seviye 4 · Sınav Zirvesi", shortTr: "Zirve" },
};

const QUESTION_MAP = new Map<string, ErasmusQuestion>(
  ERASMUS_QUESTIONS.map((q) => [q.id, q]),
);

export function getQuestionById(id: string): ErasmusQuestion | undefined {
  return QUESTION_MAP.get(id);
}

export function getQuestionsBySection(section: ErasmusSection): ErasmusQuestion[] {
  return ERASMUS_QUESTIONS.filter((q) => q.section === section);
}

export function compareQuestionsByLadder(
  a: ErasmusQuestion,
  b: ErasmusQuestion,
): number {
  if (a.difficulty !== b.difficulty) {
    return a.difficulty - b.difficulty;
  }
  if (a.isOfficialPast !== b.isOfficialPast) {
    return a.isOfficialPast ? 1 : -1;
  }
  const ya = a.year ?? 0;
  const yb = b.year ?? 0;
  if (ya !== yb) {
    return ya - yb;
  }
  return a.id.localeCompare(b.id);
}

export function getQuestionsByTopicSorted(
  topicSlug: string,
  questions: ErasmusQuestion[] = ERASMUS_QUESTIONS,
): ErasmusQuestion[] {
  return questions
    .filter((q) => q.topic === topicSlug)
    .slice()
    .sort(compareQuestionsByLadder);
}

export function getTopicGroups(
  questions: ErasmusQuestion[] = ERASMUS_QUESTIONS,
): ErasmusTopicGroup[] {
  const bySlug = new Map<string, ErasmusQuestion[]>();
  for (const q of questions) {
    const list = bySlug.get(q.topic) ?? [];
    list.push(q);
    bySlug.set(q.topic, list);
  }

  const groups: ErasmusTopicGroup[] = [];
  for (const [slug, list] of bySlug.entries()) {
    const sorted = list.slice().sort(compareQuestionsByLadder);
    const difficultyCounts: Record<QuestionDifficulty, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
    };
    let officialCount = 0;
    for (const q of sorted) {
      difficultyCounts[q.difficulty] += 1;
      if (q.isOfficialPast) officialCount += 1;
    }
    groups.push({
      slug,
      labelTr: sorted[0]?.topicLabelTr ?? slug,
      totalCount: sorted.length,
      officialCount,
      difficultyCounts,
      questions: sorted,
    });
  }

  return groups.sort(
    (a, b) =>
      b.officialCount - a.officialCount ||
      b.totalCount - a.totalCount ||
      a.labelTr.localeCompare(b.labelTr, "tr"),
  );
}

export function getDayPlan(day: number): ErasmusDayPlan | undefined {
  return ERASMUS_CURRICULUM.find((d) => d.day === day);
}

export function getTacticById(id: string): TacticCard | undefined {
  return ERASMUS_TACTICS.find((t) => t.id === id);
}

export function roundHalfUp(value: number): number {
  return Math.floor(value + 0.5);
}

export function scoreFromCorrect(correct: number, total = 80): number {
  if (total <= 0) return 0;
  const clamped = Math.max(0, Math.min(correct, total));
  const scaledTo80 = (clamped / total) * 80;
  return Math.min(100, roundHalfUp(scaledTo80 * 1.25));
}

export function getCefrBand(examScore: number): CefrBand {
  if (examScore >= 96) return "C2";
  if (examScore >= 76) return "C1";
  if (examScore >= 61) return "B2";
  if (examScore >= 46) return "B1";
  if (examScore >= 31) return "A2";
  return "A1";
}

/**
 * YÖK 4'lük -> 100'lük resmi dönüşüm yaklaşımı:
 * 2.00 -> 53.33, 2.50 -> 65.00, 3.00 -> 76.66, 3.50 -> 88.33, 4.00 -> 100.00
 */
export function convertGno4To100(gno4: number): number {
  const clamped = Math.max(1.0, Math.min(4.0, gno4));
  const raw = 65.0 + (clamped - 2.5) * (70 / 3);
  return Math.round(Math.max(0, Math.min(100, raw)) * 100) / 100;
}

/**
 * ESOGÜ Erasmus+ Yerleştirme Puanı (Yönerge Md. 11a + Ulusal Ajans KA131):
 * Toplam = (0.50 * Dil) + (0.50 * GNO_100) + (hasAfad ? 10 : 0)
 * `gno` 4'lük sistemde (<= 4) veya doğrudan 100'lük sistemde (> 4) verilebilir.
 */
export function calculatePlacementScore(
  examScore: number,
  gno: number,
  hasAfad: boolean,
): PlacementScoreResult {
  const safeExam = Math.max(0, Math.min(100, examScore));
  const isFourScale = gno <= 4.0;
  const gno4 = isFourScale
    ? Math.max(0, Math.min(4.0, Math.round(gno * 100) / 100))
    : Math.max(0, Math.min(4.0, Math.round((2.5 + ((gno - 65) * 3) / 70) * 100) / 100));
  const gno100 = isFourScale
    ? convertGno4To100(gno4)
    : Math.max(0, Math.min(100, Math.round(gno * 100) / 100));
  const afadBonus = hasAfad ? 10 : 0;
  const placementScore =
    Math.round((0.5 * safeExam + 0.5 * gno100 + afadBonus) * 100) / 100;

  return {
    examScore: Math.round(safeExam * 100) / 100,
    gno4,
    gno100,
    afadBonus,
    placementScore,
    cefrBand: getCefrBand(safeExam),
    aboveThreshold: safeExam >= 46,
  };
}

/**
 * Kullanıcının son deneme sonuçları ve soru denemelerinden ağırlıklı ESOGÜ tahmini dil puanı üretir.
 * Hiç veri yoksa Cambridge 9/25 başlangıç tabanı (36p · A2) döner.
 */
export function estimateExamScore(
  progress: Pick<ErasmusProgressState, "attempts" | "mockHistory">,
  questions: ErasmusQuestion[] = ERASMUS_QUESTIONS,
): EstimatedExamScoreResult {
  const attempts = progress.attempts ?? [];
  const mocks = progress.mockHistory ?? [];
  const totalSamples = attempts.length + mocks.reduce((acc, m) => acc + m.totalQuestions, 0);

  if (totalSamples === 0) {
    return {
      estimatedScore: 36,
      estimatedCorrectOutOf80: 29,
      cefrBand: "A2",
      confidence: "baseline",
      sampleSize: 0,
    };
  }

  const qLookup = new Map(questions.map((q) => [q.id, q]));

  // Son 120 bireysel soru denemesinden bölüm ağırlıklı doğruluk oranı
  const recentAttempts = attempts.slice(-120);
  const bySection = new Map<ErasmusSection, { correct: number; total: number }>();
  let rawCorrect = 0;

  for (const att of recentAttempts) {
    const sec = att.section ?? qLookup.get(att.questionId)?.section ?? "cloze_test";
    const cur = bySection.get(sec) ?? { correct: 0, total: 0 };
    cur.total += 1;
    if (att.correct) {
      cur.correct += 1;
      rawCorrect += 1;
    }
    bySection.set(sec, cur);
  }

  let attemptEstimate: number | null = null;
  if (recentAttempts.length > 0) {
    const overallRate = rawCorrect / recentAttempts.length;
    let weightedSum = 0;
    let weightTotal = 0;
    for (const sec of ERASMUS_SECTION_ORDER) {
      const meta = ERASMUS_SECTION_META[sec];
      const stats = bySection.get(sec);
      // Az örnekli bölümlerde genel oranla yumuşatma (Laplace shrinkage)
      const rate = stats
        ? (stats.correct + 2 * overallRate) / (stats.total + 2)
        : overallRate;
      weightedSum += rate * meta.weight;
      weightTotal += meta.weight;
    }
    const weightedRate = weightTotal > 0 ? weightedSum / weightTotal : overallRate;
    // Az örnekte başlangıç tabanına (0.45 -> 36p) hafif çapa
    const blend = Math.min(1, recentAttempts.length / 25);
    const blendedRate = blend * weightedRate + (1 - blend) * 0.45;
    attemptEstimate = Math.min(100, roundHalfUp(blendedRate * 80 * 1.25));
  }

  let mockEstimate: number | null = null;
  if (mocks.length > 0) {
    // Son 3 denemeye artan ağırlık ver
    const recentMocks = mocks.slice(-3);
    let sum = 0;
    let wSum = 0;
    recentMocks.forEach((m, i) => {
      const w = i + 1;
      sum += m.examScore * w;
      wSum += w;
    });
    mockEstimate = sum / wSum;
  }

  let finalScore: number;
  if (mockEstimate !== null && attemptEstimate !== null) {
    finalScore = roundHalfUp(mockEstimate * 0.65 + attemptEstimate * 0.35);
  } else if (mockEstimate !== null) {
    finalScore = roundHalfUp(mockEstimate);
  } else {
    finalScore = attemptEstimate ?? 36;
  }

  finalScore = Math.max(0, Math.min(100, finalScore));
  const estimatedCorrectOutOf80 = Math.max(
    0,
    Math.min(80, Math.round(finalScore / 1.25)),
  );

  const confidence: EstimatedExamScoreResult["confidence"] =
    mocks.length >= 1 || attempts.length >= 60
      ? "high"
      : attempts.length >= 20
        ? "medium"
        : "low";

  return {
    estimatedScore: finalScore,
    estimatedCorrectOutOf80,
    cefrBand: getCefrBand(finalScore),
    confidence,
    sampleSize: totalSamples,
  };
}

function takeByBlueprint(
  pool: ErasmusQuestion[],
  blueprint: Array<[ErasmusSection, number]>,
): ErasmusQuestion[] {
  const selected: ErasmusQuestion[] = [];
  const used = new Set<string>();

  for (const [section, count] of blueprint) {
    const candidates = pool.filter(
      (q) => q.section === section && !used.has(q.id),
    );
    for (const q of candidates.slice(0, count)) {
      selected.push(q);
      used.add(q.id);
    }
  }

  return selected;
}

/**
 * 7 resmi ESOGÜ deneme preset'i için deterministik, bölüm sıralı 4-şıklı sınav üretir.
 */
export function buildMockExam(
  preset: MockExamPresetId | "esogu_2017",
  questions: ErasmusQuestion[] = ERASMUS_QUESTIONS,
): ErasmusQuestion[] {
  if (preset === "esogu_2024") {
    return questions.filter((q) => q.source_tag === "esogu_2024");
  }

  if (preset === "esogu_2017") {
    return questions.filter((q) => q.source_tag === "esogu_2017");
  }

  if (preset === "esogu_2018") {
    return questions.filter((q) => q.source_tag === "esogu_2018");
  }

  if (preset === "esogu_2020") {
    const q2020 = questions.filter((q) => q.source_tag === "esogu_2020");
    // 2020 havuzunda 105 soru var (45 Cloze, 24 Reading, 36 diğer). Resmi 80 soru oranına sığdır.
    const blueprint2020: Array<[ErasmusSection, number]> = [
      ["cloze_test", 40],
      ["closest_meaning", 5],
      ["situation", 5],
      ["sentence_completion", 5],
      ["dialogue_completion", 5],
      ["paragraph_completion", 4],
      ["irrelevant_sentence", 3],
      ["reading_comprehension", 13],
    ];
    return takeByBlueprint(q2020, blueprint2020);
  }

  if (preset === "karma_80") {
    // 2024 final denemesini koruyup 2017 + adapted + 2020 + 2018 karmasından tam 2024 oranında 80 soru
    const prioritized = [
      ...questions.filter((q) => q.source_tag === "esogu_2017"),
      ...questions.filter((q) => q.source_tag === "adapted_tr_exam"),
      ...questions.filter((q) => q.source_tag === "esogu_2020"),
      ...questions.filter((q) => q.source_tag === "esogu_2018"),
      ...questions.filter((q) => q.source_tag === "esogu_2024"),
    ];
    const blueprint80: Array<[ErasmusSection, number]> = [
      ["cloze_test", 40],
      ["closest_meaning", 4],
      ["situation", 4],
      ["sentence_completion", 4],
      ["dialogue_completion", 4],
      ["paragraph_completion", 3],
      ["translation_en_to_tr", 2],
      ["translation_tr_to_en", 2],
      ["irrelevant_sentence", 4],
      ["reading_comprehension", 13],
    ];
    return takeByBlueprint(prioritized, blueprint80);
  }

  if (preset === "half_40") {
    const prioritized = [
      ...questions.filter((q) => q.source_tag === "esogu_2017"),
      ...questions.filter((q) => q.source_tag === "adapted_tr_exam"),
      ...questions.filter((q) => q.source_tag === "hakkari_erasmus"),
      ...questions.filter((q) => q.source_tag === "topic_ladder"),
      ...questions.filter((q) => q.source_tag === "esogu_2018"),
    ];
    const blueprint40: Array<[ErasmusSection, number]> = [
      ["cloze_test", 20],
      ["closest_meaning", 2],
      ["situation", 2],
      ["sentence_completion", 2],
      ["dialogue_completion", 2],
      ["paragraph_completion", 1],
      ["translation_en_to_tr", 1],
      ["translation_tr_to_en", 1],
      ["irrelevant_sentence", 2],
      ["reading_comprehension", 7],
    ];
    return takeByBlueprint(prioritized, blueprint40);
  }

  // core_53: 40 Cloze + 13 Reading (%66.25 ağırlık merkezi provası — 2017/2020/2018 öncelikli)
  const corePool = [
    ...questions.filter((q) => q.source_tag === "esogu_2017"),
    ...questions.filter((q) => q.source_tag === "esogu_2020"),
    ...questions.filter((q) => q.source_tag === "esogu_2018"),
    ...questions.filter((q) => q.source_tag === "esogu_2024"),
  ];
  return takeByBlueprint(corePool, [
    ["cloze_test", 40],
    ["reading_comprehension", 13],
  ]);
}
