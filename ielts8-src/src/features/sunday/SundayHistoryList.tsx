import { forwardRef } from 'react';
import { Check, ChevronDown, Trash2 } from 'lucide-react';
import { Badge, Button, Card, MarkdownView } from '../../components/ui';
import { TOPIC_META, VOCAB_BY_ID } from '../../data/vocab';
import {
  parseGeminiFeedbackScores,
  stripTrailingScoreBlock,
  type ParsedGeminiScores,
} from '../../lib/geminiHandoff';
import {
  AnimatePresence,
  AnimatedNumber,
  DUR_FAST,
  DUR_SWAP,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  MotionCollapse,
  MotionPop,
  SPRING_SNAPPY,
  SparkleBurst,
  TRANSITION_REDUCED,
  m,
  useIsPresent,
  useReducedMotion,
} from '../../lib/motion';
import type { WritingEntry } from '../../types/ielts';
import { SPEAKING_TITLE_PREFIX, stripSpeakingTitlePrefix } from './sundayHelpers';

export interface SundayHistoryListProps {
  writings: WritingEntry[];
  confirmDeleteId: string | null;
  onRequestDelete: (id: string | null) => void;
  onConfirmDelete: (id: string) => void;
  onLoadEntry: (entry: WritingEntry) => void;
}

export interface GeminiBandScoreBarProps {
  scores: ParsedGeminiScores;
  compact?: boolean;
  /** Non-zero incrementing key triggers a gold SparkleBurst around the Overall Band stamp */
  sparkleKey?: number;
}

const CRITERION_META: ReadonlyArray<{
  key: 'tr' | 'cc' | 'lr' | 'gra';
  code: 'TR' | 'CC' | 'LR' | 'GRA';
  zhLabel: string;
  fullName: string;
}> = [
  { key: 'tr', code: 'TR', zhLabel: '任務回應', fullName: 'Task Response' },
  { key: 'cc', code: 'CC', zhLabel: '連貫銜接', fullName: 'Coherence & Cohesion' },
  { key: 'lr', code: 'LR', zhLabel: '詞彙資源', fullName: 'Lexical Resource' },
  {
    key: 'gra',
    code: 'GRA',
    zhLabel: '語法準確',
    fullName: 'Grammatical Range & Accuracy',
  },
];

export function formatBandScore(score: number): string {
  return score.toFixed(1);
}

function getBandStatusMeta(overall: number): {
  tone: 'ok' | 'pine' | 'warn';
  label: string;
} {
  if (overall >= 8) {
    return { tone: 'ok', label: 'Band 8.0+ 達標' };
  }
  if (overall >= 7) {
    return { tone: 'pine', label: '穩步衝刺 8.0' };
  }
  return { tone: 'warn', label: '重點補強中' };
}

/**
 * Editorial IELTS 4-dimension Band score summary card (Grammarly / WRITER web pattern):
 * Overall Band anchor paired with TR / CC / LR / GRA horizontal progress bars
 * and an actionable topFix highlight row.
 */
export function GeminiBandScoreBar({
  scores,
  compact = false,
  sparkleKey = 0,
}: GeminiBandScoreBarProps) {
  const reducedMotion = useReducedMotion();
  const statusMeta = getBandStatusMeta(scores.overall);

  return (
    <MotionPop
      delight={!compact && scores.overall >= 8}
      y={compact ? 0 : 6}
      initialScale={compact ? 0.98 : 0.96}
      aria-label={`IELTS 評分摘要 Overall ${formatBandScore(scores.overall)}`}
      className={[
        'rounded-[var(--radius-inner)] border border-hairline-subtle p-4 space-y-3.5',
        compact ? 'bg-paper-surface' : 'bg-paper-recessed/75',
      ].join(' ')}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-baseline gap-2.5">
          <span className="text-xs font-medium text-ink-tertiary">Overall Band</span>
          <div
            translate="no"
            className="relative flex items-baseline gap-1 overflow-visible"
          >
            <AnimatedNumber
              value={scores.overall}
              decimals={1}
              className={[
                'font-sans font-semibold tabular-nums-data tracking-[-0.02em] leading-none text-ink-primary',
                compact ? 'text-2xl' : 'text-[2rem]',
              ].join(' ')}
            />
            <span className="font-sans text-xs font-medium tabular-nums-data text-ink-tertiary">
              / 9.0
            </span>
            {!compact && sparkleKey > 0 && (
              <SparkleBurst burstKey={sparkleKey} tone="gold" size={56} />
            )}
          </div>
        </div>

        <Badge tone={statusMeta.tone} size="sm">
          {statusMeta.label}
        </Badge>
      </div>

      <dl className={compact ? 'grid grid-cols-2 gap-x-4 gap-y-2.5' : 'space-y-2.5'}>
        {CRITERION_META.map((item, idx) => {
          const scoreValue = scores[item.key];
          const ratio = Math.min(1, Math.max(0, scoreValue / 9));
          const barToneClass =
            scoreValue >= 7 ? 'bg-pine-solid' : 'bg-status-warn-text';

          return (
            <div key={item.code} className="space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <dt
                  className="flex items-baseline gap-1.5 min-w-0"
                  title={item.fullName}
                >
                  <span className="font-ipa text-xs font-medium text-ink-primary shrink-0">
                    {item.code}
                  </span>
                  {!compact && (
                    <span className="text-xs text-ink-tertiary truncate">
                      {item.zhLabel}
                    </span>
                  )}
                </dt>
                <dd
                  translate="no"
                  className="font-sans tabular-nums-data text-sm font-semibold text-ink-primary shrink-0"
                >
                  {formatBandScore(scoreValue)}
                </dd>
              </div>
              <div
                aria-hidden="true"
                className="h-1.5 w-full overflow-hidden rounded-full bg-hairline-default"
              >
                <m.div
                  initial={IS_TEST_ENV || reducedMotion ? false : { scaleX: 0 }}
                  animate={{ scaleX: ratio }}
                  transition={
                    reducedMotion
                      ? TRANSITION_REDUCED
                      : {
                          ...SPRING_SNAPPY,
                          delay: compact ? 0 : idx * 0.035,
                        }
                  }
                  style={IS_TEST_ENV ? { transform: `scaleX(${ratio})` } : undefined}
                  className={[
                    'h-full w-full origin-left rounded-full',
                    barToneClass,
                  ].join(' ')}
                />
              </div>
            </div>
          );
        })}
      </dl>

      {scores.topFix && (
        <div className="flex flex-col gap-1 border-t border-hairline-subtle pt-3 sm:flex-row sm:items-baseline sm:gap-2.5">
          <span className="text-xs font-medium text-pine-ink shrink-0">下次重點</span>
          <p className="text-sm leading-relaxed text-ink-primary max-w-[68ch]">
            {scores.topFix}
          </p>
        </div>
      )}
    </MotionPop>
  );
}

interface HistoryEntryRowProps {
  entry: WritingEntry;
  isConfirmingDelete: boolean;
  onRequestDelete: (id: string | null) => void;
  onConfirmDelete: (id: string) => void;
  onLoadEntry: (entry: WritingEntry) => void;
}

const HistoryEntryRow = forwardRef<HTMLDivElement, HistoryEntryRowProps>(
  function HistoryEntryRow(
    {
      entry,
      isConfirmingDelete,
      onRequestDelete,
      onConfirmDelete,
      onLoadEntry,
    },
    ref,
  ) {
    const isPresent = useIsPresent();
    const reducedMotion = useReducedMotion();
    const entryTopic = TOPIC_META[entry.topic];
    const usedIdSet = new Set(entry.usedWordIds);
    const isSpeakingEntry = entry.promptTitle.startsWith(SPEAKING_TITLE_PREFIX);
    const displayTitle = stripSpeakingTitlePrefix(entry.promptTitle);
    const parsedScores = entry.aiFeedback
      ? parseGeminiFeedbackScores(entry.aiFeedback)
      : null;
    const cleanedFeedback = entry.aiFeedback
      ? stripTrailingScoreBlock(entry.aiFeedback)
      : '';

    return (
      <m.div
        ref={ref}
        layout={IS_TEST_ENV || reducedMotion ? undefined : 'position'}
        initial={
          IS_TEST_ENV
            ? false
            : reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -6 }
        }
        animate={{ opacity: 1, y: 0 }}
        exit={
          reducedMotion
            ? { opacity: 0, transition: { duration: 0.12, ease: EASE_OUT_EXPO } }
            : {
                opacity: 0,
                scale: 0.98,
                transition: { duration: DUR_FAST, ease: EASE_OUT_EXPO },
              }
        }
        transition={
          reducedMotion
            ? TRANSITION_REDUCED
            : {
                layout: SPRING_SNAPPY,
                opacity: { duration: DUR_FAST, ease: EASE_OUT_EXPO },
                y: { duration: DUR_SWAP, ease: EASE_OUT_EXPO },
              }
        }
        aria-hidden={!isPresent || undefined}
        className={[
          'border-b border-hairline-subtle last:border-b-0',
          isPresent ? '' : 'pointer-events-none',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <details className="group">
          <summary className="flex min-h-14 cursor-pointer list-none flex-col items-stretch gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 ui-hover-surface transition-colors duration-150 motion-reduce:transition-none">
            <div className="min-w-0 flex-1 space-y-1.5 sm:space-y-0 sm:flex sm:items-center sm:gap-2.5">
              <div className="flex items-center justify-between gap-2 sm:shrink-0">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  <span className="font-ipa text-xs sm:text-sm font-medium text-ink-tertiary tabular-nums-data">
                    {entry.date}
                  </span>
                  <Badge tone={isSpeakingEntry ? 'info' : 'neutral'} size="sm">
                    {isSpeakingEntry ? '口說' : '寫作'}
                  </Badge>
                  <Badge tone="pine" size="sm">
                    {entryTopic?.label ?? entry.topic}
                  </Badge>
                </div>
                <ChevronDown
                  className="size-4 shrink-0 text-ink-tertiary transition-transform duration-150 motion-reduce:transition-none group-open:rotate-180 sm:hidden"
                  aria-hidden="true"
                />
              </div>
              <span className="block min-w-0 max-w-full break-words text-base font-medium leading-snug text-ink-primary sm:flex-1 sm:truncate">
                {displayTitle}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-sans text-xs text-ink-secondary tabular-nums-data sm:shrink-0 sm:flex-nowrap">
              <span>
                {isSpeakingEntry && entry.wordCount === 0
                  ? '1 分鐘'
                  : `${entry.wordCount} 字`}
              </span>
              <span aria-hidden="true" className="text-hairline-strong">
                ·
              </span>
              <span>
                {entry.usedWordIds.length}/{entry.targetWordIds.length} 詞
              </span>
              {parsedScores ? (
                <Badge tone="pine" size="sm" translate="no" className="font-ipa">
                  Band {formatBandScore(parsedScores.overall)}
                </Badge>
              ) : entry.aiFeedback ? (
                <Badge tone="ok" size="sm">
                  AI 評語
                </Badge>
              ) : null}
              <ChevronDown
                className="hidden sm:block size-4 shrink-0 text-ink-tertiary transition-transform duration-150 motion-reduce:transition-none group-open:rotate-180"
                aria-hidden="true"
              />
            </div>
          </summary>

          <div className="px-4 pb-5 pt-1 sm:px-6">
            <div className="rounded-[var(--radius-inner)] border border-hairline-subtle bg-paper-recessed/60 p-4 sm:p-5 space-y-4">
              {entry.targetWordIds.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {entry.targetWordIds.map((wordId) => {
                    const vocab = VOCAB_BY_ID[wordId];
                    const matched = usedIdSet.has(wordId);
                    return (
                      <Badge
                        key={wordId}
                        tone={matched ? 'ok' : 'neutral'}
                        size="sm"
                      >
                        {matched && (
                          <Check className="size-3 shrink-0" aria-hidden="true" />
                        )}
                        <span>{vocab?.word ?? wordId}</span>
                      </Badge>
                    );
                  })}
                </div>
              )}

              {entry.content.trim() && (
                <p className="type-body whitespace-pre-wrap text-ink-primary max-w-[68ch]">
                  {entry.content}
                </p>
              )}

              {entry.aiFeedback && (
                <div className="border-t border-hairline-subtle pt-4 space-y-3">
                  <p className="type-label text-pine-ink">AI 評語</p>
                  {parsedScores && (
                    <GeminiBandScoreBar scores={parsedScores} compact />
                  )}
                  {cleanedFeedback.trim() && (
                    <MarkdownView content={cleanedFeedback} interactiveWords />
                  )}
                </div>
              )}

              <div className="border-t border-hairline-subtle pt-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onLoadEntry(entry)}
                  >
                    {isSpeakingEntry ? '用同詞寫作' : '載入修改'}
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    aria-expanded={isConfirmingDelete}
                    leftIcon={<Trash2 className="size-3.5" />}
                    onClick={() =>
                      onRequestDelete(isConfirmingDelete ? null : entry.id)
                    }
                  >
                    刪除
                  </Button>
                </div>

                <MotionCollapse open={isConfirmingDelete}>
                  <div className="pt-3">
                    <div
                      role="group"
                      aria-label="確認刪除此紀錄"
                      className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between rounded-[var(--radius-control)] border border-status-err-border bg-status-err-bg px-3.5 py-2.5"
                    >
                      <span className="text-sm font-medium text-status-err-text">
                        確定刪除？
                      </span>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRequestDelete(null)}
                        >
                          取消
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => onConfirmDelete(entry.id)}
                        >
                          確認刪除
                        </Button>
                      </div>
                    </div>
                  </div>
                </MotionCollapse>
              </div>
            </div>
          </div>
        </details>
      </m.div>
    );
  },
);

/**
 * Chronological archive card of saved Sunday Writing & Speaking entries with
 * mode/topic/Band pills, structured Markdown AI feedback, and two-step inline delete.
 */
export function SundayHistoryList({
  writings,
  confirmDeleteId,
  onRequestDelete,
  onConfirmDelete,
  onLoadEntry,
}: SundayHistoryListProps) {
  const historyRows = writings.map((entry) => (
    <HistoryEntryRow
      key={entry.id}
      entry={entry}
      isConfirmingDelete={confirmDeleteId === entry.id}
      onRequestDelete={onRequestDelete}
      onConfirmDelete={onConfirmDelete}
      onLoadEntry={onLoadEntry}
    />
  ));

  return (
    <Card as="section" elevation="raised" padding="none">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline-subtle px-4 py-3.5 sm:px-6 sm:py-4">
        <div className="min-w-0">
          <h2 className="type-section">產出紀錄</h2>
        </div>
        <Badge tone="neutral" size="md">
          {writings.length} 篇
        </Badge>
      </div>

      {writings.length === 0 ? (
        <MotionPop
          y={6}
          initialScale={0.97}
          className="px-4 py-8 sm:px-6 text-center space-y-1.5"
        >
          <p className="text-sm font-medium text-ink-secondary">尚無紀錄</p>
          <p className="type-caption max-w-md mx-auto">
            完成 80 字短文或 1 分鐘口說後按保存，作品與考官評語會歸檔於此，隨時可載入回編輯器修改。
          </p>
        </MotionPop>
      ) : (
        <div className="relative">
          {IS_TEST_ENV ? (
            historyRows
          ) : (
            <AnimatePresence mode="popLayout" initial={false}>
              {historyRows}
            </AnimatePresence>
          )}
        </div>
      )}
    </Card>
  );
}
