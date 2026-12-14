import type { VocabEntry } from '../types/ielts';

export type HarvestedVocabEntry = VocabEntry & {
  source: 'harvested';
  harvestedFromSentence?: string;
};

/**
 * Auto-harvested IELTS 8.0 vocabulary entries captured from reading and study.
 * Appended automatically by the daily 04:00 HKT Antigravity flywheel pipeline.
 * Every entry appended here must pass `npm run validate:vocab` with `source: 'harvested'`.
 */
export const VOCAB_HARVESTED: HarvestedVocabEntry[] = [];
