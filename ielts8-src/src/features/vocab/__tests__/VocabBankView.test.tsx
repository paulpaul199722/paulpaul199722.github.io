import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AppStoreProvider } from '../../../context/AppStore';
import { WordLookupProvider } from '../../../components/vocab';
import { VOCAB_BY_ID, VOCAB_LIST, type HarvestedVocabEntry } from '../../../data/vocab';
import * as useSpeechModule from '../../../hooks/useSpeech';
import * as soundFx from '../../../lib/soundFx';
import {
  createDefaultAppState,
  loadLocalState,
  stateStorageKey,
} from '../../../lib/storage';
import { setSupabaseClientOverride } from '../../../lib/supabaseSync';
import { preloadClickLexicon } from '../../../lib/wordLookup';
import { VocabBankView } from '../VocabBankView';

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

class FakeUtterance {
  text: string;
  lang = '';
  rate = 1;
  voice: SpeechSynthesisVoice | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

class FakeAudio extends EventTarget {
  static instances: FakeAudio[] = [];

  src = '';
  playbackRate = 1;
  defaultPlaybackRate = 1;
  currentTime = 0;
  paused = true;
  preservesPitch = false;
  mozPreservesPitch = false;
  webkitPreservesPitch = false;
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

  constructor() {
    super();
    FakeAudio.instances.push(this);
  }
}

describe('VocabBankView & 300-word bank regressions', () => {
  beforeEach(() => {
    FakeAudio.instances = [];
    vi.stubGlobal('localStorage', createMemoryStorage());
    setSupabaseClientOverride(createOfflineSupabaseMock());
  });

  afterEach(() => {
    cleanup();
    setSupabaseClientOverride(null);
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('filters 300 entries, toggles brass star, elevates headword in modal, and handles empty state reset', async () => {
    render(
      <AppStoreProvider>
        <VocabBankView />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByRole('heading', { level: 1, name: '詞庫' })).toBeTruthy();
    expect(screen.getByText('300 / 300')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: '載入更多 (270)' }),
    ).toBeTruthy();

    const searchInput = screen.getByLabelText('搜尋單字或釋義') as HTMLInputElement;
    expect(searchInput.placeholder).toBe('搜尋單字或釋義…');

    fireEvent.change(searchInput, { target: { value: 'mitigate' } });
    expect(screen.getByText('1 / 300')).toBeTruthy();

    // Clear button sits inside a dedicated .absolute wrapper on the right
    const clearBtn = screen.getByRole('button', { name: '清除搜尋內容' });
    expect(clearBtn.parentElement?.className).toContain('absolute');
    expect(clearBtn.parentElement?.className).toContain('right-1');

    // Star uses Milled Brass semantic token
    const starBtn = screen.getByRole('button', { name: '收藏 mitigate' });
    fireEvent.click(starBtn);
    const unstarBtn = screen.getByRole('button', { name: '取消收藏 mitigate' });
    expect(unstarBtn.className).toContain('text-status-warn-text');

    // Localized POS in row metadata
    expect(screen.getByText(/動詞 · Band 7\.0 · 萬用論證/)).toBeTruthy();

    // Open word detail modal — header shows topic · band without duplicating headword, hero renders mitigate once
    fireEvent.click(screen.getByText('mitigate').closest('button')!);
    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('heading', { level: 2, name: '萬用論證 · Band 7.0' }),
    ).toBeTruthy();
    expect(
      within(dialog).getAllByRole('heading', { name: 'mitigate' }),
    ).toHaveLength(1);
    expect(within(dialog).getByText('reduce / lessen → mitigate')).toBeTruthy();
    expect(within(dialog).getByText('Band 8')).toBeTruthy();
    expect(within(dialog).getByText('用法')).toBeTruthy();

    fireEvent.click(within(dialog).getByRole('button', { name: '關閉' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    // Topic chips use compact md:px-2.5 so all 10 fit cleanly on 1 row at desktop 1280px
    const topicGroup = screen.getByRole('group', { name: '按主題篩選' });
    const topicChips = within(topicGroup).getAllByRole('button');
    expect(topicChips).toHaveLength(10);
    expect(topicChips[0].className).toContain('md:px-2.5');

    // Empty state + one-click clear filters button
    fireEvent.change(searchInput, { target: { value: 'nonexistentxyzword' } });
    expect(screen.getByText('無符合詞條')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '清除篩選' }));
    expect(screen.getByText('300 / 300')).toBeTruthy();
  });

  it('renders centered dictionary cards with inline IPA audio capsule (no accidental modal open), upgrade hint, and detail hero star toggle', async () => {
    const { container } = render(
      <AppStoreProvider>
        <VocabBankView />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    // Root container is centered with balanced max-w-4xl width
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain('mx-auto');
    expect(root.className).toContain('max-w-4xl');

    // Filter to mitigate and verify card shows Upgrade From cue + inline IPA inside audio capsule
    const searchInput = screen.getByLabelText('搜尋單字或釋義');
    fireEvent.change(searchInput, { target: { value: 'mitigate' } });

    expect(screen.getByText('reduce / lessen → mitigate')).toBeTruthy();
    const ipaPlayBtn = screen.getByRole('button', { name: '朗讀 mitigate' });
    expect(ipaPlayBtn.textContent).toContain('/ˈmɪt.ɪ.ɡeɪt/');

    // Clicking the IPA audio capsule plays audio without triggering the detail modal
    fireEvent.click(ipaPlayBtn);
    expect(screen.queryByRole('dialog')).toBeNull();

    // Clicking the headword opens Oxford detail sheet with star toggle in top hero
    fireEvent.click(screen.getByText('mitigate').closest('button')!);
    const dialog = screen.getByRole('dialog');
    const modalStarBtn = within(dialog).getByRole('button', { name: '收藏 mitigate' });
    expect(modalStarBtn.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(modalStarBtn);
    expect(
      within(dialog).getByRole('button', { name: '取消收藏 mitigate' }).getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('searches acceptedForms inflections, US spellings, wordFamily derivatives, and hyphen-free queries', async () => {
    render(
      <AppStoreProvider>
        <VocabBankView />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    const searchInput = screen.getByLabelText('搜尋單字或釋義');

    const cases: Array<[string, string]> = [
      ['mitigated', 'mitigate'],
      ['prioritized', 'prioritise'],
      ['jeopardize', 'jeopardise'],
      ['subsidized', 'subsidise'],
      ['urbanization', 'urbanisation'],
      ['pedestrianizes', 'pedestrianise'],
      ['perpetual', 'perpetuate'],
      ['cost effective', 'cost-effective'],
    ];

    for (const [query, expectedHeadword] of cases) {
      fireEvent.change(searchInput, { target: { value: query } });
      expect(screen.queryByText('無符合詞條')).toBeNull();
      expect(screen.getByText(expectedHeadword)).toBeTruthy();
    }
  });

  it('merges Topic and Scope without duplicate 萬用論證 or contradictory 0-result traps, and supports manual Box 5 / Box 0 mastery actions', async () => {
    render(
      <AppStoreProvider>
        <VocabBankView />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    const topicGroup = screen.getByRole('group', { name: '按主題篩選' });
    // 萬用論證 appears once in the filter bar (no duplicate Scope tab)
    expect(within(topicGroup).getAllByRole('button', { name: '萬用論證' })).toHaveLength(1);
    expect(screen.queryByRole('tablist', { name: '按詞彙分類篩選' })).toBeNull();

    // Universal 180 -> Thematic 120 -> Urban 17 -> Universal 180 never contradicts into 0
    fireEvent.click(within(topicGroup).getByRole('button', { name: '萬用論證' }));
    expect(screen.getByText('180 / 300')).toBeTruthy();

    fireEvent.click(within(topicGroup).getByRole('button', { name: '七大主題' }));
    expect(screen.getByText('120 / 300')).toBeTruthy();

    fireEvent.click(within(topicGroup).getByRole('button', { name: '城市規劃' }));
    expect(screen.getByText('17 / 300')).toBeTruthy();

    fireEvent.click(within(topicGroup).getByRole('button', { name: '全部主題' }));
    expect(screen.getByText('300 / 300')).toBeTruthy();

    // Open mitigate modal -> mark Box 5 -> verify 熟字 count = 1 -> reset Box 0 -> verify 學習中 count = 1
    fireEvent.click(screen.getByText('mitigate').closest('button')!);
    const dialog = screen.getByRole('dialog');
    await act(async () => {
      fireEvent.click(
        within(dialog).getByRole('button', { name: '標記 Box 5' }),
      );
      await Promise.resolve();
    });
    expect(within(dialog).getByText('Box 5')).toBeTruthy();

    const masteryGroup = screen.getByRole('group', { name: '按掌握程度篩選' });
    fireEvent.click(within(dialog).getByRole('button', { name: '關閉' }));

    fireEvent.click(within(masteryGroup).getByRole('button', { name: '熟字' }));
    expect(screen.getByText('1 / 300')).toBeTruthy();

    // Reopen and reset back to Box 0
    fireEvent.click(screen.getByText('mitigate').closest('button')!);
    const reopened = screen.getByRole('dialog');
    await act(async () => {
      fireEvent.click(
        within(reopened).getByRole('button', { name: '重設 Box 0' }),
      );
      await Promise.resolve();
    });
    expect(within(reopened).getByText('Box 0')).toBeTruthy();
    fireEvent.click(within(reopened).getByRole('button', { name: '關閉' }));

    fireEvent.click(within(masteryGroup).getByRole('button', { name: '學習中' }));
    expect(screen.getByText('1 / 300')).toBeTruthy();
  });

  it('enforces linguistic quality across all 300 entries (US inflections, no opposite-polarity antonyms, no a/an giveaways, clean ellipses)', () => {
    expect(VOCAB_BY_ID.v011.acceptedForms).toEqual(
      expect.arrayContaining(['jeopardizes', 'jeopardized', 'jeopardizing']),
    );
    expect(VOCAB_BY_ID.v029.acceptedForms).toEqual(
      expect.arrayContaining(['prioritizes', 'prioritized', 'prioritizing']),
    );
    expect(VOCAB_BY_ID.v030.acceptedForms).toEqual(
      expect.arrayContaining(['subsidizes', 'subsidized', 'subsidizing']),
    );
    expect(VOCAB_BY_ID.v280.acceptedForms).toEqual(
      expect.arrayContaining([
        'pedestrianises',
        'pedestrianizes',
        'pedestrianized',
        'pedestrianizing',
        'pedestrianization',
      ]),
    );
    expect(VOCAB_BY_ID.v291.acceptedForms).toEqual(
      expect.arrayContaining([
        'marginalizes',
        'marginalized',
        'marginalizing',
        'marginalization',
      ]),
    );

    // Antonyms removed & v109 aligned to positive "sustainable"
    expect(VOCAB_BY_ID.v032.acceptedForms).not.toContain('unwarranted');
    expect(VOCAB_BY_ID.v065.acceptedForms).not.toContain('intangible');
    expect(VOCAB_BY_ID.v109.acceptedForms).not.toContain('unsustainable');
    expect(VOCAB_BY_ID.v109.clozeAnswer).toBe('sustainable');
    expect(VOCAB_BY_ID.v113.acceptedForms).not.toContain('non-renewable');
    expect(VOCAB_BY_ID.v122.acceptedForms).not.toContain('illiteracy');
    expect(VOCAB_BY_ID.v122.acceptedForms).not.toContain('illiterate');

    const startsWithVowelSound = (word: string) => {
      const w = word.trim().split(/\s+/)[0].toLowerCase();
      if (
        /^(unanimous|universal|unique|uniform|unit|united|union|utility|utilitarian|ubiquitous|usurp|user|useful|useless|usual|usually|european|euphemism|one|once)/.test(
          w,
        )
      ) {
        return false;
      }
      if (/^(hour|honest|honour|honor|heir)/.test(w)) return true;
      return /^[aeiou]/.test(w);
    };

    for (const entry of VOCAB_LIST) {
      // No ASCII "..." or double "……"
      expect(entry.zhMeaning).not.toContain('...');
      expect(entry.zhMeaning).not.toContain('……');
      expect(entry.ieltsTip).not.toContain('...');
      expect(entry.ieltsTip).not.toContain('……');

      // No a/an article giveaway in Cloze MCQ
      const before = entry.clozeSentence.split('______')[0];
      const artMatch = before.match(/\b(a|an)\s+$/i);
      if (artMatch) {
        const expectVowel = artMatch[1].toLowerCase() === 'an';
        for (const opt of [entry.clozeAnswer, ...entry.distractors]) {
          expect(startsWithVowelSound(opt)).toBe(expectVowel);
        }
      }
    }

    expect(VOCAB_BY_ID.v270.ieltsTip).toContain('用法係 infrastructure is…');
    expect(VOCAB_BY_ID.v270.ieltsTip).not.toContain('爲');
  });

  it('wires catalog list word playback and detail modal word/example playback to Kokoro audioKey with 1.0x/0.85x rates and calm hairline active states', async () => {
    vi.stubEnv('BASE_URL', '/ielts8/');
    vi.stubGlobal('Audio', FakeAudio);
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);

    const actualUseSpeech = useSpeechModule.useSpeech;
    const speakCalls: Array<{
      text: string;
      override?: useSpeechModule.SpeakCallOptions;
    }> = [];

    vi.spyOn(useSpeechModule, 'useSpeech').mockImplementation((options) => {
      const real = actualUseSpeech(options);
      return {
        ...real,
        speak: (text, override) => {
          speakCalls.push({ text, override });
          real.speak(text, override);
        },
      };
    });

    render(
      <AppStoreProvider>
        <VocabBankView />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    // 1. Catalog list row word playback (v001: mitigate)
    const rowPlayMitigateBtn = screen.getByRole('button', {
      name: '朗讀 mitigate',
    });
    expect(rowPlayMitigateBtn.getAttribute('data-playing')).toBeNull();

    await act(async () => {
      fireEvent.click(rowPlayMitigateBtn);
      await Promise.resolve();
    });

    expect(speakCalls).toHaveLength(1);
    expect(speakCalls[0]).toEqual({
      text: 'mitigate',
      override: {
        audioKey: { wordId: 'v001', kind: 'word' },
      },
    });
    expect(FakeAudio.instances).toHaveLength(1);
    const audio = FakeAudio.instances[0];
    expect(audio.src).toBe('/ielts8/audio/en-GB/v001-w.mp3');
    expect(audio.playbackRate).toBe(1);
    expect(audio.preservesPitch).toBe(true);
    expect(rowPlayMitigateBtn.getAttribute('data-playing')).toBe('true');
    expect(rowPlayMitigateBtn.className).toContain('bg-pine-tint');
    expect(rowPlayMitigateBtn.className).toContain('border-pine-tint-border');
    expect(screen.queryByRole('dialog')).toBeNull();

    // Natural end clears calm active hairline indicator
    act(() => {
      audio.dispatchEvent(new Event('ended'));
    });
    expect(rowPlayMitigateBtn.getAttribute('data-playing')).toBeNull();

    // 2. Entry #300 in catalog list also passes exact audioKey
    const lastEntry = VOCAB_LIST[VOCAB_LIST.length - 1];
    const searchInput = screen.getByLabelText('搜尋單字或釋義');
    fireEvent.change(searchInput, { target: { value: lastEntry.word } });

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: `朗讀 ${lastEntry.word}` }),
      );
      await Promise.resolve();
    });

    expect(speakCalls[1]).toEqual({
      text: lastEntry.word,
      override: {
        audioKey: { wordId: lastEntry.id, kind: 'word' },
      },
    });
    expect(audio.src).toBe(`/ielts8/audio/en-GB/${lastEntry.id}-w.mp3`);

    // Clear search back to full list and open mitigate detail modal
    fireEvent.click(screen.getByRole('button', { name: '清除搜尋內容' }));
    fireEvent.click(screen.getByText('mitigate').closest('button')!);
    const dialog = screen.getByRole('dialog');

    const modalWordBtn = within(dialog).getByRole('button', { name: '發音' });
    const modalWordSlowBtn = within(dialog).getByRole('button', {
      name: '0.85x 慢速發音',
    });
    const modalExampleBtn = within(dialog).getByRole('button', {
      name: '朗讀',
    });
    const modalExampleSlowBtn = within(dialog).getByRole('button', {
      name: '0.85x 慢速朗讀例句',
    });

    // 3. Modal headword normal playback -> kind: 'word', rate 1.0x
    await act(async () => {
      fireEvent.click(modalWordBtn);
      await Promise.resolve();
    });

    expect(speakCalls[2]).toEqual({
      text: 'mitigate',
      override: {
        audioKey: { wordId: 'v001', kind: 'word' },
      },
    });
    expect(audio.src).toBe('/ielts8/audio/en-GB/v001-w.mp3');
    expect(audio.playbackRate).toBe(1);
    expect(modalWordBtn.getAttribute('data-playing')).toBe('true');
    expect(modalWordSlowBtn.getAttribute('data-playing')).toBeNull();

    // 4. Modal headword 0.85x slow playback -> kind: 'word', rate: 0.85
    await act(async () => {
      fireEvent.click(modalWordSlowBtn);
      await Promise.resolve();
    });

    expect(speakCalls[3]).toEqual({
      text: 'mitigate',
      override: {
        rate: 0.85,
        audioKey: { wordId: 'v001', kind: 'word' },
      },
    });
    expect(audio.src).toBe('/ielts8/audio/en-GB/v001-w.mp3');
    expect(audio.playbackRate).toBe(0.85);
    expect(audio.preservesPitch).toBe(true);
    expect(modalWordSlowBtn.getAttribute('data-playing')).toBe('true');
    expect(modalWordBtn.getAttribute('data-playing')).toBeNull();

    // 5. Modal example sentence normal playback -> kind: 'example', rate 1.0x
    await act(async () => {
      fireEvent.click(modalExampleBtn);
      await Promise.resolve();
    });

    expect(speakCalls[4]).toEqual({
      text: VOCAB_BY_ID.v001.exampleSentence,
      override: {
        audioKey: { wordId: 'v001', kind: 'example' },
      },
    });
    expect(audio.src).toBe('/ielts8/audio/en-GB/v001-ex.mp3');
    expect(audio.playbackRate).toBe(1);
    expect(modalExampleBtn.getAttribute('data-playing')).toBe('true');
    expect(modalExampleSlowBtn.getAttribute('data-playing')).toBeNull();
    expect(modalWordSlowBtn.getAttribute('data-playing')).toBeNull();

    // 6. Modal example sentence 0.85x slow playback -> kind: 'example', rate: 0.85
    await act(async () => {
      fireEvent.click(modalExampleSlowBtn);
      await Promise.resolve();
    });

    expect(speakCalls[5]).toEqual({
      text: VOCAB_BY_ID.v001.exampleSentence,
      override: {
        rate: 0.85,
        audioKey: { wordId: 'v001', kind: 'example' },
      },
    });
    expect(audio.src).toBe('/ielts8/audio/en-GB/v001-ex.mp3');
    expect(audio.playbackRate).toBe(0.85);
    expect(audio.preservesPitch).toBe(true);
    expect(modalExampleSlowBtn.getAttribute('data-playing')).toBe('true');
    expect(modalExampleBtn.getAttribute('data-playing')).toBeNull();

    // Closing modal stops active audio playback cleanly
    const pauseCallsBeforeClose = audio.pause.mock.calls.length;
    fireEvent.click(within(dialog).getByRole('button', { name: '關閉' }));
    expect(audio.pause.mock.calls.length).toBeGreaterThan(pauseCallsBeforeClose);
  });

  it('preserves user-configured slow speechRate (0.85x) and en-US accent settings while passing audioKey on catalog and modal playback', async () => {
    vi.stubEnv('BASE_URL', '/ielts8/');
    vi.stubGlobal('Audio', FakeAudio);
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);

    const spokenUtterances: FakeUtterance[] = [];
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [
        {
          name: 'Samantha (Enhanced)',
          voiceURI: 'Samantha (Enhanced)',
          lang: 'en-US',
          default: false,
          localService: true,
        } satisfies SpeechSynthesisVoice,
      ],
      cancel: vi.fn(),
      resume: vi.fn(),
      speak: vi.fn((u: FakeUtterance) => {
        spokenUtterances.push(u);
      }),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      onvoiceschanged: null,
    });

    // Case A: en-GB + global speechRate = 0.85 -> plays Kokoro MP3 at 0.85x
    const gbSlowState = createDefaultAppState();
    gbSlowState.settings.accent = 'en-GB';
    gbSlowState.settings.speechRate = 0.85;
    window.localStorage.setItem(
      stateStorageKey('default'),
      JSON.stringify(gbSlowState),
    );

    const { unmount } = render(
      <AppStoreProvider>
        <VocabBankView />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '朗讀 mitigate' }));
      await Promise.resolve();
    });

    expect(FakeAudio.instances).toHaveLength(1);
    expect(FakeAudio.instances[0].src).toBe('/ielts8/audio/en-GB/v001-w.mp3');
    expect(FakeAudio.instances[0].playbackRate).toBe(0.85);
    expect(FakeAudio.instances[0].preservesPitch).toBe(true);

    fireEvent.click(screen.getByText('mitigate').closest('button')!);
    const dialog = screen.getByRole('dialog');
    await act(async () => {
      fireEvent.click(within(dialog).getByRole('button', { name: '朗讀' }));
      await Promise.resolve();
    });
    expect(FakeAudio.instances[0].src).toBe('/ielts8/audio/en-GB/v001-ex.mp3');
    expect(FakeAudio.instances[0].playbackRate).toBe(0.85);

    unmount();

    // Case B: en-US + global speechRate = 0.85 -> still passes audioKey, routes to US speechSynthesis at 0.85x
    FakeAudio.instances = [];
    const usSlowState = createDefaultAppState();
    usSlowState.settings.accent = 'en-US';
    usSlowState.settings.speechRate = 0.85;
    window.localStorage.setItem(
      stateStorageKey('default'),
      JSON.stringify(usSlowState),
    );

    render(
      <AppStoreProvider>
        <VocabBankView />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: '朗讀 mitigate' }));
    });

    expect(FakeAudio.instances).toHaveLength(0);
    expect(spokenUtterances).toHaveLength(1);
    expect(spokenUtterances[0].text).toBe('mitigate');
    expect(spokenUtterances[0].rate).toBe(0.85);
    expect(spokenUtterances[0].lang).toBe('en-US');
  });

  it('tracks sliding mastery pill, star delight pulse, audio ripple, Box 5 delight badge, and enforces One Entrance without legacy ui-answer-reveal', async () => {
    vi.stubEnv('BASE_URL', '/ielts8/');
    vi.stubGlobal('Audio', FakeAudio);
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);

    render(
      <AppStoreProvider>
        <VocabBankView />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    // 1. Mastery segmented pills move a single shared active pill indicator across all 5 tabs
    const masteryGroup = screen.getByRole('group', { name: '按掌握程度篩選' });
    const allBtn = within(masteryGroup).getByRole('button', { name: '全部' });
    const starredFilterBtn = within(masteryGroup).getByRole('button', { name: '收藏' });
    expect(allBtn.querySelector('[data-mastery-pill="active"]')).not.toBeNull();
    expect(masteryGroup.querySelectorAll('[data-mastery-pill="active"]')).toHaveLength(1);

    fireEvent.click(starredFilterBtn);
    expect(allBtn.querySelector('[data-mastery-pill="active"]')).toBeNull();
    expect(starredFilterBtn.querySelector('[data-mastery-pill="active"]')).not.toBeNull();
    expect(masteryGroup.querySelectorAll('[data-mastery-pill="active"]')).toHaveLength(1);
    // Reset button appears via MotionPop when a filter is active and unmounts cleanly on reset
    const resetBtn = screen.getByRole('button', { name: '重設' });
    fireEvent.click(resetBtn);
    expect(screen.queryByRole('button', { name: '重設' })).toBeNull();
    expect(allBtn.querySelector('[data-mastery-pill="active"]')).not.toBeNull();

    // 2. Starring triggers delight pulse marker only on the starred word and clears on unstar
    const starBtn = screen.getByRole('button', { name: '收藏 mitigate' });
    expect(starBtn.querySelector('[data-star-pulse]')).toBeNull();
    fireEvent.click(starBtn);
    const unstarBtn = screen.getByRole('button', { name: '取消收藏 mitigate' });
    expect(unstarBtn.querySelector('[data-star-pulse]')?.getAttribute('data-star-pulse')).toBe('1');
    fireEvent.click(unstarBtn);
    expect(screen.getByRole('button', { name: '收藏 mitigate' }).querySelector('[data-star-pulse]')).toBeNull();

    // 3. Audio playback shows m01 .ui-audio-ripple with reduced-motion guard and removes it when finished
    const rowPlayBtn = screen.getByRole('button', { name: '朗讀 mitigate' });
    expect(rowPlayBtn.querySelector('.ui-audio-ripple')).toBeNull();
    await act(async () => {
      fireEvent.click(rowPlayBtn);
      await Promise.resolve();
    });
    const rowRipple = rowPlayBtn.querySelector('.ui-audio-ripple');
    expect(rowRipple).not.toBeNull();
    expect(rowRipple?.className).toContain('motion-reduce:animate-none');

    act(() => {
      FakeAudio.instances[0].dispatchEvent(new Event('ended'));
    });
    expect(rowPlayBtn.querySelector('.ui-audio-ripple')).toBeNull();

    // 4. Detail modal removes legacy ui-answer-reveal (One Entrance) and pops Box 5 delight badge on manual mastery
    fireEvent.click(screen.getByText('mitigate').closest('button')!);
    const dialog = screen.getByRole('dialog');
    expect(dialog.querySelector('.ui-answer-reveal')).toBeNull();

    const modalPlayBtn = within(dialog).getByRole('button', { name: '發音' });
    await act(async () => {
      fireEvent.click(modalPlayBtn);
      await Promise.resolve();
    });
    expect(dialog.querySelector('[data-audio-ripple="true"]')?.className).toContain('ui-audio-ripple');

    await act(async () => {
      fireEvent.click(within(dialog).getByRole('button', { name: '標記 Box 5' }));
      await Promise.resolve();
    });
    expect(dialog.querySelector('[data-box5-delight="true"]')).not.toBeNull();
    expect(within(dialog).getByText('已達 Box 5 熟字')).toBeTruthy();

    fireEvent.click(within(dialog).getByRole('button', { name: '關閉' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('renders rolling AnimatedNumber hit counter, vellum sheen without grid stagger, filter/star/Box 5 soundFx & SparkleBurst, and 3-bar AudioWaveform across all audio controls', async () => {
    vi.stubEnv('BASE_URL', '/ielts8/');
    vi.stubGlobal('Audio', FakeAudio);
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);

    const tapSpy = vi.spyOn(soundFx, 'playTap').mockImplementation(() => {});
    const switchSpy = vi.spyOn(soundFx, 'playSwitch').mockImplementation(() => {});
    const sparkleSpy = vi.spyOn(soundFx, 'playSparkle').mockImplementation(() => {});

    render(
      <AppStoreProvider>
        <VocabBankView />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    // 1. Live hit counter uses AnimatedNumber with tabular-nums
    const hitCounter = screen.getByText('300 / 300');
    expect(hitCounter.getAttribute('data-animated-number')).toBe('true');
    expect(hitCounter.className).toContain('tabular-nums');

    // 2. Dictionary cards carry desktop fine-pointer .ui-vellum-sheen and ZERO grid stagger delays
    const catalogSection = screen.getByRole('region', { name: '詞彙目錄' });
    const cardItems = within(catalogSection).getAllByRole('listitem');
    expect(cardItems.length).toBeGreaterThan(0);
    for (const item of cardItems) {
      expect(item.className).toContain('ui-vellum-sheen');
      expect(item.className).toContain('ui-card-interactive');
      expect(item.style.animationDelay).toBe('');
      expect(item.style.transitionDelay).toBe('');
    }

    // 3. Topic chips play playTap() and mastery segmented pills play playSwitch() on real transitions
    const topicGroup = screen.getByRole('group', { name: '按主題篩選' });
    const urbanBtn = within(topicGroup).getByRole('button', { name: '城市規劃' });
    fireEvent.click(urbanBtn);
    expect(tapSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText('17 / 300').getAttribute('data-animated-number')).toBe('true');
    // Re-clicking active topic does not fire duplicate tap sound
    fireEvent.click(urbanBtn);
    expect(tapSpy).toHaveBeenCalledTimes(1);

    fireEvent.click(within(topicGroup).getByRole('button', { name: '全部主題' }));
    expect(tapSpy).toHaveBeenCalledTimes(2);
    expect(screen.getByText('300 / 300').getAttribute('data-animated-number')).toBe('true');

    const masteryGroup = screen.getByRole('group', { name: '按掌握程度篩選' });
    const starredTab = within(masteryGroup).getByRole('button', { name: '收藏' });
    const allMasteryTab = within(masteryGroup).getByRole('button', { name: '全部' });
    fireEvent.click(starredTab);
    expect(switchSpy).toHaveBeenCalledTimes(1);
    fireEvent.click(starredTab);
    expect(switchSpy).toHaveBeenCalledTimes(1);
    fireEvent.click(allMasteryTab);
    expect(switchSpy).toHaveBeenCalledTimes(2);

    // 4. Starring triggers gold SparkleBurst + playSparkle(); unstarring clears burst and plays playTap()
    const listStarBtn = screen.getByRole('button', { name: '收藏 mitigate' });
    expect(listStarBtn.querySelector('[data-sparkle-burst="true"]')).toBeNull();
    fireEvent.click(listStarBtn);
    expect(sparkleSpy).toHaveBeenCalledTimes(1);
    const listUnstarBtn = screen.getByRole('button', { name: '取消收藏 mitigate' });
    const listGoldBurst = listUnstarBtn.querySelector(
      '[data-sparkle-burst="true"][data-tone="gold"]',
    );
    expect(listGoldBurst).not.toBeNull();
    expect(listGoldBurst?.querySelectorAll('[data-sparkle-ray]')).toHaveLength(6);

    const tapCountBeforeUnstar = tapSpy.mock.calls.length;
    fireEvent.click(listUnstarBtn);
    expect(sparkleSpy).toHaveBeenCalledTimes(1);
    expect(tapSpy).toHaveBeenCalledTimes(tapCountBeforeUnstar + 1);
    expect(
      screen
        .getByRole('button', { name: '收藏 mitigate' })
        .querySelector('[data-sparkle-burst="true"]'),
    ).toBeNull();

    // 5. Catalog IPA audio button renders 3-bar AudioWaveform + .ui-audio-ripple while speaking
    const rowPlayBtn = screen.getByRole('button', { name: '朗讀 mitigate' });
    expect(rowPlayBtn.querySelector('[data-audio-waveform="true"]')).toBeNull();
    await act(async () => {
      fireEvent.click(rowPlayBtn);
      await Promise.resolve();
    });
    const rowWave = rowPlayBtn.querySelector(
      '[data-audio-waveform="true"][data-active="true"]',
    );
    expect(rowWave).not.toBeNull();
    expect(rowWave?.querySelectorAll('[data-waveform-bar]')).toHaveLength(3);
    expect(rowPlayBtn.querySelector('.ui-audio-ripple')).not.toBeNull();

    act(() => {
      FakeAudio.instances[0].dispatchEvent(new Event('ended'));
    });
    expect(rowPlayBtn.querySelector('[data-audio-waveform="true"]')).toBeNull();

    // 6. Detail drawer: all 4 audio buttons display 3-bar AudioWaveform + .ui-audio-ripple while active
    fireEvent.click(screen.getByText('mitigate').closest('button')!);
    const dialog = screen.getByRole('dialog');

    const modalAudioButtons = [
      within(dialog).getByRole('button', { name: '發音' }),
      within(dialog).getByRole('button', { name: '0.85x 慢速發音' }),
      within(dialog).getByRole('button', { name: '朗讀' }),
      within(dialog).getByRole('button', { name: '0.85x 慢速朗讀例句' }),
    ];

    for (const btn of modalAudioButtons) {
      await act(async () => {
        fireEvent.click(btn);
        await Promise.resolve();
      });
      const wave = btn.querySelector(
        '[data-audio-waveform="true"][data-active="true"]',
      );
      expect(wave).not.toBeNull();
      expect(wave?.querySelectorAll('[data-waveform-bar]')).toHaveLength(3);
      expect(btn.parentElement?.querySelector('.ui-audio-ripple')).not.toBeNull();
    }

    // 7. Detail drawer star button triggers gold SparkleBurst + playSparkle()
    const modalStarBtn = within(dialog).getByRole('button', { name: '收藏 mitigate' });
    fireEvent.click(modalStarBtn);
    expect(sparkleSpy).toHaveBeenCalledTimes(2);
    const modalUnstarBtn = within(dialog).getByRole('button', {
      name: '取消收藏 mitigate',
    });
    expect(
      modalUnstarBtn.querySelector('[data-sparkle-burst="true"][data-tone="gold"]'),
    ).not.toBeNull();

    // 8. Manual Box 5 mastery triggers pine SparkleBurst + playSparkle(); reopening mastered word stays silent
    await act(async () => {
      fireEvent.click(within(dialog).getByRole('button', { name: '標記 Box 5' }));
      await Promise.resolve();
    });
    expect(sparkleSpy).toHaveBeenCalledTimes(3);
    const box5Container = dialog.querySelector('[data-box5-delight="true"]');
    const pineBurst = box5Container?.querySelector(
      '[data-sparkle-burst="true"][data-tone="pine"]',
    );
    expect(pineBurst).not.toBeNull();
    expect(pineBurst?.querySelectorAll('[data-sparkle-ray]')).toHaveLength(6);

    fireEvent.click(within(dialog).getByRole('button', { name: '關閉' }));
    fireEvent.click(screen.getByText('mitigate').closest('button')!);
    const reopenedDialog = screen.getByRole('dialog');
    expect(sparkleSpy).toHaveBeenCalledTimes(3);
    expect(
      reopenedDialog
        .querySelector('[data-box5-delight="true"]')
        ?.querySelector('[data-sparkle-burst="true"]'),
    ).toBeNull();
  });

  it('aligns sticky search bar to responsive header heights, enforces 2-tier mobile card headers, unifies detail 0.85x secondary buttons, adapts word-family grid, and applies dark:bg-paper-hover on mastery pill', async () => {
    render(
      <AppStoreProvider>
        <VocabBankView />
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    // E-01: Sticky search wrapper follows Mobile (3.5rem) and Desktop (4rem) header heights with frosted canvas backdrop
    const stickySearch = document.querySelector('[data-vocab-sticky-search="true"]') as HTMLElement;
    expect(stickySearch).not.toBeNull();
    expect(stickySearch.className).toContain('top-[calc(3.5rem+env(safe-area-inset-top,0px))]');
    expect(stickySearch.className).toContain('sm:top-[calc(4rem+env(safe-area-inset-top,0px))]');
    expect(stickySearch.className).toContain('bg-paper-canvas/94');
    expect(stickySearch.className).toContain('backdrop-blur-sm');

    // SH-2: Mastery active pill uses dark:bg-paper-hover + dark:border-hairline-default
    const activeMasteryPill = document.querySelector('[data-mastery-pill="active"]') as HTMLElement;
    expect(activeMasteryPill).not.toBeNull();
    expect(activeMasteryPill.className).toContain('dark:bg-paper-hover');
    expect(activeMasteryPill.className).toContain('dark:border-hairline-default');

    // E-03: Card header uses fixed 2-tier mobile grid (headword + right meta on row 1, IPA capsule on row 2)
    const firstHeader = document.querySelector('[data-vocab-card-header="true"]') as HTMLElement;
    expect(firstHeader).not.toBeNull();
    expect(firstHeader.className).toContain('grid-cols-[minmax(0,1fr)_auto]');
    expect(firstHeader.className).toContain('sm:flex');
    const firstIpaBtn = within(firstHeader).getByRole('button', { name: /^朗讀 / });
    expect(firstIpaBtn.className).toContain('col-span-2');
    expect(firstIpaBtn.className).toContain('row-start-2');

    // E-04: Detail drawer Hero stacks cleanly on <sm, example 0.85x matches word 0.85x secondary variant,
    // and word-family grid adapts dynamically for 1/2/3/4 derivatives without orphan cells
    const searchInput = screen.getByLabelText('搜尋單字或釋義');
    const findWordWithFamilyCount = (count: number) =>
      VOCAB_LIST.find(
        (entry) =>
          Object.values(entry.wordFamily).filter((v) => Boolean(v)).length === count,
      )!;

    const cases: Array<{
      count: number;
      expectedGridClass: string;
      expectThirdFullSpan?: boolean;
    }> = [
      { count: 1, expectedGridClass: 'grid-cols-1' },
      { count: 2, expectedGridClass: 'grid-cols-2' },
      { count: 3, expectedGridClass: 'sm:grid-cols-3', expectThirdFullSpan: true },
      { count: 4, expectedGridClass: 'sm:grid-cols-4' },
    ];

    for (const testCase of cases) {
      const entry = findWordWithFamilyCount(testCase.count);
      fireEvent.change(searchInput, { target: { value: entry.word } });
      fireEvent.click(screen.getByText(entry.word).closest('button')!);

      const dialog = screen.getByRole('dialog');
      const hero = dialog.querySelector('[data-vocab-detail-hero="true"]') as HTMLElement;
      expect(hero.className).toContain('flex-col');
      expect(hero.className).toContain('sm:flex-row');

      const wordSlowBtn = within(dialog).getByRole('button', { name: '0.85x 慢速發音' });
      const exampleSlowBtn = within(dialog).getByRole('button', {
        name: '0.85x 慢速朗讀例句',
      });
      expect(wordSlowBtn.className).toContain('ui-btn-secondary');
      expect(exampleSlowBtn.className).toContain('ui-btn-secondary');
      expect(exampleSlowBtn.className).not.toContain('ui-btn-ghost');

      const familyGrid = dialog.querySelector('[data-word-family-grid="true"]') as HTMLElement;
      expect(familyGrid).not.toBeNull();
      expect(familyGrid.className).toContain(testCase.expectedGridClass);
      expect(familyGrid.children).toHaveLength(testCase.count);
      if (testCase.expectThirdFullSpan) {
        expect((familyGrid.children[2] as HTMLElement).className).toContain('col-span-2');
        expect((familyGrid.children[2] as HTMLElement).className).toContain('sm:col-span-1');
      }

      fireEvent.click(within(dialog).getByRole('button', { name: '關閉' }));
    }
  });

  it('displays pending harvested words sorted newest-first, supports search & 取消收錄 dismissal, and shows calm empty guidance', async () => {
    await preloadClickLexicon();
    const tapSpy = vi.spyOn(soundFx, 'playTap').mockImplementation(() => {});

    const seeded = createDefaultAppState('default');
    seeded.harvestedWords = {
      ubiquitous: {
        lemma: 'ubiquitous',
        surfaceWord: 'ubiquitous',
        sourceSentence: 'Smartphones have become ubiquitous in modern classrooms.',
        status: 'pending',
        createdAt: '2026-12-14T07:00:00.000Z',
        updatedAt: '2026-12-14T09:00:00.000Z',
      },
      sterile: {
        lemma: 'sterile',
        surfaceWord: 'sterilised',
        sourceSentence: 'Hospital instruments must remain sterile during operations.',
        sourceWordId: 'v001',
        status: 'pending',
        createdAt: '2026-12-14T08:00:00.000Z',
        updatedAt: '2026-12-14T10:00:00.000Z',
      },
      obsolete: {
        lemma: 'obsolete',
        surfaceWord: 'obsolete',
        sourceSentence: 'Outdated factory tools are obsolete.',
        status: 'dismissed',
        createdAt: '2026-12-14T06:00:00.000Z',
        updatedAt: '2026-12-14T11:00:00.000Z',
      },
    };
    window.localStorage.setItem(stateStorageKey('default'), JSON.stringify(seeded));

    render(
      <AppStoreProvider>
        <WordLookupProvider>
          <VocabBankView />
        </WordLookupProvider>
      </AppStoreProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    const masteryGroup = screen.getByRole('group', { name: '按掌握程度篩選' });
    const pendingTab = within(masteryGroup).getByRole('button', { name: '待生成 2' });
    fireEvent.click(pendingTab);

    expect(screen.getByText('2 / 2')).toBeTruthy();

    const queueSection = screen.getByRole('region', { name: '待生成生字佇列' });
    const cards = Array.from(
      queueSection.querySelectorAll('[data-pending-harvest-card]'),
    ) as HTMLElement[];
    expect(cards.map((c) => c.getAttribute('data-pending-harvest-card'))).toEqual([
      'sterile',
      'ubiquitous',
    ]);
    expect(screen.queryByText('obsolete')).toBeNull();

    // sterile card shows Newsreader lemma, surface sub-tag, 04:00 badge, interactive sentence, and >=44px 取消收錄 button
    const sterileCard = cards[0];
    const sterileHeadword = sterileCard.querySelector('.type-ledger-word') as HTMLElement | null;
    expect(sterileHeadword).not.toBeNull();
    expect(sterileHeadword?.textContent).toBe('sterile');
    expect(within(sterileCard).getByText('原文 sterilised')).toBeTruthy();
    expect(within(sterileCard).getByText('/ˈster.aɪl/')).toBeTruthy();
    expect(within(sterileCard).getByText(/無菌嘅/)).toBeTruthy();
    expect(
      within(sterileCard).getByText('明日 04:00 自動生成卡＋真人語音'),
    ).toBeTruthy();
    expect(sterileCard.querySelector('[data-lookup-word="Hospital"]')).not.toBeNull();
    expect(sterileCard.querySelector('[data-lookup-word="operations"]')).not.toBeNull();

    // ubiquitous has surfaceWord === lemma, so no redundant 原文 sub-tag
    expect(within(cards[1]).queryByText(/^原文 /)).toBeNull();

    // Search filters pending queue across surfaceWord & sourceSentence
    const searchInput = screen.getByLabelText('搜尋單字或釋義');
    fireEvent.change(searchInput, { target: { value: 'sterilised' } });
    expect(screen.getByText('1 / 2')).toBeTruthy();
    expect(queueSection.querySelectorAll('[data-pending-harvest-card]')).toHaveLength(1);

    fireEvent.change(searchInput, { target: { value: 'classrooms' } });
    expect(screen.getByText('1 / 2')).toBeTruthy();
    expect(
      queueSection.querySelector('[data-pending-harvest-card="ubiquitous"]'),
    ).not.toBeNull();

    fireEvent.change(searchInput, { target: { value: '' } });
    expect(screen.getByText('2 / 2')).toBeTruthy();

    // Dismiss sterile via >=44px 取消收錄 button
    const dismissSterileBtn = within(
      queueSection.querySelector('[data-pending-harvest-card="sterile"]') as HTMLElement,
    ).getByRole('button', { name: '取消收錄' });
    expect(dismissSterileBtn.className).toContain('min-h-11');

    const tapBefore = tapSpy.mock.calls.length;
    await act(async () => {
      fireEvent.click(dismissSterileBtn);
      await Promise.resolve();
    });
    expect(tapSpy.mock.calls.length).toBeGreaterThan(tapBefore);
    expect(queueSection.querySelector('[data-pending-harvest-card="sterile"]')).toBeNull();
    expect(within(masteryGroup).getByRole('button', { name: '待生成 1' })).toBeTruthy();
    expect(screen.getByText('1 / 1')).toBeTruthy();
    expect(loadLocalState('default').harvestedWords?.sterile?.status).toBe('dismissed');

    // Dismiss remaining item -> shows calm empty state guidance
    await act(async () => {
      fireEvent.click(within(queueSection).getByRole('button', { name: '取消收錄' }));
      await Promise.resolve();
    });
    expect(within(masteryGroup).getByRole('button', { name: '待生成' })).toBeTruthy();
    expect(screen.getByText('尚無待生成生字')).toBeTruthy();
    expect(screen.getByText(/＋加入溫書/)).toBeTruthy();
  });

  it('filters 自收生詞 with pine badge + harvestedFromSentence and enables InteractiveText lookup inside the detail modal', async () => {
    await preloadClickLexicon();

    const mockHarvestedEntry: HarvestedVocabEntry = {
      id: 'h999',
      word: 'sterile',
      acceptedForms: ['sterile', 'sterility'],
      ipa: '/ˈster.aɪl/',
      pos: 'adj',
      band: '8.0',
      topic: 'health',
      isUniversal: false,
      zhMeaning: '無菌的；貧瘠的；毫無成果的',
      upgradeFrom: 'empty / unproductive → sterile',
      collocations: ['sterile debate', 'sterile environment'],
      paraphrases: ['barren and unproductive', 'completely germ-free'],
      wordFamily: { noun: 'sterility', verb: 'sterilise' },
      exampleSentence:
        'Lengthy committee hearings often produce sterile debates rather than practical reform.',
      clozeSentence:
        'Lengthy committee hearings often produce ______ debates rather than practical reform.',
      clozeAnswer: 'sterile',
      distractors: ['robust', 'viable', 'tangible'],
      ieltsTip: 'Task 2 可用 sterile debate 形容毫無建設性的爭論。',
      source: 'harvested',
      harvestedFromSentence:
        'Critics warned that the sterile rhetoric delayed urgent legislation.',
    };

    VOCAB_LIST.push(mockHarvestedEntry);
    try {
      render(
        <AppStoreProvider>
          <WordLookupProvider>
            <VocabBankView />
          </WordLookupProvider>
        </AppStoreProvider>,
      );

      await act(async () => {
        await Promise.resolve();
      });

      const masteryGroup = screen.getByRole('group', { name: '按掌握程度篩選' });
      fireEvent.click(within(masteryGroup).getByRole('button', { name: '自收生詞' }));

      expect(screen.getByText(`1 / ${VOCAB_LIST.length}`)).toBeTruthy();
      expect(screen.getByText('自收詞')).toBeTruthy();

      // Open detail modal and verify 自收詞 badge, 收錄原句, and InteractiveText tokens
      fireEvent.click(screen.getByText('sterile').closest('button')!);
      const detailDialog = screen.getByRole('dialog');
      expect(within(detailDialog).getByText('自收詞')).toBeTruthy();
      expect(within(detailDialog).getByText('收錄原句')).toBeTruthy();

      // Hero headword h3 remains static (no data-lookup-word inside h3)
      const heroHeading = within(detailDialog).getByRole('heading', {
        level: 3,
        name: 'sterile',
      });
      expect(heroHeading.querySelector('[data-lookup-word]')).toBeNull();

      // All structured English prose fields carry InteractiveText word buttons
      expect(detailDialog.querySelector('[data-lookup-word="unproductive"]')).not.toBeNull();
      expect(detailDialog.querySelector('[data-lookup-word="sterility"]')).not.toBeNull();
      expect(detailDialog.querySelector('[data-lookup-word="environment"]')).not.toBeNull();
      expect(detailDialog.querySelector('[data-lookup-word="barren"]')).not.toBeNull();
      expect(detailDialog.querySelector('[data-lookup-word="hearings"]')).not.toBeNull();
      expect(detailDialog.querySelector('[data-lookup-word="legislation"]')).not.toBeNull();
      expect(detailDialog.querySelector('[data-lookup-word="debate"]')).not.toBeNull();

      // Clicking a word inside the detail example opens WordLookupPopover
      const hearingsBtn = detailDialog.querySelector(
        '[data-lookup-word="hearings"]',
      ) as HTMLButtonElement;
      fireEvent.click(hearingsBtn);

      const dialogs = screen.getAllByRole('dialog');
      expect(dialogs.length).toBeGreaterThanOrEqual(2);
    } finally {
      VOCAB_LIST.pop();
    }
  });
});
