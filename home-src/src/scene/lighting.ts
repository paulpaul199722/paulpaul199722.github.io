import * as THREE from 'three';
import type { QualityTier, SharedEnvUniforms } from '../types/world';

export interface IslandLighting {
  readonly sunLight: THREE.DirectionalLight;
  readonly hemiLight: THREE.HemisphereLight;
  readonly hearthLight: THREE.PointLight;
  readonly fog: THREE.FogExp2;
  readonly glowHalos: THREE.InstancedMesh;
  setEmissiveMaterials: (
    materials:
      | Map<string, THREE.MeshStandardMaterial>
      | Iterable<THREE.MeshStandardMaterial>,
  ) => void;
  setBlueprintMix: (mix: number) => void;
  setLightningFlash: (flash: number) => void;
  getEmissiveScale: () => number;
  update: (
    timePhase: number,
    mistWeight: number,
    tier: QualityTier,
    markShadowDirty: () => void,
    blueprintMix?: number,
  ) => void;
  dispose: () => void;
}

export type LightingRig = IslandLighting;

interface DiurnalStop {
  phase: number;
  keyColor: THREE.Color;
  keyIntensity: number;
  elevDeg: number;
  azimDeg: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  hearthIntensity: number;
  fogColor: THREE.Color;
  fogDensity: number;
  envIntensity: number;
  emissiveScale: number;
  haloOpacity: number;
}

const DIURNAL_STOPS: readonly DiurnalStop[] = [
  {
    phase: 0.0, // Midnight (N-NW Moonlight Rim)
    keyColor: new THREE.Color('#7ca3cf'),
    keyIntensity: 0.52,
    elevDeg: 38,
    azimDeg: 215,
    hemiSky: new THREE.Color('#192c4a'),
    hemiGround: new THREE.Color('#09101a'),
    hemiIntensity: 0.11,
    hearthIntensity: 7.4,
    fogColor: new THREE.Color('#0e192a'),
    fogDensity: 0.0086,
    envIntensity: 0.11,
    emissiveScale: 2.75,
    haloOpacity: 0.52,
  },
  {
    phase: 0.165, // Pre-dawn (~03:58 AM, deep nocturnal indigo before sunrise ramp)
    keyColor: new THREE.Color('#80a6d2'),
    keyIntensity: 0.55,
    elevDeg: 28,
    azimDeg: 185,
    hemiSky: new THREE.Color('#1d3252'),
    hemiGround: new THREE.Color('#0b121e'),
    hemiIntensity: 0.12,
    hearthIntensity: 7.0,
    fogColor: new THREE.Color('#132136'),
    fogDensity: 0.0085,
    envIntensity: 0.12,
    emissiveScale: 2.65,
    haloOpacity: 0.5,
  },
  {
    phase: 0.22, // Dawn (East Sunrise)
    keyColor: new THREE.Color('#ffd0a0'),
    keyIntensity: 1.65,
    elevDeg: 14,
    azimDeg: 82,
    hemiSky: new THREE.Color('#d9b59d'),
    hemiGround: new THREE.Color('#2d2524'),
    hemiIntensity: 0.18,
    hearthIntensity: 2.8,
    fogColor: new THREE.Color('#d6a17c'),
    fogDensity: 0.008,
    envIntensity: 0.36,
    emissiveScale: 1.25,
    haloOpacity: 0.22,
  },
  {
    phase: 0.5, // Noon (SE 58° Maquette Daylight)
    keyColor: new THREE.Color('#fff7ea'),
    keyIntensity: 2.22,
    elevDeg: 58,
    azimDeg: 38,
    hemiSky: new THREE.Color('#c8dff5'),
    hemiGround: new THREE.Color('#3c3a36'),
    hemiIntensity: 0.26,
    hearthIntensity: 0.35,
    fogColor: new THREE.Color('#bfd5e6'),
    fogDensity: 0.005,
    envIntensity: 0.58,
    emissiveScale: 0.25,
    haloOpacity: 0.0,
  },
  {
    phase: 0.76, // Golden Hour (W-SW Raking Amber)
    keyColor: new THREE.Color('#ffa659'),
    keyIntensity: 2.25,
    elevDeg: 14,
    azimDeg: 285,
    hemiSky: new THREE.Color('#e3a273'),
    hemiGround: new THREE.Color('#2c211d'),
    hemiIntensity: 0.2,
    hearthIntensity: 3.6,
    fogColor: new THREE.Color('#dc8e56'),
    fogDensity: 0.0072,
    envIntensity: 0.42,
    emissiveScale: 1.55,
    haloOpacity: 0.28,
  },
  {
    phase: 0.86, // Signature Twilight Blue Hour (NW Rim vs 2450K Molten Gold)
    keyColor: new THREE.Color('#7ca3d4'),
    keyIntensity: 0.68,
    elevDeg: 20,
    azimDeg: 235,
    hemiSky: new THREE.Color('#2a456b'),
    hemiGround: new THREE.Color('#111620'),
    hemiIntensity: 0.14,
    hearthIntensity: 6.2,
    fogColor: new THREE.Color('#233a59'),
    fogDensity: 0.008,
    envIntensity: 0.18,
    emissiveScale: 2.38,
    haloOpacity: 0.46,
  },
];

interface HaloAnchor {
  pos: [number, number, number];
  scale: number;
  hex: number;
}

const HALO_ANCHORS: readonly HaloAnchor[] = [
  { pos: [-1.94, 3.29, 0.35], scale: 1.55, hex: 0xffb969 }, // HQ Hearth
  { pos: [0.4, 4.35, 0.15], scale: 1.9, hex: 0xffb969 }, // HQ Interior Coves
  { pos: [2.2, 6.11, -0.8], scale: 0.9, hex: 0x34d399 }, // HQ Beacon Tip
  { pos: [-7.81, 2.8, -1.25], scale: 1.85, hex: 0xffb969 }, // JP Onsen Shoji
  { pos: [-7.6, 2.35, 0.28], scale: 1.05, hex: 0xffb969 }, // JP Toro Lanterns
  { pos: [-3.8, 6.1, -6.4], scale: 1.75, hex: 0xffb969 }, // IELTS Study Levels
  { pos: [-3.8, 8.95, -6.4], scale: 1.3, hex: 0xffd08a }, // IELTS Armillary Core
  { pos: [7.8, 2.46, -2.58], scale: 1.45, hex: 0xffb969 }, // 1TP Lounge
  { pos: [8.6, 4.07, -2.61], scale: 0.95, hex: 0x34d399 }, // 1TP Signal Gantry
  { pos: [6.8, 2.15, 4.9], scale: 1.55, hex: 0xffb969 }, // Workout Studio
  { pos: [-6.4, 2.44, 4.44], scale: 1.65, hex: 0xffb969 }, // Pills Apothecary
  { pos: [0.15, 1.85, 4.45], scale: 1.25, hex: 0xffb969 }, // Grand Stair LEDs
  { pos: [-0.22, 2.11, 3.35], scale: 0.95, hex: 0xffb969 }, // Garden Bollards
  { pos: [3.18, 0.37, 10.6], scale: 0.85, hex: 0xffb969 }, // Skiff Bow Lantern
];

const SHADOW_RADIUS_ORBIT = 34;
const SHADOW_DIRTY_INTERVAL_MS = 1000 / 15; // <= 15Hz throttle
const DEG2RAD = Math.PI / 180;
const BLUEPRINT_FOG_COLOR = new THREE.Color('#0C2340');
const LIGHTNING_SILVER_VIOLET = new THREE.Color('#a8c0ff');

function createRadialHaloTexture(): THREE.Texture {
  if (typeof document !== 'undefined') {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const half = size / 2;
      const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.78)');
      grad.addColorStop(0.28, 'rgba(255, 232, 198, 0.34)');
      grad.addColorStop(0.62, 'rgba(255, 196, 130, 0.08)');
      grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    }
  }

  const data = new Uint8Array([255, 255, 255, 255]);
  const fallback = new THREE.DataTexture(data, 1, 1);
  fallback.needsUpdate = true;
  return fallback;
}

function createSinglePassGlowHalos(): {
  mesh: THREE.InstancedMesh;
  material: THREE.MeshBasicMaterial;
  texture: THREE.Texture;
} {
  const geo = new THREE.PlaneGeometry(1, 1);
  const texture = createRadialHaloTexture();
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    color: 0xffffff,
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
    fog: false,
    toneMapped: false,
  });

  // View-aligned spherical billboard per instance (zero per-frame CPU updates).
  material.customProgramCacheKey = () => 'cp-halo-billboard-v1';
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `vec4 haloCenter = vec4( 0.0, 0.0, 0.0, 1.0 );
      float haloScale = 1.0;
      #ifdef USE_INSTANCING
        haloCenter = instanceMatrix * haloCenter;
        haloScale = length( instanceMatrix[0].xyz );
      #endif
      vec4 mvPosition = modelViewMatrix * haloCenter;
      mvPosition.xy += transformed.xy * haloScale;
      gl_Position = projectionMatrix * mvPosition;`,
    );
  };

  const mesh = new THREE.InstancedMesh(geo, material, HALO_ANCHORS.length);
  mesh.name = 'SinglePass_Glow_Halos';
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;

  const mat4 = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const col = new THREE.Color();

  for (let i = 0; i < HALO_ANCHORS.length; i += 1) {
    const a = HALO_ANCHORS[i];
    pos.set(a.pos[0], a.pos[1], a.pos[2]);
    scale.setScalar(a.scale);
    mat4.compose(pos, quat, scale);
    mesh.setMatrixAt(i, mat4);
    col.setHex(a.hex);
    mesh.setColorAt(i, col);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.updateMatrix();
  mesh.matrixAutoUpdate = false;

  return { mesh, material, texture };
}

function lerpAngleDeg(a: number, b: number, t: number): number {
  let diff = ((b - a + 540) % 360) - 180;
  if (diff < -180) diff += 360;
  return a + diff * t;
}

function clamp01(v: number): number {
  return !(v > 0) ? 0 : v >= 1 ? 1 : v;
}

function smoothStep01(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

export function createIslandLighting(
  scene: THREE.Scene,
  tier: QualityTier,
  envUniforms?: SharedEnvUniforms,
): IslandLighting {
  // 1. Fixed Sun/Moon DirectionalLight (never removed or toggled castShadow)
  const sunLight = new THREE.DirectionalLight('#84a9d9', 0.85);
  sunLight.name = 'Key_Celestial_Light';
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.setScalar(tier === 'ultra' ? 2048 : 1024);
  sunLight.shadow.camera.left = -20;
  sunLight.shadow.camera.right = 20;
  sunLight.shadow.camera.top = 20;
  sunLight.shadow.camera.bottom = -20;
  sunLight.shadow.camera.near = 4;
  sunLight.shadow.camera.far = 72;
  sunLight.shadow.camera.updateProjectionMatrix();
  sunLight.shadow.normalBias = 0.025;
  sunLight.shadow.bias = -0.0002;
  sunLight.shadow.radius = tier === 'ultra' ? 2.4 : 1.9;
  sunLight.shadow.intensity = 0.72;
  sunLight.target.position.set(0, 1.5, 0);
  scene.add(sunLight);
  scene.add(sunLight.target);

  // 2. Subtle HemisphereLight (0.14-0.28 so Cycles AO crevices remain crisp)
  const hemiLight = new THREE.HemisphereLight('#35527a', '#171c26', 0.18);
  hemiLight.name = 'Ambient_Hemi_Light';
  scene.add(hemiLight);

  // 3. Fixed HQ Hearth PointLight (constant across Ultra & Eco -> delta_progs == 0)
  const hearthLight = new THREE.PointLight('#ffb463', 4.6, 13, 2);
  hearthLight.name = 'HQ_Hearth_PointLight';
  hearthLight.castShadow = false;
  hearthLight.position.set(0.4, 3.55, 0.2);
  scene.add(hearthLight);

  // 4. Permanent FogExp2 mounted from frame 0
  const fog = new THREE.FogExp2('#1b2d47', 0.0085);
  scene.fog = fog;

  // 5. 1-draw-call Mobile Eco additive radial glow halos
  const {
    mesh: glowHalos,
    material: haloMaterial,
    texture: haloTexture,
  } = createSinglePassGlowHalos();
  glowHalos.visible = tier === 'eco';
  scene.add(glowHalos);

  // Reusable scratch state (zero per-frame heap allocations)
  const emissiveTargets: THREE.MeshStandardMaterial[] = [];
  const lastShadowDir = new THREE.Vector3(0, 1, 0);
  const nextDir = new THREE.Vector3();
  const baseFogColor = new THREE.Color('#233a59');
  const baseKeyColor = new THREE.Color('#7ca3d4');
  let baseKeyIntensity = 0.68;
  let baseHemiIntensity = 0.14;
  let baseFogDensity = 0.008;
  let baseHaloOpacity = 0.46;
  let currentBlueprintMix = envUniforms ? clamp01(envUniforms.uBlueprintMix.value) : 0;
  let lastEnvBlueprintMix = envUniforms ? envUniforms.uBlueprintMix.value : 0;
  let currentLightningFlash = 0;
  let appliedLightningBoost = -1;
  let activeTier: QualityTier = tier;
  let currentEmissiveScale = 1.88;
  let lastAppliedEmissiveScale = -1;
  let lastShadowMarkAt = -Infinity;

  function getEffectiveBlueprintMix(): number {
    if (envUniforms && envUniforms.uBlueprintMix.value !== lastEnvBlueprintMix) {
      return clamp01(envUniforms.uBlueprintMix.value);
    }
    return currentBlueprintMix;
  }

  function applyLightningFlash(force = false): void {
    const bpMix = getEffectiveBlueprintMix();
    const flash = clamp01(currentLightningFlash);
    const boost =
      flash <= 0.002 || bpMix >= 0.2 ? 0 : flash * clamp01(1 - bpMix / 0.2);
    if (!force && Math.abs(boost - appliedLightningBoost) < 1e-5) return;
    appliedLightningBoost = boost;
    if (boost <= 0) {
      sunLight.intensity = baseKeyIntensity;
      sunLight.color.copy(baseKeyColor);
      hemiLight.intensity = baseHemiIntensity;
      return;
    }
    sunLight.intensity = baseKeyIntensity + Math.min(boost * 0.22, 0.26);
    sunLight.color.copy(baseKeyColor).lerp(LIGHTNING_SILVER_VIOLET, boost * 0.52);
    hemiLight.intensity = baseHemiIntensity + boost * 0.08;
  }

  function applyBlueprintFog(rawMix: number): void {
    const bpMix = clamp01(rawMix);
    currentBlueprintMix = bpMix;
    if (envUniforms) {
      lastEnvBlueprintMix = envUniforms.uBlueprintMix.value;
    }
    fog.color.copy(baseFogColor);
    if (bpMix > 1e-4) {
      fog.color.lerp(BLUEPRINT_FOG_COLOR, bpMix);
    }
    fog.density = baseFogDensity * (1 - 0.45 * bpMix);
    const haloOp = baseHaloOpacity * (1 - 0.75 * bpMix);
    haloMaterial.opacity = haloOp;
    glowHalos.visible = activeTier === 'eco' && haloOp > 0.02;
  }

  function setBlueprintMix(mix: number): void {
    const clamped = clamp01(mix);
    if (Math.abs(clamped - currentBlueprintMix) < 1e-4) return;
    applyBlueprintFog(clamped);
    applyLightningFlash(false);
  }

  function setLightningFlash(flash: number): void {
    currentLightningFlash = clamp01(flash);
    applyLightningFlash(false);
  }

  function setEmissiveMaterials(
    materials:
      | Map<string, THREE.MeshStandardMaterial>
      | Iterable<THREE.MeshStandardMaterial>,
  ): void {
    emissiveTargets.length = 0;
    const seen = new Set<THREE.MeshStandardMaterial>();
    const iter = materials instanceof Map ? materials.values() : materials;
    for (const mat of iter) {
      if (!seen.has(mat)) {
        seen.add(mat);
        emissiveTargets.push(mat);
      }
    }
    lastAppliedEmissiveScale = -1;
    applyEmissiveScale(currentEmissiveScale);
  }

  function applyEmissiveScale(scale: number): void {
    if (Math.abs(scale - lastAppliedEmissiveScale) < 1e-4) return;
    lastAppliedEmissiveScale = scale;
    for (let i = 0; i < emissiveTargets.length; i += 1) {
      const mat = emissiveTargets[i];
      if (mat.name === 'Mat_Emissive_Signal') {
        mat.emissiveIntensity = Math.max(0.45, scale * 0.88);
      } else {
        mat.emissiveIntensity = scale;
      }
    }
  }

  function update(
    timePhase: number,
    mistWeight: number,
    nextTier: QualityTier,
    markShadowDirty: () => void,
    blueprintMix?: number,
  ): void {
    const wrapped = ((timePhase % 1) + 1) % 1;
    const count = DIURNAL_STOPS.length;
    let idxA = count - 1;
    let idxB = 0;

    for (let i = 0; i < count; i += 1) {
      const s = DIURNAL_STOPS[i];
      if (wrapped >= s.phase) {
        idxA = i;
        idxB = (i + 1) % count;
      }
    }

    const stopA = DIURNAL_STOPS[idxA];
    const stopB = DIURNAL_STOPS[idxB];
    const span =
      idxB === 0 ? 1 - stopA.phase + stopB.phase : stopB.phase - stopA.phase;
    const local =
      wrapped >= stopA.phase ? wrapped - stopA.phase : 1 - stopA.phase + wrapped;
    const t = smoothStep01(span > 1e-5 ? local / span : 0);

    // Update shadow resolution cleanly if tier changed live
    if (nextTier !== activeTier) {
      activeTier = nextTier;
      sunLight.shadow.mapSize.setScalar(nextTier === 'ultra' ? 2048 : 1024);
      sunLight.shadow.radius = nextTier === 'ultra' ? 2.4 : 1.9;
      if (sunLight.shadow.map) {
        sunLight.shadow.map.dispose();
        sunLight.shadow.map = null;
      }
      markShadowDirty();
      lastShadowMarkAt = performance.now();
    }

    const elevRad =
      (stopA.elevDeg + (stopB.elevDeg - stopA.elevDeg) * t) * DEG2RAD;
    const azimRad = lerpAngleDeg(stopA.azimDeg, stopB.azimDeg, t) * DEG2RAD;
    const cosEl = Math.cos(elevRad);
    nextDir.set(
      Math.sin(azimRad) * cosEl,
      Math.sin(elevRad),
      Math.cos(azimRad) * cosEl,
    );

    sunLight.position.set(
      nextDir.x * SHADOW_RADIUS_ORBIT,
      nextDir.y * SHADOW_RADIUS_ORBIT + 1.5,
      nextDir.z * SHADOW_RADIUS_ORBIT,
    );
    baseKeyColor.lerpColors(stopA.keyColor, stopB.keyColor, t);
    baseKeyIntensity =
      stopA.keyIntensity + (stopB.keyIntensity - stopA.keyIntensity) * t;

    hemiLight.color.lerpColors(stopA.hemiSky, stopB.hemiSky, t);
    hemiLight.groundColor.lerpColors(stopA.hemiGround, stopB.hemiGround, t);
    baseHemiIntensity =
      stopA.hemiIntensity + (stopB.hemiIntensity - stopA.hemiIntensity) * t;

    hearthLight.intensity =
      stopA.hearthIntensity +
      (stopB.hearthIntensity - stopA.hearthIntensity) * t;

    const clampedMist = mistWeight < 0 ? 0 : mistWeight > 1 ? 1 : mistWeight;
    baseFogColor.lerpColors(stopA.fogColor, stopB.fogColor, t);
    const baseFog =
      stopA.fogDensity + (stopB.fogDensity - stopA.fogDensity) * t;
    baseFogDensity = baseFog + clampedMist * 0.0085;

    // Modulate PMREM RoomEnvironment IBL per diurnal stop so Twilight/Midnight keep crisp chiaroscuro
    scene.environmentIntensity =
      stopA.envIntensity + (stopB.envIntensity - stopA.envIntensity) * t;

    currentEmissiveScale =
      stopA.emissiveScale + (stopB.emissiveScale - stopA.emissiveScale) * t;
    applyEmissiveScale(currentEmissiveScale);

    baseHaloOpacity =
      stopA.haloOpacity + (stopB.haloOpacity - stopA.haloOpacity) * t;
    const bpMix =
      blueprintMix !== undefined
        ? blueprintMix
        : envUniforms
          ? envUniforms.uBlueprintMix.value
          : currentBlueprintMix;
    applyBlueprintFog(bpMix);
    applyLightningFlash(true);

    // Throttle shadow dirty updates to <= 15Hz while sun direction moves (snaps cleanly once interval elapses)
    const dot = lastShadowDir.dot(nextDir);
    if (dot < 0.99995) {
      const now = performance.now();
      if (now - lastShadowMarkAt >= SHADOW_DIRTY_INTERVAL_MS) {
        lastShadowDir.copy(nextDir);
        lastShadowMarkAt = now;
        markShadowDirty();
      }
    }
  }

  function dispose(): void {
    sunLight.removeFromParent();
    sunLight.target.removeFromParent();
    hemiLight.removeFromParent();
    hearthLight.removeFromParent();
    glowHalos.removeFromParent();
    if (sunLight.shadow.map) {
      sunLight.shadow.map.dispose();
      sunLight.shadow.map = null;
    }
    glowHalos.geometry.dispose();
    haloTexture.dispose();
    haloMaterial.dispose();
    emissiveTargets.length = 0;
  }

  // Initialize default signature Twilight pose (0.86) immediately at boot
  update(0.86, 0, tier, () => {});

  return {
    sunLight,
    hemiLight,
    hearthLight,
    fog,
    glowHalos,
    setEmissiveMaterials,
    setBlueprintMix,
    setLightningFlash,
    getEmissiveScale: () => currentEmissiveScale,
    update,
    dispose,
  };
}
