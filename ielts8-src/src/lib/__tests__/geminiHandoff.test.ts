import { afterEach, describe, expect, it, vi } from 'vitest';
import { VOCAB_LIST } from '../../data/vocab';
import type { BoxLevel, VocabEntry, WordProgress } from '../../types/ielts';
import { buildIeltsExaminerPrompt } from '../aiReview';
import {
  DEFAULT_GEMINI_APP_URL,
  DEFAULT_GEMINI_SKILL_NAME,
  buildGeminiLiveSpeakingPrompt,
  buildStudyWrongExplainPrompt,
  buildWeakWordsDialoguePrompt,
  calculateIeltsOverallBand,
  handoffToGemini,
  isOutgoingExaminerPrompt,
  normalizeGeminiSkillName,
  parseGeminiFeedbackScores,
  selectWeakWordsForRadio,
  stripTrailingScoreBlock,
  supportsMobileNativeShare,
} from '../geminiHandoff';

function makeProgress(
  overrides: Partial<WordProgress> & { box: BoxLevel },
): WordProgress {
  return {
    box: overrides.box,
    nextReviewAt: overrides.nextReviewAt ?? '2026-12-06T00:00:00.000Z',
    lastReviewedAt: overrides.lastReviewedAt ?? '2026-12-05T00:00:00.000Z',
    attempts: overrides.attempts ?? 4,
    correctCount: overrides.correctCount ?? 3,
    wrongCount: overrides.wrongCount ?? 1,
    streak: overrides.streak ?? 1,
    learnedDate: overrides.learnedDate ?? '2026-12-01',
    updatedAt: overrides.updatedAt ?? '2026-12-05T00:00:00.000Z',
  };
}

describe('geminiHandoff', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  describe('normalizeGeminiSkillName', () => {
    it('strips leading slashes and whitespace and falls back to DEFAULT_GEMINI_SKILL_NAME', () => {
      expect(DEFAULT_GEMINI_SKILL_NAME).toBe('ielts8-examiner');
      expect(normalizeGeminiSkillName()).toBe('ielts8-examiner');
      expect(normalizeGeminiSkillName('')).toBe('ielts8-examiner');
      expect(normalizeGeminiSkillName('   ')).toBe('ielts8-examiner');
      expect(normalizeGeminiSkillName('/')).toBe('ielts8-examiner');
      expect(normalizeGeminiSkillName('  ///   ')).toBe('ielts8-examiner');
      expect(normalizeGeminiSkillName('/ielts8-examiner')).toBe('ielts8-examiner');
      expect(normalizeGeminiSkillName('  /band8-coach  ')).toBe('band8-coach');
      expect(normalizeGeminiSkillName('custom-skill')).toBe('custom-skill');
    });
  });

  describe('calculateIeltsOverallBand & parseGeminiFeedbackScores', () => {
    it('applies official IELTS 0.5-band rounding (.25 -> .5, .75 -> next whole band)', () => {
      // 26.5 / 4 = 6.625 -> 6.5
      expect(calculateIeltsOverallBand(7.0, 7.0, 6.5, 6.0)).toBe(6.5);
      // 29.0 / 4 = 7.25 -> 7.5
      expect(calculateIeltsOverallBand(7.5, 7.5, 7.0, 7.0)).toBe(7.5);
      // 27.5 / 4 = 6.875 -> 7.0
      expect(calculateIeltsOverallBand(7.0, 7.0, 7.0, 6.5)).toBe(7.0);
      // 27.0 / 4 = 6.75 -> 7.0
      expect(calculateIeltsOverallBand(7.0, 7.0, 6.5, 6.5)).toBe(7.0);
    });

    it('Format 1 (fenced): parses ```ielts8-score and ```json blocks with ta and top_fix aliases', () => {
      const fencedIelts8 = [
        '### 1. 評分與總結',
        '論點推進自然，詞彙搭配準確。',
        '',
        '```ielts8-score',
        '{"tr": 7.5, "cc": 7.0, "lr": 8.0, "gra": 7.0, "overall": 7.5, "topFix": "減少長句逗號拼接（comma splice）。"}',
        '```',
      ].join('\n');

      expect(parseGeminiFeedbackScores(fencedIelts8)).toEqual({
        tr: 7.5,
        cc: 7.0,
        lr: 8.0,
        gra: 7.0,
        overall: 7.5,
        topFix: '減少長句逗號拼接（comma splice）。',
        source: 'fenced',
      });

      const fencedJsonAliases = [
        'Some review text with an earlier code block:',
        '```json',
        '{"notAScore": true}',
        '```',
        '```json',
        '{"ta": "7.5", "cc": 7.5, "lr": 7.0, "gra": 7.0, "top_fix": "Tighten topic sentence."}',
        '```',
      ].join('\n');

      // avg = (7.5 + 7.5 + 7.0 + 7.0) / 4 = 7.25 -> rounds to 7.5
      expect(parseGeminiFeedbackScores(fencedJsonAliases)).toEqual({
        tr: 7.5,
        cc: 7.5,
        lr: 7.0,
        gra: 7.0,
        overall: 7.5,
        topFix: 'Tighten topic sentence.',
        source: 'fenced',
      });
    });

    it('Format 2 (bare-json): parses Gemini copy-stripped single-line JSON standalone, after header, or embedded mid-paragraph', () => {
      const standaloneCopyStripped = [
        '## 考官評語',
        '1. 詞彙運用得宜，mitigate 與 stringent 搭配地道。',
        'ielts8-score',
        '{"tr": 7.0, "cc": 7.0, "lr": 6.5, "gra": 6.0, "overall": 6.5, "topFix": "留意不可數名詞（information / evidence）切勿加 -s。"}',
      ].join('\n');

      expect(parseGeminiFeedbackScores(standaloneCopyStripped)).toEqual({
        tr: 7.0,
        cc: 7.0,
        lr: 6.5,
        gra: 6.0,
        overall: 6.5,
        topFix: '留意不可數名詞（information / evidence）切勿加 -s。',
        source: 'bare-json',
      });

      const embeddedInParagraph =
        '整體表現穩健（注意避免 {中式直譯} 句型）。評分摘要：{"ta": 6.5, "cc": 7.0, "lr": 7.0, "gra": 6.5, "top_fix": "Avoid {informal} connectors like besides."} 祝下週模考順利！';

      expect(parseGeminiFeedbackScores(embeddedInParagraph)).toEqual({
        tr: 6.5,
        cc: 7.0,
        lr: 7.0,
        gra: 6.5,
        overall: 7.0,
        topFix: 'Avoid {informal} connectors like besides.',
        source: 'bare-json',
      });
    });

    it('Format 3 (regex): parses varied English/HK-Chinese prose formats and computes missing overall', () => {
      const markdownProse = [
        '## 1. IELTS 四項指標估算評分',
        '- **Task Response (TR):** 7.5 — 單段論點聚焦，例證貼題。',
        '- **Coherence & Cohesion** (CC): **7.0** — 轉折自然。',
        '- 詞彙資源（Lexical Resource, LR）：Band 8.0 / 9',
        '- **Grammatical Range and Accuracy (GRA)** — 6.5',
        '- **估算總分**：**7.5**',
      ].join('\n');

      expect(parseGeminiFeedbackScores(markdownProse)).toEqual({
        tr: 7.5,
        cc: 7.0,
        lr: 8.0,
        gra: 6.5,
        overall: 7.5,
        source: 'regex',
      });

      const compactTaWithoutOverall = 'TA: 7.0. CC: 7.0. LR: 6.5. GRA: 6.0.';
      expect(parseGeminiFeedbackScores(compactTaWithoutOverall)).toEqual({
        tr: 7.0,
        cc: 7.0,
        lr: 6.5,
        gra: 6.0,
        overall: 6.5,
        source: 'regex',
      });
    });

    it('rejects out-of-range (>9 or <0), non-half-band (e.g. 7.3), or incomplete (<4 criteria) inputs', () => {
      expect(parseGeminiFeedbackScores('')).toBeNull();
      expect(parseGeminiFeedbackScores('   ')).toBeNull();
      expect(
        parseGeminiFeedbackScores(
          '```ielts8-score\n{"tr": 9.5, "cc": 7.0, "lr": 7.0, "gra": 7.0}\n```',
        ),
      ).toBeNull();
      expect(
        parseGeminiFeedbackScores(
          '{"tr": 7.3, "cc": 7.0, "lr": 7.0, "gra": 7.0}',
        ),
      ).toBeNull();
      expect(
        parseGeminiFeedbackScores(
          '{"tr": -0.5, "cc": 7.0, "lr": 7.0, "gra": 7.0}',
        ),
      ).toBeNull();
      expect(
        parseGeminiFeedbackScores(
          'TR: 7.3, CC: 7.0, LR: 7.0, GRA: 7.0',
        ),
      ).toBeNull();
      expect(
        parseGeminiFeedbackScores(
          'Task Response: 7.5\nLexical Resource: 8.0',
        ),
      ).toBeNull();
    });

    it('detects outgoing examiner prompt via isOutgoingExaminerPrompt and returns null from parseGeminiFeedbackScores instead of fake 7.0', () => {
      const outgoingPrompt = buildIeltsExaminerPrompt({
        topicLabel: '萬用論證 (Universal Argument)',
        promptTitle: 'Sample Title',
        targetWords: VOCAB_LIST.slice(0, 5),
        usedWords: ['v001'],
        content: 'Public subsidies mitigate long-term shocks.',
        wordCount: 6,
      });

      expect(isOutgoingExaminerPrompt(outgoingPrompt)).toBe(true);
      expect(parseGeminiFeedbackScores(outgoingPrompt)).toBeNull();

      // Verbatim placeholder topFix alone is also rejected
      const placeholderSnippet =
        '```ielts8-score\n{"tr": 7.0, "cc": 7.0, "lr": 7.0, "gra": 7.0, "overall": 7.0, "topFix": "1 句具體可執行的即時改進重點"}\n```';
      expect(isOutgoingExaminerPrompt(placeholderSnippet)).toBe(true);
      expect(parseGeminiFeedbackScores(placeholderSnippet)).toBeNull();

      // Genuine examiner feedback is NOT flagged
      const realReply =
        '### 1. 評分\n表現穩健。\n```ielts8-score\n{"tr": 7.0, "cc": 7.0, "lr": 7.0, "gra": 7.0, "overall": 7.0, "topFix": "增加具體數據例證支撐論點。"}\n```';
      expect(isOutgoingExaminerPrompt(realReply)).toBe(false);
      expect(parseGeminiFeedbackScores(realReply)?.overall).toBe(7.0);
    });
  });

  describe('stripTrailingScoreBlock', () => {
    it('strips trailing fenced ielts8-score and json score blocks while keeping main feedback clean', () => {
      const withFencedScore = [
        '### 1. 四項評分',
        '論證清晰有力。',
        '',
        '### 5. 下次寫作重點',
        '注意定冠詞 the 的使用。',
        '',
        '```ielts8-score',
        '{"tr": 7.5, "cc": 7.0, "lr": 7.5, "gra": 7.0, "overall": 7.5, "topFix": "注意定冠詞"}',
        '```',
        '  ',
      ].join('\n');

      expect(stripTrailingScoreBlock(withFencedScore)).toBe(
        [
          '### 1. 四項評分',
          '論證清晰有力。',
          '',
          '### 5. 下次寫作重點',
          '注意定冠詞 the 的使用。',
        ].join('\n'),
      );

      const withJsonFence =
        'Model Rewrite complete.\n\n```json\n{"ta":7,"cc":7,"lr":7,"gra":7}\n```';
      expect(stripTrailingScoreBlock(withJsonFence)).toBe('Model Rewrite complete.');
    });

    it('strips trailing bare single-line score JSON (with or without orphaned ielts8-score header)', () => {
      const withCopyStrippedHeader = [
        '5. **即時改進重點**：減少被動語態濫用。',
        '',
        'ielts8-score',
        '{"tr": 7.0, "cc": 7.0, "lr": 7.5, "gra": 6.5, "overall": 7.0, "topFix": "減少被動語態濫用"}',
      ].join('\n');

      expect(stripTrailingScoreBlock(withCopyStrippedHeader)).toBe(
        '5. **即時改進重點**：減少被動語態濫用。',
      );

      const inlineTrailingBareJson =
        '5. **即時改進重點**：減少被動語態濫用。 {"tr": 7.0, "cc": 7.0, "lr": 7.5, "gra": 6.5, "overall": 7.0}';
      expect(stripTrailingScoreBlock(inlineTrailingBareJson)).toBe(
        '5. **即時改進重點**：減少被動語態濫用。',
      );
    });

    it('does NOT strip non-score JSON blocks or normal prose feedback', () => {
      const nonScoreJsonFence = [
        '以下為一般 JSON 範例（並非評分）：',
        '```json',
        '{"word": "mitigate", "band": "8.0"}',
        '```',
      ].join('\n');
      expect(stripTrailingScoreBlock(nonScoreJsonFence)).toBe(nonScoreJsonFence);

      const nonScoreBareJson = '範例結構：{"example": "not a score object"}';
      expect(stripTrailingScoreBlock(nonScoreBareJson)).toBe(nonScoreBareJson);

      const normalProse = '1. TR: 7.5\n2. CC: 7.0\n3. LR: 7.5\n4. GRA: 7.0\n繼續保持高水準！';
      expect(stripTrailingScoreBlock(normalProse)).toBe(normalProse);
    });
  });

  describe('selectWeakWordsForRadio', () => {
    const now = new Date('2026-12-07T12:00:00.000Z');
    const catalogSlice: VocabEntry[] = VOCAB_LIST.slice(0, 25);

    it('selects top 15 weakest words prioritizing box <= 2, highest wrongCount, overdue status, and lowest accuracy', () => {
      const progress: Record<string, WordProgress> = {};

      // Add 6 mature/high-box words (box 4-5)
      for (let i = 0; i < 6; i += 1) {
        progress[catalogSlice[i].id] = makeProgress({
          box: 5,
          wrongCount: 0,
          correctCount: 8,
          attempts: 8,
          nextReviewAt: '2026-12-25T00:00:00.000Z',
        });
      }

      // Add 18 weak words in Box 0-2 with varying wrongCount and due dates
      for (let i = 6; i < 24; i += 1) {
        const idx = i - 6;
        progress[catalogSlice[i].id] = makeProgress({
          box: ((idx % 3) as BoxLevel), // Box 0, 1, 2
          wrongCount: idx === 5 ? 9 : idx % 4,
          correctCount: 2,
          attempts: 5,
          nextReviewAt:
            idx % 2 === 0
              ? '2026-12-05T00:00:00.000Z' // overdue
              : '2026-12-10T00:00:00.000Z', // not due
        });
      }

      const selection = selectWeakWordsForRadio(progress, catalogSlice, { now });

      expect(selection.words.length).toBe(15);
      expect(selection.weakLearnedCount).toBe(18);
      expect(selection.totalLearnedCount).toBe(24);
      expect(selection.usedStarterFallback).toBe(false);

      // Every selected word must come from Box <= 2 (none of the Box 5 mature words)
      for (const item of selection.items) {
        expect(item.progress?.box).toBeLessThanOrEqual(2);
      }
      // Highest wrongCount (idx === 5 -> catalogSlice[11], wrongCount = 9) must be ranked #1
      expect(selection.words[0].id).toBe(catalogSlice[11].id);
    });

    it('falls back cleanly to starter words when learner has 0 or very few learned words', () => {
      const emptySelection = selectWeakWordsForRadio({}, VOCAB_LIST, { now });
      expect(emptySelection.words.length).toBe(10);
      expect(emptySelection.weakLearnedCount).toBe(0);
      expect(emptySelection.totalLearnedCount).toBe(0);
      expect(emptySelection.usedStarterFallback).toBe(true);

      const partialProgress: Record<string, WordProgress> = {
        [VOCAB_LIST[0].id]: makeProgress({ box: 1, wrongCount: 3 }),
        [VOCAB_LIST[1].id]: makeProgress({ box: 4, wrongCount: 0 }),
      };
      const partialSelection = selectWeakWordsForRadio(partialProgress, VOCAB_LIST, { now });
      expect(partialSelection.words.length).toBe(10);
      expect(partialSelection.weakLearnedCount).toBe(1);
      expect(partialSelection.totalLearnedCount).toBe(2);
      expect(partialSelection.usedStarterFallback).toBe(true);
      // Weakest learned word comes first, followed by other learned word, then 8 starter fillers
      expect(partialSelection.words[0].id).toBe(VOCAB_LIST[0].id);
      expect(partialSelection.words[1].id).toBe(VOCAB_LIST[1].id);
    });
  });

  describe('Prompt Builders', () => {
    it('buildGeminiLiveSpeakingPrompt formats /<skillName>, topic, promptTitle, targetWords, and optional userNotes', () => {
      const sampleWords = VOCAB_LIST.slice(0, 3);
      const prompt = buildGeminiLiveSpeakingPrompt({
        skillName: '/british-live-coach',
        topic: 'environment',
        promptTitle: '經濟增長 vs 生態保育',
        promptQuestion: 'Should protecting ecosystems take priority over industrial growth?',
        targetWords: sampleWords,
        userNotes: '想提及香港郊野公園保育與綠色基建轉型。',
      });

      const lines = prompt.split('\n');
      expect(lines[0]).toBe('/british-live-coach');
      expect(prompt).toContain('British English');
      expect(prompt).toContain('環境生態 (Environment)');
      expect(prompt).toContain('經濟增長 vs 生態保育');
      expect(prompt).toContain('Should protecting ecosystems take priority over industrial growth?');
      expect(prompt).toContain('想提及香港郊野公園保育與綠色基建轉型。');
      for (const word of sampleWords) {
        expect(prompt).toContain(`**${word.word}**`);
        expect(prompt).toContain(word.zhMeaning);
        expect(prompt).toContain(word.collocations[0]);
      }
    });

    it('buildWeakWordsDialoguePrompt requests a 3-minute BBC solo British presenter monologue with NO Host A / Host B labels', () => {
      const progress: Record<string, WordProgress> = {};
      for (let i = 0; i < 12; i += 1) {
        progress[VOCAB_LIST[i].id] = makeProgress({
          box: (i % 2 === 0 ? 1 : 2) as BoxLevel,
          wrongCount: 12 - i,
        });
      }

      const prompt = buildWeakWordsDialoguePrompt({
        progress,
        vocabCatalog: VOCAB_LIST,
      });

      expect(prompt.split('\n')[0]).toBe('/ielts8-examiner');
      expect(prompt).toContain('3 分鐘');
      expect(prompt).toContain('BBC');
      expect(prompt).toContain('Solo British Radio Presenter Monologue');
      expect(prompt).toContain('NO multi-speaker dialogue tags');
      expect(prompt).not.toContain('Host A');
      expect(prompt).not.toContain('Host B');
      expect(prompt).toContain('共 12 詞');

      for (let i = 0; i < 12; i += 1) {
        const entry = VOCAB_LIST[i];
        expect(prompt).toContain(`**${entry.word}**`);
        expect(prompt).toContain(entry.zhMeaning);
        expect(prompt).toContain(entry.upgradeFrom);
        expect(prompt).toContain(entry.collocations[0]);
      }
    });

    it('buildStudyWrongExplainPrompt includes missed word metadata, upgradeFrom, userAnswer, questionMode, and 3-step structure', () => {
      const entry = VOCAB_LIST[0];
      const prompt = buildStudyWrongExplainPrompt({
        skillName: '  /study-tutor ',
        word: entry.word,
        pos: entry.pos,
        band: entry.band,
        zhMeaning: entry.zhMeaning,
        upgradeFrom: entry.upgradeFrom,
        collocations: entry.collocations,
        exampleSentence: entry.exampleSentence,
        userAnswer: 'mitagate',
        questionMode: 'cloze_audio_type',
      });

      expect(prompt.split('\n')[0]).toBe('/study-tutor');
      expect(prompt).toContain(`**${entry.word}**`);
      expect(prompt).toContain(`Band ${entry.band}`);
      expect(prompt).toContain(entry.zhMeaning);
      expect(prompt).toContain(entry.upgradeFrom);
      expect(prompt).toContain(entry.collocations[0]);
      expect(prompt).toContain(entry.exampleSentence);
      expect(prompt).toContain('`mitagate`');
      expect(prompt).toContain('Audio Dictation');
      expect(prompt).toContain('語感與升級差異');
      expect(prompt).toContain('記憶掛鈎');
      expect(prompt).toContain('Quick Check');
    });
  });

  describe('handoffToGemini', () => {
    it('uses navigator.share when preferShare is true and skips window.open', async () => {
      const shareMock = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: shareMock,
      });
      const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

      const res = await handoffToGemini('/ielts8-examiner Test prompt', {
        title: 'IELTS 8.0 批改',
        preferShare: true,
      });

      expect(shareMock).toHaveBeenCalledWith({
        title: 'IELTS 8.0 批改',
        text: '/ielts8-examiner Test prompt',
      });
      expect(openSpy).not.toHaveBeenCalled();
      expect(res).toEqual({
        copied: false,
        shared: true,
        opened: false,
        method: 'share',
      });
    });

    it('gracefully catches AbortError from navigator.share without throwing or opening popup', async () => {
      const abortErr = new Error('User cancelled share sheet');
      abortErr.name = 'AbortError';
      const shareMock = vi.fn().mockRejectedValue(abortErr);
      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: shareMock,
      });
      const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

      const res = await handoffToGemini('/ielts8-examiner Test prompt', {
        preferShare: true,
      });

      expect(openSpy).not.toHaveBeenCalled();
      expect(res).toEqual({
        copied: false,
        shared: false,
        opened: false,
        method: 'none',
      });
    });

    it('copies via navigator.clipboard.writeText and opens https://gemini.google.com/app', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: writeTextMock },
      });
      const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

      const res = await handoffToGemini('/ielts8-examiner Grade essay');

      expect(writeTextMock).toHaveBeenCalledWith('/ielts8-examiner Grade essay');
      expect(openSpy).toHaveBeenCalledWith(
        DEFAULT_GEMINI_APP_URL,
        '_blank',
        'noopener,noreferrer',
      );
      expect(res).toEqual({
        copied: true,
        shared: false,
        opened: true,
        method: 'clipboard',
      });
    });

    it('falls back to iOS-safe hidden textarea + document.execCommand("copy") and cleans up DOM', async () => {
      const writeTextMock = vi.fn().mockRejectedValue(new Error('Clipboard blocked'));
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: writeTextMock },
      });
      const execCommandMock = vi.fn(() => true);
      Object.defineProperty(document, 'execCommand', {
        configurable: true,
        value: execCommandMock,
      });
      const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

      const beforeTextareaCount = document.querySelectorAll('textarea').length;
      const res = await handoffToGemini('/ielts8-examiner Fallback prompt', {
        openUrl: 'https://gemini.google.com/app?hl=zh-HK',
      });
      const afterTextareaCount = document.querySelectorAll('textarea').length;

      expect(execCommandMock).toHaveBeenCalledWith('copy');
      expect(afterTextareaCount).toBe(beforeTextareaCount);
      expect(openSpy).toHaveBeenCalledWith(
        'https://gemini.google.com/app?hl=zh-HK',
        '_blank',
        'noopener,noreferrer',
      );
      expect(res).toEqual({
        copied: true,
        shared: false,
        opened: true,
        method: 'fallback',
      });
    });

    it('supports skipping window.open when openUrl is empty string and returns none when copy fails completely', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: writeTextMock },
      });
      const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

      const copyOnlyRes = await handoffToGemini('/ielts8-examiner Copy only', {
        openUrl: '',
      });
      expect(openSpy).not.toHaveBeenCalled();
      expect(copyOnlyRes).toEqual({
        copied: true,
        shared: false,
        opened: false,
        method: 'clipboard',
      });

      // Both clipboard and execCommand fail
      writeTextMock.mockRejectedValueOnce(new Error('Denied'));
      Object.defineProperty(document, 'execCommand', {
        configurable: true,
        value: vi.fn(() => false),
      });

      const failedRes = await handoffToGemini('/ielts8-examiner Fail copy');
      expect(openSpy).not.toHaveBeenCalled();
      expect(failedRes).toEqual({
        copied: false,
        shared: false,
        opened: false,
        method: 'none',
      });
    });

    it('times out cleanly without hanging when navigator.share never settles and detects touch-only native share', async () => {
      vi.useFakeTimers();
      try {
        const neverSettlingShare = vi.fn(() => new Promise<void>(() => {}));
        Object.defineProperty(navigator, 'share', {
          configurable: true,
          value: neverSettlingShare,
        });
        Object.defineProperty(navigator, 'canShare', {
          configurable: true,
          value: vi.fn().mockReturnValue(true),
        });
        Object.defineProperty(navigator, 'maxTouchPoints', {
          configurable: true,
          value: 0,
        });
        expect(supportsMobileNativeShare()).toBe(false);

        Object.defineProperty(navigator, 'maxTouchPoints', {
          configurable: true,
          value: 5,
        });
        expect(supportsMobileNativeShare()).toBe(true);

        const pending = handoffToGemini('/ielts8-examiner Radio prompt', {
          preferShare: true,
          shareTimeoutMs: 1000,
        });
        await vi.advanceTimersByTimeAsync(1000);
        const res = await pending;
        expect(res).toEqual({
          copied: false,
          shared: false,
          opened: false,
          method: 'none',
          timedOut: true,
        });
      } finally {
        vi.useRealTimers();
      }
    });
  });
});
