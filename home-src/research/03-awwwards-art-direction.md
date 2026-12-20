# 03 — Awwwards 3D Art Direction & Architectural Miniature Blueprint

> **Vision**: **ChillPark Personal HQ Island** — a museum-grade, photorealistic architectural miniature island floating in open coastal water, uniting 6 distinct landmarks (`/`, `/jp/`, `/ielts8/`, `/1takepass/`, `/workout/`, `/pillsreminder/`) inside ONE cohesive architectural world.
> **Mode & Discipline**: `impeccable` **Experience** mode (the 3D island owns viewport 0; editorial UI recedes) × `threejs-aaa-graphics-builder` **Silhouette-First** hierarchy (authored massing → unified PBR materials → physical light → restrained VFX).

---

## 1. Awwwards SOTD Benchmarks & Visual Pillars (2024–2026)

Synthesis of award-winning WebGL architectural/miniature benchmarks (Lusion, Unseen Studio *Hubtown*, Immersive Garden pavilions, Codrops *Windland* miniature worlds, Studio Freight / Aristide Benoist editorial chrome):
1. **Tangible "Architectural Maquette" Illusion**: Low-FOV telephoto perspective (`34°` desktop) with chamfered stone plinths, recessed shadow gaps, crisp metal mullions, and baked Cycles OIDN bounce light makes polygons read as hand-crafted physical models rather than CG primitives.
2. **60-30-10 Material Cohesion Rule**: Multi-building islands break into theme-park clutter when each building picks a random palette. Anchor **60%** of total surface area in monolithic mineral tones (Volcanic Basalt + Honed Travertine), **30%** in human-scale warmth & void (Architectural Cedar + Low-Iron Glass), and **10%** in crisp linework & sculptural punctuation (Blackened Bronze + Kiln Terracotta).
3. **Silhouette-First Readability**: From isometric 3/4 orbit, all 6 buildings must read as 6 unmistakably different dark silhouettes *before* lighting or labels appear: Cantilevered Floating Roof (`/`), Sweeping Hipped Onsen Eaves (`/jp/`), Vertical Archival Campanile (`/ielts8/`), Curved Elevated Viaduct (`/1takepass/`), Sawtooth North-Light Studio (`/workout/`), Arched Glass Conservatory (`/pillsreminder/`).
4. **2500K Warm Core vs. 9000K Blue-Hour Sky**: Under `AgXToneMapping`, calibrate interior fixtures at true blackbody `2400K–2700K` golden amber against cool daylight/twilight exteriors. Reserve HDR linear emission `> 1.0` strictly for authored lamps, lanterns, hearth embers, and signal beacons so bloom stays architectural, never foggy.

---

## 2. Unified Architectural Material Language (`MeshStandardMaterial`)

All opaque surfaces use `MeshStandardMaterial` (zero `MeshPhysicalMaterial` on opaque meshes to preserve the Mobile Eco `<= 48` shader program cap). Enforce a matte-to-satin hierarchy where only glass and ocean water carry sharp specular reflection.

| Material ID | Surface Role | Base sRGB / Hex | Roughness | Metalness | Micro-Detail & Cohesion Rule |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `Mat_Basalt_Plinth` | Chamfered island base, cliffs, sea walls | `#1E2228` | `0.86` | `0.00` | 45° architectural chamfer, chalky volcanic grain, dips to `y=-1.6m` |
| `Mat_Basalt_Paver` | Stepped plazas, stairs, retaining copings | `#2B3038` | `0.80` | `0.00` | Subtle split-face normal, mossy crevices near waterfront |
| `Mat_Travertine_Wall` | Monolithic shear walls, tower core, viaduct | `#D8CEC0` | `0.74` | `0.00` | Warm honed limestone, faint horizontal coursing joints |
| `Mat_Cedar_Slat` | Soffits, brise-soleil louvers, onsen eaves | `#9A663F` | `0.64` | `0.00` | Natural oiled vertical cedar rhythm, warms under 2500K bounce |
| `Mat_Oak_Deck` | Cantilevered decks, footbridges, interiors | `#6B4B32` | `0.68` | `0.00` | Smoked architectural oak plank normal, grounds warm interiors |
| `Mat_Bronze_Frame` | Window mullions, trusses, arches, rails | `#2A2623` | `0.38` | `0.88` | Razor-thin structural linework separating stone and glass |
| `Mat_Glass_LowIron` | Full-height glazing, conservatory vault | `#D7E6E4` | `0.06` | `0.05` | Opacity `0.28`, Fresnel edge gleam, reveals lit interiors (`forceSinglePass`) |
| `Mat_Terracotta_Accent` | Noren/tile crest, apothecary pots, finials | `#B85136` | `0.72` | `0.00` | Kiln-fired mineral warmth; strictly `<= 5%` of total silhouette area |
| `Mat_Foliage_Atlas` | Pine, maple/sakura, bonsai, herb clusters | `#486043` | `0.78` | `0.00` | Alpha-masked botanical cards tinted continuously via Oklab `uSeason` |
| `Mat_Emissive_2500K` | Interior coves, lanterns, hearth, lamps | `#FFB969` | `1.00` | `0.00` | Linear HDR `1.35–2.20` (night), drives selective bloom & UV2 `B` spill |

---

## 3. Island Spatial Layout, Elevation Zoning & Sightlines

- **Footprint**: **`26.0m` (E–W, `X ∈ [-13, +13]`) × `22.0m` (N–S, `Z ∈ [-11, +11]`)** chamfered octagonal volcanic-basalt island surrounded by infinite single-pass ocean at `y = 0.00m`.
- **Stepped Pyramid Sightline Rule**: Primary hero orbit approaches from **South-East (`+X, +Y, +Z`)**. Lowest translucent structures sit along the South waterfront (`Tier 1`), mid-height wings frame East and West (`Tier 2`), ChillPark HQ anchors the center crown (`Tier 3`), and the slender Library Tower rises at the North-West apex (`Tier 4`, `y = 9.8m`) — guaranteeing **zero occlusion** of any landmark from the hero overview.

```text
                       NORTH (-Z)  [Back Silhouette Apex]
                             ┌─────────────────────┐
                Tier 4 +3.1m │  [3] IELTS Tower    │ (-3.8, -6.4)  H: 9.8m
                             └─────────┬───────────┘
         WEST (-X)                     │ Stone Gallery Stair        EAST (+X)
   ┌──────────────────┐                ▼                       ┌──────────────────┐
   │ [2] JP Onsen     │◄── Cedar ──►┌──────────────────┐◄─Sky─►│ [4] 1TakePass    │
   │ (-7.6, -2.2)     │    Bridge   │ [1] ChillPark HQ │ Walk  │ Overpass Viaduct │
   │ Tier 2 +1.65m    │             │ (+0.4, +0.2)     │       │ (+7.8, -2.6)     │
   └────────┬─────────┘             │ Tier 3 +2.55m    │       │ Tier 2 +1.65m    │
            │ Thermal Stream        └────────┬─────────┘       └────────┬─────────┘
            ▼  + Bronze Footbridge           │ Grand Basalt Stair       │
   ┌──────────────────┐                      ▼                 ┌──────────────────┐
   │ [6] Botanical    │          Tier 1 +0.75m Waterfront      │ [5] Glass        │
   │ Apothecary       │◄──────────── Quay & Jetty ────────────►│ Athletic Studio  │
   │ (-6.4, +4.8)     │             (0.0, +6.2)                │ (+6.8, +4.4)     │
   └──────────────────┘       SOUTH (+Z) [Hero SE Camera]      └──────────────────┘
```

### Shared Spatial Contract (Synced with `04-shaders-vfx.md` SDF & `uMeltZones[6]`)
- **Ocean SDF Lobes (`sdIsland`)**: Central basalt plinth ellipse `(0, 0, rx=13.0, rz=11.0)` smooth-unioned (`smin k=2.2`) with West Onsen Rock Promontory `(-10.2, -2.4, r=4.4)` and South Tidal Jetty `(0.0, +9.6, rx=2.6, rz=1.6)`.
- **Connectors & Landscape Circulation** (all physically grounded, zero floating spans):
  - *Grand Basalt Stair*: `(0.0, 0.75, +6.2)` → `(0.4, 2.55, +3.0)` with recessed `2400K` under-tread LED ribbons (leads eye directly to HQ).
  - *West Cedar-Bronze Footbridge*: spans the thermal runoff brook between Apothecary `(-6.4, 0.75, +4.8)` and Onsen Terrace `(-7.6, 1.65, -2.2)`.
  - *North Travertine Gallery Stair*: links HQ rear court `(-1.2, 2.55, -2.4)` → IELTS Library plinth `(-3.8, 3.10, -4.4)`.
  - *East Steel Sky-Walk*: slim blackened-bronze gangway linking HQ east deck `(+3.8, 2.55, -0.8)` → 1TakePass Overpass lounge `(+5.2, 1.65, -2.2)`.
  - *Botanical Framing*: 3 sculpted wind-bent Japanese black pines anchor NW/W ridges behind Onsen & Library; low coastal reeds, mossy volcanic boulders, and 2 sakura/maple specimen trees frame foreground coves without blocking south sightlines.
- **Thermal Snow-Melt Zones (`uMeltZones[6]`)**: `0:` HQ Hearth `(0.4, 2.55, 0.2, r=3.8m)` · `1:` JP Onsen Pool `(-7.6, 1.65, -2.2, r=4.4m)` · `2:` IELTS Lantern Base `(-3.8, 3.10, -6.4, r=2.6m)` · `3:` 1TP Roadway Deck `(7.8, 1.65, -2.6, r=3.2m)` · `4:` Workout Studio `(6.8, 0.75, 4.4, r=2.8m)` · `5:` Apothecary Glasshouse `(-6.4, 0.75, 4.8, r=3.0m)`.

---

## 4. Six Landmarks: Architectural Design Briefs & Signature Mechanics

Every landmark shares the unified material library, mounts cleanly onto its elevation plinth (`0.00m` Z-gap), and owns named animation pivots triggered smoothly on click/focus.

| # | Route & Landmark | World Pos `(x, y, z)` | Footprint / Peak `Y` | Distinct Architectural Massing & Key Details | Named Pivots & Signature Click Mechanic |
| :-: | :--- | :---: | :---: | :--- | :--- |
| **1** | `/` **ChillPark HQ** (`Landmark_HQ`) | `(+0.4, 2.55, +0.2)` | `6.8×5.2m` / `6.2m` | Cantilevered cedar flat-roof pavilion over twin travertine shear walls, corner low-iron glass atrium, sculpted basalt hearth chimney, harbor timber deck, miniature HK parking-radar mast. | `Pivot_HQ_GlassDoor`, `Pivot_HQ_Beacon`: Corner glass slides open `1.4m`, 2400K hearth & linear soffit glow swells, bronze rooftop harbor vane completes one calm `360°` sweep. |
| **2** | `/jp/` **Sendai & Zao Onsen Pavilion** (`Landmark_JP`) | `(-7.6, 1.65, -2.2)` | `5.4×4.6m` / `5.5m` | Sweeping cedar hipped eaves (`irimo-ya` proportion), backlit shoji screens, terracotta-vermilion noren banner, terraced volcanic-rock *rotenburo* pool, miniature Zao ropeway span & black pines. | `Pivot_JP_ShishiOdoshi`, `Pivot_JP_RopewayCar`: Bamboo *shishi-odoshi* tips `-32°` and snaps back, underwater 2300K pool light blooms, steam plume surges (`CP_Vapor_Mist`), mini ropeway cabin glides along brass cable. |
| **3** | `/ielts8/` **IELTS 8 Archival Library Tower** (`Landmark_IELTS`) | `(-3.8, 3.10, -6.4)` | `3.8×3.8m` / `9.8m` | Slender 3-level travertine & vertical-cedar campanile; double-height tall reading windows revealing glowing timber bookshelves; crowned by a louvered blackened-bronze lantern & brass armillary spire. | `Pivot_IELTS_Louvers_L/R`, `Pivot_IELTS_Armillary`: Vertical cedar sun-louvers rotate `45°` open exposing illuminated book stacks; rooftop bronze armillary sphere turns smoothly as beacon warms to `2600K`. |
| **4** | `/1takepass/` **Urban Driving Exam Overpass** (`Landmark_1TP`) | `(+7.8, 1.65, -2.6)` | `6.0×4.4m` / `5.4m` | Sweeping curved travertine-and-steel Hong Kong hillside flyover arching over an eastern rock cleft, crisp blackened-bronze signal gantry, recessed glazed exam study lounge under the viaduct arch. | `Pivot_1TP_Car`, `Emissive_1TP_Signal`: Gantry signal cycles amber → emerald green (`#34D399`); sculpted matte-silver architectural coupe with 2700K headlights & ruby taillights glides along the curved overpass spline. |
| **5** | `/workout/` **Sunlit Glass Athletic Pavilion** (`Landmark_Workout`) | `(+6.8, 0.75, +4.4)` | `5.0×4.0m` / `4.5m` | Asymmetric sawtooth north-light glass-and-bronze studio cantilevered over an oak waterfront training deck; visible interior squat rack, rower, kettlebells, and a backlit brass 60-minute interval dial. | `Pivot_Workout_Skylight`, `Pivot_Workout_Dial`: Sawtooth clerestory louvers tilt open `28°`, interior 60-min brass chronometer hand sweeps one rhythmic arc, deck perimeter uplights pulse once cleanly. |
| **6** | `/pillsreminder/` **Botanical Apothecary Greenhouse** (`Landmark_Pills`) | `(-6.4, 0.75, +4.8)` | `4.6×3.8m` / `4.6m` | Arched blackened-bronze ribbed glass conservatory atop a honed travertine dwarf wall; terraced terracotta planters, luminous amber glass apothecary shelves, and tranquil stepping-stone herb reflection pond. | `Pivot_Pills_Vent_L/R`: Twin butterfly glass ridge vents lift `24°`, warm 2500K botanical lamps glow softly across amber tincture bottles, and calm golden pollen motes drift upward inside. |

---

## 5. Diurnal Color Grading & Lighting Direction (`AgXToneMapping`)

Every diurnal stop is authored as a physical architectural photograph (no neon purple twilight, no flat midday gray). Transitions interpolate smoothly along `uTimePhase` `[0..1)` with `delta_progs == 0`.

| Phase (`uTimePhase`) | Sky Zenith → Horizon | Sun/Moon Elev & Key Color | Interior Warmth | UV2 `G` (Sky) / `B` (Warm) | Tone & Mood Target |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **Dawn (`0.22`)** | `#2C3E58` → `#E6A87C` | `10°` East · `#FFD2A6` (`1.6`) | `2500K` (`0.75`) | `0.55` / `0.65` | Crisp morning mist, apricot horizon kissing basalt edges |
| **Noon (`0.50`)** | `#3B6FA8` → `#BFD5E6` | `58°` SE · `#FFF7EA` (`2.6`) | `2700K` (`0.15`) | `1.00` / `0.12` | Clean architectural maquette daylight, sharp travertine shadows |
| **Golden (`0.76`)** | `#2E4A70` → `#E89254` | `11°` West · `#FFA960` (`2.2`) | `2500K` (`0.80`) | `0.60` / `0.78` | Long amber raking shadows across cedar louvers & teal cove |
| **Twilight (`0.86`, Default)** | `#0D1B32` → `#2F4A6E` (`9000K`) | `-4°` rim · `#84A9D9` (`0.85`) | `2450K` (`1.35`) | `0.28` / `1.15` | **Hero Signature**: Deep architectural blue hour vs molten gold interiors |
| **Midnight (`0.00`)** | `#060B15` → `#132033` | `38°` Moon · `#8CAFD4` (`0.65`) | `2400K` (`1.50`) | `0.14` / `1.25` | Quiet starlit sanctuary, warm hearth reflections dancing on dark sea |

- **Seasonal Palette Modulation (`uSeason`)**: Spring (`0.0`, sakura blush `#E8B7C2` + fresh moss), Summer (`1.0`, deep coastal emerald `#3D6B48` + bright jade shallows), Autumn (`2.0`, burnt maple rust `#C45A32` + ochre ginkgo `#D9A441`), Winter (`3.0`, matte powder snow `#E5ECF4` on up-facing normals with crisp thermal-melt rings around `uMeltZones[6]`).

---

## 6. Camera Framing & 7-Chapter Editorial Storytelling (`zh-Hant-HK`)

### 6.1 Responsive Lens & Framing Rules (Synced with `05-ux-mobile-audio.md`)
- **Desktop (`16:10` / `1440×900`, `aspect >= 1.2`)**: `fov = 34°` (~60mm full-frame telephoto miniature lens). Keep `220px` left margin clear for the vertical Chapter Rail; when a Landmark Portal Card (`340px`) opens on the right, shift focus target `+0.85m` screen-right so the building sits centered in the remaining left-center `74%` canvas.
- **Mobile Portrait (`9:19.5` / `375×812` & `430×932`, `aspect < 0.85`)**: Compute vertical FOV via `clamp(2 * atan(tan(52°/2) / aspect), 36°, 52°)` (`~49°` on iPhone) and pull overview distance `×1.24`. Bias look-target `targetOffsetY = -1.1m` (overview) / `-0.7m` (focus) so the island rides cleanly inside the unobstructed upper `62%` viewport above the bottom Thumb Dock / swipe-down Bottom Sheet.
- **Mobile Landscape (`812×375`)**: `fov = 36°`, distance `×1.08`, horizontal offset `+0.9m` when side portal sheet opens.

### 6.2 7-Chapter Camera Blueprint & Hong Kong Traditional Chinese Copy
Strict **zero Simplified Chinese** (`zh-Hant-HK` editorial restraint — calm, architectural, evocative, never loud marketing slang).

| Ch | Station / Route | Desktop Camera `pos` → `target` | Mobile Dist | `zh-Hant-HK` Title & 1-Line Editorial Story | EN Subtitle | Primary CTA |
| :-: | :--- | :--- | :---: | :--- | :--- | :--- |
| **0** | **Overview** (Island) | `(19.5, 14.2, 20.5)` → `(0.0, 1.8, -0.4)` | `×1.24` | **ChillPark 微縮主嶼** — 六座建築地標立於玄武岩海島，隨日夜與四季靜靜呼吸。 | *Personal Architectural Island* | `探索六大地標` |
| **1** | `/` **ChillPark HQ** | `(7.6, 6.2, 7.8)` → `(0.4, 3.6, 0.2)` | `×1.18` | **主嶼指揮閣** — 懸挑雪松屋簷俯瞰海灣，掌管全港泊車即時搜尋與路線比較。 | *Hong Kong Parking HQ* | `前往 ChillPark ↗` |
| **2** | `/jp/` **Sendai & Zao** | `(-13.8, 5.6, 4.4)` → `(-7.6, 2.8, -2.2)` | `×1.18` | **仙台・藏王湯屋** — 檜木飛簷映照火山露天湯池，收錄東北雪國行程與選宿手冊。 | *Tohoku Winter Journey* | `打開冬日旅程手冊 ↗` |
| **3** | `/ielts8/` **Library Tower** | `(2.4, 8.2, -0.6)` → `(-3.8, 6.2, -6.4)` | `×1.20` | **學術書塔** — 洞石與垂木交織的島嶼燈塔，每日十分鐘精進 IELTS 8.0 詞彙與寫作。 | *IELTS 8.0 Study Folio* | `進入每日詞彙訓練 ↗` |
| **4** | `/1takepass/` **Overpass** | `(14.8, 5.8, 3.8)` → `(7.8, 3.0, -2.6)` | `×1.18` | **都市駕考天橋館** — 弧形洞石高架橋橫越東岸岩隙，收錄三百題 1A 自動波筆試與路標庫。 | *HK 1A Driving Exam* | `開始 1A 筆試練習 ↗` |
| **5** | `/workout/` **Athletic Studio** | `(12.6, 4.6, 10.6)` → `(6.8, 2.2, 4.4)` | `×1.16` | **日光玻璃健身室** — 鋸齒天窗引入海岸晨光，以精準六十分鐘訓練計時器刻畫每日節奏。 | *60-Min Training Timer* | `啟動訓練計時器 ↗` |
| **6** | `/pillsreminder/` **Greenhouse** | `(-11.8, 4.4, 11.2)` → `(-6.4, 2.1, 4.8)` | `×1.16` | **靜謐草本溫室** — 黑銅拱架覆蓋琉璃花房，以溫和清晰節律陪伴每日服藥與照護紀錄。 | *Gentle Dose Schedule* | `檢視四日食藥表 ↗` |

### 6.3 Non-Intrusive Editorial HUD Typography & Restraint Rules
- **Type Voices**: Display headings in `Noto Serif TC` (`600`) paired with `Newsreader` (`500`, English); body/buttons in `Noto Sans TC` (`400–500`) + `Plus Jakarta Sans`; real telemetry only (elevation `m`, HKT time, station `01–06`) in `JetBrains Mono` with `font-variant-numeric: tabular-nums`.
- **Hard Bans (`impeccable` craft floor)**: Zero eyebrow kickers above titles, zero emoji icons (use `1.5px`-stroke bespoke SVG geometry), zero gradient text, zero nested cards or rectangular stat dashboards, zero persistent `backdrop-filter` on mobile (translucent obsidian slate gradient + `1px` warm `rgba(244,228,200,0.14)` hairline instead).
- **Information Density Cap**: Each landmark Portal Card / Bottom Sheet displays **only 4 clean elements**: (1) Landmark Title + subtle route path pill (`/jp/`), (2) 1–2 line architectural/functional summary, (3) 1-click replay button for the landmark's signature 3D mechanic (`重播機關`), and (4) Primary warm-amber CTA button linking directly to the live sub-app (`>= 44px` tap target).

---

## 7. Art-Direction Acceptance Checklist (Gate A Blender & Gate B WebGL2)

Derived from `threejs-aaa-graphics-builder` (Showcase threshold: `>= 2.7/3` across all categories, `0` automatic failures) and `impeccable` craft floor:
1. **Silhouette Test (Ch 0 Overview)**: Convert hero SE screenshot to black-on-white silhouette — all 6 landmarks remain immediately distinguishable by roofline and elevation alone, with **0%** cross-building occlusion.
2. **Material Restraint Audit**: Verify Basalt + Travertine carry `~60%` visual mass, Cedar + Glass `~30%`, Bronze + Terracotta `<= 10%`; **0** glossy plastic rocks/roofs, **0** `MeshPhysicalMaterial` leaks on opaque meshes.
3. **AgX Twilight Contrast & Zero Bloom Washout**: At default Twilight (`uTimePhase = 0.86`), interior `2450K` glow reads warm amber-gold through low-iron glazing against `9000K` indigo sky; **0** clipped white bloom halos on travertine walls or water foam.
4. **Water-to-Plinth & Horizon Seam**: Basalt skirt embeds cleanly below `y = 0.00m` surrounded by analytic SDF foam ripples; distant ocean melts seamlessly into `uHorizonColor` (`0` visible disc edge).
5. **Responsive Safe Framing & HK Copy**: Desktop `1440×900` and Mobile `375×812` / `812×375` keep focused landmarks clear of Chapter Rail, Thumb Dock, and Bottom Sheet (`0` UI overlap, `0px` overflow, `0` Simplified Chinese characters).
