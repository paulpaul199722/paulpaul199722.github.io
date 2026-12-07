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
        delete: () => ({ eq: () => ({ then: (r: (v: { error: null }) => void) => Promise.resolve({ error: null }).then(r) }) }),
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

  it('renders Day 1 compact welcome strip without duplicate headings and triggers both study modes', async () => {
    const onStartStudy = vi.fn();
    const onNavigateTab = vi.fn();

    render(
      <AppStoreProvider>
        <HomeView onStartStudy={onStartStudy} onNavigateTab={onNavigateTab} />
      </AppStoreProvider>
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByRole('heading', { level: 1, name: '今日詞彙訓練' })).toBeTruthy();
    expect(screen.queryByText('開始今日詞彙訓練')).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: /今日任務 · 4 個新詞/ })).toBeTruthy();

    // Compact Day-1 hairline welcome strip replaces tall all-zero 2x2 grid
    expect(screen.getByText('Day 1')).toBeTruthy();
    expect(screen.getByText(/目標 4 個 B2→C1 核心詞/)).toBeTruthy();
    expect(screen.queryByText('連續打卡')).toBeNull();
    expect(screen.queryByText('7 日答對率')).toBeNull();

    // Simplified Day-1 floor2 copy without unexplained heatmap jargon
    expect(screen.getByText(/忙到冇時間都可完成今日保底打卡/)).toBeTruthy();
    expect(screen.queryByText(/淺色熱力圖/)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /開始今日 10 分鐘/ }));
    expect(onStartStudy).toHaveBeenCalledWith('daily10');

    fireEvent.click(screen.getByRole('button', { name: /今日好忙 · 2 分鐘保底/ }));
    expect(onStartStudy).toHaveBeenCalledWith('floor2');
  });

  it('displays compact 4-metric strip and backlog protection notice when more than 12 words are due', async () => {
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
      </AppStoreProvider>
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText('連續打卡')).toBeTruthy();
    expect(screen.getByText('今日到期')).toBeTruthy();
    expect(screen.getByText('已掌握熟字')).toBeTruthy();
    expect(screen.getByText('7 日答對率')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: '今日訓練隊列' })).toBeTruthy();
    expect(
      screen.getByText(/今日到期複習較多，已自動暫停派發新字，先輕鬆清完舊帳！/)
    ).toBeTruthy();
    expect(screen.getByText(/新字上限 0（已暫緩）/)).toBeTruthy();
  });

  it('hides floor2 CTA after completing floor2 and shows concise upgrade heading', async () => {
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
      </AppStoreProvider>
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: '今日保底打卡已完成，隨時可升級 10 分鐘',
      })
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: /今日好忙 · 2 分鐘保底/ })).toBeNull();
    expect(screen.getByText(/剩餘新字額度 1 詞/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /升級完成今日 10 分鐘/ }));
    expect(onStartStudy).toHaveBeenCalledWith('daily10');
  });

  it('celebrates completed daily10 goal and offers explicit bonus new-word study with allowExtraNew', async () => {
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
      </AppStoreProvider>
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByRole('heading', { level: 2, name: '今日目標已完成' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /今日好忙 · 2 分鐘保底/ })).toBeNull();
    expect(screen.getByText(/今日已學 4 新詞/)).toBeTruthy();

    fireEvent.click(
      screen.getByRole('button', { name: /加碼學多 4 個新詞（自由進度）/ })
    );
    expect(onStartStudy).toHaveBeenCalledWith('daily10', { allowExtraNew: true });

    fireEvent.click(screen.getByRole('button', { name: /再做 3 詞鞏固重溫/ }));
    expect(onStartStudy).toHaveBeenCalledWith('floor2');
  });

  it('keeps Sunday count non-breaking and renders full zhMeaning without truncation in queue preview', async () => {
    render(
      <AppStoreProvider>
        <HomeView onStartStudy={vi.fn()} onNavigateTab={vi.fn()} />
      </AppStoreProvider>
    );
    await act(async () => {
      await Promise.resolve();
    });

    const sundayCount = screen.getByText('0 / 5');
    expect(sundayCount.className).toContain('whitespace-nowrap');

    const firstMeaning = screen.getByText(VOCAB_LIST[0].zhMeaning);
    expect(firstMeaning.className).not.toContain('truncate');
  });
});
