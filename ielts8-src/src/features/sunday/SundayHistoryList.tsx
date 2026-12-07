import { Check, ChevronDown, Trash2 } from 'lucide-react';
import { Badge, Button, MarkdownView } from '../../components/ui';
import { TOPIC_META, VOCAB_BY_ID } from '../../data/vocab';
import type { WritingEntry } from '../../types/ielts';
import { SPEAKING_TITLE_PREFIX, stripSpeakingTitlePrefix } from './sundayHelpers';

export interface SundayHistoryListProps {
  writings: WritingEntry[];
  confirmDeleteId: string | null;
  onRequestDelete: (id: string | null) => void;
  onConfirmDelete: (id: string) => void;
  onLoadEntry: (entry: WritingEntry) => void;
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
        <div className="min-w-0">
          <h2 className="type-section">過往週日產出紀錄</h2>
          <p className="mt-0.5 text-sm text-ink-secondary">
            檢視已寫短文、目標詞活用情況及保存嘅 AI 評語。
          </p>
        </div>
        <Badge tone="neutral" size="md">
          共 {writings.length} 篇
        </Badge>
      </div>

      {writings.length === 0 ? (
        <p className="mt-4 border border-hairline-default bg-paper-surface px-4 py-4 text-sm text-ink-secondary rounded-none">
          尚未保存任何週日產出。完成上面約 80 字寫作練習或 1 分鐘口說練習並記錄，內容就會儲存同同步到呢度。
        </p>
      ) : (
        <div className="mt-4 divide-y divide-hairline-default border-y border-hairline-default">
          {writings.map((entry) => {
            const entryTopic = TOPIC_META[entry.topic];
            const usedIdSet = new Set(entry.usedWordIds);
            const isConfirmingDelete = confirmDeleteId === entry.id;
            const isSpeakingEntry = entry.promptTitle.startsWith(SPEAKING_TITLE_PREFIX);
            const displayTitle = stripSpeakingTitlePrefix(entry.promptTitle);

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
                        ? '口說練習'
                        : `${entry.wordCount} 字`}
                    </span>
                    <span>
                      目標詞 {entry.usedWordIds.length}/{entry.targetWordIds.length}
                    </span>
                    {entry.aiFeedback && (
                      <Badge tone="ok" size="sm">
                        含 AI 評語
                      </Badge>
                    )}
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

                  <p className="type-body whitespace-pre-wrap text-ink-primary max-w-[68ch]">
                    {entry.content}
                  </p>

                  {entry.aiFeedback && (
                    <div className="border-t border-hairline-default pt-3">
                      <p className="type-label mb-2 text-pine-ink">AI 批改評語</p>
                      <MarkdownView content={entry.aiFeedback} />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline-default pt-3">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onLoadEntry(entry)}
                    >
                      {isSpeakingEntry ? '載入同詞組再練寫作' : '載入至編輯器修改'}
                    </Button>

                    {isConfirmingDelete ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-status-err-text">
                          確定刪除此篇紀錄？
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
