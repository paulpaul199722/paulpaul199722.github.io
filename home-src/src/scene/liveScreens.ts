import * as THREE from 'three';
import type {
  LoadedIslandWorld,
  VinylMood,
  WeatherSnapshot,
  WorldState,
} from '../types/world';

export interface LiveScreensController {
  update(dt: number, elapsed: number, state: WorldState, isIdle: boolean): void;
  triggerVinylNudge(): void;
  dispose(): void;
}

type WeatherGlyphKind = 'sun' | 'moon' | 'cloud' | 'mist' | 'rain' | 'storm';

interface AttachedScreenRecord {
  mesh: THREE.Mesh;
  original: THREE.Material | THREE.Material[];
}

const CANVAS_W = 384;
const CANVAS_H = 192;
const HALF_W = 192;
const LOGICAL_W = 384;
const LOGICAL_H = 192;

const REDRAW_INTERVAL = 1 / 1.5; // Strictly 1.5 Hz max when active (~0.667s)
const VINYL_TARGET_OMEGA = 3.49; // 33.3 RPM = 3.49 rad/s
const TAU = Math.PI * 2;
const TOTAL_CODEX = 16;

const BG_OBSIDIAN = '#0F141A';
const CARD_FILL = '#141C26';
const TRACK_FILL = '#1B2533';
const BORDER_SUBTLE = 'rgba(148, 163, 184, 0.22)';
const GRID_LINE = 'rgba(148, 163, 184, 0.08)';
const TEXT_PRIMARY = '#F1F5F9';
const TEXT_MUTED = '#94A3B8';
const TEXT_DIM = '#64748B';
const AMBER = '#F59E0B';
const AMBER_BRIGHT = '#FCD34D';
const EMERALD = '#34D399';
const CYAN = '#38BDF8';

const ZONE_LABELS: readonly string[] = ['CTR', 'TST', 'CWB', 'KTN'];
const ZONE_CAPACITIES: readonly number[] = [180, 140, 160, 120];
const SEASON_LABELS: readonly string[] = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'];
const SEASON_COLORS: readonly string[] = ['#F9A8D4', '#34D399', '#F59E0B', '#93C5FD'];

const TWO_DIGIT: readonly string[] = Array.from({ length: 60 }, (_, i) =>
  i < 10 ? `0${i}` : `${i}`,
);

const SCREEN_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const SCREEN_FRAGMENT_SHADER = /* glsl */ `
uniform sampler2D uMap;
uniform float uHalf;
uniform float uBrightness;

varying vec2 vUv;

void main() {
  // Clamp strictly inside texel centers of each half to prevent cross-screen bleed
  float halfTexel = 0.5 / 384.0;
  float u = mix(uHalf + halfTexel, uHalf + 0.5 - halfTexel, clamp(vUv.x, 0.0, 1.0));
  float v = clamp(vUv.y, 0.0, 1.0);

  vec3 texel = texture2D(uMap, vec2(u, v)).rgb;

  // Crisp subtle OLED scanlines (96 lines) + soft bezel edge vignette
  float scan = 0.955 + 0.045 * sin(v * 603.18579);
  vec2 edge = clamp(vUv, 0.0, 1.0) * (1.0 - clamp(vUv, 0.0, 1.0));
  float vig = clamp(pow(max(edge.x * edge.y * 16.0, 0.0001), 0.15), 0.74, 1.0);
  float sheen = (1.0 - v) * (1.0 - vUv.x * 0.45) * 0.009;

  vec3 col = texel * (scan * vig * uBrightness) + vec3(0.014, 0.022, 0.032) * sheen;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

function createScreenMaterial(
  texture: THREE.Texture,
  halfOffset: number,
): THREE.ShaderMaterial {
  const mat = new THREE.ShaderMaterial({
    name: halfOffset < 0.25 ? 'Mat_Screen_HQ_Left' : 'Mat_Screen_HQ_Right',
    side: THREE.FrontSide,
    transparent: false,
    depthWrite: true,
    fog: false,
    toneMapped: true,
    uniforms: {
      uMap: { value: texture },
      uHalf: { value: halfOffset },
      uBrightness: { value: 1.04 },
    },
    vertexShader: SCREEN_VERTEX_SHADER,
    fragmentShader: SCREEN_FRAGMENT_SHADER,
  });
  mat.customProgramCacheKey = () => 'cp-screen-v2';
  return mat;
}

function createFallbackTexture(): THREE.DataTexture {
  const data = new Uint8Array([15, 20, 26, 255, 15, 20, 26, 255]);
  const tex = new THREE.DataTexture(data, 2, 1, THREE.RGBAFormat);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function resolveSeasonIndex(state: WorldState): number {
  const raw = Number.isFinite(state.targetSeason)
    ? state.targetSeason
    : Math.round(state.season);
  return ((Math.round(raw) % 4) + 4) % 4;
}

function resolveWeatherKind(weather: WeatherSnapshot, timePhase: number): WeatherGlyphKind {
  const code = weather.weatherCode;
  if (code >= 95 && code <= 99) return 'storm';
  if (
    weather.rainWeight >= 0.25 ||
    (code >= 51 && code <= 67) ||
    (code >= 80 && code <= 82)
  ) {
    return 'rain';
  }
  if (weather.mistWeight >= 0.4 || code === 45 || code === 48) return 'mist';
  if (code === 2 || code === 3) return 'cloud';
  const isDay = weather.source === 'fallback'
    ? timePhase >= 0.22 && timePhase <= 0.78
    : weather.isDay;
  return isDay ? 'sun' : 'moon';
}

function resolveWeatherLabel(weather: WeatherSnapshot, kind: WeatherGlyphKind): string {
  if (weather.labelEn && weather.source !== 'fallback') {
    return weather.labelEn.toUpperCase();
  }
  switch (kind) {
    case 'sun':
      return 'CLEAR';
    case 'moon':
      return 'CLEAR NIGHT';
    case 'cloud':
      return 'CLOUDY';
    case 'mist':
      return 'MIST';
    case 'rain':
      return 'RAIN';
    case 'storm':
      return 'STORM';
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const cr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + cr, y);
  ctx.lineTo(x + w - cr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + cr);
  ctx.lineTo(x + w, y + h - cr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - cr, y + h);
  ctx.lineTo(x + cr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - cr);
  ctx.lineTo(x, y + cr);
  ctx.quadraticCurveTo(x, y, x + cr, y);
  ctx.closePath();
}

function drawCloudSilhouette(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  fill: string,
): void {
  ctx.fillStyle = fill;
  ctx.beginPath();
  const r1 = 6.5 * scale;
  const r2 = 8.2 * scale;
  const r3 = 6.2 * scale;
  ctx.moveTo(cx - 8 * scale + r1, cy + 2 * scale);
  ctx.arc(cx - 8 * scale, cy + 2 * scale, r1, 0, TAU);
  ctx.moveTo(cx - 1 * scale + r2, cy - 3 * scale);
  ctx.arc(cx - 1 * scale, cy - 3 * scale, r2, 0, TAU);
  ctx.moveTo(cx + 8 * scale + r3, cy + 1 * scale);
  ctx.arc(cx + 8 * scale, cy + 1 * scale, r3, 0, TAU);
  ctx.fill();
  ctx.fillRect(cx - 9 * scale, cy + 1 * scale, 18 * scale, 7.5 * scale);
}

function drawWeatherGlyph(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  kind: WeatherGlyphKind,
): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'sun') {
    ctx.strokeStyle = AMBER_BRIGHT;
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 8; i += 1) {
      const a = (i * TAU) / 8;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(cx + cosA * 12, cy + sinA * 12);
      ctx.lineTo(cx + cosA * 17.5, cy + sinA * 17.5);
      ctx.stroke();
    }
    ctx.fillStyle = AMBER;
    ctx.beginPath();
    ctx.arc(cx, cy, 8.5, 0, TAU);
    ctx.fill();
  } else if (kind === 'moon') {
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.arc(cx - 1, cy, 11, 0, TAU);
    ctx.fill();
    ctx.fillStyle = CARD_FILL;
    ctx.beginPath();
    ctx.arc(cx + 4.8, cy - 2.8, 9.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(cx + 9.5, cy - 8.5, 2.6, 2.6);
    ctx.fillRect(cx + 12.5, cy + 3.5, 2.0, 2.0);
  } else if (kind === 'cloud') {
    drawCloudSilhouette(ctx, cx, cy + 1, 1.05, '#CBD5E1');
  } else if (kind === 'mist') {
    drawCloudSilhouette(ctx, cx, cy - 5, 0.8, '#94A3B8');
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy + 6);
    ctx.lineTo(cx + 12, cy + 6);
    ctx.moveTo(cx - 10, cy + 11.5);
    ctx.lineTo(cx + 15, cy + 11.5);
    ctx.moveTo(cx - 13, cy + 17);
    ctx.lineTo(cx + 6, cy + 17);
    ctx.stroke();
  } else if (kind === 'rain') {
    drawCloudSilhouette(ctx, cx, cy - 5, 0.92, '#94A3B8');
    ctx.strokeStyle = CYAN;
    ctx.lineWidth = 2.4;
    for (let i = -1; i <= 1; i += 1) {
      const rx = cx + i * 7.5;
      ctx.beginPath();
      ctx.moveTo(rx + 1.5, cy + 6);
      ctx.lineTo(rx - 2.5, cy + 15.5);
      ctx.stroke();
    }
  } else {
    drawCloudSilhouette(ctx, cx, cy - 6, 0.92, '#94A3B8');
    ctx.strokeStyle = AMBER_BRIGHT;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx + 1, cy + 3);
    ctx.lineTo(cx - 4, cy + 10.5);
    ctx.lineTo(cx + 1.5, cy + 10.5);
    ctx.lineTo(cx - 2.5, cy + 18);
    ctx.stroke();
    ctx.strokeStyle = CYAN;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy + 7);
    ctx.lineTo(cx - 12.5, cy + 14);
    ctx.moveTo(cx + 10, cy + 7);
    ctx.lineTo(cx + 7.5, cy + 14);
    ctx.stroke();
  }

  ctx.restore();
}

function drawLeftScreen(
  ctx: CanvasRenderingContext2D,
  sparkGrad: CanvasGradient | null,
  zoneLevels: Float32Array,
  sparkline: Float32Array,
  timePhase: number,
  elapsed: number,
  tickIndex: number,
  advanceData: boolean,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, HALF_W, CANVAS_H);
  ctx.clip();
  ctx.scale(0.5, 1);

  // Obsidian backdrop + architectural frame
  ctx.fillStyle = BG_OBSIDIAN;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  ctx.strokeStyle = GRID_LINE;
  ctx.lineWidth = 1;
  for (let gx = 64; gx < LOGICAL_W; gx += 64) {
    ctx.beginPath();
    ctx.moveTo(gx, 38);
    ctx.lineTo(gx, LOGICAL_H - 8);
    ctx.stroke();
  }

  drawRoundedRect(ctx, 6, 6, LOGICAL_W - 12, LOGICAL_H - 12, 7);
  ctx.strokeStyle = BORDER_SUBTLE;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Header: Live status dot + CHILLPARK // HK + live HKT HH:MM clock
  const pulseOn = (tickIndex & 1) === 0;
  ctx.fillStyle = pulseOn ? EMERALD : '#10B981';
  ctx.beginPath();
  ctx.arc(22, 23, 4.2, 0, TAU);
  ctx.fill();

  ctx.font = '700 15px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = TEXT_PRIMARY;
  ctx.fillText('CHILLPARK // HK', 34, 24);

  // Zero-allocation HKT (UTC+8) clock math
  const totalMinHkt = Math.floor(Date.now() / 60000) + 480;
  const hh = ((Math.floor(totalMinHkt / 60) % 24) + 24) % 24;
  const mm = ((totalMinHkt % 60) + 60) % 60;
  const sep = pulseOn ? ':' : ' ';
  ctx.textAlign = 'right';
  ctx.fillStyle = AMBER_BRIGHT;
  ctx.fillText(`${TWO_DIGIT[hh]}${sep}${TWO_DIGIT[mm]} HKT`, LOGICAL_W - 18, 24);

  ctx.strokeStyle = 'rgba(245, 158, 11, 0.30)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(16, 38);
  ctx.lineTo(LOGICAL_W - 16, 38);
  ctx.stroke();

  // Update HK parking bay occupancy levels & sparkline buffer
  const rushDip = 0.14 * Math.sin((timePhase - 0.32) * TAU);
  let totalOpen = 0;
  let avgLevel = 0;
  for (let i = 0; i < 4; i += 1) {
    const base = i === 0 ? 0.44 : i === 1 ? 0.62 : i === 2 ? 0.36 : 0.74;
    const wave =
      0.11 * Math.sin(elapsed * (0.28 + i * 0.09) + i * 1.9) +
      0.05 * Math.cos(elapsed * (0.61 + i * 0.11) + i * 0.7);
    const val = clamp01(base - rushDip + wave);
    zoneLevels[i] = val;
    avgLevel += val * 0.25;
    totalOpen += Math.round(val * ZONE_CAPACITIES[i]);
  }

  if (advanceData) {
    const len = sparkline.length;
    for (let i = 0; i < len - 1; i += 1) {
      sparkline[i] = sparkline[i + 1];
    }
    sparkline[len - 1] = avgLevel;
  }

  // Render 4 live district bay occupancy bars
  ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, monospace';
  const barX = 62;
  const barW = 248;
  const barH = 9;
  for (let i = 0; i < 4; i += 1) {
    const rowY = 52 + i * 16;
    const level = zoneLevels[i];
    const barColor = level >= 0.42 ? EMERALD : AMBER;

    ctx.textAlign = 'left';
    ctx.fillStyle = TEXT_MUTED;
    ctx.fillText(ZONE_LABELS[i], 18, rowY);

    drawRoundedRect(ctx, barX, rowY - barH * 0.5, barW, barH, 3);
    ctx.fillStyle = TRACK_FILL;
    ctx.fill();

    const fillW = Math.max(8, barW * level);
    drawRoundedRect(ctx, barX, rowY - barH * 0.5, fillW, barH, 3);
    ctx.fillStyle = barColor;
    ctx.fill();

    ctx.fillStyle = TEXT_PRIMARY;
    ctx.fillRect(barX + fillW - 3, rowY - barH * 0.5, 2.5, barH);

    ctx.textAlign = 'right';
    ctx.fillStyle = barColor;
    ctx.fillText(`${Math.round(level * 100)}%`, LOGICAL_W - 18, rowY);
  }

  // Animated mini sparkline telemetry card
  drawRoundedRect(ctx, 16, 114, LOGICAL_W - 32, 64, 6);
  ctx.fillStyle = CARD_FILL;
  ctx.fill();
  ctx.strokeStyle = BORDER_SUBTLE;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = TEXT_DIM;
  ctx.fillText('LIVE BAY TREND', 26, 127);

  ctx.textAlign = 'right';
  ctx.fillStyle = EMERALD;
  ctx.fillText(`${totalOpen} BAYS OPEN`, LOGICAL_W - 26, 127);

  const plotX = 26;
  const plotW = LOGICAL_W - 52;
  const plotTop = 136;
  const plotBot = 171;
  const plotH = plotBot - plotTop;

  ctx.strokeStyle = GRID_LINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(plotX, plotTop + plotH * 0.5);
  ctx.lineTo(plotX + plotW, plotTop + plotH * 0.5);
  ctx.stroke();

  const count = sparkline.length;
  const stepX = plotW / (count - 1);

  ctx.beginPath();
  for (let i = 0; i < count; i += 1) {
    const sx = plotX + i * stepX;
    const sy = plotBot - clamp01(sparkline[i]) * plotH;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.lineTo(plotX + plotW, plotBot);
  ctx.lineTo(plotX, plotBot);
  ctx.closePath();
  ctx.fillStyle = sparkGrad ?? 'rgba(245, 158, 11, 0.22)';
  ctx.fill();

  ctx.beginPath();
  let lastX = plotX;
  let lastY = plotBot;
  for (let i = 0; i < count; i += 1) {
    lastX = plotX + i * stepX;
    lastY = plotBot - clamp01(sparkline[i]) * plotH;
    if (i === 0) ctx.moveTo(lastX, lastY);
    else ctx.lineTo(lastX, lastY);
  }
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.fillStyle = 'rgba(52, 211, 153, 0.35)';
  ctx.beginPath();
  ctx.arc(lastX, lastY, 5.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = EMERALD;
  ctx.beginPath();
  ctx.arc(lastX, lastY, 3.0, 0, TAU);
  ctx.fill();

  ctx.restore();
}

function drawRightScreen(
  ctx: CanvasRenderingContext2D,
  spectrumBars: Float32Array,
  spectrumPeaks: Float32Array,
  weather: WeatherSnapshot,
  seasonIdx: number,
  discoveredCount: number,
  mood: VinylMood | null,
  vinylOmega: number,
  timePhase: number,
  elapsed: number,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(HALF_W, 0, HALF_W, CANVAS_H);
  ctx.clip();
  ctx.translate(HALF_W, 0);
  ctx.scale(0.5, 1);

  // Obsidian backdrop + architectural frame
  ctx.fillStyle = BG_OBSIDIAN;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  drawRoundedRect(ctx, 6, 6, LOGICAL_W - 12, LOGICAL_H - 12, 7);
  ctx.strokeStyle = BORDER_SUBTLE;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Header: OBSERVATORY + colored Season pill
  ctx.fillStyle = AMBER;
  ctx.beginPath();
  ctx.arc(22, 23, 3.8, 0, TAU);
  ctx.fill();

  ctx.font = '700 14px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = TEXT_PRIMARY;
  ctx.fillText('OBSERVATORY', 34, 24);

  const seasonLabel = SEASON_LABELS[seasonIdx] ?? 'SPRING';
  const seasonColor = SEASON_COLORS[seasonIdx] ?? EMERALD;
  drawRoundedRect(ctx, LOGICAL_W - 106, 13, 88, 20, 4);
  ctx.fillStyle = CARD_FILL;
  ctx.fill();
  ctx.strokeStyle = seasonColor;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = seasonColor;
  ctx.fillText(seasonLabel, LOGICAL_W - 62, 24);

  ctx.strokeStyle = 'rgba(245, 158, 11, 0.30)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(16, 38);
  ctx.lineTo(LOGICAL_W - 16, 38);
  ctx.stroke();

  // Upper-left card: Vector Weather Glyph + Temp + Condition + Wind
  drawRoundedRect(ctx, 16, 46, 214, 62, 6);
  ctx.fillStyle = CARD_FILL;
  ctx.fill();
  ctx.strokeStyle = BORDER_SUBTLE;
  ctx.lineWidth = 1;
  ctx.stroke();

  const glyphKind = resolveWeatherKind(weather, timePhase);
  drawWeatherGlyph(ctx, 48, 77, glyphKind);

  const tempStr = weather.tempC !== null ? `${Math.round(weather.tempC)}°C` : '--°C';
  ctx.font = '700 22px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = TEXT_PRIMARY;
  ctx.fillText(tempStr, 80, 68);

  const condLabel = resolveWeatherLabel(weather, glyphKind);
  ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = glyphKind === 'rain' || glyphKind === 'storm' ? CYAN : AMBER_BRIGHT;
  ctx.fillText(condLabel, 80, 91);

  ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = TEXT_DIM;
  ctx.fillText(`${Math.round(weather.windKmh)} KM/H`, 220, 91);

  // Upper-right card: Codex Discovery Counter (X/16)
  drawRoundedRect(ctx, 238, 46, 130, 62, 6);
  ctx.fillStyle = CARD_FILL;
  ctx.fill();
  ctx.strokeStyle = BORDER_SUBTLE;
  ctx.lineWidth = 1;
  ctx.stroke();

  const safeCount = Math.max(0, Math.min(TOTAL_CODEX, Math.round(discoveredCount)));
  const isComplete = safeCount >= TOTAL_CODEX;
  ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = TEXT_MUTED;
  ctx.fillText('CODEX', 250, 60);

  ctx.font = '700 22px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = isComplete ? EMERALD : AMBER_BRIGHT;
  ctx.fillText(`${safeCount}/${TOTAL_CODEX}`, 250, 81);

  drawRoundedRect(ctx, 250, 96, 106, 5, 2.5);
  ctx.fillStyle = TRACK_FILL;
  ctx.fill();
  if (safeCount > 0) {
    drawRoundedRect(ctx, 250, 96, Math.max(6, (106 * safeCount) / TOTAL_CODEX), 5, 2.5);
    ctx.fillStyle = isComplete ? EMERALD : AMBER;
    ctx.fill();
  }

  // Lower deck: Live 8-bar Audio Spectrum & Vinyl RPM status
  drawRoundedRect(ctx, 16, 114, LOGICAL_W - 32, 64, 6);
  ctx.fillStyle = CARD_FILL;
  ctx.fill();
  ctx.strokeStyle = BORDER_SUBTLE;
  ctx.lineWidth = 1;
  ctx.stroke();

  const moodActive = mood !== null;
  const moodLabel =
    mood === 'hearth'
      ? 'AUDIO // HEARTH'
      : mood === 'rain'
        ? 'AUDIO // RAIN'
        : mood === 'lofi'
          ? 'AUDIO // LO-FI'
          : 'AUDIO // STANDBY';
  const moodColor =
    mood === 'hearth'
      ? AMBER
      : mood === 'rain'
        ? CYAN
        : mood === 'lofi'
          ? EMERALD
          : TEXT_DIM;

  ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = moodColor;
  ctx.fillText(moodLabel, 26, 127);

  const spinning = moodActive || vinylOmega > 0.35;
  ctx.textAlign = 'right';
  ctx.fillStyle = spinning ? AMBER_BRIGHT : TEXT_DIM;
  ctx.fillText(spinning ? '33.3 RPM' : '0.0 RPM', LOGICAL_W - 26, 127);

  // 8-bar segmented equalizer spectrum
  const specX = 26;
  const specBot = 171;
  const specH = 33;
  const barW = 34;
  const barGap = 8.5;
  const segments = 5;
  const segH = 4.6;
  const segGap = 2.0;

  for (let i = 0; i < 8; i += 1) {
    let target = 0.08;
    if (moodActive) {
      const f1 = 2.3 + i * 0.78;
      const f2 = 4.1 + (7 - i) * 0.55;
      const profile =
        mood === 'hearth'
          ? 0.92 - i * 0.06
          : mood === 'rain'
            ? 0.62 + 0.28 * Math.sin((i / 7) * Math.PI)
            : 0.85 - Math.abs(i - 2.5) * 0.07;
      const wave =
        0.5 +
        0.34 * Math.sin(elapsed * f1 + i * 1.37) +
        0.22 * Math.cos(elapsed * f2 - i * 0.91);
      target = clamp01(0.18 + wave * profile * 0.82);
    }
    const prev = spectrumBars[i];
    const next = prev + (target - prev) * (moodActive ? 0.72 : 0.55);
    spectrumBars[i] = next;
    spectrumPeaks[i] = next > spectrumPeaks[i] ? next : Math.max(next, spectrumPeaks[i] - 0.12);

    const bx = specX + i * (barW + barGap);
    const activeSegs = moodActive ? Math.max(1, Math.round(next * segments)) : 0;

    for (let s = 0; s < segments; s += 1) {
      const sy = specBot - (s + 1) * segH - s * segGap;
      if (s < activeSegs) {
        ctx.fillStyle = s >= 4 ? AMBER_BRIGHT : s >= 2 ? moodColor : EMERALD;
      } else {
        ctx.fillStyle = s === 0 && !moodActive ? '#243244' : TRACK_FILL;
      }
      ctx.fillRect(bx, sy, barW, segH);
    }

    if (moodActive && spectrumPeaks[i] > 0.15) {
      const peakY = specBot - clamp01(spectrumPeaks[i]) * specH;
      ctx.fillStyle = TEXT_PRIMARY;
      ctx.fillRect(bx, Math.max(136, peakY - 2), barW, 2);
    }
  }

  ctx.restore();
}

function attachScreenTarget(
  target: THREE.Object3D | null,
  material: THREE.ShaderMaterial,
  outRecords: AttachedScreenRecord[],
): void {
  if (!target) return;
  target.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    outRecords.push({ mesh: obj, original: obj.material });
    obj.material = material;
    obj.castShadow = false;
    obj.receiveShadow = false;
  });
}

const BOOT_FALLBACK_WEATHER: WeatherSnapshot = {
  source: 'fallback',
  tempC: null,
  weatherCode: 0,
  windKmh: 10,
  rainWeight: 0,
  mistWeight: 0.08,
  windNorm: 0.25,
  isDay: true,
  labelZh: '晴',
  labelEn: 'Clear',
  updatedAt: 0,
};

export function createLiveScreens(
  scene: THREE.Scene,
  world: LoadedIslandWorld,
): LiveScreensController {
  let ctx: CanvasRenderingContext2D | null = null;
  let screenTexture: THREE.Texture;
  let sparkGrad: CanvasGradient | null = null;

  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
    const maybeCtx = canvas.getContext('2d');
    if (maybeCtx) {
      ctx = maybeCtx;
      const canvasTex = new THREE.CanvasTexture(canvas);
      // Matches Blender->glTF UVMap where (0,0) is Top-Left and (1,1) is Bottom-Right
      canvasTex.flipY = false;
      canvasTex.colorSpace = THREE.SRGBColorSpace;
      canvasTex.generateMipmaps = false;
      canvasTex.minFilter = THREE.LinearFilter;
      canvasTex.magFilter = THREE.LinearFilter;
      canvasTex.wrapS = THREE.ClampToEdgeWrapping;
      canvasTex.wrapT = THREE.ClampToEdgeWrapping;
      screenTexture = canvasTex;

      sparkGrad = ctx.createLinearGradient(0, 136, 0, 171);
      sparkGrad.addColorStop(0, 'rgba(245, 158, 11, 0.34)');
      sparkGrad.addColorStop(1, 'rgba(245, 158, 11, 0.02)');
    } else {
      screenTexture = createFallbackTexture();
    }
  } else {
    screenTexture = createFallbackTexture();
  }

  const leftMat = createScreenMaterial(screenTexture, 0.0);
  const rightMat = createScreenMaterial(screenTexture, 0.5);

  const attachedScreens: AttachedScreenRecord[] = [];
  const leftObj =
    scene.getObjectByName('Screen_HQ_Left') ??
    world.root.getObjectByName('Screen_HQ_Left') ??
    null;
  const rightObj =
    scene.getObjectByName('Screen_HQ_Right') ??
    world.root.getObjectByName('Screen_HQ_Right') ??
    null;
  attachScreenTarget(leftObj, leftMat, attachedScreens);
  attachScreenTarget(rightObj, rightMat, attachedScreens);

  const vinylPivot =
    world.pivots.get('Pivot_HQ_Vinyl') ??
    scene.getObjectByName('Pivot_HQ_Vinyl') ??
    world.root.getObjectByName('Pivot_HQ_Vinyl') ??
    null;
  if (vinylPivot) {
    vinylPivot.matrixAutoUpdate = true;
  }
  const vinylBaseRy = vinylPivot ? vinylPivot.rotation.y : 0;

  // Pre-allocated telemetry buffers (zero per-frame heap allocations)
  const zoneLevels = new Float32Array(4);
  const sparkline = new Float32Array(20);
  for (let i = 0; i < sparkline.length; i += 1) {
    sparkline[i] = 0.5 + 0.09 * Math.sin(i * 0.45);
  }
  const spectrumBars = new Float32Array(8);
  const spectrumPeaks = new Float32Array(8);

  // Initial boot paint so Frame 0 / prewarm renders populated monitors immediately
  if (ctx) {
    drawLeftScreen(ctx, sparkGrad, zoneLevels, sparkline, 0.86, 0, 0, false);
    drawRightScreen(
      ctx,
      spectrumBars,
      spectrumPeaks,
      BOOT_FALLBACK_WEATHER,
      0,
      0,
      null,
      0,
      0.86,
      0,
    );
    screenTexture.needsUpdate = true;
  }

  let disposed = false;
  let hasUpdatedOnce = false;
  let redrawAccum = 0;
  let tickIndex = 0;

  let prevMood: VinylMood | null = null;
  let prevWeatherRef: WeatherSnapshot | null = null;
  let prevWeatherCode = -1;
  let prevWeatherTempKey = -99999;
  let prevWeatherUpdatedAt = -1;
  let prevWeatherIsDay = true;
  let prevSeasonIdx = -1;
  let prevSeasonRounded = -1;
  let prevDiscoveredCount = -1;

  let vinylOmega = 0;
  let vinylAngle = 0;
  let nudgeImpulse = 0;
  let lastIsPlaying = false;

  function triggerVinylNudge(): void {
    if (disposed) return;
    nudgeImpulse = lastIsPlaying ? 1.85 : VINYL_TARGET_OMEGA;
  }

  function update(
    dt: number,
    elapsed: number,
    state: WorldState,
    isIdle: boolean,
  ): void {
    if (disposed) return;

    const safeDt = dt > 0 ? (dt < 0.1 ? dt : 0.1) : 0;
    const mood: VinylMood | null = state.musicMood ?? null;
    const isPlaying = mood === 'hearth' || mood === 'rain' || mood === 'lofi';
    lastIsPlaying = isPlaying;

    // 1. HQ Vinyl Turntable (33.3 RPM motor ramp + flywheel inertia + nudge impulse)
    const spinDt = state.reducedMotion ? 0 : safeDt;
    if (spinDt > 0) {
      if (nudgeImpulse > 0.002) {
        nudgeImpulse *= Math.exp(-1.9 * spinDt);
      } else {
        nudgeImpulse = 0;
      }

      const targetOmega = (isPlaying ? VINYL_TARGET_OMEGA : 0) + nudgeImpulse;
      const accelerating = targetOmega > vinylOmega;
      const smoothRate = accelerating ? (nudgeImpulse > 0.4 ? 6.5 : 2.8) : 1.65;
      vinylOmega += (targetOmega - vinylOmega) * (1 - Math.exp(-smoothRate * spinDt));
      if (!isPlaying && nudgeImpulse === 0 && vinylOmega < 0.004) {
        vinylOmega = 0;
      }

      if (vinylPivot && vinylOmega > 0) {
        vinylAngle = (vinylAngle + vinylOmega * spinDt) % TAU;
        vinylPivot.rotation.y = vinylBaseRy - vinylAngle;
      }
    }

    // 2. Subtle diurnal OLED luminance balance (zero heap allocations)
    const daySin = Math.sin((state.timePhase - 0.25) * TAU);
    const brightness = 0.96 + 0.22 * (daySin > 0 ? daySin : 0);
    leftMat.uniforms.uBrightness.value = brightness;
    rightMat.uniforms.uBrightness.value = brightness;

    if (!ctx) return;

    // 3. Strict 1.5 Hz active / 0 Hz idle throttling with immediate dirty-state redraw
    const weather = state.weather;
    const weatherTempKey =
      weather.tempC === null ? -9999 : Math.round(weather.tempC * 10);
    const seasonIdx = resolveSeasonIndex(state);
    const seasonRounded = ((Math.round(state.season) % 4) + 4) % 4;
    const discoveredCount = state.discoveredIds ? state.discoveredIds.length : 0;

    const dirty =
      !hasUpdatedOnce ||
      mood !== prevMood ||
      weather !== prevWeatherRef ||
      weather.weatherCode !== prevWeatherCode ||
      weatherTempKey !== prevWeatherTempKey ||
      weather.updatedAt !== prevWeatherUpdatedAt ||
      weather.isDay !== prevWeatherIsDay ||
      seasonIdx !== prevSeasonIdx ||
      seasonRounded !== prevSeasonRounded ||
      discoveredCount !== prevDiscoveredCount;

    let shouldRedraw = false;
    let advanceData = false;

    if (dirty) {
      shouldRedraw = true;
      advanceData = !hasUpdatedOnce;
      redrawAccum = 0;
    } else if (!isIdle) {
      redrawAccum += safeDt;
      if (redrawAccum >= REDRAW_INTERVAL) {
        shouldRedraw = true;
        advanceData = !state.reducedMotion;
        redrawAccum -= REDRAW_INTERVAL;
        if (redrawAccum >= REDRAW_INTERVAL) redrawAccum = 0;
      }
    }

    if (!shouldRedraw) return;

    hasUpdatedOnce = true;
    prevMood = mood;
    prevWeatherRef = weather;
    prevWeatherCode = weather.weatherCode;
    prevWeatherTempKey = weatherTempKey;
    prevWeatherUpdatedAt = weather.updatedAt;
    prevWeatherIsDay = weather.isDay;
    prevSeasonIdx = seasonIdx;
    prevSeasonRounded = seasonRounded;
    prevDiscoveredCount = discoveredCount;

    if (advanceData) {
      tickIndex = (tickIndex + 1) & 0xffff;
    }

    drawLeftScreen(
      ctx,
      sparkGrad,
      zoneLevels,
      sparkline,
      state.timePhase,
      elapsed,
      tickIndex,
      advanceData,
    );
    drawRightScreen(
      ctx,
      spectrumBars,
      spectrumPeaks,
      weather,
      seasonIdx,
      discoveredCount,
      mood,
      vinylOmega,
      state.timePhase,
      elapsed,
    );
    screenTexture.needsUpdate = true;
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;

    for (let i = 0; i < attachedScreens.length; i += 1) {
      const rec = attachedScreens[i];
      rec.mesh.material = rec.original;
    }
    attachedScreens.length = 0;

    leftMat.dispose();
    rightMat.dispose();
    screenTexture.dispose();
    ctx = null;
    sparkGrad = null;
  }

  return {
    update,
    triggerVinylNudge,
    dispose,
  };
}
