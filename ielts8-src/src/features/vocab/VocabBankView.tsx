import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Search, Star, Volume2, X } from 'lucide-react';
import { useAppStore } from '../../context/AppStore';
import { TOPIC_LIST, TOPIC_META, VOCAB_LIST } from '../../data/vocab';
import { useSpeech } from '../../hooks/useSpeech';
import {
  BOX_INTERVAL_DAYS,
  MATURE_BOX_LEVEL,
  formatLocalDate,
  isMatureWord,
} from '../../lib/srs';
import type { TopicId, VocabEntry, WordProgress } from '../../types/ielts';
import {
  Badge,
  Button,
  Card,
  Modal,
  POS_LABELS,
  type BadgeTone,
} from '../../components/ui';

type TopicScopeFilter = 'all' | 'thematic' | TopicId;
type MasteryFilter = 'all' | 'unseen' | 'learning' | 'mature' | 'starred';

const BATCH_SIZE = 30;
const MS_PER_DAY = 86_400_000;

const TOPIC_FILTER_OPTIONS: ReadonlyArray<{ id: TopicScopeFilter; label: string }> = [
  { id: 'all', label: '全部主題' },
  { id: 'argument', label: TOPIC_META.argument.label },
  { id: 'thematic', label: '七大主題' },
  ...TOPIC_LIST.filter((topic) => topic.id !== 'argument').map((topic) => ({
    id: topic.id as TopicScopeFilter,
    label: topic.label,
  })),
];

const MASTERY_OPTIONS: ReadonlyArray<{ id: MasteryFilter; label: string }> = [
  { id: 'all', label: '全部狀態' },
  { id: 'unseen', label: '未學' },
  { id: 'learning', label: '學習中' },
  { id: 'mature', label: '已掌握熟字' },
  { id: 'starred', label: '已收藏' },
];

const WORD_FAMILY_LABELS: ReadonlyArray<{
  key: keyof VocabEntry['wordFamily'];
  label: string;
}> = [
  { key: 'noun', label: '名詞 Noun' },
  { key: 'verb', label: '動詞 Verb' },
  { key: 'adj', label: '形容詞 Adj' },
  { key: 'adv', label: '副詞 Adv' },
];

function getProgressBadge(progress?: WordProgress): {
  tone: BadgeTone;
  label: string;
} {
  if (!progress) {
    return { tone: 'neutral', label: '未學' };
  }
  if (isMatureWord(progress)) {
    return { tone: 'ok', label: '已掌握 Box 5' };
  }
  if (progress.box === 0) {
    return { tone: 'warn', label: 'Box 0 待重溫' };
  }
  return { tone: 'pine', label: `Box ${progress.box}` };
}

function normalizeSearchToken(value: string): string {
  return value.toLowerCase().replace(/[-–—]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function matchesSearch(entry: VocabEntry, query: string): boolean {
  if (!query) return true;
  const looseQuery = normalizeSearchToken(query);

  const matchField = (field: string | undefined): boolean => {
    if (!field) return false;
    const lower = field.toLowerCase();
    if (lower.includes(query)) return true;
    return looseQuery.length > 0 && normalizeSearchToken(lower).includes(looseQuery);
  };

  if (matchField(entry.word)) return true;
  if (matchField(entry.zhMeaning)) return true;
  if (matchField(entry.upgradeFrom)) return true;
  if (entry.collocations.some(matchField)) return true;
  if (entry.paraphrases.some(matchField)) return true;
  if (entry.acceptedForms.some(matchField)) return true;
  if (Object.values(entry.wordFamily).some(matchField)) return true;
  return false;
}

function buildManualMasteredProgress(
  prev: WordProgress | undefined,
  now: Date = new Date(),
): WordProgress {
  const nowIso = now.toISOString();
  const todayStr = formatLocalDate(now);
  const nextReviewAt = new Date(
    now.getTime() + BOX_INTERVAL_DAYS[MATURE_BOX_LEVEL] * MS_PER_DAY,
  ).toISOString();

  return {
    box: MATURE_BOX_LEVEL,
    nextReviewAt,
    lastReviewedAt: nowIso,
    attempts: Math.max(1, prev?.attempts ?? 1),
    correctCount: Math.max(1, prev?.correctCount ?? 1),
    wrongCount: prev?.wrongCount ?? 0,
    streak: Math.max(5, (prev?.streak ?? 0) + 1),
    learnedDate: prev?.learnedDate || todayStr,
    updatedAt: nowIso,
  };
}

function buildManualResetBox0Progress(
  prev: WordProgress | undefined,
  now: Date = new Date(),
): WordProgress {
  const nowIso = now.toISOString();
  const todayStr = formatLocalDate(now);

  return {
    box: 0,
    nextReviewAt: nowIso,
    lastReviewedAt: nowIso,
    attempts: prev?.attempts ?? 0,
    correctCount: prev?.correctCount ?? 0,
    wrongCount: prev?.wrongCount ?? 0,
    streak: 0,
    learnedDate: prev?.learnedDate || todayStr,
    updatedAt: nowIso,
  };
}

export function VocabBankView() {
  const { state, toggleStarred, recordWordReview } = useAppStore();
  const { speak } = useSpeech({
    accent: state.settings.accent,
    rate: state.settings.speechRate,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState<TopicScopeFilter>('all');
  const [masteryFilter, setMasteryFilter] = useState<MasteryFilter>('all');
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [selectedWord, setSelectedWord] = useState<VocabEntry | null>(null);

  const starredSet = useMemo(
    () => new Set(state.starredIds ?? []),
    [state.starredIds],
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredEntries = useMemo(() => {
    return VOCAB_LIST.filter((entry) => {
      if (topicFilter === 'thematic') {
        if (entry.isUniversal) return false;
      } else if (topicFilter !== 'all' && entry.topic !== topicFilter) {
        return false;
      }

      const progress = state.progress[entry.id];
      if (masteryFilter === 'unseen' && progress) {
        return false;
      }
      if (
        masteryFilter === 'learning' &&
        (!progress || isMatureWord(progress))
      ) {
        return false;
      }
      if (masteryFilter === 'mature' && !isMatureWord(progress)) {
        return false;
      }
      if (masteryFilter === 'starred' && !starredSet.has(entry.id)) {
        return false;
      }

      return matchesSearch(entry, normalizedQuery);
    });
  }, [masteryFilter, normalizedQuery, starredSet, state.progress, topicFilter]);

  const hasActiveFilter =
    normalizedQuery.length > 0 ||
    topicFilter !== 'all' ||
    masteryFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setTopicFilter('all');
    setMasteryFilter('all');
    setVisibleCount(BATCH_SIZE);
  };

  const visibleEntries = useMemo(
    () => filteredEntries.slice(0, visibleCount),
    [filteredEntries, visibleCount],
  );

  const remainingCount = Math.max(
    0,
    filteredEntries.length - visibleEntries.length,
  );

  const selectedWordProgress = selectedWord
    ? state.progress[selectedWord.id]
    : undefined;
  const selectedWordStarred = selectedWord
    ? starredSet.has(selectedWord.id)
    : false;
  const selectedWordMature = isMatureWord(selectedWordProgress);
  const canResetSelectedWord = Boolean(
    selectedWordProgress && selectedWordProgress.box > 0,
  );

  const pillClassName = (active: boolean) =>
    [
      'min-h-11 pointer-fine:min-h-9 shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ui-pressable',
      active
        ? 'bg-pine-tint text-pine-ink border-pine-tint-border'
        : 'bg-paper-surface text-ink-secondary border-hairline-default hover:bg-paper-hover',
    ].join(' ');

  return (
    <div className="space-y-4">
      {/* Compact Editorial Header */}
      <header>
        <h1 className="type-title">300 核心高頻詞庫</h1>
        <p className="mt-0.5 text-sm sm:text-base text-ink-secondary">
          180 個萬用論證詞 · 120 個七大主題詞塊，支援詞形變化搜尋與星標收藏。
        </p>
      </header>

      {/* Sticky Search Bar */}
      <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top,0px))] z-20 -mx-1 px-1 py-1.5 bg-paper-canvas/95 backdrop-blur-sm">
        <div className="relative">
          <label htmlFor="vocab-search-input" className="sr-only">
            搜尋詞彙、中文意思、搭配或同義詞
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-tertiary"
            aria-hidden="true"
          />
          <input
            id="vocab-search-input"
            name="vocabSearch"
            type="search"
            inputMode="search"
            autoComplete="off"
            spellCheck={false}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleCount(BATCH_SIZE);
            }}
            placeholder="搜尋英文、中文釋義、搭配或同義詞…"
            className="w-full min-h-11 rounded-[var(--radius-control)] bg-paper-surface border border-hairline-default pl-10 pr-11 py-2 text-base text-ink-primary shadow-[var(--shadow-card)] dark:shadow-none"
          />
          {searchQuery && (
            <div className="absolute right-1 top-1/2 -translate-y-1/2">
              <Button
                variant="ghost"
                size="icon"
                aria-label="清除搜尋內容"
                onClick={() => {
                  setSearchQuery('');
                  setVisibleCount(BATCH_SIZE);
                }}
              >
                <X className="size-4" aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Unified Non-Contradictory Topic & Mastery Filter Rail */}
      <Card as="section" elevation="raised" padding="sm" className="space-y-2.5">
        <div
          role="group"
          aria-label="按主題篩選"
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
        >
          {TOPIC_FILTER_OPTIONS.map((opt) => {
            const active = topicFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setTopicFilter(opt.id);
                  setVisibleCount(BATCH_SIZE);
                }}
                className={pillClassName(active)}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 border-t border-hairline-subtle pt-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
            role="group"
            aria-label="按掌握程度篩選"
          >
            {MASTERY_OPTIONS.map((opt) => {
              const active = masteryFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setMasteryFilter(opt.id);
                    setVisibleCount(BATCH_SIZE);
                  }}
                  className={[
                    'min-h-11 pointer-fine:min-h-9 shrink-0 rounded-[var(--radius-control)] border px-3 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ui-pressable',
                    active
                      ? 'bg-pine-tint text-pine-ink border-pine-tint-border'
                      : 'bg-paper-surface text-ink-secondary border-hairline-default hover:bg-paper-hover',
                  ].join(' ')}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
            <p className="text-sm text-ink-secondary tabular-nums-data">
              顯示 {filteredEntries.length} / {VOCAB_LIST.length} 詞條
            </p>
            {hasActiveFilter && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                重設篩選
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Vocab Rows or Empty State */}
      {filteredEntries.length === 0 ? (
        <Card
          as="section"
          elevation="raised"
          padding="lg"
          className="text-center space-y-3"
        >
          <h2 className="type-section">找不到符合條件嘅詞條</h2>
          <p className="type-body text-ink-secondary mx-auto max-w-[48ch]">
            試下縮短搜尋關鍵字，或者重設主題同掌握狀態篩選，即可睇返全部{' '}
            {VOCAB_LIST.length} 個核心詞。
          </p>
          <div>
            <Button variant="secondary" size="md" onClick={resetFilters}>
              重設篩選
            </Button>
          </div>
        </Card>
      ) : (
        <Card as="section" elevation="raised" padding="none">
          <ul className="divide-y divide-hairline-subtle">
            {visibleEntries.map((entry) => {
              const progress = state.progress[entry.id];
              const progressMeta = getProgressBadge(progress);
              const isStarred = starredSet.has(entry.id);
              const topicMeta = TOPIC_META[entry.topic];

              return (
                <li key={entry.id} className="flex items-stretch gap-1">
                  <button
                    type="button"
                    onClick={() => setSelectedWord(entry)}
                    className="min-w-0 flex-1 px-4 py-3 text-left cursor-pointer ui-hover-surface transition-colors duration-150"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="font-editorial text-lg font-semibold text-ink-primary">
                        {entry.word}
                      </span>
                      <span className="font-ipa text-xs text-ink-tertiary">
                        {entry.ipa}
                      </span>
                      <Badge tone={progressMeta.tone} size="sm">
                        {progressMeta.label}
                      </Badge>
                      <span className="text-xs text-ink-tertiary whitespace-nowrap">
                        {POS_LABELS[entry.pos]} · Band {entry.band} ·{' '}
                        {topicMeta.label}
                      </span>
                    </div>
                    <p className="mt-1 text-base text-ink-secondary line-clamp-2">
                      {entry.zhMeaning}
                    </p>
                  </button>

                  <div className="flex shrink-0 items-center gap-1.5 pr-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`朗讀 ${entry.word}`}
                      onClick={() => speak(entry.word)}
                    >
                      <Volume2 className="size-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={
                        isStarred ? `取消收藏 ${entry.word}` : `收藏 ${entry.word}`
                      }
                      aria-pressed={isStarred}
                      onClick={() => toggleStarred(entry.id)}
                      className={
                        isStarred ? 'text-status-warn-text' : 'text-ink-tertiary'
                      }
                    >
                      <Star
                        aria-hidden="true"
                        fill={isStarred ? 'currentColor' : 'none'}
                        className="size-4"
                      />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>

          {remainingCount > 0 && (
            <div className="border-t border-hairline-subtle p-4 text-center">
              <Button
                variant="secondary"
                size="md"
                onClick={() => setVisibleCount((c) => c + BATCH_SIZE)}
              >
                載入更多（尚餘 {remainingCount} 詞）
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* Single-Layer Word Detail Modal with Elevated Headword Header & Manual Mastery */}
      <Modal
        open={selectedWord !== null}
        onClose={() => setSelectedWord(null)}
        title={selectedWord?.word ?? '詞彙詳情'}
        description={
          selectedWord
            ? `${selectedWord.ipa} · ${POS_LABELS[selectedWord.pos]} · Band ${selectedWord.band} · ${TOPIC_META[selectedWord.topic].label}`
            : undefined
        }
        size="lg"
        footer={
          selectedWord ? (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={
                  <Star
                    fill={selectedWordStarred ? 'currentColor' : 'none'}
                    className={[
                      'size-4',
                      selectedWordStarred ? 'text-status-warn-text' : '',
                    ].join(' ')}
                  />
                }
                onClick={() => toggleStarred(selectedWord.id)}
              >
                {selectedWordStarred ? '已收藏星標' : '收藏此詞'}
              </Button>

              <div className="flex flex-wrap items-center gap-2">
                {canResetSelectedWord && (
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<RotateCcw className="size-4" />}
                    onClick={() =>
                      recordWordReview(
                        selectedWord.id,
                        buildManualResetBox0Progress(selectedWordProgress),
                      )
                    }
                  >
                    重設為待學（Box 0）
                  </Button>
                )}
                {!selectedWordMature && (
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<CheckCircle2 className="size-4" />}
                    onClick={() =>
                      recordWordReview(
                        selectedWord.id,
                        buildManualMasteredProgress(selectedWordProgress),
                      )
                    }
                  >
                    標記已掌握（Box 5）
                  </Button>
                )}
              </div>
            </div>
          ) : undefined
        }
      >
        {selectedWord && (
          <div className="space-y-4">
            {/* Compact Status & Audio Action Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-hairline-subtle">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge
                  tone={getProgressBadge(selectedWordProgress).tone}
                  size="sm"
                >
                  {getProgressBadge(selectedWordProgress).label}
                </Badge>
                <Badge tone="neutral" size="sm">
                  {POS_LABELS[selectedWord.pos]}
                </Badge>
                <Badge tone="pine" size="sm">
                  {TOPIC_META[selectedWord.topic].label}
                </Badge>
              </div>

              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Volume2 className="size-4" />}
                onClick={() => speak(selectedWord.word)}
              >
                朗讀單字
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="type-label text-ink-tertiary">香港中文釋義</h3>
                <p className="mt-1 type-body font-medium">
                  {selectedWord.zhMeaning}
                </p>
              </div>

              <div>
                <h3 className="type-label text-ink-tertiary">
                  普通字 → Band 8 升級對照
                </h3>
                <p className="mt-1 rounded-[var(--radius-control)] bg-pine-tint border border-pine-tint-border px-3 py-2 text-base font-medium text-pine-ink">
                  {selectedWord.upgradeFrom}
                </p>
              </div>

              <div>
                <h3 className="type-label text-ink-tertiary">
                  常用學術搭配（Collocations）
                </h3>
                <ul className="mt-1.5 flex flex-wrap gap-2">
                  {selectedWord.collocations.map((col) => (
                    <li
                      key={col}
                      className="rounded-[var(--radius-control)] bg-paper-recessed border border-hairline-subtle px-3 py-1 text-sm font-medium text-ink-primary"
                    >
                      {col}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="type-label text-ink-tertiary">
                  Reading / Writing 同義改寫（Paraphrases）
                </h3>
                <ul className="mt-1.5 space-y-1 text-base text-ink-secondary">
                  {selectedWord.paraphrases.map((para) => (
                    <li key={para}>· {para}</li>
                  ))}
                </ul>
              </div>

              {WORD_FAMILY_LABELS.some(({ key }) =>
                Boolean(selectedWord.wordFamily[key]),
              ) && (
                <div>
                  <h3 className="type-label text-ink-tertiary">
                    詞族變化（Word Family）
                  </h3>
                  <dl className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {WORD_FAMILY_LABELS.map(({ key, label }) => {
                      const val = selectedWord.wordFamily[key];
                      if (!val) return null;
                      return (
                        <div
                          key={key}
                          className="rounded-[var(--radius-control)] bg-paper-recessed border border-hairline-subtle px-3 py-2"
                        >
                          <dt className="type-caption">{label}</dt>
                          <dd className="mt-0.5 text-sm font-medium text-ink-primary">
                            {val}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="type-label text-ink-tertiary">實戰例句</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Volume2 className="size-4" />}
                    onClick={() => speak(selectedWord.exampleSentence)}
                  >
                    朗讀例句
                  </Button>
                </div>
                <p className="mt-1 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle p-3.5 type-body">
                  {selectedWord.exampleSentence}
                </p>
              </div>

              <div>
                <h3 className="type-label text-ink-tertiary">考官實戰貼士</h3>
                <p className="mt-1 type-body text-ink-secondary">
                  {selectedWord.ieltsTip}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
