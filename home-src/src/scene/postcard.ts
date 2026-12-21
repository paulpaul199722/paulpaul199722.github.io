import type * as THREE from 'three';
import type { FilmGrade, LangCode, SeasonIndex, WorldState } from '../types/world';

export interface PostcardOptions {
  renderer: THREE.WebGLRenderer;
  renderFrame: () => void;
  state: WorldState;
  discoveredCount: number;
  totalCodex: number;
  filmGrade?: FilmGrade;
  blueprintMode?: boolean;
}

export interface PostcardResult {
  filename: string;
  width: number;
  height: number;
  byteLength: number;
}

const DESKTOP_WIDTH = 1920;
const DESKTOP_HEIGHT = 1200;
const MOBILE_WIDTH = 1440;
const MOBILE_HEIGHT = 900;
const OBJECT_URL_REVOKE_MS = 4000;

const OBSIDIAN_BG = '#0C1016';
const AMBER_HAIRLINE = 'rgba(217,168,94,0.48)';
const AMBER_CORNER = 'rgba(217,168,94,0.78)';
const AMBER_TEXT = '#E6C080';
const AMBER_BADGE_FILL = 'rgba(217,168,94,0.12)';
const IVORY_TEXT = '#F3EEE5';
const MUTED_TEXT = 'rgba(238,232,222,0.64)';

const WORDMARK_FONT_FAMILY =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang HK", "Noto Sans TC", "Helvetica Neue", sans-serif';
const MONO_FONT_FAMILY =
  '"SF Mono", ui-monospace, "JetBrains Mono", Menlo, Consolas, "PingFang HK", "Noto Sans TC", monospace';

const SEASON_LABELS: Record<LangCode, Record<SeasonIndex, string>> = {
  zh: { 0: '春', 1: '夏', 2: '秋', 3: '冬' },
  en: { 0: 'SPRING', 1: 'SUMMER', 2: 'AUTUMN', 3: 'WINTER' },
};

type NonClassicFilmGrade = Exclude<FilmGrade, 'classic'>;

interface FilmGradeStyle {
  readonly zh: string;
  readonly en: string;
  readonly accent: string;
}

const FILM_GRADE_STYLES: Record<NonClassicFilmGrade, FilmGradeStyle> = {
  noir: { zh: '青金夜港', en: 'NOIR', accent: '#68B6D6' },
  fuji: { zh: '富士日系', en: 'FUJI', accent: '#7CC4A6' },
  kodak: { zh: '暖陽膠卷', en: 'KODAK', accent: '#E8A85B' },
};

function resolveActiveFilmGrade(opts: PostcardOptions): NonClassicFilmGrade | null {
  const blueprintActive = opts.blueprintMode ?? Boolean(opts.state.blueprintMode);
  if (blueprintActive) return null;
  const grade = opts.filmGrade ?? opts.state.filmGrade;
  if (grade === 'noir' || grade === 'fuji' || grade === 'kodak') {
    return grade;
  }
  return null;
}

function pad2(n: number): string {
  const v = Math.trunc(Math.abs(n));
  return v < 10 ? `0${v}` : String(v);
}

function resolveSeasonIndex(raw: number): SeasonIndex {
  const idx = ((Math.round(raw) % 4) + 4) % 4;
  if (idx === 1 || idx === 2 || idx === 3) return idx;
  return 0;
}

function formatClock24(timePhase: number): string {
  const safe = Number.isFinite(timePhase) ? timePhase : 0.76;
  const wrapped = ((safe % 1) + 1) % 1;
  const totalMinutes = Math.round(wrapped * 1440) % 1440;
  return `${pad2(Math.floor(totalMinutes / 60))}:${pad2(totalMinutes % 60)}`;
}

function computeCoverCrop(
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
): { sx: number; sy: number; sw: number; sh: number } {
  const srcAspect = srcW / srcH;
  const dstAspect = dstW / dstH;
  if (srcAspect > dstAspect) {
    const sw = srcH * dstAspect;
    return { sx: (srcW - sw) * 0.5, sy: 0, sw, sh: srcH };
  }
  const sh = srcW / dstAspect;
  return { sx: 0, sy: (srcH - sh) * 0.5, sw: srcW, sh };
}

function drawTrackedLeftText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  trackingPx: number,
): void {
  if (trackingPx <= 0 || text.length <= 1) {
    ctx.fillText(text, x, y);
    return;
  }
  let cursor = x;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    ctx.fillText(ch, cursor, y);
    cursor += ctx.measureText(ch).width + trackingPx;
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
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCornerTicks(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tick: number,
  strokeStyle: string = AMBER_CORNER,
): void {
  const x0 = x + 0.5;
  const y0 = y + 0.5;
  const x1 = x + w - 0.5;
  const y1 = y + h - 0.5;

  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x0, y0 + tick);
  ctx.lineTo(x0, y0);
  ctx.lineTo(x0 + tick, y0);

  ctx.moveTo(x1 - tick, y0);
  ctx.lineTo(x1, y0);
  ctx.lineTo(x1, y0 + tick);

  ctx.moveTo(x0, y1 - tick);
  ctx.lineTo(x0, y1);
  ctx.lineTo(x0 + tick, y1);

  ctx.moveTo(x1 - tick, y1);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x1, y1 - tick);
  ctx.stroke();
}

function dataUrlToBlob(dataUrl: string): Blob {
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: 'image/png' });
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
          return;
        }
        try {
          resolve(dataUrlToBlob(canvas.toDataURL('image/png')));
        } catch (err) {
          reject(err);
        }
      }, 'image/png');
      return;
    }
    try {
      resolve(dataUrlToBlob(canvas.toDataURL('image/png')));
    } catch (err) {
      reject(err);
    }
  });
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  if (
    typeof document === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    return;
  }
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.rel = 'noopener';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  const schedule = typeof window !== 'undefined' ? window.setTimeout : setTimeout;
  schedule(() => {
    URL.revokeObjectURL(objectUrl);
  }, OBJECT_URL_REVOKE_MS);
}

/**
 * Lazily imported 2x editorial Postcard exporter (0 B cold payload).
 * Renders the 3D WebGL frame synchronously before Canvas2D drawImage so output
 * is guaranteed non-blank even with preserveDrawingBuffer: false.
 */
export async function capturePostcard(opts: PostcardOptions): Promise<PostcardResult> {
  const dpr =
    typeof window !== 'undefined' && Number.isFinite(window.devicePixelRatio)
      ? window.devicePixelRatio
      : 1;
  const useCompact = opts.state.isMobileViewport || dpr > 2;
  const width = useCompact ? MOBILE_WIDTH : DESKTOP_WIDTH;
  const height = useCompact ? MOBILE_HEIGHT : DESKTOP_HEIGHT;
  const scale = width / DESKTOP_WIDTH;

  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;

  const ctx = offscreen.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to acquire 2D context for postcard capture');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Sleek obsidian architectural frame backdrop
  ctx.fillStyle = OBSIDIAN_BG;
  ctx.fillRect(0, 0, width, height);

  const pad = Math.round(48 * scale);
  const footerH = Math.round(124 * scale);
  const frameX = pad;
  const frameY = pad;
  const frameW = width - pad * 2;
  const frameH = height - pad - footerH;

  // Synchronous WebGL render on the exact frame BEFORE drawImage
  opts.renderFrame();
  const srcCanvas = opts.renderer.domElement;
  if (srcCanvas.width > 0 && srcCanvas.height > 0) {
    const crop = computeCoverCrop(srcCanvas.width, srcCanvas.height, frameW, frameH);
    ctx.save();
    ctx.beginPath();
    ctx.rect(frameX, frameY, frameW, frameH);
    ctx.clip();
    ctx.drawImage(
      srcCanvas,
      crop.sx,
      crop.sy,
      crop.sw,
      crop.sh,
      frameX,
      frameY,
      frameW,
      frameH,
    );
    ctx.restore();
  }

  const activeFilmGrade = resolveActiveFilmGrade(opts);
  const filmStyle = activeFilmGrade ? FILM_GRADE_STYLES[activeFilmGrade] : null;

  // 1px editorial inner hairline + subtle corner ticks (tinted by active Film Look)
  ctx.save();
  ctx.lineWidth = 1;
  if (filmStyle) {
    ctx.globalAlpha = 0.52;
    ctx.strokeStyle = filmStyle.accent;
    ctx.strokeRect(frameX + 0.5, frameY + 0.5, frameW - 1, frameH - 1);
    ctx.globalAlpha = 0.84;
    drawCornerTicks(ctx, frameX, frameY, frameW, frameH, Math.round(10 * scale), filmStyle.accent);
  } else {
    ctx.strokeStyle = AMBER_HAIRLINE;
    ctx.strokeRect(frameX + 0.5, frameY + 0.5, frameW - 1, frameH - 1);
    drawCornerTicks(ctx, frameX, frameY, frameW, frameH, Math.round(10 * scale), AMBER_CORNER);
  }
  ctx.restore();

  // Editorial footer typography & metadata
  const now = new Date();
  const yyyy = String(now.getFullYear());
  const mo = pad2(now.getMonth() + 1);
  const dd = pad2(now.getDate());
  const hh = pad2(now.getHours());
  const mi = pad2(now.getMinutes());
  const dateStamp = `${yyyy}.${mo}.${dd}`;
  const filmSlug = activeFilmGrade ? `-${activeFilmGrade}` : '';
  const filename = `chillpark-island-${yyyy}${mo}${dd}-${hh}${mi}${filmSlug}.png`;

  const footerTop = frameY + frameH;
  const topRowY = footerTop + Math.round(50 * scale);
  const subRowY = footerTop + Math.round(84 * scale);

  // Left: wordmark + Hong Kong coordinates
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = AMBER_TEXT;
  ctx.font = `600 ${Math.round(22 * scale)}px ${WORDMARK_FONT_FAMILY}`;
  drawTrackedLeftText(ctx, 'CHILLPARK ISLAND', frameX, topRowY, 3.4 * scale);

  ctx.fillStyle = MUTED_TEXT;
  ctx.font = `500 ${Math.round(13 * scale)}px ${MONO_FONT_FAMILY}`;
  ctx.fillText('22.32°N  114.17°E  HONG KONG', frameX, subRowY);

  // Right: localized season + 24h clock + Codex badge + date stamp
  const lang: LangCode = opts.state.lang === 'en' ? 'en' : 'zh';
  const seasonIdx = resolveSeasonIndex(opts.state.targetSeason);
  const seasonText = SEASON_LABELS[lang][seasonIdx];
  const clockText = formatClock24(opts.state.timePhase);
  const discovered = Math.max(0, Math.round(opts.discoveredCount));
  const total = Math.max(1, Math.round(opts.totalCodex));
  const badgeText =
    lang === 'zh' ? `圖鑑 ${discovered}/${total}` : `CODEX ${discovered}/${total}`;

  const rightEdge = frameX + frameW;
  const badgeFontPx = Math.round(14 * scale);
  ctx.font = `600 ${badgeFontPx}px ${MONO_FONT_FAMILY}`;
  const badgeTextW = ctx.measureText(badgeText).width;
  const badgePadX = Math.round(14 * scale);
  const badgeH = Math.round(30 * scale);
  const badgeW = Math.round(badgeTextW + badgePadX * 2);
  const badgeX = rightEdge - badgeW;
  const badgeY = topRowY - Math.round(21 * scale);

  drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, Math.round(6 * scale));
  ctx.fillStyle = AMBER_BADGE_FILL;
  ctx.fill();
  ctx.strokeStyle = AMBER_HAIRLINE;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = AMBER_TEXT;
  ctx.fillText(badgeText, badgeX + badgeW * 0.5, badgeY + badgeH * 0.5 + 0.5);

  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `500 ${Math.round(17 * scale)}px ${WORDMARK_FONT_FAMILY}`;
  const metaGap = Math.round(18 * scale);
  const metaRightX = badgeX - metaGap;
  if (filmStyle) {
    const filmLabel = filmStyle[lang];
    const suffixText = `· ${seasonText} · ${clockText}`;
    const fullW = ctx.measureText(`${filmLabel} ${suffixText}`).width;
    const labelW = ctx.measureText(filmLabel).width;
    ctx.fillStyle = IVORY_TEXT;
    ctx.fillText(suffixText, metaRightX, topRowY);
    ctx.fillStyle = filmStyle.accent;
    ctx.fillText(filmLabel, metaRightX - (fullW - labelW), topRowY);
  } else {
    ctx.fillStyle = IVORY_TEXT;
    ctx.fillText(`${seasonText}  ·  ${clockText}`, metaRightX, topRowY);
  }

  const tempC = opts.state.weather.tempC;
  const hasTemp = tempC !== null && Number.isFinite(tempC);
  const dateLine = hasTemp ? `${Math.round(tempC)}°C  ·  ${dateStamp}` : dateStamp;
  ctx.fillStyle = MUTED_TEXT;
  ctx.font = `500 ${Math.round(13 * scale)}px ${MONO_FONT_FAMILY}`;
  ctx.fillText(dateLine, rightEdge, subRowY);

  const blob = await canvasToPngBlob(offscreen);
  offscreen.width = 0;
  offscreen.height = 0;
  triggerBlobDownload(blob, filename);

  return {
    filename,
    width,
    height,
    byteLength: blob.size,
  };
}
