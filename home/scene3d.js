// /home/ — Full-Viewport Architectural Fluted-Glass (長虹玻璃) & Sunlit Gallery Space
// Three.js r186 · Zero AI slop · Analytical single-pass physical glass · Demand-driven auto-sleep

import * as THREE from 'three';

const APP_IDS = ['ielts8', '1takepass', 'workout', 'pillsreminder'];

const CHAPTERS = {
  ielts8: {
    lightAngle: THREE.MathUtils.degToRad(34),
    shaftWidth: 0.38,
    shadowStrength: 0.56,
    fluteFreq: 14.5,
    frostSpread: 0.016,
    tintLight: 0x456657, // Deep architectural sage-ink glass edge
    tintDark: 0x7ca390,
    tintAmount: 0.17,
    camYaw: -0.10,
    camPitch: 0.04,
    camDist: 5.55,
    arcTwist: 0.05,
    fanSpread: 1.0,
  },
  '1takepass': {
    lightAngle: THREE.MathUtils.degToRad(21),
    shaftWidth: 0.34,
    shadowStrength: 0.68,
    fluteFreq: 21.5,
    frostSpread: 0.011,
    tintLight: 0xa66238, // Whisper warm bronze-vermilion catchlight
    tintDark: 0xc87d4e,
    tintAmount: 0.18,
    camYaw: 0.26,
    camPitch: -0.02,
    camDist: 5.30,
    arcTwist: 0.36,
    fanSpread: 0.92,
  },
  workout: {
    lightAngle: THREE.MathUtils.degToRad(48),
    shaftWidth: 0.42,
    shadowStrength: 0.78,
    fluteFreq: 10.5,
    frostSpread: 0.009,
    tintLight: 0x52514d, // Raw architectural graphite-chalk & obsidian chiaroscuro
    tintDark: 0x8e9399,
    tintAmount: 0.12,
    camYaw: -0.26,
    camPitch: 0.07,
    camDist: 5.35,
    arcTwist: -0.44,
    fanSpread: 1.14,
  },
  pillsreminder: {
    lightAngle: THREE.MathUtils.degToRad(15),
    shaftWidth: 0.48,
    shadowStrength: 0.46,
    fluteFreq: 8.5,
    frostSpread: 0.025,
    tintLight: 0x5d8099, // Quiet pale cerulean-mist evening glass
    tintDark: 0x89afc9,
    tintAmount: 0.17,
    camYaw: 0.10,
    camPitch: 0.02,
    camDist: 6.05,
    arcTwist: 0.0,
    fanSpread: 1.04,
  },
};

// 8 sculptural architectural monolith blades forming a sweeping asymmetrical arc stepping down toward top-right header
const BLADE_SPECS = [
  { w: 0.35, h: 2.74, d: 0.078, bevel: 0.020, arcT: -1.00, yBias: -0.08, fluteMul: 0.92, yawBias: -0.08 },
  { w: 0.22, h: 2.94, d: 0.064, bevel: 0.017, arcT: -0.71, yBias: 0.04,  fluteMul: 1.12, yawBias: 0.04 },
  { w: 0.32, h: 2.54, d: 0.074, bevel: 0.019, arcT: -0.43, yBias: -0.14, fluteMul: 0.98, yawBias: -0.03 },
  { w: 0.40, h: 2.86, d: 0.086, bevel: 0.022, arcT: -0.14, yBias: -0.02, fluteMul: 0.88, yawBias: 0.02 },
  { w: 0.25, h: 2.40, d: 0.068, bevel: 0.018, arcT: 0.14,  yBias: -0.16, fluteMul: 1.08, yawBias: 0.06 },
  { w: 0.31, h: 2.38, d: 0.074, bevel: 0.019, arcT: 0.43,  yBias: -0.22, fluteMul: 0.96, yawBias: -0.05 },
  { w: 0.23, h: 2.02, d: 0.064, bevel: 0.017, arcT: 0.71,  yBias: -0.32, fluteMul: 1.14, yawBias: 0.09 },
  { w: 0.34, h: 2.16, d: 0.076, bevel: 0.020, arcT: 1.00,  yBias: -0.28, fluteMul: 0.94, yawBias: -0.04 },
];

const BLADE_COUNT = BLADE_SPECS.length;
const SETTLE_CEILING_MS = 1150;
const EPS_POS = 5e-4;
const EPS_VEL = 5e-4;

const CHAPTER_OMEGA = 11.5;
const POINTER_OMEGA = 8.5;
const THEME_OMEGA = 14.0;

const MAX_PARALLAX_YAW = THREE.MathUtils.degToRad(6.5);
const MAX_PARALLAX_PITCH = THREE.MathUtils.degToRad(3.0);

function createSpring(initial = 0) {
  return { value: initial, target: initial, velocity: 0 };
}

/**
 * Analytical closed-form critically-damped spring (zeta = 1.0, zero overshoot).
 */
function stepSpring(spring, omega, dt) {
  const e = spring.value - spring.target;
  const exp = Math.exp(-omega * dt);
  const c2 = spring.velocity + omega * e;
  spring.value = spring.target + exp * (e + c2 * dt);
  spring.velocity = exp * (spring.velocity - c2 * omega * dt);
}

function isSpringSettled(spring) {
  return (
    Math.abs(spring.value - spring.target) < EPS_POS &&
    Math.abs(spring.velocity) < EPS_VEL
  );
}

function snapSpring(spring) {
  spring.value = spring.target;
  spring.velocity = 0;
}

/**
 * Chamfered architectural slab centered around (0, 0, 0) with crisp beveled arris edges.
 */
function createBeveledBladeGeometry(width, height, depth, bevel) {
  const hw = Math.max(0.05, width * 0.5 - bevel);
  const hh = Math.max(0.2, height * 0.5 - bevel);
  const r = Math.min(0.018, hw * 0.25);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const coreDepth = Math.max(0.01, depth - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: coreDepth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 5,
  });
  geo.translate(0, 0, -coreDepth * 0.5);
  geo.computeBoundingSphere();
  return geo;
}

// ==================== SHARED GLSL GALLERY LIGHT FIELD ====================
const GALLERY_FIELD_GLSL = /* glsl */ `
uniform vec2 uResolution;
uniform float uAspect;
uniform float uIsDark;
uniform float uLightAngle;
uniform vec2 uLightShift;
uniform float uShaftWidth;
uniform float uShadowStrength;
uniform vec3 uChapterTint;
uniform float uTintAmount;
uniform vec2 uParallax;
uniform float uResponsiveMobile;

float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.45);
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

struct GallerySample {
  vec3 color;
  float shaft;
  float plaster;
};

GallerySample evalGalleryField(vec2 screenUv, float frostBias) {
  vec2 p = (screenUv - 0.5) * vec2(uAspect, 1.0);

  // Focal anchor sits right-of-center on desktop and upper-center on portrait mobile
  vec2 anchor = mix(
    vec2(0.27 * min(uAspect, 1.85), 0.03),
    vec2(0.0, 0.19),
    uResponsiveMobile
  );

  vec2 q = p - anchor + uLightShift + vec2(-uParallax.x * 0.035, uParallax.y * 0.025);
  float ca = cos(uLightAngle);
  float sa = sin(uLightAngle);
  float along = q.x * ca + q.y * sa;   // + toward upper-right skylight aperture
  float across = -q.x * sa + q.y * ca; // perpendicular across the beam

  // Variable penumbra width: crisp near clerestory window, softer deeper in the room
  float penumbra = mix(0.018, 0.098, clamp(0.55 - along * 0.72, 0.0, 1.0)) + frostBias;

  float aperture = 1.0 - smoothstep(uShaftWidth - penumbra, uShaftWidth + penumbra, abs(across));
  float mullion1 = smoothstep(0.046, 0.046 + penumbra * 0.85, abs(across - 0.115));
  float mullion2 = smoothstep(0.034, 0.034 + penumbra * 0.85, abs(across + 0.165));
  float longFade = smoothstep(-0.92, 0.56, along);

  // Calm typography protection zone on desktop left & mobile bottom
  float typoCalm = mix(
    smoothstep(-0.56, 0.06, p.x),
    smoothstep(-0.28, 0.18, p.y),
    uResponsiveMobile
  );

  float rawShaft = aperture * (0.14 + 0.86 * mullion1 * mullion2) * longFade;
  float sunShaft = rawShaft * mix(0.24, 1.0, typoCalm);

  // Quiet vertical architectural board-form & limestone mineral texture
  float boardHint = (valueNoise(vec2(p.x * 6.0, p.y * 0.7)) - 0.5) * 0.014;
  float mineral = (valueNoise(p * 26.0) - 0.5) * 0.016 + (valueNoise(p * 74.0) - 0.5) * 0.008;
  float plaster = boardHint + mineral;

  // Spatial room depth shadow (subtle upper/lower gallery corner falloff)
  float roomDepth = clamp(1.0 - length(p - anchor * 0.45) * 0.32, 0.0, 1.0);

  // Light Mode: Pure Tadao Ando Neutral Concrete / Limestone (calibrated through ACESFilmic to #E6E6E2)
  float louverShadow = aperture * (1.0 - mullion1 * mullion2) * longFade * typoCalm;
  vec3 lightShadow = vec3(0.495, 0.495, 0.482);
  vec3 lightBase   = vec3(1.095, 1.095, 1.058);
  vec3 lightSun    = vec3(1.595, 1.590, 1.535);
  vec3 colLight = mix(lightShadow, lightBase, 0.46 + 0.54 * roomDepth + plaster);
  colLight = mix(colLight, lightShadow * 1.12, louverShadow * (0.48 + 0.32 * uShadowStrength));
  colLight = mix(colLight, lightSun, sunShaft * (0.64 + 0.30 * uShadowStrength));

  // Dark Mode: Pure Deep Gallery Obsidian / Nocturnal Basalt (calibrated through ACESFilmic to #0A0B0C)
  vec3 darkShadow = vec3(0.0068, 0.0074, 0.0082);
  vec3 darkBase   = vec3(0.0102, 0.0110, 0.0122);
  vec3 darkBeam   = vec3(0.056, 0.062, 0.068);
  vec3 colDark = mix(darkShadow, darkBase, 0.45 + 0.55 * roomDepth + plaster * 0.22);
  colDark += darkBeam * sunShaft * (0.72 + 0.58 * uShadowStrength);

  GallerySample res;
  res.color = mix(colLight, colDark, uIsDark);
  res.shaft = sunShaft;
  res.plaster = plaster;
  return res;
}
`;

const BACKDROP_VERT = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`;

const BACKDROP_FRAG = /* glsl */ `
${GALLERY_FIELD_GLSL}

uniform vec4 uBladeWall[${BLADE_COUNT}];
uniform float uBladePower[${BLADE_COUNT}];

void main() {
  vec2 screenUv = gl_FragCoord.xy / uResolution;
  GallerySample gs = evalGalleryField(screenUv, 0.0);
  vec3 col = gs.color;

  // Analytical cast shadow & focused vertical optical caustic ribbons behind the 8 glass monoliths
  vec2 castDir = vec2(-cos(uLightAngle), -sin(uLightAngle));
  vec2 castOffset = castDir * vec2(0.092 / max(uAspect, 0.5), 0.072);

  float shadowAccum = 0.0;
  float causticAccum = 0.0;
  for (int i = 0; i < ${BLADE_COUNT}; i++) {
    vec4 b = uBladeWall[i];
    vec2 center = vec2(b.x, (b.z + b.w) * 0.5);
    vec2 d = (screenUv - castOffset) - center;
    float halfH = max((b.w - b.z) * 0.5, 0.04);
    float vMask = 1.0 - smoothstep(halfH * 0.68, halfH * 1.18, abs(d.y));
    float nx = abs(d.x) / max(b.y, 0.012);
    float edgeBand = smoothstep(0.45, 1.05, nx) * (1.0 - smoothstep(1.05, 1.85, nx));
    float bodyBand = 1.0 - smoothstep(0.0, 1.45, nx);
    float causticCore = exp(-nx * nx * 2.8);
    float pwr = uBladePower[i];
    shadowAccum += (bodyBand * 0.45 + edgeBand * 0.55) * vMask * pwr;
    causticAccum += causticCore * vMask * pwr;
  }

  float sunWeight = 0.25 + 0.75 * gs.shaft;
  float shadowMask = clamp(shadowAccum * 0.20, 0.0, 0.42) * sunWeight * uShadowStrength;
  float causticMask = clamp(causticAccum * 0.22, 0.0, 0.46) * gs.shaft;

  vec3 causticLight = mix(
    vec3(1.46, 1.45, 1.40) * mix(vec3(1.0), uChapterTint * 1.22, uTintAmount * 1.15),
    mix(vec3(0.068, 0.076, 0.084), uChapterTint * 0.22, uTintAmount * 1.8),
    uIsDark
  );

  col *= (1.0 - shadowMask * mix(0.32, 0.45, uIsDark));
  col = mix(col, causticLight, causticMask * mix(0.42, 0.65, uIsDark));

  // Sub-LSB mineral film & IGN anti-banding grain
  float fineGrain = (ign(gl_FragCoord.xy) - 0.5) * mix(0.008, 0.005, uIsDark);
  col = max(col + fineGrain, vec3(0.0));

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const BLADE_VERT = /* glsl */ `
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vWorldTangent;
varying vec3 vLocalPos;
varying vec3 vLocalNormal;

void main() {
  vLocalPos = position;
  vLocalNormal = normal;
  vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vWorldTangent = normalize(mat3(modelMatrix) * vec3(1.0, 0.0, 0.0));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const BLADE_FRAG = /* glsl */ `
${GALLERY_FIELD_GLSL}

uniform float uFluteFreq;
uniform float uBladeFluteMul;
uniform float uFrostSpread;
uniform float uBladeOpacity;
uniform float uBladeIndex;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vWorldTangent;
varying vec3 vLocalPos;
varying vec3 vLocalNormal;

void main() {
  vec2 screenUv = gl_FragCoord.xy / uResolution;
  float faceSign = gl_FrontFacing ? 1.0 : -1.0;
  vec3 N = normalize(vWorldNormal) * faceSign;
  vec3 T = normalize(vWorldTangent);
  vec3 V = normalize(cameraPosition - vWorldPos);

  // Distinguish broad fluted face (|localNormal.z| ~ 1) from 45-deg chamfered glass edges
  float isBevel = 1.0 - smoothstep(0.58, 0.93, abs(vLocalNormal.z));

  // Semi-cylindrical convex vertical reed flutes (長虹玻璃) with fwidth anti-aliasing
  float fluteCoord = vLocalPos.x * uFluteFreq * uBladeFluteMul + uBladeIndex * 0.37;
  float reedU = fract(fluteCoord) * 2.0 - 1.0;
  float aa = 1.0 - smoothstep(0.22, 0.85, fwidth(fluteCoord));
  float reedSlope = sin(reedU * 1.42) * aa;
  float groove = smoothstep(0.84, 0.99, abs(reedU)) * aa;

  // 3D normal bent horizontally across each cylindrical reed
  vec3 N_flute = normalize(N + T * (reedSlope * (1.0 - isBevel) * 0.68));

  // Snell refraction (soda-lime architectural glass IOR = 1.52)
  vec3 refractDir = refract(-V, N_flute, 1.0 / 1.52);
  vec2 bendBase = (refractDir.xy - (-V.xy)) * mix(0.148, 0.045, isBevel);
  // Subtle vertical prism step per flute when angled light crosses vertical reeds
  float prismStepY = reedSlope * 0.020 * sin(uLightAngle) * (1.0 - isBevel);
  vec2 bend = bendBase + vec2(0.0, prismStepY);

  // 5-tap frosted horizontal/vertical optical diffusion sampling the shared gallery light field
  vec2 tapAxis = normalize(vec2(1.0, 0.22));
  float spread = uFrostSpread * mix(1.0, 0.35, isBevel);
  vec3 refracted = vec3(0.0);
  float w[5];
  w[0] = 0.12; w[1] = 0.22; w[2] = 0.32; w[3] = 0.22; w[4] = 0.12;
  float shaftAcc = 0.0;
  for (int i = 0; i < 5; i++) {
    float fi = float(i - 2);
    vec2 suv = clamp(screenUv + bend + tapAxis * (fi * spread), vec2(0.002), vec2(0.998));
    GallerySample gs = evalGalleryField(suv, spread * 1.5);
    refracted += gs.color * w[i];
    shaftAcc += gs.shaft * w[i];
  }

  // Optical glass thickness absorption + chapter edge tint (strictly inside glass, zero wall tint)
  vec3 glassBodyTint = mix(
    mix(vec3(0.95, 0.955, 0.945), uChapterTint * 0.85 + 0.26, uTintAmount * 1.25),
    mix(vec3(0.68, 0.72, 0.74), uChapterTint * 0.95 + 0.18, uTintAmount * 1.6),
    uIsDark
  );
  vec3 edgeAbsorb = mix(
    uChapterTint * 0.56 + 0.09,
    uChapterTint * 0.45 + 0.05,
    uIsDark
  );
  vec3 transmitted = refracted * mix(glassBodyTint, edgeAbsorb, isBevel * 0.78);
  // Subtle directional optical contrast across each convex reed (dark refraction flank vs sunlit flank)
  float reedContrast = reedSlope * (1.0 - isBevel) * mix(0.085, 0.06, uIsDark);
  transmitted *= (1.0 + reedContrast);
  // Frosted luminous lift inside sunlit shafts
  transmitted += mix(
    vec3(0.056, 0.056, 0.052),
    mix(vec3(0.025, 0.030, 0.034), uChapterTint * 0.09, uTintAmount * 2.0),
    uIsDark
  ) * shaftAcc;

  // Schlick Fresnel (F0 = 0.04) & grazing gallery catchlights
  float NdotV = clamp(dot(N_flute, V), 0.0, 1.0);
  float fresnel = 0.04 + 0.96 * pow(1.0 - NdotV, 3.6);

  // Key sunlight & pointer-reactive grazing highlight sweep across vertical flutes
  vec3 sunDir = normalize(vec3(
    cos(uLightAngle) * 0.72 + uParallax.x * 0.26,
    sin(uLightAngle) * 0.62 + 0.34 + uParallax.y * 0.14,
    0.58
  ));
  vec3 rimDir = normalize(vec3(-0.68 + uParallax.x * 0.18, 0.52, 0.48));
  vec3 H_sun = normalize(sunDir + V);
  vec3 H_rim = normalize(rimDir + V);

  float specBroad = pow(clamp(dot(N_flute, H_sun), 0.0, 1.0), 22.0);
  float specSharp = pow(clamp(dot(N_flute, H_sun), 0.0, 1.0), 128.0);
  float specEdge  = pow(clamp(dot(N, H_sun), 0.0, 1.0), 76.0) * isBevel;
  float rimCatch  = pow(clamp(dot(N_flute, H_rim), 0.0, 1.0), 32.0);

  vec3 specLightColor = mix(
    vec3(1.52, 1.51, 1.46),
    mix(vec3(0.46, 0.50, 0.53), uChapterTint * 0.85 + 0.26, uTintAmount * 1.4),
    uIsDark
  );
  vec3 fresnelSky = mix(
    vec3(1.20, 1.20, 1.16),
    mix(vec3(0.085, 0.098, 0.110), uChapterTint * 0.24 + 0.05, uTintAmount * 1.7),
    uIsDark
  );

  // V-groove optical shadow & bright internal total-reflection lip
  float grooveEdge = smoothstep(0.74, 0.90, abs(reedU)) * (1.0 - groove) * aa;
  vec3 col = transmitted;
  col *= (1.0 - groove * mix(0.28, 0.28, uIsDark));
  col += specLightColor * (grooveEdge * mix(0.11, 0.10, uIsDark) * (0.4 + 0.6 * shaftAcc));
  col = mix(col, fresnelSky, fresnel * mix(0.38, 0.66, uIsDark));
  col += specLightColor * (specBroad * mix(0.14, 0.14, uIsDark) + specSharp * mix(0.46, 0.38, uIsDark));
  col += specLightColor * (specEdge * mix(0.68, 0.55, uIsDark) + rimCatch * mix(0.06, 0.12, uIsDark));

  // Crisp subtle edge definition so monolith silhouette always reads cleanly
  float edgeRim = pow(1.0 - NdotV, 5.0) * mix(0.14, 0.26, uIsDark);
  col += mix(uChapterTint * 0.42 + 0.22, uChapterTint * 0.45 + 0.24, uIsDark) * edgeRim;

  // Anti-banding sub-LSB dither
  col = max(col + (ign(gl_FragCoord.xy) - 0.5) * 0.004, vec3(0.0));

  float alpha = clamp(
    0.76 + fresnel * 0.18 + isBevel * 0.14 + specSharp * 0.12 + specEdge * 0.10,
    0.74,
    0.97
  ) * uBladeOpacity;

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

// ==================== MAIN GALLERY ENTRYPOINT (v2 CONTRACT #143) ====================
export async function initHomeGalleryScene({
  stageEl,
  canvas,
  gl = null,
  contextAttrs = {},
  initialApp,
  initialTheme,
} = {}) {
  if (!stageEl || !(canvas instanceof HTMLCanvasElement)) {
    throw new Error('Missing stageEl or canvas');
  }

  const root = document.documentElement;
  const lifecycle = new AbortController();
  const { signal } = lifecycle;

  const reducedMql = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarseMql = window.matchMedia('(pointer: coarse)');
  const getTargetDpr = () =>
    Math.min(window.devicePixelRatio || 1, coarseMql.matches ? 1.5 : 2.0);

  const resolveAppId = (candidate) =>
    APP_IDS.includes(candidate)
      ? candidate
      : APP_IDS.includes(root.dataset.activeApp)
        ? root.dataset.activeApp
        : APP_IDS[0];

  const resolveTheme = (candidate) =>
    candidate === 'dark' || candidate === 'light'
      ? candidate
      : root.dataset.theme === 'dark'
        ? 'dark'
        : 'light';

  let activeApp = resolveAppId(initialApp);
  let currentTheme = resolveTheme(initialTheme);
  const isDarkInit = currentTheme === 'dark';

  // ==================== RENDERER ====================
  const rendererOpts = {
    canvas,
    alpha: true,
    antialias: true,
    depth: true,
    stencil: false,
    premultipliedAlpha: true,
    preserveDrawingBuffer: false,
    powerPreference: coarseMql.matches ? 'default' : 'low-power',
    ...contextAttrs,
  };
  if (gl) rendererOpts.context = gl;

  const renderer = new THREE.WebGLRenderer(rendererOpts);
  const webglCtx = gl || renderer.getContext();
  renderer.setPixelRatio(getTargetDpr());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.setClearColor(0x000000, 0);

  // ==================== SCENE & CAMERA ====================
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1.6, 0.1, 30);

  // ==================== SHARED GALLERY UNIFORMS ====================
  const initChapter = CHAPTERS[activeApp];
  const initTint = new THREE.Color(isDarkInit ? initChapter.tintDark : initChapter.tintLight);

  const bladeWallVecs = Array.from({ length: BLADE_COUNT }, () => new THREE.Vector4(0.5, 0.04, 0.1, 0.9));
  const bladeWallPower = new Float32Array(BLADE_COUNT).fill(1.0);

  const sharedUniforms = {
    uResolution: { value: new THREE.Vector2(1280, 800) },
    uAspect: { value: 1.6 },
    uIsDark: { value: isDarkInit ? 1.0 : 0.0 },
    uLightAngle: { value: initChapter.lightAngle },
    uLightShift: { value: new THREE.Vector2(0, 0) },
    uShaftWidth: { value: initChapter.shaftWidth },
    uShadowStrength: { value: initChapter.shadowStrength },
    uChapterTint: { value: initTint.clone() },
    uTintAmount: { value: initChapter.tintAmount },
    uParallax: { value: new THREE.Vector2(0, 0) },
    uResponsiveMobile: { value: 0.0 },
  };

  // 1. Full-Screen Architectural Gallery Wall (1 geometry, 1 draw call)
  const backdropGeo = new THREE.PlaneGeometry(2, 2);
  const backdropMat = new THREE.ShaderMaterial({
    uniforms: {
      ...sharedUniforms,
      uBladeWall: { value: bladeWallVecs },
      uBladePower: { value: bladeWallPower },
    },
    vertexShader: BACKDROP_VERT,
    fragmentShader: BACKDROP_FRAG,
    depthTest: false,
    depthWrite: false,
  });
  const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat);
  backdropMesh.frustumCulled = false;
  backdropMesh.renderOrder = -10;
  scene.add(backdropMesh);

  // 2. Hero 3D Architectural Fluted-Glass Monoliths (8 beveled blades in sweeping arc)
  const glassRig = new THREE.Group();
  scene.add(glassRig);

  const bladeEntries = [];
  const geometriesToDispose = [backdropGeo];
  const materialsToDispose = [backdropMat];

  for (let i = 0; i < BLADE_COUNT; i++) {
    const spec = BLADE_SPECS[i];
    const geo = createBeveledBladeGeometry(spec.w, spec.h, spec.d, spec.bevel);
    geometriesToDispose.push(geo);

    const bladeUniforms = {
      ...sharedUniforms,
      uFluteFreq: { value: initChapter.fluteFreq },
      uBladeFluteMul: { value: spec.fluteMul },
      uFrostSpread: { value: initChapter.frostSpread },
      uBladeOpacity: { value: 1.0 },
      uBladeIndex: { value: i },
    };

    const mat = new THREE.ShaderMaterial({
      uniforms: bladeUniforms,
      vertexShader: BLADE_VERT,
      fragmentShader: BLADE_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    materialsToDispose.push(mat);

    const mesh = new THREE.Mesh(geo, mat);
    glassRig.add(mesh);
    bladeEntries.push({ mesh, spec, uniforms: bladeUniforms, depthSq: 0 });
  }

  // ==================== SPRING STATE (CRITICALLY DAMPED, ZERO ALLOCS) ====================
  const sThemeMix = createSpring(isDarkInit ? 1 : 0);
  const sLightAngle = createSpring(initChapter.lightAngle);
  const sShaftWidth = createSpring(initChapter.shaftWidth);
  const sShadowStrength = createSpring(initChapter.shadowStrength);
  const sFluteFreq = createSpring(initChapter.fluteFreq);
  const sFrostSpread = createSpring(initChapter.frostSpread);
  const sTintR = createSpring(initTint.r);
  const sTintG = createSpring(initTint.g);
  const sTintB = createSpring(initTint.b);
  const sTintAmount = createSpring(initChapter.tintAmount);
  const sCamYaw = createSpring(initChapter.camYaw);
  const sCamPitch = createSpring(initChapter.camPitch);
  const sCamDist = createSpring(initChapter.camDist);
  const sArcTwist = createSpring(initChapter.arcTwist);
  const sFanSpread = createSpring(initChapter.fanSpread);
  const sPointerX = createSpring(0);
  const sPointerY = createSpring(0);

  const chapterSprings = [
    sLightAngle,
    sShaftWidth,
    sShadowStrength,
    sFluteFreq,
    sFrostSpread,
    sTintR,
    sTintG,
    sTintB,
    sTintAmount,
    sCamYaw,
    sCamPitch,
    sCamDist,
    sArcTwist,
    sFanSpread,
  ];
  const allSprings = [...chapterSprings, sThemeMix, sPointerX, sPointerY];

  // Preallocated scratch vectors for depth sorting & wall shadow projection
  const tempCamLook = new THREE.Vector3();
  const tempSpherical = new THREE.Spherical();
  const tempCamOffset = new THREE.Vector3();
  const tempCenterW = new THREE.Vector3();
  const tempProj = new THREE.Vector3();
  const tempColor = new THREE.Color();
  const tempLightCol = new THREE.Color();
  const tempDarkCol = new THREE.Color();

  // ==================== LIFECYCLE & RESIZE STATE ====================
  const timer = new THREE.Timer();
  timer.connect(document);

  let rafId = 0;
  let resizeRafId = 0;
  let renderCount = 0;
  let isInViewport = true;
  let isDisposed = false;
  let isContextLost = false;
  let dirtyWhilePaused = false;
  let lastImpulseAt = 0;
  let lastW = 0;
  let lastH = 0;
  let lastDpr = 0;
  let responsiveMobile = 0;

  // Touch swipe tracking (only on non-interactive surface, never blocks vertical scroll)
  let touchPointerId = null;
  let touchStartX = 0;

  function resizeStageImmediate(explicitW, explicitH) {
    const w = Math.max(1, Math.round(explicitW ?? stageEl.clientWidth ?? window.innerWidth));
    const h = Math.max(1, Math.round(explicitH ?? stageEl.clientHeight ?? window.innerHeight));
    const dpr = getTargetDpr();

    if (w === lastW && h === lastH && dpr === lastDpr) return false;
    lastW = w;
    lastH = h;
    lastDpr = dpr;

    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);

    const aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    // Smooth blend between desktop landscape (0) and mobile portrait (1)
    responsiveMobile = 1.0 - THREE.MathUtils.smoothstep(aspect, 0.72, 1.15);

    sharedUniforms.uResolution.value.set(Math.max(1, canvas.width), Math.max(1, canvas.height));
    sharedUniforms.uAspect.value = aspect;
    sharedUniforms.uResponsiveMobile.value = responsiveMobile;
    return true;
  }

  function applySceneState() {
    const tDark = THREE.MathUtils.clamp(sThemeMix.value, 0, 1);
    sharedUniforms.uIsDark.value = tDark;
    sharedUniforms.uLightAngle.value = sLightAngle.value;
    sharedUniforms.uShaftWidth.value = sShaftWidth.value;
    sharedUniforms.uShadowStrength.value = sShadowStrength.value;
    sharedUniforms.uChapterTint.value.setRGB(sTintR.value, sTintG.value, sTintB.value);
    sharedUniforms.uTintAmount.value = sTintAmount.value;
    sharedUniforms.uParallax.value.set(sPointerX.value, sPointerY.value);
    sharedUniforms.uLightShift.value.set(sPointerX.value * 0.025, -sPointerY.value * 0.018);

    // Position the sculptural arc right-of-center on desktop, upper-center on portrait mobile
    const desktopScale = THREE.MathUtils.clamp(sharedUniforms.uAspect.value * 0.62, 0.78, 1.00);
    const mobileScale = 0.68;
    const rigScale = THREE.MathUtils.lerp(desktopScale, mobileScale, responsiveMobile);

    const rigX = THREE.MathUtils.lerp(1.18 * desktopScale, 0.0, responsiveMobile);
    const rigY = THREE.MathUtils.lerp(0.02, 0.94, responsiveMobile);
    glassRig.position.set(rigX, rigY, 0);
    glassRig.scale.setScalar(rigScale);

    // Arrange the 8 monoliths along a graceful sweeping 3D arc
    const spread = sFanSpread.value;
    const twist = sArcTwist.value;
    for (let i = 0; i < BLADE_COUNT; i++) {
      const { mesh, spec, uniforms } = bladeEntries[i];
      uniforms.uFluteFreq.value = sFluteFreq.value;
      uniforms.uFrostSpread.value = sFrostSpread.value;

      const t = spec.arcT;
      const x = t * 1.24 * spread;
      const z = -Math.cos(t * 1.15) * 0.56 + Math.sin(t * 1.4) * 0.14;
      const y = spec.yBias + t * twist * 0.14;
      const rotY = t * 0.34 * spread + twist + spec.yawBias;

      mesh.position.set(x, y, z);
      mesh.rotation.set(0, rotY, 0);
    }

    // Camera framing + subtle damped pointer parallax (+/- 6.5 deg yaw, +/- 3 deg pitch)
    const distMobilePad = responsiveMobile * 1.65;
    const dist = sCamDist.value + distMobilePad;
    const yaw = sCamYaw.value + sPointerX.value * MAX_PARALLAX_YAW;
    const pitch = sCamPitch.value + sPointerY.value * MAX_PARALLAX_PITCH;

    const lookX = THREE.MathUtils.lerp(0.14, 0.0, responsiveMobile);
    const lookY = THREE.MathUtils.lerp(0.0, 0.12, responsiveMobile);
    tempCamLook.set(lookX, lookY, 0);

    const phi = THREE.MathUtils.clamp(Math.PI * 0.5 - pitch, 1.05, 1.85);
    tempSpherical.set(dist, phi, yaw);
    tempCamOffset.setFromSpherical(tempSpherical);
    camera.position.copy(tempCamLook).add(tempCamOffset);
    camera.lookAt(tempCamLook);
    camera.updateMatrixWorld();
    glassRig.updateMatrixWorld(true);

    // Depth sort blades strictly back-to-front + project 2D footprints for wall shadows/caustics
    for (let i = 0; i < BLADE_COUNT; i++) {
      const entry = bladeEntries[i];
      const { mesh, spec } = entry;
      mesh.getWorldPosition(tempCenterW);
      entry.depthSq = tempCenterW.distanceToSquared(camera.position);

      const hw = spec.w * 0.5;
      const hh = spec.h * 0.5;

      // Project center & edges to normalized screen UV [0, 1]
      tempProj.copy(tempCenterW).project(camera);
      const cu = tempProj.x * 0.5 + 0.5;

      tempProj.set(-hw, 0, 0).applyMatrix4(mesh.matrixWorld).project(camera);
      const lu = tempProj.x * 0.5 + 0.5;
      tempProj.set(hw, 0, 0).applyMatrix4(mesh.matrixWorld).project(camera);
      const ru = tempProj.x * 0.5 + 0.5;
      const halfW = Math.max(Math.abs(ru - lu) * 0.5, 0.012);

      tempProj.set(0, -hh, 0).applyMatrix4(mesh.matrixWorld).project(camera);
      const bv = tempProj.y * 0.5 + 0.5;
      tempProj.set(0, hh, 0).applyMatrix4(mesh.matrixWorld).project(camera);
      const tv = tempProj.y * 0.5 + 0.5;

      bladeWallVecs[i].set(cu, halfW, Math.min(bv, tv), Math.max(bv, tv));
      bladeWallPower[i] = 0.35 + 0.65 * Math.abs(Math.cos(mesh.rotation.y));
    }

    // Back-to-front render order (furthest blade gets renderOrder = 1, closest gets BLADE_COUNT)
    const sorted = bladeEntries.slice().sort((a, b) => b.depthSq - a.depthSq);
    for (let i = 0; i < sorted.length; i++) {
      sorted[i].mesh.renderOrder = i + 1;
    }
  }

  function snapAllToTarget() {
    for (let i = 0; i < allSprings.length; i++) {
      snapSpring(allSprings[i]);
    }
  }

  function sleepLoop() {
    if (rafId !== 0) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function renderSingleFrame() {
    if (isDisposed || isContextLost || document.hidden || !isInViewport) {
      dirtyWhilePaused = true;
      return;
    }
    renderer.render(scene, camera);
    renderCount += 1;
  }

  function stepAllSprings(dt) {
    for (let i = 0; i < chapterSprings.length; i++) {
      stepSpring(chapterSprings[i], CHAPTER_OMEGA, dt);
    }
    stepSpring(sThemeMix, THEME_OMEGA, dt);
    stepSpring(sPointerX, POINTER_OMEGA, dt);
    stepSpring(sPointerY, POINTER_OMEGA, dt);

    for (let i = 0; i < allSprings.length; i++) {
      if (!isSpringSettled(allSprings[i])) return false;
    }
    return true;
  }

  function tick(now) {
    rafId = 0;
    if (isDisposed || isContextLost || document.hidden || !isInViewport) {
      dirtyWhilePaused = true;
      return;
    }

    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const converged = stepAllSprings(dt);
    const expired = now - lastImpulseAt >= SETTLE_CEILING_MS;

    if (converged || expired) {
      snapAllToTarget();
      applySceneState();
      renderSingleFrame();
      sleepLoop();
      return;
    }

    applySceneState();
    renderSingleFrame();
    rafId = requestAnimationFrame(tick);
  }

  function wakeLoop() {
    if (isDisposed || isContextLost) return;
    lastImpulseAt = performance.now();
    if (document.hidden || !isInViewport) {
      dirtyWhilePaused = true;
      return;
    }
    if (reducedMql.matches) {
      snapAllToTarget();
      applySceneState();
      renderSingleFrame();
      return;
    }
    if (rafId === 0) {
      timer.update();
      timer.getDelta();
      rafId = requestAnimationFrame(tick);
    }
  }

  // ==================== CHAPTER & THEME CONTROLS ====================
  function updateChapterTargets() {
    const ch = CHAPTERS[activeApp] || CHAPTERS.ielts8;
    const isDarkTarget = sThemeMix.target >= 0.5;
    tempLightCol.setHex(ch.tintLight);
    tempDarkCol.setHex(ch.tintDark);
    tempColor.copy(isDarkTarget ? tempDarkCol : tempLightCol);

    sLightAngle.target = ch.lightAngle;
    sShaftWidth.target = ch.shaftWidth;
    sShadowStrength.target = ch.shadowStrength;
    sFluteFreq.target = ch.fluteFreq;
    sFrostSpread.target = ch.frostSpread;
    sTintR.target = tempColor.r;
    sTintG.target = tempColor.g;
    sTintB.target = tempColor.b;
    sTintAmount.target = ch.tintAmount;
    sCamYaw.target = ch.camYaw;
    sCamPitch.target = ch.camPitch;
    sCamDist.target = ch.camDist;
    sArcTwist.target = ch.arcTwist;
    sFanSpread.target = ch.fanSpread;
  }

  function setApp(nextId, { immediate = false } = {}) {
    const resolved = resolveAppId(nextId);
    if (resolved === activeApp && !immediate) return;
    activeApp = resolved;
    updateChapterTargets();

    if (immediate || reducedMql.matches) {
      sleepLoop();
      snapAllToTarget();
      applySceneState();
      renderSingleFrame();
      return;
    }
    wakeLoop();
  }

  function setTheme(nextTheme, { immediate = false } = {}) {
    const resolved = resolveTheme(nextTheme);
    if (resolved === currentTheme && !immediate) return;
    currentTheme = resolved;
    sThemeMix.target = resolved === 'dark' ? 1 : 0;
    updateChapterTargets();

    if (immediate || reducedMql.matches) {
      sleepLoop();
      snapAllToTarget();
      applySceneState();
      renderSingleFrame();
      return;
    }
    wakeLoop();
  }

  // ==================== PASSIVE POINTER PARALLAX (ZERO SCROLL/CLICK HIJACK) ====================
  window.addEventListener(
    'pointermove',
    (event) => {
      if (isDisposed || isContextLost || reducedMql.matches) return;
      if (event.pointerType === 'touch') {
        if (touchPointerId !== event.pointerId) return;
        const w = Math.max(window.innerWidth, 320);
        const dx = (event.clientX - touchStartX) / w;
        sPointerX.target = THREE.MathUtils.clamp(dx * 1.4, -1, 1);
        wakeLoop();
        return;
      }

      const w = Math.max(window.innerWidth, 320);
      const h = Math.max(window.innerHeight, 320);
      const nx = THREE.MathUtils.clamp((event.clientX / w) * 2 - 1, -1, 1);
      const ny = THREE.MathUtils.clamp((event.clientY / h) * 2 - 1, -1, 1);
      sPointerX.target = nx;
      sPointerY.target = ny;
      wakeLoop();
    },
    { passive: true, signal },
  );

  window.addEventListener(
    'pointerdown',
    (event) => {
      if (isDisposed || isContextLost || reducedMql.matches) return;
      if (event.pointerType !== 'touch') return;
      const t = event.target;
      if (t instanceof Element && t.closest('a, button, input, select, textarea, [role="button"]')) {
        touchPointerId = null;
        return;
      }
      touchPointerId = event.pointerId;
      touchStartX = event.clientX;
    },
    { passive: true, signal },
  );

  const releaseTouchParallax = (event) => {
    if (event.pointerId !== touchPointerId) return;
    touchPointerId = null;
    sPointerX.target = 0;
    sPointerY.target = 0;
    wakeLoop();
  };

  window.addEventListener('pointerup', releaseTouchParallax, { passive: true, signal });
  window.addEventListener('pointercancel', releaseTouchParallax, { passive: true, signal });

  document.addEventListener(
    'mouseleave',
    () => {
      if (isDisposed || isContextLost || reducedMql.matches) return;
      sPointerX.target = 0;
      sPointerY.target = 0;
      wakeLoop();
    },
    { passive: true, signal },
  );

  window.addEventListener(
    'blur',
    () => {
      if (isDisposed || isContextLost) return;
      touchPointerId = null;
      if (!reducedMql.matches) {
        sPointerX.target = 0;
        sPointerY.target = 0;
        wakeLoop();
      }
    },
    { passive: true, signal },
  );

  // ==================== PRE-COMPILE & FRAME #1 BEFORE REVEAL ====================
  resizeStageImmediate();
  if (typeof renderer.compileAsync === 'function') {
    await renderer.compileAsync(scene, camera);
  }

  if (isDisposed || (webglCtx && webglCtx.isContextLost())) {
    dispose({ fromContextLost: true });
    return null;
  }

  // Sync with any DOM changes made during compileAsync
  activeApp = resolveAppId(root.dataset.activeApp || activeApp);
  currentTheme = resolveTheme(root.dataset.theme || currentTheme);
  sThemeMix.target = currentTheme === 'dark' ? 1 : 0;
  updateChapterTargets();
  snapAllToTarget();
  applySceneState();

  renderSingleFrame();
  stageEl.dataset.sceneState = 'ready';
  window.dispatchEvent(
    new CustomEvent('paul-home:scene-ready', {
      detail: { id: activeApp, appId: activeApp, theme: currentTheme, renderer: 'webgl' },
    }),
  );

  // ==================== EVENT BUS & OBSERVERS ====================
  window.addEventListener(
    'paul-home:app-change',
    (event) => {
      const detail = event.detail || {};
      const nextId = detail.id ?? detail.appId ?? root.dataset.activeApp;
      setApp(nextId, { immediate: Boolean(detail.immediate) });
    },
    { signal },
  );

  window.addEventListener(
    'paul-home:theme-change',
    (event) => {
      const detail = event.detail || {};
      const nextTheme = detail.theme ?? root.dataset.theme;
      setTheme(nextTheme, { immediate: Boolean(detail.immediate) });
    },
    { signal },
  );

  reducedMql.addEventListener(
    'change',
    () => {
      if (reducedMql.matches) {
        sleepLoop();
        sPointerX.target = 0;
        sPointerY.target = 0;
        snapAllToTarget();
        applySceneState();
        renderSingleFrame();
      }
    },
    { signal },
  );

  const mo = new MutationObserver(() => {
    if (isDisposed || isContextLost) return;
    if (root.dataset.theme === 'light' || root.dataset.theme === 'dark') {
      if (root.dataset.theme !== currentTheme) setTheme(root.dataset.theme);
    }
    if (root.dataset.activeApp && root.dataset.activeApp !== activeApp) {
      setApp(root.dataset.activeApp);
    }
  });
  mo.observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-active-app'] });

  let pendingW = lastW;
  let pendingH = lastH;
  const ro = new ResizeObserver((entries) => {
    const entry = entries[0];
    const box = Array.isArray(entry?.contentBoxSize)
      ? entry.contentBoxSize[0]
      : entry?.contentBoxSize;
    pendingW = Math.round(box ? box.inlineSize : stageEl.clientWidth);
    pendingH = Math.round(box ? box.blockSize : stageEl.clientHeight);
    if (resizeRafId !== 0) return;
    resizeRafId = requestAnimationFrame(() => {
      resizeRafId = 0;
      if (isDisposed || isContextLost) return;
      if (resizeStageImmediate(pendingW, pendingH)) {
        applySceneState();
        if (rafId === 0) renderSingleFrame();
      }
    });
  });
  ro.observe(stageEl);

  const io = new IntersectionObserver(
    (entries) => {
      isInViewport = entries.some((e) => e.isIntersecting);
      if (!isInViewport) {
        sleepLoop();
      } else if (dirtyWhilePaused && !document.hidden) {
        dirtyWhilePaused = false;
        applySceneState();
        renderSingleFrame();
      }
    },
    { threshold: 0.01 },
  );
  io.observe(stageEl);

  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) {
        sleepLoop();
      } else if (dirtyWhilePaused && isInViewport) {
        dirtyWhilePaused = false;
        applySceneState();
        renderSingleFrame();
      }
    },
    { signal },
  );

  // ==================== DISPOSAL & WEBGL CONTEXT LOSS ====================
  function dispose({ fromContextLost = false } = {}) {
    if (isDisposed) return;
    isDisposed = true;
    sleepLoop();
    if (resizeRafId !== 0) {
      cancelAnimationFrame(resizeRafId);
      resizeRafId = 0;
    }
    lifecycle.abort();
    ro.disconnect();
    io.disconnect();
    mo.disconnect();
    timer.dispose();

    stageEl.dataset.sceneState = 'fallback';

    for (let i = 0; i < geometriesToDispose.length; i++) {
      geometriesToDispose[i].dispose();
    }
    for (let i = 0; i < materialsToDispose.length; i++) {
      materialsToDispose[i].dispose();
    }
    scene.clear();

    renderer.setAnimationLoop(null);
    renderer.dispose();
    if (!fromContextLost && webglCtx && !webglCtx.isContextLost()) {
      renderer.forceContextLoss();
    }
  }

  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      isContextLost = true;
      sleepLoop();
      stageEl.dataset.sceneState = 'fallback';
      window.dispatchEvent(
        new CustomEvent('paul-home:scene-fallback', { detail: { reason: 'context-lost' } }),
      );
      dispose({ fromContextLost: true });
    },
    { signal },
  );

  window.addEventListener(
    'pagehide',
    (event) => {
      sleepLoop();
      if (!event.persisted) {
        dispose({ fromContextLost: false });
      }
    },
    { signal },
  );

  window.addEventListener(
    'pageshow',
    (event) => {
      if (!event.persisted || isDisposed || isContextLost) return;
      if (webglCtx && webglCtx.isContextLost()) {
        stageEl.dataset.sceneState = 'fallback';
        return;
      }
      setTheme(resolveTheme(root.dataset.theme), { immediate: true });
      setApp(resolveAppId(root.dataset.activeApp), { immediate: true });
      renderSingleFrame();
    },
    { signal },
  );

  const getDiagnostics = () => ({
    activeApp,
    theme: currentTheme,
    isSleeping: rafId === 0,
    reducedMotion: reducedMql.matches,
    calls: isDisposed ? 0 : renderer.info.render.calls,
    triangles: isDisposed ? 0 : renderer.info.render.triangles,
    geometries: isDisposed ? 0 : renderer.info.memory.geometries,
    textures: isDisposed ? 0 : renderer.info.memory.textures,
    dpr: isDisposed ? 0 : renderer.getPixelRatio(),
    renderCount,
  });

  window.__HOME_3D_DIAG__ = getDiagnostics;

  return {
    setApp,
    setTheme,
    dispose,
    getDiagnostics,
  };
}
