import * as THREE from 'three';
import type { LoadedIslandWorld, SharedEnvUniforms } from '../types/world.ts';
import { FILM_GRADE_GLSL, SURFACE_LIGHTNING_GLSL } from './envUniforms.ts';
import { patchFoliageMaterials } from './foliageWind.ts';

const patchedIslandMaterials = new WeakSet<THREE.Material>();

const WORLD_POS_VERT_PARS = /* glsl */ `
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
`;

const WORLD_POS_VERT_BODY = /* glsl */ `
#include <worldpos_vertex>
vec4 cpWp = vec4( transformed, 1.0 );
vec3 cpWn = objectNormal;
#ifdef USE_BATCHING
  cpWp = batchingMatrix * cpWp;
  cpWn = mat3( batchingMatrix ) * cpWn;
#endif
#ifdef USE_INSTANCING
  cpWp = instanceMatrix * cpWp;
  cpWn = mat3( instanceMatrix ) * cpWn;
#endif
cpWp = modelMatrix * cpWp;
vCpWorldPos = cpWp.xyz;
vCpWorldNormal = normalize( mat3( modelMatrix ) * cpWn );
`;

const LIGHTMAPPED_FRAG_PARS = /* glsl */ `
uniform float uTime;
uniform vec3 uDaySkyTint;
uniform vec3 uNightWarmTint;
uniform vec3 uHorizonColor;
uniform vec3 uSkyMid;
uniform vec3 uSunGlowColor;
uniform vec4 uEnvWeights;
uniform vec4 uWeather;
uniform vec4 uMeltZones[ 6 ];
uniform float uBakedAOStrength;
uniform float uRainWetness;
uniform float uBlueprintMix;
uniform float uBpAccent;
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;

float cpHash21( vec2 p ) {
  p = fract( p * vec2( 123.34, 456.21 ) );
  p += dot( p, p + 45.32 );
  return fract( p.x * p.y );
}

float cpNoise2( vec2 p ) {
  vec2 i = floor( p );
  vec2 f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix(
    mix( cpHash21( i ), cpHash21( i + vec2( 1.0, 0.0 ) ), f.x ),
    mix( cpHash21( i + vec2( 0.0, 1.0 ) ), cpHash21( i + vec2( 1.0, 1.0 ) ), f.x ),
    f.y
  );
}

float cpPuddleFbm( vec2 p ) {
  return cpNoise2( p * 0.55 ) * 0.65 + cpNoise2( mat2( 0.8, -0.6, 0.6, 0.8 ) * p * 1.35 ) * 0.35;
}
${SURFACE_LIGHTNING_GLSL}
${FILM_GRADE_GLSL}
`;

const TERRAIN_EXTRA_FRAG_PARS = /* glsl */ `
uniform float uTideOffset;
uniform vec3 uShallowWaterColor;
uniform float uWaterIrradiance;
`;

const ARCH_EXTRA_FRAG_PARS = /* glsl */ `
uniform vec3 uSunDir;
uniform float uNightWeight;
uniform vec2 uArchMicro;
`;

const TERRAIN_MICRO_COLOR_GLSL = /* glsl */ `
float cpMossMask = 0.0;
float cpTideWet = 0.0;
float cpBasaltRough = 0.0;
float cpSlope = 1.0 - smoothstep( 0.58, 0.90, abs( vCpWorldNormal.y ) );
float cpStrataY = vCpWorldPos.y * 4.2 + ( cpNoise2( vCpWorldPos.xz * 0.38 ) - 0.5 ) * 0.36;
float cpBand = sin( cpStrataY * 3.14159 ) * 0.55
             + sin( cpStrataY * 7.4 + 1.3 ) * 0.30
             + ( cpNoise2( vec2( cpStrataY * 1.9, ( vCpWorldPos.x - vCpWorldPos.z ) * 0.55 ) ) - 0.5 ) * 0.45;
vec2 cpColUv = vec2( vCpWorldPos.x * 0.85 + vCpWorldPos.z * 0.48, vCpWorldPos.z * 0.85 - vCpWorldPos.x * 0.48 );
float cpColTone = mix( cpNoise2( cpColUv * 1.15 ), cpHash21( floor( cpColUv ) ), 0.45 ) - 0.5;
float cpColSeam = ( 1.0 - smoothstep( 0.0, 0.085, min( fract( cpColUv.x ), 1.0 - fract( cpColUv.x ) ) ) ) * cpSlope;
float cpBasaltLuma = clamp(
  1.0 + ( cpBand * 0.095 + cpColTone * 0.105 - cpColSeam * 0.075 ) * ( 0.35 + 0.65 * cpSlope )
  + ( cpNoise2( vCpWorldPos.xz * 3.1 ) - 0.5 ) * 0.055,
  0.85,
  1.16
);
diffuseColor.rgb *= cpBasaltLuma * mix(
  vec3( 0.96, 0.99, 1.05 ),
  vec3( 1.04, 1.00, 0.96 ),
  clamp( 0.5 + cpColTone * 0.8 + cpBand * 0.35, 0.0, 1.0 )
);
cpBasaltRough = -cpBand * 0.045 + cpColSeam * 0.055;
float cpCrev = ( 1.0 - smoothstep( 0.32, 0.78, cpLm.r ) )
             * smoothstep( 0.35, 0.68, vCpWorldNormal.y )
             * smoothstep( 0.38 + uTideOffset, 0.72 + uTideOffset, vCpWorldPos.y );
cpMossMask = cpCrev
           * ( 0.45 + 0.55 * smoothstep( 0.34, 0.74, cpNoise2( vCpWorldPos.xz * 1.45 + vec2( vCpWorldPos.y * 0.9 ) ) ) )
           * ( 1.0 - uWeather.x * 0.65 )
           * ( 1.0 - uBlueprintMix );
diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.055, 0.115, 0.042 ), cpMossMask * 0.58 );
float cpTideWave = ( cpNoise2( vCpWorldPos.xz * 1.85 ) - 0.5 ) * 0.05;
float cpTideDry = smoothstep( 0.02 + uTideOffset, 0.56 + uTideOffset, vCpWorldPos.y + cpTideWave );
cpTideWet = ( 1.0 - cpTideDry ) * smoothstep( -0.35, -0.02, vCpWorldPos.y ) * ( 1.0 - uBlueprintMix );
diffuseColor.rgb *= mix( 0.46, 1.0, cpTideDry );
`;

const ARCH_MICRO_COLOR_GLSL = /* glsl */ `
float cpArchRough = 0.0;
if ( uArchMicro.x > 0.01 ) {
  float cpVW = 1.0 - smoothstep( 0.65, 0.90, abs( vCpWorldNormal.y ) );
  float cpRow = floor( vCpWorldPos.y / 0.45 );
  float cpAlong = ( abs( vCpWorldNormal.x ) > abs( vCpWorldNormal.z ) ? vCpWorldPos.z : vCpWorldPos.x ) / 1.15 + mod( cpRow, 2.0 ) * 0.5;
  float cpBlk = cpHash21( vec2( floor( cpAlong ), cpRow ) ) - 0.5;
  float cpVein = cpNoise2( vec2( cpAlong * 1.6, vCpWorldPos.y * 14.0 + cpBlk * 3.0 ) ) - 0.5;
  float cpJnt = max(
    1.0 - smoothstep( 0.0, 0.032, min( fract( vCpWorldPos.y / 0.45 ), 1.0 - fract( vCpWorldPos.y / 0.45 ) ) ),
    1.0 - smoothstep( 0.0, 0.016, min( fract( cpAlong ), 1.0 - fract( cpAlong ) ) )
  ) * cpVW;
  diffuseColor.rgb *= clamp( 1.0 + ( cpBlk * 0.068 + cpVein * 0.038 - cpJnt * 0.032 ) * uArchMicro.x, 0.955, 1.045 )
                    * mix( vec3( 0.99, 0.995, 1.01 ), vec3( 1.015, 1.00, 0.985 ), clamp( 0.5 + cpBlk, 0.0, 1.0 ) );
  cpArchRough = ( cpVein * 0.05 + cpJnt * 0.04 ) * uArchMicro.x;
} else if ( uArchMicro.y > 0.01 ) {
  float cpDeck = smoothstep( 0.55, 0.85, abs( vCpWorldNormal.y ) );
  vec2 cpGUv = mix(
    vec2( ( vCpWorldPos.x + vCpWorldPos.z ) * 8.5, vCpWorldPos.y * 1.4 ),
    vec2( vCpWorldPos.x * 1.25, vCpWorldPos.z * 7.8 ),
    cpDeck
  );
  float cpPlk = cpHash21( vec2( floor( cpGUv.x * mix( 1.0, 0.5, cpDeck ) ), floor( cpGUv.y * 0.45 ) ) ) - 0.5;
  float cpFib = sin( cpGUv.x * 4.2 + cpNoise2( cpGUv * 1.15 ) * 5.0 ) * 0.5;
  diffuseColor.rgb *= clamp( 1.0 + ( cpPlk * 0.062 + cpFib * 0.032 ) * uArchMicro.y, 0.955, 1.045 )
                    * mix( vec3( 0.985, 0.99, 1.01 ), vec3( 1.02, 0.995, 0.975 ), clamp( 0.5 + cpPlk, 0.0, 1.0 ) );
  cpArchRough = cpFib * 0.04 * uArchMicro.y;
}
`;

function buildSeasonColorFragment(isTerrain: boolean): string {
  const wallDamp = isTerrain ? '0.90' : '0.93';
  const puddleGain = isTerrain ? '1.0' : '0.72';
  const microChunk = isTerrain ? TERRAIN_MICRO_COLOR_GLSL : ARCH_MICRO_COLOR_GLSL;
  const tideSnowMask = isTerrain ? ' * ( 1.0 - cpTideWet )' : '';
  return /* glsl */ `
#include <color_fragment>
vec3 cpLm = vec3( 1.0, 0.5, 0.0 );
#ifdef USE_LIGHTMAP
  cpLm = texture2D( lightMap, vLightMapUv ).rgb;
#endif
${microChunk}
float cpSnowMask = 0.0;
float cpPuddleMask = 0.0;
if ( uWeather.x > 0.004 ) {
  float cpUpMask = smoothstep( 0.54, 0.84, vCpWorldNormal.y );
  float cpSeaGuard = smoothstep( 0.10, 0.40, vCpWorldPos.y );
  float cpEdgeNoise = 0.075 * sin( vCpWorldPos.x * 2.4 + vCpWorldPos.z * 2.1 )
                    + 0.045 * cos( vCpWorldPos.x * 5.3 - vCpWorldPos.z * 4.7 );
  float cpMelt = 0.0;
  for ( int i = 0; i < 6; i++ ) {
    vec3 dp = vCpWorldPos - uMeltZones[ i ].xyz;
    float d2 = dot( dp.xz, dp.xz ) * uMeltZones[ i ].w + ( dp.y * dp.y ) * ( uMeltZones[ i ].w * 0.28 ) + cpEdgeNoise;
    cpMelt = max( cpMelt, 1.0 - smoothstep( 0.28, 1.0, d2 ) );
  }
  cpSnowMask = clamp( cpUpMask * cpSeaGuard * uWeather.x * ( 1.0 - cpMelt * 0.96 )${tideSnowMask}, 0.0, 1.0 );
  float cpMeltRim = smoothstep( 0.12, 0.58, cpMelt ) * ( 1.0 - smoothstep( 0.68, 0.96, cpMelt ) ) * cpUpMask * uWeather.x${tideSnowMask};
  diffuseColor.rgb *= mix( 1.0, 0.78, cpMeltRim );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.76, 0.82, 0.90 ), cpSnowMask );
}
if ( uRainWetness > 0.004 ) {
  float cpNoSnow = 1.0 - smoothstep( 0.12, 0.30, cpSnowMask );
  float cpFlat = smoothstep( 0.65, 0.88, vCpWorldNormal.y );
  float cpFbm = cpPuddleFbm( vCpWorldPos.xz );
  float cpPool = smoothstep( 0.44, 0.66, cpFbm );
  cpPuddleMask = clamp( cpFlat * ( 0.18 + 0.82 * cpPool ) * cpNoSnow * ${puddleGain}, 0.0, 1.0 );
  float cpWallDamp = smoothstep( 0.20, 0.65, vCpWorldNormal.y ) * ( 1.0 - cpFlat ) * cpNoSnow;
  diffuseColor.rgb *= mix( 1.0, 0.62, cpPuddleMask * uRainWetness );
  diffuseColor.rgb *= mix( 1.0, ${wallDamp}, cpWallDamp * uRainWetness );
}
`;
}

function buildSeasonRoughnessFragment(isTerrain: boolean): string {
  if (isTerrain) {
    return /* glsl */ `
#include <roughnessmap_fragment>
roughnessFactor = clamp( roughnessFactor + cpBasaltRough, 0.68, 0.94 );
roughnessFactor = mix( roughnessFactor, 0.92, cpMossMask * 0.50 );
if ( uWeather.x > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.84, cpSnowMask );
}
roughnessFactor = mix( roughnessFactor, 0.14, cpTideWet * 0.92 );
if ( uRainWetness > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.22, cpPuddleMask * uRainWetness );
}
`;
  }
  return /* glsl */ `
#include <roughnessmap_fragment>
if ( abs( cpArchRough ) > 1e-4 ) {
  roughnessFactor = clamp( roughnessFactor + cpArchRough, 0.12, 0.95 );
}
if ( uWeather.x > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.84, cpSnowMask );
}
if ( uRainWetness > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.22, cpPuddleMask * uRainWetness );
}
`;
}

const CYCLES_LIGHTS_FRAGMENT_MAPS = /* glsl */ `
float cpBakedAo = 1.0;
float cpWarmLm = 0.0;
#if defined( RE_IndirectDiffuse )
  #ifdef USE_LIGHTMAP
    cpBakedAo = mix( 1.0, cpLm.r, uBakedAOStrength );
    cpWarmLm = cpLm.b;
    vec3 cpDayIrr = cpLm.g * uDaySkyTint * uEnvWeights.x * 2.35;
    float cpBreath = 1.0 + 0.05 * sin( uTime * 1.45 + vCpWorldPos.x * 0.73 + vCpWorldPos.z * 0.91 )
                                * sin( uTime * 0.68 + vCpWorldPos.y * 1.1 );
    vec3 cpWarmIrr = cpWarmLm * uNightWarmTint * ( uEnvWeights.y + uEnvWeights.w ) * 3.35 * cpBreath * ( 1.0 + 0.16 * cpPuddleMask * uRainWetness );
    irradiance += ( cpDayIrr + cpWarmIrr ) * lightMapIntensity;
  #endif
  #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
    #if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
      iblIrradiance += getIBLIrradiance( geometryNormal );
    #endif
  #endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
  vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
  radiance += iblRadiance;
#endif
`;

const CYCLES_AOMAP_MODULATION = /* glsl */ `
#include <aomap_fragment>
#ifdef USE_LIGHTMAP
  reflectedLight.indirectDiffuse *= cpBakedAo;
  #if defined( USE_ENVMAP ) && defined( STANDARD )
    float cpDotNV = saturate( dot( geometryNormal, geometryViewDir ) );
    reflectedLight.indirectSpecular *= computeSpecularOcclusion( cpDotNV, cpBakedAo, material.roughness );
  #endif
#endif
`;

const TERRAIN_OPAQUE_EXTRA_GLSL = /* glsl */ `
if ( cpTideWet > 0.01 && uBlueprintMix < 0.995 ) {
  vec3 cpTn = gl_FrontFacing ? normalize( vCpWorldNormal ) : -normalize( vCpWorldNormal );
  float cpTOm = max( 1.0 - max( dot( cpTn, normalize( cameraPosition - vCpWorldPos ) ), 0.0 ), 0.0 );
  outgoingLight += uHorizonColor * ( cpTOm * cpTOm * cpTOm * sqrt( cpTOm ) * cpTideWet * 0.14 );
}
if ( vCpWorldPos.y > -0.05 + uTideOffset && vCpWorldPos.y < 0.52 + uTideOffset && cpTideWet > 0.01 && vCpWorldNormal.y < 0.56 && uWaterIrradiance > 0.25 && uBlueprintMix < 0.995 ) {
  float cpCH = smoothstep( -0.04 + uTideOffset, 0.08 + uTideOffset, vCpWorldPos.y )
             * ( 1.0 - smoothstep( 0.14 + uTideOffset, 0.50 + uTideOffset, vCpWorldPos.y ) )
             * ( 0.25 + 0.75 * cpTideWet );
  float cpCDay = smoothstep( 0.25, 0.85, uWaterIrradiance ) * ( 1.0 - uWeather.z * 0.65 ) * ( 1.0 - uBlueprintMix );
  vec2 cpCUv = vec2( vCpWorldPos.x * 1.35 + vCpWorldPos.z * 1.15, vCpWorldPos.y * 2.6 - uTime * 0.62 );
  float cpC1 = sin( cpCUv.x * 3.1 + sin( cpCUv.y * 2.4 + uTime * 0.85 ) * 1.4 );
  float cpC2 = cos( ( vCpWorldPos.z * 1.45 - vCpWorldPos.x * 1.10 ) * 2.8 - cpCUv.y * 1.9 + uTime * 0.55 );
  float cpCBase = clamp( 1.0 - abs( cpC1 + cpC2 ) * 0.58, 0.0, 1.0 );
  float cpCBase2 = cpCBase * cpCBase;
  float cpShim = ( cpCBase2 * cpCBase2 ) * ( 0.65 + 0.35 * cpNoise2( cpCUv * 1.4 + vec2( uTime * 0.25, 0.0 ) ) );
  vec3 cpCausTint = mix( uShallowWaterColor, mix( uHorizonColor, uSunGlowColor, 0.55 ), 0.25 );
  outgoingLight += cpCausTint * ( cpShim * cpCH * ( 1.0 - smoothstep( 0.25, 0.55, vCpWorldNormal.y ) ) * cpCDay * ( 0.45 + 0.55 * cpBakedAo ) * 0.24 );
}
outgoingLight = applyFilmGrade(
  applySurfaceLightning( outgoingLight, vCpWorldNormal, cpBakedAo, clamp( cpPuddleMask * uRainWetness + cpTideWet * 0.5, 0.0, 1.0 ), uBlueprintMix ),
  uFilmGrade,
  uBlueprintMix
);
`;

const ARCH_OPAQUE_EXTRA_GLSL = /* glsl */ `
float cpGoldW = smoothstep( -0.08, 0.06, uSunDir.y ) * ( 1.0 - smoothstep( 0.24, 0.52, uSunDir.y ) );
float cpDuskW = smoothstep( 0.20, 0.58, uNightWeight ) * ( 1.0 - smoothstep( 0.78, 0.95, uNightWeight ) );
float cpRimEnv = clamp( cpGoldW + cpDuskW * 0.65, 0.0, 1.0 ) * ( 1.0 - uWeather.z * 0.60 ) * ( 1.0 - uBlueprintMix );
if ( cpRimEnv > 0.01 ) {
  vec3 cpRN = gl_FrontFacing ? normalize( vCpWorldNormal ) : -normalize( vCpWorldNormal );
  float cpROm = max( 1.0 - max( dot( cpRN, normalize( cameraPosition - vCpWorldPos ) ), 0.0 ), 1e-5 );
  float cpRF = pow( cpROm, 3.4 );
  float cpSunA = 0.35 + 0.65 * smoothstep( -0.25, 0.85, dot( cpRN, normalize( uSunDir ) ) );
  outgoingLight += mix( uHorizonColor * 1.15, uSunGlowColor * 1.25, cpGoldW / max( cpGoldW + cpDuskW * 0.65, 1e-3 ) )
                 * ( cpRF * cpSunA * cpRimEnv * ( 0.35 + 0.65 * cpBakedAo ) * 0.26 );
}
outgoingLight = applyFilmGrade(
  applySurfaceLightning( outgoingLight, vCpWorldNormal, cpBakedAo, cpPuddleMask * uRainWetness, uBlueprintMix ),
  uFilmGrade,
  uBlueprintMix
);
`;

function buildLightmappedOpaqueFragment(isTerrain: boolean): string {
  const extraChunk = isTerrain ? TERRAIN_OPAQUE_EXTRA_GLSL : ARCH_OPAQUE_EXTRA_GLSL;
  return /* glsl */ `
if ( uRainWetness > 0.004 && cpPuddleMask > 0.004 && uBlueprintMix < 0.995 ) {
  vec3 cpWetN = normalize( vCpWorldNormal );
  if ( !gl_FrontFacing ) cpWetN = -cpWetN;
  vec3 cpWetV = normalize( cameraPosition - vCpWorldPos );
  float cpWetF = pow( 1.0 - max( dot( cpWetN, cpWetV ), 0.0 ), 3.2 );
  float cpRainRip = 0.90 + 0.10 * sin( vCpWorldPos.x * 11.0 + uTime * 5.2 ) * cos( vCpWorldPos.z * 11.0 - uTime * 4.6 );
  vec3 wetSkyRefl = mix( uHorizonColor, uSkyMid, 0.35 ) * ( 0.55 + 0.65 * cpWetF );
  vec3 wetWarmRefl = uNightWarmTint * cpWarmLm * ( 0.85 + 0.90 * cpWetF ) * clamp( uEnvWeights.y, 0.25, 1.8 );
  float cpWetLum = max( dot( outgoingLight, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.0 );
  float cpWetKnee = 1.0 / ( 1.0 + cpWetLum * 1.5 );
  vec3 cpPuddleBoost = ( wetSkyRefl * 0.42 + wetWarmRefl * 0.52 ) * ( cpRainRip * cpPuddleMask * uRainWetness * ( 1.0 - uBlueprintMix ) * cpWetKnee );
  outgoingLight += min( cpPuddleBoost, vec3( 0.20 ) );
  // Gentle specular highlight shoulder on rain puddles so direct lightning/key GGX never clips to #FFFFFF
  vec3 cpPudOver = max( outgoingLight - vec3( 1.05 ), vec3( 0.0 ) );
  outgoingLight -= cpPudOver * ( cpPudOver / ( cpPudOver + vec3( 0.55 ) ) ) * ( cpPuddleMask * uRainWetness * ( 1.0 - uBlueprintMix ) );
}
${extraChunk}
if ( uBlueprintMix > 0.001 ) {
  vec3 bpN = normalize( vCpWorldNormal );
  if ( !gl_FrontFacing ) bpN = -bpN;
  vec3 bpV = normalize( cameraPosition - vCpWorldPos );
  vec3 bpPaper = vec3( 0.010, 0.036, 0.105 ) * ( 0.74 + 0.26 * cpBakedAo )
               + vec3( 0.006, 0.016, 0.036 ) * clamp( bpN.y, 0.0, 1.0 );
  float yS = vCpWorldPos.y * 2.0;
  float yLine = ( 1.0 - smoothstep( 0.0, max( fwidth( yS ), 1e-4 ) * 1.35, abs( fract( yS - 0.5 ) - 0.5 ) ) )
              * ( 1.0 - smoothstep( 0.92, 0.99, abs( bpN.y ) ) );
  vec2 gXZ = abs( fract( vCpWorldPos.xz - 0.5 ) - 0.5 ) / max( fwidth( vCpWorldPos.xz ), vec2( 1e-4 ) );
  float deckGrid = ( 1.0 - min( min( gXZ.x, gXZ.y ), 1.0 ) ) * smoothstep( 0.82, 0.96, abs( bpN.y ) ) * 0.26;
  float fresnelChalk = smoothstep( 0.22, 0.78, pow( 1.0 - clamp( abs( dot( bpN, bpV ) ), 0.0, 1.0 ), 2.6 ) ) * 0.80;
  float lmGold = clamp( uBpAccent * 0.55 + cpWarmLm * 0.45, 0.0, 1.0 );
  vec3 bpCol = bpPaper
             + vec3( 0.56, 0.86, 0.98 ) * clamp( yLine * 0.72 + deckGrid + fresnelChalk, 0.0, 1.0 )
             + vec3( 0.92, 0.58, 0.16 ) * ( lmGold * ( 0.35 + 0.45 * fresnelChalk ) );
  outgoingLight = mix( outgoingLight, bpCol, uBlueprintMix );
}
#include <opaque_fragment>
`;
}

const ACCENT_FRAG_PARS = /* glsl */ `
uniform float uBlueprintMix;
uniform float uBpAccent;
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
${SURFACE_LIGHTNING_GLSL}
${FILM_GRADE_GLSL}
`;

const ACCENT_BLUEPRINT_OPAQUE = /* glsl */ `
outgoingLight = applyFilmGrade(
  applySurfaceLightning( outgoingLight, vCpWorldNormal, 0.85, 0.15, uBlueprintMix ),
  uFilmGrade,
  uBlueprintMix
);
if ( uBlueprintMix > 0.001 ) {
  vec3 bpN = normalize( vCpWorldNormal );
  if ( !gl_FrontFacing ) bpN = -bpN;
  vec3 bpV = normalize( cameraPosition - vCpWorldPos );
  vec3 bpPaper = vec3( 0.010, 0.036, 0.105 ) + vec3( 0.006, 0.016, 0.036 ) * clamp( bpN.y, 0.0, 1.0 );
  float yS = vCpWorldPos.y * 2.0;
  float yLine = ( 1.0 - smoothstep( 0.0, max( fwidth( yS ), 1e-4 ) * 1.35, abs( fract( yS - 0.5 ) - 0.5 ) ) )
              * ( 1.0 - smoothstep( 0.92, 0.99, abs( bpN.y ) ) );
  float fresnelChalk = smoothstep( 0.22, 0.78, pow( 1.0 - clamp( abs( dot( bpN, bpV ) ), 0.0, 1.0 ), 2.6 ) ) * 0.80;
  float lmGold = clamp( uBpAccent * 0.30, 0.0, 1.0 );
  vec3 bpCol = bpPaper
             + vec3( 0.56, 0.86, 0.98 ) * clamp( yLine * 0.58 + fresnelChalk, 0.0, 1.0 )
             + vec3( 0.92, 0.58, 0.16 ) * ( lmGold * ( 0.35 + 0.45 * fresnelChalk ) );
  outgoingLight = mix( outgoingLight, bpCol, uBlueprintMix );
}
#include <opaque_fragment>
`;

const GLASS_FRAG_PARS = /* glsl */ `
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform float uWaterIrradiance;
uniform float uBlueprintMix;
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
${SURFACE_LIGHTNING_GLSL}
${FILM_GRADE_GLSL}
`;

const GLASS_FRESNEL_OPAQUE = /* glsl */ `
vec3 cpGlassV = normalize( cameraPosition - vCpWorldPos );
vec3 cpGlassN = normalize( vCpWorldNormal );
if ( !gl_FrontFacing ) cpGlassN = -cpGlassN;
float cpGlassF = pow( 1.0 - max( dot( cpGlassN, cpGlassV ), 0.0 ), 4.0 );
vec3 cpSkyEdge = mix( uHorizonColor, uSkyMid, 0.45 ) * ( 0.32 + 0.58 * uWaterIrradiance );
outgoingLight += cpSkyEdge * ( cpGlassF * 0.34 );
diffuseColor.a = clamp( diffuseColor.a + cpGlassF * 0.24, 0.0, 0.92 );
outgoingLight = applyFilmGrade(
  applySurfaceLightning( outgoingLight, cpGlassN, 0.90, 0.45, uBlueprintMix ),
  uFilmGrade,
  uBlueprintMix
);
if ( uBlueprintMix > 0.001 ) {
  float bpGlassEdge = pow( 1.0 - max( dot( cpGlassN, cpGlassV ), 0.0 ), 2.2 );
  vec3 bpGlassCol = mix( vec3( 0.012, 0.050, 0.145 ), vec3( 0.22, 0.74, 0.98 ), bpGlassEdge );
  outgoingLight = mix( outgoingLight, bpGlassCol, uBlueprintMix );
  diffuseColor.a = mix( diffuseColor.a, clamp( 0.24 + bpGlassEdge * 0.52, 0.0, 0.86 ), uBlueprintMix );
}
#include <opaque_fragment>
`;

function isTerrainMaterial(mat: THREE.MeshStandardMaterial): boolean {
  return mat.name === 'Mat_Basalt_Plinth' || mat.name === 'Mat_Basalt_Paver';
}

function getArchMicroWeights(name: string): THREE.Vector2 {
  if (name === 'Mat_Travertine_Wall') return new THREE.Vector2(1.0, 0.0);
  if (name === 'Mat_Cedar_Slat') return new THREE.Vector2(0.0, 1.0);
  if (name === 'Mat_Oak_Deck') return new THREE.Vector2(0.0, 0.85);
  if (name === 'Mat_Terracotta_Accent') return new THREE.Vector2(0.35, 0.0);
  return new THREE.Vector2(0.0, 0.0);
}

function patchLightmappedMaterial(
  mat: THREE.MeshStandardMaterial,
  lightmapTex: THREE.Texture,
  uniforms: SharedEnvUniforms,
): void {
  // Keep aoMap strictly null so HAS_AOMAP never permutes shader programs
  mat.aoMap = null;
  mat.lightMap = lightmapTex;
  mat.lightMapIntensity = 1.0;

  if (patchedIslandMaterials.has(mat)) {
    return;
  }
  patchedIslandMaterials.add(mat);

  const isTerrain = isTerrainMaterial(mat);
  const familyKey = isTerrain ? 'cp-terrain-v4' : 'cp-arch-v4';
  const extraPars = isTerrain ? TERRAIN_EXTRA_FRAG_PARS : ARCH_EXTRA_FRAG_PARS;
  const colorChunk = buildSeasonColorFragment(isTerrain);
  const roughnessChunk = buildSeasonRoughnessFragment(isTerrain);
  const opaqueChunk = buildLightmappedOpaqueFragment(isTerrain);
  const bpAccentUniform = { value: 0.0 };
  const archMicroUniform = { value: getArchMicroWeights(mat.name) };

  mat.customProgramCacheKey = () => familyKey;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uDaySkyTint = uniforms.uDaySkyTint;
    shader.uniforms.uNightWarmTint = uniforms.uNightWarmTint;
    shader.uniforms.uHorizonColor = uniforms.uHorizonColor;
    shader.uniforms.uSkyMid = uniforms.uSkyMid;
    shader.uniforms.uSunGlowColor = uniforms.uSunGlowColor;
    shader.uniforms.uEnvWeights = uniforms.uEnvWeights;
    shader.uniforms.uWeather = uniforms.uWeather;
    shader.uniforms.uMeltZones = uniforms.uMeltZones;
    shader.uniforms.uBakedAOStrength = uniforms.uBakedAOStrength;
    shader.uniforms.uRainWetness = uniforms.uRainWetness;
    shader.uniforms.uBlueprintMix = uniforms.uBlueprintMix;
    shader.uniforms.uBpAccent = bpAccentUniform;
    shader.uniforms.uTideOffset = uniforms.uTideOffset;
    shader.uniforms.uLightningFlash = uniforms.uLightningFlash;
    shader.uniforms.uFilmGrade = uniforms.uFilmGrade;

    if (isTerrain) {
      shader.uniforms.uShallowWaterColor = uniforms.uShallowWaterColor;
      shader.uniforms.uWaterIrradiance = uniforms.uWaterIrradiance;
    } else {
      shader.uniforms.uSunDir = uniforms.uSunDir;
      shader.uniforms.uNightWeight = uniforms.uNightWeight;
      shader.uniforms.uArchMicro = archMicroUniform;
    }

    shader.vertexShader = `${WORLD_POS_VERT_PARS}\n${shader.vertexShader}`.replace(
      '#include <worldpos_vertex>',
      WORLD_POS_VERT_BODY,
    );

    shader.fragmentShader = `${LIGHTMAPPED_FRAG_PARS}\n${extraPars}\n${shader.fragmentShader}`
      .replace('#include <color_fragment>', colorChunk)
      .replace('#include <roughnessmap_fragment>', roughnessChunk)
      .replace('#include <lights_fragment_maps>', CYCLES_LIGHTS_FRAGMENT_MAPS)
      .replace('#include <aomap_fragment>', CYCLES_AOMAP_MODULATION)
      .replace('#include <opaque_fragment>', opaqueChunk);
  };
  mat.needsUpdate = true;
}

export function patchAccentBlueprintMaterial(
  mat: THREE.MeshStandardMaterial,
  envUniforms: SharedEnvUniforms,
): void {
  mat.aoMap = null;
  if (patchedIslandMaterials.has(mat)) {
    return;
  }
  patchedIslandMaterials.add(mat);

  const bpAccentUniform = { value: 1.0 };
  mat.customProgramCacheKey = () => 'cp-accent-v4';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBlueprintMix = envUniforms.uBlueprintMix;
    shader.uniforms.uBpAccent = bpAccentUniform;
    shader.uniforms.uTideOffset = envUniforms.uTideOffset;
    shader.uniforms.uLightningFlash = envUniforms.uLightningFlash;
    shader.uniforms.uFilmGrade = envUniforms.uFilmGrade;

    shader.vertexShader = `${WORLD_POS_VERT_PARS}\n${shader.vertexShader}`.replace(
      '#include <worldpos_vertex>',
      WORLD_POS_VERT_BODY,
    );

    shader.fragmentShader = `${ACCENT_FRAG_PARS}\n${shader.fragmentShader}`.replace(
      '#include <opaque_fragment>',
      ACCENT_BLUEPRINT_OPAQUE,
    );
  };
  mat.needsUpdate = true;
}

function patchGlassMaterial(
  mat: THREE.MeshStandardMaterial,
  uniforms: SharedEnvUniforms,
): void {
  mat.transparent = true;
  mat.depthWrite = false;
  mat.side = THREE.DoubleSide;
  mat.forceSinglePass = true;
  mat.aoMap = null;

  if (mat.name === 'Mat_Glass_LowIron') {
    mat.roughness = 0.05;
    mat.metalness = 0.04;
    mat.opacity = 0.16;
  } else if (mat.name === 'Mat_Water_Onsen') {
    mat.roughness = 0.09;
    mat.metalness = 0.04;
    mat.opacity = 0.82;
  }

  if (patchedIslandMaterials.has(mat)) {
    return;
  }
  patchedIslandMaterials.add(mat);

  mat.customProgramCacheKey = () => 'cp-glass-v4';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSkyMid = uniforms.uSkyMid;
    shader.uniforms.uHorizonColor = uniforms.uHorizonColor;
    shader.uniforms.uWaterIrradiance = uniforms.uWaterIrradiance;
    shader.uniforms.uBlueprintMix = uniforms.uBlueprintMix;
    shader.uniforms.uTideOffset = uniforms.uTideOffset;
    shader.uniforms.uLightningFlash = uniforms.uLightningFlash;
    shader.uniforms.uFilmGrade = uniforms.uFilmGrade;

    shader.vertexShader = `${WORLD_POS_VERT_PARS}\n${shader.vertexShader}`.replace(
      '#include <worldpos_vertex>',
      WORLD_POS_VERT_BODY,
    );

    shader.fragmentShader = `${GLASS_FRAG_PARS}\n${shader.fragmentShader}`.replace(
      '#include <opaque_fragment>',
      GLASS_FRESNEL_OPAQUE,
    );
  };
  mat.needsUpdate = true;
}

export function patchIslandMaterials(
  world: LoadedIslandWorld & { accentMaterials?: THREE.MeshStandardMaterial[] },
  lightmapTex: THREE.Texture,
  uniforms: SharedEnvUniforms,
  isMobileEco: boolean,
): void {
  lightmapTex.channel = 1;
  lightmapTex.flipY = false;
  lightmapTex.colorSpace = THREE.NoColorSpace;

  for (let i = 0; i < world.lightmappedMaterials.length; i++) {
    patchLightmappedMaterial(world.lightmappedMaterials[i], lightmapTex, uniforms);
  }

  patchFoliageMaterials(world.foliageMeshes, uniforms, isMobileEco);

  for (let i = 0; i < world.glassMaterials.length; i++) {
    patchGlassMaterial(world.glassMaterials[i], uniforms);
  }

  if (world.accentMaterials) {
    for (let i = 0; i < world.accentMaterials.length; i++) {
      patchAccentBlueprintMaterial(world.accentMaterials[i], uniforms);
    }
  }
}
