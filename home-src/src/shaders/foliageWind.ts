import * as THREE from 'three';
import type { SharedEnvUniforms } from '../types/world.ts';
import { FILM_GRADE_GLSL, SURFACE_LIGHTNING_GLSL } from './envUniforms.ts';

const patchedMaterials = new WeakSet<THREE.Material>();

const WIND_VERTEX_PARS = /* glsl */ `
uniform float uTime;
uniform vec4 uWeather;
uniform vec2 uWindDir;
varying float vDeciduousMask;
varying float vSakuraMask;
varying float vCardSeed;
`;

const WIND_VERTEX_BODY = /* glsl */ `
#include <begin_vertex>
#if defined( USE_COLOR_ALPHA )
  vDeciduousMask = color.r;
  vSakuraMask = color.g;
  vCardSeed = clamp( color.b, 0.0, 1.0 );
  float cpWindWeight = clamp( color.a, 0.15, 1.0 );
#elif defined( USE_COLOR )
  vDeciduousMask = color.r;
  vSakuraMask = color.g;
  vCardSeed = clamp( color.b, 0.0, 1.0 );
  float cpWindWeight = clamp( 0.35 + position.y * 0.15, 0.2, 1.0 );
#else
  vDeciduousMask = 0.0;
  vSakuraMask = 0.0;
  vCardSeed = 0.5;
  float cpWindWeight = 0.5;
#endif
vec4 cpFolWp = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  cpFolWp = instanceMatrix * cpFolWp;
#endif
cpFolWp = modelMatrix * cpFolWp;
float cpWindPhase = dot( cpFolWp.xz, uWindDir ) * 0.48 + vCardSeed * 6.283185;
float cpGust = sin( uTime * ( 1.45 + uWeather.w * 0.35 ) + cpWindPhase );
float cpFlutter = sin( uTime * 3.85 + cpFolWp.x * 1.9 - cpFolWp.z * 1.6 + vCardSeed * 12.566 ) * 0.30;
float cpHeightEnv = clamp( 0.38 + cpFolWp.y * 0.14, 0.35, 1.15 );
float cpAmp = cpWindWeight * ( 0.032 + 0.048 * uWeather.w ) * cpHeightEnv;
vec2 cpPerp = vec2( -uWindDir.y, uWindDir.x );
vec2 cpDispXZ = uWindDir * ( ( cpGust * 0.78 + 0.22 ) * cpAmp ) + cpPerp * ( cpFlutter * cpAmp * 0.65 );
transformed.x += cpDispXZ.x;
transformed.z += cpDispXZ.y;
transformed.y -= abs( cpGust ) * cpAmp * 0.22;
`;

const OKLAB_FRAGMENT_PARS = /* glsl */ `
uniform vec4 uSeasonWeights;
uniform vec4 uWeather;
uniform float uBlueprintMix;
varying float vDeciduousMask;
varying float vSakuraMask;
varying float vCardSeed;
varying vec3 vFoliageWorldPos;
varying vec3 vFoliageWorldNormal;

vec3 linearToOklab( vec3 c ) {
  float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
  float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
  float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
  vec3 lms = pow( max( vec3( l, m, s ), 1e-6 ), vec3( 0.33333334 ) );
  return vec3(
    0.2104542553 * lms.x + 0.7936177850 * lms.y - 0.0040720468 * lms.z,
    1.9779984951 * lms.x - 2.4285922050 * lms.y + 0.4505937099 * lms.z,
    0.0259040371 * lms.x + 0.7827717662 * lms.y - 0.8086757660 * lms.z
  );
}

vec3 oklabToLinear( vec3 lab ) {
  vec3 lms = vec3(
    lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z,
    lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z,
    lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z
  );
  lms = lms * lms * lms;
  return max( vec3(
     4.0767416621 * lms.x - 3.3077115913 * lms.y + 0.2309699292 * lms.z,
    -1.2684380046 * lms.x + 2.6097574011 * lms.y - 0.3413193965 * lms.z,
    -0.0041960863 * lms.x - 0.7034186147 * lms.y + 1.7076147010 * lms.z
  ), 0.0 );
}
${SURFACE_LIGHTNING_GLSL}
${FILM_GRADE_GLSL}
`;

const OKLAB_COLOR_FRAGMENT = /* glsl */ `
// Intentionally skip default vColor multiply because COLOR_0 encodes botanical masks/seeds
vec3 cpLab = linearToOklab( max( diffuseColor.rgb, vec3( 1e-5 ) ) );
float cpIsDeciduous = step( 0.45, vDeciduousMask );
float cpIsSakura = step( 0.45, vSakuraMask );

// Spring: warm sakura petal blush + fresh luminous spring shoots
vec3 cpSakuraTarget = vec3( clamp( cpLab.x + 0.25, 0.72, 0.90 ), 0.068 + 0.018 * vCardSeed, 0.006 + 0.010 * vCardSeed );
vec3 cpSpringLab = mix( cpLab + vec3( 0.042, -0.014, 0.024 ), mix( cpLab, cpSakuraTarget, 0.86 ), cpIsSakura );

// Summer: lush coastal emerald chlorophyll with subtle per-card tonal relief
vec3 cpSummerLab = cpLab + vec3( ( vCardSeed - 0.5 ) * 0.036, -0.010, 0.008 );

// Autumn: Kyoto maple crimson -> ginkgo gold on deciduous, warm olive undertone on evergreens
vec3 cpMapleLab = vec3( clamp( cpLab.x * 0.92, 0.36, 0.56 ), 0.155, 0.082 );
vec3 cpGinkgoLab = vec3( clamp( cpLab.x * 1.24, 0.62, 0.80 ), 0.032, 0.152 );
vec3 cpAutumnDecid = mix( cpMapleLab, cpGinkgoLab, smoothstep( 0.22, 0.82, vCardSeed ) );
vec3 cpAutumnLab = mix( cpLab + vec3( 0.006, 0.010, 0.022 ), cpAutumnDecid, cpIsDeciduous );

// Winter: cool evergreen needles + subtle upward frost dusting
vec3 cpWinterLab = cpLab + vec3( -0.022, -0.016, -0.030 );
if ( uWeather.x > 0.004 ) {
  float cpFrost = smoothstep( 0.30, 0.86, vFoliageWorldNormal.y ) * uWeather.x * 0.50;
  cpWinterLab = mix( cpWinterLab, vec3( 0.87, -0.006, -0.018 ), cpFrost );
}

vec3 cpFinalLab =
  cpSpringLab * uSeasonWeights.x +
  cpSummerLab * uSeasonWeights.y +
  cpAutumnLab * uSeasonWeights.z +
  cpWinterLab * uSeasonWeights.w;
diffuseColor.rgb = oklabToLinear( cpFinalLab );
`;

const WINTER_THINNING_DISCARD = /* glsl */ `
if ( uWeather.y > 0.004 && vDeciduousMask > 0.45 && vCardSeed < uWeather.y * 0.78 ) {
  discard;
}
#include <alphatest_fragment>
`;

const FOLIAGE_BLUEPRINT_OPAQUE = /* glsl */ `
outgoingLight = applyFilmGrade(
  applySurfaceLightning( outgoingLight, vFoliageWorldNormal, 0.75, 0.10, uBlueprintMix ),
  uFilmGrade,
  uBlueprintMix
);
if ( uBlueprintMix > 0.001 ) {
  vec3 bpFolN = normalize( vFoliageWorldNormal );
  if ( !gl_FrontFacing ) bpFolN = -bpFolN;
  vec3 bpFolV = normalize( cameraPosition - vFoliageWorldPos );
  float bpFolRim = smoothstep( 0.18, 0.82, pow( 1.0 - clamp( abs( dot( bpFolN, bpFolV ) ), 0.0, 1.0 ), 2.2 ) );
  float bpFolCrown = 0.78 + 0.22 * clamp( bpFolN.y * 0.5 + 0.5, 0.0, 1.0 ) + ( vCardSeed - 0.5 ) * 0.10;
  vec3 bpFolBase = vec3( 0.015, 0.056, 0.165 ) * bpFolCrown;
  vec3 bpFolEdge = vec3( 0.52, 0.84, 0.99 ) * ( bpFolRim * 0.72 );
  outgoingLight = mix( outgoingLight, bpFolBase + bpFolEdge, uBlueprintMix );
}
#include <opaque_fragment>
`;

function createSynchronizedFoliageDepthMaterial(
  map: THREE.Texture | null,
  uniforms: SharedEnvUniforms,
): THREE.MeshDepthMaterial {
  const depthMat = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
  });
  depthMat.vertexColors = true;
  depthMat.customProgramCacheKey = () => 'cp-foliage-depth-v1';
  depthMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uWeather = uniforms.uWeather;
    shader.uniforms.uWindDir = uniforms.uWindDir;

    shader.vertexShader = `${WIND_VERTEX_PARS}\n${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      WIND_VERTEX_BODY,
    );

    const depthFragPars = /* glsl */ `
uniform vec4 uWeather;
varying float vDeciduousMask;
varying float vSakuraMask;
varying float vCardSeed;
`;
    shader.fragmentShader = `${depthFragPars}\n${shader.fragmentShader}`.replace(
      '#include <alphatest_fragment>',
      WINTER_THINNING_DISCARD,
    );
  };
  depthMat.needsUpdate = true;
  return depthMat;
}

function patchFoliageStandardMaterial(
  mat: THREE.MeshStandardMaterial,
  uniforms: SharedEnvUniforms,
  isMobileEco: boolean,
): void {
  mat.vertexColors = true;
  mat.alphaTest = 0.45;
  mat.side = THREE.DoubleSide;
  mat.alphaToCoverage = !isMobileEco;

  if (patchedMaterials.has(mat)) {
    return;
  }
  patchedMaterials.add(mat);

  mat.customProgramCacheKey = () => 'cp-foliage-v4';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uSeasonWeights = uniforms.uSeasonWeights;
    shader.uniforms.uWeather = uniforms.uWeather;
    shader.uniforms.uWindDir = uniforms.uWindDir;
    shader.uniforms.uBlueprintMix = uniforms.uBlueprintMix;
    shader.uniforms.uTideOffset = uniforms.uTideOffset;
    shader.uniforms.uLightningFlash = uniforms.uLightningFlash;
    shader.uniforms.uFilmGrade = uniforms.uFilmGrade;

    const stdVertPars = `${WIND_VERTEX_PARS}\nvarying vec3 vFoliageWorldPos;\nvarying vec3 vFoliageWorldNormal;\n`;
    const worldNormalChunk = /* glsl */ `
#include <worldpos_vertex>
vec4 cpFolPosW = vec4( transformed, 1.0 );
vec3 cpFolWn = objectNormal;
#ifdef USE_INSTANCING
  cpFolPosW = instanceMatrix * cpFolPosW;
  cpFolWn = mat3( instanceMatrix ) * cpFolWn;
#endif
cpFolPosW = modelMatrix * cpFolPosW;
vFoliageWorldPos = cpFolPosW.xyz;
vFoliageWorldNormal = normalize( mat3( modelMatrix ) * cpFolWn );
`;
    shader.vertexShader = `${stdVertPars}${shader.vertexShader}`
      .replace('#include <begin_vertex>', WIND_VERTEX_BODY)
      .replace('#include <worldpos_vertex>', worldNormalChunk);

    shader.fragmentShader = `${OKLAB_FRAGMENT_PARS}\n${shader.fragmentShader}`
      .replace('#include <color_fragment>', OKLAB_COLOR_FRAGMENT)
      .replace('#include <alphatest_fragment>', WINTER_THINNING_DISCARD)
      .replace('#include <opaque_fragment>', FOLIAGE_BLUEPRINT_OPAQUE);
  };
  mat.needsUpdate = true;
}

export function patchFoliageMaterials(
  meshes: THREE.Mesh[],
  uniforms: SharedEnvUniforms,
  isMobileEco: boolean,
): void {
  const depthByMap = new Map<THREE.Texture | null, THREE.MeshDepthMaterial>();

  for (let i = 0; i < meshes.length; i++) {
    const mesh = meshes[i];
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    let primaryMap: THREE.Texture | null = null;

    for (let j = 0; j < mats.length; j++) {
      const m = mats[j];
      if (m instanceof THREE.MeshStandardMaterial) {
        patchFoliageStandardMaterial(m, uniforms, isMobileEco);
        if (primaryMap === null && m.map) {
          primaryMap = m.map;
        }
      }
    }

    let depthMat = depthByMap.get(primaryMap);
    if (!depthMat) {
      depthMat = createSynchronizedFoliageDepthMaterial(primaryMap, uniforms);
      depthByMap.set(primaryMap, depthMat);
    }
    mesh.customDepthMaterial = depthMat;
  }
}
