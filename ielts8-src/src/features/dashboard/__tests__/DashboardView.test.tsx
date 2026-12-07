import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AppStoreProvider } from '../../../context/AppStore';
import { VOCAB_LIST } from '../../../data/vocab';
import { createDefaultAppState, saveLocalState } from '../../../lib/storage';
import { setSupabaseClientOverride } from '../../../lib/supabaseSync';
import { DashboardView } from '../DashboardView';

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
      const ch = { on: () => ch, subscribe: () => ch };
      return ch;
    },
    removeChannel: async () => 'ok',
  } as unknown as SupabaseClient;
}

async function flushStoreSync() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  });
}
function toYmd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

describe('DashboardView', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
    setSupabaseClientOverride(createOfflineSupabaseMock());
  });

  afterEach(() => {
    cleanup();
    setSupabaseClientOverride(null);
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('renders 3 KPI layers, switches heatmap years, shows realistic retention denominators, and saves Band 8.0 overall', async () => {
    const state = createDefaultAppState('default');
    const now = new Date();
    const todayIso = now.toISOString();
    const todayYmd = toYmd(now);

    state.dailyLogs[todayYmd] = {
      date: todayYmd,
      mode: 'daily10',
      cardsReviewed: 15,
      newWordsLearned: 4,
      correctCount: 17,
      totalAttempts: 20,
      durationSec: 540,
      updatedAt: todayIso,
    };
    state.dailyLogs['2026-12-03'] = {
      date: '2026-12-03',
      mode: 'floor2',
      cardsReviewed: 3,
      newWordsLearned: 0,
      correctCount: 3,
      totalAttempts: 3,
      durationSec: 110,
      updatedAt: todayIso,
    };
    state.progress[VOCAB_LIST[0].id] = {
      box: 5,
      nextReviewAt: todayIso,
      lastReviewedAt: todayIso,
      attempts: 6,
      correctCount: 6,
      wrongCount: 0,
      streak: 6,
      learnedDate: '2026-12-01',
      updatedAt: todayIso,
    };
    saveLocalState(state);

    const onNavigateTab = vi.fn();
    render(
      <AppStoreProvider>
        <DashboardView onNavigateTab={onNavigateTab} />
      </AppStoreProvider>,
    );

    await flushStoreSync();

    expect(screen.getByText('執行紀錄')).toBeTruthy();
    expect(screen.getByText('留存掌握')).toBeTruthy();
    expect(screen.getByText('主動產出')).toBeTruthy();
    expect(screen.getByText('80–90% 黃金區')).toBeTruthy();
    expect(screen.getByText('Q1 熟字目標（250 詞）')).toBeTruthy();
    expect(screen.getByText('核心詞庫覆蓋（300 詞）')).toBeTruthy();
    expect(screen.getByText(/全年 800–1,000 熟字目標含 Q2–Q4 擴充詞庫/)).toBeTruthy();
    expect(screen.getByText('Box 0（待重溫） 0')).toBeTruthy();
    expect(screen.getByText('/ 5 詞')).toBeTruthy();
    expect(screen.getByText('/ 250 詞')).toBeTruthy();

    // Switch to 2026-12 Beta tab and verify contextual KPI + click 2026-12-03 cell
    fireEvent.click(screen.getByRole('tab', { name: '2026-12 Beta' }));
    expect(screen.getByText('2026-12 Beta 熱身打卡')).toBeTruthy();
    const betaCell = screen.getByRole('button', { name: /2026-12-03：2 分鐘保底/ });
    fireEvent.click(betaCell);
    expect(screen.getByText('2026-12-03')).toBeTruthy();
    expect(screen.getByText('溫習 3 詞')).toBeTruthy();

    // Switch to 2027 365-day heatmap tab
    fireEvent.click(screen.getByRole('tab', { name: '2027 全年 365 日' }));
    expect(screen.getByText('2027 全年打卡目標')).toBeTruthy();
    expect(screen.getByRole('region', { name: '2027 每日溫習打卡熱力圖' })).toBeTruthy();

    // Edit 2026-12 quarterly baseline and verify IELTS 0.5 rounding (7.75 -> 8.0)
    const recordButtons = screen.getAllByRole('button', { name: '記錄' });
    fireEvent.click(recordButtons[0]);

    fireEvent.change(screen.getByLabelText('TestYourVocab 詞量估計'), {
      target: { value: '7800' },
    });
    fireEvent.change(screen.getByLabelText('每 300 字生字數（閱讀抽檢）'), {
      target: { value: '7' },
    });
    fireEvent.change(screen.getAllByLabelText('Listening')[0], { target: { value: '7.5' } });
    fireEvent.change(screen.getAllByLabelText('Reading')[0], { target: { value: '8.0' } });
    expect(screen.getByText('填齊聽說讀寫 4 科自動計算 IELTS Overall')).toBeTruthy();

    fireEvent.change(screen.getAllByLabelText('Writing')[0], { target: { value: '8.0' } });
    fireEvent.change(screen.getAllByLabelText('Speaking')[0], { target: { value: '7.5' } });

    expect(screen.getByText(/預算 Overall：8\.0（達標 8\.0）/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '儲存季度紀錄' }));
    expect(screen.getByText('Overall 8.0 · 達標 8.0')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '前往週日產出區' }));
    expect(onNavigateTab).toHaveBeenCalledWith('sunday');
  });

  it('uses roving tabIndex (1 tab stop) and arrow keys across the 365-day heatmap', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2027, 2, 15, 10, 30, 0));

    const state = createDefaultAppState('default');
    state.dailyLogs['2027-03-15'] = {
      date: '2027-03-15',
      mode: 'daily10',
      cardsReviewed: 18,
      newWordsLearned: 4,
      correctCount: 16,
      totalAttempts: 18,
      durationSec: 600,
      updatedAt: new Date().toISOString(),
    };
    saveLocalState(state);

    render(
      <AppStoreProvider>
        <DashboardView />
      </AppStoreProvider>,
    );

    await flushStoreSync();

    const region = screen.getByRole('region', { name: '2027 每日溫習打卡熱力圖' });
    const dayButtons = Array.from(region.querySelectorAll('button'));
    expect(dayButtons).toHaveLength(365);

    const tabbable = dayButtons.filter((btn) => btn.tabIndex === 0);
    expect(tabbable).toHaveLength(1);
    expect(tabbable[0].getAttribute('aria-label')).toContain('2027-03-15');

    // ArrowDown moves +1 day (2027-03-15 -> 2027-03-16), ArrowRight moves +7 days (2027-03-23)
    fireEvent.keyDown(tabbable[0], { key: 'ArrowDown' });
    expect(screen.getByText('2027-03-16')).toBeTruthy();

    const mar16Btn = screen.getByRole('button', { name: /^2027-03-16：/ });
    expect(mar16Btn.tabIndex).toBe(0);

    fireEvent.keyDown(mar16Btn, { key: 'ArrowRight' });
    expect(screen.getByText('2027-03-23')).toBeTruthy();

    fireEvent.keyDown(screen.getByRole('button', { name: /^2027-03-23：/ }), { key: 'Home' });
    expect(screen.getByText('2027-01-01')).toBeTruthy();

    fireEvent.keyDown(screen.getByRole('button', { name: /^2027-01-01：/ }), { key: 'End' });
    expect(screen.getByText('2027-12-31')).toBeTruthy();
  });

  it('auto-scrolls narrow 365-day heatmap viewport near Today in August 2027', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2027, 7, 20, 10, 30, 0));

    const origClientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');
    const origScrollWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollWidth');

    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get() {
        return this.classList?.contains('overflow-x-auto') ? 311 : 0;
      },
    });
    Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
      configurable: true,
      get() {
        return this.classList?.contains('overflow-x-auto') ? 922 : 0;
      },
    });

    try {
      const state = createDefaultAppState('default');
      state.dailyLogs['2027-08-20'] = {
        date: '2027-08-20',
        mode: 'daily10',
        cardsReviewed: 18,
        newWordsLearned: 3,
        correctCount: 16,
        totalAttempts: 18,
        durationSec: 590,
        updatedAt: new Date().toISOString(),
      };
      saveLocalState(state);

      render(
        <AppStoreProvider>
          <DashboardView />
        </AppStoreProvider>,
      );

      await flushStoreSync();

      const region = screen.getByRole('region', { name: '2027 每日溫習打卡熱力圖' });
      const scroller = region.closest('.overflow-x-auto') as HTMLElement;
      expect(scroller.scrollLeft).toBeGreaterThan(250);
      expect(scroller.scrollLeft).toBeLessThanOrEqual(922 - 311);
    } finally {
      if (origClientWidth) {
        Object.defineProperty(HTMLElement.prototype, 'clientWidth', origClientWidth);
      } else {
        delete (HTMLElement.prototype as { clientWidth?: number }).clientWidth;
      }
      if (origScrollWidth) {
        Object.defineProperty(HTMLElement.prototype, 'scrollWidth', origScrollWidth);
      } else {
        delete (HTMLElement.prototype as { scrollWidth?: number }).scrollWidth;
      }
    }
  });

  it('validates invalid quarterly bands via inline HK alert (noValidate) and cleanly clears empty check-ins', async () => {
    const state = createDefaultAppState('default');
    saveLocalState(state);

    render(
      <AppStoreProvider>
        <DashboardView />
      </AppStoreProvider>,
    );

    await flushStoreSync();

    fireEvent.click(screen.getAllByRole('button', { name: '記錄' })[1]); // 2027 Q1

    const form = screen.getByRole('button', { name: '儲存季度紀錄' }).closest('form')!;
    expect(form.hasAttribute('novalidate')).toBe(true);

    // Out-of-range 10, -1 and non-0.5 step 7.3 must show custom Cantonese role="alert"
    fireEvent.change(screen.getByLabelText('Listening'), { target: { value: '10' } });
    fireEvent.submit(form);
    expect(screen.getByRole('alert').textContent).toContain('0.0 至 9.0');

    fireEvent.change(screen.getByLabelText('Listening'), { target: { value: '-1' } });
    fireEvent.submit(form);
    expect(screen.getByRole('alert').textContent).toContain('0.0 至 9.0');

    fireEvent.change(screen.getByLabelText('Listening'), { target: { value: '7.3' } });
    fireEvent.submit(form);
    expect(screen.getByRole('alert').textContent).toContain('0.0 至 9.0');

    // Save boundary 0 and 9, then 8.5 / 8.5 / 7.0 / 7.0 -> 8.0
    fireEvent.change(screen.getByLabelText('Listening'), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText('Reading'), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText('Writing'), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText('Speaking'), { target: { value: '0' } });
    fireEvent.submit(form);
    expect(screen.getByText('Overall 0.0')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '編輯' }));
    const formAfterZero = screen.getByRole('button', { name: '儲存季度紀錄' }).closest('form')!;
    fireEvent.change(screen.getByLabelText('Listening'), { target: { value: '8.5' } });
    fireEvent.change(screen.getByLabelText('Reading'), { target: { value: '8.5' } });
    fireEvent.change(screen.getByLabelText('Writing'), { target: { value: '7.0' } });
    fireEvent.change(screen.getByLabelText('Speaking'), { target: { value: '7.0' } });
    fireEvent.submit(formAfterZero);
    expect(screen.getByText('Overall 8.0 · 達標 8.0')).toBeTruthy();

    // Manually blanking all fields and saving must also clear cleanly (no zombie empty row)
    fireEvent.click(screen.getByRole('button', { name: '編輯' }));
    const formToClear = screen.getByRole('button', { name: '儲存季度紀錄' }).closest('form')!;
    fireEvent.change(screen.getByLabelText('Listening'), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('Reading'), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('Writing'), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('Speaking'), { target: { value: '' } });
    fireEvent.submit(formToClear);
    expect(screen.queryByText('Overall 8.0 · 達標 8.0')).toBeNull();
    expect(screen.getAllByText('尚未記錄此季度測試結果')).toHaveLength(5);

    // Save 9.0, then clear via 清除紀錄 button
    fireEvent.click(screen.getAllByRole('button', { name: '記錄' })[1]);
    const formNine = screen.getByRole('button', { name: '儲存季度紀錄' }).closest('form')!;
    fireEvent.change(screen.getByLabelText('Listening'), { target: { value: '9' } });
    fireEvent.change(screen.getByLabelText('Reading'), { target: { value: '9' } });
    fireEvent.change(screen.getByLabelText('Writing'), { target: { value: '9' } });
    fireEvent.change(screen.getByLabelText('Speaking'), { target: { value: '9' } });
    fireEvent.submit(formNine);
    expect(screen.getByText('Overall 9.0 · 達標 8.0')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '編輯' }));
    fireEvent.click(screen.getByRole('button', { name: '清除紀錄' }));
    expect(screen.queryByText('Overall 9.0 · 達標 8.0')).toBeNull();
    expect(screen.getAllByText('尚未記錄此季度測試結果')).toHaveLength(5);
  });

  it('displays unified accuracy health labels across all 5 states', async () => {
    const cases: Array<{ correct: number; attempts: number; expected: string }> = [
      { correct: 3, attempts: 4, expected: '樣本累積中' },
      { correct: 11, attempts: 16, expected: '<80% 建議減速' },
      { correct: 17, attempts: 20, expected: '80–90% 黃金區' },
      { correct: 23, attempts: 25, expected: '90–95% 穩定' },
      { correct: 20, attempts: 20, expected: '>95% 輕鬆' },
    ];

    for (const c of cases) {
      cleanup();
      localStorage.clear();
      const state = createDefaultAppState('default');
      const now = new Date();
      const todayYmd = toYmd(now);
      state.dailyLogs[todayYmd] = {
        date: todayYmd,
        mode: 'daily10',
        cardsReviewed: c.attempts,
        newWordsLearned: 2,
        correctCount: c.correct,
        totalAttempts: c.attempts,
        durationSec: 400,
        updatedAt: now.toISOString(),
      };
      saveLocalState(state);

      render(
        <AppStoreProvider>
          <DashboardView />
        </AppStoreProvider>,
      );

      await flushStoreSync();

      expect(screen.getByText(c.expected)).toBeTruthy();
    }
  });
});
