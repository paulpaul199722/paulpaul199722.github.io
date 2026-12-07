import { Check, ChevronDown, Trash2 } from 'lucide-react';
import { Badge, Button, MarkdownView } from '../../components/ui';
import { TOPIC_META, VOCAB_BY_ID } from '../../data/vocab';
import {
  parseGeminiFeedbackScores,
  stripTrailingScoreBlock,
  type ParsedGeminiScores,
} from '../../lib/geminiHandoff';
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
}

const CRITERION_META: ReadonlyArray<{
  key: 'tr' | 'cc' | 'lr' | 'gra';
  code: 'TR' | 'CC' | 'LR' | 'GRA';
  fullName: string;
}> = [
  { key: 'tr', code: 'TR', fullName: 'Task Response' },
  { key: 'cc', code: 'CC', fullName: 'Coherence & Cohesion' },
  { key: 'lr', code: 'LR', fullName: 'Lexical Resource' },
  { key: 'gra', code: 'GRA', fullName: 'Grammatical Range & Accuracy' },
];

export function formatBandScore(score: number): string {
  return score.toFixed(1);
}

/**
 * Architectural monochrome Band score summary grid:
 * Bodoni Moda Overall figure paired with IBM Plex Mono TR / CC / LR / GRA
 * figures separated by 1px hairlines, plus optional topFix action row.
 */
export function GeminiBandScoreBar({
  scores,
  compact = false,
}: GeminiBandScoreBarProps) {
  return (
    <div
      aria-label={`IELTS 評分摘要 Overall ${formatBandScore(scores.overall)}`}
      className="border border-hairline-default bg-paper-canvas rounded-none"
    >
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(8.5rem,auto)_1fr]">
        <div className="flex items-baseline justify-between gap-2 border-b border-hairline-default px-4 py-3.5 sm:flex-col sm:justify-center sm:border-b-0 sm:border-r">
          <span className="font-ipa text-xs text-ink-tertiary">Overall Band</span>
          <span
            translate="no"
            className={
              compact
                ? 'font-editorial tabular-nums-data text-[2rem] leading-none tracking-[-0.02em] text-ink-primary'
                : 'type-display-num text-ink-primary'
            }
          >
            {formatBandScore(scores.overall)}
          </span>
        </div>

        <dl className="grid grid-cols-2 sm:grid-cols-4">
          {CRITERION_META.map((item, idx) => {
            const borderClass =
              idx === 0
                ? 'border-r border-b sm:border-b-0 border-hairline-default'
                : idx === 1
                  ? 'border-b sm:border-b-0 sm:border-r border-hairline-default'
                  : idx === 2
                    ? 'border-r border-hairline-default'
                    : '';
            return (
              <div
                key={item.code}
                className={`flex flex-col justify-center gap-1 px-3.5 py-3 ${borderClass}`}
              >
                <dt
                  className="font-ipa text-xs text-ink-tertiary"
                  title={item.fullName}
                >
                  {item.code}
                </dt>
                <dd
                  translate="no"
                  className="font-ipa tabular-nums-data text-base sm:text-lg font-medium text-ink-primary"
                >
                  {formatBandScore(scores[item.key])}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>

      {scores.topFix && (
        <div className="flex flex-col gap-1 border-t border-hairline-default px-4 py-3 sm:flex-row sm:items-baseline sm:gap-3">
          <span className="font-ipa text-xs text-ink-tertiary shrink-0">下次重點</span>
          <p className="text-sm leading-relaxed text-ink-primary max-w-[68ch]">
            {scores.topFix}
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Chronological list of saved Sunday Writing & Speaking entries with
 * structured Markdown AI feedback rendering and inline delete confirmation.
 */
export function SundayHistoryList({
  writings,
  confirmDeleteId,
  onRequestDelete,
  onConfirmDelete,
  onLoadEntry,
}: SundayHistoryListProps) {
  return (
    <section className="arch-section">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="type-section">產出紀錄</h2>
        <Badge tone="neutral" size="md">
          {writings.length} 篇
        </Badge>
      </div>

      {writings.length === 0 ? (
        <p className="mt-4 border border-hairline-default bg-paper-surface px-4 py-4 text-sm text-ink-secondary rounded-none">
          尚無紀錄
        </p>
      ) : (
        <div className="mt-4 divide-y divide-hairline-default border-y border-hairline-default">
          {writings.map((entry) => {
            const entryTopic = TOPIC_META[entry.topic];
            const usedIdSet = new Set(entry.usedWordIds);
            const isConfirmingDelete = confirmDeleteId === entry.id;
            const isSpeakingEntry = entry.promptTitle.startsWith(SPEAKING_TITLE_PREFIX);
            const displayTitle = stripSpeakingTitlePrefix(entry.promptTitle);
            const parsedScores = entry.aiFeedback
              ? parseGeminiFeedbackScores(entry.aiFeedback)
              : null;
            const cleanedFeedback = entry.aiFeedback
              ? stripTrailingScoreBlock(entry.aiFeedback)
              : '';

            return (
              <details key={entry.id} className="group py-3">
                <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-start justify-between gap-x-3 gap-y-2 py-1.5 sm:items-center">
                  <div className="min-w-0 flex-1 space-y-1 sm:space-y-0 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
                    <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
                      <span className="font-ipa text-xs sm:text-sm font-medium text-ink-tertiary tabular-nums-data">
                        {entry.date}
                      </span>
                      <Badge tone="pine" size="sm">
                        {entryTopic?.label ?? entry.topic}
                      </Badge>
                      {isSpeakingEntry && (
                        <Badge tone="info" size="sm">
                          口說
                        </Badge>
                      )}
                    </div>
                    <span className="block min-w-0 max-w-full break-words text-base font-medium text-ink-primary sm:truncate">
                      {displayTitle}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full font-sans text-xs text-ink-secondary tabular-nums-data pt-0.5 sm:pt-0">
                    <span>
                      {isSpeakingEntry && entry.wordCount === 0
                        ? '口說'
                        : `${entry.wordCount} 字`}
                    </span>
                    <span>
                      {entry.usedWordIds.length}/{entry.targetWordIds.length} 詞
                    </span>
                    {parsedScores ? (
                      <span
                        translate="no"
                        className="inline-flex items-center rounded-none border border-ink-primary bg-paper-canvas px-2 py-0.5 font-ipa text-xs font-medium text-ink-primary tabular-nums-data"
                      >
                        Band {formatBandScore(parsedScores.overall)}
                      </span>
                    ) : entry.aiFeedback ? (
                      <Badge tone="ok" size="sm">
                        AI 評語
                      </Badge>
                    ) : null}
                    <ChevronDown
                      className="size-4 text-ink-tertiary transition-transform duration-150 motion-reduce:transition-none group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </div>
                </summary>

                <div className="mt-3 space-y-3 bg-paper-surface border border-hairline-default rounded-none p-4 sm:p-5">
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
                            {matched && <Check className="size-3 shrink-0" aria-hidden="true" />}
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
                    <div className="border-t border-hairline-default pt-3 space-y-3">
                      <p className="type-label text-pine-ink">AI 評語</p>
                      {parsedScores && <GeminiBandScoreBar scores={parsedScores} compact />}
                      {cleanedFeedback.trim() && <MarkdownView content={cleanedFeedback} />}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline-default pt-3">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onLoadEntry(entry)}
                    >
                      {isSpeakingEntry ? '用同詞寫作' : '載入修改'}
                    </Button>

                    {isConfirmingDelete ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-status-err-text">
                          確定刪除？
                        </span>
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
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Trash2 className="size-3.5" />}
                        onClick={() => onRequestDelete(entry.id)}
                      >
                        刪除
                      </Button>
                    )}
                  </div>
                </div>
              </details>
            );
          })}
        </div>
      )}
    </section>
  );
}
