import * as THREE from 'three';
import { VENDING_DRINKS, type VendingDrink } from './japanContract.ts';

export interface VendingDisplayController {
  update(
    dt: number,
    time: number,
    cameraPos: THREE.Vector3 | readonly [number, number, number] | null | undefined,
    activeDrinkIndex: number,
    dayFactor: number,
    isIdle: boolean,
    reducedMotion: boolean,
    paused?: boolean,
  ): void;
  selectDrink(index: number): void;
  getActiveDrinkIndex(): number;
  dispose(): void;
}

const CANVAS_SIZE = 256;
const REDRAW_INTERVAL_SEC = 1 / 1.5; // Strict 1.5 Hz (~667 ms) refresh cadence
const MAX_ACTIVE_DIST_SQ = 22 * 22; // Auto-skip updates beyond 22m from vending mesh
const DISPENSE_FLASH_SEC = 0.8;
const MAX_EMISSIVE_INTENSITY = 0.94; // AgX bloom-safe ceiling (<= 0.94, toneMapped: true)
const MARQUEE_SPEED_PX_PER_SEC = 24;

// Shelf geometry inside 256x256 showcase (y=32..224; y=0..26 reserved for upper crown marquee)
const CROWN_HEIGHT = 26;
const SHOWCASE_TOP = 32;
const SHELF_START_Y = 34;
const SHELF_HEIGHT = 63;
const SHELF_COUNT = 3;
const COL_COUNT = 6;
const COL_START_X = 6;
const COL_STEP_X = 41;
const COL_WIDTH = 39;
const MARQUEE_Y = 226;
const MARQUEE_H = 27;

/**
 * 3x6 Jihanki shelf layout matching all 6 canonical drinks in `VENDING_DRINKS`:
 * - Top shelf:    Warm Potage & Kyoto Teas (Hot)
 * - Middle shelf: Hero 6-Drink Signature Lineup (0..5)
 * - Bottom shelf: Craft Coffee & Chilled Kyoto Sodas (Hot + Cold)
 */
const SHELF_DRINK_LAYOUT: readonly (readonly [number, number, number, number, number, number])[] = [
  [0, 0, 4, 4, 1, 1],
  [0, 1, 2, 4, 3, 5],
  [2, 2, 3, 3, 5, 5],
];

// Primary hero spotlight slot on the eye-level middle shelf (row = 1) per drink index 0..5
const HERO_COL_BY_DRINK: readonly number[] = [0, 1, 2, 4, 3, 5];

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function normalizeDrinkIndex(index: number): number {
  const count = VENDING_DRINKS.length;
  if (count <= 0 || !Number.isFinite(index)) return 0;
  const intIdx = Math.trunc(index);
  return ((intIdx % count) + count) % count;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

/**
 * Remap Blender-baked `Japan_Detail_Atlas` UV0 islands on `Emissive_JP_Vending_Display`
 * onto our standalone 256x256 `CanvasTexture` (`flipY = false`, v=0 at top):
 * - Showcase quad (`u <= 0.52 && v <= 0.52`) -> full-width `y = 32..255` (`v = 0.125..0.996`)
 * - Upper crown marquee box (`u > 0.52 || v > 0.50`) -> warm signboard `y = 3..24` (`v = 0.012..0.094`)
 * Leaves standard `[0..1]` UV test quads untouched so both meshes render upright & full-frame.
 */
function remapVendingAtlasGeometryIfNeeded(
  targetMesh: THREE.Mesh,
): THREE.BufferGeometry | null {
  const origGeom = targetMesh.geometry;
  if (!origGeom) return null;
  const uvAttr = origGeom.getAttribute('uv');
  if (!uvAttr || uvAttr.count < 4) return null;

  let hasShowcase = false;
  let hasCrown = false;
  let sUMin = Infinity;
  let sUMax = -Infinity;
  let sVMin = Infinity;
  let sVMax = -Infinity;
  let cUMin = Infinity;
  let cUMax = -Infinity;
  let cVMin = Infinity;
  let cVMax = -Infinity;

  for (let i = 0; i < uvAttr.count; i += 1) {
    const u = uvAttr.getX(i);
    const v = uvAttr.getY(i);
    if (u <= 0.52 && v <= 0.52) {
      hasShowcase = true;
      if (u < sUMin) sUMin = u;
      if (u > sUMax) sUMax = u;
      if (v < sVMin) sVMin = v;
      if (v > sVMax) sVMax = v;
    } else {
      hasCrown = true;
      if (u < cUMin) cUMin = u;
      if (u > cUMax) cUMax = u;
      if (v < cVMin) cVMin = v;
      if (v > cVMax) cVMax = v;
    }
  }

  const sUSpan = sUMax - sUMin;
  const sVSpan = sVMax - sVMin;
  const isAtlasShowcase = hasShowcase && sUSpan > 0.1 && sVSpan > 0.1 && sUMax <= 0.55 && sVMax <= 0.55;
  if (!isAtlasShowcase) {
    return null;
  }

  const cUSpan = cUMax - cUMin;
  const cVSpan = cVMax - cVMin;
  const clonedGeom = origGeom.clone();
  const remapped = new Float32Array(uvAttr.count * 2);

  for (let i = 0; i < uvAttr.count; i += 1) {
    const u = uvAttr.getX(i);
    const v = uvAttr.getY(i);
    if (u <= 0.52 && v <= 0.52) {
      const nu = clamp01((u - sUMin) / sUSpan);
      const nv = clamp01((v - sVMin) / sVSpan);
      remapped[i * 2] = 0.004 + nu * 0.992;
      remapped[i * 2 + 1] = 0.125 + nv * 0.871;
    } else if (hasCrown && cUSpan > 0.05 && cVSpan > 0.005) {
      const nu = clamp01((u - cUMin) / cUSpan);
      const nv = clamp01((v - cVMin) / cVSpan);
      remapped[i * 2] = 0.02 + nu * 0.96;
      remapped[i * 2 + 1] = 0.012 + nv * 0.082;
    } else {
      remapped[i * 2] = 0.5;
      remapped[i * 2 + 1] = 0.05;
    }
  }

  clonedGeom.setAttribute('uv', new THREE.Float32BufferAttribute(remapped, 2));
  targetMesh.geometry = clonedGeom;
  return clonedGeom;
}

function drawDrinkVessel(
  ctx: CanvasRenderingContext2D,
  drink: VendingDrink,
  cx: number,
  deckY: number,
): void {
  // Subtle contact shadow on aluminum deck
  ctx.fillStyle = 'rgba(4, 7, 12, 0.55)';
  ctx.beginPath();
  ctx.ellipse(cx, deckY + 0.5, 9.5, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  switch (drink.id) {
    case 'corn_soup': {
      // Stubby steel hot corn potage can
      const w = 18;
      const h = 24;
      const x = cx - w * 0.5;
      const y = deckY - h;
      drawRoundedRectPath(ctx, x, y, w, h, 2.2);
      ctx.fillStyle = drink.canHex;
      ctx.fill();

      // Metallic steel top & bottom rims
      ctx.fillStyle = '#bcc7d6';
      ctx.fillRect(x + 1, y, w - 2, 2.4);
      ctx.fillRect(x + 1, deckY - 2, w - 2, 2);

      // Vermilion hot banner
      ctx.fillStyle = drink.accentHex;
      ctx.fillRect(x, y + 3.5, w, 6);

      // Stylized golden corn emblem
      ctx.fillStyle = '#f8e69a';
      ctx.beginPath();
      ctx.ellipse(cx, y + 15.5, 4.2, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5c9142';
      ctx.fillRect(cx - 4.5, y + 18, 9, 2);

      // Cylindrical specular strip
      ctx.fillStyle = 'rgba(255, 248, 224, 0.28)';
      ctx.fillRect(x + 2.5, y + 2.5, 3, h - 5);
      break;
    }

    case 'uji_matcha_latte': {
      // Tall Kyoto Uji matcha latte bottle
      const w = 17;
      const h = 29;
      const x = cx - w * 0.5;
      const y = deckY - h;

      // Cap + neck
      ctx.fillStyle = '#253b21';
      ctx.fillRect(cx - 3.5, y, 7, 3.5);
      ctx.fillStyle = '#47703c';
      ctx.beginPath();
      ctx.moveTo(cx - 4, y + 3.5);
      ctx.lineTo(cx + 4, y + 3.5);
      ctx.lineTo(x + w, y + 8.5);
      ctx.lineTo(x, y + 8.5);
      ctx.closePath();
      ctx.fill();

      // Body
      drawRoundedRectPath(ctx, x, y + 7.5, w, h - 7.5, 2.2);
      ctx.fillStyle = drink.canHex;
      ctx.fill();

      // Washi cream sash label + vermilion hanko accent
      ctx.fillStyle = drink.accentHex;
      ctx.fillRect(x + 0.8, y + 12.5, w - 1.6, 11);
      ctx.fillStyle = '#294224';
      ctx.fillRect(cx - 1.4, y + 14.2, 2.8, 7.6);
      ctx.fillStyle = '#bf3426';
      ctx.fillRect(cx + 2.8, y + 19.6, 2.4, 2.4);

      ctx.fillStyle = 'rgba(255, 255, 240, 0.24)';
      ctx.fillRect(x + 2.2, y + 8.5, 2.6, h - 10);
      break;
    }

    case 'boss_craft_coffee': {
      // Classic short Japanese fire-roasted coffee can
      const w = 18;
      const h = 23;
      const x = cx - w * 0.5;
      const y = deckY - h;
      drawRoundedRectPath(ctx, x, y, w, h, 2.0);
      ctx.fillStyle = drink.canHex;
      ctx.fill();

      // Brushed gold collar & rim
      ctx.fillStyle = '#c8d1dc';
      ctx.fillRect(x + 1, y, w - 2, 2.2);
      ctx.fillRect(x + 1, deckY - 1.8, w - 2, 1.8);
      ctx.fillStyle = drink.accentHex;
      ctx.fillRect(x, y + 4.5, w, 3.2);

      // Gold crest disc
      ctx.beginPath();
      ctx.arc(cx, y + 14.2, 4.3, 0, Math.PI * 2);
      ctx.fillStyle = drink.accentHex;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, y + 14.2, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = '#241812';
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 232, 198, 0.22)';
      ctx.fillRect(x + 2.2, y + 2.5, 2.8, h - 5);
      break;
    }

    case 'ramune': {
      // Hourglass Codd-neck glass bottle with marble
      const x = cx - 7.5;
      const y = deckY - 31;
      // Blue plastic crown cap
      ctx.fillStyle = '#1b72c9';
      ctx.fillRect(cx - 4.2, y, 8.4, 3.5);

      // Pinched glass neck + body
      ctx.fillStyle = drink.canHex;
      ctx.beginPath();
      ctx.moveTo(cx - 4.5, y + 3.5);
      ctx.lineTo(cx + 4.5, y + 3.5);
      ctx.lineTo(cx + 3.2, y + 9);
      ctx.lineTo(x + 15, y + 13);
      ctx.lineTo(x + 15, deckY - 2);
      ctx.quadraticCurveTo(x + 15, deckY, x + 13, deckY);
      ctx.lineTo(x + 2, deckY);
      ctx.quadraticCurveTo(x, deckY, x, deckY - 2);
      ctx.lineTo(x, y + 13);
      ctx.lineTo(cx - 3.2, y + 9);
      ctx.closePath();
      ctx.fill();

      // Trapped glass marble glint in neck
      ctx.fillStyle = '#e5f7ff';
      ctx.beginPath();
      ctx.arc(cx, y + 7.5, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Crisp white label band
      ctx.fillStyle = '#edf6fc';
      ctx.fillRect(x + 0.8, y + 15.5, 13.4, 9.5);
      ctx.fillStyle = '#1875d1';
      ctx.fillRect(x + 2.2, y + 19, 10.6, 2.5);

      ctx.fillStyle = 'rgba(235, 250, 255, 0.38)';
      ctx.fillRect(x + 2.2, y + 12, 2.5, 16);
      break;
    }

    case 'hojicha': {
      // Roasted amber Kyoto Hojicha bottle
      const w = 17;
      const h = 29;
      const x = cx - w * 0.5;
      const y = deckY - h;

      ctx.fillStyle = '#5c391f';
      ctx.fillRect(cx - 3.5, y, 7, 3.4);
      ctx.fillStyle = '#7b4f2d';
      ctx.beginPath();
      ctx.moveTo(cx - 4, y + 3.4);
      ctx.lineTo(cx + 4, y + 3.4);
      ctx.lineTo(x + w, y + 8);
      ctx.lineTo(x, y + 8);
      ctx.closePath();
      ctx.fill();

      drawRoundedRectPath(ctx, x, y + 7.5, w, h - 7.5, 2.0);
      ctx.fillStyle = drink.canHex;
      ctx.fill();

      ctx.fillStyle = drink.accentHex;
      ctx.fillRect(x + 0.8, y + 13, w - 1.6, 10.5);
      ctx.fillStyle = '#4a2c17';
      ctx.fillRect(cx - 1.5, y + 14.8, 3, 7);

      ctx.fillStyle = 'rgba(255, 236, 205, 0.25)';
      ctx.fillRect(x + 2.2, y + 8.5, 2.5, h - 10);
      break;
    }

    case 'white_peach_cider':
    default: {
      // Chilled Okayama White Peach soda bottle
      const w = 16;
      const h = 29;
      const x = cx - w * 0.5;
      const y = deckY - h;

      ctx.fillStyle = '#df6f8d';
      ctx.fillRect(cx - 3.4, y, 6.8, 3.4);
      ctx.fillStyle = '#e898ae';
      ctx.beginPath();
      ctx.moveTo(cx - 3.8, y + 3.4);
      ctx.lineTo(cx + 3.8, y + 3.4);
      ctx.lineTo(x + w, y + 9);
      ctx.lineTo(x, y + 9);
      ctx.closePath();
      ctx.fill();

      drawRoundedRectPath(ctx, x, y + 8, w, h - 8, 2.5);
      ctx.fillStyle = drink.canHex;
      ctx.fill();

      // Frosted blush label + peach dot
      ctx.fillStyle = drink.accentHex;
      ctx.fillRect(x + 0.8, y + 13.5, w - 1.6, 10);
      ctx.fillStyle = '#ec6d8e';
      ctx.beginPath();
      ctx.arc(cx, y + 18.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6da65a';
      ctx.fillRect(cx, y + 14.6, 2.8, 1.8);

      ctx.fillStyle = 'rgba(255, 245, 250, 0.34)';
      ctx.fillRect(x + 2.0, y + 9, 2.4, h - 11);
      break;
    }
  }
}

export function createVendingDisplayController(
  targetMesh: THREE.Mesh | null,
): VendingDisplayController {
  let activeDrinkIndex = 0;

  if (typeof document === 'undefined' || !targetMesh) {
    return {
      update: () => undefined,
      selectDrink: (index: number) => {
        activeDrinkIndex = normalizeDrinkIndex(index);
      },
      getActiveDrinkIndex: () => activeDrinkIndex,
      dispose: () => undefined,
    };
  }

  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_SIZE;
  canvas.height = CANVAS_SIZE;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.name = 'JP_Vending_Live_Display';
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.flipY = false;
  texture.needsUpdate = true;

  // Clone material preserving exact onBeforeCompile & customProgramCacheKey (+0 WebGL programs!)
  const originalMaterial = targetMesh.material;
  const sourceMat = Array.isArray(originalMaterial) ? originalMaterial[0] : originalMaterial;
  const preserveVertexColors =
    sourceMat instanceof THREE.MeshStandardMaterial ? Boolean(sourceMat.vertexColors) : false;

  // Remap GLB atlas UVs cleanly onto 256x256 texture (restored on dispose)
  const originalGeometry = targetMesh.geometry;
  let clonedGeometry = remapVendingAtlasGeometryIfNeeded(targetMesh);

  // If source material keeps vertexColors=true (USE_COLOR) and geometry lacks a color attribute,
  // populate an opaque white vec3 color attribute on a cloned geometry so shader key stays identical.
  if (preserveVertexColors && targetMesh.geometry && !targetMesh.geometry.getAttribute('color')) {
    if (!clonedGeometry) {
      clonedGeometry = originalGeometry.clone();
      targetMesh.geometry = clonedGeometry;
    }
    const posAttr = clonedGeometry.getAttribute('position');
    const uvAttr = clonedGeometry.getAttribute('uv');
    const vertCount = posAttr ? posAttr.count : uvAttr ? uvAttr.count : 0;
    if (vertCount > 0) {
      const whiteColors = new Float32Array(vertCount * 3);
      whiteColors.fill(1.0);
      clonedGeometry.setAttribute('color', new THREE.Float32BufferAttribute(whiteColors, 3));
    }
  }

  const clonedMaterial =
    sourceMat instanceof THREE.MeshStandardMaterial
      ? sourceMat.clone()
      : new THREE.MeshStandardMaterial();

  if (sourceMat instanceof THREE.MeshStandardMaterial) {
    if (Object.prototype.hasOwnProperty.call(sourceMat, 'onBeforeCompile')) {
      clonedMaterial.onBeforeCompile = sourceMat.onBeforeCompile;
    }
    if (Object.prototype.hasOwnProperty.call(sourceMat, 'customProgramCacheKey')) {
      clonedMaterial.customProgramCacheKey = sourceMat.customProgramCacheKey;
    }
  }

  clonedMaterial.name = 'Mat_JP_Vending_Display__live';
  clonedMaterial.map = texture;
  clonedMaterial.emissiveMap = texture;
  clonedMaterial.color.setHex(0xffffff);
  clonedMaterial.emissive.setHex(0xffffff);
  clonedMaterial.roughness = 0.24;
  clonedMaterial.metalness = 0.04;
  clonedMaterial.vertexColors = preserveVertexColors;
  // Strictly AgX bloom-safe: toneMapped = true & emissiveIntensity <= 0.94
  clonedMaterial.toneMapped = true;
  clonedMaterial.emissiveIntensity = 0.88;
  clonedMaterial.needsUpdate = true;
  targetMesh.material = clonedMaterial;

  // Pre-build reusable gradients (zero per-frame heap allocations)
  const crownGrad = ctx
    ? (() => {
        const g = ctx.createLinearGradient(0, 0, 0, CROWN_HEIGHT);
        g.addColorStop(0, '#f0dec0');
        g.addColorStop(0.55, '#ead1a6');
        g.addColorStop(1, '#dfc08e');
        return g;
      })()
    : null;

  const hotBayGrad = ctx
    ? (() => {
        const g = ctx.createLinearGradient(0, 0, 0, 42);
        g.addColorStop(0, '#44352a');
        g.addColorStop(0.2, '#22222c');
        g.addColorStop(1, '#121824');
        return g;
      })()
    : null;

  const coldBayGrad = ctx
    ? (() => {
        const g = ctx.createLinearGradient(0, 0, 0, 42);
        g.addColorStop(0, '#364654');
        g.addColorStop(0.2, '#182434');
        g.addColorStop(1, '#101824');
        return g;
      })()
    : null;

  const ledHousingGrad = ctx
    ? (() => {
        const g = ctx.createLinearGradient(0, MARQUEE_Y, 0, MARQUEE_Y + MARQUEE_H);
        g.addColorStop(0, '#06080c');
        g.addColorStop(0.5, '#0b0e14');
        g.addColorStop(1, '#07090d');
        return g;
      })()
    : null;

  const scratchMeshPos = new THREE.Vector3();

  let initialized = false;
  let disposed = false;
  let redrawAccum = 0;
  let dispenseFlashTimer = 0;
  let lastDayFactor = 0;
  let lastTime = 0;
  let lastReducedMotion = false;
  let needsImmediateDraw = false;
  let cachedMarqueeKey = '';
  let cachedMarqueeText = '';
  let cachedMarqueeWidth = 180;

  const getMarqueeData = (
    drink: VendingDrink,
    dayFactor: number,
    isFlashing: boolean,
  ): { readonly text: string; readonly width: number } => {
    const nightTempC = Math.round(8 + clamp01(dayFactor) * 7);
    const key = `${drink.id}|${nightTempC}|${isFlashing ? 1 : 0}`;
    if (key !== cachedMarqueeKey) {
      cachedMarqueeKey = key;
      cachedMarqueeText = isFlashing
        ? `▶ 決定！${drink.nameZh} ${drink.nameEn} ¥${drink.priceYen} · ガタン! 取出中   `
        : `京都嵐山 · 深夜自販機 · ${drink.nameZh} ${drink.nameEn} ¥${drink.priceYen} · ${nightTempC}°C 歡迎光臨   `;
      if (ctx) {
        ctx.font = '700 10.5px "Hiragino Sans", "PingFang TC", ui-monospace, monospace';
        cachedMarqueeWidth = Math.max(96, Math.ceil(ctx.measureText(cachedMarqueeText).width));
      }
    }
    return { text: cachedMarqueeText, width: cachedMarqueeWidth };
  };

  const renderCanvas = (
    time: number,
    dayFactor: number,
    reducedMotion: boolean,
  ): void => {
    if (!ctx || disposed) return;

    const selectedDrink = VENDING_DRINKS[activeDrinkIndex] ?? VENDING_DRINKS[0]!;
    const flashEnv =
      !reducedMotion && dispenseFlashTimer > 0
        ? Math.sin(clamp01(dispenseFlashTimer / DISPENSE_FLASH_SEC) * Math.PI * 0.5)
        : 0;
    const pulseWave = reducedMotion ? 0.85 : 0.62 + 0.38 * Math.sin(time * 3.1);

    // 1. Upper Crown Illuminated Signboard (y = 0..26) + 6px dark divider buffer (y = 26..32)
    ctx.fillStyle = crownGrad ?? '#ead1a6';
    ctx.fillRect(0, 0, CANVAS_SIZE, CROWN_HEIGHT);

    ctx.fillStyle = '#9e2b20';
    ctx.fillRect(6, 3, CANVAS_SIZE - 12, 1.5);
    ctx.fillRect(6, CROWN_HEIGHT - 4.5, CANVAS_SIZE - 12, 1.5);

    ctx.textBaseline = 'middle';
    ctx.font = '700 8px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = '#733824';
    ctx.textAlign = 'left';
    ctx.fillText('24H', 12, CROWN_HEIGHT * 0.52);

    ctx.font = '800 11.5px "Hiragino Sans", "PingFang TC", sans-serif';
    ctx.fillStyle = '#241612';
    ctx.textAlign = 'center';
    ctx.fillText('嵐山 · 深夜自販機', CANVAS_SIZE * 0.5, CROWN_HEIGHT * 0.54);

    // Tiny vermilion Hanko seal
    drawRoundedRectPath(ctx, CANVAS_SIZE - 26, 7.5, 11, 11, 1.5);
    ctx.fillStyle = '#a8281d';
    ctx.fill();
    ctx.font = '700 7.5px serif';
    ctx.fillStyle = '#f3e5c8';
    ctx.fillText('印', CANVAS_SIZE - 20.5, 13.5);

    // Dark bezel separating crown signboard from main showcase (prevents UV bleed)
    ctx.fillStyle = '#151921';
    ctx.fillRect(0, CROWN_HEIGHT, CANVAS_SIZE, SHOWCASE_TOP - CROWN_HEIGHT);

    // 2. Main Showcase Housing (y = 32..256)
    ctx.fillStyle = '#151a22';
    ctx.fillRect(0, SHOWCASE_TOP, CANVAS_SIZE, CANVAS_SIZE - SHOWCASE_TOP);

    const heroCol = HERO_COL_BY_DRINK[activeDrinkIndex] ?? 0;

    // 3. Draw 3 Lit Shelves x 6 Drink Slots
    for (let row = 0; row < SHELF_COUNT; row += 1) {
      const sy = SHELF_START_Y + row * SHELF_HEIGHT;
      const shelfSlots = SHELF_DRINK_LAYOUT[row]!;

      for (let col = 0; col < COL_COUNT; col += 1) {
        const drinkIdx = shelfSlots[col]!;
        const drink = VENDING_DRINKS[drinkIdx] ?? selectedDrink;
        const sx = COL_START_X + col * COL_STEP_X;
        const cx = sx + COL_WIDTH * 0.5;
        const isHot = drink.temp === 'hot';
        const isSelectedDrink = drinkIdx === activeDrinkIndex;
        const isHeroSelected = row === 1 && col === heroCol;

        // Shelf bay with warm/cool internal fluorescent backlight gradient
        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = (isHot ? hotBayGrad : coldBayGrad) ?? '#141d2b';
        ctx.fillRect(0, 0, COL_WIDTH, 42);
        ctx.restore();

        // Warm upper ceiling light bar inside each bay
        ctx.fillStyle = isHot ? 'rgba(255, 224, 168, 0.55)' : 'rgba(216, 238, 255, 0.50)';
        ctx.fillRect(sx + 2, sy + 1, COL_WIDTH - 4, 2);

        // Selected drink spotlight & pulsing ring
        if (isSelectedDrink) {
          const glowAlpha = isHeroSelected
            ? Math.min(0.95, 0.24 * pulseWave + 0.42 * flashEnv)
            : 0.14 * pulseWave + 0.18 * flashEnv;
          ctx.fillStyle = isHot
            ? `rgba(255, 178, 86, ${glowAlpha.toFixed(3)})`
            : `rgba(98, 206, 255, ${glowAlpha.toFixed(3)})`;
          ctx.fillRect(sx + 1, sy + 3, COL_WIDTH - 2, 37);

          if (isHeroSelected) {
            const ringAlpha = Math.min(1, 0.58 + 0.38 * pulseWave + 0.35 * flashEnv);
            drawRoundedRectPath(ctx, sx + 2, sy + 3, COL_WIDTH - 4, 36, 4);
            ctx.strokeStyle =
              flashEnv > 0.2
                ? `rgba(255, 232, 166, ${ringAlpha.toFixed(3)})`
                : isHot
                  ? `rgba(255, 152, 68, ${ringAlpha.toFixed(3)})`
                  : `rgba(76, 204, 255, ${ringAlpha.toFixed(3)})`;
            ctx.lineWidth = flashEnv > 0.15 ? 2 : 1.5;
            ctx.stroke();
          }
        }

        // Stylized can / bottle vessel resting on shelf deck
        drawDrinkVessel(ctx, drink, cx, sy + 39);

        // Brushed aluminum shelf deck edge
        ctx.fillStyle = '#384354';
        ctx.fillRect(sx, sy + 40, COL_WIDTH, 2);

        // Control rail background
        ctx.fillStyle = '#1b222e';
        ctx.fillRect(sx, sy + 42, COL_WIDTH, 20);

        // Glowing Red `あったか〜い` / Cool Blue `つめた〜い` temperature bar
        drawRoundedRectPath(ctx, sx + 1, sy + 43, COL_WIDTH - 2, 8, 2);
        ctx.fillStyle = isHot ? '#cc261d' : '#156ee0';
        ctx.fill();
        ctx.fillStyle = isHot ? 'rgba(255, 178, 152, 0.48)' : 'rgba(164, 222, 255, 0.48)';
        ctx.fillRect(sx + 2, sy + 43.6, COL_WIDTH - 4, 1.4);

        ctx.font = '700 5.6px "Hiragino Sans", "PingFang TC", sans-serif';
        ctx.fillStyle = '#f5efe6';
        ctx.textAlign = 'center';
        ctx.fillText(isHot ? 'あったか〜い' : 'つめた〜い', cx, sy + 47.4);

        // LED selection button + Price tag row
        const btnX = sx + 2;
        const btnY = sy + 52.5;
        const btnW = 12.5;
        const btnH = 8.2;
        drawRoundedRectPath(ctx, btnX, btnY, btnW, btnH, 2.2);
        if (isHeroSelected) {
          ctx.fillStyle = flashEnv > 0.2 ? '#f7da84' : isHot ? '#ff7048' : '#4ad2ff';
        } else if (isSelectedDrink) {
          ctx.fillStyle = isHot ? '#d94d34' : '#2f9ae8';
        } else {
          ctx.fillStyle = isHot ? '#5e2320' : '#1b3d66';
        }
        ctx.fill();

        if (isHeroSelected) {
          ctx.strokeStyle = flashEnv > 0.2 ? '#fff0bd' : '#f2d9b1';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else {
          ctx.fillStyle = isHot ? '#eb573d' : '#48b6ff';
          ctx.fillRect(btnX + 2.5, btnY + 3.2, btnW - 5, 1.8);
        }

        // Crisp ¥ price plaque
        const tagX = sx + 16;
        const tagY = sy + 52.3;
        const tagW = COL_WIDTH - 17;
        const tagH = 8.6;
        drawRoundedRectPath(ctx, tagX, tagY, tagW, tagH, 1.8);
        ctx.fillStyle = isHeroSelected ? '#f6ebd2' : '#e6dfd0';
        ctx.fill();

        ctx.font = '800 6.8px ui-monospace, SFMono-Regular, monospace';
        ctx.fillStyle = '#141a24';
        ctx.textAlign = 'center';
        ctx.fillText(`¥${drink.priceYen}`, tagX + tagW * 0.5, tagY + 4.8);
      }
    }

    // 4. Live Scrolling Amber Dot-Matrix LED Marquee Strip (y = 226..253)
    drawRoundedRectPath(ctx, 4, MARQUEE_Y, CANVAS_SIZE - 8, MARQUEE_H, 3.5);
    ctx.fillStyle = ledHousingGrad ?? '#080a0e';
    ctx.fill();
    ctx.strokeStyle = flashEnv > 0.15 ? '#e0a54a' : '#2c3545';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Left pinned HOT/COLD + price badge
    const isSelHot = selectedDrink.temp === 'hot';
    drawRoundedRectPath(ctx, 7, MARQUEE_Y + 3.5, 44, MARQUEE_H - 7, 2.5);
    ctx.fillStyle = isSelHot ? '#b8251e' : '#1462c9';
    ctx.fill();

    ctx.font = '800 7.2px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = '#f5eee4';
    ctx.textAlign = 'center';
    ctx.fillText(isSelHot ? 'HOT' : 'COLD', 29, MARQUEE_Y + 10);
    ctx.font = '700 8px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = '#f7e1aa';
    ctx.fillText(`¥${selectedDrink.priceYen}`, 29, MARQUEE_Y + 19.5);

    // Clipped scrolling amber dot-matrix ticker
    const tickerX = 55;
    const tickerW = CANVAS_SIZE - 61;
    const tickerMidY = MARQUEE_Y + MARQUEE_H * 0.53;
    const marquee = getMarqueeData(selectedDrink, dayFactor, flashEnv > 0.15);

    ctx.save();
    ctx.beginPath();
    ctx.rect(tickerX, MARQUEE_Y + 2, tickerW, MARQUEE_H - 4);
    ctx.clip();

    ctx.font = '700 10.5px "Hiragino Sans", "PingFang TC", ui-monospace, monospace';
    ctx.textAlign = 'left';

    const scrollPx =
      reducedMotion || flashEnv > 0.15
        ? 0
        : Math.floor(time * MARQUEE_SPEED_PX_PER_SEC) % marquee.width;
    const baseTextX = tickerX + 2 - scrollPx;

    // Soft amber LED phosphor bleed under text
    ctx.fillStyle = flashEnv > 0.15 ? 'rgba(255, 224, 130, 0.24)' : 'rgba(255, 146, 28, 0.22)';
    ctx.fillText(marquee.text, baseTextX, tickerMidY + 0.8);
    if (!reducedMotion) {
      ctx.fillText(marquee.text, baseTextX + marquee.width, tickerMidY + 0.8);
    }

    // Crisp amber LED foreground
    ctx.fillStyle = flashEnv > 0.15 ? '#ffdf85' : '#ffab38';
    ctx.fillText(marquee.text, baseTextX, tickerMidY);
    if (!reducedMotion) {
      ctx.fillText(marquee.text, baseTextX + marquee.width, tickerMidY);
    }

    // Subtle LED dot-matrix horizontal scanline mask
    ctx.fillStyle = 'rgba(6, 8, 12, 0.32)';
    for (let sy = MARQUEE_Y + 4; sy < MARQUEE_Y + MARQUEE_H - 3; sy += 3) {
      ctx.fillRect(tickerX, sy, tickerW, 1);
    }
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  };

  const commitFrame = (
    time: number,
    dayFactor: number,
    reducedMotion: boolean,
  ): void => {
    renderCanvas(time, dayFactor, reducedMotion);
    texture.needsUpdate = true;
    lastDayFactor = dayFactor;
    lastTime = time;
  };

  const syncEmissiveIntensity = (
    dayFactor: number,
    reducedMotion: boolean,
  ): void => {
    const day = clamp01(dayFactor);
    const base = THREE.MathUtils.lerp(0.90, 0.66, day);
    const flashLift =
      !reducedMotion && dispenseFlashTimer > 0
        ? 0.04 * Math.sin(clamp01(dispenseFlashTimer / DISPENSE_FLASH_SEC) * Math.PI * 0.5)
        : 0;
    clonedMaterial.emissiveIntensity = Math.min(MAX_EMISSIVE_INTENSITY, base + flashLift);
  };

  const selectDrink = (index: number): void => {
    if (disposed) return;
    activeDrinkIndex = normalizeDrinkIndex(index);
    dispenseFlashTimer = lastReducedMotion ? 0 : DISPENSE_FLASH_SEC;
    needsImmediateDraw = false;
    redrawAccum = 0;
    syncEmissiveIntensity(lastDayFactor, lastReducedMotion);
    commitFrame(lastTime, lastDayFactor, lastReducedMotion);
  };

  // Paint an immediate nocturnal base frame so the CanvasTexture is valid before first tick
  commitFrame(0, 0, false);

  const isBeyondCullDistance = (
    cameraPos: THREE.Vector3 | readonly [number, number, number] | null | undefined,
  ): boolean => {
    if (!cameraPos) return false;
    targetMesh.getWorldPosition(scratchMeshPos);
    let cx = 0;
    let cy = 0;
    let cz = 0;
    if ('x' in cameraPos) {
      cx = cameraPos.x;
      cy = cameraPos.y;
      cz = cameraPos.z;
    } else {
      cx = cameraPos[0] ?? 0;
      cy = cameraPos[1] ?? 0;
      cz = cameraPos[2] ?? 0;
    }
    const dx = cx - scratchMeshPos.x;
    const dy = cy - scratchMeshPos.y;
    const dz = cz - scratchMeshPos.z;
    return dx * dx + dy * dy + dz * dz > MAX_ACTIVE_DIST_SQ;
  };

  const update = (
    dt: number,
    time: number,
    cameraPos: THREE.Vector3 | readonly [number, number, number] | null | undefined,
    nextActiveDrinkIndex: number,
    dayFactor: number,
    isIdle: boolean,
    reducedMotion: boolean,
    paused = false,
  ): void => {
    if (disposed) return;

    const clampedDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.25) : 0;
    const clampedDay = clamp01(dayFactor);
    lastTime = Number.isFinite(time) ? time : lastTime;
    lastReducedMotion = reducedMotion;

    let stateDirty = false;
    const normalizedNext = normalizeDrinkIndex(nextActiveDrinkIndex);
    if (normalizedNext !== activeDrinkIndex) {
      activeDrinkIndex = normalizedNext;
      dispenseFlashTimer = reducedMotion ? 0 : DISPENSE_FLASH_SEC;
      stateDirty = true;
    }

    if (Math.abs(clampedDay - lastDayFactor) > 0.05) {
      stateDirty = true;
    }

    if (stateDirty) {
      needsImmediateDraw = true;
    }

    if (!initialized) {
      initialized = true;
      needsImmediateDraw = false;
      redrawAccum = 0;
      syncEmissiveIntensity(clampedDay, reducedMotion);
      commitFrame(lastTime, clampedDay, reducedMotion);
      return;
    }

    const hidden = typeof document !== 'undefined' && document.hidden;
    const farCulled = isBeyondCullDistance(cameraPos);

    if (paused || hidden || isIdle || farCulled) {
      syncEmissiveIntensity(clampedDay, reducedMotion);
      if (stateDirty && !paused && !hidden && !farCulled) {
        needsImmediateDraw = false;
        redrawAccum = 0;
        commitFrame(lastTime, clampedDay, reducedMotion);
      }
      return;
    }

    if (dispenseFlashTimer > 0) {
      dispenseFlashTimer = Math.max(0, dispenseFlashTimer - clampedDt);
      if (dispenseFlashTimer === 0) {
        needsImmediateDraw = true;
      }
    }

    syncEmissiveIntensity(clampedDay, reducedMotion);

    if (needsImmediateDraw) {
      needsImmediateDraw = false;
      redrawAccum = 0;
      commitFrame(lastTime, clampedDay, reducedMotion);
      return;
    }

    if (reducedMotion) {
      return;
    }

    redrawAccum += clampedDt;
    if (redrawAccum < REDRAW_INTERVAL_SEC) {
      return;
    }
    redrawAccum = redrawAccum % REDRAW_INTERVAL_SEC;
    commitFrame(lastTime, clampedDay, reducedMotion);
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    clonedMaterial.map = null;
    clonedMaterial.emissiveMap = null;
    targetMesh.material = originalMaterial;
    if (clonedGeometry) {
      targetMesh.geometry = originalGeometry;
      clonedGeometry.dispose();
    }
    clonedMaterial.dispose();
    texture.dispose();
    // Zero out offscreen canvas backing store so WebKit frees IOSurface immediately
    canvas.width = 0;
    canvas.height = 0;
  };

  return {
    update,
    selectDrink,
    getActiveDrinkIndex: () => activeDrinkIndex,
    dispose,
  };
}
