import {
  CABIN_AREAS_BY_ID,
  CABIN_LAYOUT,
  CABIN_PROPS_BY_NAME,
  worldXZToMinimapUV,
  type AreaId,
  type FloorLevel,
  type Vec2Tuple,
  type Vec3Tuple,
} from '../scene/cabinContract';
import type { CabinState, CabinStore, Lang, ViewMode } from '../state/cabinStore';

export interface GtaMinimapController {
  update(): void;
  dispose(): void;
}

interface V2MinimapExtras {
  readonly hearthStage?: 0 | 1 | 2;
  readonly atriumPendantOn?: boolean;
  readonly espressoBrewing?: boolean;
  readonly espressoCupReady?: boolean;
  readonly terraceTubOn?: boolean;
  readonly wellnessMirrorMode?: 0 | 1 | 2;
  readonly stringLightsOn?: boolean;
  readonly inspectingProp?: string | null;
}

interface ResolvedV2MinimapState {
  readonly hearthStage: 0 | 1 | 2;
  readonly atriumPendantOn: boolean;
  readonly espressoBrewing: boolean;
  readonly espressoCupReady: boolean;
  readonly terraceTubOn: boolean;
  readonly wellnessMirrorMode: 0 | 1 | 2;
  readonly stringLightsOn: boolean;
}

function readV2MinimapState(state: CabinState): ResolvedV2MinimapState {
  const ext = state as CabinState & V2MinimapExtras;
  const rawStage = ext.hearthStage;
  const hearthStage: 0 | 1 | 2 =
    rawStage === 0 || rawStage === 1 || rawStage === 2
      ? rawStage
      : state.fireplaceOn
        ? 2
        : 0;
  const rawMirror = ext.wellnessMirrorMode;
  const wellnessMirrorMode: 0 | 1 | 2 =
    rawMirror === 0 || rawMirror === 1 || rawMirror === 2 ? rawMirror : 1;

  return {
    hearthStage,
    atriumPendantOn: ext.atriumPendantOn ?? true,
    espressoBrewing: Boolean(ext.espressoBrewing),
    espressoCupReady: Boolean(ext.espressoCupReady),
    terraceTubOn: ext.terraceTubOn ?? true,
    wellnessMirrorMode,
    stringLightsOn: ext.stringLightsOn ?? true,
  };
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const MAP_W = 160;
const MAP_H = 150;
const LEVEL_SWITCH_Y = 2.3;
const STYLE_TAG_ID = 'minimap-scoped-styles';
const PLAYER_POS_EPSILON_M = 0.02;
const PLAYER_YAW_EPSILON_RAD = 0.02;

function absYawDelta(a: number, b: number): number {
  let d = Math.abs(a - b) % (Math.PI * 2);
  if (d > Math.PI) d = Math.PI * 2 - d;
  return d;
}

function computeDeviceBitmask(
  state: CabinState,
  ext: CabinState & V2MinimapExtras,
): number {
  const rawStage = ext.hearthStage;
  const hearthStage =
    rawStage === 0 || rawStage === 1 || rawStage === 2
      ? rawStage
      : state.fireplaceOn
        ? 2
        : 0;
  const rawMirror = ext.wellnessMirrorMode;
  const mirrorMode =
    rawMirror === 0 || rawMirror === 1 || rawMirror === 2 ? rawMirror : 1;

  return (
    (state.areas.living.lightOn ? 1 : 0) |
    (state.areas.study.lightOn ? 2 : 0) |
    (state.areas.wellness.lightOn ? 4 : 0) |
    (state.areas.loft.lightOn ? 8 : 0) |
    (state.areas.deck.lightOn ? 16 : 0) |
    (state.fireplaceOn ? 32 : 0) |
    (hearthStage << 6) |
    (state.vinylPlaying ? 256 : 0) |
    (ext.atriumPendantOn ?? true ? 512 : 0) |
    (ext.espressoBrewing ? 1024 : 0) |
    (ext.espressoCupReady ? 2048 : 0) |
    (state.deskLampOn ? 4096 : 0) |
    (state.bedsideLampOn ? 8192 : 0) |
    (ext.terraceTubOn ?? true ? 16384 : 0) |
    (mirrorMode << 15) |
    (state.gardenLightsOn ? 131072 : 0) |
    (ext.stringLightsOn ?? true ? 262144 : 0) |
    (state.frontDoorOpen ? 524288 : 0) |
    (state.patioDoorOpen ? 1048576 : 0) |
    (state.workoutSessionLogged ? 2097152 : 0) |
    (state.pillTakenToday ? 4194304 : 0) |
    (state.reducedMotion ? 8388608 : 0)
  );
}

let activeStyleConsumers = 0;

interface RoomCodeSpec {
  readonly zh: string;
  readonly en: string;
  readonly posXZ: Vec2Tuple;
  readonly fontSize: number;
}

const ROOM_CODE_SPECS: Readonly<Record<AreaId, RoomCodeSpec>> = {
  living: { zh: '客廳', en: 'LIV', posXZ: [-2.75, -1.65], fontSize: 8.8 },
  study: { zh: '書房', en: 'STD', posXZ: [2.15, -1.35], fontSize: 8.6 },
  wellness: { zh: '訓練', en: 'WLN', posXZ: [1.95, 1.38], fontSize: 8.0 },
  loft: { zh: '閣樓', en: 'LOFT', posXZ: [2.45, -1.35], fontSize: 8.6 },
  deck: { zh: '露台', en: 'DECK', posXZ: [0.4, 3.65], fontSize: 8.4 },
};

const TERRACE_CODE = {
  zh: '天台',
  en: 'TER',
  posXZ: [-2.9, -1.75] as Vec2Tuple,
  fontSize: 7.8,
};

const GF_AREA_IDS: readonly AreaId[] = ['living', 'study', 'wellness', 'deck'];
const ALL_AREA_IDS: readonly AreaId[] = ['living', 'study', 'wellness', 'loft', 'deck'];

function toSvgPt(x: number, z: number): [number, number] {
  const [u, v] = worldXZToMinimapUV(x, z);
  return [roundCoord(u * MAP_W), roundCoord(v * MAP_H)];
}

function roundCoord(value: number): number {
  return Math.round(value * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function pointsAttr(poly: readonly Vec2Tuple[]): string {
  return poly
    .map(([x, z]) => {
      const [sx, sy] = toSvgPt(x, z);
      return `${sx},${sy}`;
    })
    .join(' ');
}

function rectAttrsFromXZ(
  min: Vec3Tuple,
  max: Vec3Tuple,
): { x: string; y: string; width: string; height: string } {
  const [x1, y1] = toSvgPt(min[0], min[2]);
  const [x2, y2] = toSvgPt(max[0], max[2]);
  return {
    x: String(Math.min(x1, x2)),
    y: String(Math.min(y1, y2)),
    width: String(roundCoord(Math.abs(x2 - x1))),
    height: String(roundCoord(Math.abs(y2 - y1))),
  };
}

function createSvgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs?: Record<string, string | number>,
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  if (attrs) {
    for (const [key, val] of Object.entries(attrs)) {
      el.setAttribute(key, String(val));
    }
  }
  return el;
}

function injectScopedStyles(): void {
  activeStyleConsumers += 1;
  if (typeof document === 'undefined' || document.getElementById(STYLE_TAG_ID)) {
    return;
  }

  const style = document.createElement('style');
  style.id = STYLE_TAG_ID;
  style.textContent = `
.minimap-shell {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.minimap-header__actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.minimap-title {
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-secondary);
}

.minimap-level-badge {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  border: 1px solid rgba(45, 212, 191, 0.28);
  font-family: inherit;
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1.3;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition:
    background var(--duration-fast) var(--ease-glass),
    border-color var(--duration-fast) var(--ease-glass),
    color var(--duration-fast) var(--ease-glass);
}

@media (hover: hover) and (pointer: fine) {
  .minimap-level-badge:hover {
    background: rgba(45, 212, 191, 0.22);
    border-color: var(--color-cyan-400);
  }
}

.minimap-level-opt {
  opacity: 0.44;
  transition: opacity var(--duration-fast) var(--ease-glass);
}

.minimap-level-opt.is-current {
  opacity: 1;
  color: var(--color-cyan-200);
}

.minimap-shell[data-level="1"] .minimap-level-badge {
  background: rgba(245, 158, 11, 0.16);
  border-color: var(--border-rim-amber);
  color: var(--color-amber-300);
}

.minimap-shell[data-level="1"] .minimap-level-opt.is-current {
  color: var(--color-amber-200);
}

.minimap-level-sep {
  opacity: 0.35;
}

.minimap-collapse-btn {
  display: none;
  position: relative;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.06);
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.minimap-collapse-btn::after {
  content: "";
  position: absolute;
  inset: -8px;
}

.minimap-mobile-toggle {
  display: none;
  pointer-events: auto;
  position: relative;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 36px;
  padding: 0 11px;
  border-radius: var(--radius-pill);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.minimap-mobile-toggle::after {
  content: "";
  position: absolute;
  inset: -4px;
}

.minimap-mobile-toggle__dot {
  width: 6px;
  height: 6px;
  border-radius: var(--radius-pill);
  background: var(--color-cyan-400);
  box-shadow: 0 0 8px rgba(45, 212, 191, 0.85);
}

.minimap-shell[data-level="1"] .minimap-mobile-toggle__dot {
  background: var(--color-amber-400);
  box-shadow: 0 0 8px rgba(245, 158, 11, 0.85);
}

.minimap-plinth {
  fill: rgba(7, 8, 11, 0.52);
  stroke: rgba(255, 255, 255, 0.13);
  stroke-width: 0.9;
}

.minimap-grid-line {
  stroke: rgba(255, 255, 255, 0.035);
  stroke-width: 0.6;
  pointer-events: none;
}

.minimap-compass {
  fill: rgba(203, 210, 224, 0.56);
  font-family: var(--font-mono);
  font-size: 7.2px;
  font-weight: 700;
  text-anchor: middle;
  pointer-events: none;
}

.minimap-flora {
  fill: rgba(148, 163, 184, 0.06);
  stroke: rgba(255, 255, 255, 0.08);
  stroke-width: 0.5;
  pointer-events: none;
}

.minimap-footprint-bg {
  fill: rgba(11, 13, 18, 0.62);
  stroke: none;
  pointer-events: none;
}

.minimap-footprint {
  fill: none;
  stroke: rgba(255, 255, 255, 0.36);
  stroke-width: 1.3;
  pointer-events: none;
}

.minimap-furniture {
  fill: rgba(255, 255, 255, 0.045);
  stroke: rgba(255, 255, 255, 0.09);
  stroke-width: 0.55;
  pointer-events: none;
}

.minimap-room.is-lit {
  fill: rgba(245, 158, 11, 0.14);
  stroke: rgba(251, 191, 36, 0.5);
}

.minimap-room.is-lit:focus-visible {
  fill: rgba(45, 212, 191, 0.18);
  stroke: var(--color-cyan-300);
}

.minimap-room.is-active,
.minimap-room.is-lit.is-active {
  fill: rgba(45, 212, 191, 0.2);
  stroke: var(--color-cyan-400);
  stroke-width: 1.35;
}

.minimap-room:focus-visible,
.minimap-terrace:focus-visible,
.minimap-steps:focus-visible {
  outline: none;
  stroke: var(--color-cyan-300);
  stroke-width: 1.5;
}

.minimap-terrace,
.minimap-steps {
  fill: rgba(255, 255, 255, 0.035);
  stroke: rgba(255, 255, 255, 0.16);
  stroke-width: 0.85;
  cursor: pointer;
  transition: fill var(--duration-fast) var(--ease-glass);
}

@media (hover: hover) and (pointer: fine) {
  .minimap-room.is-lit:hover {
    fill: rgba(45, 212, 191, 0.18);
    stroke: var(--color-cyan-300);
  }

  .minimap-terrace:hover,
  .minimap-steps:hover {
    fill: rgba(45, 212, 191, 0.14);
    stroke: var(--color-cyan-400);
  }
}

.minimap-terrace.is-lit,
.minimap-steps.is-lit {
  fill: rgba(245, 158, 11, 0.11);
  stroke: rgba(251, 191, 36, 0.38);
}

.minimap-terrace.is-active {
  fill: rgba(45, 212, 191, 0.18);
  stroke: var(--color-cyan-400);
}

.minimap-stair-outline {
  fill: rgba(255, 255, 255, 0.03);
  stroke: rgba(255, 255, 255, 0.24);
  stroke-width: 0.8;
  pointer-events: none;
}

.minimap-stair-tread {
  stroke: rgba(255, 255, 255, 0.22);
  stroke-width: 0.65;
  pointer-events: none;
}

.minimap-stair-arrow {
  fill: none;
  stroke: rgba(94, 234, 212, 0.65);
  stroke-width: 0.9;
  stroke-linecap: round;
  stroke-linejoin: round;
  pointer-events: none;
}

.minimap-door-mask {
  stroke: #0b0d12;
  stroke-width: 2.3;
  stroke-linecap: butt;
  pointer-events: none;
}

.minimap-doorway {
  stroke: rgba(94, 234, 212, 0.72);
  stroke-width: 1.25;
  stroke-linecap: round;
  pointer-events: none;
  transition: stroke var(--duration-fast) var(--ease-glass);
}

.minimap-doorway.is-open {
  stroke: var(--color-amber-300);
  stroke-dasharray: 2.2 1.6;
}

.minimap-loft-hint {
  fill: none;
  stroke: rgba(255, 255, 255, 0.2);
  stroke-width: 0.8;
  stroke-dasharray: 2.4 2.2;
  pointer-events: none;
}

.minimap-room-code {
  font-family: var(--font-sans);
  font-weight: 700;
  letter-spacing: 0.02em;
  text-anchor: middle;
  dominant-baseline: central;
  fill: rgba(245, 246, 248, 0.88);
  pointer-events: none;
  transition: fill var(--duration-fast) var(--ease-glass);
}

.minimap-room-code.is-highlighted {
  fill: #ffffff;
}

.minimap-level-layer {
  transition: opacity var(--duration-fast) var(--ease-glass);
}

.minimap-level-layer.is-hidden {
  display: none;
}

.minimap-level-layer.is-underlay {
  opacity: 0.28;
}

.minimap-level-layer.is-underlay .minimap-room-code,
.minimap-level-layer.is-underlay .minimap-pip-group {
  opacity: 0;
}

.minimap-hearth-halo {
  fill: url(#minimap-ember-glow);
  opacity: 0;
  pointer-events: none;
  transform-box: fill-box;
  transform-origin: center;
}

.minimap-hearth-halo.is-on {
  opacity: 0.92;
  animation: minimapHearthPulse 2.2s ease-in-out infinite;
}

.minimap-hearth-halo.is-embers {
  opacity: 0.56;
  animation: minimapHearthPulse 3.4s ease-in-out infinite;
}

.minimap-hearth-dot {
  fill: rgba(148, 163, 184, 0.28);
  pointer-events: none;
  transition: fill var(--duration-fast) var(--ease-glass);
}

.minimap-hearth-dot.is-on {
  fill: var(--color-amber-400);
  stroke: #fffbeb;
  stroke-width: 0.7;
}

.minimap-hearth-dot.is-embers {
  fill: #ea580c;
  stroke: rgba(253, 230, 138, 0.65);
  stroke-width: 0.55;
}

.minimap-pendant-halo,
.minimap-espresso-halo {
  fill: url(#minimap-bollard-glow);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--duration-base) var(--ease-glass);
}

.minimap-pendant-halo.is-on {
  opacity: 0.88;
}

.minimap-espresso-halo.is-ready {
  opacity: 0.72;
}

.minimap-espresso-halo.is-brewing {
  opacity: 0.96;
  animation: minimapHearthPulse 1.4s ease-in-out infinite;
}

.minimap-pendant-dot,
.minimap-espresso-dot {
  fill: rgba(148, 163, 184, 0.26);
  pointer-events: none;
  transition: fill var(--duration-fast) var(--ease-glass);
}

.minimap-pendant-dot.is-on {
  fill: var(--color-amber-200);
  stroke: rgba(255, 251, 235, 0.75);
  stroke-width: 0.45;
}

.minimap-espresso-dot.is-ready {
  fill: #f59e0b;
}

.minimap-espresso-dot.is-brewing {
  fill: #fde68a;
  stroke: #f59e0b;
  stroke-width: 0.55;
}

.minimap-clock-dot {
  fill: rgba(251, 191, 36, 0.68);
  pointer-events: none;
}

.minimap-mirror-halo {
  fill: none;
  stroke: transparent;
  stroke-width: 4.2;
  stroke-linecap: round;
  opacity: 0;
  pointer-events: none;
  transition:
    opacity var(--duration-fast) var(--ease-glass),
    stroke var(--duration-fast) var(--ease-glass);
}

.minimap-mirror-halo.is-warm {
  stroke: rgba(251, 191, 36, 0.42);
  opacity: 1;
}

.minimap-mirror-halo.is-daylight {
  stroke: rgba(125, 211, 252, 0.46);
  opacity: 1;
}

.minimap-mirror-bar {
  stroke: rgba(148, 163, 184, 0.32);
  stroke-width: 1.5;
  stroke-linecap: round;
  pointer-events: none;
  transition: stroke var(--duration-fast) var(--ease-glass);
}

.minimap-mirror-bar.is-warm {
  stroke: #fde68a;
}

.minimap-mirror-bar.is-daylight {
  stroke: #bae6fd;
}

.minimap-string-arc {
  fill: none;
  stroke: rgba(148, 163, 184, 0.16);
  stroke-width: 0.75;
  stroke-dasharray: 1.8 1.8;
  pointer-events: none;
  transition: stroke var(--duration-base) var(--ease-glass);
}

.minimap-string-arc.is-on {
  stroke: rgba(251, 191, 36, 0.56);
}

.minimap-string-bulb {
  fill: rgba(148, 163, 184, 0.26);
  pointer-events: none;
  transition: fill var(--duration-base) var(--ease-glass);
}

.minimap-string-bulb.is-on {
  fill: #fde68a;
}

.minimap-tub-halo {
  fill: url(#minimap-cyan-glow);
  opacity: 0;
  pointer-events: none;
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity var(--duration-base) var(--ease-glass);
}

.minimap-tub-halo.is-on {
  opacity: 0.92;
  animation: minimapHearthPulse 2.8s ease-in-out infinite;
}

.minimap-tub-ring {
  fill: rgba(120, 82, 48, 0.45);
  stroke: rgba(217, 160, 102, 0.52);
  stroke-width: 1;
  pointer-events: none;
  transition: stroke var(--duration-fast) var(--ease-glass);
}

.minimap-tub-ring.is-on {
  stroke: rgba(251, 191, 36, 0.85);
}

.minimap-tub-water {
  fill: rgba(100, 116, 139, 0.35);
  pointer-events: none;
  transition: fill var(--duration-fast) var(--ease-glass);
}

.minimap-tub-water.is-on {
  fill: rgba(94, 234, 212, 0.85);
}

.minimap-hub-halo {
  fill: url(#minimap-cyan-glow);
  opacity: 0.58;
  pointer-events: none;
  transition: opacity var(--duration-fast) var(--ease-glass);
}

.minimap-hub-halo.is-boosted {
  opacity: 0.95;
}

.minimap-hub-dot {
  fill: var(--color-cyan-400);
  stroke: rgba(204, 251, 241, 0.9);
  stroke-width: 0.65;
  pointer-events: none;
}

.minimap-lamp-dot {
  fill: rgba(148, 163, 184, 0.22);
  pointer-events: none;
  transition: fill var(--duration-fast) var(--ease-glass);
}

.minimap-lamp-dot.is-on {
  fill: var(--color-amber-300);
}

.minimap-bollard-ring {
  fill: url(#minimap-bollard-glow);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--duration-base) var(--ease-glass);
}

.minimap-bollard-ring.is-on {
  opacity: 0.9;
}

.minimap-bollard-dot {
  fill: rgba(148, 163, 184, 0.3);
  pointer-events: none;
  transition: fill var(--duration-base) var(--ease-glass);
}

.minimap-bollard-dot.is-on {
  fill: var(--color-amber-200);
}

.minimap-player-group {
  pointer-events: none;
  transition: opacity var(--duration-fast) var(--ease-glass);
}

.minimap-player-group.is-other-floor {
  opacity: 0.42;
}

.minimap-player-group.is-overview {
  opacity: 0.56;
}

.minimap-player-group.is-overview .minimap-player-cone {
  fill: url(#minimap-fov-cyan);
}

.minimap-player-group.is-overview .minimap-player-dot {
  fill: rgba(45, 212, 191, 0.88);
  stroke: rgba(255, 255, 255, 0.78);
  stroke-width: 1.1;
}

.minimap-player-group.is-overview .minimap-player-pulse {
  display: none;
}

.minimap-player-group.is-overview .minimap-player-arrow {
  fill: rgba(204, 251, 241, 0.92);
}

.minimap-player-cone {
  fill: url(#minimap-fov-amber);
}

.minimap-player-pulse {
  fill: none;
  stroke: rgba(251, 191, 36, 0.65);
  stroke-width: 0.9;
  animation: minimapPlayerPing 2.4s ease-out infinite;
}

.minimap-player-arrow {
  fill: #fffbeb;
}

.minimap-shell[data-reduced-motion="true"] .minimap-hearth-halo.is-on,
.minimap-shell[data-reduced-motion="true"] .minimap-hearth-halo.is-embers,
.minimap-shell[data-reduced-motion="true"] .minimap-espresso-halo.is-brewing,
.minimap-shell[data-reduced-motion="true"] .minimap-tub-halo.is-on,
.minimap-shell[data-reduced-motion="true"] .minimap-player-pulse {
  animation: none;
}

@keyframes minimapHearthPulse {
  0%,
  100% {
    opacity: 0.68;
    transform: scale(0.92);
  }
  50% {
    opacity: 1;
    transform: scale(1.16);
  }
}

@keyframes minimapPlayerPing {
  0% {
    r: 3.6;
    opacity: 0.85;
  }
  100% {
    r: 9.5;
    opacity: 0;
  }
}

.minimap-touch-rooms {
  display: none;
  align-items: center;
  gap: 5px;
  margin-top: 6px;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-x;
}

.minimap-touch-rooms::-webkit-scrollbar {
  display: none;
}

.minimap-touch-room {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  min-width: 44px;
  min-height: 44px;
  padding: 0 10px;
  border-radius: var(--radius-pill);
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  scroll-snap-align: start;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition:
    transform 100ms ease-out,
    background var(--duration-fast) var(--ease-glass),
    border-color var(--duration-fast) var(--ease-glass),
    color var(--duration-fast) var(--ease-glass);
}

.minimap-touch-room:active {
  transform: scale(0.96);
}

.minimap-touch-room.is-lit {
  border-color: rgba(251, 191, 36, 0.36);
  color: var(--text-primary);
}

.minimap-touch-room.is-active {
  background: rgba(45, 212, 191, 0.18);
  border-color: var(--color-cyan-400);
  color: var(--color-cyan-200);
}

@media (max-width: 767px) {
  .minimap-shell .minimap-box {
    display: none;
  }

  .minimap-shell.is-mobile-expanded .minimap-box {
    display: block;
    width: 196px;
    height: auto;
    padding: 8px;
  }

  .minimap-shell.is-mobile-expanded .minimap-svg {
    height: 148px;
  }

  .minimap-shell.is-mobile-expanded .minimap-collapse-btn {
    display: inline-flex;
  }

  .minimap-shell .minimap-mobile-toggle {
    display: inline-flex;
  }

  .minimap-shell.is-mobile-expanded .minimap-mobile-toggle {
    display: none;
  }

  body.has-open-card .minimap-box,
  body.has-open-card .minimap-mobile-toggle,
  body.is-mobile-sheet-open .minimap-box,
  body.is-mobile-sheet-open .minimap-mobile-toggle {
    pointer-events: none;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }

  body.is-mobile-sheet-open .minimap-shell {
    opacity: 0;
    pointer-events: none;
  }
}

@media (pointer: coarse) {
  .minimap-mobile-toggle {
    min-height: 40px;
    min-width: 56px;
    padding: 0 12px;
  }

  .minimap-level-badge {
    min-height: 28px;
    padding: 2px 8px;
  }

  .minimap-level-badge::after {
    content: "";
    position: absolute;
    inset: -8px;
  }

  .minimap-collapse-btn {
    width: 28px;
    height: 28px;
    font-size: 14px;
  }
}

@media (max-width: 767px) and (pointer: coarse) {
  .minimap-shell.is-mobile-expanded .minimap-touch-rooms {
    display: flex;
  }
}

@media (max-height: 500px) and (pointer: coarse) {
  .minimap-shell.is-mobile-expanded .minimap-svg {
    height: 118px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .minimap-hearth-halo.is-on,
  .minimap-hearth-halo.is-embers,
  .minimap-espresso-halo.is-brewing,
  .minimap-tub-halo.is-on,
  .minimap-player-pulse {
    animation: none !important;
  }
}
`;
  document.head.appendChild(style);
}

function releaseScopedStyles(): void {
  activeStyleConsumers = Math.max(0, activeStyleConsumers - 1);
  if (activeStyleConsumers === 0 && typeof document !== 'undefined') {
    document.getElementById(STYLE_TAG_ID)?.remove();
  }
}

function getHeaderTitle(lang: Lang): string {
  return lang === 'zh' ? '平面雷達' : 'RADAR';
}

function getAreaAriaLabel(areaId: AreaId, lang: Lang): string {
  const area = CABIN_AREAS_BY_ID[areaId];
  return lang === 'zh'
    ? `前往 ${area.labelZh}（${area.labelEn}）`
    : `Jump to ${area.labelEn}`;
}

function getAreaTooltip(areaId: AreaId): string {
  const area = CABIN_AREAS_BY_ID[areaId];
  return `${area.labelEn} · ${area.labelZh}`;
}

function getLevelToggleAriaLabel(level: FloorLevel, lang: Lang): string {
  if (lang === 'zh') {
    return level === 0
      ? '切換平面圖樓層（目前：GF 地下，點擊查看 L2 閣樓）'
      : '切換平面圖樓層（目前：L2 閣樓，點擊查看 GF 地下）';
  }
  return level === 0
    ? 'Switch floorplan level (current: GF, activate for L2 Loft)'
    : 'Switch floorplan level (current: L2 Loft, activate for GF)';
}

function getMobileToggleAriaLabel(expanded: boolean, level: FloorLevel, lang: Lang): string {
  const lvl = level === 0 ? 'GF' : 'L2';
  if (lang === 'zh') {
    return expanded ? `收合平面雷達 (${lvl})` : `展開平面雷達 (${lvl})`;
  }
  return expanded ? `Collapse cabin radar (${lvl})` : `Open cabin radar (${lvl})`;
}

/**
 * Creates and mounts the GTA-style corner architectural mini-floorplan radar HUD inside `#minimap-root`.
 */
export function createGtaMinimap(
  store: CabinStore,
  onSelectArea: (areaId: AreaId, enter?: boolean) => void,
): GtaMinimapController {
  if (typeof document === 'undefined') {
    return {
      update() {},
      dispose() {},
    };
  }

  const root = document.getElementById('minimap-root');
  if (!root) {
    return {
      update() {},
      dispose() {},
    };
  }

  injectScopedStyles();
  root.innerHTML = '';

  const initialState = store.getState();

  const shell = document.createElement('div');
  shell.className = 'minimap-shell';
  shell.setAttribute('data-level', '0');
  shell.setAttribute('data-mode', initialState.viewMode);
  shell.setAttribute('data-reduced-motion', String(initialState.reducedMotion));

  const box = document.createElement('div');
  box.className = 'minimap-box hud-glass';
  box.setAttribute('role', 'region');
  box.setAttribute(
    'aria-label',
    initialState.lang === 'zh' ? '小屋平面雷達' : 'Cabin floorplan radar',
  );

  // Header
  const header = document.createElement('div');
  header.className = 'minimap-header';

  const titleEl = document.createElement('span');
  titleEl.className = 'minimap-title';
  titleEl.textContent = getHeaderTitle(initialState.lang);

  const headerActions = document.createElement('div');
  headerActions.className = 'minimap-header__actions';

  const levelBtn = document.createElement('button');
  levelBtn.type = 'button';
  levelBtn.className = 'minimap-level-badge';
  levelBtn.setAttribute('aria-pressed', 'false');

  const gfSpan = document.createElement('span');
  gfSpan.className = 'minimap-level-opt is-current';
  gfSpan.textContent = 'GF';

  const levelSep = document.createElement('span');
  levelSep.className = 'minimap-level-sep';
  levelSep.setAttribute('aria-hidden', 'true');
  levelSep.textContent = '/';

  const l2Span = document.createElement('span');
  l2Span.className = 'minimap-level-opt';
  l2Span.textContent = 'L2';

  levelBtn.append(gfSpan, levelSep, l2Span);

  const collapseBtn = document.createElement('button');
  collapseBtn.type = 'button';
  collapseBtn.className = 'minimap-collapse-btn';
  collapseBtn.textContent = '×';

  headerActions.append(levelBtn, collapseBtn);
  header.append(titleEl, headerActions);

  // Mobile toggle button (<768px collapsed state)
  const mobileToggleBtn = document.createElement('button');
  mobileToggleBtn.type = 'button';
  mobileToggleBtn.className = 'minimap-mobile-toggle hud-glass';
  mobileToggleBtn.setAttribute('aria-expanded', 'false');

  const toggleIcon = createSvgEl('svg', {
    viewBox: '0 0 16 16',
    width: 14,
    height: 14,
    fill: 'none',
    'aria-hidden': 'true',
  });
  toggleIcon.append(
    createSvgEl('circle', {
      cx: 8,
      cy: 8,
      r: 6,
      stroke: 'currentColor',
      'stroke-width': 1.25,
      opacity: 0.72,
    }),
    createSvgEl('circle', {
      cx: 8,
      cy: 8,
      r: 2.8,
      stroke: 'currentColor',
      'stroke-width': 1,
      opacity: 0.45,
    }),
    createSvgEl('path', {
      d: 'M8 8L12.4 4.4',
      stroke: '#2dd4bf',
      'stroke-width': 1.4,
      'stroke-linecap': 'round',
    }),
  );

  const mobileToggleDot = document.createElement('span');
  mobileToggleDot.className = 'minimap-mobile-toggle__dot';
  mobileToggleDot.setAttribute('aria-hidden', 'true');

  const mobileToggleLabel = document.createElement('span');
  mobileToggleLabel.textContent = 'GF';

  mobileToggleBtn.append(toggleIcon, mobileToggleDot, mobileToggleLabel);

  // SVG Blueprint
  const svg = createSvgEl('svg', {
    class: 'minimap-svg',
    viewBox: '-4 -4 168 158',
    preserveAspectRatio: 'xMidYMid meet',
    role: 'img',
    'aria-label':
      initialState.lang === 'zh' ? '小屋雙層互動平面圖' : 'Interactive 2-level cabin floorplan',
  });

  // Gradients
  const defs = createSvgEl('defs');

  const fovAmberGrad = createSvgEl('linearGradient', {
    id: 'minimap-fov-amber',
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 26,
    gradientUnits: 'userSpaceOnUse',
  });
  fovAmberGrad.append(
    createSvgEl('stop', { offset: '0%', 'stop-color': '#fbbf24', 'stop-opacity': 0.5 }),
    createSvgEl('stop', { offset: '100%', 'stop-color': '#f59e0b', 'stop-opacity': 0.02 }),
  );

  const fovCyanGrad = createSvgEl('linearGradient', {
    id: 'minimap-fov-cyan',
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 24,
    gradientUnits: 'userSpaceOnUse',
  });
  fovCyanGrad.append(
    createSvgEl('stop', { offset: '0%', 'stop-color': '#2dd4bf', 'stop-opacity': 0.36 }),
    createSvgEl('stop', { offset: '100%', 'stop-color': '#2dd4bf', 'stop-opacity': 0.02 }),
  );

  const emberGlowGrad = createSvgEl('radialGradient', {
    id: 'minimap-ember-glow',
    cx: '50%',
    cy: '50%',
    r: '50%',
  });
  emberGlowGrad.append(
    createSvgEl('stop', { offset: '0%', 'stop-color': '#fffbeb', 'stop-opacity': 1 }),
    createSvgEl('stop', { offset: '38%', 'stop-color': '#f59e0b', 'stop-opacity': 0.72 }),
    createSvgEl('stop', { offset: '100%', 'stop-color': '#f97316', 'stop-opacity': 0 }),
  );

  const bollardGlowGrad = createSvgEl('radialGradient', {
    id: 'minimap-bollard-glow',
    cx: '50%',
    cy: '50%',
    r: '50%',
  });
  bollardGlowGrad.append(
    createSvgEl('stop', { offset: '0%', 'stop-color': '#fde68a', 'stop-opacity': 0.78 }),
    createSvgEl('stop', { offset: '45%', 'stop-color': '#f59e0b', 'stop-opacity': 0.25 }),
    createSvgEl('stop', { offset: '100%', 'stop-color': '#f59e0b', 'stop-opacity': 0 }),
  );

  const cyanGlowGrad = createSvgEl('radialGradient', {
    id: 'minimap-cyan-glow',
    cx: '50%',
    cy: '50%',
    r: '50%',
  });
  cyanGlowGrad.append(
    createSvgEl('stop', { offset: '0%', 'stop-color': '#5eead4', 'stop-opacity': 0.85 }),
    createSvgEl('stop', { offset: '100%', 'stop-color': '#2dd4bf', 'stop-opacity': 0 }),
  );

  const radarWashGrad = createSvgEl('radialGradient', {
    id: 'minimap-radar-wash',
    cx: '50%',
    cy: '50%',
    r: '54%',
  });
  radarWashGrad.append(
    createSvgEl('stop', { offset: '0%', 'stop-color': '#2dd4bf', 'stop-opacity': 1 }),
    createSvgEl('stop', { offset: '62%', 'stop-color': '#2dd4bf', 'stop-opacity': 0.34 }),
    createSvgEl('stop', { offset: '100%', 'stop-color': '#2dd4bf', 'stop-opacity': 0 }),
  );

  defs.append(
    fovAmberGrad,
    fovCyanGrad,
    emberGlowGrad,
    bollardGlowGrad,
    cyanGlowGrad,
    radarWashGrad,
  );
  svg.appendChild(defs);

  // Layer 1: Plinth & Architectural Site Context
  const siteGroup = createSvgEl('g', { class: 'minimap-site-layer' });
  const minimapSpec = CABIN_LAYOUT.minimap;
  const arch = CABIN_LAYOUT.architecture;

  siteGroup.appendChild(
    createSvgEl('polygon', {
      class: 'minimap-plinth',
      points: pointsAttr(minimapSpec.plinthPolygon),
    }),
  );

  // Subtle precision cyan radar wash across instrument base
  siteGroup.appendChild(
    createSvgEl('circle', {
      cx: MAP_W / 2,
      cy: MAP_H / 2,
      r: roundCoord(Math.max(MAP_W, MAP_H) * 0.56),
      fill: 'url(#minimap-radar-wash)',
      opacity: 0.05,
      'pointer-events': 'none',
    }),
  );

  // Subtle architectural grid lines
  for (const gx of [-4, 0, 4]) {
    const [sx] = toSvgPt(gx, 0);
    siteGroup.appendChild(
      createSvgEl('line', {
        class: 'minimap-grid-line',
        x1: sx,
        y1: 0,
        x2: sx,
        y2: MAP_H,
      }),
    );
  }
  for (const gz of [-4, 0, 4]) {
    const [, sy] = toSvgPt(0, gz);
    siteGroup.appendChild(
      createSvgEl('line', {
        class: 'minimap-grid-line',
        x1: 0,
        y1: sy,
        x2: MAP_W,
        y2: sy,
      }),
    );
  }

  // North indicator
  const northText = createSvgEl('text', {
    class: 'minimap-compass',
    x: MAP_W / 2,
    y: 8,
  });
  northText.textContent = 'N';
  siteGroup.appendChild(northText);

  // Perimeter trees & shrubs for grounded architectural context
  for (const tree of arch.trees) {
    const [tx, ty] = toSvgPt(tree.position[0], tree.position[2]);
    siteGroup.appendChild(
      createSvgEl('circle', {
        class: 'minimap-flora',
        cx: tx,
        cy: ty,
        r: roundCoord(tree.crownRadius * 5.2),
      }),
    );
  }
  for (const shrub of arch.shrubs) {
    const [sx, sy] = toSvgPt(shrub.position[0], shrub.position[2]);
    siteGroup.appendChild(
      createSvgEl('circle', {
        class: 'minimap-flora',
        cx: sx,
        cy: sy,
        r: roundCoord(shrub.radius * 5.5),
      }),
    );
  }

  // Garden bollard uplight indicators around deck & yard
  const bollardEls: Array<{ ring: SVGCircleElement; dot: SVGCircleElement }> = [];
  for (const bollard of arch.gardenBollards) {
    const [bx, by] = toSvgPt(bollard.position[0], bollard.position[2]);
    const ring = createSvgEl('circle', {
      class: 'minimap-bollard-ring',
      cx: bx,
      cy: by,
      r: 6.2,
    });
    const dot = createSvgEl('circle', {
      class: 'minimap-bollard-dot',
      cx: bx,
      cy: by,
      r: 1.4,
    });
    siteGroup.append(ring, dot);
    bollardEls.push({ ring, dot });
  }

  svg.appendChild(siteGroup);

  const roomPolygons = {} as Record<AreaId, SVGPolygonElement>;
  const roomLabels = {} as Record<AreaId, SVGTextElement>;
  const cleanups: Array<() => void> = [];

  const bindAreaInteractions = (
    el: SVGElement,
    areaId: AreaId,
    isPrimaryRoom: boolean,
  ): void => {
    el.setAttribute('data-area', areaId);
    if (isPrimaryRoom) {
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', getAreaAriaLabel(areaId, initialState.lang));
      const titleNode = createSvgEl('title');
      titleNode.textContent = getAreaTooltip(areaId);
      el.appendChild(titleNode);
    }

    const onPointerDown = (ev: PointerEvent): void => {
      ev.stopPropagation();
    };
    const onClick = (ev: MouseEvent): void => {
      ev.stopPropagation();
      if (mobileExpanded && typeof window !== 'undefined' && window.innerWidth < 768) {
        mobileExpanded = false;
        syncFromStore();
      }
      onSelectArea(areaId, true);
    };
    const onKeyDown = (ev: KeyboardEvent): void => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        ev.stopPropagation();
        if (mobileExpanded && typeof window !== 'undefined' && window.innerWidth < 768) {
          mobileExpanded = false;
          syncFromStore();
        }
        onSelectArea(areaId, true);
      }
    };

    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('click', onClick);
    if (isPrimaryRoom) {
      el.addEventListener('keydown', onKeyDown);
    }

    cleanups.push(() => {
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('click', onClick);
      if (isPrimaryRoom) {
        el.removeEventListener('keydown', onKeyDown);
      }
    });
  };

  // Layer 2: Ground Floor (GF, level 0)
  const gfGroup = createSvgEl('g', {
    class: 'minimap-level-layer',
    'data-level': '0',
  });

  // Deck & Front Stone Steps
  const deckPolygon = createSvgEl('polygon', {
    class: 'minimap-room',
    points: pointsAttr(minimapSpec.roomPolygons.deck.polygon),
  });
  bindAreaInteractions(deckPolygon, 'deck', true);
  roomPolygons.deck = deckPolygon;
  gfGroup.appendChild(deckPolygon);

  const stepsPolygon = createSvgEl('polygon', {
    class: 'minimap-steps',
    points: pointsAttr(minimapSpec.roomPolygons.deck.stepsPolygon),
  });
  bindAreaInteractions(stepsPolygon, 'deck', false);
  gfGroup.appendChild(stepsPolygon);

  for (const step of arch.floors.frontStoneSteps) {
    if (step.id === 'step_apron') continue;
    const [x1, y1] = toSvgPt(step.box.min[0], step.box.max[2]);
    const [x2] = toSvgPt(step.box.max[0], step.box.max[2]);
    gfGroup.appendChild(
      createSvgEl('line', {
        x1,
        y1,
        x2,
        y2: y1,
        stroke: 'rgba(255, 255, 255, 0.16)',
        'stroke-width': 0.65,
        'pointer-events': 'none',
      }),
    );
  }

  // Cabin Exterior Backing Fill (below room fills)
  const cabinFootprintAttrs = rectAttrsFromXZ(
    arch.floors.groundCabin.box.min,
    arch.floors.groundCabin.box.max,
  );
  gfGroup.appendChild(
    createSvgEl('rect', {
      class: 'minimap-footprint-bg',
      ...cabinFootprintAttrs,
    }),
  );

  // GF Interior Rooms (Living, Study, Wellness)
  const livingPolygon = createSvgEl('polygon', {
    class: 'minimap-room',
    points: pointsAttr(minimapSpec.roomPolygons.living.polygon),
  });
  bindAreaInteractions(livingPolygon, 'living', true);
  roomPolygons.living = livingPolygon;

  const studyPolygon = createSvgEl('polygon', {
    class: 'minimap-room',
    points: pointsAttr(minimapSpec.roomPolygons.study.polygon),
  });
  bindAreaInteractions(studyPolygon, 'study', true);
  roomPolygons.study = studyPolygon;

  const wellnessPolygon = createSvgEl('polygon', {
    class: 'minimap-room',
    points: pointsAttr(minimapSpec.roomPolygons.wellness.polygon),
  });
  bindAreaInteractions(wellnessPolygon, 'wellness', true);
  roomPolygons.wellness = wellnessPolygon;

  gfGroup.append(livingPolygon, studyPolygon, wellnessPolygon);

  // Subtle GF Furniture Footprints
  for (const furn of arch.furnitureFootprints) {
    if (furn.areaId === 'loft') continue;
    gfGroup.appendChild(
      createSvgEl('rect', {
        class: 'minimap-furniture',
        ...rectAttrsFromXZ(furn.min, furn.max),
        rx: 0.7,
      }),
    );
  }

  // Cabin Exterior Footprint Envelope (above room polygons, cut cleanly by doorway masks)
  gfGroup.appendChild(
    createSvgEl('rect', {
      class: 'minimap-footprint',
      ...cabinFootprintAttrs,
    }),
  );

  // Chimney Hearth Silhouette
  gfGroup.appendChild(
    createSvgEl('rect', {
      ...rectAttrsFromXZ(arch.chimney.hearthBaseBox.min, arch.chimney.hearthBaseBox.max),
      fill: 'rgba(30, 34, 44, 0.9)',
      stroke: 'rgba(255, 255, 255, 0.25)',
      'stroke-width': 0.7,
      'pointer-events': 'none',
    }),
  );

  // L-Turn Stair Symbol
  gfGroup.appendChild(
    createSvgEl('polygon', {
      class: 'minimap-stair-outline',
      points: pointsAttr(minimapSpec.stairPolygon),
    }),
  );
  for (const tread of arch.stairs.treads) {
    if (tread.leg === 1) {
      const [tx, ty1] = toSvgPt(tread.min[0], tread.min[2]);
      const [, ty2] = toSvgPt(tread.min[0], tread.max[2]);
      gfGroup.appendChild(
        createSvgEl('line', {
          class: 'minimap-stair-tread',
          x1: tx,
          y1: ty1,
          x2: tx,
          y2: ty2,
        }),
      );
    } else {
      const [tx1, ty] = toSvgPt(tread.min[0], tread.min[2]);
      const [tx2] = toSvgPt(tread.max[0], tread.min[2]);
      gfGroup.appendChild(
        createSvgEl('line', {
          class: 'minimap-stair-tread',
          x1: tx1,
          y1: ty,
          x2: tx2,
          y2: ty,
        }),
      );
    }
  }
  const [stairArrowX, stairArrowY1] = toSvgPt(-0.12, 0.6);
  const [, stairArrowY2] = toSvgPt(-0.12, -1.25);
  gfGroup.appendChild(
    createSvgEl('path', {
      class: 'minimap-stair-arrow',
      d: `M${stairArrowX} ${stairArrowY1} L${stairArrowX} ${stairArrowY2} M${roundCoord(
        stairArrowX - 2.3,
      )} ${roundCoord(stairArrowY2 + 2.6)} L${stairArrowX} ${stairArrowY2} L${roundCoord(
        stairArrowX + 2.3,
      )} ${roundCoord(stairArrowY2 + 2.6)}`,
    }),
  );

  // Subtle Upper Mezzanine Overlook Dashed Hint on GF
  gfGroup.appendChild(
    createSvgEl('polygon', {
      class: 'minimap-loft-hint',
      points: pointsAttr(minimapSpec.roomPolygons.loft.polygon),
    }),
  );

  // GF Doorway Markers
  let frontDoorLine: SVGLineElement | null = null;
  let patioDoorLine: SVGLineElement | null = null;
  for (const door of minimapSpec.doorwaySegments) {
    if (door.floorLevel !== 0) continue;
    const [dx1, dy1] = toSvgPt(door.start[0], door.start[1]);
    const [dx2, dy2] = toSvgPt(door.end[0], door.end[1]);
    gfGroup.appendChild(
      createSvgEl('line', {
        class: 'minimap-door-mask',
        x1: dx1,
        y1: dy1,
        x2: dx2,
        y2: dy2,
      }),
    );
    const doorLine = createSvgEl('line', {
      class: 'minimap-doorway',
      x1: dx1,
      y1: dy1,
      x2: dx2,
      y2: dy2,
      'data-door': door.id,
    });
    gfGroup.appendChild(doorLine);
    if (door.id === 'Door_Front_Entry') frontDoorLine = doorLine;
    if (door.id === 'Door_Patio_Sliding') patioDoorLine = doorLine;
  }

  // GF Room Codes
  for (const areaId of GF_AREA_IDS) {
    const spec = ROOM_CODE_SPECS[areaId];
    const [lx, ly] = toSvgPt(spec.posXZ[0], spec.posXZ[1]);
    const labelEl = createSvgEl('text', {
      class: 'minimap-room-code',
      x: lx,
      y: ly,
      'font-size': spec.fontSize,
    });
    labelEl.textContent = initialState.lang === 'zh' ? spec.zh : spec.en;
    roomLabels[areaId] = labelEl;
    gfGroup.appendChild(labelEl);
  }

  // GF Live Status Pips
  const gfPips = createSvgEl('g', { class: 'minimap-pip-group' });

  // Living: pulsing warm hearth ember dot + vinyl indicator
  const fireplacePos = CABIN_PROPS_BY_NAME.Prop_Fireplace.position;
  const [hearthX, hearthY] = toSvgPt(fireplacePos[0], fireplacePos[2]);
  const hearthHalo = createSvgEl('circle', {
    class: 'minimap-hearth-halo',
    cx: hearthX,
    cy: hearthY,
    r: 6.5,
  });
  const hearthDot = createSvgEl('circle', {
    class: 'minimap-hearth-dot',
    cx: hearthX,
    cy: hearthY,
    r: 2.1,
  });

  const vinylPos = CABIN_PROPS_BY_NAME.Prop_Vinyl_Player.position;
  const [vinylX, vinylY] = toSvgPt(vinylPos[0], vinylPos[2]);
  const vinylDot = createSvgEl('circle', {
    class: 'minimap-lamp-dot',
    cx: vinylX,
    cy: vinylY,
    r: 1.5,
  });

  // Living v2: Atrium Pendant glow + Espresso Bar brew/warm dot
  const pendantPos = CABIN_PROPS_BY_NAME.Prop_Atrium_Pendant.position;
  const [pendantX, pendantY] = toSvgPt(pendantPos[0], pendantPos[2]);
  const pendantHalo = createSvgEl('circle', {
    class: 'minimap-pendant-halo',
    cx: pendantX,
    cy: pendantY,
    r: 5.8,
  });
  const pendantDot = createSvgEl('circle', {
    class: 'minimap-pendant-dot',
    cx: pendantX,
    cy: pendantY,
    r: 1.65,
  });

  const espressoPos = CABIN_PROPS_BY_NAME.Prop_Espresso_Bar.position;
  const [espressoX, espressoY] = toSvgPt(espressoPos[0], espressoPos[2]);
  const espressoHalo = createSvgEl('circle', {
    class: 'minimap-espresso-halo',
    cx: espressoX,
    cy: espressoY,
    r: 4.8,
  });
  const espressoDot = createSvgEl('circle', {
    class: 'minimap-espresso-dot',
    cx: espressoX,
    cy: espressoY,
    r: 1.55,
  });

  // Study: crisp cyan PC hub + amber desk lamp + HK wall clock dot
  const studyPcPos = CABIN_PROPS_BY_NAME.Prop_Study_PC.position;
  const [studyHubX, studyHubY] = toSvgPt(studyPcPos[0], studyPcPos[2]);
  const studyHubHalo = createSvgEl('circle', {
    class: 'minimap-hub-halo',
    cx: studyHubX,
    cy: studyHubY,
    r: 4.8,
  });
  const studyHubDot = createSvgEl('circle', {
    class: 'minimap-hub-dot',
    cx: studyHubX,
    cy: studyHubY,
    r: 1.8,
  });

  const deskLampPos = CABIN_PROPS_BY_NAME.Prop_Desk_Lamp.position;
  const [deskLampX, deskLampY] = toSvgPt(deskLampPos[0], deskLampPos[2]);
  const deskLampDot = createSvgEl('circle', {
    class: 'minimap-lamp-dot',
    cx: deskLampX,
    cy: deskLampY,
    r: 1.5,
  });

  const clockPos = CABIN_PROPS_BY_NAME.Prop_Wall_Clock.position;
  const [clockX, clockY] = toSvgPt(clockPos[0], clockPos[2]);
  const wallClockDot = createSvgEl('circle', {
    class: 'minimap-clock-dot',
    cx: clockX,
    cy: clockY,
    r: 1.2,
  });

  // Wellness: crisp cyan workout hub + Backlit Halo Mirror bar along north wall
  const [wellHubX, wellHubY] = toSvgPt(3.55, 1.35);
  const wellnessHubHalo = createSvgEl('circle', {
    class: 'minimap-hub-halo',
    cx: wellHubX,
    cy: wellHubY,
    r: 4.6,
  });
  const wellnessHubDot = createSvgEl('circle', {
    class: 'minimap-hub-dot',
    cx: wellHubX,
    cy: wellHubY,
    r: 1.75,
  });

  const mirrorPos = CABIN_PROPS_BY_NAME.Prop_Wellness_Mirror.position;
  const [mirrorX1, mirrorY] = toSvgPt(mirrorPos[0] - 0.55, mirrorPos[2] + 0.08);
  const [mirrorX2] = toSvgPt(mirrorPos[0] + 0.55, mirrorPos[2] + 0.08);
  const mirrorHalo = createSvgEl('line', {
    class: 'minimap-mirror-halo',
    x1: mirrorX1,
    y1: mirrorY,
    x2: mirrorX2,
    y2: mirrorY,
  });
  const mirrorBar = createSvgEl('line', {
    class: 'minimap-mirror-bar',
    x1: mirrorX1,
    y1: mirrorY,
    x2: mirrorX2,
    y2: mirrorY,
  });

  // Deck: weather station cyan pip + Edison String Lights festoon bulbs along deck overhang
  const weatherPos = CABIN_PROPS_BY_NAME.Prop_Weather_Station.position;
  const [wxX, wxY] = toSvgPt(weatherPos[0], weatherPos[2]);
  const weatherDot = createSvgEl('circle', {
    class: 'minimap-hub-dot',
    cx: wxX,
    cy: wxY,
    r: 1.6,
  });

  const stringWaypoints: readonly Vec2Tuple[] = [
    [-4.3, 2.55],
    [-2.4, 2.68],
    [-0.4, 2.72],
    [1.6, 2.68],
    [3.6, 2.62],
    [5.05, 3.15],
    [5.15, 4.35],
  ];
  const stringArc = createSvgEl('polyline', {
    class: 'minimap-string-arc',
    points: pointsAttr(stringWaypoints),
  });
  const stringBulbEls: SVGCircleElement[] = [];
  for (const [bx, bz] of stringWaypoints) {
    const [sx, sy] = toSvgPt(bx, bz);
    const bulb = createSvgEl('circle', {
      class: 'minimap-string-bulb',
      cx: sx,
      cy: sy,
      r: 1.15,
    });
    stringBulbEls.push(bulb);
  }

  gfPips.append(
    hearthHalo,
    hearthDot,
    vinylDot,
    pendantHalo,
    pendantDot,
    espressoHalo,
    espressoDot,
    studyHubHalo,
    studyHubDot,
    deskLampDot,
    wallClockDot,
    mirrorHalo,
    mirrorBar,
    wellnessHubHalo,
    wellnessHubDot,
    weatherDot,
    stringArc,
    ...stringBulbEls,
  );
  gfGroup.appendChild(gfPips);

  // Layer 3: Loft Level (L2, level 1)
  const l2Group = createSvgEl('g', {
    class: 'minimap-level-layer is-hidden',
    'data-level': '1',
  });

  // Upper Roof Terrace
  const terracePolygon = createSvgEl('polygon', {
    class: 'minimap-terrace',
    points: pointsAttr(minimapSpec.roomPolygons.loft.terracePolygon),
  });
  bindAreaInteractions(terracePolygon, 'loft', false);
  l2Group.appendChild(terracePolygon);

  // Terrace planter box
  l2Group.appendChild(
    createSvgEl('rect', {
      class: 'minimap-furniture',
      ...rectAttrsFromXZ(
        arch.floors.upperRoofTerrace.planterBox.min,
        arch.floors.upperRoofTerrace.planterBox.max,
      ),
    }),
  );

  // Loft Bedroom Mezzanine (primary interactive polygon for 'loft')
  const loftPolygon = createSvgEl('polygon', {
    class: 'minimap-room',
    points: pointsAttr(minimapSpec.roomPolygons.loft.polygon),
  });
  bindAreaInteractions(loftPolygon, 'loft', true);
  roomPolygons.loft = loftPolygon;
  l2Group.appendChild(loftPolygon);

  // Loft Furniture Footprints (bed, nightstands, console, terrace chair)
  for (const furn of arch.furnitureFootprints) {
    if (furn.areaId !== 'loft') continue;
    l2Group.appendChild(
      createSvgEl('rect', {
        class: 'minimap-furniture',
        ...rectAttrsFromXZ(furn.min, furn.max),
        rx: 0.7,
      }),
    );
  }

  // Stairwell Void Cutout on L2
  l2Group.appendChild(
    createSvgEl('rect', {
      ...rectAttrsFromXZ(
        arch.floors.loftMezzanine.stairwellCutout.min,
        arch.floors.loftMezzanine.stairwellCutout.max,
      ),
      fill: 'rgba(7, 8, 11, 0.72)',
      stroke: 'rgba(94, 234, 212, 0.42)',
      'stroke-width': 0.8,
      'stroke-dasharray': '2 1.6',
      'pointer-events': 'none',
    }),
  );

  // L2 Doorway (Portal_Loft_RoofTerrace)
  for (const door of minimapSpec.doorwaySegments) {
    if (door.floorLevel !== 1) continue;
    const [dx1, dy1] = toSvgPt(door.start[0], door.start[1]);
    const [dx2, dy2] = toSvgPt(door.end[0], door.end[1]);
    l2Group.appendChild(
      createSvgEl('line', {
        class: 'minimap-door-mask',
        x1: dx1,
        y1: dy1,
        x2: dx2,
        y2: dy2,
      }),
    );
    l2Group.appendChild(
      createSvgEl('line', {
        class: 'minimap-doorway',
        x1: dx1,
        y1: dy1,
        x2: dx2,
        y2: dy2,
        'data-door': door.id,
      }),
    );
  }

  // L2 Labels (Terrace + Loft)
  const [terX, terY] = toSvgPt(TERRACE_CODE.posXZ[0], TERRACE_CODE.posXZ[1]);
  const terraceLabel = createSvgEl('text', {
    class: 'minimap-room-code',
    x: terX,
    y: terY,
    'font-size': TERRACE_CODE.fontSize,
  });
  terraceLabel.textContent = initialState.lang === 'zh' ? TERRACE_CODE.zh : TERRACE_CODE.en;
  l2Group.appendChild(terraceLabel);

  const loftSpec = ROOM_CODE_SPECS.loft;
  const [loftLabelX, loftLabelY] = toSvgPt(loftSpec.posXZ[0], loftSpec.posXZ[1]);
  const loftLabel = createSvgEl('text', {
    class: 'minimap-room-code',
    x: loftLabelX,
    y: loftLabelY,
    'font-size': loftSpec.fontSize,
  });
  loftLabel.textContent = initialState.lang === 'zh' ? loftSpec.zh : loftSpec.en;
  roomLabels.loft = loftLabel;
  l2Group.appendChild(loftLabel);

  // L2 Live Status Pips (PillBox cyan hub + Bedside warm lamp)
  const l2Pips = createSvgEl('g', { class: 'minimap-pip-group' });
  const pillPos = CABIN_PROPS_BY_NAME.Prop_Pill_Box.position;
  const [pillX, pillY] = toSvgPt(pillPos[0], pillPos[2]);
  const loftHubHalo = createSvgEl('circle', {
    class: 'minimap-hub-halo',
    cx: pillX,
    cy: pillY,
    r: 4.8,
  });
  const loftHubDot = createSvgEl('circle', {
    class: 'minimap-hub-dot',
    cx: pillX,
    cy: pillY,
    r: 1.8,
  });

  const bedsidePos = CABIN_PROPS_BY_NAME.Prop_Bedside_Lamp.position;
  const [bedX, bedY] = toSvgPt(bedsidePos[0], bedsidePos[2]);
  const bedsideLampDot = createSvgEl('circle', {
    class: 'minimap-lamp-dot',
    cx: bedX,
    cy: bedY,
    r: 1.6,
  });

  // L2 NW Roof Terrace: Steaming Hinoki Soaking Tub indicator
  const tubPos = CABIN_PROPS_BY_NAME.Prop_Terrace_Tub.position;
  const [tubX, tubY] = toSvgPt(tubPos[0], tubPos[2]);
  const terraceTubHalo = createSvgEl('circle', {
    class: 'minimap-tub-halo',
    cx: tubX,
    cy: tubY,
    r: 7.4,
  });
  const terraceTubRing = createSvgEl('circle', {
    class: 'minimap-tub-ring',
    cx: tubX,
    cy: tubY,
    r: 3.6,
  });
  const terraceTubWater = createSvgEl('circle', {
    class: 'minimap-tub-water',
    cx: tubX,
    cy: tubY,
    r: 2.3,
  });

  l2Pips.append(
    loftHubHalo,
    loftHubDot,
    bedsideLampDot,
    terraceTubHalo,
    terraceTubRing,
    terraceTubWater,
  );
  l2Group.appendChild(l2Pips);

  // Layer 4: Live GTA Player Marker & Directional FOV Cone (Topmost)
  const playerGroup = createSvgEl('g', {
    class: 'minimap-player-group is-overview',
  });
  const playerCone = createSvgEl('path', {
    class: 'minimap-player-cone',
    d: 'M 0 0 L -11.5 23 A 25.8 25.8 0 0 0 11.5 23 Z',
  });
  const playerPulse = createSvgEl('circle', {
    class: 'minimap-player-pulse',
    cx: 0,
    cy: 0,
    r: 6,
  });
  const playerDot = createSvgEl('circle', {
    class: 'minimap-player-dot',
    cx: 0,
    cy: 0,
    r: 3.3,
  });
  const playerArrow = createSvgEl('polygon', {
    class: 'minimap-player-arrow',
    points: '0,5.6 -2,2.4 2,2.4',
  });
  playerGroup.append(playerCone, playerPulse, playerDot, playerArrow);

  // Touch-friendly >=44px room buttons inside expanded mobile floorplan popover
  const touchRoomsWrap = document.createElement('div');
  touchRoomsWrap.className = 'minimap-touch-rooms';
  touchRoomsWrap.setAttribute('role', 'group');
  touchRoomsWrap.setAttribute(
    'aria-label',
    initialState.lang === 'zh' ? '房間快速跳轉' : 'Quick room jump',
  );
  const touchRoomBtns = {} as Record<AreaId, HTMLButtonElement>;

  for (const areaId of ALL_AREA_IDS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'minimap-touch-room';
    btn.dataset.minimapRoom = areaId;
    const spec = ROOM_CODE_SPECS[areaId];
    btn.textContent = initialState.lang === 'zh' ? spec.zh : spec.en;
    btn.setAttribute('aria-label', getAreaAriaLabel(areaId, initialState.lang));

    const onBtnPointerDown = (ev: PointerEvent): void => {
      ev.stopPropagation();
    };
    const onBtnClick = (ev: MouseEvent): void => {
      ev.stopPropagation();
      if (mobileExpanded) {
        mobileExpanded = false;
        syncFromStore();
      }
      onSelectArea(areaId, true);
    };
    btn.addEventListener('pointerdown', onBtnPointerDown);
    btn.addEventListener('click', onBtnClick);
    cleanups.push(() => {
      btn.removeEventListener('pointerdown', onBtnPointerDown);
      btn.removeEventListener('click', onBtnClick);
    });

    touchRoomBtns[areaId] = btn;
    touchRoomsWrap.appendChild(btn);
  }

  svg.append(gfGroup, l2Group, playerGroup);
  box.append(header, svg, touchRoomsWrap);
  shell.append(box, mobileToggleBtn);
  root.appendChild(shell);

  // Internal View State (auto-switched on stair climb / area jump, manually toggleable)
  let currentLevel: FloorLevel =
    initialState.playerPos[1] >= LEVEL_SWITCH_Y ||
    initialState.activeAreaId === 'loft' ||
    initialState.openCardAreaId === 'loft'
      ? 1
      : 0;
  let mobileExpanded = false;

  // Edge-detection trackers for smooth auto-level switching without fighting manual inspection
  let prevAboveStair = initialState.playerPos[1] >= LEVEL_SWITCH_Y;
  let prevFocusArea: AreaId | null =
    initialState.openCardAreaId ?? initialState.activeAreaId;
  let prevViewMode: ViewMode = initialState.viewMode;

  // Render caches to avoid unnecessary SVG/DOM mutations at 60fps
  let hasPlayerPose = false;
  let lastPlayerX = Number.NaN;
  let lastPlayerZ = Number.NaN;
  let lastPlayerYaw = Number.NaN;
  let lastPlayerTransform = '';
  let lastPlayerModeKey = '';
  let lastTransformLevel: FloorLevel | null = null;
  let lastTransformViewMode: ViewMode | null = null;
  let lastLang: Lang | null = null;
  let lastRenderedLevel: FloorLevel | null = null;
  let hasVisualState = false;
  let lastDeviceMask = -1;
  let lastVisualActiveArea: AreaId | null = null;
  let lastVisualPortalProp: CabinState['portalModalProp'] = null;
  let lastMobileExpanded: boolean | null = null;
  let lastMobileLevel: FloorLevel | null = null;
  let lastMobileLang: Lang | null = null;

  const applyPlayerTransform = (
    px: number,
    py: number,
    pz: number,
    pyaw: number,
    viewMode: ViewMode,
    level: FloorLevel,
    poseMoved: boolean,
    modeChanged: boolean,
  ): void => {
    if (poseMoved) {
      hasPlayerPose = true;
      lastPlayerX = px;
      lastPlayerZ = pz;
      lastPlayerYaw = pyaw;

      const [uRaw, vRaw] = worldXZToMinimapUV(px, pz);
      const sx = Math.round(clamp(uRaw, 0.02, 0.98) * MAP_W * 10) / 10;
      const sy = Math.round(clamp(vRaw, 0.02, 0.98) * MAP_H * 10) / 10;
      const yawDeg = Math.round(((-pyaw * 180) / Math.PI) * 10) / 10;

      const transformStr = `translate(${sx} ${sy}) rotate(${yawDeg})`;
      if (transformStr !== lastPlayerTransform) {
        lastPlayerTransform = transformStr;
        playerGroup.setAttribute('transform', transformStr);
      }
    }

    if (modeChanged) {
      lastTransformLevel = level;
      lastTransformViewMode = viewMode;
      const playerFloor: FloorLevel = py >= LEVEL_SWITCH_Y ? 1 : 0;
      const isOverview = viewMode !== 'interior';
      const isOtherFloor = !isOverview && playerFloor !== level;
      const modeKey = `${isOverview ? 1 : 0}:${isOtherFloor ? 1 : 0}`;
      if (modeKey !== lastPlayerModeKey) {
        lastPlayerModeKey = modeKey;
        playerGroup.classList.toggle('is-overview', isOverview);
        playerGroup.classList.toggle('is-other-floor', isOtherFloor);
      }
    }
  };

  const applyLevelLayers = (level: FloorLevel, lang: Lang): void => {
    shell.setAttribute('data-level', String(level));
    levelBtn.setAttribute('aria-pressed', String(level === 1));
    levelBtn.setAttribute('aria-label', getLevelToggleAriaLabel(level, lang));
    gfSpan.classList.toggle('is-current', level === 0);
    l2Span.classList.toggle('is-current', level === 1);
    mobileToggleLabel.textContent = level === 0 ? 'GF' : 'L2';

    if (level === 0) {
      gfGroup.classList.remove('is-underlay');
      l2Group.classList.add('is-hidden');
      roomPolygons.loft.setAttribute('tabindex', '-1');
      roomPolygons.study.setAttribute('tabindex', '0');
    } else {
      gfGroup.classList.add('is-underlay');
      l2Group.classList.remove('is-hidden');
      roomPolygons.loft.setAttribute('tabindex', '0');
      // Study sits directly below Loft Mezzanine; keep non-overlapping GF rooms clickable
      roomPolygons.study.setAttribute('tabindex', '-1');
    }
  };

  const syncFromStore = (): void => {
    const state = store.getState();
    const ext = state as CabinState & V2MinimapExtras;

    // 1. Edge-triggered 2-level auto-switching
    const px = state.playerPos[0];
    const py = state.playerPos[1];
    const pz = state.playerPos[2];
    const pyaw = Number.isFinite(state.playerYaw) ? state.playerYaw : 0;
    const aboveStair = py >= LEVEL_SWITCH_Y;
    const floorCrossed = aboveStair !== prevAboveStair;
    if (floorCrossed) {
      prevAboveStair = aboveStair;
      currentLevel = aboveStair ? 1 : 0;
    }

    const focusArea = state.openCardAreaId ?? state.activeAreaId;
    if (focusArea !== prevFocusArea) {
      prevFocusArea = focusArea;
      if (focusArea === 'loft') {
        currentLevel = 1;
      } else if (focusArea !== null && !aboveStair) {
        currentLevel = 0;
      }
    }

    if (state.viewMode !== prevViewMode) {
      prevViewMode = state.viewMode;
      shell.setAttribute('data-mode', state.viewMode);
      if (state.viewMode === 'interior') {
        currentLevel = aboveStair || focusArea === 'loft' ? 1 : 0;
      }
    }

    if (
      mobileExpanded &&
      (state.openCardAreaId !== null ||
        state.portalModalProp !== null ||
        (ext.inspectingProp ?? null) !== null)
    ) {
      mobileExpanded = false;
    }

    const poseMoved =
      !hasPlayerPose ||
      Math.abs(px - lastPlayerX) >= PLAYER_POS_EPSILON_M ||
      Math.abs(pz - lastPlayerZ) >= PLAYER_POS_EPSILON_M ||
      absYawDelta(pyaw, lastPlayerYaw) >= PLAYER_YAW_EPSILON_RAD;
    const modeChanged =
      floorCrossed ||
      currentLevel !== lastTransformLevel ||
      state.viewMode !== lastTransformViewMode;
    const langOrLevelChanged =
      state.lang !== lastLang || currentLevel !== lastRenderedLevel;
    const mobileChanged =
      mobileExpanded !== lastMobileExpanded ||
      currentLevel !== lastMobileLevel ||
      state.lang !== lastMobileLang;

    const deviceMask = computeDeviceBitmask(state, ext);
    const activeArea = focusArea;
    const visualChanged =
      !hasVisualState ||
      deviceMask !== lastDeviceMask ||
      activeArea !== lastVisualActiveArea ||
      state.portalModalProp !== lastVisualPortalProp;

    // Zero-allocation / zero-SVG-write fast exit when idle
    if (
      !poseMoved &&
      !modeChanged &&
      !langOrLevelChanged &&
      !mobileChanged &&
      !visualChanged
    ) {
      return;
    }

    // 2. Fast-path SVG transform update ONLY when pose moved (>= 0.02m / 0.02 rad) or mode/level changed
    if (poseMoved || modeChanged) {
      applyPlayerTransform(
        px,
        py,
        pz,
        pyaw,
        state.viewMode,
        currentLevel,
        poseMoved,
        modeChanged,
      );
    }

    // 3. Language strings (only mutate when lang or level changes)
    if (langOrLevelChanged) {
      lastLang = state.lang;
      lastRenderedLevel = currentLevel;
      titleEl.textContent = getHeaderTitle(state.lang);
      box.setAttribute(
        'aria-label',
        state.lang === 'zh' ? '小屋平面雷達' : 'Cabin floorplan radar',
      );
      svg.setAttribute(
        'aria-label',
        state.lang === 'zh'
          ? '小屋雙層互動平面圖'
          : 'Interactive 2-level cabin floorplan',
      );
      collapseBtn.setAttribute(
        'aria-label',
        state.lang === 'zh' ? '收合平面雷達' : 'Collapse floorplan radar',
      );

      for (const areaId of ALL_AREA_IDS) {
        const spec = ROOM_CODE_SPECS[areaId];
        const codeLabel = state.lang === 'zh' ? spec.zh : spec.en;
        const areaAria = getAreaAriaLabel(areaId, state.lang);
        roomLabels[areaId].textContent = codeLabel;
        roomPolygons[areaId].setAttribute('aria-label', areaAria);
        touchRoomBtns[areaId].textContent = codeLabel;
        touchRoomBtns[areaId].setAttribute('aria-label', areaAria);
      }
      touchRoomsWrap.setAttribute(
        'aria-label',
        state.lang === 'zh' ? '房間快速跳轉' : 'Quick room jump',
      );
      terraceLabel.textContent =
        state.lang === 'zh' ? TERRACE_CODE.zh : TERRACE_CODE.en;
      terracePolygon.setAttribute(
        'aria-label',
        getAreaAriaLabel('loft', state.lang),
      );
      stepsPolygon.setAttribute(
        'aria-label',
        getAreaAriaLabel('deck', state.lang),
      );

      applyLevelLayers(currentLevel, state.lang);
    }

    // 4. Mobile expand/collapse attributes
    if (mobileChanged) {
      lastMobileExpanded = mobileExpanded;
      lastMobileLevel = currentLevel;
      lastMobileLang = state.lang;
      shell.classList.toggle('is-mobile-expanded', mobileExpanded);
      mobileToggleBtn.setAttribute('aria-expanded', String(mobileExpanded));
      mobileToggleBtn.setAttribute(
        'aria-label',
        getMobileToggleAriaLabel(mobileExpanded, currentLevel, state.lang),
      );
    }

    // 5. Room status glows, active highlights, doors, bollards & v2 device pips
    if (visualChanged) {
      hasVisualState = true;
      lastDeviceMask = deviceMask;
      lastVisualActiveArea = activeArea;
      lastVisualPortalProp = state.portalModalProp;
      const v2 = readV2MinimapState(state);
      shell.setAttribute('data-reduced-motion', String(state.reducedMotion));

      for (const areaId of ALL_AREA_IDS) {
        const isActive = activeArea === areaId;
        const isLit =
          state.areas[areaId].lightOn ||
          (areaId === 'living' && (v2.atriumPendantOn || v2.hearthStage > 0)) ||
          (areaId === 'wellness' && v2.wellnessMirrorMode > 0) ||
          (areaId === 'deck' && v2.stringLightsOn) ||
          (areaId === 'loft' && v2.terraceTubOn);
        const poly = roomPolygons[areaId];
        poly.classList.toggle('is-active', isActive);
        poly.classList.toggle('is-lit', isLit);
        roomLabels[areaId].classList.toggle('is-highlighted', isActive || isLit);
        touchRoomBtns[areaId].classList.toggle('is-active', isActive);
        touchRoomBtns[areaId].classList.toggle('is-lit', isLit);
        touchRoomBtns[areaId].setAttribute('aria-pressed', isActive ? 'true' : 'false');
      }

      stepsPolygon.classList.toggle('is-lit', state.gardenLightsOn || v2.stringLightsOn);
      terracePolygon.classList.toggle('is-lit', state.areas.loft.lightOn || v2.terraceTubOn);
      terracePolygon.classList.toggle('is-active', activeArea === 'loft');
      terraceLabel.classList.toggle(
        'is-highlighted',
        activeArea === 'loft' || state.areas.loft.lightOn || v2.terraceTubOn,
      );

      // Living: 3-stage hearth + vinyl + atrium pendant + espresso bar
      hearthHalo.classList.toggle('is-on', v2.hearthStage === 2);
      hearthHalo.classList.toggle('is-embers', v2.hearthStage === 1);
      hearthDot.classList.toggle('is-on', v2.hearthStage === 2);
      hearthDot.classList.toggle('is-embers', v2.hearthStage === 1);
      vinylDot.classList.toggle('is-on', state.vinylPlaying);

      pendantHalo.classList.toggle('is-on', v2.atriumPendantOn);
      pendantDot.classList.toggle('is-on', v2.atriumPendantOn);
      espressoHalo.classList.toggle('is-brewing', v2.espressoBrewing);
      espressoHalo.classList.toggle(
        'is-ready',
        !v2.espressoBrewing && v2.espressoCupReady,
      );
      espressoDot.classList.toggle('is-brewing', v2.espressoBrewing);
      espressoDot.classList.toggle(
        'is-ready',
        !v2.espressoBrewing && v2.espressoCupReady,
      );

      deskLampDot.classList.toggle('is-on', state.deskLampOn);
      studyHubHalo.classList.toggle(
        'is-boosted',
        state.portalModalProp === 'Prop_Study_PC' || activeArea === 'study',
      );

      // Wellness: Backlit Mirror Halo (0=Off, 1=Warm 3000K, 2=Daylight 5200K) + workout hub
      mirrorHalo.classList.toggle('is-warm', v2.wellnessMirrorMode === 1);
      mirrorHalo.classList.toggle('is-daylight', v2.wellnessMirrorMode === 2);
      mirrorBar.classList.toggle('is-warm', v2.wellnessMirrorMode === 1);
      mirrorBar.classList.toggle('is-daylight', v2.wellnessMirrorMode === 2);
      wellnessHubHalo.classList.toggle(
        'is-boosted',
        state.workoutSessionLogged ||
          v2.wellnessMirrorMode > 0 ||
          state.portalModalProp === 'Prop_Dumbbells' ||
          activeArea === 'wellness',
      );

      // Loft & NW Roof Terrace: bedside lamp + Hinoki soaking tub + pill box hub
      bedsideLampDot.classList.toggle('is-on', state.bedsideLampOn);
      terraceTubHalo.classList.toggle('is-on', v2.terraceTubOn);
      terraceTubRing.classList.toggle('is-on', v2.terraceTubOn);
      terraceTubWater.classList.toggle('is-on', v2.terraceTubOn);
      loftHubHalo.classList.toggle(
        'is-boosted',
        state.pillTakenToday ||
          state.portalModalProp === 'Prop_Pill_Box' ||
          activeArea === 'loft',
      );

      // Deck: garden bollards + Edison string lights festoon
      for (const { ring, dot } of bollardEls) {
        ring.classList.toggle('is-on', state.gardenLightsOn);
        dot.classList.toggle('is-on', state.gardenLightsOn);
      }
      stringArc.classList.toggle('is-on', v2.stringLightsOn);
      for (const bulb of stringBulbEls) {
        bulb.classList.toggle('is-on', v2.stringLightsOn);
      }

      frontDoorLine?.classList.toggle('is-open', state.frontDoorOpen);
      patioDoorLine?.classList.toggle('is-open', state.patioDoorOpen);
    }
  };

  // Level badge toggle click
  const onLevelClick = (ev: MouseEvent): void => {
    ev.stopPropagation();
    currentLevel = currentLevel === 0 ? 1 : 0;
    lastRenderedLevel = null;
    syncFromStore();
  };
  const onLevelPointerDown = (ev: PointerEvent): void => {
    ev.stopPropagation();
  };

  levelBtn.addEventListener('pointerdown', onLevelPointerDown);
  levelBtn.addEventListener('click', onLevelClick);
  cleanups.push(() => {
    levelBtn.removeEventListener('pointerdown', onLevelPointerDown);
    levelBtn.removeEventListener('click', onLevelClick);
  });

  // Mobile toggle & collapse
  const onMobileToggle = (ev: MouseEvent): void => {
    ev.stopPropagation();
    mobileExpanded = !mobileExpanded;
    syncFromStore();
  };
  const onCollapseClick = (ev: MouseEvent): void => {
    ev.stopPropagation();
    mobileExpanded = false;
    syncFromStore();
  };
  const onTogglePointerDown = (ev: PointerEvent): void => {
    ev.stopPropagation();
  };

  mobileToggleBtn.addEventListener('pointerdown', onTogglePointerDown);
  mobileToggleBtn.addEventListener('click', onMobileToggle);
  collapseBtn.addEventListener('pointerdown', onTogglePointerDown);
  collapseBtn.addEventListener('click', onCollapseClick);
  cleanups.push(() => {
    mobileToggleBtn.removeEventListener('pointerdown', onTogglePointerDown);
    mobileToggleBtn.removeEventListener('click', onMobileToggle);
    collapseBtn.removeEventListener('pointerdown', onTogglePointerDown);
    collapseBtn.removeEventListener('click', onCollapseClick);
  });

  // Subscribe to store for instant discrete updates + run initial sync
  const unsubscribe = store.subscribe(() => {
    syncFromStore();
  });
  syncFromStore();

  return {
    update(): void {
      syncFromStore();
    },
    dispose(): void {
      unsubscribe();
      for (const cleanup of cleanups) {
        cleanup();
      }
      root.innerHTML = '';
      releaseScopedStyles();
    },
  };
}
