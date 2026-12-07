import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CABIN_ARCHITECTURE } from './cabinContract.ts';
import type { EmissiveCategory, LoadedCabin } from './cabinLoader.ts';

export interface LightingFrameParams {
  readonly time: number;
  readonly seasonValue: number;
  readonly dayFactor: number;
  readonly fireplaceOn: boolean;
  readonly hearthIntensity: number;
  readonly mainLightDimmer: number;
  readonly deskLampOn: boolean;
  readonly bedsideLampOn: boolean;
  readonly gardenLightsOn: boolean;
  readonly blindsOpen: number;
  readonly cutawayFactor: number;
  readonly isMobile: boolean;
}

export interface LightingRig {
  readonly group: THREE.Group;
  readonly keyLight: THREE.DirectionalLight;
  readonly rimLight: THREE.DirectionalLight;
  readonly hemiLight: THREE.HemisphereLight;
  readonly backdropMesh: THREE.Mesh;
  update(params: LightingFrameParams): void;
  setQuality(isMobile: boolean): void;
  dispose(): void;
}

interface SeasonWeights {
  readonly spring: number;
  readonly summer: number;
  readonly autumn: number;
  readonly winter: number;
}

interface BackdropPalette {
  readonly voidColor: THREE.Color;
  readonly midColor: THREE.Color;
  readonly glowInner: THREE.Color;
  readonly glowOuter: THREE.Color;
  readonly floorBounce: THREE.Color;
}

const BACKDROP_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`;

const BACKDROP_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uVoidColor;
uniform vec3 uMidColor;
uniform vec3 uGlowInner;
uniform vec3 uGlowOuter;
uniform vec3 uFloorBounce;
uniform vec2 uGlowCenter;
uniform vec2 uGlowRadii;
uniform float uGlowStrength;
uniform float uDayFactor;

varying vec2 vUv;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  // Vertical architectural studio gradient (zenith -> horizon -> grounded dark floor).
  float y = clamp(vUv.y, 0.0, 1.0);
  float horizonBand = smoothstep(0.06, 0.62, y);
  float zenithBand = smoothstep(0.48, 1.0, y);

  vec3 nightBase = mix(uVoidColor, uMidColor, horizonBand * 0.68);
  vec3 dayBase = mix(uFloorBounce, uMidColor, smoothstep(0.0, 0.44, y));
  dayBase = mix(dayBase, uVoidColor, zenithBand);

  vec3 col = mix(nightBase, dayBase, uDayFactor);

  // Signature elliptical upper-left luxury bronze / seasonal studio aura.
  vec2 delta = vUv - uGlowCenter;
  // Subtle diagonal tilt so the glow sweeps softly toward the cabin roofline.
  float angle = -0.34;
  float cs = cos(angle);
  float sn = sin(angle);
  vec2 rotDelta = vec2(delta.x * cs - delta.y * sn, delta.x * sn + delta.y * cs);
  vec2 norm = rotDelta / max(uGlowRadii, vec2(0.001));
  float distSq = dot(norm, norm);

  float outerHalo = exp(-distSq * 1.15);
  float innerCore = exp(-distSq * 3.10);
  vec3 glowCol = mix(uGlowOuter, uGlowInner, innerCore);
  col += glowCol * outerHalo * uGlowStrength;

  // Subtle grounded studio bounce beneath the floating plinth silhouette (shifted lower-left per reference).
  vec2 floorDelta = (vUv - vec2(0.32, 0.14)) / vec2(0.42, 0.20);
  float floorMask = exp(-dot(floorDelta, floorDelta) * 1.35);
  col += uFloorBounce * floorMask * mix(0.28, 0.10, uDayFactor);

  // Soft edge framing toward obsidian corners (night) / architectural vignette (day).
  vec2 centered = (vUv - 0.5) * vec2(1.18, 1.08);
  float edgeFalloff = smoothstep(0.32, 0.96, length(centered));
  col *= mix(1.0, mix(0.64, 0.84, uDayFactor), edgeFalloff);

  // Triangular dither in linear space to eliminate dark-gradient 8-bit banding.
  float n1 = hash12(gl_FragCoord.xy);
  float n2 = hash12(gl_FragCoord.xy + vec2(17.13, 41.71));
  col += (n1 - n2) * (0.6 / 255.0);

  // Clamp strictly below selective bloom threshold (1.08) so backdrop never blooms while day sky breathes.
  col = clamp(col, vec3(0.0), vec3(mix(0.78, 0.94, uDayFactor)));

  gl_FragColor = vec4(col, 1.0);
}
`;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep01(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function computeSeasonWeights(seasonValue: number): SeasonWeights {
  const wrapped = ((seasonValue % 4) + 4) % 4;
  const idx = Math.floor(wrapped) % 4;
  const blend = smoothstep01(wrapped - Math.floor(wrapped));
  const w = [0, 0, 0, 0];
  w[idx] = 1 - blend;
  w[(idx + 1) % 4] = blend;
  return {
    spring: w[0]!,
    summer: w[1]!,
    autumn: w[2]!,
    winter: w[3]!,
  };
}

function blendFourColors(
  target: THREE.Color,
  cSpring: THREE.Color,
  cSummer: THREE.Color,
  cAutumn: THREE.Color,
  cWinter: THREE.Color,
  w: SeasonWeights,
): THREE.Color {
  target.setRGB(
    cSpring.r * w.spring +
      cSummer.r * w.summer +
      cAutumn.r * w.autumn +
      cWinter.r * w.winter,
    cSpring.g * w.spring +
      cSummer.g * w.summer +
      cAutumn.g * w.autumn +
      cWinter.g * w.winter,
    cSpring.b * w.spring +
      cSummer.b * w.summer +
      cAutumn.b * w.autumn +
      cWinter.b * w.winter,
  );
  return target;
}

function blendFourNumbers(
  vSpring: number,
  vSummer: number,
  vAutumn: number,
  vWinter: number,
  w: SeasonWeights,
): number {
  return (
    vSpring * w.spring +
    vSummer * w.summer +
    vAutumn * w.autumn +
    vWinter * w.winter
  );
}

function blendFourVec3(
  target: THREE.Vector3,
  vSpring: THREE.Vector3,
  vSummer: THREE.Vector3,
  vAutumn: THREE.Vector3,
  vWinter: THREE.Vector3,
  w: SeasonWeights,
): THREE.Vector3 {
  target.set(
    vSpring.x * w.spring +
      vSummer.x * w.summer +
      vAutumn.x * w.autumn +
      vWinter.x * w.winter,
    vSpring.y * w.spring +
      vSummer.y * w.summer +
      vAutumn.y * w.autumn +
      vWinter.y * w.winter,
    vSpring.z * w.spring +
      vSummer.z * w.summer +
      vAutumn.z * w.autumn +
      vWinter.z * w.winter,
  );
  return target;
}

function createBollardPoolTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size * 0.5;
    const grad = ctx.createRadialGradient(cx, cx, 1, cx, cx, cx);
    grad.addColorStop(0.0, 'rgba(255, 244, 214, 0.95)');
    grad.addColorStop(0.20, 'rgba(255, 186, 96, 0.45)');
    grad.addColorStop(0.48, 'rgba(212, 108, 32, 0.12)');
    grad.addColorStop(0.74, 'rgba(0, 0, 0, 0.0)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.name = 'bollard_pool_radial';
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createPlinthContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    // Soft multi-pass rounded-box umbra matching the 16x15 plinth aspect ratio.
    const layers: ReadonlyArray<{ inset: number; radius: number; alpha: number }> = [
      { inset: 12, radius: 44, alpha: 0.14 },
      { inset: 24, radius: 36, alpha: 0.20 },
      { inset: 36, radius: 28, alpha: 0.28 },
      { inset: 46, radius: 22, alpha: 0.36 },
      { inset: 54, radius: 16, alpha: 0.44 },
    ];
    for (const layer of layers) {
      const x = layer.inset;
      const y = layer.inset;
      const w = size - layer.inset * 2;
      const h = size - layer.inset * 2;
      const r = layer.radius;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fillStyle = `rgba(2, 3, 6, ${layer.alpha})`;
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.name = 'plinth_contact_shadow';
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

interface EmissiveMaterialEntry {
  readonly material: THREE.MeshStandardMaterial;
  readonly baseColor: THREE.Color;
  readonly offColor: THREE.Color;
  readonly baseEmissive: THREE.Color;
}

function collectEmissiveMaterials(
  loadedCabin: LoadedCabin,
): Record<EmissiveCategory, EmissiveMaterialEntry[]> {
  const result = {} as Record<EmissiveCategory, EmissiveMaterialEntry[]>;
  const categories = Object.keys(loadedCabin.emissives) as EmissiveCategory[];

  for (const cat of categories) {
    const seen = new Set<THREE.Material>();
    const entries: EmissiveMaterialEntry[] = [];
    for (const mesh of loadedCabin.emissives[cat]) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        if (seen.has(mat)) continue;
        seen.add(mat);
        if (mat instanceof THREE.MeshStandardMaterial) {
          // Disable per-material tone mapping so HDR emissive intensities cleanly trigger
          // selective BloomEffect (> 1.05 threshold) before post-bloom AgX tone mapping.
          mat.toneMapped = false;
          const baseColor = mat.color.clone();
          // Muted smoked-glass / frosted-diffuser tone when a fixture is switched OFF.
          const offColor =
            cat === 'bedsideLamp' || cat === 'floorLamp' || cat === 'deskLamp'
              ? new THREE.Color('#463f38')
              : cat === 'hearth'
                ? baseColor.clone()
                : new THREE.Color('#1c1b1d');
          const baseEmissive = mat.emissive.clone();
          if (baseEmissive.r + baseEmissive.g + baseEmissive.b < 0.001) {
            baseEmissive.setHex(0xffb463);
            mat.emissive.copy(baseEmissive);
          } else if (cat === 'bollard') {
            // Subtle warm-white filament core so bollards read as jewel-like pinpoints under AgX bloom.
            baseEmissive.lerp(new THREE.Color('#fff2d6'), 0.28);
            mat.emissive.copy(baseEmissive);
          }
          entries.push({ material: mat, baseColor, offColor, baseEmissive });
        }
      }
    }
    result[cat] = entries;
  }

  return result;
}

function setCategoryIntensity(
  entries: readonly EmissiveMaterialEntry[],
  intensity: number,
  activeRatio?: number,
): void {
  const clamped = Math.max(0, intensity);
  const ratio = activeRatio !== undefined ? clamp01(activeRatio) : null;
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i]!;
    entry.material.emissiveIntensity = clamped;
    if (ratio !== null && !entry.material.map && !entry.material.emissiveMap) {
      entry.material.color.copy(entry.offColor).lerp(entry.baseColor, ratio);
    }
  }
}

export function createLightingRig(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  loadedCabin: LoadedCabin,
): LightingRig {
  const group = new THREE.Group();
  group.name = 'Cabin_Lighting_Rig';
  scene.add(group);

  // Configure renderer shadow map (modern PCFShadowMap in Three.js 0.187.0).
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  // --- 1. PMREM IBL Environment (RoomEnvironment) ---
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const roomEnvironment = new RoomEnvironment();
  const envRenderTarget = pmremGenerator.fromScene(roomEnvironment, 0.04);
  roomEnvironment.dispose();
  pmremGenerator.dispose();

  scene.environment = envRenderTarget.texture;
  scene.environmentIntensity = 0.10;
  scene.background = null;

  // --- 2. Atmospheric Studio Backdrop Quad (`Backdrop_Void`) ---
  const backdropUniforms = {
    uVoidColor: { value: new THREE.Color('#040406') },
    uMidColor: { value: new THREE.Color('#0c0b10') },
    uGlowInner: { value: new THREE.Color('#6c2f13') },
    uGlowOuter: { value: new THREE.Color('#291207') },
    uFloorBounce: { value: new THREE.Color('#261208') },
    uGlowCenter: { value: new THREE.Vector2(0.14, 0.80) },
    uGlowRadii: { value: new THREE.Vector2(0.62, 0.54) },
    uGlowStrength: { value: 1.0 },
    uDayFactor: { value: 0.0 },
  };

  const backdropGeo = new THREE.PlaneGeometry(2, 2);
  const backdropMat = new THREE.ShaderMaterial({
    name: 'Mat_Backdrop_Void',
    vertexShader: BACKDROP_VERTEX_SHADER,
    fragmentShader: BACKDROP_FRAGMENT_SHADER,
    uniforms: backdropUniforms,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
  });
  const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat);
  backdropMesh.name = 'Backdrop_Void';
  backdropMesh.frustumCulled = false;
  backdropMesh.renderOrder = -1000;
  backdropMesh.castShadow = false;
  backdropMesh.receiveShadow = false;
  group.add(backdropMesh);

  // --- 3. Key + Rim + Hemisphere Lights (ONLY 1 Shadow Light!) ---
  const keyLight = new THREE.DirectionalLight(0x8bb6f2, 0.88);
  keyLight.name = 'Light_Key_Directional';
  keyLight.position.set(-11.5, 13.5, 9.5);
  keyLight.target.position.set(0.0, 1.4, 0.0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.left = -11;
  keyLight.shadow.camera.right = 11;
  keyLight.shadow.camera.top = 11;
  keyLight.shadow.camera.bottom = -11;
  keyLight.shadow.camera.near = 1.0;
  keyLight.shadow.camera.far = 42.0;
  keyLight.shadow.bias = -0.00035;
  keyLight.shadow.normalBias = 0.025;
  keyLight.shadow.radius = 2.4;
  group.add(keyLight);
  group.add(keyLight.target);

  const rimLight = new THREE.DirectionalLight(0x7eaaf2, 0.94);
  rimLight.name = 'Light_Rim_Directional';
  rimLight.position.set(-13.5, 9.6, -10.2);
  rimLight.target.position.set(0.0, 2.2, 0.0);
  rimLight.castShadow = false;
  group.add(rimLight);
  group.add(rimLight.target);

  const hemiLight = new THREE.HemisphereLight(0x2c446b, 0x070506, 0.11);
  hemiLight.name = 'Light_Hemisphere_Fill';
  group.add(hemiLight);

  // --- 4. Lightweight Non-Shadow Interior Fill PointLights (ZERO PointLight Shadows!) ---
  // (a) Living hearth flickering 1950K firelight (just in front of firebox mouth)
  const hearthLight = new THREE.PointLight(0xff6616, 8.0, 9.4, 2);
  hearthLight.name = 'Light_Interior_Hearth';
  hearthLight.position.set(-3.22, 1.04, 0.50);
  hearthLight.castShadow = false;
  group.add(hearthLight);

  // (b) Living/Study/Wellness warm 2500K molten-gold interior fill
  const livingStudyLight = new THREE.PointLight(0xff9c42, 8.4, 13.2, 2);
  livingStudyLight.name = 'Light_Interior_LivingStudy';
  livingStudyLight.position.set(0.55, 2.55, 0.18);
  livingStudyLight.castShadow = false;
  group.add(livingStudyLight);

  // (b2) Study architect desk lamp localized fill
  const deskLampLight = new THREE.PointLight(0xffb25c, 4.4, 5.8, 2);
  deskLampLight.name = 'Light_Interior_DeskLamp';
  deskLampLight.position.set(3.52, 1.56, -1.96);
  deskLampLight.castShadow = false;
  group.add(deskLampLight);

  // (c) Loft 2550K bedside/loft warm interior fill
  const loftLight = new THREE.PointLight(0xffa248, 7.6, 10.5, 2);
  loftLight.name = 'Light_Interior_Loft';
  loftLight.position.set(2.15, 4.48, -1.25);
  loftLight.castShadow = false;
  group.add(loftLight);

  // (d) Upper roof terrace warm accent
  const terraceLight = new THREE.PointLight(0xffa754, 3.4, 6.8, 2);
  terraceLight.name = 'Light_Exterior_Terrace';
  terraceLight.position.set(-2.75, 4.22, -1.55);
  terraceLight.castShadow = false;
  group.add(terraceLight);

  // --- 5. Garden Bollard Additive Light Pools (all 8 bollards) ---
  const bollardPoolTex = createBollardPoolTexture();
  const bollardPoolGeo = new THREE.PlaneGeometry(1.85, 1.85);
  const bollardPoolMat = new THREE.MeshBasicMaterial({
    name: 'Mat_Bollard_Light_Pool',
    map: bollardPoolTex,
    color: new THREE.Color('#ffbe74'),
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    toneMapped: false,
  });

  const bollardPoolsGroup = new THREE.Group();
  bollardPoolsGroup.name = 'Garden_Bollard_Pools';
  const bollardPoolMeshes: THREE.Mesh[] = [];
  for (const bollard of CABIN_ARCHITECTURE.gardenBollards) {
    const poolMesh = new THREE.Mesh(bollardPoolGeo, bollardPoolMat);
    poolMesh.name = `Pool_${bollard.id}`;
    poolMesh.rotation.x = -Math.PI * 0.5;
    poolMesh.position.set(
      bollard.position[0],
      bollard.position[1] + 0.045,
      bollard.position[2],
    );
    poolMesh.castShadow = false;
    poolMesh.receiveShadow = false;
    poolMesh.renderOrder = 2;
    bollardPoolsGroup.add(poolMesh);
    bollardPoolMeshes.push(poolMesh);
  }
  group.add(bollardPoolsGroup);

  // --- 6. Plinth Base Soft Contact Shadow Plane (`Y = -0.955`) ---
  const contactShadowTex = createPlinthContactShadowTexture();
  const contactShadowGeo = new THREE.PlaneGeometry(23.5, 22.5);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    name: 'Mat_Plinth_Contact_Shadow',
    map: contactShadowTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const contactShadowMesh = new THREE.Mesh(contactShadowGeo, contactShadowMat);
  contactShadowMesh.name = 'Plinth_Contact_Shadow';
  contactShadowMesh.rotation.x = -Math.PI * 0.5;
  contactShadowMesh.position.set(0, -0.955, 0);
  contactShadowMesh.castShadow = false;
  contactShadowMesh.receiveShadow = false;
  contactShadowMesh.renderOrder = -10;
  group.add(contactShadowMesh);

  // --- 7. Categorized HDR Emissive Materials ---
  const emissiveMaterials = collectEmissiveMaterials(loadedCabin);

  // --- Pre-allocated Seasonal & Day/Night Palettes (zero per-frame allocations!) ---
  const nightBackdrops: Record<'spring' | 'summer' | 'autumn' | 'winter', BackdropPalette> = {
    spring: {
      voidColor: new THREE.Color('#05060b'),
      midColor: new THREE.Color('#13111c'),
      glowInner: new THREE.Color('#5a2440'),
      glowOuter: new THREE.Color('#220e1e'),
      floorBounce: new THREE.Color('#15101a'),
    },
    summer: {
      voidColor: new THREE.Color('#03060c'),
      midColor: new THREE.Color('#0d1626'),
      glowInner: new THREE.Color('#13354f'),
      glowOuter: new THREE.Color('#08182a'),
      floorBounce: new THREE.Color('#0d1421'),
    },
    autumn: {
      voidColor: new THREE.Color('#040406'),
      midColor: new THREE.Color('#0c0b10'),
      glowInner: new THREE.Color('#6c2f13'),
      glowOuter: new THREE.Color('#291207'),
      floorBounce: new THREE.Color('#261208'),
    },
    winter: {
      voidColor: new THREE.Color('#03060d'),
      midColor: new THREE.Color('#0d1624'),
      glowInner: new THREE.Color('#15365e'),
      glowOuter: new THREE.Color('#0c192c'),
      floorBounce: new THREE.Color('#0e1726'),
    },
  };

  const dayBackdrops: Record<'spring' | 'summer' | 'autumn' | 'winter', BackdropPalette> = {
    spring: {
      voidColor: new THREE.Color('#354f6c'),
      midColor: new THREE.Color('#8ba3b8'),
      glowInner: new THREE.Color('#d4b4a8'),
      glowOuter: new THREE.Color('#6f859c'),
      floorBounce: new THREE.Color('#3b4552'),
    },
    summer: {
      voidColor: new THREE.Color('#274d7a'),
      midColor: new THREE.Color('#7da5cc'),
      glowInner: new THREE.Color('#bfd6ea'),
      glowOuter: new THREE.Color('#5a86b3'),
      floorBounce: new THREE.Color('#364556'),
    },
    autumn: {
      voidColor: new THREE.Color('#1b2738'),
      midColor: new THREE.Color('#6f5a4c'),
      glowInner: new THREE.Color('#e8a258'),
      glowOuter: new THREE.Color('#5b3c2b'),
      floorBounce: new THREE.Color('#221d1c'),
    },
    winter: {
      voidColor: new THREE.Color('#32455c'),
      midColor: new THREE.Color('#869cb3'),
      glowInner: new THREE.Color('#b6cce0'),
      glowOuter: new THREE.Color('#5d748f'),
      floorBounce: new THREE.Color('#374250'),
    },
  };

  // Directional key light colors: Night moonlight vs Seasonal daylight sun
  const keyNightSpring = new THREE.Color('#8fb5ee');
  const keyNightSummer = new THREE.Color('#84b0f2');
  const keyNightAutumn = new THREE.Color('#8bb6f2');
  const keyNightWinter = new THREE.Color('#9ec6fc');

  const keyDaySpring = new THREE.Color('#fff1e0'); // ~5200K
  const keyDaySummer = new THREE.Color('#fff7ed'); // ~5600K
  const keyDayAutumn = new THREE.Color('#ffc482'); // ~3400K golden raking sun
  const keyDayWinter = new THREE.Color('#dcebff'); // ~6500K crisp arctic sun

  const keyPosNight = new THREE.Vector3(-11.5, 13.5, 9.5);
  const keyPosDaySpring = new THREE.Vector3(-10.5, 14.2, 11.0);
  const keyPosDaySummer = new THREE.Vector3(-9.6, 16.2, 11.4);
  const keyPosDayAutumn = new THREE.Vector3(-13.5, 9.8, 10.2);
  const keyPosDayWinter = new THREE.Vector3(-11.2, 10.4, 12.2);

  // Rim & Hemisphere seasonal colors
  const rimNightColor = new THREE.Color('#7eaaf2');
  const rimDaySpring = new THREE.Color('#c9dcf2');
  const rimDaySummer = new THREE.Color('#b8d6f7');
  const rimDayAutumn = new THREE.Color('#e0bfa0');
  const rimDayWinter = new THREE.Color('#cde0f7');

  const hemiSkyNight = new THREE.Color('#2c446b');
  const hemiGroundNight = new THREE.Color('#070506');
  const hemiSkyDaySpring = new THREE.Color('#b7d0ea');
  const hemiSkyDaySummer = new THREE.Color('#a8ccf0');
  const hemiSkyDayAutumn = new THREE.Color('#d6b99c');
  const hemiSkyDayWinter = new THREE.Color('#c4d8ed');
  const hemiGroundDay = new THREE.Color('#362d26');

  const hearthCoreWarm = new THREE.Color('#ff6616');
  const hearthCoreHot = new THREE.Color('#ff9836');

  // Reusable scratch objects (zero GC pressure per frame)
  const tmpColorA = new THREE.Color();
  const tmpColorB = new THREE.Color();
  const tmpColorC = new THREE.Color();
  const tmpColorD = new THREE.Color();
  const tmpVecA = new THREE.Vector3();

  // Quality & smooth toggle damping state
  let currentIsMobile = false;
  let initialized = false;
  let lastTime = 0;
  let deskFactor = 1.0;
  let bedsideFactor = 1.0;
  let bollardFactor = 1.0;

  const setQuality = (isMobile: boolean): void => {
    if (initialized && isMobile === currentIsMobile) return;
    currentIsMobile = isMobile;
    const targetSize = isMobile ? 1024 : 2048;
    if (
      keyLight.shadow.mapSize.x !== targetSize ||
      keyLight.shadow.mapSize.y !== targetSize
    ) {
      keyLight.shadow.mapSize.set(targetSize, targetSize);
      if (keyLight.shadow.map) {
        keyLight.shadow.map.dispose();
        keyLight.shadow.map = null;
      }
      keyLight.shadow.needsUpdate = true;
    }
    keyLight.shadow.radius = isMobile ? 1.8 : 2.4;
  };

  const update = (params: LightingFrameParams): void => {
    const day = clamp01(params.dayFactor);
    const dimmer = clamp01(params.mainLightDimmer);
    const hearth = clamp01(params.hearthIntensity);
    const blinds = clamp01(params.blindsOpen);
    const cutaway = clamp01(params.cutawayFactor);
    const t = params.time;

    if (!initialized) {
      setQuality(params.isMobile);
      deskFactor = params.deskLampOn ? 1 : 0;
      bedsideFactor = params.bedsideLampOn ? 1 : 0;
      bollardFactor = params.gardenLightsOn ? 1 : 0;
      lastTime = t;
      initialized = true;
    } else {
      if (params.isMobile !== currentIsMobile) {
        setQuality(params.isMobile);
      }
      const dt = Math.min(0.1, Math.max(0, t - lastTime));
      lastTime = t;
      const alpha = 1 - Math.exp(-10.0 * dt);
      deskFactor += ((params.deskLampOn ? 1 : 0) - deskFactor) * alpha;
      bedsideFactor += ((params.bedsideLampOn ? 1 : 0) - bedsideFactor) * alpha;
      bollardFactor += ((params.gardenLightsOn ? 1 : 0) - bollardFactor) * alpha;
    }

    const w = computeSeasonWeights(params.seasonValue);

    // --- A. Backdrop Shader Uniforms ---
    blendFourColors(
      tmpColorA,
      nightBackdrops.spring.voidColor,
      nightBackdrops.summer.voidColor,
      nightBackdrops.autumn.voidColor,
      nightBackdrops.winter.voidColor,
      w,
    );
    blendFourColors(
      tmpColorB,
      dayBackdrops.spring.voidColor,
      dayBackdrops.summer.voidColor,
      dayBackdrops.autumn.voidColor,
      dayBackdrops.winter.voidColor,
      w,
    );
    backdropUniforms.uVoidColor.value.copy(tmpColorA).lerp(tmpColorB, day);

    blendFourColors(
      tmpColorA,
      nightBackdrops.spring.midColor,
      nightBackdrops.summer.midColor,
      nightBackdrops.autumn.midColor,
      nightBackdrops.winter.midColor,
      w,
    );
    blendFourColors(
      tmpColorB,
      dayBackdrops.spring.midColor,
      dayBackdrops.summer.midColor,
      dayBackdrops.autumn.midColor,
      dayBackdrops.winter.midColor,
      w,
    );
    backdropUniforms.uMidColor.value.copy(tmpColorA).lerp(tmpColorB, day);

    blendFourColors(
      tmpColorA,
      nightBackdrops.spring.glowInner,
      nightBackdrops.summer.glowInner,
      nightBackdrops.autumn.glowInner,
      nightBackdrops.winter.glowInner,
      w,
    );
    blendFourColors(
      tmpColorB,
      dayBackdrops.spring.glowInner,
      dayBackdrops.summer.glowInner,
      dayBackdrops.autumn.glowInner,
      dayBackdrops.winter.glowInner,
      w,
    );
    backdropUniforms.uGlowInner.value.copy(tmpColorA).lerp(tmpColorB, day);

    blendFourColors(
      tmpColorA,
      nightBackdrops.spring.glowOuter,
      nightBackdrops.summer.glowOuter,
      nightBackdrops.autumn.glowOuter,
      nightBackdrops.winter.glowOuter,
      w,
    );
    blendFourColors(
      tmpColorB,
      dayBackdrops.spring.glowOuter,
      dayBackdrops.summer.glowOuter,
      dayBackdrops.autumn.glowOuter,
      dayBackdrops.winter.glowOuter,
      w,
    );
    backdropUniforms.uGlowOuter.value.copy(tmpColorA).lerp(tmpColorB, day);

    blendFourColors(
      tmpColorA,
      nightBackdrops.spring.floorBounce,
      nightBackdrops.summer.floorBounce,
      nightBackdrops.autumn.floorBounce,
      nightBackdrops.winter.floorBounce,
      w,
    );
    blendFourColors(
      tmpColorB,
      dayBackdrops.spring.floorBounce,
      dayBackdrops.summer.floorBounce,
      dayBackdrops.autumn.floorBounce,
      dayBackdrops.winter.floorBounce,
      w,
    );
    backdropUniforms.uFloorBounce.value.copy(tmpColorA).lerp(tmpColorB, day);

    backdropUniforms.uDayFactor.value = day;
    // Autumn night carries the richest warm bronze upper-left studio aura; daylight lifts golden horizon glow.
    const nightAuraStrength = blendFourNumbers(0.92, 0.86, 1.12, 0.90, w);
    backdropUniforms.uGlowStrength.value = THREE.MathUtils.lerp(
      nightAuraStrength,
      0.72,
      day,
    );

    // --- B. PMREM Environment Intensity ---
    const winterDayLift = w.winter * day * 0.04;
    scene.environmentIntensity =
      THREE.MathUtils.lerp(0.10, 0.46, day) + winterDayLift + cutaway * 0.03;

    // --- C. Key Directional Light (Sole Shadow Caster) ---
    blendFourColors(
      tmpColorA,
      keyNightSpring,
      keyNightSummer,
      keyNightAutumn,
      keyNightWinter,
      w,
    );
    blendFourColors(
      tmpColorB,
      keyDaySpring,
      keyDaySummer,
      keyDayAutumn,
      keyDayWinter,
      w,
    );
    keyLight.color.copy(tmpColorA).lerp(tmpColorB, day);

    blendFourVec3(
      tmpVecA,
      keyPosDaySpring,
      keyPosDaySummer,
      keyPosDayAutumn,
      keyPosDayWinter,
      w,
    );
    keyLight.position.copy(keyPosNight).lerp(tmpVecA, day);

    const nightKeyIntensity = blendFourNumbers(0.86, 0.82, 0.88, 1.14, w);
    const dayKeyIntensity = blendFourNumbers(2.85, 2.95, 3.10, 2.75, w);
    keyLight.intensity = THREE.MathUtils.lerp(
      nightKeyIntensity,
      dayKeyIntensity,
      day,
    );

    // --- D. Rim & Hemisphere Fill ---
    blendFourColors(
      tmpColorC,
      rimDaySpring,
      rimDaySummer,
      rimDayAutumn,
      rimDayWinter,
      w,
    );
    rimLight.color.copy(rimNightColor).lerp(tmpColorC, day);
    rimLight.intensity = THREE.MathUtils.lerp(0.94, 0.84, day);

    blendFourColors(
      tmpColorD,
      hemiSkyDaySpring,
      hemiSkyDaySummer,
      hemiSkyDayAutumn,
      hemiSkyDayWinter,
      w,
    );
    hemiLight.color.copy(hemiSkyNight).lerp(tmpColorD, day);
    hemiLight.groundColor.copy(hemiGroundNight).lerp(hemiGroundDay, day);
    hemiLight.intensity = THREE.MathUtils.lerp(0.11, 0.44, day);

    // --- E. Interior Non-Shadow PointLights ---
    const nightBoost = 1.0 - 0.58 * day;
    const hearthFlicker =
      1.0 +
      0.11 * Math.sin(t * 7.3) +
      0.07 * Math.sin(t * 13.7 + 1.1) +
      0.04 * Math.sin(t * 23.1 + 2.4);
    const hearthFlickerNorm = clamp01((hearthFlicker - 0.82) / 0.38);

    hearthLight.intensity = hearth * 8.0 * hearthFlicker * (1.0 - 0.45 * day);
    hearthLight.color.copy(hearthCoreWarm).lerp(hearthCoreHot, hearthFlickerNorm);
    hearthLight.position.set(
      -3.22 + 0.04 * Math.sin(t * 9.1),
      1.04 + 0.03 * Math.sin(t * 11.4 + 0.7),
      0.50 + 0.03 * Math.cos(t * 8.3),
    );

    // Living/Study/Wellness warm 2500K molten-gold fill (dimmer + hearth warmth contribution)
    livingStudyLight.intensity =
      (dimmer * 8.4 + hearth * 1.15) * nightBoost * (1.0 + cutaway * 0.28);

    // Study desk lamp localized fill
    deskLampLight.intensity = deskFactor * 4.4 * (1.0 - 0.48 * day);

    // Loft warm 2550K fill (bedside lamp + dimmer, subtly cozied by blinds)
    const loftDrive = dimmer * 0.42 + bedsideFactor * 0.58;
    const blindsCozyBoost = 1.0 + (1.0 - blinds) * 0.12;
    loftLight.intensity =
      loftDrive * 7.6 * nightBoost * blindsCozyBoost * (1.0 + cutaway * 0.28);

    // Upper roof terrace warm accent
    terraceLight.intensity =
      dimmer * 3.4 * (1.0 - 0.72 * day) * (1.0 - 0.35 * cutaway);

    // --- F. Garden Bollard Additive Ground Pools & Plinth Contact Shadow ---
    const bollardNightScale = 1.0 - 0.82 * day;
    const poolOpacity = bollardFactor * 0.58 * bollardNightScale;
    bollardPoolMat.opacity = poolOpacity;
    bollardPoolsGroup.visible = poolOpacity > 0.008;

    if (bollardPoolsGroup.visible) {
      const poolScale = 0.86 + 0.14 * bollardFactor;
      for (let i = 0; i < bollardPoolMeshes.length; i += 1) {
        const pulse = 1.0 + 0.015 * Math.sin(t * 1.4 + i * 0.9);
        const s = poolScale * pulse;
        bollardPoolMeshes[i]!.scale.set(s, s, 1);
      }
    }

    contactShadowMat.opacity = THREE.MathUtils.lerp(0.68, 0.84, day);

    // --- G. Selective HDR Emissive Modulation (1.6 - 4.2 at night, tempered in daylight) ---
    // Day tempering preserves subtle glowing fixtures without neon daytime blowout.
    const archDayAtten = THREE.MathUtils.lerp(1.0, 0.36, day);
    const lampDayAtten = THREE.MathUtils.lerp(1.0, 0.42, day);
    const fireDayAtten = THREE.MathUtils.lerp(1.0, 0.62, day);
    const indicatorDayAtten = THREE.MathUtils.lerp(1.0, 0.58, day);

    const emberPulse =
      1.0 + 0.13 * Math.sin(t * 3.1) + 0.07 * Math.sin(t * 7.4 + 0.6);
    const flamePulse =
      1.0 + 0.20 * Math.sin(t * 9.5) + 0.12 * Math.sin(t * 17.3 + 0.9);
    const candlePulse =
      1.0 + 0.08 * Math.sin(t * 5.7) + 0.05 * Math.sin(t * 12.1 + 1.4);

    setCategoryIntensity(
      emissiveMaterials.hearth,
      hearth * 3.55 * emberPulse * fireDayAtten,
    );
    const flamesVisible = hearth > 0.01;
    for (let i = 0; i < loadedCabin.emissives.flames.length; i += 1) {
      loadedCabin.emissives.flames[i]!.visible = flamesVisible;
    }
    setCategoryIntensity(
      emissiveMaterials.flames,
      hearth * 4.15 * flamePulse * fireDayAtten,
      hearth,
    );

    const roofCutawayDim = 1.0 - 0.58 * cutaway;
    setCategoryIntensity(
      emissiveMaterials.soffit,
      dimmer * 3.45 * archDayAtten * roofCutawayDim,
      dimmer,
    );
    setCategoryIntensity(
      emissiveMaterials.stepLed,
      dimmer * 3.25 * archDayAtten,
      dimmer,
    );
    setCategoryIntensity(
      emissiveMaterials.cove,
      dimmer * 2.85 * archDayAtten,
      dimmer,
    );
    setCategoryIntensity(
      emissiveMaterials.dimmerHalo,
      (0.32 + 0.68 * dimmer) * 2.35 * indicatorDayAtten,
      0.32 + 0.68 * dimmer,
    );
    setCategoryIntensity(
      emissiveMaterials.floorLamp,
      dimmer * 2.95 * lampDayAtten,
      dimmer,
    );

    const lanternDrive = Math.max(bollardFactor * 0.9, dimmer * 0.65);
    setCategoryIntensity(
      emissiveMaterials.deckLantern,
      lanternDrive * 2.65 * candlePulse * archDayAtten,
      lanternDrive,
    );

    setCategoryIntensity(
      emissiveMaterials.bollard,
      bollardFactor * 4.9 * archDayAtten,
      bollardFactor,
    );
    setCategoryIntensity(
      emissiveMaterials.deskLamp,
      deskFactor * 3.15 * lampDayAtten,
      deskFactor,
    );
    setCategoryIntensity(
      emissiveMaterials.bedsideLamp,
      bedsideFactor * 2.95 * lampDayAtten,
      bedsideFactor,
    );

    // PC monitors stay crisp & readable with gentle HDR glow (never washed white).
    const screenBreathe = 1.0 + 0.03 * Math.sin(t * 1.6);
    setCategoryIntensity(
      emissiveMaterials.pcScreen,
      THREE.MathUtils.lerp(1.92, 1.18, day) * screenBreathe,
    );

    const pillPulse = 1.0 + 0.08 * Math.sin(t * 1.8);
    setCategoryIntensity(
      emissiveMaterials.pillLed,
      2.25 * pillPulse * indicatorDayAtten,
    );

    const weatherPulse = 1.0 + 0.1 * Math.sin(t * 2.2 + 1.0);
    setCategoryIntensity(
      emissiveMaterials.weatherRing,
      2.45 * weatherPulse * indicatorDayAtten,
    );

    const vinylPulse = 1.0 + 0.06 * Math.sin(t * 2.6 + 0.4);
    setCategoryIntensity(
      emissiveMaterials.vinylLed,
      2.3 * vinylPulse * indicatorDayAtten,
    );
  };

  const dispose = (): void => {
    scene.remove(group);
    if (scene.environment === envRenderTarget.texture) {
      scene.environment = null;
    }
    envRenderTarget.dispose();

    backdropGeo.dispose();
    backdropMat.dispose();

    bollardPoolGeo.dispose();
    bollardPoolMat.dispose();
    bollardPoolTex.dispose();

    contactShadowGeo.dispose();
    contactShadowMat.dispose();
    contactShadowTex.dispose();

    if (keyLight.shadow.map) {
      keyLight.shadow.map.dispose();
      keyLight.shadow.map = null;
    }
  };

  return {
    group,
    keyLight,
    rimLight,
    hemiLight,
    backdropMesh,
    update,
    setQuality,
    dispose,
  };
}
