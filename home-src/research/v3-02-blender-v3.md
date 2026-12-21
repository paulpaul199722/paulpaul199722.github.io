# V3 Blender 5.3 Modular Builders Specification (`v3-02-blender-v3`)

Coordinate law (`world_contract.json`): Blender Z-up `B(bx, by, bz)` maps via glTF `export_yup=True` to Three.js Y-up `T(bx, bz, -by)`. All new solid meshes MUST be closed manifold (`0` non-manifold edges, `0` faces `< 1e-7 m²`), have `UVMap` (`TEXCOORD_0`), and set active `Color` vertex attributes (`0` unpainted loops) on `Mat_Miniature_Enamel`. Total V3 addition: **`~8,292` raw tris (`<= 9,500` hard cap)**, Mobile Eco **`~7,620` tris** (`island_world_mobile.glb <= 2.25 MiB`), net GLB draw-call delta **`+3`** (`+2` `Pivot_HK_Junk`, `+1` `Mesh_Onsen_Waterfall`, **`+0`** across all static meshes via `optimize-glb.mjs` canonical sibling batching).

## 0. Pipeline & Canonical Material Merge Rules
- **Static batching (`+0` draw calls)**: Name static non-organic meshes `Props_V3_*`, `Arch_V3_*`, or `Emissive_V3_*` using ONLY existing canonical materials (`Mat_Travertine_Wall`, `Mat_Basalt_Plinth`, `Mat_Cedar_Slat`, `Mat_Oak_Deck`, `Mat_Bronze_Frame`, `Mat_Brass_Warm`, `Mat_Terracotta_Accent`, `Mat_Miniature_Enamel`, `Mat_Emissive_Warm`). `optimize-glb.mjs` `safeStaticSiblingMerge` merges them into existing root `Batch_Mat_*` nodes automatically.
- **Organic Mobile simplification**: Name basalt sea-stack & waterfall cliff meshes `Cliff_V3_*` (`Mat_Basalt_Plinth`, `Col_Terrain` or `Col_Props`). Matches `ORGANIC_SIMPLIFY_RE = ^Cliff` (Mobile `0.55×` `lockBorder: true`), gets `0.5` lightmap UV weight (`classify_uv_weight`), and merges into the existing `Mat_Basalt_Plinth__org` batch (`+0` calls).
- **Protected runtime nodes**: Add `Pivot_HK_Junk` to `world_contract.json` `ambientPivots`; place `Mesh_Onsen_Waterfall` (`Mat_Water_Onsen`) in `Col_Glass` (excluded from solid-manifold & lightmap checks, never merged) and add `Mesh_Onsen_Waterfall` to `NAMED_INTERACTIVE_NODES` (`worldLoader.ts`) & `PROTECTED_NODE_RE` (`optimize-glb.mjs`).
- **Assembler hook (`assemble_and_bake.py`)**: Append `v3_harbor_story.build_harbor_story`, `v3_arch_jewels.build_arch_jewels`, `v3_coastal_flora.build_coastal_flora` after `v2_codex_props.build_codex_props`.

---

## 1. `home-src/blender/v3_harbor_story.py` (`<= 2,200` tris | target `~1,824` tris)

### 1.1 `Pivot_HK_Junk` (`<= 360` tris, strictly `<= 2` child meshes, `+2` calls)
- **3rd Outer Harbor Orbit** (`ecologyAnim.ts` + `world_contract.json` `ambientPivots`): centered `(0, 0)`, **`rx = 22.8m, rz = 19.6m`**, `period = 94s`, `dir = +1` (counter-cruises Star Ferry `dir = -1`), **`phase0 = 3.05 rad`**.
  - Resting coords (exact on orbit at `t = 0`, zero jump): **Blender `(-22.70, -1.79, 0.0)` / Three.js `(-22.70, 0.0, +1.79)`** (frames left mid-ground West water in Overview at `ndc = (-0.77, +0.08)`).
  - Clearances: `+2.80..3.00m` radial outside Star Ferry (`19.8, 16.8`, `>= 2.13m` hull-to-hull), `>= 5.70m` outside Sailboat (`16.2, 13.9`), `>= 8.60m` outside island cliffs, `>= 4.42m` outside relocated SE buoy.
- **Silhouette & Mesh Spec** (bow local `+X`, stern `-X`, port `+Y` Blender, waterline `z = 0.0`, length `2.18m`, beam `0.68m`):
  - `HKJunk_Hull_Sails` (`Mat_Miniature_Enamel`, `~316` tris, active `Color`): 6-station lofted curved dark-teak hull (`#4A2E1E`, keel `-0.10m`, upswept bow sheer `+0.34m` at `x=+1.12`, raised transom poop deck `+0.38m` at `x in [-1.06, -0.54]`, ochre gunwale trim `#C89B54`, deck `#6E442A`); mid-aft cabin shell (`x[-0.62, -0.02], y[-0.21, 0.21], z[0.20, 0.46]`); 3 tapered masts (`x = +0.62` fore `h=1.22m` cant `+8°`, `x = +0.08` main `h=1.68m`, `x = -0.68` mizzen `h=1.04m` cant `-6°`); **3 closed thin-foil cambered crimson-terracotta battened lug sails** (`#A8382B`, `half_thick = 0.005m`, dark `#3A251A` bamboo batten ribs).
  - `Emissive_HKJunk_Lanterns` (`Mat_Emissive_Warm`, `~44` tris): glowing cabin window band (`x[-0.54, -0.10], y=±0.216, z=0.33`) + 2 octahedron hanging stern/bow lanterns (`(-1.04, 0.0, 0.48)` & `(+1.06, 0.0, 0.39)`).

### 1.2 Skiff Catenary Mooring Rope (`~308` tris, `+0` calls)
- Anchors South Jetty SE bronze cleat horn **`P0 = B(1.550, -9.350, 0.838)`** to `Pivot_Dock_Boat` bow mooring ring **`P1 = B(3.240, -10.600, 0.335)`** (2cm inboard of skiff bow stem `B(3.313, -10.650, 0.340)`, `T(3.24, 0.335, 10.60)`).
- **Zero-clip 3D catenary**: 12 segments, 6-sided closed tube (`r = 0.013m`) along `P(t) = lerp(P0, P1, t) + (+0.08, +0.10, -0.16) * sin(pi*t)` (`z_min = 0.335m > 0.26m` skiff gunwale & `> 0.0m` water; lateral bow-out clears port gunwale & jetty oak fender `x = 1.495`).
- Material: braided hemp vertex-colored `Props_V3_Harbor_Enamel` (`Mat_Miniature_Enamel`, `#C2A276` / `#AE8D62`, `~260` tris, includes cleat figure-8 turn + bow loop) + `Props_V3_Harbor_Brass` (`Mat_Brass_Warm`, `~48` tris) bow eye collar.

### 1.3 South Jetty Pierhead Entrance Arch (`~1,156` tris, `+0` calls)
- Placed cleanly across the South Quay apron framing the jetty threshold at **`Y = -8.02m`**, pillars centered at **`X = ±1.26m, Z_base = 0.750m`** (`Plinth_Tier_Pavers`, embedded `-4mm` to `0.746m`, `T(±1.26, 0.75, 8.02)`).
- **Verified clearances**: `>= 0.19m` from `Plinth_Seawall_Coping` (`|X| >= 1.55`), `>= 0.29m` from Hemp Coil #3 `(-0.84, -8.28)`, `>= 0.30m` from Bollard #7 `(-1.65, -8.25)`, `>= 0.31m` from Crate A `(-1.06, -8.56)`, `>= 0.32m` from Cleats `(±1.55, -8.45)`, `>= 0.62m` from Life-Ring Rack `(+1.12, -8.82)`, `> 1.05m` from Figures #01/#02, `> 1.50m` from `Pivot_Jetty_HarborBell`, `> 0.90m` radial from Compass Rose `(0, -7.25)`.
- **Dimensions & Parts**: twin `0.20 × 0.20m` fluted travertine piers rising `z = 0.75..2.63m` (`2.32m` clear walkway span, `1.88m` clear headroom), stepped classical HK pier pediment lintel `z = 2.63..2.98m` (`Arch_V3_Jetty_Travertine`, `Mat_Travertine_Wall`, `~580` tris); slim blackened-bronze inner segmental arch rib, cornice trim & pier plaque brackets (`Arch_V3_Jetty_Bronze`, `Mat_Bronze_Frame`, `~360` tris); warm brass crest finials (`Arch_V3_Jetty_Brass`, `Mat_Brass_Warm`, `~120` tris); twin suspended pierhead warm lamps at `(±1.04, -8.02, 2.48)` (`Emissive_V3_Jetty_ArchLanterns`, `Mat_Emissive_Warm`, `~96` tris).

### 1.4 SE Navigation Buoy Relocation (edit in `home-src/blender/v2_creatures.py`, `+0` tris)
- Update `BUOY_XY` from `(10.50, -12.50)` **`+1.803m` ENE** (`+1.50m E, +1.00m N`, bearing `33.7°` N of E) to **Blender `(12.00, -11.50, 0.0)` / Three.js `(12.00, 0.0, 11.50)`**.
- Verified clearances: `d_island = +4.64m`, **`d_sail = +1.63m`** outside Sailboat `(16.2, 13.9)`, **`d_ferry = -1.54m`** inside Star Ferry `(19.8, 16.8)` (dead-center of channel), `d_junk = -4.42m`, legacy `_edist` checks `-1.62m` / `-4.92m` (passes `v2_creatures.py` `min >= 1.40m` assert!), and lifts buoy right-and-upward cleanly clear of the Overview bottom HUD bar on Mobile (`302px` from bottom) & Blender/wide Overview shots.

---

## 2. `home-src/blender/v3_arch_jewels.py` (`<= 3,800` tris | target `~3,488` tris, `+0` calls)

Static meshes merged per canonical material (`Arch_V3_Jewels_*` in `Col_Props` + `Emissive_V3_Jewels` in `Col_Emissive`).

### 2.1 1TakePass East & West Viaduct Tunnel Portal Hoods (`~980` tris)
- Exact curved viaduct centerline (`build_west_wing.py` & `cutawayAndTraffic.ts`, `deck_z = 3.120m`):
  - **West Portal (`s = -0.88`)**: **Blender `(5.556, 2.228, 3.120)` / Three.js `(5.556, 3.120, -2.228)`**, `yaw = +18.33°` (`+0.3199 rad`).
  - **East Portal (`s = +0.88`)**: **Blender `(10.044, 2.228, 3.120)` / Three.js `(10.044, 3.120, -2.228)`**, `yaw = -18.33°` (`-0.3199 rad`).
- **Clearance envelope**: `Pivot_1TP_Bus` roof = `3.574m`, outer lateral edge `|u| = 0.502m`, viaduct parapets `|u| in [0.72, 0.886], z <= 3.63m`, piers at `s = ±0.82`.
  - Portal inner clear opening: **`|u| <= 0.715m`** (`+0.213m` lateral clearance outside Bus), **underside soffit `z = 3.760m`** (**`+0.186m >= 0.14m` above Bus roof** & `+0.13m` above parapet coping!).
  - Portal hood depth along spline tangent: `0.36m` (`s in [±0.84, ±0.98]`, terminating `+0.04m` clear of viaduct pier shafts at `s = ±0.82`!). Outer travertine cheek piers (`|u| in [0.896, 1.07]`) straddle parapet outer faces cleanly down to `z = 2.66m` (flush into girder flanks) with cantilevered sculpted travertine cornice (`z = 3.76..4.08m`, `Mat_Travertine_Wall`, `~620` tris), dark basalt inner tunnel shadow baffle cap at `|s| = 0.99` (`Mat_Basalt_Plinth`, `~72` tris), bronze reveal framing (`Mat_Bronze_Frame`, `~240` tris), and recessed warm overhead tunnel wash strips at `z = 3.745m` (`Mat_Emissive_Warm`, `~48` tris).

### 2.2 IELTS Library Tower Jewels (`~660` tris)
- **Exterior Corner Bronze Ties** (`Mat_Bronze_Frame`, `~240` tris): 12 sculpted wraparound bronze structural tie-straps (3 levels `z = 5.26, 6.44, 7.45m` × 4 travertine corner piers at `(-3.80 ± 1.22, 6.40 ± 1.22)`, protruding `12mm` proud of pier faces, clearing spandrels & cedar louvers `±1.54`).
- **Apex Lantern Hanging Brass Pendant** (`Mat_Brass_Warm` `~160` tris + `Mat_Emissive_Warm` `~36` tris): suspended under the South bay of the octagonal bronze lantern entablature (`z_ceil = 9.26m`) at **`B(-3.80, 5.66, 9.06)` / `T(-3.80, 9.06, -5.66)`** (`r = 0.065m`, `z = 8.95..9.25m`); distance to `Pivot_IELTS_Armillary` center `(-3.80, 6.40, 8.95)` is `0.748m` -> **`+0.213m` clear** of full `0.47m` swept armillary sphere & `0.395m` clear of lantern columns!
- **Rooftop Stargazing Bench** (`Mat_Cedar_Slat` `~156` tris + `Mat_Bronze_Frame` `~68` tris): seated at `Z_ROOF_DECK + 0.002 = 8.302m` on SW parapet at **`B(-4.66, 5.18, 8.302)` / `T(-4.66, 8.302, -5.18)`** (`0.84 × 0.26 × 0.24m`, slatted cedar top on twin bronze legs); clears `Pivot_IELTS_Telescope` `(-2.78, 5.38)` by **`1.64m`** and octagonal lantern columns by **`0.54m`**.

### 2.3 JP Onsen Courtyard Jewels (`~820` tris)
- **Bamboo Chōzuya Water Basin** (`~352` tris): seated on flat West Ridge (`z = 1.652m`) beside the SE torii path at **`B(-5.35, -0.18, 1.652)` / `T(-5.35, 1.652, +0.18)`** (`0.42 × 0.34m` carved `Mat_Basalt_Plinth` trough + `Mat_Cedar_Slat` bamboo kakehi spout, resting hishaku ladle & low cedar canopy frame + glossy deep-jade `Mat_Miniature_Enamel` `#2E6E72` water surface `+0` glass calls). Clears East Reed `(-6.15, 0.10)` by `0.60m`, Onsen plinth `Y >= 0.11` by `0.12m`, and East Torii column `(-5.78, 0.58)` by `0.81m`.
- **2 Sculpted Basalt Yukimi-dōrō Lanterns** (`Mat_Basalt_Plinth` `~320` tris + `Mat_Emissive_Warm` `~48` tris): 3-legged wide-brimmed snow-viewing lanterns (`h = 0.54m`, umbrella cap `r = 0.21m`) at **`B(-4.82, +0.48, 1.652)`** (east garden flank, `0.27m` clear of plinth, `0.50m` clear of Shrub E) and **`B(-10.25, -0.30, 1.652)`** (SW rotenburo overlook, `0.72m` clear of Boulder 07, `1.22m` clear of Reed W & Figure #07).
- **Torii Hanging Paper Chōchin Lantern** (`Mat_Miniature_Enamel` `#2A2623`/`#B83B2E` rims `~56` tris + `Mat_Emissive_Warm` ovoid paper glow `~44` tris): hung cleanly beneath torii `nuki` beam (`z = 2.859m`) at **`B(-6.22, +0.58, 2.685)` / `T(-6.22, 2.685, -0.58)`** (`r = 0.075m, z = 2.56..2.855m`), `+0.85m` above entry step and `+1.17m` below `Pivot_Roof_JP_Cutaway` (`z >= 4.03m`).

### 2.4 ChillPark HQ & West Deck Jewels (`~1,028` tris)
- **HQ East Terrace Café Pergola Trellis** (`Mat_Cedar_Slat` `~144` tris + `Mat_Bronze_Frame` `~72` tris): spans **`X in [2.90, 3.50], Y in [-2.26, -0.78]`**, deck base `z = 2.802m`, slatted cedar trellis beams at **`z = 4.46..4.56m`** (4 slim `0.036m` bronze posts at corners `(2.90/3.48, -2.26/-0.78)` + 7 cross-slats). Verified clearances: **`0.49m` below** `Pivot_Roof_HQ_Cutaway` soffit (`5.052m`, zero clash resting or lifting `+3.6m`), **`1.10m` above** Figures #03/#04 (`z <= 3.36m`), `60mm` clear of East curtain wall (`x = 2.82`) & East balustrade (`x = 3.56`), framing bistro `(3.18, -1.52)` cleanly!
- **Twin Potted Bonsai Planters** (`Mat_Basalt_Plinth` `~88` tris + `Mat_Oak_Deck` `~120` tris + `Mat_Miniature_Enamel` `#486443` clouds `~160` tris): symmetrically flanking HQ atrium entry steps on HQ Oak Deck at **`B(-0.86, -2.36, 2.802)`** & **`B(+1.66, -2.36, 2.802)`** (`0.16 × 0.16m` pot, canopy `r <= 0.11m, h = 0.44m`); `>= 44mm` clear of `Pivot_HQ_GlassDoor` handle (`y = -2.206`) across full `+1.35m` travel, `60mm` clear of South balustrade (`y = -2.50`), and cleanly above/behind Figure #05 `(+1.72, -2.92, 2.55)`.
- **Apothecary Hanging Botanical Fern Baskets** (`Mat_Terracotta_Accent` `~96` tris + `Mat_Bronze_Frame` `~48` tris + `Mat_Miniature_Enamel` `#4B6E48`/`#62875A` fronds `~128` tris): 4 baskets suspended directly from inner barrel-vault ribs (`y = -5.085, -3.815`) at **`B(-7.38/-5.42, -5.085/-3.815, 2.76..3.56m)`** (chains attach to rib underside `z = 3.56m`, baskets at `z = 2.76..2.98m`); `+0.22m` above side shelf bottles (`2.54m`), `+0.62m` clear of central herb rack (`X[-6.68, -6.12]`) & pendants (`x = -6.40`).
- **Workout East Terrace Plyo Box & Bronze Kettlebells** (`Mat_Cedar_Slat` `~64` tris + `Mat_Bronze_Frame` `~108` tris): grounded on flat East waterfront basalt terrace (`z = 0.752m`, `X[9.20, 9.86]`) — wooden 3-in-1 plyo box (`0.34 × 0.28 × 0.26m`) at **`B(9.52, -3.30, 0.752)`** & 3 graduated bronze kettlebells (`r = 0.055/0.065/0.075m`) at **`B(9.52, -2.86), (9.66, -2.98), (9.42, -2.98)`** (`z = 0.752m`); `>= 0.15m` clear of Oak Deck (`x = 9.20`), `>= 0.17m` clear of seawall coping (`x = 9.86`), `>= 0.57m` clear of Boulder 15 `(9.85, -4.75)`, `>= 0.38m` clear of Reed 15 `(9.85, -2.15)`.

---

## 3. `home-src/blender/v3_coastal_flora.py` (`<= 3,500` tris | target `~2,980` tris, `+1` call)

### 3.1 JP Onsen Thermal Cliff Waterfall (`~552` tris, `+1` call)
- **Corridor**: West Onsen ridge cliff edge at **`by = +0.35m` (`tz = -0.35m`)**, `>= 1.52m` south of Boulder 05 `(-10.75, 1.85)`, `>= 0.18m` clear of `Cliff_Basalt_Strata` `(-13.60, 1.60)`, `>= 1.80m` north of `Plinth_Brook_Channel`.
- **Basalt Spill Chute** (`Cliff_V3_Waterfall_Chute`, `Mat_Basalt_Plinth`, `Col_Props`, `~360` tris): carved dark-basalt overflow notch & twin wet flanking cliff cheek boulders straddling ridge lip `x in [-12.50, -13.18], y in [-0.08, +0.78], z = 1.44..1.74m` (embedded `-0.14m` cleanly into ridge rim).
- **`Mesh_Onsen_Waterfall`** (`Mat_Water_Onsen`, `Col_Glass`, `auto_uv=False`, `8×12` grid = **`192` tris**, **`+1` draw call** -> bound by `CP_Waterfall_Flow`): curved parabolic sheet sweeping from crest lip **`B(-13.12, +0.35, 1.58)`** out over cliff strata (`sea_shore_x = -13.85`) to sea splash impact **`B(-14.32, +0.35, -0.04)`** (width `0.62m` across `by in [+0.04, +0.66]`, spatial audio anchor **`T(-13.85, 0.78, -0.35)`**).
  - **Exact `[0..1]^2` UV0 (`UVMap`)**: `u = 0.0..1.0` across chute width (`by = +0.04 -> +0.66`), **`v = 1.0` at upper crest lip (`z = 1.58m`) -> `v = 0.0` at sea splash impact (`z = -0.04m`)**, matching `v3-03-vfx-lighting.md` (`v < 0.14` splash skirt, `v > 0.88` crest foam).

### 3.2 Two Offshore Coastal Sea-Stack Islets (`~1,568` tris, `+0` calls)
- Both strictly outside ALL 3 vessel orbits (`R > 24.5m > 23.0m`, `d_junk >= +4.75m` outside `rx=22.8, rz=19.6`, `>= 9.7m` clear of all 10 `cinemaTourWaypoints`, dipping to `bz = -1.60m` seafloor):
  - **NW Coastal Sea Stack (`T(-24.50, 0.0, -12.50)` / `B(-24.50, +12.50, 0.0)`, `R = 27.50m`, `d_junk = +5.45m`, Overview `ndc = (-0.33, +0.25)`)**: sculpted columnar volcanic basalt sea stack (`rx = 2.4m, ry = 1.9m, h = 2.65m`, `Cliff_V3_SeaStacks`, `Mat_Basalt_Plinth`, `~620` tris) crowned with a miniature vermilion coastal torii (`Props_V3_Coastal_Terracotta`, `Mat_Terracotta_Accent`, `h = 0.92m`, `~96` tris) + gnarled weathered coastal pine (`Props_V3_Coastal_Oak` trunk `~140` tris + `Props_V3_Coastal_Enamel` layered deep-pine pads `#3B583B`, `~96` tris).
  - **NE Coastal Sea Stack (`T(+6.80, 0.0, -23.60)` / `B(+6.80, +23.60, 0.0)`, `R = 24.56m`, `d_junk = +4.75m`, Overview `ndc = (+0.92, +0.10)`)**: stepped twin-spire basalt crag (`rx = 2.1m, ry = 1.7m, h = 2.35m`, `Cliff_V3_SeaStacks`, `~540` tris) crowned with a stacked volcanic stone cairn (`~48` tris) and subtle warm amber solar seamark finial (`Emissive_V3_Coastal_Seamark`, `Mat_Emissive_Warm`, `~28` tris).

### 3.3 Coastal Moss Terraces & Flowering Shrubs (`~860` tris, `+0` calls)
- 8 nestled basalt ledge flora clusters (`Props_V3_Coastal_Enamel`, `Mat_Miniature_Enamel` `#4E6B47` moss cushions + `#6A7A58` lichen + `#E8C4C0`/`#F2E9DB` coastal camellia blossom clusters `~660` tris; low basalt kerb stones in `Cliff_V3_SeaStacks` `~200` tris), each verified `>= 0.45m` clear of stairs, bridges, trees, boulders, shrubs, reeds, figures, and Codex props:
  1. SW Cove Rim `B(-6.25, -7.15, 0.75)` · 2. SE Cove Rim `B(+6.45, -7.05, 0.75)` · 3. East 1TP North Rim `B(+8.55, +5.85, 1.65)` · 4. NE Ridge Shelf `B(+2.15, +6.85, 1.65)` · 5. NW Apex North Ledge `B(-2.85, +8.85, 3.10)` · 6. West Onsen North Edge `B(-8.45, +5.55, 1.65)` · 7. SW Crown Flank `B(-3.28, -0.55, 2.55)` · 8. East Crown Shelf `B(+3.90, -0.95, 2.55)`.

---

## 4. Budget Summary & Standalone Gate Checklist

| Module | Cap Tris | Target Raw | Mobile Eco | New Calls | Key Verification Assert |
| :--- | ---: | ---: | ---: | ---: | :--- |
| `v3_harbor_story.py` (+ `v2_creatures.py`) | 2,200 | 1,824 | 1,824 | +2 | `Pivot_HK_Junk` `<=2` kids, `<=360`t, `0`mm drift; Buoy `min_edist >= 1.54m` |
| `v3_arch_jewels.py` | 3,800 | 3,488 | 3,488 | +0 | Portal soffit `3.76m` (`+186mm` > Bus `3.574m`); Pergola `< 5.052m`; `0` BVH overlaps |
| `v3_coastal_flora.py` | 3,500 | 2,980 | 2,308 | +1 | `Mesh_Onsen_Waterfall` UV0 `[0..1]^2` (`v:1->0`); Sea Stacks `R > 24.5m`, `d_junk > 4.7m` |
| **V3 Total Delta** | **9,500** | **8,292** | **7,620** | **+3** | `0` non-manifold, `0` degen, `0` unpainted enamel, Mobile GLB `~2.12 MiB <= 2.25 MiB` |
