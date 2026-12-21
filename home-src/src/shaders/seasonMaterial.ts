import * as THREE from 'three';
import type { LoadedIslandWorld, SharedEnvUniforms } from '../types/world.ts';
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
`;

function buildSeasonColorFragment(isTerrain: boolean): string {
  const wallDamp = isTerrain ? '0.90' : '0.93';
  const puddleGain = isTerrain ? '1.0' : '0.72';
  return /* glsl */ `
#include <color_fragment>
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
    cpMelt = max( cpMelt, smoothstep( 1.0, 0.28, d2 ) );
  }
  cpSnowMask = clamp( cpUpMask * cpSeaGuard * uWeather.x * ( 1.0 - cpMelt * 0.96 ), 0.0, 1.0 );
  float cpMeltRim = smoothstep( 0.12, 0.58, cpMelt ) * ( 1.0 - smoothstep( 0.68, 0.96, cpMelt ) ) * cpUpMask * uWeather.x;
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

function buildSeasonRoughnessFragment(): string {
  return /* glsl */ `
#include <roughnessmap_fragment>
if ( uWeather.x > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.84, cpSnowMask );
}
if ( uRainWetness > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.08, cpPuddleMask * uRainWetness );
}
`;
}

const CYCLES_LIGHTS_FRAGMENT_MAPS = /* glsl */ `
float cpBakedAo = 1.0;
float cpWarmLm = 0.0;
#if defined( RE_IndirectDiffuse )
  #ifdef USE_LIGHTMAP
    vec3 cpLm = texture2D( lightMap, vLightMapUv ).rgb;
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

const LIGHTMAPPED_BLUEPRINT_OPAQUE = /* glsl */ `
if ( uRainWetness > 0.004 && cpPuddleMask > 0.004 && uBlueprintMix < 0.995 ) {
  vec3 cpWetN = normalize( vCpWorldNormal );
  if ( !gl_FrontFacing ) cpWetN = -cpWetN;
  vec3 cpWetV = normalize( cameraPosition - vCpWorldPos );
  float cpWetF = pow( 1.0 - max( dot( cpWetN, cpWetV ), 0.0 ), 3.2 );
  float cpRainRip = 0.90 + 0.10 * sin( vCpWorldPos.x * 11.0 + uTime * 5.2 ) * cos( vCpWorldPos.z * 11.0 - uTime * 4.6 );
  vec3 wetSkyRefl = mix( uHorizonColor, uSkyMid, 0.35 ) * ( 0.55 + 0.65 * cpWetF );
  vec3 wetWarmRefl = uNightWarmTint * cpWarmLm * ( 0.85 + 0.90 * cpWetF ) * clamp( uEnvWeights.y, 0.25, 1.8 );
  outgoingLight += ( wetSkyRefl * 0.42 + wetWarmRefl * 0.52 ) * cpRainRip * cpPuddleMask * uRainWetness * ( 1.0 - uBlueprintMix );
}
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

const ACCENT_FRAG_PARS = /* glsl */ `
uniform float uBlueprintMix;
uniform float uBpAccent;
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
`;

const ACCENT_BLUEPRINT_OPAQUE = /* glsl */ `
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
`;

const GLASS_FRESNEL_OPAQUE = /* glsl */ `
vec3 cpGlassV = normalize( cameraPosition - vCpWorldPos );
vec3 cpGlassN = normalize( vCpWorldNormal );
if ( !gl_FrontFacing ) cpGlassN = -cpGlassN;
float cpGlassF = pow( 1.0 - max( dot( cpGlassN, cpGlassV ), 0.0 ), 4.0 );
vec3 cpSkyEdge = mix( uHorizonColor, uSkyMid, 0.45 ) * ( 0.32 + 0.58 * uWaterIrradiance );
outgoingLight += cpSkyEdge * ( cpGlassF * 0.34 );
diffuseColor.a = clamp( diffuseColor.a + cpGlassF * 0.24, 0.0, 0.92 );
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
  const familyKey = isTerrain ? 'cp-terrain-v3' : 'cp-arch-v3';
  const colorChunk = buildSeasonColorFragment(isTerrain);
  const roughnessChunk = buildSeasonRoughnessFragment();
  const bpAccentUniform = { value: 0.0 };

  mat.customProgramCacheKey = () => familyKey;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uDaySkyTint = uniforms.uDaySkyTint;
    shader.uniforms.uNightWarmTint = uniforms.uNightWarmTint;
    shader.uniforms.uHorizonColor = uniforms.uHorizonColor;
    shader.uniforms.uSkyMid = uniforms.uSkyMid;
    shader.uniforms.uEnvWeights = uniforms.uEnvWeights;
    shader.uniforms.uWeather = uniforms.uWeather;
    shader.uniforms.uMeltZones = uniforms.uMeltZones;
    shader.uniforms.uBakedAOStrength = uniforms.uBakedAOStrength;
    shader.uniforms.uRainWetness = uniforms.uRainWetness;
    shader.uniforms.uBlueprintMix = uniforms.uBlueprintMix;
    shader.uniforms.uBpAccent = bpAccentUniform;

    shader.vertexShader = `${WORLD_POS_VERT_PARS}\n${shader.vertexShader}`.replace(
      '#include <worldpos_vertex>',
      WORLD_POS_VERT_BODY,
    );

    shader.fragmentShader = `${LIGHTMAPPED_FRAG_PARS}\n${shader.fragmentShader}`
      .replace('#include <color_fragment>', colorChunk)
      .replace('#include <roughnessmap_fragment>', roughnessChunk)
      .replace('#include <lights_fragment_maps>', CYCLES_LIGHTS_FRAGMENT_MAPS)
      .replace('#include <aomap_fragment>', CYCLES_AOMAP_MODULATION)
      .replace('#include <opaque_fragment>', LIGHTMAPPED_BLUEPRINT_OPAQUE);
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
  mat.customProgramCacheKey = () => 'cp-accent-v3';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBlueprintMix = envUniforms.uBlueprintMix;
    shader.uniforms.uBpAccent = bpAccentUniform;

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

  mat.customProgramCacheKey = () => 'cp-glass-v3';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSkyMid = uniforms.uSkyMid;
    shader.uniforms.uHorizonColor = uniforms.uHorizonColor;
    shader.uniforms.uWaterIrradiance = uniforms.uWaterIrradiance;
    shader.uniforms.uBlueprintMix = uniforms.uBlueprintMix;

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
