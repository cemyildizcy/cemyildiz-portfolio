import vocabDeckRaw from "@/data/erasmus/vocab-deck.json";
import type { VocabCard } from "@/lib/erasmus/engine";

export const ERASMUS_VOCAB_DECK: VocabCard[] = Array.isArray(vocabDeckRaw)
  ? (vocabDeckRaw as VocabCard[])
  : [];
