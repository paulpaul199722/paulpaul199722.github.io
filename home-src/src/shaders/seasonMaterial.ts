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
uniform vec3 uDaySkyTint;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform vec4 uWeather;
uniform vec4 uMeltZones[ 6 ];
uniform float uBakedAOStrength;
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
`;

function buildSeasonColorFragment(isTerrain: boolean): string {
  const wetDarken = isTerrain ? '0.68' : '0.84';
  return /* glsl */ `
#include <color_fragment>
float cpSnowMask = 0.0;
float cpWetMask = 0.0;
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
if ( uWeather.z > 0.004 ) {
  float cpUpWet = smoothstep( 0.22, 0.85, vCpWorldNormal.y );
  cpWetMask = clamp( cpUpWet * uWeather.z * ( 1.0 - cpSnowMask ), 0.0, 1.0 );
  diffuseColor.rgb *= mix( 1.0, ${wetDarken}, cpWetMask );
}
`;
}

function buildSeasonRoughnessFragment(isTerrain: boolean): string {
  const wetRough = isTerrain ? '0.24' : '0.36';
  return /* glsl */ `
#include <roughnessmap_fragment>
if ( uWeather.x > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.84, cpSnowMask );
}
if ( uWeather.z > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, ${wetRough}, cpWetMask );
}
`;
}

const CYCLES_LIGHTS_FRAGMENT_MAPS = /* glsl */ `
float cpBakedAo = 1.0;
#if defined( RE_IndirectDiffuse )
  #ifdef USE_LIGHTMAP
    vec3 cpLm = texture2D( lightMap, vLightMapUv ).rgb;
    cpBakedAo = mix( 1.0, cpLm.r, uBakedAOStrength );
    vec3 cpDayIrr = cpLm.g * uDaySkyTint * uEnvWeights.x * 2.35;
    vec3 cpWarmIrr = cpLm.b * uNightWarmTint * ( uEnvWeights.y + uEnvWeights.w ) * 3.35;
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

const GLASS_FRAG_PARS = /* glsl */ `
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform float uWaterIrradiance;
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
  const familyKey = isTerrain ? 'cp-terrain-v1' : 'cp-arch-v1';
  const colorChunk = buildSeasonColorFragment(isTerrain);
  const roughnessChunk = buildSeasonRoughnessFragment(isTerrain);

  mat.customProgramCacheKey = () => familyKey;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uDaySkyTint = uniforms.uDaySkyTint;
    shader.uniforms.uNightWarmTint = uniforms.uNightWarmTint;
    shader.uniforms.uEnvWeights = uniforms.uEnvWeights;
    shader.uniforms.uWeather = uniforms.uWeather;
    shader.uniforms.uMeltZones = uniforms.uMeltZones;
    shader.uniforms.uBakedAOStrength = uniforms.uBakedAOStrength;

    shader.vertexShader = `${WORLD_POS_VERT_PARS}\n${shader.vertexShader}`.replace(
      '#include <worldpos_vertex>',
      WORLD_POS_VERT_BODY,
    );

    shader.fragmentShader = `${LIGHTMAPPED_FRAG_PARS}\n${shader.fragmentShader}`
      .replace('#include <color_fragment>', colorChunk)
      .replace('#include <roughnessmap_fragment>', roughnessChunk)
      .replace('#include <lights_fragment_maps>', CYCLES_LIGHTS_FRAGMENT_MAPS)
      .replace('#include <aomap_fragment>', CYCLES_AOMAP_MODULATION);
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

  mat.customProgramCacheKey = () => 'cp-glass-v1';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSkyMid = uniforms.uSkyMid;
    shader.uniforms.uHorizonColor = uniforms.uHorizonColor;
    shader.uniforms.uWaterIrradiance = uniforms.uWaterIrradiance;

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
  world: LoadedIslandWorld,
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
}
