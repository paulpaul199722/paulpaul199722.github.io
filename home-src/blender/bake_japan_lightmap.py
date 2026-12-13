#!/usr/bin/env python3
"""Blender 5.3 Cycles 2K UV2 RGB Lightmap Baker for the 36m x 34m Japanese Sanctuary.

Packs a hero-weighted non-overlapping unified UV2 atlas (`UVMap_Light` -> glTF `TEXCOORD_1`)
across all static meshes in `Japan_Static` (plus opaque tree trunks & bamboo culms from
`Japan_Foliage`), mounts a temporary dark opaque Central Cabin Shell Proxy + physical
sanctuary warm lights, bakes 3 linear float32 Cycles CPU passes with post-bake Blender 5.3
Compositor OpenImageDenoise (OIDN), normalizes the channels to exact runtime look-dev spec:

  - R (AO)     = clamp(ao, 0, 1)                                 (Cycles AO, 48 samples, dist=2.6m)
  - G (Sky)    = clamp(sky_lum / 0.92, 0, 1)                     (Cycles DIFFUSE direct+indirect, white world=1.0)
  - B (Bounce) = clamp(pow(clamp(warm_lum / 1.35, 0, 1), 0.72), 0, 1)  (Cycles DIFFUSE, physical lantern/Chochin/Vending/Onsen/Cabin lights)

and encodes BOTH:
  - `home-src/public/textures/japan_lightmap.webp`        (2048x2048 RGB WebP, < 950 KB)
  - `home-src/public/textures/japan_lightmap_mobile.webp` (1024x1024 RGB WebP, < 320 KB)

All temporary bake proxies, lights, material nodes, and scratch buffers are removed cleanly
in `finally:` blocks so `.blend` saving and `.glb` export remain pristine.
"""

from __future__ import annotations

import json
import math
import re
import subprocess
import tempfile
import time
from pathlib import Path
from typing import Any, Iterable

SCRIPT_DIR = Path(__file__).resolve().parent
HOME_SRC_DIR = SCRIPT_DIR.parent
DEFAULT_LIGHTMAP_WEBP = HOME_SRC_DIR / "public" / "textures" / "japan_lightmap.webp"
DEFAULT_LIGHTMAP_MOBILE_WEBP = HOME_SRC_DIR / "public" / "textures" / "japan_lightmap_mobile.webp"

UV_PRIMARY_NAME = "UVMap"
UV_LIGHTMAP_NAME = "UVMap_Light"

# Exact UV2 packing & hero-weighting constants synced with #381 (tuned for +22 detail packs)
UV2_PACK_MARGIN = 0.0015  # ~3.1px half-margin (~6.1px gap) at 2048px -> 0 overlaps, crisp 2K/1K mips
UV2_HERO_WEIGHT = 1.60
UV2_STANDARD_WEIGHT = 1.00
UV2_DETAIL_WEIGHT = 0.80  # Crisp AO/GI on 22 micro-detail packs without starving Hero Landmarks or Moss Ground
UV2_BACKGROUND_WEIGHT = 0.45
UV2_PLINTH_WEIGHT = 0.25  # Estate plinth has large underground/buried faces; keep crisp sides without starving Moss/Heroes!

# Channel normalization constants synced 1:1 with webgl-lookdev-shader (#380 / #381)
SKY_NORMALIZE_DIVISOR = 0.92
WARM_NORMALIZE_DIVISOR = 1.35
WARM_ENCODE_GAMMA = 0.72  # Runtime shader decodes via pow(lm.b, 1.39)

DESKTOP_MAX_WEBP_BYTES = 950 * 1024
MOBILE_MAX_WEBP_BYTES = 265 * 1024

UV2_HERO_NAMES: frozenset[str] = frozenset(
    {
        "Prop_Torii_Gate",
        "Prop_Vending_Machine",
        "Prop_Jizo_Shrine",
        "Prop_Tea_Pavilion",
        "Prop_Shishi_Odoshi",
        "Prop_Inari_Shrine",
        "Prop_Ema_Board",
        "Prop_Onsen_Pool",
        "Japan_Stepping_Stones",
        "Japan_Arch_Bridge",
        "Japan_Path_Lanterns",
    }
)

UV2_HERO_PREFIXES: tuple[str, ...] = (
    "Prop_",
    "Enrich_",
    "Torii_",
    "Inari_",
    "Tea_",
    "Ema_",
    "Jizo_",
    "Vending_",
    "Shishi_",
    "Shrine_",
    "Onsen_",
)

UV2_BACKGROUND_NAMES: frozenset[str] = frozenset(
    {
        "Japan_Perimeter_Boulders",
        "Japan_Estate_Plinth",
        "Japan_Bamboo_Culms",
        "Japan_Perimeter_Trunks",
        "Weeping_Sakura_SW",
        "Weeping_Sakura_NE",
    }
)

UV2_BACKGROUND_PREFIXES: tuple[str, ...] = (
    "Detail_06_",
)

# Warm 2350K honey-amber linear RGB for auto-discovered Emissive_Detail_* Cycles GI bounce lights.
WARM_DETAIL_2350K_RGB: tuple[float, float, float] = (1.0, 0.78, 0.48)
MAX_DETAIL_GI_LIGHTS = 48
MAX_DETAIL_GI_TOTAL_WATTS = 750.0

_EMISSIVE_RE = re.compile(r"(?:^|[_\-\s])(?:emissive|lantern|chochin|vending[_\-\s]?display|crane)(?:$|[_\-\s\d])")
_GLASS_RE = re.compile(r"(?:^|[_\-\s])(?:glass|glazing|window[_\-\s]?pane)(?:$|[_\-\s\d])")
_WATER_RE = re.compile(r"(?:^|[_\-\s])water(?:$|[_\-\s\d])")
_ALPHA_FOLIAGE_RE = re.compile(
    r"(?:sakura[_\-\s]?blossom|maple[_\-\s]?foliage|bamboo[_\-\s]?foliage|pine[_\-\s]?foliage|foliage[_\-\s]?atlas|blossom|leaf|leaves)",
    re.IGNORECASE,
)


# ---------------------------------------------------------------------------
# Coordinate & Blender 5.3 Helpers
# ---------------------------------------------------------------------------


def three_to_blender(pos: Iterable[float]) -> tuple[float, float, float]:
    """Convert canonical Three.js (x, y, z) -> Blender (x, -z, y)."""
    x, y, z = (float(v) for v in pos)
    return (x, -z, y)


def _ensure_mat_nodes(mat: Any) -> Any:
    if mat.node_tree is None:
        mat.use_nodes = True
    return mat.node_tree


def _ensure_world_nodes(world: Any) -> Any:
    if world.node_tree is None:
        world.use_nodes = True
    return world.node_tree


def _iter_descendants(root_obj: Any) -> list[Any]:
    out: list[Any] = []
    queue = list(root_obj.children)
    seen: set[int] = set()
    while queue:
        obj = queue.pop(0)
        ptr = obj.as_pointer()
        if ptr in seen:
            continue
        seen.add(ptr)
        out.append(obj)
        queue.extend(obj.children)
    return out


def _get_top_group_name(obj: Any, canonical_names: set[str]) -> str | None:
    cur = obj
    while cur is not None:
        if cur.name in canonical_names:
            return cur.name
        cur = cur.parent
    return None


def _material_is_emissive(mat: Any) -> bool:
    if mat is None:
        return False
    if _EMISSIVE_RE.search(mat.name.lower()):
        return True
    nt = mat.node_tree
    if nt is None:
        return False
    for node in nt.nodes:
        if node.type == "EMISSION":
            st = node.inputs.get("Strength")
            if st is not None and (st.is_linked or float(st.default_value) > 0.3):
                return True
        elif node.type == "BSDF_PRINCIPLED":
            em_s = node.inputs.get("Emission Strength")
            if em_s is not None and (em_s.is_linked or float(em_s.default_value) > 0.3):
                return True
    return False


def _material_is_glass(mat: Any) -> bool:
    if mat is None:
        return False
    lname = mat.name.lower()
    if _GLASS_RE.search(lname) and "frame" not in lname and "mullion" not in lname:
        return True
    nt = mat.node_tree
    if nt is None:
        return False
    for node in nt.nodes:
        if node.type == "BSDF_GLASS":
            return True
        if node.type == "BSDF_PRINCIPLED":
            trans = node.inputs.get("Transmission Weight") or node.inputs.get("Transmission")
            alpha = node.inputs.get("Alpha")
            if trans is not None and not trans.is_linked and float(trans.default_value) > 0.35:
                return True
            if alpha is not None and not alpha.is_linked and float(alpha.default_value) < 0.85:
                return True
    return False


def _material_is_water(mat: Any) -> bool:
    return mat is not None and bool(_WATER_RE.search(mat.name.lower()))


def _material_is_alpha_foliage_card(mat: Any) -> bool:
    if mat is None:
        return False
    if _ALPHA_FOLIAGE_RE.search(mat.name):
        return True
    nt = mat.node_tree
    if nt is None:
        return False
    for node in nt.nodes:
        if node.type == "BSDF_PRINCIPLED":
            alpha = node.inputs.get("Alpha")
            if alpha is not None and alpha.is_linked:
                return True
    return False


def _is_emissive_obj(obj: Any, canonical_names: set[str]) -> bool:
    if _get_top_group_name(obj, canonical_names) == "Japan_Emissive":
        return True
    if obj.name.startswith("Emissive_"):
        return True
    if obj.type == "MESH" and obj.data is not None and len(obj.data.materials) > 0:
        mats = [m for m in obj.data.materials if m is not None]
        if mats and all(_material_is_emissive(m) for m in mats):
            return True
    return False


def _is_glass_obj(obj: Any) -> bool:
    if obj.type == "MESH" and obj.data is not None and len(obj.data.materials) > 0:
        mats = [m for m in obj.data.materials if m is not None]
        if mats:
            return all(_material_is_glass(m) for m in mats)
    lname = obj.name.lower()
    if "glass" in lname and "frame" not in lname and "mullion" not in lname:
        return True
    return False


def _is_water_obj(obj: Any, canonical_names: set[str]) -> bool:
    if _get_top_group_name(obj, canonical_names) == "Japan_Water":
        return True
    if obj.name in ("Japan_Koi_Pond_Water", "Japan_Onsen_Water"):
        return True
    if obj.type == "MESH" and obj.data is not None and len(obj.data.materials) > 0:
        mats = [m for m in obj.data.materials if m is not None]
        if mats:
            return all(_material_is_water(m) for m in mats)
    if _WATER_RE.search(obj.name.lower()):
        return True
    return False


def _material_has_linked_alpha(mat: Any) -> bool:
    if mat is None or mat.node_tree is None:
        return False
    for node in mat.node_tree.nodes:
        if node.type == "BSDF_PRINCIPLED":
            alpha = node.inputs.get("Alpha")
            if alpha is not None and alpha.is_linked:
                return True
    return False


def _is_alpha_foliage_obj(obj: Any, *, strict_alpha_link_only: bool = False) -> bool:
    if obj.type != "MESH" or obj.data is None:
        return False
    mats = [m for m in obj.data.materials if m is not None]
    if not mats:
        return False
    if strict_alpha_link_only:
        return all(_material_has_linked_alpha(m) for m in mats)
    return all(_material_is_alpha_foliage_card(m) for m in mats)


def _set_hierarchy_render_vis(root_obj: Any, hide_render: bool) -> None:
    root_obj.hide_render = hide_render
    for child in _iter_descendants(root_obj):
        child.hide_render = hide_render


def _configure_cycles_cpu_bake(scene: Any, samples: int, diffuse_bounces: int = 2) -> None:
    """Force 100% pure Cycles CPU (NEVER Metal headlessly on macOS)."""
    import bpy

    scene.render.engine = "CYCLES"
    cycles_addon = bpy.context.preferences.addons.get("cycles")
    if cycles_addon is not None:
        prefs = cycles_addon.preferences
        prefs.compute_device_type = "NONE"
        try:
            prefs.get_devices()
        except Exception:
            pass
        for dev in getattr(prefs, "devices", []):
            dev.use = getattr(dev, "type", "") == "CPU"

    scene.cycles.device = "CPU"
    scene.cycles.samples = int(samples)
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.use_denoising = False  # Bake denoising runs via Compositor CPU OIDN!
    scene.cycles.max_bounces = max(4, int(diffuse_bounces) + 2)
    scene.cycles.diffuse_bounces = int(diffuse_bounces)
    scene.cycles.glossy_bounces = 1
    scene.cycles.transmission_bounces = 2
    scene.cycles.transparent_max_bounces = 12
    scene.cycles.volume_bounces = 0
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    scene.cycles.sample_clamp_direct = 16.0
    scene.cycles.sample_clamp_indirect = 8.0


def _set_world_solid(
    scene: Any,
    color_rgb: tuple[float, float, float],
    strength: float,
    ao_distance: float = 2.6,
) -> None:
    import bpy

    if scene.world is None:
        scene.world = bpy.data.worlds.new("Japan_Bake_World")
    world = scene.world
    world.light_settings.distance = float(ao_distance)

    nt = _ensure_world_nodes(world)
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    out.location = (300, 0)
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.location = (0, 0)
    bg.inputs["Color"].default_value = (color_rgb[0], color_rgb[1], color_rgb[2], 1.0)
    bg.inputs["Strength"].default_value = float(strength)
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])


# ---------------------------------------------------------------------------
# Step 1: Collect Bake Targets & Hero-Weighted Unified UV2 (`UVMap_Light`) Pack
# ---------------------------------------------------------------------------


def collect_japan_bake_targets(groups: dict[str, Any]) -> list[Any]:
    """Collect all opaque static meshes under `Japan_Static` + opaque trunks/culms under `Japan_Foliage`.

    Strictly excludes:
      - `Japan_Emissive` / emissive meshes
      - Alpha-masked foliage card canopies (`Japan_*_Foliage`, `*_Blossoms`)
      - `Japan_Water`, `Japan_Dynamic`, `Col_Japan_Floors`, `Col_Japan_Blockers`
      - `Vending_Showcase_Glass` / transparent glass meshes
    """
    canonical_names = set(groups.keys())
    targets: list[Any] = []
    seen_ptrs: set[int] = set()
    excluded = {"emissive": 0, "glass": 0, "water": 0, "foliage_cards": 0}

    for grp_name in ("Japan_Static", "Japan_Foliage"):
        root = groups.get(grp_name)
        if root is None:
            continue
        for obj in _iter_descendants(root):
            if obj.type != "MESH" or obj.data is None or len(obj.data.polygons) == 0:
                continue
            if _is_emissive_obj(obj, canonical_names):
                excluded["emissive"] += 1
                continue
            if _is_glass_obj(obj):
                excluded["glass"] += 1
                continue
            if _is_water_obj(obj, canonical_names):
                excluded["water"] += 1
                continue
            if _is_alpha_foliage_obj(obj, strict_alpha_link_only=(grp_name == "Japan_Static")):
                excluded["foliage_cards"] += 1
                continue
            sx, sy, sz = (abs(v) for v in obj.matrix_world.to_scale())
            if sx < 1e-6 or sy < 1e-6 or sz < 1e-6:
                continue
            ptr = obj.as_pointer()
            if ptr not in seen_ptrs:
                seen_ptrs.add(ptr)
                targets.append(obj)

    print(
        f"\n[JP-UV2] Collected {len(targets)} static bake targets "
        f"(excluded: {excluded['emissive']} emissive, {excluded['glass']} glass, "
        f"{excluded['water']} water, {excluded['foliage_cards']} foliage_cards)."
    )
    return targets


def classify_japan_uv2_tier(obj: Any) -> tuple[str, float]:
    """Classify a Japanese Sanctuary mesh into Hero (1.6x), Standard (1.0x), or Background (0.45x/0.25x)."""
    cur = obj
    while cur is not None:
        name = cur.name
        if name == "Japan_Estate_Plinth":
            return ("background", UV2_PLINTH_WEIGHT)
        if name in UV2_BACKGROUND_NAMES or any(name.startswith(pfx) for pfx in UV2_BACKGROUND_PREFIXES):
            return ("background", UV2_BACKGROUND_WEIGHT)
        if name in UV2_HERO_NAMES or any(name.startswith(pfx) for pfx in UV2_HERO_PREFIXES):
            return ("hero", UV2_HERO_WEIGHT)
        if name.startswith("Detail_") or name.startswith("W2_"):
            return ("standard", UV2_DETAIL_WEIGHT)
        cur = cur.parent
    return ("standard", UV2_STANDARD_WEIGHT)


def pack_unified_japan_uv2(bake_targets: list[Any]) -> dict[str, Any]:
    """Preserve `UVMap` (idx 0) and pack a hero-weighted non-overlapping `UVMap_Light` (idx 1)."""
    import bpy
    import numpy as np

    if not bake_targets:
        raise RuntimeError("No bake-target static meshes found under Japan_Static / Japan_Foliage trunks.")

    t0 = time.perf_counter()
    print(f"\n[JP-UV2] Packing hero-weighted `{UV_LIGHTMAP_NAME}` across {len(bake_targets)} meshes...")

    # Ensure single-user mesh datablocks so no two instances overlap in UV2.
    single_user_copies = 0
    for obj in bake_targets:
        if obj.data.users > 1:
            obj.data = obj.data.copy()
            single_user_copies += 1

    saved_vis: list[tuple[Any, bool, bool]] = []
    for obj in bake_targets:
        saved_vis.append((obj, bool(obj.hide_viewport), bool(obj.hide_get())))
        obj.hide_viewport = False
        obj.hide_set(False)

    missing_uv0: list[Any] = []
    for obj in bake_targets:
        uvs = obj.data.uv_layers
        if len(uvs) == 0:
            uvs.new(name=UV_PRIMARY_NAME)
            missing_uv0.append(obj)
        else:
            if uvs[0].name != UV_PRIMARY_NAME:
                uvs[0].name = UV_PRIMARY_NAME
        # Remove any stray extra UV layers beyond index 0 so UVMap_Light is strictly index 1 (`TEXCOORD_1`).
        while len(uvs) > 1:
            uvs.remove(uvs[-1])

    if missing_uv0:
        print(f"  - Generating fallback `{UV_PRIMARY_NAME}` for {len(missing_uv0)} mesh(es) lacking UV0...")
        bpy.ops.object.select_all(action="DESELECT")
        for obj in missing_uv0:
            obj.select_set(True)
            obj.data.uv_layers.active = obj.data.uv_layers[0]
        bpy.context.view_layer.objects.active = missing_uv0[0]
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(
            angle_limit=math.radians(66.0),
            island_margin=0.01,
            area_weight=0.0,
            correct_aspect=True,
            scale_to_bounds=True,
        )
        bpy.ops.object.mode_set(mode="OBJECT")

    # Create UVMap_Light at index 1 and activate it on every bake target.
    for obj in bake_targets:
        uvs = obj.data.uv_layers
        uv2 = uvs.new(name=UV_LIGHTMAP_NAME)
        uvs.active = uv2
        uvs[0].active_render = True

    # Phase 1: Joint Smart UV Project + texel density equalization.
    bpy.ops.object.select_all(action="DESELECT")
    for obj in bake_targets:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = bake_targets[0]

    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(
        angle_limit=math.radians(78.0),
        island_margin=0.002,
        area_weight=0.0,
        correct_aspect=True,
        scale_to_bounds=False,
    )
    bpy.ops.uv.select_all(action="SELECT")
    try:
        bpy.ops.uv.average_islands_scale()
    except Exception as exc:
        print(f"  - [warn] average_islands_scale skipped: {exc}")
    bpy.ops.object.mode_set(mode="OBJECT")

    # Phase 2: Hero-weighted texel density scaling (1.6x Hero, 1.0x Standard, 0.45x Background).
    tier_counts: dict[str, int] = {"hero": 0, "standard": 0, "background": 0}
    obj_tiers: dict[int, str] = {}
    for obj in bake_targets:
        tier, weight = classify_japan_uv2_tier(obj)
        tier_counts[tier] += 1
        obj_tiers[obj.as_pointer()] = tier
        if abs(weight - 1.0) <= 1e-6:
            continue
        uv2 = obj.data.uv_layers[UV_LIGHTMAP_NAME]
        n_loops = len(uv2.data)
        if n_loops == 0:
            continue
        coords = np.empty(n_loops * 2, dtype=np.float32)
        uv2.data.foreach_get("uv", coords)
        coords2 = coords.reshape(-1, 2).astype(np.float64)
        finite = np.isfinite(coords2).all(axis=1)
        if finite.any():
            ctr = coords2[finite].mean(axis=0)
            coords2 = ctr + (coords2 - ctr) * float(weight)
            uv2.data.foreach_set("uv", coords2.astype(np.float32).ravel())

    # Phase 3: Non-overlapping CONCAVE pack with FRACTION margin=0.0018 (~3.7px at 2048px)
    # so hero landmarks nest cleanly inside Japan_Moss_Ground's central cabin cutout hole!
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.pack_islands(
        rotate=True,
        rotate_method="CARDINAL",
        scale=True,
        margin_method="FRACTION",
        margin=UV2_PACK_MARGIN,
        shape_method="CONCAVE",
    )
    bpy.ops.object.mode_set(mode="OBJECT")

    # Validate bounds, zero NaNs/Infs, and measure per-tier texel density.
    global_min = np.array([math.inf, math.inf], dtype=np.float64)
    global_max = np.array([-math.inf, -math.inf], dtype=np.float64)
    nan_loops = 0
    clamped_loops = 0
    total_polys = 0
    total_loops = 0
    tier_uv_area: dict[str, float] = {"hero": 0.0, "standard": 0.0, "background": 0.0}
    tier_world_area: dict[str, float] = {"hero": 0.0, "standard": 0.0, "background": 0.0}

    for obj in bake_targets:
        uvs = obj.data.uv_layers
        if len(uvs) < 2 or uvs[1].name != UV_LIGHTMAP_NAME:
            raise RuntimeError(f"Object `{obj.name}` does not have `{UV_LIGHTMAP_NAME}` at UV index 1.")
        uv2 = uvs[1]
        n_loops = len(uv2.data)
        total_polys += len(obj.data.polygons)
        total_loops += n_loops
        if n_loops == 0:
            continue

        coords = np.empty(n_loops * 2, dtype=np.float32)
        uv2.data.foreach_get("uv", coords)
        coords2 = coords.reshape(-1, 2)

        bad_mask = ~np.isfinite(coords2)
        if bad_mask.any():
            nan_loops += int(bad_mask.any(axis=1).sum())
            coords2[bad_mask] = 0.5

        out_mask = (coords2 < 0.0) | (coords2 > 1.0)
        if out_mask.any():
            clamped_loops += int(out_mask.any(axis=1).sum())
            np.clip(coords2, 0.0, 1.0, out=coords2)

        if bad_mask.any() or out_mask.any():
            uv2.data.foreach_set("uv", coords2.ravel())

        global_min = np.minimum(global_min, coords2.min(axis=0))
        global_max = np.maximum(global_max, coords2.max(axis=0))

        tier = obj_tiers.get(obj.as_pointer(), "standard")
        sx, sy, sz = (abs(v) for v in obj.matrix_world.to_scale())
        scale_area = (sx * sy + sy * sz + sz * sx) / 3.0
        obj_uv_area = 0.0
        obj_world_area = 0.0
        for poly in obj.data.polygons:
            obj_world_area += float(poly.area) * scale_area
            pts = coords2[list(poly.loop_indices)]
            if len(pts) >= 3:
                x = pts[:, 0]
                y = pts[:, 1]
                obj_uv_area += 0.5 * abs(float(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1))))
        tier_uv_area[tier] += obj_uv_area
        tier_world_area[tier] += obj_world_area

        # Restore primary UVMap active for render while keeping UVMap_Light intact at index 1.
        uvs.active = uvs[0]
        uvs[0].active_render = True

    for obj, hv, hget in saved_vis:
        obj.hide_viewport = hv
        obj.hide_set(hget)

    def _dens(t: str) -> float:
        return math.sqrt(tier_uv_area[t] / tier_world_area[t]) if tier_world_area[t] > 1e-9 else 0.0

    d_hero = _dens("hero")
    d_std = _dens("standard")
    d_bg = _dens("background")
    hero_ratio = (d_hero / d_std) if d_std > 1e-9 else 0.0
    bg_ratio = (d_bg / d_std) if d_std > 1e-9 else 0.0
    total_uv_area = sum(tier_uv_area.values())

    elapsed = time.perf_counter() - t0
    stats = {
        "objects": len(bake_targets),
        "single_user_copies": single_user_copies,
        "generated_uv0": len(missing_uv0),
        "polygons": total_polys,
        "loops": total_loops,
        "tier_counts": tier_counts,
        "uv_area_pct": round(100.0 * total_uv_area, 2),
        "hero_to_std_ratio": round(hero_ratio, 4),
        "bg_to_std_ratio": round(bg_ratio, 4),
        "hero_px_per_m_2k": round(d_hero * 2048.0, 2),
        "uv2_min": [float(global_min[0]), float(global_min[1])],
        "uv2_max": [float(global_max[0]), float(global_max[1])],
        "nan_loops_fixed": nan_loops,
        "clamped_loops": clamped_loops,
        "elapsed_sec": round(elapsed, 3),
    }
    print(
        f"  - Packed {stats['objects']} meshes ({stats['polygons']} polys, "
        f"{single_user_copies} single-user copies) in {elapsed:.2f}s "
        f"[hero={tier_counts['hero']} ({UV2_HERO_WEIGHT:.2f}x), "
        f"std={tier_counts['standard']} ({UV2_STANDARD_WEIGHT:.2f}x), "
        f"bg={tier_counts['background']} ({UV2_BACKGROUND_WEIGHT:.2f}x)]"
    )
    print(
        f"  - UV2 fill={stats['uv_area_pct']:.1f}% | hero/std={hero_ratio:.3f}x bg/std={bg_ratio:.3f}x | "
        f"hero~{stats['hero_px_per_m_2k']:.1f} px/m @2K | bounds=({stats['uv2_min'][0]:.4f},{stats['uv2_min'][1]:.4f}).."
        f"({stats['uv2_max'][0]:.4f},{stats['uv2_max'][1]:.4f})"
    )
    if nan_loops > 0:
        raise RuntimeError(f"Detected {nan_loops} NaN/Inf UV2 coordinates after Japan UV2 pack.")
    return stats


# ---------------------------------------------------------------------------
# Step 2: Temporary Cabin Proxy & Physical Sanctuary Warm Bake Lights
# ---------------------------------------------------------------------------


def _orient_toward(obj: Any, target_bl: tuple[float, float, float]) -> None:
    from mathutils import Vector

    direction = Vector(target_bl) - obj.location
    if direction.length < 1e-6:
        return
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def _create_point_light(
    name: str,
    col: Any,
    pos_three: tuple[float, float, float],
    energy: float,
    color_rgb: tuple[float, float, float] = (1.0, 0.88, 0.72),
    radius: float = 0.18,
) -> Any:
    import bpy

    ld = bpy.data.lights.new(name=name, type="POINT")
    ld.energy = float(energy)
    ld.color = color_rgb
    ld.shadow_soft_size = float(radius)
    lo = bpy.data.objects.new(name=name, object_data=ld)
    lo.location = three_to_blender(pos_three)
    col.objects.link(lo)
    return lo


def _create_area_light(
    name: str,
    col: Any,
    pos_three: tuple[float, float, float],
    target_three: tuple[float, float, float],
    size_x: float,
    size_y: float,
    energy: float,
    color_rgb: tuple[float, float, float] = (1.0, 0.88, 0.72),
    spread_deg: float = 150.0,
) -> Any:
    import bpy

    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.shape = "RECTANGLE"
    ld.size = float(size_x)
    ld.size_y = float(size_y)
    ld.energy = float(energy)
    ld.color = color_rgb
    if hasattr(ld, "spread"):
        ld.spread = math.radians(spread_deg)
    lo = bpy.data.objects.new(name=name, object_data=ld)
    lo.location = three_to_blender(pos_three)
    _orient_toward(lo, three_to_blender(target_three))
    col.objects.link(lo)
    return lo


def _create_temp_cabin_shell_proxy(scene: Any, col: Any) -> tuple[list[Any], Any]:
    """Mount an opaque dark Central Cabin Shell Proxy during baking ONLY (removed before export).

    - Plinth base (`X:[-8.0..+8.0], Z:[-7.5..+7.5], Y:[-0.95..0.0]`) seals the central ground cutout
      so skylight/AO rays never leak upward beneath the inner stone curb.
    - Cabin architectural massing (`X:[-6.2..+6.2], Z:[-5.4..+5.2], Y:[0.0..6.5]`) + roof overhang
      casts genuine soft contact AO & sky occlusion onto the surrounding sanctuary border while
      keeping open walkways at `X=±8 / Z=±7.5` naturally un-creased.
    """
    import bmesh
    import bpy

    mat = bpy.data.materials.new("_Tmp_JP_Bake_CabinProxyMat")
    nt = _ensure_mat_nodes(mat)
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    # Low-albedo matte charred timber charcoal so it casts rich dark AO & sky shadow
    bsdf.inputs["Base Color"].default_value = (0.045, 0.048, 0.055, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.88
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # Three.js (x, y, z) -> Blender (x, -z, y)
    boxes = (
        ("_Tmp_JP_Cabin_PlinthFill", (-8.00, 8.00), (-7.50, 7.50), (-0.95, -0.005)),
        ("_Tmp_JP_Cabin_CoreShell", (-6.20, 6.20), (-5.20, 5.40), (0.0, 6.50)),
        ("_Tmp_JP_Cabin_EaveRim", (-6.85, 6.85), (-5.85, 6.00), (2.75, 3.25)),
    )
    objs: list[Any] = []
    for name, (x0, x1), (y0, y1), (z0, z1) in boxes:
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        sx, sy, sz = (x1 - x0), (y1 - y0), (z1 - z0)
        cx, cy, cz = 0.5 * (x0 + x1), 0.5 * (y0 + y1), 0.5 * (z0 + z1)
        for v in bm.verts:
            v.co.x = v.co.x * sx + cx
            v.co.y = v.co.y * sy + cy
            v.co.z = v.co.z * sz + cz
        mesh = bpy.data.meshes.new(name)
        bm.to_mesh(mesh)
        bm.free()
        mesh.materials.append(mat)
        obj = bpy.data.objects.new(name, mesh)
        col.objects.link(obj)
        objs.append(obj)

    return objs, mat


def _blender_to_three(pos: Iterable[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) -> canonical Three.js (x, z, -y)."""
    x, y, z = (float(v) for v in pos)
    return (x, z, -y)


def _extract_emissive_detail_clusters(groups: dict[str, Any] | None) -> tuple[list[dict[str, Any]], int]:
    """Extract world-space emitter clusters from every `Emissive_Detail_*` mesh under `Japan_Emissive`.

    Handles both multi-object setups (e.g., 5 separate `Emissive_Detail_04_Yukimi_*` meshes)
    and merged multi-island meshes (e.g., 1 `Emissive_Detail_22_Festoon_Bulbs` containing 14 bulbs)
    by splitting meshes into connected components and merging tight sub-shells (< 0.25m apart).
    """
    from collections import deque

    import bpy

    bpy.context.view_layer.update()

    emissive_objs: list[Any] = []
    seen_ptrs: set[int] = set()

    if isinstance(groups, dict):
        em_root = groups.get("Japan_Emissive")
        if em_root is not None:
            for obj in _iter_descendants(em_root):
                if obj.type == "MESH" and obj.data is not None and len(obj.data.polygons) > 0:
                    lname = obj.name.lower()
                    if (
                        lname.startswith("emissive_detail_")
                        or "detail_" in lname
                        or lname.startswith("emissive_w2_")
                        or "w2_" in lname
                    ):
                        ptr = obj.as_pointer()
                        if ptr not in seen_ptrs:
                            seen_ptrs.add(ptr)
                            emissive_objs.append(obj)

    for obj in bpy.data.objects:
        if obj.type == "MESH" and obj.data is not None and len(obj.data.polygons) > 0:
            if obj.name.lower().startswith(("emissive_detail_", "emissive_w2_")):
                ptr = obj.as_pointer()
                if ptr not in seen_ptrs:
                    seen_ptrs.add(ptr)
                    emissive_objs.append(obj)

    clusters: list[dict[str, Any]] = []
    for obj in emissive_objs:
        mesh = obj.data
        mw = obj.matrix_world
        n_verts = len(mesh.vertices)
        if n_verts == 0:
            continue

        # Build vertex adjacency across polygons so disconnected bulbs inside one mesh split cleanly.
        adj: list[list[int]] = [[] for _ in range(n_verts)]
        for poly in mesh.polygons:
            vlist = list(poly.vertices)
            k = len(vlist)
            for i in range(k):
                a = vlist[i]
                b = vlist[(i + 1) % k]
                adj[a].append(b)
                adj[b].append(a)

        visited = [False] * n_verts
        raw_comps: list[tuple[tuple[float, float, float], float, int]] = []
        for start_v in range(n_verts):
            if visited[start_v] or not adj[start_v]:
                continue
            comp_verts: list[int] = []
            q: deque[int] = deque([start_v])
            visited[start_v] = True
            while q:
                v_idx = q.popleft()
                comp_verts.append(v_idx)
                for nb in adj[v_idx]:
                    if not visited[nb]:
                        visited[nb] = True
                        q.append(nb)

            pts_three = [_blender_to_three(mw @ mesh.vertices[vi].co) for vi in comp_verts]
            xs = [p[0] for p in pts_three]
            ys = [p[1] for p in pts_three]
            zs = [p[2] for p in pts_three]
            cx = 0.5 * (min(xs) + max(xs))
            cy = 0.5 * (min(ys) + max(ys))
            cz = 0.5 * (min(zs) + max(zs))
            diag = math.sqrt((max(xs) - min(xs)) ** 2 + (max(ys) - min(ys)) ** 2 + (max(zs) - min(zs)) ** 2)
            raw_comps.append(((cx, cy, cz), 0.5 * diag, len(comp_verts)))

        # Merge closely adjacent sub-shells within the same object (< 0.25m) into one single fixture emitter.
        merged: list[dict[str, Any]] = []
        for pos_t, rad_m, weight in raw_comps:
            found = None
            for existing in merged:
                if math.dist(pos_t, existing["pos_three"]) < 0.25:
                    found = existing
                    break
            if found is None:
                merged.append(
                    {
                        "obj_name": obj.name,
                        "pos_three": pos_t,
                        "radius_m": rad_m,
                        "weight": weight,
                    }
                )
            else:
                w0 = found["weight"]
                w_tot = w0 + weight
                p0 = found["pos_three"]
                found["pos_three"] = (
                    (p0[0] * w0 + pos_t[0] * weight) / w_tot,
                    (p0[1] * w0 + pos_t[1] * weight) / w_tot,
                    (p0[2] * w0 + pos_t[2] * weight) / w_tot,
                )
                found["radius_m"] = max(found["radius_m"], rad_m)
                found["weight"] = w_tot

        clusters.extend(merged)

    return clusters, len(emissive_objs)


def _classify_detail_emissive_fixture(obj_name: str, pos_three: tuple[float, float, float]) -> tuple[str, float, float]:
    """Return `(fixture_kind, base_watts, soft_radius_m)` calibrated for 2350K Cycles GI with zero blowout."""
    lname = obj_name.lower()
    y = pos_three[1]

    if "festoon" in lname or "garland" in lname or "detail_22" in lname or "bulb" in lname:
        return ("festoon", 19.0, 0.14)
    if "yukimi" in lname or "detail_04" in lname:
        return ("yukimi", 34.0, 0.12)
    if "chozuya" in lname or "detail_15" in lname:
        return ("chozuya", 52.0, 0.16)
    if "grove" in lname or "ashimoto" in lname or "detail_19" in lname:
        return ("grove_lamp", 22.0, 0.10)

    if y < 0.75:
        return ("detail_low", 26.0, 0.11)
    if y < 1.85:
        return ("detail_mid", 42.0, 0.15)
    return ("detail_high", 28.0, 0.16)


def _build_emissive_detail_warm_lights(
    col: Any,
    groups: dict[str, Any] | None,
    existing_lights: list[Any],
) -> list[Any]:
    """Spawn physically calibrated warm 2350K Cycles GI bounce lights for all `Emissive_Detail_*` meshes."""
    clusters, mesh_count = _extract_emissive_detail_clusters(groups)
    if not clusters:
        print("  - [JP-Bake] Auto-discovered 0 Emissive_Detail_* meshes for extra warm 2350K GI bounce.")
        return []

    if len(clusters) > MAX_DETAIL_GI_LIGHTS:
        step = len(clusters) / float(MAX_DETAIL_GI_LIGHTS)
        clusters = [clusters[int(i * step)] for i in range(MAX_DETAIL_GI_LIGHTS)]

    existing_positions = [_blender_to_three(lo.location) for lo in existing_lights]
    specs: list[dict[str, Any]] = []

    for idx, cl in enumerate(clusters):
        pos_t = cl["pos_three"]
        kind, base_watts, base_rad = _classify_detail_emissive_fixture(cl["obj_name"], pos_t)

        # Keep light slightly above ground so low grove/yukimi lamps never clip beneath moss surface.
        y_clamped = max(pos_t[1], 0.10)
        safe_pos = (pos_t[0], y_clamped, pos_t[2])
        safe_rad = min(base_rad, max(0.06, 0.55 * y_clamped))

        # Smooth crowd attenuation among neighboring detail bulbs (e.g., multi-bulb festoon catenaries).
        neighbors_near = sum(
            1
            for j, other in enumerate(clusters)
            if j != idx and math.dist(safe_pos, other["pos_three"]) <= 2.20
        )
        watts = base_watts / math.sqrt(1.0 + 0.42 * neighbors_near)

        # Proximity anti-blowout guard against existing base sanctuary warm bake lights.
        if existing_positions:
            d_min = min(math.dist(safe_pos, ep) for ep in existing_positions)
            if d_min < 0.35:
                continue
            if d_min < 0.95:
                watts *= 0.30 + 0.70 * ((d_min - 0.35) / 0.60)

        specs.append(
            {
                "obj_name": cl["obj_name"],
                "kind": kind,
                "pos_three": safe_pos,
                "watts": watts,
                "radius": safe_rad,
            }
        )

    # Hard total wattage ceiling across all detail lights so Channel B never blows out globally.
    total_w = sum(s["watts"] for s in specs)
    if total_w > MAX_DETAIL_GI_TOTAL_WATTS and total_w > 1e-6:
        scale = MAX_DETAIL_GI_TOTAL_WATTS / total_w
        for s in specs:
            s["watts"] *= scale
        total_w = MAX_DETAIL_GI_TOTAL_WATTS

    spawned: list[Any] = []
    kind_counts: dict[str, int] = {}
    for idx, s in enumerate(specs):
        kind = s["kind"]
        kind_counts[kind] = kind_counts.get(kind, 0) + 1
        light_name = f"_Tmp_Bake_L_Detail_{kind}_{idx:02d}"
        spawned.append(
            _create_point_light(
                light_name,
                col,
                s["pos_three"],
                s["watts"],
                WARM_DETAIL_2350K_RGB,
                s["radius"],
            )
        )

    breakdown = ", ".join(f"{k}={v}" for k, v in sorted(kind_counts.items()))
    print(
        f"  - [JP-Bake] Auto-discovered {len(spawned)} warm 2350K GI bounce light(s) from "
        f"{mesh_count} Emissive_Detail_* mesh(es) (total {total_w:.1f}W; {breakdown}):"
    )
    for s in specs:
        p = s["pos_three"]
        print(
            f"      * {s['kind']:10s} ({s['obj_name']}): "
            f"Three ({p[0]:+.2f}, {p[1]:+.2f}, {p[2]:+.2f}) -> {s['watts']:5.1f}W (r={s['radius']:.2f}m)"
        )
    return spawned


def _build_temp_sanctuary_warm_lights(
    col: Any,
    layout: dict[str, Any] | None,
    groups: dict[str, Any] | None = None,
) -> tuple[list[Any], int]:
    """Place real physical Cycles Point/Area lights at EVERY warm sanctuary fixture for Channel B."""
    lights: list[Any] = []
    # Warm neutral-amber so Cycles linear luminance retains strong energy for Channel B encoding
    warm_lantern = (1.0, 0.86, 0.68)
    warm_vending = (1.0, 0.94, 0.82)
    warm_onsen = (0.85, 0.95, 0.90)
    warm_cabin = (1.0, 0.84, 0.62)

    # 1. All Kasuga & Yukimi Stone Lanterns + Inari Hanging Lanterns + Jizo Lantern (60-95W, r=0.18m)
    stone_lantern_specs: list[tuple[str, tuple[float, float, float], float, float]] = [
        ("Torii_Kasuga_L", (-6.4, 1.45, 12.8), 95.0, 0.18),
        ("Torii_Kasuga_R", (-2.0, 1.45, 12.8), 95.0, 0.18),
        ("Path_Yukimi_01", (-1.2, 1.05, 9.4), 68.0, 0.18),
        ("Path_Yukimi_02", (6.4, 1.05, 8.8), 68.0, 0.18),
        ("Path_Yukimi_03", (9.2, 1.05, 0.6), 70.0, 0.18),
        ("Path_Yukimi_04", (11.0, 1.65, -8.8), 72.0, 0.18),
        ("Path_Yukimi_05", (13.4, 1.65, -8.8), 72.0, 0.18),
        ("Path_Yukimi_06", (-9.8, 1.05, 2.0), 66.0, 0.18),
        ("Path_Yukimi_07", (-10.4, 1.05, -7.8), 70.0, 0.18),
        ("Onsen_Yukimi", (-14.6, 1.05, -9.8), 85.0, 0.18),
        ("Jizo_Lantern", (-11.0, 1.10, 10.8), 72.0, 0.18),
        ("Inari_Shrine_L", (10.8, 2.10, -11.6), 88.0, 0.18),
        ("Inari_Shrine_R", (13.6, 2.10, -11.6), 88.0, 0.18),
    ]
    for label, pos_t, watts, rad in stone_lantern_specs:
        lights.append(_create_point_light(f"_Tmp_Bake_L_{label}", col, pos_t, watts, warm_lantern, rad))

    # 2. Tea Pavilion Washi Chochin (105W, r=0.22m) + gentle interior Engawa/Bridge golden bounce kiss
    lights.append(
        _create_point_light(
            "_Tmp_Bake_L_Tea_Chochin",
            col,
            (13.4, 2.35, 5.2),
            105.0,
            warm_lantern,
            0.22,
        )
    )
    lights.append(
        _create_point_light(
            "_Tmp_Bake_L_Tea_EngawaBounce",
            col,
            (11.9, 1.45, 5.0),
            44.0,
            warm_lantern,
            0.38,
        )
    )

    # 3. Vending Machine Illuminated Front Showcase (AreaLight 60W facing local -Y -> Three.js rotated -28 deg!)
    # Pivot [3.4, 0.0, 10.6], rot_z = -28 deg in Blender -> local -Y_bl (+Z_three) rotates to (-sin(28), +cos(28)) in XZ!
    rot_rad = math.radians(-28.0)
    # In Blender: rot_z(-28) rotates (0, -1) -> (sin(-28)*1 = -sin(28)? Wait: x' = x*cos - y*sin = -(-1)*sin(-28) = -sin(28)!)
    # Wait: verify Blender rotation of (0, -1, 0) by rot_z = -28 deg:
    #   x' = 0*cos(-28) - (-1)*sin(-28) = sin(-28) = -0.4695
    #   y' = 0*sin(-28) + (-1)*cos(-28) = -cos(28) = -0.8829
    # Converting Blender (x', y', z') -> Three.js (x', z', -y'):
    #   dir_three = (-0.4695, 0.0, +0.8829) = (sin(-28), 0, cos(-28))!
    vx_p, _, vz_p = (3.4, 0.0, 10.6)
    dir_x = math.sin(rot_rad)   # -0.4695
    dir_z = math.cos(rot_rad)   # +0.8829
    v_pos = (vx_p + dir_x * 0.42, 1.38, vz_p + dir_z * 0.42)
    v_tgt = (vx_p + dir_x * 2.80, 0.42, vz_p + dir_z * 2.80)
    lights.append(
        _create_area_light(
            "_Tmp_Bake_L_Vending_Area",
            col,
            pos_three=v_pos,
            target_three=v_tgt,
            size_x=0.94,
            size_y=0.82,
            energy=60.0,
            color_rgb=warm_vending,
            spread_deg=142.0,
        )
    )

    # 4. Onsen Pool Soft Glowing Bounce (55W upward onto volcanic boulders, Takegaki fence, Hinoki deck & Noren!)
    lights.append(
        _create_point_light(
            "_Tmp_Bake_L_Onsen_Glow",
            col,
            (-12.6, 0.42, -10.8),
            55.0,
            warm_onsen,
            0.55,
        )
    )

    # 5. Central Cabin Perimeter Warm Window Spill (4 outward-facing AreaLights around cabin glass perimeter!)
    cabin_spills = (
        ("Cabin_Spill_South", (0.0, 1.75, 5.55), (0.0, 0.10, 10.8), 7.2, 2.2, 165.0),
        ("Cabin_Spill_East", (6.50, 1.75, 1.20), (11.5, 0.10, 2.4), 6.4, 2.1, 145.0),
        ("Cabin_Spill_West", (-6.50, 1.75, -1.00), (-11.5, 0.10, -1.0), 6.4, 2.1, 125.0),
        ("Cabin_Spill_North", (0.0, 1.75, -5.75), (0.0, 0.10, -11.0), 6.8, 2.1, 118.0),
    )
    for label, pos_t, tgt_t, sx, sy, watts in cabin_spills:
        lights.append(
            _create_area_light(
                f"_Tmp_Bake_L_{label}",
                col,
                pos_three=pos_t,
                target_three=tgt_t,
                size_x=sx,
                size_y=sy,
                energy=watts,
                color_rgb=warm_cabin,
                spread_deg=152.0,
            )
        )

    detail_lights = _build_emissive_detail_warm_lights(col, groups, lights)
    lights.extend(detail_lights)

    del layout
    return lights, len(detail_lights)


# ---------------------------------------------------------------------------
# Step 3: Material Emissive Muting, Glass Shadow Bypass & Compositor CPU OIDN
# ---------------------------------------------------------------------------


def _mute_all_emissive_materials() -> list[tuple[Any, float, list[tuple[Any, Any]]]]:
    import bpy

    records: list[tuple[Any, float, list[tuple[Any, Any]]]] = []
    for mat in bpy.data.materials:
        nt = mat.node_tree
        if nt is None:
            continue
        for node in nt.nodes:
            sock = None
            if node.type == "EMISSION":
                sock = node.inputs.get("Strength")
            elif node.type == "BSDF_PRINCIPLED":
                sock = node.inputs.get("Emission Strength")
            if sock is None:
                continue
            saved_links: list[tuple[Any, Any]] = []
            if sock.is_linked:
                for link in list(sock.links):
                    saved_links.append((link.from_socket, link.to_socket))
                    nt.links.remove(link)
            orig_val = float(sock.default_value)
            if orig_val != 0.0 or saved_links:
                records.append((sock, orig_val, saved_links))
                sock.default_value = 0.0
    return records


def _restore_emissive_materials(records: list[tuple[Any, float, list[tuple[Any, Any]]]]) -> None:
    for sock, orig_val, saved_links in records:
        sock.default_value = orig_val
        nt = sock.node.id_data
        for from_s, to_s in saved_links:
            nt.links.new(from_s, to_s)


def _enable_glass_shadow_bypass() -> list[tuple[Any, Any, Any, list[Any]]]:
    import bpy

    records: list[tuple[Any, Any, Any, list[Any]]] = []
    for mat in bpy.data.materials:
        if not _material_is_glass(mat):
            continue
        nt = mat.node_tree
        if nt is None:
            continue
        out_node = next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL" and n.is_active_output), None)
        if out_node is None:
            out_node = next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"), None)
        if out_node is None:
            continue
        surf_in = out_node.inputs.get("Surface")
        if surf_in is None or not surf_in.is_linked:
            continue

        orig_from = surf_in.links[0].from_socket
        for link in list(surf_in.links):
            nt.links.remove(link)

        lp = nt.nodes.new("ShaderNodeLightPath")
        lp.name = "_Tmp_JP_Glass_LP"
        transp = nt.nodes.new("ShaderNodeBsdfTransparent")
        transp.name = "_Tmp_JP_Glass_Transparent"
        mix = nt.nodes.new("ShaderNodeMixShader")
        mix.name = "_Tmp_JP_Glass_ShadowMix"

        nt.links.new(lp.outputs["Is Shadow Ray"], mix.inputs["Fac"])
        nt.links.new(orig_from, mix.inputs[1])
        nt.links.new(transp.outputs["BSDF"], mix.inputs[2])
        nt.links.new(mix.outputs["Shader"], surf_in)
        records.append((nt, surf_in, orig_from, [lp, transp, mix]))
    return records


def _restore_glass_shadow_bypass(records: list[tuple[Any, Any, Any, list[Any]]]) -> None:
    for nt, surf_in, orig_from, created_nodes in records:
        for link in list(surf_in.links):
            nt.links.remove(link)
        nt.links.new(orig_from, surf_in)
        for node in created_nodes:
            try:
                nt.nodes.remove(node)
            except Exception:
                pass


def denoise_linear_bake_buffer(
    rgba: Any,
    *,
    label: str,
    hdr: bool = True,
    clamp_01: bool = False,
    prefilter: str = "Accurate",
    quality: str = "High",
    covered_mask: Any | None = None,
    fill_rgb: tuple[float, float, float] | None = None,
) -> tuple[Any, dict[str, Any]]:
    """Denoise a linear float32 bake buffer via Blender 5.3 Compositor OpenImageDenoise (CPU)."""
    import bpy
    import numpy as np

    t0 = time.perf_counter()
    h, w, c = rgba.shape
    if c != 4:
        raise ValueError(f"Expected (H, W, 4) float32 RGBA array, got {rgba.shape}")

    clean_rgba = np.nan_to_num(rgba.astype(np.float32, copy=True), nan=0.0, posinf=0.0, neginf=0.0)
    clean_rgba[:, :, :3] = np.maximum(clean_rgba[:, :, :3], 0.0)
    orig_alpha = clean_rgba[:, :, 3].copy()

    prep_rgb = clean_rgba[:, :, :3].copy()
    if covered_mask is not None and (~covered_mask).any():
        if fill_rgb is not None:
            fill_vec = np.asarray(fill_rgb, dtype=np.float32).reshape(1, 1, 3)
        elif covered_mask.any():
            fill_vec = prep_rgb[covered_mask].mean(axis=0, dtype=np.float64).astype(np.float32).reshape(1, 1, 3)
        else:
            fill_vec = np.zeros((1, 1, 3), dtype=np.float32)
        prep_rgb = np.where(covered_mask[:, :, None], prep_rgb, fill_vec)

    prep_rgba = np.empty((h, w, 4), dtype=np.float32)
    prep_rgba[:, :, :3] = prep_rgb
    prep_rgba[:, :, 3] = 1.0

    den_scene = None
    cam_obj = None
    cam_data = None
    comp_tree = None
    src_img = None
    loaded_img = None

    try:
        den_scene = bpy.data.scenes.new(f"_Tmp_JP_OIDN_{label}")
        den_scene.render.engine = "CYCLES"
        den_scene.cycles.device = "CPU"
        den_scene.cycles.samples = 1
        den_scene.cycles.use_denoising = False
        den_scene.cycles.use_adaptive_sampling = False

        den_scene.render.use_compositing = True
        den_scene.render.use_sequencer = False
        if hasattr(den_scene.render, "compositor_device"):
            den_scene.render.compositor_device = "CPU"
        if hasattr(den_scene.render, "compositor_denoise_device"):
            den_scene.render.compositor_denoise_device = "CPU"
        if hasattr(den_scene.render, "compositor_precision"):
            den_scene.render.compositor_precision = "FULL"
        if hasattr(den_scene.render, "compositor_denoise_final_quality"):
            den_scene.render.compositor_denoise_final_quality = "HIGH"

        den_scene.render.resolution_x = int(w)
        den_scene.render.resolution_y = int(h)
        den_scene.render.resolution_percentage = 100
        den_scene.view_settings.view_transform = "Raw"
        try:
            den_scene.view_settings.look = "None"
        except Exception:
            pass
        den_scene.view_settings.exposure = 0.0
        den_scene.view_settings.gamma = 1.0
        den_scene.render.image_settings.file_format = "OPEN_EXR"
        den_scene.render.image_settings.color_mode = "RGBA"
        den_scene.render.image_settings.color_depth = "32"

        cam_data = bpy.data.cameras.new(f"_Tmp_JP_OIDN_Cam_{label}")
        cam_obj = bpy.data.objects.new(f"_Tmp_JP_OIDN_Cam_{label}", cam_data)
        den_scene.collection.objects.link(cam_obj)
        den_scene.camera = cam_obj

        api_mode = "compositor_effects"
        if hasattr(den_scene, "compositor_effects"):
            comp_tree = bpy.data.node_groups.new(f"_Tmp_JP_OIDN_Tree_{label}", "CompositorNodeTree")
            comp_tree.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
            eff = den_scene.compositor_effects.new(f"OIDN_{label}")
            eff.node_group = comp_tree
            out_node = comp_tree.nodes.new("NodeGroupOutput")
            out_socket = out_node.inputs["Image"]
        elif hasattr(den_scene, "compositing_node_group"):
            api_mode = "compositing_node_group"
            comp_tree = bpy.data.node_groups.new(f"_Tmp_JP_OIDN_Tree_{label}", "CompositorNodeTree")
            comp_tree.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
            den_scene.compositing_node_group = comp_tree
            out_node = comp_tree.nodes.new("NodeGroupOutput")
            out_socket = out_node.inputs["Image"]
        else:
            api_mode = "legacy_node_tree"
            den_scene.use_nodes = True
            comp_tree = den_scene.node_tree
            comp_tree.nodes.clear()
            out_node = comp_tree.nodes.new("CompositorNodeComposite")
            out_socket = out_node.inputs["Image"]

        src_img = bpy.data.images.new(
            name=f"_Tmp_JP_OIDN_Src_{label}",
            width=int(w),
            height=int(h),
            alpha=True,
            float_buffer=True,
        )
        src_img.colorspace_settings.name = "Linear Rec.709"
        src_img.pixels.foreach_set(prep_rgba.ravel())

        img_node = comp_tree.nodes.new("CompositorNodeImage")
        img_node.image = src_img

        den_node = comp_tree.nodes.new("CompositorNodeDenoise")
        if "HDR" in den_node.inputs:
            den_node.inputs["HDR"].default_value = bool(hdr)
        elif hasattr(den_node, "use_hdr"):
            den_node.use_hdr = bool(hdr)

        if "Prefilter" in den_node.inputs:
            for cand in (prefilter, prefilter.title(), prefilter.upper()):
                try:
                    den_node.inputs["Prefilter"].default_value = cand
                    break
                except Exception:
                    continue
        elif hasattr(den_node, "prefilter"):
            for cand in (prefilter.upper(), prefilter.title()):
                try:
                    den_node.prefilter = cand
                    break
                except Exception:
                    continue

        if "Quality" in den_node.inputs:
            for cand in (quality, quality.title(), quality.upper()):
                try:
                    den_node.inputs["Quality"].default_value = cand
                    break
                except Exception:
                    continue

        comp_tree.links.new(img_node.outputs["Image"], den_node.inputs["Image"])
        comp_tree.links.new(den_node.outputs["Image"], out_socket)

        with tempfile.TemporaryDirectory(prefix="jp_oidn_") as td:
            out_exr = str(Path(td) / f"oidn_{label}.exr")
            den_scene.render.filepath = out_exr
            with bpy.context.temp_override(scene=den_scene):
                bpy.ops.render.render(write_still=True, scene=den_scene.name)

            if not Path(out_exr).exists():
                raise RuntimeError(f"Compositor OIDN did not write expected EXR: {out_exr}")

            loaded_img = bpy.data.images.load(out_exr, check_existing=False)
            loaded_img.colorspace_settings.name = "Linear Rec.709"
            out_buf = np.empty(h * w * 4, dtype=np.float32)
            loaded_img.pixels.foreach_get(out_buf)

        den_rgba = np.nan_to_num(out_buf.reshape((h, w, 4)), nan=0.0, posinf=0.0, neginf=0.0)
        den_rgba[:, :, :3] = np.maximum(den_rgba[:, :, :3], 0.0)
        if clamp_01 or not hdr:
            den_rgba[:, :, :3] = np.clip(den_rgba[:, :, :3], 0.0, 1.0)
        den_rgba[:, :, 3] = orig_alpha

        diff = den_rgba[:, :, :3] - clean_rgba[:, :, :3]
        rms_delta = (
            float(np.sqrt(np.mean(diff[covered_mask] ** 2)))
            if (covered_mask is not None and covered_mask.any())
            else float(np.sqrt(np.mean(diff ** 2)))
        )
        return den_rgba, {
            "method": "compositor_oidn_cpu",
            "api": api_mode,
            "rms_delta": round(rms_delta, 6),
            "elapsed_sec": round(time.perf_counter() - t0, 3),
        }

    except Exception as exc:
        print(f"    -> [warn] Compositor OIDN failed for {label} ({exc}); falling back to raw Cycles buffer.")
        return clean_rgba, {
            "method": "fallback_raw",
            "error": str(exc),
            "elapsed_sec": round(time.perf_counter() - t0, 3),
        }

    finally:
        for datablock, coll in (
            (loaded_img, bpy.data.images),
            (src_img, bpy.data.images),
            (den_scene, bpy.data.scenes),
        ):
            if datablock is not None:
                try:
                    coll.remove(datablock)
                except Exception:
                    pass
        for datablock, coll in (
            (comp_tree, bpy.data.node_groups),
            (cam_obj, bpy.data.objects),
            (cam_data, bpy.data.cameras),
        ):
            if datablock is not None and getattr(datablock, "users", 0) == 0:
                try:
                    coll.remove(datablock)
                except Exception:
                    pass


# ---------------------------------------------------------------------------
# Step 4: Dual-Tier WebP Encoding via `sharp`
# ---------------------------------------------------------------------------


def _encode_lightmap_webps_via_sharp(
    src_png: Path,
    desktop_out: Path,
    mobile_out: Path,
    *,
    desktop_res: int = 2048,
    mobile_res: int = 1024,
) -> dict[str, Any]:
    """Encode 2048px Desktop (<950 KB) & 1024px Mobile (<320 KB) linear RGB WebPs using `sharp`."""
    desktop_out.parent.mkdir(parents=True, exist_ok=True)
    mobile_out.parent.mkdir(parents=True, exist_ok=True)

    node_script = r"""
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [srcPng, desktopOut, mobileOut, homeSrcDir, dtResStr, mbResStr, dtMaxStr, mbMaxStr] = process.argv.slice(1);
const dtRes = Number(dtResStr);
const mbRes = Number(mbResStr);
const dtMaxBytes = Number(dtMaxStr);
const mbMaxBytes = Number(mbMaxStr);

function resolvePkgJson(dir) {
  const localPkg = path.join(dir, 'package.json');
  if (fs.existsSync(path.join(dir, 'node_modules'))) return localPkg;
  try {
    const commonDir = execFileSync('git', ['rev-parse', '--git-common-dir'], {
      cwd: dir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (commonDir) {
      const repoRoot = path.dirname(path.resolve(dir, commonDir));
      const sharedPkg = path.join(repoRoot, 'home-src', 'package.json');
      if (fs.existsSync(path.join(repoRoot, 'home-src', 'node_modules'))) return sharedPkg;
    }
  } catch {}
  return localPkg;
}

const req = createRequire(resolvePkgJson(homeSrcDir));
const { default: sharp } = await import(pathToFileURL(req.resolve('sharp')).href);

async function encodeTier(outPath, targetRes, qualities, maxBytes) {
  let chosen = null;
  let chosenQ = qualities[qualities.length - 1];
  const srcMeta = await sharp(srcPng).metadata();
  for (const q of qualities) {
    let pipe = sharp(srcPng);
    if (srcMeta.width !== targetRes || srcMeta.height !== targetRes) {
      pipe = pipe.resize(targetRes, targetRes, { fit: 'fill', kernel: sharp.kernel.lanczos3 });
    }
    const buf = await pipe.removeAlpha().webp({ quality: q, effort: 6, smartSubsample: false }).toBuffer();
    chosen = buf;
    chosenQ = q;
    if (buf.byteLength < maxBytes) break;
  }
  if (!chosen || chosen.byteLength >= maxBytes) {
    throw new Error(`Lightmap ${outPath} size ${chosen?.byteLength ?? 0} B exceeds budget ${maxBytes} B`);
  }
  fs.writeFileSync(outPath, chosen);
  const meta = await sharp(chosen).metadata();
  return {
    path: outPath,
    width: meta.width,
    height: meta.height,
    bytes: chosen.byteLength,
    kb: Number((chosen.byteLength / 1024).toFixed(2)),
    quality: chosenQ,
  };
}

const desktop = await encodeTier(desktopOut, dtRes, [86, 82, 78, 74, 68, 62], dtMaxBytes);
const mobile = await encodeTier(mobileOut, mbRes, [75, 72, 68, 64, 60, 56, 52, 48], mbMaxBytes);
console.log(JSON.stringify({ desktop, mobile }));
"""

    proc = subprocess.run(
        [
            "node",
            "--input-type=module",
            "-e",
            node_script,
            str(src_png),
            str(desktop_out),
            str(mobile_out),
            str(HOME_SRC_DIR),
            str(desktop_res),
            str(mobile_res),
            str(DESKTOP_MAX_WEBP_BYTES),
            str(MOBILE_MAX_WEBP_BYTES),
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.returncode != 0:
        raise RuntimeError(
            f"sharp WebP lightmap encoding failed (exit {proc.returncode}):\n"
            f"STDOUT: {proc.stdout}\nSTDERR: {proc.stderr}"
        )
    return json.loads(proc.stdout.strip().splitlines()[-1])


# ---------------------------------------------------------------------------
# Public Entrypoint: UV2 Pack + 3-Pass Cycles Bake + OIDN + Dual WebP Encode
# ---------------------------------------------------------------------------


def bake_japan_lightmap(
    scene: Any,
    groups: dict[str, Any],
    layout: dict[str, Any] | None = None,
    *,
    lightmap_out: Path = DEFAULT_LIGHTMAP_WEBP,
    lightmap_mobile_out: Path = DEFAULT_LIGHTMAP_MOBILE_WEBP,
    bake_res: int = 2048,
    bake_samples: int = 48,
    skip_bake: bool = False,
) -> dict[str, Any]:
    """Pack unified UV2 (`UVMap_Light`) and bake 2K/1K linear RGB Cycles lightmap WebPs."""
    import bpy
    import numpy as np

    t_total = time.perf_counter()
    bake_targets = collect_japan_bake_targets(groups)
    uv2_stats = pack_unified_japan_uv2(bake_targets)

    if skip_bake:
        print("\n[JP-Bake] Skipped Cycles lightmap baking (--skip-bake set; UV2 atlas packed).")
        return {"skipped_bake": True, "uv2": uv2_stats}

    print(
        f"\n[JP-Bake] Starting 3-pass Cycles CPU RGB Lightmap "
        f"({bake_res}x{bake_res}, {bake_samples} samples, diffuse_bounces=2 + Compositor CPU OIDN)..."
    )

    canonical_names = set(groups.keys())
    _configure_cycles_cpu_bake(scene, samples=bake_samples, diffuse_bounces=2)
    scene.render.bake.margin = max(3, min(6, int(round(UV2_PACK_MARGIN * bake_res))))
    try:
        scene.render.bake.margin_type = "EXTEND"
    except Exception:
        pass
    scene.render.bake.use_selected_to_active = False
    scene.render.bake.use_clear = True

    bake_img = bpy.data.images.new(
        name="_Tmp_JP_Cycles_BakeBuffer",
        width=bake_res,
        height=bake_res,
        alpha=True,
        float_buffer=True,
    )
    bake_img.colorspace_settings.name = "Linear Rec.709"
    bake_img.generated_color = (0.0, 0.0, 0.0, 0.0)

    fallback_mat = bpy.data.materials.new("_Tmp_JP_Bake_Fallback")
    fb_nt = _ensure_mat_nodes(fallback_mat)
    fb_bsdf = fb_nt.nodes.get("Principled BSDF")
    if fb_bsdf is not None:
        fb_bsdf.inputs["Base Color"].default_value = (0.45, 0.45, 0.45, 1.0)
        fb_bsdf.inputs["Roughness"].default_value = 0.78

    temp_nodes: list[tuple[Any, Any, Any]] = []
    added_fallback_slots: list[tuple[Any, list[int]]] = []
    processed_mats: set[int] = set()

    for obj in bake_targets:
        if len(obj.data.materials) == 0:
            obj.data.materials.append(fallback_mat)
            added_fallback_slots.append((obj, [-1]))
        else:
            replaced: list[int] = []
            for idx, m in enumerate(obj.data.materials):
                if m is None:
                    obj.data.materials[idx] = fallback_mat
                    replaced.append(idx)
            if replaced:
                added_fallback_slots.append((obj, replaced))

        for mat in obj.data.materials:
            if mat is None:
                continue
            mptr = mat.as_pointer()
            if mptr in processed_mats:
                continue
            processed_mats.add(mptr)
            nt = _ensure_mat_nodes(mat)
            prev_active = nt.nodes.active
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.name = "_Tmp_JP_Bake_Target"
            tex.image = bake_img
            tex.location = (-600, -450)
            nt.nodes.active = tex
            temp_nodes.append((nt, tex, prev_active))

    all_glass_objs = [o for o in bpy.data.objects if o.type == "MESH" and _is_glass_obj(o)]
    all_emissive_objs = [o for o in bpy.data.objects if o.type == "MESH" and _is_emissive_obj(o, canonical_names)]
    all_water_objs = [o for o in bpy.data.objects if o.type == "MESH" and _is_water_obj(o, canonical_names)]

    saved_hide_render = {o.as_pointer(): bool(o.hide_render) for o in bpy.data.objects}
    saved_hide_vp = {o.as_pointer(): bool(o.hide_viewport) for o in bpy.data.objects}
    saved_hide_get = {o.as_pointer(): bool(o.hide_get()) for o in bpy.data.objects}
    prev_world = scene.world

    tmp_col = bpy.data.collections.new("_Tmp_JP_Bake_Rig")
    scene.collection.children.link(tmp_col)
    proxy_objs: list[Any] = []
    proxy_mat = None
    bake_lights: list[Any] = []
    glass_bypass: list[tuple[Any, Any, Any, list[Any]]] = []

    def _clear_bake_img() -> None:
        zeros = np.zeros(bake_res * bake_res * 4, dtype=np.float32)
        bake_img.pixels.foreach_set(zeros)

    def _read_bake_img() -> Any:
        buf = np.empty(bake_res * bake_res * 4, dtype=np.float32)
        bake_img.pixels.foreach_get(buf)
        return buf.reshape((bake_res, bake_res, 4))

    try:
        proxy_objs, proxy_mat = _create_temp_cabin_shell_proxy(scene, tmp_col)
        bake_lights, detail_gi_light_count = _build_temp_sanctuary_warm_lights(tmp_col, layout, groups)
        glass_bypass = _enable_glass_shadow_bypass()

        # Select & activate UVMap_Light on all bake targets.
        bpy.ops.object.select_all(action="DESELECT")
        for obj in bake_targets:
            obj.hide_viewport = False
            obj.hide_set(False)
            obj.hide_render = False
            obj.select_set(True)
            obj.data.uv_layers.active = obj.data.uv_layers[UV_LIGHTMAP_NAME]
        bpy.context.view_layer.objects.active = bake_targets[0]

        # Hide colliders, dynamic Koi, water planes, glass, and emissive shells during baking.
        for grp_name in ("Col_Japan_Floors", "Col_Japan_Blockers", "Japan_Water", "Japan_Dynamic", "Japan_Emissive"):
            if grp_name in groups and groups[grp_name] is not None:
                _set_hierarchy_render_vis(groups[grp_name], True)
        for g_obj in all_glass_objs:
            g_obj.hide_render = True
        for w_obj in all_water_objs:
            w_obj.hide_render = True
        for e_obj in all_emissive_objs:
            e_obj.hide_render = True

        # Keep Japan_Static, opaque trunks, alpha-masked foliage canopies, and Cabin Proxy visible as occluders!
        for grp_name in ("Japan_Static", "Japan_Foliage"):
            if grp_name in groups and groups[grp_name] is not None:
                for child in _iter_descendants(groups[grp_name]):
                    if (
                        not _is_glass_obj(child)
                        and not _is_water_obj(child, canonical_names)
                        and not _is_emissive_obj(child, canonical_names)
                    ):
                        child.hide_render = False
        for p_obj in proxy_objs:
            p_obj.hide_render = False

        denoise_stats: dict[str, Any] = {}

        # ------------------------------------------------------------------
        # Pass 1: Channel R — Contact & Architectural AO (48 samples, dist=2.6m) + OIDN
        # ------------------------------------------------------------------
        t_pass = time.perf_counter()
        print(f"  [Pass 1/3] Baking Channel R (AO, {bake_samples} samples, ao_distance=2.6m) + OIDN...")
        for lo in bake_lights:
            lo.hide_render = True
        _set_world_solid(scene, (1.0, 1.0, 1.0), strength=1.0, ao_distance=2.6)
        _clear_bake_img()
        bpy.ops.object.bake(type="AO", uv_layer=UV_LIGHTMAP_NAME)
        ao_raw = _read_bake_img()
        covered_mask = ao_raw[:, :, 3] > 0.5
        ao_den, denoise_stats["R_ao"] = denoise_linear_bake_buffer(
            ao_raw,
            label="R_ao",
            hdr=True,
            clamp_01=True,
            prefilter="Accurate",
            quality="High",
            covered_mask=covered_mask,
            fill_rgb=(1.0, 1.0, 1.0),
        )
        r_ao = np.clip(np.nan_to_num(ao_den[:, :, 0], nan=1.0), 0.0, 1.0).astype(np.float32)
        r_ao = np.where(covered_mask, r_ao, np.float32(1.0))
        print(
            f"    -> Pass 1 done in {time.perf_counter() - t_pass:.1f}s "
            f"(covered={100.0 * float(covered_mask.mean()):.1f}%, oidn={denoise_stats['R_ao']['method']})"
        )

        # ------------------------------------------------------------------
        # Pass 2: Channel G — Indirect Sky Hemisphere Bounce (white world=1.0, lights OFF) + OIDN
        # ------------------------------------------------------------------
        t_pass = time.perf_counter()
        print(f"  [Pass 2/3] Baking Channel G (Sky Hemisphere Bounce, {bake_samples} samples, bounces=2) + OIDN...")
        for lo in bake_lights:
            lo.hide_render = True
        muted_em = _mute_all_emissive_materials()
        try:
            _set_world_solid(scene, (1.0, 1.0, 1.0), strength=1.0, ao_distance=2.6)
            _clear_bake_img()
            bpy.ops.object.bake(
                type="DIFFUSE",
                pass_filter={"DIRECT", "INDIRECT"},
                uv_layer=UV_LIGHTMAP_NAME,
            )
            sky_raw = _read_bake_img()
        finally:
            _restore_emissive_materials(muted_em)

        sky_den, denoise_stats["G_sky"] = denoise_linear_bake_buffer(
            sky_raw,
            label="G_sky",
            hdr=True,
            prefilter="Accurate",
            quality="High",
            covered_mask=covered_mask,
            fill_rgb=None,
        )
        sky_lum = (
            0.2126 * sky_den[:, :, 0]
            + 0.7152 * sky_den[:, :, 1]
            + 0.0722 * sky_den[:, :, 2]
        )
        g_sky = np.clip(sky_lum / SKY_NORMALIZE_DIVISOR, 0.0, 1.0).astype(np.float32)
        g_sky = np.where(covered_mask, g_sky, np.float32(0.0))
        print(
            f"    -> Pass 2 done in {time.perf_counter() - t_pass:.1f}s "
            f"(oidn={denoise_stats['G_sky']['method']})"
        )

        # ------------------------------------------------------------------
        # Pass 3: Channel B — True Path-Traced Warm Sanctuary Bounce (world=0.0, all fixtures ON) + OIDN
        # ------------------------------------------------------------------
        t_pass = time.perf_counter()
        print(
            f"  [Pass 3/3] Baking Channel B (Warm Sanctuary GI Bounce, {len(bake_lights)} physical lights, "
            f"{bake_samples} samples) + OIDN..."
        )
        for lo in bake_lights:
            lo.hide_render = False
        muted_em = _mute_all_emissive_materials()
        try:
            _set_world_solid(scene, (0.0, 0.0, 0.0), strength=0.0, ao_distance=2.6)
            _clear_bake_img()
            bpy.ops.object.bake(
                type="DIFFUSE",
                pass_filter={"DIRECT", "INDIRECT"},
                uv_layer=UV_LIGHTMAP_NAME,
            )
            warm_raw = _read_bake_img()
        finally:
            _restore_emissive_materials(muted_em)

        warm_den, denoise_stats["B_warm"] = denoise_linear_bake_buffer(
            warm_raw,
            label="B_warm",
            hdr=True,
            prefilter="Accurate",
            quality="High",
            covered_mask=covered_mask,
            fill_rgb=(0.0, 0.0, 0.0),
        )
        warm_lum = (
            0.2126 * warm_den[:, :, 0]
            + 0.7152 * warm_den[:, :, 1]
            + 0.0722 * warm_den[:, :, 2]
        )
        b_warm = np.clip(
            np.power(np.clip(warm_lum / WARM_NORMALIZE_DIVISOR, 0.0, 1.0), WARM_ENCODE_GAMMA),
            0.0,
            1.0,
        ).astype(np.float32)
        b_warm = np.where(covered_mask, b_warm, np.float32(0.0))
        print(
            f"    -> Pass 3 done in {time.perf_counter() - t_pass:.1f}s "
            f"(oidn={denoise_stats['B_warm']['method']})"
        )

        # ------------------------------------------------------------------
        # Composite Linear 8-bit RGB -> Dual-Tier WebP (2048px Desktop & 1024px Mobile)
        # ------------------------------------------------------------------
        out_rgba = np.empty((bake_res, bake_res, 4), dtype=np.float32)
        out_rgba[:, :, 0] = r_ao
        out_rgba[:, :, 1] = g_sky
        out_rgba[:, :, 2] = b_warm
        out_rgba[:, :, 3] = 1.0

        out_img = bpy.data.images.new(
            name="_Tmp_JP_Lightmap_RGB",
            width=bake_res,
            height=bake_res,
            alpha=False,
            float_buffer=False,
        )
        out_img.colorspace_settings.name = "Non-Color"
        out_img.pixels.foreach_set(out_rgba.ravel())

        with tempfile.TemporaryDirectory(prefix="jp_lm_png_") as td:
            tmp_png = Path(td) / "japan_lightmap_linear.png"
            save_scene = None
            try:
                save_scene = bpy.data.scenes.new("_Tmp_JP_Raw_PNG_Save")
                save_scene.view_settings.view_transform = "Raw"
                try:
                    save_scene.view_settings.look = "None"
                except Exception:
                    pass
                save_scene.view_settings.exposure = 0.0
                save_scene.view_settings.gamma = 1.0
                save_scene.render.image_settings.file_format = "PNG"
                save_scene.render.image_settings.color_mode = "RGB"
                save_scene.render.image_settings.color_depth = "8"
                save_scene.render.image_settings.compression = 15
                out_img.save_render(str(tmp_png), scene=save_scene)
            finally:
                if save_scene is not None:
                    try:
                        bpy.data.scenes.remove(save_scene)
                    except Exception:
                        pass
            bpy.data.images.remove(out_img)

            webp_info = _encode_lightmap_webps_via_sharp(
                tmp_png,
                desktop_out=lightmap_out,
                mobile_out=lightmap_mobile_out,
                desktop_res=bake_res,
                mobile_res=min(1024, bake_res),
            )

        def _ch_stats(ch: Any) -> dict[str, float]:
            valid = ch[covered_mask] if covered_mask.any() else ch.ravel()
            return {
                "min": round(float(valid.min()), 4),
                "mean": round(float(valid.mean()), 4),
                "p50": round(float(np.percentile(valid, 50.0)), 4),
                "p95": round(float(np.percentile(valid, 95.0)), 4),
                "p99": round(float(np.percentile(valid, 99.0)), 4),
                "max": round(float(valid.max()), 4),
            }

        stats = {
            "skipped_bake": False,
            "uv2": uv2_stats,
            "resolution": [bake_res, bake_res],
            "samples": bake_samples,
            "warm_lights_total": len(bake_lights),
            "detail_gi_lights": detail_gi_light_count,
            "covered_pct": round(100.0 * float(covered_mask.mean()), 2),
            "R_ao": _ch_stats(r_ao),
            "G_sky": _ch_stats(g_sky),
            "B_warm": _ch_stats(b_warm),
            "denoise": denoise_stats,
            "webp": webp_info,
            "elapsed_sec": round(time.perf_counter() - t_total, 2),
        }

        print(f"\n[JP-Bake] Encoded dual-tier Cycles RGB lightmaps in {stats['elapsed_sec']:.1f}s:")
        print(
            f"  - Desktop: {webp_info['desktop']['path']} "
            f"({webp_info['desktop']['width']}x{webp_info['desktop']['height']}, "
            f"q={webp_info['desktop']['quality']}, {webp_info['desktop']['kb']:.2f} KB < 950 KB)"
        )
        print(
            f"  - Mobile : {webp_info['mobile']['path']} "
            f"({webp_info['mobile']['width']}x{webp_info['mobile']['height']}, "
            f"q={webp_info['mobile']['quality']}, {webp_info['mobile']['kb']:.2f} KB < 320 KB)"
        )
        for label, key in (
            ("R (AO)       ", "R_ao"),
            ("G (SkyBounce)", "G_sky"),
            ("B (WarmGI)   ", "B_warm"),
        ):
            s = stats[key]
            print(
                f"  - {label}: min={s['min']:.4f} p50={s['p50']:.4f} mean={s['mean']:.4f} "
                f"p95={s['p95']:.4f} p99={s['p99']:.4f} max={s['max']:.4f}"
            )
        return stats

    finally:
        _restore_glass_shadow_bypass(glass_bypass)

        # Remove temporary Cabin Shell Proxy & physical bake lights so ZERO temporary objects leak into .blend/.glb!
        for lo in bake_lights:
            ldata = lo.data
            try:
                bpy.data.objects.remove(lo, do_unlink=True)
            except Exception:
                pass
            if ldata is not None and ldata.users == 0:
                try:
                    bpy.data.lights.remove(ldata)
                except Exception:
                    pass

        for po in proxy_objs:
            pmesh = po.data
            try:
                bpy.data.objects.remove(po, do_unlink=True)
            except Exception:
                pass
            if pmesh is not None and pmesh.users == 0:
                try:
                    bpy.data.meshes.remove(pmesh)
                except Exception:
                    pass

        if proxy_mat is not None and proxy_mat.users == 0:
            try:
                bpy.data.materials.remove(proxy_mat)
            except Exception:
                pass

        try:
            if tmp_col.name in scene.collection.children:
                scene.collection.children.unlink(tmp_col)
            bpy.data.collections.remove(tmp_col)
        except Exception:
            pass

        # Clean up temporary bake image texture nodes & fallback slots.
        for nt, tex, prev_active in temp_nodes:
            try:
                nt.nodes.remove(tex)
            except Exception:
                pass
            if prev_active is not None:
                try:
                    nt.nodes.active = prev_active
                except Exception:
                    pass

        for obj, idxs in added_fallback_slots:
            if idxs == [-1]:
                obj.data.materials.clear()
            else:
                for idx in idxs:
                    if idx < len(obj.data.materials):
                        obj.data.materials[idx] = None

        if fallback_mat.users == 0:
            try:
                bpy.data.materials.remove(fallback_mat)
            except Exception:
                pass
        if bake_img.name in bpy.data.images:
            try:
                bpy.data.images.remove(bake_img)
            except Exception:
                pass

        # Restore primary UVMap active for render while keeping UVMap_Light at index 1!
        for obj in bake_targets:
            uvs = obj.data.uv_layers
            if len(uvs) >= 2:
                uvs.active = uvs[0]
                uvs[0].active_render = True

        # Restore world & object visibility flags.
        if prev_world is not None:
            scene.world = prev_world
        for obj in bpy.data.objects:
            ptr = obj.as_pointer()
            if ptr in saved_hide_render:
                obj.hide_render = saved_hide_render[ptr]
            if ptr in saved_hide_vp:
                obj.hide_viewport = saved_hide_vp[ptr]
            if ptr in saved_hide_get:
                try:
                    obj.hide_set(saved_hide_get[ptr])
                except Exception:
                    pass
