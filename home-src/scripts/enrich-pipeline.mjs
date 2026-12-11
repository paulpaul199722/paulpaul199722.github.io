#!/usr/bin/env node
/**
 * Repeatable AI-to-Blender Art Enrichment Pipeline (`enrich-pipeline.mjs`)
 *
 * Reads `home-src/blender/art_manifest.json` as the single source of truth and executes:
 *   Step 1: Composites `Sanctuary_Art_Atlas.png` (1024x1024 RGB) + `sanctuary_art_uv.json`
 *           and generates seamless tileable `512x512` RGB PBR textures in `blender/textures/pbr/`,
 *           validating Desktop/Mobile simulated WebP budgets.
 *   Step 2 (unless --atlas-only): Runs headless Blender 5.3 `export_japan_world.py`.
 *   Step 3 (unless --atlas-only): Runs `optimize-japan-glb.mjs --profile both --json`
 *           and cleans up temporary `japan_sanctuary_raw.glb`.
 *   Step 4 (if --build): Runs `npm run build` in `home-src/`.
 *
 * Works cleanly from repository root, `home-src/`, or any git worktree.
 */

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const HOME_SRC_DIR = path.resolve(SCRIPT_DIR, '..');
const REPO_ROOT = path.resolve(HOME_SRC_DIR, '..');
const DEFAULT_MANIFEST_PATH = path.join(HOME_SRC_DIR, 'blender', 'art_manifest.json');
const DEFAULT_BLENDER_BINARY = '/Applications/Blender.app/Contents/MacOS/Blender';

/**
 * Resolve `sharp` from local `home-src/node_modules/sharp`, falling back to
 * the git common repo's `home-src/node_modules/sharp` when running inside a worktree.
 */
async function loadSharp() {
  const candidates = [HOME_SRC_DIR];
  try {
    const commonDir = execFileSync('git', ['rev-parse', '--git-common-dir'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (commonDir) {
      candidates.push(path.join(path.resolve(REPO_ROOT, commonDir, '..'), 'home-src'));
    }
  } catch {
    // Non-git environment; rely on local resolution.
  }

  for (const dir of candidates) {
    const pkgJson = path.join(dir, 'node_modules', 'sharp', 'package.json');
    if (fs.existsSync(pkgJson)) {
      return createRequire(path.join(dir, 'package.json'))('sharp');
    }
  }

  const mod = await import('sharp');
  return mod.default;
}

function resolveManifestPath(relPath) {
  if (path.isAbsolute(relPath)) return relPath;
  const normalized = relPath.replace(/^home-src[\\/]/, '');
  return path.resolve(HOME_SRC_DIR, normalized);
}

function escapeXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function printHelp() {
  console.log(`Usage: node home-src/scripts/enrich-pipeline.mjs [options]

Options:
  --manifest <path>   Manifest JSON path (default: home-src/blender/art_manifest.json)
  --atlas-only        Only composite Sanctuary_Art_Atlas.png + sanctuary_art_uv.json & WebP check
  --skip-renders      Forward --skip-renders to Blender export_japan_world.py
  --build             Run \`npm run build\` in home-src/ after GLB optimization
  --sync-plates       Re-import plates from manifest sourceBrainFile if present on disk
  -h, --help          Show this help message`);
}

function parseArgs(argv) {
  const opts = {
    manifest: DEFAULT_MANIFEST_PATH,
    atlasOnly: false,
    skipRenders: false,
    build: false,
    syncPlates: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      printHelp();
      process.exit(0);
    } else if (arg === '--atlas-only') {
      opts.atlasOnly = true;
    } else if (arg === '--skip-renders') {
      opts.skipRenders = true;
    } else if (arg === '--build') {
      opts.build = true;
    } else if (arg === '--sync-plates') {
      opts.syncPlates = true;
    } else if (arg === '--manifest') {
      const next = argv[++i];
      if (!next) throw new Error('Missing value after --manifest');
      opts.manifest = path.resolve(next);
    } else if (arg.startsWith('--manifest=')) {
      opts.manifest = path.resolve(arg.slice('--manifest='.length));
    } else {
      throw new Error(`Unknown flag: ${arg}`);
    }
  }
  return opts;
}

/**
 * Convert `[x, y, w, h]` (top-left image space) with `insetPx` into Blender UV0
 * `[uMin, vMin, uMax, vMax]` (bottom-left UV space).
 */
function buildTileUvEntry(pxRect, insetPx, atlasW, atlasH, extra = {}) {
  const [x, y, w, h] = pxRect;
  const sx = x + insetPx;
  const sy = y + insetPx;
  const sw = w - insetPx * 2;
  const sh = h - insetPx * 2;
  if (sw <= 0 || sh <= 0) {
    throw new Error(`Invalid safe inset ${insetPx} for tile rect [${pxRect.join(',')}]`);
  }
  const uMin = sx / atlasW;
  const uMax = (sx + sw) / atlasW;
  const vMin = 1 - (sy + sh) / atlasH;
  const vMax = 1 - sy / atlasH;
  return {
    uv: [uMin, vMin, uMax, vMax],
    uMin,
    vMin,
    uMax,
    vMax,
    insetPx,
    px: [...pxRect],
    safePx: [sx, sy, sw, sh],
    ...extra,
  };
}

function validateManifestTiles(manifest) {
  const { width: atlasW, height: atlasH } = manifest.atlas;
  const entries = Object.entries(manifest.tiles || {});
  if (entries.length === 0) {
    throw new Error('art_manifest.json defines zero tiles');
  }

  const placed = [];
  for (const [name, tile] of entries) {
    const rect = tile.atlasRect;
    if (!Array.isArray(rect) || rect.length !== 4) {
      throw new Error(`Tile "${name}" missing valid atlasRect [x, y, w, h]`);
    }
    const [x, y, w, h] = rect;
    const inset = Number(tile.insetPx ?? 6);
    if (x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > atlasW || y + h > atlasH) {
      throw new Error(`Tile "${name}" rect [${rect.join(',')}] exceeds ${atlasW}x${atlasH}`);
    }
    if (inset < 4 || inset * 2 >= Math.min(w, h)) {
      throw new Error(`Tile "${name}" has unsafe insetPx=${inset}`);
    }
    for (const prev of placed) {
      const [px, py, pw, ph] = prev.rect;
      const overlapX = x < px + pw && x + w > px;
      const overlapY = y < py + ph && y + h > py;
      if (overlapX && overlapY) {
        throw new Error(`Tile "${name}" overlaps "${prev.name}" in atlas`);
      }
    }
    placed.push({ name, rect });
  }
}

async function syncAssetEntries(sharp, entries, targetDir, label, forceSync) {
  if (!entries || Object.keys(entries).length === 0) return;
  fs.mkdirSync(targetDir, { recursive: true });
  for (const [assetName, meta] of Object.entries(entries)) {
    const dst = path.join(targetDir, assetName);
    if (fs.existsSync(dst) && !forceSync) continue;
    const rawSrc = meta.sourceBrainFile;
    if (rawSrc && fs.existsSync(rawSrc)) {
      await sharp(rawSrc).removeAlpha().png({ compressionLevel: 9 }).toFile(dst);
      console.log(`[enrich] Synced ${label} ${assetName} <- ${rawSrc}`);
    } else if (!fs.existsSync(dst)) {
      throw new Error(`Missing ${label} ${dst} and no fallback sourceBrainFile found`);
    }
  }
}

async function ensureSourcesPresent(sharp, manifest, syncPlates) {
  const platesDir = resolveManifestPath(manifest.pipeline.platesDir);
  await syncAssetEntries(sharp, manifest.plates, platesDir, 'plate', syncPlates);
  if (manifest.concepts && manifest.pipeline.conceptsDir) {
    const conceptsDir = resolveManifestPath(manifest.pipeline.conceptsDir);
    await syncAssetEntries(sharp, manifest.concepts, conceptsDir, 'concept', syncPlates);
  }
}

function buildMapHeaderSvg(width, height, treatment) {
  const title = treatment.title || '京都嵐山・和風秘境案內圖';
  const seal = treatment.seal || '印';
  const fontFamily = treatment.fontFamily || 'YuMincho, Hiragino Mincho ProN, Songti TC, serif';
  const fontSize = Number(treatment.fontSize ?? 18.5);
  const letterSpacing = Number(treatment.letterSpacing ?? 1.6);
  const inkColor = treatment.inkColor || '#231d17';
  const sealBgColor = treatment.sealBgColor || '#a8281d';
  const sealTextColor = treatment.sealTextColor || '#f6ebcf';
  const centerY = Number(treatment.headerCenterY ?? 21.5);

  const charCount = [...title].length;
  const estTextW = charCount * (fontSize + letterSpacing) - letterSpacing;
  const sealSize = 17;
  const gap = 10;
  const totalW = estTextW + gap + sealSize;
  const startX = (width - totalW) / 2;
  const textCenterX = startX + estTextW / 2;
  const baselineY = centerY + fontSize * 0.34;
  const sealX = startX + estTextW + gap;
  const sealY = centerY - sealSize / 2;

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <text x="${textCenterX.toFixed(1)}" y="${baselineY.toFixed(1)}"
      text-anchor="middle"
      font-family="${escapeXml(fontFamily)}"
      font-size="${fontSize}"
      font-weight="700"
      letter-spacing="${letterSpacing}"
      fill="${inkColor}"
      opacity="0.93">${escapeXml(title)}</text>
    <g transform="translate(${sealX.toFixed(1)}, ${sealY.toFixed(1)})">
      <rect x="0" y="0" width="${sealSize}" height="${sealSize}" rx="1.8"
        fill="${sealBgColor}" stroke="#831910" stroke-width="0.9" opacity="0.94"/>
      <rect x="1.8" y="1.8" width="${sealSize - 3.6}" height="${sealSize - 3.6}" rx="0.8"
        fill="none" stroke="${sealTextColor}" stroke-width="0.55" opacity="0.45"/>
      <text x="${(sealSize / 2).toFixed(1)}" y="${(sealSize * 0.74).toFixed(1)}"
        text-anchor="middle"
        font-family="${escapeXml(fontFamily)}"
        font-size="11.2"
        font-weight="700"
        fill="${sealTextColor}">${escapeXml(seal)}</text>
    </g>
  </svg>`);
}

function buildNorenCrestSvg(width, height, treatment) {
  const char = treatment.character || '茶';
  const fontFamily = treatment.fontFamily || 'YuMincho, Hiragino Mincho ProN, Songti TC, serif';
  const fontSize = Number(treatment.fontSize ?? 66);
  const inkColor = treatment.inkColor || '#f8f2e4';
  const crestColor = treatment.crestColor || '#f2ead9';
  const [cx, cy] = treatment.crestCenter || [width / 2, Math.round(height * 0.405)];
  const [dx, dy] = treatment.charOffset || [0, 0];
  const r = Number(treatment.crestRadius ?? 51);
  const rOuter = r + 3.5;
  const rInner = r - 7.5;
  const textX = cx + dx;
  const baselineY = cy + dy + fontSize * 0.34;

  // Hand-brushed open ensō outer stroke + delicate inner ring for authentic Kyoto Aizome crest
  const ensoPath = `M ${(cx - r * 0.14).toFixed(1)} ${(cy - r).toFixed(1)}
    C ${(cx + r * 0.62).toFixed(1)} ${(cy - r * 1.02).toFixed(1)},
      ${(cx + r * 1.03).toFixed(1)} ${(cy - r * 0.45).toFixed(1)},
      ${(cx + r * 0.99).toFixed(1)} ${(cy + r * 0.12).toFixed(1)}
    C ${(cx + r * 0.94).toFixed(1)} ${(cy + r * 0.70).toFixed(1)},
      ${(cx + r * 0.42).toFixed(1)} ${(cy + r * 1.02).toFixed(1)},
      ${(cx - r * 0.18).toFixed(1)} ${(cy + r * 0.98).toFixed(1)}
    C ${(cx - r * 0.74).toFixed(1)} ${(cy + r * 0.94).toFixed(1)},
      ${(cx - r * 1.02).toFixed(1)} ${(cy + r * 0.40).toFixed(1)},
      ${(cx - r * 0.97).toFixed(1)} ${(cy - r * 0.22).toFixed(1)}
    C ${(cx - r * 0.92).toFixed(1)} ${(cy - r * 0.68).toFixed(1)},
      ${(cx - r * 0.56).toFixed(1)} ${(cy - r * 0.96).toFixed(1)},
      ${(cx - r * 0.24).toFixed(1)} ${(cy - r * 0.98).toFixed(1)}`;

  const dryBrushArc = `M ${(cx + rOuter * 0.26).toFixed(1)} ${(cy - rOuter * 0.94).toFixed(1)}
    A ${rOuter} ${rOuter} 0 0 1 ${(cx + rOuter * 0.96).toFixed(1)} ${(cy + rOuter * 0.22).toFixed(1)}`;

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <g>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#142840" opacity="0.22"/>
      <path d="${ensoPath}" fill="none" stroke="${crestColor}" stroke-width="5.2"
        stroke-linecap="round" opacity="0.90"/>
      <path d="${dryBrushArc}" fill="none" stroke="${crestColor}" stroke-width="1.6"
        stroke-linecap="round" stroke-dasharray="18 5 9 4" opacity="0.52"/>
      <circle cx="${cx}" cy="${cy}" r="${rInner}" fill="none" stroke="${crestColor}"
        stroke-width="1.15" opacity="0.48"/>
      <text x="${textX}" y="${(baselineY + 1.5).toFixed(1)}" text-anchor="middle"
        font-family="${escapeXml(fontFamily)}" font-size="${fontSize}" font-weight="700"
        fill="#0d1a2a" opacity="0.42">${escapeXml(char)}</text>
      <text x="${textX}" y="${baselineY.toFixed(1)}" text-anchor="middle"
        font-family="${escapeXml(fontFamily)}" font-size="${fontSize}" font-weight="700"
        fill="${inkColor}" opacity="0.96">${escapeXml(char)}</text>
    </g>
  </svg>`);
}

function buildScrollMountBackgroundSvg(width, height, treatment) {
  const [wx, wy, ww, wh] = treatment.windowRect || [16, 48, 224, 160];
  const silkTop = treatment.silkTopColor || '#e2d5b7';
  const silkBot = treatment.silkBottomColor || '#cfc09b';
  const ichimonji = treatment.ichimonjiColor || '#b8964c';

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <linearGradient id="silkGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${silkTop}"/>
        <stop offset="50%" stop-color="#d9cba8"/>
        <stop offset="100%" stop-color="${silkBot}"/>
      </linearGradient>
      <pattern id="brocade" width="16" height="16" patternUnits="userSpaceOnUse">
        <path d="M 8 0 L 16 8 L 8 16 L 0 8 Z" fill="none" stroke="#b9a477" stroke-width="0.65" opacity="0.34"/>
        <circle cx="8" cy="8" r="1.3" fill="#c7b285" opacity="0.28"/>
      </pattern>
      <linearGradient id="edgeShade" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#8b7a59" stop-opacity="0.24"/>
        <stop offset="7%" stop-color="#8b7a59" stop-opacity="0"/>
        <stop offset="93%" stop-color="#8b7a59" stop-opacity="0"/>
        <stop offset="100%" stop-color="#8b7a59" stop-opacity="0.24"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#silkGrad)"/>
    <rect width="${width}" height="${height}" fill="url(#brocade)"/>
    <rect width="${width}" height="${height}" fill="url(#edgeShade)"/>
    <!-- Top & bottom pale-gold silk brocade ichimonji bands framing the painting -->
    <rect x="${wx - 2}" y="${wy - 6}" width="${ww + 4}" height="4.5" fill="${ichimonji}" opacity="0.88"/>
    <rect x="${wx - 2}" y="${wy + wh + 1.5}" width="${ww + 4}" height="4.5" fill="${ichimonji}" opacity="0.88"/>
    <rect x="${wx - 1}" y="${wy - 1}" width="${ww + 2}" height="${wh + 2}" fill="none" stroke="#7d6946" stroke-width="1" opacity="0.72"/>
    <!-- Subtle traditional hanging scroll top & bottom trim rods inside safe inset -->
    <rect x="8" y="8" width="${width - 16}" height="3.2" rx="1" fill="#7c6642" opacity="0.46"/>
    <rect x="8" y="${height - 13}" width="${width - 16}" height="5.2" rx="2" fill="#463324" opacity="0.76"/>
  </svg>`);
}

function buildScrollSealOverlaySvg(width, height, treatment) {
  const [wx, wy, ww, wh] = treatment.windowRect || [16, 48, 224, 160];
  const seal = treatment.seal || '印';
  const fontFamily = treatment.fontFamily || 'YuMincho, Hiragino Mincho ProN, Songti TC, serif';
  const sealSize = 15;
  const sx = wx + ww - sealSize - 9;
  const sy = wy + wh - sealSize - 8;

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="none" stroke="#6f5c3e" stroke-width="0.8" opacity="0.55"/>
    <g transform="translate(${sx}, ${sy})">
      <rect x="0" y="0" width="${sealSize}" height="${sealSize}" rx="1.6" fill="#a8281d" stroke="#7e170e" stroke-width="0.8" opacity="0.93"/>
      <rect x="1.6" y="1.6" width="${sealSize - 3.2}" height="${sealSize - 3.2}" rx="0.6" fill="none" stroke="#f5ead0" stroke-width="0.5" opacity="0.45"/>
      <text x="${sealSize / 2}" y="${(sealSize * 0.75).toFixed(1)}" text-anchor="middle"
        font-family="${escapeXml(fontFamily)}" font-size="10" font-weight="700" fill="#f5ead0">${escapeXml(seal)}</text>
    </g>
  </svg>`);
}

function buildNoboriBannerSvg(width, height, treatment) {
  const text = treatment.text || '稻荷大社';
  const chars = [...text];
  const baseColor = treatment.baseColor || '#a6221b';
  const trimColor = treatment.trimColor || '#d9b05b';
  const textTop = treatment.textColorTop || '#fcf4dc';
  const textBot = treatment.textColorBottom || '#ecd191';
  const fontFamily = treatment.fontFamily || 'YuMincho, Hiragino Mincho ProN, Songti TC, serif';
  const fontSize = Number(treatment.fontSize ?? 37);

  const cx = width / 2;
  const startY = 71;
  const stepY = chars.length > 1 ? Math.min(46, Math.round(135 / Math.max(1, chars.length - 1))) : 0;

  const charNodes = chars
    .map((ch, idx) => {
      const y = startY + idx * stepY;
      return `
        <text x="${cx}" y="${y + 1.5}" text-anchor="middle"
          font-family="${escapeXml(fontFamily)}" font-size="${fontSize}" font-weight="700"
          fill="#4a0c08" opacity="0.52">${escapeXml(ch)}</text>
        <text x="${cx}" y="${y}" text-anchor="middle"
          font-family="${escapeXml(fontFamily)}" font-size="${fontSize}" font-weight="700"
          fill="url(#ivoryGold)">${escapeXml(ch)}</text>`;
    })
    .join('');

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <linearGradient id="vermilionCloth" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#921d17"/>
        <stop offset="18%" stop-color="${baseColor}"/>
        <stop offset="50%" stop-color="#b42820"/>
        <stop offset="82%" stop-color="${baseColor}"/>
        <stop offset="100%" stop-color="#8d1b15"/>
      </linearGradient>
      <pattern id="linenWeave" width="6" height="6" patternUnits="userSpaceOnUse">
        <line x1="0" y1="1.5" x2="6" y2="1.5" stroke="#5b0f0a" stroke-width="0.6" opacity="0.22"/>
        <line x1="0" y1="4.5" x2="6" y2="4.5" stroke="#d94d40" stroke-width="0.45" opacity="0.14"/>
        <line x1="1.5" y1="0" x2="1.5" y2="6" stroke="#5b0f0a" stroke-width="0.55" opacity="0.18"/>
        <line x1="4.5" y1="0" x2="4.5" y2="6" stroke="#d94d40" stroke-width="0.4" opacity="0.12"/>
      </pattern>
      <linearGradient id="ivoryGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${textTop}"/>
        <stop offset="100%" stop-color="${textBot}"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#vermilionCloth)"/>
    <rect width="${width}" height="${height}" fill="url(#linenWeave)"/>
    <!-- Subtle antique-gold vertical & horizontal edge trim safely inside 6px UV inset -->
    <rect x="11" y="11" width="${width - 22}" height="${height - 22}" rx="1.5"
      fill="none" stroke="${trimColor}" stroke-width="1.5" opacity="0.82"/>
    <rect x="15" y="15" width="${width - 30}" height="${height - 30}" rx="0.8"
      fill="none" stroke="${trimColor}" stroke-width="0.7" opacity="0.48"/>
    <!-- Subtle traditional crest diamond near banner top -->
    <polygon points="${cx},21 ${cx + 6},27 ${cx},33 ${cx - 6},27"
      fill="none" stroke="${trimColor}" stroke-width="1.2" opacity="0.86"/>
    <circle cx="${cx}" cy="27" r="1.8" fill="${trimColor}" opacity="0.88"/>
    ${charNodes}
    <!-- Subtle lower diamond accent -->
    <polygon points="${cx},226 ${cx + 5},231 ${cx},236 ${cx - 5},231"
      fill="none" stroke="${trimColor}" stroke-width="1.1" opacity="0.72"/>
  </svg>`);
}

async function prepareSourceImage(sharp, tile, platesDir) {
  if (!tile.plate) return null;
  const platePath = path.join(platesDir, tile.plate);
  if (!fs.existsSync(platePath)) {
    throw new Error(`Missing source plate "${platePath}" required by tile "${tile.name || ''}"`);
  }

  let pipeline = sharp(platePath);
  if (Array.isArray(tile.cropPx) && tile.cropPx.length === 4) {
    const [left, top, width, height] = tile.cropPx;
    pipeline = pipeline.extract({ left, top, width, height });
  } else if (Array.isArray(tile.cropNorm) && tile.cropNorm.length === 4) {
    const meta = await sharp(platePath).metadata();
    const [nx, ny, nw, nh] = tile.cropNorm;
    pipeline = pipeline.extract({
      left: Math.round(nx * meta.width),
      top: Math.round(ny * meta.height),
      width: Math.round(nw * meta.width),
      height: Math.round(nh * meta.height),
    });
  }
  return pipeline;
}

async function renderTileBuffer(sharp, tileName, tile, platesDir) {
  const [, , w, h] = tile.atlasRect;
  const treatment = tile.treatment || { type: 'plate' };
  const tType = treatment.type || 'plate';

  if (tType === 'plate') {
    const base = await prepareSourceImage(sharp, { ...tile, name: tileName }, platesDir);
    if (!base) throw new Error(`Tile "${tileName}" of type "plate" requires a plate file`);
    return base.resize(w, h, { kernel: 'lanczos3' }).removeAlpha().png().toBuffer();
  }

  if (tType === 'map_header_calligraphy') {
    const base = await prepareSourceImage(sharp, { ...tile, name: tileName }, platesDir);
    const svg = buildMapHeaderSvg(w, h, treatment);
    return base
      .resize(w, h, { kernel: 'lanczos3' })
      .composite([{ input: svg, left: 0, top: 0 }])
      .removeAlpha()
      .png()
      .toBuffer();
  }

  if (tType === 'noren_crest') {
    const base = await prepareSourceImage(sharp, { ...tile, name: tileName }, platesDir);
    const svg = buildNorenCrestSvg(w, h, treatment);
    return base
      .resize(w, h, { kernel: 'lanczos3' })
      .composite([{ input: svg, left: 0, top: 0 }])
      .removeAlpha()
      .png()
      .toBuffer();
  }

  if (tType === 'scroll_mount') {
    const base = await prepareSourceImage(sharp, { ...tile, name: tileName }, platesDir);
    const [wx, wy, ww, wh] = treatment.windowRect || [16, 48, 224, 160];
    const scrollArt = await base.resize(ww, wh, { kernel: 'lanczos3' }).removeAlpha().png().toBuffer();
    const bgSvg = buildScrollMountBackgroundSvg(w, h, treatment);
    const sealSvg = buildScrollSealOverlaySvg(w, h, treatment);
    return sharp(bgSvg)
      .composite([
        { input: scrollArt, left: wx, top: wy },
        { input: sealSvg, left: 0, top: 0 },
      ])
      .removeAlpha()
      .png()
      .toBuffer();
  }

  if (tType === 'nobori_banner') {
    const svg = buildNoboriBannerSvg(w, h, treatment);
    return sharp(svg).removeAlpha().png().toBuffer();
  }

  throw new Error(`Unsupported treatment.type "${tType}" on tile "${tileName}"`);
}

async function simulateWebpTier(sharp, atlasPngPath, targetDim, qualities, maxBytes) {
  let pipe = sharp(atlasPngPath);
  const meta = await pipe.metadata();
  if (meta.width !== targetDim || meta.height !== targetDim) {
    pipe = sharp(atlasPngPath).resize(targetDim, targetDim, { kernel: 'lanczos3' });
  }
  const basePng = await pipe.removeAlpha().png().toBuffer();

  let best = null;
  for (const q of qualities) {
    const webpBuf = await sharp(basePng).webp({ quality: q, effort: 6 }).toBuffer();
    best = { quality: q, bytes: webpBuf.byteLength, kb: webpBuf.byteLength / 1024 };
    if (webpBuf.byteLength < maxBytes) {
      return { ...best, pass: true };
    }
  }
  return { ...best, pass: false };
}

async function runAtlasStage(sharp, manifest) {
  validateManifestTiles(manifest);

  const platesDir = resolveManifestPath(manifest.pipeline.platesDir);
  const atlasPath = resolveManifestPath(manifest.pipeline.atlasPath);
  const uvManifestPath = resolveManifestPath(manifest.pipeline.uvManifestPath);
  const { width: atlasW, height: atlasH, mobileWidth, mobileHeight, background, webpBudgets } =
    manifest.atlas;

  fs.mkdirSync(path.dirname(atlasPath), { recursive: true });
  fs.mkdirSync(path.dirname(uvManifestPath), { recursive: true });

  const composites = [];
  const uvTiles = {};

  for (const [tileName, tile] of Object.entries(manifest.tiles)) {
    const [x, y] = tile.atlasRect;
    const buf = await renderTileBuffer(sharp, tileName, tile, platesDir);
    composites.push({ input: buf, left: x, top: y });
    uvTiles[tileName] = buildTileUvEntry(tile.atlasRect, Number(tile.insetPx ?? 6), atlasW, atlasH, {
      quadrant: tile.quadrant,
      plate: tile.plate ?? null,
      targetMeshes: tile.targetMeshes ?? [],
    });
  }

  await sharp({
    create: {
      width: atlasW,
      height: atlasH,
      channels: 3,
      background: background || { r: 24, g: 21, b: 19 },
    },
  })
    .composite(composites)
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile(atlasPath);

  const uvManifest = {
    schemaVersion: manifest.schemaVersion || '1.0.0',
    atlas: manifest.atlas.filename || path.basename(atlasPath),
    width: atlasW,
    height: atlasH,
    mobileWidth: mobileWidth || 512,
    mobileHeight: mobileHeight || 512,
    coordinateSpace: {
      imageOrigin: 'top-left',
      uvOrigin: 'bottom-left',
      uvFormula: 'u = x / width, v = 1 - y / height',
      uvArrayOrder: '[uMin, vMin, uMax, vMax]',
    },
    tiles: uvTiles,
  };
  fs.writeFileSync(uvManifestPath, `${JSON.stringify(uvManifest, null, 2)}\n`, 'utf8');

  const pngBytes = fs.statSync(atlasPath).size;
  const meta = await sharp(atlasPath).metadata();
  const desktopSim = await simulateWebpTier(
    sharp,
    atlasPath,
    atlasW,
    webpBudgets?.desktopQualities || [86, 80, 74, 68, 62, 56],
    webpBudgets?.desktopMaxBytes || 184320,
  );
  const mobileSim = await simulateWebpTier(
    sharp,
    atlasPath,
    mobileWidth || 512,
    webpBudgets?.mobileQualities || [80, 74, 68, 62, 56],
    webpBudgets?.mobileMaxBytes || 81920,
  );

  console.log(
    `[enrich] Atlas built: ${path.relative(REPO_ROOT, atlasPath)} (${meta.width}x${meta.height}, ch=${meta.channels}, ${(pngBytes / 1024).toFixed(1)} KB)`,
  );
  console.log(
    `[enrich] UV manifest: ${path.relative(REPO_ROOT, uvManifestPath)} (${Object.keys(uvTiles).length} tiles)`,
  );
  console.log(
    `[enrich] Simulated Desktop ${atlasW}px WebP: ${desktopSim.kb.toFixed(1)} KB (${desktopSim.bytes} B @ q=${desktopSim.quality}) -> ${desktopSim.pass ? 'PASS (< 180 KB)' : 'FAIL (>= 180 KB)'}`,
  );
  console.log(
    `[enrich] Simulated Mobile ${mobileWidth || 512}px WebP: ${mobileSim.kb.toFixed(1)} KB (${mobileSim.bytes} B @ q=${mobileSim.quality}) -> ${mobileSim.pass ? 'PASS (< 80 KB)' : 'FAIL (>= 80 KB)'}`,
  );

  if (!desktopSim.pass || !mobileSim.pass) {
    throw new Error('Simulated WebP budget exceeded (< 180 KB Desktop / < 80 KB Mobile)');
  }
}

function clampByte(val) {
  return val < 0 ? 0 : val > 255 ? 255 : Math.round(val);
}

function computeChannelMean(buf, pixelCount) {
  const mean = [0, 0, 0];
  for (let i = 0; i < pixelCount; i++) {
    const base = i * 3;
    mean[0] += buf[base];
    mean[1] += buf[base + 1];
    mean[2] += buf[base + 2];
  }
  return [mean[0] / pixelCount, mean[1] / pixelCount, mean[2] / pixelCount];
}

/** Subtract large-radius Gaussian macro-shading drift while keeping local texture detail crisp. */
async function equalizeLowFrequencyShading(sharp, srcBytes, w, h, sigma, strength) {
  if (!sigma || !strength || strength <= 0) {
    return Float32Array.from(srcBytes);
  }
  const { data: blurred } = await sharp(srcBytes, { raw: { width: w, height: h, channels: 3 } })
    .blur(sigma)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const mean = computeChannelMean(srcBytes, w * h);
  const out = new Float32Array(w * h * 3);
  for (let i = 0; i < out.length; i++) {
    out[i] = srcBytes[i] - strength * (blurred[i] - mean[i % 3]);
  }
  return out;
}

/** Remove slow top-to-bottom illumination falloff across rows while preserving plank/stalk variation. */
function equalizeVerticalRows(work, w, h, strength) {
  if (!strength || strength <= 0) return;
  const rowMeans = [new Float32Array(h), new Float32Array(h), new Float32Array(h)];
  const global = [0, 0, 0];
  for (let y = 0; y < h; y++) {
    let r = 0;
    let g = 0;
    let b = 0;
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 3;
      r += work[idx];
      g += work[idx + 1];
      b += work[idx + 2];
    }
    rowMeans[0][y] = r / w;
    rowMeans[1][y] = g / w;
    rowMeans[2][y] = b / w;
    global[0] += rowMeans[0][y];
    global[1] += rowMeans[1][y];
    global[2] += rowMeans[2][y];
  }
  global[0] /= h;
  global[1] /= h;
  global[2] /= h;

  const radius = 64;
  for (let c = 0; c < 3; c++) {
    for (let y = 0; y < h; y++) {
      let sum = 0;
      let count = 0;
      for (let k = -radius; k <= radius; k++) {
        sum += rowMeans[c][Math.max(0, Math.min(h - 1, y + k))];
        count++;
      }
      const delta = strength * (sum / count - global[c]);
      for (let x = 0; x < w; x++) {
        work[(y * w + x) * 3 + c] -= delta;
      }
    }
  }
}

/** Linearly match each column's top and bottom blend bands so vertical grain wraps without a tonal step. */
function matchVerticalEndpointsPerColumn(work, w, h, targetH, blendY, strength) {
  if (!strength || strength <= 0 || blendY <= 0) return;
  for (let x = 0; x < w; x++) {
    for (let c = 0; c < 3; c++) {
      let topAvg = 0;
      let botAvg = 0;
      for (let dy = 0; dy < blendY; dy++) {
        topAvg += work[(dy * w + x) * 3 + c];
        botAvg += work[((targetH + dy) * w + x) * 3 + c];
      }
      topAvg /= blendY;
      botAvg /= blendY;
      const diff = (botAvg - topAvg) * strength;
      const mid = (targetH + blendY - 1) * 0.5;
      for (let y = 0; y < h; y++) {
        work[(y * w + x) * 3 + c] -= diff * ((y - mid) / targetH);
      }
    }
  }
}

function computeSeamlessBlendParams(pos, blendPx, orthoPos, orthoPeriod, phaseOffset, jitter, preserveVariance) {
  const wave = jitter
    ? jitter *
      (0.55 * Math.sin((2 * Math.PI * 3 * orthoPos) / orthoPeriod + phaseOffset) +
        0.30 * Math.cos((2 * Math.PI * 7 * orthoPos) / orthoPeriod + phaseOffset + 1.2) +
        0.15 * Math.sin((2 * Math.PI * 11 * orthoPos) / orthoPeriod + phaseOffset - 0.4))
    : 0;
  const u = (pos + 0.5) / blendPx;
  const t = Math.max(0, Math.min(1, u + wave * Math.sin(Math.PI * u)));
  const alpha = t * t * (3 - 2 * t);
  const gain = preserveVariance
    ? Math.min(1.38, 1 / Math.sqrt((1 - alpha) * (1 - alpha) + alpha * alpha))
    : 1.0;
  return { alpha, gain };
}

/** Build a periodic X/Y wrapped RGB buffer using smoothstep crossfade over `blendX`/`blendY`. */
function synthesizeSeamlessRgbBuffer(work, srcW, srcH, targetW, targetH, blendX, blendY, opts = {}) {
  const jitter = Number(opts.jitter ?? 0);
  const preserveVariance = Boolean(opts.preserveVariance);
  const mean = preserveVariance ? computeChannelMean(work, srcW * srcH) : [0, 0, 0];

  const tmpX = new Float32Array(targetW * srcH * 3);
  for (let y = 0; y < srcH; y++) {
    for (let x = 0; x < targetW; x++) {
      const dstIdx = (y * targetW + x) * 3;
      if (x < blendX) {
        const { alpha, gain } = computeSeamlessBlendParams(x, blendX, y, targetH, 0.7, jitter, preserveVariance);
        const iLeft = (y * srcW + x) * 3;
        const iRight = (y * srcW + x + targetW) * 3;
        for (let c = 0; c < 3; c++) {
          const blended = (1 - alpha) * (work[iRight + c] - mean[c]) + alpha * (work[iLeft + c] - mean[c]);
          tmpX[dstIdx + c] = mean[c] + blended * gain;
        }
      } else {
        const iSrc = (y * srcW + x) * 3;
        tmpX[dstIdx] = work[iSrc];
        tmpX[dstIdx + 1] = work[iSrc + 1];
        tmpX[dstIdx + 2] = work[iSrc + 2];
      }
    }
  }

  const out = Buffer.alloc(targetW * targetH * 3);
  for (let y = 0; y < targetH; y++) {
    for (let x = 0; x < targetW; x++) {
      const dstIdx = (y * targetW + x) * 3;
      if (y < blendY) {
        const { alpha, gain } = computeSeamlessBlendParams(y, blendY, x, targetW, 1.4, jitter, preserveVariance);
        const iTop = (y * targetW + x) * 3;
        const iBot = ((y + targetH) * targetW + x) * 3;
        for (let c = 0; c < 3; c++) {
          const blended = (1 - alpha) * (tmpX[iBot + c] - mean[c]) + alpha * (tmpX[iTop + c] - mean[c]);
          out[dstIdx + c] = clampByte(mean[c] + blended * gain);
        }
      } else {
        const iSrc = (y * targetW + x) * 3;
        out[dstIdx] = clampByte(tmpX[iSrc]);
        out[dstIdx + 1] = clampByte(tmpX[iSrc + 1]);
        out[dstIdx + 2] = clampByte(tmpX[iSrc + 2]);
      }
    }
  }
  return out;
}

async function runPbrTexturesStage(sharp, manifest) {
  const entries = Object.entries(manifest.pbrTextures || {});
  if (entries.length === 0) return;

  const platesDir = resolveManifestPath(manifest.pipeline.platesDir);
  const pbrDir = resolveManifestPath(manifest.pipeline.pbrDir || 'blender/textures/pbr');
  const cfg = manifest.pbrConfig || {};
  const outW = Number(cfg.width ?? 512);
  const outH = Number(cfg.height ?? 512);
  const mobDim = Number(cfg.mobileWidth ?? 256);
  const budgets = cfg.webpBudgets || {};
  const desktopQualities = budgets.desktopQualities || [86, 80, 74, 68, 62, 56, 50];
  const desktopMaxBytes = budgets.desktopMaxBytes || 46080;
  const mobileQualities = budgets.mobileQualities || [80, 74, 68, 62, 56, 50];
  const mobileMaxBytes = budgets.mobileMaxBytes || 18432;

  fs.mkdirSync(pbrDir, { recursive: true });

  for (const [filename, spec] of entries) {
    const platePath = path.join(platesDir, spec.plate);
    if (!fs.existsSync(platePath)) {
      throw new Error(`Missing source plate "${platePath}" required by PBR texture "${filename}"`);
    }
    const [left, top, extractW, extractH] = spec.extractRect;
    const [targetW, targetH] = spec.targetSize;
    const [blendX, blendY] = spec.blendPx;
    if (targetW + blendX > extractW || targetH + blendY > extractH) {
      throw new Error(`Invalid PBR blend bounds on "${filename}": ${targetW}+${blendX} vs ${extractW}`);
    }

    const { data, info } = await sharp(platePath)
      .extract({ left, top, width: extractW, height: extractH })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const sCfg = spec.seamless || {};
    const work = await equalizeLowFrequencyShading(
      sharp,
      data,
      info.width,
      info.height,
      Number(sCfg.lowFreqSigma ?? 0),
      Number(sCfg.lowFreqStrength ?? 0),
    );
    equalizeVerticalRows(work, info.width, info.height, Number(sCfg.rowLevelStrength ?? 0));
    matchVerticalEndpointsPerColumn(
      work,
      info.width,
      info.height,
      targetH,
      blendY,
      Number(sCfg.colEndpointStrength ?? 0),
    );

    const seamlessRaw = synthesizeSeamlessRgbBuffer(
      work,
      info.width,
      info.height,
      targetW,
      targetH,
      blendX,
      blendY,
      sCfg,
    );
    const outPath = path.join(pbrDir, filename);
    await sharp(seamlessRaw, { raw: { width: targetW, height: targetH, channels: 3 } })
      .resize(outW, outH, { kernel: 'lanczos3' })
      .removeAlpha()
      .png({ compressionLevel: 9 })
      .toFile(outPath);

    const pngBytes = fs.statSync(outPath).size;
    const desktopSim = await simulateWebpTier(sharp, outPath, outW, desktopQualities, desktopMaxBytes);
    const mobileSim = await simulateWebpTier(sharp, outPath, mobDim, mobileQualities, mobileMaxBytes);

    console.log(
      `[enrich] PBR ${filename} (${outW}x${outH}, ${(pngBytes / 1024).toFixed(1)} KB PNG) | ` +
        `DT ${outW}px WebP: ${desktopSim.kb.toFixed(1)} KB @ q=${desktopSim.quality} (${desktopSim.pass ? 'PASS' : 'FAIL'}) | ` +
        `MB ${mobDim}px WebP: ${mobileSim.kb.toFixed(1)} KB @ q=${mobileSim.quality} (${mobileSim.pass ? 'PASS' : 'FAIL'})`,
    );

    if (!desktopSim.pass || !mobileSim.pass) {
      throw new Error(`PBR WebP budget exceeded for "${filename}" (< 45 KB Desktop / < 18 KB Mobile)`);
    }
  }
}

function runBlenderStep(manifest, skipRenders) {
  const configured = manifest.pipeline.blenderBinary || DEFAULT_BLENDER_BINARY;
  const blenderBin = fs.existsSync(configured)
    ? configured
    : fs.existsSync('/opt/homebrew/bin/blender')
      ? '/opt/homebrew/bin/blender'
      : 'blender';

  const blenderScript = resolveManifestPath(manifest.pipeline.blenderScript);
  const args = ['--background', '--factory-startup', '--python-exit-code', '1', '--python', blenderScript];
  if (skipRenders) {
    args.push('--', '--skip-renders');
  }

  console.log(`[enrich] Step 2: Running Blender -> ${blenderBin} ${args.join(' ')}`);
  const res = spawnSync(blenderBin, args, { cwd: REPO_ROOT, stdio: 'inherit' });
  if (res.error) throw res.error;
  if (res.status !== 0) {
    throw new Error(`Blender exited with code ${res.status}`);
  }
}

function runOptimizeGlbStep(manifest) {
  const optimizeScript = resolveManifestPath(manifest.pipeline.optimizeScript);
  const rawGlbPath = resolveManifestPath(manifest.pipeline.rawGlbPath);
  const args = [optimizeScript, '--profile', 'both', '--json'];

  console.log(`[enrich] Step 3: Running GLB optimizer -> node ${path.relative(REPO_ROOT, optimizeScript)} --profile both --json`);
  try {
    const res = spawnSync(process.execPath, args, {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    if (res.error) throw res.error;
    if (res.status !== 0) {
      throw new Error(`optimize-japan-glb.mjs exited with code ${res.status}`);
    }
    const jsonText = (res.stdout || '').trim();
    if (jsonText) {
      const report = JSON.parse(jsonText);
      const profiles = report.profiles || [report];
      for (const p of profiles) {
        if (p.status !== 'PASS') {
          throw new Error(`GLB optimization failed for profile "${p.profile}"`);
        }
        console.log(
          `[enrich]   GLB ${p.profile}: ${p.outputMB} MB, ${p.uniqueTriangles} tris, ${p.materialCount} mats, ${p.visibleDrawCalls} visPrims (${p.status})`,
        );
      }
    }
  } finally {
    if (fs.existsSync(rawGlbPath)) {
      fs.unlinkSync(rawGlbPath);
      console.log(`[enrich] Cleaned up temporary raw GLB: ${path.relative(REPO_ROOT, rawGlbPath)}`);
    }
  }
}

function runBuildStep() {
  console.log('[enrich] Step 4: Running `npm run build` in home-src/');
  const res = spawnSync('npm', ['run', 'build'], { cwd: HOME_SRC_DIR, stdio: 'inherit' });
  if (res.error) throw res.error;
  if (res.status !== 0) {
    throw new Error(`npm run build exited with code ${res.status}`);
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(opts.manifest)) {
    throw new Error(`Manifest not found: ${opts.manifest}`);
  }

  const manifest = JSON.parse(fs.readFileSync(opts.manifest, 'utf8'));
  const sharp = await loadSharp();

  await ensureSourcesPresent(sharp, manifest, opts.syncPlates);
  await runAtlasStage(sharp, manifest);
  await runPbrTexturesStage(sharp, manifest);

  if (!opts.atlasOnly) {
    runBlenderStep(manifest, opts.skipRenders);
    runOptimizeGlbStep(manifest);
    if (opts.build) {
      runBuildStep();
    }
  }
}

main().catch((err) => {
  console.error('[enrich] ERROR:', err.message || err);
  process.exit(1);
});
