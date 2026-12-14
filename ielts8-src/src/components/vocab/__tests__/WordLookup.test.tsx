import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { AppStoreProvider, useAppStore } from '../../../context/AppStore';
import { VOCAB_LIST } from '../../../data/vocab';
import { LazyMotion, MotionConfig, domMax } from '../../../lib/motion';
import {
  AI_KEY_STORAGE_KEY,
  createDefaultAppState,
  saveLocalState,
} from '../../../lib/storage';
import { setSupabaseClientOverride } from '../../../lib/supabaseSync';
import { preloadClickLexicon } from '../../../lib/wordLookup';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Modal } from '../../ui';
import {
  InteractiveText,
  WordLookupProvider,
  computeDesktopPopoverPosition,
  useWordLookup,
  type WordLookupToastTone,
} from '../index';

const speakMock = vi.fn();
const stopMock = vi.fn();
let mockIsSpeaking = false;

vi.mock('../../../hooks/useSpeech', () => ({
  useSpeech: () => ({
    isSupported: true,
    isSpeaking: mockIsSpeaking,
    activeAudioKey: null,
    speak: speakMock,
    stop: stopMock,
    availableAccent: 'en-GB',
  }),
}));

function createOfflineSupabaseMock(): SupabaseClient {
  const offlineErr = { message: 'Failed to fetch' };
  return {
    from() {
      return {
        select() {
          const chain = {
            eq: () => chain,
            order: () => chain,
            then: (
              resolve: (val: { data: null; error: { message: string } }) => void
            ) => Promise.resolve({ data: null, error: offlineErr }).then(resolve),
          };
          return chain;
        },
        upsert: async () => ({ error: offlineErr }),
        delete: () => ({
          eq: async () => ({ error: offlineErr }),
        }),
      };
    },
    channel() {
      const channelMock = {
        on: () => channelMock,
        subscribe: () => channelMock,
      };
      return channelMock;
    },
    removeChannel: async () => 'ok',
  } as unknown as SupabaseClient;
}

function TestHarness({
  children,
  onToast,
  routeKey = 'today:',
}: {
  children: ReactNode;
  onToast?: (msg: string, tone?: WordLookupToastTone) => void;
  routeKey?: string;
}) {
  return (
    <LazyMotion features={domMax}>
      <MotionConfig reducedMotion="user">
        <AppStoreProvider>
          <WordLookupProvider onToast={onToast} routeKey={routeKey}>
            {children}
          </WordLookupProvider>
        </AppStoreProvider>
      </MotionConfig>
    </LazyMotion>
  );
}

function StoreStateProbe({
  onSnapshot,
}: {
  onSnapshot: (api: ReturnType<typeof useAppStore>) => void;
}) {
  const store = useAppStore();
  onSnapshot(store);
  return null;
}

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

describe('WordLookup UI (InteractiveText, WordLookupContext, WordLookupPopover)', () => {
  beforeAll(async () => {
    await preloadClickLexicon();
  });

  beforeEach(() => {
    const memoryStorage = createMemoryStorage();
    Object.defineProperty(window, 'localStorage', {
      value: memoryStorage,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'localStorage', {
      value: memoryStorage,
      configurable: true,
      writable: true,
    });
    setSupabaseClientOverride(createOfflineSupabaseMock());
    speakMock.mockReset();
    stopMock.mockReset();
    mockIsSpeaking = false;
  });

  afterEach(() => {
    cleanup();
    setSupabaseClientOverride(null);
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.body.style.overflow = '';
  });

  it('degrades gracefully when InteractiveText or useWordLookup is rendered without WordLookupProvider', () => {
    let contextValue: ReturnType<typeof useWordLookup> | 'unset' = 'unset';

    function StandaloneProbe() {
      contextValue = useWordLookup();
      return (
        <p data-testid="standalone-sentence">
          <InteractiveText text="Expanding coastal wetlands mitigates storm surges." />
        </p>
      );
    }

    render(<StandaloneProbe />);

    expect(contextValue).toBeNull();
    expect(screen.getByTestId('standalone-sentence').textContent).toBe(
      'Expanding coastal wetlands mitigates storm surges.'
    );
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('renders plain non-interactive text when interactive={false} even inside WordLookupProvider', () => {
    render(
      <TestHarness>
        <p data-testid="disabled-interactive">
          <InteractiveText
            text="Expanding coastal wetlands mitigates storm surges."
            interactive={false}
          />
        </p>
      </TestHarness>
    );

    expect(screen.getByTestId('disabled-interactive').textContent).toBe(
      'Expanding coastal wetlands mitigates storm surges.'
    );
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('tokenizes English words accurately (compounds, possessives, contractions), excludes ______/numbers/disabledTokens, and blocks trigger on text selection or parent click', () => {
    const parentClickSpy = vi.fn();

    render(
      <TestHarness>
        <div onClick={parentClickSpy}>
          <p data-testid="mixed-prose" className="whitespace-pre-wrap">
            <InteractiveText
              text={
                "長遠規劃：The government's long-term, well-rounded plan at 9 o'clock in 2026 will ______ to mitigate coastal wetlands.\n保留換行！"
              }
              disabledTokens={['mitigate', 'COASTAL']}
            />
          </p>
        </div>
      </TestHarness>
    );

    const prose = screen.getByTestId('mixed-prose');
    expect(prose.textContent).toBe(
      "長遠規劃：The government's long-term, well-rounded plan at 9 o'clock in 2026 will ______ to mitigate coastal wetlands.\n保留換行！"
    );

    // Hyphenated compounds & possessives/contractions become single lookup buttons
    const govBtn = screen.getByRole('button', { name: "government's" });
    expect(govBtn.getAttribute('data-lookup-word')).toBe("government's");
    expect(govBtn.className).toContain('inline');
    expect(govBtn.className).toContain('p-0');
    expect(govBtn.className).toContain('border-0');

    expect(screen.getByRole('button', { name: 'long-term' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'well-rounded' })).toBeTruthy();
    expect(screen.getByRole('button', { name: "o'clock" })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'wetlands' })).toBeTruthy();

    // Blanks, pure numbers, single-letter tokens, and disabledTokens are NOT clickable buttons
    expect(screen.queryByRole('button', { name: '______' })).toBeNull();
    expect(screen.queryByRole('button', { name: '2026' })).toBeNull();
    expect(screen.queryByRole('button', { name: '9' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'mitigate' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'coastal' })).toBeNull();

    // Drag-selection protection: non-empty window selection must NOT open popover
    const getSelectionSpy = vi.spyOn(window, 'getSelection').mockReturnValue({
      toString: () => 'coastal wetlands',
    } as Selection);

    fireEvent.click(screen.getByRole('button', { name: 'wetlands' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(parentClickSpy).not.toHaveBeenCalled();

    // Clearing selection allows click to open popover while still stopping parent propagation
    getSelectionSpy.mockReturnValue({
      toString: () => '',
    } as Selection);

    fireEvent.click(screen.getByRole('button', { name: 'wetlands' }));
    expect(screen.getByRole('dialog', { name: '查詞：wetland' })).toBeTruthy();
    expect(parentClickSpy).not.toHaveBeenCalled();
  });

  it('opens 0ms offline lookup for non-vocab words (wetlands / sterile), harvests to AppStore, switches to pending, and dismisses back', async () => {
    const toastSpy = vi.fn();
    let latestStore: ReturnType<typeof useAppStore> | null = null;

    const sentence =
      'Expanding coastal wetlands and sterile clinical environments require strict oversight.';

    render(
      <TestHarness onToast={toastSpy}>
        <StoreStateProbe onSnapshot={(s) => { latestStore = s; }} />
        <InteractiveText
          text={sentence}
          sourceSentence={sentence}
          sourceWordId="env-01"
        />
      </TestHarness>
    );

    // Click inflected non-vocab word "wetlands" -> 0ms synchronous lemma "wetland" + 原文 + IPA + zhMeaning
    fireEvent.click(screen.getByRole('button', { name: 'wetlands' }));

    const dialog = screen.getByRole('dialog', { name: '查詞：wetland' });
    expect(within(dialog).getByRole('heading', { name: 'wetland' })).toBeTruthy();
    expect(within(dialog).getByText('原文：wetlands')).toBeTruthy();
    expect(within(dialog).getByText('/ˈwet.lənd/')).toBeTruthy();
    expect(within(dialog).getByText('名詞')).toBeTruthy();
    expect(within(dialog).getByText(/濕地/)).toBeTruthy();

    // Audio playback for non-vocab word uses Web Speech (no Kokoro audioKey)
    fireEvent.click(within(dialog).getByRole('button', { name: '朗讀 wetland' }));
    expect(speakMock).toHaveBeenCalledWith('wetland');

    // Scenario D -> Harvest -> Scenario B
    await act(async () => {
      fireEvent.click(within(dialog).getByRole('button', { name: '＋加入溫書' }));
      await Promise.resolve();
    });
    expect(latestStore!.state.harvestedWords?.wetland).toMatchObject({
      lemma: 'wetland',
      surfaceWord: 'wetlands',
      sourceSentence: sentence,
      sourceWordId: 'env-01',
      status: 'pending',
    });
    expect(within(dialog).getByText('排隊中（明日 04:00 生成）')).toBeTruthy();
    expect(toastSpy).toHaveBeenCalledWith(
      expect.stringContaining('wetland'),
      'ok'
    );

    // Dismiss harvested word -> status becomes 'dismissed' and button returns to '＋加入溫書'
    await act(async () => {
      fireEvent.click(within(dialog).getByRole('button', { name: '取消收錄' }));
      await Promise.resolve();
    });
    expect(latestStore!.state.harvestedWords?.wetland?.status).toBe('dismissed');
    expect(within(dialog).getByRole('button', { name: '＋加入溫書' })).toBeTruthy();

    // Clicking exact lemma "sterile" shows no redundant 原文 sub-label
    fireEvent.click(screen.getByRole('button', { name: 'sterile' }));
    const sterileDialog = screen.getByRole('dialog', { name: '查詞：sterile' });
    expect(within(sterileDialog).getByRole('heading', { name: 'sterile' })).toBeTruthy();
    expect(within(sterileDialog).queryByText(/^原文：/)).toBeNull();
    expect(within(sterileDialog).getByText('/ˈster.aɪl/')).toBeTruthy();
    expect(within(sterileDialog).getByText(/無菌/)).toBeTruthy();

    // Outside click on desktop dismisses the popover
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('dialog', { name: '查詞：sterile' })).toBeNull();
  });

  it('shows stopword hint for common function words and published status badge for Scenario C', () => {
    let latestStore: ReturnType<typeof useAppStore> | null = null;

    // Seed a published harvested record before mount
    const seededState = createDefaultAppState('default');
    seededState.harvestedWords = {
      sterile: {
        lemma: 'sterile',
        surfaceWord: 'sterile',
        sourceSentence: 'Sterile rooms are vital.',
        status: 'published',
        publishedWordId: 'harv-sterile',
        createdAt: '2026-12-13T10:00:00.000Z',
        updatedAt: '2026-12-14T04:00:00.000Z',
      },
    };
    saveLocalState(seededState);

    render(
      <TestHarness>
        <StoreStateProbe onSnapshot={(s) => { latestStore = s; }} />
        <InteractiveText text="The sterile laboratory stayed clean." />
      </TestHarness>
    );

    expect(latestStore!.state.harvestedWords?.sterile?.status).toBe('published');

    // Common stopword "The"
    fireEvent.click(screen.getByRole('button', { name: 'The' }));
    const theDialog = screen.getByRole('dialog', { name: '查詞：the' });
    expect(within(theDialog).getByText('常見基礎功能詞（按需要可收錄）')).toBeTruthy();
    expect(within(theDialog).getByRole('button', { name: '＋加入溫書' })).toBeTruthy();

    // Scenario C: published harvested word
    fireEvent.click(screen.getByRole('button', { name: 'sterile' }));
    const sterileDialog = screen.getByRole('dialog', { name: '查詞：sterile' });
    expect(within(sterileDialog).getByText('已收錄並生成入詞庫')).toBeTruthy();
    expect(within(sterileDialog).queryByRole('button', { name: '＋加入溫書' })).toBeNull();
  });

  it('links directly to existing core vocab entries (mitigate), never duplicates harvest, requeues to Box 0, and plays Kokoro audioKey', async () => {
    const mitigateEntry = VOCAB_LIST.find((item) => item.word === 'mitigate');
    expect(mitigateEntry).toBeDefined();

    const toastSpy = vi.fn();
    let latestStore: ReturnType<typeof useAppStore> | null = null;

    const seededState = createDefaultAppState('default');
    seededState.progress[mitigateEntry!.id] = {
      box: 3,
      nextReviewAt: '2026-12-20T00:00:00.000Z',
      lastReviewedAt: '2026-12-10T00:00:00.000Z',
      attempts: 4,
      correctCount: 4,
      wrongCount: 0,
      streak: 3,
      learnedDate: '2026-12-01',
      updatedAt: '2026-12-10T00:00:00.000Z',
    };
    saveLocalState(seededState);

    render(
      <TestHarness onToast={toastSpy}>
        <StoreStateProbe onSnapshot={(s) => { latestStore = s; }} />
        <InteractiveText text="Strict policies can mitigate damage rather than exacerbate risks." />
      </TestHarness>
    );

    // Unlearned core word shows "核心詞庫 · 未學" without duplicate harvest button
    fireEvent.click(screen.getByRole('button', { name: 'exacerbate' }));
    const unlearnedDialog = screen.getByRole('dialog', { name: '查詞：exacerbate' });
    expect(within(unlearnedDialog).getByText('核心詞庫 · 未學')).toBeTruthy();
    expect(within(unlearnedDialog).queryByRole('button', { name: '＋加入溫書' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'mitigate' }));

    const dialog = screen.getByRole('dialog', { name: '查詞：mitigate' });
    expect(within(dialog).getByText('核心詞庫 · Box 3')).toBeTruthy();
    expect(within(dialog).getByText(mitigateEntry!.upgradeFrom)).toBeTruthy();
    expect(within(dialog).queryByRole('button', { name: '＋加入溫書' })).toBeNull();

    // Audio playback passes Kokoro word audioKey
    fireEvent.click(within(dialog).getByRole('button', { name: '朗讀 mitigate' }));
    expect(speakMock).toHaveBeenCalledWith('mitigate', {
      audioKey: { wordId: mitigateEntry!.id, kind: 'word' },
    });

    // Requeue to Box 0
    await act(async () => {
      fireEvent.click(within(dialog).getByRole('button', { name: '設為 Box 0 優先重溫' }));
      await Promise.resolve();
    });
    expect(latestStore!.state.progress[mitigateEntry!.id]?.box).toBe(0);
    expect(latestStore!.state.harvestedWords?.mitigate).toBeUndefined();
    expect(within(dialog).getByText('已在 Box 0 優先重溫')).toBeTruthy();
    expect(toastSpy).toHaveBeenCalledWith(
      expect.stringContaining('Box 0'),
      'ok'
    );
  });

  it('closes on Escape without closing an underlying Modal, and closes automatically when routeKey changes', () => {
    function ModalAndRouteDemo() {
      const [modalOpen, setModalOpen] = useState(true);
      const [routeKey, setRouteKey] = useState('vocab:');

      return (
        <TestHarness routeKey={routeKey}>
          <button type="button" onClick={() => setRouteKey('dashboard:')}>
            切換頁面
          </button>
          <Modal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            title="詞條詳情"
          >
            <InteractiveText text="Coastal wetlands buffer flooding." />
          </Modal>
        </TestHarness>
      );
    }

    render(<ModalAndRouteDemo />);

    // Open lookup popover from inside Modal
    fireEvent.click(screen.getByRole('button', { name: 'wetlands' }));
    expect(screen.getByRole('dialog', { name: '查詞：wetland' })).toBeTruthy();
    expect(screen.getByRole('dialog', { name: '詞條詳情' })).toBeTruthy();

    // Clicking inside popover must NOT close the popover or Modal
    fireEvent.mouseDown(screen.getByRole('dialog', { name: '查詞：wetland' }));
    expect(screen.getByRole('dialog', { name: '查詞：wetland' })).toBeTruthy();
    expect(screen.getByRole('dialog', { name: '詞條詳情' })).toBeTruthy();

    // First Esc closes ONLY the word lookup popover; underlying Modal stays open
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: '查詞：wetland' })).toBeNull();
    expect(screen.getByRole('dialog', { name: '詞條詳情' })).toBeTruthy();

    // Re-open lookup and switch routeKey -> popover auto-closes
    fireEvent.click(screen.getByRole('button', { name: 'wetlands' }));
    expect(screen.getByRole('dialog', { name: '查詞：wetland' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '切換頁面' }));
    expect(screen.queryByRole('dialog', { name: '查詞：wetland' })).toBeNull();
  });

  it('shows BYOK contextual AI explain button only when API key is configured and renders expanded explanation', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: '**本句語境精解**：`wetlands` 指沿海濕地，喺氣候政策論述中屬精準學術名詞。',
                },
              ],
            },
          },
        ],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    // Without API key -> button hidden
    const { unmount } = render(
      <TestHarness>
        <InteractiveText text="Protecting wetlands slows coastal erosion." />
      </TestHarness>
    );
    fireEvent.click(screen.getByRole('button', { name: 'wetlands' }));
    expect(screen.queryByRole('button', { name: /AI 結合本句深解/ })).toBeNull();
    unmount();

    // With BYOK API key -> button shown and expands Markdown response
    localStorage.setItem(AI_KEY_STORAGE_KEY, 'AIzaTestLookupKey');

    render(
      <TestHarness>
        <InteractiveText text="Protecting wetlands slows coastal erosion." />
      </TestHarness>
    );

    fireEvent.click(screen.getByRole('button', { name: 'wetlands' }));
    const aiBtn = screen.getByRole('button', { name: 'AI 結合本句深解' });
    expect(aiBtn).toBeTruthy();

    await act(async () => {
      fireEvent.click(aiBtn);
    });

    await waitFor(() => {
      expect(screen.getByText(/沿海濕地/)).toBeTruthy();
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('renders mobile bottom sheet under < 640px and clamps desktop popover strictly inside viewport margins', () => {
    // Pure desktop position clamping & top flip check
    const nearRightBottom = computeDesktopPopoverPosition(
      { top: 720, bottom: 744, left: 1180, right: 1260, width: 80, height: 24 },
      368,
      260,
      1280,
      800
    );
    expect(nearRightBottom.placement).toBe('top');
    expect(nearRightBottom.left + nearRightBottom.width).toBeLessThanOrEqual(1280 - 12);
    expect(nearRightBottom.left).toBeGreaterThanOrEqual(12);
    expect(nearRightBottom.top).toBeGreaterThanOrEqual(12);

    const nearLeftTop = computeDesktopPopoverPosition(
      { top: 40, bottom: 64, left: 4, right: 54, width: 50, height: 24 },
      368,
      260,
      1280,
      800
    );
    expect(nearLeftTop.placement).toBe('bottom');
    expect(nearLeftTop.left).toBe(12);
    expect(nearLeftTop.top).toBe(72); // 64 + 8px gap

    // Mobile viewport (< 640px) renders rounded bottom sheet with drag handle & backdrop dismiss
    const originalMatchMedia = window.matchMedia;
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches: query.includes('639px'),
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))
    );

    mockIsSpeaking = true;

    render(
      <TestHarness>
        <InteractiveText text="Sterile laboratories maintain strict hygiene." />
      </TestHarness>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Sterile' }));
    const sheet = screen.getByRole('dialog', { name: '查詞：sterile' });
    expect(sheet.getAttribute('data-lookup-mode')).toBe('mobile');
    expect(sheet.className).toContain('rounded-t-[20px]');
    expect(document.querySelector('[data-lookup-drag-handle="true"]')).toBeTruthy();
    expect(document.querySelector('[data-audio-waveform="true"]')).toBeTruthy();

    // Clicking backdrop closes mobile sheet
    fireEvent.mouseDown(sheet.parentElement!);
    expect(screen.queryByRole('dialog', { name: '查詞：sterile' })).toBeNull();

    vi.stubGlobal('matchMedia', originalMatchMedia);
  });
});
