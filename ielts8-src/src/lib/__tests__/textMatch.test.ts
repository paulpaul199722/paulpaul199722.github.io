import { describe, expect, it } from 'vitest';
import type { VocabEntry } from '../../types/ielts';
import {
  buildGuidedMask,
  buildSpellingDiff,
  countEnglishWords,
  detectUsedTargetWords,
  evaluateClozeAnswer,
  levenshteinDistance,
} from '../textMatch';

function makeEntry(overrides: Partial<VocabEntry>): VocabEntry {
  return {
    id: 'v001',
    word: 'mitigate',
    acceptedForms: ['mitigate', 'mitigates', 'mitigated', 'mitigating', 'mitigation'],
    ipa: '/ˈmɪt.ɪ.ɡeɪt/',
    pos: 'verb',
    band: '7.0',
    topic: 'argument',
    isUniversal: true,
    zhMeaning: '減輕、緩和',
    upgradeFrom: 'reduce → mitigate',
    collocations: ['mitigate risks', 'mitigate the impact'],
    paraphrases: ['lessen the harm', 'reduce the severity'],
    wordFamily: { verb: 'mitigate', noun: 'mitigation' },
    exampleSentence: 'Wetlands help mitigate storm damage.',
    clozeSentence: 'Targeted subsidies can ______ economic hardship.',
    clozeAnswer: 'mitigate',
    distractors: ['aggravate', 'prolong', 'trigger'],
    ieltsTip: '賓語須為負面事物。',
    ...overrides,
  };
}

describe('evaluateClozeAnswer', () => {
  const mitigateEntry = makeEntry({});
  const curbEntry = makeEntry({
    id: 'v010',
    word: 'curb',
    acceptedForms: ['curb', 'curbs', 'curbed', 'curbing'],
    clozeAnswer: 'curb',
  });

  it('recognizes exact match regardless of case, whitespace, and trailing punctuation', () => {
    const res = evaluateClozeAnswer('  Mitigate. ', mitigateEntry);
    expect(res.status).toBe('exact');
    expect(res.isExact).toBe(true);
    expect(res.isUnderstood).toBe(true);
  });

  it('recognizes inflected or family acceptedForms as accepted_form', () => {
    const res = evaluateClozeAnswer('mitigating', mitigateEntry);
    expect(res.status).toBe('accepted_form');
    expect(res.isExact).toBe(false);
    expect(res.isUnderstood).toBe(true);
    expect(res.matchedForm).toBe('mitigating');
  });

  it('flags Levenshtein distance <= 1 as close_typo for words >= 5 chars only', () => {
    const typo = evaluateClozeAnswer('mitgate', mitigateEntry);
    expect(typo.status).toBe('close_typo');
    expect(typo.isUnderstood).toBe(false);
    expect(typo.distance).toBe(1);

    // 4-char word should NOT trigger close_typo
    const shortTypo = evaluateClozeAnswer('curd', curbEntry);
    expect(shortTypo.status).toBe('wrong');
  });

  it('returns wrong for blank or unrelated input and preserves learner input in feedback', () => {
    expect(evaluateClozeAnswer('   ', mitigateEntry).status).toBe('wrong');
    const wrongRes = evaluateClozeAnswer('aggravate', mitigateEntry);
    expect(wrongRes.status).toBe('wrong');
    expect(wrongRes.feedbackZh).toContain('aggravate');
  });

  it('rejects opposite-polarity negative-prefix antonyms instead of awarding accepted_form', () => {
    const sustainableEntry = makeEntry({
      id: 'v109',
      word: 'sustainable',
      acceptedForms: ['sustainable', 'sustainably', 'sustainability', 'unsustainable'],
      clozeAnswer: 'unsustainable',
    });
    const antonymRes = evaluateClozeAnswer('sustainable', sustainableEntry);
    expect(antonymRes.status).toBe('wrong');
    expect(antonymRes.isUnderstood).toBe(false);

    const tangibleEntry = makeEntry({
      id: 'v065',
      word: 'tangible',
      acceptedForms: ['tangible', 'tangibly', 'intangible'],
      clozeAnswer: 'tangible',
    });
    expect(evaluateClozeAnswer('intangible', tangibleEntry).status).toBe('wrong');

    const renewableEntry = makeEntry({
      id: 'v113',
      word: 'renewable',
      acceptedForms: ['renewable', 'renewables', 'non-renewable'],
      clozeAnswer: 'renewable',
    });
    expect(evaluateClozeAnswer('non-renewable', renewableEntry).status).toBe('wrong');

    // Same-polarity words starting with dis-/un- still match accepted_form
    const undermineEntry = makeEntry({
      id: 'v003',
      word: 'undermine',
      acceptedForms: ['undermine', 'undermines', 'undermined', 'undermining'],
      clozeAnswer: 'undermining',
    });
    expect(evaluateClozeAnswer('undermine', undermineEntry).status).toBe('accepted_form');
  });

  it('treats UK<->US spelling equivalents and hyphen/space variants as exact', () => {
    const prioritiseEntry = makeEntry({
      id: 'v029',
      word: 'prioritise',
      acceptedForms: ['prioritise', 'prioritises', 'prioritised', 'prioritising'],
      clozeAnswer: 'prioritised',
    });
    expect(evaluateClozeAnswer('prioritized', prioritiseEntry).status).toBe('exact');
    expect(evaluateClozeAnswer('prioritize', prioritiseEntry).status).toBe('accepted_form');

    const urbanisationEntry = makeEntry({
      id: 'v267',
      word: 'urbanisation',
      acceptedForms: ['urbanisation'],
      clozeAnswer: 'urbanisation',
    });
    expect(evaluateClozeAnswer('urbanization', urbanisationEntry).status).toBe('exact');

    const rigourEntry = makeEntry({
      id: 'v098',
      word: 'rigorously',
      acceptedForms: ['rigorously', 'rigorous', 'rigour'],
      clozeAnswer: 'rigour',
    });
    expect(evaluateClozeAnswer('rigor', rigourEntry).status).toBe('exact');

    const costEffectiveEntry = makeEntry({
      id: 'v074',
      word: 'cost-effective',
      acceptedForms: ['cost-effective'],
      clozeAnswer: 'cost-effective',
    });
    expect(evaluateClozeAnswer('cost effective', costEffectiveEntry).status).toBe('exact');

    const wellRoundedEntry = makeEntry({
      id: 'v130',
      word: 'well-rounded',
      acceptedForms: ['well-rounded'],
      clozeAnswer: 'well-rounded',
    });
    expect(evaluateClozeAnswer('well rounded', wellRoundedEntry).status).toBe('exact');

    const counterEntry = makeEntry({
      id: 'v050',
      word: 'counterproductive',
      acceptedForms: ['counterproductive'],
      clozeAnswer: 'counterproductive',
    });
    expect(evaluateClozeAnswer('counter-productive', counterEntry).status).toBe('exact');

    const overEntry = makeEntry({
      id: 'v246',
      word: 'overburdened',
      acceptedForms: ['overburdened'],
      clozeAnswer: 'overburdened',
    });
    expect(evaluateClozeAnswer('over-burdened', overEntry).status).toBe('exact');

    // Missing space in a non-hyphenated phrase remains close_typo, not exact
    const stemEntry = makeEntry({
      id: 'v043',
      word: 'stem from',
      acceptedForms: ['stem from', 'stems from'],
      clozeAnswer: 'stems from',
    });
    expect(evaluateClozeAnswer('stemsfrom', stemEntry).status).toBe('close_typo');
  });

  it('uses Optimal String Alignment so adjacent transpositions score close_typo and produces clear spelling diffs', () => {
    const undermineEntry = makeEntry({
      id: 'v003',
      word: 'undermine',
      acceptedForms: ['undermine', 'undermining'],
      clozeAnswer: 'undermining',
    });
    expect(levenshteinDistance('underminnig', 'undermining')).toBe(1);
    const swapRes = evaluateClozeAnswer('underminnig', undermineEntry);
    expect(swapRes.status).toBe('close_typo');
    expect(swapRes.distance).toBe(1);

    const diffSwap = buildSpellingDiff('underminnig', 'undermining');
    expect(diffSwap.typedSegments).toEqual([
      { text: 'undermin', kind: 'same' },
      { text: 'ni', kind: 'wrong' },
      { text: 'g', kind: 'same' },
    ]);
    expect(diffSwap.expectedSegments).toEqual([
      { text: 'undermin', kind: 'same' },
      { text: 'in', kind: 'missing' },
      { text: 'g', kind: 'same' },
    ]);

    const diffMissing = buildSpellingDiff('corroboratd', 'corroborated');
    expect(diffMissing.expectedSegments).toEqual([
      { text: 'corroborat', kind: 'same' },
      { text: 'e', kind: 'missing' },
      { text: 'd', kind: 'same' },
    ]);
  });
});

describe('detectUsedTargetWords', () => {
  const targets: VocabEntry[] = [
    makeEntry({
      id: 'v001',
      word: 'mitigate',
      acceptedForms: ['mitigate', 'mitigates', 'mitigated', 'mitigating'],
      clozeAnswer: 'mitigate',
    }),
    makeEntry({
      id: 'v020',
      word: 'short-sighted',
      acceptedForms: ['short-sighted', 'short-sightedly'],
      clozeAnswer: 'short-sighted',
    }),
    makeEntry({
      id: 'v030',
      word: 'viable',
      acceptedForms: ['viable', 'viably', 'viability'],
      clozeAnswer: 'viable',
    }),
    makeEntry({
      id: 'v040',
      word: 'stem from',
      acceptedForms: ['stem from', 'stems from', 'stemmed from', 'stemming from'],
      clozeAnswer: 'stem from',
    }),
    makeEntry({
      id: 'v050',
      word: 'catalyst',
      acceptedForms: ['catalyst', 'catalysts'],
      clozeAnswer: 'catalyst',
    }),
  ];

  it('detects inflections, hyphenated terms, multi-word phrases across whitespace, em-dashes, and possessives without partial false positives', () => {
    const essay = `
      Urban congestion often stems
      from short-sighted transport planning. Rather than relying on non-viable fixes,
      authorities should invest in public rail—catalysts' role in clean mobility—and
      mitigate—not ignore—emissions over time.
    `;

    const used = detectUsedTargetWords(essay, targets);
    // v030 ('viable') must NOT match 'non-viable'
    expect(used).toEqual(['v001', 'v020', 'v040', 'v050']);
  });

  it('matches UK/US spellings, hyphen variants, single-quoted words, and idioms with 1-2 inserted modifiers', () => {
    const extendedTargets: VocabEntry[] = [
      makeEntry({
        id: 'v001',
        word: 'mitigate',
        acceptedForms: ['mitigate', 'mitigated'],
        clozeAnswer: 'mitigate',
      }),
      makeEntry({
        id: 'v029',
        word: 'prioritise',
        acceptedForms: ['prioritise', 'prioritised'],
        clozeAnswer: 'prioritise',
      }),
      makeEntry({
        id: 'v050',
        word: 'counterproductive',
        acceptedForms: ['counterproductive'],
        clozeAnswer: 'counterproductive',
      }),
      makeEntry({
        id: 'v074',
        word: 'cost-effective',
        acceptedForms: ['cost-effective'],
        clozeAnswer: 'cost-effective',
      }),
      makeEntry({
        id: 'v211',
        word: 'pose a threat',
        acceptedForms: ['pose a threat', 'poses a threat'],
        clozeAnswer: 'pose a threat',
      }),
      makeEntry({
        id: 'v212',
        word: 'strike a balance',
        acceptedForms: ['strike a balance'],
        clozeAnswer: 'strike a balance',
      }),
      makeEntry({
        id: 'v216',
        word: 'bridge the gap',
        acceptedForms: ['bridge the gap'],
        clozeAnswer: 'bridge the gap',
      }),
    ];

    const essay = `
      Officials 'mitigated' short-term fallout and prioritized cost effective transit,
      warning that counter-productive subsidies pose a growing threat to budgets.
      Cities must strike a delicate balance and bridge the widening gap in housing.
    `;

    expect(detectUsedTargetWords(essay, extendedTargets)).toEqual([
      'v001',
      'v029',
      'v050',
      'v074',
      'v211',
      'v212',
      'v216',
    ]);
  });
});

describe('countEnglishWords & buildGuidedMask', () => {
  it('counts English words accurately including hyphenated compounds and contractions', () => {
    expect(countEnglishWords('')).toBe(0);
    expect(countEnglishWords('  ... —  ')).toBe(0);
    expect(
      countEnglishWords("A short-sighted policy isn't viable in 2027."),
    ).toBe(7);
  });

  it('builds step-by-step guided masks preserving hyphens and spaces', () => {
    expect(buildGuidedMask('mitigate', 1)).toBe('m _ _ _ _ _ _ _');
    expect(buildGuidedMask('mitigate', 2)).toBe('m i _ _ _ _ _ _');
    expect(buildGuidedMask('mitigate', 3)).toBe('m i t _ _ _ _ _');
    expect(buildGuidedMask('short-sighted', 2)).toBe(
      's h _ _ _ - _ _ _ _ _ _ _',
    );
    expect(buildGuidedMask('stem from', 5)).toBe('s t e m   f _ _ _');
  });
});
