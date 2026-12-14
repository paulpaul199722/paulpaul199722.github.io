/**
 * Canonical shared TypeScript contract for the IELTS 8.0 Daily 10-Min Web App.
 * All data modules, storage/sync utilities, hooks, tests, and UI components
 * must import domain types from this file.
 */

export type TopicId =
  | 'argument'
  | 'environment'
  | 'education'
  | 'technology'
  | 'health'
  | 'economy'
  | 'urban'
  | 'society';

export type BandLevel = '7.0' | '7.5' | '8.0';

export type PartOfSpeech = 'verb' | 'noun' | 'adj' | 'adv' | 'phrase';

export type VocabSource = 'core' | 'harvested';

export interface WordFamily {
  noun?: string;
  verb?: string;
  adj?: string;
  adv?: string;
}

export interface VocabEntry {
  id: string;
  word: string;
  acceptedForms: string[];
  ipa: string;
  pos: PartOfSpeech;
  band: BandLevel;
  topic: TopicId;
  isUniversal: boolean;
  zhMeaning: string;
  upgradeFrom: string;
  collocations: string[];
  paraphrases: string[];
  wordFamily: WordFamily;
  exampleSentence: string;
  clozeSentence: string;
  clozeAnswer: string;
  distractors: [string, string, string];
  ieltsTip: string;
  source?: VocabSource;
  harvestedFromSentence?: string;
}

export type HarvestedWordStatus = 'pending' | 'published' | 'dismissed';

export interface HarvestedWord {
  lemma: string;
  surfaceWord: string;
  sourceSentence: string;
  sourceWordId?: string;
  status: HarvestedWordStatus;
  publishedWordId?: string;
  createdAt: string;
  updatedAt: string;
}

/** Leitner-style mastery box: 0 = unlearned/re-queued, 5 = long-term mastered */
export type BoxLevel = 0 | 1 | 2 | 3 | 4 | 5;

export type GradeRating = 'again' | 'hard' | 'good';

export type SessionMode = 'daily10' | 'floor2';

export interface WordProgress {
  box: BoxLevel;
  /** ISO 8601 timestamp for next scheduled review */
  nextReviewAt: string;
  /** ISO 8601 timestamp of most recent review */
  lastReviewedAt: string;
  attempts: number;
  correctCount: number;
  wrongCount: number;
  streak: number;
  /** Local date string YYYY-MM-DD when the word was first learned */
  learnedDate: string;
  /** ISO 8601 timestamp for sync conflict resolution */
  updatedAt: string;
}

export interface DailyLog {
  /** Local date string YYYY-MM-DD */
  date: string;
  mode: SessionMode;
  cardsReviewed: number;
  newWordsLearned: number;
  correctCount: number;
  totalAttempts: number;
  durationSec: number;
  /** ISO 8601 timestamp for sync conflict resolution */
  updatedAt: string;
}

export interface WritingEntry {
  id: string;
  /** Local date string YYYY-MM-DD */
  date: string;
  topic: TopicId;
  promptTitle: string;
  targetWordIds: string[];
  usedWordIds: string[];
  content: string;
  wordCount: number;
  aiFeedback?: string;
  /** ISO 8601 timestamp */
  createdAt: string;
  /** ISO 8601 timestamp for sync conflict resolution */
  updatedAt: string;
}

export type QuarterId = '2026-12' | '2027-Q1' | '2027-Q2' | '2027-Q3' | '2027-Q4';

export interface QuarterlyCheckin {
  quarter: QuarterId;
  vocabEstimate?: number;
  unknownPer300?: number;
  listening?: number;
  reading?: number;
  writing?: number;
  speaking?: number;
  notes: string;
  /** ISO 8601 timestamp for sync conflict resolution */
  updatedAt: string;
}

export type ThemePreference = 'light' | 'dark' | 'system';
export type AccentLocale = 'en-GB' | 'en-US';
export type SpeechRate = 1 | 0.85;
export type AiProvider = 'gemini' | 'openai';

export interface AppSettings {
  profileId: string;
  theme: ThemePreference;
  accent: AccentLocale;
  speechRate: SpeechRate;
  aiProvider: AiProvider;
  /** Stored strictly in localStorage; never synced to Supabase */
  aiApiKeyLocalOnly: string;
  aiModel: string;
  /** Gemini App custom skill/gem command name without leading slash (default 'ielts8-examiner') */
  geminiSkillName?: string;
  /** Optional custom API base URL for BYOK direct requests */
  aiCustomBaseUrl?: string;
}

export type SyncState = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

export interface SyncStatus {
  state: SyncState;
  label: string;
  lastSyncedAt?: string;
  pendingCount?: number;
  errorMessage?: string;
}

export interface AppState {
  progress: Record<string, WordProgress>;
  dailyLogs: Record<string, DailyLog>;
  writings: WritingEntry[];
  checkins: Partial<Record<QuarterId, QuarterlyCheckin>>;
  harvestedWords?: Record<string, HarvestedWord>;
  settings: AppSettings;
  /** Optional list of flagged/starred word IDs for focused revision */
  starredIds?: string[];
  /** Optional ISO 8601 timestamp of last state update */
  updatedAt?: string;
}
