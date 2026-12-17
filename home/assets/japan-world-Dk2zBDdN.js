import{At as e,Bn as t,C as n,Et as r,Gn as i,In as a,Kn as o,Mt as s,Nn as c,St as l,U as u,Ut as d,W as f,bt as p,c as m,d as h,dt as g,j as _,l as v,m as y,mt as b,nt as x,o as S,or as C,p as w,rt as T,sr as E,ut as D,yt as O}from"./vendor-three-core-DbnElnNO.js";import{i as k,r as ee}from"./vendor-three-Dz3UNlL_.js";import{a as te,d as ne,h as A,m as re,n as ie,p as j,s as ae}from"./cabin-shaders-DZlstEpH.js";var M=`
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
`,N=`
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
`,oe=14,P=10,se=10,ce=10,le=12,ue=8,de=12,fe=3.8,pe=16,me=12,he=8,ge=8,F=12,I=8,_e={desktop:{fireflies:52,incense:36,waterRipples:40,inariBurst:de,total:140},mobile:{fireflies:24,incense:20,waterRipples:20,inariBurst:de,total:76}},L=[12.2,1.35,-12],ve=[-11.8,.45,10.6],ye=[12.2,2.02,-12.12],be=-.14,xe=.24,R=[11.8,be,4.8],Se=[12.45,be,5.75],z=[-13.24,xe,-11.38],Ce=[-12.6,xe,-10.8];function we(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function Te(e,t,n){if(t===e)return n<e?0:1;let r=we((n-e)/(t-e));return r*r*(3-2*r)}function Ee(e){return Number.isFinite(e)?(e%4+4)%4:2}function De(e,t,n=.22,r=.98){let i=Math.abs(e-t);i>2&&(i=4-i);let a=we((i-n)/(r-n));return 1-a*a*(3-2*a)}function Oe(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var ke=`
attribute float aKind;    // 0.0 = fireflies/motes, 1.0 = incense wisps, 2.0 = water-ripple sparkles, 3.0 = Inari Suzu golden firefly burst
attribute vec4 aMotion;   // kind0: [rx, ry, rz, speed], kind1: [lifeOff, riseSpeed, riseH, curlAmp], kind2: [angle, maxR, cycleSpeed, phase], kind3: [angle, maxR, riseH, swirlSpeed]
attribute vec4 aStyle;    // kind0: [phase, pulseFreq, sizePx, warmth], kind1: [seed, curlFreq, sizePx, shrineId], kind2: [seed, shimmerFreq, sizePx, waterSite], kind3: [seed, pulseFreq, sizePx, warmth]

uniform float uTime;
uniform float uDayFactor;
uniform float uFireflySeason;
uniform float uFireflyEmergence;
uniform float uIncenseSeason;
uniform float uRippleSeason;
uniform float uKoiRippleBoost;
uniform float uInariBurstAge;
uniform float uInariBurstSeed;
uniform float uReducedMotion;
uniform float uPixelRatio;
uniform float uMobileSoften;

varying float vKind;
varying float vAlpha;
varying float vLife;
varying float vSeed;
varying float vTint;

void main() {
  vKind = aKind;
  vSeed = aStyle.x;
  vTint = aStyle.w;
  vLife = 0.5;
  vAlpha = 0.0;

  float calm = mix(1.0, 0.22, uReducedMotion);
  vec3 worldPos = position;
  float pointSizePx = aStyle.z;

  if (aKind < 0.5) {
    // -----------------------------------------------------------------------
    // Layer 0: Shimmering Fireflies & Golden Sanctuary Motes (Bamboo & Koi)
    // -----------------------------------------------------------------------
    float wt = uTime * aMotion.w + aStyle.x;
    // Smooth 3D Lissajous + curl-like organic wandering drift
    vec3 drift = vec3(
      sin(wt) * aMotion.x + cos(wt * 0.53 - aStyle.x * 1.4) * aMotion.x * 0.42,
      sin(wt * 1.31 + aStyle.x * 1.9) * aMotion.y + cos(wt * 0.67 + aStyle.w * 4.0) * 0.11,
      cos(wt * 0.87 + aStyle.x * 0.8) * aMotion.z + sin(wt * 0.49 + 2.1) * aMotion.z * 0.38
    ) * calm;

    worldPos = position + drift;
    worldPos.y = max(worldPos.y, 0.16);

    // Gentle bioluminescent breathing pulse (softened steady glow in reducedMotion)
    float breathA = 0.5 + 0.5 * sin(uTime * aStyle.y + aStyle.x * 3.17);
    float breathB = 0.5 + 0.5 * cos(uTime * (aStyle.y * 0.47) - aStyle.x * 1.93);
    float pulse = mix((breathA * breathA) * (0.65 + 0.35 * breathB), 0.58, uReducedMotion * 0.82);

    // Vivid at twilight/midnight (uFireflyEmergence -> 1.0), shifting into delicate sunlit forest motes in daylight
    float nightPresence = mix(0.20, 1.0, clamp(uFireflyEmergence, 0.0, 1.0));
    float vis = (0.14 + 0.86 * pulse) * nightPresence * uFireflySeason * uMobileSoften;
    vAlpha = vis;
    vLife = pulse;
    pointSizePx = aStyle.z * (0.76 + 0.36 * pulse);
  } else if (aKind < 1.5) {
    // -----------------------------------------------------------------------
    // Layer 1: Rising Slender Shrine & Jizo Incense Wisps
    // -----------------------------------------------------------------------
    float life = fract(uTime * aMotion.y + aMotion.x);
    vLife = life;

    float riseY = pow(max(life, 0.0001), 0.86) * aMotion.z;
    float curlPhase = life * 6.8 - uTime * aStyle.y * calm + aStyle.x * 6.2831853;
    float expand = pow(max(life, 0.0001), 1.18);
    float curlAmp = (0.012 + aMotion.w * expand) * calm;
    // Delicate helical S-curl with whisper-soft evening mountain breeze drift
    vec3 wispOffset = vec3(
      sin(curlPhase) * curlAmp + expand * 0.065 * calm,
      riseY,
      cos(curlPhase * 0.84 + 1.15) * curlAmp * 0.82 - expand * 0.038 * calm
    );
    worldPos = position + wispOffset;

    float lifeEnv = smoothstep(0.0, 0.13, life) * pow(max(1.0 - smoothstep(0.28, 1.0, life), 0.0001), 1.42);
    float breathe = 0.88 + 0.12 * sin(uTime * 0.9 + aStyle.x * 5.0);
    // Softly visible day & night across all seasons
    float dayAdapt = mix(1.0, 0.78, uDayFactor);
    vAlpha = lifeEnv * breathe * dayAdapt * uIncenseSeason * uMobileSoften;
    pointSizePx = aStyle.z * (0.58 + 0.82 * pow(max(life, 0.0001), 0.65));
  } else if (aKind < 2.5) {
    // -----------------------------------------------------------------------
    // Layer 2: Concentric Soft Water-Ripple Sparkles (Koi Pond & Onsen Spout)
    // -----------------------------------------------------------------------
    float isKoiSite = 1.0 - step(0.5, aStyle.w);
    float koiBoost = mix(1.0, clamp(uKoiRippleBoost, 1.0, 2.2), isKoiSite);
    float cycle = fract(uTime * aMotion.z * (1.0 + (koiBoost - 1.0) * 0.35) + aMotion.w);
    vLife = cycle;

    // Smooth concentric radial expansion + subtle capillary tangential shimmer
    float ringR = (0.06 + pow(max(cycle, 0.0001), 0.78) * aMotion.y * (1.0 + (koiBoost - 1.0) * 0.22));
    float ang = aMotion.x + sin(uTime * 0.55 + aStyle.x * 6.2831853) * 0.14 * calm;
    float wobble = sin(uTime * 1.4 + aStyle.x * 9.0) * 0.025 * calm;
    float hoverBob = sin(cycle * 3.14159265) * 0.008;

    worldPos = vec3(
      position.x + cos(ang) * (ringR + wobble),
      position.y + hoverBob,
      position.z + sin(ang) * (ringR - wobble * 0.8)
    );

    float ringEnv = smoothstep(0.0, 0.16, cycle) * pow(max(1.0 - smoothstep(0.30, 1.0, cycle), 0.0001), 1.25);
    float rawTwinkle = 0.5 + 0.5 * sin(uTime * aStyle.y + aStyle.x * 11.3);
    float twinkle = 0.55 + 0.45 * pow(max(rawTwinkle, 0.0001), 1.8);
    twinkle = mix(twinkle, 0.75, uReducedMotion * 0.75);
    // Shimmers gracefully both day (sunlit caustics) & night (lantern/moon glints)
    float dayLevel = mix(0.92, 1.0, uDayFactor);
    vAlpha = ringEnv * twinkle * dayLevel * uRippleSeason * koiBoost * uMobileSoften;
    pointSizePx = aStyle.z * (0.68 + 0.62 * cycle) * (1.0 + (koiBoost - 1.0) * 0.16);
  } else {
    // -----------------------------------------------------------------------
    // Layer 3: 12-Firefly Golden Burst around Inari Shrine Brass Suzu Bell
    // -----------------------------------------------------------------------
    if (uInariBurstAge < 0.0 || uInariBurstAge >= 3.8) {
      vAlpha = 0.0;
    } else {
      float u = clamp(uInariBurstAge / 3.8, 0.0, 1.0);
      float easeOut = 1.0 - pow(max(1.0 - u, 0.0001), 2.6);
      float burstCalm = mix(1.0, 0.35, uReducedMotion);
      float angle = aMotion.x + uInariBurstSeed + u * aMotion.w * burstCalm;
      float rad = 0.08 + easeOut * aMotion.y * burstCalm;
      float lift = (0.06 + pow(max(u, 0.0001), 0.76) * aMotion.z) * (0.55 + 0.45 * burstCalm)
                 + sin(u * 9.4247 + aStyle.x * 6.2831853) * 0.08 * burstCalm;

      worldPos = vec3(
        position.x + cos(angle) * rad,
        max(0.85, position.y + lift),
        position.z + sin(angle) * rad
      );

      float env = smoothstep(0.0, 0.08, u) * pow(max(1.0 - smoothstep(0.28, 1.0, u), 0.0001), 1.35);
      float sparkle = 0.58 + 0.42 * sin(uInariBurstAge * aStyle.y + aStyle.x * 12.566);
      float dayVis = mix(1.0, 0.64, uDayFactor);
      vAlpha = env * sparkle * dayVis * uMobileSoften;
      vLife = u;
      pointSizePx = aStyle.z * (0.82 + 0.52 * (1.0 - u * 0.45) * sparkle);
    }
  }

  if (vAlpha <= 0.003) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    return;
  }

  vec4 mvPos = modelViewMatrix * vec4(worldPos, 1.0);
  float dist = max(1.4, -mvPos.z);
  float distScale = clamp(14.0 / dist, 0.34, 2.35);

  float maxPx = aKind < 0.5 ? 22.0 : (aKind < 1.5 ? 36.0 : (aKind < 2.5 ? 28.0 : 26.0));
  gl_PointSize = clamp(pointSizePx * distScale * uPixelRatio, 2.0, maxPx * uPixelRatio);
  gl_Position = projectionMatrix * mvPos;
}
`,Ae=`
uniform float uTime;
uniform float uDayFactor;
uniform float uAutumnWeight;
uniform float uWinterWeight;

varying float vKind;
varying float vAlpha;
varying float vLife;
varying float vSeed;
varying float vTint;

void main() {
  if (vAlpha <= 0.003) discard;

  vec2 p = gl_PointCoord - vec2(0.5);
  float r2 = dot(p, p);
  if (r2 >= 0.25) discard;

  vec3 col = vec3(0.0);
  float alpha = 0.0;

  if (vKind < 0.5) {
    // -----------------------------------------------------------------------
    // Layer 0: Pinpoint Bioluminescent Firefly / Sunlit Forest Mote
    // -----------------------------------------------------------------------
    float core = exp(-r2 * 36.0);
    float aura = exp(-r2 * 7.8) * 0.52;
    float feather = 1.0 - smoothstep(0.03, 0.25, r2);
    float shape = (core + aura) * feather;

    // Warm chartreuse-gold <-> honey-amber bioluminescence (subtle HDR core for Desktop bloom)
    vec3 chartreuse = vec3(1.24, 1.48, 0.42);
    vec3 honeyGold = vec3(1.52, 1.04, 0.34);
    vec3 nightCol = mix(chartreuse, honeyGold, clamp(vTint + uAutumnWeight * 0.35, 0.0, 1.0));
    vec3 winterFrostGold = vec3(1.06, 1.12, 1.24);
    nightCol = mix(nightCol, winterFrostGold, uWinterWeight * 0.42);

    vec3 dayPollen = vec3(1.12, 1.04, 0.72);
    col = mix(nightCol, dayPollen, uDayFactor * 0.72);
    alpha = clamp(shape * vAlpha * 0.88, 0.0, 0.92);
  } else if (vKind < 1.5) {
    // -----------------------------------------------------------------------
    // Layer 1: Slender Sinuous Curling Temple Incense Wisp Filament
    // -----------------------------------------------------------------------
    // Carve an S-curving narrow tendril across gl_PointCoord (never a chunky round dot!)
    float sway = sin(p.y * 10.5 + vSeed * 6.2831853 - uTime * 1.65) * (0.045 + 0.095 * vLife);
    float dx = p.x + sway;
    float tightLat = mix(42.0, 11.0, vLife);
    float filament = exp(-dx * dx * tightLat) * exp(-p.y * p.y * 7.8);
    float veil = exp(-r2 * 9.5) * 0.24 * smoothstep(0.18, 0.85, vLife);
    float feather = 1.0 - smoothstep(0.04, 0.25, r2);
    float shape = (filament * 0.92 + veil) * feather;

    // Tiny warm ember blush right at burner tip -> translucent sandalwood pearl-silver smoke
    float emberBase = 1.0 - smoothstep(0.0, 0.20, vLife);
    vec3 emberGlow = vec3(1.05, 0.56, 0.24);
    vec3 nightSmoke = mix(vec3(0.66, 0.72, 0.82), vec3(0.84, 0.78, 0.72), vTint * 0.45);
    vec3 daySmoke = vec3(0.86, 0.84, 0.80);
    vec3 smokeCol = mix(nightSmoke, daySmoke, uDayFactor);

    col = mix(smokeCol, emberGlow, emberBase * 0.55);
    alpha = clamp(shape * vAlpha * 0.44, 0.0, 0.46);
  } else if (vKind < 2.5) {
    // -----------------------------------------------------------------------
    // Layer 2: Concentric Soft Water-Ripple Glint & Micro-Caustic Star
    // -----------------------------------------------------------------------
    // Foreshortened horizontal ripple disc + delicate concentric ring crest + diamond glint
    vec2 q = vec2(p.x * 0.74, p.y * 1.48);
    float qr = length(q);
    float targetR = mix(0.07, 0.30, vLife);
    float dRing = qr - targetR;
    float ringBand = exp(-dRing * dRing * 62.0) * 0.65;
    float diamond = exp(-abs(p.x) * 15.0 - abs(p.y) * 22.0) * 0.85;
    float centerGlow = exp(-dot(q, q) * 20.0) * 0.42;
    float feather = 1.0 - smoothstep(0.03, 0.25, r2);
    float shape = (ringBand + diamond + centerGlow) * feather;

    float isOnsen = step(0.5, vTint);
    // Night: warm lantern gold + moonlit jade on Koi Pond; mineral turquoise + warm lantern shimmer on Onsen
    vec3 koiNight = mix(vec3(1.24, 0.86, 0.38), vec3(0.56, 0.88, 1.06), fract(vSeed * 3.7));
    vec3 onsenNight = mix(vec3(0.56, 1.04, 0.98), vec3(1.18, 0.82, 0.44), fract(vSeed * 5.3));
    vec3 nightWater = mix(koiNight, onsenNight, isOnsen);

    // Day: crisp sunlit diamond-pearl & sky-silver surface glints
    vec3 dayWater = mix(vec3(1.08, 1.12, 1.04), vec3(0.86, 1.08, 1.14), isOnsen * 0.55);
    col = mix(nightWater, dayWater, uDayFactor);
    col = mix(col, vec3(0.92, 1.02, 1.15), uWinterWeight * 0.25);

    alpha = clamp(shape * vAlpha * 0.56, 0.0, 0.62);
  } else {
    // -----------------------------------------------------------------------
    // Layer 3: Inari Shrine Suzu Bell 12-Firefly Sacred Golden Burst
    // -----------------------------------------------------------------------
    float core = exp(-r2 * 34.0);
    float aura = exp(-r2 * 7.2) * 0.58;
    float feather = 1.0 - smoothstep(0.03, 0.25, r2);
    float shape = (core + aura) * feather;

    vec3 sacredGold = vec3(1.62, 1.24, 0.44);
    vec3 vermilionAmber = vec3(1.48, 0.86, 0.30);
    col = mix(sacredGold, vermilionAmber, clamp(vTint, 0.0, 1.0));
    alpha = clamp(shape * vAlpha * 0.94, 0.0, 0.95);
  }

  if (alpha <= 0.002) discard;

  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}
`;function B(e,t,n,r,i,a,o,s,c,l,u,d,f){let p=e.index,m=p*3,h=p*4;e.positions[m]=t,e.positions[m+1]=n,e.positions[m+2]=r,e.kinds[p]=i,e.motions[h]=a,e.motions[h+1]=o,e.motions[h+2]=s,e.motions[h+3]=c,e.styles[h]=l,e.styles[h+1]=u,e.styles[h+2]=d,e.styles[h+3]=f,e.index=p+1}function je(e,t,n,r){for(let r=0;r<n;r++){let i=(r+t()*.85)/n,a=r%3,o=a===0?-15+t()*2.3:a===1?-10.9+t()*1.65:-12.6+t()*1.9,s=-5.2+i*9.6+(t()-.5)*.7;B(e,o,.52+t()*2.45,s,0,.24+t()*.42,.14+t()*.28,.26+t()*.46,.26+t()*.34,t()*Math.PI*2,.85+t()*1.25,9+t()*5,t()*.75)}for(let n=0;n<r;n++){let i=n/r*Math.PI*2+(t()-.5)*.5,a=.55+Math.sqrt(t())*2.35,o=Math.max(9.1,Math.min(14.8,11.9+Math.cos(i)*a*.95)),s=Math.max(1.5,Math.min(8.2,4.85+Math.sin(i)*a*1.15));B(e,o,.24+t()*1.75,s,0,.22+t()*.38,.12+t()*.24,.22+t()*.4,.28+t()*.36,t()*Math.PI*2,.92+t()*1.35,8.5+t()*5.2,.25+t()*.75)}}function Me(e,t,n,r,i){for(let r=0;r<n;r++){let a=r%3,o=(a-1)*.032+(t()-.5)*.012,s=(a===1?.015:-.012)+(t()-.5)*.012,c=(r+i+t()*.32)/n%1,l=.2+t()*.06,u=.96+t()*.26,d=.065+t()*.045,f=t(),p=1.15+t()*.55,m=12.5+t()*5.5;B(e,L[0]+o,L[1],L[2]+s,1,c,l,u,d,f,p,m,0)}for(let n=0;n<r;n++){let a=n%3,o=(a-1)*.028+(t()-.5)*.01,s=(a===1?-.014:.012)+(t()-.5)*.01,c=(n+i+t()*.32)/r%1,l=.22+t()*.06,u=.78+t()*.22,d=.055+t()*.04,f=t(),p=1.25+t()*.55,m=11.5+t()*5;B(e,ve[0]+o,ve[1],ve[2]+s,1,c,l,u,d,f,p,m,1)}}function V(e,t,n,r,i){for(let r=0;r<n;r++){let a=r%3==2,o=a?Se:R,s=r/n*Math.PI*2+(t()-.5)*.35,c=a?.85+t()*.55:.95+t()*.85,l=.22+t()*.12,u=(r*.37+i+t()*.25)%1,d=t(),f=2.2+t()*1.8,p=10.5+t()*5.5,m=t()*.45;B(e,o[0],o[1],o[2],2,s,c,l,u,d,f,p,m)}for(let n=0;n<r;n++){let a=n%8<5,o=a?z:Ce,s=n/r*Math.PI*2+(t()-.5)*.42,c=a?.42+t()*.42:.75+t()*.65,l=a?.34+t()*.14:.24+t()*.1,u=(n*.41+i+t()*.22)%1,d=t(),f=2.6+t()*1.9,p=a?9.5+t()*4.8:11+t()*5.2,m=.55+t()*.45;B(e,o[0],o[1],o[2],2,s,c,l,u,d,f,p,m)}}function Ne(e,t,n){for(let r=0;r<n;r++){let i=r/n*Math.PI*2+(t()-.5)*.34,a=1.05+t()*1.15,o=.85+t()*1.15,s=(r%2==0?1:-1)*(1.8+t()*1.6),c=t(),l=5.2+t()*4.4,u=11.5+t()*5.8,d=t()*.78;B(e,ye[0]+(t()-.5)*.16,ye[1]+(t()-.5)*.14,ye[2]+(t()-.5)*.16,3,i,a,o,s,c,l,u,d)}}function Pe(e){let n=Oe(913579),r=new Float32Array(420),i=new Float32Array(140),a=new Float32Array(560),o=new Float32Array(560),s={index:0,positions:r,kinds:i,motions:a,styles:o};je(s,n,oe,P),Me(s,n,se,ce,0),V(s,n,le,ue,0),Ne(s,n,de),je(s,n,pe,me),Me(s,n,he,ge,.5),V(s,n,F,I,.5);let c=new v;return c.setAttribute(`position`,new m(r,3)),c.setAttribute(`aKind`,new m(i,1)),c.setAttribute(`aMotion`,new m(a,4)),c.setAttribute(`aStyle`,new m(o,4)),c.setDrawRange(0,e?76:140),c.boundingSphere=new t(new C(0,1.5,0),24),c}function Fe(e,t){let n=t?.mountOnMobile??!1,r=e,i=!1,o=null,c=!e||n,l=Pe(e),u={uTime:{value:0},uDayFactor:{value:0},uFireflySeason:{value:1},uFireflyEmergence:{value:1},uIncenseSeason:{value:1},uRippleSeason:{value:1},uKoiRippleBoost:{value:1},uInariBurstAge:{value:-1},uInariBurstSeed:{value:0},uAutumnWeight:{value:0},uWinterWeight:{value:0},uReducedMotion:{value:0},uPixelRatio:{value:typeof window<`u`?Math.min(window.devicePixelRatio||1,1.5):1},uMobileSoften:{value:e?.88:1}},d=new a({name:`Mat_JP_Micro_Vfx_Points`,uniforms:u,vertexShader:ke,fragmentShader:Ae,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,toneMapped:!1}),f=new s(l,d);f.name=`Japan_Micro_Vfx`,f.castShadow=!1,f.receiveShadow=!1,f.frustumCulled=!1,f.renderOrder=13,f.visible=c;let p=!1,m=0,h=0,g=e,_=-1,v=0,y=()=>{_=0,v=(v+1.37)%(Math.PI*2),u.uInariBurstAge.value=0,u.uInariBurstSeed.value=v},b=()=>{let e=!r||n;o&&(e&&f.parent!==o?o.add(f):!e&&f.parent===o&&o.remove(f)),f.visible=e&&!(r&&i)};return{points:f,geometry:l,material:d,uniforms:u,mountOnMobile:n,shouldMountInitially:c,desktopVertexCount:140,mobileVertexCount:76,layerCounts:_e,attachTo:e=>(o=e,b(),f.parent===e),setMobileMode:(e,t=!1)=>{r=e,i=t,g!==e&&(g=e,l.setDrawRange(0,e?76:140),u.uMobileSoften.value=e?.88:1),b()},triggerInariFireflyBurst:y,update:(e,t,n,r,i)=>{let a=Number.isFinite(e)?e:0,o=r?.18:1,s=0;if(!p)p=!0,m=a,h=a*o;else{let e=a-m;m=a,e>=0&&e<=1?(s=Math.min(e,.1),h+=s*o):h=a*o}_>=0&&(_+=s,_>=fe&&(_=-1));let c=we(t),l=Ee(n),d=De(l,0,.22,.96),f=De(l,1,.25,1.04),g=De(l,2,.25,1.04),y=De(l,3,.22,.96),b=we(.22+.78*Math.max(f,g*.88)+d*.26),x=i?.fireflyIntensity===void 0?1-Te(.08,.35,c):we(i.fireflyIntensity),S=i?.koiRippleBoost!==void 0&&Number.isFinite(i.koiRippleBoost)?Math.max(1,Math.min(2.2,i.koiRippleBoost)):1,C=1+.14*y+.08*g,w=1-.16*y;u.uTime.value=h,u.uDayFactor.value=c,u.uFireflySeason.value=b,u.uFireflyEmergence.value=x,u.uIncenseSeason.value=C,u.uRippleSeason.value=w,u.uKoiRippleBoost.value=S,u.uInariBurstAge.value=_,u.uInariBurstSeed.value=v,u.uAutumnWeight.value=g,u.uWinterWeight.value=y,u.uReducedMotion.value=+!!r,u.uPixelRatio.value=typeof window<`u`?Math.min(window.devicePixelRatio||1,1.5):1},dispose:()=>{f.parent&&f.parent.remove(f),o=null,l.dispose(),d.dispose()}}}var Ie=256,Le=1/1.5,H=484,Re=.8,ze=.94,Be=24,U=26,Ve=32,He=34,Ue=63,We=3,Ge=6,Ke=6,qe=41,W=39,Je=226,Ye=27,Xe=[[0,0,4,4,1,1],[0,1,2,4,3,5],[2,2,3,3,5,5]],Ze=[0,1,2,4,3,5];function G(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function K(e){let t=j.length;return t<=0||!Number.isFinite(e)?0:(Math.trunc(e)%t+t)%t}function q(e,t,n,r,i,a){let o=Math.min(a,r*.5,i*.5);e.beginPath(),e.moveTo(t+o,n),e.lineTo(t+r-o,n),e.quadraticCurveTo(t+r,n,t+r,n+o),e.lineTo(t+r,n+i-o),e.quadraticCurveTo(t+r,n+i,t+r-o,n+i),e.lineTo(t+o,n+i),e.quadraticCurveTo(t,n+i,t,n+i-o),e.lineTo(t,n+o),e.quadraticCurveTo(t,n,t+o,n),e.closePath()}function Qe(e){let t=e.geometry;if(!t)return null;let n=t.getAttribute(`uv`);if(!n||n.count<4)return null;let r=!1,i=!1,a=1/0,o=-1/0,s=1/0,c=-1/0,l=1/0,u=-1/0,d=1/0,f=-1/0;for(let e=0;e<n.count;e+=1){let t=n.getX(e),p=n.getY(e);t<=.52&&p<=.52?(r=!0,t<a&&(a=t),t>o&&(o=t),p<s&&(s=p),p>c&&(c=p)):(i=!0,t<l&&(l=t),t>u&&(u=t),p<d&&(d=p),p>f&&(f=p))}let p=o-a,m=c-s;if(!(r&&p>.1&&m>.1&&o<=.55&&c<=.55))return null;let h=u-l,g=f-d,v=t.clone(),y=new Float32Array(n.count*2);for(let e=0;e<n.count;e+=1){let t=n.getX(e),r=n.getY(e);if(t<=.52&&r<=.52){let n=G((t-a)/p),i=G((r-s)/m);y[e*2]=.004+n*.992,y[e*2+1]=.125+i*.871}else if(i&&h>.05&&g>.005){let n=G((t-l)/h),i=G((r-d)/g);y[e*2]=.02+n*.96,y[e*2+1]=.012+i*.082}else y[e*2]=.5,y[e*2+1]=.05}return v.setAttribute(`uv`,new _(y,2)),e.geometry=v,v}function $e(e,t,n,r){switch(e.fillStyle=`rgba(4, 7, 12, 0.55)`,e.beginPath(),e.ellipse(n,r+.5,9.5,2.2,0,0,Math.PI*2),e.fill(),t.id){case`corn_soup`:{let i=n-9,a=r-24;q(e,i,a,18,24,2.2),e.fillStyle=t.canHex,e.fill(),e.fillStyle=`#bcc7d6`,e.fillRect(i+1,a,16,2.4),e.fillRect(i+1,r-2,16,2),e.fillStyle=t.accentHex,e.fillRect(i,a+3.5,18,6),e.fillStyle=`#f8e69a`,e.beginPath(),e.ellipse(n,a+15.5,4.2,4.8,0,0,Math.PI*2),e.fill(),e.fillStyle=`#5c9142`,e.fillRect(n-4.5,a+18,9,2),e.fillStyle=`rgba(255, 248, 224, 0.28)`,e.fillRect(i+2.5,a+2.5,3,19);break}case`uji_matcha_latte`:{let i=n-8.5,a=r-29;e.fillStyle=`#253b21`,e.fillRect(n-3.5,a,7,3.5),e.fillStyle=`#47703c`,e.beginPath(),e.moveTo(n-4,a+3.5),e.lineTo(n+4,a+3.5),e.lineTo(i+17,a+8.5),e.lineTo(i,a+8.5),e.closePath(),e.fill(),q(e,i,a+7.5,17,21.5,2.2),e.fillStyle=t.canHex,e.fill(),e.fillStyle=t.accentHex,e.fillRect(i+.8,a+12.5,15.4,11),e.fillStyle=`#294224`,e.fillRect(n-1.4,a+14.2,2.8,7.6),e.fillStyle=`#bf3426`,e.fillRect(n+2.8,a+19.6,2.4,2.4),e.fillStyle=`rgba(255, 255, 240, 0.24)`,e.fillRect(i+2.2,a+8.5,2.6,19);break}case`boss_craft_coffee`:{let i=n-9,a=r-23;q(e,i,a,18,23,2),e.fillStyle=t.canHex,e.fill(),e.fillStyle=`#c8d1dc`,e.fillRect(i+1,a,16,2.2),e.fillRect(i+1,r-1.8,16,1.8),e.fillStyle=t.accentHex,e.fillRect(i,a+4.5,18,3.2),e.beginPath(),e.arc(n,a+14.2,4.3,0,Math.PI*2),e.fillStyle=t.accentHex,e.fill(),e.beginPath(),e.arc(n,a+14.2,2.4,0,Math.PI*2),e.fillStyle=`#241812`,e.fill(),e.fillStyle=`rgba(255, 232, 198, 0.22)`,e.fillRect(i+2.2,a+2.5,2.8,18);break}case`ramune`:{let i=n-7.5,a=r-31;e.fillStyle=`#1b72c9`,e.fillRect(n-4.2,a,8.4,3.5),e.fillStyle=t.canHex,e.beginPath(),e.moveTo(n-4.5,a+3.5),e.lineTo(n+4.5,a+3.5),e.lineTo(n+3.2,a+9),e.lineTo(i+15,a+13),e.lineTo(i+15,r-2),e.quadraticCurveTo(i+15,r,i+13,r),e.lineTo(i+2,r),e.quadraticCurveTo(i,r,i,r-2),e.lineTo(i,a+13),e.lineTo(n-3.2,a+9),e.closePath(),e.fill(),e.fillStyle=`#e5f7ff`,e.beginPath(),e.arc(n,a+7.5,2.2,0,Math.PI*2),e.fill(),e.fillStyle=`#edf6fc`,e.fillRect(i+.8,a+15.5,13.4,9.5),e.fillStyle=`#1875d1`,e.fillRect(i+2.2,a+19,10.6,2.5),e.fillStyle=`rgba(235, 250, 255, 0.38)`,e.fillRect(i+2.2,a+12,2.5,16);break}case`hojicha`:{let i=n-8.5,a=r-29;e.fillStyle=`#5c391f`,e.fillRect(n-3.5,a,7,3.4),e.fillStyle=`#7b4f2d`,e.beginPath(),e.moveTo(n-4,a+3.4),e.lineTo(n+4,a+3.4),e.lineTo(i+17,a+8),e.lineTo(i,a+8),e.closePath(),e.fill(),q(e,i,a+7.5,17,21.5,2),e.fillStyle=t.canHex,e.fill(),e.fillStyle=t.accentHex,e.fillRect(i+.8,a+13,15.4,10.5),e.fillStyle=`#4a2c17`,e.fillRect(n-1.5,a+14.8,3,7),e.fillStyle=`rgba(255, 236, 205, 0.25)`,e.fillRect(i+2.2,a+8.5,2.5,19);break}default:{let i=n-8,a=r-29;e.fillStyle=`#df6f8d`,e.fillRect(n-3.4,a,6.8,3.4),e.fillStyle=`#e898ae`,e.beginPath(),e.moveTo(n-3.8,a+3.4),e.lineTo(n+3.8,a+3.4),e.lineTo(i+16,a+9),e.lineTo(i,a+9),e.closePath(),e.fill(),q(e,i,a+8,16,21,2.5),e.fillStyle=t.canHex,e.fill(),e.fillStyle=t.accentHex,e.fillRect(i+.8,a+13.5,14.4,10),e.fillStyle=`#ec6d8e`,e.beginPath(),e.arc(n,a+18.5,3.2,0,Math.PI*2),e.fill(),e.fillStyle=`#6da65a`,e.fillRect(n,a+14.6,2.8,1.8),e.fillStyle=`rgba(255, 245, 250, 0.34)`,e.fillRect(i+2,a+9,2.4,18);break}}}function et(e){let t=0;if(typeof document>`u`||!e)return{update:()=>void 0,selectDrink:e=>{t=K(e)},getActiveDrinkIndex:()=>t,dispose:()=>void 0};let n=document.createElement(`canvas`);n.width=Ie,n.height=Ie;let r=n.getContext(`2d`),i=new h(n);i.name=`JP_Vending_Live_Display`,i.colorSpace=c,i.generateMipmaps=!1,i.minFilter=x,i.magFilter=x,i.wrapS=w,i.wrapT=w,i.flipY=!1,i.needsUpdate=!0;let a=e.material,o=Array.isArray(a)?a[0]:a,s=o instanceof p&&!!o.vertexColors,l=e.geometry,u=Qe(e);if(s&&e.geometry&&!e.geometry.getAttribute(`color`)){u||(u=l.clone(),e.geometry=u);let t=u.getAttribute(`position`),n=u.getAttribute(`uv`),r=t?t.count:n?n.count:0;if(r>0){let e=new Float32Array(r*3);e.fill(1),u.setAttribute(`color`,new _(e,3))}}let d=o instanceof p?o.clone():new p;o instanceof p&&(Object.prototype.hasOwnProperty.call(o,`onBeforeCompile`)&&(d.onBeforeCompile=o.onBeforeCompile),Object.prototype.hasOwnProperty.call(o,`customProgramCacheKey`)&&(d.customProgramCacheKey=o.customProgramCacheKey)),d.name=`Mat_JP_Vending_Display__live`,d.map=i,d.emissiveMap=i,d.color.setHex(0xffffff),d.emissive.setHex(0xffffff),d.roughness=.24,d.metalness=.04,d.vertexColors=s,d.toneMapped=!0,d.emissiveIntensity=.88,d.needsUpdate=!0,e.material=d;let f=r?(()=>{let e=r.createLinearGradient(0,0,0,U);return e.addColorStop(0,`#f0dec0`),e.addColorStop(.55,`#ead1a6`),e.addColorStop(1,`#dfc08e`),e})():null,m=r?(()=>{let e=r.createLinearGradient(0,0,0,42);return e.addColorStop(0,`#44352a`),e.addColorStop(.2,`#22222c`),e.addColorStop(1,`#121824`),e})():null,v=r?(()=>{let e=r.createLinearGradient(0,0,0,42);return e.addColorStop(0,`#364654`),e.addColorStop(.2,`#182434`),e.addColorStop(1,`#101824`),e})():null,y=r?(()=>{let e=r.createLinearGradient(0,Je,0,253);return e.addColorStop(0,`#06080c`),e.addColorStop(.5,`#0b0e14`),e.addColorStop(1,`#07090d`),e})():null,b=new C,S=!1,T=!1,E=0,D=0,O=0,k=0,ee=!1,te=!1,ne=``,A=``,re=180,ie=(e,t,n)=>{let i=Math.round(8+G(t)*7),a=`${e.id}|${i}|${+!!n}`;return a!==ne&&(ne=a,A=n?`▶ 決定！${e.nameZh} ${e.nameEn} ¥${e.priceYen} · ガタン! 取出中   `:`京都嵐山 · 深夜自販機 · ${e.nameZh} ${e.nameEn} ¥${e.priceYen} · ${i}°C 歡迎光臨   `,r&&(r.font=`700 10.5px "Hiragino Sans", "PingFang TC", ui-monospace, monospace`,re=Math.max(96,Math.ceil(r.measureText(A).width)))),{text:A,width:re}},ae=(e,n,i)=>{if(!r||T)return;let a=j[t]??j[0],o=!i&&D>0?Math.sin(G(D/Re)*Math.PI*.5):0,s=i?.85:.62+.38*Math.sin(e*3.1);r.fillStyle=f??`#ead1a6`,r.fillRect(0,0,Ie,U),r.fillStyle=`#9e2b20`,r.fillRect(6,3,244,1.5),r.fillRect(6,21.5,244,1.5),r.textBaseline=`middle`,r.font=`700 8px ui-monospace, SFMono-Regular, monospace`,r.fillStyle=`#733824`,r.textAlign=`left`,r.fillText(`24H`,12,U*.52),r.font=`800 11.5px "Hiragino Sans", "PingFang TC", sans-serif`,r.fillStyle=`#241612`,r.textAlign=`center`,r.fillText(`嵐山 · 深夜自販機`,Ie*.5,U*.54),q(r,230,7.5,11,11,1.5),r.fillStyle=`#a8281d`,r.fill(),r.font=`700 7.5px serif`,r.fillStyle=`#f3e5c8`,r.fillText(`印`,235.5,13.5),r.fillStyle=`#151921`,r.fillRect(0,U,Ie,6),r.fillStyle=`#151a22`,r.fillRect(0,Ve,Ie,224);let c=Ze[t]??0;for(let e=0;e<We;e+=1){let n=He+e*Ue,i=Xe[e];for(let l=0;l<Ge;l+=1){let u=i[l],d=j[u]??a,f=Ke+l*qe,p=f+W*.5,h=d.temp===`hot`,g=u===t,_=e===1&&l===c;if(r.save(),r.translate(f,n),r.fillStyle=(h?m:v)??`#141d2b`,r.fillRect(0,0,W,42),r.restore(),r.fillStyle=h?`rgba(255, 224, 168, 0.55)`:`rgba(216, 238, 255, 0.50)`,r.fillRect(f+2,n+1,35,2),g){let e=_?Math.min(.95,.24*s+.42*o):.14*s+.18*o;if(r.fillStyle=h?`rgba(255, 178, 86, ${e.toFixed(3)})`:`rgba(98, 206, 255, ${e.toFixed(3)})`,r.fillRect(f+1,n+3,37,37),_){let e=Math.min(1,.58+.38*s+.35*o);q(r,f+2,n+3,35,36,4),r.strokeStyle=o>.2?`rgba(255, 232, 166, ${e.toFixed(3)})`:h?`rgba(255, 152, 68, ${e.toFixed(3)})`:`rgba(76, 204, 255, ${e.toFixed(3)})`,r.lineWidth=o>.15?2:1.5,r.stroke()}}$e(r,d,p,n+39),r.fillStyle=`#384354`,r.fillRect(f,n+40,W,2),r.fillStyle=`#1b222e`,r.fillRect(f,n+42,W,20),q(r,f+1,n+43,37,8,2),r.fillStyle=h?`#cc261d`:`#156ee0`,r.fill(),r.fillStyle=h?`rgba(255, 178, 152, 0.48)`:`rgba(164, 222, 255, 0.48)`,r.fillRect(f+2,n+43.6,35,1.4),r.font=`700 5.6px "Hiragino Sans", "PingFang TC", sans-serif`,r.fillStyle=`#f5efe6`,r.textAlign=`center`,r.fillText(h?`あったか〜い`:`つめた〜い`,p,n+47.4);let y=f+2,b=n+52.5;q(r,y,b,12.5,8.2,2.2),_?r.fillStyle=o>.2?`#f7da84`:h?`#ff7048`:`#4ad2ff`:g?r.fillStyle=h?`#d94d34`:`#2f9ae8`:r.fillStyle=h?`#5e2320`:`#1b3d66`,r.fill(),_?(r.strokeStyle=o>.2?`#fff0bd`:`#f2d9b1`,r.lineWidth=1,r.stroke()):(r.fillStyle=h?`#eb573d`:`#48b6ff`,r.fillRect(y+2.5,b+3.2,7.5,1.8));let x=f+16,S=n+52.3;q(r,x,S,22,8.6,1.8),r.fillStyle=_?`#f6ebd2`:`#e6dfd0`,r.fill(),r.font=`800 6.8px ui-monospace, SFMono-Regular, monospace`,r.fillStyle=`#141a24`,r.textAlign=`center`,r.fillText(`¥${d.priceYen}`,x+11,S+4.8)}}q(r,4,Je,248,Ye,3.5),r.fillStyle=y??`#080a0e`,r.fill(),r.strokeStyle=o>.15?`#e0a54a`:`#2c3545`,r.lineWidth=1,r.stroke();let l=a.temp===`hot`;q(r,7,229.5,44,20,2.5),r.fillStyle=l?`#b8251e`:`#1462c9`,r.fill(),r.font=`800 7.2px ui-monospace, SFMono-Regular, monospace`,r.fillStyle=`#f5eee4`,r.textAlign=`center`,r.fillText(l?`HOT`:`COLD`,29,236),r.font=`700 8px ui-monospace, SFMono-Regular, monospace`,r.fillStyle=`#f7e1aa`,r.fillText(`¥${a.priceYen}`,29,245.5);let u=240.31,d=ie(a,n,o>.15);r.save(),r.beginPath(),r.rect(55,228,195,23),r.clip(),r.font=`700 10.5px "Hiragino Sans", "PingFang TC", ui-monospace, monospace`,r.textAlign=`left`;let p=57-(i||o>.15?0:Math.floor(e*Be)%d.width);r.fillStyle=o>.15?`rgba(255, 224, 130, 0.24)`:`rgba(255, 146, 28, 0.22)`,r.fillText(d.text,p,241.11),i||r.fillText(d.text,p+d.width,241.11),r.fillStyle=o>.15?`#ffdf85`:`#ffab38`,r.fillText(d.text,p,u),i||r.fillText(d.text,p+d.width,u),r.fillStyle=`rgba(6, 8, 12, 0.32)`;for(let e=230;e<250;e+=3)r.fillRect(55,e,195,1);r.restore(),r.textAlign=`left`,r.textBaseline=`alphabetic`},M=(e,t,n)=>{ae(e,t,n),i.needsUpdate=!0,O=t,k=e},N=(e,t)=>{let n=G(e),r=g.lerp(.9,.66,n),i=!t&&D>0?.04*Math.sin(G(D/Re)*Math.PI*.5):0;d.emissiveIntensity=Math.min(ze,r+i)},oe=e=>{T||(t=K(e),D=ee?0:Re,te=!1,E=0,N(O,ee),M(k,O,ee))};M(0,0,!1);let P=t=>{if(!t)return!1;e.getWorldPosition(b);let n=0,r=0,i=0;`x`in t?(n=t.x,r=t.y,i=t.z):(n=t[0]??0,r=t[1]??0,i=t[2]??0);let a=n-b.x,o=r-b.y,s=i-b.z;return a*a+o*o+s*s>H};return{update:(e,n,r,i,a,o,s,c=!1)=>{if(T)return;let l=Number.isFinite(e)&&e>0?Math.min(e,.25):0,u=G(a);k=Number.isFinite(n)?n:k,ee=s;let d=!1,f=K(i);if(f!==t&&(t=f,D=s?0:Re,d=!0),Math.abs(u-O)>.05&&(d=!0),d&&(te=!0),!S){S=!0,te=!1,E=0,N(u,s),M(k,u,s);return}let p=typeof document<`u`&&document.hidden,m=P(r);c||p||o||m?(N(u,s),d&&!c&&!p&&!m&&(te=!1,E=0,M(k,u,s))):(D>0&&(D=Math.max(0,D-l),D===0&&(te=!0)),N(u,s),te?(te=!1,E=0,M(k,u,s)):s||(E+=l,E<Le||(E%=Le,M(k,u,s))))},selectDrink:oe,getActiveDrinkIndex:()=>t,dispose:()=>{T||(T=!0,d.map=null,d.emissiveMap=null,e.material=a,u&&(e.geometry=l,u.dispose()),d.dispose(),i.dispose(),n.width=0,n.height=0)}}}var tt=[`Prop_Torii_Gate`,`Prop_Vending_Machine`,`Prop_Jizo_Shrine`,`Prop_Tea_Pavilion`,`Prop_Shishi_Odoshi`,`Prop_Inari_Shrine`,`Prop_Ema_Board`,`Prop_Onsen_Pool`],nt=11.8,rt=-.22,it=4.9,at=2.1,ot=2.4,st=[-12.6,.25,-10.8],ct=44,lt=28,ut=9,dt=7.45,ft=2.625,pt=5,mt=.24,ht=2.4,gt=4,_t=4.5,vt=.036,yt=.85,bt=2.2,xt=196,St=400,Ct=361,wt=420.25,Tt=368.64,Et=new Set([`Mat_JP_Moss_Ground`,`Mat_JP_Gold_Brass`,`Mat_JP_Lacquer_Semi`,`Mat_JP_Sanctuary_Art`,`Mat_JP_Detail_Atlas`,`Mat_JP_Detail_Emissive`,`Mat_JP_Granite_Dark`]),Dt=[`Plinth`,`Terrain`,`Ground`,`Gravel`,`Karesansui`,`Stepping`,`Tobi`,`Pebble`,`Moss`,`Basin`,`CD_`,`Detail_`,`W2_`,`Enrich_`,`Ema_`,`Shishi_`,`Suzu_`,`Jizo_`,`Onsen_Pool`,`Vending_Machine`],J=[{pos:[-6.4,1.45,12.8],groundY:0,haloRadius:.92,poolRadius:1.9,weight:.36,colorMix:.05,group:0},{pos:[-2,1.45,12.8],groundY:0,haloRadius:.92,poolRadius:1.9,weight:.36,colorMix:.05,group:0},{pos:[-1.2,1.05,9.4],groundY:0,haloRadius:.78,poolRadius:1.6,weight:.32,colorMix:0,group:0},{pos:[6.4,1.05,8.8],groundY:0,haloRadius:.78,poolRadius:1.6,weight:.32,colorMix:0,group:0},{pos:[9.2,1.05,.6],groundY:0,haloRadius:.78,poolRadius:1.6,weight:.32,colorMix:0,group:0},{pos:[11,1.65,-8.8],groundY:.6,haloRadius:.8,poolRadius:1.65,weight:.33,colorMix:.05,group:0},{pos:[13.4,1.65,-8.8],groundY:.6,haloRadius:.8,poolRadius:1.65,weight:.33,colorMix:.05,group:0},{pos:[-9.8,1.05,2],groundY:0,haloRadius:.78,poolRadius:1.6,weight:.32,colorMix:0,group:0},{pos:[-10.4,1.05,-7.8],groundY:0,haloRadius:.78,poolRadius:1.6,weight:.32,colorMix:0,group:0},{pos:[-14.6,1.05,-9.8],groundY:0,haloRadius:.84,poolRadius:1.75,weight:.34,colorMix:.12,group:0},{pos:[3.4,1.15,10.6],groundY:0,haloRadius:1.15,poolRadius:2.15,weight:.27,colorMix:.85,group:1},{pos:[13.4,2.35,5.2],groundY:.32,haloRadius:1.12,poolRadius:2.15,weight:.41,colorMix:.36,group:0},{pos:[10.8,2.1,-11.6],groundY:.6,haloRadius:.9,poolRadius:1.85,weight:.36,colorMix:.25,group:0},{pos:[13.6,2.1,-11.6],groundY:.6,haloRadius:.9,poolRadius:1.85,weight:.36,colorMix:.25,group:0},{pos:[-11,1.1,10.8],groundY:0,haloRadius:.8,poolRadius:1.6,weight:.32,colorMix:.1,group:0},{pos:[-12.6,.52,-10.8],groundY:.22,haloRadius:1.85,poolRadius:0,weight:.24,colorMix:.42,group:2}];function Ot(e){return e<0?0:e>1?1:e}function kt(e){return Number.isFinite(e)?(e%4+4)%4:2}function Y(e,t,n){let r=Ot((n-e)/(t-e));return r*r*(3-2*r)}function At(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function jt(e,t){let n=t??`/home/`??`/home/`;return`${n.endsWith(`/`)?n:`${n}/`}${e.startsWith(`/`)?e.slice(1):e}`}function Mt(e){return Array.isArray(e)?e:[e]}function Nt(e,t){return Mt(e.material).some(e=>t(e.name||``))}function Pt(e){let t=e.name||``,n=e.parent?.name||``;return t.includes(`Glass`)||n.includes(`Glass`)?!0:Nt(e,e=>e===`Mat_JP_Glass_Vending`||e.startsWith(`Mat_JP_Glass`)||e.startsWith(`Mat_Glass_`))}function Ft(e){let t=e.name||``,n=e.parent?.name||``;return t===`Japan_Koi_Pond_Water`||n===`Japan_Koi_Pond_Water`||t===`Japan_Onsen_Water`||n===`Japan_Onsen_Water`}function It(e,t,n,r){if(r||!(e instanceof O))return e;let i=e.name||``;if(i.includes(`Glass`)||i.includes(`Water`))return e;let a=t.get(e.uuid);if(a)return a;let o=new p({name:e.name,color:e.color.clone(),map:e.map,normalMap:e.normalMap,normalScale:e.normalScale.clone(),normalMapType:e.normalMapType,roughness:e.roughness,roughnessMap:e.roughnessMap,metalness:e.metalness,metalnessMap:e.metalnessMap,aoMap:e.aoMap,aoMapIntensity:e.aoMapIntensity,emissive:e.emissive.clone(),emissiveMap:e.emissiveMap,emissiveIntensity:e.emissiveIntensity,vertexColors:e.vertexColors,side:e.side,alphaTest:e.alphaTest,transparent:e.transparent,opacity:e.opacity,alphaMap:e.alphaMap,depthWrite:e.depthWrite,depthTest:e.depthTest,envMapIntensity:e.envMapIntensity,flatShading:e.flatShading,fog:e.fog,toneMapped:e.toneMapped,forceSinglePass:e.transparent?!0:e.forceSinglePass});return Object.assign(o.userData,e.userData),t.set(e.uuid,o),n.add(e),o}function Lt(e,t,n){let r=e=>{for(let t of e.children)if(t.name===n)return t;let t=null,r=null;return e.traverse(e=>{r||e.name!==n||(e instanceof b?t||=e:r=e)}),r??t};if(e){let t=r(e);if(t)return t}return r(t)}function Rt(e,t,n){let r=e?.getObjectByName(n)??t.getObjectByName(n);if(!r)return null;if(r instanceof b)return r;let i=null;return r.traverse(e=>{!i&&e instanceof b&&(i=e)}),i}function zt(e,t){let n=e.name||``,r=`${e.parent?.name||``} ${n} ${t}`;return r.includes(`Crane`)||r.includes(`crane`)?`crane`:r.includes(`Vending`)||r.includes(`vending`)?`vending`:r.includes(`Onsen`)||r.includes(`onsen`)?`onsen`:r.includes(`Lantern`)||r.includes(`Chochin`)||r.includes(`Emissive_JP`)||r.includes(`Emissive_Japan`)||r.includes(`Emissive_Detail`)||r.includes(`Festoon`)||r.includes(`Grove_Lamp`)||r.includes(`Yukimi`)||r.includes(`Chozuya`)||t.startsWith(`Mat_JP_Emissive`)||t===`Mat_JP_Detail_Emissive`?`lantern`:null}function Bt(e,t,n){let r=t.toLowerCase();if(r.includes(`bark`)||r.includes(`cedar`)||r.includes(`timber`)||r.includes(`wood`)||r.includes(`trunk`)||r.includes(`stalk`)||r.includes(`culm`)||r.includes(`pole`)||r.includes(`dry`)||r.includes(`fence`)||r.includes(`stone`)||r.includes(`granite`)||r.includes(`kawara`)||r.includes(`roof`)||r.includes(`moss`)||r.includes(`basalt`)||r.includes(`gold`)||r.includes(`vermilion`)||r.includes(`lacquer`)||r.includes(`cloth`)||r.includes(`tatami`)||r.includes(`hinoki`)||r.includes(`soil`)||r.includes(`atlas`)||r.includes(`sanctuary_art`)||!(n||r.includes(`foliage`)||r.includes(`leaf`)||r.includes(`blossom`)))return null;if(r.includes(`sakura`)||r.includes(`blossom`))return`sakura`;if(r.includes(`maple`)||r.includes(`momiji`))return`maple`;if(r.includes(`bamboo`)||r.includes(`take`))return`bamboo`;if(r.includes(`pine`)||r.includes(`matsu`))return`pine`;let i=e.name||``,a=`${e.parent?.name||``} ${i}`.toLowerCase();if(a.includes(`trunk`)||a.includes(`bark`)||a.includes(`stalk`))return null;if(r.includes(`foliage`)||r.includes(`leaf`)||r===``){if(a.includes(`sakura`)||a.includes(`blossom`))return`sakura`;if(a.includes(`maple`)||a.includes(`momiji`))return`maple`;if(a.includes(`bamboo`)||a.includes(`take`))return`bamboo`;if(a.includes(`pine`)||a.includes(`matsu`))return`pine`}return null}function Vt(e,t,n){if(!t.has(e)){t.add(e);for(let t of Object.values(e))t instanceof i&&!n.has(t)&&(n.add(t),t.dispose());e.dispose()}}var Ht=new y().setRGB(.28,.44,.78),Ut=new y().setRGB(.14,.25,.52),Wt=new y().setRGB(.88,.72,.76),Gt=new y().setRGB(.88,.52,.32),Kt=[new y().setRGB(.9,.91,.88),new y().setRGB(.84,.9,.94),new y().setRGB(.94,.9,.82),new y().setRGB(.88,.93,.98)],qt=[.8,.84,.78,.86],Jt=.18,Yt=new y().setRGB(.55,.72,1),Xt=new y().setRGB(.46,.68,1),Zt=new y().setRGB(.98,.8,.74),Qt=new y().setRGB(1,.66,.42),$t=new y().setRGB(.92,.94,.98),en=new y(`#27354d`),tn=new y(`#9ab2c8`),nn=new y,rn=new y,an=new y,on=new C,sn={blueHour:1,midnight:0,dawn:0,noon:0,dusk:0};function cn(e,t){let n=ae(e);if(t.blueHour=0,t.midnight=0,t.dawn=0,t.noon=0,t.dusk=0,n>=.06&&n<.28){let e=Y(.06,.28,n);t.blueHour=1-e,t.midnight=e}else if(n>=.28&&n<.56){let e=Y(.28,.56,n);t.midnight=1-e,t.dawn=e}else if(n>=.56&&n<.68){let e=Y(.56,.68,n);t.dawn=1-e,t.noon=e}else if(n>=.68&&n<.84){let e=Y(.68,.84,n);t.noon=1-e,t.dusk=e}else{let e=Y(0,.22,n>=.84?n-.84:n+.16);t.dusk=1-e,t.blueHour=e}return t}var ln=new E(0,0,0,0),un=new E(0,0,0,-1);function X(e,t,n){return e.includes(t)?e.replace(t,n):e}function dn(){let e=new n(new Uint8Array([255,196,0,255]),1,1,d);return e.name=`Japan_Fallback_Lightmap_1x1`,e.channel=1,e.colorSpace=``,e.flipY=!1,e.minFilter=l,e.magFilter=l,e.generateMipmaps=!1,e.wrapS=w,e.wrapT=w,e.needsUpdate=!0,e}function fn(e,t,n){if(n)return ln.clone();let r=`${e} ${t}`.toLowerCase(),i=r.includes(`sanctuary_art`)||r.includes(`noren`)||r.includes(`nobori`);return r.includes(`kawara`)||r.includes(`roof`)?new E(.48,0,1,.65):r.includes(`granite`)||r.includes(`basalt`)||r.includes(`stone_mossy`)?new E(.84,0,1,1):r.includes(`vermilion`)||r.includes(`lacquer`)&&!r.includes(`semi`)?new E(.72,0,1,.95):r.includes(`cedar`)||r.includes(`hinoki`)||r.includes(`timber`)?new E(.34,0,1,.85):r.includes(`bamboo`)?new E(.32,0,1,.82):r.includes(`moss`)?new E(.2,0,1,.52):i?new E(.16,1,1,.62):r.includes(`detail_atlas`)?new E(.22,0,1,.68):r.includes(`lacquer_semi`)?new E(.62,0,1,.88):r.includes(`stone_matte`)?new E(.45,0,1,.78):new E(.3,0,1,.75)}function pn(e,t,n,r,i){if(e.userData.__japanLookdevPatched)return;e.userData.__japanLookdevPatched=!0,e.lightMap=t,e.lightMapIntensity=0,e.map?(e.vertexColors=!1,e.side=0,e.toneMapped=!0,i||(e.emissiveMap=e.map,e.emissive.setHex(0),e.emissiveIntensity=0,e.name===`Mat_JP_Moss_Ground`&&e.color.setHex(0xbfd4b4))):e.side=0;let a={value:r};e.customProgramCacheKey=()=>`japan-master-lookdev-v1`;let o=e.onBeforeCompile;e.onBeforeCompile=(e,t)=>{o&&o(e,t),e.uniforms.uMotionTime=n.uMotionTime,e.uniforms.uDayFactor=n.uDayFactor,e.uniforms.uWinterWeight=n.uWinterWeight,e.uniforms.uLanternDrive=n.uLanternDrive,e.uniforms.uMatsuriBoost=n.uMatsuriBoost,e.uniforms.uHasLightmap=n.uHasLightmap,e.uniforms.uLanternBounceStrength=n.uLanternBounceStrength,e.uniforms.uSkyBounceColor=n.uSkyBounceColor,e.uniforms.uSkyBounceStrength=n.uSkyBounceStrength,e.uniforms.uRimColor=n.uRimColor,e.uniforms.uRimStrength=n.uRimStrength,e.uniforms.uMistColor=n.uMistColor,e.uniforms.uMistStrength=n.uMistStrength,e.uniforms.uReducedMotion=n.uReducedMotion,e.uniforms.uChochinPulse=n.uChochinPulse,e.uniforms.uSurfaceFlags=a,e.vertexShader=X(e.vertexShader,`#include <common>`,`
#include <common>
uniform float uMotionTime;
uniform float uReducedMotion;
uniform vec4 uSurfaceFlags;

varying vec3 vJpWorldPos;
varying vec3 vJpWorldNormal;
`),e.vertexShader=X(e.vertexShader,`#include <begin_vertex>`,`
#include <begin_vertex>
if ( uSurfaceFlags.y > 0.5 ) {
  vec3 jpInitWp = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
  float jpCalm = mix( 1.0, 0.25, uReducedMotion );
  vec3 jpWorldSway = vec3( 0.0 );

  // 1) Enrich_Tea_Noren (West Tea Pavilion lintel: X~11.70, Z in [4.3..6.1], top pinned Y=2.385)
  if ( abs( jpInitWp.x - 11.70 ) < 0.35 && abs( jpInitWp.z - 5.20 ) < 1.05 && jpInitWp.y > 1.72 && jpInitWp.y < 2.42 ) {
    float drop = clamp( ( 2.385 - jpInitWp.y ) / 0.56, 0.0, 1.0 );
    float flex = drop * drop;
    float wave = sin( uMotionTime * 1.9 + jpInitWp.x * 1.7 + jpInitWp.z * 2.1 + drop * 1.8 )
               + 0.32 * sin( uMotionTime * 3.4 - jpInitWp.z * 3.2 );
    jpWorldSway = vec3( wave * 0.038 * flex * jpCalm, 0.0, wave * 0.008 * flex * jpCalm );
  }
  // 2) Enrich_Onsen_Noren (SE Onsen arch: [-8.85, -9.75], top pinned Y=1.868, normal ~ (0.829, 0, 0.559))
  else if ( length( jpInitWp.xz - vec2( -8.85, -9.75 ) ) < 1.05 && jpInitWp.y > 1.20 && jpInitWp.y < 1.91 ) {
    float drop = clamp( ( 1.868 - jpInitWp.y ) / 0.56, 0.0, 1.0 );
    float flex = drop * drop;
    float wave = sin( uMotionTime * 1.9 + jpInitWp.x * 1.7 + jpInitWp.z * 1.5 + drop * 1.9 )
               + 0.30 * cos( uMotionTime * 3.1 + jpInitWp.x * 2.8 );
    jpWorldSway = vec3( 0.829, 0.0, 0.559 ) * ( wave * 0.036 * flex * jpCalm );
  }
  // 3) Enrich_Shrine_Nobori (Twin Inari banners at X=9.8 & 14.6, Z=-7.2; top Y=2.384 & pole edges pinned!)
  else if ( abs( jpInitWp.z + 7.20 ) < 0.45 && ( abs( jpInitWp.x - 9.48 ) < 0.45 || abs( jpInitWp.x - 14.92 ) < 0.45 ) && jpInitWp.y > 0.78 && jpInitWp.y < 2.42 ) {
    float drop = clamp( ( 2.384 - jpInitWp.y ) / 1.54, 0.0, 1.0 );
    float poleX = jpInitWp.x < 12.2 ? 9.80 : 14.60;
    float poleDist = clamp( ( abs( jpInitWp.x - poleX ) - 0.042 ) / 0.56, 0.0, 1.0 );
    float flex = pow( max( poleDist, 0.0001 ), 1.15 ) * ( 0.25 + 0.75 * drop ) * smoothstep( 0.0, 0.08, drop );
    float wave = sin( uMotionTime * 1.9 + jpInitWp.x * 1.7 + drop * 3.1 )
               + 0.35 * sin( uMotionTime * 3.5 + jpInitWp.y * 2.9 - jpInitWp.x * 1.4 );
    jpWorldSway = vec3( wave * 0.012 * flex * jpCalm, 0.0, wave * 0.048 * flex * jpCalm );
  }

  if ( dot( jpWorldSway, jpWorldSway ) > 1e-10 ) {
    // Quantization-safe world-meter -> local-space conversion (inverse orthogonal column projection)
    mat3 jpSwayM3 = mat3( modelMatrix );
    vec3 jpLocalSway = vec3(
      dot( jpWorldSway, jpSwayM3[0] ) / max( dot( jpSwayM3[0], jpSwayM3[0] ), 1e-6 ),
      dot( jpWorldSway, jpSwayM3[1] ) / max( dot( jpSwayM3[1], jpSwayM3[1] ), 1e-6 ),
      dot( jpWorldSway, jpSwayM3[2] ) / max( dot( jpSwayM3[2], jpSwayM3[2] ), 1e-6 )
    );
    transformed += jpLocalSway;
  }
}
`),e.vertexShader=X(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 jpWp = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
  jpWp = batchingMatrix * jpWp;
#endif
#ifdef USE_INSTANCING
  jpWp = instanceMatrix * jpWp;
#endif
jpWp = modelMatrix * jpWp;
vJpWorldPos = jpWp.xyz;

vec3 jpObjNorm = objectNormal;
#ifdef USE_BATCHING
  jpObjNorm = mat3( batchingMatrix ) * jpObjNorm;
#endif
#ifdef USE_INSTANCING
  jpObjNorm = mat3( instanceMatrix ) * jpObjNorm;
#endif
mat3 jpNormM3 = mat3( modelMatrix );
vec3 jpCol0 = jpNormM3[0];
vec3 jpCol1 = jpNormM3[1];
vec3 jpCol2 = jpNormM3[2];
vec3 jpInvSqNorm = vec3(
  dot( jpCol0, jpCol0 ) > 1e-6 ? jpObjNorm.x / dot( jpCol0, jpCol0 ) : 0.0,
  dot( jpCol1, jpCol1 ) > 1e-6 ? jpObjNorm.y / dot( jpCol1, jpCol1 ) : 0.0,
  dot( jpCol2, jpCol2 ) > 1e-6 ? jpObjNorm.z / dot( jpCol2, jpCol2 ) : 0.0
);
vec3 jpWorldNormRaw = jpNormM3 * jpInvSqNorm;
vJpWorldNormal = length( jpWorldNormRaw ) > 1e-5 ? normalize( jpWorldNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`),e.fragmentShader=X(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uMotionTime;
uniform float uDayFactor;
uniform float uWinterWeight;
uniform float uLanternDrive;
uniform float uMatsuriBoost;
uniform float uHasLightmap;
uniform float uLanternBounceStrength;
uniform vec3 uSkyBounceColor;
uniform float uSkyBounceStrength;
uniform vec3 uRimColor;
uniform float uRimStrength;
uniform vec3 uMistColor;
uniform float uMistStrength;
uniform float uChochinPulse;
uniform vec4 uSurfaceFlags;

varying vec3 vJpWorldPos;
varying vec3 vJpWorldNormal;
${M}
`),e.fragmentShader=X(e.fragmentShader,`#include <color_fragment>`,`
#include <color_fragment>
vec3 jpLm = vec3( 1.0, 0.72, 0.0 );
float jpHasValidLm = 0.0;
#ifdef USE_LIGHTMAP
  if ( uHasLightmap > 0.5 && uSurfaceFlags.z > 0.5 && dot( vLightMapUv, vLightMapUv ) > 1e-6 ) {
    jpLm = texture2D( lightMap, vLightMapUv ).rgb;
    jpHasValidLm = 1.0;
  }
#endif

vec3 jpWorldN = length( vJpWorldNormal ) > 1e-5 ? normalize( vJpWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
if ( !gl_FrontFacing ) {
  jpWorldN = -jpWorldN;
}

float jpSnowMask = 0.0;
if ( uWinterWeight > 0.004 && uSurfaceFlags.w > 0.05 ) {
  float jpUpDot = dot( jpWorldN, vec3( 0.0, 1.0, 0.0 ) );
  float jpSnowVar = sin( vJpWorldPos.x * 2.3 + vJpWorldPos.z * 1.9 ) * 0.07
                  + cos( vJpWorldPos.x * 5.1 - vJpWorldPos.z * 4.3 ) * 0.04;
  // Gate winter snow by Cycles sky openness so sheltered eaves & pavilion tatami stay dry!
  float jpSkyOpen = mix( 1.0, smoothstep( 0.14, 0.62, jpLm.g ), jpHasValidLm );
  // Subtle radiant thaw right beside warm glowing lanterns
  float jpLanternMelt = mix( 1.0, 1.0 - smoothstep( 0.25, 0.85, jpLm.b ) * 0.45, jpHasValidLm );
  jpSnowMask = smoothstep( 0.46, 0.80, jpUpDot + jpSnowVar ) * jpSkyOpen * jpLanternMelt * uWinterWeight;
  vec3 jpSnowLinear = vec3( 0.828, 0.891, 0.956 );
  diffuseColor.rgb = mix( diffuseColor.rgb, jpSnowLinear, jpSnowMask * 0.88 );
}
`),e.fragmentShader=X(e.fragmentShader,`#include <roughnessmap_fragment>`,`
#include <roughnessmap_fragment>
if ( uSurfaceFlags.x > 0.05 ) {
  float jpDampUp = smoothstep( 0.08, 0.82, jpWorldN.y );
  float jpDampMask = uSurfaceFlags.x * jpDampUp * ( 1.0 - jpSnowMask ) * mix( 1.0, 0.45, uDayFactor );
  roughnessFactor = mix( roughnessFactor, max( 0.18, roughnessFactor * 0.62 ), jpDampMask * 0.55 );
}
if ( uWinterWeight > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.86, jpSnowMask );
}
`),e.fragmentShader=X(e.fragmentShader,`#include <metalnessmap_fragment>`,`
#include <metalnessmap_fragment>
if ( uWinterWeight > 0.004 ) {
  metalnessFactor = mix( metalnessFactor, 0.0, jpSnowMask );
}
`),e.fragmentShader=X(e.fragmentShader,`#include <lights_fragment_maps>`,`
#include <lights_fragment_maps>
#if defined( RE_IndirectDiffuse )
  if ( jpHasValidLm > 0.5 ) {
    irradiance = irradiance * mix( 0.38, 1.0, smoothstep( 0.04, 0.92, jpLm.g ) )
               + uSkyBounceColor * ( jpLm.g * uSkyBounceStrength );
  }
#endif
`),e.fragmentShader=X(e.fragmentShader,`#include <aomap_fragment>`,`
#include <aomap_fragment>
vec3 jpViewRaw = cameraPosition - vJpWorldPos;
vec3 jpViewDirW = length( jpViewRaw ) > 1e-5 ? normalize( jpViewRaw ) : vec3( 0.0, 0.0, 1.0 );
float jpNdotV = clamp( dot( jpWorldN, jpViewDirW ), 0.0, 1.0 );
float jpFresnel = pow( max( 1.0 - jpNdotV, 0.0001 ), 3.2 );

float jpAo = 1.0;
if ( jpHasValidLm > 0.5 ) {
  // 1) Channel R: Deep Cycles Contact & Architectural Ambient Occlusion
  jpAo = mix( 0.14, 1.0, smoothstep( 0.04, 0.94, jpLm.r ) );
  reflectedLight.indirectDiffuse *= jpAo;
  reflectedLight.directDiffuse *= mix( 1.0, jpAo, 0.58 );
  #if defined( USE_ENVMAP ) && defined( STANDARD )
    float jpSpecDotNV = saturate( dot( geometryNormal, geometryViewDir ) );
    reflectedLight.indirectSpecular *= computeSpecularOcclusion( jpSpecDotNV, jpAo, material.roughness );
  #else
    reflectedLight.indirectSpecular *= mix( 1.0, jpAo, 0.62 );
  #endif

  // 2) Channel B: Path-Traced 2350K Honey-Amber Lantern & Chochin GI Bounce (pow(lm.b, 1.39) decode)
  float jpBounce = pow( clamp( jpLm.b, 0.0, 1.0 ), 1.39 );
  float jpLanternMod = uLanternDrive * ( 1.0 - 0.68 * uDayFactor ) * ( 1.0 + 0.32 * uMatsuriBoost );
  vec3 jpBounceTint = mix( vec3( 1.0, 0.56, 0.21 ), vec3( 1.0, 0.44, 0.14 ), uMatsuriBoost * 0.45 );
  vec3 jpBounceAlbedo = max( diffuseColor.rgb, vec3( 0.065, 0.056, 0.048 ) );
  reflectedLight.indirectDiffuse += jpBounceAlbedo * jpBounceTint * jpBounce * uLanternBounceStrength * jpLanternMod * mix( 1.0, jpAo, 0.30 );

  // Sumptuous warm golden grazing shimmer on damp granite stepping stones, Kawara tiles & lacquer near lanterns
  if ( uSurfaceFlags.x > 0.05 && jpBounce > 0.008 ) {
    float jpGrazing = pow( max( 1.0 - jpNdotV, 0.0001 ), 2.2 );
    float jpUpCatch = smoothstep( 0.05, 0.75, jpWorldN.y );
    float jpWarmKiss = jpBounce * jpLanternMod * uSurfaceFlags.x
                     * ( 0.16 + 0.84 * jpGrazing )
                     * ( 0.35 + 0.65 * jpUpCatch )
                     * ( 1.0 - jpSnowMask * 0.8 );
    reflectedLight.indirectSpecular += vec3( 1.0, 0.62, 0.24 ) * jpWarmKiss * 0.68;
  }
}

// 3) Cool Moonlit Silver-Blue Grazing Rim Light (Blue-Hour Chiaroscuro!)
if ( uSurfaceFlags.w > 0.05 ) {
  float jpSkyVis = mix( 0.72, smoothstep( 0.06, 0.85, jpLm.g ), jpHasValidLm );
  float jpUpMod = clamp( jpWorldN.y * 0.65 + 0.45, 0.0, 1.0 );
  float jpRimFactor = jpFresnel * jpSkyVis * jpUpMod * uSurfaceFlags.w * uRimStrength;
  float jpSnowRimLift = 1.0 + jpSnowMask * 0.45;
  reflectedLight.indirectSpecular += uRimColor * jpRimFactor * jpSnowRimLift;
}
${N}
`),e.fragmentShader=X(e.fragmentShader,`#include <emissivemap_fragment>`,`
#include <emissivemap_fragment>
if ( uSurfaceFlags.w < -0.5 ) {
  float jpChochinH = clamp( ( vJpWorldPos.y - 2.10 ) / 0.50, 0.0, 1.0 );
  float jpCandleDelta = ( jpChochinH - 0.44 ) / 0.34;
  float jpCandleCore = exp( -( jpCandleDelta * jpCandleDelta ) );
  vec3 jpChochinGrad = mix( vec3( 0.96, 0.62, 0.32 ), vec3( 1.14, 0.84, 0.54 ), jpCandleCore );
  float jpPulseLift = 1.0 + uChochinPulse * 0.24;
  totalEmissiveRadiance *= jpChochinGrad * jpPulseLift;
  totalEmissiveRadiance = min( totalEmissiveRadiance, vec3( 1.22, 0.88, 0.48 ) );
}
`),e.fragmentShader=X(e.fragmentShader,`#include <opaque_fragment>`,`
if ( uMistStrength > 0.001 ) {
  float jpCamDist = length( cameraPosition - vJpWorldPos );
  float jpDistFactor = smoothstep( 16.0, 48.0, jpCamDist );
  float jpAltFactor = 1.0 - smoothstep( -0.35, 2.35, vJpWorldPos.y );
  float jpMistWisp = 0.84 + 0.16 * sin( vJpWorldPos.x * 0.26 + vJpWorldPos.z * 0.21 + uMotionTime * 0.18 );
  float jpValleyMist = clamp( jpDistFactor * jpAltFactor * jpMistWisp * uMistStrength, 0.0, 0.24 );
  outgoingLight = mix( outgoingLight, uMistColor, jpValleyMist );
}
#include <opaque_fragment>
`)},e.needsUpdate=!0}function mn(e,t){if(e.userData.__japanFoliagePatched)return;e.userData.__japanFoliagePatched=!0,e.side=2,e.customProgramCacheKey=()=>`japan-foliage-lookdev-v1`;let n=e.onBeforeCompile;e.onBeforeCompile=(e,r)=>{n&&n(e,r),e.uniforms.uMotionTime=t.uMotionTime,e.uniforms.uDayFactor=t.uDayFactor,e.uniforms.uWinterWeight=t.uWinterWeight,e.uniforms.uRimColor=t.uRimColor,e.uniforms.uMistColor=t.uMistColor,e.uniforms.uMistStrength=t.uMistStrength,e.uniforms.uReducedMotion=t.uReducedMotion,e.vertexShader=X(e.vertexShader,`#include <common>`,`
#include <common>
uniform float uMotionTime;
uniform float uReducedMotion;

varying vec3 vJpFolWorldPos;
varying vec3 vJpFolWorldNormal;
`),e.vertexShader=X(e.vertexShader,`#include <begin_vertex>`,`
#include <begin_vertex>
vec3 jpFolInitWp = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
float jpFolCalm = mix( 1.0, 0.22, uReducedMotion );
float jpFolHeightW = smoothstep( 0.65, 4.4, jpFolInitWp.y );
float jpFolPhase = uMotionTime * 1.48 + jpFolInitWp.x * 0.72 + jpFolInitWp.z * 0.64;
float jpFolGust = sin( jpFolPhase ) + 0.36 * sin( jpFolPhase * 2.15 + jpFolInitWp.y * 1.6 );
float jpFolCross = cos( jpFolPhase * 0.88 - jpFolInitWp.z * 0.82 ) * 0.62;
float jpFolAmp = 0.036 * jpFolHeightW * jpFolCalm;
vec3 jpFolWorldOff = vec3(
  jpFolGust * jpFolAmp,
  sin( jpFolPhase * 1.7 + jpFolInitWp.x ) * jpFolAmp * 0.20,
  jpFolCross * jpFolAmp
);
mat3 jpFolM3 = mat3( modelMatrix );
vec3 jpFolLocalOff = vec3(
  dot( jpFolWorldOff, jpFolM3[0] ) / max( dot( jpFolM3[0], jpFolM3[0] ), 1e-6 ),
  dot( jpFolWorldOff, jpFolM3[1] ) / max( dot( jpFolM3[1], jpFolM3[1] ), 1e-6 ),
  dot( jpFolWorldOff, jpFolM3[2] ) / max( dot( jpFolM3[2], jpFolM3[2] ), 1e-6 )
);
transformed += jpFolLocalOff;
`),e.vertexShader=X(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 jpFolWp = modelMatrix * vec4( transformed, 1.0 );
vJpFolWorldPos = jpFolWp.xyz;
mat3 jpFolNormM3 = mat3( modelMatrix );
vec3 jpFCol0 = jpFolNormM3[0];
vec3 jpFCol1 = jpFolNormM3[1];
vec3 jpFCol2 = jpFolNormM3[2];
vec3 jpFInvSq = vec3(
  dot( jpFCol0, jpFCol0 ) > 1e-6 ? objectNormal.x / dot( jpFCol0, jpFCol0 ) : 0.0,
  dot( jpFCol1, jpFCol1 ) > 1e-6 ? objectNormal.y / dot( jpFCol1, jpFCol1 ) : 0.0,
  dot( jpFCol2, jpFCol2 ) > 1e-6 ? objectNormal.z / dot( jpFCol2, jpFCol2 ) : 0.0
);
vec3 jpFolNormRaw = jpFolNormM3 * jpFInvSq;
vJpFolWorldNormal = length( jpFolNormRaw ) > 1e-5 ? normalize( jpFolNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`),e.fragmentShader=X(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uMotionTime;
uniform float uDayFactor;
uniform float uWinterWeight;
uniform vec3 uRimColor;
uniform vec3 uMistColor;
uniform float uMistStrength;

varying vec3 vJpFolWorldPos;
varying vec3 vJpFolWorldNormal;
`),e.fragmentShader=X(e.fragmentShader,`#include <color_fragment>`,`
#include <color_fragment>
vec3 jpFolWN = length( vJpFolWorldNormal ) > 1e-5 ? normalize( vJpFolWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
if ( !gl_FrontFacing ) {
  jpFolWN = normalize( mix( jpFolWN, vec3( 0.0, 1.0, 0.0 ), 0.28 ) );
}
float jpFolFrost = 0.0;
if ( uWinterWeight > 0.004 ) {
  float jpFUp = dot( jpFolWN, vec3( 0.0, 1.0, 0.0 ) );
  float jpFNoise = sin( vJpFolWorldPos.x * 2.7 + vJpFolWorldPos.z * 2.1 ) * 0.12;
  jpFolFrost = smoothstep( 0.28, 0.78, jpFUp + jpFNoise ) * uWinterWeight * 0.72;
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.828, 0.891, 0.956 ), jpFolFrost );
}
`),e.fragmentShader=X(e.fragmentShader,`#include <normal_fragment_begin>`,`
#include <normal_fragment_begin>
if ( !gl_FrontFacing ) {
  #ifndef FLAT_SHADED
    vec3 jpRawViewNorm = length( vNormal ) > 1e-5 ? normalize( vNormal ) : normal;
  #else
    vec3 jpRawViewNorm = normal;
  #endif
  vec3 jpViewUpRaw = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz;
  vec3 jpViewUpDir = length( jpViewUpRaw ) > 1e-5 ? normalize( jpViewUpRaw ) : vec3( 0.0, 1.0, 0.0 );
  vec3 jpSoftBack = normalize( mix( jpRawViewNorm, jpViewUpDir, 0.30 ) );
  normal = normalize( mix( jpSoftBack, normal, 0.20 ) );
  nonPerturbedNormal = normal;
}
`),e.fragmentShader=X(e.fragmentShader,`#include <aomap_fragment>`,`
#include <aomap_fragment>
vec3 jpFolViewRaw = cameraPosition - vJpFolWorldPos;
vec3 jpFolViewDir = length( jpFolViewRaw ) > 1e-5 ? normalize( jpFolViewRaw ) : vec3( 0.0, 0.0, 1.0 );
float jpFolFresnel = pow( max( 1.0 - clamp( dot( jpFolWN, jpFolViewDir ), 0.0, 1.0 ), 0.0001 ), 3.0 );
float jpFolUpLift = clamp( jpFolWN.y * 0.55 + 0.45, 0.0, 1.0 );
vec3 jpFolSssTint = mix( uRimColor * 0.65, vec3( 1.12, 0.95, 0.64 ), uDayFactor );
reflectedLight.indirectDiffuse += diffuseColor.rgb * jpFolSssTint * ( jpFolFresnel * 0.32 + 0.06 ) * jpFolUpLift * mix( 0.28, 0.44, uDayFactor );
`),e.fragmentShader=X(e.fragmentShader,`#include <opaque_fragment>`,`
if ( uMistStrength > 0.001 ) {
  float jpFCamDist = length( cameraPosition - vJpFolWorldPos );
  float jpFDist = smoothstep( 16.0, 48.0, jpFCamDist );
  float jpFAlt = 1.0 - smoothstep( 0.2, 5.2, vJpFolWorldPos.y );
  float jpFMist = clamp( jpFDist * ( 0.35 + 0.65 * jpFAlt ) * uMistStrength * 0.72, 0.0, 0.22 );
  outgoingLight = mix( outgoingLight, uMistColor, jpFMist );
}
#include <opaque_fragment>
`)},e.needsUpdate=!0}var hn=`
attribute vec4 aHaloMeta; // x = group (0 lantern, 1 vending, 2 onsen mist), y = radius, z = colorMix, w = modeWeight (>=0 air halo, <0 ground pool)
attribute vec2 aWaveMeta; // x = cascade wave index (0..14, or -1 for onsen mist), y = specialTag (1=chochin, 2=vending, 3=inariShrine, 4=onsen)

uniform float uTime;
uniform float uLanternDrive;
uniform float uVendingDrive;
uniform float uOnsenDrive;
uniform float uMatsuriBoost;
uniform float uHasLightmap;
uniform float uReducedMotion;
uniform float uWaveAge;
uniform float uChochinPulse;
uniform float uVendingPulse;
uniform float uShrinePulse;
uniform float uOnsenPulse;

varying vec2 vUv;
varying float vIntensity;
varying float vColorMix;
varying float vIsPool;
varying float vGroupId;
varying float vReactionGlow;

void main() {
  vUv = uv;
  float groupId = aHaloMeta.x;
  float radius = aHaloMeta.y;
  vColorMix = aHaloMeta.z;
  float signedWeight = aHaloMeta.w;
  vIsPool = signedWeight < 0.0 ? 1.0 : 0.0;
  vGroupId = groupId;
  float weight = abs(signedWeight);

  float baseDrive = groupId > 1.5 ? uOnsenDrive : (groupId > 0.5 ? uVendingDrive : uLanternDrive);
  // Gentle organic candle / washi lantern shimmer (paused in reducedMotion)
  vec3 centerWorld = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float seed = centerWorld.x * 1.7 + centerWorld.z * 2.3;
  float calm = mix(1.0, 0.15, uReducedMotion);
  float flicker = groupId > 0.5
    ? (groupId > 1.5 ? (0.94 + 0.06 * sin(uTime * 1.2 + seed)) : 1.0)
    : 1.0 + (0.048 * sin(uTime * 2.7 + seed) + 0.030 * cos(uTime * 4.3 - seed * 1.3)) * calm;

  // Tactile Sanctuary Reaction Boosts (15-lantern 65ms golden wave + Furin Chochin + Vending + Inari + Onsen)
  float waveBoost = 0.0;
  if (uWaveAge >= 0.0 && aWaveMeta.x >= 0.0) {
    float localT = uWaveAge - aWaveMeta.x * 0.065;
    if (localT > 0.0 && localT < 1.5) {
      float rise = smoothstep(0.0, 0.14, localT);
      float decay = exp(-max(localT - 0.14, 0.0) * 2.55);
      waveBoost = rise * decay;
    }
  }
  float specialTag = aWaveMeta.y;
  float chochinBoost = (specialTag > 0.5 && specialTag < 1.5) ? uChochinPulse : 0.0;
  float vendingBoost = (specialTag > 1.5 && specialTag < 2.5) ? uVendingPulse : 0.0;
  float shrineBoost = (specialTag > 2.5 && specialTag < 3.5) ? uShrinePulse : 0.0;
  float onsenBoost = specialTag > 3.5 ? uOnsenPulse : 0.0;
  float reactionGlow = clamp(
    max(waveBoost, max(chochinBoost * 0.90, max(vendingBoost * 0.85, max(shrineBoost * 0.85, onsenBoost * 0.80)))),
    0.0,
    1.2
  );
  vReactionGlow = reactionGlow;

  float festivalBoost = groupId > 0.5 ? 1.0 : (1.0 + uMatsuriBoost * 0.45);
  // Ensure daytime tactile triggers remain clearly perceptible even when ambient lanternDrive is dimmed
  float effectiveDrive = max(baseDrive, reactionGlow * 0.62) * (1.0 + reactionGlow * 0.85);
  // When true Cycles UV2 path-traced lightmap is active, keep ground pools whisper-subtle so real contact AO shines!
  float poolLightmapAtten = vIsPool > 0.5 ? mix(1.0, 0.30, uHasLightmap) : 1.0;
  vIntensity = effectiveDrive * weight * flicker * festivalBoost * poolLightmapAtten;

  if (vIntensity <= 0.002) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  float effRadius = radius
    * (0.92 + 0.14 * clamp(baseDrive * festivalBoost, 0.0, 1.6))
    * (1.0 + reactionGlow * 0.28);

  if (vIsPool > 0.5) {
    // Horizontal ground-hugging light pool disc on stone/gravel
    vec3 worldPos = centerWorld + vec3(position.x * effRadius, 0.018, position.y * effRadius);
    gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
    return;
  }

  // Camera-facing soft volumetric mist halo billboard pulled slightly toward camera
  vec3 toCam = cameraPosition - centerWorld;
  float camDist = max(length(toCam), 0.001);
  vec3 viewDir = toCam / camDist;
  vec3 billboardCenter = centerWorld + viewDir * min(0.09, camDist * 0.12);
  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 worldPos = billboardCenter + (camRight * position.x + camUp * position.y) * effRadius;
  gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
}
`,gn=`
uniform vec3 uWarmLantern;
uniform vec3 uLanternAirTail;
uniform vec3 uFestivalCoral;
uniform vec3 uVendingGlow;
uniform vec3 uOnsenMistGlow;
uniform float uMatsuriBoost;

varying vec2 vUv;
varying float vIntensity;
varying float vColorMix;
varying float vIsPool;
varying float vGroupId;
varying float vReactionGlow;

void main() {
  if (vIntensity <= 0.002) discard;

  vec2 p = vUv * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 >= 1.0) discard;

  // Silky C1-continuous quadratic-exponential atmospheric mist falloff (zero hard circle edges!)
  float outerFeather = pow(max(1.0 - r2, 0.0), 2.2);
  float airCore = exp(-r2 * 8.5) * 0.44;
  float airMist = exp(-r2 * 3.8) * 0.56;
  float radial = vIsPool > 0.5
    ? exp(-r2 * 3.8) * outerFeather * 0.62
    : (vGroupId > 1.5 ? exp(-r2 * 3.4) * outerFeather * 0.78 : (airCore + airMist) * outerFeather);

  float maxAlpha = vIsPool > 0.5
    ? mix(0.28, 0.35, clamp(vReactionGlow, 0.0, 1.0))
    : mix(0.40, 0.46, clamp(vReactionGlow, 0.0, 1.0));
  float alpha = min(maxAlpha, radial * vIntensity);
  if (alpha <= 0.001) discard;

  // Warm glowing honey core transitioning smoothly into misty twilight amber scatter toward outer rim
  vec3 baseWarm = mix(uWarmLantern, uLanternAirTail, smoothstep(0.05, 0.62, r2));
  vec3 lanternCol = mix(baseWarm, uFestivalCoral, clamp(vColorMix * 0.48 + uMatsuriBoost * 0.38, 0.0, 1.0));
  vec3 col = mix(lanternCol, uVendingGlow, smoothstep(0.60, 0.95, vColorMix));
  col = mix(col, uOnsenMistGlow, step(1.5, vGroupId));
  // Golden warm kiss during cascade wave / chime / dispense / bell reactions (AgX bloom-safe!)
  col = mix(col, vec3(1.0, 0.80, 0.44), clamp(vReactionGlow * 0.32, 0.0, 0.36) * (1.0 - step(1.5, vGroupId) * 0.6));

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function _n(){let t=J.length*2,n=new e(1,1),i=new Float32Array(t*4),o=new u(i,4);n.setAttribute(`aHaloMeta`,o);let s=new Float32Array(t*2),c=new u(s,2);n.setAttribute(`aWaveMeta`,c);let l=[];for(let e=0;e<J.length;e++)J[e].group!==2&&l.push(e);l.sort((e,t)=>{let n=J[e],r=J[t],i=Math.hypot(n.pos[0]- -4.2,n.pos[2]-12.2),a=Math.hypot(r.pos[0]- -4.2,r.pos[2]-12.2);return Math.abs(i-a)>.05?i-a:n.pos[0]-r.pos[0]});let d=new Int32Array(J.length).fill(-1);for(let e=0;e<l.length;e++)d[l[e]]=e;let p={uTime:{value:0},uLanternDrive:{value:1},uVendingDrive:{value:1},uOnsenDrive:{value:1},uMatsuriBoost:{value:0},uHasLightmap:{value:0},uReducedMotion:{value:0},uWaveAge:{value:-1},uChochinPulse:{value:0},uVendingPulse:{value:0},uShrinePulse:{value:0},uOnsenPulse:{value:0},uWarmLantern:{value:new y(`#ffcb7d`)},uLanternAirTail:{value:new y(`#df7c34`)},uFestivalCoral:{value:new y(`#ff7a3c`)},uVendingGlow:{value:new y(`#d8eeff`)},uOnsenMistGlow:{value:new y(`#78a8b2`)}},m=new a({name:`Mat_JP_Glow_Halos`,vertexShader:hn,fragmentShader:gn,uniforms:p,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2,toneMapped:!0}),h=new f(n,m,t);h.name=`Japan_Glow_Halos`,h.castShadow=!1,h.receiveShadow=!1,h.frustumCulled=!1,h.renderOrder=4;let g=new r,_=0;for(let e=0;e<J.length;e++){let t=J[e],n=d[e],r=e===11?1:e===10?2:e===12||e===13?3:t.group===2?4:0;g.position.set(t.pos[0],t.pos[1],t.pos[2]),g.rotation.set(0,0,0),g.scale.set(1,1,1),g.updateMatrix(),h.setMatrixAt(_,g.matrix),i[_*4]=t.group,i[_*4+1]=t.haloRadius,i[_*4+2]=t.colorMix,i[_*4+3]=t.weight,s[_*2]=n,s[_*2+1]=r,_+=1,t.poolRadius>.01&&(g.position.set(t.pos[0],t.groundY,t.pos[2]),g.updateMatrix(),h.setMatrixAt(_,g.matrix),i[_*4]=t.group,i[_*4+1]=t.poolRadius,i[_*4+2]=t.colorMix,i[_*4+3]=-(t.weight*.62),s[_*2]=n,s[_*2+1]=r,_+=1)}return h.count=_,h.instanceMatrix.needsUpdate=!0,o.needsUpdate=!0,c.needsUpdate=!0,{mesh:h,uniforms:p,dispose:()=>{n.dispose(),m.dispose()}}}var Z=`
float jpHash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float jpValueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = jpHash21(i);
  float b = jpHash21(i + vec2(1.0, 0.0));
  float c = jpHash21(i + vec2(0.0, 1.0));
  float d = jpHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float jpFbm3(vec2 p) {
  float v = 0.0;
  float amp = 0.55;
  for (int i = 0; i < 3; i++) {
    v += amp * jpValueNoise(p);
    p = p * 2.05 + vec2(1.7, 3.1);
    amp *= 0.48;
  }
  return v;
}
`;function vn(e){let t={uTime:{value:0},uDayFactor:{value:0},uWinterWeight:{value:0},uLanternDrive:{value:1},uMatsuriBoost:{value:0},uKoiSurge:{value:0},uReducedMotion:{value:0},uMistColor:e.uMistColor,uMistStrength:e.uMistStrength};return{material:new a({name:`Mat_JP_Koi_Pond_Water_Shader`,uniforms:t,vertexShader:`
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        mat3 m3 = mat3(modelMatrix);
        vec3 c0 = m3[0];
        vec3 c1 = m3[1];
        vec3 c2 = m3[2];
        vec3 invSqN = vec3(
          dot(c0, c0) > 1e-6 ? normal.x / dot(c0, c0) : 0.0,
          dot(c1, c1) > 1e-6 ? normal.y / dot(c1, c1) : 0.0,
          dot(c2, c2) > 1e-6 ? normal.z / dot(c2, c2) : 0.0
        );
        vec3 wn = m3 * invSqN;
        vWorldNormal = length(wn) > 1e-5 ? normalize(wn) : vec3(0.0, 1.0, 0.0);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uDayFactor;
      uniform float uWinterWeight;
      uniform float uLanternDrive;
      uniform float uMatsuriBoost;
      uniform float uKoiSurge;
      uniform float uReducedMotion;
      uniform vec3 uMistColor;
      uniform float uMistStrength;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      // Anisotropic rippled reflection streak column (crisp broken golden ripple bars matching master_lighting_bible.jpg!)
      float koiLanternStreak(vec3 wp, vec3 R, vec3 V, vec3 N, vec3 lightPos, float rangeScale, float rippleBar) {
        vec3 toLight = lightPos - wp;
        float distXZ = max(length(toLight.xz), 0.15);
        vec3 L = normalize(toLight);
        // Tight horizontal azimuthal alignment along reflection ray R, broken into crisp horizontal ripple bars
        vec2 rXZ = length(R.xz) > 1e-4 ? normalize(R.xz) : vec2(0.0, 1.0);
        vec2 lXZ = toLight.xz / distXZ;
        float azimAlign = max(dot(rXZ, lXZ), 0.0);
        float streakCol = pow(azimAlign, 44.0) * smoothstep(-0.08, 0.72, R.y);
        // Sharp Blinn-Phong ripple-crest sparkle + high-contrast horizontal water-bar breakup
        float spec = pow(max(dot(N, normalize(L + V)), 0.0001), 96.0);
        float barWave = pow(max(0.0, 0.5 + 0.5 * sin(distXZ * 22.0 + rippleBar * 24.0)), 2.2);
        float atten = exp(-distXZ * rangeScale);
        return (streakCol * barWave * 0.92 + spec * 1.15) * atten;
      }

      void main() {
        float calm = mix(1.0, 0.16, uReducedMotion);
        float t = uTime * calm;

        // Normalized pond coordinates relative to pond center [12.1, 4.8]
        vec2 pondLocal = (vWorldPos.xz - vec2(12.1, 4.8)) / vec2(3.3, 3.8);
        float edgeDist = clamp(length(pondLocal), 0.0, 1.15);

        // Twin concentric gentle ripples (bridge arch & koi swim zone) + fine capillary wavelets
        vec2 rCenterA = vWorldPos.xz - vec2(11.4, 4.6);
        vec2 rCenterB = vWorldPos.xz - vec2(12.6, 5.7);
        float dA = length(rCenterA);
        float dB = length(rCenterB);

        float surgeAmp = 1.0 + 0.55 * uKoiSurge;
        float ringA = sin(dA * 7.8 - t * (1.85 + 0.55 * uKoiSurge)) * exp(-dA * 0.34) * surgeAmp;
        float ringB = sin(dB * 9.2 - t * (2.15 + 0.65 * uKoiSurge) + 1.4) * exp(-dB * 0.38) * surgeAmp;

        vec2 dir1 = vec2(0.84, 0.54);
        vec2 dir2 = vec2(-0.58, 0.81);
        vec2 dir3 = vec2(0.28, -0.96);
        float w1 = dot(vWorldPos.xz, dir1) * 6.5 + t * 1.15;
        float w2 = dot(vWorldPos.xz, dir2) * 8.6 - t * 1.42;
        float w3 = dot(vWorldPos.xz, dir3) * 14.5 + t * 1.95;

        vec2 slope = (
          (rCenterA / max(dA, 0.04)) * (cos(dA * 7.8 - t * (1.85 + 0.55 * uKoiSurge)) * exp(-dA * 0.34) * 0.044 * surgeAmp)
          + (rCenterB / max(dB, 0.04)) * (cos(dB * 9.2 - t * (2.15 + 0.65 * uKoiSurge) + 1.4) * exp(-dB * 0.38) * 0.038 * surgeAmp)
          + dir1 * (cos(w1) * 0.028)
          + dir2 * (cos(w2) * 0.024)
          + dir3 * (cos(w3) * 0.015)
        ) * calm;

        vec3 baseN = normalize(vWorldNormal);
        vec3 N = normalize(baseN + vec3(-slope.x, 0.0, slope.y));
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 R = reflect(-V, N);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndotv, 0.0001), 3.3);
        float schlick = 0.05 + 0.95 * fresnel;

        // Deep obsidian-emerald reflective pond base for crisp golden ripple bar contrast
        float depthVignette = smoothstep(0.14, 0.98, edgeDist);
        vec3 nightDeep = vec3(0.004, 0.014, 0.020);
        vec3 dayDeep = vec3(0.018, 0.056, 0.068);
        vec3 shallowEdge = mix(vec3(0.012, 0.030, 0.034), vec3(0.048, 0.112, 0.108), uDayFactor);
        vec3 bodyCol = mix(mix(nightDeep, dayDeep, uDayFactor), shallowEdge, depthVignette * 0.44);

        // Velvety blue-hour twilight sky reflection -> crisp Kyoto morning reflection
        vec3 nightSky = vec3(0.052, 0.098, 0.192);
        vec3 daySky = vec3(0.30, 0.46, 0.64);
        vec3 skyRefl = mix(nightSky, daySky, uDayFactor);
        skyRefl = mix(skyRefl, skyRefl * vec3(0.95, 1.0, 1.08), uWinterWeight * 0.4);

        // Shimmering animated golden-amber lantern reflection streaks across the ripples!
        float rippleBar = slope.x * 1.4 + slope.y * 1.1 + ringA * 0.18 + ringB * 0.16;
        float streakChochin = koiLanternStreak(vWorldPos, R, V, N, vec3(13.4, 2.35, 5.2), 0.24, rippleBar);
        float streakPathN = koiLanternStreak(vWorldPos, R, V, N, vec3(9.2, 1.05, 0.6), 0.30, rippleBar + 0.4);
        float streakPathS = koiLanternStreak(vWorldPos, R, V, N, vec3(6.4, 1.05, 8.8), 0.32, rippleBar - 0.3);

        // Subtle dark vermilion-amber bridge arch reflection beneath Japan_Arch_Bridge (X~9.2..11.2, Z~4.8)
        float bridgeFootX = 1.0 - smoothstep(0.55, 1.65, abs(vWorldPos.x - 10.2));
        float bridgeFootZ = 1.0 - smoothstep(0.45, 1.55, abs(vWorldPos.z - 4.8));
        float bridgeReflMask = bridgeFootX * bridgeFootZ * (0.65 + 0.35 * sin(w2 * 1.3 + t * 0.8));
        vec3 bridgeRefl = vec3(0.24, 0.048, 0.024) * bridgeReflMask * mix(0.28, 0.46, uDayFactor);

        // +0.08 warm golden bridge-under-arch Fresnel lift so swimming Koi pop jewel-like under Taiko-bashi!
        float archUnderMask = (1.0 - smoothstep(0.65, 2.05, abs(vWorldPos.x - 10.6)))
                            * (1.0 - smoothstep(0.55, 1.85, abs(vWorldPos.z - 4.85)));
        float archFresnelLift = (0.35 + 0.65 * fresnel) * archUnderMask * (0.62 + 0.38 * uLanternDrive);
        vec3 archGoldenLift = vec3(1.06, 0.68, 0.24) * (0.08 * archFresnelLift) * (1.0 + 0.45 * uKoiSurge);

        vec3 moonSunDir = normalize(mix(vec3(-0.35, 0.72, -0.58), vec3(0.45, 0.80, 0.35), uDayFactor));
        float skySpec = pow(max(dot(N, normalize(moonSunDir + V)), 0.0001), 84.0) * (0.20 + 0.34 * uDayFactor);

        vec3 amberGlintCol = mix(vec3(1.28, 0.68, 0.20), vec3(1.34, 0.50, 0.15), uMatsuriBoost * 0.48);
        float lanternStrength = uLanternDrive * (0.85 + 0.45 * uMatsuriBoost) * (1.0 - 0.55 * uDayFactor);
        vec3 lanternReflections = amberGlintCol
          * (streakChochin * 1.25 + streakPathN * 0.92 + streakPathS * 0.78)
          * (lanternStrength + 0.24 * uKoiSurge);

        // Subtle animated caustic shimmer along ripple crests + joyful golden ripple boost on Shishi clack
        float crest = pow(clamp(0.5 + 0.5 * (ringA + ringB) * 0.65, 0.0, 1.0), 3.0);
        vec3 koiSurgeRipple = vec3(1.18, 0.78, 0.26) * crest * (0.14 * uKoiSurge);
        vec3 finalCol = mix(bodyCol, skyRefl, schlick * 0.44)
          + bridgeRefl
          + archGoldenLift
          + skyRefl * (skySpec + crest * 0.04)
          + lanternReflections
          + koiSurgeRipple;
        finalCol *= (1.0 - 0.28 * smoothstep(0.84, 1.06, edgeDist));

        // Synced Kyoto valley mist along distant water surfaces (pushed past 16m to avoid double-fog wash)
        if (uMistStrength > 0.001) {
          float camDist = length(cameraPosition - vWorldPos);
          float mistFac = clamp(smoothstep(16.0, 48.0, camDist) * uMistStrength * 0.80, 0.0, 0.22);
          finalCol = mix(finalCol, uMistColor, mistFac);
        }

        finalCol = min(finalCol, vec3(1.35, 1.12, 0.96));

        // Translucent enough looking down so swimming Koi_Fish_0..4 at Y=-0.22 read cleanly beneath Y=-0.16!
        float alpha = clamp(mix(0.48, 0.88, schlick) + depthVignette * 0.14, 0.46, 0.90);
        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!0}),uniforms:t}}function yn(e){let t={uTime:{value:0},uDayFactor:{value:0},uWinterWeight:{value:0},uOnsenSteaming:{value:1},uLanternDrive:{value:1},uReducedMotion:{value:0},uMistColor:e.uMistColor,uMistStrength:e.uMistStrength};return{material:new a({name:`Mat_JP_Onsen_Water_Shader`,uniforms:t,vertexShader:`
      uniform float uTime;
      uniform float uReducedMotion;
      uniform float uOnsenSteaming;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vUv = uv;
        float calm = mix(1.0, 0.18, uReducedMotion);
        float activity = mix(0.4, 1.0, uOnsenSteaming);

        vec2 onsenLocal = (position.xz);
        float wave = sin(onsenLocal.x * 3.5 + uTime * 1.45) * 0.004
                   + cos(onsenLocal.y * 4.1 - uTime * 1.25) * 0.003;
        vec3 nDir = length(normal) > 0.001 ? normalize(normal) : vec3(0.0, 1.0, 0.0);
        vec3 displaced = position + nDir * (wave * calm * activity);

        vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
        vWorldPos = worldPos.xyz;
        mat3 m3 = mat3(modelMatrix);
        vec3 c0 = m3[0];
        vec3 c1 = m3[1];
        vec3 c2 = m3[2];
        vec3 invSqN = vec3(
          dot(c0, c0) > 1e-6 ? normal.x / dot(c0, c0) : 0.0,
          dot(c1, c1) > 1e-6 ? normal.y / dot(c1, c1) : 0.0,
          dot(c2, c2) > 1e-6 ? normal.z / dot(c2, c2) : 0.0
        );
        vec3 wn = m3 * invSqN;
        vWorldNormal = length(wn) > 1e-5 ? normalize(wn) : vec3(0.0, 1.0, 0.0);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uDayFactor;
      uniform float uWinterWeight;
      uniform float uOnsenSteaming;
      uniform float uLanternDrive;
      uniform float uReducedMotion;
      uniform vec3 uMistColor;
      uniform float uMistStrength;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      ${Z}

      void main() {
        float calm = mix(1.0, 0.18, uReducedMotion);
        float activity = mix(0.35, 1.0, uOnsenSteaming);
        float t = uTime * calm;

        // Centered relative to Prop_Onsen_Pool [-12.6, 0.22, -10.8] (approx 5.4m x 4.6m)
        vec2 poolLocal = (vWorldPos.xz - vec2(-12.6, -10.8)) / vec2(2.35, 1.95);
        float dist = clamp(length(poolLocal), 0.0, 1.15);

        // Steamy swirling geothermal mineral currents
        vec2 swirlUv = poolLocal * 2.2 + vec2(sin(t * 0.35 + poolLocal.y * 1.8), cos(t * 0.31 - poolLocal.x * 1.6)) * 0.28;
        float mineralA = jpFbm3(swirlUv + vec2(t * 0.08, -t * 0.06));
        float mineralB = jpFbm3(swirlUv * 1.65 - vec2(t * 0.11, t * 0.07));
        float mineralSwirl = clamp(mineralA * 0.58 + mineralB * 0.42, 0.0, 1.0);

        // Soft thermal convection rings from bamboo kakehi spout
        float spoutDist = length(vWorldPos.xz - vec2(-13.6, -11.9));
        float spoutRipples = sin(spoutDist * 11.0 - t * 2.4) * exp(-spoutDist * 0.55);

        vec2 grad = (poolLocal / max(length(poolLocal), 0.04)) * cos(dist * 10.0 - t * 1.6) * 0.024
                  + vec2(cos(swirlUv.x * 5.2 + t), sin(swirlUv.y * 5.2 - t)) * 0.022;
        vec3 baseN = normalize(vWorldNormal);
        vec3 N = normalize(baseN + vec3(-grad.x, 0.0, grad.y) * calm * activity);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndotv, 0.0001), 3.2);

        // Translucent dark smoky mineral geothermal spring so golden floating Yuzu & lantern shimmer shine!
        vec3 jadeDeep = mix(vec3(0.018, 0.058, 0.072), vec3(0.065, 0.20, 0.21), uDayFactor);
        vec3 turquoiseMilky = mix(vec3(0.045, 0.135, 0.148), vec3(0.16, 0.36, 0.35), uDayFactor);
        vec3 steamCream = vec3(0.24, 0.34, 0.36);

        vec3 waterCol = mix(jadeDeep, turquoiseMilky, smoothstep(0.25, 0.82, mineralSwirl));
        waterCol = mix(waterCol, steamCream, smoothstep(0.66, 0.94, mineralSwirl) * 0.24 * activity);

        // Subtle submerged mineral/amber glow around volcanic boulder shelf (never opaque mint!)
        float rimBand = smoothstep(0.42, 0.80, dist) * (1.0 - smoothstep(0.85, 1.08, dist));
        float pulse = 0.88 + 0.12 * sin(t * 1.3);
        vec3 tealSubGlow = vec3(0.14, 0.68, 0.66) * rimBand * 0.18 * activity * pulse;
        vec3 amberSubGlow = vec3(1.04, 0.58, 0.18) * (exp(-dist * dist * 2.2) * 0.20 + rimBand * 0.26) * activity * pulse * (1.0 - 0.52 * uDayFactor);

        // Crisp warm golden lantern shimmer across Onsen ripples from flanking stone lanterns
        vec3 onsenLanternA = normalize(vec3(-14.6, 1.05, -9.8) - vWorldPos);
        vec3 onsenLanternB = normalize(vec3(-10.4, 1.05, -7.8) - vWorldPos);
        float onsenSpecA = pow(max(dot(N, normalize(onsenLanternA + V)), 0.0001), 54.0) * exp(-length(vec2(-14.6, -9.8) - vWorldPos.xz) * 0.30);
        float onsenSpecB = pow(max(dot(N, normalize(onsenLanternB + V)), 0.0001), 62.0) * exp(-length(vec2(-10.4, -7.8) - vWorldPos.xz) * 0.28);
        vec3 lanternShimmer = vec3(1.24, 0.68, 0.22) * (onsenSpecA * 1.05 + onsenSpecB * 0.82) * uLanternDrive * (1.0 - 0.58 * uDayFactor);

        // Specular & cool blue-hour sky sheen
        vec3 skyRefl = mix(vec3(0.10, 0.20, 0.34), vec3(0.42, 0.60, 0.74), uDayFactor);
        vec3 lightDir = normalize(mix(vec3(-0.32, 0.75, -0.52), vec3(0.42, 0.82, 0.36), uDayFactor));
        float spec = pow(max(dot(N, normalize(lightDir + V)), 0.0001), 72.0) * (0.20 + 0.26 * uDayFactor);

        vec3 finalCol = mix(waterCol + tealSubGlow + amberSubGlow, skyRefl, fresnel * 0.36)
          + skyRefl * (spec + max(spoutRipples, 0.0) * 0.08)
          + lanternShimmer;
        finalCol *= (1.0 - 0.32 * smoothstep(0.84, 1.06, dist));

        // Synced Kyoto valley mist (pushed past 16m to avoid double-fog wash)
        if (uMistStrength > 0.001) {
          float camDist = length(cameraPosition - vWorldPos);
          float mistFac = clamp(smoothstep(16.0, 48.0, camDist) * uMistStrength * 0.75, 0.0, 0.22);
          finalCol = mix(finalCol, uMistColor, mistFac);
        }

        finalCol = min(finalCol, vec3(1.24, 1.12, 1.06));

        float alpha = clamp(mix(0.52, 0.80, fresnel) + smoothstep(0.65, 0.95, mineralSwirl) * 0.04, 0.50, 0.82);
        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!0}),uniforms:t}}function bn(e){let n=At(742913),r=new v,i=new Float32Array(132),o=new Float32Array(176),c=new Float32Array(176);for(let e=0;e<ct;e++){let t=e/ct*Math.PI*2+(n()-.5)*.45,r=Math.sqrt(n())*1.45,a=Math.cos(t)*r*1.15,s=Math.sin(t)*r*.92;i[e*3]=0,i[e*3+1]=0,i[e*3+2]=0,o[e*4]=(e+n()*.8)/ct,o[e*4+1]=.14+n()*.08,o[e*4+2]=44+n()*28,o[e*4+3]=n()*Math.PI*2,c[e*4]=a,c[e*4+1]=s,c[e*4+2]=.14+n()*.14,c[e*4+3]=n()*Math.PI*2}r.setAttribute(`position`,new m(i,3)),r.setAttribute(`aSteam`,new m(o,4)),r.setAttribute(`aSpawn`,new m(c,4)),r.setDrawRange(0,e?lt:ct),r.boundingSphere=new t(new C(0,.85,0),3.6);let l={uMotionTime:{value:0},uDayFactor:{value:0},uWinterWeight:{value:0},uSteamBoost:{value:1},uOnsenSteaming:{value:1},uReducedMotion:{value:0},uPixelRatio:{value:typeof window<`u`?Math.min(window.devicePixelRatio||1,1.5):1}},u=new a({name:`Mat_JP_Onsen_Steam_Points`,uniforms:l,vertexShader:`
      attribute vec4 aSteam;
      attribute vec4 aSpawn;

      uniform float uMotionTime;
      uniform float uSteamBoost;
      uniform float uOnsenSteaming;
      uniform float uReducedMotion;
      uniform float uPixelRatio;

      varying float vLife;
      varying float vSeed;

      void main() {
        float steamActive = clamp(uOnsenSteaming, 0.0, 1.0);
        if (steamActive <= 0.002) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vLife = 0.0;
          vSeed = 0.0;
          return;
        }

        float t = mod(uMotionTime * aSteam.y + aSteam.x, 1.0);
        vLife = t;
        vSeed = aSteam.w;

        float calm = mix(1.0, 0.25, uReducedMotion);
        float w = uMotionTime * 0.55 * calm + aSteam.w;

        float riseY = pow(max(t, 0.0001), 0.88) * 1.68;
        float driftScale = smoothstep(0.0, 0.65, t);
        vec3 offset = vec3(
          aSpawn.x + (sin(t * 5.4 + w) * aSpawn.z + pow(max(t, 0.0001), 1.3) * 0.26) * driftScale * calm,
          riseY,
          aSpawn.y + (cos(t * 4.8 + aSpawn.w) * aSpawn.z - pow(max(t, 0.0001), 1.25) * 0.14) * driftScale * calm
        );

        vec4 mvPos = modelViewMatrix * vec4(position + offset, 1.0);
        float coldGrow = mix(0.92, 1.44, clamp((uSteamBoost - 1.0) / 1.45, 0.0, 1.0));
        float lifeGrow = 0.55 + 0.72 * pow(max(t, 0.0001), 0.65);
        float distScale = clamp(12.0 / max(1.8, -mvPos.z), 0.35, 2.2);
        gl_PointSize = clamp(aSteam.z * lifeGrow * coldGrow * distScale * uPixelRatio * (0.65 + 0.35 * steamActive), 6.0, 134.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      uniform float uDayFactor;
      uniform float uSteamBoost;
      uniform float uOnsenSteaming;

      varying float vLife;
      varying float vSeed;

      ${Z}

      void main() {
        float steamActive = clamp(uOnsenSteaming, 0.0, 1.0);
        if (steamActive <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        if (r2 >= 0.25) discard;

        float radial = smoothstep(0.25, 0.02, r2);
        float lifeEnv = smoothstep(0.0, 0.18, vLife) * pow(max(1.0 - smoothstep(0.26, 1.0, vLife), 0.0001), 1.3);

        vec2 nUv = p * 4.4 + vec2(vSeed * 1.1, vLife * -2.6);
        float vapor = jpFbm3(nUv);
        float wisp = smoothstep(0.26, 0.86, vapor * 0.75 + radial * 0.35);

        float maxSteamAlpha = mix(0.44, 0.58, smoothstep(1.5, 2.4, uSteamBoost));
        float alpha = clamp(radial * lifeEnv * wisp * 0.25 * uSteamBoost * steamActive, 0.0, maxSteamAlpha);
        if (alpha <= 0.002) discard;

        vec3 warmGeothermal = vec3(0.92, 0.88, 0.82);
        vec3 coolMistNight = vec3(0.68, 0.80, 0.90);
        vec3 dayMist = vec3(0.90, 0.94, 0.97);
        vec3 topCol = mix(coolMistNight, dayMist, uDayFactor);
        vec3 col = mix(warmGeothermal, topCol, smoothstep(0.06, 0.58, vLife));

        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,blending:1,toneMapped:!0}),d=new s(r,u);return d.name=`Japan_Onsen_Steam`,d.position.set(st[0],st[1],st[2]),d.renderOrder=12,d.frustumCulled=!1,{points:d,geometry:r,material:u,uniforms:l}}var xn=new y(`#ffb8cf`),Sn=new y(`#74ae6e`),Cn=new y(`#de6138`),wn=new y(`#cbd7e6`),Tn=new y(`#95c26c`),En=new y(`#3b7644`),Dn=new y(`#d83f20`),On=new y(`#9aa8b8`),kn=new y(`#5a8846`),An=new y(`#477139`),jn=new y(`#52683a`),Mn=new y(`#647f76`),Nn=new y(`#355e3c`),Pn=new y(`#284c31`),Fn=new y(`#24422c`),In=new y(`#486862`),Ln=new y,Rn=new C,zn=new S,Bn=new C;function Vn(e,t,n,r,i,a){let o=e-Math.floor(e),s=o*o*(3-2*o);return e<1?a.lerpColors(t,n,s):e<2?a.lerpColors(n,r,s):e<3?a.lerpColors(r,i,s):a.lerpColors(i,t,s)}function Q(e){return e.name=`japan_lightmap`,e.channel=1,e.colorSpace=``,e.flipY=!1,e.generateMipmaps=!0,e.minFilter=T,e.magFilter=x,e.wrapS=w,e.wrapT=w,e.needsUpdate=!0,e}async function Hn(e,t,n,r){if(t)try{return{texture:Q(await e.loadAsync(n)),variant:`mobile-webp`}}catch{}try{return{texture:Q(await e.loadAsync(r)),variant:`webp`}}catch{return{texture:null,variant:`none`}}}function Un(e){let t=`${e.parent?.name||``} ${e.name||``}`;return t.includes(`_Frame`)?!1:t.includes(`Enrich_Tea_Noren`)||t.includes(`Enrich_Onsen_Noren`)||t.includes(`Enrich_Shrine_Nobori`)}async function Wn(e,t,n,r){if(t)try{return{gltf:await e.loadAsync(n),variant:`mobile`}}catch{}try{return{gltf:await e.loadAsync(r),variant:`desktop`}}catch{return null}}function $(e){return e===`panorama`||e===`torii_vending`||e===`tea_zen`||e===`inari_shrine`||e===`onsen_bamboo`||e===`nordic_cabin`}function Gn(e,t){return Array.isArray(e)&&e.length>=3&&Number.isFinite(Number(e[0]))&&Number.isFinite(Number(e[1]))&&Number.isFinite(Number(e[2]))?[Number(e[0]),Number(e[1]),Number(e[2])]:t}function Kn(e){let t=e.getObjectByName(`Japan_Cameras_POIs`);if(!t)return{hydrated:!1,groupName:`Japan_Cameras_POIs`,cameras:{},cameraList:[],pois:{},poiList:[],nodes:{}};e.updateMatrixWorld(!0);let n=new C,r={},i=new Map,a=new Map,o=new Map,s={},c=[];for(let e=0;e<t.children.length;e++){let l=t.children[e],u=l.name||``;if(!u||(l.getWorldPosition(n),!Number.isFinite(n.x)||!Number.isFinite(n.y)||!Number.isFinite(n.z)))continue;let d=[n.x,n.y,n.z],f=l.userData&&typeof l.userData==`object`?{...l.userData}:{};r[u]={name:u,position:d,userData:f};let p=/^Cam_Story_(\d+)$/.exec(u);if(p){let e=Number.parseInt(p[1],10);i.set(e,{name:u,pos:d,userData:f});continue}let m=/^Cam_Target_(\d+)$/.exec(u);if(m){let e=Number.parseInt(m[1],10);a.set(e,{name:u,pos:d,userData:f});let t=f.chapterId;$(t)&&o.set(t,{name:u,pos:d})}else if(u.startsWith(`POI_`)){let e=f.poiId,t=re(u),n=A(e)?e:t?.id??null;if(!n)continue;let r=ne[n],i=$(f.chapterId)?f.chapterId:r.chapterId,a=Gn(f.halfExtents,r.halfExtents),o=Number(f.fov),l={poiId:n,nodeName:u,chapterId:i,center:d,position:d,halfExtents:a,fov:Number.isFinite(o)&&o>15&&o<90?o:r.focusFov,userData:f};s[n]=l,c.push(l)}}let l={},u=[],d=Array.from(i.keys()).sort((e,t)=>e-t);for(let e=0;e<d.length;e++){let t=d[e],n=i.get(t),r=n.userData.chapterId,s=$(r)?r:ie[t]??null;if(!s)continue;let c=a.get(t)??o.get(s);if(!c)continue;let f=Number(n.userData.fov),p=Number.isFinite(f)&&f>15&&f<90?f:42,m={index:t,chapterId:s,cameraNode:n.name,targetNode:c.name,pos:n.pos,target:c.pos,fov:p,userData:n.userData};l[s]=m,u.push(m)}return t.visible=!1,{hydrated:u.length>0||c.length>0,groupName:`Japan_Cameras_POIs`,cameras:l,cameraList:u,pois:s,poiList:c,nodes:r}}async function qn(e,t){let n=t?.qualityMode===`eco`||t?.qualityMode===void 0&&t?.isMobile===!0,r=jt(`models/japan_sanctuary_mobile.glb`,e),i=jt(`models/japan_sanctuary.glb`,e),a=jt(`textures/japan_lightmap_mobile.webp`,e),s=jt(`textures/japan_lightmap.webp`,e),c=null,l={texture:null,variant:`none`};try{await ee.ready;let e=new k;e.setMeshoptDecoder(ee);let t=new o,[u,d]=await Promise.all([Wn(e,n,r,i),Hn(t,n,a,s)]);c=u,l=d}catch{return null}if(!c)return l.texture?.dispose(),null;let{gltf:u,variant:d}=c,f=l.texture,m=l.variant,h=f!==null,g=h?null:dn(),_=f??g,v={uMotionTime:{value:0},uDayFactor:{value:0},uWinterWeight:{value:0},uLanternDrive:{value:1},uMatsuriBoost:{value:0},uHasLightmap:{value:+!!h},uLanternBounceStrength:{value:n?3.55:3.25},uSkyBounceColor:{value:Ht.clone()},uSkyBounceStrength:{value:Jt},uRimColor:{value:Yt.clone()},uRimStrength:{value:.15},uMistColor:{value:en.clone()},uMistStrength:{value:.18},uReducedMotion:{value:0},uChochinPulse:{value:0}},y=u.scene;y.name=`Japan_Sanctuary_Root`,y.updateMatrixWorld(!0);let x=Kn(y),S={},w=new Set;for(let e of tt){let t=y.getObjectByName(e);t&&(S[e]=t,w.add(t))}let T=y.getObjectByName(`Col_Japan_Floors`)??null,O=y.getObjectByName(`Col_Japan_Blockers`)??null,ne=y.getObjectByName(`Japan_Foliage`)??null,A=y.getObjectByName(`Japan_Dynamic`)??null,re=y.getObjectByName(`Japan_Water`)??null,ie=y.getObjectByName(`Japan_Emissive`)??null;T&&(T.visible=!1),O&&(O.visible=!1);let j=[],ae=[],M=new Set,N=new Set,oe=new Map,P=new Set,se=[],ce=new Map,le=new Map,ue=[],de=new Set,fe=[],pe=!1,me=null,he=(e,t)=>{if(!t)return!1;let n=e;for(;n;){if(n===t)return!0;n=n.parent}return!1},ge=e=>{let t=e;for(;t;){if(w.has(t))return!0;t=t.parent}return!1};y.traverse(e=>{if(!(e instanceof b))return;let t=e.name||``,r=e.parent?.name||``,i=he(e,T)||t.startsWith(`Col_Japan_Floor`)||r.startsWith(`Col_Japan_Floor`),a=he(e,O)||t.startsWith(`Col_Japan_Blocker`)||r.startsWith(`Col_Japan_Blocker`);if(i||a){e.visible=!1,e.castShadow=!1,e.receiveShadow=!1,i&&!M.has(e)?(M.add(e),j.push(e)):a&&!N.has(e)&&(N.add(e),ae.push(e));return}let o=Pt(e),s=Ft(e);if(!o&&!s){if(Array.isArray(e.material)){let t=!1,n=e.material.map(e=>{let n=It(e,oe,P,!1);return n!==e&&(t=!0),n});t&&(e.material=n)}else if(e.material){let t=It(e.material,oe,P,!1);t!==e.material&&(e.material=t)}}if(s){e.castShadow=!1,e.receiveShadow=!1;return}if(o){e.castShadow=!1,e.receiveShadow=!0,e.renderOrder=2;for(let t of Mt(e.material))t.transparent=!0,t.depthWrite=!1,t.forceSinglePass=!0,t instanceof p&&t.name.includes(`Glass_Vending`)&&(t.vertexColors=!1,t.side=0,!Array.isArray(e.material)&&e.geometry&&e.geometry.getAttribute(`color`)&&e.geometry.deleteAttribute(`color`));return}let c=he(e,ie),l=he(e,A),u=t.startsWith(`Collectible_Crane_`)||r.startsWith(`Collectible_Crane_`),d=t.startsWith(`Koi_Fish_`)||r.startsWith(`Koi_Fish_`),f=!1,m=Mt(e.material),h=[],g=!1;for(let i=0;i<m.length;i++){let a=m[i],o=a.name||``,s=zt(e,o);if(s!==null&&a instanceof p&&(c||u||o.startsWith(`Mat_JP_Emissive`)||o===`Mat_JP_Detail_Emissive`||a.emissiveIntensity>.25)){f=!0;let i=t.includes(`Chochin`)||r.includes(`Chochin`),o=i?`chochin::${a.uuid}`:`${s}::${a.uuid}`,c=ce.get(o);if(!c){c=a.clone(),c.name=`${a.name||`Mat_JP_Emissive`}__${i?`chochin`:s}`,delete c.userData.__japanLookdevPatched,c.onBeforeCompile=D.prototype.onBeforeCompile;let e=c.map!==null&&c.emissiveMap!==null;c.toneMapped=e?!0:n,e&&pn(c,_,v,i?un:ln,!0),ce.set(o,c),se.push({material:c,bucket:s,baseColor:c.emissive.clone(),baseIntensity:Math.max(.6,c.emissiveIntensity||1)})}c.map&&c.emissiveMap&&!Array.isArray(e.material)&&e.geometry?.getAttribute(`color`)&&e.geometry.deleteAttribute(`color`),h.push(c),c!==a&&(g=!0)}else h.push(a)}if(g&&(e.material=Array.isArray(e.material)?h:h[0]),f||c||u||d){e.castShadow=!1,e.receiveShadow=!0;for(let t of Mt(e.material))t.transparent&&(t.forceSinglePass=!0);return}if(Un(e)){pe=!0;let t=Mt(e.material),n=!1,r=t.map(e=>{if(!(e instanceof p)||!e.map)return e;let t=le.get(e.uuid);return t||(t=e.clone(),t.name=`${e.name||`Mat_JP_Sanctuary_Art`}__fabric`,delete t.userData.__japanLookdevPatched,t.onBeforeCompile=D.prototype.onBeforeCompile,pn(t,_,v,new E(.16,1,1,.62),!1),le.set(e.uuid,t)),n=!0,t});n&&(e.material=Array.isArray(e.material)?r:r[0])}let y=he(e,ne),x=!Array.isArray(e.material);for(let n of Mt(e.material)){if(!(n instanceof p))continue;let r=n.name||``;if(r.includes(`Gold_Brass`)){n.vertexColors&&(n.vertexColors=!1,n.color.r>.95&&n.color.g>.95&&n.color.b>.95&&n.color.setHex(0xcfa24a)),x&&e.geometry&&e.geometry.getAttribute(`color`)&&e.geometry.deleteAttribute(`color`);continue}let i=y||n.alphaTest>0?Bt(e,r,y):null;if(i)de.has(n)||(de.add(n),ue.push({material:n,bucket:i}),mn(n,v)),n.alphaTest>0&&(n.side=2);else if(n.map&&!n.transparent&&n.alphaTest===0){if(x&&e.geometry&&e.geometry.getAttribute(`color`)&&e.geometry.deleteAttribute(`color`),!n.userData.__japanLookdevPatched){let e=fn(r,t,!1);r.includes(`Sanctuary_Art`)&&!r.includes(`__fabric`)&&(e.y=0,me=e),pn(n,_,v,e,!1)}}else if(!n.map&&!n.transparent&&n.alphaTest===0&&n.vertexColors&&!n.userData.__japanLookdevPatched){let e=fn(r,t,!1);e.y=0,pn(n,_,v,e,!1)}}let S=`${r} ${t}`,C=!1;for(let e=0;e<Dt.length;e++)if(S.includes(Dt[e])){C=!0;break}let w=!y&&Mt(e.material).every(e=>Et.has(e.name||``));if(e.castShadow=!C&&!w,e.receiveShadow=!0,!l&&!ge(e)&&!S.includes(`Japan_Arch_Bridge`)&&!S.includes(`Bridge`)&&!S.includes(`Plinth`)&&!S.includes(`Terrain`)&&!S.includes(`Ground`)&&!S.includes(`Stair`)&&!S.includes(`Terrace`)){let t=e.geometry;if(t&&(t.boundingBox||t.computeBoundingBox(),t.boundingBox&&!t.boundingBox.isEmpty())){zn.copy(t.boundingBox).applyMatrix4(e.matrixWorld),zn.getCenter(Bn);let n=zn.max.x-zn.min.x,r=zn.max.z-zn.min.z;(y||n<4.5&&r<4.5)&&fe.push({mesh:e,cx:Bn.x,cy:Bn.y,cz:Bn.z,culled:!1})}}}),!pe&&me!==null&&(me.y=1);for(let e of P)e.dispose();P.clear();let F=Rt(re??void 0,y,`Japan_Koi_Pond_Water`),I=vn(v);F&&(F.material=I.material,F.castShadow=!1,F.receiveShadow=!1,F.renderOrder=2);let _e=Rt(re??void 0,y,`Japan_Onsen_Water`),L=yn(v);_e&&(_e.material=L.material,_e.castShadow=!1,_e.receiveShadow=!1,_e.renderOrder=2);let ve=20.2,ye=13.4,be=21.6,xe=(e,t,n)=>{if(n.isPerspectiveCamera){let e=n.matrixWorld.elements;ve=e[12],ye=e[13],be=e[14]}},R=_n();R.uniforms.uHasLightmap.value=+!!h,R.mesh.onBeforeRender=xe,y.add(R.mesh);let Se=!1;y.traverse(e=>{if(!Se&&e instanceof b&&e!==R.mesh&&e.visible){let t=e.onBeforeRender;e.onBeforeRender=(n,r,i,a,o,s)=>{t&&t.call(e,n,r,i,a,o,s),xe(n,r,i)},Se=!0}});let z=bn(n);z.points.visible=!n,y.add(z.points);let Ce=Fe(n,{mountOnMobile:!1});Ce.attachTo(y);let we=Rt(ie??void 0,y,`Emissive_JP_Vending_Display`),Te=we?et(we):null,Ee=Rt(S.Prop_Vending_Machine,y,`Vending_Showcase_Glass`),De=Rt(ie??void 0,y,`Emissive_JP_Onsen_Glow`),Oe=Rt(re??void 0,y,`Japan_Water_Trickles_Glass`),ke=Rt(S.Prop_Shishi_Odoshi,y,`Shishi_Odoshi_Stand`),Ae=Rt(S.Prop_Jizo_Shrine,y,`Jizo_Shrine_Sculpt`),B=Lt(A??void 0,y,`Furin_WindChime_Pivot`),je=B?B.rotation.x:0,Me=B?B.rotation.z:0,V=Lt(A??void 0,y,`Ukibune_Sake_Tray_Pivot`),Ne=V?V.position.y:.22,Pe=V?V.rotation.x:0,Ie=V?V.rotation.z:0,Le=[];for(let e=0;e<5;e++){let t=Lt(A??void 0,y,`Koi_Fish_${e}`);if(!t)continue;let n=null;if(t.parent&&t.parent!==y){t.parent.updateMatrixWorld(!0);let e=t.parent.matrixWorld.elements;(e[12]!==0||e[13]!==0||e[14]!==0||e[0]!==1||e[5]!==1||e[10]!==1)&&(n=t.parent.matrixWorld.clone().invert())}t.rotation.order=`YXZ`,Le.push({node:t,parentInv:n,phaseOffset:e/5*Math.PI*2,speed:.34+e*.045,rxScale:.56+e%3*.19,rzScale:.62+(e+1)%3*.16,figureEightMix:e%2==0?.32:.14,baseY:rt-e%3*.015,swimWiggleFreq:7.2+e*.7})}let H=Lt(S.Prop_Shishi_Odoshi,y,`Shishi_Arm_Pivot`),Re=`x`,ze=0,Be=0;if(H){ze=H.rotation.x,Be=H.rotation.z;let e=0,t=0;H.traverse(n=>{if(n instanceof b&&n.geometry){n.geometry.boundingBox||n.geometry.computeBoundingBox();let r=n.geometry.boundingBox;r&&!r.isEmpty()&&(e=Math.max(e,r.max.x-r.min.x),t=Math.max(t,r.max.z-r.min.z))}}),(e>0||t>0)&&(Re=t>=e?`x`:`z`)}let U=Lt(S.Prop_Inari_Shrine,y,`Shrine_Suzu_Pivot`),Ve=U?U.rotation.x:0,He=U?U.rotation.z:0,Ue=[],We=[],Ge=new C;for(let e=0;e<8;e++){let t=Lt(A??void 0,y,`Collectible_Crane_${e}`);t&&(t.getWorldPosition(Ge),Number.isFinite(Ge.x)&&Number.isFinite(Ge.z)&&We.push([Ge.x,Ge.y,Ge.z]),Ue.push({index:e,node:t}))}Ue.length;let Ke=!1,qe=0,W=0,Je=0,Ye=0,Xe=0,Ze=0,G=0,K=-1,q=-1,Qe=0,$e=0,J=-1,At=0,Nt=0,X=0,hn=0,gn=0,Z=1,Q=0,$=1,Gn=-999,qn=null,Jn=null,Yn=null,Xn=null,Zn=!1,Qn=!0,$n=!0,er={fireflyIntensity:1,koiRippleBoost:1};return{root:y,assetVariant:d,lightmapVariant:m,hasLightmap:h,props:S,floorColliderMeshes:j,blockerColliderMeshes:ae,cranePositions:We,blenderAnchors:x,hasFurinPivot:B!==null,hasUkibunePivot:V!==null,hasLiveVendingDisplay:Te!==null,triggerToriiLanternWave:()=>{K=0,R.uniforms.uWaveAge.value=0},triggerFurinChime:()=>{q=0,Qe=ht},triggerShishiClack:()=>{Xe=dt,$e=gt},triggerSuzuBell:()=>{Ze=1,G=.04,Nt=bt,X=3.85,Ce.triggerInariFireflyBurst()},triggerOnsenSurge:()=>{J=0},selectVendingDrink:e=>{Number.isFinite(e)&&(hn=Math.trunc(e),gn=hn,At=yt,Te?.selectDrink(hn))},triggerCraneBurst:e=>{},update:e=>{let t=0;if(!Ke)Ke=!0,qe=e.time,W=e.time,Je=e.time,Ye=e.time,Z=+!!e.lanternsLit,Q=+!!e.matsuriFestival,$=+!!e.onsenSteaming,e.dt>0&&(t=Math.min(e.dt,.1));else{let n=e.dt>0?e.dt:Math.max(0,e.time-qe);t=Math.min(Math.max(n,0),.1),qe=e.time}let n=e.reducedMotion?.15:1;W+=t*n,K>=0&&(K+=t,K>=ft&&(K=-1)),q>=0&&(q+=t,q>=pt&&(q=-1)),Qe>0&&(Qe=Math.max(0,Qe-t)),$e>0&&($e=Math.max(0,$e-t)),J>=0&&(J+=t,J>=_t&&(J=-1)),At>0&&(At=Math.max(0,At-t)),Nt>0&&(Nt=Math.max(0,Nt-t)),X>0&&(X=Math.max(0,X-t));let r=Qe>0?Math.sin(Qe/ht*Math.PI):0,i=$e>0?Y(0,.45,gt-$e)*Y(0,1.15,$e):0,a=J>=0?Y(0,.35,J)*(1-Y(3.4,_t,J)):0,o=At>0?Math.sin(At/yt*Math.PI*.5):0,s=Nt>0?Math.sin(Nt/bt*Math.PI):0,c=K>=0?Y(0,.25,K)*(1-Y(1.725,ft,K)):0;Je+=t*n*(1+1.35*i);let l=e.timePhase!==void 0&&Number.isFinite(e.timePhase)?te(e.timePhase):null,u=l!==null&&(Math.abs(l.phase-.6)<1e-4||Math.abs(l.phase-.06)<1e-4)&&Math.abs(Ot(e.dayFactor)-l.dayFactor)>.01,d=Ot(l!==null&&!u?l.dayFactor:e.dayFactor),f=l!==null&&!u?cn(l.phase,sn):null,p=kt(e.seasonValue),m=p<2?0:p<=3?Y(2.15,2.95,p):1-Y(3.05,3.88,p),h=p>=1&&p<=3?1-Math.min(1,Math.abs(p-2)):0,g=e.viewMode===`isometric`,_=e.singlePass&&g;for(let e=0;e<Le.length;e++){let t=Le[e].node;t.visible===g&&(t.visible=!g)}U&&U.visible===g&&(U.visible=!g),H&&H.visible===g&&(H.visible=!g),B&&B.visible===g&&(B.visible=!g),Ee&&Ee.visible===g&&(Ee.visible=!g),De&&De.visible===g&&(De.visible=!g),Oe&&Oe.visible===g&&(Oe.visible=!g),ke&&ke.visible===g&&(ke.visible=!g),Ae&&Ae.visible===g&&(Ae.visible=!g),V&&V.visible===_&&(V.visible=!_),_e&&_e.visible===_&&(_e.visible=!_);let y=e.viewMode===`interior`&&Math.abs(e.playerPos[0])<4.5&&e.playerPos[2]>-3.4&&e.playerPos[2]<2.2;if(y){Zn=!0;let t=e.playerPos[0],n=e.playerPos[1],r=e.playerPos[2];for(let e=0;e<fe.length;e++){let i=fe[e],a=i.cx-t,o=i.cy-n,s=i.cz-r,c=a*a+o*o+s*s>xt;i.culled!==c&&(i.culled=c,i.mesh.visible=!c)}}else if(Zn){Zn=!1;for(let e=0;e<fe.length;e++){let t=fe[e];t.culled&&(t.culled=!1,t.mesh.visible=!0)}}let b=+!!e.lanternsLit,x=+!!e.matsuriFestival,S=+!!e.onsenSteaming;if(t>0){let e=1-Math.exp(-t*5);Z+=(b-Z)*e,Q+=(x-Q)*e,$+=(S-$)*e}else Z=b,Q=x,$=S;let C=f!==null&&l!==null?Ot(Math.max(l.lanternIntensity,+f.blueHour+f.midnight*1+f.dusk*.68+f.dawn*.24)):1-.72*d,w=Z*C,T=.24+.86*(1-d*.85),E=$*(.35+.65*Math.max(1-d,f?f.dusk*.6:0))*(1+.45*a);R.uniforms.uTime.value=W,R.uniforms.uLanternDrive.value=w,R.uniforms.uVendingDrive.value=T,R.uniforms.uOnsenDrive.value=E,R.uniforms.uMatsuriBoost.value=Q,R.uniforms.uReducedMotion.value=+!!e.reducedMotion,R.uniforms.uWaveAge.value=K,R.uniforms.uChochinPulse.value=r,R.uniforms.uVendingPulse.value=o,R.uniforms.uShrinePulse.value=s,R.uniforms.uOnsenPulse.value=a;let D=K>=0||r>.004||o>.004||s>.004||a>.004;R.mesh.visible=D||w>.004||T>.004||E>.004;let O=Math.floor(p)%4,k=(O+1)%4,ee=p-Math.floor(p);nn.copy(Kt[O]),rn.copy(Kt[k]),nn.lerp(rn,ee);let ne=qt[O]*(1-ee)+qt[k]*ee,A=Jt+m*.1,re=A+(ne-A)*d,ie=e.singlePass?3.55:3.25,j=d;if(v.uSkyBounceColor.value.copy(Ht).lerp(nn,d),v.uRimColor.value.copy(Yt).lerp($t,d),f&&l){f.midnight>.001&&(v.uSkyBounceColor.value.lerp(Ut,f.midnight*.78),v.uRimColor.value.lerp(Xt,f.midnight*.72)),f.dawn>.001&&(v.uSkyBounceColor.value.lerp(Wt,f.dawn*.58),v.uRimColor.value.lerp(Zt,f.dawn*.7)),f.dusk>.001&&(v.uSkyBounceColor.value.lerp(Gt,f.dusk*.72),v.uRimColor.value.lerp(Qt,f.dusk*.78));let e=+f.blueHour+Math.max(.55,l.skyBounceWeight/.22)*f.midnight+.94*f.dawn+1*f.noon+.84*f.dusk;re*=e;let t=+f.blueHour+Math.min(1.16,l.warmGiWeight*.98)*f.midnight+.65*f.dawn+.55*f.noon+(1.22+.14*l.goldenFactor)*f.dusk;ie*=t,j=Ot(d-f.dusk*.34)}v.uMotionTime.value=W,v.uDayFactor.value=j,v.uWinterWeight.value=m,v.uLanternDrive.value=Z,v.uMatsuriBoost.value=Q,v.uLanternBounceStrength.value=ie+c*.62+r*.22,v.uSkyBounceStrength.value=re,v.uRimStrength.value=(.15+.06*m)*(1-.68*j)*(f?1+.16*f.midnight+.24*f.dusk:1),e.skyMistColor?v.uMistColor.value.copy(e.skyMistColor):(an.copy(en).lerp(tn,d),v.uMistColor.value.copy(an)),v.uMistStrength.value=(.18+.04*Math.max(h,m))*(1-.72*j),v.uReducedMotion.value=+!!e.reducedMotion,v.uChochinPulse.value=r;let ae=qn!==e.singlePass;qn=e.singlePass;let M=e.singlePass?.92:1.75,N=Ot(C);for(let t=0;t<se.length;t++){let n=se[t],i=n.material.emissiveMap!==null;if(ae&&(n.material.toneMapped=i?!0:e.singlePass),i){let t=.65+.55*N,i=e.singlePass?1.05:1.28;if(n.bucket===`vending`)n.material.emissiveIntensity=Math.min(i,t*1.12);else{let e=n.material.name.includes(`__chochin`)?1+r*.14+c*.12:1+c*.16,a=Z*(1+.22*Q)*e;n.material.emissiveIntensity=Math.min(i,Math.max(.28,a*t*1.15))}}else if(n.bucket===`lantern`){let e=Z*(.24+.88*N)*(1+.35*Q+.26*c);n.material.emissiveIntensity=n.baseIntensity*e*M}else if(n.bucket===`vending`){let t=(.55+.65*N)*(1+.22*o);n.material.emissiveIntensity=n.baseIntensity*t*(e.singlePass?.88:1.35)}else if(n.bucket===`onsen`){let e=(.88+.12*Math.sin(W*1.4))*(1+.25*a);n.material.emissiveIntensity=n.baseIntensity*$*e*(.55+.65*N)*M}else{let t=.82+.18*Math.sin(W*2.6);n.material.emissiveIntensity=n.baseIntensity*t*(e.singlePass?.95:1.45)}}I.uniforms.uTime.value=W,I.uniforms.uDayFactor.value=j,I.uniforms.uWinterWeight.value=m,I.uniforms.uLanternDrive.value=Z*(.4+.75*N)*(1+.22*c),I.uniforms.uMatsuriBoost.value=Q,I.uniforms.uKoiSurge.value=i,I.uniforms.uReducedMotion.value=+!!e.reducedMotion,L.uniforms.uTime.value=W,L.uniforms.uDayFactor.value=j,L.uniforms.uWinterWeight.value=m,L.uniforms.uOnsenSteaming.value=Math.min(1.4,$*(1+.38*a)),L.uniforms.uLanternDrive.value=Z*(.35+.75*N),L.uniforms.uReducedMotion.value=+!!e.reducedMotion;let oe=e.cameraPos?e.cameraPos[0]:ve,P=e.cameraPos?e.cameraPos[1]:ye,ce=e.cameraPos?e.cameraPos[2]:be;on.set(oe,P,ce);let le=e.activeDrinkIndex??e.vendingDrinkIndex;if(le!==void 0&&Number.isFinite(le)){let e=Math.trunc(le);e!==gn&&(hn=e,gn=e,At=yt)}Te&&Te.update(t,e.time,on,hn,d,e.isIdle===!0,e.reducedMotion,!1);let de=oe-st[0],pe=P-st[1],me=ce-st[2],he=de*de+pe*pe+me*me;if(!Qn&&he>St?Qn=!0:Qn&&he<Ct&&(Qn=!1),y||_||Qn&&!(a>.02&&he<1296)||$<=.004)z.points.visible&&(z.points.visible=!1);else{Jn!==e.isMobile&&(Jn=e.isMobile,z.geometry.setDrawRange(0,e.isMobile?lt:ct)),Ye+=t*n*(1+.45*a);let r=(1+.45*m+.2*h)*(1+1.2*a);z.uniforms.uMotionTime.value=Ye,z.uniforms.uDayFactor.value=d,z.uniforms.uWinterWeight.value=m,z.uniforms.uSteamBoost.value=r,z.uniforms.uOnsenSteaming.value=$,z.uniforms.uReducedMotion.value=+!!e.reducedMotion,z.uniforms.uPixelRatio.value=typeof window<`u`?Math.min(window.devicePixelRatio||1,1.5):1,z.points.visible||(z.points.visible=!0)}let ge=oe*oe+P*P+ce*ce;!$n&&ge>wt?$n=!0:$n&&ge<Tt&&($n=!1);let F=e.singlePass;(Yn!==F||Xn!==g)&&(Yn=F,Xn=g,Ce.setMobileMode(F,g));let xe=F||y||!(X>0&&!F)&&g&&(e.isMobile||Qn&&$n);if(Ce.points.parent!==null){let t=!xe;if(Ce.points.visible!==t&&(Ce.points.visible=t),t){let t=f!==null&&l!==null?Ot(Math.max(l.fireflyIntensity,f.dusk*.48)):1-Y(.08,.35,d);er.fireflyIntensity=t,er.koiRippleBoost=1+.85*i,Ce.update(e.time,d,p,e.reducedMotion,er)}}if(Math.abs(p-Gn)>.002){Gn=p;for(let e=0;e<ue.length;e++){let t=ue[e];t.bucket===`sakura`?Vn(p,xn,Sn,Cn,wn,Ln):t.bucket===`maple`?Vn(p,Tn,En,Dn,On,Ln):t.bucket===`bamboo`?Vn(p,kn,An,jn,Mn,Ln):Vn(p,Nn,Pn,Fn,In,Ln),t.material.color.copy(Ln)}}if(H&&(Xe=(Xe+t)%ut,H.visible&&!y)){let e=0;if(Xe<dt)e=-.18+Xe/dt*.34;else{let t=Ot((Xe-dt)/1.5499999999999998);if(t<.2){let n=t/.2;e=.16+n*n*.44}else if(t<.45){let n=(t-.2)/.25;e=.6-.84*Math.sin(n*Math.PI*.5)}else{let n=(t-.45)/.55,r=Math.exp(-n*5.2)*Math.sin(n*Math.PI*3.5)*.14;e=-.24+n*.06+r}}let t=(Re===`x`?ze:Be)+e;Re===`x`?Math.abs(H.rotation.x-t)>1e-5&&(H.rotation.x=t):Math.abs(H.rotation.z-t)>1e-5&&(H.rotation.z=t)}if(U&&Ze>.001){if(G+=t,Ze*=Math.exp(-t*2.35),U.visible){let e=Ze*.42*Math.sin(G*11.5),t=Ze*.14*Math.cos(G*8.4);U.rotation.x=Ve+e,U.rotation.z=He+t}Ze<=.001&&(Ze=0,U.rotation.x=Ve,U.rotation.z=He)}if(B&&B.visible&&!y){let t=e.reducedMotion?.22:1,n=0,r=0;if(q>=0){let t=mt*(e.reducedMotion?.45:1);n=t*Math.exp(-2.4*q)*Math.sin(11.5*q),r=.6*t*Math.exp(-2.6*q)*Math.cos(9.8*q)}let i=(.055*Math.sin(1.7*W+.6)+.025*Math.sin(3.9*W))*t+n,a=.032*Math.cos(1.3*W)*t+r;B.rotation.z=Me+i,B.rotation.x=je+a}if(V&&V.visible&&!y){let t=e.reducedMotion?.22:1,n=0,r=0;if(J>=0){let t=e.reducedMotion?.45:1,i=Math.exp(-1.8*J)*t;n=vt*i*Math.sin(7.2*J),r=.088*i*Math.cos(6.4*J)}let i=.012*Math.sin(1.9*W)*t+n,a=.026*Math.sin(1.45*W+.8)*t+r,o=.022*Math.cos(1.18*W+.3)*t+r*.72;V.position.y=Ne+i,V.rotation.x=Pe+a,V.rotation.z=Ie+o}if(!y&&!g&&Le.length>0){let e=.14+.08*i;for(let t=0;t<Le.length;t++){let n=Le[t];if(!n.node.visible)continue;let r=Je*n.speed+n.phaseOffset,i=at*n.rxScale,a=ot*n.rzScale,o=n.figureEightMix,s=Math.sin(r),c=Math.cos(r),l=Math.sin(r*2),u=Math.cos(r*2),d=nt+i*s,f=it+a*((1-o)*c+o*l),p=n.baseY+Math.sin(Je*1.4+n.phaseOffset)*.012,m=i*c,h=a*(-(1-o)*s+o*2*u),g=Math.atan2(m,h),_=Math.sin(Je*n.swimWiggleFreq+n.phaseOffset)*e;n.parentInv?(Rn.set(d,p,f).applyMatrix4(n.parentInv),n.node.position.copy(Rn)):n.node.position.set(d,p,f),n.node.rotation.y=g+_,n.node.rotation.z=_*.35}}if(Ue.length>0&&e.collectedCranes&&e.collectedCranes.length>0)for(let e=0;e<Ue.length;e++){let t=Ue[e];t.node.visible=!0}},dispose:()=>{let e=new Set,t=new Set,n=new Set;y.remove(R.mesh),y.remove(z.points),Te?.dispose(),Ce.dispose(),R.dispose(),I.material.dispose(),L.material.dispose(),z.geometry.dispose(),z.material.dispose(),y.traverse(r=>{if(r instanceof b){r.geometry&&!e.has(r.geometry)&&(e.add(r.geometry),r.geometry.dispose());for(let e of Mt(r.material))Vt(e,t,n)}}),f&&!n.has(f)&&(n.add(f),f.dispose()),g&&!n.has(g)&&(n.add(g),g.dispose())}}}export{qn as t};