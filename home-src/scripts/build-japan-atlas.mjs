#!/usr/bin/env node
/**
 * Japanese Sanctuary Detail Texture Atlas & Concept Asset Compositor
 *
 * Builds:
 * - `home-src/blender/textures/Japan_Detail_Atlas.png` (1024x1024 opaque RGB PNG)
 * - `home-src/blender/textures/japan_atlas_uv.json` (Blender UV0 safe inner boxes)
 * - `home-src/blender/concepts/traveler_turnaround.png`
 * - `home-src/blender/concepts/kitsune_jizo_sculpture_ref.png`
 *
 * Works cleanly from repository root (`node home-src/scripts/build-japan-atlas.mjs`),
 * from `home-src/` (`node scripts/build-japan-atlas.mjs`), or inside a git worktree.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const HOME_SRC_DIR = path.resolve(SCRIPT_DIR, '..');
const REPO_ROOT = path.resolve(HOME_SRC_DIR, '..');

const DEFAULT_BRAIN_DIR =
  '/Users/paul/.gemini/antigravity/brain/62e8b6c2-90fe-4ab0-bf1a-3bc662cc50c8';

const DEFAULT_SOURCES = {
  vending: path.join(DEFAULT_BRAIN_DIR, 'raw_vending_1796984453161.jpg'),
  ema4pack: path.join(DEFAULT_BRAIN_DIR, 'raw_ema_4pack_1796984468367.jpg'),
  tatami: path.join(DEFAULT_BRAIN_DIR, 'raw_tatami_v2_1796984470978.jpg'),
  chochin: path.join(DEFAULT_BRAIN_DIR, 'raw_washi_chochin_1796984455268.jpg'),
  travelerConcept: path.join(DEFAULT_BRAIN_DIR, 'traveler_turnaround_v2_1796984559005.jpg'),
  sculptureConcept: path.join(DEFAULT_BRAIN_DIR, 'kitsune_jizo_sculpture_ref_1796984507599.jpg'),
};

const OUT_ATLAS_PNG = path.join(HOME_SRC_DIR, 'blender', 'textures', 'Japan_Detail_Atlas.png');
const OUT_UV_JSON = path.join(HOME_SRC_DIR, 'blender', 'textures', 'japan_atlas_uv.json');
const OUT_TRAVELER_PNG = path.join(HOME_SRC_DIR, 'blender', 'concepts', 'traveler_turnaround.png');
const OUT_SCULPTURE_PNG = path.join(
  HOME_SRC_DIR,
  'blender',
  'concepts',
  'kitsune_jizo_sculpture_ref.png',
);

const ATLAS_SIZE = 1024;
const MOBILE_ATLAS_SIZE = 512;

/**
 * Resolve `sharp` from local `home-src/node_modules/sharp`, falling back to
 * the git common repo's `home-src/node_modules/sharp` when running inside a worktree.
 */
async function loadSharp() {
  const homeSrcCandidates = [HOME_SRC_DIR];
  try {
    const gitCommonDir = execFileSync('git', ['rev-parse', '--git-common-dir'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (gitCommonDir) {
      const commonRepoRoot = path.resolve(REPO_ROOT, gitCommonDir, '..');
      homeSrcCandidates.push(path.join(commonRepoRoot, 'home-src'));
    }
  } catch {
    // Not a git checkout or git unavailable; rely on local resolution.
  }

  for (const dir of homeSrcCandidates) {
    const sharpPkg = path.join(dir, 'node_modules', 'sharp', 'package.json');
    if (fs.existsSync(sharpPkg)) {
      const require = createRequire(path.join(dir, 'package.json'));
      return require('sharp');
    }
  }

  const mod = await import('sharp');
  return mod.default;
}

/** Parse optional `--source-dir=<dir>` or per-asset overrides from CLI arguments. */
function parseCliArgs(argv) {
  const sources = { ...DEFAULT_SOURCES };
  let sourceDir = null;

  for (const arg of argv) {
    if (arg.startsWith('--source-dir=')) {
      sourceDir = path.resolve(arg.slice('--source-dir='.length));
    } else if (arg.startsWith('--vending=')) {
      sources.vending = path.resolve(arg.slice('--vending='.length));
    } else if (arg.startsWith('--ema=')) {
      sources.ema4pack = path.resolve(arg.slice('--ema='.length));
    } else if (arg.startsWith('--tatami=')) {
      sources.tatami = path.resolve(arg.slice('--tatami='.length));
    } else if (arg.startsWith('--chochin=')) {
      sources.chochin = path.resolve(arg.slice('--chochin='.length));
    }
  }

  if (sourceDir) {
    const mapByPrefix = [
      ['vending', 'raw_vending_'],
      ['ema4pack', 'raw_ema_4pack_'],
      ['tatami', 'raw_tatami_v2_'],
      ['chochin', 'raw_washi_chochin_'],
      ['travelerConcept', 'traveler_turnaround_'],
      ['sculptureConcept', 'kitsune_jizo_sculpture_ref_'],
    ];
    const entries = fs.existsSync(sourceDir) ? fs.readdirSync(sourceDir) : [];
    for (const [key, prefix] of mapByPrefix) {
      const hit = entries.find((f) => f.startsWith(prefix) && /\.(jpg|jpeg|png)$/i.test(f));
      if (hit) sources[key] = path.join(sourceDir, hit);
    }
  }

  return sources;
}

/**
 * Convert an image pixel rectangle `[x, y, w, h]` with safe inner padding `insetPx`
 * into Blender UV0 `[uMin, vMin, uMax, vMax]` (origin at BOTTOM-LEFT).
 */
function buildTileManifestEntry(pxRect, insetPx) {
  const [x, y, w, h] = pxRect;
  const sx = x + insetPx;
  const sy = y + insetPx;
  const sw = w - insetPx * 2;
  const sh = h - insetPx * 2;
  if (sw <= 0 || sh <= 0) {
    throw new Error(`Invalid safe rect for tile [${pxRect.join(',')}] with inset ${insetPx}`);
  }
  const uMin = sx / ATLAS_SIZE;
  const uMax = (sx + sw) / ATLAS_SIZE;
  const vMin = 1 - (sy + sh) / ATLAS_SIZE;
  const vMax = 1 - sy / ATLAS_SIZE;
  return {
    uv: [uMin, vMin, uMax, vMax],
    uMin,
    vMin,
    uMax,
    vMax,
    insetPx,
    px: pxRect,
    safePx: [sx, sy, sw, sh],
  };
}

/**
 * Generate the crisp 512x512 SVG overlay for Q1 Vending Showcase shelf rails:
 * - Vermilion-red `あったか〜い` micro-bars above the 3 left/hot slots
 * - Cool azure-blue `つめた〜い` micro-bars above the 3 right/cold slots
 * - Crisp off-white price tags (`¥140`, `¥150`, `¥130`, `¥160`, `¥140`, `¥150`) beside buttons
 */
function buildVendingOverlaySvg() {
  const xCenters = [63, 140, 217, 294, 371, 449];
  const shelves = [
    { yBtn: 169, prices: ['¥140', '¥150', '¥130', '¥160', '¥140', '¥150'] },
    { yBtn: 337, prices: ['¥130', '¥140', '¥150', '¥160', '¥140', '¥150'] },
    { yBtn: 493, prices: ['¥140', '¥150', '¥130', '¥160', '¥140', '¥150'] },
  ];

  const items = [];
  for (const shelf of shelves) {
    for (let col = 0; col < 6; col++) {
      const xc = xCenters[col];
      const isHot = col < 3;
      const barFill = isHot ? '#d8281e' : '#146ee0';
      const barStroke = isHot ? '#6e0e09' : '#09326e';
      const barHi = isHot ? '#ff9480' : '#85ccff';
      const barText = isHot ? 'あったか〜い' : 'つめた〜い';

      const wx = xc - 24.5;
      const wy = shelf.yBtn - 16;
      const px = xc + 14;
      const py = shelf.yBtn - 5.2;

      items.push(`
        <g>
          <rect x="${wx}" y="${wy}" width="49" height="10" rx="2.2" fill="${barFill}" stroke="${barStroke}" stroke-width="0.9"/>
          <rect x="${wx + 1}" y="${wy + 0.8}" width="47" height="1.8" rx="0.8" fill="${barHi}" opacity="0.52"/>
          <text x="${xc}" y="${wy + 7.6}" text-anchor="middle" font-family="Hiragino Sans, PingFang TC, sans-serif" font-size="7.1" font-weight="800" fill="#1a0a08" opacity="0.45">${barText}</text>
          <text x="${xc}" y="${wy + 7.2}" text-anchor="middle" font-family="Hiragino Sans, PingFang TC, sans-serif" font-size="7.1" font-weight="800" fill="#ffffff">${barText}</text>

          <rect x="${px}" y="${py}" width="28.5" height="10.4" rx="1.8" fill="#f8f6ef" stroke="#222a34" stroke-width="0.9"/>
          <rect x="${px + 0.8}" y="${py + 0.8}" width="26.9" height="1.4" rx="0.5" fill="#ffffff"/>
          <text x="${px + 14.25}" y="${py + 7.9}" text-anchor="middle" font-family="Hiragino Sans, PingFang TC, sans-serif" font-size="7.7" font-weight="800" fill="#161d26">${shelf.prices[col]}</text>
        </g>
      `);
    }
  }

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">${items.join('')}</svg>`);
}

/**
 * Build an authentic obsidian-lacquer + double antique gold-leaf calligraphy plaque SVG.
 * Double gold border is placed >= 10px inside edges so a 6px safe UV inset keeps 100% of frame intact.
 */
function buildPlaqueSvg({ width, height, vertical }) {
  const gradAngle = vertical ? 'x1="0" y1="0" x2="0" y2="1"' : 'x1="0" y1="0" x2="0" y2="1"';
  const grainPattern = vertical
    ? `<pattern id="grain" width="16" height="64" patternUnits="userSpaceOnUse">
        <line x1="3" y1="0" x2="3" y2="64" stroke="#251e18" stroke-width="1" opacity="0.38"/>
        <line x1="10" y1="0" x2="9" y2="64" stroke="#2c221b" stroke-width="0.7" opacity="0.30"/>
      </pattern>`
    : `<pattern id="grain" width="64" height="16" patternUnits="userSpaceOnUse">
        <line x1="0" y1="4" x2="64" y2="4" stroke="#251e18" stroke-width="1" opacity="0.38"/>
        <line x1="0" y1="11" x2="64" y2="10" stroke="#2c221b" stroke-width="0.8" opacity="0.30"/>
      </pattern>`;

  const outerPad = vertical ? 10 : 12;
  const innerPad = vertical ? 18 : 21;
  const cornerSz = vertical ? 6 : 7;
  const cornerOff = innerPad - 2;
  const fontStack = 'YuMincho, Hiragino Mincho ProN, Songti TC, serif';

  const body = vertical
    ? `
      <text x="80" y="76" text-anchor="middle" font-family="${fontStack}" font-size="48" font-weight="700" fill="url(#gold)">稻</text>
      <text x="80" y="134" text-anchor="middle" font-family="${fontStack}" font-size="48" font-weight="700" fill="url(#gold)">荷</text>
      <circle cx="80" cy="160" r="4.2" fill="url(#gold)"/>
      <text x="80" y="218" text-anchor="middle" font-family="${fontStack}" font-size="48" font-weight="700" fill="url(#gold)">緣</text>
      <g transform="translate(115, 224)">
        <rect x="0" y="0" width="18" height="18" rx="2" fill="#a8281d" stroke="#cf4436" stroke-width="0.9"/>
        <text x="9" y="13" text-anchor="middle" font-family="${fontStack}" font-size="11" font-weight="700" fill="#f4e5c8">印</text>
      </g>
    `
    : `
      <text x="92" y="139" text-anchor="middle" font-family="${fontStack}" font-size="62" font-weight="700" fill="url(#gold)">稻</text>
      <text x="162" y="139" text-anchor="middle" font-family="${fontStack}" font-size="62" font-weight="700" fill="url(#gold)">荷</text>
      <circle cx="208" cy="117" r="5.5" fill="url(#gold)"/>
      <text x="256" y="139" text-anchor="middle" font-family="${fontStack}" font-size="62" font-weight="700" fill="url(#gold)">緣</text>
      <g transform="translate(294, 170)">
        <rect x="0" y="0" width="22" height="22" rx="2" fill="#a8281d" stroke="#cf4436" stroke-width="1"/>
        <text x="11" y="15.5" text-anchor="middle" font-family="${fontStack}" font-size="13.5" font-weight="700" fill="#f4e5c8">印</text>
      </g>
    `;

  const cornerBrackets = [
    [cornerOff, cornerOff],
    [width - cornerOff - cornerSz, cornerOff],
    [cornerOff, height - cornerOff - cornerSz],
    [width - cornerOff - cornerSz, height - cornerOff - cornerSz],
  ]
    .map(
      ([cx, cy]) =>
        `<rect x="${cx}" y="${cy}" width="${cornerSz}" height="${cornerSz}" fill="#d6a84f" opacity="0.65"/>`,
    )
    .join('');

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <linearGradient id="lacq" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#161418"/>
        <stop offset="50%" stop-color="#100f12"/>
        <stop offset="100%" stop-color="#181519"/>
      </linearGradient>
      <linearGradient id="gold" ${gradAngle}>
        <stop offset="0%" stop-color="#f0d488"/>
        <stop offset="50%" stop-color="#d6a84f"/>
        <stop offset="100%" stop-color="#ad7d2a"/>
      </linearGradient>
      ${grainPattern}
    </defs>
    <rect width="${width}" height="${height}" fill="url(#lacq)"/>
    <rect width="${width}" height="${height}" fill="url(#grain)"/>
    <rect x="${outerPad}" y="${outerPad}" width="${width - outerPad * 2}" height="${height - outerPad * 2}" rx="2.5" fill="none" stroke="url(#gold)" stroke-width="${vertical ? 4.5 : 5}"/>
    <rect x="${innerPad}" y="${innerPad}" width="${width - innerPad * 2}" height="${height - innerPad * 2}" rx="1.2" fill="none" stroke="#d6a84f" stroke-width="${vertical ? 1.4 : 1.5}" opacity="0.92"/>
    ${cornerBrackets}
    ${body}
  </svg>`);
}

/** Build a seamless hinoki wood patch (`targetW x targetH`) from clean bands of `raw_ema_4pack`. */
async function buildSeamlessHinoki(sharp, emaFile, targetW, targetH) {
  const sampleW = Math.min(860, Math.round(targetW * 2.2));
  const stripSpecs = [
    { top: 435, height: 130, dstTop: 0, fadeTop: 0 },
    { top: 5, height: 110, dstTop: 102, fadeTop: 28 },
    { top: 932, height: 88, dstTop: 184, fadeTop: 28 },
  ];

  const layers = [];
  for (const spec of stripSpecs) {
    if (spec.dstTop >= targetH) continue;
    const rawBuf = await sharp(emaFile)
      .extract({ left: 80, top: spec.top, width: sampleW, height: spec.height })
      .resize(targetW, spec.height, { kernel: 'lanczos3' })
      .ensureAlpha()
      .raw()
      .toBuffer();

    if (spec.fadeTop > 0) {
      for (let y = 0; y < spec.fadeTop && y < spec.height; y++) {
        const alpha = Math.round(255 * (y / spec.fadeTop));
        for (let x = 0; x < targetW; x++) {
          rawBuf[(y * targetW + x) * 4 + 3] = alpha;
        }
      }
    }
    const png = await sharp(rawBuf, {
      raw: { width: targetW, height: spec.height, channels: 4 },
    })
      .png()
      .toBuffer();
    layers.push({ input: png, left: 0, top: spec.dstTop });
  }

  return sharp({
    create: {
      width: targetW,
      height: targetH,
      channels: 3,
      background: { r: 235, g: 196, b: 146 },
    },
  })
    .composite(layers)
    .png()
    .toBuffer();
}

/**
 * Extract all 4 Ema tiles (`176x136` each) from `raw_ema_4pack` using aspect-matched
 * crops centered around each illustration so zero ears/blossoms clip on pentagonal Ema meshes.
 */
async function buildEmaQuadTiles(sharp, emaFile) {
  // Extend right side of bottom-right Daruma quadrant with seamless wood edge so Daruma centers cleanly.
  const padFlip = await sharp(emaFile)
    .extract({ left: 975, top: 512, width: 49, height: 512 })
    .flop()
    .png()
    .toBuffer();
  const padExtra = await sharp(emaFile)
    .extract({ left: 975, top: 512, width: 15, height: 512 })
    .png()
    .toBuffer();

  const emaExtended = await sharp({
    create: {
      width: 1088,
      height: 1024,
      channels: 3,
      background: { r: 235, g: 196, b: 146 },
    },
  })
    .composite([
      { input: emaFile, left: 0, top: 0 },
      { input: padFlip, left: 1024, top: 512 },
      { input: padExtra, left: 1073, top: 512 },
    ])
    .png()
    .toBuffer();

  // Crop size 504x389 preserves exact 176:136 ratio while keeping >=14px top/bottom wood margin.
  const cropW = 504;
  const cropH = 389;
  const tileSpecs = [
    { key: 'ema_fox', cx: 251, cy: 266, atlasX: 512, atlasY: 0 },
    { key: 'ema_neko', cx: 755, cy: 270, atlasX: 688, atlasY: 0 },
    { key: 'ema_fuji', cx: 257, cy: 769, atlasX: 512, atlasY: 136 },
    { key: 'ema_daruma', cx: 807, cy: 772, atlasX: 688, atlasY: 136 },
  ];

  const composites = [];
  for (const spec of tileSpecs) {
    const left = Math.max(0, Math.round(spec.cx - cropW / 2));
    const top = Math.max(0, Math.min(1024 - cropH, Math.round(spec.cy - cropH / 2)));
    const buf = await sharp(emaExtended)
      .extract({ left, top, width: cropW, height: cropH })
      .resize(176, 136, { kernel: 'lanczos3' })
      .png()
      .toBuffer();
    composites.push({ input: buf, left: spec.atlasX, top: spec.atlasY });
  }
  return composites;
}

async function main() {
  const sharp = await loadSharp();
  const sources = parseCliArgs(process.argv.slice(2));

  for (const key of ['vending', 'ema4pack', 'tatami', 'chochin']) {
    if (!fs.existsSync(sources[key])) {
      throw new Error(`Missing required source image (${key}): ${sources[key]}`);
    }
  }

  fs.mkdirSync(path.dirname(OUT_ATLAS_PNG), { recursive: true });
  fs.mkdirSync(path.dirname(OUT_TRAVELER_PNG), { recursive: true });

  // Q1: Vending Showcase (512x512 at [0, 0])
  const vendingOverlay = buildVendingOverlaySvg();
  const q1Vending = await sharp(sources.vending)
    .resize(512, 512, { kernel: 'lanczos3' })
    .composite([{ input: vendingOverlay, left: 0, top: 0 }])
    .removeAlpha()
    .png()
    .toBuffer();

  // Q2: 4 Ema tiles + Torii vertical plaque + Inari horizontal plaque + Hinoki wood back
  const q2Emas = await buildEmaQuadTiles(sharp, sources.ema4pack);
  const q2ToriiPlaque = await sharp(
    buildPlaqueSvg({ width: 160, height: 272, vertical: true }),
  )
    .removeAlpha()
    .png()
    .toBuffer();
  const q2InariPlaque = await sharp(
    buildPlaqueSvg({ width: 352, height: 240, vertical: false }),
  )
    .removeAlpha()
    .png()
    .toBuffer();
  const q2WoodBack = await buildSeamlessHinoki(sharp, sources.ema4pack, 160, 240);

  // Q3: Seamless Tatami (512x512 at [0, 512])
  const q3Tatami = await sharp(sources.tatami)
    .resize(512, 512, { kernel: 'lanczos3' })
    .removeAlpha()
    .png()
    .toBuffer();

  // Q4: Washi Chochin (512x512 at [512, 512])
  const q4Chochin = await sharp(sources.chochin)
    .resize(512, 512, { kernel: 'lanczos3' })
    .removeAlpha()
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: ATLAS_SIZE,
      height: ATLAS_SIZE,
      channels: 3,
      background: { r: 18, g: 17, b: 20 },
    },
  })
    .composite([
      { input: q1Vending, left: 0, top: 0 },
      ...q2Emas,
      { input: q2ToriiPlaque, left: 864, top: 0 },
      { input: q2InariPlaque, left: 512, top: 272 },
      { input: q2WoodBack, left: 864, top: 272 },
      { input: q3Tatami, left: 0, top: 512 },
      { input: q4Chochin, left: 512, top: 512 },
    ])
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile(OUT_ATLAS_PNG);

  // Build exact Blender UV0 safe inner manifest (6-8px inset from every seam)
  const manifest = {
    schemaVersion: '1.0.0',
    atlas: 'Japan_Detail_Atlas.png',
    width: ATLAS_SIZE,
    height: ATLAS_SIZE,
    mobileWidth: MOBILE_ATLAS_SIZE,
    mobileHeight: MOBILE_ATLAS_SIZE,
    coordinateSpace: {
      imageOrigin: 'top-left',
      uvOrigin: 'bottom-left',
      uvFormula: 'u = x / width, v = 1 - y / height',
      uvArrayOrder: '[uMin, vMin, uMax, vMax]',
    },
    tiles: {
      vending_showcase: buildTileManifestEntry([0, 0, 512, 512], 8),
      ema_fox: buildTileManifestEntry([512, 0, 176, 136], 6),
      ema_neko: buildTileManifestEntry([688, 0, 176, 136], 6),
      ema_fuji: buildTileManifestEntry([512, 136, 176, 136], 6),
      ema_daruma: buildTileManifestEntry([688, 136, 176, 136], 6),
      plaque_torii_vert: buildTileManifestEntry([864, 0, 160, 272], 6),
      plaque_inari_horiz: buildTileManifestEntry([512, 272, 352, 240], 6),
      ema_wood_back: buildTileManifestEntry([864, 272, 160, 240], 6),
      tatami: buildTileManifestEntry([0, 512, 512, 512], 6),
      washi_chochin: buildTileManifestEntry([512, 512, 512, 512], 6),
    },
  };
  fs.writeFileSync(OUT_UV_JSON, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  // Convert approved concept reference sheets to lossless PNGs
  const conceptConversions = [
    [sources.travelerConcept, OUT_TRAVELER_PNG],
    [sources.sculptureConcept, OUT_SCULPTURE_PNG],
  ];
  for (const [src, dst] of conceptConversions) {
    if (fs.existsSync(src)) {
      await sharp(src).removeAlpha().png({ compressionLevel: 9 }).toFile(dst);
    } else if (!fs.existsSync(dst)) {
      throw new Error(`Missing concept source image: ${src}`);
    }
  }

  const atlasMeta = await sharp(OUT_ATLAS_PNG).metadata();
  const atlasBytes = fs.statSync(OUT_ATLAS_PNG).size;
  console.log(
    `[build-japan-atlas] Built ${path.relative(REPO_ROOT, OUT_ATLAS_PNG)} ` +
      `(${atlasMeta.width}x${atlasMeta.height}, channels=${atlasMeta.channels}, ${(atlasBytes / 1024).toFixed(1)} KB)`,
  );
  console.log(`[build-japan-atlas] Wrote ${path.relative(REPO_ROOT, OUT_UV_JSON)} (${Object.keys(manifest.tiles).length} tiles)`);
  console.log(
    `[build-japan-atlas] Concepts ready: ${path.relative(REPO_ROOT, OUT_TRAVELER_PNG)}, ${path.relative(REPO_ROOT, OUT_SCULPTURE_PNG)}`,
  );
}

main().catch((err) => {
  console.error('[build-japan-atlas] ERROR:', err);
  process.exit(1);
});
