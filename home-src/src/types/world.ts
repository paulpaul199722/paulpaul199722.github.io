import type * as THREE from 'three';

export type Vec3Tuple = [number, number, number];
export type Vec4Tuple = [number, number, number, number];

export type LangCode = 'zh' | 'en';
export type QualityTier = 'eco' | 'ultra';
export type FilmGrade = 'classic' | 'noir' | 'fuji' | 'kodak';
export type SeasonIndex = 0 | 1 | 2 | 3; // 0=Spring, 1=Summer, 2=Autumn, 3=Winter
export type InteractionMode = 'boot' | 'overview' | 'rail_scrub' | 'flying' | 'focus';
export type AudioState = 'idle' | 'on' | 'muted' | 'interrupted';

export type LandmarkId = 'hq' | 'jp' | 'ielts8' | '1takepass' | 'workout' | 'pillsreminder';
export type StationId = 'overview' | LandmarkId;

export type PivotMotionKind =
  | 'slide_x'
  | 'spin_y'
  | 'tip_z'
  | 'glide_x'
  | 'swing_y'
  | 'arc_car'
  | 'signal_cycle'
  | 'tilt_x'
  | 'sweep_z'
  | 'tilt_z'
  | 'bob_water'
  | 'harbor_orbit'
  | 'sway_x';

export type VinylMood = 'hearth' | 'rain' | 'lofi';

export interface CutawayRoofSpec {
  name: string;
  landmarkId: LandmarkId;
  threePos: Vec3Tuple;
  blenderPos: Vec3Tuple;
  liftY: number;
  leadSouthZ: number;
}

export interface CodexPropSpec {
  id: string;
  stationIndex: number;
  nodeName: string;
  threePos: Vec3Tuple;
  blenderPos: Vec3Tuple;
  hitbox: Vec3Tuple;
  cameraPos: Vec3Tuple;
  cameraTarget: Vec3Tuple;
  indoor: boolean;
  requiresCutaway: boolean;
  sfx: string;
  titleZh: string;
  titleEn: string;
  storyZh: string;
  storyEn: string;
}

export interface PivotSpec {
  name: string;
  threePos: Vec3Tuple;
  blenderPos: Vec3Tuple;
  motion: PivotMotionKind;
  amplitude: number;
}

export interface CameraPose {
  pos: Vec3Tuple;
  target: Vec3Tuple;
}

export interface LandmarkCopy {
  shortLabel: string;
  title: string;
  summary: string;
  mechanicLabel: string;
  cta: string;
}

export interface OverviewCopy {
  shortLabel: string;
  title: string;
  summary: string;
  cta: string;
}

export interface LandmarkSpec {
  stationIndex: number;
  id: LandmarkId;
  route: string;
  collection: string;
  tier: 'waterfront' | 'ridge' | 'crown' | 'apex';
  threePos: Vec3Tuple;
  blenderPos: Vec3Tuple;
  footprint: [number, number];
  peakY: number;
  hitbox: {
    center: Vec3Tuple;
    size: Vec3Tuple;
  };
  meltZone: Vec4Tuple;
  cameraDesktop: CameraPose;
  mobileDistanceMultiplier: number;
  pivots: PivotSpec[];
  copy: {
    zh: LandmarkCopy;
    en: LandmarkCopy;
  };
}

export type HarborVesselId = 'star_ferry' | 'hk_junk' | 'harbor_sailboat';

export type HoverTarget =
  | { kind: 'landmark'; id: LandmarkId }
  | { kind: 'codex'; id: string }
  | { kind: 'vessel'; id: HarborVesselId };

export interface WorldContract {
  version: string;
  title: string;
  assets: {
    desktopGlb: string;
    mobileGlb: string;
    desktopLightmap: string;
    mobileLightmap: string;
    waterNormal: string;
  };
  budgets: {
    desktopGlbMaxBytes: number;
    mobileGlbMaxBytes: number;
    desktopLightmapMaxBytes: number;
    mobileLightmapMaxBytes: number;
    mobileColdPayloadMaxBytes: number;
    mobileMaxDrawCalls: number;
    desktopMaxDrawCalls: number;
    mobileMaxPrograms: number;
  };
  island: {
    widthX: number;
    depthZ: number;
    seaLevelY: number;
    plinthBottomY: number;
    tiers: Record<'waterfront' | 'ridge' | 'crown' | 'apex', number>;
    sdfLobes: Array<{
      id: string;
      cx: number;
      cz: number;
      rx: number;
      rz: number;
      sminK: number;
    }>;
  };
  overview: {
    stationIndex: 0;
    id: 'overview';
    cameraDesktop: CameraPose;
    mobileDistanceMultiplier: number;
    mobileTargetOffsetY: number;
    copy: {
      zh: OverviewCopy;
      en: OverviewCopy;
    };
  };
  landmarks: LandmarkSpec[];
  ambientPivots: PivotSpec[];
  cutawayRoofs?: CutawayRoofSpec[];
  codexProps?: CodexPropSpec[];
  cinemaTourWaypoints?: CameraPose[];
  waterfallAnchor?: Vec3Tuple;
}

export interface WeatherSnapshot {
  source: 'live' | 'cache' | 'fallback';
  tempC: number | null;
  weatherCode: number;
  windKmh: number;
  rainWeight: number;
  mistWeight: number;
  windNorm: number;
  isDay: boolean;
  labelZh: string;
  labelEn: string;
  updatedAt: number;
}

export interface WorldState {
  ready: boolean;
  mode: InteractionMode;
  station: number; // 0 = overview, 1..6 = landmarks
  focusedLandmark: LandmarkId | null;
  lang: LangCode;
  quality: QualityTier;
  isMobileViewport: boolean;
  timePhase: number; // [0..1) 0=midnight, 0.22=dawn, 0.50=noon, 0.76=golden, 0.86=twilight
  season: number; // continuous [0..4)
  targetSeason: SeasonIndex;
  weatherSyncEnabled: boolean;
  weather: WeatherSnapshot;
  audioState: AudioState;
  mechanicPulseCount: Record<LandmarkId, number>;
  reducedMotion: boolean;
  // V2 Living Island state
  cutaway?: boolean;
  cinemaTour?: boolean;
  discoveredIds?: string[];
  activeCodexId?: string | null;
  musicMood?: VinylMood | null;
  fireworksActive?: boolean;
  // V3 Masterpiece state
  blueprintMode?: boolean;
  zenMode?: boolean;
  // V4 Museum Masterpiece state
  filmGrade?: FilmGrade;
}

export interface SharedEnvUniforms {
  uTime: { value: number };
  uTimePhase: { value: number };
  uSunDir: { value: THREE.Vector3 };
  uMoonDir: { value: THREE.Vector3 };
  uSkyZenith: { value: THREE.Color };
  uSkyMid: { value: THREE.Color };
  uHorizonColor: { value: THREE.Color };
  uSunGlowColor: { value: THREE.Color };
  uDaySkyTint: { value: THREE.Color };
  uNightWarmTint: { value: THREE.Color };
  /** (daySkyWeight, nightWarmWeight, nightStarWeight, singleLightBoost) */
  uEnvWeights: { value: THREE.Vector4 };
  uSeason: { value: number };
  /** (wSpring, wSummer, wAutumn, wWinter) */
  uSeasonWeights: { value: THREE.Vector4 };
  /** (snowAccum, deciduousThin, rainIntensity, windStrength) */
  uWeather: { value: THREE.Vector4 };
  uWindDir: { value: THREE.Vector2 };
  /** xyz = worldPos, w = 1 / (radius^2) */
  uMeltZones: { value: THREE.Vector4[] };
  uWaterIrradiance: { value: number };
  uNormalStrength: { value: number };
  uShallowWaterColor: { value: THREE.Color };
  uDeepWaterColor: { value: THREE.Color };
  uBakedAOStrength: { value: number };
  // V3 Masterpiece shared atmosphere & interaction uniforms
  uBlueprintMix: { value: number };
  uRainWetness: { value: number };
  uCloudCover: { value: number };
  uNightWeight: { value: number };
  /** 4-slot ring buffer: (worldX, worldZ, startTime, strength) */
  uRipples: { value: THREE.Vector4[] };
  // V4 Museum Masterpiece shared atmosphere & film grade uniforms
  /** Slow ±0.045m coastal tidal swell offset in meters */
  uTideOffset: { value: number };
  /** 0..1 twin-pulse storm sheet lightning illumination */
  uLightningFlash: { value: number };
  /** 0=classic, 1=noir, 2=fuji, 3=kodak */
  uFilmGrade: { value: number };
}

export interface LoadedIslandWorld {
  root: THREE.Group;
  pivots: Map<string, THREE.Object3D>;
  emissiveMaterials: Map<string, THREE.MeshStandardMaterial>;
  foliageMeshes: THREE.Mesh[];
  lightmappedMaterials: THREE.MeshStandardMaterial[];
  glassMaterials: THREE.MeshStandardMaterial[];
  tierLoaded: QualityTier;
  dispose: () => void;
}
