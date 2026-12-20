import { getStrings } from '../i18n/strings';
import type {
  CodexPropSpec,
  LangCode,
  WorldContract,
  WorldState,
} from '../types/world';

export interface CodexDrawerCallbacks {
  onSelectProp(propId: string): void;
  onReplayFireworks(): void;
  onResetCodex(): void;
  onClose(): void;
}

export interface CodexDrawerController {
  open(state: WorldState): void;
  close(): void;
  isOpen(): boolean;
  update(state: WorldState): void;
  dispose(): void;
}

interface CodexItemRefs {
  prop: CodexPropSpec;
  btn: HTMLButtonElement;
  landmarkTag: HTMLSpanElement;
  cutawayTag: HTMLSpanElement | null;
  statusTag: HTMLSpanElement;
  titleEl: HTMLSpanElement;
  bodyEl: HTMLSpanElement;
  ctaEl: HTMLSpanElement;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const RESET_ARM_MS = 4500;

function createSvgIcon(paths: readonly string[], cls = 'hud-icon'): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', cls);
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < paths.length; i += 1) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', paths[i]);
    svg.appendChild(path);
  }
  return svg;
}

function readStr(
  lang: LangCode,
  key: string,
  zhFallback: string,
  enFallback: string,
): string {
  const dict = getStrings(lang) as unknown as Record<string, unknown>;
  const val = dict[key];
  if (typeof val === 'string' && val.length > 0) return val;
  return lang === 'zh' ? zhFallback : enFallback;
}

function formatItemIndex(index: number): string {
  const n = index + 1;
  return n < 10 ? `0${n}` : String(n);
}

function getStationTag(
  contract: WorldContract,
  stationIndex: number,
  lang: LangCode,
): string {
  if (stationIndex <= 0) {
    return lang === 'zh' ? '南岸海港' : 'Harbor Quay';
  }
  const lm = contract.landmarks.find((item) => item.stationIndex === stationIndex);
  if (lm) return lm.copy[lang].shortLabel;
  return contract.overview.copy[lang].shortLabel;
}

function getClueCopy(
  contract: WorldContract,
  prop: CodexPropSpec,
  lang: LangCode,
): string {
  const zone = getStationTag(contract, prop.stationIndex, lang);
  if (prop.requiresCutaway) {
    return lang === 'zh'
      ? `開啟建築剖面，於「${zone}」室內細察金環。`
      : `Open Cutaway to spot the golden ring inside ${zone}.`;
  }
  if (prop.indoor) {
    return lang === 'zh'
      ? `靠近「${zone}」玻璃內室尋找微光藏品。`
      : `Look inside the glazed ${zone} pavilion for a golden glint.`;
  }
  return lang === 'zh'
    ? `漫步「${zone}」周邊尋找發光金環。`
    : `Search around ${zone} for a pulsing golden ring.`;
}

function getFocusableInside(el: HTMLElement): HTMLElement[] {
  const nodes = el.querySelectorAll<HTMLElement>(
    'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
  );
  const visible: HTMLElement[] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    if (node.offsetParent !== null) {
      visible.push(node);
    }
  }
  return visible;
}

export function createCodexDrawer(
  contract: WorldContract,
  callbacks: CodexDrawerCallbacks,
  container?: HTMLElement,
): CodexDrawerController {
  const host = container ?? document.getElementById('hud-root') ?? document.body;
  const props = contract.codexProps ?? [];
  const totalCount = props.length > 0 ? props.length : 16;

  const backdrop = document.createElement('div');
  backdrop.className = 'codex-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');

  const drawer = document.createElement('section');
  drawer.id = 'codex-drawer';
  drawer.className = 'codex-drawer';
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-modal', 'true');
  drawer.setAttribute('aria-labelledby', 'codex-drawer-title');
  drawer.setAttribute('aria-hidden', 'true');
  drawer.tabIndex = -1;

  // Header
  const header = document.createElement('header');
  header.className = 'codex-header';

  const titleGroup = document.createElement('div');
  titleGroup.className = 'codex-title-group';

  const titleEl = document.createElement('h2');
  titleEl.id = 'codex-drawer-title';
  titleEl.className = 'codex-title';

  const countEl = document.createElement('span');
  countEl.className = 'codex-count tnum';

  titleGroup.append(titleEl, countEl);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'codex-close';
  closeBtn.appendChild(createSvgIcon(['M4 4L12 12', 'M12 4L4 12']));

  header.append(titleGroup, closeBtn);

  // Amber progress hairline
  const progressTrack = document.createElement('div');
  progressTrack.className = 'codex-progress-track';
  progressTrack.setAttribute('aria-hidden', 'true');
  const progressFill = document.createElement('span');
  progressFill.className = 'codex-progress-fill';
  progressTrack.appendChild(progressFill);

  // Golden 16/16 celebration bar
  const celebrateBar = document.createElement('div');
  celebrateBar.className = 'codex-celebrate';
  celebrateBar.hidden = true;

  const celebrateText = document.createElement('p');
  celebrateText.className = 'codex-celebrate-text';

  const replayFwBtn = document.createElement('button');
  replayFwBtn.id = 'codex-replay-fw-btn';
  replayFwBtn.type = 'button';
  replayFwBtn.className = 'codex-replay-btn';
  replayFwBtn.appendChild(
    createSvgIcon([
      'M8 2.2V5',
      'M8 11V13.8',
      'M2.2 8H5',
      'M11 8H13.8',
      'M3.9 3.9L5.8 5.8',
      'M10.2 10.2L12.1 12.1',
      'M12.1 3.9L10.2 5.8',
      'M5.8 10.2L3.9 12.1',
    ]),
  );
  const replayFwLabel = document.createElement('span');
  replayFwBtn.appendChild(replayFwLabel);

  celebrateBar.append(celebrateText, replayFwBtn);

  // 16-item scrollable grid
  const scrollWrap = document.createElement('div');
  scrollWrap.className = 'codex-scroll';

  const grid = document.createElement('div');
  grid.className = 'codex-grid';

  const itemRefs: CodexItemRefs[] = [];
  for (let i = 0; i < props.length; i += 1) {
    const prop = props[i];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'codex-item is-locked';
    btn.setAttribute('data-codex-item', prop.id);
    btn.setAttribute('data-discovered', 'false');
    btn.disabled = true;

    const topRow = document.createElement('span');
    topRow.className = 'codex-item-top';

    const leadGroup = document.createElement('span');
    leadGroup.className = 'codex-item-lead';

    const numEl = document.createElement('span');
    numEl.className = 'codex-item-num tnum';
    numEl.textContent = formatItemIndex(i);

    const silhouetteIcon = createSvgIcon(
      ['M8 2.2L13.2 8L8 13.8L2.8 8Z', 'M8 5.4V10.6', 'M5.4 8H10.6'],
      'codex-silhouette-icon',
    );

    leadGroup.append(numEl, silhouetteIcon);

    const tags = document.createElement('span');
    tags.className = 'codex-item-tags';

    const landmarkTag = document.createElement('span');
    landmarkTag.className = 'codex-tag';
    tags.appendChild(landmarkTag);

    let cutawayTag: HTMLSpanElement | null = null;
    if (prop.requiresCutaway) {
      cutawayTag = document.createElement('span');
      cutawayTag.className = 'codex-tag is-cutaway';
      tags.appendChild(cutawayTag);
    }

    const statusTag = document.createElement('span');
    statusTag.className = 'codex-item-status';
    tags.appendChild(statusTag);

    topRow.append(leadGroup, tags);

    const itemTitle = document.createElement('span');
    itemTitle.className = 'codex-item-title';

    const itemBody = document.createElement('span');
    itemBody.className = 'codex-item-story';

    const itemCta = document.createElement('span');
    itemCta.className = 'codex-item-cta';

    btn.append(topRow, itemTitle, itemBody, itemCta);
    grid.appendChild(btn);

    itemRefs.push({
      prop,
      btn,
      landmarkTag,
      cutawayTag,
      statusTag,
      titleEl: itemTitle,
      bodyEl: itemBody,
      ctaEl: itemCta,
    });
  }

  scrollWrap.appendChild(grid);

  // Footer + safe 2-step reset
  const footer = document.createElement('footer');
  footer.className = 'codex-footer';

  const footerNote = document.createElement('p');
  footerNote.className = 'codex-footer-note';

  const resetBtn = document.createElement('button');
  resetBtn.id = 'codex-reset-btn';
  resetBtn.type = 'button';
  resetBtn.className = 'codex-reset-btn';

  footer.append(footerNote, resetBtn);
  drawer.append(header, progressTrack, celebrateBar, scrollWrap, footer);
  host.append(backdrop, drawer);

  let opened = false;
  let disposed = false;
  let resetArmed = false;
  let resetTimer: ReturnType<typeof setTimeout> | null = null;
  let restoreFocusEl: HTMLElement | null = null;
  let lastLang: LangCode | null = null;
  let lastFoundKey = '';
  let lastFoundCount = -1;

  function disarmReset(lang: LangCode): void {
    resetArmed = false;
    if (resetTimer !== null) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }
    resetBtn.classList.remove('is-armed');
    resetBtn.textContent = readStr(lang, 'codexReset', '重置進度', 'Reset Progress');
  }

  function render(state: WorldState): void {
    if (disposed) return;
    const lang = state.lang;
    const rawIds = state.discoveredIds ?? [];
    const foundSet = new Set<string>(rawIds);
    let foundCount = 0;
    let bitKey = '';
    for (let i = 0; i < itemRefs.length; i += 1) {
      const hit = foundSet.has(itemRefs[i].prop.id);
      if (hit) foundCount += 1;
      bitKey += hit ? '1' : '0';
    }
    if (itemRefs.length === 0) {
      foundCount = Math.min(totalCount, foundSet.size);
      bitKey = String(foundCount);
    }

    if (lang === lastLang && bitKey === lastFoundKey) return;

    const langChanged = lang !== lastLang;
    const allFound = foundCount >= totalCount;
    const ratio = totalCount > 0 ? Math.min(1, foundCount / totalCount) : 0;

    if (langChanged) {
      titleEl.textContent = readStr(lang, 'codexTitle', '島嶼探索圖鑑', 'Island Codex');
      const closeLabel = readStr(lang, 'closeLabel', '關閉', 'Close');
      closeBtn.setAttribute('aria-label', closeLabel);
      replayFwLabel.textContent = readStr(
        lang,
        'codexReplayFireworks',
        '重播煙花慶典',
        'Replay Fireworks',
      );
      celebrateText.textContent = readStr(
        lang,
        'codexAllUnlockedToast',
        '十六件藏品全數解鎖·煙花慶典展開',
        'All 16 Unlocked · Island Fireworks',
      );
      if (!resetArmed) {
        resetBtn.textContent = readStr(lang, 'codexReset', '重置進度', 'Reset Progress');
      } else {
        resetBtn.textContent = readStr(
          lang,
          'codexResetConfirm',
          '再按確認重置',
          'Tap Again to Reset',
        );
      }
    }

    countEl.textContent = `${foundCount} / ${totalCount}`;
    progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    celebrateBar.hidden = !allFound;
    footerNote.textContent = allFound
      ? lang === 'zh'
        ? '全島十六件藏品均已收錄，隨時可重播慶典煙花。'
        : 'All 16 island relics collected. Replay fireworks anytime.'
      : lang === 'zh'
        ? '輕觸島上微光金環即可解鎖並收藏。'
        : 'Tap pulsing golden rings across the island to collect.';
    resetBtn.disabled = foundCount === 0;
    if (foundCount === 0 && resetArmed) {
      disarmReset(lang);
    }

    const inspectLabel = readStr(lang, 'codexInspect', '檢視藏品', 'Inspect');
    const lockedLabel = readStr(lang, 'codexUndiscovered', '未發現', 'Undiscovered');
    const foundLabel = readStr(lang, 'codexDiscovered', '已發現', 'Discovered');
    const cutawayLabel = lang === 'zh' ? '剖面' : 'Cutaway';

    for (let i = 0; i < itemRefs.length; i += 1) {
      const ref = itemRefs[i];
      const discovered = foundSet.has(ref.prop.id);
      ref.btn.disabled = !discovered;
      ref.btn.classList.toggle('is-discovered', discovered);
      ref.btn.classList.toggle('is-locked', !discovered);
      ref.btn.setAttribute('data-discovered', discovered ? 'true' : 'false');
      ref.landmarkTag.textContent = getStationTag(contract, ref.prop.stationIndex, lang);
      if (ref.cutawayTag) {
        ref.cutawayTag.textContent = cutawayLabel;
      }
      ref.statusTag.textContent = discovered ? foundLabel : lockedLabel;
      if (discovered) {
        ref.titleEl.textContent = lang === 'zh' ? ref.prop.titleZh : ref.prop.titleEn;
        ref.bodyEl.textContent = lang === 'zh' ? ref.prop.storyZh : ref.prop.storyEn;
        ref.ctaEl.textContent = inspectLabel;
      } else {
        ref.titleEl.textContent = lang === 'zh' ? '未發現藏品' : 'Undiscovered Relic';
        ref.bodyEl.textContent = getClueCopy(contract, ref.prop, lang);
        ref.ctaEl.textContent = '';
      }
    }

    lastLang = lang;
    lastFoundKey = bitKey;
    lastFoundCount = foundCount;
  }

  function close(): void {
    if (disposed || !opened) return;
    opened = false;
    disarmReset(lastLang ?? 'zh');
    backdrop.classList.remove('is-open');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', onDocumentKeyDown);
    const target = restoreFocusEl;
    restoreFocusEl = null;
    if (target && target.isConnected) {
      target.focus({ preventScroll: true });
    }
  }

  function dismissByUser(): void {
    if (!opened) return;
    close();
    callbacks.onClose();
  }

  function open(state: WorldState): void {
    if (disposed) return;
    render(state);
    if (opened) return;
    opened = true;
    const currentFocus = document.activeElement;
    restoreFocusEl =
      currentFocus instanceof HTMLElement && !drawer.contains(currentFocus)
        ? currentFocus
        : null;
    backdrop.classList.add('is-open');
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.addEventListener('keydown', onDocumentKeyDown);
    queueMicrotask(() => {
      if (!disposed && opened) {
        closeBtn.focus({ preventScroll: true });
      }
    });
  }

  function update(state: WorldState): void {
    render(state);
  }

  function onBackdropClick(): void {
    dismissByUser();
  }

  function onCloseClick(): void {
    dismissByUser();
  }

  function onReplayFwClick(): void {
    close();
    callbacks.onClose();
    callbacks.onReplayFireworks();
  }

  function onGridClick(e: MouseEvent): void {
    const target = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(
      '[data-codex-item]',
    );
    if (!target || target.disabled) return;
    const propId = target.getAttribute('data-codex-item');
    if (!propId) return;
    close();
    callbacks.onClose();
    callbacks.onSelectProp(propId);
  }

  function onResetClick(): void {
    if (lastFoundCount <= 0) return;
    const lang = lastLang ?? 'zh';
    if (!resetArmed) {
      resetArmed = true;
      resetBtn.classList.add('is-armed');
      resetBtn.textContent = readStr(
        lang,
        'codexResetConfirm',
        '再按確認重置',
        'Tap Again to Reset',
      );
      if (resetTimer !== null) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        disarmReset(lastLang ?? 'zh');
      }, RESET_ARM_MS);
      return;
    }
    disarmReset(lang);
    callbacks.onResetCodex();
  }

  function onDocumentKeyDown(e: KeyboardEvent): void {
    if (!opened) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      dismissByUser();
      return;
    }
    if (e.key !== 'Tab') return;
    const focusables = getFocusableInside(drawer);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === drawer)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  backdrop.addEventListener('click', onBackdropClick);
  closeBtn.addEventListener('click', onCloseClick);
  replayFwBtn.addEventListener('click', onReplayFwClick);
  grid.addEventListener('click', onGridClick);
  resetBtn.addEventListener('click', onResetClick);

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    if (resetTimer !== null) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }
    document.removeEventListener('keydown', onDocumentKeyDown);
    backdrop.removeEventListener('click', onBackdropClick);
    closeBtn.removeEventListener('click', onCloseClick);
    replayFwBtn.removeEventListener('click', onReplayFwClick);
    grid.removeEventListener('click', onGridClick);
    resetBtn.removeEventListener('click', onResetClick);
    backdrop.remove();
    drawer.remove();
  }

  return {
    open,
    close,
    isOpen: () => opened,
    update,
    dispose,
  };
}
