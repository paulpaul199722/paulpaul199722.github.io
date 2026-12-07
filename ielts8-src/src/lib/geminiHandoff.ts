import { TOPIC_META, VOCAB_LIST } from '../data/vocab';
import type {
  BandLevel,
  PartOfSpeech,
  TopicId,
  VocabEntry,
  WordProgress,
} from '../types/ielts';
import type { CardStage } from './srs';

export const DEFAULT_GEMINI_SKILL_NAME = 'ielts8-examiner';
export const DEFAULT_GEMINI_APP_URL = 'https://gemini.google.com/app';

export type GeminiScoreSource = 'fenced' | 'bare-json' | 'regex';

export interface ParsedGeminiScores {
  tr: number;
  cc: number;
  lr: number;
  gra: number;
  overall: number;
  topFix?: string;
  source: GeminiScoreSource;
}

export interface SpeakingPromptWordInput {
  id?: string;
  word: string;
  zhMeaning: string;
  collocations: readonly string[];
  upgradeFrom?: string;
}

export interface GeminiLiveSpeakingPromptInput {
  skillName?: string;
  topic: TopicId | string;
  topicLabel?: string;
  promptTitle: string;
  promptQuestion?: string;
  targetWords: readonly SpeakingPromptWordInput[];
  userNotes?: string;
}

export interface WeakWordSelectionOptions {
  minWords?: number;
  maxWords?: number;
  topic?: TopicId;
  now?: Date;
  includeStarterFallback?: boolean;
}

export interface SelectedWeakWord {
  entry: VocabEntry;
  progress?: WordProgress;
  isWeakLearned: boolean;
  isLearned: boolean;
  isOverdue: boolean;
  accuracy: number | null;
}

export interface WeakWordsRadioSelection {
  words: VocabEntry[];
  items: SelectedWeakWord[];
  weakLearnedCount: number;
  totalLearnedCount: number;
  usedStarterFallback: boolean;
}

export interface WeakWordsDialoguePromptInput {
  skillName?: string;
  words?: readonly VocabEntry[];
  progress?: Record<string, WordProgress>;
  vocabCatalog?: readonly VocabEntry[];
  topic?: TopicId;
  minWords?: number;
  maxWords?: number;
  now?: Date;
}

export type StudyQuestionMode =
  | CardStage
  | 'flashcard'
  | 'mcq'
  | 'cloze'
  | 'dictation'
  | (string & {});

export interface StudyWrongExplainPromptInput {
  skillName?: string;
  word: string;
  pos: PartOfSpeech | string;
  band: BandLevel | string;
  zhMeaning: string;
  upgradeFrom: string;
  collocations: readonly string[];
  exampleSentence: string;
  clozeSentence?: string;
  userAnswer?: string;
  questionMode?: StudyQuestionMode;
}

export type GeminiHandoffMethod = 'share' | 'clipboard' | 'fallback' | 'none';

export interface GeminiHandoffOptions {
  title?: string;
  preferShare?: boolean;
  openUrl?: string;
  shareTimeoutMs?: number;
}

export interface GeminiHandoffResult {
  copied: boolean;
  shared: boolean;
  opened: boolean;
  method: GeminiHandoffMethod;
  timedOut?: boolean;
}

type ScoreCriterionKey = 'tr' | 'cc' | 'lr' | 'gra' | 'overall';

const SPECIFIC_TOPICS: readonly TopicId[] = [
  'environment',
  'education',
  'technology',
  'health',
  'economy',
  'urban',
  'society',
];

const POS_DISPLAY_LABELS: Record<string, string> = {
  verb: '動詞 (verb)',
  noun: '名詞 (noun)',
  adj: '形容詞 (adj)',
  adv: '副詞 (adv)',
  phrase: '片語 (phrase)',
};

const QUESTION_MODE_LABELS: Record<string, string> = {
  learn_mcq: '四選一語境選擇題 (MCQ)',
  mcq: '四選一語境選擇題 (MCQ)',
  flashcard: '詞彙字卡複習 (Flashcard)',
  cloze_guided: '引導式學術填空 (Guided Cloze)',
  cloze: '學術句子填空 (Cloze)',
  cloze_audio_type: '英式聽寫填空 (Audio Dictation Cloze)',
  dictation: '英式聽寫填空 (Audio Dictation)',
};

const EXPLICIT_SCORE_FENCE_RE = /```ielts8[-_]score\b[^\r\n]*\r?\n?([\s\S]*?)```/gi;
const GENERIC_JSON_FENCE_RE = /```(?:json)?\b[^\r\n]*\r?\n?([\s\S]*?)```/gi;
const TRAILING_FENCE_RE = /\s*```(?:ielts8[-_]score|json)?\b[^\r\n]*\r?\n?([\s\S]*?)```\s*$/i;
const OUTGOING_PROMPT_PLACEHOLDER_TOP_FIX_RE =
  /["']top_?fix["']\s*:\s*["']\s*1\s*句具體可執行的即時改進重點\s*["']/i;

const PROSE_SCORE_RE =
  /(?:^|[\s*•\-–—\d.|（([、/,，;；])(Task\s+Response(?:\*{1,3})?(?:\s*[（([]\s*TR\s*[）)\]])?|Task\s+Achievement(?:\*{1,3})?(?:\s*[（([]\s*TA\s*[）)\]])?|TR|TA|Coherence\s*(?:&|and)\s*Cohesion(?:\*{1,3})?(?:\s*[（([]\s*CC\s*[）)\]])?|CC|Lexical\s+Resource(?:\*{1,3})?(?:\s*[（([]\s*LR\s*[）)\]])?|LR|Grammatical\s+Range\s*(?:&|and)\s*Accuracy(?:\*{1,3})?(?:\s*[（([]\s*GRA\s*[）)\]])?|GRA|Overall(?:\s+Band(?:\s+Score)?)?|總分|估算總分|整體評分)(?:\*{1,3})?(?:\s*[）)\]])?(?:\*{1,3}\s*)?(?:[:：|]+(?:\s*\*{1,3})?|[–—-]+(?:\s*\*{1,3})?|\bis\b|[（(]|\s+Band\b)\s*(?:\*{1,3}\s*)?(?:Band(?:\s+Score)?\s*)?(?:\*{1,3}\s*)?(-?(?:[0-8](?:\.[05])?|9(?:\.0)?))(?![\d]|\.\d)(?:\s*\/\s*9(?:\.0)?)?(?:\s*[）)])?(?:\*{1,3})?/gi;

/**
 * Normalizes a Gemini Gem / Skill slash-command name:
 * strips any leading `/`, trims surrounding whitespace, removes line breaks,
 * and falls back to `'ielts8-examiner'` when empty.
 */
export function normalizeGeminiSkillName(name?: string | null): string {
  const cleaned = (name ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .replace(/^\/+/, '')
    .trim();
  return cleaned || DEFAULT_GEMINI_SKILL_NAME;
}

/**
 * Official IELTS 0.5-band overall rounding across four criteria:
 * .25 rounds up to .5, and .75 rounds up to the next whole band.
 */
export function calculateIeltsOverallBand(
  tr: number,
  cc: number,
  lr: number,
  gra: number,
): number {
  const avg = (tr + cc + lr + gra) / 4;
  return Math.round(avg * 2 + 1e-9) / 2;
}

function normalizeBandScore(raw: unknown): number | null {
  let num: number;
  if (typeof raw === 'number') {
    num = raw;
  } else if (typeof raw === 'string') {
    const trimmed = raw
      .trim()
      .replace(/^band(?:\s+score)?\s*/i, '')
      .replace(/\s*\/\s*9(?:\.0)?$/i, '')
      .trim();
    if (!trimmed) return null;
    num = Number(trimmed);
  } else {
    return null;
  }

  if (!Number.isFinite(num) || num < 0 || num > 9) return null;
  // Strictly enforce valid 0.5 IELTS half-band increments
  if (Math.abs(num * 2 - Math.round(num * 2)) > 1e-6) return null;
  return Math.round(num * 2) / 2;
}

function classifyScoreKey(
  rawKey: string,
): { target: ScoreCriterionKey; isAliasTa?: boolean } | 'topFix' | null {
  const key = rawKey.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (key === 'tr' || key === 'task_response' || key === 'taskresponse') {
    return { target: 'tr', isAliasTa: false };
  }
  if (key === 'ta' || key === 'task_achievement' || key === 'taskachievement') {
    return { target: 'tr', isAliasTa: true };
  }
  if (
    key === 'cc' ||
    key === 'coherence_cohesion' ||
    key === 'coherencecohesion' ||
    key === 'coherence_and_cohesion' ||
    key === 'coherence'
  ) {
    return { target: 'cc' };
  }
  if (
    key === 'lr' ||
    key === 'lexical_resource' ||
    key === 'lexicalresource' ||
    key === 'lexical'
  ) {
    return { target: 'lr' };
  }
  if (
    key === 'gra' ||
    key === 'grammatical_range_accuracy' ||
    key === 'grammaticalrangeaccuracy' ||
    key === 'grammatical_range_and_accuracy' ||
    key === 'grammar'
  ) {
    return { target: 'gra' };
  }
  if (
    key === 'overall' ||
    key === 'overall_band' ||
    key === 'overallband' ||
    key === 'band'
  ) {
    return { target: 'overall' };
  }
  if (
    key === 'topfix' ||
    key === 'top_fix' ||
    key === 'next_fix' ||
    key === 'action_item'
  ) {
    return 'topFix';
  }
  return null;
}

function extractScoresFromJsonObject(
  candidate: unknown,
  source: 'fenced' | 'bare-json',
): ParsedGeminiScores | null {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    return null;
  }

  let trPrimary: number | null = null;
  let taFallback: number | null = null;
  let cc: number | null = null;
  let lr: number | null = null;
  let gra: number | null = null;
  let overall: number | null = null;
  let topFix: string | undefined;

  for (const [rawKey, rawVal] of Object.entries(candidate)) {
    const mapped = classifyScoreKey(rawKey);
    if (!mapped) continue;

    if (mapped === 'topFix') {
      if (typeof rawVal === 'string' && rawVal.trim()) {
        topFix = rawVal.trim();
      }
      continue;
    }

    if (mapped.target === 'overall' && (rawVal === undefined || rawVal === null || rawVal === '')) {
      continue;
    }

    const band = normalizeBandScore(rawVal);
    if (band === null) {
      // Explicit invalid score value in a recognized score field fails validation
      return null;
    }

    if (mapped.target === 'tr') {
      if (mapped.isAliasTa) {
        taFallback = band;
      } else {
        trPrimary = band;
      }
    } else if (mapped.target === 'cc') {
      cc = band;
    } else if (mapped.target === 'lr') {
      lr = band;
    } else if (mapped.target === 'gra') {
      gra = band;
    } else if (mapped.target === 'overall') {
      overall = band;
    }
  }

  const tr = trPrimary ?? taFallback;
  if (tr === null || cc === null || lr === null || gra === null) {
    return null;
  }

  const resolvedOverall = overall ?? calculateIeltsOverallBand(tr, cc, lr, gra);

  return {
    tr,
    cc,
    lr,
    gra,
    overall: resolvedOverall,
    ...(topFix ? { topFix } : {}),
    source,
  };
}

function tryParseFencedScores(rawText: string): ParsedGeminiScores | null {
  const tryRegex = (re: RegExp): ParsedGeminiScores | null => {
    re.lastIndex = 0;
    let lastValid: ParsedGeminiScores | null = null;
    let match: RegExpExecArray | null;
    while ((match = re.exec(rawText)) !== null) {
      const body = (match[1] ?? '').trim();
      if (!body) continue;
      try {
        const parsed = JSON.parse(body) as unknown;
        const scores = extractScoresFromJsonObject(parsed, 'fenced');
        if (scores) {
          lastValid = scores;
        }
      } catch {
        // Ignore non-JSON or malformed blocks and continue scanning
      }
    }
    return lastValid;
  };

  return tryRegex(EXPLICIT_SCORE_FENCE_RE) ?? tryRegex(GENERIC_JSON_FENCE_RE);
}

/**
 * Scans text for balanced `{ ... }` JSON objects (string-escape aware),
 * enabling detection of Gemini copy-stripped single-line bare JSON even when
 * surrounded by Markdown prose on the same line or inside a paragraph.
 */
function findValidBareScoreJsonSpans(
  text: string,
): Array<{ start: number; end: number; scores: ParsedGeminiScores }> {
  const results: Array<{ start: number; end: number; scores: ParsedGeminiScores }> = [];
  const maxObjectSpan = 4096;

  for (let i = 0; i < text.length; i += 1) {
    if (text[i] !== '{') continue;

    let depth = 0;
    let inString = false;
    let escaped = false;
    let matchedEnd = -1;
    const limit = Math.min(text.length, i + maxObjectSpan);

    for (let j = i; j < limit; j += 1) {
      const ch = text[j];
      if (inString) {
        if (escaped) {
          escaped = false;
        } else if (ch === '\\') {
          escaped = true;
        } else if (ch === '"') {
          inString = false;
        }
        continue;
      }

      if (ch === '"') {
        inString = true;
      } else if (ch === '{') {
        depth += 1;
      } else if (ch === '}') {
        depth -= 1;
        if (depth === 0) {
          matchedEnd = j;
          break;
        }
      }
    }

    if (matchedEnd !== -1) {
      const slice = text.slice(i, matchedEnd + 1);
      try {
        const parsed = JSON.parse(slice) as unknown;
        const scores = extractScoresFromJsonObject(parsed, 'bare-json');
        if (scores) {
          results.push({ start: i, end: matchedEnd + 1, scores });
          i = matchedEnd;
        }
      } catch {
        // Not valid JSON starting at `i`; advance by 1 in case an inner `{` is valid JSON
      }
    }
  }

  return results;
}

function tryParseBareJsonScores(rawText: string): ParsedGeminiScores | null {
  const withoutFences = rawText.replace(/```[\s\S]*?```/g, ' ');
  const spans = findValidBareScoreJsonSpans(withoutFences);
  if (spans.length === 0) return null;
  return spans[spans.length - 1].scores;
}

function tryParseRegexProseScores(rawText: string): ParsedGeminiScores | null {
  const withoutFences = rawText.replace(/```[\s\S]*?```/g, ' ');

  let tr: number | null = null;
  let cc: number | null = null;
  let lr: number | null = null;
  let gra: number | null = null;
  let overall: number | null = null;

  PROSE_SCORE_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = PROSE_SCORE_RE.exec(withoutFences)) !== null) {
    const label = (match[1] ?? '').trim().toLowerCase();
    const rawNum = (match[2] ?? '').trim();
    if (rawNum.startsWith('-')) {
      // Negative numbers (e.g. "TR: -7.0") are invalid IELTS scores
      continue;
    }
    const band = normalizeBandScore(rawNum);
    if (band === null) continue;

    if (
      label.startsWith('task response') ||
      label.startsWith('task achievement') ||
      label === 'tr' ||
      label === 'ta'
    ) {
      if (tr === null) tr = band;
    } else if (label.startsWith('coherence') || label === 'cc') {
      if (cc === null) cc = band;
    } else if (label.startsWith('lexical') || label === 'lr') {
      if (lr === null) lr = band;
    } else if (label.startsWith('grammatical') || label === 'gra') {
      if (gra === null) gra = band;
    } else if (
      label.startsWith('overall') ||
      label === '總分' ||
      label === '估算總分' ||
      label === '整體評分'
    ) {
      if (overall === null) overall = band;
    }
  }

  if (tr === null || cc === null || lr === null || gra === null) {
    return null;
  }

  return {
    tr,
    cc,
    lr,
    gra,
    overall: overall ?? calculateIeltsOverallBand(tr, cc, lr, gra),
    source: 'regex',
  };
}

/**
 * Detects when pasted text is our own outgoing IELTS examiner prompt
 * (e.g. clipboard still holds the prompt copied via `複製 Prompt 去 Gemini 批改`)
 * so we reject saving it and avoid corrupting Band Trend with the schema's placeholder 7.0.
 */
export function isOutgoingExaminerPrompt(rawText: string): boolean {
  const text = rawText?.trim();
  if (!text) return false;

  if (
    text.includes('## 寫作任務資料') &&
    text.includes('## 請嚴格按以下 5 部分批改')
  ) {
    return true;
  }

  if (
    text.includes('## 學生段落原文') &&
    text.includes('## 結構化評分區塊')
  ) {
    return true;
  }

  return OUTGOING_PROMPT_PLACEHOLDER_TOP_FIX_RE.test(text);
}

/**
 * Parses 4-criterion IELTS Band scores (`tr` / `ta`, `cc`, `lr`, `gra`, `overall`, optional `topFix`)
 * from pasted Gemini feedback or BYOK AI review output across all 3 real-world paste formats:
 *   1. Fenced code block (` ```ielts8-score ` or ` ```json `)
 *   2. Gemini copy-stripped single-line or bare JSON (even embedded inside prose)
 *   3. Inline prose regex fallback (`TR / TA`, `CC`, `LR`, `GRA`, optional `Overall`)
 */
export function parseGeminiFeedbackScores(rawText: string): ParsedGeminiScores | null {
  if (!rawText || !rawText.trim() || isOutgoingExaminerPrompt(rawText)) return null;

  return (
    tryParseFencedScores(rawText) ??
    tryParseBareJsonScores(rawText) ??
    tryParseRegexProseScores(rawText)
  );
}

/**
 * Strips ONLY a trailing fenced `ielts8-score` / `json` score block OR a trailing
 * bare score JSON object (plus any orphaned copy-stripped `ielts8-score` header line)
 * for clean UI rendering, while leaving normal prose and non-score JSON completely intact.
 */
export function stripTrailingScoreBlock(rawText: string): string {
  if (!rawText) return '';

  const fenceMatch = TRAILING_FENCE_RE.exec(rawText);
  if (fenceMatch && fenceMatch.index !== undefined) {
    const inner = (fenceMatch[1] ?? '').trim();
    if (inner) {
      try {
        const parsed = JSON.parse(inner) as unknown;
        if (extractScoresFromJsonObject(parsed, 'fenced') !== null) {
          return rawText.slice(0, fenceMatch.index).trimEnd();
        }
      } catch {
        // Not valid JSON; leave untouched
      }
    }
    return rawText;
  }

  const trimmedEnd = rawText.trimEnd();
  if (!trimmedEnd.endsWith('}')) {
    return rawText;
  }

  const spans = findValidBareScoreJsonSpans(trimmedEnd);
  if (spans.length === 0) {
    return rawText;
  }

  const lastSpan = spans[spans.length - 1];
  if (lastSpan.end !== trimmedEnd.length) {
    return rawText;
  }

  let before = trimmedEnd.slice(0, lastSpan.start);
  // Also clean up an orphaned `ielts8-score` code-header line left behind when Gemini strips fences on copy
  before = before.replace(/(?:^|\r?\n)[ \t]*ielts8[-_]score[ \t]*\r?\n?[ \t]*$/i, '');
  return before.trimEnd();
}

function resolveTopicDisplay(topic: TopicId | string, explicitLabel?: string): string {
  if (explicitLabel?.trim()) return explicitLabel.trim();
  if (topic in TOPIC_META) {
    const meta = TOPIC_META[topic as TopicId];
    return `${meta.label} (${meta.enLabel})`;
  }
  return topic.trim() || '萬用論證 (Universal Argument)';
}

/**
 * Generates a concise, high-impact `/<skillName>` prompt for Gemini Live British IELTS
 * Speaking mock practice using the active topic, prompt title, target Band 8 words, and optional notes.
 */
export function buildGeminiLiveSpeakingPrompt({
  skillName,
  topic,
  topicLabel,
  promptTitle,
  promptQuestion,
  targetWords,
  userNotes,
}: GeminiLiveSpeakingPromptInput): string {
  const skill = normalizeGeminiSkillName(skillName);
  const resolvedTopic = resolveTopicDisplay(topic, topicLabel);
  const cleanTitle = promptTitle.trim();
  const cleanQuestion = promptQuestion?.trim();
  const cleanNotes = userNotes?.trim();

  const wordLines = targetWords.map((item, idx) => {
    const collocations =
      item.collocations.length > 0
        ? `｜搭配：${item.collocations.slice(0, 3).join(', ')}`
        : '';
    const upgrade = item.upgradeFrom?.trim()
      ? `｜升級：${item.upgradeFrom.trim()}`
      : '';
    return `${idx + 1}. **${item.word}**（${item.zhMeaning}${upgrade}${collocations}）`;
  });

  return [
    `/${skill}`,
    '請擔任地道英式發音（British English）的資深 IELTS Speaking 考官，與我進行一場緊湊、自然的 Gemini Live 口說模擬練習（目標 Band 8.0）。',
    '',
    '## 口說題目與任務',
    `- 主題範疇：${resolvedTopic}`,
    `- 題目：${cleanTitle}`,
    ...(cleanQuestion ? [`- 考官提問：${cleanQuestion}`] : []),
    '- 本次目標自然融入的 Band 8 詞彙與搭配：',
    ...(wordLines.length > 0 ? wordLines : ['（自由發揮高階學術與議題詞彙）']),
    ...(cleanNotes ? ['', '## 我的構思筆記／想表達的論點', cleanNotes] : []),
    '',
    '## 互動方式（適合語音／Live 對話）',
    '1. **每次只問 1 條問題**，先由上述題目切入（1 分鐘核心回答），再按我的內容追問 2–3 條 Part 3 深度思辨問題。',
    '2. 每輪聽完我的回答後，先用 **1–2 句地道英式英文（Band 8.0 Recast）** 示範如何更自然套用上述目標搭配，再用**簡短香港繁體中文**點出 1 個發音／語氣／連接詞升級位，然後立即進入下一題。',
    '3. 練習結束時，請給我精簡四項口說估算（Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, Pronunciation）及 1 個最關鍵改進行動。',
  ].join('\n');
}

function pickStarterFallbackWords(
  unlearnedPool: readonly VocabEntry[],
  limit: number,
  topic?: TopicId,
): VocabEntry[] {
  if (limit <= 0 || unlearnedPool.length === 0) return [];
  if (topic) {
    return unlearnedPool.slice(0, limit);
  }

  const universalPool = unlearnedPool.filter((entry) => entry.isUniversal);
  const topicBuckets = new Map<TopicId, VocabEntry[]>();
  for (const t of SPECIFIC_TOPICS) {
    topicBuckets.set(t, []);
  }
  const extraTopics: VocabEntry[] = [];
  for (const entry of unlearnedPool) {
    if (entry.isUniversal) continue;
    const bucket = topicBuckets.get(entry.topic);
    if (bucket) bucket.push(entry);
    else extraTopics.push(entry);
  }

  const topicPool: VocabEntry[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const t of SPECIFIC_TOPICS) {
      const next = topicBuckets.get(t)?.shift();
      if (next) {
        topicPool.push(next);
        added = true;
      }
    }
  }
  topicPool.push(...extraTopics);

  const pattern: ReadonlyArray<'universal' | 'topic'> = [
    'universal',
    'universal',
    'topic',
    'universal',
    'topic',
  ];

  const picked: VocabEntry[] = [];
  let phase = 0;
  let uIdx = 0;
  let tIdx = 0;

  while (
    picked.length < limit &&
    (uIdx < universalPool.length || tIdx < topicPool.length)
  ) {
    const slot = pattern[phase % pattern.length];
    phase += 1;
    if (slot === 'universal') {
      if (uIdx < universalPool.length) picked.push(universalPool[uIdx++]);
      else if (tIdx < topicPool.length) picked.push(topicPool[tIdx++]);
    } else {
      if (tIdx < topicPool.length) picked.push(topicPool[tIdx++]);
      else if (uIdx < universalPool.length) picked.push(universalPool[uIdx++]);
    }
  }

  return picked;
}

/**
 * Selects the learner's weakest 10–15 words for the BBC-style British solo radio monologue:
 * - Prioritizes `box <= 2`, highest `wrongCount`, overdue status, lowest box, and lowest accuracy.
 * - Exposes `weakLearnedCount` so `DashboardView` can display exact pending weak word counts.
 * - Falls back cleanly to lower-mastery learned words or starter words when few words are learned.
 */
export function selectWeakWordsForRadio(
  progress: Record<string, WordProgress>,
  vocabCatalog: readonly VocabEntry[] = VOCAB_LIST,
  options?: WeakWordSelectionOptions,
): WeakWordsRadioSelection {
  const minWords = Math.max(1, options?.minWords ?? 10);
  const maxWords = Math.max(minWords, options?.maxWords ?? 15);
  const nowMs = (options?.now ?? new Date()).getTime();
  const includeStarterFallback = options?.includeStarterFallback ?? true;

  const pool = options?.topic
    ? vocabCatalog.filter((entry) => entry.topic === options.topic)
    : vocabCatalog;

  const learnedRanked: Array<SelectedWeakWord & { nextMs: number }> = [];
  const unlearnedPool: VocabEntry[] = [];
  let weakLearnedCount = 0;

  for (const entry of pool) {
    const p = progress[entry.id];
    if (!p) {
      unlearnedPool.push(entry);
      continue;
    }

    const nextMsRaw = Date.parse(p.nextReviewAt);
    const nextMs = Number.isFinite(nextMsRaw) ? nextMsRaw : 0;
    const isOverdue = nextMs <= nowMs;
    const accuracy = p.attempts > 0 ? p.correctCount / p.attempts : null;
    const isWeakLearned = p.box <= 2 || p.wrongCount > 0;
    if (isWeakLearned) {
      weakLearnedCount += 1;
    }

    learnedRanked.push({
      entry,
      progress: p,
      isWeakLearned,
      isLearned: true,
      isOverdue,
      accuracy,
      nextMs,
    });
  }

  learnedRanked.sort((a, b) => {
    const pa = a.progress!;
    const pb = b.progress!;

    // 1. Strictly prioritize Box 0–2 weak words ahead of Box 3–5
    const aBoxWeak = pa.box <= 2 ? 0 : 1;
    const bBoxWeak = pb.box <= 2 ? 0 : 1;
    if (aBoxWeak !== bBoxWeak) return aBoxWeak - bBoxWeak;

    // 2. Higher wrong / lapse count first
    if (pa.wrongCount !== pb.wrongCount) return pb.wrongCount - pa.wrongCount;

    // 3. Overdue / due items ahead of future items
    if (a.isOverdue !== b.isOverdue) return a.isOverdue ? -1 : 1;

    // 4. Lower accuracy first
    const aAcc = a.accuracy ?? 0;
    const bAcc = b.accuracy ?? 0;
    if (Math.abs(aAcc - bAcc) > 1e-6) return aAcc - bAcc;

    // 5. Lower Leitner box first
    if (pa.box !== pb.box) return pa.box - pb.box;

    // 6. Earlier nextReviewAt first
    if (a.nextMs !== b.nextMs) return a.nextMs - b.nextMs;

    return a.entry.id.localeCompare(b.entry.id);
  });

  // Target count: take all weak words up to maxWords (10–15), or backfill to minWords (10) when weak words < minWords
  const desiredCount = Math.min(
    maxWords,
    Math.max(minWords, weakLearnedCount),
  );

  const selectedItems: SelectedWeakWord[] = learnedRanked
    .slice(0, desiredCount)
    .map(({ nextMs: _nextMs, ...item }) => item);

  let usedStarterFallback = false;
  if (selectedItems.length < minWords && includeStarterFallback && unlearnedPool.length > 0) {
    const needed = minWords - selectedItems.length;
    const fillers = pickStarterFallbackWords(unlearnedPool, needed, options?.topic);
    if (fillers.length > 0) {
      usedStarterFallback = true;
      for (const filler of fillers) {
        selectedItems.push({
          entry: filler,
          progress: undefined,
          isWeakLearned: false,
          isLearned: false,
          isOverdue: false,
          accuracy: null,
        });
      }
    }
  }

  return {
    words: selectedItems.map((item) => item.entry),
    items: selectedItems,
    weakLearnedCount,
    totalLearnedCount: learnedRanked.length,
    usedStarterFallback,
  };
}

/**
 * Generates a `/<skillName>` prompt requesting a 3-minute BBC-style solo British radio
 * presenter monologue weaving in the learner's 10–15 weakest vocabulary words
 * (explicitly single-voice with NO `Host A / Host B` labels so Gemini read-aloud flows smoothly).
 */
export function buildWeakWordsDialoguePrompt(
  options: WeakWordsDialoguePromptInput,
): string {
  const skill = normalizeGeminiSkillName(options.skillName);
  const maxWords = Math.max(1, options.maxWords ?? 15);

  const selectedWords: readonly VocabEntry[] =
    options.words && options.words.length > 0
      ? options.words.slice(0, maxWords)
      : selectWeakWordsForRadio(
          options.progress ?? {},
          options.vocabCatalog ?? VOCAB_LIST,
          {
            minWords: options.minWords ?? 10,
            maxWords,
            topic: options.topic,
            now: options.now,
          },
        ).words;

  const wordLines = selectedWords.map((entry, idx) => {
    const collocations =
      entry.collocations.length > 0
        ? entry.collocations.slice(0, 2).join('; ')
        : entry.word;
    const upgrade = entry.upgradeFrom?.trim() || entry.word;
    return `${idx + 1}. **${entry.word}**（${entry.zhMeaning}｜B1→C1 升級：${upgrade}｜地道搭配：${collocations}）`;
  });

  return [
    `/${skill}`,
    '請為我撰寫一段約 **3 分鐘（約 380–450 英文字）的 BBC Radio 4 風格英式電台單人主持獨白（Solo British Radio Presenter Monologue）**，將我目前最需要鞏固的 IELTS Band 8.0 弱項詞彙自然串連成一篇有深度、具社會觀察力的英式時事評論隨筆。',
    '',
    '## 嚴格聲音與格式要求（供 Gemini 朗讀／通勤聽力用）',
    '- **單一主持流暢獨白（Single Smooth Presenter Voice）**：請以單一英國電台主持口吻一氣呵成撰寫，**絕對不要**出現任何雙人對話標籤（strictly single-voice monologue — NO multi-speaker dialogue tags, speaker prefixes, stage directions, or sound-effect brackets）。',
    '- 語氣自然沉穩、地道英式學術與公共議題用詞（British English spelling & cadence），句式長短有致，極適合直接按 Gemini「朗讀（Read Aloud）」邊搭車邊聽。',
    '- 每個目標詞彙在英文獨白中自然融入並以 **粗體** 標示 1 次，優先示範其高分搭配（collocation）。',
    '',
    `## 本次需融入的弱項詞彙清單（共 ${selectedWords.length} 詞）`,
    ...(wordLines.length > 0 ? wordLines : ['（尚未指定詞彙，請挑選 10 個 IELTS Band 8 核心論證詞彙）']),
    '',
    '## 輸出結構',
    '1. **Part 1 — 英文單人電台獨白正文**：純英文連續段落（無講者標籤、無中途中文插話，方便直接由頭到尾語音朗讀）。',
    '2. **Part 2 — 香港繁體中文重點速覽**：於獨白結束分隔線後，用精簡要點列出各目標詞在文中的搭配用法與 B1→C1 升級記憶點。',
  ].join('\n');
}

/**
 * Generates a concise `/<skillName>` prompt when a learner misses a flashcard,
 * guided cloze, or audio dictation card in StudySession, asking Gemini to explain
 * why it was missed, nuances vs `upgradeFrom`, and 1 memory hook + quick check.
 */
export function buildStudyWrongExplainPrompt({
  skillName,
  word,
  pos,
  band,
  zhMeaning,
  upgradeFrom,
  collocations,
  exampleSentence,
  clozeSentence,
  userAnswer,
  questionMode,
}: StudyWrongExplainPromptInput): string {
  const skill = normalizeGeminiSkillName(skillName);
  const posLabel = POS_DISPLAY_LABELS[pos] ?? pos;
  const modeLabel = questionMode
    ? QUESTION_MODE_LABELS[questionMode] ?? questionMode
    : '詞彙練習 (Vocab Recall)';
  const cleanUserAnswer = userAnswer?.trim();
  const collocationText =
    collocations.length > 0 ? collocations.slice(0, 3).join(', ') : '（未提供）';

  return [
    `/${skill}`,
    '我在 IELTS Band 8.0 詞彙訓練答錯了以下一題，請用**簡明香港書面繁體中文**配搭**地道英式學術英文例句**幫我極速拆解盲點：',
    '',
    '## 答錯題目資料',
    `- 目標詞彙：**${word.trim()}**（${posLabel} · Band ${band}）`,
    `- 核心詞義：${zhMeaning.trim()}`,
    `- B1→C1 升級對照（upgradeFrom）：${upgradeFrom.trim()}`,
    `- 常用高分搭配：${collocationText}`,
    `- 參考例句：${exampleSentence.trim()}`,
    ...(clozeSentence?.trim() ? [`- 原題句子：${clozeSentence.trim()}`] : []),
    `- 題型模式：${modeLabel}`,
    `- 我的作答：${cleanUserAnswer ? `\`${cleanUserAnswer}\`` : '（未作答／直接看答案）'}`,
    '',
    '## 請精簡回答以下 3 點（手機一屏易讀）',
    '1. **點解會答錯／易混位**：針對我的作答與題型，1–2 句點出拼寫、詞性屈折（word form）、聽音辨字或語境搭配上的盲點。',
    `2. **語感與升級差異（vs \`${upgradeFrom.trim()}\`）**：清楚對比 **${word.trim()}** 與基礎詞在學術語氣（register）、精準度及搭配限制上的分別。`,
    '3. **1 個記憶掛鈎 + 即時快測（Quick Check）**：提供 1 個拆字／聯想記憶法，並出 1 句全新 IELTS 挖空短句等我即場回覆試填。',
  ].join('\n');
}

function copyViaExecCommandFallback(text: string): boolean {
  if (typeof document === 'undefined' || !document.body) return false;
  if (typeof document.execCommand !== 'function') return false;

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.setAttribute('aria-hidden', 'true');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  textarea.style.fontSize = '16px';

  document.body.appendChild(textarea);
  try {
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    return Boolean(document.execCommand('copy'));
  } catch {
    return false;
  } finally {
    if (textarea.parentNode) {
      textarea.parentNode.removeChild(textarea);
    }
  }
}

/**
 * Returns true only when Web Share API is available on a touch/mobile device
 * (coarse pointer or touch points), avoiding broken/hanging desktop Web Share sheets.
 */
export function supportsMobileNativeShare(): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return false;
  }
  if (typeof window === 'undefined') return false;
  const hasCoarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const hasTouchPoints =
    typeof navigator.maxTouchPoints === 'number' &&
    navigator.maxTouchPoints > 0;
  return hasCoarsePointer || hasTouchPoints;
}

/**
 * Hands off a prepared prompt to Gemini:
 * - When `preferShare` is true and `navigator.share` is available, invokes the native share sheet
 *   (catching user-cancelled `AbortError` cleanly without throwing or opening a popup, and guarding
 *   against non-settling share sheets when `shareTimeoutMs` is provided).
 * - Otherwise copies the prompt via `navigator.clipboard.writeText` with an iOS-safe hidden
 *   `<textarea>` + `document.execCommand('copy')` fallback, then opens `https://gemini.google.com/app`
 *   (unless `openUrl` is overridden or set to `''`).
 */
export async function handoffToGemini(
  promptText: string,
  options?: GeminiHandoffOptions,
): Promise<GeminiHandoffResult> {
  if (!promptText || !promptText.trim()) {
    return {
      copied: false,
      shared: false,
      opened: false,
      method: 'none',
    };
  }

  if (
    options?.preferShare &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function'
  ) {
    const shareData: ShareData = {
      ...(options.title?.trim() ? { title: options.title.trim() } : {}),
      text: promptText,
    };

    const canAttemptShare =
      typeof navigator.canShare !== 'function' || navigator.canShare(shareData);

    if (canAttemptShare) {
      let timeoutId: ReturnType<typeof setTimeout> | null = null;
      try {
        const sharePromise = navigator.share(shareData);
        if (options.shareTimeoutMs && options.shareTimeoutMs > 0) {
          const timeoutPromise = new Promise<'timeout'>((resolve) => {
            timeoutId = setTimeout(() => resolve('timeout'), options.shareTimeoutMs);
          });
          const outcome = await Promise.race([
            sharePromise.then(() => 'shared' as const),
            timeoutPromise,
          ]);
          if (outcome === 'timeout') {
            sharePromise.catch(() => undefined);
            return {
              copied: false,
              shared: false,
              opened: false,
              method: 'none',
              timedOut: true,
            };
          }
        } else {
          await sharePromise;
        }
        return {
          copied: false,
          shared: true,
          opened: false,
          method: 'share',
        };
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return {
            copied: false,
            shared: false,
            opened: false,
            method: 'none',
          };
        }
        // Non-AbortError share failure falls through to clipboard + URL handoff
      } finally {
        if (timeoutId !== null) {
          clearTimeout(timeoutId);
        }
      }
    }
  }

  let copied = false;
  let method: GeminiHandoffMethod = 'none';

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(promptText);
      copied = true;
      method = 'clipboard';
    }
  } catch {
    copied = false;
  }

  if (!copied) {
    const fallbackOk = copyViaExecCommandFallback(promptText);
    if (fallbackOk) {
      copied = true;
      method = 'fallback';
    }
  }

  if (!copied) {
    return {
      copied: false,
      shared: false,
      opened: false,
      method: 'none',
    };
  }

  const targetUrl =
    options?.openUrl !== undefined ? options.openUrl.trim() : DEFAULT_GEMINI_APP_URL;

  let opened = false;
  if (targetUrl && typeof window !== 'undefined' && typeof window.open === 'function') {
    try {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
      opened = true;
    } catch {
      opened = false;
    }
  }

  return {
    copied,
    shared: false,
    opened,
    method,
  };
}
