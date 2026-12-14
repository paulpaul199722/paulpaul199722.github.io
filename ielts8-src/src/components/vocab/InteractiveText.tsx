import { useMemo, type MouseEvent as ReactMouseEvent } from 'react';
import { playTap } from '../../lib/soundFx';
import { normalizeLookupToken } from '../../lib/wordLookup';
import { useWordLookup } from './WordLookupContext';

export interface InteractiveTextProps {
  text: string;
  sourceSentence?: string;
  sourceWordId?: string;
  disabledTokens?: ReadonlyArray<string>;
  interactive?: boolean;
  className?: string;
}

export type InteractiveTextSegment =
  | { kind: 'text'; value: string }
  | { kind: 'disabled'; value: string }
  | { kind: 'word'; value: string };

/**
 * Matches standalone English words including hyphenated compounds (e.g. `long-term`,
 * `well-rounded`), contractions/possessives (`government's`, `government’s`, `o'clock`),
 * and Latin-diacritic loanwords (`cafés`), while leaving underscores (`______`),
 * numbers (`2026`), CJK characters, whitespace, newlines, and punctuation untouched.
 */
const ENGLISH_WORD_TOKEN_RE =
  /(?<![A-Za-zÀ-ÖØ-öø-ÿ0-9_])([A-Za-zÀ-ÖØ-öø-ÿ]+(?:[-'’\u02BC][A-Za-zÀ-ÖØ-öø-ÿ]+)*)(?![A-Za-zÀ-ÖØ-öø-ÿ0-9_])/g;

const WORD_BUTTON_CLASSNAME =
  'inline p-0 m-0 border-0 bg-transparent font-[inherit] text-[inherit] leading-[inherit] tracking-[inherit] align-baseline text-left cursor-pointer select-text rounded-[3px] transition-colors duration-100 motion-reduce:transition-none hover:bg-pine-tint/70 hover:text-pine-ink hover:underline decoration-dotted decoration-[var(--pine-tint-border)] underline-offset-[3px] focus-visible:outline-2 focus-visible:outline-pine-ink';

function canonicalRawToken(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[\u2018\u2019\u02BC]/g, "'");
}

function buildDisabledTokenSet(
  disabledTokens?: ReadonlyArray<string>
): Set<string> {
  const set = new Set<string>();
  if (!disabledTokens || disabledTokens.length === 0) return set;

  for (const raw of disabledTokens) {
    if (typeof raw !== 'string') continue;
    const rawKey = canonicalRawToken(raw);
    if (rawKey) set.add(rawKey);
    const normKey = normalizeLookupToken(raw);
    if (normKey) set.add(normKey);
  }
  return set;
}

export function tokenizeInteractiveText(
  text: string,
  disabledTokens?: ReadonlyArray<string>
): InteractiveTextSegment[] {
  if (!text) return [];

  const disabledSet = buildDisabledTokenSet(disabledTokens);
  const segments: InteractiveTextSegment[] = [];
  const regex = new RegExp(ENGLISH_WORD_TOKEN_RE.source, 'g');
  let lastIndex = 0;
  let match = regex.exec(text);

  while (match !== null) {
    const token = match[1];
    const start = match.index;
    const end = start + token.length;

    if (start > lastIndex) {
      segments.push({ kind: 'text', value: text.slice(lastIndex, start) });
    }

    const normalized = normalizeLookupToken(token);
    const rawKey = canonicalRawToken(token);
    const isSingleLetter = token.length < 2;

    if (!normalized || isSingleLetter) {
      segments.push({ kind: 'text', value: token });
    } else if (
      disabledSet.size > 0 &&
      (disabledSet.has(rawKey) || disabledSet.has(normalized))
    ) {
      segments.push({ kind: 'disabled', value: token });
    } else {
      segments.push({ kind: 'word', value: token });
    }

    lastIndex = end;
    match = regex.exec(text);
  }

  if (lastIndex < text.length) {
    segments.push({ kind: 'text', value: text.slice(lastIndex) });
  }

  return segments;
}

function hasActiveTextSelection(): boolean {
  if (typeof window === 'undefined' || typeof window.getSelection !== 'function') {
    return false;
  }
  try {
    const selected = window.getSelection()?.toString().trim() ?? '';
    return selected.length > 0;
  } catch {
    return false;
  }
}

export function InteractiveText({
  text,
  sourceSentence,
  sourceWordId,
  disabledTokens,
  interactive = true,
  className,
}: InteractiveTextProps) {
  const lookup = useWordLookup();
  const isActive = interactive && lookup !== null;

  const segments = useMemo(
    () => (isActive ? tokenizeInteractiveText(text, disabledTokens) : null),
    [isActive, text, disabledTokens]
  );

  if (!isActive || !segments) {
    return <span className={className}>{text}</span>;
  }

  const resolvedSentence = (sourceSentence ?? text).trim();

  const handleWarmPreload = () => {
    if (!lookup.lexiconReady) {
      lookup.preloadLexicon();
    }
  };

  const handleWordClick = (
    event: ReactMouseEvent<HTMLButtonElement>,
    token: string
  ) => {
    event.stopPropagation();
    if (hasActiveTextSelection()) {
      return;
    }
    playTap();
    const anchorRect = event.currentTarget.getBoundingClientRect();
    lookup.openLookup({
      surfaceWord: token,
      sourceSentence: resolvedSentence,
      sourceWordId,
      anchorRect,
    });
  };

  return (
    <span className={className}>
      {segments.map((segment, index) => {
        if (segment.kind === 'text') {
          return segment.value;
        }
        if (segment.kind === 'disabled') {
          return <span key={`d-${index}`}>{segment.value}</span>;
        }
        return (
          <button
            key={`w-${index}`}
            type="button"
            data-lookup-word={segment.value}
            aria-haspopup="dialog"
            onPointerEnter={handleWarmPreload}
            onFocus={handleWarmPreload}
            onClick={(event) => handleWordClick(event, segment.value)}
            className={WORD_BUTTON_CLASSNAME}
          >
            {segment.value}
          </button>
        );
      })}
    </span>
  );
}
