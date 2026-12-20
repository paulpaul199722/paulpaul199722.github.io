# 02 — Blender 5.3.0 Procedural Architecture & Dual-Tier Baking Pipeline

> **Verified Stack**: `/opt/homebrew/bin/blender` `5.3.0` (Apple M4 Pro 20-core Metal GPU, NumPy `2.3.4`), `@gltf-transform/cli` + SDK `4.5.1`, `meshoptimizer` `1.3.0`, `sharp` `0.34.5`, Three.js `0.187.0`.
> **Perf Redlines**: Desktop Ultra GLB `<= 4.5 MB` + 2K WebP lightmap (`<= 0.95 MB`) · Mobile Eco GLB `<= 2.2 MB` + 1K WebP lightmap (`<= 0.35 MB`) · Mobile cold payload `<= 4.0 MB` · Strict `TEXCOORD_1` (`uv1`) parity · `0` non-manifold/z-fighting/floating meshes · Exact named `Pivot_*` nodes.

---

## 1. Verified Blender 5.3.0 `bpy` API Idioms & Breaking Changes (vs 4.x)

Every API below was verified directly against local Blender `5.3.0` (`02f0899d78e3`):

| Subsystem | 4.x Legacy (Breaks / Warns in 5.3) | Verified Blender 5.3.0 Production Idiom |
| :--- | :--- | :--- |
| **Compositor & OIDN** | `scene.node_tree`, `CompositorNodeComposite`, `scene.use_nodes`, `scene.compositing_node_group` (deprecated for 6.0), `denoise.use_hdr` / `denoise.prefilter` props | `eff = scene.compositor_effects.new("OIDN"); eff.node_group = ng` (`CompositorNodeTree`); create output socket via `ng.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")` + `NodeGroupOutput`. On `CompositorNodeDenoise`, configure **input sockets**: `dn.inputs["HDR"].default_value = True`, `dn.inputs["Prefilter"].default_value = "Accurate"` (`'None'\|'Fast'\|'Accurate'`), `dn.inputs["Quality"].default_value = "High"` (`'Follow Scene'\|'High'\|'Balanced'\|'Fast'`). Run with `scene.render.compositor_device = "CPU"` + `view_transform = "Raw"` into 32-bit `OPEN_EXR`. |
| **Output File Node** | `base_path`, `file_slots` | `directory`, `file_name`, `file_output_items` (or direct `scene.render.filepath` with `write_still=True`). |
| **Auto-Smooth / Normals** | `mesh.use_auto_smooth = True` (`AttributeError`), `type='SMOOTH_BY_ANGLE'` (not a built-in modifier enum) | `bpy.ops.object.shade_smooth_by_angle(angle=math.radians(32), keep_sharp_edges=True)` OR modifier stack: `BEVEL` (`width=0.012`, `segments=2`, `limit_method="ANGLE"`, `angle_limit=math.radians(35)`, `harden_normals=True`, `use_clamp_overlap=True`) followed by `WEIGHTED_NORMAL` (`mode="FACE_AREA"`, `keep_sharp=True`). |
| **Render Engine & GPU** | `BLENDER_EEVEE_NEXT` (reverted to `BLENDER_EEVEE` in 5.0), `denoiser='OPTIX'` (invalid on macOS) | `scene.render.engine = "CYCLES"`; `prefs = bpy.context.preferences.addons["cycles"].preferences`; `prefs.compute_device_type = "METAL"; prefs.get_devices()`; enable GPU device only (`d.use = (d.type == "METAL")`); `scene.cycles.device = "GPU"`; `scene.cycles.denoiser = "OPENIMAGEDENOISE"`. Beauty shots use `view_transform = "AgX"`; linear bake buffers use `"Raw"`. |
| **Principled BSDF & Mats** | `mat.use_nodes = True` (emits 6.0 `DeprecationWarning` — `bpy.data.materials.new()` already creates `node_tree` with `Principled BSDF` + `Material Output`), legacy `Specular`/`Coat` names | Read `bsdf = mat.node_tree.nodes["Principled BSDF"]` directly. Verified 5.3 sockets: `Base Color`, `Metallic`, `Roughness`, `IOR`, `Alpha`, `Thin Wall`, `Normal`, `Specular IOR Level`, `Specular Tint`, `Transmission Weight`, `Coat Weight`, `Coat Roughness`, `Sheen Weight`, `Sheen Roughness`, `Emission Color`, `Emission Strength`. Keep opaque non-glass materials free of Coat/Sheen/Specular overrides so glTF stays pure `MeshStandardMaterial`. |
| **glTF 2.0 Exporter** | `use_mesh_modifiers=True` (removed), `export_format='GLB'` w/ built-in Meshopt | `bpy.ops.export_scene.gltf(filepath=..., export_format="GLB", export_apply=True, export_yup=True, export_texcoords=True, export_normals=True, export_tangents=False, export_materials="EXPORT", export_image_format="AUTO", export_vertex_color="MATERIAL", export_attributes=False, export_extras=True, export_unused_images=False, export_unused_textures=False, export_original_specular=False, export_meshopt_compression_enable=False)`. Compress downstream in Node SDK for dual Ultra/Eco control. |
| **`bmesh` Architecture** | Unclamped bevels, duplicate verts, ungrounded Z | Always run `bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)` + `bmesh.ops.recalc_face_normals(bm, faces=bm.faces)`; pass `clamp_overlap=True` on `bmesh.ops.bevel`; separate inlays/trim/glazing by `>= 0.0025m` (zero coplanar faces); project `UVMap` box/planar UVs before `bm.to_mesh(me)`. |

---

## 2. Modular 5-Builder Architecture -> `assemble_and_bake.py`

All Python builders read one shared layout & naming contract **`home-src/blender/island_contract.json`** (mirrored in `home-src/src/scene/islandContract.ts`) and import **`home-src/blender/common_kit.py`** (canonical PBR material factory, NumPy 2.3.4 procedural tile/atlas generators, `bmesh` architectural primitives, `create_pivot(name, world_pos, col)` helper, and `UVMap` projection utilities).

| Script | Owns (Collections & Geometry) | Named Animated Pivots (`Col_Pivots`, exact local origin) |
| :--- | :--- | :--- |
| `01_build_terrain.py` | `Col_Terrain`: 26m×22m chamfered basalt plinth, 4 stepped elevation decks (`+0.75m`, `+1.65m`, `+2.55m`, `+3.10m`), seawall, stone stairs, bridges, dock, boulder aprons | None (static baked anchor) |
| `02_build_hq_onsen.py` | `Col_Landmark_HQ` (`/` ChillPark HQ Main Pavilion at `+2.55m`) + `Col_Landmark_JP` (`/jp/` Sendai & Zao Onsen Pavilion at `+1.65m`) | `Pivot_HQ_Louvers`, `Pivot_HQ_Beacon`, `Pivot_Onsen_ShishiOdoshi`, `Pivot_Onsen_Lanterns` |
| `03_build_library_overpass.py` | `Col_Landmark_IELTS` (`/ielts8/` Archival Library Tower at `+3.10m`, 9.8m apex) + `Col_Landmark_1TP` (`/1takepass/` Driving Exam Overpass Pavilion at `+1.65m`) | `Pivot_Library_Orrery`, `Pivot_Overpass_BarrierArm`, `Pivot_Overpass_TestCar`, `Pivot_Overpass_SignalGantry` |
| `04_build_athletic_apothecary.py` | `Col_Landmark_Workout` (`/workout/` Sunlit Glass Athletic Pavilion at `+0.75m`) + `Col_Landmark_Pills` (`/pillsreminder/` Botanical Apothecary Greenhouse at `+0.75m`) | `Pivot_Workout_SkylightVents`, `Pivot_Workout_KineticRing`, `Pivot_Apothecary_SunDial`, `Pivot_Apothecary_GlassVent` |
| `05_build_foliage_props.py` | `Col_Foliage` (curved bezier trunks + 8-tri alpha-card botanical rosettes w/ spherical normals, `Mat_Foliage_Atlas`), `Col_Props` (bollards, benches, railings, signage plinths), `Col_Glass`, `Col_Emissive` | `Pivot_Dock_MooringBoat` (gentle water bob) |

### Shared Material & Hierarchy Rules
- **Single-Instance Shared Materials** (`common_kit.get_material(id)`): All 5 builders pull from the same 10 core architectural PBR tokens (`Mat_Basalt_Plinth`, `Mat_Travertine_Wall`, `Mat_Cedar_Slat`, `Mat_Oak_Deck`, `Mat_Bronze_Frame`, `Mat_Glass_LowIron`, `Mat_Terracotta_Accent`, `Mat_Foliage_Atlas`, `Mat_Emissive_Warm`, `Mat_Emissive_Signal`) plus `<= 6` accent variants — target `<= 20` total materials before GLB optimization.
- **Pivot Discipline**: Every `Pivot_*` is a `bpy.data.objects.new(name, None)` Empty placed at the exact hinge/rotation center in world coordinates (`scale=(1,1,1)`), carrying `obj["cp_pivot"] = True` (exported in glTF `extras`). Animated child meshes are parented via `child.parent = pivot` with local-space vertices around `(0,0,0)` and NEVER joined into static sibling batches.
- **`assemble_and_bake.py` Pipeline Order**: (1) Clear scene -> (2) Execute 5 builders -> (3) Apply `BEVEL`/`WEIGHTED_NORMAL` on architectural meshes (`Obj` scale applied `(1,1,1)`) -> (4) Generate unified `UVMap_Light` (`TEXCOORD_1`) -> (5) Run 3-pass Cycles bake + CPU OIDN denoise + NumPy RGB pack -> (6) Save `home-src/blender/chillpark_island.blend` -> (7) Run `validate_gate_a.py` + 4 Cycles AgX beauty shots -> (8) Export `chillpark_island_raw.glb` -> (9) Invoke `node scripts/optimize-island-glb.mjs` + `sharp` WebP lightmaps.

---

## 3. Dual-UV (`UVMap` + `UVMap_Light`) & 3-Channel RGB Lightmap Recipe

### Strict UV Layer Order & Lightmap Atlas Packing
Every opaque architectural & terrain mesh MUST have **exactly two UV layers in strict order**:
1. **`uv_layers[0] = "UVMap"`** -> glTF `TEXCOORD_0` -> Three.js `geometry.attributes.uv` (tiled PBR micro-maps & botanical/signage atlases; overlapping islands allowed).
2. **`uv_layers[1] = "UVMap_Light"`** -> glTF `TEXCOORD_1` -> Three.js `geometry.attributes.uv1` (zero-overlap island-wide `[0.004, 0.996]^2` atlas).

- **Hero-Weighted Unwrap**: Enter multi-object Edit Mode on all static opaque baked meshes (`Col_Terrain`, `Col_Landmark_*`, static `Col_Props`, **excluding** `Col_Glass`, `Col_Emissive`, `Col_Foliage` alpha cards, and moving children under `Pivot_*` which receive a tiny clean neutral `[0.99, 0.99]` patch or local AO so motion never drags dark floor shadows). Run `bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.008, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)`. Apply prominence UV scale weights before global packing: **6 Landmarks `1.4×`**, **Plazas/Stairs/Bridges `1.0×`**, **Outer Plinth Cliffs/Underside `0.45×`**. Pack once across all baked meshes via `bpy.ops.uv.pack_islands(margin=0.006, margin_method="SCALED", rotate=True, scale=True, shape_method="CONCAVE")` -> guarantees `>= 12px` gutter at `2048px` and `>= 6px` at `1024px`.

### 3-Pass Linear Float32 Cycles Bake + CPU OIDN + Zero-Bleed WebP Packing
Create a temporary `2048×2048` 32-bit float image (`alpha=False, float_buffer=True, colorspace_settings.name="Non-Color"`), set `scene.render.bake.margin = 16`, `margin_type = "EXTEND"`, `use_clear = True`, `cycles.samples = 48`, `use_adaptive_sampling = True`, `adaptive_threshold = 0.02`, `max_bounces = 4`, `diffuse_bounces = 3`, `sample_clamp_indirect = 6.0`. Hide `Col_Glass` from shadow rays during baking so interiors & skylights receive clean skylight/warm bounce.

| Channel | Cycles Pass & Lighting Setup | Post-Denoise & Normalization (NumPy 2.3.4) |
| :--- | :--- | :--- |
| **`R` = AO** | Override baked meshes with `ShaderNodeAmbientOcclusion(samples=16, distance=1.6, only_local=False)` -> `Emission` -> `bpy.ops.object.bake(type="EMIT", uv_layer="UVMap_Light")` (`16` samples; razor-clean, zero fireflies). | Linear `clamp(ao, 0.0, 1.0)`; optional mild contrast `ao ** 1.1` for crisp miniature architectural crevices. |
| **`G` = DaySky** | World uniform sky `Background(color=(1,1,1), strength=1.0)`, all lamps off. White diffuse override (`Base Color=(0.85,0.85,0.85), Roughness=0.95`). Bake `type="DIFFUSE"`, `pass_filter={"DIRECT","INDIRECT"}` (NO `"COLOR"`). | Run through Blender 5.3 Compositor CPU OIDN (`HDR=True, Prefilter="Accurate", Quality="High"`, `Raw` EXR). Normalize `clip(luma / p99_sky, 0, 1)`. |
| **`B` = NightWarm** | World strength `0.0`. Enable only 2500K–2700K interior rooms, soffit LEDs, lanterns, onsen glow & bridge beacons + white diffuse override on receivers. Bake `type="DIFFUSE"`, `pass_filter={"DIRECT","INDIRECT"}`. | Run through Compositor CPU OIDN (`Raw` EXR). Soft-knee linear compression `v / (1.0 + 0.30 * v)` scaled to `[0, 1]` so bright sconces never clip while dark courtyard spills stay band-free in 8-bit. |

- **CRITICAL — Zero Chroma-Bleed WebP Encoding (`sharp` 0.34.5)**: Standard lossy WebP converts RGB -> YUV 4:2:0, causing up to `134/255` channel crosstalk between independent `R/G/B` data slots (empirically verified!). Pack the 3 linear arrays + 16px NumPy edge dilation into 8-bit RGB PNG, then encode with **VP8L RGB `nearLossless`** (zero YUV subsampling, `0` crosstalk):
  - **Desktop Ultra (`home/textures/island_lightmap.webp`)**: `2048×2048` -> `sharp(png).webp({ nearLossless: true, quality: 72, effort: 6 })` (budget `<= 950 KB`).
  - **Mobile Eco (`home/textures/island_lightmap_mobile.webp`)**: `1024×1024` (`kernel: 'lanczos3'`) -> `sharp(png).resize(1024, 1024).webp({ nearLossless: true, quality: 68, effort: 6 })` (budget `<= 350 KB`).
- **Three.js `0.187.0` UV2 Contract** (synced with `04-shaders-vfx.md` §4): Set `lm.channel = 1` (reads `TEXCOORD_1 -> uv1`), `lm.flipY = false`, `lm.colorSpace = THREE.NoColorSpace`, `lm.minFilter = THREE.LinearMipmapLinearFilter`. Sample directly in `#include <lights_fragment_maps>` with `R=AO`, `G=DaySky`, `B=NightWarm`.

---

## 4. `@gltf-transform` v4.5.1 Dual Desktop Ultra vs Mobile Eco Pipeline

Use a scripted Node pipeline (**`home-src/scripts/optimize-island-glb.mjs`**) built on `@gltf-transform/core`, `@gltf-transform/extensions` (`ALL_EXTENSIONS`), `@gltf-transform/functions`, `meshoptimizer` (`MeshoptEncoder`, `MeshoptSimplifier`), and `sharp`. **Do NOT use bare `gltf-transform optimize`** — its defaults (`--prune-attributes true`, `--prune-leaves`, `--flatten true`, `--join-named true`, `--palette true`) silently strip unreferenced `TEXCOORD_1` (UV2) and destroy empty `Pivot_*` nodes!

### Shared Protection Rules (Both Tiers)
1. **Material Stripping**: Strip `KHR_materials_specular`, `KHR_materials_clearcoat`, `KHR_materials_sheen`, and `KHR_materials_ior` from every opaque non-glass material -> forces lean `MeshStandardMaterial` (keeps Mobile Eco compiled programs `<= 48`, targeting `35`).
2. **Static Batching without Breaking Pivots**: Run `dedup()`, `weld()`, and selective `joinPrimitives` ONLY across static sibling meshes sharing identical material + parent collection, explicitly excluding any node matching `/^(Pivot_|Anim_|Landmark_|Glass_|Water_)/` or carrying `extras.cp_pivot === true`.
3. **Mandatory Prune Flags**: Always pass **`prune({ keepAttributes: true, keepLeaves: true, keepExtras: true })`** so `TEXCOORD_1` (`uv1`), empty `Pivot_*` nodes, and `extras` survive 100% intact.

### Tier Recipes & Loader Wiring

| Step / Parameter | Desktop Ultra (`home/models/chillpark_island.glb`) | Mobile Eco (`home/models/chillpark_island_mobile.glb`) |
| :--- | :--- | :--- |
| **Size / Cold Budget** | **`<= 4.5 MB`** (target `2.8–3.8 MB`) + `<= 0.95 MB` 2K lightmap | **`<= 2.2 MB`** (target `1.4–1.9 MB`) + `<= 0.35 MB` 1K lightmap (`<= 4.0 MB` total cold payload w/ JS+CSS) |
| **Simplification (`simplifyPrimitive`)** | **OFF** on all architectural landmarks & props; optional `ratio: 0.85, error: 0.0005, lockBorder: true` on high-poly boulders/cliffs only | **Organic allow-list ONLY** (`Cliff_`, `Boulder_`, `Tree_`, `Foliage_`, `Roof_Curved_`): `ratio: 0.52, error: 0.004, lockBorder: true`. **100% SKIP** planar architecture (`Landmark_*`, `Plinth_*`, `Bridge_*`, `Pivot_*`) to prevent UV2/normal striping |
| **Embedded Textures (`textureCompress`)** | `targetFormat: "webp"`, `resize: [1024, 1024]`, albedo `quality: 82`, normal/ORM `nearLossless: true, quality: 75`, `effort: 6` | `targetFormat: "webp"`, botanical/detail atlas `resize: [512, 512]` (`quality: 74`), tile micro-maps `resize: [256, 256]` (`quality: 72`) |
| **Compression (`meshopt` LAST)** | `level: "high"`, `quantizationVolume: "mesh"`, `quantizePosition: 14`, `quantizeNormal: 10`, `quantizeTexcoord: 14` | `level: "high"`, `quantizationVolume: "mesh"`, `quantizePosition: 13`, `quantizeNormal: 8`, `quantizeTexcoord: 12` |
| **Draw-Call / Prim Cap** | `<= 140` static+dynamic primitives (runtime `<= 150` calls) | `<= 95` static+dynamic primitives (runtime `<= 120` calls, `0` Physical exts on opaque mats) |

- **Three.js `0.187.0` Loader**: Wire `GLTFLoader` with `MeshoptDecoder` (`three/addons/libs/meshopt_decoder.module.js`) ONLY — zero Draco/KTX2 WASM downloads; WebP decodes natively in Safari/Chrome/Firefox.

---

## 5. Gate A Automated Validation Rules (`validate_gate_a.py` + `validate_glb.mjs`)

Pipeline exits non-zero (blocks Gate B WebGL2 integration) if ANY rule fails:

| # | Audit Gate | Automated Check Method | Hard Pass Threshold |
| :--- | :--- | :--- | :--- |
| **A1** | **Manifold & Degeneracy** | `bmesh` pass over all solid architectural/plinth meshes (`Col_Foliage` cards & open thin glass panes exempt) | `0` non-manifold edges (`not e.is_manifold`), `0` faces with `area < 1e-7 m²`, `0` inverted closed-shell normals |
| **A2** | **Zero Z-Fighting** | BVH spatial query checking cross-mesh face pairs with `abs(dot(n1, n2)) > 0.996` and plane distance `< 0.0015m` | `0` coplanar overlapping face pairs |
| **A3** | **Grounding (Zero Floating)** | Compare each static building/prop world AABB `min_z` against host tier `elevation_z` from `island_contract.json` | Every static mesh satisfies `-0.08m <= (min_z - tier_z) <= +0.005m` (`0` floating objects) |
| **A4** | **Landmark & Walkway Clearances** | Check 2D/3D AABB clearances between all 6 landmark pads, bridges, stairs, and animated swing envelopes | `0` accidental solid interpenetrations; `>= 0.20m` clear margin on stair/bridge approaches |
| **A5** | **Exact Named Animated Pivots** | Inspect BOTH Desktop & Mobile GLBs via `@gltf-transform/core` against `island_contract.json` pivot table | `100%` `Pivot_*` nodes present, world position drift `<= 1e-4m` (`0.1mm`), non-empty child mesh, scale `(1,1,1)` |
| **A6** | **Strict UV2 (`TEXCOORD_1`) Parity** | Inspect BOTH GLBs + baked WebP lightmaps (`sharp` raw decode) | `100%` lightmapped primitives have `TEXCOORD_1` (`0` NaN/Inf, all UVs in `[0.002, 0.998]`); `0` UV2 island overlaps; R/G/B non-zero variance verified |
| **A7** | **glTF Spec, Budgets & Visual Proof** | `npx @gltf-transform/cli validate` + `inspect` byte/primitive/extension audit + 4 Cycles AgX renders (`SE Hero`, `NW Library`, `Twilight Warm Glow`, `UV2 Checker`) | `0` validator errors; Desktop GLB `<= 4.5 MB`, Mobile GLB `<= 2.2 MB`, 2K WebP `<= 0.95 MB`, 1K WebP `<= 0.35 MB`, Mobile opaque Physical extensions `= 0` |
