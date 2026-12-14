import {
  IS_TEST_ENV,
  SPRING_DELIGHT,
  SPRING_SNAPPY,
  TRANSITION_REDUCED,
  m,
  useReducedMotion,
} from '../../lib/motion';
import { InteractiveText } from '../../components/vocab';

export type ClozeBlankState = 'empty' | 'filled' | 'correct' | 'warn' | 'wrong';

export interface ClozeSentenceTextProps {
  sentence: string;
  filledWord?: string;
  state?: ClozeBlankState;
  className?: string;
  interactiveWords?: boolean;
  sourceWordId?: string;
  disabledTokens?: ReadonlyArray<string>;
  revealedSentence?: string;
}

const BLANK_TOKEN = '______';

const BLANK_STATE_EXTRA: Record<ClozeBlankState, string> = {
  empty: 'bg-paper-recessed/75 text-ink-muted',
  filled: 'font-medium',
  correct: 'font-semibold ring-1 ring-status-ok-border/60',
  warn: 'font-semibold ring-1 ring-status-warn-border/60',
  wrong: 'font-semibold ring-1 ring-status-err-border/60',
};

export function ClozeSentenceText({
  sentence,
  filledWord,
  state = 'empty',
  className = '',
  interactiveWords = true,
  sourceWordId,
  disabledTokens,
  revealedSentence,
}: ClozeSentenceTextProps) {
  const reducedMotion = useReducedMotion();
  const index = sentence.indexOf(BLANK_TOKEN);
  const trimmedFill = filledWord?.trim();
  const displayText = trimmedFill ? trimmedFill : '\u00A0';
  const resolvedState: ClozeBlankState =
    state !== 'empty' ? state : trimmedFill ? 'filled' : 'empty';
  const isRevealed =
    resolvedState === 'correct' ||
    resolvedState === 'warn' ||
    resolvedState === 'wrong';

  if (index === -1) {
    return (
      <p
        lang="en"
        className={['type-sentence', className].filter(Boolean).join(' ')}
      >
        <InteractiveText
          text={sentence}
          sourceSentence={isRevealed ? (revealedSentence ?? sentence) : sentence}
          sourceWordId={sourceWordId}
          disabledTokens={isRevealed ? undefined : disabledTokens}
          interactive={interactiveWords}
        />
      </p>
    );
  }

  const before = sentence.slice(0, index);
  const after = sentence.slice(index + BLANK_TOKEN.length);
  const effectiveSourceSentence = isRevealed
    ? (revealedSentence ?? sentence.replace(BLANK_TOKEN, trimmedFill || ''))
    : sentence;
  const effectiveDisabledTokens = isRevealed ? undefined : disabledTokens;

  return (
    <p
      lang="en"
      className={['type-sentence', className].filter(Boolean).join(' ')}
    >
      <InteractiveText
        text={before}
        sourceSentence={effectiveSourceSentence}
        sourceWordId={sourceWordId}
        disabledTokens={effectiveDisabledTokens}
        interactive={interactiveWords}
      />
      <span
        className={[
          'cloze-blank max-w-full break-words [min-width:min(100%,6.5rem)] motion-reduce:transition-none',
          BLANK_STATE_EXTRA[resolvedState],
          resolvedState === 'wrong' ? 'ui-wrong-shake motion-reduce:animate-none' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        data-state={resolvedState}
        aria-label={trimmedFill ? `已填：${trimmedFill}` : '待填空格'}
      >
        {isRevealed ? (
          <m.span
            key={`cloze-reveal-${resolvedState}-${displayText}`}
            data-cloze-revealed="true"
            initial={
              IS_TEST_ENV
                ? false
                : reducedMotion
                  ? { opacity: 0.72 }
                  : { opacity: 0.55, y: 4, scale: 0.95 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            transition={
              reducedMotion
                ? TRANSITION_REDUCED
                : resolvedState === 'correct'
                  ? SPRING_DELIGHT
                  : SPRING_SNAPPY
            }
            className="inline-block max-w-full"
          >
            {trimmedFill ? (
              <InteractiveText
                text={trimmedFill}
                sourceSentence={effectiveSourceSentence}
                sourceWordId={sourceWordId}
                interactive={interactiveWords}
              />
            ) : (
              displayText
            )}
          </m.span>
        ) : (
          displayText
        )}
      </span>
      <InteractiveText
        text={after}
        sourceSentence={effectiveSourceSentence}
        sourceWordId={sourceWordId}
        disabledTokens={effectiveDisabledTokens}
        interactive={interactiveWords}
      />
    </p>
  );
}
