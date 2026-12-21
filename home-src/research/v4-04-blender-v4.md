# V4 Blender 5.3 Surgical Geometry, Craft & Figures Specification (`v4-04-blender-v4`)

Coordinate law (`world_contract.json`): Blender Z-up `B(bx, by, bz)` maps via glTF `export_yup=True` to Three.js Y-up `T(bx, bz, -by)`. All coordinates, clearances, surface Zs, and animated sweeps below were verified against live `island_world.blend` (`236` meshes, `74,102` raw tris) via Blender 5.3 world-space `BVHTree` with **`0` overlaps**. Every solid mesh MUST be closed manifold (`0` non-manifold edges, `0` faces `< 1e-7 m²`), carry `UVMap` (`TEXCOORD_0`), and activate `Color` (`0` unpainted loops) on `Mat_Miniature_Enamel`. Total V4 delta: **`~3,612` raw tris (`<= 4,200` hard cap)**, Mobile Eco **`~3,488` tris** (`island_world_mobile.glb ~2.08 MiB <= 2.45 MiB`), net GLB draw-call delta **`+0`**!

## 0. Canonical Batching (`+0` Draw Calls) & Assembler Rules
- **Static batching (`v4_island_craft.py`)**: Name static meshes strictly `Arch_V4_Craft_{Travertine,Basalt,Cedar,Bronze,Brass,Enamel}` (`Col_Props`, matches `PLANAR_SKIP_RE = ^Arch_`) and `Emissive_V4_Craft` (`Col_Emissive`), using ONLY canonical contract materials. `assemble_and_bake.py` assigns `UVMap_Light` (`TEXCOORD_1`) to lightmapped meshes, and `optimize-glb.mjs` `safeStaticSiblingMerge` merges every mesh into existing root `Batch_Mat_*` nodes (`+0` draw calls).
- **Protected pivot zero-call rule (`build_hq_hub.py`)**: `safeStaticSiblingMerge` skips descendants of protected `Pivot_Roof_HQ_Cutaway`. Append the HQ roof solar louver array & weather-station dish directly into the existing `bm_bronze` (`HQ_Roof_BronzeCanopy`), `bm_sky_glass` (`Glass_HQ_Skylight`), and `bm_soffit_led` (`Emissive_HQ_SoffitWash`) bmeshes inside `_build_cantilevered_roof()` BEFORE `bmesh.ops.translate(..., vec=-roof_origin)` -> identical `4` child meshes, **`+0` draw calls**, lifts `+3.6m` seamlessly!
- **In-place edits (`+0` calls)**: Extend `Cliff_V3_Waterfall_Chute` (organic `0.55×` Mobile simplify), `Props_V3_Coastal_Enamel`, and `Mesh_Onsen_Waterfall` (`Col_Glass`, `1` protected draw call) inside `v3_coastal_flora.py`; append Figures #13–#16 into `Props_Maquette_Figures` inside `v2_figures.py`.
- **Assembler hook (`assemble_and_bake.py`)**: Append `("v4_island_craft.build_island_craft", v4_island_craft.build_island_craft)` after `v3_coastal_flora.build_coastal_flora` in `run_builders()`.

---

## 1. Continuous Rotenburo-to-Waterfall Thermal Stream (`v3_coastal_flora.py` edit | `~+544` raw tris, `<= 600` cap, `+0` calls)

Eliminates V3's `2.5m` dry-cliff gap between JP Onsen's rotenburo west rim (`JP_Basalt_Foundation` west face `x = -10.120`, SW rim boulder `x_min = -10.230`) and the west cliff lip (`x = -13.120`, `_ridge_wall_x(0.35, 1.65) = -12.668`).

### 1.1 Recessed Volcanic Basalt Runoff Channel, Mossy Kerbs & Water-Frog (`+416` tris)
- **Corridor**: `x ∈ [-12.50, -10.135]` (`>= 15mm` clear west of `JP_Basalt_Foundation` `x = -10.120`), `y ∈ [-0.04, +0.74]` (clears `Boulder_Basalt_05` `y >= 1.11` by `+0.37m`, Yukimi-dōrō W `(-10.25, -0.30, y_max = -0.09)` by `+0.11m` at east end where kerbs narrow to `y ∈ [+0.02, +0.68]`, and `Plinth_Brook_Channel` by `> 1.6m`).
- **Stepped Basalt Spillway & Recessed Bed (`Cliff_V3_Waterfall_Chute`, `Mat_Basalt_Plinth`, `+268` tris)**:
  - Seat closed-manifold stepped dark-basalt riverbed slab at `z_bot = 1.6525m` (`+2.5mm` crisp zero-clip above `Plinth_Tier_Pavers` `1.650m`), top surface sloping smoothly from **`z = 1.765m`** at basin exit weir (`x = -10.14`) -> **`z = 1.698m`** at `x = -10.55` -> **`z = 1.672m`** at `x = -12.50` -> meeting existing corbel trough (`z = 1.560m`) at `x = -13.12`. Replace V3's flat apron at `(-12.50, 0.35)` so zero self-overlap occurs.
  - Frame both flanks with `10` staggered faceted volcanic basalt kerb blocks (`5` south, `5` north; `z_bot = 1.6525m`, `z_top = 1.785..1.855m`, carving a `65–95mm` recessed stream trough) flaring smoothly from inner clear width `0.44m` (`y ∈ [0.13, 0.57]`) at `x = -10.14` to `0.62m` (`y ∈ [0.04, 0.66]`) at `x = -12.50`.
- **Mossy Bank Cushions & Carved Granite Water-Frog (`Props_V3_Coastal_Enamel`, `Mat_Miniature_Enamel`, `+148` tris)**:
  - `6` organic moss domes (`#4E6B47`/`#3B5437`, `+104`t) perched `+2mm` atop kerb shoulders (`z = 1.788..1.858m`, clear of water edges).
  - **Carved Granite Water-Frog (*Kaeru*, `+44`t)**: seated `+2mm` atop the flat north kerb bank at **`B(-11.45, +0.76, 1.785)` / `T(-11.45, 1.785, -0.76)`** (`0.11 × 0.09 × 0.075m`, `yaw = -2.10 rad` facing the thermal stream), sculpted crouched body + twin folded hind haunches + raised brow ridges painted weathered pale granite (`#8F918D` dorsal, `#6E726C` shadow belly, `#4E6B47` moss back patch).

### 1.2 Unified Continuous `Mesh_Onsen_Waterfall` (`8×20` Grid = `320` tris, `+128` delta, STILL `1` draw call)
- Collection: `Col_Glass`, Material: `Mat_Water_Onsen`, `auto_uv=False`, `nu = 8` (`iu = 0..8`, `u = iu / 8`), `nv = 20` (`iv = 0..20`, **`v = 1.0 - iv / 20`**).
- **Two-zone C¹-continuous centerline** matching `v4-03-lanterns-vfx.md` `cp-waterfall-v3` UV zones:
  - **Zone A — Carved Thermal Stream (`iv = 0..9`, `v = 1.00 -> 0.55`, `t = iv / 9.0`)**: traces from rotenburo overflow **`B(-10.16, +0.35, 1.805)`** (`v = 1.0`, tucked `+15mm` west of plinth wall, below SW boulder `z >= 1.98`) through **`B(-10.55, +0.35, 1.725)`** (`t ≈ 0.14`, `v ≈ 0.94`) along the basalt trough (`bx = -10.16 - 2.96 * t`, gentle drop `bz = 1.805 - 0.080 * min(1, t/0.14) - 0.045 * max(0, (t-0.14)/0.68) - 0.100 * max(0, (t-0.82)/0.18)^2`) smoothly into exact crest lip **`B(-13.12, +0.35, 1.580)` at exact `iv = 9, v = 0.55`**! Half-width widens smoothly `hw(t) = 0.21 + 0.10 * smoothstep(0, 1, t)` (`0.42m -> 0.62m`). Maintains **`>= 22mm`** vertical clearance above basalt stream bed (`WATERFALL_VERT` `±15mm` flutter never clips stone!).
  - **Zone B — Parabolic Cliff Cascade (`iv = 9..20`, `v = 0.55 -> 0.00`, `s = (iv - 9) / 11.0`)**: exact V3 trajectory `bx = -13.12 - 1.20 * s - 0.018 * sin(pi*u) * sin(pi*s)`, `by = 0.04 + 0.62 * u`, `bz = 1.58 - 0.14 * s - 1.48 * s^2` terminating at sea splash **`B(-14.32, +0.35, -0.04)` at `v = 0.0`**.
- **Self-test update (`v3_coastal_flora.py`)**: Update `len(wf_me.loop_triangles) == 320`, `top_vs` filter `z > 1.79` (`v = 1.0`), verify `iv = 9` crest `z = 1.58` at `v = 0.55`, and keep total module `<= 3,500` tris (`2,698 + 544 = 3,242 <= 3,500`).

---

## 2. Museum-Grade Island Architectural Craft (`<= 2,900` tris | target `~2,640` tris, `+0` draw calls)

### 2.1 `home-src/blender/v4_island_craft.py` (`<= 2,500` cap | target `~2,280` tris, `+0` calls)
1. **2 Iconic HK Heritage Emerald-Green Cast-Iron Quay Street Lamps (`~480` tris | `240`t each)**:
   - Symmetrically flanking South Plaza Compass Rose `(0.0, -7.25)` at **`B(-1.36, -7.25, 0.752)`** & **`B(+1.36, -7.25, 0.752)`** (`T(±1.36, 0.752, 7.25)`, `h = 1.68m`, `z = 0.752..2.432m`, base `r = 0.095m`).
   - Clearances: `+0.685m` radial outside Compass Rose (`r = 0.58`), `+0.335m` from South Quay Benches (`|X| >= 1.79`), `+0.555m` north of Jetty Arch piers (`Y = -8.02`, lamp top `2.43m < 2.63m` lintel), `+1.20m` south of lower stair bollards `(±1.35, -6.05)`, `0.70m` from Figure #16, zero occlusion of `plaza_compass` Codex camera.
   - Parts: `Arch_V4_Craft_Enamel` (`#1D5B44` octagonal stepped base, 8-sided fluted cast-iron shaft, `#164734` decorative ladder-rest bar & lantern frog collar, `~300`t) + `Arch_V4_Craft_Brass` (turned gallery ring, domed cap & spire finial, `~100`t) + `Emissive_V4_Craft` (frosted warm 8-sided ovoid globe `r = 0.075m` at `z = 2.24m`, `~80`t).
2. **Sculpted Bronze Island Relief Map Pedestal (`~340` tris)**:
   - South Arrival Plaza overlook at **`B(+2.32, -6.10, 0.752)` / `T(+2.32, 0.752, +6.10)`** (`0.46 × 0.36m` footprint, `h = 0.63m`, `z = 0.752..1.382m`, `yaw = -0.35 rad` tilting the `28°` map face SSE toward visitors emerging from Jetty Arch AND Overview camera!).
   - Clearances: `+0.93m` from Bollard `(1.35, -6.05)`, `+0.95m` from Bench E `(2.45, -7.25)`, `+1.05m` from Grand Stair cheek, `+1.49m` from Lamp E, `+1.53m` from Shrub `(3.75, -5.55)`.
   - Parts: `Arch_V4_Craft_Basalt` (stepped volcanic plinth `~60`t) + `Arch_V4_Craft_Bronze` (tapered pedestal shaft + `28°` angled bezel frame `~96`t) + `Arch_V4_Craft_Brass` (miniature 3-lobe relief island topography + 6 tiny architectural landmark blocks + corner compass rosettes `~184`t).
3. **2 Sunlit Cedar Deck Loungers + Folded Striped Towel (`~440` tris)**:
   - Grounded on Workout's sunny cantilevered smoked-oak waterfront deck (`z = 0.960m`) at **`B(+6.85, -5.88, 0.962)`** & **`B(+7.95, -5.88, 0.962)`** (`T(+6.85/+7.95, 0.962, +5.88)`, each `0.78 × 0.28m`, `z = 0.962..1.235m`, oriented E-W with `30°` raised backrests at outer ends `X = 6.46..6.72` and `X = 8.08..8.34`).
   - Clearances: `+0.06m` south of Workout bronze mullions (`Y = -5.68`), `+0.10m` south of `Glass_Workout_Walls` (`Y = -5.64`), `+0.045m` north of `Emissive_Workout_DeckUplights` (`Y <= -6.065`), `+1.28m` east of `Pivot_Workout_Guitar` `(5.02, -5.90)`, `> 2.6m` clear of Plyo Box & Kettlebells `(9.52, -3.30/-2.86)`.
   - Parts: `Arch_V4_Craft_Cedar` (slatted deck beds & tilted backrests `~260`t) + `Arch_V4_Craft_Bronze` (slim frame rails & rear support struts `~104`t) + `Arch_V4_Craft_Enamel` (folded navy/ivory/ochre striped beach towel `#28405C`/`#F2EAD8`/`#C48B36` resting `+2mm` atop Lounger #1 at `B(+6.96, -5.88, 1.078)`, `~76`t).
4. **IELTS Library Tower Carved Stone Book-Owl Finial & Corner Parapet Balusters (`~660` tris)**:
   - Seated cleanly at `z = 8.302m` (`+2mm` above `IELTS_Travertine_Campanile` rooftop deck `X[-5.22,-2.38], Y[4.98,7.82], z = 8.300m`, max `z = 8.702m << 9.80m` contract `peakY`!).
   - **Carved Stone Book-Owl Finial (`~260` tris)**: centered on hero South parapet at **`B(-3.80, +5.12, 8.302)` / `T(-3.80, 8.302, -5.12)`** (`0.24 × 0.22 × 0.40m`, `z = 8.302..8.702m`, facing South `-Y`) — 2 stacked carved stone archival tomes (`Arch_V4_Craft_Travertine`) + sculpted architectural owl with folded wings & horned ear tufts (`~232`t) + tiny brass book clasps & crest disc (`Arch_V4_Craft_Brass`, `~28`t). Clears SW Bench (`X <= -4.24`) by `+0.32m`, `Pivot_IELTS_Telescope` full `±0.52 rad` sweep (`X[-3.052,-2.403], Y[5.003,5.652], Z[8.884,9.232]`) by `+0.63m`, and octagonal lantern (`Y >= 5.44`) & hanging pendant (`Y = 5.66`) by `>= +0.21m`.
   - **Corner Parapet Balusters (`Arch_V4_Craft_Travertine`, `~400` tris)**: 5 square carved newel piers (`0.13 × 0.13m`, `z = 8.302..8.652m`) at `NW (-5.13, 7.73)`, `NE (-2.47, 7.73)`, `SW-North (-5.13, 5.48)` (`+0.17m` north of SW Bench), `SE-North (-2.47, 5.76)` (`+0.11m` north of Telescope sweep), and low `SE (-2.47, 5.06, z_top = 8.572m -> 0.31m` below Telescope tube & `+0.14m` clear of tripod feet), linked by turned stone balusters & top coping rails (`z = 8.59..8.63m`) along North (`X[-5.05,-2.55], Y = 7.73`), West (`X = -5.13, Y[5.56,7.65]`), and East (`X = -2.47, Y[5.84,7.65]`) edges (leaving South viewing front clear for Bench, Figure #14, Book-Owl & Telescope!).
5. **2 Warm Stone Bridge Lanterns flanking East Skywalk Abutments (`~360` tris | `180`t each)**:
   - Diagonally framing East Skywalk opposite Bollards #8/#9: Upper Crown NW abutment **`B(+3.95, +1.55, 2.552)` / `T(+3.95, 2.552, -1.55)`** (`0.25m` clear of Truss, `0.27m` clear of HQ Balustrade, `0.45m` clear of Boulder 11) and Lower Ridge SE abutment **`B(+5.60, +1.04, 1.652)` / `T(+5.60, 1.652, -1.04)`** (`0.33m` clear of 1TP RoadDeck, `0.41m` clear of Skywalk Truss, `0.95m` clear of Camera Tripod, `1.08m` clear of Bollard #9).
   - Parts: `0.20 × 0.20m` stepped dark-basalt plinth, 4 corner stone mullions & pyramidal hipped cap (`h = 0.58m`, `Arch_V4_Craft_Basalt`, `~312`t) + recessed warm 2500K optical prism (`Emissive_V4_Craft`, `~48`t).

### 2.2 HQ Roof Solar Louver Array & Bronze Weather-Station Dish (`build_hq_hub.py` edit | `~360` tris, `<= 400` cap, `+0` calls)
Appended directly into `bm_bronze`, `bm_sky_glass`, and `bm_soffit_led` inside `_build_cantilevered_roof()` (`roof_origin = B(0.40, -0.12, 5.12)`, deck top `world z = 5.380m` / `local z = +0.260m`), staying strictly within HQ footprint (`<= 6.8×5.2m`) and `peakY <= 6.20m` (`build_hq_hub.py` total `7,836 + 360 = 8,196 <= 12,000`):
- **Architectural Solar Louver Array (`~216` tris)**: World `X ∈ [-1.28, +1.08], Y ∈ [+0.98, +1.94], Z ∈ [5.382, 5.660]` (**Local `X ∈ [-1.68, +0.68], Y ∈ [+1.10, +2.06], Z ∈ [+0.262, +0.540]`**): twin longitudinal bronze mounting rails + `6` south-tilted (`22°`) framed louver fins (`bm_bronze`, `~168`t) + flush low-iron photovoltaic glass facets (`bm_sky_glass`, `~48`t). Clears skylight curb (`Y <= 0.50`) by `+0.48m`, chimney hood (`X <= -1.52`) by `+0.24m`, and `Pivot_HQ_Beacon` full `360°` spin (`center (2.20, 0.80), r = 0.363m -> X >= 1.83`) by `+0.75m`!
- **Bronze Weather-Station Parabolic Dish (`~144` tris)**: World center **`B(+2.88, -1.48, 5.382)`** (**Local `(+2.48, -1.36, +0.262)`**, `z_top = 5.92m <= 6.20m`): bolted circular flange, tapered bronze mast, azimuth yoke, 10-sided revolved parabolic dish (`r = 0.24m`, tilted `38°` SE skyward), and 3 slender feed-horn tripod struts (`bm_bronze`, `~132`t) + warm amber telemetry beacon ring (`bm_soffit_led`, `~12`t). Clears skylight (`X <= 1.75`) by `+0.89m`, `Pivot_HQ_Beacon` by `+2.04m`, and East/South fascia coping (`X <= 3.72, Y >= -2.54`) by `>= +0.58m`!

---

## 3. 4 Additional Grounded Architectural Maquette Figures (#13–#16 in `v2_figures.py` | `~+428` tris, `<= 500` cap, `+0` calls)

Appended to `FIGURE_SPECS` and merged into existing `Props_Maquette_Figures` (`Mat_Miniature_Enamel`, active `Color`, `0` unpainted loops, `GROUND_GAP = 0.002m`, `<= 15mm` raycast gap).

| # | ID & Pose | Blender `(bx, by, bz)` | Three.js `(tx, ty, tz)` | Yaw (rad) | Height / Seat Z | Outfit & Storytelling Prop (`~tris`) | Verified Clearances (`0` BVH overlap) |
| :-: | :--- | :--- | :--- | ---: | :--- | :--- | :--- |
| **13** | `13_east_photographer` (`stand`) | `(5.022, -0.167, 1.650)` | `(5.022, 1.650, +0.167)` | `+0.4700` | `0.62m` | `WARM_CEDAR_COAT` + `OCHRE_SCARF`, raised hands framing shot (`~104`t) | `0.480m >= 0.45m` behind `Pivot_1TP_CameraTripod (5.45, 0.05)` (`±0.22` sweep clear), `0.29m` clear `Boulder_14` |
| **14** | `14_rooftop_stargazer` (`sit`) | `(-4.660, +5.155, 8.300)` | `(-4.660, 8.300, -5.155)` | `-1.5708` | `0.60m` / `seat_z=8.542` | `INDIGO_HAORI` + `OCHRE_SCARF`, `head_pitch=-0.26` gazing at stars (`~112`t) | Centered on bench Slat 1 (`y ∈ [5.122,5.172]`, avoids `y=5.18` slat gap!), `2.0mm` seat & feet gaps, `0.31m` clear SW-N newel |
| **15** | `15_waterfall_hiker` (`stand`) | `(-11.420, -0.340, 1.650)` | `(-11.420, 1.650, +0.340)` | `+2.5500` | `0.62m` | `SAGE_JACKET` + `WARM_TERRACOTTA` scarf + slender cedar walking staff (`~112`t) | `>= 0.30m` south of stream kerb, `0.97m` west of Yukimi-dōrō W, `> 1.4m` clear of boulders, pines & cliff rim |
| **16** | `16_jetty_greeter` (`stand`) | `(+0.840, -7.720, 0.750)` | `(+0.840, 0.750, +7.720)` | `-2.1800` | `0.61m` | `WARM_TERRACOTTA` + `IVORY_LINEN` scarf, raised welcoming wave (`~100`t) | `0.52m` clear East Arch pier, `0.70m` clear Lamp E, `0.96m` clear Compass, `1.14m` clear Lifebuoy, `>= 1.93m` clear #01/#02 |

- **Self-test update (`v2_figures.py`)**: Load `v3_harbor_story`, `v3_arch_jewels`, `v3_coastal_flora`, and `v4_island_craft` in `_verify_in_full_scene()`; update total triangle assert from `<= 1500` to `<= 2000` (`1,496 + 428 = 1,924 <= 2,000`).

---

## 4. V4 Triangle Budget & Gate-A Verification Summary

| Module | Cap Delta | Target Raw | Mobile Eco | New Calls | Mandatory Standalone & Gate-A Assertions |
| :--- | ---: | ---: | ---: | ---: | :--- |
| `v3_coastal_flora.py` (edit) | 600 | +544 | +420 | +0 | `Mesh_Onsen_Waterfall` `320`t (`8×20`), UV0 `[0..1]^2` (`v=1.0` pool -> `0.55` lip -> `0.0` splash), bed gap `>= 22mm`, `0` BVH overlaps |
| `v4_island_craft.py` (new) | 2,500 | +2,280 | +2,280 | +0 | `Arch_V4_Craft_*` + `Emissive_V4_Craft` only; `0` non-manifold/degen/unpainted; Telescope `±0.52 rad` & Guitar `±0.08 rad` sweeps `0` overlaps |
| `build_hq_hub.py` (roof edit) | 400 | +360 | +360 | +0 | Merged into existing `Pivot_Roof_HQ_Cutaway` children (`4` kids unchanged); `peakZ <= 6.20m`; Beacon `360°` spin & `+3.6m` roof lift `0` overlaps |
| `v2_figures.py` (#13–#16) | 500 | +428 | +428 | +0 | Merged into `Props_Maquette_Figures` (`<= 2,000`t module cap); all 16 figures raycast gap `<= 5mm`, `d_codex >= 0.45m`, `0` BVH overlaps |
| **V4 Blender Total Delta** | **4,200** | **+3,612** | **+3,488** | **+0** | **Total raw `~77,714` tris (`+0` GLB calls, `0` opaque Physical exts, Mobile GLB `~2.08 MiB <= 2.45 MiB`, Mobile steady calls `108` -> `109` w/ Lanterns)** |
