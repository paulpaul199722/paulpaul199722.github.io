# V2 Performance, Merging & Lazy-Chunk Engineering Plan

> **Owner**: `v2-spec-budgets` (Wave 1 Spec #5) · **Scope**: `/home/` V2 Living Architectural Island
> **North Star**: Keep every V2 upgrade strictly inside all V1 production redlines with verified headroom, `delta_progs == 0`, `60 fps` active / `30 fps` thermal idle, and `0/s` idle DOM mutations.

---

## 1. Audited V1 Baselines & Hard V2 Redlines

| Metric | V1 Mobile Eco (`375×812`) | V2 Mobile Redline | Mobile Headroom | V1 Desktop Ultra (`1440×900`) | V2 Desktop Redline |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **Cold Payload** | `2,864,588 B` (`2.732 MiB`) | **`<= 4.000 MiB`** (`4,194,304 B`) | `+1.268 MiB` | `3,583,063 B` (`3.417 MiB`) | `<= 6.500 MiB` |
| **GLB Binary** | `1,663,336 B` (`1.586 MiB`) | **`<= 2.450 MiB`** (`2,569,011 B`) | `+0.864 MiB` | `1,700,032 B` (`1.621 MiB`) | `<= 4.500 MiB` |
| **Lightmap WebP** | `355,936 B` (`347.6 KB`, 1K) | **`<= 380.0 KB`** (`389,120 B`) | `+32.4 KB` | `967,698 B` (`945.0 KB`, 2K) | `<= 950.0 KB` |
| **Cold HTML+JS+CSS** | `819,458 B` (`800.3 KB`) | **`<= 950.0 KB`** (`972,800 B`) | `+149.7 KB` | `889,475 B` (`868.6 KB`) | `<= 1,050.0 KB` |
| **Steady Draw Calls** | `94` (`88` GLB + `6` scene) | **`<= 120`** (target `<= 116`) | `+26` | `106` (`93` scene + `13` post) | **`<= 150`** |
| **Shader Programs** | `15` (`delta_progs = 0`) | **`<= 48`** (target `<= 22`) | `+33` | `30` (`delta_progs = 0`) | `<= 64` |
| **GLB Triangles** | `54,112` (`88` prims, `14` mats) | `<= 95,000` | `+40,888` | `55,750` (`88` prims, `14` mats) | `<= 115,000` |

**V1 Byte Audit (verified on `home/` dist)**:
- Cold HTML/JS/CSS (`819,458 B`): `index.html` (`3,768 B`) + `index.js` (`125,239 B`) + `index.css` (`18,652 B`) + `vendor-three-core` (`225,280 B`) + `vendor-three-addons` (`420,291 B`) + `vendor-three` (`26,228 B`).
- Cold Assets Mobile (`2,045,130 B`): `island_world_mobile.glb` (`1,663,336 B`) + `island_lightmap_mobile.webp` (`355,936 B`) + `water_normal.webp` (`25,858 B`).
- Lazy chunks (`0 B` Mobile Eco cold): `postprocessingVendor` (`643 B`), `vendor-postprocessing` (`69,374 B`), `islandAudioEngine` (`11,246 B`).

---

## 2. Mobile Cold Payload (`<= 4.0 MiB`) & Strict Lazy-Chunk Architecture

### 2.1 Byte Allocation Table (Worst-Case Sum = `3.778 MiB`, `+227.2 KB` Safety Buffer)
| Asset / Bucket | Hard Cap (Bytes) | Cap (MiB / KB) | Enforcement Gate |
| :--- | ---: | ---: | :--- |
| `island_world_mobile.glb` | `2,569,011 B` | `2.450 MiB` | `optimize-glb.mjs` Gate A5 (`MOBILE_GLB_BUDGET`) |
| `island_lightmap_mobile.webp` (1024px VP8L) | `389,120 B` | `380.0 KB` | `optimize-glb.mjs` (`MOBILE_LM_BUDGET`, RGB step fallback) |
| `water_normal.webp` (256px VP8L) | `30,720 B` | `30.0 KB` | Unchanged (`25.25 KB` actual) |
| Cold `index.html` + core JS + CSS | `972,800 B` | `950.0 KB` | Vite chunk audit + `chunkSizeWarningLimit: 500` |
| **Max Combined Mobile Cold Payload** | **`3,961,651 B`** | **`3.778 MiB`** | **Strictly `<= 4.000 MiB` (`4,194,304 B`)** |

**Required Config Updates for Wave 2/3**:
- Update `home-src/world_contract.json` (`budgets.mobileGlbMaxBytes: 2569011`, `budgets.mobileLightmapMaxBytes: 389120`) and `home-src/scripts/optimize-glb.mjs` (`MOBILE_GLB_BUDGET = 2.45 * 1024 * 1024`, `MOBILE_LM_BUDGET = 380 * 1024`) — V1 currently caps them at `2.2 MiB` / `350 KB`.
- Keep `textureCompress` Mobile rules unchanged (`512px` Foliage/Color WebP, `256px` Normal/ORM nearLossless WebP, `quantizePosition: 13`, `quantizeNormal: 8`, `quantizeTexcoord: 12`, `meshopt` `level: 'high'`).

### 2.2 `0 B` Cold Lazy-Chunk Contract (`vite.config.ts` & Dynamic `import()`)
All 5 V2 on-demand modules MUST stay strictly **`0 B` on Mobile Eco cold boot** (only `import type` allowed in cold modules):

| Lazy Module | Rolldown Chunk Name | Est. Size | Trigger Condition | Prohibited Static Importers |
| :--- | :--- | ---: | :--- | :--- |
| `src/data/microAppData.ts` | `v2-micro-data` | `~22 KB` | `await import()` inside `microWidgets.ts` on 1st Portal open | `main.ts`, `hud.ts`, `portalSheet.ts` |
| `src/ui/microWidgets.ts` | `v2-micro-widgets` | `~18 KB` | `await import()` in `portalSheet.ts` when `landmarkId !== null` | `main.ts`, `hud.ts` |
| `src/ui/codexDrawer.ts` | `v2-codex-drawer` | `~15 KB` | `await import()` in `hud.ts` on 1st tap of `圖鑑 X/16` pill | `main.ts`, `worldStore.ts` |
| `src/audio/islandAudioEngine.ts` | `islandAudioEngine` | `~18 KB` | `await import()` in `audioBridge.ts` on user tap (post sync unlock) | `main.ts`, `hud.ts`, `microWidgets.ts` |
| `src/scene/postprocessingVendor.ts` | `vendor-postprocessing` | `~70 KB` | `await import()` in `engine.ts` ONLY when `currentTier === 'ultra'` | `main.ts`, `lighting.ts` |

- **Rolldown `codeSplitting.groups` (`home-src/vite.config.ts`)**: Add dedicated groups (`v2-micro-data`, `v2-micro-widgets`, `v2-codex-drawer`, priority `20`) so Rollup/Rolldown never hoists shared helpers into `index.js`.
- **Cold-HTML Leak Check**: Verify `home/index.html` contains ZERO `<script>` or `<link rel="modulepreload">` entries matching `v2-micro|v2-codex|islandAudioEngine|postprocessing`, and assert `0 B` transfer for all 5 chunks in Playwright Mobile Eco cold load.

---

## 3. Steady Draw-Call Budget (`Mobile <= 120`, `Desktop <= 150`)

### 3.1 Exact Merging, Instancing & Net Call Ledger
V1's `88` GLB primitives include **`16` separate `Mat_Emissive_Warm`** primitives (all static except skiff bow lantern under `Pivot_Dock_Boat`) because `optimize-glb.mjs` `safeStaticSiblingMerge()` currently skips `spec.family === 'emissive'`.

| Feature / Subsystem | V2 Merging & Instancing Rule | Mobile Steady Delta | Running Total |
| :--- | :--- | ---: | ---: |
| **V1 Mobile Eco Baseline** | `88` GLB prims + `1` Sky + `1` Ocean + `1` GlowHalos + `3` Particle pools | — | **`94`** |
| **Static Emissive Batching** | Allow `safeStaticSiblingMerge` to merge non-pivot `Mat_Emissive_Warm` (strictly skip `Emissive_1TP_Signal`, `Mat_Emissive_Signal`, `Screen_HQ_*`, `Pivot_*`) -> `16` -> `<= 4` prims | **`-10`** *(reclaim)* | `84` |
| **`v2_figures.py` (12 figures)** | Join in Blender into **2** static meshes by canonical material (`Batch_V2_Figures_A/B`, zero per-figure nodes) | **`+2`** | `86` |
| **6 Interiors + 3 Cutaway Roofs** | Static interior meshes merged into landmark canonical material buckets (`+0..2`); each `Pivot_Roof_*` pre-joined in Blender to `<= 2` mats (`+6`), incl. micro-pivots (`Vinyl`/`Telescope`/`Noren`/`RopewayB`) | **`+8`** *(capped)* | `94` |
| **Gliding Seagull Flock** | `1` `InstancedMesh` (`Mesh_Seagull <= 120 tris`, Desktop `10` / Mobile `6`, `castShadow = false`) | **`+1`** | `95` |
| **Swimming Koi Schools** | `1` `InstancedMesh` (`Mesh_Koi <= 90 tris`, `8` koi across Onsen + Apothecary ponds, `castShadow = false`) | **`+1`** | `96` |
| **Star Ferry + Harbor Sailboat** | `Pivot_Star_Ferry` (`<= 2` prims) + `Pivot_Harbor_Sailboat` (`1` prim) + `1` shared `CP_Harbor_Wakes` `InstancedMesh` | **`+4`** | `100` |
| **Overpass Bus + Taxi** | `Pivot_1TP_Bus` (`<= 2` prims) + `Pivot_1TP_Taxi` (`<= 2` prims); `Pivot_1TP_Car` already in V1 | **`+4`** | `104` |
| **Codex Beacon Rings (16)** | `1` `InstancedMesh` (`CP_Codex_Beacons`, `16` slots; discovered props set to zero-scale matrix) | **`+1`** | `105` |
| **Grand Fireworks (16/16)** | `1` `InstancedMesh` (`CP_Fireworks`, `visible = false` when idle -> `+0` steady / `+1` burst) | **`+0`** *(+1 burst)* | `105` |
| **Live HQ Dual Screens** | `Screen_HQ_Left` + `Screen_HQ_Right` (`+2` max; or `+1` if UV-split on shared `384×192` `CanvasTexture`) | **`+2`** | **`107`** |
| **HQ Chimney Hearth Smoke** | Reuse existing `CP_Vapor_Mist` pool slots (zero new pool/material) | **`+0`** | **`107`** |

- **Worst-Case Without Static Emissive Reclaim**: `94 + 2 + 8 + 1 + 1 + 4 + 4 + 1 + 0 + 2 = 117` (or **`116`** with UV-split single dual-screen mesh) -> strictly **`<= 116 <= 120`**!
- **With Static Emissive Reclaim (Recommended)**: Mobile steady **`107`** (`108` peak during 16/16 fireworks burst) = **`+12..13` safety margin** below `120`; Desktop Ultra steady **`119`** (`107 - 1 halo + 13 post`) = **`+31` safety margin** below `150`!
- **Blender & `optimize-glb.mjs` Guardrails**:
  - Protect new V2 pivots (`Pivot_Roof_*`, `Pivot_Star_Ferry`, `Pivot_Harbor_Sailboat`, `Pivot_1TP_Bus`, `Pivot_1TP_Taxi`, `Pivot_HQ_Vinyl`, `Pivot_IELTS_Telescope`, `Pivot_JP_Noren`, `Pivot_JP_RopewayCar_B`) under `PROTECTED_NODE_RE` / `cp_pivot = true`; NEVER run organic decimation on vehicles, interiors, roofs, or `Screen_HQ_*`.
  - Freeze static V2 meshes (`matrixAutoUpdate = false`) in `worldLoader.ts` exactly like V1; keep `shadowMap.autoUpdate = false` (`<= 15 Hz` dirty updates only when sun moves or cutaway lifts).

---

## 4. Shader Program Budget (`Mobile <= 48`, `delta_progs == 0`)

- **Hard Prohibitions**:
  1. **ZERO new `MeshPhysicalMaterial`** — Blender V2 geometry uses ONLY the 14 canonical materials in `world_contract.json`; `optimize-glb.mjs` strips all 9 `KHR_materials_*` physical extensions on opaque meshes and fails Gate A5 if `opaquePhysicalExts > 0`.
  2. **ZERO unkeyed `onBeforeCompile`** — every custom shader or patched material MUST assign a deterministic `customProgramCacheKey`.
  3. **ZERO shadow/light/fog permutation churn** — keep the exact 3 fixed lights (`Key_Celestial_Light`, `Ambient_Hemi_Light`, `HQ_Hearth_PointLight`) and permanent `FogExp2` mounted from Frame 0; set `castShadow = false` on Seagulls, Koi, Codex Beacons, Fireworks, Harbor Wakes, and HQ Screens so zero extra `MeshDepthMaterial` permutations compile.

| Program / Key | Material Type | Instanced / Notes | Mobile Progs |
| :--- | :--- | :--- | ---: |
| V1 Base (`cp-terrain-v1`, `cp-arch-v1`, `cp-foliage-v1`, `cp-foliage-depth-v1`, `cp-glass-v1`, `cp-sky-v1`, `cp-water-v1`, `cp-halo-billboard-v1`, 3 particles, metals, emissives, depth, PMREM) | Existing V1 | Unchanged | `15` |
| **`cp-fireworks-v2`** | `ShaderMaterial` | `CP_Fireworks` additive starburst (`160` Mobile / `320` Desktop sparks) | `+1` |
| **`cp-codex-ring-v2`** | `ShaderMaterial` | `CP_Codex_Beacons` golden pulse ring (`16` instances, `depthWrite: false`) | `+1` |
| **`cp-wake-v2`** | `ShaderMaterial` | `CP_Harbor_Wakes` V-wake ripple (`2` vessel quads, AgX tonemapped) | `+1` |
| **`cp-screen-v2`** | `ShaderMaterial` | `Screen_HQ_Left`/`Right` (`384×192` offscreen `CanvasTexture`, `<= 1.5 Hz` active / `0 Hz` idle) | `+1` |
| Instanced Wildlife (`cp-seagull-v2`, `cp-koi-v2`) | `MeshStandardMaterial` + keyed `onBeforeCompile` | Vertex wing-flap / tail-swish (`castShadow = false`, no `aoMap`) | `+2` |
| **Projected V2 Total** | — | **`+27` headroom below `48` (`<= 22` cap; Desktop Ultra `<= 37`)** | **`21 / 48`** |

- **Prewarm Rule (`delta_progs == 0` Guarantee)**: In `engine.prewarm()`, temporarily set `CP_Fireworks.visible = true` (with `uBurstProgress = 0` so `gl_Position` collapses off-screen) BEFORE `await renderer.compileAsync(scene, camera)` and `renderOnce(0)`, then restore `visible = false`. Firing 16/16 fireworks, opening Cutaway, starting Cinema Tour, or switching seasons MUST yield **`delta_progs === 0`**.

---

## 5. Mobile HUD Ergonomics & Zero-Thrash Rules (`hud.css` / `hud.ts`)

### 5.1 Pixel-Verified Top Bar & Layout Matrix (`0px` Horizontal Overflow)
| Viewport | Top-Bar Strategy (`padding: 10px`, `gap: 6px`) | Touch Target Floor | Sheet / Drawer Geometry |
| :--- | :--- | :--- | :--- |
| **`375×812`** (Portrait) | Brand pill `<= 128px` (`ChillPark` + `22°` compact) + `6px` gap + Utility pill `<= 204px` (`圖鑑 X/16` `56px` + Tools `▾` `40px` popover `[剖面/巡航/明信片/畫質]` + Audio `40px` + `繁/EN` `48px` + `20px` pad/gaps) = **`338px <= 355px`** (`+17px` margin) | **`>= 40px × 40px`** on all top-bar, popover, drawer, and micro-widget buttons (`44px` on primary CTAs & close) | Codex Drawer & Portal Sheet: bottom sheet (`max-height: min(76dvh, 560px)`), swipe-down `translate3d`, `overflow-x: hidden`, `overscroll-behavior: contain` |
| **`430×932`** (Pro Max) | Same 4-item utility pill with full weather text (`<= 76px`) = `<= 390px / 410px` | **`>= 40px × 40px`** | Same bottom-sheet geometry |
| **`812×375`** (Landscape) | Single `44px` row (`788px` usable); Tools popover anchors `right: 12px; top: 46px` | **`>= 40px × 40px`** (raise V1 `28px` landscape `.hud-util-btn` to `40px`!) | Right side-drawer `width: min(320px, 82vw); max-height: 100dvh` |
| **`1440×900`** (Desktop) | Full labels (`圖鑑 X/16`, `工具 ▾`, `流暢/精細`, `音效`, `繁/EN`); inline tools popover | `>= 36–40px` | Right side-drawer `340px`, `backdrop-filter` ONLY on `<= 3` compact bars |

### 5.2 Strict Mobile Compositor, Hover & Zero-Thrash DOM Guards
- **`0` Mobile `backdrop-filter`**: Keep `backdrop-filter: blur(8px)` STRICTLY inside `@media (min-width: 768px) and (min-height: 500px) and (pointer: fine)` on `<= 3` surfaces (`.hud-brand-pill`, `.hud-utility-pill`, `.hud-atmosphere`). Tools popover, `.codex-drawer`, `.portal-sheet`, and embedded Micro-Widgets MUST use solid/layered dark gradients (`var(--hud-bg-mobile-sheet)`) with `backdrop-filter: none` on mobile.
- **`0` Unguarded `:hover`**: Every new `:hover` rule (`.tools-popover-btn:hover`, `.codex-item:hover`, `.micro-btn:hover`) MUST sit inside `@media (hover: hover) and (pointer: fine)`. Use `:active { transform: scale(0.97); }` (`110ms`) + `-webkit-tap-highlight-color: transparent` + `touch-action: manipulation` globally.
- **`0/s` Idle DOM Mutations**:
  - Extend `HudSnapshot` in `hud.ts` with primitive dirty keys (`codexCount`, `cutawayActive`, `tourActive`, `toolsOpen`, `codexOpen`); return early if unchanged.
  - Workout 60s Stretch Micro-Timer (`microWidgets.ts`) MUST stop its `setInterval` when idle (`0` DOM writes/s) and update countdown `textContent` at most `1 Hz` on integer-second change when active; animate progress bar via `transform: scaleX(...)` only.
  - Live HQ `CanvasTexture` renders to a detached offscreen `<canvas>` (`0` DOM mutations) at `<= 1.5 Hz` active and `0 Hz` during 30fps thermal idle (`frame.isIdle === true`).

---

## 6. Wave 4 Automated Verification Gates (`qa-perf-redteam` & `qa-e2e-mobile`)

1. **Cold Network Gate (Mobile Eco `375×812`)**: Total cold transfer `<= 4,194,304 B` (`4.0 MiB`); `0 B` transferred for `v2-micro-data`, `v2-micro-widgets`, `v2-codex-drawer`, `islandAudioEngine`, `vendor-postprocessing`; `home/index.html` contains zero preloads for those 5 chunks.
2. **WebGL Telemetry Gate (`__CHILLPARK_DEBUG__.getTelemetry()`)**: Mobile Eco `calls <= 120` (target `<= 116`), `programs <= 48` (target `<= 22`), Desktop Ultra `calls <= 150`, `delta_progs === 0` after toggling Cutaway, Cinema Tour, 16/16 Fireworks, all 4 seasons, and `0.0..0.99` diurnal scrub.
3. **Thermal & Zero-Thrash Gate**: Active `>= 55 fps` (target `60 fps`), 2.5s idle throttle `~30 fps`, `MutationObserver` over `2000ms` idle = **`0` mutations**, `document.documentElement.scrollWidth <= window.innerWidth` (`0px` overflow) across `375×812`, `430×932`, `812×375`, `1440×900`, `0` computed mobile `backdrop-filter`, `0` unguarded CSS `:hover` rules, all interactive mobile controls `>= 40px` height/width.
