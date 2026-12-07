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
  | 'deckLantern'
  | 'atriumPendant'
  | 'espressoLed'
  | 'tubLed'
  | 'wellnessHalo'
  | 'stringBulbs'
  | 'mantelCandles'
  | 'sconces';

export interface PropAnimNodes {
  readonly vinylPlatter: THREE.Object3D | null;
  readonly vinylTonearm: THREE.Object3D | null;
  readonly pillBoxLid: THREE.Object3D | null;
  readonly weatherAnemometer: THREE.Object3D | null;
  readonly blindSlats: readonly THREE.Object3D[];
  readonly clockHandHour: THREE.Object3D | null;
  readonly clockHandMinute: THREE.Object3D | null;
  readonly clockHandSecond: THREE.Object3D | null;
  readonly terraceTubWater: THREE.Mesh | null;
  readonly pcScreenLeft: THREE.Mesh | null;
  readonly pcScreenRight: THREE.Mesh | null;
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
  readonly mirrorMeshes: readonly THREE.Mesh[];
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
  'atriumPendant',
  'espressoLed',
  'tubLed',
  'wellnessHalo',
  'stringBulbs',
  'mantelCandles',
  'sconces',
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

function isCleanPropGlassMesh(mesh: THREE.Mesh): boolean {
  const meshName = mesh.name || '';
  const parentName = mesh.parent?.name || '';
  if (
    meshName === 'Espresso_Glass_Carafe' ||
    parentName === 'Espresso_Glass_Carafe' ||
    meshName === 'Deck_Lantern_Glass' ||
    parentName === 'Deck_Lantern_Glass'
  ) {
    return true;
  }
  return hasMaterialName(mesh, (name) => name === 'Mat_Int_Glass_Carafe');
}

function isStairBalustradeGlassMesh(mesh: THREE.Mesh): boolean {
  return (
    mesh.name === 'Glass_Stair_Balustrade' ||
    mesh.parent?.name === 'Glass_Stair_Balustrade'
  );
}

function isGlassMesh(mesh: THREE.Mesh, inGlassGroup: boolean): boolean {
  if (inGlassGroup) return true;
  if (isCleanPropGlassMesh(mesh)) return true;
  if (isStairBalustradeGlassMesh(mesh)) return true;
  return hasMaterialName(
    mesh,
    (name) => name === 'Mat_Glass_Arch' || name.startsWith('Mat_Glass_'),
  );
}

function isReflectiveMirrorMesh(mesh: THREE.Mesh): boolean {
  const meshName = mesh.name || '';
  const parentName = mesh.parent?.name || '';
  if (
    meshName === 'Wellness_Mirror_Frame_Mirror' ||
    parentName === 'Wellness_Mirror_Frame_Mirror'
  ) {
    return true;
  }
  return hasMaterialName(
    mesh,
    (name) =>
      name === 'Mat_Mirror_Reflective' ||
      name.startsWith('Mat_Mirror_Reflective__'),
  );
}

function isTubWaterMesh(mesh: THREE.Mesh): boolean {
  if (
    mesh.name === 'Terrace_Tub_Water' ||
    mesh.parent?.name === 'Terrace_Tub_Water'
  ) {
    return true;
  }
  return hasMaterialName(mesh, (name) => name === 'Mat_Terrace_Tub_Water');
}

/**
 * Finds the exact named pivot `Object3D` for an animated child node (e.g.
 * `Prop_Vinyl_Tonearm`, `Clock_Hand_Hour/Minute/Second`), preferring non-mesh
 * pivot parents over geometry wrapper children created by `optimize-glb.mjs`
 * (`Mesh_*` / `*_Mesh`).
 */
function findExactPivotNode(
  scope: THREE.Object3D | undefined,
  fallbackRoot: THREE.Object3D,
  exactName: string,
): THREE.Object3D | null {
  const findInTree = (rootObj: THREE.Object3D): THREE.Object3D | null => {
    for (const child of rootObj.children) {
      if (child.name === exactName) {
        return child;
      }
    }
    let meshFallback: THREE.Object3D | null = null;
    let pivotFound: THREE.Object3D | null = null;
    rootObj.traverse((obj) => {
      if (pivotFound || obj.name !== exactName) return;
      if (!(obj instanceof THREE.Mesh)) {
        pivotFound = obj;
      } else if (!meshFallback) {
        meshFallback = obj;
      }
    });
    return pivotFound ?? meshFallback;
  };

  if (scope) {
    const inScope = findInTree(scope);
    if (inScope) return inScope;
  }
  return findInTree(fallbackRoot);
}

/**
 * Resolves a named mesh node (`THREE.Mesh`), whether preserved directly on the
 * named node or wrapped as a child mesh inside an `Object3D` container.
 */
function findNamedMesh(
  scope: THREE.Object3D | undefined,
  fallbackRoot: THREE.Object3D,
  exactName: string,
): THREE.Mesh | null {
  const target =
    scope?.getObjectByName(exactName) ?? fallbackRoot.getObjectByName(exactName);
  if (!target) return null;
  if (target instanceof THREE.Mesh) return target;
  let found: THREE.Mesh | null = null;
  target.traverse((obj) => {
    if (!found && obj instanceof THREE.Mesh) {
      found = obj;
    }
  });
  return found;
}

/**
 * Resolves the canonical emissive category for a mesh.
 * Inspects material name first for multi-primitive meshes (e.g. `Emissive_Hearth_Embers`
 * which splits into `Mat_Emissive_Hearth` and `Mat_Emissive_Flames`), then inspects
 * mesh + parent node names so meshes sharing a glTF material (`Mat_Emissive_Warm_Lamp`,
 * `Mat_Emissive_Cyan_LED`, `Mat_Emissive_Soffit`, `Mat_Emissive_Deck_Candle`) stay
 * independently controllable.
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

  // v2 specific fixture names take strict priority before shared material fallbacks.
  if (combinedName.includes('Emissive_Atrium_Pendant')) return 'atriumPendant';
  if (combinedName.includes('Emissive_Espresso_LED')) return 'espressoLed';
  if (combinedName.includes('Emissive_Tub_LED')) return 'tubLed';
  if (combinedName.includes('Emissive_Wellness_Halo')) return 'wellnessHalo';
  if (combinedName.includes('Emissive_String_Bulb')) return 'stringBulbs';
  if (combinedName.includes('Emissive_Mantel_Candles')) return 'mantelCandles';
  if (combinedName.includes('Emissive_Sconce_')) return 'sconces';

  // v1 specific fixture names take priority over shared glTF material names.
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

  // Fallback by material name for any custom/renamed emissive node (v2 first).
  if (hasMat('Mat_Emissive_Atrium_Pendant')) return 'atriumPendant';
  if (hasMat('Mat_Emissive_Espresso_LED')) return 'espressoLed';
  if (hasMat('Mat_Emissive_Tub_LED')) return 'tubLed';
  if (hasMat('Mat_Emissive_Wellness_Halo')) return 'wellnessHalo';
  if (hasMat('Mat_Emissive_String_Bulb') || hasMat('Mat_Emissive_String_Lights')) {
    return 'stringBulbs';
  }
  if (hasMat('Mat_Emissive_Mantel_Candles')) return 'mantelCandles';
  if (hasMat('Mat_Emissive_Sconce')) return 'sconces';

  // v1 material fallbacks.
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

  // Child animation & interactive surface nodes (exact pivot Object3Ds for wrapped pivots).
  const vinylPlatter = findExactPivotNode(
    props.Prop_Vinyl_Player,
    root,
    'Prop_Vinyl_Platter',
  );
  const vinylTonearm = findExactPivotNode(
    props.Prop_Vinyl_Player,
    root,
    'Prop_Vinyl_Tonearm',
  );
  const pillBoxLid = findExactPivotNode(
    props.Prop_Pill_Box,
    root,
    'Prop_Pill_Box_Lid',
  );
  const weatherAnemometer = findExactPivotNode(
    props.Prop_Weather_Station,
    root,
    'Prop_Weather_Anemometer',
  );
  const clockHandHour = findExactPivotNode(
    props.Prop_Wall_Clock,
    root,
    'Clock_Hand_Hour',
  );
  const clockHandMinute = findExactPivotNode(
    props.Prop_Wall_Clock,
    root,
    'Clock_Hand_Minute',
  );
  const clockHandSecond = findExactPivotNode(
    props.Prop_Wall_Clock,
    root,
    'Clock_Hand_Second',
  );
  const terraceTubWater = findNamedMesh(
    props.Prop_Terrace_Tub,
    root,
    'Terrace_Tub_Water',
  );
  const pcScreenLeft = findNamedMesh(
    props.Prop_Study_PC,
    root,
    'Emissive_PC_Screen_L',
  );
  const pcScreenRight = findNamedMesh(
    props.Prop_Study_PC,
    root,
    'Emissive_PC_Screen_R',
  );

  const blindSlatsList: THREE.Object3D[] = [];
  const blindScope = props.Prop_Loft_Blinds ?? root;
  blindScope.traverse((obj) => {
    if (obj.name.startsWith('Blind_Slat_') && !obj.name.startsWith('Mesh_')) {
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
  const mirrorMeshes: THREE.Mesh[] = [];
  const mirrorMeshSet = new Set<THREE.Mesh>();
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
      const isTubWater = isTubWaterMesh(child);
      const isReflectiveMirror = isReflectiveMirrorMesh(child);
      const isCleanPropGlass = isCleanPropGlassMesh(child);
      const isStairBalustrade = isStairBalustradeGlassMesh(child);
      const isGlass = isGlassMesh(child, inGlassGroup);

      if (isTubWater) {
        // Terrace_Tub_Water uses a custom UV0 animated water shader and must never bind UV1 lightmap.
        child.castShadow = false;
        child.receiveShadow = false;
        child.userData.skipLightmap = true;
        if (child.geometry.hasAttribute('uv1')) {
          child.geometry.deleteAttribute('uv1');
        }
      } else if (isReflectiveMirror) {
        // True reflective Wellness Mirror glass (Gate A3 excluded from UV2 bake):
        // skip UV1 lightmap binding and never cast or receive shadows.
        child.castShadow = false;
        child.receiveShadow = false;
        child.userData.skipLightmap = true;
        child.userData.isReflectiveMirror = true;
        if (child.geometry.hasAttribute('uv1')) {
          child.geometry.deleteAttribute('uv1');
        }
        if (!mirrorMeshSet.has(child)) {
          mirrorMeshSet.add(child);
          mirrorMeshes.push(child);
        }
      } else if (emissiveCat !== null || inEmissiveGroup) {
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
        // Window glass panes, stair/mezzanine/terrace balustrades, Espresso_Glass_Carafe,
        // Deck_Lantern_Glass & door glass primitives NEVER cast or receive shadows.
        child.castShadow = false;
        child.receiveShadow = false;
        if (inGlassGroup || isCleanPropGlass || isStairBalustrade) {
          child.renderOrder = 2;
          child.userData.skipLightmap = true;
          for (const mat of getMaterials(child.material)) {
            mat.transparent = true;
            mat.depthWrite = false;
          }
        }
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
    if (
      child instanceof THREE.Mesh &&
      !child.userData.skipLightmap &&
      !isTubWaterMesh(child) &&
      !isReflectiveMirrorMesh(child) &&
      child.geometry.hasAttribute('uv1')
    ) {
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
      vinylTonearm,
      pillBoxLid,
      weatherAnemometer,
      blindSlats: blindSlatsList,
      clockHandHour,
      clockHandMinute,
      clockHandSecond,
      terraceTubWater,
      pcScreenLeft,
      pcScreenRight,
    },
    emissives,
    emissiveMeshes,
    mirrorMeshes,
    uv1MeshCount,
    dispose,
  };
}
