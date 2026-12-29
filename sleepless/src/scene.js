import * as THREE from 'three';

export function createCityEngine({
  canvas,
  islandsData = {},
  copy = null,
  reducedMotion = false,
  callbacks = {},
}) {
  // =========================================================================
  // 1. Constants, Palettes & Pure Math Helpers
  // =========================================================================
  const DEG2RAD = Math.PI / 180;
  const RAD2DEG = 180 / Math.PI;
  const ORBIT_FOV = 20.4;
  const DIVE_FOV = 40.0;
  const ORBIT_ELEV_DEG = 33.5;
  const ORBIT_ELEV_RAD = ORBIT_ELEV_DEG * DEG2RAD;
  const COS_ELEV = Math.cos(ORBIT_ELEV_RAD);
  const SIN_ELEV = Math.sin(ORBIT_ELEV_RAD);
  const TAN_HALF_ORBIT_FOV = Math.tan((ORBIT_FOV * 0.5) * DEG2RAD);
  const DIVE_DIST = 26.0;
  const DIVE_PITCH_RAD = 14.0 * DEG2RAD;
  const HALF_BLOCK = 50.0;
  const BASE_DEPTH = 6.0;

  // Page sky/background keyframes (hour -> sRGB hex)
  const BG_KEYS = [
    [0.0, 0x1F2C47],
    [3.0, 0x1A253D],
    [5.2, 0x3F4C6C],
    [6.6, 0xB3908C],
    [8.0, 0xA7B8C4],
    [11.0, 0x9FBACB],
    [14.0, 0x9BB6C8],
    [17.0, 0xC4AB8B],
    [18.7, 0xB07F69],
    [20.0, 0x5F7F9C],
    [21.3, 0x31466A],
    [24.0, 0x1F2C47],
  ];

  // Sun color & intensity keyframes (hour -> [hex, intensity, elevDeg])
  const SUN_KEYS = [
    [0.0, 0x6B84B8, 0.42, 26],
    [4.5, 0x6B84B8, 0.42, 24],
    [6.3, 0xFFA58A, 1.45, 15],
    [8.2, 0xFFF3E4, 2.25, 32],
    [12.0, 0xFFFFFF, 2.55, 42],
    [15.5, 0xFFF2E0, 2.35, 36],
    [17.0, 0xFFDFC0, 2.10, 22],
    [18.67, 0xFF9B82, 1.55, 15],
    [20.0, 0x899FCA, 0.62, 22],
    [21.3, 0x6B84B8, 0.42, 26],
    [24.0, 0x6B84B8, 0.42, 26],
  ];

  const FACADE_PALETTE = [
    0x8A5A44,
    0xA06B52,
    0xB9A58A,
    0xC9C2B5,
    0x7E8288,
    0x5E6670,
  ];

  const CAR_PALETTE = [
    0xD8D6CF,
    0x36465C,
    0x9EA4AC,
    0x6E383E,
    0x4E555E,
    0xC2BCB0,
  ];

  const BILLBOARD_PALETTE = [
    0xFF4A5A,
    0xFFB82E,
    0x2EE6C5,
    0xFF6B2B,
    0x66A3FF,
    0xF24CA0,
  ];

  const GREEN_PALETTE = [0x5E7A4A, 0x547141, 0x678352, 0x4E6A3D];

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function easeInOutCubic(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function easeInOutSine(t) {
    const x = clamp(t, 0, 1);
    return 0.5 - 0.5 * Math.cos(Math.PI * x);
  }

  function easeInCubic(t) {
    const x = clamp(t, 0, 1);
    return x * x * x;
  }

  function easeOutBack(t) {
    const x = clamp(t, 0, 1);
    const c1 = 1.45;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  // Exact cubic-bezier(x1, y1, x2, y2) evaluation via Newton-Raphson
  function evalCubicBezier(x1, y1, x2, y2, xTarget) {
    const x = clamp(xTarget, 0, 1);
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    const cx = 3 * x1;
    const bx = 3 * (x2 - x1) - cx;
    const ax = 1 - cx - bx;
    for (let i = 0; i < 6; i += 1) {
      const xt = ((ax * t + bx) * t + cx) * t - x;
      const dxt = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(dxt) < 1e-6) break;
      t = clamp(t - xt / dxt, 0, 1);
    }
    const cy = 3 * y1;
    const by = 3 * (y2 - y1) - cy;
    const ay = 1 - cy - by;
    return ((ay * t + by) * t + cy) * t;
  }

  function hash1(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function hash2(x, z, seed = 0) {
    const s = Math.sin(x * 12.9898 + z * 78.233 + seed * 37.719) * 43758.5453;
    return s - Math.floor(s);
  }

  function angleDegToHour(angleDeg) {
    return (((20 + (angleDeg + 135) / 15) % 24) + 24) % 24;
  }

  function shortestDeltaDegToHour(currentAngleDeg, targetHour) {
    const curH = angleDegToHour(currentAngleDeg);
    const dh = (((targetHour - curH + 12) % 24) + 24) % 24 - 12;
    return dh * 15;
  }

  function computeNightFactor(hour) {
    const h = ((hour % 24) + 24) % 24;
    if (h >= 7 && h <= 18) return 0;
    if (h >= 21 || h <= 4) return 1;
    if (h < 7) return 1 - smoothstep(4, 7, h);
    return smoothstep(18, 21, h);
  }

  function computeWindowProb(hour) {
    const h = ((hour % 24) + 24) % 24;
    if (h >= 7 && h <= 17) return 0;
    if (h > 17 && h <= 21) return 0.55 * smoothstep(17, 21, h);
    if (h > 21 && h <= 23.5) return 0.55;
    // Wrap 23.5..24..3 continuously from 0.55 -> 0.20
    const hw = h < 7 ? h + 24 : h;
    if (hw > 23.5 && hw <= 27) {
      return lerp(0.55, 0.20, smoothstep(23.5, 27, hw));
    }
    // 3..7: 0.20 -> 0
    return 0.20 * (1 - smoothstep(3, 7, h));
  }

  function sampleBgColor(hour) {
    const h = ((hour % 24) + 24) % 24;
    let i = 0;
    while (i < BG_KEYS.length - 2 && h > BG_KEYS[i + 1][0]) i += 1;
    const [h0, c0] = BG_KEYS[i];
    const [h1, c1] = BG_KEYS[i + 1];
    const t = h1 > h0 ? clamp((h - h0) / (h1 - h0), 0, 1) : 0;

    const r0 = (c0 >> 16) & 255;
    const g0 = (c0 >> 8) & 255;
    const b0 = c0 & 255;
    const r1 = (c1 >> 16) & 255;
    const g1 = (c1 >> 8) & 255;
    const b1 = c1 & 255;

    const r = Math.round(lerp(r0, r1, t));
    const g = Math.round(lerp(g0, g1, t));
    const b = Math.round(lerp(b0, b1, t));

    const hex =
      '#' +
      ((1 << 24) | (r << 16) | (g << 8) | b)
        .toString(16)
        .slice(1)
        .toUpperCase();
    const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return { hex, brightness, r, g, b };
  }

  function sampleSunParams(hour, outColor) {
    const h = ((hour % 24) + 24) % 24;
    let i = 0;
    while (i < SUN_KEYS.length - 2 && h > SUN_KEYS[i + 1][0]) i += 1;
    const [h0, c0, int0, el0] = SUN_KEYS[i];
    const [h1, c1, int1, el1] = SUN_KEYS[i + 1];
    const t = h1 > h0 ? clamp((h - h0) / (h1 - h0), 0, 1) : 0;

    _tmpColA.setHex(c0);
    _tmpColB.setHex(c1);
    outColor.copy(_tmpColA).lerp(_tmpColB, t);
    return {
      intensity: lerp(int0, int1, t),
      elevDeg: lerp(el0, el1, t),
    };
  }

  function signedArea2D(pts) {
    let a = 0;
    const n = pts.length;
    for (let i = 0; i < n; i += 1) {
      const p = pts[i];
      const q = pts[(i + 1) % n];
      a += p[0] * q[1] - q[0] * p[1];
    }
    return a * 0.5;
  }

  function cleanPolygon(rawPts, minArea = 0.12) {
    if (!Array.isArray(rawPts) || rawPts.length < 3) return null;
    const pts = [];
    for (let i = 0; i < rawPts.length; i += 1) {
      const pt = rawPts[i];
      if (!pt || pt.length < 2) continue;
      const wx = Number(pt[0]) - HALF_BLOCK;
      const wz = Number(pt[1]) - HALF_BLOCK;
      if (!Number.isFinite(wx) || !Number.isFinite(wz)) continue;
      if (pts.length > 0) {
        const prev = pts[pts.length - 1];
        if (Math.hypot(wx - prev[0], wz - prev[1]) < 0.03) continue;
      }
      pts.push([wx, wz]);
    }
    while (
      pts.length > 2 &&
      Math.hypot(
        pts[pts.length - 1][0] - pts[0][0],
        pts[pts.length - 1][1] - pts[0][1]
      ) < 0.03
    ) {
      pts.pop();
    }
    if (pts.length < 3) return null;
    const area = signedArea2D(pts);
    if (Math.abs(area) < minArea) return null;
    return { pts, area };
  }

  function pointInPolygon(px, pz, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0];
      const zi = pts[i][1];
      const xj = pts[j][0];
      const zj = pts[j][1];
      const intersect =
        zi > pz !== zj > pz &&
        px < ((xj - xi) * (pz - zi)) / (zj - zi + 1e-12) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function polygonCentroid(pts) {
    let cx = 0;
    let cz = 0;
    for (let i = 0; i < pts.length; i += 1) {
      cx += pts[i][0];
      cz += pts[i][1];
    }
    const inv = 1 / pts.length;
    return [cx * inv, cz * inv];
  }

  function triangulateXZ(pts) {
    const contour = [];
    for (let i = 0; i < pts.length; i += 1) {
      contour.push(new THREE.Vector2(pts[i][0], pts[i][1]));
    }
    try {
      const tris = THREE.ShapeUtils.triangulateShape(contour, []);
      return tris && tris.length > 0 ? tris : null;
    } catch (_) {
      return null;
    }
  }

  function localToWorldXZ(lx, ly, lz, angleRad, out) {
    const c = Math.cos(angleRad);
    const s = Math.sin(angleRad);
    return out.set(lx * c + lz * s, ly, -lx * s + lz * c);
  }

  function worldToLocalXZ(wx, wy, wz, angleRad, out) {
    const c = Math.cos(-angleRad);
    const s = Math.sin(-angleRad);
    return out.set(wx * c + wz * s, wy, -wx * s + wz * c);
  }

  function getPlacesForIsland(islandId, data) {
    if (copy && copy.ISLANDS) {
      let entry = null;
      if (Array.isArray(copy.ISLANDS)) {
        entry = copy.ISLANDS.find((it) => it && it.id === islandId) || null;
      } else if (copy.ISLANDS[islandId]) {
        entry = copy.ISLANDS[islandId];
      }
      if (entry && Array.isArray(entry.places) && entry.places.length > 0) {
        return entry.places.map((p) => ({
          id: p.id,
          hour: typeof p.hour === 'number' ? p.hour : 20,
          name: p.name || p.id,
        }));
      }
    }
    const anchorIds = Object.keys((data && data.anchors) || {});
    return anchorIds.map((id) => ({ id, hour: 20, name: id }));
  }

  function resolveInitialIslandId() {
    if (copy && Array.isArray(copy.ISLANDS) && copy.ISLANDS.length > 0) {
      for (let i = 0; i < copy.ISLANDS.length; i += 1) {
        const id = copy.ISLANDS[i].id;
        if (islandsData && islandsData[id]) return id;
      }
    }
    const keys = Object.keys(islandsData || {});
    return keys[0] || 'yamagata';
  }

  // =========================================================================
  // 2. Reusable Temp Objects & Shared Glow Sprite Texture
  // =========================================================================
  const _tmpColA = new THREE.Color();
  const _tmpColB = new THREE.Color();
  const _tmpColC = new THREE.Color();
  const _tmpVecA = new THREE.Vector3();
  const _tmpVecB = new THREE.Vector3();
  const _tmpVecC = new THREE.Vector3();
  const _tmpVecD = new THREE.Vector3();
  const _tmpProj = new THREE.Vector3();
  const _tmpMat4 = new THREE.Matrix4();
  const _tmpInvMat4 = new THREE.Matrix4();
  const _tmpQuat = new THREE.Quaternion();
  const _tmpScale = new THREE.Vector3();
  const _tmpRay = new THREE.Ray();
  const _tmpRaycaster = new THREE.Raycaster();
  const _tmpNdc = new THREE.Vector2();
  const _tmpBox = new THREE.Box3();
  const _tmpHitPt = new THREE.Vector3();

  function createRadialGlowTexture() {
    const size = 64;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(
        size * 0.5,
        size * 0.5,
        0,
        size * 0.5,
        size * 0.5,
        size * 0.5
      );
      grad.addColorStop(0.0, 'rgba(255, 224, 175, 1.0)');
      grad.addColorStop(0.24, 'rgba(255, 198, 132, 0.65)');
      grad.addColorStop(0.55, 'rgba(255, 176, 102, 0.18)');
      grad.addColorStop(1.0, 'rgba(255, 160, 80, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  // =========================================================================
  // 3. Renderer, Scene, Camera & Lighting Setup
  // =========================================================================
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    stencil: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();

  let viewWidth = Math.max(1, canvas.clientWidth || window.innerWidth || 1440);
  let viewHeight = Math.max(1, canvas.clientHeight || window.innerHeight || 900);
  renderer.setSize(viewWidth, viewHeight, false);

  const camera = new THREE.PerspectiveCamera(
    ORBIT_FOV,
    viewWidth / viewHeight,
    1.5,
    2400
  );

  const sunLight = new THREE.DirectionalLight(0xffffff, 2.2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -84;
  sunLight.shadow.camera.right = 84;
  sunLight.shadow.camera.top = 84;
  sunLight.shadow.camera.bottom = -84;
  sunLight.shadow.camera.near = 15;
  sunLight.shadow.camera.far = 360;
  sunLight.shadow.bias = -0.00055;
  sunLight.shadow.normalBias = 0.08;
  sunLight.shadow.radius = 2.0;
  sunLight.position.set(-70, 120, 95);
  scene.add(sunLight);
  scene.add(sunLight.target);

  const hemiLight = new THREE.HemisphereLight(0xA3B3DD, 0x2A2F3A, 0.7);
  scene.add(hemiLight);

  const cityGroup = new THREE.Group();
  scene.add(cityGroup);

  const sharedGlowTex = createRadialGlowTexture();

  // Shared uniforms updated every frame across active island materials
  const sharedUniforms = {
    uTime: { value: 0 },
    uBuildTime: { value: reducedMotion ? 20 : 0 },
    uNight: { value: 0 },
    uWindowProb: { value: 0 },
    uHoverDistrict: { value: -1 },
    uHoverMix: { value: 0 },
  };

  // =========================================================================
  // 4. Shader Extension Helpers
  // =========================================================================
  function attachNightTintShader(material, strength = 1.0, cacheKey = 'sleepless-night-tint') {
    const k = `${cacheKey}-${strength.toFixed(2)}`;
    material.customProgramCacheKey = () => k;
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uNight = sharedUniforms.uNight;
      shader.fragmentShader =
        `uniform float uNight;\n` + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 _ntBaseCol = diffuseColor.rgb;`
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += _ntBaseCol * vec3(0.55, 0.62, 0.95) * ${(0.32 * strength).toFixed(4)} * uNight;`
      );
    };
    return material;
  }

  function attachWaterShader(material) {
    material.customProgramCacheKey = () => 'sleepless-water-v1';
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uNight = sharedUniforms.uNight;
      shader.uniforms.uTime = sharedUniforms.uTime;
      shader.vertexShader =
        `varying vec3 vWaterLocalPos;\n` + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vWaterLocalPos = position;`
      );
      shader.fragmentShader =
        `uniform float uNight;\nuniform float uTime;\nvarying vec3 vWaterLocalPos;\n` +
        shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float w1 = sin(vWaterLocalPos.x * 0.42 + uTime * 0.9) * cos(vWaterLocalPos.z * 0.37 - uTime * 0.7);
        float w2 = sin((vWaterLocalPos.x + vWaterLocalPos.z) * 0.25 + uTime * 0.55);
        float ripple = 0.5 + 0.5 * (w1 * 0.6 + w2 * 0.4);
        diffuseColor.rgb *= mix(0.94, 1.07, ripple);
        vec3 _waterBase = diffuseColor.rgb;`
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float shimmer = 0.04 + 0.04 * sin(vWaterLocalPos.x * 0.55 - vWaterLocalPos.z * 0.45 + uTime * 1.1);
        totalEmissiveRadiance += _waterBase * vec3(0.55, 0.62, 0.95) * (0.28 + shimmer) * uNight;`
      );
    };
    return material;
  }

  function createBuildingsMaterial() {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.86,
      metalness: 0.04,
    });
    mat.customProgramCacheKey = () => 'sleepless-buildings-v1';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uBuildTime = sharedUniforms.uBuildTime;
      shader.uniforms.uNight = sharedUniforms.uNight;
      shader.uniforms.uWindowProb = sharedUniforms.uWindowProb;
      shader.uniforms.uHoverDistrict = sharedUniforms.uHoverDistrict;
      shader.uniforms.uHoverMix = sharedUniforms.uHoverMix;

      shader.vertexShader =
        `attribute float aWallU;
        attribute float aBldgH;
        attribute float aLocalY;
        attribute float aSeed;
        attribute float aDistrict;
        attribute vec2 aRise;
        uniform float uBuildTime;
        varying float vWallU;
        varying float vBldgH;
        varying float vLocalY;
        varying float vSeed;
        varying float vDistrict;\n` + shader.vertexShader;

      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float _riseT = clamp((uBuildTime - aRise.x) / max(aRise.y, 0.001), 0.0, 1.0);
        float _invT = 1.0 - _riseT;
        float _easeRise = 1.0 - _invT * _invT * _invT * _invT;
        if (uBuildTime < aRise.x) {
          transformed.y = -0.15;
        } else if (transformed.y > 0.0) {
          transformed.y *= _easeRise;
        }
        vWallU = aWallU;
        vBldgH = aBldgH;
        vLocalY = aLocalY;
        vSeed = aSeed;
        vDistrict = aDistrict;`
      );

      shader.fragmentShader =
        `uniform float uNight;
        uniform float uWindowProb;
        uniform float uHoverDistrict;
        uniform float uHoverMix;
        varying float vWallU;
        varying float vBldgH;
        varying float vLocalY;
        varying float vSeed;
        varying float vDistrict;
        float _hashWin(vec3 p) {
          p = fract(p * vec3(0.1031, 0.1030, 0.0973));
          p += dot(p, p.yxz + 33.33);
          return fract((p.x + p.y) * p.z);
        }\n` + shader.fragmentShader;

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 _baseWallCol = diffuseColor.rgb;
        float _isHoverDist = (uHoverDistrict >= -0.5 && abs(vDistrict - uHoverDistrict) < 0.25) ? 1.0 : 0.0;
        float _dimFactor = (uHoverDistrict >= -0.5) ? mix(1.0, mix(0.60, 1.0, _isHoverDist), uHoverMix) : 1.0;

        float _winMask = 0.0;
        float _winLit = 0.0;
        float _winWarmth = 0.5;
        if (vWallU >= 0.0 && vLocalY > 0.7 && vLocalY < (vBldgH - 0.5)) {
          float _uScaled = vWallU / 0.9;
          float _vScaled = vLocalY / 1.2;
          float _colIdx = floor(_uScaled);
          float _rowIdx = floor(_vScaled);
          float _uCell = fract(_uScaled);
          float _vCell = fract(_vScaled);
          float _fwU = min(fwidth(_uScaled) * 0.7, 0.12);
          float _fwV = min(fwidth(_vScaled) * 0.7, 0.12);
          float _inX = smoothstep(0.25 - _fwU, 0.25 + _fwU, _uCell) *
                       (1.0 - smoothstep(0.75 - _fwU, 0.75 + _fwU, _uCell));
          float _inY = smoothstep(0.19 - _fwV, 0.19 + _fwV, _vCell) *
                       (1.0 - smoothstep(0.81 - _fwV, 0.81 + _fwV, _vCell));
          _winMask = _inX * _inY;

          float _rnd = _hashWin(vec3(_colIdx, _rowIdx, vSeed));
          _winWarmth = _hashWin(vec3(_colIdx + 17.0, _rowIdx + 31.0, vSeed));
          float _probLit = smoothstep(_rnd - 0.035, _rnd + 0.035, uWindowProb);
          float _hoverLit = _isHoverDist * uHoverMix * smoothstep(0.10, 0.85, 1.0 - _rnd * 0.72);
          _winLit = clamp(max(_probLit, _hoverLit), 0.0, 1.0);
        }

        diffuseColor.rgb *= mix(1.0, 0.72, _winMask * (1.0 - _winLit));
        diffuseColor.rgb *= _dimFactor;`
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        vec3 _nightTint = _baseWallCol * vec3(0.55, 0.62, 0.95) * 0.32 * uNight;
        vec3 _winCol = mix(vec3(1.0, 0.56, 0.21), vec3(1.0, 0.69, 0.33), _winWarmth);
        vec3 _winEmit = _winCol * (_winMask * _winLit * 1.30);
        totalEmissiveRadiance += (_nightTint + _winEmit) * _dimFactor;`
      );
    };
    return mat;
  }

  function createBuildingsDepthMaterial() {
    const mat = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
    });
    mat.customProgramCacheKey = () => 'sleepless-buildings-depth-v1';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uBuildTime = sharedUniforms.uBuildTime;
      shader.vertexShader =
        `attribute vec2 aRise;
        uniform float uBuildTime;\n` + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float _riseT = clamp((uBuildTime - aRise.x) / max(aRise.y, 0.001), 0.0, 1.0);
        float _invT = 1.0 - _riseT;
        float _easeRise = 1.0 - _invT * _invT * _invT * _invT;
        if (uBuildTime < aRise.x) {
          transformed.y = -0.15;
        } else if (transformed.y > 0.0) {
          transformed.y *= _easeRise;
        }`
      );
    };
    return mat;
  }

  function createBillboardGlowMaterial(colorHex, initialOpacity = 0) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMap: { value: sharedGlowTex },
        uColor: { value: new THREE.Color(colorHex) },
        uOpacity: { value: initialOpacity },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          #ifdef USE_INSTANCING
            vec4 mvCenter = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0);
            float sx = length(instanceMatrix[0].xyz);
            vec4 mvPos = mvCenter + vec4(position.xy * sx, 0.0, 0.0);
          #else
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          #endif
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          vec4 tex = texture2D(uMap, vUv);
          float alpha = tex.a * uOpacity;
          if (alpha < 0.004) discard;
          gl_FragColor = vec4(uColor * tex.rgb * alpha, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
  }

  // =========================================================================
  // 5. Geometry Builder Helpers (Verified Normals & Zero Z-Fighting)
  // =========================================================================
  function createSimpleMeshBuilder() {
    const pos = [];
    const norm = [];
    const col = [];

    function pushTri(ax, ay, az, bx, by, bz, cx, cy, cz, nx, ny, nz, r, g, b) {
      pos.push(ax, ay, az, bx, by, bz, cx, cy, cz);
      norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
      col.push(r, g, b, r, g, b, r, g, b);
    }

    function pushQuad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, nx, ny, nz, r, g, b) {
      pushTri(ax, ay, az, bx, by, bz, cx, cy, cz, nx, ny, nz, r, g, b);
      pushTri(ax, ay, az, cx, cy, cz, dx, dy, dz, nx, ny, nz, r, g, b);
    }

    function pushHorizontalPoly(pts, y, r, g, b) {
      const tris = triangulateXZ(pts);
      if (!tris) return;
      for (let i = 0; i < tris.length; i += 1) {
        const [ia, ib, ic] = tris[i];
        const pa = pts[ia];
        const pb = pts[ib];
        const pc = pts[ic];
        // Verify cross product Y > 0 so face points +Y (upward)
        const e1x = pc[0] - pa[0];
        const e1z = pc[1] - pa[1];
        const e2x = pb[0] - pa[0];
        const e2z = pb[1] - pa[1];
        const crossY = e1z * e2x - e1x * e2z;
        if (crossY >= 0) {
          pushTri(pa[0], y, pa[1], pc[0], y, pc[1], pb[0], y, pb[1], 0, 1, 0, r, g, b);
        } else {
          pushTri(pa[0], y, pa[1], pb[0], y, pb[1], pc[0], y, pc[1], 0, 1, 0, r, g, b);
        }
      }
    }

    function build() {
      if (pos.length === 0) return null;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      geo.computeBoundingSphere();
      return geo;
    }

    return { pushTri, pushQuad, pushHorizontalPoly, build, count: () => pos.length / 9 };
  }

  function mergeIntervals1D(intervals) {
    if (intervals.length === 0) return [];
    const sorted = intervals
      .map(([a, b]) => [clamp(Math.min(a, b), -HALF_BLOCK, HALF_BLOCK), clamp(Math.max(a, b), -HALF_BLOCK, HALF_BLOCK)])
      .filter(([a, b]) => b - a > 0.15)
      .sort((u, v) => u[0] - v[0]);
    if (sorted.length === 0) return [];
    const merged = [sorted[0]];
    for (let i = 1; i < sorted.length; i += 1) {
      const prev = merged[merged.length - 1];
      const cur = sorted[i];
      if (cur[0] <= prev[1] + 0.35) {
        prev[1] = Math.max(prev[1], cur[1]);
      } else {
        merged.push(cur);
      }
    }
    return merged;
  }

  function complementIntervals1D(waterIntervals) {
    const land = [];
    let cursor = -HALF_BLOCK;
    for (let i = 0; i < waterIntervals.length; i += 1) {
      const [a, b] = waterIntervals[i];
      if (a - cursor > 0.08) land.push([cursor, a]);
      cursor = Math.max(cursor, b);
    }
    if (HALF_BLOCK - cursor > 0.08) land.push([cursor, HALF_BLOCK]);
    return land;
  }

  function buildRoadRibbonGeometry(roads, isPavement, isRural) {
    const b = createSimpleMeshBuilder();
    const y = isPavement ? 0.06 : 0.08;
    const paveCol = new THREE.Color(0xA6A49D);
    const asphaltCol = new THREE.Color(0x3A3D42);
    const pathCol = new THREE.Color(isRural ? 0x7A7368 : 0x52555C);

    for (let rIdx = 0; rIdx < roads.length; rIdx += 1) {
      const road = roads[rIdx];
      if (!road || !Array.isArray(road.p) || road.p.length < 2) continue;
      const baseW = Number(road.w) || 1.5;
      const isPath = road.k === 'p';
      const halfW = (isPavement ? baseW + (isPath ? 0.45 : 1.0) : baseW) * 0.5;
      if (halfW <= 0.05) continue;

      const pts = [];
      for (let i = 0; i < road.p.length; i += 1) {
        const pt = road.p[i];
        if (!pt || pt.length < 2) continue;
        const wx = clamp(Number(pt[0]) - HALF_BLOCK, -HALF_BLOCK + 0.1, HALF_BLOCK - 0.1);
        const wz = clamp(Number(pt[1]) - HALF_BLOCK, -HALF_BLOCK + 0.1, HALF_BLOCK - 0.1);
        if (!Number.isFinite(wx) || !Number.isFinite(wz)) continue;
        if (pts.length > 0) {
          const prev = pts[pts.length - 1];
          if (Math.hypot(wx - prev[0], wz - prev[1]) < 0.08) continue;
        }
        pts.push([wx, wz]);
      }
      if (pts.length < 2) continue;

      const col = isPavement ? paveCol : isPath ? pathCol : asphaltCol;
      const tierLift = road.k === 'a' ? 0.005 : road.k === 's' ? 0.0 : -0.005;
      const roadY = y + tierLift;
      const segDirs = [];
      for (let i = 0; i < pts.length - 1; i += 1) {
        const dx = pts[i + 1][0] - pts[i][0];
        const dz = pts[i + 1][1] - pts[i][1];
        const len = Math.hypot(dx, dz) || 1;
        segDirs.push([dx / len, dz / len]);
      }

      const leftPts = [];
      const rightPts = [];
      for (let i = 0; i < pts.length; i += 1) {
        let nx = 0;
        let nz = 0;
        let scale = 1;
        if (i === 0) {
          nx = -segDirs[0][1];
          nz = segDirs[0][0];
        } else if (i === pts.length - 1) {
          const d = segDirs[segDirs.length - 1];
          nx = -d[1];
          nz = d[0];
        } else {
          const d0 = segDirs[i - 1];
          const d1 = segDirs[i];
          const n0x = -d0[1];
          const n0z = d0[0];
          const n1x = -d1[1];
          const n1z = d1[0];
          const mx = n0x + n1x;
          const mz = n0z + n1z;
          const mLen = Math.hypot(mx, mz);
          if (mLen < 0.2) {
            nx = n1x;
            nz = n1z;
          } else {
            nx = mx / mLen;
            nz = mz / mLen;
            const dot = clamp(nx * n1x + nz * n1z, 0.55, 1.0);
            scale = Math.min(1.45, 1 / dot);
          }
        }
        const off = halfW * scale;
        leftPts.push([
          clamp(pts[i][0] + nx * off, -HALF_BLOCK + 0.05, HALF_BLOCK - 0.05),
          clamp(pts[i][1] + nz * off, -HALF_BLOCK + 0.05, HALF_BLOCK - 0.05),
        ]);
        rightPts.push([
          clamp(pts[i][0] - nx * off, -HALF_BLOCK + 0.05, HALF_BLOCK - 0.05),
          clamp(pts[i][1] - nz * off, -HALF_BLOCK + 0.05, HALF_BLOCK - 0.05),
        ]);
      }

      for (let i = 0; i < pts.length - 1; i += 1) {
        const l0 = leftPts[i];
        const r0 = rightPts[i];
        const l1 = leftPts[i + 1];
        const r1 = rightPts[i + 1];
        // Verify upward +Y normal: (r0 - l0) x (l1 - l0) -> ensure +Y
        const e1x = r0[0] - l0[0];
        const e1z = r0[1] - l0[1];
        const e2x = l1[0] - l0[0];
        const e2z = l1[1] - l0[1];
        const crossY = e1z * e2x - e1x * e2z;
        if (crossY >= 0) {
          b.pushQuad(
            l0[0], roadY, l0[1],
            r0[0], roadY, r0[1],
            r1[0], roadY, r1[1],
            l1[0], roadY, l1[1],
            0, 1, 0,
            col.r, col.g, col.b
          );
        } else {
          b.pushQuad(
            l0[0], roadY, l0[1],
            l1[0], roadY, l1[1],
            r1[0], roadY, r1[1],
            r0[0], roadY, r0[1],
            0, 1, 0,
            col.r, col.g, col.b
          );
        }
      }
    }

    return b.build();
  }

  // Stylized 2-tier architectural conifer/canopy foliage geometry
  function createTreeFoliageGeometry() {
    const pos = [];
    const norm = [];
    const segs = 7;

    function addCone(yBot, yTop, rBot, rTop) {
      const dy = yTop - yBot;
      const dr = rBot - rTop;
      const len = Math.hypot(dy, dr) || 1;
      const nY = dr / len;
      const nR = dy / len;
      for (let i = 0; i < segs; i += 1) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const c0 = Math.cos(a0);
        const s0 = Math.sin(a0);
        const c1 = Math.cos(a1);
        const s1 = Math.sin(a1);
        const am = (a0 + a1) * 0.5;
        const nx = Math.cos(am) * nR;
        const nz = Math.sin(am) * nR;

        // Outward CCW in right-handed XZ (angle increases around +Y -> swap a0/a1 for outward normal)
        const b0x = rBot * c0;
        const b0z = rBot * s0;
        const b1x = rBot * c1;
        const b1z = rBot * s1;
        const t0x = rTop * c0;
        const t0z = rTop * s0;
        const t1x = rTop * c1;
        const t1z = rTop * s1;

        if (rTop > 0.01) {
          pos.push(
            b0x, yBot, b0z, t0x, yTop, t0z, t1x, yTop, t1z,
            b0x, yBot, b0z, t1x, yTop, t1z, b1x, yBot, b1z
          );
          for (let k = 0; k < 6; k += 1) norm.push(nx, nY, nz);
        } else {
          pos.push(b0x, yBot, b0z, 0, yTop, 0, b1x, yBot, b1z);
          for (let k = 0; k < 3; k += 1) norm.push(nx, nY, nz);
        }
        // Bottom cap for clean underside
        pos.push(0, yBot, 0, b0x, yBot, b0z, b1x, yBot, b1z);
        for (let k = 0; k < 3; k += 1) norm.push(0, -1, 0);
      }
    }

    // Two layered tiers sitting cleanly above trunk (y = 0.7..2.95)
    addCone(0.75, 2.05, 0.96, 0.28);
    addCone(1.55, 2.95, 0.72, 0.0);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    geo.computeBoundingSphere();
    return geo;
  }

  function createCarGeometry() {
    const pos = [];
    const norm = [];
    function addBox(cx, cy, cz, sx, sy, sz) {
      const g = new THREE.BoxGeometry(sx, sy, sz);
      const nonIdx = g.index ? g.toNonIndexed() : g;
      const p = nonIdx.attributes.position;
      const n = nonIdx.attributes.normal;
      for (let i = 0; i < p.count; i += 1) {
        pos.push(p.getX(i) + cx, p.getY(i) + cy, p.getZ(i) + cz);
        norm.push(n.getX(i), n.getY(i), n.getZ(i));
      }
      g.dispose();
      if (nonIdx !== g) nonIdx.dispose();
    }
    // Lower body + upper cabin (length along +Z, width along X)
    addBox(0, 0.24, 0, 0.56, 0.34, 1.18);
    addBox(0, 0.50, -0.06, 0.46, 0.24, 0.62);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    geo.computeBoundingSphere();
    return geo;
  }

  // =========================================================================
  // 6. Island Builder (Full Scene Construction + Resource Tracking)
  // =========================================================================
  function buildIsland(islandId) {
    const data = islandsData[islandId] || {
      id: islandId,
      isTallIsland: false,
      maxHeight: 20,
      waterLevel: -3.0,
      anchors: {},
      buildings: [],
      roads: [],
      water: [],
      green: [],
      bridges: [],
      trees: [],
      special: {},
    };

    const group = new THREE.Group();
    const geometries = [];
    const materials = [];
    const trackGeo = (g) => {
      if (g) geometries.push(g);
      return g;
    };
    const trackMat = (m) => {
      if (m) materials.push(m);
      return m;
    };

    const waterLevel = typeof data.waterLevel === 'number' ? data.waterLevel : -3.0;
    const isTallIsland = Boolean(data.isTallIsland);
    const places = getPlacesForIsland(islandId, data);
    const placeIds = places.map((p) => p.id);

    // -----------------------------------------------------------------------
    // 6A. Clean & Snap Water Polygons
    // -----------------------------------------------------------------------
    const waterPolys = [];
    const edgeWaterIntervals = {
      north: [], // z = -50, t = x
      south: [], // z = +50, t = x
      west: [],  // x = -50, t = z
      east: [],  // x = +50, t = z
    };
    const BOUND_SNAP = 0.85;

    const rawWater = Array.isArray(data.water) ? data.water : [];
    for (let i = 0; i < rawWater.length; i += 1) {
      const cleaned = cleanPolygon(rawWater[i] && rawWater[i].p, 0.2);
      if (!cleaned) continue;
      const pts = cleaned.pts.map(([wx, wz]) => [
        Math.abs(wx + HALF_BLOCK) < BOUND_SNAP
          ? -HALF_BLOCK
          : Math.abs(wx - HALF_BLOCK) < BOUND_SNAP
            ? HALF_BLOCK
            : clamp(wx, -HALF_BLOCK, HALF_BLOCK),
        Math.abs(wz + HALF_BLOCK) < BOUND_SNAP
          ? -HALF_BLOCK
          : Math.abs(wz - HALF_BLOCK) < BOUND_SNAP
            ? HALF_BLOCK
            : clamp(wz, -HALF_BLOCK, HALF_BLOCK),
      ]);
      // Ensure negative signed area in (x, z) so embankment wall normals point INWARD into water
      if (signedArea2D(pts) > 0) pts.reverse();
      waterPolys.push(pts);

      // Collect boundary segments for cutting open cake sides cleanly
      for (let j = 0; j < pts.length; j += 1) {
        const a = pts[j];
        const b = pts[(j + 1) % pts.length];
        if (Math.abs(a[1] + HALF_BLOCK) < 0.05 && Math.abs(b[1] + HALF_BLOCK) < 0.05) {
          edgeWaterIntervals.north.push([a[0], b[0]]);
        } else if (Math.abs(a[1] - HALF_BLOCK) < 0.05 && Math.abs(b[1] - HALF_BLOCK) < 0.05) {
          edgeWaterIntervals.south.push([a[0], b[0]]);
        } else if (Math.abs(a[0] + HALF_BLOCK) < 0.05 && Math.abs(b[0] + HALF_BLOCK) < 0.05) {
          edgeWaterIntervals.west.push([a[1], b[1]]);
        } else if (Math.abs(a[0] - HALF_BLOCK) < 0.05 && Math.abs(b[0] - HALF_BLOCK) < 0.05) {
          edgeWaterIntervals.east.push([a[1], b[1]]);
        }
      }
    }

    function isPointInWater(wx, wz) {
      for (let i = 0; i < waterPolys.length; i += 1) {
        if (pointInPolygon(wx, wz, waterPolys[i])) return true;
      }
      return false;
    }

    const hasWater = waterPolys.length > 0;

    // -----------------------------------------------------------------------
    // 6B. Stencil Water Portal Mask + Top Ground Plane + Recessed Water
    // -----------------------------------------------------------------------
    if (hasWater) {
      const maskBuilder = createSimpleMeshBuilder();
      const surfBuilder = createSimpleMeshBuilder();
      const embBuilder = createSimpleMeshBuilder();

      const copingCol = new THREE.Color(0x7B7F86);
      const wallCol = new THREE.Color(0x4E535B);
      const wetCol = new THREE.Color(0x37414B);

      for (let i = 0; i < waterPolys.length; i += 1) {
        const pts = waterPolys[i];
        maskBuilder.pushHorizontalPoly(pts, 0.0, 1, 1, 1);
        surfBuilder.pushHorizontalPoly(pts, waterLevel, 1, 1, 1);

        // Embankment inner walls along non-boundary edges
        for (let j = 0; j < pts.length; j += 1) {
          const a = pts[j];
          const b = pts[(j + 1) % pts.length];
          const onNorth = Math.abs(a[1] + HALF_BLOCK) < 0.05 && Math.abs(b[1] + HALF_BLOCK) < 0.05;
          const onSouth = Math.abs(a[1] - HALF_BLOCK) < 0.05 && Math.abs(b[1] - HALF_BLOCK) < 0.05;
          const onWest = Math.abs(a[0] + HALF_BLOCK) < 0.05 && Math.abs(b[0] + HALF_BLOCK) < 0.05;
          const onEast = Math.abs(a[0] - HALF_BLOCK) < 0.05 && Math.abs(b[0] - HALF_BLOCK) < 0.05;
          if (onNorth || onSouth || onWest || onEast) continue;

          const dx = b[0] - a[0];
          const dz = b[1] - a[1];
          const len = Math.hypot(dx, dz);
          if (len < 0.04) continue;
          // With signedArea < 0, (+dz, 0, -dx) points INWARD into the water!
          const nx = dz / len;
          const nz = -dx / len;

          const yMid1 = Math.max(waterLevel, -0.45);
          const yMid2 = Math.min(yMid1, waterLevel + 0.55);
          const yBot = waterLevel - 0.35;

          // Upper stone coping strip
          embBuilder.pushQuad(
            a[0], 0.01, a[1],
            b[0], 0.01, b[1],
            b[0], yMid1, b[1],
            a[0], yMid1, a[1],
            nx, 0, nz,
            copingCol.r, copingCol.g, copingCol.b
          );
          // Main seawall stone
          if (yMid1 > yMid2 + 0.02) {
            embBuilder.pushQuad(
              a[0], yMid1, a[1],
              b[0], yMid1, b[1],
              b[0], yMid2, b[1],
              a[0], yMid2, a[1],
              nx, 0, nz,
              wallCol.r, wallCol.g, wallCol.b
            );
          }
          // Waterline wet stone band
          embBuilder.pushQuad(
            a[0], yMid2, a[1],
            b[0], yMid2, b[1],
            b[0], yBot, b[1],
            a[0], yBot, a[1],
            nx, 0, nz,
            wetCol.r, wetCol.g, wetCol.b
          );
        }
      }

      const maskGeo = trackGeo(maskBuilder.build());
      if (maskGeo) {
        const maskMat = trackMat(
          new THREE.MeshBasicMaterial({
            colorWrite: false,
            depthWrite: false,
            depthTest: false,
            stencilWrite: true,
            stencilWriteMask: 0xff,
            stencilRef: 1,
            stencilFunc: THREE.AlwaysStencilFunc,
            stencilFail: THREE.KeepStencilOp,
            stencilZFail: THREE.KeepStencilOp,
            stencilZPass: THREE.ReplaceStencilOp,
          })
        );
        const maskMesh = new THREE.Mesh(maskGeo, maskMat);
        maskMesh.renderOrder = -2;
        maskMesh.frustumCulled = false;
        group.add(maskMesh);
      }

      const surfGeo = trackGeo(surfBuilder.build());
      if (surfGeo) {
        const waterMat = trackMat(
          attachWaterShader(
            new THREE.MeshStandardMaterial({
              color: 0x2E5868,
              roughness: 0.24,
              metalness: 0.14,
            })
          )
        );
        const waterMesh = new THREE.Mesh(surfGeo, waterMat);
        waterMesh.receiveShadow = true;
        waterMesh.castShadow = false;
        group.add(waterMesh);
      }

      const embGeo = trackGeo(embBuilder.build());
      if (embGeo) {
        const embMat = trackMat(
          attachNightTintShader(
            new THREE.MeshStandardMaterial({
              color: 0xffffff,
              vertexColors: true,
              roughness: 0.9,
              metalness: 0.04,
            }),
            0.95,
            'sleepless-embankment'
          )
        );
        const embMesh = new THREE.Mesh(embGeo, embMat);
        embMesh.receiveShadow = true;
        embMesh.castShadow = false;
        group.add(embMesh);
      }
    }

    // Top Ground Plane at y = 0 (stencil-clipped around water polygons!)
    const groundGeo = trackGeo(new THREE.PlaneGeometry(100, 100));
    groundGeo.rotateX(-Math.PI / 2);
    const groundColorHex = isTallIsland ? 0x52565C : 0x565754;
    const groundMatOpts = {
      color: groundColorHex,
      roughness: 0.94,
      metalness: 0.02,
    };
    if (hasWater) {
      groundMatOpts.stencilWrite = true;
      groundMatOpts.stencilWriteMask = 0x00;
      groundMatOpts.stencilRef = 1;
      groundMatOpts.stencilFunc = THREE.NotEqualStencilFunc;
      groundMatOpts.stencilFail = THREE.KeepStencilOp;
      groundMatOpts.stencilZFail = THREE.KeepStencilOp;
      groundMatOpts.stencilZPass = THREE.KeepStencilOp;
    }
    const groundMat = trackMat(
      attachNightTintShader(
        new THREE.MeshStandardMaterial(groundMatOpts),
        0.85,
        hasWater ? 'sleepless-ground-stencil' : 'sleepless-ground'
      )
    );
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.renderOrder = -1;
    groundMesh.receiveShadow = true;
    groundMesh.castShadow = false;
    group.add(groundMesh);

    // -----------------------------------------------------------------------
    // 6C. Cake Base Outer Sides (Stone Strip + 3 Earth Bands + Water Cutouts)
    // -----------------------------------------------------------------------
    const sideBuilder = createSimpleMeshBuilder();
    const stoneRimCol = new THREE.Color(0x3E4147);
    const earth1Col = new THREE.Color(0x6B5848);
    const earth2Col = new THREE.Color(0x57483C);
    const earth3Col = new THREE.Color(0x463A31);
    const waterCutCol = new THREE.Color(0x234A59);
    const bedCol = new THREE.Color(0x3C342D);
    const bottomCapCol = new THREE.Color(0x2E2722);

    const landBands = [
      [0.0, -1.0, stoneRimCol],
      [-1.0, -2.55, earth1Col],
      [-2.55, -4.25, earth2Col],
      [-4.25, -BASE_DEPTH, earth3Col],
    ];
    const waterCutDepth = Math.max(-BASE_DEPTH + 0.8, waterLevel - 1.15);
    const waterBands = [
      [waterLevel, waterCutDepth, waterCutCol],
      [waterCutDepth, -BASE_DEPTH, bedCol],
    ];

    // Verified outward CCW quad winding for each of the 4 outer faces:
    // (P1 - P0) x (P2 - P0) = (dx, 0, dz) x (0, -H, 0) = (+H*dz, 0, -H*dx)
    // - North (normal 0, 0, -1): x increases (tStart -> tEnd)
    // - South (normal 0, 0, +1): x decreases (tEnd -> tStart)
    // - East  (normal +1, 0, 0): z increases (tStart -> tEnd)
    // - West  (normal -1, 0, 0): z decreases (tEnd -> tStart)
    function emitOuterSideVerified(edgeKey, isSouthOrWest, makeXZ, nx, nz) {
      const wIntervals = mergeIntervals1D(edgeWaterIntervals[edgeKey]);
      const lIntervals = complementIntervals1D(wIntervals);

      function emitSpan(tStart, tEnd, bands) {
        const a = isSouthOrWest ? tEnd : tStart;
        const b = isSouthOrWest ? tStart : tEnd;
        const [x0, z0] = makeXZ(a);
        const [x1, z1] = makeXZ(b);
        for (let bIdx = 0; bIdx < bands.length; bIdx += 1) {
          const [yTop, yBot, c] = bands[bIdx];
          if (yTop <= yBot + 0.02) continue;
          sideBuilder.pushQuad(
            x0, yTop, z0,
            x1, yTop, z1,
            x1, yBot, z1,
            x0, yBot, z0,
            nx, 0, nz,
            c.r, c.g, c.b
          );
        }
      }

      for (let i = 0; i < lIntervals.length; i += 1) {
        emitSpan(lIntervals[i][0], lIntervals[i][1], landBands);
      }
      for (let i = 0; i < wIntervals.length; i += 1) {
        emitSpan(wIntervals[i][0], wIntervals[i][1], waterBands);
      }
    }

    // North: z = -50, x increases -> normal (0, 0, -1)
    emitOuterSideVerified('north', false, (t) => [t, -HALF_BLOCK], 0, -1);
    // South: z = +50, x decreases -> normal (0, 0, +1)
    emitOuterSideVerified('south', true, (t) => [t, HALF_BLOCK], 0, 1);
    // East:  x = +50, z increases -> normal (+1, 0, 0)
    emitOuterSideVerified('east', false, (t) => [HALF_BLOCK, t], 1, 0);
    // West:  x = -50, z decreases -> normal (-1, 0, 0)
    emitOuterSideVerified('west', true, (t) => [-HALF_BLOCK, t], -1, 0);

    // Underside cap at y = -6 (normal 0, -1, 0)
    sideBuilder.pushQuad(
      -HALF_BLOCK, -BASE_DEPTH, -HALF_BLOCK,
      HALF_BLOCK, -BASE_DEPTH, -HALF_BLOCK,
      HALF_BLOCK, -BASE_DEPTH, HALF_BLOCK,
      -HALF_BLOCK, -BASE_DEPTH, HALF_BLOCK,
      0, -1, 0,
      bottomCapCol.r, bottomCapCol.g, bottomCapCol.b
    );

    const sideGeo = trackGeo(sideBuilder.build());
    if (sideGeo) {
      const sideMat = trackMat(
        attachNightTintShader(
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            vertexColors: true,
            roughness: 0.92,
            metalness: 0.02,
          }),
          1.0,
          'sleepless-cake-sides'
        )
      );
      const sideMesh = new THREE.Mesh(sideGeo, sideMat);
      sideMesh.receiveShadow = true;
      sideMesh.castShadow = false;
      group.add(sideMesh);
    }

    // -----------------------------------------------------------------------
    // 6D. Green Parks, Forests (Stencil-Carved Around Water) & Pine Islets
    // -----------------------------------------------------------------------
    const landGreenBuilder = createSimpleMeshBuilder();
    const isletGreenBuilder = createSimpleMeshBuilder();
    const isletRockCol = new THREE.Color(0x575652);
    const rawGreen = Array.isArray(data.green) ? data.green : [];
    const isletPolys = [];

    for (let i = 0; i < rawGreen.length; i += 1) {
      const item = rawGreen[i];
      const cleaned = cleanPolygon(item && item.p, 0.15);
      if (!cleaned) continue;
      const pts = cleaned.pts.map(([wx, wz]) => [
        clamp(wx, -HALF_BLOCK + 0.05, HALF_BLOCK - 0.05),
        clamp(wz, -HALF_BLOCK + 0.05, HALF_BLOCK - 0.05),
      ]);
      // Positive signed area -> outward wall normals
      if (signedArea2D(pts) < 0) pts.reverse();

      const polyArea = Math.abs(signedArea2D(pts));
      const [cx, cz] = polygonCentroid(pts);
      // True islet: explicitly tagged 'islet', or a compact patch (< 300 sq units) sitting inside water
      const isIslet =
        hasWater &&
        (item.k === 'islet' || (polyArea < 300 && isPointInWater(cx, cz)));
      const shadeIdx = Math.floor(hash2(cx, cz, i) * GREEN_PALETTE.length) % GREEN_PALETTE.length;
      const gCol = _tmpColA.setHex(
        item.k === 'forest' ? GREEN_PALETTE[shadeIdx] : GREEN_PALETTE[shadeIdx % 3]
      );

      if (isIslet) {
        isletPolys.push(pts);
        const topY = (item.k === 'islet' ? 0.14 : 0.17) + (i % 5) * 0.006;
        const botY = waterLevel - 0.55;
        isletGreenBuilder.pushHorizontalPoly(pts, topY, gCol.r, gCol.g, gCol.b);
        for (let j = 0; j < pts.length; j += 1) {
          const a = pts[j];
          const b = pts[(j + 1) % pts.length];
          const dx = b[0] - a[0];
          const dz = b[1] - a[1];
          const len = Math.hypot(dx, dz);
          if (len < 0.04) continue;
          // Outward normal for signedArea > 0: (+dz, 0, -dx)
          const nx = dz / len;
          const nz = -dx / len;
          isletGreenBuilder.pushQuad(
            a[0], topY, a[1],
            b[0], topY, b[1],
            b[0], botY, b[1],
            a[0], botY, a[1],
            nx, 0, nz,
            isletRockCol.r, isletRockCol.g, isletRockCol.b
          );
        }
      } else {
        const landY = 0.03 + (i % 8) * 0.003;
        landGreenBuilder.pushHorizontalPoly(pts, landY, gCol.r, gCol.g, gCol.b);
      }
    }

    const landGreenGeo = trackGeo(landGreenBuilder.build());
    if (landGreenGeo) {
      const landGreenOpts = {
        color: 0xffffff,
        vertexColors: true,
        roughness: 0.94,
        metalness: 0.01,
      };
      if (hasWater) {
        landGreenOpts.stencilWrite = true;
        landGreenOpts.stencilWriteMask = 0x00;
        landGreenOpts.stencilRef = 1;
        landGreenOpts.stencilFunc = THREE.NotEqualStencilFunc;
        landGreenOpts.stencilFail = THREE.KeepStencilOp;
        landGreenOpts.stencilZFail = THREE.KeepStencilOp;
        landGreenOpts.stencilZPass = THREE.KeepStencilOp;
      }
      const landGreenMat = trackMat(
        attachNightTintShader(
          new THREE.MeshStandardMaterial(landGreenOpts),
          0.82,
          hasWater ? 'sleepless-green-stencil' : 'sleepless-green'
        )
      );
      const landGreenMesh = new THREE.Mesh(landGreenGeo, landGreenMat);
      landGreenMesh.renderOrder = -1;
      landGreenMesh.receiveShadow = true;
      landGreenMesh.castShadow = false;
      group.add(landGreenMesh);
    }

    const isletGreenGeo = trackGeo(isletGreenBuilder.build());
    if (isletGreenGeo) {
      const isletGreenMat = trackMat(
        attachNightTintShader(
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            vertexColors: true,
            roughness: 0.92,
            metalness: 0.02,
          }),
          0.85,
          'sleepless-islet'
        )
      );
      const isletGreenMesh = new THREE.Mesh(isletGreenGeo, isletGreenMat);
      isletGreenMesh.receiveShadow = true;
      isletGreenMesh.castShadow = true;
      group.add(isletGreenMesh);
    }

    // -----------------------------------------------------------------------
    // 6E. Roads & Pavements
    // -----------------------------------------------------------------------
    const rawRoads = Array.isArray(data.roads) ? data.roads : [];
    if (rawRoads.length > 0) {
      const paveGeo = trackGeo(buildRoadRibbonGeometry(rawRoads, true, !isTallIsland));
      if (paveGeo) {
        const paveMat = trackMat(
          attachNightTintShader(
            new THREE.MeshStandardMaterial({
              color: 0xffffff,
              vertexColors: true,
              roughness: 0.93,
              metalness: 0.02,
            }),
            0.85,
            'sleepless-pave'
          )
        );
        const paveMesh = new THREE.Mesh(paveGeo, paveMat);
        paveMesh.receiveShadow = true;
        group.add(paveMesh);
      }

      const roadGeo = trackGeo(buildRoadRibbonGeometry(rawRoads, false, !isTallIsland));
      if (roadGeo) {
        const roadMat = trackMat(
          attachNightTintShader(
            new THREE.MeshStandardMaterial({
              color: 0xffffff,
              vertexColors: true,
              roughness: 0.90,
              metalness: 0.03,
            }),
            0.85,
            'sleepless-road'
          )
        );
        const roadMesh = new THREE.Mesh(roadGeo, roadMat);
        roadMesh.receiveShadow = true;
        group.add(roadMesh);
      }
    }

    // -----------------------------------------------------------------------
    // 6F. Buildings (Single Merged BufferGeometry + Custom Shader Attributes)
    // -----------------------------------------------------------------------
    const rawBuildings = Array.isArray(data.buildings) ? data.buildings : [];
    const maxDataH = Math.max(12, Number(data.maxHeight) || 24);

    const bPos = [];
    const bNorm = [];
    const bCol = [];
    const bWallU = [];
    const bBldgH = [];
    const bLocalY = [];
    const bSeed = [];
    const bDistrict = [];
    const bRise = [];

    const buildingBoxes = [];
    let validBuildingCount = 0;
    let tallestPeak = { x: 0, y: 12, z: 0 };
    const topPeaks = [];

    function pushBldgVert(x, y, z, nx, ny, nz, r, g, b, wallU, bH, locY, seed, distIdx, rStart, rDur) {
      bPos.push(x, y, z);
      bNorm.push(nx, ny, nz);
      bCol.push(r, g, b);
      bWallU.push(wallU);
      bBldgH.push(bH);
      bLocalY.push(locY);
      bSeed.push(seed);
      bDistrict.push(distIdx);
      bRise.push(rStart, rDur);
    }

    function pushBldgTri(v0, v1, v2) {
      pushBldgVert(...v0);
      pushBldgVert(...v1);
      pushBldgVert(...v2);
    }

    function pushBldgWallQuad(ax, az, bx, bz, yBot, yTop, locYBot, locYTop, bH, u0, u1, nx, nz, col, seed, distIdx, rStart, rDur) {
      const r = col.r;
      const g = col.g;
      const b = col.b;
      const p0 = [ax, yBot, az, nx, 0, nz, r, g, b, u0, bH, locYBot, seed, distIdx, rStart, rDur];
      const p1 = [bx, yBot, bz, nx, 0, nz, r, g, b, u1, bH, locYBot, seed, distIdx, rStart, rDur];
      const p2 = [bx, yTop, bz, nx, 0, nz, r, g, b, u1, bH, locYTop, seed, distIdx, rStart, rDur];
      const p3 = [ax, yTop, az, nx, 0, nz, r, g, b, u0, bH, locYTop, seed, distIdx, rStart, rDur];
      // Outward normal for signedArea > 0: top-edge order (a_top, b_top, b_bot) gives (+dz, 0, -dx)
      pushBldgTri(p3, p2, p1);
      pushBldgTri(p3, p1, p0);
    }

    function pushBldgHorizontalCap(pts, y, col, seed, distIdx, rStart, rDur) {
      const tris = triangulateXZ(pts);
      if (!tris) return;
      for (let i = 0; i < tris.length; i += 1) {
        const [ia, ib, ic] = tris[i];
        const a = pts[ia];
        const b = pts[ib];
        const c = pts[ic];
        const e1x = c[0] - a[0];
        const e1z = c[1] - a[1];
        const e2x = b[0] - a[0];
        const e2z = b[1] - a[1];
        const crossY = e1z * e2x - e1x * e2z;
        const va = [a[0], y, a[1], 0, 1, 0, col.r, col.g, col.b, -1, 1, 0, seed, distIdx, rStart, rDur];
        const vb = [b[0], y, b[1], 0, 1, 0, col.r, col.g, col.b, -1, 1, 0, seed, distIdx, rStart, rDur];
        const vc = [c[0], y, c[1], 0, 1, 0, col.r, col.g, col.b, -1, 1, 0, seed, distIdx, rStart, rDur];
        if (crossY >= 0) {
          pushBldgTri(va, vc, vb);
        } else {
          pushBldgTri(va, vb, vc);
        }
      }
    }

    function pushBldgCylinder(cx, cz, yBot, yTop, rBot, rTop, segs, col, seed, distIdx, rStart, rDur) {
      const dy = yTop - yBot;
      const dr = rBot - rTop;
      const len = Math.hypot(dy, dr) || 1;
      const nY = dr / len;
      const nR = dy / len;
      const ringTop = [];
      for (let i = 0; i < segs; i += 1) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const c0 = Math.cos(a0);
        const s0 = Math.sin(a0);
        const c1 = Math.cos(a1);
        const s1 = Math.sin(a1);
        const am = (a0 + a1) * 0.5;
        const nx = Math.cos(am) * nR;
        const nz = Math.sin(am) * nR;

        const b0x = cx + rBot * c0;
        const b0z = cz + rBot * s0;
        const b1x = cx + rBot * c1;
        const b1z = cz + rBot * s1;
        const t0x = cx + rTop * c0;
        const t0z = cz + rTop * s0;
        const t1x = cx + rTop * c1;
        const t1z = cz + rTop * s1;
        if (rTop > 0.02) ringTop.push([t0x, t0z]);

        const vb0 = [b0x, yBot, b0z, nx, nY, nz, col.r, col.g, col.b, -1, 1, 0, seed, distIdx, rStart, rDur];
        const vb1 = [b1x, yBot, b1z, nx, nY, nz, col.r, col.g, col.b, -1, 1, 0, seed, distIdx, rStart, rDur];
        if (rTop > 0.02) {
          const vt0 = [t0x, yTop, t0z, nx, nY, nz, col.r, col.g, col.b, -1, 1, 0, seed, distIdx, rStart, rDur];
          const vt1 = [t1x, yTop, t1z, nx, nY, nz, col.r, col.g, col.b, -1, 1, 0, seed, distIdx, rStart, rDur];
          pushBldgTri(vb0, vt0, vt1);
          pushBldgTri(vb0, vt1, vb1);
        } else {
          const vTip = [cx, yTop, cz, nx, nY, nz, col.r, col.g, col.b, -1, 1, 0, seed, distIdx, rStart, rDur];
          pushBldgTri(vb0, vTip, vb1);
        }
      }
      if (ringTop.length >= 3) {
        for (let i = 0; i < ringTop.length; i += 1) {
          const p0 = ringTop[i];
          const p1 = ringTop[(i + 1) % ringTop.length];
          const vc = [cx, yTop, cz, 0, 1, 0, col.r, col.g, col.b, -1, 1, 0, seed, distIdx, rStart, rDur];
          const va = [p0[0], yTop, p0[1], 0, 1, 0, col.r, col.g, col.b, -1, 1, 0, seed, distIdx, rStart, rDur];
          const vb = [p1[0], yTop, p1[1], 0, 1, 0, col.r, col.g, col.b, -1, 1, 0, seed, distIdx, rStart, rDur];
          pushBldgTri(vc, vb, va);
        }
      }
    }

    for (let i = 0; i < rawBuildings.length; i += 1) {
      const bldg = rawBuildings[i];
      if (!bldg) continue;
      const cleaned = cleanPolygon(bldg.p, 0.14);
      if (!cleaned) continue;
      const pts = cleaned.pts;
      // Enforce positive signed area so wall normals always face OUTWARD
      if (cleaned.area < 0) pts.reverse();

      const h = Math.max(2.2, Number(bldg.h) || 6.0);
      const [cx, cz] = polygonCentroid(pts);
      const seed = (hash2(cx, cz, i + 1.37) * 997.0) + 1.0;
      const distIdx = typeof bldg.d === 'number' && bldg.d >= 0 && bldg.d < placeIds.length ? bldg.d : -1;

      const distNorm = clamp(Math.hypot(cx, cz) / 70.71, 0, 1);
      const edgeToCenterNorm = 1.0 - distNorm;
      const startSec =
        0.35 +
        1.15 * edgeToCenterNorm +
        hash1(seed * 3.17) * 0.28 +
        0.55 * clamp(h / maxDataH, 0, 1);
      const durationSec = 0.75 + 0.012 * h;

      // Deterministic facade color with subtle architectural variation
      const palIdx = Math.abs(Math.floor(Number(bldg.c) || 0)) % FACADE_PALETTE.length;
      const wallCol = _tmpColA.setHex(FACADE_PALETTE[palIdx]);
      const lumJitter = 0.93 + hash1(seed * 5.71) * 0.14;
      wallCol.multiplyScalar(lumJitter);
      const roofCol = _tmpColB.copy(wallCol).multiplyScalar(0.76);

      // Compute tight local footprint bounds
      let minX = Infinity;
      let maxX = -Infinity;
      let minZ = Infinity;
      let maxZ = -Infinity;
      for (let j = 0; j < pts.length; j += 1) {
        if (pts[j][0] < minX) minX = pts[j][0];
        if (pts[j][0] > maxX) maxX = pts[j][0];
        if (pts[j][1] < minZ) minZ = pts[j][1];
        if (pts[j][1] > maxZ) maxZ = pts[j][1];
      }

      // If building sits on/over water (e.g., Matsushima Godaido islet), ground it with a stone plinth
      if (hasWater && isPointInWater(cx, cz)) {
        const plinthCol = _tmpColC.setHex(0x4C5057);
        for (let j = 0; j < pts.length; j += 1) {
          const a = pts[j];
          const b = pts[(j + 1) % pts.length];
          const dx = b[0] - a[0];
          const dz = b[1] - a[1];
          const len = Math.hypot(dx, dz);
          if (len < 0.03) continue;
          const nx = dz / len;
          const nz = -dx / len;
          pushBldgWallQuad(
            a[0], a[1], b[0], b[1],
            waterLevel - 0.5, 0.0,
            0, 0, 1, -1, -1,
            nx, nz, plinthCol, seed, distIdx, startSec, durationSec
          );
        }
      }

      // Main walls (y = 0 .. h)
      let accumU = 0;
      for (let j = 0; j < pts.length; j += 1) {
        const a = pts[j];
        const b = pts[(j + 1) % pts.length];
        const dx = b[0] - a[0];
        const dz = b[1] - a[1];
        const len = Math.hypot(dx, dz);
        if (len < 0.03) continue;
        const nx = dz / len;
        const nz = -dx / len;
        pushBldgWallQuad(
          a[0], a[1], b[0], b[1],
          0, h,
          0, h, h,
          accumU, accumU + len,
          nx, nz, wallCol, seed, distIdx, startSec, durationSec
        );
        // Thin roof slab edge (h .. h + 0.25)
        pushBldgWallQuad(
          a[0], a[1], b[0], b[1],
          h, h + 0.25,
          0, 0, 1, -1, -1,
          nx, nz, roofCol, seed, distIdx, startSec, durationSec
        );
        accumU += len;
      }
      pushBldgHorizontalCap(pts, h + 0.25, roofCol, seed, distIdx, startSec, durationSec);

      let totalH = h + 0.25;
      let upperPts = pts;

      // Setback upper tier (st === 1)
      if (bldg.st === 1) {
        const sbH = Math.max(2.6, h * 0.20);
        const sbPts = pts.map(([px, pz]) => [
          cx + (px - cx) * 0.68,
          cz + (pz - cz) * 0.68,
        ]);
        const sbBaseY = totalH;
        const sbTopY = sbBaseY + sbH;
        const sbWallCol = _tmpColC.copy(wallCol).multiplyScalar(0.96);
        let sbU = 0;
        for (let j = 0; j < sbPts.length; j += 1) {
          const a = sbPts[j];
          const b = sbPts[(j + 1) % sbPts.length];
          const dx = b[0] - a[0];
          const dz = b[1] - a[1];
          const len = Math.hypot(dx, dz);
          if (len < 0.03) continue;
          const nx = dz / len;
          const nz = -dx / len;
          pushBldgWallQuad(
            a[0], a[1], b[0], b[1],
            sbBaseY, sbTopY,
            0, sbH, sbH,
            sbU, sbU + len,
            nx, nz, sbWallCol, seed + 19.3, distIdx, startSec, durationSec
          );
          pushBldgWallQuad(
            a[0], a[1], b[0], b[1],
            sbTopY, sbTopY + 0.22,
            0, 0, 1, -1, -1,
            nx, nz, roofCol, seed, distIdx, startSec, durationSec
          );
          sbU += len;
        }
        pushBldgHorizontalCap(sbPts, sbTopY + 0.22, roofCol, seed, distIdx, startSec, durationSec);
        totalH = sbTopY + 0.22;
        upperPts = sbPts;
      }

      // Roof water tank (wt === 1)
      if (bldg.wt === 1) {
        const span = Math.min(maxX - minX, maxZ - minZ);
        if (span >= 1.6) {
          const tankR = clamp(span * 0.14, 0.36, 0.62);
          const offX = (hash1(seed * 2.1) - 0.5) * span * 0.22;
          const offZ = (hash1(seed * 4.3) - 0.5) * span * 0.22;
          const tankCol = _tmpColC.setHex(hash1(seed * 7.7) > 0.5 ? 0x7A6D5E : 0x6D737C);
          const legCol = _tmpColB.setHex(0x464A52);
          pushBldgCylinder(cx + offX, cz + offZ, totalH, totalH + 0.32, tankR * 0.72, tankR * 0.72, 6, legCol, seed, distIdx, startSec, durationSec);
          pushBldgCylinder(cx + offX, cz + offZ, totalH + 0.32, totalH + 1.25, tankR, tankR, 8, tankCol, seed, distIdx, startSec, durationSec);
          pushBldgCylinder(cx + offX, cz + offZ, totalH + 1.25, totalH + 1.48, tankR * 1.04, 0.0, 8, legCol, seed, distIdx, startSec, durationSec);
          totalH += 1.48;
        }
      }

      // Tall tower crown & spire (sp === 1)
      if (bldg.sp === 1) {
        const crownH = clamp(h * 0.075, 1.8, 3.8);
        const crownPts = upperPts.map(([px, pz]) => [
          cx + (px - cx) * 0.48,
          cz + (pz - cz) * 0.48,
        ]);
        const crownCol = _tmpColC.setHex(0x6D747E);
        for (let j = 0; j < crownPts.length; j += 1) {
          const a = crownPts[j];
          const b = crownPts[(j + 1) % crownPts.length];
          const dx = b[0] - a[0];
          const dz = b[1] - a[1];
          const len = Math.hypot(dx, dz);
          if (len < 0.03) continue;
          const nx = dz / len;
          const nz = -dx / len;
          pushBldgWallQuad(
            a[0], a[1], b[0], b[1],
            totalH, totalH + crownH,
            0, 0, 1, -1, -1,
            nx, nz, crownCol, seed, distIdx, startSec, durationSec
          );
        }
        pushBldgHorizontalCap(crownPts, totalH + crownH, crownCol, seed, distIdx, startSec, durationSec);
        totalH += crownH;

        const spireH = clamp(h * 0.16, 4.5, 10.5);
        const spireCol = _tmpColC.setHex(0x959DA8);
        pushBldgCylinder(cx, cz, totalH, totalH + spireH, 0.52, 0.05, 6, spireCol, seed, distIdx, startSec, durationSec);
        totalH += spireH;
      }

      buildingBoxes.push({
        minX,
        maxX,
        minY: 0,
        maxY: totalH,
        minZ,
        maxZ,
        cx,
        cz,
        districtIdx: distIdx,
        placeId: distIdx >= 0 ? placeIds[distIdx] : null,
      });

      if (totalH > tallestPeak.y) {
        tallestPeak = { x: cx, y: totalH, z: cz };
      }
      topPeaks.push({ x: cx, y: totalH, z: cz });
      validBuildingCount += 1;
    }

    // Keep top 12 tallest peaks for exact live spireTopRatio measurement
    topPeaks.sort((a, b) => b.y - a.y);
    const trackedPeaks = topPeaks.slice(0, 12);
    if (trackedPeaks.length === 0) trackedPeaks.push(tallestPeak);

    if (bPos.length > 0) {
      const bGeo = trackGeo(new THREE.BufferGeometry());
      bGeo.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
      bGeo.setAttribute('normal', new THREE.Float32BufferAttribute(bNorm, 3));
      bGeo.setAttribute('color', new THREE.Float32BufferAttribute(bCol, 3));
      bGeo.setAttribute('aWallU', new THREE.Float32BufferAttribute(bWallU, 1));
      bGeo.setAttribute('aBldgH', new THREE.Float32BufferAttribute(bBldgH, 1));
      bGeo.setAttribute('aLocalY', new THREE.Float32BufferAttribute(bLocalY, 1));
      bGeo.setAttribute('aSeed', new THREE.Float32BufferAttribute(bSeed, 1));
      bGeo.setAttribute('aDistrict', new THREE.Float32BufferAttribute(bDistrict, 1));
      bGeo.setAttribute('aRise', new THREE.Float32BufferAttribute(bRise, 2));
      bGeo.computeBoundingSphere();

      const bMat = trackMat(createBuildingsMaterial());
      const bDepthMat = trackMat(createBuildingsDepthMaterial());
      const bMesh = new THREE.Mesh(bGeo, bMat);
      bMesh.castShadow = true;
      bMesh.receiveShadow = true;
      bMesh.customDepthMaterial = bDepthMat;
      bMesh.frustumCulled = false;
      group.add(bMesh);
    }

    // -----------------------------------------------------------------------
    // 6G. Instanced Trees
    // -----------------------------------------------------------------------
    const rawTrees = Array.isArray(data.trees) ? data.trees : [];
    const treeEntries = [];
    let trunkMesh = null;
    let foliageMesh = null;
    let maxTreeEnd = 0;

    for (let i = 0; i < rawTrees.length; i += 1) {
      const t = rawTrees[i];
      if (!t || t.length < 2) continue;
      const wx = Number(t[0]) - HALF_BLOCK;
      const wz = Number(t[1]) - HALF_BLOCK;
      if (!Number.isFinite(wx) || !Number.isFinite(wz)) continue;
      if (Math.abs(wx) > HALF_BLOCK - 0.6 || Math.abs(wz) > HALF_BLOCK - 0.6) continue;

      let onIslet = false;
      if (hasWater && isPointInWater(wx, wz)) {
        for (let k = 0; k < isletPolys.length; k += 1) {
          if (pointInPolygon(wx, wz, isletPolys[k])) {
            onIslet = true;
            break;
          }
        }
        if (!onIslet) continue;
      }

      const scale = clamp(Number(t[2]) || 1.0, 0.55, 1.85);
      const shade = Number(t[3]) || 0;
      const edgeToCenter = 1.0 - clamp(Math.hypot(wx, wz) / 70.71, 0, 1);
      const startSec = 0.45 + 1.15 * edgeToCenter + hash2(wx, wz, i) * 0.35;
      const rotY = hash2(wx, wz, i + 7) * Math.PI * 2;
      treeEntries.push({
        x: wx,
        y: onIslet ? 0.16 : 0.04,
        z: wz,
        scale,
        shade,
        rotY,
        startSec,
      });
      if (startSec + 0.35 > maxTreeEnd) maxTreeEnd = startSec + 0.35;
    }

    if (treeEntries.length > 0) {
      const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.22, 1.05, 5));
      trunkGeo.translate(0, 0.525, 0);
      const trunkMat = trackMat(
        attachNightTintShader(
          new THREE.MeshStandardMaterial({
            color: 0x5B4739,
            roughness: 0.94,
            metalness: 0.0,
          }),
          0.75,
          'sleepless-trunk'
        )
      );

      const foliageGeo = trackGeo(createTreeFoliageGeometry());
      const foliageMat = trackMat(
        attachNightTintShader(
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.88,
            metalness: 0.0,
          }),
          0.78,
          'sleepless-foliage'
        )
      );

      trunkMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, treeEntries.length);
      foliageMesh = new THREE.InstancedMesh(foliageGeo, foliageMat, treeEntries.length);
      trunkMesh.castShadow = true;
      trunkMesh.receiveShadow = true;
      foliageMesh.castShadow = true;
      foliageMesh.receiveShadow = true;
      trunkMesh.frustumCulled = false;
      foliageMesh.frustumCulled = false;

      const darkLeaf = new THREE.Color(0x4C6B3C);
      const lightLeaf = new THREE.Color(0x6A8A50);
      for (let i = 0; i < treeEntries.length; i += 1) {
        const te = treeEntries[i];
        _tmpColA
          .copy(te.shade >= 0.5 ? lightLeaf : darkLeaf)
          .multiplyScalar(0.92 + hash1(i * 3.7 + te.x) * 0.16);
        foliageMesh.setColorAt(i, _tmpColA);
      }
      if (foliageMesh.instanceColor) foliageMesh.instanceColor.needsUpdate = true;

      group.add(trunkMesh);
      group.add(foliageMesh);
    }

    // -----------------------------------------------------------------------
    // 6H. Instanced Cars & Street Lamps Sampled Along Roads
    // -----------------------------------------------------------------------
    const carEntries = [];
    const lampEntries = [];
    let carMesh = null;
    let lampPoleMesh = null;
    let lampBulbMesh = null;
    let lampHaloMesh = null;
    let lampBulbMat = null;
    let lampHaloMat = null;
    let maxCarEnd = 0;
    let maxLampEnd = 0;

    function hitsBuildingFootprint(wx, wz, pad = 0.45) {
      for (let i = 0; i < buildingBoxes.length; i += 1) {
        const b = buildingBoxes[i];
        if (
          wx >= b.minX - pad &&
          wx <= b.maxX + pad &&
          wz >= b.minZ - pad &&
          wz <= b.maxZ + pad
        ) {
          return true;
        }
      }
      return false;
    }

    const carCandidates = [];
    const lampCandidates = [];

    for (let rIdx = 0; rIdx < rawRoads.length; rIdx += 1) {
      const road = rawRoads[rIdx];
      if (!road || !Array.isArray(road.p) || road.p.length < 2) continue;
      const isAvenue = road.k === 'a';
      const isStreet = road.k === 's';
      if (!isAvenue && !isStreet) continue;

      const roadW = Number(road.w) || 2.0;
      let accumCar = hash1(rIdx * 5.1) * 6.0;
      let accumLamp = hash1(rIdx * 9.3) * 4.0;
      const lampStep = isAvenue ? 8.0 : 12.0;

      for (let j = 0; j < road.p.length - 1; j += 1) {
        const ax = Number(road.p[j][0]) - HALF_BLOCK;
        const az = Number(road.p[j][1]) - HALF_BLOCK;
        const bx = Number(road.p[j + 1][0]) - HALF_BLOCK;
        const bz = Number(road.p[j + 1][1]) - HALF_BLOCK;
        const dx = bx - ax;
        const dz = bz - az;
        const segLen = Math.hypot(dx, dz);
        if (segLen < 0.8) continue;
        const tx = dx / segLen;
        const tz = dz / segLen;
        const nx = -tz;
        const nz = tx;
        const yaw = Math.atan2(tx, tz);

        // Sample cars
        const carSpacing = isAvenue ? 9.5 : 15.0;
        let d = carSpacing - accumCar;
        while (d < segLen) {
          const laneSign = hash2(ax + d, az + rIdx, j) > 0.5 ? 1 : -1;
          const laneOff = Math.min(roadW * 0.24, 0.55) * laneSign;
          const cx = ax + tx * d + nx * laneOff;
          const cz = az + tz * d + nz * laneOff;
          if (
            Math.abs(cx) < HALF_BLOCK - 2.0 &&
            Math.abs(cz) < HALF_BLOCK - 2.0 &&
            !(hasWater && isPointInWater(cx, cz)) &&
            !hitsBuildingFootprint(cx, cz, 0.45)
          ) {
            carCandidates.push({
              x: cx,
              z: cz,
              yaw: laneSign > 0 ? yaw : yaw + Math.PI,
              priority: isAvenue ? 0 : 1,
              seed: hash2(cx, cz, rIdx),
            });
          }
          d += carSpacing;
        }
        accumCar = (accumCar + segLen) % carSpacing;

        // Sample street lamps every ~8 units along avenues/streets
        let dl = lampStep - accumLamp;
        while (dl < segLen) {
          const sideSign = ((j + Math.floor(dl)) % 2 === 0) ? 1 : -1;
          const sideOff = (roadW * 0.5 + 0.36) * sideSign;
          const lx = ax + tx * dl + nx * sideOff;
          const lz = az + tz * dl + nz * sideOff;
          if (
            Math.abs(lx) < HALF_BLOCK - 1.5 &&
            Math.abs(lz) < HALF_BLOCK - 1.5 &&
            !(hasWater && isPointInWater(lx, lz)) &&
            !hitsBuildingFootprint(lx, lz, 0.15)
          ) {
            lampCandidates.push({
              x: lx,
              z: lz,
              priority: isAvenue ? 0 : 1,
            });
          }
          dl += lampStep;
        }
        accumLamp = (accumLamp + segLen) % lampStep;
      }
    }

    // Deduplicate cars (min spacing 3.6 units), cap at 56
    carCandidates.sort((a, b) => a.priority - b.priority || a.seed - b.seed);
    for (let i = 0; i < carCandidates.length && carEntries.length < 56; i += 1) {
      const cand = carCandidates[i];
      let tooClose = false;
      for (let k = 0; k < carEntries.length; k += 1) {
        if (Math.hypot(cand.x - carEntries[k].x, cand.z - carEntries[k].z) < 3.6) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;
      const edgeToCenter = 1.0 - clamp(Math.hypot(cand.x, cand.z) / 70.71, 0, 1);
      const startSec = 0.55 + 1.15 * edgeToCenter + cand.seed * 0.25;
      carEntries.push({ ...cand, startSec });
      if (startSec + 0.35 > maxCarEnd) maxCarEnd = startSec + 0.35;
    }

    if (carEntries.length > 0) {
      const carGeo = trackGeo(createCarGeometry());
      const carMat = trackMat(
        attachNightTintShader(
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.55,
            metalness: 0.18,
          }),
          0.72,
          'sleepless-cars'
        )
      );
      carMesh = new THREE.InstancedMesh(carGeo, carMat, carEntries.length);
      carMesh.castShadow = true;
      carMesh.receiveShadow = true;
      carMesh.frustumCulled = false;

      for (let i = 0; i < carEntries.length; i += 1) {
        // 1/3 cab yellow #F7B21A, rest muted tones
        const isCab = i % 3 === 0;
        const hex = isCab ? 0xF7B21A : CAR_PALETTE[i % CAR_PALETTE.length];
        _tmpColA.setHex(hex);
        carMesh.setColorAt(i, _tmpColA);
      }
      if (carMesh.instanceColor) carMesh.instanceColor.needsUpdate = true;
      group.add(carMesh);
    }

    // Deduplicate street lamps (min spacing 6.5 units), cap at 140
    lampCandidates.sort((a, b) => a.priority - b.priority);
    for (let i = 0; i < lampCandidates.length && lampEntries.length < 140; i += 1) {
      const cand = lampCandidates[i];
      let tooClose = false;
      for (let k = 0; k < lampEntries.length; k += 1) {
        if (Math.hypot(cand.x - lampEntries[k].x, cand.z - lampEntries[k].z) < 6.5) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;
      const edgeToCenter = 1.0 - clamp(Math.hypot(cand.x, cand.z) / 70.71, 0, 1);
      const startSec = 0.65 + 1.15 * edgeToCenter + hash2(cand.x, cand.z, i) * 0.25;
      lampEntries.push({ x: cand.x, z: cand.z, startSec });
      if (startSec + 0.35 > maxLampEnd) maxLampEnd = startSec + 0.35;
    }

    if (lampEntries.length > 0) {
      const poleGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.07, 1.95, 5));
      poleGeo.translate(0, 0.975, 0);
      const poleMat = trackMat(
        attachNightTintShader(
          new THREE.MeshStandardMaterial({
            color: 0x2F343D,
            roughness: 0.8,
            metalness: 0.25,
          }),
          0.7,
          'sleepless-lamp-pole'
        )
      );
      lampPoleMesh = new THREE.InstancedMesh(poleGeo, poleMat, lampEntries.length);
      lampPoleMesh.frustumCulled = false;
      group.add(lampPoleMesh);

      const bulbGeo = trackGeo(new THREE.SphereGeometry(0.16, 6, 5));
      lampBulbMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xFFE3BC,
          emissive: 0xFFC98A,
          emissiveIntensity: 0.1,
          roughness: 0.35,
        })
      );
      lampBulbMesh = new THREE.InstancedMesh(bulbGeo, lampBulbMat, lampEntries.length);
      lampBulbMesh.frustumCulled = false;
      group.add(lampBulbMesh);

      const haloGeo = trackGeo(new THREE.PlaneGeometry(2.3, 2.3));
      lampHaloMat = trackMat(createBillboardGlowMaterial(0xFFC98A, 0));
      lampHaloMesh = new THREE.InstancedMesh(haloGeo, lampHaloMat, lampEntries.length);
      lampHaloMesh.renderOrder = 4;
      lampHaloMesh.frustumCulled = false;
      group.add(lampHaloMesh);
    }

    // -----------------------------------------------------------------------
    // 6I. Bridges (Wood, Vermilion Red Bridge, Stone)
    // -----------------------------------------------------------------------
    const rawBridges = Array.isArray(data.bridges) ? data.bridges : [];
    const bridgeAnimEntries = [];
    let maxBridgeEnd = 0;

    for (let i = 0; i < rawBridges.length; i += 1) {
      const br = rawBridges[i];
      if (!br || !Array.isArray(br.p) || br.p.length < 2) continue;
      const pts = br.p
        .map((pt) => [
          clamp(Number(pt[0]) - HALF_BLOCK, -HALF_BLOCK + 0.1, HALF_BLOCK - 0.1),
          clamp(Number(pt[1]) - HALF_BLOCK, -HALF_BLOCK + 0.1, HALF_BLOCK - 0.1),
        ])
        .filter(([x, z]) => Number.isFinite(x) && Number.isFinite(z));
      if (pts.length < 2) continue;

      const style = br.style || 'stone';
      const w = clamp(Number(br.w) || 2.0, 1.0, 5.0);
      const halfW = w * 0.5;
      const deckY = style === 'red-bridge' ? 0.34 : 0.24;
      const deckThick = 0.28;
      const railH = style === 'red-bridge' ? 0.72 : style === 'wood' ? 0.52 : 0.45;
      const railW = 0.16;

      const deckCol = new THREE.Color(
        style === 'red-bridge' ? 0xA99884 : style === 'wood' ? 0x8C6446 : 0x8F8C84
      );
      const railCol = new THREE.Color(
        style === 'red-bridge' ? 0xC84332 : style === 'wood' ? 0x5E3F2B : 0x6D6B66
      );
      const pierCol = new THREE.Color(style === 'red-bridge' ? 0x9C3528 : 0x55585E);

      const brBuilder = createSimpleMeshBuilder();
      let pivotX = 0;
      let pivotZ = 0;
      for (let j = 0; j < pts.length; j += 1) {
        pivotX += pts[j][0];
        pivotZ += pts[j][1];
      }
      pivotX /= pts.length;
      pivotZ /= pts.length;

      function emitBridgeBox(cx, cy, cz, sx, sy, sz, yaw, c) {
        const g = new THREE.BoxGeometry(sx, sy, sz);
        const nonIdx = g.index ? g.toNonIndexed() : g;
        const pAttr = nonIdx.attributes.position;
        const nAttr = nonIdx.attributes.normal;
        const cs = Math.cos(yaw);
        const sn = Math.sin(yaw);
        for (let t = 0; t < pAttr.count; t += 3) {
          const v = [];
          for (let k = 0; k < 3; k += 1) {
            const lx = pAttr.getX(t + k);
            const ly = pAttr.getY(t + k);
            const lz = pAttr.getZ(t + k);
            const wx = cx + lx * cs + lz * sn;
            const wz = cz - lx * sn + lz * cs;
            const lnx = nAttr.getX(t + k);
            const lny = nAttr.getY(t + k);
            const lnz = nAttr.getZ(t + k);
            const wnx = lnx * cs + lnz * sn;
            const wnz = -lnx * sn + lnz * cs;
            v.push([wx, cy + ly, wz, wnx, lny, wnz]);
          }
          brBuilder.pushTri(
            v[0][0], v[0][1], v[0][2],
            v[1][0], v[1][1], v[1][2],
            v[2][0], v[2][1], v[2][2],
            v[0][3], v[0][4], v[0][5],
            c.r, c.g, c.b
          );
        }
        g.dispose();
        if (nonIdx !== g) nonIdx.dispose();
      }

      for (let j = 0; j < pts.length - 1; j += 1) {
        const a = pts[j];
        const b = pts[j + 1];
        const dx = b[0] - a[0];
        const dz = b[1] - a[1];
        const segLen = Math.hypot(dx, dz);
        if (segLen < 0.15) continue;
        const mx = (a[0] + b[0]) * 0.5 - pivotX;
        const mz = (a[1] + b[1]) * 0.5 - pivotZ;
        const yaw = Math.atan2(dx, dz);
        const nx = -dz / segLen;
        const nz = dx / segLen;

        // Deck beam
        emitBridgeBox(mx, deckY - deckThick * 0.5, mz, w, deckThick, segLen + 0.12, yaw, deckCol);
        // Twin side railings
        const rOff = halfW - railW * 0.5;
        emitBridgeBox(mx + nx * rOff, deckY + railH * 0.5, mz + nz * rOff, railW, railH, segLen + 0.1, yaw, railCol);
        emitBridgeBox(mx - nx * rOff, deckY + railH * 0.5, mz - nz * rOff, railW, railH, segLen + 0.1, yaw, railCol);

        // Support piers down into the water
        const pierCount = Math.max(1, Math.floor(segLen / 5.5));
        const pierH = deckY - (waterLevel - 0.6);
        for (let p = 0; p < pierCount; p += 1) {
          const frac = (p + 0.5) / pierCount;
          const px = a[0] + dx * frac - pivotX;
          const pz = a[1] + dz * frac - pivotZ;
          if (hasWater && isPointInWater(px + pivotX, pz + pivotZ)) {
            emitBridgeBox(
              px,
              waterLevel - 0.6 + pierH * 0.5,
              pz,
              w * 0.72,
              pierH,
              0.48,
              yaw,
              pierCol
            );
          }
        }
      }

      const brGeo = trackGeo(brBuilder.build());
      if (brGeo) {
        const brMat = trackMat(
          attachNightTintShader(
            new THREE.MeshStandardMaterial({
              color: 0xffffff,
              vertexColors: true,
              roughness: 0.82,
              metalness: 0.04,
            }),
            0.95,
            'sleepless-bridge'
          )
        );
        const brMesh = new THREE.Mesh(brGeo, brMat);
        brMesh.position.set(pivotX, 0, pivotZ);
        brMesh.castShadow = true;
        brMesh.receiveShadow = true;
        group.add(brMesh);

        const edgeToCenter = 1.0 - clamp(Math.hypot(pivotX, pivotZ) / 70.71, 0, 1);
        const startSec = 0.75 + 1.0 * edgeToCenter;
        bridgeAnimEntries.push({ mesh: brMesh, startSec });
        if (startSec + 0.6 > maxBridgeEnd) maxBridgeEnd = startSec + 0.6;
      }
    }

    // -----------------------------------------------------------------------
    // 6J. Special Billboards (Sendai Ichibancho)
    // -----------------------------------------------------------------------
    const billboardEntries = [];
    const rawBillboards =
      data.special && Array.isArray(data.special.billboards) ? data.special.billboards : [];
    let maxBillboardEnd = 0;

    function nearestPlaceId(wx, wz) {
      let bestId = null;
      let bestD = Infinity;
      const anchors = data.anchors || {};
      for (let i = 0; i < placeIds.length; i += 1) {
        const pid = placeIds[i];
        const a = anchors[pid];
        if (!a) continue;
        const d = Math.hypot(wx - (a.x - HALF_BLOCK), wz - (a.z - HALF_BLOCK));
        if (d < bestD) {
          bestD = d;
          bestId = pid;
        }
      }
      return bestId;
    }

    if (rawBillboards.length > 0) {
      const bbGeo = trackGeo(new THREE.BoxGeometry(1, 1, 0.16));
      for (let i = 0; i < rawBillboards.length; i += 1) {
        const bb = rawBillboards[i];
        if (!bb || bb.length < 5) continue;
        const wx = Number(bb[0]) - HALF_BLOCK;
        const wz = Number(bb[1]) - HALF_BLOCK;
        const rotY = Number(bb[2]) || 0;
        const bw = clamp(Number(bb[3]) || 2.2, 0.8, 6.0);
        const bh = clamp(Number(bb[4]) || 1.4, 0.6, 5.0);
        const cIdx = Math.abs(Math.floor(Number(bb[5]) || i)) % BILLBOARD_PALETTE.length;
        const hex = BILLBOARD_PALETTE[cIdx];

        const mat = trackMat(
          new THREE.MeshStandardMaterial({
            color: hex,
            emissive: hex,
            emissiveIntensity: 0.25,
            roughness: 0.35,
            metalness: 0.05,
          })
        );
        const mesh = new THREE.Mesh(bbGeo, mat);
        const yPos = 2.4 + bh * 0.5 + (i % 3) * 0.85;
        mesh.position.set(wx, yPos, wz);
        mesh.rotation.y = rotY;
        mesh.scale.set(bw, bh, 1);
        group.add(mesh);

        const edgeToCenter = 1.0 - clamp(Math.hypot(wx, wz) / 70.71, 0, 1);
        const startSec = 1.05 + 1.0 * edgeToCenter + (i % 4) * 0.08;
        billboardEntries.push({
          mesh,
          mat,
          bw,
          bh,
          startSec,
          placeId: nearestPlaceId(wx, wz),
        });
        if (startSec + 0.4 > maxBillboardEnd) maxBillboardEnd = startSec + 0.4;
      }
    }

    // -----------------------------------------------------------------------
    // 6K. Special Lantern Lines (Yamagyu & Ginzan Onsen)
    // -----------------------------------------------------------------------
    const lanternEntries = [];
    let lanternSphereMesh = null;
    let lanternHaloMesh = null;
    let lanternSphereMat = null;
    let lanternHaloMat = null;
    let lanternCableMesh = null;
    let lanternOwnerPlaceId = null;
    let maxLanternEnd = 0;

    const rawLanterns =
      data.special && Array.isArray(data.special.lanternLines) ? data.special.lanternLines : [];

    if (rawLanterns.length > 0) {
      const cablePositions = [];
      for (let i = 0; i < rawLanterns.length; i += 1) {
        const seg = rawLanterns[i];
        if (!seg || seg.length < 2 || !seg[0] || !seg[1]) continue;
        const x0 = Number(seg[0][0]) - HALF_BLOCK;
        const z0 = Number(seg[0][1]) - HALF_BLOCK;
        const x1 = Number(seg[1][0]) - HALF_BLOCK;
        const z1 = Number(seg[1][1]) - HALF_BLOCK;
        if (!Number.isFinite(x0) || !Number.isFinite(z0) || !Number.isFinite(x1) || !Number.isFinite(z1)) continue;

        const span = Math.hypot(x1 - x0, z1 - z0);
        if (span < 0.8) continue;

        const mx = (x0 + x1) * 0.5;
        const mz = (z0 + z1) * 0.5;
        if (!lanternOwnerPlaceId) lanternOwnerPlaceId = nearestPlaceId(mx, mz);

        const endY = islandId === 'ginzan' ? 5.8 : 4.4;
        const sag = clamp(span * 0.08, 0.35, 0.85);
        const cableSegs = 10;
        for (let s = 0; s < cableSegs; s += 1) {
          const t0 = s / cableSegs;
          const t1 = (s + 1) / cableSegs;
          const y0 = endY - sag * 4 * t0 * (1 - t0);
          const y1 = endY - sag * 4 * t1 * (1 - t1);
          cablePositions.push(
            lerp(x0, x1, t0), y0, lerp(z0, z1, t0),
            lerp(x0, x1, t1), y1, lerp(z0, z1, t1)
          );
        }

        const count = clamp(Math.round(span / 1.45), 4, 11);
        const edgeToCenter = 1.0 - clamp(Math.hypot(mx, mz) / 70.71, 0, 1);
        const startSec = 1.15 + 1.0 * edgeToCenter + i * 0.08;
        for (let k = 1; k <= count; k += 1) {
          const t = k / (count + 1);
          const lx = lerp(x0, x1, t);
          const lz = lerp(z0, z1, t);
          const ly = endY - sag * 4 * t * (1 - t) - 0.16;
          lanternEntries.push({
            x: lx,
            y: ly,
            z: lz,
            startSec: startSec + k * 0.025,
          });
          if (startSec + k * 0.025 + 0.35 > maxLanternEnd) {
            maxLanternEnd = startSec + k * 0.025 + 0.35;
          }
        }
      }

      if (cablePositions.length > 0) {
        const cableGeo = trackGeo(new THREE.BufferGeometry());
        cableGeo.setAttribute('position', new THREE.Float32BufferAttribute(cablePositions, 3));
        const cableMat = trackMat(
          new THREE.LineBasicMaterial({ color: 0x262930, transparent: true, opacity: 0.72 })
        );
        lanternCableMesh = new THREE.LineSegments(cableGeo, cableMat);
        group.add(lanternCableMesh);
      }

      if (lanternEntries.length > 0) {
        const isGinzan = islandId === 'ginzan';
        const lanternHex = isGinzan ? 0xFF7E3B : 0xFF5A3A;
        const sphereRadius = isGinzan ? 0.32 : 0.26;
        const sphereGeo = trackGeo(new THREE.SphereGeometry(sphereRadius, 8, 6));
        lanternSphereMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: lanternHex,
            emissive: lanternHex,
            emissiveIntensity: 0.25,
            roughness: 0.4,
          })
        );
        lanternSphereMesh = new THREE.InstancedMesh(sphereGeo, lanternSphereMat, lanternEntries.length);
        lanternSphereMesh.frustumCulled = false;

        if (isGinzan) {
          const colAmber = new THREE.Color(0xFF984A);
          const colRed = new THREE.Color(0xFF5A3A);
          for (let i = 0; i < lanternEntries.length; i += 1) {
            lanternSphereMesh.setColorAt(i, i % 3 === 0 ? colRed : colAmber);
          }
          if (lanternSphereMesh.instanceColor) lanternSphereMesh.instanceColor.needsUpdate = true;
        }
        group.add(lanternSphereMesh);

        const haloSize = isGinzan ? 2.15 : 1.7;
        const haloGeo = trackGeo(new THREE.PlaneGeometry(haloSize, haloSize));
        lanternHaloMat = trackMat(createBillboardGlowMaterial(lanternHex, 0));
        lanternHaloMesh = new THREE.InstancedMesh(haloGeo, lanternHaloMat, lanternEntries.length);
        lanternHaloMesh.renderOrder = 5;
        lanternHaloMesh.frustumCulled = false;
        group.add(lanternHaloMesh);
      }
    }

    // -----------------------------------------------------------------------
    // 6L. Build-up Pop Helper (Runs Only While Build Is Active)
    // -----------------------------------------------------------------------
    let propsStatic = false;
    const maxPropEnd = Math.max(maxTreeEnd, maxCarEnd, maxLampEnd, maxBridgeEnd, maxBillboardEnd, maxLanternEnd);

    function syncPropsForBuildTime(bTime, force = false) {
      if (propsStatic && !force) return;
      const done = bTime >= maxPropEnd + 0.05;

      if (trunkMesh && foliageMesh) {
        for (let i = 0; i < treeEntries.length; i += 1) {
          const te = treeEntries[i];
          const p = done ? 1 : easeOutBack(clamp((bTime - te.startSec) / 0.3, 0, 1));
          const s = p <= 0.001 ? 0.0001 : te.scale * p;
          _tmpQuat.setFromAxisAngle(_tmpVecA.set(0, 1, 0), te.rotY);
          _tmpScale.set(s, s, s);
          _tmpMat4.compose(_tmpVecB.set(te.x, p <= 0.001 ? -5 : te.y, te.z), _tmpQuat, _tmpScale);
          trunkMesh.setMatrixAt(i, _tmpMat4);
          foliageMesh.setMatrixAt(i, _tmpMat4);
        }
        trunkMesh.instanceMatrix.needsUpdate = true;
        foliageMesh.instanceMatrix.needsUpdate = true;
      }

      if (carMesh) {
        for (let i = 0; i < carEntries.length; i += 1) {
          const ce = carEntries[i];
          const p = done ? 1 : easeOutBack(clamp((bTime - ce.startSec) / 0.3, 0, 1));
          const s = p <= 0.001 ? 0.0001 : p;
          _tmpQuat.setFromAxisAngle(_tmpVecA.set(0, 1, 0), ce.yaw);
          _tmpScale.set(s, s, s);
          _tmpMat4.compose(_tmpVecB.set(ce.x, p <= 0.001 ? -5 : 0.09, ce.z), _tmpQuat, _tmpScale);
          carMesh.setMatrixAt(i, _tmpMat4);
        }
        carMesh.instanceMatrix.needsUpdate = true;
      }

      if (lampPoleMesh && lampBulbMesh && lampHaloMesh) {
        _tmpQuat.identity();
        for (let i = 0; i < lampEntries.length; i += 1) {
          const le = lampEntries[i];
          const p = done ? 1 : smoothstep(0, 1, clamp((bTime - le.startSec) / 0.3, 0, 1));
          const s = p <= 0.001 ? 0.0001 : p;
          _tmpScale.set(s, s, s);
          _tmpMat4.compose(_tmpVecB.set(le.x, p <= 0.001 ? -5 : 0.07, le.z), _tmpQuat, _tmpScale);
          lampPoleMesh.setMatrixAt(i, _tmpMat4);

          _tmpMat4.compose(_tmpVecB.set(le.x, p <= 0.001 ? -5 : 2.04, le.z), _tmpQuat, _tmpScale);
          lampBulbMesh.setMatrixAt(i, _tmpMat4);
          lampHaloMesh.setMatrixAt(i, _tmpMat4);
        }
        lampPoleMesh.instanceMatrix.needsUpdate = true;
        lampBulbMesh.instanceMatrix.needsUpdate = true;
        lampHaloMesh.instanceMatrix.needsUpdate = true;
      }

      for (let i = 0; i < bridgeAnimEntries.length; i += 1) {
        const be = bridgeAnimEntries[i];
        const p = done ? 1 : easeInOutCubic(clamp((bTime - be.startSec) / 0.55, 0, 1));
        be.mesh.visible = p > 0.01;
        be.mesh.scale.set(p, p, p);
      }

      for (let i = 0; i < billboardEntries.length; i += 1) {
        const bb = billboardEntries[i];
        const p = done ? 1 : easeOutBack(clamp((bTime - bb.startSec) / 0.32, 0, 1));
        bb.mesh.visible = p > 0.01;
        bb.mesh.scale.set(bb.bw * p, bb.bh * p, p);
      }

      if (lanternSphereMesh && lanternHaloMesh) {
        _tmpQuat.identity();
        for (let i = 0; i < lanternEntries.length; i += 1) {
          const ln = lanternEntries[i];
          const p = done ? 1 : easeOutBack(clamp((bTime - ln.startSec) / 0.3, 0, 1));
          const s = p <= 0.001 ? 0.0001 : p;
          _tmpScale.set(s, s, s);
          _tmpMat4.compose(_tmpVecB.set(ln.x, p <= 0.001 ? -5 : ln.y, ln.z), _tmpQuat, _tmpScale);
          lanternSphereMesh.setMatrixAt(i, _tmpMat4);
          lanternHaloMesh.setMatrixAt(i, _tmpMat4);
        }
        lanternSphereMesh.instanceMatrix.needsUpdate = true;
        lanternHaloMesh.instanceMatrix.needsUpdate = true;
        if (lanternCableMesh) lanternCableMesh.visible = bTime > 1.1;
      }

      if (done) propsStatic = true;
    }

    function updateNightAccents(hour, nightFactor, hoveredPlaceId, hoverMix) {
      // Street lamps: warm up smoothly through dusk (16:36..18:48) into night
      const duskWarm =
        hour >= 16.6 && hour <= 21.0
          ? smoothstep(16.6, 18.8, hour)
          : hour > 21.0 || hour < 5.5
            ? 1.0
            : hour < 7.0
              ? 1.0 - smoothstep(5.5, 7.0, hour)
              : 0.0;
      const lampStrength = Math.max(nightFactor, duskWarm * 0.92);

      if (lampBulbMat) {
        lampBulbMat.emissiveIntensity = 0.08 + lampStrength * 1.45;
      }
      if (lampHaloMat) {
        lampHaloMat.uniforms.uOpacity.value = lampStrength * 0.52;
      }

      // Billboards: dim printed signage by day, glowing neon at night or when hovered
      for (let i = 0; i < billboardEntries.length; i += 1) {
        const bb = billboardEntries[i];
        const hoveredBoost =
          hoveredPlaceId && bb.placeId === hoveredPlaceId ? hoverMix : 0;
        const glow = Math.max(lampStrength, hoveredBoost);
        bb.mat.emissiveIntensity = 0.22 + glow * 1.15;
      }

      // Lantern lines: warm red/amber glow at dusk/night (early gas-lamp dusk for Ginzan) or when hovered
      if (lanternSphereMat && lanternHaloMat) {
        const hoveredBoost =
          hoveredPlaceId && lanternOwnerPlaceId === hoveredPlaceId ? hoverMix : 0;
        const isGinzan = islandId === 'ginzan';
        const ginzanDusk =
          isGinzan && hour >= 16.0 && hour <= 21.0
            ? smoothstep(16.0, 17.5, hour)
            : 0;
        const glow = Math.max(lampStrength, ginzanDusk, hoveredBoost);
        const peakEmit = isGinzan ? 1.38 : 1.25;
        lanternSphereMat.emissiveIntensity = 0.20 + glow * peakEmit;
        lanternHaloMat.uniforms.uOpacity.value = glow * (isGinzan ? 0.68 : 0.58);
      }
    }

    function dispose() {
      group.parent && group.parent.remove(group);
      for (let i = 0; i < geometries.length; i += 1) geometries[i].dispose();
      for (let i = 0; i < materials.length; i += 1) materials[i].dispose();
      geometries.length = 0;
      materials.length = 0;
    }

    return {
      id: islandId,
      data,
      group,
      isTallIsland,
      waterLevel,
      places,
      placeIds,
      buildingBoxes,
      buildingCount: validBuildingCount,
      tallestPeak,
      trackedPeaks,
      syncPropsForBuildTime,
      updateNightAccents,
      dispose,
    };
  }

  // =========================================================================
  // 7. Dynamic Long-Lens Framing Solver (Desktop 1440x900 & Mobile 375x812)
  // =========================================================================
  const framing = {
    orbitDist: 345,
    orbitTargetY: 0,
    orbitPos: new THREE.Vector3(0, 190, 288),
    orbitTarget: new THREE.Vector3(0, 0, 0),
  };

  function evalScreenYForOrbit(wx, wy, wz, dist, targetY) {
    const dy = wy - targetY;
    const depth = dist - dy * SIN_ELEV - wz * COS_ELEV;
    const yCam = dy * COS_ELEV - wz * SIN_ELEV;
    const halfH = Math.max(1e-3, depth * TAN_HALF_ORBIT_FOV);
    return 0.5 * (1 - yCam / halfH);
  }

  function recomputeFraming() {
    if (!currentIsland) return;
    const aspect = Math.max(0.32, viewWidth / Math.max(1, viewHeight));
    const isPortrait = aspect < 0.85;

    // Horizontal fit: 100x100 diamond half-width is 50*sqrt(2) = 70.71
    const horizMarginFactor = isPortrait ? 0.94 : 0.88;
    const minDistHoriz = (70.71 / (horizMarginFactor * aspect)) / TAN_HALF_ORBIT_FOV;

    // Precompute rotated tracked skyline peaks at 8 PM (-135 deg)
    const refRad = -135 * DEG2RAD;
    const sinRef = Math.sin(refRad);
    const cosRef = Math.cos(refRad);
    const refPeaks = (currentIsland.trackedPeaks || [currentIsland.tallestPeak || { x: 0, y: 18, z: 0 }]).map((pk) => ({
      y: pk.y,
      rotZ: -pk.x * sinRef + pk.z * cosRef,
    }));
    const topY = (currentIsland.tallestPeak && currentIsland.tallestPeak.y) || 18;
    const botZ = 70.71;
    const botY = -BASE_DEPTH;

    function minPeakScreenY(dist, targetY) {
      let best = Infinity;
      for (let i = 0; i < refPeaks.length; i += 1) {
        const sy = evalScreenYForOrbit(0, refPeaks[i].y, refPeaks[i].rotZ, dist, targetY);
        if (sy < best) best = sy;
      }
      return best;
    }

    if (isPortrait) {
      // Portrait mobile: keep entire diamond comfortably visible between title/switcher & clock
      const dist = Math.max(minDistHoriz, 360);
      const desiredBotScreenY = 0.72;
      let targetY = currentIsland.isTallIsland ? topY * 0.25 : 4;
      for (let it = 0; it < 10; it += 1) {
        const curBot = evalScreenYForOrbit(0, botY, botZ, dist, targetY);
        const depthBot = dist - (botY - targetY) * SIN_ELEV - botZ * COS_ELEV;
        const dScreenDTarget = COS_ELEV / (2 * depthBot * TAN_HALF_ORBIT_FOV);
        targetY += (desiredBotScreenY - curBot) / dScreenDTarget;
      }
      framing.orbitDist = dist;
      framing.orbitTargetY = targetY;
    } else if (currentIsland.isTallIsland) {
      // Tall city islands (Yamagata, Sendai): nearest bottom corner ~86%, tallest spire ~8%
      const desiredBot = 0.86;
      const desiredTop = 0.08;
      let dist = Math.max(minDistHoriz, 320);
      let targetY = topY * 0.35;

      for (let it = 0; it < 14; it += 1) {
        // 1. Adjust targetY to pin bottom corner to 0.86
        const curBot = evalScreenYForOrbit(0, botY, botZ, dist, targetY);
        const depthBot = dist - (botY - targetY) * SIN_ELEV - botZ * COS_ELEV;
        const dBotDT = COS_ELEV / (2 * depthBot * TAN_HALF_ORBIT_FOV);
        targetY += (desiredBot - curBot) / dBotDT;

        // 2. Adjust dist to pin highest skyline tip to 0.08
        const curTop = minPeakScreenY(dist, targetY);
        const spanCur = desiredBot - curTop;
        const spanTarget = desiredBot - desiredTop;
        if (spanCur > 0.05) {
          dist = clamp(dist * (spanCur / spanTarget), minDistHoriz, 540);
        }
      }
      // Final bottom pin pass
      for (let it = 0; it < 4; it += 1) {
        const curBot = evalScreenYForOrbit(0, botY, botZ, dist, targetY);
        const depthBot = dist - (botY - targetY) * SIN_ELEV - botZ * COS_ELEV;
        const dBotDT = COS_ELEV / (2 * depthBot * TAN_HALF_ORBIT_FOV);
        targetY += (desiredBot - curBot) / dBotDT;
      }

      framing.orbitDist = dist;
      framing.orbitTargetY = targetY;
    } else {
      // Low islands (Ginzan, Matsushima, Fox): nearest bottom corner ~86%, highest roof ~28-36%
      const desiredBot = 0.86;
      let dist = Math.max(minDistHoriz, 358);
      let targetY = 0;

      // Pick comfortable distance so top roof sits naturally in [0.28, 0.36] without needle zoom
      for (let it = 0; it < 10; it += 1) {
        const curBot = evalScreenYForOrbit(0, botY, botZ, dist, targetY);
        const depthBot = dist - (botY - targetY) * SIN_ELEV - botZ * COS_ELEV;
        const dBotDT = COS_ELEV / (2 * depthBot * TAN_HALF_ORBIT_FOV);
        targetY += (desiredBot - curBot) / dBotDT;

        const curTop = minPeakScreenY(dist, targetY);
        const curBack = evalScreenYForOrbit(0, 0, -70.71, dist, targetY);
        if (curTop < 0.28) {
          dist = Math.min(460, dist * 1.03);
        } else if (curTop > 0.36 && curBack > 0.19) {
          dist = Math.max(minDistHoriz, Math.max(315, dist * 0.97));
        }
      }
      // Final bottom pin pass
      for (let it = 0; it < 4; it += 1) {
        const curBot = evalScreenYForOrbit(0, botY, botZ, dist, targetY);
        const depthBot = dist - (botY - targetY) * SIN_ELEV - botZ * COS_ELEV;
        const dBotDT = COS_ELEV / (2 * depthBot * TAN_HALF_ORBIT_FOV);
        targetY += (desiredBot - curBot) / dBotDT;
      }

      framing.orbitDist = dist;
      framing.orbitTargetY = targetY;
    }

    framing.orbitTarget.set(0, framing.orbitTargetY, 0);
    framing.orbitPos.set(
      0,
      framing.orbitTargetY + framing.orbitDist * SIN_ELEV,
      framing.orbitDist * COS_ELEV
    );
  }

  // =========================================================================
  // 8. Engine State Machine & Dive Math
  // =========================================================================
  let currentIsland = null;
  let activeIslandId = resolveInitialIslandId();
  let mode = reducedMotion ? 'orbit' : 'building'; // building | orbit | diving | landed | hopping | returning | switching

  let angleDeg = reducedMotion ? -135 : -240; // -240 = 1 PM, -135 = 8 PM
  let angVelDegPerSec = 0;
  let stepTargetAngle = null;
  let isDragging = false;
  let idleTime = 0;

  // Build-up state
  let buildTime = reducedMotion ? 20 : 0;
  let buildHurry = false;
  let buildRotateEnabled = !reducedMotion;
  let buildStartAngleDeg = -240;
  let buildEndAngleDeg = -135;
  let buildLabelStart = 4.6;
  let buildTotalDur = 5.65;

  // Hover state
  let externalHoverId = null;
  let meshHoverId = null;
  let hoveredPlaceId = null;
  let lastHoverDistrictIdx = -1;
  let hoverMix = 0;

  // Active place, dive & switch state
  let activePlaceId = null;
  let uiFade = 1;
  let cardVisible = false;

  const diveState = {
    elapsed: 0,
    duration: 2.3,
    turnDuration: 1.0,
    startAngleDeg: -135,
    targetAngleDeg: -135,
    startPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    startFov: ORBIT_FOV,
    endLocalPos: new THREE.Vector3(),
    endLocalTarget: new THREE.Vector3(),
    endPos: new THREE.Vector3(),
    endTarget: new THREE.Vector3(),
    endFov: DIVE_FOV,
    startLocalPos: new THREE.Vector3(),
    startLocalTarget: new THREE.Vector3(),
    arcHeight: 20,
    targetPlaceId: null,
  };

  const switchState = {
    pendingId: null,
    elapsed: 0,
    duration: 0.6,
    startY: 0,
  };

  // Landed cursor lean
  let pointerNdcX = 0;
  let pointerNdcY = 0;
  let leanX = 0;
  let leanY = 0;
  const landedBaseLocalPos = new THREE.Vector3();
  const landedBaseLocalTarget = new THREE.Vector3();

  // Current live camera state
  const liveCamPos = new THREE.Vector3();
  const liveCamTarget = new THREE.Vector3();

  // Perf counters
  let fpsEma = 60;
  let elapsedTotal = 0;
  let prevFrameNow = performance.now();
  let rafId = 0;

  function getRoofHeightBeneath(lx, lz, margin = 2.2) {
    if (!currentIsland) return 0;
    const boxes = currentIsland.buildingBoxes;
    let maxH = 0;
    for (let i = 0; i < boxes.length; i += 1) {
      const b = boxes[i];
      if (
        lx >= b.minX - margin &&
        lx <= b.maxX + margin &&
        lz >= b.minZ - margin &&
        lz <= b.maxZ + margin
      ) {
        if (b.maxY > maxH) maxH = b.maxY;
      }
    }
    return maxH;
  }

  function computeDiveLocalPose(placeId) {
    const anchors = (currentIsland && currentIsland.data && currentIsland.data.anchors) || {};
    const anchor = anchors[placeId] || { x: 50, z: 50, diveDir: [0.707, 0.707], tallestRoof: 14 };
    const ax = Number(anchor.x) - HALF_BLOCK;
    const az = Number(anchor.z) - HALF_BLOCK;
    let dx = Array.isArray(anchor.diveDir) ? Number(anchor.diveDir[0]) : 0.707;
    let dz = Array.isArray(anchor.diveDir) ? Number(anchor.diveDir[1]) : 0.707;
    const dLen = Math.hypot(dx, dz);
    if (!Number.isFinite(dLen) || dLen < 0.01) {
      dx = 0.707;
      dz = 0.707;
    } else {
      dx /= dLen;
      dz /= dLen;
    }

    // Back off slightly along diveDir (26..32 units) when a tall building sits within 6 units of the camera
    let diveDist = DIVE_DIST;
    const nearRoof26 = getRoofHeightBeneath(ax + dx * DIVE_DIST, az + dz * DIVE_DIST, 6.0);
    if (nearRoof26 > 10) {
      let bestNearRoof = nearRoof26;
      for (let cand = DIVE_DIST + 2; cand <= 32; cand += 2) {
        const rc = getRoofHeightBeneath(ax + dx * cand, az + dz * cand, 6.0);
        if (rc < bestNearRoof - 1.5) {
          bestNearRoof = rc;
          diveDist = cand;
        }
      }
    }

    const camLX = ax + dx * diveDist;
    const camLZ = az + dz * diveDist;
    const roofBelow = getRoofHeightBeneath(camLX, camLZ, 3.0);

    // Clear foreground buildings up to 12 units ahead along the sightline to the anchor
    let maxForegroundRoof = roofBelow;
    for (let step = 3; step <= 12; step += 3) {
      const sx = camLX - dx * step;
      const sz = camLZ - dz * step;
      const fgH = getRoofHeightBeneath(sx, sz, 4.0);
      if (fgH > maxForegroundRoof) maxForegroundRoof = fgH;
    }

    const tallest = Number(anchor.tallestRoof) || 10;
    const isTall = Boolean(currentIsland && currentIsland.isTallIsland);
    const camLY = Math.max(15, tallest + 10, maxForegroundRoof + 8, roofBelow + 8);
    const pitchDeg = isTall ? 14.5 : tallest < 12 ? 18.0 : 16.0;
    const lookLY = Math.max(4.0, camLY - diveDist * Math.tan(pitchDeg * DEG2RAD));

    return {
      camLocal: new THREE.Vector3(camLX, camLY, camLZ),
      lookLocal: new THREE.Vector3(ax, lookLY, az),
    };
  }

  function mountIsland(islandId, { immediate = false, rotateBuild = false } = {}) {
    if (currentIsland) {
      currentIsland.dispose();
      currentIsland = null;
    }
    activeIslandId = islandId;
    currentIsland = buildIsland(islandId);
    cityGroup.add(currentIsland.group);
    recomputeFraming();

    externalHoverId = null;
    meshHoverId = null;
    hoveredPlaceId = null;
    lastHoverDistrictIdx = -1;
    hoverMix = 0;
    sharedUniforms.uHoverDistrict.value = -1;
    sharedUniforms.uHoverMix.value = 0;

    activePlaceId = null;
    cardVisible = false;
    uiFade = 1;

    if (immediate) {
      mode = 'orbit';
      buildTime = 20;
      buildHurry = false;
      buildRotateEnabled = false;
      cityGroup.position.y = 0;
      sharedUniforms.uBuildTime.value = 20;
      currentIsland.syncPropsForBuildTime(20, true);
    } else {
      mode = 'building';
      buildTime = 0;
      buildHurry = false;
      buildRotateEnabled = rotateBuild;
      buildLabelStart = rotateBuild ? 4.6 : 2.5;
      buildTotalDur = rotateBuild ? 5.65 : 3.35;
      cityGroup.position.y = -40;
      sharedUniforms.uBuildTime.value = 0;
      currentIsland.syncPropsForBuildTime(0, true);
    }

    camera.fov = ORBIT_FOV;
    camera.updateProjectionMatrix();
    liveCamPos.copy(framing.orbitPos);
    liveCamTarget.copy(framing.orbitTarget);
    camera.position.copy(liveCamPos);
    camera.lookAt(liveCamTarget);
  }

  // =========================================================================
  // 9. Lighting & State Synchronization
  // =========================================================================
  let lastShadowEnabled = true;

  function updateLighting(hour, nightFactor, bgSample) {
    const sunParams = sampleSunParams(hour, sunLight.color);
    sunLight.intensity = sunParams.intensity;

    // Position sun in camera-relative world frame (front-left, 42 deg day / 15 deg dusk)
    _tmpVecA.subVectors(liveCamPos, liveCamTarget);
    _tmpVecA.y = 0;
    if (_tmpVecA.lengthSq() < 1e-4) _tmpVecA.set(0, 0, 1);
    _tmpVecA.normalize(); // backToCam horizontal vector

    // Camera-left horizontal vector = cross(up, backToCam)? Check:
    // If backToCam = (0, 0, +1), up = (0, 1, 0):
    // up x backToCam = (+1, 0, 0) = RIGHT! So LEFT = backToCam x up = (-1, 0, 0)!
    _tmpVecB.set(-_tmpVecA.z, 0, _tmpVecA.x); //Wait: (-1, 0, 0) when A=(0,0,1) -> (-A.z, 0, A.x)! Let's verify: A=(0,0,1) -> (-1, 0, 0) = LEFT!
    const azRad = 38 * DEG2RAD;
    const sunDirX = _tmpVecA.x * Math.cos(azRad) + _tmpVecB.x * Math.sin(azRad);
    const sunDirZ = _tmpVecA.z * Math.cos(azRad) + _tmpVecB.z * Math.sin(azRad);
    const elRad = sunParams.elevDeg * DEG2RAD;
    const dist = 175;

    const tgtX = mode === 'orbit' || mode === 'building' || mode === 'switching' ? 0 : liveCamTarget.x;
    const tgtZ = mode === 'orbit' || mode === 'building' || mode === 'switching' ? 0 : liveCamTarget.z;
    sunLight.position.set(
      tgtX + sunDirX * dist * Math.cos(elRad),
      dist * Math.sin(elRad),
      tgtZ + sunDirZ * dist * Math.cos(elRad)
    );
    sunLight.target.position.set(tgtX, 0, tgtZ);
    sunLight.target.updateMatrixWorld();

    // Disable shadow passes cleanly at night (night > 0.85) with zero shader recompile
    const shadowsActive = nightFactor <= 0.85;
    sunLight.shadow.intensity = shadowsActive ? (1 - smoothstep(0.58, 0.85, nightFactor)) * 0.84 : 0;
    if (shadowsActive !== lastShadowEnabled) {
      lastShadowEnabled = shadowsActive;
      renderer.shadowMap.autoUpdate = shadowsActive;
      if (shadowsActive) renderer.shadowMap.needsUpdate = true;
    }

    // Hemisphere light: tinted by page bg by day, #A3B3DD over #2A2F3A at night (intensity 0.6 -> 2.0)
    _tmpColA.setRGB(bgSample.r / 255, bgSample.g / 255, bgSample.b / 255, THREE.SRGBColorSpace);
    _tmpColA.lerp(_tmpColB.setHex(0xFFFFFF), 0.35);
    _tmpColC.setHex(0xA3B3DD);
    hemiLight.color.copy(_tmpColA).lerp(_tmpColC, nightFactor);

    _tmpColA.setHex(0x4A4640);
    _tmpColB.setHex(0x2A2F3A);
    hemiLight.groundColor.copy(_tmpColA).lerp(_tmpColB, nightFactor);
    hemiLight.intensity = lerp(0.62, 2.0, nightFactor);
  }

  function projectLabels(labelBuildProgress) {
    const out = [];
    if (!currentIsland) return out;
    const anchors = currentIsland.data.anchors || {};
    const places = currentIsland.places;
    const canShow =
      mode === 'orbit' || (mode === 'building' && labelBuildProgress > 0.005);

    cityGroup.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);

    for (let i = 0; i < places.length; i += 1) {
      const p = places[i];
      const a = anchors[p.id];
      if (!a) {
        out.push({ id: p.id, x: viewWidth * 0.5, y: viewHeight * 0.5, visible: false });
        continue;
      }
      const lx = Number(a.x) - HALF_BLOCK;
      const lz = Number(a.z) - HALF_BLOCK;
      const ly = Math.max(6.5, (Number(a.tallestRoof) || 10) + 3.2);
      _tmpProj.set(lx, ly, lz).applyMatrix4(cityGroup.matrixWorld).project(camera);
      const sx = (_tmpProj.x * 0.5 + 0.5) * viewWidth;
      const sy = (-_tmpProj.y * 0.5 + 0.5) * viewHeight;
      const inFront = _tmpProj.z >= -1 && _tmpProj.z <= 1;
      out.push({
        id: p.id,
        x: sx,
        y: sy,
        visible: canShow && inFront,
      });
    }
    return out;
  }

  function emitState(bgSample, nightFactor, labelBuildProgress) {
    if (!callbacks || typeof callbacks.onStateChange !== 'function') return;
    const hour = angleDegToHour(angleDeg);
    const labels = projectLabels(labelBuildProgress);
    callbacks.onStateChange({
      hour,
      angleDeg,
      bgHex: bgSample.hex,
      bgBrightness: bgSample.brightness,
      nightFactor,
      mode,
      islandId: activeIslandId,
      hoveredPlaceId,
      activePlaceId,
      uiFade,
      cardVisible,
      labelBuildProgress,
      labels,
    });
  }

  // =========================================================================
  // 10. Raycast Hover on Buildings (Fast Local AABB Ray Test)
  // =========================================================================
  function raycastDistrictAtClient(clientX, clientY) {
    if (!currentIsland || mode !== 'orbit') return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    _tmpNdc.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    _tmpRaycaster.setFromCamera(_tmpNdc, camera);
    cityGroup.updateMatrixWorld(true);
    _tmpInvMat4.copy(cityGroup.matrixWorld).invert();
    _tmpRay.copy(_tmpRaycaster.ray).applyMatrix4(_tmpInvMat4);

    const boxes = currentIsland.buildingBoxes;
    let bestDistSq = Infinity;
    let bestPlaceId = null;

    for (let i = 0; i < boxes.length; i += 1) {
      const b = boxes[i];
      _tmpBox.min.set(b.minX, b.minY, b.minZ);
      _tmpBox.max.set(b.maxX, b.maxY, b.maxZ);
      const hit = _tmpRay.intersectBox(_tmpBox, _tmpHitPt);
      if (hit) {
        const dSq = _tmpRay.origin.distanceToSquared(hit);
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestPlaceId = b.placeId;
        }
      }
    }
    return bestPlaceId;
  }

  function onCanvasPointerMove(e) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      pointerNdcX = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      pointerNdcY = clamp(-(((e.clientY - rect.top) / rect.height) * 2 - 1), -1, 1);
    }
    if (mode !== 'orbit' || isDragging) {
      meshHoverId = null;
      return;
    }
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
      meshHoverId = raycastDistrictAtClient(e.clientX, e.clientY);
    }
  }

  function onCanvasPointerDown(e) {
    if (mode === 'orbit' && e.pointerType !== 'mouse') {
      meshHoverId = raycastDistrictAtClient(e.clientX, e.clientY);
    }
  }

  function onCanvasPointerLeave() {
    meshHoverId = null;
    pointerNdcX = 0;
    pointerNdcY = 0;
  }

  canvas.addEventListener('pointermove', onCanvasPointerMove, { passive: true });
  canvas.addEventListener('pointerdown', onCanvasPointerDown, { passive: true });
  canvas.addEventListener('pointerleave', onCanvasPointerLeave, { passive: true });

  // =========================================================================
  // 11. Main Animation Loop (Clamped 0..50ms Real Elapsed Time)
  // =========================================================================
  function stepFrame(dt) {
    elapsedTotal += dt;
    sharedUniforms.uTime.value = elapsedTotal;

    // 1. State-specific motion updates
    let labelBuildProgress = 1;

    if (mode === 'building') {
      const speed = buildHurry ? 4.0 : 1.0;
      buildTime += dt * speed;
      sharedUniforms.uBuildTime.value = buildTime;

      // Block rises from y = -40 in 1.15s with cubic-bezier(.16, 1, .3, 1)
      const slideT = clamp(buildTime / 1.15, 0, 1);
      const slideEase = evalCubicBezier(0.16, 1, 0.3, 1, slideT);
      cityGroup.position.y = -40 * (1 - slideEase);

      // Initial load: rotate 105 deg from 1 PM -> 8 PM over 5.0s starting at 0.35s
      if (buildRotateEnabled) {
        const rotT = clamp((buildTime - 0.35) / 5.0, 0, 1);
        angleDeg = lerp(buildStartAngleDeg, buildEndAngleDeg, easeInOutCubic(rotT));
      } else {
        if (!isDragging && Math.abs(angVelDegPerSec) > 0.05) {
          angleDeg += angVelDegPerSec * dt;
          angVelDegPerSec *= Math.pow(0.96, dt * 60);
        }
        if (stepTargetAngle !== null) {
          const diff = stepTargetAngle - angleDeg;
          angleDeg += diff * (1 - Math.exp(-10 * dt));
          if (Math.abs(diff) < 0.05) {
            angleDeg = stepTargetAngle;
            stepTargetAngle = null;
          }
        }
      }

      if (currentIsland) currentIsland.syncPropsForBuildTime(buildTime);

      labelBuildProgress = clamp((buildTime - buildLabelStart) / 0.9, 0, 1);

      if (buildTime >= buildTotalDur) {
        mode = 'orbit';
        buildHurry = false;
        buildRotateEnabled = false;
        cityGroup.position.y = 0;
        if (currentIsland) currentIsland.syncPropsForBuildTime(20);
        labelBuildProgress = 1;
        idleTime = 0;
      }

      liveCamPos.copy(framing.orbitPos);
      liveCamTarget.copy(framing.orbitTarget);
      camera.fov = ORBIT_FOV;
      camera.updateProjectionMatrix();
    } else if (mode === 'orbit') {
      cityGroup.position.y = 0;
      labelBuildProgress = 1;

      if (stepTargetAngle !== null) {
        const diff = stepTargetAngle - angleDeg;
        angleDeg += diff * (1 - Math.exp(-10 * dt));
        if (Math.abs(diff) < 0.05) {
          angleDeg = stepTargetAngle;
          stepTargetAngle = null;
        }
        idleTime = 0;
      } else if (!isDragging) {
        if (Math.abs(angVelDegPerSec) > 0.08) {
          angleDeg += angVelDegPerSec * dt;
          angVelDegPerSec *= Math.pow(0.96, dt * 60);
          idleTime = 0;
        } else {
          angVelDegPerSec = 0;
          if (!reducedMotion && !hoveredPlaceId) {
            idleTime += dt;
            if (idleTime >= 3.5) {
              const ramp = smoothstep(3.5, 4.5, idleTime);
              angleDeg += 1.6 * ramp * dt;
            }
          }
        }
      }

      uiFade = Math.min(1, uiFade + dt * 4);
      liveCamPos.copy(framing.orbitPos);
      liveCamTarget.copy(framing.orbitTarget);
      if (Math.abs(camera.fov - ORBIT_FOV) > 0.01) {
        camera.fov = ORBIT_FOV;
        camera.updateProjectionMatrix();
      }
    } else if (mode === 'diving') {
      labelBuildProgress = 0;
      diveState.elapsed += dt;
      const t = clamp(diveState.elapsed / diveState.duration, 0, 1);
      const s = easeInOutSine(t);

      // Fade HUD out in first 0.3s
      uiFade = 1 - clamp(diveState.elapsed / 0.3, 0, 1);

      // Turn city shortest way to place.hour in <= 1.3s
      const turnT = clamp(diveState.elapsed / Math.max(0.05, diveState.turnDuration), 0, 1);
      angleDeg = lerp(diveState.startAngleDeg, diveState.targetAngleDeg, easeInOutCubic(turnT));
      const angleRad = angleDeg * DEG2RAD;

      // Recompute world destination at targetAngleDeg for smooth convergence
      localToWorldXZ(
        diveState.endLocalPos.x,
        diveState.endLocalPos.y,
        diveState.endLocalPos.z,
        diveState.targetAngleDeg * DEG2RAD,
        diveState.endPos
      );
      localToWorldXZ(
        diveState.endLocalTarget.x,
        diveState.endLocalTarget.y,
        diveState.endLocalTarget.z,
        diveState.targetAngleDeg * DEG2RAD,
        diveState.endTarget
      );

      // Logarithmic distance interpolation
      const dist0 = Math.max(1, diveState.startPos.distanceTo(diveState.startTarget));
      const dist1 = Math.max(1, diveState.endPos.distanceTo(diveState.endTarget));
      const dist = dist0 * Math.pow(dist1 / dist0, s);

      liveCamTarget.lerpVectors(diveState.startTarget, diveState.endTarget, s);
      _tmpVecA.subVectors(diveState.startPos, diveState.startTarget).normalize();
      _tmpVecB.subVectors(diveState.endPos, diveState.endTarget).normalize();
      _tmpVecC.copy(_tmpVecA).lerp(_tmpVecB, s).normalize();
      liveCamPos.copy(liveCamTarget).addScaledVector(_tmpVecC, dist);

      // Clamp camera >= 6 units above any roof beneath it
      worldToLocalXZ(liveCamPos.x, liveCamPos.y, liveCamPos.z, angleRad, _tmpVecD);
      const roofH = getRoofHeightBeneath(_tmpVecD.x, _tmpVecD.z, 2.2);
      if (liveCamPos.y < roofH + 6.0) {
        liveCamPos.y = roofH + 6.0;
      }

      camera.fov = lerp(diveState.startFov, diveState.endFov, s);
      camera.updateProjectionMatrix();

      if (t >= 1) {
        angleDeg = diveState.targetAngleDeg;
        mode = 'landed';
        activePlaceId = diveState.targetPlaceId;
        cardVisible = true;
        uiFade = 0;
        landedBaseLocalPos.copy(diveState.endLocalPos);
        landedBaseLocalTarget.copy(diveState.endLocalTarget);
        leanX = 0;
        leanY = 0;
      }
    } else if (mode === 'landed') {
      labelBuildProgress = 0;
      uiFade = 0;
      cardVisible = true;
      const angleRad = angleDeg * DEG2RAD;

      const targetLeanX = reducedMotion ? 0 : pointerNdcX * 3.0 * DEG2RAD;
      const targetLeanY = reducedMotion ? 0 : pointerNdcY * 2.0 * DEG2RAD;
      const leanRate = 1 - Math.exp(-5.0 * dt);
      leanX += (targetLeanX - leanX) * leanRate;
      leanY += (targetLeanY - leanY) * leanRate;

      localToWorldXZ(
        landedBaseLocalPos.x,
        landedBaseLocalPos.y,
        landedBaseLocalPos.z,
        angleRad,
        liveCamPos
      );
      localToWorldXZ(
        landedBaseLocalTarget.x,
        landedBaseLocalTarget.y,
        landedBaseLocalTarget.z,
        angleRad,
        liveCamTarget
      );

      // Subtle 3 deg eased cursor lean around look direction
      _tmpVecA.subVectors(liveCamTarget, liveCamPos);
      const lookDist = _tmpVecA.length() || 1;
      _tmpVecA.normalize();
      _tmpVecB.set(0, 1, 0);
      _tmpVecC.crossVectors(_tmpVecA, _tmpVecB).normalize(); // right
      _tmpVecD.crossVectors(_tmpVecC, _tmpVecA).normalize(); // up

      liveCamTarget
        .copy(liveCamPos)
        .addScaledVector(_tmpVecA, lookDist)
        .addScaledVector(_tmpVecC, Math.tan(leanX) * lookDist)
        .addScaledVector(_tmpVecD, Math.tan(leanY) * lookDist);

      if (Math.abs(camera.fov - DIVE_FOV) > 0.01) {
        camera.fov = DIVE_FOV;
        camera.updateProjectionMatrix();
      }
    } else if (mode === 'hopping') {
      labelBuildProgress = 0;
      uiFade = 0;
      cardVisible = false;
      diveState.elapsed += dt;
      const t = clamp(diveState.elapsed / diveState.duration, 0, 1);
      const s = easeInOutSine(t);

      const turnT = clamp(diveState.elapsed / Math.max(0.1, diveState.turnDuration), 0, 1);
      angleDeg = lerp(diveState.startAngleDeg, diveState.targetAngleDeg, easeInOutCubic(turnT));
      const angleRad = angleDeg * DEG2RAD;

      // Interpolate smoothly in island local space with parabolic arc up-and-over
      _tmpVecA.lerpVectors(diveState.startLocalPos, diveState.endLocalPos, s);
      _tmpVecA.y += diveState.arcHeight * Math.sin(Math.PI * s);
      const roofH = getRoofHeightBeneath(_tmpVecA.x, _tmpVecA.z, 2.2);
      if (_tmpVecA.y < roofH + 6.0) _tmpVecA.y = roofH + 6.0;

      _tmpVecB.lerpVectors(diveState.startLocalTarget, diveState.endLocalTarget, s);

      localToWorldXZ(_tmpVecA.x, _tmpVecA.y, _tmpVecA.z, angleRad, liveCamPos);
      localToWorldXZ(_tmpVecB.x, _tmpVecB.y, _tmpVecB.z, angleRad, liveCamTarget);

      camera.fov = DIVE_FOV - 4.0 * Math.sin(Math.PI * s);
      camera.updateProjectionMatrix();

      if (t >= 1) {
        angleDeg = diveState.targetAngleDeg;
        mode = 'landed';
        activePlaceId = diveState.targetPlaceId;
        cardVisible = true;
        landedBaseLocalPos.copy(diveState.endLocalPos);
        landedBaseLocalTarget.copy(diveState.endLocalTarget);
        camera.fov = DIVE_FOV;
        camera.updateProjectionMatrix();
        leanX = 0;
        leanY = 0;
      }
    } else if (mode === 'returning') {
      labelBuildProgress = 0;
      cardVisible = false;
      diveState.elapsed += dt;
      const t = clamp(diveState.elapsed / diveState.duration, 0, 1);
      const s = easeInOutSine(t);

      // Fade HUD back in during the final 0.45s
      const remaining = Math.max(0, diveState.duration - diveState.elapsed);
      uiFade = 1 - clamp(remaining / 0.45, 0, 1);

      const dist0 = Math.max(1, diveState.startPos.distanceTo(diveState.startTarget));
      const dist1 = Math.max(1, framing.orbitPos.distanceTo(framing.orbitTarget));
      const dist = dist0 * Math.pow(dist1 / dist0, s);

      liveCamTarget.lerpVectors(diveState.startTarget, framing.orbitTarget, s);
      _tmpVecA.subVectors(diveState.startPos, diveState.startTarget).normalize();
      _tmpVecB.subVectors(framing.orbitPos, framing.orbitTarget).normalize();
      _tmpVecC.copy(_tmpVecA).lerp(_tmpVecB, s).normalize();
      liveCamPos.copy(liveCamTarget).addScaledVector(_tmpVecC, dist);

      const angleRad = angleDeg * DEG2RAD;
      worldToLocalXZ(liveCamPos.x, liveCamPos.y, liveCamPos.z, angleRad, _tmpVecD);
      const roofH = getRoofHeightBeneath(_tmpVecD.x, _tmpVecD.z, 2.0);
      if (liveCamPos.y < roofH + 6.0) liveCamPos.y = roofH + 6.0;

      camera.fov = lerp(diveState.startFov, ORBIT_FOV, s);
      camera.updateProjectionMatrix();

      if (t >= 1) {
        mode = 'orbit';
        activePlaceId = null;
        uiFade = 1;
        labelBuildProgress = 1;
        idleTime = 0;
        camera.fov = ORBIT_FOV;
        camera.updateProjectionMatrix();
        liveCamPos.copy(framing.orbitPos);
        liveCamTarget.copy(framing.orbitTarget);
      }
    } else if (mode === 'switching') {
      labelBuildProgress = 0;
      switchState.elapsed += dt;
      const t = clamp(switchState.elapsed / switchState.duration, 0, 1);
      cityGroup.position.y = lerp(switchState.startY, -45, easeInCubic(t));

      liveCamPos.copy(framing.orbitPos);
      liveCamTarget.copy(framing.orbitTarget);

      if (t >= 1) {
        const nextId = switchState.pendingId;
        switchState.pendingId = null;
        mountIsland(nextId, { immediate: reducedMotion, rotateBuild: false });
        labelBuildProgress = reducedMotion ? 1 : 0;
      }
    }

    // 2. Apply city rotation & camera transform
    cityGroup.rotation.y = angleDeg * DEG2RAD;
    camera.position.copy(liveCamPos);
    camera.lookAt(liveCamTarget);

    // 3. Resolve hover & smooth 0.15s hover transition
    hoveredPlaceId = mode === 'orbit' ? (externalHoverId || meshHoverId || null) : null;
    const hoverIdx =
      hoveredPlaceId && currentIsland
        ? currentIsland.placeIds.indexOf(hoveredPlaceId)
        : -1;

    if (hoverIdx >= 0) {
      lastHoverDistrictIdx = hoverIdx;
      hoverMix = Math.min(1, hoverMix + dt / 0.15);
    } else {
      hoverMix = Math.max(0, hoverMix - dt / 0.15);
      if (hoverMix <= 0.001) {
        lastHoverDistrictIdx = -1;
      }
    }
    sharedUniforms.uHoverDistrict.value = lastHoverDistrictIdx;
    sharedUniforms.uHoverMix.value = hoverMix;

    // 4. Time-of-day colors, uniforms, lighting & accents
    const hour = angleDegToHour(angleDeg);
    const nightFactor = computeNightFactor(hour);
    const winProb = computeWindowProb(hour);
    const bgSample = sampleBgColor(hour);

    sharedUniforms.uNight.value = nightFactor;
    sharedUniforms.uWindowProb.value = winProb;

    updateLighting(hour, nightFactor, bgSample);
    if (currentIsland) {
      currentIsland.updateNightAccents(hour, nightFactor, hoveredPlaceId, hoverMix);
    }

    // 5. Render & emit UI state
    renderer.render(scene, camera);
    emitState(bgSample, nightFactor, labelBuildProgress);
  }

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const rawDt = (now - prevFrameNow) * 0.001;
    prevFrameNow = now;
    if (rawDt > 0.0005 && rawDt < 0.5) {
      fpsEma = fpsEma * 0.9 + (1 / rawDt) * 0.1;
    }
    const dt = Math.min(0.05, Math.max(0, rawDt));
    stepFrame(dt);
  }

  // =========================================================================
  // 12. Public API
  // =========================================================================
  function selectIsland(id) {
    if (!id || !islandsData[id]) return;
    if (id === activeIslandId && mode !== 'switching') {
      if (mode === 'landed' || mode === 'diving' || mode === 'hopping') {
        backToCity();
      }
      return;
    }

    // Exit landed/diving gracefully and reset camera to orbit framing
    activePlaceId = null;
    cardVisible = false;
    externalHoverId = null;
    meshHoverId = null;
    hoveredPlaceId = null;
    uiFade = 1;
    stepTargetAngle = null;
    angVelDegPerSec = 0;

    if (reducedMotion) {
      mountIsland(id, { immediate: true, rotateBuild: false });
      stepFrame(0);
      return;
    }

    if (mode === 'switching') {
      switchState.pendingId = id;
      return;
    }

    camera.fov = ORBIT_FOV;
    camera.updateProjectionMatrix();
    liveCamPos.copy(framing.orbitPos);
    liveCamTarget.copy(framing.orbitTarget);

    mode = 'switching';
    switchState.pendingId = id;
    switchState.elapsed = 0;
    switchState.duration = 0.6;
    switchState.startY = cityGroup.position.y;
  }

  function setHour(h) {
    if (typeof h !== 'number' || !Number.isFinite(h)) return;
    angleDeg += shortestDeltaDegToHour(angleDeg, h);
    angVelDegPerSec = 0;
    stepTargetAngle = null;
    buildRotateEnabled = false;
    idleTime = 0;
    // Sync visuals & callbacks immediately
    const hour = angleDegToHour(angleDeg);
    const nightFactor = computeNightFactor(hour);
    const winProb = computeWindowProb(hour);
    const bgSample = sampleBgColor(hour);
    cityGroup.rotation.y = angleDeg * DEG2RAD;
    sharedUniforms.uNight.value = nightFactor;
    sharedUniforms.uWindowProb.value = winProb;
    updateLighting(hour, nightFactor, bgSample);
    if (currentIsland) {
      currentIsland.updateNightAccents(hour, nightFactor, hoveredPlaceId, hoverMix);
    }
    renderer.render(scene, camera);
    const lbp = mode === 'orbit' ? 1 : mode === 'building' ? clamp((buildTime - buildLabelStart) / 0.9, 0, 1) : 0;
    emitState(bgSample, nightFactor, lbp);
  }

  function stepHour(deltaHours) {
    const step = Number(deltaHours) || 0;
    if (step === 0) return;
    if (mode === 'building') {
      hurryBuild();
      buildRotateEnabled = false;
    }
    if (mode !== 'orbit' && mode !== 'building') return;
    stepTargetAngle = (stepTargetAngle !== null ? stepTargetAngle : angleDeg) + step * 15;
    angVelDegPerSec = 0;
    idleTime = 0;
  }

  function dragByDeltaPx(dxPx) {
    const dx = Number(dxPx) || 0;
    if (mode === 'building') {
      buildHurry = true;
      buildRotateEnabled = false;
    }
    if (mode !== 'orbit' && mode !== 'building') return;
    const deltaDeg = (dx / Math.max(viewWidth, 320)) * 150;
    angleDeg += deltaDeg;
    stepTargetAngle = null;
    isDragging = true;
    meshHoverId = null;
    idleTime = 0;
    const estVel = clamp(deltaDeg * 60, -540, 540);
    angVelDegPerSec = angVelDegPerSec * 0.55 + estVel * 0.45;
  }

  function endDrag(velPxPerSec) {
    isDragging = false;
    if (typeof velPxPerSec === 'number' && Number.isFinite(velPxPerSec)) {
      angVelDegPerSec = clamp((velPxPerSec / Math.max(viewWidth, 320)) * 150, -540, 540);
    }
  }

  function setHoveredPlace(placeId) {
    externalHoverId = placeId || null;
    if (!placeId) meshHoverId = null;
    if (mode === 'orbit') {
      hoveredPlaceId = externalHoverId;
      const hour = angleDegToHour(angleDeg);
      const nightFactor = computeNightFactor(hour);
      const bgSample = sampleBgColor(hour);
      emitState(bgSample, nightFactor, 1);
    }
  }

  function diveToPlace(placeId) {
    if (!currentIsland || !placeId || mode === 'switching') return;
    const place = currentIsland.places.find((p) => p.id === placeId);
    if (!place) return;

    // If building, finish build immediately so dive lands on complete city
    if (mode === 'building') {
      buildTime = 20;
      buildHurry = false;
      buildRotateEnabled = false;
      cityGroup.position.y = 0;
      sharedUniforms.uBuildTime.value = 20;
      currentIsland.syncPropsForBuildTime(20, true);
    }

    if (mode === 'landed' && activePlaceId === placeId) return;

    const deltaDeg = shortestDeltaDegToHour(angleDeg, place.hour);
    const pose = computeDiveLocalPose(placeId);

    externalHoverId = null;
    meshHoverId = null;
    hoveredPlaceId = null;
    stepTargetAngle = null;
    angVelDegPerSec = 0;
    cardVisible = false;

    if (mode === 'landed' || mode === 'hopping') {
      // Smooth hop directly to target place
      const curRad = angleDeg * DEG2RAD;
      worldToLocalXZ(liveCamPos.x, liveCamPos.y, liveCamPos.z, curRad, diveState.startLocalPos);
      worldToLocalXZ(liveCamTarget.x, liveCamTarget.y, liveCamTarget.z, curRad, diveState.startLocalTarget);
      diveState.endLocalPos.copy(pose.camLocal);
      diveState.endLocalTarget.copy(pose.lookLocal);
      diveState.startAngleDeg = angleDeg;
      diveState.targetAngleDeg = angleDeg + deltaDeg;
      diveState.duration = reducedMotion ? 1.4 : 3.0;
      diveState.turnDuration = Math.min(2.0, diveState.duration * 0.72);
      diveState.elapsed = 0;
      diveState.arcHeight = Math.max(16, (currentIsland.tallestPeak.y || 18) * 0.42);
      diveState.targetPlaceId = placeId;
      mode = 'hopping';
      return;
    }

    diveState.startPos.copy(liveCamPos);
    diveState.startTarget.copy(liveCamTarget);
    diveState.startFov = camera.fov;
    diveState.endLocalPos.copy(pose.camLocal);
    diveState.endLocalTarget.copy(pose.lookLocal);
    diveState.endFov = DIVE_FOV;
    diveState.startAngleDeg = angleDeg;
    diveState.targetAngleDeg = angleDeg + deltaDeg;
    diveState.duration = reducedMotion ? 1.2 : 2.3;
    diveState.turnDuration = Math.min(
      diveState.duration * 0.85,
      1.3,
      Math.max(0.25, Math.abs(deltaDeg) / 110)
    );
    diveState.elapsed = 0;
    diveState.targetPlaceId = placeId;
    mode = 'diving';
  }

  function nextPlace() {
    if (!currentIsland || currentIsland.places.length === 0) return;
    const places = currentIsland.places;
    const curId =
      activePlaceId ||
      (mode === 'diving' || mode === 'hopping' ? diveState.targetPlaceId : null);
    const idx = places.findIndex((p) => p.id === curId);
    const next = places[(idx + 1) % places.length];
    if (next) diveToPlace(next.id);
  }

  function backToCity() {
    if (mode !== 'landed' && mode !== 'diving' && mode !== 'hopping') return;
    cardVisible = false;
    diveState.startPos.copy(liveCamPos);
    diveState.startTarget.copy(liveCamTarget);
    diveState.startFov = camera.fov;
    diveState.elapsed = 0;
    diveState.duration = reducedMotion ? 1.2 : 2.3;
    mode = 'returning';
  }

  function hurryBuild() {
    if (mode === 'building') {
      buildHurry = true;
    }
  }

  function resize() {
    viewWidth = Math.max(1, canvas.clientWidth || window.innerWidth || 1440);
    viewHeight = Math.max(1, canvas.clientHeight || window.innerHeight || 900);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(viewWidth, viewHeight, false);
    camera.aspect = viewWidth / viewHeight;
    recomputeFraming();
    if (mode === 'orbit' || mode === 'building' || mode === 'switching') {
      liveCamPos.copy(framing.orbitPos);
      liveCamTarget.copy(framing.orbitTarget);
      camera.position.copy(liveCamPos);
      camera.lookAt(liveCamTarget);
    }
    camera.updateProjectionMatrix();
  }

  function getDebugState() {
    cityGroup.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);

    // Measure live blockBottomRatio from all 8 cake base corners
    let maxScreenY = -Infinity;
    const cornerSigns = [-HALF_BLOCK, HALF_BLOCK];
    const cornerYs = [0, -BASE_DEPTH];
    for (let xi = 0; xi < 2; xi += 1) {
      for (let zi = 0; zi < 2; zi += 1) {
        for (let yi = 0; yi < 2; yi += 1) {
          _tmpProj
            .set(cornerSigns[xi], cornerYs[yi], cornerSigns[zi])
            .applyMatrix4(cityGroup.matrixWorld)
            .project(camera);
          const sy = -_tmpProj.y * 0.5 + 0.5;
          if (sy > maxScreenY) maxScreenY = sy;
        }
      }
    }

    // Measure live spireTopRatio across tracked tallest building peaks
    let minSpireY = Infinity;
    const peaks = currentIsland ? currentIsland.trackedPeaks : [];
    for (let i = 0; i < peaks.length; i += 1) {
      const pk = peaks[i];
      _tmpProj
        .set(pk.x, pk.y, pk.z)
        .applyMatrix4(cityGroup.matrixWorld)
        .project(camera);
      const sy = -_tmpProj.y * 0.5 + 0.5;
      if (sy < minSpireY) minSpireY = sy;
    }

    const lbp =
      mode === 'orbit'
        ? 1
        : mode === 'building'
          ? clamp((buildTime - buildLabelStart) / 0.9, 0, 1)
          : 0;
    const labelList = projectLabels(lbp);
    const placeScreenCoords = {};
    for (let i = 0; i < labelList.length; i += 1) {
      const it = labelList[i];
      placeScreenCoords[it.id] = {
        x: Math.round(it.x * 10) / 10,
        y: Math.round(it.y * 10) / 10,
        visible: it.visible,
      };
    }

    return {
      islandId: activeIslandId,
      mode,
      hour: Math.round(angleDegToHour(angleDeg) * 1000) / 1000,
      angleDeg: Math.round(angleDeg * 100) / 100,
      fps: Math.round(fpsEma * 10) / 10,
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      blockBottomRatio: Number.isFinite(maxScreenY) ? Math.round(maxScreenY * 1000) / 1000 : 0,
      spireTopRatio: Number.isFinite(minSpireY) ? Math.round(minSpireY * 1000) / 1000 : 0,
      hoveredPlaceId,
      activePlaceId,
      buildingCount: currentIsland ? currentIsland.buildingCount : 0,
      placeScreenCoords,
    };
  }

  // =========================================================================
  // 13. Boot Initial Island & Start Frame Loop
  // =========================================================================
  mountIsland(activeIslandId, {
    immediate: reducedMotion,
    rotateBuild: !reducedMotion,
  });
  stepFrame(0);
  prevFrameNow = performance.now();
  rafId = requestAnimationFrame(animate);

  return {
    selectIsland,
    setHour,
    stepHour,
    dragByDeltaPx,
    endDrag,
    setHoveredPlace,
    diveToPlace,
    nextPlace,
    backToCity,
    hurryBuild,
    resize,
    getDebugState,
  };
}
