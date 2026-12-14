import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AppStoreProvider } from '../../../context/AppStore';
import { createDefaultAppState, saveLocalState } from '../../../lib/storage';
import { setSupabaseClientOverride } from '../../../lib/supabaseSync';
import { formatLocalDate } from '../../../lib/srs';
import { VOCAB_LIST } from '../../../data/vocab';
import { HomeView } from '../HomeView';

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
  beforeEach(() => {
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

    // Enforce strict single primary Oxford Pine CTA invariant
    expect(container.querySelectorAll('.ui-btn-primary')).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: '開始今日 10 分鐘' }));
    expect(onStartStudy).toHaveBeenCalledWith('daily10');

    fireEvent.click(screen.getByRole('button', { name: '2 分鐘保底' }));
    expect(onStartStudy).toHaveBeenCalledWith('floor2');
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

    fireEvent.click(screen.getByRole('button', { name: '加碼學 4 個新詞' }));
    expect(onStartStudy).toHaveBeenCalledWith('daily10', { allowExtraNew: true });

    fireEvent.click(screen.getByRole('button', { name: '3 詞快速重溫' }));
    expect(onStartStudy).toHaveBeenCalledWith('floor2');

    fireEvent.click(screen.getByRole('button', { name: '查看儀表板' }));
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

    // Completed check-in seal rendered with MotionPop marker
    expect(container.querySelector('[data-motion-seal="completed"]')).not.toBeNull();

    // One Entrance Per Container: preview rows stay plain <li> without per-row motion wrappers
    const previewListItems = container.querySelectorAll('section[aria-labelledby="preview-heading"] ul > li');
    expect(previewListItems.length).toBeGreaterThan(0);
    previewListItems.forEach((li) => {
      expect(li.hasAttribute('data-motion-role')).toBe(false);
    });

    // Capability-gated 2px chevron hover nudge + tactile press feedback on Sunday card & 365-day heatmap CTA
    const heatmapBtn = screen.getByRole('button', { name: '365 日熱力圖' });
    const sundayBtn = screen.getByRole('button', { name: /週日產出/ });
    const vocabBtn = screen.getByRole('button', { name: '全部詞庫' });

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

    // Audio ripple binds strictly to activeAudioKey: word 1 -> word 2 -> example 2 -> ended
    fireEvent.click(speak1Btn);
    expect(speak1Btn.getAttribute('data-playing')).toBe('true');
    expect(speak2Btn.getAttribute('data-playing')).toBe('false');
    const ripple1 = speak1Btn.querySelector('[data-audio-ripple="word"]');
    expect(ripple1).not.toBeNull();
    expect(ripple1!.className).toContain('ui-audio-ripple');
    expect(ripple1!.className).toContain('motion-reduce:animate-none');
    expect(speak2Btn.querySelector('[data-audio-ripple]')).toBeNull();

    fireEvent.click(speak2Btn);
    expect(speak1Btn.getAttribute('data-playing')).toBe('false');
    expect(speak1Btn.querySelector('[data-audio-ripple]')).toBeNull();
    expect(speak2Btn.getAttribute('data-playing')).toBe('true');
    expect(speak2Btn.querySelector('[data-audio-ripple="word"]')).not.toBeNull();

    const speakExample2Btn = screen.getByRole('button', { name: `朗讀例句 ${word2.word}` });
    fireEvent.click(speakExample2Btn);
    expect(speak2Btn.getAttribute('data-playing')).toBe('false');
    expect(speakExample2Btn.getAttribute('data-playing')).toBe('true');
    const exampleRipple = speakExample2Btn.querySelector('[data-audio-ripple="example"]');
    expect(exampleRipple).not.toBeNull();
    expect(exampleRipple!.className).toContain('ui-audio-ripple');
    expect(exampleRipple!.className).toContain('motion-reduce:animate-none');

    // Collapsing active word stops playback and clears ripple immediately
    const latestAudio = () => audioInstances[audioInstances.length - 1];
    fireEvent.click(row2Btn);
    expect(latestAudio()?.paused).toBe(true);
    expect(container.querySelector('[data-audio-ripple]')).toBeNull();

    // Ending audio naturally also clears ripple
    fireEvent.click(speak1Btn);
    expect(speak1Btn.querySelector('[data-audio-ripple="word"]')).not.toBeNull();
    act(() => {
      latestAudio()?.onended?.();
    });
    expect(speak1Btn.getAttribute('data-playing')).toBe('false');
    expect(speak1Btn.querySelector('[data-audio-ripple]')).toBeNull();
  });
});
