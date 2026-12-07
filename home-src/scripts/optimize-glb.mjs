#!/usr/bin/env node
/**
 * glTF / GLB Meshopt Optimization & Structural Integrity Pipeline
 *
 * Compresses `home-src/blender/nordic_cabin_raw.glb` into
 * `home-src/public/models/nordic_cabin.glb` using `@gltf-transform` + `meshoptimizer`
 * while strictly preserving the 8 structural groups, 13 interactive `Prop_*`
 * node names/pivots, and `TEXCOORD_1` (`UV2`) lightmap coordinates.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { Logger, NodeIO, Verbosity } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression, EXTTextureWebP } from '@gltf-transform/extensions';
import {
  TextureResizeFilter,
  compressTexture,
  dedup,
  getBounds,
  getTextureColorSpace,
  listTextureInfoByMaterial,
  listTextureSlots,
  prune,
  quantize,
  reorder,
  weld,
} from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const HOME_SRC_DIR = path.resolve(SCRIPT_DIR, '..');
const DEFAULT_INPUT = path.join(HOME_SRC_DIR, 'blender', 'nordic_cabin_raw.glb');
const DEFAULT_OUTPUT = path.join(HOME_SRC_DIR, 'public', 'models', 'nordic_cabin.glb');
const DEFAULT_LAYOUT = path.join(HOME_SRC_DIR, 'blender', 'cabin_layout.json');
const DEFAULT_DRY_TEST_INPUT = path.join(
  HOME_SRC_DIR,
  'blender',
  'assets_cc0',
  'quaternius',
  'BirchTree_1.glb',
);

const BYTES_PER_MB = 1_000_000;
const STATIC_UV2_GROUPS = new Set(['Cabin_Static', 'Roof_Detachable', 'Tree_Trunks']);
const NON_BAKED_GROUPS = new Set([
  'Lights_Emissive',
  'Window_Glass',
  'Foliage_Crowns',
  'Snow_Overlay',
  'Col_Walkable',
]);
const PIVOT_TOLERANCE_M = 1e-4;

function printHelp() {
  console.log(`Usage: node home-src/scripts/optimize-glb.mjs [options] [input] [output]

Options:
  -i, --input <path>        Input raw GLB (default: home-src/blender/nordic_cabin_raw.glb)
  -o, --output <path>       Output optimized GLB (default: home-src/public/models/nordic_cabin.glb)
      --layout <path>              Path to cabin_layout.json (default: home-src/blender/cabin_layout.json)
      --max-tex-size <px>          Max embedded texture width/height (default: 1024)
      --max-procedural-tex <px>    Max procedural wood/stone map width/height (default: 512)
      --webp-quality <1-100>       WebP quality for sRGB color/emissive maps (default: 82)
      --max-size-mb <mb>           Fail threshold in decimal MB (default: 3.0)
      --warn-size-mb <mb>          Warn threshold in decimal MB (default: 2.2)
      --dry-test                   Run self-test on CC0 sample GLB into /tmp and clean up
      --json                       Emit pure JSON audit report
  -h, --help                       Show this help message`);
}

function parseArgs(argv) {
  const opts = {
    input: null,
    output: null,
    layout: DEFAULT_LAYOUT,
    maxTexSize: 1024,
    maxProceduralTexSize: 512,
    webpQuality: 82,
    maxSizeMb: 3.0,
    warnSizeMb: 2.2,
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

  if (!opts.input && positional[0]) opts.input = positional[0];
  if (!opts.output && positional[1]) opts.output = positional[1];

  if (opts.dryTest) {
    opts.input = path.resolve(opts.input ?? DEFAULT_DRY_TEST_INPUT);
    opts.output = opts.output
      ? path.resolve(opts.output)
      : path.join(os.tmpdir(), `optimize-glb-dry-test-${process.pid}.glb`);
  } else {
    opts.input = path.resolve(opts.input ?? DEFAULT_INPUT);
    opts.output = path.resolve(opts.output ?? DEFAULT_OUTPUT);
  }
  opts.layout = path.resolve(opts.layout);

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
 * Loads the 8 canonical structural groups and 13 interactive Prop_* names
 * from cabin_layout.json.
 */
function loadLayoutContract(layoutPath) {
  if (!fs.existsSync(layoutPath)) {
    throw new Error(`Missing cabin layout contract: ${layoutPath}`);
  }
  const layout = JSON.parse(fs.readFileSync(layoutPath, 'utf8'));
  const structuralGroups = Object.keys(layout.structuralGroups ?? {});
  const propNames = (layout.props ?? []).map((prop) => prop.nodeName).filter(Boolean);

  if (structuralGroups.length !== 8) {
    throw new Error(
      `Expected 8 structuralGroups in ${layoutPath}, found ${structuralGroups.length}`,
    );
  }
  if (propNames.length !== 13) {
    throw new Error(`Expected 13 props in ${layoutPath}, found ${propNames.length}`);
  }
  return { structuralGroups, propNames };
}

/**
 * Moves a directly attached mesh off any protected leaf node into a child node
 * so `quantize()` applies its centering/scale matrix to the child rather than
 * shifting the protected Prop_* or structuralGroup world pivot.
 */
function preserveProtectedPivots(doc, protectedNames) {
  let wrappedCount = 0;
  for (const node of doc.getRoot().listNodes()) {
    const name = node.getName();
    if (!name) continue;
    const isProtected = protectedNames.has(name) || name.startsWith('Prop_');
    if (!isProtected) continue;
    if (node.listChildren().length > 0) continue;
    const mesh = node.getMesh();
    if (!mesh) continue;
    if (node.getSkin() || node.getExtension('EXT_mesh_gpu_instancing')) continue;

    const child = doc.createNode(`${name}_Mesh`).setMesh(mesh);
    node.setMesh(null);
    node.addChild(child);
    wrappedCount++;
  }
  return wrappedCount;
}

/**
 * Strips unused `TEXCOORD_0` from primitives whose material references zero
 * textures (while strictly preserving `TEXCOORD_1` / `UV2` everywhere).
 */
function pruneUnusedTexcoord0(doc) {
  let prunedCount = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const uv0 = prim.getAttribute('TEXCOORD_0');
      if (!uv0) continue;
      const mat = prim.getMaterial();
      const hasTextures = mat ? listTextureInfoByMaterial(mat).length > 0 : false;
      if (!hasTextures) {
        prim.setAttribute('TEXCOORD_0', null);
        prunedCount++;
      }
    }
  }
  return prunedCount;
}

/**
 * Converts embedded PBR textures to WebP via Sharp (lossy `quality` for sRGB
 * color/emissive maps, lossless for linear normal/roughness/AO maps) and
 * downscales procedural maps > `maxProceduralTexSize` (512px) or general maps
 * > `maxTexSize` (1024px), strictly skipping any `*lightmap*` texture.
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

    let size = texture.getSize();
    if (!size) {
      const meta = await sharp(srcImage).metadata();
      if (meta.width && meta.height) size = [meta.width, meta.height];
    }
    if (!size) continue;

    const slots = listTextureSlots(texture);
    const isColorTexture =
      getTextureColorSpace(texture) === 'srgb' ||
      slots.some((s) => s === 'baseColorTexture' || s === 'emissiveTexture');
    const isProceduralSurface =
      /^Tex_/i.test(name) ||
      slots.every((s) => s === 'normalTexture' || s === 'metallicRoughnessTexture' || s === 'occlusionTexture');

    const cap = isProceduralSurface
      ? Math.min(opts.maxProceduralTexSize, opts.maxTexSize)
      : opts.maxTexSize;
    const exceedsDim = size[0] > cap || size[1] > cap;

    const compressOpts = {
      encoder: sharp,
      targetFormat: 'webp',
      resizeFilter: TextureResizeFilter.LANCZOS3,
      effort: 80,
      ...(isColorTexture ? { quality: opts.webpQuality } : { lossless: true }),
      ...(exceedsDim ? { resize: [cap, cap] } : {}),
    };

    const beforeBytes = srcImage.byteLength;
    await compressTexture(texture, compressOpts);
    const afterImg = texture.getImage();
    const afterMeta = afterImg ? await sharp(afterImg).metadata().catch(() => null) : null;
    const afterSize = afterMeta?.width && afterMeta?.height ? [afterMeta.width, afterMeta.height] : size;
    const afterBytes = afterImg?.byteLength ?? beforeBytes;

    processed.push({
      label,
      beforeSize: [...size],
      afterSize,
      beforeBytes,
      afterBytes,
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

/**
 * Computes geometry, draw-call, UV2, and named-node metrics from a glTF Document.
 */
async function collectMetrics(doc) {
  const root = doc.getRoot();
  const nodePositions = new Map();
  const texcoord1MeshSet = new Set();
  const staticMissingUv2 = [];
  const invalidUv2Meshes = [];

  let meshNodeCount = 0;
  let totalTriangles = 0;
  let drawCallEstimate = 0;
  let visibleDrawCalls = 0;
  let texcoord1PrimCount = 0;

  traverseScene(doc, (node, ancestors) => {
    const name = node.getName();
    if (name && !nodePositions.has(name)) {
      nodePositions.set(name, node.getWorldTranslation());
    }

    const mesh = node.getMesh();
    if (!mesh) return;

    meshNodeCount++;
    const instances = getNodeInstanceCount(node);
    const prims = mesh.listPrimitives();
    const inCollisionGroup = ancestors.includes('Col_Walkable') || name === 'Col_Walkable';
    const inStaticBakeGroup =
      STATIC_UV2_GROUPS.has(name) || ancestors.some((a) => STATIC_UV2_GROUPS.has(a));
    const inExcludedSubgroup =
      NON_BAKED_GROUPS.has(name) ||
      ancestors.some((a) => NON_BAKED_GROUPS.has(a)) ||
      name.startsWith('Emissive_');

    drawCallEstimate += prims.length;
    if (!inCollisionGroup) visibleDrawCalls += prims.length;

    let meshHasUv2 = false;
    for (const prim of prims) {
      totalTriangles += getPrimitiveTriangleCount(prim) * instances;
      const uv2 = prim.getAttribute('TEXCOORD_1');
      if (uv2) {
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
      } else if (inStaticBakeGroup && !inExcludedSubgroup) {
        staticMissingUv2.push(name || mesh.getName() || 'unnamed');
      }
    }

    if (meshHasUv2) texcoord1MeshSet.add(mesh);
  });

  let uniqueTriangles = 0;
  for (const mesh of root.listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      uniqueTriangles += getPrimitiveTriangleCount(prim);
    }
  }

  let maxTextureDim = 0;
  for (const tex of root.listTextures()) {
    let sz = tex.getSize();
    if (!sz) {
      const img = tex.getImage();
      if (img) {
        const meta = await sharp(img).metadata().catch(() => null);
        if (meta?.width && meta?.height) sz = [meta.width, meta.height];
      }
    }
    if (sz) maxTextureDim = Math.max(maxTextureDim, sz[0], sz[1]);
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
    texcoord1MeshCount: texcoord1MeshSet.size,
    texcoord1PrimCount,
    staticMissingUv2: [...new Set(staticMissingUv2)],
    invalidUv2Meshes: [...new Set(invalidUv2Meshes)],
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
  outMetrics,
  contract,
  opts,
}) {
  const errors = [];
  const warnings = [];
  const maxBytes = Math.round(opts.maxSizeMb * BYTES_PER_MB);
  const warnBytes = Math.round(opts.warnSizeMb * BYTES_PER_MB);

  if (outputBytes > maxBytes) {
    errors.push(
      `Output size ${outputBytes} B (${(outputBytes / BYTES_PER_MB).toFixed(2)} MB) exceeds limit ${opts.maxSizeMb.toFixed(2)} MB`,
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

  if (outMetrics.texcoord1PrimCount < inMetrics.texcoord1PrimCount) {
    errors.push(
      `TEXCOORD_1 pruned/lost: input=${inMetrics.texcoord1PrimCount}, output=${outMetrics.texcoord1PrimCount}`,
    );
  }

  if (outMetrics.invalidUv2Meshes.length > 0) {
    errors.push(`Invalid/NaN TEXCOORD_1 values in meshes: ${outMetrics.invalidUv2Meshes.join(', ')}`);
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

  if (opts.dryTest) {
    for (const [name, inPos] of inMetrics.nodePositions.entries()) {
      const outPos = outMetrics.nodePositions.get(name);
      if (!outPos) {
        errors.push(`Named node dropped during dry-test optimization: ${name}`);
      } else if (
        (contract.structuralGroups.includes(name) || name.startsWith('Prop_')) &&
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

    if (outMetrics.texcoord1MeshCount === 0) {
      errors.push('Zero meshes contain TEXCOORD_1 (UV2) in exported cabin GLB');
    }
    if (outMetrics.staticMissingUv2.length > 0) {
      errors.push(
        `Architectural static meshes missing TEXCOORD_1 (UV2): ${outMetrics.staticMissingUv2.join(', ')}`,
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
    `GLB Meshopt Optimization Report${report.dryTest ? ' [DRY-TEST]' : ''}`,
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

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(opts.input)) {
    throw new Error(`Input GLB not found: ${opts.input}`);
  }

  const contract = loadLayoutContract(opts.layout);
  const protectedNames = new Set([...contract.structuralGroups, ...contract.propNames]);

  await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);

  const io = new NodeIO()
    .setLogger(new Logger(Verbosity.WARN))
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      'meshopt.encoder': MeshoptEncoder,
      'meshopt.decoder': MeshoptDecoder,
    });

  const inputBytes = validateGlbHeader(opts.input);
  const doc = await io.read(opts.input);
  doc.setLogger(new Logger(Verbosity.WARN));
  const inMetrics = await collectMetrics(doc);

  let cleanupTemp = false;
  try {
    fs.mkdirSync(path.dirname(opts.output), { recursive: true });
    if (opts.dryTest) cleanupTemp = true;

    const prunedUv0Count = pruneUnusedTexcoord0(doc);
    const wrappedPivots = preserveProtectedPivots(doc, protectedNames);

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

    await doc.transform(
      weld({ overwrite: true }),
      reorder({ encoder: MeshoptEncoder, target: 'size' }),
      quantize({
        quantizePosition: 14,
        quantizeNormal: 10,
        quantizeTexcoord: 14,
      }),
    );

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
      outMetrics,
      contract,
      opts,
    });

    const ratio = inputBytes > 0 ? outputBytes / inputBytes : 1;
    const report = {
      status: 'PASS',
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
      texcoord1MeshCount: outMetrics.texcoord1MeshCount,
      texcoord1PrimCount: outMetrics.texcoord1PrimCount,
      expectedGroupsCount: opts.dryTest ? 0 : contract.structuralGroups.length,
      preservedGroups: opts.dryTest ? [] : audit.preservedGroups,
      expectedPropsCount: opts.dryTest ? 0 : contract.propNames.length,
      preservedProps: opts.dryTest ? [] : audit.preservedProps,
      warnings: audit.warnings,
    };

    printReport(report, opts.json);
  } finally {
    if (cleanupTemp && fs.existsSync(opts.output)) {
      fs.unlinkSync(opts.output);
    }
  }
}

main().catch((err) => {
  console.error(`[optimize-glb] ERROR: ${err.message}`);
  process.exit(1);
});
