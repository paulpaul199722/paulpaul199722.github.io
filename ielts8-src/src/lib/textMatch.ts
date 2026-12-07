import type { VocabEntry } from '../types/ielts';

export type ClozeEvaluationStatus =
  | 'exact'
  | 'accepted_form'
  | 'close_typo'
  | 'wrong';

export interface ClozeEvaluation {
  status: ClozeEvaluationStatus;
  /** True when the learner matched exact clozeAnswer or an accepted form. */
  isUnderstood: boolean;
  isExact: boolean;
  normalizedInput: string;
  expectedAnswer: string;
  matchedForm?: string;
  distance?: number;
  feedbackZh: string;
}

export type DiffSegmentKind = 'same' | 'missing' | 'extra' | 'wrong';

export interface SpellingDiffSegment {
  text: string;
  kind: DiffSegmentKind;
}

export interface SpellingDiffResult {
  typedSegments: SpellingDiffSegment[];
  expectedSegments: SpellingDiffSegment[];
}

export interface TargetWordMatchSummary {
  usedWordIds: string[];
  matchesById: Record<string, string[]>;
}

const TYPO_MIN_LENGTH = 5;

const NEGATIVE_PREFIXES = ['non-', 'non', 'un', 'in', 'im', 'ir', 'il', 'dis'] as const;

const UK_US_OUR_STEMS = new Set([
  'rigour',
  'rigor',
  'labour',
  'labor',
  'behaviour',
  'behavior',
  'favour',
  'favor',
  'honour',
  'honor',
  'colour',
  'color',
  'neighbour',
  'neighbor',
  'humour',
  'humor',
  'harbour',
  'harbor',
  'vigour',
  'vigor',
  'endeavour',
  'endeavor',
]);

const OPTIONAL_HYPHEN_PREFIXES = [
  'counter',
  'over',
  'under',
  'cyber',
  'well',
  'co',
  're',
  'self',
  'bio',
  'eco',
  'infra',
  'socio',
  'macro',
  'micro',
  'multi',
  'inter',
  'cross',
  'anti',
  'non',
] as const;

const IDIOM_MODIFIER_VERBS = new Set([
  'shed',
  'sheds',
  'shedding',
  'gain',
  'gains',
  'gained',
  'gaining',
  'give',
  'gives',
  'gave',
  'given',
  'giving',
]);

const IDIOM_MODIFIER_NOUNS = new Set(['light', 'traction', 'rise']);

/** Folds standard UK/US orthographic variants into a canonical spelling for comparison. */
function canonicalizeOrthography(normalized: string): string {
  return normalized
    .split(' ')
    .map((word) => {
      if (!word) return word;
      return word
        .split('-')
        .map((part) => canonicalizeSingleToken(part))
        .join('-');
    })
    .join(' ');
}

function canonicalizeSingleToken(token: string): string {
  if (!token) return token;
  let t = token;

  // -ize/-izes/-ized/-izing/-ization(s) -> -ise/... (require >=3 stem chars so size/prize/seize stay distinct)
  t = t.replace(/^([a-z]{3,})iz(e|es|ed|ing|ation|ations)$/, '$1is$2');
  // -yze/-yzes/-yzed/-yzing -> -yse/...
  t = t.replace(/^([a-z]{3,})yz(e|es|ed|ing)$/, '$1ys$2');
  // Specific UK/US stems (-our/-or, ageing/aging, liveability/livability, scepticism/skepticism, defence/defense, programme/program)
  if (UK_US_OUR_STEMS.has(t)) {
    t = t.replace(/our$/, 'or');
  } else {
    t = t
      .replace(/^(behavi|fav|hon|col|neighb|lab|rig|vig|hum|harb|endeav)our(al|s|ed|ing|able|ably)?$/, '$1or$2')
      .replace(/^ageing$/, 'aging')
      .replace(/^liveab(ility|le|ly)$/, 'livab$1')
      .replace(/^sceptic(al|ally|ism|s)?$/, 'skeptic$1')
      .replace(/^(defen|offen|licen)c(e|es)$/, '$1s$2')
      .replace(/^programm(e|es)$/, (_, suffix: string) => (suffix === 'es' ? 'programs' : 'program'));
  }

  return t;
}

/** Checks whether two normalized answers are equivalent under UK↔US spelling and hyphen/space conventions. */
function areEquivalentAnswers(normalizedA: string, normalizedB: string): boolean {
  if (normalizedA === normalizedB) return true;
  const canonA = canonicalizeOrthography(normalizedA);
  const canonB = canonicalizeOrthography(normalizedB);
  if (canonA === canonB) return true;

  // Hyphen <-> space equivalence (e.g. "cost-effective" === "cost effective", "well-rounded" === "well rounded")
  const spacedA = canonA.replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
  const spacedB = canonB.replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
  if (spacedA === spacedB) return true;

  // Hyphen <-> closed compound equivalence ONLY when at least one side explicitly contains a hyphen
  // (e.g. "counter-productive" === "counterproductive", "over-burdened" === "overburdened",
  // while keeping missing spaces in ordinary phrases like "stemsfrom" vs "stems from" as close_typo).
  if (canonA.includes('-') || canonB.includes('-')) {
    const joinedA = canonA.replace(/-/g, '');
    const joinedB = canonB.replace(/-/g, '');
    if (joinedA === joinedB) return true;
  }

  return false;
}

/**
 * Returns true when two single/lead words appear to be opposite-polarity derivatives
 * differing by a negative prefix (e.g., "sustainable" vs "unsustainable",
 * "tangible" vs "intangible", "renewable" vs "non-renewable", "literacy" vs "illiteracy").
 */
function hasNegativePrefixDifference(normalizedA: string, normalizedB: string): boolean {
  const leadA = normalizedA.split(' ')[0] ?? '';
  const leadB = normalizedB.split(' ')[0] ?? '';
  if (!leadA || !leadB || leadA === leadB) return false;

  const isNegatedPair = (longer: string, shorter: string): boolean => {
    for (const prefix of NEGATIVE_PREFIXES) {
      if (!longer.startsWith(prefix)) continue;
      if (shorter.startsWith(prefix)) continue;
      const stem = longer.slice(prefix.length).replace(/^-/, '');
      if (stem.length < 4) continue;
      const cleanShorter = shorter.replace(/^-/, '');
      const probeLen = Math.min(5, stem.length, cleanShorter.length);
      if (probeLen < 4) continue;
      if (
        cleanShorter.startsWith(stem.slice(0, probeLen)) ||
        stem.startsWith(cleanShorter.slice(0, probeLen))
      ) {
        return true;
      }
    }
    return false;
  };

  return isNegatedPair(leadA, leadB) || isNegatedPair(leadB, leadA);
}

function normalizeQuotesAndCase(raw: string): string {
  return raw
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/‐/g, '-')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function normalizePunctuationAndCase(raw: string): string {
  return normalizeQuotesAndCase(raw).replace(/[–—]/g, '-');
}

function normalizeEssayForMatch(raw: string): string {
  // Keep em-dashes as word separators rather than compound hyphens so
  // "mitigate—not ignore" matches "mitigate" while "non-viable" does not match "viable".
  return normalizeQuotesAndCase(raw).replace(/—/g, ' ').replace(/\s+/g, ' ');
}

/**
 * Normalizes a Cloze input or answer by folding curly punctuation, collapsing
 * whitespace, lowercasing, and trimming leading/trailing punctuation.
 */
export function normalizeClozeText(raw: string): string {
  return normalizePunctuationAndCase(raw)
    .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '')
    .trim();
}

/**
 * Computes Optimal String Alignment (Damerau-Levenshtein) edit distance where
 * insertion, deletion, substitution, and adjacent character transposition each cost 1.
 */
export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0),
  );

  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }

  return dp[m][n];
}

function mergeSegments(segments: SpellingDiffSegment[]): SpellingDiffSegment[] {
  const merged: SpellingDiffSegment[] = [];
  for (const seg of segments) {
    if (!seg.text) continue;
    const prev = merged[merged.length - 1];
    if (prev && prev.kind === seg.kind) {
      prev.text += seg.text;
    } else {
      merged.push({ ...seg });
    }
  }
  return merged;
}

/**
 * Computes aligned typed vs expected character diff segments using Optimal String Alignment,
 * highlighting missing letters, extra letters, substitutions, and adjacent transpositions.
 */
export function buildSpellingDiff(
  typed: string,
  expected: string,
): SpellingDiffResult {
  const a = typed.trim();
  const b = expected.trim();
  if (!a && !b) return { typedSegments: [], expectedSegments: [] };
  if (!a) {
    return {
      typedSegments: [],
      expectedSegments: [{ text: b, kind: 'missing' }],
    };
  }
  if (!b) {
    return {
      typedSegments: [{ text: a, kind: 'extra' }],
      expectedSegments: [],
    };
  }

  const lowA = a.toLowerCase();
  const lowB = b.toLowerCase();
  const m = a.length;
  const n = b.length;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0),
  );
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = lowA[i - 1] === lowB[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
      if (
        i > 1 &&
        j > 1 &&
        lowA[i - 1] === lowB[j - 2] &&
        lowA[i - 2] === lowB[j - 1]
      ) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }

  const typedRev: SpellingDiffSegment[] = [];
  const expectedRev: SpellingDiffSegment[] = [];
  let i = m;
  let j = n;

  while (i > 0 || j > 0) {
    if (
      i > 0 &&
      j > 0 &&
      lowA[i - 1] === lowB[j - 1] &&
      dp[i][j] === dp[i - 1][j - 1]
    ) {
      typedRev.push({ text: a[i - 1], kind: 'same' });
      expectedRev.push({ text: b[j - 1], kind: 'same' });
      i -= 1;
      j -= 1;
    } else if (
      i > 1 &&
      j > 1 &&
      lowA[i - 1] === lowB[j - 2] &&
      lowA[i - 2] === lowB[j - 1] &&
      dp[i][j] === dp[i - 2][j - 2] + 1
    ) {
      typedRev.push({ text: a.slice(i - 2, i), kind: 'wrong' });
      expectedRev.push({ text: b.slice(j - 2, j), kind: 'missing' });
      i -= 2;
      j -= 2;
    } else if (
      i > 0 &&
      j > 0 &&
      dp[i][j] === dp[i - 1][j - 1] + 1
    ) {
      typedRev.push({ text: a[i - 1], kind: 'wrong' });
      expectedRev.push({ text: b[j - 1], kind: 'missing' });
      i -= 1;
      j -= 1;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      typedRev.push({ text: a[i - 1], kind: 'extra' });
      i -= 1;
    } else {
      expectedRev.push({ text: b[j - 1], kind: 'missing' });
      j -= 1;
    }
  }

  typedRev.reverse();
  expectedRev.reverse();

  return {
    typedSegments: mergeSegments(typedRev),
    expectedSegments: mergeSegments(expectedRev),
  };
}

/**
 * Evaluates a user's Cloze typing response against `clozeAnswer` and `acceptedForms`.
 * Distinguishes exact matches, valid grammatical/inflected forms, 1-edit typos
 * (for words >= 5 chars), and incorrect answers.
 */
export function evaluateClozeAnswer(
  input: string,
  entry: VocabEntry,
): ClozeEvaluation {
  const normalizedInput = normalizeClozeText(input);
  const normalizedExpected = normalizeClozeText(entry.clozeAnswer);

  if (!normalizedInput) {
    return {
      status: 'wrong',
      isUnderstood: false,
      isExact: false,
      normalizedInput,
      expectedAnswer: entry.clozeAnswer,
      feedbackZh: `未填寫答案。此空應填「${entry.clozeAnswer}」。`,
    };
  }

  if (areEquivalentAnswers(normalizedInput, normalizedExpected)) {
    return {
      status: 'exact',
      isUnderstood: true,
      isExact: true,
      normalizedInput,
      expectedAnswer: entry.clozeAnswer,
      matchedForm: entry.clozeAnswer,
      distance: 0,
      feedbackZh: '完全正確！串法同詞形都準確無誤。',
    };
  }

  const formCandidates = Array.from(
    new Set([entry.word, ...entry.acceptedForms]),
  ).filter((form) => {
    const normForm = normalizeClozeText(form);
    return !hasNegativePrefixDifference(normForm, normalizedExpected);
  });

  if (!hasNegativePrefixDifference(normalizedInput, normalizedExpected)) {
    for (const form of formCandidates) {
      if (areEquivalentAnswers(normalizeClozeText(form), normalizedInput)) {
        return {
          status: 'accepted_form',
          isUnderstood: true,
          isExact: false,
          normalizedInput,
          expectedAnswer: entry.clozeAnswer,
          matchedForm: form,
          distance: 0,
          feedbackZh: `意思正確！不過呢句語境最貼切嘅詞形係「${entry.clozeAnswer}」。`,
        };
      }
    }
  }

  const typoTargets = [entry.clozeAnswer, ...formCandidates];
  const canonicalInput = canonicalizeOrthography(normalizedInput);
  let bestTypoCandidate: string | undefined;
  let bestDistance = Infinity;

  if (!hasNegativePrefixDifference(normalizedInput, normalizedExpected)) {
    for (const candidate of typoTargets) {
      const normalizedCandidate = normalizeClozeText(candidate);
      const canonicalCandidate = canonicalizeOrthography(normalizedCandidate);
      if (canonicalCandidate.length < TYPO_MIN_LENGTH) continue;
      if (Math.abs(canonicalInput.length - canonicalCandidate.length) > 1) {
        continue;
      }
      const dist = levenshteinDistance(canonicalInput, canonicalCandidate);
      if (dist <= 1 && dist < bestDistance) {
        bestDistance = dist;
        bestTypoCandidate = candidate;
      }
    }
  }

  if (bestTypoCandidate) {
    return {
      status: 'close_typo',
      isUnderstood: false,
      isExact: false,
      normalizedInput,
      expectedAnswer: entry.clozeAnswer,
      matchedForm: bestTypoCandidate,
      distance: bestDistance,
      feedbackZh: `差少少串啱！你輸入咗「${input.trim()}」，正確應為「${entry.clozeAnswer}」。`,
    };
  }

  return {
    status: 'wrong',
    isUnderstood: false,
    isExact: false,
    normalizedInput,
    expectedAnswer: entry.clozeAnswer,
    distance: levenshteinDistance(
      canonicalInput,
      canonicalizeOrthography(normalizedExpected),
    ),
    feedbackZh: `唔啱呢！你輸入咗「${input.trim()}」，此空正確答案係「${entry.clozeAnswer}」。`,
  };
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildWordTokenRegex(token: string): string {
  // Handle hyphenated compounds: allow hyphen or whitespace ("cost-effective" / "cost effective"),
  // and optional hyphen for compact compounds like "trade-off"/"tradeoff", "well-being"/"wellbeing".
  if (token.includes('-')) {
    const parts = token.split('-').filter(Boolean);
    const joiner = parts.length === 2 && (parts[0] === 'trade' || parts[0] === 'well' || parts[0] === 'cyber')
      ? '[-\\s]?'
      : '[-\\s]+';
    return parts.map(buildSimplePartRegex).join(joiner);
  }

  // Handle closed prefix compounds that learners may hyphenate (e.g. counterproductive -> counter-productive,
  // overburdened -> over-burdened, cybersecurity -> cyber-security, wellbeing -> well-being).
  for (const prefix of OPTIONAL_HYPHEN_PREFIXES) {
    if (token.startsWith(prefix) && token.length - prefix.length >= 4) {
      const rest = token.slice(prefix.length);
      return `${escapeRegExp(prefix)}-?${buildSimplePartRegex(rest)}`;
    }
  }

  return buildSimplePartRegex(token);
}

function buildSimplePartRegex(part: string): string {
  // -ise/-ize families (stem >= 3 letters)
  const iseMatch = /^([a-z]{3,})i[sz](e|es|ed|ing|ation|ations)$/.exec(part);
  if (iseMatch) {
    return `${escapeRegExp(iseMatch[1])}i[sz]${escapeRegExp(iseMatch[2])}`;
  }
  const yseMatch = /^([a-z]{3,})y[sz](e|es|ed|ing)$/.exec(part);
  if (yseMatch) {
    return `${escapeRegExp(yseMatch[1])}y[sz]${escapeRegExp(yseMatch[2])}`;
  }
  const ourMatch = /^(behavi|fav|hon|col|neighb|lab|rig|vig|hum|harb|endeav)ou?r(al|s|ed|ing|able|ably)?$/.exec(part);
  if (ourMatch) {
    return `${escapeRegExp(ourMatch[1])}ou?r${escapeRegExp(ourMatch[2] ?? '')}`;
  }
  if (/^age?ing$/.test(part)) {
    return 'age?ing';
  }
  const liveMatch = /^live?ab(ility|le|ly)$/.exec(part);
  if (liveMatch) {
    return `live?ab${escapeRegExp(liveMatch[1])}`;
  }
  const scepticMatch = /^s[ck]eptic(al|ally|ism|s)?$/.exec(part);
  if (scepticMatch) {
    return `s[ck]eptic${escapeRegExp(scepticMatch[1] ?? '')}`;
  }
  const fenceMatch = /^(defen|offen|licen)[cs](e|es)$/.exec(part);
  if (fenceMatch) {
    return `${escapeRegExp(fenceMatch[1])}[cs]${escapeRegExp(fenceMatch[2])}`;
  }
  if (/^programm?e?s?$/.test(part) && (part === 'programme' || part === 'programmes' || part === 'program' || part === 'programs')) {
    return part.endsWith('s') ? 'programm?(?:es|s)' : 'programm?e?';
  }
  return escapeRegExp(part);
}

function buildPhraseBoundaryRegex(candidate: string): RegExp | null {
  const cleaned = normalizePunctuationAndCase(candidate);
  if (!cleaned) return null;

  const tokens = cleaned.split(' ').filter(Boolean);
  if (tokens.length === 0) return null;

  const pieces: string[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    const nextTok = tokens[i + 1];

    // Inside multi-word idioms, allow "a"/"an" flexibility and 1–2 optional adjective/adverb modifiers
    // after a determiner (e.g. "pose a growing threat", "strike an equitable balance", "bridge the widening gap").
    if (tokens.length >= 2 && nextTok && (tok === 'a' || tok === 'an' || tok === 'the')) {
      const detPattern = tok === 'the' ? 'the' : 'an?';
      pieces.push(`${detPattern}(?:\\s+[a-z]+(?:-[a-z]+)*){0,2}`);
    } else if (
      tokens.length >= 2 &&
      nextTok &&
      IDIOM_MODIFIER_VERBS.has(tok) &&
      IDIOM_MODIFIER_NOUNS.has(nextTok)
    ) {
      // Allow 1 optional modifier in verb+noun idioms (e.g. "shed new light on", "gain rapid traction")
      pieces.push(`${buildWordTokenRegex(tok)}(?:\\s+[a-z]+(?:-[a-z]+)*){0,1}`);
    } else {
      pieces.push(buildWordTokenRegex(tok));
    }
  }

  const pattern = pieces.join('\\s+');

  // Avoid matching inside larger words, hyphenated compounds (e.g. non-viable != viable),
  // or contractions (e.g. don't / isn't), while ALLOWING outer single quotation marks
  // ('mitigated', 'viable'.) and English possessives ("catalyst's", "catalysts'").
  return new RegExp(
    `(?<![a-z0-9-])(?<![a-z0-9]')${pattern}(?=(?:'s|'(?![a-z0-9]))?(?![a-z0-9-])(?!'[a-z0-9]))`,
    'gi',
  );
}

/**
 * Detects which target entries appear in an essay (matching `word`, `clozeAnswer`,
 * or any entry in `acceptedForms`), returning unique target IDs in target order.
 */
export function analyzeUsedTargetWords(
  essay: string,
  targets: VocabEntry[],
): TargetWordMatchSummary {
  const normalizedEssay = normalizeEssayForMatch(essay);
  const usedWordIds: string[] = [];
  const matchesById: Record<string, string[]> = {};

  if (!normalizedEssay) {
    return { usedWordIds, matchesById };
  }

  for (const target of targets) {
    const variants = Array.from(
      new Set([target.word, target.clozeAnswer, ...target.acceptedForms]),
    );
    const matchedForms: string[] = [];

    for (const variant of variants) {
      const regex = buildPhraseBoundaryRegex(variant);
      if (!regex) continue;
      const matches = normalizedEssay.match(regex);
      if (matches && matches.length > 0) {
        matchedForms.push(...matches);
      }
    }

    if (matchedForms.length > 0) {
      usedWordIds.push(target.id);
      matchesById[target.id] = Array.from(new Set(matchedForms));
    }
  }

  return { usedWordIds, matchesById };
}

/**
 * Returns the unique IDs of target VocabEntry items used in the essay.
 */
export function detectUsedTargetWords(
  essay: string,
  targets: VocabEntry[],
): string[] {
  return analyzeUsedTargetWords(essay, targets).usedWordIds;
}

/**
 * Counts English/numeric words in a piece of writing, treating hyphenated
 * compounds (e.g. "short-sighted") and contractions as single words while
 * ignoring standalone punctuation.
 */
export function countEnglishWords(text: string): number {
  const normalized = normalizeEssayForMatch(text);
  if (!normalized) return 0;
  const tokens = normalized.match(/[a-z0-9]+(?:['-][a-z0-9]+|\.[0-9]+)*/g);
  return tokens ? tokens.length : 0;
}

/**
 * Builds a progressive letter-mask hint for guided Cloze recall.
 * Example: `buildGuidedMask('mitigate', 1)` -> `'m _ _ _ _ _ _ _'`
 *          `buildGuidedMask('mitigate', 2)` -> `'m i _ _ _ _ _ _'`
 */
export function buildGuidedMask(
  answer: string,
  revealedCount = 1,
): string {
  const trimmed = answer.trim();
  if (!trimmed) return '';

  const targetReveal = Math.max(0, Math.floor(revealedCount));
  let revealedLetters = 0;

  const words = trimmed.split(/\s+/);
  const maskedWords = words.map((word) => {
    const tokens: string[] = [];
    for (const ch of word) {
      if (/[a-z0-9]/i.test(ch)) {
        if (revealedLetters < targetReveal) {
          tokens.push(ch);
        } else {
          tokens.push('_');
        }
        revealedLetters += 1;
      } else {
        tokens.push(ch);
      }
    }
    return tokens.join(' ');
  });

  return maskedWords.join('   ');
}
