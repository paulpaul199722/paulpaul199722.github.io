# V4 UX, Keyboard Shortcuts, Lazy Audio & Hard Performance Budget Specification

> **Owner**: `v4-spec-ux-budgets-v4` (Wave 1 Spec #5) · **Scope**: `/home/` V4 Upgrade (`home-src/`, `home/`; `world_contract.json`)
> **North Star**: Zero top-bar bloat, complete power-user keyboard UX, 3 lazy procedural Web Audio voices (`0 B` cold), and hard-verified V4 Mobile Eco budgets (`<= 4.00 MiB`, `109 <= 120` calls, `26 <= 48` progs, `delta_progs === 0`).

---

## 1. Zero Top-Bar Bloat — 2 New Actions Inside `#hud-tools-popover`

Keep `.hud-topbar` strictly unchanged (same 5 utility pills: Codex, Tools, Quality, Audio, Lang). Append 2 rows to `#hud-tools-popover` (`width: 236px; max-width: calc(100vw - 20px)`, `min-height: 44px` each; landscape `<= 480px` height keeps existing `overflow-y: auto; overscroll-behavior: contain`):

1. **`#tool-lanterns-btn`** (`role="menuitem"`, `.hud-tool-row`, `min-height: 44px`):
   - **Copy**: `天燈祈願` (`zh`) / `Sky Lanterns` (`en`), paired with a lantern line SVG icon (`hud-icon`) and desktop-only shortcut badge `.hud-tool-kbd.tnum` displaying `L` (auto-hidden on `@media (hover: none), (pointer: coarse)`).
   - **Action**: Closes `#hud-tools-popover` immediately for an unobstructed sky view, triggers `skyLanterns.releaseLanterns()` (18 Desktop / 12 Mobile 14s wave), plays `'lantern_chime'` via `audioBridge.playSfx('lantern_chime')`, wakes active 60 fps (`engine.markActive()`), and displays obsidian-amber toast: **`天燈冉冉升空 · 祈願平安`** (`zh`) / **`Sky Lanterns Released`** (`en`).
2. **`#tool-film-btn`** (`role="menuitem"`, `.hud-tool-row`, `min-height: 44px`, `.is-active` whenever `filmGrade !== 'classic'`):
   - **Copy**: `膠片色調` (`zh`) / `Film Look` (`en`), film-frame SVG icon, right-aligned `.hud-tool-state` badge pill displaying the active look, plus desktop-only `.hud-tool-kbd.tnum` `F` (hidden on touch).
   - **4-State Cycle (`FILM_GRADES`)**: `classic` (`0`, `標準底片` / `Classic`) -> `noir` (`1`, `青金夜港` / `Noir`) -> `fuji` (`2`, `富士日系` / `Fuji`) -> `kodak` (`3`, `暖陽膠卷` / `Kodak`) -> `classic`.
   - **Interaction**: Keeps `#hud-tools-popover` open on click so users can tap rapidly through all 4 color grades while watching the live canvas & pill update; plays `'camera_film'` SFX; updates `toolsBtn.classList.toggle('has-active', cutaway || cinemaTour || blueprintMode || filmGrade !== 'classic')`.
3. **Persistence, URL Sync & 2x Postcard PNG Baking (`worldStore.ts`, `types/world.ts`, `postcard.ts`)**:
   - Add `export type FilmGrade = 'classic' | 'noir' | 'fuji' | 'kodak'` to `WorldState` (default `'classic'`), `setFilmGrade(g)`, `cycleFilmGrade()`, persisted in `localStorage['chillpark_home_prefs_v1'].filmGrade`.
   - Parse `?film=` query override (`classic|noir|fuji|kodak` case-insensitive, plus `0|1|2|3` aliases) ahead of `localStorage`; bind `envUniforms.uFilmGrade.value = 0|1|2|3` synchronously before `renderOnce(0)` and every frame.
   - **2x Postcard (`src/scene/postcard.ts`, lazy `0 B` cold)**: Because `uFilmGrade` grades `skyDome`, `waterShader`, `seasonMaterial`, and `foliageWind` directly in WebGL2, synchronous `opts.renderFrame()` bakes the exact active film grade into the 2x PNG (`1920x1200` Desktop / `1440x900` Mobile). Stamp active non-classic film look label in the postcard footer meta line (e.g. `青金夜港 · 秋 · 20:38` / `NOIR · AUTUMN · 20:38`) and append `-${filmGrade}` slug when `filmGrade !== 'classic'` (disabled cleanly when `blueprintMode` is active).

---

## 2. Power-User Keyboard Shortcuts (`storyRail.ts`) & `?` Modal (`#hud-shortcuts-modal`)

### 2.1 Complete Shortcut Map (`src/controls/storyRail.ts`)
- **Strict Guards**: Ignore every shortcut when `e.ctrlKey || e.metaKey || e.altKey || e.isComposing`, or `isEditableTarget(e.target)` (`INPUT | TEXTAREA | SELECT | [contenteditable]`). Ignore `e.repeat` on all toggle/action keys. Do **not** reject `e.shiftKey` so `?` (`Shift + /`) triggers reliably across keyboard layouts.
- **Fix V3 Station Off-by-One**: Map `'0'` -> `onSelectStation(0)` (Overview) and `'1'..'6'` -> **`onSelectStation(Number(key))`** (Landmarks 1–6: `1` HQ, `2` JP, `3` IELTS, `4` 1TakePass, `5` Workout, `6` Pills), replacing legacy `1..7 -> key - 1`.

| Key | Action | Callback / Behavior |
| :--- | :--- | :--- |
| `0` | Overview (`全島總覽`) | `onSelectStation(0)` (`dismiss` SFX) |
| `1`–`6` | Landmarks 1–6 (`六大地標`) | `onSelectStation(1..6)` (`rail` SFX) |
| `↑` / `↓` | Step Station (`上下切換章節`) | Existing `step(-1)` / `step(1)` |
| `C` | Cutaway (`建築剖面`) | `onToggleCutaway()` (`tap` SFX) |
| `B` | Blueprint (`建築藍圖`) | `onToggleBlueprint()` (`blueprint_toggle` SFX) |
| `T` | Cinema Tour (`電影巡航`) | `onToggleCinemaTour()` (`tap` SFX) |
| `L` | Sky Lanterns (`天燈祈願`) | `onReleaseLanterns()` (`lantern_chime` SFX + toast) |
| `F` | Cycle Film Look (`膠片色調`) | `onCycleFilmGrade()` (`camera_film` SFX + toast) |
| `H` | Zen Wallpaper (`純淨畫幅`) | `onToggleZen()` (`tap`/`dismiss` SFX) |
| `P` | Snap 2x Postcard (`明信片`) | `onCapturePostcard()` (`shutter` SFX, lazy `v2-postcard`) |
| `M` | Audio Toggle (`環境音效`) | Existing `onToggleAudio()` |
| `?` | Shortcuts Modal (`快捷鍵一覽`) | `onToggleShortcutsModal()` (`tap`/`dismiss` SFX) |
| `Esc` | Layered Dismiss (`關閉面板`) | Priority: **Shortcuts Modal** -> Zen -> Codex Drawer -> Tools Popover -> Codex Story -> Cinema Tour -> Focus |

### 2.2 Whisper-Quiet Shortcuts Modal (`#hud-shortcuts-modal` in `hud.ts` + `hud.css`)
- **DOM & Semantics**: Backdrop `#hud-shortcuts-backdrop` (`z-index: 52`) + centered dialog `#hud-shortcuts-modal` (`z-index: 54`, `role="dialog"`, `aria-modal="true"`, `aria-labelledby="hud-shortcuts-title"`, `aria-hidden="true"` when closed). Width `min(460px, calc(100vw - 24px))`, `max-height: min(82dvh, 560px)`, internal scroll (`overflow-y: auto; overscroll-behavior: contain`) for `0px` overflow even at `812x375`.
- **Visual & Accessibility Guardrails**: Obsidian-amber surface (`var(--hud-bg-mobile-sheet)` + `1px solid var(--hud-border-strong)`), **strictly `backdrop-filter: none; -webkit-backdrop-filter: none`** on all mobile viewports (`0` mobile blur). Header title (`快捷鍵一覽` / `Keyboard Shortcuts`) + close button `#hud-shortcuts-close` (`>= 40x40px` Desktop, `44x44px` on `pointer: coarse`). 2-column keycap grid (`>= 480px`) collapsing to 1 column (`< 480px`). Closes on `?`, `Esc`, backdrop tap, or close button; restores prior focus; hidden inside `body.is-zen-mode`; suppresses `#hover-beacon` while open; zero unguarded `:hover` rules.

---

## 3. 3 New Lazy Web Audio Voices (`islandAudioEngine.ts`, Strictly `0 B` Cold)

Extend `MicroSfxKind` in `src/audio/audioBridge.ts` (and `VALID_SFX` in `main.ts`) with `'lantern_chime' | 'thunder_distant' | 'camera_film'`. Keep **100% of Web Audio synthesis inside dynamically imported `src/audio/islandAudioEngine.ts`** (pass existing `pinkBuf` alongside `whiteBuf` into `triggerV4MicroSfx`; zero new buffers, zero static imports, every node disconnected in `onended`):

1. **`'lantern_chime'`**: Ascending warm pentatonic celesta/glockenspiel arpeggio **`C5 (523.25) -> D5 (587.33) -> G5 (783.99) -> A5 (880.00) -> D6 (1174.66 Hz)`** at offsets `[0.00, 0.11, 0.22, 0.34, 0.48]s`. Per note: fundamental `sine` (`4ms` attack, `1.15–1.65s` decay, `peak 0.085->0.065`) + warm `2x` celesta partial (`peak 0.022`, `0.65s`) + `3.98x` bell shimmer (`peak 0.009`, `0.35s`), gentle stereo sweep (`pan -0.35 -> +0.35`), soft `2.1s` shimmer tail.
2. **`'thunder_distant'`**: Gentle, non-startling rolling harbour sub-bass thunder synced with storm sheet lightning (`uLightningFlash` onset + `220ms` light-to-sound delay, triggered **only** when `audioBridge.getState() === 'on'`, cooldown `>= 8s`). Uses existing `pinkBuf` (`2.6s` slice) through 2 cascaded lowpass filters (`LPF1: 95 -> 42 Hz, Q=1.6`; `LPF2: 88 -> 48 Hz, Q=0.8`) + soft `48 -> 36 Hz` sine body (`peak 0.045`), twin-crest rolling envelope (`0.38s` crest **`peak 0.14`**, `1.05s` dip `0.075`, `1.55s` roll `0.11`, fade to `0.0001` at `2.6s`), subtle stereo pan `[-0.45, +0.45]`.
3. **`'camera_film'`**: Crisp `45ms` 35mm mechanical film-advance click-whirr: `0–10ms` brass detent (`whiteBuf` BPF `2900 Hz, Q=3.8, peak 0.11` + `940 -> 420 Hz` sine `9ms, peak 0.065`), followed by `10–45ms` sprocket ratchet whirr (`whiteBuf` BPF sweep `1450 -> 2150 Hz, Q=4.5, peak 0.06` + 3 micro-ticks at `12/24/36ms` and crisp `44ms` latch click).

---

## 4. Authoritative V4 Performance & Budget Ledger

### 4.1 Audited V3 Baselines vs. V4 Projections & Hard Redlines

| Metric | Audited V3 Mobile Eco | V4 Mobile Projected | Hard Mobile Redline | V4 Headroom | V3 -> V4 Desktop Ultra | Hard Desktop Redline |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Cold Payload** | `3,491,873 B` (`3.330 MiB`) | **`3.45–3.60 MiB`** | **`<= 4.000 MiB`** (`4,194,304 B`) | **`+400–550 KiB`** | `3.89 -> ~4.06 MiB` | `<= 6.500 MiB` |
| **GLB Binary** | `2,078,588 B` (`1.982 MiB`) | **`2.08–2.18 MiB`** | **`<= 2.450 MiB`** (`2,569,011 B`) | **`+276–378 KiB`** | `2.020 -> ~2.12–2.24 MiB` | `<= 4.500 MiB` |
| **Lightmap WebP** | `387,878 B` (`378.8 KiB`, 1K) | `<= 380.0 KiB` | **`<= 380.0 KiB`** (`389,120 B`) | VP8L step-capped | `850.4 -> <= 950 KiB` | `<= 972.8 KiB` |
| **Cold HTML/CSS/JS** | `999,549 B` (`976.1 KiB`) | **`~995 KiB`** | **`<= 1,050 KiB`** (`1,075,200 B`) | `+55 KiB` | `976 -> ~995 KiB` | `<= 1,100 KiB` |
| **Steady Draw Calls** | `108` (`96` GLB + `12` scene) | **`109`** (`110` FW peak) | **`<= 120`** | **`+11` calls** | `119 -> 120` | **`<= 150`** (`+30`) |
| **Shader Programs** | `25` (`delta_progs = 0`) | **`26`** (`delta_progs = 0`) | **`<= 48`** | **`+22` progs** | `50 -> 51` | `<= 64` (`+13`) |
| **GLB Triangles** | `72,454` (`96` prims, `15` mats) | `<= 76,700` (`+<= 4,200`) | `<= 95,000` | `+18,300+` tris | `74,102 -> <= 78,500` | `<= 115,000` |

### 4.2 Cold Payload, Lazy Chunk & Draw-Call / Program Accounting
- **Cold Byte Cap Proof**: Worst-case sum `2,569,011 (GLB) + 389,120 (1K LM) + 30,720 (water_normal 25.3 KiB) + 1,075,200 (HTML/CSS/JS) = 4,064,051 B (3.876 MiB <= 4.000 MiB)`. Every Vite chunk stays strictly `< 500 kB` (`index.js ~292 kB`, `vendor-three-addons 420.3 kB`, `index.css ~43.5 kB`).
- **6 Lazy Chunks Strictly `0 B` Cold (`vite.config.ts` `LAZY_CHUNK_RE`, `0` lazy preloads in `home/index.html`)**: `v2-micro-data` (`25.6 kB`), `v2-micro-widgets` (`18.9 kB`), `v2-codex-drawer` (`8.7 kB`), `v2-postcard` (`~5.1 kB`), `postprocessingVendor` (`69.8 kB`, Desktop Ultra only), and `islandAudioEngine` (`~29.8 kB`, all V4 SFX inside).
- **Draw-Call Delta (`108 -> 109` Mobile / `119 -> 120` Desktop)**:
  - **`+1`** `CP_SkyLanterns` (`src/scene/skyLanterns.ts`, 1 `InstancedMesh`, 18 Desktop / 12 Mobile, `castShadow = false`).
  - **`+0`** Harbour reflections, tide swell, storm sheet lightning, 4 Film Grades, micro-PBR strata/waterline/caustics/ashlar, unified `Mesh_Onsen_Waterfall` (protected in `optimize-glb.mjs`), waterfall splash mist + pond fireflies (`particles.ts`), V4 island craft (`v4_island_craft.py`, `build_hq_hub.py`), and figures #13–#16 (`v2_figures.py`) — all batched into the existing 15 canonical materials (`0` new textures, `0` new scene lights).
- **Shader Program Delta (`25 -> 26` Mobile / `50 -> 51` Desktop) & `delta_progs === 0` Prewarm Protocol**:
  - **`+1`** `cp-lantern-v4` (`ShaderMaterial` with deterministic `customProgramCacheKey: () => 'cp-lantern-v4'`). Zero new `MeshPhysicalMaterial`, zero runtime `#define` swaps, zero unkeyed `onBeforeCompile`.
  - **Boot Prewarm**: Mount `CP_SkyLanterns` with **`visible = true, frustumCulled = false`** BEFORE `await engine.prewarm(scene, camera)` (scale inactive instances to `0` in vertex shader). Compile `uFilmGrade`, `uLightningFlash`, `uTideOffset`, micro-PBR, and `uBlueprintMix` branches unconditionally at boot.
  - **Verification Gate**: Exercising **Sky Lanterns (`L`) + all 4 Film Looks (`0..3`) + Storm Lightning + Blueprint + Cutaway + Winter Aurora + 16/16 Fireworks** MUST maintain **`delta_progs === 0`**.

---

## 5. Strict Non-Regression, Copy Hygiene & QA Contract

1. **Thermal & Idle**: Locked `60 fps` active (`>= 55 fps`) -> `2.5s` inactivity **`30 fps`** idle (`0ms` wake; lantern release holds active 60 fps during its 14s wave, then returns to 30 fps idle); **`0 Hz`** idle live screens (`frame.isIdle` skip); **`0/s`** idle DOM mutations (`MutationObserver 2000ms = 0`); `shadowMap.autoUpdate = false`; `matrixAutoUpdate = false` on static batches.
2. **Mobile Ergonomics & CSS Hygiene**: **`0`** computed `backdrop-filter` elements across Mobile (`375x812`, `430x932`, `812x375`), explicitly covering `#hud-tools-popover` & `#hud-shortcuts-modal`; **`0`** unguarded `:hover` rules outside `@media (hover: hover) and (pointer: fine)`; all interactive touch targets **`>= 40px`** (`44px` on `pointer: coarse` and popover rows `#tool-lanterns-btn`, `#tool-film-btn`, `#hud-shortcuts-close`); **`0px`** horizontal overflow (`scrollWidth <= innerWidth`).
3. **Copy Hygiene & Repo Isolation**: Pure HK `zh-Hant` + `en` — **`0` Simplified Chinese**, **`0` UI emojis**, **`0` Japanese kana (`[\u3040-\u30ff]`)**; **`0 B` diff** outside `home-src/`, `home/`, and `MEMORY.md`.
4. **QA Debug Handle (`window.__CHILLPARK_DEBUG__`)**: Expose `releaseLanterns()`, `setFilmGrade(g)`, `cycleFilmGrade()`, `triggerLightning()`, `toggleShortcutsModal()`, and `getV4Stats()` (`filmGrade`, `lanternsActive`, `lightningFlash`, `tideOffset`, `drawCalls`, `programs`, `isIdle`).
