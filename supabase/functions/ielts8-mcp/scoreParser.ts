export interface ParsedWritingScores {
  tr: number | null;
  cc: number | null;
  lr: number | null;
  gra: number | null;
  overall: number | null;
  task_criterion: 'TR' | 'TA';
  source: 'fenced_json' | 'bare_json' | 'plain_text';
}

type ScoreKey = 'tr' | 'cc' | 'lr' | 'gra' | 'overall';

const FENCED_SCORE_RE = /```ielts8-score\s*([\s\S]*?)```/gi;

const PLAIN_TEXT_SCORE_RE =
  /(?:^|[\s*•\-–—\d.|])(Task\s+Response(?:\s*[（(]TR[）)])?|Task\s+Achievement(?:\s*[（(]TA[）)])?|TR|TA|Coherence\s*(?:&|and)\s*Cohesion(?:\s*[（(]CC[）)])?|CC|Lexical\s+Resource(?:\s*[（(]LR[）)])?|LR|Grammatical\s+Range\s*(?:&|and)\s*Accuracy(?:\s*[（(]GRA[）)])?|GRA|Overall(?:\s+Band(?:\s+Score)?)?|總分|估算總分)(?:\*{1,2})?\s*(?:[:：\-–—|]\s*|\bis\s+|\s+Band\s+|\(\s*)(?:\*{1,2})?(?:Band\s*)?([0-8](?:\.[05])?|9(?:\.0)?)(?![\d.–-]|-\d)(?:\s*\/\s*9(?:\.0)?)?(?:\s*\))?(?:\*{1,2})?/gi;

/** Rounds an average of four criteria using official IELTS 0.5-band rounding. */
export function calculateIeltsOverall(
  a: number | null | undefined,
  b: number | null | undefined,
  c: number | null | undefined,
  d: number | null | undefined,
): number | null {
  if (
    typeof a !== 'number' ||
    typeof b !== 'number' ||
    typeof c !== 'number' ||
    typeof d !== 'number'
  ) {
    return null;
  }
  if (
    !Number.isFinite(a) ||
    !Number.isFinite(b) ||
    !Number.isFinite(c) ||
    !Number.isFinite(d)
  ) {
    return null;
  }
  const avg = (a + b + c + d) / 4;
  return Math.round(avg * 2 + 1e-9) / 2;
}

function normalizeBandNumber(raw: unknown): number | null {
  let num: number;
  if (typeof raw === 'number') {
    num = raw;
  } else if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    num = Number(trimmed);
  } else {
    return null;
  }
  if (!Number.isFinite(num) || num < 0 || num > 9) return null;
  if (Math.abs(num * 2 - Math.round(num * 2)) > 1e-6) return null;
  return Math.round(num * 2) / 2;
}

function classifyJsonKey(
  rawKey: string,
): { target: ScoreKey; isTa: boolean } | null {
  const key = rawKey.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (key === 'tr' || key === 'task_response' || key === 'taskresponse') {
    return { target: 'tr', isTa: false };
  }
  if (key === 'ta' || key === 'task_achievement' || key === 'taskachievement') {
    return { target: 'tr', isTa: true };
  }
  if (
    key === 'cc' ||
    key === 'coherence_cohesion' ||
    key === 'coherencecohesion' ||
    key === 'coherence_and_cohesion' ||
    key === 'coherence'
  ) {
    return { target: 'cc', isTa: false };
  }
  if (
    key === 'lr' ||
    key === 'lexical_resource' ||
    key === 'lexicalresource' ||
    key === 'lexical'
  ) {
    return { target: 'lr', isTa: false };
  }
  if (
    key === 'gra' ||
    key === 'grammatical_range_accuracy' ||
    key === 'grammaticalrangeaccuracy' ||
    key === 'grammatical_range_and_accuracy' ||
    key === 'grammar'
  ) {
    return { target: 'gra', isTa: false };
  }
  if (
    key === 'overall' ||
    key === 'overall_band' ||
    key === 'overallband' ||
    key === 'band'
  ) {
    return { target: 'overall', isTa: false };
  }
  return null;
}

function extractScoresFromJsonObject(
  candidate: unknown,
  source: 'fenced_json' | 'bare_json',
  minMatchedKeys: number,
): ParsedWritingScores | null {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    return null;
  }

  let tr: number | null = null;
  let cc: number | null = null;
  let lr: number | null = null;
  let gra: number | null = null;
  let overall: number | null = null;
  let taskCriterion: 'TR' | 'TA' = 'TR';
  let matchedKeys = 0;

  for (const [rawKey, rawVal] of Object.entries(candidate)) {
    const mapped = classifyJsonKey(rawKey);
    if (!mapped) continue;
    const band = normalizeBandNumber(rawVal);
    if (band === null) continue;
    matchedKeys += 1;
    if (mapped.isTa) taskCriterion = 'TA';
    if (mapped.target === 'tr') tr = band;
    else if (mapped.target === 'cc') cc = band;
    else if (mapped.target === 'lr') lr = band;
    else if (mapped.target === 'gra') gra = band;
    else if (mapped.target === 'overall') overall = band;
  }

  if (matchedKeys < minMatchedKeys) return null;

  if (overall === null) {
    overall = calculateIeltsOverall(tr, cc, lr, gra);
  }

  return {
    tr,
    cc,
    lr,
    gra,
    overall,
    task_criterion: taskCriterion,
    source,
  };
}

function tryParseFencedJson(feedback: string): ParsedWritingScores | null {
  FENCED_SCORE_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = FENCED_SCORE_RE.exec(feedback)) !== null) {
    const raw = (match[1] ?? '').trim();
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw) as unknown;
      const extracted = extractScoresFromJsonObject(parsed, 'fenced_json', 1);
      if (extracted) return extracted;
    } catch {
      // Try next fenced score block if malformed
    }
  }
  return null;
}

function tryParseBareJsonLine(feedback: string): ParsedWritingScores | null {
  const lines = feedback.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('{') || !trimmed.endsWith('}')) continue;
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      const extracted = extractScoresFromJsonObject(parsed, 'bare_json', 2);
      if (extracted) return extracted;
    } catch {
      // Ignore non-JSON lines
    }
  }
  return null;
}

function tryParsePlainTextScores(feedback: string): ParsedWritingScores | null {
  // Ignore fenced code blocks when running regex fallback so examples aren't misread
  const cleaned = feedback.replace(/```[\s\S]*?```/g, ' ');

  let tr: number | null = null;
  let cc: number | null = null;
  let lr: number | null = null;
  let gra: number | null = null;
  let overall: number | null = null;
  let taskCriterion: 'TR' | 'TA' = 'TR';
  let matchedCount = 0;

  PLAIN_TEXT_SCORE_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = PLAIN_TEXT_SCORE_RE.exec(cleaned)) !== null) {
    const label = (match[1] ?? '').trim().toLowerCase();
    const score = normalizeBandNumber(match[2]);
    if (score === null) continue;

    if (label.startsWith('task achievement') || label === 'ta') {
      if (tr === null) {
        tr = score;
        taskCriterion = 'TA';
        matchedCount += 1;
      }
    } else if (label.startsWith('task response') || label === 'tr') {
      if (tr === null) {
        tr = score;
        matchedCount += 1;
      }
    } else if (label.startsWith('coherence') || label === 'cc') {
      if (cc === null) {
        cc = score;
        matchedCount += 1;
      }
    } else if (label.startsWith('lexical') || label === 'lr') {
      if (lr === null) {
        lr = score;
        matchedCount += 1;
      }
    } else if (label.startsWith('grammatical') || label === 'gra') {
      if (gra === null) {
        gra = score;
        matchedCount += 1;
      }
    } else if (
      label.startsWith('overall') ||
      label === '總分' ||
      label === '估算總分'
    ) {
      if (overall === null) {
        overall = score;
        matchedCount += 1;
      }
    }
  }

  if (matchedCount === 0) return null;

  if (overall === null) {
    overall = calculateIeltsOverall(tr, cc, lr, gra);
  }

  return {
    tr,
    cc,
    lr,
    gra,
    overall,
    task_criterion: taskCriterion,
    source: 'plain_text',
  };
}

/**
 * Parses 4-criterion IELTS Band scores (TR/TA, CC, LR, GRA + overall) from AI feedback.
 * Supports:
 *   1. Fenced ```ielts8-score JSON blocks
 *   2. Single-line bare JSON objects
 *   3. Plain-text IELTS examiner feedback regex fallback
 */
export function parseWritingScores(
  aiFeedback: string | null | undefined,
): ParsedWritingScores | null {
  if (!aiFeedback || !aiFeedback.trim()) return null;

  return (
    tryParseFencedJson(aiFeedback) ??
    tryParseBareJsonLine(aiFeedback) ??
    tryParsePlainTextScores(aiFeedback)
  );
}
