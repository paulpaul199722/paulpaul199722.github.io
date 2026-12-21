# V4 Spec 01 — Harbour Reflections, Coastal Tide, Sheet Lightning & Editorial Film Grades

> **Budget Contract**: `+0` draw calls, `+0` extra shader programs (`delta_progs == 0` across all runtime toggles; bump cache keys `v3/v1 -> v4` in place), `+0` texture fetches. All GLSL colors are **scene-referred Linear-sRGB** evaluated **pre-AgX** so Desktop Ultra (`ToneMappingEffect(AGX)`) and Mobile Eco (single-pass `AgXToneMapping`) match 1:1.

## 1. Shared Uniform Contract (`types/world.ts`, `shaders/envUniforms.ts`, `main.ts`)

Add **3 zero-allocation scalar uniforms** to `SharedEnvUniforms` (all existing V3 uniforms stay intact):

| Uniform | Type | Init | CPU Update Rule (`main.ts` / `envUniforms.ts`) |
| :--- | :--- | :--- | :--- |
| `uTideOffset` | `float` | `0.0` | `reducedMotion ? 0.0 : 0.045 * Math.sin(elapsed * 0.44879895)` (`±0.045m`, period `14.0s`) |
| `uLightningFlash` | `float` | `0.0` | `stepLightningFlash(dt, rainActive && bpMix < 0.2 && !reducedMotion)` — `0..1` twin-pulse envelope |
| `uFilmGrade` | `float` | `0.0` | `0.0 = classic` (1:1 identity), `1.0 = noir`, `2.0 = fuji`, `3.0 = kodak` |

Export one shared GLSL snippet `FILM_GRADE_GLSL` from `envUniforms.ts` and bind `uFilmGrade` in `skyDome.ts`, `waterShader.ts`, `seasonMaterial.ts`, and `foliageWind.ts` (zero shader duplication, `+0` programs).

## 2. Analytic Wave-Distorted Warm Harbour Reflections (`waterShader.ts`, `cp-water-v4`)

At Twilight & Night (`uEnvWeights.y > 0.15`), project 6 vertical golden-amber reflection columns from the island's architectural light anchors along each source's horizontal camera ray onto open water, broken up horizontally & vertically by live `nGlint.xz` wave normals (`+0` render passes, `+0` textures):

```glsl
// src = vec4(wx, wz, lightY, baseHalfW); kW = vec2(distFalloffK, weight)
float evalHarborStreak(vec2 p, vec2 camXZ, vec2 vDir2, vec2 nG, float chop, vec4 src, vec2 kW) {
  vec2 toCam = camXZ - src.xy;
  vec2 f = toCam / max(length(toCam), 0.001), r = vec2(-f.y, f.x); // camera view ray + lateral axis
  vec2 q = p - src.xy; float s = dot(q, f);
  if (s < -0.6) return 0.0;
  float u = dot(q, r), nLat = dot(nG, r), nLon = dot(nG, f);
  float halfW = src.w + 0.055 * max(s, 0.0), uWarp = u + nLat * (1.85 + 0.24 * max(s, 0.0));
  float lat = exp(-(uWarp * uWarp) / (2.0 * halfW * halfW));
  float halo = exp(-(uWarp * uWarp) / (10.0 * halfW * halfW)) * 0.20;
  vec2 lDir2 = normalize(vec2(max(s, 0.6), src.z));
  float dS = nLon - clamp((vDir2.x - lDir2.x) / max(vDir2.y + lDir2.y, 0.16), -0.45, 0.45);
  float vert = exp(-dS * dS * 8.5) * (0.42 + 0.58 * smoothstep(-0.20, 0.34, nLon * 1.55 + chop));
  return (lat * vert + halo * (0.35 + 0.65 * vert)) * smoothstep(-0.6, 1.6, s) * (1.0 / (1.0 + dot(q, q) * kW.x)) * kW.y;
}
```

- **Insertion point**: in `WATER_FRAGMENT_SHADER` immediately after `col += sunGlintCol * sunGlitter + moonGlintCol * moonGlitter;` (before foam & blueprint mix).
- **Strict uniform & spatial gate** (`0` ALU at Noon where `uEnvWeights.y == 0.12`, `0` ALU in Blueprint, `0` ALU beyond `62m`):
```glsl
float harborGate = smoothstep(0.15, 0.65, uEnvWeights.y) * (1.0 - uBlueprintMix);
if (harborGate > 0.002 && openWaterMask > 0.002 && distXZ < 62.0) {
  vec2 vDir2 = normalize(vec2(max(length(cameraPosition.xz - p), 0.5), max(cameraPosition.y - vWorldPos.y, 0.5)));
  float chop = (n1.x - n2.y) * 0.55;
  float hSum = 0.0;
  hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4(-6.4,  4.8, 2.4, 1.05), vec2(0.0085, 1.00)); // Apothecary
  hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4( 0.0,  8.2, 1.6, 1.35), vec2(0.0080, 1.15)); // South Quay/Stairs
  hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4( 6.8,  4.4, 2.2, 1.05), vec2(0.0085, 1.00)); // Workout
  hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4( 0.4,  0.2, 4.2, 1.55), vec2(0.0050, 1.10)); // HQ Crown
  hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4(-7.6, -2.2, 2.7, 1.15), vec2(0.0075, 0.95)); // JP Onsen
  hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4(-3.8, -6.4, 6.4, 1.00), vec2(0.0045, 1.20)); // IELTS Tower
  vec3 hTint = mix(uNightWarmTint * 1.12, vec3(1.52, 1.06, 0.50), clamp(hSum * 0.65, 0.0, 1.0));
  col += hTint * (min(hSum, 1.65) * harborGate * openWaterMask * mix(0.42, 1.05, F) * mix(1.0, 0.72, rainW) * 0.58);
}
```

## 3. Slow Rhythmic Coastal Tide Swell (`uTideOffset`)

- **Ocean Vertex (`waterShader.ts`)**: add `uniform float uTideOffset;`. Apply without `shoreDamp` so water rises & falls against basalt cliffs while locking the `r = 250m` horizon seam via `farDamp`:
  `wp.y += uTideOffset * farDamp * (1.0 - uBlueprintMix) + (w1 * 0.58 + w2 * 0.36 + w3) * swellAmp;`
- **Shore-Foam Wash (`waterShader.ts` fragment)**: replace `warpedDist` & `contactFoam` with tide-coupled wash:
  ```glsl
  float tideN = clamp(uTideOffset / 0.045, -1.0, 1.0) * (1.0 - uBlueprintMix);
  float warpedDist = max(max(openDist - tideN * 0.12, 0.0) + warp, 0.0);
  float contactFoam = smoothstep(0.46 + 0.14 * max(tideN, 0.0), 0.0, warpedDist) * (0.42 + 0.58 * lacyNoise);
  ```
- **Wet Tidal Basalt Band (`seasonMaterial.ts`, `isTerrain === true` -> `cp-terrain-v4`, synced with `v4-02-micro-pbr.md`)**: bind `uTideOffset`; declare `float cpTideMask = 0.0;` in `buildSeasonColorFragment(isTerrain)`. For `isTerrain`:
  ```glsl
  if (vCpWorldPos.y < 0.62) {
    float tideWave = 0.03 * sin(vCpWorldPos.x * 1.4 - vCpWorldPos.z * 1.1 + uTime * 0.65);
    cpTideMask = (1.0 - smoothstep(0.02 + uTideOffset, 0.56 + uTideOffset + tideWave, vCpWorldPos.y)) * smoothstep(-0.35, -0.02, vCpWorldPos.y) * (1.0 - uBlueprintMix);
    diffuseColor.rgb *= mix(1.0, 0.46, cpTideMask);
  }
  ```
  In `buildSeasonRoughnessFragment()`: `if (cpTideMask > 0.004) roughnessFactor = mix(roughnessFactor, 0.14, cpTideMask);`
- **Floating Sync (`ecologyAnim.ts` & `landmarkAnim.ts`)**: add `uTideOffset` to `WAKE_VERT` (`wp.y = 0.035 + uTideOffset + ...`), orbiting vessel `y`, and `Pivot_Dock_Boat` base `y` (`+0` draw calls).

## 4. Atmospheric Storm Sheet Lightning (`uLightningFlash: 0..1`)

- **CPU Twin-Pulse State Machine (`envUniforms.ts`)**: active strictly when `(weather === 'rain' || rainWeight >= 0.45) && uBlueprintMix < 0.20 && !reducedMotion`; else `flash = Math.max(0, flash - dt * 8)`. Cooldown `7.5..16.5s`; `180ms` twin-pulse sheet (`age ∈ [0, 0.26s]`): `p1 = exp(-((age - 0.025)/0.028)^2) * 0.72`, `p2 = age < 0.115 ? exp(-((age - 0.115)/0.024)^2) : exp(-(age - 0.115)/0.055)`, `uLightningFlash = Math.min(1, Math.max(p1, p2) * strikeScale)` (`strikeScale ∈ [0.68, 1.0]`). Return `strikeStarted: boolean` (zero-alloc) so `main.ts` fires `'thunder_distant'` SFX cleanly on strike onset.
- **Sky Storm Clouds (`skyDome.ts`, `cp-sky-v4`)**: inside `if (dens > 0.002)`, guarded by `if (uLightningFlash > 0.002 && rainW > 0.05 && bpMix < 0.20)`:
  ```glsl
  float lSlot = floor(uTime * 0.22);
  vec3 lDir = normalize(vec3(sin(lSlot * 4.71 + 0.8), 0.38 + 0.22 * fract(sin(lSlot * 12.989) * 43758.5), cos(lSlot * 3.17 - 0.4)));
  float lGate = uLightningFlash * smoothstep(0.20, 0.0, bpMix) * smoothstep(0.15, 0.45, rainW);
  float lCore = pow(max(dot(dir, lDir), 0.0), 4.0);
  cloudCol += vec3(0.66, 0.76, 1.0) * min(lGate * (0.14 + 0.31 * lCore) * (0.55 + 0.45 * edgeLit), 0.45);
  ```
- **Ocean Waves (`waterShader.ts`)**: `if (uLightningFlash > 0.002 && rainW > 0.05 && uBlueprintMix < 0.20)`:
  `float lMask = uLightningFlash * smoothstep(0.20, 0.0, uBlueprintMix) * smoothstep(0.15, 0.45, rainW);`
  `col += vec3(0.66, 0.76, 1.0) * min(lMask * (0.08 + 0.24 * F + 0.16 * smoothstep(0.06, 0.40, length(N.xz))), 0.42);`
- **Wet Puddles (`seasonMaterial.ts`)**: inside rain-puddle block when `uLightningFlash > 0.002 && uBlueprintMix < 0.20`:
  `outgoingLight += vec3(0.66, 0.76, 1.0) * (min(uLightningFlash * (0.14 + 0.24 * cpWetF) * smoothstep(0.20, 0.0, uBlueprintMix), 0.38) * cpRainRip * cpPuddleMask * uRainWetness);`
- **Directional Key Light (`lighting.ts`)**: expose zero-alloc `setLightningFlash(flash: number)` (NEVER calls `markShadowDirty()`):
  `boost = clamp01(flash) * clamp01(1 - currentBlueprintMix / 0.2)`; `sunLight.intensity = baseKeyIntensity + Math.min(boost * 0.42, 0.45)`; `sunLight.color.copy(baseKeyColor).lerp(LIGHTNING_SILVER_VIOLET /* #a8c0ff */, boost * 0.55)`; `hemiLight.intensity = baseHemiIntensity + boost * 0.10`. Strictly `<= 0.45` linear cap across every surface — zero white-screen strobing.

## 5. 4 Editorial Film Color Grades (`uFilmGrade: 0..3`, `+0` programs!)

Shared `FILM_GRADE_GLSL` injected into `skyDome.ts` (post-horizon-clamp), `waterShader.ts` (post-`horizonFade` -> **exact zero horizon seam!**), `seasonMaterial.ts` (`cp-terrain/arch/accent/glass-v4`, pre-`#include <opaque_fragment>`), and `foliageWind.ts` (`cp-foliage-v4`, pre-`#include <opaque_fragment>`):

```glsl
uniform float uFilmGrade;
vec3 applyFilmGrade(vec3 c, float grade, float bpMix) {
  if (grade < 0.5 || bpMix > 0.5) return c; // 0=classic: bit-exact 1:1 identity; disabled in Blueprint
  float gW = smoothstep(0.50, 0.15, bpMix);
  float lum = max(dot(c, vec3(0.2126, 0.7152, 0.0722)), 0.0);
  float t = lum / (lum + 0.35);
  float shW = (1.0 - t) * (1.0 - t), midW = 2.0 * t * (1.0 - t), hiW = t * t; // exact partition of unity
  vec3 shT, midT, hiT, shLift; float sat, con;
  if (grade < 1.5) {        // 1=noir: deep midnight cyan-slate shadows + crisp champagne highlights (HK Noir)
    shT = vec3(0.76, 0.96, 1.14); midT = vec3(0.95, 0.98, 1.03); hiT = vec3(1.10, 1.04, 0.92);
    shLift = vec3(0.001, 0.005, 0.009); sat = 0.88; con = 1.12;
  } else if (grade < 2.5) { // 2=fuji: airy pastel emerald-teal shadows + clean soft sunlit highlights (Classic Chrome)
    shT = vec3(0.84, 1.04, 1.02); midT = vec3(0.97, 1.02, 0.99); hiT = vec3(1.04, 1.03, 0.98);
    shLift = vec3(0.003, 0.007, 0.006); sat = 0.84; con = 0.94;
  } else {                  // 3=kodak: rich golden-amber midtones + warm nostalgic dusk glow (Portra 400)
    shT = vec3(0.96, 0.91, 0.90); midT = vec3(1.10, 1.01, 0.88); hiT = vec3(1.09, 1.02, 0.90);
    shLift = vec3(0.006, 0.003, 0.001); sat = 1.08; con = 1.04;
  }
  vec3 g = mix(vec3(lum), c, sat) * (shT * shW + midT * midW + hiT * hiW) + shLift * shW;
  float cExp = mix(1.0, pow(max(lum, 1e-4) / 0.18, con - 1.0), 1.0 - smoothstep(0.85, 1.80, lum));
  return mix(c, max(g * clamp(cExp, 0.72, 1.32), vec3(0.0)), gW); // HDR > 1.8 preserved for Bloom stability
}
```

## 6. Mobile GPU & Zero-Overhead Guardrails

| Guardrail | Mechanism | Impact |
| :--- | :--- | :--- |
| Zero pass / program bloat | In-place GLSL extensions; uniform float `uFilmGrade` (no `#define` permutations) | `+0` draw calls, `+0` programs, `+0` textures |
| Coherent uniform early-outs | Noon skips harbour streaks; clear skips lightning; `classic` (`0`) & Blueprint skip grade | `0` extra ALU in default daytime / clear paths |
| Unrolled GLSL ES1/ES3 safety | 6 direct `evalHarborStreak(...)` calls (zero dynamic array init); `vCpWorldPos.y < 0.62` tide skip | Clean compile on Safari/ANGLE; `< 0.35ms` mobile delta |
| HDR & seam parity | Pre-AgX linear grading after `horizonFade`; `smoothstep(0.85, 1.80, lum)` bloom guard | Identical look Ultra vs Eco; `0` horizon seam |
