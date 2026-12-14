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
import { MarkdownView } from '../../../components/ui';
import { WordLookupProvider } from '../../../components/vocab';
import {
  createDefaultAppState,
  loadLocalState,
  saveLocalState,
} from '../../../lib/storage';
import { setSupabaseClientOverride } from '../../../lib/supabaseSync';
import * as soundFx from '../../../lib/soundFx';
import { preloadClickLexicon } from '../../../lib/wordLookup';
import { SundayStudioView } from '../SundayStudioView';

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

describe('SundayStudioView', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
    setSupabaseClientOverride(createOfflineSupabaseMock());
  });

  afterEach(() => {
    cleanup();
    setSupabaseClientOverride(null);
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('copies Gemini prompt with /ielts8-examiner and ielts8-score footer, matches inflected words, folds BYOK, and switches to speaking mode', async () => {
    const writeText = vi.fn(async (_text: string) => undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    const onOpenSyncModal = vi.fn();
    render(
      <AppStoreProvider>
        <SundayStudioView onOpenSyncModal={onOpenSyncModal} />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    // Empty prompt copy warns instead of copying "(學生尚未輸入內容)"
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: '複製 Prompt 去 Gemini 批改' }),
      );
    });
    expect(writeText).not.toHaveBeenCalled();
    expect(openSpy).not.toHaveBeenCalled();
    expect(screen.getByText(/請先輸入短文/)).toBeTruthy();

    // Select Universal Argument topic where v001 'mitigate' is first word
    fireEvent.change(screen.getByLabelText('主題'), {
      target: { value: 'argument' },
    });

    // Collapsible 思路 hint toggles cleanly on demand and keeps >= 44×44px touch target
    const hintBtn = screen.getByRole('button', { name: '思路' });
    expect(hintBtn.className).toContain('min-h-11');
    expect(hintBtn.className).toContain('min-w-11');
    expect(hintBtn.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(hintBtn);
    expect(hintBtn.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(hintBtn);
    expect(hintBtn.getAttribute('aria-expanded')).toBe('false');

    const textarea = screen.getByLabelText('短文');
    fireEvent.change(textarea, {
      target: { value: 'Public subsidies have mitigated long-term economic risks.' },
    });

    expect(screen.getByText('已用 1 / 5')).toBeTruthy();
    expect(screen.getByText('7 / 80 字')).toBeTruthy();

    // Tap chip to verify localized POS_LABELS + detail panel renders cleanly + Escape closes
    fireEvent.click(screen.getByRole('button', { name: /mitigate/i }));
    expect(screen.getByLabelText('mitigate 詞彙詳情')).toBeTruthy();
    expect(screen.getByText('動詞')).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByLabelText('mitigate 詞彙詳情')).toBeNull();

    // Primary Hero Flow: Copy prompt to Gemini (/ielts8-examiner + ielts8-score footer)
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: '複製 Prompt 去 Gemini 批改' }),
      );
    });
    expect(writeText).toHaveBeenCalledTimes(1);
    const copiedPrompt = writeText.mock.calls[0][0];
    expect(copiedPrompt.startsWith('/ielts8-examiner\n')).toBe(true);
    expect(copiedPrompt).toContain('Public subsidies have mitigated');
    expect(copiedPrompt).toContain('切勿因單段練習未達 250 字');
    expect(copiedPrompt).toContain('```ielts8-score');
    expect(openSpy).toHaveBeenCalledWith(
      'https://gemini.google.com/app',
      '_blank',
      'noopener,noreferrer',
    );
    expect(screen.getByRole('status').textContent).toContain('已複製批改 Prompt');

    // Secondary BYOK direct review is collapsed by default inside <details>
    const byokSummary = screen.getByText('進階：自備 API Key');
    const byokDetails = byokSummary.closest('details') as HTMLDetailsElement;
    expect(byokDetails).toBeTruthy();
    expect(byokDetails.open).toBe(false);

    // Expanding BYOK reveals missing-key inline prompt & settings route
    byokDetails.open = true;
    fireEvent.click(screen.getByRole('button', { name: 'AI 批改' }));
    expect(screen.getByText(/未設定本機 AI Key/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '前往 AI 設定' }));
    expect(onOpenSyncModal).toHaveBeenCalledWith('ai');

    // Save draft into history
    fireEvent.click(screen.getByRole('button', { name: '保存' }));
    expect(screen.getByText('1 篇')).toBeTruthy();

    // Switch to Speaking 1-min mode: essay textarea MUST be hidden, control bar + upgradeFrom visible
    fireEvent.click(screen.getByRole('tab', { name: '口說 (1 分鐘)' }));
    expect(screen.queryByLabelText('短文')).toBeNull();
    expect(screen.getByText('01:00')).toBeTruthy();
    expect(screen.getByText(/reduce \/ lessen → mitigate/)).toBeTruthy();

    // Mark a cue word as spoken and log speaking completion into history
    const markBtns = screen.getAllByRole('button', { name: '標記' });
    fireEvent.click(markBtns[0]);
    expect(screen.getByText('1 / 5 詞')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '完成' }));
    expect(screen.getByText('2 篇')).toBeTruthy();
  });

  it('pastes bare single-line JSON Gemini feedback via clipboard or manual fallback, renders monochrome score bar, hides raw JSON visually, preserves raw aiFeedback, and tags history with Band score', async () => {
    const bareJsonFeedback = [
      '### 1. 評分估算',
      '單段論點聚焦，`mitigate` 搭配自然。',
      '',
      'ielts8-score',
      '{"tr":7.5,"cc":7.0,"lr":8.0,"gra":6.5,"overall":7.5,"topFix":"補強第三句因果轉折並檢查單複數一致性。"}',
    ].join('\n');

    const readText = vi.fn(async () => bareJsonFeedback);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: vi.fn(async () => undefined),
        readText,
      },
    });

    render(
      <AppStoreProvider>
        <SundayStudioView onOpenSyncModal={vi.fn()} />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.change(screen.getByLabelText('主題'), {
      target: { value: 'argument' },
    });
    fireEvent.change(screen.getByLabelText('短文'), {
      target: {
        value: 'Targeted subsidies can mitigate fiscal shocks while sustaining urban resilience.',
      },
    });

    // One-click clipboard read & auto-score
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: '貼上 Gemini 評語並自動記分' }),
      );
    });

    expect(readText).toHaveBeenCalledTimes(1);

    // Monochrome Band score bar renders Overall + TR/CC/LR/GRA + topFix
    const scoreBars = screen.getAllByLabelText('IELTS 評分摘要 Overall 7.5');
    expect(scoreBars).toHaveLength(2); // hero feedback panel + history item
    const heroBar = within(scoreBars[0]);
    expect(heroBar.getByText('Overall Band')).toBeTruthy();
    expect(heroBar.getByText('TR')).toBeTruthy();
    expect(heroBar.getByText('CC')).toBeTruthy();
    expect(heroBar.getByText('LR')).toBeTruthy();
    expect(heroBar.getByText('GRA')).toBeTruthy();
    expect(heroBar.getAllByText('7.5').length).toBeGreaterThanOrEqual(2);
    expect(heroBar.getByText('7.0')).toBeTruthy();
    expect(heroBar.getByText('8.0')).toBeTruthy();
    expect(heroBar.getByText('6.5')).toBeTruthy();
    expect(heroBar.getByText('補強第三句因果轉折並檢查單複數一致性。')).toBeTruthy();

    // Prose Markdown renders cleanly while trailing raw JSON & orphaned header are hidden visually
    expect(
      screen.getAllByRole('heading', { level: 4, name: '1. 評分估算' }),
    ).toHaveLength(2);
    expect(screen.queryByText(/"tr":7\.5/)).toBeNull();
    expect(screen.queryByText(/"topFix"/)).toBeNull();
    expect(screen.queryByText(/ielts8-score/)).toBeNull();

    // History summary row displays crisp monochrome Band tag
    const historyHeading = screen.getByRole('heading', { name: '產出紀錄' });
    const historySection = historyHeading.closest('section')!;
    expect(within(historySection).getByText('Band 7.5')).toBeTruthy();
    expect(within(historySection).queryByText(/"tr":7\.5/)).toBeNull();

    // Persisted WritingEntry preserves raw aiFeedback completely intact (including bare JSON)
    const savedState = loadLocalState('default');
    expect(savedState?.writings).toHaveLength(1);
    expect(savedState?.writings[0].aiFeedback).toBe(bareJsonFeedback);

    // Manual paste fallback when clipboard readText is denied (e.g. iOS Safari)
    readText.mockRejectedValueOnce(new Error('Permission denied'));
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: '貼上 Gemini 評語並自動記分' }),
      );
    });

    const pasteTextarea = screen.getByLabelText(
      '貼上 Gemini 完整評語',
    ) as HTMLTextAreaElement;
    const fencedFeedback = [
      '### 1. 評分估算',
      '詞彙精準度達 Band 8.0 水準。',
      '',
      '```ielts8-score',
      '{"tr": 8.0, "cc": 7.5, "lr": 8.0, "gra": 8.5, "overall": 8.0, "topFix": "以名詞化精簡開首句。"}',
      '```',
    ].join('\n');

    fireEvent.change(pasteTextarea, { target: { value: fencedFeedback } });
    fireEvent.click(screen.getByRole('button', { name: '套用評語並記分' }));

    expect(screen.getAllByLabelText('IELTS 評分摘要 Overall 8.0')).toHaveLength(2);
    expect(within(historySection).getByText('Band 8.0')).toBeTruthy();
    expect(screen.queryByText(/"gra": 8\.5/)).toBeNull();
    expect(loadLocalState('default')?.writings[0].aiFeedback).toBe(fencedFeedback);
  });

  it('persists unsaved draft across unmount/remount, guards dirty reset/topic switch, and restores saved targetWordIds on history load', async () => {
    const onOpenSyncModal = vi.fn();
    const { unmount } = render(
      <AppStoreProvider>
        <SundayStudioView onOpenSyncModal={onOpenSyncModal} />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.change(screen.getByLabelText('主題'), {
      target: { value: 'argument' },
    });

    // Reroll to batch 2 (curb, foster, bolster, aggravate, deter)
    fireEvent.click(screen.getByRole('button', { name: '換一組' }));
    expect(screen.getByText('2 / 36 組')).toBeTruthy();

    const textarea = screen.getByLabelText('短文') as HTMLTextAreaElement;
    const draftText =
      'Strict laws can curb emissions, foster trust, bolster stability, avoid aggravating risks, and deter waste.';
    fireEvent.change(textarea, { target: { value: draftText } });
    expect(screen.getByText('已用 5 / 5')).toBeTruthy();

    // Unmount (simulating switching to Vocab tab) & remount: draft & reroll batch must be preserved!
    unmount();
    render(
      <AppStoreProvider>
        <SundayStudioView onOpenSyncModal={onOpenSyncModal} />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    const restoredTextarea = screen.getByLabelText('短文') as HTMLTextAreaElement;
    expect(restoredTextarea.value).toBe(draftText);
    expect(screen.getByText('已用 5 / 5')).toBeTruthy();

    // Dirty guard blocks accidental 新草稿 wipe until confirmed
    fireEvent.click(screen.getByRole('button', { name: '新草稿' }));
    expect(screen.getByRole('alertdialog')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '繼續編輯' }));
    expect(restoredTextarea.value).toBe(draftText);

    // Save the rerolled essay into history
    fireEvent.click(screen.getByRole('button', { name: '保存' }));
    expect(screen.getByText('1 篇')).toBeTruthy();

    // Reset back to batch 1 (mitigate..alleviate)
    fireEvent.click(screen.getByRole('button', { name: '重設' }));
    expect(screen.getByRole('button', { name: /mitigate/i })).toBeTruthy();

    // Load saved rerolled entry from history: MUST restore curb..deter (5/5), NOT batch 1 (0/5)
    fireEvent.click(screen.getByRole('button', { name: '載入修改' }));
    expect(screen.getByText('原詞組')).toBeTruthy();
    expect(screen.getByText('已用 5 / 5')).toBeTruthy();
    expect(screen.getByRole('button', { name: /curb/i })).toBeTruthy();

    // Switching topic after saved entry clears activeEntryId & content cleanly (no overwrite)
    fireEvent.change(screen.getByLabelText('主題'), {
      target: { value: 'environment' },
    });
    expect((screen.getByLabelText('短文') as HTMLTextAreaElement).value).toBe('');
    expect(screen.getByText('1 篇')).toBeTruthy();
  });

  it('wires folded BYOK details with customBaseUrl, renders Markdown feedback, surfaces 429 handoff, and stops live mic when switching modes', async () => {
    const trackStop = vi.fn();
    const mockStream = {
      getTracks: () => [{ stop: trackStop }],
    } as unknown as MediaStream;

    class MockMediaRecorder {
      state: 'inactive' | 'recording' = 'inactive';
      mimeType = 'audio/webm';
      ondataavailable: ((ev: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      onerror: (() => void) | null = null;
      static isTypeSupported = () => true;
      start() {
        this.state = 'recording';
      }
      stop() {
        this.state = 'inactive';
        this.ondataavailable?.({ data: new Blob(['abc'], { type: 'audio/webm' }) });
        this.onstop?.();
      }
    }

    vi.stubGlobal('MediaRecorder', MockMediaRecorder);
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn(async () => mockStream) },
    });
    const origCreateObjectURL = URL.createObjectURL;
    const origRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:mock-audio');
    URL.revokeObjectURL = vi.fn();

    try {
      const state = createDefaultAppState('default');
      state.settings.aiProvider = 'openai';
      state.settings.aiModel = 'gpt-4o-mini';
      state.settings.aiCustomBaseUrl = 'https://proxy.example.com/v1';
      state.settings.aiApiKeyLocalOnly = 'sk-test-custom-key';
      saveLocalState(state);

      const fetchMock = vi.fn(
        async (_input: RequestInfo | URL, _init?: RequestInit) =>
          new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    content:
                      '### 1. 評分估算\nLexical Resource: **8.0**（`mitigate` 搭配自然）',
                  },
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          ),
      );
      vi.stubGlobal('fetch', fetchMock);

      render(
        <AppStoreProvider>
          <SundayStudioView onOpenSyncModal={vi.fn()} />
        </AppStoreProvider>,
      );

      await act(async () => {
        await Promise.resolve();
      });

      // BYOK <details> is collapsed by default
      const byokSummary = screen.getByText('進階：自備 API Key');
      const byokDetails = byokSummary.closest('details') as HTMLDetailsElement;
      expect(byokDetails.open).toBe(false);
      byokDetails.open = true;

      expect(screen.getByRole('button', { name: /AI 設定（OpenAI/ })).toBeTruthy();
      expect(
        screen.getByText('自訂端點：https://proxy.example.com/v1'),
      ).toBeTruthy();

      fireEvent.change(screen.getByLabelText('短文'), {
        target: {
          value: 'Targeted policies can mitigate long-term inequalities effectively.',
        },
      });

      fireEvent.click(screen.getByRole('button', { name: 'AI 批改' }));

      await waitFor(() => {
        expect(
          screen.getAllByRole('heading', { level: 4, name: '1. 評分估算' }),
        ).toHaveLength(2);
      });
      expect(screen.queryByText(/###/)).toBeNull();
      expect(screen.queryByText(/\*\*8\.0\*\*/)).toBeNull();
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock.mock.calls[0][0]).toBe(
        'https://proxy.example.com/v1/chat/completions',
      );
      expect(screen.getAllByText('AI 評語').length).toBeGreaterThanOrEqual(2);

      // Verify 429 rate-limit alert surfaces inline copy-prompt button
      fetchMock.mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { message: 'Quota exceeded' } }), {
          status: 429,
          headers: { 'Content-Type': 'application/json' },
        }),
      );
      fireEvent.click(screen.getByRole('button', { name: 'AI 批改' }));
      await waitFor(() => {
        expect(screen.getByRole('alert').textContent).toContain('429');
      });
      const alertBox = screen.getByRole('alert');
      expect(alertBox.querySelector('button')?.textContent).toContain(
        '複製 Prompt 去 Gemini 批改',
      );

      // Switch to Speaking mode, start mic recording, then switch back to Writing: mic track MUST stop!
      fireEvent.click(screen.getByRole('tab', { name: '口說 (1 分鐘)' }));
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: '開始錄音' }));
        await Promise.resolve();
      });
      expect(screen.getByRole('button', { name: '停止' })).toBeTruthy();

      fireEvent.click(screen.getByRole('tab', { name: '寫作 (80 字)' }));
      expect(trackStop).toHaveBeenCalled();
      cleanup();
    } finally {
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
    }
  });

  it('copies Gemini Live speaking prompt with custom skillName and plays Kokoro audioKey on speaking target words', async () => {
    const writeText = vi.fn(async (_text: string) => undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    const playedAudios: Array<{
      src: string;
      playbackRate: number;
      preservesPitch?: boolean;
      play: ReturnType<typeof vi.fn>;
    }> = [];

    class MockAudio {
      src = '';
      playbackRate = 1;
      defaultPlaybackRate = 1;
      preservesPitch = false;
      paused = true;
      currentTime = 0;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      onpause: (() => void) | null = null;
      play = vi.fn(() => {
        this.paused = false;
        return Promise.resolve();
      });
      pause = vi.fn(() => {
        this.paused = true;
      });
      addEventListener = vi.fn();
      removeEventListener = vi.fn();

      constructor() {
        playedAudios.push(this);
      }
    }
    vi.stubGlobal('Audio', MockAudio);

    const seeded = createDefaultAppState('default');
    seeded.settings.geminiSkillName = 'my-speaking-coach';
    seeded.settings.accent = 'en-GB';
    seeded.settings.speechRate = 0.85;
    saveLocalState(seeded);

    render(
      <AppStoreProvider>
        <SundayStudioView onOpenSyncModal={vi.fn()} />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.change(screen.getByLabelText('主題'), {
      target: { value: 'argument' },
    });

    fireEvent.click(screen.getByRole('tab', { name: '口說 (1 分鐘)' }));

    // Copy Gemini Live speaking prompt with configured custom skill name
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: '複製去 Gemini Live 練口試' }),
      );
    });

    expect(writeText).toHaveBeenCalledTimes(1);
    const livePrompt = writeText.mock.calls[0][0];
    expect(livePrompt.startsWith('/my-speaking-coach\n')).toBe(true);
    expect(livePrompt).toContain('Gemini Live');
    expect(livePrompt).toContain('mitigate');
    expect(openSpy).toHaveBeenCalledWith(
      'https://gemini.google.com/app',
      '_blank',
      'noopener,noreferrer',
    );
    expect(
      screen.getAllByRole('status').some((el) =>
        el.textContent?.includes('已複製口試 Prompt'),
      ),
    ).toBe(true);

    // Trigger Kokoro en-GB pronunciation on first target word (v001 = mitigate)
    const speakBtn = screen.getByRole('button', { name: '朗讀 mitigate' });
    expect(speakBtn.className).toContain('min-h-11');
    expect(speakBtn.className).toContain('min-w-11');
    fireEvent.click(speakBtn);

    expect(playedAudios).toHaveLength(1);
    expect(playedAudios[0].src).toMatch(/\/audio\/en-GB\/v001-w\.mp3$/);
    expect(playedAudios[0].playbackRate).toBe(0.85);
    expect(playedAudios[0].preservesPitch).toBe(true);
    expect(playedAudios[0].play).toHaveBeenCalledTimes(1);
  });

  it('dismisses mic-denied banner when silent 1-min timer starts and displays completion badge at 00:00', async () => {
    vi.useFakeTimers();
    try {
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: {
          getUserMedia: vi.fn(async () => {
            const err = new Error('Permission denied');
            err.name = 'NotAllowedError';
            throw err;
          }),
        },
      });
      vi.stubGlobal(
        'MediaRecorder',
        class {
          static isTypeSupported = () => true;
        },
      );

      render(
        <AppStoreProvider>
          <SundayStudioView onOpenSyncModal={vi.fn()} />
        </AppStoreProvider>,
      );

      await act(async () => {
        await Promise.resolve();
      });

      fireEvent.click(screen.getByRole('tab', { name: '口說 (1 分鐘)' }));

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: '開始錄音' }));
        await Promise.resolve();
      });

      expect(screen.getByText(/未獲咪高峰權限/)).toBeTruthy();

      fireEvent.click(screen.getByRole('button', { name: '純計時' }));
      expect(screen.queryByText(/未獲咪高峰權限/)).toBeNull();
      expect(screen.getByText('計時中')).toBeTruthy();

      act(() => {
        vi.advanceTimersByTime(60_000);
      });

      expect(screen.getByText('計時完成')).toBeTruthy();
      expect(screen.getByText('00:00')).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });

  it('rejects accidentally pasted outgoing examiner prompt without corrupting record, places chip detail inline above textarea, scrolls up on history load, and removes duplicate 收合 button', async () => {
    let clipboardBuf = '';
    const writeText = vi.fn(async (text: string) => {
      clipboardBuf = text;
    });
    const readText = vi.fn(async () => clipboardBuf);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText, readText },
    });
    vi.spyOn(window, 'open').mockImplementation(() => null);

    const scrollSpy = vi.fn();
    const origScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollSpy;

    try {
      render(
        <AppStoreProvider>
          <SundayStudioView onOpenSyncModal={vi.fn()} />
        </AppStoreProvider>,
      );

      await act(async () => {
        await Promise.resolve();
      });

      fireEvent.change(screen.getByLabelText('主題'), {
        target: { value: 'argument' },
      });
      const textarea = screen.getByLabelText('短文');
      fireEvent.change(textarea, {
        target: { value: 'Targeted policies can mitigate fiscal volatility effectively.' },
      });

      // P0 #2: Tapping a target word chip opens detail inline BEFORE the essay textarea
      fireEvent.click(screen.getByRole('button', { name: /mitigate/i }));
      const chipDetail = screen.getByLabelText('mitigate 詞彙詳情');
      expect(
        Boolean(chipDetail.compareDocumentPosition(textarea) & Node.DOCUMENT_POSITION_FOLLOWING),
      ).toBe(true);

      // P2 #10: Primary Gemini buttons use w-full sm:w-auto on mobile
      const copyPromptBtn = screen.getByRole('button', { name: '複製 Prompt 去 Gemini 批改' });
      const pasteBtn = screen.getByRole('button', { name: '貼上 Gemini 評語並自動記分' });
      expect(copyPromptBtn.className).toContain('w-full');
      expect(copyPromptBtn.className).toContain('sm:w-auto');
      expect(pasteBtn.className).toContain('w-full');
      expect(pasteBtn.className).toContain('sm:w-auto');

      // P0 #1: Copy outgoing prompt then immediately tap paste -> MUST reject & open manual paste panel without saving fake 7.0!
      await act(async () => {
        fireEvent.click(copyPromptBtn);
      });
      expect(clipboardBuf).toContain('## 寫作任務資料');

      await act(async () => {
        fireEvent.click(pasteBtn);
      });

      expect(screen.getByRole('alert').textContent).toContain(
        '剪貼簿仍是剛複製的批改 Prompt，請先到 Gemini 貼上並複製考官回覆，再回來貼上。',
      );
      expect(screen.getByLabelText('貼上 Gemini 完整評語')).toBeTruthy();
      expect(loadLocalState('default').writings).toHaveLength(0);
      expect(screen.queryByLabelText(/IELTS 評分摘要/)).toBeNull();

      // P2 #10: Manual paste panel has ONLY top 收合貼上欄 toggle (zero duplicate bottom 收合 button)
      expect(screen.getByRole('button', { name: '收合貼上欄' })).toBeTruthy();
      expect(screen.queryByRole('button', { name: '收合' })).toBeNull();

      // Save a legitimate entry, then load it from history -> P1 #4 scrolls back up to editor
      fireEvent.click(screen.getByRole('button', { name: '保存' }));
      scrollSpy.mockClear();
      fireEvent.click(screen.getByRole('button', { name: '載入修改' }));
      await act(async () => {
        await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      });
      expect(scrollSpy).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });
    } finally {
      Element.prototype.scrollIntoView = origScrollIntoView;
    }
  });

  it('resets fallback timer to 01:00 and unifies status notice on Speaking 完成 without stacking banners', async () => {
    vi.useFakeTimers();
    try {
      const writeText = vi.fn(async (_text: string) => undefined);
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText },
      });
      vi.spyOn(window, 'open').mockImplementation(() => null);

      render(
        <AppStoreProvider>
          <SundayStudioView onOpenSyncModal={vi.fn()} />
        </AppStoreProvider>,
      );

      await act(async () => {
        await Promise.resolve();
      });

      fireEvent.click(screen.getByRole('tab', { name: '口說 (1 分鐘)' }));

      // Start fallback timer and advance 2 seconds -> 00:58
      fireEvent.click(screen.getByRole('button', { name: '純計時' }));
      act(() => {
        vi.advanceTimersByTime(2_000);
      });
      expect(screen.getByText('00:58')).toBeTruthy();

      // Copy Live prompt -> shows live handoff notice
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: '複製去 Gemini Live 練口試' }));
      });
      expect(screen.getByText(/已複製口試 Prompt/)).toBeTruthy();

      // Tap 完成 -> timer resets cleanly to 01:00, live notice is replaced (never stacked!) by 已記錄
      fireEvent.click(screen.getByRole('button', { name: '完成' }));
      expect(screen.getByText('01:00')).toBeTruthy();
      expect(screen.queryByText('00:58')).toBeNull();
      expect(screen.getByText('已記錄')).toBeTruthy();
      expect(screen.queryByText(/已複製口試 Prompt/)).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('renders two-pane writing studio with AI Examiner rail, speaking circular recorder with download link, and two-step inline history delete', async () => {
    const trackStop = vi.fn();
    const mockStream = {
      getTracks: () => [{ stop: trackStop }],
    } as unknown as MediaStream;

    class MockMediaRecorder {
      state: 'inactive' | 'recording' = 'inactive';
      mimeType = 'audio/webm';
      ondataavailable: ((ev: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      onerror: (() => void) | null = null;
      static isTypeSupported = () => true;
      start() {
        this.state = 'recording';
      }
      stop() {
        this.state = 'inactive';
        this.ondataavailable?.({ data: new Blob(['audio-data'], { type: 'audio/webm' }) });
        this.onstop?.();
      }
    }

    vi.stubGlobal('MediaRecorder', MockMediaRecorder);
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn(async () => mockStream) },
    });
    const origCreateObjectURL = URL.createObjectURL;
    const origRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:mock-speaking-audio');
    URL.revokeObjectURL = vi.fn();
    const confirmSpy = vi.spyOn(window, 'confirm');

    try {
      const { container } = render(
        <AppStoreProvider>
          <SundayStudioView onOpenSyncModal={vi.fn()} />
        </AppStoreProvider>,
      );

      await act(async () => {
        await Promise.resolve();
      });

      // Centered max-w-5xl studio with two-pane desktop grid (lg:grid-cols-12) and AI Examiner aside
      const rootDiv = container.firstElementChild as HTMLElement;
      expect(rootDiv.className).toContain('mx-auto');
      expect(rootDiv.className).toContain('max-w-5xl');
      expect(container.querySelector('.lg\\:grid-cols-12')).toBeTruthy();
      expect(screen.getByRole('complementary', { name: 'AI 考官批改室' })).toBeTruthy();

      // Save one writing entry and verify 寫作 badge + two-step inline delete (zero window.confirm)
      fireEvent.change(screen.getByLabelText('主題'), { target: { value: 'argument' } });
      fireEvent.change(screen.getByLabelText('短文'), {
        target: { value: 'Urban parks mitigate heat stress across dense residential districts.' },
      });
      fireEvent.click(screen.getByRole('button', { name: '保存' }));

      const historySection = screen
        .getByRole('heading', { name: '產出紀錄' })
        .closest('section')!;
      expect(within(historySection).getByText('寫作')).toBeTruthy();

      fireEvent.click(within(historySection).getByRole('button', { name: '刪除' }));
      expect(confirmSpy).not.toHaveBeenCalled();
      expect(within(historySection).getByText('確定刪除？')).toBeTruthy();
      fireEvent.click(within(historySection).getByRole('button', { name: '取消' }));
      expect(within(historySection).queryByText('確定刪除？')).toBeNull();

      fireEvent.click(within(historySection).getByRole('button', { name: '刪除' }));
      fireEvent.click(within(historySection).getByRole('button', { name: '確認刪除' }));
      expect(within(historySection).getByText('0 篇')).toBeTruthy();

      // Switch to Speaking mode: 5 cue cards appear above circular record button; recording produces replay + download
      fireEvent.click(screen.getByRole('tab', { name: '口說 (1 分鐘)' }));
      const cueHeading = screen.getByRole('heading', { name: '口說提示詞' });
      const recordBtn = screen.getByRole('button', { name: '開始錄音' });
      expect(recordBtn.className).toContain('rounded-full');
      expect(
        Boolean(cueHeading.compareDocumentPosition(recordBtn) & Node.DOCUMENT_POSITION_FOLLOWING),
      ).toBe(true);

      await act(async () => {
        fireEvent.click(recordBtn);
        await Promise.resolve();
      });

      const stopBtn = screen.getByRole('button', { name: '停止' });
      expect(stopBtn.className).toContain('rounded-full');
      fireEvent.click(stopBtn);

      const audioEl = container.querySelector('audio');
      expect(audioEl).toBeTruthy();
      expect(audioEl?.getAttribute('src')).toBe('blob:mock-speaking-audio');

      const downloadLink = screen.getByRole('link', { name: '下載錄音' });
      expect(downloadLink.getAttribute('href')).toBe('blob:mock-speaking-audio');
      expect(downloadLink.getAttribute('download')).toBe('ielts8-speaking-argument.webm');
      cleanup();
    } finally {
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
    }
  });

  it('triggers target-word hit celebration strictly on live unused->used transitions and swaps chip detail A->B->Escape cleanly', async () => {
    render(
      <AppStoreProvider>
        <SundayStudioView onOpenSyncModal={vi.fn()} />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.change(screen.getByLabelText('主題'), { target: { value: 'argument' } });

    const mitigateChip = screen.getByRole('button', { name: /mitigate/i });
    const exacerbateChip = screen.getByRole('button', { name: /exacerbate/i });
    expect(mitigateChip.getAttribute('data-word-used')).toBe('false');
    expect(mitigateChip.getAttribute('data-hit-count')).toBe('0');

    // Live inflected match (mitigated) -> celebrates once
    const textarea = screen.getByLabelText('短文');
    fireEvent.change(textarea, {
      target: { value: 'Targeted grants have mitigated urban inequality.' },
    });
    expect(mitigateChip.getAttribute('data-word-used')).toBe('true');
    expect(mitigateChip.getAttribute('data-hit-count')).toBe('1');

    // Un-matching does NOT re-trigger celebration
    fireEvent.change(textarea, {
      target: { value: 'Targeted grants have reduced urban inequality.' },
    });
    expect(mitigateChip.getAttribute('data-word-used')).toBe('false');
    expect(mitigateChip.getAttribute('data-hit-count')).toBe('1');

    // Re-matching increments hit count again
    fireEvent.change(textarea, {
      target: { value: 'Targeted grants mitigate urban inequality.' },
    });
    expect(mitigateChip.getAttribute('data-word-used')).toBe('true');
    expect(mitigateChip.getAttribute('data-hit-count')).toBe('2');

    // Save, clear, and reload from history -> must NOT spuriously fire celebration
    fireEvent.click(screen.getByRole('button', { name: '保存' }));
    fireEvent.click(screen.getByRole('button', { name: '新草稿' }));
    expect(screen.getByRole('button', { name: /mitigate/i }).getAttribute('data-hit-count')).toBe('2');

    fireEvent.click(screen.getByRole('button', { name: '載入修改' }));
    expect(screen.getByRole('button', { name: /mitigate/i }).getAttribute('data-word-used')).toBe('true');
    expect(screen.getByRole('button', { name: /mitigate/i }).getAttribute('data-hit-count')).toBe('2');

    // Rapid A -> B -> Escape detail swap keeps focus on chip B and closes cleanly on Escape
    fireEvent.click(mitigateChip);
    expect(screen.getByLabelText('mitigate 詞彙詳情')).toBeTruthy();

    exacerbateChip.focus();
    fireEvent.click(exacerbateChip);
    expect(screen.getByLabelText('exacerbate 詞彙詳情')).toBeTruthy();
    expect(document.activeElement).toBe(exacerbateChip);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByLabelText('exacerbate 詞彙詳情')).toBeNull();
  });

  it('renders dual-layer motion-reduce-safe GPU pulse rings while recording and tears them down immediately on stop or mode switch', async () => {
    const trackStop = vi.fn();
    const mockStream = {
      getTracks: () => [{ stop: trackStop }],
    } as unknown as MediaStream;

    class MockMediaRecorder {
      state: 'inactive' | 'recording' = 'inactive';
      mimeType = 'audio/webm';
      ondataavailable: ((ev: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      onerror: (() => void) | null = null;
      static isTypeSupported = () => true;
      start() {
        this.state = 'recording';
      }
      stop() {
        this.state = 'inactive';
        this.ondataavailable?.({ data: new Blob(['audio'], { type: 'audio/webm' }) });
        this.onstop?.();
      }
    }

    vi.stubGlobal('MediaRecorder', MockMediaRecorder);
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn(async () => mockStream) },
    });
    const origCreateObjectURL = URL.createObjectURL;
    const origRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:mock-pulse-audio');
    URL.revokeObjectURL = vi.fn();

    try {
      const { container } = render(
        <AppStoreProvider>
          <SundayStudioView onOpenSyncModal={vi.fn()} />
        </AppStoreProvider>,
      );

      await act(async () => {
        await Promise.resolve();
      });

      fireEvent.click(screen.getByRole('tab', { name: '口說 (1 分鐘)' }));

      // Idle: zero pulse rings and zero harsh animate-ping
      const recordBtn = screen.getByRole('button', { name: '開始錄音' });
      expect(recordBtn.getAttribute('data-recorder-state')).toBe('idle');
      expect(container.querySelectorAll('[data-recording-pulse]')).toHaveLength(0);
      expect(container.querySelector('.animate-ping')).toBeNull();

      // Recording: dual soft GPU ripple rings with motion-reduce:animate-none
      await act(async () => {
        fireEvent.click(recordBtn);
        await Promise.resolve();
      });

      const stopBtn = screen.getByRole('button', { name: '停止' });
      expect(stopBtn.getAttribute('data-recorder-state')).toBe('recording');
      const pulseRings = container.querySelectorAll('[data-recording-pulse]');
      expect(pulseRings).toHaveLength(2);
      pulseRings.forEach((ring) => {
        expect(ring.className).toContain('ui-audio-ripple');
        expect(ring.className).toContain('motion-reduce:animate-none');
      });
      expect(container.querySelector('.animate-ping')).toBeNull();

      // Stopping removes both pulse rings on the exact stop frame
      fireEvent.click(stopBtn);
      expect(container.querySelectorAll('[data-recording-pulse]')).toHaveLength(0);
      expect(screen.getByRole('button', { name: '重錄' }).getAttribute('data-recorder-state')).toBe('recorded');

      // Restart recording and immediately switch back to Writing -> mic stops and pulse rings vanish
      fireEvent.click(screen.getByRole('button', { name: '重錄' }));
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: '開始錄音' }));
        await Promise.resolve();
      });
      expect(container.querySelectorAll('[data-recording-pulse]')).toHaveLength(2);

      fireEvent.click(screen.getByRole('tab', { name: '寫作 (80 字)' }));
      expect(trackStop).toHaveBeenCalled();
      expect(container.querySelectorAll('[data-recording-pulse]')).toHaveLength(0);
      cleanup();
    } finally {
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
    }
  });

  it('fires pine SparkleBurst + playSparkle on live target-word hits, gold SparkleBurst once on crossing 80 words, 3-bar waveform in chip drawer, and SFX on mode switch & save', async () => {
    const sparkleSpy = vi.spyOn(soundFx, 'playSparkle');
    const switchSpy = vi.spyOn(soundFx, 'playSwitch');

    class MockAudio {
      src = '';
      playbackRate = 1;
      defaultPlaybackRate = 1;
      preservesPitch = false;
      paused = true;
      currentTime = 0;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      onpause: (() => void) | null = null;
      play = vi.fn(() => {
        this.paused = false;
        return Promise.resolve();
      });
      pause = vi.fn(() => {
        this.paused = true;
      });
      addEventListener = vi.fn();
      removeEventListener = vi.fn();
    }
    vi.stubGlobal('Audio', MockAudio);

    const { container } = render(
      <AppStoreProvider>
        <SundayStudioView onOpenSyncModal={vi.fn()} />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.change(screen.getByLabelText('主題'), { target: { value: 'argument' } });

    const mitigateChip = screen.getByRole('button', { name: /mitigate/i });
    const goalRingWrap = container.querySelector(
      '[data-word-goal-ring-wrap="true"]',
    ) as HTMLElement;
    expect(goalRingWrap).toBeTruthy();

    const goalRing = goalRingWrap.querySelector(
      '[data-progress-ring="true"]',
    ) as HTMLElement;
    expect(goalRing.style.width).toBe('32px');
    expect(goalRing.style.height).toBe('32px');
    expect(goalRing.getAttribute('data-progress')).toBe('0');
    expect(mitigateChip.querySelector('[data-sparkle-burst="true"]')).toBeNull();
    expect(goalRingWrap.querySelector('[data-sparkle-burst="true"]')).toBeNull();

    // Live inflected target-word hit -> pine SparkleBurst on chip + playSparkle
    const textarea = screen.getByLabelText('短文');
    fireEvent.change(textarea, {
      target: { value: 'Public subsidies mitigated urban congestion.' },
    });

    const chipBurst = mitigateChip.querySelector(
      '[data-sparkle-burst="true"]',
    ) as HTMLElement;
    expect(chipBurst).toBeTruthy();
    expect(chipBurst.getAttribute('data-tone')).toBe('pine');
    expect(chipBurst.className).toContain('pointer-events-none');
    expect(chipBurst.style.pointerEvents).not.toBe('none');
    expect(chipBurst.querySelectorAll('[data-sparkle-ray]')).toHaveLength(6);
    expect(sparkleSpy).toHaveBeenCalledTimes(1);
    expect(goalRing.getAttribute('data-progress')).toBe('6');

    // Open target-word drawer and play pronunciation -> 3-bar active AudioWaveform inside button
    fireEvent.click(mitigateChip);
    const drawerSpeakBtn = screen.getByRole('button', { name: '朗讀 mitigate' });
    fireEvent.click(drawerSpeakBtn);
    const drawerStopBtn = screen.getByRole('button', { name: '停止朗讀 mitigate' });
    const drawerWave = drawerStopBtn.querySelector(
      '[data-audio-waveform="true"]',
    ) as HTMLElement;
    expect(drawerWave).toBeTruthy();
    expect(drawerWave.getAttribute('data-active')).toBe('true');
    expect(drawerWave.querySelectorAll('[data-waveform-bar]')).toHaveLength(3);

    // Cross 80-word goal threshold for the first time -> gold SparkleBurst + playSparkle once
    const filler75 = Array.from({ length: 75 }, (_, i) => `word${i}`).join(' ');
    fireEvent.change(textarea, {
      target: { value: `Public subsidies mitigated urban congestion ${filler75}` },
    });

    expect(goalRing.getAttribute('data-progress')).toBe('100');
    expect(goalRing.getAttribute('data-tone')).toBe('ok');
    const goalBurst = goalRingWrap.querySelector(
      '[data-sparkle-burst="true"]',
    ) as HTMLElement;
    expect(goalBurst).toBeTruthy();
    expect(goalBurst.getAttribute('data-tone')).toBe('gold');
    expect(sparkleSpy).toHaveBeenCalledTimes(2);

    // Dipping below 80 and crossing back must NOT double-celebrate the same draft
    const filler74 = Array.from({ length: 74 }, (_, i) => `word${i}`).join(' ');
    fireEvent.change(textarea, {
      target: { value: `Public subsidies mitigated urban congestion ${filler74}` },
    });
    expect(goalRing.getAttribute('data-progress')).toBe('99');
    fireEvent.change(textarea, {
      target: { value: `Public subsidies mitigated urban congestion ${filler75}` },
    });
    expect(goalRing.getAttribute('data-progress')).toBe('100');
    expect(sparkleSpy).toHaveBeenCalledTimes(2);

    // Saving writing succeeds -> triggers playSparkle
    fireEvent.click(screen.getByRole('button', { name: '保存' }));
    expect(sparkleSpy).toHaveBeenCalledTimes(3);

    // Switching Writing <-> Speaking triggers playSwitch each time
    fireEvent.click(screen.getByRole('tab', { name: '口說 (1 分鐘)' }));
    expect(switchSpy).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('tab', { name: '寫作 (80 字)' }));
    expect(switchSpy).toHaveBeenCalledTimes(2);
  });

  it('surrounds the 88px speaking record button with a 116px 60s ProgressRing, renders 5-bar waveform while active, 3-bar cue audio waveform, and plays tap SFX', async () => {
    vi.useFakeTimers();
    const tapSpy = vi.spyOn(soundFx, 'playTap');

    const trackStop = vi.fn();
    const mockStream = {
      getTracks: () => [{ stop: trackStop }],
    } as unknown as MediaStream;

    class MockMediaRecorder {
      state: 'inactive' | 'recording' = 'inactive';
      mimeType = 'audio/webm';
      ondataavailable: ((ev: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      onerror: (() => void) | null = null;
      static isTypeSupported = () => true;
      start() {
        this.state = 'recording';
      }
      stop() {
        this.state = 'inactive';
        this.ondataavailable?.({ data: new Blob(['audio'], { type: 'audio/webm' }) });
        this.onstop?.();
      }
    }

    class MockAudio {
      src = '';
      playbackRate = 1;
      defaultPlaybackRate = 1;
      preservesPitch = false;
      paused = true;
      currentTime = 0;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      onpause: (() => void) | null = null;
      play = vi.fn(() => {
        this.paused = false;
        return Promise.resolve();
      });
      pause = vi.fn(() => {
        this.paused = true;
      });
      addEventListener = vi.fn();
      removeEventListener = vi.fn();
    }

    vi.stubGlobal('MediaRecorder', MockMediaRecorder);
    vi.stubGlobal('Audio', MockAudio);
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn(async () => mockStream) },
    });
    const origCreateObjectURL = URL.createObjectURL;
    const origRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:mock-ring-audio');
    URL.revokeObjectURL = vi.fn();

    try {
      const { container } = render(
        <AppStoreProvider>
          <SundayStudioView onOpenSyncModal={vi.fn()} />
        </AppStoreProvider>,
      );

      await act(async () => {
        await Promise.resolve();
      });

      fireEvent.change(screen.getByLabelText('主題'), { target: { value: 'argument' } });
      fireEvent.click(screen.getByRole('tab', { name: '口說 (1 分鐘)' }));

      // 116px ProgressRing surrounds the centered 88px record button
      const ringWrap = container.querySelector(
        '[data-speaking-ring-wrap="true"]',
      ) as HTMLElement;
      expect(ringWrap).toBeTruthy();
      const ring = ringWrap.querySelector(
        '[data-progress-ring="true"]',
      ) as HTMLElement;
      expect(ring.style.width).toBe('116px');
      expect(ring.style.height).toBe('116px');
      expect(ring.getAttribute('data-progress')).toBe('0');

      const waveSlot = container.querySelector(
        '[data-speaking-waveform-slot="true"]',
      ) as HTMLElement;
      expect(waveSlot.querySelector('[data-audio-waveform="true"]')).toBeNull();

      // Silent fallback timer sweeps ProgressRing and displays 5-bar active waveform
      fireEvent.click(screen.getByRole('button', { name: '純計時' }));
      expect(tapSpy).toHaveBeenCalledTimes(1);

      act(() => {
        vi.advanceTimersByTime(15_000);
      });
      expect(ring.getAttribute('data-progress')).toBe('25');
      const fallbackWave = waveSlot.querySelector(
        '[data-audio-waveform="true"]',
      ) as HTMLElement;
      expect(fallbackWave).toBeTruthy();
      expect(fallbackWave.getAttribute('data-active')).toBe('true');
      expect(fallbackWave.querySelectorAll('[data-waveform-bar]')).toHaveLength(5);

      // Pausing silent timer hides the 5-bar waveform
      fireEvent.click(screen.getByRole('button', { name: '暫停' }));
      expect(waveSlot.querySelector('[data-audio-waveform="true"]')).toBeNull();
      expect(tapSpy).toHaveBeenCalledTimes(2);

      // Real mic recording triggers playTap, renders 5-bar waveform + dual pulse rings, and clears on stop
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: '開始錄音' }));
        await Promise.resolve();
      });
      expect(tapSpy).toHaveBeenCalledTimes(3);
      expect(container.querySelectorAll('[data-recording-pulse]')).toHaveLength(2);
      const micWave = waveSlot.querySelector(
        '[data-audio-waveform="true"]',
      ) as HTMLElement;
      expect(micWave).toBeTruthy();
      expect(micWave.querySelectorAll('[data-waveform-bar]')).toHaveLength(5);

      fireEvent.click(screen.getByRole('button', { name: '停止' }));
      expect(tapSpy).toHaveBeenCalledTimes(4);
      expect(waveSlot.querySelector('[data-audio-waveform="true"]')).toBeNull();
      expect(container.querySelectorAll('[data-recording-pulse]')).toHaveLength(0);

      // Toggling a speaking cue word fires playTap; speaking a cue word renders 3-bar AudioWaveform
      const markBtns = screen.getAllByRole('button', { name: '標記' });
      fireEvent.click(markBtns[0]);
      expect(tapSpy).toHaveBeenCalledTimes(5);

      const speakCueBtn = screen.getByRole('button', { name: '朗讀 mitigate' });
      fireEvent.click(speakCueBtn);
      const stopCueBtn = screen.getByRole('button', { name: '停止朗讀 mitigate' });
      const cueWave = stopCueBtn.querySelector(
        '[data-audio-waveform="true"]',
      ) as HTMLElement;
      expect(cueWave).toBeTruthy();
      expect(cueWave.getAttribute('data-active')).toBe('true');
      expect(cueWave.querySelectorAll('[data-waveform-bar]')).toHaveLength(3);

      cleanup();
    } finally {
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
      vi.useRealTimers();
    }
  });

  it('uses AnimatedNumber for Overall Band, triggers gold SparkleBurst + playComplete on parsed paste or BYOK finish, and plays playTap on copy actions', async () => {
    const completeSpy = vi.spyOn(soundFx, 'playComplete');
    const tapSpy = vi.spyOn(soundFx, 'playTap');

    const feedbackWithScore = [
      '### 1. 評分估算',
      '結構清晰且詞彙準確。',
      '',
      '```ielts8-score',
      '{"tr":7.5,"cc":7.5,"lr":8.0,"gra":7.0,"overall":7.5,"topFix":"提升從句多樣性。"}',
      '```',
    ].join('\n');

    const writeText = vi.fn(async () => undefined);
    const readText = vi.fn(async () => feedbackWithScore);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText, readText },
    });
    vi.spyOn(window, 'open').mockImplementation(() => null);

    const seeded = createDefaultAppState('default');
    seeded.settings.aiProvider = 'openai';
    seeded.settings.aiModel = 'gpt-4o-mini';
    seeded.settings.aiApiKeyLocalOnly = 'sk-test-delight';
    saveLocalState(seeded);

    const fetchMock = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: '### 1. 評分估算\n整體論證有力，建議增加轉折銜接詞。',
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
    );
    vi.stubGlobal('fetch', fetchMock);

    render(
      <AppStoreProvider>
        <SundayStudioView onOpenSyncModal={vi.fn()} />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.change(screen.getByLabelText('主題'), { target: { value: 'argument' } });
    fireEvent.change(screen.getByLabelText('短文'), {
      target: { value: 'Public subsidies mitigate social disparity across dense cities.' },
    });

    // Copy Prompt -> triggers playTap
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: '複製 Prompt 去 Gemini 批改' }),
      );
    });
    expect(tapSpy).toHaveBeenCalledTimes(1);

    // Paste Gemini feedback with parsed scores -> AnimatedNumber Overall Band + gold SparkleBurst + playComplete
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: '貼上 Gemini 評語並自動記分' }),
      );
    });
    expect(completeSpy).toHaveBeenCalledTimes(1);

    const examinerAside = screen.getByRole('complementary', { name: 'AI 考官批改室' });
    const animatedOverall = examinerAside.querySelector(
      '[data-animated-number="true"]',
    ) as HTMLElement;
    expect(animatedOverall).toBeTruthy();
    expect(animatedOverall.textContent).toBe('7.5');

    const scoreBurst = examinerAside.querySelector(
      '[data-sparkle-burst="true"]',
    ) as HTMLElement;
    expect(scoreBurst).toBeTruthy();
    expect(scoreBurst.getAttribute('data-tone')).toBe('gold');

    // Compact history card must NOT fire a duplicate SparkleBurst
    const historySection = screen
      .getByRole('heading', { name: '產出紀錄' })
      .closest('section')!;
    expect(historySection.querySelector('[data-sparkle-burst="true"]')).toBeNull();

    // Copy AI feedback -> triggers playTap
    await act(async () => {
      fireEvent.click(within(examinerAside).getByRole('button', { name: '複製' }));
      await Promise.resolve();
    });
    expect(tapSpy).toHaveBeenCalledTimes(2);

    // BYOK review finish (even without trailing JSON score block) -> gold SparkleBurst + playComplete
    const byokDetails = screen
      .getByText('進階：自備 API Key')
      .closest('details') as HTMLDetailsElement;
    byokDetails.open = true;

    fireEvent.click(screen.getByRole('button', { name: 'AI 批改' }));
    await waitFor(() => {
      expect(completeSpy).toHaveBeenCalledTimes(2);
    });

    const byokBurst = examinerAside.querySelector(
      '[data-sparkle-burst="true"]',
    ) as HTMLElement;
    expect(byokBurst).toBeTruthy();
    expect(byokBurst.getAttribute('data-tone')).toBe('gold');
  });

  it('enforces D-01..D-06 layout invariants across dirty confirm, topic selector, single footer progress, flattened examiner panel, uniform speaking cue cards, and mobile history summary', async () => {
    const scoredFeedback = [
      '### 1. 評分估算',
      '論點清晰，詞彙運用準確。',
      '',
      '```ielts8-score',
      '{"tr":7.5,"cc":7.5,"lr":8.0,"gra":7.0,"overall":7.5,"topFix":"加強結尾句總結力道。"}',
      '```',
    ].join('\n');

    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: vi.fn(async () => undefined),
        readText: vi.fn(async () => scoredFeedback),
      },
    });
    vi.spyOn(window, 'open').mockImplementation(() => null);

    const { container } = render(
      <AppStoreProvider>
        <SundayStudioView onOpenSyncModal={vi.fn()} />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    // D-06: Topic selector uses wider sm:max-w-sm container & concise non-truncating option copy
    const topicSelect = screen.getByLabelText('主題') as HTMLSelectElement;
    const topicFieldWrapper = topicSelect.closest('div')?.parentElement as HTMLElement;
    expect(topicFieldWrapper.className).toContain('sm:max-w-sm');
    expect(topicFieldWrapper.className).toContain('w-full');
    const optionTexts = Array.from(topicSelect.options).map((o) => o.textContent);
    expect(optionTexts).toContain('萬用論證 · Argument');
    expect(optionTexts).toContain('城市規劃 · Urban');
    expect(optionTexts).toContain('社會文化 · Society');
    expect(optionTexts.every((t) => !t?.includes('（'))).toBe(true);

    // D-03: Examiner readiness strip is flattened to a single divide-x band (zero 3-layer Matryoshka boxes) & BYOK title is concise
    const examinerAside = screen.getByRole('complementary', { name: 'AI 考官批改室' });
    const readinessStrip = examinerAside.querySelector(
      '[data-examiner-readiness="true"]',
    ) as HTMLElement;
    expect(readinessStrip).toBeTruthy();
    expect(readinessStrip.querySelector('.divide-x')).toBeTruthy();
    expect(readinessStrip.querySelector('.bg-paper-surface')).toBeNull();
    expect(within(examinerAside).getByText('進階：自備 API Key')).toBeTruthy();

    // D-04: Writing footer renders a single progress indicator (ProgressRing) with zero duplicate ProgressBar
    const writingSection = screen.getByLabelText('短文').closest('section')!;
    const writingProgressBars = within(writingSection).getAllByRole('progressbar');
    expect(writingProgressBars).toHaveLength(1);
    expect(writingProgressBars[0].getAttribute('data-progress-ring')).toBe('true');

    // D-01: Dirty draft confirmation bar stacks cleanly on mobile (flex-col -> sm:flex-row) so text never crushes
    fireEvent.change(topicSelect, { target: { value: 'argument' } });
    fireEvent.change(screen.getByLabelText('短文'), {
      target: { value: 'Targeted policies mitigate urban housing shortages effectively.' },
    });
    fireEvent.click(screen.getByRole('button', { name: '新草稿' }));
    const confirmBar = screen.getByRole('alertdialog', { name: '草稿尚未保存確認' });
    expect(confirmBar.className).toContain('flex-col');
    expect(confirmBar.className).toContain('sm:flex-row');
    expect(confirmBar.className).not.toContain('flex-wrap');
    fireEvent.click(screen.getByRole('button', { name: '繼續編輯' }));

    // D-05: Save with Gemini scores -> history <summary> uses mobile flex-col items-stretch & compact score bar uses bg-paper-surface (zero grey-on-grey)
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: '貼上 Gemini 評語並自動記分' }),
      );
    });
    const historySection = screen
      .getByRole('heading', { name: '產出紀錄' })
      .closest('section')!;
    const historySummary = historySection.querySelector('summary') as HTMLElement;
    expect(historySummary).toBeTruthy();
    expect(historySummary.className).toContain('flex-col');
    expect(historySummary.className).toContain('items-stretch');
    expect(historySummary.className).toContain('sm:flex-row');

    const compactScoreBar = within(historySection).getByLabelText(
      'IELTS 評分摘要 Overall 7.5',
    );
    expect(compactScoreBar.className).toContain('bg-paper-surface');
    expect(compactScoreBar.className).not.toContain('bg-paper-recessed');

    // D-02: Speaking cue cards use uniform flex-col justify-between h-full with full-width reading block separate from action buttons
    fireEvent.click(screen.getByRole('tab', { name: '口說 (1 分鐘)' }));
    const cueCards = Array.from(
      container.querySelectorAll('[data-speaking-cue-card="true"]'),
    ) as HTMLElement[];
    expect(cueCards).toHaveLength(5);
    cueCards.forEach((card) => {
      expect(card.className).toContain('flex-col');
      expect(card.className).toContain('justify-between');
      expect(card.className).toContain('h-full');
      const markBtn = within(card).getByRole('button', { name: '標記' });
      const zhMeaning = card.querySelector('p.text-sm') as HTMLElement;
      expect(zhMeaning).toBeTruthy();
      // Reading paragraph must NOT share the immediate flex header row with the action buttons
      const actionsRow = markBtn.parentElement?.parentElement;
      expect(actionsRow?.contains(zhMeaning)).toBe(false);
    });
  });

  it('enables InteractiveText lookup in prompt question, angleHint, expanded target-word drawer, and ExaminerReviewPanel Markdown while protecting code/inputs/buttons', async () => {
    await preloadClickLexicon();

    const markdownFeedback = [
      '### 1. 評分估算',
      '論證結構嚴謹，建議將 make worse 升級為 **exacerbate** 並運用 *stringent* 政策詞彙。',
      '- 高分替換：short-sighted policy → **myopic** governance',
      '> Citizens expect transparent accountability from elected leaders.',
      '- 保留行內程式碼 `rawCodeToken` 不轉成查詞按鈕',
      '',
      '```text',
      'fencedCodeWord should stay plain',
      '```',
      '',
      '```ielts8-score',
      '{"tr":7.5,"cc":7.5,"lr":8.0,"gra":7.5,"overall":7.5,"topFix":"Refine closing synthesis."}',
      '```',
    ].join('\n');

    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: vi.fn(async () => undefined),
        readText: vi.fn(async () => markdownFeedback),
      },
    });
    vi.spyOn(window, 'open').mockImplementation(() => null);

    const { container } = render(
      <AppStoreProvider>
        <WordLookupProvider>
          <SundayStudioView onOpenSyncModal={vi.fn()} />
        </WordLookupProvider>
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.change(screen.getByLabelText('主題'), { target: { value: 'argument' } });

    // 1. Prompt question exposes interactive words with data-lookup-word
    const writingSection = screen.getByLabelText('短文').closest('section')!;
    const prioritiseWord = writingSection.querySelector(
      '[data-lookup-word="prioritise"]',
    ) as HTMLButtonElement | null;
    expect(prioritiseWord).not.toBeNull();

    // 2. Angle hint exposes interactive English terms inside Cantonese guidance
    fireEvent.click(screen.getByRole('button', { name: '思路' }));
    expect(
      writingSection.querySelector('[data-lookup-word="ramifications"]'),
    ).not.toBeNull();
    expect(
      writingSection.querySelector('[data-lookup-word="accountability"]'),
    ).not.toBeNull();

    // 3. Expanded target word drawer wires InteractiveText on exampleSentence & collocations with ZERO nested buttons
    const mitigateTargetChip = Array.from(
      writingSection.querySelectorAll('button[data-word-used]'),
    ).find((btn) => btn.textContent?.includes('mitigate')) as HTMLButtonElement;
    expect(mitigateTargetChip).toBeTruthy();
    fireEvent.click(mitigateTargetChip);
    const chipDetail = screen.getByLabelText('mitigate 詞彙詳情');
    expect(chipDetail.querySelectorAll('[data-lookup-word]').length).toBeGreaterThan(3);
    expect(container.querySelectorAll('button button')).toHaveLength(0);

    // Textarea and select must never contain InteractiveText tokens
    expect(screen.getByLabelText('短文').querySelector('[data-lookup-word]')).toBeNull();
    expect(screen.getByLabelText('主題').querySelector('[data-lookup-word]')).toBeNull();

    // 4. ExaminerReviewPanel MarkdownView renders interactive words in prose/bold/italic/list/quote, not in inline/fenced code
    fireEvent.change(screen.getByLabelText('短文'), {
      target: { value: 'Targeted policies can mitigate fiscal volatility effectively.' },
    });
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: '貼上 Gemini 評語並自動記分' }),
      );
    });

    const examinerAside = screen.getByRole('complementary', { name: 'AI 考官批改室' });
    const exacerbateBtn = examinerAside.querySelector(
      '[data-lookup-word="exacerbate"]',
    ) as HTMLButtonElement | null;
    const stringentBtn = examinerAside.querySelector(
      '[data-lookup-word="stringent"]',
    ) as HTMLButtonElement | null;
    const myopicBtn = examinerAside.querySelector(
      '[data-lookup-word="myopic"]',
    ) as HTMLButtonElement | null;
    const accountabilityQuoteBtn = examinerAside.querySelector(
      '[data-lookup-word="accountability"]',
    ) as HTMLButtonElement | null;
    expect(exacerbateBtn).not.toBeNull();
    expect(stringentBtn).not.toBeNull();
    expect(myopicBtn).not.toBeNull();
    expect(accountabilityQuoteBtn).not.toBeNull();

    // Inline <code> and fenced <pre><code> remain plain non-interactive text
    expect(examinerAside.querySelector('[data-lookup-word="rawCodeToken"]')).toBeNull();
    expect(examinerAside.querySelector('[data-lookup-word="fencedCodeWord"]')).toBeNull();

    // 5. SundayHistoryList archived AI feedback also enables interactiveWords while keeping code plain
    const historySection = screen
      .getByRole('heading', { name: '產出紀錄' })
      .closest('section')!;
    expect(historySection.querySelector('[data-lookup-word="exacerbate"]')).not.toBeNull();
    expect(historySection.querySelector('[data-lookup-word="myopic"]')).not.toBeNull();
    expect(historySection.querySelector('[data-lookup-word="rawCodeToken"]')).toBeNull();
    expect(historySection.querySelector('[data-lookup-word="fencedCodeWord"]')).toBeNull();

    // Clicking an English word in ExaminerReviewPanel opens WordLookupPopover
    fireEvent.click(myopicBtn!);
    expect(screen.getByRole('dialog')).toBeTruthy();

    // Verify MarkdownView defaults to interactiveWords=false (no recursive popovers inside WordLookupPopover)
    const { container: staticMdContainer } = render(
      <AppStoreProvider>
        <WordLookupProvider>
          <MarkdownView content="Plain **ubiquitous** prose without interactiveWords." />
        </WordLookupProvider>
      </AppStoreProvider>,
    );
    expect(staticMdContainer.querySelector('[data-lookup-word]')).toBeNull();
  });
});
