# V4 VFX Engineering Spec: Sky Lanterns, Waterfall Splash Mist, Fireflies & Stream Shader

Target: **Three.js `0.187.0`** (WebGL2, Mobile Eco direct `AgXToneMapping` / Desktop Ultra `EffectComposer` `BloomEffect(threshold=1.0)` + `ToneMappingEffect(AGX)`).
Net Budget Delta: **`+1` draw call** (`CP_SkyLanterns`), **`+1` shader program** (`cp-lantern-v4`), **`delta_progs == 0`** across all runtime triggers, **`0` CPU per-instance uploads/frame**.

---

## 1. `CP_SkyLanterns` (`home-src/src/scene/skyLanterns.ts`, `+1` call, `+1` program `cp-lantern-v4`)

### 1.1 Geometry & Prewarm Contract
- **Profile (`48` tris/instance)**: `new THREE.CylinderGeometry(0.14, 0.095, 0.34, 6, 3, false)` (`h = 0.34m`, `r_top = 0.14m`, `r_bot = 0.095m`; `36` side + `6` top + `6` bottom = `48` tris -> `864` Desktop / `576` Mobile tris).
- **In-place Kongming Sculpt** (before `computeVertexNormals()`): for `h = (y + 0.17) / 0.34`, swell side vertices (`r > 0.001`) radially by `1.0 + 0.18 * Math.sin(Math.PI * Math.pow(h, 0.85))`; dome top cap center (`y = +0.185`) and recess bottom cap center (`y = -0.125`) so upward views see a glowing candle aperture with `side: THREE.FrontSide` (zero self-overdraw).
- **Counts & Tiering**: `LANTERN_DESKTOP = 18`, `LANTERN_MOBILE = 12`; `setTier(isMobileEco)` updates `mesh.count = isMobileEco ? 12 : 18`.
- **Zero-Stutter Prewarm (`delta_progs == 0`)**: Instantiate & `scene.add(mesh)` in `main.ts:initWorld()` **before** `await engine.prewarm()`. Keep `visible = true`, `frustumCulled = false`, `castShadow = false`, `receiveShadow = false`, `renderOrder = 13`, identity `instanceMatrix`, `matrixAutoUpdate = false` permanently. Inactive instances scale to `0` & clip via `gl_Position = vec4(2.0, 2.0, 2.0, 1.0)` in vertex shader.

### 1.2 Static `InstancedBufferAttribute` Layout (Uploaded Once at Boot)
| Attribute | Type | Layout & Distribution (`i = 0..17`, deterministic Mulberry32 seed `20261221`) |
| :--- | :--- | :--- |
| `aReleaseOrigin` | `vec3` | Interleaved `i % 3` (Desktop `6`/site, Mobile `4`/site): `0` South Quay `[0.0, 1.4, 7.6]` (`±0.65, ±0.12, ±0.45`); `1` JP Onsen Courtyard `[-6.8, 2.2, -0.5]` (`±0.45, ±0.10, ±0.40`); `2` HQ Terrace `[1.8, 3.2, 1.5]` (`+0.1..+1.1, ±0.10, +0.4..+1.2`, clears SE eave). |
| `aAmbientOrigin` | `vec4` | `(ambX, ambBaseY, ambZ, ambEligible)` with `ambEligible = (i < 5 \|\| i === 12) ? 1.0 : 0.0` (**6 Desktop / 5 Mobile**). Anchored on outer sea ring (`R = 14.2..19.2m`, `y0 = 3.5..4.1m`): `[14.2,3.6,8.8]`, `[-14.0,3.8,9.2]`, `[16.8,3.5,-1.6]`, `[-16.8,3.9,-2.2]`, `[12.6,4.1,-11.4]`, `[-11.8,3.7,-12.6]`. |
| `aMotion` | `vec4` | `(phase01, staggerSec, speedScale, sizeScale)`: `phase01 = (i * 0.61803398875) % 1`, `staggerSec = (i / 17) * 3.4 + rng()*0.25` (`0..3.65s`), `speedScale = 0.86 + rng()*0.28`, `sizeScale = 0.88 + rng()*0.26`. |

### 1.3 Uniforms, Controller API & `main.ts` Wiring
- Shared refs from `SharedEnvUniforms`: `uTime`, `uNightWeight`, `uWeather`, `uWindDir`, `uBlueprintMix`.
- Local scalar uniforms: `uReleaseAge = { value: -1.0 }` (`-1` idle, `0..14.0s` wave) and `uAmbientRestore = { value: 1.0 }` (snaps to `0` on release, damps `0 -> 1` over `1.8s` post-wave so ambient lanterns return without popping).
- API: `createSkyLanterns(scene, envUniforms, isMobileEco) -> { releaseLanterns(), isReleaseActive(), update(dt, elapsed), setTier(isMobileEco), dispose() }`.
- Triggered by `#tool-lanterns-btn` (`天燈祈願`) or `L` key -> `skyLanterns.releaseLanterns()`, `audioBridge.playSfx('lantern_chime')`, `engine.markActive()`. Include `skyLanterns.isReleaseActive()` in `main.ts` `nextBusy` (holds 60fps during 14s wave, returns to 30fps idle after); pass `lanternActive ? frame.dt : animDt` so `reducedMotion` still plays user-triggered launches.

### 1.4 GLSL Core (`cp-lantern-v4`, `NormalBlending`, `FrontSide`, `depthWrite: false`, `fog: false`)
```glsl
// Vertex: dual behaviour + zero-clip analytic building keep-out + buoyant pitch/roll sway
bool inRelease = (uReleaseAge >= 0.0 && uReleaseAge < 14.0);
float ph = aMotion.x * 6.2831853, spd = aMotion.z, vis = 0.0, sc = aMotion.w;
vec3 worldCenter = vec3(0.0);
if (inRelease) {
  float localAge = uReleaseAge - aMotion.y;
  float flightDur = mix(10.3, 9.8, aMotion.x); // stagger + flightDur <= 14.0s
  float u = localAge / flightDur;
  if (u > 0.0 && u < 1.0) {
    vis = smoothstep(0.0, 0.08, u) * (1.0 - smoothstep(0.76, 1.0, u));
    sc *= (0.78 + 0.22 * smoothstep(0.0, 0.14, u));
    float riseY = (11.8 + 4.4 * spd) * pow(u, 0.88);
    vec2 drift = uWindDir * (localAge * (0.26 + uWeather.w * 0.34) * spd);
    vec2 clearOut = normalize(aReleaseOrigin.xz + vec2(0.01, 0.1)) * smoothstep(0.0, 2.2, localAge) * 0.85;
    float tSw = uTime * (0.75 + 0.35 * spd) + ph;
    vec2 eddy = vec2(sin(tSw), cos(tSw * 0.83)) * (0.38 * smoothstep(0.0, 0.25, u));
    worldCenter = aReleaseOrigin + vec3(drift.x + clearOut.x + eddy.x, riseY, drift.y + clearOut.y + eddy.y);
  }
} else {
  float nGate = smoothstep(0.35, 0.58, uNightWeight) * (1.0 - smoothstep(0.35, 0.88, uWeather.z) * 0.75) * uAmbientRestore * aAmbientOrigin.w;
  float cyc = fract(aMotion.x + uTime * (0.036 + 0.010 * spd));
  float yPos = mix(aAmbientOrigin.y, 18.0, cyc); // seamless 3.5..18m sky drift
  vis = nGate * smoothstep(0.0, 0.12, cyc) * (1.0 - smoothstep(0.80, 1.0, cyc));
  vec2 pXZ = aAmbientOrigin.xz + uWindDir * (cyc * (3.2 + uWeather.w * 2.4))
           + vec2(sin(uTime * 0.45 + ph), cos(uTime * 0.39 + ph)) * 0.65;
  float ellip = length(pXZ / vec2(13.8, 11.8)); // zero-clip island perimeter guard (peakY <= 9.8m)
  float safeR = mix(1.04, 0.0, smoothstep(9.8, 11.2, yPos));
  if (ellip < safeR) pXZ *= safeR / max(ellip, 0.001);
  worldCenter = vec3(pXZ.x, yPos, pXZ.y);
}
if (vis < 0.003) { vAlpha = 0.0; gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
// Rotate position * sc & normal by Ry(ph + uTime*(0.22+0.15*spd)), Rx(sin(t*1.15)*0.11), Rz(cos(t*0.92)*0.11)
// Pass vLocalH = clamp((position.y + 0.17)/0.34, 0.0, 1.0), vAz = atan(position.z, position.x), vAlpha = vis,
//      vFlicker = 0.86 + 0.10 * sin(uTime * 6.4 + ph * 9.0) + 0.05 * sin(uTime * 13.7 + ph * 17.0)
```
- **Fragment Shading**:
  - `flameCore = pow(1.0 - smoothstep(0.0, 0.72, vLocalH), 1.65)`; 6 paper ribs `rib = 1.0 - 0.16 * pow(abs(sin(vAz * 3.0)), 14.0)`.
  - Linear candle-to-crown ramp (`#FFD180` -> `vec3(1.00, 0.64, 0.22)` core; `#E87A3E` -> `vec3(0.81, 0.19, 0.05)` paper crown):
    `paperCol = mix(vec3(0.81, 0.19, 0.05), vec3(1.00, 0.64, 0.22), clamp(flameCore * (0.72 + 0.28 * ndv), 0.0, 1.0)) * rib;`
  - Bloom-calibrated HDR boost: `hdrGain = mix(0.95, 1.58, smoothstep(0.15, 0.75, uNightWeight)) * vFlicker`; `liveCol = paperCol * mix(0.75, hdrGain, 0.35 + 0.65 * flameCore)`; `liveAlpha = vAlpha * mix(0.76, 0.95, 0.55 * (1.0 - ndv) + 0.45 * flameCore)`.
  - **Blueprint Harmony (`uBlueprintMix`)**: `bpCol = vec3(0.03, 0.14, 0.32) + vec3(0.28, 0.86, 1.0) * (0.35 + 0.65 * pow(1.0 - ndv, 1.8) + 2.7 * (1.0 - rib)) + vec3(0.95, 0.65, 0.20) * (flameCore * 0.35)`; blend `col = mix(liveCol, bpCol, uBlueprintMix)`, `alpha = mix(liveAlpha, vAlpha * 0.88, uBlueprintMix)`. End with `#include <tonemapping_fragment>` + `#include <colorspace_fragment>`.

---

## 2. Waterfall Base Splash Mist & Summer Pond Fireflies (`home-src/src/scene/particles.ts`, `+0` calls, `+0` programs)

### 2.1 Onsen Waterfall Splash Mist Slice inside `CP_Vapor_Mist` (`cp-vapor-v4` replacing `cp-vapor-v2`)
- **Zero-Cost Slot Reallocation** (`VAPOR_DESKTOP = 108`, `VAPOR_MOBILE = 54`): inside `slotKind === 2` (`i % 3 === 2`), reserve `slotIdx % 3 === 0` (`i % 9 === 2`) -> **12 Desktop / 6 Mobile** splash-mist puffs (retaining 24 Desktop / 12 Mobile coastal mist billows). Encode `aSeed.w`: `0.00..0.32` Onsen steam (`kind=0`), `0.36..0.64` HQ chimney (`kind=1`), `0.68..0.84` coastal mist (`kind=2`, orbit sign flip `> 0.76`), **`0.88..0.99` waterfall splash (`kind=3`)**.
- **Anchor & Stagger**: `aHomePos = [-14.32 + (±0.28), 0.08 + (0..0.10), -0.35 + (±0.36)]`, `aSeed.x = (splashIdx * 0.61803398875) % 1`, `aSeed.z = 0.78 + rng() * 0.42`.
- **`VAPOR_VERT` (`kind > 2.5`)**: lively continuous sea-impact curl (`life = fract(phase + uTime * (0.34 + speed * 0.22))`, `spread = pow(life, 0.72)`):
  - `ang = (phase - 0.5) * 3.14159 + sin(uTime * 1.4 + phase * 12.0) * 0.35`; `sprayXZ = vec2(-0.35 - 0.95 * spread, sin(ang) * (0.28 + 0.62 * spread)) + uWindDir * (life * 0.35)`; `arcY = max(0.0, sin(life * 2.35) * (0.72 + speed * 0.35) + life * 0.22)`.
  - `sz = scale * mix(0.28, 1.05, spread)`; `sizeXY = vec2(sz * 1.15, sz * 0.92)`; `vAlpha = clamp(smoothstep(0.0, 0.14, life) * (1.0 - smoothstep(0.32, 1.0, life)) * (0.38 + 0.12 * clamp(uVaporWeights.x, 0.0, 1.5)), 0.0, 0.52)`.
- **`VAPOR_FRAG` (`vKind > 2.5`)**: crisp aerated foam-white mist `mix(mix(uSkyMid * 0.62 + vec3(0.22, 0.30, 0.36), uNightWarmTint * 0.55, 0.22), vec3(0.94, 0.97, 0.99), dayMix)`; Blueprint shifts toward `vec3(0.42, 0.84, 1.0)` at `0.60x` alpha.

### 2.2 Summer Dusk/Night Pond & Onsen Fireflies inside `CP_Night_Glow` (`+0` calls, `+0` programs)
- **Sanctuary Clustering** (for firefly slots `tag < 0.72`, `115` Desktop / `52` Mobile, stratified by `ffIdx % 10`):
  - **40% (`0..3`) Apothecary Lily Pond** `[-6.4, 1.3, 5.4]`: `x = -6.4 ± 1.95`, `y = 1.05..1.90`, `z = 5.4 ± 1.15` (hugs entrance herbs & pond `z = 6.24`); tag remapped into `[0.0, 0.48)` (`isSanctuary = 1.0 - step(0.50, aSeed.w)`).
  - **30% (`4..6`) JP Onsen Garden** `[-7.6, 2.25, -1.6]`: `x = -7.6 ± 2.15`, `y = 1.95..3.05`, `z = -1.6 ± 1.85`; tag in `[0.0, 0.48)`.
  - **30% (`7..9`) Island Rim** (`rad = 3.5..11.5m`, `y = 1.1..3.7m`); tag in `[0.50, 0.71]`.
- **Hover & Summer Bioluminescence**:
  - In `GLOW_VERT`: scale sanctuary firefly wander radius to `0.48m XZ / 0.24m Y` (vs `0.92m / 0.38m` rim) so pond fireflies dance cleanly over water & moss.
  - In `update()`: `duskNight = smoothstep(0.05, 0.28, nightStars + nightWarm * 0.35)`, `seasonGain = 0.28 * sw.x + 1.18 * sw.y + 0.42 * sw.z` (Summer `sw.y` peak, `0` in Winter), `fireflyWeight = duskNight * smoothstep(0.5, 0.12, rain) * seasonGain * (1.0 - uniforms.uBlueprintMix.value * 0.75)`.
  - In `GLOW_FRAG`: shift `fireflyCol` to warm bioluminescent gold-chartreuse `mix(vec3(0.95, 0.88, 0.24), vec3(1.90, 1.72, 0.82), core)` (distinct from orange hearth embers).

---

## 3. Continuous Stream-to-Waterfall Shader Calibration (`home-src/src/scene/v3AtmosphereVfx.ts`, `+0` calls)

Calibrate `cp-waterfall-v3` (`WATERFALL_VERT` & `WATERFALL_FRAG`) to match Blender's unified continuous `8×20` `Mesh_Onsen_Waterfall` (`v = 1.0` rotenburo overflow -> `v = 0.51` west cliff crest -> `v = 0.0` sea splash `[-14.32, -0.04, -0.35]`):
- **Zone Masks & Zero-Shear Dual-Speed Flow** (never modulate `uTime * speed(vUv.y)` directly — crossfade two constant-speed noise fields instead to prevent long-uptime phase shear!):
  - `cascadeMask = 1.0 - smoothstep(0.46, 0.56, vUv.y)` (`0` on upper brook `v ∈ [0.55, 1.0]`, `1` on plunging drop `v ∈ [0.0, 0.48]`).
  - **Brook (`v ∈ [0.55, 1.0]`)**: gentle thermal ripple `brook = smoothstep(0.32, 0.88, wfStreak(vec2(vUv.x * 4.2, vUv.y * 5.0 + uTime * 0.48))) * 0.24`; subtle pool-overflow collar `poolLip = smoothstep(0.94, 1.0, vUv.y) * (0.35 + 0.15 * sin(vUv.x * 16.0 - uTime * 3.0))`.
  - **Cliff Crest Lip (`v ∈ [0.46, 0.56]`)**: `lipBand = smoothstep(0.45, 0.51, vUv.y) * (1.0 - smoothstep(0.52, 0.58, vUv.y))`; aerated boiling foam `crestFoam = lipBand * (0.68 + 0.32 * sin(vUv.x * 22.0 - uTime * 5.4 + sA * 3.5)) * 0.88`.
  - **Plunging Cascade (`v ∈ [0.0, 0.48]`)**: fast downward streaks `sA = wfStreak(vec2(vUv.x * 6.0, vUv.y * 3.2 + uTime * 1.48))`, `sB = wfStreak(vec2(vUv.x * 12.0 + 0.41, vUv.y * 5.8 + uTime * 2.25))`; `cascadeStreaks = smoothstep(0.22, 0.82, sA * 0.58 + sB * 0.42) * 0.72`.
  - **Sea Splash Skirt (`v < 0.12`)**: `baseFoam = (1.0 - smoothstep(0.0, 0.12, vUv.y)) * (0.74 + 0.26 * sin(vUv.x * 28.0 + uTime * 8.0 + sB * 5.5)) * 0.96`; `baseMist = smoothstep(0.18, 0.0, vUv.y) * 0.22`.
  - Combine: `foamMask = clamp(mix(brook + poolLip, cascadeStreaks, cascadeMask) + crestFoam + baseFoam, 0.0, 1.0)`.
- **Cascade-Only Vertex Flutter Pin (`WATERFALL_VERT`)**: replace global `pinMask` with `float fallMask = step(uv.y, 0.50) * sin(clamp(uv.y / 0.50, 0.0, 1.0) * 3.14159265);` so upper brook (`v >= 0.50`), cliff lip, and sea impact stay 100% flush with basalt rock while only the plunging curtain flutters (`±0.015m`).
- **Blueprint Mode**: crossfade slow brook chevrons (`uTime * 1.1`) -> fast cascade chevrons (`uTime * 2.8`) via `cascadeMask`, and add a crisp cyan cliff-crest datum line (`lipBand * 0.65`).

---

## 4. Verification Gates
- **Budgets**: `CP_SkyLanterns` adds strictly `+1` draw call (Mobile `109 <= 120`, Desktop `120 <= 150`) and `+1` program (`26 <= 48`); triggering `releaseLanterns()`, Blueprint, Summer/Winter, Dawn/Midnight yields **`delta_progs == 0`**.
- **Visual QA**: Confirm 5–6 ambient lanterns drift `y = 3.5..18m` at `uNightWeight > 0.35` with `0` building intersections; `L` / `#tool-lanterns-btn` launches 18 (12 mobile) lanterns across all 3 sites over `14s` with warm flicker & Blueprint cyan shift; splash mist curls continuously at `[-14.32, 0.08, -0.35]`; Summer dusk fireflies gather over `[-6.4, 1.3, 5.4]` pond & Onsen; waterfall displays distinct brook -> aerated lip (`v ≈ 0.51`) -> white-streaked plunge -> frothy skirt (`v < 0.12`).
