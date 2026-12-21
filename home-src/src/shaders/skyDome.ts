import * as THREE from 'three';
import type { SharedEnvUniforms } from '../types/world.ts';
import { FILM_GRADE_GLSL } from './envUniforms.ts';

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
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform vec4 uWeather;
uniform vec2 uWindDir;
uniform float uBlueprintMix;
uniform float uCloudCover;
uniform float uNightWeight;
uniform float uLightningFlash;

varying vec3 vLocalDir;

${FILM_GRADE_GLSL}

const mat2 CLOUD_ROT = mat2(0.8, 0.6, -0.6, 0.8);
const vec3 BP_HORIZON = vec3(0.0070, 0.0356, 0.1070);
const vec3 BP_ZENITH = vec3(0.0037, 0.0168, 0.0513);

vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  float v = 0.66 * vnoise(p);
  p = CLOUD_ROT * p * 2.07 + vec2(17.3, 9.1);
  v += 0.34 * vnoise(p);
  return v;
}

float fbm3(vec2 p) {
  float v = 0.57 * vnoise(p);
  p = CLOUD_ROT * p * 2.07 + vec2(17.3, 9.1);
  v += 0.29 * vnoise(p);
  p = CLOUD_ROT * p * 2.07 + vec2(31.7, 13.4);
  v += 0.14 * vnoise(p);
  return v;
}

vec3 evalStarLayer(vec3 dir, float scale, float density, float brightness, float t) {
  vec3 p = dir * scale;
  vec3 cell = floor(p);
  vec3 f = fract(p);
  vec3 rnd = hash33(cell);
  float present = step(density, rnd.x);
  vec3 starPos = 0.2 + 0.6 * rnd;
  float dist = length(f - starPos);
  float core = (1.0 - smoothstep(0.02, 0.26, dist)) * present;
  float twinkle = 0.72 + 0.28 * sin(t * (1.7 + rnd.y * 2.2) + rnd.z * 62.8318);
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
  float dirYFW = fwidth(dir.y);
  float t = mod(uTime, 3600.0);
  float snowW = uWeather.x;
  float rainW = uWeather.z;
  float windW = clamp(uWeather.w, 0.0, 2.0);
  float nightW = uNightWeight;
  float bpMix = clamp(uBlueprintMix, 0.0, 1.0);

  vec3 sky = uHorizonColor;
  vec3 sunD = normalize(uSunDir);
  vec3 moonD = normalize(uMoonDir);
  float sunDot = max(dot(dir, sunD), 0.0);
  float moonDot = max(dot(dir, moonD), 0.0);
  float sunVis = smoothstep(-0.14, 0.06, sunD.y);
  float moonVis = smoothstep(-0.02, 0.075, moonD.y) * smoothstep(0.08, 0.55, nightW);

  if (bpMix < 0.998) {
    // 3-stop architectural diurnal atmospheric gradient + horizon scattering veil
    float midBlend = smoothstep(0.02, 0.28, elev);
    float zenithBlend = pow(smoothstep(0.14, 0.92, elev), 0.72);
    sky = mix(uHorizonColor, uSkyMid, midBlend);
    sky = mix(sky, uSkyZenith, zenithBlend);
    sky = mix(sky, uHorizonColor, exp(-max(dir.y, 0.0) * 9.5) * 0.42);

    float aboveH = smoothstep(0.0, 0.055, dir.y);

    // Physical limb-darkened solar core + warm atmospheric Mie aureole (auto-masked below horizon)
    if (sunVis > 0.002 && aboveH > 0.001) {
      float sunCorona = pow(sunDot, 220.0) * 1.25 + pow(sunDot, 36.0) * 0.48 + pow(sunDot, 6.0) * 0.20;
      float sunDiscMask = smoothstep(0.99942, 0.99972, sunDot) * smoothstep(-0.015, 0.04, sunD.y);
      float sunMu = sqrt(clamp((sunDot - 0.99942) / 0.00058, 0.0, 1.0));
      vec3 solarCore = mix(uSunGlowColor * 1.32, vec3(1.68, 1.56, 1.40), pow(sunMu, 0.46)) * (0.74 + 0.26 * sunMu);
      vec3 sunCol = uSunGlowColor * (sunCorona * sunVis * (1.0 - rainW * 0.48))
                  + solarCore * (sunDiscMask * 1.55 * (1.0 - rainW * 0.72));
      sky += sunCol * aboveH;
    }

    // Subtle dawn / golden-hour crepuscular horizon warmth hugging low solar azimuth (dir.y in [0, 0.16])
    float crepGate = smoothstep(-0.04, 0.06, sunD.y)
                   * (1.0 - smoothstep(0.24, 0.48, sunD.y))
                   * (1.0 - smoothstep(0.35, 0.65, nightW))
                   * (1.0 - smoothstep(0.0, 0.20, bpMix))
                   * (1.0 - rainW * 0.72);
    if (crepGate > 0.002 && dir.y > 0.0 && dir.y < 0.16) {
      vec2 sFwd = sunD.xz / max(length(sunD.xz), 1e-4);
      vec2 dHoriz = dir.xz / max(length(dir.xz), 1e-4);
      float azDot = max(dot(dHoriz, sFwd), 0.0);
      if (azDot > 0.001) {
        vec2 sRight = vec2(-sFwd.y, sFwd.x);
        float azLat = dot(dHoriz, sRight);
        float crepElev = smoothstep(0.0, 0.045, dir.y) * (1.0 - smoothstep(0.055, 0.16, dir.y));
        float fanAngle = atan(azLat, dir.y + 0.025);
        float rays = 0.84 + 0.16 * (0.5 + 0.5 * sin(fanAngle * 7.0 + 0.6) * cos(fanAngle * 13.0 - 0.9));
        vec3 crepTint = mix(uSunGlowColor, vec3(1.0, 0.58, 0.28), 0.35);
        float crepStrength = crepGate * crepElev * (pow(azDot, 2.8) * 0.13 + pow(azDot, 9.0) * 0.09) * rays;
        sky += crepTint * crepStrength;
      }
    }

    // Tangent-projected lunar crescent disc + maria tint + delicate silver-blue Mie corona
    if (moonVis > 0.002 && aboveH > 0.001) {
      float moonHalo = pow(moonDot, 12.0) * 0.19 + pow(moonDot, 84.0) * 0.46;
      vec3 moonCol = vec3(0.62, 0.78, 0.98) * (moonHalo * (1.0 - rainW * 0.55));
      if (moonDot > 0.9985) {
        vec3 mUpRef = abs(moonD.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
        vec3 mR = normalize(cross(mUpRef, moonD));
        vec3 mU = cross(moonD, mR);
        vec2 mP = vec2(dot(dir, mR), dot(dir, mU)) / 0.0165;
        float r2 = dot(mP, mP);
        float discEdge = 1.0 - smoothstep(0.82, 1.0, r2);
        vec3 mN = vec3(mP, sqrt(max(1.0 - r2, 0.0)));
        float crescent = smoothstep(-0.10, 0.26, dot(mN, normalize(vec3(0.72, 0.28, 0.63))));
        float mare = 0.86 + 0.14 * sin(mP.x * 5.2 + mP.y * 3.7) * cos(mP.y * 4.4 - mP.x * 2.8);
        vec3 lunarTint = mix(vec3(0.78, 0.86, 0.98), vec3(0.98, 0.99, 1.04), mare);
        moonCol += lunarTint * (discEdge * (0.11 + 1.32 * crescent) * mare * (1.0 - rainW * 0.72));
      }
      sky += moonCol * (moonVis * aboveH);
    }

    // Uniform-guarded procedural Milky Way + twinkling Kelvin stars (0 ALU by day)
    if (nightW > 0.004 && dir.y > 0.04) {
      float starMask = smoothstep(0.05, 0.32, dir.y) * nightW * (1.0 - rainW * 0.70);
      float moonClear = 1.0 - smoothstep(0.995, 0.9994, moonDot) * step(0.01, moonVis);

      vec3 galNormal = normalize(vec3(0.35, 0.72, -0.59));
      float bandDist = abs(dot(dir, galNormal));
      float band = exp(-pow(bandDist, 1.55) * 9.5);
      float dustWave = 0.55 + 0.45 * sin(dir.x * 9.0 + cos(dir.z * 7.0 + dir.y * 5.0));
      float riftArg = bandDist * 18.0 + 0.4 * sin(dir.x * 11.0 - dir.z * 8.0);
      float darkRift = 1.0 - 0.52 * exp(-(riftArg * riftArg));
      vec3 milkyWay = mix(vec3(0.08, 0.12, 0.24), vec3(0.16, 0.19, 0.29), dustWave) * band * dustWave * darkRift;

      vec3 stars = evalStarLayer(dir, 145.0, 0.968, 1.15, t) + evalStarLayer(dir + 0.37, 235.0, 0.976, 0.65, t);
      sky += (milkyWay + stars * (1.0 + band * 0.65) * moonClear) * starMask;
    }

    // Midnight shooting stars (~9.2s periodic, ~90.5% 0-ALU early skip)
    if (uNightWeight > 0.55 && dir.y > 0.18 && bpMix < 0.95) {
      float meteorPhase = mod(uTime, 9200.0) / 9.2;
      float locT = fract(meteorPhase);
      if (locT < 0.095) {
        float slot = floor(meteorPhase);
        vec3 rnd = hash33(vec3(slot, slot * 1.73, 4.19));
        vec3 startD = normalize(vec3(rnd.x * 1.6 - 0.8, 0.42 + rnd.y * 0.42, rnd.z * 1.6 - 0.8));
        vec3 velD = normalize(cross(startD, vec3(0.2, 1.0, -0.3)) + vec3(0.0, -0.45, 0.0));
        float u = locT / 0.095;
        vec3 head = normalize(startD + velD * (u * 0.26));
        vec3 toDir = dir - head;
        float proj = clamp(dot(toDir, -velD), 0.0, 0.085);
        float perp = length(toDir + velD * proj);
        float tailT = 1.0 - proj / 0.085;
        float streak = (1.0 - smoothstep(0.0003, 0.0024, perp)) * tailT * tailT * sin(u * 3.14159265) * smoothstep(0.18, 0.25, dir.y);
        vec3 meteorTint = mix(vec3(0.62, 0.86, 1.0), vec3(1.55, 1.48, 1.32), tailT);
        sky += meteorTint * (streak * smoothstep(0.55, 0.82, nightW) * (1.0 - rainW * 0.85));
      }
    }

    // Winter-night northern Aurora Borealis curtain (framed cleanly in visible northern horizon-to-mid sky)
    float auroraBand = 0.0;
    if (uWeather.x > 0.35 && uNightWeight > 0.45 && dir.z < -0.05 && dir.y > 0.022 && dir.y < 0.34 && bpMix < 0.95) {
      float aGate = smoothstep(0.35, 0.78, snowW)
                  * smoothstep(0.45, 0.82, nightW)
                  * smoothstep(0.05, 0.35, -dir.z)
                  * smoothstep(0.025, 0.058, dir.y)
                  * (1.0 - smoothstep(0.20, 0.32, dir.y));
      auroraBand = aGate;
      float aX = dir.x / max(-dir.z, 0.25);
      float w1 = 0.080 + 0.018 * sin(aX * 2.2 + t * 0.18) + 0.009 * sin(aX * 5.0 - t * 0.27);
      float w2 = 0.138 + 0.016 * cos(aX * 1.9 - t * 0.14) + 0.008 * sin(aX * 4.2 + t * 0.21);
      float r1 = 0.45 + 0.55 * sin(aX * 22.0 + 2.4 * sin(aX * 5.8 + t * 0.35) - t * 0.42);
      float r2 = 0.45 + 0.55 * cos(aX * 17.0 - 1.9 * cos(aX * 4.6 - t * 0.28) + t * 0.33);
      float d1 = dir.y - w1;
      float d2 = dir.y - w2;
      float s1 = smoothstep(-0.016, 0.012, d1) * exp(-max(d1, 0.0) * 14.5) * r1;
      float s2 = smoothstep(-0.016, 0.012, d2) * exp(-max(d2, 0.0) * 13.5) * r2;
      vec3 colEmerald = vec3(0.034, 0.651, 0.319);
      vec3 colCyan = vec3(0.026, 0.658, 0.521);
      vec3 colViolet = vec3(0.219, 0.262, 0.939);
      vec3 aCol1 = mix(mix(colEmerald, colCyan, smoothstep(0.012, 0.048, d1)), colViolet, smoothstep(0.048, 0.105, d1));
      vec3 aCol2 = mix(mix(colCyan, colViolet, smoothstep(0.010, 0.055, d2)), colViolet * 1.15, smoothstep(0.055, 0.105, d2));
      float latFade = exp(-aX * aX * 0.055);
      sky += (aCol1 * s1 + aCol2 * (s2 * 0.80)) * (0.78 * aGate * latFade * (1.0 - rainW * 0.55));
    }

    // Drifting sculpted 3-octave FBM cloud deck (visible down to horizon ridge dir.y > 0.012)
    if (dir.y > 0.012) {
      vec2 cUv = dir.xz / (dir.y + 0.18);
      vec2 drift = uWindDir * (t * (0.011 + 0.013 * windW));
      float cover = clamp(uCloudCover + rainW * 0.22, 0.18, 0.90);
      float n0 = fbm3(cUv * 0.58 + drift);
      float nWisp = vnoise(cUv * 1.85 - drift * 1.55);
      float thresh = mix(0.50, 0.22, clamp((cover - 0.18) / 0.72, 0.0, 1.0));
      float dens = smoothstep(thresh, thresh + mix(0.14, 0.22, rainW), n0 * 0.80 + nWisp * 0.20);
      if (dens > 0.002) {
        vec2 lOff = (nightW > 0.5 ? moonD.xz : sunD.xz) * 0.18;
        float edgeLit = clamp((n0 - fbm2((cUv + lOff) * 0.58 + drift)) * 3.6 + 0.50, 0.0, 1.0);
        float lowSun = smoothstep(-0.08, 0.10, sunD.y) * (1.0 - smoothstep(0.22, 0.55, sunD.y));
        float twilightW = smoothstep(0.18, 0.50, nightW) * (1.0 - smoothstep(0.72, 0.90, nightW));
        float mie = pow(sunDot, 5.0) * 0.72 + pow(sunDot, 18.0) * 1.05;

        // Crisp sunlit ivory cumulus by noon; luminous amber-peach Mie clouds at Golden Hour; dark slate strata in Storm
        vec3 dayBase = mix(uSkyMid * 0.62, vec3(0.36, 0.22, 0.28), lowSun * 0.58);
        vec3 dayTop = mix(vec3(1.06, 1.05, 1.03), uSunGlowColor * 1.24, lowSun * 0.82);
        vec3 dayCloud = mix(dayBase, dayTop, edgeLit);
        vec3 stormStrata = mix(vec3(0.06, 0.08, 0.13), uHorizonColor * 0.78 + vec3(0.14, 0.16, 0.22), edgeLit * (0.45 + 0.55 * nWisp));
        dayCloud = mix(dayCloud, stormStrata, rainW * 0.82);
        vec3 mieTint = mix(uSunGlowColor, vec3(1.08, 0.42, 0.20), lowSun * 0.50);
        dayCloud += mieTint * (lowSun * 0.32 * edgeLit + mie * (0.34 + 0.52 * lowSun) * (0.45 + 0.55 * edgeLit))
                  * sunVis * (1.0 - rainW * 0.65);

        // Twilight warm coral-gold underlit rims against deep indigo; Night silver-indigo moonlit edges
        vec3 nightBody = mix(uSkyZenith * 0.44, uSkyMid * 0.82, edgeLit * 0.65);
        vec3 twiRim = mix(vec3(0.86, 0.38, 0.24), uNightWarmTint * 0.95, edgeLit) * (0.28 + 0.72 * edgeLit) * (1.0 - rainW * 0.58);
        vec3 moonRim = vec3(0.52, 0.72, 1.0) * (0.24 + 0.88 * edgeLit) * (0.42 + pow(moonDot, 6.0) * 1.15) * moonVis * (1.0 - rainW * 0.52);
        vec3 nightCloud = nightBody + twiRim * (twilightW * 0.44) + moonRim * 0.48;
        nightCloud = mix(nightCloud, mix(vec3(0.05, 0.07, 0.12), uSkyMid * 0.68 + vec3(0.12, 0.14, 0.18), edgeLit * (0.40 + 0.60 * nWisp)), rainW * 0.78);

        vec3 cloudCol = mix(dayCloud, nightCloud, smoothstep(0.12, 0.68, nightW));
        if (uLightningFlash > 0.002 && rainW > 0.05 && bpMix < 0.20) {
          float lSlot = floor(t * 0.22);
          vec3 lDir = normalize(vec3(
            sin(lSlot * 4.71 + 0.8),
            0.38 + 0.22 * fract(sin(lSlot * 12.989) * 43758.5),
            cos(lSlot * 3.17 - 0.4)
          ));
          float lGate = clamp(uLightningFlash, 0.0, 1.0)
                      * (1.0 - smoothstep(0.0, 0.20, bpMix))
                      * smoothstep(0.15, 0.45, rainW);
          float lAlign = max(dot(dir, lDir), 0.0);
          float lCore = (lAlign * lAlign) * (lAlign * lAlign);
          cloudCol += vec3(0.66, 0.76, 1.0) * min(lGate * (0.14 + 0.31 * lCore) * (0.55 + 0.45 * edgeLit), 0.45);
        }
        float cloudAlpha = dens * smoothstep(0.014, 0.068, dir.y) * mix(0.80, 0.92, rainW) * (1.0 - auroraBand * 0.34);
        sky = mix(sky, cloudCol, cloudAlpha);
      }
    }
  }

  // Layered 360-degree Hong Kong harbour horizon silhouette (elev in [-0.01, +0.085])
  bool inRidgeBand = dir.y > -0.015 && dir.y < 0.095;
  float az = (inRidgeBand || bpMix > 0.004) ? atan(dir.z, dir.x + 1e-7) : 0.0;
  float bpRidgeLine = 0.0;

  if (inRidgeBand) {
    float farH = clamp(
      (0.022
        + 0.026 * sin(2.0 * az + 0.8)
        + 0.016 * sin(5.0 * az - 1.1)
        + 0.009 * cos(9.0 * az + 2.3)
        + 0.005 * sin(15.0 * az))
      * (0.45 + 0.55 * smoothstep(-0.3, 0.8, -sin(az - 0.4))),
      0.004,
      0.082
    );

    if (bpMix < 0.998) {
      float nearH = clamp(
        0.010
          + 0.015 * sin(3.0 * az - 0.5)
          + 0.009 * cos(7.0 * az + 1.7)
          + 0.005 * sin(13.0 * az - 0.9),
        0.0,
        0.046
      );
      float ridgeAA = max(dirYFW * 1.25, 0.0018);
      float farMask = 1.0 - smoothstep(farH - ridgeAA, farH + ridgeAA, dir.y);
      float nearMask = 1.0 - smoothstep(nearH - ridgeAA, nearH + ridgeAA, dir.y);
      float baseMist = exp(-max(dir.y, 0.0) * 42.0);

      vec3 farTint = mix(mix(uHorizonColor, uSkyMid * 0.62, 0.34), uHorizonColor, baseMist);
      vec3 nearTint = mix(mix(uHorizonColor, uSkyZenith * 0.42 + uSkyMid * 0.25, 0.48), uHorizonColor, baseMist);
      sky = mix(sky, farTint, farMask);
      sky = mix(sky, nearTint, nearMask);

      if (nightW > 0.35 && dir.y > 0.001 && dir.y < 0.018) {
        // Discrete twinkling HK harbour shoreline pinpoint clusters (zero continuous peach stripe)
        vec2 cityGrid = vec2(az * 135.0, dir.y * 420.0);
        vec2 cCell = floor(cityGrid);
        vec2 cF = fract(cityGrid) - 0.5;
        float cRnd = hash21(cCell);
        float cCluster = pow(0.5 + 0.5 * sin(az * 7.0 + 1.1) * cos(az * 13.0 - 0.6), 2.5);
        float cDot = (1.0 - smoothstep(0.06, 0.36, length(cF))) * pow(cRnd, 4.5) * step(0.62, cRnd);
        float cTwinkle = 0.72 + 0.28 * sin(t * (1.8 + cRnd * 3.0) + cRnd * 62.83);
        float cityBand = smoothstep(0.001, 0.004, dir.y) * (1.0 - smoothstep(0.004, 0.016, dir.y));
        float cityGlow = clamp(uEnvWeights.y * 0.28, 0.0, 0.45) * smoothstep(0.35, 0.80, nightW);
        vec3 cityTint = mix(uNightWarmTint, vec3(0.95, 0.96, 1.0), step(0.86, cRnd) * 0.45);
        sky += cityTint * (max(farMask, nearMask) * cityBand * cCluster * cDot * cTwinkle * cityGlow);
      }
    }

    if (bpMix > 0.004) {
      float crestFW = max(dirYFW * 1.15, 0.0008);
      bpRidgeLine = (1.0 - smoothstep(0.0, crestFW, abs(dir.y - farH))) * smoothstep(0.004, 0.012, dir.y);
    }
  }

  // Smooth Architectural Blueprint drafting sky with razor-thin branch-cut-free fwidth celestial hairlines
  if (bpMix > 0.004) {
    vec3 bpSky = mix(BP_HORIZON, BP_ZENITH, pow(elev, 0.75));
    float latWave = sin(12.0 * asin(clamp(dir.y, -0.9999, 0.9999)));
    float latLine = (1.0 - smoothstep(0.0, max(fwidth(latWave) * 1.15, 0.0025), abs(latWave)))
                  * smoothstep(0.008, 0.03, dir.y) * (1.0 - smoothstep(0.96, 0.995, dir.y));
    float lonWave = sin(6.0 * az);
    float lonLine = (1.0 - smoothstep(0.0, max(fwidth(lonWave) * 1.15, 0.0022), abs(lonWave)))
                  * (1.0 - smoothstep(0.78, 0.96, dir.y)) * smoothstep(0.006, 0.025, dir.y);
    float bpArc = max(max(latLine * 0.13, lonLine * 0.08), bpRidgeLine * 0.14);
    bpSky += vec3(0.42, 0.68, 0.96) * bpArc;
    sky = mix(sky, bpSky, bpMix);
  }

  // Exact zero-seam horizon clamp matching Ocean outer skirt in natural & Blueprint modes
  vec3 horizonBase = mix(uHorizonColor, BP_HORIZON, bpMix);
  sky = mix(horizonBase, sky, smoothstep(-0.006, 0.008, dir.y));
  sky = applyFilmGrade(sky, uFilmGrade, bpMix);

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
      uNightWarmTint: uniforms.uNightWarmTint,
      uEnvWeights: uniforms.uEnvWeights,
      uWeather: uniforms.uWeather,
      uWindDir: uniforms.uWindDir,
      uBlueprintMix: uniforms.uBlueprintMix,
      uCloudCover: uniforms.uCloudCover,
      uNightWeight: uniforms.uNightWeight,
      uLightningFlash: uniforms.uLightningFlash,
      uFilmGrade: uniforms.uFilmGrade,
    },
    vertexShader: SKY_VERTEX_SHADER,
    fragmentShader: SKY_FRAGMENT_SHADER,
  });
  material.customProgramCacheKey = () => 'cp-sky-v4';

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Sky_Dome';
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}
