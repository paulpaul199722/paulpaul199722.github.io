import * as THREE from 'three';
import { FILM_GRADE_GLSL } from '../shaders/envUniforms';
import type { LoadedIslandWorld, SharedEnvUniforms } from '../types/world';

export interface V3AtmosphereVfxController {
  update(dt: number, elapsed: number, cutawayProgress: number): void;
  dispose(): void;
}

interface LightConeSpec {
  origin: readonly [number, number, number];
  length: number;
  baseRadius: number;
  rotSpeed: number;
  modeFlag: number;
  tiltRad: number;
  yawOffset: number;
  hex: string;
  peak: number;
}

const DEG2RAD = Math.PI / 180;

// 4 volumetric light shafts rendered in 1 InstancedMesh draw call (0 CPU uploads/frame)
const LIGHT_CONES: readonly LightConeSpec[] = [
  {
    // #0 Rotating Golden IELTS Library Lighthouse Beam (-11° below horizon)
    origin: [-3.8, 8.95, -6.4],
    length: 14.0,
    baseRadius: 2.4,
    rotSpeed: 0.28,
    modeFlag: 0.0,
    tiltRad: Math.PI * 0.5 - 11.0 * DEG2RAD,
    yawOffset: 2.25,
    hex: '#FFCC7A',
    peak: 0.34,
  },
  {
    // #1 HQ Skylight Warm Sunbeam / Glow Shaft (fades cleanly on roof cutaway)
    origin: [0.4, 4.95, 0.15],
    length: 2.3,
    baseRadius: 1.35,
    rotSpeed: 0.0,
    modeFlag: 1.0,
    tiltRad: 0.05,
    yawOffset: 0.4,
    hex: '#FFC074',
    peak: 0.22,
  },
  {
    // #2 Apothecary Greenhouse Amber Halo Shaft
    origin: [-6.4, 3.85, 4.8],
    length: 2.4,
    baseRadius: 1.65,
    rotSpeed: 0.0,
    modeFlag: 2.0,
    tiltRad: 0.04,
    yawOffset: -0.35,
    hex: '#FFB866',
    peak: 0.21,
  },
  {
    // #3 South Jetty Arch Pierhead Warm Beacon
    origin: [0.0, 2.55, 8.02],
    length: 2.1,
    baseRadius: 1.35,
    rotSpeed: 0.0,
    modeFlag: 3.0,
    tiltRad: 0.03,
    yawOffset: 0.0,
    hex: '#FFD08A',
    peak: 0.23,
  },
];

const LIGHT_CONE_VERT = /* glsl */ `
attribute vec3 aOrigin;
attribute vec4 aColor;
attribute vec4 aParams;
attribute vec2 aOrient;

uniform float uTime;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec4 vColor;
varying vec4 vParams;

vec3 rotateX(vec3 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c);
}

vec3 rotateY(vec3 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
}

void main() {
  vUv = uv;
  vColor = aColor;
  vParams = aParams;

  float coneLen = max(aParams.x, 0.01);
  float baseRad = max(aParams.y, 0.01);
  float rotSpeed = aParams.z;
  float tiltRad = aOrient.x;
  float yaw = uTime * rotSpeed + aOrient.y;

  // Non-uniform scale from unit cone (apex y=0, mouth y=-1) + exact inverse-transpose normal
  vec3 lp = vec3(position.x * baseRad, position.y * coneLen, position.z * baseRad);
  vec3 ln = normalize(vec3(normal.x / baseRad, normal.y / coneLen, normal.z / baseRad));

  lp = rotateY(rotateX(lp, tiltRad), yaw);
  ln = normalize(rotateY(rotateX(ln, tiltRad), yaw));

  vec4 wp = modelMatrix * vec4(aOrigin + lp, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * ln);

  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const LIGHT_CONE_FRAG = /* glsl */ `
uniform float uTime;
uniform vec4 uEnvWeights;
uniform float uNightWeight;
uniform float uRainWetness;
uniform float uBlueprintMix;
uniform float uCutaway;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec4 vColor;
varying vec4 vParams;

void main() {
  float modeFlag = vParams.w;
  float gate = 0.0;

  if (modeFlag < 0.5) {
    // Slot #0: Rotating IELTS Lighthouse beam — fades in cleanly when uNightWeight > 0.25
    gate = smoothstep(0.25, 0.55, uNightWeight);
  } else if (modeFlag < 1.5) {
    // Slot #1: HQ Skylight sunbeam / warm glow shaft — fades cleanly when HQ roof lifts
    float nightGlow = smoothstep(0.22, 1.15, uEnvWeights.y);
    float dayShaft = smoothstep(0.42, 0.98, uEnvWeights.x) * 0.42;
    float cutawayFade = 1.0 - smoothstep(0.10, 0.50, uCutaway);
    gate = max(nightGlow, dayShaft) * cutawayFade;
  } else {
    // Slots #2 & #3: Apothecary Amber Halo & South Jetty Pierhead Beacon
    gate = smoothstep(0.22, 1.15, uEnvWeights.y);
  }

  if (gate < 0.002) discard;

  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float edgeFade = pow(max(abs(dot(N, V)), 0.0001), 1.75);

  float t = clamp(1.0 - vUv.y, 0.0, 1.0);
  float axialFade = smoothstep(0.0, 0.12, t) * pow(max(1.0 - t, 0.0001), 1.8);

  // Seam-free dust shimmer (integer multiples of 2*PI around vUv.x)
  float dust = 0.88
    + 0.08 * sin(vUv.x * 18.849556 + uTime * 0.42 - t * 6.0)
    + 0.04 * cos(vWorldPos.y * 4.7 - uTime * 0.85 + vUv.x * 31.415927);

  float rainScatter = 1.0 + clamp(uRainWetness, 0.0, 1.0) * 0.22;
  float faceWeight = gl_FrontFacing ? 1.0 : 0.72;
  float bpGain = mix(1.0, 0.62, uBlueprintMix);

  float alpha = clamp(edgeFade * axialFade * dust * gate * rainScatter * bpGain * faceWeight, 0.0, 1.0);
  if (alpha < 0.002) discard;

  // Blueprint drafting cyan beam with subtle axial range ticks
  float bpTick = 0.74 + 0.26 * smoothstep(0.84, 0.96, sin(t * 25.132741));
  vec3 bpCol = vec3(0.16, 0.58, 0.96) * bpTick;
  vec3 beamRgb = mix(vColor.rgb, bpCol, uBlueprintMix);

  // Strictly capped < 0.85 linear peak so Ultra HDR Bloom stays velvety and never blows out white
  vec3 outCol = min(beamRgb * vColor.a, vec3(0.82));

  gl_FragColor = vec4(outCol, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const WATERFALL_VERT = /* glsl */ `
uniform float uTime;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

void main() {
  vUv = uv;
  // Pin Zone A thermal brook (v >= 0.55), cliff crest (v = 0.55..0.50) & sea splash (v = 0.0) strictly to 0.0
  float zoneB = 1.0 - step(0.515, uv.y);
  float fallMask = zoneB * sin(clamp(uv.y / 0.50, 0.0, 1.0) * 3.14159265);
  float flutter = sin(uv.y * 18.0 + uTime * 5.6 + uv.x * 6.2831853) * 0.015 * fallMask;
  vec3 displaced = position + normal * flutter;

  vec4 wp = modelMatrix * vec4(displaced, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);

  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const WATERFALL_FRAG = /* glsl */ `
uniform float uTime;
uniform vec3 uDaySkyTint;
uniform vec3 uNightWarmTint;
uniform float uNightWeight;
uniform vec4 uEnvWeights;
uniform float uWaterIrradiance;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform float uBlueprintMix;
${FILM_GRADE_GLSL}

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

float wfHash(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float wfNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = wfHash(i);
  float b = wfHash(i + vec2(1.0, 0.0));
  float c = wfHash(i + vec2(0.0, 1.0));
  float d = wfHash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float wfStreak(vec2 p) {
  float n1 = wfNoise(p);
  float n2 = wfNoise(p * vec2(2.1, 1.8) + vec2(3.7, 1.9));
  float ridge = 1.0 - abs(n1 * 2.0 - 1.0);
  return mix(n1 * 0.64 + n2 * 0.36, ridge * ridge, 0.44);
}

void main() {
  // Zero-shear dual-speed flow across unified 8x20 Mesh_Onsen_Waterfall:
  // Zone A brook (v in [0.55, 1.0]) -> Crest Lip (v in [0.46, 0.58]) -> Zone B cascade (v in [0.0, 0.48]) -> Splash Base (v < 0.14)
  float cascadeMask = 1.0 - smoothstep(0.47, 0.57, vUv.y);

  float bA = wfStreak(vec2(vUv.x * 4.2, vUv.y * 5.0 + uTime * 0.48));
  float brook = smoothstep(0.32, 0.88, bA) * 0.24;
  float poolLip = smoothstep(0.94, 1.0, vUv.y) * (0.35 + 0.15 * sin(vUv.x * 16.0 - uTime * 3.0));

  float sA = wfStreak(vec2(vUv.x * 6.0, vUv.y * 3.2 + uTime * 1.48));
  float sB = wfStreak(vec2(vUv.x * 12.0 + 0.41, vUv.y * 5.8 + uTime * 2.25));
  float cascadeStreaks = smoothstep(0.22, 0.82, sA * 0.58 + sB * 0.42) * 0.72;

  float lipBand = smoothstep(0.46, 0.52, vUv.y) * (1.0 - smoothstep(0.54, 0.60, vUv.y));
  float crestFoam = lipBand * (0.68 + 0.32 * sin(vUv.x * 22.0 - uTime * 5.4 + sA * 3.5)) * 0.88;

  float splashRipple = 0.74 + 0.26 * sin(vUv.x * 28.0 + uTime * 8.0 + sB * 5.5);
  float baseFoam = (1.0 - smoothstep(0.0, 0.14, vUv.y)) * splashRipple * 0.96;
  float foamMask = clamp(mix(brook + poolLip, cascadeStreaks, cascadeMask) + crestFoam + baseFoam, 0.0, 1.0);

  // Soft horizontal edge feathering + Zone B outer-10% plunge edge mist feather (strictly ascending edge0 < edge1)
  float zoneBFeather = 1.0 - smoothstep(0.48, 0.56, vUv.y);
  float plungeEdge = smoothstep(0.0, 0.10, vUv.x) * (1.0 - smoothstep(0.90, 1.0, vUv.x));
  float sideFeather = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x))
    * mix(1.0, plungeEdge * plungeEdge, zoneBFeather);

  vec3 N = normalize(vWorldNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vWorldPos);
  float fresnel = pow(max(1.0 - clamp(dot(N, V), 0.0, 1.0), 0.0001), 2.5);

  // Diurnal thermal water palette: backlit emerald-teal by day, moonlit/lantern-kissed glow at night
  float nightW = clamp(uNightWeight, 0.0, 1.0);
  float dayW = clamp((1.0 - nightW * 0.85) * clamp(uEnvWeights.x * 1.15 + 0.10, 0.0, 1.0), 0.0, 1.0);
  float warmAmt = clamp(uEnvWeights.y, 0.0, 1.8);

  vec3 dayBody = mix(vec3(0.09, 0.34, 0.36), vec3(0.18, 0.56, 0.58), clamp(uWaterIrradiance, 0.0, 1.0))
    * mix(vec3(1.0), uDaySkyTint, 0.36);
  vec3 nightBody = vec3(0.05, 0.17, 0.22)
    + uNightWarmTint * (0.065 * warmAmt * (0.45 + 0.55 * vUv.y));
  vec3 waterBody = mix(nightBody, dayBody, dayW);

  vec3 dayFoam = mix(vec3(0.84, 0.94, 0.96), uDaySkyTint * 1.12, 0.26);
  vec3 nightFoam = mix(uSkyMid * 0.68 + vec3(0.16, 0.24, 0.30), uNightWarmTint * 0.82, 0.38 * clamp(warmAmt * 0.6, 0.0, 1.0));
  vec3 foamCol = mix(nightFoam, dayFoam, dayW);

  vec3 rimTint = mix(uHorizonColor * 0.72 + uNightWarmTint * 0.22, vec3(0.82, 0.95, 0.98), dayW);
  float baseMist = (1.0 - smoothstep(0.0, 0.18, vUv.y)) * 0.22;
  float brookSpec = smoothstep(0.62, 0.92, bA) * (1.0 - cascadeMask) * (0.14 + 0.20 * dayW);

  vec3 liveCol = mix(waterBody, foamCol, foamMask) + rimTint * (fresnel * 0.34 + baseMist * 0.35 + brookSpec);
  float baseAlpha = mix(0.38, 0.52, cascadeMask);
  float liveAlpha = clamp((baseAlpha + foamMask * 0.46 + fresnel * 0.14) * sideFeather, 0.0, 0.95);

  // Blueprint drafting cyan flow vectors & cliff-crest datum line (zero phase shear)
  float chevSlow = sin((vUv.y * 10.0 + uTime * 1.1 - abs(vUv.x - 0.5) * 1.8) * 6.2831853);
  float chevFast = sin((vUv.y * 14.0 + uTime * 2.8 - abs(vUv.x - 0.5) * 2.4) * 6.2831853);
  float flowTicks = mix(smoothstep(0.76, 0.95, chevSlow), smoothstep(0.74, 0.94, chevFast), cascadeMask);
  float streamLines = smoothstep(0.86, 0.98, abs(cos(vUv.x * 15.707963)));
  float edgeRules = (1.0 - smoothstep(0.06, 0.18, vUv.x)) + smoothstep(0.82, 0.94, vUv.x);
  float datumEnds = (1.0 - smoothstep(0.0, 0.08, vUv.y)) + smoothstep(0.92, 1.0, vUv.y) + lipBand * 0.65;

  vec3 bpCore = vec3(0.014, 0.045, 0.125);
  vec3 bpCol = bpCore
    + vec3(0.24, 0.78, 1.0) * clamp(flowTicks * 0.75 + streamLines * 0.42, 0.0, 1.1)
    + vec3(0.72, 0.92, 1.0) * clamp(edgeRules * 0.35 + datumEnds * 0.45, 0.0, 0.95);
  float bpAlpha = clamp((0.38 + flowTicks * 0.45 + streamLines * 0.25 + datumEnds * 0.30) * sideFeather, 0.0, 0.92);

  vec3 col = mix(liveCol, bpCol, uBlueprintMix);
  col = applyFilmGrade(col, uFilmGrade, uBlueprintMix);
  float alpha = mix(liveAlpha, bpAlpha, uBlueprintMix);
  if (alpha < 0.008) discard;

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function buildLightCones(
  envUniforms: SharedEnvUniforms,
  uCutaway: { value: number },
): {
  mesh: THREE.InstancedMesh;
  geometry: THREE.CylinderGeometry;
  material: THREE.ShaderMaterial;
} {
  const count = LIGHT_CONES.length;
  // Open-ended unit cone: apex at y=0 (uv.y=1), mouth at y=-1 (uv.y=0)
  const geometry = new THREE.CylinderGeometry(0.12, 1.0, 1.0, 20, 1, true);
  geometry.translate(0, -0.5, 0);

  const origins = new Float32Array(count * 3);
  const colors = new Float32Array(count * 4);
  const params = new Float32Array(count * 4);
  const orients = new Float32Array(count * 2);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < count; i += 1) {
    const spec = LIGHT_CONES[i];
    origins[i * 3] = spec.origin[0];
    origins[i * 3 + 1] = spec.origin[1];
    origins[i * 3 + 2] = spec.origin[2];

    tmpColor.set(spec.hex);
    colors[i * 4] = tmpColor.r;
    colors[i * 4 + 1] = tmpColor.g;
    colors[i * 4 + 2] = tmpColor.b;
    colors[i * 4 + 3] = spec.peak;

    params[i * 4] = spec.length;
    params[i * 4 + 1] = spec.baseRadius;
    params[i * 4 + 2] = spec.rotSpeed;
    params[i * 4 + 3] = spec.modeFlag;

    orients[i * 2] = spec.tiltRad;
    orients[i * 2 + 1] = spec.yawOffset;
  }

  geometry.setAttribute('aOrigin', new THREE.InstancedBufferAttribute(origins, 3));
  geometry.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 4));
  geometry.setAttribute('aParams', new THREE.InstancedBufferAttribute(params, 4));
  geometry.setAttribute('aOrient', new THREE.InstancedBufferAttribute(orients, 2));

  const material = new THREE.ShaderMaterial({
    name: 'Mat_CP_LightCones',
    vertexShader: LIGHT_CONE_VERT,
    fragmentShader: LIGHT_CONE_FRAG,
    uniforms: {
      uTime: envUniforms.uTime,
      uEnvWeights: envUniforms.uEnvWeights,
      uNightWeight: envUniforms.uNightWeight,
      uRainWetness: envUniforms.uRainWetness,
      uBlueprintMix: envUniforms.uBlueprintMix,
      uCutaway,
    },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
  });
  material.customProgramCacheKey = () => 'cp-lightcone-v3';

  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.name = 'CP_LightCones';
  mesh.visible = true;
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.renderOrder = 6;

  const identity = new THREE.Matrix4();
  for (let i = 0; i < count; i += 1) {
    mesh.setMatrixAt(i, identity);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.updateMatrix();
  mesh.matrixAutoUpdate = false;

  return { mesh, geometry, material };
}

function findWaterfallMesh(
  scene: THREE.Scene,
  world: LoadedIslandWorld & { namedNodes?: Map<string, THREE.Object3D> },
): THREE.Mesh | null {
  const target =
    world.namedNodes?.get('Mesh_Onsen_Waterfall') ??
    scene.getObjectByName('Mesh_Onsen_Waterfall') ??
    world.root.getObjectByName('Mesh_Onsen_Waterfall');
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

export function createV3AtmosphereVfx(
  scene: THREE.Scene,
  world: LoadedIslandWorld & { namedNodes?: Map<string, THREE.Object3D> },
  envUniforms: SharedEnvUniforms,
): V3AtmosphereVfxController {
  const uCutaway = { value: 0.0 };
  const cones = buildLightCones(envUniforms, uCutaway);
  scene.add(cones.mesh);

  const waterfallMat = new THREE.ShaderMaterial({
    name: 'Mat_CP_Waterfall_Flow',
    vertexShader: WATERFALL_VERT,
    fragmentShader: WATERFALL_FRAG,
    uniforms: {
      uTime: envUniforms.uTime,
      uDaySkyTint: envUniforms.uDaySkyTint,
      uNightWarmTint: envUniforms.uNightWarmTint,
      uNightWeight: envUniforms.uNightWeight,
      uEnvWeights: envUniforms.uEnvWeights,
      uWaterIrradiance: envUniforms.uWaterIrradiance,
      uSkyMid: envUniforms.uSkyMid,
      uHorizonColor: envUniforms.uHorizonColor,
      uBlueprintMix: envUniforms.uBlueprintMix,
      uFilmGrade: envUniforms.uFilmGrade,
    },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide,
    fog: false,
  });
  waterfallMat.customProgramCacheKey = () => 'cp-waterfall-v3';

  const waterfallMesh = findWaterfallMesh(scene, world);
  let prevWaterfallMat: THREE.Material | THREE.Material[] | null = null;
  if (waterfallMesh) {
    prevWaterfallMat = waterfallMesh.material;
    waterfallMesh.material = waterfallMat;
    waterfallMesh.visible = true;
    waterfallMesh.frustumCulled = false;
    waterfallMesh.castShadow = false;
    waterfallMesh.receiveShadow = false;
    waterfallMesh.renderOrder = 4;
  }

  let disposed = false;

  function update(_dt: number, _elapsed: number, cutawayProgress: number): void {
    if (disposed) return;
    uCutaway.value = clamp01(cutawayProgress);
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;

    cones.mesh.removeFromParent();
    cones.geometry.dispose();
    cones.material.dispose();

    if (waterfallMesh && prevWaterfallMat) {
      waterfallMesh.material = prevWaterfallMat;
      prevWaterfallMat = null;
    }
    waterfallMat.dispose();
  }

  return { update, dispose };
}
