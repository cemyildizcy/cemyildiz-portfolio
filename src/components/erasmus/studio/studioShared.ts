import type { ErasmusQuestion, ErasmusSection } from "@/data/erasmus/types";
import type { QuestionCardItem } from "@/components/erasmus/QuestionCard";

export const SECTION_ORDER: {
  id: ErasmusSection;
  label: string;
  weight: string;
}[] = [
  { id: "cloze_test", label: "Cloze Test", weight: "40 soru · 50 puan" },
  { id: "reading_comprehension", label: "Reading", weight: "13 soru · 16.25 puan" },
  { id: "closest_meaning", label: "Closest Meaning", weight: "5 soru · 6.25 puan" },
  { id: "situation", label: "Situation", weight: "5 soru · 6.25 puan" },
  { id: "sentence_completion", label: "Sentence Completion", weight: "4 soru · 5 puan" },
  { id: "dialogue_completion", label: "Dialogue", weight: "4 soru · 5 puan" },
  { id: "paragraph_completion", label: "Paragraph Completion", weight: "3 soru · 3.75 puan" },
  { id: "translation_en_to_tr", label: "Translation EN→TR", weight: "2 soru · 2.5 puan" },
  { id: "translation_tr_to_en", label: "Translation TR→EN", weight: "2 soru · 2.5 puan" },
  { id: "irrelevant_sentence", label: "Irrelevant Sentence", weight: "2 soru · 2.5 puan" },
];

export function toCardItem(q: ErasmusQuestion): QuestionCardItem {
  return {
    id: q.id,
    section: q.section,
    sectionLabel: q.sectionLabelTr,
    sourceLabel: q.source,
    topic: q.topic,
    topicLabelTr: q.topicLabelTr,
    difficulty: q.difficulty,
    isOfficialPast: q.isOfficialPast,
    passage: q.passage,
    stem: q.stem,
    options: q.options,
    answer: q.answer,
    tacticHintTr: q.tactic_hint_tr,
    explanationTr: q.explanation_tr,
  };
}

export function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatRemainingLock(nextReviewAt?: string | null): string | null {
  if (!nextReviewAt) return null;
  const diffMs = Date.parse(nextReviewAt) - Date.now();
  if (!Number.isFinite(diffMs) || diffMs <= 0) return null;
  const totalMin = Math.ceil(diffMs / 60_000);
  if (totalMin < 60) return `${totalMin} dk sonra açılır`;
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  return mins > 0 ? `${hours}s ${mins}dk sonra` : `${hours} saat sonra`;
}
