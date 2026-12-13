/**
 * Procedural WebGL2 Surface Micro-Detail Library for `japan-master-lookdev-v1`
 *
 * Designed for zero-overhead integration into `home-src/src/scene/japanWorld.ts`
 * (`patchJapanMasterLookdevMaterial`):
 *  - ZERO extra textures (100% analytical procedural GLSL ES 3.00)
 *  - ZERO extra WebGL shader programs (compiles inside the single existing
 *    `japan-master-lookdev-v1` program shared by all opaque `Japan_Static` materials)
 *  - ZERO extra uniforms (reuses the exact uniforms, varyings, and local variables
 *    already bound in `patchJapanMasterLookdevMaterial`)
 *
 * Features:
 *  1. Velvet Kyoto Moss micro-stipple (`mossMask`): dual-frequency procedural moss tuft
 *     shading variation + soft retro-reflective grazing velvet sheen on moss ground/mounds.
 *  2. Wet Granite micro-sparkle & damp stone sheen: crisp micro-pitted specular response
 *     on stepping stones & basalt boulders boosted smoothly near lantern light pools and
 *     Koi Pond / Yuzu Onsen waterlines.
 *  3. Dynamic Gentle Candle/Lantern Flicker: subtle low-amplitude organic multi-sine
 *     flame-breath modulation (+/-6%, C1-smooth spatially hashed so adjacent lanterns
 *     breathe asynchronously with zero grid seams) on Cycles UV2 Channel B warm GI bounce.
 *  4. Waterline Golden Caustic Shimmer: gentle projected animated caustic wave filigree
 *     crawling softly up stone pond walls, volcanic boulders & bridge abutments within
 *     0.45m above the Koi Pond (X[7.5..16.8], Z[0.2..10.5], Y=-0.16) and Yuzu Onsen
 *     ((-12.6, -10.8), radius 3.2m, Y=+0.22) waterlines.
 */

export const JAPAN_MICRO_DETAIL_CONFIG = {
  programCacheKey: 'japan-master-lookdev-v1',
  extraTextures: 0,
  extraShaderPrograms: 0,
  extraUniforms: 0,
  flickerAmplitude: 0.06,
  waterlineCausticHeightM: 0.45,
  koiPond: {
    minX: 7.5,
    maxX: 16.8,
    minZ: 0.2,
    maxZ: 10.5,
    waterY: -0.16,
    causticMaxY: 0.29,
  },
  onsen: {
    centerX: -12.6,
    centerZ: -10.8,
    radius: 3.2,
    waterY: 0.22,
    causticMaxY: 0.67,
  },
  vendingSteadyAnchor: {
    x: 3.4,
    z: 10.6,
  },
} as const;

export const JAPAN_MICRO_DETAIL_ANCHORS = {
  /**
   * Append `JAPAN_MICRO_DETAIL_GLSL_HELPERS` right after `varying vec3 vJpWorldNormal;`
   * inside the `#include <common>` fragment shader injection of `patchJapanMasterLookdevMaterial`.
   */
  helpersAnchor: '#include <common>',
  /**
   * Append `JAPAN_MICRO_DETAIL_FRAGMENT_SNIPPET` at the end of the `#include <aomap_fragment>`
   * fragment shader injection of `patchJapanMasterLookdevMaterial` (right after the
   * cool moonlit grazing rim light block).
   */
  fragmentAnchor: '#include <aomap_fragment>',
} as const;

/**
 * Lightweight, 100% branch-free procedural GLSL ES 3.00 helper functions for injection
 * inside `#include <common>` of the `japan-master-lookdev-v1` fragment shader.
 *
 * All `smoothstep(edge0, edge1, x)` calls strictly satisfy `edge0 < edge1`, and all
 * `pow(base, exp)` calls clamp `base >= 0.0001` for full iOS Safari / ANGLE WebGL2 safety.
 */
export const JAPAN_MICRO_DETAIL_GLSL_HELPERS = /* glsl */ `
// --- Japan Master Look-Dev Procedural Micro-Detail Helpers (0 extra textures/programs) ---

// Precision-safe sin-free 2D hash (stable across Desktop & Mobile GPUs at all world coords)
float jpMdHash21( vec2 p ) {
  vec3 p3 = fract( vec3( p.xyx ) * 0.1031 );
  p3 += dot( p3, p3.yzx + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}

// Smooth C1 value noise (zero grid seams across light pools & organic surfaces)
float jpMdValueNoise( vec2 p ) {
  vec2 i = floor( p );
  vec2 f = fract( p );
  vec2 u = f * f * ( 3.0 - 2.0 * f );
  float a = jpMdHash21( i );
  float b = jpMdHash21( i + vec2( 1.0, 0.0 ) );
  float c = jpMdHash21( i + vec2( 0.0, 1.0 ) );
  float d = jpMdHash21( i + vec2( 1.0, 1.0 ) );
  return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y );
}

// 1) Velvet Kyoto Moss mask (mossMask):
//    Matches Mat_JP_Moss_Ground exactly via uSurfaceFlags (0.20, 0.0, 1.0, 0.52) plus
//    a subtle chromatic cue for upward green moss caps on stone_matte/granite boulders.
float jpMdMossMask( vec3 worldPos, vec3 worldN, vec3 albedo, vec4 surfaceFlags, float snowMask ) {
  float flagMoss = surfaceFlags.z
                 * ( 1.0 - smoothstep( 0.54, 0.60, surfaceFlags.w ) )
                 * smoothstep( 0.12, 0.18, surfaceFlags.x );
  float greenExcess = clamp( ( albedo.g - max( albedo.r, albedo.b ) * 1.04 ) * 7.5, 0.0, 1.0 );
  float stoneBand = smoothstep( 0.40, 0.44, surfaceFlags.x )
                  * ( ( 1.0 - smoothstep( 0.47, 0.52, surfaceFlags.x ) )
                    + smoothstep( 0.78, 0.83, surfaceFlags.x ) );
  float upMound = smoothstep( 0.42, 0.82, worldN.y )
                * ( 1.0 - smoothstep( 1.6, 2.6, worldPos.y ) );
  float chromaMoss = clamp( stoneBand, 0.0, 1.0 ) * greenExcess * upMound * surfaceFlags.z;
  float rawMask = clamp( flagMoss + chromaMoss * 0.75, 0.0, 1.0 );
  return rawMask * ( 1.0 - snowMask * 0.92 );
}

// Dual-frequency Kyoto moss cushion & micro-stipple + retro-reflective grazing velvet sheen.
// Returns vec3( tuftShadeMul, tuftWarmShift, velvetGrazing ).
vec3 jpMdMossTuftAndVelvet( vec3 worldPos, vec3 worldN, float ndotv, float camDist ) {
  float macroFade = 1.0 - smoothstep( 18.0, 38.0, camDist );
  float fineFade = 1.0 - smoothstep( 9.0, 24.0, camDist );

  // Rotated domains eliminate axis-aligned grid artifacts across sloping moss mounds
  vec2 rotMacro = vec2(
    worldPos.x * 0.8660254 - worldPos.z * 0.5000000,
    worldPos.x * 0.5000000 + worldPos.z * 0.8660254
  );
  vec2 rotFine = vec2(
    worldPos.x * 0.6000000 + worldPos.z * 0.8000000,
    -worldPos.x * 0.8000000 + worldPos.z * 0.6000000
  );

  float macroTuft = jpMdValueNoise( rotMacro * 3.5 + vec2( worldPos.y * 1.4, -worldPos.y * 1.1 ) );
  float fineTuft = jpMdValueNoise( rotFine * 18.0 + vec2( worldPos.y * 5.2, worldPos.y * 3.7 ) );

  float tuftRelief = ( macroTuft - 0.5 ) * 0.24 * macroFade
                   + ( fineTuft - 0.5 ) * 0.22 * fineFade;
  float tuftShadeMul = clamp( 1.0 + tuftRelief, 0.78, 1.22 );
  float tuftWarmShift = clamp(
    0.5 + ( macroTuft - 0.5 ) * 0.85 * macroFade + ( fineTuft - 0.5 ) * 0.65 * fineFade,
    0.0,
    1.0
  );

  float upSlope = smoothstep( 0.14, 0.76, worldN.y );
  float grazing = pow( max( 1.0 - ndotv, 0.0001 ), 2.35 );
  float crownCatch = 0.68 + 0.32 * mix( 0.5, macroTuft * 0.65 + fineTuft * 0.35, macroFade );
  float velvetGrazing = grazing * upSlope * crownCatch;

  return vec3( tuftShadeMul, tuftWarmShift, velvetGrazing );
}

// Shared Koi Pond & Yuzu Onsen waterline proximity bands (zero duplicate basin math).
// Koi Pond: X[7.5..16.8], Z[0.2..10.5], waterY = -0.16, caustics within +0.45m (Y <= +0.29).
// Onsen:    (-12.6, -10.8), radius 3.2m, waterY = +0.22, caustics within +0.45m (Y <= +0.67).
// Returns vec4( koiCausticMask, onsenCausticMask, wetCapillaryMask, combinedCausticMask ).
vec4 jpMdWaterlineBands( vec3 worldPos ) {
  float koiX = smoothstep( 7.5, 8.15, worldPos.x )
             * ( 1.0 - smoothstep( 16.15, 16.8, worldPos.x ) );
  float koiZ = smoothstep( 0.2, 0.85, worldPos.z )
             * ( 1.0 - smoothstep( 9.85, 10.5, worldPos.z ) );
  float koiHoriz = koiX * koiZ;
  float hKoi = worldPos.y - ( -0.16 );
  float koiCausticVert = smoothstep( -0.14, 0.0, hKoi )
                       * ( 1.0 - smoothstep( 0.04, 0.45, hKoi ) );
  float koiWetVert = smoothstep( -0.22, 0.0, hKoi )
                   * ( 1.0 - smoothstep( 0.08, 0.58, hKoi ) );
  float koiCaustic = koiHoriz * koiCausticVert;
  float koiWet = koiHoriz * koiWetVert;

  float onsenDist = length( worldPos.xz - vec2( -12.6, -10.8 ) );
  float onsenHoriz = 1.0 - smoothstep( 2.25, 3.20, onsenDist );
  float onsenWetHoriz = 1.0 - smoothstep( 2.45, 3.75, onsenDist );
  float hOnsen = worldPos.y - 0.22;
  float onsenCausticVert = smoothstep( -0.14, 0.0, hOnsen )
                         * ( 1.0 - smoothstep( 0.04, 0.45, hOnsen ) );
  float onsenWetVert = smoothstep( -0.20, 0.0, hOnsen )
                     * ( 1.0 - smoothstep( 0.08, 0.62, hOnsen ) );
  float onsenCaustic = onsenHoriz * onsenCausticVert;
  float onsenWet = onsenWetHoriz * onsenWetVert;

  float wetCapillary = clamp( koiWet + onsenWet, 0.0, 1.0 );
  float combinedCaustic = clamp( koiCaustic + onsenCaustic, 0.0, 1.0 );
  return vec4( koiCaustic, onsenCaustic, wetCapillary, combinedCaustic );
}

// 2) Wet Granite / Basalt stone mask:
//    Targets granite/basalt/stone_mossy (uSurfaceFlags.x = 0.84) + low-chroma stone_matte (0.45),
//    excluding vermilion lacquer (0.72), lacquer_semi (0.62), kawara roof (0.48), wood & emissives.
float jpMdStoneMask( vec3 albedo, vec4 surfaceFlags, float mossMask, float snowMask ) {
  float graniteFlag = surfaceFlags.z * smoothstep( 0.76, 0.82, surfaceFlags.x );
  float chroma = max( albedo.r, max( albedo.g, albedo.b ) )
               - min( albedo.r, min( albedo.g, albedo.b ) );
  float neutralChroma = 1.0 - smoothstep( 0.05, 0.14, chroma );
  float stoneMatteFlag = surfaceFlags.z
                       * smoothstep( 0.41, 0.44, surfaceFlags.x )
                       * ( 1.0 - smoothstep( 0.455, 0.475, surfaceFlags.x ) )
                       * neutralChroma;
  float rawStone = clamp( graniteFlag + stoneMatteFlag * 0.60, 0.0, 1.0 );
  return rawStone * ( 1.0 - mossMask * 0.75 ) * ( 1.0 - snowMask * 0.90 );
}

// Wet Granite micro-pitted relief, damp specular film & view-coupled quartz/mica sparkle.
// Returns vec3( microPitRelief, dampSheen, mineralSparkle ).
vec3 jpMdWetGraniteResponse( vec3 worldPos, vec3 worldN, vec3 viewDirW, float dayFactor, float camDist ) {
  float pitFade = 1.0 - smoothstep( 12.0, 28.0, camDist );
  float sparkleFade = 1.0 - smoothstep( 7.5, 20.0, camDist );

  vec2 stoneUvA = worldPos.xz * 13.5 + vec2( worldPos.y * 11.2, -worldPos.y * 9.4 );
  vec2 stoneUvB = vec2(
    worldPos.x * 0.7071068 - worldPos.z * 0.7071068,
    worldPos.x * 0.7071068 + worldPos.z * 0.7071068
  ) * 27.5 + vec2( -worldPos.y * 19.3, worldPos.y * 21.7 );

  float pitA = jpMdValueNoise( stoneUvA );
  float pitB = jpMdValueNoise( stoneUvB );
  float microPitRelief = 1.0 + ( ( pitA - 0.5 ) * 0.11 + ( pitB - 0.5 ) * 0.08 * sparkleFade ) * pitFade;

  vec3 microNRaw = worldN + vec3( pitA - 0.5, 0.0, pitB - 0.5 ) * ( 0.34 * pitFade );
  vec3 microN = length( microNRaw ) > 1e-5 ? normalize( microNRaw ) : worldN;

  // Match key moon/sun direction from japanWorld.ts water reflection shader
  vec3 keyDir = normalize( mix( vec3( -0.35, 0.72, -0.58 ), vec3( 0.45, 0.80, 0.35 ), dayFactor ) );
  vec3 halfRaw = keyDir + viewDirW;
  vec3 halfVec = length( halfRaw ) > 1e-5 ? normalize( halfRaw ) : vec3( 0.0, 1.0, 0.0 );
  float keyNdotH = max( dot( microN, halfVec ), 0.0 );

  float microNdotV = clamp( dot( microN, viewDirW ), 0.0, 1.0 );
  float grazingFilm = pow( max( 1.0 - microNdotV, 0.0001 ), 2.6 )
                    * smoothstep( -0.05, 0.78, worldN.y );
  float broadSpec = pow( max( keyNdotH, 0.0001 ), 28.0 )
                  * ( 0.45 + 0.55 * smoothstep( 0.05, 0.80, worldN.y ) );
  float dampSheen = ( grazingFilm * 0.65 + broadSpec * 0.55 ) * ( 0.80 + 0.20 * pitA );

  // View-coupled crystalline quartz/mica micro-facets (sparkle softly during smooth camera glide)
  vec2 glintCoord = stoneUvB * 1.45 + viewDirW.xz * 2.2 + vec2( viewDirW.y * 1.6, -viewDirW.y * 1.3 );
  float crystalView = jpMdValueNoise( glintCoord );
  float facetPeak = smoothstep( 0.64, 0.95, crystalView * pitB * 1.32 );
  float specGate = 0.22 + 0.78 * pow( max( keyNdotH, 0.0001 ), 12.0 ) + 0.45 * grazingFilm;
  float mineralSparkle = facetPeak * facetPeak * specGate * sparkleFade;

  return vec3( microPitRelief, dampSheen, mineralSparkle );
}

// 3) Dynamic Gentle Candle/Lantern Flicker (+/-6% signed delta):
//    C1-smooth cell-hashed phase field (~2.3m lattice) ensures adjacent stone & washi lanterns
//    breathe asynchronously with zero discontinuity lines across light pools.
//    Fluorescent retro Jihanki vending machine at [3.4, 10.6] stays steady.
float jpMdLanternFlickerDelta( vec3 worldPos, float motionTime ) {
  vec2 cellCoord = worldPos.xz * 0.43;
  float p1 = jpMdValueNoise( cellCoord ) * 6.2831853;
  float p2 = jpMdValueNoise( cellCoord * 1.17 + vec2( 11.4, 7.9 ) ) * 6.2831853;

  float w1 = sin( motionTime * 1.65 + p1 );
  float w2 = sin( motionTime * 2.83 - p2 ) * 0.55;
  float w3 = cos( motionTime * 4.47 + p1 * 0.70 - p2 * 0.50 ) * 0.28;
  float breath = clamp( ( w1 + w2 + w3 ) * 0.546, -1.0, 1.0 );

  float nonVending = smoothstep( 1.6, 3.4, length( worldPos.xz - vec2( 3.4, 10.6 ) ) );
  return breath * 0.06 * nonVending;
}

// Multiplicative convenience wrapper in [0.94, 1.06]
float jpMdLanternFlicker( vec3 worldPos, float motionTime ) {
  return 1.0 + jpMdLanternFlickerDelta( worldPos, motionTime );
}

// 4) Projected animated waterline caustic wave filigree (domain-warped 3-way ridge interference)
float jpMdCausticFiligree( vec3 worldPos, float motionTime ) {
  vec2 p = worldPos.xz * 2.55 + vec2( worldPos.y * 1.45, -worldPos.y * 1.25 );
  float t = motionTime * 0.85;

  vec2 warp = vec2(
    sin( p.y * 1.35 + t * 0.92 ) + 0.50 * cos( p.x * 1.10 - t * 0.74 ),
    cos( p.x * 1.28 - t * 0.86 ) + 0.50 * sin( p.y * 1.42 + t * 0.68 )
  ) * 0.42;
  vec2 q = p + warp;

  float w1 = abs( sin( q.x * 1.65 + q.y * 0.95 - t * 1.05 ) );
  float w2 = abs( sin( -q.x * 0.85 + q.y * 1.72 + t * 0.88 ) );
  float w3 = abs( sin( ( q.x - q.y ) * 1.22 - t * 1.24 ) );

  float ridgeA = pow( max( 1.0 - w1, 0.0001 ), 3.2 );
  float ridgeB = pow( max( 1.0 - w2, 0.0001 ), 3.2 );
  float ridgeC = pow( max( 1.0 - w3, 0.0001 ), 3.0 );
  return clamp(
    ridgeA * ridgeB * 1.65 + ridgeB * ridgeC * 1.35 + ( ridgeA + ridgeB ) * 0.24,
    0.0,
    1.0
  );
}
`;

/**
 * Drop-in GLSL fragment block for `japan-master-lookdev-v1` (append at the end of the
 * `#include <aomap_fragment>` injection in `patchJapanMasterLookdevMaterial`).
 *
 * Uses ONLY uniforms (`uMotionTime`, `uDayFactor`, `uLanternDrive`, `uMatsuriBoost`,
 * `uLanternBounceStrength`, `uRimColor`, `uSurfaceFlags`, `cameraPosition`), varyings
 * (`vJpWorldPos`), and local variables (`diffuseColor`, `reflectedLight`, `jpLm`,
 * `jpHasValidLm`, `jpWorldN`, `jpSnowMask`, `jpViewDirW`, `jpNdotV`, `jpAo`) already
 * declared inside `japan-master-lookdev-v1`.
 *
 * Gated by a coherent per-material uniform (`uSurfaceFlags.z > 0.5`) so `Mat_JP_Detail_Emissive`
 * incurs zero ALU cost while all 4 micro-detail passes run completely branch-free.
 */
export const JAPAN_MICRO_DETAIL_FRAGMENT_SNIPPET = /* glsl */ `
// 4) Procedural Kyoto Surface Micro-Detail Pass (Moss Velvet, Wet Granite, +/-6% Lantern Breath, Waterline Caustics)
if ( uSurfaceFlags.z > 0.5 ) {
  float jpMdCamDist = length( cameraPosition - vJpWorldPos );
  float jpMdSkyVis = mix( 0.72, smoothstep( 0.06, 0.85, jpLm.g ), jpHasValidLm );

  // A) Dynamic Gentle Candle/Lantern Flicker (+/-6%, position-hashed asynchronous flame breath)
  //    Applied as a zero-mean signed delta onto Cycles UV2 Channel B warm GI & damp specular kiss.
  float jpMdBounce = pow( clamp( jpLm.b, 0.0, 1.0 ), 1.39 ) * jpHasValidLm;
  float jpMdLanternMod = uLanternDrive * ( 1.0 - 0.68 * uDayFactor ) * ( 1.0 + 0.32 * uMatsuriBoost );
  float jpMdFlickerDelta = jpMdLanternFlickerDelta( vJpWorldPos, uMotionTime );
  float jpMdFlickerMul = 1.0 + jpMdFlickerDelta;
  vec3 jpMdBounceTint = mix( vec3( 1.0, 0.56, 0.21 ), vec3( 1.0, 0.44, 0.14 ), uMatsuriBoost * 0.45 );
  vec3 jpMdBounceAlbedo = max( diffuseColor.rgb, vec3( 0.065, 0.056, 0.048 ) );
  reflectedLight.indirectDiffuse += jpMdBounceAlbedo * jpMdBounceTint * jpMdBounce
                                  * uLanternBounceStrength * jpMdLanternMod
                                  * mix( 1.0, jpAo, 0.30 ) * jpMdFlickerDelta;

  float jpMdKissGate = step( 0.05, uSurfaceFlags.x ) * step( 0.008, jpMdBounce );
  float jpMdKissGrazing = pow( max( 1.0 - jpNdotV, 0.0001 ), 2.2 );
  float jpMdKissUp = smoothstep( 0.05, 0.75, jpWorldN.y );
  float jpMdWarmKissDelta = jpMdBounce * jpMdLanternMod * uSurfaceFlags.x
                          * ( 0.16 + 0.84 * jpMdKissGrazing )
                          * ( 0.35 + 0.65 * jpMdKissUp )
                          * ( 1.0 - jpSnowMask * 0.8 )
                          * jpMdKissGate * jpMdFlickerDelta;
  reflectedLight.indirectSpecular += vec3( 1.0, 0.62, 0.24 ) * jpMdWarmKissDelta * 0.68;

  // B) Velvet Kyoto Moss Micro-Stipple & Retro-Reflective Grazing Velvet Sheen
  float mossMask = jpMdMossMask( vJpWorldPos, jpWorldN, diffuseColor.rgb, uSurfaceFlags, jpSnowMask );
  vec3 jpMdMossInfo = jpMdMossTuftAndVelvet( vJpWorldPos, jpWorldN, jpNdotV, jpMdCamDist );
  vec3 jpMdMossTint = mix( vec3( 0.90, 0.95, 0.92 ), vec3( 1.08, 1.10, 0.95 ), jpMdMossInfo.y );
  vec3 jpMdMossDiffMod = mix( vec3( 1.0 ), jpMdMossTint * jpMdMossInfo.x, mossMask );
  reflectedLight.directDiffuse *= jpMdMossDiffMod;
  reflectedLight.indirectDiffuse *= jpMdMossDiffMod;

  vec3 jpMdVelvetBase = mix(
    vec3( 0.11, 0.23, 0.17 ) * ( 0.45 + 0.55 * jpMdSkyVis ),
    vec3( 0.26, 0.40, 0.17 ),
    uDayFactor
  );
  vec3 jpMdVelvetCol = jpMdVelvetBase
                     + vec3( 0.32, 0.21, 0.07 ) * jpMdBounce * jpMdLanternMod * jpMdFlickerMul;
  reflectedLight.indirectDiffuse += jpMdVelvetCol * jpMdMossInfo.z * mossMask
                                  * mix( 0.30, 1.0, jpAo ) * 0.28;

  // Shared Koi Pond & Yuzu Onsen waterline proximity bands
  vec4 jpMdWaterBands = jpMdWaterlineBands( vJpWorldPos );

  // C) Wet Granite Micro-Sparkle & Damp Stone Sheen (boosted near lantern pools & waterlines)
  float jpMdStoneMaskVal = jpMdStoneMask( diffuseColor.rgb, uSurfaceFlags, mossMask, jpSnowMask );
  vec3 jpMdStoneResp = jpMdWetGraniteResponse( vJpWorldPos, jpWorldN, jpViewDirW, uDayFactor, jpMdCamDist );
  float jpMdLanternWet = smoothstep( 0.02, 0.34, jpMdBounce ) * jpMdLanternMod * jpMdFlickerMul;
  float jpMdWaterWet = jpMdWaterBands.z;
  float jpMdStoneWetness = clamp(
    0.22 * ( 1.0 - 0.55 * uDayFactor ) + jpMdLanternWet * 0.68 + jpMdWaterWet * 0.88,
    0.0,
    1.25
  );
  float jpMdStoneDiffMul = mix(
    1.0,
    jpMdStoneResp.x * ( 1.0 - jpMdWaterWet * 0.16 ),
    jpMdStoneMaskVal
  );
  reflectedLight.directDiffuse *= jpMdStoneDiffMul;
  reflectedLight.indirectDiffuse *= jpMdStoneDiffMul;

  float jpMdWarmMix = clamp( jpMdLanternWet * 0.85, 0.0, 0.85 );
  vec3 jpMdSheenTint = mix(
    mix( uRimColor * 0.95, vec3( 0.96, 0.97, 1.0 ), uDayFactor ),
    vec3( 1.0, 0.68, 0.30 ),
    jpMdWarmMix
  );
  float jpMdStoneSpecEnergy = ( jpMdStoneResp.y * 0.14 + jpMdStoneResp.z * 0.42 )
                            * jpMdStoneWetness * jpMdStoneMaskVal * mix( 0.40, 1.0, jpAo );
  reflectedLight.indirectSpecular += jpMdSheenTint * jpMdStoneSpecEnergy;

  // D) Waterline Golden Caustic Shimmer (within 0.45m above Koi Pond & Onsen waterlines)
  float jpMdWallCatch = ( 1.0 - smoothstep( 0.56, 0.94, jpWorldN.y ) ) * ( 1.0 - mossMask * 0.86 );
  float jpMdCausticDistFade = 1.0 - smoothstep( 18.0, 34.0, jpMdCamDist );
  float jpMdCausticWeb = jpMdCausticFiligree( vJpWorldPos, uMotionTime );

  vec3 jpMdKoiCausticCol = mix(
    vec3( 1.0, 0.65, 0.23 )
      * ( 0.42 + 0.58 * uLanternDrive )
      * ( 1.0 + 0.26 * uMatsuriBoost )
      * ( 0.68 + 0.55 * smoothstep( 0.01, 0.28, jpMdBounce ) )
      * jpMdFlickerMul,
    vec3( 1.0, 0.88, 0.58 ) * 0.92,
    uDayFactor
  );
  vec3 jpMdOnsenCausticCol = mix(
    mix( vec3( 1.0, 0.66, 0.26 ), vec3( 0.52, 0.88, 0.80 ), 0.24 )
      * ( 0.48 + 0.52 * uLanternDrive )
      * jpMdFlickerMul,
    vec3( 0.92, 0.94, 0.78 ) * 0.88,
    uDayFactor
  );
  vec3 jpMdCausticLight = ( jpMdKoiCausticCol * jpMdWaterBands.x
                          + jpMdOnsenCausticCol * jpMdWaterBands.y )
                        * jpMdCausticWeb * jpMdWallCatch * jpMdCausticDistFade
                        * ( 1.0 - jpSnowMask * 0.85 );
  vec3 jpMdCausticAlbedo = max( diffuseColor.rgb, vec3( 0.20, 0.18, 0.16 ) );
  reflectedLight.indirectDiffuse += jpMdCausticAlbedo * jpMdCausticLight * 0.52;
  reflectedLight.indirectSpecular += jpMdCausticLight * 0.14 * mix( 0.35, 1.0, uSurfaceFlags.x );

  // Preserve strict non-negative PBR radiance after signed flame-breath delta
  reflectedLight.indirectDiffuse = max( reflectedLight.indirectDiffuse, vec3( 0.0 ) );
  reflectedLight.indirectSpecular = max( reflectedLight.indirectSpecular, vec3( 0.0 ) );
}
`;

export interface JapanMicroDetailFeatureSpec {
  readonly id:
    | 'velvet_kyoto_moss'
    | 'wet_granite_sparkle'
    | 'lantern_flame_breath'
    | 'waterline_golden_caustics';
  readonly title: string;
  readonly glslHelpers: readonly string[];
  readonly description: string;
}

export interface JapanMicroDetailSummary {
  readonly programCacheKey: typeof JAPAN_MICRO_DETAIL_CONFIG.programCacheKey;
  readonly extraTextures: 0;
  readonly extraShaderPrograms: 0;
  readonly extraUniforms: 0;
  readonly anchors: typeof JAPAN_MICRO_DETAIL_ANCHORS;
  readonly requiredUniforms: readonly string[];
  readonly requiredVaryings: readonly string[];
  readonly requiredLocals: readonly string[];
  readonly koiPondBounds: typeof JAPAN_MICRO_DETAIL_CONFIG.koiPond;
  readonly onsenBounds: typeof JAPAN_MICRO_DETAIL_CONFIG.onsen;
  readonly features: readonly JapanMicroDetailFeatureSpec[];
  readonly helperCharCount: number;
  readonly snippetCharCount: number;
  readonly summary: string;
}

const JAPAN_MICRO_DETAIL_FEATURES: readonly JapanMicroDetailFeatureSpec[] = [
  {
    id: 'velvet_kyoto_moss',
    title: 'Velvet Kyoto Moss Micro-Stipple',
    glslHelpers: ['jpMdMossMask', 'jpMdMossTuftAndVelvet'],
    description:
      'Dual-frequency rotated moss cushion & micro-stipple shading plus soft retro-reflective grazing velvet sheen on moss ground/mounds (snow-attenuated).',
  },
  {
    id: 'wet_granite_sparkle',
    title: 'Wet Granite Micro-Sparkle & Damp Stone Sheen',
    glslHelpers: ['jpMdStoneMask', 'jpMdWetGraniteResponse', 'jpMdWaterlineBands'],
    description:
      'Micro-pitted granite chisel relief, damp glossy film & view-coupled quartz/mica sparkle on stepping stones and basalt boulders boosted near lantern pools and pond/onsen waterlines.',
  },
  {
    id: 'lantern_flame_breath',
    title: 'Dynamic Gentle Candle/Lantern Flicker (+/-6%)',
    glslHelpers: ['jpMdLanternFlickerDelta', 'jpMdLanternFlicker'],
    description:
      'Low-amplitude +/-6% multi-sine flame-breath modulation using C1-smooth spatially hashed phase cells so adjacent lanterns breathe asynchronously on Cycles UV2 Channel B warm GI while keeping the Jihanki showcase steady.',
  },
  {
    id: 'waterline_golden_caustics',
    title: 'Waterline Golden Caustic Shimmer',
    glslHelpers: ['jpMdWaterlineBands', 'jpMdCausticFiligree'],
    description:
      'Projected animated 3-way ridge-interference caustic filigree crawling softly up stone pond walls, boulders & bridge abutments within 0.45m above Koi Pond (X[7.5..16.8], Z[0.2..10.5], Y=-0.16) and Onsen ((-12.6,-10.8), R=3.2m, Y=+0.22).',
  },
];

const REQUIRED_UNIFORMS: readonly string[] = [
  'uMotionTime',
  'uDayFactor',
  'uLanternDrive',
  'uMatsuriBoost',
  'uLanternBounceStrength',
  'uRimColor',
  'uSurfaceFlags',
  'cameraPosition',
];

const REQUIRED_VARYINGS: readonly string[] = ['vJpWorldPos'];

const REQUIRED_LOCALS: readonly string[] = [
  'diffuseColor',
  'reflectedLight',
  'jpLm',
  'jpHasValidLm',
  'jpWorldN',
  'jpSnowMask',
  'jpViewDirW',
  'jpNdotV',
  'jpAo',
];

/**
 * Builds a structured integration & diagnostics summary for `d30-ts-integrator`
 * and runtime telemetry describing the zero-overhead micro-detail shader pass.
 */
export function buildJapanMicroDetailSummary(): JapanMicroDetailSummary {
  const helperCharCount = JAPAN_MICRO_DETAIL_GLSL_HELPERS.length;
  const snippetCharCount = JAPAN_MICRO_DETAIL_FRAGMENT_SNIPPET.length;
  const summary =
    `[${JAPAN_MICRO_DETAIL_CONFIG.programCacheKey}] +0 textures, +0 WebGL programs, +0 uniforms | ` +
    `${JAPAN_MICRO_DETAIL_FEATURES.length} procedural micro-detail passes ` +
    `(moss stipple/velvet, wet granite sparkle, +/-${Math.round(JAPAN_MICRO_DETAIL_CONFIG.flickerAmplitude * 100)}% async lantern breath, ` +
    `${JAPAN_MICRO_DETAIL_CONFIG.waterlineCausticHeightM.toFixed(2)}m Koi Pond & Onsen waterline caustics) | ` +
    `anchors: ${JAPAN_MICRO_DETAIL_ANCHORS.helpersAnchor} + ${JAPAN_MICRO_DETAIL_ANCHORS.fragmentAnchor}`;

  return {
    programCacheKey: JAPAN_MICRO_DETAIL_CONFIG.programCacheKey,
    extraTextures: JAPAN_MICRO_DETAIL_CONFIG.extraTextures,
    extraShaderPrograms: JAPAN_MICRO_DETAIL_CONFIG.extraShaderPrograms,
    extraUniforms: JAPAN_MICRO_DETAIL_CONFIG.extraUniforms,
    anchors: JAPAN_MICRO_DETAIL_ANCHORS,
    requiredUniforms: REQUIRED_UNIFORMS,
    requiredVaryings: REQUIRED_VARYINGS,
    requiredLocals: REQUIRED_LOCALS,
    koiPondBounds: JAPAN_MICRO_DETAIL_CONFIG.koiPond,
    onsenBounds: JAPAN_MICRO_DETAIL_CONFIG.onsen,
    features: JAPAN_MICRO_DETAIL_FEATURES,
    helperCharCount,
    snippetCharCount,
    summary,
  };
}
