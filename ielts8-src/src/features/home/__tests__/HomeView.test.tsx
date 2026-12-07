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

  it('renders focused Day 1 top bar without KPI grid clutter and triggers both study modes', async () => {
    const onStartStudy = vi.fn();
    const onNavigateTab = vi.fn();

    render(
      <AppStoreProvider>
        <HomeView onStartStudy={onStartStudy} onNavigateTab={onNavigateTab} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByRole('heading', { level: 1, name: 'Day 1' })).toBeTruthy();
    expect(screen.getByText(/4 新詞/)).toBeTruthy();
    expect(screen.queryByText('連續')).toBeNull();
    expect(screen.queryByText('正確率')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '開始 10 分鐘' }));
    expect(onStartStudy).toHaveBeenCalledWith('daily10');

    fireEvent.click(screen.getByRole('button', { name: '2 分鐘保底' }));
    expect(onStartStudy).toHaveBeenCalledWith('floor2');
  });

  it('displays 4-numeral returning KPI strip and concise backlog protection notice when more than 12 words are due', async () => {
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

    render(
      <AppStoreProvider>
        <HomeView onStartStudy={vi.fn()} onNavigateTab={vi.fn()} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByRole('heading', { level: 1, name: '今日訓練' })).toBeTruthy();
    expect(screen.getByText('連續')).toBeTruthy();
    expect(screen.getByText('熟字')).toBeTruthy();
    expect(screen.getByText('活躍')).toBeTruthy();
    expect(screen.getByText('正確率')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('待複習 14 詞 · 暫緩新詞');
  });

  it('hides floor2 CTA after completing floor2 and shows concise upgrade CTA', async () => {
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
    render(
      <AppStoreProvider>
        <HomeView onStartStudy={onStartStudy} onNavigateTab={vi.fn()} />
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
    expect(screen.queryByRole('button', { name: '2 分鐘保底' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '升級 10 分鐘' }));
    expect(onStartStudy).toHaveBeenCalledWith('daily10');
  });

  it('marks completed daily10 goal and offers explicit bonus new-word study with allowExtraNew', async () => {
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
    render(
      <AppStoreProvider>
        <HomeView onStartStudy={onStartStudy} onNavigateTab={vi.fn()} />
      </AppStoreProvider>,
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByRole('heading', { level: 2, name: '今日已完成' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '2 分鐘保底' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '加學 4 新詞' }));
    expect(onStartStudy).toHaveBeenCalledWith('daily10', { allowExtraNew: true });

    fireEvent.click(screen.getByRole('button', { name: '3 詞重溫' }));
    expect(onStartStudy).toHaveBeenCalledWith('floor2');
  });

  it('keeps Sunday count non-breaking, navigates to Sunday tab, and renders full zhMeaning without truncation', async () => {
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

    expect(screen.getByRole('heading', { level: 2, name: '今日生字' })).toBeTruthy();
    const firstMeaning = screen.getByText(VOCAB_LIST[0].zhMeaning);
    expect(firstMeaning.className).not.toContain('truncate');
  });

  it('expands 今日生字 preview rows inline with IPA, Band 8 upgrade, top 2 collocations, and Kokoro audio playback', async () => {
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
      name: new RegExp(firstWord.word),
    });
    expect(rowButton.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText(firstWord.ipa)).toBeNull();
    expect(screen.queryByText(firstWord.collocations[0])).toBeNull();

    // Expand inline drawer
    fireEvent.click(rowButton);
    expect(rowButton.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText(firstWord.ipa)).toBeTruthy();
    expect(screen.getByText(firstWord.upgradeFrom)).toBeTruthy();
    expect(screen.getByText(firstWord.collocations[0])).toBeTruthy();
    expect(screen.getByText(firstWord.collocations[1])).toBeTruthy();

    // Trigger Kokoro word audio playback via >=44px button
    const speakBtn = screen.getByRole('button', {
      name: `朗讀單字 ${firstWord.word}`,
    });
    expect(speakBtn.className).toContain('min-h-11');
    expect(speakBtn.className).toContain('min-w-11');
    fireEvent.click(speakBtn);
    expect(playedUrls[playedUrls.length - 1]).toContain(
      `/audio/en-GB/${firstWord.id}-w.mp3`,
    );

    // Collapse inline drawer cleanly
    fireEvent.click(rowButton);
    expect(rowButton.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText(firstWord.ipa)).toBeNull();
  });
});
