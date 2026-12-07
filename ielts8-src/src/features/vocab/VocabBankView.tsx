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

  const filterChipClassName = (active: boolean) =>
    [
      'min-h-11 shrink-0 rounded-[2px] border px-3.5 py-2 text-sm font-medium whitespace-nowrap cursor-pointer ui-pressable motion-reduce:transition-none',
      active
        ? 'bg-ink-primary text-on-accent border-ink-primary'
        : 'bg-paper-surface text-ink-secondary border-hairline-default ui-hover-surface',
    ].join(' ');

  return (
    <div className="max-w-4xl space-y-5 sm:space-y-6">
      {/* Architectural Catalogue Header (zero eyebrow kicker) */}
      <header className="border-b border-hairline-strong pb-4">
        <h1 className="type-title">300 核心高頻詞庫</h1>
        <p className="mt-1 text-sm sm:text-base text-ink-secondary max-w-[65ch]">
          180 個萬用論證詞 · 120 個七大主題詞塊，支援詞形變化搜尋與星標收藏。
        </p>
      </header>

      {/* Sticky Solid Architectural Search Bar (zero backdrop-blur, zero shadow) */}
      <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top,0px))] z-20 bg-paper-canvas border-b border-hairline-default py-2.5">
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
            className="w-full min-h-12 rounded-[2px] bg-paper-surface border border-hairline-strong pl-10 pr-12 py-2.5 text-base text-ink-primary"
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
                className="min-h-11 min-w-11 pointer-fine:min-h-11 pointer-fine:min-w-11 rounded-[2px]"
              >
                <X className="size-4" aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Open Hairline Topic & Mastery Filter Rail (zero outer Card) */}
      <section aria-label="詞庫篩選控制" className="space-y-3 border-b border-hairline-default pb-3.5">
        <div
          role="group"
          aria-label="按主題篩選"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 md:flex-wrap md:overflow-x-visible"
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
                className={filterChipClassName(active)}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2.5 border-t border-hairline-default pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 md:flex-wrap md:overflow-x-visible"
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
                  className={filterChipClassName(active)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex min-w-0 shrink-0 flex-wrap items-center justify-between gap-2 sm:justify-end">
            <p className="text-xs sm:text-sm text-ink-secondary tabular-nums-data">
              顯示 {filteredEntries.length} / {VOCAB_LIST.length} 詞條
            </p>
            {hasActiveFilter && (
              <Button
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="min-h-11 pointer-fine:min-h-11 rounded-[2px]"
              >
                重設篩選
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Architectural Lexicon Ledger or Empty State */}
      {filteredEntries.length === 0 ? (
        <section className="arch-sheet bg-paper-surface border border-hairline-default rounded-none px-5 py-10 text-center space-y-3.5">
          <h2 className="type-section">找不到符合條件嘅詞條</h2>
          <p className="type-body text-ink-secondary mx-auto max-w-[48ch]">
            試下縮短搜尋關鍵字，或者重設主題同掌握狀態篩選，即可睇返全部{' '}
            {VOCAB_LIST.length} 個核心詞。
          </p>
          <div>
            <Button
              variant="secondary"
              size="md"
              onClick={resetFilters}
              className="min-h-11 rounded-[2px] border-hairline-strong"
            >
              重設篩選
            </Button>
          </div>
        </section>
      ) : (
        <section aria-label="詞彙目錄">
          <ul className="arch-ledger divide-y divide-hairline-default border-y border-hairline-default bg-paper-surface">
            {visibleEntries.map((entry, idx) => {
              const progress = state.progress[entry.id];
              const progressMeta = getProgressBadge(progress);
              const isStarred = starredSet.has(entry.id);
              const topicMeta = TOPIC_META[entry.topic];

              return (
                <li
                  key={entry.id}
                  className="flex flex-wrap sm:flex-nowrap items-stretch justify-between gap-x-1 gap-y-0"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedWord(entry)}
                    className="min-w-0 basis-[10rem] flex-1 px-3.5 sm:px-5 py-3.5 text-left cursor-pointer ui-hover-surface transition-colors duration-150 motion-reduce:transition-none"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                      <span
                        aria-hidden="true"
                        className="font-ipa text-xs text-ink-tertiary tabular-nums-data"
                      >
                        {String(idx + 1).padStart(3, '0')}
                      </span>
                      <span
                        lang="en"
                        translate="no"
                        className="type-ledger-word text-ink-primary break-words [overflow-wrap:anywhere]"
                      >
                        {entry.word}
                      </span>
                      <span className="font-ipa text-xs text-ink-tertiary break-all">
                        {entry.ipa}
                      </span>
                      <Badge
                        tone={progressMeta.tone}
                        size="sm"
                        className="rounded-[2px]"
                      >
                        {progressMeta.label}
                      </Badge>
                      <span className="text-xs text-ink-tertiary">
                        {POS_LABELS[entry.pos]} · Band {entry.band} ·{' '}
                        {topicMeta.label}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm sm:text-base text-ink-secondary leading-relaxed line-clamp-2">
                      {entry.zhMeaning}
                    </p>
                  </button>

                  <div className="ml-auto flex shrink-0 items-center gap-1.5 pr-1.5 sm:pr-3 pb-1.5 sm:pb-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`朗讀 ${entry.word}`}
                      onClick={() => speak(entry.word)}
                      className="min-h-11 min-w-11 pointer-fine:min-h-11 pointer-fine:min-w-11 rounded-[2px]"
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
                      className={[
                        'min-h-11 min-w-11 pointer-fine:min-h-11 pointer-fine:min-w-11 rounded-[2px]',
                        isStarred ? 'text-status-warn-text' : 'text-ink-tertiary',
                      ].join(' ')}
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
            <div className="pt-5 text-center">
              <Button
                variant="secondary"
                size="md"
                onClick={() => setVisibleCount((c) => c + BATCH_SIZE)}
                className="min-h-11 rounded-[2px] border-hairline-strong"
              >
                載入更多（尚餘 {remainingCount} 詞）
              </Button>
            </div>
          )}
        </section>
      )}

      {/* Architectural Lexicon Specification Modal (hairline-divided, zero nested recessed cards) */}
      <Modal
        open={selectedWord !== null}
        onClose={() => setSelectedWord(null)}
        title={selectedWord?.word ?? '詞彙詳情'}
        size="lg"
        footer={
          selectedWord ? (
            <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2">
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
                className="min-h-11 pointer-fine:min-h-11 rounded-[2px] border-hairline-strong"
              >
                {selectedWordStarred ? '已收藏星標' : '收藏此詞'}
              </Button>

              <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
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
                    className="min-h-11 pointer-fine:min-h-11 rounded-[2px] border-hairline-strong"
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
                    className="min-h-11 pointer-fine:min-h-11 rounded-[2px] bg-ink-primary text-on-accent border border-ink-primary"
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
          <div className="ui-answer-reveal min-w-0">
            {/* Monumental Bodoni Moda Headword Specimen Hero + Audio Action */}
            <div className="flex flex-wrap items-end justify-between gap-3 pb-4">
              <div className="min-w-0 max-w-full space-y-2">
                <p
                  lang="en"
                  translate="no"
                  aria-hidden="true"
                  className="type-display-word text-ink-primary max-w-full break-words [overflow-wrap:anywhere]"
                >
                  {selectedWord.word}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-ipa text-sm text-ink-tertiary break-all">
                    {selectedWord.ipa}
                  </span>
                  <span aria-hidden="true" className="text-ink-tertiary">
                    ·
                  </span>
                  <span className="text-xs text-ink-tertiary tabular-nums-data">
                    Band {selectedWord.band}
                  </span>
                  <Badge
                    tone={getProgressBadge(selectedWordProgress).tone}
                    size="sm"
                    className="rounded-[2px]"
                  >
                    {getProgressBadge(selectedWordProgress).label}
                  </Badge>
                  <Badge tone="neutral" size="sm" className="rounded-[2px]">
                    {POS_LABELS[selectedWord.pos]}
                  </Badge>
                  <Badge tone="pine" size="sm" className="rounded-[2px]">
                    {TOPIC_META[selectedWord.topic].label}
                  </Badge>
                </div>
              </div>

              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Volume2 className="size-4" />}
                onClick={() => speak(selectedWord.word)}
                className="min-h-11 pointer-fine:min-h-11 rounded-[2px] border-hairline-strong"
              >
                朗讀單字
              </Button>
            </div>

            <div className="divide-y divide-hairline-default border-t border-hairline-default">
              <div className="py-3.5">
                <h3 className="type-label text-ink-tertiary">香港中文釋義</h3>
                <p className="mt-1.5 type-body font-medium text-ink-primary">
                  {selectedWord.zhMeaning}
                </p>
              </div>

              <div className="py-3.5">
                <h3 className="type-label text-ink-tertiary">
                  普通字 → Band 8 升級對照
                </h3>
                <p
                  lang="en"
                  className="mt-1.5 border-l-2 border-pine-solid pl-3 text-base font-medium text-pine-ink"
                >
                  {selectedWord.upgradeFrom}
                </p>
              </div>

              <div className="py-3.5">
                <h3 className="type-label text-ink-tertiary">
                  常用學術搭配（Collocations）
                </h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {selectedWord.collocations.map((col) => (
                    <li
                      key={col}
                      lang="en"
                      className="rounded-[2px] border border-hairline-default px-2.5 py-1 text-sm font-medium text-ink-primary"
                    >
                      {col}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="py-3.5">
                <h3 className="type-label text-ink-tertiary">
                  Reading / Writing 同義改寫（Paraphrases）
                </h3>
                <ul className="mt-1.5 space-y-1 text-base text-ink-secondary">
                  {selectedWord.paraphrases.map((para) => (
                    <li key={para} lang="en" className="flex items-baseline gap-2">
                      <span aria-hidden="true" className="text-ink-tertiary">
                        —
                      </span>
                      <span>{para}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {WORD_FAMILY_LABELS.some(({ key }) =>
                Boolean(selectedWord.wordFamily[key]),
              ) && (
                <div className="py-3.5">
                  <h3 className="type-label text-ink-tertiary">
                    詞族變化（Word Family）
                  </h3>
                  <dl className="mt-2 grid grid-cols-2 gap-x-5 gap-y-2.5 sm:grid-cols-4">
                    {WORD_FAMILY_LABELS.map(({ key, label }) => {
                      const val = selectedWord.wordFamily[key];
                      if (!val) return null;
                      return (
                        <div
                          key={key}
                          className="border-l border-hairline-default pl-3"
                        >
                          <dt className="type-caption text-ink-tertiary">{label}</dt>
                          <dd
                            lang="en"
                            className="mt-0.5 text-sm font-medium text-ink-primary"
                          >
                            {val}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              )}

              <div className="py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="type-label text-ink-tertiary">實戰例句</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Volume2 className="size-4" />}
                    onClick={() => speak(selectedWord.exampleSentence)}
                    className="min-h-11 pointer-fine:min-h-11 rounded-[2px]"
                  >
                    朗讀例句
                  </Button>
                </div>
                <p
                  lang="en"
                  className="mt-1.5 border-l-2 border-hairline-strong pl-3.5 text-base sm:text-[1.0625rem] leading-[1.75] text-ink-primary max-w-[65ch]"
                >
                  {selectedWord.exampleSentence}
                </p>
              </div>

              <div className="pt-3.5">
                <h3 className="type-label text-ink-tertiary">考官實戰貼士</h3>
                <p className="mt-1.5 type-body text-ink-secondary max-w-[65ch]">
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
