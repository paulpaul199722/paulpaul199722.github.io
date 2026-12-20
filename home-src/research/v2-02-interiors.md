# V2 Spec 02 — Detachable Cutaway Roofs, Living Interiors & 12 Maquette Figures

> **Target**: `home-src/` V2 Living Architectural Island · **Coord**: Three.js `(tx, ty, tz) = (bx, bz, -by)` (`export_yup=True`)
> **Hard Budgets**: **ONLY** the 14 canonical materials in `world_contract.json` (`0` new GLB materials; Mobile programs `<= 48`, draw calls `<= 120`, V2 geometry delta `~10.1k` tris / `<= +95 KB` Meshopt).

---

## 1. Three Detachable Cutaway Roof Pivots (`Col_Pivots`)

All 3 roof pivots use `is_under_pivot()` in `assemble_and_bake.py` so lifted lids receive neutral `UVMap_Light (0.992, 0.992)` and cast no baked shadow into interiors during Cycles baking (clean bright cutaway interiors + zero dark underside artifacts).

| Pivot Name (`Col_Pivots`) | Blender Origin `(bx, by, bz)` | Three.js Origin `(tx, ty, tz)` | Cutaway Lift Motion | Detached Child Meshes / Nested Pivots | Remains Grounded (Untouched) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Pivot_Roof_HQ_Cutaway` | `(0.40, -0.12, 5.12)` | `(0.40, 5.12, +0.12)` | `lift_y`: `+3.60m` (`ty: 5.12→8.72`) | `HQ_Roof_BronzeCanopy`, `HQ_Roof_CedarSoffit`, `Glass_HQ_Skylight`, `Emissive_HQ_SoffitWash`, nested **`Pivot_HQ_Beacon`** at local `(+1.80, +0.92, +0.53)` (`matrix_world = [2.2, 0.8, 5.65]`, `0m` drift) | `HQ_Travertine_ShearWalls`, `HQ_Basalt_Chimney`, `HQ_Chimney_RainHood`, `Emissive_HQ_Hearth`, `HQ_Atrium_Mullions`, `Glass_HQ_Atrium`, `Pivot_HQ_GlassDoor`, `Emissive_HQ_InteriorCoves` |
| `Pivot_Roof_JP_Cutaway` | `(-7.22, +2.50, 4.03)` | `(-7.22, 4.03, -2.50)` | `lift_y_south`: `+3.60m` Y + `+1.15m` Three.js Z (`by: -1.15m` lead-out before `bz > 4.30`) | Split from `build_east_wing.py`: `JP_Roof_CedarIrimoya` (irimoya shell + 18 eave rafters), `JP_Roof_BronzeRidge` (ridge beam + 2 finials) | `JP_Ropeway_Cable` (`by=3.55, bz=4.95`), `Pivot_JP_RopewayCar`, `JP_Bronze_Pylons_And_Forks` (pylons + shishi forks), `JP_Cedar_Posts_And_Shoji` (6 posts, tie-beams `z<=4.02`, shoji muntins), `JP_Travertine_Walls`, `JP_Terracotta_Noren_Torii`, `Emissive_JP_Shoji_And_Pool` |
| `Pivot_Roof_Workout_Cutaway` | `(6.80, -4.30, 3.30)` | `(6.80, 3.30, +4.30)` | `lift_y`: `+3.60m` (`ty: 3.30→6.90`) | Split from `build_west_wing.py`: `Workout_Roof_SawtoothTravertine` (S+N sloped slabs), `Landmark_Workout_CedarSoffit`, `Workout_Roof_BronzeTrusses` (4 tie-beams raised to `z=3.34` + 4 diagonal struts), `Emissive_Workout_RoofCoves` (2 ceiling bars), nested **`Pivot_Workout_Skylight`** at local `(0.0, +0.25, +0.35)` (`matrix_world = [6.8, -4.05, 3.65]`, `0m` drift) | `Landmark_Workout_Travertine_Walls` (N spine wall, flank piers, dial backing), `Landmark_Workout_Bronze_Frame` (columns, transoms `z<=3.30`, squat rack, bench, dial bezel), `Glass_Workout_Walls`, `Emissive_Workout_DeckUplights`, `Pivot_Workout_Dial` |

**Mandatory Clearance Fixes in Wave 2 Builders**:
- **HQ Chimney Collar (`build_hq_hub.py`)**: Widen roof chimney cutout to `X[-2.52, -1.54], Y[-0.88, +0.45]` (adjust West tip `sx=0.40, cx=-2.72`; Mid bridge `sx=1.62, cx=-0.73`; South band `sy=1.66, cy=-1.71`; cedar slats skip `-2.54<=sx<=-1.52`; trim `ry=-0.55` rafter to `x>=-1.52`) so lifting clears `HQ_Chimney_RainHood` (`X[-2.49, -1.57], Y[-0.86, +0.16]`) by `>= 20mm`.
- **JP Ropeway Separation (`build_east_wing.py`)**: Trim north irimoya eave from `half_d=1.74` to `1.48` (`by_north=3.98`, still `30cm` over north wall `y=3.68`) and drive `Pivot_Roof_JP_Cutaway` with `+1.15m` Three.js `+Z` (`by=-1.15m`) South lead-out (`by_north` clears ropeway car `by>=3.39` before rising past `bz=4.33`).
- **GLB Optimizer Guard (`scripts/optimize-glb.mjs`)**: Extend `PROTECTED_NODE_RE` to include `Screen_HQ_|Prop_JP_OmikujiBox|Prop_Pills_Sundial` so static material merging never swallows live-canvas or clickable props.

---

## 2. Curated High-Craft Interiors (Exact Bounds & Zero Clipping)

### 2.1 HQ Main Pavilion (`/`, `build_hq_hub.py`)
- **Clear Interior Box**: `X[-1.55, +2.70]`, `Y[-2.02, +1.76]` (`x<=+2.50` for `y>=0.60`), floor `HQ_Oak_HarborDeck` top **`bz = 2.800m`**, rafters `bz = 4.960m`. Keep South doorway `X[-0.35, +1.15], Y[-2.05, -1.00]` unobstructed.
- **Walnut L-Desk & Chair**: Main wing `Mat_Oak_Deck` `X[1.80, 2.58], Y[-1.36, +0.28], Z[3.502, 3.550]`; South L-return `X[1.22, 1.80], Y[-1.36, -0.78], Z[3.502, 3.550]`; `Mat_Bronze_Frame` slab legs (`z=2.800..3.502`). Bent-oak task chair at Blender `(1.44, -0.34, 2.800)` / Three `(1.44, 2.800, +0.34)` facing `+X`.
- **Dual Live-Canvas Monitors (`Screen_HQ_Left`, `Screen_HQ_Right`)**:
  - `Mat_Bronze_Frame` stand post `(2.46, -0.54, 3.550..3.84)` + dual bezels `(0.028 × 0.56 × 0.30m)` at `(2.34, -0.84, 3.83, rot_z=+0.16)` and `(2.34, -0.24, 3.83, rot_z=-0.16)`.
  - **Screen Quads (`Col_Emissive`, `Mat_Emissive_Warm` in GLB, `auto_uv=False`)**: exact `0.52m × 0.26m` (`2:1` aspect for `384×192` `CanvasTexture`), `18mm` proud toward `-X`:
    - `Screen_HQ_Left`: Blender `(2.318, -0.836, 3.830)` / Three `(2.318, 3.830, +0.836)`, `rot_z=+0.16`.
    - `Screen_HQ_Right`: Blender `(2.318, -0.244, 3.830)` / Three `(2.318, 3.830, +0.244)`, `rot_z=-0.16`.
  - **UV Contract**: Single quad with flat forward-facing `UVMap` strictly `(0,0) BL → (1,0) BR → (1,1) TR → (0,1) TL` facing `-X` (viewer side). Runtime swaps `.material` to `MeshBasicMaterial({ map: canvasTex, toneMapped: false })` updating at `1.5 Hz` (`+1` program total).
- **Vinyl Credenza & `Pivot_HQ_Vinyl`**: `Mat_Oak_Deck` fluted cabinet `X[-1.85, +0.25], Y[1.30, 1.76], Z[2.800, 3.420]` w/ leaning `Mat_Terracotta_Accent` LP spines + twin bookshelf speakers (`x=-1.45, +0.10`, `Mat_Brass_Warm` cones). **`Pivot_HQ_Vinyl`** (`Col_Pivots`, `spin_y` at `3.49 rad/s`) at Blender **`(-0.38, +1.52, 3.485)`** / Three **`(-0.38, 3.485, -1.52)`** carrying `HQ_Vinyl_Platter` (`Mat_Metal_Silver`, `r=0.145`), `HQ_Vinyl_Record` (`Mat_Basalt_Plinth`, `r=0.138`), `HQ_Vinyl_Label` (`Mat_Terracotta_Accent`, `r=0.046`) + static `Mat_Brass_Warm` tonearm on `(-0.35, 1.52, 3.420..3.475)` plinth.
- **Espresso Bar Counter**: `Mat_Oak_Deck` cabinet + `Mat_Travertine_Wall` counter `X[1.10, 2.46], Y[1.18, 1.78], Z[2.800, 3.580]` (`>=0.85m` clear of credenza & desk). E61 machine (`Mat_Metal_Silver` body + `Mat_Brass_Warm` gauge + `Mat_Emissive_Signal` power dot) at `(1.55, 1.48, 3.580..3.96)`; `Mat_Glass_LowIron` carafe & `Mat_Travertine_Wall` mugs at `(2.08, 1.46, 3.580..3.82)`.
- **Lounge Sofa, Rug & Fireplace Logs**: Beveled `Mat_Terracotta_Accent` rug `X[-1.42, +0.92], Y[-1.32, +0.92], Z[2.802, 2.816]` (`2mm` clear of deck); L-sofa (`Mat_Oak_Deck` plinth + `Mat_Travertine_Wall` bouclé cushions + 2 `Mat_Terracotta_Accent` pillows) on `Z[2.816, 3.460]`; coffee table `(-0.56, -0.44, 2.816..3.140)`; inside firebox `X[-2.14, -1.62], Y[-0.64, -0.06], Z[3.180, 3.720]`, add `Mat_Bronze_Frame` log grate + 3 stacked `Mat_Oak_Deck`/`Mat_Cedar_Slat` split logs cradling `Emissive_HQ_Hearth` + firewood stack under south hearth bench `(-1.88, -1.32, 2.800..3.08)`.

### 2.2 Sendai & Zao Onsen (`/jp/`, `build_east_wing.py`)
- **Clear Tea-Room Box**: `X[-8.42, -5.94]`, `Y[1.66, 3.48]`, travertine slab top **`bz = 2.035m`**, tie-beam ceiling `3.88m`. Rotenburo water top **`bz = 2.120m`** (`X[-9.85, -8.05], Y[0.41, 1.75]`).
- **Tatami Tea Floor**: 6-mat `3×2` layout `X[-8.38, -5.98], Y[1.68, 3.44], Z[2.037, 2.062]` (`Mat_Travertine_Wall` rush panels + `Mat_Basalt_Plinth` `24mm` `heri` trim borders).
- **Low Chabudai + Tea Set**: `Mat_Cedar_Slat` table `0.86 × 0.62 × 0.28m` at Blender `(-7.18, +2.48, 2.062..2.342)` / Three `(-7.18, 2.202, -2.48)`; `Mat_Terracotta_Accent` kyusu teapot (`-7.28, 2.52, 2.342..2.46`, `Mat_Brass_Warm` finial); 2 `Mat_Travertine_Wall` teacups on `Mat_Oak_Deck` coasters (`-7.00, 2.40` & `-7.06, 2.60`); 2 zabuton cushions (`-7.18, 1.98` & `-7.84, 2.48`, `Z[2.062, 2.117]`).
- **Hanging Scroll Alcove (Tokonoma)**: `Mat_Oak_Deck` dais `X[-7.80, -6.56], Y[3.16, 3.50], Z[2.062, 2.152]`; hanging scroll (`Mat_Travertine_Wall` `0.46×0.016×0.96m`, `Mat_Cedar_Slat` rollers, `Mat_Brass_Warm` caps) at `(-7.18, 3.49, 2.48..3.44)`; `Mat_Emissive_Warm` graze strip `(-7.18, 3.36, 3.68)`; `Mat_Basalt_Paver` ikebana vessel `(-6.78, 3.32, 2.152..2.32)`.
- **Omikuji Fortune Box (`Prop_JP_OmikujiBox`)**: Protected clickable prop at Blender **`(-6.18, +2.86, 2.062..2.72)`** / Three **`(-6.18, 2.39, -2.86)`** — `Mat_Oak_Deck` drawer pedestal + hexagonal `Mat_Cedar_Slat` fortune shaker box w/ `Mat_Brass_Warm` fittings & `Mat_Terracotta_Accent` seal.
- **Hinoki Tub Floating Tray**: `Mat_Cedar_Slat` slatted tray (`0.42×0.28×0.036m`, `Mat_Brass_Warm` rail) floating at Blender `(-8.72, +1.18, 2.108..2.144)` / Three `(-8.72, 2.126, -1.18)` w/ `Mat_Terracotta_Accent` sake flask, 2 `Mat_Travertine_Wall` cups & folded towel (clear of shishi-odoshi `-9.10, 0.75`).

### 2.3 IELTS 8 Library Tower (`/ielts8/`, `build_east_wing.py`)
- **Clear Interior Box**: `X[-4.85, -2.75]`, `Y[5.35, 7.45]` (glazing at `±1.36m` from `(-3.80, 6.40)`), floor tops `bz = 3.50, 4.86, 6.04, 7.20m`; rooftop terrace `bz = 8.30m` (`X[-5.22, -2.38], Y[4.98, 7.82]`).
- **Spiral Timber/Bronze Staircase**: Trim Levels 1–3 oak slabs into C-mezzanines leaving stairwell `X[-4.84, -3.60], Y[5.78, 7.02]`. Central `Mat_Bronze_Frame` pole at `(-4.22, +6.40, 3.50..7.55)` (`r=0.075m`); 26 cantilevered `Mat_Oak_Deck` treads (`r=0.08..0.58m`, `24°/step`, `dz=0.142m`) + helical `Mat_Bronze_Frame` outer stringer & handrail (`r=0.59m`).
- **3 Tiers Packed Bookshelves**: On Levels 1–3 (`z_fl = 4.86, 6.04, 7.20`), `Mat_Oak_Deck` 4-shelf cases along North `(-3.80, 7.34, 1.84×0.26×0.98m)` & East `(-2.86, 6.32, 0.26×1.56×0.98m)` packed with 36 alternating `Mat_Terracotta_Accent`, `Mat_Travertine_Wall` & `Mat_Cedar_Slat` folio clusters.
- **Reading Tables & Glowing Banker Lamps**: On Levels 1 & 2 behind South glazing (`Pivot_IELTS_Louvers_L/R`), `Mat_Oak_Deck` reading tables (`1.12×0.48×0.54m`) at `(-3.45, +5.56, z_fl..z_fl+0.54)`; brass banker lamps (`Mat_Brass_Warm` base/stem, `Mat_Emissive_Signal` emerald glass shade, `Mat_Emissive_Warm` core) at `(-3.16, +5.56, z_fl+0.54..0.78)`.
- **Rooftop Brass Telescope (`Pivot_IELTS_Telescope`, `Col_Pivots`)**: Static `Mat_Bronze_Frame` tripod on SE corner parapet `(-2.78, +5.38, 8.30..8.94)` (`r=1.53m > 1.08m` lantern radius). Pivot at Blender **`(-2.78, +5.38, 8.95)`** / Three **`(-2.78, 8.95, -5.38)`** (`pan_y: ±0.52 rad`), carrying `Mat_Brass_Warm` refractor tube (`len=0.68m`, `+24°` tilt, peak `9.18m < 9.80m`), `Mat_Metal_Silver` dew-shield & finder scope.

### 2.4 Sunlit Athletic Studio (`/workout/`, `build_west_wing.py`)
- **Clear Interior Box**: `X[4.82, 8.78]`, `Y[-5.50, -3.22]`, oak deck top **`bz = 0.960m`**, ceiling clearance `3.16m`. Keeps existing squat rack `(5.75, -3.95)`, bench `(6.95, -4.25)`, and 3 kettlebells `(7.85..8.41, -4.75)` intact.
- **Treadmill**: `X[7.62, 8.38], Y[-4.45, -3.32], Z[0.960, 2.020]` — Blender `(8.00, -3.88, 0.960)` / Three `(8.00, 0.960, +3.88)`, facing South (`-Y`). `Mat_Bronze_Frame` stanchions, `Mat_Basalt_Plinth` belt, `Mat_Metal_Silver` rails, `Mat_Emissive_Signal` telemetry console bar (`z=1.94`).
- **Rowing Ergometer**: `X[4.98, 6.44], Y[-5.32, -4.84], Z[0.960, 1.560]` — Blender `(5.71, -5.08, 0.960)` / Three `(5.71, 0.960, +5.08)`, aligned E–W (`54cm` south of rack, `28cm` north of South glazing). `Mat_Metal_Silver` monorail, `Mat_Bronze_Frame` fan cage, `Mat_Oak_Deck` flywheel hub, `Mat_Basalt_Plinth` seat.
- **2-Tier Dumbbell Rack**: `X[6.60, 7.46], Y[-3.54, -3.24], Z[0.960, 1.580]` — Blender `(7.03, -3.39, 0.960)` / Three `(7.03, 0.960, +3.39)` along North wall (`Mat_Bronze_Frame` A-frame + 5 pairs hex dumbbells: `Mat_Basalt_Plinth` heads, `Mat_Metal_Silver` grips).
- **Yoga Mat + Roller**: `X[6.76, 7.96], Y[-5.42, -4.96], Z[0.962, 1.086]` — Blender `(7.36, -5.19, 0.962)` / Three `(7.36, 0.962, +5.19)` (`Mat_Terracotta_Accent` beveled mat `2mm` clear of oak deck + `Mat_Cedar_Slat` bolster at `x=7.86`).
- **Hydration Bottle Station**: `X[8.48, 8.76], Y[-5.36, -5.00], Z[0.960, 1.840]` — Blender `(8.62, -5.18, 0.960)` / Three `(8.62, 0.960, +5.18)` (`Mat_Oak_Deck` console, `Mat_Metal_Silver` dispenser, 2 `Mat_Water_Onsen`/`Mat_Brass_Warm` sport bottles, `Mat_Travertine_Wall` folded towels).

### 2.5 Botanical Apothecary Greenhouse (`/pillsreminder/`, `build_west_wing.py`)
- **Clear Interior Box**: `X[-7.94, -4.86]`, `Y[-5.60, -3.30]`, oak floor **`bz = 0.900m`**, center worktable top **`bz = 1.644m`** (`X[-6.78, -6.02], Y[-4.87, -3.59]`), vault apex `3.92m`.
- **Tiered Oak Shelving + 36 Glowing Amber Jars**: West (`x=-7.62`) & East (`x=-5.18`) `Mat_Oak_Deck` racks (`z = 1.679, 2.039, 2.379`) upgraded to **3 tiers × 6 jars/side = exact 36 jars** (`by = -5.22 + i*0.34, i=0..5`): `Emissive_Pills_Apothecary` (`Mat_Emissive_Warm`, varied `h=0.12..0.18m`) + turned `Mat_Brass_Warm` stoppers (`Pills_Jar_Stoppers`).
- **Stone Mortar & Pestle Worktable**: Seated on open South worktable half (`z=1.644m`, clear of N terracotta pots at `y=-3.89, -4.09`): carved `Mat_Basalt_Paver` mortar (`r=0.11, h=0.11`) + tilted `Mat_Travertine_Wall` pestle at Blender `(-6.44, -4.58, 1.644)` / Three `(-6.44, 1.644, +4.58)`, `Mat_Brass_Warm` balance scale at `(-6.18, -4.50, 1.644)`, open herbal folio (`Mat_Travertine_Wall`/`Mat_Terracotta_Accent`) at `(-6.54, -4.28, 1.644)`.
- **Hanging Botanical Herb Rack**: Suspended `Mat_Bronze_Frame` frame (`0.56×1.38×0.026m`) on 4 `Mat_Brass_Warm` rods (`z=2.74..3.52`) centered at Blender `(-6.40, -4.45, 2.74)` / Three `(-6.40, 2.74, +4.45)` (`1.10m` above table, `0.38m` below pendants `z=3.12`), hanging 8 cambered `Mat_Foliage_Atlas` herb bundles (`z=2.48..2.74`) tied w/ `Mat_Brass_Warm` rings.
- **Garden Sundial (`Prop_Pills_Sundial`)**: Protected outdoor focal prop on Waterfront apron (`bz = 0.750m`) east of reflection pond (`35cm` clear of pond coping `x=-4.37`, `77cm` SW of shrub `-3.65, -5.60`): Blender **`(-4.02, -6.28, 0.750)`** / Three **`(-4.02, 0.750, +6.28)`** — `Mat_Travertine_Wall` octagonal pedestal (`z=0.74..1.44`), `Mat_Brass_Warm` dial (`r=0.21m`) + `22.3°` HK-latitude gnomon (`z=1.44..1.66`), `Mat_Bronze_Frame` rim collar.

### 2.6 1TakePass Driving Lounge (`/1takepass/`, `build_west_wing.py`)
- **Clear Under-Arch Glazed Room**: `X[6.68, 8.92]`, `Y[2.12, 3.14]`, oak floor **`bz = 1.805m`**, ceiling `2.60m` (replaces basic desk/screen).
- **Miniature Driving Simulator Console**: `X[6.80, 7.66], Y[2.24, 3.06], Z[1.805, 2.520]` — Blender `(7.10, +2.68, 1.805)` / Three `(7.10, 1.805, -2.68)`: `Mat_Bronze_Frame` chassis + steering column (`r=0.085` wheel, `Mat_Brass_Warm` boss), `Mat_Terracotta_Accent` bucket seat (`Mat_Basalt_Plinth` headrest), `Mat_Metal_Silver` pedals, curved triple-pane HUD (`Mat_Emissive_Warm` main screen + `Mat_Emissive_Signal` pass-gauge strip).
- **Glowing HK Road-Sign Board**: Mounted on East rear wall `X[7.88, 8.80], Y[3.10, 3.17], Z[2.04, 2.54]` — Blender `(8.34, +3.145, 2.29)` / Three `(8.34, 2.29, -3.145)`: `Mat_Bronze_Frame` lightbox, `Mat_Emissive_Warm` backlit panel (`y=3.118`), 3 proud (`6mm`) HK signs (`Mat_Terracotta_Accent` STOP octagon `x=8.06`, `Mat_Brass_Warm` warning triangle `x=8.34`, `Mat_Emissive_Signal` route disc `x=8.62`), over slim `Mat_Oak_Deck` study bench (`X[7.86, 8.82], Y[2.70, 3.06], Z[1.805, 2.12]`).

---

## 3. Twelve Architectural Maquette Human Figures (`0.58–0.65m` Scale)

**Construction & Batching**: Preiser/Muji architectural model silhouette (~`82` tris/figure = `~980` tris total): flat-soled feet seated `-4mm` into supporting surface (`0` floating), tapered 8-seg legs, sculpted 10-seg architectural coat/tunic, posed 6-seg arms, smooth `r=0.058m` alabaster head (`Mat_Travertine_Wall`). Merged by canonical material into `Col_Props` (`Figures_Maquette_*`, `0` new materials / `0` extra programs). Seated figures use `seat_h = 0.175m` (plus two low `Mat_Cedar_Slat` café chairs & `Mat_Travertine_Wall` bistro table at HQ East Deck `(3.18, -1.52, 2.800)`) so every shoe/knee contacts its exact floor/cushion cleanly.

| # | Figure Role | Support Surface & Exact Z | Blender `(bx, by, bz)` | Three.js `(tx, ty, tz)` | Height / Yaw (`rad`) | Pose, Held Prop & Canonical Palette | Clearance Verified |
| :- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | Jetty Stroller A | Waterfront Jetty (`+0.750`) | `(-0.42, -9.18, 0.750)` | `(-0.42, 0.750, +9.18)` | `0.63m` / `-1.25` | Striding SE toward skiff; `Terracotta` coat, `Basalt` legs | `0.98m` inside jetty edge (`±1.40`) |
| 02 | Jetty Stroller B | Waterfront Jetty (`+0.750`) | `(+0.34, -9.62, 0.750)` | `(+0.34, 0.750, +9.62)` | `0.59m` / `-0.35` | Paused gesturing E to boat; `Travertine` coat, `Paver` legs | `0.88m` N of tip (`-10.50`), `0.88m` from #01 |
| 03 | HQ Terrace Coffee Sitter A | HQ Oak Deck (`+2.800`, on Crown) | `(+3.18, -1.86, 2.800)` | `(+3.18, 2.800, +1.86)` | `0.61m` (`0.46m` sit) / `+1.57` | Seated on café chair (`z=2.975`) w/ `Travertine` mug; `Cedar` trench | `36cm` E of glass (`2.82`), `38cm` W of rail (`3.56`) |
| 04 | HQ Terrace Coffee Sitter B | HQ Oak Deck (`+2.800`, on Crown) | `(+3.18, -1.18, 2.800)` | `(+3.18, 2.800, +1.18)` | `0.60m` (`0.45m` sit) / `-1.57` | Seated facing #03 across bistro table `(3.18,-1.52)`; `Basalt` coat | `1.50m` S of East Sky-Walk (`y>=0.32`) |
| 05 | HQ Crown Stair Arrival | Crown Paver (`+2.550` exact) | `(+1.72, -2.92, 2.550)` | `(+1.72, 2.550, +2.92)` | `0.62m` / `-1.90` | Standing overlooking harbor; `Travertine` sweater, `Basalt` pants | `27cm` E of stair (`1.45`), `47cm` W of Bench #4 |
| 06 | West Footbridge Walker | Arched Plank Apex (`+1.480` exact) | `(-7.00, -1.35, 1.480)` | `(-7.00, 1.480, +1.35)` | `0.62m` / `+2.05` | Mid-stride uphill to Onsen (`t=0.50`); `Cedar` coat, `Basalt` pants | Center of `1.36m` deck (`68cm` from both rails) |
| 07 | Onsen Arrival Visitor | West Ridge Paver (`+1.650` exact) | `(-7.42, -0.10, 1.650)` | `(-7.42, 1.650, +0.10)` | `0.60m` / `+2.35` | Hands clasped admiring pool; `Travertine` robe, `Terracotta` sash | `>=0.86m` from tōrō lanterns, `21cm` S of plinth |
| 08 | Onsen Tea Room Guest | Onsen Tatami (`+2.062` interior) | `(-7.18, +1.98, 2.062)` | `(-7.18, 2.062, -1.98)` | `0.58m` (`0.42m` kneel) / `+1.57` | Kneeling (`seiza`) on S zabuton pouring tea; `Paver` haori | `19cm` S of chabudai (`2.17`), `39cm` N of shoji |
| 09 | Library Tower Reader | IELTS Level 1 (`+4.860` interior) | `(-3.26, +5.98, 4.860)` | `(-3.26, 4.860, -5.98)` | `0.61m` (`0.46m` sit) / `-1.57` | Seated at banker-lamp table reading book; `Cedar` cardigan | `34cm` E of stairwell (`-3.60`), `40cm` W of shelf |
| 10 | Library Apex Stargazer | Apex Paver (`+3.100` exact) | `(-1.76, +4.72, 3.100)` | `(-1.76, 3.100, -4.72)` | `0.62m` / `-0.85` | Standing holding folio looking SE; `Terracotta` coat, `Basalt` pants | `27cm` E of plinth (`-2.03`), `34cm` inside apex rim |
| 11 | Athletic Studio Athlete | Workout Deck (`+0.960` interior) | `(+6.36, -4.58, 0.960)` | `(+6.36, 0.960, +4.58)` | `0.64m` / `-0.65` | Standing dumbbell curl w/ `Basalt` weights; `Basalt` top, `Terracotta` shoes | `>=26cm` clear of rack, bench, rower & yoga mat |
| 12 | Apothecary Gardener | Waterfront Paver (`+0.750` exact) | `(-4.62, -6.92, 0.750)` | `(-4.62, 0.750, +6.92)` | `0.60m` / `+2.30` | Leaning gently w/ `Brass` watering can; `Cedar` apron, `Travertine` tunic | `24cm` S of pond (`-6.68`), `88cm` SW of sundial |

---

## 4. Implementation & Budget Verification Summary

- **New `world_contract.json` Pivots (5)**: `Pivot_Roof_HQ_Cutaway`, `Pivot_Roof_JP_Cutaway`, `Pivot_Roof_Workout_Cutaway`, `Pivot_HQ_Vinyl`, `Pivot_IELTS_Telescope` (bringing total pivots `13 → 18`; existing `Pivot_HQ_Beacon` & `Pivot_Workout_Skylight` stay exact world coords as nested children of their roof lids).
- **Protected Static Nodes (4)**: Add `Screen_HQ_Left`, `Screen_HQ_Right`, `Prop_JP_OmikujiBox`, `Prop_Pills_Sundial` to `PROTECTED_NODE_RE` in `home-src/scripts/optimize-glb.mjs`.
- **Budget Impact**: `~10,080` new tris (`HQ 1.85k + JP 0.92k + IELTS 2.45k + Workout 1.32k + Pills 1.78k + 1TP 0.78k + 12 Figures 0.98k`), `0` new GLB materials, `+1` runtime shader program (`MeshBasicMaterial` CanvasTexture on `Screen_HQ_*`), Mobile programs `<= 38 / 48`, draw calls `<= 112 / 120`, `0` floating/clipping geometry.
