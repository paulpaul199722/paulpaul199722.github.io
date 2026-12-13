#!/usr/bin/env python3
"""Wave 2 Micro-Detail Builder: `cd_28_deck_planters` (Weather Station & Deck Planters).

Upgrades the outdoor Nordic meteorological totem (`Prop_Weather_Station`) and frames
both outer ends of the cantilevered ground timber deck (`deckFront` / `deckEast`,
`Y = 0.240m`) with architectural blackened-steel planters, strictly preserving
`Prop_Weather_Station` pivot and spinning `Prop_Weather_Anemometer`:

1. `CD_28_Weather_Instruments` (parented to `groups["Cabin_Static"]`):
   - Side-arm tipping-bucket cylindrical rain gauge collector clamped cleanly onto
     the static lower mast (`Y = 0.625m`, pointing SSE at `-82 deg` Blender, well below
     the `Y = 0.760m` datum ring, existing NE funnel, and `Prop_Weather_Anemometer`),
     with dark stepped drainage base, brushed-steel barrel, flared brushed-brass
     collector rim, and recessed dark funnel throat.
   - Miniature pyranometer & tilted photovoltaic solar panel bracket clamped cleanly
     onto the lower mast (`Y = 0.845m`, pointing ESE/SE, strictly below the NE strut
     at `Y = 0.925m`), featuring a porcelain-white solar radiation shield collar,
     faceted optical dome, machined steel bezel, and angled photovoltaic plate.

2. `CD_28_Deck_Planters` (parented to `groups["Cabin_Static"]`):
   - Two sleek folded blackened-steel trough planters with recessed shadow-gap bases
     and inward-folded coping lips grounded flush at `Y = 0.240m`:
     * West deck edge beside weather station: `X[-4.72..-4.36], Z[2.62..4.16]`
     * East deck outer rim (`deckEast`): `X[5.16..5.52], Z[-2.18..-0.64]`
     Strictly clear of `frontStoneSteps`, `Door_Front_Entry`, `Door_Patio_Sliding`,
     `Deck_Round_Stone_Table`, `Deck_Lounge_Chair_*`, `Prop_String_Lights` posts,
     and below the `Win_East_Study_Picture` (`Y = 0.95m`) sill.
   - Dark potting soil beds dressed with water-worn river pebble mulch and sculpted
     low-poly evergreen dwarf pine & arching rosemary needle tufts.

Public entrypoint:
    build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict

Coordinate convention:
    Three.js `(x, y, z)` [+Y up, +Z front] -> Blender `(x, -z, y)` [+Z up, -Y front].
"""

from __future__ import annotations

import json
import math
import os
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

MODULE_NAME = "cd_28_deck_planters"
TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

# Material specifications: (canonical_name, lookup_aliases, srgb_rgb, metallic, roughness)
_MATERIAL_SPECS: dict[str, tuple[str, tuple[str, ...], tuple[float, float, float], float, float]] = {
    "anodized_dark": (
        "Mat_Anodized_Dark",
        ("anodized_dark", "steel_black", "Mat_Int_Steel_Blackened"),
        (0.088, 0.092, 0.105),
        0.88,
        0.28,
    ),
    "brushed_steel": (
        "Mat_Brushed_Steel",
        ("brushed_steel", "steel_brushed", "Mat_Int_Steel_Brushed"),
        (0.760, 0.785, 0.815),
        0.90,
        0.24,
    ),
    "brushed_brass": (
        "Mat_Brushed_Brass",
        ("brushed_brass", "brass", "Mat_Int_Brass_Brushed"),
        (0.788, 0.608, 0.337),
        0.92,
        0.24,
    ),
    "porcelain_white": (
        "Mat_Int_Porcelain_White",
        ("porcelain_white",),
        (0.914, 0.898, 0.871),
        0.00,
        0.16,
    ),
    "soil_dark": (
        "Mat_Int_Soil_Dark",
        ("soil", "soil_dark", "Mat_Soil_Dark", "planter_soil", "Mat_Planter_Soil"),
        (0.141, 0.106, 0.075),
        0.00,
        0.95,
    ),
    "stone_pebble": (
        "Mat_Int_Stoneware_Clay",
        ("stoneware_clay", "Mat_Int_Stoneware_Clay", "Mat_Basalt_Stone", "yard_rock", "rock"),
        (0.561, 0.478, 0.396),
        0.00,
        0.78,
    ),
    "botanical_green": (
        "Mat_Int_Botanical_Green",
        ("botanical", "botanical_green"),
        (0.141, 0.243, 0.165),
        0.00,
        0.54,
    ),
    "foliage_indoor": (
        "Mat_Int_Foliage_Indoor",
        ("foliage_indoor",),
        (0.161, 0.267, 0.169),
        0.00,
        0.34,
    ),
}


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Helpers
# ---------------------------------------------------------------------------


def t2b(pt: Sequence[float]) -> Vector:
    """Convert Three.js `(x, y, z)` [+Y up, +Z front] to Blender `(x, -z, y)`."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def b2t(vec: Sequence[float] | Vector) -> tuple[float, float, float]:
    """Convert Blender `(x, y, z)` back to Three.js `(x, z, -y)`."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _srgb_tuple_to_linear_rgba(rgb: Sequence[float]) -> tuple[float, float, float, float]:
    return (
        _srgb_to_linear(rgb[0]),
        _srgb_to_linear(rgb[1]),
        _srgb_to_linear(rgb[2]),
        1.0,
    )


def _make_standalone_material(
    name: str,
    srgb: tuple[float, float, float],
    metallic: float,
    roughness: float,
) -> bpy.types.Material:
    """Create a strict lightweight Principled BSDF fallback (Coat=0, Sheen=0, SpecIOR=0.5)."""
    mat = bpy.data.materials.new(name=name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        nt.nodes.clear()
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    else:
        for node in list(nt.nodes):
            if node.type not in ("BSDF_PRINCIPLED", "OUTPUT_MATERIAL"):
                nt.nodes.remove(node)

    def _set(inp_name: str, value: Any) -> None:
        sock = bsdf.inputs.get(inp_name)
        if sock is not None:
            sock.default_value = value

    _set("Base Color", _srgb_tuple_to_linear_rgba(srgb))
    _set("Metallic", float(metallic))
    _set("Roughness", float(roughness))
    _set("Coat Weight", 0.0)
    _set("Sheen Weight", 0.0)
    _set("Specular IOR Level", 0.5)
    return mat


def _resolve_materials(materials: dict[str, bpy.types.Material] | None) -> dict[str, bpy.types.Material]:
    """Reuse existing lightweight scene materials first, falling back to compliant Principled BSDF."""
    resolved: dict[str, bpy.types.Material] = {}
    mat_dict = materials if isinstance(materials, dict) else {}
    for key, (canon_name, aliases, srgb, metallic, roughness) in _MATERIAL_SPECS.items():
        found = mat_dict.get(canon_name)
        if not isinstance(found, bpy.types.Material):
            for alias in aliases:
                cand = mat_dict.get(alias)
                if isinstance(cand, bpy.types.Material):
                    found = cand
                    break
        if not isinstance(found, bpy.types.Material):
            found = bpy.data.materials.get(canon_name)
        if not isinstance(found, bpy.types.Material):
            for alias in aliases:
                if alias.startswith("Mat_"):
                    cand = bpy.data.materials.get(alias)
                    if isinstance(cand, bpy.types.Material):
                        found = cand
                        break
        if not isinstance(found, bpy.types.Material):
            found = _make_standalone_material(canon_name, srgb, metallic, roughness)
        resolved[key] = found
    return resolved


# ---------------------------------------------------------------------------
# Watertight BMesh Geometry Helpers & Metric UV Assignment
# ---------------------------------------------------------------------------


def _apply_metric_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Assign world-metric tri-planar box-projected UVs into `UVMap`."""
    uv_layer = mesh.uv_layers.get("UVMap") or mesh.uv_layers.new(name="UVMap")
    uv_data = uv_layer.data
    verts = mesh.vertices
    for poly in mesh.polygons:
        n = poly.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop_idx in poly.loop_indices:
            co = verts[mesh.loops[loop_idx].vertex_index].co
            if az >= ax and az >= ay:
                uv_data[loop_idx].uv = (co.x * scale, co.y * scale)
            elif ay >= ax:
                uv_data[loop_idx].uv = (co.x * scale, co.z * scale)
            else:
                uv_data[loop_idx].uv = (co.y * scale, co.z * scale)


def _finalize_mesh_object(
    bm: bmesh.types.BMesh,
    name: str,
    mats: list[bpy.types.Material],
    parent: bpy.types.Object,
    uv_scale: float = 1.0,
) -> tuple[bpy.types.Object, int]:
    """Recalculate outward normals, assign `UVMap`, link under `parent`, and count triangles."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in mats:
        mesh.materials.append(mat)

    mesh.update()
    _apply_metric_box_uv(mesh, scale=uv_scale)
    mesh.update()

    tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)

    obj = bpy.data.objects.new(name, mesh)
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    return obj, tris


def _bm_add_box(
    bm: bmesh.types.BMesh,
    center_bl: Vector | tuple[float, float, float],
    size_xyz: tuple[float, float, float],
    *,
    rot_mat: Matrix | None = None,
    mat_idx: int = 0,
) -> None:
    """Add a closed watertight box (12 tris) centered at `center_bl`."""
    xf = Matrix.Translation(Vector(center_bl))
    if rot_mat is not None:
        xf = xf @ rot_mat.to_4x4()
    xf = xf @ Matrix.Diagonal((float(size_xyz[0]), float(size_xyz[1]), float(size_xyz[2]), 1.0))
    ret = bmesh.ops.create_cube(bm, size=1.0, matrix=xf)
    vset = set(ret["verts"])
    for f in bm.faces:
        if all(v in vset for v in f.verts):
            f.material_index = mat_idx
            f.smooth = False


def _bm_add_cylinder_z(
    bm: bmesh.types.BMesh,
    r_bot: float,
    r_top: float,
    height: float,
    center_bl: Vector | tuple[float, float, float],
    *,
    segments: int = 8,
    mat_idx: int = 0,
    smooth_sides: bool = True,
) -> None:
    """Add a closed watertight frustum/cylinder along local +Z."""
    hz = height * 0.5
    c = Vector(center_bl)
    bot_v: list[bmesh.types.BMVert] = []
    top_v: list[bmesh.types.BMVert] = []
    for i in range(segments):
        ang = (2.0 * math.pi * i) / segments
        ca, sa = math.cos(ang), math.sin(ang)
        bot_v.append(bm.verts.new((c.x + ca * r_bot, c.y + sa * r_bot, c.z - hz)))
        top_v.append(bm.verts.new((c.x + ca * r_top, c.y + sa * r_top, c.z + hz)))

    for i in range(segments):
        j = (i + 1) % segments
        f = bm.faces.new((bot_v[i], bot_v[j], top_v[j], top_v[i]))
        f.material_index = mat_idx
        f.smooth = smooth_sides

    fb = bm.faces.new(list(reversed(bot_v)))
    fb.material_index = mat_idx
    fb.smooth = False
    ft = bm.faces.new(top_v)
    ft.material_index = mat_idx
    ft.smooth = False


def _bm_add_lathe_z(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    center_bl: Vector | tuple[float, float, float],
    *,
    segments: int = 8,
    band_mats: Sequence[int] | None = None,
    bottom_mat: int = 0,
    top_mat: int = 0,
    smooth_sides: bool = True,
) -> None:
    """Revolve a multi-material `(radius, local_z)` profile around local +Z with end caps."""
    c = Vector(center_bl)
    rings: list[list[bmesh.types.BMVert]] = []
    for r, lz in profile_rz:
        ring: list[bmesh.types.BMVert] = []
        for i in range(segments):
            ang = (2.0 * math.pi * i) / segments
            ring.append(bm.verts.new((c.x + math.cos(ang) * r, c.y + math.sin(ang) * r, c.z + lz)))
        rings.append(ring)

    for bi in range(len(rings) - 1):
        r0, r1 = rings[bi], rings[bi + 1]
        m_idx = band_mats[bi] if band_mats is not None else bottom_mat
        for i in range(segments):
            j = (i + 1) % segments
            f = bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            f.material_index = m_idx
            f.smooth = smooth_sides

    fb = bm.faces.new(list(reversed(rings[0])))
    fb.material_index = bottom_mat
    fb.smooth = False
    ft = bm.faces.new(rings[-1])
    ft.material_index = top_mat
    ft.smooth = False


def _bm_add_dome_sensor(
    bm: bmesh.types.BMesh,
    r_base: float,
    height: float,
    center_bl: Vector | tuple[float, float, float],
    *,
    segments: int = 6,
    mat_idx: int = 0,
) -> None:
    """Create a watertight 6-sided stepped optical pyranometer dome (22 tris at segments=6)."""
    c = Vector(center_bl)
    r_mid = r_base * 0.72
    z_mid = height * 0.58
    ring0: list[bmesh.types.BMVert] = []
    ring1: list[bmesh.types.BMVert] = []
    for i in range(segments):
        ang = (2.0 * math.pi * i) / segments
        ca, sa = math.cos(ang), math.sin(ang)
        ring0.append(bm.verts.new((c.x + ca * r_base, c.y + sa * r_base, c.z)))
        ring1.append(bm.verts.new((c.x + ca * r_mid, c.y + sa * r_mid, c.z + z_mid)))
    v_apex = bm.verts.new((c.x, c.y, c.z + height))

    for i in range(segments):
        j = (i + 1) % segments
        f_side = bm.faces.new((ring0[i], ring0[j], ring1[j], ring1[i]))
        f_side.material_index = mat_idx
        f_side.smooth = True
        f_tip = bm.faces.new((ring1[i], ring1[j], v_apex))
        f_tip.material_index = mat_idx
        f_tip.smooth = True

    fb = bm.faces.new(list(reversed(ring0)))
    fb.material_index = mat_idx
    fb.smooth = False


def _bm_add_folded_trough(
    bm: bmesh.types.BMesh,
    center_xy_bl: tuple[float, float],
    size_xy: tuple[float, float],
    z_bot: float,
    z_top: float,
    *,
    wall_t: float = 0.014,
    flange_w: float = 0.026,
    flange_drop: float = 0.026,
    mat_idx: int = 0,
) -> None:
    """Sweep a closed 6-point folded steel channel loop around 4 mitered corners (48 tris)."""
    cx, cy = center_xy_bl
    hx, hy = size_xy[0] * 0.5, size_xy[1] * 0.5

    # Cross-section in (inward_offset, world_z) ordered clockwise so normals point outward.
    section = (
        (0.0, z_bot),
        (0.0, z_top),
        (flange_w, z_top),
        (flange_w, z_top - flange_drop),
        (wall_t, z_top - flange_drop),
        (wall_t, z_bot),
    )

    corner_signs = ((-1.0, -1.0), (+1.0, -1.0), (+1.0, +1.0), (-1.0, +1.0))
    loops: list[list[bmesh.types.BMVert]] = []
    for sx, sy in corner_signs:
        ring: list[bmesh.types.BMVert] = []
        for d_in, zz in section:
            px = cx + sx * (hx - d_in)
            py = cy + sy * (hy - d_in)
            ring.append(bm.verts.new((px, py, zz)))
        loops.append(ring)

    n_prof = len(section)
    for ci in range(4):
        cj = (ci + 1) % 4
        r0, r1 = loops[ci], loops[cj]
        for pi in range(n_prof):
            pj = (pi + 1) % n_prof
            f = bm.faces.new((r0[pi], r1[pi], r1[pj], r0[pj]))
            f.material_index = mat_idx
            f.smooth = False


def _bm_add_river_pebble(
    bm: bmesh.types.BMesh,
    center_bl: Vector,
    radii: tuple[float, float, float],
    rot_xyz: tuple[float, float, float],
    *,
    mat_idx: int = 0,
) -> None:
    """Add a watertight 8-triangle smooth-shaded water-worn river pebble."""
    rx, ry, rz = radii
    local_pts = (
        Vector((+rx * 1.08, 0.0, 0.0)),
        Vector((0.0, +ry * 0.96, 0.0)),
        Vector((-rx * 0.94, 0.0, 0.0)),
        Vector((0.0, -ry * 1.04, 0.0)),
        Vector((0.0, 0.0, +rz * 0.90)),
        Vector((0.0, 0.0, -rz * 0.72)),
    )
    rot_m = Euler(rot_xyz, "XYZ").to_matrix()
    verts = [bm.verts.new(center_bl + rot_m @ p) for p in local_pts]
    v_top, v_bot = verts[4], verts[5]
    for i in range(4):
        j = (i + 1) % 4
        ft = bm.faces.new((verts[i], verts[j], v_top))
        ft.material_index = mat_idx
        ft.smooth = True
        fb = bm.faces.new((verts[j], verts[i], v_bot))
        fb.material_index = mat_idx
        fb.smooth = True


def _bm_add_dwarf_pine_tuft(
    bm: bmesh.types.BMesh,
    center_bl: Vector,
    radius_xy: float,
    height: float,
    yaw_rad: float,
    phase: float,
    *,
    mat_idx: int = 0,
) -> None:
    """Sculpt a watertight 5-sided broad-crowned dwarf-pine shrub cushion (18 tris)."""
    n_sides = 5
    base_ring: list[bmesh.types.BMVert] = []
    shoulder_ring: list[bmesh.types.BMVert] = []
    tilt_x = 0.14 * math.cos(yaw_rad + phase)
    tilt_y = 0.14 * math.sin(yaw_rad + phase)
    for i in range(n_sides):
        ang = yaw_rad + (2.0 * math.pi * i) / n_sides
        lobe_base = 0.52 + 0.09 * math.sin(i * 2.1 + phase)
        lobe_sh = 0.94 + 0.14 * math.cos(i * 1.9 + phase * 1.3)
        ca, sa = math.cos(ang), math.sin(ang)
        z_sh = height * (0.72 + 0.08 * math.sin(i * 2.3 + phase)) + (ca * tilt_x + sa * tilt_y) * radius_xy
        base_ring.append(
            bm.verts.new((center_bl.x + ca * radius_xy * lobe_base, center_bl.y + sa * radius_xy * lobe_base, center_bl.z))
        )
        shoulder_ring.append(
            bm.verts.new((center_bl.x + ca * radius_xy * lobe_sh, center_bl.y + sa * radius_xy * lobe_sh, center_bl.z + z_sh))
        )

    dome_off = Vector((math.cos(yaw_rad + phase) * radius_xy * 0.10, math.sin(yaw_rad + phase) * radius_xy * 0.10, height))
    v_dome = bm.verts.new(center_bl + dome_off)

    fb = bm.faces.new(list(reversed(base_ring)))
    fb.material_index = mat_idx
    fb.smooth = False
    for i in range(n_sides):
        j = (i + 1) % n_sides
        f_lo = bm.faces.new((base_ring[i], base_ring[j], shoulder_ring[j], shoulder_ring[i]))
        f_lo.material_index = mat_idx
        f_lo.smooth = True
        f_top = bm.faces.new((shoulder_ring[i], shoulder_ring[j], v_dome))
        f_top.material_index = mat_idx
        f_top.smooth = True


def _bm_add_rosemary_frond(
    bm: bmesh.types.BMesh,
    base_bl: Vector,
    dir_xy: tuple[float, float],
    reach: float,
    peak_h: float,
    half_w: float,
    *,
    mat_idx: int = 0,
) -> None:
    """Sculpt a watertight arching 3-sided rosemary/needle evergreen shoot (10 tris)."""
    d = Vector((dir_xy[0], dir_xy[1], 0.0))
    if d.length < 1e-6:
        d = Vector((1.0, 0.0, 0.0))
    d.normalize()
    side = Vector((-d.y, d.x, 0.0))
    up = Vector((0.0, 0.0, 1.0))

    r0 = 0.011
    c0 = base_bl
    c1 = base_bl + d * (reach * 0.46) + up * (peak_h * 0.78)
    c_tip = base_bl + d * reach + up * (peak_h * 0.90)

    ring0 = [
        bm.verts.new(c0 - side * r0),
        bm.verts.new(c0 + d * (r0 * 0.65) + up * r0),
        bm.verts.new(c0 + side * r0),
    ]
    ring1 = [
        bm.verts.new(c1 - side * half_w - up * (half_w * 0.35)),
        bm.verts.new(c1 + up * (half_w * 0.55)),
        bm.verts.new(c1 + side * half_w - up * (half_w * 0.35)),
    ]
    v_tip = bm.verts.new(c_tip)

    fb = bm.faces.new((ring0[0], ring0[2], ring0[1]))
    fb.material_index = mat_idx
    fb.smooth = False
    for i in range(3):
        j = (i + 1) % 3
        fs = bm.faces.new((ring0[i], ring0[j], ring1[j], ring1[i]))
        fs.material_index = mat_idx
        fs.smooth = False
        ft = bm.faces.new((ring1[i], ring1[j], v_tip))
        ft.material_index = mat_idx
        ft.smooth = False


# ---------------------------------------------------------------------------
# Sub-Assembly Builders
# ---------------------------------------------------------------------------


def _get_weather_station_pivot(layout: dict[str, Any]) -> tuple[float, float, float]:
    for prop in layout.get("props", []):
        if prop.get("nodeName") == "Prop_Weather_Station":
            anim = prop.get("animation") or {}
            piv = anim.get("pivot") or prop.get("position")
            if piv and len(piv) == 3:
                return (float(piv[0]), float(piv[1]), float(piv[2]))
    return (-4.55, 1.52, 4.55)


def _build_weather_instruments(
    layout: dict[str, Any],
    parent: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, int]:
    """Build static lower-mast tipping-bucket rain gauge & pyranometer/solar bracket."""
    piv_t = _get_weather_station_pivot(layout)
    deck_top_y = float(layout["architecture"]["floors"]["deckFront"]["topY"])
    mast_y0 = deck_top_y + 0.176          # 0.416m (above basalt plinth collar)
    mast_y1 = piv_t[1] - 0.024            # 1.496m (below Prop_Weather_Anemometer)
    mast_span = max(0.1, mast_y1 - mast_y0)

    def _mast_r(y_t: float) -> float:
        t = max(0.0, min(1.0, (y_t - mast_y0) / mast_span))
        return 0.033 + (0.021 - 0.033) * t

    piv_bl = t2b(piv_t)
    bm = bmesh.new()
    # 0=anodized_dark, 1=brushed_steel, 2=brushed_brass, 3=porcelain_white
    mesh_mats = [
        mats["anodized_dark"],
        mats["brushed_steel"],
        mats["brushed_brass"],
        mats["porcelain_white"],
    ]

    # --- A. Side-Arm Tipping-Bucket Cylindrical Rain Gauge Collector (Y = 0.625m, SSE -82 deg Blender) ---
    rg_y = deck_top_y + 0.385  # 0.625m (strictly below Y=0.760m brass datum ring)
    rg_ang = math.radians(-82.0)
    rg_dir = Vector((math.cos(rg_ang), math.sin(rg_ang), 0.0))
    rg_rot = Matrix.Rotation(rg_ang, 3, "Z")

    collar_r = _mast_r(rg_y) + 0.0055
    _bm_add_cylinder_z(
        bm,
        collar_r,
        collar_r,
        0.028,
        (piv_bl.x, piv_bl.y, rg_y),
        segments=8,
        mat_idx=0,
        smooth_sides=True,
    )

    # Through-clamp horizontal arm + diagonal lower gusset strut
    arm_p0 = rg_dir * (-0.044)
    arm_p1 = rg_dir * 0.132
    arm_mid = 0.5 * (arm_p0 + arm_p1)
    _bm_add_box(
        bm,
        (piv_bl.x + arm_mid.x, piv_bl.y + arm_mid.y, rg_y),
        ((arm_p1 - arm_p0).length, 0.014, 0.014),
        rot_mat=rg_rot,
        mat_idx=0,
    )

    brace_a = Vector((piv_bl.x + rg_dir.x * 0.024, piv_bl.y + rg_dir.y * 0.024, rg_y - 0.062))
    brace_b = Vector((piv_bl.x + rg_dir.x * 0.118, piv_bl.y + rg_dir.y * 0.118, rg_y - 0.004))
    brace_vec = brace_b - brace_a
    brace_pitch = -math.atan2(brace_vec.z, math.hypot(brace_vec.x, brace_vec.y))
    brace_rot = rg_rot @ Matrix.Rotation(brace_pitch, 3, "Y")
    _bm_add_box(
        bm,
        0.5 * (brace_a + brace_b),
        (brace_vec.length, 0.010, 0.010),
        rot_mat=brace_rot,
        mat_idx=0,
    )

    # Tipping-bucket cylindrical barrel (`Y: 0.609..0.773m`, r_max=0.0385m)
    rg_c = Vector((piv_bl.x + rg_dir.x * 0.132, piv_bl.y + rg_dir.y * 0.132, rg_y))
    rg_profile = (
        (0.0360, -0.016),
        (0.0350, +0.012),
        (0.0350, +0.132),
        (0.0385, +0.148),
        (0.0060, +0.126),
    )
    _bm_add_lathe_z(
        bm,
        rg_profile,
        rg_c,
        segments=8,
        band_mats=(0, 1, 2, 0),
        bottom_mat=0,
        top_mat=0,
        smooth_sides=True,
    )

    # --- B. Miniature Pyranometer & Tilted Solar Panel Bracket (Y = 0.845m, ESE -18 deg Blender) ---
    sol_y = deck_top_y + 0.605  # 0.845m (strictly above Y=0.760m ring & below Y=0.925m NE strut)
    sol_ang = math.radians(-18.0)
    sol_dir = Vector((math.cos(sol_ang), math.sin(sol_ang), 0.0))
    sol_rot = Matrix.Rotation(sol_ang, 3, "Z")

    sol_collar_r = _mast_r(sol_y) + 0.0055
    _bm_add_cylinder_z(
        bm,
        sol_collar_r,
        sol_collar_r,
        0.026,
        (piv_bl.x, piv_bl.y, sol_y),
        segments=8,
        mat_idx=0,
        smooth_sides=True,
    )

    # Cantilever brushed-steel sensor arm
    s_arm_p0 = sol_dir * 0.022
    s_arm_p1 = sol_dir * 0.132
    s_arm_mid = 0.5 * (s_arm_p0 + s_arm_p1)
    _bm_add_box(
        bm,
        (piv_bl.x + s_arm_mid.x, piv_bl.y + s_arm_mid.y, sol_y),
        ((s_arm_p1 - s_arm_p0).length, 0.011, 0.011),
        rot_mat=sol_rot,
        mat_idx=1,
    )

    # Miniature Pyranometer (porcelain-white radiation shield + 6-sided optical dome)
    pyr_c = Vector((piv_bl.x + sol_dir.x * 0.130, piv_bl.y + sol_dir.y * 0.130, sol_y + 0.010))
    _bm_add_cylinder_z(bm, 0.026, 0.024, 0.010, pyr_c, segments=8, mat_idx=3, smooth_sides=True)
    _bm_add_dome_sensor(
        bm,
        0.011,
        0.017,
        (pyr_c.x, pyr_c.y, pyr_c.z + 0.004),
        segments=6,
        mat_idx=1,
    )

    # Tilted Miniature Solar Panel Bracket (`dist = 0.088m`, tilted 38 deg facing SE/Sun)
    drop_a = Vector((piv_bl.x + sol_dir.x * 0.078, piv_bl.y + sol_dir.y * 0.078, sol_y - 0.002))
    drop_b = Vector((piv_bl.x + sol_dir.x * 0.094, piv_bl.y + sol_dir.y * 0.094, sol_y - 0.046))
    drop_vec = drop_b - drop_a
    drop_pitch = -math.atan2(drop_vec.z, math.hypot(drop_vec.x, drop_vec.y))
    _bm_add_box(
        bm,
        0.5 * (drop_a + drop_b),
        (drop_vec.length, 0.009, 0.009),
        rot_mat=sol_rot @ Matrix.Rotation(drop_pitch, 3, "Y"),
        mat_idx=0,
    )

    pan_ang = math.radians(-35.0)
    pan_tilt = math.radians(38.0)  # panel normal pitched 38 deg from vertical (52 deg solar elevation)
    pan_rot = Matrix.Rotation(pan_ang, 3, "Z") @ Matrix.Rotation(pan_tilt, 3, "Y")
    pan_normal = pan_rot @ Vector((0.0, 0.0, 1.0))
    pan_center = Vector((piv_bl.x + sol_dir.x * 0.095, piv_bl.y + sol_dir.y * 0.095, sol_y - 0.046))

    # Brushed-steel aluminum frame bezel + dark photovoltaic cell plate on front face
    _bm_add_box(bm, pan_center, (0.068, 0.090, 0.008), rot_mat=pan_rot, mat_idx=1)
    _bm_add_box(
        bm,
        pan_center + pan_normal * 0.0035,
        (0.058, 0.080, 0.004),
        rot_mat=pan_rot,
        mat_idx=0,
    )

    return _finalize_mesh_object(bm, "CD_28_Weather_Instruments", mesh_mats, parent, uv_scale=1.5)


def _populate_trough_planter(
    bm: bmesh.types.BMesh,
    center_t: tuple[float, float, float],
    size_xz: tuple[float, float],
    height: float,
    *,
    variant: int,
) -> None:
    """Append one folded blackened-steel trough planter, soil bed, pebbles & evergreens.

    Material slot order on `bm`:
      0: anodized_dark, 1: soil_dark, 2: stone_pebble, 3: botanical_green, 4: foliage_indoor
    """
    c_bl = t2b(center_t)
    z_deck = c_bl.z
    plinth_h = 0.018
    z_wall_bot = z_deck + 0.016
    z_top = z_deck + height
    soil_top = z_deck + height - 0.036
    sx, sy = size_xz

    # 1. Recessed shadow-gap steel plinth grounded flush at Y=0.240m (12 tris)
    _bm_add_box(
        bm,
        (c_bl.x, c_bl.y, z_deck + plinth_h * 0.5),
        (sx - 0.040, sy - 0.040, plinth_h),
        mat_idx=0,
    )

    # 2. Sleek folded blackened-steel trough body w/ 2.6cm inward coping flange (48 tris)
    _bm_add_folded_trough(
        bm,
        (c_bl.x, c_bl.y),
        (sx, sy),
        z_wall_bot,
        z_top,
        wall_t=0.014,
        flange_w=0.026,
        flange_drop=0.026,
        mat_idx=0,
    )

    # 3. Dark potting soil bed filling trough cleanly without gaps (12 tris)
    soil_h = soil_top - (z_wall_bot + 0.002)
    _bm_add_box(
        bm,
        (c_bl.x, c_bl.y, (z_wall_bot + 0.002) + soil_h * 0.5),
        (sx - 0.026, sy - 0.026, soil_h),
        mat_idx=1,
    )

    # 4. Water-worn river pebble mulch half-embedded into soil bed (3 * 8 = 24 tris)
    pebble_specs = (
        (-0.048, -0.58, (0.044, 0.032, 0.017), 0.35, 0.08),
        (+0.056, +0.11, (0.046, 0.034, 0.018), 1.05, 0.05),
        (-0.044, +0.58, (0.040, 0.029, 0.016), -1.25, -0.07),
    )
    flip = 1.0 if variant == 0 else -1.0
    for ox, oy, radii, yaw, tilt in pebble_specs:
        _bm_add_river_pebble(
            bm,
            Vector((c_bl.x + ox * flip, c_bl.y + oy, soil_top - 0.003)),
            radii,
            (tilt, -tilt * 0.6, yaw * flip),
            mat_idx=2,
        )

    # 5. Three staggered broad-crowned dwarf-pine foliage cushions spanning trough (3 * 18 = 54 tris)
    pine_base_z = soil_top - 0.008
    if variant == 0:
        pine_specs = (
            (-0.014 * flip, -0.22, 0.136, 0.135, 0.25, 0.40, 3),
            (+0.016 * flip, -0.04, 0.120, 0.172, 1.35, 1.70, 4),
            (-0.012 * flip, +0.32, 0.130, 0.125, 2.20, 0.90, 3),
        )
    else:
        pine_specs = (
            (+0.014 * flip, +0.22, 0.136, 0.138, 0.85, 1.15, 3),
            (-0.016 * flip, +0.04, 0.120, 0.170, 2.05, 2.30, 4),
            (+0.012 * flip, -0.32, 0.130, 0.128, 0.15, 1.45, 3),
        )
    for ox, oy, rad, ph, yaw, phase, m_idx in pine_specs:
        _bm_add_dwarf_pine_tuft(
            bm,
            Vector((c_bl.x + ox, c_bl.y + oy, pine_base_z)),
            rad,
            ph,
            yaw,
            phase,
            mat_idx=m_idx,
        )

    # 6. Paired arching rosemary / Carex evergreen shoots nestled cleanly beside pine mounds (4 * 10 = 40 tris)
    frond_specs = (
        (-0.018 * flip, -0.39, (-0.36 * flip, -0.93), 0.155, 0.130, 0.030, 4),
        (+0.022 * flip, -0.36, (+0.42 * flip, -0.90), 0.138, 0.160, 0.026, 3),
        (+0.018 * flip, +0.40, (+0.34 * flip, +0.94), 0.155, 0.135, 0.030, 4),
        (-0.022 * flip, +0.37, (-0.40 * flip, +0.91), 0.138, 0.158, 0.026, 3),
    )
    for ox, oy, dxy, reach, peak_h, hw, m_idx in frond_specs:
        _bm_add_rosemary_frond(
            bm,
            Vector((c_bl.x + ox, c_bl.y + oy, pine_base_z)),
            dxy,
            reach,
            peak_h,
            hw,
            mat_idx=m_idx,
        )


def _build_deck_planters(
    layout: dict[str, Any],
    parent: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, int]:
    """Build 2 folded blackened-steel trough planters grounded on `deckFront`/`deckEast` `Y=0.24m`."""
    floors = layout["architecture"]["floors"]
    df_box = floors["deckFront"]["box"]
    de_box = floors["deckEast"]["box"]
    df_y = float(floors["deckFront"]["topY"])
    de_y = float(floors["deckEast"]["topY"])

    # West deck outer edge beside weather station (`X[-4.72..-4.36], Z[2.62..4.16]`, inset cleanly inside fascia)
    west_center_x = float(df_box["min"][0]) + 0.26  # -4.80 + 0.26 = -4.54
    west_center_z = 3.39

    # East deck outer rim (`X[5.16..5.52], Z[-2.18..-0.64]`, inset cleanly inside fascia, clear of Post 4 & chairs)
    east_center_x = float(de_box["max"][0]) - 0.26  # 5.60 - 0.26 = 5.34
    east_center_z = -1.41

    bm = bmesh.new()
    mesh_mats = [
        mats["anodized_dark"],
        mats["soil_dark"],
        mats["stone_pebble"],
        mats["botanical_green"],
        mats["foliage_indoor"],
    ]

    _populate_trough_planter(
        bm,
        (west_center_x, df_y, west_center_z),
        size_xz=(0.36, 1.54),
        height=0.28,
        variant=0,
    )
    _populate_trough_planter(
        bm,
        (east_center_x, de_y, east_center_z),
        size_xz=(0.36, 1.54),
        height=0.28,
        variant=1,
    )

    return _finalize_mesh_object(bm, "CD_28_Deck_Planters", mesh_mats, parent, uv_scale=1.0)


# ---------------------------------------------------------------------------
# Public Entrypoint (Shared Contract)
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    materials: dict[str, bpy.types.Material] | None = None,
) -> dict[str, Any]:
    """Build weather station static lower-mast instruments & 2 deck trough planters."""
    cabin_static = groups.get("Cabin_Static")
    if cabin_static is None:
        raise KeyError("groups['Cabin_Static'] is required")

    resolved_mats = _resolve_materials(materials)

    obj_weather, tris_weather = _build_weather_instruments(layout, cabin_static, resolved_mats)
    obj_planters, tris_planters = _build_deck_planters(layout, cabin_static, resolved_mats)

    created = [obj_weather, obj_planters]
    total_tris = tris_weather + tris_planters
    used_mat_names = sorted({m.name for obj in created for m in obj.data.materials if m is not None})

    return {
        "module": MODULE_NAME,
        "objects": [obj.name for obj in created],
        "triangles": total_tris,
        "materials": used_mat_names,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Test & Spatial Clearance Verification
# ---------------------------------------------------------------------------


def _world_aabb_three(obj: bpy.types.Object) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    mw = obj.matrix_world
    xs: list[float] = []
    ys: list[float] = []
    zs: list[float] = []
    for v in obj.data.vertices:
        tx, ty, tz = b2t(mw @ v.co)
        xs.append(tx)
        ys.append(ty)
        zs.append(tz)
    return (min(xs), min(ys), min(zs)), (max(xs), max(ys), max(zs))


def _box_overlap(
    amin: Sequence[float],
    amax: Sequence[float],
    bmin: Sequence[float],
    bmax: Sequence[float],
    eps: float = 0.0,
) -> bool:
    return (
        amin[0] < bmax[0] + eps
        and amax[0] > bmin[0] - eps
        and amin[1] < bmax[1] + eps
        and amax[1] > bmin[1] - eps
        and amin[2] < bmax[2] + eps
        and amax[2] > bmin[2] - eps
    )


def _split_mesh_islands_three_aabbs(
    obj: bpy.types.Object,
) -> list[tuple[tuple[float, float, float], tuple[float, float, float]]]:
    """Return world Three.js AABBs of each disconnected spatial island (grouped by XZ > 0.25m)."""
    mw = obj.matrix_world
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()

    visited: set[int] = set()
    islands: list[tuple[tuple[float, float, float], tuple[float, float, float]]] = []
    for v in bm.verts:
        if v.index in visited:
            continue
        stack = [v]
        comp: list[bmesh.types.BMVert] = []
        visited.add(v.index)
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for e in cur.link_edges:
                other = e.other_vert(cur)
                if other.index not in visited:
                    visited.add(other.index)
                    stack.append(other)
        pts = [b2t(mw @ cv.co) for cv in comp]
        islands.append(
            (
                (min(p[0] for p in pts), min(p[1] for p in pts), min(p[2] for p in pts)),
                (max(p[0] for p in pts), max(p[1] for p in pts), max(p[2] for p in pts)),
            )
        )
    bm.free()
    return islands


def _run_self_test() -> None:
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with layout_path.open("r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    for gname in layout["structuralGroups"].keys():
        emp = bpy.data.objects.new(gname, None)
        emp.location = (0.0, 0.0, 0.0)
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    res = build_detail(layout, groups, materials=None)
    bpy.context.view_layer.update()

    assert res["module"] == MODULE_NAME, f"Unexpected module: {res['module']}"
    obj_names = res["objects"]
    assert 1 <= len(obj_names) <= 2, f"Expected 1-2 merged meshes, got {obj_names}"

    counted_tris = 0
    aabbs: dict[str, tuple[tuple[float, float, float], tuple[float, float, float]]] = {}
    for obj_name in obj_names:
        assert obj_name.startswith("CD_28_"), f"Object must start with CD_28_: {obj_name}"
        obj = bpy.data.objects.get(obj_name)
        assert obj is not None and obj.type == "MESH", f"Missing mesh object: {obj_name}"
        assert obj.parent == groups["Cabin_Static"], f"{obj_name} not parented to Cabin_Static"

        mesh = obj.data
        assert mesh.uv_layers.get("UVMap") is not None, f"{obj_name} missing UVMap"
        assert len(mesh.color_attributes) == 0, f"{obj_name} leaked color_attributes"

        bm = bmesh.new()
        bm.from_mesh(mesh)
        bm.normal_update()
        for v in bm.verts:
            assert not any(math.isnan(c) or math.isinf(c) for c in v.co), f"NaN vertex in {obj_name}"
            for l in v.link_loops:
                uv = l[bm.loops.layers.uv["UVMap"]].uv
                assert not (math.isnan(uv.x) or math.isnan(uv.y)), f"NaN UV in {obj_name}"
        for e in bm.edges:
            assert e.is_manifold, f"Non-manifold edge in {obj_name}"
        for f in bm.faces:
            assert f.normal.length > 0.99, f"Zero/degenerate normal in {obj_name}"
            assert f.calc_area() > 1e-8, f"Zero-area face in {obj_name}"
        bm.free()

        for mat in mesh.materials:
            assert mat is not None and mat.node_tree is not None
            types = {n.type for n in mat.node_tree.nodes}
            assert types == {"BSDF_PRINCIPLED", "OUTPUT_MATERIAL"}, f"Disallowed nodes on {mat.name}: {types}"
            bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
            assert abs(float(bsdf.inputs["Coat Weight"].default_value)) < 1e-6
            assert abs(float(bsdf.inputs["Sheen Weight"].default_value)) < 1e-6
            assert abs(float(bsdf.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-6

        obj_tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
        counted_tris += obj_tris
        aabbs[obj_name] = _world_aabb_three(obj)

    assert counted_tris == res["triangles"], f"Tri mismatch: {counted_tris} != {res['triangles']}"
    assert TRI_BUDGET_MIN <= counted_tris <= TRI_BUDGET_MAX, (
        f"Tri budget violation: {counted_tris} not in [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}]"
    )

    # Spatial verification: weather station bounds, grounding at Y=0.24, and zero obstacle clipping
    wx_min, wx_max = aabbs["CD_28_Weather_Instruments"]
    assert 0.50 <= wx_min[1] and wx_max[1] <= 0.92, (
        f"Weather instruments Y[{wx_min[1]:.3f}, {wx_max[1]:.3f}] must stay cleanly on lower static mast"
    )

    pl_min, pl_max = aabbs["CD_28_Deck_Planters"]
    deck_y = float(layout["architecture"]["floors"]["deckFront"]["topY"])
    assert abs(pl_min[1] - deck_y) < 1e-4, f"Planters not grounded at Y={deck_y}: min_y={pl_min[1]:.5f}"
    assert pl_max[1] < 0.90, f"Planters exceed Win_East_Study_Picture sill Y=0.95m: max_y={pl_max[1]:.3f}"

    # Verify both West & East planter shells individually grounded at deck Y=0.24m
    islands = _split_mesh_islands_three_aabbs(bpy.data.objects["CD_28_Deck_Planters"])
    west_islands = [b for b in islands if b[1][0] < 0.0]
    east_islands = [b for b in islands if b[0][0] > 0.0]
    assert west_islands and east_islands, "Both West and East deck planters must exist"
    assert abs(min(b[0][1] for b in west_islands) - deck_y) < 1e-4, "West planter not flush at Y=0.24m"
    assert abs(min(b[0][1] for b in east_islands) - deck_y) < 1e-4, "East planter not flush at Y=0.24m"

    # Build obstacle list from cabin_layout.json & sculpt_outdoor.py / build_shell.py exact coords
    obstacles: list[tuple[str, Sequence[float], Sequence[float]]] = [
        (w["id"], w["box"]["min"], w["box"]["max"]) for w in layout["architecture"]["walls"]
    ]
    obstacles.extend(
        [
            ("Prop_Weather_Anemometer", [-4.72, 1.49, 4.38], [-4.38, 1.57, 4.72]),
            ("Weather_Station_Upper_NE_Funnel", [-4.50, 0.92, 4.44], [-4.41, 1.10, 4.53]),
            ("Weather_Station_Lower_Datum_Ring", [-4.59, 0.750, 4.51], [-4.51, 0.770, 4.59]),
            ("Weather_Station_Basalt_Plinth", [-4.67, 0.24, 4.43], [-4.43, 0.42, 4.67]),
            ("Door_Front_Entry_Corridor", [-3.40, 0.24, 2.00], [-2.14, 2.20, 4.80]),
            ("Door_Patio_Sliding_Corridor", [1.00, 0.24, 2.00], [3.70, 2.20, 4.80]),
            ("Front_Stone_Steps_Approach", [-3.20, 0.00, 4.78], [3.60, 0.30, 6.20]),
            ("Deck_Round_Stone_Table", [3.85, 0.24, 3.15], [4.65, 0.75, 3.95]),
            ("Deck_Lounge_Chair_West", [2.90, 0.24, 3.35], [3.82, 1.05, 4.30]),
            ("Deck_Lounge_Chair_East", [4.64, 0.24, 2.75], [5.56, 1.05, 3.68]),
        ]
    )
    for pidx, (px, pz) in enumerate([(-4.77, 4.77), (3.76, 4.77), (5.57, 4.77), (5.57, 0.42)], 1):
        obstacles.append((f"StringLight_Post_{pidx}", [px - 0.09, 0.14, pz - 0.09], [px + 0.09, 2.68, pz + 0.09]))

    for obj_name in obj_names:
        for imin, imax in _split_mesh_islands_three_aabbs(bpy.data.objects[obj_name]):
            for obs_name, omin, omax in obstacles:
                assert not _box_overlap(imin, imax, omin, omax, eps=0.004), (
                    f"{obj_name} island {imin}..{imax} overlaps {obs_name} {omin}..{omax}"
                )

    assert not _box_overlap(wx_min, wx_max, pl_min, pl_max, eps=0.01), (
        "CD_28_Weather_Instruments overlaps CD_28_Deck_Planters"
    )

    # Smoke GLB export check
    tmp_glb = "/tmp/test_cd_28_deck_planters_smoke.glb"
    try:
        bpy.ops.export_scene.gltf(
            filepath=tmp_glb,
            export_format="GLB",
            export_yup=True,
            export_texcoords=True,
            export_normals=True,
            export_materials="EXPORT",
        )
        glb_size = os.path.getsize(tmp_glb)
    finally:
        if os.path.exists(tmp_glb):
            os.remove(tmp_glb)

    print("=== cd_28_deck_planters.py Self-Test Summary ===")
    print(f"Module:     {res['module']}")
    print(f"Triangles:  {counted_tris} (budget {TRI_BUDGET_MIN}..{TRI_BUDGET_MAX})")
    print(f"Materials:  {res['materials']}")
    print(f"Smoke GLB:  {glb_size / 1024.0:.1f} KB")
    for obj_name in obj_names:
        bmin, bmax = aabbs[obj_name]
        obj = bpy.data.objects[obj_name]
        t_cnt = sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        print(
            f"  - {obj_name:26s}: {t_cnt:4d} tris | "
            f"X[{bmin[0]:6.3f}..{bmax[0]:6.3f}] Y[{bmin[1]:5.3f}..{bmax[1]:5.3f}] Z[{bmin[2]:6.3f}..{bmax[2]:6.3f}]"
        )
    print("ALL SELF-TEST ASSERTIONS PASSED!")


if __name__ == "__main__":
    _run_self_test()
