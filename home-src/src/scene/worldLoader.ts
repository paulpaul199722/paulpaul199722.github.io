import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import type {
  LoadedIslandWorld,
  QualityTier,
  SharedEnvUniforms,
  WorldContract,
} from '../types/world';
import { patchAccentBlueprintMaterial } from '../shaders/seasonMaterial';

export interface LoadedWorld extends LoadedIslandWorld {
  namedNodes: Map<string, THREE.Object3D>;
  accentMaterials: THREE.MeshStandardMaterial[];
}

export interface LoadIslandWorldResult {
  world: LoadedWorld;
  lightmapTex: THREE.Texture;
  waterNormalTex: THREE.Texture;
}

const NON_LIGHTMAPPED_MATERIALS = new Set<string>([
  'Mat_Metal_Silver',
  'Mat_Brass_Warm',
  'Mat_Miniature_Enamel',
]);

const NAMED_INTERACTIVE_NODES = new Set<string>([
  'Screen_HQ_Left',
  'Screen_HQ_Right',
  'Prop_JP_OmikujiBox',
  'Prop_HQ_EspressoCarafe',
  'Prop_Pills_Sundial',
  'Emissive_1TP_Signal',
  'Mesh_Onsen_Waterfall',
]);

function isPivotSubtree(
  obj: THREE.Object3D,
  stopRoot: THREE.Object3D,
  contractPivotNames: Set<string>,
): boolean {
  let cur: THREE.Object3D | null = obj;
  while (cur && cur !== stopRoot) {
    if (contractPivotNames.has(cur.name) || cur.name.startsWith('Pivot_')) {
      return true;
    }
    cur = cur.parent;
  }
  return false;
}

function isGlassOrWaterName(name: string): boolean {
  return name === 'Mat_Glass_LowIron' || name === 'Mat_Water_Onsen';
}

function isEmissiveMaterial(mat: THREE.MeshStandardMaterial): boolean {
  if (mat.name.startsWith('Mat_Emissive_')) return true;
  return (
    mat.emissive.r > 0.001 ||
    mat.emissive.g > 0.001 ||
    mat.emissive.b > 0.001
  );
}

function isFoliage(mesh: THREE.Mesh, mat: THREE.MeshStandardMaterial): boolean {
  return mat.name === 'Mat_Foliage_Atlas' || mesh.name.startsWith('Foliage_');
}

function collectMaterialTextures(
  mat: THREE.Material,
  out: Set<THREE.Texture>,
): void {
  const record = mat as unknown as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    const val = record[key];
    if (
      val !== null &&
      typeof val === 'object' &&
      'isTexture' in val &&
      (val as { isTexture?: boolean }).isTexture === true
    ) {
      out.add(val as THREE.Texture);
    }
  }
}

function configureLightmapTexture(tex: THREE.Texture): void {
  tex.channel = 1; // glTF TEXCOORD_1 -> geometry.attributes.uv1
  tex.flipY = false;
  tex.colorSpace = THREE.NoColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
}

function configureWaterNormalTexture(tex: THREE.Texture): void {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
}

function createWorldDisposer(
  root: THREE.Group,
  lightmapTex: THREE.Texture,
  waterNormalTex: THREE.Texture,
  pivots: Map<string, THREE.Object3D>,
  namedNodes: Map<string, THREE.Object3D>,
  emissiveMaterials: Map<string, THREE.MeshStandardMaterial>,
  foliageMeshes: THREE.Mesh[],
  lightmappedMaterials: THREE.MeshStandardMaterial[],
  glassMaterials: THREE.MeshStandardMaterial[],
  accentMaterials: THREE.MeshStandardMaterial[],
): () => void {
  let disposed = false;
  return () => {
    if (disposed) return;
    disposed = true;

    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>([lightmapTex, waterNormalTex]);

    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      if (obj.geometry) geometries.add(obj.geometry);
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m) continue;
        materials.add(m);
        collectMaterialTextures(m, textures);
      }
      if (obj.customDepthMaterial) {
        materials.add(obj.customDepthMaterial);
        collectMaterialTextures(obj.customDepthMaterial, textures);
      }
    });

    for (const geo of geometries) geo.dispose();
    for (const tex of textures) tex.dispose();
    for (const mat of materials) mat.dispose();

    root.removeFromParent();
    pivots.clear();
    namedNodes.clear();
    emissiveMaterials.clear();
    foliageMeshes.length = 0;
    lightmappedMaterials.length = 0;
    glassMaterials.length = 0;
    accentMaterials.length = 0;
  };
}

export async function loadIslandWorld(
  contract: WorldContract,
  tier: QualityTier,
  onProgress?: (p: number) => void,
  envUniforms?: SharedEnvUniforms,
): Promise<LoadIslandWorldResult> {
  const report = (p: number): void => {
    if (!onProgress) return;
    onProgress(Math.max(0, Math.min(1, p)));
  };

  report(0.02);
  // Main-thread SIMD WASM compilation (~2-4ms); do NOT spawn workers on mobile.
  await MeshoptDecoder.ready;
  report(0.06);

  const glbUrl =
    tier === 'ultra' ? contract.assets.desktopGlb : contract.assets.mobileGlb;
  const lightmapUrl =
    tier === 'ultra'
      ? contract.assets.desktopLightmap
      : contract.assets.mobileLightmap;
  const waterNormalUrl = contract.assets.waterNormal;

  const gltfLoader = new GLTFLoader();
  gltfLoader.setMeshoptDecoder(
    MeshoptDecoder as unknown as Parameters<GLTFLoader['setMeshoptDecoder']>[0],
  );
  const texLoader = new THREE.TextureLoader();

  let glbFrac = 0;
  let lmDone = 0;
  let wnDone = 0;
  const emitProgress = (): void => {
    report(0.06 + glbFrac * 0.68 + lmDone * 0.18 + wnDone * 0.06);
  };

  const [gltf, lightmapTex, waterNormalTex] = await Promise.all([
    gltfLoader.loadAsync(glbUrl, (evt) => {
      if (evt.lengthComputable && evt.total > 0) {
        glbFrac = Math.min(1, evt.loaded / evt.total);
        emitProgress();
      }
    }),
    texLoader.loadAsync(lightmapUrl).then((tex) => {
      lmDone = 1;
      emitProgress();
      return tex;
    }),
    texLoader.loadAsync(waterNormalUrl).then((tex) => {
      wnDone = 1;
      emitProgress();
      return tex;
    }),
  ]);

  configureLightmapTexture(lightmapTex);
  configureWaterNormalTexture(waterNormalTex);

  const root = gltf.scene;
  root.name = 'ChillPark_Island_Root';
  root.updateMatrixWorld(true);

  const contractPivotNames = new Set<string>();
  for (const landmark of contract.landmarks) {
    for (const pivot of landmark.pivots) {
      contractPivotNames.add(pivot.name);
    }
  }
  for (const ambient of contract.ambientPivots) {
    contractPivotNames.add(ambient.name);
  }
  if (contract.cutawayRoofs) {
    for (const roof of contract.cutawayRoofs) {
      contractPivotNames.add(roof.name);
    }
  }

  const namedNodeNames = new Set<string>(NAMED_INTERACTIVE_NODES);
  for (const pivotName of contractPivotNames) {
    namedNodeNames.add(pivotName);
  }
  if (contract.codexProps) {
    for (const prop of contract.codexProps) {
      if (prop.nodeName) namedNodeNames.add(prop.nodeName);
    }
  }

  const contractMaterials = (
    contract as {
      materials?: Record<string, { lightmapped?: boolean; vertexColors?: boolean }>;
    }
  ).materials;

  const pivots = new Map<string, THREE.Object3D>();
  const namedNodes = new Map<string, THREE.Object3D>();
  const emissiveMaterials = new Map<string, THREE.MeshStandardMaterial>();
  const foliageMeshes: THREE.Mesh[] = [];
  const lightmappedSet = new Set<THREE.MeshStandardMaterial>();
  const glassSet = new Set<THREE.MeshStandardMaterial>();
  const accentSet = new Set<THREE.MeshStandardMaterial>();

  root.traverse((obj) => {
    if (contractPivotNames.has(obj.name)) {
      pivots.set(obj.name, obj);
      namedNodes.set(obj.name, obj);
    } else if (namedNodeNames.has(obj.name)) {
      namedNodes.set(obj.name, obj);
    } else if (obj.name.startsWith('Pivot_') && !(obj instanceof THREE.Mesh)) {
      pivots.set(obj.name, obj);
      namedNodes.set(obj.name, obj);
    }

    const inPivot = isPivotSubtree(obj, root, contractPivotNames);
    if (obj !== root && !inPivot && !namedNodeNames.has(obj.name)) {
      obj.updateMatrix();
      obj.matrixAutoUpdate = false;
    }

    if (!(obj instanceof THREE.Mesh)) return;
    if (obj.name === 'Mesh_Onsen_Waterfall') {
      obj.castShadow = false;
      obj.receiveShadow = false;
      return;
    }
    const matList = Array.isArray(obj.material) ? obj.material : [obj.material];
    const hasUv1 = Boolean(obj.geometry?.getAttribute('uv1'));
    const hasVertexColor = Boolean(obj.geometry?.attributes?.color);

    for (const rawMat of matList) {
      if (!(rawMat instanceof THREE.MeshStandardMaterial)) continue;

      if (hasVertexColor && !rawMat.vertexColors) {
        rawMat.vertexColors = true;
        rawMat.needsUpdate = true;
      }

      if (isEmissiveMaterial(rawMat)) {
        if (rawMat.name) emissiveMaterials.set(rawMat.name, rawMat);
        if (obj.name === 'Emissive_1TP_Signal') {
          emissiveMaterials.set('Emissive_1TP_Signal', rawMat);
        }
        obj.castShadow = false;
        obj.receiveShadow = false;
      } else if (isGlassOrWaterName(rawMat.name)) {
        rawMat.transparent = true;
        rawMat.depthWrite = false;
        rawMat.forceSinglePass = true;
        glassSet.add(rawMat);
        obj.castShadow = false;
        obj.receiveShadow = rawMat.name === 'Mat_Water_Onsen';
        obj.renderOrder = rawMat.name === 'Mat_Water_Onsen' ? 1 : 2;
      } else if (isFoliage(obj, rawMat)) {
        rawMat.alphaTest = rawMat.alphaTest > 0 ? rawMat.alphaTest : 0.45;
        rawMat.side = THREE.DoubleSide;
        foliageMeshes.push(obj);
        obj.castShadow = !obj.name.includes('Reeds');
        obj.receiveShadow = true;
      } else if (rawMat.name === 'Mat_Miniature_Enamel') {
        rawMat.lightMap = null;
        rawMat.aoMap = null;
        if (hasVertexColor) {
          rawMat.vertexColors = true;
        }
        rawMat.needsUpdate = true;
        accentSet.add(rawMat);
        obj.castShadow = true;
        obj.receiveShadow = true;
      } else {
        obj.castShadow = true;
        obj.receiveShadow = true;
        const isNonLightmapped =
          NON_LIGHTMAPPED_MATERIALS.has(rawMat.name) ||
          contractMaterials?.[rawMat.name]?.lightmapped === false;
        if (isNonLightmapped) {
          rawMat.lightMap = null;
          rawMat.aoMap = null;
          accentSet.add(rawMat);
        } else if (hasUv1) {
          rawMat.aoMap = null;
          lightmappedSet.add(rawMat);
        } else {
          rawMat.lightMap = null;
          rawMat.aoMap = null;
          accentSet.add(rawMat);
        }
      }
    }
  });

  for (const lm of lightmappedSet) {
    accentSet.delete(lm);
  }
  const lightmappedMaterials = Array.from(lightmappedSet);
  const glassMaterials = Array.from(glassSet);
  const accentMaterials = Array.from(accentSet);

  if (envUniforms) {
    for (let i = 0; i < accentMaterials.length; i += 1) {
      patchAccentBlueprintMaterial(accentMaterials[i], envUniforms);
    }
  }

  const world: LoadedWorld = {
    root,
    pivots,
    namedNodes,
    emissiveMaterials,
    foliageMeshes,
    lightmappedMaterials,
    glassMaterials,
    accentMaterials,
    tierLoaded: tier,
    dispose: createWorldDisposer(
      root,
      lightmapTex,
      waterNormalTex,
      pivots,
      namedNodes,
      emissiveMaterials,
      foliageMeshes,
      lightmappedMaterials,
      glassMaterials,
      accentMaterials,
    ),
  };

  report(1.0);
  return { world, lightmapTex, waterNormalTex };
}
