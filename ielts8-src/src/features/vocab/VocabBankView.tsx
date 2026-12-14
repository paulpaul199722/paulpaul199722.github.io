import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  RotateCcw,
  Search,
  Star,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useAppStore } from '../../context/AppStore';
import {
  TOPIC_LIST,
  TOPIC_META,
  VOCAB_LIST,
  isHarvestedVocabEntry,
} from '../../data/vocab';
import { useSpeech, type SpeechAudioKey } from '../../hooks/useSpeech';
import {
  AnimatePresence,
  AnimatedNumber,
  AudioWaveform,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  MotionPop,
  SPRING_DELIGHT,
  SPRING_PILL,
  SparkleBurst,
  TRANSITION_REDUCED,
  animate,
  m,
  useReducedMotion,
} from '../../lib/motion';
import { playSparkle, playSwitch, playTap } from '../../lib/soundFx';
import {
  BOX_INTERVAL_DAYS,
  MATURE_BOX_LEVEL,
  formatLocalDate,
  isMatureWord,
} from '../../lib/srs';
import {
  getLoadedClickLexicon,
  preloadClickLexicon,
  resolveWordLookup,
  type ClickLexiconData,
} from '../../lib/wordLookup';
import type {
  HarvestedWord,
  TopicId,
  VocabEntry,
  WordProgress,
} from '../../types/ielts';
import {
  Badge,
  Button,
  Card,
  Modal,
  POS_LABELS,
  type BadgeTone,
} from '../../components/ui';
import { InteractiveText } from '../../components/vocab';

type TopicScopeFilter = 'all' | 'thematic' | TopicId;
type MasteryFilter =
  | 'all'
  | 'unseen'
  | 'learning'
  | 'mature'
  | 'starred'
  | 'harvested'
  | 'pending';

const BATCH_SIZE = 30;
const MS_PER_DAY = 86_400_000;

const formatVocabHitCount = (count: number): string =>
  `${count} / ${VOCAB_LIST.length}`;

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
  { id: 'harvested', label: '自收生詞' },
  { id: 'pending', label: '待生成' },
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

interface StarBounceIconProps {
  starred: boolean;
  pulseSeq: number;
  reducedMotion: boolean | null;
}

/**
 * Tactile star icon that bounces 1 -> 1.24 -> 1 with SPRING_DELIGHT only on user star action.
 * Uses a two-stage interruptible sequence to stay compliant with Motion's two-keyframe spring rule.
 */
function StarBounceIcon({ starred, pulseSeq, reducedMotion }: StarBounceIconProps) {
  const iconRef = useRef<HTMLSpanElement | null>(null);
  const hadPulseRef = useRef(false);

  useEffect(() => {
    const el = iconRef.current;
    if (!el || IS_TEST_ENV) return;

    if (!starred) {
      if (!hadPulseRef.current) return;
      hadPulseRef.current = false;
      const settle = animate(el, { scale: 1 }, { duration: 0.1, ease: EASE_OUT_EXPO });
      return () => {
        settle.stop();
      };
    }

    if (pulseSeq === 0 || reducedMotion) return;

    hadPulseRef.current = true;
    let cancelled = false;
    let springBack: ReturnType<typeof animate> | null = null;
    const popUp = animate(el, { scale: 1.24 }, { duration: 0.085, ease: EASE_OUT_EXPO });
    void popUp.then(() => {
      if (cancelled || !iconRef.current) return;
      springBack = animate(iconRef.current, { scale: 1 }, SPRING_DELIGHT);
    });

    return () => {
      cancelled = true;
      popUp.stop();
      springBack?.stop();
    };
  }, [pulseSeq, starred, reducedMotion]);

  return (
    <span
      ref={iconRef}
      data-star-pulse={pulseSeq > 0 && starred ? String(pulseSeq) : undefined}
      className="inline-flex items-center justify-center"
    >
      <Star
        aria-hidden="true"
        fill={starred ? 'currentColor' : 'none'}
        className="size-4"
      />
    </span>
  );
}

export function VocabBankView() {
  const { state, toggleStarred, recordWordReview, dismissHarvestedWord } =
    useAppStore();
  const reducedMotion = useReducedMotion();
  const { speak, stop, isSpeaking, activeAudioKey } = useSpeech({
    accent: state.settings.accent,
    rate: state.settings.speechRate,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState<TopicScopeFilter>('all');
  const [masteryFilter, setMasteryFilter] = useState<MasteryFilter>('all');
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [selectedWord, setSelectedWord] = useState<VocabEntry | null>(null);
  const [clickLexicon, setClickLexicon] = useState<ClickLexiconData | null>(() =>
    getLoadedClickLexicon(),
  );
  const lastWordRef = useRef<VocabEntry | null>(null);
  if (selectedWord) {
    lastWordRef.current = selectedWord;
  }
  const displayWord = selectedWord ?? (IS_TEST_ENV ? null : lastWordRef.current);

  const [starPulse, setStarPulse] = useState<{
    wordId: string;
    seq: number;
    source: 'list' | 'modal';
  } | null>(null);
  const [box5Burst, setBox5Burst] = useState<{
    wordId: string;
    seq: number;
  } | null>(null);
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

  const handleToggleStar = (wordId: string, source: 'list' | 'modal') => {
    const willBeStarred = !starredSet.has(wordId);
    toggleStarred(wordId);
    if (willBeStarred) {
      playSparkle();
      setStarPulse((prev) => ({ wordId, seq: (prev?.seq ?? 0) + 1, source }));
    } else {
      playTap();
      setStarPulse((prev) => (prev?.wordId === wordId ? null : prev));
    }
  };

  const handleTopicFilterChange = (next: TopicScopeFilter) => {
    if (next !== topicFilter || masteryFilter === 'pending') {
      playTap();
    }
    if (masteryFilter === 'pending') {
      setMasteryFilter('all');
    }
    setTopicFilter(next);
    setVisibleCount(BATCH_SIZE);
  };

  const handleMasteryFilterChange = (next: MasteryFilter) => {
    if (next !== masteryFilter) {
      playSwitch();
    }
    setMasteryFilter(next);
    setVisibleCount(BATCH_SIZE);
  };

  const handleDismissPendingWord = (lemma: string) => {
    playTap();
    dismissHarvestedWord(lemma);
  };

  const handleMarkBox5 = (
    wordId: string,
    prevProgress: WordProgress | undefined,
  ) => {
    recordWordReview(wordId, buildManualMasteredProgress(prevProgress));
    playSparkle();
    setBox5Burst((prev) => ({ wordId, seq: (prev?.seq ?? 0) + 1 }));
  };

  const handleResetBox0 = (
    wordId: string,
    prevProgress: WordProgress | undefined,
  ) => {
    recordWordReview(wordId, buildManualResetBox0Progress(prevProgress));
    playTap();
    setBox5Burst((prev) => (prev?.wordId === wordId ? null : prev));
  };

  const matureCount = useMemo(
    () =>
      VOCAB_LIST.reduce(
        (acc, entry) => acc + (isMatureWord(state.progress[entry.id]) ? 1 : 0),
        0,
      ),
    [state.progress],
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isPendingView = masteryFilter === 'pending';

  const pendingHarvestedItems = useMemo(() => {
    const map = state.harvestedWords ?? {};
    return Object.values(map)
      .filter((item): item is HarvestedWord =>
        Boolean(item && item.status === 'pending'),
      )
      .sort((a, b) => {
        const aTs = Date.parse(a.updatedAt);
        const bTs = Date.parse(b.updatedAt);
        if (Number.isFinite(aTs) && Number.isFinite(bTs) && bTs !== aTs) {
          return bTs - aTs;
        }
        const cmp = (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '');
        if (cmp !== 0) return cmp;
        return a.lemma.localeCompare(b.lemma);
      });
  }, [state.harvestedWords]);

  useEffect(() => {
    if (!isPendingView || pendingHarvestedItems.length === 0) return;
    const loaded = getLoadedClickLexicon();
    if (loaded) {
      setClickLexicon(loaded);
      return;
    }
    let cancelled = false;
    void preloadClickLexicon()
      .then((data) => {
        if (!cancelled) {
          setClickLexicon(data);
        }
      })
      .catch(() => {
        // Offline lexicon unavailable -> degrade gracefully without meaning summary
      });
    return () => {
      cancelled = true;
    };
  }, [isPendingView, pendingHarvestedItems.length]);

  const filteredPendingItems = useMemo(() => {
    if (!normalizedQuery) return pendingHarvestedItems;
    const looseQuery = normalizeSearchToken(normalizedQuery);
    const matchField = (field: string | undefined): boolean => {
      if (!field) return false;
      const lower = field.toLowerCase();
      if (lower.includes(normalizedQuery)) return true;
      return (
        looseQuery.length > 0 &&
        normalizeSearchToken(lower).includes(looseQuery)
      );
    };
    return pendingHarvestedItems.filter(
      (item) =>
        matchField(item.lemma) ||
        matchField(item.surfaceWord) ||
        matchField(item.sourceSentence),
    );
  }, [normalizedQuery, pendingHarvestedItems]);

  const formatPendingHitCount = useCallback(
    (count: number): string => `${count} / ${pendingHarvestedItems.length}`,
    [pendingHarvestedItems.length],
  );

  const filteredEntries = useMemo(() => {
    if (masteryFilter === 'pending') return [];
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
      if (masteryFilter === 'harvested' && !isHarvestedVocabEntry(entry)) {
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
    playTap();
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

  const displayWordProgress = displayWord
    ? state.progress[displayWord.id]
    : undefined;
  const displayWordStarred = displayWord
    ? starredSet.has(displayWord.id)
    : false;
  const displayWordMature = isMatureWord(displayWordProgress);
  const canResetDisplayWord = Boolean(
    displayWordProgress && displayWordProgress.box > 0,
  );
  const displayWordFamilyEntries = displayWord
    ? WORD_FAMILY_LABELS.flatMap(({ key, label }) => {
        const value = displayWord.wordFamily[key];
        return value ? [{ key, label, value }] : [];
      })
    : [];
  const wordFamilyGridClassName =
    displayWordFamilyEntries.length === 1
      ? 'grid-cols-1'
      : displayWordFamilyEntries.length === 2
        ? 'grid-cols-2'
        : displayWordFamilyEntries.length === 3
          ? 'grid-cols-2 sm:grid-cols-3'
          : 'grid-cols-2 sm:grid-cols-4';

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
      'relative min-h-11 pointer-fine:min-h-9 shrink-0 rounded-full border border-transparent bg-transparent px-3 sm:px-3.5 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer ui-pressable transition-colors duration-150 motion-reduce:transition-none',
      active ? 'text-pine-ink' : 'text-ink-secondary ui-tab-inactive',
    ].join(' ');

  const masteryPillTransition = reducedMotion ? TRANSITION_REDUCED : SPRING_PILL;

  const clearSearchControl = searchQuery ? (
    <MotionPop
      key="vocab-search-clear"
      y={0}
      initialScale={0.92}
      className="absolute inset-y-0 right-1 flex items-center"
    >
      <Button
        variant="ghost"
        size="icon"
        aria-label="清除搜尋內容"
        onClick={() => {
          playTap();
          setSearchQuery('');
          setVisibleCount(BATCH_SIZE);
        }}
        className="rounded-full"
      >
        <X className="size-4" aria-hidden="true" />
      </Button>
    </MotionPop>
  ) : null;

  const resetFiltersControl = hasActiveFilter ? (
    <MotionPop key="vocab-reset-filters" y={0} initialScale={0.94}>
      <Button
        variant="ghost"
        size="sm"
        onClick={resetFilters}
        className="rounded-full"
      >
        重設
      </Button>
    </MotionPop>
  ) : null;

  const modalMasteryAction = displayWord ? (
    !displayWordMature ? (
      <MotionPop key={`mark-box5-${displayWord.id}`} y={0} initialScale={0.95}>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<CheckCircle2 className="size-4" />}
          onClick={() => handleMarkBox5(displayWord.id, displayWordProgress)}
        >
          標記 Box 5
        </Button>
      </MotionPop>
    ) : (
      <MotionPop
        key={`box5-badge-${displayWord.id}`}
        delight
        y={4}
        initialScale={0.92}
        data-box5-delight="true"
        className="relative inline-flex"
      >
        <SparkleBurst
          burstKey={
            displayWordMature && box5Burst?.wordId === displayWord.id
              ? box5Burst.seq
              : 0
          }
          tone="pine"
          size={44}
        />
        <Badge tone="ok" size="md">
          <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
          <span>已達 Box 5 熟字</span>
        </Badge>
      </MotionPop>
    )
  ) : null;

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
      <div
        data-vocab-sticky-search="true"
        className="sticky top-[calc(3.5rem+env(safe-area-inset-top,0px))] sm:top-[calc(4rem+env(safe-area-inset-top,0px))] z-20 -mx-1 bg-paper-canvas/94 backdrop-blur-sm px-1 py-2"
      >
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
              placeholder={
                isPendingView ? '搜尋待生成單字、原文或原句…' : '搜尋單字或釋義…'
              }
              className={[
                'w-full min-h-12 rounded-[var(--radius-inner)] bg-paper-surface border border-hairline-default',
                'shadow-[var(--shadow-card)] dark:shadow-none pl-10 py-2.5 text-base text-ink-primary',
                searchQuery ? 'pr-12' : 'pr-4',
              ].join(' ')}
            />
            {IS_TEST_ENV ? (
              clearSearchControl
            ) : (
              <AnimatePresence initial={false}>{clearSearchControl}</AnimatePresence>
            )}
          </div>

          <span
            aria-live="polite"
            className="inline-flex min-h-12 shrink-0 items-center rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-3 font-ipa text-xs text-ink-tertiary tabular-nums-data whitespace-nowrap"
          >
            <AnimatedNumber
              key={
                isPendingView
                  ? `pending-${pendingHarvestedItems.length}`
                  : `catalog-${VOCAB_LIST.length}`
              }
              value={isPendingView ? filteredPendingItems.length : filteredEntries.length}
              format={isPendingView ? formatPendingHitCount : formatVocabHitCount}
            />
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
                  onClick={() => handleTopicFilterChange(opt.id)}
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
          <m.div
            layoutScroll
            role="group"
            aria-label="按掌握程度篩選"
            className="inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full bg-paper-recessed border border-hairline-subtle p-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {MASTERY_OPTIONS.map((opt) => {
              const active = masteryFilter === opt.id;
              const pillLabel =
                opt.id === 'pending' && pendingHarvestedItems.length > 0
                  ? `${opt.label} ${pendingHarvestedItems.length}`
                  : opt.label;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleMasteryFilterChange(opt.id)}
                  className={masteryChipClassName(active)}
                >
                  {active && (
                    <m.span
                      layoutId={IS_TEST_ENV ? undefined : 'vocab-mastery-pill'}
                      aria-hidden="true"
                      data-mastery-pill="active"
                      className="pointer-events-none absolute inset-0 rounded-full bg-paper-surface border border-pine-tint-border shadow-[var(--shadow-card)] dark:bg-paper-hover dark:border-hairline-default dark:shadow-none"
                      transition={masteryPillTransition}
                    />
                  )}
                  <span className="relative z-10 tabular-nums-data">{pillLabel}</span>
                </button>
              );
            })}
          </m.div>

          {IS_TEST_ENV ? (
            resetFiltersControl
          ) : (
            <AnimatePresence initial={false}>{resetFiltersControl}</AnimatePresence>
          )}
        </div>
      </section>

      {/* Pending Harvest Queue View or Bilingual Dictionary Cards Grid */}
      {isPendingView ? (
        pendingHarvestedItems.length === 0 ? (
          <MotionPop key="vocab-pending-empty" y={6} initialScale={0.96}>
            <Card
              as="section"
              elevation="flat"
              padding="lg"
              aria-label="待生成生字佇列"
              className="py-10 text-center space-y-3"
            >
              <div
                aria-hidden="true"
                className="mx-auto flex size-11 items-center justify-center rounded-full bg-pine-tint text-pine-ink"
              >
                <Clock className="size-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="type-section">尚無待生成生字</h2>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  喺全站任何例句、題目或考官評語點擊英文單字，再按「＋加入溫書」即可加入排隊，系統會於明日 04:00 自動生成完整學習卡＋真人語音。
                </p>
              </div>
              <div className="pt-1">
                <Button variant="secondary" size="md" onClick={resetFilters}>
                  返回全部詞庫
                </Button>
              </div>
            </Card>
          </MotionPop>
        ) : filteredPendingItems.length === 0 ? (
          <MotionPop key="vocab-pending-no-match" y={6} initialScale={0.96}>
            <Card
              as="section"
              elevation="flat"
              padding="lg"
              aria-label="待生成生字佇列"
              className="py-10 text-center space-y-3"
            >
              <div
                aria-hidden="true"
                className="mx-auto flex size-11 items-center justify-center rounded-full bg-paper-recessed text-ink-tertiary"
              >
                <Search className="size-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="type-section">無符合待生成生字</h2>
                <p className="text-sm text-ink-secondary">
                  試試調整搜尋關鍵字，或清除搜尋檢視全部排隊生字。
                </p>
              </div>
              <div className="pt-1">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    playTap();
                    setSearchQuery('');
                  }}
                >
                  清除搜尋
                </Button>
              </div>
            </Card>
          </MotionPop>
        ) : (
          <section aria-label="待生成生字佇列" className="space-y-4">
            <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-3.5">
              {filteredPendingItems.map((item) => {
                const trimmedSurface = item.surfaceWord.trim();
                const showSurfaceSubLabel =
                  trimmedSurface.length > 0 && trimmedSurface !== item.lemma;
                const lookupSummary = clickLexicon
                  ? resolveWordLookup(item.lemma, VOCAB_LIST, clickLexicon)
                  : null;
                const meaningSummary = lookupSummary?.zhMeaning?.trim() || '';
                const summaryIpa = lookupSummary?.ipa?.trim() || '';
                const summaryPos = lookupSummary?.pos?.trim() || '';

                return (
                  <li
                    key={item.lemma}
                    data-pending-harvest-card={item.lemma}
                    className="flex flex-col justify-between gap-3 rounded-[var(--radius-card)] bg-paper-surface border border-hairline-default shadow-[var(--shadow-card)] dark:shadow-none p-4 sm:p-5"
                  >
                    <div className="space-y-2.5 min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                        <span
                          lang="en"
                          translate="no"
                          className="type-ledger-word text-ink-primary break-words [overflow-wrap:anywhere]"
                        >
                          {item.lemma}
                        </span>
                        {showSurfaceSubLabel && (
                          <Badge tone="neutral" size="sm" lang="en">
                            原文 {trimmedSurface}
                          </Badge>
                        )}
                        {summaryIpa && (
                          <span className="font-ipa text-xs text-ink-tertiary break-all">
                            {summaryIpa}
                          </span>
                        )}
                      </div>

                      <div>
                        <Badge tone="pine" size="sm">
                          <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                          <span>明日 04:00 自動生成卡＋真人語音</span>
                        </Badge>
                      </div>

                      {meaningSummary && (
                        <p className="text-sm sm:text-base text-ink-primary leading-relaxed break-words">
                          {summaryPos && (
                            <span
                              lang="en"
                              className="mr-1.5 font-ipa text-xs text-ink-tertiary"
                            >
                              {summaryPos}
                            </span>
                          )}
                          <span>{meaningSummary}</span>
                        </p>
                      )}

                      {item.sourceSentence.trim() && (
                        <div className="rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-3.5 py-2.5 space-y-1">
                          <p className="text-xs font-medium text-ink-tertiary">
                            原遇見句
                          </p>
                          <p
                            lang="en"
                            className="text-sm leading-relaxed text-ink-primary break-words"
                          >
                            <InteractiveText
                              text={item.sourceSentence}
                              sourceSentence={item.sourceSentence}
                              sourceWordId={item.sourceWordId}
                            />
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-end border-t border-hairline-subtle pt-3">
                      <Button
                        variant="secondary"
                        size="md"
                        leftIcon={<Trash2 className="size-4" />}
                        onClick={() => handleDismissPendingWord(item.lemma)}
                        className="min-h-11"
                      >
                        取消收錄
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )
      ) : filteredEntries.length === 0 ? (
        <MotionPop key="vocab-empty-state" y={6} initialScale={0.96}>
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
        </MotionPop>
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
                  className="group relative flex flex-col rounded-[var(--radius-card)] bg-paper-surface border border-hairline-default shadow-[var(--shadow-card)] dark:shadow-none ui-card-interactive ui-vellum-sheen"
                >
                  {/* Top Header: Mobile (<sm) fixed 2-tier (Row 1: Headword + Box/Star, Row 2: IPA capsule); Desktop (sm+) inline headword + IPA */}
                  <div
                    data-vocab-card-header="true"
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-1.5 px-4 pt-3.5 sm:flex sm:items-start sm:justify-between sm:gap-2 sm:px-5 sm:pt-4"
                  >
                    <div className="contents sm:flex sm:min-w-0 sm:flex-1 sm:flex-wrap sm:items-center sm:gap-x-2 sm:gap-y-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedWord(entry)}
                        className="col-start-1 row-start-1 self-center sm:self-auto justify-self-start min-w-0 max-w-full text-left cursor-pointer rounded-[6px] after:absolute after:inset-0 after:rounded-[var(--radius-card)] after:content-['']"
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
                          'col-span-2 row-start-2 justify-self-start relative z-10 inline-flex max-w-full min-h-11 pointer-fine:min-h-8 items-center gap-1.5 rounded-full border px-2.5 py-1',
                          'font-ipa text-xs cursor-pointer ui-pressable motion-reduce:transition-none',
                          isRowWordPlaying
                            ? 'bg-pine-tint border-pine-tint-border text-pine-ink'
                            : 'bg-paper-recessed border-hairline-subtle text-ink-tertiary ui-hover-control',
                        ].join(' ')}
                      >
                        {isRowWordPlaying && (
                          <span
                            aria-hidden="true"
                            data-audio-ripple="true"
                            className="pointer-events-none absolute inset-0 rounded-full border border-pine-solid/55 ui-audio-ripple motion-reduce:animate-none"
                          />
                        )}
                        {isRowWordPlaying ? (
                          <AudioWaveform
                            active
                            bars={3}
                            className="h-3.5 w-3.5 shrink-0"
                          />
                        ) : (
                          <Volume2 className="size-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span className="truncate">{entry.ipa}</span>
                      </button>
                    </div>

                    <div className="col-start-2 row-start-1 relative z-10 flex shrink-0 items-center gap-1 -mt-1 -mr-1.5">
                      <Badge tone={progressMeta.tone} size="sm">
                        {progressMeta.label}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        multiline
                        aria-label={
                          isStarred ? `取消收藏 ${entry.word}` : `收藏 ${entry.word}`
                        }
                        aria-pressed={isStarred}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleStar(entry.id, 'list');
                        }}
                        className={[
                          'min-h-11 min-w-11 rounded-full',
                          isStarred ? 'text-status-warn-text' : 'text-ink-tertiary',
                        ].join(' ')}
                      >
                        <SparkleBurst
                          burstKey={
                            isStarred &&
                            starPulse?.wordId === entry.id &&
                            starPulse.source === 'list'
                              ? starPulse.seq
                              : 0
                          }
                          tone="gold"
                          size={36}
                        />
                        <StarBounceIcon
                          starred={isStarred}
                          pulseSeq={
                            starPulse?.wordId === entry.id &&
                            starPulse.source === 'list'
                              ? starPulse.seq
                              : 0
                          }
                          reducedMotion={reducedMotion}
                        />
                      </Button>
                    </div>
                  </div>

                  {/* Card Reading Body: POS · Band · Topic, Cantonese/HK Meaning & Upgrade Cue */}
                  <div className="flex flex-1 flex-col justify-between gap-2.5 px-4 pb-4 pt-2 sm:px-5 sm:pb-4.5">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p className="text-xs font-medium text-ink-tertiary tabular-nums-data">
                          {POS_LABELS[entry.pos]} · Band {entry.band} · {topicMeta.label}
                        </p>
                        {isHarvestedVocabEntry(entry) && (
                          <Badge tone="pine" size="sm">
                            自收詞
                          </Badge>
                        )}
                      </div>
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
          setBox5Burst(null);
        }}
        title={
          displayWord
            ? `${TOPIC_META[displayWord.topic].label} · Band ${displayWord.band}`
            : '詞彙'
        }
        size="lg"
        footer={
          displayWord ? (
            <div
              className={[
                'flex w-full min-w-0 flex-wrap items-center justify-between gap-2',
                !selectedWord ? 'pointer-events-none' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <div className="flex min-w-0 items-center gap-2">
                {canResetDisplayWord ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<RotateCcw className="size-4" />}
                    onClick={() =>
                      handleResetBox0(displayWord.id, displayWordProgress)
                    }
                  >
                    重設 Box 0
                  </Button>
                ) : (
                  <span className="type-caption">
                    熟練狀態：{getProgressBadge(displayWordProgress).label}
                  </span>
                )}
              </div>

              <div className="flex min-w-0 items-center gap-2">
                {IS_TEST_ENV ? (
                  modalMasteryAction
                ) : (
                  <AnimatePresence mode="popLayout" initial={false}>
                    {modalMasteryAction}
                  </AnimatePresence>
                )}
              </div>
            </div>
          ) : undefined
        }
      >
        {displayWord && (
          <div
            className={['min-w-0', !selectedWord ? 'pointer-events-none' : '']
              .filter(Boolean)
              .join(' ')}
          >
            {/* Editorial Headword Hero + Dual Speed Audio + Star */}
            <div
              data-vocab-detail-hero="true"
              className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-2">
                <h3
                  lang="en"
                  translate="no"
                  className="type-display-word text-ink-primary max-w-full break-words [overflow-wrap:anywhere]"
                >
                  {displayWord.word}
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-ipa text-sm text-ink-tertiary break-all">
                    {displayWord.ipa}
                  </span>
                  <Badge tone={getProgressBadge(displayWordProgress).tone} size="sm">
                    {getProgressBadge(displayWordProgress).label}
                  </Badge>
                  <Badge tone="neutral" size="sm">
                    {POS_LABELS[displayWord.pos]}
                  </Badge>
                  {isHarvestedVocabEntry(displayWord) && (
                    <Badge tone="pine" size="sm">
                      自收詞
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                <span className="relative inline-flex">
                  {isSelectedWordNormalPlaying && (
                    <span
                      aria-hidden="true"
                      data-audio-ripple="true"
                      className="pointer-events-none absolute inset-0 rounded-[var(--radius-control)] border border-pine-solid/55 ui-audio-ripple motion-reduce:animate-none"
                    />
                  )}
                  <Button
                    variant={isSelectedWordNormalPlaying ? 'pine' : 'secondary'}
                    size="sm"
                    leftIcon={
                      isSelectedWordNormalPlaying ? (
                        <AudioWaveform
                          active
                          bars={3}
                          className="h-4 w-4 shrink-0"
                        />
                      ) : (
                        <Volume2 className="size-4" />
                      )
                    }
                    data-playing={isSelectedWordNormalPlaying ? 'true' : undefined}
                    onClick={() =>
                      handlePlayAudio(displayWord.word, {
                        wordId: displayWord.id,
                        kind: 'word',
                      })
                    }
                  >
                    發音
                  </Button>
                </span>
                <span className="relative inline-flex">
                  {isSelectedWordSlowPlaying && (
                    <span
                      aria-hidden="true"
                      data-audio-ripple="true"
                      className="pointer-events-none absolute inset-0 rounded-[var(--radius-control)] border border-pine-solid/55 ui-audio-ripple motion-reduce:animate-none"
                    />
                  )}
                  <Button
                    variant={isSelectedWordSlowPlaying ? 'pine' : 'secondary'}
                    size="sm"
                    leftIcon={
                      isSelectedWordSlowPlaying ? (
                        <AudioWaveform
                          active
                          bars={3}
                          className="h-3.5 w-3.5 shrink-0"
                        />
                      ) : undefined
                    }
                    aria-label="0.85x 慢速發音"
                    data-playing={isSelectedWordSlowPlaying ? 'true' : undefined}
                    onClick={() =>
                      handlePlayAudio(
                        displayWord.word,
                        {
                          wordId: displayWord.id,
                          kind: 'word',
                        },
                        0.85,
                      )
                    }
                    className="font-ipa text-xs tabular-nums-data"
                  >
                    0.85x
                  </Button>
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  multiline
                  aria-label={
                    displayWordStarred
                      ? `取消收藏 ${displayWord.word}`
                      : `收藏 ${displayWord.word}`
                  }
                  aria-pressed={displayWordStarred}
                  onClick={() => handleToggleStar(displayWord.id, 'modal')}
                  className={[
                    'rounded-full border',
                    displayWordStarred
                      ? 'bg-status-warn-bg border-status-warn-border text-status-warn-text'
                      : 'border-hairline-default text-ink-tertiary',
                  ].join(' ')}
                >
                  <SparkleBurst
                    burstKey={
                      displayWordStarred &&
                      starPulse?.wordId === displayWord.id &&
                      starPulse.source === 'modal'
                        ? starPulse.seq
                        : 0
                    }
                    tone="gold"
                    size={36}
                  />
                  <StarBounceIcon
                    starred={displayWordStarred}
                    pulseSeq={
                      starPulse?.wordId === displayWord.id &&
                      starPulse.source === 'modal'
                        ? starPulse.seq
                        : 0
                    }
                    reducedMotion={reducedMotion}
                  />
                </Button>
              </div>
            </div>

            {/* Oxford Dictionary Structured Entries (Hairline-Divided, Zero Card-in-Card Shadows) */}
            <div className="divide-y divide-hairline-subtle border-t border-hairline-subtle">
              <div className="py-3.5">
                <h4 className="type-label text-ink-tertiary">釋義</h4>
                <p className="mt-1.5 type-body font-medium text-ink-primary">
                  {displayWord.zhMeaning}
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
                  <InteractiveText
                    text={displayWord.upgradeFrom}
                    sourceWordId={displayWord.id}
                  />
                </p>
              </div>

              {displayWordFamilyEntries.length > 0 && (
                <div className="py-3.5">
                  <h4 className="type-label text-ink-tertiary">詞族</h4>
                  <dl
                    data-word-family-grid="true"
                    className={`mt-2 grid gap-2 ${wordFamilyGridClassName}`}
                  >
                    {displayWordFamilyEntries.map(({ key, label, value }, index) => (
                      <div
                        key={key}
                        className={[
                          'rounded-[var(--radius-control)] bg-paper-recessed border border-hairline-subtle px-3 py-2',
                          displayWordFamilyEntries.length === 3 && index === 2
                            ? 'col-span-2 sm:col-span-1'
                            : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        <dt lang="en" className="font-ipa text-xs text-ink-tertiary">
                          {label}
                        </dt>
                        <dd
                          lang="en"
                          className="mt-0.5 text-sm font-medium text-ink-primary break-words"
                        >
                          <InteractiveText
                            text={value}
                            sourceWordId={displayWord.id}
                          />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              <div className="py-3.5">
                <h4 className="type-label text-ink-tertiary">搭配</h4>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {displayWord.collocations.map((col) => (
                    <li
                      key={col}
                      lang="en"
                      className="rounded-full bg-paper-recessed border border-hairline-subtle px-3 py-1 text-sm font-medium text-ink-primary"
                    >
                      <InteractiveText
                        text={col}
                        sourceWordId={displayWord.id}
                      />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="py-3.5">
                <h4 className="type-label text-ink-tertiary">同義</h4>
                <ul className="mt-1.5 space-y-1.5 text-base text-ink-secondary">
                  {displayWord.paraphrases.map((para) => (
                    <li key={para} lang="en" className="flex items-baseline gap-2">
                      <span aria-hidden="true" className="text-ink-tertiary">
                        —
                      </span>
                      <InteractiveText
                        text={para}
                        sourceWordId={displayWord.id}
                      />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="type-label text-ink-tertiary">例句</h4>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="relative inline-flex">
                      {isSelectedExampleNormalPlaying && (
                        <span
                          aria-hidden="true"
                          data-audio-ripple="true"
                          className="pointer-events-none absolute inset-0 rounded-[var(--radius-control)] border border-pine-solid/55 ui-audio-ripple motion-reduce:animate-none"
                        />
                      )}
                      <Button
                        variant={isSelectedExampleNormalPlaying ? 'pine' : 'secondary'}
                        size="sm"
                        leftIcon={
                          isSelectedExampleNormalPlaying ? (
                            <AudioWaveform
                              active
                              bars={3}
                              className="h-4 w-4 shrink-0"
                            />
                          ) : (
                            <Volume2 className="size-4" />
                          )
                        }
                        data-playing={isSelectedExampleNormalPlaying ? 'true' : undefined}
                        onClick={() =>
                          handlePlayAudio(displayWord.exampleSentence, {
                            wordId: displayWord.id,
                            kind: 'example',
                          })
                        }
                      >
                        朗讀
                      </Button>
                    </span>
                    <span className="relative inline-flex">
                      {isSelectedExampleSlowPlaying && (
                        <span
                          aria-hidden="true"
                          data-audio-ripple="true"
                          className="pointer-events-none absolute inset-0 rounded-[var(--radius-control)] border border-pine-solid/55 ui-audio-ripple motion-reduce:animate-none"
                        />
                      )}
                      <Button
                        variant={isSelectedExampleSlowPlaying ? 'pine' : 'secondary'}
                        size="sm"
                        leftIcon={
                          isSelectedExampleSlowPlaying ? (
                            <AudioWaveform
                              active
                              bars={3}
                              className="h-3.5 w-3.5 shrink-0"
                            />
                          ) : undefined
                        }
                        aria-label="0.85x 慢速朗讀例句"
                        data-playing={isSelectedExampleSlowPlaying ? 'true' : undefined}
                        onClick={() =>
                          handlePlayAudio(
                            displayWord.exampleSentence,
                            {
                              wordId: displayWord.id,
                              kind: 'example',
                            },
                            0.85,
                          )
                        }
                        className="font-ipa text-xs tabular-nums-data"
                      >
                        0.85x
                      </Button>
                    </span>
                  </div>
                </div>
                <p
                  lang="en"
                  className="mt-2 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-4 py-3 text-base sm:text-[1.0625rem] leading-[1.75] text-ink-primary max-w-[65ch]"
                >
                  <InteractiveText
                    text={displayWord.exampleSentence}
                    sourceWordId={displayWord.id}
                  />
                </p>
              </div>

              {isHarvestedVocabEntry(displayWord) &&
                displayWord.harvestedFromSentence?.trim() && (
                  <div className="py-3.5">
                    <h4 className="type-label text-ink-tertiary">收錄原句</h4>
                    <p
                      lang="en"
                      className="mt-2 rounded-[var(--radius-inner)] bg-pine-tint/45 border border-pine-tint-border px-4 py-3 text-sm sm:text-base leading-relaxed text-ink-primary max-w-[65ch]"
                    >
                      <InteractiveText
                        text={displayWord.harvestedFromSentence}
                        sourceSentence={displayWord.harvestedFromSentence}
                        sourceWordId={displayWord.id}
                      />
                    </p>
                  </div>
                )}

              <div className="pt-3.5">
                <h4 className="type-label text-ink-tertiary">用法</h4>
                <p className="mt-1.5 type-body text-ink-secondary max-w-[65ch]">
                  <InteractiveText
                    text={displayWord.ieltsTip}
                    sourceWordId={displayWord.id}
                  />
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
