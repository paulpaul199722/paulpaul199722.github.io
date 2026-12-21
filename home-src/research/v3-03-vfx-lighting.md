# V3 Shader & VFX Engineering Spec: God-Rays, Waterfall, Rain-Wet PBR & Blueprint Mode

Target: **Three.js `0.187.0`** (WebGL2, `AgXToneMapping` on Mobile Eco / `EffectComposer` `BloomEffect(threshold=1.0)` + `ToneMappingEffect(AGX)` on Desktop Ultra).
Net Budget Delta: **`+2` draw calls** (`CP_LightCones` + `CP_Waterfall_Flow`), **`+2` programs** (`cp-lightcone-v3`, `cp-waterfall-v3`), **`delta_progs == 0`** across all runtime toggles.

## 1. Shared Uniforms & Boot Pre-Warm Contract (`+0` calls, `+0` programs)
Extend `SharedEnvUniforms` (`src/types/world.ts`, `src/shaders/envUniforms.ts`) BEFORE patching materials or calling `engine.prewarm()`:
- `uNightWeight: { value: number }` — synced to `s.nightStarWeight` (`0..1`) in `updateDiurnalUniforms()` (`0.0` Noon, `0.08` Golden, `0.68` Twilight, `1.0` Midnight).
- `uRainWetness: { value: number }` — smoothly damped in `main.ts` toward effective `rainWeight`: `tau = target > cur ? 1.6 : 4.2`; `cur += (target - cur) * (1 - Math.exp(-dt / tau))` (instant snap on debug override).
- `uBlueprintMix: { value: number }` — `0.75s` cubic ease-in-out (`blueprintProg = clamp01(prog + (want ? 1 : -1) * dt / 0.75)`; `uBlueprintMix.value = p < 0.5 ? 4*p*p*p : 1 - Math.pow(-2*p + 2, 3) / 2`; instant `0|1` when `reducedMotion`). Include `blueprintMoving || Math.abs(uRainWetness - targetRain) > 0.002` in `main.ts` `nextBusy` so 60fps stays active during transitions.
- **Boot Order (`main.ts:initWorld`)**: `patchIslandMaterials` -> `createOceanWater` -> `createParticleSystem` -> **`v3Vfx = createV3AtmosphereVfx(engine.scene, world, envUniforms)`** (mounts `CP_LightCones` & `CP_Waterfall_Flow` with `visible = true`, `frustumCulled = false`) -> `await engine.prewarm()` (`renderer.compileAsync()`). Never mutate `#define`s, `aoMap`, `fog`, `transparent`, or lights after pre-warm.

## 2. `CP_LightCones` (`src/scene/v3AtmosphereVfx.ts`, 1 `InstancedMesh` call, 1 program `cp-lightcone-v3`)
- **Geometry**: `new THREE.CylinderGeometry(0.14, 1.0, 1.0, 20, 1, true)` translated `(0, -0.5, 0)` so apex is at `y = 0` (`uv.y = 1.0`) and far mouth at `y = -1.0` (`uv.y = 0.0`). Identity `instanceMatrix`, `mesh.matrixAutoUpdate = false`, `mesh.renderOrder = 6`, `castShadow = receiveShadow = frustumCulled = false`.
- **Per-Instance Attributes (`count = 4`, zero per-frame CPU matrix uploads)**:
  - `aConeOrigin (vec3)`: world apex `[x, y, z]`.
  - `aConeGeo (vec4)`: `(mouthRadius, length, tiltRadFromNegY, spinRadPerSec)`.
  - `aConeColor (vec4)`: `(linR, linG, linB, peakIntensity)` + `aConeMeta (vec2)`: `(nightMinThreshold, isHqSkylight)`.

| Slot | Anchor | `aConeOrigin` (Three.js) | `aConeGeo (R, L, tilt, spin)` | Color (sRGB -> lin) | Peak | Gate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 0 | IELTS Lighthouse Beam | `[-3.8, 8.95, -6.4]` | `(2.45, 14.0, 1.38, 0.26)` | `#FFD28A` | `0.26` | `uNightWeight > 0.25` |
| 1 | HQ Skylight Glow Shaft | `[0.4, 4.95, 0.15]` | `(2.15, 2.55, 0.08, 0.0)` | `#FFC074` | `0.16` | `uEnvWeights.y`, `(1-cutaway)` |
| 2 | Apothecary Amber Halo | `[-6.4, 3.85, 4.8]` | `(1.95, 3.10, 0.04, 0.0)` | `#FFB866` | `0.18` | `uEnvWeights.y` |
| 3 | South Jetty Beacon Cone | `[0.0, 2.35, 9.65]` | `(1.55, 2.30, 0.05, 0.0)` | `#FFD08A` | `0.17` | `uEnvWeights.y` |

- **GLSL (`cp-lightcone-v3`)**:
  - Vertex: scale `lp = vec3(position.x * R, position.y * L, position.z * R)` and inverse-transpose normal `ln = normalize(vec3(normal.x / R, normal.y / L, normal.z / R))`; apply pitch `Rx(tiltRad)` (`tilt=1.38` aims `-11°` below horizon) then yaw `Ry(uTime * spin)` to both `lp` & `ln`; `vWorldPos = aConeOrigin + lp`; `vWorldNormal = ln`.
  - Fragment: `N = normalize(vWorldNormal)`, `V = normalize(cameraPosition - vWorldPos)`; `edgeFade = pow(clamp(abs(dot(N, V)), 0.0, 1.0), 1.85)` (hits `0` cleanly at silhouette edges); `t = 1.0 - vUv.y`; `apexFade = smoothstep(0.0, 0.09, t)`; `distFade = pow(1.0 - smoothstep(0.12, 1.0, t), 1.75)`; subtle shaft grain `0.90 + 0.10 * sin(vUv.x * 18.8495 + uTime * 0.35)`.
  - Gating & Bloom safety: slot 0 uses `smoothstep(0.25, 0.55, uNightWeight)`; slots 1–3 use `smoothstep(0.22, 1.15, uEnvWeights.y) * mix(1.0, 1.0 - uCutawayProgress, aConeMeta.y)`. Multiply by `(1.0 + uRainWetness * 0.22)` for rainy scatter. Blueprint morph: `col = mix(col, vec3(0.28, 0.72, 1.0) * 0.55, uBlueprintMix)`. Clamp peak linear output `< 0.85` so Ultra `BloomEffect(threshold=1.0)` stays refined.
  - Flags: `transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, side: THREE.FrontSide`, ending with `#include <tonemapping_fragment>` + `#include <colorspace_fragment>`. Set `mesh.visible = (uNightWeight > 0.22 || uEnvWeights.y > 0.20)` on CPU only after pre-warm frame.

## 3. `CP_Waterfall_Flow` (`src/scene/v3AtmosphereVfx.ts`, 1 call, 1 program `cp-waterfall-v3`)
- **Mesh Binding**: Add `'Mesh_Onsen_Waterfall'` to `NAMED_INTERACTIVE_NODES` in `worldLoader.ts` and skip adding it to `glassSet` (while keeping `Mat_Water_Onsen` for the rotenburo basin). In `createV3AtmosphereVfx`, resolve `world.namedNodes.get('Mesh_Onsen_Waterfall')`, assign `waterfallMat` (`renderOrder = 4`, `castShadow = receiveShadow = frustumCulled = false`). Ribbon UV0 `[0..1]^2` has crest lip at `v = 1.0` and sea impact at `v = 0.0` (water scrolls downward via `+ uTime * speed`).
- **GLSL (`cp-waterfall-v3`)**:
  - Vertex: gentle pinned mid-fall flutter `transformed += normal * sin(uv.y * 12.0 + uTime * 5.2 + uv.x * 6.283) * 0.015 * sin(uv.y * 3.14159)` (strictly `0` at `v = 0` & `v = 1` so ends stay anchored).
  - Fragment: dual-speed hash/sine ridged streaks `sA = fbmStreak(vec2(vUv.x * 5.5, vUv.y * 2.4 + uTime * 1.15))` and `sB = fbmStreak(vec2(vUv.x * 11.0 + 0.37, vUv.y * 4.2 + uTime * 1.75))`; `streaks = smoothstep(0.26, 0.84, sA * 0.62 + sB * 0.38)`.
  - Foam skirts: `baseFoam = (1.0 - smoothstep(0.0, 0.14, vUv.y)) * (0.72 + 0.28 * sin(vUv.x * 26.0 + uTime * 7.5 + sB * 5.0))`; `crestFoam = smoothstep(0.88, 1.0, vUv.y) * (0.65 + 0.35 * sin(vUv.x * 20.0 - uTime * 4.8))`; `sideFeather = smoothstep(0.0, 0.11, vUv.x) * smoothstep(1.0, 0.89, vUv.x)`.
  - Diurnal teal-ivory & steam tint: `dayMix = clamp(uEnvWeights.x * 1.15 + 0.08, 0.0, 1.0)`; `teal = mix(vec3(0.11, 0.30, 0.33), vec3(0.26, 0.60, 0.63), uWaterIrradiance)`; `foamCol = mix(mix(uSkyMid * 0.65 + vec3(0.16, 0.22, 0.28), uNightWarmTint * 0.82, 0.44), mix(vec3(0.88, 0.95, 0.97), uHorizonColor, 0.22), dayMix)`; Fresnel rim `pow(1.0 - abs(dot(N, V)), 2.5) * 0.42`; base steam tint `smoothstep(0.24, 0.0, vUv.y) * 0.18`.
  - Blueprint reaction: blend into Prussian-cobalt translucent core `#0F2D52` + animated cyan flow ticks `smoothstep(0.78, 0.95, sin((vUv.y * 14.0 + uTime * 3.2) * 6.283))` + ivory side-edge rules.
  - Flags: `transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.NormalBlending`, `customProgramCacheKey = () => 'cp-waterfall-v3'`, ending with `#include <tonemapping_fragment>` + `#include <colorspace_fragment>`.

## 4. Rain-Wet PBR Puddle Sheen & Lantern Shimmer (`src/shaders/seasonMaterial.ts`, `+0` calls, `+0` programs)
Bind `uTime`, `uRainWetness`, `uBlueprintMix`, and per-material `uBpAccent` (`{ value: 0.0 }` on terrain/arch, `{ value: 1.0 }` on brass/metal/enamel/emissive) inside `onBeforeCompile` (bump keys `cp-terrain-v3`, `cp-arch-v3`, `cp-glass-v3`; same program count as V2!).
- **Texture-Free 2-Octave World-XZ Puddle FBM** (guarded by `if (uRainWetness > 0.004)` -> `0` dry ALU):
  ```glsl
  float cpHash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float cpNoise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
    return mix(mix(cpHash21(i),cpHash21(i+vec2(1,0)),f.x),mix(cpHash21(i+vec2(0,1)),cpHash21(i+vec2(1,1)),f.x),f.y);}
  float cpPuddleFbm(vec2 p){return cpNoise2(p*0.55)*0.65 + cpNoise2(mat2(0.8,-0.6,0.6,0.8)*p*1.35)*0.35;}
  ```
- **Color & Roughness Modulation** (replaces legacy `uWeather.z` branch in `buildSeasonColorFragment` & `buildSeasonRoughnessFragment`; hoist `float cpPuddleMask = 0.0;` outside the `if (uRainWetness > 0.004)` guard so roughness & lightmap chunks share it):
  - `float cpFlat = smoothstep(0.65, 0.88, vCpWorldNormal.y);` (strictly `normal.y > 0.65`).
  - `cpPuddleMask = clamp(cpFlat * (0.35 + 0.65 * smoothstep(0.44, 0.72, cpPuddleFbm(vCpWorldPos.xz))) * (1.0 - cpSnowMask), 0.0, 1.0);`
  - Diffuse darken: `diffuseColor.rgb *= mix(1.0, 0.78, cpPuddleMask * uRainWetness);` (plus subtle `0.92` wall damp on `smoothstep(0.20, 0.65, vCpWorldNormal.y) * (1.0 - cpFlat) * (1.0 - cpSnowMask) * uRainWetness`).
  - Specular sheen: `roughnessFactor = mix(roughnessFactor, 0.16, cpPuddleMask * uRainWetness);` (reflects golden lanterns & moon IBL across wet basalt/travertine/oak).
- **Asynchronous `±5%` Lantern Breathing Shimmer (`CYCLES_LIGHTS_FRAGMENT_MAPS`; hoist `float cpWarmLm = 0.0;` beside `cpBakedAo`)**:
  ```glsl
  cpWarmLm = cpLm.b;
  float cpLampPh = vCpWorldPos.x * 0.43 + vCpWorldPos.z * 0.37;
  float cpBreath = 1.0 + 0.032 * sin(uTime * 1.15 + cpLampPh) + 0.018 * sin(uTime * 2.37 - cpLampPh * 1.73);
  vec3 cpWarmIrr = cpWarmLm * uNightWarmTint * (uEnvWeights.y + uEnvWeights.w) * 3.35 * cpBreath * (1.0 + 0.16 * cpPuddleMask * uRainWetness);
  ```

## 5. Smooth Architectural Blueprint Mode (`uBlueprintMix: 0..1`, `+0` calls, `+0` programs)
- **Hook Point (Three.js `0.187.0` `meshphysical.glsl.js:227`)**: Inject before `#include <opaque_fragment>` (linear HDR space, pre-AgX `<tonemapping_fragment>`). Guarded by `if (uBlueprintMix > 0.001)` (`0` ALU when OFF).
- **Core Blueprint Formula (`seasonMaterial.ts`)**:
  ```glsl
  if (uBlueprintMix > 0.001) {
    vec3 bpN = normalize(vCpWorldNormal); vec3 bpV = normalize(cameraPosition - vCpWorldPos);
    vec3 bpPaper = vec3(0.010, 0.036, 0.105) * (0.74 + 0.26 * cpBakedAo) + vec3(0.006, 0.016, 0.036) * clamp(bpN.y, 0.0, 1.0); // -> #0F2D52 under AgX
    float yS = vCpWorldPos.y * 2.0; // 0.5m world-Y elevation contours
    float yLine = (1.0 - smoothstep(0.0, max(fwidth(yS), 1e-4) * 1.35, abs(fract(yS - 0.5) - 0.5)))
                * (1.0 - smoothstep(0.92, 0.99, abs(bpN.y))); // flat-slab anti-moiré guard
    vec2 gXZ = abs(fract(vCpWorldPos.xz - 0.5) - 0.5) / max(fwidth(vCpWorldPos.xz), vec2(1e-4));
    float deckGrid = (1.0 - min(min(gXZ.x, gXZ.y), 1.0)) * smoothstep(0.82, 0.96, abs(bpN.y)) * 0.26;
    float fresnelChalk = smoothstep(0.22, 0.78, pow(1.0 - clamp(abs(dot(bpN, bpV)), 0.0, 1.0), 2.6)) * 0.80;
    float lmGold = clamp(uBpAccent * 0.55 + cpWarmLm * 0.45, 0.0, 1.0); // interactive pivots/emissive + landmark cores
    vec3 bpCol = bpPaper + vec3(0.56, 0.86, 0.98) * clamp(yLine * 0.72 + deckGrid + fresnelChalk, 0.0, 1.0)
               + vec3(0.92, 0.58, 0.16) * (lmGold * (0.35 + 0.45 * fresnelChalk));
    outgoingLight = mix(outgoingLight, bpCol, uBlueprintMix);
  }
  ```
- **Island-Wide Mirroring (`+0` net programs)**:
  - **Non-lightmapped island materials** (`Mat_Metal_Silver`, `Mat_Brass_Warm`, `Mat_Miniature_Enamel`, `Mat_Emissive_*`): expose `accentMaterials` from `worldLoader.ts` (or collect alongside `emissiveMaterials` during `patchIslandMaterials`) and patch 1-for-1 with `cp-accent-v3` (`uBpAccent = 1.0`, `cpWarmLm = 0.0`, `cpBakedAo = 1.0`) — replaces their unpatched `MeshStandardMaterial` programs 1-for-1 (`+0` programs) and gives all brass/enamel/emissive pivots the signature soft golden architectural callout!
  - **`foliageWind.ts` (`cp-foliage-v1`) & Glass (`cp-glass-v3`)**: bind `uBlueprintMix`; foliage shifts to cyanotype stamp ink (`#143A66` + `#7FD4FF` Fresnel rim), glass shifts to luminous cyan drafting glazing (`#123A66` + `#38BDF8` edge).
  - **`skyDome.ts` (`cp-sky-v1`)**: bind `uBlueprintMix`; blend `sky` -> Prussian-cobalt gradient (`#0C2340` zenith -> `#14355C` horizon) + faint drafting latitude/longitude hairline arcs (`v3-01-sky-ocean.md`).
  - **`waterShader.ts` (`cp-water-v1`)**: bind `uBlueprintMix`; blend `col` -> matte drafting plate `#0A1F3A` + `fwidth`-antialiased `1.5m` bathymetric contours on `sdIsland(p)` + `#14355C` horizon fade.
  - **`lighting.ts` (`FogExp2` post-colorspace guard!)**: In Three.js `0.187.0`, `#include <fog_fragment>` executes *after* `<colorspace_fragment>` (`meshphysical.glsl.js:230`). Lerp `fog.color` toward `#14355C` by `uBlueprintMix`, scale `fog.density *= (1.0 - 0.45 * uBlueprintMix)`, and dim `glowHalos` by `(1.0 - 0.75 * uBlueprintMix)` so Blueprint Mode stays pure Prussian-cobalt at Noon, Golden Hour, and Midnight alike.

## 6. Verification Checklist & Performance Guardrails
- **Program Stability**: Measure `renderer.info.programs.length` after `prewarm()` (`~24 <= 48`), then toggle Blueprint ON/OFF, Rain ON/OFF, Cutaway ON/OFF, Winter/Twilight/Noon -> assert **`delta_progs == 0`**.
- **Draw Calls**: Assert `CP_LightCones` = `1` call (`count=4`), `CP_Waterfall_Flow` = `1` call; Mobile Eco steady `<= 120`, Desktop Ultra `<= 150`.
- **Visual QA**: Confirm lighthouse beam sweeps smoothly only for `uNightWeight > 0.25` with zero hard cone edges, waterfall foam hugs `v < 0.14` & `v > 0.88`, wet puddles shimmer only on `normal.y > 0.65`, lantern `lightMap.b` breathes asynchronously `±5%`, and Blueprint Mode transitions in `0.75s` with zero fog tint bleed or flat-floor moiré.
