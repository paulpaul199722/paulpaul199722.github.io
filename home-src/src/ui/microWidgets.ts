/**
 * Lazy-loaded embedded micro-widgets for all 6 ChillPark Island landmarks.
 * Designed for 100% dynamic `import()` (`0 B` cold payload until first open).
 */
import {
  HYDRATION_TIPS,
  IELTS_BAND8_WORDS,
  OMIKUJI_FORTUNES,
  OTP_FLASH_QUIZ,
  PILLS_BREATH_PHASES,
  VINYL_MOODS,
  WORKOUT_STRETCH_STEPS,
} from '../data/microAppData';
import type { LandmarkId, LangCode, VinylMood } from '../types/world';

export type Lang = LangCode;
export type MicroSfx = 'tap' | 'omikuji' | 'correct' | 'wrong' | 'glass_chime' | 'chime';
export type BreathPhaseState = 'idle' | 'inhale' | 'hold' | 'exhale';

export interface MicroWidgetCallbacks {
  onSetVinylMood: (mood: VinylMood | null) => void;
  onPlaySfx: (kind: MicroSfx) => void;
  onWorkoutDialProgress?: (progress01: number) => void;
  onBreathPhase?: (phase: BreathPhaseState) => void;
}

export interface MicroWidgetHost {
  mount(landmarkId: LandmarkId, lang: Lang, musicMood: VinylMood | null): void;
  setLang(lang: Lang): void;
  setMusicMood(mood: VinylMood | null): void;
  unmount(): void;
  dispose(): void;
}

interface MountedWidget {
  setLang(lang: Lang): void;
  setMusicMood?(mood: VinylMood | null): void;
  destroy(): void;
}

interface SessionMemory {
  lastOmikujiIdx: number | null;
  ieltsIdx: number;
  quizIdx: number;
  hydrationIdx: number;
}

const OPTION_LETTERS = ['A', 'B', 'C'] as const;

function makeEl<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function makeButton(className: string, dataMicro: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('data-micro', dataMicro);
  return button;
}

function makeProgressBar(initialScale: number, smoothLinear = false): {
  track: HTMLDivElement;
  fill: HTMLSpanElement;
} {
  const track = makeEl('div', 'micro-bar');
  track.setAttribute('role', 'progressbar');
  track.setAttribute('aria-valuemin', '0');
  track.setAttribute('aria-valuemax', '100');
  track.setAttribute('aria-valuenow', String(Math.round(initialScale * 100)));

  const fill = makeEl('span', 'micro-bar-fill');
  fill.style.display = 'block';
  fill.style.width = '100%';
  fill.style.height = '100%';
  fill.style.minHeight = '4px';
  fill.style.borderRadius = 'inherit';
  fill.style.background = 'var(--hud-accent)';
  fill.style.transformOrigin = 'left center';
  fill.style.transform = `scaleX(${initialScale.toFixed(4)})`;
  if (smoothLinear) {
    fill.style.transition = 'transform 110ms linear';
  }
  track.appendChild(fill);
  return { track, fill };
}

function setProgressBar(
  track: HTMLDivElement,
  fill: HTMLSpanElement,
  scale01: number,
): void {
  const clamped = Math.max(0, Math.min(1, scale01));
  fill.style.transform = `scaleX(${clamped.toFixed(4)})`;
  track.setAttribute('aria-valuenow', String(Math.round(clamped * 100)));
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function pickNonRepeating(length: number, prevIdx: number | null): number {
  if (length <= 1) return 0;
  const raw = Math.floor(Math.random() * length);
  if (prevIdx !== null && raw === prevIdx) {
    return (raw + 1 + Math.floor(Math.random() * (length - 1))) % length;
  }
  return raw;
}

function splitPoeticLines(poem: string, lang: Lang): [string, string] | [string] {
  const sep = lang === 'zh' ? '；' : ';';
  const idx = poem.indexOf(sep);
  if (idx === -1) return [poem];
  const first = poem.slice(0, idx + 1).trim();
  const second = poem.slice(idx + 1).trim();
  return second ? [first, second] : [poem];
}

/* --- 1. `/` ChillPark HQ — Procedural Vinyl Player --- */
function mountHqVinyl(
  container: HTMLElement,
  initialLang: Lang,
  initialMood: VinylMood | null,
  callbacks: MicroWidgetCallbacks,
): MountedWidget {
  let lang = initialLang;
  let activeMood = initialMood;

  const wrap = makeEl('div', 'micro-wrap');
  wrap.setAttribute('data-micro-widget', 'hq');

  const head = makeEl('div', 'micro-head');
  const titleEl = makeEl('span', 'micro-title');
  const statusEl = makeEl('span', 'micro-meta tnum');
  head.append(titleEl, statusEl);

  const pillsRow = makeEl('div', 'micro-pills');
  pillsRow.style.display = 'flex';
  pillsRow.style.flexWrap = 'wrap';
  pillsRow.style.gap = '6px';

  const pillMap = new Map<VinylMood, HTMLButtonElement>();
  const cleanups: Array<() => void> = [];

  for (let i = 0; i < VINYL_MOODS.length; i += 1) {
    const entry = VINYL_MOODS[i];
    const pill = makeButton('micro-pill', `hq-mood-${entry.id}`);
    pill.setAttribute('data-mood', entry.id);
    pill.style.flex = '1 1 84px';
    pill.style.minWidth = '0';
    const onClick = (): void => {
      const next: VinylMood | null = activeMood === entry.id ? null : entry.id;
      callbacks.onPlaySfx('tap');
      activeMood = next;
      render();
      callbacks.onSetVinylMood(next);
    };
    pill.addEventListener('click', onClick);
    cleanups.push(() => pill.removeEventListener('click', onClick));
    pillMap.set(entry.id, pill);
    pillsRow.appendChild(pill);
  }

  const card = makeEl('div', 'micro-card');
  const subEl = makeEl('p', 'micro-copy');
  subEl.style.margin = '0';
  card.appendChild(subEl);

  const stopBtn = makeButton('micro-btn', 'hq-stop');
  stopBtn.style.width = '100%';
  const onStop = (): void => {
    if (activeMood === null) return;
    callbacks.onPlaySfx('tap');
    activeMood = null;
    render();
    callbacks.onSetVinylMood(null);
  };
  stopBtn.addEventListener('click', onStop);
  cleanups.push(() => stopBtn.removeEventListener('click', onStop));

  wrap.append(head, pillsRow, card, stopBtn);
  container.replaceChildren(wrap);

  function render(): void {
    const isZh = lang === 'zh';
    titleEl.textContent = isZh ? '黑膠氛圍唱盤' : 'Vinyl Ambience';
    const currentEntry = VINYL_MOODS.find((m) => m.id === activeMood) ?? null;
    statusEl.textContent = currentEntry
      ? `${currentEntry.bpm} BPM`
      : isZh
        ? '待機 · 33.3 RPM'
        : 'Standby · 33.3 RPM';

    for (let i = 0; i < VINYL_MOODS.length; i += 1) {
      const entry = VINYL_MOODS[i];
      const pill = pillMap.get(entry.id);
      if (!pill) continue;
      const isSelected = activeMood === entry.id;
      const label = isZh ? entry.labelZh : entry.labelEn;
      pill.textContent = label;
      pill.classList.toggle('is-active', isSelected);
      pill.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      pill.setAttribute(
        'aria-label',
        isZh
          ? `${label}${isSelected ? '（播放中，再按暫停）' : '（點選播放）'}`
          : `${label}${isSelected ? ' (playing, tap to pause)' : ' (tap to play)'}`,
      );
    }

    if (currentEntry) {
      subEl.textContent = isZh ? currentEntry.subZh : currentEntry.subEn;
      stopBtn.disabled = false;
      stopBtn.textContent = isZh ? '暫停播放' : 'Pause Vinyl';
      stopBtn.setAttribute('aria-label', isZh ? '暫停黑膠氛圍播放' : 'Pause vinyl ambience');
    } else {
      subEl.textContent = isZh
        ? '點選氛圍啟動黑膠播放，再按同一項即可暫停。'
        : 'Select a mood to spin the vinyl; tap again to pause.';
      stopBtn.disabled = true;
      stopBtn.textContent = isZh ? '已暫停' : 'Paused';
      stopBtn.setAttribute('aria-label', isZh ? '黑膠目前處於暫停狀態' : 'Vinyl playback paused');
    }
  }

  render();

  return {
    setLang(nextLang: Lang): void {
      if (nextLang === lang) return;
      lang = nextLang;
      render();
    },
    setMusicMood(nextMood: VinylMood | null): void {
      if (nextMood === activeMood) return;
      activeMood = nextMood;
      render();
    },
    destroy(): void {
      for (let i = 0; i < cleanups.length; i += 1) cleanups[i]();
    },
  };
}

/* --- 2. `/jp/` Sendai & Zao Onsen — Kyoto Omikuji Draw --- */
function mountJpOmikuji(
  container: HTMLElement,
  initialLang: Lang,
  memory: SessionMemory,
  callbacks: MicroWidgetCallbacks,
): MountedWidget {
  let lang = initialLang;
  let drawnIdx: number | null = null;

  const wrap = makeEl('div', 'micro-wrap');
  wrap.setAttribute('data-micro-widget', 'jp');

  const head = makeEl('div', 'micro-head');
  const titleEl = makeEl('span', 'micro-title');
  const metaEl = makeEl('span', 'micro-meta tnum');
  head.append(titleEl, metaEl);

  const card = makeEl('div', 'micro-card');
  card.setAttribute('aria-live', 'polite');

  const topRow = makeEl('div', 'micro-fortune-top');
  topRow.style.display = 'flex';
  topRow.style.flexWrap = 'wrap';
  topRow.style.alignItems = 'center';
  topRow.style.gap = '8px';

  const luckBadge = makeEl('span', 'micro-badge');
  luckBadge.style.display = 'inline-flex';
  luckBadge.style.alignItems = 'center';
  luckBadge.style.padding = '2px 8px';
  luckBadge.style.borderRadius = '999px';
  luckBadge.style.border = '1px solid var(--hud-border-strong)';
  luckBadge.style.background = 'var(--hud-surface-active)';
  luckBadge.style.color = 'var(--hud-accent)';
  luckBadge.style.fontSize = '11px';
  luckBadge.style.fontWeight = '600';

  const fortuneTitleEl = makeEl('strong', 'micro-fortune-title');
  fortuneTitleEl.style.fontSize = '14px';
  fortuneTitleEl.style.color = 'var(--hud-ink)';
  topRow.append(luckBadge, fortuneTitleEl);

  const poemBox = makeEl('p', 'micro-fortune-poem');
  poemBox.style.margin = '6px 0 0';
  poemBox.style.fontSize = '13px';
  poemBox.style.lineHeight = '1.55';
  poemBox.style.color = 'var(--hud-ink)';

  const tipEl = makeEl('p', 'micro-fortune-tip');
  tipEl.style.margin = '8px 0 0';
  tipEl.style.paddingTop = '8px';
  tipEl.style.borderTop = '1px solid var(--hud-border)';
  tipEl.style.fontSize = '12px';
  tipEl.style.lineHeight = '1.5';
  tipEl.style.color = 'var(--hud-muted)';

  const emptyEl = makeEl('p', 'micro-copy');
  emptyEl.style.margin = '0';
  emptyEl.style.fontSize = '13px';
  emptyEl.style.lineHeight = '1.55';
  emptyEl.style.color = 'var(--hud-muted)';

  card.append(emptyEl, topRow, poemBox, tipEl);

  const drawBtn = makeButton('micro-btn', 'jp-draw');
  drawBtn.style.width = '100%';
  const onDraw = (): void => {
    const nextIdx = pickNonRepeating(OMIKUJI_FORTUNES.length, memory.lastOmikujiIdx);
    memory.lastOmikujiIdx = nextIdx;
    drawnIdx = nextIdx;
    callbacks.onPlaySfx('omikuji');
    render();
  };
  drawBtn.addEventListener('click', onDraw);

  wrap.append(head, card, drawBtn);
  container.replaceChildren(wrap);

  function render(): void {
    const isZh = lang === 'zh';
    titleEl.textContent = isZh ? '東北御神籤' : 'Tohoku Omikuji';
    drawBtn.textContent = isZh ? '搖籤占卜' : 'Draw Omikuji';
    drawBtn.setAttribute('aria-label', isZh ? '搖籤抽取東北旅途御神籤' : 'Draw a random Tohoku omikuji fortune');

    if (drawnIdx === null) {
      metaEl.textContent = isZh
        ? `共 ${OMIKUJI_FORTUNES.length} 支`
        : `${OMIKUJI_FORTUNES.length} Slips`;
      emptyEl.hidden = false;
      topRow.hidden = true;
      topRow.style.display = 'none';
      poemBox.hidden = true;
      tipEl.hidden = true;
      emptyEl.textContent = isZh
        ? '輕按搖籤，抽取今日東北旅途御神籤。'
        : 'Tap below to draw a Tohoku winter fortune slip.';
      return;
    }

    const item = OMIKUJI_FORTUNES[drawnIdx];
    metaEl.textContent = `${drawnIdx + 1} / ${OMIKUJI_FORTUNES.length}`;
    emptyEl.hidden = true;
    topRow.hidden = false;
    topRow.style.display = 'flex';
    poemBox.hidden = false;
    tipEl.hidden = false;

    luckBadge.textContent = isZh ? item.luckZh : item.luckEn;
    fortuneTitleEl.textContent = isZh ? item.titleZh : item.titleEn;

    const lines = splitPoeticLines(isZh ? item.poemZh : item.poemEn, lang);
    const lineNodes = lines.map((line) => {
      const span = makeEl('span', undefined, line);
      span.style.display = 'block';
      return span;
    });
    poemBox.replaceChildren(...lineNodes);

    tipEl.textContent = isZh
      ? `旅途貼士：${item.tipZh}`
      : `Travel Tip: ${item.tipEn}`;
  }

  render();

  return {
    setLang(nextLang: Lang): void {
      if (nextLang === lang) return;
      lang = nextLang;
      render();
    },
    destroy(): void {
      drawBtn.removeEventListener('click', onDraw);
    },
  };
}

/* --- 3. `/ielts8/` Archival Tower — Band-8 Word Folio --- */
function mountIeltsFolio(
  container: HTMLElement,
  initialLang: Lang,
  memory: SessionMemory,
  callbacks: MicroWidgetCallbacks,
): MountedWidget {
  let lang = initialLang;
  let showExample = false;

  const wrap = makeEl('div', 'micro-wrap');
  wrap.setAttribute('data-micro-widget', 'ielts8');

  const head = makeEl('div', 'micro-head');
  const titleEl = makeEl('span', 'micro-title');
  const counterEl = makeEl('span', 'micro-meta tnum');
  head.append(titleEl, counterEl);

  const card = makeEl('div', 'micro-card');
  card.setAttribute('aria-live', 'polite');

  const wordRow = makeEl('div', 'micro-word-row');
  wordRow.style.display = 'flex';
  wordRow.style.flexWrap = 'wrap';
  wordRow.style.alignItems = 'baseline';
  wordRow.style.justifyContent = 'space-between';
  wordRow.style.gap = '6px';

  const wordGroup = makeEl('div');
  wordGroup.style.display = 'flex';
  wordGroup.style.flexWrap = 'wrap';
  wordGroup.style.alignItems = 'baseline';
  wordGroup.style.gap = '6px';
  wordGroup.style.minWidth = '0';

  const wordEl = makeEl('strong', 'micro-word');
  wordEl.style.fontFamily = 'var(--font-display)';
  wordEl.style.fontSize = '18px';
  wordEl.style.color = 'var(--hud-ink)';

  const posEl = makeEl('span', 'micro-pos');
  posEl.style.fontSize = '12px';
  posEl.style.color = 'var(--hud-muted)';

  wordGroup.append(wordEl, posEl);

  const bandPill = makeEl('span', 'micro-badge tnum');
  bandPill.style.display = 'inline-flex';
  bandPill.style.alignItems = 'center';
  bandPill.style.padding = '2px 8px';
  bandPill.style.borderRadius = '999px';
  bandPill.style.border = '1px solid var(--hud-border-strong)';
  bandPill.style.background = 'var(--hud-surface-active)';
  bandPill.style.color = 'var(--hud-accent)';
  bandPill.style.fontSize = '11px';
  bandPill.style.fontWeight = '600';

  wordRow.append(wordGroup, bandPill);

  const ipaEl = makeEl('div', 'micro-ipa tnum');
  ipaEl.style.marginTop = '3px';
  ipaEl.style.fontSize = '12px';
  ipaEl.style.color = 'var(--hud-muted)';
  ipaEl.style.overflowWrap = 'anywhere';

  const defEl = makeEl('p', 'micro-def');
  defEl.style.margin = '8px 0 0';
  defEl.style.fontSize = '13px';
  defEl.style.lineHeight = '1.55';
  defEl.style.color = 'var(--hud-ink)';

  const exampleEl = makeEl('p', 'micro-example');
  exampleEl.style.margin = '8px 0 0';
  exampleEl.style.padding = '6px 0 2px 10px';
  exampleEl.style.borderLeft = '2px solid var(--hud-border-strong)';
  exampleEl.style.fontSize = '12px';
  exampleEl.style.lineHeight = '1.5';
  exampleEl.style.color = 'var(--hud-muted)';
  exampleEl.style.overflowWrap = 'anywhere';

  card.append(wordRow, ipaEl, defEl, exampleEl);

  const actions = makeEl('div', 'micro-actions');
  actions.style.display = 'flex';
  actions.style.gap = '6px';

  const exampleBtn = makeButton('micro-btn', 'ielts-example');
  exampleBtn.style.flex = '1 1 0';
  exampleBtn.style.minWidth = '0';

  const nextBtn = makeButton('micro-btn', 'ielts-next');
  nextBtn.style.flex = '1 1 0';
  nextBtn.style.minWidth = '0';

  const onToggleExample = (): void => {
    showExample = !showExample;
    callbacks.onPlaySfx('tap');
    render();
  };

  const onNextWord = (): void => {
    memory.ieltsIdx = (memory.ieltsIdx + 1) % IELTS_BAND8_WORDS.length;
    showExample = false;
    callbacks.onPlaySfx('tap');
    render();
  };

  exampleBtn.addEventListener('click', onToggleExample);
  nextBtn.addEventListener('click', onNextWord);

  actions.append(exampleBtn, nextBtn);
  wrap.append(head, card, actions);
  container.replaceChildren(wrap);

  function render(): void {
    const isZh = lang === 'zh';
    const item = IELTS_BAND8_WORDS[memory.ieltsIdx];
    titleEl.textContent = isZh ? '學術詞彙卡' : 'Band-8 Word Folio';
    counterEl.textContent = `${memory.ieltsIdx + 1} / ${IELTS_BAND8_WORDS.length}`;

    wordEl.textContent = item.word;
    posEl.textContent = item.pos;
    bandPill.textContent = `Band ${item.band}`;
    ipaEl.textContent = item.ipa;
    defEl.textContent = isZh ? item.zh : item.en;

    exampleEl.hidden = !showExample;
    exampleEl.textContent = item.example;

    exampleBtn.textContent = isZh ? '例句' : 'Example';
    exampleBtn.classList.toggle('is-active', showExample);
    exampleBtn.setAttribute('aria-expanded', showExample ? 'true' : 'false');
    exampleBtn.setAttribute(
      'aria-label',
      isZh
        ? showExample
          ? '收起學術例句'
          : '展開學術例句'
        : showExample
          ? 'Hide academic example sentence'
          : 'Show academic example sentence',
    );

    nextBtn.textContent = isZh ? '下一詞' : 'Next Word';
    nextBtn.setAttribute('aria-label', isZh ? '切換至下一個 Band 8.0 詞彙' : 'Show next Band 8.0 word');
  }

  render();

  return {
    setLang(nextLang: Lang): void {
      if (nextLang === lang) return;
      lang = nextLang;
      render();
    },
    destroy(): void {
      exampleBtn.removeEventListener('click', onToggleExample);
      nextBtn.removeEventListener('click', onNextWord);
    },
  };
}

/* --- 4. `/1takepass/` Driving Overpass — 1-Tap HK 1A Flash Quiz --- */
function mountOtpQuiz(
  container: HTMLElement,
  initialLang: Lang,
  memory: SessionMemory,
  callbacks: MicroWidgetCallbacks,
): MountedWidget {
  let lang = initialLang;
  let selectedIdx: number | null = null;

  const wrap = makeEl('div', 'micro-wrap');
  wrap.setAttribute('data-micro-widget', '1takepass');

  const head = makeEl('div', 'micro-head');
  const titleEl = makeEl('span', 'micro-title');
  const counterEl = makeEl('span', 'micro-meta tnum');
  head.append(titleEl, counterEl);

  const promptEl = makeEl('p', 'micro-quiz-q');
  promptEl.style.margin = '0';
  promptEl.style.fontSize = '13px';
  promptEl.style.lineHeight = '1.5';
  promptEl.style.color = 'var(--hud-ink)';

  const optionsList = makeEl('div', 'micro-quiz-list');
  optionsList.style.display = 'flex';
  optionsList.style.flexDirection = 'column';
  optionsList.style.gap = '6px';

  const optButtons: HTMLButtonElement[] = [];
  const optTexts: HTMLSpanElement[] = [];
  const cleanups: Array<() => void> = [];

  for (let i = 0; i < 3; i += 1) {
    const optBtn = makeButton('micro-quiz-opt', `otp-opt-${i}`);
    optBtn.setAttribute('data-option-index', String(i));
    optBtn.style.width = '100%';
    optBtn.style.display = 'flex';
    optBtn.style.alignItems = 'flex-start';
    optBtn.style.gap = '8px';
    optBtn.style.textAlign = 'left';

    const keySpan = makeEl('span', 'micro-opt-key tnum', OPTION_LETTERS[i]);
    keySpan.style.flex = '0 0 auto';
    keySpan.style.fontWeight = '600';

    const textSpan = makeEl('span', 'micro-opt-text');
    textSpan.style.minWidth = '0';
    textSpan.style.overflowWrap = 'anywhere';

    optBtn.append(keySpan, textSpan);

    const onChoose = (): void => {
      if (selectedIdx !== null) return;
      const item = OTP_FLASH_QUIZ[memory.quizIdx];
      selectedIdx = i;
      const isCorrect = i === item.answerIndex;
      callbacks.onPlaySfx(isCorrect ? 'correct' : 'wrong');
      render();
    };
    optBtn.addEventListener('click', onChoose);
    cleanups.push(() => optBtn.removeEventListener('click', onChoose));
    optButtons.push(optBtn);
    optTexts.push(textSpan);
    optionsList.appendChild(optBtn);
  }

  const explainCard = makeEl('div', 'micro-card');
  explainCard.setAttribute('aria-live', 'polite');

  const explainStatusEl = makeEl('strong', 'micro-quiz-status');
  explainStatusEl.style.display = 'block';
  explainStatusEl.style.fontSize = '12px';
  explainStatusEl.style.marginBottom = '4px';

  const explainTextEl = makeEl('p', 'micro-copy');
  explainTextEl.style.margin = '0';
  explainTextEl.style.fontSize = '12px';
  explainTextEl.style.lineHeight = '1.5';
  explainTextEl.style.color = 'var(--hud-muted)';

  explainCard.append(explainStatusEl, explainTextEl);

  const nextBtn = makeButton('micro-btn', 'otp-next');
  nextBtn.style.width = '100%';
  const onNext = (): void => {
    memory.quizIdx = (memory.quizIdx + 1) % OTP_FLASH_QUIZ.length;
    selectedIdx = null;
    callbacks.onPlaySfx('tap');
    render();
  };
  nextBtn.addEventListener('click', onNext);
  cleanups.push(() => nextBtn.removeEventListener('click', onNext));

  wrap.append(head, promptEl, optionsList, explainCard, nextBtn);
  container.replaceChildren(wrap);

  function render(): void {
    const isZh = lang === 'zh';
    const item = OTP_FLASH_QUIZ[memory.quizIdx];
    const options = isZh ? item.optionsZh : item.optionsEn;

    titleEl.textContent = isZh ? '1A 筆試快答' : 'HK 1A Flash Quiz';
    counterEl.textContent = `${memory.quizIdx + 1} / ${OTP_FLASH_QUIZ.length}`;
    promptEl.textContent = isZh ? item.qZh : item.qEn;

    const answered = selectedIdx !== null;
    for (let i = 0; i < 3; i += 1) {
      const btn = optButtons[i];
      const text = options[i];
      optTexts[i].textContent = text;
      btn.disabled = answered;
      const isTrueAns = answered && i === item.answerIndex;
      const isWrongPick = answered && selectedIdx === i && i !== item.answerIndex;
      btn.classList.toggle('is-correct', isTrueAns);
      btn.classList.toggle('is-wrong', isWrongPick);
      btn.setAttribute('aria-pressed', selectedIdx === i ? 'true' : 'false');
      btn.setAttribute('aria-label', `${OPTION_LETTERS[i]}: ${text}`);
    }

    explainCard.hidden = !answered;
    if (answered) {
      const isCorrect = selectedIdx === item.answerIndex;
      const ansLetter = OPTION_LETTERS[item.answerIndex];
      explainStatusEl.textContent = isCorrect
        ? isZh
          ? `答對 · 正解 ${ansLetter}`
          : `Correct · Answer ${ansLetter}`
        : isZh
          ? `正確答案：${ansLetter}`
          : `Correct Answer: ${ansLetter}`;
      explainStatusEl.style.color = isCorrect ? 'var(--hud-signal)' : 'var(--hud-accent)';
      explainTextEl.textContent = isZh ? item.explainZh : item.explainEn;
    }

    nextBtn.textContent = isZh ? '下一題' : 'Next';
    nextBtn.setAttribute('aria-label', isZh ? '切換至下一題 1A 筆試題' : 'Next HK 1A quiz question');
  }

  render();

  return {
    setLang(nextLang: Lang): void {
      if (nextLang === lang) return;
      lang = nextLang;
      render();
    },
    destroy(): void {
      for (let i = 0; i < cleanups.length; i += 1) cleanups[i]();
    },
  };
}

/* --- 5. `/workout/` Sunlit Athletic Studio — 60s Desk-Stretch Timer --- */
const WORKOUT_TOTAL_SEC = WORKOUT_STRETCH_STEPS.reduce((sum, step) => sum + step.sec, 0);

function getWorkoutStepIndex(elapsedSec: number): number {
  let acc = 0;
  for (let i = 0; i < WORKOUT_STRETCH_STEPS.length; i += 1) {
    acc += WORKOUT_STRETCH_STEPS[i].sec;
    if (elapsedSec < acc) return i;
  }
  return WORKOUT_STRETCH_STEPS.length - 1;
}

function mountWorkoutTimer(
  container: HTMLElement,
  initialLang: Lang,
  callbacks: MicroWidgetCallbacks,
): MountedWidget {
  let lang = initialLang;
  let running = false;
  let completed = false;
  let elapsedBeforeSec = 0;
  let runStartMs = 0;
  let intervalId: number | null = null;

  // Dirty-check caches for zero redundant DOM mutations
  let lastClockText = '';
  let lastStepKey = '';
  let lastBarPermille = -1;

  const wrap = makeEl('div', 'micro-wrap');
  wrap.setAttribute('data-micro-widget', 'workout');

  const head = makeEl('div', 'micro-head');
  const titleEl = makeEl('span', 'micro-title');
  const clockEl = makeEl('span', 'micro-meta tnum');
  clockEl.style.fontWeight = '600';
  clockEl.style.color = 'var(--hud-accent)';
  head.append(titleEl, clockEl);

  const card = makeEl('div', 'micro-card');
  const stepHead = makeEl('div');
  stepHead.style.display = 'flex';
  stepHead.style.alignItems = 'baseline';
  stepHead.style.justifyContent = 'space-between';
  stepHead.style.gap = '8px';

  const stepTitleEl = makeEl('strong', 'micro-step-title');
  stepTitleEl.style.fontSize = '13px';
  stepTitleEl.style.color = 'var(--hud-ink)';

  const stepCountEl = makeEl('span', 'micro-meta tnum');
  stepCountEl.style.fontSize = '11px';
  stepCountEl.style.color = 'var(--hud-muted)';
  stepHead.append(stepTitleEl, stepCountEl);

  const stepCueEl = makeEl('p', 'micro-copy');
  stepCueEl.style.margin = '5px 0 0';
  stepCueEl.style.fontSize = '12px';
  stepCueEl.style.lineHeight = '1.5';
  stepCueEl.style.color = 'var(--hud-muted)';

  card.append(stepHead, stepCueEl);

  const { track: barTrack, fill: barFill } = makeProgressBar(0);

  const actions = makeEl('div', 'micro-actions');
  actions.style.display = 'flex';
  actions.style.gap = '6px';

  const toggleBtn = makeButton('micro-btn', 'workout-toggle');
  toggleBtn.style.flex = '2 1 0';
  toggleBtn.style.minWidth = '0';

  const resetBtn = makeButton('micro-btn', 'workout-reset');
  resetBtn.style.flex = '1 1 0';
  resetBtn.style.minWidth = '0';

  actions.append(toggleBtn, resetBtn);
  wrap.append(head, card, barTrack, actions);
  container.replaceChildren(wrap);

  function clearTimer(): void {
    if (intervalId !== null) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  }

  function currentElapsedSec(): number {
    if (!running) return elapsedBeforeSec;
    const delta = (performance.now() - runStartMs) / 1000;
    return Math.min(WORKOUT_TOTAL_SEC, elapsedBeforeSec + Math.max(0, delta));
  }

  function syncVisuals(elapsedSec: number, force = false): void {
    const isZh = lang === 'zh';
    const progress01 = Math.max(0, Math.min(1, elapsedSec / WORKOUT_TOTAL_SEC));
    const remainingSec = Math.max(0, Math.ceil(WORKOUT_TOTAL_SEC - elapsedSec));
    const clockText = formatClock(remainingSec);
    if (force || clockText !== lastClockText) {
      clockEl.textContent = clockText;
      lastClockText = clockText;
    }

    const stepIdx = getWorkoutStepIndex(elapsedSec);
    const stepKey = `${lang}:${stepIdx}:${completed ? 1 : 0}`;
    if (force || stepKey !== lastStepKey) {
      const step = WORKOUT_STRETCH_STEPS[stepIdx];
      stepTitleEl.textContent = completed
        ? isZh
          ? '已完成 60 秒伸展'
          : '60s Stretch Complete'
        : isZh
          ? step.titleZh
          : step.titleEn;
      stepCountEl.textContent = `${stepIdx + 1} / ${WORKOUT_STRETCH_STEPS.length}`;
      stepCueEl.textContent = completed
        ? isZh
          ? '肩頸與雙腕已舒展完畢，可隨時重置再練一輪。'
          : 'Shoulders and wrists refreshed. Reset anytime for another round.'
        : isZh
          ? step.cueZh
          : step.cueEn;
      lastStepKey = stepKey;
    }

    const permille = Math.round(progress01 * 1000);
    if (force || permille !== lastBarPermille) {
      setProgressBar(barTrack, barFill, progress01);
      lastBarPermille = permille;
    }
  }

  function renderControls(): void {
    const isZh = lang === 'zh';
    titleEl.textContent = isZh ? '60 秒辦公伸展' : '60s Desk Stretch';
    toggleBtn.classList.toggle('is-active', running);
    toggleBtn.setAttribute('aria-pressed', running ? 'true' : 'false');
    if (running) {
      toggleBtn.textContent = isZh ? '暫停' : 'Pause';
      toggleBtn.setAttribute('aria-label', isZh ? '暫停 60 秒伸展計時' : 'Pause 60s stretch timer');
    } else if (elapsedBeforeSec > 0 && !completed) {
      toggleBtn.textContent = isZh ? '繼續' : 'Resume';
      toggleBtn.setAttribute('aria-label', isZh ? '繼續 60 秒伸展計時' : 'Resume 60s stretch timer');
    } else {
      toggleBtn.textContent = isZh ? '開始 60s' : 'Start 60s';
      toggleBtn.setAttribute('aria-label', isZh ? '開始 60 秒辦公伸展計時' : 'Start 60s desk stretch timer');
    }
    resetBtn.textContent = isZh ? '重置' : 'Reset';
    resetBtn.setAttribute('aria-label', isZh ? '重置 60 秒伸展計時' : 'Reset 60s stretch timer');
    resetBtn.disabled = !running && elapsedBeforeSec === 0;
  }

  function onTick(): void {
    const elapsed = currentElapsedSec();
    const progress01 = Math.max(0, Math.min(1, elapsed / WORKOUT_TOTAL_SEC));
    callbacks.onWorkoutDialProgress?.(progress01);
    if (elapsed >= WORKOUT_TOTAL_SEC) {
      clearTimer();
      running = false;
      completed = true;
      elapsedBeforeSec = WORKOUT_TOTAL_SEC;
      syncVisuals(WORKOUT_TOTAL_SEC, true);
      renderControls();
      callbacks.onPlaySfx('chime');
      return;
    }
    syncVisuals(elapsed);
  }

  const onToggle = (): void => {
    if (running) {
      elapsedBeforeSec = currentElapsedSec();
      clearTimer();
      running = false;
      callbacks.onPlaySfx('tap');
      syncVisuals(elapsedBeforeSec, true);
      renderControls();
      return;
    }
    if (completed || elapsedBeforeSec >= WORKOUT_TOTAL_SEC) {
      elapsedBeforeSec = 0;
      completed = false;
    }
    running = true;
    runStartMs = performance.now();
    callbacks.onPlaySfx('tap');
    callbacks.onWorkoutDialProgress?.(elapsedBeforeSec / WORKOUT_TOTAL_SEC);
    syncVisuals(elapsedBeforeSec, true);
    renderControls();
    clearTimer();
    intervalId = window.setInterval(onTick, 250);
  };

  const onReset = (): void => {
    clearTimer();
    running = false;
    completed = false;
    elapsedBeforeSec = 0;
    callbacks.onPlaySfx('tap');
    callbacks.onWorkoutDialProgress?.(0);
    syncVisuals(0, true);
    renderControls();
  };

  toggleBtn.addEventListener('click', onToggle);
  resetBtn.addEventListener('click', onReset);
  syncVisuals(0, true);
  renderControls();

  return {
    setLang(nextLang: Lang): void {
      if (nextLang === lang) return;
      lang = nextLang;
      syncVisuals(currentElapsedSec(), true);
      renderControls();
    },
    destroy(): void {
      const hadProgress = running || elapsedBeforeSec > 0;
      clearTimer();
      running = false;
      toggleBtn.removeEventListener('click', onToggle);
      resetBtn.removeEventListener('click', onReset);
      if (hadProgress) {
        callbacks.onWorkoutDialProgress?.(0);
      }
    },
  };
}

/* --- 6. `/pillsreminder/` Botanical Apothecary — 4-4-6 Calm Breath & Hydration --- */
const BREATH_CYCLE_SEC = PILLS_BREATH_PHASES.reduce((sum, p) => sum + p.sec, 0);
const BREATH_MIN_SCALE = 0.18;

function resolveBreathSlice(inCycleSec: number): {
  index: number;
  elapsedInPhase: number;
} {
  let acc = 0;
  for (let i = 0; i < PILLS_BREATH_PHASES.length; i += 1) {
    const dur = PILLS_BREATH_PHASES[i].sec;
    if (inCycleSec < acc + dur) {
      return { index: i, elapsedInPhase: Math.max(0, inCycleSec - acc) };
    }
    acc += dur;
  }
  return { index: PILLS_BREATH_PHASES.length - 1, elapsedInPhase: 0 };
}

function mountPillsBreath(
  container: HTMLElement,
  initialLang: Lang,
  memory: SessionMemory,
  callbacks: MicroWidgetCallbacks,
): MountedWidget {
  let lang = initialLang;
  let running = false;
  let runStartMs = 0;
  let intervalId: number | null = null;
  let lastCompletedCycles = 0;
  let lastPhase: BreathPhaseState = 'idle';
  let lastReadoutKey = '';
  let lastBarPermille = -1;

  const wrap = makeEl('div', 'micro-wrap');
  wrap.setAttribute('data-micro-widget', 'pillsreminder');

  const head = makeEl('div', 'micro-head');
  const titleEl = makeEl('span', 'micro-title');
  const cycleEl = makeEl('span', 'micro-meta tnum');
  head.append(titleEl, cycleEl);

  const card = makeEl('div', 'micro-card');
  const phaseRow = makeEl('div');
  phaseRow.style.display = 'flex';
  phaseRow.style.alignItems = 'baseline';
  phaseRow.style.justifyContent = 'space-between';
  phaseRow.style.gap = '8px';

  const phaseLabelEl = makeEl('strong', 'micro-breath-phase');
  phaseLabelEl.style.fontSize = '14px';
  phaseLabelEl.style.color = 'var(--hud-ink)';

  const phaseSecEl = makeEl('span', 'micro-meta tnum');
  phaseSecEl.style.fontSize = '12px';
  phaseSecEl.style.color = 'var(--hud-accent)';
  phaseRow.append(phaseLabelEl, phaseSecEl);

  const cueEl = makeEl('p', 'micro-copy');
  cueEl.style.margin = '5px 0 0';
  cueEl.style.fontSize = '12px';
  cueEl.style.lineHeight = '1.5';
  cueEl.style.color = 'var(--hud-muted)';

  const tipEl = makeEl('p', 'micro-hydration-tip');
  tipEl.style.margin = '8px 0 0';
  tipEl.style.paddingTop = '8px';
  tipEl.style.borderTop = '1px solid var(--hud-border)';
  tipEl.style.fontSize = '12px';
  tipEl.style.lineHeight = '1.5';
  tipEl.style.color = 'var(--hud-muted)';

  card.append(phaseRow, cueEl, tipEl);

  const { track: barTrack, fill: barFill } = makeProgressBar(BREATH_MIN_SCALE, true);

  const toggleBtn = makeButton('micro-btn', 'pills-toggle');
  toggleBtn.style.width = '100%';

  wrap.append(head, card, barTrack, toggleBtn);
  container.replaceChildren(wrap);

  function clearTimer(): void {
    if (intervalId !== null) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  }

  function emitPhase(next: BreathPhaseState): void {
    if (next === lastPhase) return;
    lastPhase = next;
    callbacks.onBreathPhase?.(next);
  }

  function renderHydrationTip(): void {
    const tip = HYDRATION_TIPS[memory.hydrationIdx];
    tipEl.textContent =
      lang === 'zh' ? `補水提示：${tip.zh}` : `Hydration: ${tip.en}`;
  }

  function renderStaticShell(): void {
    const isZh = lang === 'zh';
    titleEl.textContent = isZh ? '4-4-6 靜心呼吸' : '4-4-6 Calm Breath';
    toggleBtn.classList.toggle('is-active', running);
    toggleBtn.setAttribute('aria-pressed', running ? 'true' : 'false');
    toggleBtn.textContent = running
      ? isZh
        ? '停止呼吸'
        : 'Stop Breath'
      : isZh
        ? '開始 4-4-6 呼吸'
        : 'Start 4-4-6 Breath';
    toggleBtn.setAttribute(
      'aria-label',
      running
        ? isZh
          ? '停止 4-4-6 呼吸練習'
          : 'Stop 4-4-6 breathing session'
        : isZh
          ? '開始 4-4-6 靜心呼吸練習'
          : 'Start 4-4-6 calm breathing session',
    );
    renderHydrationTip();
  }

  function renderIdle(force = false): void {
    const isZh = lang === 'zh';
    const key = `idle:${lang}:${lastCompletedCycles}`;
    if (force || key !== lastReadoutKey) {
      cycleEl.textContent =
        lastCompletedCycles > 0
          ? isZh
            ? `已完成 ${lastCompletedCycles} 輪`
            : `${lastCompletedCycles} Done`
          : '4 · 4 · 6 s';
      phaseLabelEl.textContent = isZh ? '準備就緒' : 'Ready';
      phaseSecEl.textContent = '14s';
      cueEl.textContent = isZh
        ? '跟隨節奏完成吸氣 4 秒、屏息 4 秒、呼氣 6 秒。'
        : 'Follow a calm 4s inhale, 4s hold, and 6s exhale rhythm.';
      lastReadoutKey = key;
    }
    const permille = Math.round(BREATH_MIN_SCALE * 1000);
    if (force || permille !== lastBarPermille) {
      setProgressBar(barTrack, barFill, BREATH_MIN_SCALE);
      lastBarPermille = permille;
    }
  }

  function syncRunning(force = false): void {
    const totalSec = Math.max(0, (performance.now() - runStartMs) / 1000);
    const completedCycles = Math.floor(totalSec / BREATH_CYCLE_SEC);
    if (completedCycles > lastCompletedCycles) {
      lastCompletedCycles = completedCycles;
      memory.hydrationIdx = (memory.hydrationIdx + 1) % HYDRATION_TIPS.length;
      renderHydrationTip();
      callbacks.onPlaySfx('glass_chime');
    }

    const inCycle = totalSec % BREATH_CYCLE_SEC;
    const { index, elapsedInPhase } = resolveBreathSlice(inCycle);
    const phaseSpec = PILLS_BREATH_PHASES[index];
    const ratio = Math.max(0, Math.min(1, elapsedInPhase / phaseSpec.sec));
    const remainSec = Math.max(1, Math.ceil(phaseSpec.sec - elapsedInPhase));

    let barScale = BREATH_MIN_SCALE;
    if (phaseSpec.phase === 'inhale') {
      barScale = BREATH_MIN_SCALE + (1 - BREATH_MIN_SCALE) * ratio;
    } else if (phaseSpec.phase === 'hold') {
      barScale = 1;
    } else {
      barScale = 1 - (1 - BREATH_MIN_SCALE) * ratio;
    }

    emitPhase(phaseSpec.phase);

    const isZh = lang === 'zh';
    const cycleNum = completedCycles + 1;
    const key = `${lang}:${cycleNum}:${index}:${remainSec}`;
    if (force || key !== lastReadoutKey) {
      cycleEl.textContent = isZh ? `第 ${cycleNum} 輪` : `Cycle ${cycleNum}`;
      phaseLabelEl.textContent = isZh ? phaseSpec.labelZh : phaseSpec.labelEn;
      phaseSecEl.textContent = `${remainSec}s`;
      cueEl.textContent = isZh ? phaseSpec.cueZh : phaseSpec.cueEn;
      lastReadoutKey = key;
    }

    const permille = Math.round(barScale * 1000);
    if (force || permille !== lastBarPermille) {
      setProgressBar(barTrack, barFill, barScale);
      lastBarPermille = permille;
    }
  }

  const onToggle = (): void => {
    if (running) {
      clearTimer();
      running = false;
      emitPhase('idle');
      callbacks.onPlaySfx('tap');
      renderStaticShell();
      renderIdle(true);
      return;
    }
    running = true;
    runStartMs = performance.now();
    lastCompletedCycles = 0;
    callbacks.onPlaySfx('tap');
    renderStaticShell();
    syncRunning(true);
    clearTimer();
    intervalId = window.setInterval(() => syncRunning(false), 100);
  };

  toggleBtn.addEventListener('click', onToggle);
  renderStaticShell();
  renderIdle(true);

  return {
    setLang(nextLang: Lang): void {
      if (nextLang === lang) return;
      lang = nextLang;
      renderStaticShell();
      if (running) {
        syncRunning(true);
      } else {
        renderIdle(true);
      }
    },
    destroy(): void {
      clearTimer();
      running = false;
      toggleBtn.removeEventListener('click', onToggle);
      lastPhase = 'idle';
      callbacks.onBreathPhase?.('idle');
    },
  };
}

/* --- Host Factory --- */
export function createMicroWidgetHost(
  container: HTMLElement,
  callbacks: MicroWidgetCallbacks,
): MicroWidgetHost {
  const memory: SessionMemory = {
    lastOmikujiIdx: null,
    ieltsIdx: 0,
    quizIdx: 0,
    hydrationIdx: 0,
  };

  let activeLandmark: LandmarkId | null = null;
  let activeWidget: MountedWidget | null = null;
  let currentLang: Lang = 'zh';
  let disposed = false;

  function unmount(): void {
    if (activeWidget !== null) {
      activeWidget.destroy();
      activeWidget = null;
    }
    activeLandmark = null;
    if (container.childNodes.length > 0) {
      container.replaceChildren();
    }
  }

  function mount(landmarkId: LandmarkId, lang: Lang, musicMood: VinylMood | null): void {
    if (disposed) return;

    if (
      activeLandmark === landmarkId &&
      activeWidget !== null &&
      container.childNodes.length > 0
    ) {
      setLang(lang);
      setMusicMood(musicMood);
      return;
    }

    unmount();
    activeLandmark = landmarkId;
    currentLang = lang;

    switch (landmarkId) {
      case 'hq':
        activeWidget = mountHqVinyl(container, lang, musicMood, callbacks);
        break;
      case 'jp':
        activeWidget = mountJpOmikuji(container, lang, memory, callbacks);
        break;
      case 'ielts8':
        activeWidget = mountIeltsFolio(container, lang, memory, callbacks);
        break;
      case '1takepass':
        activeWidget = mountOtpQuiz(container, lang, memory, callbacks);
        break;
      case 'workout':
        activeWidget = mountWorkoutTimer(container, lang, callbacks);
        break;
      case 'pillsreminder':
        activeWidget = mountPillsBreath(container, lang, memory, callbacks);
        break;
    }
  }

  function setLang(lang: Lang): void {
    if (disposed || lang === currentLang) return;
    currentLang = lang;
    activeWidget?.setLang(lang);
  }

  function setMusicMood(mood: VinylMood | null): void {
    if (disposed) return;
    activeWidget?.setMusicMood?.(mood);
  }

  function dispose(): void {
    if (disposed) return;
    unmount();
    disposed = true;
  }

  return {
    mount,
    setLang,
    setMusicMood,
    unmount,
    dispose,
  };
}
