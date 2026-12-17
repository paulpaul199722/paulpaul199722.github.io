/**
 * Japandi Open-World Exploration Spatial Contract & Game Content — Single Source of Truth.
 *
 * Strictly mirrors `home-src/blender/japan_layout.json` 1:1 for the expanded
 * 36m × 34m Kyoto / Arashiyama Japanese Sanctuary surrounding the 16m × 15m
 * Modern Nordic Dark-Timber & Glass Cabin (`/home/`).
 *
 * Coordinate convention: glTF / Three.js right-handed +Y Up, +X Right, +Z Front (meters).
 * Blender `bpy` scripts map Three.js `(x, y, z) -> (x, -z, y)` and export with `export_yup=True`.
 */

import {
  COORDINATE_SYSTEM,
  threeToBlenderPoint,
  type BoundsXZSpec,
  type Box3Spec,
  type CoordinateSystemSpec,
  type PortalLinkSpec,
  type PropInspectPoseSpec,
  type Vec2Tuple,
  type Vec3Tuple,
} from './cabinContract';
import type { CinemaChapterId } from '../state/cabinStore';

export { COORDINATE_SYSTEM, threeToBlenderPoint };
export type {
  BoundsXZSpec,
  Box3Spec,
  CoordinateSystemSpec,
  PortalLinkSpec,
  PropInspectPoseSpec,
  Vec2Tuple,
  Vec3Tuple,
};

export type SanctuaryPoiId =
  | 'nordic_cabin'
  | 'torii'
  | 'vending'
  | 'tea_pavilion'
  | 'shishi_koi'
  | 'inari_shrine'
  | 'onsen';

export type SanctuaryPoiNodeName =
  | 'POI_00_Nordic_Cabin'
  | 'POI_01_Torii'
  | 'POI_02_Vending'
  | 'POI_03_Tea_Pavilion'
  | 'POI_04_Shishi_Koi'
  | 'POI_05_Inari_Shrine'
  | 'POI_06_Onsen';

export type SanctuaryPoiReactionType =
  | 'cabin_cutaway_hearth'
  | 'lantern_wave'
  | 'vending_dispense'
  | 'furin_chime'
  | 'shishi_clack'
  | 'suzu_omikuji'
  | 'onsen_steam';

export interface SanctuaryPoiSpec {
  readonly id: SanctuaryPoiId;
  readonly blenderNodeName: SanctuaryPoiNodeName;
  readonly center: Vec3Tuple;
  readonly halfExtents: Vec3Tuple;
  readonly focusCamPos: Vec3Tuple;
  readonly focusTarget: Vec3Tuple;
  readonly focusFov: number;
  readonly chapterId: CinemaChapterId;
  readonly reactionType: SanctuaryPoiReactionType;
  readonly accentHex: string;
  readonly portals?: readonly PortalLinkSpec[];
}

export type TimePhaseStopKey = 'blue_hour' | 'midnight' | 'dawn' | 'dusk';

export interface TimePhaseStopSpec {
  readonly key: TimePhaseStopKey;
  readonly phase: number;
  readonly zh: string;
  readonly en: string;
}

export type JapanZoneId =
  | 'torii_plaza'
  | 'zen_garden'
  | 'inari_shrine'
  | 'onsen_grove';

export type JapanPropNodeName =
  | 'Prop_Torii_Gate'
  | 'Prop_Vending_Machine'
  | 'Prop_Jizo_Shrine'
  | 'Prop_Tea_Pavilion'
  | 'Prop_Shishi_Odoshi'
  | 'Prop_Inari_Shrine'
  | 'Prop_Ema_Board'
  | 'Prop_Onsen_Pool';

export type GoshuinStampId =
  | 'stamp_torii'
  | 'stamp_vending'
  | 'stamp_jizo'
  | 'stamp_tea'
  | 'stamp_zen'
  | 'stamp_shrine'
  | 'stamp_ema'
  | 'stamp_onsen';

export type JapanStructuralGroupName =
  | 'Japan_Static'
  | 'Japan_Foliage'
  | 'Japan_Emissive'
  | 'Japan_Water'
  | 'Japan_Dynamic'
  | 'Col_Japan_Floors'
  | 'Col_Japan_Blockers';

export type JapanPropActionType =
  | 'toggle_lanterns_bow'
  | 'dispense_drink'
  | 'offer_jizo_blessing'
  | 'whisk_matcha'
  | 'clack_shishi_odoshi'
  | 'ring_bell_omikuji'
  | 'hang_ema'
  | 'soak_onsen';

export type JapanSfxKind =
  | 'suzu_bell'
  | 'shishi_clack'
  | 'vending_clunk'
  | 'crane_collect'
  | 'stamp_hanko'
  | 'matcha_whisk'
  | 'onsen_splash'
  | 'hop'
  | 'matsuri_fanfare';

export type JapanLanternGlowKind =
  | 'torii_kasuga'
  | 'path_yukimi'
  | 'vending'
  | 'chochin'
  | 'shrine_lantern'
  | 'jizo_lantern';

export type OmikujiRankZh = '大吉' | '中吉' | '小吉' | '吉';

export type VendingDrinkTemp = 'hot' | 'cold';

export interface JapanEstateBoundsSpec {
  readonly innerCabinCutoutXZ: BoundsXZSpec;
  readonly blenderPlinthCutoutXZ: BoundsXZSpec;
  readonly outerEstateBoundsXZ: BoundsXZSpec & {
    readonly width: number;
    readonly depth: number;
  };
  readonly plinthBox: Box3Spec;
  readonly groundTopY: number;
  readonly plinthBottomY: number;
  readonly expandedWalkBoundsXZ: BoundsXZSpec;
}

export interface JapanStructuralGroupSpec {
  readonly nodeName: JapanStructuralGroupName;
  readonly purpose: string;
  readonly castShadow: boolean;
  readonly receiveShadow: boolean;
  readonly visibleInRuntime: boolean;
}

export interface JapanZoneSpec {
  readonly id: JapanZoneId;
  readonly labelZh: string;
  readonly labelEn: string;
  readonly shortLabelZh: string;
  readonly shortLabelEn: string;
  readonly taglineZh: string;
  readonly taglineEn: string;
  readonly accentHex: string;
  readonly boundsXZ: BoundsXZSpec;
  readonly box3: Box3Spec;
  readonly spawnPosition: Vec3Tuple;
  readonly spawnLookTarget: Vec3Tuple;
  readonly cameraPos: Vec3Tuple;
  readonly cameraTarget: Vec3Tuple;
  readonly cameraFov: number;
  readonly propNames: readonly JapanPropNodeName[];
  readonly stampIds: readonly GoshuinStampId[];
  readonly craneIndices: readonly number[];
}

export interface JapanPropSpec {
  readonly nodeName: JapanPropNodeName;
  readonly zoneId: JapanZoneId;
  readonly position: Vec3Tuple;
  readonly rotationYDeg: number;
  readonly interactionRadius: number;
  readonly stampId: GoshuinStampId;
  readonly actionType: JapanPropActionType;
  readonly sfxKind: JapanSfxKind;
  readonly animatedChildNode: string | null;
  readonly labelZh: string;
  readonly labelEn: string;
  readonly verbZh: string;
  readonly verbEn: string;
  readonly promptZh: string;
  readonly promptEn: string;
  readonly inspectPose: PropInspectPoseSpec;
}

export interface CollectibleCraneSpec {
  readonly index: number;
  readonly nodeName: string;
  readonly zoneId: JapanZoneId;
  readonly position: Vec3Tuple;
  readonly collectRadius: number;
  readonly titleZh: string;
  readonly titleEn: string;
  readonly hintZh: string;
  readonly hintEn: string;
}

export interface JapanLanternGlowSpec {
  readonly id: string;
  readonly kind: JapanLanternGlowKind;
  readonly zoneId: JapanZoneId;
  readonly position: Vec3Tuple;
  readonly poolY: number;
  readonly haloRadius: number;
  readonly poolRadius: number;
  readonly colorHex: string;
  readonly intensity: number;
  readonly emissiveNodeHint?: string;
}

export interface KoiFishSpec {
  readonly index: number;
  readonly nodeName: string;
  readonly varietyZh: string;
  readonly varietyEn: string;
  readonly bodyHex: string;
  readonly accentHex: string;
  readonly orbitPhaseRad: number;
  readonly orbitRadiusScale: number;
  readonly angularSpeedRadPerSec: number;
  readonly yOffset: number;
}

export interface KoiPondSpec {
  readonly waterMeshName: 'Japan_Koi_Pond_Water';
  readonly center: Vec3Tuple;
  readonly rx: number;
  readonly rz: number;
  readonly boundsXZ: BoundsXZSpec;
  readonly waterY: number;
  readonly basinFloorY: number;
  readonly stoneRimY: number;
  readonly lilyPadCount: number;
  readonly lotusBlossomCount: number;
  readonly koiFish: readonly KoiFishSpec[];
}

export interface OnsenPoolSpec {
  readonly waterMeshName: 'Japan_Onsen_Water';
  readonly propNodeName: 'Prop_Onsen_Pool';
  readonly center: Vec3Tuple;
  readonly width: number;
  readonly depth: number;
  readonly waterY: number;
  readonly steamOrigin: Vec3Tuple;
  readonly yuzuCount: number;
  readonly emissiveGlowNode: 'Emissive_JP_Onsen_Glow';
}

export interface JapanTerrainFeaturesSpec {
  readonly thresholds: readonly {
    readonly id: string;
    readonly position: Vec3Tuple;
    readonly direction: '+Z' | '+X' | '-X';
    readonly width: number;
  }[];
  readonly taikoBashiBridge: {
    readonly nodeName: 'Japan_Arch_Bridge';
    readonly xRange: readonly [number, number];
    readonly centerZ: number;
    readonly width: number;
    readonly crestY: number;
    readonly eastLandingY: number;
  };
  readonly karesansuiZenGarden: {
    readonly boundsXZ: BoundsXZSpec;
    readonly surfaceY: number;
    readonly iwakuraStoneCount: number;
  };
  readonly inariShrineTerrace: {
    readonly boundsXZ: BoundsXZSpec;
    readonly topY: number;
    readonly stairsBoundsXZ: BoundsXZSpec;
    readonly stairsStartY: number;
    readonly stairsEndY: number;
    readonly senbonToriiPositions: readonly Vec3Tuple[];
  };
  readonly bambooGrove: {
    readonly boundsXZ: BoundsXZSpec;
    readonly clearPathXRange: readonly [number, number];
    readonly culmCount: number;
  };
  readonly weepingSakuraTrees: readonly {
    readonly id: string;
    readonly position: Vec3Tuple;
    readonly zoneId: JapanZoneId;
  }[];
  readonly perimeterTrees: readonly {
    readonly id: string;
    readonly species: 'momiji' | 'black_pine';
    readonly position: Vec3Tuple;
  }[];
}

export interface GoshuinStampSpec {
  readonly id: GoshuinStampId;
  readonly propName: JapanPropNodeName;
  readonly zoneId: JapanZoneId;
  readonly kanji: string;
  readonly sealCalligraphy: string;
  readonly vermilionHex: string;
  readonly titleZh: string;
  readonly titleEn: string;
  readonly loreZh: string;
  readonly loreEn: string;
}

export interface OmikujiFortune {
  readonly id: string;
  readonly number: number;
  readonly slipLabelZh: string;
  readonly slipLabelEn: string;
  readonly rankZh: OmikujiRankZh;
  readonly rankEn: string;
  readonly rankRomaji: string;
  readonly accentHex: string;
  readonly poemZh: string;
  readonly poemEn: string;
  readonly meaningZh: string;
  readonly meaningEn: string;
  readonly luckySpotZh: string;
  readonly luckySpotEn: string;
  readonly luckyItemZh: string;
  readonly luckyItemEn: string;
  readonly travelTipZh: string;
  readonly travelTipEn: string;
}

export interface VendingDrink {
  readonly id: string;
  readonly nameZh: string;
  readonly nameEn: string;
  readonly temp: VendingDrinkTemp;
  readonly priceYen: number;
  readonly icon: string;
  readonly canHex: string;
  readonly accentHex: string;
  readonly noteZh: string;
  readonly noteEn: string;
}

export interface JapanCameraPresetsSpec {
  readonly estateOverview: {
    readonly position: Vec3Tuple;
    readonly target: Vec3Tuple;
    readonly fov: number;
    readonly minDistance: number;
    readonly maxDistance: number;
  };
  readonly titleHero: {
    readonly position: Vec3Tuple;
    readonly target: Vec3Tuple;
    readonly fov: number;
  };
  readonly initialWalkSpawn: {
    readonly position: Vec3Tuple;
    readonly lookTarget: Vec3Tuple;
    readonly floorY: number;
  };
}

export interface JapanWalkConstraintsSpec {
  readonly expandedWalkBoundsXZ: BoundsXZSpec;
  readonly craneAutoCollectRadius: number;
  readonly defaultPropInteractRadius: number;
  readonly hopImpulseHeight: number;
  readonly hopDurationMs: number;
}

export interface JapanMinimapSpec {
  readonly worldBoundsXZ: BoundsXZSpec & {
    readonly width: number;
    readonly depth: number;
  };
  readonly innerCabinBoundsXZ: BoundsXZSpec;
  readonly zonePolygons: Readonly<Record<JapanZoneId, readonly Vec2Tuple[]>>;
  readonly steppingStoneLoop: readonly Vec2Tuple[];
}

export interface JapanWorldLayoutContract {
  readonly schemaVersion: string;
  readonly project: string;
  readonly routeBase: '/home/';
  readonly coordinateSystem: CoordinateSystemSpec;
  readonly estateBounds: JapanEstateBoundsSpec;
  readonly structuralGroups: Readonly<
    Record<JapanStructuralGroupName, JapanStructuralGroupSpec>
  >;
  readonly zones: readonly JapanZoneSpec[];
  readonly props: readonly JapanPropSpec[];
  readonly collectibleCranes: readonly CollectibleCraneSpec[];
  readonly lanternGlows: readonly JapanLanternGlowSpec[];
  readonly waterFeatures: {
    readonly koiPond: KoiPondSpec;
    readonly onsenPool: OnsenPoolSpec;
  };
  readonly terrainFeatures: JapanTerrainFeaturesSpec;
  readonly goshuinStamps: readonly GoshuinStampSpec[];
  readonly cameraPresets: JapanCameraPresetsSpec;
  readonly walkConstraints: JapanWalkConstraintsSpec;
  readonly minimap: JapanMinimapSpec;
}

export const JAPAN_ESTATE_BOUNDS: JapanEstateBoundsSpec = {
  innerCabinCutoutXZ: {
    minX: -8.05,
    maxX: 8.05,
    minZ: -7.55,
    maxZ: 7.55,
  },
  blenderPlinthCutoutXZ: {
    minX: -8.02,
    maxX: 8.02,
    minZ: -7.52,
    maxZ: 7.52,
  },
  outerEstateBoundsXZ: {
    minX: -18.0,
    maxX: 18.0,
    minZ: -17.0,
    maxZ: 17.0,
    width: 36.0,
    depth: 34.0,
  },
  plinthBox: {
    min: [-18.0, -0.95, -17.0],
    max: [18.0, 0.0, 17.0],
  },
  groundTopY: 0.0,
  plinthBottomY: -0.95,
  expandedWalkBoundsXZ: {
    minX: -17.3,
    maxX: 17.3,
    minZ: -16.3,
    maxZ: 16.3,
  },
};

export const JAPAN_STRUCTURAL_GROUPS: Readonly<
  Record<JapanStructuralGroupName, JapanStructuralGroupSpec>
> = {
  Japan_Static: {
    nodeName: 'Japan_Static',
    purpose:
      'Outer 36m×34m beveled sanctuary plinth (with central cabin cutout), tobi-ishi stepping stones, Karesansui raked gravel bed, Koi pond basin, Taiko-bashi bridge, Inari terrace/stairs, perimeter boulders, and static landmark structures.',
    castShadow: true,
    receiveShadow: true,
    visibleInRuntime: true,
  },
  Japan_Foliage: {
    nodeName: 'Japan_Foliage',
    purpose:
      'Arashiyama Moso bamboo grove, weeping sakura canopies, Japanese maple (momiji), and perimeter black pines with shared RGBA alpha-card botanical atlas.',
    castShadow: true,
    receiveShadow: true,
    visibleInRuntime: true,
  },
  Japan_Emissive: {
    nodeName: 'Japan_Emissive',
    purpose:
      'Warm 2300K stone lantern fire-boxes, tea pavilion washi chochin, retro vending display panel, and submerged onsen rock glow meshes.',
    castShadow: false,
    receiveShadow: false,
    visibleInRuntime: true,
  },
  Japan_Water: {
    nodeName: 'Japan_Water',
    purpose:
      'UV0-mapped water surfaces for Japan_Koi_Pond_Water and Japan_Onsen_Water driven by custom 1-draw-call reflective/geothermal ShaderMaterials.',
    castShadow: false,
    receiveShadow: false,
    visibleInRuntime: true,
  },
  Japan_Dynamic: {
    nodeName: 'Japan_Dynamic',
    purpose:
      'Runtime-animated world meshes: 5 swimming Koi_Fish_0..4 and 8 hovering golden Collectible_Crane_0..7 origami cranes.',
    castShadow: false,
    receiveShadow: true,
    visibleInRuntime: true,
  },
  Col_Japan_Floors: {
    nodeName: 'Col_Japan_Floors',
    purpose:
      'Invisible smooth walkable collision surfaces for outer sanctuary ground, Taiko-bashi arched bridge ramp, tea pavilion engawa, Inari stone stairs, shrine terrace, and onsen deck.',
    castShadow: false,
    receiveShadow: false,
    visibleInRuntime: false,
  },
  Col_Japan_Blockers: {
    nodeName: 'Col_Japan_Blockers',
    purpose:
      'Invisible low-poly collider boxes for perimeter cliff walls, koi pond/onsen rims, bridge railings, shrine retaining walls, landmark solid bases, and major boulders/trunks.',
    castShadow: false,
    receiveShadow: false,
    visibleInRuntime: false,
  },
};

export const JAPAN_ZONES: readonly JapanZoneSpec[] = [
  {
    id: 'torii_plaza',
    labelZh: '朱紅鳥居與深夜自販機廣場',
    labelEn: 'Torii Plaza & Jihanki',
    shortLabelZh: '鳥居廣場',
    shortLabelEn: 'Torii Plaza',
    taglineZh: '穿過朱紅明神鳥居，在暖光石燈籠與深夜自販機之間展開京都散步',
    taglineEn:
      'Pass beneath the vermilion Myōjin Torii between glowing lanterns and a midnight jihanki.',
    accentHex: '#c93b2b',
    boundsXZ: { minX: -15.0, maxX: 6.0, minZ: 8.0, maxZ: 16.5 },
    box3: { min: [-15.0, 0.0, 8.0], max: [6.0, 6.0, 16.5] },
    spawnPosition: [-4.2, 0.0, 15.0],
    spawnLookTarget: [-4.2, 1.8, 10.5],
    cameraPos: [-3.2, 6.8, 22.4],
    cameraTarget: [-3.8, 1.6, 11.4],
    cameraFov: 38,
    propNames: ['Prop_Torii_Gate', 'Prop_Vending_Machine', 'Prop_Jizo_Shrine'],
    stampIds: ['stamp_torii', 'stamp_vending', 'stamp_jizo'],
    craneIndices: [0, 1, 2],
  },
  {
    id: 'zen_garden',
    labelZh: '錦鯉拱橋・茶室與枯山水',
    labelEn: 'Koi Pond, Tea Pavilion & Zen Garden',
    shortLabelZh: '枯山水茶庭',
    shortLabelEn: 'Zen Garden',
    taglineZh: '踏過朱紅太鼓拱橋，聽鹿威竹筒清脆敲石，細味一碗現刷宇治抹茶',
    taglineEn:
      'Cross the arched Taiko-bashi over swimming koi to whisk Uji matcha beside raked gravel.',
    accentHex: '#7ca86e',
    boundsXZ: { minX: 8.2, maxX: 17.0, minZ: -5.4, maxZ: 11.5 },
    box3: { min: [8.2, -0.55, -5.4], max: [17.0, 5.5, 11.5] },
    spawnPosition: [9.0, 0.0, 4.8],
    spawnLookTarget: [13.4, 1.4, 5.2],
    cameraPos: [22.2, 7.2, 8.4],
    cameraTarget: [12.4, 1.0, 2.4],
    cameraFov: 38,
    propNames: ['Prop_Tea_Pavilion', 'Prop_Shishi_Odoshi'],
    stampIds: ['stamp_tea', 'stamp_zen'],
    craneIndices: [3, 4],
  },
  {
    id: 'inari_shrine',
    labelZh: '稻荷神社與繪馬祈願所',
    labelEn: 'Inari Shrine & Ema Terrace',
    shortLabelZh: '稻荷神社',
    shortLabelEn: 'Inari Shrine',
    taglineZh: '沿千本小鳥居拾級而上，搖響本坪鈴抽御神籤，掛上你的日本旅途心願',
    taglineEn:
      'Climb the miniature Senbon Torii steps to ring the brass Suzu bell, draw a fortune, and hang an Ema.',
    accentHex: '#d98b38',
    boundsXZ: { minX: 6.4, maxX: 16.6, minZ: -16.2, maxZ: -6.4 },
    box3: { min: [6.4, 0.0, -16.2], max: [16.6, 5.8, -6.4] },
    spawnPosition: [12.2, 0.6, -8.8],
    spawnLookTarget: [12.2, 2.0, -12.4],
    cameraPos: [18.8, 7.6, -4.6],
    cameraTarget: [11.6, 1.6, -11.8],
    cameraFov: 38,
    propNames: ['Prop_Inari_Shrine', 'Prop_Ema_Board'],
    stampIds: ['stamp_shrine', 'stamp_ema'],
    craneIndices: [5],
  },
  {
    id: 'onsen_grove',
    labelZh: '嵐山竹林與露天柚子秘湯',
    labelEn: 'Bamboo Grove & Yuzu Onsen',
    shortLabelZh: '竹林秘湯',
    shortLabelEn: 'Onsen Grove',
    taglineZh: '漫步翠綠嵐山孟宗竹林，走入熱氣氤氳、柚香撲鼻的火山岩露天秘湯',
    taglineEn:
      'Wander through emerald Arashiyama Moso bamboo to a steaming volcanic-rock Yuzu hot spring.',
    accentHex: '#5ec7be',
    boundsXZ: { minX: -17.0, maxX: -8.2, minZ: -16.0, maxZ: 5.0 },
    box3: { min: [-17.0, 0.0, -16.0], max: [-8.2, 7.5, 5.0] },
    spawnPosition: [-11.0, 0.0, -7.2],
    spawnLookTarget: [-12.6, 1.0, -10.8],
    cameraPos: [-20.8, 7.4, -4.8],
    cameraTarget: [-12.4, 1.0, -9.2],
    cameraFov: 38,
    propNames: ['Prop_Onsen_Pool'],
    stampIds: ['stamp_onsen'],
    craneIndices: [6, 7],
  },
];

export const JAPAN_ZONES_BY_ID: Readonly<Record<JapanZoneId, JapanZoneSpec>> = {
  torii_plaza: JAPAN_ZONES[0]!,
  zen_garden: JAPAN_ZONES[1]!,
  inari_shrine: JAPAN_ZONES[2]!,
  onsen_grove: JAPAN_ZONES[3]!,
};

export const JAPAN_PROPS: readonly JapanPropSpec[] = [
  {
    nodeName: 'Prop_Torii_Gate',
    zoneId: 'torii_plaza',
    position: [-4.2, 0.0, 12.2],
    rotationYDeg: 0,
    interactionRadius: 3.4,
    stampId: 'stamp_torii',
    actionType: 'toggle_lanterns_bow',
    sfxKind: 'stamp_hanko',
    animatedChildNode: null,
    labelZh: '朱紅明神鳥居',
    labelEn: 'Vermilion Myōjin Torii',
    verbZh: '行禮並點亮參道石燈籠',
    verbEn: 'Light sanctuary stone lanterns & bow',
    promptZh: '行禮・點亮參道石燈籠',
    promptEn: 'Bow & Light Lanterns',
    inspectPose: {
      inspectCameraPos: [-4.2, 2.35, 16.4],
      inspectCameraTarget: [-4.2, 2.05, 12.2],
      fov: 46,
    },
  },
  {
    nodeName: 'Prop_Vending_Machine',
    zoneId: 'torii_plaza',
    position: [3.4, 0.0, 10.6],
    rotationYDeg: -28,
    interactionRadius: 2.6,
    stampId: 'stamp_vending',
    actionType: 'dispense_drink',
    sfxKind: 'vending_clunk',
    animatedChildNode: null,
    labelZh: '深夜復古自販機',
    labelEn: 'Midnight Retro Jihanki',
    verbZh: '投幣買一罐隨機日本熱飲／凍飲',
    verbEn: 'Dispense random Japanese hot/cold drink',
    promptZh: '投幣買日本飲品',
    promptEn: 'Dispense Drink',
    inspectPose: {
      inspectCameraPos: [2.1, 1.35, 13.0],
      inspectCameraTarget: [3.4, 1.05, 10.6],
      fov: 42,
    },
  },
  {
    nodeName: 'Prop_Jizo_Shrine',
    zoneId: 'torii_plaza',
    position: [-11.8, 0.0, 10.2],
    rotationYDeg: 35,
    interactionRadius: 2.7,
    stampId: 'stamp_jizo',
    actionType: 'offer_jizo_blessing',
    sfxKind: 'stamp_hanko',
    animatedChildNode: null,
    labelZh: '旅人地藏小祠',
    labelEn: 'Traveler Jizo Shrine',
    verbZh: '獻上山茶花並領取旅途平安祝福',
    verbEn: 'Offer flowers & receive traveler blessing',
    promptZh: '獻花祈福',
    promptEn: 'Offer Flowers & Bless',
    inspectPose: {
      inspectCameraPos: [-9.8, 1.35, 12.2],
      inspectCameraTarget: [-11.8, 0.75, 10.2],
      fov: 42,
    },
  },
  {
    nodeName: 'Prop_Tea_Pavilion',
    zoneId: 'zen_garden',
    position: [13.4, 0.0, 5.2],
    rotationYDeg: -90,
    interactionRadius: 3.2,
    stampId: 'stamp_tea',
    actionType: 'whisk_matcha',
    sfxKind: 'matcha_whisk',
    animatedChildNode: null,
    labelZh: '臨池宇治茶亭',
    labelEn: 'Engawa Tea Pavilion',
    verbZh: '以竹筅手刷一碗濃郁宇治抹茶',
    verbEn: 'Whisk Uji Matcha tea ceremony',
    promptZh: '手刷宇治抹茶',
    promptEn: 'Whisk Uji Matcha',
    inspectPose: {
      inspectCameraPos: [10.4, 1.75, 5.2],
      inspectCameraTarget: [13.4, 1.15, 5.2],
      fov: 44,
    },
  },
  {
    nodeName: 'Prop_Shishi_Odoshi',
    zoneId: 'zen_garden',
    position: [12.0, 0.0, -2.4],
    rotationYDeg: 0,
    interactionRadius: 2.6,
    stampId: 'stamp_zen',
    actionType: 'clack_shishi_odoshi',
    sfxKind: 'shishi_clack',
    animatedChildNode: 'Shishi_Arm_Pivot',
    labelZh: '枯山水鹿威竹筒',
    labelEn: 'Shishi-Odoshi Bamboo Fountain',
    verbZh: '輕撥竹筒，聆聽清脆「咔噠」敲石聲',
    verbEn: 'Tip & clack bamboo deer-scarer fountain',
    promptZh: '撥動鹿威竹筒',
    promptEn: 'Clack Bamboo Fountain',
    inspectPose: {
      inspectCameraPos: [9.8, 1.35, -0.8],
      inspectCameraTarget: [12.0, 0.55, -2.4],
      fov: 40,
    },
  },
  {
    nodeName: 'Prop_Inari_Shrine',
    zoneId: 'inari_shrine',
    position: [12.2, 0.6, -12.4],
    rotationYDeg: 0,
    interactionRadius: 3.3,
    stampId: 'stamp_shrine',
    actionType: 'ring_bell_omikuji',
    sfxKind: 'suzu_bell',
    animatedChildNode: 'Shrine_Suzu_Pivot',
    labelZh: '稻荷神社本殿',
    labelEn: 'Inari Fox Shrine',
    verbZh: '搖響黃銅本坪鈴並抽取日本御神籤',
    verbEn: 'Ring brass Suzu bell & draw Japanese Omikuji fortune slip',
    promptZh: '搖鈴抽御神籤',
    promptEn: 'Ring Bell & Draw Omikuji',
    inspectPose: {
      inspectCameraPos: [12.2, 2.45, -8.5],
      inspectCameraTarget: [12.2, 1.95, -12.4],
      fov: 44,
    },
  },
  {
    nodeName: 'Prop_Ema_Board',
    zoneId: 'inari_shrine',
    position: [8.6, 0.6, -10.8],
    rotationYDeg: 28,
    interactionRadius: 2.7,
    stampId: 'stamp_ema',
    actionType: 'hang_ema',
    sfxKind: 'stamp_hanko',
    animatedChildNode: null,
    labelZh: '祈願繪馬架',
    labelEn: 'Ema Wooden Prayer Rack',
    verbZh: '寫下並掛上一塊日本旅途心願繪馬',
    verbEn: 'Hang a Japan trip wish Ema wooden plaque',
    promptZh: '掛上祈願繪馬',
    promptEn: 'Hang Wish Ema',
    inspectPose: {
      inspectCameraPos: [10.6, 1.95, -9.2],
      inspectCameraTarget: [8.6, 1.45, -10.8],
      fov: 42,
    },
  },
  {
    nodeName: 'Prop_Onsen_Pool',
    zoneId: 'onsen_grove',
    position: [-12.6, 0.0, -10.8],
    rotationYDeg: 0,
    interactionRadius: 3.4,
    stampId: 'stamp_onsen',
    actionType: 'soak_onsen',
    sfxKind: 'onsen_splash',
    animatedChildNode: null,
    labelZh: '露天柚子秘湯',
    labelEn: 'Yuzu Rotenburo Hot Spring',
    verbZh: '泡進暖霧繚繞的露天柚子溫泉放鬆身心',
    verbEn: 'Soak in steaming Yuzu Rotenburo hot spring',
    promptZh: '泡露天柚子秘湯',
    promptEn: 'Soak in Yuzu Onsen',
    inspectPose: {
      inspectCameraPos: [-9.8, 2.35, -7.4],
      inspectCameraTarget: [-12.6, 0.55, -10.8],
      fov: 46,
    },
  },
];

export const JAPAN_PROPS_BY_NAME: Readonly<
  Record<JapanPropNodeName, JapanPropSpec>
> = {
  Prop_Torii_Gate: JAPAN_PROPS[0]!,
  Prop_Vending_Machine: JAPAN_PROPS[1]!,
  Prop_Jizo_Shrine: JAPAN_PROPS[2]!,
  Prop_Tea_Pavilion: JAPAN_PROPS[3]!,
  Prop_Shishi_Odoshi: JAPAN_PROPS[4]!,
  Prop_Inari_Shrine: JAPAN_PROPS[5]!,
  Prop_Ema_Board: JAPAN_PROPS[6]!,
  Prop_Onsen_Pool: JAPAN_PROPS[7]!,
};

export const COLLECTIBLE_CRANES: readonly CollectibleCraneSpec[] = [
  {
    index: 0,
    nodeName: 'Collectible_Crane_0',
    zoneId: 'torii_plaza',
    position: [-4.2, 1.25, 14.4],
    collectRadius: 1.7,
    titleZh: '初遇之鶴',
    titleEn: 'Crane of First Steps',
    hintZh: '停駐在朱紅明神鳥居正前方的參道入口',
    hintEn: 'Hovering right before the Vermilion Myōjin Torii gate',
  },
  {
    index: 1,
    nodeName: 'Collectible_Crane_1',
    zoneId: 'torii_plaza',
    position: [4.6, 1.25, 12.0],
    collectRadius: 1.7,
    titleZh: '深夜霓虹鶴',
    titleEn: 'Midnight Jihanki Crane',
    hintZh: '在溫暖發光的復古自販機身旁翩然盤旋',
    hintEn: 'Orbiting beside the softly glowing retro vending machine',
  },
  {
    index: 2,
    nodeName: 'Collectible_Crane_2',
    zoneId: 'torii_plaza',
    position: [-10.8, 1.25, 11.4],
    collectRadius: 1.7,
    titleZh: '垂櫻守望鶴',
    titleEn: 'Weeping Sakura Crane',
    hintZh: '飄浮於西南角垂櫻花枝與地藏小祠之間',
    hintEn: 'Drifting beneath the weeping sakura near the Jizo shrine',
  },
  {
    index: 3,
    nodeName: 'Collectible_Crane_3',
    zoneId: 'zen_garden',
    position: [10.1, 1.85, 4.8],
    collectRadius: 1.75,
    titleZh: '拱橋錦鯉鶴',
    titleEn: 'Taiko-Bashi Bridge Crane',
    hintZh: '高懸在錦鯉池朱紅拱橋最頂端',
    hintEn: 'Poised above the crest of the arched Taiko-bashi footbridge',
  },
  {
    index: 4,
    nodeName: 'Collectible_Crane_4',
    zoneId: 'zen_garden',
    position: [13.2, 1.35, -3.4],
    collectRadius: 1.7,
    titleZh: '枯山白砂鶴',
    titleEn: 'Karesansui Gravel Crane',
    hintZh: '靜靜懸浮於白川枯山水砂紋與鹿威之側',
    hintEn: 'Floating gently above the raked Shirakawa zen gravel waves',
  },
  {
    index: 5,
    nodeName: 'Collectible_Crane_5',
    zoneId: 'inari_shrine',
    position: [14.8, 1.85, -13.6],
    collectRadius: 1.75,
    titleZh: '稻荷雲頂鶴',
    titleEn: 'Inari Terrace Crane',
    hintZh: '藏身於稻荷神社本殿東北側高台後緣',
    hintEn: 'Perched behind the elevated Inari Fox Shrine sanctuary',
  },
  {
    index: 6,
    nodeName: 'Collectible_Crane_6',
    zoneId: 'onsen_grove',
    position: [-12.2, 1.25, -1.8],
    collectRadius: 1.7,
    titleZh: '嵐山竹影鶴',
    titleEn: 'Arashiyama Bamboo Crane',
    hintZh: '穿行於翠綠孟宗竹林的石板小徑中央',
    hintEn: 'Gliding down the central stone footpath through the Moso bamboo grove',
  },
  {
    index: 7,
    nodeName: 'Collectible_Crane_7',
    zoneId: 'onsen_grove',
    position: [-14.2, 1.35, -12.6],
    collectRadius: 1.7,
    titleZh: '柚霧秘湯鶴',
    titleEn: 'Yuzu Steam Crane',
    hintZh: '在露天柚子秘湯的暖白蒸汽中閃爍金光',
    hintEn: 'Shimmering inside the warm mist above the Yuzu Rotenburo',
  },
];

export const JAPAN_LANTERN_GLOWS: readonly JapanLanternGlowSpec[] = [
  {
    id: 'Torii_Kasuga_L',
    kind: 'torii_kasuga',
    zoneId: 'torii_plaza',
    position: [-6.4, 1.45, 12.8],
    poolY: 0.02,
    haloRadius: 0.88,
    poolRadius: 1.95,
    colorHex: '#ffb65c',
    intensity: 1.05,
    emissiveNodeHint: 'Emissive_JP_Lantern_Torii_L',
  },
  {
    id: 'Torii_Kasuga_R',
    kind: 'torii_kasuga',
    zoneId: 'torii_plaza',
    position: [-2.0, 1.45, 12.8],
    poolY: 0.02,
    haloRadius: 0.88,
    poolRadius: 1.95,
    colorHex: '#ffb65c',
    intensity: 1.05,
    emissiveNodeHint: 'Emissive_JP_Lantern_Torii_R',
  },
  {
    id: 'Path_Yukimi_01',
    kind: 'path_yukimi',
    zoneId: 'torii_plaza',
    position: [-1.2, 1.05, 9.4],
    poolY: 0.02,
    haloRadius: 0.68,
    poolRadius: 1.55,
    colorHex: '#ffb459',
    intensity: 0.88,
    emissiveNodeHint: 'Emissive_JP_Lantern_Path_01',
  },
  {
    id: 'Path_Yukimi_02',
    kind: 'path_yukimi',
    zoneId: 'torii_plaza',
    position: [6.4, 1.05, 8.8],
    poolY: 0.02,
    haloRadius: 0.68,
    poolRadius: 1.55,
    colorHex: '#ffb459',
    intensity: 0.88,
    emissiveNodeHint: 'Emissive_JP_Lantern_Path_02',
  },
  {
    id: 'Path_Yukimi_03',
    kind: 'path_yukimi',
    zoneId: 'zen_garden',
    position: [9.2, 1.05, 0.6],
    poolY: 0.02,
    haloRadius: 0.68,
    poolRadius: 1.55,
    colorHex: '#ffb459',
    intensity: 0.88,
    emissiveNodeHint: 'Emissive_JP_Lantern_Path_03',
  },
  {
    id: 'Path_Yukimi_04',
    kind: 'path_yukimi',
    zoneId: 'inari_shrine',
    position: [11.0, 1.65, -8.8],
    poolY: 0.62,
    haloRadius: 0.72,
    poolRadius: 1.6,
    colorHex: '#ffb65c',
    intensity: 0.94,
    emissiveNodeHint: 'Emissive_JP_Lantern_Path_04',
  },
  {
    id: 'Path_Yukimi_05',
    kind: 'path_yukimi',
    zoneId: 'inari_shrine',
    position: [13.4, 1.65, -8.8],
    poolY: 0.62,
    haloRadius: 0.72,
    poolRadius: 1.6,
    colorHex: '#ffb65c',
    intensity: 0.94,
    emissiveNodeHint: 'Emissive_JP_Lantern_Path_05',
  },
  {
    id: 'Path_Yukimi_06',
    kind: 'path_yukimi',
    zoneId: 'onsen_grove',
    position: [-9.8, 1.05, 2.0],
    poolY: 0.02,
    haloRadius: 0.68,
    poolRadius: 1.55,
    colorHex: '#ffb459',
    intensity: 0.88,
    emissiveNodeHint: 'Emissive_JP_Lantern_Path_06',
  },
  {
    id: 'Path_Yukimi_07',
    kind: 'path_yukimi',
    zoneId: 'onsen_grove',
    position: [-10.4, 1.05, -7.8],
    poolY: 0.02,
    haloRadius: 0.68,
    poolRadius: 1.55,
    colorHex: '#ffb459',
    intensity: 0.88,
    emissiveNodeHint: 'Emissive_JP_Lantern_Path_07',
  },
  {
    id: 'Path_Yukimi_08',
    kind: 'path_yukimi',
    zoneId: 'onsen_grove',
    position: [-14.6, 1.05, -9.8],
    poolY: 0.02,
    haloRadius: 0.74,
    poolRadius: 1.75,
    colorHex: '#ffb65c',
    intensity: 0.95,
    emissiveNodeHint: 'Emissive_JP_Lantern_Onsen',
  },
  {
    id: 'Vending_Display',
    kind: 'vending',
    zoneId: 'torii_plaza',
    position: [3.4, 1.15, 10.6],
    poolY: 0.02,
    haloRadius: 1.05,
    poolRadius: 2.15,
    colorHex: '#fff1d8',
    intensity: 1.15,
    emissiveNodeHint: 'Emissive_JP_Vending_Display',
  },
  {
    id: 'Tea_Pavilion_Chochin',
    kind: 'chochin',
    zoneId: 'zen_garden',
    position: [13.4, 2.35, 5.2],
    poolY: 0.34,
    haloRadius: 0.92,
    poolRadius: 2.25,
    colorHex: '#ffae54',
    intensity: 1.1,
    emissiveNodeHint: 'Emissive_JP_Chochin',
  },
  {
    id: 'Inari_Shrine_Lantern_L',
    kind: 'shrine_lantern',
    zoneId: 'inari_shrine',
    position: [10.8, 2.1, -11.6],
    poolY: 0.62,
    haloRadius: 0.85,
    poolRadius: 1.85,
    colorHex: '#ffb258',
    intensity: 1.08,
    emissiveNodeHint: 'Emissive_JP_Lantern_Shrine_L',
  },
  {
    id: 'Inari_Shrine_Lantern_R',
    kind: 'shrine_lantern',
    zoneId: 'inari_shrine',
    position: [13.6, 2.1, -11.6],
    poolY: 0.62,
    haloRadius: 0.85,
    poolRadius: 1.85,
    colorHex: '#ffb258',
    intensity: 1.08,
    emissiveNodeHint: 'Emissive_JP_Lantern_Shrine_R',
  },
  {
    id: 'Jizo_Lantern',
    kind: 'jizo_lantern',
    zoneId: 'torii_plaza',
    position: [-11.0, 1.1, 10.8],
    poolY: 0.02,
    haloRadius: 0.66,
    poolRadius: 1.45,
    colorHex: '#ffb459',
    intensity: 0.86,
    emissiveNodeHint: 'Emissive_JP_Lantern_Jizo',
  },
];

export const KOI_FISH_SPECS: readonly KoiFishSpec[] = [
  {
    index: 0,
    nodeName: 'Koi_Fish_0',
    varietyZh: '紅白錦鯉',
    varietyEn: 'Kohaku',
    bodyHex: '#f5f2eb',
    accentHex: '#d93822',
    orbitPhaseRad: 0.0,
    orbitRadiusScale: 0.88,
    angularSpeedRadPerSec: 0.34,
    yOffset: 0.0,
  },
  {
    index: 1,
    nodeName: 'Koi_Fish_1',
    varietyZh: '大正三色',
    varietyEn: 'Taisho Sanke',
    bodyHex: '#f2ede4',
    accentHex: '#c8341e',
    orbitPhaseRad: 1.26,
    orbitRadiusScale: 0.72,
    angularSpeedRadPerSec: 0.38,
    yOffset: -0.02,
  },
  {
    index: 2,
    nodeName: 'Koi_Fish_2',
    varietyZh: '山吹黃金',
    varietyEn: 'Yamabuki Ogon',
    bodyHex: '#ebb43d',
    accentHex: '#f9df8b',
    orbitPhaseRad: 2.51,
    orbitRadiusScale: 0.95,
    angularSpeedRadPerSec: 0.31,
    yOffset: 0.01,
  },
  {
    index: 3,
    nodeName: 'Koi_Fish_3',
    varietyZh: '昭和三色',
    varietyEn: 'Showa',
    bodyHex: '#25262b',
    accentHex: '#dc4524',
    orbitPhaseRad: 3.77,
    orbitRadiusScale: 0.64,
    angularSpeedRadPerSec: 0.42,
    yOffset: -0.03,
  },
  {
    index: 4,
    nodeName: 'Koi_Fish_4',
    varietyZh: '丹頂錦鯉',
    varietyEn: 'Tancho',
    bodyHex: '#faf8f4',
    accentHex: '#cc291b',
    orbitPhaseRad: 5.03,
    orbitRadiusScale: 0.8,
    angularSpeedRadPerSec: 0.36,
    yOffset: -0.01,
  },
];

export const KOI_POND_SPEC: KoiPondSpec = {
  waterMeshName: 'Japan_Koi_Pond_Water',
  center: [11.8, -0.22, 4.9],
  rx: 2.2,
  rz: 2.6,
  boundsXZ: { minX: 8.8, maxX: 15.4, minZ: 1.0, maxZ: 8.6 },
  waterY: -0.16,
  basinFloorY: -0.55,
  stoneRimY: 0.04,
  lilyPadCount: 9,
  lotusBlossomCount: 3,
  koiFish: KOI_FISH_SPECS,
};

export const ONSEN_POOL_SPEC: OnsenPoolSpec = {
  waterMeshName: 'Japan_Onsen_Water',
  propNodeName: 'Prop_Onsen_Pool',
  center: [-12.6, 0.0, -10.8],
  width: 5.4,
  depth: 4.6,
  waterY: 0.22,
  steamOrigin: [-12.6, 0.25, -10.8],
  yuzuCount: 6,
  emissiveGlowNode: 'Emissive_JP_Onsen_Glow',
};

export const JAPAN_TERRAIN_FEATURES: JapanTerrainFeaturesSpec = {
  thresholds: [
    { id: 'Threshold_South_Torii', position: [-4.2, 0.0, 7.5], direction: '+Z', width: 2.6 },
    { id: 'Threshold_SouthEast_Vending', position: [3.4, 0.0, 7.5], direction: '+Z', width: 2.2 },
    { id: 'Threshold_East_Bridge', position: [8.0, 0.0, 4.8], direction: '+X', width: 2.2 },
    { id: 'Threshold_West_Bamboo', position: [-8.0, 0.0, 0.5], direction: '-X', width: 2.0 },
    { id: 'Threshold_NorthWest_Onsen', position: [-8.0, 0.0, -5.5], direction: '-X', width: 2.0 },
  ],
  taikoBashiBridge: {
    nodeName: 'Japan_Arch_Bridge',
    xRange: [8.2, 11.8],
    centerZ: 4.8,
    width: 1.55,
    crestY: 0.72,
    eastLandingY: 0.32,
  },
  karesansuiZenGarden: {
    boundsXZ: { minX: 9.0, maxX: 15.6, minZ: -5.2, maxZ: -0.2 },
    surfaceY: 0.02,
    iwakuraStoneCount: 3,
  },
  inariShrineTerrace: {
    boundsXZ: { minX: 6.8, maxX: 16.4, minZ: -15.8, maxZ: -8.4 },
    topY: 0.6,
    stairsBoundsXZ: { minX: 10.8, maxX: 13.6, minZ: -8.4, maxZ: -6.6 },
    stairsStartY: 0.0,
    stairsEndY: 0.6,
    senbonToriiPositions: [
      [12.2, 0.14, -7.0],
      [12.2, 0.38, -7.8],
      [12.2, 0.6, -8.6],
    ],
  },
  bambooGrove: {
    boundsXZ: { minX: -16.2, maxX: -8.8, minZ: -6.0, maxZ: 5.2 },
    clearPathXRange: [-12.6, -10.6],
    culmCount: 34,
  },
  weepingSakuraTrees: [
    { id: 'Weeping_Sakura_SW', position: [-13.6, 0.0, 12.6], zoneId: 'torii_plaza' },
    { id: 'Weeping_Sakura_NE', position: [15.8, 0.6, -9.8], zoneId: 'inari_shrine' },
  ],
  perimeterTrees: [
    { id: 'Tree_JP_Momiji_SW', species: 'momiji', position: [-16.0, 0.0, 14.5] },
    { id: 'Tree_JP_BlackPine_SE', species: 'black_pine', position: [15.5, 0.0, 13.8] },
    { id: 'Tree_JP_Momiji_NE', species: 'momiji', position: [16.0, 0.0, -15.0] },
    { id: 'Tree_JP_BlackPine_NW', species: 'black_pine', position: [-16.2, 0.0, -14.8] },
    { id: 'Tree_JP_BlackPine_N1', species: 'black_pine', position: [-2.5, 0.0, -14.8] },
    { id: 'Tree_JP_Momiji_N2', species: 'momiji', position: [4.5, 0.0, -14.5] },
  ],
};

export const GOSHUIN_STAMPS: readonly GoshuinStampSpec[] = [
  {
    id: 'stamp_torii',
    propName: 'Prop_Torii_Gate',
    zoneId: 'torii_plaza',
    kanji: '鳥',
    sealCalligraphy: '明神參道',
    vermilionHex: '#c73222',
    titleZh: '朱紅鳥居御朱印',
    titleEn: 'Vermilion Torii Seal',
    loreZh: '一禮入聖域，石燈初明處，凡塵與靜謐從此分界。',
    loreEn: 'One quiet bow beneath cinnabar timber where the lantern-lit sanctuary begins.',
  },
  {
    id: 'stamp_vending',
    propName: 'Prop_Vending_Machine',
    zoneId: 'torii_plaza',
    kanji: '飲',
    sealCalligraphy: '深夜自販',
    vermilionHex: '#cf3f28',
    titleZh: '深夜自販機記念印',
    titleEn: 'Midnight Jihanki Seal',
    loreZh: '街角一盞白光與暖手玉米濃湯，是日本夜行旅人最溫柔的慰藉。',
    loreEn: 'A glowing street-corner beacon dispensing warm cans into crisp Kyoto night air.',
  },
  {
    id: 'stamp_jizo',
    propName: 'Prop_Jizo_Shrine',
    zoneId: 'torii_plaza',
    kanji: '護',
    sealCalligraphy: '旅人地藏',
    vermilionHex: '#b82e24',
    titleZh: '地藏旅途平安印',
    titleEn: 'Traveler Jizo Seal',
    loreZh: '紅兜映青苔，地藏菩薩靜立垂櫻下，默默守候每一位遠行旅人。',
    loreEn: 'Clad in a scarlet bib beneath weeping sakura, guarding every traveler along the way.',
  },
  {
    id: 'stamp_tea',
    propName: 'Prop_Tea_Pavilion',
    zoneId: 'zen_garden',
    kanji: '茶',
    sealCalligraphy: '宇治一服',
    vermilionHex: '#b83526',
    titleZh: '臨池宇治茶亭印',
    titleEn: 'Uji Tea Ceremony Seal',
    loreZh: '茶筅輕點翠沫生，一期一會的微苦回甘與錦鯉水影共融。',
    loreEn: 'Hand-whisked jade foam savored beside koi ripples — ichigo ichie in a single bowl.',
  },
  {
    id: 'stamp_zen',
    propName: 'Prop_Shishi_Odoshi',
    zoneId: 'zen_garden',
    kanji: '禪',
    sealCalligraphy: '枯山水音',
    vermilionHex: '#a83226',
    titleZh: '枯山水鹿威禪印',
    titleEn: 'Karesansui Zen Seal',
    loreZh: '竹筒盈滿傾落，「咔噠」一聲劃破白川砂海，萬念歸於澄明。',
    loreEn: 'A crisp bamboo clack ripples across raked Shirakawa gravel, quieting every stray thought.',
  },
  {
    id: 'stamp_shrine',
    propName: 'Prop_Inari_Shrine',
    zoneId: 'inari_shrine',
    kanji: '稻',
    sealCalligraphy: '稻荷神佑',
    vermilionHex: '#d12c1d',
    titleZh: '稻荷本殿御朱印',
    titleEn: 'Inari Sanctuary Seal',
    loreZh: '二禮二拍手一禮，黃銅鈴韻響徹千本鳥居，神狐為你銜來吉兆。',
    loreEn: 'Two bows, two claps, one bow — the brass Suzu rings and the stone kitsune bless your path.',
  },
  {
    id: 'stamp_ema',
    propName: 'Prop_Ema_Board',
    zoneId: 'inari_shrine',
    kanji: '願',
    sealCalligraphy: '心願繪馬',
    vermilionHex: '#c93a24',
    titleZh: '繪馬祈願奉納印',
    titleEn: 'Wish Ema Plaque Seal',
    loreZh: '檜木小牌隨山風輕叩，把下一次飛往日本的夢想穩穩託付雲端。',
    loreEn: 'Hinoki plaques chime softly in the evening breeze, carrying your next Japan journey skyward.',
  },
  {
    id: 'stamp_onsen',
    propName: 'Prop_Onsen_Pool',
    zoneId: 'onsen_grove',
    kanji: '湯',
    sealCalligraphy: '柚子秘湯',
    vermilionHex: '#bd3124',
    titleZh: '嵐山柚子秘湯印',
    titleEn: 'Yuzu Rotenburo Seal',
    loreZh: '竹影婆娑、柚香浮泉，在熱氣蒸騰的火山石池中洗盡萬里疲憊。',
    loreEn: 'Fragrant golden yuzu drift across geothermal mist framed by swaying Arashiyama bamboo.',
  },
];

export const GOSHUIN_STAMPS_BY_ID: Readonly<
  Record<GoshuinStampId, GoshuinStampSpec>
> = {
  stamp_torii: GOSHUIN_STAMPS[0]!,
  stamp_vending: GOSHUIN_STAMPS[1]!,
  stamp_jizo: GOSHUIN_STAMPS[2]!,
  stamp_tea: GOSHUIN_STAMPS[3]!,
  stamp_zen: GOSHUIN_STAMPS[4]!,
  stamp_shrine: GOSHUIN_STAMPS[5]!,
  stamp_ema: GOSHUIN_STAMPS[6]!,
  stamp_onsen: GOSHUIN_STAMPS[7]!,
};

export const OMIKUJI_FORTUNES: readonly OmikujiFortune[] = [
  {
    id: 'omikuji_01',
    number: 1,
    slipLabelZh: '第一番',
    slipLabelEn: 'No. 1',
    rankZh: '大吉',
    rankEn: 'Great Blessing',
    rankRomaji: 'Daikichi',
    accentHex: '#d13423',
    poemZh: '曉霧開嵐山，千本朱門映晴光，所行皆遇春。',
    poemEn:
      'Dawn mist parts over Arashiyama; sunlit vermilion gates open onto spring at every turn.',
    meaningZh:
      '天時地利人和齊聚！無論是計畫已久的日本獨旅，還是醞釀中的新目標，此刻正是出發的最佳吉日。',
    meaningEn:
      'Everything aligns in your favor. Whether booking a long-awaited Kyoto escape or starting a bold new chapter, launch now with confidence.',
    luckySpotZh: '伏見稻荷大社・清晨四辻展望台',
    luckySpotEn: 'Fushimi Inari Yotsutsuji Overlook at dawn',
    luckyItemZh: '朱紅手繪御朱印帳',
    luckyItemEn: 'Vermilion cloth-bound Goshuincho',
    travelTipZh: '早上七點前踏入千本鳥居，獨享整條灑滿斜陽的無人參道。',
    travelTipEn:
      'Arrive at Senbon Torii before 7:00 AM to stroll the glowing vermilion corridor in peaceful solitude.',
  },
  {
    id: 'omikuji_02',
    number: 2,
    slipLabelZh: '第二番',
    slipLabelEn: 'No. 2',
    rankZh: '大吉',
    rankEn: 'Great Blessing',
    rankRomaji: 'Daikichi',
    accentHex: '#d97b29',
    poemZh: '錦鯉躍清波，燈火照茶席不歇，遠客得佳緣。',
    poemEn:
      'Koi leap through lantern-lit waters; warm teahouse glow welcomes serendipitous encounters.',
    meaningZh:
      '貴人運與旅途奇遇極旺！一次隨性的轉角探店或溫柔寒暄，將為你帶來意想不到的驚喜與靈感。',
    meaningEn:
      'Serendipity sparkles on your road. Ducking into an unplanned side-street café or warm conversation will bring an unforgettable highlight.',
    luckySpotZh: '宇治平等院表參道老字號茶室',
    luckySpotEn: 'Historic Uji tea house along Byodoin Omotesando',
    luckyItemZh: '現刷手造宇治抹茶碗',
    luckyItemEn: 'Hand-thrown stoneware matcha chawan',
    travelTipZh: '別只逛主街——走進鴨川旁的小巷，最美味的烤糰子與手沖咖啡都在那裡。',
    travelTipEn:
      'Step one alley off the Kamo River promenade; the best charcoal-grilled dango and kissaten coffee hide just out of sight.',
  },
  {
    id: 'omikuji_03',
    number: 3,
    slipLabelZh: '第三番',
    slipLabelEn: 'No. 3',
    rankZh: '中吉',
    rankEn: 'Middle Blessing',
    rankRomaji: 'Chūkichi',
    accentHex: '#c84b31',
    poemZh: '風過翠竹林，一聲鹿威醒夢心，步穩路自寬。',
    poemEn:
      'Breeze rustles emerald bamboo; one crisp shishi-odoshi clack clears the mind and widens the path.',
    meaningZh:
      '步伐沉穩而踏實，不必急於趕路。放慢行程節奏，細細感受風景與茶香，好運自然悄悄跟隨。',
    meaningEn:
      'Steady, unhurried rhythm brings the richest reward. Leave breathing room in your itinerary and fortune will quietly meet you.',
    luckySpotZh: '嵐山天龍寺曹源池庭園',
    luckySpotEn: 'Sogenchi Pond Garden at Tenryu-ji, Arashiyama',
    luckyItemZh: '京都竹編工藝茶匙',
    luckyItemEn: 'Hand-carved Kyoto bamboo chashaku',
    travelTipZh: '每天只排兩個重點景點，把下午留給坐在庭園緣廊發呆半小時。',
    travelTipEn:
      'Cap your itinerary at two anchors a day and guard thirty minutes just to sit on a temple engawa.',
  },
  {
    id: 'omikuji_04',
    number: 4,
    slipLabelZh: '第四番',
    slipLabelEn: 'No. 4',
    rankZh: '中吉',
    rankEn: 'Middle Blessing',
    rankRomaji: 'Chūkichi',
    accentHex: '#4f9c92',
    poemZh: '夜雪浮柚香，秘湯一池融霜寒，明日百事安。',
    poemEn:
      'Yuzu fragrance rises through night steam; one warm soak melts winter frost and steadies tomorrow.',
    meaningZh:
      '身心修復與靈感回充之兆！好好犒賞努力已久的自己，一頓熱食與徹底休息會讓你滿血復活。',
    meaningEn:
      'A sign of deep renewal. Reward your recent effort with unhurried rest and warm comfort food — clarity returns effortlessly.',
    luckySpotZh: '箱根或城崎的木造露天溫泉旅館',
    luckySpotEn: 'Wooden rotenburo ryokan in Hakone or Kinosaki',
    luckyItemZh: '今治棉質溫泉小毛巾',
    luckyItemEn: 'Soft Imabari cotton onsen tenugui',
    travelTipZh: '深夜散步時不妨在街角自販機買一罐熱玉米濃湯暖手，幸福感瞬間滿格。',
    travelTipEn:
      'Grab a hot corn soup from a glowing midnight jihanki to warm your palms on the walk back to the ryokan.',
  },
  {
    id: 'omikuji_05',
    number: 5,
    slipLabelZh: '第五番',
    slipLabelEn: 'No. 5',
    rankZh: '小吉',
    rankEn: 'Small Blessing',
    rankRomaji: 'Shōkichi',
    accentHex: '#7d9e64',
    poemZh: '垂櫻落苔石，小徑深處有清泉，微光亦照人。',
    poemEn:
      'Weeping sakura petals rest on mossy stone; even a modest lantern lights the whole garden path.',
    meaningZh:
      '平凡細節藏著溫柔小確幸！留意身邊微小而美好的片刻，今日的好運往往由一件小事開始。',
    meaningEn:
      'Quiet delights gather in the small details. Notice the little kindnesses around you — they blossom into lasting joy.',
    luckySpotZh: '京都哲學之道沿溪石板小徑',
    luckySpotEn: "Stone-lined canal walk along Kyoto's Philosopher's Path",
    luckyItemZh: '季節限定櫻花和菓子',
    luckyItemEn: 'Seasonal sakura wagashi sweet',
    travelTipZh: '隨身多備幾枚 100 日圓硬幣，參拜賽錢、車站寄物與買自販機飲品都超順手。',
    travelTipEn:
      'Keep a small stash of 100-yen coins handy for shrine offerings, coin lockers, and late-night vending machines.',
  },
  {
    id: 'omikuji_06',
    number: 6,
    slipLabelZh: '第六番',
    slipLabelEn: 'No. 6',
    rankZh: '小吉',
    rankEn: 'Small Blessing',
    rankRomaji: 'Shōkichi',
    accentHex: '#b38844',
    poemZh: '雨打瓦簷輕，紙傘徐行石階路，靜待雲開時。',
    poemEn:
      'Rain taps gently on dark kawara tiles; walk calmly beneath a paper umbrella until the clouds part.',
    meaningZh:
      '雨天亦是絕美風景！偶爾的延誤或改道並非阻礙，而是引領你看見更詩意景致的巧妙安排。',
    meaningEn:
      'Rain turns cedar and stone luminous. Any brief detour or pause is simply guiding you toward a more poetic view.',
    luckySpotZh: '祇園白川與二年坂的雨後石疊道',
    luckySpotEn: 'Rain-glossed flagstones of Gion Shirakawa & Ninenzaka',
    luckyItemZh: '透明便利店雨傘與熱焙茶',
    luckyItemEn: 'Clear konbini umbrella & hot roasted hojicha',
    travelTipZh: '下雨天反而是拍神社與枯山水倒影的最佳時刻，青苔色澤會格外飽滿迷人。',
    travelTipEn:
      'Embrace rainy mornings in Kyoto — wet basalt flagstones and moss gardens glow with cinema-grade color.',
  },
  {
    id: 'omikuji_07',
    number: 7,
    slipLabelZh: '第七番',
    slipLabelEn: 'No. 7',
    rankZh: '吉',
    rankEn: 'Good Fortune',
    rankRomaji: 'Kichi',
    accentHex: '#c45e3d',
    poemZh: '暮色染楓紅，繪馬輕響寄心願，歸程滿星輝。',
    poemEn:
      'Dusk paints the maples crimson; wish plaques chime gently beneath a canopy of evening stars.',
    meaningZh:
      '心誠則靈、願望漸成！把想達成的目標化為具體小行動，秋收時節將迎來豐碩成果。',
    meaningEn:
      'Sincere intentions take root. Break your dream into gentle, tangible steps and watch it ripen steadily.',
    luckySpotZh: '永觀堂或清水寺夜間點燈參道',
    luckySpotEn: 'Autumn night-illuminated path at Eikando or Kiyomizu-dera',
    luckyItemZh: '親筆寫下心願的檜木繪馬',
    luckyItemEn: 'Hand-inscribed hinoki wish Ema plaque',
    travelTipZh: '黃昏「藍調時刻」重遊剛走過的神社，點亮石燈籠後的氛圍截然不同。',
    travelTipEn:
      'Revisit a shrine at blue hour — once the stone lanterns flicker on, familiar cedar and stone feel brand new.',
  },
  {
    id: 'omikuji_08',
    number: 8,
    slipLabelZh: '第八番',
    slipLabelEn: 'No. 8',
    rankZh: '吉',
    rankEn: 'Good Fortune',
    rankRomaji: 'Kichi',
    accentHex: '#597ea8',
    poemZh: '紙鶴乘風起，八方善緣聚一庭，四季常相伴。',
    poemEn:
      'Origami cranes ride the evening breeze, gathering good ties from every direction across all four seasons.',
    meaningZh:
      '和樂順遂、圓滿調和！北歐木屋的溫暖與京都庭園的雅緻在你心中融為一體，所念皆有回響。',
    meaningEn:
      'Harmony and quiet fulfillment surround you — warmth and stillness balance effortlessly in every season ahead.',
    luckySpotZh: '鴨川三角洲跳烏龜石看日落',
    luckySpotEn: 'Sunset on the Kamo River Delta turtle stepping stones',
    luckyItemZh: '金色手作和紙折鶴吊飾',
    luckyItemEn: 'Golden washi origami crane charm',
    travelTipZh: '集齊八枚御朱印或八隻金色紙鶴，就能點亮整座庭園的夜間「燈籠祭典」模式！',
    travelTipEn:
      'Collect all 8 Goshuin stamps or 8 golden origami cranes to unlock the sanctuary-wide Matsuri Lantern Festival!',
  },
];

export const VENDING_DRINKS: readonly VendingDrink[] = [
  {
    id: 'corn_soup',
    nameZh: '熱玉米濃湯',
    nameEn: 'Corn Soup',
    temp: 'hot',
    priceYen: 140,
    icon: '🌽',
    canHex: '#e2b53b',
    accentHex: '#c94024',
    noteZh: '暖手必備！香甜北海道粟米粒粒分明，深夜漫步一口入魂。',
    noteEn:
      'Velvety Hokkaido sweet corn potage in a piping-hot steel can — the ultimate midnight pocket warmer.',
  },
  {
    id: 'uji_matcha_latte',
    nameZh: '宇治抹茶拿鐵',
    nameEn: 'Uji Matcha Latte',
    temp: 'hot',
    priceYen: 160,
    icon: '🍵',
    canHex: '#5b8a4d',
    accentHex: '#f0e8d5',
    noteZh: '石磨京都宇治一番茶配絲滑鮮乳，微苦茶韻溫潤回甘。',
    noteEn:
      'Stone-milled Kyoto Uji first-harvest matcha blended with silky milk and a clean umami finish.',
  },
  {
    id: 'boss_craft_coffee',
    nameZh: '微糖黑咖啡',
    nameEn: 'Boss Craft Coffee',
    temp: 'hot',
    priceYen: 130,
    icon: '☕',
    canHex: '#33241b',
    accentHex: '#c79b57',
    noteZh: '日本職人深焙香氣，微甜不膩，為夜間庭園探險注入精神。',
    noteEn:
      'Japanese dark-roast craft coffee with a whisper of sweetness — crisp, smoky, and endlessly soothing.',
  },
  {
    id: 'ramune',
    nameZh: '彈珠汽水',
    nameEn: 'Ramune',
    temp: 'cold',
    priceYen: 150,
    icon: '🫧',
    canHex: '#63b8e8',
    accentHex: '#ffffff',
    noteZh: '按下玻璃彈珠「啵」一聲氣泡湧出，瞬間回到京都夏日祭典。',
    noteEn:
      'Pop the glass marble for an icy citrus-fizz rush straight out of a summer Kyoto matsuri.',
  },
  {
    id: 'hojicha',
    nameZh: '焙茶',
    nameEn: 'Hojicha',
    temp: 'hot',
    priceYen: 130,
    icon: '🫖',
    canHex: '#8d5b34',
    accentHex: '#e6c89e',
    noteZh: '炭火慢焙茶莖釋放焦糖堅果暖香，低咖啡因最適合深夜品茗。',
    noteEn:
      'Charcoal-roasted Kyoto tea stems with toasted caramel-wood notes — gentle and comforting at midnight.',
  },
  {
    id: 'white_peach_cider',
    nameZh: '白桃梳打',
    nameEn: 'White Peach Cider',
    temp: 'cold',
    priceYen: 150,
    icon: '🍑',
    canHex: '#f2b5c4',
    accentHex: '#fff5f7',
    noteZh: '岡山清水白桃果汁佐細緻微氣泡，清甜芳醇如春風拂面。',
    noteEn:
      'Fragrant Okayama white peach nectar lifted by fine sparkling bubbles — crisp, juicy, and floral.',
  },
];

export const JAPAN_CAMERA_PRESETS: JapanCameraPresetsSpec = {
  estateOverview: {
    position: [24.0, 20.5, 25.5],
    target: [0.0, 1.2, 0.4],
    fov: 34,
    minDistance: 8.5,
    maxDistance: 52.0,
  },
  titleHero: {
    position: [-12.5, 8.8, 24.5],
    target: [-1.6, 1.8, 6.2],
    fov: 38,
  },
  initialWalkSpawn: {
    position: [-4.2, 0.0, 15.0],
    lookTarget: [-4.2, 1.8, 10.5],
    floorY: 0.0,
  },
};

export const JAPAN_WALK_CONSTRAINTS: JapanWalkConstraintsSpec = {
  expandedWalkBoundsXZ: JAPAN_ESTATE_BOUNDS.expandedWalkBoundsXZ,
  craneAutoCollectRadius: 1.7,
  defaultPropInteractRadius: 3.0,
  hopImpulseHeight: 0.42,
  hopDurationMs: 420,
};

export const JAPAN_MINIMAP_SPEC: JapanMinimapSpec = {
  worldBoundsXZ: JAPAN_ESTATE_BOUNDS.outerEstateBoundsXZ,
  innerCabinBoundsXZ: JAPAN_ESTATE_BOUNDS.innerCabinCutoutXZ,
  zonePolygons: {
    torii_plaza: [
      [-15.0, 8.0],
      [6.0, 8.0],
      [6.0, 16.5],
      [-15.0, 16.5],
    ],
    zen_garden: [
      [8.2, -5.4],
      [17.0, -5.4],
      [17.0, 11.5],
      [8.2, 11.5],
    ],
    inari_shrine: [
      [6.4, -16.2],
      [16.6, -16.2],
      [16.6, -6.4],
      [6.4, -6.4],
    ],
    onsen_grove: [
      [-17.0, -16.0],
      [-8.2, -16.0],
      [-8.2, 5.0],
      [-17.0, 5.0],
    ],
  },
  steppingStoneLoop: [
    [-4.2, 7.5],
    [-4.2, 12.2],
    [3.4, 10.6],
    [8.4, 4.8],
    [13.4, 5.2],
    [12.0, -2.4],
    [12.2, -7.5],
    [12.2, -12.4],
    [0.0, -13.8],
    [-12.6, -10.8],
    [-11.6, -2.0],
    [-11.8, 10.2],
    [-4.2, 12.2],
  ],
};

export const JAPAN_WORLD_LAYOUT: JapanWorldLayoutContract = {
  schemaVersion: '1.0.0',
  project: 'Japandi Open-World Sanctuary — Nordic Cabin & Kyoto Arashiyama Estate',
  routeBase: '/home/',
  coordinateSystem: COORDINATE_SYSTEM,
  estateBounds: JAPAN_ESTATE_BOUNDS,
  structuralGroups: JAPAN_STRUCTURAL_GROUPS,
  zones: JAPAN_ZONES,
  props: JAPAN_PROPS,
  collectibleCranes: COLLECTIBLE_CRANES,
  lanternGlows: JAPAN_LANTERN_GLOWS,
  waterFeatures: {
    koiPond: KOI_POND_SPEC,
    onsenPool: ONSEN_POOL_SPEC,
  },
  terrainFeatures: JAPAN_TERRAIN_FEATURES,
  goshuinStamps: GOSHUIN_STAMPS,
  cameraPresets: JAPAN_CAMERA_PRESETS,
  walkConstraints: JAPAN_WALK_CONSTRAINTS,
  minimap: JAPAN_MINIMAP_SPEC,
};

/**
 * Verified ChillPark ecosystem portal links exposed via the Nordic Cabin POI inspect card.
 */
export const CHILLPARK_PORTALS: readonly PortalLinkSpec[] = [
  {
    id: 'chillpark',
    labelEn: 'ChillPark',
    labelZh: 'ChillPark 主頁',
    url: '/',
  },
  {
    id: 'onetake',
    labelEn: '1TakePass',
    labelZh: '1TakePass 學車筆試',
    url: '/1takepass/',
  },
  {
    id: 'workout',
    labelEn: 'Workout',
    labelZh: '健身訓練',
    url: '/workout/',
  },
  {
    id: 'pillsreminder',
    labelEn: 'PillsReminder',
    labelZh: '食藥提醒',
    url: '/pillsreminder/',
  },
] as const;

/**
 * Canonical 4-stop Kyoto diurnal cycle presets for the continuous time-of-day scrubber.
 */
export const TIME_PHASE_STOPS: readonly TimePhaseStopSpec[] = [
  { key: 'blue_hour', phase: 0.06, zh: '宵', en: 'Dusk' },
  { key: 'midnight', phase: 0.28, zh: '夜', en: 'Night' },
  { key: 'dawn', phase: 0.56, zh: '曉', en: 'Dawn' },
  { key: 'dusk', phase: 0.84, zh: '夕', en: 'Sunset' },
] as const;

export const SANCTUARY_POI_ORDER: readonly SanctuaryPoiId[] = [
  'nordic_cabin',
  'torii',
  'vending',
  'tea_pavilion',
  'shishi_koi',
  'inari_shrine',
  'onsen',
] as const;

/**
 * 7 Interactive Tactile Diorama POIs strictly anchored to `home-src/blender/japan_layout.json`,
 * `cabinContract.ts`, and `Japan_Cameras_POIs` Blender Empty nodes (`POI_00_*` .. `POI_06_*`).
 * Every `focusCamPos -> focusTarget` sightline is cleared against perimeter trees, festoon poles,
 * and Senbon-Torii arches.
 */
export const SANCTUARY_POIS: readonly SanctuaryPoiSpec[] = [
  {
    id: 'nordic_cabin',
    blenderNodeName: 'POI_00_Nordic_Cabin',
    center: [0.0, 2.6, 0.2],
    halfExtents: [5.1, 3.35, 4.2],
    focusCamPos: [9.8, 6.4, 11.8],
    focusTarget: [-0.4, 2.55, 0.2],
    focusFov: 41.5,
    chapterId: 'nordic_cabin',
    reactionType: 'cabin_cutaway_hearth',
    accentHex: '#e6a55a',
    portals: CHILLPARK_PORTALS,
  },
  {
    id: 'torii',
    blenderNodeName: 'POI_01_Torii',
    center: [-4.2, 2.2, 12.2],
    halfExtents: [2.6, 2.3, 1.4],
    focusCamPos: [-3.4, 2.25, 17.4],
    focusTarget: [-4.2, 2.05, 12.2],
    focusFov: 43.5,
    chapterId: 'torii_vending',
    reactionType: 'lantern_wave',
    accentHex: '#c93b2b',
  },
  {
    id: 'vending',
    blenderNodeName: 'POI_02_Vending',
    center: [3.4, 1.15, 10.6],
    halfExtents: [1.25, 1.2, 1.15],
    focusCamPos: [1.95, 1.42, 13.35],
    focusTarget: [3.4, 1.08, 10.6],
    focusFov: 42.0,
    chapterId: 'torii_vending',
    reactionType: 'vending_dispense',
    accentHex: '#f0c97a',
  },
  {
    id: 'tea_pavilion',
    blenderNodeName: 'POI_03_Tea_Pavilion',
    center: [13.4, 1.55, 5.2],
    halfExtents: [2.3, 1.75, 2.2],
    focusCamPos: [7.9, 2.35, 8.1],
    focusTarget: [13.4, 1.32, 5.1],
    focusFov: 44.0,
    chapterId: 'tea_zen',
    reactionType: 'furin_chime',
    accentHex: '#d4a657',
  },
  {
    id: 'shishi_koi',
    blenderNodeName: 'POI_04_Shishi_Koi',
    center: [11.8, 0.55, 1.6],
    halfExtents: [2.6, 1.15, 4.2],
    focusCamPos: [8.9, 3.15, 0.45],
    focusTarget: [12.1, 0.55, -2.2],
    focusFov: 43.0,
    chapterId: 'tea_zen',
    reactionType: 'shishi_clack',
    accentHex: '#7ca86e',
  },
  {
    id: 'inari_shrine',
    blenderNodeName: 'POI_05_Inari_Shrine',
    center: [12.2, 2.25, -12.4],
    halfExtents: [2.5, 2.0, 2.1],
    focusCamPos: [11.8, 2.35, -9.3],
    focusTarget: [12.45, 1.92, -12.35],
    focusFov: 46.0,
    chapterId: 'inari_shrine',
    reactionType: 'suzu_omikuji',
    accentHex: '#d98b38',
  },
  {
    id: 'onsen',
    blenderNodeName: 'POI_06_Onsen',
    center: [-12.6, 0.75, -10.8],
    halfExtents: [2.9, 1.1, 2.5],
    focusCamPos: [-7.55, 2.85, -6.95],
    focusTarget: [-12.6, 0.55, -10.8],
    focusFov: 44.5,
    chapterId: 'onsen_bamboo',
    reactionType: 'onsen_steam',
    accentHex: '#5ec7be',
  },
] as const;

export const SANCTUARY_POIS_BY_ID: Readonly<
  Record<SanctuaryPoiId, SanctuaryPoiSpec>
> = {
  nordic_cabin: SANCTUARY_POIS[0]!,
  torii: SANCTUARY_POIS[1]!,
  vending: SANCTUARY_POIS[2]!,
  tea_pavilion: SANCTUARY_POIS[3]!,
  shishi_koi: SANCTUARY_POIS[4]!,
  inari_shrine: SANCTUARY_POIS[5]!,
  onsen: SANCTUARY_POIS[6]!,
};

export const SANCTUARY_POIS_BY_NODE_NAME: Readonly<
  Record<SanctuaryPoiNodeName, SanctuaryPoiSpec>
> = {
  POI_00_Nordic_Cabin: SANCTUARY_POIS[0]!,
  POI_01_Torii: SANCTUARY_POIS[1]!,
  POI_02_Vending: SANCTUARY_POIS[2]!,
  POI_03_Tea_Pavilion: SANCTUARY_POIS[3]!,
  POI_04_Shishi_Koi: SANCTUARY_POIS[4]!,
  POI_05_Inari_Shrine: SANCTUARY_POIS[5]!,
  POI_06_Onsen: SANCTUARY_POIS[6]!,
};

export function isSanctuaryPoiId(value: unknown): value is SanctuaryPoiId {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(SANCTUARY_POIS_BY_ID, value)
  );
}

export function getSanctuaryPoiById(id: SanctuaryPoiId): SanctuaryPoiSpec {
  return SANCTUARY_POIS_BY_ID[id];
}

export function getSanctuaryPoiByNodeName(
  nodeName: string,
): SanctuaryPoiSpec | null {
  if (Object.prototype.hasOwnProperty.call(SANCTUARY_POIS_BY_NODE_NAME, nodeName)) {
    return SANCTUARY_POIS_BY_NODE_NAME[nodeName as SanctuaryPoiNodeName];
  }
  return null;
}

/** Returns `true` when `(x, z)` lies inside the central Nordic Cabin cutout (`X [-8.05, 8.05], Z [-7.55, 7.55]`). */
export function isInsideCabinCutout(x: number, z: number): boolean {
  const c = JAPAN_ESTATE_BOUNDS.innerCabinCutoutXZ;
  return x >= c.minX && x <= c.maxX && z >= c.minZ && z <= c.maxZ;
}

/** Projects any world `(x, z)` inside the 36m×34m estate onto normalized `[0..1, 0..1]` minimap UV space. */
export function worldXZToJapanMinimapUV(x: number, z: number): Vec2Tuple {
  const { minX, minZ, width, depth } = JAPAN_MINIMAP_SPEC.worldBoundsXZ;
  return [(x - minX) / width, (z - minZ) / depth];
}

function squaredDistanceToBoundsXZ(x: number, z: number, b: BoundsXZSpec): number {
  const dx = x < b.minX ? b.minX - x : x > b.maxX ? x - b.maxX : 0;
  const dz = z < b.minZ ? b.minZ - z : z > b.maxZ ? z - b.maxZ : 0;
  return dx * dx + dz * dz;
}

/**
 * Resolves the active Japanese Sanctuary biome/zone at world `(x, z)`.
 *
 * - Returns `null` inside the central Nordic Cabin cutout (`X [-8.05, 8.05], Z [-7.55, 7.55]`)
 *   so the cabin's own `resolveAreaAtPoint` retains exclusive ownership of the cabin interior & deck.
 * - Returns `null` outside the 36m×34m outer estate perimeter.
 * - Matches exact zone `boundsXZ` first, then smoothly falls back to the nearest zone
 *   for transition corridors (such as the North Scenic Rim or West Bamboo connectors).
 */
export function resolveJapanZoneAtPoint(x: number, z: number): JapanZoneId | null {
  if (!Number.isFinite(x) || !Number.isFinite(z)) {
    return null;
  }
  if (isInsideCabinCutout(x, z)) {
    return null;
  }
  const outer = JAPAN_ESTATE_BOUNDS.outerEstateBoundsXZ;
  if (x < outer.minX || x > outer.maxX || z < outer.minZ || z > outer.maxZ) {
    return null;
  }

  for (const zone of JAPAN_ZONES) {
    const b = zone.boundsXZ;
    if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) {
      return zone.id;
    }
  }

  let nearestId: JapanZoneId = JAPAN_ZONES[0]!.id;
  let nearestDistSq = Number.POSITIVE_INFINITY;
  for (const zone of JAPAN_ZONES) {
    const dSq = squaredDistanceToBoundsXZ(x, z, zone.boundsXZ);
    if (dSq < nearestDistSq) {
      nearestDistSq = dSq;
      nearestId = zone.id;
    }
  }
  return nearestId;
}
