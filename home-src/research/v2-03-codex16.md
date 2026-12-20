# V2 Spec #3 — 16 Collectible Discovery Props Codex & Grand Island Fireworks Celebration

- **Target Sub-App**: `/home/` (`ChillPark 3D Personal HQ Island` V2 Living Architectural Island)
- **Coordinate Law**: `world_contract.json` (`blenderPos = [tx, -tz, ty]`, `threePos = [bx, bz, -by]`; verified against `build_terrain.py`, `build_hq_hub.py`, `build_east_wing.py`, `build_west_wing.py`, `build_foliage_props.py`).
- **Performance Impact (Mobile Eco Redlines)**: `+1` steady draw call (`CP_Codex_Rings` `InstancedMesh`, drops to `0` at `16/16`), `+0` steady / `+1` active draw call (`CP_Fireworks` `InstancedMesh`), `+2` cached shader programs (`cp-codex-ring-v2`, `cp-fireworks-v2`), `0` new `MeshPhysicalMaterial`, `0` DOM telemetry nodes in 3D space, lazy-loaded `codexDrawer.ts` (`0 B` cold payload).
- **Distribution**: `16` props total — **3** Station `0` Harbor & South Quay (`2` maritime harbor icons + `1` South Quay Plaza icon), **3** HQ (`1`), **2** JP Onsen (`2`), **2** IELTS8 Library (`3`), **2** 1TakePass (`4`), **2** Workout (`5`), **2** PillsReminder (`6`). **6 Indoor** (`5` auto-cutaway + `1` open-portal glass conservatory) & **10 Outdoor**.

---

## 1. Complete 16 Collectible Discovery Props Specification

### 1A. Geometry, Pivots, Unobstructed Cameras & Click Feedback

> **Inspection Camera Rule**: `cameraRig.flyToProp(cameraPos, cameraTarget)` temporarily eases `controls.minDistance` from `6.0` -> `2.6` (restored on dismiss), auto-opens the owning building's cutaway roof if `Cutaway` is listed, and frames every prop at `4.2–5.8m` (`34°` desktop FOV) completely clear of trees, boulders, walls, and mullions.

| # | `id` | St | `meshOrPivotName` | `threePos [tx, ty, tz]` | `blenderPos [bx, by, bz]` | Hitbox `[sx, sy, sz]` | Close-Up `cameraPos` -> `cameraTarget` | Placement / Reveal | Bespoke Click Anim & `sfxKind` |
| :- | :--- | :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | `harbor_skiff` | 0 | `Pivot_Dock_Boat` (existing) | `[2.20, 0.04, 10.20]` | `[2.20, -10.20, 0.04]` | `[2.50, 0.95, 1.35]` | `[5.40, 2.35, 13.80]` -> `[2.20, 0.24, 10.20]` | Outdoor (East Harbor Cove) | Double-heave `+0.12m` bob + `±9°` roll (`2.4s`) & bow lantern flare; `'harbor_lap'` |
| 02 | `star_ferry_bell` | 0 | `Pivot_Jetty_HarborBell` (new) | `[-1.05, 1.48, 9.95]` | `[-1.05, -9.95, 1.48]` | `[0.65, 1.05, 0.65]` | `[-3.85, 2.55, 13.10]` -> `[-1.05, 1.38, 9.95]` | Outdoor (South Jetty Pierhead) | Pendulum Z-swing `±26°` damped (`2.2s`, `ω=11`); `'ferry_bell'` |
| 03 | `plaza_compass` | 0 | `Pivot_Plaza_CompassNeedle` (new) | `[0.00, 0.78, 7.25]` | `[0.00, -7.25, 0.78]` | `[1.30, 0.35, 1.30]` | `[1.85, 3.65, 10.65]` -> `[0.00, 0.80, 7.25]` | Outdoor (South Quay Plaza inlay) | Brass needle spins `+4π` then settles magnetic North (`2.0s`); `'compass_tick'` |
| 04 | `hq_vinyl` | 1 | `Pivot_HQ_Vinyl` (new) | `[-0.38, 3.41, -1.52]` | `[-0.38, 1.52, 3.41]` | `[0.65, 0.42, 0.55]` | `[1.45, 5.45, 2.65]` -> `[-0.38, 3.44, -1.52]` | **Indoor** (`Pivot_Roof_HQ_Cutaway` + glass) | Tonearm drops `-18°`, platter spins `33.3 RPM`, cycles HQ vinyl mood; `'vinyl_needle'` |
| 05 | `hq_monitors` | 1 | `Screen_HQ_Left` / `HQ_DualMonitor_Rig` (new) | `[2.06, 3.79, 0.42]` | `[2.06, -0.42, 3.79]` | `[0.65, 0.58, 1.35]` | `[-0.85, 5.55, 3.25]` -> `[2.02, 3.76, 0.42]` | **Indoor** (`Pivot_Roof_HQ_Cutaway` + glass) | Live `384×192` CanvasTexture radar sweep + dashboard page toggle; `'terminal_chirp'` |
| 06 | `hq_espresso` | 1 | `Prop_HQ_EspressoCarafe` (new) | `[1.48, 3.60, -1.42]` | `[1.48, 1.42, 3.60]` | `[0.85, 0.55, 0.65]` | `[4.15, 5.45, 1.95]` -> `[1.48, 3.58, -1.42]` | **Indoor** (`Pivot_Roof_HQ_Cutaway` + glass) | Carafe tilts `14°` pour + 6 rising warm steam puffs via `CP_Vapor_Mist`; `'espresso_steam'` |
| 07 | `jp_shishi` | 2 | `Pivot_JP_ShishiOdoshi` (existing) | `[-9.10, 2.25, -0.75]` | `[-9.10, 0.75, 2.25]` | `[0.90, 0.85, 0.75]` | `[-12.20, 3.95, 2.15]` -> `[-9.10, 2.25, -0.75]` | Outdoor (Onsen Rotenburo Rim) | Immediate `-32°` bamboo tip & spring-back rock knock + steam boost; `'shishi_clack'` |
| 08 | `jp_omikuji` | 2 | `Prop_JP_OmikujiBox` (new) | `[-6.65, 2.48, -2.25]` | `[-6.65, 2.25, 2.48]` | `[0.55, 0.55, 0.55]` | `[-9.65, 5.15, 1.45]` -> `[-6.75, 2.42, -2.25]` | **Indoor** (`Pivot_Roof_JP_Cutaway`) | Box rattles `±14°` (`0.65s`), bamboo stick slides `+0.16m`, shoji warms; `'omikuji_rattle'` |
| 09 | `ielts_armillary` | 3 | `Pivot_IELTS_Armillary` (existing) | `[-3.80, 8.95, -6.40]` | `[-3.80, 6.40, 8.95]` | `[1.25, 1.25, 1.25]` | `[0.35, 10.10, -2.45]` -> `[-3.80, 8.95, -6.40]` | Outdoor (Tower Lantern Crown) | Accelerated `+4π` celestial spin + warm gold core bloom flare (`2.4s`); `'armillary_chime'` |
| 10 | `ielts_telescope` | 3 | `Pivot_IELTS_Telescope` (new) | `[-2.62, 8.76, -5.22]` | `[-2.62, 5.22, 8.76]` | `[0.78, 0.95, 0.78]` | `[0.95, 9.65, -2.10]` -> `[-2.62, 8.72, -5.22]` | Outdoor (Tower SE Parapet Deck) | Brass refractor pans `+28°` yaw & tilts `+12°` skyward (`2.0s`); `'brass_focus'` |
| 11 | `otp_gantry` | 4 | `Pivot_1TP_SignalGantry` (existing) | `[8.60, 4.25, -1.65]` | `[8.60, 1.65, 4.25]` | `[0.95, 1.65, 1.65]` | `[12.55, 5.25, 1.15]` -> `[8.60, 4.08, -2.20]` | Outdoor (East Viaduct Span) | Signal cycles amber -> emerald HDR + dispatches `Pivot_1TP_Car`; `'signal_click'` |
| 12 | `otp_camera` | 4 | `Pivot_1TP_CameraTripod` (new) | `[5.45, 2.42, -0.05]` | `[5.45, 0.05, 2.42]` | `[0.68, 0.95, 0.68]` | `[8.45, 3.65, 3.10]` -> `[5.45, 2.35, -0.05]` | Outdoor (East Ridge Overlook) | Head pans `-10°` toward viaduct + `120ms` warm-white flash bulb pulse; `'shutter_snap'` |
| 13 | `workout_rower` | 5 | `Pivot_Workout_RowingErg` (new) | `[8.10, 1.26, 3.72]` | `[8.10, -3.72, 1.26]` | `[1.32, 0.72, 0.60]` | `[11.65, 3.95, 7.15]` -> `[8.05, 1.28, 3.75]` | **Indoor** (`Pivot_Roof_Workout_Cutaway` + glass) | Seat glides `±0.28m` × 3 strokes, flywheel spins `+12π`, pulses dial; `'rower_whoosh'` |
| 14 | `workout_guitar` | 5 | `Pivot_Workout_Guitar` (new) | `[5.02, 1.38, 5.90]` | `[5.02, -5.90, 1.38]` | `[0.55, 0.92, 0.55]` | `[3.45, 2.55, 9.75]` -> `[5.02, 1.38, 5.90]` | Outdoor (Workout SW Oak Deck) | Gentle resonant body sway `±4°` damped (`1.4s`); `'guitar_strum'` |
| 15 | `pills_sundial` | 6 | `Pivot_Pills_Sundial` (new) | `[-4.05, 1.48, 6.35]` | `[-4.05, -6.35, 1.48]` | `[0.65, 0.92, 0.65]` | `[-2.35, 2.85, 10.15]` -> `[-4.05, 1.40, 6.35]` | Outdoor (Apothecary Garden Rim) | Brass gnomon plate sweeps `360°` with warm sunbeam glint (`1.8s`); `'glass_chime'` |
| 16 | `pills_mortar` | 6 | `Pivot_Pills_HerbMortar` (new) | `[-6.38, 1.76, 4.58]` | `[-6.38, -4.58, 1.76]` | `[0.62, 0.52, 0.62]` | `[-6.38, 2.55, 8.75]` -> `[-6.38, 1.76, 4.58]` | **Indoor** (Open south portal + low-iron glass) | Pestle grinds 2 circular orbits (`1.6s`), amber core glows, lifts ridge vents; `'mortar_grind'` |

### 1B. Bilingual Codex Copy (Pure HK Traditional Chinese `zh-Hant` & English `en` — 0 Simplified, 0 Emojis)

| `id` | `zh` Title | `zh` Discovery Story (1 Sentence) | `en` Title | `en` Discovery Story (1 Sentence) |
| :--- | :--- | :--- | :--- | :--- |
| `harbor_skiff` | 泊岸雪松小艇 | 繫於南碼頭東灣的手工雪松木艇，隨海港潮汐輕輕起伏，見證每日啟航的靜謐時刻。 | Moored Harbor Skiff | Hand-built in clinker cedar along the east cove, this skiff rises gently with every harbor tide. |
| `star_ferry_bell` | 維港碼頭銅鐘 | 懸於潮汐碼頭盡頭的鑄銅報時鐘，清脆鐘聲喚起天星小輪靠岸時的舊日海港情懷。 | Star Ferry Harbor Bell | Cast in marine brass at the jetty pierhead, its clear double ring echoes classic Victoria Harbour crossings. |
| `plaza_compass` | 南岸黃銅羅盤 | 鑲嵌於南廣場玄武岩地磚中央的方位羅盤，指針恆指正北，為初臨海島的旅人引路。 | South Plaza Compass Rose | Set flush into the basalt arrival quay, this inlaid brass compass anchors every heading across the sanctuary. |
| `hq_vinyl` | 主嶼黑膠唱盤 | 置於指揮閣北側木櫃上的胡桃木唱盤，唱針輕落即隨心境切換爐火、微雨與午夜樂章。 | HQ Spinning Vinyl Turntable | Resting on the north credenza, a drop of its brass tonearm shifts the pavilion between hearth, rain, and lo-fi moods. |
| `hq_monitors` | 指揮閣雙螢幕桌 | 面向海灣的實木工作檯配以雙螢幕顯示器，即時呈現全港泊車動態與海島氣象讀數。 | HQ Live Dual-Monitor Desk | Twin angled displays overlook the harbor, streaming live Hong Kong parking telemetry and coastal weather curves. |
| `hq_espresso` | 手沖咖啡玻璃壺 | 置於指揮閣東北角吧檯的手沖咖啡壺，晨間微熱蒸氣為規劃行程的一天揭開序幕。 | Espresso Bar Carafe | Warm steam curls from the walnut espresso counter, marking the calm morning ritual before the city wakes. |
| `jp_shishi` | 竹製驚鹿添水 | 湯池畔承接山泉的青竹鹿威，注滿傾瀉敲擊玄武岩的清響，令整個庭園瞬間靜謐。 | Bamboo Shishi-Odoshi | Fed by warm mineral runoff beside the rotenburo, each rhythmic bamboo knock stills the entire courtyard. |
| `jp_omikuji` | 湯屋木製御神籤筒 | 靜置於湯屋榻榻米茶室的六角雪松籤筒，輕搖一籤即可為東北雪國之旅占卜吉運。 | Onsen Omikuji Box | Resting beside the tatami chabudai, this hexagonal cedar shaker draws poetic fortunes for snowy Tohoku travels. |
| `ielts_armillary` | 書塔黃銅渾天儀 | 高踞學術書塔頂層八角燈樓的黃銅渾天儀，日夜緩緩運轉，如燈塔般守護每日詞彙修煉。 | Golden Armillary Sphere | Crowned inside the tower's octagonal lantern, these turning brass rings keep steady rhythm with daily IELTS study. |
| `ielts_telescope` | 書塔天臺黃銅望遠鏡 | 架設於書塔東南觀星露臺的折射式黃銅望遠鏡，能將維港夜色與遠岸星光盡收眼底。 | Library Brass Telescope | Mounted on the southeast travertine parapet, this refractor sweeps from harbor lights up to winter constellations. |
| `otp_gantry` | 高架橋交通燈架 | 橫跨東岸弧形高架橋的懸臂交通燈架，一轉翠綠即放行銀色轎跑，重現香港駕考實景。 | 1TakePass Traffic Gantry | Spanning the curved east viaduct, its emerald signal clears the silver coupe across a miniature Hong Kong road test. |
| `otp_camera` | 復古底片相機腳架 | 立於東岸景觀平臺的雙鏡復古相機與三腳架，專為捕捉天橋跑車與黃昏海面剪影而設。 | Vintage Camera Tripod | Poised on the east ridge overlook, this rangefinder captures golden-hour reflections along the curving flyover. |
| `workout_rower` | 室內水阻划船機 | 設於日光玻璃健身室東翼的精鋼划船機，每一下順暢拉槳皆與外牆六十分鐘計時盤共鳴。 | Workout Rowing Ergometer | Aligned beneath the sawtooth north-light bay, each steady stroke paces the studio's sixty-minute interval rhythm. |
| `workout_guitar` | 海畔木結他架 | 靠立於健身室南面煙燻橡木露臺的原聲木結他，訓練過後輕撥數聲和弦，讓脈搏隨海風平復。 | Acoustic Guitar Stand | Waiting on the sunlit waterfront deck, a warm cedar dreadnought invites unhurried sunset chords after training. |
| `pills_sundial` | 溫室花園黃銅日晷 | 矗立於草本溫室南畔步道的洞石黃銅日晷，隨日光斜影精準標記每日定時服藥與補水節律。 | Apothecary Sundial | Standing beside the reflection pond, its brass gnomon traces quiet daylight reminders for hydration and care. |
| `pills_mortar` | 琉璃草本發光石臼 | 置於溫室中央橡木工作檯的火山岩藥臼，微暖琥珀草本光暈伴隨輕磨節奏，撫慰每日身心。 | Glowing Herb Mortar | Carved from dark basalt at the heart of the conservatory, its warm amber glow honors calm daily wellness rituals. |

---

## 2. Discovery Visual Cue (`CP_Codex_Rings`), Raycasting & Persistence

### 2A. Single-Draw-Call Golden Pulse Ring (`CP_Codex_Rings`)
- **Geometry & Count**: 1 `THREE.InstancedMesh` (`count = 16`, shared `PlaneGeometry(1, 1)`, `frustumCulled = false`, `renderOrder = 11`, `0` DOM nodes).
- **Per-Instance Attributes**:
  - `aAnchorPos (vec3)`: prop `threePos + [0, 0.22, 0]` (static; updated `0` times/frame).
  - `aPhase (float)`: golden-ratio offset `(i * 0.6180339) % 1` so beacons breathe organically.
  - `aVisibility (float)`: `1.0` undiscovered outdoor/visible-indoor; `0.30` subtle architectural glint for closed-roof indoor props (`hq_vinyl`, `hq_monitors`, `hq_espresso`, `jp_omikuji`, `workout_rower` when cutaway is off, raising to `1.0` when cutaway opens); `0.0` once discovered (vertex shader collapses quad to zero -> `0` fragment work). Buffer uploads happen **only** on discovery or cutaway toggle (`0` per-frame GPU uploads).
- **Shader Contract (`THREE.ShaderMaterial`)**:
  - `customProgramCacheKey: () => 'cp-codex-ring-v2'`, `transparent: true`, `depthWrite: false`, `blending: THREE.AdditiveBlending`, `side: THREE.DoubleSide`.
  - Billboarded softly toward camera with slight vertical bob (`0.04m * sin(uTime * 1.8 + phase * 6.283)`); when `uReducedMotion > 0.5`, bob freezes and pulse settles at steady `0.78`.
  - Fragment SDF renders a hairline 2500K molten-gold halo ring (`#FFB969` core -> `#F5D08A` outer shimmer, radius `0.36 -> 0.44` pulsing at `0.55 Hz`) plus a delicate 4-point star center glint (`#include <tonemapping_fragment>` + `#include <colorspace_fragment>`).
  - When `discoveredCount === 16`, set `codexRingsMesh.visible = false` (`0` steady draw calls!).

### 2B. Raycast Priority & Inspection Flow (`poiRaycast.ts` + `worldStore.ts`)
- Register 16 invisible `BoxGeometry(sx, sy, sz)` prop pick proxies on `PICK_LAYER` (`userData.codexId`, `userData.stationIndex`) alongside the 6 landmark proxies.
- **Hit Priority**:
  1. In `focus` mode, cutaway active, or camera distance `< 16m`: prop proxies win over the enclosing landmark proxy.
  2. In far `overview` (`>= 16m`): outdoor coastal/rooftop props (`harbor_skiff`, `star_ferry_bell`, `plaza_compass`, `ielts_armillary`, `ielts_telescope`, `otp_gantry`, `otp_camera`, `workout_guitar`, `pills_sundial`, `jp_shishi`) remain directly clickable with `30px` coarse-pointer touch assist; closed-roof indoor props defer to landmark focus first.
- **On Click (`discoverProp(id)`)**:
  1. If prop requires cutaway, call `store.setCutaway(true)` automatically.
  2. Fly smoothly via `cameraRig.flyToProp(prop.cameraPos, prop.cameraTarget)` (lowering `controls.minDistance` to `2.6` until dismissed).
  3. Trigger `landmarkAnim.triggerProp(id)` + `audioBridge.playSfx(prop.sfxKind)` (plus `'codex_discover'` warm harmonic chime on first-ever find).
  4. Present a compact non-blocking Story Pill (`#codex-story-pill`, `zh-Hant` / `en` title, 1-sentence story, `X / 16` progress counter, close/`Esc` restoring prior pose).

### 2C. Persistence (`localStorage['chillpark_codex_v2']`)
```json
{
  "v": 2,
  "found": ["harbor_skiff", "hq_vinyl"],
  "celebrated": false,
  "updatedAt": 1766252852000
}
```
- **Guardrails**: Wrapped in `try/catch` (Safari Private / quota-safe), deduplicated against the canonical 16-ID `Set`, dirty-checked so top-bar `圖鑑 X/16` (`Codex X/16`) pill updates with `0/s` idle DOM mutations.
- **Reset & QA Hooks**: Two-step inline reset button inside `codexDrawer.ts` (zero nested modals) + `?codex=16` query override in `worldStore.ts` to test `16/16` unlocked state and fireworks replay deterministically in Playwright E2E.

---

## 3. 16/16 Grand Island Fireworks Celebration (`CP_Fireworks` + Audio + Replay)

### 3A. Single-Draw-Call GPU Starburst Shader (`CP_Fireworks`)
- **Pool & Tier Budgets**: 1 `THREE.InstancedMesh` (`PlaneGeometry(1, 1)`, `frustumCulled = false`, `renderOrder = 14`, pre-warmed during boot `compileAsync` so `0ms` hitch at `16/16`).
  - **Desktop Ultra**: `320` sparks (`80` sparks × `4` bursts).
  - **Mobile Eco**: `160` sparks (`40` sparks × `4` bursts, interleaved via `burstIdx = i % 4` so Mobile renders all 4 bursts evenly).
  - **Idle Overhead**: `fireworksMesh.visible = false` when inactive -> **`0` steady draw calls** (`+1` draw call only during the `6.2s` celebration).
- **4 Timed Sequential Bursts Over South Harbor (`y = 10..17m`, total cycle `6.20s`)**:

| Burst | `delaySec` | Palette (Core -> Trail) | Harbor World Origin `[tx, ty, tz]` | Peak `y` / Radius | Audio Pan |
| :---: | :---: | :--- | :--- | :---: | :---: |
| 0 | `0.00s` | **2500K Molten Gold** (`#FFB969` -> `#D97706`) | `[0.0, 13.8, 10.5]` | `15.4m` / `3.8m` | `0.00` |
| 1 | `1.05s` | **Sakura Rose** (`#F9A8D4` -> `#E11D48`) | `[-5.6, 12.2, 8.8]` | `13.9m` / `3.3m` | `-0.45` |
| 2 | `2.05s` | **Jade Emerald** (`#6EE7B7` -> `#059669`) | `[5.8, 11.6, 8.4]` | `13.3m` / `3.3m` | `+0.45` |
| 3 | `3.15s` | **Starlight Silver Finale** (`#F8FAFC` -> `#93C5FD` / `#FDE68A`) | `[0.4, 15.8, 9.2]` | `17.0m` / `4.6m` | `0.00` |

- **Static Per-Instance Attributes (`0` CPU loops during playback)**:
  - `aBurstOrigin (vec3)`: origin from table above.
  - `aVelDir (vec4)`: Fibonacci-sphere + seeded jitter unit vector `(dx, dy, dz)` + `speedMult (0.55..1.15)`.
  - `aBurstMeta (vec4)`: `(burstIndex, delaySec, sparkScale, seed)`.
- **Uniforms & Shader Rules**:
  - `customProgramCacheKey: () => 'cp-fireworks-v2'`, `blending: THREE.AdditiveBlending`, `depthWrite: false`, `transparent: true`, `side: THREE.DoubleSide`.
  - Uniforms: `uFireworkElapsed (float)` (set `-1.0` when idle, advances `0..6.20` on trigger), `uReducedMotion (float)`.
  - **Vertex Physics**: For `age = uFireworkElapsed - delaySec`:
    - `age in [-0.50, 0.0)` and `seed < 0.03`: single rising golden comet tracer per burst ascending from harbor `y = 1.6m` -> `aBurstOrigin.y`; all other sparks collapse to `0`.
    - `age in [0.0, 2.85]`: air-drag radial expansion `r(t) = v0 * (1.0 - exp(-2.4 * t)) / 2.4`, willow gravity droop `y -= 1.08 * t * t`, velocity-aligned streak stretch (`1.0 -> 3.6×` along screen-projected velocity). Under `uReducedMotion > 0.5`, renders a calm expanding starlight constellation bloom without rapid flicker.
  - **Fragment Shading**: Hot incandescent Gaussian core + silky additive halo + tail-end `14 Hz` willow glitter shimmer (`age > 1.2s`), finishing with `#include <tonemapping_fragment>` & `#include <colorspace_fragment>` for clean `AgXToneMapping` glow without harsh white clipping.

### 3B. Procedural Audio Celebration (`islandAudioEngine.ts` + `audioBridge.ts`)
- Extend `MicroSfxKind` with `'codex_discover'`, `'fireworks_finale'`, and the 16 concise prop cue IDs in Section 1A (all lightweight Web Audio synths reusing the existing pre-allocated `whiteBuf` / `pinkBuf` buffers and routing through `sfxBus -> DynamicsCompressor (-14dB, 4:1)` -> `0` clipping).
- **`'fireworks_finale'` Timeline** (scheduled sample-accurately on `ctx.currentTime` at `t = 0.00, 1.05, 2.05, 3.15s` matching bursts `0..3`, stereo-panned to table above):
  1. **Launch Whistle (`t - 0.35s`)**: narrow bandpass pink-noise sweep `480 Hz -> 1650 Hz` (`Q = 5.5`, gain `0.04`).
  2. **Aerial Burst Thump (`t`)**: warm sine sub-drop `135 Hz -> 36 Hz` (`0.26s`) layered with low-passed pink-noise air bloom (`600 Hz -> 180 Hz`, `0.55s`).
  3. **Harbor Sparkler Crackle (`t + 0.18..1.35s`)**: 10 staggered micro-bursts of high-passed white noise (`2.8–6.2 kHz`, `12ms` exponential decay, soft `0.03` peak).
  4. **Finale Ceremonial Chime (`t = 3.15s`)**: shimmering D-major pentatonic bell chord (`587.33 / 739.99 / 880.0 / 1174.66 Hz`, `2.6s` decay) crowning the Starlight Silver burst.

### 3C. Auto-Trigger & Replay UX inside Codex Drawer (`codexDrawer.ts`)
- **Auto-Trigger at `16 / 16`**: When `discoverProp(id)` increments count `15 -> 16` (`celebrated === false`), mark `celebrated = true` in `localStorage['chillpark_codex_v2']`, wait `450ms` after the 16th prop click, smoothly glide camera to Harbor Sky Overview (`cameraPos: [22.8, 10.6, 23.6]`, `cameraTarget: [0.0, 5.4, 2.2]` so both the glowing island and `y = 10..17m` bursts frame cleanly on Desktop & Mobile), trigger `particles.triggerFireworks()`, play `'fireworks_finale'`, and display a celebratory banner:
  - `zh`: `全島圖鑑 16 / 16 圓滿達成 — 海港煙花慶典展開`
  - `en`: `Island Codex 16 / 16 Complete — Harbor Fireworks Celebration`
- **On-Demand Replay Button**: Inside the lazy-loaded `codexDrawer.ts` header/footer, once `found.length === 16`, reveal a single obsidian-amber button (`>= 44px` touch target, `0` mobile `backdrop-filter`):
  - `zh`: `重溫海港慶典煙花` / `en`: `Replay Harbor Fireworks`
  - Clicking dismisses the drawer cleanly, frames Harbor Sky Overview, and replays the full `6.2s` GPU starburst + procedural audio finale (debounced while already firing).
