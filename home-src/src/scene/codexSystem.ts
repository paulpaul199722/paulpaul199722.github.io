import * as THREE from 'three';
import type {
  CodexPropSpec,
  LoadedIslandWorld,
  WorldContract,
} from '../types/world';

export type LoadedWorld = LoadedIslandWorld;

export interface CodexSystemController {
  update(
    dt: number,
    elapsed: number,
    discoveredIds: ReadonlySet<string>,
    activeCodexId: string | null,
    cutawayProgress: number,
  ): void;
  triggerPropMotion(codexId: string): void;
  launchFireworks(): void;
  isFireworksActive(): boolean;
  dispose(): void;
}

const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const FIREWORKS_DURATION = 9.5;
const FIREWORKS_DESKTOP = 1400;
const FIREWORKS_MOBILE = 800;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) * 0.5;
}

function easeOutQuart(t: number): number {
  const x = 1 - clamp01(t);
  return 1 - x * x * x * x;
}

function easeInOutSine(t: number): number {
  return 0.5 - 0.5 * Math.cos(Math.PI * clamp01(t));
}

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CODEX_RING_VERT = /* glsl */ `
attribute float aState;
attribute float aVis;
attribute float aPhase;

uniform float uTime;

varying float vRadial;
varying float vAngle;
varying float vState;
varying float vVis;
varying float vPhase;

void main() {
  vState = aState;
  vVis = aVis;
  vPhase = aPhase;

  if (aVis <= 0.001) {
    vRadial = 0.0;
    vAngle = 0.0;
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  float r = length(position.xz);
  vRadial = clamp((r - 0.24) / 0.10, 0.0, 1.0);
  vAngle = atan(position.z, position.x);

  float ph = aPhase * 6.2831853;
  float isUndiscovered = 1.0 - step(0.5, aState);
  float isDiscovered = step(0.5, aState) * (1.0 - step(1.5, aState));
  float isActive = step(1.5, aState);

  float breathScale =
    isUndiscovered * (1.0 + 0.10 * sin(uTime * 2.3 + ph)) +
    isDiscovered * (0.94 + 0.025 * sin(uTime * 1.15 + ph)) +
    isActive * (1.18 + 0.06 * sin(uTime * 3.6 + ph));

  float liftY =
    isUndiscovered * (0.014 * (0.5 + 0.5 * sin(uTime * 2.1 + ph))) +
    isDiscovered * 0.004 +
    isActive * (0.024 + 0.012 * sin(uTime * 3.2 + ph));

  vec3 localPos = vec3(
    position.x * breathScale,
    position.y + liftY,
    position.z * breathScale
  );

  vec4 mvPos = vec4(localPos, 1.0);
  #ifdef USE_INSTANCING
    mvPos = instanceMatrix * mvPos;
  #endif

  gl_Position = projectionMatrix * modelViewMatrix * mvPos;
}
`;

const CODEX_RING_FRAG = /* glsl */ `
uniform float uTime;

varying float vRadial;
varying float vAngle;
varying float vState;
varying float vVis;
varying float vPhase;

void main() {
  if (vVis <= 0.001) discard;

  float edgeFade = sin(vRadial * 3.14159265);
  float coreBand = pow(max(edgeFade, 0.0001), 1.65);
  float dMid = (vRadial - 0.5) * 5.2;
  float razorCore = exp(-dMid * dMid);

  float ph = vPhase * 6.2831853;
  float isUndiscovered = 1.0 - step(0.5, vState);
  float isDiscovered = step(0.5, vState) * (1.0 - step(1.5, vState));
  float isActive = step(1.5, vState);

  float sweepSlow = 0.72 + 0.28 * sin(vAngle * 2.0 - uTime * 1.9 + ph);
  float sweepFast = 0.68 + 0.32 * sin(vAngle * 3.0 - uTime * 4.2 + ph);

  float goldPulse = 0.64 + 0.36 * sin(uTime * 2.3 + ph);
  vec3 colGold = mix(vec3(1.10, 0.68, 0.22), vec3(1.75, 1.42, 0.76), razorCore);
  float alphaGold = (coreBand * 0.58 + razorCore * 0.42) * goldPulse * sweepSlow;

  float jadeBreath = 0.78 + 0.22 * sin(uTime * 1.15 + ph);
  vec3 colJade = mix(vec3(0.18, 0.78, 0.56), vec3(0.48, 0.98, 0.78), razorCore);
  float alphaJade = (coreBand * 0.20 + razorCore * 0.14) * jadeBreath;

  float activePulse = 0.85 + 0.15 * sin(uTime * 3.6 + ph);
  vec3 colActive = mix(vec3(1.38, 1.06, 0.44), vec3(2.10, 1.92, 1.38), razorCore);
  colActive += vec3(0.12, 0.36, 0.26) * (1.0 - razorCore) * sweepFast;
  float alphaActive = (coreBand * 0.82 + razorCore * 0.58) * activePulse * sweepFast;

  vec3 col = colGold * isUndiscovered + colJade * isDiscovered + colActive * isActive;
  float alpha = (alphaGold * isUndiscovered + alphaJade * isDiscovered + alphaActive * isActive) * vVis;
  if (alpha < 0.004) discard;

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const FIREWORKS_VERT = /* glsl */ `
attribute vec3 aVelocity;
attribute vec3 aColor;
attribute vec4 aMeta;
attribute vec4 aStyle;

uniform float uBurstAge;
uniform float uPixelRatio;

varying vec3 vColor;
varying float vAlpha;
varying float vHead;
varying float vSparkle;

const float COMET_DURATION = 0.55;

void main() {
  if (uBurstAge < 0.0) {
    vColor = vec3(0.0);
    vAlpha = 0.0;
    vHead = 0.0;
    vSparkle = 0.0;
    gl_PointSize = 0.0;
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  float burstTime = aMeta.x;
  float lifeDur = aMeta.y;
  float trailLag = aMeta.z;
  float seed = aMeta.w;
  float age = uBurstAge - burstTime;
  float isComet = step(aStyle.z, -0.5);

  vec3 worldPos = position;
  float alpha = 0.0;
  float ptScale = aStyle.x;
  float headFlag = max(aStyle.z, 0.0);
  float sparkle = 1.0;
  vec3 tint = aColor;

  if (isComet > 0.5) {
    float tComet = age - trailLag;
    if (tComet >= -COMET_DURATION && tComet < 0.04) {
      float u = clamp((tComet + COMET_DURATION) / COMET_DURATION, 0.0, 1.0);
      float climb = 1.0 - pow(max(1.0 - u, 0.0001), 2.2);
      float wobble = 0.14 * (1.0 - u);
      worldPos = vec3(
        position.x + sin(u * 14.0 + seed * 6.283185) * wobble,
        mix(0.8, position.y, climb),
        position.z + cos(u * 12.0 + seed * 6.283185) * wobble
      );
      float tailFade = 1.0 - clamp(trailLag / 0.24, 0.0, 1.0);
      float endFade = 1.0 - smoothstep(0.0, 0.04, tComet);
      alpha = smoothstep(0.0, 0.08, u) * (0.35 + 0.65 * tailFade) * endFade;
      headFlag = tailFade * 0.9;
      tint = mix(vec3(1.15, 0.68, 0.24), vec3(1.85, 1.68, 1.28), tailFade);
      ptScale *= (0.45 + 0.65 * tailFade);
    }
  } else {
    float t = age - trailLag;
    if (t >= 0.0 && t < lifeDur) {
      float k = aStyle.y;
      float g = aStyle.w;
      float oneMinusExp = 1.0 - exp(-k * t);
      vec3 dragDisp = (aVelocity / k) * oneMinusExp;
      float gravDrop = (g / k) * (t - oneMinusExp / k);
      float breeze = 0.13 * t * t * sin(seed * 6.283185 + t * 1.1);
      worldPos = position + dragDisp + vec3(breeze, -gravDrop, breeze * 0.6);

      float uLife = t / lifeDur;
      float fadeIn = smoothstep(0.0, 0.035, uLife);
      float fadeOut = pow(max(1.0 - uLife, 0.0001), 1.65);
      float trailRatio = clamp(trailLag / 0.20, 0.0, 1.0);
      float trailGain = mix(1.0, 0.34, trailRatio);

      vec3 coolEmber = vec3(1.05, 0.56, 0.16);
      float coolMix = clamp(uLife * 0.58 + trailRatio * 0.42, 0.0, 0.85);
      tint = mix(aColor, coolEmber, coolMix * (1.0 - 0.35 * headFlag));
      tint *= (1.0 + 0.85 * exp(-t * 9.5) * headFlag);

      float wave = 0.5 + 0.5 * sin(uBurstAge * (15.0 + seed * 19.0) + seed * 62.83185);
      float w2 = wave * wave;
      float glint = w2 * w2 * wave;
      sparkle = mix(1.0, 0.42 + 0.58 * wave + 0.85 * glint * headFlag, smoothstep(0.22, 0.58, uLife));

      alpha = fadeIn * fadeOut * trailGain * sparkle;
      ptScale *= mix(1.12, 0.48, uLife) * mix(1.0, 0.55, trailRatio);
    }
  }

  if (alpha <= 0.004) {
    vColor = vec3(0.0);
    vAlpha = 0.0;
    vHead = 0.0;
    vSparkle = 0.0;
    gl_PointSize = 0.0;
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  vec4 mvPos = modelViewMatrix * vec4(worldPos, 1.0);
  gl_Position = projectionMatrix * mvPos;
  gl_PointSize = clamp((ptScale * uPixelRatio) / max(1.0, -mvPos.z), 1.5, 44.0);
  vColor = tint;
  vAlpha = clamp(alpha, 0.0, 1.0);
  vHead = headFlag;
  vSparkle = sparkle;
}
`;

const FIREWORKS_FRAG = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
varying float vHead;
varying float vSparkle;

void main() {
  if (vAlpha <= 0.004) discard;

  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;

  float core = exp(-r * r * 10.5);
  float halo = pow(max(1.0 - r, 0.0001), 2.4) * 0.58;
  float crossH = exp(-abs(p.y) * 11.0) * exp(-abs(p.x) * 2.8);
  float crossV = exp(-abs(p.x) * 11.0) * exp(-abs(p.y) * 2.8);
  float starCross = (crossH + crossV) * 0.42 * vHead;

  float shape = core * 1.35 + halo + starCross;
  float alpha = clamp(shape * vAlpha, 0.0, 1.0);
  if (alpha <= 0.004) discard;

  vec3 hotCore = vec3(2.2, 2.05, 1.72);
  vec3 rgb = mix(vColor * 1.45, hotCore, clamp(core * 0.72 * (0.45 + 0.55 * vHead), 0.0, 0.85));
  rgb *= (0.85 + 0.25 * clamp(vSparkle, 0.0, 1.6));

  gl_FragColor = vec4(rgb, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

interface FireworkShellSpec {
  origin: [number, number, number];
  burstTime: number;
  lifeDur: number;
  speed: number;
  dragK: number;
  gravity: number;
  share: number;
  primaryHex: string;
  accentHex: string;
  tipHex: string;
}

const FIREWORKS_SHELLS: readonly FireworkShellSpec[] = [
  // 0: South Bay opener (warm gold + champagne)
  {
    origin: [0.8, 8.8, 10.4],
    burstTime: 0.55,
    lifeDur: 3.3,
    speed: 6.4,
    dragK: 2.08,
    gravity: 3.35,
    share: 0.175,
    primaryHex: '#FCD34D',
    accentHex: '#FEF3C7',
    tipHex: '#FCD34D',
  },
  // 1: East Bay peony (coral rose + champagne core)
  {
    origin: [10.8, 8.6, 3.6],
    burstTime: 1.75,
    lifeDur: 3.2,
    speed: 6.2,
    dragK: 2.12,
    gravity: 3.2,
    share: 0.175,
    primaryHex: '#FB7185',
    accentHex: '#FEF3C7',
    tipHex: '#FCD34D',
  },
  // 2: West Bay willow (serene jade + champagne tips)
  {
    origin: [-10.4, 9.4, 3.2],
    burstTime: 2.85,
    lifeDur: 3.3,
    speed: 6.8,
    dragK: 2.06,
    gravity: 3.45,
    share: 0.175,
    primaryHex: '#34D399',
    accentHex: '#FEF3C7',
    tipHex: '#34D399',
  },
  // 3: North Bay crown (champagne ivory + warm gold + coral sparks)
  {
    origin: [3.6, 9.6, -9.8],
    burstTime: 4.05,
    lifeDur: 3.5,
    speed: 7.2,
    dragK: 2.04,
    gravity: 3.65,
    share: 0.175,
    primaryHex: '#FEF3C7',
    accentHex: '#FCD34D',
    tipHex: '#FB7185',
  },
  // 4: Central Crown grand willow finale (multi-tone royal harbor canopy)
  {
    origin: [0.2, 9.0, 0.8],
    burstTime: 5.3,
    lifeDur: 3.98,
    speed: 8.0,
    dragK: 2.06,
    gravity: 4.1,
    share: 0.3,
    primaryHex: '#FCD34D',
    accentHex: '#FEF3C7',
    tipHex: '#34D399',
  },
];

// Audited per-prop supporting deck/plinth/desk/water elevation so halos sit flush
const CODEX_RING_Y: Readonly<Record<string, number>> = {
  harbor_skiff: 0.06, // waterline
  star_ferry_bell: 0.785, // jetty oak deck under bell post
  plaza_compass: 0.785, // south plaza paving
  hq_vinyl: 3.465, // credenza top
  hq_monitors: 3.562, // walnut desk surface (3.550m) + 12mm clearance below live dual OLED screens
  hq_espresso: 3.595, // espresso bar counter top
  jp_shishi: 2.14, // rotenburo pool rim/water
  jp_omikuji: 2.1, // tatami floor mat
  ielts_armillary: 8.33, // lantern terrace floor
  ielts_telescope: 8.33, // SE rooftop terrace floor under tripod
  otp_gantry: 1.64, // gantry footing on east ridge deck
  otp_camera: 1.68, // east ridge deck under tripod legs
  workout_rower: 0.99, // gym floor under rowing erg
  workout_guitar: 0.99, // waterfront oak deck under guitar stand
  pills_sundial: 0.785, // waterfront deck under travertine sundial pedestal
  pills_mortar: 1.68, // apothecary table surface
};

interface CodexRingsBundle {
  mesh: THREE.InstancedMesh;
  material: THREE.ShaderMaterial;
  uTime: { value: number };
  stateBuf: Float32Array;
  visBuf: Float32Array;
  stateAttr: THREE.InstancedBufferAttribute;
  visAttr: THREE.InstancedBufferAttribute;
}

function buildCodexRings(codexProps: readonly CodexPropSpec[]): CodexRingsBundle {
  const count = codexProps.length;
  const capacity = Math.max(1, count);

  const ringGeom = new THREE.RingGeometry(0.24, 0.34, 28);
  ringGeom.rotateX(-Math.PI / 2);

  const stateBuf = new Float32Array(capacity);
  const visBuf = new Float32Array(capacity);
  const phaseBuf = new Float32Array(capacity);

  for (let i = 0; i < count; i += 1) {
    stateBuf[i] = 0;
    visBuf[i] = codexProps[i].requiresCutaway ? 0 : 1;
    phaseBuf[i] = (i * 0.61803398875) % 1;
  }

  const stateAttr = new THREE.InstancedBufferAttribute(stateBuf, 1);
  const visAttr = new THREE.InstancedBufferAttribute(visBuf, 1);
  const phaseAttr = new THREE.InstancedBufferAttribute(phaseBuf, 1);
  ringGeom.setAttribute('aState', stateAttr);
  ringGeom.setAttribute('aVis', visAttr);
  ringGeom.setAttribute('aPhase', phaseAttr);

  const uTime = { value: 0 };
  const material = new THREE.ShaderMaterial({
    vertexShader: CODEX_RING_VERT,
    fragmentShader: CODEX_RING_FRAG,
    uniforms: { uTime },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  material.customProgramCacheKey = () => 'cp-codex-ring-v2';

  const mesh = new THREE.InstancedMesh(ringGeom, material, capacity);
  mesh.name = 'CP_Codex_Rings';
  mesh.count = count;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  mesh.renderOrder = 11;
  mesh.visible = count > 0;

  const scratchMat = new THREE.Matrix4();
  for (let i = 0; i < count; i += 1) {
    const prop = codexProps[i];
    const [tx, ty, tz] = prop.threePos;
    const ringY = CODEX_RING_Y[prop.id] ?? ty + 0.04;
    scratchMat.makeTranslation(tx, ringY, tz);
    mesh.setMatrixAt(i, scratchMat);
  }
  mesh.instanceMatrix.needsUpdate = true;

  return { mesh, material, uTime, stateBuf, visBuf, stateAttr, visAttr };
}

interface FireworksBundle {
  points: THREE.Points;
  material: THREE.ShaderMaterial;
  uBurstAge: { value: number };
}

function buildFireworksPoints(isMobile: boolean): FireworksBundle {
  const totalCount = isMobile ? FIREWORKS_MOBILE : FIREWORKS_DESKTOP;
  const rng = createRng(20261221);

  const positions = new Float32Array(totalCount * 3);
  const velocities = new Float32Array(totalCount * 3);
  const colors = new Float32Array(totalCount * 3);
  const metas = new Float32Array(totalCount * 4);
  const styles = new Float32Array(totalCount * 4);

  const cPrimary = new THREE.Color();
  const cAccent = new THREE.Color();
  const cTip = new THREE.Color();
  const cCoral = new THREE.Color('#FB7185');
  const cScratch = new THREE.Color();

  const trailLags = [0.0, 0.045, 0.105, 0.18] as const;
  const trailLen = trailLags.length;
  let cursor = 0;

  for (let s = 0; s < FIREWORKS_SHELLS.length; s += 1) {
    const shell = FIREWORKS_SHELLS[s];
    const remaining = totalCount - cursor;
    const budget =
      s < FIREWORKS_SHELLS.length - 1
        ? Math.min(remaining, Math.floor(totalCount * shell.share))
        : remaining;

    cPrimary.set(shell.primaryHex);
    cAccent.set(shell.accentHex);
    cTip.set(shell.tipHex);

    // 1. Rising launch comet + sparkling tail
    const cometCount = Math.min(10, Math.max(4, Math.floor(budget * 0.05)));
    for (let c = 0; c < cometCount && cursor < totalCount; c += 1) {
      const i3 = cursor * 3;
      const i4 = cursor * 4;
      const lag = (c / cometCount) * 0.22;
      positions[i3] = shell.origin[0];
      positions[i3 + 1] = shell.origin[1];
      positions[i3 + 2] = shell.origin[2];
      colors[i3] = cAccent.r;
      colors[i3 + 1] = cAccent.g;
      colors[i3 + 2] = cAccent.b;
      metas[i4] = shell.burstTime;
      metas[i4 + 1] = shell.lifeDur;
      metas[i4 + 2] = lag;
      metas[i4 + 3] = rng();
      styles[i4] = 225;
      styles[i4 + 1] = shell.dragK;
      styles[i4 + 2] = -1.0; // rising comet marker
      styles[i4 + 3] = shell.gravity;
      cursor += 1;
    }

    // 2. Spherical starburst stars with curved 4-bead willow trails
    const burstBudget = Math.max(0, budget - cometCount);
    const rayCount = Math.max(1, Math.floor(burstBudget / trailLen));
    const shellEnd = Math.min(totalCount, cursor + burstBudget);

    for (let r = 0; r < rayCount && cursor < shellEnd; r += 1) {
      const yUnit = 1 - ((r + 0.5) / rayCount) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - yUnit * yUnit));
      const theta = r * GOLDEN_ANGLE + s * 1.37;

      const jx = (rng() - 0.5) * 0.16;
      const jy = (rng() - 0.5) * 0.16;
      const jz = (rng() - 0.5) * 0.16;
      let dx = Math.cos(theta) * radiusAtY + jx;
      let dy = yUnit + jy;
      let dz = Math.sin(theta) * radiusAtY + jz;
      const invLen = 1 / Math.max(0.001, Math.hypot(dx, dy, dz));
      dx *= invLen;
      dy *= invLen;
      dz *= invLen;

      const isInner = r % 5 === 0;
      const isCrownCoral = s === 4 && r % 7 === 0;
      const speedMul = isInner ? 0.52 + rng() * 0.16 : 0.86 + rng() * 0.28;
      const spd = shell.speed * speedMul;
      const vx = dx * spd;
      const vy = dy * spd + (isInner ? 0.4 : 0.9);
      const vz = dz * spd;

      const raySeed = rng();
      const rayLife = shell.lifeDur * (isInner ? 0.78 : 0.9 + rng() * 0.1);
      const rayDrag = shell.dragK * (isInner ? 1.15 : 0.92 + rng() * 0.16);
      const rayGrav = shell.gravity * (0.9 + rng() * 0.22);

      if (isCrownCoral) {
        cScratch.copy(cCoral);
      } else if (isInner) {
        cScratch.copy(cAccent);
      } else if (r % 3 === 0) {
        cScratch.copy(cTip);
      } else {
        cScratch.copy(cPrimary);
      }

      const sizeJitter = 0.88 + rng() * 0.26;
      for (let b = 0; b < trailLen && cursor < shellEnd; b += 1) {
        const i3 = cursor * 3;
        const i4 = cursor * 4;
        positions[i3] = shell.origin[0];
        positions[i3 + 1] = shell.origin[1];
        positions[i3 + 2] = shell.origin[2];
        velocities[i3] = vx;
        velocities[i3 + 1] = vy;
        velocities[i3 + 2] = vz;
        colors[i3] = cScratch.r;
        colors[i3 + 1] = cScratch.g;
        colors[i3 + 2] = cScratch.b;
        metas[i4] = shell.burstTime;
        metas[i4 + 1] = rayLife;
        metas[i4 + 2] = trailLags[b];
        metas[i4 + 3] = raySeed;
        styles[i4] = (b === 0 ? 255 : 175 - b * 24) * sizeJitter;
        styles[i4 + 1] = rayDrag;
        styles[i4 + 2] = b === 0 ? 1.0 : Math.max(0.25, 0.72 - b * 0.18);
        styles[i4 + 3] = rayGrav;
        cursor += 1;
      }
    }

    // 3. Any remainder slots become delicate inner champagne sparkle pearls
    while (cursor < shellEnd) {
      const i3 = cursor * 3;
      const i4 = cursor * 4;
      const ang = rng() * TAU;
      const elev = (rng() * 2 - 1) * 0.8;
      const spd = shell.speed * (0.35 + rng() * 0.35);
      positions[i3] = shell.origin[0];
      positions[i3 + 1] = shell.origin[1];
      positions[i3 + 2] = shell.origin[2];
      velocities[i3] = Math.cos(ang) * Math.sqrt(1 - elev * elev) * spd;
      velocities[i3 + 1] = elev * spd + 0.5;
      velocities[i3 + 2] = Math.sin(ang) * Math.sqrt(1 - elev * elev) * spd;
      colors[i3] = cAccent.r;
      colors[i3 + 1] = cAccent.g;
      colors[i3 + 2] = cAccent.b;
      metas[i4] = shell.burstTime;
      metas[i4 + 1] = shell.lifeDur * 0.75;
      metas[i4 + 2] = 0.0;
      metas[i4 + 3] = rng();
      styles[i4] = 210;
      styles[i4 + 1] = shell.dragK * 1.1;
      styles[i4 + 2] = 0.9;
      styles[i4 + 3] = shell.gravity * 0.85;
      cursor += 1;
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('aVelocity', new THREE.BufferAttribute(velocities, 3));
  geom.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geom.setAttribute('aMeta', new THREE.BufferAttribute(metas, 4));
  geom.setAttribute('aStyle', new THREE.BufferAttribute(styles, 4));

  const rawDpr =
    typeof window !== 'undefined' && Number.isFinite(window.devicePixelRatio)
      ? Math.max(1, window.devicePixelRatio)
      : 1;
  const uBurstAge = { value: -1.0 };
  const uPixelRatio = { value: Math.min(rawDpr, isMobile ? 1.5 : 2.0) };

  const material = new THREE.ShaderMaterial({
    vertexShader: FIREWORKS_VERT,
    fragmentShader: FIREWORKS_FRAG,
    uniforms: { uBurstAge, uPixelRatio },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  material.customProgramCacheKey = () => 'cp-fireworks-v2';

  const points = new THREE.Points(geom, material);
  points.name = 'CP_Fireworks';
  points.visible = true; // Pre-warmed at boot (uBurstAge = -1.0 clips off-screen)
  points.castShadow = false;
  points.receiveShadow = false;
  points.frustumCulled = false;
  points.renderOrder = 14;

  return { points, material, uBurstAge };
}

type PropRestoreKind =
  | 'rot_z'
  | 'rot_y'
  | 'rot_xy'
  | 'pos_x'
  | 'espresso'
  | 'omikuji'
  | 'scale';

interface PropMotionSlot {
  id: string;
  obj: THREE.Object3D | null;
  restoreKind: PropRestoreKind;
  duration: number;
  active: boolean;
  age: number;
  px: number;
  py: number;
  pz: number;
  rx: number;
  ry: number;
  rz: number;
  sx: number;
  sy: number;
  sz: number;
}

function getPropMotionMeta(id: string): { duration: number; restoreKind: PropRestoreKind } {
  switch (id) {
    case 'star_ferry_bell':
      return { duration: 2.6, restoreKind: 'rot_z' };
    case 'plaza_compass':
      return { duration: 2.3, restoreKind: 'rot_y' };
    case 'otp_camera':
      return { duration: 2.1, restoreKind: 'rot_xy' };
    case 'workout_guitar':
      return { duration: 1.6, restoreKind: 'rot_z' };
    case 'workout_rower':
      return { duration: 2.7, restoreKind: 'pos_x' };
    case 'pills_sundial':
      return { duration: 2.2, restoreKind: 'rot_y' };
    case 'pills_mortar':
      return { duration: 2.0, restoreKind: 'rot_y' };
    case 'ielts_telescope':
      return { duration: 2.6, restoreKind: 'rot_y' };
    case 'hq_espresso':
      return { duration: 1.7, restoreKind: 'espresso' };
    case 'jp_omikuji':
      return { duration: 1.35, restoreKind: 'omikuji' };
    case 'harbor_skiff':
      return { duration: 1.4, restoreKind: 'scale' };
    case 'ielts_armillary':
      return { duration: 1.5, restoreKind: 'scale' };
    case 'hq_monitors':
      return { duration: 0.95, restoreKind: 'scale' };
    case 'otp_gantry':
      return { duration: 1.0, restoreKind: 'scale' };
    default:
      return { duration: 1.1, restoreKind: 'scale' };
  }
}

function syncStaticMatrix(obj: THREE.Object3D): void {
  if (!obj.matrixAutoUpdate) {
    obj.updateMatrix();
  }
}

function restorePropSlot(slot: PropMotionSlot): void {
  const obj = slot.obj;
  if (!obj) return;
  switch (slot.restoreKind) {
    case 'rot_z':
      obj.rotation.z = slot.rz;
      break;
    case 'rot_y':
      obj.rotation.y = slot.ry;
      break;
    case 'rot_xy':
      obj.rotation.x = slot.rx;
      obj.rotation.y = slot.ry;
      break;
    case 'pos_x':
      obj.position.x = slot.px;
      break;
    case 'espresso':
      obj.position.y = slot.py;
      obj.rotation.z = slot.rz;
      break;
    case 'omikuji':
      obj.position.y = slot.py;
      obj.rotation.x = slot.rx;
      obj.rotation.z = slot.rz;
      break;
    case 'scale':
      obj.scale.set(slot.sx, slot.sy, slot.sz);
      break;
  }
  syncStaticMatrix(obj);
}

function applyPropMotion(slot: PropMotionSlot): void {
  const obj = slot.obj;
  if (!obj) return;

  const t = slot.age;
  const u = clamp01(t / slot.duration);
  const env = smoothstep(0, 0.08, u) * (1 - smoothstep(0.88, 1, u));

  switch (slot.id) {
    case 'star_ferry_bell': {
      // Ringing swing tip_z (±0.45 rad damped oscillation)
      const swing = 0.45 * Math.sin(t * 11.5) * Math.exp(-t * 1.45) * (1 - smoothstep(0.9, 1, u));
      obj.rotation.z = slot.rz + swing;
      break;
    }
    case 'plaza_compass': {
      // Crisp 2-turn spin (+4π) settling cleanly back to magnetic North
      const spin = TAU * 2 * easeOutQuart(u);
      const settle =
        0.16 *
        Math.sin(u * Math.PI * 5) *
        Math.exp(-u * 4.0) *
        smoothstep(0.45, 0.72, u) *
        (1 - smoothstep(0.9, 1, u));
      obj.rotation.y = slot.ry + spin + settle;
      break;
    }
    case 'otp_camera': {
      // Subtle viewfinder pan sweep (swing_y) + brief shutter micro-recoil
      let yaw = 0;
      if (u < 0.34) {
        yaw = -0.22 * easeInOutCubic(u / 0.34);
      } else if (u < 0.5) {
        yaw = -0.22;
      } else if (u < 0.78) {
        yaw = -0.22 + 0.38 * easeInOutCubic((u - 0.5) / 0.28);
      } else {
        yaw = 0.16 * (1 - easeInOutCubic((u - 0.78) / 0.22));
      }
      const shutter = Math.exp(-Math.pow((u - 0.42) / 0.05, 2)) * -0.025;
      obj.rotation.x = slot.rx + shutter;
      obj.rotation.y = slot.ry + yaw;
      break;
    }
    case 'workout_guitar': {
      // Acoustic strum rock (tip_z damped resonant body vibration)
      const strum =
        (0.095 * Math.sin(t * 16.0) * Math.exp(-t * 2.5) +
          0.03 * Math.sin(t * 6.5) * Math.exp(-t * 1.8)) *
        (1 - smoothstep(0.88, 1, u));
      obj.rotation.z = slot.rz + strum;
      break;
    }
    case 'workout_rower': {
      // Smooth rowing strokes (slide_x ±0.28m, 3 crisp catch-drive-recovery strokes)
      const phase = u * Math.PI * 6;
      const stroke = Math.sin(phase - 0.32 * Math.sin(phase)) * 0.28 * env;
      obj.position.x = slot.px + stroke;
      break;
    }
    case 'pills_sundial': {
      // Solar shadow rotation (smooth 360° brass dial sweep)
      obj.rotation.y = slot.ry + TAU * easeInOutCubic(u);
      break;
    }
    case 'pills_mortar': {
      // Pestle circular grind (2 smooth orbits inside symmetric basalt mortar)
      obj.rotation.y = slot.ry + TAU * 2 * easeInOutSine(u);
      break;
    }
    case 'ielts_telescope': {
      // Stargazing azimuth pan (swing_y ±0.42 rad sweep across harbor & return)
      let yaw = 0;
      if (u < 0.32) {
        yaw = 0.42 * easeInOutCubic(u / 0.32);
      } else if (u < 0.72) {
        yaw = 0.42 - 0.84 * easeInOutCubic((u - 0.32) / 0.4);
      } else {
        yaw = -0.42 * (1 - easeInOutCubic((u - 0.72) / 0.28));
      }
      obj.rotation.y = slot.ry + yaw;
      break;
    }
    case 'hq_espresso': {
      // Gentle carafe lift (+0.032m) and pour tilt (+0.24 rad) returning smoothly
      const pour = Math.sin(u * Math.PI);
      const lift = Math.pow(pour, 0.85) * 0.032;
      const tilt = Math.pow(pour, 1.15) * 0.24;
      obj.position.y = slot.py + lift;
      obj.rotation.z = slot.rz + tilt;
      break;
    }
    case 'jp_omikuji': {
      // Cedar omikuji fortune-box rattle + subtle celebratory hop
      const decay = Math.exp(-t * 3.1) * (1 - smoothstep(0.86, 1, u));
      obj.position.y = slot.py + Math.sin(u * Math.PI) * 0.042 * Math.exp(-t * 1.2);
      obj.rotation.z = slot.rz + Math.sin(t * 24.0) * 0.22 * decay;
      obj.rotation.x = slot.rx + Math.cos(t * 20.5) * 0.1 * decay;
      break;
    }
    default: {
      // Subtle harmonic bounce/scale pulse (orthogonal to landmarkAnim.ts & liveScreens.ts)
      const amp =
        slot.id === 'ielts_armillary'
          ? 0.075
          : slot.id === 'jp_shishi'
            ? 0.065
            : slot.id === 'harbor_skiff' || slot.id === 'hq_vinyl'
              ? 0.055
              : 0.045;
      const freq = slot.id === 'ielts_armillary' ? 6.8 : slot.id === 'harbor_skiff' ? 7.5 : 10.5;
      const pulse = 1 + amp * Math.sin(t * freq) * Math.exp(-t * 2.6) * (1 - smoothstep(0.86, 1, u));
      obj.scale.set(slot.sx * pulse, slot.sy * pulse, slot.sz * pulse);
      break;
    }
  }

  syncStaticMatrix(obj);
}

function resolvePropObject(
  scene: THREE.Scene,
  world: LoadedIslandWorld,
  nodeName: string,
): THREE.Object3D | null {
  return (
    world.pivots.get(nodeName) ??
    world.root.getObjectByName(nodeName) ??
    scene.getObjectByName(nodeName) ??
    null
  );
}

export function createCodexSystem(
  scene: THREE.Scene,
  world: LoadedIslandWorld,
  contract: WorldContract,
  isMobile: boolean,
): CodexSystemController {
  const codexProps: readonly CodexPropSpec[] = contract.codexProps ?? [];
  const rings = buildCodexRings(codexProps);
  const fireworks = buildFireworksPoints(isMobile);

  scene.add(rings.mesh);
  scene.add(fireworks.points);

  const propSlots: PropMotionSlot[] = [];
  const propSlotById = new Map<string, PropMotionSlot>();

  for (let i = 0; i < codexProps.length; i += 1) {
    const prop = codexProps[i];
    const obj = resolvePropObject(scene, world, prop.nodeName);
    const meta = getPropMotionMeta(prop.id);
    const slot: PropMotionSlot = {
      id: prop.id,
      obj,
      restoreKind: meta.restoreKind,
      duration: meta.duration,
      active: false,
      age: 0,
      px: obj ? obj.position.x : 0,
      py: obj ? obj.position.y : 0,
      pz: obj ? obj.position.z : 0,
      rx: obj ? obj.rotation.x : 0,
      ry: obj ? obj.rotation.y : 0,
      rz: obj ? obj.rotation.z : 0,
      sx: obj ? obj.scale.x : 1,
      sy: obj ? obj.scale.y : 1,
      sz: obj ? obj.scale.z : 1,
    };
    propSlots.push(slot);
    propSlotById.set(prop.id, slot);
  }

  let fireworksActive = false;
  let fireworksAge = -1;
  let disposed = false;

  function update(
    dt: number,
    elapsed: number,
    discoveredIds: ReadonlySet<string>,
    activeCodexId: string | null,
    cutawayProgress: number,
  ): void {
    if (disposed) return;

    const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.05) : 0;
    const safeCutaway = clamp01(Number.isFinite(cutawayProgress) ? cutawayProgress : 0);
    rings.uTime.value = Number.isFinite(elapsed) ? elapsed : 0;

    let stateDirty = false;
    let visDirty = false;
    for (let i = 0; i < codexProps.length; i += 1) {
      const prop = codexProps[i];
      const nextState = activeCodexId === prop.id ? 2 : discoveredIds.has(prop.id) ? 1 : 0;
      const nextVis = prop.requiresCutaway ? smoothstep(0.35, 0.72, safeCutaway) : 1;

      if (Math.abs(rings.stateBuf[i] - nextState) > 1e-4) {
        rings.stateBuf[i] = nextState;
        stateDirty = true;
      }
      if (Math.abs(rings.visBuf[i] - nextVis) > 1e-4) {
        rings.visBuf[i] = nextVis;
        visDirty = true;
      }
    }
    if (stateDirty) rings.stateAttr.needsUpdate = true;
    if (visDirty) rings.visAttr.needsUpdate = true;

    for (let i = 0; i < propSlots.length; i += 1) {
      const slot = propSlots[i];
      if (!slot.active || !slot.obj) continue;
      slot.age += safeDt;
      if (slot.age >= slot.duration) {
        slot.active = false;
        slot.age = 0;
        restorePropSlot(slot);
      } else {
        applyPropMotion(slot);
      }
    }

    if (fireworksActive) {
      fireworksAge += safeDt;
      if (fireworksAge >= FIREWORKS_DURATION) {
        fireworksActive = false;
        fireworksAge = -1;
        fireworks.uBurstAge.value = -1;
      } else {
        fireworks.uBurstAge.value = fireworksAge;
      }
    }
  }

  function triggerPropMotion(codexId: string): void {
    if (disposed) return;
    const slot = propSlotById.get(codexId);
    if (!slot || !slot.obj) return;
    slot.active = true;
    slot.age = 0;
    applyPropMotion(slot);
  }

  function launchFireworks(): void {
    if (disposed) return;
    fireworksActive = true;
    fireworksAge = 0;
    fireworks.uBurstAge.value = 0;
  }

  function isFireworksActive(): boolean {
    return fireworksActive;
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    fireworksActive = false;
    fireworksAge = -1;
    fireworks.uBurstAge.value = -1;

    for (let i = 0; i < propSlots.length; i += 1) {
      const slot = propSlots[i];
      if (slot.active) {
        slot.active = false;
        restorePropSlot(slot);
      }
    }

    rings.mesh.removeFromParent();
    rings.mesh.geometry.dispose();
    rings.material.dispose();

    fireworks.points.removeFromParent();
    fireworks.points.geometry.dispose();
    fireworks.material.dispose();

    propSlotById.clear();
    propSlots.length = 0;
  }

  return {
    update,
    triggerPropMotion,
    launchFireworks,
    isFireworksActive,
    dispose,
  };
}
