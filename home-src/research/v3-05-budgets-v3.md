# V3 Masterpiece Budget Ledger & Performance Guardrail Specification

> **Owner**: `v3-spec-budgets-v3` (Wave 1 Spec #5) · **Scope**: `/home/` V3 Masterpiece Upgrade (`world_contract.json`)
> **North Star**: Prove every V3 visual, architectural, shader, VFX, UX, and spatial-audio addition stays strictly inside production redlines with verified safety headroom, `delta_progs === 0`, `60 -> 30 fps` thermal idle, and `0/s` idle DOM mutations.

---

## 1. Audited V2 Baselines vs. V3 Projections & Hard Redlines

| Metric | Audited V2 Mobile Eco (`375×812`) | V3 Mobile Projected | Hard Mobile Redline | V3 Headroom | V2 -> V3 Desktop Ultra (`1440×900`) | Hard Desktop Redline |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Cold Payload** | `3,232,944 B` (`3.083 MiB`) | **`3.40–3.58 MiB`** | **`<= 4.000 MiB`** (`4,194,304 B`) | **`+430–600 KiB`** | `3.678 -> ~4.05 MiB` | `<= 6.500 MiB` |
| **GLB Binary** | `1,890,000 B` (`1.802 MiB`) | **`2.08–2.22 MiB`** | **`<= 2.450 MiB`** (`2,569,011 B`) | `+235–380 KiB` | `1.837 -> ~2.20 MiB` | `<= 4.500 MiB` |
| **Lightmap WebP** | `378,802 B` (`369.9 KiB`, 1K) | `370–380 KiB` | **`<= 380.0 KiB`** (`389,120 B`) | VP8L step-capped | `875.2 -> <= 950 KiB` | `<= 972.8 KiB` |
| **Cold HTML/CSS/JS** | `938,284 B` (`916.3 KiB`) | `934–942 KiB` (`~940 KiB`) | **`<= 975.0 KiB`** (`998,400 B`) | `+33–41 KiB` | `984.5 -> ~1,010 KiB` | `<= 1,100 KiB` |
| **Steady Draw Calls** | `102` (`93` GLB + `9` scene) | **`106–108`** (`109` peak) | **`<= 120`** | **`+12..14` calls** | `114 -> 118–120` | **`<= 150`** (`+30`) |
| **Shader Programs** | `22` (`delta_progs = 0`) | **`24`** (`delta_progs = 0`) | **`<= 48`** | **`+24` progs** | `44 -> 46` | `<= 64` (`+18`) |
| **GLB Triangles** | `64,368` (`93` prims, `15` mats) | `<= 73,500` | `<= 95,000` | `+21,500+` tris | `66,006 -> <= 75,500` | `<= 115,000` |

---

## 2. Cold Byte Budget Ledger (`Mobile Eco <= 4.000 MiB = 4,194,304 B`)

### 2.1 Bucket Allocation & Worst-Case Cap Proof
| Cold Bucket | V2 Audited Actual | V3 Projected Delta | V3 Projected Total | Hard Cap (Bytes / Units) | Enforcement Gate |
| :--- | ---: | ---: | ---: | ---: | :--- |
| `island_world_mobile.glb` | `1,890,000 B` (`1.802 MiB`) | `+290–438 KB` (`<= 9,500` raw tris) | `2.08–2.22 MiB` | `2,569,011 B` (`2.450 MiB`) | `optimize-glb.mjs` Gate A5 (`world_contract.json`) |
| `island_lightmap_mobile.webp` | `378,802 B` (`369.9 KiB`) | `0 to +10 KiB` | `<= 380.0 KiB` | `389,120 B` (`380.0 KiB`) | `encodeNearLosslessWebP` VP8L RGB step `[4..16]` |
| `water_normal.webp` | `25,858 B` (`25.3 KiB`) | `0 B` (unchanged) | `25.3 KiB` | `30,720 B` (`30.0 KiB`) | Static 256px VP8L |
| Cold HTML + CSS + Core JS | `938,284 B` (`916.3 KiB`) | `+18–26 KB` | `~934–942 KiB` | `998,400 B` (`975.0 KiB`) | Vite `chunkSizeWarningLimit: 500` + E2E audit |
| **Combined Mobile Eco Cold** | **`3,232,944 B` (`3.083 MiB`)** | **`+310–474 KB`** | **`3.40–3.58 MiB`** | **`3,987,251 B` (`3.803 MiB`)** | **Worst-case caps leave `+202.2 KiB` below `4.000 MiB`** |

**Cold JS/CSS Delta Breakdown (`+18–26 KB` over V2's `index.js 219.1 kB` + `index.css 37.8 kB` + `index.html 3.8 kB` + `vendor-three* 677.6 kB`)**:
- `skyDome.ts` + `envUniforms.ts` (`~+4.5 KB`), `waterShader.ts` (`~+3.5 KB`), `seasonMaterial.ts` (`~+3.0 KB`), `src/scene/v3AtmosphereVfx.ts` (`~+5.5 KB`), `cameraRig.ts`/`poiRaycast.ts`/`ecologyAnim.ts`/`hud.ts`/`hud.css`/`strings.ts`/`worldStore.ts` (`~+5.5–8.0 KB`), `audioBridge.ts` thin forwarder (`~+0.4 KB`). Every single Vite chunk stays strictly `< 500 kB` (`index.js ~240–245 kB`, `vendor-three-addons 420.3 kB`).

### 2.2 GLB Pipeline & `optimize-glb.mjs` V3 Rules
1. **Zero New Texture Maps**: V3 props (`v3_harbor_story.py`, `v3_arch_jewels.py`, `v3_coastal_flora.py`) MUST reuse ONLY the 15 canonical contract materials (`Mat_Miniature_Enamel` w/ `COLOR_0` vertex colors + existing arch/terrain/emissive materials).
2. **Required `optimize-glb.mjs` Patch**:
   - Extend `PROTECTED_NODE_RE` to include **`Mesh_Onsen_Waterfall`** (alongside `Pivot_*` which already covers `Pivot_HK_Junk`) so `Mesh_Onsen_Waterfall` is NEVER merged or simplified and keeps exact `[0..1]^2` UV0 for `CP_Waterfall_Flow`.
   - Extend `ORGANIC_SIMPLIFY_RE` to include **`SeaStack|Islet|Moss|Shrub`** for Mobile `LockBorder` simplification (`ratio: 0.55`, `error: 0.004`), while keeping `Mat_Miniature_Enamel`, `Pivot_HK_Junk`, viaduct tunnel portals, pergola, Chōzuya, and pierhead arch strictly untouched.
   - Keep `meshopt` (`level: 'high'`, Mobile `pos:13, norm:8, uv:12, col:8`), `prune({ keepAttributes: true, keepLeaves: true, keepExtras: true })`, and `0` opaque `KHR_materials_*` extensions.

### 2.3 Strict `0 B` Cold Lazy-Chunk Contract (`vite.config.ts`)
All **6 lazy chunks** (`LAZY_CHUNK_RE` in `home-src/vite.config.ts`) MUST stay **`0 B` on Mobile Eco cold load** with **ZERO `<script>` or `<link rel="modulepreload">` tags** in `home/index.html`:
- `v2-micro-data` (`25.6 KB`), `v2-micro-widgets` (`18.9 KB`), `v2-codex-drawer` (`8.7 KB`), `v2-postcard` (`4.5 KB`), `postprocessingVendor` (`69.8 KB`, Desktop Ultra only), and **`islandAudioEngine`** (`22.8 KB -> ~26 KB` after V3 `'ferry_horn'`, `'water_plink'`, `'gull_call'`, `'blueprint_toggle'`, and `updateSpatial()` — ALL new Web Audio DSP stays strictly inside `islandAudioEngine.ts`, NEVER statically imported!).

---

## 3. Steady Draw-Call Ledger (`Mobile <= 120`, `Desktop <= 150`)

| Subsystem / V3 Addition | Batching / Instancing Rule | Mobile Steady Delta | Mobile Running Total |
| :--- | :--- | ---: | ---: |
| **Audited V2 Mobile Eco Baseline** | `93` GLB prims + `1` Sky + `1` Ocean + `1` GlowHalos + `3` Particles + `3` Ecology + `1` Codex Rings (`Fireworks` idle `0`) | — | **`102`** |
| **Sky Dome V3** (`skyDome.ts`) | FBM clouds, Sun/Moon corona, HK Harbour horizon, Winter Aurora, shooting stars, Blueprint sky — all inside existing sky dome | **`+0`** | `102` |
| **Ocean Water V3** (`waterShader.ts`) | GGX glitter trail, submerged caustics, `uRipples[4]` click rings, rain swell, Blueprint contours — all inside existing ocean mesh | **`+0`** | `102` |
| **Surface Shaders V3** (`seasonMaterial.ts`) | `uRainWetness` puddle sheen, `uBlueprintMix` drafting mode, `lightMap.b` lantern flicker — injected in-place into existing materials | **`+0`** | `102` |
| **`Pivot_HK_Junk`** (`v3_harbor_story.py`) | Strictly `<= 2` child primitives (`Mat_Miniature_Enamel` hull/sails + `Mat_Emissive_Warm` cabin) | **`+2`** | `104` |
| **3rd Vessel Wake** (`ecologyAnim.ts`) | Raise existing `CP_Vessel_Wakes` `InstancedMesh` count `2 -> 3` | **`+0`** | `104` |
| **`CP_LightCones`** (`v3AtmosphereVfx.ts`) | Single `InstancedMesh` (`count = 4`: rotating Library lighthouse beam + 3 architectural god-ray pools; `castShadow = false`) | **`+1`** | `105` |
| **`CP_Waterfall_Flow`** (`v3AtmosphereVfx.ts`) | Single curved ribbon mesh `Mesh_Onsen_Waterfall` (`castShadow = false`, replacing base material on that node) | **`+1`** | `106` |
| **All Static V3 Blender Geometry** | Tunnel portals, pierhead arch, mooring rope, Chōzuya, Yukimi-dōrō, Chōchin, pergola, bonsai, sea stacks, coastal moss/shrubs — merged by canonical material in `safeStaticSiblingMerge()` | **`+0` to `+2`** | **`106–108`** |

- **Mobile Eco Steady**: **`106–108 <= 120`** (`+12..14` headroom; `107–109` peak during 16/16 Fireworks burst).
- **Desktop Ultra Steady**: **`118–120 <= 150`** (`106..108 - 1 GlowHalos + 13 post passes`, **`+30..32` headroom!**).
- **Static Freeze & Shadow Cadence**: Keep `matrixAutoUpdate = false` on all static V3 batches, `castShadow = false` on `CP_LightCones`, `CP_Waterfall_Flow`, `CP_Vessel_Wakes`, and offshore sea stacks, `shadowMap.autoUpdate = false`, and strictly `3` fixed scene lights (`+0` new lights).

---

## 4. Shader Program Ledger (`Mobile <= 48`, `delta_progs === 0`)

| Program / Key | Material & Owner | Notes | Mobile Progs |
| :--- | :--- | :--- | ---: |
| **Audited V2 Mobile Programs** | All V2 shaders (`cp-sky-v1`, `cp-water-v1`, `seasonMaterial`, ecology, codex, fireworks, screens, halos, depth, PMREM) | V3 sky/ocean/rain-wet/blueprint/flicker mutate uniforms in-place (`+0` progs, `0` new `MeshPhysicalMaterial`) | `22` |
| **`cp-lightcone-v3`** | `ShaderMaterial` (`CP_LightCones`, `src/scene/v3AtmosphereVfx.ts`) | Deterministic `customProgramCacheKey`, `depthWrite: false`, `castShadow: false`, `toneMapped: true` | **`+1`** |
| **`cp-waterfall-v3`** | `ShaderMaterial` (`CP_Waterfall_Flow`, `src/scene/v3AtmosphereVfx.ts`) | Deterministic `customProgramCacheKey`, `depthWrite: false`, `transparent: true`, `castShadow: false` | **`+1`** |
| **Projected V3 Total** | **Mobile Eco `24 / 48` (`+24` headroom)** · **Desktop Ultra `46 / 64` (`+18` headroom)** | **Zero unkeyed `onBeforeCompile`, zero runtime `#define` swaps** | **`24 / 48`** |

**Mandatory Boot Pre-Warm Protocol (`delta_progs === 0` Guarantee)**:
1. Attach BOTH `CP_LightCones` and `CP_Waterfall_Flow` to `scene` with **`visible = true`** and **`frustumCulled = false`** (alongside `CP_Fireworks.visible = true`, `uBurstProgress = 0`) **BEFORE** `await engine.prewarm(scene, camera)` (`renderer.compileAsync()` + `renderOnce(0)`).
2. Compile `uBlueprintMix`, `uRainWetness`, `uSeasonSnow`, `uNightWeight`, and `uRipples[4]` branches unconditionally at boot (uniform-gated fast early exits, never `material.needsUpdate = true` at toggle time).
3. **Verification Contract**: Toggling **Blueprint Mode**, **Winter/Aurora Night**, **Rain-Wet**, **Cutaway**, **Zen Mode**, **Ocean Ripples**, and **16/16 Fireworks** MUST ALL yield **`delta_progs === 0`**.

---

## 5. Hard Mobile, GPU ALU, Accessibility & Isolation Checklist

1. **Zero Mobile Blur & Zero Unguarded `:hover`**: `0` computed `backdrop-filter` elements across Mobile viewports (`375×812`, `430×932`, `812×375`); `0` CSS `:hover` rules outside `@media (hover: hover) and (pointer: fine)`.
2. **Desktop-Only `#hover-beacon`**: Strictly **`display: none !important`** on `@media (hover: none), (pointer: coarse)` plus `pointerType === 'mouse'` JS gate; GPU `transform: translate3d(...)` only; hover raycast throttled `<= 20 Hz` ONLY on active mouse movement when no sheet/drawer is open (`0/s` idle DOM mutations).
3. **Touch Targets (`>= 40px`) & Overflow (`0px`)**: All interactive mobile controls **`>= 40px × 40px`**, explicitly including **`#tool-blueprint-btn`**, **`#tool-zen-btn`**, and **`#hud-zen-restore`**; `0px` horizontal overflow (`scrollWidth <= innerWidth`) across `375×812`, `430×932`, `812×375`, and `1440×900`.
4. **Thermal, Idle & Mobile GPU ALU Guardrails**:
   - Locked `60 fps` active (`>= 55 fps`) -> `2.5s` inactivity **`30 fps`** thermal idle (`0ms` instant wake; `0ms` cancel of 2.2s opening crane glide on any pointer/wheel/touch/key event).
   - **`0/s` idle DOM mutations** (`MutationObserver` `2000ms` idle = `0`); **`0 Hz` idle live screens** (`frame.isIdle === true` skips canvas redraw); spatial audio `updateSpatial()` halts when muted/hidden.
   - Mobile fragment ALU guards: FBM clouds capped at 3 octaves; early-out skips for Aurora (`uSeasonSnow <= 0.35 || uNightWeight <= 0.45`), rain puddles (`uRainWetness <= 0.004`), shallow caustics (`sdf >= 3.4`), and Blueprint contours (`uBlueprintMix <= 0.001`).
5. **Copy Hygiene & Repo Isolation**: Pure HK `zh-Hant` + `en` (**`0` Simplified Chinese**, **`0` UI emojis**, **`0` `[\u3040-\u30ff]`**); **`0 bytes` diff** outside `home-src/`, `home/`, and `MEMORY.md` before ship.
