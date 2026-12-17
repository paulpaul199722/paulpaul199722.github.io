/**
 * Kyoto Twilight & Morning Sky Dome Feature-Film Matte-Painting GLSL Enhancements.
 *
 * Pure drop-in GLSL snippets & zero-overhead shader patcher for the existing 3D
 * `SphereGeometry(185, 36, 20)` Kyoto Sky Dome in `home-src/src/scene/lighting.ts`.
 *
 * Budget guarantees:
 * - ZERO extra draw calls
 * - ZERO extra textures
 * - ZERO extra WebGL shader programs
 * - ZERO extra uniforms (binds strictly to existing `backdropUniforms` in `lighting.ts`)
 * - 100% linear RGB before Three.js `<tonemapping_fragment>` (AgX) & `<colorspace_fragment>`
 * - 100% `reducedMotion` friendly (`uTime = 0` freezes clouds, star scintillation, and mist
 *   in balanced natural compositions with zero phase pops)
 * - Strictly preserves the below-horizon dark floor (`elev <= -0.008` mist guard) and
 *   selective-bloom radiance clamp (`<= mix(0.84, 0.94, uDayFactor)`)
 *
 * Integration options for `home-src/src/scene/lighting.ts`:
 * 1. One-line drop-in (recommended):
 *    `import { enhanceKyotoSkyFragmentShader } from './kyotoSkyDetail.ts';`
 *    `fragmentShader: enhanceKyotoSkyFragmentShader(SKY_DOME_FRAGMENT_SHADER),`
 * 2. Manual inline composition:
 *    Splice the exported `KYOTO_SKY_*_GLSL` snippets directly into `SKY_DOME_FRAGMENT_SHADER`
 *    at the exact anchors listed in `KYOTO_SKY_DETAIL_ANCHORS`.
 */

export const KYOTO_SKY_DETAIL_VERSION = 'kyoto-sky-detail-v1';

/**
 * Pure GLSL helper functions (no name collisions with `safePow`, `skyHash12`,
 * `skyHash13`, `skyNoise2D`, `ridgeFbm`, or `cloudFbm` in `lighting.ts`).
 *
 * Insert immediately after `cloudFbm(...)` and before `void main()`.
 */
export const KYOTO_SKY_DETAIL_HELPERS_GLSL = /* glsl */ `
// [kyoto-sky-detail-v1] Feature-film matte-painting helpers (linear RGB pre-AgX)

// Normalized [0, 1] Henyey-Greenstein Mie forward-scattering phase function.
float kyotoMiePhase(float cosTheta, float g) {
  float d = max(1.0 + g * g - 2.0 * g * cosTheta, 1e-4);
  float base = (1.0 - g) / sqrt(d);
  return base * base * base;
}

// 2-octave jet-stream sheared & horizon-stratified high-altitude cirrus veil.
// Blends gentle overhead dome perspective with elevation-banded wispy filaments so clouds
// read as graceful horizontal twilight strata from EVERY 360-degree camera heading
// (zero closed ridge-contour loops and zero radial vanishing-point beams near the moon).
// Returns vec2(density, edgeTranslucency) in [0, 1] using strictly 2 noise taps.
vec2 kyotoCirrusFbm2(vec2 domePlane, float elev, float time) {
  vec2 drift1 = vec2(time * 0.0018, -time * 0.0005);
  vec2 drift2 = vec2(time * 0.0030, -time * 0.0008);

  // Octave 1: gently curved high-altitude cloud banks (near-isotropic in XZ -> zero radial streaks)
  vec2 p1 = vec2(
    domePlane.x * 0.78 + domePlane.y * 0.32,
    -domePlane.x * 0.32 + domePlane.y * 1.12
  );
  float oct1 = skyNoise2D(p1 + vec2(1.4, 3.2) + drift1);

  // Octave 2: elevation-stratified feathery cirrus wisps warped organically by Octave 1
  float horizCoord = dot(domePlane, vec2(0.82, -0.57)) * 1.25
    + dot(domePlane, vec2(0.57, 0.82)) * 0.55;
  vec2 p2 = vec2(
    horizCoord + (oct1 - 0.5) * 1.05,
    elev * 14.5 + dot(domePlane, vec2(0.45, 0.89)) * 0.65 - (oct1 - 0.5) * 0.85
  );
  float oct2 = skyNoise2D(p2 + vec2(6.8, 2.1) + drift2);

  float density = oct1 * 0.56 + oct2 * 0.44;
  // Feathered optical edge translucency: thin wisps glow brightly from below while thick cores stay deep
  float coreDepth = smoothstep(0.60, 0.84, density);
  float edgeTrans = smoothstep(0.47, 0.68, density) * (1.0 - 0.55 * coreDepth);
  return vec2(density, edgeTrans);
}

// Evaluates backlit high-altitude blue-hour cirrus clouds (warm peach-gold undersides near
// the rose-amber horizon, deep slate-indigo tops above -> soft sunlit wisps in daylight).
// Returns vec4(cirrusColorRgb, blendAlpha); outputs occlusion factor in [0, 1] for stars/moon.
vec4 kyotoEvalCirrusVeil(
  vec3 rd,
  float elev,
  float sunCos,
  float moonCos,
  float moonVis,
  vec3 zenithCol,
  vec3 midCol,
  vec3 horizonCol,
  vec3 sunGlowCol,
  vec3 moonTint,
  float sunGlowStrength,
  float dayFactor,
  float time,
  out float outCirrusOcc
) {
  // Curved spherical-cap projection gives realistic horizon foreshortening without harsh pinching
  vec2 domePlane = rd.xz / (elev + 0.285);
  vec2 cirrus = kyotoCirrusFbm2(domePlane, elev, time);
  float density = cirrus.x;
  float edgeTrans = cirrus.y;

  float shapeMask = smoothstep(0.49, 0.79, density);
  float elevMask = smoothstep(0.018, 0.082, elev) * smoothstep(0.56, 0.15, elev);
  outCirrusOcc = clamp(shapeMask * elevMask, 0.0, 1.0);
  if (outCirrusOcc <= 0.001) {
    return vec4(0.0);
  }

  // Deep slate-indigo upper cloud bodies at blue hour -> airy sky-pearl bodies in daylight
  vec3 nightUpperBody = mix(
    zenithCol * 0.88 + midCol * 0.18,
    midCol * 1.04,
    smoothstep(0.32, 0.055, elev)
  );
  vec3 dayUpperBody = mix(midCol * 0.88 + horizonCol * 0.20, horizonCol * 0.98, 0.58);
  vec3 cloudBody = mix(nightUpperBody, dayUpperBody, dayFactor);

  // Warm peach-gold undersides scaled cleanly to the active season & diurnal twilight/dawn/dusk warmth
  float sunWarmth = clamp((sunGlowCol.r - sunGlowCol.b) * 2.2, 0.0, 1.0);
  float goldenWarmLift = smoothstep(0.95, 1.42, sunGlowStrength) * sunWarmth;
  vec3 nightPeachUnderside = mix(
    sunGlowCol * 0.94,
    sunGlowCol * vec3(1.16, 1.08, 0.86) + vec3(0.044, 0.022, 0.007),
    sunWarmth
  );
  float sunForward = safePow(sunCos, mix(3.2, 2.4, dayFactor));
  vec3 dayNeutralWisp = mix(
    vec3(0.78, 0.81, 0.85),
    sunGlowCol * 0.45 + vec3(0.47, 0.44, 0.39),
    0.36 + 0.48 * sunForward
  );
  // Preserve rich Kyoto rose-apricot dawn (0.56) & molten persimmon dusk (0.84) cirrus underglow
  vec3 dayGoldenWisp = mix(
    sunGlowCol * 0.82 + vec3(0.14, 0.11, 0.12),
    sunGlowCol * vec3(1.12, 0.98, 0.78) + vec3(0.05, 0.024, 0.008),
    0.32 + 0.68 * sunForward
  );
  vec3 daySunlitWisp = mix(dayNeutralWisp, dayGoldenWisp, goldenWarmLift * 0.85);
  vec3 litUnderside = mix(nightPeachUnderside, daySunlitWisp, dayFactor);

  // Grazing twilight rays illuminate lower cirrus bellies and thin translucent edges
  float horizonKiss = smoothstep(0.30, 0.032, elev);
  float nightUnderlit = clamp(
    (0.14 + 0.86 * sunForward) * horizonKiss * (0.42 + 0.58 * edgeTrans) * sunGlowStrength,
    0.0,
    0.88
  );
  float dayUnderlit = clamp(
    (0.50 + 0.50 * sunForward) * (0.54 + 0.46 * edgeTrans) * (0.64 + 0.36 * min(sunGlowStrength, 1.45)),
    0.0,
    0.94
  );
  vec3 cirrusCol = mix(cloudBody, litUnderside, mix(nightUnderlit, dayUnderlit, dayFactor));

  // Subtle cool silver-blue moonlight rim on cirrus wisps grazing the crescent moon
  float moonEff = min(moonVis, 1.25);
  float moonRim = kyotoMiePhase(moonCos, 0.72) * (0.45 + 0.55 * edgeTrans) * moonEff;
  cirrusCol += moonTint * moonRim * 0.11 * (1.0 - dayFactor);

  // Preserve crisp crescent moon silhouette where cirrus drifts across the lunar disc
  float moonClear = 1.0 - smoothstep(0.9980, 0.9997, moonCos) * 0.58 * min(moonVis, 1.0);
  float alpha = outCirrusOcc * mix(0.42, 0.38 + 0.06 * goldenWarmLift, dayFactor) * moonClear;
  return vec4(cirrusCol, alpha);
}

// Single spherical-cell astronomical star layer with power-law magnitude curve,
// stellar blackbody tinting, and airmass-weighted 2-harmonic gentle scintillation.
vec3 kyotoEvalStarLayer(
  vec3 skyDir,
  float gridScale,
  float threshold,
  float fluxBase,
  float fluxPeak,
  float elev,
  float time,
  float seedBias
) {
  vec3 starGrid = skyDir * gridScale;
  vec3 starCell = floor(starGrid);
  vec3 starLocal = fract(starGrid) - 0.5;
  float sSeed = skyHash13(starCell + vec3(seedBias));
  if (sSeed <= threshold) {
    return vec3(0.0);
  }

  vec3 jitter = vec3(
    skyHash13(starCell + vec3(13.1 + seedBias, 0.0, 0.0)),
    skyHash13(starCell + vec3(0.0, 29.7 + seedBias, 0.0)),
    skyHash13(starCell + vec3(0.0, 0.0, 47.3 + seedBias))
  ) - 0.5;
  float d = length(starLocal - jitter * 0.54);
  float magNorm = smoothstep(threshold, 0.9996, sSeed);
  float magPow = safePow(magNorm, 2.25);

  float coreRadius = mix(0.16, 0.22, magNorm);
  float pinpoint = smoothstep(coreRadius, 0.016, d);
  float aureole = smoothstep(0.36, 0.04, d) * safePow(magNorm, 3.0) * 0.20;
  float shape = pinpoint + aureole;
  if (shape <= 0.001) {
    return vec3(0.0);
  }

  // Calm at uTime = 0 (reducedMotion), gentle airmass-scaled scintillation when animated
  float airmassScint = mix(0.24, 0.09, smoothstep(0.08, 0.48, elev));
  float phaseA = sSeed * 193.7 + seedBias * 7.1;
  float phaseB = fract(sSeed * 43.17) * 6.2831853;
  float wave = 0.65 * sin(time * (0.85 + magNorm * 1.45) + phaseA)
    + 0.35 * sin(time * (1.65 + fract(sSeed * 19.3) * 1.55) + phaseB);
  float twinkle = 0.82 + airmassScint * (0.45 + 0.55 * magNorm) * wave;

  // Blackbody stellar color temperature (O/B blue-white -> A/F ivory -> K/M warm gold)
  float tempSeed = fract(sSeed * 137.31 + seedBias * 0.37);
  vec3 coolStar = vec3(0.72, 0.86, 1.00);
  vec3 whiteStar = vec3(0.96, 0.97, 1.00);
  vec3 warmStar = vec3(1.00, 0.87, 0.70);
  vec3 starTint = tempSeed < 0.5
    ? mix(coolStar, whiteStar, tempSeed * 2.0)
    : mix(whiteStar, warmStar, (tempSeed - 0.5) * 2.0);
  starTint *= vec3(
    1.0 + 0.04 * wave * airmassScint,
    1.0,
    1.0 - 0.04 * wave * airmassScint
  );

  float flux = fluxBase + fluxPeak * magPow;
  return starTint * shape * flux * twinkle;
}

// Evaluates 2-layer astronomical twilight starfield with sunset, moon-corona & cirrus occlusion.
vec3 kyotoEvalCelestialStars(
  vec3 skyDir,
  float elev,
  float azSun,
  float horizMask,
  float moonCos,
  float moonVis,
  float cirrusOcc,
  float nightVis,
  float starVisibility,
  float time
) {
  float starAltMask = smoothstep(0.07, 0.25, elev);
  float glareSuppress = (1.0 - clamp(azSun * horizMask * 1.45, 0.0, 0.92))
    * (1.0 - kyotoMiePhase(moonCos, 0.86) * 0.78 * min(moonVis, 1.0))
    * (1.0 - cirrusOcc * 0.76);
  float starWeight = starAltMask * glareSuppress * nightVis * starVisibility;
  if (starWeight <= 0.004) {
    return vec3(0.0);
  }

  vec3 stars = kyotoEvalStarLayer(skyDir, 144.0, 0.978, 0.10, 0.66, elev, time, 0.0);
  if (elev > 0.14) {
    float highMask = smoothstep(0.14, 0.34, elev);
    stars += kyotoEvalStarLayer(skyDir, 232.0, 0.989, 0.05, 0.14, elev, time * 0.72, 19.3) * highMask;
  }
  // Whisper-soft Arashiyama Milky Way band emerging ONLY during deep starry midnight (uStarVisibility > 1.15)
  float midnightDeep = smoothstep(1.15, 1.55, starVisibility) * nightVis;
  if (midnightDeep > 0.005 && elev > 0.12) {
    float galPlane = dot(skyDir, normalize(vec3(0.52, -0.34, 0.78)));
    float galBand = exp(-galPlane * galPlane * 16.0) * smoothstep(0.12, 0.34, elev);
    float galDust = skyNoise2D(skyDir.xz * 7.5 + vec2(skyDir.y * 5.2, 2.7));
    float galRift = smoothstep(0.32, 0.78, galDust);
    vec3 galCol = mix(vec3(0.06, 0.10, 0.19), vec3(0.13, 0.17, 0.28), galRift);
    stars += galCol * galBand * (0.28 + 0.72 * galRift) * midnightDeep * 0.34;
  }
  return stars * starWeight;
}

// Evaluates crisp crescent moon (with subtle lunar maria & cool earthshine) plus
// physical Mie-like silver-blue corona halo & moist-air diffraction ring (tsuki-gasa).
vec3 kyotoEvalMoonCorona(
  vec3 skyDir,
  vec3 moonDir,
  float elev,
  float moonCos,
  float moonVis,
  float cirrusOcc,
  vec3 moonTint
) {
  float elevFade = smoothstep(-0.02, 0.06, elev);
  if (elevFade <= 0.001) {
    return vec3(0.0);
  }

  // Soft high-end compression so Winter uMoonStrength (1.38) glows crisply without washout
  float moonEff = min(moonVis, 1.0) + max(moonVis - 1.0, 0.0) * 0.35;
  float oneMinusCos = max(1.0 - moonCos, 0.0);
  float moonAng = sqrt(2.0 * oneMinusCos);

  float aureoleCore = kyotoMiePhase(moonCos, 0.972) * 0.21;
  float mieMid = kyotoMiePhase(moonCos, 0.895) * 0.064;
  float mieWide = kyotoMiePhase(moonCos, 0.720) * 0.024;
  float ringDelta = (moonAng - 0.108) / 0.058;
  float coronaRing = exp(-ringDelta * ringDelta) * 0.015;
  float hazeBoost = 1.0 + cirrusOcc * 0.34;

  vec3 innerHaloCol = mix(moonTint, vec3(0.96, 0.98, 1.00), 0.28);
  vec3 silverBlueCorona = moonTint * vec3(0.76, 0.91, 1.16);
  vec3 radiance = innerHaloCol * aureoleCore
    + silverBlueCorona * (mieMid + mieWide + coronaRing) * hazeBoost;

  float moonDisc = smoothstep(0.99968, 0.99983, moonCos);
  if (moonDisc > 0.001) {
    vec3 sideRaw = cross(vec3(0.0, 1.0, 0.0), moonDir);
    vec3 moonSide = length(sideRaw) > 1e-4 ? normalize(sideRaw) : vec3(1.0, 0.0, 0.0);
    vec3 moonUp = normalize(cross(moonDir, moonSide));
    vec3 crescentOffset = normalize(moonDir + moonSide * 0.0124 + moonUp * 0.0046);
    float crescentCut = smoothstep(0.99963, 0.99978, dot(skyDir, crescentOffset));
    float crescent = clamp(moonDisc * (1.0 - crescentCut * 0.90), 0.0, 1.0);

    vec2 discUv = vec2(dot(skyDir, moonSide), dot(skyDir, moonUp)) * 120.0;
    float maria = 0.88 + 0.12 * skyNoise2D(discUv + vec2(3.1, 7.4));
    vec3 litDiscCol = mix(moonTint, vec3(0.98, 0.97, 0.94), 0.30);
    radiance += litDiscCol * (crescent * 0.64 * maria)
      + silverBlueCorona * (moonDisc * (1.0 - crescent) * 0.038);
  }

  return radiance * moonEff * elevFade;
}

// 360-degree seamless drifting Kyoto valley mist ribbon density using unit-circle coordinates.
float kyotoMistRibbonSample(
  vec2 layerDir,
  float elev,
  float bandCenter,
  float bandHalfWidth,
  float time,
  float speedScale,
  vec2 seedOffset
) {
  vec2 driftA = vec2(time * 0.0042 * speedScale, -time * 0.0018 * speedScale);
  vec2 driftB = vec2(-time * 0.0026 * speedScale, time * 0.0031 * speedScale);
  float swell = skyNoise2D(layerDir * 2.6 + seedOffset + driftA);
  float wisp = skyNoise2D(
    layerDir * 5.4 + seedOffset * 1.7 + driftB + vec2(elev * 24.0, -elev * 14.0)
  );
  float ribbonCenter = bandCenter + (swell - 0.5) * (bandHalfWidth * 0.55);
  float distNorm = (elev - ribbonCenter) / max(bandHalfWidth, 0.004);
  float verticalEnv = exp(-distNorm * distNorm);
  float filament = smoothstep(0.28, 0.80, swell * 0.48 + wisp * 0.52);
  return verticalEnv * (0.22 + 0.78 * filament);
}

// Moonlit silver-blue Kyoto valley mist (night) transitioning to sunlit mountain haze (day).
vec3 kyotoMistRibbonTint(
  vec2 layerDir,
  vec2 sunXZ,
  vec2 moonXZ,
  vec3 baseMistCol,
  vec3 sunGlowCol,
  vec3 moonTint,
  float sunGlowStrength,
  float moonStrength,
  float dayFactor
) {
  float sunPass = safePow(max(dot(layerDir, sunXZ), 0.0), 3.4) * sunGlowStrength;
  float moonSide = safePow(max(dot(layerDir, moonXZ), 0.0), 2.6) * min(moonStrength, 1.25);
  vec3 moonMistCol = mix(
    baseMistCol,
    baseMistCol * 0.72 + moonTint * vec3(0.055, 0.072, 0.105),
    clamp(0.32 + 0.68 * moonSide, 0.0, 1.0)
  );
  vec3 dayMistCol = mix(
    baseMistCol,
    baseMistCol * 1.10 + vec3(0.028, 0.032, 0.040),
    0.45
  );
  vec3 mistCol = mix(moonMistCol, dayMistCol, dayFactor);
  mistCol += sunGlowCol * sunPass * mix(0.11, 0.075, dayFactor);
  return mistCol;
}
`;

/**
 * Enhancement 1: Wispy Backlit High-Altitude Blue-Hour Cirrus Clouds.
 * Replaces lines 212-223 in `lighting.ts`'s `SKY_DOME_FRAGMENT_SHADER`.
 */
export const KYOTO_SKY_CIRRUS_BLOCK_GLSL = /* glsl */ `  // Wispy backlit high-altitude blue-hour cirrus veil (peach-gold undersides -> sunlit morning wisps)
  float kyotoMoonVis = uMoonStrength * smoothstep(0.76, 0.0, uDayFactor);
  float kyotoCirrusOcc = 0.0;
  if (elev > 0.015 && elev < 0.64) {
    vec4 cirrusVeil = kyotoEvalCirrusVeil(
      rd,
      elev,
      sunCos,
      moonCos,
      kyotoMoonVis,
      uZenithColor,
      uMidColor,
      uHorizonColor,
      uSunGlowColor,
      uMoonTint,
      uSunGlowStrength,
      uDayFactor,
      uTime,
      kyotoCirrusOcc
    );
    col = mix(col, cirrusVeil.rgb, cirrusVeil.a);
  }`;

/**
 * Enhancement 2A: Subtle Astronomical Star Magnitude Variation & Gentle Scintillation.
 * Replaces lines 225-247 in `lighting.ts`'s `SKY_DOME_FRAGMENT_SHADER`.
 */
export const KYOTO_SKY_STARS_BLOCK_GLSL = /* glsl */ `  // --- 2. Astronomical Upper-Sky Twilight Stars & Gentle Scintillation (fade cleanly in daylight) ---
  float nightVis = smoothstep(0.44, 0.0, uDayFactor);
  if (nightVis > 0.005 && elev > 0.07) {
    col += kyotoEvalCelestialStars(
      skyDir,
      elev,
      azSun,
      horizMask,
      moonCos,
      kyotoMoonVis,
      kyotoCirrusOcc,
      nightVis,
      uStarVisibility,
      uTime
    );
  }`;

/**
 * Enhancement 2B: Physical Mie-Like Silver-Blue Crescent Moon Corona Halo.
 * Replaces lines 249-261 in `lighting.ts`'s `SKY_DOME_FRAGMENT_SHADER`.
 */
export const KYOTO_SKY_MOON_HALO_BLOCK_GLSL = /* glsl */ `  // --- 3. Crescent Moon & Physical Mie-Like Silver-Blue Atmospheric Corona Halo ---
  float moonVis = kyotoMoonVis;
  if (moonVis > 0.005 && elev > -0.02) {
    col += kyotoEvalMoonCorona(
      skyDir,
      moonDir,
      elev,
      moonCos,
      moonVis,
      kyotoCirrusOcc,
      uMoonTint
    );
  }`;

/**
 * Enhancement 3A: Far-to-Mid Arashiyama Saddle Mist Ribbon.
 * Insert inside Section 4 immediately after Layer 3 (`mFarMask`) and before Layer 2 (`mMidMask`).
 * Strictly gated by `elev > -0.008` so the foreground dark floor is never lifted.
 */
export const KYOTO_SKY_VALLEY_MIST_FAR_MID_BLOCK_GLSL = /* glsl */ `    // Saddle Mist Ribbon A: slow drifting moonlit mist cradled strictly below Layer 3 crests & above Layer 2 saddles
    if (elev > -0.008 && elev < 0.180) {
      float fmFloorGuard = smoothstep(-0.008, 0.016, elev);
      float fmCrestCap = smoothstep(rFar - 0.002, rFar - 0.036, elev);
      float fmSaddlePool = 0.54 + 0.46 * smoothstep(0.145, 0.030, rMid);
      float fmBandCenter = max(0.010, rMid + 0.004);
      float fmRibbon = kyotoMistRibbonSample(
        midDir,
        elev,
        fmBandCenter,
        0.022,
        uTime,
        1.0,
        vec2(2.7, 5.1)
      );
      float fmAlpha = fmRibbon * fmFloorGuard * fmCrestCap * fmSaddlePool * mix(0.44, 0.40, uDayFactor);
      if (fmAlpha > 0.002) {
        vec3 fmMistCol = kyotoMistRibbonTint(
          midDir,
          sunXZ,
          moonXZ,
          ridgeVeilMist,
          uSunGlowColor,
          uMoonTint,
          uSunGlowStrength,
          uMoonStrength,
          uDayFactor
        );
        col = mix(col, fmMistCol, fmAlpha);
      }
    }
`;

/**
 * Enhancement 3B: Mid-to-Near Arashiyama Saddle Mist Ribbon.
 * Insert inside Section 4 immediately after Layer 2 (`mMidMask`) and before Layer 1 (`mNearMask`).
 * Uses faster closer-plane parallax (`nearDir`) and strict below-horizon floor protection.
 */
export const KYOTO_SKY_VALLEY_MIST_MID_NEAR_BLOCK_GLSL = /* glsl */ `    // Saddle Mist Ribbon B: closer parallax translucent mist nestled strictly below Layer 2 crests & above Layer 1
    if (elev > -0.008 && elev < 0.140) {
      float mnFloorGuard = smoothstep(-0.008, 0.015, elev);
      float mnCrestCap = smoothstep(rMid - 0.002, rMid - 0.030, elev);
      float mnSaddlePool = 0.50 + 0.50 * smoothstep(0.108, 0.020, rNear);
      float mnBandCenter = max(0.008, rNear + 0.003);
      float mnRibbon = kyotoMistRibbonSample(
        nearDir,
        elev,
        mnBandCenter,
        0.018,
        uTime,
        1.45,
        vec2(11.9, 8.3)
      );
      float mnAlpha = mnRibbon * mnFloorGuard * mnCrestCap * mnSaddlePool * mix(0.38, 0.34, uDayFactor);
      if (mnAlpha > 0.002) {
        vec3 mnBaseMist = mix(valleyMistCol, ridgeVeilMist, 0.48);
        vec3 mnMistCol = kyotoMistRibbonTint(
          nearDir,
          sunXZ,
          moonXZ,
          mnBaseMist,
          uSunGlowColor,
          uMoonTint,
          uSunGlowStrength,
          uMoonStrength,
          uDayFactor
        );
        col = mix(col, mnMistCol, mnAlpha);
      }
    }
`;

/**
 * Enhancement 3C: Floor-Guarded Near Foothill Trough Ribbon.
 * Replaces lines 316-318 inside Layer 1 (`mNearMask`) so the lower foothill trough mist
 * gently cushions the ridge base above horizon without ever lifting foreground dark shadows.
 */
export const KYOTO_SKY_VALLEY_MIST_NEAR_GUARD_BLOCK_GLSL = /* glsl */ `      // Soft misty forest trough veil hovering above horizon without lifting the dark floor
      float nearFloorGuard = smoothstep(-0.008, 0.016, elev);
      float troughRibbon = exp(-safePow(abs(elev - 0.010) / 0.036, 2.0))
        * (0.62 + 0.38 * mistWispSoft)
        * nearFloorGuard;
      nearCol = mix(nearCol, valleyMistCol, troughRibbon * mix(0.32, 0.40, uDayFactor));`;

/**
 * Exact anchor substrings in `home-src/src/scene/lighting.ts`'s `SKY_DOME_FRAGMENT_SHADER`
 * used by `enhanceKyotoSkyFragmentShader`.
 */
export const KYOTO_SKY_DETAIL_ANCHORS = {
  helpersBefore: 'void main() {',
  cirrusBlock: `  // Painterly wispy twilight stratocumulus streaks catching warm sunset underglow near WNW
  if (elev > 0.015 && elev < 0.62) {
    vec2 cloudUv = rd.xz / (elev + 0.15) * vec2(0.42, 0.68) + vec2(uTime * 0.0020, -uTime * 0.0008);
    float cShape = cloudFbm(cloudUv);
    float cMask = smoothstep(0.46, 0.84, cShape)
      * smoothstep(0.015, 0.10, elev)
      * smoothstep(0.54, 0.18, elev);
    float cloudSunLit = safePow(sunCos, 4.2) * smoothstep(0.24, 0.03, elev) * uSunGlowStrength;
    vec3 coolCloud = mix(uMidColor, uHorizonColor, mix(0.30, 0.78, uDayFactor));
    vec3 litCloud = mix(coolCloud, uSunGlowColor, clamp(cloudSunLit * mix(0.82, 0.52, uDayFactor), 0.0, 0.85));
    col = mix(col, litCloud, cMask * mix(0.32, 0.26, uDayFactor));
  }`,
  starsBlock: `  // --- 2. Twinkling Upper-Sky Twilight Stars (fade cleanly to 0 in daylight) ---
  float nightVis = smoothstep(0.44, 0.0, uDayFactor);
  if (nightVis > 0.005 && elev > 0.07) {
    float starAltMask = smoothstep(0.07, 0.24, elev);
    float glareSuppress = 1.0 - clamp(azSun * horizMask * 1.4, 0.0, 0.90);
    vec3 starGrid = skyDir * 154.0;
    vec3 starCell = floor(starGrid);
    vec3 starLocal = fract(starGrid) - 0.5;
    float sSeed = skyHash13(starCell);
    if (sSeed > 0.985) {
      vec3 jitter = vec3(
        skyHash13(starCell + vec3(13.1, 0.0, 0.0)),
        skyHash13(starCell + vec3(0.0, 29.7, 0.0)),
        skyHash13(starCell + vec3(0.0, 0.0, 47.3))
      ) - 0.5;
      float d = length(starLocal - jitter * 0.52);
      float pinpoint = smoothstep(0.22, 0.02, d);
      float mag = smoothstep(0.985, 0.9995, sSeed);
      float twinkle = 0.72 + 0.28 * sin(uTime * (1.2 + mag * 2.4) + sSeed * 120.0);
      vec3 starTint = mix(vec3(0.76, 0.87, 1.0), vec3(1.0, 0.92, 0.80), fract(sSeed * 91.7));
      col += starTint * pinpoint * (0.20 + 0.52 * mag) * twinkle * starAltMask * glareSuppress * nightVis * uStarVisibility;
    }
  }`,
  moonBlock: `  // --- 3. Luminous Twilight Moon & Soft Silvery Atmospheric Halo ---
  float moonVis = uMoonStrength * smoothstep(0.76, 0.0, uDayFactor);
  if (moonVis > 0.005 && elev > -0.02) {
    float moonHaloWide = safePow(moonCos, 22.0) * 0.095;
    float moonHaloInner = safePow(moonCos, 180.0) * 0.24;
    float moonDisc = smoothstep(0.99968, 0.99983, moonCos);
    vec3 moonSide = normalize(cross(vec3(0.0, 1.0, 0.0), moonDir));
    vec3 crescentOffset = normalize(moonDir + moonSide * 0.0122 + vec3(0.0, 0.0045, 0.0));
    float crescentCut = smoothstep(0.99963, 0.99978, dot(skyDir, crescentOffset));
    float crescent = clamp(moonDisc * (1.0 - crescentCut * 0.88), 0.0, 1.0);
    float discGlow = crescent * 0.62 + moonDisc * 0.05;
    col += uMoonTint * (moonHaloWide + moonHaloInner + discGlow) * moonVis * smoothstep(-0.02, 0.06, elev);
  }`,
  midRidgeBefore:
    '    // Layer 2: Mid misty ridge with luminous Kyoto valley-mist separation',
  nearRidgeBefore:
    '    // Layer 1: Near pine-shadow foothill ridge with soft misty valley ribbons at its base',
  nearTroughBlock: `      // Soft misty forest trough veil hovering gently around elev = -0.02..+0.03
      float troughRibbon = exp(-safePow(abs(elev - 0.004) / 0.048, 2.0)) * (0.65 + 0.35 * mistWispSoft);
      nearCol = mix(nearCol, valleyMistCol, troughRibbon * mix(0.36, 0.44, uDayFactor));`,
} as const;

export interface KyotoSkyDetailPatchResult {
  readonly fragmentShader: string;
  readonly applied: boolean;
  readonly matchedAnchors: readonly string[];
  readonly missingAnchors: readonly string[];
}

const PATCH_GUARD_MARKER = `[${KYOTO_SKY_DETAIL_VERSION}]`;

/**
 * Splices all Kyoto sky matte-painting GLSL enhancements into `SKY_DOME_FRAGMENT_SHADER`
 * and reports exact anchor diagnostics. If any required anchor is missing, returns the
 * unmodified `baseFragmentShader` so WebGL shader compilation can never break.
 */
export function patchKyotoSkyFragmentShader(
  baseFragmentShader: string,
): KyotoSkyDetailPatchResult {
  if (baseFragmentShader.includes(PATCH_GUARD_MARKER)) {
    return {
      fragmentShader: baseFragmentShader,
      applied: true,
      matchedAnchors: Object.keys(KYOTO_SKY_DETAIL_ANCHORS),
      missingAnchors: [],
    };
  }

  const matchedAnchors: string[] = [];
  const missingAnchors: string[] = [];

  for (const [key, anchor] of Object.entries(KYOTO_SKY_DETAIL_ANCHORS)) {
    if (baseFragmentShader.includes(anchor)) {
      matchedAnchors.push(key);
    } else {
      missingAnchors.push(key);
    }
  }

  if (missingAnchors.length > 0) {
    return {
      fragmentShader: baseFragmentShader,
      applied: false,
      matchedAnchors,
      missingAnchors,
    };
  }

  let next = baseFragmentShader;
  next = next.replace(
    KYOTO_SKY_DETAIL_ANCHORS.helpersBefore,
    `${KYOTO_SKY_DETAIL_HELPERS_GLSL}\n${KYOTO_SKY_DETAIL_ANCHORS.helpersBefore}`,
  );
  next = next.replace(
    KYOTO_SKY_DETAIL_ANCHORS.cirrusBlock,
    KYOTO_SKY_CIRRUS_BLOCK_GLSL,
  );
  next = next.replace(
    KYOTO_SKY_DETAIL_ANCHORS.starsBlock,
    KYOTO_SKY_STARS_BLOCK_GLSL,
  );
  next = next.replace(
    KYOTO_SKY_DETAIL_ANCHORS.moonBlock,
    KYOTO_SKY_MOON_HALO_BLOCK_GLSL,
  );
  next = next.replace(
    KYOTO_SKY_DETAIL_ANCHORS.midRidgeBefore,
    `${KYOTO_SKY_VALLEY_MIST_FAR_MID_BLOCK_GLSL}\n${KYOTO_SKY_DETAIL_ANCHORS.midRidgeBefore}`,
  );
  next = next.replace(
    KYOTO_SKY_DETAIL_ANCHORS.nearRidgeBefore,
    `${KYOTO_SKY_VALLEY_MIST_MID_NEAR_BLOCK_GLSL}\n${KYOTO_SKY_DETAIL_ANCHORS.nearRidgeBefore}`,
  );
  next = next.replace(
    KYOTO_SKY_DETAIL_ANCHORS.nearTroughBlock,
    KYOTO_SKY_VALLEY_MIST_NEAR_GUARD_BLOCK_GLSL,
  );

  return {
    fragmentShader: next,
    applied: true,
    matchedAnchors,
    missingAnchors: [],
  };
}

/**
 * One-line drop-in wrapper for `home-src/src/scene/lighting.ts`:
 *
 * ```ts
 * fragmentShader: enhanceKyotoSkyFragmentShader(SKY_DOME_FRAGMENT_SHADER),
 * ```
 */
export function enhanceKyotoSkyFragmentShader(baseFragmentShader: string): string {
  return patchKyotoSkyFragmentShader(baseFragmentShader).fragmentShader;
}
