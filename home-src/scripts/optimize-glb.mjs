#!/usr/bin/env node
/**
 * Dual-Tier GLB Optimizer, Zero-Bleed WebP Lightmap Encoder & Gate A5/A6/A7 Validator
 *
 * Produces:
 *  - home-src/public/textures/island_lightmap.webp        (2048x2048 VP8L nearLossless, <= 950 KB)
 *  - home-src/public/textures/island_lightmap_mobile.webp (1024x1024 VP8L nearLossless, <= 350 KB)
 *  - home-src/public/textures/water_normal.webp           (256x256 VP8L nearLossless)
 *  - home-src/public/models/island_world.glb              (Desktop Ultra, <= 4.5 MB)
 *  - home-src/public/models/island_world_mobile.glb       (Mobile Eco, <= 2.2 MB)
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import {
  compactPrimitive,
  dedup,
  joinPrimitives,
  meshopt,
  prune,
  simplifyPrimitive,
  textureCompress,
  transformPrimitive,
  weld,
} from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HOME_SRC_DIR = path.resolve(__dirname, '..');
const BLENDER_DIR = path.join(HOME_SRC_DIR, 'blender');
const RENDERS_TMP = path.join(BLENDER_DIR, 'renders_tmp');
const PUBLIC_MODELS = path.join(HOME_SRC_DIR, 'public', 'models');
const PUBLIC_TEXTURES = path.join(HOME_SRC_DIR, 'public', 'textures');

const CONTRACT_PATH = path.join(HOME_SRC_DIR, 'world_contract.json');
const RAW_GLB_PATH = path.join(BLENDER_DIR, 'island_world_raw.glb');
const RAW_LM_PATH = path.join(RENDERS_TMP, 'island_lightmap_raw.png');
const RAW_WATER_N_PATH = path.join(RENDERS_TMP, 'water_normal_raw.png');

const DESKTOP_GLB_OUT = path.join(PUBLIC_MODELS, 'island_world.glb');
const MOBILE_GLB_OUT = path.join(PUBLIC_MODELS, 'island_world_mobile.glb');
const DESKTOP_LM_OUT = path.join(PUBLIC_TEXTURES, 'island_lightmap.webp');
const MOBILE_LM_OUT = path.join(PUBLIC_TEXTURES, 'island_lightmap_mobile.webp');
const WATER_NORMAL_OUT = path.join(PUBLIC_TEXTURES, 'water_normal.webp');

// Strict 950 KB / 350 KB redlines (also within world_contract.json byte caps)
const DESKTOP_LM_BUDGET = 950 * 1024;
const MOBILE_LM_BUDGET = 350 * 1024;
const DESKTOP_GLB_BUDGET = 4.5 * 1024 * 1024;
const MOBILE_GLB_BUDGET = 2.2 * 1024 * 1024;

const PHYSICAL_EXT_NAMES = [
  'KHR_materials_specular',
  'KHR_materials_clearcoat',
  'KHR_materials_sheen',
  'KHR_materials_ior',
  'KHR_materials_transmission',
  'KHR_materials_volume',
  'KHR_materials_iridescence',
  'KHR_materials_anisotropy',
  'KHR_materials_dispersion',
];

const PROTECTED_NODE_RE = /^(Pivot_|Anim_|Landmark_|Emissive_|Glass_|Water_|Foliage_|Col_Foliage)/i;
const ORGANIC_SIMPLIFY_RE = /^(Boulder|Cliff|Rock|Trunk|Bark|Tree_.*Trunk|Branch|Strata|Crag)/i;
const PLANAR_SKIP_RE = /^(Pivot_|Landmark_|Arch_|Plinth_|Terrain_Plaza|Terrain_Plinth|Bridge_|Stair_|Wall_|Deck_|Paver_|Pad_|Emissive_|Glass_|Water_|Foliage_)/i;

function isIdentityMatrix(m) {
  const id = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  for (let i = 0; i < 16; i++) {
    if (Math.abs(m[i] - id[i]) > 1e-6) return false;
  }
  return true;
}

function mat3DeterminantFromMat4(m) {
  return (
    m[0] * (m[5] * m[10] - m[6] * m[9]) -
    m[4] * (m[1] * m[10] - m[2] * m[9]) +
    m[8] * (m[1] * m[6] - m[2] * m[5])
  );
}

function isUnderPivotNode(node) {
  let cur = node;
  while (cur) {
    const name = cur.getName() || '';
    const extras = cur.getExtras() || {};
    if (name.startsWith('Pivot_') || extras.cp_pivot === true) return true;
    cur = cur.getParentNode();
  }
  return false;
}

async function encodeNearLosslessWebP(inputPath, outPath, size, initialQuality, maxBytes = Infinity) {
  let buf = await sharp(inputPath)
    .resize(size, size, { kernel: 'lanczos3', fit: 'fill' })
    .webp({ nearLossless: true, quality: initialQuality, effort: 6 })
    .toBuffer();

  if (buf.byteLength <= maxBytes) {
    await fs.writeFile(outPath, buf);
    return { bytes: buf.byteLength, quality: initialQuality, step: 1 };
  }

  // Zero-chroma-bleed VP8L RGB per-channel quantization (strictly avoids YUV 4:2:0 crosstalk)
  const { data, info } = await sharp(inputPath)
    .resize(size, size, { kernel: 'lanczos3', fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true });

  let chosenStep = 1;
  for (const step of [4, 6, 8, 10, 12, 16]) {
    const qbuf = Buffer.allocUnsafe(data.length);
    for (let i = 0; i < data.length; i++) {
      qbuf[i] = Math.min(255, Math.round(data[i] / step) * step);
    }
    buf = await sharp(qbuf, { raw: info })
      .webp({ lossless: true, effort: 6 })
      .toBuffer();
    chosenStep = step;
    if (buf.byteLength <= maxBytes) break;
  }

  await fs.writeFile(outPath, buf);
  return { bytes: buf.byteLength, quality: initialQuality, step: chosenStep };
}

async function processTextures(contract) {
  await fs.mkdir(PUBLIC_TEXTURES, { recursive: true });
  const deskLimit = Math.min(DESKTOP_LM_BUDGET, contract.budgets.desktopLightmapMaxBytes);
  const mobLimit = Math.min(MOBILE_LM_BUDGET, contract.budgets.mobileLightmapMaxBytes);

  const deskLm = await encodeNearLosslessWebP(RAW_LM_PATH, DESKTOP_LM_OUT, 2048, 72, deskLimit);
  const mobLm = await encodeNearLosslessWebP(RAW_LM_PATH, MOBILE_LM_OUT, 1024, 68, mobLimit);
  const waterN = await encodeNearLosslessWebP(RAW_WATER_N_PATH, WATER_NORMAL_OUT, 256, 80);

  return { deskLm, mobLm, waterN };
}

function stripOpaquePhysicalExtensions(doc, contract) {
  let stripped = 0;
  for (const mat of doc.getRoot().listMaterials()) {
    const name = mat.getName() || '';
    const spec = contract.materials[name] || {};

    if (name === 'Mat_Foliage_Atlas' || spec.family === 'foliage') {
      mat.setAlphaMode('MASK');
      mat.setAlphaCutoff(spec.alphaCutoff ?? 0.45);
      mat.setDoubleSided(true);
    } else if (name === 'Mat_Glass_LowIron' || name === 'Mat_Water_Onsen' || spec.family === 'glass') {
      mat.setAlphaMode('BLEND');
      mat.setDoubleSided(true);
    }

    const isGlass = spec.family === 'glass' || /glass|water/i.test(name) || mat.getAlphaMode() === 'BLEND';
    if (!isGlass) {
      for (const extName of PHYSICAL_EXT_NAMES) {
        const extProp = mat.getExtension(extName);
        if (extProp) {
          mat.setExtension(extName, null);
          extProp.dispose();
          stripped++;
        }
      }
    }
  }

  // Dispose unused material extensions at root if no material references them anymore
  for (const ext of doc.getRoot().listExtensionsUsed()) {
    if (PHYSICAL_EXT_NAMES.includes(ext.extensionName)) {
      const anyLeft = doc.getRoot().listMaterials().some((m) => Boolean(m.getExtension(ext.extensionName)));
      if (!anyLeft) ext.dispose();
    }
  }
  return stripped;
}

function runOrganicSimplify(doc) {
  let simplifiedCount = 0;
  for (const node of doc.getRoot().listNodes()) {
    const name = node.getName() || '';
    if (!name || isUnderPivotNode(node)) continue;
    if (PLANAR_SKIP_RE.test(name) || !ORGANIC_SIMPLIFY_RE.test(name)) continue;
    const mesh = node.getMesh();
    if (!mesh) continue;
    for (const prim of mesh.listPrimitives()) {
      const matName = prim.getMaterial()?.getName() || '';
      if (matName === 'Mat_Foliage_Atlas' || /glass|water|emissive/i.test(matName)) continue;
      const idx = prim.getIndices();
      const triCount = idx ? idx.getCount() / 3 : (prim.getAttribute('POSITION')?.getCount() || 0) / 3;
      if (triCount < 24) continue;
      simplifyPrimitive(prim, {
        simplifier: MeshoptSimplifier,
        ratio: 0.55,
        error: 0.004,
        lockBorder: true,
      });
      simplifiedCount++;
    }
  }
  return simplifiedCount;
}

function safeStaticSiblingMerge(doc, contract) {
  let mergedNodes = 0;
  const mergeChildrenOf = (parentObj, childrenList, attachChild, detachChild) => {
    const buckets = new Map();
    for (const node of childrenList) {
      const name = node.getName() || '';
      const extras = node.getExtras() || {};
      if (extras.cp_pivot === true || isUnderPivotNode(node)) continue;
      if (PROTECTED_NODE_RE.test(name)) continue;
      if (node.listChildren().length > 0) continue;
      if (node.getSkin() || node.getCamera()) continue;

      const mesh = node.getMesh();
      if (!mesh || mesh.listPrimitives().length !== 1) continue;
      const prim = mesh.listPrimitives()[0];
      if (prim.listTargets().length > 0) continue;

      const mat = prim.getMaterial();
      const matName = mat?.getName() || '__unassigned';
      const spec = contract.materials[matName] || {};
      if (
        matName === 'Mat_Foliage_Atlas' ||
        spec.family === 'foliage' ||
        spec.family === 'emissive' ||
        spec.family === 'glass' ||
        /foliage|emissive|glass|water/i.test(matName)
      ) {
        continue;
      }

      const localMat = node.getMatrix();
      if (mat3DeterminantFromMat4(localMat) <= 1e-6) continue;

      const isOrganic = ORGANIC_SIMPLIFY_RE.test(name) ? 'org' : 'arch';
      const semSig = prim
        .listSemantics()
        .slice()
        .sort()
        .map((s) => `${s}:${prim.getAttribute(s)?.getComponentType()}`)
        .join('|');
      const key = `${matName}__${isOrganic}__${prim.getMode()}__${semSig}`;
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(node);
    }

    for (const [key, nodes] of buckets.entries()) {
      if (nodes.length < 2) continue;
      const tempPrims = [];
      for (const n of nodes) {
        const srcPrim = n.getMesh().listPrimitives()[0];
        const cloned = srcPrim.clone();
        compactPrimitive(cloned);
        const m = n.getMatrix();
        if (!isIdentityMatrix(m)) {
          transformPrimitive(cloned, m);
        }
        tempPrims.push(cloned);
      }

      const joined = joinPrimitives(tempPrims);
      for (const tp of tempPrims) tp.dispose();

      const matTag = key.split('__')[0];
      const batchMesh = doc.createMesh(`BatchMesh_${matTag}`);
      batchMesh.addPrimitive(joined);
      const batchNode = doc.createNode(`Batch_${matTag}`);
      batchNode.setMesh(batchMesh);
      attachChild(batchNode);

      for (const n of nodes) {
        const oldMesh = n.getMesh();
        detachChild(n);
        n.dispose();
        if (oldMesh && oldMesh.listParents().filter((p) => p !== doc.getRoot()).length === 0) {
          oldMesh.dispose();
        }
        mergedNodes++;
      }
    }
  };

  for (const scene of doc.getRoot().listScenes()) {
    mergeChildrenOf(
      scene,
      scene.listChildren(),
      (ch) => scene.addChild(ch),
      (ch) => scene.removeChild(ch),
    );
  }
  for (const parentNode of doc.getRoot().listNodes()) {
    if (parentNode.isDisposed()) continue;
    const pname = parentNode.getName() || '';
    if (pname.startsWith('Pivot_') || (parentNode.getExtras() || {}).cp_pivot) continue;
    if (parentNode.listChildren().length >= 2) {
      mergeChildrenOf(
        parentNode,
        parentNode.listChildren(),
        (ch) => parentNode.addChild(ch),
        (ch) => parentNode.removeChild(ch),
      );
    }
  }
  return mergedNodes;
}


async function createIO() {
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
  return new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'meshopt.decoder': MeshoptDecoder,
    'meshopt.encoder': MeshoptEncoder,
  });
}

async function buildOptimizedTier(io, contract, outPath, tier) {
  const isMobile = tier === 'mobile';
  const doc = await io.read(RAW_GLB_PATH);

  const strippedExts = stripOpaquePhysicalExtensions(doc, contract);
  await doc.transform(dedup(), weld());

  const simplifiedPrims = isMobile ? runOrganicSimplify(doc) : 0;
  const mergedNodes = safeStaticSiblingMerge(doc, contract);

  // Mandatory safe prune: preserve TEXCOORD_1, COLOR_0, empty Pivot_* leaves, and extras
  await doc.transform(
    prune({
      keepAttributes: true,
      keepLeaves: true,
      keepExtras: true,
    }),
  );

  if (isMobile) {
    // Foliage atlas 512px, micro-maps 256px
    await doc.transform(
      textureCompress({
        encoder: sharp,
        targetFormat: 'webp',
        pattern: /Foliage/i,
        resize: [512, 512],
        quality: 74,
        effort: 85,
      }),
      textureCompress({
        encoder: sharp,
        targetFormat: 'webp',
        slots: /^(normalTexture|metallicRoughnessTexture|occlusionTexture)$/,
        resize: [256, 256],
        nearLossless: true,
        quality: 72,
        effort: 85,
      }),
      textureCompress({
        encoder: sharp,
        targetFormat: 'webp',
        pattern: /^(?!.*Foliage).*$/i,
        slots: /^(baseColorTexture|emissiveTexture)$/,
        resize: [512, 512],
        quality: 74,
        effort: 85,
      }),
    );
  } else {
    await doc.transform(
      textureCompress({
        encoder: sharp,
        targetFormat: 'webp',
        slots: /^(normalTexture|metallicRoughnessTexture|occlusionTexture)$/,
        resize: [1024, 1024],
        nearLossless: true,
        quality: 75,
        effort: 85,
      }),
      textureCompress({
        encoder: sharp,
        targetFormat: 'webp',
        slots: /^(baseColorTexture|emissiveTexture)$/,
        resize: [1024, 1024],
        quality: 82,
        effort: 85,
      }),
    );
  }

  await doc.transform(
    meshopt({
      encoder: MeshoptEncoder,
      level: 'high',
      quantizationVolume: 'mesh',
      quantizePosition: isMobile ? 13 : 14,
      quantizeNormal: isMobile ? 8 : 10,
      quantizeTexcoord: isMobile ? 12 : 14,
    }),
  );

  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await io.write(outPath, doc);
  const stat = await fs.stat(outPath);
  return { bytes: stat.size, strippedExts, simplifiedPrims, mergedNodes };
}

async function inspectLightmapWebP(webpPath, expectedSize, maxBytes) {
  const stat = await fs.stat(webpPath);
  const { data, info } = await sharp(webpPath).raw().toBuffer({ resolveWithObject: true });
  const pixels = info.width * info.height;
  const ch = info.channels;
  const sums = [0, 0, 0];
  const sumsSq = [0, 0, 0];
  for (let i = 0; i < pixels; i++) {
    const base = i * ch;
    for (let c = 0; c < 3; c++) {
      const v = data[base + c] / 255.0;
      sums[c] += v;
      sumsSq[c] += v * v;
    }
  }
  const stds = [0, 1, 2].map((c) => {
    const mean = sums[c] / pixels;
    return Math.sqrt(Math.max(0, sumsSq[c] / pixels - mean * mean));
  });
  return {
    bytes: stat.size,
    maxBytes,
    width: info.width,
    height: info.height,
    expectedSize,
    stds,
    ok:
      stat.size <= maxBytes &&
      info.width === expectedSize &&
      info.height === expectedSize &&
      stds[0] > 1e-4 &&
      stds[1] > 1e-4 &&
      stds[2] > 1e-4,
  };
}


function countSubtreeVertices(pivotNode) {
  let verts = 0;
  const stack = [...pivotNode.listChildren()];
  while (stack.length > 0) {
    const cur = stack.pop();
    stack.push(...cur.listChildren());
    const mesh = cur.getMesh();
    if (mesh) {
      for (const prim of mesh.listPrimitives()) {
        verts += prim.getAttribute('POSITION')?.getCount() || 0;
      }
    }
  }
  return verts;
}

async function validateGlbTier(io, contract, glbPath, tier, maxBytes) {
  const stat = await fs.stat(glbPath);
  const doc = await io.read(glbPath);
  const root = doc.getRoot();
  const errors = [];

  const requiredPivots = [
    ...contract.landmarks.flatMap((lm) => lm.pivots),
    ...(contract.ambientPivots || []),
  ];
  const nodeByName = new Map(root.listNodes().map((n) => [n.getName(), n]));

  let pivotsOk = 0;
  let maxPivotDrift = 0;
  for (const p of requiredPivots) {
    const node = nodeByName.get(p.name);
    if (!node) {
      errors.push(`[${tier}] Missing pivot node: ${p.name}`);
      continue;
    }
    const wt = node.getWorldTranslation();
    const ws = node.getWorldScale();
    const dx = wt[0] - p.threePos[0];
    const dy = wt[1] - p.threePos[1];
    const dz = wt[2] - p.threePos[2];
    const drift = Math.hypot(dx, dy, dz);
    maxPivotDrift = Math.max(maxPivotDrift, drift);
    const scaleErr = Math.max(Math.abs(ws[0] - 1), Math.abs(ws[1] - 1), Math.abs(ws[2] - 1));
    const childVerts = countSubtreeVertices(node);

    if (drift > 0.001) {
      errors.push(`[${tier}] Pivot ${p.name} drift ${drift.toFixed(5)}m > 0.001m`);
    } else if (scaleErr > 0.002) {
      errors.push(`[${tier}] Pivot ${p.name} non-unit scale [${ws.map((v) => v.toFixed(4)).join(', ')}]`);
    } else if (childVerts === 0) {
      errors.push(`[${tier}] Pivot ${p.name} has empty child mesh`);
    } else {
      pivotsOk++;
    }
  }

  let totalPrims = 0;
  let totalTris = 0;
  let lightmappedPrims = 0;
  let uv2ValidPrims = 0;

  for (const node of root.listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    for (const prim of mesh.listPrimitives()) {
      totalPrims++;
      const idx = prim.getIndices();
      const pos = prim.getAttribute('POSITION');
      totalTris += Math.round((idx ? idx.getCount() : pos?.getCount() || 0) / 3);

      const matName = prim.getMaterial()?.getName() || '';
      const spec = contract.materials[matName] || {};
      if (spec.lightmapped && !isUnderPivotNode(node)) {
        lightmappedPrims++;
        const uv1 = prim.getAttribute('TEXCOORD_1');
        if (!uv1) {
          errors.push(`[${tier}] Missing TEXCOORD_1 on baked mesh ${node.getName()} (${matName})`);
        } else {
          const tmp = [0, 0];
          let bad = false;
          for (let i = 0; i < uv1.getCount(); i++) {
            uv1.getElement(i, tmp);
            if (
              !Number.isFinite(tmp[0]) ||
              !Number.isFinite(tmp[1]) ||
              tmp[0] < 0.001 ||
              tmp[0] > 0.999 ||
              tmp[1] < 0.001 ||
              tmp[1] > 0.999
            ) {
              bad = true;
              break;
            }
          }
          if (bad) {
            errors.push(`[${tier}] Out-of-bounds/NaN TEXCOORD_1 on ${node.getName()}`);
          } else {
            uv2ValidPrims++;
          }
        }
      }
    }
  }

  if (lightmappedPrims === 0) {
    errors.push(`[${tier}] Zero lightmapped architectural primitives found`);
  }

  let opaquePhysicalExts = 0;
  for (const mat of root.listMaterials()) {
    const name = mat.getName() || '';
    const spec = contract.materials[name] || {};
    const isGlass = spec.family === 'glass' || /glass|water/i.test(name) || mat.getAlphaMode() === 'BLEND';
    if (!isGlass) {
      for (const extName of PHYSICAL_EXT_NAMES) {
        if (mat.getExtension(extName)) opaquePhysicalExts++;
      }
    }
  }
  if (opaquePhysicalExts > 0) {
    errors.push(`[${tier}] Found ${opaquePhysicalExts} Physical material extensions on opaque materials`);
  }

  if (stat.size > maxBytes) {
    errors.push(`[${tier}] Byte size ${stat.size} exceeds budget ${maxBytes}`);
  }

  return {
    tier,
    bytes: stat.size,
    maxBytes,
    materials: root.listMaterials().length,
    textures: root.listTextures().length,
    primitives: totalPrims,
    triangles: totalTris,
    pivotsOk,
    pivotsRequired: requiredPivots.length,
    maxPivotDrift,
    uv2ValidPrims,
    lightmappedPrims,
    opaquePhysicalExts,
    errors,
  };
}

function fmtKB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function fmtMB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(3)} MB`;
}

async function main() {
  const smokeTest = process.argv.includes('--smoke-test');
  const contract = JSON.parse(await fs.readFile(CONTRACT_PATH, 'utf8'));
  const io = await createIO();

  const texInfo = await processTextures(contract);
  const deskLimit = Math.min(DESKTOP_GLB_BUDGET, contract.budgets.desktopGlbMaxBytes);
  const mobLimit = Math.min(MOBILE_GLB_BUDGET, contract.budgets.mobileGlbMaxBytes);

  await buildOptimizedTier(io, contract, DESKTOP_GLB_OUT, 'desktop');
  await buildOptimizedTier(io, contract, MOBILE_GLB_OUT, 'mobile');

  const deskAudit = await validateGlbTier(io, contract, DESKTOP_GLB_OUT, 'Desktop Ultra', deskLimit);
  const mobAudit = await validateGlbTier(io, contract, MOBILE_GLB_OUT, 'Mobile Eco', mobLimit);

  const deskLmLimit = Math.min(DESKTOP_LM_BUDGET, contract.budgets.desktopLightmapMaxBytes);
  const mobLmLimit = Math.min(MOBILE_LM_BUDGET, contract.budgets.mobileLightmapMaxBytes);
  const deskLmAudit = await inspectLightmapWebP(DESKTOP_LM_OUT, 2048, deskLmLimit);
  const mobLmAudit = await inspectLightmapWebP(MOBILE_LM_OUT, 1024, mobLmLimit);
  const waterStat = await fs.stat(WATER_NORMAL_OUT);

  console.log(`\n=== ChillPark 3D Island Asset Audit (${smokeTest ? 'SMOKE-TEST' : 'FULL'}) ===`);
  console.table([
    {
      Tier: deskAudit.tier,
      GLB: `${fmtMB(deskAudit.bytes)} / ${fmtMB(deskAudit.maxBytes)}`,
      Lightmap: `${fmtKB(deskLmAudit.bytes)} / ${fmtKB(deskLmAudit.maxBytes)} (2048px)`,
      Tris: deskAudit.triangles,
      Prims: deskAudit.primitives,
      Mats: deskAudit.materials,
      Pivots: `${deskAudit.pivotsOk}/${deskAudit.pivotsRequired} (max ${(deskAudit.maxPivotDrift * 1000).toFixed(3)}mm)`,
      UV2_Baked: `${deskAudit.uv2ValidPrims}/${deskAudit.lightmappedPrims}`,
      OpaquePhysExt: deskAudit.opaquePhysicalExts,
    },
    {
      Tier: mobAudit.tier,
      GLB: `${fmtMB(mobAudit.bytes)} / ${fmtMB(mobAudit.maxBytes)}`,
      Lightmap: `${fmtKB(mobLmAudit.bytes)} / ${fmtKB(mobLmAudit.maxBytes)} (1024px)`,
      Tris: mobAudit.triangles,
      Prims: mobAudit.primitives,
      Mats: mobAudit.materials,
      Pivots: `${mobAudit.pivotsOk}/${mobAudit.pivotsRequired} (max ${(mobAudit.maxPivotDrift * 1000).toFixed(3)}mm)`,
      UV2_Baked: `${mobAudit.uv2ValidPrims}/${mobAudit.lightmappedPrims}`,
      OpaquePhysExt: mobAudit.opaquePhysicalExts,
    },
  ]);
  console.log(
    `[Textures] water_normal.webp=${fmtKB(waterStat.size)} | Lightmap RGB stds: [${deskLmAudit.stds.map((s) => s.toFixed(3)).join(', ')}]`,
  );

  const allErrors = [...deskAudit.errors, ...mobAudit.errors];
  if (!deskLmAudit.ok) allErrors.push('Desktop lightmap WebP failed size/dimension/channel variance check');
  if (!mobLmAudit.ok) allErrors.push('Mobile lightmap WebP failed size/dimension/channel variance check');

  if (allErrors.length > 0) {
    console.error('\n[Gate A5/A6/A7] VALIDATION FAILED:\n  - ' + allErrors.join('\n  - '));
    process.exit(1);
  }
  console.log('[Gate A5/A6/A7] ALL CHECKS PASSED.');
}

main().catch((err) => {
  console.error('[optimize-glb] Fatal error:', err);
  process.exit(1);
});
