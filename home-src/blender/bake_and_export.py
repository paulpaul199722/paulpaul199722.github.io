#!/usr/bin/env python3
"""Master Cycles RGB Lightmap Baker, GLB Exporter & 6-Angle Beauty Renderer (v3).

Orchestrates the 3 parallel Blender 5.3 architectural builders (`build_shell`,
`build_interior`, `build_landscape`), packs a hero-weighted non-overlapping unified
UV2 atlas (`UVMap_Light` -> `TEXCOORD_1`), bakes a 3-channel linear RGB lightmap
(R=AO, G=Exterior Sky Bounce, B=Warm Interior Light Spill) on Cycles CPU with
post-bake Compositor OpenImageDenoise (OIDN), saves the editable `.blend` with
luxury obsidian-dusk lighting, exports `nordic_cabin_raw.glb`, and renders 6
Cycles AgX beauty verification PNGs.

Usage:
    /opt/homebrew/bin/blender --background --factory-startup --python-exit-code 1 \\
        --python home-src/blender/bake_and_export.py -- \\
        [--skip-bake] [--skip-renders] [--samples 56] [--bake-samples 44] [--bake-res 2048]
"""

from __future__ import annotations

import argparse
import json
import math
import re
import struct
import sys
import tempfile
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Iterable

# Ensure sibling builder modules in `home-src/blender/` are importable.
SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

HOME_SRC_DIR = SCRIPT_DIR.parent
DEFAULT_LAYOUT_PATH = SCRIPT_DIR / "cabin_layout.json"
DEFAULT_ASSETS_DIR = SCRIPT_DIR / "assets_cc0"
DEFAULT_CABIN_PBR_DIR = SCRIPT_DIR / "textures" / "cabin_pbr"
DEFAULT_LIGHTMAP_PATH = HOME_SRC_DIR / "public" / "textures" / "cabin_lightmap.png"
DEFAULT_BLEND_PATH = SCRIPT_DIR / "nordic_cabin.blend"
DEFAULT_GLB_PATH = SCRIPT_DIR / "nordic_cabin_raw.glb"
DEFAULT_RENDERS_DIR = SCRIPT_DIR / "renders_tmp"

CANONICAL_GROUP_NAMES: tuple[str, ...] = (
    "Cabin_Static",
    "Roof_Detachable",
    "Lights_Emissive",
    "Window_Glass",
    "Foliage_Crowns",
    "Tree_Trunks",
    "Snow_Overlay",
    "Col_Walkable",
)

BAKE_INCLUDE_GROUPS: tuple[str, ...] = (
    "Cabin_Static",
    "Roof_Detachable",
    "Tree_Trunks",
)

BAKE_EXCLUDE_GROUPS: tuple[str, ...] = (
    "Window_Glass",
    "Lights_Emissive",
    "Col_Walkable",
    "Snow_Overlay",
    "Foliage_Crowns",
)

UV_PRIMARY_NAME = "UVMap"
UV_LIGHTMAP_NAME = "UVMap_Light"

# All 19 canonical interactive v2 Prop_* nodes (13 v1 + 6 v2 architectural/interior props).
EXPECTED_V2_PROP_NAMES: tuple[str, ...] = (
    # v1 (13)
    "Prop_Front_Door",
    "Prop_Patio_Door",
    "Prop_Fireplace",
    "Prop_Vinyl_Player",
    "Prop_Study_PC",
    "Prop_Desk_Lamp",
    "Prop_Loft_Blinds",
    "Prop_Bedside_Lamp",
    "Prop_Pill_Box",
    "Prop_Dumbbells",
    "Prop_Main_Dimmer",
    "Prop_Garden_Lights",
    "Prop_Weather_Station",
    # v2 (+6)
    "Prop_Atrium_Pendant",
    "Prop_Espresso_Bar",
    "Prop_Wall_Clock",
    "Prop_Terrace_Tub",
    "Prop_Wellness_Mirror",
    "Prop_String_Lights",
)

# Hero-weighted UV2 texel density tiers (linear multipliers applied after average_islands_scale).
UV2_HERO_TEXEL_WEIGHT = 1.75
UV2_STANDARD_TEXEL_WEIGHT = 1.0
UV2_BACKGROUND_TEXEL_WEIGHT = 0.55
UV2_MICRO_TEXEL_WEIGHT = 0.35

# Fractional UV2 island margin for pack_islands(margin_method='FRACTION').
# At 2048x2048, 0.0015 yields ~3.1px half-margin (~6.1px inter-island gap, 3 clean mip levels)
# while avoiding the margin starvation that collapsed 45k-poly beveled cabin meshes to <1.2%
# atlas utilization at 0.004 (boosting hero texel density ~11x from 3.4 -> ~38 px/m!).
UV2_PACK_MARGIN = 0.0015

UV2_HERO_NAMES: frozenset[str] = frozenset(
    {
        "Prop_Fireplace",
        "Chimney_Flue_Stack",
        "Cabin_Walls_Interior",
        "Floor_Ground_Oak",
        "Floor_Loft_Mezzanine",
        "Stairs_Floating_Timber",
        "Prop_Espresso_Bar",
        "Prop_Terrace_Tub",
        "Living_Sectional_Sofa",
        "Living_Sofa_Pillows",
        "Living_Sofa_Throw",
        "Living_Coffee_Table",
        "Study_Walnut_Desk",
        "Loft_King_Bed",
    }
)

UV2_HERO_PREFIXES: tuple[str, ...] = (
    "Prop_Fireplace",
    "Chimney_Flue_Stack",
    "Stairs_Floating_Timber",
    "Prop_Espresso_Bar",
    "Prop_Terrace_Tub",
)

UV2_BACKGROUND_NAMES: frozenset[str] = frozenset(
    {
        "Plinth_Base",
        "Yard_Ground_Terrain",
        "Roof_Upper_Main",
        "Roof_Main_LivingWing",
        "Roof_Main_LoftWing",
        "Roof_Wellness_Canopy",
        "Tree_Trunks",
    }
)

# Tiny high-poly hardware & pebble meshes down-weighted to 0.35x to curb UV2 island
# fragmentation, shrink cabin_lightmap.png size, and yield sharper hero interior bounce.
UV2_MICRO_NAMES: frozenset[str] = frozenset(
    {
        "Yard_Boulder_Pebbles",
        "String_Lights_Hardware",
        "Dumbbell_Rack_Set",
        "Weather_Station_Mast",
    }
)

# All 30 cabin micro-detail packs (`CD_01..30`) receive 0.35x UV2 texel density so
# hero interior/exterior surfaces preserve crisp 2K lightmap resolution without island fragmentation.
UV2_MICRO_PREFIXES: tuple[str, ...] = ("CD_",)


# ---------------------------------------------------------------------------
# CLI Parsing (works both via `blender --python ... -- <args>` and `python3`)
# ---------------------------------------------------------------------------


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    """Parse CLI arguments after `--` when invoked from Blender, or directly."""
    if argv is None:
        raw = sys.argv[1:]
        if "--" in raw:
            raw = raw[raw.index("--") + 1 :]
        elif any(Path(sys.argv[0]).name.lower().startswith(p) for p in ("blender",)):
            raw = []
    else:
        raw = list(argv)

    parser = argparse.ArgumentParser(
        description=(
            "Build the Nordic cabin scene, pack hero-weighted UV2, bake 3-channel "
            "Cycles CPU RGB lightmap + Compositor OIDN, save .blend, export .glb, "
            "and render 6 beauty PNGs."
        )
    )
    parser.add_argument(
        "--skip-bake",
        action="store_true",
        help="Skip Cycles 3-pass lightmap baking (UV2 packing still runs).",
    )
    parser.add_argument(
        "--skip-renders",
        action="store_true",
        help="Skip rendering the 6 Cycles beauty verification PNGs.",
    )
    parser.add_argument(
        "--samples",
        type=int,
        default=48,
        help="Cycles render samples for beauty PNGs (default: 48; e.g. 56 for v3 craft).",
    )
    parser.add_argument(
        "--bake-samples",
        type=int,
        default=None,
        help=(
            "Explicit Cycles samples per lightmap bake pass (e.g. 44 for v3 craft). "
            "Defaults to min(--samples, 40) when omitted."
        ),
    )
    parser.add_argument(
        "--bake-res",
        type=int,
        default=2048,
        help="Square lightmap resolution in pixels (default: 2048).",
    )
    parser.add_argument(
        "--render-width",
        type=int,
        default=1280,
        help="Beauty render width in pixels (default: 1280).",
    )
    parser.add_argument(
        "--render-height",
        type=int,
        default=800,
        help="Beauty render height in pixels (default: 800).",
    )
    parser.add_argument(
        "--layout",
        type=Path,
        default=DEFAULT_LAYOUT_PATH,
        help="Path to cabin_layout.json.",
    )
    parser.add_argument(
        "--assets-dir",
        type=Path,
        default=DEFAULT_ASSETS_DIR,
        help="Path to CC0 assets directory.",
    )
    parser.add_argument(
        "--lightmap-out",
        type=Path,
        default=DEFAULT_LIGHTMAP_PATH,
        help="Output path for 2048x2048 linear RGB lightmap PNG.",
    )
    parser.add_argument(
        "--blend-out",
        type=Path,
        default=DEFAULT_BLEND_PATH,
        help="Output path for editable .blend file.",
    )
    parser.add_argument(
        "--glb-out",
        type=Path,
        default=DEFAULT_GLB_PATH,
        help="Output path for raw .glb export.",
    )
    parser.add_argument(
        "--renders-dir",
        type=Path,
        default=DEFAULT_RENDERS_DIR,
        help="Output directory for the 6 Cycles beauty verification PNGs.",
    )

    args = parser.parse_args(raw)
    args.samples = max(1, int(args.samples))
    if args.bake_samples is None:
        args.bake_samples = min(args.samples, 40) if args.samples >= 40 else args.samples
    else:
        args.bake_samples = max(1, int(args.bake_samples))
    args.bake_res = max(64, int(args.bake_res))
    args.render_width = max(64, int(args.render_width))
    args.render_height = max(64, int(args.render_height))
    return args


# ---------------------------------------------------------------------------
# Coordinate & Color Helpers
# ---------------------------------------------------------------------------


def three_to_blender(pos: Iterable[float]) -> tuple[float, float, float]:
    """Map canonical Three.js (+X right, +Y up, +Z front) -> Blender (x, -z, y)."""
    x, y, z = (float(v) for v in pos)
    return (x, -z, y)


def blender_to_three(pos: Iterable[float]) -> tuple[float, float, float]:
    """Map Blender (+X right, +Z up, -Y front) -> Three.js (x, z, -y)."""
    x, y, z = (float(v) for v in pos)
    return (x, z, -y)


def srgb_to_linear_channel(c: float) -> float:
    """Convert a single sRGB channel [0, 1] to linear Rec.709."""
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def hex_to_linear_rgb(hex_color: str) -> tuple[float, float, float]:
    """Convert `#rrggbb` hex string to linear RGB tuple."""
    h = hex_color.strip().lstrip("#")
    if len(h) != 6:
        raise ValueError(f"Invalid hex color: {hex_color!r}")
    r = srgb_to_linear_channel(int(h[0:2], 16) / 255.0)
    g = srgb_to_linear_channel(int(h[2:4], 16) / 255.0)
    b = srgb_to_linear_channel(int(h[4:6], 16) / 255.0)
    return (r, g, b)


# ---------------------------------------------------------------------------
# Blender 5.3 Safe Helpers
# ---------------------------------------------------------------------------


def ensure_material_nodes(mat: Any) -> Any:
    """Safely obtain a Material's node_tree without triggering Blender 5.3 warnings."""
    if mat.node_tree is None:
        mat.use_nodes = True
    return mat.node_tree


def ensure_world_nodes(world: Any) -> Any:
    """Safely obtain a World's node_tree without triggering Blender 5.3 warnings."""
    if world.node_tree is None:
        world.use_nodes = True
    return world.node_tree


def configure_cycles_cpu(scene: Any, samples: int, exposure: float = -0.15) -> None:
    """Force Cycles CPU + OpenImageDenoise + AgX (NEVER Metal headlessly on M4 Pro)."""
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
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    try:
        scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    except Exception:
        pass
    try:
        scene.cycles.denoising_prefilter = "ACCURATE"
    except Exception:
        pass

    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 6
    scene.cycles.transparent_max_bounces = 16
    scene.cycles.volume_bounces = 0
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    scene.cycles.sample_clamp_direct = 16.0
    scene.cycles.sample_clamp_indirect = 8.0

    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "None"
    except Exception:
        pass
    scene.view_settings.exposure = float(exposure)
    scene.view_settings.gamma = 1.0


# ---------------------------------------------------------------------------
# Hierarchy, Prop Validation & Object Classification
# ---------------------------------------------------------------------------


def create_canonical_groups(scene: Any) -> dict[str, Any]:
    """Create the 8 canonical root Empty group nodes at (0, 0, 0)."""
    import bpy

    groups: dict[str, Any] = {}
    for name in CANONICAL_GROUP_NAMES:
        empty = bpy.data.objects.new(name, None)
        empty.location = (0.0, 0.0, 0.0)
        empty.rotation_euler = (0.0, 0.0, 0.0)
        empty.scale = (1.0, 1.0, 1.0)
        empty.empty_display_type = "PLAIN_AXES"
        empty.empty_display_size = 0.4
        scene.collection.objects.link(empty)
        groups[name] = empty
    return groups


def iter_descendants(root_obj: Any) -> list[Any]:
    """Return all descendants of a Blender object in deterministic BFS order."""
    out: list[Any] = []
    queue = list(root_obj.children)
    seen: set[int] = set()
    while queue:
        obj = queue.pop(0)
        key = obj.as_pointer()
        if key in seen:
            continue
        seen.add(key)
        out.append(obj)
        queue.extend(obj.children)
    return out


def get_top_group_name(obj: Any) -> str | None:
    """Return the canonical top-level Empty group name for an object, if any."""
    cur = obj
    while cur is not None:
        if cur.name in CANONICAL_GROUP_NAMES:
            return cur.name
        cur = cur.parent
    return None


_EMISSIVE_NAME_RE = re.compile(r"(?:^|[_\-\s])(?:emissive|embers?|leds?)(?:$|[_\-\s\d])")
_GLASS_NAME_RE = re.compile(r"(?:^|[_\-\s])(?:glass|glazing|window[_\-\s]?pane)(?:$|[_\-\s\d])")
_WATER_NAME_RE = re.compile(r"(?:^|[_\-\s])(?:water|tub[_\-\s]?water)(?:$|[_\-\s\d])")
_MIRROR_NAME_RE = re.compile(r"(?:^|[_\-\s])mirror[_\-\s]?reflective(?:$|[_\-\s\d])")


def material_is_emissive(mat: Any) -> bool:
    """Detect whether a material is primarily an emissive fixture/screen/ember."""
    if mat is None:
        return False
    lname = mat.name.lower()
    if _EMISSIVE_NAME_RE.search(lname):
        return True
    nt = mat.node_tree
    if nt is None:
        return False
    for node in nt.nodes:
        if node.type == "EMISSION":
            strength = node.inputs.get("Strength")
            if strength is not None and (strength.is_linked or float(strength.default_value) > 0.4):
                return True
        elif node.type == "BSDF_PRINCIPLED":
            em_str = node.inputs.get("Emission Strength")
            if em_str is not None and (em_str.is_linked or float(em_str.default_value) > 0.5):
                return True
    return False


def material_is_glass(mat: Any) -> bool:
    """Detect architectural glass / transmissive / transparent window materials."""
    if mat is None:
        return False
    lname = mat.name.lower()
    if _GLASS_NAME_RE.search(lname):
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
            if alpha is not None and not alpha.is_linked and float(alpha.default_value) < 0.65:
                return True
    return False


def is_emissive_object(obj: Any) -> bool:
    """Return True if an object is an emissive fixture rather than a baked static surface."""
    if get_top_group_name(obj) == "Lights_Emissive":
        return True
    if obj.name.startswith("Emissive_"):
        return True
    if obj.type == "MESH" and obj.data is not None and len(obj.data.materials) > 0:
        mats = [m for m in obj.data.materials if m is not None]
        if mats and all(material_is_emissive(m) for m in mats):
            return True
    return False


def is_glass_object(obj: Any) -> bool:
    """Return True if an object is window/door/balustrade glass (excluding reflective mirrors)."""
    if is_mirror_object(obj):
        return False
    if get_top_group_name(obj) == "Window_Glass":
        return True
    lname = obj.name.lower()
    if "glass" in lname and "frame" not in lname and "mullion" not in lname:
        return True
    if obj.type == "MESH" and obj.data is not None and len(obj.data.materials) > 0:
        mats = [m for m in obj.data.materials if m is not None]
        if mats and all(material_is_glass(m) for m in mats):
            return True
    return False


def material_is_water(mat: Any) -> bool:
    """Detect animated/shader water surface materials (e.g. Terrace_Tub_Water)."""
    if mat is None:
        return False
    return bool(_WATER_NAME_RE.search(mat.name.lower()))


def is_water_object(obj: Any) -> bool:
    """Return True if an object is a dynamic water surface excluded from static UV2 baking."""
    if obj.name == "Terrace_Tub_Water":
        return True
    if _WATER_NAME_RE.search(obj.name.lower()):
        return True
    if obj.type == "MESH" and obj.data is not None and len(obj.data.materials) > 0:
        mats = [m for m in obj.data.materials if m is not None]
        if mats and all(material_is_water(m) for m in mats):
            return True
    return False


def material_is_mirror(mat: Any) -> bool:
    """Detect high-metallic reflective mirror materials (e.g. Mat_Mirror_Reflective)."""
    if mat is None:
        return False
    lname = mat.name.lower()
    return lname == "mat_mirror_reflective" or bool(_MIRROR_NAME_RE.search(lname))


def is_mirror_object(obj: Any) -> bool:
    """Return True if an object uses exclusively reflective mirror materials excluded from UV2 bake."""
    if obj.type == "MESH" and obj.data is not None and len(obj.data.materials) > 0:
        mats = [m for m in obj.data.materials if m is not None]
        if mats and all(material_is_mirror(m) for m in mats):
            return True
    return False


def split_mirror_material_faces(groups: dict[str, Any]) -> int:
    """Split `Mat_Mirror_Reflective` faces out of mixed-material static meshes into
    dedicated `<name>_Mirror` sibling meshes so UV2 matte lightmap baking never touches
    the reflective mirror shader while frame faces bake normally.
    """
    import bmesh
    import bpy

    split_count = 0
    candidates: list[Any] = []
    seen_ptrs: set[int] = set()
    for grp_name in BAKE_INCLUDE_GROUPS:
        root = groups.get(grp_name)
        if root is None:
            continue
        for obj in iter_descendants(root):
            if obj.type != "MESH" or obj.data is None or len(obj.data.polygons) == 0:
                continue
            ptr = obj.as_pointer()
            if ptr in seen_ptrs:
                continue
            seen_ptrs.add(ptr)
            if len(obj.data.materials) <= 1:
                continue
            if any(material_is_mirror(m) for m in obj.data.materials):
                candidates.append(obj)

    for obj in candidates:
        if obj.data.users > 1:
            obj.data = obj.data.copy()
        mats = list(obj.data.materials)
        mirror_idxs = {i for i, m in enumerate(mats) if material_is_mirror(m)}
        if not mirror_idxs or len(mirror_idxs) == len(mats):
            continue

        used_mirror = any(p.material_index in mirror_idxs for p in obj.data.polygons)
        used_other = any(p.material_index not in mirror_idxs for p in obj.data.polygons)

        if not used_mirror:
            keep_map: dict[int, int] = {}
            new_mats: list[Any] = []
            for idx, m in enumerate(mats):
                if idx not in mirror_idxs:
                    keep_map[idx] = len(new_mats)
                    new_mats.append(m)
            for p in obj.data.polygons:
                p.material_index = keep_map.get(p.material_index, 0)
            obj.data.materials.clear()
            for m in new_mats:
                obj.data.materials.append(m)
            obj.data.update()
            continue

        if not used_other:
            mirror_mat = next(mats[i] for i in sorted(mirror_idxs))
            for p in obj.data.polygons:
                p.material_index = 0
            obj.data.materials.clear()
            obj.data.materials.append(mirror_mat)
            obj.data.update()
            continue

        mirror_mat = next(mats[i] for i in sorted(mirror_idxs))
        mirror_mesh = obj.data.copy()
        mirror_mesh.name = f"{obj.data.name}_Mirror"

        bm_m = bmesh.new()
        bm_m.from_mesh(mirror_mesh)
        del_non_mirror = [f for f in bm_m.faces if f.material_index not in mirror_idxs]
        if del_non_mirror:
            bmesh.ops.delete(bm_m, geom=del_non_mirror, context="FACES")
        loose_m = [v for v in bm_m.verts if not v.link_faces]
        if loose_m:
            bmesh.ops.delete(bm_m, geom=loose_m, context="VERTS")
        for f in bm_m.faces:
            f.material_index = 0
        bm_m.to_mesh(mirror_mesh)
        bm_m.free()
        mirror_mesh.materials.clear()
        mirror_mesh.materials.append(mirror_mat)
        mirror_mesh.update()

        mirror_obj = bpy.data.objects.new(f"{obj.name}_Mirror", mirror_mesh)
        mirror_obj.rotation_mode = obj.rotation_mode
        mirror_obj.matrix_basis = obj.matrix_basis.copy()
        mirror_obj.parent = obj.parent
        mirror_obj.matrix_parent_inverse = obj.matrix_parent_inverse.copy()
        for col in obj.users_collection:
            col.objects.link(mirror_obj)
        if not obj.users_collection:
            bpy.context.scene.collection.objects.link(mirror_obj)

        keep_map = {}
        new_mats = []
        for idx, m in enumerate(mats):
            if idx not in mirror_idxs:
                keep_map[idx] = len(new_mats)
                new_mats.append(m)

        bm_o = bmesh.new()
        bm_o.from_mesh(obj.data)
        del_mirror = [f for f in bm_o.faces if f.material_index in mirror_idxs]
        if del_mirror:
            bmesh.ops.delete(bm_o, geom=del_mirror, context="FACES")
        loose_o = [v for v in bm_o.verts if not v.link_faces]
        if loose_o:
            bmesh.ops.delete(bm_o, geom=loose_o, context="VERTS")
        for f in bm_o.faces:
            f.material_index = keep_map.get(f.material_index, 0)
        bm_o.to_mesh(obj.data)
        bm_o.free()
        obj.data.materials.clear()
        for m in new_mats:
            obj.data.materials.append(m)
        obj.data.update()
        split_count += 1

    if split_count:
        bpy.context.view_layer.update()
        print(f"  - Split {split_count} mixed-material `Mat_Mirror_Reflective` pane(s) into dedicated mirror mesh(es).")
    return split_count


def set_hierarchy_render_visibility(root_obj: Any, hide_render: bool) -> None:
    """Set `hide_render` on an object and all its descendants."""
    root_obj.hide_render = hide_render
    for child in iter_descendants(root_obj):
        child.hide_render = hide_render


def ensure_all_groups_export_visible(groups: dict[str, Any]) -> None:
    """Ensure all 8 canonical groups and descendants are viewport-visible for GLB export."""
    for grp in groups.values():
        grp.hide_viewport = False
        try:
            grp.hide_set(False)
        except Exception:
            pass
        for child in iter_descendants(grp):
            child.hide_viewport = False
            try:
                child.hide_set(False)
            except Exception:
                pass


def validate_scene_contract(layout: dict[str, Any], groups: dict[str, Any]) -> None:
    """Verify all 8 structural groups and all 19 required v2 Prop_* nodes exist in scene."""
    import bpy

    bpy.context.view_layer.update()

    print("\n[Validate] Structural Groups:")
    for name in CANONICAL_GROUP_NAMES:
        grp = groups.get(name) or bpy.data.objects.get(name)
        if grp is None:
            raise RuntimeError(f"Missing required structural group Empty: {name}")
        desc = iter_descendants(grp)
        mesh_count = sum(1 for o in desc if o.type == "MESH")
        tri_count = sum(
            sum(max(0, len(p.vertices) - 2) for p in o.data.polygons)
            for o in desc
            if o.type == "MESH" and o.data is not None
        )
        print(f"  - {name:18s}: {len(desc):3d} children ({mesh_count:3d} meshes, ~{tri_count:6d} tris)")

    required_props = layout.get("props", [])
    layout_prop_names = {prop["nodeName"] for prop in required_props}
    missing_from_layout = [n for n in EXPECTED_V2_PROP_NAMES if n not in layout_prop_names]
    missing: list[str] = []
    print(f"\n[Validate] Interactive Props ({len(required_props)} in layout; {len(EXPECTED_V2_PROP_NAMES)} expected in v2):")
    for prop in required_props:
        node_name = prop["nodeName"]
        obj = bpy.data.objects.get(node_name)
        if obj is None:
            missing.append(node_name)
            print(f"  - MISSING: {node_name}")
            continue
        world_bl = obj.matrix_world.translation
        world_three = blender_to_three(world_bl)
        pivot_spec = prop.get("animation", {}).get("pivot", prop.get("position", [0, 0, 0]))
        pos_spec = prop.get("position", [0, 0, 0])
        dist_pivot = math.dist(world_three, pivot_spec)
        dist_pos = math.dist(world_three, pos_spec)
        grp_name = get_top_group_name(obj) or "<unparented>"
        status = "OK" if min(dist_pivot, dist_pos) < 0.75 else "WARN_OFFSET"
        print(
            f"  - {node_name:22s} [{status:11s}] group={grp_name:15s} "
            f"three=({world_three[0]:+.2f}, {world_three[1]:+.2f}, {world_three[2]:+.2f}) "
            f"spec_pivot=({pivot_spec[0]:+.2f}, {pivot_spec[1]:+.2f}, {pivot_spec[2]:+.2f})"
        )

    if missing_from_layout:
        print(
            f"  - [warn] Layout defines {len(required_props)} props; missing {len(missing_from_layout)} "
            f"expected v2 prop entries: {missing_from_layout}"
        )
    else:
        print(f"  - All {len(EXPECTED_V2_PROP_NAMES)}/{len(EXPECTED_V2_PROP_NAMES)} canonical v2 Prop_* nodes validated.")

    if missing:
        raise RuntimeError(
            f"Scene validation failed: missing {len(missing)} required Prop_* nodes: {missing}"
        )


# ---------------------------------------------------------------------------
# Step 1: Hero-Weighted Non-Overlapping UV2 (`UVMap_Light`) Packing
# ---------------------------------------------------------------------------


def collect_bake_targets(groups: dict[str, Any]) -> list[Any]:
    """Collect opaque static meshes under Cabin_Static, Roof_Detachable, Tree_Trunks.

    Explicitly excludes emissive fixtures (`Emissive_*`), glass panes, water shader
    surfaces (`Terrace_Tub_Water`), and high-metallic reflective mirrors
    (`Mat_Mirror_Reflective`) so they never receive UV2 lightmap matte overwrites.
    """
    split_mirror_material_faces(groups)

    targets: list[Any] = []
    seen_ptrs: set[int] = set()
    excluded_emissive = 0
    excluded_glass = 0
    excluded_water = 0
    excluded_mirror = 0

    for grp_name in BAKE_INCLUDE_GROUPS:
        root = groups.get(grp_name)
        if root is None:
            continue
        for obj in iter_descendants(root):
            if obj.type != "MESH" or obj.data is None:
                continue
            if len(obj.data.polygons) == 0:
                continue
            if is_emissive_object(obj):
                excluded_emissive += 1
                continue
            if is_glass_object(obj):
                excluded_glass += 1
                continue
            if is_water_object(obj):
                excluded_water += 1
                continue
            if is_mirror_object(obj):
                excluded_mirror += 1
                continue
            # Guard zero-scale degenerate objects
            sx, sy, sz = (abs(v) for v in obj.matrix_world.to_scale())
            if sx < 1e-6 or sy < 1e-6 or sz < 1e-6:
                continue
            ptr = obj.as_pointer()
            if ptr not in seen_ptrs:
                seen_ptrs.add(ptr)
                targets.append(obj)

    print(
        f"\n[UV2] Collected {len(targets)} static bake targets "
        f"(excluded: {excluded_emissive} emissive, {excluded_glass} glass, "
        f"{excluded_water} water, {excluded_mirror} mirror)."
    )
    return targets


def classify_uv2_texel_tier(obj: Any) -> tuple[str, float]:
    """Classify a bake-target mesh into Hero (1.75x), Standard (1.0x), Background (0.55x), or Micro (0.35x).

    Walks the object's ancestor hierarchy so child meshes under `Prop_Fireplace`,
    `Prop_Espresso_Bar`, `Prop_Terrace_Tub`, or the `Tree_Trunks` group inherit
    their canonical tier automatically, while tiny high-fragmentation hardware/pebble
    meshes (`UV2_MICRO_NAMES`) receive the 0.35x micro tier.
    """
    cur = obj
    while cur is not None:
        name = cur.name
        if name in UV2_MICRO_NAMES or any(name.startswith(pfx) for pfx in UV2_MICRO_PREFIXES):
            return ("micro", UV2_MICRO_TEXEL_WEIGHT)
        if name in UV2_HERO_NAMES or any(name.startswith(pfx) for pfx in UV2_HERO_PREFIXES):
            return ("hero", UV2_HERO_TEXEL_WEIGHT)
        if name in UV2_BACKGROUND_NAMES:
            return ("background", UV2_BACKGROUND_TEXEL_WEIGHT)
        cur = cur.parent
    return ("standard", UV2_STANDARD_TEXEL_WEIGHT)


def pack_unified_uv2(bake_targets: list[Any]) -> dict[str, Any]:
    """Ensure UVMap (idx 0) + hero-weighted jointly packed non-overlapping UVMap_Light (idx 1)."""
    import bpy
    import numpy as np

    if not bake_targets:
        raise RuntimeError("No bake-target static meshes found under Cabin_Static/Roof_Detachable/Tree_Trunks.")

    t0 = time.perf_counter()
    print(f"\n[UV2] Preparing {len(bake_targets)} static meshes for hero-weighted `{UV_LIGHTMAP_NAME}` atlas...")

    # Ensure single-user mesh datablocks so instanced objects never overlap in UV2.
    duplicated_meshes = 0
    for obj in bake_targets:
        if obj.data.users > 1:
            obj.data = obj.data.copy()
            duplicated_meshes += 1

    # Save visibility state and temporarily unhide all bake targets for Edit Mode ops.
    saved_vis: list[tuple[Any, bool, bool]] = []
    for obj in bake_targets:
        saved_vis.append((obj, bool(obj.hide_viewport), bool(obj.hide_get())))
        obj.hide_viewport = False
        obj.hide_set(False)

    missing_uv0_objs: list[Any] = []
    for obj in bake_targets:
        uvs = obj.data.uv_layers
        if len(uvs) == 0:
            uv0 = uvs.new(name=UV_PRIMARY_NAME)
            missing_uv0_objs.append(obj)
        else:
            uv0 = uvs[0]
            if uv0.name != UV_PRIMARY_NAME:
                uv0.name = UV_PRIMARY_NAME
        # Remove any stray extra UV layers beyond index 0 so UVMap_Light is strictly index 1.
        while len(uvs) > 1:
            uvs.remove(uvs[-1])

    # Generate primary UVMap via Smart UV Project only for meshes that lacked UV0.
    if missing_uv0_objs:
        print(f"  - Generating missing primary `{UV_PRIMARY_NAME}` for {len(missing_uv0_objs)} meshes...")
        bpy.ops.object.select_all(action="DESELECT")
        for obj in missing_uv0_objs:
            obj.select_set(True)
            obj.data.uv_layers.active = obj.data.uv_layers[0]
        bpy.context.view_layer.objects.active = missing_uv0_objs[0]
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

    # Create UVMap_Light at index 1 on every bake target and activate it for packing.
    for obj in bake_targets:
        uvs = obj.data.uv_layers
        uv2 = uvs.new(name=UV_LIGHTMAP_NAME)
        uvs.active = uv2
        uvs[0].active_render = True

    # Phase 1: Multi-object Edit Mode projection + texel density equalization across all meshes.
    bpy.ops.object.select_all(action="DESELECT")
    for obj in bake_targets:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = bake_targets[0]

    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(
        angle_limit=math.radians(66.0),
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

    # Phase 2: Hero-weighted UV2 texel scaling BEFORE final atlas pack.
    # Hero focal meshes get 1.75x linear texels (3.06x area), Standard keeps 1.0x,
    # Background gets 0.55x (0.30x area), and tiny hardware/pebbles get 0.35x (0.12x area).
    tier_counts: dict[str, int] = {"hero": 0, "standard": 0, "background": 0, "micro": 0}
    obj_tiers: dict[int, str] = {}
    for obj in bake_targets:
        tier, weight = classify_uv2_texel_tier(obj)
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
        finite_mask = np.isfinite(coords2).all(axis=1)
        if finite_mask.any():
            center = coords2[finite_mask].mean(axis=0)
            coords2 = center + (coords2 - center) * float(weight)
            uv2.data.foreach_set("uv", coords2.astype(np.float32).ravel())

    # Phase 3: Non-overlapping AABB/CARDINAL atlas pack.
    # NOTE (Blender 5.3 verified):
    # - `shape_method='AABB'` + `rotate_method='CARDINAL'` packs cleanly in <1s without the
    #   O(N^2) headless stall of CONCAVE/CONVEX.
    # - `scale=True` applies ONE uniform global scale to fit the packed layout tightly inside
    #   [0, 1]^2 while preserving our exact 1.75x / 1.00x / 0.55x relative island ratios!
    #   (`scale=False` overflows >1.0 when total weighted area exceeds 1.0.)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.pack_islands(
        rotate=True,
        rotate_method="CARDINAL",
        scale=True,
        margin_method="FRACTION",
        margin=UV2_PACK_MARGIN,
        shape_method="AABB",
    )
    bpy.ops.object.mode_set(mode="OBJECT")

    # Validate UV2 coordinates across all bake targets: zero NaNs/Infs, valid [0, 1] bounds,
    # and measure achieved per-tier texel density ratios.
    global_min = np.array([math.inf, math.inf], dtype=np.float64)
    global_max = np.array([-math.inf, -math.inf], dtype=np.float64)
    nan_loops = 0
    clamped_loops = 0
    total_polys = 0
    total_loops = 0
    tier_uv_area: dict[str, float] = {"hero": 0.0, "standard": 0.0, "background": 0.0, "micro": 0.0}
    tier_world_area: dict[str, float] = {"hero": 0.0, "standard": 0.0, "background": 0.0, "micro": 0.0}

    for obj in bake_targets:
        uvs = obj.data.uv_layers
        if len(uvs) < 2 or uvs[1].name != UV_LIGHTMAP_NAME:
            raise RuntimeError(f"Object {obj.name} does not have `{UV_LIGHTMAP_NAME}` at UV index 1.")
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

        # Measure achieved UV2 area vs world surface area per tier.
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

        # Restore primary UVMap as active for render while keeping UVMap_Light at index 1.
        uvs.active = uvs[0]
        uvs[0].active_render = True

    # Restore original viewport visibility flags.
    for obj, hv, hget in saved_vis:
        obj.hide_viewport = hv
        obj.hide_set(hget)

    def _tier_density(t: str) -> float:
        return math.sqrt(tier_uv_area[t] / tier_world_area[t]) if tier_world_area[t] > 1e-9 else 0.0

    dens_hero = _tier_density("hero")
    dens_std = _tier_density("standard")
    dens_bg = _tier_density("background")
    dens_micro = _tier_density("micro")
    hero_to_std = (dens_hero / dens_std) if dens_std > 1e-9 else 0.0
    bg_to_std = (dens_bg / dens_std) if dens_std > 1e-9 else 0.0
    micro_to_std = (dens_micro / dens_std) if dens_std > 1e-9 else 0.0
    total_uv_area = sum(tier_uv_area.values())

    elapsed = time.perf_counter() - t0
    stats = {
        "objects": len(bake_targets),
        "single_user_copies": duplicated_meshes,
        "generated_uv0": len(missing_uv0_objs),
        "polygons": total_polys,
        "loops": total_loops,
        "tier_counts": tier_counts,
        "uv_area_pct": round(100.0 * total_uv_area, 2),
        "hero_to_std_ratio": round(hero_to_std, 4),
        "bg_to_std_ratio": round(bg_to_std, 4),
        "micro_to_std_ratio": round(micro_to_std, 4),
        "hero_px_per_m_2k": round(dens_hero * 2048.0, 2),
        "uv2_min": [float(global_min[0]), float(global_min[1])],
        "uv2_max": [float(global_max[0]), float(global_max[1])],
        "nan_loops_fixed": nan_loops,
        "clamped_loops": clamped_loops,
        "elapsed_sec": elapsed,
    }
    print(
        f"  - Packed {stats['objects']} meshes ({stats['polygons']} polys, "
        f"{stats['single_user_copies']} single-user copies) in {elapsed:.2f}s "
        f"[tiers: hero={tier_counts['hero']} ({UV2_HERO_TEXEL_WEIGHT:.2f}x), "
        f"std={tier_counts['standard']} ({UV2_STANDARD_TEXEL_WEIGHT:.2f}x), "
        f"bg={tier_counts['background']} ({UV2_BACKGROUND_TEXEL_WEIGHT:.2f}x), "
        f"micro={tier_counts['micro']} ({UV2_MICRO_TEXEL_WEIGHT:.2f}x)]"
    )
    print(
        f"  - UV2 atlas fill={stats['uv_area_pct']:.1f}% | "
        f"texel ratios: hero/std={hero_to_std:.3f}x bg/std={bg_to_std:.3f}x "
        f"micro/std={micro_to_std:.3f}x | hero density~{stats['hero_px_per_m_2k']:.1f} px/m @2K"
    )
    print(
        f"  - UV2 bounds: min=({stats['uv2_min'][0]:.5f}, {stats['uv2_min'][1]:.5f}) "
        f"max=({stats['uv2_max'][0]:.5f}, {stats['uv2_max'][1]:.5f}) "
        f"NaNs={nan_loops} clamped={clamped_loops}"
    )
    if nan_loops > 0:
        raise RuntimeError(f"Detected {nan_loops} NaN/Inf UV2 coordinates after packing.")
    return stats


# ---------------------------------------------------------------------------
# Lighting Rig Construction (Exterior Sky + Luxury Warm Architectural Interior)
# ---------------------------------------------------------------------------


def _get_or_create_collection(name: str, parent_col: Any) -> Any:
    import bpy

    col = bpy.data.collections.get(name)
    if col is None:
        col = bpy.data.collections.new(name)
        parent_col.children.link(col)
    return col


def _orient_object_toward(obj: Any, target_bl: tuple[float, float, float]) -> None:
    """Orient a camera or directional/area/spot light's -Z axis toward target_bl."""
    from mathutils import Vector

    direction = Vector(target_bl) - obj.location
    if direction.length < 1e-6:
        return
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def _create_area_light(
    name: str,
    collection: Any,
    pos_three: tuple[float, float, float],
    target_three: tuple[float, float, float],
    size_x: float,
    size_y: float,
    energy: float,
    color_rgb: tuple[float, float, float],
    spread_deg: float = 155.0,
) -> Any:
    import bpy

    ldata = bpy.data.lights.new(name=name, type="AREA")
    ldata.shape = "RECTANGLE"
    ldata.size = float(size_x)
    ldata.size_y = float(size_y)
    ldata.energy = float(energy)
    ldata.color = color_rgb
    if hasattr(ldata, "spread"):
        ldata.spread = math.radians(spread_deg)

    lobj = bpy.data.objects.new(name=name, object_data=ldata)
    lobj.location = three_to_blender(pos_three)
    _orient_object_toward(lobj, three_to_blender(target_three))
    collection.objects.link(lobj)
    return lobj


def _create_point_light(
    name: str,
    collection: Any,
    pos_three: tuple[float, float, float],
    energy: float,
    color_rgb: tuple[float, float, float],
    radius: float = 0.14,
) -> Any:
    import bpy

    ldata = bpy.data.lights.new(name=name, type="POINT")
    ldata.energy = float(energy)
    ldata.color = color_rgb
    ldata.shadow_soft_size = float(radius)

    lobj = bpy.data.objects.new(name=name, object_data=ldata)
    lobj.location = three_to_blender(pos_three)
    collection.objects.link(lobj)
    return lobj


def _create_spot_light(
    name: str,
    collection: Any,
    pos_three: tuple[float, float, float],
    target_three: tuple[float, float, float],
    energy: float,
    color_rgb: tuple[float, float, float],
    spot_deg: float = 84.0,
    blend: float = 0.58,
    radius: float = 0.06,
) -> Any:
    import bpy

    ldata = bpy.data.lights.new(name=name, type="SPOT")
    ldata.energy = float(energy)
    ldata.color = color_rgb
    ldata.spot_size = math.radians(spot_deg)
    ldata.spot_blend = float(blend)
    ldata.shadow_soft_size = float(radius)

    lobj = bpy.data.objects.new(name=name, object_data=ldata)
    lobj.location = three_to_blender(pos_three)
    _orient_object_toward(lobj, three_to_blender(target_three))
    collection.objects.link(lobj)
    return lobj


def _create_sun_light(
    name: str,
    collection: Any,
    from_three: tuple[float, float, float],
    target_three: tuple[float, float, float],
    energy: float,
    color_rgb: tuple[float, float, float],
    angle_deg: float = 16.0,
) -> Any:
    import bpy

    ldata = bpy.data.lights.new(name=name, type="SUN")
    ldata.energy = float(energy)
    ldata.color = color_rgb
    ldata.angle = math.radians(angle_deg)

    lobj = bpy.data.objects.new(name=name, object_data=ldata)
    lobj.location = three_to_blender(from_three)
    _orient_object_toward(lobj, three_to_blender(target_three))
    collection.objects.link(lobj)
    return lobj


@dataclass
class LightingRig:
    sky_sun: Any
    dusk_rim_sun: Any
    dusk_fill_sun: Any
    interior_lights: list[Any]
    exterior_lights: list[Any]


def _get_prop_position(
    layout: dict[str, Any],
    node_name: str,
    fallback: tuple[float, float, float],
) -> tuple[float, float, float]:
    """Read a Prop_* node's Three.js pivot (or position) from layout['props'] with safe fallback."""
    for prop in layout.get("props", []):
        if prop.get("nodeName") == node_name:
            pos = prop.get("animation", {}).get("pivot") or prop.get("position")
            if pos and len(pos) == 3:
                return (float(pos[0]), float(pos[1]), float(pos[2]))
    return fallback


def build_lighting_rig(scene: Any, layout: dict[str, Any]) -> LightingRig:
    """Create structured Cycles lights for Pass 2 (Sky), Pass 3 (Warm Spill), & Beauty Renders."""
    ext_col = _get_or_create_collection("Rig_Lights_Exterior", scene.collection)
    int_col = _get_or_create_collection("Rig_Lights_Interior", scene.collection)

    # Exterior sky-bake key sun (cool-neutral Nordic daylight from elevated front-right)
    sky_sun = _create_sun_light(
        "Light_SkyBake_Sun",
        ext_col,
        from_three=(12.0, 18.0, 10.0),
        target_three=(0.0, 1.5, 0.0),
        energy=1.6,
        color_rgb=(0.93, 0.96, 1.0),
        angle_deg=20.0,
    )

    # Final luxury dark-dusk cool moonlight rim sun grazing roof ribs, chimney, bevels & plinth
    dusk_rim_sun = _create_sun_light(
        "Light_Dusk_RimSun",
        ext_col,
        from_three=(-12.0, 12.5, -5.5),
        target_three=(0.0, 1.5, 0.0),
        energy=1.75,
        color_rgb=(0.32, 0.52, 0.90),
        angle_deg=13.0,
    )

    # Subtle cool twilight sky grazing fill separating front charred planks, eaves & east conifers
    dusk_fill_sun = _create_sun_light(
        "Light_Dusk_FillSun",
        ext_col,
        from_three=(14.0, 16.0, 10.0),
        target_three=(0.0, 1.5, 0.0),
        energy=0.46,
        color_rgb=(0.28, 0.46, 0.84),
        angle_deg=26.0,
    )

    # Warm color temperatures (linear RGB approximations)
    warm_2500k = (1.0, 0.48, 0.17)    # cozy luxury Nordic interior amber
    warm_2650k = (1.0, 0.56, 0.24)    # architectural task / wellness warm white
    warm_2700k = (1.0, 0.58, 0.25)    # architectural soffit / pendant / sconce warm glow
    warm_3000k = (1.0, 0.66, 0.34)    # crisp warm yoga mirror perimeter halo
    bollard_2950k = (1.0, 0.68, 0.38) # crisp warm-white architectural garden bollard pools
    hearth_2000k = (1.0, 0.26, 0.05)  # blazing fireplace ember glow
    edison_2200k = (1.0, 0.36, 0.09)  # warm 2200K Edison deck string filament glow
    cove_2400k = (1.0, 0.43, 0.13)    # step LED & Hinoki tub underwater amber glow

    interior_lights: list[Any] = []

    # 1. Living & Hearth double-height warm area washes
    interior_lights.append(
        _create_area_light(
            "Light_Living_Atrium_Wash",
            int_col,
            pos_three=(-1.85, 5.45, 0.55),
            target_three=(-1.95, 0.28, 0.85),
            size_x=3.1,
            size_y=2.2,
            energy=340.0,
            color_rgb=warm_2500k,
            spread_deg=150.0,
        )
    )
    interior_lights.append(
        _create_area_light(
            "Light_Living_Lower_Cove",
            int_col,
            pos_three=(-2.55, 2.94, -1.65),
            target_three=(-2.55, 0.28, -1.35),
            size_x=2.3,
            size_y=1.9,
            energy=175.0,
            color_rgb=warm_2500k,
            spread_deg=150.0,
        )
    )
    # Sculptural floor lamp glow near living sofa corner
    interior_lights.append(
        _create_point_light(
            "Light_Living_FloorLamp",
            int_col,
            pos_three=(-3.45, 1.65, -1.38),
            energy=55.0,
            color_rgb=warm_2500k,
            radius=0.14,
        )
    )

    # 2. Basalt Fireplace Hearth (2000K firelight)
    firebox = layout.get("architecture", {}).get("chimney", {}).get("fireboxBox", {})
    fb_min = firebox.get("min", [-4.16, 0.56, 0.05])
    fb_max = firebox.get("max", [-3.54, 1.38, 0.95])
    hearth_pos = (
        fb_max[0] + 0.16,  # just outside firebox opening toward +X living room
        0.5 * (fb_min[1] + fb_max[1]) - 0.05,
        0.5 * (fb_min[2] + fb_max[2]),
    )
    interior_lights.append(
        _create_point_light(
            "Light_Fireplace_Hearth",
            int_col,
            pos_three=hearth_pos,
            energy=280.0,
            color_rgb=hearth_2000k,
            radius=0.20,
        )
    )

    # 3. Study & Workbench ceiling wash + architect desk task lamp
    interior_lights.append(
        _create_area_light(
            "Light_Study_Ceiling",
            int_col,
            pos_three=(2.55, 2.95, -1.45),
            target_three=(2.75, 0.28, -1.40),
            size_x=2.6,
            size_y=2.3,
            energy=210.0,
            color_rgb=warm_2650k,
            spread_deg=145.0,
        )
    )
    interior_lights.append(
        _create_point_light(
            "Light_Study_DeskLamp",
            int_col,
            pos_three=(3.70, 1.42, -2.12),
            energy=48.0,
            color_rgb=warm_2650k,
            radius=0.10,
        )
    )

    # 4. Wellness & Gear Corner warm ceiling wash (spills out sliding patio door onto deck)
    interior_lights.append(
        _create_area_light(
            "Light_Wellness_Ceiling",
            int_col,
            pos_three=(2.55, 2.95, 1.30),
            target_three=(2.55, 0.28, 1.55),
            size_x=2.7,
            size_y=1.25,
            energy=175.0,
            color_rgb=warm_2650k,
            spread_deg=155.0,
        )
    )

    # 5. Upper Loft Bedroom ceiling wash + Bedside Globe Lamp + Mezzanine bridge accent
    interior_lights.append(
        _create_area_light(
            "Light_Loft_Bedroom_Ceiling",
            int_col,
            pos_three=(2.45, 5.42, -1.45),
            target_three=(2.45, 3.28, -1.35),
            size_x=2.9,
            size_y=2.3,
            energy=255.0,
            color_rgb=warm_2500k,
            spread_deg=150.0,
        )
    )
    interior_lights.append(
        _create_point_light(
            "Light_Loft_BedsideGlobe",
            int_col,
            pos_three=(3.68, 4.06, -2.66),
            energy=48.0,
            color_rgb=warm_2500k,
            radius=0.12,
        )
    )
    interior_lights.append(
        _create_point_light(
            "Light_Loft_MezzanineBridge",
            int_col,
            pos_three=(-0.35, 5.25, -2.15),
            energy=85.0,
            color_rgb=warm_2500k,
            radius=0.18,
        )
    )

    # 6. 10 Recessed Architectural Soffit Downlights (driven directly from cabin_layout.json)
    # Placed 7.5cm below soffit bezel with focused 66° cones so warm light scallops visibly
    # wash down the charred mullions, front entry door, and slatted timber deck.
    for spec in layout.get("architecture", {}).get("soffitDownlights", []):
        px, py, pz = spec["position"]
        intensity = float(spec.get("intensity", 1.25))
        pos_down = (px, py - 0.075, pz)
        target_down = (px, 0.0, pz)
        interior_lights.append(
            _create_spot_light(
                f"Light_{spec['id']}",
                int_col,
                pos_three=pos_down,
                target_three=target_down,
                energy=58.0 * intensity,
                color_rgb=warm_2700k,
                spot_deg=66.0,
                blend=0.52,
                radius=0.04,
            )
        )

    # 7. Front Stone Step LED Cove Strips (driven directly from cabin_layout.json)
    steps = layout.get("architecture", {}).get("floors", {}).get("frontStoneSteps", [])
    for step in steps:
        led_y = step.get("ledStripY")
        if led_y is None:
            continue
        box = step["box"]
        cx = 0.5 * (box["min"][0] + box["max"][0])
        width = max(0.5, (box["max"][0] - box["min"][0]) - 0.25)
        front_z = box["max"][2] + 0.02
        interior_lights.append(
            _create_area_light(
                f"Light_StepLED_{step['id']}",
                int_col,
                pos_three=(cx, float(led_y), front_z),
                target_three=(cx, max(0.0, float(led_y) - 0.25), front_z + 0.45),
                size_x=width,
                size_y=0.04,
                energy=42.0,
                color_rgb=cove_2400k,
                spread_deg=140.0,
            )
        )

    # 8. 8 Garden Bollard Pools (50W warm-white 2950K, crisp 0.05m shadow radius for foliage)
    for bol in layout.get("architecture", {}).get("gardenBollards", []):
        bx, _, bz = bol["position"]
        lamp_y = float(bol.get("lampY", 0.54)) - 0.01
        interior_lights.append(
            _create_point_light(
                f"Light_{bol['id']}",
                int_col,
                pos_three=(bx, lamp_y, bz),
                energy=50.0,
                color_rgb=bollard_2950k,
                radius=0.05,
            )
        )

    # 9. Upper Walk-Out Roof Terrace Architectural Sconce & Planter Grazing Accent
    interior_lights.append(
        _create_spot_light(
            "Light_Terrace_WallSconce",
            int_col,
            pos_three=(-1.46, 4.65, -1.75),
            target_three=(-3.20, 3.30, -1.95),
            energy=95.0,
            color_rgb=warm_2650k,
            spot_deg=96.0,
            blend=0.65,
            radius=0.07,
        )
    )
    interior_lights.append(
        _create_point_light(
            "Light_Terrace_PlanterGlow",
            int_col,
            pos_three=(-3.55, 3.68, -1.12),
            energy=38.0,
            color_rgb=warm_2500k,
            radius=0.10,
        )
    )

    # 10. Subtle Warm Grazing Landscape Uplights for Maple, Birch & Rear Pine Silhouettes
    for tree in layout.get("architecture", {}).get("trees", []):
        species = str(tree.get("species", "")).lower()
        tx, _, tz = tree["position"]
        height = float(tree.get("height", 4.5))
        dx, dz = -tx, (1.5 - tz)
        dist = math.hypot(dx, dz) or 1.0
        ux = tx + (dx / dist) * 0.52
        uz = tz + (dz / dist) * 0.52
        if species in ("maple", "birch"):
            interior_lights.append(
                _create_spot_light(
                    f"Light_Uplight_{tree['id']}",
                    int_col,
                    pos_three=(ux, 0.16, uz),
                    target_three=(tx, height * 0.56, tz),
                    energy=36.0,
                    color_rgb=warm_2700k,
                    spot_deg=56.0,
                    blend=0.68,
                    radius=0.06,
                )
            )
        elif species == "pine":
            interior_lights.append(
                _create_spot_light(
                    f"Light_Uplight_{tree['id']}",
                    int_col,
                    pos_three=(ux, 0.18, uz),
                    target_three=(tx, height * 0.52, tz),
                    energy=28.0,
                    color_rgb=(0.90, 0.72, 0.52),
                    spot_deg=60.0,
                    blend=0.72,
                    radius=0.08,
                )
            )

    # 11. v2 Prop_Atrium_Pendant (45W 2700K inside double-height Living atrium)
    pend_x, pend_y, pend_z = _get_prop_position(layout, "Prop_Atrium_Pendant", (-2.35, 3.45, 0.65))
    interior_lights.append(
        _create_point_light(
            "Light_Atrium_Pendant",
            int_col,
            pos_three=(pend_x, pend_y - 0.06, pend_z),
            energy=45.0,
            color_rgb=warm_2700k,
            radius=0.22,
        )
    )

    # 12. v2 Prop_String_Lights (subtle warm 2200K Edison festoon fill across front & east deck)
    for sl_name, sl_pos, sl_energy, sl_radius in (
        ("Light_StringLights_FrontWest", (-2.20, 2.38, 4.45), 22.0, 0.35),
        ("Light_StringLights_FrontEast", (2.40, 2.38, 4.45), 22.0, 0.35),
        ("Light_StringLights_EastDeck", (5.15, 2.42, 2.55), 16.0, 0.32),
    ):
        interior_lights.append(
            _create_point_light(
                sl_name,
                int_col,
                pos_three=sl_pos,
                energy=sl_energy,
                color_rgb=edison_2200k,
                radius=sl_radius,
            )
        )

    # 13. v2 Prop_Terrace_Tub (28W 2400K underwater glow illuminating cedar staves & NW roof terrace)
    tub_x, tub_y, tub_z = _get_prop_position(layout, "Prop_Terrace_Tub", (-3.44, 3.28, -2.22))
    tub_light = _create_point_light(
        "Light_Terrace_Tub_Underwater",
        int_col,
        pos_three=(tub_x, tub_y + 0.46, tub_z),
        energy=28.0,
        color_rgb=cove_2400k,
        radius=0.20,
    )
    # Hide point-light sphere from glossy/transmission/camera rays so Terrace_Tub_Water
    # shows zero harsh white orb reflection while keeping full 2400K diffuse tub illumination.
    if hasattr(tub_light, "visible_glossy"):
        tub_light.visible_glossy = False
    if hasattr(tub_light, "visible_transmission"):
        tub_light.visible_transmission = False
    if hasattr(tub_light, "visible_camera"):
        tub_light.visible_camera = False
    interior_lights.append(tub_light)

    # 14. v2 Prop_Wellness_Mirror (22W warm 3000K perimeter halo wash into Wellness corner)
    mir_x, mir_y, mir_z = _get_prop_position(layout, "Prop_Wellness_Mirror", (3.10, 1.90, 0.538))
    interior_lights.append(
        _create_area_light(
            "Light_Wellness_Mirror_Halo",
            int_col,
            pos_three=(mir_x, mir_y, mir_z + 0.045),
            target_three=(mir_x, mir_y - 0.15, mir_z + 1.45),
            size_x=1.15,
            size_y=1.35,
            energy=22.0,
            color_rgb=warm_3000k,
            spread_deg=155.0,
        )
    )

    # 15. v2 3 Exterior Architectural Up/Down Wall Sconces (25W total each: 14W down + 11W up pools)
    # Flanking Front Entry (X=-3.46, -2.06) and Sliding Patio Door (X=3.86) on south facade (Y=1.85, Z=2.24).
    for sc_id, sx, sy, sz in (
        ("Sconce_Entry_West", -3.46, 1.85, 2.24),
        ("Sconce_Entry_East", -2.06, 1.85, 2.24),
        ("Sconce_Patio_East", 3.86, 1.85, 2.24),
    ):
        interior_lights.append(
            _create_spot_light(
                f"Light_{sc_id}_Down",
                int_col,
                pos_three=(sx, sy - 0.11, sz + 0.035),
                target_three=(sx, 0.24, sz + 0.14),
                energy=14.0,
                color_rgb=warm_2700k,
                spot_deg=68.0,
                blend=0.58,
                radius=0.03,
            )
        )
        interior_lights.append(
            _create_spot_light(
                f"Light_{sc_id}_Up",
                int_col,
                pos_three=(sx, sy + 0.11, sz + 0.035),
                target_three=(sx, sy + 1.65, sz + 0.14),
                energy=11.0,
                color_rgb=warm_2700k,
                spot_deg=68.0,
                blend=0.58,
                radius=0.03,
            )
        )

    return LightingRig(
        sky_sun=sky_sun,
        dusk_rim_sun=dusk_rim_sun,
        dusk_fill_sun=dusk_fill_sun,
        interior_lights=interior_lights,
        exterior_lights=[sky_sun, dusk_rim_sun, dusk_fill_sun],
    )


def set_world_solid(scene: Any, color_rgb: tuple[float, float, float], strength: float, ao_distance: float = 1.2) -> None:
    """Configure a clean solid-color Cycles world shader (used for AO, Sky, and Spill bake passes)."""
    import bpy

    if scene.world is None:
        scene.world = bpy.data.worlds.new("Cabin_World")
    world = scene.world
    world.light_settings.distance = float(ao_distance)

    nt = ensure_world_nodes(world)
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputWorld")
    out.location = (300, 0)
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.location = (0, 0)
    bg.inputs["Color"].default_value = (color_rgb[0], color_rgb[1], color_rgb[2], 1.0)
    bg.inputs["Strength"].default_value = float(strength)
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])


def set_world_luxury_obsidian_dusk(scene: Any) -> None:
    """Configure luxury dark architectural world:

    - Camera rays: subtle warm dark-bronze upper-left vignette glow rising softly out of
      `#040507` obsidian (separating the dark chimney, roof fascia & rear pines cleanly).
    - Non-camera rays (diffuse/glossy/transmission): soft cool Nordic twilight sky dome
      (`#7aa2dc`, strength `0.28`) creating warm-interior vs. cool-twilight contrast.
    """
    import bpy

    if scene.world is None:
        scene.world = bpy.data.worlds.new("Cabin_World")
    world = scene.world
    world.light_settings.distance = 1.2

    nt = ensure_world_nodes(world)
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputWorld")
    out.location = (820, 0)

    mix_shader = nt.nodes.new("ShaderNodeMixShader")
    mix_shader.location = (580, 0)

    light_path = nt.nodes.new("ShaderNodeLightPath")
    light_path.location = (280, 300)

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    tex_coord.location = (-720, 40)

    # --- Camera Ray Branch: Warm Dark-Bronze Upper-Left Vignette over Obsidian #040507 ---
    win_sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    win_sep.location = (-500, 180)
    nt.links.new(tex_coord.outputs["Window"], win_sep.inputs["Vector"])

    dx_sub = nt.nodes.new("ShaderNodeMath")
    dx_sub.operation = "SUBTRACT"
    dx_sub.location = (-320, 260)
    dx_sub.inputs[1].default_value = 0.14
    nt.links.new(win_sep.outputs["X"], dx_sub.inputs[0])

    dx_scale = nt.nodes.new("ShaderNodeMath")
    dx_scale.operation = "MULTIPLY"
    dx_scale.location = (-160, 260)
    dx_scale.inputs[1].default_value = 0.88
    nt.links.new(dx_sub.outputs["Value"], dx_scale.inputs[0])

    dy_sub = nt.nodes.new("ShaderNodeMath")
    dy_sub.operation = "SUBTRACT"
    dy_sub.location = (-320, 100)
    dy_sub.inputs[1].default_value = 0.88
    nt.links.new(win_sep.outputs["Y"], dy_sub.inputs[0])

    dy_scale = nt.nodes.new("ShaderNodeMath")
    dy_scale.operation = "MULTIPLY"
    dy_scale.location = (-160, 100)
    dy_scale.inputs[1].default_value = 1.08
    nt.links.new(dy_sub.outputs["Value"], dy_scale.inputs[0])

    vec_comb = nt.nodes.new("ShaderNodeCombineXYZ")
    vec_comb.location = (0, 180)
    nt.links.new(dx_scale.outputs["Value"], vec_comb.inputs["X"])
    nt.links.new(dy_scale.outputs["Value"], vec_comb.inputs["Y"])

    vec_len = nt.nodes.new("ShaderNodeVectorMath")
    vec_len.operation = "LENGTH"
    vec_len.location = (150, 180)
    nt.links.new(vec_comb.outputs["Vector"], vec_len.inputs[0])

    cam_ramp = nt.nodes.new("ShaderNodeValToRGB")
    cam_ramp.location = (290, 140)
    cam_ramp.color_ramp.interpolation = "B_SPLINE"
    c0 = cam_ramp.color_ramp.elements[0]
    c0.position = 0.0
    c0.color = (*hex_to_linear_rgb("#482312"), 1.0)
    c1 = cam_ramp.color_ramp.elements[1]
    c1.position = 0.36
    c1.color = (*hex_to_linear_rgb("#26130a"), 1.0)
    c2 = cam_ramp.color_ramp.elements.new(0.68)
    c2.color = (*hex_to_linear_rgb("#0d0e14"), 1.0)
    c3 = cam_ramp.color_ramp.elements.new(0.95)
    c3.color = (*hex_to_linear_rgb("#070b12"), 1.0)

    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.location = (430, 120)
    bg_cam.inputs["Strength"].default_value = 1.0
    nt.links.new(cam_ramp.outputs["Color"], bg_cam.inputs["Color"])
    nt.links.new(vec_len.outputs["Value"], cam_ramp.inputs["Fac"])

    # --- Non-Camera Ray Branch: Cool Nordic Twilight Sky Dome (#7aa6e6, strength 0.48) ---
    env_sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    env_sep.location = (-500, -180)
    nt.links.new(tex_coord.outputs["Generated"], env_sep.inputs["Vector"])

    env_map = nt.nodes.new("ShaderNodeMapRange")
    env_map.location = (-300, -180)
    env_map.inputs["From Min"].default_value = -0.15
    env_map.inputs["From Max"].default_value = 0.65
    env_map.clamp = True
    nt.links.new(env_sep.outputs["Z"], env_map.inputs["Value"])

    env_ramp = nt.nodes.new("ShaderNodeValToRGB")
    env_ramp.location = (-60, -180)
    r0 = env_ramp.color_ramp.elements[0]
    r0.position = 0.0
    r0.color = (*hex_to_linear_rgb("#162030"), 1.0)
    r1 = env_ramp.color_ramp.elements[1]
    r1.position = 0.30
    r1.color = (*hex_to_linear_rgb("#5a7eb8"), 1.0)
    r2 = env_ramp.color_ramp.elements.new(0.75)
    r2.color = (*hex_to_linear_rgb("#7aa6e6"), 1.0)

    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.location = (320, -160)
    bg_env.inputs["Strength"].default_value = 0.48
    nt.links.new(env_map.outputs["Result"], env_ramp.inputs["Fac"])
    nt.links.new(env_ramp.outputs["Color"], bg_env.inputs["Color"])

    nt.links.new(light_path.outputs["Is Camera Ray"], mix_shader.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_shader.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_shader.inputs[2])
    nt.links.new(mix_shader.outputs["Shader"], out.inputs["Surface"])


# ---------------------------------------------------------------------------
# Step 2: 3-Pass Cycles CPU RGB Lightmap Baking & Linear PNG Compositing
# ---------------------------------------------------------------------------


def _mute_all_emissive_materials() -> list[tuple[Any, float, list[tuple[Any, Any]]]]:
    """Temporarily zero out all Emission Strength sockets; returns undo records."""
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
    """Restore previously muted Emission Strength sockets and links."""
    for sock, orig_val, saved_links in records:
        sock.default_value = orig_val
        nt = sock.node.id_data
        for from_s, to_s in saved_links:
            nt.links.new(from_s, to_s)


def _enable_glass_shadow_bypass() -> list[tuple[Any, Any, Any, list[Any]]]:
    """Temporarily wire `Light Path -> Is Shadow Ray -> Transparent BSDF` on glass materials.

    Guarantees warm interior light pours cleanly through multi-material glass doors/windows
    in Cycles without modifying materials permanently before glTF export.
    """
    import bpy

    records: list[tuple[Any, Any, Any, list[Any]]] = []
    for mat in bpy.data.materials:
        if not material_is_glass(mat):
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
        lp.name = "_Tmp_Glass_LP"
        transp = nt.nodes.new("ShaderNodeBsdfTransparent")
        transp.name = "_Tmp_Glass_Transparent"
        mix = nt.nodes.new("ShaderNodeMixShader")
        mix.name = "_Tmp_Glass_ShadowMix"

        nt.links.new(lp.outputs["Is Shadow Ray"], mix.inputs["Fac"])
        nt.links.new(orig_from, mix.inputs[1])
        nt.links.new(transp.outputs["BSDF"], mix.inputs[2])
        nt.links.new(mix.outputs["Shader"], surf_in)
        records.append((nt, surf_in, orig_from, [lp, transp, mix]))

    return records


def _restore_glass_shadow_bypass(records: list[tuple[Any, Any, Any, list[Any]]]) -> None:
    """Restore original glass material links cleanly so glTF export sees pristine BSDF trees."""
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
    """Denoise a linear float32 bake buffer via Blender 5.3 Compositor OpenImageDenoise (CPU).

    `scene.cycles.use_denoising` does NOT denoise `bpy.ops.object.bake()` outputs.
    This helper routes the raw baked linear RGBA buffer through an isolated CPU-only
    temporary scene's Blender 5.3 Compositor graph (`CompositorNodeImage` ->
    `CompositorNodeDenoise(HDR=True, Prefilter='Accurate', Quality='High')` ->
    `NodeGroupOutput`), round-trips via lossless 32-bit float OpenEXR under the `Raw`
    view transform, cleans up all temporary datablocks, and falls back gracefully with
    a warning if unavailable.

    NOTE: Always pass `hdr=True` for Linear Rec.709 bake buffers (even `[0, 1]` AO,
    using `clamp_01=True`), because OIDN's LDR (`hdr=False`) model expects sRGB-encoded
    inputs and introduces a positive linear bias. Uncovered atlas gutters are filled with
    a flat neutral constant (not streaky neighbor copies) so OIDN's texture detector does
    not confuse dilated border noise for real surface detail.
    """
    import bpy
    import numpy as np

    t0 = time.perf_counter()
    h, w, c = rgba.shape
    if c != 4:
        raise ValueError(f"Expected (H, W, 4) float32 RGBA array, got shape {rgba.shape}")

    clean_rgba = np.nan_to_num(rgba.astype(np.float32, copy=True), nan=0.0, posinf=0.0, neginf=0.0)
    clean_rgba[:, :, :3] = np.maximum(clean_rgba[:, :, :3], 0.0)
    orig_alpha = clean_rgba[:, :, 3].copy()

    # Fill uncovered atlas gutters with a flat neutral constant (Blender's bake margin='EXTEND'
    # already pads UV island edges by 4px) so OIDN never sees harsh black cliffs or streaky
    # dilated noise patterns.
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
        den_scene = bpy.data.scenes.new(f"_Tmp_OIDN_{label}")
        # Force 100% pure CPU Cycles (1 sample, empty scene) + CPU Compositor OIDN (NEVER Metal headlessly).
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

        cam_data = bpy.data.cameras.new(f"_Tmp_OIDN_Cam_{label}")
        cam_obj = bpy.data.objects.new(f"_Tmp_OIDN_Cam_{label}", cam_data)
        den_scene.collection.objects.link(cam_obj)
        den_scene.camera = cam_obj

        # Build Compositor node tree cleanly across Blender 5.3 (`compositor_effects`),
        # Blender 5.0-5.2 (`compositing_node_group`), and Blender 4.x (`use_nodes`/`node_tree`).
        api_mode = "compositor_effects"
        if hasattr(den_scene, "compositor_effects"):
            comp_tree = bpy.data.node_groups.new(f"_Tmp_OIDN_Tree_{label}", "CompositorNodeTree")
            comp_tree.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
            eff = den_scene.compositor_effects.new(f"OIDN_{label}")
            eff.node_group = comp_tree
            out_node = comp_tree.nodes.new("NodeGroupOutput")
            out_socket = out_node.inputs["Image"]
        elif hasattr(den_scene, "compositing_node_group"):
            api_mode = "compositing_node_group"
            comp_tree = bpy.data.node_groups.new(f"_Tmp_OIDN_Tree_{label}", "CompositorNodeTree")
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
            name=f"_Tmp_OIDN_Src_{label}",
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
        # Blender 5.3 configures HDR/Prefilter/Quality via node sockets (menu values Title-cased);
        # earlier Blender versions expose RNA attributes (`use_hdr`, `prefilter`).
        if "HDR" in den_node.inputs:
            den_node.inputs["HDR"].default_value = bool(hdr)
        elif hasattr(den_node, "use_hdr"):
            den_node.use_hdr = bool(hdr)

        if "Prefilter" in den_node.inputs:
            for candidate in (prefilter, prefilter.title(), prefilter.upper()):
                try:
                    den_node.inputs["Prefilter"].default_value = candidate
                    break
                except Exception:
                    continue
        elif hasattr(den_node, "prefilter"):
            for candidate in (prefilter.upper(), prefilter.title()):
                try:
                    den_node.prefilter = candidate
                    break
                except Exception:
                    continue

        if "Quality" in den_node.inputs:
            for candidate in (quality, quality.title(), quality.upper()):
                try:
                    den_node.inputs["Quality"].default_value = candidate
                    break
                except Exception:
                    continue

        comp_tree.links.new(img_node.outputs["Image"], den_node.inputs["Image"])
        comp_tree.links.new(den_node.outputs["Image"], out_socket)

        with tempfile.TemporaryDirectory(prefix="cabin_oidn_") as td:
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
        if covered_mask is not None and covered_mask.any():
            rms_delta = float(np.sqrt(np.mean(diff[covered_mask] ** 2)))
        else:
            rms_delta = float(np.sqrt(np.mean(diff ** 2)))

        elapsed = time.perf_counter() - t0
        return den_rgba, {
            "method": "compositor_oidn_cpu",
            "api": api_mode,
            "hdr": bool(hdr),
            "prefilter": prefilter,
            "quality": quality,
            "rms_delta": round(rms_delta, 6),
            "elapsed_sec": round(elapsed, 3),
        }

    except Exception as exc:
        elapsed = time.perf_counter() - t0
        print(
            f"    -> [warn] Compositor OIDN failed for {label} ({exc}); "
            f"falling back to raw linear Cycles bake buffer."
        )
        return clean_rgba, {
            "method": "fallback_raw",
            "error": str(exc),
            "elapsed_sec": round(elapsed, 3),
        }

    finally:
        if loaded_img is not None:
            try:
                bpy.data.images.remove(loaded_img)
            except Exception:
                pass
        if src_img is not None:
            try:
                bpy.data.images.remove(src_img)
            except Exception:
                pass
        if den_scene is not None:
            try:
                bpy.data.scenes.remove(den_scene)
            except Exception:
                pass
        if comp_tree is not None and getattr(comp_tree, "users", 0) == 0:
            try:
                bpy.data.node_groups.remove(comp_tree)
            except Exception:
                pass
        if cam_obj is not None and getattr(cam_obj, "users", 0) == 0:
            try:
                bpy.data.objects.remove(cam_obj)
            except Exception:
                pass
        if cam_data is not None and getattr(cam_data, "users", 0) == 0:
            try:
                bpy.data.cameras.remove(cam_data)
            except Exception:
                pass


def _compress_lightmap_channel(
    raw_lum: Any,
    covered_mask: Any,
    target_p95: float = 0.80,
    min_gain: float = 0.45,
    max_gain: float = 3.2,
) -> tuple[Any, float]:
    """Apply smooth Reinhard highlight compression `g*x / (1 + g*x)` with zero clipping."""
    import numpy as np

    clean = np.nan_to_num(raw_lum, nan=0.0, posinf=0.0, neginf=0.0)
    clean = np.maximum(clean, 0.0)

    if covered_mask.any():
        valid = clean[covered_mask]
        p95 = float(np.percentile(valid, 95.0))
    else:
        p95 = float(np.percentile(clean, 95.0))

    # Choose gain so p95 maps smoothly to target_p95 under y = (g*x)/(1 + g*x):
    # g * p95 / (1 + g * p95) = target_p95  =>  g = target_p95 / ((1 - target_p95) * p95)
    if p95 > 1e-5:
        gain = target_p95 / ((1.0 - target_p95) * p95)
        gain = max(min_gain, min(max_gain, gain))
    else:
        gain = 1.0

    scaled = clean * gain
    compressed = scaled / (1.0 + scaled)
    compressed = np.clip(compressed, 0.0, 1.0).astype(np.float32)
    return compressed, float(gain)


def bake_rgb_lightmap(
    scene: Any,
    groups: dict[str, Any],
    bake_targets: list[Any],
    rig: LightingRig,
    lightmap_out: Path,
    bake_res: int,
    bake_samples: int,
) -> dict[str, Any]:
    """Bake R=AO, G=Exterior Sky Bounce, B=Warm Interior Spill into a linear RGB PNG."""
    import bpy
    import numpy as np

    t0 = time.perf_counter()
    print(
        f"\n[Bake] Starting 3-pass Cycles CPU RGB Lightmap "
        f"({bake_res}x{bake_res}, {bake_samples} samples + Compositor CPU OIDN)..."
    )

    configure_cycles_cpu(scene, samples=bake_samples, exposure=0.0)
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 2
    scene.cycles.transparent_max_bounces = 12

    scene.render.bake.margin = max(2, min(6, int(round(UV2_PACK_MARGIN * bake_res)) + 1))
    try:
        scene.render.bake.margin_type = "EXTEND"
    except Exception:
        pass
    scene.render.bake.use_selected_to_active = False
    scene.render.bake.use_clear = True

    # Create single float RGBA buffer image shared across passes (alpha tracks covered+margin mask).
    bake_img = bpy.data.images.new(
        name="_Tmp_Cycles_BakeBuffer",
        width=bake_res,
        height=bake_res,
        alpha=True,
        float_buffer=True,
    )
    bake_img.colorspace_settings.name = "Linear Rec.709"
    bake_img.generated_color = (0.0, 0.0, 0.0, 0.0)

    # Neutral fallback material for any bake target missing a material slot.
    fallback_mat = bpy.data.materials.new("_Tmp_Bake_Fallback")
    fb_nt = ensure_material_nodes(fallback_mat)
    fb_bsdf = fb_nt.nodes.get("Principled BSDF")
    if fb_bsdf is not None:
        fb_bsdf.inputs["Base Color"].default_value = (0.45, 0.45, 0.45, 1.0)
        fb_bsdf.inputs["Roughness"].default_value = 0.72

    # Attach temporary disconnected Image Texture node to every material used by bake targets.
    temp_nodes: list[tuple[Any, Any, Any]] = []
    added_fallback_slots: list[tuple[Any, list[int]]] = []
    processed_mats: set[int] = set()

    for obj in bake_targets:
        if len(obj.data.materials) == 0:
            obj.data.materials.append(fallback_mat)
            added_fallback_slots.append((obj, [-1]))  # sentinel: remove appended slot later
        else:
            replaced_indices: list[int] = []
            for idx, m in enumerate(obj.data.materials):
                if m is None:
                    obj.data.materials[idx] = fallback_mat
                    replaced_indices.append(idx)
            if replaced_indices:
                added_fallback_slots.append((obj, replaced_indices))

        for mat in obj.data.materials:
            if mat is None or material_is_mirror(mat):
                continue
            mptr = mat.as_pointer()
            if mptr in processed_mats:
                continue
            processed_mats.add(mptr)
            nt = ensure_material_nodes(mat)
            prev_active = nt.nodes.active
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.name = "_Tmp_Bake_Target"
            tex.image = bake_img
            tex.location = (-600, -450)
            nt.nodes.active = tex
            temp_nodes.append((nt, tex, prev_active))

    # Identify all glass, emissive & dynamic water objects in the scene for pass visibility control.
    all_glass_objs = [o for o in bpy.data.objects if o.type == "MESH" and is_glass_object(o)]
    all_emissive_objs = [o for o in bpy.data.objects if o.type == "MESH" and is_emissive_object(o)]
    all_water_objs = [o for o in bpy.data.objects if o.type == "MESH" and is_water_object(o)]

    # Save object visibility & selection states.
    saved_hide_render = {o.as_pointer(): bool(o.hide_render) for o in bpy.data.objects}
    saved_hide_vp = {o.as_pointer(): bool(o.hide_viewport) for o in bpy.data.objects}
    saved_hide_get = {o.as_pointer(): bool(o.hide_get()) for o in bpy.data.objects}

    def _clear_bake_img() -> None:
        zeros = np.zeros(bake_res * bake_res * 4, dtype=np.float32)
        bake_img.pixels.foreach_set(zeros)

    def _read_bake_img() -> Any:
        buf = np.empty(bake_res * bake_res * 4, dtype=np.float32)
        bake_img.pixels.foreach_get(buf)
        return buf.reshape((bake_res, bake_res, 4))

    glass_bypass_records: list[tuple[Any, Any, Any, list[Any]]] = []

    try:
        glass_bypass_records = _enable_glass_shadow_bypass()
        # Prepare selection & active UV2 layer on all bake targets.
        bpy.ops.object.select_all(action="DESELECT")
        for obj in bake_targets:
            obj.hide_viewport = False
            obj.hide_set(False)
            obj.hide_render = False
            obj.select_set(True)
            obj.data.uv_layers.active = obj.data.uv_layers[UV_LIGHTMAP_NAME]
        bpy.context.view_layer.objects.active = bake_targets[0]

        # Always exclude winter snow caps, invisible collision geometry, glass panes, and water discs from bakes.
        for grp_name in ("Snow_Overlay", "Col_Walkable", "Window_Glass"):
            if grp_name in groups:
                set_hierarchy_render_visibility(groups[grp_name], True)
        for g_obj in all_glass_objs:
            g_obj.hide_render = True
        for w_obj in all_water_objs:
            w_obj.hide_render = True

        # Ensure roof, static shell, tree trunks, and foliage crowns participate in bakes.
        for grp_name in ("Cabin_Static", "Roof_Detachable", "Tree_Trunks", "Foliage_Crowns"):
            if grp_name in groups:
                for child in iter_descendants(groups[grp_name]):
                    if not is_glass_object(child) and not is_water_object(child):
                        child.hide_render = False

        denoise_stats: dict[str, Any] = {}

        # ------------------------------------------------------------------
        # Pass 1: Channel R — Ambient Occlusion (AO distance = 1.2m) + Compositor OIDN
        # ------------------------------------------------------------------
        t_pass = time.perf_counter()
        print("  [Pass 1/3] Baking Channel R (AO, distance=1.2m) + Compositor OIDN...")
        for lobj in rig.exterior_lights + rig.interior_lights:
            lobj.hide_render = True
        for e_obj in all_emissive_objs:
            e_obj.hide_render = True
        set_world_solid(scene, (1.0, 1.0, 1.0), strength=1.0, ao_distance=1.2)
        _clear_bake_img()
        bpy.ops.object.bake(type="AO", uv_layer=UV_LIGHTMAP_NAME)
        ao_rgba_raw = _read_bake_img()
        covered_mask = ao_rgba_raw[:, :, 3] > 0.5
        ao_rgba, denoise_stats["R_ao"] = denoise_linear_bake_buffer(
            ao_rgba_raw,
            label="R_ao",
            hdr=True,
            clamp_01=True,
            prefilter="Accurate",
            quality="High",
            covered_mask=covered_mask,
            fill_rgb=(1.0, 1.0, 1.0),
        )
        r_ao = np.clip(np.nan_to_num(ao_rgba[:, :, 0], nan=1.0), 0.0, 1.0).astype(np.float32)
        # Fill uncovered atlas gutters with neutral 1.0 AO to prevent dark mipmap seam bleeding.
        r_ao = np.where(covered_mask, r_ao, np.float32(1.0))
        print(
            f"    -> Pass 1 done in {time.perf_counter() - t_pass:.1f}s "
            f"(covered={100.0 * float(covered_mask.mean()):.1f}%, "
            f"oidn={denoise_stats['R_ao']['method']} {denoise_stats['R_ao']['elapsed_sec']:.2f}s)"
        )

        # ------------------------------------------------------------------
        # Pass 2: Channel G — Exterior Sky Bounce (cool sky dome + soft sun, interior OFF) + OIDN
        # ------------------------------------------------------------------
        t_pass = time.perf_counter()
        print("  [Pass 2/3] Baking Channel G (Exterior Sky Bounce, interior OFF) + Compositor OIDN...")
        for lobj in rig.interior_lights:
            lobj.hide_render = True
        rig.dusk_rim_sun.hide_render = True
        rig.dusk_fill_sun.hide_render = True
        rig.sky_sun.hide_render = False
        for e_obj in all_emissive_objs:
            e_obj.hide_render = True
        muted_emissives = _mute_all_emissive_materials()
        try:
            set_world_solid(scene, (0.74, 0.85, 1.0), strength=1.0, ao_distance=1.2)
            _clear_bake_img()
            bpy.ops.object.bake(
                type="DIFFUSE",
                pass_filter={"DIRECT", "INDIRECT"},
                uv_layer=UV_LIGHTMAP_NAME,
            )
            sky_rgba_raw = _read_bake_img()
        finally:
            _restore_emissive_materials(muted_emissives)

        sky_rgba, denoise_stats["G_sky"] = denoise_linear_bake_buffer(
            sky_rgba_raw,
            label="G_sky",
            hdr=True,
            prefilter="Accurate",
            quality="High",
            covered_mask=covered_mask,
            fill_rgb=None,
        )
        sky_lum = (
            0.2126 * sky_rgba[:, :, 0]
            + 0.7152 * sky_rgba[:, :, 1]
            + 0.0722 * sky_rgba[:, :, 2]
        )
        g_sky, gain_g = _compress_lightmap_channel(
            sky_lum, covered_mask, target_p95=0.82, min_gain=0.55, max_gain=2.8
        )
        g_sky = np.where(covered_mask, g_sky, np.float32(0.0))
        print(
            f"    -> Pass 2 done in {time.perf_counter() - t_pass:.1f}s "
            f"(gain={gain_g:.3f}, oidn={denoise_stats['G_sky']['method']} "
            f"{denoise_stats['G_sky']['elapsed_sec']:.2f}s)"
        )

        # ------------------------------------------------------------------
        # Pass 3: Channel B — Warm Interior Light Spill (sky OFF, warm lights ON) + OIDN
        # ------------------------------------------------------------------
        t_pass = time.perf_counter()
        print("  [Pass 3/3] Baking Channel B (Warm Interior Light Spill, exterior OFF) + Compositor OIDN...")
        for lobj in rig.exterior_lights:
            lobj.hide_render = True
        for lobj in rig.interior_lights:
            lobj.hide_render = False
        for e_obj in all_emissive_objs:
            e_obj.hide_render = False
            if hasattr(e_obj, "visible_shadow"):
                e_obj.visible_shadow = False
        # Re-verify glass & water stay hidden so warm light (including underwater tub glow)
        # pours unimpeded onto deck, steps, Hinoki staves & yard.
        for g_obj in all_glass_objs:
            g_obj.hide_render = True
        for w_obj in all_water_objs:
            w_obj.hide_render = True

        set_world_solid(scene, (0.0, 0.0, 0.0), strength=0.0, ao_distance=1.2)
        _clear_bake_img()
        bpy.ops.object.bake(
            type="DIFFUSE",
            pass_filter={"DIRECT", "INDIRECT"},
            uv_layer=UV_LIGHTMAP_NAME,
        )
        spill_rgba_raw = _read_bake_img()
        spill_rgba, denoise_stats["B_interior"] = denoise_linear_bake_buffer(
            spill_rgba_raw,
            label="B_interior",
            hdr=True,
            prefilter="Accurate",
            quality="High",
            covered_mask=covered_mask,
            fill_rgb=None,
        )
        # Warm 2000K-2700K light carries high red energy; blend luminance & red-weighted energy
        # so glowing hearth firelight registers richly alongside warm white interior area lights.
        spill_lum = (
            0.35 * spill_rgba[:, :, 0]
            + 0.55 * spill_rgba[:, :, 1]
            + 0.10 * spill_rgba[:, :, 2]
        )
        b_spill, gain_b = _compress_lightmap_channel(
            spill_lum, covered_mask, target_p95=0.84, min_gain=0.45, max_gain=3.6
        )
        b_spill = np.where(covered_mask, b_spill, np.float32(0.0))
        print(
            f"    -> Pass 3 done in {time.perf_counter() - t_pass:.1f}s "
            f"(gain={gain_b:.3f}, oidn={denoise_stats['B_interior']['method']} "
            f"{denoise_stats['B_interior']['elapsed_sec']:.2f}s)"
        )

        # ------------------------------------------------------------------
        # Composite & Export Linear RGB PNG
        # ------------------------------------------------------------------
        out_rgba = np.empty((bake_res, bake_res, 4), dtype=np.float32)
        out_rgba[:, :, 0] = r_ao
        out_rgba[:, :, 1] = g_sky
        out_rgba[:, :, 2] = b_spill
        out_rgba[:, :, 3] = 1.0

        lightmap_out.parent.mkdir(parents=True, exist_ok=True)
        out_img = bpy.data.images.new(
            name="cabin_lightmap",
            width=bake_res,
            height=bake_res,
            alpha=False,
            float_buffer=False,
        )
        # Non-Color + Raw view_transform + PNG compression=100 writes bit-exact linear 0..255
        # RGB pixels (~45-50% smaller than out_img.save()'s hardcoded compression=15) with zero curve!
        out_img.colorspace_settings.name = "Non-Color"
        out_img.pixels.foreach_set(out_rgba.ravel())
        save_scene = None
        try:
            save_scene = bpy.data.scenes.new("_Tmp_Raw_PNG_Save")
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
            save_scene.render.image_settings.compression = 100
            out_img.save_render(str(lightmap_out), scene=save_scene)
        except Exception:
            out_img.filepath_raw = str(lightmap_out)
            out_img.file_format = "PNG"
            out_img.save()
        finally:
            if save_scene is not None:
                try:
                    bpy.data.scenes.remove(save_scene)
                except Exception:
                    pass
        bpy.data.images.remove(out_img)

        def _channel_stats(ch: Any) -> dict[str, float]:
            valid = ch[covered_mask] if covered_mask.any() else ch.ravel()
            return {
                "min": float(valid.min()),
                "mean": float(valid.mean()),
                "p95": float(np.percentile(valid, 95.0)),
                "max": float(valid.max()),
                "full_min": float(ch.min()),
                "full_mean": float(ch.mean()),
                "full_max": float(ch.max()),
            }

        stats = {
            "path": str(lightmap_out),
            "resolution": [bake_res, bake_res],
            "samples": bake_samples,
            "covered_pct": round(100.0 * float(covered_mask.mean()), 2),
            "R_ao": _channel_stats(r_ao),
            "G_sky": _channel_stats(g_sky),
            "B_interior": _channel_stats(b_spill),
            "denoise": denoise_stats,
            "gain_g": gain_g,
            "gain_b": gain_b,
            "elapsed_sec": time.perf_counter() - t0,
        }
        print(f"\n[Bake] Linear RGB lightmap written -> {lightmap_out} ({stats['elapsed_sec']:.1f}s)")
        for label, key in (
            ("R (AO)       ", "R_ao"),
            ("G (SkyBounce)", "G_sky"),
            ("B (IntSpill) ", "B_interior"),
        ):
            s = stats[key]
            print(
                f"  - {label}: covered min={s['min']:.4f} mean={s['mean']:.4f} "
                f"p95={s['p95']:.4f} max={s['max']:.4f} "
                f"(full min={s['full_min']:.4f} mean={s['full_mean']:.4f} max={s['full_max']:.4f})"
            )
        return stats

    finally:
        _restore_glass_shadow_bypass(glass_bypass_records)
        # Pristine cleanup: remove temporary bake nodes, fallback slots, and bake buffer image.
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
            bpy.data.materials.remove(fallback_mat)
        if bake_img.name in bpy.data.images:
            bpy.data.images.remove(bake_img)

        # Keep primary UVMap active for render while keeping UVMap_Light intact at index 1.
        for obj in bake_targets:
            uvs = obj.data.uv_layers
            if len(uvs) >= 2:
                uvs.active = uvs[0]
                uvs[0].active_render = True

        # Restore visibility states.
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


# ---------------------------------------------------------------------------
# Step 3 & 4: Final Luxury Dusk Setup, Cameras, .blend Save, .glb Export, 6 Renders
# ---------------------------------------------------------------------------


def configure_final_luxury_dusk_state(
    scene: Any,
    groups: dict[str, Any],
    rig: LightingRig,
    render_width: int,
    render_height: int,
    samples: int,
) -> None:
    """Configure final obsidian-dusk Cycles lighting, AgX settings, and hero visibility."""
    import bpy

    configure_cycles_cpu(scene, samples=samples, exposure=0.0)
    scene.render.resolution_x = int(render_width)
    scene.render.resolution_y = int(render_height)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "8"

    set_world_luxury_obsidian_dusk(scene)

    # Enable luxury dusk cool moonlight rim + subtle fill + all warm interior/bollard/soffit/terrace lights.
    rig.sky_sun.hide_render = True
    rig.dusk_rim_sun.hide_render = False
    rig.dusk_fill_sun.hide_render = False
    for lobj in rig.interior_lights:
        lobj.hide_render = False

    # Ensure all 8 groups are viewport-visible so GLB export captures Snow_Overlay & Col_Walkable!
    ensure_all_groups_export_visible(groups)

    # Hero autumn-dusk render visibility: hide Snow_Overlay & Col_Walkable from Cycles renders.
    for grp_name in ("Cabin_Static", "Roof_Detachable", "Lights_Emissive", "Window_Glass", "Foliage_Crowns", "Tree_Trunks"):
        if grp_name in groups:
            set_hierarchy_render_visibility(groups[grp_name], False)
    for grp_name in ("Snow_Overlay", "Col_Walkable"):
        if grp_name in groups:
            set_hierarchy_render_visibility(groups[grp_name], True)

    # Disable Cycles shadow casting on architectural glass panes, emissive lamp fixtures,
    # and dynamic water discs (so bollard point lights, soffit spots, underwater tub glow,
    # and interior warm washes pour out unobstructed!).
    for obj in bpy.data.objects:
        if obj.type == "MESH" and (
            is_glass_object(obj) or is_emissive_object(obj) or is_water_object(obj)
        ):
            if hasattr(obj, "visible_shadow"):
                obj.visible_shadow = False


def create_beauty_cameras(scene: Any, layout: dict[str, Any]) -> dict[str, Any]:
    """Create the 6 Cycles verification cameras with exact vertical FOV matching Three.js."""
    import bpy

    cam_col = _get_or_create_collection("Rig_Cameras", scene.collection)
    presets = layout.get("cameraPresets", {})
    iso_preset = presets.get("isometric", {})
    cut_preset = presets.get("cutaway", {})

    iso_pos_base = tuple(iso_preset.get("position", (14.5, 11.2, 15.0)))
    iso_tgt_base = tuple(iso_preset.get("target", (0.0, 1.8, 0.2)))
    # Pull hero camera ~20% further back along the exact hero isometric vector so the
    # front-bottom obsidian plinth corner floats cleanly with generous breathing room.
    iso_pull = 1.20
    iso_tgt = (iso_tgt_base[0], iso_tgt_base[1] - 0.30, iso_tgt_base[2])
    iso_pos = (
        iso_tgt[0] + (iso_pos_base[0] - iso_tgt_base[0]) * iso_pull,
        iso_tgt[1] + (iso_pos_base[1] - iso_tgt_base[1]) * iso_pull,
        iso_tgt[2] + (iso_pos_base[2] - iso_tgt_base[2]) * iso_pull,
    )

    cut_pos_base = tuple(cut_preset.get("position", (11.8, 13.8, 12.6)))
    cut_tgt_base = tuple(cut_preset.get("target", (0.0, 2.1, -0.4)))
    cut_pull = 1.24
    cut_tgt = (cut_tgt_base[0], cut_tgt_base[1] - 0.35, cut_tgt_base[2])
    cut_pos = (
        cut_tgt[0] + (cut_pos_base[0] - cut_tgt_base[0]) * cut_pull,
        cut_tgt[1] + (cut_pos_base[1] - cut_tgt_base[1]) * cut_pull,
        cut_tgt[2] + (cut_pos_base[2] - cut_tgt_base[2]) * cut_pull,
    )

    camera_specs = [
        {
            "filename": "01_isometric_hero.png",
            "cam_name": "Cam_01_Isometric_Hero",
            "pos_three": iso_pos,
            "target_three": iso_tgt,
            "fov_deg": float(iso_preset.get("fov", 32.0)),
            "clip_start": 0.1,
            "hide_groups": ("Snow_Overlay", "Col_Walkable"),
        },
        {
            "filename": "02_cutaway_overview.png",
            "cam_name": "Cam_02_Cutaway_Overview",
            "pos_three": cut_pos,
            "target_three": cut_tgt,
            "fov_deg": float(cut_preset.get("fov", 34.0)),
            "clip_start": 0.1,
            "hide_groups": ("Roof_Detachable", "Snow_Overlay", "Col_Walkable"),
        },
        {
            "filename": "03_living_hearth_closeup.png",
            "cam_name": "Cam_03_Living_Hearth_Closeup",
            # Positioned west & eye-level (completely clear of Leg 1 stair handrail) framing
            # full basalt fireplace + glowing embers, unobstructed coffee table & L-sofa,
            # vinyl console, and floating stair edge cleanly on the right.
            "pos_three": (-1.98, 1.56, 1.72),
            "target_three": (-2.52, 1.02, -0.58),
            "fov_deg": 68.0,
            "clip_start": 0.05,
            "hide_groups": ("Snow_Overlay", "Col_Walkable"),
        },
        {
            "filename": "04_study_loft_closeup.png",
            "cam_name": "Cam_04_Study_Loft_Closeup",
            # Positioned at Loft-floor eye level inside the open Wellness cutaway corner,
            # framing BOTH glowing front dual PC monitors through Portal_Study_Wellness,
            # full Wellness dumbbell rack below, and Loft Bedroom blinds/bed/globe/pill box above!
            "pos_three": (0.80, 3.42, 1.88),
            "target_three": (2.78, 2.44, -1.05),
            "fov_deg": 74.0,
            "clip_start": 0.05,
            "hide_groups": ("Roof_Detachable", "Snow_Overlay", "Col_Walkable"),
        },
        {
            "filename": "05_terrace_foliage_closeup.png",
            "cam_name": "Cam_05_Terrace_Foliage_Closeup",
            # Elevated WNW 3/4 view (clear of all tree crowns) framing the glowing NW Hinoki
            # cedar soaking tub, upper roof terrace lounge & reed planter, split-face basalt
            # chimney & roof collar, and feathery alpha-card pine, silver birch & maple canopies!
            "pos_three": (-8.60, 6.45, -4.65),
            "target_three": (-3.65, 4.10, -0.60),
            "fov_deg": 52.0,
            "clip_start": 0.1,
            "hide_groups": ("Snow_Overlay", "Col_Walkable"),
        },
        {
            "filename": "06_deck_lounge_closeup.png",
            "cam_name": "Cam_06_Deck_Lounge_Closeup",
            # SE 3/4 terrace-level view framing the sculpted Danish slatted teak outdoor chairs,
            # fluted travertine bistro table, hurricane lantern, glowing wide entry steps,
            # stratified volcanic boulders, lush ferns & 2200K Edison string lights!
            "pos_three": (5.4, 2.55, 7.65),
            "target_three": (0.8, 0.85, 2.35),
            "fov_deg": 48.0,
            "clip_start": 0.1,
            "hide_groups": ("Snow_Overlay", "Col_Walkable"),
        },
    ]

    cameras: dict[str, Any] = {}
    for spec in camera_specs:
        cdata = bpy.data.cameras.new(spec["cam_name"])
        cdata.type = "PERSP"
        # Match Three.js PerspectiveCamera vertical FOV 1:1.
        cdata.sensor_fit = "VERTICAL"
        cdata.lens_unit = "FOV"
        cdata.angle = math.radians(spec["fov_deg"])
        cdata.clip_start = spec["clip_start"]
        cdata.clip_end = 150.0

        cobj = bpy.data.objects.new(spec["cam_name"], cdata)
        cobj.location = three_to_blender(spec["pos_three"])
        _orient_object_toward(cobj, three_to_blender(spec["target_three"]))
        cam_col.objects.link(cobj)
        cameras[spec["filename"]] = (cobj, spec)

    scene.camera = cameras["01_isometric_hero.png"][0]
    return cameras


def inspect_exported_glb(glb_path: Path, layout: dict[str, Any]) -> dict[str, Any]:
    """Read raw GLB JSON header to verify groups, props, and TEXCOORD_1 presence."""
    data = glb_path.read_bytes()
    if len(data) < 20:
        raise RuntimeError(f"Exported GLB is truncated: {glb_path}")
    magic, version, total_len = struct.unpack_from("<III", data, 0)
    if magic != 0x46546C67:
        raise RuntimeError(f"Invalid GLB magic header in {glb_path}")
    chunk_len, chunk_type = struct.unpack_from("<II", data, 12)
    if chunk_type != 0x4E4F534A:
        raise RuntimeError(f"First GLB chunk is not JSON in {glb_path}")
    gltf = json.loads(data[20 : 20 + chunk_len].decode("utf-8"))

    node_names = {n.get("name", "") for n in gltf.get("nodes", [])}
    missing_groups = [g for g in CANONICAL_GROUP_NAMES if g not in node_names]
    required_props = [p["nodeName"] for p in layout.get("props", [])]
    missing_props = [p for p in required_props if p not in node_names]

    meshes = gltf.get("meshes", [])
    uv2_meshes = 0
    for mesh in meshes:
        if any("TEXCOORD_1" in prim.get("attributes", {}) for prim in mesh.get("primitives", [])):
            uv2_meshes += 1

    # Verify Terrace_Tub_Water and Mat_Mirror_Reflective were cleanly excluded from UV2 baking.
    water_has_uv2 = False
    for node in gltf.get("nodes", []):
        if node.get("name") == "Terrace_Tub_Water" and "mesh" in node:
            m = meshes[node["mesh"]]
            if any("TEXCOORD_1" in prim.get("attributes", {}) for prim in m.get("primitives", [])):
                water_has_uv2 = True

    gltf_mats = gltf.get("materials", [])
    mirror_mat_indices = {
        idx
        for idx, m in enumerate(gltf_mats)
        if "mirror_reflective" in str(m.get("name", "")).lower()
    }
    mirror_has_uv2 = False
    for mesh in meshes:
        for prim in mesh.get("primitives", []):
            if prim.get("material") in mirror_mat_indices and "TEXCOORD_1" in prim.get("attributes", {}):
                mirror_has_uv2 = True

    info = {
        "bytes": len(data),
        "version": version,
        "nodes": len(gltf.get("nodes", [])),
        "meshes": len(meshes),
        "uv2_meshes": uv2_meshes,
        "materials": len(gltf_mats),
        "missing_groups": missing_groups,
        "missing_props": missing_props,
        "water_uv2_excluded": not water_has_uv2,
        "mirror_uv2_excluded": not mirror_has_uv2,
    }
    print(
        f"  - GLB check: {info['bytes'] / 1024:.1f} KB, {info['nodes']} nodes, "
        f"{info['meshes']} meshes ({info['uv2_meshes']} with TEXCOORD_1), "
        f"{info['materials']} materials, water_uv2_excluded={info['water_uv2_excluded']}, "
        f"mirror_uv2_excluded={info['mirror_uv2_excluded']}"
    )
    if missing_groups:
        raise RuntimeError(f"GLB export missing canonical groups: {missing_groups}")
    if missing_props:
        raise RuntimeError(f"GLB export missing required Prop_* nodes: {missing_props}")
    if uv2_meshes == 0:
        raise RuntimeError("GLB export contains 0 meshes with TEXCOORD_1!")
    if water_has_uv2:
        raise RuntimeError("GLB export leaked TEXCOORD_1 onto dynamic water mesh Terrace_Tub_Water!")
    if mirror_has_uv2:
        raise RuntimeError("GLB export leaked TEXCOORD_1 onto reflective mirror material Mat_Mirror_Reflective!")
    return info


def save_blend_and_export_glb(
    blend_out: Path,
    glb_out: Path,
    groups: dict[str, Any],
    layout: dict[str, Any],
) -> dict[str, Any]:
    """Save editable .blend and export raw .glb with Snow_Overlay & Col_Walkable intact."""
    import bpy

    blend_out.parent.mkdir(parents=True, exist_ok=True)
    glb_out.parent.mkdir(parents=True, exist_ok=True)

    # Ensure all 8 canonical groups are viewport-visible before saving & exporting.
    ensure_all_groups_export_visible(groups)

    print(f"\n[Save] Saving editable .blend -> {blend_out}")
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_out))

    print(f"[Export] Exporting master GLB -> {glb_out}")
    bpy.ops.export_scene.gltf(
        filepath=str(glb_out),
        export_format="GLB",
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_lights=False,
        export_cameras=False,
        export_apply=False,
    )
    return inspect_exported_glb(glb_out, layout)


def render_beauty_views(
    scene: Any,
    groups: dict[str, Any],
    cameras: dict[str, Any],
    renders_dir: Path,
) -> list[Path]:
    """Render the 6 Cycles AgX beauty verification PNGs into renders_dir."""
    import bpy

    renders_dir.mkdir(parents=True, exist_ok=True)
    rendered_paths: list[Path] = []
    print(
        f"\n[Render] Rendering {len(cameras)} Cycles CPU AgX beauty PNGs "
        f"({scene.render.resolution_x}x{scene.render.resolution_y}, "
        f"{scene.cycles.samples} samples + OIDN, exposure={scene.view_settings.exposure:.2f})..."
    )

    glass_bypass_records: list[tuple[Any, Any, Any, list[Any]]] = []
    try:
        glass_bypass_records = _enable_glass_shadow_bypass()
        for filename, (cam_obj, spec) in cameras.items():
            t_r = time.perf_counter()
            hide_set = set(spec["hide_groups"])
            for grp_name, grp_obj in groups.items():
                set_hierarchy_render_visibility(grp_obj, grp_name in hide_set)

            scene.camera = cam_obj
            out_path = renders_dir / filename
            scene.render.filepath = str(out_path)
            print(f"  - Rendering {filename} (cam={spec['pos_three']} -> {spec['target_three']}, fov={spec['fov_deg']}°)...")
            bpy.ops.render.render(write_still=True)
            if not out_path.exists() or out_path.stat().st_size == 0:
                raise RuntimeError(f"Expected beauty render not written: {out_path}")
            rendered_paths.append(out_path)
            print(
                f"    -> Saved {out_path.name} ({out_path.stat().st_size / 1024:.1f} KB) "
                f"in {time.perf_counter() - t_r:.1f}s"
            )
    finally:
        _restore_glass_shadow_bypass(glass_bypass_records)
        # Restore hero autumn-dusk visibility (Roof visible; Snow & Col_Walkable hidden from render).
        for grp_name, grp_obj in groups.items():
            set_hierarchy_render_visibility(grp_obj, grp_name in ("Snow_Overlay", "Col_Walkable"))
        if "01_isometric_hero.png" in cameras:
            scene.camera = cameras["01_isometric_hero.png"][0]

    return rendered_paths


# ---------------------------------------------------------------------------
# Cabin Seamless 512x512 PBR Texture Wiring (`Cabin_*` -> Principled BSDF)
# ---------------------------------------------------------------------------


def _load_packed_pbr_image(pbr_dir: Path, filename: str, colorspace: str) -> Any:
    """Load a seamless 512x512 Cabin PBR PNG, preserve its `Cabin_*` stem name, and pack it."""
    import bpy

    img_path = pbr_dir / filename
    if not img_path.is_file():
        raise FileNotFoundError(f"Missing required Cabin PBR texture: {img_path}")
    img = bpy.data.images.load(str(img_path), check_existing=True)
    img.name = img_path.stem
    img.colorspace_settings.name = colorspace
    try:
        img.pack()
    except Exception:
        pass
    return img


def _disconnect_and_prune_input(nt: Any, sock: Any) -> None:
    """Remove links into a BSDF socket and prune any now-unlinked upstream texture/normal nodes."""
    if sock is None or not sock.is_linked:
        return
    upstream_nodes: list[Any] = []
    for link in list(sock.links):
        upstream_nodes.append(link.from_node)
        nt.links.remove(link)

    # Walk back one hop (e.g. NormalMap -> TexImage) and delete unused nodes cleanly.
    queue = list(upstream_nodes)
    visited: set[int] = set()
    while queue:
        node = queue.pop(0)
        ptr = node.as_pointer()
        if ptr in visited:
            continue
        visited.add(ptr)
        still_used = any(out.is_linked for out in node.outputs)
        if still_used:
            continue
        for inp in node.inputs:
            for link in list(inp.links):
                queue.append(link.from_node)
                nt.links.remove(link)
        try:
            nt.nodes.remove(node)
        except Exception:
            pass


def _apply_cabin_pbr_textures(pbr_dir: Path = DEFAULT_CABIN_PBR_DIR) -> dict[str, Any]:
    """Wire the 4 seamless 512x512 Cabin PBR sets directly (ImageTexture -> Principled BSDF).

    - Uses zero intermediate Math/ColorRamp/Mapping nodes for 100% clean glTF export.
    - Packs all `Cabin_*` images into `.blend` and preserves exact `Cabin_*` datablock names
      so `optimize-glb.mjs` compresses them to 512px/256px WebP automatically.
    - Enforces `Coat Weight=0, Sheen Weight=0, Specular IOR Level=0.5` on upgraded opaque
      materials and prunes superseded mismatched `Tex_*` normal/albedo maps.
    """
    import bpy

    if not pbr_dir.is_dir():
        raise FileNotFoundError(f"Cabin PBR texture directory not found: {pbr_dir}")

    print(f"\n[CabinPBR] Wiring seamless 512x512 PBR textures from {pbr_dir.name}/...")

    # Load and pack all 10 seamless 512x512 maps once.
    loaded: dict[str, Any] = {
        "ssb_albedo": _load_packed_pbr_image(pbr_dir, "Cabin_ShouSugiBan_Albedo.png", "sRGB"),
        "ssb_rough": _load_packed_pbr_image(pbr_dir, "Cabin_ShouSugiBan_Roughness.png", "Non-Color"),
        "walnut_albedo": _load_packed_pbr_image(pbr_dir, "Cabin_WalnutCedar_Albedo.png", "sRGB"),
        "walnut_rough": _load_packed_pbr_image(pbr_dir, "Cabin_WalnutCedar_Roughness.png", "Non-Color"),
        "boucle_albedo": _load_packed_pbr_image(pbr_dir, "Cabin_BoucleWool_Albedo.png", "sRGB"),
        "boucle_rough": _load_packed_pbr_image(pbr_dir, "Cabin_BoucleWool_Roughness.png", "Non-Color"),
        "basalt_albedo": _load_packed_pbr_image(pbr_dir, "Cabin_BasaltStone_Albedo.png", "sRGB"),
        "basalt_rough": _load_packed_pbr_image(pbr_dir, "Cabin_BasaltStone_Roughness.png", "Non-Color"),
        "trav_albedo": _load_packed_pbr_image(pbr_dir, "Cabin_Travertine_Albedo.png", "sRGB"),
        "trav_rough": _load_packed_pbr_image(pbr_dir, "Cabin_Travertine_Roughness.png", "Non-Color"),
    }

    # (material_name, albedo_key | None, rough_key, drop_normal, normal_strength_override)
    assignments: tuple[tuple[str, str | None, str, bool, float | None], ...] = (
        ("Mat_ShouSugiBan", "ssb_albedo", "ssb_rough", True, None),
        ("Mat_Oak_Floor", "walnut_albedo", "walnut_rough", True, None),
        ("Mat_Int_Wool_Rug_Cream", "boucle_albedo", "boucle_rough", True, None),
        ("Mat_Int_Boucle_Charcoal", None, "boucle_rough", False, 0.42),
        ("Mat_Basalt_Stone", "basalt_albedo", "basalt_rough", False, 0.45),
        ("Mat_Int_Honed_Travertine", "trav_albedo", "trav_rough", True, None),
    )

    wired: list[dict[str, Any]] = []
    missing_mats: list[str] = []

    for mat_name, albedo_key, rough_key, drop_normal, norm_strength in assignments:
        mat = bpy.data.materials.get(mat_name)
        if mat is None:
            missing_mats.append(mat_name)
            print(f"  - [warn] Material `{mat_name}` not found in scene; skipping PBR wire.")
            continue

        nt = ensure_material_nodes(mat)
        bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if bsdf is None:
            bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
            out = next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"), None)
            if out is None:
                out = nt.nodes.new("ShaderNodeOutputMaterial")
            nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

        albedo_img = loaded[albedo_key] if albedo_key is not None else None
        rough_img = loaded[rough_key]

        if albedo_img is not None:
            _disconnect_and_prune_input(nt, bsdf.inputs.get("Base Color"))
            tex_c = nt.nodes.new("ShaderNodeTexImage")
            tex_c.name = f"Tex_{albedo_img.name}"
            tex_c.image = albedo_img
            tex_c.interpolation = "Linear"
            tex_c.extension = "REPEAT"
            tex_c.location = (-520, 260)
            nt.links.new(tex_c.outputs["Color"], bsdf.inputs["Base Color"])

        _disconnect_and_prune_input(nt, bsdf.inputs.get("Roughness"))
        tex_r = nt.nodes.new("ShaderNodeTexImage")
        tex_r.name = f"Tex_{rough_img.name}"
        tex_r.image = rough_img
        tex_r.interpolation = "Linear"
        tex_r.extension = "REPEAT"
        tex_r.location = (-520, -20)
        nt.links.new(tex_r.outputs["Color"], bsdf.inputs["Roughness"])

        if drop_normal:
            _disconnect_and_prune_input(nt, bsdf.inputs.get("Normal"))
        elif norm_strength is not None:
            norm_sock = bsdf.inputs.get("Normal")
            if norm_sock is not None and norm_sock.is_linked:
                from_node = norm_sock.links[0].from_node
                if from_node.type == "NORMAL_MAP" and "Strength" in from_node.inputs:
                    from_node.inputs["Strength"].default_value = float(norm_strength)

        # Enforce zero Clearcoat / Sheen / custom Specular IOR on opaque PBR materials.
        for sock_name, target_val in (
            ("Coat Weight", 0.0),
            ("Sheen Weight", 0.0),
            ("Specular IOR Level", 0.5),
        ):
            sock = bsdf.inputs.get(sock_name)
            if sock is not None:
                if sock.is_linked:
                    for link in list(sock.links):
                        nt.links.remove(link)
                sock.default_value = target_val

        wired.append(
            {
                "material": mat_name,
                "albedo": albedo_img.name if albedo_img is not None else "<preserved-base-color>",
                "roughness": rough_img.name,
                "normal_dropped": drop_normal,
            }
        )
        print(
            f"  - {mat_name:26s} <- albedo={wired[-1]['albedo']:28s} "
            f"rough={rough_img.name:28s} drop_normal={drop_normal}"
        )

    # Clean up unreferenced old procedural `Tex_*` images that were fully replaced.
    pruned_imgs: list[str] = []
    for img in list(bpy.data.images):
        if img.name.startswith("Tex_") and img.users == 0:
            pruned_imgs.append(img.name)
            try:
                bpy.data.images.remove(img)
            except Exception:
                pass
    if pruned_imgs:
        print(f"  - Pruned {len(pruned_imgs)} superseded procedural image(s): {sorted(pruned_imgs)}")

    return {
        "images_loaded": sorted(img.name for img in loaded.values()),
        "wired": wired,
        "missing_materials": missing_mats,
        "pruned_images": sorted(pruned_imgs),
    }


# ---------------------------------------------------------------------------
# Main Pipeline Entrypoint
# ---------------------------------------------------------------------------


def run_pipeline(args: argparse.Namespace) -> dict[str, Any]:
    """Run the complete build -> UV2 -> Cycles bake + OIDN -> .blend/.glb -> 6-angle render pipeline."""
    import bpy

    t_total = time.perf_counter()
    print("=" * 76)
    print("Nordic Cabin Cycles Lightmap Baker, Master Exporter & Beauty Renderer")
    print(
        f"  Blender {bpy.app.version_string} | bake_res={args.bake_res} | "
        f"bake_samples={args.bake_samples} | render_samples={args.samples} | "
        f"skip_bake={args.skip_bake} | skip_renders={args.skip_renders}"
    )
    print("=" * 76)

    if not args.layout.exists():
        raise FileNotFoundError(f"Layout file not found: {args.layout}")
    layout = json.loads(args.layout.read_text(encoding="utf-8"))

    # Lazy-import the 3 parallel builder modules so syntax/CLI checks work standalone.
    from build_interior import build_interior
    from build_landscape import build_landscape
    from build_shell import build_shell

    # Clean empty factory scene + Cycles CPU forced immediately.
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    configure_cycles_cpu(scene, samples=args.samples, exposure=0.0)

    # Create the 8 canonical root Empty groups at (0, 0, 0).
    groups = create_canonical_groups(scene)

    # Execute the 3 modular architectural/interior/landscape builders.
    print("\n[Build] Running build_shell...")
    shell_res = build_shell(layout, groups)
    print("[Build] Running build_interior...")
    interior_res = build_interior(layout, groups, str(args.assets_dir))
    print("[Build] Running build_landscape...")
    landscape_res = build_landscape(layout, groups, str(args.assets_dir))

    # Execute all 30 cabin micro-detail modules (`cd_01..30`) + wire seamless 512x512 Cabin PBR maps.
    from cabin_details import build_all_cabin_details

    print("[Build] Running build_all_cabin_details (30 micro-detail packs)...")
    details_res = build_all_cabin_details(layout, groups)
    pbr_res = _apply_cabin_pbr_textures(DEFAULT_CABIN_PBR_DIR)

    # Validate all 8 groups and all 19 required v2 Prop_* nodes exist.
    validate_scene_contract(layout, groups)

    # Step 1: Hero-weighted non-overlapping UV2 (`UVMap_Light` -> TEXCOORD_1) packing.
    bake_targets = collect_bake_targets(groups)
    uv2_stats = pack_unified_uv2(bake_targets)

    # Build Cycles lighting rig (used by lightmap bake passes + final .blend + beauty renders).
    rig = build_lighting_rig(scene, layout)

    # Step 2: 3-pass Cycles CPU linear RGB lightmap bake + Compositor OIDN (unless --skip-bake).
    bake_stats: dict[str, Any] | None = None
    if args.skip_bake:
        print("\n[Bake] Skipped (--skip-bake set).")
    else:
        bake_stats = bake_rgb_lightmap(
            scene=scene,
            groups=groups,
            bake_targets=bake_targets,
            rig=rig,
            lightmap_out=args.lightmap_out,
            bake_res=args.bake_res,
            bake_samples=args.bake_samples,
        )

    # Step 3: Luxury obsidian-dusk lighting, 6 cameras, .blend save & master .glb export.
    configure_final_luxury_dusk_state(
        scene=scene,
        groups=groups,
        rig=rig,
        render_width=args.render_width,
        render_height=args.render_height,
        samples=args.samples,
    )
    cameras = create_beauty_cameras(scene, layout)
    glb_stats = save_blend_and_export_glb(
        blend_out=args.blend_out,
        glb_out=args.glb_out,
        groups=groups,
        layout=layout,
    )

    # Step 4: 6 Cycles beauty verification PNGs (unless --skip-renders).
    rendered_files: list[Path] = []
    if args.skip_renders:
        print("\n[Render] Skipped (--skip-renders set).")
    else:
        rendered_files = render_beauty_views(
            scene=scene,
            groups=groups,
            cameras=cameras,
            renders_dir=args.renders_dir,
        )

    elapsed_total = time.perf_counter() - t_total
    print("\n" + "=" * 76)
    print(f"[DONE] Pipeline completed cleanly in {elapsed_total:.1f}s")
    print("=" * 76)
    return {
        "shell": shell_res,
        "interior": interior_res,
        "landscape": landscape_res,
        "cabin_details": details_res,
        "cabin_pbr": pbr_res,
        "uv2": uv2_stats,
        "bake": bake_stats,
        "glb": glb_stats,
        "renders": [str(p) for p in rendered_files],
        "elapsed_sec": elapsed_total,
    }


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    run_pipeline(args)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
