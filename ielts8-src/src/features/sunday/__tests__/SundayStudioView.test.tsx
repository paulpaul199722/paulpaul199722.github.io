import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AppStoreProvider } from '../../../context/AppStore';
import { createDefaultAppState, saveLocalState } from '../../../lib/storage';
import { setSupabaseClientOverride } from '../../../lib/supabaseSync';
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
    vi.unstubAllGlobals();
  });

  it('matches inflected target words live, warns on empty copy, copies prompt, routes missing AI key, and hides draft in speaking mode', async () => {
    const writeText = vi.fn(async (_text: string) => undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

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
      fireEvent.click(screen.getByRole('button', { name: '複製 Prompt' }));
    });
    expect(writeText).not.toHaveBeenCalled();
    expect(screen.getByText(/請先輸入短文/)).toBeTruthy();

    // Select Universal Argument topic where v001 'mitigate' is first word
    fireEvent.change(screen.getByLabelText('主題'), {
      target: { value: 'argument' },
    });

    // Collapsible 思路 hint toggles cleanly on demand
    const hintBtn = screen.getByRole('button', { name: '思路' });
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

    // Track 1: Copy Examiner prompt
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '複製 Prompt' }));
    });
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0][0]).toContain('Public subsidies have mitigated');
    expect(writeText.mock.calls[0][0]).toContain('切勿因單段練習未達 250 字');

    // Track 2: Missing local key opens calm inline prompt & routes to settings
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
    const draftText = 'Strict laws can curb emissions, foster trust, bolster stability, avoid aggravating risks, and deter waste.';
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

  it('renders BYOK AI Markdown feedback cleanly and stops live microphone recording when switching back to writing mode', async () => {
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
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: vi.fn(() => 'blob:mock-audio'),
      revokeObjectURL: vi.fn(),
    });

    const state = createDefaultAppState('default');
    state.settings.aiProvider = 'gemini';
    state.settings.aiApiKeyLocalOnly = 'test-gemini-key';
    saveLocalState(state);

    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: '### 1. 評分估算\nLexical Resource: **8.0**（`mitigate` 搭配自然）',
                  },
                ],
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

    // Shows compact AI Settings button when local key exists
    expect(screen.getByRole('button', { name: /AI 設定（Gemini/ })).toBeTruthy();

    fireEvent.change(screen.getByLabelText('短文'), {
      target: { value: 'Targeted policies can mitigate long-term inequalities effectively.' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'AI 批改' }));

    await waitFor(() => {
      // Structured Markdown renders <h4> for ### without literal "###" or "**"
      expect(screen.getAllByRole('heading', { level: 4, name: '1. 評分估算' })).toHaveLength(2);
    });
    expect(screen.queryByText(/###/)).toBeNull();
    expect(screen.queryByText(/\*\*8\.0\*\*/)).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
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
    expect(alertBox.querySelector('button')?.textContent).toContain('複製 Prompt');

    // Switch to Speaking mode, start mic recording, then switch back to Writing: mic track MUST stop!
    fireEvent.click(screen.getByRole('tab', { name: '口說 (1 分鐘)' }));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '開始錄音' }));
      await Promise.resolve();
    });
    expect(screen.getByRole('button', { name: '停止' })).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: '寫作 (80 字)' }));
    expect(trackStop).toHaveBeenCalled();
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
});
