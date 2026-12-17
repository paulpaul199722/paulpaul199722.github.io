import {
  type CabinStore,
  type HearthStage,
  type Lang,
  type SanctuaryPoiId,
} from '../state/cabinStore';
import {
  CHILLPARK_PORTALS,
  OMIKUJI_FORTUNES,
  SANCTUARY_POIS_BY_ID,
  VENDING_DRINKS,
} from '../scene/japanContract';
import { getPoiCardCopy, t } from '../i18n/strings';

export interface DioramaCardOptions {
  readonly store: CabinStore;
  /** Optional mount container (defaults to `#cinema-hud-root`). */
  readonly container?: HTMLElement | null;
  /** Invoked when user closes the card (`×` or `Escape`). Falls back to `store.setActivePoi(null)`. */
  readonly onClose?: () => void;
  /** Invoked when user triggers the primary tactile reaction (`[data-poi-action]`) for a landmark POI. */
  readonly onTriggerPoiAction?: (poiId: SanctuaryPoiId) => void;
  /** Invoked when user toggles Nordic Cabin roof cutaway (`[data-poi-roof-toggle]`). Falls back to `store.toggleRoofCutaway()`. */
  readonly onToggleRoofCutaway?: () => void;
  /** Invoked when user cycles Nordic Cabin 3-stage hearth (`[data-poi-hearth-toggle]`). Falls back to `store.cycleHearthStage()`. */
  readonly onCycleHearth?: () => void;
  /** Invoked when user selects drink `0..5` on the Vending Machine POI. Falls back to `store.setState({ vendingDrinkIndex })`. */
  readonly onSelectDrink?: (drinkIndex: number) => void;
  /** Invoked when user rings Suzu bell & draws an Omikuji slip on Inari Shrine. Falls back to `store.drawOmikuji()`. */
  readonly onDrawOmikuji?: () => void;
}

export interface DioramaCard {
  update(): void;
  dispose(): void;
}

// Crisp minimalist inline SVG icons (1.8px optical stroke, currentColor)
const SVG_CLOSE =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

const SVG_ROOF_LIFT =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 4l9 6.5"/><path d="M6 14.5v5.5h12v-5.5"/><path d="M12 14v-3.5M9.5 12.5 12 10l2.5 2.5"/></svg>';

const SVG_ROOF_CLOSE =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5 12 5l9 6.5"/><path d="M5.5 10.5V20h13v-9.5"/><path d="M10 20v-5h4v5"/></svg>';

const SVG_HEARTH =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5c2.2 2.8 5 5.4 5 9.2a5 5 0 0 1-10 0c0-2.1 1-4.1 2.2-5.4.3 1.5 1.1 2.3 1.9 2.6-.4-2.2-.1-4.4.9-6.4Z"/></svg>';

const SVG_EXTERNAL =
  '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';

const SVG_POI_ACTION: Readonly<Record<SanctuaryPoiId, string>> = {
  nordic_cabin: SVG_ROOF_LIFT,
  torii:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 6.5h17M5.5 10h13M8 6.5V20M16 6.5V20M12 6.5V10"/></svg>',
  vending:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="3.5" width="12" height="17" rx="2"/><path d="M9 8h6M9 11.5h6M9 16h3.5"/></svg>',
  tea_pavilion:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v3"/><path d="M7.5 11.5a4.5 4.5 0 0 1 9 0v1.5h-9v-1.5Z"/><path d="M12 13v4"/><path d="M10.2 17h3.6l-.6 4h-2.4l-.6-4Z"/></svg>',
  shishi_koi:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13.5 19.5 7"/><path d="M12 10.5V19"/><path d="M4.5 18.5c2-1.2 4-1.2 6 0s4 1.2 6 0 3.5-1.2 5 0"/></svg>',
  inari_shrine:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="11.5" r="5.5"/><path d="M9 11.5h6M12 3.5v2.5M12 17v3.5"/></svg>',
  onsen:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 11.5c0-1.5 1-2.2 1-3.8S8.5 5.5 8.5 4M12 11.5c0-1.5 1-2.2 1-3.8S12 5.5 12 4M15.5 11.5c0-1.5 1-2.2 1-3.8S15.5 5.5 15.5 4"/><path d="M4 16.5c2 1.8 4.6 2.5 8 2.5s6-.7 8-2.5"/></svg>',
};

function isTypingTarget(target: EventTarget | null): boolean {
  if (!target || typeof HTMLElement === 'undefined') return false;
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
}

function setAttrIfChanged(el: Element, name: string, value: string): void {
  if (el.getAttribute(name) !== value) {
    el.setAttribute(name, value);
  }
}

function setTextIfChanged(el: Node, value: string): void {
  if (el.textContent !== value) {
    el.textContent = value;
  }
}

function getHearthStageText(stage: HearthStage, lang: Lang): string {
  if (stage === 2) return t('cabin.hearth.stage2', lang);
  if (stage === 1) return t('cabin.hearth.stage1', lang);
  return t('cabin.hearth.stage0', lang);
}

/**
 * Sleek Docked Editorial Inspect Card (`#diorama-card`) & Desktop Landmark Hover Hint (`#poi-hover-pill`).
 *
 * - Bottom-right docked on Desktop (`>= 768px`) and compact sheet above the dock on Mobile (`< 768px`)
 * - Hidden cleanly when `activePoiId === null` or Borderless Cinema (`uiHidden === true`)
 * - Exposes tactile controls tailored to each of the 7 Kyoto/Nordic Sanctuary POIs
 * - Strictly dirty-checked so idle frames emit 0 DOM mutations per second
 */
export function createDioramaCard(options: DioramaCardOptions): DioramaCard {
  const { store } = options;

  if (typeof document === 'undefined') {
    return {
      update: () => {},
      dispose: () => {},
    };
  }

  let mountRoot = options.container ?? document.getElementById('cinema-hud-root');
  let createdRoot = false;
  if (!mountRoot) {
    mountRoot = document.createElement('div');
    mountRoot.id = 'cinema-hud-root';
    const host = document.getElementById('cabin-main') ?? document.body;
    host.appendChild(mountRoot);
    createdRoot = true;
  }

  // Clean up any prior instances owned by dioramaCard only.
  document.getElementById('diorama-card')?.remove();
  document.getElementById('poi-hover-pill')?.remove();

  // --------------------------------------------------------------------------
  // 1. Subtle Desktop Hover Hint Pill (#poi-hover-pill)
  // --------------------------------------------------------------------------
  const hoverPill = document.createElement('div');
  hoverPill.id = 'poi-hover-pill';
  hoverPill.className = 'poi-hover-pill is-hidden';
  hoverPill.setAttribute('aria-hidden', 'true');

  const hoverDot = document.createElement('span');
  hoverDot.className = 'poi-hover-pill__dot';

  const hoverTitleEl = document.createElement('span');
  hoverTitleEl.className = 'poi-hover-pill__title';

  const hoverCueEl = document.createElement('span');
  hoverCueEl.className = 'poi-hover-pill__cue';

  hoverPill.append(hoverDot, hoverTitleEl, hoverCueEl);

  // --------------------------------------------------------------------------
  // 2. Docked Editorial Inspect Card (#diorama-card)
  // --------------------------------------------------------------------------
  const card = document.createElement('section');
  card.id = 'diorama-card';
  card.className = 'diorama-card is-hidden';
  card.setAttribute('role', 'region');
  card.setAttribute('aria-labelledby', 'diorama-card-title');
  card.setAttribute('aria-hidden', 'true');
  if ('inert' in card) {
    (card as HTMLElement & { inert: boolean }).inert = true;
  }

  const accentRule = document.createElement('div');
  accentRule.className = 'diorama-card__accent';
  accentRule.setAttribute('aria-hidden', 'true');

  // Header
  const header = document.createElement('header');
  header.className = 'diorama-card__header';

  const headingGroup = document.createElement('div');
  headingGroup.className = 'diorama-card__heading';

  const subtitleEl = document.createElement('p');
  subtitleEl.className = 'diorama-card__subtitle';

  const titleEl = document.createElement('h2');
  titleEl.id = 'diorama-card-title';
  titleEl.className = 'diorama-card__title';

  headingGroup.append(subtitleEl, titleEl);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'diorama-card__close';
  closeBtn.setAttribute('data-poi-close', '');
  closeBtn.innerHTML = SVG_CLOSE;

  header.append(headingGroup, closeBtn);

  // Scrollable body (protects landscape phones and compact sheets)
  const body = document.createElement('div');
  body.className = 'diorama-card__body';

  const descriptionEl = document.createElement('p');
  descriptionEl.className = 'diorama-card__description';

  // --- Sub-panel A: Nordic Cabin (Roof Cutaway + 3-Stage Hearth + 4 ChillPark Portals) ---
  const cabinPanel = document.createElement('div');
  cabinPanel.className = 'diorama-panel diorama-panel--cabin';
  cabinPanel.hidden = true;

  const cabinControlsRow = document.createElement('div');
  cabinControlsRow.className = 'diorama-cabin-controls';

  const roofBtn = document.createElement('button');
  roofBtn.type = 'button';
  roofBtn.className = 'diorama-toggle-btn diorama-roof-btn';
  roofBtn.setAttribute('data-poi-roof-toggle', '');
  const roofIconEl = document.createElement('span');
  roofIconEl.className = 'diorama-btn__icon';
  const roofLabelEl = document.createElement('span');
  roofLabelEl.className = 'diorama-btn__label';
  roofBtn.append(roofIconEl, roofLabelEl);

  const hearthBtn = document.createElement('button');
  hearthBtn.type = 'button';
  hearthBtn.className = 'diorama-toggle-btn diorama-hearth-btn';
  hearthBtn.setAttribute('data-poi-hearth-toggle', '');
  const hearthIconEl = document.createElement('span');
  hearthIconEl.className = 'diorama-btn__icon';
  hearthIconEl.innerHTML = SVG_HEARTH;
  const hearthLabelWrap = document.createElement('span');
  hearthLabelWrap.className = 'diorama-hearth__text';
  const hearthTitleEl = document.createElement('span');
  hearthTitleEl.className = 'diorama-hearth__name';
  const hearthStageEl = document.createElement('span');
  hearthStageEl.className = 'diorama-hearth__stage';
  hearthLabelWrap.append(hearthTitleEl, hearthStageEl);
  const hearthPips = document.createElement('span');
  hearthPips.className = 'diorama-hearth__pips';
  hearthPips.setAttribute('aria-hidden', 'true');
  const hearthPipEls: HTMLSpanElement[] = [];
  for (let i = 0; i < 3; i++) {
    const pip = document.createElement('span');
    pip.className = 'diorama-hearth__pip';
    hearthPips.appendChild(pip);
    hearthPipEls.push(pip);
  }
  hearthBtn.append(hearthIconEl, hearthLabelWrap, hearthPips);

  cabinControlsRow.append(roofBtn, hearthBtn);

  const portalsSection = document.createElement('div');
  portalsSection.className = 'diorama-portals';

  const portalsHeadingEl = document.createElement('p');
  portalsHeadingEl.className = 'diorama-portals__heading';

  const portalsGrid = document.createElement('div');
  portalsGrid.className = 'diorama-portals__grid';

  const portalLinks: { el: HTMLAnchorElement; labelEl: HTMLSpanElement; portal: (typeof CHILLPARK_PORTALS)[number] }[] = [];
  for (const portal of CHILLPARK_PORTALS) {
    const link = document.createElement('a');
    link.className = 'diorama-portal-pill';
    link.href = portal.url;
    link.setAttribute('data-portal-id', portal.id);

    const labelSpan = document.createElement('span');
    labelSpan.className = 'diorama-portal-pill__label';

    const arrowSpan = document.createElement('span');
    arrowSpan.className = 'diorama-portal-pill__arrow';
    arrowSpan.innerHTML = SVG_EXTERNAL;

    link.append(labelSpan, arrowSpan);
    portalsGrid.appendChild(link);
    portalLinks.push({ el: link, labelEl: labelSpan, portal });
  }

  portalsSection.append(portalsHeadingEl, portalsGrid);
  cabinPanel.append(cabinControlsRow, portalsSection);

  // --- Sub-panel B: Vending Machine (6 Interactive Drinks Selector) ---
  const vendingPanel = document.createElement('div');
  vendingPanel.className = 'diorama-panel diorama-panel--vending';
  vendingPanel.hidden = true;

  const vendingSpotlight = document.createElement('div');
  vendingSpotlight.className = 'diorama-vending__spotlight';

  const vendingCan = document.createElement('span');
  vendingCan.className = 'diorama-vending__can';
  vendingCan.setAttribute('aria-hidden', 'true');

  const vendingInfo = document.createElement('div');
  vendingInfo.className = 'diorama-vending__info';

  const vendingTopRow = document.createElement('div');
  vendingTopRow.className = 'diorama-vending__top';

  const vendingTempBadge = document.createElement('span');
  vendingTempBadge.className = 'diorama-vending__temp';

  const vendingNameEl = document.createElement('span');
  vendingNameEl.className = 'diorama-vending__name';

  const vendingPriceEl = document.createElement('span');
  vendingPriceEl.className = 'diorama-vending__price';

  vendingTopRow.append(vendingTempBadge, vendingNameEl, vendingPriceEl);

  const vendingNoteEl = document.createElement('p');
  vendingNoteEl.className = 'diorama-vending__note';

  vendingInfo.append(vendingTopRow, vendingNoteEl);
  vendingSpotlight.append(vendingCan, vendingInfo);

  const vendingGrid = document.createElement('div');
  vendingGrid.className = 'diorama-vending__grid';
  vendingGrid.setAttribute('role', 'group');

  const drinkButtons: {
    btn: HTMLButtonElement;
    nameEl: HTMLSpanElement;
    priceEl: HTMLSpanElement;
    index: number;
  }[] = [];

  for (let i = 0; i < VENDING_DRINKS.length; i++) {
    const drink = VENDING_DRINKS[i]!;
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `diorama-drink-chip diorama-drink-chip--${drink.temp}`;
    chip.setAttribute('data-vending-drink-index', String(i));
    chip.style.setProperty('--drink-can', drink.canHex);

    const tempDot = document.createElement('span');
    tempDot.className = 'diorama-drink-chip__dot';
    tempDot.setAttribute('aria-hidden', 'true');

    const nameEl = document.createElement('span');
    nameEl.className = 'diorama-drink-chip__name';

    const priceEl = document.createElement('span');
    priceEl.className = 'diorama-drink-chip__price';
    priceEl.textContent = `¥${drink.priceYen}`;

    chip.append(tempDot, nameEl, priceEl);
    vendingGrid.appendChild(chip);
    drinkButtons.push({ btn: chip, nameEl, priceEl, index: i });
  }

  vendingPanel.append(vendingSpotlight, vendingGrid);

  // --- Sub-panel C: Inari Shrine Omikuji Slip ---
  const omikujiPanel = document.createElement('div');
  omikujiPanel.className = 'diorama-omikuji';
  omikujiPanel.setAttribute('aria-live', 'polite');
  omikujiPanel.hidden = true;

  const omikujiHead = document.createElement('div');
  omikujiHead.className = 'diorama-omikuji__head';

  const omikujiMetaEl = document.createElement('span');
  omikujiMetaEl.className = 'diorama-omikuji__meta';

  const omikujiRankBadge = document.createElement('span');
  omikujiRankBadge.className = 'diorama-omikuji__rank';

  omikujiHead.append(omikujiMetaEl, omikujiRankBadge);

  const omikujiPoemEl = document.createElement('p');
  omikujiPoemEl.className = 'diorama-omikuji__poem';

  const omikujiMeaningEl = document.createElement('p');
  omikujiMeaningEl.className = 'diorama-omikuji__meaning';

  const omikujiLuckyEl = document.createElement('p');
  omikujiLuckyEl.className = 'diorama-omikuji__lucky';

  omikujiPanel.append(omikujiHead, omikujiPoemEl, omikujiMeaningEl, omikujiLuckyEl);

  // --- Shared Primary Action Button (`[data-poi-action]`) for Torii/Vending/Tea/Shishi/Inari/Onsen ---
  const primaryActionBtn = document.createElement('button');
  primaryActionBtn.type = 'button';
  primaryActionBtn.className = 'diorama-action-btn';
  primaryActionBtn.setAttribute('data-poi-action', '');

  const primaryActionIcon = document.createElement('span');
  primaryActionIcon.className = 'diorama-btn__icon';

  const primaryActionLabel = document.createElement('span');
  primaryActionLabel.className = 'diorama-btn__label';

  primaryActionBtn.append(primaryActionIcon, primaryActionLabel);

  body.append(
    descriptionEl,
    cabinPanel,
    vendingPanel,
    omikujiPanel,
    primaryActionBtn,
  );
  card.append(accentRule, header, body);
  mountRoot.append(hoverPill, card);

  // --------------------------------------------------------------------------
  // Callback dispatchers with clean store fallbacks
  // --------------------------------------------------------------------------
  const handleClose = (): void => {
    if (options.onClose) {
      options.onClose();
    } else {
      store.setActivePoi(null);
    }
  };

  const handleToggleRoof = (): void => {
    if (options.onToggleRoofCutaway) {
      options.onToggleRoofCutaway();
    } else {
      store.toggleRoofCutaway();
    }
  };

  const handleCycleHearth = (): void => {
    if (options.onCycleHearth) {
      options.onCycleHearth();
    } else {
      store.cycleHearthStage();
    }
  };

  const handleSelectDrink = (index: number): void => {
    const count = VENDING_DRINKS.length;
    const normalized = count > 0 ? ((Math.trunc(index) % count) + count) % count : 0;
    if (options.onSelectDrink) {
      options.onSelectDrink(normalized);
    } else {
      store.setState({ vendingDrinkIndex: normalized });
      options.onTriggerPoiAction?.('vending');
    }
  };

  const handlePrimaryAction = (): void => {
    const poiId = store.getState().activePoiId;
    if (!poiId) return;

    if (poiId === 'nordic_cabin') {
      handleToggleRoof();
      return;
    }

    if (poiId === 'vending') {
      const nextIdx = (store.getState().vendingDrinkIndex + 1) % VENDING_DRINKS.length;
      handleSelectDrink(nextIdx);
      return;
    }

    if (poiId === 'inari_shrine') {
      if (options.onDrawOmikuji) {
        options.onDrawOmikuji();
      } else {
        store.drawOmikuji();
        options.onTriggerPoiAction?.('inari_shrine');
      }
      return;
    }

    options.onTriggerPoiAction?.(poiId);
  };

  // --------------------------------------------------------------------------
  // Event Listeners
  // --------------------------------------------------------------------------
  const onCloseClick = (): void => {
    handleClose();
  };

  const onRoofClick = (): void => {
    handleToggleRoof();
  };

  const onHearthClick = (): void => {
    handleCycleHearth();
  };

  const onVendingGridClick = (event: MouseEvent): void => {
    const target = event.target as HTMLElement | null;
    const chip = target?.closest<HTMLButtonElement>('[data-vending-drink-index]');
    if (!chip) return;
    const idx = Number.parseInt(chip.getAttribute('data-vending-drink-index') ?? '', 10);
    if (!Number.isFinite(idx)) return;
    handleSelectDrink(idx);
  };

  const onPrimaryActionClick = (): void => {
    handlePrimaryAction();
  };

  const onWindowKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.repeat) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key !== 'Escape') return;
    if (isTypingTarget(event.target)) return;

    const state = store.getState();
    if (state.activePoiId !== null && !state.uiHidden) {
      event.preventDefault();
      handleClose();
    }
  };

  closeBtn.addEventListener('click', onCloseClick);
  roofBtn.addEventListener('click', onRoofClick);
  hearthBtn.addEventListener('click', onHearthClick);
  vendingGrid.addEventListener('click', onVendingGridClick);
  primaryActionBtn.addEventListener('click', onPrimaryActionClick);
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onWindowKeyDown);
  }

  // --------------------------------------------------------------------------
  // Strictly Dirty-Checked State Caches (0/s idle DOM mutations)
  // --------------------------------------------------------------------------
  let lastLang: Lang | null = null;
  let lastActivePoiId: SanctuaryPoiId | null | undefined = undefined;
  let lastRenderedHoverPoiId: SanctuaryPoiId | null = null;
  let lastRenderedHoverLang: Lang | null = null;
  let lastUiHidden: boolean | null = null;
  let lastCardVisible: boolean | null = null;
  let lastHoverVisible: boolean | null = null;
  let lastRoofCutaway: boolean | null = null;
  let lastHearthStage: HearthStage | null = null;
  let lastVendingDrinkIndex: number | null = null;
  let lastActiveOmikujiIndex: number | null | undefined = undefined;

  const update = (): void => {
    const state = store.getState();
    const lang = state.lang;
    const langChanged = lastLang !== lang;
    const poiId = state.activePoiId;
    const poiChanged = lastActivePoiId !== poiId;
    const uiHidden = Boolean(state.uiHidden);
    const uiHiddenChanged = lastUiHidden !== uiHidden;

    if (langChanged) {
      lastLang = lang;
      const closeAria = t('poi.card.closeAria', lang);
      setAttrIfChanged(closeBtn, 'aria-label', closeAria);
      setAttrIfChanged(closeBtn, 'title', `${t('poi.card.close', lang)} (Esc)`);

      setTextIfChanged(portalsHeadingEl, t('cabin.portals.heading', lang));
      for (const item of portalLinks) {
        setTextIfChanged(
          item.labelEl,
          lang === 'zh' ? item.portal.labelZh : item.portal.labelEn,
        );
      }

      setTextIfChanged(hearthTitleEl, t('cabin.hearth.label', lang));
      setAttrIfChanged(vendingGrid, 'aria-label', t('poi.vending.subtitle', lang));

      for (const item of drinkButtons) {
        const drink = VENDING_DRINKS[item.index]!;
        const drinkName = lang === 'zh' ? drink.nameZh : drink.nameEn;
        setTextIfChanged(item.nameEl, drinkName);
        const tempLabel = t(
          drink.temp === 'hot' ? 'vending.temp.hot' : 'vending.temp.cold',
          lang,
        );
        setAttrIfChanged(
          item.btn,
          'aria-label',
          `${drinkName} · ${tempLabel} · ¥${drink.priceYen}`,
        );
      }

      setTextIfChanged(hoverCueEl, t('poi.hint.click', lang));
    }

    // Card visibility (hidden when activePoiId === null or uiHidden === true)
    const cardVisible = poiId !== null && !uiHidden;
    if (lastCardVisible !== cardVisible) {
      lastCardVisible = cardVisible;
      card.classList.toggle('is-hidden', !cardVisible);
      setAttrIfChanged(card, 'aria-hidden', cardVisible ? 'false' : 'true');
      if ('inert' in card) {
        (card as HTMLElement & { inert: boolean }).inert = !cardVisible;
      }
      if (cardVisible) {
        body.scrollTop = 0;
      }
    }

    // Desktop Hover Hint Pill (only when hovering a 3D POI, card closed, HUD visible)
    const hoveredPoi = state.hoveredPoiId;
    const hoverVisible = hoveredPoi !== null && poiId === null && !uiHidden;
    if (lastHoverVisible !== hoverVisible) {
      lastHoverVisible = hoverVisible;
      hoverPill.classList.toggle('is-hidden', !hoverVisible);
      setAttrIfChanged(hoverPill, 'aria-hidden', hoverVisible ? 'false' : 'true');
    }
    if (
      hoverVisible &&
      (lastRenderedHoverPoiId !== hoveredPoi || lastRenderedHoverLang !== lang)
    ) {
      const hoveredSpec = SANCTUARY_POIS_BY_ID[hoveredPoi];
      const hoveredCopy = getPoiCardCopy(hoveredPoi, lang);
      hoverPill.style.setProperty('--poi-accent', hoveredSpec.accentHex);
      setTextIfChanged(hoverTitleEl, hoveredCopy.title);
      lastRenderedHoverPoiId = hoveredPoi;
      lastRenderedHoverLang = lang;
    }
    lastUiHidden = uiHidden;

    // Active POI Header, Description, Accent & Panel Visibility
    if (poiChanged || langChanged) {
      if (poiId !== null) {
        const spec = SANCTUARY_POIS_BY_ID[poiId];
        const copy = getPoiCardCopy(poiId, lang);

        setAttrIfChanged(card, 'data-poi-id', poiId);
        card.style.setProperty('--poi-accent', spec.accentHex);
        setTextIfChanged(subtitleEl, copy.subtitle);
        setTextIfChanged(titleEl, copy.title);
        setTextIfChanged(descriptionEl, copy.description);

        const isCabin = poiId === 'nordic_cabin';
        const isVending = poiId === 'vending';
        const isInari = poiId === 'inari_shrine';

        cabinPanel.hidden = !isCabin;
        vendingPanel.hidden = !isVending;
        primaryActionBtn.hidden = isCabin;

        if (!isCabin) {
          if (poiChanged) {
            primaryActionIcon.innerHTML = SVG_POI_ACTION[poiId];
          }
          if (isVending) {
            setTextIfChanged(primaryActionLabel, t('vending.nextDrink', lang));
          } else if (isInari) {
            const hasDrawn = state.activeOmikujiIndex !== null;
            setTextIfChanged(
              primaryActionLabel,
              hasDrawn ? t('omikuji.redraw', lang) : copy.action,
            );
          } else {
            setTextIfChanged(primaryActionLabel, copy.action);
          }
        }
      } else if (poiChanged) {
        card.removeAttribute('data-poi-id');
      }
      lastActivePoiId = poiId;
    }

    // Nordic Cabin Controls (dirty-checked)
    const roofCutaway = Boolean(state.roofCutaway);
    if (lastRoofCutaway !== roofCutaway || langChanged) {
      if (lastRoofCutaway !== roofCutaway) {
        roofIconEl.innerHTML = roofCutaway ? SVG_ROOF_CLOSE : SVG_ROOF_LIFT;
        roofBtn.classList.toggle('is-active', roofCutaway);
        setAttrIfChanged(roofBtn, 'aria-pressed', roofCutaway ? 'true' : 'false');
      }
      lastRoofCutaway = roofCutaway;
      const roofLabel = t(
        roofCutaway ? 'cabin.cutaway.close' : 'cabin.cutaway.open',
        lang,
      );
      setTextIfChanged(roofLabelEl, roofLabel);
      setAttrIfChanged(roofBtn, 'aria-label', roofLabel);
    }

    const hearthStage = state.hearthStage;
    if (lastHearthStage !== hearthStage || langChanged) {
      if (lastHearthStage !== hearthStage) {
        hearthBtn.classList.toggle('is-active', hearthStage > 0);
        setAttrIfChanged(hearthBtn, 'data-hearth-stage', String(hearthStage));
        const litCount = hearthStage === 2 ? 3 : hearthStage === 1 ? 1 : 0;
        for (let i = 0; i < hearthPipEls.length; i++) {
          hearthPipEls[i]!.classList.toggle('is-lit', i < litCount);
        }
      }
      lastHearthStage = hearthStage;
      const stageText = getHearthStageText(hearthStage, lang);
      setTextIfChanged(hearthStageEl, stageText);
      setAttrIfChanged(
        hearthBtn,
        'aria-label',
        `${t('cabin.hearth.label', lang)}: ${stageText}`,
      );
    }

    // Vending Machine 6-Drink Selector (dirty-checked)
    const drinkIndex = state.vendingDrinkIndex;
    if (lastVendingDrinkIndex !== drinkIndex || langChanged) {
      const drink = VENDING_DRINKS[drinkIndex] ?? VENDING_DRINKS[0];
      if (drink) {
        vendingSpotlight.style.setProperty('--drink-can', drink.canHex);
        vendingSpotlight.style.setProperty('--drink-accent', drink.accentHex);
        setTextIfChanged(vendingCan, drink.icon);
        const isHot = drink.temp === 'hot';
        vendingTempBadge.classList.toggle('is-hot', isHot);
        vendingTempBadge.classList.toggle('is-cold', !isHot);
        setTextIfChanged(
          vendingTempBadge,
          t(isHot ? 'vending.temp.hot' : 'vending.temp.cold', lang),
        );
        setTextIfChanged(vendingNameEl, lang === 'zh' ? drink.nameZh : drink.nameEn);
        setTextIfChanged(vendingPriceEl, `¥${drink.priceYen}`);
        setTextIfChanged(vendingNoteEl, lang === 'zh' ? drink.noteZh : drink.noteEn);
      }

      if (lastVendingDrinkIndex !== drinkIndex) {
        if (lastVendingDrinkIndex !== null) {
          const prev = drinkButtons[lastVendingDrinkIndex];
          if (prev) {
            prev.btn.classList.remove('is-selected');
            setAttrIfChanged(prev.btn, 'aria-pressed', 'false');
          }
        }
        for (const item of drinkButtons) {
          const selected = item.index === drinkIndex;
          if (lastVendingDrinkIndex === null || selected) {
            item.btn.classList.toggle('is-selected', selected);
            setAttrIfChanged(item.btn, 'aria-pressed', selected ? 'true' : 'false');
          }
        }
        lastVendingDrinkIndex = drinkIndex;
      }
    }

    // Inari Shrine Omikuji Fortune Slip (dirty-checked)
    const omikujiIndex = state.activeOmikujiIndex;
    const omikujiChanged = lastActiveOmikujiIndex !== omikujiIndex;
    if (omikujiChanged || poiChanged || langChanged || uiHiddenChanged) {
      const showOmikuji = poiId === 'inari_shrine' && omikujiIndex !== null;
      if (omikujiPanel.hidden === showOmikuji) {
        omikujiPanel.hidden = !showOmikuji;
      }

      if (showOmikuji) {
        const fortune = OMIKUJI_FORTUNES[omikujiIndex] ?? OMIKUJI_FORTUNES[0];
        if (fortune) {
          omikujiPanel.style.setProperty('--omikuji-accent', fortune.accentHex);
          const slipLabel = lang === 'zh' ? fortune.slipLabelZh : fortune.slipLabelEn;
          setTextIfChanged(
            omikujiMetaEl,
            `${t('omikuji.rankPrefix', lang)} · ${slipLabel}`,
          );
          setTextIfChanged(
            omikujiRankBadge,
            lang === 'zh'
              ? fortune.rankZh
              : `${fortune.rankZh} · ${fortune.rankEn}`,
          );
          setTextIfChanged(
            omikujiPoemEl,
            lang === 'zh' ? fortune.poemZh : fortune.poemEn,
          );
          setTextIfChanged(
            omikujiMeaningEl,
            lang === 'zh' ? fortune.meaningZh : fortune.meaningEn,
          );
          const luckySpot = lang === 'zh' ? fortune.luckySpotZh : fortune.luckySpotEn;
          setTextIfChanged(
            omikujiLuckyEl,
            `${t('omikuji.luckySpot', lang)} · ${luckySpot}`,
          );
        }
      }

      if (poiId === 'inari_shrine' && (omikujiChanged || langChanged)) {
        const label =
          omikujiIndex !== null
            ? t('omikuji.redraw', lang)
            : getPoiCardCopy('inari_shrine', lang).action;
        setTextIfChanged(primaryActionLabel, label);
      }

      lastActiveOmikujiIndex = omikujiIndex;
    }
  };

  update();
  const unsubscribe = store.subscribe(update);

  const dispose = (): void => {
    unsubscribe();
    closeBtn.removeEventListener('click', onCloseClick);
    roofBtn.removeEventListener('click', onRoofClick);
    hearthBtn.removeEventListener('click', onHearthClick);
    vendingGrid.removeEventListener('click', onVendingGridClick);
    primaryActionBtn.removeEventListener('click', onPrimaryActionClick);
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', onWindowKeyDown);
    }
    hoverPill.remove();
    card.remove();
    if (createdRoot) {
      mountRoot.remove();
    }
  };

  return {
    update,
    dispose,
  };
}
