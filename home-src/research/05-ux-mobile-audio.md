# 05 — Mobile-Native 3D UX, Camera Feel, HUD & Procedural Web Audio Spec

Target: **ChillPark 3D Personal HQ Island** (`home-src/` → `home/`, Three.js `0.187.0`, Vite `8.4.1`).
Verification matrix: Desktop `1440×900`, iPhone `375×812`, iPhone Pro Max `430×932`, Mobile Landscape `812×375`.

---

## 1. Interaction State Machine & 7-Station Coexistence

### 1.1 Finite States & Transitions
| State | Active Input Owners | Camera Behavior | UI Overlay |
| :--- | :--- | :--- | :--- |
| `BOOT` | None (`pointer-events: none`) | Static initial hero pose behind `#lcp-preloader` | Inline SVG preloader (`< 3 KB`) |
| `OVERVIEW` | `OrbitControls` (orbit + pinch/wheel zoom) + Rail + Raycast | Free damped orbit (`station = 0`, `preFocusPose = null`) | Top Bar + Rail/Thumb Dock + Atmosphere Pill |
| `RAIL_SCRUB` | Rail click/wheel/swipe + `1–7`/`↑↓` keys | Critically damped fly to station `0..6` framing | Active station pill highlighted; card stays closed for `0` |
| `FLYING` | Any canvas drag/pinch cancels in `0ms` → `OVERVIEW` | Smooth 2nd-order spring to target landmark pose | Subtle camera-in-flight state; previous card dismissed |
| `LANDMARK_FOCUS` | `OrbitControls` (constrained local orbit) + `Esc` / backdrop / swipe-down | Close-up framing + landmark dynamic mechanic triggered | Desktop right Portal Card / Mobile Bottom Sheet |

- **Tap vs Drag Discriminator**: On canvas `pointerdown`, record `(x0, y0, t0, pointerId)`. Only run landmark picking on `pointerup` when `hypot(dx, dy) < 8px`, `dt < 350ms`, and `activePointers === 1`. Prevents accidental opens while orbiting or pinching.
- **Restore Pose (`Esc` / `0` / Backdrop / Swipe-down)**: Before entering `LANDMARK_FOCUS` from `OVERVIEW`, snapshot `preFocusPose = { pos, target }`. Closing restores `preFocusPose` (or default `overview` pose if opened from rail) via `FLYING` (`0ms` cut under `prefers-reduced-motion: reduce`).
- **Two-Stage Picking & 30px Touch Hit-Assist**:
  1. Broadphase `THREE.Box3` screen/ray check → `Raycaster` on Layer `1` (`pickProxies`, `recursive: false`, zero hover raycasting during orbit drag; `20Hz` throttled hover cursor only under `@media (hover: hover) and (pointer: fine)`).
  2. Coarse-touch fallback (`e.pointerType !== 'mouse'`): if exact raycast misses, project the 6 landmark anchor positions to CSS pixels (`ndc.z ∈ [-1, 1]`) and select the nearest anchor within **`<= 30px`** Euclidean distance.

### 1.2 OrbitControls + 7-Station Rail Coexistence (Zero Scroll Trap)
Keep `#app-shell` fixed at `height: 100dvh; overflow: hidden` so the document itself never scrolls against WebGL:
- **Canvas Surface**: `touch-action: none`. `OrbitControls` owns 1-finger orbit, 2-finger pinch-zoom, and mouse drag/wheel zoom (`enablePan = false`).
- **Trackpad Pinch Guard**: On macOS Safari/Chrome, trackpad pinch fires `wheel` with `e.ctrlKey === true`. Never bind chapter stepping to `e.ctrlKey` wheel events; let `OrbitControls` zoom handle them cleanly (`e.preventDefault()` on canvas).
- **Desktop Chapter Rail**: Fixed left column (`208px`, `pointer-events: auto`, `overscroll-behavior: contain`). Rail `wheel` events call `e.stopPropagation()` and feed a hysteresis accumulator (`|accY| >= 90px` + `380ms` momentum lockout) so trackpad inertia steps **strictly 1 station per flick** without zooming the canvas.
- **Mobile Chapter Rail**: Native horizontal chip strip inside the bottom Thumb Dock (`overflow-x: auto; scroll-snap-type: x mandatory; touch-action: pan-x; scrollbar-width: none`). Native browser momentum handles rail swiping while the canvas above retains 100% clean orbit + pinch-zoom.
- **Keyboard**: `1`–`7` jump to stations `0..6`, `ArrowUp`/`ArrowDown` step rail, `Escape` closes portal & restores pose, `M` toggles audio.

---

## 2. Camera Damping, Spring Math & Adaptive Framing

Use Three.js `0.187` `THREE.Timer` (`timer.connect(document)`, `dt = Math.min(timer.getDelta(), 0.05)`) — never deprecated `THREE.Clock`.

### 2.1 OrbitControls Calibration & Critically Damped Fly Spring
- `enableDamping = true`, `dampingFactor = 0.065`, `rotateSpeed = 0.72` (coarse touch `0.62`), `zoomSpeed = 0.85`, `enablePan = false`.
- Constraints: `minPolarAngle = 0.28` (`16°`), `maxPolarAngle = 1.38` (`79°`, never clips ocean plane), `minDistance = 6.5`, `maxDistance = 42`. Always call `controls.update(dt)` for refresh-rate-independent damping.
- **Critically Damped 2nd-Order Spring (`FLYING`)** for both `camera.position` and `controls.target` (C1 continuous velocity, zero overshoot, `smoothTime = 0.30s`, `ω = 2 / smoothTime ≈ 6.67 rad/s`):
  ```ts
  // Analytic SmoothDamp step (zero allocation, pre-allocated scratch Vector3s)
  const x = omega * dt;
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  // change = curr - goal; temp = (vel + omega * change) * dt
  // vel = (vel - omega * temp) * exp; next = goal + (change + temp) * exp
  ```
  Snap & transition `FLYING → targetState` when `posErr < 0.015m && targetErr < 0.01m`. Any `controls` `start` event zeros velocity and switches to `OVERVIEW` immediately (`0ms`).

### 2.2 Responsive FOV & Optical Centering
- **Desktop (`aspect >= 1.2`)**: `fov = 34°` (telephoto architectural miniature compression, minimal distortion).
- **Mobile Portrait (`aspect < 0.85`, e.g. `375×812`)**: Preserve horizontal framing via `vFov = clamp(2 * atan(tan(degToRad(52) / 2) / aspect), 36°, 52°)`. Apply vertical optical bias `targetOffsetY = -1.1m` (overview) / `-0.7m` (focus) so the island sits in the clear upper `65%` above the Thumb Dock / Bottom Sheet.
- **Mobile Landscape (`max-height: 450px`)**: `fov = 36°`, `targetOffsetX = +0.9m` when right drawer opens so focused landmark shifts clear of the drawer.
- **Idle 30fps Thermal Throttle**: After `2.5s` with no input or active fly spring, pace `renderer.render()` to `30fps` (`33.3ms` accumulator) with **`0ms` instant 60fps wake** on any pointer/wheel/touch/key/station event.

---

## 3. Mobile-Native HUD Geometry, CSS Tokens & Compositor Budget

### 3.1 Platform Head & Instant-LCP Preloader (`index.html`)
```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
<meta id="meta-theme-color" name="theme-color" content="#0c1118" />
<meta name="color-scheme" content="dark" />
```
- **Never** set `user-scalable=no` or `maximum-scale=1` (WCAG accessibility hard rule).
- Update `#meta-theme-color` via dirty-check when diurnal bucket changes (`#0c1118` night / `#1b2636` dusk-dawn / `#8fa8be` day).
- **Instant-LCP Preloader**: Inline `#lcp-preloader` + minimal architectural island wireframe `<svg>` + inline critical `<style>` inside `index.html` (`< 3 KB`, `0` external blocking fonts/images → `< 250ms` LCP). Fade out via GPU-only `opacity` transition (`260ms ease-out`) only after GLB load + `renderer.compileAsync()` finishes, then `display: none`.

### 3.2 iOS Safari Compositor Budget (Zero Blur Storms)
- **Mobile (`(max-width: 767px), (pointer: coarse)`)**: **`0` active `backdrop-filter: blur()`** over the live WebGL canvas! Replace frosted glass with layered translucent obsidian-slate gradients + crisp `1px` specular warm-edge borders (`--hud-bg-mobile`, `--hud-border`) to eliminate Core Animation offscreen blur texture copies.
- **Desktop (`@media (min-width: 768px) and (pointer: fine)`)**: Cap `backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px)` to `<= 3` compact HUD surfaces, each isolated with `contain: layout style paint; isolation: isolate;`.
- **Canvas Resize Debounce**: Wrap canvas sizing in a `ResizeObserver` gated by `|dw| > 2 || |dh| > 2` and `120ms` trailing debounce so iOS Safari URL-bar collapse never triggers frame-by-frame WebGL framebuffer reallocation.

### 3.3 Core CSS Tokens & Native Touch Rules
```css
:root {
  --hud-bg-desktop: rgba(12, 16, 22, 0.72);
  --hud-bg-mobile: linear-gradient(180deg, rgba(14, 18, 25, 0.90), rgba(9, 12, 17, 0.95));
  --hud-border: rgba(244, 228, 200, 0.14);
  --hud-ink: #f4efe6;          /* primary text, >= 12:1 contrast */
  --hud-muted: #a7b0bc;        /* secondary labels, >= 6.5:1 contrast */
  --hud-accent: #e8b878;       /* 2500K warm architectural amber */
  --hud-radius-pill: 999px;
  --hud-radius-card: 18px;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
}
html { -webkit-tap-highlight-color: transparent; -webkit-text-size-adjust: 100%; overscroll-behavior: none; }
#app-shell { position: fixed; inset: 0; width: 100%; height: 100dvh; overflow: hidden; }
button, a, [role="button"] { touch-action: manipulation; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
button:active, .chip:active { transform: scale(0.97); transition: transform 100ms var(--ease-out); }
@media (hover: hover) and (pointer: fine) { /* 100% of :hover rules strictly gated here */ }
```

### 3.4 Viewport Layout Geometry (`0px` Horizontal Overflow)
| Surface | Desktop `1440×900` | Mobile Portrait `375×812` / `430×932` | Mobile Landscape `812×375` |
| :--- | :--- | :--- | :--- |
| **Top Bar** | Single row `48px`, floating pills (`16px` inset) | Single row `44px` + `env(safe-area-inset-top)` | Ultra-slim `38px`, `safe-area-inset-left/right` |
| **Chapter Rail** | Left vertical rail (`208px`), 7 items (`40px` rows) | Bottom Thumb Dock Row 2: horizontal snap strip (`44px` chips) | Single `48px` bottom snap rail |
| **Atmosphere** | Bottom-center pill (Season + Time slider) | Thumb Dock Row 1: compact 4-season + Day/Night chips (`<= 104px` total dock height + `safe-area-inset-bottom`) | Inline toggle icon → compact popover |
| **Portal Card** | Right floating card (`340px` wide, `translate3d`) | **Swipe-Down Bottom Sheet** (`max-height: min(56dvh, 420px)`) | Right slide-over drawer (`300px` wide) |

### 3.5 60fps Swipe-Down Bottom Sheet Physics
- Mount `.mobile-sheet-backdrop` (tap dismisses) + `.portal-sheet` translated purely with `transform: translate3d(0, var(--dy, 0px), 0)`.
- Drag handle `.sheet-drag-handle` (`height: 28px`, `touch-action: none`) captures pointer via `setPointerCapture`. Inner body uses `overflow-y: auto; overscroll-behavior: contain;`.
- During drag: `dy < 0` applies rubber-band damping (`dy * 0.22`); `dy >= 0` tracks 1:1. On `pointerup`: dismiss if `dy > 64px` OR vertical velocity `vy > 0.45 px/ms`; else spring back (`transform 220ms var(--ease-out)`). Minimum touch targets `>= 44×44px` (`48px` primary portal button) under `@media (pointer: coarse)`.

---

## 4. Zero-Thrash Dirty-Check DOM Pattern (`0/s` Idle Mutations)

Pre-mount all static DOM nodes once at boot (7 rail buttons, 4 season chips, 1 portal card slot, weather badge). Never run `innerHTML` updates after init and never write DOM inside `requestAnimationFrame` without a scalar dirty check:

```ts
interface HudSnapshot {
  station: number; mode: 'overview' | 'focus'; lang: 'zh-Hant' | 'en';
  seasonIdx: number; timeBucket: number; weatherLabel: string;
  audioState: 'idle' | 'on' | 'muted' | 'interrupted'; quality: 'eco' | 'ultra';
  themeColor: string;
}
// In syncHud(state): compare each field against prevSnapshot; mutate ONLY changed nodes.
```
- Quantize continuous floats before snapshot comparison (`timeBucket = Math.round(uTimePhase * 100)`).
- Verification gate: `MutationObserver({ subtree: true, childList: true, attributes: true, characterData: true })` over `2000ms` idle and `2000ms` card-open must record **`0` mutations/sec**.

---

## 5. Open-Meteo HK Weather Sync (`22.3193, 114.1694`)

- **Endpoint**: `https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,weather_code,wind_speed_10m,precipitation,is_day&timezone=Asia%2FHong_Kong`
- **Response Contract**:
  ```ts
  interface OpenMeteoCurrent {
    time: string; interval: number; temperature_2m: number;
    weather_code: number; wind_speed_10m: number; precipitation: number; is_day: 0 | 1;
  }
  interface WeatherCacheEntry { fetchedAt: number; current: OpenMeteoCurrent; }
  ```
- **Caching & Non-Blocking Lifecycle**: Fire asynchronously *after* first WebGL frame with `AbortController` (`3500ms` timeout). Persist to `localStorage['chillpark_hk_weather_v1']` with **`15 min` TTL (`900_000ms`, matching Open-Meteo's `interval: 900`)**. Stale-while-revalidate up to `2h` old.
- **WMO Code → Scene & Audio Mapping**:
  - `0–1` Clear (`晴` / `Clear`): `rain=0, mist=0` | `2–3` Cloudy (`多雲` / `Cloudy`): `rain=0, mist=0.18`
  - `45, 48` Fog (`薄霧` / `Mist`): `rain=0, mist=0.55` | `51–55` Drizzle (`微雨` / `Drizzle`): `rain=0.35, mist=0.35`
  - `61–65, 80–82` Rain (`降雨` / `Rain`): `rain=0.75, mist=0.45` | `95–99` Storm (`雷雨` / `Storm`): `rain=1.0, mist=0.6`
  - `wind_speed_10m` normalized `clamp(speed / 35, 0.1, 1.0)` drives foliage wind uniform & coastal breeze gain.
- **Offline / Error Fallback**: Never throw or log console errors. Fall back to stale cache → else deterministic `Asia/Hong_Kong` local clock (`Intl.DateTimeFormat(..., { timeZone: 'Asia/Hong_Kong', hour: '2-digit', minute: '2-digit', hour12: false })`) setting `uTimePhase` cleanly and displaying `香港實時` / `HK Live`.

---

## 6. 100% Lazy Procedural Web Audio Graph & iOS Recovery

### 6.1 Synchronous iOS Unlock Bridge (`src/audio/audioBridge.ts`, `< 1.2 KB` in main chunk)
`src/audio/islandAudioEngine.ts` is **100% excluded from initial bundle** (`0 B` downloaded until user taps Audio toggle). Because `await import()` breaks Safari's synchronous user-activation call stack:
1. Inside the button's direct `click` handler (**before any `await`**):
   - Create `ctx = new (window.AudioContext || webkitAudioContext)()`.
   - If `'audioSession' in navigator`, set `(navigator as any).audioSession.type = 'ambient'` (respects iOS mute switch, mixes gently).
   - Call `ctx.resume()` synchronously + play a 1-sample silent `AudioBufferSourceNode` to unlock WebKit audio hardware immediately.
2. Only then `const mod = await import('./islandAudioEngine')` and call `mod.mountIslandAudio(ctx, initialState)`.
3. **Interruption & Background Recovery**:
   - Bind `ctx.addEventListener('statechange')`, `navigator.audioSession?.addEventListener('statechange')`, `document.addEventListener('visibilitychange')`, and `window.addEventListener('pageshow')`.
   - On `document.hidden`: ramp `masterGain` to `0.0001` over `180ms`, then `ctx.suspend()` after `220ms` (`0%` background CPU/battery).
   - On foreground return or `audioSession.state === 'active'` (if user wants audio ON): call `ctx.resume()` and fade in (`200ms`). If iOS keeps `ctx.state === 'interrupted' | 'suspended'` post-phone-call, arm a one-shot `{ capture: true, once: true }` `pointerdown` listener on `window` to silently resume on next tap, while HUD shows paused state.

### 6.2 Procedural Audio Graph (Zero `.mp3`/`.wav` Files)
Share two pre-generated 4-second looping `AudioBuffer`s (stereo white noise + Paul Kellet stereo pink noise) feeding a master safety strip: `MixBus → DynamicsCompressorNode (threshold -14dB, ratio 4) → MasterGain → ctx.destination`. Modulate all gains/cutoffs with `setTargetAtTime(val, now, 0.35)` (zero zipper clicks):

| Layer | Synthesis Topology | Dynamic Modulation Input |
| :--- | :--- | :--- |
| **Ocean Waves** | Stereo pink noise → dual `LPF` (`Q=0.8`, `180–640Hz`) modulated by 2 async sine LFOs (`0.085Hz`, `0.127Hz`) + swell `GainNode` | Always soft bed (`0.22`), boosts slightly in `OVERVIEW` |
| **Coastal Breeze** | White noise → `BPF` (`320–850Hz`, `Q=2.6`) + slow gust LFO (`0.17Hz`) | Scaled by Open-Meteo `wind_speed_10m` & season |
| **Rain** | Pink noise → `HPF 880Hz` → `LPF 6200Hz` + droplet `BPF 2400Hz (Q=3.5)` | Gated to `0.0` when `rainWeight < 0.02` |
| **Onsen Trickle** | White noise → dual narrow `BPF` (`1150Hz Q=6`, `2300Hz Q=7`) + random `90–220ms` micro-envelope scheduler | Boosts when focused on `/jp/` Onsen Pavilion |
| **Night Crickets & Chimes** | High AM sine chirps (`4.3–4.7kHz`, 3-pulse bursts) + sparse pentatonic modal chimes (`D5/E5/G5/A5/B5/D6` + `2.76×` partial, `2.2s` decay, auto-disconnect `onended`) | Active only when `nightWeight > 0.35` & `rainWeight < 0.4` |
| **Tactile Micro-SFX** | One-shot auto-GC synths: Tap (`4ms` HPF `2.2kHz` click + `185→55Hz` `26ms` sine), Rail step (wood marimba `520Hz`/`1040Hz` `60ms`), Fly whoosh (`BPF` sweep `260ms`), Dismiss (`250→135Hz` `45ms`) | Triggered synchronously on UI/landmark interactions |

---

## 7. Bilingual Copy Contract (`zh-Hant` HK + `en`, Zero Simplified Chinese)

| Station ID | Route | `zh-Hant` (香港繁體) | `en` | Portal CTA (`zh-Hant` / `en`) |
| :--- | :--- | :--- | :--- | :--- |
| `0: overview` | — | 全島總覽 | Island Overview | — |
| `1: hq` | `/` | 主亭總部 | ChillPark HQ | 前往主頁 / Open HQ |
| `2: jp` | `/jp/` | 仙台藏王溫泉館 | Sendai & Zao Onsen | 打開行程指南 / Open Trip Guide |
| `3: ielts8` | `/ielts8/` | IELTS 8 藏書塔 | Archival Library | 開始備考溫習 / Open IELTS 8 |
| `4: 1takepass` | `/1takepass/` | 筆試天橋亭 | Driving Overpass | 進入模擬筆試 / Open 1TakePass |
| `5: workout` | `/workout/` | 陽光體能館 | Athletic Pavilion | 查看訓練記錄 / Open Workout |
| `6: pillsreminder` | `/pillsreminder/` | 草本藥房溫室 | Botanical Apothecary | 開啟服藥提醒 / Open Reminders |

- Core HUD labels: `春 / 夏 / 秋 / 冬` (`Spring / Summer / Autumn / Winter`), `音效開 / 靜音` (`Sound On / Muted`), `流暢 / 精細` (`Eco / Ultra`), `返回總覽` (`Back to Overview`), `實時天氣` (`Live Weather`). Enforce strict Hong Kong Traditional Chinese copy (`zh-Hant`, zero Simplified Chinese characters) across every label, aria-label, and toast.

---

## 8. Accessibility, Reduced Motion & Ship Verification Gates

- **Focus & Keyboard**: Portal Card / Bottom Sheet traps focus cleanly when open (`aria-modal="false"` for non-blocking 3D inspection, `role="region"` + `aria-live="polite"` for station announcements) and restores focus to the triggering rail button on `Esc` dismiss. Visible `:focus-visible` `2px solid var(--hud-accent)` outline on all controls.
- **`prefers-reduced-motion: reduce`**: Bypass `FLYING` spring (instant pose cut), freeze idle camera drift, set sheet transitions to instant opacity, and disable ambient particle jitter.
- **Automated Playwright Gates (`1440×900`, `375×812`, `430×932`, `812×375`)**:
  1. `0` console errors, `0` uncaught page errors, `0` HTTP 404s, `0px` horizontal overflow (`scrollWidth <= innerWidth`).
  2. `0/s` DOM mutations over `2000ms` idle and `2000ms` card-open.
  3. `0` active `backdrop-filter` layers on Mobile viewports (`getComputedStyle`), `0` unguarded `:hover` rules in built CSS.
  4. Audio chunk `islandAudioEngine*.js` has `0` network requests before tapping Audio toggle; tapping toggle synchronously creates/unlocks `AudioContext` and loads the lazy chunk cleanly.
  5. Swipe-down (`dy > 64px`), backdrop tap, and `Esc` all dismiss Portal Card/Sheet and restore prior camera pose.
