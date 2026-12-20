import * as THREE from 'three';
import type { SharedEnvUniforms, WorldContract } from '../types/world.ts';

const SDF_COMMON_GLSL = /* glsl */ `
uniform vec4 uSdfLobe0;
uniform vec4 uSdfLobe1;
uniform vec4 uSdfLobe2;
uniform vec3 uSdfSmoothK;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / max(k, 0.001), 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdEllipse(vec2 p, vec2 c, vec2 r) {
  vec2 q = (p - c) / max(r, vec2(0.01));
  float k0 = length(q);
  if (k0 < 1e-4) return -min(r.x, r.y);
  float k1 = length(q / max(r, vec2(0.01)));
  return k0 * (k0 - 1.0) / max(k1, 1e-4);
}

// Returns signed distance in meters outside the sea-level basalt shoreline (0 at cliff edge)
float sdIsland(vec2 p) {
  float d0 = sdEllipse(p, uSdfLobe0.xy, uSdfLobe0.zw);
  float d1 = sdEllipse(p, uSdfLobe1.xy, uSdfLobe1.zw);
  float d2 = sdEllipse(p, uSdfLobe2.xy, uSdfLobe2.zw);
  float d = smin(d0, d1, uSdfSmoothK.y);
  d = smin(d, d2, uSdfSmoothK.z);

  // Synced with build_terrain.py octagonal basalt faceting (Blender y = -Three.z)
  float ang = atan(-p.y, p.x);
  d += 0.14 * cos(8.0 * ang + 0.35) + 0.06 * cos(16.0 * ang - 0.5);

  // Synced East & West harbor coves flanking South Tidal Jetty + pier core
  float eastCove = sdEllipse(p, vec2(2.95, 10.05), vec2(2.25, 2.05));
  float westCove = sdEllipse(p, vec2(-2.95, 10.05), vec2(2.05, 1.90));
  d = max(d, -eastCove);
  d = max(d, -westCove);
  float jettyCore = sdEllipse(p, vec2(0.0, 9.85), vec2(1.50, 1.60));
  d = smin(d, jettyCore, 0.25);

  // Sea-level y=0.0 contour sits at iso=-0.18m on the volcanic strata plinth
  return d + 0.18;
}
`;

const WATER_VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform vec4 uWeather;
${SDF_COMMON_GLSL}

varying vec3 vWorldPos;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  float d = sdIsland(wp.xz);
  float shoreDamp = smoothstep(0.0, 3.6, max(d, 0.0));
  float farDamp = 1.0 - smoothstep(55.0, 195.0, length(wp.xz));
  float swellAmp = (0.036 + 0.022 * clamp(uWeather.w, 0.0, 2.0)) * shoreDamp * farDamp;

  float w1 = sin(wp.x * 0.24 + wp.z * 0.19 + uTime * 1.05);
  float w2 = cos(wp.x * 0.17 - wp.z * 0.29 + uTime * 0.82);
  wp.y += (w1 * 0.62 + w2 * 0.38) * swellAmp;

  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const WATER_FRAGMENT_SHADER = /* glsl */ `
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uSkyZenith;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform float uWaterIrradiance;
uniform float uNormalStrength;
uniform vec3 uShallowWaterColor;
uniform vec3 uDeepWaterColor;
uniform sampler2D uWaterNormalMap;
${SDF_COMMON_GLSL}

varying vec3 vWorldPos;

vec3 evalSkyReflection(vec3 reflDir) {
  float h = clamp(reflDir.y, 0.0, 1.0);
  vec3 sky = mix(uHorizonColor, uSkyMid, smoothstep(0.0, 0.30, h));
  sky = mix(sky, uSkyZenith, pow(smoothstep(0.16, 0.90, h), 0.78));
  float sunDot = max(dot(reflDir, normalize(uSunDir)), 0.0);
  float sunVis = smoothstep(-0.12, 0.08, uSunDir.y);
  sky += uSunGlowColor * pow(sunDot, 12.0) * 0.45 * sunVis;
  return sky;
}

void main() {
  vec2 p = vWorldPos.xz;
  float distXZ = length(p);
  float d = sdIsland(p);

  // Dual scrolling tangent-space normal maps at prime-ratio scales & speeds
  vec2 uv1 = p * 0.095 + uTime * vec2(0.022, 0.015);
  vec2 uv2 = p * 0.165 - uTime * vec2(0.017, 0.026);
  vec3 n1 = texture(uWaterNormalMap, uv1).xyz * 2.0 - 1.0;
  vec3 n2 = texture(uWaterNormalMap, uv2).xyz * 2.0 - 1.0;

  float farMask = smoothstep(28.0, 145.0, distXZ);
  float nStrength = uNormalStrength * mix(1.0, 0.22, farMask);
  vec3 N = normalize(vec3((n1.x + n2.x) * nStrength, 1.0, (n1.y + n2.y) * nStrength));

  // Beer-Lambert coastal jade/teal -> pelagic Prussian navy absorption
  float openDist = max(d, 0.0);
  float depth = openDist * 0.42 + smoothstep(0.0, 12.0, openDist) * 3.5;
  vec3 absorb = exp(-vec3(0.42, 0.13, 0.07) * depth);
  vec3 bodyCol = mix(uDeepWaterColor, uShallowWaterColor, absorb) * uWaterIrradiance;

  // Subtle sunlit shallow caustic shimmer hugging volcanic coves
  float caustic = smoothstep(0.32, 0.92, 0.5 + 0.5 * sin(n1.x * 7.5 + n2.y * 6.5 - uTime * 1.4));
  bodyCol += uShallowWaterColor * (caustic * smoothstep(4.2, 0.2, openDist) * 0.14 * uWaterIrradiance);

  // Warm 2450K coastal bounce shimmer at twilight & midnight near island harbor
  float islandGlow = smoothstep(11.0, 0.2, openDist) * clamp(uEnvWeights.y, 0.0, 1.5);
  float shimmer = 0.55 + 0.45 * abs(n1.x + n2.y);
  bodyCol += uNightWarmTint * (islandGlow * shimmer * 0.045);

  // Schlick Fresnel sky reflection + crisp sun/moon specular glitter
  vec3 V = normalize(cameraPosition - vWorldPos);
  float NoV = max(dot(N, V), 0.0);
  float F = 0.02 + 0.98 * pow(1.0 - NoV, 5.0);
  vec3 reflCol = evalSkyReflection(reflect(-V, N));

  vec3 Lsun = normalize(uSunDir);
  float sunSpecVis = smoothstep(-0.08, 0.12, Lsun.y);
  vec3 Hsun = normalize(Lsun + V);
  float sunGlitter = pow(max(dot(N, Hsun), 0.0), 220.0) * 2.1 + pow(max(dot(N, Hsun), 0.0), 36.0) * 0.14;

  vec3 Lmoon = normalize(uMoonDir);
  float moonSpecVis = smoothstep(0.02, 0.22, Lmoon.y) * smoothstep(0.08, 0.55, uEnvWeights.z);
  vec3 Hmoon = normalize(Lmoon + V);
  float moonGlitter = pow(max(dot(N, Hmoon), 0.0), 170.0) * 0.72;

  vec3 col = mix(bodyCol, reflCol, clamp(F * 0.92, 0.0, 0.94));
  col += uSunGlowColor * (sunGlitter * sunSpecVis) + vec3(0.68, 0.82, 1.0) * (moonGlitter * moonSpecVis);

  // Organic lacy shoreline foam (normal-warped breakup, zero cartoon concentric rings)
  float warp = (n1.x - n2.y) * 0.42 + (n1.y + n2.x) * 0.24;
  float warpedDist = max(openDist + warp, 0.0);
  float lacyNoise = smoothstep(0.28, 0.78, 0.5 + 0.5 * (n1.y - n2.x) + 0.32 * sin(vWorldPos.x * 1.9 - vWorldPos.z * 1.7 + uTime * 0.55));
  float contactFoam = smoothstep(0.46, 0.0, warpedDist) * (0.42 + 0.58 * lacyNoise);
  float whisperWave = smoothstep(0.76, 0.97, sin(warpedDist * 4.4 - uTime * 1.65 + warp * 4.2))
                    * smoothstep(1.95, 0.12, openDist) * lacyNoise * 0.38;
  float foam = clamp(contactFoam + whisperWave, 0.0, 1.0) * smoothstep(-0.32, 0.04, d);
  vec3 foamTint = uHorizonColor * 0.42 + vec3(0.58) * uWaterIrradiance;
  col = mix(col, foamTint, foam * 0.44);

  // Zero-seam radial fade into uHorizonColor before AgX tone mapping & sRGB encode
  float horizonFade = smoothstep(54.0, 228.0, distXZ);
  col = mix(col, uHorizonColor, horizonFade);

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const RADIAL_RINGS: readonly number[] = [
  4.0, 7.5, 10.0, 11.4, 12.6, 13.8, 15.0, 16.4, 18.0, 20.0, 22.5, 25.5, 29.0, 34.0,
  45.0, 64.0, 96.0, 142.0, 196.0, 250.0,
];

function buildOceanDiscGeometry(angularSegments = 72): THREE.BufferGeometry {
  const ringCount = RADIAL_RINGS.length;
  const vertexCount = 1 + ringCount * angularSegments;
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);

  // Center vertex (index 0)
  positions[0] = 0;
  positions[1] = 0;
  positions[2] = 0;
  normals[0] = 0;
  normals[1] = 1;
  normals[2] = 0;
  uvs[0] = 0.5;
  uvs[1] = 0.5;

  const maxR = RADIAL_RINGS[ringCount - 1];
  let vIdx = 1;
  for (let r = 0; r < ringCount; r++) {
    const radius = RADIAL_RINGS[r];
    for (let s = 0; s < angularSegments; s++) {
      const theta = (s / angularSegments) * Math.PI * 2;
      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius;
      positions[vIdx * 3] = x;
      positions[vIdx * 3 + 1] = 0;
      positions[vIdx * 3 + 2] = z;
      normals[vIdx * 3] = 0;
      normals[vIdx * 3 + 1] = 1;
      normals[vIdx * 3 + 2] = 0;
      uvs[vIdx * 2] = 0.5 + x / (2 * maxR);
      uvs[vIdx * 2 + 1] = 0.5 + z / (2 * maxR);
      vIdx++;
    }
  }

  const indices: number[] = [];
  // Inner triangle fan (CCW viewed from +Y -> normal +Y)
  for (let s = 0; s < angularSegments; s++) {
    const curr = 1 + s;
    const next = 1 + ((s + 1) % angularSegments);
    indices.push(0, next, curr);
  }
  // Concentric quad rings (CCW viewed from +Y -> normal +Y)
  for (let r = 0; r < ringCount - 1; r++) {
    const innerStart = 1 + r * angularSegments;
    const outerStart = 1 + (r + 1) * angularSegments;
    for (let s = 0; s < angularSegments; s++) {
      const sNext = (s + 1) % angularSegments;
      const i00 = innerStart + s;
      const i01 = innerStart + sNext;
      const i10 = outerStart + s;
      const i11 = outerStart + sNext;
      indices.push(i00, i01, i10, i01, i11, i10);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}

export function createOceanWater(
  contract: WorldContract,
  uniforms: SharedEnvUniforms,
  waterNormalTex: THREE.Texture,
): THREE.Mesh {
  waterNormalTex.wrapS = THREE.RepeatWrapping;
  waterNormalTex.wrapT = THREE.RepeatWrapping;
  waterNormalTex.colorSpace = THREE.NoColorSpace;

  const lobes = contract.island.sdfLobes;
  const l0 = lobes[0] ?? { cx: 0, cz: 0, rx: 13, rz: 11, sminK: 2.2 };
  const l1 = lobes[1] ?? { cx: -10.2, cz: -2.4, rx: 4.4, rz: 4.4, sminK: 2.2 };
  const l2 = lobes[2] ?? { cx: 0, cz: 9.6, rx: 2.6, rz: 1.6, sminK: 1.8 };

  const geometry = buildOceanDiscGeometry(72);
  const material = new THREE.ShaderMaterial({
    name: 'Mat_Ocean_Water',
    transparent: false,
    depthWrite: true,
    fog: false,
    uniforms: {
      uTime: uniforms.uTime,
      uSunDir: uniforms.uSunDir,
      uMoonDir: uniforms.uMoonDir,
      uSkyZenith: uniforms.uSkyZenith,
      uSkyMid: uniforms.uSkyMid,
      uHorizonColor: uniforms.uHorizonColor,
      uSunGlowColor: uniforms.uSunGlowColor,
      uNightWarmTint: uniforms.uNightWarmTint,
      uEnvWeights: uniforms.uEnvWeights,
      uWeather: uniforms.uWeather,
      uWaterIrradiance: uniforms.uWaterIrradiance,
      uNormalStrength: uniforms.uNormalStrength,
      uShallowWaterColor: uniforms.uShallowWaterColor,
      uDeepWaterColor: uniforms.uDeepWaterColor,
      uWaterNormalMap: { value: waterNormalTex },
      uSdfLobe0: { value: new THREE.Vector4(l0.cx, l0.cz, l0.rx, l0.rz) },
      uSdfLobe1: { value: new THREE.Vector4(l1.cx, l1.cz, l1.rx, l1.rz) },
      uSdfLobe2: { value: new THREE.Vector4(l2.cx, l2.cz, l2.rx, l2.rz) },
      uSdfSmoothK: { value: new THREE.Vector3(l0.sminK, l1.sminK, l2.sminK) },
    },
    vertexShader: WATER_VERTEX_SHADER,
    fragmentShader: WATER_FRAGMENT_SHADER,
  });
  material.customProgramCacheKey = () => 'cp-water-v1';

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Ocean_Water';
  mesh.position.y = contract.island.seaLevelY;
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}
