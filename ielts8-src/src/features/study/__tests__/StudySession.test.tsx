import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AppStoreProvider } from '../../../context/AppStore';
import {
  createDefaultAppState,
  formatLocalDate,
  loadLocalState,
  saveLocalState,
} from '../../../lib/storage';
import { setSupabaseClientOverride } from '../../../lib/supabaseSync';
import { VOCAB_BY_ID, VOCAB_LIST } from '../../../data/vocab';
import { StudySession } from '../StudySession';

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

describe('StudySession', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    setSupabaseClientOverride(createOfflineSupabaseMock());
  });

  afterEach(() => {
    cleanup();
    setSupabaseClientOverride(null);
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('completes a 2-minute floor session, re-queues an Again card once, and persists completion', async () => {
    const onExit = vi.fn();
    const onNavigateDashboard = vi.fn();
    const onToast = vi.fn();

    render(
      <AppStoreProvider>
        <StudySession
          mode="floor2"
          onExit={onExit}
          onNavigateDashboard={onNavigateDashboard}
          onToast={onToast}
        />
      </AppStoreProvider>
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText('1 / 3')).toBeTruthy();
    expect(screen.getByText('普通字 → Band 8 升級')).toBeTruthy();

    // Card 1: Learn -> MCQ -> choose wrong or right -> grade Again (triggers single re-queue!)
    fireEvent.click(screen.getByRole('button', { name: '記低咗，測試一下' }));
    const firstMcqButtons = screen
      .getByRole('group', { name: '選擇填入空格嘅詞彙' })
      .querySelectorAll('button');
    expect(firstMcqButtons).toHaveLength(4);
    fireEvent.click(firstMcqButtons[0]);

    fireEvent.click(screen.getByRole('button', { name: /重溫/ }));
    expect(onToast).toHaveBeenCalled();
    // Queue expanded from 3 to 4
    expect(screen.getByText('2 / 4')).toBeTruthy();

    // Cards 2, 3, and re-queued card 4: grade Good
    for (let step = 0; step < 3; step += 1) {
      fireEvent.click(screen.getByRole('button', { name: '記低咗，測試一下' }));
      const group = screen.getByRole('group', { name: '選擇填入空格嘅詞彙' });
      const firstOption = group.querySelector('button');
      expect(firstOption).toBeTruthy();
      fireEvent.click(firstOption!);
      if (step === 2) {
        // Re-queued card can also be graded Again without infinite re-queue
        fireEvent.click(screen.getByRole('button', { name: /重溫/ }));
      } else {
        fireEvent.click(screen.getByRole('button', { name: /識晒/ }));
      }
    }

    expect(screen.getByText('2 分鐘保底打卡完成')).toBeTruthy();
    expect(screen.getByText('今日訓練已安全紀錄')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '返回今日主頁' }));
    await act(async () => {
      await Promise.resolve();
    });
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it('supports Box 1-2 cloze_guided with progressive letter hints and Box 3-5 cloze_audio_type', async () => {
    const state = createDefaultAppState('default');
    const pastIso = new Date(Date.now() - 86_400_000).toISOString();

    const guidedEntry = VOCAB_LIST[0];
    const audioEntry = VOCAB_LIST[1];
    const thirdEntry = VOCAB_LIST[2];

    state.progress[guidedEntry.id] = {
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
    state.progress[audioEntry.id] = {
      box: 3,
      nextReviewAt: pastIso,
      lastReviewedAt: pastIso,
      attempts: 3,
      correctCount: 3,
      wrongCount: 0,
      streak: 3,
      learnedDate: '2026-12-01',
      updatedAt: pastIso,
    };
    state.progress[thirdEntry.id] = {
      box: 2,
      nextReviewAt: pastIso,
      lastReviewedAt: pastIso,
      attempts: 2,
      correctCount: 2,
      wrongCount: 0,
      streak: 2,
      learnedDate: '2026-12-03',
      updatedAt: pastIso,
    };
    saveLocalState(state);

    render(
      <AppStoreProvider>
        <StudySession
          mode="floor2"
          onExit={vi.fn()}
          onNavigateDashboard={vi.fn()}
        />
      </AppStoreProvider>
    );
    await act(async () => {
      await Promise.resolve();
    });

    // Card 1: guidedEntry (Box 1 -> cloze_guided)
    expect(screen.getByText('語境引導填空')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '提示多一個字母' }));
    const guidedInput = screen.getByLabelText(/輸入空格詞彙/);
    fireEvent.change(guidedInput, { target: { value: guidedEntry.clozeAnswer } });
    fireEvent.click(screen.getByRole('button', { name: '檢查答案' }));
    expect(screen.getByText(/完全正確/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /識晒/ }));

    // Card 2: thirdEntry (Box 2 -> cloze_guided)
    expect(screen.getByText('語境引導填空')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '直接睇答案' }));
    expect(screen.getByText(/已顯示標準答案/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /有啲難/ }));

    // Card 3: audioEntry (Box 3 -> cloze_audio_type)
    expect(screen.getByText('語音聽寫與主動回憶')).toBeTruthy();
    const audioInput = screen.getByLabelText(/主動串字輸入/);
    fireEvent.change(audioInput, { target: { value: audioEntry.clozeAnswer } });
    fireEvent.click(screen.getByRole('button', { name: '檢查答案' }));
    expect(screen.getByText(/完全正確/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /識晒/ }));
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText('今日訓練已安全紀錄')).toBeTruthy();
  });

  it('guards early exit when cards are reviewed or draft typed, and banks floor2 on save-and-exit after >=3 cards', async () => {
    const onExit = vi.fn();
    const onToast = vi.fn();

    render(
      <AppStoreProvider>
        <StudySession
          mode="daily10"
          onExit={onExit}
          onNavigateDashboard={vi.fn()}
          onToast={onToast}
        />
      </AppStoreProvider>
    );
    await act(async () => {
      await Promise.resolve();
    });

    // Heading hierarchy & scroll reset check
    expect(screen.getByRole('heading', { level: 1, name: '詞彙學習訓練' })).toBeTruthy();

    // Complete 3 cards out of daily10 (4 cards), then tap 離開
    for (let i = 0; i < 3; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: '記低咗，測試一下' }));
      const group = screen.getByRole('group', { name: '選擇填入空格嘅詞彙' });
      const firstOption = group.querySelector('button')!;
      fireEvent.click(firstOption);
      fireEvent.click(screen.getByRole('button', { name: /識晒/ }));
    }

    fireEvent.click(screen.getByRole('button', { name: '離開' }));
    expect(onExit).not.toHaveBeenCalled();
    expect(screen.getByText(/已完成 3 張卡，確定結束今輪/)).toBeTruthy();

    // Cancel exit first
    fireEvent.click(screen.getByRole('button', { name: '繼續' }));
    expect(screen.queryByText(/確定結束今輪/)).toBeNull();
    expect(onExit).not.toHaveBeenCalled();

    // Confirm save & exit -> banks floor2 dailyLog
    fireEvent.click(screen.getByRole('button', { name: '離開' }));
    fireEvent.click(screen.getByRole('button', { name: '儲存並離開' }));
    await act(async () => {
      await Promise.resolve();
    });
    expect(onExit).toHaveBeenCalledTimes(1);

    const saved = loadLocalState('default');
    const todayLog = saved.dailyLogs[formatLocalDate()];
    expect(todayLog).toBeTruthy();
    expect(todayLog?.mode).toBe('floor2');
    expect(todayLog?.cardsReviewed).toBe(3);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
  });

  it('speaks resolved clozeSentence on Box 3-5 dictation, separates multi-word guided masks, supports Alt+H/Alt+R/Esc, spelling diff, and Box 4->5 graduation celebration', async () => {
    const spokenTexts: string[] = [];
    class FakeUtterance {
      text: string;
      lang = '';
      rate = 1;
      voice: unknown = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [],
      cancel: vi.fn(),
      resume: vi.fn(),
      speak: vi.fn((u: FakeUtterance) => {
        spokenTexts.push(u.text);
        u.onend?.();
      }),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });

    const state = createDefaultAppState('default');
    const nowMs = Date.now();
    const stemEntry = VOCAB_BY_ID['v043']; // stem from -> stems from
    const undermineEntry = VOCAB_BY_ID['v003']; // undermine -> undermining
    const aggravateEntry = VOCAB_BY_ID['v009']; // aggravate -> aggravates

    state.progress[stemEntry.id] = {
      box: 1,
      nextReviewAt: new Date(nowMs - 5 * 86_400_000).toISOString(),
      lastReviewedAt: new Date(nowMs - 7 * 86_400_000).toISOString(),
      attempts: 1,
      correctCount: 1,
      wrongCount: 0,
      streak: 1,
      learnedDate: '2026-11-20',
      updatedAt: new Date(nowMs - 7 * 86_400_000).toISOString(),
    };
    state.progress[undermineEntry.id] = {
      box: 4,
      nextReviewAt: new Date(nowMs - 4 * 86_400_000).toISOString(),
      lastReviewedAt: new Date(nowMs - 10 * 86_400_000).toISOString(),
      attempts: 4,
      correctCount: 4,
      wrongCount: 0,
      streak: 4,
      learnedDate: '2026-11-15',
      updatedAt: new Date(nowMs - 10 * 86_400_000).toISOString(),
    };
    state.progress[aggravateEntry.id] = {
      box: 4,
      nextReviewAt: new Date(nowMs - 3 * 86_400_000).toISOString(),
      lastReviewedAt: new Date(nowMs - 10 * 86_400_000).toISOString(),
      attempts: 4,
      correctCount: 4,
      wrongCount: 0,
      streak: 4,
      learnedDate: '2026-11-15',
      updatedAt: new Date(nowMs - 10 * 86_400_000).toISOString(),
    };
    saveLocalState(state);

    const onToast = vi.fn();
    render(
      <AppStoreProvider>
        <StudySession
          mode="floor2"
          onExit={vi.fn()}
          onNavigateDashboard={vi.fn()}
          onToast={onToast}
        />
      </AppStoreProvider>
    );
    await act(async () => {
      await Promise.resolve();
    });

    // Card 1: v043 (Box 1 cloze_guided, multi-word "stems from")
    const maskEl = screen.getByTestId('guided-mask');
    const wordSpans = maskEl.querySelectorAll('span');
    expect(wordSpans).toHaveLength(2);
    expect(wordSpans[0].textContent).toBe('s _ _ _ _');
    expect(wordSpans[1].textContent).toBe('_ _ _ _');

    // Alt+H while focused in input reveals next letter; Escape blurs input
    const guidedInput = screen.getByLabelText(/輸入空格詞彙/) as HTMLInputElement;
    guidedInput.focus();
    fireEvent.keyDown(window, { key: 'h', code: 'KeyH', altKey: true });
    expect(maskEl.querySelectorAll('span')[0].textContent).toBe('s t _ _ _');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.activeElement).not.toBe(guidedInput);

    // Submit exact answer & advance
    fireEvent.change(guidedInput, { target: { value: 'stems from' } });
    fireEvent.click(screen.getByRole('button', { name: '檢查答案' }));
    fireEvent.keyDown(window, { key: '3' });

    // Card 2: v003 (Box 4 cloze_audio_type, "undermining")
    const audioInput = screen.getByLabelText(/主動串字輸入/) as HTMLInputElement;
    audioInput.focus();
    // Alt+R while focused in input speaks resolved clozeSentence (with "undermining"), NOT unrelated exampleSentence
    fireEvent.keyDown(window, { key: 'r', code: 'KeyR', altKey: true });
    expect(spokenTexts[spokenTexts.length - 1]).toBe(
      undermineEntry.clozeSentence.replace('______', undermineEntry.clozeAnswer)
    );

    // Submit transposition typo "underminnig" -> close_typo + warn blank + spelling diff + Enter defaults to 'hard' (keeps Box 4!)
    fireEvent.change(audioInput, { target: { value: 'underminnig' } });
    fireEvent.click(screen.getByRole('button', { name: '檢查答案' }));
    expect(screen.getByTestId('spelling-diff')).toBeTruthy();
    const blankEl = document.querySelector('.cloze-blank');
    expect(blankEl?.getAttribute('data-state')).toBe('warn');
    // Post-answer 例句 button speaks exampleSentence
    fireEvent.click(screen.getByRole('button', { name: '例句' }));
    expect(spokenTexts[spokenTexts.length - 1]).toBe(undermineEntry.exampleSentence);
    // Focus status banner and press Enter -> grades 'hard' (stays Box 4)
    (screen.getByRole('status') as HTMLElement).focus();
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(loadLocalState('default').progress[undermineEntry.id].box).toBe(4);

    // Card 3: v009 (Box 4 -> Box 5 Mature graduation!)
    const audioInput3 = screen.getByLabelText(/主動串字輸入/);
    fireEvent.change(audioInput3, { target: { value: 'aggravates' } });
    fireEvent.click(screen.getByRole('button', { name: '檢查答案' }));
    fireEvent.keyDown(window, { key: '3' });
    await act(async () => {
      await Promise.resolve();
    });

    expect(loadLocalState('default').progress[aggravateEntry.id].box).toBe(5);
    expect(onToast).toHaveBeenCalledWith(
      expect.stringContaining('已升級 Box 5 熟字'),
      'ok'
    );
    expect(screen.getByText('新熟字 Box 5')).toBeTruthy();
    expect(screen.getByText(/恭喜！本輪有 1 個詞彙晉升 Box 5 熟字/)).toBeTruthy();
  });

  it('scopes speaking indicator per button on Box 0 Learn Card', async () => {
    class PendingUtterance {
      text: string;
      lang = '';
      rate = 1;
      voice: unknown = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    vi.stubGlobal('SpeechSynthesisUtterance', PendingUtterance);
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [],
      cancel: vi.fn(),
      resume: vi.fn(),
      speak: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });

    render(
      <AppStoreProvider>
        <StudySession
          mode="floor2"
          onExit={vi.fn()}
          onNavigateDashboard={vi.fn()}
        />
      </AppStoreProvider>
    );
    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.click(screen.getByRole('button', { name: '朗讀例句' }));
    // Example button flips to 播放中…, while Word button stays 朗讀單字!
    expect(screen.getByRole('button', { name: /朗讀單字/ }).textContent).toContain('朗讀單字');
    expect(screen.getByText('播放中…')).toBeTruthy();
  });
});
