import { describe, expect, it, vi } from 'vitest';
import { VOCAB_LIST } from '../../data/vocab';
import {
  buildContextualWordExplainPrompt,
  getLoadedClickLexicon,
  isClickLexiconLoaded,
  isCommonStopword,
  lookupWordAsync,
  normalizeLookupToken,
  preloadClickLexicon,
  requestContextualWordExplain,
  resolveWordLookup,
  type ClickLexiconData,
} from '../wordLookup';

const MINI_LEXICON: ClickLexiconData = {
  v: 1,
  e: {
    wetland: ['n', '/ˈwet.lənd/', '濕地；沼澤地'],
    convert: ['v', '/kənˈvɜːt/', '轉化；改建；改變'],
    surge: ['n', '/sɜːdʒ/', '急劇上升；湧現'],
    sterile: ['adj', '/ˈster.aɪl/', '無菌嘅；貧瘠／乏味嘅'],
    government: ['n', '/ˈɡʌv.ən.mənt/', '政府；管治當局'],
    'short-term': ['adj', '/ˌʃɔːtˈtɜːm/', '短期嘅'],
    drought: ['n', '/draʊt/', '乾旱'],
    resistant: ['adj', '/rɪˈzɪs.tənt/', '有抵抗力嘅；耐受嘅'],
    the: ['det', '/ðə/', '呢個／嗰個（定冠詞）'],
    of: ['prep', '/ɒv/', '…嘅；屬於'],
    mitigate: ['v', '/ˈmɪt.ɪ.ɡeɪt/', '減輕、緩和（負面影響、風險或嚴重程度）'],
    mitigation: ['n', '/ˌmɪt.ɪˈɡeɪ.ʃən/', '減輕；緩和措施'],
    cafe: ['n', '/ˈkæf.eɪ/', '咖啡店；茶座'],
  },
  f: {
    wetlands: 'wetland',
    surges: 'surge',
    governments: 'government',
    mitigated: 'mitigate',
    cafes: 'cafe',
  },
};

describe('wordLookup', () => {
  describe('normalizeLookupToken', () => {
    it('strips punctuation, whitespace, smart possessives, and folds Latin diacritics', () => {
      expect(normalizeLookupToken('  Wetlands, ')).toBe('wetlands');
      expect(normalizeLookupToken("government's")).toBe('government');
      expect(normalizeLookupToken('government’s')).toBe('government');
      expect(normalizeLookupToken('teachers’')).toBe('teachers');
      expect(normalizeLookupToken('(short-term).')).toBe('short-term');
      expect(normalizeLookupToken('Cafés!')).toBe('cafes');
      expect(normalizeLookupToken('a')).toBe('a');
      expect(normalizeLookupToken('I')).toBe('i');
    });

    it('rejects pure numbers, blanks, and single-letter non-words', () => {
      expect(normalizeLookupToken('2026')).toBe('');
      expect(normalizeLookupToken('______')).toBe('');
      expect(normalizeLookupToken('...')).toBe('');
      expect(normalizeLookupToken('b')).toBe('');
      expect(normalizeLookupToken('x')).toBe('');
    });
  });

  describe('resolveWordLookup with offline lexicon', () => {
    it('resolves inflected forms and exact lemmas cleanly (wetlands, converted, surges, sterile)', () => {
      const wetlands = resolveWordLookup('wetlands', VOCAB_LIST, MINI_LEXICON);
      expect(wetlands.foundInLexicon).toBe(true);
      expect(wetlands.lemma).toBe('wetland');
      expect(wetlands.pos).toBe('n');
      expect(wetlands.ipa).toBe('/ˈwet.lənd/');
      expect(wetlands.zhMeaning).toContain('濕地');
      expect(wetlands.isCommonStopword).toBe(false);
      expect(wetlands.inVocabEntry).toBeNull();

      // Algorithmic -ed fallback even when 'converted' is not explicitly in MINI_LEXICON.f
      const converted = resolveWordLookup('converted', VOCAB_LIST, MINI_LEXICON);
      expect(converted.foundInLexicon).toBe(true);
      expect(converted.lemma).toBe('convert');
      expect(converted.pos).toBe('v');
      expect(converted.zhMeaning).toContain('轉化');

      const surges = resolveWordLookup('Surges.', VOCAB_LIST, MINI_LEXICON);
      expect(surges.foundInLexicon).toBe(true);
      expect(surges.lemma).toBe('surge');
      expect(surges.ipa).toBe('/sɜːdʒ/');

      const sterile = resolveWordLookup('sterile', VOCAB_LIST, MINI_LEXICON);
      expect(sterile.foundInLexicon).toBe(true);
      expect(sterile.lemma).toBe('sterile');
      expect(sterile.pos).toBe('adj');
      expect(sterile.zhMeaning).toContain('無菌');
    });

    it('handles possessives (government\'s and government’s) and accented loanwords (cafés)', () => {
      const straight = resolveWordLookup("government's", VOCAB_LIST, MINI_LEXICON);
      expect(straight.foundInLexicon).toBe(true);
      expect(straight.normalized).toBe('government');
      expect(straight.lemma).toBe('government');
      expect(straight.zhMeaning).toContain('政府');

      const curly = resolveWordLookup('government’s', VOCAB_LIST, MINI_LEXICON);
      expect(curly.foundInLexicon).toBe(true);
      expect(curly.lemma).toBe('government');

      const cafe = resolveWordLookup('cafés', VOCAB_LIST, MINI_LEXICON);
      expect(cafe.foundInLexicon).toBe(true);
      expect(cafe.lemma).toBe('cafe');
    });

    it('supports both direct hyphenated compounds and segment-decomposed hyphenated compounds', () => {
      const direct = resolveWordLookup('short-term', VOCAB_LIST, MINI_LEXICON);
      expect(direct.foundInLexicon).toBe(true);
      expect(direct.lemma).toBe('short-term');
      expect(direct.zhMeaning).toBe('短期嘅');

      const composed = resolveWordLookup('drought-resistant', VOCAB_LIST, MINI_LEXICON);
      expect(composed.foundInLexicon).toBe(true);
      expect(composed.lemma).toBe('drought-resistant');
      expect(composed.zhMeaning).toContain('乾旱');
      expect(composed.zhMeaning).toContain('有抵抗力');
    });

    it('links directly to core VOCAB_LIST entries via word, acceptedForms, and wordFamily without duplicating', () => {
      const head = resolveWordLookup('mitigate', VOCAB_LIST, MINI_LEXICON);
      expect(head.inVocabEntry).not.toBeNull();
      expect(head.inVocabEntry?.word).toBe('mitigate');

      const inflected = resolveWordLookup('mitigated', VOCAB_LIST, MINI_LEXICON);
      expect(inflected.foundInLexicon).toBe(true);
      expect(inflected.lemma).toBe('mitigate');
      expect(inflected.inVocabEntry?.word).toBe('mitigate');

      const familyNoun = resolveWordLookup('mitigation', VOCAB_LIST, MINI_LEXICON);
      expect(familyNoun.foundInLexicon).toBe(true);
      expect(familyNoun.lemma).toBe('mitigation');
      expect(familyNoun.pos).toBe('n');
      expect(familyNoun.inVocabEntry?.word).toBe('mitigate');

      // Synchronous fallback using VOCAB_LIST even before lazy clickLexicon.json loads
      const beforeLoad = resolveWordLookup('exacerbating', VOCAB_LIST, null);
      expect(beforeLoad.foundInLexicon).toBe(false);
      expect(beforeLoad.inVocabEntry?.word).toBe('exacerbate');
      expect(beforeLoad.lemma).toBe('exacerbate');
      expect(beforeLoad.zhMeaning).toContain('加劇');

      // Multi-word phrase headwords (e.g. "give rise to") must not falsely capture standalone "give"
      const standalone = resolveWordLookup('give', VOCAB_LIST, null);
      expect(standalone.inVocabEntry).toBeNull();
    });

    it('flags common stopwords while still returning offline definitions', () => {
      expect(isCommonStopword('the')).toBe(true);
      expect(isCommonStopword('of')).toBe(true);
      expect(isCommonStopword('wetland')).toBe(false);

      const theResult = resolveWordLookup('the', VOCAB_LIST, MINI_LEXICON);
      expect(theResult.foundInLexicon).toBe(true);
      expect(theResult.isCommonStopword).toBe(true);
      expect(theResult.zhMeaning).toBeTruthy();
    });
  });

  describe('lazy preload & real clickLexicon.json integration', () => {
    it('loads clickLexicon.json lazily with singleton caching and resolves real corpus words', async () => {
      const [first, second] = await Promise.all([
        preloadClickLexicon(),
        preloadClickLexicon(),
      ]);
      expect(first).toBe(second);
      expect(isClickLexiconLoaded()).toBe(true);
      expect(getLoadedClickLexicon()).toBe(first);
      expect(first.v).toBe(1);
      expect(Object.keys(first.e).length).toBeGreaterThan(3000);

      const wetlands = await lookupWordAsync('wetlands', VOCAB_LIST);
      expect(wetlands.foundInLexicon).toBe(true);
      expect(wetlands.lemma).toBe('wetland');
      expect(wetlands.zhMeaning).toMatch(/[\u4e00-\u9fff]/);

      const converted = await lookupWordAsync('converted', VOCAB_LIST);
      expect(converted.foundInLexicon).toBe(true);
      expect(converted.lemma).toBe('convert');

      const surges = await lookupWordAsync('surges', VOCAB_LIST);
      expect(surges.foundInLexicon).toBe(true);
      expect(surges.lemma).toBe('surge');

      const sterile = await lookupWordAsync('sterile', VOCAB_LIST);
      expect(sterile.foundInLexicon).toBe(true);
      expect(sterile.lemma).toBe('sterile');

      const gov = await lookupWordAsync("government's", VOCAB_LIST);
      expect(gov.foundInLexicon).toBe(true);
      expect(gov.lemma).toBe('government');
    });
  });

  describe('BYOK contextual word explanation', () => {
    it('builds a focused HK Traditional Chinese IELTS Band 8.0 prompt with context sentence and optional base meaning', () => {
      const prompt = buildContextualWordExplainPrompt({
        word: 'wetlands',
        lemma: 'wetland',
        sentence:
          'Expanding coastal wetlands can significantly mitigate the destructive force of seasonal storm surges.',
        baseMeaning: '濕地；沼澤地',
      });

      expect(prompt).toContain('**wetlands**');
      expect(prompt).toContain('**wetland**');
      expect(prompt).toContain('濕地；沼澤地');
      expect(prompt).toContain('Expanding coastal wetlands');
      expect(prompt).toContain('香港繁體中文');
    });

    it('delegates to BYOK request pipeline and parses mock Gemini/OpenAI responses cleanly', async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: '1. **本句語境精解**：coastal wetlands 指沿海濕地，具有天然防洪緩衝功能。',
                  },
                ],
              },
            },
          ],
        }),
      });

      const res = await requestContextualWordExplain({
        provider: 'gemini',
        apiKey: 'AIzaTestKey123',
        word: 'wetlands',
        lemma: 'wetland',
        sentence:
          'Expanding coastal wetlands can significantly mitigate the destructive force of seasonal storm surges.',
        baseMeaning: '濕地；沼澤地',
        fetchImpl: fetchMock as unknown as typeof fetch,
      });

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.provider).toBe('gemini');
        expect(res.feedback).toContain('coastal wetlands');
      }
      expect(fetchMock).toHaveBeenCalledTimes(1);

      const missingKeyRes = await requestContextualWordExplain({
        provider: 'openai',
        apiKey: '  ',
        word: 'sterile',
        lemma: 'sterile',
        sentence: 'Sterile clinical rooms reduce infection risks.',
        fetchImpl: fetchMock as unknown as typeof fetch,
      });
      expect(missingKeyRes.ok).toBe(false);
      if (!missingKeyRes.ok) {
        expect(missingKeyRes.code).toBe('missing_key');
      }
    });
  });
});
