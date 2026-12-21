# V3 Spec 01 — Zero-Extra-Draw-Call Sky & Ocean Masterpiece Upgrade

> **Budget Contract**: `+0` draw calls (`Sky_Dome = 1`, `Ocean_Water = 1`), `+0` shader programs (`cp-sky-v3`, `cp-water-v3`), `+0` texture fetches (`Sky = 0`, `Ocean = 2`), **`delta_progs == 0`** across all runtime toggles. All GLSL `vec3` colors below are **Linear-sRGB** (encoded pre-`#include <tonemapping_fragment>` & `<colorspace_fragment>`).

## 1. Shared Uniform Contract (`types/world.ts` & `envUniforms.ts`)

Extend `SharedEnvUniforms` with **3 zero-allocation uniforms** (all existing fields stay intact; keep `uWeather = (snowAccum, deciduousThin, rainIntensity, windStrength)` and `uEnvWeights = (daySky, nightWarm, nightStar, singleLightBoost)`):

| Uniform | Type | Init | Source / Update Rule |
| :--- | :--- | :--- | :--- |
| `uBlueprintMix` | `float` | `0.0` | Smoothly damped `0..1` (`~0.75s` cubic/exp); shared by Sky, Ocean, `seasonMaterial`, VFX |
| `uCloudCover` | `float` | `0.30` | `updateSeasonUniforms(..., mistWeight = 0.08)`: `clamp01(0.24 + mistWeight * 0.42 + rainWeight * 0.46)` |
| `uRipples` | `vec4[4]` | `4×(0,0,-100,0)` | Ring buffer `(wx, wz, startTime, strength)`; helper `spawnOceanRipple(u, wx, wz, strength = 1.0)` writes `uRipples.value[slot++ & 3].set(wx, wz, u.uTime.value, strength)` |

GLSL canonical aliases inside both shaders: `snowW = uWeather.x` (`uSeasonSnow`), `rainW = uWeather.z`, `windW = uWeather.w`, `nightW = uEnvWeights.z` (`uNightWeight`).

## 2. Sky Dome (`home-src/src/shaders/skyDome.ts`, `cp-sky-v3`)

Keep `SphereGeometry(280, 32, 16)`, `BackSide`, `depthWrite: false`, `renderOrder: -10`. Bind `uWeather`, `uWindDir`, `uBlueprintMix`, `uCloudCover` from `SharedEnvUniforms`.

### 2.1 Physical Sun Disc, Lunar Crescent Disc & Corona
- **Sun** (`sunVis = smoothstep(-0.14, 0.08, sunD.y)`, `aboveH = smoothstep(-0.005, 0.06, dir.y)`):
  ```glsl
  float sunCore   = smoothstep(0.99915, 0.99972, sunDot);
  float sunCorona = pow(sunDot, 220.0) * 1.15 + pow(sunDot, 36.0) * 0.42 + pow(sunDot, 6.0) * 0.18;
  vec3 sunCol = mix(uSunGlowColor, vec3(1.55, 1.48, 1.34), sunCore) * (sunCorona + sunCore * 1.45);
  ```
- **Moon** (`moonVis = smoothstep(-0.04, 0.14, moonD.y) * smoothstep(0.08, 0.55, nightW)`): build tangent basis `mR = normalize(cross(vec3(0,1,0), moonD))`, `mU = cross(moonD, mR)`; project `mP = vec2(dot(dir, mR), dot(dir, mU)) / 0.023` (`r2 = dot(mP, mP)`).
  ```glsl
  float discEdge = smoothstep(1.0, 0.84, r2);
  vec3 mN = vec3(mP, sqrt(max(1.0 - r2, 0.0)));
  float crescent = smoothstep(-0.08, 0.28, dot(mN, normalize(vec3(0.72, 0.28, 0.63))));
  float mare = 0.88 + 0.12 * sin(mP.x * 5.2 + mP.y * 3.7) * cos(mP.y * 4.4 - mP.x * 2.8);
  float moonHalo = pow(moonDot, 14.0) * 0.14 + pow(moonDot, 96.0) * 0.34;
  vec3 moonCol = vec3(0.60, 0.76, 0.96) * moonHalo + vec3(0.86, 0.92, 1.0) * discEdge * (0.08 + 1.12 * crescent) * mare;
  ```

### 2.2 Volumetric-Look Drifting 3-Octave Value-Noise FBM Clouds (`elev > 0.04`)
- Guard: `if (dir.y > 0.035 && uBlueprintMix < 0.995)`. Pure-ALU 2D `vnoise(vec2)` with cubic smoothstep; `fbm3(p)` sums 3 octaves rotated by `mat2(0.8, 0.6, -0.6, 0.8)` (`lacunarity = 2.07`, weights `0.57, 0.29, 0.14`); `fbm2(p)` uses 2 octaves for cheap directional self-shadowing.
- Dome projection & drift: `vec2 cUv = dir.xz / (dir.y + 0.18); vec2 drift = uWindDir * (uTime * (0.011 + 0.013 * windW));`
- Coverage & edge thickness:
  ```glsl
  float cover = clamp(uCloudCover + rainW * 0.20, 0.18, 0.88);
  float n0 = fbm3(cUv * 0.42 + drift);
  float nWisp = vnoise(cUv * 1.48 - drift * 1.55);
  float dens = smoothstep(1.0 - cover, 1.0 - cover + 0.34, n0 * 0.82 + nWisp * 0.18);
  vec2 lOff = (nightW > 0.5 ? moonD.xz : sunD.xz) * 0.14;
  float edgeLit = clamp((n0 - fbm2((cUv + lOff) * 0.42 + drift)) * 2.3 + 0.55, 0.0, 1.0);
  ```
- Diurnal Mie lighting: `lowSun = smoothstep(-0.08, 0.12, sunD.y) * (1.0 - smoothstep(0.22, 0.55, sunD.y))`, `mie = pow(sunDot, 5.0) * 0.60 + pow(sunDot, 18.0) * 0.85`.
  - Day belly `mix(uSkyMid * 0.72, vec3(0.92, 0.94, 0.97), edgeLit) * mix(1.0, 0.56, rainW)` + Dawn/Dusk coral-gold Mie `mix(uSunGlowColor, vec3(1.0, 0.36, 0.18), lowSun * 0.48) * (0.30 + mie) * sunVis`.
  - Night belly `uSkyZenith * 0.85` + moonlit silver-indigo rim `vec3(0.36, 0.50, 0.78) * (0.30 + 0.70 * edgeLit) * (0.35 + pow(moonDot, 8.0)) * moonVis`.
- Blend `cloudAlpha = dens * smoothstep(0.04, 0.22, dir.y) * (1.0 - uBlueprintMix)`; attenuate stars/sun/moon behind thick clouds by `(1.0 - cloudAlpha * 0.78)`.

### 2.3 Winter-Night Aurora Borealis (`snowW > 0.35 && nightW > 0.45`) & Midnight Shooting Stars
- **Aurora** — strict uniform + hemisphere guard: `if (snowW > 0.35 && nightW > 0.45 && dir.z < -0.15 && dir.y > 0.06 && uBlueprintMix < 0.95)`:
  - `aGate = smoothstep(0.35, 0.78, snowW) * smoothstep(0.45, 0.85, nightW) * smoothstep(-0.15, -0.45, dir.z) * (1.0 - uBlueprintMix);`
  - `aX = dir.x / max(-dir.z, 0.25);`
  - Curtain 1 spine `w1 = 0.24 + 0.075*sin(aX*2.3 + uTime*0.18) + 0.035*sin(aX*5.1 - uTime*0.27)`; Curtain 2 `w2 = 0.34 + 0.065*cos(aX*1.9 - uTime*0.14)`.
  - Vertical ray folds `r1 = 0.55 + 0.45*sin(aX*19.0 + 2.2*sin(aX*6.0 + uTime*0.35) - uTime*0.42)`.
  - Asymmetric curtain profile `d1 = dir.y - w1`, `s1 = smoothstep(-0.02, 0.025, d1) * exp(-max(d1, 0.0) * 6.2) * r1` (analogous `s2` with `exp(-d2*5.5)`).
  - Altitude palette (Linear-sRGB): emerald `#34D399` `vec3(0.034,0.651,0.319)` -> cyan-teal `#2DD4BF` `vec3(0.026,0.658,0.521)` at `d ∈ [0.04,0.16]` -> faint violet `#818CF8` `vec3(0.219,0.262,0.939)` at `d > 0.16`. Add `auroraCol * (s1 + s2*0.65) * 0.55 * aGate * (1.0 - cloudAlpha*0.65)`.
- **Shooting Stars** — guard: `if (nightW > 0.55 && dir.y > 0.18 && uBlueprintMix < 0.95)`:
  - `slot = floor(uTime / 9.2); locT = fract(uTime / 9.2);` — **early-out `if (locT < 0.095)`** (`0` ALU for 90.5% of frames).
  - `rnd = hash33(vec3(slot, slot*1.73, 4.19)); startD = normalize(vec3(rnd.x*1.6-0.8, 0.42+rnd.y*0.42, rnd.z*1.6-0.8));`
  - `velD = normalize(cross(startD, vec3(0.2, 1.0, -0.3)) + vec3(0.0, -0.45, 0.0)); u = locT / 0.095; head = normalize(startD + velD * (u * 0.26));`
  - Segment distance: `proj = clamp(dot(dir - head, -velD), 0.0, 0.085); perp = length((dir - head) + velD * proj);`
  - `streak = smoothstep(0.0022, 0.0003, perp) * (1.0 - proj / 0.085) * sin(u * 3.14159);` add warm-white -> pale-cyan tint `* smoothstep(0.55, 0.82, nightW) * (1.0 - uBlueprintMix)`.

### 2.4 Layered Hong Kong Harbour Horizon Silhouette (`elev ∈ [-0.01, +0.085]`) & Blueprint Sky
- **Harbour Ridges** — guard: `if (dir.y > -0.015 && dir.y < 0.095)`. Azimuth `az = atan(dir.z, dir.x)` (integer harmonics guarantee 360° seamless wrap):
  - Far Lantau/Peak ridge: `farH = clamp((0.022 + 0.026*sin(2*az+0.8) + 0.016*sin(5*az-1.1) + 0.009*cos(9*az+2.3) + 0.005*sin(15*az)) * (0.45 + 0.55*smoothstep(-0.3, 0.8, -sin(az-0.4))), 0.004, 0.082);`
  - Near headland ridge: `nearH = clamp(0.010 + 0.015*sin(3*az-0.5) + 0.009*cos(7*az+1.7) + 0.005*sin(13*az-0.9), 0.0, 0.046);`
  - Soft masks dissolve cleanly into `uHorizonColor` at base via `baseMist = exp(-max(dir.y, 0.0) * 42.0)` (preserving exact ocean-sky seam at `dir.y <= 0.004`!). Far tint `mix(uHorizonColor, uSkyMid * 0.62, 0.34)`, near tint `mix(uHorizonColor, uSkyZenith * 0.42 + uSkyMid * 0.25, 0.48)`, plus subtle night shoreline city glow (`nightW > 0.35 && dir.y < 0.018`, `uNightWarmTint * 0.12`).
- **Blueprint Drafting Sky** (`if (uBlueprintMix > 0.004)`):
  - Prussian-cobalt gradient (Linear-sRGB): `bpHorizon = vec3(0.0070, 0.0356, 0.1070)` (`#14355C`) -> `bpZenith = vec3(0.0037, 0.0168, 0.0513)` (`#0C2340`) via `pow(elev, 0.75)`.
  - Branch-cut-free `fwidth` celestial arcs: latitude every `15°` (`lat = asin(clamp(dir.y,-1,1)) * 3.81972`, `abs(fract(lat+0.5)-0.5)`), longitude every `30°` using `sin(6.0 * az)` (`1.0 - smoothstep(0.0, max(fwidth(sin(6.0*az))*1.3, 0.015), abs(sin(6.0*az))) * smoothstep(0.96, 0.78, dir.y)` — **zero `±π` seam spike!**), plus far-ridge crest hairline (`abs(dir.y - farH) < 0.0018`). Chalk `vec3(0.42, 0.68, 0.96) * 0.16`.
  - Final horizon clamp: `horizonBase = mix(uHorizonColor, bpHorizon, uBlueprintMix); sky = mix(horizonBase, sky, smoothstep(-0.012, 0.006, dir.y));`

## 3. Ocean Water (`home-src/src/shaders/waterShader.ts`, `cp-water-v3`)

Keep `buildOceanDiscGeometry(72)` (`2,808` tris, `r = 250m`). Bind `uBlueprintMix` and `uRipples` (from `SharedEnvUniforms`); keep existing 2 `uWaterNormalMap` samples (`n1, n2`).

### 3.1 Weather-Reactive Vertex Swell
- Replace `swellAmp` in `WATER_VERTEX_SHADER`:
  `float swellAmp = (0.036 + 0.022 * clamp(uWeather.w, 0.0, 2.0) + uWeather.z * 0.032) * shoreDamp * farDamp * (1.0 - uBlueprintMix * 0.75);`
- Add rain-chop 3rd wave: `float w3 = sin(wp.x * 0.51 - wp.z * 0.44 + uTime * 1.95) * uWeather.z * 0.35;` -> `wp.y += (w1*0.58 + w2*0.36 + w3) * swellAmp;`

### 3.2 4-Slot Interactive Click Ripple Rings (`uniform vec4 uRipples[4]`)
- Before normal construction (`N`), accumulate `vec2 rGrad = vec2(0.0); float rFoam = 0.0;` over `i = 0..3`:
  ```glsl
  float age = uTime - uRipples[i].z;
  if (uRipples[i].w > 0.001 && age > 0.0 && age < 4.2) {
    vec2 diff = p - uRipples[i].xy; float rDist = length(diff); float delta = rDist - age * 3.2;
    if (abs(delta) < 2.2) {
      float env = exp(-delta * delta * 1.45) * exp(-age * 0.95) * smoothstep(0.0, 0.12, age) * uRipples[i].w;
      rGrad += (diff / max(rDist, 0.001)) * (-cos(delta * 5.8) * 0.42 * env);
      rFoam += smoothstep(0.25, 0.95, sin(delta * 5.8)) * env * 0.55;
    }
  }
  ```
- Perturb `N = normalize(vec3((n1.x + n2.x) * nStrength + rGrad.x, 1.0, (n1.y + n2.y) * nStrength + rGrad.y))` so click rings bend sky reflections, GGX glitter, and crest foam simultaneously.

### 3.3 GGX Micro-Facet Sun & Moon Glitter Trail (`+0` texture reads)
- Build steeper micro-facet normal from the **same `n1, n2`**: `nGlint = normalize(vec3((n1.x + n2.x) * nStrength * 1.45 + rGrad.x, 1.0, (n1.y + n2.y) * nStrength * 1.45 + rGrad.y))`.
- Trowbridge-Reitz GGX + Schlick-GGX Smith G1 helper:
  ```glsl
  float evalGGX(vec3 N, vec3 V, vec3 L, float rough) {
    vec3 H = normalize(L + V); float NoH = max(dot(N, H), 0.0), NoL = max(dot(N, L), 0.0), NoV = max(dot(N, V), 0.001);
    float a2 = rough * rough * rough * rough, dn = NoH * NoH * (a2 - 1.0) + 1.0, k = (rough + 1.0) * (rough + 1.0) * 0.125;
    float D = a2 / (3.14159265 * dn * dn + 1e-5);
    float G = (NoV / (NoV * (1.0 - k) + k)) * (NoL / (NoL * (1.0 - k) + k));
    return min(D * G / (4.0 * NoV * max(NoL, 0.05) + 1e-4), 3.8);
  }
  ```
- Sun trail: `(evalGGX(nGlint, V, Lsun, 0.044) * 0.85 + evalGGX(N, V, Lsun, 0.15) * 0.24) * sunSpecVis * (1.0 - rainW * 0.52)`.
- Moon trail: `(evalGGX(nGlint, V, Lmoon, 0.052) * 0.42 + evalGGX(N, V, Lmoon, 0.16) * 0.14) * moonSpecVis * (1.0 - rainW * 0.48)`.

### 3.4 Submerged Shallow Reef Caustics (`0 < sdf < 3.4m`), Rain Whitecaps & Blueprint Contours
- **Dual-layer Interference Caustics** (`if (openDist < 3.5 && uBlueprintMix < 0.95)` -> 0 ALU on >90% of ocean):
  - Refracted seabed UV: `vec2 q = p - N.xz * (0.28 + openDist * 0.12);`
  - Layer 1 `p1 = q * 1.85 + vec2(uTime*0.42, -uTime*0.31)`; Layer 2 `p2 = mat2(0.8,0.6,-0.6,0.8) * q * 2.45 + vec2(-uTime*0.35, uTime*0.48)`.
  - `c1 = abs(sin(p1.x + sin(p1.y*1.3 + uTime)) + cos(p1.y + cos(p1.x*1.2 - uTime)))`; analogous `c2`; `caus = pow(clamp(1.0 - min(c1, c2) * 0.58, 0.0, 1.0), 4.0)`.
  - Mask `smoothstep(3.4, 0.35, openDist) * smoothstep(-0.18, 0.08, d)`; add `mix(uShallowWaterColor * 1.45, vec3(0.45, 0.92, 0.88), 0.35) * caus * (0.26 * uWaterIrradiance + 0.07 * islandGlow)`.
- **Rain Whitecaps** (`if (rainW > 0.01 && uBlueprintMix < 0.95)`): `whitecap = smoothstep(0.76 - rainW*0.14, 0.94, 0.5 + 0.5*(n1.x - n2.y)) * smoothstep(2.0, 12.0, openDist) * (1.0 - farMask) * rainW * 0.42`; merge `foam = clamp(foam + whitecap + rFoam, 0.0, 1.0)`.
- **Blueprint Bathymetric Contours** (`if (uBlueprintMix > 0.004)`):
  - Base `bpSea = mix(vec3(0.0052, 0.0245, 0.0740), vec3(0.0070, 0.0356, 0.1070), smoothstep(0.0, 48.0, openDist))`.
  - 3-lobe SDF isobaths (`fwidth`-AA): `2.0m` minor (`openDist * 0.5`, opacity `0.24`), `6.0m` major (`openDist / 6.0`, opacity `0.48`), bold shoreline datum (`abs(d) < 0.16`, opacity `0.82`), plus `8.0m` grid (`exp(-distXZ * 0.022) * 0.10`) and luminous ripple compass rings (`rFoam * 0.65`), fading out over `distXZ ∈ [38, 120]`.
  - Blend `col = mix(col, bpSea, uBlueprintMix); col = mix(col, mix(uHorizonColor, vec3(0.0070, 0.0356, 0.1070), uBlueprintMix), horizonFade);`

## 4. Mobile GPU ALU Guardrails (Apple/iOS WebGL2 `<= 60fps`)

| Guardrail | Mechanism | Impact |
| :--- | :--- | :--- |
| Zero texture bloat | Procedural `vnoise`/`fbm3` + interference caustics + reused `n1,n2` GGX | `0` sky fetches, `2` ocean fetches (unchanged) |
| Coherent uniform branches | Day skips stars/aurora/meteors; clear skips rain; non-winter skips aurora | Zero warp divergence on Apple TBDR GPUs |
| Spatial band skips | Ridges `dir.y ∈ [-0.015,0.095]`; caustics `openDist < 3.5`; ripples `|delta| < 2.2` | Heavy math hits `< 10%` of screen pixels |
| Time-precision safety | `mod(uTime, 3600.0)` inside `sin/cos` cloud/caustic phases; `highp` world coords | Zero FP32 jitter after long idle sessions |
| Peak fragment budget | Sky `~52 ALU` peak (night winter) / `~34` day; Ocean `~48 ALU` mid-sea | `< 1.4 ms` GPU @ `375×812 × 1.5 DPR` (`60fps` safe) |
