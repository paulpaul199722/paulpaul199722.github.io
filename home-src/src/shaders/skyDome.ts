import * as THREE from 'three';
import type { SharedEnvUniforms } from '../types/world.ts';

const SKY_VERTEX_SHADER = /* glsl */ `
varying vec3 vLocalDir;

void main() {
  vLocalDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uSkyZenith;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec4 uEnvWeights;

varying vec3 vLocalDir;

vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

vec3 evalStarLayer(vec3 dir, float scale, float density, float brightness) {
  vec3 p = dir * scale;
  vec3 cell = floor(p);
  vec3 f = fract(p);
  vec3 rnd = hash33(cell);
  float present = step(density, rnd.x);
  vec3 starPos = 0.2 + 0.6 * rnd;
  float dist = length(f - starPos);
  float core = smoothstep(0.26, 0.02, dist) * present;
  float twinkle = 0.72 + 0.28 * sin(uTime * (1.7 + rnd.y * 2.2) + rnd.z * 62.8318);
  vec3 kelvin = mix(
    vec3(0.72, 0.85, 1.0),
    mix(vec3(0.98, 0.97, 0.94), vec3(1.0, 0.80, 0.58), smoothstep(0.55, 0.95, rnd.y)),
    smoothstep(0.15, 0.70, rnd.y)
  );
  return kelvin * (core * twinkle * brightness);
}

void main() {
  vec3 dir = normalize(vLocalDir);
  float elev = clamp(dir.y, 0.0, 1.0);

  // 3-stop architectural diurnal atmospheric gradient
  float midBlend = smoothstep(0.02, 0.28, elev);
  float zenithBlend = pow(smoothstep(0.14, 0.92, elev), 0.72);
  vec3 sky = mix(uHorizonColor, uSkyMid, midBlend);
  sky = mix(sky, uSkyZenith, zenithBlend);

  // Subtle horizon atmospheric scattering veil
  float horizonBand = exp(-max(dir.y, 0.0) * 9.5);
  sky = mix(sky, uHorizonColor, horizonBand * 0.42);

  // Solar Mie aureole + disc
  vec3 sunD = normalize(uSunDir);
  float sunDot = max(dot(dir, sunD), 0.0);
  float sunVis = smoothstep(-0.14, 0.08, sunD.y);
  float aboveHorizon = smoothstep(0.02, 0.14, dir.y);
  float sunMie = pow(sunDot, 7.0) * 0.22 + pow(sunDot, 42.0) * 0.52;
  float sunDisc = smoothstep(0.9986, 0.9995, sunDot) * smoothstep(-0.01, 0.07, sunD.y) * 1.4;
  sky += uSunGlowColor * (sunMie * sunVis + sunDisc) * aboveHorizon;

  // Lunar halo + crisp moon disc at twilight & night
  vec3 moonD = normalize(uMoonDir);
  float moonDot = max(dot(dir, moonD), 0.0);
  float moonVis = smoothstep(-0.04, 0.14, moonD.y) * smoothstep(0.08, 0.55, uEnvWeights.z);
  float moonHalo = pow(moonDot, 16.0) * 0.16 + pow(moonDot, 140.0) * 0.38;
  float moonDisc = smoothstep(0.9991, 0.9996, moonDot) * 0.95;
  sky += vec3(0.68, 0.80, 0.98) * (moonHalo + moonDisc) * moonVis * aboveHorizon;

  // Uniform-guarded procedural Milky Way + twinkling Kelvin stars (0 ALU by day)
  if (uEnvWeights.z > 0.004) {
    float starMask = smoothstep(0.05, 0.32, dir.y) * uEnvWeights.z;
    float moonClear = 1.0 - smoothstep(0.994, 0.999, moonDot);

    vec3 galNormal = normalize(vec3(0.35, 0.72, -0.59));
    float bandDist = abs(dot(dir, galNormal));
    float band = exp(-pow(bandDist, 1.55) * 9.5);
    float dustWave = 0.55 + 0.45 * sin(dir.x * 9.0 + cos(dir.z * 7.0 + dir.y * 5.0));
    float darkRift = 1.0 - 0.52 * exp(-pow(bandDist * 18.0 + 0.4 * sin(dir.x * 11.0 - dir.z * 8.0), 2.0));
    vec3 milkyWay = mix(vec3(0.08, 0.12, 0.24), vec3(0.16, 0.19, 0.29), dustWave) * band * dustWave * darkRift;

    vec3 stars = evalStarLayer(dir, 145.0, 0.968, 1.15) + evalStarLayer(dir + 0.37, 235.0, 0.976, 0.65);
    float galBoost = 1.0 + band * 0.65;
    sky += (milkyWay + stars * galBoost * moonClear) * starMask;
  }

  // Exact horizon clamp for dir.y <= 0.02 matching Ocean outer skirt seamlessly
  float clampMask = smoothstep(0.02, 0.085, dir.y);
  sky = mix(uHorizonColor, sky, clampMask);

  gl_FragColor = vec4(sky, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function createSkyDome(uniforms: SharedEnvUniforms): THREE.Mesh {
  const geometry = new THREE.SphereGeometry(280, 32, 16);
  const material = new THREE.ShaderMaterial({
    name: 'Mat_SkyDome',
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTime: uniforms.uTime,
      uSunDir: uniforms.uSunDir,
      uMoonDir: uniforms.uMoonDir,
      uSkyZenith: uniforms.uSkyZenith,
      uSkyMid: uniforms.uSkyMid,
      uHorizonColor: uniforms.uHorizonColor,
      uSunGlowColor: uniforms.uSunGlowColor,
      uEnvWeights: uniforms.uEnvWeights,
    },
    vertexShader: SKY_VERTEX_SHADER,
    fragmentShader: SKY_FRAGMENT_SHADER,
  });
  material.customProgramCacheKey = () => 'cp-sky-v1';

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Sky_Dome';
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}
