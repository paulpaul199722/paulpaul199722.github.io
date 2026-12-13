#!/usr/bin/env node
/**
 * glTF / GLB Meshopt Optimization & Structural Integrity Pipeline (v4 — Desktop + Mobile Eco)
 *
 * Compresses `home-src/blender/nordic_cabin_raw.glb` into:
 * - Desktop Ultra: `home-src/public/models/nordic_cabin.glb` (~224k tris, < 3.50 MB, 512px Tex_*, 1024px Botanical Atlas)
 * - Mobile Eco:    `home-src/public/models/nordic_cabin_mobile.glb` (80k-110k tris, < 1.80 MB, 256px Tex_*, 512px RGBA Atlas)
 * - Optional Mobile Lightmap (`--lightmap-mobile`): `home-src/public/textures/cabin_lightmap_mobile.webp` (1024x1024, < 450 KB)
 *
 * Strips `KHR_materials_specular`, `KHR_materials_clearcoat`, and `KHR_materials_sheen` from
 * all non-glass/non-mirror/non-water materials, consolidates opaque PBR & emissive materials
 * (< 40 materials total), merges the 14 static `Emissive_String_Bulb_*` meshes inside
 * `Prop_String_Lights`, keeps `Emissive_Soffit_*` & `Emissive_Sconce_*` separate for
 * volumetric cones, and strictly preserves all 8 structural groups, 19 `Prop_*` exact world
 * pivots, 24 protected animated child nodes, `Mat_Mirror_Reflective`, `Col_Walkable`, UV0
 * shader targets, and `TEXCOORD_1` (`UV2`) lightmap coordinates.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { Logger, NodeIO, Verbosity } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression, EXTTextureWebP, KHRTextureTransform } from '@gltf-transform/extensions';
import {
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
  simplifyPrimitive,
  transformPrimitive,
  weld,
} from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const HOME_SRC_DIR = path.resolve(SCRIPT_DIR, '..');
const DEFAULT_INPUT = path.join(HOME_SRC_DIR, 'blender', 'nordic_cabin_raw.glb');
const DEFAULT_OUTPUT = path.join(HOME_SRC_DIR, 'public', 'models', 'nordic_cabin.glb');
const DEFAULT_OUTPUT_MOBILE = path.join(HOME_SRC_DIR, 'public', 'models', 'nordic_cabin_mobile.glb');
const DEFAULT_LIGHTMAP_SRC = path.join(HOME_SRC_DIR, 'public', 'textures', 'cabin_lightmap.png');
const DEFAULT_LIGHTMAP_DESKTOP = path.join(HOME_SRC_DIR, 'public', 'textures', 'cabin_lightmap.webp');
const DEFAULT_LIGHTMAP_MOBILE = path.join(HOME_SRC_DIR, 'public', 'textures', 'cabin_lightmap_mobile.webp');
const DESKTOP_LIGHTMAP_QUALITY = 88;
const MOBILE_LIGHTMAP_DIM = 1024;
const MOBILE_LIGHTMAP_MAX_BYTES = 400_000;
const MOBILE_LIGHTMAP_QUALITY = 86;
const DEFAULT_LAYOUT = path.join(HOME_SRC_DIR, 'blender', 'cabin_layout.json');
const DEFAULT_DRY_TEST_INPUT = path.join(
  HOME_SRC_DIR,
  'blender',
  'assets_cc0',
  'quaternius',
  'BirchTree_1.glb',
);

const BYTES_PER_MB = 1_000_000;
const BOTANICAL_ATLAS_PATTERN = /foliage|atlas/i;
const BOTANICAL_WEBP_QUALITY = 80;
const BOTANICAL_WEBP_ALPHA_QUALITY = 92;
const PROCEDURAL_TEX_PATTERN = /^(?:Tex_|Cabin_)/i;
const NORMAL_WEBP_QUALITY = 82;
const ROUGHNESS_WEBP_QUALITY = 76;
const LINEAR_RESIZE_THRESHOLD_BYTES = 35_000;
const LINEAR_FALLBACK_CAP = 256;
const STATIC_UV2_GROUPS = new Set(['Cabin_Static', 'Roof_Detachable', 'Tree_Trunks']);
const STATIC_MERGE_GROUPS = new Set(['Cabin_Static', 'Roof_Detachable', 'Tree_Trunks', 'Snow_Overlay']);
const PRESERVED_STATIC_NAMES = new Set([
  'Dimmer_Backplate',
  'Chimney_Flue_Stack',
  'Terrace_Tub_Water',
  'Col_Walkable',
  'Terrace_Planter_Foliage',
  'Snow_Cap_Roof_Main',
  'Snow_Cap_Roof_Wellness',
  'Wellness_Mirror_Frame_Mirror',
  'CD_18_Mirror_Glass',
  'CD_06_BeanJar_Glass',
  'CD_07_Glass_Carafe',
  'CD_12_StormGlass_Globe',
  'CD_17_Bedside_Glass',
  'CD_21_Wine_Glass',
  'Deck_Lantern_Glass',
  'Espresso_Glass_Carafe',
  'Glass_Exterior_Panes',
  'Glass_Stair_Balustrade',
  'Glass_Mezzanine_Balustrade',
  'Glass_Terrace_Balustrade',
]);
const NON_BAKED_GROUPS = new Set([
  'Terrace_Tub_Water',
  'Lights_Emissive',
  'Window_Glass',
  'Foliage_Crowns',
  'Snow_Overlay',
  'Col_Walkable',
]);
const PROTECTED_CHILD_EXACT = new Set([
  'Prop_Vinyl_Tonearm',
  'Prop_Vinyl_Platter',
  'Prop_Pill_Box_Lid',
  'Prop_Weather_Anemometer',
  'Clock_Hand_Hour',
  'Clock_Hand_Minute',
  'Clock_Hand_Second',
  'Terrace_Tub_Water',
]);
const PROTECTED_PIVOT_PREFIXES = ['Prop_', 'Blind_Slat_', 'Clock_Hand_'];
const SIMPLIFY_PROTECTED_PREFIXES = ['Prop_', 'Emissive_', 'Clock_Hand_', 'Blind_Slat_', 'Col_'];
const HERO_SIMPLIFY_SKIP_PREFIXES = [
  'Prop_',
  'Emissive_',
  'Clock_Hand_',
  'Blind_Slat_',
  'Col_',
  'Living_Sectional_Sofa',
  'Living_Sofa_',
  'Living_Coffee_Table',
  'Living_CoffeeTable_Decor',
  'Living_Vinyl_Console',
  'Living_Speaker_',
  'Living_Floor_Lamp',
  'Living_Houseplant_',
  'Living_Mantel_Decor',
  'Study_Desk_Chair',
  'Study_Walnut_Desk',
  'Study_Bookshelf',
  'Study_Acoustic_Slat_Wall',
  'Study_Corner_Plant',
  'Loft_King_Bed',
  'Loft_Nightstand_',
  'Loft_Headboard_Slat_Wall',
  'Loft_Ledge_Console',
  'Loft_Sheer_Curtains',
  'Wellness_Workout_Bench',
  'Wellness_Towel_Rack',
  'Wellness_Foam_Roller',
  'Deck_Lounge_Chair_',
  'Terrace_Lounge_Chair',
  'Deck_Round_Stone_Table',
  'Deck_Table_Lantern',
  'Terrace_Side_Table',
  'Stairs_Floating_Timber',
  'Chimney_Flue_Stack',
  'Chimney_',
  'Yard_Boulders',
  'Yard_Boulder_',
  'Tree_',
  'Snow_Cap_',
];
const PIVOT_TOLERANCE_M = 1e-4;

function isProtectedChildNodeName(name) {
  if (!name) return false;
  return PROTECTED_CHILD_EXACT.has(name) || name.startsWith('Blind_Slat_') || name.startsWith('Clock_Hand_');
}

function isGlassNodeName(name) {
  return Boolean(name) && /glass/i.test(name) && !/frame|mullion/i.test(name);
}

function isTransparentGlass(name, ancestors, material) {
  if (isGlassNodeName(name) || ancestors.some(isGlassNodeName)) return true;
  if (!material) return false;
  const matName = material.getName() || '';
  if (/glass/i.test(matName)) return true;
  return material.getAlphaMode() === 'BLEND' && /glass|carafe/i.test(`${name} ${matName}`);
}

function isReflectiveMirrorMaterial(material) {
  if (!material) return false;
  const matName = material.getName() || '';
  return /^Mat_Mirror_Reflective\b/i.test(matName) || /mirror_reflective/i.test(matName);
}

function isUv0ProtectedPath(name, ancestors) {
  return (
    name === 'Foliage_Crowns' ||
    ancestors.includes('Foliage_Crowns') ||
    name === 'Terrace_Tub_Water' ||
    ancestors.includes('Terrace_Tub_Water') ||
    name.startsWith('Emissive_PC_Screen') ||
    ancestors.some((a) => a.startsWith('Emissive_PC_Screen'))
  );
}

function isPivotProtectedName(name, protectedNames) {
  if (!name) return false;
  if (protectedNames?.has(name)) return true;
  return PROTECTED_PIVOT_PREFIXES.some((prefix) => name.startsWith(prefix));
}

const PROFILE_DEFAULTS = {
  desktop: {
    output: DEFAULT_OUTPUT,
    maxTexSize: 1024,
    maxProceduralTexSize: 512,
    webpQuality: 78,
    maxSizeMb: 3.7,
    warnSizeMb: 3.6,
    maxMaterials: 40,
  },
  mobile: {
    output: DEFAULT_OUTPUT_MOBILE,
    maxTexSize: 512,
    maxProceduralTexSize: 256,
    webpQuality: 74,
    maxSizeMb: 1.85,
    warnSizeMb: 1.8,
    maxMaterials: 40,
    minTriangles: 85_000,
    maxTriangles: 112_000,
  },
};

function printHelp() {
  console.log(`Usage: node home-src/scripts/optimize-glb.mjs [options] [input] [output]

Options:
  -i, --input <path>               Input raw GLB (default: home-src/blender/nordic_cabin_raw.glb)
  -o, --output <path>              Output optimized GLB (profile default: nordic_cabin.glb or nordic_cabin_mobile.glb)
      --profile <desktop|mobile|both>
                                   Optimization profile (default: desktop; 'both' builds desktop + mobile)
      --lightmap-src <path>        Source 2K PNG lightmap (default: home-src/public/textures/cabin_lightmap.png)
      --lightmap-mobile            Also generate 1024x1024 cabin_lightmap_mobile.webp (< 400 KB)
      --lightmap-desktop           Also generate 2048x2048 cabin_lightmap.webp (q <= 88)
      --skip-meshopt-simplify      Skip Meshopt simplification pass (when input already UV-decimated)
      --layout <path>              Path to cabin_layout.json (default: home-src/blender/cabin_layout.json)
      --max-tex-size <px>          Max embedded texture width/height (desktop: 1024, mobile: 512)
      --max-procedural-tex <px>    Max procedural Tex_*/Cabin_* width/height (desktop: 512, mobile: 256)
      --webp-quality <1-100>       WebP quality for sRGB color/emissive maps (desktop: 82, mobile: 78)
      --max-size-mb <mb>           Fail threshold in decimal MB (desktop: 3.70, mobile: 1.85)
      --warn-size-mb <mb>          Warn threshold in decimal MB (desktop: 3.60, mobile: 1.80)
      --dry-test                   Run self-test on CC0 sample GLB into /tmp and clean up
      --json                       Emit pure JSON audit report
  -h, --help                       Show this help message`);
}

function parseArgs(argv) {
  const opts = {
    input: null,
    output: null,
    profile: 'desktop',
    lightmapSrc: DEFAULT_LIGHTMAP_SRC,
    lightmapDesktop: false,
    lightmapMobile: false,
    skipMeshoptSimplify: false,
    layout: DEFAULT_LAYOUT,
    maxTexSize: null,
    maxProceduralTexSize: null,
    webpQuality: null,
    maxSizeMb: null,
    warnSizeMb: null,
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
      opts.profile = String(argv[++i] ?? 'desktop').toLowerCase();
    } else if (arg === '--lightmap-src') {
      opts.lightmapSrc = path.resolve(argv[++i] ?? DEFAULT_LIGHTMAP_SRC);
    } else if (arg === '--lightmap-desktop') {
      opts.lightmapDesktop = true;
    } else if (arg === '--lightmap-mobile') {
      opts.lightmapMobile = true;
    } else if (arg === '--skip-meshopt-simplify') {
      opts.skipMeshoptSimplify = true;
    } else if (arg === '--layout') {
      opts.layout = argv[++i] ?? DEFAULT_LAYOUT;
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

  if (!['desktop', 'mobile', 'both'].includes(opts.profile)) {
    throw new Error(`Invalid --profile: ${opts.profile} (expected desktop, mobile, or both)`);
  }

  if (!opts.input && positional[0]) opts.input = positional[0];
  if (!opts.output && positional[1]) opts.output = positional[1];

  opts.layout = path.resolve(opts.layout);
  return opts;
}

function resolveProfileOpts(rawOpts, profileName) {
  const defaults = PROFILE_DEFAULTS[profileName];
  const opts = {
    ...rawOpts,
    profile: profileName,
    maxTexSize: rawOpts.maxTexSize ?? defaults.maxTexSize,
    maxProceduralTexSize: rawOpts.maxProceduralTexSize ?? defaults.maxProceduralTexSize,
    webpQuality: rawOpts.webpQuality ?? defaults.webpQuality,
    maxSizeMb: rawOpts.maxSizeMb ?? defaults.maxSizeMb,
    warnSizeMb: rawOpts.warnSizeMb ?? defaults.warnSizeMb,
    maxMaterials: defaults.maxMaterials,
    minTriangles: defaults.minTriangles ?? null,
    maxTriangles: defaults.maxTriangles ?? null,
  };

  if (opts.dryTest) {
    opts.input = path.resolve(opts.input ?? DEFAULT_DRY_TEST_INPUT);
    opts.output = opts.output
      ? path.resolve(opts.output)
      : path.join(os.tmpdir(), `optimize-glb-dry-test-${process.pid}.glb`);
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
  return opts;
}

/**
 * Loads the 8 canonical structural groups and dynamic interactive Prop_* names
 * (19 in v2) from cabin_layout.json.
 */
function loadLayoutContract(layoutPath) {
  if (!fs.existsSync(layoutPath)) {
    throw new Error(`Missing cabin layout contract: ${layoutPath}`);
  }
  const layout = JSON.parse(fs.readFileSync(layoutPath, 'utf8'));
  const structuralGroups = Object.keys(layout.structuralGroups ?? {});
  const rawPropNames = (layout.props ?? []).map((prop) => prop.nodeName).filter(Boolean);
  const propNames = [...new Set(rawPropNames)];

  if (structuralGroups.length !== 8) {
    throw new Error(
      `Expected 8 structuralGroups in ${layoutPath}, found ${structuralGroups.length}`,
    );
  }
  if (propNames.length !== rawPropNames.length) {
    throw new Error(`Duplicate prop nodeName detected in ${layoutPath}`);
  }
  if (propNames.length < 13) {
    throw new Error(`Expected at least 13 props in ${layoutPath}, found ${propNames.length}`);
  }
  return { structuralGroups, propNames };
}

/**
 * Moves a directly attached mesh off any pivot-protected node (structural groups,
 * Prop_*, Clock_Hand_*, Blind_Slat_*) into a child node so `quantize()` applies its
 * centering/scale matrix to the child rather than shifting the protected pivot.
 *
 * Non-`Prop_` animated children (e.g. `Blind_Slat_*`, `Clock_Hand_*`) use a `Mesh_`
 * prefix on the child node so `startsWith('Blind_Slat_')` / `startsWith('Clock_Hand_')`
 * queries continue matching only the pivot node. `Terrace_Tub_Water` is intentionally
 * left as a direct mesh node so runtime `THREE.Mesh` lookups keep working.
 */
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

/**
 * Strips unused `TEXCOORD_0` from primitives whose material references zero
 * textures, while strictly preserving `TEXCOORD_0` on `Foliage_Crowns`,
 * `Terrace_Tub_Water` (custom UV0 water ripple shader), and `Emissive_PC_Screen*`,
 * and strictly preserving `TEXCOORD_1` (`UV2`) everywhere.
 */
function pruneUnusedTexcoord0(doc) {
  const protectedUv0Meshes = new Set();
  traverseScene(doc, (node, ancestors) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const name = node.getName() || '';
    if (isUv0ProtectedPath(name, ancestors)) {
      protectedUv0Meshes.add(mesh);
    }
  });

  let prunedCount = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    const meshName = mesh.getName() || '';
    const meshProtectedByName = /Terrace_Tub_Water|Foliage_Crowns|Emissive_PC_Screen/i.test(meshName);
    for (const prim of mesh.listPrimitives()) {
      const uv0 = prim.getAttribute('TEXCOORD_0');
      if (!uv0) continue;
      if (protectedUv0Meshes.has(mesh) || meshProtectedByName) continue;
      const mat = prim.getMaterial();
      const matName = mat?.getName() || '';
      if (/^Mat_Foliage_|Atlas|Tub_Water|PC_Screen/i.test(matName)) continue;
      const hasTextures = mat ? listTextureInfoByMaterial(mat).length > 0 : false;
      if (!hasTextures) {
        prim.setAttribute('TEXCOORD_0', null);
        prunedCount++;
      }
    }
  }
  return prunedCount;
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

function getMatrixRelativeToGroup(node, groupNode) {
  const chain = [];
  let cursor = node;
  while (cursor && cursor !== groupNode) {
    chain.push(cursor);
    const parentNode = cursor.listParents().find((p) => p.propertyType === 'Node');
    cursor = parentNode ?? null;
  }
  let mat = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  for (let i = chain.length - 1; i >= 0; i--) {
    mat = mulMat4(mat, chain[i].getMatrix());
  }
  return mat;
}

function isProtectedMaterialForDedup(mat) {
  if (!mat) return true;
  const name = mat.getName() || '';
  if (
    /^(Mat_Foliage_|Mat_Glass_|Mat_Mirror_Reflective|Mat_Emissive_|Mat_Snow_|Mat_Basalt_Stone$|Mat_Basalt_Charcoal$|Mat_Int_Glass_Carafe|Mat_Terrace_Tub_Water|Mat_Collider)/i.test(
      name,
    )
  ) {
    return true;
  }
  if (isReflectiveMirrorMaterial(mat)) return true;
  if (mat.getAlphaMode() !== 'OPAQUE') return true;
  if (mat.getBaseColorTexture()) return true;
  if (mat.getEmissiveTexture()) return true;
  const em = mat.getEmissiveFactor();
  if (em[0] > 1e-4 || em[1] > 1e-4 || em[2] > 1e-4) return true;
  return false;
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

function getExtensionSigAndProps(mat) {
  const cc = mat.getExtension('KHR_materials_clearcoat');
  const sh = mat.getExtension('KHR_materials_sheen');
  const sp = mat.getExtension('KHR_materials_specular');
  const coatFactor = cc ? cc.getClearcoatFactor() : 0;
  const coatRough = cc ? cc.getClearcoatRoughnessFactor() : 0;
  const sheenColor = sh ? sh.getSheenColorFactor() : [0, 0, 0];
  const sheenRough = sh ? sh.getSheenRoughnessFactor() : 0;
  const hasSheen = Boolean(sh) && (sheenColor[0] > 1e-4 || sheenColor[1] > 1e-4 || sheenColor[2] > 1e-4);
  const specFactor = sp ? sp.getSpecularFactor() : 1;
  const specColor = sp ? sp.getSpecularColorFactor() : [1, 1, 1];
  const hasExtraExtTex = Boolean(
    cc?.getClearcoatTexture() ||
      cc?.getClearcoatRoughnessTexture() ||
      cc?.getClearcoatNormalTexture() ||
      sh?.getSheenColorTexture() ||
      sh?.getSheenRoughnessTexture() ||
      sp?.getSpecularTexture() ||
      sp?.getSpecularColorTexture(),
  );
  return {
    coatFactor,
    coatRough,
    hasSheen,
    sheenColor,
    sheenRough,
    specFactor,
    specColor,
    hasExtraExtTex,
  };
}

const STRIPPABLE_MATERIAL_EXTENSIONS = [
  'KHR_materials_specular',
  'KHR_materials_clearcoat',
  'KHR_materials_sheen',
];

function collectExtensionProtectedMaterials(doc) {
  const protectedMats = new Set();
  traverseScene(doc, (node, ancestors) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const name = node.getName() || '';
    for (const prim of mesh.listPrimitives()) {
      const mat = prim.getMaterial();
      if (!mat) continue;
      if (isTransparentGlass(name, ancestors, mat) || isReflectiveMirrorMaterial(mat)) {
        protectedMats.add(mat);
      }
    }
  });
  for (const mat of doc.getRoot().listMaterials()) {
    const matName = mat.getName() || '';
    if (
      isReflectiveMirrorMaterial(mat) ||
      /^Mat_Glass_|^Mat_Int_Glass_Carafe$/i.test(matName) ||
      (mat.getAlphaMode() === 'BLEND' && /glass|carafe|tub_water/i.test(matName))
    ) {
      protectedMats.add(mat);
    }
  }
  return protectedMats;
}

/**
 * Strips `KHR_materials_specular`, `KHR_materials_clearcoat`, and `KHR_materials_sheen`
 * from ALL non-glass, non-`Mat_Mirror_Reflective`, non-water materials (not only
 * default-value ones) so Three.js compiles lean `MeshStandardMaterial` shaders instead
 * of divergent `MeshPhysicalMaterial` permutations and enables aggressive PBR consolidation.
 */
function stripRedundantMaterialExtensions(doc) {
  const protectedMats = collectExtensionProtectedMaterials(doc);
  let stripped = 0;

  for (const mat of doc.getRoot().listMaterials()) {
    if (protectedMats.has(mat)) continue;
    for (const extName of STRIPPABLE_MATERIAL_EXTENSIONS) {
      if (mat.getExtension(extName)) {
        mat.setExtension(extName, null);
        stripped++;
      }
    }
  }

  // Dispose unused extension declarations so extensionsUsed reflects only active extensions.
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

/**
 * Merges exact and near-identical non-protected PBR materials (same textures,
 * alphaMode/doubleSided, metallic/roughness within 0.025, baseColor within 0.018,
 * and compatible clearcoat/sheen/specular) prior to static mesh batching.
 */
function dedupNearIdenticalMaterials(doc) {
  const texIdx = new Map();
  doc.getRoot().listTextures().forEach((t, i) => texIdx.set(t, i));

  const candidates = [];
  for (const mat of doc.getRoot().listMaterials()) {
    if (isProtectedMaterialForDedup(mat)) continue;
    const ext = getExtensionSigAndProps(mat);
    if (ext.hasExtraExtTex) continue;
    candidates.push({
      mat,
      texSig: getMaterialTextureSignature(mat, texIdx),
      ds: mat.getDoubleSided(),
      bc: mat.getBaseColorFactor(),
      m: mat.getMetallicFactor(),
      r: mat.getRoughnessFactor(),
      ext,
    });
  }

  const buckets = [];
  const replaceMap = new Map();

  for (const item of candidates) {
    let matched = null;
    for (const rep of buckets) {
      if (rep.texSig !== item.texSig || rep.ds !== item.ds) continue;
      if (Math.abs(rep.m - item.m) > 0.025 || Math.abs(rep.r - item.r) > 0.03) continue;
      if (
        Math.abs(rep.bc[0] - item.bc[0]) > 0.018 ||
        Math.abs(rep.bc[1] - item.bc[1]) > 0.018 ||
        Math.abs(rep.bc[2] - item.bc[2]) > 0.018 ||
        Math.abs(rep.bc[3] - item.bc[3]) > 0.018
      ) {
        continue;
      }
      if (
        Math.abs(rep.ext.coatFactor - item.ext.coatFactor) > 0.03 ||
        Math.abs(rep.ext.coatRough - item.ext.coatRough) > 0.05
      ) {
        continue;
      }
      if (rep.ext.hasSheen !== item.ext.hasSheen) continue;
      if (rep.ext.hasSheen) {
        if (
          Math.abs(rep.ext.sheenColor[0] - item.ext.sheenColor[0]) > 0.03 ||
          Math.abs(rep.ext.sheenColor[1] - item.ext.sheenColor[1]) > 0.03 ||
          Math.abs(rep.ext.sheenColor[2] - item.ext.sheenColor[2]) > 0.03 ||
          Math.abs(rep.ext.sheenRough - item.ext.sheenRough) > 0.05
        ) {
          continue;
        }
      }
      if (
        Math.abs(rep.ext.specFactor - item.ext.specFactor) > 0.08 ||
        Math.abs(rep.ext.specColor[0] - item.ext.specColor[0]) > 0.08 ||
        Math.abs(rep.ext.specColor[1] - item.ext.specColor[1]) > 0.08 ||
        Math.abs(rep.ext.specColor[2] - item.ext.specColor[2]) > 0.08
      ) {
        continue;
      }
      matched = rep;
      break;
    }

    if (matched) {
      replaceMap.set(item.mat, matched.mat);
    } else {
      buckets.push(item);
    }
  }

  replaceMaterialReferences(doc, replaceMap);
  return replaceMap.size;
}

function applyMaterialColorToPrimitive(doc, prim, rgb) {
  const pos = prim.getAttribute('POSITION');
  if (!pos) return;
  const vertCount = pos.getCount();
  const existing = prim.getAttribute('COLOR_0');

  if (existing) {
    const compCount = existing.getElementSize();
    const sharedOutside = existing.listParents().filter((p) => p.propertyType === 'Primitive').length > 1;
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

function getMaterialBucketCompatibility(rep, item) {
  if (rep.ds !== item.ds) return false;

  const repMetal = rep.m >= 0.5;
  const itemMetal = item.m >= 0.5;
  if (repMetal !== itemMetal) return false;

  // Metals vs dielectrics use tailored roughness/metallic bands.
  const bothHighMetal = rep.m >= 0.78 && item.m >= 0.78;
  const bothMetal = repMetal && itemMetal;
  const bothLowMetal = rep.m <= 0.12 && item.m <= 0.12;
  const bothDielectric = !repMetal && !itemMetal;
  const mTol = bothHighMetal ? 0.12 : bothMetal ? 0.28 : bothLowMetal ? 0.12 : bothDielectric ? 0.32 : 0.10;
  if (Math.abs(rep.m - item.m) > mTol) return false;

  const repHasMr = !rep.texSig.includes('mr:-');
  const itemHasMr = !item.texSig.includes('mr:-');
  const repEffR = repHasMr && rep.r >= 0.99 ? 0.24 : rep.r;
  const itemEffR = itemHasMr && item.r >= 0.99 ? 0.24 : item.r;
  const repCoated = rep.ext.coatFactor > 1e-4;
  const itemCoated = item.ext.coatFactor > 1e-4;
  const rTol = bothMetal
    ? 0.32
    : repCoated && itemCoated
      ? 0.32
      : Math.min(repEffR, itemEffR) >= 0.68
        ? 0.28
        : 0.36;
  if (!(repHasMr !== itemHasMr && !bothMetal) && Math.abs(repEffR - itemEffR) > rTol) return false;

  // Strictly separate uncoated (coat=0) from clearcoated (coat>0), except subtle metal coats.
  if (repCoated !== itemCoated) {
    if (!(bothHighMetal && Math.max(rep.ext.coatFactor, item.ext.coatFactor) <= 0.20)) return false;
  }
  if (
    repCoated &&
    itemCoated &&
    (Math.abs(rep.ext.coatFactor - item.ext.coatFactor) > 0.52 ||
      Math.abs(rep.ext.coatRough - item.ext.coatRough) > 0.22)
  ) {
    return false;
  }

  if (rep.ext.hasSheen !== item.ext.hasSheen) return false;
  if (rep.ext.hasSheen) {
    const sharedTex = rep.texSig !== 'bc:-|mr:-|nm:-|oc:-|em:-';
    const sheenTol = sharedTex ? 0.90 : 0.30;
    if (
      Math.abs(rep.ext.sheenColor[0] - item.ext.sheenColor[0]) > sheenTol ||
      Math.abs(rep.ext.sheenColor[1] - item.ext.sheenColor[1]) > sheenTol ||
      Math.abs(rep.ext.sheenColor[2] - item.ext.sheenColor[2]) > sheenTol ||
      Math.abs(rep.ext.sheenRough - item.ext.sheenRough) > 0.15
    ) {
      return false;
    }
  }

  const avgR = (rep.r + item.r) * 0.5;
  const specTol = bothMetal || repCoated ? 0.50 : bothLowMetal && avgR >= 0.35 ? 0.50 : 0.28;
  if (
    Math.abs(rep.ext.specFactor - item.ext.specFactor) > specTol ||
    Math.abs(rep.ext.specColor[0] - item.ext.specColor[0]) > specTol ||
    Math.abs(rep.ext.specColor[1] - item.ext.specColor[1]) > specTol ||
    Math.abs(rep.ext.specColor[2] - item.ext.specColor[2]) > specTol
  ) {
    return false;
  }
  return true;
}

/**
 * Consolidates non-protected opaque materials that share identical PBR textures,
 * metallic/roughness bands, clearcoat, sheen, and specular response (differing only
 * in baseColorFactor) by encoding exact linear RGB into 16-bit `COLOR_0`.
 * Preserves 100% exact visual colors while collapsing draw calls across furniture,
 * books, woods, ceramics, metals, and tree barks.
 */
function consolidatePbrMaterialsWithVertexColor(doc) {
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

  const candidates = [];
  for (const mat of doc.getRoot().listMaterials()) {
    if (isProtectedMaterialForDedup(mat)) continue;
    const prims = matPrims.get(mat);
    if (!prims || prims.length === 0) continue;
    const ext = getExtensionSigAndProps(mat);
    if (ext.hasExtraExtTex) continue;
    candidates.push({
      mat,
      prims,
      tris: prims.reduce((s, p) => s + getPrimitiveTriangleCount(p), 0),
      texSig: getMaterialTextureSignature(mat, texIdx),
      nmTex: mat.getNormalTexture(),
      mrTex: mat.getMetallicRoughnessTexture(),
      ds: mat.getDoubleSided(),
      bc: mat.getBaseColorFactor(),
      m: mat.getMetallicFactor(),
      r: mat.getRoughnessFactor(),
      ext,
    });
  }

  // Merge untextured high-metallic architectural metals (`Anodized_Dark`, `Zinc_Roof`,
  // `Brushed_Brass`) with shared `Tex_BrushedBrass` metals (`m >= 0.65`), and allow
  // matte ground/soil materials sharing the same normal map (e.g. `Mat_Planter_Soil`
  // + `Mat_Yard_Gravel`) to consolidate onto the mr+nm representative.
  const groups = [];
  for (const item of candidates) {
    let matchedGroup = null;
    for (const grp of groups) {
      const rep = grp[0];
      const exactTex = rep.texSig === item.texSig;
      const bothArchMetals =
        rep.m >= 0.65 &&
        item.m >= 0.65 &&
        (rep.texSig === 'bc:-|mr:-|nm:-|oc:-|em:-' || !rep.texSig.includes('mr:-')) &&
        (item.texSig === 'bc:-|mr:-|nm:-|oc:-|em:-' || !item.texSig.includes('mr:-'));
      const sharedMatteGroundNorm =
        !exactTex &&
        rep.m <= 0.05 &&
        item.m <= 0.05 &&
        Boolean(rep.nmTex) &&
        rep.nmTex === item.nmTex &&
        Boolean(rep.mrTex) !== Boolean(item.mrTex) &&
        ((rep.mrTex && item.r >= 0.85) || (item.mrTex && rep.r >= 0.85));
      const sharedSoftTextile =
        !exactTex &&
        rep.m <= 0.05 &&
        item.m <= 0.05 &&
        Boolean(rep.nmTex) &&
        Boolean(item.nmTex) &&
        /BoucleFabric|WoolRug/i.test(rep.nmTex.getName() || '') &&
        /BoucleFabric|WoolRug/i.test(item.nmTex.getName() || '');
      if (!exactTex && !bothArchMetals && !sharedMatteGroundNorm && !sharedSoftTextile) continue;
      if (!getMaterialBucketCompatibility(rep, item)) continue;
      matchedGroup = grp;
      break;
    }
    if (matchedGroup) matchedGroup.push(item);
    else groups.push([item]);
  }

  let consolidatedCount = 0;
  for (const grp of groups) {
    if (grp.length < 2) continue;
    // Prefer BoucleFabric / mr+nm textured representative when consolidating.
    const texturedRep =
      grp.find((g) => /BoucleFabric/i.test(g.nmTex?.getName() || '')) ??
      grp.find((g) => Boolean(g.mrTex) && Boolean(g.nmTex)) ??
      grp.find((g) => g.texSig !== 'bc:-|mr:-|nm:-|oc:-|em:-') ??
      grp[0];
    const canonical = texturedRep.mat;
    const totalWeight = Math.max(1, grp.reduce((s, g) => s + Math.max(1, g.tris), 0));
    const weightedM = grp.reduce((s, g) => s + g.m * Math.max(1, g.tris), 0) / totalWeight;
    const finalM = weightedM < 0.02 ? 0 : weightedM;
    const avgR = grp.some((g) => Boolean(g.mrTex))
      ? texturedRep.r
      : grp.reduce((s, g) => s + g.r * Math.max(1, g.tris), 0) / totalWeight;
    canonical.setBaseColorFactor([1, 1, 1, 1]).setMetallicFactor(finalM).setRoughnessFactor(avgR);

    const hasNormalOrRoughTex =
      Boolean(canonical.getNormalTexture()) || Boolean(canonical.getMetallicRoughnessTexture());
    for (const item of grp) {
      for (const prim of item.prims) {
        applyMaterialColorToPrimitive(doc, prim, item.bc);
        if (hasNormalOrRoughTex && !prim.getAttribute('TEXCOORD_0')) {
          const pos = prim.getAttribute('POSITION');
          if (pos) {
            const count = pos.getCount();
            const uv = new Float32Array(count * 2);
            const buffer = pos.getBuffer() ?? doc.getRoot().listBuffers()[0] ?? doc.createBuffer();
            prim.setAttribute('TEXCOORD_0', doc.createAccessor().setType('VEC2').setArray(uv).setBuffer(buffer));
          }
        }
        if (item.mat !== canonical) {
          prim.setMaterial(canonical);
        }
      }
      if (item.mat !== canonical) {
        if (item.mat.listParents().every((p) => p.propertyType === 'Root')) {
          item.mat.dispose();
        }
        consolidatedCount++;
      }
    }
  }

  // Ensure any remaining primitive sharing a consolidated material also carries COLOR_0.
  const colorEnabledMats = new Set();
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const m = prim.getMaterial();
      if (m && prim.getAttribute('COLOR_0')) colorEnabledMats.add(m);
    }
  }
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const m = prim.getMaterial();
      if (m && colorEnabledMats.has(m) && !prim.getAttribute('COLOR_0')) {
        applyMaterialColorToPrimitive(doc, prim, [1, 1, 1]);
      }
    }
  }

  return consolidatedCount;
}

const EMISSIVE_TIER_MAP = new Map([
  // Tier 1: Warm architectural amber (~2600K)
  ['Mat_Emissive_Ceiling_Cove', 'Mat_Emissive_Soffit'],
  ['Mat_Emissive_Stair_Cove', 'Mat_Emissive_Soffit'],
  ['Mat_Emissive_Bollard', 'Mat_Emissive_Soffit'],
  ['Mat_Emissive_Atrium_Pendant', 'Mat_Emissive_Soffit'],
  ['Mat_Emissive_Dimmer', 'Mat_Emissive_Soffit'],
  // Tier 2: Deep 2200K-2350K amber LEDs & Edison string filaments
  ['Mat_Emissive_Espresso_LED', 'Mat_Emissive_Amber_LED'],
  ['Mat_Emissive_Tub_LED', 'Mat_Emissive_Amber_LED'],
  ['Mat_Emissive_Step_LED', 'Mat_Emissive_Amber_LED'],
  ['Mat_Emissive_String_Lights', 'Mat_Emissive_Amber_LED'],
  // Tier 3: Warm frosted-cream diffusers & candle cores
  ['Mat_Emissive_Bedside_Globe', 'Mat_Emissive_Warm_Lamp'],
  ['Mat_Emissive_Wellness_Halo', 'Mat_Emissive_Warm_Lamp'],
  ['Mat_Emissive_Deck_Candle', 'Mat_Emissive_Warm_Lamp'],
]);

/**
 * Consolidates near-identical untextured opaque warm emissive materials into 3 clean
 * temperature tiers (`Mat_Emissive_Soffit`, `Mat_Emissive_Amber_LED`,
 * `Mat_Emissive_Warm_Lamp`) while keeping Hearth, Flames, Cyan LED, and PC Screens
 * untouched. Safe because `cabinLoader.ts` classifies emissives by node name first
 * and isolates each interactive category into its own material instance at load time.
 */
function consolidateEmissiveMaterials(doc) {
  const byName = new Map();
  for (const mat of doc.getRoot().listMaterials()) {
    const name = mat.getName() || '';
    if (name && !byName.has(name)) byName.set(name, mat);
  }

  const replaceMap = new Map();
  for (const [srcName, dstName] of EMISSIVE_TIER_MAP.entries()) {
    const srcMat = byName.get(srcName);
    const dstMat = byName.get(dstName);
    if (!srcMat || !dstMat || srcMat === dstMat) continue;
    if (srcMat.getAlphaMode() !== 'OPAQUE' || dstMat.getAlphaMode() !== 'OPAQUE') continue;
    if (srcMat.getBaseColorTexture() || srcMat.getEmissiveTexture()) continue;
    replaceMap.set(srcMat, dstMat);
  }

  replaceMaterialReferences(doc, replaceMap);
  return replaceMap.size;
}

const MOBILE_MICRO_DETAIL_ROUGHNESS = new Map([
  ['Mat_Int_Brass_Brushed', 0.28],
  ['Mat_Int_Linen_Oatmeal', 0.88],
  ['Mat_Int_Teak_Outdoor', 0.56],
  ['Mat_Bark_Birch', 0.82],
]);

function resolveMobileMicroDetailRoughness(mat) {
  const name = mat.getName() || '';
  if (MOBILE_MICRO_DETAIL_ROUGHNESS.has(name)) {
    return MOBILE_MICRO_DETAIL_ROUGHNESS.get(name);
  }
  const nmName = mat.getNormalTexture()?.getName() || '';
  const mrName = mat.getMetallicRoughnessTexture()?.getName() || '';
  const texNames = `${nmName} ${mrName}`;
  if (/Tex_BrushedBrass_/i.test(texNames)) {
    return /Brass/i.test(name) ? 0.28 : 0.30;
  }
  if (/Tex_WalnutInterior_/i.test(texNames)) {
    return /Teak/i.test(name) ? 0.56 : 0.48;
  }
  if (/Tex_BoucleFabric_|Tex_WoolRug_|Cabin_BoucleWool_Roughness/i.test(texNames)) {
    return 0.88;
  }
  if (/^Mat_Bark_/i.test(name)) {
    return 0.82;
  }
  return null;
}

/**
 * On Mobile Eco only, drops subtle micro-grain normal/roughness-only maps from
 * non-baseColor opaque materials (metals, fabric, oiled furniture wood, tree bark)
 * while keeping all architectural baseColor textures (`Cabin_*`, `Tex_*`),
 * stone/gravel maps, PC screens, and `Foliage_Botanical_Atlas` 100% intact.
 * Running before `weld()` + `simplifyDenseMeshes()` also lets `LockBorder` weld
 * and decimate untextured-albedo curved metal/wood/bark shells cleanly.
 */
function stripMobileMicroDetailMaps(doc) {
  const strippedMats = new Set();
  for (const mat of doc.getRoot().listMaterials()) {
    if (mat.getAlphaMode() !== 'OPAQUE') continue;
    if (mat.getBaseColorTexture() || mat.getEmissiveTexture()) continue;
    if (isReflectiveMirrorMaterial(mat)) continue;
    const targetRoughness = resolveMobileMicroDetailRoughness(mat);
    if (targetRoughness === null) continue;
    mat.setNormalTexture(null);
    mat.setMetallicRoughnessTexture(null);
    mat.setRoughnessFactor(targetRoughness);
    strippedMats.add(mat);
  }
  if (strippedMats.size === 0) return 0;

  let prunedUv0 = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      if (strippedMats.has(prim.getMaterial()) && prim.getAttribute('TEXCOORD_0')) {
        prim.setAttribute('TEXCOORD_0', null);
        prunedUv0++;
      }
    }
  }
  return prunedUv0;
}

function resolveFoliageMergeName(nodeName, prims) {
  const matText = prims.map((p) => p.getMaterial()?.getName() || '').join(' ');
  const combined = `${nodeName} ${matText}`.toLowerCase();
  if (combined.includes('maple')) return 'Foliage_Crowns_Maple';
  if (combined.includes('birch')) return 'Foliage_Crowns_Birch';
  if (combined.includes('shrub') || combined.includes('grass') || combined.includes('bloom') || combined.includes('planter')) {
    return 'Foliage_Crowns_Shrub';
  }
  return 'Foliage_Crowns_Pine';
}

function hasProtectedPathToken(pathNames, groupName) {
  return pathNames.some(
    (token) =>
      PRESERVED_STATIC_NAMES.has(token) ||
      isProtectedChildNodeName(token) ||
      SIMPLIFY_PROTECTED_PREFIXES.some((prefix) => token.startsWith(prefix)) ||
      (groupName !== 'Foliage_Crowns' && isGlassNodeName(token)),
  );
}

function isMergeableOpaqueStaticPrim(prim, topGroup) {
  const mat = prim.getMaterial();
  if (mat?.getAlphaMode() === 'BLEND') return false;
  if (topGroup !== 'Foliage_Crowns') {
    const matName = mat?.getName() || '';
    if (/emissive|glass|water|mirror_reflective/i.test(matName)) return false;
  }
  return true;
}

function unifyColorAttributesBeforeJoin(doc, prims) {
  const hasAnyColor = prims.some((p) => Boolean(p.getAttribute('COLOR_0')));
  if (!hasAnyColor) return;
  for (const p of prims) {
    if (!p.getAttribute('COLOR_0')) {
      applyMaterialColorToPrimitive(doc, p, [1, 1, 1]);
    }
  }
}

function mergePrimitiveEntriesIntoMesh(doc, entries, targetParentNode, targetMeshName) {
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
    const relMat = getMatrixRelativeToGroup(entry.node, targetParentNode);
    const needsXform = !isIdentityMat4(relMat);
    for (const prim of entry.prims) {
      if (needsXform) {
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
        !PRESERVED_STATIC_NAMES.has(entry.node.getName() || '')
      ) {
        entry.node.dispose();
      }
      mergedNodes++;
    }
  }
  return { mergedNodes, beforePrims, afterPrims };
}

/**
 * Merges static opaque sibling meshes inside static structural groups, foliage
 * species buckets, and safe multi-instance emissive/prop subtrees (Garden bollards,
 * String bulbs, Roof soffits, Wall sconces, Step LEDs, ceiling/stair coves),
 * while leaving all Prop_* pivots, animated children, glass, colliders,
 * roof snow caps, Terrace_Planter_Foliage, Dimmer_Backplate, and Chimney_Flue_Stack intact.
 */
function mergeStaticSiblingMeshes(doc) {
  const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0];
  if (!scene) return { mergedNodes: 0, beforePrims: 0, afterPrims: 0 };

  const groupNodesByName = new Map();
  const buckets = new Map();
  const gardenHousingEntries = [];
  const gardenEmissiveEntries = [];
  const stringBulbEntries = [];
  const roofSoffitEntries = [];
  const sconceEmissiveEntries = [];
  const stepLedEmissiveEntries = [];
  const coveEmissiveEntries = [];
  let propGardenLightsNode = null;
  let propStringLightsNode = null;

  const walk = (node, ancestors, ancestorNodes) => {
    const name = node.getName() || '';
    if (STATIC_MERGE_GROUPS.has(name) || name === 'Foliage_Crowns' || name === 'Lights_Emissive') {
      if (!groupNodesByName.has(name)) groupNodesByName.set(name, node);
    }
    if (name === 'Prop_Garden_Lights') propGardenLightsNode = node;
    if (name === 'Prop_String_Lights') propStringLightsNode = node;

    const mesh = node.getMesh();
    const pathNames = [...ancestors, name];
    const topGroup = pathNames.find((p) => STATIC_MERGE_GROUPS.has(p) || p === 'Foliage_Crowns');

    if (
      mesh &&
      pathNames[0] === 'Lights_Emissive' &&
      name.startsWith('Emissive_Sconce_') &&
      node.listChildren().length === 0 &&
      !node.getSkin()
    ) {
      const prims = mesh.listPrimitives();
      if (prims.length > 0) sconceEmissiveEntries.push({ node, mesh, prims });
    } else if (
      mesh &&
      pathNames[0] === 'Lights_Emissive' &&
      name.startsWith('Emissive_Step_LED_') &&
      node.listChildren().length === 0 &&
      !node.getSkin()
    ) {
      const prims = mesh.listPrimitives();
      if (prims.length > 0) stepLedEmissiveEntries.push({ node, mesh, prims });
    } else if (
      mesh &&
      pathNames[0] === 'Lights_Emissive' &&
      (name === 'Emissive_Ceiling_Coves' || name === 'Emissive_Stair_LEDs') &&
      node.listChildren().length === 0 &&
      !node.getSkin()
    ) {
      const prims = mesh.listPrimitives();
      if (prims.length > 0) coveEmissiveEntries.push({ node, mesh, prims });
    } else if (mesh && topGroup && !node.getSkin() && !node.getExtension('EXT_mesh_gpu_instancing')) {
      const nodeParents = mesh.listParents().filter((p) => p.propertyType === 'Node');
      const prims = mesh.listPrimitives();

      if (nodeParents.length === 1 && prims.length > 0) {
        if (ancestors.includes('Prop_Garden_Lights') && node.listChildren().length === 0) {
          if (name.startsWith('Garden_Bollard_Housing_')) {
            gardenHousingEntries.push({ node, mesh, prims });
          } else if (name.startsWith('Emissive_Bollard_')) {
            gardenEmissiveEntries.push({ node, mesh, prims });
          }
        } else if (
          ancestors.includes('Prop_String_Lights') &&
          name.startsWith('Emissive_String_Bulb_') &&
          node.listChildren().length === 0
        ) {
          stringBulbEntries.push({ node, mesh, prims });
        } else if (
          topGroup === 'Roof_Detachable' &&
          name.startsWith('Emissive_Soffit_') &&
          node.listChildren().length === 0
        ) {
          roofSoffitEntries.push({ node, mesh, prims });
        } else if (!hasProtectedPathToken(pathNames, topGroup)) {
          const eligiblePrims = prims.filter((p) => isMergeableOpaqueStaticPrim(p, topGroup));
          if (eligiblePrims.length > 0) {
            const groupNode = groupNodesByName.get(topGroup);
            if (groupNode && (node === groupNode || ancestorNodes.includes(groupNode))) {
              const targetName =
                topGroup === 'Foliage_Crowns'
                  ? resolveFoliageMergeName(name, eligiblePrims)
                  : `${topGroup}_Static_Merged`;
              const key = `${topGroup}::${targetName}`;
              if (!buckets.has(key)) {
                buckets.set(key, { groupNode, targetName, entries: [] });
              }
              buckets.get(key).entries.push({ node, mesh, prims: eligiblePrims });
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
    const res = mergePrimitiveEntriesIntoMesh(doc, bucket.entries, bucket.groupNode, bucket.targetName);
    mergedNodes += res.mergedNodes;
    beforePrims += res.beforePrims;
    afterPrims += res.afterPrims;
  }

  if (propGardenLightsNode) {
    const resH = mergePrimitiveEntriesIntoMesh(
      doc,
      gardenHousingEntries,
      propGardenLightsNode,
      'Garden_Bollard_Housing_Merged',
    );
    const resE = mergePrimitiveEntriesIntoMesh(
      doc,
      gardenEmissiveEntries,
      propGardenLightsNode,
      'Emissive_Bollard_Merged',
    );
    mergedNodes += resH.mergedNodes + resE.mergedNodes;
    beforePrims += resH.beforePrims + resE.beforePrims;
    afterPrims += resH.afterPrims + resE.afterPrims;
  }

  if (propStringLightsNode && stringBulbEntries.length >= 2) {
    const resSB = mergePrimitiveEntriesIntoMesh(
      doc,
      stringBulbEntries,
      propStringLightsNode,
      'Emissive_String_Bulb_Merged',
    );
    mergedNodes += resSB.mergedNodes;
    beforePrims += resSB.beforePrims;
    afterPrims += resSB.afterPrims;
  }

  const roofNode = groupNodesByName.get('Roof_Detachable');
  if (roofNode && roofSoffitEntries.length >= 2) {
    const resSof = mergePrimitiveEntriesIntoMesh(
      doc,
      roofSoffitEntries,
      roofNode,
      'Emissive_Soffit_Merged',
    );
    mergedNodes += resSof.mergedNodes;
    beforePrims += resSof.beforePrims;
    afterPrims += resSof.afterPrims;
  }

  const lightsNode = groupNodesByName.get('Lights_Emissive');
  if (lightsNode) {
    if (sconceEmissiveEntries.length >= 2) {
      const resSc = mergePrimitiveEntriesIntoMesh(
        doc,
        sconceEmissiveEntries,
        lightsNode,
        'Emissive_Sconce_Merged',
      );
      mergedNodes += resSc.mergedNodes;
      beforePrims += resSc.beforePrims;
      afterPrims += resSc.afterPrims;
    }
    if (stepLedEmissiveEntries.length >= 2) {
      const resSt = mergePrimitiveEntriesIntoMesh(
        doc,
        stepLedEmissiveEntries,
        lightsNode,
        'Emissive_Step_LED_Merged',
      );
      mergedNodes += resSt.mergedNodes;
      beforePrims += resSt.beforePrims;
      afterPrims += resSt.afterPrims;
    }
    if (coveEmissiveEntries.length === 2) {
      const coveMat = coveEmissiveEntries[0].prims[0]?.getMaterial();
      if (coveMat) coveEmissiveEntries[1].prims[0]?.setMaterial(coveMat);
      const resCv = mergePrimitiveEntriesIntoMesh(
        doc,
        coveEmissiveEntries,
        lightsNode,
        'Emissive_Ceiling_Cove_Merged',
      );
      mergedNodes += resCv.mergedNodes;
      beforePrims += resCv.beforePrims;
      afterPrims += resCv.afterPrims;
    }
  }

  return { mergedNodes, beforePrims, afterPrims };
}

/**
 * Joins duplicate-material primitives inside remaining multi-primitive meshes
 * (e.g. Prop_Espresso_Bar, Prop_Terrace_Tub, Prop_Fireplace, Chimney_Flue_Stack)
 * after material consolidation.
 */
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
      unifyColorAttributesBeforeJoin(doc, groupPrims);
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

/**
 * Normalizes out-of-`[0,1]` tiled `TEXCOORD_0` attributes via `KHR_texture_transform`
 * so `quantize()` can pack UV0 losslessly into 16-bit/10-bit integers instead of
 * falling back to full float32. Leaves botanical/water/PC-screen UV0 untouched.
 */
function normalizeTiledUv0WithTransform(doc) {
  const root = doc.getRoot();
  const protectedUv0Meshes = new Set();
  traverseScene(doc, (node, ancestors) => {
    const mesh = node.getMesh();
    if (mesh && isUv0ProtectedPath(node.getName() || '', ancestors)) {
      protectedUv0Meshes.add(mesh);
    }
  });

  const primsByMaterial = new Map();
  for (const mesh of root.listMeshes()) {
    if (protectedUv0Meshes.has(mesh)) continue;
    if (/Terrace_Tub_Water|Foliage_Crowns|Emissive_PC_Screen/i.test(mesh.getName() || '')) continue;
    for (const prim of mesh.listPrimitives()) {
      const mat = prim.getMaterial();
      const uv0 = prim.getAttribute('TEXCOORD_0');
      if (!mat || !uv0) continue;
      if (/^Mat_Foliage_|Atlas|Tub_Water|PC_Screen/i.test(mat.getName() || '')) continue;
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
      const count = uv0.getCount();
      const xy = [0, 0];
      for (let i = 0; i < count; i++) {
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
      const usedOutside = acc
        .listParents()
        .some((p) => p.propertyType === 'Primitive' && !primSet.has(p));
      if (usedOutside) {
        const clone = acc.clone();
        clonedAccessors.set(acc, clone);
        for (const prim of prims) {
          if (prim.getAttribute('TEXCOORD_0') === acc) {
            prim.setAttribute('TEXCOORD_0', clone);
          }
        }
      }
    }

    const accessorsToWrite = new Set(
      [...uniqueAccessors].map((acc) => clonedAccessors.get(acc) ?? acc),
    );
    for (const acc of accessorsToWrite) {
      const count = acc.getCount();
      const xy = [0, 0];
      for (let i = 0; i < count; i++) {
        acc.getElement(i, xy);
        acc.setElement(i, [(xy[0] - minU) / spanU, (xy[1] - minV) / spanV]);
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

const STRUCTURAL_GROUP_SET = new Set([
  'Cabin_Static',
  'Roof_Detachable',
  'Lights_Emissive',
  'Window_Glass',
  'Foliage_Crowns',
  'Tree_Trunks',
  'Snow_Overlay',
  'Col_Walkable',
]);

// Planar architectural shell, walls, floors, roof, deck planks, entry steps, stairs,
// mezzanine, chimney, slats, flagstones, terrain, and plinth — NEVER decimated on mobile
// so walls, roof, deck, steps, and mirror wall stay 100% razor-clean with zero UV warping.
const MOBILE_PLANAR_ARCH_SKIP_PREFIXES = [
  'Cabin_Walls_',
  'Cabin_Foundation',
  'Cabin_Deck',
  'Cabin_Baseboards',
  'Cabin_Soffit',
  'Cabin_Beams',
  'Cabin_Brise_Soleil',
  'Cabin_Window_Mullions',
  'Floor_',
  'Roof_Main_',
  'Roof_Upper_Main',
  'Roof_Wellness_',
  'Mezzanine_',
  'Yard_Basalt_Flagstones',
  'Plinth_Base',
  'Study_Acoustic_Slat_Wall',
  'Loft_Headboard_Slat_Wall',
  'Terrace_Upper_Roof',
  'Prop_Front_Door',
  'Prop_Patio_Door',
];

const MOBILE_ORGANIC_LANDSCAPE_PREFIXES = [
  'Tree_',
  'Snow_Cap_',
  'Yard_Boulder',
  'Yard_Crevice_Moss',
];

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

/**
 * Cleanly reduces 3x3 cambered botanical alpha cards (9 verts, 8 tris per card)
 * on mobile while preserving 100% of leaf cards and crisp atlas UVs:
 * - Tree crowns (`Tree_*`): 4-tri tented cambered cards (corners + center vertex) -> -50% tris.
 * - Ground shrubs/ferns/reeds/blooms/planter: 2-tri quads (4 corners) -> -75% tris.
 */
function simplifyBotanicalFoliageCards(doc) {
  let cardsReduced = 0;
  let trisRemoved = 0;

  traverseScene(doc, (node, ancestors) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const name = node.getName() || '';
    const isFoliage =
      ancestors.includes('Foliage_Crowns') ||
      name === 'Foliage_Crowns' ||
      name === 'Terrace_Planter_Foliage';
    if (!isFoliage) return;

    const keepLocalVerts = [0, 2, 6, 8];
    const localTris = [0, 1, 3, 0, 3, 2];

    for (const prim of mesh.listPrimitives()) {
      if (!isExact3x3BotanicalCardGrid(prim)) continue;
      const posAcc = prim.getAttribute('POSITION');
      const cardCount = posAcc.getCount() / 9;
      const vertsPerCard = keepLocalVerts.length;
      const newVertCount = cardCount * vertsPerCard;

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
          for (let lv = 0; lv < vertsPerCard; lv++) {
            const srcOff = (baseV + keepLocalVerts[lv]) * elemSize;
            for (let k = 0; k < elemSize; k++) {
              dstArr[dstOff++] = srcArr[srcOff + k];
            }
          }
        }
        const buf = attr.getBuffer() ?? doc.getRoot().listBuffers()[0] ?? doc.createBuffer();
        const nextAttr = doc
          .createAccessor()
          .setType(attr.getType())
          .setNormalized(attr.getNormalized())
          .setArray(dstArr)
          .setBuffer(buf);
        prim.setAttribute(semantic, nextAttr);
      }

      const IdxCtor = newVertCount > 65535 ? Uint32Array : Uint16Array;
      const newIdx = new IdxCtor(cardCount * localTris.length);
      let iOff = 0;
      for (let c = 0; c < cardCount; c++) {
        const baseV = c * vertsPerCard;
        for (let k = 0; k < localTris.length; k++) {
          newIdx[iOff++] = baseV + localTris[k];
        }
      }
      const oldIdx = prim.getIndices();
      const idxBuf = oldIdx.getBuffer() ?? doc.getRoot().listBuffers()[0] ?? doc.createBuffer();
      const nextIdx = doc.createAccessor().setType('SCALAR').setArray(newIdx).setBuffer(idxBuf);
      prim.setIndices(nextIdx);

      cardsReduced += cardCount;
      trisRemoved += cardCount * (8 - localTris.length / 3);
    }
  });

  return { cardsReduced, trisRemoved };
}

function simplifyPrimitiveWithFlags(doc, prim, ratio, error, flags, allowUvFreePermissiveFallback = false) {
  if (prim.getMode() !== 4) return false;
  const posAcc = prim.getAttribute('POSITION');
  const idxAcc = prim.getIndices();
  if (!posAcc || !idxAcc) return false;

  const srcIdxArr = idxAcc.getArray();
  const srcPosArr = posAcc.getArray();
  const idx32 = srcIdxArr instanceof Uint32Array ? srcIdxArr : new Uint32Array(srcIdxArr);
  const pos32 = srcPosArr instanceof Float32Array ? srcPosArr : new Float32Array(srcPosArr);

  const srcTris = Math.floor(idx32.length / 3);
  const targetIdxCount = Math.max(12, Math.floor(srcTris * ratio)) * 3;
  if (targetIdxCount >= idx32.length) return false;

  let [dstIdx32] = MeshoptSimplifier.simplify(
    idx32,
    pos32,
    3,
    targetIdxCount,
    error,
    flags,
  );

  let usedPermissive = false;
  const hasUv0 = Boolean(prim.getAttribute('TEXCOORD_0'));
  if (
    allowUvFreePermissiveFallback &&
    !hasUv0 &&
    (dstIdx32.length === 0 || dstIdx32.length > Math.max(48, Math.floor(srcTris * ratio * 1.45)) * 3)
  ) {
    const [permDst] = MeshoptSimplifier.simplify(
      idx32,
      pos32,
      3,
      targetIdxCount,
      error,
      ['LockBorder', 'Permissive'],
    );
    if (permDst.length > 0 && (dstIdx32.length === 0 || permDst.length < dstIdx32.length * 0.85)) {
      dstIdx32 = permDst;
      usedPermissive = true;
    }
  }

  if (dstIdx32.length === 0 || dstIdx32.length >= idx32.length) return false;

  const oldVertCount = posAcc.getCount();
  const oldToNew = new Int32Array(oldVertCount).fill(-1);
  const newToOld = [];
  for (let i = 0; i < dstIdx32.length; i++) {
    const oldV = dstIdx32[i];
    if (oldToNew[oldV] === -1) {
      oldToNew[oldV] = newToOld.length;
      newToOld.push(oldV);
    }
  }

  // Repair any TEXCOORD_1 island-crossing triangles produced when collapsing UV-free
  // curved/hardware geometry across UVMap_Light seam edges so zero lightmap streaking occurs.
  const uv1Override = new Map();
  const uv1Acc = prim.getAttribute('TEXCOORD_1');
  if (usedPermissive && uv1Acc) {
    const uv1Src = uv1Acc.getArray();
    const maxEdge = 0.04;
    const dist2 = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
    const vertsByPos = new Map();
    for (let i = 0; i < oldVertCount; i++) {
      const k = `${Math.round(pos32[i * 3] * 1e4)},${Math.round(pos32[i * 3 + 1] * 1e4)},${Math.round(pos32[i * 3 + 2] * 1e4)}`;
      if (!vertsByPos.has(k)) vertsByPos.set(k, []);
      vertsByPos.get(k).push(i);
    }

    const remappedIdx = new Uint32Array(dstIdx32.length);
    for (let i = 0; i < dstIdx32.length; i++) remappedIdx[i] = oldToNew[dstIdx32[i]];

    const getUv = (newV) => {
      if (uv1Override.has(newV)) return uv1Override.get(newV);
      const ov = newToOld[newV];
      return [uv1Src[ov * 2], uv1Src[ov * 2 + 1]];
    };

    const cloneWithUv = (srcNewV, u, v) => {
      const cloneIdx = newToOld.length;
      newToOld.push(newToOld[srcNewV]);
      uv1Override.set(cloneIdx, [u, v]);
      return cloneIdx;
    };

    for (let t = 0; t < remappedIdx.length; t += 3) {
      const i0 = remappedIdx[t];
      const i1 = remappedIdx[t + 1];
      const i2 = remappedIdx[t + 2];
      const u0 = getUv(i0);
      const u1 = getUv(i1);
      const u2 = getUv(i2);
      const d01 = dist2(u0[0], u0[1], u1[0], u1[1]);
      const d12 = dist2(u1[0], u1[1], u2[0], u2[1]);
      const d20 = dist2(u2[0], u2[1], u0[0], u0[1]);
      if (Math.max(d01, d12, d20) <= maxEdge) continue;

      const fixOutlier = (slot, targetUv) => {
        const curNewV = remappedIdx[slot];
        const ov = newToOld[curNewV];
        const k = `${Math.round(pos32[ov * 3] * 1e4)},${Math.round(pos32[ov * 3 + 1] * 1e4)},${Math.round(pos32[ov * 3 + 2] * 1e4)}`;
        const cands = vertsByPos.get(k) || [];
        let bestU = targetUv[0];
        let bestV = targetUv[1];
        let bestD = Infinity;
        for (const c of cands) {
          const cu = uv1Src[c * 2];
          const cv = uv1Src[c * 2 + 1];
          const d = dist2(cu, cv, targetUv[0], targetUv[1]);
          if (d < bestD) {
            bestD = d;
            bestU = cu;
            bestV = cv;
          }
        }
        if (bestD > maxEdge) {
          bestU = targetUv[0];
          bestV = targetUv[1];
        }
        remappedIdx[slot] = cloneWithUv(curNewV, bestU, bestV);
      };

      if (d01 <= maxEdge) {
        fixOutlier(t + 2, [(u0[0] + u1[0]) * 0.5, (u0[1] + u1[1]) * 0.5]);
      } else if (d12 <= maxEdge) {
        fixOutlier(t, [(u1[0] + u2[0]) * 0.5, (u1[1] + u2[1]) * 0.5]);
      } else if (d20 <= maxEdge) {
        fixOutlier(t + 1, [(u2[0] + u0[0]) * 0.5, (u2[1] + u0[1]) * 0.5]);
      } else {
        remappedIdx[t + 1] = cloneWithUv(i1, u0[0], u0[1]);
        remappedIdx[t + 2] = cloneWithUv(i2, u0[0], u0[1]);
      }
    }

    const uniqueVerts = newToOld.length;
    if (uniqueVerts === 0) return false;
    for (const semantic of prim.listSemantics()) {
      const attr = prim.getAttribute(semantic);
      if (!attr) continue;
      const elemSize = attr.getElementSize();
      const srcArr = attr.getArray();
      const TypedCtor = srcArr.constructor;
      const dstArr = new TypedCtor(uniqueVerts * elemSize);
      for (let newV = 0; newV < uniqueVerts; newV++) {
        if (semantic === 'TEXCOORD_1' && uv1Override.has(newV)) {
          const uv = uv1Override.get(newV);
          dstArr[newV * 2] = uv[0];
          dstArr[newV * 2 + 1] = uv[1];
        } else {
          const srcOff = newToOld[newV] * elemSize;
          const dstOff = newV * elemSize;
          for (let k = 0; k < elemSize; k++) {
            dstArr[dstOff + k] = srcArr[srcOff + k];
          }
        }
      }
      const buf = attr.getBuffer() ?? doc.getRoot().listBuffers()[0] ?? doc.createBuffer();
      const nextAttr = doc
        .createAccessor()
        .setType(attr.getType())
        .setNormalized(attr.getNormalized())
        .setArray(dstArr)
        .setBuffer(buf);
      prim.setAttribute(semantic, nextAttr);
      if (attr.listParents().length === 0) attr.dispose();
    }
    const IdxCtor = uniqueVerts <= 65534 ? Uint16Array : Uint32Array;
    const finalIdx = new IdxCtor(remappedIdx.length);
    for (let i = 0; i < remappedIdx.length; i++) finalIdx[i] = remappedIdx[i];
    const idxBuf = idxAcc.getBuffer() ?? doc.getRoot().listBuffers()[0] ?? doc.createBuffer();
    prim.setIndices(doc.createAccessor().setType('SCALAR').setArray(finalIdx).setBuffer(idxBuf));
    if (idxAcc.listParents().length === 0) idxAcc.dispose();
    return true;
  }

  const uniqueVerts = newToOld.length;
  if (uniqueVerts === 0) return false;

  for (const semantic of prim.listSemantics()) {
    const attr = prim.getAttribute(semantic);
    if (!attr) continue;
    const elemSize = attr.getElementSize();
    const srcArr = attr.getArray();
    const TypedCtor = srcArr.constructor;
    const dstArr = new TypedCtor(uniqueVerts * elemSize);
    for (let newV = 0; newV < uniqueVerts; newV++) {
      const srcOff = newToOld[newV] * elemSize;
      const dstOff = newV * elemSize;
      for (let k = 0; k < elemSize; k++) {
        dstArr[dstOff + k] = srcArr[srcOff + k];
      }
    }
    const buf = attr.getBuffer() ?? doc.getRoot().listBuffers()[0] ?? doc.createBuffer();
    const nextAttr = doc
      .createAccessor()
      .setType(attr.getType())
      .setNormalized(attr.getNormalized())
      .setArray(dstArr)
      .setBuffer(buf);
    prim.setAttribute(semantic, nextAttr);
    if (attr.listParents().length === 0) attr.dispose();
  }

  const IdxCtor = uniqueVerts <= 65534 ? Uint16Array : Uint32Array;
  const finalIdx = new IdxCtor(dstIdx32.length);
  for (let i = 0; i < dstIdx32.length; i++) {
    finalIdx[i] = oldToNew[dstIdx32[i]];
  }
  const idxBuf = idxAcc.getBuffer() ?? doc.getRoot().listBuffers()[0] ?? doc.createBuffer();
  const nextIdx = doc.createAccessor().setType('SCALAR').setArray(finalIdx).setBuffer(idxBuf);
  prim.setIndices(nextIdx);
  if (idxAcc.listParents().length === 0) idxAcc.dispose();
  return true;
}

/**
 * Runs profile-aware simplification BEFORE `mergeStaticSiblingMeshes` so every original
 * Blender mesh name is evaluated accurately prior to static batching:
 * - `desktop`: ultra-conservative (`ratio: 0.75, error: 0.0012`) only on non-hero
 *   background meshes (> 120 tris), preserving ~224k sculpted triangles.
 * - `mobile`: controlled tiered `MeshoptSimplifier` decimation (`LockBorder` + `Permissive`)
 *   targeting 80k-110k total triangles across landscape, snow, static architecture,
 *   sculpted furniture, and dense static prop bodies while strictly skipping
 *   `Col_Walkable`, glass, mirrors, water, emissives, foliage cards, and animated child parts.
 */
function simplifyDenseMeshes(doc, opts, alreadyCompressed = false) {
  const root = doc.getRoot();
  let totalTris = 0;
  const protectedMeshes = new Set();
  const meshTierByMesh = new Map();

  traverseScene(doc, (node, ancestors) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const name = node.getName() || '';
    const prims = mesh.listPrimitives();
    const instances = getNodeInstanceCount(node);
    for (const p of prims) totalTris += getPrimitiveTriangleCount(p) * instances;

    const pathNames = [...ancestors, name];

    if (opts.profile === 'mobile') {
      const nonGroupTokens = pathNames.filter((t) => !STRUCTURAL_GROUP_SET.has(t));
      const isHardProtected =
        pathNames.some(
          (token) =>
            token === 'Col_Walkable' ||
            token === 'Window_Glass' ||
            token === 'Lights_Emissive' ||
            token === 'Foliage_Crowns' ||
            token === 'Terrace_Planter_Foliage' ||
            token === 'Terrace_Tub_Water' ||
            token === 'Dimmer_Backplate' ||
            token === 'Wellness_Mirror_Frame_Mirror' ||
            token === 'CD_18_Mirror_Glass' ||
            token === 'CD_06_BeanJar_Glass' ||
            token === 'CD_07_Glass_Carafe' ||
            token === 'CD_12_StormGlass_Globe' ||
            token === 'CD_17_Bedside_Glass' ||
            token === 'CD_21_Wine_Glass' ||
            token === 'Deck_Lantern_Glass' ||
            token === 'Espresso_Glass_Carafe' ||
            token.startsWith('Emissive_') ||
            token.startsWith('Col_') ||
            isProtectedChildNodeName(token),
        ) ||
        nonGroupTokens.some((token) =>
          MOBILE_PLANAR_ARCH_SKIP_PREFIXES.some((prefix) => token.startsWith(prefix)),
        ) ||
        isTransparentGlass(name, ancestors, null) ||
        prims.some((p) => isReflectiveMirrorMaterial(p.getMaterial()));

      if (isHardProtected) {
        protectedMeshes.add(mesh);
        return;
      }

      const isLandscapeOrSnow =
        pathNames.includes('Tree_Trunks') ||
        pathNames.includes('Snow_Overlay') ||
        nonGroupTokens.some(
          (t) =>
            t === 'Yard_Ground_Terrain' ||
            MOBILE_ORGANIC_LANDSCAPE_PREFIXES.some((p) => t.startsWith(p)),
        );
      const isArchDetail = nonGroupTokens.some(
        (t) =>
          t.startsWith('Chimney_') ||
          t.startsWith('Prop_Fireplace') ||
          t.startsWith('Stairs_') ||
          t.startsWith('Cabin_Firewood_Shed') ||
          t.startsWith('Roof_Snow_Guards'),
      );
      const isCraftDetail = nonGroupTokens.some((t) => /^CD_\d+_/i.test(t));
      const tier = isLandscapeOrSnow
        ? 'landscape'
        : isArchDetail
          ? 'arch_detail'
          : isCraftDetail
            ? 'detail'
            : 'furniture';
      if (!meshTierByMesh.has(mesh)) meshTierByMesh.set(mesh, tier);
      return;
    }

    const isProtected =
      pathNames.some(
        (token) =>
          PRESERVED_STATIC_NAMES.has(token) ||
          isProtectedChildNodeName(token) ||
          HERO_SIMPLIFY_SKIP_PREFIXES.some((prefix) => token.startsWith(prefix)) ||
          token === 'Window_Glass' ||
          token === 'Foliage_Crowns' ||
          token === 'Snow_Overlay',
      ) ||
      isTransparentGlass(name, ancestors, null) ||
      prims.some((p) => isReflectiveMirrorMaterial(p.getMaterial()));

    if (isProtected) protectedMeshes.add(mesh);
  });

  if (opts.dryTest || alreadyCompressed || totalTris < 10_000) {
    return { simplifiedPrims: 0, beforeTris: totalTris, afterTris: totalTris };
  }

  let simplifiedPrims = 0;
  for (const mesh of root.listMeshes()) {
    if (protectedMeshes.has(mesh)) continue;
    const tier = meshTierByMesh.get(mesh) ?? 'furniture';

    for (const prim of mesh.listPrimitives()) {
      if (prim.getMode() !== 4) continue;
      const mat = prim.getMaterial();
      const matName = mat?.getName() || '';
      if (/emissive|glass|water|foliage|atlas|pc_screen|mirror_reflective|collider/i.test(matName)) {
        continue;
      }
      if (mat?.getAlphaMode() === 'BLEND') continue;

      const primTris = getPrimitiveTriangleCount(prim);
      if (opts.profile === 'mobile') {
        const minPrimTris = tier === 'detail' ? 40 : tier === 'arch_detail' ? 60 : 36;
        if (primTris <= minPrimTris) continue;
        // LockBorder first; UV-free (!TEXCOORD_0) curved/hardware primitives may fall back
        // to seam-repaired collapse when UVMap_Light island splits block LockBorder.
        const cfg =
          tier === 'landscape'
            ? { ratio: 0.14, error: 0.065, flags: ['LockBorder'] }
            : tier === 'arch_detail'
              ? { ratio: 0.36, error: 0.022, flags: ['LockBorder'] }
              : tier === 'detail'
                ? { ratio: 0.35, error: 0.015, flags: ['LockBorder'] }
                : { ratio: 0.18, error: 0.05, flags: ['LockBorder'] };
        if (simplifyPrimitiveWithFlags(doc, prim, cfg.ratio, cfg.error, cfg.flags, true)) {
          simplifiedPrims++;
        }
      } else {
        if (primTris <= 120) continue;
        simplifyPrimitive(prim, {
          simplifier: MeshoptSimplifier,
          ratio: 0.75,
          error: 0.0012,
          lockBorder: true,
        });
        simplifiedPrims++;
      }
    }
  }

  let afterTris = 0;
  traverseScene(doc, (node) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const instances = getNodeInstanceCount(node);
    for (const p of mesh.listPrimitives()) afterTris += getPrimitiveTriangleCount(p) * instances;
  });

  return { simplifiedPrims, beforeTris: totalTris, afterTris };
}

function countScenePrimAttributes(doc) {
  let texcoord1Prims = 0;
  let protectedUv0Prims = 0;
  traverseScene(doc, (node, ancestors) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const requiresUv0 = isUv0ProtectedPath(node.getName() || '', ancestors);
    for (const prim of mesh.listPrimitives()) {
      if (prim.getAttribute('TEXCOORD_1')) texcoord1Prims++;
      if (requiresUv0 && prim.getAttribute('TEXCOORD_0')) protectedUv0Prims++;
    }
  });
  return { texcoord1Prims, protectedUv0Prims };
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
        const prev = meshWorldScale.get(mesh) ?? 0;
        if (maxScale > prev) meshWorldScale.set(mesh, maxScale);
      }
      for (const child of node.listChildren()) {
        walkScale(child, worldMat);
      }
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
    const localExtent = Number.isFinite(minX)
      ? Math.max(maxX - minX, maxY - minY, maxZ - minZ)
      : 1;
    const scale = meshWorldScale.get(mesh) || 1;
    extents.set(mesh, localExtent * scale);
  }
  return extents;
}

/**
 * Unshifts left-shifted quantized integer attributes after `quantize()` so
 * Meshopt `FILTER` delta-coding encodes compact 10-12 bit integers instead of
 * 16-bit shifted steps. Skips `Snow_Overlay` and `Col_Walkable` for `POSITION`
 * (`attachSnowBaseYAttribute` relies on high-precision local X coordinates).
 */
function unshiftQuantizedAttributes(doc, kttMaterials, meshExtents, isMobile = false) {
  const root = doc.getRoot();
  const excludedPosMeshes = new Set();
  traverseScene(doc, (node, ancestors) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    const name = node.getName() || '';
    if (
      name === 'Snow_Overlay' ||
      ancestors.includes('Snow_Overlay') ||
      name === 'Col_Walkable' ||
      ancestors.includes('Col_Walkable')
    ) {
      excludedPosMeshes.add(mesh);
    }
  });

  // Unify integer bit depth per connected (mesh, POSITION) component so every primitive
  // under a node uses the exact same rescale multiplier as its parent node scale.
  const posMeshBits = new Map();
  const accessorUsers = new Map();

  for (const mesh of root.listMeshes()) {
    const largeBits = isMobile ? 11 : 12;
    const smallBits = isMobile ? 10 : 11;
    const bits = (meshExtents.get(mesh) ?? 1) > 3.5 ? largeBits : smallBits;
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
    // Skip accessors already stored in compact <=12-bit integer range (idempotency guard).
    if (maxAbs <= maxQ * 1.5) continue;

    const posScale = 32767 / maxQ;
    for (let i = 0; i < arr.length; i++) {
      arr[i] = Math.round(arr[i] / posScale);
    }
    for (const u of users) {
      posMeshScale.set(u.mesh, posScale);
    }
  }

  for (const node of root.listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const scale = posMeshScale.get(mesh);
    if (!scale) continue;
    const s = node.getScale();
    node.setScale([s[0] * scale, s[1] * scale, s[2] * scale]);
  }

  if (kttMaterials.size === 0) return;

  // Unshift TEXCOORD_0 on normalized tiled materials to 10-bit integers.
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
      (acc) =>
        !uv0NonKttAccessors.has(acc) &&
        acc.getComponentType() === 5123 &&
        acc.getNormalized(),
    ),
  );
  if (eligibleAccessors.size === 0) return;

  const uvBits = isMobile ? 9 : 10;
  const kttFactor = 65535 / ((1 << uvBits) - 1);
  const unshiftedUvAccessors = new Set();
  for (const acc of eligibleAccessors) {
    const arr = acc.getArray();
    let maxVal = 0;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] > maxVal) maxVal = arr[i];
    }
    if (maxVal <= ((1 << uvBits) - 1) * 1.5) continue;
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

function fitWithinDimensions(width, height, maxWidth, maxHeight) {
  if (width <= maxWidth && height <= maxHeight) return [width, height];
  const scale = Math.min(maxWidth / width, maxHeight / height);
  return [
    Math.max(1, Math.round(width * scale)),
    Math.max(1, Math.round(height * scale)),
  ];
}

function replaceTextureUriExtension(uri, targetExt) {
  if (!uri) return uri;
  const ext = path.posix.extname(uri) || path.extname(uri);
  return ext ? `${uri.slice(0, -ext.length)}.${targetExt}` : `${uri}.${targetExt}`;
}

/**
 * Encodes `Foliage_Botanical_Atlas` directly via Sharp as full-resolution WebP RGBA
 * (`quality: 86`, `alphaQuality: 95`) because `@gltf-transform/functions`'s
 * `compressTexture` drops `alphaQuality`.
 */
async function compressBotanicalAtlas(texture, srcImage, srcMeta, size, maxTexSize, isMobile = false) {
  const mime = texture.getMimeType();
  const uri = texture.getURI() || '';
  const exceedsDim = size[0] > maxTexSize || size[1] > maxTexSize;

  let pipeline = sharp(srcImage);
  if (exceedsDim) {
    const [dstW, dstH] = fitWithinDimensions(size[0], size[1], maxTexSize, maxTexSize);
    pipeline = pipeline.resize(dstW, dstH, {
      fit: 'fill',
      kernel: sharp.kernel.lanczos3,
    });
  }

  const dstBuffer = await pipeline
    .ensureAlpha()
    .webp({
      quality: isMobile ? 70 : BOTANICAL_WEBP_QUALITY,
      alphaQuality: isMobile ? 88 : BOTANICAL_WEBP_ALPHA_QUALITY,
      effort: 6,
    })
    .toBuffer();

  const keepExistingWebp =
    mime === 'image/webp' &&
    !exceedsDim &&
    Boolean(srcMeta?.hasAlpha) &&
    dstBuffer.byteLength >= srcImage.byteLength;

  if (!keepExistingWebp) {
    const dstView = new Uint8Array(
      dstBuffer.buffer,
      dstBuffer.byteOffset,
      dstBuffer.byteLength,
    );
    texture.setImage(dstView).setMimeType('image/webp');
    if (uri && mime !== 'image/webp') {
      texture.setURI(replaceTextureUriExtension(uri, 'webp'));
    }
  }
}

async function compressLinearTextureWebp(texture, srcImage, srcMeta, size, cap, isNormal, isProceduralSurface, isMobile = false) {
  const mime = texture.getMimeType();
  const uri = texture.getURI() || '';
  const quality = isMobile
    ? isNormal
      ? 74
      : 72
    : isNormal
      ? NORMAL_WEBP_QUALITY
      : ROUGHNESS_WEBP_QUALITY;

  const encodeWithCap = async (targetCap) => {
    const exceeds = size[0] > targetCap || size[1] > targetCap;
    let pipeline = sharp(srcImage);
    if (exceeds) {
      const [dstW, dstH] = fitWithinDimensions(size[0], size[1], targetCap, targetCap);
      pipeline = pipeline.resize(dstW, dstH, {
        fit: 'fill',
        kernel: sharp.kernel.lanczos3,
      });
    }
    return pipeline
      .webp({
        quality,
        effort: 6,
        ...(isNormal ? { smartSubsample: false } : {}),
      })
      .toBuffer();
  };

  const texName = texture.getName() || '';
  const isCabinPbr = /^Cabin_/i.test(texName) || /^Cabin_/i.test(path.basename(uri));
  let dstBuffer = await encodeWithCap(cap);
  let effectiveCap = cap;
  if (
    isProceduralSurface &&
    !isCabinPbr &&
    dstBuffer.byteLength > LINEAR_RESIZE_THRESHOLD_BYTES &&
    cap > LINEAR_FALLBACK_CAP &&
    Math.max(size[0], size[1]) > LINEAR_FALLBACK_CAP
  ) {
    effectiveCap = LINEAR_FALLBACK_CAP;
    dstBuffer = await encodeWithCap(LINEAR_FALLBACK_CAP);
  }

  const exceedsEffective = size[0] > effectiveCap || size[1] > effectiveCap;
  const keepExistingWebp =
    mime === 'image/webp' &&
    !exceedsEffective &&
    dstBuffer.byteLength >= srcImage.byteLength;

  if (!keepExistingWebp) {
    const dstView = new Uint8Array(
      dstBuffer.buffer,
      dstBuffer.byteOffset,
      dstBuffer.byteLength,
    );
    texture.setImage(dstView).setMimeType('image/webp');
    if (uri && mime !== 'image/webp') {
      texture.setURI(replaceTextureUriExtension(uri, 'webp'));
    }
  }
  return effectiveCap;
}

/**
 * Converts embedded PBR textures to WebP via Sharp:
 * - `Foliage_Botanical_Atlas` (`/foliage|atlas/i`): full `maxTexSize` (1024px) WebP RGBA
 *   with `quality: 86, alphaQuality: 95`.
 * - `Tex_*` & linear normal/roughness/occlusion maps: capped at `maxProceduralTexSize`
 *   (512px) with high-quality lossy WebP (downscaled to 256px if > 35 KB), and
 *   `webpQuality` (82) for sRGB maps.
 * - Strictly skips any `*lightmap*` texture.
 */
async function optimizeTextures(doc, opts) {
  const textures = doc.getRoot().listTextures();
  const processed = [];

  for (const texture of textures) {
    const name = texture.getName() || '';
    const uri = texture.getURI() || '';
    const label = name || uri || 'unnamed-texture';
    if (/lightmap/i.test(name) || /lightmap/i.test(uri)) continue;

    const mime = texture.getMimeType();
    if (mime !== 'image/png' && mime !== 'image/jpeg' && mime !== 'image/webp') continue;

    const srcImage = texture.getImage();
    if (!srcImage) continue;

    const srcMeta = await sharp(srcImage).metadata().catch(() => null);
    let size = texture.getSize();
    if (!size && srcMeta?.width && srcMeta?.height) {
      size = [srcMeta.width, srcMeta.height];
    }
    if (!size) continue;

    const beforeBytes = srcImage.byteLength;
    const isBotanicalAtlas = BOTANICAL_ATLAS_PATTERN.test(name) || BOTANICAL_ATLAS_PATTERN.test(uri);
    let mode;

    if (isBotanicalAtlas) {
      mode = 'botanical-atlas-rgba';
      await compressBotanicalAtlas(
        texture,
        srcImage,
        srcMeta,
        size,
        opts.maxTexSize,
        opts.profile === 'mobile',
      );
    } else {
      const slots = listTextureSlots(texture);
      const isColorTexture =
        getTextureColorSpace(texture) === 'srgb' ||
        slots.some((s) => s === 'baseColorTexture' || s === 'emissiveTexture');
      const isProceduralSurface =
        PROCEDURAL_TEX_PATTERN.test(name) ||
        PROCEDURAL_TEX_PATTERN.test(path.basename(uri)) ||
        (slots.length > 0 &&
          slots.every(
            (s) =>
              s === 'normalTexture' ||
              s === 'metallicRoughnessTexture' ||
              s === 'occlusionTexture',
          ));

      const cap = isProceduralSurface
        ? Math.min(opts.maxProceduralTexSize, opts.maxTexSize)
        : opts.maxTexSize;

      if (isColorTexture) {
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
        const isNormal =
          slots.some((s) => s === 'normalTexture') || /_norm(al)?$/i.test(name);
        mode = isNormal ? 'linear-normal-webp' : 'linear-pbr-webp';
        await compressLinearTextureWebp(
          texture,
          srcImage,
          srcMeta,
          size,
          cap,
          isNormal,
          isProceduralSurface,
          opts.profile === 'mobile',
        );
      }
    }

    const afterImg = texture.getImage();
    const afterMeta = afterImg ? await sharp(afterImg).metadata().catch(() => null) : null;
    const afterSize =
      afterMeta?.width && afterMeta?.height ? [afterMeta.width, afterMeta.height] : size;

    processed.push({
      label,
      mode,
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

function traverseScene(doc, visitor) {
  const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0];
  if (!scene) return;

  const visit = (node, ancestors) => {
    visitor(node, ancestors);
    const nextAncestors = [...ancestors, node.getName()];
    for (const child of node.listChildren()) {
      visit(child, nextAncestors);
    }
  };

  for (const child of scene.listChildren()) {
    visit(child, []);
  }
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
    const lo = a < b ? a : b;
    const hi = a < b ? b : a;
    const key = `${lo}:${hi}`;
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
  for (const c of edgeCounts.values()) {
    if (c > 2) nonManifold++;
  }
  return nonManifold;
}

/**
 * Computes geometry, draw-call, UV2, material-extension, collider, and named-node metrics.
 */
async function collectMetrics(doc) {
  const root = doc.getRoot();
  const nodePositions = new Map();
  const texcoord1MeshSet = new Set();
  const staticMissingUv2 = [];
  const invalidUv2Meshes = [];
  const leakedUv2MirrorGlassWater = [];
  const soffitNodeNames = [];
  const sconceNodeNames = [];
  const stepLedNodeNames = [];
  const stringBulbNodeNames = [];

  let meshNodeCount = 0;
  let totalTriangles = 0;
  let drawCallEstimate = 0;
  let visibleDrawCalls = 0;
  let texcoord1PrimCount = 0;
  let protectedUv0PrimCount = 0;
  let colWalkableTris = 0;
  let colWalkableNonManifoldEdges = 0;

  traverseScene(doc, (node, ancestors) => {
    const name = node.getName() || '';
    if (name && !nodePositions.has(name)) {
      nodePositions.set(name, node.getWorldTranslation());
    }

    const mesh = node.getMesh();
    if (!mesh) return;

    if (name.startsWith('Emissive_Soffit')) soffitNodeNames.push(name);
    if (name.startsWith('Emissive_Sconce')) sconceNodeNames.push(name);
    if (name.startsWith('Emissive_Step_LED')) stepLedNodeNames.push(name);
    if (name.startsWith('Emissive_String_Bulb')) stringBulbNodeNames.push(name);

    meshNodeCount++;
    const instances = getNodeInstanceCount(node);
    const prims = mesh.listPrimitives();
    const inCollisionGroup = ancestors.includes('Col_Walkable') || name === 'Col_Walkable';
    const inStaticBakeGroup =
      STATIC_UV2_GROUPS.has(name) || ancestors.some((a) => STATIC_UV2_GROUPS.has(a));
    const inExcludedSubgroup =
      NON_BAKED_GROUPS.has(name) ||
      ancestors.some((a) => NON_BAKED_GROUPS.has(a)) ||
      name.startsWith('Emissive_') ||
      ancestors.some((a) => a.startsWith('Emissive_')) ||
      isTransparentGlass(name, ancestors, null);
    const requiresUv0 = isUv0ProtectedPath(name, ancestors);

    drawCallEstimate += prims.length;
    if (!inCollisionGroup) visibleDrawCalls += prims.length;

    const isDedicatedGlassOrWaterMesh =
      prims.length > 0 &&
      prims.every((p) => {
        const pm = p.getMaterial();
        const pmn = pm?.getName() || '';
        return (
          isTransparentGlass(name, ancestors, pm) ||
          name === 'Terrace_Tub_Water' ||
          ancestors.includes('Terrace_Tub_Water') ||
          /Mat_Terrace_Tub_Water/i.test(pmn)
        );
      });

    let meshHasUv2 = false;
    for (const prim of prims) {
      const primTris = getPrimitiveTriangleCount(prim);
      totalTriangles += primTris * instances;
      if (inCollisionGroup) {
        colWalkableTris += primTris * instances;
        colWalkableNonManifoldEdges += countPrimitiveNonManifoldEdges(prim);
      }
      if (requiresUv0 && prim.getAttribute('TEXCOORD_0')) {
        protectedUv0PrimCount++;
      }
      const primMat = prim.getMaterial();
      const primMatName = primMat?.getName() || '';
      const isNonBakedPrimMat =
        /^Mat_Emissive_/i.test(primMatName) ||
        isTransparentGlass(name, ancestors, primMat) ||
        isReflectiveMirrorMaterial(primMat);
      const uv2 = prim.getAttribute('TEXCOORD_1');
      if (uv2) {
        if (isReflectiveMirrorMaterial(primMat) || isDedicatedGlassOrWaterMesh) {
          leakedUv2MirrorGlassWater.push(`${name || mesh.getName() || 'unnamed'}(${primMatName || 'no-mat'})`);
        }
        texcoord1PrimCount++;
        meshHasUv2 = true;
        const arr = uv2.getArray();
        let hasInvalid = !arr || arr.length === 0;
        if (!hasInvalid) {
          for (let i = 0; i < arr.length; i++) {
            if (!Number.isFinite(arr[i])) {
              hasInvalid = true;
              break;
            }
          }
        }
        if (hasInvalid) invalidUv2Meshes.push(name || mesh.getName() || 'unnamed');
      } else if (inStaticBakeGroup && !inExcludedSubgroup && !isNonBakedPrimMat) {
        staticMissingUv2.push(name || mesh.getName() || 'unnamed');
      }
    }

    if (meshHasUv2) texcoord1MeshSet.add(mesh);
  });

  const extProtectedMats = collectExtensionProtectedMaterials(doc);
  const opaqueMatsWithStrippedExts = [];
  let hasMirrorReflective = false;
  for (const mat of root.listMaterials()) {
    if (isReflectiveMirrorMaterial(mat)) hasMirrorReflective = true;
    if (extProtectedMats.has(mat)) continue;
    const leaking = STRIPPABLE_MATERIAL_EXTENSIONS.filter((e) => Boolean(mat.getExtension(e)));
    if (leaking.length > 0) {
      opaqueMatsWithStrippedExts.push(`${mat.getName() || 'unnamed'}(${leaking.join(',')})`);
    }
  }

  let uniqueTriangles = 0;
  for (const mesh of root.listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      uniqueTriangles += getPrimitiveTriangleCount(prim);
    }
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
    texcoord1MeshCount: texcoord1MeshSet.size,
    texcoord1PrimCount,
    protectedUv0PrimCount,
    staticMissingUv2: [...new Set(staticMissingUv2)],
    invalidUv2Meshes: [...new Set(invalidUv2Meshes)],
    leakedUv2MirrorGlassWater: [...new Set(leakedUv2MirrorGlassWater)],
    opaqueMatsWithStrippedExts,
    hasMirrorReflective,
    colWalkableTris,
    colWalkableNonManifoldEdges,
    soffitNodeCount: soffitNodeNames.length,
    sconceNodeCount: sconceNodeNames.length,
    stepLedNodeCount: stepLedNodeNames.length,
    stringBulbNodeNames,
    extensionsUsed,
    nodePositions,
    sceneBounds,
  };
}

function validateGlbHeader(filePath) {
  const stat = fs.statSync(filePath);
  if (stat.size < 20) {
    throw new Error(`Invalid GLB file (too small: ${stat.size} B): ${filePath}`);
  }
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

/**
 * Verifies file budget, glTF/Meshopt round-trip decode, structural hierarchy,
 * Prop_* world pivots, and TEXCOORD_1 preservation on the exported GLB.
 */
function auditOutput({
  outputPath,
  outputBytes,
  inMetrics,
  postMergeCounts,
  outMetrics,
  contract,
  opts,
}) {
  const errors = [];
  const warnings = [];
  const maxBytes = Math.round(opts.maxSizeMb * BYTES_PER_MB);
  const warnBytes = Math.round(opts.warnSizeMb * BYTES_PER_MB);

  if (outputBytes >= maxBytes) {
    errors.push(
      `Output size ${outputBytes} B (${(outputBytes / BYTES_PER_MB).toFixed(2)} MB) must be strictly < ${opts.maxSizeMb.toFixed(2)} MB`,
    );
  } else if (outputBytes > warnBytes) {
    warnings.push(
      `Output size ${(outputBytes / BYTES_PER_MB).toFixed(2)} MB exceeds soft warning threshold ${opts.warnSizeMb.toFixed(2)} MB`,
    );
  }

  if (outMetrics.meshNodeCount > 0 && !outMetrics.extensionsUsed.includes('EXT_meshopt_compression')) {
    errors.push('Missing EXT_meshopt_compression in exported GLB extensionsUsed');
  }

  if (outMetrics.maxTextureDim > opts.maxTexSize) {
    errors.push(
      `Embedded texture dimension ${outMetrics.maxTextureDim}px exceeds max ${opts.maxTexSize}px`,
    );
  }

  const proceduralCap = Math.min(opts.maxProceduralTexSize, opts.maxTexSize);
  for (const tex of outMetrics.textureInfos) {
    const isAtlas = BOTANICAL_ATLAS_PATTERN.test(tex.name) || BOTANICAL_ATLAS_PATTERN.test(tex.uri);
    const isProcedural =
      !isAtlas &&
      (PROCEDURAL_TEX_PATTERN.test(tex.name) || PROCEDURAL_TEX_PATTERN.test(path.basename(tex.uri)));
    if (isAtlas) {
      if (tex.mimeType !== 'image/webp') {
        errors.push(`Botanical atlas "${tex.name || tex.uri}" must be WebP, got ${tex.mimeType}`);
      }
      if (tex.hasAlpha === false) {
        errors.push(`Botanical atlas "${tex.name || tex.uri}" lost alpha channel`);
      }
      const inTex = inMetrics.textureInfos.find(
        (t) => (t.name && t.name === tex.name) || (t.uri && t.uri === tex.uri),
      );
      if (inTex?.size && tex.size) {
        const expectedMax = Math.min(Math.max(inTex.size[0], inTex.size[1]), opts.maxTexSize);
        const actualMax = Math.max(tex.size[0], tex.size[1]);
        if (actualMax < expectedMax) {
          errors.push(
            `Botanical atlas "${tex.name || tex.uri}" downscaled unexpectedly: ${actualMax}px < ${expectedMax}px`,
          );
        }
      }
    } else if (isProcedural && tex.size) {
      const actualMax = Math.max(tex.size[0], tex.size[1]);
      if (actualMax > proceduralCap) {
        errors.push(
          `Procedural texture "${tex.name || tex.uri}" (${actualMax}px) exceeds ${proceduralCap}px cap`,
        );
      }
    }
  }

  const expectedUv0Prims = postMergeCounts?.protectedUv0Prims ?? inMetrics.protectedUv0PrimCount;
  if (outMetrics.protectedUv0PrimCount < expectedUv0Prims) {
    errors.push(
      `Protected TEXCOORD_0 stripped on Foliage_Crowns/Terrace_Tub_Water/PC_Screen: expected=${expectedUv0Prims}, output=${outMetrics.protectedUv0PrimCount}`,
    );
  }

  const expectedUv2Prims = postMergeCounts?.texcoord1Prims ?? inMetrics.texcoord1PrimCount;
  if (outMetrics.texcoord1PrimCount < expectedUv2Prims) {
    errors.push(
      `TEXCOORD_1 pruned/lost: expected=${expectedUv2Prims}, output=${outMetrics.texcoord1PrimCount}`,
    );
  }

  if (outMetrics.invalidUv2Meshes.length > 0) {
    errors.push(`Invalid/NaN TEXCOORD_1 values in meshes: ${outMetrics.invalidUv2Meshes.join(', ')}`);
  }
  if (outMetrics.leakedUv2MirrorGlassWater.length > 0) {
    errors.push(
      `TEXCOORD_1 (UV2) leaked onto mirror/glass/water: ${outMetrics.leakedUv2MirrorGlassWater.join(', ')}`,
    );
  }
  for (const preservedGlassOrMirror of [
    'CD_18_Mirror_Glass',
    'CD_06_BeanJar_Glass',
    'CD_07_Glass_Carafe',
    'CD_12_StormGlass_Globe',
    'CD_17_Bedside_Glass',
    'CD_21_Wine_Glass',
  ]) {
    if (inMetrics.nodePositions.has(preservedGlassOrMirror) && !outMetrics.nodePositions.has(preservedGlassOrMirror)) {
      errors.push(`Protected glass/mirror node was stripped or merged: ${preservedGlassOrMirror}`);
    }
  }

  if (inMetrics.sceneBounds && outMetrics.sceneBounds) {
    const minDrift = distance3(inMetrics.sceneBounds.min, outMetrics.sceneBounds.min);
    const maxDrift = distance3(inMetrics.sceneBounds.max, outMetrics.sceneBounds.max);
    if (minDrift > 0.02 || maxDrift > 0.02) {
      errors.push(
        `Scene world bounds drifted (minDrift=${minDrift.toFixed(4)}m, maxDrift=${maxDrift.toFixed(4)}m)`,
      );
    }
  }

  let preservedGroups = [];
  let preservedProps = [];
  let preservedChildNodes = [];

  if (opts.dryTest) {
    for (const [name, inPos] of inMetrics.nodePositions.entries()) {
      const outPos = outMetrics.nodePositions.get(name);
      if (!outPos) {
        errors.push(`Named node dropped during dry-test optimization: ${name}`);
      } else if (
        (contract.structuralGroups.includes(name) || isPivotProtectedName(name)) &&
        distance3(inPos, outPos) > PIVOT_TOLERANCE_M
      ) {
        errors.push(`Protected node pivot drifted for ${name}: in=${inPos}, out=${outPos}`);
      }
    }
    if (outMetrics.totalTriangles <= 0) {
      errors.push('Dry-test output contains 0 triangles');
    }
  } else {
    for (const groupName of contract.structuralGroups) {
      if (outMetrics.nodePositions.has(groupName)) {
        preservedGroups.push(groupName);
      } else {
        errors.push(`Missing required structuralGroup node: ${groupName}`);
      }
    }

    for (const propName of contract.propNames) {
      const outPos = outMetrics.nodePositions.get(propName);
      if (!outPos) {
        errors.push(`Missing required interactive Prop_* node: ${propName}`);
        continue;
      }
      preservedProps.push(propName);
      const inPos = inMetrics.nodePositions.get(propName);
      if (inPos && distance3(inPos, outPos) > PIVOT_TOLERANCE_M) {
        errors.push(
          `Pivot drift on ${propName}: input=[${inPos.map((n) => n.toFixed(4)).join(', ')}], output=[${outPos.map((n) => n.toFixed(4)).join(', ')}]`,
        );
      }
    }

    for (const [nodeName, inPos] of inMetrics.nodePositions.entries()) {
      if (!isProtectedChildNodeName(nodeName)) continue;
      const outPos = outMetrics.nodePositions.get(nodeName);
      if (!outPos) {
        errors.push(`Protected animated/child node stripped or collapsed: ${nodeName}`);
        continue;
      }
      preservedChildNodes.push(nodeName);
      if (isPivotProtectedName(nodeName) && distance3(inPos, outPos) > PIVOT_TOLERANCE_M) {
        errors.push(
          `Pivot drift on child node ${nodeName}: input=[${inPos.map((n) => n.toFixed(4)).join(', ')}], output=[${outPos.map((n) => n.toFixed(4)).join(', ')}]`,
        );
      }
    }

    if (outMetrics.texcoord1MeshCount === 0) {
      errors.push('Zero meshes contain TEXCOORD_1 (UV2) in exported cabin GLB');
    }
    if (outMetrics.staticMissingUv2.length > 0) {
      errors.push(
        `Architectural static meshes missing TEXCOORD_1 (UV2): ${outMetrics.staticMissingUv2.join(', ')}`,
      );
    }
    if (outMetrics.opaqueMatsWithStrippedExts.length > 0) {
      errors.push(
        `Non-glass/non-mirror materials still carry specular/clearcoat/sheen: ${outMetrics.opaqueMatsWithStrippedExts.join(', ')}`,
      );
    }
    if (!outMetrics.hasMirrorReflective) {
      errors.push('Missing required Mat_Mirror_Reflective material');
    }
    if (opts.maxMaterials && outMetrics.materialCount >= opts.maxMaterials) {
      errors.push(
        `Material count ${outMetrics.materialCount} must be strictly < ${opts.maxMaterials}`,
      );
    }
    if (inMetrics.colWalkableTris > 0 && outMetrics.colWalkableTris !== inMetrics.colWalkableTris) {
      errors.push(
        `Col_Walkable triangle count changed: input=${inMetrics.colWalkableTris}, output=${outMetrics.colWalkableTris}`,
      );
    }
    if (outMetrics.colWalkableNonManifoldEdges > 0) {
      errors.push(
        `Col_Walkable contains ${outMetrics.colWalkableNonManifoldEdges} non-manifold edge(s)`,
      );
    }
    if (inMetrics.soffitNodeCount >= 2 && outMetrics.soffitNodeCount !== 1) {
      errors.push(
        `Expected 1 merged Emissive_Soffit_Merged mesh, found ${outMetrics.soffitNodeCount}`,
      );
    }
    if (inMetrics.sconceNodeCount >= 2 && outMetrics.sconceNodeCount !== 1) {
      errors.push(
        `Expected 1 merged Emissive_Sconce_Merged mesh, found ${outMetrics.sconceNodeCount}`,
      );
    }
    if (inMetrics.stepLedNodeCount >= 2 && outMetrics.stepLedNodeCount !== 1) {
      errors.push(
        `Expected 1 merged Emissive_Step_LED_Merged mesh, found ${outMetrics.stepLedNodeCount}`,
      );
    }
    if (
      inMetrics.stringBulbNodeNames.length >= 2 &&
      outMetrics.stringBulbNodeNames.length !== 1
    ) {
      errors.push(
        `Expected 1 merged Emissive_String_Bulb_* mesh, found ${outMetrics.stringBulbNodeNames.length}: ${outMetrics.stringBulbNodeNames.join(', ')}`,
      );
    }
    if (
      opts.minTriangles !== null &&
      opts.maxTriangles !== null &&
      (outMetrics.totalTriangles < opts.minTriangles ||
        outMetrics.totalTriangles > opts.maxTriangles)
    ) {
      errors.push(
        `Profile "${opts.profile}" triangle count ${outMetrics.totalTriangles} outside target [${opts.minTriangles}, ${opts.maxTriangles}]`,
      );
    }
  }

  if (errors.length > 0) {
    const err = new Error(`GLB audit failed (${errors.length} error(s)):\n- ${errors.join('\n- ')}`);
    err.auditErrors = errors;
    err.auditWarnings = warnings;
    throw err;
  }

  return {
    outputPath,
    warnings,
    preservedGroups,
    preservedProps,
    preservedChildNodes,
  };
}

function formatBytes(bytes) {
  if (bytes >= BYTES_PER_MB) return `${(bytes / BYTES_PER_MB).toFixed(3)} MB (${bytes} B)`;
  return `${(bytes / 1000).toFixed(2)} KB (${bytes} B)`;
}

function printReport(report, asJson) {
  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  const lines = [
    '========================================================================',
    `GLB Meshopt Optimization Report [${String(report.profile || 'desktop').toUpperCase()}]${report.dryTest ? ' [DRY-TEST]' : ''}`,
    '========================================================================',
    `Input             : ${report.inputPath} (${formatBytes(report.inputBytes)})`,
    `Output            : ${report.outputPath} (${formatBytes(report.outputBytes)})`,
    `Compression Ratio : ${report.compressionRatio.toFixed(4)} (${report.savingsPct}% smaller)`,
    `Extensions        : ${report.extensionsUsed.join(', ') || 'none'}`,
    `Meshes (unique)   : ${report.uniqueMeshCount} (scene nodes: ${report.meshNodeCount})`,
    `Total Triangles   : ${report.totalTriangles.toLocaleString()} (unique: ${report.uniqueTriangles.toLocaleString()})`,
    `Draw-Call Est.    : ${report.visibleDrawCalls} visible / ${report.drawCallEstimate} total primitives`,
    `Materials / Tex   : ${report.materialCount} materials, ${report.textureCount} embedded textures (max ${report.maxTextureDim}px)`,
    `TEXCOORD_1 (UV2)  : ${report.texcoord1MeshCount} meshes / ${report.texcoord1PrimCount} primitives`,
    `Structural Groups : ${report.preservedGroups.length}/${report.expectedGroupsCount} preserved`,
    `Interactive Props : ${report.preservedProps.length}/${report.expectedPropsCount} preserved`,
    `Child / UV0 Guard : ${report.preservedChildNodesCount} child nodes, ${report.protectedUv0PrimsCount} UV0-protected prims`,
    `Emissive / Col    : soffits=${report.soffitNodeCount}, sconces=${report.sconceNodeCount}, stepLeds=${report.stepLedNodeCount}, stringBulbs=${report.stringBulbNodeCount}, colTris=${report.colWalkableTris} (nonManifold=${report.colWalkableNonManifoldEdges})`,
    '------------------------------------------------------------------------',
    'JSON Summary:',
    JSON.stringify(report, null, 2),
    '========================================================================',
  ];
  console.log(lines.join('\n'));
  for (const warn of report.warnings) {
    console.warn(`[WARN] ${warn}`);
  }
}

async function runOptimizationProfile(opts, contract, io) {
  if (!fs.existsSync(opts.input)) {
    throw new Error(`Input GLB not found: ${opts.input}`);
  }

  const protectedNames = new Set([...contract.structuralGroups, ...contract.propNames]);
  const inputBytes = validateGlbHeader(opts.input);
  const doc = await io.read(opts.input);
  doc.setLogger(new Logger(Verbosity.WARN));
  const inMetrics = await collectMetrics(doc);

  let cleanupTemp = false;
  try {
    fs.mkdirSync(path.dirname(opts.output), { recursive: true });
    if (opts.dryTest) cleanupTemp = true;

    const alreadyCompressed = inMetrics.extensionsUsed.includes('EXT_meshopt_compression');
    const alreadyQuantized = inMetrics.extensionsUsed.includes('KHR_mesh_quantization');

    const prunedUv0Count = pruneUnusedTexcoord0(doc);
    const wrappedPivots = preserveProtectedPivots(doc, protectedNames);
    const foliageReduceStats =
      !alreadyQuantized && !opts.dryTest && opts.profile === 'mobile'
        ? simplifyBotanicalFoliageCards(doc)
        : { cardsReduced: 0, trisRemoved: 0 };
    const strippedExtCount = !alreadyQuantized ? stripRedundantMaterialExtensions(doc) : 0;
    const strippedMobileMicroUv0Count =
      !alreadyQuantized && opts.profile === 'mobile' ? stripMobileMicroDetailMaps(doc) : 0;
    const dedupMatCount = !alreadyQuantized ? dedupNearIdenticalMaterials(doc) : 0;
    const consolidatedMatCount = !alreadyQuantized ? consolidatePbrMaterialsWithVertexColor(doc) : 0;
    const consolidatedEmissiveCount = !alreadyQuantized ? consolidateEmissiveMaterials(doc) : 0;
    let joinedWithinMeshesCount = !alreadyQuantized ? joinPrimitivesWithinMeshes(doc) : 0;
    if (!alreadyQuantized) {
      await doc.transform(weld({ overwrite: true }));
      if (!opts.skipMeshoptSimplify) {
        simplifyDenseMeshes(doc, opts, alreadyCompressed);
      }
    }
    const mergeStats = alreadyQuantized
      ? { mergedNodes: 0, beforePrims: 0, afterPrims: 0 }
      : mergeStaticSiblingMeshes(doc);
    joinedWithinMeshesCount += !alreadyQuantized ? joinPrimitivesWithinMeshes(doc) : 0;
    const postMergeCounts = countScenePrimAttributes(doc);

    await doc.transform(
      dedup({ keepUniqueNames: true }),
      prune({
        keepLeaves: true,
        keepAttributes: true,
        keepSolidTextures: false,
        keepExtras: true,
      }),
    );

    const compressedTextures = await optimizeTextures(doc, opts);
    const kttMaterials = normalizeTiledUv0WithTransform(doc);

    if (!alreadyQuantized) {
      await doc.transform(weld({ overwrite: true }));
      const meshExtents = captureMeshWorldExtents(doc);

      const isMobile = opts.profile === 'mobile';
      await doc.transform(
        reorder({ encoder: MeshoptEncoder, target: 'size' }),
        quantize({
          quantizePosition: 16,
          quantizeNormal: 8,
          quantizeTexcoord: isMobile ? 9 : 11,
          quantizeColor: isMobile ? 8 : 10,
        }),
      );
      unshiftQuantizedAttributes(doc, kttMaterials, meshExtents, isMobile);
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

    // Re-read the written GLB from disk to prove valid Meshopt decode round-trip.
    const verifiedDoc = await io.read(opts.output);
    const outMetrics = await collectMetrics(verifiedDoc);

    const audit = auditOutput({
      outputPath: opts.output,
      outputBytes,
      inMetrics,
      postMergeCounts,
      outMetrics,
      contract,
      opts,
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
      compressionRatio: Number(ratio.toFixed(4)),
      savingsPct: Number(((1 - ratio) * 100).toFixed(2)),
      extensionsUsed: outMetrics.extensionsUsed,
      uniqueMeshCount: outMetrics.uniqueMeshCount,
      meshNodeCount: outMetrics.meshNodeCount,
      uniqueTriangles: outMetrics.uniqueTriangles,
      totalTriangles: outMetrics.totalTriangles,
      drawCallEstimate: outMetrics.drawCallEstimate,
      visibleDrawCalls: outMetrics.visibleDrawCalls,
      materialCount: outMetrics.materialCount,
      textureCount: outMetrics.textureCount,
      maxTextureDim: outMetrics.maxTextureDim,
      compressedTexturesCount: compressedTextures.length,
      prunedUnusedUv0Count: prunedUv0Count,
      wrappedPivotNodesCount: wrappedPivots,
      foliageCardsReduced: foliageReduceStats.cardsReduced,
      foliageTrisRemoved: foliageReduceStats.trisRemoved,
      strippedMatExtCount: strippedExtCount,
      dedupNearIdenticalMatCount: dedupMatCount,
      consolidatedPbrMatCount: consolidatedMatCount,
      consolidatedEmissiveMatCount: consolidatedEmissiveCount,
      mergedStaticNodesCount: mergeStats.mergedNodes,
      joinedWithinMeshesCount,
      soffitNodeCount: outMetrics.soffitNodeCount,
      sconceNodeCount: outMetrics.sconceNodeCount,
      stepLedNodeCount: outMetrics.stepLedNodeCount,
      stringBulbNodeCount: outMetrics.stringBulbNodeNames.length,
      colWalkableTris: outMetrics.colWalkableTris,
      colWalkableNonManifoldEdges: outMetrics.colWalkableNonManifoldEdges,
      hasMirrorReflective: outMetrics.hasMirrorReflective,
      texcoord1MeshCount: outMetrics.texcoord1MeshCount,
      texcoord1PrimCount: outMetrics.texcoord1PrimCount,
      expectedGroupsCount: opts.dryTest ? 0 : contract.structuralGroups.length,
      preservedGroups: opts.dryTest ? [] : audit.preservedGroups,
      expectedPropsCount: opts.dryTest ? 0 : contract.propNames.length,
      preservedProps: opts.dryTest ? [] : audit.preservedProps,
      preservedChildNodesCount: opts.dryTest ? 0 : audit.preservedChildNodes.length,
      protectedUv0PrimsCount: outMetrics.protectedUv0PrimCount,
      warnings: audit.warnings,
    };
  } finally {
    if (cleanupTemp && fs.existsSync(opts.output)) {
      fs.unlinkSync(opts.output);
    }
  }
}

async function generateDesktopLightmap(srcPath = DEFAULT_LIGHTMAP_SRC, dstPath = DEFAULT_LIGHTMAP_DESKTOP) {
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Source 2K lightmap not found: ${srcPath}`);
  }
  fs.mkdirSync(path.dirname(dstPath), { recursive: true });
  await sharp(srcPath)
    .webp({
      quality: DESKTOP_LIGHTMAP_QUALITY,
      effort: 6,
      smartSubsample: false,
    })
    .toFile(dstPath);

  const bytes = fs.statSync(dstPath).size;
  const meta = await sharp(dstPath).metadata();
  if (meta.width !== 2048 || meta.height !== 2048) {
    throw new Error(
      `Desktop lightmap dimension mismatch: expected 2048x2048, got ${meta.width}x${meta.height}`,
    );
  }
  return {
    status: 'PASS',
    srcPath,
    dstPath,
    width: meta.width,
    height: meta.height,
    format: meta.format,
    channels: meta.channels,
    bytes,
    kb: Number((bytes / 1000).toFixed(2)),
    quality: DESKTOP_LIGHTMAP_QUALITY,
  };
}

async function generateMobileLightmap(srcPath = DEFAULT_LIGHTMAP_SRC, dstPath = DEFAULT_LIGHTMAP_MOBILE) {
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Source 2K lightmap not found: ${srcPath}`);
  }
  fs.mkdirSync(path.dirname(dstPath), { recursive: true });
  let usedQuality = MOBILE_LIGHTMAP_QUALITY;
  let encodedBuf = null;
  for (let q = MOBILE_LIGHTMAP_QUALITY; q >= 74; q -= 2) {
    const candidate = await sharp(srcPath)
      .resize(MOBILE_LIGHTMAP_DIM, MOBILE_LIGHTMAP_DIM, {
        fit: 'fill',
        kernel: sharp.kernel.lanczos3,
      })
      .webp({
        quality: q,
        effort: 6,
        smartSubsample: false,
      })
      .toBuffer();
    usedQuality = q;
    encodedBuf = candidate;
    if (candidate.byteLength < MOBILE_LIGHTMAP_MAX_BYTES) {
      break;
    }
  }
  fs.writeFileSync(dstPath, encodedBuf);

  const bytes = fs.statSync(dstPath).size;
  const meta = await sharp(dstPath).metadata();
  if (meta.width !== MOBILE_LIGHTMAP_DIM || meta.height !== MOBILE_LIGHTMAP_DIM) {
    throw new Error(
      `Mobile lightmap dimension mismatch: expected ${MOBILE_LIGHTMAP_DIM}x${MOBILE_LIGHTMAP_DIM}, got ${meta.width}x${meta.height}`,
    );
  }
  if (bytes >= MOBILE_LIGHTMAP_MAX_BYTES) {
    throw new Error(
      `Mobile lightmap ${bytes} B (${(bytes / 1000).toFixed(2)} KB) must be strictly < ${MOBILE_LIGHTMAP_MAX_BYTES / 1000} KB`,
    );
  }
  return {
    status: 'PASS',
    srcPath,
    dstPath,
    width: meta.width,
    height: meta.height,
    format: meta.format,
    channels: meta.channels,
    bytes,
    kb: Number((bytes / 1000).toFixed(2)),
    quality: usedQuality,
  };
}

async function main() {
  const rawOpts = parseArgs(process.argv.slice(2));
  const contract = loadLayoutContract(rawOpts.layout);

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
      printReport(report, false);
    }
  }

  let desktopLightmapReport = null;
  if (rawOpts.lightmapDesktop && !rawOpts.dryTest) {
    desktopLightmapReport = await generateDesktopLightmap(rawOpts.lightmapSrc);
    if (!rawOpts.json) {
      console.log(
        `[Lightmap Desktop] PASS: ${desktopLightmapReport.dstPath} (${desktopLightmapReport.width}x${desktopLightmapReport.height} ${desktopLightmapReport.format}, ${desktopLightmapReport.kb} KB, q=${desktopLightmapReport.quality})`,
      );
    }
  }

  let mobileLightmapReport = null;
  if (rawOpts.lightmapMobile && !rawOpts.dryTest) {
    mobileLightmapReport = await generateMobileLightmap(rawOpts.lightmapSrc);
    if (!rawOpts.json) {
      console.log(
        `[Lightmap Mobile] PASS: ${mobileLightmapReport.dstPath} (${mobileLightmapReport.width}x${mobileLightmapReport.height} ${mobileLightmapReport.format}, ${mobileLightmapReport.kb} KB, q=${mobileLightmapReport.quality})`,
      );
    }
  }

  if (rawOpts.json) {
    const payload =
      desktopLightmapReport || mobileLightmapReport
        ? {
            profiles: reports,
            ...(desktopLightmapReport ? { desktopLightmap: desktopLightmapReport } : {}),
            ...(mobileLightmapReport ? { mobileLightmap: mobileLightmapReport } : {}),
          }
        : reports.length === 1
          ? reports[0]
          : reports;
    console.log(JSON.stringify(payload, null, 2));
  }
}

main().catch((err) => {
  console.error(`[optimize-glb] ERROR: ${err.message}`);
  process.exit(1);
});
