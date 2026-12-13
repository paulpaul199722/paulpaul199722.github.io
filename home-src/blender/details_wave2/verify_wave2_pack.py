#!/usr/bin/env python3
"""Read-only QA Verification & Cycles AgX Render Suite for Kyoto Wave 2 Details.

Loads `home-src/blender/japan_sanctuary.blend` strictly read-only (never saves or
modifies the `.blend`), mounts all 20 Wave 2 modules via `build_all_wave2_details`,
and executes full geometric, material, UV, spatial, and BVH collision assertions:

  1. Pairwise BVH intersection checks across all 20 Wave 2 modules (190 pairs -> 0 hits).
  2. BVH + sampled-point checks against the Nordic Cabin Cutout (`X[-8.05..8.05] x Z[-7.55..7.55]`)
     and outer estate frame (`X[-17.4..17.4] x Z[-16.4..16.4]`).
  3. BVH intersection checks against existing Kyoto landmarks (`Prop_*`, `Detail_*`,
     `Enrich_*`, `Japan_Arch_Bridge`, `Japan_Stepping_Stones`, `Japan_Path_Lanterns`,
     `Koi_Fish_*`, `Japan_Bamboo_Culms`, trees/boulders), distinguishing deliberate physical
     anchors (`w2_13_eave_charms` soffit/branch eyelets, `w2_19_tree_root_beds` nebari
     moss collars) from any unexpected collisions (asserted 0).
  4. Per-module triangle budget (`350 <= tris <= 650`), zero `COLOR_0`, valid `UVMap`
     at slot 0, zero Physical extensions (`Coat=0, Sheen=0, Specular IOR=0.5`), clean
     outward normals, and canonical `Japan_Static` / `Japan_Emissive` parenting.
  5. Optional `--render-dir <path>` Cycles CPU + OIDN + AgX 3-shot overview rendering:
       - `w2_01_overview_ne_pond.png`
       - `w2_02_overview_sw_torii_bamboo.png`
       - `w2_03_overview_nw_onsen_bell.png`

Usage:
    /opt/homebrew/bin/blender --background --factory-startup --python-exit-code 1 \\
        --python home-src/blender/details_wave2/verify_wave2_pack.py -- \\
        [--render-dir /tmp/w60_renders/wave2] [--samples 48] [--width 1440] [--height 900]
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
import sys
import time
from collections import deque
from pathlib import Path
from typing import Any, Iterable

THIS_DIR = Path(__file__).resolve().parent
BLENDER_DIR = THIS_DIR.parent
if str(BLENDER_DIR) not in sys.path:
    sys.path.insert(0, str(BLENDER_DIR))

from details_wave2 import build_all_wave2_details

DEFAULT_BLEND_PATH = BLENDER_DIR / "japan_sanctuary.blend"
DEFAULT_LAYOUT_PATH = BLENDER_DIR / "japan_layout.json"

_PROTECTED_EXT_MAT_RE = re.compile(
    r"(?:glass|glazing|window[_\-\s]?pane|water|mirror[_\-\s]?reflective)",
    re.IGNORECASE,
)

# Intentional physical mount attachments (eave eyelets/sakura knot & nebari root-flare moss collar)
_ALLOWED_ANCHOR_CONTACTS: dict[str, set[str]] = {
    "w2_13_eave_charms": {
        "Tea_Pavilion_Sculpt",
        "Jizo_Shrine_Sculpt",
        "Weeping_Sakura_SW",
        "Weeping_Sakura_SW_Blossoms",
    },
    "w2_19_tree_root_beds": {
        "Japan_Perimeter_Trunks",
        "Japan_Perimeter_Boulders",
        "Detail_21_Moss_Mounds",
    },
}

_GROUND_SKIP_NAMES: frozenset[str] = frozenset(
    {
        "Japan_Estate_Plinth",
        "Japan_Moss_Ground",
        "Japan_Zen_Garden",
        "Japan_Zen_Gravel_Art",
        "Japan_Koi_Pond_Basin",
        "Japan_Inari_Terrace",
        "Japan_Koi_Pond_Water",
        "Japan_Onsen_Water",
    }
)


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    if argv is None:
        raw = sys.argv[1:]
        if "--" in raw:
            raw = raw[raw.index("--") + 1 :]
        elif sys.argv and Path(sys.argv[0]).name.lower().startswith("blender"):
            raw = []
    else:
        raw = list(argv)

    parser = argparse.ArgumentParser(description="Verify Kyoto Wave 2 pack & optionally render Cycles AgX overviews.")
    parser.add_argument("--blend", type=Path, default=DEFAULT_BLEND_PATH, help="Read-only japan_sanctuary.blend path.")
    parser.add_argument("--layout", type=Path, default=DEFAULT_LAYOUT_PATH, help="japan_layout.json path.")
    parser.add_argument("--render-dir", type=Path, default=None, help="Output directory for w2_01..03 Cycles renders.")
    parser.add_argument("--samples", type=int, default=48, help="Cycles CPU samples per render (default: 48).")
    parser.add_argument("--width", type=int, default=1440, help="Render width in pixels (default: 1440).")
    parser.add_argument("--height", type=int, default=900, help="Render height in pixels (default: 900).")

    args = parser.parse_args(raw)
    args.samples = max(4, int(args.samples))
    args.width = max(64, int(args.width))
    args.height = max(64, int(args.height))
    return args


def _file_sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        while chunk := f.read(1 << 20):
            h.update(chunk)
    return h.hexdigest()


def _three_to_blender(pos: Iterable[float]) -> tuple[float, float, float]:
    x, y, z = (float(v) for v in pos)
    return (x, -z, y)


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgb(hex_color: str) -> tuple[float, float, float]:
    h = hex_color.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
    )


def _build_bvh_for_mesh_obj(obj: Any) -> Any:
    import bmesh
    from mathutils.bvhtree import BVHTree

    mesh = obj.data
    if mesh is None or len(mesh.polygons) == 0:
        return None
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.transform(obj.matrix_world)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    coords = [v.co.copy() for v in bm.verts]
    polys = [[v.index for v in f.verts] for f in bm.faces]
    bvh = BVHTree.FromPolygons(coords, polys, all_triangles=True)
    bm.free()
    return bvh


def _build_box_bvh_three(min_x: float, max_x: float, min_y: float, max_y: float, min_z: float, max_z: float) -> Any:
    import bmesh
    from mathutils.bvhtree import BVHTree

    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    # Map Three.js box -> Blender (x, -z, y)
    bx0, bx1 = min_x, max_x
    by0, by1 = -max_z, -min_z
    bz0, bz1 = min_y, max_y
    sx, sy, sz = (bx1 - bx0), (by1 - by0), (bz1 - bz0)
    cx, cy, cz = 0.5 * (bx0 + bx1), 0.5 * (by0 + by1), 0.5 * (bz0 + bz1)
    for v in bm.verts:
        v.co.x = v.co.x * sx + cx
        v.co.y = v.co.y * sy + cy
        v.co.z = v.co.z * sz + cz
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    coords = [v.co.copy() for v in bm.verts]
    polys = [[v.index for v in f.verts] for f in bm.faces]
    bvh = BVHTree.FromPolygons(coords, polys, all_triangles=True)
    bm.free()
    return bvh


def _assert_mesh_contracts(obj: Any, expected_parent: str) -> None:
    import bmesh
    import numpy as np

    mesh = obj.data
    assert mesh is not None and len(mesh.polygons) > 0, f"{obj.name} has empty mesh"
    assert obj.parent is not None and obj.parent.name == expected_parent, (
        f"{obj.name} parent expected `{expected_parent}`, got `{obj.parent.name if obj.parent else None}`"
    )
    assert not obj.hide_viewport and not obj.hide_render, f"{obj.name} is hidden"
    assert len(mesh.color_attributes) == 0, f"{obj.name} leaked COLOR_0 attribute(s)"
    assert len(mesh.uv_layers) >= 1 and mesh.uv_layers[0].name == "UVMap", f"{obj.name} missing UVMap at slot 0"

    uv0 = mesh.uv_layers[0]
    coords = np.empty(len(uv0.data) * 2, dtype=np.float32)
    uv0.data.foreach_get("uv", coords)
    coords2 = coords.reshape(-1, 2)
    assert bool(np.isfinite(coords2).all()), f"{obj.name} has non-finite UVs"
    u_span = float(coords2[:, 0].max() - coords2[:, 0].min())
    v_span = float(coords2[:, 1].max() - coords2[:, 1].min())
    assert (u_span + v_span) > 1e-5, f"{obj.name} has degenerate UVMap"

    for mat in mesh.materials:
        assert mat is not None, f"{obj.name} contains None material slot"
        if _PROTECTED_EXT_MAT_RE.search(mat.name):
            continue
        nt = mat.node_tree
        if nt is None:
            continue
        assert not any(n.type in ("VERTEX_COLOR", "ATTRIBUTE") for n in nt.nodes), (
            f"{obj.name} uses vertex-color-multiplied material `{mat.name}` without COLOR_0"
        )
        for node in nt.nodes:
            if node.type != "BSDF_PRINCIPLED":
                continue
            cw = node.inputs.get("Coat Weight")
            sw = node.inputs.get("Sheen Weight")
            sp = node.inputs.get("Specular IOR Level")
            assert cw is None or abs(float(cw.default_value)) < 1e-5, f"{mat.name} Coat Weight != 0"
            assert sw is None or abs(float(sw.default_value)) < 1e-5, f"{mat.name} Sheen Weight != 0"
            assert sp is None or abs(float(sp.default_value) - 0.5) < 1e-5, f"{mat.name} Specular IOR != 0.5"

    # Closed-component signed volume check
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    visited: set[int] = set()
    for f in bm.faces:
        if f.index in visited:
            continue
        comp = []
        q = deque([f])
        visited.add(f.index)
        while q:
            cur = q.popleft()
            comp.append(cur)
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited:
                        visited.add(nf.index)
                        q.append(nf)
        comp_edges = {e for face in comp for e in face.edges}
        if len(comp) >= 4 and comp_edges and all(len(e.link_faces) == 2 for e in comp_edges):
            vol = 0.0
            for face in comp:
                vs = [v.co for v in face.verts]
                for i in range(1, len(vs) - 1):
                    vol += vs[0].dot(vs[i].cross(vs[i + 1])) / 6.0
            assert vol > 0.0, f"{obj.name} closed shell has negative signed volume ({vol:.6f})"
    bm.free()


# ---------------------------------------------------------------------------
# Cycles CPU + OIDN + AgX Verification Render Pipeline
# ---------------------------------------------------------------------------


def _configure_cycles_cpu(scene: Any, samples: int, width: int, height: int) -> None:
    import bpy

    scene.render.engine = "CYCLES"
    cycles_addon = bpy.context.preferences.addons.get("cycles")
    if cycles_addon is not None:
        prefs = cycles_addon.preferences
        if hasattr(prefs, "compute_device_type"):
            prefs.compute_device_type = "NONE"
    scene.cycles.device = "CPU"
    scene.cycles.samples = int(samples)
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    if hasattr(scene.cycles, "denoiser"):
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    if hasattr(scene.cycles, "denoising_input_passes"):
        scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    if hasattr(scene.cycles, "denoising_prefilter"):
        scene.cycles.denoising_prefilter = "ACCURATE"
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 6
    scene.cycles.transparent_max_bounces = 16
    scene.cycles.volume_bounces = 0
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    scene.cycles.sample_clamp_direct = 14.0
    scene.cycles.sample_clamp_indirect = 7.0

    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        scene.view_settings.look = "None"
    scene.view_settings.exposure = -0.02

    scene.render.resolution_x = int(width)
    scene.render.resolution_y = int(height)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "8"


def _set_world_kyoto_dusk(scene: Any) -> None:
    import bpy

    if scene.world is None:
        scene.world = bpy.data.worlds.new("Japan_Wave2_World")
    nt = scene.world.node_tree
    if nt is None:
        scene.world.use_nodes = True
        nt = scene.world.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputWorld")
    mix_s = nt.nodes.new("ShaderNodeMixShader")
    lp = nt.nodes.new("ShaderNodeLightPath")

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tex_coord.outputs["Generated"], sep.inputs["Vector"])

    # Deep Kyoto indigo twilight sky visible to camera (never pure dead black)
    cam_map = nt.nodes.new("ShaderNodeMapRange")
    cam_map.inputs["From Min"].default_value = -0.10
    cam_map.inputs["From Max"].default_value = 0.70
    cam_map.clamp = True
    nt.links.new(sep.outputs["Z"], cam_map.inputs["Value"])

    cam_ramp = nt.nodes.new("ShaderNodeValToRGB")
    ce0 = cam_ramp.color_ramp.elements[0]
    ce0.position = 0.0
    ce0.color = (*_hex_to_linear_rgb("#0b1222"), 1.0)
    ce1 = cam_ramp.color_ramp.elements[1]
    ce1.position = 0.45
    ce1.color = (*_hex_to_linear_rgb("#162544"), 1.0)
    ce2 = cam_ramp.color_ramp.elements.new(0.88)
    ce2.color = (*_hex_to_linear_rgb("#0a1020"), 1.0)

    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Strength"].default_value = 1.0
    nt.links.new(cam_map.outputs["Result"], cam_ramp.inputs["Fac"])
    nt.links.new(cam_ramp.outputs["Color"], bg_cam.inputs["Color"])

    map_r = nt.nodes.new("ShaderNodeMapRange")
    map_r.inputs["From Min"].default_value = -0.15
    map_r.inputs["From Max"].default_value = 0.65
    map_r.clamp = True
    nt.links.new(sep.outputs["Z"], map_r.inputs["Value"])

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    e0 = ramp.color_ramp.elements[0]
    e0.position = 0.0
    e0.color = (*_hex_to_linear_rgb("#161e2e"), 1.0)
    e1 = ramp.color_ramp.elements[1]
    e1.position = 0.42
    e1.color = (*_hex_to_linear_rgb("#4f6fa1"), 1.0)
    e2 = ramp.color_ramp.elements.new(0.85)
    e2.color = (*_hex_to_linear_rgb("#88b0e6"), 1.0)

    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Strength"].default_value = 0.72
    nt.links.new(map_r.outputs["Result"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bg_env.inputs["Color"])

    nt.links.new(lp.outputs["Is Camera Ray"], mix_s.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_s.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_s.inputs[2])
    nt.links.new(mix_s.outputs["Shader"], out.inputs["Surface"])


def _orient_object_toward(obj: Any, target_bl: tuple[float, float, float]) -> None:
    from mathutils import Vector

    direction = Vector(target_bl) - obj.location
    if direction.length >= 1e-6:
        obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def _build_render_rig(scene: Any) -> None:
    import bpy

    rig_col = bpy.data.collections.new("_Tmp_W2_Verify_Lights")
    scene.collection.children.link(rig_col)

    def _add_sun(name: str, pos_t: tuple[float, float, float], tgt_t: tuple[float, float, float], energy: float, color: tuple[float, float, float], angle_deg: float) -> None:
        ldata = bpy.data.lights.new(name=name, type="SUN")
        ldata.energy = energy
        ldata.color = color
        ldata.angle = math.radians(angle_deg)
        lobj = bpy.data.objects.new(name, ldata)
        lobj.location = _three_to_blender(pos_t)
        _orient_object_toward(lobj, _three_to_blender(tgt_t))
        rig_col.objects.link(lobj)

    _add_sun("W2_Moon_Key", (18.0, 24.0, 16.0), (0.0, 0.5, 0.0), 1.65, (0.72, 0.83, 1.0), 18.0)
    _add_sun("W2_Rim_Fill", (-18.0, 16.0, -14.0), (0.0, 0.8, 0.0), 1.15, (0.50, 0.68, 0.98), 24.0)
    _add_sun("W2_Top_Soft", (-8.0, 28.0, 12.0), (0.0, 0.0, 0.0), 0.55, (0.86, 0.88, 0.96), 45.0)

    point_lights = (
        # Existing Kyoto lantern glow points
        ("Torii_L", (-6.4, 1.45, 12.8), 60.0, (1.0, 0.50, 0.16), 0.18),
        ("Torii_R", (-2.0, 1.45, 12.8), 60.0, (1.0, 0.50, 0.16), 0.18),
        ("Tea_Chochin", (13.4, 2.35, 5.2), 75.0, (1.0, 0.52, 0.18), 0.22),
        ("Inari_L", (10.8, 2.10, -11.6), 60.0, (1.0, 0.50, 0.16), 0.20),
        ("Inari_R", (13.6, 2.10, -11.6), 60.0, (1.0, 0.50, 0.16), 0.20),
        ("Jizo_Glow", (-11.0, 1.10, 10.8), 55.0, (1.0, 0.56, 0.22), 0.20),
        ("Onsen_Glow", (-12.6, 0.45, -10.8), 65.0, (0.45, 0.92, 0.86), 0.30),
        # Wave 2 emissive lights + soft showcase fill over key Wave 2 clusters
        ("W2_Bamboo_SW", (-7.85, 0.55, 9.80), 42.0, (1.0, 0.58, 0.22), 0.18),
        ("W2_Bamboo_SE", (6.45, 0.55, 12.50), 42.0, (1.0, 0.58, 0.22), 0.18),
        ("W2_Bamboo_N", (1.80, 0.55, -11.40), 42.0, (1.0, 0.58, 0.22), 0.18),
        ("W2_SouthGate_L", (-7.42, 1.45, 15.10), 48.0, (1.0, 0.54, 0.20), 0.18),
        ("W2_SouthGate_R", (-0.98, 1.45, 15.10), 48.0, (1.0, 0.54, 0.20), 0.18),
        ("W2_Fill_Pond_NE", (12.2, 4.5, 4.5), 140.0, (1.0, 0.88, 0.74), 0.85),
        ("W2_Fill_Indigo_E", (16.4, 3.2, 5.2), 95.0, (1.0, 0.90, 0.78), 0.70),
        ("W2_Fill_TeaSet_SE", (14.2, 2.8, 11.1), 85.0, (1.0, 0.86, 0.70), 0.65),
        ("W2_Fill_Stakes_Inari", (8.8, 2.8, -8.5), 95.0, (1.0, 0.86, 0.72), 0.75),
        ("W2_Fill_Bonsai_SW", (-13.8, 2.8, 7.2), 110.0, (1.0, 0.88, 0.76), 0.75),
        ("W2_Fill_Bamboo_W", (-13.5, 3.4, -3.5), 110.0, (0.94, 0.92, 0.88), 0.80),
        ("W2_Fill_DryFall_NW", (-12.4, 3.2, -14.8), 115.0, (0.92, 0.94, 1.0), 0.85),
        ("W2_Fill_Bell_N", (-5.2, 3.2, -12.4), 105.0, (1.0, 0.88, 0.74), 0.75),
        ("W2_Fill_Well_N", (5.4, 3.0, -10.8), 95.0, (1.0, 0.88, 0.74), 0.75),
    )
    for label, pos_t, energy, color, radius in point_lights:
        ldata = bpy.data.lights.new(name=f"Light_W2_{label}", type="POINT")
        ldata.energy = energy
        ldata.color = color
        ldata.shadow_soft_size = radius
        lobj = bpy.data.objects.new(ldata.name, ldata)
        lobj.location = _three_to_blender(pos_t)
        rig_col.objects.link(lobj)


def _create_temp_cabin_proxy(scene: Any) -> list[Any]:
    """Create ultra-low flat cabin plinth & border marker (height <= 0.04m) with zero rear occlusion."""
    import bmesh
    import bpy

    mat_pad = bpy.data.materials.new("_Tmp_W2_Cabin_Proxy_Mat")
    nt = mat_pad.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (*_hex_to_linear_rgb("#171c24"), 1.0)
    bsdf.inputs["Roughness"].default_value = 0.72
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    mat_rim = bpy.data.materials.new("_Tmp_W2_Cabin_Rim_Mat")
    ntr = mat_rim.node_tree
    ntr.nodes.clear()
    outr = ntr.nodes.new("ShaderNodeOutputMaterial")
    bsdfr = ntr.nodes.new("ShaderNodeBsdfPrincipled")
    bsdfr.inputs["Base Color"].default_value = (*_hex_to_linear_rgb("#465063"), 1.0)
    bsdfr.inputs["Roughness"].default_value = 0.55
    ntr.links.new(bsdfr.outputs["BSDF"], outr.inputs["Surface"])

    created: list[Any] = []
    # Low-profile plinth inlay (-0.04..0.015m) + 4 thin footprint rim strips (0.015..0.045m, total height <= 0.045m)
    specs = (
        ("_Tmp_W2_Plinth_Pad", (-7.98, 7.98), (-7.48, 7.48), (-0.04, 0.015), mat_pad),
        ("_Tmp_W2_Cabin_Rim_N", (-4.45, 4.45), (2.15, 2.25), (0.015, 0.045), mat_rim),
        ("_Tmp_W2_Cabin_Rim_S", (-4.45, 4.45), (-3.25, -3.15), (0.015, 0.045), mat_rim),
        ("_Tmp_W2_Cabin_Rim_W", (-4.45, -4.35), (-3.15, 2.15), (0.015, 0.045), mat_rim),
        ("_Tmp_W2_Cabin_Rim_E", (4.35, 4.45), (-3.15, 2.15), (0.015, 0.045), mat_rim),
    )
    for name, (x0, x1), (y0, y1), (z0, z1), mat in specs:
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
        if hasattr(obj, "visible_shadow"):
            obj.visible_shadow = False
        scene.collection.objects.link(obj)
        created.append(obj)
    return created


def _render_three_overview_shots(
    scene: Any,
    groups: dict[str, Any],
    render_dir: Path,
    samples: int,
    width: int,
    height: int,
) -> list[Path]:
    import bpy

    _configure_cycles_cpu(scene, samples=samples, width=width, height=height)
    _set_world_kyoto_dusk(scene)
    _build_render_rig(scene)

    for grp_name, grp_obj in groups.items():
        hide = grp_name in ("Col_Japan_Floors", "Col_Japan_Blockers")
        grp_obj.hide_render = hide
        for child in grp_obj.children_recursive:
            child.hide_render = hide

    cam_col = bpy.data.collections.new("_Tmp_W2_Verify_Cameras")
    scene.collection.children.link(cam_col)

    camera_specs = (
        {
            "filename": "w2_01_overview_ne_pond.png",
            "cam_name": "Cam_W2_01_Overview_NE_Pond",
            "pos_three": (18.4, 11.4, 16.5),
            "target_three": (11.6, 0.4, 2.4),
            "fov_deg": 49.0,
        },
        {
            "filename": "w2_02_overview_sw_torii_bamboo.png",
            "cam_name": "Cam_W2_02_Overview_SW_Torii_Bamboo",
            "pos_three": (-19.8, 10.6, 16.8),
            "target_three": (-6.8, 0.6, 7.8),
            "fov_deg": 49.0,
        },
        {
            "filename": "w2_03_overview_nw_onsen_bell.png",
            "cam_name": "Cam_W2_03_Overview_NW_Onsen_Bell",
            "pos_three": (-13.0, 12.4, -22.8),
            "target_three": (-4.8, 0.5, -12.2),
            "fov_deg": 51.0,
        },
    )

    render_dir.mkdir(parents=True, exist_ok=True)
    rendered_paths: list[Path] = []
    proxies: list[Any] = []
    try:
        proxies = _create_temp_cabin_proxy(scene)
        for spec in camera_specs:
            cdata = bpy.data.cameras.new(spec["cam_name"])
            cdata.type = "PERSP"
            cdata.sensor_fit = "VERTICAL"
            cdata.lens_unit = "FOV"
            cdata.angle = math.radians(spec["fov_deg"])
            cdata.clip_start = 0.1
            cdata.clip_end = 180.0
            cobj = bpy.data.objects.new(spec["cam_name"], cdata)
            cobj.location = _three_to_blender(spec["pos_three"])
            _orient_object_toward(cobj, _three_to_blender(spec["target_three"]))
            cam_col.objects.link(cobj)
            scene.camera = cobj

            out_path = render_dir / spec["filename"]
            scene.render.filepath = str(out_path)
            t0 = time.perf_counter()
            print(f"[Render] Rendering {spec['filename']} ({width}x{height}, {samples} spp)...")
            bpy.ops.render.render(write_still=True)
            assert out_path.is_file() and out_path.stat().st_size > 0, f"Render missing: {out_path}"
            print(f"  -> Saved {out_path} ({out_path.stat().st_size / 1024:.1f} KB) in {time.perf_counter() - t0:.1f}s")
            rendered_paths.append(out_path)
    finally:
        for obj in proxies:
            mesh = obj.data
            bpy.data.objects.remove(obj, do_unlink=True)
            if mesh is not None and mesh.users == 0:
                bpy.data.meshes.remove(mesh)
        for mname in ("_Tmp_W2_Cabin_Proxy_Mat", "_Tmp_W2_Cabin_Rim_Mat"):
            tmp_mat = bpy.data.materials.get(mname)
            if tmp_mat is not None and tmp_mat.users == 0:
                bpy.data.materials.remove(tmp_mat)

    return rendered_paths


# ---------------------------------------------------------------------------
# Main Verification Entrypoint
# ---------------------------------------------------------------------------


def main() -> None:
    import bpy

    args = parse_args()
    blend_path = args.blend.resolve()
    layout_path = args.layout.resolve()
    assert blend_path.is_file(), f"Missing .blend: {blend_path}"
    assert layout_path.is_file(), f"Missing layout JSON: {layout_path}"

    blend_sha_before = _file_sha256(blend_path)
    blend_mtime_before = blend_path.stat().st_mtime_ns

    bpy.ops.wm.open_mainfile(filepath=str(blend_path))
    layout = json.loads(layout_path.read_text(encoding="utf-8"))

    groups: dict[str, Any] = {}
    for gname in (
        "Japan_Static",
        "Japan_Foliage",
        "Japan_Emissive",
        "Japan_Water",
        "Japan_Dynamic",
        "Col_Japan_Floors",
        "Col_Japan_Blockers",
    ):
        obj = bpy.data.objects.get(gname)
        if obj is not None:
            groups[gname] = obj

    # Snapshot existing visible scene objects BEFORE mounting Wave 2
    existing_bvhs: dict[str, tuple[Any, str]] = {}
    for obj in bpy.data.objects:
        if obj.type != "MESH" or obj.data is None:
            continue
        cur = obj
        top = obj.name
        while cur.parent is not None:
            cur = cur.parent
            top = cur.name
        if top in ("Col_Japan_Floors", "Col_Japan_Blockers", "Japan_Water"):
            continue
        if obj.name in _GROUND_SKIP_NAMES:
            continue
        bvh = _build_bvh_for_mesh_obj(obj)
        if bvh is not None:
            existing_bvhs[obj.name] = (bvh, top)

    mats = {m.name: m for m in bpy.data.materials}
    before_ptrs = {o.as_pointer() for o in bpy.data.objects}

    summary = build_all_wave2_details(layout, groups, mats, strict_cutout=True)

    assert summary["modules_loaded"] == 20, f"Expected 20 modules, got {summary['modules_loaded']}"
    assert not summary["cutout_violations"], f"Cutout violations: {summary['cutout_violations']}"
    assert not summary["outer_bounds_violations"], f"Outer bounds violations: {summary['outer_bounds_violations']}"

    # Verify per-module triangle budgets and per-mesh QA contracts
    wave2_bvhs: dict[str, list[tuple[str, Any]]] = {}
    all_wave2_objs = [
        o for o in bpy.data.objects if o.as_pointer() not in before_ptrs and o.type == "MESH" and o.data is not None
    ]
    obj_by_name = {o.name: o for o in all_wave2_objs}

    for mod_rep in summary["modules"]:
        stem = mod_rep["module"]
        tris = int(mod_rep["tris"])
        assert 350 <= tris <= 650, f"Module `{stem}` tris={tris} outside [350, 650]"
        mod_bvhs: list[tuple[str, Any]] = []
        for oname in mod_rep["objects"]:
            obj = obj_by_name[oname]
            expected_parent = "Japan_Emissive" if oname.startswith("Emissive_") else "Japan_Static"
            _assert_mesh_contracts(obj, expected_parent)
            bvh = _build_bvh_for_mesh_obj(obj)
            if bvh is not None:
                mod_bvhs.append((oname, bvh))
        wave2_bvhs[stem] = mod_bvhs

    # 1. Pairwise Wave 2 vs Wave 2 BVH collision check (190 pairs)
    pairwise_hits: list[str] = []
    stems = [m["module"] for m in summary["modules"]]
    for i in range(len(stems)):
        for j in range(i + 1, len(stems)):
            s1, s2 = stems[i], stems[j]
            for n1, b1 in wave2_bvhs[s1]:
                for n2, b2 in wave2_bvhs[s2]:
                    hits = b1.overlap(b2)
                    if hits:
                        pairwise_hits.append(f"{s1}/{n1} <-> {s2}/{n2} ({len(hits)} tri pairs)")
    assert not pairwise_hits, f"Pairwise Wave 2 BVH collisions detected: {pairwise_hits}"

    # 2. Cabin Cutout 3D Box BVH check
    cutout_bvh = _build_box_bvh_three(-8.05, 8.05, -2.0, 10.0, -7.55, 7.55)
    cutout_bvh_hits: list[str] = []
    for stem in stems:
        for oname, bvh in wave2_bvhs[stem]:
            hits = bvh.overlap(cutout_bvh)
            if hits:
                cutout_bvh_hits.append(f"{stem}/{oname} ({len(hits)} tri pairs)")
    assert not cutout_bvh_hits, f"Cabin Cutout BVH collisions detected: {cutout_bvh_hits}"

    # 3. Existing Kyoto landmarks / foliage BVH check
    allowed_contacts: list[str] = []
    unexpected_hits: list[str] = []
    for stem in stems:
        allowed_targets = _ALLOWED_ANCHOR_CONTACTS.get(stem, set())
        for oname, bvh in wave2_bvhs[stem]:
            for ename, (ebvh, top) in existing_bvhs.items():
                hits = bvh.overlap(ebvh)
                if not hits:
                    continue
                desc = f"{stem}/{oname} <-> {ename} [{top}] ({len(hits)} tri pairs)"
                if ename in allowed_targets:
                    allowed_contacts.append(desc)
                else:
                    unexpected_hits.append(desc)
    assert not unexpected_hits, f"Unexpected Wave 2 vs Scene BVH collisions: {unexpected_hits}"

    print("\n[VerifyWave2] BVH Collision Audit:")
    print(f"  - Pairwise Wave 2 (190 module pairs): 0 collisions PASS")
    print(f"  - Cabin Cutout X[-8.05..8.05] x Z[-7.55..7.55]: 0 collisions PASS")
    print(f"  - Outer Estate X[-17.4..17.4] x Z[-16.4..16.4]: 0 violations PASS")
    print(f"  - Existing Scene unexpected collisions: 0 PASS")
    if allowed_contacts:
        print(f"  - Intentional physical mount/root-collar contacts ({len(allowed_contacts)}):")
        for c in allowed_contacts:
            print(f"      * {c}")

    if args.render_dir is not None:
        rendered = _render_three_overview_shots(
            bpy.context.scene,
            groups,
            args.render_dir.resolve(),
            samples=args.samples,
            width=args.width,
            height=args.height,
        )
        assert len(rendered) == 3

    # Verify japan_sanctuary.blend was strictly read-only
    assert _file_sha256(blend_path) == blend_sha_before, "CRITICAL: japan_sanctuary.blend sha256 changed!"
    assert blend_path.stat().st_mtime_ns == blend_mtime_before, "CRITICAL: japan_sanctuary.blend mtime changed!"

    print(
        f"\n[VerifyWave2] ALL PASS | modules=20/20 | meshes={summary['total_meshes']} "
        f"({summary['static_meshes']} static, {summary['emissive_meshes']} emissive) | "
        f"total_tris={summary['total_tris']} | blend_ro=VERIFIED"
    )


if __name__ == "__main__":
    main()
