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

export interface LoadCabinOptions {
  readonly isMobile?: boolean;
  readonly qualityMode?: 'eco' | 'ultra';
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
  readonly shadowCasterCount: number;
  readonly assetVariant: 'mobile' | 'desktop';
  readonly lightmapVariant: 'mobile-webp' | 'webp' | 'png';
  readonly physicalDowngradedCount: number;
  readonly blindInstanced: boolean;
  updateLod(
    viewMode: 'isometric' | 'cutaway' | 'interior',
    cameraDistance: number,
    inspectingProp: PropNodeName | null,
  ): number;
  getLodCulledCount(): number;
  syncBlindSlats(): void;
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
    parentName === 'Deck_Lantern_Glass' ||
    ((meshName.startsWith('CD_') || parentName.startsWith('CD_')) &&
      (meshName.includes('Glass') || parentName.includes('Glass')))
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
    parentName === 'Wellness_Mirror_Frame_Mirror' ||
    meshName === 'CD_18_Mirror_Glass' ||
    parentName === 'CD_18_Mirror_Glass'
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

function isProtectedPhysicalMaterial(mat: THREE.Material): boolean {
  const name = mat.name || '';
  return (
    name === 'Mat_Glass_Arch' ||
    name.startsWith('Mat_Glass_') ||
    name === 'Mat_Int_Glass_Carafe' ||
    name === 'Mat_Mirror_Reflective' ||
    name.startsWith('Mat_Mirror_Reflective__') ||
    name === 'Mat_Terrace_Tub_Water'
  );
}

/**
 * Converts non-glass, non-mirror, non-water `THREE.MeshPhysicalMaterial` instances
 * into lightweight `THREE.MeshStandardMaterial` (cached 1:1 per source UUID) to
 * eliminate unnecessary WebGL2 Physical/Clearcoat/Sheen/Specular shader permutations.
 */
function downgradePhysicalMaterialCached(
  mat: THREE.Material,
  cache: Map<string, THREE.MeshStandardMaterial>,
  replacedOriginals: Set<THREE.Material>,
): THREE.Material {
  if (!(mat instanceof THREE.MeshPhysicalMaterial)) return mat;
  if (isProtectedPhysicalMaterial(mat)) return mat;

  const existing = cache.get(mat.uuid);
  if (existing) return existing;

  const std = new THREE.MeshStandardMaterial({
    name: mat.name,
    color: mat.color.clone(),
    map: mat.map,
    normalMap: mat.normalMap,
    normalScale: mat.normalScale.clone(),
    normalMapType: mat.normalMapType,
    roughness: mat.roughness,
    roughnessMap: mat.roughnessMap,
    metalness: mat.metalness,
    metalnessMap: mat.metalnessMap,
    aoMap: mat.aoMap,
    aoMapIntensity: mat.aoMapIntensity,
    emissive: mat.emissive.clone(),
    emissiveMap: mat.emissiveMap,
    emissiveIntensity: mat.emissiveIntensity,
    vertexColors: mat.vertexColors,
    side: mat.side,
    alphaTest: mat.alphaTest,
    transparent: mat.transparent,
    opacity: mat.opacity,
    alphaMap: mat.alphaMap,
    depthWrite: mat.depthWrite,
    depthTest: mat.depthTest,
    envMapIntensity: mat.envMapIntensity,
    flatShading: mat.flatShading,
    fog: mat.fog,
    toneMapped: mat.toneMapped,
    forceSinglePass: mat.transparent ? true : mat.forceSinglePass,
  });
  Object.assign(std.userData, mat.userData);

  cache.set(mat.uuid, std);
  replacedOriginals.add(mat);
  return std;
}

const MICRO_INTERIOR_LOD_NODE_NAMES: readonly string[] = [
  'Prop_Espresso_Bar',
  'Prop_Vinyl_Player',
  'Prop_Vinyl_Tonearm',
  'Prop_Vinyl_Platter',
  'Prop_Wall_Clock',
  'Clock_Hand_Hour',
  'Clock_Hand_Minute',
  'Clock_Hand_Second',
  'Prop_Dumbbells',
  'Prop_Pill_Box',
  'Prop_Main_Dimmer',
  'Dimmer_Backplate',
  'Prop_Wellness_Mirror',
  'Wellness_Mirror_Frame_Mirror',
  'CD_18_Mirror_Glass',
  'Emissive_Dimmer_Halo',
  'Emissive_Mantel_Candles',
  'Loft_Blinds_Headrail',
  'Desk_Lamp_Arm',
  'Bedside_Lamp_Base',
  'Study_PC_Chassis',
  'Prop_Weather_Anemometer',
];

const LOD_HIDE_DISTANCE = 11.5;
const LOD_SHOW_DISTANCE = 10.6;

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

const NON_SHADOW_CASTING_NODE_NAMES = new Set<string>([
  'Prop_Espresso_Bar',
  'Prop_Fireplace',
  'Prop_Vinyl_Player',
  'Prop_Study_PC',
  'Prop_Desk_Lamp',
  'Prop_Bedside_Lamp',
  'Prop_Pill_Box',
  'Prop_Dumbbells',
  'Prop_Wall_Clock',
  'Prop_Wellness_Mirror',
  'Prop_Main_Dimmer',
  'Dimmer_Backplate',
  'Prop_Atrium_Pendant',
  'Prop_Loft_Blinds',
  'Prop_String_Lights',
  'Prop_Garden_Lights',
  'Prop_Weather_Station',
  'Prop_Weather_Anemometer',
  'Deck_Table_Lantern',
  'Loft_Sheer_Curtains',
  'Terrace_Planter_Foliage',
  'Yard_Boulder_Pebbles',
  'Yard_Crevice_Moss',
  'Yard_Drainage_Basins',
]);

const NON_SHADOW_CASTING_PREFIXES: readonly string[] = [
  'CD_',
  'Detail_',
  'W2_',
  'Living_',
  'Study_',
  'Loft_',
  'Wellness_',
  'Blind_Slat_',
  'Clock_Hand_',
  'Yard_Boulder_Pebbles',
  'Yard_Crevice_Moss',
  'Yard_Drainage_Basins',
];

const ALWAYS_SHADOW_CASTING_NODE_NAMES = new Set<string>([
  'Prop_Front_Door',
  'Prop_Patio_Door',
  'Chimney_Flue_Stack',
]);

const ALWAYS_SHADOW_CASTING_PREFIXES: readonly string[] = [
  'Cabin_Brise_Soleil',
];

const TERRACE_TUB_BARREL_MATERIALS = new Set<string>([
  'Mat_Int_Walnut_Deep',
  'Mat_Int_Hinoki_Cedar',
  'Mat_Int_Hinoki_Cedar_Wet',
]);

const NO_SHADOW_CABIN_STATIC_MATERIALS = new Set<string>([
  'Mat_Yard_Gravel',
  'Mat_Yard_Moss',
  'Mat_Basalt_Flagstone',
  'Mat_Basalt_Flagstone_Warm',
  'Mat_Basalt_Flagstone_Deep',
  'Mat_Garden_Edging',
  'Mat_Obsidian_Plinth',
  'Mat_Oak_Floor',
  'Mat_Birch_Bark',
  'Mat_Soil_Dark',
  'Mat_Planter_Soil',
  'Mat_Int_Soil_Dark',
  'Mat_Int_Brass_Brushed',
  'Mat_Int_Linen_Ivory',
  'Mat_Int_Linen_Oatmeal',
  'Mat_Int_Wool_Rug_Cream',
  'Mat_Int_Walnut_Deep',
  'Mat_Int_Steel_Blackened',
  'Mat_Int_Honed_Travertine',
  'Mat_Int_Beeswax_Candle',
  'Mat_Int_Matcha_Tea',
  'Mat_Int_Towel_Charcoal',
  'Mat_Int_Espresso_Crema',
  'Mat_Int_Porcelain_White',
  'Mat_Int_Ceramic_Dark',
  'Mat_Int_Amber_Apothecary',
  'Mat_Int_Curtain_Sheer_Linen',
  'Mat_Int_Glass_Carafe',
  'Mat_Brushed_Brass',
]);

const EXTERIOR_SHELL_MATERIALS = new Set<string>([
  'Mat_ShouSugiBan',
  'Mat_Anodized_Dark',
  'Mat_Cedar_Interior',
  'Mat_Deck_Timber',
  'Mat_Walnut_Treads',
  'Mat_Brushed_Steel',
  'Mat_Zinc_Roof',
  'Mat_Basalt_Stone',
  'Mat_Basalt_Charcoal',
  'Mat_Yard_Rock',
  'Mat_Lead_Flashing',
]);

function computeMeshWorldBounds(
  mesh: THREE.Mesh,
  targetBox: THREE.Box3,
): THREE.Box3 | null {
  const geometry = mesh.geometry;
  if (!geometry) return null;
  if (!geometry.boundingBox) {
    geometry.computeBoundingBox();
  }
  if (!geometry.boundingBox || geometry.boundingBox.isEmpty()) return null;
  targetBox.copy(geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
  return targetBox;
}

function isInsideCabinInteriorEnvelope(box: THREE.Box3): boolean {
  return (
    box.min.x >= -4.28 &&
    box.max.x <= 4.28 &&
    box.min.z >= -3.10 &&
    box.max.z <= 2.04 &&
    box.max.y <= 4.65
  );
}

/**
 * Selective directional shadow caster filter:
 * Keeps exterior architectural shell, roof, chimney, window frames, moving doors/blinds,
 * deck/terrace structures, yard boulders, `Tree_Trunks`, `Foliage_Crowns` (excluding tiny
 * ground micro-blooms), and major exterior furniture casting directional sun shadows,
 * while culling interior furniture/props and flat ground surfaces that already receive
 * high-resolution Cycles UV2 baked AO & bounce lighting.
 */
function shouldMeshCastDirectionalShadow(
  mesh: THREE.Mesh,
  groupName: StructuralGroupName,
  groupRoot: THREE.Object3D,
  defaultCastShadow: boolean,
  scratchBox: THREE.Box3,
): boolean {
  if (!defaultCastShadow) return false;
  if (groupName === 'Roof_Detachable' || groupName === 'Tree_Trunks') {
    return true;
  }

  const matNames = getMaterials(mesh.material).map((m) => m.name || '');

  if (groupName === 'Foliage_Crowns') {
    // Skip tiny 3cm ground-level Spring micro-blooms & small terrace planter shrub while keeping major tree/shrub canopies casting dappled shadows.
    if (
      mesh.name === 'Terrace_Planter_Foliage' ||
      mesh.parent?.name === 'Terrace_Planter_Foliage'
    ) {
      return false;
    }
    if (matNames.length > 0 && matNames.every((n) => n === 'Mat_Foliage_Blooms')) {
      return false;
    }
    return true;
  }

  if (groupName !== 'Cabin_Static') {
    return defaultCastShadow;
  }

  // Collect ancestor names up to Cabin_Static.
  const ancestors: string[] = [];
  let cursor: THREE.Object3D | null = mesh;
  while (cursor && cursor !== groupRoot) {
    if (cursor.name) ancestors.push(cursor.name);
    cursor = cursor.parent;
  }

  // 1) Explicitly culled CD_*/Detail_*/W2_* micro-details, indoor props, rugs, small fixtures & pebbles take top priority.
  for (const name of ancestors) {
    if (NON_SHADOW_CASTING_NODE_NAMES.has(name)) {
      return false;
    }
    if (NON_SHADOW_CASTING_PREFIXES.some((prefix) => name.startsWith(prefix))) {
      return false;
    }
  }

  // 2) Explicit moving-opening & architectural silhouette rules (front/patio doors, chimney stack, Hinoki tub drum).
  for (const name of ancestors) {
    if (ALWAYS_SHADOW_CASTING_NODE_NAMES.has(name)) {
      return true;
    }
    if (ALWAYS_SHADOW_CASTING_PREFIXES.some((prefix) => name.startsWith(prefix))) {
      return true;
    }
    if (name === 'Prop_Terrace_Tub') {
      return matNames.some((n) => TERRACE_TUB_BARREL_MATERIALS.has(n));
    }
  }

  // 3) Merged static primitives inside `Cabin_Static_Static_Merged`:
  //    Only primary architectural shell, deck & large yard boulders cast shadows; all Mat_Int_*
  //    furniture/rugs/small props, stacked firewood, plinth, floors & flat yard gravel do not.
  if (matNames.length > 0) {
    if (matNames.every((n) => NO_SHADOW_CABIN_STATIC_MATERIALS.has(n) || n.startsWith('Mat_Int_'))) {
      return false;
    }
    if (matNames.some((n) => EXTERIOR_SHELL_MATERIALS.has(n))) {
      return true;
    }
  }

  const worldBox = computeMeshWorldBounds(mesh, scratchBox);
  if (worldBox && isInsideCabinInteriorEnvelope(worldBox)) {
    return false;
  }

  return true;
}

interface LoadedGlbResult {
  readonly gltf: GLTF;
  readonly variant: 'mobile' | 'desktop';
}

function loadGlbWithFallback(
  gltfLoader: GLTFLoader,
  preferMobile: boolean,
  mobileUrl: string,
  desktopUrl: string,
  onProgress: (ratio: number) => void,
): Promise<LoadedGlbResult> {
  const handleProgress = (event: ProgressEvent<EventTarget>): void => {
    if (event.lengthComputable && event.total > 0) {
      onProgress(Math.min(1, event.loaded / event.total));
    }
  };

  if (preferMobile) {
    return gltfLoader
      .loadAsync(mobileUrl, handleProgress)
      .then((gltf): LoadedGlbResult => ({ gltf, variant: 'mobile' }))
      .catch(() => {
        onProgress(0);
        return gltfLoader
          .loadAsync(desktopUrl, handleProgress)
          .then((gltf): LoadedGlbResult => ({ gltf, variant: 'desktop' }));
      });
  }

  return gltfLoader
    .loadAsync(desktopUrl, handleProgress)
    .then((gltf): LoadedGlbResult => ({ gltf, variant: 'desktop' }));
}

interface LoadedLightmapResult {
  readonly texture: THREE.Texture;
  readonly variant: 'mobile-webp' | 'webp' | 'png';
}

function loadLightmapWithFallback(
  textureLoader: THREE.TextureLoader,
  preferMobile: boolean,
  mobileWebpUrl: string,
  webpUrl: string,
  pngUrl: string,
  onProgress: (ratio: number) => void,
): Promise<LoadedLightmapResult> {
  const handleProgress = (event: ProgressEvent<EventTarget>): void => {
    if (event.lengthComputable && event.total > 0) {
      onProgress(Math.min(1, event.loaded / event.total));
    }
  };

  const loadDesktopChain = (): Promise<LoadedLightmapResult> =>
    textureLoader
      .loadAsync(webpUrl, handleProgress)
      .then((texture): LoadedLightmapResult => ({ texture, variant: 'webp' }))
      .catch(() => {
        onProgress(0);
        return textureLoader
          .loadAsync(pngUrl, handleProgress)
          .then((texture): LoadedLightmapResult => ({ texture, variant: 'png' }));
      });

  if (preferMobile) {
    return textureLoader
      .loadAsync(mobileWebpUrl, handleProgress)
      .then((texture): LoadedLightmapResult => ({ texture, variant: 'mobile-webp' }))
      .catch(() => {
        onProgress(0);
        return loadDesktopChain();
      });
  }

  return loadDesktopChain();
}

export async function loadCabinAssets(
  baseUrl?: string,
  onProgress?: (ratio: number) => void,
  options?: LoadCabinOptions,
): Promise<LoadedCabin> {
  const preferMobileAssets =
    options?.qualityMode === 'eco' ||
    (options?.qualityMode === undefined && options?.isMobile === true);

  const mobileGlbUrl = resolveAssetUrl('models/nordic_cabin_mobile.glb', baseUrl);
  const desktopGlbUrl = resolveAssetUrl('models/nordic_cabin.glb', baseUrl);
  const mobileLightmapWebpUrl = resolveAssetUrl(
    'textures/cabin_lightmap_mobile.webp',
    baseUrl,
  );
  const lightmapWebpUrl = resolveAssetUrl('textures/cabin_lightmap.webp', baseUrl);
  const lightmapPngUrl = resolveAssetUrl('textures/cabin_lightmap.png', baseUrl);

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

  const [glbResult, lightmapResult] = await Promise.all([
    loadGlbWithFallback(
      gltfLoader,
      preferMobileAssets,
      mobileGlbUrl,
      desktopGlbUrl,
      (ratio) => {
        glbRatio = ratio;
        emitProgress();
      },
    ),
    loadLightmapWithFallback(
      textureLoader,
      preferMobileAssets,
      mobileLightmapWebpUrl,
      lightmapWebpUrl,
      lightmapPngUrl,
      (ratio) => {
        texRatio = ratio;
        emitProgress();
      },
    ),
  ]);

  const gltf = glbResult.gltf;
  const assetVariant = glbResult.variant;
  const lightmapTexture = lightmapResult.texture;
  const lightmapVariant = lightmapResult.variant;

  glbRatio = 1;
  texRatio = 1;
  emitProgress();

  // Linear RGB baked lightmap (R=AO, G=SkyBounce, B=InteriorSpill) sampled via glTF TEXCOORD_1 -> Three.js uv1.
  lightmapTexture.name = 'cabin_lightmap';
  lightmapTexture.channel = 1;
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
  // Update world matrices upfront (including KHR_mesh_quantization scales) for exact shadow-cull bounds.
  root.updateMatrixWorld(true);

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
  const physicalToStandardCache = new Map<string, THREE.MeshStandardMaterial>();
  const replacedPhysicalMaterials = new Set<THREE.Material>();
  const shadowBoundsScratch = new THREE.Box3();
  let shadowCasterCount = 0;

  // Apply structural visibility, runtime Physical->Standard downgrade & selective directional shadow flags.
  for (const groupName of STRUCTURAL_GROUP_NAMES) {
    const groupObj = groups[groupName];
    const spec = CABIN_LAYOUT.structuralGroups[groupName];
    groupObj.visible = spec.visibleInRuntime;

    const inGlassGroup = groupName === 'Window_Glass';
    const inEmissiveGroup = groupName === 'Lights_Emissive';

    groupObj.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;

      const isTubWater = isTubWaterMesh(child);
      const isReflectiveMirror = isReflectiveMirrorMesh(child);
      const isCleanPropGlass = isCleanPropGlassMesh(child);
      const isStairBalustrade = isStairBalustradeGlassMesh(child);
      const isGlass = isGlassMesh(child, inGlassGroup);

      // Runtime Physical-to-Standard downgrade (cached 1:1 per source UUID) for every non-glass,
      // non-mirror, non-water material so zero accidental Physical shader permutations compile.
      if (!isTubWater && !isReflectiveMirror && !inGlassGroup && !isCleanPropGlass && !isStairBalustrade) {
        if (Array.isArray(child.material)) {
          let changed = false;
          const nextMats = child.material.map((mat) => {
            const next = downgradePhysicalMaterialCached(
              mat,
              physicalToStandardCache,
              replacedPhysicalMaterials,
            );
            if (next !== mat) changed = true;
            return next;
          });
          if (changed) {
            child.material = nextMats;
          }
        } else if (!isGlass && child.material) {
          const next = downgradePhysicalMaterialCached(
            child.material,
            physicalToStandardCache,
            replacedPhysicalMaterials,
          );
          if (next !== child.material) {
            child.material = next;
          }
        }
      }

      const emissiveCat = classifyEmissiveMesh(child);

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
        // Emissive meshes NEVER cast or receive shadows; avoid double-pass transparent flames.
        child.castShadow = false;
        child.receiveShadow = false;
        for (const mat of getMaterials(child.material)) {
          if (mat.transparent) {
            mat.forceSinglePass = true;
          }
        }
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
        const isSheerTransparentStatic =
          groupName === 'Cabin_Static' &&
          getMaterials(child.material).every((m) => m.transparent);
        const castsShadow = isSheerTransparentStatic
          ? false
          : shouldMeshCastDirectionalShadow(
              child,
              groupName,
              groupObj,
              spec.castShadow,
              shadowBoundsScratch,
            );
        child.castShadow = castsShadow;
        child.receiveShadow = isSheerTransparentStatic ? false : spec.receiveShadow;
        if (isSheerTransparentStatic) {
          for (const mat of getMaterials(child.material)) {
            mat.forceSinglePass = true;
          }
        }
        if (castsShadow) {
          shadowCasterCount += 1;
        }
      }
    });
  }

  // Dispose replaced Physical material wrappers (shared textures stay live on MeshStandardMaterial).
  const physicalDowngradedCount = physicalToStandardCache.size;
  for (const oldMat of replacedPhysicalMaterials) {
    oldMat.dispose();
  }
  replacedPhysicalMaterials.clear();

  // 1-Draw-Call Instanced Blind Slats under Prop_Loft_Blinds (keeps Blind_Slat_* pivots intact for interactions.ts).
  interface BlindSlatBinding {
    readonly pivot: THREE.Object3D;
    readonly mesh: THREE.Mesh;
  }
  let blindInstanced = false;
  let blindInstancedMesh: THREE.InstancedMesh | null = null;
  let blindBindings: BlindSlatBinding[] = [];
  let blindLastRotX = new Float32Array(0);
  let blindLastPosY = new Float32Array(0);
  const blindScratchInstMat = new THREE.Matrix4();
  const blindScratchParentInv = new THREE.Matrix4();
  const blindsRoot = props.Prop_Loft_Blinds ?? null;

  if (blindsRoot && blindSlatsList.length >= 4) {
    const pairs: BlindSlatBinding[] = [];
    for (let i = 0; i < blindSlatsList.length; i += 1) {
      const pivot = blindSlatsList[i]!;
      let slatMesh: THREE.Mesh | null = null;
      if (pivot instanceof THREE.Mesh) {
        slatMesh = pivot;
      } else {
        pivot.traverse((obj) => {
          if (!slatMesh && obj instanceof THREE.Mesh) {
            slatMesh = obj;
          }
        });
      }
      if (slatMesh) {
        pairs.push({ pivot, mesh: slatMesh });
      }
    }

    if (pairs.length >= 4) {
      const canonical = pairs[Math.floor(pairs.length / 2)]!.mesh;
      const canonicalPosAttr = canonical.geometry?.getAttribute('position');
      const canonicalPosCount = canonicalPosAttr ? canonicalPosAttr.count : 0;
      const canonicalMat = !Array.isArray(canonical.material)
        ? canonical.material
        : null;

      const allCompatible =
        canonicalPosCount > 0 &&
        canonicalMat !== null &&
        pairs.every(({ mesh }) => {
          if (Array.isArray(mesh.material) || !mesh.geometry) return false;
          const posAttr = mesh.geometry.getAttribute('position');
          if (!posAttr || posAttr.count !== canonicalPosCount) return false;
          return (
            mesh.material === canonicalMat ||
            (Boolean(mesh.material.name) && mesh.material.name === canonicalMat.name)
          );
        });

      if (allCompatible && canonicalMat) {
        blindInstancedMesh = new THREE.InstancedMesh(
          canonical.geometry,
          canonicalMat,
          pairs.length,
        );
        blindInstancedMesh.name = 'Loft_Blinds_Slats_Instanced';
        blindInstancedMesh.castShadow = false;
        blindInstancedMesh.receiveShadow = true;
        blindInstancedMesh.frustumCulled = false;
        blindsRoot.add(blindInstancedMesh);

        for (let i = 0; i < pairs.length; i += 1) {
          const { mesh } = pairs[i]!;
          if (mesh.castShadow) {
            shadowCasterCount = Math.max(0, shadowCasterCount - 1);
          }
          mesh.visible = false;
          mesh.castShadow = false;
          mesh.receiveShadow = false;
        }

        blindBindings = pairs;
        blindLastRotX = new Float32Array(pairs.length);
        blindLastPosY = new Float32Array(pairs.length);
        blindLastRotX.fill(NaN);
        blindLastPosY.fill(NaN);
        blindInstanced = true;
      }
    }
  }

  const syncBlindSlats = (): void => {
    if (!blindInstancedMesh || !blindsRoot || blindBindings.length === 0) return;

    let dirty = false;
    for (let i = 0; i < blindBindings.length; i += 1) {
      const pivot = blindBindings[i]!.pivot;
      const rx = pivot.rotation.x;
      const py = pivot.position.y;
      const prevRx = blindLastRotX[i]!;
      const prevPy = blindLastPosY[i]!;
      if (
        Number.isNaN(prevRx) ||
        Math.abs(rx - prevRx) > 1e-6 ||
        Math.abs(py - prevPy) > 1e-6
      ) {
        dirty = true;
        break;
      }
    }
    if (!dirty) return;

    let computedWorldFallback = false;
    for (let i = 0; i < blindBindings.length; i += 1) {
      const { pivot, mesh } = blindBindings[i]!;
      if (pivot.parent === blindsRoot) {
        pivot.updateMatrix();
        if (mesh === pivot) {
          blindScratchInstMat.copy(pivot.matrix);
        } else if (mesh.parent === pivot) {
          mesh.updateMatrix();
          blindScratchInstMat.multiplyMatrices(pivot.matrix, mesh.matrix);
        } else {
          if (!computedWorldFallback) {
            blindsRoot.updateMatrixWorld(true);
            blindScratchParentInv.copy(blindsRoot.matrixWorld).invert();
            computedWorldFallback = true;
          }
          mesh.updateWorldMatrix(true, false);
          blindScratchInstMat.multiplyMatrices(
            blindScratchParentInv,
            mesh.matrixWorld,
          );
        }
      } else {
        if (!computedWorldFallback) {
          blindsRoot.updateMatrixWorld(true);
          blindScratchParentInv.copy(blindsRoot.matrixWorld).invert();
          computedWorldFallback = true;
        }
        mesh.updateWorldMatrix(true, false);
        blindScratchInstMat.multiplyMatrices(blindScratchParentInv, mesh.matrixWorld);
      }

      blindInstancedMesh.setMatrixAt(i, blindScratchInstMat);
      blindLastRotX[i] = pivot.rotation.x;
      blindLastPosY[i] = pivot.position.y;
    }

    blindInstancedMesh.instanceMatrix.needsUpdate = true;
  };

  if (blindInstanced) {
    syncBlindSlats();
    blindInstancedMesh?.computeBoundingBox();
    blindInstancedMesh?.computeBoundingSphere();
  }

  // Exterior Far-View Micro-Prop & Standalone CD_*/Glass/Mirror LOD Culling
  // (zero per-frame heap allocations, hysteresis: hide > 11.5m, restore < 10.6m).
  const candidateLodRoots: THREE.Object3D[] = [];
  const candidateLodSet = new Set<THREE.Object3D>();
  const pushLodCandidate = (obj: THREE.Object3D | null | undefined): void => {
    if (!obj || candidateLodSet.has(obj) || obj === root) return;
    candidateLodSet.add(obj);
    candidateLodRoots.push(obj);
  };

  for (let i = 0; i < MICRO_INTERIOR_LOD_NODE_NAMES.length; i += 1) {
    const nodeName = MICRO_INTERIOR_LOD_NODE_NAMES[i]!;
    const found =
      (props as Record<string, THREE.Object3D | undefined>)[nodeName] ??
      root.getObjectByName(nodeName);
    pushLodCandidate(found);
  }

  // Also include all standalone CD_* micro-detail nodes, reflective mirrors & small prop glassware
  // (whether individual CD_*_Glass / Deck_Lantern_Glass or merged Mat_Int_Glass_Carafe).
  for (let i = 0; i < mirrorMeshes.length; i += 1) {
    pushLodCandidate(mirrorMeshes[i]);
  }
  root.traverse((obj) => {
    const objName = obj.name || '';
    if (objName.startsWith('CD_')) {
      pushLodCandidate(obj);
      return;
    }
    if (obj instanceof THREE.Mesh && isCleanPropGlassMesh(obj)) {
      pushLodCandidate(obj);
    }
  });

  // Deduplicate so descendants of an already-registered LOD root are not toggled twice.
  const hasRegisteredLodAncestor = (node: THREE.Object3D): boolean => {
    let cur = node.parent;
    while (cur && cur !== root) {
      if (candidateLodSet.has(cur)) return true;
      cur = cur.parent;
    }
    return false;
  };

  const microInteriorRoots: THREE.Object3D[] = [];
  let microInteriorMeshCount = 0;
  for (let i = 0; i < candidateLodRoots.length; i += 1) {
    const candidate = candidateLodRoots[i]!;
    if (!hasRegisteredLodAncestor(candidate)) {
      microInteriorRoots.push(candidate);
    }
  }

  const countedLodMeshes = new Set<THREE.Mesh>();
  for (let i = 0; i < microInteriorRoots.length; i += 1) {
    microInteriorRoots[i]!.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.visible && !countedLodMeshes.has(obj)) {
        countedLodMeshes.add(obj);
        microInteriorMeshCount += 1;
      }
    });
  }

  let lodMicroCulled = false;
  let lodCulledCount = 0;

  const setMicroInteriorCulled = (cull: boolean): void => {
    if (cull === lodMicroCulled) return;
    lodMicroCulled = cull;
    const nextVisible = !cull;
    for (let i = 0; i < microInteriorRoots.length; i += 1) {
      microInteriorRoots[i]!.visible = nextVisible;
    }
    lodCulledCount = cull ? microInteriorMeshCount : 0;
  };

  const updateLod = (
    viewMode: 'isometric' | 'cutaway' | 'interior',
    cameraDistance: number,
    inspectingProp: PropNodeName | null,
  ): number => {
    if (viewMode !== 'isometric' || inspectingProp !== null) {
      setMicroInteriorCulled(false);
      return lodCulledCount;
    }
    if (!lodMicroCulled && cameraDistance > LOD_HIDE_DISTANCE) {
      setMicroInteriorCulled(true);
    } else if (lodMicroCulled && cameraDistance < LOD_SHOW_DISTANCE) {
      setMicroInteriorCulled(false);
    }
    return lodCulledCount;
  };

  const getLodCulledCount = (): number => lodCulledCount;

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

    blindInstancedMesh?.dispose();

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
    shadowCasterCount,
    assetVariant,
    lightmapVariant,
    physicalDowngradedCount,
    blindInstanced,
    updateLod,
    getLodCulledCount,
    syncBlindSlats,
    dispose,
  };
}
