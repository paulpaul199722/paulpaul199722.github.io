#!/usr/bin/env node
/**
 * Japanese Sanctuary Dual-Tier GLB Optimization & Self-Audit Pipeline
 *
 * Compresses `home-src/blender/japan_sanctuary_raw.glb` into BOTH:
 * - Desktop Ultra: `home-src/public/models/japan_sanctuary.glb` (< 1.85 MB, <= 45 vis prims, 75k-88k tris, 1024px Detail Atlas < 160 KB)
 * - Mobile Eco:    `home-src/public/models/japan_sanctuary_mobile.glb` (< 0.85 MB, <= 44 vis prims, 46k-56k tris, 512px Detail Atlas < 44 KB)
 *
 * Key guarantees:
 * - Strips 100% of `KHR_materials_specular`, `KHR_materials_clearcoat`, and
 *   `KHR_materials_sheen` from ALL materials.
 * - Consolidates non-textured opaque PBR materials via `COLOR_0` linear RGB
 *   (`Mat_JP_Lacquer_Semi`) + metallic `Mat_JP_Gold_Brass` (`<= 20` materials total, `doubleSided: false`
 *   on solid opaque PBR) — including fallback detail materials (`Mat_JP_Cream_Plaster`,
 *   `Mat_JP_Foliage_Pink`, `Mat_JP_Foliage_Red`, `Mat_JP_Foliage_Green`) — while keeping
 *   `Mat_JP_Detail_Atlas`, `Mat_JP_Detail_Emissive`, `Mat_JP_Sanctuary_Art`,
 *   4 alpha-masked foliage materials, glass, water, and emissives cleanly separated.
 * - Strips redundant white `COLOR_0` from textured detail atlas materials so Three.js
 *   never compiles duplicate `USE_COLOR` shader permutations.
 * - Merges static geometry in `Japan_Static` (including foliage trunks/culms),
 *   merges sibling seasonal foliage cards in `Japan_Foliage`, keeps `Emissive_JP_Vending_Display`,
 *   `Emissive_JP_Chochin`, and `Emissive_JP_Onsen_Glow` distinct in `Japan_Emissive`,
 *   and merges static sub-parts inside each `Prop_*` (<= 45 Desktop / <= 44 Mobile visible primitives) while
 *   strictly preserving all 7 structural groups, all 8 `Prop_*` pivots (`<= 1e-4m`),
 *   `Japan_Cameras_POIs` (`Cam_Story_*`, `Cam_Target_*`, `POI_*` + glTF `extras`),
 *   `Shishi_Arm_Pivot`, `Shrine_Suzu_Pivot`, `Furin_WindChime_Pivot` (`Detail_10_Tea_Furin`),
 *   `Ukibune_Sake_Tray_Pivot` (`Detail_17_Floating_Sake_Tray`), `Koi_Fish_0..4`,
 *   `Collectible_Crane_0..7`, `Japan_Koi_Pond_Water`, `Japan_Onsen_Water`, and `Col_Japan_*` colliders.
 * - ZERO UV STRIPING: Never passes `'Permissive'` to `MeshoptSimplifier.simplify`.
 *   Protects ALL `Japan_Detail_Atlas` meshes (`Vending`, `Ema`, `Torii`, `Inari`,
 *   `Tea`, `Chochin`, `Plaque`) and planar architecture from decimation (`LockBorder` only).
 * - Tiers `Japan_Detail_Atlas` as opaque WebP (Desktop 1024px < 180 KB, Mobile 512px < 80 KB),
 *   keeps `Japan_Foliage_Atlas` as crisp 512px RGBA WebP (`alphaQuality: 95`, `hasAlpha: true`),
 *   and downscales any stray non-atlas map > 512px.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const HOME_SRC_DIR = path.resolve(SCRIPT_DIR, '..');

function resolveHomeSrcPackageJson() {
  const localPkg = path.join(HOME_SRC_DIR, 'package.json');
  const localModules = path.join(HOME_SRC_DIR, 'node_modules');
  if (fs.existsSync(localModules)) return localPkg;
  try {
    const commonDir = execFileSync('git', ['rev-parse', '--git-common-dir'], {
      cwd: HOME_SRC_DIR,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (commonDir) {
      const repoRoot = path.dirname(path.resolve(HOME_SRC_DIR, commonDir));
      const sharedPkg = path.join(repoRoot, 'home-src', 'package.json');
      if (fs.existsSync(path.join(repoRoot, 'home-src', 'node_modules'))) {
        return sharedPkg;
      }
    }
  } catch {
    // Fall back to local package.json resolution
  }
  return localPkg;
}

const pkgRequire = createRequire(resolveHomeSrcPackageJson());
const importDep = (spec) => import(pathToFileURL(pkgRequire.resolve(spec)).href);

const [
  { default: sharp },
  { Logger, NodeIO, Verbosity },
  { ALL_EXTENSIONS, EXTMeshoptCompression, EXTTextureWebP, KHRTextureTransform },
  {
    TextureResizeFilter,
    compressTexture,
    dedup,
    getBounds,
    getTextureColorSpace,
    joinPrimitives,
    listTextureInfoByMaterial,
    listTextureSlots,
    prune,
    quantize,
    reorder,
    transformPrimitive,
    weld,
  },
  { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier },
] = await Promise.all([
  importDep('sharp'),
  importDep('@gltf-transform/core'),
  importDep('@gltf-transform/extensions'),
  importDep('@gltf-transform/functions'),
  importDep('meshoptimizer'),
]);
const DEFAULT_INPUT = path.join(HOME_SRC_DIR, 'blender', 'japan_sanctuary_raw.glb');
const DEFAULT_OUTPUT_DESKTOP = path.join(HOME_SRC_DIR, 'public', 'models', 'japan_sanctuary.glb');
const DEFAULT_OUTPUT_MOBILE = path.join(HOME_SRC_DIR, 'public', 'models', 'japan_sanctuary_mobile.glb');
const DEFAULT_LAYOUT = path.join(HOME_SRC_DIR, 'blender', 'japan_layout.json');
const DEFAULT_DRY_TEST_INPUT = path.join(
  HOME_SRC_DIR,
  'blender',
  'assets_cc0',
  'quaternius',
  'BirchTree_1.glb',
);

const BYTES_PER_MB = 1_000_000;
const PIVOT_TOLERANCE_M = 1e-4;
const DETAIL_ATLAS_PATTERN = /detail[_\-\s]?atlas|japan[_\-\s]?detail|sanctuary[_\-\s]?art/i;
const SEAMLESS_PBR_ALBEDO_PATTERN = /Japan_(?:Moss|Granite|Lacquer|Cedar|Kawara|Bamboo)_Albedo/i;
const BOTANICAL_ATLAS_PATTERN = /foliage[_\-\s]?atlas|japan[_\-\s]?foliage|\bfoliage\b/i;
const DETAIL_MATERIAL_PATTERN = /detail[_\-\s]?atlas|detail[_\-\s]?emissive|japan[_\-\s]?detail|sanctuary[_\-\s]?art/i;
const SEAMLESS_PBR_MATERIAL_NAMES = new Set([
  'Mat_JP_Moss_Ground',
  'Mat_JP_Granite_Stone',
  'Mat_JP_Granite_Dark',
  'Mat_JP_Vermilion_Lacquer',
  'Mat_JP_Cedar_Timber',
  'Mat_JP_Cedar_Dark_Tex',
  'Mat_JP_Kawara_Roof',
  'Mat_JP_Bamboo_Stalk',
]);
const STATIC_BAKED_UV2_MATERIALS = new Set([
  ...SEAMLESS_PBR_MATERIAL_NAMES,
  'Mat_JP_Detail_Atlas',
  'Mat_JP_Sanctuary_Art',
]);
const PROCEDURAL_TEX_PATTERN = /^Tex_/i;
const BOTANICAL_WEBP_ALPHA_QUALITY = 95;
const DETAIL_ATLAS_DESKTOP_MAX_DIM = 1024;
const DETAIL_ATLAS_DESKTOP_MAX_BYTES = 163_840; // < 160 KB
const DETAIL_ATLAS_DESKTOP_QUALITIES = [82, 78, 74, 68, 62, 56, 50, 44];
const DETAIL_ATLAS_MOBILE_MAX_DIM = 512;
const DETAIL_ATLAS_MOBILE_MAX_BYTES = 45_056; // < 44 KB
const DETAIL_ATLAS_MOBILE_QUALITIES = [68, 64, 58, 52, 46, 42, 38, 34];
const SEAMLESS_PBR_DESKTOP_MAX_DIM = 512;
const SEAMLESS_PBR_DESKTOP_MAX_BYTES = 39_936; // < 39 KB (keeps Granite/Moss at crisp q>=62)
const SEAMLESS_PBR_DESKTOP_QUALITIES = [78, 74, 68, 62, 58, 54];
const SEAMLESS_PBR_MOBILE_MAX_DIM = 256;
const SEAMLESS_PBR_MOBILE_MAX_BYTES = 13_312; // < 13 KB (keeps Mobile Granite/Moss at crisp q>=58)
const SEAMLESS_PBR_MOBILE_QUALITIES = [66, 62, 58, 54, 48];
const NON_ATLAS_MAX_DIM = 512;
const LINEAR_RESIZE_THRESHOLD_BYTES = 35_000;
const LINEAR_FALLBACK_CAP = 256;

const DISTINCT_EMISSIVE_NAMES = new Set([
  'Emissive_JP_Vending_Display',
  'Emissive_JP_Chochin',
  'Emissive_JP_Onsen_Glow',
]);

// Noren/Nobori fabric art merges into Japan_Static_Merged's Mat_JP_Sanctuary_Art (-3 draw calls);
// japanWorld.ts already animates their top/pole-anchored breeze by exact world bounds when merged!
const DISTINCT_FABRIC_ART_NAMES = new Set([]);

// Keep each Prop_*'s primary hero clickable/highlightable material under the Prop_* node
// while promoting secondary architectural shell materials (kawara roofs, basalt footings,
// boulders, bamboo fences, flanking lanterns, cedar frames) into Japan_Static_Merged (<= 42 visible draws).
const PROP_HERO_KEPT_MATERIALS = {
  Prop_Torii_Gate: new Set(['Mat_JP_Vermilion_Lacquer']),
  Prop_Vending_Machine: new Set(['Mat_JP_Lacquer_Semi']),
  Prop_Jizo_Shrine: new Set(['Mat_JP_Granite_Stone']),
  Prop_Tea_Pavilion: new Set(['Mat_JP_Cedar_Timber']),
  Prop_Shishi_Odoshi: new Set(['Mat_JP_Granite_Stone']),
  Prop_Inari_Shrine: new Set(['Mat_JP_Vermilion_Lacquer']),
  Prop_Ema_Board: new Set(['Mat_JP_Detail_Atlas']),
  Prop_Onsen_Pool: new Set(['Mat_JP_Granite_Dark']),
};

const CANONICAL_JAPAN_GROUPS = [
  'Japan_Static',
  'Japan_Foliage',
  'Japan_Emissive',
  'Japan_Water',
  'Japan_Dynamic',
  'Col_Japan_Floors',
  'Col_Japan_Blockers',
];
const CANONICAL_GROUP_SET = new Set(CANONICAL_JAPAN_GROUPS);

const CANONICAL_JAPAN_PROPS = [
  'Prop_Torii_Gate',
  'Prop_Vending_Machine',
  'Prop_Jizo_Shrine',
  'Prop_Tea_Pavilion',
  'Prop_Shishi_Odoshi',
  'Prop_Inari_Shrine',
  'Prop_Ema_Board',
  'Prop_Onsen_Pool',
];

const REQUIRED_ANIMATED_PIVOTS = ['Shishi_Arm_Pivot', 'Shrine_Suzu_Pivot'];
const OPTIONAL_ANIMATED_PIVOTS = ['Furin_WindChime_Pivot', 'Ukibune_Sake_Tray_Pivot'];
const LIVE_ANIMATED_PIVOT_MESHES = ['Detail_10_Tea_Furin', 'Detail_17_Floating_Sake_Tray'];
const CAMERA_POI_ANCHOR_RE = /^(?:Japan_Cameras_POIs|Cam_Story_|Cam_Target_|POI_)/;
const LIVE_ANIMATED_PIVOT_RE =
  /^(?:Furin_WindChime_Pivot|Ukibune_Sake_Tray_Pivot|Detail_10_Tea_Furin|Detail_17_Floating_Sake_Tray)/;
const SEAMLESS_PBR_FOLD_LINEAR_RGB = {
  Mat_JP_Cedar_Dark_Tex: [0.028, 0.014, 0.008],
  Mat_JP_Vermilion_Lacquer: [0.2534, 0.0281, 0.0125],
  Mat_JP_Cedar_Timber: [0.2261, 0.111, 0.0477],
  Mat_JP_Granite_Dark: [0.025, 0.026, 0.024],
  Mat_JP_Granite_Stone: [0.1888, 0.1904, 0.159],
};
const REQUIRED_KOI_NAMES = Array.from({ length: 5 }, (_, i) => `Koi_Fish_${i}`);
const OPTIONAL_CRANE_NAMES = Array.from({ length: 8 }, (_, i) => `Collectible_Crane_${i}`);
const REQUIRED_WATER_NAMES = ['Japan_Koi_Pond_Water', 'Japan_Onsen_Water'];
const WATER_NAME_SET = new Set(REQUIRED_WATER_NAMES);
const DYNAMIC_PROTECTED_EXACT = new Set([
  ...REQUIRED_ANIMATED_PIVOTS,
  ...OPTIONAL_ANIMATED_PIVOTS,
  ...LIVE_ANIMATED_PIVOT_MESHES,
  ...REQUIRED_KOI_NAMES,
  ...OPTIONAL_CRANE_NAMES,
  ...REQUIRED_WATER_NAMES,
]);

const STRIPPABLE_MATERIAL_EXTENSIONS = [
  'KHR_materials_specular',
  'KHR_materials_clearcoat',
  'KHR_materials_sheen',
];

const PROFILE_DEFAULTS = {
  desktop: {
    output: DEFAULT_OUTPUT_DESKTOP,
    maxTexSize: 512,
    maxDetailAtlasDim: DETAIL_ATLAS_DESKTOP_MAX_DIM,
    maxDetailAtlasBytes: DETAIL_ATLAS_DESKTOP_MAX_BYTES,
    maxSeamlessPbrDim: SEAMLESS_PBR_DESKTOP_MAX_DIM,
    maxSeamlessPbrBytes: SEAMLESS_PBR_DESKTOP_MAX_BYTES,
    maxProceduralTexSize: 512,
    webpQuality: 80,
    maxSizeMb: 1.85,
    warnSizeMb: 1.76,
    maxMaterials: 20,
    maxVisiblePrims: 45,
    minTriangles: 75_000,
    maxTriangles: 88_000,
    softMinTriangles: 75_000,
    softMaxTriangles: 88_000,
  },
  mobile: {
    output: DEFAULT_OUTPUT_MOBILE,
    maxTexSize: 512,
    maxDetailAtlasDim: DETAIL_ATLAS_MOBILE_MAX_DIM,
    maxDetailAtlasBytes: DETAIL_ATLAS_MOBILE_MAX_BYTES,
    maxSeamlessPbrDim: SEAMLESS_PBR_MOBILE_MAX_DIM,
    maxSeamlessPbrBytes: SEAMLESS_PBR_MOBILE_MAX_BYTES,
    maxProceduralTexSize: 256,
    webpQuality: 72,
    maxSizeMb: 0.85,
    warnSizeMb: 0.81,
    maxMaterials: 20,
    maxVisiblePrims: 44,
    minTriangles: 46_000,
    maxTriangles: 56_000,
    softMinTriangles: 46_000,
    softMaxTriangles: 56_000,
  },
};

function printHelp() {
  console.log(`Usage: node home-src/scripts/optimize-japan-glb.mjs [options] [input] [output]

Options:
  -i, --input <path>               Input raw GLB (default: home-src/blender/japan_sanctuary_raw.glb)
  -o, --output <path>              Output GLB (single profile mode)
      --profile <desktop|mobile|both>
                                   Build tier(s) (default: both when -o omitted, else desktop)
      --layout <path>              Path to japan_layout.json (optional contract verification)
      --skip-meshopt-simplify      Skip LockBorder Meshopt decimation
      --max-tex-size <px>          Max non-detail-atlas texture width/height (default: 512)
      --max-procedural-tex <px>    Max procedural normal/roughness size (desktop: 512, mobile: 256)
      --webp-quality <1-100>       WebP quality for generic sRGB textures (desktop: 80, mobile: 72)
      --max-size-mb <mb>           Strict file size ceiling in MB (desktop: 1.85, mobile: 0.85)
      --warn-size-mb <mb>          Soft warning threshold in MB (desktop: 1.76, mobile: 0.81)
      --max-materials <n>          Maximum allowed materials (default: 20)
      --max-visible-prims <n>      Maximum allowed visible primitives (desktop: 45, mobile: 44)
      --dry-test                   Run self-test on CC0 sample GLB into os.tmpdir() and clean up
      --json                       Emit pure JSON self-audit report
  -h, --help                       Show this help message`);
}

function parseArgs(argv) {
  const opts = {
    input: null,
    output: null,
    profile: null,
    layout: DEFAULT_LAYOUT,
    skipMeshoptSimplify: false,
    maxTexSize: null,
    maxProceduralTexSize: null,
    webpQuality: null,
    maxSizeMb: null,
    warnSizeMb: null,
    maxMaterials: null,
    maxVisiblePrims: null,
    dryTest: false,
    json: false,
  };
  const positional = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      printHelp();
      process.exit(0);
    } else if (arg === '-i' || arg === '--input') {
      opts.input = argv[++i] ?? null;
    } else if (arg === '-o' || arg === '--output') {
      opts.output = argv[++i] ?? null;
    } else if (arg === '--profile') {
      opts.profile = String(argv[++i] ?? 'both').toLowerCase();
    } else if (arg === '--layout') {
      opts.layout = argv[++i] ?? DEFAULT_LAYOUT;
    } else if (arg === '--skip-meshopt-simplify') {
      opts.skipMeshoptSimplify = true;
    } else if (arg === '--max-tex-size') {
      opts.maxTexSize = Number(argv[++i]);
    } else if (arg === '--max-procedural-tex') {
      opts.maxProceduralTexSize = Number(argv[++i]);
    } else if (arg === '--webp-quality') {
      opts.webpQuality = Number(argv[++i]);
    } else if (arg === '--max-size-mb') {
      opts.maxSizeMb = Number(argv[++i]);
    } else if (arg === '--warn-size-mb') {
      opts.warnSizeMb = Number(argv[++i]);
    } else if (arg === '--max-materials') {
      opts.maxMaterials = Number(argv[++i]);
    } else if (arg === '--max-visible-prims') {
      opts.maxVisiblePrims = Number(argv[++i]);
    } else if (arg === '--dry-test') {
      opts.dryTest = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown flag: ${arg}`);
    } else {
      positional.push(arg);
    }
  }

  if (!opts.input && positional[0]) opts.input = positional[0];
  if (!opts.output && positional[1]) opts.output = positional[1];

  if (!opts.profile) {
    opts.profile = opts.dryTest || opts.output ? 'desktop' : 'both';
  }
  if (!['desktop', 'mobile', 'both'].includes(opts.profile)) {
    throw new Error(`Invalid --profile: ${opts.profile} (expected desktop, mobile, or both)`);
  }
  if (opts.profile === 'both' && opts.output) {
    throw new Error('Cannot specify a single -o/--output path together with --profile both');
  }

  opts.layout = path.resolve(opts.layout);
  return opts;
}

function resolveProfileOpts(rawOpts, profileName) {
  const defaults = PROFILE_DEFAULTS[profileName];
  const opts = {
    ...rawOpts,
    profile: profileName,
    maxTexSize: Math.min(NON_ATLAS_MAX_DIM, rawOpts.maxTexSize ?? defaults.maxTexSize),
    maxDetailAtlasDim: defaults.maxDetailAtlasDim,
    maxDetailAtlasBytes: defaults.maxDetailAtlasBytes,
    maxSeamlessPbrDim: defaults.maxSeamlessPbrDim,
    maxSeamlessPbrBytes: defaults.maxSeamlessPbrBytes,
    maxProceduralTexSize: rawOpts.maxProceduralTexSize ?? defaults.maxProceduralTexSize,
    webpQuality: rawOpts.webpQuality ?? defaults.webpQuality,
    maxSizeMb: rawOpts.maxSizeMb ?? defaults.maxSizeMb,
    warnSizeMb: rawOpts.warnSizeMb ?? defaults.warnSizeMb,
    maxMaterials: rawOpts.maxMaterials ?? defaults.maxMaterials,
    maxVisiblePrims: rawOpts.maxVisiblePrims ?? defaults.maxVisiblePrims,
    minTriangles: defaults.minTriangles ?? null,
    maxTriangles: defaults.maxTriangles ?? null,
    softMinTriangles: defaults.softMinTriangles ?? null,
    softMaxTriangles: defaults.softMaxTriangles ?? null,
  };

  if (opts.dryTest) {
    opts.input = path.resolve(opts.input ?? DEFAULT_DRY_TEST_INPUT);
    opts.output = opts.output
      ? path.resolve(opts.output)
      : path.join(os.tmpdir(), `optimize-japan-dry-${profileName}-${process.pid}.glb`);
  } else {
    opts.input = path.resolve(opts.input ?? DEFAULT_INPUT);
    opts.output =
      rawOpts.profile === 'both'
        ? path.resolve(defaults.output)
        : path.resolve(opts.output ?? defaults.output);
  }

  if (!Number.isFinite(opts.maxTexSize) || opts.maxTexSize <= 0) {
    throw new Error(`Invalid --max-tex-size: ${opts.maxTexSize}`);
  }
  if (!Number.isFinite(opts.maxProceduralTexSize) || opts.maxProceduralTexSize <= 0) {
    throw new Error(`Invalid --max-procedural-tex: ${opts.maxProceduralTexSize}`);
  }
  if (!Number.isFinite(opts.webpQuality) || opts.webpQuality < 1 || opts.webpQuality > 100) {
    throw new Error(`Invalid --webp-quality: ${opts.webpQuality}`);
  }
  if (!Number.isFinite(opts.maxSizeMb) || opts.maxSizeMb <= 0) {
    throw new Error(`Invalid --max-size-mb: ${opts.maxSizeMb}`);
  }
  if (!Number.isFinite(opts.warnSizeMb) || opts.warnSizeMb <= 0) {
    throw new Error(`Invalid --warn-size-mb: ${opts.warnSizeMb}`);
  }
  if (!Number.isFinite(opts.maxMaterials) || opts.maxMaterials < 1) {
    throw new Error(`Invalid --max-materials: ${opts.maxMaterials}`);
  }
  if (!Number.isFinite(opts.maxVisiblePrims) || opts.maxVisiblePrims < 1) {
    throw new Error(`Invalid --max-visible-prims: ${opts.maxVisiblePrims}`);
  }
  return opts;
}

function loadJapanLayoutContract(layoutPath) {
  let structuralGroups = [...CANONICAL_JAPAN_GROUPS];
  let propNames = [...CANONICAL_JAPAN_PROPS];

  if (fs.existsSync(layoutPath)) {
    const layout = JSON.parse(fs.readFileSync(layoutPath, 'utf8'));
    if (layout.structuralGroups && typeof layout.structuralGroups === 'object') {
      const keys = Object.keys(layout.structuralGroups);
      if (keys.length >= 7) {
        for (const g of CANONICAL_JAPAN_GROUPS) {
          if (!keys.includes(g)) {
            throw new Error(`Layout ${layoutPath} missing canonical structural group: ${g}`);
          }
        }
        structuralGroups = keys;
      }
    }
    if (Array.isArray(layout.props) && layout.props.length > 0) {
      const fromLayout = layout.props.map((p) => p?.nodeName).filter(Boolean);
      for (const reqProp of CANONICAL_JAPAN_PROPS) {
        if (!fromLayout.includes(reqProp)) {
          throw new Error(`Layout ${layoutPath} missing canonical prop: ${reqProp}`);
        }
      }
      propNames = [...new Set(fromLayout)];
    } else if (layout.props && typeof layout.props === 'object') {
      const keys = Object.keys(layout.props);
      for (const reqProp of CANONICAL_JAPAN_PROPS) {
        if (!keys.includes(reqProp)) {
          throw new Error(`Layout ${layoutPath} missing canonical prop: ${reqProp}`);
        }
      }
      propNames = keys;
    }
  }

  return {
    structuralGroups,
    propNames,
    animatedPivots: [...REQUIRED_ANIMATED_PIVOTS],
    koiNames: [...REQUIRED_KOI_NAMES],
    craneNames: [...OPTIONAL_CRANE_NAMES],
    waterNames: [...REQUIRED_WATER_NAMES],
  };
}

// ---------------------------------------------------------------------------
// Classification & Traversal Helpers
// ---------------------------------------------------------------------------

function traverseScene(doc, visitor) {
  const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0];
  if (!scene) return;

  const visit = (node, ancestors) => {
    visitor(node, ancestors);
    const nextAncestors = [...ancestors, node.getName() || ''];
    for (const child of node.listChildren()) {
      visit(child, nextAncestors);
    }
  };

  for (const child of scene.listChildren()) {
    visit(child, []);
  }
}

function getPrimitiveTriangleCount(prim) {
  const mode = prim.getMode();
  const indices = prim.getIndices();
  const pos = prim.getAttribute('POSITION');
  const count = indices ? indices.getCount() : (pos ? pos.getCount() : 0);
  if (mode === 4) return Math.floor(count / 3);
  if (mode === 5 || mode === 6) return Math.max(0, count - 2);
  return 0;
}

function getNodeInstanceCount(node) {
  const batch = node.getExtension('EXT_mesh_gpu_instancing');
  if (!batch) return 1;
  const attr =
    batch.getAttribute('TRANSLATION') ??
    batch.getAttribute('ROTATION') ??
    batch.getAttribute('SCALE');
  return attr ? Math.max(1, attr.getCount()) : 1;
}

function isGlassNodeName(name) {
  return Boolean(name) && /glass/i.test(name) && !/frame|mullion/i.test(name);
}

function isTransparentGlass(name, ancestors, material) {
  if (isGlassNodeName(name) || ancestors.some(isGlassNodeName)) return true;
  if (!material) return false;
  const matName = material.getName() || '';
  if (/glass/i.test(matName) && !/frame|mullion/i.test(matName)) return true;
  return material.getAlphaMode() === 'BLEND' && !/water|foliage|sakura|maple|bamboo/i.test(`${name} ${matName}`);
}

function isWaterPathOrMaterial(name, ancestors, material) {
  if (WATER_NAME_SET.has(name) || ancestors.some((a) => WATER_NAME_SET.has(a))) return true;
  if (name === 'Japan_Water' || ancestors.includes('Japan_Water')) return true;
  if (material && /water/i.test(material.getName() || '')) return true;
  return false;
}

function isDetailAtlasTexture(tex) {
  if (!tex) return false;
  const text = `${tex.getName() || ''} ${tex.getURI() || ''}`;
  return DETAIL_ATLAS_PATTERN.test(text);
}

function isSeamlessPbrTexture(tex) {
  if (!tex || isDetailAtlasTexture(tex)) return false;
  const text = `${tex.getName() || ''} ${tex.getURI() || ''}`;
  return SEAMLESS_PBR_ALBEDO_PATTERN.test(text);
}

function isFoliageAtlasTexture(tex) {
  if (!tex || isDetailAtlasTexture(tex) || isSeamlessPbrTexture(tex)) return false;
  const text = `${tex.getName() || ''} ${tex.getURI() || ''}`;
  return BOTANICAL_ATLAS_PATTERN.test(text) || /atlas/i.test(text);
}

function isDetailAtlasMaterial(material) {
  if (!material) return false;
  const matName = material.getName() || '';
  if (DETAIL_MATERIAL_PATTERN.test(matName)) return true;
  return (
    isDetailAtlasTexture(material.getBaseColorTexture()) ||
    isDetailAtlasTexture(material.getEmissiveTexture())
  );
}

function isSeamlessPbrMaterial(material) {
  if (!material || isDetailAtlasMaterial(material)) return false;
  const matName = material.getName() || '';
  if (SEAMLESS_PBR_MATERIAL_NAMES.has(matName)) return true;
  return isSeamlessPbrTexture(material.getBaseColorTexture());
}

function isColor0ForbiddenMaterial(material) {
  if (!material) return false;
  if (isDetailAtlasMaterial(material) || isSeamlessPbrMaterial(material)) return true;
  if (material.getMetallicFactor() >= 0.5) return true;
  const matName = material.getName() || '';
  if (/glass|gold|brass/i.test(matName)) return true;
  return false;
}

const FALLBACK_VERTEX_COLOR_MAT_RE =
  /^Mat_JP_(?:Cream_Plaster|Foliage_Pink|Foliage_Red|Foliage_Green)(?:\.\d+)?$/i;
const CANONICAL_FOLIAGE_CARD_MAT_RE =
  /^Mat_JP_(?:Sakura_Blossom|Maple_Foliage|Bamboo_Foliage|Pine_Foliage)$/i;

function isFoliageProtectedMaterial(material) {
  if (!material || isDetailAtlasMaterial(material) || isSeamlessPbrMaterial(material)) return false;
  const matName = material.getName() || '';
  const bcTex = material.getBaseColorTexture();
  const alphaMode = material.getAlphaMode();
  // Untextured OPAQUE materials like Mat_JP_Foliage_Pink/Red/Green are solid/vertex-colored
  // 3D flora sculptures under Japan_Static — consolidate into Mat_JP_Lacquer_Semi, never foliage cards!
  if (!bcTex && alphaMode === 'OPAQUE') return false;
  if (alphaMode === 'MASK') return true;
  if (isFoliageAtlasTexture(bcTex)) return true;
  if (CANONICAL_FOLIAGE_CARD_MAT_RE.test(matName)) return true;
  if (
    bcTex &&
    /sakura|maple|bamboo[_\-\s]?leaf|foliage|blossom|bloom|fern|pine[_\-\s]?foliage/i.test(matName)
  ) {
    return true;
  }
  return false;
}

function isUv0ProtectedPath(name, ancestors, material) {
  if (isWaterPathOrMaterial(name, ancestors, material)) return true;
  if (isFoliageProtectedMaterial(material) || isDetailAtlasMaterial(material)) return true;
  if (!material && (name === 'Japan_Foliage' || ancestors.includes('Japan_Foliage'))) {
    return /foliage|blossom|leaf|sakura|maple|pine/i.test(name);
  }
  return false;
}

function isCameraOrPoiAnchorName(name) {
  return Boolean(name) && CAMERA_POI_ANCHOR_RE.test(name);
}

function isLiveAnimatedPivotOrChildName(name) {
  return Boolean(name) && LIVE_ANIMATED_PIVOT_RE.test(name);
}

function isPivotProtectedName(name, protectedNames) {
  if (!name) return false;
  if (WATER_NAME_SET.has(name)) return false; // Keep water meshes direct THREE.Mesh nodes
  if (protectedNames?.has(name)) return true;
  return (
    name.startsWith('Prop_') ||
    name.startsWith('Koi_Fish_') ||
    name.startsWith('Collectible_Crane_') ||
    REQUIRED_ANIMATED_PIVOTS.includes(name) ||
    isCameraOrPoiAnchorName(name) ||
    isLiveAnimatedPivotOrChildName(name)
  );
}

function mulMat4(a, b) {
  const out = new Array(16);
  for (let col = 0; col < 4; col++) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function isIdentityMat4(m) {
  for (let i = 0; i < 16; i++) {
    const expected = i % 5 === 0 ? 1 : 0;
    if (Math.abs(m[i] - expected) > 1e-6) return false;
  }
  return true;
}

function getMatrixRelativeToAncestor(node, ancestorNode) {
  const chain = [];
  let cursor = node;
  let foundAncestor = false;
  while (cursor) {
    if (cursor === ancestorNode) {
      foundAncestor = true;
      break;
    }
    chain.push(cursor);
    const parentNode = cursor.listParents().find((p) => p.propertyType === 'Node');
    cursor = parentNode ?? null;
  }
  const getWorldMat = (target) => {
    const c = [];
    let cur = target;
    while (cur) {
      c.push(cur);
      const p = cur.listParents().find((x) => x.propertyType === 'Node');
      cur = p ?? null;
    }
    let m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    for (let i = c.length - 1; i >= 0; i--) m = mulMat4(m, c[i].getMatrix());
    return m;
  };
  let mat = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  for (let i = chain.length - 1; i >= 0; i--) {
    mat = mulMat4(mat, chain[i].getMatrix());
  }
  if (foundAncestor || !ancestorNode) return mat;
  // Cross-group move (e.g. Japan_Foliage -> Japan_Static): compute inv(world(target)) * world(node)
  const targetWorld = getWorldMat(ancestorNode);
  if (isIdentityMat4(targetWorld)) return mat;
  const inv = invertMat4(targetWorld);
  return inv ? mulMat4(inv, mat) : mat;
}

function invertMat4(m) {
  const out = new Array(16);
  const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3];
  const a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7];
  const a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11];
  const a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];
  const b00 = a00 * a11 - a01 * a10;
  const b01 = a00 * a12 - a02 * a10;
  const b02 = a00 * a13 - a03 * a10;
  const b03 = a01 * a12 - a02 * a11;
  const b04 = a01 * a13 - a03 * a11;
  const b05 = a02 * a13 - a03 * a12;
  const b06 = a20 * a31 - a21 * a30;
  const b07 = a20 * a32 - a22 * a30;
  const b08 = a20 * a33 - a23 * a30;
  const b09 = a21 * a32 - a22 * a31;
  const b10 = a21 * a33 - a23 * a31;
  const b11 = a22 * a33 - a23 * a32;
  const det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
  if (!det || Math.abs(det) < 1e-12) return null;
  const invDet = 1.0 / det;
  out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * invDet;
  out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * invDet;
  out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * invDet;
  out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * invDet;
  out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * invDet;
  out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * invDet;
  out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * invDet;
  out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * invDet;
  out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * invDet;
  out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * invDet;
  out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * invDet;
  out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * invDet;
  out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * invDet;
  out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * invDet;
  out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * invDet;
  out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * invDet;
  return out;
}

// ---------------------------------------------------------------------------
// Pivot Preservation & UV0 Pruning
// ---------------------------------------------------------------------------

function preserveProtectedPivots(doc, protectedNames) {
  let wrappedCount = 0;
  const nodes = [...doc.getRoot().listNodes()];
  for (const node of nodes) {
    const name = node.getName();
    if (!name || name.endsWith('_Mesh') || name.startsWith('Mesh_')) continue;
    if (!isPivotProtectedName(name, protectedNames)) continue;
    const mesh = node.getMesh();
    if (!mesh) continue;
    if (node.getSkin() || node.getExtension('EXT_mesh_gpu_instancing')) continue;

    const childName = name.startsWith('Prop_') ? `${name}_Mesh` : `Mesh_${name}`;
    const child = doc.createNode(childName).setMesh(mesh);
    node.setMesh(null);
    node.addChild(child);
    wrappedCount++;
  }
  return wrappedCount;
}

function pruneUnusedTexcoord0(doc) {
  const protectedPrims = new Set();
  const colliderPrims = new Set();
  traverseScene(doc, (node, ancestors) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const name = node.getName() || '';
    const isCol =
      name === 'Col_Japan_Floors' ||
      name === 'Col_Japan_Blockers' ||
      ancestors.includes('Col_Japan_Floors') ||
      ancestors.includes('Col_Japan_Blockers') ||
      name.startsWith('Col_');
    for (const prim of mesh.listPrimitives()) {
      if (isCol) colliderPrims.add(prim);
      const mat = prim.getMaterial();
      if (isUv0ProtectedPath(name, ancestors, mat)) {
        protectedPrims.add(prim);
      }
    }
  });

  let prunedCount = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    const meshName = mesh.getName() || '';
    const meshProtected = /Japan_Koi_Pond_Water|Japan_Onsen_Water|Japan_Foliage/i.test(meshName);
    for (const prim of mesh.listPrimitives()) {
      const mat = prim.getMaterial();
      const matName = mat?.getName() || '';
      const uv0 = prim.getAttribute('TEXCOORD_0');
      if (uv0 && !meshProtected && !protectedPrims.has(prim)) {
        const hasTextures = mat ? listTextureInfoByMaterial(mat).length > 0 : false;
        if (!hasTextures) {
          prim.setAttribute('TEXCOORD_0', null);
          if (uv0.listParents().length === 0) uv0.dispose();
          prunedCount++;
        }
      }
      // Colliders, emissives, and metallic Mat_JP_Gold_Brass never bind lightMap in japanWorld.ts;
      // stripping unused TEXCOORD_1 before weld/simplify saves buffer bytes and unifies brass semantics.
      const uv1 = prim.getAttribute('TEXCOORD_1');
      if (
        uv1 &&
        (colliderPrims.has(prim) ||
          (mat &&
            (isEmissiveMaterial(mat) ||
              (mat.getMetallicFactor() >= 0.5 && !STATIC_BAKED_UV2_MATERIALS.has(matName)) ||
              /gold|brass|collider/i.test(matName))))
      ) {
        prim.setAttribute('TEXCOORD_1', null);
        if (uv1.listParents().length === 0) uv1.dispose();
        prunedCount++;
      }
    }
  }
  return prunedCount;
}

// ---------------------------------------------------------------------------
// Material Extension Stripping & 16-bit COLOR_0 Material Consolidation
// ---------------------------------------------------------------------------

function stripForbiddenMaterialExtensions(doc) {
  let stripped = 0;
  for (const mat of doc.getRoot().listMaterials()) {
    for (const extName of STRIPPABLE_MATERIAL_EXTENSIONS) {
      if (mat.getExtension(extName)) {
        mat.setExtension(extName, null);
        stripped++;
      }
    }
  }

  const activeExtNames = new Set();
  for (const mat of doc.getRoot().listMaterials()) {
    for (const ext of mat.listExtensions()) {
      activeExtNames.add(ext.extensionName);
    }
  }
  for (const ext of doc.getRoot().listExtensionsUsed()) {
    const extName = ext.extensionName ?? ext.getName?.() ?? '';
    if (STRIPPABLE_MATERIAL_EXTENSIONS.includes(extName) && !activeExtNames.has(extName)) {
      ext.dispose();
    }
  }
  return stripped;
}

function replaceMaterialReferences(doc, replaceMap) {
  if (replaceMap.size === 0) return;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const mat = prim.getMaterial();
      if (mat && replaceMap.has(mat)) {
        prim.setMaterial(replaceMap.get(mat));
      }
    }
  }
  for (const oldMat of replaceMap.keys()) {
    if (oldMat.listParents().every((p) => p.propertyType === 'Root')) {
      oldMat.dispose();
    }
  }
}

function unifyColliderMaterials(doc) {
  const colliderPrims = [];
  const nonColliderMats = new Set();

  traverseScene(doc, (node, ancestors) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const name = node.getName() || '';
    const isCol =
      name === 'Col_Japan_Floors' ||
      name === 'Col_Japan_Blockers' ||
      ancestors.includes('Col_Japan_Floors') ||
      ancestors.includes('Col_Japan_Blockers');
    for (const prim of mesh.listPrimitives()) {
      if (isCol) colliderPrims.push(prim);
      else if (prim.getMaterial()) nonColliderMats.add(prim.getMaterial());
    }
  });

  if (colliderPrims.length === 0) return 0;

  let canonicalColMat = doc
    .getRoot()
    .listMaterials()
    .find((m) => /^Mat_JP_Collider$/i.test(m.getName() || '') && !nonColliderMats.has(m));

  if (!canonicalColMat) {
    canonicalColMat = doc
      .createMaterial('Mat_JP_Collider')
      .setBaseColorFactor([0.22, 0.72, 0.44, 1.0])
      .setMetallicFactor(0.0)
      .setRoughnessFactor(1.0);
  }

  let replaced = 0;
  const oldColMats = new Set();
  for (const prim of colliderPrims) {
    const cur = prim.getMaterial();
    if (cur !== canonicalColMat) {
      if (cur && !nonColliderMats.has(cur)) oldColMats.add(cur);
      prim.setMaterial(canonicalColMat);
      replaced++;
    }
    if (prim.getAttribute('COLOR_0')) prim.setAttribute('COLOR_0', null);
    if (prim.getAttribute('TEXCOORD_0')) prim.setAttribute('TEXCOORD_0', null);
  }
  for (const oldMat of oldColMats) {
    if (oldMat.listParents().every((p) => p.propertyType === 'Root')) {
      oldMat.dispose();
    }
  }
  return replaced;
}

function getMaterialTextureSignature(mat, texIdx) {
  const slots = [
    ['bc', mat.getBaseColorTextureInfo(), mat.getBaseColorTexture()],
    ['mr', mat.getMetallicRoughnessTextureInfo(), mat.getMetallicRoughnessTexture()],
    ['nm', mat.getNormalTextureInfo(), mat.getNormalTexture()],
    ['oc', mat.getOcclusionTextureInfo(), mat.getOcclusionTexture()],
    ['em', mat.getEmissiveTextureInfo(), mat.getEmissiveTexture()],
  ];

  const parts = [];
  for (const [label, info, tex] of slots) {
    if (!tex) {
      parts.push(`${label}:-`);
      continue;
    }
    const id = texIdx.get(tex) ?? -1;
    const tc = info ? info.getTexCoord() : 0;
    const xform = info?.getExtension('KHR_texture_transform');
    const xStr = xform
      ? `@${xform.getOffset().map((v) => v.toFixed(4)).join(',')}/${xform.getScale().map((v) => v.toFixed(4)).join(',')}/${xform.getRotation().toFixed(4)}`
      : '';
    parts.push(`${label}:${id}:${tc}${xStr}`);
  }
  return parts.join('|');
}

function isProtectedMaterialForConsolidation(mat) {
  if (!mat) return true;
  if (isDetailAtlasMaterial(mat) || isSeamlessPbrMaterial(mat) || isFoliageProtectedMaterial(mat)) return true;
  const name = mat.getName() || '';
  if (/glass|water|emissive|crane|collider|mirror_reflective/i.test(name)) {
    return true;
  }
  if (mat.getAlphaMode() !== 'OPAQUE') return true;
  if (mat.getBaseColorTexture()) return true;
  if (mat.getEmissiveTexture()) return true;
  const em = mat.getEmissiveFactor();
  if (em[0] > 1e-4 || em[1] > 1e-4 || em[2] > 1e-4) return true;
  return false;
}

function isEmissiveMaterial(mat) {
  if (!mat) return false;
  const name = mat.getName() || '';
  if (/emissive/i.test(name) || mat.getEmissiveTexture()) return true;
  const em = mat.getEmissiveFactor();
  return Boolean(em && (em[0] > 1e-4 || em[1] > 1e-4 || em[2] > 1e-4));
}

const STANDARD_GLTF_VERTEX_ATTRS = new Set([
  'POSITION',
  'NORMAL',
  'TANGENT',
  'TEXCOORD_0',
  'TEXCOORD_1',
  'COLOR_0',
  'JOINTS_0',
  'WEIGHTS_0',
]);

function stripUnusedTangentAndEmissiveAttributes(doc) {
  let stripped = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const mat = prim.getMaterial();
      for (const sem of prim.listSemantics()) {
        if (STANDARD_GLTF_VERTEX_ATTRS.has(sem)) continue;
        const customAttr = prim.getAttribute(sem);
        prim.setAttribute(sem, null);
        if (customAttr && customAttr.listParents().length === 0) customAttr.dispose();
        stripped++;
      }
      const tangent = prim.getAttribute('TANGENT');
      if (tangent && (!mat || !mat.getNormalTexture())) {
        prim.setAttribute('TANGENT', null);
        if (tangent.listParents().length === 0) tangent.dispose();
        stripped++;
      }
      if (mat && isEmissiveMaterial(mat)) {
        const uv2 = prim.getAttribute('TEXCOORD_1');
        if (uv2) {
          prim.setAttribute('TEXCOORD_1', null);
          if (uv2.listParents().length === 0) uv2.dispose();
          stripped++;
        }
      }
    }
  }
  return stripped;
}

function normalizeFallbackAndAliasMaterials(doc) {
  const root = doc.getRoot();
  const texIdx = new Map();
  root.listTextures().forEach((t, i) => texIdx.set(t, i));

  const canonicalByName = new Map();
  for (const mat of root.listMaterials()) {
    const name = mat.getName() || '';
    if (name && !/\.\d{3}$/.test(name) && !canonicalByName.has(name)) {
      canonicalByName.set(name, mat);
    }
  }

  const replaceMap = new Map();
  for (const mat of root.listMaterials()) {
    const name = mat.getName() || '';
    const m = name.match(/^(Mat_JP_[A-Za-z0-9_]+)\.\d{3}$/);
    if (!m) continue;
    const baseMat = canonicalByName.get(m[1]);
    if (!baseMat || baseMat === mat) continue;
    if (
      getMaterialTextureSignature(mat, texIdx) === getMaterialTextureSignature(baseMat, texIdx) &&
      mat.getAlphaMode() === baseMat.getAlphaMode() &&
      (mat.getMetallicFactor() >= 0.5) === (baseMat.getMetallicFactor() >= 0.5) &&
      isEmissiveMaterial(mat) === isEmissiveMaterial(baseMat)
    ) {
      replaceMap.set(mat, baseMat);
    }
  }
  replaceMaterialReferences(doc, replaceMap);

  // Deduplicate identical emissive materials (e.g. duplicate Detail emissives) so
  // Emissive_Japan_Merged stays <= 2 primitives (+0 extra draw calls / shader programs).
  const emissiveBuckets = [];
  const emReplaceMap = new Map();
  for (const mat of root.listMaterials()) {
    if (!isEmissiveMaterial(mat)) continue;
    const texSig = getMaterialTextureSignature(mat, texIdx);
    const em = mat.getEmissiveFactor();
    const bc = mat.getBaseColorFactor();
    const alphaMode = mat.getAlphaMode();
    const ds = mat.getDoubleSided();
    const match = emissiveBuckets.find(
      (b) =>
        b.texSig === texSig &&
        b.alphaMode === alphaMode &&
        b.ds === ds &&
        Math.abs(b.em[0] - em[0]) <= 0.02 &&
        Math.abs(b.em[1] - em[1]) <= 0.02 &&
        Math.abs(b.em[2] - em[2]) <= 0.02 &&
        Math.abs(b.bc[0] - bc[0]) <= 0.02 &&
        Math.abs(b.bc[1] - bc[1]) <= 0.02 &&
        Math.abs(b.bc[2] - bc[2]) <= 0.02,
    );
    if (match) {
      emReplaceMap.set(mat, match.mat);
    } else {
      emissiveBuckets.push({ mat, texSig, em, bc, alphaMode, ds });
    }
  }
  replaceMaterialReferences(doc, emReplaceMap);
  return replaceMap.size + emReplaceMap.size;
}

function isUniformWhiteColor0(acc, minThreshold = 0.99) {
  if (!acc) return true;
  const elemSize = acc.getElementSize();
  const count = acc.getCount();
  const tmp = new Array(elemSize).fill(1);
  for (let i = 0; i < count; i++) {
    acc.getElement(i, tmp);
    for (let c = 0; c < Math.min(3, elemSize); c++) {
      if (tmp[c] < minThreshold) return false;
    }
  }
  return true;
}

function stripRedundantWhiteColor0(doc, { detailAtlasOnly = false } = {}) {
  let stripped = 0;

  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const mat = prim.getMaterial();
      const colorAcc = prim.getAttribute('COLOR_0');
      if (!mat || !colorAcc) continue;

      // Unconditionally strip COLOR_0 from ALL seamless PBR materials, Detail/Art Atlases,
      // and Mat_JP_Gold_Brass / Glass so ALL opaque textured materials share 1 compiled WebGL2 program!
      if (isColor0ForbiddenMaterial(mat)) {
        prim.setAttribute('COLOR_0', null);
        if (colorAcc.listParents().length === 0) colorAcc.dispose();
        stripped++;
        continue;
      }
      if (detailAtlasOnly) continue;

      const matName = mat.getName() || '';
      const isSpecial =
        (mat.getAlphaMode() !== 'OPAQUE' && !isFoliageProtectedMaterial(mat)) ||
        /glass|water|emissive|collider/i.test(matName) ||
        mat.getEmissiveFactor().some((v) => v > 1e-4);
      if (isSpecial && isUniformWhiteColor0(colorAcc, 0.99)) {
        prim.setAttribute('COLOR_0', null);
        if (colorAcc.listParents().length === 0) colorAcc.dispose();
        stripped++;
      }
    }
  }
  return stripped;
}

function normalizeOpaquePbrDoubleSided(doc) {
  let updated = 0;
  for (const mat of doc.getRoot().listMaterials()) {
    if (isProtectedMaterialForConsolidation(mat) && !isSeamlessPbrMaterial(mat)) continue;
    if (mat.getDoubleSided()) {
      mat.setDoubleSided(false);
      updated++;
    }
  }
  return updated;
}

function applyMaterialColorToPrimitive(doc, prim, rgb) {
  const pos = prim.getAttribute('POSITION');
  if (!pos) return;
  const vertCount = pos.getCount();
  const existing = prim.getAttribute('COLOR_0');

  if (existing) {
    const compCount = existing.getElementSize();
    const sharedOutside =
      existing.listParents().filter((p) => p.propertyType === 'Primitive').length > 1;
    const outArr = new Float32Array(vertCount * 3);
    const tmp = new Array(compCount).fill(1);
    for (let i = 0; i < vertCount; i++) {
      existing.getElement(i, tmp);
      outArr[i * 3] = Math.min(1, Math.max(0, tmp[0] * rgb[0]));
      outArr[i * 3 + 1] = Math.min(1, Math.max(0, tmp[1] * rgb[1]));
      outArr[i * 3 + 2] = Math.min(1, Math.max(0, tmp[2] * rgb[2]));
    }
    if (sharedOutside || existing.getType() !== 'VEC3') {
      const nextAcc = doc
        .createAccessor()
        .setType('VEC3')
        .setArray(outArr)
        .setBuffer(existing.getBuffer() ?? doc.getRoot().listBuffers()[0] ?? doc.createBuffer());
      prim.setAttribute('COLOR_0', nextAcc);
    } else {
      existing.setArray(outArr).setNormalized(false);
    }
    return;
  }

  const arr = new Float32Array(vertCount * 3);
  for (let i = 0; i < vertCount; i++) {
    arr[i * 3] = rgb[0];
    arr[i * 3 + 1] = rgb[1];
    arr[i * 3 + 2] = rgb[2];
  }
  const buffer = pos.getBuffer() ?? doc.getRoot().listBuffers()[0] ?? doc.createBuffer();
  const acc = doc.createAccessor().setType('VEC3').setArray(arr).setBuffer(buffer);
  prim.setAttribute('COLOR_0', acc);
}

function dedupNearIdenticalMaterials(doc) {
  const texIdx = new Map();
  doc.getRoot().listTextures().forEach((t, i) => texIdx.set(t, i));

  const buckets = [];
  const replaceMap = new Map();

  for (const mat of doc.getRoot().listMaterials()) {
    if (isProtectedMaterialForConsolidation(mat)) continue;
    const item = {
      mat,
      texSig: getMaterialTextureSignature(mat, texIdx),
      ds: mat.getDoubleSided(),
      bc: mat.getBaseColorFactor(),
      m: mat.getMetallicFactor(),
      r: mat.getRoughnessFactor(),
    };
    const matched = buckets.find(
      (rep) =>
        rep.texSig === item.texSig &&
        rep.ds === item.ds &&
        Math.abs(rep.m - item.m) <= 0.025 &&
        Math.abs(rep.r - item.r) <= 0.03 &&
        Math.abs(rep.bc[0] - item.bc[0]) <= 0.018 &&
        Math.abs(rep.bc[1] - item.bc[1]) <= 0.018 &&
        Math.abs(rep.bc[2] - item.bc[2]) <= 0.018 &&
        Math.abs(rep.bc[3] - item.bc[3]) <= 0.018,
    );
    if (matched) replaceMap.set(mat, matched.mat);
    else buckets.push(item);
  }

  replaceMaterialReferences(doc, replaceMap);
  return replaceMap.size;
}

const PBR_BAND_SPECS = {
  matte: { name: 'Mat_JP_Stone_Matte', targetR: 0.80, targetM: 0.0 },
  semi: { name: 'Mat_JP_Lacquer_Semi', targetR: 0.46, maxM: 0.06 },
  metal: { name: 'Mat_JP_Gold_Brass', targetR: 0.32, targetM: 0.82 },
};

function classifyPbrBand(item) {
  if (item.m >= 0.5) return 'metal';
  // Consolidate all remaining non-metal untextured accent materials (Vending enamel, Koi,
  // red cloth bib/cord, shimenawa rope, lotus) into ONE vertex-colored Mat_JP_Lacquer_Semi
  // so total GLB material count stays cleanly <= 20 alongside the 8 seamless PBR materials!
  return 'semi';
}

function consolidatePbrMaterialsWithVertexColor(doc, isDryTest = false) {
  const matPrims = new Map();
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const mat = prim.getMaterial();
      if (!mat) continue;
      if (!matPrims.has(mat)) matPrims.set(mat, []);
      matPrims.get(mat).push(prim);
    }
  }

  const texIdx = new Map();
  doc.getRoot().listTextures().forEach((t, i) => texIdx.set(t, i));

  const bandGroups = new Map();
  for (const mat of doc.getRoot().listMaterials()) {
    if (isProtectedMaterialForConsolidation(mat)) continue;
    const prims = matPrims.get(mat);
    if (!prims || prims.length === 0) continue;
    const item = {
      mat,
      prims,
      tris: prims.reduce((s, p) => s + getPrimitiveTriangleCount(p), 0),
      texSig: getMaterialTextureSignature(mat, texIdx),
      ds: mat.getDoubleSided(),
      bc: mat.getBaseColorFactor(),
      m: mat.getMetallicFactor(),
      r: mat.getRoughnessFactor(),
    };
    const band = classifyPbrBand(item);
    const key = `${band}|${item.texSig}|${item.ds ? 1 : 0}`;
    if (!bandGroups.has(key)) bandGroups.set(key, { band, items: [] });
    bandGroups.get(key).items.push(item);
  }

  let consolidated = 0;
  for (const { band, items } of bandGroups.values()) {
    const spec = PBR_BAND_SPECS[band];
    const preferred =
      items.find((it) => it.mat.getName() === spec.name) ?? items[0];
    const canonical = preferred.mat;

    if (band === 'metal') {
      // Mat_JP_Gold_Brass must NEVER receive COLOR_0 or have its golden baseColorFactor wiped to white!
      canonical.setDoubleSided(false);
      if (!isDryTest) canonical.setName(spec.name);
      for (const item of items) {
        for (const prim of item.prims) {
          const colAcc = prim.getAttribute('COLOR_0');
          if (colAcc) {
            prim.setAttribute('COLOR_0', null);
            if (colAcc.listParents().length === 0) colAcc.dispose();
          }
          if (item.mat !== canonical) prim.setMaterial(canonical);
        }
        if (item.mat !== canonical) {
          if (item.mat.listParents().every((p) => p.propertyType === 'Root')) {
            item.mat.dispose();
          }
          consolidated++;
        }
      }
      continue;
    }

    const forceSingleFallbackToSemi =
      items.length === 1 &&
      !isDryTest &&
      (FALLBACK_VERTEX_COLOR_MAT_RE.test(canonical.getName() || '') ||
        /bamboo|sakura|maple|pine|cream|plaster|foliage|vending_body|tatami|cloth_red|lotus|koi_body/i.test(
          canonical.getName() || '',
        ));

    if (items.length >= 2 || forceSingleFallbackToSemi) {
      const totalWeight = Math.max(1, items.reduce((s, g) => s + Math.max(1, g.tris), 0));
      const weightedM = items.reduce((s, g) => s + g.m * Math.max(1, g.tris), 0) / totalWeight;
      const weightedR = items.reduce((s, g) => s + g.r * Math.max(1, g.tris), 0) / totalWeight;
      const clampedM =
        band === 'matte'
          ? 0.0
          : Math.min(spec.maxM, weightedM < 0.02 ? 0.0 : weightedM);
      const clampedR =
        band === 'matte'
          ? Math.min(0.86, Math.max(0.76, weightedR))
          : Math.min(0.52, Math.max(0.42, weightedR));

      canonical
        .setBaseColorFactor([1, 1, 1, 1])
        .setMetallicFactor(clampedM)
        .setRoughnessFactor(clampedR)
        .setDoubleSided(false);

      // Avoid 'bamboo'/'sakura'/'maple'/'pine'/'foliage' in consolidated static material names
      // so japanWorld.ts classifyFoliageBucket never misclassifies static architecture.
      if (!isDryTest) canonical.setName(spec.name);

      for (const item of items) {
        for (const prim of item.prims) {
          applyMaterialColorToPrimitive(doc, prim, item.bc);
          if (item.mat !== canonical) prim.setMaterial(canonical);
        }
        if (item.mat !== canonical) {
          if (item.mat.listParents().every((p) => p.propertyType === 'Root')) {
            item.mat.dispose();
          }
          consolidated++;
        }
      }
    } else if (!isDryTest && /bamboo|sakura|maple|pine|foliage/i.test(canonical.getName() || '')) {
      canonical.setName(spec.name);
    }
  }

  // Ensure every primitive sharing a consolidated vertex-colored material carries COLOR_0,
  // while NEVER adding COLOR_0 to textured PBR/atlas/metal materials.
  const colorEnabledMats = new Set();
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const m = prim.getMaterial();
      if (m && !isColor0ForbiddenMaterial(m) && prim.getAttribute('COLOR_0')) colorEnabledMats.add(m);
    }
  }
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const m = prim.getMaterial();
      if (m && !isColor0ForbiddenMaterial(m) && colorEnabledMats.has(m) && !prim.getAttribute('COLOR_0')) {
        applyMaterialColorToPrimitive(doc, prim, [1, 1, 1]);
      }
    }
  }
  return consolidated;
}

function enforceMaterialCountBudget(doc, maxMaterials = 20) {
  let dropped = 0;
  const root = doc.getRoot();
  if (root.listMaterials().length <= maxMaterials) return 0;

  // 1. Japan_Koi_Pond_Water & Japan_Onsen_Water are immediately replaced with custom
  //    ShaderMaterials in japanWorld.ts, so if over budget reuse Mat_JP_Glass_Vending.
  const glassMat =
    root.listMaterials().find((m) => (m.getName() || '') === 'Mat_JP_Glass_Vending') ??
    root.listMaterials().find((m) => (m.getName() || '') === 'Mat_JP_Lacquer_Semi');
  for (const waterRe of [/^Mat_JP_Koi_Water$/i, /^Mat_JP_Onsen_Water$/i]) {
    if (root.listMaterials().length <= maxMaterials) break;
    const wMat = root.listMaterials().find((m) => waterRe.test(m.getName() || ''));
    if (wMat && glassMat && wMat !== glassMat) {
      replaceMaterialReferences(doc, new Map([[wMat, glassMat]]));
      dropped++;
    }
  }

  if (root.listMaterials().length <= maxMaterials) return dropped;

  // 2. Col_Japan_* meshes are set visible=false at load time in japanWorld.ts; reuse
  //    untextured Mat_JP_Gold_Brass (zero textures, zero COLOR_0) so zero shader bloat occurs.
  const colMat = root.listMaterials().find((m) => /^Mat_JP_Collider$/i.test(m.getName() || ''));
  const colFallbackMat =
    root.listMaterials().find((m) => (m.getName() || '') === 'Mat_JP_Gold_Brass') ??
    glassMat;
  if (colMat && colFallbackMat && colMat !== colFallbackMat) {
    replaceMaterialReferences(doc, new Map([[colMat, colFallbackMat]]));
    dropped++;
  }

  return dropped;
}

// ---------------------------------------------------------------------------
// ZERO-UV-STRIPING Simplification (LockBorder ONLY — NEVER 'Permissive')
// ---------------------------------------------------------------------------

const CARD_3X3_PATTERN = [
  0, 1, 4, 0, 4, 3,
  1, 2, 5, 1, 5, 4,
  3, 4, 7, 3, 7, 6,
  4, 5, 8, 4, 8, 7,
];

function isExact3x3BotanicalCardGrid(prim) {
  if (prim.getMode() !== 4) return false;
  const idxAcc = prim.getIndices();
  const posAcc = prim.getAttribute('POSITION');
  if (!idxAcc || !posAcc) return false;
  const idx = idxAcc.getArray();
  const vertCount = posAcc.getCount();
  if (idx.length === 0 || idx.length % 24 !== 0 || vertCount % 9 !== 0) return false;
  const cardCount = idx.length / 24;
  if (cardCount !== vertCount / 9) return false;
  for (let c = 0; c < cardCount; c++) {
    const baseV = c * 9;
    const baseI = c * 24;
    for (let k = 0; k < 24; k++) {
      if (idx[baseI + k] !== baseV + CARD_3X3_PATTERN[k]) return false;
    }
  }
  return true;
}

function simplifyBotanicalFoliageCards(doc) {
  let cardsReduced = 0;
  let trisRemoved = 0;
  const keepLocalVerts = [0, 2, 6, 8];
  const localTris = [0, 1, 3, 0, 3, 2];

  traverseScene(doc, (node, ancestors) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const name = node.getName() || '';
    if (name !== 'Japan_Foliage' && !ancestors.includes('Japan_Foliage')) return;

    for (const prim of mesh.listPrimitives()) {
      if (!isExact3x3BotanicalCardGrid(prim)) continue;
      const posAcc = prim.getAttribute('POSITION');
      const cardCount = posAcc.getCount() / 9;
      const newVertCount = cardCount * 4;

      for (const semantic of prim.listSemantics()) {
        const attr = prim.getAttribute(semantic);
        if (!attr) continue;
        const elemSize = attr.getElementSize();
        const srcArr = attr.getArray();
        const TypedCtor = srcArr.constructor;
        const dstArr = new TypedCtor(newVertCount * elemSize);
        let dstOff = 0;
        for (let c = 0; c < cardCount; c++) {
          const baseV = c * 9;
          for (let lv = 0; lv < 4; lv++) {
            const srcOff = (baseV + keepLocalVerts[lv]) * elemSize;
            for (let k = 0; k < elemSize; k++) {
              dstArr[dstOff++] = srcArr[srcOff + k];
            }
          }
        }
        const buf = attr.getBuffer() ?? doc.getRoot().listBuffers()[0] ?? doc.createBuffer();
        prim.setAttribute(
          semantic,
          doc.createAccessor().setType(attr.getType()).setNormalized(attr.getNormalized()).setArray(dstArr).setBuffer(buf),
        );
      }

      const IdxCtor = newVertCount > 65535 ? Uint32Array : Uint16Array;
      const newIdx = new IdxCtor(cardCount * 6);
      let iOff = 0;
      for (let c = 0; c < cardCount; c++) {
        const baseV = c * 4;
        for (let k = 0; k < 6; k++) newIdx[iOff++] = baseV + localTris[k];
      }
      const oldIdx = prim.getIndices();
      const idxBuf = oldIdx.getBuffer() ?? doc.getRoot().listBuffers()[0] ?? doc.createBuffer();
      prim.setIndices(doc.createAccessor().setType('SCALAR').setArray(newIdx).setBuffer(idxBuf));

      cardsReduced += cardCount;
      trisRemoved += cardCount * 6;
    }
  });

  return { cardsReduced, trisRemoved };
}

function cloneAccessorIfShared(prim, semantic) {
  const attr = prim.getAttribute(semantic);
  if (!attr) return null;
  const primParents = attr.listParents().filter((p) => p.propertyType === 'Primitive');
  if (primParents.length > 1) {
    const cloned = attr.clone();
    prim.setAttribute(semantic, cloned);
    return cloned;
  }
  return attr;
}

function unifyOrganicSubcomponentsForLockBorder(prim, tier, isMobile) {
  if (prim.getMode() !== 4) return 0;
  const idxAcc = prim.getIndices();
  const posAcc = prim.getAttribute('POSITION');
  if (!idxAcc || !posAcc) return 0;
  const mat = prim.getMaterial();
  const matName = mat?.getName() || '';
  const isSeamless = SEAMLESS_PBR_MATERIAL_NAMES.has(matName);
  const isUntextured =
    mat && !mat.getBaseColorTexture() && !mat.getEmissiveTexture() && !mat.getNormalTexture();
  if (!isSeamless && !isUntextured) return 0;

  const idx = idxAcc.getArray();
  const pos = posAcc.getArray();
  const tris = Math.floor(idx.length / 3);
  if (tris < 6) return 0;

  const posToTri = new Map();
  const parent = Int32Array.from({ length: tris }, (_, i) => i);
  const find = (x) => {
    let cur = x;
    while (parent[cur] !== cur) {
      parent[cur] = parent[parent[cur]];
      cur = parent[cur];
    }
    return cur;
  };
  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[ra] = rb;
  };
  for (let t = 0; t < tris; t++) {
    for (let k = 0; k < 3; k++) {
      const v = idx[t * 3 + k];
      const key = `${Math.round(pos[v * 3] * 1e4)},${Math.round(pos[v * 3 + 1] * 1e4)},${Math.round(pos[v * 3 + 2] * 1e4)}`;
      const prev = posToTri.get(key);
      if (prev !== undefined) union(t, prev);
      else posToTri.set(key, t);
    }
  }
  const comps = new Map();
  for (let t = 0; t < tris; t++) {
    const r = find(t);
    if (!comps.has(r)) comps.set(r, []);
    comps.get(r).push(t);
  }

  let uv0Acc = prim.getAttribute('TEXCOORD_0');
  let uv1Acc = prim.getAttribute('TEXCOORD_1');
  const uv0 = uv0Acc ? new Float32Array(uv0Acc.getArray()) : null;
  const uv1 = uv1Acc ? new Float32Array(uv1Acc.getArray()) : null;
  let unified = 0;

  const max3DExtent = isMobile
    ? tier === 'boulder' || tier === 'trunk'
      ? 6.2
      : tier === 'sculpt_curved'
        ? 2.1
        : 1.55
    : tier === 'boulder' || tier === 'trunk'
      ? 4.8
      : 0.85;
  const maxCrossSection = isMobile
    ? tier === 'boulder'
      ? 2.8
      : tier === 'trunk'
        ? 1.8
        : 1.75
    : tier === 'boulder'
      ? 2.3
      : tier === 'trunk'
        ? 1.3
        : 0.82;

  for (const triList of comps.values()) {
    if (triList.length < 6) continue;
    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;
    for (const t of triList) {
      for (let k = 0; k < 3; k++) {
        const v = idx[t * 3 + k];
        const x = pos[v * 3];
        const y = pos[v * 3 + 1];
        const z = pos[v * 3 + 2];
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
    const dims = [maxX - minX, maxY - minY, maxZ - minZ].sort((a, b) => a - b);
    const maxDim = dims[2];
    const midDim = dims[1];
    if (maxDim > max3DExtent || midDim > maxCrossSection) continue;

    let bestTri = triList[0];
    let bestScore = -Infinity;
    let uvScaleSum = 0;
    let uvScaleCount = 0;
    for (const t of triList) {
      const v0 = idx[t * 3];
      const v1 = idx[t * 3 + 1];
      const v2 = idx[t * 3 + 2];
      const ax = pos[v1 * 3] - pos[v0 * 3];
      const ay = pos[v1 * 3 + 1] - pos[v0 * 3 + 1];
      const az = pos[v1 * 3 + 2] - pos[v0 * 3 + 2];
      const bx = pos[v2 * 3] - pos[v0 * 3];
      const by = pos[v2 * 3 + 1] - pos[v0 * 3 + 1];
      const bz = pos[v2 * 3 + 2] - pos[v0 * 3 + 2];
      const nx = ay * bz - az * by;
      const ny = az * bx - ax * bz;
      const nz = ax * by - ay * bx;
      const area2 = Math.hypot(nx, ny, nz);
      if (area2 < 1e-9) continue;
      const upBias = 1.0 + 0.65 * Math.max(0, ny / area2);
      if (area2 * upBias > bestScore) {
        bestScore = area2 * upBias;
        bestTri = t;
      }
      if (uv0) {
        const e3d = Math.hypot(ax, ay, az);
        const eUv = Math.hypot(uv0[v1 * 2] - uv0[v0 * 2], uv0[v1 * 2 + 1] - uv0[v0 * 2 + 1]);
        if (e3d > 1e-4 && eUv > 1e-5 && eUv < 5.0) {
          uvScaleSum += eUv / e3d;
          uvScaleCount++;
        }
      }
    }

    if (uv1 && (maxDim <= (isMobile ? 2.1 : 1.05) || tier === 'trunk' || tier === 'boulder')) {
      const b0 = idx[bestTri * 3];
      const b1 = idx[bestTri * 3 + 1];
      const b2 = idx[bestTri * 3 + 2];
      const repU1 = (uv1[b0 * 2] + uv1[b1 * 2] + uv1[b2 * 2]) / 3;
      const repV1 = (uv1[b0 * 2 + 1] + uv1[b1 * 2 + 1] + uv1[b2 * 2 + 1]) / 3;
      if (repU1 >= 0 && repU1 <= 1 && repV1 >= 0 && repV1 <= 1) {
        for (const t of triList) {
          for (let k = 0; k < 3; k++) {
            const v = idx[t * 3 + k];
            uv1[v * 2] = repU1;
            uv1[v * 2 + 1] = repV1;
          }
        }
      }
    }

    if (uv0 && isSeamless) {
      const cx = 0.5 * (minX + maxX);
      const cy = 0.5 * (minY + maxY);
      const cz = 0.5 * (minZ + maxZ);
      const rawScale = uvScaleCount > 0 ? uvScaleSum / uvScaleCount : 0.85;
      const uvScale = Math.max(0.35, Math.min(1.6, rawScale));
      for (const t of triList) {
        for (let k = 0; k < 3; k++) {
          const v = idx[t * 3 + k];
          const rx = pos[v * 3] - cx;
          const ry = pos[v * 3 + 1] - cy;
          const rz = pos[v * 3 + 2] - cz;
          uv0[v * 2] = Math.min(4.8, Math.max(-4.8, 0.5 + (rx * 0.78 + rz * 0.62) * uvScale));
          uv0[v * 2 + 1] = Math.min(
            4.8,
            Math.max(-4.8, 0.5 + (ry * 0.82 + (rz * 0.55 - rx * 0.44) * 0.35) * uvScale),
          );
        }
      }
    }
    unified++;
  }

  if (unified > 0) {
    if (uv0Acc && uv0) {
      uv0Acc = cloneAccessorIfShared(prim, 'TEXCOORD_0');
      uv0Acc.setArray(uv0);
    }
    if (uv1Acc && uv1) {
      uv1Acc = cloneAccessorIfShared(prim, 'TEXCOORD_1');
      uv1Acc.setArray(uv1);
    }
  }
  return unified;
}

function simplifyPrimitiveLockBorderOnly(
  doc,
  prim,
  ratio,
  error,
  { worldMatrix = null, stripBuriedCaps = false, normalCosMin = 0.0 } = {},
) {
  if (prim.getMode() !== 4) return false;
  const posAcc = prim.getAttribute('POSITION');
  const idxAcc = prim.getIndices();
  if (!posAcc || !idxAcc) return false;

  const srcIdxArr = idxAcc.getArray();
  const srcPosArr = posAcc.getArray();
  const normAcc = prim.getAttribute('NORMAL');
  const normArr = normAcc?.getArray() ?? null;
  const uv0Arr = prim.getAttribute('TEXCOORD_0')?.getArray() ?? null;
  const uv1Arr = prim.getAttribute('TEXCOORD_1')?.getArray() ?? null;
  const colAcc = prim.getAttribute('COLOR_0');
  const colArr = colAcc?.getArray() ?? null;
  const colSize = colAcc?.getElementSize() ?? 0;

  // Same-island smooth normal pre-weld: welds flat-shaded facet splits ONLY where POSITION,
  // TEXCOORD_0, TEXCOORD_1, and COLOR_0 match within the exact same UV0/UV2 island and normals
  // are not back-to-back thin plates (dot >= normalCosMin).
  const srcVertCount = posAcc.getCount();
  const buckets = new Map();
  const preRemap = new Int32Array(srcVertCount);
  const repOldVerts = [];
  const accumNorms = normArr ? [] : null;

  for (let v = 0; v < srcVertCount; v++) {
    let key = `${Math.round(srcPosArr[v * 3] * 1e4)},${Math.round(srcPosArr[v * 3 + 1] * 1e4)},${Math.round(srcPosArr[v * 3 + 2] * 1e4)}`;
    if (uv0Arr) {
      key += `|${Math.round(uv0Arr[v * 2] * 2048)},${Math.round(uv0Arr[v * 2 + 1] * 2048)}`;
    }
    if (uv1Arr) {
      key += `|${Math.round(uv1Arr[v * 2] * 1024)},${Math.round(uv1Arr[v * 2 + 1] * 1024)}`;
    }
    if (colArr && colSize >= 3) {
      key += `|${Math.round(colArr[v * colSize] * 128)},${Math.round(colArr[v * colSize + 1] * 128)},${Math.round(colArr[v * colSize + 2] * 128)}`;
    }

    let list = buckets.get(key);
    let matched = -1;
    if (list && normArr) {
      const nx = normArr[v * 3];
      const ny = normArr[v * 3 + 1];
      const nz = normArr[v * 3 + 2];
      for (const candId of list) {
        const rv = repOldVerts[candId];
        const dot = nx * normArr[rv * 3] + ny * normArr[rv * 3 + 1] + nz * normArr[rv * 3 + 2];
        if (dot >= normalCosMin) {
          matched = candId;
          break;
        }
      }
    } else if (list) {
      matched = list[0];
    } else {
      list = [];
      buckets.set(key, list);
    }

    if (matched >= 0) {
      preRemap[v] = matched;
      if (accumNorms) {
        accumNorms[matched * 3] += normArr[v * 3];
        accumNorms[matched * 3 + 1] += normArr[v * 3 + 1];
        accumNorms[matched * 3 + 2] += normArr[v * 3 + 2];
      }
    } else {
      const id = repOldVerts.length;
      repOldVerts.push(v);
      list.push(id);
      preRemap[v] = id;
      if (accumNorms) {
        accumNorms.push(normArr[v * 3], normArr[v * 3 + 1], normArr[v * 3 + 2]);
      }
    }
  }

  const preVertCount = repOldVerts.length;
  const pos32 = new Float32Array(preVertCount * 3);
  for (let i = 0; i < preVertCount; i++) {
    const ov = repOldVerts[i];
    pos32[i * 3] = srcPosArr[ov * 3];
    pos32[i * 3 + 1] = srcPosArr[ov * 3 + 1];
    pos32[i * 3 + 2] = srcPosArr[ov * 3 + 2];
  }
  const idx32 = new Uint32Array(srcIdxArr.length);
  for (let i = 0; i < srcIdxArr.length; i++) {
    idx32[i] = preRemap[srcIdxArr[i]];
  }

  const srcTris = Math.floor(idx32.length / 3);
  const targetIdxCount = Math.max(6, Math.floor(srcTris * ratio)) * 3;
  let simplifiedIdx32 = idx32;
  if (targetIdxCount < idx32.length) {
    // Strictly ['LockBorder'] ONLY — NEVER pass 'Permissive' to avoid UV/normal striping.
    const [candIdx32] = MeshoptSimplifier.simplify(
      idx32,
      pos32,
      3,
      targetIdxCount,
      error,
      ['LockBorder'],
    );
    if (candIdx32.length > 0 && candIdx32.length < idx32.length) {
      simplifiedIdx32 = candIdx32;
    }
  }

  // Strip 100% underground downward-facing cap triangles encased inside the solid opaque plinth.
  let dstIdx32 = simplifiedIdx32;
  if (stripBuriedCaps && worldMatrix) {
    const kept = [];
    const wm = worldMatrix;
    for (let i = 0; i + 2 < simplifiedIdx32.length; i += 3) {
      const i0 = simplifiedIdx32[i] * 3;
      const i1 = simplifiedIdx32[i + 1] * 3;
      const i2 = simplifiedIdx32[i + 2] * 3;
      const p0x = wm[0] * pos32[i0] + wm[4] * pos32[i0 + 1] + wm[8] * pos32[i0 + 2] + wm[12];
      const p0y = wm[1] * pos32[i0] + wm[5] * pos32[i0 + 1] + wm[9] * pos32[i0 + 2] + wm[13];
      const p0z = wm[2] * pos32[i0] + wm[6] * pos32[i0 + 1] + wm[10] * pos32[i0 + 2] + wm[14];
      const p1x = wm[0] * pos32[i1] + wm[4] * pos32[i1 + 1] + wm[8] * pos32[i1 + 2] + wm[12];
      const p1y = wm[1] * pos32[i1] + wm[5] * pos32[i1 + 1] + wm[9] * pos32[i1 + 2] + wm[13];
      const p1z = wm[2] * pos32[i1] + wm[6] * pos32[i1 + 1] + wm[10] * pos32[i1 + 2] + wm[14];
      const p2x = wm[0] * pos32[i2] + wm[4] * pos32[i2 + 1] + wm[8] * pos32[i2 + 2] + wm[12];
      const p2y = wm[1] * pos32[i2] + wm[5] * pos32[i2 + 1] + wm[9] * pos32[i2 + 2] + wm[13];
      const p2z = wm[2] * pos32[i2] + wm[6] * pos32[i2 + 1] + wm[10] * pos32[i2 + 2] + wm[14];

      const ux = p1x - p0x;
      const uy = p1y - p0y;
      const uz = p1z - p0z;
      const vx = p2x - p0x;
      const vy = p2y - p0y;
      const vz = p2z - p0z;
      const nx = uy * vz - uz * vy;
      const ny = uz * vx - ux * vz;
      const nz = ux * vy - uy * vx;
      const len = Math.hypot(nx, ny, nz);
      const maxY = Math.max(p0y, p1y, p2y);
      const minY = Math.min(p0y, p1y, p2y);
      const cx = (p0x + p1x + p2x) / 3;
      const cz = (p0z + p1z + p2z) / 3;
      const insidePlinth =
        Math.abs(cx) < 17.7 &&
        Math.abs(cz) < 16.7 &&
        !(Math.abs(cx) < 8.2 && Math.abs(cz) < 7.7);
      if (len > 1e-10 && ny / len < -0.94 && insidePlinth && maxY <= 0.01 && minY >= -0.9) {
        continue;
      }
      kept.push(simplifiedIdx32[i], simplifiedIdx32[i + 1], simplifiedIdx32[i + 2]);
    }
    if (kept.length >= 3 && kept.length < simplifiedIdx32.length) {
      dstIdx32 = new Uint32Array(kept);
    }
  }

  if (dstIdx32.length === 0 || (dstIdx32.length >= idx32.length && preVertCount >= srcVertCount)) {
    return false;
  }

  const preToFinal = new Int32Array(preVertCount).fill(-1);
  const finalToPre = [];
  for (let i = 0; i < dstIdx32.length; i++) {
    const pv = dstIdx32[i];
    if (preToFinal[pv] === -1) {
      preToFinal[pv] = finalToPre.length;
      finalToPre.push(pv);
    }
  }
  const uniqueVerts = finalToPre.length;
  if (uniqueVerts === 0) return false;

  for (const semantic of prim.listSemantics()) {
    const attr = prim.getAttribute(semantic);
    if (!attr) continue;
    const elemSize = attr.getElementSize();
    const srcArr = attr.getArray();
    const TypedCtor = srcArr.constructor;
    const dstArr = new TypedCtor(uniqueVerts * elemSize);
    if (semantic === 'NORMAL' && accumNorms && elemSize === 3) {
      for (let newV = 0; newV < uniqueVerts; newV++) {
        const pv = finalToPre[newV];
        const ax = accumNorms[pv * 3];
        const ay = accumNorms[pv * 3 + 1];
        const az = accumNorms[pv * 3 + 2];
        const nLen = Math.hypot(ax, ay, az) || 1;
        dstArr[newV * 3] = ax / nLen;
        dstArr[newV * 3 + 1] = ay / nLen;
        dstArr[newV * 3 + 2] = az / nLen;
      }
    } else {
      for (let newV = 0; newV < uniqueVerts; newV++) {
        const oldV = repOldVerts[finalToPre[newV]];
        const srcOff = oldV * elemSize;
        const dstOff = newV * elemSize;
        for (let k = 0; k < elemSize; k++) dstArr[dstOff + k] = srcArr[srcOff + k];
      }
    }
    const buf = attr.getBuffer() ?? doc.getRoot().listBuffers()[0] ?? doc.createBuffer();
    prim.setAttribute(
      semantic,
      doc.createAccessor().setType(attr.getType()).setNormalized(attr.getNormalized()).setArray(dstArr).setBuffer(buf),
    );
    if (attr.listParents().length === 0) attr.dispose();
  }

  const IdxCtor = uniqueVerts <= 65534 ? Uint16Array : Uint32Array;
  const finalIdx = new IdxCtor(dstIdx32.length);
  for (let i = 0; i < dstIdx32.length; i++) finalIdx[i] = preToFinal[dstIdx32[i]];
  const idxBuf = idxAcc.getBuffer() ?? doc.getRoot().listBuffers()[0] ?? doc.createBuffer();
  prim.setIndices(doc.createAccessor().setType('SCALAR').setArray(finalIdx).setBuffer(idxBuf));
  if (idxAcc.listParents().length === 0) idxAcc.dispose();
  return dstIdx32.length < idx32.length;
}

const ARCH_PROP_ANCESTOR_SET = new Set([
  'Prop_Torii_Gate',
  'Prop_Vending_Machine',
  'Prop_Jizo_Shrine',
  'Prop_Tea_Pavilion',
  'Prop_Shishi_Odoshi',
  'Prop_Inari_Shrine',
  'Prop_Ema_Board',
  'Japan_Arch_Bridge',
]);
const DESKTOP_STRICT_ARCH_PROTECTED_MESHES = new Set([
  'Japan_Estate_Plinth',
  'Japan_Inari_Terrace',
  'Vending_Machine_Sculpt',
  'Torii_Gate_Sculpt',
  'Tea_Pavilion_Sculpt',
  'Japan_Arch_Bridge',
  'Detail_13_Senbon_Torii',
  'W2_16_Cedar_Footbridges',
  'W2_17_Yatsuhashi_Pier',
  'Detail_07_Bridge_Arch_Beams',
  'Detail_07_Bridge_Kanagu',
  'Ema_Board_Sculpt',
  'Japan_Zen_Gravel_Art',
]);
const PLANAR_ARCH_PROTECTION_RE =
  /(?:roof|bridge|vending|shrine|pavilion|torii|ema|stair|plinth|gravel|karesansui|zen_bed|fence|takegaki|deck|engawa|lantern|pillar|beam|post|wall|tatami|cushion|table|tray|bowl|fox|kitsune|jizo|bib|can|bottle|plaque|chochin|crane|koi_fish|suzu|shishi_arm|water|col_|spout|onsen|enrich|fusuma|noren|scroll|tokonoma|signboard|nobori|sanctuary_art)/i;
const ORGANIC_CURVED_RE =
  /(?:boulder|rock|iwakura|pebble|stepping_stone|pond_basin|trunk|branch|bamboo|culm|sakura|maple|pine|foliage|blossom|fern|lotus|moss|terrain_hill|stone_rim)/i;
const ROCK_BOULDER_RE = /(?:boulder|rock|iwakura|pebble|stepping_stone|pond_basin)/i;
const DETAIL_ORGANIC_CURVED_RE =
  /(?:shimenawa|rope|cairn|stone|rock|pebble|boulder|mound|moss|azalea|karikomi|shrub|fern|lotus|iris|bonsai|pine|branch|plum|yukimi|lantern|giboshi|barrel|kazaridaru|tetsubin|kettle|vase|tsukubai|basin|chozubachi|chawan|bowl|bucket|oke|spout|kakehi|parasol|nodate|umbrella|cushion|zabuton|log|firewood|culm|bamboo|takegaki|onigawara|rain_chain|kusari|trough|curb|buttress|ishigaki|abutment|collar|dango|mandarin|cobble|owl|frog|bell|waterwheel|waterfall|stream|bollard|teru)/i;
const DETAIL_DELICATE_PLANAR_RE =
  /(?:shide|omikuji|leaf|leaves|momiji|plaque|ema|sign|arrow|slat|step|stair|bench|table|crate|rack|tray|sandal|geta|towel|yukata|cloth|chakin|chime|furin|whisk|chasen|ladle|hishaku|rake|kumade|tamagaki|scroll|noren|fusuma|torii)/i;

async function simplifyOrganicMeshes(doc, opts, alreadyCompressed = false) {
  const isMobile = opts.profile === 'mobile';
  let totalTris = 0;
  let eligibleTris = 0;
  const eligibleMeshes = new Map();
  const meshNames = new Map();
  const meshWorldMats = new Map();
  const protectedMeshes = new Set();

  const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0];
  if (scene) {
    const visit = (node, parentMat, ancestors) => {
      const worldMat = mulMat4(parentMat, node.getMatrix());
      const mesh = node.getMesh();
      const name = node.getName() || '';
      if (mesh) {
        if (!meshWorldMats.has(mesh)) meshWorldMats.set(mesh, worldMat);
        if (!meshNames.has(mesh)) meshNames.set(mesh, name || mesh.getName() || '');
        const prims = mesh.listPrimitives();
        const instances = getNodeInstanceCount(node);
        let meshTris = 0;
        for (const p of prims) meshTris += getPrimitiveTriangleCount(p) * instances;
        totalTris += meshTris;

        const pathTokens = [...ancestors, name];
        const inProtectedGroup = pathTokens.some(
          (t) =>
            t === 'Col_Japan_Floors' ||
            t === 'Col_Japan_Blockers' ||
            t === 'Japan_Water' ||
            t === 'Japan_Emissive' ||
            t === 'Japan_Dynamic' ||
            t === 'Japan_Cameras_POIs' ||
            DYNAMIC_PROTECTED_EXACT.has(t) ||
            isCameraOrPoiAnchorName(t) ||
            isLiveAnimatedPivotOrChildName(t) ||
            t.startsWith('Emissive_') ||
            t.startsWith('Col_') ||
            t.startsWith('Koi_Fish_') ||
            t.startsWith('Collectible_Crane_'),
        );
        const isZenGravel = name === 'Japan_Zen_Gravel_Art';
        const hasDetailAtlas =
          !(isMobile && isZenGravel) && prims.some((p) => isDetailAtlasMaterial(p.getMaterial()));
        const nonGroupLeaf = name || '';
        const isEnrichFrame = /^Enrich_.*_Frame$/i.test(nonGroupLeaf);
        const desktopProtectedArch =
          !isMobile &&
          (DESKTOP_STRICT_ARCH_PROTECTED_MESHES.has(nonGroupLeaf) ||
            isEnrichFrame ||
            pathTokens.includes('Prop_Torii_Gate') ||
            pathTokens.includes('Prop_Tea_Pavilion') ||
            pathTokens.includes('Japan_Arch_Bridge'));

        if (
          inProtectedGroup ||
          hasDetailAtlas ||
          desktopProtectedArch ||
          isTransparentGlass(name, ancestors, null) ||
          isWaterPathOrMaterial(name, ancestors, null)
        ) {
          protectedMeshes.add(mesh);
        } else if (isZenGravel && isMobile) {
          if (!eligibleMeshes.has(mesh)) {
            eligibleMeshes.set(mesh, 'zen_gravel');
            eligibleTris += meshTris;
          }
        } else {
          const inFoliageGroup = pathTokens.includes('Japan_Foliage');
          const underArchProp = ancestors.some((a) => ARCH_PROP_ANCESTOR_SET.has(a));
          const isDetailNode = pathTokens.some((t) => /^(?:Detail|W2)_\d+/i.test(t));
          const isCurvedSculptMesh =
            nonGroupLeaf === 'Onsen_Pool_Sculpt' ||
            nonGroupLeaf === 'Japan_Zen_Garden' ||
            nonGroupLeaf === 'Jizo_Shrine_Sculpt' ||
            nonGroupLeaf === 'Inari_Shrine_Sculpt' ||
            nonGroupLeaf === 'Torii_Gate_Sculpt' ||
            nonGroupLeaf === 'Tea_Pavilion_Sculpt' ||
            nonGroupLeaf === 'Shishi_Odoshi_Stand' ||
            nonGroupLeaf === 'Japan_Path_Lanterns' ||
            nonGroupLeaf === 'Japan_Arch_Bridge' ||
            nonGroupLeaf === 'Ema_Board_Sculpt' ||
            isEnrichFrame;

          if (isDetailNode && !underArchProp) {
            const isOrganicDetail = DETAIL_ORGANIC_CURVED_RE.test(nonGroupLeaf);
            const isDelicatePlanar = DETAIL_DELICATE_PLANAR_RE.test(nonGroupLeaf);
            if (isDelicatePlanar && !isOrganicDetail) {
              protectedMeshes.add(mesh);
            } else {
              const detailTier = isOrganicDetail ? 'detail_curved' : 'detail_mixed';
              if (!eligibleMeshes.has(mesh)) {
                eligibleMeshes.set(mesh, detailTier);
                eligibleTris += meshTris;
              }
            }
          } else {
            const isPlanarArch =
              !isCurvedSculptMesh &&
              (PLANAR_ARCH_PROTECTION_RE.test(nonGroupLeaf) ||
                (underArchProp && !ROCK_BOULDER_RE.test(nonGroupLeaf)));
            const isOrganic =
              inFoliageGroup || isCurvedSculptMesh || ORGANIC_CURVED_RE.test(nonGroupLeaf);

            if (isPlanarArch || !isOrganic) {
              protectedMeshes.add(mesh);
            } else {
              const tier = isCurvedSculptMesh
                ? 'sculpt_curved'
                : /boulder|rock|iwakura|pebble|stepping_stone|pond_basin|moss|stone_rim/i.test(
                      nonGroupLeaf,
                    )
                  ? 'boulder'
                  : !/blossom|foliage|leaf|leaves|lotus|fern/i.test(nonGroupLeaf) &&
                      /trunk|branch|bamboo|culm|sakura/i.test(nonGroupLeaf)
                    ? 'trunk'
                    : 'foliage';
              if (!eligibleMeshes.has(mesh)) {
                eligibleMeshes.set(mesh, tier);
                eligibleTris += meshTris;
              }
            }
          }
        }
      }
      const nextAnc = [...ancestors, name];
      for (const ch of node.listChildren()) visit(ch, worldMat, nextAnc);
    };
    const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    for (const child of scene.listChildren()) visit(child, identity, []);
  }

  if (opts.dryTest || alreadyCompressed || totalTris < 10_000 || opts.skipMeshoptSimplify) {
    await doc.transform(weld({ overwrite: true }));
    return { simplifiedPrims: 0, beforeTris: totalTris, afterTris: totalTris };
  }

  const isDesktopInariPlanarMat = (meshName, matName) =>
    !isMobile &&
    meshName === 'Inari_Shrine_Sculpt' &&
    /Vermilion_Lacquer|Cedar_Timber|Cedar_Dark_Tex|Kawara_Roof/i.test(matName);

  // Unify bounded curved organic sub-components before weld() so LockBorder simplifies cleanly without UV striping.
  for (const [mesh, tier] of eligibleMeshes.entries()) {
    if (protectedMeshes.has(mesh) || tier === 'foliage' || tier === 'zen_gravel') continue;
    const mName = meshNames.get(mesh) || '';
    for (const prim of mesh.listPrimitives()) {
      const matName = prim.getMaterial()?.getName() || '';
      if (isDesktopInariPlanarMat(mName, matName)) continue;
      unifyOrganicSubcomponentsForLockBorder(prim, tier, isMobile);
    }
  }

  await doc.transform(weld({ overwrite: true }));

  const countSceneTris = () => {
    let tris = 0;
    traverseScene(doc, (node) => {
      const mesh = node.getMesh();
      if (!mesh) return;
      const instances = getNodeInstanceCount(node);
      for (const p of mesh.listPrimitives()) tris += getPrimitiveTriangleCount(p) * instances;
    });
    return tris;
  };

  let simplifiedPrims = 0;
  const runOrganicPass = (allowedTiers, getParams, stripBuried = true) => {
    for (const [mesh, tier] of eligibleMeshes.entries()) {
      if (protectedMeshes.has(mesh) || !allowedTiers.has(tier)) continue;
      const mName = meshNames.get(mesh) || '';
      const wm = meshWorldMats.get(mesh) ?? null;
      for (const prim of mesh.listPrimitives()) {
        if (prim.getMode() !== 4) continue;
        const mat = prim.getMaterial();
        const matName = mat?.getName() || '';
        const isArtMat = matName === 'Mat_JP_Sanctuary_Art';
        if (
          (isDetailAtlasMaterial(mat) && !(isMobile && isArtMat && tier === 'zen_gravel')) ||
          (isArtMat && !(isMobile && tier === 'zen_gravel')) ||
          /emissive|glass|water|collider/i.test(matName) ||
          mat?.getAlphaMode() === 'BLEND' ||
          isDesktopInariPlanarMat(mName, matName)
        ) {
          continue;
        }
        if (isMobile && tier === 'foliage' && CANONICAL_FOLIAGE_CARD_MAT_RE.test(matName)) {
          continue; // Already reduced 3x3 -> 2x2 by simplifyBotanicalFoliageCards
        }
        const primTris = getPrimitiveTriangleCount(prim);
        if (
          isMobile &&
          tier === 'sculpt_curved' &&
          /Torii_Gate_Sculpt|Tea_Pavilion_Sculpt/i.test(mName) &&
          (matName === 'Mat_JP_Vermilion_Lacquer' || matName === 'Mat_JP_Cedar_Timber') &&
          primTris < 900
        ) {
          continue;
        }
        const minTris = isMobile
          ? tier === 'detail_curved'
            ? 16
            : 18
          : tier === 'detail_curved'
            ? 24
            : 28;
        if (primTris <= minTris) continue;
        const { ratio, error } = getParams(tier, matName, primTris);
        if (
          simplifyPrimitiveLockBorderOnly(doc, prim, ratio, error, {
            worldMatrix: wm,
            stripBuriedCaps: stripBuried && tier !== 'foliage',
            normalCosMin: isMobile ? -0.08 : 0.05,
          })
        ) {
          simplifiedPrims++;
        }
      }
    }
  };

  if (!isMobile) {
    // Desktop gentle ['LockBorder'] ONLY pass targeting 75,000-88,000 tris while 100% protecting
    // planar architecture, Torii, Tea Pavilion, Bridges, Detail_Atlas, and Mat_JP_Sanctuary_Art!
    const targetDesktopCeiling = opts.desktopTargetTris ?? 85_500;
    runOrganicPass(
      new Set(['boulder', 'trunk', 'foliage', 'sculpt_curved', 'detail_curved', 'detail_mixed']),
      (tier) => ({
        ratio:
          tier === 'boulder'
            ? 0.33
            : tier === 'trunk'
              ? 0.36
              : tier === 'foliage'
                ? 0.72
                : tier === 'sculpt_curved'
                  ? 0.44
                  : tier === 'detail_curved'
                    ? 0.44
                    : 0.48,
        error:
          tier === 'boulder'
            ? 0.075
            : tier === 'trunk'
              ? 0.065
              : tier === 'foliage'
                ? 0.025
                : 0.048,
      }),
      true,
    );
    let afterTris = countSceneTris();
    if (afterTris > targetDesktopCeiling) {
      runOrganicPass(
        new Set(['boulder', 'trunk', 'sculpt_curved', 'detail_curved']),
        (tier) => ({
          ratio: tier === 'boulder' ? 0.34 : tier === 'trunk' ? 0.36 : 0.44,
          error: tier === 'boulder' ? 0.095 : 0.068,
        }),
        false,
      );
      afterTris = countSceneTris();
    }
    return { simplifiedPrims, beforeTris: totalTris, afterTris };
  }

  // Mobile leaner ['LockBorder'] ONLY decimation targeting 46,000-56,000 tris (minTris 16/18, NEVER 'Permissive'!).
  const targetMobileCeiling = opts.mobileTargetTris ?? 53_500;
  runOrganicPass(
    new Set(['boulder', 'trunk', 'foliage', 'detail_curved', 'detail_mixed', 'sculpt_curved', 'zen_gravel']),
    (tier) => ({
      ratio:
        tier === 'boulder'
          ? 0.22
          : tier === 'trunk'
            ? 0.24
            : tier === 'zen_gravel'
              ? 0.38
              : tier === 'sculpt_curved'
                ? 0.34
                : tier === 'detail_curved'
                  ? 0.34
                  : 0.40,
      error:
        tier === 'boulder'
          ? 0.16
          : tier === 'trunk'
            ? 0.14
            : tier === 'zen_gravel'
              ? 0.075
              : 0.095,
    }),
    true,
  );

  let afterTris = countSceneTris();
  if (afterTris > targetMobileCeiling) {
    const pass2Scale = Math.max(0.55, Math.min(0.88, (targetMobileCeiling - 12_000) / Math.max(1, afterTris - 12_000)));
    runOrganicPass(
      new Set(['boulder', 'sculpt_curved', 'trunk', 'detail_curved', 'detail_mixed', 'zen_gravel']),
      (tier) => ({
        ratio:
          tier === 'boulder'
            ? Math.max(0.24, 0.42 * pass2Scale)
            : tier === 'trunk'
              ? Math.max(0.26, 0.46 * pass2Scale)
              : Math.max(0.36, 0.56 * pass2Scale),
        error: tier === 'boulder' ? 0.20 : 0.14,
      }),
      false,
    );
    afterTris = countSceneTris();
  }

  return { simplifiedPrims, beforeTris: totalTris, afterTris };
}

// ---------------------------------------------------------------------------
// Static Sibling Merging (`Japan_Static` + `Japan_Emissive` + Prop Static Subtrees)
// ---------------------------------------------------------------------------

function unifyColorAttributesBeforeJoin(doc, prims, mat = null) {
  if (isColor0ForbiddenMaterial(mat)) return;
  const hasAnyColor = prims.some((p) => Boolean(p.getAttribute('COLOR_0')));
  if (!hasAnyColor) return;
  for (const p of prims) {
    if (!p.getAttribute('COLOR_0')) {
      applyMaterialColorToPrimitive(doc, p, [1, 1, 1]);
    }
  }
}

function detachSharedTransformAccessors(prim, entryPrimSet) {
  for (const semantic of ['POSITION', 'NORMAL', 'TANGENT']) {
    const acc = prim.getAttribute(semantic);
    if (!acc) continue;
    const sharedOutside = acc
      .listParents()
      .some((p) => p.propertyType === 'Primitive' && !entryPrimSet.has(p));
    if (sharedOutside) {
      prim.setAttribute(semantic, acc.clone());
    }
  }
}

function mergePrimitiveEntriesIntoTarget(doc, entries, targetParentNode, targetMeshName) {
  if (entries.length < 2) return { mergedNodes: 0, beforePrims: 0, afterPrims: 0 };

  let beforePrims = 0;
  let afterPrims = 0;
  const matIds = new Map();
  let nextMatId = 1;
  const getMatKey = (mat) => {
    if (!mat) return 'mat:null';
    let id = matIds.get(mat);
    if (!id) {
      id = nextMatId++;
      matIds.set(mat, id);
    }
    return `mat:${id}`;
  };

  const byMatMode = new Map();
  for (const entry of entries) {
    beforePrims += entry.prims.length;
    const relMat = getMatrixRelativeToAncestor(entry.node, targetParentNode);
    const needsXform = !isIdentityMat4(relMat);
    const entryPrimSet = new Set(entry.prims);
    for (const prim of entry.prims) {
      if (needsXform) {
        detachSharedTransformAccessors(prim, entryPrimSet);
        transformPrimitive(prim, relMat);
      }
      const key = `${getMatKey(prim.getMaterial())}|${prim.getMode()}`;
      if (!byMatMode.has(key)) byMatMode.set(key, []);
      byMatMode.get(key).push({ prim, oldMesh: entry.mesh });
    }
  }

  const subGroups = new Map();
  for (const [mmKey, items] of byMatMode.entries()) {
    unifyColorAttributesBeforeJoin(
      doc,
      items.map((it) => it.prim),
      items[0]?.prim?.getMaterial() ?? null,
    );
    for (const item of items) {
      const semantics = item.prim.listSemantics().slice().sort().join(',');
      const subKey = `${mmKey}|${semantics}`;
      if (!subGroups.has(subKey)) subGroups.set(subKey, []);
      subGroups.get(subKey).push(item);
    }
  }

  const mergedMesh = doc.createMesh(targetMeshName);
  const mergedNode = doc.createNode(targetMeshName).setMesh(mergedMesh);
  targetParentNode.addChild(mergedNode);

  for (const items of subGroups.values()) {
    const groupPrims = items.map((item) => item.prim);
    if (groupPrims.length === 1) {
      const [{ prim, oldMesh }] = items;
      oldMesh.removePrimitive(prim);
      mergedMesh.addPrimitive(prim);
    } else {
      const joined = joinPrimitives(groupPrims);
      mergedMesh.addPrimitive(joined);
      for (const item of items) {
        item.oldMesh.removePrimitive(item.prim);
        item.prim.dispose();
      }
    }
    afterPrims++;
  }

  let mergedNodes = 0;
  for (const entry of entries) {
    if (entry.mesh.listPrimitives().length === 0) {
      entry.node.setMesh(null);
      entry.mesh.dispose();
      if (
        entry.node !== targetParentNode &&
        entry.node.listChildren().length === 0 &&
        !CANONICAL_GROUP_SET.has(entry.node.getName() || '') &&
        !DYNAMIC_PROTECTED_EXACT.has(entry.node.getName() || '') &&
        !isCameraOrPoiAnchorName(entry.node.getName() || '') &&
        !isLiveAnimatedPivotOrChildName(entry.node.getName() || '') &&
        !(entry.node.getName() || '').startsWith('Prop_') &&
        entry.node.getName() !== 'Japan_Arch_Bridge'
      ) {
        entry.node.dispose();
      }
      mergedNodes++;
    }
  }
  return { mergedNodes, beforePrims, afterPrims };
}

function isProtectedSubtreeNode(name, ancestors) {
  if (
    DYNAMIC_PROTECTED_EXACT.has(name) ||
    DISTINCT_EMISSIVE_NAMES.has(name) ||
    DISTINCT_FABRIC_ART_NAMES.has(name) ||
    isCameraOrPoiAnchorName(name) ||
    isLiveAnimatedPivotOrChildName(name)
  ) {
    return true;
  }
  if (
    ancestors.some(
      (a) =>
        DYNAMIC_PROTECTED_EXACT.has(a) ||
        DISTINCT_EMISSIVE_NAMES.has(a) ||
        DISTINCT_FABRIC_ART_NAMES.has(a) ||
        isCameraOrPoiAnchorName(a) ||
        isLiveAnimatedPivotOrChildName(a),
    )
  ) {
    return true;
  }
  if (
    name === 'Col_Japan_Floors' ||
    name === 'Col_Japan_Blockers' ||
    ancestors.includes('Col_Japan_Floors') ||
    ancestors.includes('Col_Japan_Blockers') ||
    name === 'Japan_Water' ||
    ancestors.includes('Japan_Water') ||
    name === 'Japan_Dynamic' ||
    ancestors.includes('Japan_Dynamic') ||
    name === 'Japan_Cameras_POIs' ||
    ancestors.includes('Japan_Cameras_POIs')
  ) {
    return true;
  }
  return false;
}

function splitSharedStaticAndEmissiveMeshes(doc) {
  const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0];
  if (!scene) return 0;

  const eligibleNodes = new Set();
  traverseScene(doc, (node, ancestors) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const name = node.getName() || '';
    if (
      node.getSkin() ||
      node.getExtension('EXT_mesh_gpu_instancing') ||
      isProtectedSubtreeNode(name, ancestors) ||
      isPivotProtectedName(name)
    ) {
      return;
    }
    const inMergeScope =
      ancestors.some(
        (a) =>
          a === 'Japan_Static' ||
          a === 'Japan_Emissive' ||
          a === 'Japan_Foliage' ||
          a === 'Japan_Arch_Bridge' ||
          a.startsWith('Prop_'),
      ) ||
      name.startsWith('Detail_') ||
      name.startsWith('Emissive_Detail_') ||
      name.startsWith('W2_') ||
      name.startsWith('Emissive_W2_');
    if (inMergeScope) eligibleNodes.add(node);
  });

  let splitCount = 0;
  const keptFirstOwner = new Set();
  for (const node of eligibleNodes) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const nodeParents = mesh.listParents().filter((p) => p.propertyType === 'Node');
    if (nodeParents.length <= 1) continue;

    const allParentsEligible = nodeParents.every((p) => eligibleNodes.has(p));
    if (allParentsEligible && !keptFirstOwner.has(mesh)) {
      keptFirstOwner.add(mesh);
      continue;
    }

    const clonedMesh = doc.createMesh(mesh.getName() || node.getName() || 'SingleUserMesh');
    for (const p of mesh.listPrimitives()) {
      clonedMesh.addPrimitive(p.clone());
    }
    node.setMesh(clonedMesh);
    splitCount++;
  }
  return splitCount;
}

function mergeStaticSiblings(doc) {
  const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0];
  if (!scene) return { mergedNodes: 0, beforePrims: 0, afterPrims: 0 };

  splitSharedStaticAndEmissiveMeshes(doc);

  const rootNodes = doc.getRoot().listNodes();
  const japanStaticRoot = rootNodes.find((n) => (n.getName() || '') === 'Japan_Static') ?? null;
  const japanEmissiveRoot = rootNodes.find((n) => (n.getName() || '') === 'Japan_Emissive') ?? null;
  const japanFoliageRoot = rootNodes.find((n) => (n.getName() || '') === 'Japan_Foliage') ?? null;

  const buckets = new Map();
  const addBucketEntry = (key, targetParentNode, targetMeshName, entry) => {
    if (!buckets.has(key)) {
      buckets.set(key, { targetParentNode, targetMeshName, entries: [] });
    }
    buckets.get(key).entries.push(entry);
  };

  const walk = (node, ancestors, ancestorNodes) => {
    const name = node.getName() || '';
    const mesh = node.getMesh();
    const pathNames = [...ancestors, name];

    if (
      mesh &&
      !node.getSkin() &&
      !node.getExtension('EXT_mesh_gpu_instancing') &&
      !isProtectedSubtreeNode(name, ancestors) &&
      !isPivotProtectedName(name)
    ) {
      const nodeParents = mesh.listParents().filter((p) => p.propertyType === 'Node');
      const prims = mesh.listPrimitives();
      if (nodeParents.length === 1 && prims.length > 0) {
        const isGlassOnly = prims.every((p) => isTransparentGlass(name, ancestors, p.getMaterial()));
        const isWaterOnly = prims.every((p) => isWaterPathOrMaterial(name, ancestors, p.getMaterial()));

        if (!isWaterOnly) {
          let ownerIdx = -1;
          for (let i = ancestorNodes.length - 1; i >= 0; i--) {
            const aname = ancestorNodes[i].getName() || '';
            if (
              aname.startsWith('Prop_') ||
              aname === 'Japan_Arch_Bridge' ||
              aname === 'Japan_Emissive' ||
              aname === 'Japan_Foliage' ||
              aname === 'Japan_Static'
            ) {
              ownerIdx = i;
              break;
            }
          }

          let ownerNode = ownerIdx >= 0 ? ancestorNodes[ownerIdx] : null;
          if (!ownerNode) {
            if (
              name.startsWith('Emissive_Detail_') ||
              name.startsWith('Emissive_W2_') ||
              (name.startsWith('Emissive_') && !DISTINCT_EMISSIVE_NAMES.has(name))
            ) {
              ownerNode = japanEmissiveRoot;
            } else if (name.startsWith('Detail_') || name.startsWith('W2_')) {
              ownerNode = japanStaticRoot;
            }
          }

          if (ownerNode) {
            const ownerName = ownerNode.getName() || '';
            const glassPrims =
              name !== 'Vending_Showcase_Glass' &&
              (ownerName.startsWith('Prop_') || ownerName === 'Japan_Static')
                ? prims.filter(
                    (p) =>
                      isTransparentGlass(name, ancestors, p.getMaterial()) &&
                      !isWaterPathOrMaterial(name, ancestors, p.getMaterial()),
                  )
                : [];
            if (glassPrims.length > 0 && japanStaticRoot) {
              addBucketEntry(
                'Japan_Static::WaterTrickles',
                japanStaticRoot,
                'Japan_Water_Trickles_Glass',
                { node, mesh, prims: glassPrims },
              );
            }

            if (!isGlassOnly) {
              const nonGlassPrims = prims.filter(
                (p) =>
                  p.getMaterial()?.getAlphaMode() !== 'BLEND' &&
                  !isTransparentGlass(name, ancestors, p.getMaterial()) &&
                  !isWaterPathOrMaterial(name, ancestors, p.getMaterial()),
              );
              const nodeIsEmissive =
                name.startsWith('Emissive_') || ancestors.includes('Japan_Emissive');
              const emissivePrims = nonGlassPrims.filter(
                (p) => nodeIsEmissive || isEmissiveMaterial(p.getMaterial()),
              );
              const opaquePrims = nonGlassPrims.filter(
                (p) => !nodeIsEmissive && !isEmissiveMaterial(p.getMaterial()),
              );

              if (emissivePrims.length > 0) {
                if (ownerName.startsWith('Prop_')) {
                  addBucketEntry(
                    `${ownerName}::Emissive`,
                    ownerNode,
                    `Emissive_${ownerName}_Merged`,
                    { node, mesh, prims: emissivePrims },
                  );
                } else if (japanEmissiveRoot) {
                  addBucketEntry(
                    'Japan_Emissive',
                    japanEmissiveRoot,
                    'Emissive_Japan_Merged',
                    { node, mesh, prims: emissivePrims },
                  );
                } else if (ownerName === 'Japan_Emissive') {
                  addBucketEntry(
                    'Japan_Emissive',
                    ownerNode,
                    'Emissive_Japan_Merged',
                    { node, mesh, prims: emissivePrims },
                  );
                }
              }

              if (opaquePrims.length > 0) {
                const foliageCardPrims = opaquePrims.filter((p) =>
                  isFoliageProtectedMaterial(p.getMaterial()),
                );
                const nonFoliagePrims = opaquePrims.filter(
                  (p) => !isFoliageProtectedMaterial(p.getMaterial()),
                );

                if (foliageCardPrims.length > 0 && (ownerName === 'Japan_Foliage' || japanFoliageRoot)) {
                  const targetFolRoot = ownerName === 'Japan_Foliage' ? ownerNode : japanFoliageRoot;
                  const byFolMat = new Map();
                  for (const fp of foliageCardPrims) {
                    const fMatName = fp.getMaterial()?.getName() || 'Foliage';
                    if (!byFolMat.has(fMatName)) byFolMat.set(fMatName, []);
                    byFolMat.get(fMatName).push(fp);
                  }
                  for (const [fMatName, fPrims] of byFolMat.entries()) {
                    const shortTag = fMatName.replace(/^Mat_JP_/i, '');
                    addBucketEntry(
                      `Japan_Foliage::${fMatName}`,
                      targetFolRoot,
                      `Japan_${shortTag}_Merged`,
                      { node, mesh, prims: fPrims },
                    );
                  }
                }

                if (nonFoliagePrims.length > 0) {
                  if (
                    ownerName === 'Japan_Static' ||
                    ownerName === 'Japan_Foliage' ||
                    (ownerName === 'Japan_Arch_Bridge' && japanStaticRoot)
                  ) {
                    if (japanStaticRoot) {
                      addBucketEntry(
                        'Japan_Static',
                        japanStaticRoot,
                        'Japan_Static_Merged',
                        { node, mesh, prims: nonFoliagePrims },
                      );
                    } else if (ownerName === 'Japan_Arch_Bridge') {
                      addBucketEntry(
                        'Japan_Arch_Bridge',
                        ownerNode,
                        'Japan_Arch_Bridge_Static_Merged',
                        { node, mesh, prims: nonFoliagePrims },
                      );
                    }
                  } else if (ownerName.startsWith('Prop_')) {
                    const keptSet = PROP_HERO_KEPT_MATERIALS[ownerName];
                    if (keptSet && japanStaticRoot) {
                      const heroPrims = nonFoliagePrims.filter((p) =>
                        keptSet.has(p.getMaterial()?.getName() || ''),
                      );
                      const secondaryPrims = nonFoliagePrims.filter(
                        (p) => !keptSet.has(p.getMaterial()?.getName() || ''),
                      );
                      if (heroPrims.length > 0) {
                        addBucketEntry(
                          `${ownerName}::Static`,
                          ownerNode,
                          `${ownerName}_Static_Merged`,
                          { node, mesh, prims: heroPrims },
                        );
                      }
                      if (secondaryPrims.length > 0) {
                        addBucketEntry(
                          'Japan_Static',
                          japanStaticRoot,
                          'Japan_Static_Merged',
                          { node, mesh, prims: secondaryPrims },
                        );
                      }
                    } else {
                      addBucketEntry(
                        `${ownerName}::Static`,
                        ownerNode,
                        `${ownerName}_Static_Merged`,
                        { node, mesh, prims: nonFoliagePrims },
                      );
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    const nextAncestors = [...ancestors, name];
    const nextNodes = [...ancestorNodes, node];
    for (const child of node.listChildren()) {
      walk(child, nextAncestors, nextNodes);
    }
  };

  for (const child of scene.listChildren()) {
    walk(child, [], []);
  }

  let mergedNodes = 0;
  let beforePrims = 0;
  let afterPrims = 0;
  for (const bucket of buckets.values()) {
    const res = mergePrimitiveEntriesIntoTarget(
      doc,
      bucket.entries,
      bucket.targetParentNode,
      bucket.targetMeshName,
    );
    mergedNodes += res.mergedNodes;
    beforePrims += res.beforePrims;
    afterPrims += res.afterPrims;
  }

  // Prune any now-empty unprotected container nodes (e.g. Detail_XX empty wrappers)
  let removedEmpty = true;
  while (removedEmpty) {
    removedEmpty = false;
    traverseScene(doc, (node, ancestors) => {
      const name = node.getName() || '';
      if (
        !node.getMesh() &&
        node.listChildren().length === 0 &&
        !CANONICAL_GROUP_SET.has(name) &&
        !isPivotProtectedName(name) &&
        !isProtectedSubtreeNode(name, ancestors) &&
        !isCameraOrPoiAnchorName(name) &&
        !isLiveAnimatedPivotOrChildName(name) &&
        name !== 'Japan_Arch_Bridge' &&
        /^(?:Detail|W2)_\d+|^Emissive_(?:Detail|W2)_/i.test(name)
      ) {
        node.dispose();
        removedEmpty = true;
      }
    });
  }

  return { mergedNodes, beforePrims, afterPrims };
}

function countVisiblePrimitivesInScene(doc) {
  let vis = 0;
  traverseScene(doc, (node, ancestors) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const name = node.getName() || '';
    const inCol =
      name === 'Col_Japan_Floors' ||
      name === 'Col_Japan_Blockers' ||
      ancestors.includes('Col_Japan_Floors') ||
      ancestors.includes('Col_Japan_Blockers');
    if (!inCol) vis += mesh.listPrimitives().length;
  });
  return vis;
}

function foldSmallPropAccents(doc, maxVisiblePrims = 48) {
  const isFoldableMaterial = (mat, nodeName) => {
    if (
      !mat ||
      isDetailAtlasMaterial(mat) ||
      isSeamlessPbrMaterial(mat) ||
      isFoliageProtectedMaterial(mat) ||
      mat.getBaseColorTexture()
    ) {
      return false;
    }
    const mName = mat.getName() || '';
    if (/emissive|collider|water|glass/i.test(mName)) return false;
    if (mat.getEmissiveFactor().some((v) => v > 1e-4)) return false;
    if (nodeName === 'Vending_Showcase_Glass') return false;
    return true;
  };

  const propMeshes = [];
  traverseScene(doc, (node, ancestors) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const name = node.getName() || '';
    const underProp = ancestors.some((a) => a.startsWith('Prop_'));
    if (!underProp || name.startsWith('Col_') || ancestors.some((a) => a.startsWith('Col_'))) return;
    propMeshes.push({ node, name, ancestors, mesh });
  });

  const foldIntoTarget = (mesh, prim, targetPrim) => {
    const oldMat = prim.getMaterial();
    const targetMat = targetPrim.getMaterial();
    if (!oldMat || !targetMat || oldMat === targetMat) return false;
    applyMaterialColorToPrimitive(doc, prim, oldMat.getBaseColorFactor());
    prim.setMaterial(targetMat);
    return true;
  };

  const findHostTargetPrim = (mesh, candidatePrim) => {
    const prims = mesh.listPrimitives();
    const nonMetalOpaque = prims
      .filter((p) => {
        if (p === candidatePrim) return false;
        const m = p.getMaterial();
        return (
          m &&
          m.getAlphaMode() === 'OPAQUE' &&
          !isDetailAtlasMaterial(m) &&
          !isSeamlessPbrMaterial(m) &&
          !m.getBaseColorTexture() &&
          m.getMetallicFactor() < 0.5 &&
          !/emissive|water|collider|glass/i.test(m.getName() || '')
        );
      })
      .sort((a, b) => getPrimitiveTriangleCount(b) - getPrimitiveTriangleCount(a));
    if (nonMetalOpaque.length === 0) return null;
    const cMat = candidatePrim.getMaterial();
    const prefersSemi =
      cMat && (cMat.getMetallicFactor() >= 0.5 || cMat.getAlphaMode() === 'BLEND');
    if (prefersSemi) {
      return (
        nonMetalOpaque.find((p) => p.getMaterial()?.getName() === 'Mat_JP_Lacquer_Semi') ??
        nonMetalOpaque[0]
      );
    }
    return nonMetalOpaque[0];
  };

  let foldedCount = 0;

  // Phase 1: Always fold tiny micro-trims (<= 90 tris, e.g. 56-72 tri gable bosses,
  // bucket hoops, water spouts) and small secondary matte twine on animated pivots.
  for (const entry of propMeshes) {
    const prims = [...entry.mesh.listPrimitives()];
    if (prims.length < 2) continue;

    const isPivot =
      entry.name.includes('Shishi_Arm_Pivot') ||
      entry.name.includes('Shrine_Suzu_Pivot') ||
      entry.ancestors.some((a) => REQUIRED_ANIMATED_PIVOTS.includes(a));

    for (const prim of prims) {
      const mat = prim.getMaterial();
      if (!isFoldableMaterial(mat, entry.name)) continue;
      const host = findHostTargetPrim(entry.mesh, prim);
      if (!host) continue;
      const tris = getPrimitiveTriangleCount(prim);
      const isTinyMicroTrim = tris <= 90;
      const isPivotNonMetalCord =
        isPivot && mat.getMetallicFactor() < 0.5 && mat.getAlphaMode() === 'OPAQUE' && tris <= 240;
      if ((isTinyMicroTrim || isPivotNonMetalCord) && foldIntoTarget(entry.mesh, prim, host)) {
        foldedCount++;
      }
    }
  }

  joinPrimitivesWithinMeshes(doc);

  // Phase 2: Budget-driven folding if visible primitives still exceed maxVisiblePrims (48).
  let currentVis = countVisiblePrimitivesInScene(doc);
  if (currentVis > maxVisiblePrims) {
    const candidates = [];
    for (const entry of propMeshes) {
      const prims = entry.mesh.listPrimitives();
      if (prims.length < 2) continue;

      for (const prim of prims) {
        const mat = prim.getMaterial();
        if (!isFoldableMaterial(mat, entry.name) || mat.getAlphaMode() !== 'OPAQUE') continue;
        const host = findHostTargetPrim(entry.mesh, prim);
        if (!host) continue;
        const tris = getPrimitiveTriangleCount(prim);
        const hostTris = getPrimitiveTriangleCount(host);
        if (tris > hostTris) continue;
        const isHeroBrass =
          mat.getMetallicFactor() >= 0.5 &&
          (tris > 400 || entry.name.includes('Suzu') || entry.ancestors.includes('Shrine_Suzu_Pivot'));
        candidates.push({
          entry,
          prim,
          host,
          tris,
          priorityPenalty: isHeroBrass ? 10_000 : 0,
        });
      }
    }

    candidates.sort((a, b) => a.priorityPenalty - b.priorityPenalty || a.tris - b.tris);
    for (const c of candidates) {
      if (currentVis <= maxVisiblePrims) break;
      const liveHost = findHostTargetPrim(c.entry.mesh, c.prim);
      if (!liveHost || c.prim.getMaterial() === liveHost.getMaterial()) continue;
      if (foldIntoTarget(c.entry.mesh, c.prim, liveHost)) {
        foldedCount++;
        currentVis--;
      }
    }
    joinPrimitivesWithinMeshes(doc);
    currentVis = countVisiblePrimitivesInScene(doc);
  }

  // Phase 3: Budget-driven dynamic pivot material folding (strictly when visible prims still
  // exceed maxVisiblePrims, e.g. Detail_17_Floating_Sake_Tray's 3-material boat tray under
  // Ukibune_Sake_Tray_Pivot -> consolidated into existing Mat_JP_Lacquer_Semi with calibrated
  // linear RGB COLOR_0, keeping Desktop <= 45 and Mobile <= 44 while preserving Furin brass!).
  if (currentVis > maxVisiblePrims) {
    const lacquerSemiMat =
      doc
        .getRoot()
        .listMaterials()
        .find((m) => (m.getName() || '') === 'Mat_JP_Lacquer_Semi') ?? null;

    if (lacquerSemiMat) {
      const dynamicCandidates = [];
      traverseScene(doc, (node, ancestors) => {
        const mesh = node.getMesh();
        if (!mesh) return;
        const name = node.getName() || '';
        const isUkibune =
          name.includes('Ukibune_Sake_Tray') ||
          name.includes('Detail_17_Floating_Sake_Tray') ||
          ancestors.some(
            (a) => a === 'Ukibune_Sake_Tray_Pivot' || a === 'Detail_17_Floating_Sake_Tray',
          );
        if (!isUkibune) return;
        const prims = mesh.listPrimitives();
        if (prims.length < 2) return;

        for (const prim of prims) {
          const mat = prim.getMaterial();
          if (!mat || mat === lacquerSemiMat) continue;
          const mName = mat.getName() || '';
          if (
            mat.getAlphaMode() !== 'OPAQUE' ||
            mat.getMetallicFactor() >= 0.5 ||
            isDetailAtlasMaterial(mat) ||
            isFoliageProtectedMaterial(mat) ||
            isEmissiveMaterial(mat) ||
            /glass|water|collider|gold|brass/i.test(mName)
          ) {
            continue;
          }
          const priority =
            mName === 'Mat_JP_Cedar_Dark_Tex'
              ? 0
              : mName === 'Mat_JP_Vermilion_Lacquer'
                ? 1
                : 2;
          dynamicCandidates.push({
            mesh,
            prim,
            mat,
            mName,
            priority,
            tris: getPrimitiveTriangleCount(prim),
          });
        }
      });

      dynamicCandidates.sort((a, b) => a.priority - b.priority || a.tris - b.tris);
      const stripDynamicUnusedUvs = (prim, preserveUv2) => {
        const semantics = preserveUv2
          ? ['TEXCOORD_0', 'TANGENT']
          : ['TEXCOORD_0', 'TEXCOORD_1', 'TANGENT'];
        for (const sem of semantics) {
          const acc = prim.getAttribute(sem);
          if (acc) {
            prim.setAttribute(sem, null);
            if (acc.listParents().length === 0) acc.dispose();
          }
        }
      };

      for (const c of dynamicCandidates) {
        if (currentVis <= maxVisiblePrims) break;
        const preserveUv2 = c.mesh
          .listPrimitives()
          .every((p) => Boolean(p.getAttribute('TEXCOORD_1')));
        const hadHostOnMesh = c.mesh
          .listPrimitives()
          .some((peer) => peer !== c.prim && peer.getMaterial() === lacquerSemiMat);
        const foldRgb =
          SEAMLESS_PBR_FOLD_LINEAR_RGB[c.mName] ?? c.mat.getBaseColorFactor().slice(0, 3);
        stripDynamicUnusedUvs(c.prim, preserveUv2);
        applyMaterialColorToPrimitive(doc, c.prim, foldRgb);
        c.prim.setMaterial(lacquerSemiMat);
        for (const peer of c.mesh.listPrimitives()) {
          if (peer.getMaterial() === lacquerSemiMat) {
            stripDynamicUnusedUvs(peer, preserveUv2);
          }
        }
        foldedCount++;
        if (hadHostOnMesh) currentVis--;
      }
      if (dynamicCandidates.length > 0) {
        joinPrimitivesWithinMeshes(doc);
      }
    }
  }

  return foldedCount;
}

function joinPrimitivesWithinMeshes(doc) {
  let joinedAway = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    const prims = mesh.listPrimitives();
    if (prims.length < 2) continue;

    const matIds = new Map();
    let nextId = 1;
    const byMatMode = new Map();
    for (const p of prims) {
      const m = p.getMaterial();
      let id = 0;
      if (m) {
        id = matIds.get(m) ?? 0;
        if (!id) {
          id = nextId++;
          matIds.set(m, id);
        }
      }
      const key = `${id}|${p.getMode()}`;
      if (!byMatMode.has(key)) byMatMode.set(key, []);
      byMatMode.get(key).push(p);
    }

    for (const [mmKey, groupPrims] of byMatMode.entries()) {
      if (groupPrims.length < 2) continue;
      unifyColorAttributesBeforeJoin(doc, groupPrims, groupPrims[0]?.getMaterial() ?? null);
      const bySemantics = new Map();
      for (const p of groupPrims) {
        const sKey = `${mmKey}|${p.listSemantics().slice().sort().join(',')}`;
        if (!bySemantics.has(sKey)) bySemantics.set(sKey, []);
        bySemantics.get(sKey).push(p);
      }
      for (const samePrims of bySemantics.values()) {
        if (samePrims.length < 2) continue;
        const joined = joinPrimitives(samePrims);
        mesh.addPrimitive(joined);
        for (const p of samePrims) {
          mesh.removePrimitive(p);
          p.dispose();
          joinedAway++;
        }
        joinedAway--;
      }
    }
  }
  return joinedAway;
}

// ---------------------------------------------------------------------------
// Texture Compression (Detail Atlas WebP Tiering + 512px RGBA Foliage Atlas)
// ---------------------------------------------------------------------------

function fitWithinDimensions(width, height, maxWidth, maxHeight) {
  if (width <= maxWidth && height <= maxHeight) return [width, height];
  const scale = Math.min(maxWidth / width, maxHeight / height);
  return [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))];
}

function replaceTextureUriExtension(uri, targetExt) {
  if (!uri) return uri;
  const ext = path.posix.extname(uri) || path.extname(uri);
  return ext ? `${uri.slice(0, -ext.length)}.${targetExt}` : `${uri}.${targetExt}`;
}

async function compressDetailAtlas(texture, srcImage, size, opts) {
  const mime = texture.getMimeType();
  const uri = texture.getURI() || '';
  const isMobile = opts.profile === 'mobile';
  const maxDim = opts.maxDetailAtlasDim ?? (isMobile ? DETAIL_ATLAS_MOBILE_MAX_DIM : DETAIL_ATLAS_DESKTOP_MAX_DIM);
  const maxBytes =
    opts.maxDetailAtlasBytes ?? (isMobile ? DETAIL_ATLAS_MOBILE_MAX_BYTES : DETAIL_ATLAS_DESKTOP_MAX_BYTES);
  const qualities = isMobile ? DETAIL_ATLAS_MOBILE_QUALITIES : DETAIL_ATLAS_DESKTOP_QUALITIES;
  const exceedsDim = size[0] > maxDim || size[1] > maxDim;
  const [dstW, dstH] = fitWithinDimensions(size[0], size[1], maxDim, maxDim);

  let chosenBuffer = null;
  let chosenQuality = qualities[qualities.length - 1];

  for (const quality of qualities) {
    let pipeline = sharp(srcImage);
    if (exceedsDim) {
      pipeline = pipeline.resize(dstW, dstH, {
        fit: 'fill',
        kernel: sharp.kernel.lanczos3,
      });
    }
    const buf = await pipeline
      .removeAlpha()
      .webp({
        quality,
        effort: 6,
      })
      .toBuffer();
    chosenBuffer = buf;
    chosenQuality = quality;
    if (buf.byteLength < maxBytes) break;
  }

  if (chosenBuffer) {
    texture
      .setImage(new Uint8Array(chosenBuffer.buffer, chosenBuffer.byteOffset, chosenBuffer.byteLength))
      .setMimeType('image/webp');
    if (uri && mime !== 'image/webp') {
      texture.setURI(replaceTextureUriExtension(uri, 'webp'));
    }
  }
  return { quality: chosenQuality, maxDim, maxBytes };
}

async function compressSeamlessPbrAlbedo(texture, srcImage, size, opts) {
  const mime = texture.getMimeType();
  const uri = texture.getURI() || '';
  const isMobile = opts.profile === 'mobile';
  const maxDim =
    opts.maxSeamlessPbrDim ?? (isMobile ? SEAMLESS_PBR_MOBILE_MAX_DIM : SEAMLESS_PBR_DESKTOP_MAX_DIM);
  const maxBytes =
    opts.maxSeamlessPbrBytes ?? (isMobile ? SEAMLESS_PBR_MOBILE_MAX_BYTES : SEAMLESS_PBR_DESKTOP_MAX_BYTES);
  const qualities = isMobile ? SEAMLESS_PBR_MOBILE_QUALITIES : SEAMLESS_PBR_DESKTOP_QUALITIES;
  const exceedsDim = size[0] > maxDim || size[1] > maxDim;
  const [dstW, dstH] = fitWithinDimensions(size[0], size[1], maxDim, maxDim);

  let chosenBuffer = null;
  let chosenQuality = qualities[qualities.length - 1];

  for (const quality of qualities) {
    let pipeline = sharp(srcImage);
    if (exceedsDim) {
      pipeline = pipeline.resize(dstW, dstH, {
        fit: 'fill',
        kernel: sharp.kernel.lanczos3,
      });
    }
    const buf = await pipeline
      .removeAlpha()
      .webp({
        quality,
        effort: 6,
      })
      .toBuffer();
    chosenBuffer = buf;
    chosenQuality = quality;
    if (buf.byteLength < maxBytes) break;
  }

  if (chosenBuffer) {
    texture
      .setImage(new Uint8Array(chosenBuffer.buffer, chosenBuffer.byteOffset, chosenBuffer.byteLength))
      .setMimeType('image/webp');
    if (uri && mime !== 'image/webp') {
      texture.setURI(replaceTextureUriExtension(uri, 'webp'));
    }
  }
  return { quality: chosenQuality, maxDim, maxBytes };
}

async function compressBotanicalAtlas(texture, srcImage, srcMeta, size, maxTexSize, isMobile, opts = {}) {
  const mime = texture.getMimeType();
  const uri = texture.getURI() || '';
  const cap = Math.min(NON_ATLAS_MAX_DIM, maxTexSize);
  const exceedsDim = size[0] > cap || size[1] > cap;

  let pipeline = sharp(srcImage);
  if (exceedsDim) {
    const [dstW, dstH] = fitWithinDimensions(size[0], size[1], cap, cap);
    pipeline = pipeline.resize(dstW, dstH, {
      fit: 'fill',
      kernel: sharp.kernel.lanczos3,
    });
  }

  const dstBuffer = await pipeline
    .ensureAlpha()
    .webp({
      quality: isMobile ? (opts.mobileFoliageQuality ?? 62) : 88,
      alphaQuality: isMobile ? (opts.mobileFoliageAlphaQuality ?? 85) : BOTANICAL_WEBP_ALPHA_QUALITY,
      effort: 6,
    })
    .toBuffer();

  const keepExistingWebp =
    mime === 'image/webp' &&
    !exceedsDim &&
    Boolean(srcMeta?.hasAlpha) &&
    dstBuffer.byteLength >= srcImage.byteLength;

  if (!keepExistingWebp) {
    texture
      .setImage(new Uint8Array(dstBuffer.buffer, dstBuffer.byteOffset, dstBuffer.byteLength))
      .setMimeType('image/webp');
    if (uri && mime !== 'image/webp') {
      texture.setURI(replaceTextureUriExtension(uri, 'webp'));
    }
  }
}

async function compressLinearTextureWebp(texture, srcImage, size, cap, isNormal, isProcedural, isMobile) {
  const mime = texture.getMimeType();
  const uri = texture.getURI() || '';
  const quality = isMobile ? (isNormal ? 80 : 78) : isNormal ? 88 : 84;
  const boundedCap = Math.min(NON_ATLAS_MAX_DIM, cap);

  const encodeWithCap = async (targetCap) => {
    const exceeds = size[0] > targetCap || size[1] > targetCap;
    let pipeline = sharp(srcImage);
    if (exceeds) {
      const [dstW, dstH] = fitWithinDimensions(size[0], size[1], targetCap, targetCap);
      pipeline = pipeline.resize(dstW, dstH, { fit: 'fill', kernel: sharp.kernel.lanczos3 });
    }
    return pipeline.webp({ quality, effort: 6, ...(isNormal ? { smartSubsample: false } : {}) }).toBuffer();
  };

  let dstBuffer = await encodeWithCap(boundedCap);
  let effectiveCap = boundedCap;
  if (
    isProcedural &&
    dstBuffer.byteLength > LINEAR_RESIZE_THRESHOLD_BYTES &&
    boundedCap > LINEAR_FALLBACK_CAP &&
    Math.max(size[0], size[1]) > LINEAR_FALLBACK_CAP
  ) {
    effectiveCap = LINEAR_FALLBACK_CAP;
    dstBuffer = await encodeWithCap(LINEAR_FALLBACK_CAP);
  }

  const exceedsEffective = size[0] > effectiveCap || size[1] > effectiveCap;
  const keepExistingWebp =
    mime === 'image/webp' && !exceedsEffective && dstBuffer.byteLength >= srcImage.byteLength;

  if (!keepExistingWebp) {
    texture
      .setImage(new Uint8Array(dstBuffer.buffer, dstBuffer.byteOffset, dstBuffer.byteLength))
      .setMimeType('image/webp');
    if (uri && mime !== 'image/webp') {
      texture.setURI(replaceTextureUriExtension(uri, 'webp'));
    }
  }
  return effectiveCap;
}

async function optimizeTextures(doc, opts) {
  const textures = doc.getRoot().listTextures();
  const processed = [];

  for (const texture of textures) {
    const name = texture.getName() || '';
    const uri = texture.getURI() || '';
    const label = name || uri || 'unnamed-texture';
    const mime = texture.getMimeType();
    if (mime !== 'image/png' && mime !== 'image/jpeg' && mime !== 'image/webp') continue;

    const srcImage = texture.getImage();
    if (!srcImage) continue;

    const srcMeta = await sharp(srcImage).metadata().catch(() => null);
    let size = texture.getSize();
    if (!size && srcMeta?.width && srcMeta?.height) size = [srcMeta.width, srcMeta.height];
    if (!size) continue;

    const beforeBytes = srcImage.byteLength;
    const isDetailAtlas = isDetailAtlasTexture(texture);
    const isSeamlessPbr = isSeamlessPbrTexture(texture);
    const isFoliageAtlas = isFoliageAtlasTexture(texture);
    let mode;
    let detailQuality = null;

    if (isDetailAtlas) {
      const atlasTag = /sanctuary[_\-\s]?art/i.test(label) ? 'sanctuary-art-atlas' : 'japan-detail-atlas';
      mode =
        opts.profile === 'mobile'
          ? `${atlasTag}-mobile-512-webp`
          : `${atlasTag}-desktop-1024-webp`;
      const detailRes = await compressDetailAtlas(texture, srcImage, size, opts);
      detailQuality = detailRes.quality;
    } else if (isSeamlessPbr) {
      mode =
        opts.profile === 'mobile'
          ? 'seamless-pbr-mobile-256-webp'
          : 'seamless-pbr-desktop-512-webp';
      const pbrRes = await compressSeamlessPbrAlbedo(texture, srcImage, size, opts);
      detailQuality = pbrRes.quality;
    } else if (isFoliageAtlas) {
      mode = 'japan-foliage-atlas-rgba';
      await compressBotanicalAtlas(texture, srcImage, srcMeta, size, opts.maxTexSize, opts.profile === 'mobile', opts);
    } else {
      const slots = listTextureSlots(texture);
      const isColor =
        getTextureColorSpace(texture) === 'srgb' ||
        slots.some((s) => s === 'baseColorTexture' || s === 'emissiveTexture');
      const isProcedural =
        PROCEDURAL_TEX_PATTERN.test(name) ||
        PROCEDURAL_TEX_PATTERN.test(path.basename(uri)) ||
        (slots.length > 0 &&
          slots.every((s) => s === 'normalTexture' || s === 'metallicRoughnessTexture' || s === 'occlusionTexture'));

      // Forbid any stray non-atlas texture > 512px by capping strictly to <= 512px.
      const cap = Math.min(
        NON_ATLAS_MAX_DIM,
        isProcedural ? Math.min(opts.maxProceduralTexSize, opts.maxTexSize) : opts.maxTexSize,
      );

      if (isColor) {
        const exceedsDim = size[0] > cap || size[1] > cap;
        mode = 'srgb-webp';
        await compressTexture(texture, {
          encoder: sharp,
          targetFormat: 'webp',
          resizeFilter: TextureResizeFilter.LANCZOS3,
          effort: 80,
          quality: opts.webpQuality,
          ...(exceedsDim ? { resize: [cap, cap] } : {}),
        });
      } else {
        const isNormal = slots.some((s) => s === 'normalTexture') || /_norm(al)?$/i.test(name);
        mode = isNormal ? 'linear-normal-webp' : 'linear-pbr-webp';
        await compressLinearTextureWebp(
          texture,
          srcImage,
          size,
          cap,
          isNormal,
          isProcedural,
          opts.profile === 'mobile',
        );
      }
    }

    const afterImg = texture.getImage();
    const afterMeta = afterImg ? await sharp(afterImg).metadata().catch(() => null) : null;
    const afterSize = afterMeta?.width && afterMeta?.height ? [afterMeta.width, afterMeta.height] : size;

    processed.push({
      label,
      mode,
      quality: detailQuality,
      hasAlpha: afterMeta ? Boolean(afterMeta.hasAlpha) : null,
      beforeSize: [...size],
      afterSize,
      beforeBytes,
      afterBytes: afterImg?.byteLength ?? beforeBytes,
    });
  }

  const webpExtension = doc.createExtension(EXTTextureWebP);
  if (doc.getRoot().listTextures().some((t) => t.getMimeType() === 'image/webp')) {
    webpExtension.setRequired(true);
  } else {
    webpExtension.dispose();
  }

  return processed;
}

// ---------------------------------------------------------------------------
// UV0 Tiling Normalization & Quantization Unshifting
// ---------------------------------------------------------------------------

function normalizeTiledUv0WithTransform(doc) {
  const root = doc.getRoot();
  const protectedPrims = new Set();
  traverseScene(doc, (node, ancestors) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const name = node.getName() || '';
    for (const prim of mesh.listPrimitives()) {
      if (isUv0ProtectedPath(name, ancestors, prim.getMaterial())) {
        protectedPrims.add(prim);
      }
    }
  });

  const primsByMaterial = new Map();
  for (const mesh of root.listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      if (protectedPrims.has(prim)) continue;
      const mat = prim.getMaterial();
      const uv0 = prim.getAttribute('TEXCOORD_0');
      if (!mat || !uv0) continue;
      if (!primsByMaterial.has(mat)) primsByMaterial.set(mat, []);
      primsByMaterial.get(mat).push(prim);
    }
  }

  let kttExt = null;
  const kttMaterials = new Set();

  for (const [mat, prims] of primsByMaterial.entries()) {
    const texInfos = listTextureInfoByMaterial(mat).filter((info) => info.getTexCoord() === 0);
    if (texInfos.length === 0) continue;
    if (
      texInfos.some((info) => {
        const ext = info.getExtension('KHR_texture_transform');
        return ext && Math.abs(ext.getRotation()) > 1e-6;
      })
    ) {
      continue;
    }

    let minU = Infinity;
    let maxU = -Infinity;
    let minV = Infinity;
    let maxV = -Infinity;
    const uniqueAccessors = new Set();
    for (const prim of prims) {
      const uv0 = prim.getAttribute('TEXCOORD_0');
      if (!uv0) continue;
      uniqueAccessors.add(uv0);
      const xy = [0, 0];
      for (let i = 0; i < uv0.getCount(); i++) {
        uv0.getElement(i, xy);
        if (!Number.isFinite(xy[0]) || !Number.isFinite(xy[1])) continue;
        if (xy[0] < minU) minU = xy[0];
        if (xy[0] > maxU) maxU = xy[0];
        if (xy[1] < minV) minV = xy[1];
        if (xy[1] > maxV) maxV = xy[1];
      }
    }

    if (!Number.isFinite(minU)) continue;
    if (minU >= -1e-5 && maxU <= 1 + 1e-5 && minV >= -1e-5 && maxV <= 1 + 1e-5) continue;

    const spanU = Math.max(maxU - minU, 1e-6);
    const spanV = Math.max(maxV - minV, 1e-6);
    const primSet = new Set(prims);

    const clonedAccessors = new Map();
    for (const acc of uniqueAccessors) {
      const usedOutside = acc.listParents().some((p) => p.propertyType === 'Primitive' && !primSet.has(p));
      if (usedOutside) {
        const clone = acc.clone();
        clonedAccessors.set(acc, clone);
        for (const prim of prims) {
          if (prim.getAttribute('TEXCOORD_0') === acc) prim.setAttribute('TEXCOORD_0', clone);
        }
      }
    }

    for (const acc of uniqueAccessors) {
      const targetAcc = clonedAccessors.get(acc) ?? acc;
      const xy = [0, 0];
      for (let i = 0; i < targetAcc.getCount(); i++) {
        targetAcc.getElement(i, xy);
        targetAcc.setElement(i, [(xy[0] - minU) / spanU, (xy[1] - minV) / spanV]);
      }
    }

    kttExt ??= doc.createExtension(KHRTextureTransform);
    for (const info of texInfos) {
      const prev = info.getExtension('KHR_texture_transform');
      const prevOffset = prev ? prev.getOffset() : [0, 0];
      const prevScale = prev ? prev.getScale() : [1, 1];
      const nextTransform = prev ?? kttExt.createTransform();
      nextTransform
        .setOffset([prevOffset[0] + minU * prevScale[0], prevOffset[1] + minV * prevScale[1]])
        .setScale([prevScale[0] * spanU, prevScale[1] * spanV]);
      if (!prev) info.setExtension('KHR_texture_transform', nextTransform);
    }
    kttMaterials.add(mat);
  }

  return kttMaterials;
}

function captureMeshWorldExtents(doc) {
  const meshWorldScale = new Map();
  const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0];
  if (scene) {
    const walkScale = (node, parentMat) => {
      const worldMat = mulMat4(parentMat, node.getMatrix());
      const mesh = node.getMesh();
      if (mesh) {
        const sx = Math.hypot(worldMat[0], worldMat[1], worldMat[2]);
        const sy = Math.hypot(worldMat[4], worldMat[5], worldMat[6]);
        const sz = Math.hypot(worldMat[8], worldMat[9], worldMat[10]);
        const maxScale = Math.max(sx, sy, sz);
        if (maxScale > (meshWorldScale.get(mesh) ?? 0)) meshWorldScale.set(mesh, maxScale);
      }
      for (const child of node.listChildren()) walkScale(child, worldMat);
    };
    const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    for (const child of scene.listChildren()) walkScale(child, identity);
  }

  const extents = new Map();
  for (const mesh of doc.getRoot().listMeshes()) {
    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;
    const v = [0, 0, 0];
    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute('POSITION');
      if (!pos) continue;
      for (let i = 0; i < pos.getCount(); i++) {
        pos.getElement(i, v);
        if (v[0] < minX) minX = v[0];
        if (v[0] > maxX) maxX = v[0];
        if (v[1] < minY) minY = v[1];
        if (v[1] > maxY) maxY = v[1];
        if (v[2] < minZ) minZ = v[2];
        if (v[2] > maxZ) maxZ = v[2];
      }
    }
    const localExtent = Number.isFinite(minX) ? Math.max(maxX - minX, maxY - minY, maxZ - minZ) : 1;
    extents.set(mesh, localExtent * (meshWorldScale.get(mesh) || 1));
  }
  return extents;
}

function unshiftQuantizedAttributes(doc, kttMaterials, meshExtents, isMobile, bitConfig = {}) {
  const root = doc.getRoot();
  const excludedPosMeshes = new Set();
  traverseScene(doc, (node, ancestors) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const name = node.getName() || '';
    if (
      name === 'Col_Japan_Floors' ||
      name === 'Col_Japan_Blockers' ||
      ancestors.includes('Col_Japan_Floors') ||
      ancestors.includes('Col_Japan_Blockers')
    ) {
      excludedPosMeshes.add(mesh);
    }
  });

  const posMeshBits = new Map();
  const accessorUsers = new Map();
  const largeBits = bitConfig.largePosBits ?? (isMobile ? 13 : 14);
  const smallBits = bitConfig.smallPosBits ?? (isMobile ? 11 : 12);

  for (const mesh of root.listMeshes()) {
    const bits = (meshExtents.get(mesh) ?? 1) > 4.0 ? largeBits : smallBits;
    posMeshBits.set(mesh, bits);
    const isExcluded = excludedPosMeshes.has(mesh);
    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute('POSITION');
      if (!pos || pos.getComponentType() !== 5122 || !pos.getNormalized()) continue;
      if (!accessorUsers.has(pos)) accessorUsers.set(pos, []);
      accessorUsers.get(pos).push({ mesh, isExcluded });
    }
  }

  let changed = true;
  while (changed) {
    changed = false;
    for (const users of accessorUsers.values()) {
      const excluded = users.some((u) => excludedPosMeshes.has(u.mesh) || u.isExcluded);
      const maxBits = Math.max(...users.map((u) => posMeshBits.get(u.mesh)));
      for (const u of users) {
        if (excluded && !excludedPosMeshes.has(u.mesh)) {
          excludedPosMeshes.add(u.mesh);
          changed = true;
        }
        if (posMeshBits.get(u.mesh) < maxBits) {
          posMeshBits.set(u.mesh, maxBits);
          changed = true;
        }
      }
    }
  }

  const posMeshScale = new Map();
  for (const [pos, users] of accessorUsers.entries()) {
    if (users.some((u) => excludedPosMeshes.has(u.mesh))) continue;
    const bits = posMeshBits.get(users[0].mesh);
    const maxQ = (1 << (bits - 1)) - 1;
    const arr = pos.getArray();
    let maxAbs = 0;
    for (let i = 0; i < arr.length; i++) {
      const v = Math.abs(arr[i]);
      if (v > maxAbs) maxAbs = v;
    }
    if (maxAbs <= maxQ * 1.5) continue;

    const posScale = 32767 / maxQ;
    for (let i = 0; i < arr.length; i++) arr[i] = Math.round(arr[i] / posScale);
    for (const u of users) posMeshScale.set(u.mesh, posScale);
  }

  for (const node of root.listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const scale = posMeshScale.get(mesh);
    if (!scale) continue;
    const s = node.getScale();
    node.setScale([s[0] * scale, s[1] * scale, s[2] * scale]);
  }

  // Mobile UV2 lightmap (1024px) snaps cleanly to exact power-of-two grid (low bits zeroed)
  // so Meshopt delta compression saves buffer bytes with exact 1px texel accuracy.
  const uv2Bits = bitConfig.uv2Bits ?? (isMobile ? 10 : 12);
  if (uv2Bits < 12) {
    const uv2Step = 1 << (16 - uv2Bits);
    const uv2Max = Math.min(65535, ((1 << uv2Bits) - 1) * uv2Step);
    const uv2Snapped = new Set();
    for (const mesh of root.listMeshes()) {
      for (const prim of mesh.listPrimitives()) {
        const uv2 = prim.getAttribute('TEXCOORD_1');
        if (!uv2 || uv2Snapped.has(uv2) || uv2.getComponentType() !== 5123 || !uv2.getNormalized()) continue;
        uv2Snapped.add(uv2);
        const arr = uv2.getArray();
        for (let i = 0; i < arr.length; i++) {
          arr[i] = Math.min(uv2Max, Math.max(0, Math.round(arr[i] / uv2Step) * uv2Step));
        }
      }
    }
  }

  // Mobile non-KTT UV0 on foliage/water/art (512px) snaps to 10-bit (0.5px exact texels),
  // while Detail_Atlas / Detail_Emissive keeps full 11-bit clarity for fine plaques/lanterns.
  const atlasUv0Bits = bitConfig.atlasUv0Bits ?? (isMobile ? 10 : 12);
  if (isMobile && atlasUv0Bits < 11) {
    const uv0Step = 1 << (16 - atlasUv0Bits);
    const uv0Max = Math.min(65535, ((1 << atlasUv0Bits) - 1) * uv0Step);
    const protectedAtlasUv0 = new Set();
    for (const mesh of root.listMeshes()) {
      for (const prim of mesh.listPrimitives()) {
        const uv0 = prim.getAttribute('TEXCOORD_0');
        const matName = prim.getMaterial()?.getName() || '';
        if (uv0 && /detail[_\-\s]?atlas|detail[_\-\s]?emissive/i.test(matName)) {
          protectedAtlasUv0.add(uv0);
        }
      }
    }
    const snappedNonKtt = new Set();
    for (const mesh of root.listMeshes()) {
      for (const prim of mesh.listPrimitives()) {
        const mat = prim.getMaterial();
        const uv0 = prim.getAttribute('TEXCOORD_0');
        if (
          !uv0 ||
          snappedNonKtt.has(uv0) ||
          kttMaterials.has(mat) ||
          protectedAtlasUv0.has(uv0) ||
          uv0.getComponentType() !== 5123 ||
          !uv0.getNormalized()
        ) {
          continue;
        }
        snappedNonKtt.add(uv0);
        const arr = uv0.getArray();
        for (let i = 0; i < arr.length; i++) {
          arr[i] = Math.min(uv0Max, Math.max(0, Math.round(arr[i] / uv0Step) * uv0Step));
        }
      }
    }
  }

  if (kttMaterials.size === 0) return;

  const uv0KttPrims = [];
  const uv0KttAccessors = new Set();
  const uv0NonKttAccessors = new Set();
  for (const mesh of root.listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const uv0 = prim.getAttribute('TEXCOORD_0');
      if (!uv0) continue;
      if (kttMaterials.has(prim.getMaterial())) {
        uv0KttPrims.push(prim);
        uv0KttAccessors.add(uv0);
      } else {
        uv0NonKttAccessors.add(uv0);
      }
    }
  }

  const eligibleAccessors = new Set(
    [...uv0KttAccessors].filter(
      (acc) => !uv0NonKttAccessors.has(acc) && acc.getComponentType() === 5123 && acc.getNormalized(),
    ),
  );
  if (eligibleAccessors.size === 0) return;

  const targetBits = bitConfig.kttUv0Bits ?? (isMobile ? 9 : 12);
  const kttFactor = 65535 / ((1 << targetBits) - 1);
  const unshiftedUvAccessors = new Set();
  for (const acc of eligibleAccessors) {
    const arr = acc.getArray();
    let maxVal = 0;
    for (let i = 0; i < arr.length; i++) if (arr[i] > maxVal) maxVal = arr[i];
    if (maxVal <= ((1 << targetBits) - 1) * 1.5) continue;
    unshiftedUvAccessors.add(acc);
    for (let i = 0; i < arr.length; i++) {
      arr[i] = Math.min(65535, Math.max(0, Math.round(arr[i] / kttFactor)));
    }
  }

  const scaledMaterials = new Set();
  for (const prim of uv0KttPrims) {
    const uv0 = prim.getAttribute('TEXCOORD_0');
    const mat = prim.getMaterial();
    if (!mat || !uv0 || !unshiftedUvAccessors.has(uv0) || scaledMaterials.has(mat)) continue;
    scaledMaterials.add(mat);
    for (const info of listTextureInfoByMaterial(mat)) {
      if (info.getTexCoord() !== 0) continue;
      const ext = info.getExtension('KHR_texture_transform');
      if (!ext) continue;
      const curScale = ext.getScale();
      ext.setScale([curScale[0] * kttFactor, curScale[1] * kttFactor]);
    }
  }
}

// ---------------------------------------------------------------------------
// Metrics Collection & Strict Self-Audit
// ---------------------------------------------------------------------------

function countSceneProtectedUv0Prims(doc) {
  let protectedUv0Prims = 0;
  traverseScene(doc, (node, ancestors) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const name = node.getName() || '';
    for (const prim of mesh.listPrimitives()) {
      if (isUv0ProtectedPath(name, ancestors, prim.getMaterial()) && prim.getAttribute('TEXCOORD_0')) {
        protectedUv0Prims++;
      }
    }
  });
  return protectedUv0Prims;
}

function countSceneDetailAtlasUv0Prims(doc) {
  let count = 0;
  traverseScene(doc, (node) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    for (const prim of mesh.listPrimitives()) {
      if (isDetailAtlasMaterial(prim.getMaterial()) && prim.getAttribute('TEXCOORD_0')) {
        count++;
      }
    }
  });
  return count;
}

function countSceneUv2Prims(doc) {
  let count = 0;
  traverseScene(doc, (node) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    for (const prim of mesh.listPrimitives()) {
      if (prim.getAttribute('TEXCOORD_1')) {
        count++;
      }
    }
  });
  return count;
}

function countPrimitiveNonManifoldEdges(prim) {
  if (prim.getMode() !== 4) return 0;
  const pos = prim.getAttribute('POSITION');
  if (!pos) return 0;
  const idx = prim.getIndices();
  const count = idx ? idx.getCount() : pos.getCount();
  const edgeCounts = new Map();
  const addEdge = (a, b) => {
    if (a === b) return;
    const key = a < b ? `${a}:${b}` : `${b}:${a}`;
    edgeCounts.set(key, (edgeCounts.get(key) ?? 0) + 1);
  };
  for (let i = 0; i + 2 < count; i += 3) {
    const a = idx ? idx.getScalar(i) : i;
    const b = idx ? idx.getScalar(i + 1) : i + 1;
    const c = idx ? idx.getScalar(i + 2) : i + 2;
    addEdge(a, b);
    addEdge(b, c);
    addEdge(c, a);
  }
  let nonManifold = 0;
  for (const c of edgeCounts.values()) if (c > 2) nonManifold++;
  return nonManifold;
}

function clonePlainExtras(extras) {
  if (!extras || typeof extras !== 'object') return {};
  return JSON.parse(JSON.stringify(extras));
}

function canonicalizeJson(value) {
  if (Array.isArray(value)) return value.map(canonicalizeJson);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value).sort()) {
      out[key] = canonicalizeJson(value[key]);
    }
    return out;
  }
  return value;
}

function extrasEqual(a, b) {
  return JSON.stringify(canonicalizeJson(a ?? {})) === JSON.stringify(canonicalizeJson(b ?? {}));
}

function quatDistance(a, b) {
  let dPos = 0;
  let dNeg = 0;
  for (let i = 0; i < 4; i++) {
    dPos = Math.max(dPos, Math.abs(a[i] - b[i]));
    dNeg = Math.max(dNeg, Math.abs(a[i] + b[i]));
  }
  return Math.min(dPos, dNeg);
}

function vec3MaxDiff(a, b) {
  return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
}

function createSyntheticTestMesh(doc, name, material, buffer, yOffset = 0, radius = 0.14) {
  const positions = new Float32Array([
    0, yOffset + radius, 0,
    -radius, yOffset - radius * 0.5, radius * 0.65,
    radius, yOffset - radius * 0.5, radius * 0.65,
    0, yOffset - radius * 0.5, -radius,
  ]);
  const normals = new Float32Array([
    0, 1, 0,
    -0.577, -0.577, 0.577,
    0.577, -0.577, 0.577,
    0, -0.577, -0.816,
  ]);
  const indices = new Uint16Array([
    0, 1, 2,
    0, 2, 3,
    0, 3, 1,
    1, 3, 2,
  ]);
  const posAcc = doc.createAccessor(`${name}_pos`).setType('VEC3').setArray(positions).setBuffer(buffer);
  const normAcc = doc.createAccessor(`${name}_norm`).setType('VEC3').setArray(normals).setBuffer(buffer);
  const idxAcc = doc.createAccessor(`${name}_idx`).setType('SCALAR').setArray(indices).setBuffer(buffer);
  const prim = doc
    .createPrimitive()
    .setMode(4)
    .setMaterial(material)
    .setAttribute('POSITION', posAcc)
    .setAttribute('NORMAL', normAcc)
    .setIndices(idxAcc);
  return doc.createMesh(name).addPrimitive(prim);
}

function injectDryTestSyntheticNodes(doc) {
  const root = doc.getRoot();
  const scene = root.getDefaultScene() ?? root.listScenes()[0] ?? doc.createScene('Scene');
  const buffer = root.listBuffers()[0] ?? doc.createBuffer('DryTestBuffer');

  const syntheticAnchorMat = doc
    .createMaterial('Mat_DryTest_Accent')
    .setBaseColorFactor([0.75, 0.24, 0.18, 1.0])
    .setMetallicFactor(0.0)
    .setRoughnessFactor(0.45);
  const syntheticStaticMat = doc
    .createMaterial('Mat_DryTest_Static')
    .setBaseColorFactor([0.38, 0.34, 0.30, 1.0])
    .setMetallicFactor(0.0)
    .setRoughnessFactor(0.75);

  const camerasGroup = doc
    .createNode('Japan_Cameras_POIs')
    .setTranslation([0, 0, 0])
    .setExtras({ schemaVersion: '1.0.0', source: 'blender-dry-test' });
  scene.addChild(camerasGroup);

  const chapterSpecs = [
    ['panorama', [0.0, 14.5, 25.0], [0.0, 1.8, 0.0], 44],
    ['torii_vending', [-1.8, 3.2, 18.6], [-2.2, 1.8, 11.4], 42],
    ['tea_zen', [19.5, 4.4, 9.2], [12.8, 1.4, 3.4], 40],
    ['inari_shrine', [17.4, 4.8, -6.2], [12.2, 2.2, -12.4], 42],
    ['onsen_bamboo', [-17.8, 3.6, -5.6], [-12.6, 0.75, -10.8], 42],
    ['nordic_cabin', [9.2, 5.2, 11.4], [0.0, 2.4, -0.5], 44],
  ];
  chapterSpecs.forEach(([chapterId, camPos, targetPos, fov], idx) => {
    const pad = String(idx).padStart(2, '0');
    const camNode = doc
      .createNode(`Cam_Story_${pad}`)
      .setTranslation(camPos)
      .setExtras({ chapterId, index: idx, fov });
    if (idx === 0) {
      camNode.setRotation([0, 0.3826834, 0, 0.9238795]);
    }
    const tgtNode = doc
      .createNode(`Cam_Target_${pad}`)
      .setTranslation(targetPos)
      .setExtras({ chapterId, index: idx });
    camerasGroup.addChild(camNode);
    camerasGroup.addChild(tgtNode);
  });

  const poiSpecs = [
    ['POI_01_Torii', 'torii', [-4.2, 2.2, 12.2], [2.5, 2.2, 1.4]],
    ['POI_02_Vending', 'vending', [3.4, 1.15, 10.6], [0.95, 1.15, 0.75]],
    ['POI_03_Tea_Pavilion', 'tea_pavilion', [13.4, 1.55, 5.2], [2.6, 1.9, 2.6]],
    ['POI_04_Shishi_Koi', 'shishi_koi', [11.8, 0.55, 1.6], [2.2, 1.1, 2.6]],
    ['POI_05_Inari_Shrine', 'inari_shrine', [12.2, 2.25, -12.4], [2.4, 2.1, 2.2]],
    ['POI_06_Onsen', 'onsen', [-12.6, 0.75, -10.8], [2.7, 1.2, 2.5]],
  ];
  for (const [nodeName, poiId, pos, halfExtents] of poiSpecs) {
    const poiNode = doc
      .createNode(nodeName)
      .setTranslation(pos)
      .setExtras({ poiId, halfExtents });
    camerasGroup.addChild(poiNode);
  }

  const dynamicGroup = doc.createNode('Japan_Dynamic').setTranslation([0, 0, 0]);
  scene.addChild(dynamicGroup);

  const furinPivot = doc
    .createNode('Furin_WindChime_Pivot')
    .setTranslation([11.46, 2.625, 7.68])
    .setExtras({ pivotRole: 'furin_sway', axis: 'xz' });
  const furinChild = doc
    .createNode('Detail_10_Tea_Furin')
    .setTranslation([0, 0, 0])
    .setExtras({ animatedPart: 'furin' })
    .setMesh(createSyntheticTestMesh(doc, 'Detail_10_Tea_Furin_Mesh', syntheticAnchorMat, buffer, -0.22, 0.08));
  furinPivot.addChild(furinChild);
  dynamicGroup.addChild(furinPivot);

  const ukibunePivot = doc
    .createNode('Ukibune_Sake_Tray_Pivot')
    .setTranslation([-12.5, 0.22, -10.72])
    .setExtras({ pivotRole: 'ukibune_bob', waterlineY: 0.22 });
  const ukibuneChild = doc
    .createNode('Detail_17_Floating_Sake_Tray')
    .setTranslation([0, 0, 0])
    .setExtras({ animatedPart: 'ukibune' })
    .setMesh(createSyntheticTestMesh(doc, 'Detail_17_Floating_Sake_Tray_Mesh', syntheticAnchorMat, buffer, 0.02, 0.14));
  ukibunePivot.addChild(ukibuneChild);
  dynamicGroup.addChild(ukibunePivot);

  const staticGroup = doc.createNode('Japan_Static').setTranslation([0, 0, 0]);
  scene.addChild(staticGroup);

  const mockStaticA = doc
    .createNode('Detail_98_Mock_Static_A')
    .setTranslation([1.5, 0.2, 1.5])
    .setMesh(createSyntheticTestMesh(doc, 'Detail_98_Mock_Static_A_Mesh', syntheticStaticMat, buffer, 0.0, 0.12));
  const mockStaticB = doc
    .createNode('Detail_99_Mock_Static_B')
    .setTranslation([-1.5, 0.2, -1.5])
    .setMesh(createSyntheticTestMesh(doc, 'Detail_99_Mock_Static_B_Mesh', syntheticStaticMat, buffer, 0.0, 0.12));
  staticGroup.addChild(mockStaticA);
  staticGroup.addChild(mockStaticB);
}

async function collectMetrics(doc) {
  const root = doc.getRoot();
  const nodePositions = new Map();
  const nodeRecords = new Map();
  const nodeSubtreeTriangles = new Map();
  const directMeshNodes = new Set();
  const anchorNodes = [];
  const liveAnimatedPivotNodes = [];

  let meshNodeCount = 0;
  let totalTriangles = 0;
  let drawCallEstimate = 0;
  let visibleDrawCalls = 0;
  let protectedUv0PrimCount = 0;
  let detailAtlasUv0PrimCount = 0;
  let detailAtlasWhiteColor0PrimCount = 0;
  let texturedColor0LeakCount = 0;
  let uv2PrimCount = 0;
  let uv2MeshCount = 0;
  const staticMissingUv2 = [];
  const invalidUv2Meshes = [];
  const unmergedDetailNodes = [];
  let colFloorsMeshes = 0;
  let colFloorsTris = 0;
  let colBlockersMeshes = 0;
  let colBlockersTris = 0;
  let colNonManifoldEdges = 0;

  traverseScene(doc, (node, ancestors) => {
    const name = node.getName() || '';
    const mesh = node.getMesh();
    if (name && !nodePositions.has(name)) {
      const worldTranslation = [...node.getWorldTranslation()];
      nodePositions.set(name, worldTranslation);
      nodeRecords.set(name, {
        worldTranslation,
        translation: [...node.getTranslation()],
        rotation: [...node.getRotation()],
        scale: [...node.getScale()],
        parentName: ancestors.length > 0 ? ancestors[ancestors.length - 1] : null,
        ancestors: [...ancestors],
        hasMesh: Boolean(mesh),
        extras: clonePlainExtras(node.getExtras()),
      });
      if (isCameraOrPoiAnchorName(name)) anchorNodes.push(name);
      if (isLiveAnimatedPivotOrChildName(name)) liveAnimatedPivotNodes.push(name);
    }

    if (!mesh) return;
    if (name) directMeshNodes.add(name);

    meshNodeCount++;
    const instances = getNodeInstanceCount(node);
    const prims = mesh.listPrimitives();
    const inFloors = name === 'Col_Japan_Floors' || ancestors.includes('Col_Japan_Floors');
    const inBlockers = name === 'Col_Japan_Blockers' || ancestors.includes('Col_Japan_Blockers');
    const inCollision = inFloors || inBlockers;
    const inDynamic = name === 'Japan_Dynamic' || ancestors.includes('Japan_Dynamic');
    const inEmissive = name === 'Japan_Emissive' || ancestors.includes('Japan_Emissive') || name.startsWith('Emissive_');
    const inWater = name === 'Japan_Water' || ancestors.includes('Japan_Water') || WATER_NAME_SET.has(name);
    if (
      /^(?:Emissive_)?(?:Detail|W2)_\d+/i.test(name) &&
      !isLiveAnimatedPivotOrChildName(name) &&
      !inDynamic
    ) {
      unmergedDetailNodes.push(name);
    }

    if (inFloors) colFloorsMeshes++;
    if (inBlockers) colBlockersMeshes++;

    drawCallEstimate += prims.length;
    if (!inCollision) visibleDrawCalls += prims.length;

    let meshHasUv2 = false;
    let nodeTris = 0;
    for (const prim of prims) {
      const primTris = getPrimitiveTriangleCount(prim);
      nodeTris += primTris * instances;
      totalTriangles += primTris * instances;
      if (inFloors) colFloorsTris += primTris * instances;
      if (inBlockers) colBlockersTris += primTris * instances;
      if (inCollision) colNonManifoldEdges += countPrimitiveNonManifoldEdges(prim);
      const mat = prim.getMaterial();
      const matName = mat?.getName() || '';
      if (isUv0ProtectedPath(name, ancestors, mat) && prim.getAttribute('TEXCOORD_0')) {
        protectedUv0PrimCount++;
      }
      if (isDetailAtlasMaterial(mat)) {
        if (prim.getAttribute('TEXCOORD_0')) detailAtlasUv0PrimCount++;
        const colAcc = prim.getAttribute('COLOR_0');
        if (colAcc && isUniformWhiteColor0(colAcc, 0.99)) {
          detailAtlasWhiteColor0PrimCount++;
        }
      }
      if (isColor0ForbiddenMaterial(mat) && prim.getAttribute('COLOR_0')) {
        texturedColor0LeakCount++;
      }
      const uv2 = prim.getAttribute('TEXCOORD_1');
      if (uv2) {
        uv2PrimCount++;
        meshHasUv2 = true;
        const arr = uv2.getArray();
        let bad = !arr || arr.length === 0;
        if (!bad) {
          const isNormU16 = uv2.getComponentType() === 5123 && uv2.getNormalized();
          const scale = isNormU16 ? 1 / 65535 : 1;
          for (let i = 0; i < arr.length; i++) {
            const v = arr[i] * scale;
            if (!Number.isFinite(v) || v < -0.02 || v > 1.02) {
              bad = true;
              break;
            }
          }
        }
        if (bad) invalidUv2Meshes.push(`${name || mesh.getName() || 'mesh'}(${matName})`);
      } else if (
        !inCollision &&
        !inDynamic &&
        !inEmissive &&
        !inWater &&
        STATIC_BAKED_UV2_MATERIALS.has(matName)
      ) {
        staticMissingUv2.push(`${name || mesh.getName() || 'mesh'}(${matName})`);
      }
    }
    if (meshHasUv2) uv2MeshCount++;
    if (nodeTris > 0) {
      if (name) nodeSubtreeTriangles.set(name, (nodeSubtreeTriangles.get(name) ?? 0) + nodeTris);
      for (const anc of ancestors) {
        if (anc) nodeSubtreeTriangles.set(anc, (nodeSubtreeTriangles.get(anc) ?? 0) + nodeTris);
      }
    }
  });

  const matsWithForbiddenExts = [];
  const forbiddenFallbackMaterials = [];
  for (const mat of root.listMaterials()) {
    const mName = mat.getName() || '';
    const leaking = STRIPPABLE_MATERIAL_EXTENSIONS.filter((e) => Boolean(mat.getExtension(e)));
    if (leaking.length > 0) {
      matsWithForbiddenExts.push(`${mName || 'unnamed'}(${leaking.join(',')})`);
    }
    if (
      FALLBACK_VERTEX_COLOR_MAT_RE.test(mName) ||
      /^Mat_JP_[A-Za-z0-9_]+\.\d{3}$/.test(mName)
    ) {
      forbiddenFallbackMaterials.push(mName);
    }
  }

  let uniqueTriangles = 0;
  for (const mesh of root.listMeshes()) {
    for (const prim of mesh.listPrimitives()) uniqueTriangles += getPrimitiveTriangleCount(prim);
  }

  let maxTextureDim = 0;
  const textureInfos = [];
  for (const tex of root.listTextures()) {
    let sz = tex.getSize();
    let hasAlpha = null;
    const img = tex.getImage();
    if (img) {
      const meta = await sharp(img).metadata().catch(() => null);
      if (!sz && meta?.width && meta?.height) sz = [meta.width, meta.height];
      if (meta) hasAlpha = Boolean(meta.hasAlpha);
    }
    if (sz) maxTextureDim = Math.max(maxTextureDim, sz[0], sz[1]);
    textureInfos.push({
      name: tex.getName() || '',
      uri: tex.getURI() || '',
      mimeType: tex.getMimeType() || '',
      size: sz ? [...sz] : null,
      hasAlpha,
      bytes: img?.byteLength ?? 0,
      kb: Number(((img?.byteLength ?? 0) / 1024).toFixed(2)),
      isDetailAtlas: isDetailAtlasTexture(tex),
      isSeamlessPbr: isSeamlessPbrTexture(tex),
      isFoliageAtlas: isFoliageAtlasTexture(tex),
    });
  }

  const extensionsUsed = root
    .listExtensionsUsed()
    .map((ext) => ext.extensionName ?? ext.getName?.() ?? String(ext));

  const scene = root.getDefaultScene() ?? root.listScenes()[0];
  const sceneBounds = scene && meshNodeCount > 0 ? getBounds(scene) : null;

  return {
    uniqueMeshCount: root.listMeshes().length,
    meshNodeCount,
    uniqueTriangles,
    totalTriangles,
    drawCallEstimate,
    visibleDrawCalls,
    materialCount: root.listMaterials().length,
    textureCount: root.listTextures().length,
    maxTextureDim,
    textureInfos,
    protectedUv0PrimCount,
    detailAtlasUv0PrimCount,
    detailAtlasWhiteColor0PrimCount,
    texturedColor0LeakCount,
    uv2PrimCount,
    uv2MeshCount,
    staticMissingUv2,
    invalidUv2Meshes,
    unmergedDetailNodes,
    matsWithForbiddenExts,
    forbiddenFallbackMaterials,
    colFloorsMeshes,
    colFloorsTris,
    colBlockersMeshes,
    colBlockersTris,
    colNonManifoldEdges,
    extensionsUsed,
    nodePositions,
    nodeRecords,
    nodeSubtreeTriangles,
    anchorNodes,
    liveAnimatedPivotNodes,
    directMeshNodes,
    sceneBounds,
  };
}

function validateGlbHeader(filePath) {
  const stat = fs.statSync(filePath);
  if (stat.size < 20) throw new Error(`Invalid GLB file (too small: ${stat.size} B): ${filePath}`);
  const fd = fs.openSync(filePath, 'r');
  try {
    const header = Buffer.alloc(12);
    fs.readSync(fd, header, 0, 12, 0);
    const magic = header.toString('ascii', 0, 4);
    const version = header.readUInt32LE(4);
    const length = header.readUInt32LE(8);
    if (magic !== 'glTF' || version !== 2 || length !== stat.size) {
      throw new Error(
        `Invalid GLB header at ${filePath}: magic=${magic}, version=${version}, length=${length} vs size=${stat.size}`,
      );
    }
  } finally {
    fs.closeSync(fd);
  }
  return stat.size;
}

function distance3(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function auditOutput({
  outputPath,
  outputBytes,
  inMetrics,
  expectedUv0Prims,
  expectedDetailUv0Prims,
  expectedUv2Prims,
  outMetrics,
  contract,
  opts,
}) {
  const errors = [];
  const warnings = [];
  const maxBytes = Math.round(opts.maxSizeMb * BYTES_PER_MB);
  const warnBytes = Math.round(opts.warnSizeMb * BYTES_PER_MB);

  const sizeExceeded = outputBytes > maxBytes;
  if (sizeExceeded) {
    errors.push(
      `Output size ${outputBytes} B (${(outputBytes / BYTES_PER_MB).toFixed(3)} MB) must be <= ${opts.maxSizeMb.toFixed(2)} MB`,
    );
  } else if (outputBytes > warnBytes) {
    warnings.push(
      `Output size ${(outputBytes / BYTES_PER_MB).toFixed(3)} MB exceeds soft warning ${opts.warnSizeMb.toFixed(2)} MB`,
    );
  }

  if (outMetrics.meshNodeCount > 0 && !outMetrics.extensionsUsed.includes('EXT_meshopt_compression')) {
    errors.push('Missing EXT_meshopt_compression in exported GLB extensionsUsed');
  }

  const inDetailAtlases = inMetrics.textureInfos.filter((t) => t.isDetailAtlas);
  const outDetailAtlases = outMetrics.textureInfos.filter((t) => t.isDetailAtlas);
  if (inDetailAtlases.length > 0 && outDetailAtlases.length < inDetailAtlases.length) {
    errors.push(
      `Detail/Sanctuary Art atlas dropped during optimization: input=${inDetailAtlases.length}, output=${outDetailAtlases.length}`,
    );
  }

  const inSeamlessPbr = inMetrics.textureInfos.filter((t) => t.isSeamlessPbr);
  const outSeamlessPbr = outMetrics.textureInfos.filter((t) => t.isSeamlessPbr);
  if (inSeamlessPbr.length > 0 && outSeamlessPbr.length < inSeamlessPbr.length) {
    errors.push(
      `Seamless PBR albedo texture dropped during optimization: input=${inSeamlessPbr.length}, output=${outSeamlessPbr.length}`,
    );
  }

  for (const tex of outMetrics.textureInfos) {
    const texLabel = tex.name || tex.uri || 'unnamed';
    const maxDim = tex.size ? Math.max(tex.size[0], tex.size[1]) : 0;

    if (tex.isDetailAtlas) {
      if (tex.mimeType !== 'image/webp') {
        errors.push(`Atlas "${texLabel}" must be WebP, got ${tex.mimeType}`);
      }
      if (tex.hasAlpha !== false) {
        errors.push(`Atlas "${texLabel}" must be opaque WebP (hasAlpha=false), got ${tex.hasAlpha}`);
      }
      if (maxDim > opts.maxDetailAtlasDim) {
        errors.push(
          `Atlas "${texLabel}" dimensions ${tex.size?.join('x')} exceed ${opts.maxDetailAtlasDim}px`,
        );
      }
      if (tex.bytes >= opts.maxDetailAtlasBytes) {
        errors.push(
          `Atlas "${texLabel}" size ${tex.bytes} B (${tex.kb} KB) must be < ${opts.maxDetailAtlasBytes} B (${Math.round(opts.maxDetailAtlasBytes / 1024)} KB)`,
        );
      }
    } else if (tex.isSeamlessPbr) {
      if (tex.mimeType !== 'image/webp') {
        errors.push(`Seamless PBR "${texLabel}" must be WebP, got ${tex.mimeType}`);
      }
      if (tex.hasAlpha !== false) {
        errors.push(`Seamless PBR "${texLabel}" must be opaque WebP (hasAlpha=false), got ${tex.hasAlpha}`);
      }
      if (maxDim > opts.maxSeamlessPbrDim) {
        errors.push(
          `Seamless PBR "${texLabel}" dimensions ${tex.size?.join('x')} exceed ${opts.maxSeamlessPbrDim}px`,
        );
      }
      if (tex.bytes >= opts.maxSeamlessPbrBytes) {
        errors.push(
          `Seamless PBR "${texLabel}" size ${tex.bytes} B (${tex.kb} KB) must be < ${opts.maxSeamlessPbrBytes} B (${Math.round(opts.maxSeamlessPbrBytes / 1024)} KB)`,
        );
      }
    } else if (tex.isFoliageAtlas) {
      if (tex.mimeType !== 'image/webp') {
        errors.push(`Japan_Foliage_Atlas "${texLabel}" must be WebP, got ${tex.mimeType}`);
      }
      if (tex.hasAlpha !== true) {
        errors.push(`Japan_Foliage_Atlas "${texLabel}" must preserve alpha (hasAlpha=true)`);
      }
      if (maxDim > NON_ATLAS_MAX_DIM) {
        errors.push(`Japan_Foliage_Atlas "${texLabel}" exceeds 512px (${tex.size?.join('x')})`);
      }
    } else if (maxDim > Math.min(NON_ATLAS_MAX_DIM, opts.maxTexSize)) {
      errors.push(
        `Non-atlas texture "${texLabel}" dimensions ${tex.size?.join('x')} exceed forbidden > 512px cap`,
      );
    }
  }

  if (outMetrics.protectedUv0PrimCount < expectedUv0Prims) {
    errors.push(
      `Protected UV0 stripped on Japan_Foliage/Japan_Water/Detail_Atlas: expected=${expectedUv0Prims}, output=${outMetrics.protectedUv0PrimCount}`,
    );
  }
  if (outMetrics.detailAtlasUv0PrimCount < expectedDetailUv0Prims) {
    errors.push(
      `Detail atlas UV0 stripped: expected=${expectedDetailUv0Prims}, output=${outMetrics.detailAtlasUv0PrimCount}`,
    );
  }
  if (outMetrics.detailAtlasWhiteColor0PrimCount > 0) {
    errors.push(
      `Found ${outMetrics.detailAtlasWhiteColor0PrimCount} Detail_Atlas primitive(s) carrying redundant white COLOR_0`,
    );
  }
  if (outMetrics.texturedColor0LeakCount > 0) {
    errors.push(
      `Found ${outMetrics.texturedColor0LeakCount} seamless PBR / atlas / metallic primitive(s) leaking forbidden COLOR_0`,
    );
  }
  if (!opts.dryTest) {
    if (outMetrics.uv2PrimCount === 0) {
      errors.push('Output GLB contains 0 TEXCOORD_1 (UV2 lightmap) primitives (expected > 0)');
    } else if (outMetrics.uv2PrimCount < expectedUv2Prims) {
      errors.push(
        `TEXCOORD_1 (UV2) stripped during quantization/meshopt: expected=${expectedUv2Prims}, output=${outMetrics.uv2PrimCount}`,
      );
    }
    if (outMetrics.staticMissingUv2.length > 0) {
      errors.push(
        `Static baked primitives missing TEXCOORD_1 (UV2): ${outMetrics.staticMissingUv2.slice(0, 8).join(', ')}`,
      );
    }
  }
  if (outMetrics.invalidUv2Meshes.length > 0) {
    errors.push(
      `Invalid/out-of-range TEXCOORD_1 detected on: ${outMetrics.invalidUv2Meshes.slice(0, 8).join(', ')}`,
    );
  }

  if (outMetrics.matsWithForbiddenExts.length > 0) {
    errors.push(
      `Materials still carry forbidden specular/clearcoat/sheen: ${outMetrics.matsWithForbiddenExts.join(', ')}`,
    );
  }

  if (!opts.dryTest && outMetrics.unmergedDetailNodes.length > 0) {
    errors.push(
      `Unmerged Detail_* nodes remain outside Japan_Static_Merged/Emissive_Japan_Merged: ${outMetrics.unmergedDetailNodes.slice(0, 10).join(', ')}`,
    );
  }

  if (!opts.dryTest && outMetrics.forbiddenFallbackMaterials.length > 0) {
    errors.push(
      `Unconsolidated fallback/duplicate materials remain (would compile extra WebGL shader programs): ${outMetrics.forbiddenFallbackMaterials.join(', ')}`,
    );
  }

  if (opts.maxMaterials && outMetrics.materialCount > opts.maxMaterials) {
    errors.push(`Material count ${outMetrics.materialCount} exceeds budget <= ${opts.maxMaterials}`);
  }

  if (opts.maxVisiblePrims && outMetrics.visibleDrawCalls > opts.maxVisiblePrims) {
    errors.push(`Visible primitives ${outMetrics.visibleDrawCalls} exceeds budget <= ${opts.maxVisiblePrims}`);
  }

  if (inMetrics.sceneBounds && outMetrics.sceneBounds) {
    const minDrift = distance3(inMetrics.sceneBounds.min, outMetrics.sceneBounds.min);
    const maxDrift = distance3(inMetrics.sceneBounds.max, outMetrics.sceneBounds.max);
    const boundsTol = opts.profile === 'mobile' ? 0.08 : 0.02;
    if (minDrift > boundsTol || maxDrift > boundsTol) {
      errors.push(
        `Scene world bounds drifted (minDrift=${minDrift.toFixed(4)}m, maxDrift=${maxDrift.toFixed(4)}m > ${boundsTol}m)`,
      );
    }
  }

  const preservedGroups = [];
  const preservedProps = [];
  const preservedAnimatedPivots = [];
  const preservedCameraPoiAnchors = [];
  const preservedLiveAnimatedPivots = [];
  const preservedKoi = [];
  const preservedCranes = [];
  const preservedWater = [];
  let preservedAnchorExtrasCount = 0;
  let maxPivotDriftM = 0;

  // Strictly verify 100% survival of Blender-authored camera/POI anchors & live animated pivots
  // (names, transforms, hierarchy, glTF extras, and non-empty dynamic meshes) across both
  // --dry-test and production builds.
  for (const anchorName of inMetrics.anchorNodes) {
    const inRec = inMetrics.nodeRecords.get(anchorName);
    const outRec = outMetrics.nodeRecords.get(anchorName);
    if (!outRec) {
      errors.push(`Protected camera/POI anchor node dropped: ${anchorName}`);
      continue;
    }
    preservedCameraPoiAnchors.push(anchorName);
    const dPos = distance3(inRec.worldTranslation, outRec.worldTranslation);
    if (dPos > maxPivotDriftM) maxPivotDriftM = dPos;
    if (dPos > PIVOT_TOLERANCE_M) {
      errors.push(
        `Anchor world position drifted for ${anchorName}: ${dPos.toFixed(5)}m > ${PIVOT_TOLERANCE_M}m`,
      );
    }
    const dRot = quatDistance(inRec.rotation, outRec.rotation);
    if (dRot > 1e-4) {
      errors.push(`Anchor rotation drifted for ${anchorName}: maxQuatDiff=${dRot.toFixed(5)}`);
    }
    const dScale = vec3MaxDiff(inRec.scale, outRec.scale);
    if (dScale > 1e-4) {
      errors.push(`Anchor scale drifted for ${anchorName}: maxScaleDiff=${dScale.toFixed(5)}`);
    }
    if (!extrasEqual(inRec.extras, outRec.extras)) {
      errors.push(
        `glTF extras altered or stripped on anchor ${anchorName}: in=${JSON.stringify(inRec.extras)} out=${JSON.stringify(outRec.extras)}`,
      );
    } else if (Object.keys(inRec.extras).length > 0) {
      preservedAnchorExtrasCount++;
    }
    if (
      anchorName !== 'Japan_Cameras_POIs' &&
      inRec.ancestors.includes('Japan_Cameras_POIs') &&
      !outRec.ancestors.includes('Japan_Cameras_POIs')
    ) {
      errors.push(`Anchor ${anchorName} lost parent Japan_Cameras_POIs`);
    }
  }

  for (const dynName of inMetrics.liveAnimatedPivotNodes) {
    const inRec = inMetrics.nodeRecords.get(dynName);
    const outRec = outMetrics.nodeRecords.get(dynName);
    if (!outRec) {
      errors.push(`Protected live animated pivot/mesh dropped: ${dynName}`);
      continue;
    }
    preservedLiveAnimatedPivots.push(dynName);
    const dPos = distance3(inRec.worldTranslation, outRec.worldTranslation);
    if (dPos > maxPivotDriftM) maxPivotDriftM = dPos;
    if (dPos > PIVOT_TOLERANCE_M) {
      errors.push(
        `Live animated pivot drifted for ${dynName}: ${dPos.toFixed(5)}m > ${PIVOT_TOLERANCE_M}m`,
      );
    }
    const dRot = quatDistance(inRec.rotation, outRec.rotation);
    if (dRot > 1e-4) {
      errors.push(`Live animated pivot rotation drifted for ${dynName}: maxQuatDiff=${dRot.toFixed(5)}`);
    }
    const dScale = vec3MaxDiff(inRec.scale, outRec.scale);
    if (dScale > 1e-4) {
      errors.push(`Live animated pivot scale drifted for ${dynName}: maxScaleDiff=${dScale.toFixed(5)}`);
    }
    if (!extrasEqual(inRec.extras, outRec.extras)) {
      errors.push(
        `glTF extras altered or stripped on live pivot ${dynName}: in=${JSON.stringify(inRec.extras)} out=${JSON.stringify(outRec.extras)}`,
      );
    }
    if (inRec.ancestors.includes('Japan_Dynamic') && !outRec.ancestors.includes('Japan_Dynamic')) {
      errors.push(`Live animated pivot ${dynName} escaped Japan_Dynamic`);
    }
    if (outRec.ancestors.includes('Japan_Static_Merged')) {
      errors.push(`Live animated pivot ${dynName} was wrongly merged into Japan_Static_Merged`);
    }
    const inTris = inMetrics.nodeSubtreeTriangles.get(dynName) ?? 0;
    const outTris = outMetrics.nodeSubtreeTriangles.get(dynName) ?? 0;
    if (inTris > 0 && outTris <= 0) {
      errors.push(`Live animated pivot ${dynName} lost its mesh triangles (in=${inTris}, out=${outTris})`);
    }
  }

  if (opts.dryTest) {
    for (const [name, inPos] of inMetrics.nodePositions.entries()) {
      if (/^Detail_9[89]_Mock_Static_/i.test(name)) continue;
      const outPos = outMetrics.nodePositions.get(name);
      if (!outPos) {
        errors.push(`Named node dropped during dry-test optimization: ${name}`);
      } else if (
        (contract.structuralGroups.includes(name) || isPivotProtectedName(name)) &&
        distance3(inPos, outPos) > PIVOT_TOLERANCE_M
      ) {
        const d = distance3(inPos, outPos);
        if (d > maxPivotDriftM) maxPivotDriftM = d;
        errors.push(`Node pivot drifted for ${name}: ${d.toFixed(5)}m > ${PIVOT_TOLERANCE_M}m`);
      }
    }
    if (!outMetrics.nodeRecords.has('Japan_Static_Merged')) {
      errors.push('Dry-test failed to merge static Detail_98/99 mock siblings into Japan_Static_Merged');
    }
    if (
      outMetrics.nodeRecords.has('Detail_98_Mock_Static_A') ||
      outMetrics.nodeRecords.has('Detail_99_Mock_Static_B')
    ) {
      errors.push('Dry-test static mock Detail_98/99 siblings remained unmerged');
    }
    if (outMetrics.unmergedDetailNodes.length > 0) {
      errors.push(
        `Dry-test unexpectedly flagged unmerged detail nodes: ${outMetrics.unmergedDetailNodes.join(', ')}`,
      );
    }
    const requiredDryTestAnchors = [
      'Japan_Cameras_POIs',
      ...Array.from({ length: 6 }, (_, i) => `Cam_Story_0${i}`),
      ...Array.from({ length: 6 }, (_, i) => `Cam_Target_0${i}`),
      'POI_01_Torii',
      'POI_02_Vending',
      'POI_03_Tea_Pavilion',
      'POI_04_Shishi_Koi',
      'POI_05_Inari_Shrine',
      'POI_06_Onsen',
    ];
    for (const reqAnchor of requiredDryTestAnchors) {
      if (!preservedCameraPoiAnchors.includes(reqAnchor)) {
        errors.push(`Dry-test missing preserved camera/POI anchor: ${reqAnchor}`);
      }
    }
    for (const reqPivot of [
      'Furin_WindChime_Pivot',
      'Detail_10_Tea_Furin',
      'Ukibune_Sake_Tray_Pivot',
      'Detail_17_Floating_Sake_Tray',
    ]) {
      if (!preservedLiveAnimatedPivots.includes(reqPivot)) {
        errors.push(`Dry-test missing preserved live animated pivot/mesh: ${reqPivot}`);
      }
    }
    if (outMetrics.totalTriangles <= 0) errors.push('Dry-test output contains 0 triangles');
  } else {
    const checkPivotGroup = (names, outList, label, enforcePivot) => {
      for (const name of names) {
        const outPos = outMetrics.nodePositions.get(name);
        if (!outPos) {
          errors.push(`Missing required ${label}: ${name}`);
          continue;
        }
        outList.push(name);
        if (!enforcePivot) continue;
        const inPos = inMetrics.nodePositions.get(name);
        if (inPos) {
          const d = distance3(inPos, outPos);
          if (d > maxPivotDriftM) maxPivotDriftM = d;
          if (d > PIVOT_TOLERANCE_M) {
            errors.push(
              `Pivot drift on ${name}: ${d.toFixed(5)}m > ${PIVOT_TOLERANCE_M}m (in=${inPos}, out=${outPos})`,
            );
          }
        }
      }
    };

    checkPivotGroup(contract.structuralGroups, preservedGroups, 'structural group', true);
    checkPivotGroup(contract.propNames, preservedProps, 'Prop_* node', true);
    checkPivotGroup(contract.animatedPivots, preservedAnimatedPivots, 'animated pivot', true);
    checkPivotGroup(contract.koiNames, preservedKoi, 'Koi_Fish_*', true);
    const presentInputCranes = contract.craneNames.filter((n) => inMetrics.nodePositions.has(n));
    checkPivotGroup(presentInputCranes, preservedCranes, 'optional Collectible_Crane_*', true);
    checkPivotGroup(contract.waterNames, preservedWater, 'water mesh', false);

    for (const emName of DISTINCT_EMISSIVE_NAMES) {
      if (inMetrics.nodePositions.has(emName) && !outMetrics.nodePositions.has(emName)) {
        errors.push(`Distinct emissive node ${emName} missing from output`);
      }
    }
    for (const fabName of DISTINCT_FABRIC_ART_NAMES) {
      if (inMetrics.nodePositions.has(fabName) && !outMetrics.nodePositions.has(fabName)) {
        errors.push(`Distinct breezy fabric node ${fabName} missing from output`);
      }
    }

    for (const waterName of contract.waterNames) {
      if (!outMetrics.directMeshNodes.has(waterName)) {
        errors.push(`Water node ${waterName} must remain a direct mesh node`);
      }
    }

    if (outMetrics.colFloorsMeshes === 0 || outMetrics.colFloorsTris === 0) {
      errors.push('Col_Japan_Floors contains 0 meshes/triangles');
    } else if (inMetrics.colFloorsTris > 0 && outMetrics.colFloorsTris !== inMetrics.colFloorsTris) {
      errors.push(
        `Col_Japan_Floors triangle count changed: in=${inMetrics.colFloorsTris}, out=${outMetrics.colFloorsTris}`,
      );
    }

    if (outMetrics.colBlockersMeshes === 0 || outMetrics.colBlockersTris === 0) {
      errors.push('Col_Japan_Blockers contains 0 meshes/triangles');
    } else if (inMetrics.colBlockersTris > 0 && outMetrics.colBlockersTris !== inMetrics.colBlockersTris) {
      errors.push(
        `Col_Japan_Blockers triangle count changed: in=${inMetrics.colBlockersTris}, out=${outMetrics.colBlockersTris}`,
      );
    }

    if (outMetrics.colNonManifoldEdges > inMetrics.colNonManifoldEdges) {
      errors.push(
        `Collider optimization introduced non-manifold edges: in=${inMetrics.colNonManifoldEdges}, out=${outMetrics.colNonManifoldEdges}`,
      );
    }

    if (
      opts.maxTriangles !== null &&
      outMetrics.totalTriangles > opts.maxTriangles
    ) {
      errors.push(
        `Profile "${opts.profile}" triangles ${outMetrics.totalTriangles} exceeds max ${opts.maxTriangles}`,
      );
    } else if (
      opts.minTriangles !== null &&
      inMetrics.totalTriangles >= opts.minTriangles &&
      outMetrics.totalTriangles < opts.minTriangles
    ) {
      errors.push(
        `Profile "${opts.profile}" over-decimated triangles ${outMetrics.totalTriangles} below ${opts.minTriangles} (input=${inMetrics.totalTriangles})`,
      );
    } else if (
      opts.softMinTriangles !== null &&
      opts.softMaxTriangles !== null &&
      (outMetrics.totalTriangles < opts.softMinTriangles || outMetrics.totalTriangles > opts.softMaxTriangles)
    ) {
      warnings.push(
        `Profile "${opts.profile}" triangles ${outMetrics.totalTriangles} outside soft ${opts.softMinTriangles}-${opts.softMaxTriangles} target band`,
      );
    }
  }

  if (errors.length > 0) {
    const err = new Error(`Japan GLB audit failed (${errors.length} error(s)):\n- ${errors.join('\n- ')}`);
    err.auditErrors = errors;
    err.auditWarnings = warnings;
    throw err;
  }

  return {
    outputPath,
    warnings,
    maxPivotDriftM,
    preservedGroups,
    preservedProps,
    preservedAnimatedPivots,
    preservedCameraPoiAnchors,
    preservedAnchorExtrasCount,
    preservedLiveAnimatedPivots,
    preservedKoi,
    preservedCranes,
    preservedWater,
  };
}

function formatBytes(bytes) {
  if (bytes >= BYTES_PER_MB) return `${(bytes / BYTES_PER_MB).toFixed(3)} MB (${bytes} B)`;
  return `${(bytes / 1024).toFixed(2)} KB (${bytes} B)`;
}

function printReport(report) {
  const texLines =
    Array.isArray(report.textures) && report.textures.length > 0
      ? report.textures.map(
          (t) =>
            `  - ${t.name || t.uri || 'unnamed'} (${t.width ?? '?'}x${t.height ?? '?'}, ${t.mimeType}, hasAlpha=${t.hasAlpha}): ${t.kb} KB (${t.bytes} B)${t.mode ? ` [${t.mode}${t.quality ? ` q=${t.quality}` : ''}]` : ''}`,
        )
      : ['  - (none)'];

  const lines = [
    '========================================================================',
    `Japan Sanctuary GLB Report [${String(report.profile).toUpperCase()}]${report.dryTest ? ' [DRY-TEST]' : ''}`,
    '========================================================================',
    `Input             : ${report.inputPath} (${formatBytes(report.inputBytes)})`,
    `Output            : ${report.outputPath} (${formatBytes(report.outputBytes)})`,
    `Compression Ratio : ${report.compressionRatio.toFixed(4)} (${report.savingsPct}% smaller)`,
    `Extensions        : ${report.extensionsUsed.join(', ') || 'none'}`,
    `Meshes / Nodes    : ${report.uniqueMeshCount} meshes (${report.meshNodeCount} nodes)`,
    `Triangles         : ${report.totalTriangles.toLocaleString()} (unique: ${report.uniqueTriangles.toLocaleString()})`,
    `Draw-Call Est.    : ${report.visibleDrawCalls} visible (<= ${report.maxVisiblePrimitivesBudget}) / ${report.drawCallEstimate} total primitives`,
    `Materials / Tex   : ${report.materialCount} materials (<= ${report.maxMaterialsBudget}), ${report.textureCount} textures (max ${report.maxTextureDim}px)`,
    'Textures          :',
    ...texLines,
    `Groups / Props    : ${report.preservedGroups.length}/${report.expectedGroupsCount} groups, ${report.preservedProps.length}/${report.expectedPropsCount} props (maxDrift=${report.maxPivotDriftM.toExponential(2)}m)`,
    `Anchors / Pivots  : cam/poi=${report.preservedCameraPoiAnchors.length} (extras=${report.preservedAnchorExtrasCount}), livePivots=${report.preservedLiveAnimatedPivots.length}`,
    `Dynamic / Water   : pivots=${report.preservedAnimatedPivots.length}/2, koi=${report.preservedKoi.length}/5, cranes=${report.preservedCranes.length} (optional), water=${report.preservedWater.length}/2`,
    `Colliders / UV    : floors=${report.colFloorsTris} tris, blockers=${report.colBlockersTris} tris, uv0Protected=${report.protectedUv0PrimsCount}, detailAtlasUv0=${report.detailAtlasUv0PrimsCount}, uv2Prims=${report.uv2PrimCount} (${report.uv2MeshCount} meshes)`,
    '------------------------------------------------------------------------',
    'JSON Audit:',
    JSON.stringify(report, null, 2),
    '========================================================================',
  ];
  console.log(lines.join('\n'));
  for (const warn of report.warnings) console.warn(`[WARN] ${warn}`);
}

async function runOptimizationPass(opts, contract, io) {
  if (!fs.existsSync(opts.input)) {
    throw new Error(`Input raw GLB not found: ${opts.input}`);
  }

  const protectedPivotNames = new Set([
    ...contract.structuralGroups,
    ...contract.propNames,
    ...contract.animatedPivots,
    ...OPTIONAL_ANIMATED_PIVOTS,
    ...LIVE_ANIMATED_PIVOT_MESHES,
    ...contract.koiNames,
    ...contract.craneNames,
    'Japan_Cameras_POIs',
  ]);
  const inputBytes = validateGlbHeader(opts.input);
  const doc = await io.read(opts.input);
  doc.setLogger(new Logger(Verbosity.WARN));
  if (opts.dryTest) {
    injectDryTestSyntheticNodes(doc);
  }
  const inMetrics = await collectMetrics(doc);

  let cleanupTemp = false;
  try {
    fs.mkdirSync(path.dirname(opts.output), { recursive: true });
    if (opts.dryTest) cleanupTemp = true;

    const alreadyCompressed = inMetrics.extensionsUsed.includes('EXT_meshopt_compression');
    const alreadyQuantized = inMetrics.extensionsUsed.includes('KHR_mesh_quantization');

    const prunedUv0Count = pruneUnusedTexcoord0(doc);
    const wrappedPivots = preserveProtectedPivots(doc, protectedPivotNames);

    const cardStats =
      !alreadyQuantized && !opts.dryTest && opts.profile === 'mobile'
        ? simplifyBotanicalFoliageCards(doc)
        : { cardsReduced: 0, trisRemoved: 0 };

    let simplifyStats = { simplifiedPrims: 0, beforeTris: inMetrics.totalTriangles, afterTris: inMetrics.totalTriangles };
    if (!alreadyQuantized) {
      simplifyStats = await simplifyOrganicMeshes(doc, opts, alreadyCompressed);
    }

    const strippedExtCount = !alreadyQuantized ? stripForbiddenMaterialExtensions(doc) : 0;
    const strippedAttrCount = !alreadyQuantized ? stripUnusedTangentAndEmissiveAttributes(doc) : 0;
    const unifiedColliderMats = !alreadyQuantized ? unifyColliderMaterials(doc) : 0;
    const normalizedAliasCount = !alreadyQuantized ? normalizeFallbackAndAliasMaterials(doc) : 0;
    const strippedWhiteColorCount = !alreadyQuantized ? stripRedundantWhiteColor0(doc) : 0;
    const normalizedDsCount = !alreadyQuantized ? normalizeOpaquePbrDoubleSided(doc) : 0;
    const dedupMatCount = !alreadyQuantized ? dedupNearIdenticalMaterials(doc) : 0;
    const consolidatedMatCount = !alreadyQuantized
      ? consolidatePbrMaterialsWithVertexColor(doc, opts.dryTest)
      : 0;
    const materialCapTrimmed = !alreadyQuantized ? enforceMaterialCountBudget(doc, opts.maxMaterials) : 0;
    const mergeStats = alreadyQuantized
      ? { mergedNodes: 0, beforePrims: 0, afterPrims: 0 }
      : mergeStaticSiblings(doc);
    const foldedPropAccentsCount = !alreadyQuantized
      ? foldSmallPropAccents(doc, opts.maxVisiblePrims)
      : 0;
    const joinedWithinMeshesCount = !alreadyQuantized ? joinPrimitivesWithinMeshes(doc) : 0;
    const postJoinStrippedWhiteColor = !alreadyQuantized
      ? stripRedundantWhiteColor0(doc, { detailAtlasOnly: true })
      : 0;
    const expectedUv0Prims = countSceneProtectedUv0Prims(doc);
    const expectedDetailUv0Prims = countSceneDetailAtlasUv0Prims(doc);
    const expectedUv2Prims = countSceneUv2Prims(doc);

    await doc.transform(
      dedup({ keepUniqueNames: true }),
      prune({
        keepLeaves: true,
        keepAttributes: true,
        keepSolidTextures: true,
        keepExtras: true,
      }),
    );

    const compressedTextures = await optimizeTextures(doc, opts);
    const kttMaterials = normalizeTiledUv0WithTransform(doc);

    const isMobile = opts.profile === 'mobile';
    if (!alreadyQuantized) {
      await doc.transform(weld({ overwrite: true }));
      const meshExtents = captureMeshWorldExtents(doc);

      await doc.transform(
        reorder({ encoder: MeshoptEncoder, target: 'size' }),
        quantize({
          quantizePosition: 16,
          quantizeNormal: 8,
          quantizeTexcoord: isMobile ? 11 : 12,
          quantizeColor: isMobile ? 8 : 16,
        }),
      );
      unshiftQuantizedAttributes(doc, kttMaterials, meshExtents, isMobile, {
        largePosBits: opts.mobileLargePosBits,
        smallPosBits: opts.mobileSmallPosBits,
        uv2Bits: opts.mobileUv2Bits,
        kttUv0Bits: opts.mobileKttUv0Bits,
        atlasUv0Bits: opts.mobileAtlasUv0Bits,
      });
    } else {
      await doc.transform(reorder({ encoder: MeshoptEncoder, target: 'size' }));
    }

    if (doc.getRoot().listAccessors().length > 0) {
      doc
        .createExtension(EXTMeshoptCompression)
        .setRequired(true)
        .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
    }

    await io.write(opts.output, doc);
    const outputBytes = validateGlbHeader(opts.output);

    // Allow auto-convergence pass to retry cleanly before throwing if only byte ceiling was exceeded.
    const maxBytes = Math.round(opts.maxSizeMb * BYTES_PER_MB);
    if (opts.allowBudgetRetry && outputBytes > maxBytes) {
      return { retryNeeded: true, outputBytes };
    }

    // Round-trip decode audit from disk.
    const verifiedDoc = await io.read(opts.output);
    const outMetrics = await collectMetrics(verifiedDoc);

    const audit = auditOutput({
      outputPath: opts.output,
      outputBytes,
      inMetrics,
      expectedUv0Prims,
      expectedDetailUv0Prims,
      expectedUv2Prims,
      outMetrics,
      contract,
      opts,
    });

    const compressedMap = new Map(compressedTextures.map((c) => [c.label, c]));
    const textureReport = outMetrics.textureInfos.map((t) => {
      const comp = compressedMap.get(t.name || t.uri || 'unnamed-texture');
      return {
        name: t.name,
        uri: t.uri,
        mimeType: t.mimeType,
        width: t.size?.[0] ?? null,
        height: t.size?.[1] ?? null,
        hasAlpha: t.hasAlpha,
        bytes: t.bytes,
        kb: t.kb,
        mode: comp?.mode ?? null,
        quality: comp?.quality ?? null,
      };
    });

    const ratio = inputBytes > 0 ? outputBytes / inputBytes : 1;
    return {
      status: 'PASS',
      profile: opts.profile,
      dryTest: opts.dryTest,
      inputPath: opts.input,
      outputPath: opts.output,
      inputBytes,
      outputBytes,
      inputMB: Number((inputBytes / BYTES_PER_MB).toFixed(4)),
      outputMB: Number((outputBytes / BYTES_PER_MB).toFixed(4)),
      maxSizeMBBudget: opts.maxSizeMb,
      compressionRatio: Number(ratio.toFixed(4)),
      savingsPct: Number(((1 - ratio) * 100).toFixed(2)),
      extensionsUsed: outMetrics.extensionsUsed,
      uniqueMeshCount: outMetrics.uniqueMeshCount,
      meshNodeCount: outMetrics.meshNodeCount,
      uniqueTriangles: outMetrics.uniqueTriangles,
      totalTriangles: outMetrics.totalTriangles,
      drawCallEstimate: outMetrics.drawCallEstimate,
      visibleDrawCalls: outMetrics.visibleDrawCalls,
      maxVisiblePrimitivesBudget: opts.maxVisiblePrims,
      materialCount: outMetrics.materialCount,
      maxMaterialsBudget: opts.maxMaterials,
      textureCount: outMetrics.textureCount,
      maxTextureDim: outMetrics.maxTextureDim,
      textures: textureReport,
      compressedTexturesCount: compressedTextures.length,
      prunedUnusedUv0Count: prunedUv0Count,
      wrappedPivotNodesCount: wrappedPivots,
      foliageCardsReduced: cardStats.cardsReduced,
      foliageTrisRemoved: cardStats.trisRemoved,
      organicSimplifiedPrims: simplifyStats.simplifiedPrims,
      strippedMatExtCount: strippedExtCount,
      strippedUnusedAttrCount: strippedAttrCount,
      unifiedColliderMatCount: unifiedColliderMats,
      normalizedFallbackAliasCount: normalizedAliasCount,
      strippedWhiteColorCount: strippedWhiteColorCount + postJoinStrippedWhiteColor,
      normalizedDoubleSidedCount: normalizedDsCount,
      dedupNearIdenticalMatCount: dedupMatCount,
      consolidatedPbrMatCount: consolidatedMatCount,
      materialCapTrimmedCount: materialCapTrimmed,
      mergedStaticNodesCount: mergeStats.mergedNodes,
      foldedPropAccentsCount,
      joinedWithinMeshesCount,
      maxPivotDriftM: Number(audit.maxPivotDriftM.toExponential(3)),
      expectedGroupsCount: opts.dryTest ? 0 : contract.structuralGroups.length,
      preservedGroups: audit.preservedGroups,
      expectedPropsCount: opts.dryTest ? 0 : contract.propNames.length,
      preservedProps: audit.preservedProps,
      preservedAnimatedPivots: audit.preservedAnimatedPivots,
      preservedCameraPoiAnchors: audit.preservedCameraPoiAnchors,
      preservedAnchorExtrasCount: audit.preservedAnchorExtrasCount,
      preservedLiveAnimatedPivots: audit.preservedLiveAnimatedPivots,
      preservedKoi: audit.preservedKoi,
      preservedCranes: audit.preservedCranes,
      preservedWater: audit.preservedWater,
      colFloorsMeshes: outMetrics.colFloorsMeshes,
      colFloorsTris: outMetrics.colFloorsTris,
      colBlockersMeshes: outMetrics.colBlockersMeshes,
      colBlockersTris: outMetrics.colBlockersTris,
      colNonManifoldEdges: outMetrics.colNonManifoldEdges,
      protectedUv0PrimsCount: outMetrics.protectedUv0PrimCount,
      detailAtlasUv0PrimsCount: outMetrics.detailAtlasUv0PrimCount,
      uv2PrimCount: outMetrics.uv2PrimCount,
      uv2MeshCount: outMetrics.uv2MeshCount,
      texturedColor0LeakCount: outMetrics.texturedColor0LeakCount,
      warnings: audit.warnings,
    };
  } finally {
    if (cleanupTemp && fs.existsSync(opts.output)) {
      fs.unlinkSync(opts.output);
    }
  }
}

async function runOptimizationProfile(opts, contract, io) {
  if (opts.dryTest) {
    return runOptimizationPass(opts, contract, io);
  }

  if (opts.profile === 'desktop') {
    const desktopTiers = [
      {
        desktopTargetTris: 85_500,
        allowBudgetRetry: true,
      },
      {
        desktopTargetTris: 79_500,
        maxDetailAtlasBytes: Math.min(opts.maxDetailAtlasBytes, 143_360),
        maxSeamlessPbrBytes: Math.min(opts.maxSeamlessPbrBytes, 26_624),
        allowBudgetRetry: false,
      },
    ];
    for (let i = 0; i < desktopTiers.length; i++) {
      const tierOpts = { ...opts, ...desktopTiers[i] };
      const result = await runOptimizationPass(tierOpts, contract, io);
      if (!result.retryNeeded) return result;
      console.warn(
        `[optimize-japan-glb] Desktop tier ${i + 1} produced ${(result.outputBytes / BYTES_PER_MB).toFixed(3)} MB > ${opts.maxSizeMb.toFixed(2)} MB; retrying tighter tier ${i + 2}...`,
      );
    }
    return runOptimizationPass(opts, contract, io);
  }

  const mobileTiers = [
    {
      mobileTargetTris: 53_500,
      mobileLargePosBits: 13,
      mobileSmallPosBits: 11,
      mobileUv2Bits: 10,
      mobileKttUv0Bits: 9,
      mobileAtlasUv0Bits: 10,
      mobileFoliageQuality: 64,
      mobileFoliageAlphaQuality: 86,
      allowBudgetRetry: true,
    },
    {
      mobileTargetTris: 51_500,
      mobileLargePosBits: 12,
      mobileSmallPosBits: 11,
      mobileUv2Bits: 10,
      mobileKttUv0Bits: 9,
      mobileAtlasUv0Bits: 10,
      maxDetailAtlasBytes: Math.min(opts.maxDetailAtlasBytes, 38_912),
      maxSeamlessPbrBytes: Math.min(opts.maxSeamlessPbrBytes, 10_240),
      mobileFoliageQuality: 62,
      mobileFoliageAlphaQuality: 85,
      allowBudgetRetry: true,
    },
    {
      mobileTargetTris: 49_500,
      mobileLargePosBits: 12,
      mobileSmallPosBits: 10,
      mobileUv2Bits: 9,
      mobileKttUv0Bits: 9,
      mobileAtlasUv0Bits: 10,
      maxDetailAtlasBytes: Math.min(opts.maxDetailAtlasBytes, 34_816),
      maxSeamlessPbrBytes: Math.min(opts.maxSeamlessPbrBytes, 9_216),
      mobileFoliageQuality: 60,
      mobileFoliageAlphaQuality: 84,
      allowBudgetRetry: false,
    },
  ];

  for (let i = 0; i < mobileTiers.length; i++) {
    const tierOpts = { ...opts, ...mobileTiers[i] };
    const result = await runOptimizationPass(tierOpts, contract, io);
    if (!result.retryNeeded) {
      if (i > 0) {
        result.warnings = [
          ...(result.warnings || []),
          `Mobile auto-converged on tier ${i + 1} (${tierOpts.mobileLargePosBits}-bit pos, ${tierOpts.mobileTargetTris} tris target) to guarantee <= ${opts.maxSizeMb.toFixed(2)} MB.`,
        ];
      }
      return result;
    }
    console.warn(
      `[optimize-japan-glb] Mobile tier ${i + 1} produced ${(result.outputBytes / BYTES_PER_MB).toFixed(3)} MB > ${opts.maxSizeMb.toFixed(2)} MB; retrying tighter tier ${i + 2}...`,
    );
  }
  return runOptimizationPass(opts, contract, io);
}

async function main() {
  const rawOpts = parseArgs(process.argv.slice(2));
  const contract = loadJapanLayoutContract(rawOpts.layout);

  await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);

  const io = new NodeIO()
    .setLogger(new Logger(Verbosity.WARN))
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      'meshopt.encoder': MeshoptEncoder,
      'meshopt.decoder': MeshoptDecoder,
    });

  const profiles = rawOpts.profile === 'both' ? ['desktop', 'mobile'] : [rawOpts.profile];
  const reports = [];
  for (const profileName of profiles) {
    const opts = resolveProfileOpts(rawOpts, profileName);
    const report = await runOptimizationProfile(opts, contract, io);
    reports.push(report);
    if (!rawOpts.json) {
      printReport(report);
    }
  }

  if (rawOpts.json) {
    console.log(JSON.stringify(reports.length === 1 ? reports[0] : { profiles: reports }, null, 2));
  }
}

main().catch((err) => {
  console.error(`[optimize-japan-glb] ERROR: ${err.message}`);
  process.exit(1);
});
