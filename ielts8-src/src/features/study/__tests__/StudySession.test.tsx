import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AppStoreProvider } from '../../../context/AppStore';
import { WordLookupProvider } from '../../../components/vocab';
import {
  createDefaultAppState,
  formatLocalDate,
  loadLocalState,
  saveLocalState,
} from '../../../lib/storage';
import { setSupabaseClientOverride } from '../../../lib/supabaseSync';
import { preloadClickLexicon } from '../../../lib/wordLookup';
import { VOCAB_BY_ID, VOCAB_LIST } from '../../../data/vocab';
import type { VocabEntry } from '../../../types/ielts';
import type { UseSpeechReturn } from '../../../hooks/useSpeech';
import { StudyCardPrompt } from '../StudyCardPrompt';
import { StudyCompleteView } from '../StudyCompleteView';
import { StudySession } from '../StudySession';
import { LazyMotion, MotionConfig, domMax } from '../../../lib/motion';
import * as soundFx from '../../../lib/soundFx';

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
  beforeAll(async () => {
    await preloadClickLexicon();
  });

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
    expect(screen.getByText('Band 8')).toBeTruthy();

    // Card 1: Learn -> MCQ -> choose wrong or right -> grade Again (triggers single re-queue!)
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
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
      fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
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

    expect(screen.getByText('2 分鐘完成')).toBeTruthy();
    expect(screen.getByText('訓練完成')).toBeTruthy();
    expect(screen.getByRole('button', { name: '查看儀表板' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '返回今日' }));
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
    expect(screen.getByText('填空')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '提示' }));
    const guidedInput = screen.getByLabelText(/輸入空格詞彙/);
    fireEvent.change(guidedInput, { target: { value: guidedEntry.clozeAnswer } });
    fireEvent.click(screen.getByRole('button', { name: '檢查' }));
    expect(screen.getByRole('status').textContent).toContain('正確');
    fireEvent.click(screen.getByRole('button', { name: /識晒/ }));

    // Card 2: thirdEntry (Box 2 -> cloze_guided)
    expect(screen.getByText('填空')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '顯示答案' }));
    expect(screen.getByRole('status').textContent).toContain(`答案：${thirdEntry.clozeAnswer}`);
    fireEvent.click(screen.getByRole('button', { name: /有啲難/ }));

    // Card 3: audioEntry (Box 3 -> cloze_audio_type)
    expect(screen.getByText('聽寫')).toBeTruthy();
    const audioInput = screen.getByLabelText(/主動串字輸入/);
    fireEvent.change(audioInput, { target: { value: audioEntry.clozeAnswer } });
    fireEvent.click(screen.getByRole('button', { name: '檢查' }));
    expect(screen.getByRole('status').textContent).toContain('正確');
    fireEvent.click(screen.getByRole('button', { name: /識晒/ }));
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText('訓練完成')).toBeTruthy();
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
      fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
      const group = screen.getByRole('group', { name: '選擇填入空格嘅詞彙' });
      const firstOption = group.querySelector('button')!;
      fireEvent.click(firstOption);
      fireEvent.click(screen.getByRole('button', { name: /識晒/ }));
    }

    fireEvent.click(screen.getByRole('button', { name: '離開' }));
    expect(onExit).not.toHaveBeenCalled();
    expect(screen.getByText(/已完成 3 張，確定離開/)).toBeTruthy();

    // Cancel exit first
    fireEvent.click(screen.getByRole('button', { name: '繼續' }));
    expect(screen.queryByText(/確定離開/)).toBeNull();
    expect(onExit).not.toHaveBeenCalled();

    // Confirm save & exit -> banks floor2 dailyLog
    fireEvent.click(screen.getByRole('button', { name: '離開' }));
    fireEvent.click(screen.getByRole('button', { name: '儲存離開' }));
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
    fireEvent.click(screen.getByRole('button', { name: '檢查' }));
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
    fireEvent.click(screen.getByRole('button', { name: '檢查' }));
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
    fireEvent.click(screen.getByRole('button', { name: '檢查' }));
    fireEvent.keyDown(window, { key: '3' });
    await act(async () => {
      await Promise.resolve();
    });

    expect(loadLocalState('default').progress[aggravateEntry.id].box).toBe(5);
    expect(onToast).toHaveBeenCalledWith(
      expect.stringContaining('Box 5 熟字'),
      'ok'
    );
    expect(screen.getByText('Box 5 熟字')).toBeTruthy();
    expect(screen.getByText(/晉升 Box 5 熟字（1）/)).toBeTruthy();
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
    // Example button flips to 播放中…, while Word button stays 朗讀!
    expect(screen.getByRole('button', { name: /朗讀單字/ }).textContent).toContain('朗讀');
    expect(screen.getByText('播放中…')).toBeTruthy();
  });

  it('passes Kokoro audioKey (word & example) across learn, MCQ answer, dictation, keyboard shortcuts, and session completion', async () => {
    const speakMock = vi.fn();
    const speechStub: UseSpeechReturn = {
      isSupported: true,
      isSpeaking: false,
      activeAudioKey: null,
      speak: speakMock,
      stop: vi.fn(),
      availableAccent: 'en-GB',
    };

    const entry = VOCAB_BY_ID['v001'];

    const { unmount } = render(
      <StudyCardPrompt
        item={{
          entry,
          stage: 'learn_mcq',
          isNew: true,
          isDue: false,
          overdueDays: 0,
          attemptKey: 1,
          requeuedThisSession: false,
        }}
        isStarred={false}
        onToggleStar={vi.fn()}
        speech={speechStub}
        onGrade={vi.fn()}
      />
    );

    // Stage 1A Learn Card: word & example buttons + R shortcut
    fireEvent.click(screen.getByRole('button', { name: `朗讀單字 ${entry.word}` }));
    expect(speakMock).toHaveBeenLastCalledWith(entry.word, {
      audioKey: { wordId: entry.id, kind: 'word' },
    });

    fireEvent.click(screen.getByRole('button', { name: '朗讀例句' }));
    expect(speakMock).toHaveBeenLastCalledWith(entry.exampleSentence, {
      audioKey: { wordId: entry.id, kind: 'example' },
    });

    fireEvent.keyDown(window, { key: 'r' });
    expect(speakMock).toHaveBeenLastCalledWith(entry.word, {
      audioKey: { wordId: entry.id, kind: 'word' },
    });

    // Advance to MCQ -> reveal answer -> verify Unified Answer Block audioKey calls
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    const mcqGroup = screen.getByRole('group', { name: '選擇填入空格嘅詞彙' });
    const correctMcqBtn = Array.from(mcqGroup.querySelectorAll('button')).find((btn) =>
      btn.textContent?.includes(entry.clozeAnswer)
    )!;
    fireEvent.click(correctMcqBtn);

    fireEvent.click(screen.getByRole('button', { name: '單字' }));
    expect(speakMock).toHaveBeenLastCalledWith(entry.word, {
      audioKey: { wordId: entry.id, kind: 'word' },
    });

    fireEvent.click(screen.getByRole('button', { name: '例句' }));
    expect(speakMock).toHaveBeenLastCalledWith(entry.exampleSentence, {
      audioKey: { wordId: entry.id, kind: 'example' },
    });

    fireEvent.keyDown(window, { key: 'r' });
    expect(speakMock).toHaveBeenLastCalledWith(entry.exampleSentence, {
      audioKey: { wordId: entry.id, kind: 'example' },
    });
    unmount();

    // Stage 3 Dictation: resolvedClozeSentence differs from exampleSentence -> does NOT pass mismatched example audioKey
    speakMock.mockClear();
    const { unmount: unmountDictation } = render(
      <StudyCardPrompt
        item={{
          entry,
          stage: 'cloze_audio_type',
          isNew: false,
          isDue: true,
          overdueDays: 1,
          attemptKey: 2,
          requeuedThisSession: false,
        }}
        isStarred={false}
        onToggleStar={vi.fn()}
        speech={speechStub}
        onGrade={vi.fn()}
      />
    );

    const resolvedCloze = entry.clozeSentence.replace('______', entry.clozeAnswer);
    fireEvent.click(screen.getByRole('button', { name: '播放例句語音' }));
    expect(speakMock).toHaveBeenLastCalledWith(resolvedCloze, undefined);

    fireEvent.click(screen.getByRole('button', { name: '0.85x 慢速重播' }));
    expect(speakMock).toHaveBeenLastCalledWith(resolvedCloze, { rate: 0.85 });

    // After reveal in dictation, 單字 and 例句 pass Kokoro word & example audioKeys
    fireEvent.click(screen.getByRole('button', { name: '顯示答案' }));
    fireEvent.click(screen.getByRole('button', { name: '單字' }));
    expect(speakMock).toHaveBeenLastCalledWith(entry.word, {
      audioKey: { wordId: entry.id, kind: 'word' },
    });
    fireEvent.click(screen.getByRole('button', { name: '例句' }));
    expect(speakMock).toHaveBeenLastCalledWith(entry.exampleSentence, {
      audioKey: { wordId: entry.id, kind: 'example' },
    });
    unmountDictation();

    // Stage 3 Dictation when cloze sentence matches entry.exampleSentence -> passes Kokoro example audioKey & preserves rate
    speakMock.mockClear();
    const matchingClozeEntry = {
      ...entry,
      clozeSentence: entry.exampleSentence.replace(entry.word, '______'),
      clozeAnswer: entry.word,
    };
    const { unmount: unmountMatching } = render(
      <StudyCardPrompt
        item={{
          entry: matchingClozeEntry,
          stage: 'cloze_audio_type',
          isNew: false,
          isDue: true,
          overdueDays: 1,
          attemptKey: 3,
          requeuedThisSession: false,
        }}
        isStarred={false}
        onToggleStar={vi.fn()}
        speech={speechStub}
        onGrade={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: '0.85x 慢速重播' }));
    expect(speakMock).toHaveBeenLastCalledWith(matchingClozeEntry.exampleSentence, {
      rate: 0.85,
      audioKey: { wordId: matchingClozeEntry.id, kind: 'example' },
    });
    unmountMatching();

    // Full StudySession integration with mocked Audio verifying actual Kokoro MP3 URLs (including StudyCompleteView)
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

    const firstWordHeading = screen.getByRole('heading', { level: 2 }).textContent?.trim() ?? '';
    const firstEntry = VOCAB_LIST.find((v) => v.word === firstWordHeading)!;
    expect(firstEntry).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: `朗讀單字 ${firstEntry.word}` }));
    expect(playedUrls[playedUrls.length - 1]).toContain(`/audio/en-GB/${firstEntry.id}-w.mp3`);

    fireEvent.click(screen.getByRole('button', { name: '朗讀例句' }));
    expect(playedUrls[playedUrls.length - 1]).toContain(`/audio/en-GB/${firstEntry.id}-ex.mp3`);

    // Finish all 3 cards and verify completion ledger also uses Kokoro word MP3
    for (let i = 0; i < 3; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
      const option = screen
        .getByRole('group', { name: '選擇填入空格嘅詞彙' })
        .querySelector('button')!;
      fireEvent.click(option);
      fireEvent.click(screen.getByRole('button', { name: /識晒/ }));
    }
    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.click(screen.getByRole('button', { name: `朗讀 ${firstEntry.word}` }));
    expect(playedUrls[playedUrls.length - 1]).toContain(`/audio/en-GB/${firstEntry.id}-w.mp3`);
  });

  it('hides 「問 Gemini 點解錯」 while answering and on correct MCQ, and triggers prompt handoff with custom skillName after wrong MCQ', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', {
      ...window.navigator,
      clipboard: { writeText },
    });
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    const state = createDefaultAppState('default');
    state.settings.geminiSkillName = 'my-hk-examiner';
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

    // Card 1: Learn phase -> button strictly hidden
    const card1Word = screen.getByRole('heading', { level: 2 }).textContent?.trim() ?? '';
    const card1Entry = VOCAB_LIST.find((v) => v.word === card1Word)!;
    expect(screen.queryByRole('button', { name: '問 Gemini 點解錯' })).toBeNull();

    // Card 1: MCQ active answering -> button strictly hidden
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    expect(screen.queryByRole('button', { name: '問 Gemini 點解錯' })).toBeNull();

    // Card 1: Pick CORRECT option -> button MUST remain hidden
    const card1Group = screen.getByRole('group', { name: '選擇填入空格嘅詞彙' });
    const card1CorrectBtn = Array.from(card1Group.querySelectorAll('button')).find(
      (btn) => btn.textContent?.includes(card1Entry.clozeAnswer)
    )!;
    fireEvent.click(card1CorrectBtn);
    expect(screen.getByRole('status').textContent).toContain('正確');
    expect(screen.queryByRole('button', { name: '問 Gemini 點解錯' })).toBeNull();

    // Advance to Card 2
    fireEvent.click(screen.getByRole('button', { name: /識晒/ }));

    const card2Word = screen.getByRole('heading', { level: 2 }).textContent?.trim() ?? '';
    const card2Entry = VOCAB_LIST.find((v) => v.word === card2Word)!;
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    expect(screen.queryByRole('button', { name: '問 Gemini 點解錯' })).toBeNull();

    // Card 2: Pick a WRONG distractor -> button appears!
    const wrongOption = card2Entry.distractors[0];
    const card2Group = screen.getByRole('group', { name: '選擇填入空格嘅詞彙' });
    const card2WrongBtn = Array.from(card2Group.querySelectorAll('button')).find(
      (btn) => btn.textContent?.includes(wrongOption)
    )!;
    fireEvent.click(card2WrongBtn);

    const askGeminiBtn = screen.getByRole('button', { name: '問 Gemini 點解錯' });
    expect(askGeminiBtn).toBeTruthy();
    expect(askGeminiBtn.className).toContain('min-h-11');
    expect(askGeminiBtn.className).toContain('rounded-[var(--radius-control)]');
    expect(askGeminiBtn.className).toContain('border-hairline-default');

    await act(async () => {
      fireEvent.click(askGeminiBtn);
      await Promise.resolve();
    });

    expect(writeText).toHaveBeenCalledTimes(1);
    const copiedPrompt = writeText.mock.calls[0][0] as string;
    expect(copiedPrompt).toContain('/my-hk-examiner');
    expect(copiedPrompt).toContain(card2Entry.word);
    expect(copiedPrompt).toContain(card2Entry.zhMeaning);
    expect(copiedPrompt).toContain(card2Entry.upgradeFrom);
    expect(copiedPrompt).toContain(card2Entry.collocations[0]);
    expect(copiedPrompt).toContain(card2Entry.exampleSentence);
    expect(copiedPrompt).toContain(card2Entry.clozeSentence);
    expect(copiedPrompt).toContain(wrongOption);
    expect(copiedPrompt).toContain('四選一語境選擇題 (MCQ)');

    expect(openSpy).toHaveBeenCalledWith(
      'https://gemini.google.com/app',
      '_blank',
      'noopener,noreferrer'
    );
    expect(screen.getByText('已複製 Prompt，正開啟 Gemini…')).toBeTruthy();
  });

  it('enforces 「問 Gemini 點解錯」 visibility across cloze_guided and cloze_audio_type (hidden while answering or correct, shown on wrong/give-up)', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', {
      ...window.navigator,
      clipboard: { writeText },
    });
    vi.spyOn(window, 'open').mockImplementation(() => null);

    const state = createDefaultAppState('default');
    const nowMs = Date.now();
    const guidedCorrectEntry = VOCAB_LIST[0];
    const guidedWrongEntry = VOCAB_LIST[1];
    const dictationCorrectEntry = VOCAB_LIST[2];
    const dictationWrongEntry = VOCAB_LIST[3];

    state.progress[guidedCorrectEntry.id] = {
      box: 1,
      nextReviewAt: new Date(nowMs - 6 * 86_400_000).toISOString(),
      lastReviewedAt: new Date(nowMs - 8 * 86_400_000).toISOString(),
      attempts: 1,
      correctCount: 1,
      wrongCount: 0,
      streak: 1,
      learnedDate: '2026-11-20',
      updatedAt: new Date(nowMs - 8 * 86_400_000).toISOString(),
    };
    state.progress[guidedWrongEntry.id] = {
      box: 2,
      nextReviewAt: new Date(nowMs - 5 * 86_400_000).toISOString(),
      lastReviewedAt: new Date(nowMs - 8 * 86_400_000).toISOString(),
      attempts: 2,
      correctCount: 2,
      wrongCount: 0,
      streak: 2,
      learnedDate: '2026-11-20',
      updatedAt: new Date(nowMs - 8 * 86_400_000).toISOString(),
    };
    state.progress[dictationCorrectEntry.id] = {
      box: 3,
      nextReviewAt: new Date(nowMs - 4 * 86_400_000).toISOString(),
      lastReviewedAt: new Date(nowMs - 8 * 86_400_000).toISOString(),
      attempts: 3,
      correctCount: 3,
      wrongCount: 0,
      streak: 3,
      learnedDate: '2026-11-20',
      updatedAt: new Date(nowMs - 8 * 86_400_000).toISOString(),
    };
    state.progress[dictationWrongEntry.id] = {
      box: 4,
      nextReviewAt: new Date(nowMs - 3 * 86_400_000).toISOString(),
      lastReviewedAt: new Date(nowMs - 8 * 86_400_000).toISOString(),
      attempts: 4,
      correctCount: 4,
      wrongCount: 0,
      streak: 4,
      learnedDate: '2026-11-20',
      updatedAt: new Date(nowMs - 8 * 86_400_000).toISOString(),
    };
    saveLocalState(state);

    render(
      <AppStoreProvider>
        <StudySession
          mode="daily10"
          onExit={vi.fn()}
          onNavigateDashboard={vi.fn()}
        />
      </AppStoreProvider>
    );
    await act(async () => {
      await Promise.resolve();
    });

    // Card 1: cloze_guided — hidden while answering and hidden after CORRECT submission
    expect(screen.getByText('填空')).toBeTruthy();
    expect(screen.queryByRole('button', { name: '問 Gemini 點解錯' })).toBeNull();
    fireEvent.change(screen.getByLabelText(/輸入空格詞彙/), {
      target: { value: guidedCorrectEntry.clozeAnswer },
    });
    fireEvent.click(screen.getByRole('button', { name: '檢查' }));
    expect(screen.getByRole('status').textContent).toContain('正確');
    expect(screen.queryByRole('button', { name: '問 Gemini 點解錯' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /識晒/ }));

    // Card 2: cloze_guided — hidden while answering, SHOWN after WRONG answer
    expect(screen.getByText('填空')).toBeTruthy();
    expect(screen.queryByRole('button', { name: '問 Gemini 點解錯' })).toBeNull();
    fireEvent.change(screen.getByLabelText(/輸入空格詞彙/), {
      target: { value: 'totallywrong' },
    });
    fireEvent.click(screen.getByRole('button', { name: '檢查' }));
    const guidedAskBtn = screen.getByRole('button', { name: '問 Gemini 點解錯' });
    await act(async () => {
      fireEvent.click(guidedAskBtn);
      await Promise.resolve();
    });
    const guidedPrompt = writeText.mock.calls[0][0] as string;
    expect(guidedPrompt).toContain('/ielts8-examiner');
    expect(guidedPrompt).toContain(guidedWrongEntry.word);
    expect(guidedPrompt).toContain('totallywrong');
    expect(guidedPrompt).toContain('引導式學術填空 (Guided Cloze)');
    fireEvent.click(screen.getByRole('button', { name: /有啲難/ }));

    // Card 3: cloze_audio_type — hidden while answering and hidden after CORRECT submission
    expect(screen.getByText('聽寫')).toBeTruthy();
    expect(screen.queryByRole('button', { name: '問 Gemini 點解錯' })).toBeNull();
    fireEvent.change(screen.getByLabelText(/主動串字輸入/), {
      target: { value: dictationCorrectEntry.clozeAnswer },
    });
    fireEvent.click(screen.getByRole('button', { name: '檢查' }));
    expect(screen.getByRole('status').textContent).toContain('正確');
    expect(screen.queryByRole('button', { name: '問 Gemini 點解錯' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /識晒/ }));

    // Card 4: cloze_audio_type — hidden while answering, SHOWN after WRONG dictation reveal
    expect(screen.getByText('聽寫')).toBeTruthy();
    expect(screen.queryByRole('button', { name: '問 Gemini 點解錯' })).toBeNull();
    fireEvent.change(screen.getByLabelText(/主動串字輸入/), {
      target: { value: 'wrongdictation' },
    });
    fireEvent.click(screen.getByRole('button', { name: '檢查' }));
    const dictationAskBtn = screen.getByRole('button', { name: '問 Gemini 點解錯' });
    await act(async () => {
      fireEvent.click(dictationAskBtn);
      await Promise.resolve();
    });
    const dictationPrompt = writeText.mock.calls[1][0] as string;
    expect(dictationPrompt).toContain('/ielts8-examiner');
    expect(dictationPrompt).toContain(dictationWrongEntry.word);
    expect(dictationPrompt).toContain('wrongdictation');
    expect(dictationPrompt).toContain('英式聽寫填空 (Audio Dictation Cloze)');
    fireEvent.click(screen.getByRole('button', { name: /識晒/ }));
    await act(async () => {
      await Promise.resolve();
    });
  });

  it('shows 「問 Gemini 點解錯」 after give-up reveal (顯示答案) with unanswered marker', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', {
      ...window.navigator,
      clipboard: { writeText },
    });
    vi.spyOn(window, 'open').mockImplementation(() => null);

    const speechStub: UseSpeechReturn = {
      isSupported: true,
      isSpeaking: false,
      activeAudioKey: null,
      speak: vi.fn(),
      stop: vi.fn(),
      availableAccent: 'en-GB',
    };
    const entry = VOCAB_BY_ID['v002'];

    render(
      <StudyCardPrompt
        item={{
          entry,
          stage: 'cloze_guided',
          isNew: false,
          isDue: true,
          overdueDays: 1,
          attemptKey: 1,
          requeuedThisSession: false,
        }}
        isStarred={false}
        onToggleStar={vi.fn()}
        speech={speechStub}
        geminiSkillName="ielts8-examiner"
        onGrade={vi.fn()}
      />
    );

    expect(screen.queryByRole('button', { name: '問 Gemini 點解錯' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '顯示答案' }));

    const askBtn = screen.getByRole('button', { name: '問 Gemini 點解錯' });
    await act(async () => {
      fireEvent.click(askBtn);
      await Promise.resolve();
    });

    expect(writeText).toHaveBeenCalledTimes(1);
    const prompt = writeText.mock.calls[0][0] as string;
    expect(prompt).toContain('/ielts8-examiner');
    expect(prompt).toContain(entry.word);
    expect(prompt).toContain('（未作答／直接看答案）');
  });

  it('keeps all 4 MCQ options visible with inline correct/wrong feedback, fills blank with correct answer on wrong pick, and reveals full reference via collapsible drawer', () => {
    const speakMock = vi.fn();
    const speechStub: UseSpeechReturn = {
      isSupported: true,
      isSpeaking: false,
      activeAudioKey: null,
      speak: speakMock,
      stop: vi.fn(),
      availableAccent: 'en-GB',
    };
    const entry1 = VOCAB_BY_ID['v001'];
    const entry2 = VOCAB_BY_ID['v002'];

    const { rerender } = render(
      <StudyCardPrompt
        item={{
          entry: entry1,
          stage: 'learn_mcq',
          isNew: true,
          isDue: false,
          overdueDays: 0,
          attemptKey: 1,
          requeuedThisSession: false,
        }}
        isStarred={false}
        onToggleStar={vi.fn()}
        speech={speechStub}
        onGrade={vi.fn()}
      />
    );

    // Stage 1B MCQ — pick CORRECT answer
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    expect(screen.getByText(entry1.zhMeaning)).toBeTruthy();

    const groupBefore = screen.getByRole('group', { name: '選擇填入空格嘅詞彙' });
    const correctBtn = Array.from(groupBefore.querySelectorAll('button')).find((btn) =>
      btn.textContent?.includes(entry1.clozeAnswer)
    )!;
    fireEvent.click(correctBtn);

    // Meaning and all 4 options stay mounted in place (no layout collapse / vanishing options)
    expect(screen.getByText(entry1.zhMeaning)).toBeTruthy();
    const buttonsAfterRight = Array.from(
      screen.getByRole('group', { name: '選擇填入空格嘅詞彙' }).querySelectorAll('button')
    );
    expect(buttonsAfterRight).toHaveLength(4);
    expect(buttonsAfterRight.every((b) => b.disabled)).toBe(true);
    expect(
      buttonsAfterRight.filter((b) => b.getAttribute('data-mcq-state') === 'correct')
    ).toHaveLength(1);
    expect(
      buttonsAfterRight.filter((b) => b.getAttribute('data-mcq-state') === 'muted')
    ).toHaveLength(3);

    // Unified calm explanation block: Upgrade From + collocation pills + IELTS tip visible immediately,
    // while full example / paraphrases / word family remain in collapsible drawer (zero layout bounce)
    expect(document.querySelector('.type-display-word')).toBeNull();
    expect(screen.getByRole('button', { name: '單字' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '例句' })).toBeTruthy();
    const goodBtn = screen.getByRole('button', { name: /識晒/ });
    expect(goodBtn.closest('.sticky')).toBeNull();
    expect(screen.getByText(entry1.upgradeFrom)).toBeTruthy();
    expect(screen.getByText(entry1.collocations[0])).toBeTruthy();
    expect(screen.getByText(entry1.ieltsTip)).toBeTruthy();
    expect(screen.queryByText(entry1.exampleSentence)).toBeNull();

    // Progressive disclosure drawer expands example, paraphrases & word family on demand
    const drawerToggle = screen.getByRole('button', { name: /展開詳情/ });
    expect(drawerToggle.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(drawerToggle);
    expect(drawerToggle.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText(entry1.exampleSentence)).toBeTruthy();
    expect(screen.getByText(entry1.paraphrases.join(' · '))).toBeTruthy();

    // Rerender same instance with next card -> drawer resets to collapsed automatically
    rerender(
      <StudyCardPrompt
        item={{
          entry: entry2,
          stage: 'learn_mcq',
          isNew: true,
          isDue: false,
          overdueDays: 0,
          attemptKey: 2,
          requeuedThisSession: false,
        }}
        isStarred={false}
        onToggleStar={vi.fn()}
        speech={speechStub}
        onGrade={vi.fn()}
      />
    );
    expect(screen.getByRole('button', { name: /展開詳情/ }).getAttribute('aria-expanded')).toBe(
      'false'
    );
    expect(screen.queryByText(entry2.exampleSentence)).toBeNull();
    cleanup();

    // Fresh card 2: pick WRONG distractor -> verify inline states + blank fills with CORRECT answer
    const wrongOption = entry2.distractors[0];
    render(
      <StudyCardPrompt
        item={{
          entry: entry2,
          stage: 'learn_mcq',
          isNew: true,
          isDue: false,
          overdueDays: 0,
          attemptKey: 2,
          requeuedThisSession: false,
        }}
        isStarred={false}
        onToggleStar={vi.fn()}
        speech={speechStub}
        onGrade={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    const card2Group = screen.getByRole('group', { name: '選擇填入空格嘅詞彙' });
    const card2WrongBtn = Array.from(card2Group.querySelectorAll('button')).find((b) =>
      b.textContent?.includes(wrongOption)
    )!;
    fireEvent.click(card2WrongBtn);

    const buttonsAfterWrong = Array.from(
      screen.getByRole('group', { name: '選擇填入空格嘅詞彙' }).querySelectorAll('button')
    );
    expect(buttonsAfterWrong).toHaveLength(4);
    expect(
      buttonsAfterWrong.filter((b) => b.getAttribute('data-mcq-state') === 'correct')
    ).toHaveLength(1);
    expect(
      buttonsAfterWrong.filter((b) => b.getAttribute('data-mcq-state') === 'wrong')
    ).toHaveLength(1);
    expect(
      buttonsAfterWrong.filter((b) => b.getAttribute('data-mcq-state') === 'muted')
    ).toHaveLength(2);

    // Cloze blank reinforces CORRECT clozeAnswer with wrong state styling
    const blankEl = document.querySelector('.cloze-blank');
    expect(blankEl?.textContent).toBe(entry2.clozeAnswer);
    expect(blankEl?.getAttribute('data-state')).toBe('wrong');

    // Unified calm explanation (no duplicate zhMeaning on MCQ) + grouped Gemini CTA + collapsed example drawer by default
    expect(screen.getAllByText(entry2.zhMeaning)).toHaveLength(1);
    expect(document.querySelector('.type-display-word')).toBeNull();
    expect(screen.getByRole('button', { name: '問 Gemini 點解錯' })).toBeTruthy();
    expect(screen.getByText(entry2.ieltsTip)).toBeTruthy();
    expect(screen.getByRole('button', { name: /展開詳情/ }).getAttribute('aria-expanded')).toBe(
      'false'
    );
    expect(screen.queryByText(entry2.exampleSentence)).toBeNull();
  });

  it('keeps Stage 3 dictation audio bar mounted after reveal so sentence stays stationary and replayable', () => {
    const speakMock = vi.fn();
    const speechStub: UseSpeechReturn = {
      isSupported: true,
      isSpeaking: false,
      activeAudioKey: null,
      speak: speakMock,
      stop: vi.fn(),
      availableAccent: 'en-GB',
    };
    const entry = VOCAB_BY_ID['v001'];
    const resolvedCloze = entry.clozeSentence.replace('______', entry.clozeAnswer);

    render(
      <StudyCardPrompt
        item={{
          entry,
          stage: 'cloze_audio_type',
          isNew: false,
          isDue: true,
          overdueDays: 1,
          attemptKey: 1,
          requeuedThisSession: false,
        }}
        isStarred={false}
        onToggleStar={vi.fn()}
        speech={speechStub}
        onGrade={vi.fn()}
      />
    );

    // Expand Chinese hint before reveal, then reveal
    fireEvent.click(screen.getByRole('button', { name: '提示' }));
    expect(screen.getByText(entry.zhMeaning)).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/主動串字輸入/), {
      target: { value: entry.clozeAnswer },
    });
    fireEvent.click(screen.getByRole('button', { name: '檢查' }));

    // Audio bar & expanded hint stay mounted; 提示/隱藏 toggle hides cleanly
    expect(screen.queryByRole('button', { name: '隱藏' })).toBeNull();
    expect(screen.getByText(entry.zhMeaning)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '播放例句語音' }));
    expect(speakMock).toHaveBeenLastCalledWith(resolvedCloze, undefined);
    fireEvent.click(screen.getByRole('button', { name: '0.85x 慢速重播' }));
    expect(speakMock).toHaveBeenLastCalledWith(resolvedCloze, { rate: 0.85 });
  });

  it('stops audio on Learn <-> MCQ switch and ignores key-repeat and same-Enter Cloze submission', () => {
    const stopMock = vi.fn();
    const speakMock = vi.fn();
    const onGrade = vi.fn();
    const speechStub: UseSpeechReturn = {
      isSupported: true,
      isSpeaking: true,
      activeAudioKey: null,
      speak: speakMock,
      stop: stopMock,
      availableAccent: 'en-GB',
    };
    const entry = VOCAB_BY_ID['v001'];

    const { unmount } = render(
      <StudyCardPrompt
        item={{
          entry,
          stage: 'learn_mcq',
          isNew: true,
          isDue: false,
          overdueDays: 0,
          attemptKey: 1,
          requeuedThisSession: false,
        }}
        isStarred={false}
        onToggleStar={vi.fn()}
        speech={speechStub}
        onGrade={onGrade}
      />
    );

    // Key-repeat Enter/Space on Learn Card must not advance to MCQ
    fireEvent.keyDown(window, { key: 'Enter', repeat: true });
    fireEvent.keyDown(window, { key: ' ', code: 'Space', repeat: true });
    expect(screen.getByRole('button', { name: '開始測試' })).toBeTruthy();

    // Start playing audio on Learn Card -> switch to MCQ -> speech.stop() called & 播放中… cleared!
    fireEvent.click(screen.getByRole('button', { name: `朗讀單字 ${entry.word}` }));
    expect(screen.getByText('播放中…')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    expect(stopMock).toHaveBeenCalledTimes(1);

    // Switching back to Learn via 重睇 also stops speech
    fireEvent.click(screen.getByRole('button', { name: '重睇' }));
    expect(stopMock).toHaveBeenCalledTimes(2);

    // Advance to MCQ again and select answer -> 單字 button must NOT be stuck on 播放中…
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    const correctMcqBtn = Array.from(
      screen.getByRole('group', { name: '選擇填入空格嘅詞彙' }).querySelectorAll('button')
    ).find((b) => b.textContent?.includes(entry.clozeAnswer))!;
    fireEvent.click(correctMcqBtn);
    expect(screen.getByRole('button', { name: '單字' }).textContent).toBe('單字');

    // Key-repeat on revealed answer must NOT grade
    fireEvent.keyDown(window, { key: 'Enter', repeat: true });
    fireEvent.keyDown(window, { key: ' ', code: 'Space', repeat: true });
    fireEvent.keyDown(window, { key: '3', repeat: true });
    expect(onGrade).not.toHaveBeenCalled();

    // Discrete Enter grades once
    fireEvent.keyDown(window, { key: 'Enter', repeat: false });
    expect(onGrade).toHaveBeenCalledTimes(1);
    unmount();

    // Same Enter keypress submitting Cloze input must NOT double-trigger onGrade
    onGrade.mockClear();
    render(
      <StudyCardPrompt
        item={{
          entry,
          stage: 'cloze_guided',
          isNew: false,
          isDue: true,
          overdueDays: 1,
          attemptKey: 2,
          requeuedThisSession: false,
        }}
        isStarred={false}
        onToggleStar={vi.fn()}
        speech={{ ...speechStub, isSpeaking: false }}
        onGrade={onGrade}
      />
    );

    const guidedInput = screen.getByLabelText(/輸入空格詞彙/) as HTMLInputElement;
    guidedInput.focus();
    fireEvent.change(guidedInput, { target: { value: entry.clozeAnswer } });
    fireEvent.keyDown(guidedInput, { key: 'Enter' });
    fireEvent.submit(guidedInput.closest('form')!);
    expect(screen.getByRole('status').textContent).toContain('正確');
    expect(onGrade).not.toHaveBeenCalled();

    // Subsequent discrete Enter grades cleanly
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(onGrade).toHaveBeenCalledTimes(1);
  });

  it('enforces warm folio typography, >=16px recessed cloze input, tactile >=48px rating buttons, and ceremonial completion navigation', async () => {
    const onNavigateDashboard = vi.fn();
    const state = createDefaultAppState('default');
    const pastIso = new Date(Date.now() - 86_400_000).toISOString();
    const entry = VOCAB_LIST[0];

    state.progress[entry.id] = {
      box: 1,
      nextReviewAt: pastIso,
      lastReviewedAt: pastIso,
      attempts: 1,
      correctCount: 1,
      wrongCount: 0,
      streak: 1,
      learnedDate: '2026-12-01',
      updatedAt: pastIso,
    };
    saveLocalState(state);

    const { unmount } = render(
      <StudyCardPrompt
        item={{
          entry,
          stage: 'learn_mcq',
          isNew: true,
          isDue: false,
          overdueDays: 0,
          attemptKey: 1,
          requeuedThisSession: false,
        }}
        isStarred={false}
        onToggleStar={vi.fn()}
        speech={{
          isSupported: true,
          isSpeaking: false,
          activeAudioKey: null,
          speak: vi.fn(),
          stop: vi.fn(),
          availableAccent: 'en-GB',
        }}
        onGrade={vi.fn()}
      />
    );

    // Stage 1A uses Newsreader .type-headword lockup
    const headword = screen.getByRole('heading', { level: 2, name: entry.word });
    expect(headword.className).toContain('type-headword');
    expect(screen.getByText('Upgrade From')).toBeTruthy();
    unmount();

    // Guided Cloze uses >=16px recessed rounded input + tactile >=48px Leitner rating buttons
    render(
      <AppStoreProvider>
        <StudySession
          mode="floor2"
          onExit={vi.fn()}
          onNavigateDashboard={onNavigateDashboard}
        />
      </AppStoreProvider>
    );
    await act(async () => {
      await Promise.resolve();
    });

    const clozeInput = screen.getByLabelText(/輸入空格詞彙/);
    expect(clozeInput.className).toContain('text-base');
    expect(clozeInput.className).toContain('bg-paper-recessed');
    expect(clozeInput.className).toContain('rounded-[var(--radius-control)]');

    fireEvent.change(clozeInput, { target: { value: entry.clozeAnswer } });
    fireEvent.click(screen.getByRole('button', { name: '檢查' }));

    const againBtn = screen.getByRole('button', { name: /重溫/ });
    const hardBtn = screen.getByRole('button', { name: /有啲難/ });
    const goodBtn = screen.getByRole('button', { name: /識晒/ });
    expect(againBtn.className).toContain('min-h-[56px]');
    expect(hardBtn.className).toContain('min-h-[56px]');
    expect(goodBtn.className).toContain('min-h-[56px]');
    fireEvent.click(goodBtn);

    // Finish remaining 2 new cards in floor2 queue
    for (let i = 0; i < 2; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
      const option = screen
        .getByRole('group', { name: '選擇填入空格嘅詞彙' })
        .querySelector('button')!;
      fireEvent.click(option);
      fireEvent.click(screen.getByRole('button', { name: /識晒/ }));
    }
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText('複習張數')).toBeTruthy();
    expect(screen.getByText('新詞數')).toBeTruthy();
    expect(screen.getByText('本輪詞彙回顧')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '查看儀表板' }));
    expect(onNavigateDashboard).toHaveBeenCalledTimes(1);
  });

  it('applies tactile MCQ wrong-shake, Cloze reveal semantics, scoped audio ripples, and clean MotionCollapse disclosures', async () => {
    const toggleStar = vi.fn();
    const speakMock = vi.fn();
    const speechPlayingStub: UseSpeechReturn = {
      isSupported: true,
      isSpeaking: true,
      activeAudioKey: { wordId: VOCAB_BY_ID['v001'].id, kind: 'word' },
      speak: speakMock,
      stop: vi.fn(),
      availableAccent: 'en-GB',
    };
    const entry = VOCAB_BY_ID['v001'];

    const { rerender } = render(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="user">
          <StudyCardPrompt
            item={{
              entry,
              stage: 'learn_mcq',
              isNew: true,
              isDue: false,
              overdueDays: 0,
              attemptKey: 1,
              requeuedThisSession: false,
            }}
            isStarred={false}
            onToggleStar={toggleStar}
            speech={speechPlayingStub}
            onGrade={vi.fn()}
          />
        </MotionConfig>
      </LazyMotion>
    );

    // Clicking word audio button activates scoped .ui-audio-ripple with motion-reduce guard ONLY on that button
    const wordBtn = screen.getByRole('button', { name: `朗讀單字 ${entry.word}` });
    const exampleBtn = screen.getByRole('button', { name: '朗讀例句' });
    fireEvent.click(wordBtn);
    expect(wordBtn.getAttribute('data-playing')).toBe('true');
    const wordRipple = wordBtn.querySelector('.ui-audio-ripple');
    expect(wordRipple).not.toBeNull();
    expect(wordRipple?.className).toContain('motion-reduce:animate-none');
    expect(exampleBtn.getAttribute('data-playing')).toBeNull();
    expect(exampleBtn.querySelector('.ui-audio-ripple')).toBeNull();

    // Star button toggle triggers callback and reflects aria-pressed cleanly
    const starBtn = screen.getByRole('button', { name: `收藏 ${entry.word}` });
    expect(starBtn.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(starBtn);
    expect(toggleStar).toHaveBeenCalledWith(entry.id);

    rerender(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="user">
          <StudyCardPrompt
            item={{
              entry,
              stage: 'learn_mcq',
              isNew: true,
              isDue: false,
              overdueDays: 0,
              attemptKey: 1,
              requeuedThisSession: false,
            }}
            isStarred
            onToggleStar={toggleStar}
            speech={speechPlayingStub}
            onGrade={vi.fn()}
          />
        </MotionConfig>
      </LazyMotion>
    );
    expect(screen.getByRole('button', { name: `取消收藏 ${entry.word}` }).getAttribute('aria-pressed')).toBe('true');

    // Switch to MCQ -> all 4 options have .ui-pressable before answering, no leftover Learn CTA
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    expect(screen.queryByRole('button', { name: '開始測試' })).toBeNull();
    const mcqButtons = Array.from(
      screen.getByRole('group', { name: '選擇填入空格嘅詞彙' }).querySelectorAll('button')
    );
    expect(mcqButtons.every((b) => b.className.includes('ui-pressable'))).toBe(true);

    // Pick wrong distractor -> wrong option & Cloze blank carry .ui-wrong-shake + motion-reduce:animate-none
    const wrongOption = entry.distractors[0];
    const wrongBtn = mcqButtons.find((b) => b.textContent?.includes(wrongOption))!;
    fireEvent.click(wrongBtn);
    expect(wrongBtn.getAttribute('data-mcq-state')).toBe('wrong');
    expect(wrongBtn.className).toContain('ui-wrong-shake');
    expect(wrongBtn.className).toContain('motion-reduce:animate-none');

    const clozeBlank = document.querySelector('.cloze-blank') as HTMLElement;
    expect(clozeBlank.getAttribute('data-state')).toBe('wrong');
    expect(clozeBlank.className).toContain('ui-wrong-shake');
    expect(clozeBlank.className).toContain('motion-reduce:animate-none');
    expect(clozeBlank.textContent).toBe(entry.clozeAnswer);

    // Details disclosure opens & closes cleanly without stale DOM
    const detailsBtn = screen.getByRole('button', { name: /展開詳情/ });
    fireEvent.click(detailsBtn);
    expect(screen.getByText(entry.exampleSentence)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /收起詳情/ }));
    expect(screen.queryByText(entry.exampleSentence)).toBeNull();
  });

  it('guards rapid keyboard 1/2/3 grading and rapid exit-confirm toggling without duplicate cards or skipped turns', async () => {
    const onExit = vi.fn();
    render(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="user">
          <AppStoreProvider>
            <StudySession
              mode="floor2"
              onExit={onExit}
              onNavigateDashboard={vi.fn()}
            />
          </AppStoreProvider>
        </MotionConfig>
      </LazyMotion>
    );
    await act(async () => {
      await Promise.resolve();
    });

    // Card 1: Learn -> MCQ -> select option
    expect(screen.getByText('1 / 3')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    const card1Btn = screen
      .getByRole('group', { name: '選擇填入空格嘅詞彙' })
      .querySelector('button')!;
    fireEvent.click(card1Btn);

    // Rapidly press 3, 2, 1 in succession -> must advance strictly 1 card to 2 / 3 (Card 2 starts in Learn phase!)
    fireEvent.keyDown(window, { key: '3' });
    fireEvent.keyDown(window, { key: '2' });
    fireEvent.keyDown(window, { key: '1' });
    expect(screen.getByText('2 / 3')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: '開始測試' })).toHaveLength(1);
    expect(screen.queryByRole('button', { name: /識晒/ })).toBeNull();

    // Rapidly toggle early exit confirmation bar open -> close -> open -> close
    for (let i = 0; i < 3; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: '離開' }));
      expect(screen.getAllByRole('region', { name: '確認離開訓練' })).toHaveLength(1);
      fireEvent.click(screen.getByRole('button', { name: '繼續' }));
      expect(screen.queryByRole('region', { name: '確認離開訓練' })).toBeNull();
    }
    expect(onExit).not.toHaveBeenCalled();

    // Finish cards 2 & 3 via keyboard shortcuts -> reaches ceremonial completion view cleanly
    for (let i = 0; i < 2; i += 1) {
      fireEvent.keyDown(window, { key: 'Enter' });
      fireEvent.keyDown(window, { key: '1' });
      fireEvent.keyDown(window, { key: '3' });
    }
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText('訓練完成')).toBeTruthy();
    const sealSvg = document.querySelector('[data-motion-seal="true"]');
    expect(sealSvg).not.toBeNull();
    expect(sealSvg?.querySelector('circle')).not.toBeNull();
    expect(sealSvg?.querySelector('path')).not.toBeNull();
  });

  it('renders StudyCompleteView SVG seal, Box 5 graduation callout, 4 metric tiles, and scoped recap audio ripple', () => {
    const completeSpy = vi.spyOn(soundFx, 'playComplete');
    const entry1 = VOCAB_BY_ID['v001'];
    const entry2 = VOCAB_BY_ID['v002'];
    const speechStub: UseSpeechReturn = {
      isSupported: true,
      isSpeaking: true,
      activeAudioKey: { wordId: entry1.id, kind: 'word' },
      speak: vi.fn(),
      stop: vi.fn(),
      availableAccent: 'en-GB',
    };

    render(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="user">
          <StudyCompleteView
            mode="daily10"
            cardsReviewed={2}
            newWordsLearned={1}
            correctCount={2}
            totalAttempts={2}
            durationSec={132}
            currentStreak={5}
            reviewedEntries={[
              { entry: entry1, wasCorrect: true, outcome: 'matured' },
              { entry: entry2, wasCorrect: true, outcome: 'solid' },
            ]}
            tomorrowDueCount={4}
            speech={speechStub}
            onReturnHome={vi.fn()}
            onNavigateDashboard={vi.fn()}
          />
        </MotionConfig>
      </LazyMotion>
    );

    const sealSvg = document.querySelector('[data-motion-seal="true"]');
    expect(sealSvg).not.toBeNull();
    expect(sealSvg?.querySelector('path')?.getAttribute('d')).toBe('m9 12 2 2 4-4');
    expect(screen.getByText('05')).toBeTruthy();
    expect(screen.getByText(/晉升 Box 5 熟字（1）/)).toBeTruthy();
    expect(screen.getByText('複習張數')).toBeTruthy();
    expect(screen.getByText('明日待溫預告')).toBeTruthy();

    // Only the actively speaking recap row shows .ui-audio-ripple + 3-bar AudioWaveform
    const btn1 = screen.getByRole('button', { name: `朗讀 ${entry1.word}` });
    const btn2 = screen.getByRole('button', { name: `朗讀 ${entry2.word}` });
    expect(btn1.getAttribute('data-playing')).toBe('true');
    expect(btn1.querySelector('.ui-audio-ripple')).not.toBeNull();
    const wave1 = btn1.querySelector('[data-audio-waveform="true"]');
    expect(wave1?.getAttribute('data-active')).toBe('true');
    expect(wave1?.querySelectorAll('[data-waveform-bar]')).toHaveLength(3);
    expect(btn2.getAttribute('data-playing')).toBeNull();
    expect(btn2.querySelector('.ui-audio-ripple')).toBeNull();
    expect(btn2.querySelector('[data-audio-waveform="true"]')).toBeNull();

    // Hero focuses on streak without repeating accuracy subtitle when streak > 0
    expect(screen.queryByText(/本次準確率/)).toBeNull();
    const durationValueEl = screen.getByLabelText('2 分 12 秒');
    expect(durationValueEl.textContent).toBe('02:12');
    expect(durationValueEl.className).toContain('whitespace-nowrap');

    // Rolling AnimatedNumber nodes cover streak, 4 metric tiles (cards, new, accuracy, MM:SS), and tomorrow due
    const animatedNumbers = Array.from(document.querySelectorAll('[data-animated-number="true"]'));
    expect(animatedNumbers.length).toBeGreaterThanOrEqual(7);
    expect(animatedNumbers.map((el) => el.textContent)).toEqual(
      expect.arrayContaining(['05', '100', '2', '1', '02', '12', '4'])
    );

    // Box 5 graduation callout displays a golden SparkleBurst and completion ritual plays playComplete()
    const goldBurst = document.querySelector('[data-sparkle-burst="true"][data-tone="gold"]');
    expect(goldBurst).not.toBeNull();
    expect(completeSpy).toHaveBeenCalledTimes(1);
  });

  it('renders 3D stacked paper deck back layers scaling down with remaining cards and fires tactile StudySession SFX', async () => {
    const tapSpy = vi.spyOn(soundFx, 'playTap');
    const switchSpy = vi.spyOn(soundFx, 'playSwitch');
    const sparkleSpy = vi.spyOn(soundFx, 'playSparkle');
    const completeSpy = vi.spyOn(soundFx, 'playComplete');

    render(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="user">
          <AppStoreProvider>
            <StudySession
              mode="floor2"
              onExit={vi.fn()}
              onNavigateDashboard={vi.fn()}
            />
          </AppStoreProvider>
        </MotionConfig>
      </LazyMotion>
    );
    await act(async () => {
      await Promise.resolve();
    });

    // 3 remaining cards -> 2 aria-hidden pointer-events-none paper deck back layers
    const layersAt3 = Array.from(document.querySelectorAll('[data-deck-layer]'));
    expect(layersAt3).toHaveLength(2);
    expect(layersAt3.every((el) => el.getAttribute('aria-hidden') === 'true')).toBe(true);
    expect(layersAt3.every((el) => el.className.includes('pointer-events-none'))).toBe(true);

    // Top bar accent, speed, and pause controls fire playTap()
    fireEvent.click(screen.getByRole('button', { name: /切換發音口音/ }));
    fireEvent.click(screen.getByRole('button', { name: /切換語速/ }));
    fireEvent.click(screen.getByRole('button', { name: '暫停計時' }));
    expect(tapSpy).toHaveBeenCalledTimes(3);

    // Card 1 -> grade 識晒 -> fires playSparkle() + playSwitch(), remaining drops to 2 (1 deck back layer)
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    switchSpy.mockClear();
    const card1Opt = screen
      .getByRole('group', { name: '選擇填入空格嘅詞彙' })
      .querySelector('button')!;
    fireEvent.click(card1Opt);
    fireEvent.click(screen.getByRole('button', { name: /識晒/ }));

    expect(sparkleSpy).toHaveBeenCalledTimes(1);
    expect(switchSpy).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('[data-deck-layer]')).toHaveLength(1);
    expect(document.querySelector('[data-deck-layer="1"]')).not.toBeNull();

    // Card 2 -> grade 有啲難 -> fires playTap() + playSwitch(), remaining drops to 1 (0 deck back layers)
    tapSpy.mockClear();
    switchSpy.mockClear();
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    switchSpy.mockClear();
    const card2Opt = screen
      .getByRole('group', { name: '選擇填入空格嘅詞彙' })
      .querySelector('button')!;
    fireEvent.click(card2Opt);
    fireEvent.click(screen.getByRole('button', { name: /有啲難/ }));

    expect(tapSpy).toHaveBeenCalledTimes(1);
    expect(switchSpy).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('[data-deck-layer]')).toHaveLength(0);

    // Card 3 (final card) -> grade 識晒 -> enters StudyCompleteView, fires playComplete() and does NOT fire playSwitch()
    switchSpy.mockClear();
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    switchSpy.mockClear();
    const card3Opt = screen
      .getByRole('group', { name: '選擇填入空格嘅詞彙' })
      .querySelector('button')!;
    fireEvent.click(card3Opt);
    fireEvent.click(screen.getByRole('button', { name: /識晒/ }));
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText('訓練完成')).toBeTruthy();
    expect(completeSpy).toHaveBeenCalledTimes(1);
    expect(switchSpy).not.toHaveBeenCalled();
  });

  it('triggers SparkleBurst, AudioWaveform across all 5 StudyCardPrompt audio buttons, and answer/star/rating SFX', () => {
    const correctSpy = vi.spyOn(soundFx, 'playCorrect');
    const wrongSpy = vi.spyOn(soundFx, 'playWrong');
    const sparkleSpy = vi.spyOn(soundFx, 'playSparkle');
    const tapSpy = vi.spyOn(soundFx, 'playTap');

    const entry = VOCAB_BY_ID['v001'];
    const speakingStub: UseSpeechReturn = {
      isSupported: true,
      isSpeaking: true,
      activeAudioKey: null,
      speak: vi.fn(),
      stop: vi.fn(),
      availableAccent: 'en-GB',
    };

    const { rerender, unmount } = render(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="user">
          <StudyCardPrompt
            item={{
              entry,
              stage: 'learn_mcq',
              isNew: true,
              isDue: false,
              overdueDays: 0,
              attemptKey: 1,
              requeuedThisSession: false,
            }}
            isStarred={false}
            onToggleStar={vi.fn()}
            speech={speakingStub}
            onGrade={vi.fn()}
          />
        </MotionConfig>
      </LazyMotion>
    );

    // Audio buttons 1 & 2 (Learn Card Word & Example) show 3-bar AudioWaveform + ripple only when active
    const learnWordBtn = screen.getByRole('button', { name: `朗讀單字 ${entry.word}` });
    const learnExampleBtn = screen.getByRole('button', { name: '朗讀例句' });
    fireEvent.click(learnWordBtn);
    expect(learnWordBtn.querySelector('[data-audio-waveform="true"][data-active="true"]')).not.toBeNull();
    expect(learnWordBtn.querySelectorAll('[data-waveform-bar]')).toHaveLength(3);
    expect(learnExampleBtn.querySelector('[data-audio-waveform="true"]')).toBeNull();

    fireEvent.click(learnExampleBtn);
    expect(learnExampleBtn.querySelector('[data-audio-waveform="true"][data-active="true"]')).not.toBeNull();
    expect(learnWordBtn.querySelector('[data-audio-waveform="true"]')).toBeNull();

    // Star button: false -> true emits golden SparkleBurst + playSparkle()
    fireEvent.click(screen.getByRole('button', { name: `收藏 ${entry.word}` }));
    expect(sparkleSpy).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[data-sparkle-burst="true"][data-tone="gold"]')).not.toBeNull();

    // Unstarring emits playTap() (no extra sparkle)
    rerender(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="user">
          <StudyCardPrompt
            item={{
              entry,
              stage: 'learn_mcq',
              isNew: true,
              isDue: false,
              overdueDays: 0,
              attemptKey: 1,
              requeuedThisSession: false,
            }}
            isStarred
            onToggleStar={vi.fn()}
            speech={speakingStub}
            onGrade={vi.fn()}
          />
        </MotionConfig>
      </LazyMotion>
    );
    tapSpy.mockClear();
    fireEvent.click(screen.getByRole('button', { name: `取消收藏 ${entry.word}` }));
    expect(tapSpy).toHaveBeenCalledTimes(1);
    expect(sparkleSpy).toHaveBeenCalledTimes(1);

    // MCQ correct pick -> playCorrect() + pine SparkleBurst on chosen option + revealed Cloze span
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    const correctBtn = Array.from(
      screen.getByRole('group', { name: '選擇填入空格嘅詞彙' }).querySelectorAll('button')
    ).find((b) => b.textContent?.includes(entry.clozeAnswer))!;
    fireEvent.click(correctBtn);

    expect(correctSpy).toHaveBeenCalledTimes(1);
    expect(correctBtn.querySelector('[data-sparkle-burst="true"][data-tone="pine"]')).not.toBeNull();
    expect(document.querySelector('[data-cloze-revealed="true"]')?.textContent).toBe(
      entry.clozeAnswer
    );

    // Audio buttons 4 & 5 (Post-Answer 單字 & 例句) show 3-bar AudioWaveform when active
    const bannerWordBtn = screen.getByRole('button', { name: '單字' });
    const bannerExampleBtn = screen.getByRole('button', { name: '例句' });
    fireEvent.click(bannerWordBtn);
    expect(bannerWordBtn.querySelector('[data-audio-waveform="true"][data-active="true"]')).not.toBeNull();
    expect(bannerExampleBtn.querySelector('[data-audio-waveform="true"]')).toBeNull();

    fireEvent.click(bannerExampleBtn);
    expect(bannerExampleBtn.querySelector('[data-audio-waveform="true"][data-active="true"]')).not.toBeNull();
    expect(bannerWordBtn.querySelector('[data-audio-waveform="true"]')).toBeNull();
    unmount();

    // Stage 3 Dictation: Audio button 3 (播放例句語音) shows 3-bar AudioWaveform + wrong submission fires playWrong()
    const { unmount: unmountDictation } = render(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="user">
          <StudyCardPrompt
            item={{
              entry,
              stage: 'cloze_audio_type',
              isNew: false,
              isDue: true,
              overdueDays: 1,
              attemptKey: 2,
              requeuedThisSession: false,
            }}
            isStarred={false}
            onToggleStar={vi.fn()}
            speech={speakingStub}
            onGrade={vi.fn()}
          />
        </MotionConfig>
      </LazyMotion>
    );

    const dictationPlayBtn = screen.getByRole('button', { name: '播放例句語音' });
    fireEvent.click(dictationPlayBtn);
    expect(
      dictationPlayBtn.querySelector('[data-audio-waveform="true"][data-active="true"]')
    ).not.toBeNull();
    expect(dictationPlayBtn.querySelectorAll('[data-waveform-bar]')).toHaveLength(3);

    fireEvent.change(screen.getByLabelText(/主動串字輸入/), {
      target: { value: 'wrongword' },
    });
    fireEvent.click(screen.getByRole('button', { name: '檢查' }));
    expect(wrongSpy).toHaveBeenCalledTimes(1);
    expect(document.querySelector('.cloze-blank')?.className).toContain('ui-wrong-shake');
    unmountDictation();

    // Stage 2 Guided Cloze correct submission -> playCorrect() + pine SparkleBurst in status banner
    correctSpy.mockClear();
    const { unmount: unmountGuided } = render(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="user">
          <StudyCardPrompt
            item={{
              entry,
              stage: 'cloze_guided',
              isNew: false,
              isDue: true,
              overdueDays: 1,
              attemptKey: 3,
              requeuedThisSession: false,
            }}
            isStarred={false}
            onToggleStar={vi.fn()}
            speech={{ ...speakingStub, isSpeaking: false }}
            onGrade={vi.fn()}
          />
        </MotionConfig>
      </LazyMotion>
    );
    fireEvent.change(screen.getByLabelText(/輸入空格詞彙/), {
      target: { value: entry.clozeAnswer },
    });
    fireEvent.click(screen.getByRole('button', { name: '檢查' }));
    expect(correctSpy).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole('status').querySelector('[data-sparkle-burst="true"][data-tone="pine"]')
    ).not.toBeNull();

    // Grading 重溫 fires playTap()
    tapSpy.mockClear();
    fireEvent.click(screen.getByRole('button', { name: /重溫/ }));
    expect(tapSpy).toHaveBeenCalledTimes(1);
    unmountGuided();

    // MCQ wrong pick -> playWrong() without pine SparkleBurst
    wrongSpy.mockClear();
    correctSpy.mockClear();
    render(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="user">
          <StudyCardPrompt
            item={{
              entry,
              stage: 'learn_mcq',
              isNew: true,
              isDue: false,
              overdueDays: 0,
              attemptKey: 4,
              requeuedThisSession: false,
            }}
            isStarred={false}
            onToggleStar={vi.fn()}
            speech={{ ...speakingStub, isSpeaking: false }}
            onGrade={vi.fn()}
          />
        </MotionConfig>
      </LazyMotion>
    );
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    const wrongOpt = entry.distractors[0];
    const wrongBtn = Array.from(
      screen.getByRole('group', { name: '選擇填入空格嘅詞彙' }).querySelectorAll('button')
    ).find((b) => b.textContent?.includes(wrongOpt))!;
    fireEvent.click(wrongBtn);
    expect(wrongSpy).toHaveBeenCalledTimes(1);
    expect(correctSpy).not.toHaveBeenCalled();
    expect(document.querySelector('[data-sparkle-burst="true"][data-tone="pine"]')).toBeNull();
  });

  it('enforces cross-state layout stability across C-01..C-05 (smooth Stage 2/3 collapse, unified feedback banner, MCQ 重睇 placeholder, frosted topbar, and equal-height CompleteView grid)', async () => {
    const entry = VOCAB_BY_ID['v001'];
    const speechStub: UseSpeechReturn = {
      isSupported: true,
      isSpeaking: false,
      activeAudioKey: null,
      speak: vi.fn(),
      stop: vi.fn(),
      availableAccent: 'en-GB',
    };

    // C-04: StudySession sticky topbar has frosted paper backdrop and hairline-default border
    const { unmount: unmountSession } = render(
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
    const stickyHeader = document.querySelector('header');
    expect(stickyHeader).not.toBeNull();
    expect(stickyHeader?.className).toContain('sticky');
    expect(stickyHeader?.className).toContain('bg-paper-canvas/94');
    expect(stickyHeader?.className).toContain('backdrop-blur-md');
    expect(stickyHeader?.className).toContain('border-b');
    expect(stickyHeader?.className).toContain('border-hairline-default');
    unmountSession();

    // C-02 & C-03: Stage 1 MCQ keeps 重睇 as invisible placeholder after reveal & uses unified 2-tier mobile feedback banner
    const { unmount: unmountMcq } = render(
      <StudyCardPrompt
        item={{
          entry,
          stage: 'learn_mcq',
          isNew: true,
          isDue: false,
          overdueDays: 0,
          attemptKey: 1,
          requeuedThisSession: false,
        }}
        isStarred={false}
        onToggleStar={vi.fn()}
        speech={speechStub}
        onGrade={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    const reviewBtnBefore = screen.getByRole('button', { name: '重睇' }) as HTMLButtonElement;
    expect(reviewBtnBefore.disabled).toBe(false);
    expect(reviewBtnBefore.className).not.toContain('invisible');
    expect(reviewBtnBefore.getAttribute('aria-hidden')).toBeNull();

    const wrongOption = entry.distractors[0];
    const wrongBtn = Array.from(
      screen.getByRole('group', { name: '選擇填入空格嘅詞彙' }).querySelectorAll('button')
    ).find((b) => b.textContent?.includes(wrongOption))!;
    fireEvent.click(wrongBtn);

    // 重睇 stays mounted in DOM as invisible non-interactive placeholder (0px Meta rail shift, zero inline pointerEvents)
    expect(screen.queryByRole('button', { name: '重睇' })).toBeNull();
    const reviewPlaceholder = Array.from(document.querySelectorAll('button')).find(
      (btn) => btn.textContent?.trim() === '重睇'
    ) as HTMLButtonElement | undefined;
    expect(reviewPlaceholder).toBeDefined();
    expect(reviewPlaceholder?.className).toContain('invisible');
    expect(reviewPlaceholder?.className).toContain('pointer-events-none');
    expect(reviewPlaceholder?.getAttribute('aria-hidden')).toBe('true');
    expect(reviewPlaceholder?.tabIndex).toBe(-1);
    expect(reviewPlaceholder?.disabled).toBe(true);
    expect(reviewPlaceholder?.style.pointerEvents).toBe('');

    // Feedback banner uses <sm flex-col items-stretch gap-2.5 two-tier layout & compact 「問 Gemini」 button with full aria-label
    const statusEl = screen.getByRole('status');
    const bannerRow = statusEl.parentElement!;
    expect(bannerRow.className).toContain('flex-col');
    expect(bannerRow.className).toContain('items-stretch');
    expect(bannerRow.className).toContain('gap-2.5');
    expect(bannerRow.className).toContain('sm:flex-row');

    const askGeminiBtn = screen.getByRole('button', { name: '問 Gemini 點解錯' });
    expect(askGeminiBtn.textContent?.trim()).toBe('問 Gemini');
    expect(askGeminiBtn.getAttribute('aria-label')).toBe('問 Gemini 點解錯');
    expect(askGeminiBtn.className).toContain('px-2.5');
    expect(askGeminiBtn.className).toContain('text-xs');
    expect(askGeminiBtn.className).toContain('sm:text-sm');
    expect(askGeminiBtn.className).toContain('whitespace-nowrap');

    const wordBtn = screen.getByRole('button', { name: '單字' });
    const exampleBtn = screen.getByRole('button', { name: '例句' });
    expect(wordBtn.className).toContain('px-2.5');
    expect(wordBtn.className).toContain('text-xs');
    expect(exampleBtn.className).toContain('px-2.5');
    expect(exampleBtn.className).toContain('text-xs');
    unmountMcq();

    // C-01: Stage 2 (cloze_guided) & Stage 3 (cloze_audio_type) wrap input zones in MotionCollapse without parent space-y shift
    const { unmount: unmountGuided } = render(
      <StudyCardPrompt
        item={{
          entry,
          stage: 'cloze_guided',
          isNew: false,
          isDue: true,
          overdueDays: 1,
          attemptKey: 2,
          requeuedThisSession: false,
        }}
        isStarred={false}
        onToggleStar={vi.fn()}
        speech={speechStub}
        onGrade={vi.fn()}
      />
    );
    const guidedSentenceParent = document.querySelector('.cloze-blank')?.closest('p')?.parentElement;
    expect(guidedSentenceParent?.className).not.toContain('space-y-5');
    expect(screen.getByLabelText(/輸入空格詞彙/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '顯示答案' }));
    expect(screen.queryByLabelText(/輸入空格詞彙/)).toBeNull();
    expect(screen.queryByTestId('guided-mask')).toBeNull();
    expect(document.querySelector('.cloze-blank')?.textContent).toBe(entry.clozeAnswer);
    unmountGuided();

    const { unmount: unmountDictation } = render(
      <StudyCardPrompt
        item={{
          entry,
          stage: 'cloze_audio_type',
          isNew: false,
          isDue: true,
          overdueDays: 1,
          attemptKey: 3,
          requeuedThisSession: false,
        }}
        isStarred={false}
        onToggleStar={vi.fn()}
        speech={speechStub}
        onGrade={vi.fn()}
      />
    );
    expect(screen.getByLabelText(/主動串字輸入/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '顯示答案' }));
    expect(screen.queryByLabelText(/主動串字輸入/)).toBeNull();
    expect(screen.getByRole('button', { name: '播放例句語音' })).toBeTruthy();
    expect(document.querySelector('.cloze-blank')?.textContent).toBe(entry.clozeAnswer);
    unmountDictation();

    // C-05: StudyCompleteView shows fallback hero accuracy when streak is 0 & compact MM:SS duration for <1 min
    const { unmount: unmountComplete } = render(
      <StudyCompleteView
        mode="floor2"
        cardsReviewed={3}
        newWordsLearned={2}
        correctCount={2}
        totalAttempts={3}
        durationSec={45}
        currentStreak={0}
        reviewedEntries={[{ entry, wasCorrect: true, outcome: 'solid' }]}
        tomorrowDueCount={3}
        speech={speechStub}
        onReturnHome={vi.fn()}
        onNavigateDashboard={vi.fn()}
      />
    );
    expect(screen.getByText('本次準確率')).toBeTruthy();
    const shortDuration = screen.getByLabelText('45 秒');
    expect(shortDuration.textContent).toBe('00:45');
    expect(shortDuration.className).toContain('whitespace-nowrap');
    const metricGrid = screen.getByText('複習張數').closest('.grid');
    expect(metricGrid?.className).toContain('items-stretch');
    unmountComplete();
  });

  it('enforces Cloze anti-spoiler lock on blank and target tokens before answer, allows supporting-word lookup + harvest, unlocks full revealed sentence after answer, and displays harvested badge', async () => {
    const speechStub: UseSpeechReturn = {
      isSupported: true,
      isSpeaking: false,
      activeAudioKey: null,
      speak: vi.fn(),
      stop: vi.fn(),
      availableAccent: 'en-GB',
    };

    const baseEntry = VOCAB_BY_ID['v001'];
    const customEntry: VocabEntry = {
      ...baseEntry,
      id: 'h-test-01',
      source: 'harvested',
      clozeSentence:
        'Expanding coastal wetlands and sterile buffers help ______ seasonal surges beyond mitigation.',
      clozeAnswer: 'mitigate',
    };
    const resolvedFullSentence = customEntry.clozeSentence.replace(
      '______',
      customEntry.clozeAnswer
    );

    const { unmount } = render(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="user">
          <AppStoreProvider>
            <WordLookupProvider>
              <StudyCardPrompt
                item={{
                  entry: customEntry,
                  stage: 'cloze_guided',
                  isNew: false,
                  isDue: true,
                  overdueDays: 1,
                  attemptKey: 1,
                  requeuedThisSession: false,
                }}
                isStarred={false}
                onToggleStar={vi.fn()}
                speech={speechStub}
                onGrade={vi.fn()}
              />
            </WordLookupProvider>
          </AppStoreProvider>
        </MotionConfig>
      </LazyMotion>
    );
    await act(async () => {
      await Promise.resolve();
    });

    // Harvested entry displays subtle pine 「自收詞」 badge in the top meta rail
    const harvestedBadge = document.querySelector('[data-harvested-badge="true"]');
    expect(harvestedBadge).not.toBeNull();
    expect(harvestedBadge?.textContent).toBe('自收詞');

    // Pre-answer (empty blank): blank stays static (no InteractiveText), acceptedForm "mitigation" is disabled
    const blankBefore = document.querySelector('.cloze-blank') as HTMLElement;
    expect(blankBefore.getAttribute('data-state')).toBe('empty');
    expect(blankBefore.getAttribute('aria-label')).toBe('待填空格');
    expect(blankBefore.querySelector('[data-lookup-word]')).toBeNull();
    expect(document.querySelector('[data-lookup-word="mitigation"]')).toBeNull();

    // Supporting word "wetlands" IS clickable before answer and saves non-spoiler ______ sentence on harvest
    const wetlandsBtn = document.querySelector(
      '[data-lookup-word="wetlands"]'
    ) as HTMLButtonElement;
    expect(wetlandsBtn).not.toBeNull();
    fireEvent.click(wetlandsBtn);

    const wetlandDialog = screen.getByRole('dialog', { name: '查詞：wetland' });
    expect(within(wetlandDialog).getByText(/濕地/)).toBeTruthy();
    await act(async () => {
      fireEvent.click(within(wetlandDialog).getByRole('button', { name: '＋加入溫書' }));
      await Promise.resolve();
    });

    const savedBeforeReveal = loadLocalState('default').harvestedWords?.wetland;
    expect(savedBeforeReveal).toBeTruthy();
    expect(savedBeforeReveal?.status).toBe('pending');
    expect(savedBeforeReveal?.sourceWordId).toBe(customEntry.id);
    expect(savedBeforeReveal?.sourceSentence).toBe(customEntry.clozeSentence);
    expect(savedBeforeReveal?.sourceSentence).toContain('______');
    expect(savedBeforeReveal?.sourceSentence).not.toContain('help mitigate');

    // Dismiss popover via Escape
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();

    // Pre-answer (filled blank while typing): blank STILL remains pure static text
    const guidedInput = screen.getByLabelText(/輸入空格詞彙/) as HTMLInputElement;
    fireEvent.change(guidedInput, { target: { value: 'mitigate' } });
    const blankFilled = document.querySelector('.cloze-blank') as HTMLElement;
    expect(blankFilled.getAttribute('data-state')).toBe('filled');
    expect(blankFilled.getAttribute('aria-label')).toBe('已填：mitigate');
    expect(blankFilled.querySelector('[data-lookup-word]')).toBeNull();

    // Submit answer -> full sentence (including revealed answer and formerly disabled "mitigation") unlocks!
    fireEvent.click(screen.getByRole('button', { name: '檢查' }));
    const blankRevealed = document.querySelector('.cloze-blank') as HTMLElement;
    expect(blankRevealed.getAttribute('data-state')).toBe('correct');
    expect(blankRevealed.querySelector('[data-cloze-revealed="true"]')?.textContent).toBe(
      'mitigate'
    );
    expect(blankRevealed.querySelector('[data-lookup-word="mitigate"]')).not.toBeNull();
    expect(document.querySelector('[data-lookup-word="mitigation"]')).not.toBeNull();

    // Clicking supporting word "sterile" after reveal records the full revealed sentence
    const sterileBtn = document.querySelector(
      '[data-lookup-word="sterile"]'
    ) as HTMLButtonElement;
    expect(sterileBtn).not.toBeNull();
    fireEvent.click(sterileBtn);

    const sterileDialog = screen.getByRole('dialog', { name: '查詞：sterile' });
    await act(async () => {
      fireEvent.click(within(sterileDialog).getByRole('button', { name: '＋加入溫書' }));
      await Promise.resolve();
    });
    const savedAfterReveal = loadLocalState('default').harvestedWords?.sterile;
    expect(savedAfterReveal?.sourceSentence).toBe(resolvedFullSentence);
    expect(savedAfterReveal?.sourceSentence).not.toContain('______');

    // Post-answer analysis fields (upgradeFrom, collocations, ieltsTip, expanded example/paraphrases) expose InteractiveText
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.querySelector('[data-lookup-word="cushion"]')).not.toBeNull();
    expect(document.querySelector('[data-lookup-word="adverse"]')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /展開詳情/ }));
    expect(document.querySelector('[data-lookup-word="destructive"]')).not.toBeNull();
    unmount();

    // MCQ option buttons remain pure static buttons (no nested InteractiveText buttons inside MCQ options)
    render(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="user">
          <AppStoreProvider>
            <WordLookupProvider>
              <StudyCardPrompt
                item={{
                  entry: baseEntry,
                  stage: 'learn_mcq',
                  isNew: true,
                  isDue: false,
                  overdueDays: 0,
                  attemptKey: 2,
                  requeuedThisSession: false,
                }}
                isStarred={false}
                onToggleStar={vi.fn()}
                speech={speechStub}
                onGrade={vi.fn()}
              />
            </WordLookupProvider>
          </AppStoreProvider>
        </MotionConfig>
      </LazyMotion>
    );
    await act(async () => {
      await Promise.resolve();
    });

    // Core entry does NOT show harvested badge; headword stays static
    expect(document.querySelector('[data-harvested-badge="true"]')).toBeNull();
    const headwordEl = screen.getByRole('heading', { level: 2, name: baseEntry.word });
    expect(headwordEl.querySelector('[data-lookup-word]')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    const mcqGroup = screen.getByRole('group', { name: '選擇填入空格嘅詞彙' });
    expect(mcqGroup.querySelectorAll('button')).toHaveLength(4);
    expect(mcqGroup.querySelector('[data-lookup-word]')).toBeNull();
  });

  it('supports interactive word lookup on Study Learn examples and auto-closes popover on phase switch, card change, and session completion', async () => {
    render(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="user">
          <AppStoreProvider>
            <WordLookupProvider>
              <StudySession
                mode="floor2"
                onExit={vi.fn()}
                onNavigateDashboard={vi.fn()}
              />
            </WordLookupProvider>
          </AppStoreProvider>
        </MotionConfig>
      </LazyMotion>
    );
    await act(async () => {
      await Promise.resolve();
    });

    // Card 1 Learn face: click supporting word "wetlands" in exampleSentence -> opens lookup dialog
    expect(screen.getByText('1 / 3')).toBeTruthy();
    const learnWetlandsBtn = document.querySelector(
      '[data-lookup-word="wetlands"]'
    ) as HTMLButtonElement;
    expect(learnWetlandsBtn).not.toBeNull();
    fireEvent.click(learnWetlandsBtn);
    expect(screen.getByRole('dialog', { name: '查詞：wetland' })).toBeTruthy();

    // Switching from Learn -> MCQ closes the open lookup popover automatically
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    // Answer Card 1 MCQ -> open lookup popover inside post-answer analysis -> grading Card 1 closes popover on card advance
    const card1Opt = screen
      .getByRole('group', { name: '選擇填入空格嘅詞彙' })
      .querySelector('button')!;
    fireEvent.click(card1Opt);
    const analysisWordBtn = document.querySelector(
      '[data-lookup-word="adverse"]'
    ) as HTMLButtonElement;
    expect(analysisWordBtn).not.toBeNull();
    fireEvent.click(analysisWordBtn);
    expect(screen.getByRole('dialog')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /識晒/ }));
    expect(screen.getByText('2 / 3')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();

    // Complete Card 2 cleanly
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    fireEvent.click(
      screen.getByRole('group', { name: '選擇填入空格嘅詞彙' }).querySelector('button')!
    );
    fireEvent.click(screen.getByRole('button', { name: /識晒/ }));
    expect(screen.getByText('3 / 3')).toBeTruthy();

    // Card 3 (final card): open lookup popover after answering -> grading into StudyCompleteView closes popover automatically
    fireEvent.click(screen.getByRole('button', { name: '開始測試' }));
    fireEvent.click(
      screen.getByRole('group', { name: '選擇填入空格嘅詞彙' }).querySelector('button')!
    );
    const card3LookupBtn = document.querySelector('[data-lookup-word]') as HTMLButtonElement;
    expect(card3LookupBtn).not.toBeNull();
    fireEvent.click(card3LookupBtn);
    expect(screen.getByRole('dialog')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /識晒/ }));
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText('訓練完成')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
