import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AppStoreProvider } from '../../../context/AppStore';
import { WordLookupProvider } from '../../../components/vocab';
import { LazyMotion, MotionConfig, domMax } from '../../../lib/motion';
import {
  createDefaultAppState,
  loadLocalState,
  saveLocalState,
} from '../../../lib/storage';
import { setSupabaseClientOverride } from '../../../lib/supabaseSync';
import { formatLocalDate } from '../../../lib/srs';
import { preloadClickLexicon } from '../../../lib/wordLookup';
import { VOCAB_LIST } from '../../../data/vocab';
import { HomeView } from '../HomeView';

const playTapMock = vi.fn();
vi.mock('../../../lib/soundFx', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../lib/soundFx')>();
  return {
    ...actual,
    playTap: (...args: Parameters<typeof actual.playTap>) => {
      playTapMock(...args);
      return actual.playTap(...args);
    },
  };
});

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

function createOfflineSupabaseMock(): SupabaseClient {
  return {
    from() {
      return {
        select() {
          const chain = {
            eq: () => chain,
            order: () => chain,
            then: (resolve: (val: { data: unknown[]; error: null }) => void) =>
              Promise.resolve({ data: [], error: null }).then(resolve),
          };
          return chain;
        },
        upsert: async () => ({ error: null }),
        delete: () => ({
          eq: () => ({
            then: (r: (v: { error: null }) => void) =>
              Promise.resolve({ error: null }).then(r),
          }),
        }),
      };
    },
    channel() {
      const ch = {
        on: () => ch,
        subscribe: () => ch,
      };
      return ch;
    },
    removeChannel: async () => 'ok',
  } as unknown as SupabaseClient;
}

describe('HomeView', () => {
  beforeAll(async () => {
    await preloadClickLexicon();
  });

  beforeEach(() => {
    playTapMock.mockClear();
    vi.stubGlobal('localStorage', createMemoryStorage());
    setSupabaseClientOverride(createOfflineSupabaseMock());
  });

  afterEach(() => {
    cleanup();
    setSupabaseClientOverride(null);
    vi.unstubAllGlobals();
  });

  it('renders centered Day 1 onboarding with a single Oxford Pine primary CTA and triggers both study modes', async () => {
    const onStartStudy = vi.fn();
    const onNavigateTab = vi.fn();

    const { container } = render(
      <AppStoreProvider>
        <HomeView onStartStudy={onStartStudy} onNavigateTab={onNavigateTab} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });

    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain('mx-auto');
    expect(root.className).toContain('max-w-3xl');

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Day 1 · 展開你的 IELTS 8.0 習慣',
      }),
    ).toBeTruthy();
    expect(screen.getByText(/共 4 張新詞/)).toBeTruthy();
    expect(screen.queryByText('連續天數')).toBeNull();
    expect(screen.queryByText('7 日正確率')).toBeNull();

    // Enforce strict single primary Oxford Pine CTA invariant + Day 1 readiness ProgressRing
    expect(container.querySelectorAll('.ui-btn-primary')).toHaveLength(1);
    const day1Ring = container.querySelector('[data-progress-ring="true"]') as HTMLElement;
    expect(day1Ring).not.toBeNull();
    expect(day1Ring.getAttribute('aria-label')).toBe('今日待溫準備 4 張');
    expect(day1Ring.textContent).toContain('待溫');

    fireEvent.click(screen.getByRole('button', { name: '開始今日 10 分鐘' }));
    expect(onStartStudy).toHaveBeenCalledWith('daily10');
    expect(playTapMock).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: '2 分鐘保底' }));
    expect(onStartStudy).toHaveBeenCalledWith('floor2');
    expect(playTapMock).toHaveBeenCalledTimes(2);
  });

  it('displays 4-metric returning strip with heatmap link and gentle backlog protection when more than 12 words are due', async () => {
    const state = createDefaultAppState('default');
    const pastIso = new Date(Date.now() - 86_400_000).toISOString();
    for (let i = 0; i < 14; i += 1) {
      const entry = VOCAB_LIST[i];
      state.progress[entry.id] = {
        box: 1,
        nextReviewAt: pastIso,
        lastReviewedAt: pastIso,
        attempts: 1,
        correctCount: 1,
        wrongCount: 0,
        streak: 1,
        learnedDate: '2026-12-05',
        updatedAt: pastIso,
      };
    }
    saveLocalState(state);

    const onNavigateTab = vi.fn();
    const { container } = render(
      <AppStoreProvider>
        <HomeView onStartStudy={vi.fn()} onNavigateTab={onNavigateTab} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByRole('heading', { level: 1, name: '今日訓練' })).toBeTruthy();
    expect(screen.getByText('連續天數')).toBeTruthy();
    expect(screen.getByText('Box 5 熟字')).toBeTruthy();
    expect(screen.getByText('累積打卡')).toBeTruthy();
    expect(screen.getByText('7 日正確率')).toBeTruthy();

    const backlogNotice = screen.getByRole('status');
    expect(backlogNotice.textContent).toContain('待複習 14 詞');
    expect(backlogNotice.textContent).toContain('暫緩派發新詞');
    expect(container.querySelectorAll('.ui-btn-primary')).toHaveLength(1);

    // Returning preview shows Box badge instead of 新詞
    expect(screen.getAllByText('Box 1').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: '365 日熱力圖' }));
    expect(onNavigateTab).toHaveBeenCalledWith('dashboard');
  });

  it('shows mixed due + new queue composition in returning pending state', async () => {
    const state = createDefaultAppState('default');
    const pastIso = new Date(Date.now() - 86_400_000).toISOString();
    for (let i = 0; i < 2; i += 1) {
      state.progress[VOCAB_LIST[i].id] = {
        box: 2,
        nextReviewAt: pastIso,
        lastReviewedAt: pastIso,
        attempts: 2,
        correctCount: 2,
        wrongCount: 0,
        streak: 2,
        learnedDate: '2026-12-05',
        updatedAt: pastIso,
      };
    }
    saveLocalState(state);

    render(
      <AppStoreProvider>
        <HomeView onStartStudy={vi.fn()} onNavigateTab={vi.fn()} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText('共 6 張 · 2 複習 ＋ 4 新詞')).toBeTruthy();
    expect(screen.getAllByText('Box 2').length).toBe(2);
    expect(screen.getAllByText('新詞').length).toBe(3);
  });

  it('hides floor2 CTA after completing floor2 and shows upgrade primary CTA + today stats', async () => {
    const state = createDefaultAppState('default');
    const now = new Date();
    const todayStr = formatLocalDate(now);
    const tomorrowIso = new Date(now.getTime() + 86_400_000).toISOString();
    const nowIso = now.toISOString();

    for (let i = 0; i < 3; i += 1) {
      state.progress[VOCAB_LIST[i].id] = {
        box: 1,
        nextReviewAt: tomorrowIso,
        lastReviewedAt: nowIso,
        attempts: 1,
        correctCount: 1,
        wrongCount: 0,
        streak: 1,
        learnedDate: todayStr,
        updatedAt: nowIso,
      };
    }
    state.dailyLogs[todayStr] = {
      date: todayStr,
      mode: 'floor2',
      cardsReviewed: 3,
      newWordsLearned: 3,
      correctCount: 3,
      totalAttempts: 3,
      durationSec: 95,
      updatedAt: nowIso,
    };
    saveLocalState(state);

    const onStartStudy = vi.fn();
    const onNavigateTab = vi.fn();
    const { container } = render(
      <AppStoreProvider>
        <HomeView onStartStudy={onStartStudy} onNavigateTab={onNavigateTab} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: '保底已完成',
      }),
    ).toBeTruthy();
    expect(screen.getByText('3 張')).toBeTruthy();
    expect(screen.getByText('1 分 35 秒')).toBeTruthy();
    expect(screen.queryByRole('button', { name: '2 分鐘保底' })).toBeNull();
    expect(container.querySelectorAll('.ui-btn-primary')).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: '升級今日 10 分鐘' }));
    expect(onStartStudy).toHaveBeenCalledWith('daily10');

    fireEvent.click(screen.getByRole('button', { name: '前往儀表板' }));
    expect(onNavigateTab).toHaveBeenCalledWith('dashboard');
  });

  it('marks completed daily10 goal with stats and offers explicit bonus new-word study with allowExtraNew', async () => {
    const state = createDefaultAppState('default');
    const now = new Date();
    const todayStr = formatLocalDate(now);
    const tomorrowIso = new Date(now.getTime() + 86_400_000).toISOString();
    const nowIso = now.toISOString();

    for (let i = 0; i < 4; i += 1) {
      state.progress[VOCAB_LIST[i].id] = {
        box: 1,
        nextReviewAt: tomorrowIso,
        lastReviewedAt: nowIso,
        attempts: 1,
        correctCount: 1,
        wrongCount: 0,
        streak: 1,
        learnedDate: todayStr,
        updatedAt: nowIso,
      };
    }
    state.dailyLogs[todayStr] = {
      date: todayStr,
      mode: 'daily10',
      cardsReviewed: 4,
      newWordsLearned: 4,
      correctCount: 4,
      totalAttempts: 4,
      durationSec: 210,
      updatedAt: nowIso,
    };
    saveLocalState(state);

    const onStartStudy = vi.fn();
    const onNavigateTab = vi.fn();
    const { container } = render(
      <AppStoreProvider>
        <HomeView onStartStudy={onStartStudy} onNavigateTab={onNavigateTab} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByRole('heading', { level: 2, name: '今日已完成' })).toBeTruthy();
    expect(screen.getByText('4 張')).toBeTruthy();
    expect(screen.getByText('3 分 30 秒')).toBeTruthy();
    expect(screen.queryByRole('button', { name: '2 分鐘保底' })).toBeNull();
    expect(container.querySelectorAll('.ui-btn-primary')).toHaveLength(1);

    // Completed state sweeps ProgressRing to 100% with SparkleBurst & magnetic bonus CTA
    const completedRing = container.querySelector('[data-progress-ring="true"]') as HTMLElement;
    expect(completedRing.getAttribute('data-progress')).toBe('100');
    expect(completedRing.getAttribute('aria-label')).toBe('今日訓練已完成 100%');
    expect(container.querySelector('[data-sparkle-burst="true"]')).not.toBeNull();
    const bonusMagnetic = container.querySelector('[data-magnetic-cta="true"]') as HTMLElement;
    expect(bonusMagnetic.querySelector('button')?.className).toContain('ui-btn-sheen');

    // B-03: Secondary bonus actions sit in a 2-column mobile grid with equal secondary weight
    const secondaryGrid = container.querySelector('[data-bonus-secondary-actions="true"]') as HTMLElement;
    expect(secondaryGrid).not.toBeNull();
    expect(secondaryGrid.className).toContain('grid-cols-2');
    expect(secondaryGrid.className).toContain('gap-2.5');
    expect(secondaryGrid.className).toContain('sm:flex');

    const bonusBtn = screen.getByRole('button', { name: '加碼學 4 個新詞' });
    const quickReviewBtn = screen.getByRole('button', { name: '3 詞快速重溫' });
    const dashboardBtn = screen.getByRole('button', { name: '查看儀表板' });
    expect(quickReviewBtn.className).toContain('ui-btn-secondary');
    expect(dashboardBtn.className).toContain('ui-btn-secondary');
    expect(dashboardBtn.className).not.toContain('ui-btn-ghost');
    expect(quickReviewBtn.className).toContain('min-h-12');
    expect(dashboardBtn.className).toContain('min-h-12');

    fireEvent.click(bonusBtn);
    expect(onStartStudy).toHaveBeenCalledWith('daily10', { allowExtraNew: true });
    expect(playTapMock).toHaveBeenCalledTimes(1);

    fireEvent.click(quickReviewBtn);
    expect(onStartStudy).toHaveBeenCalledWith('floor2');

    fireEvent.click(dashboardBtn);
    expect(onNavigateTab).toHaveBeenCalledWith('dashboard');
  });

  it('keeps Sunday count non-breaking and navigates cleanly to Sunday and Vocab tabs', async () => {
    const onNavigateTab = vi.fn();
    render(
      <AppStoreProvider>
        <HomeView onStartStudy={vi.fn()} onNavigateTab={onNavigateTab} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });

    const sundayCount = screen.getByText('0 / 5');
    expect(sundayCount.className).toContain('whitespace-nowrap');

    fireEvent.click(screen.getByRole('button', { name: /週日產出/ }));
    expect(onNavigateTab).toHaveBeenCalledWith('sunday');

    expect(
      screen.getByRole('heading', { level: 2, name: '今日待溫詞預覽' }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '全部詞庫' }));
    expect(onNavigateTab).toHaveBeenCalledWith('vocab');
  });

  it('supports one-tap >=44px audio on preview rows and expands inline with IPA, full zhMeaning, Upgrade From, and classic example sentence', async () => {
    const playedUrls: string[] = [];
    class FakeAudio {
      src = '';
      playbackRate = 1;
      defaultPlaybackRate = 1;
      preservesPitch = true;
      paused = true;
      currentTime = 0;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      onpause: (() => void) | null = null;
      addEventListener() {}
      removeEventListener() {}
      pause() {
        this.paused = true;
      }
      play() {
        this.paused = false;
        playedUrls.push(this.src);
        return Promise.resolve();
      }
    }
    vi.stubGlobal('Audio', FakeAudio);

    render(
      <AppStoreProvider>
        <HomeView onStartStudy={vi.fn()} onNavigateTab={vi.fn()} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });

    const firstWord = VOCAB_LIST[0];
    const rowButton = screen.getByRole('button', {
      name: new RegExp(`^${firstWord.word}`),
    });
    const speakBtn = screen.getByRole('button', {
      name: `朗讀單字 ${firstWord.word}`,
    });

    expect(rowButton.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText(firstWord.ipa)).toBeNull();
    expect(screen.queryByText(firstWord.exampleSentence)).toBeNull();

    // Direct >=44px pronunciation button on collapsed row plays without expanding drawer
    expect(speakBtn.className).toContain('min-h-11');
    expect(speakBtn.className).toContain('min-w-11');
    fireEvent.click(speakBtn);
    expect(playedUrls[playedUrls.length - 1]).toContain(
      `/audio/en-GB/${firstWord.id}-w.mp3`,
    );
    expect(rowButton.getAttribute('aria-expanded')).toBe('false');

    // Expand inline drawer
    fireEvent.click(rowButton);
    expect(rowButton.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText(firstWord.ipa)).toBeTruthy();

    const meaningEl = screen.getByText(firstWord.zhMeaning);
    expect(meaningEl.className).not.toContain('truncate');

    expect(screen.getByText('Upgrade From')).toBeTruthy();
    expect(screen.getByText(firstWord.upgradeFrom)).toBeTruthy();
    expect(screen.getByText(firstWord.exampleSentence)).toBeTruthy();
    expect(screen.getByText(firstWord.collocations[0])).toBeTruthy();
    expect(screen.getByText(firstWord.collocations[1])).toBeTruthy();

    // Example sentence audio playback works too
    const speakExampleBtn = screen.getByRole('button', {
      name: `朗讀例句 ${firstWord.word}`,
    });
    expect(speakExampleBtn.className).toContain('min-h-11');
    fireEvent.click(speakExampleBtn);
    expect(playedUrls[playedUrls.length - 1]).toContain(
      `/audio/en-GB/${firstWord.id}-ex.mp3`,
    );

    // Collapse inline drawer cleanly
    fireEvent.click(rowButton);
    expect(rowButton.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText(firstWord.ipa)).toBeNull();
    expect(screen.queryByText(firstWord.exampleSentence)).toBeNull();
  });

  it('choreographs 3 non-uniform entrance layers, mounts completed seal, and gates chevron hover nudge to fine hover pointers', async () => {
    const state = createDefaultAppState('default');
    const now = new Date();
    const todayStr = formatLocalDate(now);
    const pastIso = new Date(now.getTime() - 86_400_000).toISOString();
    const nowIso = now.toISOString();

    for (let i = 0; i < 3; i += 1) {
      state.progress[VOCAB_LIST[i].id] = {
        box: 1,
        nextReviewAt: pastIso,
        lastReviewedAt: pastIso,
        attempts: 1,
        correctCount: 1,
        wrongCount: 0,
        streak: 1,
        learnedDate: '2026-12-05',
        updatedAt: pastIso,
      };
    }
    state.dailyLogs[todayStr] = {
      date: todayStr,
      mode: 'floor2',
      cardsReviewed: 3,
      newWordsLearned: 0,
      correctCount: 3,
      totalAttempts: 3,
      durationSec: 120,
      updatedAt: nowIso,
    };
    saveLocalState(state);

    const { container } = render(
      <AppStoreProvider>
        <HomeView onStartStudy={vi.fn()} onNavigateTab={vi.fn()} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });

    // 3 choreography roles: Decoration (header), Lead (hero card), Support (activity strip + sunday strip + preview frame)
    expect(container.querySelector('header[data-motion-role="decoration"]')).not.toBeNull();
    expect(container.querySelector('[data-motion-role="lead"]')).not.toBeNull();
    expect(container.querySelectorAll('[data-motion-role="support"]')).toHaveLength(3);

    // Completed check-in seal rendered inside 100% ProgressRing with SparkleBurst & MotionPop marker
    expect(container.querySelector('[data-motion-seal="completed"]')).not.toBeNull();
    const completedRing = container.querySelector('[data-progress-ring="true"]') as HTMLElement;
    expect(completedRing).not.toBeNull();
    expect(completedRing.getAttribute('data-progress')).toBe('100');
    expect(completedRing.getAttribute('data-tone')).toBe('ok');
    const sparkleBurst = container.querySelector('[data-sparkle-burst="true"]') as HTMLElement;
    expect(sparkleBurst).not.toBeNull();
    expect(sparkleBurst.className).toContain('pointer-events-none');
    expect(sparkleBurst.querySelectorAll('[data-sparkle-ray]')).toHaveLength(6);

    // Hero card & Sunday shortcut carry warm vellum paper sheen
    const heroCard = container.querySelector('section[aria-label="今日訓練入口"]') as HTMLElement;
    expect(heroCard.className).toContain('ui-vellum-sheen');

    // Preview rows use crisp non-blocking micro-wave delays (0/30/55/75/90ms) without per-row data-motion-role
    const previewListItems = container.querySelectorAll('section[aria-labelledby="preview-heading"] ul > li');
    expect(previewListItems.length).toBeGreaterThan(0);
    const expectedDelays = ['0', '30', '55', '75', '90'];
    previewListItems.forEach((li, index) => {
      expect(li.hasAttribute('data-motion-role')).toBe(false);
      expect(li.getAttribute('data-preview-row-delay-ms')).toBe(expectedDelays[index]);
    });

    // Capability-gated 2px chevron hover nudge + tactile press feedback on Sunday card & 365-day heatmap CTA
    const heatmapBtn = screen.getByRole('button', { name: '365 日熱力圖' });
    const sundayBtn = screen.getByRole('button', { name: /週日產出/ });
    const vocabBtn = screen.getByRole('button', { name: '全部詞庫' });
    expect(sundayBtn.className).toContain('ui-vellum-sheen');

    for (const btn of [heatmapBtn, sundayBtn, vocabBtn]) {
      expect(btn.className).toContain('group');
      expect(btn.className).toContain('ui-pressable');
      expect(btn.className).not.toMatch(/\bhover:/);
      const chevron = btn.querySelector('svg');
      expect(chevron).not.toBeNull();
      const chevronClass = chevron!.getAttribute('class') ?? '';
      expect(chevronClass).toContain('pointer-fine:group-hover:translate-x-0.5');
      expect(chevronClass).toContain('motion-reduce:transition-none');
    }
  });

  it('supports interruptible accordion switching, spring chevron rotation, and single-source-of-truth audio ripples', async () => {
    const audioInstances: FakeAudio[] = [];
    class FakeAudio {
      src = '';
      playbackRate = 1;
      defaultPlaybackRate = 1;
      preservesPitch = true;
      paused = true;
      currentTime = 0;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      onpause: (() => void) | null = null;
      addEventListener() {}
      removeEventListener() {}
      pause() {
        this.paused = true;
      }
      play() {
        this.paused = false;
        audioInstances.push(this);
        return Promise.resolve();
      }
    }
    vi.stubGlobal('Audio', FakeAudio);

    const { container } = render(
      <AppStoreProvider>
        <HomeView onStartStudy={vi.fn()} onNavigateTab={vi.fn()} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });

    const word1 = VOCAB_LIST[0];
    const word2 = VOCAB_LIST[1];

    const row1Btn = screen.getByRole('button', { name: new RegExp(`^${word1.word}`) });
    const row2Btn = screen.getByRole('button', { name: new RegExp(`^${word2.word}`) });
    const speak1Btn = screen.getByRole('button', { name: `朗讀單字 ${word1.word}` });
    const speak2Btn = screen.getByRole('button', { name: `朗讀單字 ${word2.word}` });

    // Open row 1: drawer uses MotionCollapse (no legacy ui-answer-reveal) and rotates chevron to 180deg
    fireEvent.click(row1Btn);
    const drawer1 = document.getElementById(`home-preview-drawer-${word1.id}`);
    expect(drawer1).not.toBeNull();
    expect(drawer1!.className).not.toContain('ui-answer-reveal');

    const chevrons = container.querySelectorAll<HTMLElement>('[data-chevron-expanded]');
    expect(chevrons[0].getAttribute('data-chevron-expanded')).toBe('true');
    expect(chevrons[0].style.transform).toBe('rotate(180deg)');
    expect(chevrons[1].getAttribute('data-chevron-expanded')).toBe('false');
    expect(chevrons[1].style.transform).toBe('rotate(0deg)');

    // Interrupt by switching directly to row 2: row 1 closes while row 2 opens cleanly
    fireEvent.click(row2Btn);
    expect(row1Btn.getAttribute('aria-expanded')).toBe('false');
    expect(row2Btn.getAttribute('aria-expanded')).toBe('true');
    expect(document.getElementById(`home-preview-drawer-${word1.id}`)).toBeNull();
    expect(document.getElementById(`home-preview-drawer-${word2.id}`)).not.toBeNull();
    expect(chevrons[0].style.transform).toBe('rotate(0deg)');
    expect(chevrons[1].style.transform).toBe('rotate(180deg)');

    // Audio ripple + 3-bar live AudioWaveform bind strictly to activeAudioKey: word 1 -> word 2 -> example 2 -> ended
    expect(speak1Btn.querySelector('[data-audio-waveform="true"]')).toBeNull();
    fireEvent.click(speak1Btn);
    expect(speak1Btn.getAttribute('data-playing')).toBe('true');
    expect(speak2Btn.getAttribute('data-playing')).toBe('false');
    const ripple1 = speak1Btn.querySelector('[data-audio-ripple="word"]');
    expect(ripple1).not.toBeNull();
    expect(ripple1!.className).toContain('ui-audio-ripple');
    expect(ripple1!.className).toContain('motion-reduce:animate-none');
    const wave1 = speak1Btn.querySelector('[data-audio-waveform="true"]') as HTMLElement;
    expect(wave1).not.toBeNull();
    expect(wave1.getAttribute('data-active')).toBe('true');
    expect(wave1.querySelectorAll('[data-waveform-bar]')).toHaveLength(3);
    expect(speak2Btn.querySelector('[data-audio-ripple]')).toBeNull();
    expect(speak2Btn.querySelector('[data-audio-waveform="true"]')).toBeNull();

    fireEvent.click(speak2Btn);
    expect(speak1Btn.getAttribute('data-playing')).toBe('false');
    expect(speak1Btn.querySelector('[data-audio-ripple]')).toBeNull();
    expect(speak1Btn.querySelector('[data-audio-waveform="true"]')).toBeNull();
    expect(speak2Btn.getAttribute('data-playing')).toBe('true');
    expect(speak2Btn.querySelector('[data-audio-ripple="word"]')).not.toBeNull();
    expect(speak2Btn.querySelector('[data-audio-waveform="true"]')?.getAttribute('data-active')).toBe('true');

    const speakExample2Btn = screen.getByRole('button', { name: `朗讀例句 ${word2.word}` });
    fireEvent.click(speakExample2Btn);
    expect(speak2Btn.getAttribute('data-playing')).toBe('false');
    expect(speak2Btn.querySelector('[data-audio-waveform="true"]')).toBeNull();
    expect(speakExample2Btn.getAttribute('data-playing')).toBe('true');
    const exampleRipple = speakExample2Btn.querySelector('[data-audio-ripple="example"]');
    expect(exampleRipple).not.toBeNull();
    expect(exampleRipple!.className).toContain('ui-audio-ripple');
    expect(exampleRipple!.className).toContain('motion-reduce:animate-none');
    const exampleWave = speakExample2Btn.querySelector('[data-audio-waveform="true"]') as HTMLElement;
    expect(exampleWave).not.toBeNull();
    expect(exampleWave.getAttribute('data-active')).toBe('true');
    expect(exampleWave.querySelectorAll('[data-waveform-bar]')).toHaveLength(3);

    // Collapsing active word stops playback and clears ripple + waveform immediately
    const latestAudio = () => audioInstances[audioInstances.length - 1];
    fireEvent.click(row2Btn);
    expect(latestAudio()?.paused).toBe(true);
    expect(container.querySelector('[data-audio-ripple]')).toBeNull();
    expect(container.querySelector('[data-audio-waveform="true"]')).toBeNull();

    // Ending audio naturally also clears ripple + waveform
    fireEvent.click(speak1Btn);
    expect(speak1Btn.querySelector('[data-audio-ripple="word"]')).not.toBeNull();
    expect(speak1Btn.querySelector('[data-audio-waveform="true"]')).not.toBeNull();
    act(() => {
      latestAudio()?.onended?.();
    });
    expect(speak1Btn.getAttribute('data-playing')).toBe('false');
    expect(speak1Btn.querySelector('[data-audio-ripple]')).toBeNull();
    expect(speak1Btn.querySelector('[data-audio-waveform="true"]')).toBeNull();
  });

  it('renders rolling AnimatedNumber KPIs, pending mastery ProgressRing, magnetic sheen CTA, and tactile playTap SFX', async () => {
    const state = createDefaultAppState('default');
    const now = new Date();
    const yesterday = new Date(now.getTime() - 86_400_000);
    const yesterdayStr = formatLocalDate(yesterday);
    const pastIso = yesterday.toISOString();
    const futureIso = new Date(now.getTime() + 14 * 86_400_000).toISOString();

    // Seed 30 mature Box 5 words (10% mastery) + 5 due Box 1 words (so all 5 preview rows render with 0/30/55/75/90ms)
    for (let i = 0; i < 30; i += 1) {
      state.progress[VOCAB_LIST[i].id] = {
        box: 5,
        nextReviewAt: futureIso,
        lastReviewedAt: pastIso,
        attempts: 6,
        correctCount: 6,
        wrongCount: 0,
        streak: 6,
        learnedDate: '2026-11-01',
        updatedAt: pastIso,
      };
    }
    for (let i = 30; i < 35; i += 1) {
      state.progress[VOCAB_LIST[i].id] = {
        box: 1,
        nextReviewAt: pastIso,
        lastReviewedAt: pastIso,
        attempts: 1,
        correctCount: 1,
        wrongCount: 0,
        streak: 1,
        learnedDate: yesterdayStr,
        updatedAt: pastIso,
      };
    }
    state.dailyLogs[yesterdayStr] = {
      date: yesterdayStr,
      mode: 'daily10',
      cardsReviewed: 10,
      newWordsLearned: 4,
      correctCount: 9,
      totalAttempts: 10,
      durationSec: 420,
      updatedAt: pastIso,
    };
    saveLocalState(state);

    const onStartStudy = vi.fn();
    const { container } = render(
      <AppStoreProvider>
        <HomeView onStartStudy={onStartStudy} onNavigateTab={vi.fn()} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });

    // 4-metric returning strip renders synchronous final values via AnimatedNumber (tabular-nums)
    const kpiSection = container.querySelector('section[aria-label="學習指標"]') as HTMLElement;
    const kpiNumbers = kpiSection.querySelectorAll('[data-animated-number="true"]');
    expect(kpiNumbers).toHaveLength(4);
    expect(Array.from(kpiNumbers).map((n) => n.textContent)).toEqual(['1', '30', '1', '90%']);
    kpiNumbers.forEach((node) => {
      expect(node.className).toContain('tabular-nums');
    });

    // Pending Hero ProgressRing reflects 10% mastery (30 / 300)
    const masteryRing = container.querySelector('[data-progress-ring="true"]') as HTMLElement;
    expect(masteryRing).not.toBeNull();
    expect(masteryRing.getAttribute('role')).toBe('progressbar');
    expect(masteryRing.getAttribute('data-progress')).toBe('10');
    expect(masteryRing.getAttribute('aria-label')).toBe('詞庫熟練度 10%');
    expect(masteryRing.textContent).toContain('10%');
    expect(masteryRing.textContent).toContain('熟練');

    // Primary CTA wrapped in magnetic container + Button carries .ui-btn-sheen
    const magneticWrap = container.querySelector('[data-magnetic-cta="true"]') as HTMLElement;
    expect(magneticWrap).not.toBeNull();
    const primaryBtn = magneticWrap.querySelector('button') as HTMLButtonElement;
    expect(primaryBtn.className).toContain('ui-btn-primary');
    expect(primaryBtn.className).toContain('ui-btn-sheen');

    // 5 preview rows carry exact 0/30/55/75/90ms micro-stagger markers
    const previewRows = container.querySelectorAll('section[aria-labelledby="preview-heading"] ul > li');
    expect(previewRows).toHaveLength(5);
    expect(Array.from(previewRows).map((li) => li.getAttribute('data-preview-row-delay-ms'))).toEqual([
      '0',
      '30',
      '55',
      '75',
      '90',
    ]);

    // Tactile playTap SFX fires on primary CTA, floor2 CTA, and accordion expand/collapse
    playTapMock.mockClear();
    fireEvent.click(primaryBtn);
    expect(onStartStudy).toHaveBeenCalledWith('daily10');
    expect(playTapMock).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: '2 分鐘保底' }));
    expect(onStartStudy).toHaveBeenCalledWith('floor2');
    expect(playTapMock).toHaveBeenCalledTimes(2);

    const firstPreviewRowBtn = screen.getByRole('button', {
      name: new RegExp(`^${VOCAB_LIST[30].word}`),
    });
    fireEvent.click(firstPreviewRowBtn);
    expect(firstPreviewRowBtn.getAttribute('aria-expanded')).toBe('true');
    expect(playTapMock).toHaveBeenCalledTimes(3);

    fireEvent.click(firstPreviewRowBtn);
    expect(firstPreviewRowBtn.getAttribute('aria-expanded')).toBe('false');
    expect(playTapMock).toHaveBeenCalledTimes(4);
  });

  it('keeps Hero ProgressRing pinned right with full-width description across all 4 states, enforces 2-line mobile preview rows, and rounds 7d accuracy to integer percent', async () => {
    const assertUnifiedHeroGeometry = (container: HTMLElement) => {
      const heroHeader = container.querySelector('[data-hero-header="unified"]') as HTMLElement;
      expect(heroHeader).not.toBeNull();
      const topRow = heroHeader.firstElementChild as HTMLElement;
      expect(topRow.className).toContain('flex');
      expect(topRow.className).toContain('items-start');
      expect(topRow.className).toContain('justify-between');
      expect(topRow.className).toContain('gap-3.5');

      // Title + badge stay on the left, 56px ProgressRing stays pinned on the right
      const [leftSlot, rightSlot] = Array.from(topRow.children) as HTMLElement[];
      expect(leftSlot.querySelector('h2')).not.toBeNull();
      expect(rightSlot.getAttribute('data-hero-ring-slot')).toBe('right');
      const ring = rightSlot.querySelector('[data-progress-ring="true"]') as HTMLElement;
      expect(ring).not.toBeNull();
      expect(ring.style.width).toBe('56px');
      expect(ring.style.height).toBe('56px');

      // Description paragraph sits directly under topRow at full card width (not squeezed beside the ring)
      const description = heroHeader.querySelector('[data-hero-description="true"]') as HTMLElement;
      expect(description).not.toBeNull();
      expect(description.parentElement).toBe(heroHeader);
      expect(topRow.contains(description)).toBe(false);
    };

    // 1) Day 1 state + B-02 fixed 2-line mobile preview stack
    const day1View = render(
      <AppStoreProvider>
        <HomeView onStartStudy={vi.fn()} onNavigateTab={vi.fn()} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });
    assertUnifiedHeroGeometry(day1View.container);

    const previewStacks = day1View.container.querySelectorAll<HTMLElement>('[data-preview-row-stack="true"]');
    expect(previewStacks.length).toBeGreaterThan(0);
    previewStacks.forEach((stack) => {
      expect(stack.className).toContain('flex-col');
      expect(stack.className).toContain('items-start');
      expect(stack.className).toContain('sm:flex-row');
      const metaRow = stack.querySelector('[data-preview-row-meta="true"]') as HTMLElement;
      expect(metaRow).not.toBeNull();
      expect(metaRow.className).toContain('inline-flex');
    });
    day1View.unmount();

    // 2) Returning state with fractional 7d accuracy (19 / 22 = 86.4% -> displays integer "86%")
    const now = new Date();
    const yesterdayStr = formatLocalDate(new Date(now.getTime() - 86_400_000));
    const pastIso = new Date(now.getTime() - 86_400_000).toISOString();
    const returningState = createDefaultAppState('default');
    returningState.progress[VOCAB_LIST[0].id] = {
      box: 2,
      nextReviewAt: pastIso,
      lastReviewedAt: pastIso,
      attempts: 2,
      correctCount: 2,
      wrongCount: 0,
      streak: 2,
      learnedDate: yesterdayStr,
      updatedAt: pastIso,
    };
    returningState.dailyLogs[yesterdayStr] = {
      date: yesterdayStr,
      mode: 'daily10',
      cardsReviewed: 22,
      newWordsLearned: 4,
      correctCount: 19,
      totalAttempts: 22,
      durationSec: 420,
      updatedAt: pastIso,
    };
    saveLocalState(returningState);

    const returningView = render(
      <AppStoreProvider>
        <HomeView onStartStudy={vi.fn()} onNavigateTab={vi.fn()} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });
    assertUnifiedHeroGeometry(returningView.container);

    // B-04: 7-day rolling accuracy rounds 86.4% -> 86% (no decimal digits)
    const kpiNumbers = returningView.container.querySelectorAll(
      'section[aria-label="學習指標"] [data-animated-number="true"]',
    );
    expect(kpiNumbers[3]?.textContent).toBe('86%');
    returningView.unmount();

    // 3) Backlog Paused state (>12 due words)
    const backlogState = createDefaultAppState('default');
    for (let i = 0; i < 14; i += 1) {
      backlogState.progress[VOCAB_LIST[i].id] = {
        box: 1,
        nextReviewAt: pastIso,
        lastReviewedAt: pastIso,
        attempts: 1,
        correctCount: 1,
        wrongCount: 0,
        streak: 1,
        learnedDate: yesterdayStr,
        updatedAt: pastIso,
      };
    }
    saveLocalState(backlogState);

    const backlogView = render(
      <AppStoreProvider>
        <HomeView onStartStudy={vi.fn()} onNavigateTab={vi.fn()} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });
    assertUnifiedHeroGeometry(backlogView.container);
    expect(backlogView.container.querySelector('[data-progress-ring="true"]')?.getAttribute('data-tone')).toBe('warn');
    backlogView.unmount();

    // 4) Today Completed state: ProgressRing stays on right slot at 100% with seal + SparkleBurst
    const todayStr = formatLocalDate(now);
    const tomorrowIso = new Date(now.getTime() + 86_400_000).toISOString();
    const nowIso = now.toISOString();
    const completedState = createDefaultAppState('default');
    for (let i = 0; i < 4; i += 1) {
      completedState.progress[VOCAB_LIST[i].id] = {
        box: 1,
        nextReviewAt: tomorrowIso,
        lastReviewedAt: nowIso,
        attempts: 1,
        correctCount: 1,
        wrongCount: 0,
        streak: 1,
        learnedDate: todayStr,
        updatedAt: nowIso,
      };
    }
    completedState.dailyLogs[todayStr] = {
      date: todayStr,
      mode: 'daily10',
      cardsReviewed: 4,
      newWordsLearned: 4,
      correctCount: 4,
      totalAttempts: 4,
      durationSec: 210,
      updatedAt: nowIso,
    };
    saveLocalState(completedState);

    const completedView = render(
      <AppStoreProvider>
        <HomeView onStartStudy={vi.fn()} onNavigateTab={vi.fn()} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });
    assertUnifiedHeroGeometry(completedView.container);
    const completedRightSlot = completedView.container.querySelector('[data-hero-ring-slot="right"]') as HTMLElement;
    expect(completedRightSlot.querySelector('[data-motion-seal="completed"]')).not.toBeNull();
    expect(completedRightSlot.querySelector('[data-sparkle-burst="true"]')).not.toBeNull();
    expect(completedRightSlot.querySelector('[data-progress-ring="true"]')?.getAttribute('data-progress')).toBe('100');
  });

  it('supports interactive word lookup and harvesting inside expanded Home preview examples and collocations without affecting headwords or audio controls', async () => {
    const { container } = render(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="user">
          <AppStoreProvider>
            <WordLookupProvider>
              <HomeView onStartStudy={vi.fn()} onNavigateTab={vi.fn()} />
            </WordLookupProvider>
          </AppStoreProvider>
        </MotionConfig>
      </LazyMotion>,
    );
    await act(async () => {
      await Promise.resolve();
    });

    const firstWord = VOCAB_LIST[0];
    const rowButton = screen.getByRole('button', {
      name: new RegExp(`^${firstWord.word}`),
    });

    // Headword button & top CTA remain clean static controls with zero nested lookup buttons
    expect(rowButton.querySelector('[data-lookup-word]')).toBeNull();
    expect(container.querySelectorAll('.ui-btn-primary')).toHaveLength(1);

    // Expand first preview word drawer
    fireEvent.click(rowButton);
    const drawer = document.getElementById(`home-preview-drawer-${firstWord.id}`) as HTMLElement;
    expect(drawer).not.toBeNull();

    // Example sentence word "wetlands" opens 0ms offline lookup popover and supports 「＋加入溫書」
    const wetlandsBtn = drawer.querySelector(
      '[data-lookup-word="wetlands"]'
    ) as HTMLButtonElement;
    expect(wetlandsBtn).not.toBeNull();
    fireEvent.click(wetlandsBtn);

    const dialog = screen.getByRole('dialog', { name: '查詞：wetland' });
    expect(within(dialog).getByText(/濕地/)).toBeTruthy();

    await act(async () => {
      fireEvent.click(within(dialog).getByRole('button', { name: '＋加入溫書' }));
      await Promise.resolve();
    });

    const harvested = loadLocalState('default').harvestedWords?.wetland;
    expect(harvested).toBeTruthy();
    expect(harvested?.status).toBe('pending');
    expect(harvested?.sourceWordId).toBe(firstWord.id);
    expect(harvested?.sourceSentence).toBe(firstWord.exampleSentence);

    // Collocation words inside preview drawer are also clickable
    const climateBtn = drawer.querySelector(
      '[data-lookup-word="climate"]'
    ) as HTMLButtonElement;
    expect(climateBtn).not.toBeNull();
    fireEvent.click(climateBtn);
    expect(screen.getByRole('dialog', { name: '查詞：climate' })).toBeTruthy();

    // Collapsing preview row closes any open lookup popover cleanly
    fireEvent.click(rowButton);
    expect(rowButton.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
