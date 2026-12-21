# V3 Specification 04 — Museum-Grade UX, Interactions & Spatial Web Audio

**Scope**: `cameraRig.ts`, `poiRaycast.ts`, `storyRail.ts`, `worldStore.ts`, `types/world.ts`, `hud.ts`, `hud.css`, `i18n/strings.ts`, `audioBridge.ts`, `islandAudioEngine.ts`, `main.ts`.
**Hard Invariants**: `0 B` cold audio payload (`islandAudioEngine.ts` stays lazy-loaded), `0` mobile `backdrop-filter`, `0` unguarded `:hover`, `0/s` idle DOM mutations, `>= 40px` touch targets, `0` top-bar buttons added, pure HK `zh-Hant` + `en` (`0` Simplified, `0` emojis, `0` `[\u3040-\u30ff]`).

## 1. 2.2s Cinematic Opening Arrival Crane Glide (`cameraRig.ts` + `main.ts`)
- **API**: Add `prepareOpeningGlide(): boolean`, `startOpeningGlide(): void`, `cancelOpeningGlide(): void` to `CameraRig`.
- **Eligibility Guard** (skip & snap to canonical Overview if ANY holds): `bootState.cutaway === true` (`?cutaway=1`), `bootState.cinemaTour === true` (`?tour=1`), `bootState.station > 0`, `bootState.zenMode === true`, or `reducedMotion === true` (`prefers-reduced-motion: reduce`).
- **Pre-Reveal Pose (`prepareOpeningGlide()`)**: Called in `initWorld()` right before `engine.renderOnce(0)` & `hud.hidePreloader()` so first revealed frame starts at the elevated crane anchor with zero 1-frame snap:
  - Let `(endPos, endTarget)` = `computeStationPose(0, 'overview', false, ...)`.
  - Cylindrical offset from `endTarget`: `dx = endPos.x - endTarget.x`, `dz = endPos.z - endTarget.z`, `rEnd = Math.hypot(dx, dz)`, `azEnd = Math.atan2(dx, dz)`.
  - Start anchor: `rStart = rEnd + 5.5`, `azStart = azEnd + THREE.MathUtils.degToRad(16)`, `startPos = (endTarget.x + rStart * sin(azStart), endPos.y + 4.5, endTarget.z + rStart * cos(azStart))`, `startTarget = (endTarget.x, endTarget.y + 0.45, endTarget.z)`.
- **Motion Curve (`startOpeningGlide()`)**: Triggered immediately after `hud.hidePreloader()` + `store.setReady(true)`. Duration `OPENING_GLIDE_SEC = 2.2`, easing `e = 1 - Math.pow(1 - u, 3)` (`cubicOut`, `u = clamp01(glideElapsed / 2.2)`). Interpolate cylindrical `(r, az, y)` + `lerpVectors(startTarget, endTarget, e)` using pre-allocated vectors (`0` heap allocs/frame). While active, `isFlying()` returns `true` (holds 60fps via `engine.setBusy(true)`, pauses pointer parallax).
- **`0ms` Instant Cancel (Zero Camera Pop)**:
  - Attach `{ capture: true, passive: true }` `window` listeners for `['pointerdown', 'wheel', 'touchstart', 'keydown']` ONLY while `openingGlideActive` is `true`; detach immediately on cancel/completion/dispose.
  - Also auto-cancel inside `flyToStation()`, `flyToPose()`, `applyExternalPose()`, `returnFromFocus()`, `onControlStart()`, and `onReducedMotionChange(true)`.
  - `cancelOpeningGlide()` freezes `camera.position` & `controls.target` at exact current sub-frame values (`posVel.set(0,0,0)`, `targetVel.set(0,0,0)`, `flushControls()`), handing seamless damped orbit to `OrbitControls` with `0m` pop. If `handleResize()` fires mid-glide, recompute `(endPos, endTarget)` smoothly.

## 2. Desktop-Only Museum Hover Plaque (`#hover-beacon` in `hud.ts` & `hud.css`)
- **Strict Modality Guard**: CSS defaults `#hover-beacon { display: none; }` and enforces `@media (hover: none), (pointer: coarse) { #hover-beacon { display: none !important; } }`. Visibility is ONLY enabled inside `@media (hover: hover) and (pointer: fine)` when `.is-visible` is active. JS rejects any `e.pointerType !== 'mouse'` or `!hoverMedia.matches`.
- **Throttled Picking (`poiRaycast.ts`, `<= 20 Hz`, `0/s` Idle DOM Mutations)**:
  - Reuse `HOVER_MIN_INTERVAL_MS = 50` + `hoverDirty` flag (raycasts ONLY after mouse movement).
  - Add `isHoverSuppressed?: () => boolean` hook returning `true` when any overlay is active (`codexDrawer?.isOpen() || state.mode === 'focus' || state.focusedLandmark !== null || toolsPopoverOpen || state.activeCodexId !== null || Boolean(state.zenMode)`) — immediately clears hover state & hides `#hover-beacon`.
  - Extend hover callback to unified `HoverTarget | null`:
    `type HoverTarget = { kind: 'landmark'; id: LandmarkId } | { kind: 'codex'; id: string } | { kind: 'vessel'; id: HarborVesselId };`
  - Pick priority: `1. Codex Props (16 Box3, cutaway-gated)` -> `2. Cruising Harbor Vessels (3 dynamic Sphere tests)` -> `3. Landmarks (6 PickProxy meshes)`.
- **GPU-Composite Tracking & DOM (`hud.ts` + `hud.css`)**:
  - Single persistent element `#hover-beacon.hover-beacon` in `#hud-root` (`aria-hidden="true"`, `pointer-events: none`, `z-index: 34`, `position: fixed; top: 0; left: 0; will-change: transform, opacity;`).
  - Obsidian-amber architectural pill: `background: var(--hud-bg-desktop-strong)` (**NO `backdrop-filter`** to keep desktop frosted surfaces `<= 3`), `border: 1px solid var(--hud-border-strong)`, `border-radius: var(--hud-radius-pill)`, `padding: 6px 12px`, `box-shadow: var(--hud-shadow)`.
  - Children: `.hover-beacon-dot` (`5px` rotated `45deg` `var(--hud-accent)` diamond), `.hover-beacon-title` (`12px` `var(--hud-ink)`), `.hover-beacon-sep` (`·`), `.hover-beacon-hint` (`11px` `var(--hud-accent)`).
  - `hud.setHoverBeacon(target: HoverBeaconPayload | null, clientX: number, clientY: number)`: mutates `textContent` ONLY when `targetKey` changes; positions via `transform: translate3d(x, y, 0)` ONLY when mouse moves while visible (`offset (+16px, -22px)`, clamped inside `[12, vw - bw - 12]` and `[12, vh - bh - 12]`, caching `bw/bh` on content change to avoid forced layout reads).

## 3. Ocean Tap Ripples & Clickable Harbor Vessels (`poiRaycast.ts` + `main.ts`)
- **Harbor Vessel Registration (`poiRaycast.ts`)**:
  - `export type HarborVesselId = 'star_ferry' | 'hk_junk' | 'harbor_sailboat';`
  - Add `registerVessels(targets: ReadonlyArray<{ id: HarborVesselId; object: THREE.Object3D; radius: number; yOffset: number }>): void` called after `loadIslandWorld()`:
    - `star_ferry`: `Pivot_Star_Ferry`, `radius: 1.55`, `yOffset: 0.55`
    - `hk_junk`: `Pivot_HK_Junk`, `radius: 1.65`, `yOffset: 0.72`
    - `harbor_sailboat`: `Pivot_Harbor_Sailboat`, `radius: 1.25`, `yOffset: 0.65`
  - Direct test uses pre-allocated `THREE.Sphere` updated in-place from `object.getWorldPosition(scratchPos)` (`0` extra meshes, `0` allocs). Touch-assist (`30px`) projects vessel world center on coarse pointers.
  - Vessel tap handler (`onPickVessel(id)` in `main.ts`): wakes engine (`markActive()`), spawns subtle ripple (`strength: 0.65`) at vessel `(wx, wz)`, plays `'ferry_horn'` for `star_ferry` or `'bell'` for `hk_junk` & `harbor_sailboat`, and shows obsidian toast via `hud.showToast(...)`.
- **Interactive Open Ocean Tap Ripples**:
  - When a verified tap (`moveDist < 8px`, `duration < 350ms`, single pointer) misses Codex, Vessels, and Landmarks, and `!isHoverSuppressed()`:
  - Intersect `raycaster.ray` with pre-allocated `SEA_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)` (`y = 0`).
  - Accept hit ONLY when ray hits forward (`hit !== null`), `Math.hypot(hit.x, hit.z) <= 135.0`, and `evalIslandSdf2D(hit.x, hit.z) > 0.25` (exact JS mirror of `waterShader.ts` 3-lobe `sdIsland` so rock clicks never spawn ripples).
  - Dispatch `onPickOcean(wx, wz)`: writes `(wx, wz, envUniforms.uTime.value, 1.0)` into `oceanWater.spawnRipple(...)` (4-slot circular `uRipples[4]` uniform matching `v3-01-sky-ocean.md`), plays `audioBridge.playSfx('water_plink')`, and calls `engine.markActive()` (holds 60fps for `2.5s` matching ripple decay).

## 4. Zen Wallpaper Mode & Blueprint Toggle (`worldStore.ts`, `hud.ts`, `hud.css`, `storyRail.ts`)
- **State (`types/world.ts` + `worldStore.ts`)**: Add optional fields `blueprintMode?: boolean` and `zenMode?: boolean` + actions `setBlueprintMode`, `toggleBlueprintMode`, `setZenMode`, `toggleZenMode`, plus URL flags `?blueprint=1` & `?zen=1` and `window.__CHILLPARK_DEBUG__.setBlueprintMode` / `setZenMode`.
- **Tools Popover Rows (`#hud-tools-popover`, zero top-bar additions, all rows `min-height: 44px >= 40px`)**:
  - Row 4 (`#tool-blueprint-btn`, `role="menuitemcheckbox"`, `aria-checked`): toggles `blueprintMode`, plays `'blueprint_toggle'`, drives `uBlueprintMix` (`0 -> 1` in `0.75s` cubic ease, marking `engine.setBusy(true)` while morphing). `#hud-tools-btn.has-active` lights when `cutaway || cinemaTour || blueprintMode`.
  - Row 5 (`#tool-zen-btn`, `role="menuitem"`): enters `zenMode` (`shortcut hint: H`), closes popover, codex drawer, and active story pill.
- **Keyboard (`storyRail.ts`)**: `h` / `H` (no modifiers, non-editable target, `!e.repeat`) toggles `zenMode`. `Escape` while `zenMode === true` exits `zenMode` cleanly before station dismiss.
- **Zen Chrome Fade & Whisper-Quiet Restore Pill (`#hud-zen-restore`)**:
  - Sync `document.body.classList.toggle('is-zen-mode', Boolean(state.zenMode))` inside `hud.sync()`.
  - `body.is-zen-mode` fades `.hud-topbar`, `.hud-dock`, `.portal-sheet`, `.mobile-sheet-backdrop`, `.codex-story-pill`, `.hud-tools-popover`, `.cinema-tour-banner`, `#hover-beacon` with `opacity: 0; visibility: hidden; pointer-events: none; transition: opacity var(--dur-med) var(--ease-out), visibility var(--dur-med);` (`0` layout reflows; `#hud-toast` remains allowed if triggered by ocean/vessel tap).
  - `#hud-zen-restore`: single button fixed at `right: max(16px, env(safe-area-inset-right)); bottom: max(16px, env(safe-area-inset-bottom)); z-index: 46;`, `40×40px` (`44×44px` on `@media (pointer: coarse)`), `border-radius: 999px`, `background: var(--hud-bg-desktop-strong)`, `border: 1px solid var(--hud-border)`, **NO `backdrop-filter`**. Hidden outside Zen mode (`tabIndex = -1`); inside `body.is-zen-mode` sits at `opacity: 0.42`, lifting to `opacity: 0.95` on `:focus-visible` and inside `@media (hover: hover) and (pointer: fine)` `:hover`.

## 5. Spatial Proximity Web Audio (`audioBridge.ts` + `islandAudioEngine.ts`, `0 B` Cold)
- **4 New `MicroSfxKind` Voices** (added to `audioBridge.ts` union + `VALID_SFX` in `main.ts`):
  - `'ferry_horn'`: Dual warm low-brass oscillators (`130.81 Hz` sawtooth + `196.00 Hz` triangle, `+4 cents` detune) -> LPF (`460 Hz -> 340 Hz`, `Q = 1.4`) -> `0.06s` attack / `0.62s` hold / `0.55s` release (`1.25s`, peak `0.16`).
  - `'water_plink'`: Resonant droplet sine (`620 Hz -> 1180 Hz` in `0.065s`, `±6%` pitch jitter, exp decay `0.22s`, peak `0.11`) + quiet upper shimmer (`1860 -> 2360 Hz`, `0.08s`, peak `0.035`).
  - `'gull_call'`: Coastal gull cry — triangle+sine glide (`1480 -> 2080 Hz` `0.09s`, then `2080 -> 1180 Hz` `0.28s`) -> BPF (`1750 Hz, Q = 3.2`, peak `0.055`, stereo panned `±0.65`). Also fires subtly in daytime ambient scheduler (`nightWeight < 0.25 && rainWeight < 0.25`, `11–20s` interval, `0.55×` gain).
  - `'blueprint_toggle'`: Architectural drafting click — `10ms` HPF noise snap (`3400 Hz`, peak `0.09`) + clean dual-sine detent (`880 Hz` + `1320 Hz`, `0.045s` decay, peak `0.075`).
- **Continuous Spatial Proximity (`updateSpatial(camDistToWaterfall: number, camHeight: number)`)**:
  - Exposed on `AudioBridge` & `IslandAudioHandle`; strict no-op when audio is idle/muted (`0` CPU cost cold). Called from `main.ts` tick throttled to `<= 10 Hz` (or `|Δdist| > 0.15 || |Δh| > 0.15`) using `WATERFALL_POS = (-10.8, 1.1, -2.4)` & `camera.position.y`.
  - **Layer 5 — Onsen Waterfall Cascade Bed** (reuses existing `pinkBuf` & `whiteBuf`, `0 B` alloc): `pinkBuf` -> LPF (`520..1480 Hz`) + `whiteBuf` -> BPF (`1950 Hz, Q = 1.6`, `0.38×`) -> `waterfallLayerGain` -> `mixBus`. Proximity `p = smoothstep(19.0, 4.5, camDistToWaterfall)` drives gain `0.002 + 0.168 * p` and LPF `520 + 960 * p` via `setTargetAtTime(..., now, 0.22)`.
  - **Altitude Breeze Lift** (`+0` audio nodes): `alt = clamp01((camHeight - 6.0) / 16.0)` scales existing Layer 2 `breezeLayerGain` by `1 + 0.55 * alt` and shifts `breezeBpf` cutoff `+210 * alt Hz` (stored as spatial modifiers composed cleanly inside `update()` & `updateSpatial()`).

## 6. Bilingual Copy Contract (`zh-Hant` / `en`) & Verification Gates
| Key / Target | HK Traditional Chinese (`zh-Hant`) | English (`en`) |
| :--- | :--- | :--- |
| Hover Landmark / Codex | `<地標> · 點擊聚焦` / `<藏品> · 探索藏品` | `<Landmark> · Click to focus` / `<Relic> · Inspect relic` |
| Hover Vessels (Ferry / Junk / Sail) | `天星小輪 · 鳴笛致意` / `赤帆古帆船 · 鳴鐘致意` / `海灣帆船 · 揚帆致意` | `Star Ferry · Sound horn` / `Crimson Junk · Ring bell` / `Harbor Sailboat · Salute` |
| Vessel Tap Toasts | `天星小輪 · 橫渡維港` / `赤帆古帆船 · 巡航外灣` / `海灣帆船 · 乘風破浪` | `Star Ferry · Crossing Victoria Harbour` / `Crimson Junk · Cruising Outer Bay` / `Harbor Sailboat · Catching the Breeze` |
| Tools Popover & Zen Restore | `建築藍圖` (`已開`/`關閉`) · `純淨畫幅` · `顯示介面` | `Blueprint` (`On`/`Off`) · `Zen View` · `Show Interface` |

- **Verification Gates**: (1) Opening glide completes in `2.2s` and cancels in `0ms` on `pointerdown`/`wheel`/`keydown` with `0m` camera jump; (2) `#hover-beacon` strictly `display: none` on `375×812` mobile & `0/s` DOM mutations idle; (3) Vessel tap plays SFX + toast and ocean tap spawns GLSL ripple; (4) `H` key & `#hud-zen-restore` toggle `body.is-zen-mode` cleanly with `>= 40px` target; (5) `islandAudioEngine` chunk remains `0 B` cold on initial load.
