import * as THREE from 'three';
import {
  evaluateDiurnalState,
  type DiurnalState,
} from '../shaders/envUniforms.ts';
import type {
  HarborVesselId,
  LoadedIslandWorld,
  SharedEnvUniforms,
  WeatherSnapshot,
} from '../types/world';

export type EcologyWeatherInput =
  | WeatherSnapshot
  | {
      rainWeight?: number;
      mistWeight?: number;
      windNorm?: number;
      rain?: number;
      wind?: number;
    }
  | null
  | undefined;

export interface HarborVesselTarget {
  id: HarborVesselId;
  object: THREE.Object3D;
  radius: number;
  yOffset: number;
}

export interface EcologyController {
  readonly group: THREE.Group;
  update(
    dt: number,
    elapsed: number,
    timeOfDay: number,
    weather?: EcologyWeatherInput,
    season?: number,
    tideOffset?: number,
  ): void;
  setTier(isMobile: boolean): void;
  getVesselTargets(): ReadonlyArray<HarborVesselTarget>;
  dispose(): void;
}

interface GullOrbitSpec {
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  baseY: number;
  tiltAmp: number;
  tiltPhase: number;
  bobAmp: number;
  dir: 1 | -1;
  period: number;
  phase: number;
  scale: number;
  flapSpeed: number;
}

interface KoiSpec {
  cx: number;
  cy: number;
  cz: number;
  rx: number;
  rz: number;
  length: number;
  period: number;
  phase: number;
  wiggleSpeed: number;
  variety: number; // 0=Kohaku, 1=Yamabuki Gold, 2=Showa Calico, 3=Crimson-Gold
}

const TAU = Math.PI * 2;
const GULL_DESKTOP = 10;
const GULL_MOBILE = 6;
const KOI_COUNT = 8;
const VESSEL_WAKE_COUNT = 3;

// 10 tilted thermal orbits (r = 12.6..19.0m, y = 7.8..12.6m) clearing IELTS spire & all trees.
// First 6 rows span full azimuth & altitude so Mobile Eco (count = 6) stays balanced.
const GULL_ORBITS: readonly GullOrbitSpec[] = [
  { cx: 0.0, cz: 0.0, rx: 14.8, rz: 13.4, baseY: 9.0, tiltAmp: 0.65, tiltPhase: 0.4, bobAmp: 0.16, dir: -1, period: 34, phase: 0.30, scale: 1.04, flapSpeed: 4.1 },
  { cx: -0.6, cz: -0.3, rx: 16.8, rz: 15.2, baseY: 10.6, tiltAmp: 0.78, tiltPhase: 1.7, bobAmp: 0.18, dir: -1, period: 40, phase: 1.65, scale: 0.96, flapSpeed: 3.8 },
  { cx: 0.5, cz: 0.4, rx: 13.4, rz: 12.6, baseY: 8.2, tiltAmp: 0.48, tiltPhase: 2.9, bobAmp: 0.14, dir: 1, period: 31, phase: 2.85, scale: 1.00, flapSpeed: 4.3 },
  { cx: -0.3, cz: 0.5, rx: 18.6, rz: 16.8, baseY: 11.9, tiltAmp: 0.72, tiltPhase: 4.1, bobAmp: 0.18, dir: -1, period: 46, phase: 3.95, scale: 1.08, flapSpeed: 3.6 },
  { cx: 0.4, cz: -0.5, rx: 15.8, rz: 14.2, baseY: 9.8, tiltAmp: 0.60, tiltPhase: 5.2, bobAmp: 0.15, dir: 1, period: 37, phase: 5.10, scale: 0.93, flapSpeed: 4.0 },
  { cx: -0.7, cz: 0.2, rx: 19.0, rz: 17.4, baseY: 12.3, tiltAmp: 0.50, tiltPhase: 0.9, bobAmp: 0.14, dir: -1, period: 50, phase: 0.95, scale: 1.02, flapSpeed: 3.7 },
  { cx: 0.2, cz: 0.3, rx: 13.0, rz: 12.6, baseY: 7.95, tiltAmp: 0.34, tiltPhase: 2.1, bobAmp: 0.12, dir: -1, period: 29, phase: 2.15, scale: 0.94, flapSpeed: 4.4 },
  { cx: -0.5, cz: -0.6, rx: 17.6, rz: 15.8, baseY: 11.2, tiltAmp: 0.68, tiltPhase: 3.4, bobAmp: 0.16, dir: 1, period: 43, phase: 4.55, scale: 1.05, flapSpeed: 3.9 },
  { cx: 0.6, cz: 0.0, rx: 15.2, rz: 13.8, baseY: 8.7, tiltAmp: 0.54, tiltPhase: 4.8, bobAmp: 0.15, dir: -1, period: 35, phase: 5.75, scale: 0.91, flapSpeed: 4.2 },
  { cx: -0.2, cz: 0.6, rx: 18.2, rz: 16.4, baseY: 12.1, tiltAmp: 0.58, tiltPhase: 1.2, bobAmp: 0.16, dir: 1, period: 48, phase: 3.30, scale: 1.00, flapSpeed: 3.75 },
];

// Audited zero-clipping Figure-8 paths from v2-01-ecology.md §3:
// 4 koi in JP Onsen Rotenburo + 4 koi in Apothecary Reflection Pond (2 West + 2 East clearing stepping stones)
const KOI_SPECS: readonly KoiSpec[] = [
  // JP Onsen Rotenburo (cavity tx[-9.83,-8.07], tz[-1.73,-0.43], water 2.09..2.12, light top 1.95)
  { cx: -8.76, cy: 2.055, cz: -1.38, rx: 0.48, rz: 0.16, length: 0.22, period: 13.0, phase: 0.00, wiggleSpeed: 8.0, variety: 0 },
  { cx: -8.76, cy: 2.052, cz: -1.38, rx: 0.45, rz: 0.15, length: 0.21, period: 14.5, phase: 1.57, wiggleSpeed: 7.4, variety: 1 },
  { cx: -8.76, cy: 2.058, cz: -1.38, rx: 0.47, rz: 0.15, length: 0.22, period: 15.8, phase: 3.14, wiggleSpeed: 7.1, variety: 2 },
  { cx: -8.76, cy: 2.054, cz: -1.38, rx: 0.44, rz: 0.14, length: 0.20, period: 13.8, phase: 4.71, wiggleSpeed: 8.4, variety: 3 },
  // Apothecary Reflection Pond West Basin (cavity tx[-8.31,-7.25], tz[5.92,6.56], bed 0.810, water 0.865)
  { cx: -7.78, cy: 0.838, cz: 6.24, rx: 0.34, rz: 0.14, length: 0.20, period: 11.5, phase: 0.40, wiggleSpeed: 8.6, variety: 0 },
  { cx: -7.78, cy: 0.836, cz: 6.24, rx: 0.32, rz: 0.13, length: 0.19, period: 12.8, phase: 3.54, wiggleSpeed: 7.9, variety: 1 },
  // Apothecary Reflection Pond East Basin (cavity tx[-5.52,-4.49], tz[5.92,6.56], bed 0.810, water 0.865)
  { cx: -5.005, cy: 0.838, cz: 6.24, rx: 0.33, rz: 0.14, length: 0.20, period: 12.0, phase: 1.10, wiggleSpeed: 8.2, variety: 2 },
  { cx: -5.005, cy: 0.836, cz: 6.24, rx: 0.31, rz: 0.13, length: 0.19, period: 13.4, phase: 4.24, wiggleSpeed: 7.6, variety: 3 },
];

interface VesselOrbitSpec {
  rx: number;
  rz: number;
  period: number;
  dir: 1 | -1;
  phase0: number;
  sternOffset: number;
  wakeLen: number;
  wakeWidth: number;
}

// Outer harbor disjoint elliptical lanes clearing relocated SE buoy [12.0, 0, 11.5], offshore sea stacks & island cliffs
const FERRY_ORBIT: VesselOrbitSpec = { rx: 19.8, rz: 16.8, period: 76, dir: -1, phase0: 0.78, sternOffset: 0.86, wakeLen: 4.6, wakeWidth: 1.95 };
const SAIL_ORBIT: VesselOrbitSpec = { rx: 16.2, rz: 13.9, period: 62, dir: 1, phase0: 2.34, sternOffset: 0.64, wakeLen: 3.3, wakeWidth: 1.32 };
const JUNK_ORBIT: VesselOrbitSpec = { rx: 22.8, rz: 19.6, period: 94.0, dir: 1, phase0: 3.05, sternOffset: 0.90, wakeLen: 4.3, wakeWidth: 1.78 };

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function normalizeTimePhase(timeOfDay: number): number {
  if (!Number.isFinite(timeOfDay)) return 0.86;
  const raw = timeOfDay > 1.001 ? timeOfDay / 24 : timeOfDay;
  return ((raw % 1) + 1) % 1;
}

// Exact 2-sine swell synced to src/shaders/waterShader.ts (r >= 13.9m => shoreDamp = farDamp = 1)
function evalOceanSwell(x: number, z: number, elapsed: number, windStrength: number): number {
  const amp = 0.036 + 0.022 * Math.min(2.0, Math.max(0.0, windStrength));
  const w1 = Math.sin(x * 0.24 + z * 0.19 + elapsed * 1.05);
  const w2 = Math.cos(x * 0.17 - z * 0.29 + elapsed * 0.82);
  return (w1 * 0.62 + w2 * 0.38) * amp;
}

function evalOceanSlopeX(x: number, z: number, elapsed: number, windStrength: number): number {
  const amp = 0.036 + 0.022 * Math.min(2.0, Math.max(0.0, windStrength));
  const dw1 = Math.cos(x * 0.24 + z * 0.19 + elapsed * 1.05) * 0.24;
  const dw2 = -Math.sin(x * 0.17 - z * 0.29 + elapsed * 0.82) * 0.17;
  return (dw1 * 0.62 + dw2 * 0.38) * amp;
}

function evalOceanSlopeZ(x: number, z: number, elapsed: number, windStrength: number): number {
  const amp = 0.036 + 0.022 * Math.min(2.0, Math.max(0.0, windStrength));
  const dw1 = Math.cos(x * 0.24 + z * 0.19 + elapsed * 1.05) * 0.19;
  const dw2 = Math.sin(x * 0.17 - z * 0.29 + elapsed * 0.82) * 0.29;
  return (dw1 * 0.62 + dw2 * 0.38) * amp;
}

type Vec3 = readonly [number, number, number];

class MeshBuilder {
  readonly pos: number[] = [];
  readonly col: number[] = [];
  private readonly tmpColor = new THREE.Color();

  tri(a: Vec3, b: Vec3, c: Vec3, hex: number): void {
    this.tmpColor.setHex(hex, THREE.SRGBColorSpace);
    const { r, g, b: bl } = this.tmpColor;
    this.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    this.col.push(r, g, bl, r, g, bl, r, g, bl);
  }

  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3, hex: number): void {
    this.tri(a, b, c, hex);
    this.tri(a, c, d, hex);
  }

  loftZ(rings: readonly (readonly Vec3[])[], segHexes: readonly number[], capBackHex: number, capFrontHex: number): void {
    const n = rings[0].length;
    for (let s = 0; s < rings.length - 1; s += 1) {
      const r0 = rings[s];
      const r1 = rings[s + 1];
      const hex = segHexes[s] ?? segHexes[segHexes.length - 1];
      for (let i = 0; i < n; i += 1) {
        const j = (i + 1) % n;
        this.quad(r0[i], r0[j], r1[j], r1[i], hex);
      }
    }
    const back = rings[0];
    const front = rings[rings.length - 1];
    for (let i = 1; i < n - 1; i += 1) {
      this.tri(back[0], back[i + 1], back[i], capBackHex);
      this.tri(front[0], front[i], front[i + 1], capFrontHex);
    }
  }

  build(): THREE.BufferGeometry {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    geom.computeVertexNormals();
    return geom;
  }
}

function buildSeagullGeometry(): THREE.BufferGeometry {
  const mb = new MeshBuilder();
  const ALABASTER = 0xf2eee6;
  const MANTLE = 0x737f8a;
  const SLATE_MID = 0x4b5561;
  const CHARCOAL = 0x262a30;
  const BEAK = 0xd89a3c;

  // 1. Fusiform torso + neck + head facing +Z (rings ordered top, -X, bottom, +X)
  const torsoSpec: ReadonlyArray<readonly [number, number, number, number]> = [
    [-0.17, 0.004, 0.012, 0.008],
    [-0.08, 0.002, 0.036, 0.028],
    [0.03, 0.000, 0.048, 0.038],
    [0.12, 0.012, 0.032, 0.026],
    [0.175, 0.024, 0.024, 0.023],
    [0.215, 0.022, 0.012, 0.012],
  ];
  const torsoRings = torsoSpec.map(([z, cy, rx, ry]): Vec3[] => [
    [0, cy + ry, z],
    [-rx, cy, z],
    [0, cy - ry, z],
    [rx, cy, z],
  ]);
  mb.loftZ(torsoRings, [ALABASTER, ALABASTER, ALABASTER, ALABASTER, ALABASTER], ALABASTER, ALABASTER);

  // 2. Tapered ochre beak pyramid (z = +0.212..+0.268)
  const beakTip: Vec3 = [0, 0.018, 0.268];
  const bk = torsoRings[torsoRings.length - 1];
  for (let i = 0; i < 4; i += 1) {
    mb.tri(bk[i], bk[(i + 1) % 4], beakTip, BEAK);
  }

  // 3. Wedge tail fan (z = -0.15..-0.245, thin closed wedge)
  const t0: Vec3[] = [
    [0, 0.010, -0.15],
    [-0.016, 0.004, -0.15],
    [0, -0.003, -0.15],
    [0.016, 0.004, -0.15],
  ];
  const t1: Vec3[] = [
    [0, 0.007, -0.245],
    [-0.056, 0.004, -0.245],
    [0, 0.001, -0.245],
    [0.056, 0.004, -0.245],
  ];
  mb.loftZ([t1, t0], [ALABASTER], ALABASTER, ALABASTER);

  // 4. Swept gull-cambered articulated wings along ±X (wingspan 0.84m, M-dihedral elbow)
  const wingStations: ReadonlyArray<readonly [number, number, number, number, number]> = [
    // [absX, yBase, zLead, zTrail, halfThick]
    [0.036, 0.014, 0.086, -0.074, 0.013],
    [0.195, 0.048, 0.098, -0.062, 0.010],
    [0.320, 0.036, 0.022, -0.106, 0.007],
    [0.420, 0.012, -0.056, -0.132, 0.003],
  ];
  const segTopHex = [MANTLE, SLATE_MID, CHARCOAL];
  const segBotHex = [ALABASTER, ALABASTER, CHARCOAL];

  for (const side of [1, -1] as const) {
    const rings = wingStations.map(([ax, yb, zl, zt, ht]): Vec3[] => {
      const x = side * ax;
      const zm = 0.5 * (zl + zt);
      return [
        [x, yb, zl],
        [x, yb + ht, zm],
        [x, yb, zt],
        [x, yb - ht * 0.55, zm],
      ];
    });
    for (let s = 0; s < rings.length - 1; s += 1) {
      const r0 = rings[s];
      const r1 = rings[s + 1];
      for (let i = 0; i < 4; i += 1) {
        const j = (i + 1) % 4;
        const hex = i < 2 ? segTopHex[s] : segBotHex[s];
        if (side > 0) {
          mb.quad(r0[i], r1[i], r1[j], r0[j], hex);
        } else {
          mb.quad(r0[i], r0[j], r1[j], r1[i], hex);
        }
      }
    }
    const tip = rings[rings.length - 1];
    if (side > 0) {
      mb.tri(tip[0], tip[2], tip[1], CHARCOAL);
      mb.tri(tip[0], tip[3], tip[2], CHARCOAL);
    } else {
      mb.tri(tip[0], tip[1], tip[2], CHARCOAL);
      mb.tri(tip[0], tip[2], tip[3], CHARCOAL);
    }
  }
  return mb.build();
}

function buildKoiGeometry(): THREE.BufferGeometry {
  const mb = new MeshBuilder();
  const VERMILION = 0xf25c2a;
  const IVORY = 0xf6f2ea;
  const GOLD = 0xeab308;
  const SUMI = 0x1f2937;

  // Streamlined tapered koi body in unit length z in [-0.36, +0.50], facing +Z
  const bodySpec: ReadonlyArray<readonly [number, number, number, number]> = [
    [-0.36, 0.000, 0.016, 0.022], // tail peduncle
    [-0.20, 0.002, 0.048, 0.046], // rear flank
    [-0.02, 0.006, 0.088, 0.070], // mid dorsal torso
    [0.18, 0.008, 0.108, 0.078],  // broad koi shoulders
    [0.36, 0.004, 0.076, 0.056],  // head cheeks
    [0.50, -0.002, 0.026, 0.022], // blunt nose
  ];
  const rings = bodySpec.map(([z, cy, rx, ry]): Vec3[] => [
    [0, cy + ry, z],
    [-rx, cy, z],
    [0, cy - ry * 0.78, z],
    [rx, cy, z],
  ]);

  // Paint Nishikigoi saddles & markings directly in vertex COLOR_0 (#F25C2A, #F6F2EA, #EAB308, #1F2937)
  const dorsalBands = [SUMI, IVORY, VERMILION, GOLD, VERMILION];
  for (let s = 0; s < rings.length - 1; s += 1) {
    const r0 = rings[s];
    const r1 = rings[s + 1];
    const topHex = dorsalBands[s];
    for (let i = 0; i < 4; i += 1) {
      const j = (i + 1) % 4;
      const isDorsal = i === 0 || i === 3;
      const hex = isDorsal ? topHex : IVORY;
      mb.quad(r0[i], r0[j], r1[j], r1[i], hex);
    }
  }
  const back = rings[0];
  const front = rings[rings.length - 1];
  mb.tri(back[0], back[2], back[1], SUMI);
  mb.tri(back[0], back[3], back[2], SUMI);
  mb.tri(front[0], front[1], front[2], VERMILION);
  mb.tri(front[0], front[2], front[3], VERMILION);

  // Forked caudal tail fin (z = -0.34..-0.50, twin flared lobes)
  const tailBaseTop: Vec3 = [0, 0.020, -0.35];
  const tailBaseBot: Vec3 = [0, -0.018, -0.35];
  const tailFork: Vec3 = [0, 0.002, -0.43];
  const tailTopTip: Vec3 = [0, 0.072, -0.50];
  const tailBotTip: Vec3 = [0, -0.056, -0.49];
  const tailL: Vec3 = [-0.010, 0.002, -0.36];
  const tailR: Vec3 = [0.010, 0.002, -0.36];
  mb.tri(tailBaseTop, tailL, tailTopTip, IVORY);
  mb.tri(tailL, tailFork, tailTopTip, IVORY);
  mb.tri(tailL, tailBaseBot, tailBotTip, IVORY);
  mb.tri(tailL, tailBotTip, tailFork, IVORY);
  mb.tri(tailBaseTop, tailTopTip, tailR, IVORY);
  mb.tri(tailR, tailTopTip, tailFork, IVORY);
  mb.tri(tailR, tailBotTip, tailBaseBot, IVORY);
  mb.tri(tailR, tailFork, tailBotTip, IVORY);

  // Paired swept pectoral fins (distinctive koi silhouette viewed from above)
  for (const side of [1, -1] as const) {
    const pLead: Vec3 = [side * 0.088, -0.014, 0.22];
    const pTrail: Vec3 = [side * 0.072, -0.018, 0.06];
    const pTip: Vec3 = [side * 0.225, -0.024, 0.04];
    const pMid: Vec3 = [side * 0.165, -0.016, 0.17];
    if (side > 0) {
      mb.quad(pLead, pMid, pTip, pTrail, IVORY);
      mb.quad(pLead, pTrail, pTip, pMid, IVORY);
    } else {
      mb.quad(pLead, pTrail, pTip, pMid, IVORY);
      mb.quad(pLead, pMid, pTip, pTrail, IVORY);
    }
  }

  // Slender dorsal ridge fin
  const dF: Vec3 = [0, 0.076, 0.14];
  const dB: Vec3 = [0, 0.056, -0.14];
  const dTop: Vec3 = [0, 0.118, -0.06];
  const dL: Vec3 = [-0.008, 0.068, 0.0];
  const dR: Vec3 = [0.008, 0.068, 0.0];
  mb.tri(dF, dL, dTop, GOLD);
  mb.tri(dL, dB, dTop, GOLD);
  mb.tri(dF, dTop, dR, GOLD);
  mb.tri(dR, dTop, dB, GOLD);

  return mb.build();
}

function buildWakeGeometry(): THREE.BufferGeometry {
  // Flat ribbon quad in XZ plane: x in [-1, 0] (0 = vessel stern, -1 = wake tail), z in [-0.5, +0.5]
  const geom = new THREE.PlaneGeometry(1, 1, 8, 2);
  geom.rotateX(-Math.PI / 2);
  geom.translate(-0.5, 0, 0);
  return geom;
}

const SEAGULL_VERT = /* glsl */ `
attribute vec3 aFlapData; // x = phase, y = flapSpeed, z = glideBias

uniform float uTime;
uniform float uFlapRateScale;

varying vec3 vColor;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;

void main() {
  vec3 pos = position;
  float wSpan = abs(pos.x);
  float spanNorm = clamp(wSpan / 0.42, 0.0, 1.0);

  // Rhythmic wingbeats alternating with graceful coastal thermal glides
  float glideCycle = sin(uTime * 0.42 + aFlapData.x * 12.56637 + aFlapData.z);
  float glideGate = smoothstep(0.16, 0.72, glideCycle);
  float phase = uTime * aFlapData.y * uFlapRateScale + aFlapData.x * 6.283185;
  float innerBeat = sin(phase);
  float outerBeat = sin(phase - spanNorm * 0.85);
  float flapY = mix(innerBeat, outerBeat, spanNorm) * mix(0.032, 0.21, glideGate) * (spanNorm * sqrt(spanNorm));
  float glideArch = -0.026 * (1.0 - glideGate) * spanNorm * spanNorm;

  pos.y += flapY + glideArch;
  pos.x -= sign(pos.x) * abs(flapY) * 0.15 * spanNorm;

  vec3 nrm = normal;
  nrm.x -= sign(pos.x) * flapY * 1.4 * spanNorm;
  nrm = normalize(nrm);

  vec4 localPos = vec4(pos, 1.0);
  #ifdef USE_INSTANCING
    localPos = instanceMatrix * localPos;
    nrm = mat3(instanceMatrix) * nrm;
  #endif

  vec4 wp = modelMatrix * localPos;
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * nrm);
  vColor = color;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const SEAGULL_FRAG = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform float uBlueprintMix;

varying vec3 vColor;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(cameraPosition - vWorldPos);

  float dayMask = clamp(uEnvWeights.x, 0.0, 1.2);
  float sunVis = smoothstep(-0.10, 0.14, L.y);
  float ndl = max(dot(N, L), 0.0);
  float wrap = clamp((dot(N, L) + 0.35) / 1.35, 0.0, 1.0);

  vec3 skyFill = mix(uHorizonColor * 0.55, uSkyMid * 0.95, clamp(N.y * 0.5 + 0.5, 0.0, 1.0));
  vec3 sunLight = uSunGlowColor * (ndl * 1.15 + wrap * 0.35) * sunVis;
  vec3 nightBounce = uNightWarmTint * (max(-N.y, 0.0) * 0.32 + 0.08) * clamp(uEnvWeights.y, 0.0, 1.8) * 0.35;
  float ndv = 1.0 - max(dot(N, V), 0.0);
  float rim = ndv * ndv * ndv;
  vec3 rimLight = mix(uSkyMid, uSunGlowColor, sunVis) * rim * 0.24;

  vec3 col = vColor * (skyFill * (0.45 + 0.55 * dayMask) + sunLight + nightBounce) + rimLight;
  if (uBlueprintMix > 0.001) {
    vec3 bpGull = vec3(0.014, 0.048, 0.135) + vec3(0.56, 0.86, 0.98) * (0.28 + 0.72 * clamp(rim * 2.2 + max(N.y, 0.0) * 0.35, 0.0, 1.0));
    col = mix(col, bpGull, uBlueprintMix);
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const KOI_VERT = /* glsl */ `
attribute vec3 aSwimData; // x = phase, y = wiggleSpeed, z = variety (0..3)

uniform float uTime;

varying vec3 vColor;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying float vVariety;

void main() {
  vec3 pos = position;
  vLocalPos = pos;

  // Sinusoidal S-curve tail wiggle anchored at steady head/shoulders (z >= +0.20)
  float tailT = clamp((0.20 - pos.z) / 0.70, 0.0, 1.0);
  float wave = sin(uTime * aSwimData.y + aSwimData.x * 6.283185 + pos.z * 7.8);
  pos.x += wave * 0.095 * tailT * tailT;

  vec3 nrm = normal;
  nrm.x -= cos(uTime * aSwimData.y + aSwimData.x * 6.283185 + pos.z * 7.8) * 0.25 * tailT;
  nrm = normalize(nrm);

  vec4 localPos = vec4(pos, 1.0);
  #ifdef USE_INSTANCING
    localPos = instanceMatrix * localPos;
    nrm = mat3(instanceMatrix) * nrm;
  #endif

  vec4 wp = modelMatrix * localPos;
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * nrm);
  vColor = color;
  vVariety = aSwimData.z;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const KOI_FRAG = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform float uBlueprintMix;

varying vec3 vColor;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying float vVariety;

void main() {
  // Canonical Nishikigoi linear-space palette (#F25C2A, #F6F2EA, #EAB308, #1F2937)
  vec3 cVermilion = vec3(0.888, 0.107, 0.023);
  vec3 cIvory     = vec3(0.922, 0.888, 0.823);
  vec3 cGold      = vec3(0.823, 0.451, 0.003);
  vec3 cSumi      = vec3(0.014, 0.022, 0.038);

  float z = vLocalPos.z;
  float dorsal = smoothstep(-0.01, 0.035, vLocalPos.y);
  float headSpot = smoothstep(0.24, 0.36, z) * (1.0 - smoothstep(0.01, 0.07, abs(vLocalPos.x)));
  float midSaddle = smoothstep(-0.12, 0.02, z) * (1.0 - smoothstep(0.14, 0.25, z));
  float tailBand = smoothstep(-0.34, -0.22, z) * (1.0 - smoothstep(-0.16, -0.06, z));

  vec3 pattern = vColor;
  if (vVariety < 0.5) {
    // Kohaku: pearl ivory + vermilion crown & dorsal saddle
    pattern = mix(cIvory, cVermilion, clamp((headSpot + midSaddle) * dorsal, 0.0, 1.0));
  } else if (vVariety < 1.5) {
    // Yamabuki Ogon: luminous golden koi with ivory fins
    float finFade = smoothstep(0.09, 0.16, abs(vLocalPos.x)) + (1.0 - smoothstep(-0.44, -0.34, z));
    pattern = mix(cGold, cIvory, clamp(finFade * 0.85 + (1.0 - dorsal) * 0.25, 0.0, 1.0));
  } else if (vVariety < 2.5) {
    // Showa Calico: ivory base + vermilion saddle + sumi ink tail & shoulder spot
    pattern = mix(cIvory, cVermilion, clamp(midSaddle * dorsal, 0.0, 1.0));
    pattern = mix(pattern, cSumi, clamp((tailBand + headSpot * 0.7) * dorsal, 0.0, 1.0));
  } else {
    // Kinsui / Hi-Utsuri: rich vermilion-gold body with sumi ink tail accent
    pattern = mix(cVermilion, cGold, smoothstep(-0.1, 0.35, z) * 0.55);
    pattern = mix(pattern, cSumi, clamp(tailBand * dorsal * 0.85, 0.0, 1.0));
  }
  vec3 albedo = mix(vColor, pattern, 0.78);

  vec3 N = normalize(vWorldNormal);
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float sunVis = smoothstep(-0.12, 0.14, L.y);
  float ndl = max(dot(N, L), 0.0);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0001), 42.0) * 0.45 * sunVis;

  vec3 ambient = mix(uHorizonColor * 0.45, uSkyMid * 0.75 + vec3(0.18), clamp(uEnvWeights.x, 0.0, 1.0));
  vec3 lantern = uNightWarmTint * clamp(uEnvWeights.y, 0.0, 1.8) * 0.42;
  vec3 col = albedo * (ambient + uSunGlowColor * ndl * 0.95 * sunVis + lantern) + vec3(spec);
  if (uBlueprintMix > 0.001) {
    float kRim = pow(1.0 - max(dot(N, V), 0.0), 2.2);
    vec3 bpKoi = vec3(0.012, 0.044, 0.125) + vec3(0.56, 0.86, 0.98) * (0.26 + 0.64 * kRim) + vec3(0.92, 0.62, 0.20) * 0.24;
    col = mix(col, bpKoi, uBlueprintMix);
  }

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const WAKE_VERT = /* glsl */ `
uniform float uTime;
uniform float uWindStrength;
uniform float uTideOffset;
uniform float uBlueprintMix;

varying vec2 vUv;

void main() {
  vUv = uv;
  vec4 localPos = vec4(position, 1.0);
  #ifdef USE_INSTANCING
    localPos = instanceMatrix * localPos;
  #endif

  vec4 wp = modelMatrix * localPos;
  // Hug exact ocean swell + V4 coastal tide from waterShader.ts (0 z-fighting)
  float swellAmp = 0.036 + 0.022 * clamp(uWindStrength, 0.0, 2.0);
  float w1 = sin(wp.x * 0.24 + wp.z * 0.19 + uTime * 1.05);
  float w2 = cos(wp.x * 0.17 - wp.z * 0.29 + uTime * 0.82);
  wp.y = 0.035 + uTideOffset * (1.0 - uBlueprintMix) + (w1 * 0.62 + w2 * 0.38) * swellAmp;

  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const WAKE_FRAG = /* glsl */ `
uniform float uTime;
uniform vec3 uHorizonColor;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform float uWaterIrradiance;
uniform float uBlueprintMix;

varying vec2 vUv;

void main() {
  // along = 0.0 at stern -> 1.0 at far wake tail; across in [-1, +1] across beam
  float along = 1.0 - vUv.x;
  float across = vUv.y * 2.0 - 1.0;

  // Crisp Kelvin V-chevron foam arms widening aft from vessel stern
  float halfSpread = 0.14 + along * 0.72;
  float armDist = abs(abs(across) - halfSpread);
  float armWidth = mix(28.0, 12.0, along);
  float vArms = exp(-armDist * armDist * armWidth);

  // Inner foaming keel / prop-wash feathering down centerline
  float centerWash = exp(-across * across * 16.0) * (1.0 - along * 0.62) * 0.48;

  // Scrolling transverse wake wavelets & organic lacy breakup
  float ripple = 0.62 + 0.38 * sin(along * 22.0 - uTime * 5.2 + abs(across) * 9.0);
  float lacy = 0.74 + 0.26 * cos(along * 38.0 - uTime * 3.4 - across * 13.0);

  float env = smoothstep(0.0, 0.10, along)
            * (1.0 - smoothstep(0.36, 1.0, along))
            * (1.0 - smoothstep(0.76, 1.0, abs(across)));
  float foam = (vArms * 0.88 * ripple + centerWash * lacy) * env;
  float alpha = clamp(foam * 0.48, 0.0, 0.46);
  if (alpha < 0.006) discard;

  // Match shoreline foam palette from waterShader.ts + subtle twilight lantern glint
  vec3 foamTint = uHorizonColor * 0.42 + vec3(0.58) * max(uWaterIrradiance, 0.22);
  foamTint += uNightWarmTint * clamp(uEnvWeights.y, 0.0, 1.5) * 0.04;
  if (uBlueprintMix > 0.001) {
    foamTint = mix(foamTint, vec3(0.52, 0.82, 1.0), uBlueprintMix);
    alpha *= mix(1.0, 0.72, uBlueprintMix);
  }

  gl_FragColor = vec4(foamTint, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

function resolvePivot(
  world: LoadedIslandWorld,
  scene: THREE.Scene,
  name: string,
): THREE.Object3D | null {
  const obj =
    world.pivots.get(name) ??
    world.root.getObjectByName(name) ??
    scene.getObjectByName(name) ??
    null;
  if (obj) {
    obj.matrixAutoUpdate = true;
  }
  return obj;
}

export function createEcologySystem(
  scene: THREE.Scene,
  world: LoadedIslandWorld,
  isMobile: boolean,
  envUniforms?: SharedEnvUniforms,
): EcologyController {
  const group = new THREE.Group();
  group.name = 'CP_Ecology_Group';

  // Shared ecology shader uniforms (updated in-place from timeOfDay + weather, 0 allocations/frame)
  const uTime = { value: 0 };
  const uSunDir = { value: new THREE.Vector3(0.4, 0.6, 0.6).normalize() };
  const uSkyMid = { value: new THREE.Color('#1D3251') };
  const uHorizonColor = { value: new THREE.Color('#2F4A6E') };
  const uSunGlowColor = { value: new THREE.Color('#7496C4') };
  const uNightWarmTint = { value: new THREE.Color('#FFB25B') };
  const uEnvWeights = { value: new THREE.Vector4(0.18, 1.6, 0.68, 0.0) };
  const uWaterIrradiance = { value: 0.34 };
  const uWindStrength = { value: 0.45 };
  const uFlapRateScale = { value: 1.0 };
  const skyDomeObj = scene.getObjectByName('Sky_Dome') as THREE.Mesh | undefined;
  const skyBpUniform = (
    skyDomeObj?.material as THREE.ShaderMaterial | undefined
  )?.uniforms?.uBlueprintMix as { value: number } | undefined;
  const uBlueprintMix = envUniforms?.uBlueprintMix ?? skyBpUniform ?? { value: 0.0 };
  const oceanObj = scene.getObjectByName('Ocean_Water') as THREE.Mesh | undefined;
  const oceanTideUniform = (
    oceanObj?.material as THREE.ShaderMaterial | undefined
  )?.uniforms?.uTideOffset as { value: number } | undefined;
  const uTideOffset = envUniforms?.uTideOffset ?? oceanTideUniform ?? { value: 0.0 };

  // 1. CP_Seagull_Flock (10 Desktop / 6 Mobile, 1 draw call, customProgramCacheKey 'cp-seagull-v2')
  const gullGeom = buildSeagullGeometry();
  const flapData = new Float32Array(GULL_DESKTOP * 3);
  for (let i = 0; i < GULL_DESKTOP; i += 1) {
    const spec = GULL_ORBITS[i];
    flapData[i * 3] = (spec.phase / TAU) % 1;
    flapData[i * 3 + 1] = spec.flapSpeed;
    flapData[i * 3 + 2] = i * 1.37;
  }
  gullGeom.setAttribute('aFlapData', new THREE.InstancedBufferAttribute(flapData, 3));

  const gullMat = new THREE.ShaderMaterial({
    name: 'Mat_CP_Seagull',
    vertexShader: SEAGULL_VERT,
    fragmentShader: SEAGULL_FRAG,
    vertexColors: true,
    uniforms: {
      uTime,
      uFlapRateScale,
      uSunDir,
      uSkyMid,
      uHorizonColor,
      uSunGlowColor,
      uNightWarmTint,
      uEnvWeights,
      uBlueprintMix,
    },
    transparent: false,
    depthWrite: true,
    side: THREE.FrontSide,
  });
  gullMat.customProgramCacheKey = () => 'cp-seagull-v2';

  const gullMesh = new THREE.InstancedMesh(gullGeom, gullMat, GULL_DESKTOP);
  gullMesh.name = 'CP_Seagull_Flock';
  gullMesh.count = isMobile ? GULL_MOBILE : GULL_DESKTOP;
  gullMesh.frustumCulled = false;
  gullMesh.castShadow = false;
  gullMesh.receiveShadow = false;

  // 2. CP_Koi_School (8 koi across JP Onsen + Apothecary basins, 1 draw call, 'cp-koi-v2')
  const koiGeom = buildKoiGeometry();
  const swimData = new Float32Array(KOI_COUNT * 3);
  for (let i = 0; i < KOI_COUNT; i += 1) {
    const spec = KOI_SPECS[i];
    swimData[i * 3] = (spec.phase / TAU) % 1;
    swimData[i * 3 + 1] = spec.wiggleSpeed;
    swimData[i * 3 + 2] = spec.variety;
  }
  koiGeom.setAttribute('aSwimData', new THREE.InstancedBufferAttribute(swimData, 3));

  const koiMat = new THREE.ShaderMaterial({
    name: 'Mat_CP_Koi',
    vertexShader: KOI_VERT,
    fragmentShader: KOI_FRAG,
    vertexColors: true,
    uniforms: {
      uTime,
      uSunDir,
      uSkyMid,
      uHorizonColor,
      uSunGlowColor,
      uNightWarmTint,
      uEnvWeights,
      uBlueprintMix,
    },
    transparent: false,
    depthWrite: true,
    side: THREE.FrontSide,
  });
  koiMat.customProgramCacheKey = () => 'cp-koi-v2';

  const koiMesh = new THREE.InstancedMesh(koiGeom, koiMat, KOI_COUNT);
  koiMesh.name = 'CP_Koi_School';
  koiMesh.count = KOI_COUNT;
  koiMesh.frustumCulled = false;
  koiMesh.castShadow = false;
  koiMesh.receiveShadow = false;
  koiMesh.renderOrder = 0; // Renders cleanly beneath transparent Mat_Water_Onsen (renderOrder = 1)

  // 3. CP_Vessel_Wakes (3-instance foaming V-wake ribbons at y = 0.035m, 1 draw call, 'cp-wake-v2')
  const wakeGeom = buildWakeGeometry();
  const wakeMat = new THREE.ShaderMaterial({
    name: 'Mat_CP_Vessel_Wakes',
    vertexShader: WAKE_VERT,
    fragmentShader: WAKE_FRAG,
    uniforms: {
      uTime,
      uWindStrength,
      uTideOffset,
      uHorizonColor,
      uNightWarmTint,
      uEnvWeights,
      uWaterIrradiance,
      uBlueprintMix,
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    side: THREE.DoubleSide,
  });
  wakeMat.customProgramCacheKey = () => 'cp-wake-v4';

  const wakeMesh = new THREE.InstancedMesh(wakeGeom, wakeMat, VESSEL_WAKE_COUNT);
  wakeMesh.name = 'CP_Vessel_Wakes';
  wakeMesh.count = VESSEL_WAKE_COUNT;
  wakeMesh.frustumCulled = false;
  wakeMesh.castShadow = false;
  wakeMesh.receiveShadow = false;
  wakeMesh.renderOrder = 1;

  // Strictly 3 draw calls added to the scene
  group.add(gullMesh, koiMesh, wakeMesh);
  scene.add(group);

  // Resolve existing GLB ambient pivots (+0 draw calls)
  const ferryPivot = resolvePivot(world, scene, 'Pivot_Star_Ferry');
  const junkPivot = resolvePivot(world, scene, 'Pivot_HK_Junk');
  const sailPivot = resolvePivot(world, scene, 'Pivot_Harbor_Sailboat');
  const norenPivot = resolvePivot(world, scene, 'Pivot_JP_Noren');
  if (ferryPivot) ferryPivot.rotation.order = 'YZX';
  if (junkPivot) junkPivot.rotation.order = 'YZX';
  if (sailPivot) sailPivot.rotation.order = 'YZX';
  const norenBaseRx = norenPivot ? norenPivot.rotation.x : 0;

  // Pre-allocated live vessel raycast targets for poiRaycast.ts (0 allocs per call)
  const vesselTargets: HarborVesselTarget[] = [];
  if (ferryPivot) {
    vesselTargets.push({ id: 'star_ferry', object: ferryPivot, radius: 1.55, yOffset: 0.55 });
  }
  if (junkPivot) {
    vesselTargets.push({ id: 'hk_junk', object: junkPivot, radius: 1.65, yOffset: 0.72 });
  }
  if (sailPivot) {
    vesselTargets.push({ id: 'harbor_sailboat', object: sailPivot, radius: 1.25, yOffset: 0.65 });
  }

  // Pre-allocated scratch buffers (0 B/frame heap allocations)
  const scratchDiurnal: DiurnalState = evaluateDiurnalState(0.86);
  const scratchPos = new THREE.Vector3();
  const scratchQuat = new THREE.Quaternion();
  const scratchScale = new THREE.Vector3();
  const scratchEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  const scratchMat = new THREE.Matrix4();

  let gullRadiusOffset = 0;
  let gullAltOffset = 0;
  let disposed = false;

  function updateVesselAndWake(
    pivot: THREE.Object3D | null,
    wakeIndex: number,
    orbit: VesselOrbitSpec,
    elapsed: number,
    windStrength: number,
    extraHeel: number,
    tideY: number,
  ): void {
    const omega = (TAU / orbit.period) * orbit.dir;
    const theta = orbit.phase0 + elapsed * omega;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    const x = orbit.rx * cosT;
    const z = orbit.rz * sinT;
    const vx = -orbit.rx * sinT * omega;
    const vz = orbit.rz * cosT * omega;
    const speed = Math.hypot(vx, vz) || 1;
    const fx = vx / speed;
    const fz = vz / speed;
    const yaw = Math.atan2(-vz, vx);

    if (pivot) {
      const waveBob = evalOceanSwell(x, z, elapsed, windStrength);
      const dhdx = evalOceanSlopeX(x, z, elapsed, windStrength);
      const dhdz = evalOceanSlopeZ(x, z, elapsed, windStrength);
      const pitch = (dhdx * fx + dhdz * fz) * 0.65;
      const roll = -(dhdx * -fz + dhdz * fx) * 0.75 + extraHeel;
      pivot.position.set(x, waveBob + tideY, z);
      pivot.rotation.set(roll, yaw, pitch);
    }

    scratchPos.set(x - fx * orbit.sternOffset, 0.035 + tideY, z - fz * orbit.sternOffset);
    scratchEuler.set(0, yaw, 0, 'YXZ');
    scratchQuat.setFromEuler(scratchEuler);
    if (pivot) {
      scratchScale.set(orbit.wakeLen, 1, orbit.wakeWidth);
    } else {
      scratchScale.set(0, 0, 0);
    }
    scratchMat.compose(scratchPos, scratchQuat, scratchScale);
    wakeMesh.setMatrixAt(wakeIndex, scratchMat);
  }

  let lastElapsed = 0;
  let lastTimeOfDay = 0.86;
  let lastWeather: EcologyWeatherInput = undefined;
  let lastSeason = 0;

  function updateGulls(elapsed: number, count: number): void {
    for (let i = 0; i < count; i += 1) {
      const g = GULL_ORBITS[i];
      const omega = (TAU / g.period) * g.dir;
      const theta = g.phase + elapsed * omega;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const rx = g.rx + gullRadiusOffset;
      const rz = g.rz + gullRadiusOffset * 0.9;
      const x = g.cx + rx * cosT;
      const z = g.cz + rz * sinT;
      const tiltArg = theta + g.tiltPhase;
      const bobArg = elapsed * 0.55 + g.phase * 2.0;
      const y = g.baseY + gullAltOffset + g.tiltAmp * Math.sin(tiltArg) + g.bobAmp * Math.sin(bobArg);

      const vx = -rx * sinT * omega;
      const vz = rz * cosT * omega;
      const vy = g.tiltAmp * Math.cos(tiltArg) * omega + g.bobAmp * 0.55 * Math.cos(bobArg);
      const vHoriz = Math.hypot(vx, vz) || 1;

      const yaw = Math.atan2(vx, vz);
      const pitch = -Math.atan2(vy, vHoriz) * 0.85;
      const bankRoll = g.dir * (0.22 + 0.04 * Math.sin(tiltArg));

      scratchPos.set(x, y, z);
      scratchEuler.set(pitch, yaw, bankRoll, 'YXZ');
      scratchQuat.setFromEuler(scratchEuler);
      scratchScale.set(g.scale, g.scale, g.scale);
      scratchMat.compose(scratchPos, scratchQuat, scratchScale);
      gullMesh.setMatrixAt(i, scratchMat);
    }
    gullMesh.instanceMatrix.needsUpdate = true;
  }

  function update(
    dt: number,
    elapsed: number,
    timeOfDay: number,
    weather?: EcologyWeatherInput,
    season = 0,
    tideOffset?: number,
  ): void {
    if (disposed) return;
    lastElapsed = elapsed;
    lastTimeOfDay = timeOfDay;
    lastWeather = weather;
    lastSeason = season;

    const safeDt = dt > 0 ? Math.min(dt, 0.1) : 0.016;
    const phase = normalizeTimePhase(timeOfDay);
    const diurnal = evaluateDiurnalState(phase, scratchDiurnal);

    const rain = clamp01(weather?.rainWeight ?? (weather && 'rain' in weather ? weather.rain : undefined) ?? 0);
    const windNorm = clamp01(weather?.windNorm ?? (weather && 'wind' in weather ? weather.wind : undefined) ?? 0.25);
    const sNorm = ((season % 4) + 4) % 4;
    const winterDist = Math.min(Math.abs(sNorm - 3), 4 - Math.abs(sNorm - 3));
    const winterW = clamp01(1 - winterDist);
    const windStrength = Math.min(2.0, Math.max(0.15, 0.35 + windNorm * 1.35 + winterW * 0.16));

    // Sync shared shader uniforms in-place
    uTime.value = elapsed;
    uSunDir.value.copy(diurnal.sunDir);
    uSkyMid.value.copy(diurnal.skyMid);
    uHorizonColor.value.copy(diurnal.horizonColor);
    uSunGlowColor.value.copy(diurnal.sunGlowColor);
    uNightWarmTint.value.copy(diurnal.nightWarmTint);
    uEnvWeights.value.set(diurnal.daySkyWeight, diurnal.nightWarmWeight, diurnal.nightStarWeight, 0);
    uWaterIrradiance.value = diurnal.waterIrradiance;
    uWindStrength.value = windStrength;

    // 1. Seagull thermal orbits (gently widen & calm wingbeats in heavy rain or deep midnight)
    const sereneFactor = Math.max(rain > 0.5 ? (rain - 0.5) * 2 : 0, diurnal.nightStarWeight > 0.65 ? (diurnal.nightStarWeight - 0.65) / 0.35 : 0);
    const damp = 1 - Math.exp(-1.8 * safeDt);
    gullRadiusOffset += (sereneFactor * 1.8 - gullRadiusOffset) * damp;
    gullAltOffset += (winterW * 0.32 - gullAltOffset) * damp;
    uFlapRateScale.value = 1.0 - sereneFactor * 0.24;
    updateGulls(elapsed, gullMesh.count);

    // 2. Koi schools inside audited JP Onsen & Apothecary pond cavities (0 clipping)
    for (let i = 0; i < KOI_COUNT; i += 1) {
      const k = KOI_SPECS[i];
      const omega = TAU / k.period;
      const ang = k.phase + elapsed * omega;
      const x = k.cx + k.rx * Math.sin(ang);
      const z = k.cz + k.rz * Math.sin(2 * ang);
      const y = k.cy + Math.sin(elapsed * 0.85 + k.phase * 2.3) * 0.003;
      const vx = k.rx * Math.cos(ang) * omega;
      const vz = 2 * k.rz * Math.cos(2 * ang) * omega;
      const yaw = Math.atan2(vx, vz);

      scratchPos.set(x, y, z);
      scratchEuler.set(0, yaw, 0, 'YXZ');
      scratchQuat.setFromEuler(scratchEuler);
      scratchScale.set(k.length, k.length, k.length);
      scratchMat.compose(scratchPos, scratchQuat, scratchScale);
      koiMesh.setMatrixAt(i, scratchMat);
    }
    koiMesh.instanceMatrix.needsUpdate = true;

    // 3. Harbor vessels & synchronized foaming V-wakes (3 instances in 1 draw call, locked to uTideOffset)
    if (typeof tideOffset === 'number' && !envUniforms && !oceanTideUniform) {
      uTideOffset.value = tideOffset;
    }
    const rawTide = typeof tideOffset === 'number' ? tideOffset : uTideOffset.value;
    const liveTide = rawTide * (1 - clamp01(uBlueprintMix.value));
    updateVesselAndWake(ferryPivot, 0, FERRY_ORBIT, elapsed, windStrength, 0, liveTide);
    const sailHeel = 0.075 + 0.068 * windNorm + 0.022 * Math.sin(elapsed * 0.65 + 0.5);
    updateVesselAndWake(sailPivot, 1, SAIL_ORBIT, elapsed, windStrength, sailHeel, liveTide);
    const junkRoll = 0.038 + 0.042 * windNorm + 0.028 * Math.sin(elapsed * 0.52 + 1.4);
    updateVesselAndWake(junkPivot, 2, JUNK_ORBIT, elapsed, windStrength, junkRoll, liveTide);
    wakeMesh.instanceMatrix.needsUpdate = true;

    // 4. JP Onsen Terracotta Noren asymmetric ocean-breeze sway around local rotation.x
    if (norenPivot) {
      const windAmp = (0.048 + 0.082 * windNorm + 0.026 * rain) * (1 + winterW * 0.14);
      const gust = 0.5 + 0.5 * Math.sin(elapsed * 0.47 + 0.9);
      const breeze =
        0.36 * gust +
        0.62 * Math.sin(elapsed * 1.65) +
        0.28 * Math.sin(elapsed * 3.12 + 0.85) +
        0.11 * Math.sin(elapsed * 5.3 + 2.1);
      norenPivot.rotation.x = norenBaseRx + breeze * windAmp;
    }
  }

  function setTier(nextMobile: boolean): void {
    if (disposed) return;
    gullMesh.count = nextMobile ? GULL_MOBILE : GULL_DESKTOP;
    if (!nextMobile) {
      updateGulls(lastElapsed, GULL_DESKTOP);
    }
  }

  function getVesselTargets(): ReadonlyArray<HarborVesselTarget> {
    return vesselTargets;
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    vesselTargets.length = 0;
    gullGeom.dispose();
    gullMat.dispose();
    koiGeom.dispose();
    koiMat.dispose();
    wakeGeom.dispose();
    wakeMat.dispose();
    group.clear();
    group.removeFromParent();
  }

  // Initialize valid non-zero instance transforms for all 10 gulls, 8 koi & 3 wakes before prewarm()
  updateGulls(0, GULL_DESKTOP);
  update(0.016, lastElapsed, lastTimeOfDay, lastWeather, lastSeason);

  return { group, update, setTier, getVesselTargets, dispose };
}
