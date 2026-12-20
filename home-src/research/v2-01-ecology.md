# V2-01 — Living Island Ecosystem Specification

> **Scope**: Engineering-ready V2 ecology spec for `/home/` (`ChillPark 3D Personal HQ Island`), 100% verified against `world_contract.json`, `build_terrain.py`, `build_hq_hub.py`, `build_east_wing.py`, `build_west_wing.py`, and `build_foliage_props.py`.
> **Coordinate Contract**: Three.js Y-up `(tx, ty, tz)` <-> Blender Z-up `(bx, by, bz) = (tx, -tz, ty)`.
> **Redlines**: Mobile Eco `<= 4.0 MiB` cold payload · `<= 120` draw calls · `<= 48` shader programs (`delta_progs == 0`) · `60 fps` active / `30 fps` idle · `0 B/frame` runtime heap allocations.

---

## 0. Shared Material, Draw-Call & Shader Budget Impact

Add **one** canonical non-lightmapped vertex-color material to `world_contract.json` (`materials.Mat_Miniature_Enamel`: `hex: "#FFFFFF"`, `roughness: 0.46`, `metallic: 0.06`, `lightmapped: false`, `vertexColors: true`, `family: "miniature"`). Update `worldLoader.ts` to skip lightmap patching whenever `contract.materials[rawMat.name]?.lightmapped === false`.

| Subsystem | Runtime / Asset Source | Draw Calls (Mob / Desk) | New Programs | Reclaimed V1 Calls |
| :--- | :--- | :---: | :---: | :---: |
| **1. Seagull Flock (`CP_Seagull_Flock`)** | Procedural `InstancedMesh` (`src/scene/ecology.ts`) | `+1` / `+1` | `+1` (`cp-seagull-v2`) | `0` |
| **2. Harbor Vessels (`Pivot_Star_Ferry`, `Pivot_Harbor_Sailboat`)** | Blender `Col_Pivots` (`Mat_Miniature_Enamel` + `Mat_Emissive_Warm`) | `+4` / `+4` | `+1` (`Mat_Miniature_Enamel`) | `0` |
| **2b. Vessel V-Wakes (`CP_Vessel_Wakes`)** | Procedural `InstancedMesh` (2 quads, shared `ShaderMaterial`) | `+1` / `+1` | `+1` (`cp-wake-v2`) | `0` |
| **3. Swimming Koi (`CP_Koi_School`)** | Procedural `InstancedMesh` (8 koi across 3 basins) | `+1` / `+1` | `+1` (`cp-koi-v2`) | `0` |
| **4a. HQ Chimney Smoke (`CP_Vapor_Mist` slot)** | Extended `aSeed.w` slot in `src/scene/particles.ts` | **`+0`** / **`+0`** | **`+0`** | `0` |
| **4b. Onsen Noren (`Pivot_JP_Noren`)** | Split from static `JP_Terracotta_Noren_Torii` (`Mat_Terracotta_Accent`) | `+1` / `+1` | **`+0`** | `0` |
| **4c. 1TP Traffic (`Pivot_1TP_Bus`, `Pivot_1TP_Taxi`)** | Blender `Col_Pivots` (`Mat_Miniature_Enamel` + `Mat_Emissive_Warm`) | `+4` / `+4` | **`+0`** (reuses enamel) | **`-3`** (merge V1 `Pivot_1TP_Car` `5->2`) |
| **4d. Zao Gondola B (`Pivot_JP_RopewayCar_B`)** | Blender `Col_Pivots` (`Mat_Miniature_Enamel` + `Mat_Emissive_Warm`) | `+2` / `+2` | **`+0`** (reuses enamel) | **`-2`** (merge V1 `RopewayCar` `4->2`) |
| **Total V2 Ecology Net Delta** | — | **Net `+9`** (`+14` gross `-5` reclaimed) | **`+4`** (`15 -> 19 / 48`) | **`-5`** |

---

## 1. Gliding Seagull Flock (`CP_Seagull_Flock`)

- **Container**: Single `THREE.InstancedMesh` (`Desktop count = 10`, `Mobile Eco count = 6`, `frustumCulled = false`, `castShadow = false`, `receiveShadow = false`, `1` draw call).
- **Mesh Spec (`Mesh_Seagull`, `88 tris <= 120 tris`)**: Built procedurally in `src/scene/ecology.ts` (`0 B` GLB impact), facing `+Z` with wings along `±X`:
  - Fusiform torso (`24 tris`, length `0.38m`, width `0.09m`), wedge tail fan (`8 tris`), tapered beak (`8 tris`), gull-cambered swept wings (`48 tris`, wingspan `0.78m`, inner/outer wrist bend at `|x| = 0.19m`).
  - Vertex `COLOR_0`: alabaster torso/underside `#F0EDE6`, slate-grey mantle `#737F8A`, charcoal wingtips `#2A2E34`, ochre beak `#D89A3C`.
- **Coastal Soaring Orbits (`y = 7.5..13.5m`, `r = 13..22m`)**: Strictly outside `r = 13.0m`, clearing the tallest island feature (`ielts8` Library Tower spire at `threePos [-3.8, 9.80, -6.4]`, `r = 7.44m`) by `>= 5.5m` and all tree crowns (`y <= 6.3m`). First `6` rows (`id 0..5`) span full azimuth & altitude so Mobile Eco (`count = 6`) stays balanced:

| Id | Tier | Center `(cx, cz)` | Semi-Axes `(rx, rz)` | Base `y` (`m`) | Bob `±dy` | Dir & Period (`s`) | Phase (`rad`) | Scale |
| :-: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0` | Mob+Desk | `(0.0, 0.0)` | `(15.6, 13.8)` | `9.2` | `0.75` | CCW `34s` | `0.30` | `1.04` |
| `1` | Mob+Desk | `(-0.8, -0.4)` | `(18.2, 16.0)` | `10.8` | `0.90` | CCW `41s` | `1.65` | `0.96` |
| `2` | Mob+Desk | `(0.6, 0.5)` | `(14.4, 13.2)` | `8.1` | `0.60` | CW `31s` | `2.85` | `1.00` |
| `3` | Mob+Desk | `(-0.4, 0.6)` | `(20.8, 18.4)` | `12.1` | `0.85` | CCW `47s` | `3.95` | `1.08` |
| `4` | Mob+Desk | `(0.5, -0.6)` | `(17.0, 15.2)` | `9.9` | `0.70` | CW `38s` | `5.10` | `0.92` |
| `5` | Mob+Desk | `(-1.0, 0.2)` | `(21.8, 19.6)` | `12.9` | `0.60` | CCW `52s` | `0.95` | `1.02` |
| `6` | Desk Only | `(0.2, 0.4)` | `(13.8, 13.1)` | `7.9` | `0.40` | CCW `29s` | `2.15` | `0.94` |
| `7` | Desk Only | `(-0.6, -0.8)` | `(19.4, 17.2)` | `11.4` | `0.80` | CW `44s` | `4.55` | `1.05` |
| `8` | Desk Only | `(0.8, 0.0)` | `(16.4, 14.6)` | `8.8` | `0.65` | CCW `36s` | `5.75` | `0.90` |
| `9` | Desk Only | `(-0.2, 0.8)` | `(21.4, 18.8)` | `12.6` | `0.75` | CW `49s` | `3.30` | `1.00` |

- **Wing Flap & Bank Kinematics (`cp-seagull-v2`)**: CPU writes `instanceMatrix` (`<= 10` birds, `< 0.01ms`, pre-allocated scratch `Matrix4`/`Quaternion`/`Vector3`) with heading tangent `atan2(vx, vz)` and inward turn bank `roll = ±0.24 rad`. Non-lightmapped `MeshStandardMaterial({ roughness: 0.78, metalness: 0.0, vertexColors: true })` injects `aFlapPhase` (`InstancedBufferAttribute`) into `#include <begin_vertex>`:
  ```glsl
  float wSpan = abs(transformed.x); // 0 on torso, up to 0.39m at wingtip
  float glideGate = smoothstep(0.25, 0.75, sin(uTime * 0.42 + aFlapPhase * 12.566));
  float flap = sin(uTime * 3.8 + aFlapPhase * 6.283) * mix(0.05, 0.32, glideGate);
  transformed.y += flap * pow(wSpan * 2.56, 1.35) - 0.035 * (1.0 - glideGate) * wSpan;
  ```
- **Diurnal / Weather Behavior**: Above `uWeather.z > 0.6` (heavy rain) or midnight (`uEnvWeights.z > 0.7`), smooth-damp bird radius outward `+2.5m` and slow wingbeats (`× 0.75`) so silhouettes stay serene rather than frantic.

---

## 2. Harbor Maritime Vessels & Shared V-Wake System

Island plinth (`iso = +0.28`, `build_terrain.py`) reaches max radius `15.18m` (West Onsen cliff `(-13.6, 1.6)` reaches `15.59m`; South Jetty reaches `tz = +11.66m`; `Pivot_Dock_Boat` moored at `threePos [2.2, 0.04, 10.2]`, `2.4m` hull). Both new vessels run on **strictly disjoint concentric outer ellipses** inside `r = 18..24m`, guaranteeing `>= 3.20m` hull-center separation (`> 2.2m` clear water gap when passing!) and zero island/dock collisions.

### Vessel Specs & Rest Pivots (`Col_Pivots`, registered in `world_contract.json -> ambientPivots`)
1. **`Pivot_Star_Ferry`** (`~3.4m` Hong Kong Star Ferry architectural miniature, `<= 420 tris`, `2` draw calls):
   - **Dimensions (local space, bow `+X`, waterline `z=0` Blender / `y=0` Three.js)**: Length `3.40m` (`x ∈ [-1.70, +1.70]`), Beam `1.05m` (`y ∈ [-0.525, +0.525]`), Draft `-0.18m`, Roof Deck `+0.92m`, Funnel Top `+1.28m`.
   - **Silhouette & `COLOR_0` Livery (`Ferry_Hull_Enamel`, `Mat_Miniature_Enamel`)**: Double-ended symmetrical HK Star Ferry hull with dark forest-green lower hull `#1F4D3A`, smoked-oak rubbing strake `#6B4B32`, ivory-cream upper saloon & open promenade stanchions `#F2EAD8`, recessed dark-bronze bridge windows `#23272A`, fore/aft wheelhouses, and central cream/black/brass smokestack (`#F2EAD8` / `#1E2228` / `#C9A45C`).
   - **Night Glow (`Emissive_Ferry_Cabins`, `Mat_Emissive_Warm`)**: Continuous warm 2500K lower/upper saloon window ribbons + bow/stern riding lamps.
   - **Closed Spline Orbit**: Center `threePos [-0.8, 0.0, 0.0]`, `rx = 22.8m`, `rz = 21.4m` -> `r ∈ [21.29, 23.60]m` · `min_SDF = 8.55m` · `min_dist_DockBoat = 10.86m` · **CCW**, period **`78s`** (`~1.77 m/s` miniature cruise).
   - **Rest Pivot (`theta = 0.72 rad`, SE foreground hero lane)**: `threePos: [16.34, 0.0, 14.11]` · `blenderPos: [16.34, -14.11, 0.0]`.
2. **`Pivot_Harbor_Sailboat`** (`~2.2m` coastal sloop miniature, `<= 300 tris`, `2` draw calls):
   - **Dimensions (local space, bow `+X`, waterline `0`)**: Length `2.20m` (`x ∈ [-1.05, +1.15]`), Beam `0.78m`, Draft `-0.22m`, Mast Tip `+2.35m`.
   - **Silhouette & `COLOR_0` Livery (`Sailboat_Hull_Sail`, `Mat_Miniature_Enamel`)**: Pointed cedar/mahogany sheer hull `#7A4E31`, ivory waterline boot-stripe `#F2EAD8`, smoked-oak cockpit bench, blackened-bronze mast & boom `#2A2623`, gently cambered cream mainsail + foresail jib `#F5EFE2` (solid 10mm cambered foil, closed manifold).
   - **Night Glow (`Emissive_Sailboat_Lantern`, `Mat_Emissive_Warm`)**: Masthead riding light + twin warm cabin portholes.
   - **Counter-Orbit**: Center `threePos [-0.8, 0.0, 0.0]`, `rx = 19.4m`, `rz = 18.2m` -> `r ∈ [18.07, 20.20]m` · `min_SDF = 5.17m` · `min_dist_DockBoat = 7.65m` · **CW** (opposite Star Ferry), period **`64s`** (`~1.84 m/s`), plus gentle windward heel (`roll = 0.09..0.16 rad` modulated by `uWeather.w`).
   - **Rest Pivot (`theta = 2.35 rad`, SW foreground harbor)**: `threePos: [-14.44, 0.0, 12.95]` · `blenderPos: [-14.44, -12.95, 0.0]`.
- **Synced Swell Bobbing**: Both pivots evaluate the exact 2-sine swell formula from `waterShader.ts` (`w1 = sin(x*0.24 + z*0.19 + t*1.05)`, `w2 = cos(x*0.17 - z*0.29 + t*0.82)`) for heave `ty` + subtle pitch (`±0.025 rad`) and roll (`±0.035 rad`).

### Shared V-Shaped Wake Ripple Quads (`CP_Vessel_Wakes`, 1 Draw Call)
- **Mesh**: Single `THREE.InstancedMesh` (`PlaneGeometry(1, 1, 1, 6)` rotated `-PI/2`, `count = 2`, `1` draw call, `frustumCulled = false`, `renderOrder = 1`). Instance `0` trails Star Ferry stern (`width 2.2m × length 5.6m`, offset `-3.9m` aft); Instance `1` trails Sailboat stern (`width 1.4m × length 3.8m`, offset `-2.7m` aft).
- **Shader (`customProgramCacheKey: 'cp-wake-v2'`)**: `transparent: true`, `depthWrite: false`, `polygonOffset: true` (`factor: -2, units: -2`). Vertex shader lifts each vertex by `evalOceanSwell(wp.xz, uTime, uWeather.w) + 0.028` so wakes hug waves with **0 z-fighting**. Fragment shader evaluates a dual-arm Kelvin `19.5°` V-chevron (`float arm = abs(abs(uv.x * 2.0 - 1.0) - (0.14 + uv.y * 0.72));`), modulated by scrolling transverse wavelets `0.5 + 0.5 * sin(uv.y * 20.0 - uTime * 4.8 + arm * 8.0)`, faded by `smoothstep(0.0, 0.14, uv.y) * (1.0 - smoothstep(0.45, 1.0, uv.y))`, tinted identically to shoreline foam (`uHorizonColor * 0.42 + vec3(0.58) * uWaterIrradiance`, max alpha `0.38`) so wakes darken naturally at midnight.

---

## 3. Swimming Koi Schools (`CP_Koi_School`)

- **Container**: Single `THREE.InstancedMesh` (`count = 8` on both Desktop & Mobile Eco, `1` draw call, `castShadow = false`, `receiveShadow = false`, `renderOrder = 0` so fish render cleanly beneath transparent `Mat_Water_Onsen` at `renderOrder = 1`).
- **Mesh Spec (`Mesh_Koi`, `64 tris`)**: Built procedurally in `src/scene/ecology.ts` facing `+Z`, nose at `+0.5L`, forked caudal tail at `-0.5L`, tapered dorsal silhouette + paired pectoral fins. Base vertex color `#F6F2EA` modulated per instance via `setColorAt()` across 4 Nishikigoi varieties: Kohaku `#E04A2B`, Yamabuki Gold `#E5A93B`, Showa Calico `#C93B2B`, Platinum `#E8ECEF`.
- **Audited Real Pool Cavities & Zero-Clipping Figure-8 Paths** (`x = cx + rx·sin(t)`, `z = cz + rz·sin(2t)`, heading `atan2(rx·cos(t), 2·rz·cos(2t))`):

| Basin & Source Audit | Clear Interior Cavity (Three.js XZ) | Water / Bed `ty` | Koi Count & Size | Figure-8 Center `threePos` / `blenderPos` | Semi-Axes `(rx, rz)` | Verified Min Clearance |
| :--- | :--- | :---: | :---: | :--- | :---: | :--- |
| **`/jp/` Onsen Rotenburo** (`build_east_wing.py:131-148,262`) | `tx ∈ [-9.83, -8.07]`, `tz ∈ [-1.73, -0.43]`; Shishi basin `r=0.27m` at `(-9.10, -0.75)` | Surface `2.090..2.120` · Light top `1.950` | `4` (`0.22m L × 0.036m H`) | `[-8.76, 2.055, -1.38]` / `[-8.76, 1.38, 2.055]` | `(0.48, 0.16)` | **`+80mm`** curbs · **`+90mm`** shishi basin · **`-17mm`** under water |
| **`/pillsreminder/` West Basin** (`build_west_wing.py:610-652,761`) | `tx ∈ [-8.31, -7.25]`, `tz ∈ [5.92, 6.56]` (west of 3 stepping stones `tx ∈ [-7.25, -5.52]`) | Surface `0.865` · Bed `0.810` | `2` (`0.20m L × 0.030m H`) | `[-7.78, 0.838, 6.24]` / `[-7.78, -6.24, 0.838]` | `(0.34, 0.14)` | **`+80mm`** rim & Stone 1 · **`+13mm`** above bed · **`-12mm`** under water |
| **`/pillsreminder/` East Basin** (`build_west_wing.py:610-652,761`) | `tx ∈ [-5.52, -4.49]`, `tz ∈ [5.92, 6.56]` (east of Stone 3 `tx = -5.52`) | Surface `0.865` · Bed `0.810` | `2` (`0.20m L × 0.030m H`) | `[-5.005, 0.838, 6.24]` / `[-5.005, -6.24, 0.838]` | `(0.33, 0.14)` | **`+80mm`** rim & Stone 3 · **`+13mm`** above bed · **`-12mm`** under water |

- **Tail Wiggle (`cp-koi-v2`)**: Non-lightmapped `MeshStandardMaterial({ roughness: 0.28, metalness: 0.02, vertexColors: true })` injecting `aSwimPhase` (`InstancedBufferAttribute`) into `#include <begin_vertex>`:
  ```glsl
  float tailW = clamp((-transformed.z + 0.035) * 5.4, 0.0, 1.0);
  transformed.x += sin(uTime * 8.2 + aSwimPhase * 6.283 + transformed.z * 26.0) * 0.017 * tailW * tailW;
  ```
- **Staggered Periods & Phases**: Onsen `[13.0s, 14.5s, 15.8s, 13.8s]` @ phases `[0.00, 1.57, 3.14, 4.71]`; Pills West `[11.5s, 12.8s]` @ `[0.40, 3.54]`; Pills East `[12.0s, 13.4s]` @ `[1.10, 4.24]`.

---

## 4. Ambient Architectural Life

### 4.1 HQ Basalt Chimney Curling Hearth Smoke (`0` Extra Draw Calls / `0` Extra Programs)
- **Audited Anchor (`build_hq_hub.py:194-240`)**: `HQ_Basalt_Chimney` shaft top at `bz = 5.895m`, rain hood cap at `bz = 6.117m`, spark-arrestor louver gap at `bz ∈ [5.94, 6.08]m`. Exact flue exit: **Three.js `[-2.03, 6.08, 0.35]`** / **Blender `[-2.03, -0.35, 6.08]`** (jitter `±0.13m` XZ, `±0.03m` Y).
- **Slot Extension in `src/scene/particles.ts` (`CP_Vapor_Mist`)**: Expand pool counts `VAPOR_DESKTOP: 84 -> 108` (`36` Onsen / `30` Chimney / `42` Mist) and `VAPOR_MOBILE: 40 -> 54` (`18` Onsen / `16` Chimney / `20` Mist), interleaved `i % 3` (`0` = Onsen `aSeed.w ∈ [0.00, 0.33)`, `1` = Chimney `aSeed.w ∈ [0.35, 0.65)`, `2` = Coastal Mist `aSeed.w ∈ [0.67, 1.00)`).
- **Uniform & Kinematics**: Upgrade `uVaporWeights` from `vec2` to `vec3(steamW, mistW, smokeW)`. Chimney branch uses slow helical drift (`life = fract(phase + uTime * (0.068 + speed * 0.044))`), vertical rise `+3.5m` (`y = 6.08 -> 9.58m`), leeward bend `uWindDir * pow(life, 1.35) * (0.95 + uWeather.w * 1.45)`, size `0.24 -> 1.15m`, and warm-grey charcoal-ivory tint with subtle 2500K ember under-glow for `life < 0.25` at night. `smokeW`: `0.38` Summer / `0.62` Spring-Autumn / `0.95` Winter, `× 1.25` dusk-night, `× 1.20` on HQ focus, `× 0.45` heavy rain.

### 4.2 Swaying Terracotta Noren Banner (`Pivot_JP_Noren`)
- **Audited Anchor (`build_east_wing.py:158, 238-241`)**: Split the 3 terracotta noren panels (`0.28 × 0.022 × 0.52m` each) out of static `JP_Terracotta_Noren_Torii` and parent to **`Pivot_JP_Noren`** (`Mat_Terracotta_Accent`, `+1` draw call, `0` programs).
- **Exact Top-Bar Hinge**: **Three.js `[-7.22, 3.83, -1.50]`** / **Blender `[-7.22, 1.50, 3.83]`** (eave tie-beam soffit sits at `z = 3.88m`, giving `+50mm` clean clearance). Local mesh panels center at `x ∈ {-0.31, 0.0, +0.31}`, `y = 0`, Blender `z = -0.26m` (hanging downward).
- **Motion**: Continuous gentle breeze sway around local X: `rx = (0.055 + 0.065 * uWeather.w) * (sin(t * 1.65) + 0.35 * sin(t * 3.1 + 0.8))`, damped flutter pulse `+0.14 rad` when `/jp/` mechanic triggers.

### 4.3 Multi-Car 1TakePass Overpass Loop (`Pivot_1TP_Car`, `Pivot_1TP_Bus`, `Pivot_1TP_Taxi`)
- **Audited Viaduct Spline (`build_west_wing.py:100-185, 305-339`)**:
  - Centerline `s ∈ [-1, 1]`: **Three.js** `tx(s) = 7.80 + 2.55·s`, `tz(s) = -2.60 + 0.48·s²`, `ty_deck = 3.12m` (pivot axle/frame `ty = 3.18m`).
  - Unit tangent `T(s) = normalize(2.55, 0, 0.96·s)`, North/Left normal `N_L(s) = normalize(0.96·s, 0, -2.55)` (`+Y` Blender / `-Z` Three.js).
  - Clear deck width between travertine parapets = **`1.44m`** (`u ∈ [-0.72, +0.72]m`). Signal gantry housing bottom at `ty = 3.82m` -> **`0.70m` vertical headroom**.
- **HK Left-Hand Dual Lanes (`u = ±0.34m`, `>= 0.20m` opposing gap, `>= 0.13m` parapet margin)**:
  1. **`Pivot_1TP_Car`** (V1 Silver Coupe, `1.16 × 0.50 × 0.38m`, optimize `5 -> 2` meshes using `Mat_Miniature_Enamel` + `Mat_Emissive_Warm`): rest contract `threePos [7.80, 3.18, -2.60]`, cruises **Eastbound `+X` (`u = +0.34m`)**, period `11.0s`, phase `0.00`.
  2. **`Pivot_1TP_Taxi`** (HK Urban Crimson Red `#B83227` / Silver Roof `#DDE2E6` + glowing `TAXI` roof lamp, `1.12 × 0.46 × 0.38m`, `<= 220 tris`, `2` draw calls): rest at `s = -0.50` -> **Three.js `[6.462, 3.18, -2.814]`** / **Blender `[6.462, 2.814, 3.18]`**, cruises **Eastbound `+X` (`u = +0.34m`)**, period `11.0s`, phase `0.50` (always half-span behind Coupe!).
  3. **`Pivot_1TP_Bus`** (HK Double-Decker Champagne-Gold `#D6BA82` & Terracotta `#B85136`, `1.38 × 0.46 × 0.56m`, top `ty = 3.68m <= 3.82m` -> `+140mm` gantry clearance, `<= 260 tris`, `2` draw calls): rest at `s = +0.35` facing `-X` -> **Three.js `[8.648, 3.18, -2.204]`** / **Blender `[8.648, 2.204, 3.18]`**, cruises **Westbound `-X` (`u = -0.34m`)**, period `14.0s`.
- **Loop & Interaction**: Continuous calm viaduct loop with portal scale envelope `smoothstep(0.94, 0.76, abs(s))` so vehicles enter/exit viaduct abutments cleanly with zero teleport pops. Clicking `/1takepass/` turns `Emissive_1TP_Signal` amber -> emerald (`#34D399`) and boosts Eastbound velocity `× 1.85` for `4.6s`.

### 4.4 Counter-Gliding Zao Ropeway Gondola (`Pivot_JP_RopewayCar_B`)
- **Audited Twin-Cable Upgrade (`build_east_wing.py:150, 223-234, 280-313`)**: Keep existing Cable A at `by = 3.55` (`tz = -3.55`), `bz = 4.95` and `Pivot_JP_RopewayCar` untouched at `threePos [-7.60, 4.85, -3.55]` (optimize child meshes `4 -> 2` using `Mat_Miniature_Enamel` + `Mat_Emissive_Warm`). Widen both bronze pylon top cross-arms north to `by ∈ [3.38, 4.22]` (`bx = -9.55, -5.65`), add parallel return brass cable B at `by = 4.05` (`tz = -4.05`), `bz = 4.95`.
- **`Pivot_JP_RopewayCar_B` (`2` draw calls, `<= 180 tris`)**: **Three.js `[-7.60, 4.85, -4.05]`** / **Blender `[-7.60, 4.05, 4.85]`**. Identical `0.46 × 0.32m` cabin silhouette (ivory-terracotta twin livery), giving **`0.18m` daylight passing gap** from Gondola A (`by ∈ [3.39, 3.71]` vs `[3.89, 4.21]`) and **`0.30m` clearance** south of the IELTS Apex cliff (`by = 4.508`).
- **Motion**: Continuous gentle ambient counter-glide (`dxA = +1.45·sin(t * 2π / 24)`, `dxB = -dxA`) with spring-damped pendulum sway `rz = clamp(-ax * 0.022, -0.14, 0.14)` around the cable clamp; `/jp/` trigger adds synchronized brisk full-span pass (`±1.60m`).

---

## 5. Wave 3 & Wave 4 Builder Integration Checklist

- **New `world_contract.json` `ambientPivots` entries**: `Pivot_Star_Ferry`, `Pivot_Harbor_Sailboat`, `Pivot_JP_Noren`, `Pivot_JP_RopewayCar_B`, `Pivot_1TP_Bus`, `Pivot_1TP_Taxi` (plus `materials.Mat_Miniature_Enamel`).
- **Blender (`build_v2_ecology.py` + small edits to `build_east_wing.py` & `build_west_wing.py`)**: All solid vessel/vehicle meshes manifold (`0` non-manifold edges, `0` degenerate faces), pivot drift `<= 0.001m`, unit scale `[1, 1, 1]`.
- **Three.js (`src/scene/ecology.ts`, `particles.ts`, `landmarkAnim.ts`, `worldLoader.ts`)**: `0` per-frame heap allocations; pre-warm `CP_Seagull_Flock`, `CP_Koi_School`, and `CP_Vessel_Wakes` before `renderer.compileAsync`; assert Mobile Eco steady draw calls `<= 120`, programs `<= 48`, `delta_progs === 0`.
