import type { AiProvider, PartOfSpeech, VocabEntry } from '../types/ielts';
import { requestByokAiReview, type ByokReviewResult } from './aiReview';

export interface ClickLexiconData {
  v: number;
  e: Record<string, [string, string, string]>;
  f: Record<string, string>;
}

export interface WordLookupResult {
  surfaceWord: string;
  normalized: string;
  lemma: string;
  pos: string;
  ipa: string;
  zhMeaning: string;
  foundInLexicon: boolean;
  isCommonStopword: boolean;
  inVocabEntry: VocabEntry | null;
}

export interface ContextualWordExplainPromptParams {
  word: string;
  lemma: string;
  sentence: string;
  baseMeaning?: string;
}

export interface ContextualWordExplainParams extends ContextualWordExplainPromptParams {
  provider: AiProvider;
  apiKey: string;
  model?: string;
  customBaseUrl?: string;
  fetchImpl?: typeof fetch;
}

const COMPACT_POS_FROM_VOCAB: Record<PartOfSpeech, string> = {
  verb: 'v',
  noun: 'n',
  adj: 'adj',
  adv: 'adv',
  phrase: 'phr',
};

const COMMON_STOPWORDS = new Set<string>([
  // Articles & determiners
  'a',
  'an',
  'the',
  'this',
  'that',
  'these',
  'those',
  'all',
  'any',
  'both',
  'each',
  'either',
  'neither',
  'every',
  'few',
  'many',
  'more',
  'most',
  'much',
  'no',
  'none',
  'one',
  'other',
  'another',
  'several',
  'some',
  'such',
  'own',
  'same',
  // Conjunctions
  'and',
  'or',
  'but',
  'nor',
  'yet',
  'so',
  'if',
  'whether',
  'because',
  'although',
  'though',
  'while',
  'whilst',
  'unless',
  'until',
  'once',
  'than',
  'as',
  // Prepositions
  'of',
  'to',
  'in',
  'on',
  'at',
  'by',
  'for',
  'with',
  'from',
  'into',
  'onto',
  'upon',
  'over',
  'under',
  'about',
  'above',
  'across',
  'after',
  'against',
  'along',
  'among',
  'amongst',
  'around',
  'before',
  'behind',
  'below',
  'beneath',
  'beside',
  'between',
  'beyond',
  'during',
  'except',
  'near',
  'off',
  'out',
  'outside',
  'past',
  'per',
  'since',
  'through',
  'throughout',
  'till',
  'toward',
  'towards',
  'underneath',
  'up',
  'via',
  'within',
  'without',
  'vs',
  // Pronouns
  'i',
  'me',
  'my',
  'mine',
  'myself',
  'you',
  'your',
  'yours',
  'yourself',
  'yourselves',
  'he',
  'him',
  'his',
  'himself',
  'she',
  'her',
  'hers',
  'herself',
  'it',
  'its',
  'itself',
  'we',
  'us',
  'our',
  'ours',
  'ourselves',
  'they',
  'them',
  'their',
  'theirs',
  'themselves',
  'who',
  'whom',
  'whose',
  'which',
  'what',
  'where',
  'when',
  'why',
  'how',
  // Auxiliaries, modals & core function verbs
  'be',
  'am',
  'is',
  'are',
  'was',
  'were',
  'been',
  'being',
  'have',
  'has',
  'had',
  'having',
  'do',
  'does',
  'did',
  'doing',
  'done',
  'will',
  'would',
  'shall',
  'should',
  'can',
  'could',
  'may',
  'might',
  'must',
  'ought',
  // Basic adverbs & negation
  'not',
  'very',
  'too',
  'also',
  'just',
  'only',
  'even',
  'still',
  'already',
  'here',
  'there',
  'then',
  'now',
  'well',
  'etc',
]);

let loadedLexicon: ClickLexiconData | null = null;
let lexiconPromise: Promise<ClickLexiconData> | null = null;

function isValidLexiconPayload(value: unknown): value is ClickLexiconData {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<ClickLexiconData>;
  return (
    typeof candidate.v === 'number' &&
    Boolean(candidate.e && typeof candidate.e === 'object') &&
    Boolean(candidate.f && typeof candidate.f === 'object')
  );
}

/**
 * Lazily loads `clickLexicon.json` via dynamic import so Vite splits it into an
 * independent async chunk without blocking first paint. Subsequent calls reuse
 * the same cached promise / parsed object.
 */
export function preloadClickLexicon(): Promise<ClickLexiconData> {
  if (loadedLexicon) {
    return Promise.resolve(loadedLexicon);
  }
  if (!lexiconPromise) {
    lexiconPromise = import('../data/clickLexicon.json')
      .then((mod) => {
        const raw: unknown =
          mod && typeof mod === 'object' && 'default' in mod
            ? (mod as { default: unknown }).default
            : mod;
        if (!isValidLexiconPayload(raw)) {
          throw new Error('Invalid clickLexicon.json payload');
        }
        loadedLexicon = raw;
        return raw;
      })
      .catch((err) => {
        lexiconPromise = null;
        throw err;
      });
  }
  return lexiconPromise;
}

export function getLoadedClickLexicon(): ClickLexiconData | null {
  return loadedLexicon;
}

export function isClickLexiconLoaded(): boolean {
  return loadedLexicon !== null;
}

function foldLatinDiacritics(input: string): string {
  return input.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Normalizes a clicked/scanned English token to a clean lowercase lookup key:
 * - folds Latin diacritics (e.g. `cafés` -> `cafes`)
 * - normalizes curly apostrophes (`’` / `‘`) to `'`
 * - strips leading/trailing punctuation and digits
 * - strips trailing possessive `'s`
 * - returns `''` for pure numbers, blanks, or single-letter non-words (keeps `a`, `i`)
 */
export function normalizeLookupToken(raw: string): string {
  if (!raw) return '';
  let token = foldLatinDiacritics(raw.trim()).toLowerCase();
  token = token.replace(/[\u2018\u2019\u02BC]/g, "'");
  token = token.replace(/^[^a-z]+|[^a-z]+$/g, '');
  if (!token) return '';
  token = token.replace(/'s$/i, '');
  token = token.replace(/^[^a-z]+|[^a-z]+$/g, '');
  if (!token) return '';
  if (token.length === 1 && token !== 'a' && token !== 'i') {
    return '';
  }
  return token;
}

export function isCommonStopword(lemma: string): boolean {
  const norm = normalizeLookupToken(lemma);
  if (!norm) return false;
  return COMMON_STOPWORDS.has(norm);
}

interface LexiconMatch {
  lemma: string;
  pos: string;
  ipa: string;
  zhMeaning: string;
}

function checkDirectOrForm(
  candidate: string,
  lexicon: ClickLexiconData
): LexiconMatch | null {
  if (!candidate) return null;
  const direct = lexicon.e[candidate];
  if (direct) {
    return {
      lemma: candidate,
      pos: direct[0],
      ipa: direct[1],
      zhMeaning: direct[2],
    };
  }
  const mapped = lexicon.f[candidate];
  if (mapped) {
    const entry = lexicon.e[mapped];
    if (entry) {
      return {
        lemma: mapped,
        pos: entry[0],
        ipa: entry[1],
        zhMeaning: entry[2],
      };
    }
  }
  return null;
}

function generateOrthographicVariants(word: string): string[] {
  const variants: string[] = [];
  if (word.endsWith('ize')) variants.push(`${word.slice(0, -3)}ise`);
  if (word.endsWith('ized')) variants.push(`${word.slice(0, -4)}ised`, `${word.slice(0, -4)}ise`);
  if (word.endsWith('izing')) variants.push(`${word.slice(0, -5)}ising`, `${word.slice(0, -5)}ise`);
  if (word.endsWith('izes')) variants.push(`${word.slice(0, -4)}ises`, `${word.slice(0, -4)}ise`);
  if (word.endsWith('ization')) variants.push(`${word.slice(0, -7)}isation`);
  if (word.endsWith('izations')) variants.push(`${word.slice(0, -8)}isation`);
  if (word.endsWith('or') && word.length > 4) variants.push(`${word.slice(0, -2)}our`);
  if (word.endsWith('ors') && word.length > 5) variants.push(`${word.slice(0, -3)}our`);
  if (word.endsWith('er') && word.length > 4) variants.push(`${word.slice(0, -2)}re`);
  return variants;
}

function generateInflectionCandidates(word: string): string[] {
  const candidates: string[] = [];
  const push = (c: string) => {
    if (c && c.length >= 2 && c !== word && !candidates.includes(c)) {
      candidates.push(c);
    }
  };

  for (const variant of generateOrthographicVariants(word)) {
    push(variant);
  }

  // Plurals & 3rd-person singular verbs
  if (word.endsWith('ies') && word.length > 4) {
    push(`${word.slice(0, -3)}y`);
  }
  if (word.endsWith('ves') && word.length > 4) {
    push(`${word.slice(0, -3)}fe`);
    push(`${word.slice(0, -3)}f`);
  }
  if (word.endsWith('es') && word.length > 4) {
    const minus2 = word.slice(0, -2);
    if (/(s|sh|ch|x|z|o)$/.test(minus2)) {
      push(minus2);
    }
    push(word.slice(0, -1));
  }
  if (
    word.endsWith('s') &&
    word.length > 3 &&
    !word.endsWith('ss') &&
    !word.endsWith('us') &&
    !word.endsWith('is') &&
    !word.endsWith('ous')
  ) {
    push(word.slice(0, -1));
  }

  // Past tense & past participles
  if (word.endsWith('ied') && word.length > 4) {
    push(`${word.slice(0, -3)}y`);
  }
  if (word.endsWith('ed') && word.length > 4) {
    const stemE = word.slice(0, -1);
    const stem = word.slice(0, -2);
    push(stemE);
    push(stem);
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      push(stem.slice(0, -1));
    }
    if (stem.endsWith('ck')) {
      push(stem.slice(0, -1));
    }
  }

  // Present participles & gerunds
  if (word.endsWith('ying') && word.length > 5) {
    push(`${word.slice(0, -4)}ie`);
  }
  if (word.endsWith('ing') && word.length >= 5) {
    const stem = word.slice(0, -3);
    push(stem);
    push(`${stem}e`);
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      push(stem.slice(0, -1));
    }
    if (stem.endsWith('ck')) {
      push(stem.slice(0, -1));
    }
  }

  // Comparatives & superlatives
  if (word.endsWith('ier') && word.length > 4) {
    push(`${word.slice(0, -3)}y`);
  }
  if (word.endsWith('iest') && word.length > 5) {
    push(`${word.slice(0, -4)}y`);
  }
  if (word.endsWith('er') && word.length > 4) {
    const stem = word.slice(0, -2);
    push(stem);
    push(word.slice(0, -1));
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      push(stem.slice(0, -1));
    }
  }
  if (word.endsWith('est') && word.length > 4) {
    const stem = word.slice(0, -3);
    push(stem);
    push(word.slice(0, -2));
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      push(stem.slice(0, -1));
    }
  }

  return candidates;
}

function lookupSingleTokenInLexicon(
  token: string,
  lexicon: ClickLexiconData
): LexiconMatch | null {
  const exact = checkDirectOrForm(token, lexicon);
  if (exact) return exact;

  for (const candidate of generateInflectionCandidates(token)) {
    const hit = checkDirectOrForm(candidate, lexicon);
    if (hit) return hit;
    for (const variant of generateOrthographicVariants(candidate)) {
      const variantHit = checkDirectOrForm(variant, lexicon);
      if (variantHit) return variantHit;
    }
  }

  return null;
}

function lookupTokenInLexicon(
  normalized: string,
  lexicon: ClickLexiconData | null
): LexiconMatch | null {
  if (!lexicon || !normalized) return null;

  // 1. Direct lookup on full token (covers single words and idiomatic hyphenated compounds)
  const direct = lookupSingleTokenInLexicon(normalized, lexicon);
  if (direct) return direct;

  // 2. Hyphenated compound decomposition fallback
  if (normalized.includes('-')) {
    const rawParts = normalized.split('-');
    const validParts = rawParts
      .map((part) => normalizeLookupToken(part))
      .filter((part) => part.length > 0);

    if (validParts.length >= 2) {
      const resolvedParts: LexiconMatch[] = [];
      for (const part of validParts) {
        const hit = lookupSingleTokenInLexicon(part, lexicon);
        if (!hit) {
          return null;
        }
        resolvedParts.push(hit);
      }

      const lastPart = resolvedParts[resolvedParts.length - 1];
      const joinedIpa = resolvedParts
        .map((p) => p.ipa.replace(/^\/|\/$/g, '').trim())
        .filter(Boolean)
        .join(' ');
      const joinedZh = resolvedParts
        .map((p) => p.zhMeaning.split(/[；、,]/)[0].trim())
        .filter(Boolean)
        .join('＋');

      return {
        lemma: normalized,
        pos: lastPart.pos || 'adj',
        ipa: joinedIpa ? `/${joinedIpa}/` : '',
        zhMeaning: joinedZh,
      };
    }
  }

  return null;
}

function matchVocabEntry(
  normalized: string,
  resolvedLemma: string,
  vocabList?: readonly VocabEntry[]
): VocabEntry | null {
  if (!vocabList || vocabList.length === 0 || !normalized) return null;

  const targets = new Set<string>([normalized]);
  if (resolvedLemma) targets.add(resolvedLemma);
  for (const cand of generateInflectionCandidates(normalized)) {
    targets.add(cand);
  }

  const isSingleTokenPhrase = (raw: string): string | null => {
    const trimmed = raw.trim();
    if (!trimmed || /\s/.test(trimmed)) return null;
    const norm = normalizeLookupToken(trimmed);
    return norm || null;
  };

  // Pass 1: Direct headword match
  for (const entry of vocabList) {
    const head = isSingleTokenPhrase(entry.word);
    if (head && targets.has(head)) {
      return entry;
    }
  }

  // Pass 2: acceptedForms match (single-token forms only)
  for (const entry of vocabList) {
    for (const form of entry.acceptedForms ?? []) {
      const normForm = isSingleTokenPhrase(form);
      if (normForm && (normForm === normalized || (resolvedLemma && normForm === resolvedLemma))) {
        return entry;
      }
    }
  }

  // Pass 3: wordFamily values match (single-token values only)
  for (const entry of vocabList) {
    const wf = entry.wordFamily;
    if (!wf) continue;
    for (const value of Object.values(wf)) {
      if (typeof value !== 'string') continue;
      const normVal = isSingleTokenPhrase(value);
      if (normVal && (normVal === normalized || (resolvedLemma && normVal === resolvedLemma))) {
        return entry;
      }
    }
  }

  return null;
}

/**
 * Synchronous 0ms offline lookup.
 * - Resolves normalization + inflection/lemma mapping via `lexicon` (defaults to the loaded singleton).
 * - Links directly to any matching core/harvested `VocabEntry` via `word`, `acceptedForms`, or `wordFamily`.
 * - Falls back cleanly to `VocabEntry` metadata if the lazy lexicon has not loaded yet.
 */
export function resolveWordLookup(
  surfaceWord: string,
  vocabList?: VocabEntry[],
  lexicon?: ClickLexiconData | null
): WordLookupResult {
  const normalized = normalizeLookupToken(surfaceWord);
  if (!normalized) {
    return {
      surfaceWord,
      normalized: '',
      lemma: '',
      pos: '',
      ipa: '',
      zhMeaning: '',
      foundInLexicon: false,
      isCommonStopword: false,
      inVocabEntry: null,
    };
  }

  const activeLexicon = lexicon !== undefined ? lexicon : loadedLexicon;
  const lexHit = lookupTokenInLexicon(normalized, activeLexicon);
  const candidateLemma = lexHit?.lemma ?? normalized;
  const inVocabEntry = matchVocabEntry(normalized, candidateLemma, vocabList);

  if (lexHit) {
    return {
      surfaceWord,
      normalized,
      lemma: lexHit.lemma,
      pos: lexHit.pos,
      ipa: lexHit.ipa,
      zhMeaning: lexHit.zhMeaning,
      foundInLexicon: true,
      isCommonStopword: isCommonStopword(lexHit.lemma),
      inVocabEntry,
    };
  }

  if (inVocabEntry) {
    const entryHead = normalizeLookupToken(inVocabEntry.word) || normalized;
    const isDirectHeadOrInflection =
      entryHead === normalized ||
      generateInflectionCandidates(normalized).includes(entryHead);
    const lemma = isDirectHeadOrInflection ? entryHead : normalized;
    return {
      surfaceWord,
      normalized,
      lemma,
      pos: COMPACT_POS_FROM_VOCAB[inVocabEntry.pos] ?? inVocabEntry.pos,
      ipa: inVocabEntry.ipa,
      zhMeaning: inVocabEntry.zhMeaning,
      foundInLexicon: false,
      isCommonStopword: isCommonStopword(lemma),
      inVocabEntry,
    };
  }

  return {
    surfaceWord,
    normalized,
    lemma: normalized,
    pos: '',
    ipa: '',
    zhMeaning: '',
    foundInLexicon: false,
    isCommonStopword: isCommonStopword(normalized),
    inVocabEntry: null,
  };
}

/**
 * Ensures the lazy click lexicon chunk is loaded, then resolves `surfaceWord`.
 */
export async function lookupWordAsync(
  surfaceWord: string,
  vocabList?: VocabEntry[]
): Promise<WordLookupResult> {
  const lexicon = await preloadClickLexicon();
  return resolveWordLookup(surfaceWord, vocabList, lexicon);
}

/**
 * Builds a concise IELTS Band 8.0 Hong Kong Traditional Chinese prompt for
 * BYOK AI contextual explanation of a clicked word inside its original sentence.
 */
export function buildContextualWordExplainPrompt({
  word,
  lemma,
  sentence,
  baseMeaning,
}: ContextualWordExplainPromptParams): string {
  const cleanWord = word.trim() || lemma.trim();
  const cleanLemma = lemma.trim() || normalizeLookupToken(cleanWord);
  const cleanSentence = sentence.trim();
  const cleanBaseMeaning = baseMeaning?.trim();

  return [
    '你是一位資深 IELTS Band 8.0 英文導師，專門指導香港母語為粵語的進階學習者。',
    '請以**簡明、地道嘅香港繁體中文**（配合準確英式學術英文例句）深度拆解以下英文單字在原句中的用法：',
    '',
    '## 目標詞彙與原句語境',
    `- 點擊詞形（Surface Form）：**${cleanWord}**`,
    `- 詞根原形（Lemma）：**${cleanLemma}**`,
    ...(cleanBaseMeaning ? [`- 離線基礎釋義：${cleanBaseMeaning}`] : []),
    `- 原句語境：「${cleanSentence}」`,
    '',
    '## 請簡潔精準回答以下 4 點（總長度控制在 220 字以內）',
    '1. **本句語境精解**：解釋呢個詞喺上面句中嘅確切意思、語氣（register）同為何比普通同義詞更精準。',
    '2. **詞性與文法細節**：指出本句點解用呢個形態（如單複數、時態、分詞、介詞配搭等）。',
    '3. **IELTS 高分搭配與同義替換**：列出 2–3 個最常考嘅地道學術 collocations 或 Band 7.5–8.0 paraphrases。',
    '4. **Task 2 即用示範句**：寫 1 句自然嘅 IELTS Academic 示範句（以 **粗體** 標示該詞），並附 1 句中文使用提醒。',
  ].join('\n');
}

/**
 * Sends a contextual deep-explanation request via the user's BYOK Gemini/OpenAI key,
 * reusing `requestByokAiReview` without blocking 0ms offline lookup.
 */
export async function requestContextualWordExplain({
  provider,
  apiKey,
  model,
  customBaseUrl,
  word,
  lemma,
  sentence,
  baseMeaning,
  fetchImpl,
}: ContextualWordExplainParams): Promise<ByokReviewResult> {
  const prompt = buildContextualWordExplainPrompt({
    word,
    lemma,
    sentence,
    baseMeaning,
  });

  return requestByokAiReview({
    provider,
    apiKey,
    model,
    customBaseUrl,
    prompt,
    fetchImpl,
  });
}
