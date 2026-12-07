import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {
  CABIN_LAYOUT,
  type PropNodeName,
  type StructuralGroupName,
} from './cabinContract.ts';

export type EmissiveCategory =
  | 'hearth'
  | 'flames'
  | 'soffit'
  | 'stepLed'
  | 'cove'
  | 'bollard'
  | 'deskLamp'
  | 'bedsideLamp'
  | 'pcScreen'
  | 'pillLed'
  | 'weatherRing'
  | 'vinylLed'
  | 'dimmerHalo'
  | 'floorLamp'
  | 'deckLantern';

export interface PropAnimNodes {
  readonly vinylPlatter: THREE.Object3D | null;
  readonly pillBoxLid: THREE.Object3D | null;
  readonly weatherAnemometer: THREE.Object3D | null;
  readonly blindSlats: readonly THREE.Object3D[];
}

export interface LoadedCabin {
  readonly gltf: GLTF;
  readonly root: THREE.Group;
  readonly lightmapTexture: THREE.Texture;
  readonly groups: Record<StructuralGroupName, THREE.Object3D>;
  readonly props: Record<PropNodeName, THREE.Object3D>;
  readonly propAnimNodes: PropAnimNodes;
  readonly emissives: Record<EmissiveCategory, THREE.Mesh[]>;
  readonly emissiveMeshes: readonly THREE.Mesh[];
  readonly uv1MeshCount: number;
  dispose(): void;
}

const STRUCTURAL_GROUP_NAMES: readonly StructuralGroupName[] = [
  'Cabin_Static',
  'Roof_Detachable',
  'Lights_Emissive',
  'Window_Glass',
  'Foliage_Crowns',
  'Tree_Trunks',
  'Snow_Overlay',
  'Col_Walkable',
];

const PROP_NODE_NAMES: readonly PropNodeName[] = CABIN_LAYOUT.props.map(
  (prop) => prop.nodeName,
);

const EMISSIVE_CATEGORIES: readonly EmissiveCategory[] = [
  'hearth',
  'flames',
  'soffit',
  'stepLed',
  'cove',
  'bollard',
  'deskLamp',
  'bedsideLamp',
  'pcScreen',
  'pillLed',
  'weatherRing',
  'vinylLed',
  'dimmerHalo',
  'floorLamp',
  'deckLantern',
];

function resolveAssetUrl(relativePath: string, baseUrl?: string): string {
  const rawBase = baseUrl ?? import.meta.env.BASE_URL ?? '/home/';
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const normalizedPath = relativePath.startsWith('/')
    ? relativePath.slice(1)
    : relativePath;
  return `${normalizedBase}${normalizedPath}`;
}

function getMaterials(material: THREE.Material | THREE.Material[]): THREE.Material[] {
  return Array.isArray(material) ? material : [material];
}

function hasMaterialName(
  mesh: THREE.Mesh,
  predicate: (name: string) => boolean,
): boolean {
  return getMaterials(mesh.material).some((mat) => predicate(mat.name || ''));
}

function isGlassMesh(mesh: THREE.Mesh, inGlassGroup: boolean): boolean {
  if (inGlassGroup) return true;
  return hasMaterialName(
    mesh,
    (name) => name === 'Mat_Glass_Arch' || name.startsWith('Mat_Glass_'),
  );
}

/**
 * Resolves the canonical emissive category for a mesh.
 * Inspects material name first for multi-primitive meshes (e.g. `Emissive_Hearth_Embers`
 * which splits into `Mat_Emissive_Hearth` and `Mat_Emissive_Flames`), then inspects
 * mesh + parent node names so meshes sharing a glTF material (`Mat_Emissive_Warm_Lamp`,
 * `Mat_Emissive_Cyan_LED`) stay independently controllable.
 */
function classifyEmissiveMesh(mesh: THREE.Mesh): EmissiveCategory | null {
  const meshName = mesh.name || '';
  const parentName = mesh.parent?.name || '';
  const combinedName = `${parentName} ${meshName}`;
  const matNames = getMaterials(mesh.material).map((m) => m.name || '');

  const hasMat = (target: string): boolean =>
    matNames.some((n) => n === target || n.startsWith(target));

  // Multi-primitive hearth/flame split must be classified by material first.
  if (hasMat('Mat_Emissive_Flames')) return 'flames';
  if (hasMat('Mat_Emissive_Hearth')) return 'hearth';

  // Specific fixture names take priority over shared glTF material names.
  if (combinedName.includes('Emissive_Soffit')) return 'soffit';
  if (combinedName.includes('Emissive_Step_LED')) return 'stepLed';
  if (
    combinedName.includes('Emissive_Ceiling_Cove') ||
    combinedName.includes('Emissive_Loft_Ceiling_Cove') ||
    combinedName.includes('Emissive_Stair_LED')
  ) {
    return 'cove';
  }
  if (combinedName.includes('Emissive_Bollard')) return 'bollard';
  if (combinedName.includes('Emissive_Desk_Lamp')) return 'deskLamp';
  if (combinedName.includes('Emissive_Floor_Lamp')) return 'floorLamp';
  if (combinedName.includes('Emissive_Bedside_Globe')) return 'bedsideLamp';
  if (combinedName.includes('Emissive_PC_Screen')) return 'pcScreen';
  if (combinedName.includes('Emissive_Pill_LED')) return 'pillLed';
  if (combinedName.includes('Emissive_Weather_Ring')) return 'weatherRing';
  if (combinedName.includes('Emissive_Vinyl_LED')) return 'vinylLed';
  if (combinedName.includes('Emissive_Dimmer_Halo')) return 'dimmerHalo';
  if (combinedName.includes('Emissive_Deck_Lantern')) return 'deckLantern';

  // Fallback by material name for any custom/renamed emissive node.
  if (hasMat('Mat_Emissive_Soffit')) return 'soffit';
  if (hasMat('Mat_Emissive_Step_LED')) return 'stepLed';
  if (hasMat('Mat_Emissive_Ceiling_Cove') || hasMat('Mat_Emissive_Stair_Cove')) {
    return 'cove';
  }
  if (hasMat('Mat_Emissive_Bollard')) return 'bollard';
  if (hasMat('Mat_Emissive_Bedside_Globe')) return 'bedsideLamp';
  if (hasMat('Mat_Emissive_PC_Screen')) return 'pcScreen';
  if (hasMat('Mat_Emissive_Amber_LED')) return 'vinylLed';
  if (hasMat('Mat_Emissive_Dimmer')) return 'dimmerHalo';
  if (hasMat('Mat_Emissive_Deck_Candle')) return 'deckLantern';
  if (hasMat('Mat_Emissive_Warm_Lamp')) return 'floorLamp';
  if (hasMat('Mat_Emissive_Cyan_LED')) return 'weatherRing';

  if (
    meshName.startsWith('Emissive_') ||
    parentName.startsWith('Emissive_') ||
    matNames.some((n) => n.startsWith('Mat_Emissive_'))
  ) {
    return 'cove';
  }

  return null;
}

/**
 * Isolates emissive materials per `(category, sourceMaterial)` so fixtures sharing
 * a source material in glTF (e.g. `Emissive_Desk_Lamp` and `Emissive_Floor_Lamp_Bulb`,
 * or `Emissive_Pill_LED` and `Emissive_Weather_Ring`) can be toggled independently
 * while meshes inside the same category still share one GPU material instance.
 */
function isolateCategoryMaterial(
  mesh: THREE.Mesh,
  category: EmissiveCategory,
  cache: Map<string, THREE.Material>,
): void {
  const cloneOrReuse = (mat: THREE.Material): THREE.Material => {
    const key = `${category}::${mat.uuid}`;
    const existing = cache.get(key);
    if (existing) return existing;
    const cloned = mat.clone();
    cloned.name = `${mat.name || 'Emissive'}__${category}`;
    cache.set(key, cloned);
    return cloned;
  };

  if (Array.isArray(mesh.material)) {
    mesh.material = mesh.material.map(cloneOrReuse);
  } else {
    mesh.material = cloneOrReuse(mesh.material);
  }
}

function disposeMaterialAndTextures(
  material: THREE.Material,
  disposedMaterials: Set<THREE.Material>,
  disposedTextures: Set<THREE.Texture>,
): void {
  if (disposedMaterials.has(material)) return;
  disposedMaterials.add(material);

  for (const value of Object.values(material)) {
    if (value instanceof THREE.Texture && !disposedTextures.has(value)) {
      disposedTextures.add(value);
      value.dispose();
    }
  }
  material.dispose();
}

export async function loadCabinAssets(
  baseUrl?: string,
  onProgress?: (ratio: number) => void,
): Promise<LoadedCabin> {
  const glbUrl = resolveAssetUrl('models/nordic_cabin.glb', baseUrl);
  const lightmapUrl = resolveAssetUrl('textures/cabin_lightmap.png', baseUrl);

  let glbRatio = 0;
  let texRatio = 0;
  const emitProgress = (): void => {
    if (!onProgress) return;
    const combined = Math.min(1, Math.max(0, glbRatio * 0.8 + texRatio * 0.2));
    onProgress(combined);
  };

  await MeshoptDecoder.ready;

  const gltfLoader = new GLTFLoader();
  gltfLoader.setMeshoptDecoder(MeshoptDecoder);

  const textureLoader = new THREE.TextureLoader();

  const [gltf, lightmapTexture] = await Promise.all([
    gltfLoader.loadAsync(glbUrl, (event) => {
      if (event.lengthComputable && event.total > 0) {
        glbRatio = Math.min(1, event.loaded / event.total);
        emitProgress();
      }
    }),
    textureLoader.loadAsync(lightmapUrl, (event) => {
      if (event.lengthComputable && event.total > 0) {
        texRatio = Math.min(1, event.loaded / event.total);
        emitProgress();
      }
    }),
  ]);

  glbRatio = 1;
  texRatio = 1;
  emitProgress();

  // Linear RGB baked lightmap (R=AO, G=SkyBounce, B=InteriorSpill) sampled via glTF TEXCOORD_1 -> Three.js uv1.
  lightmapTexture.name = 'cabin_lightmap';
  lightmapTexture.colorSpace = THREE.NoColorSpace;
  lightmapTexture.flipY = false;
  lightmapTexture.generateMipmaps = true;
  lightmapTexture.minFilter = THREE.LinearMipmapLinearFilter;
  lightmapTexture.magFilter = THREE.LinearFilter;
  lightmapTexture.wrapS = THREE.ClampToEdgeWrapping;
  lightmapTexture.wrapT = THREE.ClampToEdgeWrapping;
  lightmapTexture.needsUpdate = true;

  const root = gltf.scene;
  root.name = 'Nordic_Cabin_Root';

  const groups = {} as Record<StructuralGroupName, THREE.Object3D>;
  for (const groupName of STRUCTURAL_GROUP_NAMES) {
    const found = root.getObjectByName(groupName);
    if (found) {
      groups[groupName] = found;
    } else {
      console.warn(`[cabinLoader] Missing structural group "${groupName}" in GLB.`);
      const fallback = new THREE.Group();
      fallback.name = groupName;
      root.add(fallback);
      groups[groupName] = fallback;
    }
  }

  const props = {} as Record<PropNodeName, THREE.Object3D>;
  for (const propName of PROP_NODE_NAMES) {
    const found = root.getObjectByName(propName);
    if (found) {
      props[propName] = found;
    } else {
      console.warn(`[cabinLoader] Missing prop node "${propName}" in GLB.`);
      const fallback = new THREE.Group();
      fallback.name = propName;
      root.add(fallback);
      props[propName] = fallback;
    }
  }

  // Child animation nodes (e.g. spinning vinyl platter, pill box lid, anemometer, blind slats).
  const vinylPlatter = root.getObjectByName('Prop_Vinyl_Platter') ?? null;
  const pillBoxLid = root.getObjectByName('Prop_Pill_Box_Lid') ?? null;
  const weatherAnemometer = root.getObjectByName('Prop_Weather_Anemometer') ?? null;
  const blindSlatsList: THREE.Object3D[] = [];
  root.traverse((obj) => {
    if (obj.name.startsWith('Blind_Slat_')) {
      blindSlatsList.push(obj);
    }
  });
  blindSlatsList.sort((a, b) => a.name.localeCompare(b.name));

  const emissives = {} as Record<EmissiveCategory, THREE.Mesh[]>;
  for (const category of EMISSIVE_CATEGORIES) {
    emissives[category] = [];
  }
  const emissiveMeshes: THREE.Mesh[] = [];
  const emissiveMeshSet = new Set<THREE.Mesh>();
  const categoryMaterialCache = new Map<string, THREE.Material>();

  // Apply structural visibility & shadow flags per CABIN_LAYOUT.structuralGroups.
  for (const groupName of STRUCTURAL_GROUP_NAMES) {
    const groupObj = groups[groupName];
    const spec = CABIN_LAYOUT.structuralGroups[groupName];
    groupObj.visible = spec.visibleInRuntime;

    const inGlassGroup = groupName === 'Window_Glass';
    const inEmissiveGroup = groupName === 'Lights_Emissive';

    groupObj.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;

      const emissiveCat = classifyEmissiveMesh(child);
      const isGlass = isGlassMesh(child, inGlassGroup);

      if (emissiveCat !== null || inEmissiveGroup) {
        const resolvedCat = emissiveCat ?? 'cove';
        if (!emissiveMeshSet.has(child)) {
          emissiveMeshSet.add(child);
          isolateCategoryMaterial(child, resolvedCat, categoryMaterialCache);
          emissives[resolvedCat].push(child);
          emissiveMeshes.push(child);
        }
        // Emissive meshes NEVER cast or receive shadows.
        child.castShadow = false;
        child.receiveShadow = false;
      } else if (isGlass) {
        // Window glass panes (and door glass primitives) NEVER cast shadows.
        child.castShadow = false;
        child.receiveShadow = false;
      } else {
        child.castShadow = spec.castShadow;
        child.receiveShadow = spec.receiveShadow;
      }
    });
  }

  // Explicitly ensure Col_Walkable stays hidden at runtime.
  groups.Col_Walkable.visible = false;

  let uv1MeshCount = 0;
  root.traverse((child) => {
    if (child instanceof THREE.Mesh && child.geometry.hasAttribute('uv1')) {
      uv1MeshCount += 1;
    }
  });

  const dispose = (): void => {
    const disposedGeometries = new Set<THREE.BufferGeometry>();
    const disposedMaterials = new Set<THREE.Material>();
    const disposedTextures = new Set<THREE.Texture>();

    lightmapTexture.dispose();
    disposedTextures.add(lightmapTexture);

    root.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      if (child.geometry && !disposedGeometries.has(child.geometry)) {
        disposedGeometries.add(child.geometry);
        child.geometry.dispose();
      }
      for (const mat of getMaterials(child.material)) {
        disposeMaterialAndTextures(mat, disposedMaterials, disposedTextures);
      }
    });
  };

  return {
    gltf,
    root,
    lightmapTexture,
    groups,
    props,
    propAnimNodes: {
      vinylPlatter,
      pillBoxLid,
      weatherAnemometer,
      blindSlats: blindSlatsList,
    },
    emissives,
    emissiveMeshes,
    uv1MeshCount,
    dispose,
  };
}
