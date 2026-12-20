# 04 — GLSL Shaders, Physical Water, Seasons & GPU VFX Architecture

> **Target Stack**: Three.js `0.187.0` (`WebGLRenderer`, GLSL ES 3.00) + `vite-plugin-glsl` + Blender 5.3 Cycles UV2 lightmaps (`TEXCOORD_1` → `uv1`).
> **Redlines**: Mobile Eco compiled programs `<= 48` (target **35**) · Draw calls `<= 120` Mobile / `<= 150` Desktop · Locked `60 fps` · Scrubbing `uTimePhase`/`uSeason` **`delta_progs == 0`** · **Zero** scene-depth RTTs.

---

## 1. Shared Global Uniform Bus (`SharedEnvUniforms`)

Allocate one uniform dictionary at boot and assign its `{ value }` wrapper references directly onto every custom `ShaderMaterial` and `onBeforeCompile` hook (`Object.assign(shader.uniforms, sharedEnvUniforms)`). Mutate `.value` / `.value.set()` once per frame using `THREE.Timer` (r187; never deprecated `THREE.Clock`) — **zero** per-material traversal and **zero** heap allocation per frame.

| Uniform | GLSL Type | Range / Contract | Mutated By |
| :--- | :--- | :--- | :--- |
| `uTime` | `float` | `timer.getElapsed()` (wrapped `mod(t, 4096.0)` for `mediump` safety) | Frame loop |
| `uTimePhase` | `float` | `[0..1)` (`0.00` Midnight, `0.22` Dawn, `0.50` Noon, `0.76` Golden, `0.86` Twilight) | Diurnal controller |
| `uSunDir` / `uMoonDir` | `vec3` | Normalized world-space celestial vectors | Diurnal controller |
| `uSkyZenith` / `uSkyMid` / `uHorizonColor` | `vec3` | Linear working-space sky/horizon palette (synced with `scene.fog.color`) | Diurnal controller |
| `uDaySkyTint` / `uNightWarmTint` | `vec3` | Linear irradiance multipliers for Cycles UV2 channels `G` and `B` | Diurnal controller |
| `uEnvWeights` | `vec4` | `(daySkyWeight, nightWarmWeight, nightStarWeight, singleLightBoost)` | Diurnal + Tier |
| `uSeason` | `float` | Continuous cyclic `[0..4)` (`0` Spring, `1` Summer, `2` Autumn, `3` Winter) | Season controller |
| `uSeasonWeights` | `vec4` | Normalized smoothstep `(wSpring, wSummer, wAutumn, wWinter)` computed on CPU | Season controller |
| `uWeather` | `vec4` | `(snowAccum 0..1, deciduousThin 0..1, rainIntensity 0..1, windStrength 0..2)` | Season + Open-Meteo |
| `uWindDir` | `vec2` | Normalized XZ breeze direction | Season + Open-Meteo |
| `uMeltZones[6]` | `vec4[6]` | `xyz = worldPos`, `w = 1.0 / (radius * radius)` (cabin hearth, deck, onsen, shrine braziers) | Static island config |

**r187 ShaderMaterial Rule**: Leave `glslVersion` unset (Three.js prepends `#version 300 es` automatically and keeps `gl_FragColor` alias required by `#include <tonemapping_fragment>` and `#include <colorspace_fragment>`). Never write `#version 300 es` or `#extension` lines inside `ShaderMaterial`.

---

## 2. Single-Pass Architectural Miniature Water Shader

**Mesh**: Single circular ocean disc (`CircleGeometry(260, 72)` with radial ring subdivisions near shore `r <= 48m`, rotated `-PI/2`, `y = 0.0`, `transparent: false`, `depthWrite: true`, `1` draw call). Eliminates scene-depth RTTs and backbuffer copies entirely.

### Analytic Island SDF & Single-Pass Bathymetry
Represent the island coastline with a smooth-minimum union (`smin`) of 3–4 analytic discs/capsules matching `island_layout.json` (`d < 0` inland/under cliff, `d = 0` shoreline, `d > 0` open sea). For intricate coves, optionally swap `sdIsland(p)` for a single `128×128` R8 baked signed-distance map (`~6 KB`, linear filtered, `NoColorSpace`).

```glsl
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
// Returns distance outside shoreline in meters (0 at beach/cliff edge)
float sdIsland(vec2 p) {
  float mainTerrace = length((p - vec2(0.0, 0.0)) * vec2(0.92, 1.05)) - 19.5;
  float sanctuary   = length(p - vec2(11.0, -9.5)) - 9.2;
  float onsenCove   = length(p - vec2(-12.5, 6.0)) - 7.8;
  return smin(smin(mainTerrace, sanctuary, 4.5), onsenCove, 4.0);
}
```

### Shading Stack (Vertex + Fragment)
1. **Damped Vertex Swell**: 2 low-frequency sine swells (`amp = 0.045m`) attenuated at shore by `smoothstep(0.0, 3.5, max(d, 0.0))` so water never clips pier posts or beach steps.
2. **Dual Scrolling Normal Waves**: Sample one `256×256` tileable tangent-space normal map twice (`RepeatWrapping`, linear `NoColorSpace`) at prime-ratio scales/velocities:
   - `n1 = texture(uWaterNormalMap, p.xz * 0.095 + uTime * vec2(0.022, 0.015)).xyz * 2.0 - 1.0;`
   - `n2 = texture(uWaterNormalMap, p.xz * 0.165 - uTime * vec2(0.017, 0.026)).xyz * 2.0 - 1.0;`
   - `vec3 N = normalize(vec3((n1.xy + n2.xy) * uNormalStrength, 1.0)).xzy;` (world-up `+Y`, attenuated with radial distance `mix(1.0, 0.25, farMask)` to kill distant aliasing).
3. **Beer-Lambert Absorption (Teal → Navy)**:
   - `float depth = max(d, 0.0) * 0.42 + smoothstep(0.0, 12.0, d) * 3.5;`
   - `vec3 absorb = exp(-vec3(0.42, 0.13, 0.07) * depth);` (red drops first → luminous coastal jade/teal → pelagic Prussian navy).
   - `vec3 bodyCol = mix(uDeepWaterColor, uShallowWaterColor, absorb) * uWaterIrradiance;`
4. **Shoreline Foam & Advancing Ripples**:
   - `float shoreMask = smoothstep(2.4, 0.0, d);`
   - `float ripple = sin(d * 5.8 - uTime * 2.2 + (n1.x + n2.y) * 2.6);`
   - `float foam = clamp(smoothstep(0.55, 0.0, d) + smoothstep(0.68, 0.92, ripple) * shoreMask * 0.75, 0.0, 1.0);`
   - Break foam edge using `n2.z` micro-variation; tint foam with `uHorizonColor * 0.35 + vec3(0.65) * uWaterIrradiance` so foam darkens naturally at midnight instead of glowing neon white.
5. **Schlick Fresnel Sky/Sun Reflection**:
   - `vec3 V = normalize(cameraPosition - vWorldPos);` (world space — never view-space `normalMatrix`).
   - `float F = 0.02 + 0.98 * pow(1.0 - max(dot(N, V), 0.0), 5.0);`
   - Sample analytic sky reflection gradient `evalSkyBand(reflect(-V, N))` (zero cubemap fetch!) + sun/moon Blinn-Phong glitter (`pow(max(dot(N, normalize(L + V)), 0.0), 220.0)`).
6. **Zero-Seam Ocean-to-Sky Horizon Fade**:
   - `float horizonFade = smoothstep(55.0, 235.0, length(vWorldPos.xz));`
   - `col = mix(col, uHorizonColor, horizonFade);` **before** `#include <tonemapping_fragment>` + `#include <colorspace_fragment>` — bit-identical to the sky dome's lower hemisphere (`0.0` seam on both Desktop Composer and Mobile Single-Pass).

---

## 3. Continuous 4-Season Materials (`uSeason` 0..4) & Synchronized Shadows

All opaque terrain, roofs, architecture, and botanical foliage stay on **`MeshStandardMaterial`** patched via `onBeforeCompile` (zero `MeshPhysicalMaterial` on opaque meshes). All seasonal weights are precomputed once on CPU per frame into `uSeasonWeights` + `uWeather`.

### Exact World Position & Normal Injection (r187 Safe)
In Three.js `0.187.0`, `worldpos_vertex` declares `worldPosition` only conditionally (`USE_ENVMAP || USE_SHADOWMAP || ...`), and `normalMatrix` is view-space. Always inject explicit world varyings in `#include <worldpos_vertex>`:
```glsl
vec4 cpWp = vec4(transformed, 1.0);
vec3 cpWn = objectNormal;
#ifdef USE_INSTANCING
  cpWp = instanceMatrix * cpWp;
  cpWn = mat3(instanceMatrix) * cpWn;
#endif
cpWp = modelMatrix * cpWp;
vCpWorldPos = cpWp.xyz;
vCpWorldNormal = normalize(mat3(modelMatrix) * cpWn);
```

### Oklab Perceptual Foliage Tinting (`chunks/oklab.glsl`)
Inject into `#include <color_fragment>` on `cp-foliage-v1` (botanical alpha-card atlas). Use Björn Ottosson's exact D65 linear-sRGB ↔ Oklab transforms with `max(..., 1e-6)` to prevent mobile `pow(0.0, 1/3)` NaNs:
```glsl
vec3 linearToOklab(vec3 c) {
  float l = 0.4122214708*c.r + 0.5363325363*c.g + 0.0514459929*c.b;
  float m = 0.2119034982*c.r + 0.6806995451*c.g + 0.1073969566*c.b;
  float s = 0.0883024619*c.r + 0.2817188376*c.g + 0.6299787005*c.b;
  vec3 lms = pow(max(vec3(l, m, s), 1e-6), vec3(0.33333334));
  return vec3(
     0.2104542553*lms.x + 0.7936177850*lms.y - 0.0040720468*lms.z,
     1.9779984951*lms.x - 2.4285922050*lms.y + 0.4505937099*lms.z,
     0.0259040371*lms.x + 0.7827717662*lms.y - 0.8086757660*lms.z);
}
vec3 oklabToLinear(vec3 lab) {
  vec3 lms = vec3(
    lab.x + 0.3963377774*lab.y + 0.2158037573*lab.z,
    lab.x - 0.1055613458*lab.y - 0.0638541728*lab.z,
    lab.x - 0.0894841775*lab.y - 1.2914855480*lab.z);
  lms = lms * lms * lms;
  return max(vec3(
     4.0767416621*lms.x - 3.3077115913*lms.y + 0.2309699292*lms.z,
    -1.2684380046*lms.x + 2.6097574011*lms.y - 0.3413193965*lms.z,
    -0.0041960863*lms.x - 0.7034186147*lms.y + 1.7076147010*lms.z), 0.0);
}
```
- Per-tree species encoded in vertex `COLOR_0` (`r = deciduousMask`, `g = sakuraMask`, `b = perCardSeed`):
  - **Spring (`wSpring`)**: shift sakura cards toward warm petal blush `(L + 0.16, a + 0.09, b + 0.02)`; fresh shoots `+0.04 L`.
  - **Summer (`wSummer`)**: identity atlas green (deep chlorophyll saturation, zero muddy darkening).
  - **Autumn (`wAutumn`)**: deciduous cards blend via `b` seed between Kyoto maple crimson `(0.48, 0.16, 0.08)` and ginkgo gold `(0.74, 0.03, 0.15)` in Oklab space.
  - **Winter (`wWinter`)**: evergreen needles cool slightly `(-0.02 a, -0.03 b)` + upward frost dusting.

### Winter Deciduous Leaf Thinning + Synchronized `customDepthMaterial`
- **Vertex Wind Chunk (`chunks/canopy_wind.glsl`)**: dual-frequency sway weighted by `aWindWeight` (baked in `uv.y` or vertex alpha) + world phase `dot(cpWp.xz, uWindDir) * 0.45`.
- **Deciduous Thinning** (before `#include <alphatest_fragment>`):
  ```glsl
  if (uWeather.y > 0.004 && vDeciduousMask > 0.5) {
    if (vCardSeed < uWeather.y * 0.82) discard; // deterministic per-card drop, zero popping
  }
  ```
- **Shadow Sync**: Every wind-animated alpha-card foliage mesh assigns a shared `MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: foliageAtlas, alphaTest: 0.45, side: THREE.DoubleSide })` patched with the **exact same** `canopy_wind.glsl` vertex displacement and deciduous thinning `discard`, using cache key `'cp-foliage-depth-v1'`.
- **Desktop vs Mobile**: `alphaToCoverage = !isMobileEco` (Desktop MSAA feathered edges; Mobile 0× MSAA crisp cutout). Set `renderer.shadowMap.autoUpdate = false` and throttle shadow refresh to `10 Hz` Day / `4 Hz` Night / `0 Hz` `prefers-reduced-motion` (+ dirty flag on season/time scrub).

### World-Normal-Gated Snow Accumulation & Thermal Melt Rings
Inject into `#include <color_fragment>` and `#include <roughnessmap_fragment>` on `cp-arch-v1` / `cp-terrain-v1`, strictly guarded by `if (uWeather.x > 0.004)` so Spring/Summer/Autumn pay **0 ALU**:
```glsl
if (uWeather.x > 0.004) {
  float upMask = smoothstep(0.56, 0.86, vCpWorldNormal.y);
  float melt = 0.0;
  for (int i = 0; i < 6; i++) {
    vec3 dp = vCpWorldPos - uMeltZones[i].xyz;
    melt = max(melt, smoothstep(1.0, 0.22, dot(dp, dp) * uMeltZones[i].w));
  }
  float snow = clamp(upMask * uWeather.x * (1.0 - melt * 0.96), 0.0, 1.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.90, 0.96), snow);
  // In roughnessmap_fragment: roughnessFactor = mix(roughnessFactor, 0.82, snow);
}
```
On Desktop Ultra only, add subtle view-dependent micro-crystal glints (`step(0.985, hash21(floor(vCpWorldPos.xz * 220.0))) * smoothstep(14.0, 3.0, camDist)`).

---

## 4. Diurnal Sky Dome (`uTimePhase` 0..1) & Cycles UV2 Lightmap (`+0` Recompiles)

### Procedural Atmospheric Sky Dome (`ShaderMaterial`, `BackSide`, `depthWrite: false`, `fog: false`, `1` draw call)
Sphere (`Radius = 290m`, `32×16` segs) centered on camera XZ (keeps horizon constant during walk-in).
- **Diurnal Gradient**: 3-stop smooth vertical ramp (`uHorizonColor → uSkyMid → uSkyZenith` via `pow(clamp(dir.y, 0.0, 1.0), 0.55)`) + forward Mie solar/lunar aureole (`pow(max(dot(dir, uSunDir), 0.0), 12.0) * uSunGlowCol + smoothstep(0.9985, 0.9994, sunDot) * uSunDiscCol`).
- **Horizon Fog Sync**: For `dir.y <= 0.02`, smoothly clamp output to `uHorizonColor` before `#include <tonemapping_fragment>` + `#include <colorspace_fragment>` — matching Water's outer skirt and synced with `scene.fog = new THREE.FogExp2(uFogColor, uFogDensity)` (always mounted from frame 0; never toggled `null`).
- **Procedural Milky Way & Twinkling Stars**: Guarded by `if (uEnvWeights.z > 0.004)` (0 ALU by day):
  - **Milky Way**: `float band = exp(-pow(abs(dot(dir, normalize(vec3(0.35, 0.72, -0.59)))), 1.6) * 9.5);` modulated by 2 cheap trigonometric dust-lane waves (`sin(dir.x*9.0 + cos(dir.z*7.0))`) tinted pale indigo-gold (`vec3(0.18, 0.24, 0.42)`).
  - **Stars**: single octahedral/spherical quantized cell hash (`floor(dir * 160.0)`) producing pinpoint stars (`smoothstep(0.992, 0.999, h)`) with per-star Kelvin tint and slow twinkle `0.75 + 0.25 * sin(uTime * 2.2 + h * 40.0)`, attenuated near horizon by `smoothstep(0.04, 0.30, dir.y)`.

### Cycles UV2 3-Channel Lightmap Decoder (`delta_progs == 0`)
Blender 5.3 bakes one 8-bit linear WebP lightmap (`2048px` Desktop / `1024px` Mobile, `colorSpace = THREE.NoColorSpace`, `channel = 1` reading glTF `TEXCOORD_1` → `uv1`): **`R` = AO**, **`G` = DaySky indirect**, **`B` = NightWarm interior/lantern spill**.
- Replace `#include <lights_fragment_maps>` in `cp-arch-v1` / `cp-terrain-v1` (and **omit** `material.aoMap` completely so `HAS_AOMAP` stays `false`, saving 1 texture fetch + removing an entire program permutation axis!):
  ```glsl
  #ifdef USE_LIGHTMAP
    vec3 lm = texture2D(lightMap, vLightMapUv).rgb;
    float ao = mix(1.0, lm.r, 0.85);
    vec3 dayIrr  = lm.g * uDaySkyTint    * uEnvWeights.x;
    vec3 warmIrr = lm.b * uNightWarmTint * (uEnvWeights.y + uEnvWeights.w);
    irradiance += dayIrr + warmIrr;
    reflectedLight.indirectDiffuse *= ao;
    #if defined(USE_ENVMAP) && defined(STANDARD)
      float dotNV = saturate(dot(geometryNormal, geometryViewDir));
      reflectedLight.indirectSpecular *= computeSpecularOcclusion(dotNV, ao, material.roughness);
    #endif
  #endif
  ```
- **Mobile Eco PointLight Compensation**: Desktop runs `3` PointLights (`uEnvWeights.w = 0.0`); Mobile Eco runs `1` PointLight (`Hearth`) and sets `uEnvWeights.w = 0.35` so warm interior/shrine spills stay luminous with 2 fewer real-time lights.

---

## 5. Single-Draw-Call GPU Particle Architecture (7 Recipes, 0 CPU Alloc)

All 7 VFX recipes run 100% in GLSL vertex shaders from static `InstancedBufferAttribute`s uploaded once at boot (`aHomePos: vec3`, `aSeed: vec4(phase, speed, scale, tag)`), `frustumCulled = false`, identity `instanceMatrix` (not needed if shader builds billboard directly from `viewMatrix` basis vectors `vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0])`, `camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1])`). **0 bytes/frame CPU allocation; max 3 draw calls total** (culled via `mesh.visible = activeWeight > 0.004`).

| Pool Mesh (1 Draw Call Each) | Blend / Depth | Recipes Multiplexed via `aSeed.w` + Uniform Weights | Desktop / Mobile Count |
| :--- | :--- | :--- | :--- |
| **`CP_Seasonal_Drifters`** (`InstancedMesh`, 2-tri quad) | `NormalBlending`, `depthWrite: false` | **Sakura Petals** (Spring: 3D axis tumble, heart-oval SDF, pink-white) · **Autumn Leaves** (Autumn: figure-8 flutter, maple diamond SDF, crimson/gold) · **Snowflakes** (Winter: helical drift, soft radial flake) · **Rain Streaks** (Weather: velocity-stretched vertical capsule aligned to `uWindDir`, `aSeed.w > 0.65` slot) | `420` / `180` |
| **`CP_Night_Glow`** (`InstancedMesh`, 2-tri quad) | `AdditiveBlending`, `depthWrite: false` | **Golden Fireflies** (Spring/Summer dusk–night: Lissajous 3D wander over gardens/cove + `pow(0.5+0.5*sin(t*2.4+phase), 4.0)` 2700K HDR core) + **Hearth/Festival Embers** (Winter/Matsuri rising warm sparks via `uEmberWeight`) | `160` / `72` |
| **`CP_Vapor_Mist`** (`InstancedMesh`, 2-tri quad) | `NormalBlending`, `depthWrite: false` | **Onsen Rising Steam** (`tag < 0.5`: anchored to onsen pool, helical rise `mod(t*speed+phase, 1.0)`, expand `0.4→1.8m`, smooth bell alpha boosted in Winter/Night) · **Coastal Cove Mist** (`tag >= 0.5`: low tangential drift rings at `y=0.3..1.4m` during Dawn/Rain) | `84` / `40` |

*Why `InstancedMesh` quads instead of `THREE.Points`?* `gl_PointSize` is clamped to `64px` on several mobile GPUs and clips abruptly when the center leaves the frustum; 2-tri instanced quads allow 3D petal/leaf tumbling, velocity-aligned rain streaks, and large soft steam plumes with **zero** driver point-size limits.

---

## 6. Shader-Program Deduplication (`<= 48` Mobile), `customProgramCacheKey` & ALU Guards

Verified against Three.js `0.187.0` `WebGLPrograms.js` (`getProgramCacheKey`):

### 8 Ironclad Deduplication & `delta_progs == 0` Rules
1. **Fixed Light Topology**: Never add/remove lights or toggle `castShadow` after boot (`numDirLights`, `numPointLights`, `numHemiLights`, `numDirLightShadows` are cache-key axes). Keep `1` DirectionalLight (repositioned/recolored between Sun & Moon), `1` HemisphereLight, and fixed PointLights (`1` Mobile / `3` Desktop); fade inactive lights via `intensity = 0`.
2. **Permanent `FogExp2`**: Mount `scene.fog = new THREE.FogExp2(...)` before compile; animate `color`/`density` only (`fog` presence is a cache-key axis).
3. **Canonical Family `customProgramCacheKey()`**: Return **only** static family IDs: `'cp-arch-v1'`, `'cp-terrain-v1'`, `'cp-foliage-v1'`, `'cp-foliage-depth-v1'`, `'cp-glass-v1'`. Never put material UUIDs, hex colors, or uniform floats in the key, and never omit it on `onBeforeCompile` materials.
4. **Zero `MeshPhysicalMaterial` on Opaque World Geometry**: Strip `KHR_materials_specular`/`clearcoat`/`sheen` in `optimize-glb.mjs` (each extension spawns a duplicate PBR program). Reserve custom lightweight `ShaderMaterial` for Water, Sky, Mirror, and Particles.
5. **No `aoMap` Slot on Lightmapped Meshes**: Cycles UV2 channel `R` already carries AO; keeping `aoMap = null` eliminates `HAS_AOMAP` permutations.
6. **Uniform Material Slot Signatures**: Pack PBR into one shared 3-band signature (`map` + optional `normalMap`/`roughnessMap` shared via atlases) and share material instances across meshes. Avoid mixing `vertexColors: true/false` within the same shader family (`cp-foliage-v1` always has `COLOR_0`).
7. **Single-Pass Thin Transparents**: Set `forceSinglePass = true` on double-sided architectural glass/shoji/lantern panes (`-1` pass & prevents Front/Back split programs).
8. **Boot Pre-Warm & CI Gate**: Mount all seasonal/particle meshes visible at frame 0 behind `#lcp-preloader`, call `await renderer.compileAsync(scene, camera)` (uses `KHR_parallel_shader_compile`), then assert in Playwright: `programs_boot <= 48` (Mobile Eco) and `programs_after_full_scrub - programs_boot === 0`.

### Mobile Eco Compiled Program Budget (`35 <= 48`, +13 Headroom)

| Shader Family / Material Class | Base Type | Cache Key / Notes | Est. Programs |
| :--- | :--- | :--- | :---: |
| Architecture & Props (UV2 Lightmapped, opaque) | `MeshStandardMaterial` | `cp-arch-v1` (map / map+norm / untextured × standard/instanced) | `8` |
| Terrain, Cliffs, Snow & Paths (UV2 Lightmapped) | `MeshStandardMaterial` | `cp-terrain-v1` (snow + melt rings) | `3` |
| Botanical Foliage Canopies + Shadow Depth | `MeshStandardMaterial` + `MeshDepthMaterial` | `cp-foliage-v1` (`2`) + `cp-foliage-depth-v1` (`2`, mesh + instanced) | `4` |
| Architectural Glass, Lanterns, Emissives & Mirror | `MeshStandardMaterial` / `ShaderMaterial` | `cp-glass-v1` (`2`), emissive atlas (`2`), `cp-mirror-v1` (`1`) | `5` |
| Avatar, Koi, Cranes, Boats & Dynamic Unlit Props | `MeshStandardMaterial` / `MeshBasicMaterial` | Non-lightmapped standard (`4`), unlit UI/halos/shadows (`3`) | `7` |
| Ocean Water + Procedural Sky Dome | `ShaderMaterial` | `cp-water-v1` (`1`), `cp-sky-v1` (`1`) | `2` |
| GPU Particles (`Drifters`, `Glow`, `Vapor`) | `ShaderMaterial` | 3 unified single-draw-call pools | `3` |
| Standard Shadow Depth Casters (opaque / instanced) | Internal `MeshDepthMaterial` | Auto-cached by Three.js shadow pass | `3` |
| **Total Mobile Eco Compiled Programs** | — | **Single-pass native AgX (`Post = 0`)** | **`35` / `48`** |

### Mobile Eco ALU & Fill-Rate Guards
- **Uniform-Coherent Dynamic Branching**: Guard seasonal/nocturnal/weather blocks behind `if (uWeather.x > 0.004)` (snow + 6 melt loops), `if (uWeather.z > 0.004)` (rain wetness/streaks), and `if (uEnvWeights.z > 0.004)` (Milky Way + stars). Uniform conditions execute with zero warp divergence on Apple/Adreno/Mali GPUs.
- **Sampler & Precision Cap**: `<= 3` texture fetches per opaque Mobile fragment (`albedo`, `uv1 lightmap`, optional packed `roughness/normal`); `highp` for world coords, SDF, and Oklab, `mediump` for tint/fog/particle color varyings.
- **Zero Offscreen Passes on Mobile Eco**: `postprocessing` (`EffectComposer`/Bloom) is dynamically imported on Desktop Ultra only (`0 B` downloaded, `0` FBO switches on Mobile Eco); Mobile relies on native `AgXToneMapping` + 1-draw-call additive `SinglePass_Glow_Halos` (`dpr <= 1.35`, `0× MSAA`, 30fps idle throttle after `2.5s`).
