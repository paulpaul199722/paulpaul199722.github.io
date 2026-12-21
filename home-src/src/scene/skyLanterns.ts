import * as THREE from 'three';
import { FILM_GRADE_GLSL } from '../shaders/envUniforms';
import type { QualityTier, SharedEnvUniforms } from '../types/world';

export interface SkyLanternsController {
  readonly mesh: THREE.InstancedMesh;
  releaseLanterns(): void;
  setQuality(tierOrMobile: boolean | QualityTier): void;
  setTier(isMobileEco: boolean): void;
  update(dt: number, elapsed?: number): void;
  isWaveActive(): boolean;
  isReleaseActive(): boolean;
  getActiveCount(): number;
  dispose(): void;
}

const LANTERN_DESKTOP = 18;
const LANTERN_MOBILE = 12;
const WAVE_DURATION = 14.0;
const AMBIENT_RESTORE_SEC = 1.8;
const AMBIENT_ELIGIBLE_COUNT = 5;

const RELEASE_SITES: ReadonlyArray<readonly [number, number, number, number, number, number]> = [
  // [cx, cy, cz, rx, ry, rz] — 100% clear sky over South Arrival Plaza, Onsen Terrace & East Skywalk
  [0.0, 1.35, 6.8, 0.85, 0.12, 0.45],
  [-7.6, 2.35, 0.55, 0.65, 0.1, 0.35],
  [4.4, 2.75, 1.0, 0.55, 0.12, 0.55],
];

const AMBIENT_RING: ReadonlyArray<readonly [number, number, number]> = [
  [14.2, 3.6, 8.8],
  [-14.0, 3.8, 9.2],
  [16.8, 3.5, -1.6],
  [-16.8, 3.9, -2.2],
  [12.6, 4.1, -11.4],
];

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smoothstepCpu(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function buildKongmingGeometry(): THREE.CylinderGeometry {
  // Sculpted 6-ribbed Kongming lantern (h=0.34m, r_top=0.14m, r_bot=0.095m, 48 tris/instance)
  const geom = new THREE.CylinderGeometry(0.14, 0.095, 0.34, 6, 3, false);
  const pos = geom.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.001) {
      const h = Math.min(1, Math.max(0, (y + 0.17) / 0.34));
      const bulge = 1.0 + 0.18 * Math.sin(Math.PI * Math.pow(h, 0.85));
      pos.setXYZ(i, x * bulge, y, z * bulge);
    } else if (y > 0) {
      pos.setY(i, 0.185); // domed rice-paper crown
    } else {
      pos.setY(i, -0.125); // recessed glowing candle aperture
    }
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

const LANTERN_VERT = /* glsl */ `
attribute vec3 aReleaseOrigin;
attribute vec4 aAmbientOrigin;
attribute vec4 aMotion;

uniform float uTime;
uniform float uNightWeight;
uniform vec4 uWeather;
uniform vec2 uWindDir;
uniform float uReleaseAge;
uniform float uAmbientRestore;

varying float vLocalH;
varying float vAz;
varying float vAlpha;
varying float vFlicker;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

vec3 rotX(vec3 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c);
}

vec3 rotY(vec3 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
}

vec3 rotZ(vec3 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(v.x * c - v.y * s, v.x * s + v.y * c, v.z);
}

void main() {
  bool inRelease = (uReleaseAge >= 0.0 && uReleaseAge < 14.0);
  float ph = aMotion.x * 6.2831853;
  float spd = aMotion.z;
  float sc = aMotion.w;
  float vis = 0.0;
  vec3 worldCenter = vec3(0.0);
  float animT = inRelease ? (uTime + uReleaseAge) : uTime;

  if (inRelease) {
    float localAge = uReleaseAge - aMotion.y;
    float flightDur = mix(10.3, 9.8, aMotion.x);
    float u = localAge / flightDur;
    if (u > 0.0 && u < 1.0) {
      vis = smoothstep(0.0, 0.08, u) * (1.0 - smoothstep(0.76, 1.0, u));
      sc *= (0.78 + 0.22 * smoothstep(0.0, 0.14, u));
      float riseY = (11.8 + 4.4 * spd) * pow(u, 0.88);
      vec2 drift = uWindDir * (localAge * (0.26 + uWeather.w * 0.34) * spd);
      vec2 clearOut = normalize(aReleaseOrigin.xz + vec2(0.01, 0.1)) * smoothstep(0.0, 2.2, localAge) * 0.85;
      float tSw = animT * (0.75 + 0.35 * spd) + ph;
      vec2 eddy = vec2(sin(tSw), cos(tSw * 0.83)) * (0.38 * smoothstep(0.0, 0.25, u));
      worldCenter = aReleaseOrigin + vec3(drift.x + clearOut.x + eddy.x, riseY, drift.y + clearOut.y + eddy.y);
    }
  } else {
    float nGate = smoothstep(0.35, 0.58, uNightWeight)
      * (1.0 - smoothstep(0.35, 0.55, uWeather.z))
      * uAmbientRestore
      * aAmbientOrigin.w;
    float cyc = fract(aMotion.x + uTime * (0.036 + 0.010 * spd));
    float yPos = mix(aAmbientOrigin.y, 18.0, cyc);
    vis = nGate * smoothstep(0.0, 0.12, cyc) * (1.0 - smoothstep(0.80, 1.0, cyc));
    vec2 pXZ = aAmbientOrigin.xz + uWindDir * (cyc * (3.2 + uWeather.w * 2.4))
      + vec2(sin(uTime * 0.45 + ph), cos(uTime * 0.39 + ph)) * 0.65;
    float ellip = length(pXZ / vec2(13.8, 11.8));
    float safeR = mix(1.04, 0.0, smoothstep(9.8, 11.2, yPos));
    if (ellip < safeR) pXZ *= safeR / max(ellip, 0.001);
    worldCenter = vec3(pXZ.x, yPos, pXZ.y);
  }

  if (vis < 0.003) {
    vAlpha = 0.0;
    vLocalH = 0.0;
    vAz = 0.0;
    vFlicker = 1.0;
    vWorldPos = vec3(0.0);
    vWorldNormal = vec3(0.0, 1.0, 0.0);
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  float yaw = ph + animT * (0.22 + 0.15 * spd);
  float pitch = sin(animT * 1.15 + ph * 2.0) * 0.11;
  float roll = cos(animT * 0.92 + ph * 1.7) * 0.11;
  vec3 lp = rotY(rotX(rotZ(position * sc, roll), pitch), yaw);
  vec3 ln = normalize(rotY(rotX(rotZ(normal, roll), pitch), yaw));

  vec4 wp = modelMatrix * vec4(worldCenter + lp, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * ln);
  vLocalH = clamp((position.y + 0.17) / 0.34, 0.0, 1.0);
  vAz = atan(position.z, position.x);
  vAlpha = vis;
  vFlicker = 0.86 + 0.10 * sin(animT * 6.4 + ph * 9.0) + 0.05 * sin(animT * 13.7 + ph * 17.0);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const LANTERN_FRAG = /* glsl */ `
uniform float uNightWeight;
uniform float uBlueprintMix;
${FILM_GRADE_GLSL}

varying float vLocalH;
varying float vAz;
varying float vAlpha;
varying float vFlicker;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

void main() {
  if (vAlpha < 0.003) discard;

  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float ndv = clamp(dot(N, V), 0.0, 1.0);

  // Translucent Kongming rice-paper gradient: 2200K candle flame core -> golden amber -> crimson-ochre top rim
  float flameCore = pow(max(1.0 - smoothstep(0.0, 0.72, vLocalH), 0.0), 1.65);
  float rib = 1.0 - 0.16 * pow(abs(sin(vAz * 3.0)), 14.0);
  float bodyMid = 1.0 - smoothstep(0.45, 0.96, vLocalH);
  vec3 paperBase = mix(vec3(0.62, 0.14, 0.04), vec3(0.95, 0.44, 0.11), bodyMid);
  vec3 paperCol = mix(paperBase, vec3(1.16, 0.78, 0.30), clamp(flameCore * (0.72 + 0.28 * ndv), 0.0, 1.0)) * rib;

  float hdrGain = mix(0.95, 1.58, smoothstep(0.15, 0.75, uNightWeight)) * vFlicker;
  vec3 liveCol = paperCol * mix(0.75, hdrGain, 0.35 + 0.65 * flameCore);
  float liveAlpha = vAlpha * mix(0.76, 0.95, 0.55 * (1.0 - ndv) + 0.45 * flameCore);

  // Blueprint cyanotype harmony: cool glowing architectural drafting balloons
  vec3 bpCol = vec3(0.03, 0.14, 0.32)
    + vec3(0.28, 0.86, 1.0) * (0.35 + 0.65 * pow(max(1.0 - ndv, 0.0), 1.8) + 2.7 * (1.0 - rib))
    + vec3(0.95, 0.65, 0.20) * (flameCore * 0.35);

  vec3 col = mix(liveCol, bpCol, uBlueprintMix);
  col = applyFilmGrade(col, uFilmGrade, uBlueprintMix);
  float alpha = mix(liveAlpha, vAlpha * 0.88, uBlueprintMix);
  if (alpha < 0.004) discard;

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function createSkyLanterns(
  scene: THREE.Scene,
  envUniforms: SharedEnvUniforms,
  isMobileEco: boolean,
): SkyLanternsController {
  const rng = createRng(20261221);
  const geom = buildKongmingGeometry();

  const releaseOrigins = new Float32Array(LANTERN_DESKTOP * 3);
  const ambientOrigins = new Float32Array(LANTERN_DESKTOP * 4);
  const motions = new Float32Array(LANTERN_DESKTOP * 4);
  const staggerSecs = new Float32Array(LANTERN_DESKTOP);
  const flightDurs = new Float32Array(LANTERN_DESKTOP);
  const phases = new Float32Array(LANTERN_DESKTOP);
  const speeds = new Float32Array(LANTERN_DESKTOP);

  for (let i = 0; i < LANTERN_DESKTOP; i += 1) {
    const site = RELEASE_SITES[i % RELEASE_SITES.length];
    releaseOrigins[i * 3] = site[0] + (rng() * 2 - 1) * site[3];
    releaseOrigins[i * 3 + 1] = site[1] + (rng() * 2 - 1) * site[4];
    releaseOrigins[i * 3 + 2] = site[2] + (rng() * 2 - 1) * site[5];

    const amb = AMBIENT_RING[i % AMBIENT_RING.length];
    const ambEligible = i < AMBIENT_ELIGIBLE_COUNT ? 1.0 : 0.0;
    ambientOrigins[i * 4] = amb[0];
    ambientOrigins[i * 4 + 1] = amb[1];
    ambientOrigins[i * 4 + 2] = amb[2];
    ambientOrigins[i * 4 + 3] = ambEligible;

    const phase01 = (i * 0.61803398875) % 1;
    const staggerSec = (i / (LANTERN_DESKTOP - 1)) * 3.2 + (i === 0 ? 0.0 : rng() * 0.25);
    const speedScale = 0.86 + rng() * 0.28;
    const sizeScale = 0.88 + rng() * 0.26;

    motions[i * 4] = phase01;
    motions[i * 4 + 1] = staggerSec;
    motions[i * 4 + 2] = speedScale;
    motions[i * 4 + 3] = sizeScale;

    phases[i] = phase01;
    staggerSecs[i] = staggerSec;
    speeds[i] = speedScale;
    flightDurs[i] = 10.3 + (9.8 - 10.3) * phase01;
  }

  geom.setAttribute('aReleaseOrigin', new THREE.InstancedBufferAttribute(releaseOrigins, 3));
  geom.setAttribute('aAmbientOrigin', new THREE.InstancedBufferAttribute(ambientOrigins, 4));
  geom.setAttribute('aMotion', new THREE.InstancedBufferAttribute(motions, 4));

  const uReleaseAge = { value: -1.0 };
  const uAmbientRestore = { value: 1.0 };

  const material = new THREE.ShaderMaterial({
    name: 'Mat_CP_SkyLanterns',
    vertexShader: LANTERN_VERT,
    fragmentShader: LANTERN_FRAG,
    uniforms: {
      uTime: envUniforms.uTime,
      uNightWeight: envUniforms.uNightWeight,
      uWeather: envUniforms.uWeather,
      uWindDir: envUniforms.uWindDir,
      uBlueprintMix: envUniforms.uBlueprintMix,
      uFilmGrade: envUniforms.uFilmGrade,
      uReleaseAge,
      uAmbientRestore,
    },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.NormalBlending,
    side: THREE.FrontSide,
    fog: false,
  });
  material.customProgramCacheKey = () => 'cp-lantern-v4';

  const mesh = new THREE.InstancedMesh(geom, material, LANTERN_DESKTOP);
  mesh.name = 'CP_SkyLanterns';
  mesh.count = isMobileEco ? LANTERN_MOBILE : LANTERN_DESKTOP;
  mesh.visible = true;
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.renderOrder = 13;

  const identity = new THREE.Matrix4();
  for (let i = 0; i < LANTERN_DESKTOP; i += 1) {
    mesh.setMatrixAt(i, identity);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.updateMatrix();
  mesh.matrixAutoUpdate = false;
  scene.add(mesh);

  let releaseAge = -1.0;
  let disposed = false;

  function releaseLanterns(): void {
    if (disposed) return;
    releaseAge = 0.0;
    uReleaseAge.value = 0.0;
    uAmbientRestore.value = 0.0;
  }

  function setQuality(tierOrMobile: boolean | QualityTier): void {
    if (disposed) return;
    const isEco = typeof tierOrMobile === 'string' ? tierOrMobile === 'eco' : tierOrMobile;
    mesh.count = isEco ? LANTERN_MOBILE : LANTERN_DESKTOP;
  }

  function setTier(nextMobileEco: boolean): void {
    setQuality(nextMobileEco);
  }

  function isWaveActive(): boolean {
    return !disposed && releaseAge >= 0.0 && releaseAge < WAVE_DURATION;
  }

  function isReleaseActive(): boolean {
    return isWaveActive();
  }

  function getActiveCount(): number {
    if (disposed) return 0;
    const count = mesh.count;
    let active = 0;
    if (releaseAge >= 0.0 && releaseAge < WAVE_DURATION) {
      for (let i = 0; i < count; i += 1) {
        if (releaseAge >= staggerSecs[i] && releaseAge < staggerSecs[i] + flightDurs[i]) {
          active += 1;
        }
      }
      return active;
    }
    const nGate =
      smoothstepCpu(0.35, 0.58, envUniforms.uNightWeight.value) *
      (1 - smoothstepCpu(0.35, 0.55, envUniforms.uWeather.value.z)) *
      uAmbientRestore.value;
    if (nGate < 0.003) return 0;
    const limit = Math.min(AMBIENT_ELIGIBLE_COUNT, count);
    const t = envUniforms.uTime.value;
    for (let i = 0; i < limit; i += 1) {
      const raw = phases[i] + t * (0.036 + 0.01 * speeds[i]);
      const cyc = raw - Math.floor(raw);
      const vis = nGate * smoothstepCpu(0, 0.12, cyc) * (1 - smoothstepCpu(0.8, 1, cyc));
      if (vis >= 0.003) active += 1;
    }
    return active;
  }

  function update(dt: number, _elapsed = 0): void {
    if (disposed) return;
    const safeDt = dt > 0 ? Math.min(dt, 0.1) : 0;
    if (releaseAge >= 0.0) {
      releaseAge += safeDt;
      if (releaseAge >= WAVE_DURATION) {
        releaseAge = -1.0;
        uReleaseAge.value = -1.0;
      } else {
        uReleaseAge.value = releaseAge;
      }
    } else if (uAmbientRestore.value < 1.0 && safeDt > 0) {
      uAmbientRestore.value = Math.min(1.0, uAmbientRestore.value + safeDt / AMBIENT_RESTORE_SEC);
    }
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    mesh.removeFromParent();
    geom.dispose();
    material.dispose();
  }

  return {
    mesh,
    releaseLanterns,
    setQuality,
    setTier,
    update,
    isWaveActive,
    isReleaseActive,
    getActiveCount,
    dispose,
  };
}
