# V4 Spec 02 — Zero-Texture Micro-Surface PBR, Coastal Caustics & Film Grade Unification

> **Budget Contract**: `+0` draw calls, `+0` shader programs (in-place V4 upgrades: `cp-terrain-v4`, `cp-arch-v4`, `cp-accent-v4`, `cp-glass-v4`, `cp-foliage-v4`), `+0` texture fetches (single hoisted `lightMap` sample), **`delta_progs == 0`** across all runtime toggles. All GLSL colors are **scene-referred Linear-sRGB** evaluated **pre-AgX** (1:1 Ultra vs Eco parity).

## 1. Uniform & Program Cache Contract (`types/world.ts`, `envUniforms.ts`, `seasonMaterial.ts`, `foliageWind.ts`)

Consume the 3 new zero-alloc `SharedEnvUniforms` (`uTideOffset`, `uLightningFlash`, `uFilmGrade`, matching Spec 01) + existing uniforms with **zero extra shader permutations**:
- **`cp-terrain-v4`** (`Mat_Basalt_Plinth`, `Mat_Basalt_Paver`): bind `uTideOffset`, `uShallowWaterColor`, `uWaterIrradiance`, `uLightningFlash`, `uFilmGrade` (authoritative coastal tide band, superseding Spec 01's placeholder `seasonMaterial` lines).
- **`cp-arch-v4`** (all other lightmapped mats): bind `uSunDir`, `uSunGlowColor`, `uNightWeight`, `uLightningFlash`, `uFilmGrade` + per-material uniform `uArchMicro = vec2(stoneW, timberW)` (`Mat_Travertine_Wall`: `(1.0,0.0)`, `Mat_Terracotta_Accent`: `(0.45,0.0)`, `Mat_Cedar_Slat`: `(0.0,1.0)`, `Mat_Oak_Deck`: `(0.0,0.85)`, `Mat_Bronze_Frame`/other: `(0.0,0.0)`) -> **1 program** for all 5 architectural materials!
- **`cp-accent-v4`** (`patchAccentBlueprintMaterial`), **`cp-glass-v4`** (`patchGlassMaterial`), **`cp-foliage-v4`** (`foliageWind.ts`): bind `uLightningFlash`, `uFilmGrade` (`cp-foliage-depth-v1` untouched).

## 2. Single-Fetch Lightmap Hoist, Volcanic Columnar Basalt Strata & Crevice Moss (`cp-terrain-v4`)

Hoist `lightMap` to the top of `#include <color_fragment>` in BOTH `cp-terrain-v4` and `cp-arch-v4`, and delete the duplicate `texture2D(lightMap, vLightMapUv)` in `CYCLES_LIGHTS_FRAGMENT_MAPS` (`+0` texture fetches):
```glsl
vec3 cpLm = vec3( 1.0, 0.5, 0.0 );
#ifdef USE_LIGHTMAP
  cpLm = texture2D( lightMap, vLightMapUv ).rgb;
#endif
```
Declare top-level terrain locals in `<color_fragment>`: `float cpMossMask = 0.0, cpTideWet = 0.0, cpBasaltRough = 0.0;`
- **Volcanic Basalt Strata & Columnar Joints** (`±9%` luma + cool-slate/charcoal hue micro-variation, before snow/puddles):
```glsl
float cpSlope = 1.0 - smoothstep( 0.58, 0.90, abs( vCpWorldNormal.y ) );
float cpStrataY = vCpWorldPos.y * 4.2 + ( cpNoise2( vCpWorldPos.xz * 0.38 ) - 0.5 ) * 0.36;
float cpBand = sin( cpStrataY * 3.14159 ) * 0.55 + sin( cpStrataY * 7.4 + 1.3 ) * 0.30 + ( cpNoise2( vec2( cpStrataY * 1.9, ( vCpWorldPos.x - vCpWorldPos.z ) * 0.55 ) ) - 0.5 ) * 0.45;
vec2 cpColUv = vec2( vCpWorldPos.x * 0.85 + vCpWorldPos.z * 0.48, vCpWorldPos.z * 0.85 - vCpWorldPos.x * 0.48 );
float cpColTone = mix( cpNoise2( cpColUv * 1.15 ), cpHash21( floor( cpColUv ) ), 0.45 ) - 0.5;
float cpColSeam = ( 1.0 - smoothstep( 0.0, 0.085, min( fract( cpColUv.x ), 1.0 - fract( cpColUv.x ) ) ) ) * cpSlope;
float cpBasaltLuma = clamp( 1.0 + ( cpBand * 0.055 + cpColTone * 0.070 - cpColSeam * 0.045 ) * ( 0.35 + 0.65 * cpSlope ) + ( cpNoise2( vCpWorldPos.xz * 3.1 ) - 0.5 ) * 0.04, 0.91, 1.09 );
diffuseColor.rgb *= cpBasaltLuma * mix( vec3( 0.96, 0.99, 1.05 ), vec3( 1.04, 1.00, 0.96 ), clamp( 0.5 + cpColTone * 0.8 + cpBand * 0.35, 0.0, 1.0 ) );
cpBasaltRough = -cpBand * 0.035 + cpColSeam * 0.04;
```
- **Damp Crevice Moss** (`#2F422D` = Linear `vec3(0.028, 0.055, 0.026)`, strictly `cpLm.r < 0.62 && vCpWorldNormal.y > 0.35`, above tide, off snow & Blueprint):
```glsl
float cpCrev = smoothstep( 0.62, 0.26, cpLm.r ) * smoothstep( 0.35, 0.68, vCpWorldNormal.y ) * smoothstep( 0.38 + uTideOffset, 0.72 + uTideOffset, vCpWorldPos.y );
cpMossMask = cpCrev * ( 0.45 + 0.55 * smoothstep( 0.34, 0.74, cpNoise2( vCpWorldPos.xz * 1.45 + vec2( vCpWorldPos.y * 0.9 ) ) ) ) * ( 1.0 - uWeather.x * 0.65 ) * ( 1.0 - uBlueprintMix );
diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.028, 0.055, 0.026 ), cpMossMask * 0.52 );
```

## 3. Glistening Coastal Wet Tidal Waterline & Underwater Caustic Bounce (`cp-terrain-v4`)

- **Wet Tidal Waterline (`0.0m..0.56m + uTideOffset`)**: run in `<color_fragment>` (after moss, before snow/puddles so snow `cpSeaGuard` at `y > 0.40m` never paints over the wet tidal collar):
```glsl
float cpTideWave = ( cpNoise2( vCpWorldPos.xz * 1.85 ) - 0.5 ) * 0.05;
float cpTideDry = smoothstep( 0.02 + uTideOffset, 0.56 + uTideOffset, vCpWorldPos.y + cpTideWave );
cpTideWet = ( 1.0 - cpTideDry ) * smoothstep( -0.35, -0.02, vCpWorldPos.y ) * ( 1.0 - uBlueprintMix );
diffuseColor.rgb *= mix( 0.46, 1.0, cpTideDry );
```
- **Terrain `<roughnessmap_fragment>` order**: apply `clamp(roughnessFactor + cpBasaltRough, 0.68, 0.94)` -> moss `mix(..., 0.92, cpMossMask * 0.50)` -> existing snow (`0.84`) -> tidal wet sheen `roughnessFactor = mix(roughnessFactor, 0.14, cpTideWet * 0.92)` -> existing rain puddles (`0.08`).
- **Animated Turquoise Caustic Bounce (`0.0m..0.85m`, `vCpWorldNormal.y < 0.55`)**: in terrain `<opaque_fragment>` (before lightning/grade/Blueprint); early-out skips `>92%` of fragments at `0` ALU (midnight `uWaterIrradiance = 0.22` -> `cpCDay == 0.0`):
```glsl
if ( cpTideWet > 0.01 && uBlueprintMix < 0.995 ) {
  vec3 cpTn = gl_FrontFacing ? normalize( vCpWorldNormal ) : -normalize( vCpWorldNormal );
  outgoingLight += uHorizonColor * ( pow( 1.0 - max( dot( cpTn, normalize( cameraPosition - vCpWorldPos ) ), 0.0 ), 3.5 ) * cpTideWet * 0.14 );
}
if ( vCpWorldPos.y > -0.05 && vCpWorldPos.y < 0.92 && vCpWorldNormal.y < 0.56 && uWaterIrradiance > 0.25 && uBlueprintMix < 0.995 ) {
  float cpCH = smoothstep( -0.04 + uTideOffset, 0.08 + uTideOffset, vCpWorldPos.y ) * ( 1.0 - smoothstep( 0.16 + uTideOffset, 0.85 + uTideOffset, vCpWorldPos.y ) );
  float cpCDay = smoothstep( 0.25, 0.85, uWaterIrradiance ) * ( 1.0 - uWeather.z * 0.65 ) * ( 1.0 - uBlueprintMix );
  vec2 cpCUv = vec2( vCpWorldPos.x * 1.35 + vCpWorldPos.z * 1.15, vCpWorldPos.y * 2.6 - uTime * 0.62 );
  float cpC1 = sin( cpCUv.x * 3.1 + sin( cpCUv.y * 2.4 + uTime * 0.85 ) * 1.4 );
  float cpC2 = cos( ( vCpWorldPos.z * 1.45 - vCpWorldPos.x * 1.10 ) * 2.8 - cpCUv.y * 1.9 + uTime * 0.55 );
  float cpShim = pow( clamp( 1.0 - abs( cpC1 + cpC2 ) * 0.58, 0.0, 1.0 ), 4.0 ) * ( 0.65 + 0.35 * cpNoise2( cpCUv * 1.4 + vec2( uTime * 0.25, 0.0 ) ) );
  outgoingLight += uShallowWaterColor * ( cpShim * cpCH * ( 1.0 - smoothstep( 0.25, 0.55, vCpWorldNormal.y ) ) * cpCDay * ( 0.45 + 0.55 * cpBakedAo ) * 0.42 );
}
```

## 4. Architectural Travertine Ashlar, Warm Timber Grain & Rim Grazing (`cp-arch-v4`)

Declare `float cpArchRough = 0.0;` at top of arch `<color_fragment>` (before snow/puddles; apply `roughnessFactor = clamp(roughnessFactor + cpArchRough, 0.12, 0.95);` in arch `<roughnessmap_fragment>`):
```glsl
if ( uArchMicro.x > 0.01 ) { // Travertine running-bond ashlar + horizontal bedding grain (±4.5%)
  float cpVW = 1.0 - smoothstep( 0.65, 0.90, abs( vCpWorldNormal.y ) ), cpRow = floor( vCpWorldPos.y / 0.45 );
  float cpAlong = ( abs( vCpWorldNormal.x ) > abs( vCpWorldNormal.z ) ? vCpWorldPos.z : vCpWorldPos.x ) / 1.15 + mod( cpRow, 2.0 ) * 0.5;
  float cpBlk = cpHash21( vec2( floor( cpAlong ), cpRow ) ) - 0.5;
  float cpVein = cpNoise2( vec2( cpAlong * 1.6, vCpWorldPos.y * 14.0 + cpBlk * 3.0 ) ) - 0.5;
  float cpJnt = max( 1.0 - smoothstep( 0.0, 0.032, min( fract( vCpWorldPos.y / 0.45 ), 1.0 - fract( vCpWorldPos.y / 0.45 ) ) ),
                     1.0 - smoothstep( 0.0, 0.016, min( fract( cpAlong ), 1.0 - fract( cpAlong ) ) ) ) * cpVW;
  diffuseColor.rgb *= clamp( 1.0 + ( cpBlk * 0.068 + cpVein * 0.038 - cpJnt * 0.032 ) * uArchMicro.x, 0.955, 1.045 ) * mix( vec3( 0.99, 0.995, 1.01 ), vec3( 1.015, 1.00, 0.985 ), clamp( 0.5 + cpBlk, 0.0, 1.0 ) );
  cpArchRough = ( cpVein * 0.05 + cpJnt * 0.04 ) * uArchMicro.x;
} else if ( uArchMicro.y > 0.01 ) { // Cedar slat / Oak deck warm elongated wood grain (±4.5%)
  float cpDeck = smoothstep( 0.55, 0.85, abs( vCpWorldNormal.y ) );
  vec2 cpGUv = mix( vec2( ( vCpWorldPos.x + vCpWorldPos.z ) * 8.5, vCpWorldPos.y * 1.4 ), vec2( vCpWorldPos.x * 1.25, vCpWorldPos.z * 7.8 ), cpDeck );
  float cpPlk = cpHash21( vec2( floor( cpGUv.x * mix( 1.0, 0.5, cpDeck ) ), floor( cpGUv.y * 0.45 ) ) ) - 0.5;
  float cpFib = sin( cpGUv.x * 4.2 + cpNoise2( cpGUv * 1.15 ) * 5.0 ) * 0.5;
  diffuseColor.rgb *= clamp( 1.0 + ( cpPlk * 0.062 + cpFib * 0.032 ) * uArchMicro.y, 0.955, 1.045 ) * mix( vec3( 0.985, 0.99, 1.01 ), vec3( 1.02, 0.995, 0.975 ), clamp( 0.5 + cpPlk, 0.0, 1.0 ) );
  cpArchRough = cpFib * 0.04 * uArchMicro.y;
}
```
- **Golden Hour & Dusk Fresnel Architectural Rim Grazing** (in arch `<opaque_fragment>`, before lightning/grade/Blueprint):
```glsl
float cpGoldW = smoothstep( -0.08, 0.06, uSunDir.y ) * ( 1.0 - smoothstep( 0.24, 0.52, uSunDir.y ) );
float cpDuskW = smoothstep( 0.20, 0.58, uNightWeight ) * ( 1.0 - smoothstep( 0.78, 0.95, uNightWeight ) );
float cpRimEnv = clamp( cpGoldW + cpDuskW * 0.65, 0.0, 1.0 ) * ( 1.0 - uWeather.z * 0.60 ) * ( 1.0 - uBlueprintMix );
if ( cpRimEnv > 0.01 ) {
  vec3 cpRN = gl_FrontFacing ? normalize( vCpWorldNormal ) : -normalize( vCpWorldNormal );
  float cpRF = pow( 1.0 - max( dot( cpRN, normalize( cameraPosition - vCpWorldPos ) ), 0.0 ), 3.4 );
  float cpSunA = 0.35 + 0.65 * smoothstep( -0.25, 0.85, dot( cpRN, normalize( uSunDir ) ) );
  outgoingLight += mix( uHorizonColor * 1.15, uSunGlowColor * 1.25, cpGoldW / max( cpGoldW + cpDuskW * 0.65, 1e-3 ) ) * ( cpRF * cpSunA * cpRimEnv * ( 0.35 + 0.65 * cpBakedAo ) * 0.26 );
}
```

## 5. Unified Lightning Flash & 4 Editorial Film Grades (`envUniforms.ts` -> All 6 Shader Families)

Export shared `FILM_GRADE_GLSL` (exact Spec 01 `applyFilmGrade` math) + `SURFACE_LIGHTNING_GLSL` from `envUniforms.ts` so `skyDome.ts`, `waterShader.ts`, `seasonMaterial.ts` (`cp-terrain/arch/accent/glass-v4`), and `foliageWind.ts` (`cp-foliage-v4`) stay 100% color-unified:
```glsl
uniform float uLightningFlash;
uniform float uFilmGrade;
vec3 applySurfaceLightning( vec3 col, vec3 worldN, float ao, float wetMask, float bpMix ) {
  if ( uLightningFlash <= 0.002 || bpMix >= 0.20 ) return col;
  float up = 0.30 + 0.70 * clamp( worldN.y * 0.5 + 0.5, 0.0, 1.0 );
  float gain = min( min( uLightningFlash, 1.0 ) * smoothstep( 0.20, 0.0, bpMix ) * up * ( 0.22 + 0.22 * wetMask ) * ( 0.35 + 0.65 * ao ), 0.44 );
  return col + mix( col * 0.60, vec3( 0.66, 0.76, 1.0 ), 0.58 ) * gain;
}
vec3 applyFilmGrade( vec3 c, float grade, float bpMix ) {
  if ( grade < 0.5 || bpMix > 0.5 ) return c; // 0=classic: bit-exact 1:1 identity; cleanly off in Blueprint
  float gW = smoothstep( 0.50, 0.15, bpMix ), lum = max( dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.0 ), t = lum / ( lum + 0.35 );
  float shW = ( 1.0 - t ) * ( 1.0 - t ), midW = 2.0 * t * ( 1.0 - t ), hiW = t * t;
  vec3 shT, midT, hiT, shLift; float sat, con;
  if ( grade < 1.5 ) {        // 1=noir (HK midnight cyan-slate shadows + champagne highlights)
    shT = vec3( 0.76, 0.96, 1.14 ); midT = vec3( 0.95, 0.98, 1.03 ); hiT = vec3( 1.10, 1.04, 0.92 ); shLift = vec3( 0.001, 0.005, 0.009 ); sat = 0.88; con = 1.12;
  } else if ( grade < 2.5 ) { // 2=fuji (Classic Chrome airy emerald-teal shadows + clean sunlit highlights)
    shT = vec3( 0.84, 1.04, 1.02 ); midT = vec3( 0.97, 1.02, 0.99 ); hiT = vec3( 1.04, 1.03, 0.98 ); shLift = vec3( 0.003, 0.007, 0.006 ); sat = 0.84; con = 0.94;
  } else {                    // 3=kodak (Portra 400 rich golden-amber midtones + warm dusk glow)
    shT = vec3( 0.96, 0.91, 0.90 ); midT = vec3( 1.10, 1.01, 0.88 ); hiT = vec3( 1.09, 1.02, 0.90 ); shLift = vec3( 0.006, 0.003, 0.001 ); sat = 1.08; con = 1.04;
  }
  vec3 g = mix( vec3( lum ), c, sat ) * ( shT * shW + midT * midW + hiT * hiW ) + shLift * shW;
  float cExp = mix( 1.0, pow( max( lum, 1e-4 ) / 0.18, con - 1.0 ), 1.0 - smoothstep( 0.85, 1.80, lum ) ); // Bloom-safe HDR guard
  return mix( c, max( g * clamp( cExp, 0.72, 1.32 ), vec3( 0.0 ) ), gW );
}
```
- **Invocation (pre-Blueprint & pre-`#include <opaque_fragment>`)**:
  - `cp-terrain-v4`: `outgoingLight = applyFilmGrade( applySurfaceLightning( outgoingLight, vCpWorldNormal, cpBakedAo, clamp( cpPuddleMask * uRainWetness + cpTideWet * 0.5, 0.0, 1.0 ), uBlueprintMix ), uFilmGrade, uBlueprintMix );`
  - `cp-arch-v4`: `outgoingLight = applyFilmGrade( applySurfaceLightning( outgoingLight, vCpWorldNormal, cpBakedAo, cpPuddleMask * uRainWetness, uBlueprintMix ), uFilmGrade, uBlueprintMix );`
  - `cp-accent-v4` (`ao=0.85, wet=0.15`), `cp-glass-v4` (`ao=0.90, wet=0.45`), `cp-foliage-v4` (`vFoliageWorldNormal, ao=0.75, wet=0.10`): call the exact same two-stage pipeline right before `if ( uBlueprintMix > 0.001 )`.
- **QA Gates**: `delta_progs == 0` across `uFilmGrade = 0..3`, lightning & Blueprint; `uFilmGrade == 0` bit-exact V3 identity; zero NaN/negative linear RGB; wet tidal collar crisp at `y ∈ [0.02, 0.56]`; caustics `0` at `timePhase = 0.0`.
