#!/usr/bin/env node
/**
 * Dual-Tier GLB Optimizer, Zero-Bleed WebP Lightmap Encoder & V3 Gate A5/A6/A7 Validator
 *
 * Produces (budgets read directly from home-src/world_contract.json):
 *  - home-src/public/textures/island_lightmap.webp        (2048x2048 VP8L nearLossless)
 *  - home-src/public/textures/island_lightmap_mobile.webp (1024x1024 VP8L nearLossless)
 *  - home-src/public/textures/water_normal.webp           (256x256 VP8L nearLossless)
 *  - home-src/public/models/island_world.glb              (Desktop Ultra)
 *  - home-src/public/models/island_world_mobile.glb       (Mobile Eco)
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

const PHYSICAL_EXT_NAMES = [
  'KHR_materials_clearcoat',
  'KHR_materials_sheen',
  'KHR_materials_specular',
  'KHR_materials_ior',
  'KHR_materials_transmission',
  'KHR_materials_volume',
  'KHR_materials_iridescence',
  'KHR_materials_anisotropy',
  'KHR_materials_dispersion',
];

const PROTECTED_NODE_RE =
  /^(Pivot_|Mesh_Onsen_Waterfall|Screen_HQ_|Prop_JP_OmikujiBox|Prop_Pills_Sundial|Prop_HQ_EspressoCarafe|Emissive_1TP_Signal|Landmark_1TP_Signal)/;
const ORGANIC_SIMPLIFY_RE =
  /^(Boulder|Cliff|SeaStack|Islet|Moss|Shrub|Rock|Trunk|Bark|Tree_.*Trunk|Branch|Strata|Crag)/i;
const PLANAR_SKIP_RE =
  /^(Pivot_|Screen_HQ_|Prop_|Props_|Int_|HQ_Int_|JP_Int_|IELTS_Int_|Landmark_|Arch_|Plinth_|Terrain_Plaza|Terrain_Plinth|Bridge_|Stair_|Wall_|Deck_|Paver_|Pad_|Emissive_|Glass_|Water_|Foliage_)/i;

function readContractBudgets(contract) {
  const b = contract?.budgets;
  const requiredKeys = [
    'desktopGlbMaxBytes',
    'mobileGlbMaxBytes',
    'desktopLightmapMaxBytes',
    'mobileLightmapMaxBytes',
  ];
  for (const key of requiredKeys) {
    if (!b || !Number.isFinite(b[key]) || b[key] <= 0) {
      throw new Error(`[optimize-glb] world_contract.json missing valid positive budgets.${key}`);
    }
  }
  return {
    desktopGlbMaxBytes: b.desktopGlbMaxBytes,
    mobileGlbMaxBytes: b.mobileGlbMaxBytes,
    desktopLightmapMaxBytes: b.desktopLightmapMaxBytes,
    mobileLightmapMaxBytes: b.mobileLightmapMaxBytes,
    desktopMaxDrawCalls: Number.isFinite(b.desktopMaxDrawCalls) ? b.desktopMaxDrawCalls : 150,
    mobileMaxDrawCalls: Number.isFinite(b.mobileMaxDrawCalls) ? b.mobileMaxDrawCalls : 120,
  };
}

function getProtectedNodeNames(contract) {
  const names = new Set(['Mesh_Onsen_Waterfall']);
  for (const lm of contract.landmarks || []) {
    for (const p of lm.pivots || []) names.add(p.name);
  }
  for (const p of contract.ambientPivots || []) names.add(p.name);
  for (const r of contract.cutawayRoofs || []) names.add(r.name);
  for (const c of contract.codexProps || []) names.add(c.nodeName);
  return names;
}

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

function isProtectedNodeOrDescendant(node, protectedNames) {
  let cur = node;
  while (cur) {
    const name = cur.getName() || '';
    const extras = cur.getExtras() || {};
    if (
      PROTECTED_NODE_RE.test(name) ||
      extras.cp_pivot === true ||
      (protectedNames && protectedNames.has(name))
    ) {
      return true;
    }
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

async function processTextures(budgets) {
  await fs.mkdir(PUBLIC_TEXTURES, { recursive: true });
  const deskLm = await encodeNearLosslessWebP(
    RAW_LM_PATH,
    DESKTOP_LM_OUT,
    2048,
    72,
    budgets.desktopLightmapMaxBytes,
  );
  const mobLm = await encodeNearLosslessWebP(
    RAW_LM_PATH,
    MOBILE_LM_OUT,
    1024,
    68,
    budgets.mobileLightmapMaxBytes,
  );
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

    const alphaMode = mat.getAlphaMode();
    const isGlass =
      alphaMode !== 'OPAQUE' &&
      (spec.family === 'glass' || /glass|water/i.test(name) || alphaMode === 'BLEND');
    if (alphaMode === 'OPAQUE' || !isGlass) {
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

function runOrganicSimplify(doc, protectedNames) {
  let simplifiedCount = 0;
  for (const node of doc.getRoot().listNodes()) {
    const name = node.getName() || '';
    if (!name || isProtectedNodeOrDescendant(node, protectedNames)) continue;
    if (PLANAR_SKIP_RE.test(name) || !ORGANIC_SIMPLIFY_RE.test(name)) continue;
    const mesh = node.getMesh();
    if (!mesh) continue;
    for (const prim of mesh.listPrimitives()) {
      const matName = prim.getMaterial()?.getName() || '';
      if (
        matName === 'Mat_Foliage_Atlas' ||
        matName === 'Mat_Miniature_Enamel' ||
        /glass|water|emissive/i.test(matName)
      ) {
        continue;
      }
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

function safeStaticSiblingMerge(doc, contract, protectedNames) {
  let mergedNodes = 0;
  let emissiveWarmReclaimed = 0;
  const batchNameCounts = new Map();

  const mergeChildrenOf = (parentObj, childrenList, attachChild, detachChild) => {
    const buckets = new Map();
    for (const node of childrenList) {
      const name = node.getName() || '';
      if (isProtectedNodeOrDescendant(node, protectedNames)) continue;
      if (node.listChildren().length > 0) continue;
      if (node.getSkin() || node.getCamera()) continue;

      const mesh = node.getMesh();
      if (!mesh || mesh.listPrimitives().length !== 1) continue;
      const prim = mesh.listPrimitives()[0];
      if (prim.listTargets().length > 0) continue;

      const mat = prim.getMaterial();
      const matName = mat?.getName() || '__unassigned';
      const spec = contract.materials[matName] || {};
      const isEmissive = spec.family === 'emissive' || /emissive/i.test(matName);

      // Never merge foliage, glass/water, or Mat_Emissive_Signal (dynamic green/amber/red).
      // Static non-protected Mat_Emissive_Warm meshes ARE safely merged per collection/root.
      if (
        matName === 'Mat_Foliage_Atlas' ||
        matName === 'Mat_Emissive_Signal' ||
        spec.family === 'foliage' ||
        spec.family === 'glass' ||
        /foliage|glass|water/i.test(matName) ||
        (isEmissive && matName !== 'Mat_Emissive_Warm')
      ) {
        continue;
      }

      const localMat = node.getMatrix();
      if (mat3DeterminantFromMat4(localMat) <= 1e-6) continue;

      const isOrganic = ORGANIC_SIMPLIFY_RE.test(name) ? 'org' : 'arch';
      const indexedTag = prim.getIndices() ? 'idx' : 'raw';
      // Exact attribute signature (including COLOR_0 presence, VEC3/VEC4 type, componentType & normalized)
      // guarantees COLOR_0 meshes only ever merge with matching COLOR_0 meshes and never drop COLOR_0.
      const semSig = prim
        .listSemantics()
        .slice()
        .sort()
        .map((s) => {
          const attr = prim.getAttribute(s);
          return `${s}:${attr?.getType()}:${attr?.getComponentType()}:${attr?.getNormalized() ? 1 : 0}`;
        })
        .join('|');
      const key = `${matName}__${isOrganic}__${prim.getMode()}__${indexedTag}__${semSig}`;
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

      const expectColor0 = tempPrims.every((tp) => Boolean(tp.getAttribute('COLOR_0')));
      const joined = joinPrimitives(tempPrims);
      for (const tp of tempPrims) tp.dispose();
      if (expectColor0 && !joined.getAttribute('COLOR_0')) {
        throw new Error(`[safeStaticSiblingMerge] joinPrimitives unexpectedly dropped COLOR_0 for ${key}`);
      }

      const matTag = key.split('__')[0];
      const nextIdx = (batchNameCounts.get(matTag) || 0) + 1;
      batchNameCounts.set(matTag, nextIdx);
      const batchSuffix = nextIdx === 1 ? matTag : `${matTag}_${nextIdx}`;
      const batchMesh = doc.createMesh(`BatchMesh_${batchSuffix}`);
      batchMesh.addPrimitive(joined);
      const batchNode = doc.createNode(`Batch_${batchSuffix}`);
      batchNode.setMesh(batchMesh);
      attachChild(batchNode);

      if (matTag === 'Mat_Emissive_Warm') {
        emissiveWarmReclaimed += nodes.length - 1;
      }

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
    if (isProtectedNodeOrDescendant(parentNode, protectedNames)) continue;
    if (parentNode.listChildren().length >= 2) {
      mergeChildrenOf(
        parentNode,
        parentNode.listChildren(),
        (ch) => parentNode.addChild(ch),
        (ch) => parentNode.removeChild(ch),
      );
    }
  }
  return { mergedNodes, emissiveWarmReclaimed };
}


async function createIO() {
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
  return new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'meshopt.decoder': MeshoptDecoder,
    'meshopt.encoder': MeshoptEncoder,
  });
}

function countEnamelPrimitives(doc, contract) {
  let total = 0;
  let withColor0 = 0;
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    for (const prim of mesh.listPrimitives()) {
      const matName = prim.getMaterial()?.getName() || '';
      const spec = contract.materials[matName] || {};
      if (matName === 'Mat_Miniature_Enamel' || spec.vertexColors === true) {
        total++;
        if (prim.getAttribute('COLOR_0')) withColor0++;
      }
    }
  }
  return { total, withColor0 };
}

async function buildOptimizedTier(io, contract, protectedNames, outPath, tier) {
  const isMobile = tier === 'mobile';
  const doc = await io.read(RAW_GLB_PATH);

  const strippedExts = stripOpaquePhysicalExtensions(doc, contract);
  await doc.transform(dedup(), weld());

  const simplifiedPrims = isMobile ? runOrganicSimplify(doc, protectedNames) : 0;
  const { mergedNodes, emissiveWarmReclaimed } = safeStaticSiblingMerge(doc, contract, protectedNames);
  const enamelBefore = countEnamelPrimitives(doc, contract);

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
      quantizeColor: 8,
    }),
  );

  const enamelAfter = countEnamelPrimitives(doc, contract);
  const missingBefore = enamelBefore.total - enamelBefore.withColor0;
  const missingAfter = enamelAfter.total - enamelAfter.withColor0;
  if (enamelBefore.withColor0 > 0 && missingAfter > missingBefore) {
    throw new Error(
      `[buildOptimizedTier:${tier}] prune/meshopt stripped COLOR_0 on Mat_Miniature_Enamel (${enamelAfter.withColor0}/${enamelAfter.total})`,
    );
  }

  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await io.write(outPath, doc);
  const stat = await fs.stat(outPath);
  return { bytes: stat.size, strippedExts, simplifiedPrims, mergedNodes, emissiveWarmReclaimed };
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
  const reasons = [];
  if (stat.size > maxBytes) {
    reasons.push(
      `byte size ${stat.size.toLocaleString()} B (${fmtKB(stat.size)}) exceeds contract budget ${maxBytes.toLocaleString()} B (${fmtKB(maxBytes)})`,
    );
  }
  if (info.width !== expectedSize || info.height !== expectedSize) {
    reasons.push(`dimensions ${info.width}x${info.height} != ${expectedSize}x${expectedSize}`);
  }
  if (stds[0] <= 1e-4 || stds[1] <= 1e-4 || stds[2] <= 1e-4) {
    reasons.push(`flat RGB channel variance [${stds.map((s) => s.toFixed(5)).join(', ')}]`);
  }
  return {
    bytes: stat.size,
    maxBytes,
    width: info.width,
    height: info.height,
    expectedSize,
    stds,
    reasons,
    ok: reasons.length === 0,
  };
}

function countSubtreeVertices(rootNode, includeSelf = false) {
  let verts = 0;
  const stack = includeSelf ? [rootNode] : [...rootNode.listChildren()];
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

async function validateGlbTier(io, contract, glbPath, tier, maxBytes, smokeTest = false) {
  const stat = await fs.stat(glbPath);
  const doc = await io.read(glbPath);
  const root = doc.getRoot();
  const errors = [];

  const requiredPivots = [
    ...(contract.landmarks || []).flatMap((lm) => lm.pivots || []),
    ...(contract.ambientPivots || []),
    ...(contract.cutawayRoofs || []),
  ];
  const requiredCodexProps = contract.codexProps || [];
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
    const childVerts = countSubtreeVertices(node, false);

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

  let codexOk = 0;
  for (const prop of requiredCodexProps) {
    const node = nodeByName.get(prop.nodeName);
    if (!node) {
      errors.push(`[${tier}] Missing codexProp node: ${prop.nodeName} (id=${prop.id})`);
      continue;
    }
    const verts = countSubtreeVertices(node, true);
    if (verts === 0) {
      errors.push(`[${tier}] CodexProp node ${prop.nodeName} (id=${prop.id}) has zero vertices`);
      continue;
    }
    codexOk++;
  }

  // Verify V3 protected Mesh_Onsen_Waterfall ribbon & [0..1]^2 TEXCOORD_0 intact
  const waterfallNode = nodeByName.get('Mesh_Onsen_Waterfall');
  let waterfallOk = false;
  if (!waterfallNode) {
    errors.push(`[${tier}] Missing protected V3 node: Mesh_Onsen_Waterfall`);
  } else {
    const wfMesh = waterfallNode.getMesh();
    const wfVerts = countSubtreeVertices(waterfallNode, true);
    if (!wfMesh || wfMesh.listPrimitives().length === 0 || wfVerts === 0) {
      errors.push(`[${tier}] Mesh_Onsen_Waterfall has empty mesh/vertices`);
    } else {
      let uvBad = false;
      let uMin = Infinity;
      let uMax = -Infinity;
      let vMin = Infinity;
      let vMax = -Infinity;
      const tmp = [0, 0];
      for (const prim of wfMesh.listPrimitives()) {
        const uv0 = prim.getAttribute('TEXCOORD_0');
        if (!uv0 || uv0.getCount() === 0) {
          uvBad = true;
          break;
        }
        for (let i = 0; i < uv0.getCount(); i++) {
          uv0.getElement(i, tmp);
          if (
            !Number.isFinite(tmp[0]) ||
            !Number.isFinite(tmp[1]) ||
            tmp[0] < -0.005 ||
            tmp[0] > 1.005 ||
            tmp[1] < -0.005 ||
            tmp[1] > 1.005
          ) {
            uvBad = true;
            break;
          }
          uMin = Math.min(uMin, tmp[0]);
          uMax = Math.max(uMax, tmp[0]);
          vMin = Math.min(vMin, tmp[1]);
          vMax = Math.max(vMax, tmp[1]);
        }
        if (uvBad) break;
      }
      if (uvBad) {
        errors.push(`[${tier}] Mesh_Onsen_Waterfall missing or out-of-range TEXCOORD_0 ([0..1]^2)`);
      } else if (uMin > 0.05 || uMax < 0.95 || vMin > 0.05 || vMax < 0.95) {
        errors.push(
          `[${tier}] Mesh_Onsen_Waterfall TEXCOORD_0 does not span [0..1]^2 (u=[${uMin.toFixed(3)},${uMax.toFixed(3)}], v=[${vMin.toFixed(3)},${vMax.toFixed(3)}])`,
        );
      } else {
        waterfallOk = true;
      }
    }
  }

  let totalPrims = 0;
  let totalTris = 0;
  let lightmappedPrims = 0;
  let uv2ValidPrims = 0;
  let enamelPrims = 0;
  let enamelColor0Prims = 0;
  let emissiveWarmPrims = 0;
  let emissiveSignalPrims = 0;

  for (const node of root.listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const nodeName = node.getName() || '<unnamed>';
    for (const prim of mesh.listPrimitives()) {
      totalPrims++;
      const idx = prim.getIndices();
      const pos = prim.getAttribute('POSITION');
      totalTris += Math.round((idx ? idx.getCount() : pos?.getCount() || 0) / 3);

      const matName = prim.getMaterial()?.getName() || '';
      const spec = contract.materials[matName] || {};

      if (matName === 'Mat_Emissive_Warm') {
        emissiveWarmPrims++;
      } else if (matName === 'Mat_Emissive_Signal') {
        emissiveSignalPrims++;
        if (nodeName.startsWith('Batch_')) {
          errors.push(`[${tier}] Mat_Emissive_Signal mesh ${nodeName} must never be merged`);
        }
      }

      if (matName === 'Mat_Miniature_Enamel' || spec.vertexColors === true) {
        enamelPrims++;
        const col0 = prim.getAttribute('COLOR_0');
        if (!col0) {
          errors.push(`[${tier}] Missing COLOR_0 on ${matName} mesh ${nodeName}`);
        } else if (!pos || col0.getCount() !== pos.getCount()) {
          errors.push(
            `[${tier}] COLOR_0 vertex count mismatch (${col0.getCount()} != ${pos?.getCount() || 0}) on ${nodeName} (${matName})`,
          );
        } else {
          const elemSize = col0.getElementSize();
          const tmp = new Array(elemSize).fill(0);
          let badColor = false;
          for (let i = 0; i < col0.getCount(); i++) {
            col0.getElement(i, tmp);
            for (let c = 0; c < elemSize; c++) {
              if (!Number.isFinite(tmp[c])) {
                badColor = true;
                break;
              }
            }
            if (badColor) break;
          }
          if (badColor) {
            errors.push(`[${tier}] Non-finite COLOR_0 values on ${nodeName} (${matName})`);
          } else {
            enamelColor0Prims++;
          }
        }
      }

      if (spec.lightmapped && !isUnderPivotNode(node)) {
        lightmappedPrims++;
        const uv1 = prim.getAttribute('TEXCOORD_1');
        if (!uv1) {
          errors.push(`[${tier}] Missing TEXCOORD_1 on baked mesh ${nodeName} (${matName})`);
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
            errors.push(`[${tier}] Out-of-bounds/NaN TEXCOORD_1 on ${nodeName}`);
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
  if (!smokeTest && enamelPrims === 0) {
    errors.push(`[${tier}] Zero Mat_Miniature_Enamel primitives found in V3 GLB`);
  }

  let opaquePhysicalExts = 0;
  const badPhysicalExtTags = [];
  for (const mat of root.listMaterials()) {
    const name = mat.getName() || '';
    const spec = contract.materials[name] || {};
    const alphaMode = mat.getAlphaMode();
    const isGlass =
      alphaMode !== 'OPAQUE' &&
      (spec.family === 'glass' || /glass|water/i.test(name) || alphaMode === 'BLEND');
    if (alphaMode === 'OPAQUE' || !isGlass) {
      for (const extName of PHYSICAL_EXT_NAMES) {
        if (mat.getExtension(extName)) {
          opaquePhysicalExts++;
          badPhysicalExtTags.push(`${name}:${extName}`);
        }
      }
    }
  }
  if (opaquePhysicalExts > 0) {
    errors.push(
      `[${tier}] Found ${opaquePhysicalExts} Physical material extensions on opaque materials (${badPhysicalExtTags.join(', ')})`,
    );
  }

  if (stat.size > maxBytes) {
    errors.push(
      `[${tier}] Byte size ${stat.size.toLocaleString()} B (${fmtMiB(stat.size)}) exceeds contract budget ${maxBytes.toLocaleString()} B (${fmtMiB(maxBytes)})`,
    );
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
    codexOk,
    codexRequired: requiredCodexProps.length,
    waterfallOk,
    enamelPrims,
    enamelColor0Prims,
    emissiveWarmPrims,
    emissiveSignalPrims,
    uv2ValidPrims,
    lightmappedPrims,
    opaquePhysicalExts,
    errors,
  };
}

function fmtKB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function fmtMiB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(3)} MiB`;
}

async function main() {
  const smokeTest = process.argv.includes('--smoke-test');
  const contract = JSON.parse(await fs.readFile(CONTRACT_PATH, 'utf8'));
  const budgets = readContractBudgets(contract);
  const protectedNames = getProtectedNodeNames(contract);
  const io = await createIO();

  const texInfo = await processTextures(budgets);

  const deskBuild = await buildOptimizedTier(io, contract, protectedNames, DESKTOP_GLB_OUT, 'desktop');
  const mobBuild = await buildOptimizedTier(io, contract, protectedNames, MOBILE_GLB_OUT, 'mobile');

  const deskAudit = await validateGlbTier(
    io,
    contract,
    DESKTOP_GLB_OUT,
    'Desktop Ultra',
    budgets.desktopGlbMaxBytes,
    smokeTest,
  );
  const mobAudit = await validateGlbTier(
    io,
    contract,
    MOBILE_GLB_OUT,
    'Mobile Eco',
    budgets.mobileGlbMaxBytes,
    smokeTest,
  );

  const deskLmAudit = await inspectLightmapWebP(DESKTOP_LM_OUT, 2048, budgets.desktopLightmapMaxBytes);
  const mobLmAudit = await inspectLightmapWebP(MOBILE_LM_OUT, 1024, budgets.mobileLightmapMaxBytes);
  const waterStat = await fs.stat(WATER_NORMAL_OUT);

  console.log(`\n=== ChillPark 3D Island V3 Asset Audit (${smokeTest ? 'SMOKE-TEST' : 'FULL'}) ===`);
  console.table([
    {
      Tier: deskAudit.tier,
      GLB: `${deskAudit.bytes.toLocaleString()} B (${fmtMiB(deskAudit.bytes)} / ${fmtMiB(deskAudit.maxBytes)})`,
      Lightmap_VP8L: `${deskLmAudit.bytes.toLocaleString()} B (${fmtKB(deskLmAudit.bytes)} / ${fmtKB(deskLmAudit.maxBytes)}, 2048px)`,
      Prims: deskAudit.primitives,
      Tris: deskAudit.triangles,
      Mats: deskAudit.materials,
      Pivots: `${deskAudit.pivotsOk}/${deskAudit.pivotsRequired} (max ${(deskAudit.maxPivotDrift * 1000).toFixed(3)}mm)`,
      Codex: `${deskAudit.codexOk}/${deskAudit.codexRequired}`,
      Waterfall: deskAudit.waterfallOk ? 'OK' : 'FAIL',
      Enamel_COLOR_0: `${deskAudit.enamelColor0Prims}/${deskAudit.enamelPrims}`,
      EmWarm_Prims: deskAudit.emissiveWarmPrims,
      UV2_Baked: `${deskAudit.uv2ValidPrims}/${deskAudit.lightmappedPrims}`,
      OpaquePhysExt: deskAudit.opaquePhysicalExts,
    },
    {
      Tier: mobAudit.tier,
      GLB: `${mobAudit.bytes.toLocaleString()} B (${fmtMiB(mobAudit.bytes)} / ${fmtMiB(mobAudit.maxBytes)})`,
      Lightmap_VP8L: `${mobLmAudit.bytes.toLocaleString()} B (${fmtKB(mobLmAudit.bytes)} / ${fmtKB(mobLmAudit.maxBytes)}, 1024px)`,
      Prims: mobAudit.primitives,
      Tris: mobAudit.triangles,
      Mats: mobAudit.materials,
      Pivots: `${mobAudit.pivotsOk}/${mobAudit.pivotsRequired} (max ${(mobAudit.maxPivotDrift * 1000).toFixed(3)}mm)`,
      Codex: `${mobAudit.codexOk}/${mobAudit.codexRequired}`,
      Waterfall: mobAudit.waterfallOk ? 'OK' : 'FAIL',
      Enamel_COLOR_0: `${mobAudit.enamelColor0Prims}/${mobAudit.enamelPrims}`,
      EmWarm_Prims: mobAudit.emissiveWarmPrims,
      UV2_Baked: `${mobAudit.uv2ValidPrims}/${mobAudit.lightmappedPrims}`,
      OpaquePhysExt: mobAudit.opaquePhysicalExts,
    },
  ]);

  const deskEnamelPct = deskAudit.enamelPrims > 0 ? ((deskAudit.enamelColor0Prims / deskAudit.enamelPrims) * 100).toFixed(1) : 'n/a';
  const mobEnamelPct = mobAudit.enamelPrims > 0 ? ((mobAudit.enamelColor0Prims / mobAudit.enamelPrims) * 100).toFixed(1) : 'n/a';
  console.log(
    `[Merging] Desktop merged=${deskBuild.mergedNodes} nodes (Mat_Emissive_Warm reclaimed -${deskBuild.emissiveWarmReclaimed} calls) | ` +
      `Mobile merged=${mobBuild.mergedNodes} nodes (Mat_Emissive_Warm reclaimed -${mobBuild.emissiveWarmReclaimed} calls, simplified=${mobBuild.simplifiedPrims})`,
  );
  console.log(
    `[Enamel COLOR_0] Desktop=${deskAudit.enamelColor0Prims}/${deskAudit.enamelPrims} (${deskEnamelPct}%) | ` +
      `Mobile=${mobAudit.enamelColor0Prims}/${mobAudit.enamelPrims} (${mobEnamelPct}%)`,
  );
  console.log(
    `[Textures VP8L] DesktopLM=${deskLmAudit.bytes.toLocaleString()} B (step=${texInfo.deskLm.step}) | ` +
      `MobileLM=${mobLmAudit.bytes.toLocaleString()} B (step=${texInfo.mobLm.step}) | ` +
      `water_normal.webp=${waterStat.size.toLocaleString()} B (${fmtKB(waterStat.size)}) | ` +
      `Lightmap RGB stds=[${deskLmAudit.stds.map((s) => s.toFixed(3)).join(', ')}]`,
  );

  const allErrors = [...deskAudit.errors, ...mobAudit.errors];
  if (!deskLmAudit.ok) {
    allErrors.push(`[Desktop Lightmap] ${deskLmAudit.reasons.join('; ')}`);
  }
  if (!mobLmAudit.ok) {
    allErrors.push(`[Mobile Lightmap] ${mobLmAudit.reasons.join('; ')}`);
  }

  if (allErrors.length > 0) {
    console.error('\n[Gate A5/A6/A7] VALIDATION FAILED:\n  - ' + allErrors.join('\n  - '));
    process.exit(1);
  }
  console.log('[Gate A5/A6/A7] ALL V3 CHECKS PASSED.');
}

main().catch((err) => {
  console.error('[optimize-glb] Fatal error:', err);
  process.exit(1);
});
