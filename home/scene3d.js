// /home/ — Demand-Driven 3D Architectural Desk Specimen Stage Controller
// Three.js r186 · Zero idle rAF burn · Critically-damped physics · Clamped camera orbit
// Strictly conforms to Wave 2 Shared Interface Contract (#122)

import * as THREE from 'three';
import {
  SPECIMEN_IDS,
  createSurfaceMaps,
  createMaterialLibrary,
  createSpecimens,
  disposeGroup,
} from './scene3d-objects.js';

// ==================== CRITICALLY-DAMPED SPRING CONSTANTS (zeta = 1.000) ====================
const SWITCH_STIFFNESS = 441;       // c = 42, wn = 21 -> t98 = 278ms, t99 = 316ms, <1e-4 @ 617ms
const DRAG_FOLLOW_STIFFNESS = 2500; // c = 100, wn = 50 -> 40ms ramp lag, crisp dial coupling
const DRAG_RETURN_STIFFNESS = 361;  // c = 38, wn = 19 -> t98 = 307ms, <1e-4 @ 750ms from 32 deg
const DRAG_RETURN_OMEGA = Math.sqrt(DRAG_RETURN_STIFFNESS);
const THEME_STIFFNESS = 400;        // c = 40, wn = 20 -> t98 = 292ms (synced to 280ms icon swap)

const EPS_POS = 1e-4;
const EPS_VEL = 1e-4;
const SETTLE_CEILING_MS = 780;      // Hard wake-lease cap (< 800ms active-to-sleep guarantee)

// ==================== SPECIMEN POSE & CAMERA ORBIT BOUNDS ====================
const SETTLE_Y_IMPULSE = 0.12;
const SETTLE_SCALE_START = 0.95;
const SWITCH_YAW_IMPULSE = THREE.MathUtils.degToRad(7); // <= 8 deg
const MAX_YAW_RAD = THREE.MathUtils.degToRad(32);       // +/- 32 deg
const MAX_PITCH_RAD = THREE.MathUtils.degToRad(14);     // +/- 14 deg
const MIN_POLAR_RAD = THREE.MathUtils.degToRad(45);     // max 45 deg elevation
const MAX_POLAR_RAD = THREE.MathUtils.degToRad(78);     // min 12 deg above y = 0 floor
const BASE_ELEVATION_RAD = THREE.MathUtils.degToRad(25);
const BASE_POLAR_RAD = Math.PI * 0.5 - BASE_ELEVATION_RAD;
const BASE_AZIMUTH_RAD = 0;
const CAMERA_FOV = 28;

const TOUCH_SLOP_PX = 6;
const YAW_SENSITIVITY_RAD = THREE.MathUtils.degToRad(95);
const PITCH_SENSITIVITY_RAD = THREE.MathUtils.degToRad(45);
const TOUCH_PITCH_SCALE = 0.25;

// ==================== SPRING & MATH UTILITIES ====================
function createSpring(initial = 0) {
  return { value: initial, target: initial, velocity: 0 };
}

/**
 * Exact closed-form critically-damped harmonic integrator (c = 2 * sqrt(k), zeta = 1.0).
 * Unconditionally stable at any dt (20-240Hz) with mathematically zero overshoot.
 */
function stepCriticallyDamped(spring, stiffness, dt) {
  const w = Math.sqrt(stiffness);
  const e = spring.value - spring.target;
  const exp = Math.exp(-w * dt);
  const c2 = spring.velocity + w * e;
  spring.value = spring.target + exp * (e + c2 * dt);
  spring.velocity = exp * (spring.velocity - c2 * w * dt);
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

function softClamp(raw, limit) {
  return THREE.MathUtils.clamp(limit * Math.tanh(raw / limit), -limit, limit);
}

/**
 * Analytically prevents zero-crossing overshoot on drag release for any flick speed:
 * e(t) never crosses 0 for t > 0 iff e0 * (v0 + omega * e0) >= 0.
 */
function clampReleaseVelocity(spring, omega) {
  spring.velocity *= 0.25;
  const e = spring.value - spring.target;
  if (e * (spring.velocity + omega * e) < 0) {
    spring.velocity = -0.8 * omega * e;
  }
}

function normalizeFootprint(fp) {
  if (Array.isArray(fp) && fp.length >= 2) {
    return [Number(fp[0]) || 0.88, Number(fp[1]) || 0.72];
  }
  if (fp && typeof fp === 'object') {
    return [Number(fp.x) || 0.88, Number(fp.y ?? fp.z) || 0.72];
  }
  return [0.88, 0.72];
}

// ==================== PROCEDURAL PMREM SOFTBOX STUDIO (#117) ====================
function createSoftboxDiffuserMap() {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, size, size);
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 31);
    g.addColorStop(0.0, 'rgb(255,255,255)');
    g.addColorStop(0.4, 'rgb(230,230,230)');
    g.addColorStop(0.75, 'rgb(90,90,90)');
    g.addColorStop(0.98, 'rgb(0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function bakeStudioEnvironment(renderer) {
  const studioScene = new THREE.Scene();
  const diffuserMap = createSoftboxDiffuserMap();
  const tempGeos = [];
  const tempMats = [];

  const trackGeo = (g) => {
    tempGeos.push(g);
    return g;
  };
  const trackMat = (m) => {
    tempMats.push(m);
    return m;
  };

  // Negative-fill matte studio enclosure so aluminum & satin lacquer read with crisp gallery contrast
  const roomGeo = trackGeo(new THREE.BoxGeometry(24, 18, 24));
  const roomMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0x242826).multiplyScalar(0.55),
      side: THREE.BackSide,
    }),
  );
  studioScene.add(new THREE.Mesh(roomGeo, roomMat));

  const addSoftbox = (w, h, pos, target, hex, gain, rotX = null) => {
    const geo = trackGeo(new THREE.PlaneGeometry(w, h));
    const mat = trackMat(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(hex).multiplyScalar(gain),
        alphaMap: diffuserMap,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    if (rotX !== null) {
      mesh.rotation.x = rotX;
    } else if (target) {
      mesh.lookAt(target[0], target[1], target[2]);
    }
    studioScene.add(mesh);
  };

  addSoftbox(14, 12, [0, 8.9, 0.5], null, 0xfffbf2, 9.0, Math.PI * 0.5);       // Overhead main softbox
  addSoftbox(9, 9, [-11.8, 3.2, 5.5], [0, 0, 0], 0xfff5e6, 14.0);              // Key left-front softbox
  addSoftbox(7, 10, [11.8, 2.5, 3.0], [0, 0, 0], 0xe8f0ed, 5.0);               // Cool fill right strip
  addSoftbox(6, 11, [6.0, 3.6, -11.8], [0, 0, 0], 0xdcf0e6, 12.0);             // Back-right rim strip
  addSoftbox(20, 20, [0, -8.9, 0], null, 0x7c7a74, 1.2, -Math.PI * 0.5);       // Warm stone floor bounce

  const pmrem = new THREE.PMREMGenerator(renderer);
  let envRT = null;
  try {
    envRT = pmrem.fromScene(studioScene, 0.04);
  } finally {
    pmrem.dispose();
    diffuserMap.dispose();
    for (const g of tempGeos) g.dispose();
    for (const m of tempMats) m.dispose();
    studioScene.clear();
  }
  return envRT;
}

// ==================== 2-LAYER SEAMLESS PAPER SHADOW FLOOR (#112 + #117) ====================
function createShadowFloor(isDarkInit) {
  const uViewportSize = { value: new THREE.Vector2(684, 320) };

  // Layer A: Directional PCF cast shadow with radial + viewport-border alpha feather
  const castGeo = new THREE.PlaneGeometry(3.6, 3.6);
  const castMat = new THREE.ShadowMaterial({
    color: isDarkInit ? 0x080c0a : 0x161b18,
    opacity: isDarkInit ? 0.24 : 0.13,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    premultipliedAlpha: false,
  });
  castMat.onBeforeCompile = (shader) => {
    shader.uniforms.uViewportSize = uViewportSize;
    shader.vertexShader =
      'varying vec2 vShadowFadeUv;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvShadowFadeUv = uv;',
      );
    shader.fragmentShader =
      'varying vec2 vShadowFadeUv;\nuniform vec2 uViewportSize;\n' +
      shader.fragmentShader.replace(
        '#include <fog_fragment>',
        `float radialFade = smoothstep(0.80, 0.40, length(vShadowFadeUv * 2.0 - 1.0));
        vec2 edgePx = min(gl_FragCoord.xy, max(uViewportSize - gl_FragCoord.xy, vec2(0.0)));
        float edgeSafe = smoothstep(3.0, 14.0, min(edgePx.x, edgePx.y));
        gl_FragColor.a *= radialFade * edgeSafe;
        #include <fog_fragment>`,
      );
  };
  castMat.customProgramCacheKey = () => 'home-radial-shadow-fade-v1';

  const castMesh = new THREE.Mesh(castGeo, castMat);
  castMesh.rotation.x = -Math.PI * 0.5;
  castMesh.position.y = 0.0005;
  castMesh.receiveShadow = true;
  castMesh.castShadow = false;
  castMesh.renderOrder = 0;
  castMesh.matrixAutoUpdate = false;
  castMesh.updateMatrix();

  // Layer B: Analytical elliptical contact-AO floor with IGN sub-LSB dithering (zero banding/edge)
  const aoUniforms = {
    uColor: { value: new THREE.Color(isDarkInit ? 0x050807 : 0x101714) },
    uOpacity: { value: isDarkInit ? 0.48 : 0.22 },
    uFootprint: { value: new THREE.Vector2(0.86, 0.72) },
    uLift: { value: 0.0 },
    uViewportSize,
  };
  const aoGeo = new THREE.PlaneGeometry(3.0, 3.0);
  const aoMat = new THREE.ShaderMaterial({
    uniforms: aoUniforms,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    premultipliedAlpha: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform vec2 uFootprint;
      uniform float uLift;
      uniform vec2 uViewportSize;
      varying vec2 vUv;

      float ign(vec2 p) {
        return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
      }

      void main() {
        vec2 spread = uFootprint * (1.0 + uLift * 0.28);
        vec2 p = (vUv * 2.0 - 1.0) / max(spread, vec2(0.2));
        float d = length(p);

        float rawD = length(vUv * 2.0 - 1.0);
        float edgeMask = 1.0 - smoothstep(0.56, 0.88, rawD);

        vec2 edgePx = min(gl_FragCoord.xy, max(uViewportSize - gl_FragCoord.xy, vec2(0.0)));
        float edgeSafe = smoothstep(3.0, 14.0, min(edgePx.x, edgePx.y));

        float umbra = exp(-d * d * 9.5) * 0.65;
        float penumbra = exp(-d * d * 2.4) * 0.35;
        float alpha = (umbra + penumbra) * edgeMask * edgeSafe * uOpacity * (1.0 - clamp(uLift, 0.0, 1.0) * 0.45);
        alpha = clamp(alpha + (ign(gl_FragCoord.xy) - 0.5) / 255.0, 0.0, 1.0);
        if (alpha <= 0.001) discard;

        gl_FragColor = vec4(uColor, alpha);
        #include <colorspace_fragment>
      }
    `,
  });

  const aoMesh = new THREE.Mesh(aoGeo, aoMat);
  aoMesh.rotation.x = -Math.PI * 0.5;
  aoMesh.position.y = 0.0012;
  aoMesh.receiveShadow = false;
  aoMesh.castShadow = false;
  aoMesh.renderOrder = -1;
  aoMesh.matrixAutoUpdate = false;
  aoMesh.updateMatrix();

  return {
    castMesh,
    castMat,
    aoMesh,
    aoMat,
    aoUniforms,
    uViewportSize,
    dispose() {
      castGeo.dispose();
      castMat.dispose();
      aoGeo.dispose();
      aoMat.dispose();
    },
  };
}

// ==================== PER-SPECIMEN AUTOMATIC BOX3 FRAMING ====================
function measureRotatedBounds(group, heroYaw) {
  const prevVis = group.visible;
  const prevRotY = group.rotation.y;
  group.visible = true;
  group.rotation.y = heroYaw;
  group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(group);
  group.rotation.y = prevRotY;
  group.visible = prevVis;
  group.updateMatrixWorld(true);

  if (box.isEmpty()) {
    return {
      minX: -0.8,
      maxX: 0.8,
      minY: 0,
      maxY: 0.7,
      minZ: -0.55,
      maxZ: 0.55,
    };
  }
  return {
    minX: box.min.x,
    maxX: box.max.x,
    minY: Math.max(0, box.min.y),
    maxY: box.max.y,
    minZ: box.min.z,
    maxZ: box.max.z,
  };
}

function solveCameraFraming(bounds, aspect) {
  const safeAspect = Math.max(1.2, Math.min(4.5, aspect || 2.14));
  const corners = [
    [bounds.minX, bounds.minY, bounds.minZ],
    [bounds.minX, bounds.minY, bounds.maxZ],
    [bounds.minX, bounds.maxY, bounds.minZ],
    [bounds.minX, bounds.maxY, bounds.maxZ],
    [bounds.maxX, bounds.minY, bounds.minZ],
    [bounds.maxX, bounds.minY, bounds.maxZ],
    [bounds.maxX, bounds.maxY, bounds.minZ],
    [bounds.maxX, bounds.maxY, bounds.maxZ],
  ];

  const tanHalf = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV * 0.5));
  const cosElev = Math.cos(BASE_ELEVATION_RAD);
  const sinElev = Math.sin(BASE_ELEVATION_RAD);

  const projectAt = (dist, targetY) => {
    const cy = targetY + dist * sinElev;
    const cz = dist * cosElev;
    const fy = targetY - cy;
    const fz = -cz;
    const fl = Math.hypot(fy, fz);
    const nfy = fy / fl;
    const nfz = fz / fl;
    // Camera right = (1, 0, 0), camera up = right x forward = (0, -nfz, nfy)
    const uy = -nfz;
    const uz = nfy;

    let minNx = Infinity;
    let maxNx = -Infinity;
    let minNy = Infinity;
    let maxNy = -Infinity;
    for (let i = 0; i < 8; i++) {
      const [px, py, pz] = corners[i];
      const dy = py - cy;
      const dz = pz - cz;
      const vz = dy * nfy + dz * nfz;
      if (vz <= 0.05) return { minNx: -9, maxNx: 9, minNy: -9, maxNy: 9 };
      const nx = px / (vz * tanHalf * safeAspect);
      const ny = (dy * uy + dz * uz) / (vz * tanHalf);
      if (nx < minNx) minNx = nx;
      if (nx > maxNx) maxNx = nx;
      if (ny < minNy) minNy = ny;
      if (ny > maxNy) maxNy = ny;
    }
    return { minNx, maxNx, minNy, maxNy };
  };

  let targetY = THREE.MathUtils.clamp((bounds.minY + bounds.maxY) * 0.45, 0.06, 0.56);

  const solveDist = (ty) => {
    let lo = 2.45;
    let hi = 5.8;
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) * 0.5;
      const p = projectAt(mid, ty);
      if (
        Math.max(Math.abs(p.minNx), Math.abs(p.maxNx)) <= 0.68 &&
        p.maxNy <= 0.76 &&
        p.minNy >= -0.70
      ) {
        hi = mid;
      } else {
        lo = mid;
      }
    }
    return hi;
  };

  let dist = solveDist(targetY);
  const p0 = projectAt(dist, targetY);
  const midOffset = (p0.minNy + p0.maxNy) * 0.5 - 0.02;
  targetY = THREE.MathUtils.clamp(targetY + midOffset * dist * tanHalf * 0.85, 0.06, 0.56);
  dist = Math.max(2.88, solveDist(targetY));

  return { dist, targetY };
}

// ==================== MAIN STAGE ENTRYPOINT (#122 CONTRACT) ====================
export async function initHomeSpecimenStage({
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
    Math.min(window.devicePixelRatio || 1, coarseMql.matches || window.innerWidth < 960 ? 1.75 : 2.0);

  const resolveAppId = (candidate) =>
    SPECIMEN_IDS.includes(candidate)
      ? candidate
      : SPECIMEN_IDS.includes(root.dataset.activeApp)
        ? root.dataset.activeApp
        : SPECIMEN_IDS[0];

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
  renderer.toneMappingExposure = isDarkInit ? 0.98 : 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap; // r186 soft PCF (PCFSoftShadowMap deprecated)
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(0x000000, 0);

  const maxAnisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  // ==================== SCENE, CAMERA & STUDIO ENVIRONMENT ====================
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 2.14, 0.1, 30);

  const envRT = bakeStudioEnvironment(renderer);
  const studioEnvTex = envRT ? envRT.texture : null;
  scene.environment = studioEnvTex;
  scene.environmentIntensity = isDarkInit ? 0.58 : 0.85;

  // ==================== DUAL-THEME 4-LIGHT ARCHITECTURAL RIG (#117) ====================
  const THEME_COLORS = {
    hemiSkyL: new THREE.Color(0xfdfbf7),
    hemiSkyD: new THREE.Color(0xb6cfc3),
    hemiGndL: new THREE.Color(0xe2dfd7),
    hemiGndD: new THREE.Color(0x121815),
    keyL: new THREE.Color(0xfff9ee),
    keyD: new THREE.Color(0xedf3ef),
    fillL: new THREE.Color(0xeaeff2),
    fillD: new THREE.Color(0x8caea0),
    rimL: new THREE.Color(0xf2f7f4),
    rimD: new THREE.Color(0xc5e5d6),
    castShadowL: new THREE.Color(0x161b18),
    castShadowD: new THREE.Color(0x080c0a),
    aoShadowL: new THREE.Color(0x101714),
    aoShadowD: new THREE.Color(0x050807),
  };

  const hemiLight = new THREE.HemisphereLight(
    isDarkInit ? 0xb6cfc3 : 0xfdfbf7,
    isDarkInit ? 0x121815 : 0xe2dfd7,
    isDarkInit ? 0.46 : 0.78,
  );
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(
    isDarkInit ? 0xedf3ef : 0xfff9ee,
    isDarkInit ? 1.95 : 2.25,
  );
  keyLight.position.set(-3.2, 5.4, 3.8);
  keyLight.target.position.set(0, 0.3, 0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -1.9;
  keyLight.shadow.camera.right = 1.9;
  keyLight.shadow.camera.top = 1.9;
  keyLight.shadow.camera.bottom = -1.9;
  keyLight.shadow.camera.near = 1.5;
  keyLight.shadow.camera.far = 14.0;
  keyLight.shadow.radius = 3.2;
  keyLight.shadow.bias = -0.0002;
  keyLight.shadow.normalBias = 0.015;
  keyLight.shadow.intensity = 1.0;
  scene.add(keyLight, keyLight.target);

  const fillLight = new THREE.DirectionalLight(
    isDarkInit ? 0x8caea0 : 0xeaeff2,
    isDarkInit ? 0.48 : 0.62,
  );
  fillLight.position.set(4.2, 2.2, 3.0);
  fillLight.target.position.set(0, 0.3, 0);
  scene.add(fillLight, fillLight.target);

  const rimLight = new THREE.DirectionalLight(
    isDarkInit ? 0xc5e5d6 : 0xf2f7f4,
    isDarkInit ? 1.25 : 0.85,
  );
  rimLight.position.set(2.6, 3.4, -4.4);
  rimLight.target.position.set(0, 0.4, 0);
  scene.add(rimLight, rimLight.target);

  // ==================== MATERIALS, SPECIMENS & SHADOW FLOOR ====================
  const surfaceMaps = createSurfaceMaps(maxAnisotropy);
  const { paperTex, metalTex } = surfaceMaps;
  const matLib = createMaterialLibrary({
    studioEnvTex,
    paperTex,
    metalTex,
    isDark: isDarkInit,
  });
  const { materials, sharedMaterialSet, updateTheme: updateMaterialTheme } = matLib;

  const specimenBundle = createSpecimens(materials, { studioEnvTex, maxAnisotropy });
  const { groupsById, ownedTextures = [] } = specimenBundle;

  const shadowFloor = createShadowFloor(isDarkInit);
  scene.add(shadowFloor.aoMesh, shadowFloor.castMesh);

  const specimenRig = new THREE.Group();
  specimenRig.rotation.order = 'YXZ';
  scene.add(specimenRig);

  const boundsById = Object.create(null);
  const heroYawById = Object.create(null);
  const footprintById = Object.create(null);
  const framingById = Object.create(null);

  for (const id of SPECIMEN_IDS) {
    const group = groupsById[id];
    if (!group) continue;
    const heroYaw = Number.isFinite(group.userData?.heroYaw) ? group.userData.heroYaw : 0;
    // Clear pre-applied root yaw so specimenRig.rotation.y is the sole owner of heroYaw (zero double-rotation)
    group.rotation.y = 0;
    group.updateMatrixWorld(true);
    heroYawById[id] = heroYaw;
    footprintById[id] = normalizeFootprint(group.userData?.shadowFootprint);
    boundsById[id] = measureRotatedBounds(group, heroYaw);
    specimenRig.add(group);
  }

  function recomputeAllFramings(aspect) {
    for (const id of SPECIMEN_IDS) {
      if (!boundsById[id]) continue;
      framingById[id] = solveCameraFraming(boundsById[id], aspect);
    }
  }

  // ==================== SPRING STATE (ZERO PER-FRAME HEAP ALLOCS) ====================
  const initHeroYaw = heroYawById[activeApp] ?? 0;
  const settleY = createSpring(0);
  const settleScale = createSpring(1);
  const settleYaw = createSpring(initHeroYaw);
  const dragYaw = createSpring(0);
  const dragPitch = createSpring(0);
  const themeMix = createSpring(isDarkInit ? 1 : 0);
  const camDist = createSpring(3.75);
  const camTargetY = createSpring(0.36);

  const allSprings = [
    settleY,
    settleScale,
    settleYaw,
    dragYaw,
    dragPitch,
    themeMix,
    camDist,
    camTargetY,
  ];

  const lookTarget = new THREE.Vector3(0, 0.36, 0);
  const tempSpherical = new THREE.Spherical();
  const tempOffset = new THREE.Vector3();

  // ==================== LOOP & LIFECYCLE STATE ====================
  const timer = new THREE.Timer();
  timer.connect(document);

  let rafId = 0;
  let resizeRafId = 0;
  let reducedDragRafId = 0;
  let renderCount = 0;
  let isInViewport = true;
  let isDisposed = false;
  let isContextLost = false;
  let isDragging = false;
  let isSwitching = false;
  let dirtyWhilePaused = false;
  let needsShadowUpdate = true;
  let lastImpulseAt = 0;
  let readyAt = 0;
  let lastW = 0;
  let lastH = 0;
  let lastDpr = 0;

  // Pointer drag state
  let activePointerId = null;
  let dragMode = 'idle'; // 'idle' | 'pending' | 'active' | 'ignored'
  let startClientX = 0;
  let startClientY = 0;
  let lastClientX = 0;
  let lastClientY = 0;
  let rawDragYaw = 0;
  let rawDragPitch = 0;

  function applyThemeBlend(tDark) {
    const t = THREE.MathUtils.clamp(tDark, 0, 1);
    hemiLight.color.lerpColors(THEME_COLORS.hemiSkyL, THEME_COLORS.hemiSkyD, t);
    hemiLight.groundColor.lerpColors(THEME_COLORS.hemiGndL, THEME_COLORS.hemiGndD, t);
    hemiLight.intensity = THREE.MathUtils.lerp(0.78, 0.46, t);

    keyLight.color.lerpColors(THEME_COLORS.keyL, THEME_COLORS.keyD, t);
    keyLight.intensity = THREE.MathUtils.lerp(2.25, 1.95, t);

    fillLight.color.lerpColors(THEME_COLORS.fillL, THEME_COLORS.fillD, t);
    fillLight.intensity = THREE.MathUtils.lerp(0.62, 0.48, t);

    rimLight.color.lerpColors(THEME_COLORS.rimL, THEME_COLORS.rimD, t);
    rimLight.intensity = THREE.MathUtils.lerp(0.85, 1.25, t);

    scene.environmentIntensity = THREE.MathUtils.lerp(0.85, 0.58, t);
    renderer.toneMappingExposure = THREE.MathUtils.lerp(1.05, 0.98, t);

    shadowFloor.castMat.color.lerpColors(THEME_COLORS.castShadowL, THEME_COLORS.castShadowD, t);
    shadowFloor.aoUniforms.uColor.value.lerpColors(
      THEME_COLORS.aoShadowL,
      THEME_COLORS.aoShadowD,
      t,
    );

    if (typeof updateMaterialTheme === 'function') {
      updateMaterialTheme(t);
    }
  }

  function applyTransforms() {
    specimenRig.position.y = settleY.value;
    specimenRig.scale.setScalar(settleScale.value);
    specimenRig.rotation.set(0, settleYaw.value, 0);

    const lift = THREE.MathUtils.clamp(settleY.value / SETTLE_Y_IMPULSE, 0, 1);
    const tDark = THREE.MathUtils.clamp(themeMix.value, 0, 1);
    shadowFloor.aoUniforms.uLift.value = lift;
    shadowFloor.aoUniforms.uOpacity.value = THREE.MathUtils.lerp(0.22, 0.48, tDark);
    shadowFloor.castMat.opacity =
      THREE.MathUtils.lerp(0.13, 0.24, tDark) * (1 - lift * 0.4);

    applyThemeBlend(tDark);

    // Camera spherical inspection orbit around specimen's optical center (specimen stays flush at y=0)
    const theta = BASE_AZIMUTH_RAD - dragYaw.value;
    const phi = THREE.MathUtils.clamp(
      BASE_POLAR_RAD - dragPitch.value,
      MIN_POLAR_RAD,
      MAX_POLAR_RAD,
    );
    lookTarget.set(0, camTargetY.value, 0);
    tempSpherical.set(camDist.value, phi, theta);
    tempOffset.setFromSpherical(tempSpherical);
    camera.position.copy(lookTarget).add(tempOffset);
    camera.lookAt(lookTarget);

    // Subtle canvas opacity crossfade on switch (only after initial CSS 180ms reveal completes)
    if (isSwitching && !reducedMql.matches && readyAt > 0 && performance.now() - readyAt > 220) {
      const progress = THREE.MathUtils.clamp(
        (settleScale.value - SETTLE_SCALE_START) / (1 - SETTLE_SCALE_START),
        0,
        1,
      );
      canvas.style.transition = 'none';
      canvas.style.opacity = (0.86 + 0.14 * progress).toFixed(3);
    }
  }

  function clearSwitchOpacityOverride() {
    isSwitching = false;
    canvas.style.opacity = '';
    canvas.style.transition = '';
  }

  function snapAllToTarget() {
    for (let i = 0; i < allSprings.length; i++) {
      snapSpring(allSprings[i]);
    }
    clearSwitchOpacityOverride();
  }

  function sleepLoop() {
    if (rafId !== 0) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (reducedDragRafId !== 0) {
      cancelAnimationFrame(reducedDragRafId);
      reducedDragRafId = 0;
    }
  }

  function renderSingleFrame(updateShadows = false) {
    if (isDisposed || isContextLost || document.hidden || !isInViewport) {
      dirtyWhilePaused = true;
      if (updateShadows) needsShadowUpdate = true;
      return;
    }
    if (updateShadows || needsShadowUpdate) {
      renderer.shadowMap.needsUpdate = true;
      needsShadowUpdate = false;
    }
    renderer.render(scene, camera);
    renderCount += 1;
  }

  function stepSprings(dt) {
    const dragK = isDragging ? DRAG_FOLLOW_STIFFNESS : DRAG_RETURN_STIFFNESS;
    stepCriticallyDamped(settleY, SWITCH_STIFFNESS, dt);
    stepCriticallyDamped(settleScale, SWITCH_STIFFNESS, dt);
    stepCriticallyDamped(settleYaw, SWITCH_STIFFNESS, dt);
    stepCriticallyDamped(camDist, SWITCH_STIFFNESS, dt);
    stepCriticallyDamped(camTargetY, SWITCH_STIFFNESS, dt);
    stepCriticallyDamped(dragYaw, dragK, dt);
    stepCriticallyDamped(dragPitch, dragK, dt);
    stepCriticallyDamped(themeMix, THEME_STIFFNESS, dt);

    const rigMoving =
      !isSpringSettled(settleY) ||
      !isSpringSettled(settleScale) ||
      !isSpringSettled(settleYaw);
    if (rigMoving) needsShadowUpdate = true;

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
    const allConverged = stepSprings(dt);
    const settleExpired = !isDragging && now - lastImpulseAt >= SETTLE_CEILING_MS;

    if (!isDragging && (allConverged || settleExpired)) {
      const wasRigOffset =
        Math.abs(settleY.value) > 1e-6 ||
        Math.abs(settleScale.value - 1) > 1e-6 ||
        Math.abs(settleYaw.value - settleYaw.target) > 1e-6;
      snapAllToTarget();
      applyTransforms();
      renderSingleFrame(wasRigOffset || needsShadowUpdate);
      sleepLoop(); // 0 rAF callbacks immediately upon settle (< 800ms)
      return;
    }

    applyTransforms();
    renderSingleFrame(needsShadowUpdate);
    rafId = requestAnimationFrame(tick);
  }

  function markDirty() {
    if (isDisposed || isContextLost) return;
    if (reducedMql.matches) {
      sleepLoop();
      snapAllToTarget();
      applyTransforms();
      renderSingleFrame(true);
      return;
    }
    lastImpulseAt = performance.now();
    if (document.hidden || !isInViewport) {
      dirtyWhilePaused = true;
      return;
    }
    if (rafId === 0) {
      timer.update(); // Reset timer delta baseline after sleep (prevents Frame-1 dt jump)
      rafId = requestAnimationFrame(tick);
    }
  }

  function setOnlySpecimenVisible(id) {
    for (const key of SPECIMEN_IDS) {
      const g = groupsById[key];
      if (g) g.visible = key === id;
    }
    const [fx, fz] = footprintById[id] || [0.88, 0.72];
    shadowFloor.aoUniforms.uFootprint.value.set(fx, fz);
  }

  function resizeStageImmediate(w = stageEl.clientWidth, h = stageEl.clientHeight) {
    const width = Math.round(w);
    const height = Math.round(h);
    const dpr = getTargetDpr();
    if (width < 8 || height < 8) {
      sleepLoop();
      return false;
    }
    if (width === lastW && height === lastH && dpr === lastDpr) return false;
    lastW = width;
    lastH = height;
    lastDpr = dpr;

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false); // false -> CSS owns layout box (0.000 CLS)
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    shadowFloor.uViewportSize.value.set(width * dpr, height * dpr);

    recomputeAllFramings(camera.aspect);
    const framing = framingById[activeApp];
    if (framing) {
      camDist.target = framing.dist;
      camTargetY.target = framing.targetY;
      if (rafId === 0) {
        snapSpring(camDist);
        snapSpring(camTargetY);
      }
    }
    return true;
  }

  // ==================== APP & THEME STATE HANDLERS ====================
  function setActiveApp(nextId, { direction = 0, immediate = false } = {}) {
    if (isDisposed || isContextLost) return;
    if (!SPECIMEN_IDS.includes(nextId) || !groupsById[nextId]) return;
    if (nextId === activeApp && !immediate) return;

    const prevIndex = SPECIMEN_IDS.indexOf(activeApp);
    const nextIndex = SPECIMEN_IDS.indexOf(nextId);
    const dir = direction !== 0 ? Math.sign(direction) : Math.sign(nextIndex - prevIndex) || 1;

    activeApp = nextId;
    setOnlySpecimenVisible(activeApp);

    const heroYaw = heroYawById[activeApp] ?? 0;
    const framing = framingById[activeApp] || { dist: 3.75, targetY: 0.36 };

    settleY.target = 0;
    settleScale.target = 1;
    settleYaw.target = heroYaw;
    camDist.target = framing.dist;
    camTargetY.target = framing.targetY;
    if (!isDragging) {
      dragYaw.target = 0;
      dragPitch.target = 0;
    }
    needsShadowUpdate = true;

    if (immediate || reducedMql.matches) {
      sleepLoop();
      snapAllToTarget();
      applyTransforms();
      renderSingleFrame(true);
      return;
    }

    settleY.value = SETTLE_Y_IMPULSE;
    settleY.velocity = 0;
    settleScale.value = SETTLE_SCALE_START;
    settleScale.velocity = 0;
    settleYaw.value = heroYaw - dir * SWITCH_YAW_IMPULSE;
    settleYaw.velocity = 0;
    isSwitching = true;
    markDirty();
  }

  function setTheme(nextTheme, { immediate = false } = {}) {
    if (isDisposed || isContextLost) return;
    const normalized = nextTheme === 'dark' ? 'dark' : 'light';
    if (normalized === currentTheme && !immediate) return;

    currentTheme = normalized;
    themeMix.target = normalized === 'dark' ? 1 : 0;

    if (immediate || reducedMql.matches) {
      sleepLoop();
      snapSpring(themeMix);
      applyTransforms();
      renderSingleFrame(false);
      return;
    }
    markDirty();
  }

  // ==================== POINTER DRAG-TO-INSPECT ON stageEl (NEVER canvas!) ====================
  function releaseDrag(snapImmediately = false) {
    if (activePointerId !== null) {
      try {
        if (stageEl.hasPointerCapture(activePointerId)) {
          stageEl.releasePointerCapture(activePointerId);
        }
      } catch {}
    }
    const wasActive = dragMode === 'active' || isDragging;
    activePointerId = null;
    dragMode = 'idle';
    isDragging = false;
    rawDragYaw = 0;
    rawDragPitch = 0;
    delete stageEl.dataset.dragging;

    if (!wasActive) return;

    dragYaw.target = 0;
    dragPitch.target = 0;

    if (snapImmediately || reducedMql.matches) {
      sleepLoop();
      snapSpring(dragYaw);
      snapSpring(dragPitch);
      applyTransforms();
      renderSingleFrame(false);
      return;
    }

    clampReleaseVelocity(dragYaw, DRAG_RETURN_OMEGA);
    clampReleaseVelocity(dragPitch, DRAG_RETURN_OMEGA);
    markDirty();
  }

  stageEl.addEventListener(
    'pointerdown',
    (event) => {
      if (isDisposed || isContextLost) return;
      if (stageEl.dataset.sceneState !== 'ready') return;
      if (event.target instanceof Element && event.target.closest('button, a, [role="toolbar"]')) {
        return;
      }
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (activePointerId !== null) return;

      activePointerId = event.pointerId;
      startClientX = event.clientX;
      startClientY = event.clientY;
      lastClientX = event.clientX;
      lastClientY = event.clientY;

      // Sync raw drag accumulator to current clamped orbit so re-grabbing mid-return is seamless
      rawDragYaw = dragYaw.value;
      rawDragPitch = dragPitch.value;

      if (event.pointerType === 'touch') {
        // Never capture touch on pointerdown: wait for 6px horizontal-vs-vertical slop so vertical scroll never hijacks
        dragMode = 'pending';
      } else {
        dragMode = 'active';
        isDragging = true;
        stageEl.dataset.dragging = 'true';
        try {
          stageEl.setPointerCapture(event.pointerId);
        } catch {}
      }
    },
    { signal },
  );

  stageEl.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerId !== activePointerId) return;
      if (dragMode === 'idle' || dragMode === 'ignored') return;

      const totalDx = event.clientX - startClientX;
      const totalDy = event.clientY - startClientY;

      if (dragMode === 'pending') {
        if (Math.hypot(totalDx, totalDy) < TOUCH_SLOP_PX) return;
        if (Math.abs(totalDy) >= Math.abs(totalDx)) {
          // Vertical swipe wins: yield 100% to native page scroll
          dragMode = 'ignored';
          activePointerId = null;
          return;
        }
        if (Math.abs(totalDx) <= Math.abs(totalDy) * 1.15) return;

        dragMode = 'active';
        isDragging = true;
        stageEl.dataset.dragging = 'true';
        lastClientX = event.clientX;
        lastClientY = event.clientY;
        try {
          stageEl.setPointerCapture(event.pointerId);
        } catch {}
        return;
      }

      const dx = event.clientX - lastClientX;
      const dy = event.clientY - lastClientY;
      lastClientX = event.clientX;
      lastClientY = event.clientY;
      if (dx === 0 && dy === 0) return;

      const stageW = Math.max(stageEl.clientWidth, 160);
      const stageH = Math.max(stageEl.clientHeight, 96);
      const pitchScale = event.pointerType === 'touch' ? TOUCH_PITCH_SCALE : 1;

      rawDragYaw = THREE.MathUtils.clamp(
        rawDragYaw + (dx / stageW) * YAW_SENSITIVITY_RAD,
        -MAX_YAW_RAD * 3,
        MAX_YAW_RAD * 3,
      );
      rawDragPitch = THREE.MathUtils.clamp(
        rawDragPitch + (dy / stageH) * PITCH_SENSITIVITY_RAD * pitchScale,
        -MAX_PITCH_RAD * 3,
        MAX_PITCH_RAD * 3,
      );

      dragYaw.target = softClamp(rawDragYaw, MAX_YAW_RAD);
      dragPitch.target = softClamp(rawDragPitch, MAX_PITCH_RAD);

      if (reducedMql.matches) {
        // Direct 1:1 discrete scrubbing under reduced-motion (0 spring, 0 continuous loop)
        dragYaw.value = dragYaw.target;
        dragYaw.velocity = 0;
        dragPitch.value = dragPitch.target;
        dragPitch.velocity = 0;
        if (reducedDragRafId === 0) {
          reducedDragRafId = requestAnimationFrame(() => {
            reducedDragRafId = 0;
            applyTransforms();
            renderSingleFrame(false);
          });
        }
        return;
      }

      markDirty();
    },
    { signal },
  );

  stageEl.addEventListener(
    'pointerup',
    (event) => {
      if (event.pointerId === activePointerId) releaseDrag(false);
    },
    { signal },
  );

  stageEl.addEventListener(
    'pointercancel',
    (event) => {
      if (event.pointerId === activePointerId) releaseDrag(false);
    },
    { signal },
  );

  stageEl.addEventListener(
    'lostpointercapture',
    (event) => {
      if (event.pointerId === activePointerId) releaseDrag(false);
    },
    { signal },
  );

  // ==================== PRE-COMPILE & RENDER FRAME #1 BEFORE REVEAL ====================
  for (const id of SPECIMEN_IDS) {
    if (groupsById[id]) groupsById[id].visible = true;
  }
  resizeStageImmediate();
  const initFraming = framingById[activeApp] || { dist: 3.75, targetY: 0.36 };
  camDist.value = camDist.target = initFraming.dist;
  camTargetY.value = camTargetY.target = initFraming.targetY;
  applyTransforms();

  if (typeof renderer.compileAsync === 'function') {
    await renderer.compileAsync(scene, camera);
  }

  if (isDisposed || (webglCtx && webglCtx.isContextLost())) {
    dispose({ fromContextLost: true });
    return null;
  }

  // Pull latest live state in case the user hovered or flipped theme during compileAsync
  activeApp = resolveAppId(root.dataset.activeApp || activeApp);
  currentTheme = resolveTheme(root.dataset.theme || currentTheme);
  setOnlySpecimenVisible(activeApp);

  const liveHeroYaw = heroYawById[activeApp] ?? 0;
  const liveFraming = framingById[activeApp] || initFraming;
  settleY.value = settleY.target = 0;
  settleScale.value = settleScale.target = 1;
  settleYaw.value = settleYaw.target = liveHeroYaw;
  camDist.value = camDist.target = liveFraming.dist;
  camTargetY.value = camTargetY.target = liveFraming.targetY;
  themeMix.value = themeMix.target = currentTheme === 'dark' ? 1 : 0;
  snapAllToTarget();
  applyTransforms();

  // Render Frame #1 synchronously while canvas is still opacity: 0 -> 0.000 CLS, 0 blank flash, 0 idle rAF!
  renderSingleFrame(true);
  readyAt = performance.now();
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
      setActiveApp(nextId, {
        direction: detail.direction ?? 0,
        immediate: Boolean(detail.immediate),
      });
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
      if (reducedMql.matches && (rafId !== 0 || isDragging)) {
        releaseDrag(true);
        sleepLoop();
        snapAllToTarget();
        applyTransforms();
        renderSingleFrame(true);
      }
    },
    { signal },
  );

  // Lightweight backup observer so direct dataset mutations also stay in sync (idempotent via dedup)
  const mo = new MutationObserver(() => {
    if (isDisposed || isContextLost) return;
    if (root.dataset.theme === 'light' || root.dataset.theme === 'dark') {
      if (root.dataset.theme !== currentTheme) setTheme(root.dataset.theme);
    }
    if (root.dataset.activeApp && root.dataset.activeApp !== activeApp) {
      setActiveApp(root.dataset.activeApp);
    }
  });
  mo.observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-active-app'] });

  // rAF-coalesced ResizeObserver (uses contentBoxSize -> zero layout thrash, redraws 1 frame if sleeping)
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
        applyTransforms();
        if (rafId === 0) renderSingleFrame(false);
      }
    });
  });
  ro.observe(stageEl);

  // IntersectionObserver + visibilitychange -> immediate 0% CPU/GPU when off-screen or hidden
  const io = new IntersectionObserver(
    (entries) => {
      isInViewport = entries.some((e) => e.isIntersecting);
      if (!isInViewport) {
        releaseDrag(true);
        sleepLoop();
      } else if (dirtyWhilePaused && !document.hidden) {
        dirtyWhilePaused = false;
        applyTransforms();
        renderSingleFrame(needsShadowUpdate);
      }
    },
    { threshold: 0.01 },
  );
  io.observe(stageEl);

  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) {
        releaseDrag(true);
        sleepLoop();
      } else if (dirtyWhilePaused && isInViewport) {
        dirtyWhilePaused = false;
        applyTransforms();
        renderSingleFrame(needsShadowUpdate);
      }
    },
    { signal },
  );

  // ==================== TEARDOWN & WEBGL CONTEXT LOSS SAFETY ====================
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

    clearSwitchOpacityOverride();
    delete stageEl.dataset.dragging;
    stageEl.dataset.sceneState = 'fallback';

    for (const id of SPECIMEN_IDS) {
      const g = groupsById[id];
      if (g) disposeGroup(g, sharedMaterialSet);
    }

    const extraTextures = new Set(ownedTextures);
    if (paperTex) extraTextures.add(paperTex);
    if (metalTex) extraTextures.add(metalTex);
    for (const tex of extraTextures) {
      if (tex && typeof tex.dispose === 'function') tex.dispose();
    }

    if (sharedMaterialSet) {
      for (const mat of sharedMaterialSet) {
        if (mat && typeof mat.dispose === 'function') mat.dispose();
      }
    }

    shadowFloor.dispose();
    if (envRT) envRT.dispose();
    scene.clear();

    renderer.setAnimationLoop(null);
    renderer.dispose();
    // Guard !isContextLost(): calling forceContextLoss() on an already-lost context logs a Chromium warning
    if (!fromContextLost && webglCtx && !webglCtx.isContextLost()) {
      renderer.forceContextLoss();
    }
  }

  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      isContextLost = true;
      isDragging = false;
      delete stageEl.dataset.dragging;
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
      releaseDrag(true);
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
      setActiveApp(resolveAppId(root.dataset.activeApp), { immediate: true });
      renderSingleFrame(true);
    },
    { signal },
  );

  // ==================== WAVE 3 READ-ONLY DIAGNOSTIC HOOK (#115 / #122) ====================
  const getDiagnostics = () => ({
    activeApp,
    theme: currentTheme,
    isSleeping: rafId === 0,
    yawRad: dragYaw.value,
    pitchRad: dragPitch.value,
    targetYawRad: dragYaw.target,
    targetPitchRad: dragPitch.target,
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
    setApp: setActiveApp,
    setTheme,
    dispose,
    getDiagnostics,
  };
}
