# V2 Spec 04 — Landmark Micro-Apps, 36s Cinema Tour & 2x Postcard Snapshot

> Scope: Embedded Portal Card micro-interactions (`src/data/microAppData.ts`, `src/ui/microWidgets.ts`), closed `36s` Cinema Tour (`src/controls/cameraRig.ts`), and HUD-free 2x Postcard exporter (`src/scene/postcard.ts`).
> Constraints: **0 B cold load** (all chunks lazy-imported on first open/click), pure HK Traditional Chinese (`zh-Hant`) + English (`en`), **0 Simplified Chinese**, **0 Japanese kana**, **0 emojis**, `0` mobile `backdrop-filter`, `0` unguarded `:hover`, `>= 40px` touch targets (`44px` coarse), `0/s` idle DOM mutations.

---

## 1. Lazy Architecture & Portal Sheet Integration

- **Mount slot**: Insert `<div class="portal-micro" data-portal-micro></div>` inside `.portal-body` (`src/ui/portalSheet.ts`) strictly between `.portal-summary` and `.portal-actions` (`margin: 0; padding: 12px; border-radius: var(--hud-radius-chip); border: 1px solid var(--hud-border); background: var(--hud-surface-subtle)`). Zero modal popups; mobile `.portal-sheet` keeps `max-height: min(74dvh, 540px)` with `.portal-body { overflow-y: auto; overscroll-behavior: contain; }` so swipe-down dismissal stays smooth.
- **Lazy loading (`0 B` cold)**: `portalSheet.ts` triggers `import('./microWidgets')` (which statically imports `../data/microAppData`) ONLY when `nextOpen === true` for the first time; cache the resolved promise. While loading (~15ms), `.portal-micro` stays `min-height: 88px` with zero layout jump.
- **Lifecycle & Zero-Thrash**: Closing the sheet (`landmarkId === null`) or switching landmarks calls `microWidgets.deactivate()` to stop any active `workout`/`pillsreminder` interval timers immediately (**0/s idle DOM mutations**). Update `onSheetKeyDown` Tab trap in `portalSheet.ts` to query `sheet.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]')` dynamically so embedded controls stay 100% keyboard-accessible.
- **AudioBridge V2 Extensions (`src/audio/audioBridge.ts` & `islandAudioEngine.ts`)**:
  - Extend `MicroSfxKind`: `'tap' | 'rail' | 'fly' | 'dismiss' | 'mechanic' | 'omikuji' | 'page' | 'correct' | 'wrong' | 'chime_done' | 'glass_chime' | 'shutter'`.
  - Add `setVinylMood(mood: VinylMood | null): Promise<void>` on `AudioBridge` (if audio is `'idle'` or `'muted'`, synchronously calls `unlockSync(ctx)` inside the click handler before awaiting lazy `islandAudioEngine` mount so iOS Safari unlocks reliably).

---

## 2. All 6 Embedded Landmark Micro-Interactions

### 2.1 `/` ChillPark HQ — 黑膠氛圍電台 (`3-Mood Vinyl Selector`)
- **UI**: 3-column pill segmented row (`.micro-pills-3`, `min-height: 44px` coarse):
  - `hearth`: `爐火暖室` / `Hearth` · `rain`: `海港微雨` / `Harbor Rain` · `lofi`: `午夜 Lo-Fi` / `Midnight`
  - Clicking an active pill stops playback (`null`); subtle 3-bar CSS equalizer indicator (`animation: none` under `prefers-reduced-motion`).
- **3D & Audio Hook**:
  - `landmarkAnimator.setVinylMood(mood)`: spins `Pivot_HQ_Vinyl` smoothly on Y-axis at `33.3 RPM` (`3.49 rad/s`, ramp `tau = 0.25s`), decelerating to `0` when stopped.
  - `islandAudioEngine.setVinylMood(mood)` (routed to `mixBus` via `vinylGain`, `0.18` target, `0.45s` crossfade):
    - `hearth`: Warm Cmaj9 -> Am9 electric-piano sine+triangle pad (`261.6/329.6/392/493.9 Hz`, LPF `920 Hz`) + soft vinyl dust crackle impulses (`1.8/s`).
    - `rain`: Mellow Fmaj7 -> Em7 Rhodes chord loop + dedicated gentle harbor rain bed (`+0.12` BPF `2100 Hz`, independent of live weather).
    - `lofi`: `74 BPM` subtle sub-kick (`58 Hz -> 36 Hz`, `90ms`) + muffled Dm9 -> G13 -> Cmaj9 lo-fi chord pulse (`LPF 780 Hz`) + warm dust floor.

### 2.2 `/jp/` 仙台・藏王湯屋 — 京都御神籤 (`Omikuji Fortune Draw`)
- **UI**: Compact ticket header + 1-tap `搖籤祈福` / `Draw Fortune` button (`min-height: 44px`). Clicking triggers a `480ms` tactile horizontal micro-shake (`@keyframes micro-shake`, skipped if `reducedMotion`), then reveals rank seal (`大吉 / 中吉 / 小吉 / 吉` + `Great / Mid / Small / Blessing`) and a 1-sentence HK Traditional Chinese / English Tohoku winter blessing.
- **Curated Data (`OMIKUJI_POOL`, 12 entries in `microAppData.ts`)** — authentic `/jp/` themes (`藏王樹冰`, `銀山溫泉`, `松島海灣`, `仙台牛舌`, `檜木露天湯`, `毛豆奶昔`; **0 kana**):
  - `大吉`: `藏王雪晴見樹冰，露天檜木湯暖身心，今程事事順遂。` / `Clear skies over Zao frost trees and warm cedar waters — every turn favors you.`
  - `中吉`: `松島暮色配烤牡蠣，慢步海灣自得其樂，宜放緩腳步。` / `Matsushima dusk with grilled oysters; unhurried steps bring quiet joy.`
  - `小吉`: `銀山藍調燈火漸亮，細嚐一碗熱牛舌，小確幸近在咫尺。` / `Ginzan twilight lanterns glow over warm beef tongue — small comforts await.`
  - `吉`: `仙台朝市香氣撲鼻，配一杯毛豆奶昔，輕裝上路最寫意。` / `Morning market warmth and a sweet edamame shake — travel light and calm.`
- **3D & Audio Hook**: `audioBridge.playSfx('omikuji')` (4 staggered bamboo clicks BPF `1450–2100 Hz` over `360ms` + soft `528 Hz` bell partial) + `landmarkAnimator.pulseOnsenLantern()` (swells Onsen `Emissive_Warm` intensity `+0.65` over `3.2s` + tips `Pivot_JP_ShishiOdoshi`).

### 2.3 `/ielts8/` 學術書塔 — IELTS 8 每日金詞 (`Band-8 Word Folio`)
- **UI**: Archival card showing headword + `pos` + `Band 8.0` pill, monospace IPA, concise HK Traditional Chinese explanation, 1-line Band-8 academic example sentence, and 1-tap `換一詞` / `Next Word` button (non-repeating Fisher-Yates shuffle).
- **Curated Data (`IELTS_WORDS`, 16 entries sourced directly from `ielts8-src/src/data/vocabBatchA.ts`)**:
  - `expedite` (`/ˈek.spə.daɪt/`, `verb`, `8.0`) — `加快辦理、加速推進（程序、審批或交付）` — *"Streamlining municipal planning permits would expedite the construction of affordable modular housing."*
  - `perpetuate` (`/pəˈpetʃ.u.eɪt/`, `verb`, `8.0`) — `使（不良現象、偏見或循環）長期延續` — *"Unpaid internships often perpetuate class barriers by favouring graduates with family financial support."*
  - `reconcile` (`/ˈrek.ən.saɪl/`, `verb`, `8.0`) — `調和、兼顧（看似衝突的目標或分歧）` — *"Coastal planners must reconcile booming tourism revenues with fragile marine habitat protection."*
  - `substantiate` (`/səbˈstæn.ʃi.eɪt/`, `verb`, `8.0`) — `用實證支持、證實（論點或說法）` — *"Long-term clinical trials are required to substantiate claims that wearable trackers improve sleep quality."*
  - Plus 12 more verbatim Band 8.0 words (`corroborate`, `warrant`, `preclude`, `circumvent`, `ubiquitous`, `mitigate`, `exacerbate`, `undermine`, `alleviate`, `curb`, `bolster`, `scrutinise`).
- **3D & Audio Hook**: `audioBridge.playSfx('page')` (soft filtered noise paper flick `35ms`, HPF `2400 Hz`) + `landmarkAnimator.nudgeArmillary(+0.78)`.

### 2.4 `/1takepass/` 都市駕考天橋館 — 1A 筆試一題快答 (`1-Tap 1A Flash Quiz`)
- **UI**: 1 compact prompt + 3 full-width `A / B / C` option buttons (`min-height: 40px`, `44px` coarse). Selecting an option locks buttons, highlights correct (`--hud-signal` border) or wrong (`#f87171` border), reveals a single calm 1-line `memoryHook` strip, and shows `下一題` / `Next Question` button.
- **Curated Data (`QUIZ_1A_POOL`, 12 authentic HK 1A questions from `1takepass/questions.js`)**:
  - `q01`: 駕駛考試視力標準須清楚讀出相距多遠車牌？ (`A: 18 米` / `B: 23 米` / `C: 30 米` · Ans `B` · Hook: `視力 23 米 ≈ 兩架雙層巴士。`)
  - `q02`: 每 100 毫升呼氣／血液／尿液酒精法定上限？ (`A: 22 微克／50 毫克／67 毫克` · Ans `A` · Hook: `呼血尿由細到大：22 -> 50 -> 67。`)
  - `q03`: 自動波私家車離車前必須做甚麼？ (`B: 關掉引擎、入 P 波並拉緊停泊制動器` · Ans `B` · Hook: `自動波離車三寶：熄匙 ＋ 入 P 波 ＋ 拉手掣。`)
  - `q04`: 私家車輪胎胎紋最低深度與覆蓋寬度？ (`A: 深 1 毫米，蓋過四分三寬度` · Ans `A` · Hook: `胎紋「1mm ＋ 3/4」。`)
  - `q131` (2025新例): 8 歲以下且身高未達 1.35 米兒童乘私家車前後座均須用認可兒童束縛設備，責任在司機。
  - `q133` (2026新例): 司機前方最多放 2 部流動電訊裝置，每部屏幕對角上限 19 厘米且不阻視線。
  - Plus 6 more staples (`q05` 倒車免戴安全帶, `q06` 孕婦安全帶戴法, 兩秒距程, 雙白線規則, 迴旋處讓車, P 牌 70km/h 上限), each with concise `en` mirror copy.
- **3D & Audio Hook**: Correct -> `triggerLandmarkMechanic('1takepass')` (turns `Pivot_1TP_SignalGantry` emerald `#34D399` + runs `Pivot_1TP_Car` across viaduct!) + `playSfx('correct')` (`587 Hz -> 880 Hz` clean chime); Wrong -> `playSfx('wrong')` (`196 Hz -> 164 Hz` soft muted detent).

### 2.5 `/workout/` 日光玻璃健身室 — 60 秒伸展呼吸脈衝 (`60s Desk-Stretch Pulse`)
- **UI**: Tabular countdown (`60s` -> `00s`, `.tnum`), active 20s phase cue (`0–20s 頸肩舒展 / Neck & Shoulder`, `20–40s 胸椎開展 / Thoracic Open`, `40–60s 腕背延展 / Wrist & Spine`), thin 3px composite progress bar (`transform: scaleX(p)`), and 1-tap `開始 60 秒` / `Start 60s` ⇄ `停止` / `Stop` button.
- **3D & Audio Hook**: Driven by `requestAnimationFrame` ONLY while active (`0/s` mutations when stopped); syncs `landmarkAnimator.setWorkoutDialProgress(elapsed / 60)` so `Pivot_Workout_Dial` sweeps smoothly `0 -> -2π` in real time (`6°/s`) while holding `Pivot_Workout_Skylight` open (`+0.32 rad`). At `00s`, fires `playSfx('chime_done')` (`880 Hz + 1318.5 Hz` studio bell) and cleanly resets.

### 2.6 `/pillsreminder/` 靜謐草本溫室 — 舒緩補水與深呼吸 (`Calm Breath & Hydration Chime`)
- **UI**: 1-tap `開始 4-4-6 呼吸` / `Start 4-4-6 Breath` ⇄ `停止` / `Stop` toggle, smooth composite breath bar (`transform: scaleX(0.18..1.0)`), phase readout (`吸氣 4 秒` / `屏息 4 秒` / `呼氣 6 秒` · `Inhale 4s` / `Hold 4s` / `Exhale 6s`, 3 calm cycles = `42s`), and quiet hydration line (`飲一口溫水，放慢節奏` / `Take a sip of warm water and unwind`).
- **3D & Audio Hook**: Calls `landmarkAnimator.setPillsBreathFactor(0..1)` so `Pivot_Pills_Vent_L` / `Pivot_Pills_Vent_R` gently rise and settle with each breath (`±0.42 rad * factor`); triggers `playSfx('glass_chime')` (`440 Hz + 659.25 Hz` warm glass harmonic) at cycle start and completion.

---

## 3. Cinema Tour (`36s` Closed `CatmullRomCurve3`)

Implemented in `src/controls/cameraRig.ts` (`startCinemaTour()`, `stopCinemaTour()`, `isTourActive()`), exposed via Top-Bar Tools pill (`巡航 / Tour`, shortcut `T`).
- **Curves**: Two closed centripetal splines (`new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.5)`) — `posCurve` & `targetCurve` — sampled via arc-length `getPointAt(u)` where `u = (tourElapsed % 36) / 36` (`36.0s` loop). Every control point sits strictly clear of all 6 landmark peaks (`IELTS8 peakY=9.8m`), the `onsen_promontory` (`x=-14.6m`), and `south_jetty` (`z=11.2m`).

| Point | `u` (`s`) | Framing Focus | `cameraPos [x, y, z]` | `cameraTarget [x, y, z]` |
| :--- | :--- | :--- | :--- | :--- |
| **P0** | `0.0` (`0.0s`) | Hero SE Overview (seamless entry/loop) | `[22.8, 10.6, 23.6]` | `[0.0, 2.8, -0.6]` |
| **P1** | `0.1` (`3.6s`) | South Maritime Harbor & Jetty | `[4.5, 5.2, 18.2]` | `[1.2, 2.1, 4.2]` |
| **P2** | `0.2` (`7.2s`) | `/pillsreminder/` Apothecary Greenhouse | `[-13.2, 5.4, 13.0]` | `[-6.4, 2.3, 4.8]` |
| **P3** | `0.3` (`10.8s`) | `/jp/` Sendai & Zao Onsen Promontory | `[-17.6, 6.4, 2.6]` | `[-7.6, 3.2, -2.2]` |
| **P4** | `0.4` (`14.4s`) | NW Cliff Ascent (Onsen -> Tower) | `[-14.8, 9.8, -11.8]` | `[-4.2, 5.8, -5.6]` |
| **P5** | `0.5` (`18.0s`) | `/ielts8/` Archival Tower North Crown | `[-1.8, 11.4, -17.4]` | `[-3.4, 6.2, -5.4]` |
| **P6** | `0.6` (`21.6s`) | NE Basalt Rim & Flyover Approach | `[13.2, 8.2, -13.6]` | `[7.2, 3.4, -2.6]` |
| **P7** | `0.7` (`25.2s`) | `/1takepass/` Urban Driving Overpass | `[18.4, 6.4, -0.4]` | `[7.8, 3.1, -2.4]` |
| **P8** | `0.8` (`28.8s`) | `/workout/` Sunlit Athletic Studio | `[15.4, 5.6, 11.8]` | `[6.8, 2.4, 4.4]` |
| **P9** | `0.9` (`32.4s`) | `/` ChillPark HQ Crown Golden Reveal | `[12.0, 8.4, 17.6]` | `[0.4, 3.8, 0.2]` |

- **Portrait Framing**: When `aspect < 0.85`, scale `(pos - target)` outward by `1.28x` using pre-allocated scratch vectors (`0` per-frame heap allocs).
- **Diurnal Sweep**: While touring, close any open Portal Sheet, set `engine.setBusy(true)`, and sweep `store.setTimePhase((tourStartPhase + u) % 1)` smoothly through one full 24h lighting cycle per `36s` loop.
- **0ms Instant Cancel**: Register capture-phase passive listeners on `window` for `pointerdown`, `touchstart`, `wheel`, `keydown` (ignoring the Tools/Tour button's own initiating click). Any input cancels immediately in `0ms`: sets `tourActive = false`, calls `flushControls()` at the exact live `(camera.position, controls.target)` so there is zero jump, leaves `timePhase` smoothly at its current value, and updates Tools pill `aria-pressed="false"`. Under `prefers-reduced-motion: reduce`, Cinema Tour is disabled (`disabled` attribute + tooltip).

---

## 4. 2x Postcard Snapshot (`capturePostcard()`)

Lazy module `src/scene/postcard.ts` (`0 B` cold load; imported on Tools pill `明信片 / Postcard` click).
- **Synchronous WebGL Grab (Zero HUD Chrome)**: Because `WebGLRenderer` runs with `preserveDrawingBuffer: false`, `capturePostcard(engine, state, contract)` MUST call `engine.renderOnce(0)` immediately before `ctx2d.drawImage(engine.renderer.domElement, ...)` inside the same synchronous turn! Because `#hud-root` is a separate DOM layer above `#island-canvas`, **zero HUD chrome** is ever captured.
- **2x Resolution & Mobile Memory Guard**:
  - `scale = 2`, clamped so `max(outW, outH) <= (state.isMobileViewport ? 1920 : 2560)` (`aspect = canvas.width / canvas.height`), preserving iOS Safari Canvas2D memory headroom.
- **Obsidian-Amber Editorial Border & Typography**:
  - Full background matte obsidian `#0C1118`; frame padding `pad = Math.round(Math.min(outW, outH) * 0.036)` on top/left/right and `footerH = Math.round(pad * 2.55)` on bottom.
  - Inset live 3D render into `(pad, pad, outW - pad * 2, outH - pad - footerH)` with crisp `1px` warm amber hairline (`rgba(232, 184, 120, 0.34)`) + subtle `10px` corner ticks (`rgba(232, 184, 120, 0.55)`).
  - Bottom editorial caption bar (pure Canvas2D, 0 emojis, tabular numbers):
    - **Left**: `CHILLPARK ISLAND` (`600` tracked sans, `#E8B878`) + `·` + active view label (`全島總覽` or focused landmark title in `state.lang`, `#F4EFE6`).
    - **Right**: `22.32°N 114.17°E` + `·` + season (`STRINGS[lang].seasonFull[targetSeason]`) + `·` + clock & phase (`formatTimePhaseClock(timePhase)` + `STRINGS[lang].timeStops[key]`) + optional live temp (`24°C`).
- **Instant `.png` Download & Feedback**:
  - `offscreen.toBlob((blob) => { ... }, 'image/png')` -> `URL.createObjectURL(blob)` -> temporary `<a download="chillpark-island-YYYYMMDD-HHMM.png">` click -> `setTimeout(() => URL.revokeObjectURL(url), 1500)` (fallback `toDataURL('image/png')` if `blob === null`).
  - Fires `audioBridge.playSfx('shutter')` (crisp `18ms` mechanical leaf-shutter click) and triggers a non-blocking `180ms` translucent amber-white flash div (`pointer-events: none`, skipped under `prefers-reduced-motion`).

---

## 5. TypeScript Contracts, CSS Rules & QA Acceptance

```ts
// src/data/microAppData.ts (lazy chunk — 0 B cold)
export type VinylMood = 'hearth' | 'rain' | 'lofi';
export interface OmikujiItem { rankZh: '大吉'|'中吉'|'小吉'|'吉'; rankEn: string; zh: string; en: string; }
export interface IeltsWordItem { word: string; pos: string; band: '8.0'|'8.5'; ipa: string; zh: string; example: string; }
export interface Quiz1AItem { id: string; promptZh: string; promptEn: string; optionsZh: [string,string,string]; optionsEn: [string,string,string]; answer: 0|1|2; hookZh: string; hookEn: string; }

// src/ui/microWidgets.ts (lazy chunk — 0 B cold)
export interface MicroWidgetHooks {
  onVinylMood: (mood: VinylMood | null) => void;
  onOmikujiDraw: () => void;
  onWordNext: () => void;
  onQuizAnswer: (correct: boolean) => void;
  onWorkoutTick: (progress01: number | null, completed?: boolean) => void;
  onBreathTick: (factor01: number, chime?: boolean) => void;
}
export interface MicroWidgetsController {
  mount(slot: HTMLElement, landmark: LandmarkId, lang: LangCode): void;
  deactivate(): void; // stops all active timers/rAF cleanly (0/s idle DOM mutations)
  dispose(): void;
}
```

- **CSS Hygiene (`src/styles/hud.css`)**:
  - `.portal-micro` uses obsidian semantic tokens (`--hud-surface-subtle`, `--hud-border`, `--hud-accent`, `--hud-signal`); **0** `backdrop-filter` on mobile (`< 768px` or coarse pointer).
  - Every interactive micro button/pill (`min-height: 40px` desktop, `44px` `@media (pointer: coarse)`), **all `:hover` rules gated inside `@media (hover: hover) and (pointer: fine)`**, `:active { transform: scale(0.97); }`.
  - Mobile overflow guard: `min-width: 0; overflow-wrap: anywhere` on word IPA/example & 1A quiz options (`0px` horizontal overflow at `375x812`, `430x932`, `812x375`).
- **Wave 4 Playwright Verification Checklist**:
  1. Cold boot network audit: `microAppData`, `microWidgets`, `postcard` chunks = **0 requests** until first landmark focus / postcard click.
  2. All 6 landmarks open `.portal-micro` cleanly in `zh` & `en`, pass tactile clicks (Vinyl mood toggle, Omikuji draw, Band-8 shuffle, 1A A/B/C answer + green gantry/car run, 60s timer start/stop, 4-4-6 breath start/stop), and hold `0/s` DOM mutations when idle/closed.
  3. Cinema Tour (`T` or Tools pill): sweeps `camera.position` & `timePhase` smoothly, cancels in `0ms` on synthetic `pointerdown`/`wheel`/`keydown` without jumping.
  4. `capturePostcard()`: returns valid non-blank 2x PNG blob with obsidian-amber frame & `22.32°N 114.17°E` caption, **0 HUD elements** visible inside the image, **0 console/page errors**.
