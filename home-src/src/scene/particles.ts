import * as THREE from 'three';
import {
  CABIN_ARCHITECTURE,
  CABIN_AREAS_BY_ID,
  CABIN_PROPS_BY_NAME,
} from './cabinContract';

export interface ParticleFrameParams {
  time: number;
  dt: number;
  seasonValue: number;
  dayFactor: number;
  fireplaceOn: boolean;
  hearthIntensity: number;
  chimneySmokeIntensity: number;
  reducedMotion?: boolean;
  readonly hearthStage?: 0 | 1 | 2;
  readonly terraceTubOn?: boolean;
  readonly espressoBrewing?: boolean;
  readonly espressoSteamLevel?: number;
  readonly cutawayFactor?: number;
  readonly isInterior?: boolean;
  readonly isMobile?: boolean;
  readonly cameraDistance?: number;
}

export type SeasonParticlesUpdateParams = ParticleFrameParams;

export interface SeasonParticlesOptions {
  readonly terraceTubWater?: THREE.Mesh | null;
}

export interface SeasonParticlesController {
  group: THREE.Group;
  update(params: ParticleFrameParams): void;
  bindTerraceTubWater(mesh: THREE.Mesh | null): void;
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Constants & Spatial Bounds (derived strictly from cabinContract.ts)
// ---------------------------------------------------------------------------

const PETAL_COUNT = 240;
const FIREFLY_COUNT = 90;
const LEAF_COUNT = 210;
const SNOW_COUNT = 650;
const FLAME_TONGUE_COUNT = 14;
const EMBER_SPARK_COUNT = 40;
const COAL_EMBER_COUNT = 24;
const SMOKE_PUFF_COUNT = 52;
const TUB_STEAM_COUNT = 28;
const ESPRESSO_STEAM_COUNT = 14;
const INTERIOR_DUST_COUNT = 90;

const SNOW_VOLUME_MIN = new THREE.Vector3(-9.0, 0.0, -8.5);
const SNOW_VOLUME_SIZE = new THREE.Vector3(18.0, 11.0, 17.0);

const WALL_EXCLUSION_MARGIN = 0.14;

/**
 * Watertight 4-box + sloped-roof interior exclusion derived from `CABIN_ARCHITECTURE`.
 * Strictly excludes Living (ground + double-height atrium), Study, Wellness, Loft Bedroom,
 * and the solid Chimney Flue, while allowing outdoor snow/petals/leaves onto the open
 * Upper Roof Terrace, Wellness Roof Canopy, Front/East Decks, and Yard.
 */
function buildCabinExclusionUniforms() {
  const ground = CABIN_ARCHITECTURE.floors.groundCabin.box;
  const living = CABIN_AREAS_BY_ID.living.box3;
  const loft = CABIN_ARCHITECTURE.floors.loftMezzanine.footprint;
  const terrace = CABIN_ARCHITECTURE.floors.upperRoofTerrace.box;
  const flue = CABIN_ARCHITECTURE.chimney.flueBox;
  const roofSlope = CABIN_ARCHITECTURE.roof.slopePlane;
  const wellnessPlate = CABIN_ARCHITECTURE.roof.plates.find(
    (p) => p.id === 'Roof_Wellness_Canopy',
  );
  const groundRoofTopY = wellnessPlate?.flatYMax ?? CABIN_ARCHITECTURE.loftFloorY + 0.08;

  return {
    uRoofParams: {
      value: new THREE.Vector4(
        roofSlope.referenceZ,
        roofSlope.soffitBaseY,
        roofSlope.slopePerMeterZ,
        roofSlope.thickness,
      ),
    },
    uExclGroundMin: {
      value: new THREE.Vector3(
        ground.min[0] - WALL_EXCLUSION_MARGIN,
        -0.25,
        ground.min[2] - WALL_EXCLUSION_MARGIN,
      ),
    },
    uExclGroundMax: {
      value: new THREE.Vector3(
        ground.max[0] + WALL_EXCLUSION_MARGIN,
        groundRoofTopY + 0.04,
        ground.max[2] + WALL_EXCLUSION_MARGIN,
      ),
    },
    uExclAtriumMin: {
      value: new THREE.Vector3(
        living.min[0] - WALL_EXCLUSION_MARGIN,
        CABIN_ARCHITECTURE.groundCeilingY,
        terrace.max[2] - WALL_EXCLUSION_MARGIN,
      ),
    },
    uExclAtriumMaxXZ: {
      value: new THREE.Vector2(
        living.max[0] + WALL_EXCLUSION_MARGIN,
        living.max[2] + WALL_EXCLUSION_MARGIN,
      ),
    },
    uExclLoftMin: {
      value: new THREE.Vector3(
        loft.min[0] - WALL_EXCLUSION_MARGIN,
        loft.min[1],
        loft.min[2] - WALL_EXCLUSION_MARGIN,
      ),
    },
    uExclLoftMaxXZ: {
      value: new THREE.Vector2(
        loft.max[0] + WALL_EXCLUSION_MARGIN,
        loft.max[2] + WALL_EXCLUSION_MARGIN,
      ),
    },
    uExclFlueMin: {
      value: new THREE.Vector3(flue.min[0] - 0.08, 0.28, flue.min[2] - 0.08),
    },
    uExclFlueMax: {
      value: new THREE.Vector3(flue.max[0] + 0.08, flue.max[1] + 0.05, flue.max[2] + 0.08),
    },
  };
}

// ---------------------------------------------------------------------------
// Shared GLSL Helpers (WebGL2 & Mobile Safari WebKit Safe)
// ---------------------------------------------------------------------------

const CABIN_EXCLUSION_GLSL = /* glsl */ `
uniform vec4 uRoofParams;
uniform vec3 uExclGroundMin;
uniform vec3 uExclGroundMax;
uniform vec3 uExclAtriumMin;
uniform vec2 uExclAtriumMaxXZ;
uniform vec3 uExclLoftMin;
uniform vec2 uExclLoftMaxXZ;
uniform vec3 uExclFlueMin;
uniform vec3 uExclFlueMax;

float sdBox3(vec3 p, vec3 bMin, vec3 bMax) {
  vec3 center = 0.5 * (bMin + bMax);
  vec3 halfExt = 0.5 * (bMax - bMin);
  vec3 d = abs(p - center) - halfExt;
  return length(max(d, 0.0)) + min(max(d.x, max(d.y, d.z)), 0.0);
}

// Returns 0.0 strictly inside enclosed warm rooms & chimney flue; smooth 0.28m exterior cushion.
float cabinExclusionMask(vec3 p) {
  float roofTopY = uRoofParams.y + uRoofParams.z * (p.z - uRoofParams.x) + uRoofParams.w + 0.05;
  float dGround = sdBox3(p, uExclGroundMin, uExclGroundMax);
  float dAtrium = sdBox3(p, uExclAtriumMin, vec3(uExclAtriumMaxXZ.x, roofTopY, uExclAtriumMaxXZ.y));
  float dLoft   = sdBox3(p, uExclLoftMin,   vec3(uExclLoftMaxXZ.x,   roofTopY, uExclLoftMaxXZ.y));
  float dFlue   = sdBox3(p, uExclFlueMin, uExclFlueMax);
  float dMin = min(min(dGround, dAtrium), min(dLoft, dFlue));
  return smoothstep(0.0, 0.28, dMin);
}
`;

const EULER_ROTATE_GLSL = /* glsl */ `
mat3 rotateXYZ(vec3 ang) {
  float cx = cos(ang.x);
  float sx = sin(ang.x);
  float cy = cos(ang.y);
  float sy = sin(ang.y);
  float cz = cos(ang.z);
  float sz = sin(ang.z);

  mat3 rx = mat3(
    1.0, 0.0, 0.0,
    0.0,  cx, -sx,
    0.0,  sx,  cx
  );
  mat3 ry = mat3(
     cy, 0.0,  sy,
    0.0, 1.0, 0.0,
    -sy, 0.0,  cy
  );
  mat3 rz = mat3(
     cz, -sz, 0.0,
     sz,  cz, 0.0,
    0.0, 0.0, 1.0
  );
  return ry * rx * rz;
}
`;

const NOISE_FBM_GLSL = /* glsl */ `
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm3(vec2 p) {
  float v = 0.0;
  float amp = 0.55;
  for (int i = 0; i < 3; i++) {
    v += amp * valueNoise(p);
    p = p * 2.07 + vec2(1.7, 3.1);
    amp *= 0.48;
  }
  return v;
}
`;

// ---------------------------------------------------------------------------
// Deterministic Seeded PRNG & Season Math Utilities
// ---------------------------------------------------------------------------

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstepRange(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function cyclicSeasonWeight(seasonValue: number, center: number, inner = 0.2, outer = 0.85): number {
  const s = ((seasonValue % 4) + 4) % 4;
  let d = Math.abs(s - center);
  if (d > 2) d = 4 - d;
  const t = clamp01((d - inner) / (outer - inner));
  return 1 - t * t * (3 - 2 * t);
}

function assignOversizedBounds(
  geometry: THREE.BufferGeometry,
  center: THREE.Vector3,
  radius: number,
  mesh?: THREE.InstancedMesh,
): void {
  const sphere = new THREE.Sphere(center.clone(), radius);
  geometry.boundingSphere = sphere;
  geometry.boundingBox = new THREE.Box3(
    new THREE.Vector3(center.x - radius, center.y - radius, center.z - radius),
    new THREE.Vector3(center.x + radius, center.y + radius, center.z + radius),
  );
  if (mesh) {
    mesh.boundingSphere = sphere.clone();
    mesh.boundingBox = geometry.boundingBox.clone();
  }
}

function initIdentityInstanceMatrices(mesh: THREE.InstancedMesh, count: number): void {
  const identity = new THREE.Matrix4();
  for (let i = 0; i < count; i++) {
    mesh.setMatrixAt(i, identity);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// Custom Lightweight Procedural Geometries
// ---------------------------------------------------------------------------

/** Curved notched cherry blossom petal geometry (9 verts, 8 tris). */
function createSakuraPetalGeometry(): THREE.BufferGeometry {
  const positions = new Float32Array([
    // 0: stem base
    0.0, -0.036, 0.003,
    // 1: lower-left rim
    -0.020, -0.012, -0.004,
    // 2: lower-right rim
    0.020, -0.012, -0.004,
    // 3: cupped center belly
    0.0, 0.002, 0.007,
    // 4: upper-left widest rim
    -0.027, 0.016, -0.005,
    // 5: upper-right widest rim
    0.027, 0.016, -0.005,
    // 6: left tip lobe
    -0.013, 0.038, 0.002,
    // 7: notched sakura tip center
    0.0, 0.028, 0.004,
    // 8: right tip lobe
    0.013, 0.038, 0.002,
  ]);

  const uvs = new Float32Array([
    0.5, 0.0,
    0.15, 0.32,
    0.85, 0.32,
    0.5, 0.52,
    0.0, 0.7,
    1.0, 0.7,
    0.26, 1.0,
    0.5, 0.86,
    0.74, 1.0,
  ]);

  const indices = new Uint16Array([
    0, 3, 1,
    0, 2, 3,
    1, 3, 4,
    3, 2, 5,
    4, 3, 7,
    3, 5, 7,
    4, 7, 6,
    7, 5, 8,
  ]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  geo.computeVertexNormals();
  return geo;
}

/** Lobed/diamond Nordic maple leaf geometry (8 verts, 8 tris). */
function createMapleLeafGeometry(): THREE.BufferGeometry {
  const positions = new Float32Array([
    // 0: petiole stem base
    0.0, -0.052, 0.004,
    // 1: left lateral lobe tip
    -0.062, -0.006, -0.008,
    // 2: right lateral lobe tip
    0.062, -0.006, -0.008,
    // 3: lower midrib spine
    0.0, -0.008, 0.009,
    // 4: left upper sinus notch
    -0.022, 0.016, 0.002,
    // 5: right upper sinus notch
    0.022, 0.016, 0.002,
    // 6: upper midrib spine
    0.0, 0.024, 0.007,
    // 7: tall central maple apex tip
    0.0, 0.068, -0.007,
  ]);

  const uvs = new Float32Array([
    0.5, 0.0,
    0.0, 0.38,
    1.0, 0.38,
    0.5, 0.36,
    0.32, 0.56,
    0.68, 0.56,
    0.5, 0.63,
    0.5, 1.0,
  ]);

  const indices = new Uint16Array([
    0, 3, 1,
    0, 2, 3,
    1, 3, 4,
    3, 2, 5,
    3, 6, 4,
    3, 5, 6,
    4, 6, 7,
    6, 5, 7,
  ]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  geo.computeVertexNormals();
  return geo;
}

/** Tapered curved flame tongue sheet (4x7 grid = 56 tris) anchored at Y=0..1. */
function createFlameSheetGeometry(): THREE.BufferGeometry {
  const cols = 4;
  const rows = 7;
  const vertCount = (cols + 1) * (rows + 1);
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  let vp = 0;
  let uvP = 0;
  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    // Teardrop width envelope: plump near base, delicate tapered tip
    const widthScale = (0.35 + 0.78 * Math.sin(v * Math.PI * 0.85 + 0.12)) * (1.0 - 0.72 * Math.pow(v, 1.7));
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const sx = (u - 0.5) * widthScale;
      // Subtle organic concave cup along Z so flame sheets catch volume from all angles
      const sz = -0.14 * (sx * sx * 4.0) + 0.04 * Math.sin(v * Math.PI);
      positions[vp++] = sx;
      positions[vp++] = v;
      positions[vp++] = sz;
      uvs[uvP++] = u;
      uvs[uvP++] = v;
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c;
      const b = a + 1;
      const d = (r + 1) * (cols + 1) + c;
      const e = d + 1;
      indices.push(a, b, d, b, e, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Slender subdivided ribbon strip (4x8 grid = 64 tris) for delicate curling espresso steam wisps. */
function createSteamWispGeometry(): THREE.BufferGeometry {
  const cols = 4;
  const rows = 8;
  const vertCount = (cols + 1) * (rows + 1);
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  let vp = 0;
  let uvP = 0;
  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      positions[vp++] = u - 0.5;
      positions[vp++] = v;
      positions[vp++] = 0.0;
      uvs[uvP++] = u;
      uvs[uvP++] = v;
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c;
      const b = a + 1;
      const d = (r + 1) * (cols + 1) + c;
      const e = d + 1;
      indices.push(a, b, d, b, e, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ---------------------------------------------------------------------------
// 1. Spring Cherry Blossom Petals (InstancedMesh, 240 petals)
// ---------------------------------------------------------------------------

function createSpringPetalsSystem(sharedUniforms: {
  uMotionTime: { value: number };
  uDayFactor: { value: number };
  uReducedMotion: { value: number };
  uSpringWeight: { value: number };
  exclusion: ReturnType<typeof buildCabinExclusionUniforms>;
}) {
  const rng = createRng(104729);
  const geometry = createSakuraPetalGeometry();

  const anchors = new Float32Array(PETAL_COUNT * 3);
  const phases = new Float32Array(PETAL_COUNT * 4);
  const drifts = new Float32Array(PETAL_COUNT * 4);

  const deciduousTrees = CABIN_ARCHITECTURE.trees.filter((t) => t.species !== 'pine');

  for (let i = 0; i < PETAL_COUNT; i++) {
    let x: number;
    let y: number;
    let z: number;

    if (i < Math.floor(PETAL_COUNT * 0.35) && deciduousTrees.length > 0) {
      // Seed 35% around deciduous birch/maple crowns so blossoms drift off canopies
      const tree = deciduousTrees[i % deciduousTrees.length]!;
      const ang = rng() * Math.PI * 2;
      const rad = rng() * (tree.crownRadius + 1.8);
      x = tree.position[0] + Math.cos(ang) * rad;
      z = tree.position[2] + Math.sin(ang) * rad;
      y = 0.6 + rng() * (tree.height + 2.5);
    } else {
      x = -8.4 + rng() * 16.8;
      z = -7.8 + rng() * 15.6;
      y = rng() * 10.4;
    }

    anchors[i * 3] = x;
    anchors[i * 3 + 1] = y;
    anchors[i * 3 + 2] = z;

    phases[i * 4] = rng(); // phaseOffset
    phases[i * 4 + 1] = 0.28 + rng() * 0.26; // fallSpeed (m/s)
    phases[i * 4 + 2] = 0.65 + rng() * 0.85; // swayFreq
    phases[i * 4 + 3] = 1.2 + rng() * 1.6; // tumbleSpeed

    drifts[i * 4] = 0.45 + rng() * 0.72; // lissajousAmpX
    drifts[i * 4 + 1] = 0.35 + rng() * 0.62; // lissajousAmpZ
    drifts[i * 4 + 2] = 0.96 + rng() * 0.72; // scale (+25% presence)
    drifts[i * 4 + 3] = rng(); // pastel sakura color mix
  }

  geometry.setAttribute('aAnchor', new THREE.InstancedBufferAttribute(anchors, 3));
  geometry.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 4));
  geometry.setAttribute('aDrift', new THREE.InstancedBufferAttribute(drifts, 4));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uMotionTime: sharedUniforms.uMotionTime,
      uDayFactor: sharedUniforms.uDayFactor,
      uReducedMotion: sharedUniforms.uReducedMotion,
      uSpringWeight: sharedUniforms.uSpringWeight,
      ...sharedUniforms.exclusion,
    },
    vertexShader: /* glsl */ `
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSpringWeight;

      ${CABIN_EXCLUSION_GLSL}
      ${EULER_ROTATE_GLSL}

      varying vec2 vUv;
      varying float vAlpha;
      varying float vColorMix;
      varying float vLight;
      varying float vWarmSpill;

      void main() {
        vUv = uv;
        vColorMix = aDrift.w;

        vec3 volMin = vec3(-8.8, 0.05, -8.2);
        vec3 volSize = vec3(17.6, 10.4, 16.4);

        float calm = mix(1.0, 0.22, uReducedMotion);
        float tPhase = uMotionTime * aPhase.z + aPhase.x * 6.2831853;

        // Prevailing gentle spring breeze + vertical wrap
        vec3 rawPos = aAnchor;
        rawPos.y -= uMotionTime * aPhase.y;
        rawPos.x += uMotionTime * 0.46;
        rawPos.z += uMotionTime * 0.24;

        vec3 wrapped = volMin + mod(rawPos - volMin, volSize);

        // Smooth Lissajous fluttering offset
        vec3 lissajous = vec3(
          sin(tPhase) * aDrift.x + sin(tPhase * 2.13 + 1.1) * 0.16,
          sin(tPhase * 1.68 + 0.5) * 0.14,
          cos(tPhase * 0.87 + 0.7) * aDrift.y + cos(tPhase * 1.91) * 0.12
        ) * calm;

        vec3 worldCenter = wrapped + lissajous;

        // Soft edge fade at volume boundaries + vertical ground/ceiling fade
        float fadeX = smoothstep(0.0, 1.3, wrapped.x - volMin.x) *
                      smoothstep(0.0, 1.3, (volMin.x + volSize.x) - wrapped.x);
        float fadeZ = smoothstep(0.0, 1.3, wrapped.z - volMin.z) *
                      smoothstep(0.0, 1.3, (volMin.z + volSize.z) - wrapped.z);
        float fadeY = smoothstep(0.05, 0.55, worldCenter.y) *
                      smoothstep(10.45, 8.9, worldCenter.y);

        float excl = cabinExclusionMask(worldCenter);
        float alpha = uSpringWeight * fadeX * fadeZ * fadeY * excl;
        vAlpha = alpha;

        if (alpha <= 0.002) {
          vLight = 0.0;
          vWarmSpill = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          return;
        }

        // Tumbling flutter rotation
        float rt = uMotionTime * aPhase.w * calm + aPhase.x * 12.56637;
        vec3 rotAngles = vec3(
          sin(rt * 0.92) * 1.35 + aPhase.x * 3.14159,
          rt * 0.78 + aPhase.x * 6.28318,
          cos(rt * 1.15 + 0.8) * 1.1
        );
        mat3 rotMat = rotateXYZ(rotAngles);

        // Subtle wind flex on petal tips
        vec3 localPos = position;
        localPos.z += sin(rt * 2.4 + uv.y * 3.0) * 0.004 * uv.y * calm;

        float scale = aDrift.z * smoothstep(0.0, 0.25, alpha);
        vec3 worldPos = worldCenter + rotMat * (localPos * scale);
        vec3 worldNormal = normalize(rotMat * normal);

        vec3 keyDir = normalize(vec3(0.45, 0.78, 0.42));
        vLight = 0.52 + 0.48 * abs(dot(worldNormal, keyDir));

        // Subtle warm cabin glass backlight when drifting past lit windows at night
        float cabinDist = length((worldCenter - vec3(0.0, 2.2, 0.3)) * vec3(0.18, 0.24, 0.21));
        vWarmSpill = (1.0 - smoothstep(0.6, 1.45, cabinDist)) * (1.0 - uDayFactor * 0.85);

        gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uDayFactor;

      varying vec2 vUv;
      varying float vAlpha;
      varying float vColorMix;
      varying float vLight;
      varying float vWarmSpill;

      void main() {
        if (vAlpha <= 0.002) discard;

        // Soft pastel sakura pink & ivory-cream gradient (linear RGB)
        vec3 sakuraPink = vec3(0.92, 0.48, 0.62);
        vec3 sakuraCream = vec3(0.97, 0.78, 0.83);
        vec3 baseRose = vec3(0.76, 0.25, 0.41);

        vec3 tint = mix(sakuraPink, sakuraCream, vColorMix);
        // Delicate deeper blush near petal stem fading into creamy tip
        tint = mix(baseRose, tint, smoothstep(0.0, 0.42, vUv.y));

        // Night moonlight softness vs fresh daylight crispness (stays below 1.08 bloom threshold)
        vec3 nightMul = vec3(0.84, 0.74, 0.84);
        vec3 dayMul = vec3(0.96, 0.94, 0.96);
        vec3 lit = tint * mix(nightMul, dayMul, uDayFactor) * vLight;

        // Warm 2500K cabin window glow catch
        lit += vec3(0.32, 0.15, 0.05) * vWarmSpill;

        gl_FragColor = vec4(lit, vAlpha * 0.88);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: true,
  });

  const mesh = new THREE.InstancedMesh(geometry, material, PETAL_COUNT);
  mesh.name = 'Particles_Spring_Petals';
  mesh.renderOrder = 10;
  initIdentityInstanceMatrices(mesh, PETAL_COUNT);
  assignOversizedBounds(geometry, new THREE.Vector3(0, 5.2, 0), 17.5, mesh);

  return { mesh, geometry, material };
}

// ---------------------------------------------------------------------------
// 2. Summer Glowing Fireflies (Points with custom SDF ShaderMaterial, 90 fireflies)
// ---------------------------------------------------------------------------

function createSummerFirefliesSystem(sharedUniforms: {
  uMotionTime: { value: number };
  uDayFactor: { value: number };
  uReducedMotion: { value: number };
  uSummerWeight: { value: number };
  uPixelRatio: { value: number };
  exclusion: ReturnType<typeof buildCabinExclusionUniforms>;
}) {
  const rng = createRng(229937);
  const geometry = new THREE.BufferGeometry();

  const positions = new Float32Array(FIREFLY_COUNT * 3);
  const orbits = new Float32Array(FIREFLY_COUNT * 4);
  const pulses = new Float32Array(FIREFLY_COUNT * 4);

  const trees = CABIN_ARCHITECTURE.trees;
  const shrubs = CABIN_ARCHITECTURE.shrubs;

  for (let i = 0; i < FIREFLY_COUNT; i++) {
    let x: number;
    let y: number;
    let z: number;

    if (i < 42) {
      // Cluster around the 7 Nordic trees (crowns & lower foliage)
      const tree = trees[i % trees.length]!;
      const ang = rng() * Math.PI * 2;
      const rad = 0.55 + rng() * (tree.crownRadius * 1.15);
      x = tree.position[0] + Math.cos(ang) * rad;
      z = tree.position[2] + Math.sin(ang) * rad;
      y = 0.65 + rng() * Math.min(tree.height * 0.68, 3.8);
    } else if (i < 74) {
      // Hover above & around the 8 landscaped shrubs
      const shrub = shrubs[(i - 42) % shrubs.length]!;
      const ang = rng() * Math.PI * 2;
      const rad = 0.25 + rng() * (shrub.radius + 0.95);
      x = shrub.position[0] + Math.cos(ang) * rad;
      z = shrub.position[2] + Math.sin(ang) * rad;
      y = 0.35 + rng() * (shrub.height + 1.15);
    } else {
      // Front yard steps, garden bollards & east/west gravel borders
      const side = i % 3;
      if (side === 0) {
        x = -6.6 + rng() * 13.2;
        z = 4.2 + rng() * 2.8;
      } else if (side === 1) {
        x = 5.4 + rng() * 2.0;
        z = -4.2 + rng() * 8.4;
      } else {
        x = -7.2 + rng() * 2.0;
        z = -4.2 + rng() * 8.4;
      }
      y = 0.45 + rng() * 1.9;
    }

    // Clamp cleanly inside plinth perimeter
    x = Math.max(-7.5, Math.min(7.5, x));
    z = Math.max(-7.0, Math.min(7.0, z));

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    orbits[i * 4] = 0.35 + rng() * 0.78; // radiusX
    orbits[i * 4 + 1] = 0.18 + rng() * 0.44; // radiusY
    orbits[i * 4 + 2] = 0.35 + rng() * 0.78; // radiusZ
    orbits[i * 4 + 3] = 0.28 + rng() * 0.42; // orbitSpeed

    pulses[i * 4] = rng() * Math.PI * 2; // phase
    pulses[i * 4 + 1] = 0.95 + rng() * 1.45; // pulseFreq
    pulses[i * 4 + 2] = 12.0 + rng() * 8.0; // baseSize (clamped <= 18.0 in GLSL)
    pulses[i * 4 + 3] = rng(); // warmth tint variation
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aOrbit', new THREE.BufferAttribute(orbits, 4));
  geometry.setAttribute('aPulse', new THREE.BufferAttribute(pulses, 4));
  assignOversizedBounds(geometry, new THREE.Vector3(0, 2.2, 0), 14.0);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uMotionTime: sharedUniforms.uMotionTime,
      uDayFactor: sharedUniforms.uDayFactor,
      uReducedMotion: sharedUniforms.uReducedMotion,
      uSummerWeight: sharedUniforms.uSummerWeight,
      uPixelRatio: sharedUniforms.uPixelRatio,
      ...sharedUniforms.exclusion,
    },
    vertexShader: /* glsl */ `
      attribute vec4 aOrbit;
      attribute vec4 aPulse;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSummerWeight;
      uniform float uPixelRatio;

      ${CABIN_EXCLUSION_GLSL}

      varying float vGlow;
      varying float vWarmth;

      void main() {
        vWarmth = aPulse.w;

        float calm = mix(1.0, 0.25, uReducedMotion);
        float wt = uMotionTime * aOrbit.w + aPulse.x;

        // Gentle organic 3D wandering orbit around tree/shrub/yard anchor
        vec3 offset = vec3(
          sin(wt) * aOrbit.x + cos(wt * 0.47 - aPulse.x) * aOrbit.x * 0.36,
          sin(wt * 1.37 + aPulse.x * 1.7) * aOrbit.y + sin(wt * 0.61) * 0.12,
          cos(wt * 0.89 + aPulse.x * 0.6) * aOrbit.z + sin(wt * 0.53 + 2.1) * aOrbit.z * 0.34
        ) * calm;

        vec3 worldPos = position + offset;
        worldPos.y = max(worldPos.y, 0.25);

        float excl = cabinExclusionMask(worldPos);

        // Bioluminescent rhythmic pulse, strongest at night (1.0 - 0.75 * dayFactor)
        float rawPulse = 0.5 + 0.5 * sin(uMotionTime * aPulse.y + aPulse.x * 3.17);
        float flash = mix(pow(rawPulse, 2.1), 0.62, uReducedMotion * 0.85);
        float nightBoost = 1.0 - 0.75 * uDayFactor;

        vGlow = (0.14 + 0.86 * flash) * nightBoost * uSummerWeight * excl;

        if (vGlow <= 0.002) {
          gl_PointSize = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          return;
        }

        vec4 mvPos = modelViewMatrix * vec4(worldPos, 1.0);
        float distScale = 15.0 / max(1.5, -mvPos.z);
        float size = aPulse.z * distScale * (0.72 + 0.38 * flash) * uPixelRatio;
        gl_PointSize = clamp(size, 2.0, 18.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vGlow;
      varying float vWarmth;

      void main() {
        if (vGlow <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        float r = sqrt(r2);
        if (r > 0.5) discard;

        // Radial SDF pinpoint core + lush atmospheric bioluminescent halo
        float core = exp(-r2 * 28.0);
        float halo = exp(-r2 * 6.5) * 0.68;
        float edgeMask = smoothstep(0.5, 0.16, r);
        float intensity = (core + halo) * edgeMask * vGlow;

        // HDR warm golden-lime triggers crisp selective bloom (> 1.08 threshold)
        vec3 goldenLime = vec3(2.4, 3.1, 0.70);
        vec3 warmChartreuse = vec3(2.9, 2.75, 0.50);
        vec3 hdrColor = mix(goldenLime, warmChartreuse, vWarmth);

        gl_FragColor = vec4(hdrColor * intensity, intensity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });

  const points = new THREE.Points(geometry, material);
  points.name = 'Particles_Summer_Fireflies';
  points.renderOrder = 14;

  return { points, geometry, material };
}

// ---------------------------------------------------------------------------
// 3. Autumn Drifting Maple Leaves (InstancedMesh, 210 leaves)
// ---------------------------------------------------------------------------

function createAutumnLeavesSystem(sharedUniforms: {
  uMotionTime: { value: number };
  uDayFactor: { value: number };
  uReducedMotion: { value: number };
  uAutumnWeight: { value: number };
  exclusion: ReturnType<typeof buildCabinExclusionUniforms>;
}) {
  const rng = createRng(389117);
  const geometry = createMapleLeafGeometry();

  const anchors = new Float32Array(LEAF_COUNT * 3);
  const phases = new Float32Array(LEAF_COUNT * 4);
  const drifts = new Float32Array(LEAF_COUNT * 4);
  const colors = new Float32Array(LEAF_COUNT * 3);

  // Rich autumn maple palette (converted to linear RGB)
  const palette = [
    new THREE.Color('#d86c1c'), // burnished amber
    new THREE.Color('#b12418'), // deep maple crimson
    new THREE.Color('#e6a227'), // harvest gold
    new THREE.Color('#943916'), // warm russet bronze
    new THREE.Color('#d64718'), // fiery vermilion-orange
  ];
  const scratchColor = new THREE.Color();

  const mapleAndBirch = CABIN_ARCHITECTURE.trees.filter((t) => t.species !== 'pine');

  for (let i = 0; i < LEAF_COUNT; i++) {
    let x: number;
    let y: number;
    let z: number;

    if (i < Math.floor(LEAF_COUNT * 0.36) && mapleAndBirch.length > 0) {
      const tree = mapleAndBirch[i % mapleAndBirch.length]!;
      const ang = rng() * Math.PI * 2;
      const rad = rng() * (tree.crownRadius + 2.1);
      x = tree.position[0] + Math.cos(ang) * rad;
      z = tree.position[2] + Math.sin(ang) * rad;
      y = 0.5 + rng() * (tree.height + 2.8);
    } else {
      x = -8.5 + rng() * 17.0;
      z = -7.9 + rng() * 15.8;
      y = rng() * 10.4;
    }

    anchors[i * 3] = x;
    anchors[i * 3 + 1] = y;
    anchors[i * 3 + 2] = z;

    phases[i * 4] = rng(); // phaseOffset
    phases[i * 4 + 1] = 0.38 + rng() * 0.34; // fallSpeed (m/s)
    phases[i * 4 + 2] = 0.62 + rng() * 0.72; // swirlFreq
    phases[i * 4 + 3] = 1.05 + rng() * 1.45; // spinSpeed

    drifts[i * 4] = 0.55 + rng() * 0.92; // swirlRadius
    drifts[i * 4 + 1] = 0.35 + rng() * 0.65; // gustBias
    drifts[i * 4 + 2] = 0.75 + rng() * 0.62; // scale
    drifts[i * 4 + 3] = rng() * Math.PI * 2; // bankPhase

    const cA = palette[Math.floor(rng() * palette.length)]!;
    const cB = palette[Math.floor(rng() * palette.length)]!;
    scratchColor.copy(cA).lerp(cB, rng() * 0.45);
    colors[i * 3] = scratchColor.r;
    colors[i * 3 + 1] = scratchColor.g;
    colors[i * 3 + 2] = scratchColor.b;
  }

  geometry.setAttribute('aAnchor', new THREE.InstancedBufferAttribute(anchors, 3));
  geometry.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 4));
  geometry.setAttribute('aDrift', new THREE.InstancedBufferAttribute(drifts, 4));
  geometry.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uMotionTime: sharedUniforms.uMotionTime,
      uDayFactor: sharedUniforms.uDayFactor,
      uReducedMotion: sharedUniforms.uReducedMotion,
      uAutumnWeight: sharedUniforms.uAutumnWeight,
      ...sharedUniforms.exclusion,
    },
    vertexShader: /* glsl */ `
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;
      attribute vec3 aColor;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uAutumnWeight;

      ${CABIN_EXCLUSION_GLSL}
      ${EULER_ROTATE_GLSL}

      varying vec2 vUv;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vLight;
      varying float vWarmSpill;

      void main() {
        vUv = uv;
        vColor = aColor;

        vec3 volMin = vec3(-8.8, 0.05, -8.2);
        vec3 volSize = vec3(17.6, 10.4, 16.4);

        float calm = mix(1.0, 0.22, uReducedMotion);
        float gust = 0.55 + 0.45 * sin(uMotionTime * 0.42 + aAnchor.z * 0.35);

        vec3 rawPos = aAnchor;
        rawPos.y -= uMotionTime * aPhase.y;
        rawPos.x += uMotionTime * (0.58 + 0.22 * aDrift.y);
        rawPos.z += uMotionTime * (0.28 + 0.14 * aDrift.y);

        vec3 wrapped = volMin + mod(rawPos - volMin, volSize);

        // Swirling breezy autumn descent arcs
        float swirlT = uMotionTime * aPhase.z + aPhase.x * 6.2831853;
        vec3 swirl = vec3(
          cos(swirlT) * aDrift.x + sin(swirlT * 1.73 + aDrift.w) * 0.25 * gust,
          sin(swirlT * 1.45) * 0.16,
          sin(swirlT * 0.94 + aDrift.w) * aDrift.x * 0.85
        ) * calm;

        vec3 worldCenter = wrapped + swirl;

        float fadeX = smoothstep(0.0, 1.35, wrapped.x - volMin.x) *
                      smoothstep(0.0, 1.35, (volMin.x + volSize.x) - wrapped.x);
        float fadeZ = smoothstep(0.0, 1.35, wrapped.z - volMin.z) *
                      smoothstep(0.0, 1.35, (volMin.z + volSize.z) - wrapped.z);
        float fadeY = smoothstep(0.05, 0.55, worldCenter.y) *
                      smoothstep(10.45, 8.9, worldCenter.y);

        float excl = cabinExclusionMask(worldCenter);
        float alpha = uAutumnWeight * fadeX * fadeZ * fadeY * excl;
        vAlpha = alpha;

        if (alpha <= 0.002) {
          vLight = 0.0;
          vWarmSpill = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          return;
        }

        // Gliding autumn leaf banking & tumbling spin
        float rt = uMotionTime * aPhase.w * calm + aDrift.w;
        vec3 rotAngles = vec3(
          sin(rt * 0.85) * 1.15 + 0.35,
          rt * 0.92 + aPhase.x * 6.28318,
          cos(rt * 1.28) * 0.95
        );
        mat3 rotMat = rotateXYZ(rotAngles);

        float scale = aDrift.z * smoothstep(0.0, 0.25, alpha);
        vec3 worldPos = worldCenter + rotMat * (position * scale);
        vec3 worldNormal = normalize(rotMat * normal);

        vec3 keyDir = normalize(vec3(0.5, 0.74, 0.45));
        vLight = 0.48 + 0.52 * abs(dot(worldNormal, keyDir));

        // Signature Autumn Night warm amber spill near lit cabin glass
        float cabinDist = length((worldCenter - vec3(0.0, 2.2, 0.3)) * vec3(0.18, 0.24, 0.21));
        vWarmSpill = (1.0 - smoothstep(0.58, 1.48, cabinDist)) * (1.0 - uDayFactor * 0.85);

        gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uDayFactor;

      varying vec2 vUv;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vLight;
      varying float vWarmSpill;

      void main() {
        if (vAlpha <= 0.002) discard;

        // Subtle midrib darkening & brighter golden-crimson leaf lobe tips
        float centerRib = 1.0 - smoothstep(0.0, 0.14, abs(vUv.x - 0.5));
        float tipLift = smoothstep(0.25, 0.95, vUv.y);
        vec3 leafCol = vColor * (0.88 - 0.14 * centerRib + 0.24 * tipLift);

        // Balanced luminance for dark-luxury night vs crisp golden autumn daylight
        vec3 nightMul = vec3(0.46, 0.40, 0.38);
        vec3 dayMul = vec3(0.95, 0.90, 0.85);
        vec3 lit = leafCol * mix(nightMul, dayMul, uDayFactor) * vLight;

        // Warm 2500K cabin interior glass spill catch
        lit += vec3(0.36, 0.16, 0.04) * vWarmSpill;

        gl_FragColor = vec4(lit, vAlpha * 0.92);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: true,
  });

  const mesh = new THREE.InstancedMesh(geometry, material, LEAF_COUNT);
  mesh.name = 'Particles_Autumn_Leaves';
  mesh.renderOrder = 11;
  initIdentityInstanceMatrices(mesh, LEAF_COUNT);
  assignOversizedBounds(geometry, new THREE.Vector3(0, 5.2, 0), 17.5, mesh);

  return { mesh, geometry, material };
}

// ---------------------------------------------------------------------------
// 4. Winter Wrapping Falling Snow (Points with custom SDF ShaderMaterial, 650 snowflakes)
// ---------------------------------------------------------------------------

function createWinterSnowSystem(sharedUniforms: {
  uMotionTime: { value: number };
  uDayFactor: { value: number };
  uReducedMotion: { value: number };
  uWinterWeight: { value: number };
  uPixelRatio: { value: number };
  exclusion: ReturnType<typeof buildCabinExclusionUniforms>;
}) {
  const rng = createRng(541063);
  const geometry = new THREE.BufferGeometry();

  const positions = new Float32Array(SNOW_COUNT * 3);
  const snowParams = new Float32Array(SNOW_COUNT * 4);

  for (let i = 0; i < SNOW_COUNT; i++) {
    positions[i * 3] = SNOW_VOLUME_MIN.x + rng() * SNOW_VOLUME_SIZE.x;
    positions[i * 3 + 1] = SNOW_VOLUME_MIN.y + rng() * SNOW_VOLUME_SIZE.y;
    positions[i * 3 + 2] = SNOW_VOLUME_MIN.z + rng() * SNOW_VOLUME_SIZE.z;

    snowParams[i * 4] = 0.62 + rng() * 0.72; // fallSpeed (m/s)
    snowParams[i * 4 + 1] = rng() * Math.PI * 2; // swayPhase
    snowParams[i * 4 + 2] = 0.22 + rng() * 0.54; // swayAmp
    snowParams[i * 4 + 3] = 5.0 + rng() * 8.5; // baseSize (clamped <= 18.0 in GLSL)
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSnow', new THREE.BufferAttribute(snowParams, 4));
  assignOversizedBounds(geometry, new THREE.Vector3(0, 5.5, 0), 18.0);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uMotionTime: sharedUniforms.uMotionTime,
      uDayFactor: sharedUniforms.uDayFactor,
      uReducedMotion: sharedUniforms.uReducedMotion,
      uWinterWeight: sharedUniforms.uWinterWeight,
      uPixelRatio: sharedUniforms.uPixelRatio,
      uVolMin: { value: SNOW_VOLUME_MIN },
      uVolSize: { value: SNOW_VOLUME_SIZE },
      ...sharedUniforms.exclusion,
    },
    vertexShader: /* glsl */ `
      attribute vec4 aSnow;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uWinterWeight;
      uniform float uPixelRatio;
      uniform vec3 uVolMin;
      uniform vec3 uVolSize;

      ${CABIN_EXCLUSION_GLSL}

      varying float vAlpha;
      varying float vWarmSpill;
      varying float vFlakeSeed;

      void main() {
        vFlakeSeed = aSnow.y;

        float calm = mix(1.0, 0.22, uReducedMotion);

        // Seamless 3D modulo-wrapped falling snow over X:[-9,9], Z:[-8.5,8.5], Y:[0,11]
        vec3 rawPos = position;
        rawPos.y -= uMotionTime * aSnow.x;
        rawPos.x += uMotionTime * 0.34 + sin(uMotionTime * 0.72 + aSnow.y + position.y * 0.45) * aSnow.z * calm;
        rawPos.z += uMotionTime * 0.16 + cos(uMotionTime * 0.58 + aSnow.y * 1.37 + position.x * 0.32) * aSnow.z * 0.85 * calm;

        vec3 wrapped = uVolMin + mod(rawPos - uVolMin, uVolSize);

        // Strict interior cabin exclusion: NEVER snows inside Living, Study, Loft, or Wellness!
        float excl = cabinExclusionMask(wrapped);

        // Smooth edge-fade near all volume borders
        float fadeX = smoothstep(0.0, 1.45, wrapped.x - uVolMin.x) *
                      smoothstep(0.0, 1.45, (uVolMin.x + uVolSize.x) - wrapped.x);
        float fadeZ = smoothstep(0.0, 1.45, wrapped.z - uVolMin.z) *
                      smoothstep(0.0, 1.45, (uVolMin.z + uVolSize.z) - wrapped.z);
        float fadeY = smoothstep(0.0, 0.65, wrapped.y) *
                      smoothstep(uVolSize.y, uVolSize.y - 1.65, wrapped.y);

        float alpha = uWinterWeight * excl * fadeX * fadeZ * fadeY;
        vAlpha = alpha;

        if (alpha <= 0.002) {
          vWarmSpill = 0.0;
          gl_PointSize = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          return;
        }

        // Subtle warm cabin glass light catch for snow drifting outside windows
        float cabinDist = length((wrapped - vec3(0.0, 2.3, 0.35)) * vec3(0.18, 0.24, 0.21));
        vWarmSpill = (1.0 - smoothstep(0.62, 1.42, cabinDist)) * (1.0 - uDayFactor * 0.82);

        vec4 mvPos = modelViewMatrix * vec4(wrapped, 1.0);
        float perspectiveSize = aSnow.w * (15.0 / max(1.5, -mvPos.z)) * uPixelRatio;
        // Mobile Safari safety clamp <= 18.0
        gl_PointSize = clamp(perspectiveSize, 1.5, 18.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uDayFactor;

      varying float vAlpha;
      varying float vWarmSpill;
      varying float vFlakeSeed;

      void main() {
        if (vAlpha <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        float r = sqrt(r2);
        if (r > 0.5) discard;

        // Soft glowing crystalline radial SDF snowflake
        float angle = atan(p.y, p.x) + vFlakeSeed;
        float crystalMod = 0.90 + 0.10 * cos(angle * 6.0);
        float core = exp(-r2 * 15.0);
        float frostHalo = smoothstep(0.5, 0.08, r) * 0.65 * crystalMod;
        float shape = clamp(core * 0.72 + frostHalo * 0.58, 0.0, 1.0) * smoothstep(0.5, 0.22, r);

        vec3 moonSnow = vec3(0.76, 0.85, 0.98);
        vec3 daySnow = vec3(0.95, 0.97, 1.0);
        vec3 snowCol = mix(moonSnow, daySnow, uDayFactor);
        // Gentle golden amber reflection near lit cabin windows at night
        snowCol = mix(snowCol, vec3(1.0, 0.82, 0.56), vWarmSpill * 0.32);

        gl_FragColor = vec4(snowCol, shape * vAlpha * 0.86);
      }
    `,
    transparent: true,
    depthWrite: false,
    toneMapped: true,
  });

  const points = new THREE.Points(geometry, material);
  points.name = 'Particles_Winter_Snow';
  points.renderOrder = 12;

  return { points, geometry, material };
}

// ---------------------------------------------------------------------------
// 5. Living Room Fireplace 3D Flames & Rising Ember Sparks
// ---------------------------------------------------------------------------

function createFireplaceSystem(sharedUniforms: {
  uMotionTime: { value: number };
  uReducedMotion: { value: number };
  uHearthIntensity: { value: number };
  uPixelRatio: { value: number };
}) {
  const rng = createRng(777313);
  const firebox = CABIN_ARCHITECTURE.chimney.fireboxBox;
  const fpPivot = CABIN_PROPS_BY_NAME.Prop_Fireplace.animation.pivot;

  // Firebox open cavity sits strictly inside X:[-4.04,-3.62], Y:[0.64,1.22], Z:[0.22,0.78]
  const hearthCenter = new THREE.Vector3(
    fpPivot[0] - 0.02, // -3.84 (centered on stacked charred logs)
    firebox.min[1] + 0.11, // 0.67 (ember/log base)
    0.5 * (firebox.min[2] + firebox.max[2]), // 0.50
  );

  const fireplaceGroup = new THREE.Group();
  fireplaceGroup.name = 'Particles_Fireplace_Group';
  fireplaceGroup.position.copy(hearthCenter);

  // --- 5A. Layered Animated GPU Shader Flame Tongues (14 sheets, 1 InstancedMesh draw call) ---
  const flameGeo = createFlameSheetGeometry();
  const flameOffsets = new Float32Array(FLAME_TONGUE_COUNT * 3);
  const flameSpecs = new Float32Array(FLAME_TONGUE_COUNT * 4); // [width, height, yawRad, seed]
  const flameCurves = new Float32Array(FLAME_TONGUE_COUNT * 3); // [leanX, leanZ, freq]

  // Curated layered 3D star-cluster over the firewood pyramid so fire looks volumetric from every angle
  const curatedTongues: ReadonlyArray<readonly [number, number, number, number, number, number]> = [
    // [dx, dy, dz, width, height, yawDeg]
    [0.00, 0.00, 0.00, 0.16, 0.42, 8],
    [0.01, 0.00, 0.00, 0.15, 0.39, 72],
    [-0.01, 0.00, 0.01, 0.14, 0.37, 134],
    [0.03, 0.01, -0.07, 0.13, 0.34, 24],
    [-0.03, 0.01, 0.07, 0.13, 0.35, -36],
    [0.04, 0.00, 0.06, 0.12, 0.30, 58],
    [-0.04, 0.01, -0.06, 0.12, 0.32, 112],
    [0.02, 0.02, -0.13, 0.11, 0.27, -18],
    [-0.02, 0.02, 0.13, 0.11, 0.28, 42],
    [0.06, -0.01, -0.02, 0.11, 0.26, 92],
    [-0.06, 0.01, 0.02, 0.12, 0.31, -64],
    [0.00, 0.03, -0.04, 0.10, 0.38, 152],
    [-0.01, 0.03, 0.04, 0.10, 0.36, -84],
    [0.05, 0.00, 0.11, 0.09, 0.23, 18],
  ];

  for (let i = 0; i < FLAME_TONGUE_COUNT; i++) {
    const spec = curatedTongues[i]!;
    flameOffsets[i * 3] = spec[0];
    flameOffsets[i * 3 + 1] = spec[1];
    flameOffsets[i * 3 + 2] = spec[2];

    flameSpecs[i * 4] = spec[3];
    flameSpecs[i * 4 + 1] = spec[4];
    flameSpecs[i * 4 + 2] = (spec[5] * Math.PI) / 180;
    flameSpecs[i * 4 + 3] = rng() * Math.PI * 2;

    // Slight chimney draft pull toward -X flue throat
    flameCurves[i * 3] = -0.022 - rng() * 0.022;
    flameCurves[i * 3 + 1] = (rng() - 0.5) * 0.035;
    flameCurves[i * 3 + 2] = 4.6 + rng() * 2.8;
  }

  flameGeo.setAttribute('aFlameOffset', new THREE.InstancedBufferAttribute(flameOffsets, 3));
  flameGeo.setAttribute('aFlameSpec', new THREE.InstancedBufferAttribute(flameSpecs, 4));
  flameGeo.setAttribute('aFlameCurve', new THREE.InstancedBufferAttribute(flameCurves, 3));

  const flameMat = new THREE.ShaderMaterial({
    uniforms: {
      uMotionTime: sharedUniforms.uMotionTime,
      uReducedMotion: sharedUniforms.uReducedMotion,
      uHearthIntensity: sharedUniforms.uHearthIntensity,
    },
    vertexShader: /* glsl */ `
      attribute vec3 aFlameOffset;
      attribute vec4 aFlameSpec;
      attribute vec3 aFlameCurve;

      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uHearthIntensity;

      varying vec2 vUv;
      varying float vSeed;
      varying float vFlicker;
      varying float vRoar;
      varying float vTongueWeight;

      void main() {
        vUv = uv;
        vSeed = aFlameSpec.w;

        float calm = mix(1.0, 0.18, uReducedMotion);
        float intensity = clamp(uHearthIntensity, 0.0, 1.0);
        // 3-stage hearth transition: Stage 0 (0) off, Stage 1 (~0.45) gentle low flamelets, Stage 2 (~1.0) roaring
        float emberStage = smoothstep(0.02, 0.42, intensity);
        float roar = smoothstep(0.42, 0.92, intensity);
        vRoar = roar;

        // Concentrate Stage 1 low flamelets near the central charred log core; unleash all 14 tongues at Stage 2
        float radial = length(aFlameOffset.xz);
        float isCentral = 1.0 - smoothstep(0.035, 0.13, radial);
        float tongueWeight = mix(0.22 + 0.78 * isCentral, 1.0, roar);
        vTongueWeight = tongueWeight;

        float speedScale = mix(0.62, 1.08, roar);
        float tAnim = uMotionTime * speedScale;

        // Organic breathing height pulse
        float breathe = 0.90 + 0.14 * sin(tAnim * aFlameCurve.z + aFlameSpec.w) * calm
                             + 0.07 * cos(tAnim * (aFlameCurve.z * 1.73) - aFlameSpec.w * 1.4) * calm;
        vFlicker = breathe;

        float ignition = smoothstep(0.0, 0.14, intensity);
        float width = aFlameSpec.x * mix(0.56, 1.0, roar) * (0.65 + 0.35 * tongueWeight) * ignition;
        float heightScale = mix(0.34 * emberStage, 1.0, roar) * (0.45 + 0.55 * tongueWeight) * ignition;
        float height = aFlameSpec.y * heightScale * breathe;

        // Rotate base sheet around Y by per-tongue yaw
        float cy = cos(aFlameSpec.z);
        float sy = sin(aFlameSpec.z);
        vec3 scaled = vec3(position.x * width, position.y * height, position.z * width);
        vec3 rotated = vec3(
          scaled.x * cy - scaled.z * sy,
          scaled.y,
          scaled.x * sy + scaled.z * cy
        );

        // Upward-traveling licking turbulence strongest toward flame tip (base stays anchored on logs)
        float tipFactor = pow(max(uv.y, 0.0001), 1.35);
        float wave1 = sin(tAnim * aFlameCurve.z - uv.y * 5.2 + aFlameSpec.w);
        float wave2 = cos(tAnim * (aFlameCurve.z * 1.62) - uv.y * 8.4 + aFlameSpec.w * 2.1);
        float turbAmp = mix(0.48, 1.0, roar) * calm;

        vec3 localPos = aFlameOffset + rotated;
        localPos.x += (aFlameCurve.x * tipFactor * mix(0.55, 1.0, roar)) + (wave1 * 0.024 + wave2 * 0.011) * tipFactor * turbAmp;
        localPos.z += (aFlameCurve.y * tipFactor * mix(0.55, 1.0, roar)) + (wave2 * 0.026 - wave1 * 0.010) * tipFactor * turbAmp;

        // Hard-clamp cleanly inside firebox ceiling (lintel bottom is +0.57m above hearthCenter)
        localPos.y = min(localPos.y, 0.52);

        gl_Position = projectionMatrix * modelViewMatrix * vec4(localPos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uHearthIntensity;

      varying vec2 vUv;
      varying float vSeed;
      varying float vFlicker;
      varying float vRoar;
      varying float vTongueWeight;

      ${NOISE_FBM_GLSL}

      void main() {
        float intensity = clamp(uHearthIntensity, 0.0, 1.0);
        if (intensity <= 0.002) discard;

        float calm = mix(1.0, 0.18, uReducedMotion);
        float scrollT = uMotionTime * mix(1.22, 2.05, vRoar) * calm;

        // Center-weighted flame tongue silhouette carved by upward-scrolling FBM wisps
        float xDist = abs(vUv.x - 0.5) * 2.0;
        vec2 noiseUv = vec2(vUv.x * 2.8 + vSeed * 1.7, vUv.y * 2.6 - scrollT);
        float n = fbm3(noiseUv);
        float detail = fbm3(noiseUv * 2.1 + vec2(0.0, -scrollT * 0.65));

        float verticalEnvelope = smoothstep(0.0, 0.16, vUv.y) * (1.0 - smoothstep(0.12, 1.0, vUv.y));
        float lateralMask = 1.0 - smoothstep(0.10, 0.98, xDist + (n - 0.45) * 0.48 * vUv.y);
        float wispCut = smoothstep(0.20 + vUv.y * 0.38, 0.78, n * 0.72 + detail * 0.38);

        float density = verticalEnvelope * lateralMask * wispCut;
        if (density <= 0.01) discard;

        // 1900K-2250K AgX-safe fiery orange-amber (#ff6814) -> deep crimson tips.
        // Keeping blue channel ultra-low (<= 0.028) prevents AgX pastel-pink blowout!
        float stageHeat = mix(0.66, 1.0, vRoar);
        float heat = clamp((1.0 - vUv.y * 0.88) * (0.65 + 0.45 * density) * (1.0 - xDist * 0.35) * stageHeat, 0.0, 1.0);

        vec3 crimsonTip = vec3(0.95, 0.085, 0.001);   // deep fiery crimson-red
        vec3 amberMid   = vec3(2.15, 0.48,  0.005);   // rich 1950K incandescent orange-amber
        vec3 goldCore   = vec3(2.90, 1.18,  0.028);   // white-hot 2250K hearth core

        vec3 flameCol = mix(crimsonTip, amberMid, smoothstep(0.08, 0.56, heat));
        flameCol = mix(flameCol, goldCore, smoothstep(0.56, 0.96, heat));

        // Controlled per-layer additive alpha: cozy gentle flamelets at Stage 1, vibrant architectural fire at Stage 2
        float stageAlpha = mix(0.25, 0.46, vRoar) * smoothstep(0.0, 0.28, intensity) * vTongueWeight;
        float layerAlpha = density * stageAlpha * (0.90 + 0.10 * vFlicker);
        gl_FragColor = vec4(flameCol * layerAlpha, layerAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
  });

  const flameMesh = new THREE.InstancedMesh(flameGeo, flameMat, FLAME_TONGUE_COUNT);
  flameMesh.name = 'Particles_Fireplace_Flames';
  flameMesh.renderOrder = 15;
  initIdentityInstanceMatrices(flameMesh, FLAME_TONGUE_COUNT);
  assignOversizedBounds(flameGeo, new THREE.Vector3(0, 0.28, 0), 2.2, flameMesh);
  fireplaceGroup.add(flameMesh);

  // --- 5B. Rising HDR Glowing Ember Sparks (40 tiny sparks inside firebox) ---
  const sparkGeo = new THREE.BufferGeometry();
  const sparkPos = new Float32Array(EMBER_SPARK_COUNT * 3);
  const sparkParams = new Float32Array(EMBER_SPARK_COUNT * 4); // [lifeOffset, riseSpeed, swirlAmp, size]
  const sparkDirs = new Float32Array(EMBER_SPARK_COUNT * 3); // [swirlFreq, driftX, driftZ]

  for (let i = 0; i < EMBER_SPARK_COUNT; i++) {
    // Spawn snugly across the glowing coal bed inside firebox
    sparkPos[i * 3] = (rng() - 0.5) * 0.22;
    sparkPos[i * 3 + 1] = rng() * 0.04;
    sparkPos[i * 3 + 2] = (rng() - 0.5) * 0.36;

    sparkParams[i * 4] = rng(); // lifeOffset
    sparkParams[i * 4 + 1] = 0.42 + rng() * 0.52; // riseSpeed (cycles/sec)
    sparkParams[i * 4 + 2] = 0.025 + rng() * 0.055; // swirlAmp
    sparkParams[i * 4 + 3] = 3.2 + rng() * 4.2; // baseSize

    sparkDirs[i * 3] = 3.5 + rng() * 4.5; // swirlFreq
    sparkDirs[i * 3 + 1] = -0.04 - rng() * 0.05; // drift toward -X chimney flue throat
    sparkDirs[i * 3 + 2] = (rng() - 0.5) * 0.08;
  }

  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  sparkGeo.setAttribute('aSpark', new THREE.BufferAttribute(sparkParams, 4));
  sparkGeo.setAttribute('aSparkDir', new THREE.BufferAttribute(sparkDirs, 3));
  assignOversizedBounds(sparkGeo, new THREE.Vector3(0, 0.3, 0), 2.2);

  const sparkMat = new THREE.ShaderMaterial({
    uniforms: {
      uMotionTime: sharedUniforms.uMotionTime,
      uReducedMotion: sharedUniforms.uReducedMotion,
      uHearthIntensity: sharedUniforms.uHearthIntensity,
      uPixelRatio: sharedUniforms.uPixelRatio,
    },
    vertexShader: /* glsl */ `
      attribute vec4 aSpark;
      attribute vec3 aSparkDir;

      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uHearthIntensity;
      uniform float uPixelRatio;

      varying float vLife;
      varying float vAlpha;
      varying float vRoar;

      void main() {
        float intensity = clamp(uHearthIntensity, 0.0, 1.0);
        if (intensity <= 0.002) {
          gl_PointSize = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          vAlpha = 0.0;
          vLife = 0.0;
          vRoar = 0.0;
          return;
        }

        float calm = mix(1.0, 0.25, uReducedMotion);
        float roar = smoothstep(0.42, 0.92, intensity);
        vRoar = roar;

        // Stage 1 (Low Embers): ~25% sparse sleepy ember flecks; Stage 2 (Roaring): all 40 golden sparks
        float activeBudget = mix(0.28, 1.15, roar);
        float sparkGate = 1.0 - smoothstep(activeBudget - 0.10, activeBudget, aSpark.x);
        if (sparkGate <= 0.002) {
          gl_PointSize = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          vAlpha = 0.0;
          vLife = 0.0;
          return;
        }

        float speedScale = mix(0.52, 1.08, roar);
        float t = fract(uMotionTime * aSpark.y * speedScale + aSpark.x);
        vLife = t;

        // Helical upward dance into firebox chimney throat (max +0.50m, safely below lintel bezel)
        float angle = uMotionTime * aSparkDir.x * calm + aSpark.x * 25.1327;
        vec3 localPos = position;
        localPos.y += t * mix(0.18, 0.48, roar);
        localPos.x += aSparkDir.y * t + cos(angle) * aSpark.z * (0.4 + 0.6 * t) * calm;
        localPos.z += aSparkDir.z * t + sin(angle) * aSpark.z * (0.4 + 0.6 * t) * calm;

        // Keep sparks strictly inside firebox width/depth bounds
        localPos.x = clamp(localPos.x, -0.18, 0.20);
        localPos.z = clamp(localPos.z, -0.26, 0.26);

        float env = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.52, 1.0, t));
        float twinkle = 0.72 + 0.28 * sin(uMotionTime * 14.0 * calm + aSpark.x * 40.0);
        vAlpha = env * twinkle * smoothstep(0.02, 0.35, intensity) * mix(0.62, 1.0, roar) * sparkGate;

        vec4 mvPos = modelViewMatrix * vec4(localPos, 1.0);
        float size = aSpark.w * (8.5 / max(1.0, -mvPos.z)) * (1.0 - 0.35 * t) * mix(0.82, 1.06, roar) * uPixelRatio;
        gl_PointSize = clamp(size, 1.5, 10.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vLife;
      varying float vAlpha;
      varying float vRoar;

      void main() {
        if (vAlpha <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        if (r2 > 0.25) discard;

        float dotGlow = exp(-r2 * 24.0) * (1.0 - smoothstep(0.18, 0.5, sqrt(r2)));

        // Stage 1 warm ember sparks vs Stage 2 bright rising golden sparks (near-zero blue for AgX)
        vec3 emberHot = vec3(1.75, 0.42, 0.008);
        vec3 roarGold = vec3(2.60, 1.06, 0.030);
        vec3 hotSpark = mix(emberHot, roarGold, vRoar);
        vec3 coolEmber = vec3(1.28, 0.16, 0.003);
        vec3 col = mix(hotSpark, coolEmber, smoothstep(0.15, 0.92, vLife));

        float a = dotGlow * vAlpha;
        gl_FragColor = vec4(col * a, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });

  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  sparkPoints.name = 'Particles_Fireplace_Sparks';
  sparkPoints.renderOrder = 16;
  fireplaceGroup.add(sparkPoints);

  // --- 5C. Glowing Hearth Coal Bed Embers (24 nestled pulsing coals for cozy Stage 1 & hot Stage 2) ---
  const coalGeo = new THREE.BufferGeometry();
  const coalPos = new Float32Array(COAL_EMBER_COUNT * 3);
  const coalParams = new Float32Array(COAL_EMBER_COUNT * 4); // [phase, pulseFreq, baseSize, heatBias]

  for (let i = 0; i < COAL_EMBER_COUNT; i++) {
    const spreadAng = (i / COAL_EMBER_COUNT) * Math.PI * 2 + rng() * 0.4;
    const rad = Math.sqrt(rng());
    coalPos[i * 3] = Math.cos(spreadAng) * rad * 0.13;
    coalPos[i * 3 + 1] = -0.015 + rng() * 0.068;
    coalPos[i * 3 + 2] = Math.sin(spreadAng) * rad * 0.21;

    coalParams[i * 4] = rng() * Math.PI * 2; // phase
    coalParams[i * 4 + 1] = 1.4 + rng() * 2.0; // gentle coal breathing freq
    coalParams[i * 4 + 2] = 6.0 + rng() * 6.5; // baseSize (clamped <= 14.0 in GLSL)
    coalParams[i * 4 + 3] = rng(); // heatBias
  }

  coalGeo.setAttribute('position', new THREE.BufferAttribute(coalPos, 3));
  coalGeo.setAttribute('aCoal', new THREE.BufferAttribute(coalParams, 4));
  assignOversizedBounds(coalGeo, new THREE.Vector3(0, 0.04, 0), 1.8);

  const coalMat = new THREE.ShaderMaterial({
    uniforms: {
      uMotionTime: sharedUniforms.uMotionTime,
      uReducedMotion: sharedUniforms.uReducedMotion,
      uHearthIntensity: sharedUniforms.uHearthIntensity,
      uPixelRatio: sharedUniforms.uPixelRatio,
    },
    vertexShader: /* glsl */ `
      attribute vec4 aCoal;

      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uHearthIntensity;
      uniform float uPixelRatio;

      varying float vGlow;
      varying float vHeat;

      void main() {
        float intensity = clamp(uHearthIntensity, 0.0, 1.0);
        float emberBed = smoothstep(0.01, 0.36, intensity);
        if (emberBed <= 0.002) {
          gl_PointSize = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          vGlow = 0.0;
          vHeat = 0.0;
          return;
        }

        float calm = mix(1.0, 0.22, uReducedMotion);
        float roar = smoothstep(0.42, 0.92, intensity);
        float pulse = 0.5 + 0.5 * sin(uMotionTime * aCoal.y * calm + aCoal.x);
        float slowBreathe = 0.68 + 0.32 * pulse;

        vGlow = emberBed * slowBreathe * mix(0.88, 1.05, roar);
        vHeat = clamp(aCoal.w * 0.45 + pulse * 0.30 + roar * 0.38, 0.0, 1.0);

        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        float size = aCoal.z * (7.5 / max(1.0, -mvPos.z)) * (0.86 + 0.22 * pulse) * uPixelRatio;
        gl_PointSize = clamp(size, 2.0, 14.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vGlow;
      varying float vHeat;

      void main() {
        if (vGlow <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        if (r2 > 0.25) discard;

        float r = sqrt(r2);
        float core = exp(-r2 * 18.0);
        float halo = exp(-r2 * 6.5) * 0.62;
        float shape = (core + halo) * (1.0 - smoothstep(0.20, 0.5, r));

        // Cozy deep glowing coal crimson -> incandescent orange-amber (AgX-safe ultra-low blue)
        vec3 deepCoal = vec3(1.15, 0.12, 0.002);
        vec3 brightEmber = vec3(2.05, 0.56, 0.012);
        vec3 col = mix(deepCoal, brightEmber, vHeat);

        float a = shape * vGlow * 0.62;
        gl_FragColor = vec4(col * a, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });

  const coalPoints = new THREE.Points(coalGeo, coalMat);
  coalPoints.name = 'Particles_Fireplace_Embers';
  coalPoints.renderOrder = 14;
  fireplaceGroup.add(coalPoints);

  return {
    group: fireplaceGroup,
    flameMesh,
    sparkPoints,
    coalPoints,
    geometries: [flameGeo, sparkGeo, coalGeo],
    materials: [flameMat, sparkMat, coalMat],
  };
}

// ---------------------------------------------------------------------------
// 6. Curling Chimney Smoke (InstancedMesh, 52 soft low-poly puffs)
// ---------------------------------------------------------------------------

function createChimneySmokeSystem(sharedUniforms: {
  uMotionTime: { value: number };
  uDayFactor: { value: number };
  uReducedMotion: { value: number };
  uSmokeIntensity: { value: number };
}) {
  const rng = createRng(918273);
  const smokeOrigin = CABIN_ARCHITECTURE.chimney.smokeOrigin;

  // Soft low-poly icosphere puff (80 tris, smooth normals; Fresnel-feathered in frag)
  const geometry = new THREE.IcosahedronGeometry(0.19, 1);

  const smokeParams = new Float32Array(SMOKE_PUFF_COUNT * 4); // [aOffset, speed, baseScale, seed]
  const nozzleParams = new Float32Array(SMOKE_PUFF_COUNT * 3); // [jitterX, jitterZ, driftPhase]

  for (let i = 0; i < SMOKE_PUFF_COUNT; i++) {
    // Stratified offsets ensure a silky continuous ribbon with zero gaps
    const stratifiedOffset = (i + rng() * 0.85) / SMOKE_PUFF_COUNT;
    smokeParams[i * 4] = stratifiedOffset;
    smokeParams[i * 4 + 1] = 0.095 + rng() * 0.038; // gentle rise cycle (~8-10s)
    smokeParams[i * 4 + 2] = 0.82 + rng() * 0.56; // baseScale
    smokeParams[i * 4 + 3] = rng() * Math.PI * 2; // seed

    nozzleParams[i * 3] = (rng() - 0.5) * 0.22; // jitterX inside flue cap
    nozzleParams[i * 3 + 1] = (rng() - 0.5) * 0.28; // jitterZ inside flue cap
    nozzleParams[i * 3 + 2] = rng() * Math.PI * 2; // driftPhase
  }

  geometry.setAttribute('aSmoke', new THREE.InstancedBufferAttribute(smokeParams, 4));
  geometry.setAttribute('aNozzle', new THREE.InstancedBufferAttribute(nozzleParams, 3));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uMotionTime: sharedUniforms.uMotionTime,
      uDayFactor: sharedUniforms.uDayFactor,
      uReducedMotion: sharedUniforms.uReducedMotion,
      uSmokeIntensity: sharedUniforms.uSmokeIntensity,
    },
    vertexShader: /* glsl */ `
      attribute vec4 aSmoke;
      attribute vec3 aNozzle;

      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uSmokeIntensity;

      varying float vLife;
      varying float vSeed;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalDir;

      void main() {
        float intensity = clamp(uSmokeIntensity, 0.0, 1.0);
        if (intensity <= 0.002) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          vLife = 0.0;
          vSeed = 0.0;
          vViewNormal = vec3(0.0, 0.0, 1.0);
          vViewDir = vec3(0.0, 0.0, 1.0);
          vLocalDir = vec3(0.0, 1.0, 0.0);
          return;
        }

        // Smooth continuous mod(uTime * speed + aOffset, 1.0) ascent lifecycle
        float t = mod(uMotionTime * aSmoke.y + aSmoke.x, 1.0);
        vLife = t;
        vSeed = aSmoke.w;

        float calm = mix(1.0, 0.28, uReducedMotion);
        float w = uMotionTime * 0.52 * calm + aSmoke.w;

        // Rise 5.4m from chimney flue top with soft thermal deceleration
        float riseY = pow(t, 0.88) * 5.4;

        // Gentle prevailing high-altitude Nordic breeze (+X, -Z away from front camera)
        vec3 windDrift = vec3(
          pow(t, 1.32) * 1.95,
          0.0,
          -pow(t, 1.28) * 1.15
        );

        // 3D curl-like sinusoidal vortex deflection growing gracefully with height
        float eddyGrow = smoothstep(0.0, 0.52, t);
        vec3 curlDrift = vec3(
          sin(t * 5.4 + w) * 0.28 + cos(t * 2.9 - w * 0.7 + aNozzle.z) * 0.18,
          sin(t * 3.7 + aNozzle.z) * 0.11,
          cos(t * 4.8 + w * 0.85) * 0.26 + sin(t * 3.1 + w * 0.6) * 0.16
        ) * eddyGrow * calm;

        vec3 centerOffset = vec3(aNozzle.x, 0.0, aNozzle.y) + vec3(0.0, riseY, 0.0) + windDrift + curlDrift;

        // Scale smoothly along sin(t * PI) blended with natural atmospheric dispersion
        float lifeBell = sin(t * 3.14159265);
        float puffScale = aSmoke.z * (0.42 + 1.55 * pow(t, 0.62)) * (0.38 + 0.62 * lifeBell) * (0.62 + 0.38 * intensity);

        // Soft organic billowing deformation along icosphere surface
        float billow = 1.0 + 0.15 * sin(position.x * 9.5 + w) * cos(position.y * 8.5 - w * 0.8)
                           + 0.10 * sin(position.z * 10.0 + aNozzle.z + t * 4.0);
        vec3 displaced = position * billow * puffScale;

        // Gentle lazy tumble of each puff
        float spin = w * 0.35 + t * 1.4;
        float cs = cos(spin);
        float sn = sin(spin);
        vec3 spunPos = vec3(
          displaced.x * cs - displaced.z * sn,
          displaced.y,
          displaced.x * sn + displaced.z * cs
        );
        vec3 spunNormal = normalize(vec3(
          normal.x * cs - normal.z * sn,
          normal.y,
          normal.x * sn + normal.z * cs
        ));

        vLocalDir = normalize(spunNormal);

        vec4 mvPos = modelViewMatrix * vec4(centerOffset + spunPos, 1.0);
        vViewNormal = normalize(normalMatrix * spunNormal);
        vViewDir = normalize(-mvPos.xyz);

        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uDayFactor;
      uniform float uSmokeIntensity;

      varying float vLife;
      varying float vSeed;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalDir;

      void main() {
        float intensity = clamp(uSmokeIntensity, 0.0, 1.0);
        if (intensity <= 0.002) discard;

        // Smooth lifecycle envelope sin(t * PI)
        float lifeEnv = pow(max(sin(vLife * 3.14159265), 0.0), 1.3);

        // View-angle Fresnel soft edge feathering completely dissolves low-poly silhouettes
        float ndotv = abs(dot(normalize(vViewNormal), normalize(vViewDir)));
        float edgeFeather = pow(clamp(ndotv, 0.0, 1.0), 1.9);

        // Subtle procedural vapor wisp texture inside each puff
        float wisp = 0.78 + 0.22 * sin(vLocalDir.x * 4.5 + vSeed) * cos(vLocalDir.y * 4.0 - vLife * 5.0);

        // Graceful wispy atmospheric opacity visible against dark winter & autumn night skies
        float alpha = lifeEnv * edgeFeather * wisp * intensity * 0.26;
        if (alpha <= 0.002) discard;

        // Luminous moonlit silver-slate tint with warm hearth under-tint near chimney flue
        vec3 flueWarm = vec3(0.76, 0.58, 0.44);
        vec3 moonSilver = vec3(0.64, 0.72, 0.84);
        vec3 dayMist = vec3(0.75, 0.78, 0.83);

        vec3 nightSmoke = mix(flueWarm, moonSilver, smoothstep(0.04, 0.38, vLife));
        vec3 smokeCol = mix(nightSmoke, dayMist, uDayFactor);

        // Subtle moonlight/sky top-rim shading
        float topRim = 0.78 + 0.22 * clamp(vLocalDir.y * 0.5 + 0.5, 0.0, 1.0);
        smokeCol *= topRim;

        gl_FragColor = vec4(smokeCol, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    toneMapped: true,
  });

  const mesh = new THREE.InstancedMesh(geometry, material, SMOKE_PUFF_COUNT);
  mesh.name = 'Particles_Chimney_Smoke';
  mesh.position.set(smokeOrigin[0], smokeOrigin[1], smokeOrigin[2]);
  mesh.renderOrder = 13;
  initIdentityInstanceMatrices(mesh, SMOKE_PUFF_COUNT);
  assignOversizedBounds(geometry, new THREE.Vector3(0.9, 2.8, -0.5), 9.5, mesh);

  return { mesh, geometry, material };
}

// ---------------------------------------------------------------------------
// 7. Hinoki Soaking Tub Animated Water Surface Shader (`Terrace_Tub_Water`)
// ---------------------------------------------------------------------------

function createTerraceTubWaterMaterial(sharedUniforms: {
  uMotionTime: { value: number };
  uDayFactor: { value: number };
  uReducedMotion: { value: number };
  uWinterWeight: { value: number };
  uTubActive: { value: number };
}) {
  const material = new THREE.ShaderMaterial({
    name: 'Mat_Terrace_Tub_Water_Shader',
    uniforms: {
      uTime: sharedUniforms.uMotionTime,
      uDayFactor: sharedUniforms.uDayFactor,
      uReducedMotion: sharedUniforms.uReducedMotion,
      uWinterWeight: sharedUniforms.uWinterWeight,
      uTubActive: sharedUniforms.uTubActive,
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uReducedMotion;
      uniform float uTubActive;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vUv = uv;

        vec2 centered = uv - vec2(0.5);
        float radial = clamp(length(centered) * 2.0, 0.0, 1.0);
        float calm = mix(1.0, 0.18, uReducedMotion);
        float activity = mix(0.36, 1.0, uTubActive);

        // Pin perimeter flush against Hinoki cedar staves while gently breathing at center
        float rimPin = 1.0 - smoothstep(0.80, 0.98, radial);
        float wave = sin(radial * 14.0 - uTime * 2.2) * 0.0018
                   + sin(centered.x * 20.0 + centered.y * 16.0 + uTime * 1.75) * 0.0009;
        vec3 displaced = position + normalize(normal) * (wave * rimPin * calm * activity);

        vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);

        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uWinterWeight;
      uniform float uTubActive;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vec2 p = vUv - vec2(0.5);
        float pLen = length(p);
        float dist = clamp(pLen * 2.0, 0.0, 1.0);

        float calm = mix(1.0, 0.16, uReducedMotion);
        float activity = mix(0.42, 1.0, uTubActive);
        float t = uTime;

        // Layer 1: Concentric gentle thermal convection ripples radiating outward
        float concentric = sin(dist * 26.0 - t * 2.2);
        float dConcentric = cos(dist * 26.0 - t * 2.2) * 26.0;
        vec2 gradR = (p / max(pLen, 0.015)) * 2.0;

        // Layer 2: Dual diagonal capillary micro-shimmer waves
        vec2 dirA = vec2(0.82, 0.57);
        vec2 dirB = vec2(-0.61, 0.79);
        float phaseA = dot(p, dirA) * 44.0 + t * 1.95 + concentric * 0.42;
        float phaseB = dot(p, dirB) * 58.0 - t * 2.45 + sin(dist * 13.0 + t * 1.1) * 0.35;
        float capA = sin(phaseA);
        float capB = sin(phaseB);

        // Analytical surface normal perturbation (damped smoothly at stave rim meniscus)
        float edgeDamp = 1.0 - smoothstep(0.84, 1.0, dist);
        vec2 slope = (
          gradR * (dConcentric * 0.0046)
          + dirA * (cos(phaseA) * 0.064)
          + dirB * (cos(phaseB) * 0.050)
        ) * edgeDamp * calm * activity;

        vec3 baseN = normalize(vWorldNormal);
        vec3 N = normalize(baseN + vec3(-slope.x, 0.0, slope.y));

        // World-space view vector & Fresnel grazing sheen
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndotv, 0.0001), 3.6);
        float schlick = 0.04 + 0.96 * fresnel;

        // Radial edge meniscus (slightly darkened/refractive against the Hinoki cedar staves)
        float meniscus = smoothstep(0.75, 1.0, dist);
        float rimCrevice = smoothstep(0.90, 1.0, dist);

        // Soft thermal caustic shimmer from dual capillary interference
        float causticRaw = clamp(0.5 + 0.5 * (capA * 0.56 + capB * 0.44), 0.0, 1.0);
        float caustic = pow(max(causticRaw, 0.0001), 3.0);
        float crestShimmer = pow(max(clamp(0.5 + 0.5 * concentric, 0.0, 1.0), 0.0001), 4.0);

        // Active state: Warm submerged 2400K amber glow rising from center-ring (0.90-1.24 HDR peak, bloom-safe!)
        float centerRing = exp(-dist * dist * 2.05) * 0.84
                         + smoothstep(0.54, 0.85, dist) * (1.0 - smoothstep(0.87, 0.99, dist)) * 0.48;
        float breathe = 0.94 + 0.06 * sin(t * 1.45) * calm;

        vec3 warmDeepBody = vec3(0.036, 0.074, 0.088);
        vec3 amber2400K   = vec3(1.18,  0.46,  0.068);
        vec3 causticGold  = vec3(1.24,  0.66,  0.14);

        vec3 activeCol = warmDeepBody * (1.0 - 0.36 * meniscus)
                       + amber2400K * centerRing * (0.72 + 0.24 * crestShimmer) * breathe
                       + causticGold * caustic * (0.18 + 0.20 * centerRing) * activity;

        // Inactive state: Tranquil deep moonlit slate-teal spa water
        vec3 offDeep   = vec3(0.030, 0.070, 0.094);
        vec3 offNight  = vec3(0.055, 0.128, 0.160);
        vec3 offDay    = vec3(0.105, 0.225, 0.268);
        vec3 offTint   = mix(offNight, offDay, uDayFactor);
        vec3 inactiveCol = mix(offDeep, offTint, (1.0 - dist * 0.54) * (0.78 + 0.22 * caustic));
        inactiveCol *= (1.0 - 0.44 * meniscus);

        vec3 waterCol = mix(inactiveCol, activeCol, uTubActive);

        // Subtle Fresnel grazing sheen catching cool sky / night ambient + gentle specular wave glint
        vec3 skyRefl = mix(vec3(0.25, 0.38, 0.58), vec3(0.56, 0.72, 0.86), uDayFactor);
        skyRefl = mix(skyRefl, skyRefl * vec3(0.92, 1.0, 1.10), uWinterWeight * 0.5);

        vec3 lightDir = normalize(mix(vec3(-0.35, 0.78, -0.52), vec3(0.42, 0.82, 0.38), uDayFactor));
        vec3 H = normalize(lightDir + V);
        float spec = pow(max(dot(N, H), 0.0001), 84.0) * (0.26 + 0.30 * uDayFactor) * edgeDamp;

        vec3 finalCol = mix(waterCol, skyRefl, schlick * 0.46) + skyRefl * spec;
        // Refractive dark contact meniscus right along cedar staves
        finalCol *= (1.0 - 0.34 * rimCrevice);
        // Clamp HDR cleanly below nuclear bloom blowout (~0.9-1.25 peak)
        finalCol = min(finalCol, vec3(1.24, 0.96, 0.88));

        // Translucent looking down into wet Hinoki bench & LED ring; richer opacity at grazing angle & meniscus
        float alpha = clamp(mix(0.56, 0.86, schlick) + meniscus * 0.14 + uTubActive * 0.05, 0.54, 0.93);
        gl_FragColor = vec4(finalCol, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    toneMapped: false,
  });

  return { material };
}

// ---------------------------------------------------------------------------
// 8. Hinoki Soaking Tub Billowing Steam (`Particles_Tub_Steam`, 28 Fresnel puffs)
// ---------------------------------------------------------------------------

function createTubSteamSystem(sharedUniforms: {
  uMotionTime: { value: number };
  uDayFactor: { value: number };
  uReducedMotion: { value: number };
  uTubActive: { value: number };
  uTubSteamBoost: { value: number };
}) {
  const rng = createRng(613921);
  const tubPivot = CABIN_PROPS_BY_NAME.Prop_Terrace_Tub.animation.pivot;
  // Spawn right over water disc at [-3.44, 3.84, -2.22]
  const steamOrigin = new THREE.Vector3(tubPivot[0], 3.84, tubPivot[2]);

  // Smooth icosphere puff dissolved by Fresnel + procedural FBM noise (zero square edges)
  const geometry = new THREE.IcosahedronGeometry(0.145, 2);

  const steamParams = new Float32Array(TUB_STEAM_COUNT * 4); // [lifeOffset, speed, baseScale, seed]
  const ringParams = new Float32Array(TUB_STEAM_COUNT * 4);  // [spawnX, spawnZ, curlAmp, driftPhase]

  for (let i = 0; i < TUB_STEAM_COUNT; i++) {
    const stratifiedLife = (i + rng() * 0.82) / TUB_STEAM_COUNT;
    steamParams[i * 4] = stratifiedLife;
    steamParams[i * 4 + 1] = 0.18 + rng() * 0.085; // ~4.0-5.5s serene ascent
    steamParams[i * 4 + 2] = 0.72 + rng() * 0.46; // baseScale
    steamParams[i * 4 + 3] = rng() * Math.PI * 2; // seed

    // Subtle stratified ring over r <= 0.36m
    const ang = (i / TUB_STEAM_COUNT) * Math.PI * 2 + (rng() - 0.5) * 0.45;
    const rad = (0.14 + 0.86 * Math.sqrt(rng())) * 0.36;
    ringParams[i * 4] = Math.cos(ang) * rad;
    ringParams[i * 4 + 1] = Math.sin(ang) * rad;
    ringParams[i * 4 + 2] = 0.065 + rng() * 0.065; // curlAmp
    ringParams[i * 4 + 3] = rng() * Math.PI * 2;   // driftPhase
  }

  geometry.setAttribute('aSteam', new THREE.InstancedBufferAttribute(steamParams, 4));
  geometry.setAttribute('aRing', new THREE.InstancedBufferAttribute(ringParams, 4));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uMotionTime: sharedUniforms.uMotionTime,
      uDayFactor: sharedUniforms.uDayFactor,
      uReducedMotion: sharedUniforms.uReducedMotion,
      uTubActive: sharedUniforms.uTubActive,
      uTubSteamBoost: sharedUniforms.uTubSteamBoost,
    },
    vertexShader: /* glsl */ `
      attribute vec4 aSteam;
      attribute vec4 aRing;

      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uTubActive;
      uniform float uTubSteamBoost;

      varying float vLife;
      varying float vSeed;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalDir;

      void main() {
        float tubActive = clamp(uTubActive, 0.0, 1.0);
        if (tubActive <= 0.002) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          vLife = 0.0;
          vSeed = 0.0;
          vViewNormal = vec3(0.0, 0.0, 1.0);
          vViewDir = vec3(0.0, 0.0, 1.0);
          vLocalDir = vec3(0.0, 1.0, 0.0);
          return;
        }

        float t = mod(uMotionTime * aSteam.y + aSteam.x, 1.0);
        vLife = t;
        vSeed = aSteam.w;

        float calm = mix(1.0, 0.25, uReducedMotion);
        float w = uMotionTime * 0.68 * calm + aSteam.w;

        // Rise gracefully 0.0 -> 0.88m above hot soaking tub surface
        float riseY = pow(max(t, 0.0001), 0.90) * 0.88;

        // Gentle curling curl/sine convective drift + soft NW terrace breeze
        float curlGrow = smoothstep(0.0, 0.55, t);
        vec3 curlDrift = vec3(
          sin(t * 6.2 + w) * aRing.z + cos(t * 3.1 - w * 0.7 + aRing.w) * 0.045 + pow(max(t, 0.0001), 1.35) * 0.14,
          sin(t * 4.0 + aRing.w) * 0.025,
          cos(t * 5.4 + w * 0.85) * aRing.z + sin(t * 2.9 + aRing.w) * 0.040 - pow(max(t, 0.0001), 1.30) * 0.08
        ) * curlGrow * calm;

        vec3 centerOffset = vec3(aRing.x, riseY, aRing.y) + curlDrift;

        // Soft billowing expansion scaled slightly fuller during crisp Autumn & Winter
        float lifeBell = sin(t * 3.14159265);
        float coldFullness = mix(0.92, 1.18, clamp((uTubSteamBoost - 1.0) / 0.55, 0.0, 1.0));
        float puffScale = aSteam.z * (0.42 + 0.78 * pow(max(t, 0.0001), 0.72)) * (0.44 + 0.56 * lifeBell) * (0.72 + 0.28 * tubActive) * coldFullness;

        float billow = 1.0 + 0.16 * sin(position.x * 13.0 + w) * cos(position.y * 11.5 - w * 0.85)
                           + 0.11 * sin(position.z * 14.0 + aRing.w + t * 4.5);
        vec3 displaced = position * billow * puffScale;

        float spin = w * 0.42 + t * 1.5;
        float cs = cos(spin);
        float sn = sin(spin);
        vec3 spunPos = vec3(
          displaced.x * cs - displaced.z * sn,
          displaced.y,
          displaced.x * sn + displaced.z * cs
        );
        vec3 spunNormal = normalize(vec3(
          normal.x * cs - normal.z * sn,
          normal.y,
          normal.x * sn + normal.z * cs
        ));

        vLocalDir = spunNormal;

        vec4 mvPos = modelViewMatrix * vec4(centerOffset + spunPos, 1.0);
        vViewNormal = normalize(normalMatrix * spunNormal);
        vViewDir = normalize(-mvPos.xyz);

        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uDayFactor;
      uniform float uTubActive;
      uniform float uTubSteamBoost;

      varying float vLife;
      varying float vSeed;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalDir;

      ${NOISE_FBM_GLSL}

      void main() {
        float tubActive = clamp(uTubActive, 0.0, 1.0);
        if (tubActive <= 0.002) discard;

        // Smooth lifecycle fade-in above water & gradual atmospheric dissipation
        float lifeEnv = smoothstep(0.0, 0.16, vLife) * pow(max(1.0 - smoothstep(0.22, 1.0, vLife), 0.0001), 1.25);

        // Radial Fresnel edge feathering eliminates any geometric silhouettes
        float ndotv = abs(dot(normalize(vViewNormal), normalize(vViewDir)));
        float radialFeather = pow(clamp(ndotv, 0.0001, 1.0), 3.0);

        // Procedural scrolling FBM vapor texture
        vec2 noiseCoord = vLocalDir.xz * 2.6 + vec2(vSeed * 1.3, vLocalDir.y * 2.2 - vLife * 3.1);
        float vapor = fbm3(noiseCoord);
        float wispAlpha = smoothstep(0.32, 0.86, vapor * 0.85 + radialFeather * 0.32);

        // Boosted 1.55x in crisp Autumn & Winter via uTubSteamBoost (1.0 -> 1.55)
        float alpha = clamp(lifeEnv * radialFeather * wispAlpha * 0.24 * uTubSteamBoost * tubActive, 0.0, 0.62);
        if (alpha <= 0.002) discard;

        // Soft warm-white tint catching underwater 2400K amber glow at base & cool night sky near top
        vec3 warmBase = vec3(0.95, 0.74, 0.50);
        vec3 coolNightTop = vec3(0.68, 0.78, 0.90);
        vec3 dayTop = vec3(0.89, 0.92, 0.96);
        vec3 topCol = mix(coolNightTop, dayTop, uDayFactor);

        vec3 steamCol = mix(warmBase, topCol, smoothstep(0.05, 0.54, vLife));
        steamCol *= 0.84 + 0.16 * clamp(vLocalDir.y * 0.5 + 0.5, 0.0, 1.0);

        gl_FragColor = vec4(steamCol, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    side: THREE.FrontSide,
    toneMapped: true,
  });

  const mesh = new THREE.InstancedMesh(geometry, material, TUB_STEAM_COUNT);
  mesh.name = 'Particles_Tub_Steam';
  mesh.position.copy(steamOrigin);
  mesh.renderOrder = 13;
  initIdentityInstanceMatrices(mesh, TUB_STEAM_COUNT);
  assignOversizedBounds(geometry, new THREE.Vector3(0.05, 0.45, 0.0), 1.8, mesh);

  return { mesh, geometry, material };
}

// ---------------------------------------------------------------------------
// 9. Espresso Cup Delicate Curling Steam (`Particles_Espresso_Steam`, 14 wisps)
// ---------------------------------------------------------------------------

function createEspressoSteamSystem(sharedUniforms: {
  uMotionTime: { value: number };
  uDayFactor: { value: number };
  uReducedMotion: { value: number };
  uEspressoSteam: { value: number };
}) {
  const rng = createRng(824519);
  // Ceramic espresso cup lip sits strictly at world [-1.62, 1.15, -2.62]
  const cupOrigin = new THREE.Vector3(-1.62, 1.15, -2.62);
  const geometry = createSteamWispGeometry();

  const wispParams = new Float32Array(ESPRESSO_STEAM_COUNT * 4); // [lifeOffset, riseSpeed, width, height]
  const curlParams = new Float32Array(ESPRESSO_STEAM_COUNT * 4); // [spawnX, spawnZ, curlFreq, seed]

  for (let i = 0; i < ESPRESSO_STEAM_COUNT; i++) {
    const stratifiedLife = (i + rng() * 0.78) / ESPRESSO_STEAM_COUNT;
    wispParams[i * 4] = stratifiedLife;
    wispParams[i * 4 + 1] = 0.28 + rng() * 0.14; // delicate 2.4-3.5s rise
    wispParams[i * 4 + 2] = 0.048 + rng() * 0.030; // curling ribbon width (4.8-7.8cm)
    wispParams[i * 4 + 3] = 0.11 + rng() * 0.065; // wisp segment height (11-17.5cm)

    const ang = (i / ESPRESSO_STEAM_COUNT) * Math.PI * 2 + rng() * 0.6;
    const rad = Math.sqrt(rng()) * 0.045; // strictly inside r=0.045m cup opening
    curlParams[i * 4] = Math.cos(ang) * rad;
    curlParams[i * 4 + 1] = Math.sin(ang) * rad;
    curlParams[i * 4 + 2] = 2.6 + rng() * 1.6; // curlFreq
    curlParams[i * 4 + 3] = rng() * Math.PI * 2; // seed
  }

  geometry.setAttribute('aWisp', new THREE.InstancedBufferAttribute(wispParams, 4));
  geometry.setAttribute('aCurl', new THREE.InstancedBufferAttribute(curlParams, 4));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uMotionTime: sharedUniforms.uMotionTime,
      uDayFactor: sharedUniforms.uDayFactor,
      uReducedMotion: sharedUniforms.uReducedMotion,
      uEspressoSteam: sharedUniforms.uEspressoSteam,
    },
    vertexShader: /* glsl */ `
      attribute vec4 aWisp;
      attribute vec4 aCurl;

      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uEspressoSteam;

      varying vec2 vUv;
      varying float vLife;
      varying float vNormH;
      varying float vSeed;

      void main() {
        float steam = clamp(uEspressoSteam, 0.0, 1.0);
        if (steam <= 0.002) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          vUv = uv;
          vLife = 0.0;
          vNormH = 0.0;
          vSeed = 0.0;
          return;
        }

        vUv = uv;
        vSeed = aCurl.w;

        float calm = mix(1.0, 0.24, uReducedMotion);
        float t = mod(uMotionTime * aWisp.y + aWisp.x, 1.0);
        vLife = t;

        // Rise cleanly 0.0 -> 0.44m above the ceramic espresso cup
        float wispH = aWisp.w * (0.72 + 0.38 * sin(t * 3.14159265));
        float riseBase = t * max(0.08, 0.44 - wispH * 0.62);
        float vertY = clamp(riseBase + position.y * wispH, 0.0, 0.44);
        float normH = clamp(vertY / 0.44, 0.0, 1.0);
        vNormH = normH;

        // Delicate 3D helical S-curl expanding softly as warm vapor rises
        float curlPhase = normH * 7.8 - uMotionTime * aCurl.z * calm + aCurl.w;
        float curlAmp = (0.007 + 0.036 * pow(max(normH, 0.0001), 1.15)) * calm;
        vec3 spineLocal = vec3(
          aCurl.x + sin(curlPhase) * curlAmp,
          vertY,
          aCurl.y + cos(curlPhase * 0.86 + 1.15) * curlAmp * 0.85 + pow(max(normH, 0.0001), 1.35) * 0.022
        );

        // Exact cylindrical view-space billboarding around the curling vertical spine
        vec4 mvSpine = modelViewMatrix * vec4(spineLocal, 1.0);
        float widthProfile = (0.52 + 0.92 * pow(max(normH, 0.0001), 0.72)) * (0.68 + 0.32 * sin(uv.y * 3.14159265));
        mvSpine.x += position.x * aWisp.z * widthProfile * (0.78 + 0.22 * steam);

        gl_Position = projectionMatrix * mvSpine;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uEspressoSteam;

      varying vec2 vUv;
      varying float vLife;
      varying float vNormH;
      varying float vSeed;

      ${NOISE_FBM_GLSL}

      void main() {
        float steam = clamp(uEspressoSteam, 0.0, 1.0);
        if (steam <= 0.002) discard;

        float calm = mix(1.0, 0.24, uReducedMotion);
        float scrollT = uMotionTime * 1.45 * calm;

        // Sinuous S-wave tendril carved with soft Gaussian cross-section + fine FBM vapor
        float sWave = sin(vUv.y * 6.2831853 - scrollT * 1.35 + vSeed) * 0.18 * vUv.y;
        float xDist = abs((vUv.x - 0.5) * 2.0 + sWave);
        float lateral = exp(-xDist * xDist * 5.0) * (1.0 - smoothstep(0.28, 1.0, xDist));

        float vertSoft = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.76, 1.0, vUv.y));
        float lifeEnv = smoothstep(0.0, 0.14, vLife) * pow(max(1.0 - smoothstep(0.24, 1.0, vLife), 0.0001), 1.2);
        float heightEnv = smoothstep(0.0, 0.06, vNormH) * (1.0 - smoothstep(0.58, 1.0, vNormH));

        vec2 noiseUv = vec2(vUv.x * 2.6 + vSeed * 1.4, vUv.y * 3.2 - scrollT * 0.85);
        float n = fbm3(noiseUv);
        float wisp = smoothstep(0.20, 0.82, n);

        float alpha = lateral * vertSoft * lifeEnv * heightEnv * (0.48 + 0.52 * wisp) * steam * 0.58;
        if (alpha <= 0.002) discard;

        // Warm-ivory coffee vapor catching interior ambient light cleanly at Living Room view
        vec3 warmCream = vec3(1.0, 0.95, 0.88);
        vec3 softTip = mix(vec3(0.92, 0.91, 0.90), vec3(0.98, 0.97, 0.95), uDayFactor);
        vec3 col = mix(warmCream, softTip, smoothstep(0.10, 0.86, vNormH));

        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide,
    toneMapped: true,
  });

  const mesh = new THREE.InstancedMesh(geometry, material, ESPRESSO_STEAM_COUNT);
  mesh.name = 'Particles_Espresso_Steam';
  mesh.position.copy(cupOrigin);
  mesh.renderOrder = 14;
  initIdentityInstanceMatrices(mesh, ESPRESSO_STEAM_COUNT);
  assignOversizedBounds(geometry, new THREE.Vector3(0.0, 0.22, 0.0), 0.75, mesh);

  return { mesh, geometry, material };
}

// ---------------------------------------------------------------------------
// 10. Golden Floating Interior Dust Motes (`Particles_Interior_Dust`, 90 motes)
// ---------------------------------------------------------------------------

function createInteriorDustSystem(sharedUniforms: {
  uMotionTime: { value: number };
  uDayFactor: { value: number };
  uReducedMotion: { value: number };
  uHearthIntensity: { value: number };
  uDustVisibility: { value: number };
  uPixelRatio: { value: number };
}) {
  const rng = createRng(947381);
  const geometry = new THREE.BufferGeometry();

  const positions = new Float32Array(INTERIOR_DUST_COUNT * 3);
  const driftParams = new Float32Array(INTERIOR_DUST_COUNT * 4); // [ampX, ampY, ampZ, speed]
  const moteParams = new Float32Array(INTERIOR_DUST_COUNT * 4);  // [phase, twinkleFreq, warmth, basePx]

  // Interleave Living/Atrium and Study/Loft motes so mobile 0.5x drawRange keeps balanced room coverage
  for (let i = 0; i < INTERIOR_DUST_COUNT; i++) {
    const inLivingAtrium = i % 5 !== 1 && i % 5 !== 3; // 54 Living/Atrium (60%), 36 Study/Loft (40%)
    let x: number;
    let y: number;
    let z: number;

    if (inLivingAtrium) {
      // Double-height Living / Atrium volume: X:[-3.6, 0.3], Y:[0.8, 4.4], Z:[-2.4, 1.6]
      x = -3.6 + rng() * 3.9;
      z = -2.4 + rng() * 4.0;
      if (x < -1.35 && z < -0.15) {
        // Under the NW upper roof terrace slab (ceiling at Y=3.04m)
        y = 0.8 + rng() * 2.05;
      } else {
        y = 0.8 + rng() * 3.6;
      }
    } else {
      // Study / Loft / Wellness interior volume: X:[0.9, 3.8], Y:[1.0, 5.0], Z:[-2.5, 1.4]
      x = 0.9 + rng() * 2.9;
      z = -2.5 + rng() * 3.9;
      if (z > 0.25) {
        // Ground-floor Wellness wing (canopy ceiling at Y=3.04m)
        y = 1.0 + rng() * 1.85;
      } else if (rng() < 0.52) {
        // Ground-floor Study below loft slab
        y = 1.0 + rng() * 1.85;
      } else {
        // Upper Loft Bedroom above loft slab (Y=3.28m)
        y = 3.55 + rng() * 1.45;
      }
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    driftParams[i * 4] = 0.08 + rng() * 0.14; // ampX
    driftParams[i * 4 + 1] = 0.06 + rng() * 0.12; // ampY
    driftParams[i * 4 + 2] = 0.08 + rng() * 0.14; // ampZ
    driftParams[i * 4 + 3] = 0.18 + rng() * 0.26; // slow warm convection speed

    moteParams[i * 4] = rng() * Math.PI * 2; // phase
    moteParams[i * 4 + 1] = 0.55 + rng() * 1.05; // twinkleFreq
    moteParams[i * 4 + 2] = rng(); // warmth tint variation
    moteParams[i * 4 + 3] = 2.1 + rng() * 2.3; // dainty 2.1-4.4px pinpoint mote
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aDrift', new THREE.BufferAttribute(driftParams, 4));
  geometry.setAttribute('aMote', new THREE.BufferAttribute(moteParams, 4));
  assignOversizedBounds(geometry, new THREE.Vector3(0.0, 2.8, -0.5), 7.5);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uMotionTime: sharedUniforms.uMotionTime,
      uDayFactor: sharedUniforms.uDayFactor,
      uReducedMotion: sharedUniforms.uReducedMotion,
      uHearthIntensity: sharedUniforms.uHearthIntensity,
      uDustVisibility: sharedUniforms.uDustVisibility,
      uPixelRatio: sharedUniforms.uPixelRatio,
    },
    vertexShader: /* glsl */ `
      attribute vec4 aDrift;
      attribute vec4 aMote;

      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uDustVisibility;
      uniform float uPixelRatio;

      varying float vAlpha;
      varying float vWarmth;

      void main() {
        float vis = clamp(uDustVisibility, 0.0, 1.0);
        if (vis <= 0.002) {
          gl_PointSize = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          vAlpha = 0.0;
          vWarmth = 0.0;
          return;
        }

        vWarmth = aMote.z;
        float calm = mix(1.0, 0.22, uReducedMotion);
        float wt = uMotionTime * aDrift.w + aMote.x;

        // Slow warm convective currents gently circulating indoors
        vec3 offset = vec3(
          sin(wt) * aDrift.x + cos(wt * 0.53 + aMote.x) * aDrift.x * 0.35,
          sin(wt * 0.78 + aMote.x * 1.3) * aDrift.y + cos(wt * 0.41) * 0.035,
          cos(wt * 0.91 - aMote.x * 0.7) * aDrift.z + sin(wt * 0.47 + 1.4) * aDrift.z * 0.30
        ) * calm;

        vec3 worldPos = position + offset;
        float twinkle = 0.38 + 0.62 * (0.5 + 0.5 * sin(uMotionTime * aMote.y * calm + aMote.x * 2.7));
        vAlpha = vis * twinkle;

        vec4 mvPos = modelViewMatrix * vec4(worldPos, 1.0);
        float distFactor = clamp(6.0 / max(1.2, -mvPos.z), 0.72, 1.28);
        float size = aMote.w * distFactor * min(uPixelRatio, 1.35);
        gl_PointSize = clamp(size, 2.0, 5.5);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uDayFactor;
      uniform float uHearthIntensity;

      varying float vAlpha;
      varying float vWarmth;

      void main() {
        if (vAlpha <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        if (r2 > 0.25) discard;

        float r = sqrt(r2);
        float core = exp(-r2 * 26.0);
        float halo = exp(-r2 * 8.0) * 0.42;
        float shape = (core + halo) * (1.0 - smoothstep(0.16, 0.5, r));

        // Warm golden-amber pinpoint motes catching interior lamps, hearth & Nordic sunbeams
        vec3 amberMote = vec3(1.04, 0.66, 0.26);
        vec3 honeyMote = vec3(1.08, 0.84, 0.46);
        vec3 baseGold = mix(amberMote, honeyMote, vWarmth);
        vec3 dayGold = mix(baseGold, vec3(1.06, 0.92, 0.64), uDayFactor * 0.65);
        vec3 col = dayGold + vec3(0.14, 0.05, 0.0) * clamp(uHearthIntensity, 0.0, 1.0) * (1.0 - uDayFactor * 0.6);

        float intensity = shape * vAlpha * 0.66;
        gl_FragColor = vec4(col * intensity, intensity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });

  const points = new THREE.Points(geometry, material);
  points.name = 'Particles_Interior_Dust';
  points.renderOrder = 9;

  return { points, geometry, material };
}

// ---------------------------------------------------------------------------
// Public Controller Factory
// ---------------------------------------------------------------------------

export function createSeasonParticles(opts?: SeasonParticlesOptions): SeasonParticlesController {
  const group = new THREE.Group();
  group.name = 'Season_Particles_Root';

  const exclusion = buildCabinExclusionUniforms();

  const sharedUniforms = {
    uMotionTime: { value: 0 },
    uDayFactor: { value: 0 },
    uReducedMotion: { value: 0 },
    uSpringWeight: { value: 0 },
    uSummerWeight: { value: 0 },
    uAutumnWeight: { value: 1 },
    uWinterWeight: { value: 0 },
    uHearthIntensity: { value: 1 },
    uSmokeIntensity: { value: 1 },
    uTubActive: { value: 1 },
    uTubSteamBoost: { value: 1.55 },
    uEspressoSteam: { value: 0 },
    uDustVisibility: { value: 0.18 },
    uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1 },
    exclusion,
  };

  const petals = createSpringPetalsSystem(sharedUniforms);
  const fireflies = createSummerFirefliesSystem(sharedUniforms);
  const leaves = createAutumnLeavesSystem(sharedUniforms);
  const snow = createWinterSnowSystem(sharedUniforms);
  const fireplace = createFireplaceSystem(sharedUniforms);
  const smoke = createChimneySmokeSystem(sharedUniforms);
  const tubWater = createTerraceTubWaterMaterial(sharedUniforms);
  const tubSteam = createTubSteamSystem(sharedUniforms);
  const espressoSteam = createEspressoSteamSystem(sharedUniforms);
  const interiorDust = createInteriorDustSystem(sharedUniforms);

  // Sleep non-default seasonal & indoor micro-particles upfront so Three.js compileAsync()
  // skips compiling dormant shaders at boot (-5 programs) and submits 0 draw calls until active.
  petals.mesh.visible = false;
  fireflies.points.visible = false;
  leaves.mesh.visible = true;
  snow.points.visible = false;
  espressoSteam.mesh.visible = false;
  interiorDust.points.visible = false;

  // Live PerspectiveCamera distance probe (zero allocations, shadow-camera safe) for >14m culling
  // when callers omit `params.cameraDistance`.
  let liveCamOriginDist = 32.0;
  const captureParticleCamDist = (
    _renderer: THREE.WebGLRenderer,
    _scene: THREE.Scene,
    cam: THREE.Camera,
  ): void => {
    if ((cam as THREE.PerspectiveCamera).isPerspectiveCamera) {
      const e = cam.matrixWorld.elements;
      liveCamOriginDist = Math.hypot(e[12]!, e[13]!, e[14]!);
    }
  };
  petals.mesh.onBeforeRender = captureParticleCamDist;
  fireflies.points.onBeforeRender = captureParticleCamDist;
  leaves.mesh.onBeforeRender = captureParticleCamDist;
  snow.points.onBeforeRender = captureParticleCamDist;
  smoke.mesh.onBeforeRender = captureParticleCamDist;
  tubSteam.mesh.onBeforeRender = captureParticleCamDist;

  group.add(
    petals.mesh,
    fireflies.points,
    leaves.mesh,
    snow.points,
    fireplace.group,
    smoke.mesh,
    tubSteam.mesh,
    espressoSteam.mesh,
    interiorDust.points,
  );

  // Track bound Hinoki tub water mesh for clean replacement & disposal restoration
  let boundTubWaterMesh: THREE.Mesh | null = null;
  let originalTubWaterMaterial: THREE.Material | THREE.Material[] | null = null;

  const bindTerraceTubWater = (mesh: THREE.Mesh | null): void => {
    if (mesh === boundTubWaterMesh) return;

    if (boundTubWaterMesh && originalTubWaterMaterial && boundTubWaterMesh.material === tubWater.material) {
      boundTubWaterMesh.material = originalTubWaterMaterial;
    }
    boundTubWaterMesh = null;
    originalTubWaterMaterial = null;

    if (mesh) {
      boundTubWaterMesh = mesh;
      originalTubWaterMaterial = mesh.material;
      mesh.material = tubWater.material;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.renderOrder = 1;
    }
  };

  if (opts?.terraceTubWater) {
    bindTerraceTubWater(opts.terraceTubWater);
  }

  // Smooth motion-time & v2 VFX state for glitch-free transitions without pops
  let initialized = false;
  let lastRawTime = 0;
  let motionTime = 0;
  let motionSpeed = 1;
  let reducedBlend = 0;
  let effectiveHearth = 0;
  let effectiveTubActive = 1;
  let effectiveEspressoSteam = 0;
  let effectiveDustVisibility = 0.18;

  const update = (params: ParticleFrameParams): void => {
    const wantReduced = Boolean(params.reducedMotion);
    const targetSpeed = wantReduced ? 0.04 : 1.0;
    const targetReduced = wantReduced ? 1.0 : 0.0;

    // 3-Stage Hearth resolution (fully backwards-compatible with v1 fireplaceOn + hearthIntensity)
    const hasStage = params.hearthStage !== undefined;
    const isHearthLit = hasStage ? params.hearthStage > 0 : params.fireplaceOn;
    const stageFallback = params.hearthStage === 2 ? 1.0 : params.hearthStage === 1 ? 0.45 : 0.0;
    const rawHearth = clamp01(params.hearthIntensity);
    const targetHearth = isHearthLit ? (rawHearth > 0.001 ? rawHearth : stageFallback) : 0.0;

    // v2 Hinoki tub, espresso steam & interior dust targets (culled >14m outside close interior view)
    const isMobile = Boolean(params.isMobile);
    const cutawayVal = clamp01(params.cutawayFactor ?? 0);
    const isCloseInterior = Boolean(params.isInterior) || cutawayVal > 0.15;
    const effectiveCamDist =
      params.cameraDistance ?? (params.isInterior ? 3.0 : liveCamOriginDist);
    const withinIndoorMicroRange = isCloseInterior || effectiveCamDist <= 14.0;

    const targetTubActive = params.terraceTubOn !== false ? 1.0 : 0.0;
    const rawEspressoSteam = clamp01(
      Math.max(params.espressoBrewing ? 0.9 : 0.0, params.espressoSteamLevel ?? 0.0),
    );
    const targetEspressoSteam = withinIndoorMicroRange ? rawEspressoSteam : 0.0;

    let targetDustVis = 0.0;
    if (withinIndoorMicroRange) {
      if (isCloseInterior) {
        const cutawayReveal = smoothstepRange(0.2, 0.72, cutawayVal);
        const contextReveal = Math.max(params.isInterior ? 1.0 : 0.0, cutawayReveal);
        targetDustVis = (0.18 + 0.82 * contextReveal) * (isMobile ? 0.85 : 1.0);
      } else if (!isMobile) {
        // Gentle close-exterior window peek fade (<13.2m), strictly 0 at >=13.5m & on mobile exterior
        targetDustVis = 0.18 * (1.0 - smoothstepRange(9.5, 13.5, effectiveCamDist));
      }
    }

    if (!initialized) {
      initialized = true;
      lastRawTime = params.time;
      motionTime = params.time;
      motionSpeed = targetSpeed;
      reducedBlend = targetReduced;
      effectiveHearth = targetHearth;
      effectiveTubActive = targetTubActive;
      effectiveEspressoSteam = targetEspressoSteam;
      effectiveDustVisibility = targetDustVis;
    } else {
      const rawStep = params.dt > 0 ? params.dt : Math.max(0, params.time - lastRawTime);
      const stepDt = Math.min(Math.max(rawStep, 0), 0.1);
      lastRawTime = params.time;

      if (stepDt > 0) {
        const damp = 1 - Math.exp(-stepDt * 6.0);
        motionSpeed += (targetSpeed - motionSpeed) * damp;
        reducedBlend += (targetReduced - reducedBlend) * damp;
        motionTime += stepDt * motionSpeed;

        if (isHearthLit) {
          const hearthDamp = 1 - Math.exp(-stepDt * 10.0);
          effectiveHearth += (targetHearth - effectiveHearth) * hearthDamp;
        } else if (effectiveHearth > 0) {
          // Smooth die-down when fireplace extinguishes, capped by store's hearthIntensity
          const offDamp = 1 - Math.exp(-stepDt * 5.0);
          effectiveHearth += (0 - effectiveHearth) * offDamp;
          if (rawHearth < effectiveHearth) {
            effectiveHearth = rawHearth;
          }
          if (effectiveHearth < 0.005) {
            effectiveHearth = 0;
          }
        }

        if (targetTubActive !== effectiveTubActive) {
          const tubDamp = 1 - Math.exp(-stepDt * 4.5);
          effectiveTubActive += (targetTubActive - effectiveTubActive) * tubDamp;
          if (targetTubActive === 0 && effectiveTubActive < 0.005) effectiveTubActive = 0;
        }

        if (!withinIndoorMicroRange) {
          effectiveEspressoSteam = 0;
          effectiveDustVisibility = 0;
        } else {
          if (targetEspressoSteam > 0 || effectiveEspressoSteam > 0) {
            const espressoRate = targetEspressoSteam > effectiveEspressoSteam ? 4.5 : 2.6;
            const espressoDamp = 1 - Math.exp(-stepDt * espressoRate);
            effectiveEspressoSteam +=
              (targetEspressoSteam - effectiveEspressoSteam) * espressoDamp;
            if (targetEspressoSteam === 0 && effectiveEspressoSteam < 0.005) {
              effectiveEspressoSteam = 0;
            }
          }
          if (targetDustVis > 0 || effectiveDustVisibility > 0) {
            const dustDamp = 1 - Math.exp(-stepDt * 5.0);
            effectiveDustVisibility += (targetDustVis - effectiveDustVisibility) * dustDamp;
            if (targetDustVis === 0 && effectiveDustVisibility < 0.005) {
              effectiveDustVisibility = 0;
            }
          }
        }
      } else {
        motionSpeed = targetSpeed;
        reducedBlend = targetReduced;
        effectiveHearth = targetHearth;
        effectiveTubActive = targetTubActive;
        effectiveEspressoSteam = targetEspressoSteam;
        effectiveDustVisibility = targetDustVis;
      }
    }

    const springW = cyclicSeasonWeight(params.seasonValue, 0);
    const summerW = cyclicSeasonWeight(params.seasonValue, 1);
    const autumnW = cyclicSeasonWeight(params.seasonValue, 2);
    const winterW = cyclicSeasonWeight(params.seasonValue, 3);
    const smokeW = clamp01(params.chimneySmokeIntensity);

    const springActive = springW >= 0.005;
    const summerActive = summerW >= 0.005;
    const autumnActive = autumnW >= 0.005;
    const winterActive = winterW >= 0.005;
    const hearthActive = effectiveHearth >= 0.005;
    const smokeActive = smokeW >= 0.005;
    const tubActive = effectiveTubActive >= 0.005;
    const espressoActive = withinIndoorMicroRange && effectiveEspressoSteam >= 0.005;
    const dustActive = withinIndoorMicroRange && effectiveDustVisibility >= 0.005;
    const hasBoundTubWater = boundTubWaterMesh !== null;

    const anyActive =
      springActive ||
      summerActive ||
      autumnActive ||
      winterActive ||
      hearthActive ||
      smokeActive ||
      tubActive ||
      espressoActive ||
      dustActive ||
      hasBoundTubWater;

    if (anyActive) {
      sharedUniforms.uMotionTime.value = motionTime;
      sharedUniforms.uDayFactor.value = clamp01(params.dayFactor);
      sharedUniforms.uReducedMotion.value = reducedBlend;
      if (summerActive || winterActive || hearthActive || dustActive) {
        sharedUniforms.uPixelRatio.value =
          typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
      }
    }

    // 0-Draw-Call hibernation for inactive seasonal & >14m indoor particle systems:
    // skip uniform & drawRange writes whenever weight < 0.005 or outside 14m indoor range.
    if (petals.mesh.visible !== springActive) {
      petals.mesh.visible = springActive;
    }
    if (springActive) {
      sharedUniforms.uSpringWeight.value = springW;
    }

    if (fireflies.points.visible !== summerActive) {
      fireflies.points.visible = summerActive;
    }
    if (summerActive) {
      sharedUniforms.uSummerWeight.value = summerW;
    }

    if (leaves.mesh.visible !== autumnActive) {
      leaves.mesh.visible = autumnActive;
    }
    if (autumnActive) {
      sharedUniforms.uAutumnWeight.value = autumnW;
    }

    if (snow.points.visible !== winterActive) {
      snow.points.visible = winterActive;
    }
    if (winterActive || hasBoundTubWater) {
      sharedUniforms.uWinterWeight.value = winterW;
    }

    if (fireplace.group.visible !== hearthActive) {
      fireplace.group.visible = hearthActive;
    }
    if (hearthActive || dustActive) {
      sharedUniforms.uHearthIntensity.value = effectiveHearth;
    }

    if (smoke.mesh.visible !== smokeActive) {
      smoke.mesh.visible = smokeActive;
    }
    if (smokeActive) {
      sharedUniforms.uSmokeIntensity.value = smokeW;
    }

    if (tubSteam.mesh.visible !== tubActive) {
      tubSteam.mesh.visible = tubActive;
    }
    if (tubActive || hasBoundTubWater) {
      sharedUniforms.uTubActive.value = effectiveTubActive;
      if (tubActive) {
        sharedUniforms.uTubSteamBoost.value = 1.0 + 0.55 * clamp01(autumnW + winterW);
      }
    }

    if (espressoSteam.mesh.visible !== espressoActive) {
      espressoSteam.mesh.visible = espressoActive;
    }
    if (espressoActive) {
      sharedUniforms.uEspressoSteam.value = effectiveEspressoSteam;
    }

    if (interiorDust.points.visible !== dustActive) {
      interiorDust.points.visible = dustActive;
    }
    if (dustActive) {
      sharedUniforms.uDustVisibility.value = effectiveDustVisibility;
      const targetDustDrawCount = isMobile
        ? Math.round(INTERIOR_DUST_COUNT * 0.5)
        : INTERIOR_DUST_COUNT;
      if (interiorDust.geometry.drawRange.count !== targetDustDrawCount) {
        interiorDust.geometry.setDrawRange(0, targetDustDrawCount);
      }
    }
  };

  const dispose = (): void => {
    bindTerraceTubWater(null);
    tubWater.material.dispose();

    petals.geometry.dispose();
    petals.material.dispose();

    fireflies.geometry.dispose();
    fireflies.material.dispose();

    leaves.geometry.dispose();
    leaves.material.dispose();

    snow.geometry.dispose();
    snow.material.dispose();

    for (const geo of fireplace.geometries) geo.dispose();
    for (const mat of fireplace.materials) mat.dispose();

    smoke.geometry.dispose();
    smoke.material.dispose();

    tubSteam.geometry.dispose();
    tubSteam.material.dispose();

    espressoSteam.geometry.dispose();
    espressoSteam.material.dispose();

    interiorDust.geometry.dispose();
    interiorDust.material.dispose();
  };

  return { group, update, bindTerraceTubWater, dispose };
}
