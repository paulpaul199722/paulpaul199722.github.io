import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AppStoreProvider } from '../../../context/AppStore';
import { VOCAB_LIST, type HarvestedVocabEntry } from '../../../data/vocab';
import * as soundFx from '../../../lib/soundFx';
import type { KpiMetrics } from '../../../lib/srs';
import { createDefaultAppState, saveLocalState } from '../../../lib/storage';
import { setSupabaseClientOverride } from '../../../lib/supabaseSync';
import { DashboardView } from '../DashboardView';
import { RetentionCard } from '../RetentionCard';

vi.mock('../../../lib/soundFx', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../lib/soundFx')>();
  return {
    ...actual,
    playTap: vi.fn(actual.playTap),
    playSwitch: vi.fn(actual.playSwitch),
    playSparkle: vi.fn(actual.playSparkle),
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
    vi.clearAllMocks();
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
    expect(screen.getByText('Q1 目標 250')).toBeTruthy();
    expect(screen.getByText('詞庫 300')).toBeTruthy();
    expect(screen.getByText('Box 0 0')).toBeTruthy();
    expect(screen.getByText('/ 5 詞')).toBeTruthy();
    expect(screen.getByText('/ 250 詞')).toBeTruthy();

    // Switch to 2026-12 Beta tab and verify contextual KPI + click 2026-12-03 cell
    fireEvent.click(screen.getByRole('tab', { name: '2026-12 Beta' }));
    expect(screen.getByText('Beta 打卡')).toBeTruthy();
    const betaCell = screen.getByRole('button', { name: /2026-12-03：2 分鐘保底/ });
    fireEvent.click(betaCell);
    expect(screen.getByText('2026-12-03')).toBeTruthy();
    expect(screen.getByText('3 詞')).toBeTruthy();

    // Switch to 2027 365-day heatmap tab
    fireEvent.click(screen.getByRole('tab', { name: '2027 全年' }));
    expect(screen.getByText('2027 目標')).toBeTruthy();
    expect(screen.getByRole('region', { name: '2027 每日溫習打卡熱力圖' })).toBeTruthy();

    // Edit 2026-12 quarterly baseline and verify IELTS 0.5 rounding (7.75 -> 8.0)
    const recordButtons = screen.getAllByRole('button', { name: '記錄' });
    fireEvent.click(recordButtons[0]);

    fireEvent.change(screen.getByLabelText('詞量估計'), {
      target: { value: '7800' },
    });
    fireEvent.change(screen.getByLabelText('生字數 / 300'), {
      target: { value: '7' },
    });
    fireEvent.change(screen.getAllByLabelText('Listening')[0], { target: { value: '7.5' } });
    fireEvent.change(screen.getAllByLabelText('Reading')[0], { target: { value: '8.0' } });
    expect(screen.getByText('填齊 4 科自動計算 Overall')).toBeTruthy();

    fireEvent.change(screen.getAllByLabelText('Writing')[0], { target: { value: '8.0' } });
    fireEvent.change(screen.getAllByLabelText('Speaking')[0], { target: { value: '7.5' } });

    expect(screen.getByText(/Overall 8\.0 · 達標/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '儲存' }));
    expect(screen.getByText('Overall 8.0 · 達標')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '前往週日產出' }));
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

    const form = screen.getByRole('button', { name: '儲存' }).closest('form')!;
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
    const formAfterZero = screen.getByRole('button', { name: '儲存' }).closest('form')!;
    fireEvent.change(screen.getByLabelText('Listening'), { target: { value: '8.5' } });
    fireEvent.change(screen.getByLabelText('Reading'), { target: { value: '8.5' } });
    fireEvent.change(screen.getByLabelText('Writing'), { target: { value: '7.0' } });
    fireEvent.change(screen.getByLabelText('Speaking'), { target: { value: '7.0' } });
    fireEvent.submit(formAfterZero);
    expect(screen.getByText('Overall 8.0 · 達標')).toBeTruthy();

    // Manually blanking all fields and saving must also clear cleanly (no zombie empty row)
    fireEvent.click(screen.getByRole('button', { name: '編輯' }));
    const formToClear = screen.getByRole('button', { name: '儲存' }).closest('form')!;
    fireEvent.change(screen.getByLabelText('Listening'), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('Reading'), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('Writing'), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('Speaking'), { target: { value: '' } });
    fireEvent.submit(formToClear);
    expect(screen.queryByText('Overall 8.0 · 達標')).toBeNull();
    expect(screen.getAllByText('未記錄')).toHaveLength(5);

    // Save 9.0, then clear via 清除 button
    fireEvent.click(screen.getAllByRole('button', { name: '記錄' })[1]);
    const formNine = screen.getByRole('button', { name: '儲存' }).closest('form')!;
    fireEvent.change(screen.getByLabelText('Listening'), { target: { value: '9' } });
    fireEvent.change(screen.getByLabelText('Reading'), { target: { value: '9' } });
    fireEvent.change(screen.getByLabelText('Writing'), { target: { value: '9' } });
    fireEvent.change(screen.getByLabelText('Speaking'), { target: { value: '9' } });
    fireEvent.submit(formNine);
    expect(screen.getByText('Overall 9.0 · 達標')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '編輯' }));
    // Two-step inline confirmation: 1st click on 清除 asks confirmation without deleting yet
    fireEvent.click(screen.getByRole('button', { name: '清除' }));
    expect(screen.getByText('確定清除此季紀錄？')).toBeTruthy();
    expect(screen.getAllByText('Overall 9.0 · 達標').length).toBeGreaterThanOrEqual(1);

    // Cancelling confirmation preserves data
    fireEvent.click(screen.getByRole('button', { name: '取消清除' }));
    expect(screen.queryByText('確定清除此季紀錄？')).toBeNull();
    expect(screen.getAllByText('Overall 9.0 · 達標').length).toBeGreaterThanOrEqual(1);

    // Confirming clears cleanly
    fireEvent.click(screen.getByRole('button', { name: '清除' }));
    fireEvent.click(screen.getByRole('button', { name: '確認清除' }));
    expect(screen.queryByText('Overall 9.0 · 達標')).toBeNull();
    expect(screen.getAllByText('未記錄')).toHaveLength(5);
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

  it('renders minimalist empty state for writing Band trend when 0 scored entries exist', async () => {
    const state = createDefaultAppState('default');
    state.writings = [
      {
        id: 'w-unscored',
        date: '2026-12-06',
        topic: 'argument',
        promptTitle: 'Unscored Draft',
        targetWordIds: [],
        usedWordIds: [],
        content: 'Some draft essay without parsed band scores yet.',
        wordCount: 8,
        aiFeedback: 'Nice structure overall, keep developing concrete examples.',
        createdAt: '2026-12-06T10:00:00.000Z',
        updatedAt: '2026-12-06T10:00:00.000Z',
      },
    ];
    saveLocalState(state);

    render(
      <AppStoreProvider>
        <DashboardView />
      </AppStoreProvider>,
    );

    await flushStoreSync();

    expect(screen.getByText('寫作 Band 趨勢')).toBeTruthy();
    expect(screen.getByText(/尚無寫作評分紀錄/)).toBeTruthy();
    expect(screen.getByText(/目前已儲存 1 篇產出草稿/)).toBeTruthy();
    expect(screen.queryByRole('img', { name: /寫作 Band 趨勢圖/ })).toBeNull();
  });

  it('renders valid SVG with zero NaN coordinates for a single scored writing entry', async () => {
    const state = createDefaultAppState('default');
    state.writings = [
      {
        id: 'w-single',
        date: '2026-12-07',
        topic: 'environment',
        promptTitle: 'Carbon Pricing Policy',
        targetWordIds: [],
        usedWordIds: [],
        content: 'Essay body...',
        wordCount: 265,
        aiFeedback: [
          'Strong analytical framing with clear progression.',
          '',
          '```ielts8-score',
          '{"tr":7.0,"cc":7.5,"lr":7.0,"gra":6.5,"overall":7.0,"topFix":"Tighten topic sentence cohesion"}',
          '```',
        ].join('\n'),
        createdAt: '2026-12-07T09:00:00.000Z',
        updatedAt: '2026-12-07T09:00:00.000Z',
      },
    ];
    saveLocalState(state);

    render(
      <AppStoreProvider>
        <DashboardView />
      </AppStoreProvider>,
    );

    await flushStoreSync();

    const section = screen.getByRole('region', { name: '寫作 Band 趨勢' });
    expect(within(section).getByText('1 篇已評分')).toBeTruthy();
    expect(within(section).getByText('Tighten topic sentence cohesion')).toBeTruthy();
    expect(within(section).queryByText(/較上篇/)).toBeNull();
    expect(within(section).getByText('6.5')).toBeTruthy();
    expect(within(section).getByText('7.5')).toBeTruthy();

    const svg = within(section).getByRole('img', { name: /寫作 Band 趨勢圖：共 1 篇評分/ });
    expect(svg.querySelector('polyline')).toBeNull();
    expect(svg.querySelector('path[data-trend-path="true"]')).toBeNull();

    const circles = Array.from(svg.querySelectorAll('circle'));
    expect(circles.length).toBeGreaterThanOrEqual(1);
    for (const el of svg.querySelectorAll('circle, line, text')) {
      for (const attr of ['cx', 'cy', 'r', 'x', 'y', 'x1', 'y1', 'x2', 'y2']) {
        const val = el.getAttribute(attr);
        if (val !== null) {
          expect(val).not.toContain('NaN');
          expect(Number.isFinite(Number(val))).toBe(true);
        }
      }
    }
  });

  it('parses bare JSON and fenced ielts8-score entries chronologically, plots polyline, and thins X-axis dates', async () => {
    const state = createDefaultAppState('default');
    // Intentionally stored out of chronological order (newest-first mixed)
    state.writings = [
      {
        id: 'w-7',
        date: '2027-02-14',
        topic: 'technology',
        promptTitle: 'AI Regulation',
        targetWordIds: [],
        usedWordIds: [],
        content: 'Essay 7',
        wordCount: 280,
        aiFeedback:
          'Balanced evaluation.\n\n```ielts8-score\n{"tr":7.5,"cc":8.0,"lr":7.5,"gra":8.0,"overall":8.0,"topFix":"Sharpen counter-argument concession"}\n```',
        createdAt: '2027-02-14T11:00:00.000Z',
        updatedAt: '2027-02-14T11:00:00.000Z',
      },
      {
        id: 'w-6',
        date: '2027-02-07',
        topic: 'economy',
        promptTitle: 'Fiscal Policy',
        targetWordIds: [],
        usedWordIds: [],
        content: 'Essay 6',
        wordCount: 270,
        aiFeedback:
          'Gemini copy stripped fences {"tr":7.5,"cc":7.5,"lr":7.5,"gra":7.5,"overall":7.5,"topFix":"Vary passive structures"}',
        createdAt: '2027-02-07T11:00:00.000Z',
        updatedAt: '2027-02-07T11:00:00.000Z',
      },
      {
        id: 'w-1',
        date: '2026-12-06',
        topic: 'argument',
        promptTitle: 'Short-term vs Long-term',
        targetWordIds: [],
        usedWordIds: [],
        content: 'Essay 1',
        wordCount: 250,
        aiFeedback:
          'Baseline review {"tr":6.0,"cc":6.5,"lr":6.0,"gra":6.0,"overall":6.0}',
        createdAt: '2026-12-06T11:00:00.000Z',
        updatedAt: '2026-12-06T11:00:00.000Z',
      },
      {
        id: 'w-3',
        date: '2026-12-20',
        topic: 'education',
        promptTitle: 'University Funding',
        targetWordIds: [],
        usedWordIds: [],
        content: 'Essay 3',
        wordCount: 260,
        aiFeedback:
          '```ielts8-score\n{"tr":6.5,"cc":6.5,"lr":7.0,"gra":6.5,"overall":6.5}\n```',
        createdAt: '2026-12-20T11:00:00.000Z',
        updatedAt: '2026-12-20T11:00:00.000Z',
      },
      {
        id: 'w-2',
        date: '2026-12-13',
        topic: 'urban',
        promptTitle: 'Public Transit',
        targetWordIds: [],
        usedWordIds: [],
        content: 'Essay 2',
        wordCount: 255,
        aiFeedback:
          'Review body {"tr":6.5,"cc":6.0,"lr":6.5,"gra":6.5,"overall":6.5}',
        createdAt: '2026-12-13T11:00:00.000Z',
        updatedAt: '2026-12-13T11:00:00.000Z',
      },
      {
        id: 'w-4',
        date: '2027-01-10',
        topic: 'health',
        promptTitle: 'Preventive Care',
        targetWordIds: [],
        usedWordIds: [],
        content: 'Essay 4',
        wordCount: 268,
        aiFeedback:
          '```ielts8-score\n{"tr":7.0,"cc":7.0,"lr":7.0,"gra":7.0,"overall":7.0}\n```',
        createdAt: '2027-01-10T11:00:00.000Z',
        updatedAt: '2027-01-10T11:00:00.000Z',
      },
      {
        id: 'w-5',
        date: '2027-01-24',
        topic: 'society',
        promptTitle: 'Media Literacy',
        targetWordIds: [],
        usedWordIds: [],
        content: 'Essay 5',
        wordCount: 274,
        aiFeedback:
          'Review body {"tr":7.0,"cc":7.5,"lr":7.0,"gra":7.0,"overall":7.0}',
        createdAt: '2027-01-24T11:00:00.000Z',
        updatedAt: '2027-01-24T11:00:00.000Z',
      },
    ];
    saveLocalState(state);

    render(
      <AppStoreProvider>
        <DashboardView />
      </AppStoreProvider>,
    );

    await flushStoreSync();

    const section = screen.getByRole('region', { name: '寫作 Band 趨勢' });
    expect(within(section).getByText('7 篇已評分')).toBeTruthy();
    expect(within(section).getByText('較上篇 +0.5')).toBeTruthy();
    expect(within(section).getByText('Sharpen counter-argument concession')).toBeTruthy();
    expect(within(section).getByText('區間 6.0–8.0')).toBeTruthy();

    const svg = within(section).getByRole('img', {
      name: /寫作 Band 趨勢圖：共 7 篇評分，由 2026-12-06 Band 6\.0 至 2027-02-14 Band 8\.0/,
    });
    const trendPath = svg.querySelector('path[data-trend-path="true"]');
    expect(trendPath).toBeTruthy();
    const dAttr = trendPath!.getAttribute('d') ?? '';
    expect(dAttr).not.toContain('NaN');
    const coordMatches = Array.from(
      dAttr.matchAll(/[ML]\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g),
    );
    expect(coordMatches).toHaveLength(7);

    let prevX = -Infinity;
    for (const match of coordMatches) {
      const x = Number(match[1]);
      const y = Number(match[2]);
      expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true);
      expect(x).toBeGreaterThan(prevX);
      prevX = x;
    }

    // X-axis date labels should be thinned (< 7 date labels) and preserve first & last
    const allTexts = Array.from(svg.querySelectorAll('text')).map((t) => t.textContent);
    expect(allTexts).toContain('12/06');
    expect(allTexts).toContain('02/14');
    const dateLabels = allTexts.filter((txt) => /^\d{2}\/\d{2}$/.test(txt ?? ''));
    expect(dateLabels.length).toBeLessThan(7);

    // P1 #7: Interactive Band Trend points update header + 4 criteria + topFix + 回到最新
    const pointBtns = within(svg).getAllByRole('button');
    expect(pointBtns).toHaveLength(7);
    const feb07Btn = within(svg).getByRole('button', { name: /2027-02-07 Overall 7\.5/ });
    fireEvent.click(feb07Btn);
    expect(within(section).getByText(/檢視寫作 Overall/)).toBeTruthy();
    expect(within(section).getByText('Vary passive structures')).toBeTruthy();
    expect(within(section).getByText('較上篇 +0.5')).toBeTruthy();

    // Keyboard Enter on oldest point (2026-12-06 Overall 6.0)
    const dec06Btn = within(svg).getByRole('button', { name: /2026-12-06 Overall 6\.0/ });
    fireEvent.keyDown(dec06Btn, { key: 'Enter' });
    expect(within(section).queryByText(/較上篇/)).toBeNull();
    expect(within(section).queryByText('Vary passive structures')).toBeNull();

    // 回到最新 restores latest entry
    fireEvent.click(within(section).getByRole('button', { name: '回到最新' }));
    expect(within(section).getByText(/最新寫作 Overall/)).toBeTruthy();
    expect(within(section).getByText('Sharpen counter-argument concession')).toBeTruthy();
  });

  it('renders Box 1-2 weak word BBC radio monologue section and handles copy + share Gemini handoff', async () => {
    const state = createDefaultAppState('default');
    state.settings.geminiSkillName = 'bbc-ielts-coach';
    const nowIso = new Date().toISOString();

    // 4 mastered Box 5 words (should NOT be selected ahead of 11 weak words)
    for (let i = 0; i < 4; i += 1) {
      state.progress[VOCAB_LIST[i].id] = {
        box: 5,
        nextReviewAt: '2099-01-01T00:00:00.000Z',
        lastReviewedAt: nowIso,
        attempts: 8,
        correctCount: 8,
        wrongCount: 0,
        streak: 8,
        learnedDate: '2026-12-01',
        updatedAt: nowIso,
      };
    }

    // 11 weak Box 1-2 words
    const weakEntries = VOCAB_LIST.slice(10, 21);
    weakEntries.forEach((entry, idx) => {
      state.progress[entry.id] = {
        box: idx % 2 === 0 ? 1 : 2,
        nextReviewAt: '2026-12-01T00:00:00.000Z',
        lastReviewedAt: nowIso,
        attempts: 4,
        correctCount: 1,
        wrongCount: 3,
        streak: 0,
        learnedDate: '2026-12-02',
        updatedAt: nowIso,
      };
    });

    saveLocalState(state);

    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    const shareMock = vi.fn().mockResolvedValue(undefined);
    const openMock = vi.fn().mockReturnValue({});
    const origClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    const origShare = Object.getOwnPropertyDescriptor(navigator, 'share');
    const origCanShare = Object.getOwnPropertyDescriptor(navigator, 'canShare');
    const origTouchPoints = Object.getOwnPropertyDescriptor(navigator, 'maxTouchPoints');
    const origOpen = window.open;

    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });
    // Enable touch + native share before mount to test mobile share button alongside copy
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: shareMock,
    });
    Object.defineProperty(navigator, 'canShare', {
      configurable: true,
      value: vi.fn().mockReturnValue(true),
    });
    Object.defineProperty(navigator, 'maxTouchPoints', {
      configurable: true,
      value: 5,
    });
    window.open = openMock;

    try {
      render(
        <AppStoreProvider>
          <DashboardView />
        </AppStoreProvider>,
      );

      await flushStoreSync();

      const radioSection = screen.getByRole('region', {
        name: '本週弱詞 3 分鐘英式電台獨白',
      });
      expect(within(radioSection).getByText('11')).toBeTruthy();
      expect(within(radioSection).getByText('/bbc-ielts-coach')).toBeTruthy();
      expect(within(radioSection).getByText('本次選取 11 詞 · 已學共 15 詞')).toBeTruthy();

      const wordList = within(radioSection).getByRole('list', {
        name: '本次電台獨白詞彙清單',
      });
      const items = within(wordList).getAllByRole('listitem');
      expect(items).toHaveLength(11);

      for (const weak of weakEntries) {
        expect(within(wordList).getByText(weak.word)).toBeTruthy();
      }
      for (const strong of VOCAB_LIST.slice(0, 4)) {
        expect(within(wordList).queryByText(strong.word)).toBeNull();
      }

      // Copy prompt handoff
      fireEvent.click(
        within(radioSection).getByRole('button', {
          name: '複製電台獨白 Prompt 去 Gemini',
        }),
      );

      await waitFor(() => {
        expect(within(radioSection).getByRole('status').textContent).toContain(
          '已複製電台獨白 Prompt',
        );
      });

      expect(writeTextMock).toHaveBeenCalledTimes(1);
      const copiedPrompt = writeTextMock.mock.calls[0][0] as string;
      expect(copiedPrompt.startsWith('/bbc-ielts-coach\n')).toBe(true);
      expect(copiedPrompt).toContain('Solo British Radio Presenter Monologue');
      expect(copiedPrompt).toContain('NO multi-speaker dialogue tags');
      expect(copiedPrompt).not.toMatch(/\bHost\s*[AB]\b/i);
      for (const weak of weakEntries) {
        expect(copiedPrompt).toContain(weak.word);
      }

      expect(openMock).toHaveBeenCalledWith(
        'https://gemini.google.com/app',
        '_blank',
        'noopener,noreferrer',
      );

      // Native share handoff (touch device)
      fireEvent.click(within(radioSection).getByRole('button', { name: '分享 Prompt' }));

      await waitFor(() => {
        expect(within(radioSection).getByRole('status').textContent).toContain(
          '已開啟分享選單',
        );
      });
      expect(shareMock).toHaveBeenCalledTimes(1);
      expect(shareMock.mock.calls[0][0]).toEqual({
        title: 'IELTS8 本週弱詞英式電台獨白',
        text: copiedPrompt,
      });
    } finally {
      if (origClipboard) {
        Object.defineProperty(navigator, 'clipboard', origClipboard);
      } else {
        delete (navigator as { clipboard?: Clipboard }).clipboard;
      }
      if (origShare) {
        Object.defineProperty(navigator, 'share', origShare);
      } else {
        delete (navigator as { share?: Navigator['share'] }).share;
      }
      if (origCanShare) {
        Object.defineProperty(navigator, 'canShare', origCanShare);
      } else {
        delete (navigator as { canShare?: Navigator['canShare'] }).canShare;
      }
      if (origTouchPoints) {
        Object.defineProperty(navigator, 'maxTouchPoints', origTouchPoints);
      } else {
        delete (navigator as { maxTouchPoints?: number }).maxTouchPoints;
      }
      window.open = origOpen;
    }
  });

  it('hides 分享 Prompt on non-touch desktop, isolates per-button loading so hanging share never locks Copy, omits duplicate 目前連續, and steps heatmap days via >=44px controls', async () => {
    const state = createDefaultAppState('default');
    state.dailyLogs['2026-12-03'] = {
      date: '2026-12-03',
      mode: 'floor2',
      cardsReviewed: 3,
      newWordsLearned: 0,
      correctCount: 3,
      totalAttempts: 3,
      durationSec: 110,
      updatedAt: new Date().toISOString(),
    };
    saveLocalState(state);

    const origShare = Object.getOwnPropertyDescriptor(navigator, 'share');
    const origCanShare = Object.getOwnPropertyDescriptor(navigator, 'canShare');
    const origTouchPoints = Object.getOwnPropertyDescriptor(navigator, 'maxTouchPoints');
    const origClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    const origOpen = window.open;

    try {
      // 1. Desktop (no touch): 分享 Prompt hidden, no duplicate 目前連續, day stepper buttons work
      Object.defineProperty(navigator, 'maxTouchPoints', {
        configurable: true,
        value: 0,
      });
      delete (navigator as { share?: Navigator['share'] }).share;

      const { unmount } = render(
        <AppStoreProvider>
          <DashboardView />
        </AppStoreProvider>,
      );
      await flushStoreSync();

      expect(screen.queryByText('目前連續')).toBeNull();
      expect(screen.queryByRole('button', { name: '分享 Prompt' })).toBeNull();

      // Switch to 2026-12 Beta and use >=44px day stepper controls
      fireEvent.click(screen.getByRole('tab', { name: '2026-12 Beta' }));
      fireEvent.click(screen.getByRole('button', { name: /2026-12-03：2 分鐘保底/ }));
      expect(screen.getByText('2026-12-03')).toBeTruthy();

      const prevDayBtn = screen.getByRole('button', { name: '上一日' });
      const nextDayBtn = screen.getByRole('button', { name: '下一日' });
      expect(prevDayBtn.className).toContain('min-h-11');
      expect(prevDayBtn.className).toContain('min-w-11');
      expect(nextDayBtn.className).toContain('min-h-11');
      expect(nextDayBtn.className).toContain('min-w-11');

      fireEvent.click(nextDayBtn);
      expect(screen.getByText('2026-12-04')).toBeTruthy();
      fireEvent.click(prevDayBtn);
      expect(screen.getByText('2026-12-03')).toBeTruthy();

      unmount();

      // 2. Touch device with hanging navigator.share: ONLY 分享 Prompt spins, Copy stays enabled & works immediately!
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: writeTextMock },
      });
      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: vi.fn(() => new Promise<void>(() => {})),
      });
      Object.defineProperty(navigator, 'canShare', {
        configurable: true,
        value: vi.fn().mockReturnValue(true),
      });
      Object.defineProperty(navigator, 'maxTouchPoints', {
        configurable: true,
        value: 5,
      });
      window.open = vi.fn().mockReturnValue({});

      render(
        <AppStoreProvider>
          <DashboardView />
        </AppStoreProvider>,
      );
      await flushStoreSync();

      const radioSection = screen.getByRole('region', {
        name: '本週弱詞 3 分鐘英式電台獨白',
      });
      const copyBtn = within(radioSection).getByRole('button', {
        name: '複製電台獨白 Prompt 去 Gemini',
      }) as HTMLButtonElement;
      const shareBtn = within(radioSection).getByRole('button', {
        name: '分享 Prompt',
      }) as HTMLButtonElement;

      fireEvent.click(shareBtn);
      expect(shareBtn.getAttribute('aria-busy')).toBe('true');
      expect(copyBtn.getAttribute('aria-busy')).toBeNull();
      expect(copyBtn.disabled).toBe(false);

      // Clicking Copy immediately succeeds and supersedes the hanging share
      fireEvent.click(copyBtn);
      await waitFor(() => {
        expect(within(radioSection).getByRole('status').textContent).toContain(
          '已複製電台獨白 Prompt',
        );
      });
      expect(writeTextMock).toHaveBeenCalledTimes(1);
    } finally {
      if (origShare) {
        Object.defineProperty(navigator, 'share', origShare);
      } else {
        delete (navigator as { share?: Navigator['share'] }).share;
      }
      if (origCanShare) {
        Object.defineProperty(navigator, 'canShare', origCanShare);
      } else {
        delete (navigator as { canShare?: Navigator['canShare'] }).canShare;
      }
      if (origTouchPoints) {
        Object.defineProperty(navigator, 'maxTouchPoints', origTouchPoints);
      } else {
        delete (navigator as { maxTouchPoints?: number }).maxTouchPoints;
      }
      if (origClipboard) {
        Object.defineProperty(navigator, 'clipboard', origClipboard);
      } else {
        delete (navigator as { clipboard?: Clipboard }).clipboard;
      }
      window.open = origOpen;
    }
  });

  it('backfills radio monologue list to 10 starter words when 0 weak words are learned', async () => {
    const state = createDefaultAppState('default');
    saveLocalState(state);

    render(
      <AppStoreProvider>
        <DashboardView />
      </AppStoreProvider>,
    );

    await flushStoreSync();

    const radioSection = screen.getByRole('region', {
      name: '本週弱詞 3 分鐘英式電台獨白',
    });
    expect(within(radioSection).getByText('/ielts8-examiner')).toBeTruthy();
    expect(within(radioSection).getByText('本次選取 10 詞（含精選 Starter 補齊 10 詞）')).toBeTruthy();

    const wordList = within(radioSection).getByRole('list', {
      name: '本次電台獨白詞彙清單',
    });
    expect(within(wordList).getAllByRole('listitem')).toHaveLength(10);
    expect(within(wordList).getAllByText('Starter')).toHaveLength(10);
  });

  it('supports compact 2026-12 monthly calendar navigation, section focus tabs, Leitner CTA, and quarterly spotlight pills', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 14, 10, 0, 0));

    const state = createDefaultAppState('default');
    state.dailyLogs['2026-12-14'] = {
      date: '2026-12-14',
      mode: 'daily10',
      cardsReviewed: 16,
      newWordsLearned: 4,
      correctCount: 14,
      totalAttempts: 16,
      durationSec: 580,
      updatedAt: new Date().toISOString(),
    };
    state.checkins['2027-Q1'] = {
      quarter: '2027-Q1',
      vocabEstimate: 8200,
      unknownPer300: 5,
      listening: 8.5,
      reading: 8.0,
      writing: 7.5,
      speaking: 8.0,
      notes: 'Solid Q1 mock',
      updatedAt: new Date().toISOString(),
    };
    saveLocalState(state);

    const onStartStudy = vi.fn();
    render(
      <AppStoreProvider>
        <DashboardView onStartStudy={onStartStudy} />
      </AppStoreProvider>,
    );

    await flushStoreSync();

    // 1. Compact 2026-12 monthly calendar renders 31 numbered day tiles with horizontal+vertical arrow nav
    const decRegion = screen.getByRole('region', { name: '2026-12 每日溫習打卡熱力圖' });
    const decDayButtons = Array.from(decRegion.querySelectorAll('button'));
    expect(decDayButtons).toHaveLength(31);
    const dec14Btn = screen.getByRole('button', { name: /2026-12-14：10 分鐘完整/ });
    expect(dec14Btn.tabIndex).toBe(0);
    expect(dec14Btn.textContent).toContain('14');

    fireEvent.keyDown(dec14Btn, { key: 'ArrowRight' });
    expect(screen.getByText('2026-12-15')).toBeTruthy();

    fireEvent.keyDown(screen.getByRole('button', { name: /^2026-12-15：/ }), {
      key: 'ArrowDown',
    });
    expect(screen.getByText('2026-12-22')).toBeTruthy();

    // 2. Leitner Retention card calm study CTA triggers daily10 study session
    fireEvent.click(screen.getByRole('button', { name: '開始今日溫習' }));
    expect(onStartStudy).toHaveBeenCalledWith('daily10');

    // 3. Quarterly spotlight defaults to latest recorded quarter (2027 Q1 -> Band 8.0) and switches via pills
    const spotlightGroup = screen.getByRole('group', { name: '快速切換焦點季度' });
    expect(
      within(spotlightGroup).getByRole('button', { name: '2027 Q1' }).getAttribute('aria-pressed'),
    ).toBe('true');
    expect(screen.getByText('已達 Band 8.0 目標')).toBeTruthy();

    fireEvent.click(within(spotlightGroup).getByRole('button', { name: '2026-12' }));
    expect(
      within(spotlightGroup).getByRole('button', { name: '2026-12' }).getAttribute('aria-pressed'),
    ).toBe('true');
    expect(screen.getByText('模考估計總分')).toBeTruthy();

    // 4. Segmented dashboard focus tabs filter cleanly and restore overview
    fireEvent.click(screen.getByRole('tab', { name: '每季模考' }));
    expect(screen.queryByText('執行紀錄')).toBeNull();
    expect(screen.getByText('每季檢視（2026-12 → 2027-Q4）')).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: '寫作電台' }));
    expect(screen.getByText('寫作 Band 趨勢')).toBeTruthy();
    expect(
      screen.getByRole('region', { name: '本週弱詞 3 分鐘英式電台獨白' }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: '總覽' }));
    expect(screen.getByText('執行紀錄')).toBeTruthy();
    expect(screen.getByText('留存掌握')).toBeTruthy();
  });

  it('keeps dashboard motion transitions interruptible across rapid section swaps, GPU scaleX bars, quarter pills, and copy icon feedback', async () => {
    const state = createDefaultAppState('default');
    const nowIso = new Date().toISOString();

    state.progress[VOCAB_LIST[0].id] = {
      box: 5,
      nextReviewAt: nowIso,
      lastReviewedAt: nowIso,
      attempts: 6,
      correctCount: 6,
      wrongCount: 0,
      streak: 6,
      learnedDate: '2026-12-01',
      updatedAt: nowIso,
    };
    state.progress[VOCAB_LIST[1].id] = {
      box: 2,
      nextReviewAt: nowIso,
      lastReviewedAt: nowIso,
      attempts: 3,
      correctCount: 2,
      wrongCount: 1,
      streak: 1,
      learnedDate: '2026-12-02',
      updatedAt: nowIso,
    };
    saveLocalState(state);

    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    const origClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    const origOpen = window.open;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });
    window.open = vi.fn().mockReturnValue({});

    try {
      const { container } = render(
        <AppStoreProvider>
          <DashboardView />
        </AppStoreProvider>,
      );

      await flushStoreSync();

      // 1. GPU scaleX Leitner ladder bars render for populated boxes (Box 5 & Box 2)
      const box5Bar = container.querySelector('[data-box-bar="5"]') as HTMLElement | null;
      const box2Bar = container.querySelector('[data-box-bar="2"]') as HTMLElement | null;
      expect(box5Bar).toBeTruthy();
      expect(box2Bar).toBeTruthy();
      expect(box5Bar!.className).toContain('origin-left');
      expect(box5Bar!.style.transform).toContain('scaleX(');

      // 2. Rapid section switching never leaves stale sections mounted in test env
      fireEvent.click(screen.getByRole('tab', { name: '進度' }));
      fireEvent.click(screen.getByRole('tab', { name: '寫作電台' }));
      fireEvent.click(screen.getByRole('tab', { name: '每季模考' }));
      expect(screen.queryByText('執行紀錄')).toBeNull();
      expect(screen.queryByText('寫作 Band 趨勢')).toBeNull();
      expect(screen.getByText('每季檢視（2026-12 → 2027-Q4）')).toBeTruthy();

      // 3. Quarter spotlight pill moves uniquely and switching inline forms from Q1 -> Q2 stays single & clean
      const spotlightGroup = screen.getByRole('group', { name: '快速切換焦點季度' });
      expect(spotlightGroup.querySelectorAll('[data-quarter-pill="active"]')).toHaveLength(1);
      fireEvent.click(within(spotlightGroup).getByRole('button', { name: '2027 Q2' }));
      expect(spotlightGroup.querySelectorAll('[data-quarter-pill="active"]')).toHaveLength(1);
      expect(container.querySelector('[data-band-stamp="true"]')).toBeTruthy();

      const recordButtons = screen.getAllByRole('button', { name: '記錄' });
      fireEvent.click(recordButtons[0]); // open 2026-12 editor
      expect(container.querySelectorAll('form')).toHaveLength(1);
      fireEvent.click(screen.getAllByRole('button', { name: '記錄' })[0]); // directly switch to next quarter editor
      expect(container.querySelectorAll('form')).toHaveLength(1);

      // 4. Switch to 寫作電台 and confirm Copy <-> Check feedback icon updates on handoff
      fireEvent.click(screen.getByRole('tab', { name: '寫作電台' }));
      const radioSection = screen.getByRole('region', {
        name: '本週弱詞 3 分鐘英式電台獨白',
      });
      expect(radioSection.querySelector('[data-radio-icon="copy"]')).toBeTruthy();
      fireEvent.click(
        within(radioSection).getByRole('button', {
          name: '複製電台獨白 Prompt 去 Gemini',
        }),
      );
      await waitFor(() => {
        expect(radioSection.querySelector('[data-radio-icon="check"]')).toBeTruthy();
      });
    } finally {
      if (origClipboard) {
        Object.defineProperty(navigator, 'clipboard', origClipboard);
      } else {
        delete (navigator as { clipboard?: Clipboard }).clipboard;
      }
      window.open = origOpen;
    }
  });

  it('delivers v2 living analytics: rolling KPIs with vellum sheen, Q1 ProgressRing, heatmap focus ring + SFX, trend halo, and copy/checkin SparkleBursts', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date(2026, 11, 14, 10, 0, 0));

    const state = createDefaultAppState('default');
    const nowIso = new Date().toISOString();

    state.dailyLogs['2026-12-13'] = {
      date: '2026-12-13',
      mode: 'floor2',
      cardsReviewed: 6,
      newWordsLearned: 1,
      correctCount: 5,
      totalAttempts: 6,
      durationSec: 120,
      updatedAt: nowIso,
    };
    state.dailyLogs['2026-12-14'] = {
      date: '2026-12-14',
      mode: 'daily10',
      cardsReviewed: 18,
      newWordsLearned: 4,
      correctCount: 16,
      totalAttempts: 18,
      durationSec: 580,
      updatedAt: nowIso,
    };

    // 50 mature Box 5 words -> 20% of Q1 250 target, plus 5 Box 2 words
    for (let i = 0; i < 50; i += 1) {
      state.progress[VOCAB_LIST[i].id] = {
        box: 5,
        nextReviewAt: '2099-01-01T00:00:00.000Z',
        lastReviewedAt: nowIso,
        attempts: 6,
        correctCount: 6,
        wrongCount: 0,
        streak: 6,
        learnedDate: '2026-12-01',
        updatedAt: nowIso,
      };
    }
    for (let i = 50; i < 55; i += 1) {
      state.progress[VOCAB_LIST[i].id] = {
        box: 2,
        nextReviewAt: nowIso,
        lastReviewedAt: nowIso,
        attempts: 3,
        correctCount: 1,
        wrongCount: 2,
        streak: 0,
        learnedDate: '2026-12-10',
        updatedAt: nowIso,
      };
    }

    state.writings = [
      {
        id: 'w-v2-1',
        date: '2026-12-07',
        topic: 'environment',
        promptTitle: 'Urban Forestry',
        targetWordIds: [],
        usedWordIds: [],
        content: 'Essay A',
        wordCount: 260,
        aiFeedback:
          '```ielts8-score\n{"tr":7.0,"cc":7.0,"lr":7.5,"gra":7.0,"overall":7.0,"topFix":"Expand policy tradeoffs"}\n```',
        createdAt: '2026-12-07T09:00:00.000Z',
        updatedAt: '2026-12-07T09:00:00.000Z',
      },
      {
        id: 'w-v2-2',
        date: '2026-12-14',
        topic: 'technology',
        promptTitle: 'AI Governance',
        targetWordIds: [],
        usedWordIds: [],
        content: 'Essay B',
        wordCount: 280,
        aiFeedback:
          '```ielts8-score\n{"tr":7.5,"cc":8.0,"lr":7.5,"gra":8.0,"overall":8.0,"topFix":"Refine conclusion scope"}\n```',
        createdAt: '2026-12-14T09:00:00.000Z',
        updatedAt: '2026-12-14T09:00:00.000Z',
      },
    ];

    state.checkins['2027-Q1'] = {
      quarter: '2027-Q1',
      listening: 7.5,
      reading: 8.0,
      writing: 7.5,
      speaking: 7.5,
      notes: 'Baseline Q1',
      updatedAt: nowIso,
    };

    saveLocalState(state);

    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    const origClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    const origOpen = window.open;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });
    window.open = vi.fn().mockReturnValue({});

    try {
      const { container } = render(
        <AppStoreProvider>
          <DashboardView />
        </AppStoreProvider>,
      );

      await flushStoreSync();

      // 1. All 4 top KPI cards have .ui-vellum-sheen and rolling AnimatedNumber values
      const kpiRegion = screen.getByRole('region', { name: '核心學習指標總覽' });
      const sheenCards = kpiRegion.querySelectorAll('.ui-vellum-sheen');
      expect(sheenCards).toHaveLength(4);
      const kpiAnimatedNums = kpiRegion.querySelectorAll('[data-animated-number="true"]');
      expect(kpiAnimatedNums.length).toBeGreaterThanOrEqual(4);
      expect(within(kpiRegion).getByText('50')).toBeTruthy();
      expect(within(kpiRegion).getByText('88%')).toBeTruthy();

      // Section tab switch triggers playSwitch() only when switching to a different tab
      const switchSpy = vi.mocked(soundFx.playSwitch);
      const tapSpy = vi.mocked(soundFx.playTap);
      const sparkleSpy = vi.mocked(soundFx.playSparkle);

      fireEvent.click(screen.getByRole('tab', { name: '總覽' }));
      expect(switchSpy).toHaveBeenCalledTimes(0);
      fireEvent.click(screen.getByRole('tab', { name: '進度' }));
      expect(switchSpy).toHaveBeenCalledTimes(1);
      fireEvent.click(screen.getByRole('tab', { name: '總覽' }));
      expect(switchSpy).toHaveBeenCalledTimes(2);

      // 2. RetentionCard renders Q1 ProgressRing (20%) + shimmering Box scaleX bars + AnimatedNumber box counts
      const q1Ring = screen.getByRole('progressbar', { name: 'Q1 目標 250 進度' });
      expect(q1Ring.getAttribute('data-progress-ring')).toBe('true');
      expect(q1Ring.getAttribute('data-progress')).toBe('20');
      expect(within(q1Ring).getByText('20%')).toBeTruthy();
      expect(q1Ring.querySelector('[data-animated-number="true"]')).toBeTruthy();
      expect(container.querySelector('[data-box-shimmer="5"]')).toBeTruthy();
      expect(container.querySelector('[data-box-shimmer="2"]')).toBeTruthy();

      // 3. HeatmapCard: 1 pine spring focus ring, playTap on cell click/keyboard/step, playSwitch on year toggle
      expect(container.querySelectorAll('[data-heatmap-focus-ring="true"]')).toHaveLength(1);
      fireEvent.click(screen.getByRole('button', { name: /2026-12-13：2 分鐘保底/ }));
      expect(tapSpy).toHaveBeenCalledTimes(1);
      fireEvent.keyDown(screen.getByRole('button', { name: /^2026-12-13：/ }), {
        key: 'ArrowRight',
      });
      expect(tapSpy).toHaveBeenCalledTimes(2);
      fireEvent.click(screen.getByRole('button', { name: '上一日' }));
      expect(tapSpy).toHaveBeenCalledTimes(3);

      fireEvent.click(screen.getByRole('tab', { name: '2027 全年' }));
      expect(switchSpy).toHaveBeenCalledTimes(3);
      const yearRegion = screen.getByRole('region', { name: '2027 每日溫習打卡熱力圖' });
      expect(yearRegion.querySelectorAll('button')).toHaveLength(365);
      expect(yearRegion.querySelectorAll('[data-heatmap-focus-ring="true"]')).toHaveLength(1);

      // 4. WritingTrendCard: pulsing halo with motion-reduce:animate-none, playTap + rolling AnimatedNumber on point switch
      const trendSection = screen.getByRole('region', { name: '寫作 Band 趨勢' });
      const trendHalos = trendSection.querySelectorAll('[data-trend-halo="true"]');
      expect(trendHalos).toHaveLength(1);
      expect(trendHalos[0].getAttribute('class')).toContain('motion-reduce:animate-none');
      expect(trendSection.querySelector('path[data-trend-path="true"]')).toBeTruthy();
      expect(trendSection.querySelectorAll('[data-animated-number="true"]').length).toBeGreaterThanOrEqual(5);

      const tapCountBeforeTrend = tapSpy.mock.calls.length;
      fireEvent.click(within(trendSection).getByRole('button', { name: /2026-12-07 Overall 7\.0/ }));
      expect(tapSpy).toHaveBeenCalledTimes(tapCountBeforeTrend + 1);
      expect(trendSection.querySelectorAll('[data-trend-halo="true"]')).toHaveLength(1);
      expect(within(trendSection).getByText('Expand policy tradeoffs')).toBeTruthy();
      fireEvent.click(within(trendSection).getByRole('button', { name: '回到最新' }));
      expect(tapSpy).toHaveBeenCalledTimes(tapCountBeforeTrend + 2);

      // 5. WeakWordsRadioCard: copy success fires playSparkle() + pine SparkleBurst
      const radioSection = screen.getByRole('region', {
        name: '本週弱詞 3 分鐘英式電台獨白',
      });
      expect(radioSection.querySelector('[data-sparkle-burst="true"]')).toBeNull();
      fireEvent.click(
        within(radioSection).getByRole('button', {
          name: '複製電台獨白 Prompt 去 Gemini',
        }),
      );
      await waitFor(() => {
        expect(sparkleSpy).toHaveBeenCalledTimes(1);
      });
      const pineBurst = radioSection.querySelector('[data-sparkle-burst="true"]');
      expect(pineBurst).toBeTruthy();
      expect(pineBurst!.getAttribute('data-tone')).toBe('pine');

      // 6. QuarterlyCheckinsCard: quarter pill triggers playSwitch(), Overall Band stamp uses AnimatedNumber, valid save fires gold SparkleBurst + playSparkle()
      const spotlightGroup = screen.getByRole('group', { name: '快速切換焦點季度' });
      const stampEl = container.querySelector('[data-band-stamp="true"]') as HTMLElement;
      expect(stampEl).toBeTruthy();
      expect(stampEl.querySelector('[data-animated-number="true"]')?.textContent).toBe('7.5');

      const switchCountBeforePill = switchSpy.mock.calls.length;
      fireEvent.click(within(spotlightGroup).getByRole('button', { name: '2027 Q2' }));
      expect(switchSpy).toHaveBeenCalledTimes(switchCountBeforePill + 1);

      // Open 2026-12 form, test invalid input does NOT trigger sparkle, then valid save triggers gold SparkleBurst + playSparkle()
      fireEvent.click(screen.getAllByRole('button', { name: '記錄' })[0]);
      const form = screen.getByRole('button', { name: '儲存' }).closest('form')!;
      fireEvent.change(screen.getByLabelText('Listening'), { target: { value: '9.5' } });
      fireEvent.submit(form);
      expect(sparkleSpy).toHaveBeenCalledTimes(1);

      fireEvent.change(screen.getByLabelText('Listening'), { target: { value: '8.0' } });
      fireEvent.change(screen.getByLabelText('Reading'), { target: { value: '8.5' } });
      fireEvent.change(screen.getByLabelText('Writing'), { target: { value: '7.5' } });
      fireEvent.change(screen.getByLabelText('Speaking'), { target: { value: '8.0' } });
      fireEvent.submit(form);

      expect(sparkleSpy).toHaveBeenCalledTimes(2);
      const goldBurst = container.querySelector('[data-sparkle-burst="true"][data-tone="gold"]');
      expect(goldBurst).toBeTruthy();
      expect(stampEl.querySelector('[data-animated-number="true"]')?.textContent).toBe('8.0');
    } finally {
      if (origClipboard) {
        Object.defineProperty(navigator, 'clipboard', origClipboard);
      } else {
        delete (navigator as { clipboard?: Clipboard }).clipboard;
      }
      window.open = origOpen;
    }
  });

  it('enforces Mobbin layout audit contracts: visible tracks, single heatmap ring, fixed stepper, flat 5-col checkins, KPI baseline, stable Bento order, and radio/trend structure', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 14, 10, 0, 0));

    const state = createDefaultAppState('default');
    const nowIso = new Date().toISOString();
    state.dailyLogs['2026-12-14'] = {
      date: '2026-12-14',
      mode: 'floor2',
      cardsReviewed: 3,
      newWordsLearned: 0,
      correctCount: 0,
      totalAttempts: 3,
      durationSec: 120,
      updatedAt: nowIso,
    };
    state.writings = [
      {
        id: 'w-a09-1',
        date: '2026-12-07',
        topic: 'environment',
        promptTitle: 'Carbon Tax',
        targetWordIds: [],
        usedWordIds: [],
        content: 'Essay 1',
        wordCount: 250,
        aiFeedback: '```ielts8-score\n{"tr":7.0,"cc":7.0,"lr":7.0,"gra":7.0,"overall":7.0}\n```',
        createdAt: '2026-12-07T09:00:00.000Z',
        updatedAt: '2026-12-07T09:00:00.000Z',
      },
      {
        id: 'w-a09-2',
        date: '2026-12-14',
        topic: 'technology',
        promptTitle: 'AI Safety',
        targetWordIds: [],
        usedWordIds: [],
        content: 'Essay 2',
        wordCount: 270,
        aiFeedback: '```ielts8-score\n{"tr":7.5,"cc":7.5,"lr":8.0,"gra":7.5,"overall":7.5}\n```',
        createdAt: '2026-12-14T09:00:00.000Z',
        updatedAt: '2026-12-14T09:00:00.000Z',
      },
    ];
    state.checkins['2026-12'] = {
      quarter: '2026-12',
      vocabEstimate: 7800,
      unknownPer300: 7,
      listening: 7.5,
      reading: 8.0,
      writing: 7.5,
      speaking: 7.5,
      notes: 'Beta baseline',
      updatedAt: nowIso,
    };
    saveLocalState(state);

    const { container } = render(
      <AppStoreProvider>
        <DashboardView />
      </AppStoreProvider>,
    );

    await flushStoreSync();

    // SH-1 & A-03: Every linear ProgressBar uses visible bg-hairline-default track (never invisible bg-paper-recessed)
    const linearProgressBars = Array.from(
      container.querySelectorAll('[role="progressbar"]:not([data-progress-ring="true"])'),
    );
    expect(linearProgressBars.length).toBeGreaterThanOrEqual(4);
    for (const bar of linearProgressBars) {
      expect(bar.className).toContain('bg-hairline-default');
      expect(bar.className).not.toContain('bg-paper-recessed');
    }

    // A-01: Selecting a non-today date (2026-12-08) leaves strictly 1 focus ring and 0 ring-1/ring-2 on Today
    const decRegion = screen.getByRole('region', { name: '2026-12 每日溫習打卡熱力圖' });
    const dec08Btn = screen.getByRole('button', { name: /^2026-12-08：/ });
    const dec14TodayBtn = screen.getByRole('button', { name: /^2026-12-14：/ });
    fireEvent.click(dec08Btn);

    expect(decRegion.querySelectorAll('[data-heatmap-focus-ring="true"]')).toHaveLength(1);
    expect(dec08Btn.querySelector('[data-heatmap-focus-ring="true"]')).toBeTruthy();
    expect(dec14TodayBtn.querySelector('[data-heatmap-focus-ring="true"]')).toBeNull();
    expect(dec14TodayBtn.className).not.toMatch(/\bring-[12]\b/);
    const todayDot = dec14TodayBtn.querySelector('[data-heatmap-today-dot="true"]') as HTMLElement | null;
    expect(todayDot).toBeTruthy();
    expect(todayDot!.className).toContain('size-1.5');

    // A-02: Fixed full-width stepper grid with single-line min-h-11 capsule
    const stepper = container.querySelector('[data-heatmap-stepper="true"]') as HTMLElement;
    expect(stepper).toBeTruthy();
    expect(stepper.className).toContain('grid-cols-[auto_minmax(0,1fr)_auto]');
    expect(stepper.className).toContain('w-full');

    // A-08: Heatmap summary right column aligns top (justify-start, no justify-center)
    const longestHeading = screen.getByText('最長連續');
    const longestCol = longestHeading.closest('div')?.parentElement as HTMLElement;
    expect(longestCol.className).toContain('justify-start');
    expect(longestCol.className).not.toContain('justify-center');

    // A-05: Top 4 KPI cards drop justify-between for top-aligned horizontal baseline
    const kpiRegion = screen.getByRole('region', { name: '核心學習指標總覽' });
    const kpiCards = Array.from(kpiRegion.children) as HTMLElement[];
    expect(kpiCards).toHaveLength(4);
    for (const card of kpiCards) {
      expect(card.className).not.toContain('justify-between');
    }

    // A-06: Switching to 2027 never shuffles Bento order via order-3 / order-4
    fireEvent.click(screen.getByRole('tab', { name: '2027 全年' }));
    const bentoGrid = screen.getByText('執行紀錄').closest('section')?.parentElement as HTMLElement;
    const bentoSections = Array.from(bentoGrid.children) as HTMLElement[];
    expect(bentoSections).toHaveLength(4);
    for (const sec of bentoSections) {
      expect(sec.className).not.toMatch(/\border-[1-4]\b/);
    }

    // A-07: WeakWordsRadioCard header uses sm:flex-nowrap + flex-1 min-w-0
    const radioSection = screen.getByRole('region', { name: '本週弱詞 3 分鐘英式電台獨白' });
    const radioHeader = within(radioSection).getByRole('heading', { level: 2 }).parentElement as HTMLElement;
    expect(radioHeader.className).toContain('flex-1');
    expect(radioHeader.className).toContain('min-w-0');
    expect(radioHeader.parentElement!.className).toContain('sm:flex-nowrap');

    // A-09: WritingTrendCard criteria uses single-layer divide-x strip without nested bg-paper-surface sub-cards
    const criteriaStrip = container.querySelector('[data-writing-criteria-strip="true"]') as HTMLElement;
    expect(criteriaStrip).toBeTruthy();
    expect(criteriaStrip.className).toContain('divide-x');
    expect(criteriaStrip.querySelector('.bg-paper-surface')).toBeNull();

    // A-04: QuarterlyCheckinsCard flat 2-layer 5-col equal-height grid + independent metadata row + responsive clear bar
    const metricsGrid = container.querySelector('[data-quarterly-metrics-grid="true"]') as HTMLElement;
    expect(metricsGrid).toBeTruthy();
    expect(metricsGrid.className).toContain('sm:grid-cols-5');
    expect(metricsGrid.className).toContain('items-stretch');
    expect(metricsGrid.children).toHaveLength(5);

    const metaRow = container.querySelector('[data-quarterly-meta-row="true"]') as HTMLElement;
    expect(metaRow).toBeTruthy();
    expect(metaRow.className).toContain('border-t');
    expect(within(metaRow).getByText(/詞彙量估算：7,800/)).toBeTruthy();
    expect(within(metaRow).getByText(/300 字生字：7 \/ 300/)).toBeTruthy();

    // Spotlight quick edit button opens 2026-12 editor and clear confirm alert stacks on mobile
    fireEvent.click(within(metaRow).getByRole('button', { name: '編輯 2026-12' }));
    fireEvent.click(screen.getByRole('button', { name: '清除' }));
    const confirmAlert = screen.getByRole('alert');
    expect(confirmAlert.className).toContain('flex-col');
    expect(confirmAlert.className).toContain('sm:flex-row');
  });

  it('protects the 300-core denominator on DashboardView & RetentionCard while displaying harvested and pending counts', async () => {
    const nowIso = new Date().toISOString();
    const mockHarvested: HarvestedVocabEntry = {
      id: 'h888',
      word: 'sterile',
      acceptedForms: ['sterile'],
      ipa: '/ˈster.aɪl/',
      pos: 'adj',
      band: '8.0',
      topic: 'health',
      isUniversal: false,
      zhMeaning: '無菌的；貧瘠的',
      upgradeFrom: 'empty → sterile',
      collocations: ['sterile debate'],
      paraphrases: ['unproductive'],
      wordFamily: { noun: 'sterility' },
      exampleSentence: 'The debate remained sterile.',
      clozeSentence: 'The debate remained ______.',
      clozeAnswer: 'sterile',
      distractors: ['robust', 'viable', 'tangible'],
      ieltsTip: '形容毫無成果的討論。',
      source: 'harvested',
    };

    VOCAB_LIST.push(mockHarvested);
    try {
      const state = createDefaultAppState('default');
      // 1 mastered core word + 1 mastered harvested word -> coreMatureCount=1, matureCount=2, coreVocabCount=300, totalVocabCount=301
      state.progress[VOCAB_LIST[0].id] = {
        box: 5,
        nextReviewAt: '2099-01-01T00:00:00.000Z',
        lastReviewedAt: nowIso,
        attempts: 6,
        correctCount: 6,
        wrongCount: 0,
        streak: 6,
        learnedDate: '2026-12-01',
        updatedAt: nowIso,
      };
      state.progress[mockHarvested.id] = {
        box: 5,
        nextReviewAt: '2099-01-01T00:00:00.000Z',
        lastReviewedAt: nowIso,
        attempts: 6,
        correctCount: 6,
        wrongCount: 0,
        streak: 6,
        learnedDate: '2026-12-10',
        updatedAt: nowIso,
      };
      state.harvestedWords = {
        myopic: {
          lemma: 'myopic',
          surfaceWord: 'myopic',
          sourceSentence: 'Myopic policy hurts future generations.',
          status: 'pending',
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        ubiquitous: {
          lemma: 'ubiquitous',
          surfaceWord: 'ubiquitous',
          sourceSentence: 'Sensors are ubiquitous in smart cities.',
          status: 'pending',
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        obsolete: {
          lemma: 'obsolete',
          surfaceWord: 'obsolete',
          sourceSentence: 'Legacy hardware is obsolete.',
          status: 'dismissed',
          createdAt: nowIso,
          updatedAt: nowIso,
        },
      };
      saveLocalState(state);

      const { unmount } = render(
        <AppStoreProvider>
          <DashboardView />
        </AppStoreProvider>,
      );
      await flushStoreSync();

      // Top KPI card strictly uses coreMatureCount (1) / coreVocabCount (300)
      const kpiRegion = screen.getByRole('region', { name: '核心學習指標總覽' });
      const box5Card = within(kpiRegion).getByText('Box 5 熟字').closest('div')!;
      expect(within(box5Card).getByText('1')).toBeTruthy();
      expect(within(box5Card).getByText('/ 300')).toBeTruthy();
      expect(within(box5Card).queryByText('/ 301')).toBeNull();

      // RetentionCard protects 詞庫 300 & Q1 目標 250 using core metrics while surfacing harvested + pending summary
      const retentionSection = screen.getByText('留存掌握').closest('section')!;
      expect(within(retentionSection).getByText('詞庫 300')).toBeTruthy();
      expect(within(retentionSection).queryByText('詞庫 301')).toBeNull();
      const corpusProgress = within(retentionSection).getByRole('progressbar', {
        name: '詞庫 300',
      });
      expect(corpusProgress.getAttribute('aria-valuenow')).toBe('1');
      expect(corpusProgress.getAttribute('aria-valuemax')).toBe('300');

      const harvestSummary = retentionSection.querySelector(
        '[data-harvest-progress-summary="true"]',
      ) as HTMLElement | null;
      expect(harvestSummary).not.toBeNull();
      expect(harvestSummary?.textContent).toContain('+1 自收詞（熟字 1）');
      expect(harvestSummary?.textContent).toContain('待生成 2 詞');

      // Also verify direct RetentionCard calculation when harvested mature words would shift Q1 %
      unmount();
      const syntheticKpi: KpiMetrics = {
        currentStreak: 3,
        longestStreak: 5,
        checkedInDays2027: 10,
        checkedInDays2026Beta: 5,
        checkedInDaysTotal: 15,
        year2027Goal: 300,
        matureCount: 45,
        learningCount: 20,
        requeuedCount: 2,
        unseenCount: 238,
        totalVocabCount: 305,
        coreVocabCount: 300,
        coreMatureCount: 40,
        harvestedVocabCount: 5,
        harvestedMatureCount: 5,
        rolling7dCorrect: 18,
        rolling7dAttempts: 20,
        rolling7dAccuracy: 0.9,
        rolling7dAccuracyPercent: 90,
        accuracyHealth: 'optimal',
        weeklyUsedWordsCount: 4,
        weeklyUsedWordsGoal: 5,
        yearlyUsedWordsCount: 20,
        usedWords2027Count: 20,
        yearlyUsedWordsGoal: 250,
      };
      const { container: cardContainer } = render(
        <RetentionCard
          kpi={syntheticKpi}
          boxCounts={{ 0: 2, 1: 5, 2: 5, 3: 5, 4: 5, 5: 45 }}
          unseenCount={238}
          totalVocabCount={305}
          pendingHarvestedCount={3}
        />,
      );
      // 40 / 250 = 16% (NOT 45 / 250 = 18%)
      const q1Ring = within(cardContainer).getByRole('progressbar', {
        name: 'Q1 目標 250 進度',
      });
      expect(q1Ring.getAttribute('data-progress')).toBe('16');
      expect(within(cardContainer).getByText('尚餘 210 詞進入 Box 5')).toBeTruthy();
      expect(
        cardContainer.querySelector('[data-harvest-progress-summary="true"]')?.textContent,
      ).toBe('+5 自收詞（熟字 5） · 待生成 3 詞');
    } finally {
      VOCAB_LIST.pop();
    }
  });
});
