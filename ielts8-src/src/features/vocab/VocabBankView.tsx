import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, Search, Star, Volume2, X } from 'lucide-react';
import { useAppStore } from '../../context/AppStore';
import { TOPIC_LIST, TOPIC_META, VOCAB_LIST } from '../../data/vocab';
import { useSpeech, type SpeechAudioKey } from '../../hooks/useSpeech';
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
  { id: 'all', label: '全部' },
  { id: 'unseen', label: '未學' },
  { id: 'learning', label: '學習中' },
  { id: 'mature', label: '熟字' },
  { id: 'starred', label: '收藏' },
];

const WORD_FAMILY_LABELS: ReadonlyArray<{
  key: keyof VocabEntry['wordFamily'];
  label: string;
}> = [
  { key: 'noun', label: 'n.' },
  { key: 'verb', label: 'v.' },
  { key: 'adj', label: 'adj.' },
  { key: 'adv', label: 'adv.' },
];

function getProgressBadge(progress?: WordProgress): {
  tone: BadgeTone;
  label: string;
} {
  if (!progress) {
    return { tone: 'neutral', label: '未學' };
  }
  if (isMatureWord(progress)) {
    return { tone: 'ok', label: 'Box 5' };
  }
  if (progress.box === 0) {
    return { tone: 'warn', label: 'Box 0' };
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
  const { speak, stop, isSpeaking, activeAudioKey } = useSpeech({
    accent: state.settings.accent,
    rate: state.settings.speechRate,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState<TopicScopeFilter>('all');
  const [masteryFilter, setMasteryFilter] = useState<MasteryFilter>('all');
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [selectedWord, setSelectedWord] = useState<VocabEntry | null>(null);
  const [activeRateTrigger, setActiveRateTrigger] = useState<{
    wordId: string;
    kind: SpeechAudioKey['kind'];
    slowOverride: boolean;
  } | null>(null);
  const topicRailRef = useRef<HTMLDivElement | null>(null);
  const [topicRailCanScrollRight, setTopicRailCanScrollRight] = useState(true);

  const updateTopicRailFade = useCallback(() => {
    const el = topicRailRef.current;
    if (!el) return;
    if (el.scrollWidth <= el.clientWidth + 4) {
      setTopicRailCanScrollRight(false);
      return;
    }
    setTopicRailCanScrollRight(el.scrollWidth - el.clientWidth - el.scrollLeft > 4);
  }, []);

  useEffect(() => {
    updateTopicRailFade();
    if (typeof window === 'undefined') return;
    window.addEventListener('resize', updateTopicRailFade);
    return () => window.removeEventListener('resize', updateTopicRailFade);
  }, [updateTopicRailFade]);

  const handlePlayAudio = (
    text: string,
    audioKey: SpeechAudioKey,
    rateOverride?: 0.85,
  ) => {
    setActiveRateTrigger({
      wordId: audioKey.wordId,
      kind: audioKey.kind,
      slowOverride: rateOverride === 0.85,
    });
    if (rateOverride !== undefined) {
      speak(text, { rate: rateOverride, audioKey });
    } else {
      speak(text, { audioKey });
    }
  };

  const starredSet = useMemo(
    () => new Set(state.starredIds ?? []),
    [state.starredIds],
  );

  const matureCount = useMemo(
    () =>
      VOCAB_LIST.reduce(
        (acc, entry) => acc + (isMatureWord(state.progress[entry.id]) ? 1 : 0),
        0,
      ),
    [state.progress],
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

  const isSelectedWordAudioActive =
    selectedWord !== null &&
    isSpeaking &&
    activeAudioKey?.wordId === selectedWord.id &&
    activeAudioKey?.kind === 'word';
  const isSelectedWordSlowPlaying =
    isSelectedWordAudioActive &&
    activeRateTrigger?.wordId === selectedWord?.id &&
    activeRateTrigger?.kind === 'word' &&
    activeRateTrigger.slowOverride;
  const isSelectedWordNormalPlaying =
    isSelectedWordAudioActive && !isSelectedWordSlowPlaying;

  const isSelectedExampleAudioActive =
    selectedWord !== null &&
    isSpeaking &&
    activeAudioKey?.wordId === selectedWord.id &&
    activeAudioKey?.kind === 'example';
  const isSelectedExampleSlowPlaying =
    isSelectedExampleAudioActive &&
    activeRateTrigger?.wordId === selectedWord?.id &&
    activeRateTrigger?.kind === 'example' &&
    activeRateTrigger.slowOverride;
  const isSelectedExampleNormalPlaying =
    isSelectedExampleAudioActive && !isSelectedExampleSlowPlaying;

  const topicChipClassName = (active: boolean) =>
    [
      'min-h-11 pointer-fine:min-h-9 shrink-0 rounded-full border px-3.5 md:px-2.5 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ui-pressable motion-reduce:transition-none',
      active
        ? 'bg-pine-solid text-on-accent border-transparent shadow-[var(--shadow-card)] dark:shadow-none'
        : 'bg-paper-surface text-ink-secondary border-hairline-default ui-hover-surface',
    ].join(' ');

  const masteryChipClassName = (active: boolean) =>
    [
      'min-h-11 pointer-fine:min-h-9 shrink-0 rounded-full border px-3 sm:px-3.5 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ui-pressable motion-reduce:transition-none',
      active
        ? 'bg-paper-surface text-pine-ink border-pine-tint-border shadow-[var(--shadow-card)] dark:border-hairline-default dark:shadow-none'
        : 'border-transparent bg-transparent text-ink-secondary ui-tab-inactive',
    ].join(' ');

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Calm Centered Dictionary Header */}
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h1 className="type-title">詞庫</h1>
        <p className="type-caption tabular-nums-data">
          熟字 {matureCount} · 收藏 {starredSet.size}
        </p>
      </header>

      {/* Sticky Rounded Search Bar + Live Hit Counter */}
      <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top,0px))] z-20 -mx-1 bg-paper-canvas px-1 py-2">
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="vocab-search-input" className="sr-only">
              搜尋單字或釋義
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
              placeholder="搜尋單字或釋義…"
              className={[
                'w-full min-h-12 rounded-[var(--radius-inner)] bg-paper-surface border border-hairline-default',
                'shadow-[var(--shadow-card)] dark:shadow-none pl-10 py-2.5 text-base text-ink-primary',
                searchQuery ? 'pr-12' : 'pr-4',
              ].join(' ')}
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
                  className="rounded-full"
                >
                  <X className="size-4" aria-hidden="true" />
                </Button>
              </div>
            )}
          </div>

          <span
            aria-live="polite"
            className="inline-flex min-h-12 shrink-0 items-center rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-3 font-ipa text-xs text-ink-tertiary tabular-nums-data whitespace-nowrap"
          >
            {filteredEntries.length} / {VOCAB_LIST.length}
          </span>
        </div>
      </div>

      {/* Two-Layer Soft Capsule Filter Section (Topic Scroll Rail + Mastery Segmented Control) */}
      <section aria-label="詞庫篩選控制" className="space-y-2.5">
        <div className="relative">
          <div
            ref={topicRailRef}
            onScroll={updateTopicRailFade}
            role="group"
            aria-label="按主題篩選"
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5 pr-10 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:overflow-x-visible md:pb-0 md:pr-0"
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
                  className={topicChipClassName(active)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          {topicRailCanScrollRight && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[var(--paper-canvas)] to-transparent md:hidden"
            />
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="按掌握程度篩選"
            className="inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full bg-paper-recessed border border-hairline-subtle p-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                  className={masteryChipClassName(active)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {hasActiveFilter && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="rounded-full"
            >
              重設
            </Button>
          )}
        </div>
      </section>

      {/* Bilingual Dictionary Cards Grid or Calm Empty State */}
      {filteredEntries.length === 0 ? (
        <Card
          as="section"
          elevation="flat"
          padding="lg"
          className="py-10 text-center space-y-3"
        >
          <div
            aria-hidden="true"
            className="mx-auto flex size-11 items-center justify-center rounded-full bg-paper-recessed text-ink-tertiary"
          >
            <Search className="size-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="type-section">無符合詞條</h2>
            <p className="text-sm text-ink-secondary">
              試試調整關鍵字、主題或熟練度條件。
            </p>
          </div>
          <div className="pt-1">
            <Button variant="secondary" size="md" onClick={resetFilters}>
              清除篩選
            </Button>
          </div>
        </Card>
      ) : (
        <section aria-label="詞彙目錄" className="space-y-4">
          <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-3.5">
            {visibleEntries.map((entry) => {
              const progress = state.progress[entry.id];
              const progressMeta = getProgressBadge(progress);
              const isStarred = starredSet.has(entry.id);
              const topicMeta = TOPIC_META[entry.topic];
              const isRowWordPlaying =
                isSpeaking &&
                activeAudioKey?.wordId === entry.id &&
                activeAudioKey?.kind === 'word';

              return (
                <li
                  key={entry.id}
                  className="group relative flex flex-col rounded-[var(--radius-card)] bg-paper-surface border border-hairline-default shadow-[var(--shadow-card)] dark:shadow-none ui-card-interactive transition-[background-color,border-color] duration-150 ease-[var(--ease-out)] motion-reduce:transition-none"
                >
                  {/* Top Row: Serif Headword + Soft IPA Audio Capsule | Box Badge + >=44px Star */}
                  <div className="flex items-start justify-between gap-2 px-4 pt-3.5 sm:px-5 sm:pt-4">
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedWord(entry)}
                        className="min-w-0 text-left cursor-pointer rounded-[6px] after:absolute after:inset-0 after:rounded-[var(--radius-card)] after:content-['']"
                      >
                        <span
                          lang="en"
                          translate="no"
                          className="type-ledger-word text-ink-primary break-words [overflow-wrap:anywhere]"
                        >
                          {entry.word}
                        </span>
                      </button>

                      <button
                        type="button"
                        aria-label={`朗讀 ${entry.word}`}
                        data-playing={isRowWordPlaying ? 'true' : undefined}
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePlayAudio(entry.word, {
                            wordId: entry.id,
                            kind: 'word',
                          });
                        }}
                        className={[
                          'relative z-10 inline-flex max-w-full min-h-11 pointer-fine:min-h-8 items-center gap-1.5 rounded-full border px-2.5 py-1',
                          'font-ipa text-xs cursor-pointer ui-pressable motion-reduce:transition-none',
                          isRowWordPlaying
                            ? 'bg-pine-tint border-pine-tint-border text-pine-ink'
                            : 'bg-paper-recessed border-hairline-subtle text-ink-tertiary ui-hover-control',
                        ].join(' ')}
                      >
                        <Volume2 className="size-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{entry.ipa}</span>
                      </button>
                    </div>

                    <div className="relative z-10 flex shrink-0 items-center gap-1 -mt-1 -mr-1.5">
                      <Badge tone={progressMeta.tone} size="sm">
                        {progressMeta.label}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={
                          isStarred ? `取消收藏 ${entry.word}` : `收藏 ${entry.word}`
                        }
                        aria-pressed={isStarred}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleStarred(entry.id);
                        }}
                        className={[
                          'min-h-11 min-w-11 rounded-full',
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
                  </div>

                  {/* Card Reading Body: POS · Band · Topic, Cantonese/HK Meaning & Upgrade Cue */}
                  <div className="flex flex-1 flex-col justify-between gap-2.5 px-4 pb-4 pt-2 sm:px-5 sm:pb-4.5">
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-ink-tertiary tabular-nums-data">
                        {POS_LABELS[entry.pos]} · Band {entry.band} · {topicMeta.label}
                      </p>
                      <p className="text-base text-ink-primary leading-relaxed line-clamp-2">
                        {entry.zhMeaning}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 border-t border-hairline-subtle pt-2.5">
                      <span className="shrink-0 rounded-full bg-pine-tint px-2 py-0.5 text-xs font-medium text-pine-ink">
                        升級
                      </span>
                      <span
                        lang="en"
                        className="min-w-0 truncate text-sm text-ink-secondary"
                      >
                        {entry.upgradeFrom}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {remainingCount > 0 && (
            <div className="pt-2 text-center">
              <Button
                variant="secondary"
                size="md"
                onClick={() => setVisibleCount((c) => c + BATCH_SIZE)}
              >
                載入更多 ({remainingCount})
              </Button>
            </div>
          )}
        </section>
      )}

      {/* Oxford Dictionary Detail Drawer (Desktop Dialog <-> Mobile Bottom Sheet) */}
      <Modal
        open={selectedWord !== null}
        onClose={() => {
          stop();
          setSelectedWord(null);
        }}
        title={
          selectedWord
            ? `${TOPIC_META[selectedWord.topic].label} · Band ${selectedWord.band}`
            : '詞彙'
        }
        size="lg"
        footer={
          selectedWord ? (
            <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                {canResetSelectedWord ? (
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
                    重設 Box 0
                  </Button>
                ) : (
                  <span className="type-caption">
                    熟練狀態：{getProgressBadge(selectedWordProgress).label}
                  </span>
                )}
              </div>

              <div className="flex min-w-0 items-center gap-2">
                {!selectedWordMature ? (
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
                    標記 Box 5
                  </Button>
                ) : (
                  <Badge tone="ok" size="md">
                    <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>已達 Box 5 熟字</span>
                  </Badge>
                )}
              </div>
            </div>
          ) : undefined
        }
      >
        {selectedWord && (
          <div className="ui-answer-reveal min-w-0">
            {/* Editorial Headword Hero + Dual Speed Audio + Star */}
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4">
              <div className="min-w-0 flex-1 space-y-2">
                <h3
                  lang="en"
                  translate="no"
                  className="type-display-word text-ink-primary max-w-full break-words [overflow-wrap:anywhere]"
                >
                  {selectedWord.word}
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-ipa text-sm text-ink-tertiary break-all">
                    {selectedWord.ipa}
                  </span>
                  <Badge tone={getProgressBadge(selectedWordProgress).tone} size="sm">
                    {getProgressBadge(selectedWordProgress).label}
                  </Badge>
                  <Badge tone="neutral" size="sm">
                    {POS_LABELS[selectedWord.pos]}
                  </Badge>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                <Button
                  variant={isSelectedWordNormalPlaying ? 'pine' : 'secondary'}
                  size="sm"
                  leftIcon={<Volume2 className="size-4" />}
                  data-playing={isSelectedWordNormalPlaying ? 'true' : undefined}
                  onClick={() =>
                    handlePlayAudio(selectedWord.word, {
                      wordId: selectedWord.id,
                      kind: 'word',
                    })
                  }
                >
                  發音
                </Button>
                <Button
                  variant={isSelectedWordSlowPlaying ? 'pine' : 'secondary'}
                  size="sm"
                  aria-label="0.85x 慢速發音"
                  data-playing={isSelectedWordSlowPlaying ? 'true' : undefined}
                  onClick={() =>
                    handlePlayAudio(
                      selectedWord.word,
                      {
                        wordId: selectedWord.id,
                        kind: 'word',
                      },
                      0.85,
                    )
                  }
                  className="font-ipa text-xs tabular-nums-data"
                >
                  0.85x
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={
                    selectedWordStarred
                      ? `取消收藏 ${selectedWord.word}`
                      : `收藏 ${selectedWord.word}`
                  }
                  aria-pressed={selectedWordStarred}
                  onClick={() => toggleStarred(selectedWord.id)}
                  className={[
                    'rounded-full border',
                    selectedWordStarred
                      ? 'bg-status-warn-bg border-status-warn-border text-status-warn-text'
                      : 'border-hairline-default text-ink-tertiary',
                  ].join(' ')}
                >
                  <Star
                    aria-hidden="true"
                    fill={selectedWordStarred ? 'currentColor' : 'none'}
                    className="size-4"
                  />
                </Button>
              </div>
            </div>

            {/* Oxford Dictionary Structured Entries (Hairline-Divided, Zero Card-in-Card Shadows) */}
            <div className="divide-y divide-hairline-subtle border-t border-hairline-subtle">
              <div className="py-3.5">
                <h4 className="type-label text-ink-tertiary">釋義</h4>
                <p className="mt-1.5 type-body font-medium text-ink-primary">
                  {selectedWord.zhMeaning}
                </p>
              </div>

              <div className="py-3.5">
                <h4 lang="en" className="type-label text-ink-tertiary">
                  Band 8
                </h4>
                <p
                  lang="en"
                  className="mt-1.5 rounded-[var(--radius-inner)] bg-pine-tint border border-pine-tint-border px-3.5 py-2.5 text-base font-medium text-pine-ink"
                >
                  {selectedWord.upgradeFrom}
                </p>
              </div>

              {WORD_FAMILY_LABELS.some(({ key }) =>
                Boolean(selectedWord.wordFamily[key]),
              ) && (
                <div className="py-3.5">
                  <h4 className="type-label text-ink-tertiary">詞族</h4>
                  <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {WORD_FAMILY_LABELS.map(({ key, label }) => {
                      const val = selectedWord.wordFamily[key];
                      if (!val) return null;
                      return (
                        <div
                          key={key}
                          className="rounded-[var(--radius-control)] bg-paper-recessed border border-hairline-subtle px-3 py-2"
                        >
                          <dt lang="en" className="font-ipa text-xs text-ink-tertiary">
                            {label}
                          </dt>
                          <dd
                            lang="en"
                            className="mt-0.5 text-sm font-medium text-ink-primary break-words"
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
                <h4 className="type-label text-ink-tertiary">搭配</h4>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {selectedWord.collocations.map((col) => (
                    <li
                      key={col}
                      lang="en"
                      className="rounded-full bg-paper-recessed border border-hairline-subtle px-3 py-1 text-sm font-medium text-ink-primary"
                    >
                      {col}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="py-3.5">
                <h4 className="type-label text-ink-tertiary">同義</h4>
                <ul className="mt-1.5 space-y-1.5 text-base text-ink-secondary">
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

              <div className="py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="type-label text-ink-tertiary">例句</h4>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      variant={isSelectedExampleNormalPlaying ? 'pine' : 'secondary'}
                      size="sm"
                      leftIcon={<Volume2 className="size-4" />}
                      data-playing={isSelectedExampleNormalPlaying ? 'true' : undefined}
                      onClick={() =>
                        handlePlayAudio(selectedWord.exampleSentence, {
                          wordId: selectedWord.id,
                          kind: 'example',
                        })
                      }
                    >
                      朗讀
                    </Button>
                    <Button
                      variant={isSelectedExampleSlowPlaying ? 'pine' : 'ghost'}
                      size="sm"
                      aria-label="0.85x 慢速朗讀例句"
                      data-playing={isSelectedExampleSlowPlaying ? 'true' : undefined}
                      onClick={() =>
                        handlePlayAudio(
                          selectedWord.exampleSentence,
                          {
                            wordId: selectedWord.id,
                            kind: 'example',
                          },
                          0.85,
                        )
                      }
                      className="font-ipa text-xs tabular-nums-data"
                    >
                      0.85x
                    </Button>
                  </div>
                </div>
                <p
                  lang="en"
                  className="mt-2 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-4 py-3 text-base sm:text-[1.0625rem] leading-[1.75] text-ink-primary max-w-[65ch]"
                >
                  {selectedWord.exampleSentence}
                </p>
              </div>

              <div className="pt-3.5">
                <h4 className="type-label text-ink-tertiary">用法</h4>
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
