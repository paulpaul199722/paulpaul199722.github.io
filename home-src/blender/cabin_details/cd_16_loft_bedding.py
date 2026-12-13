#!/usr/bin/env python3
"""Cabin Detail 16: Loft King Bed Boutique Linen Layers, Pinched Bolster & Plinth Light-Cove Trim.

Elevates the second-floor `Loft_King_Bed` (`Furn_Loft_Bed`, Loft mezzanine floor `Y = 3.28m`)
with four precision-fitted boutique-hotel textile and architectural metalwork details,
derived directly from `cabin_layout.json` and `sculpt_rooms.py::_build_loft_king_bed`:

  1. `CD_16_Loft_Bedding_Craft` (smooth-shaded organic soft goods under `Cabin_Static`):
     - Multi-layered folded linen top-sheet turnback cuff (`Mat_Int_Linen_Ivory`,
       `Mat_Int_Linen_Oatmeal`, `Mat_Int_Linen_Sage`) draping cleanly across the upper
       duvet & existing ivory cuff edge with a stepped double-fold crease and tailored
       sage hem border.
     - Sculpted front decorative lumbar bolster pillow (`Mat_Int_Boucle_Charcoal` body
       with contrasting `Mat_Int_Linen_Ivory` continuous perimeter piped welt cord,
       pinched seams, corner ears, and organic lumbar creases) nestled flush on the
       mattress top (`Y = 3.7455m`) cleanly between the existing Cognac/Sage pillows
       and the duvet head edge with zero interpenetration.
     - Draped ribbed-knit wool bed runner (`Mat_Int_Throw_Camel`, `Mat_Int_Pillow_Cognac`)
       with sculpted knit wale ridges hugging the foot of the mattress and overhanging
       cleanly over both sides and the vertical foot waterfall.

  2. `CD_16_Bed_Plinth_Cove` (flat-shaded crisp metalwork under `Cabin_Static`):
     - 3-sided 45-degree mitered recessed blackened-steel (`Mat_Int_Steel_Blackened`)
       outer shadow-baffle channels and beveled brushed-brass (`Mat_Int_Brass_Brushed`)
       light-cove reflector troughs mounted flush beneath the oak bed platform underside
       (`Y = 3.4455m`), cleanly outside the existing legs and steel support rail.
     - Rear floor-anchored plinth light-cove trim rail with brushed-brass reveal inlay
       and twin rear riser stanchions seated strictly flush on the bare Loft floor at
       `Y = 3.2800m` (`Z = -2.84m`, 9cm clear north of `Loft_Round_Carpet`).

Coordinate convention:
    Three.js (x, y, z) [+Y up, +X right, +Z front] -> Blender (x, -z, y) [+Z up, +X right, -Y front].

Public contract:
    def build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Callable, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

MODULE_NAME = "cd_16_loft_bedding"

# ---------------------------------------------------------------------------
# Material Reuse & Lean Standalone Fallbacks (+0 New Materials in Full Scene)
# ---------------------------------------------------------------------------

# (hex_srgb, roughness, metallic)
_FALLBACK_MATERIAL_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_Int_Linen_Ivory": ("#d4ccc0", 0.88, 0.00),
    "Mat_Int_Linen_Oatmeal": ("#c2b9ac", 0.90, 0.00),
    "Mat_Int_Linen_Sage": ("#677667", 0.88, 0.00),
    "Mat_Int_Boucle_Charcoal": ("#26282d", 0.92, 0.00),
    "Mat_Int_Throw_Camel": ("#7b5a3f", 0.92, 0.00),
    "Mat_Int_Pillow_Cognac": ("#8a5230", 0.88, 0.00),
    "Mat_Int_Steel_Blackened": ("#1b1d22", 0.34, 0.86),
    "Mat_Int_Brass_Brushed": ("#c99b56", 0.28, 0.92),
}

_MATERIAL_ALIASES: dict[str, tuple[str, ...]] = {
    "Mat_Int_Linen_Ivory": ("linen_ivory",),
    "Mat_Int_Linen_Oatmeal": ("linen_oatmeal",),
    "Mat_Int_Linen_Sage": ("linen_sage",),
    "Mat_Int_Boucle_Charcoal": ("boucle_charcoal",),
    "Mat_Int_Throw_Camel": ("throw_camel",),
    "Mat_Int_Pillow_Cognac": ("pillow_cognac",),
    "Mat_Int_Steel_Blackened": ("steel_black", "steel_blackened"),
    "Mat_Int_Brass_Brushed": ("brass", "brass_brushed"),
}


# ---------------------------------------------------------------------------
# Coordinate, Material & BMesh Utilities
# ---------------------------------------------------------------------------


def _three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def _blender_to_three(pos: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) to Three.js (x, z, -y)."""
    return (float(pos[0]), float(pos[2]), -float(pos[1]))


def _srgb_to_linear(channel: float) -> float:
    return channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str) -> tuple[float, float, float, float]:
    h = hex_color.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        1.0,
    )


def _resolve_material(name: str, materials: dict[str, Any] | None) -> bpy.types.Material:
    """Reuse an existing cabin material or construct a lean Principled BSDF fallback."""
    if isinstance(materials, dict):
        if name in materials and materials[name] is not None:
            return materials[name]
        for alias in _MATERIAL_ALIASES.get(name, ()):
            if alias in materials and materials[alias] is not None:
                return materials[alias]

    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic = _FALLBACK_MATERIAL_SPECS[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = True
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    rgba = _hex_to_linear_rgba(hex_col)
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = float(metallic)
    for sock_name, val in (
        ("Coat Weight", 0.0),
        ("Sheen Weight", 0.0),
        ("Specular IOR Level", 0.5),
    ):
        sock = bsdf.inputs.get(sock_name)
        if sock is not None:
            sock.default_value = val
    mat.diffuse_color = rgba
    return mat


def _ensure_cabin_static_group(groups: dict[str, Any]) -> bpy.types.Object:
    grp = groups.get("Cabin_Static") if isinstance(groups, dict) else None
    if grp is None:
        grp = bpy.data.objects.get("Cabin_Static")
    if grp is None:
        grp = bpy.data.objects.new("Cabin_Static", None)
        grp.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(grp)
        if isinstance(groups, dict):
            groups["Cabin_Static"] = grp
    return grp


def _apply_metric_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Create a clean metric triplanar box-projected `UVMap` (UV0)."""
    uv_layer = mesh.uv_layers.get("UVMap") or mesh.uv_layers.new(name="UVMap")
    uv_data = uv_layer.data
    verts = mesh.vertices
    for poly in mesh.polygons:
        nx = abs(poly.normal.x)
        ny = abs(poly.normal.y)
        nz = abs(poly.normal.z)
        for loop_idx in poly.loop_indices:
            v = verts[mesh.loops[loop_idx].vertex_index].co
            if nz >= nx and nz >= ny:
                uv_data[loop_idx].uv = (v.x * scale, v.y * scale)
            elif nx >= ny:
                uv_data[loop_idx].uv = (v.y * scale, v.z * scale)
            else:
                uv_data[loop_idx].uv = (v.x * scale, v.z * scale)
    mesh.uv_layers[0].name = "UVMap"
    mesh.uv_layers.active = mesh.uv_layers[0]
    mesh.uv_layers[0].active_render = True


def _finalize_bmesh_object(
    bm: bmesh.types.BMesh,
    name: str,
    mats: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    smooth: bool,
) -> bpy.types.Object:
    """Recalculate outward normals, generate metric UVMap, and parent cleanly to `Cabin_Static`."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in mats:
        mesh.materials.append(mat)

    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [smooth] * len(mesh.polygons))
    mesh.update()
    _apply_metric_box_uv(mesh, scale=1.0)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector((0.0, 0.0, 0.0))
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


def _count_tris(obj: bpy.types.Object) -> int:
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


# ---------------------------------------------------------------------------
# Loft Bed Reference Parameters (Synced with cabin_layout.json & sculpt_rooms.py)
# ---------------------------------------------------------------------------


def _extract_bed_params(layout: dict[str, Any] | None) -> dict[str, float]:
    """Read audited Loft bed and floor coordinates from `layout` with canonical fallbacks."""
    loft_y = 3.28
    bed_min = [1.55, 3.28, -2.92]
    bed_max = [3.25, 3.84, -0.88]

    if isinstance(layout, dict):
        arch = layout.get("architecture", {})
        floors = arch.get("floors", {}) if isinstance(arch, dict) else {}
        mezz = floors.get("loftMezzanine", {}) if isinstance(floors, dict) else {}
        if isinstance(mezz, dict) and "topY" in mezz:
            loft_y = float(mezz["topY"])
        elif isinstance(arch, dict) and "loftFloorY" in arch:
            loft_y = float(arch["loftFloorY"])

        fps = arch.get("furnitureFootprints", []) if isinstance(arch, dict) else []
        for fp in fps:
            if isinstance(fp, dict) and fp.get("id") == "Furn_Loft_Bed":
                if isinstance(fp.get("min"), list) and len(fp["min"]) == 3:
                    bed_min = [float(c) for c in fp["min"]]
                if isinstance(fp.get("max"), list) and len(fp["max"]) == 3:
                    bed_max = [float(c) for c in fp["max"]]
                break

    cx = 0.5 * (bed_min[0] + bed_max[0])  # 2.40
    rug_top_y = loft_y + 0.0205           # 3.3005 (Loft_Round_Carpet inner top)
    leg_h = 0.145
    deck_y0 = rug_top_y + leg_h           # 3.4455 (underside of oak bed platform)
    deck_h = 0.088
    deck_y1 = deck_y0 + deck_h            # 3.5335 (top of oak bed platform)
    mat_w = 1.56                          # X: [1.62, 3.18]
    mat_h = 0.212
    mat_top_y = deck_y1 + mat_h           # 3.7455 (top of mattress)

    return {
        "loft_y": loft_y,
        "bed_min_x": bed_min[0],
        "bed_max_x": bed_max[0],
        "bed_min_z": bed_min[2],
        "bed_max_z": bed_max[2],
        "cx": cx,
        "rug_top_y": rug_top_y,
        "deck_y0": deck_y0,
        "deck_y1": deck_y1,
        "mat_w": mat_w,
        "mat_top_y": mat_top_y,
        "duv_z0": -2.22,
        "duv_z1": -0.92,
    }


def _duvet_surface(u: float, v: float, p: dict[str, float]) -> tuple[float, float, float, Vector]:
    """Exact parametric Three.js duvet surface & outward normal from `sculpt_rooms.py`."""
    cx = p["cx"]
    mat_w = p["mat_w"]
    mat_top_y = p["mat_top_y"]
    deck_y0 = p["deck_y0"]
    duv_z0 = p["duv_z0"]
    duv_z1 = p["duv_z1"]

    abs_u = abs(u)
    if abs_u <= 0.78:
        t_x = u / 0.78
        wx = cx + t_x * (mat_w * 0.5)
        side_drop = 0.0
        nx_n, ny_n = 0.0, 1.0
    else:
        s_drape = (abs_u - 0.78) / 0.22
        ang = s_drape * (math.pi * 0.48)
        wx = cx + math.copysign(mat_w * 0.5 + math.sin(ang) * 0.042, u)
        side_drop = (1.0 - math.cos(ang)) * 0.06 + max(0.0, s_drape - 0.35) * 0.21
        nx_n = math.copysign(math.sin(ang), u)
        ny_n = math.cos(ang)

    if v <= 0.84:
        wz = duv_z0 + (v / 0.84) * (duv_z1 - duv_z0)
        foot_drop = 0.0
        nz_n = 0.0
    else:
        f_drape = (v - 0.84) / 0.16
        ang_f = f_drape * (math.pi * 0.48)
        wz = duv_z1 + math.sin(ang_f) * 0.032
        foot_drop = (1.0 - math.cos(ang_f)) * 0.055 + max(0.0, f_drape - 0.35) * 0.18
        nz_n = math.sin(ang_f)
        ny_n *= math.cos(ang_f)

    puff = 0.042 * (1.0 - 0.45 * (abs_u ** 2)) * (0.85 + 0.15 * math.sin(v * math.pi))
    fold = (
        0.012 * math.sin(u * 4.8 + v * 5.2 + 0.4)
        + 0.008 * math.cos(u * 7.5 - v * 3.8 + 1.1)
        + 0.005 * math.sin(v * 9.5 + u * 2.2)
    ) * (1.0 - 0.35 * (abs_u ** 4))
    wy = mat_top_y + 0.008 + puff + fold - max(side_drop, foot_drop)
    wy = max(wy, deck_y0 + 0.035)
    nvec = Vector((nx_n, ny_n, nz_n)).normalized()
    return wx, wy, wz, nvec


# ---------------------------------------------------------------------------
# BMesh Sculpting Primitives
# ---------------------------------------------------------------------------


def _add_thick_grid(
    bm: bmesh.types.BMesh,
    top_pts: Sequence[Sequence[Vector]],
    bot_pts: Sequence[Sequence[Vector]],
    *,
    mat_idx: int = 0,
    cell_mat_fn: Callable[[int, int], int] | None = None,
) -> list[bmesh.types.BMFace]:
    """Create a watertight manifold thickened cloth sheet from matched (ny+1)x(nx+1) grids."""
    prev_faces = set(bm.faces)
    ny = len(top_pts) - 1
    nx = len(top_pts[0]) - 1
    t_grid = [[bm.verts.new(pt) for pt in row] for row in top_pts]
    b_grid = [[bm.verts.new(pt) for pt in row] for row in bot_pts]

    for j in range(ny):
        for i in range(nx):
            mi = cell_mat_fn(j, i) if cell_mat_fn else mat_idx
            ft = bm.faces.new((t_grid[j][i], t_grid[j][i + 1], t_grid[j + 1][i + 1], t_grid[j + 1][i]))
            fb = bm.faces.new((b_grid[j][i], b_grid[j + 1][i], b_grid[j + 1][i + 1], b_grid[j][i + 1]))
            ft.material_index = mi
            fb.material_index = mi

    for i in range(nx):
        mi0 = cell_mat_fn(0, i) if cell_mat_fn else mat_idx
        mi1 = cell_mat_fn(ny - 1, i) if cell_mat_fn else mat_idx
        f0 = bm.faces.new((t_grid[0][i + 1], t_grid[0][i], b_grid[0][i], b_grid[0][i + 1]))
        f1 = bm.faces.new((t_grid[ny][i], t_grid[ny][i + 1], b_grid[ny][i + 1], b_grid[ny][i]))
        f0.material_index = mi0
        f1.material_index = mi1

    for j in range(ny):
        mil = cell_mat_fn(j, 0) if cell_mat_fn else mat_idx
        mir = cell_mat_fn(j, nx - 1) if cell_mat_fn else mat_idx
        fl = bm.faces.new((t_grid[j + 1][0], t_grid[j][0], b_grid[j][0], b_grid[j + 1][0]))
        fr = bm.faces.new((t_grid[j][nx], t_grid[j + 1][nx], b_grid[j + 1][nx], b_grid[j][nx]))
        fl.material_index = mil
        fr.material_index = mir

    return [f for f in bm.faces if f not in prev_faces]


def _add_box_three(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    y0: float,
    y1: float,
    z0: float,
    z1: float,
    *,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create an axis-aligned watertight box directly from Three.js [x0..x1, y0..y1, z0..z1]."""
    prev_faces = set(bm.faces)
    cx = 0.5 * (x0 + x1)
    cy = 0.5 * (y0 + y1)
    cz = 0.5 * (z0 + z1)
    sx = x1 - x0
    sy = z1 - z0  # Three.js Z maps to Blender -Y
    sz = y1 - y0  # Three.js Y maps to Blender +Z

    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    for v in verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    bmesh.ops.transform(bm, matrix=Matrix.Translation(_three_to_blender((cx, cy, cz))), verts=verts)

    new_fs = [f for f in bm.faces if f not in prev_faces]
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _add_mitered_u_channel(
    bm: bmesh.types.BMesh,
    outer_xz: Sequence[tuple[float, float]],
    inner_xz: Sequence[tuple[float, float]],
    y_bot_outer: float,
    y_bot_inner: float,
    y_top: float,
    *,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Sweep a crisp 45-degree mitered architectural channel along matched outer/inner XZ polylines.

    Each station i forms a 4-vertex cross-section ring (outer-bottom, outer-top, inner-top,
    inner-bottom), yielding a clean watertight manifold extrusion with angled/beveled underside.
    """
    prev_faces = set(bm.faces)
    rings: list[list[bmesh.types.BMVert]] = []
    for (ox, oz), (ix, iz) in zip(outer_xz, inner_xz):
        ring = [
            bm.verts.new(_three_to_blender((ox, y_bot_outer, oz))),
            bm.verts.new(_three_to_blender((ox, y_top, oz))),
            bm.verts.new(_three_to_blender((ix, y_top, iz))),
            bm.verts.new(_three_to_blender((ix, y_bot_inner, iz))),
        ]
        rings.append(ring)

    for i in range(len(rings) - 1):
        ra = rings[i]
        rb = rings[i + 1]
        for s in range(4):
            sn = (s + 1) % 4
            bm.faces.new((ra[s], ra[sn], rb[sn], rb[s]))

    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])

    new_fs = [f for f in bm.faces if f not in prev_faces]
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _add_closed_piping_loop(
    bm: bmesh.types.BMesh,
    pts_local: Sequence[Vector],
    radius: float,
    xform: Matrix,
    *,
    sides: int = 3,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Sweep a smooth watertight closed welting cord loop around a 3D pillow perimeter seam."""
    prev_faces = set(bm.faces)
    n = len(pts_local)
    rings: list[list[bmesh.types.BMVert]] = []

    for i in range(n):
        p_prev = pts_local[(i - 1) % n]
        p_cur = pts_local[i]
        p_next = pts_local[(i + 1) % n]
        tan = (p_next - p_prev)
        if tan.length < 1e-6:
            tan = Vector((1.0, 0.0, 0.0))
        else:
            tan.normalize()
        # Local pillow lies in XZ plane with front along -Y -> stable outward & depth frame
        u_dir = Vector((0.0, 1.0, 0.0))
        v_dir = tan.cross(u_dir)
        if v_dir.length < 1e-5:
            v_dir = Vector((0.0, 0.0, 1.0))
        else:
            v_dir.normalize()
        u_dir = v_dir.cross(tan).normalized()

        ring: list[bmesh.types.BMVert] = []
        for s in range(sides):
            ang = (2.0 * math.pi * s) / sides
            co_local = p_cur + (u_dir * math.cos(ang) + v_dir * math.sin(ang)) * radius
            ring.append(bm.verts.new(xform @ co_local))
        rings.append(ring)

    for i in range(n):
        ra = rings[i]
        rb = rings[(i + 1) % n]
        for s in range(sides):
            sn = (s + 1) % sides
            bm.faces.new((ra[s], ra[sn], rb[sn], rb[s]))

    new_fs = [f for f in bm.faces if f not in prev_faces]
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


# ---------------------------------------------------------------------------
# Feature Builders
# ---------------------------------------------------------------------------


def _build_top_sheet_turnback_cuff(
    bm: bmesh.types.BMesh,
    p: dict[str, float],
    *,
    mat_ivory: int,
    mat_oatmeal: int,
    mat_sage: int,
) -> None:
    """Feature 1: Multi-layered folded linen top-sheet turnback cuff draping across upper duvet edge.

    Sits cleanly above the existing ivory duvet cuff (`v in [0.0..0.22]`) with explicit knots
    at the mattress shoulder bends (`|u| = 0.78, 0.84`) so zero chordal clipping occurs.
    Sculpts a stepped double-fold turnback silhouette plus tailored Sage hotel hem border.
    """
    # Align u_knots with existing duvet/cuff nx_d=12 vertices (±0.8333, ±0.6667, ±0.3333, 0.0)
    # so the folded top-sheet hugs the existing ivory cuff tightly (~3-4mm) with zero chord dip.
    u_knots = (-0.95, -0.8333, -0.6667, -0.3333, 0.0, 0.3333, 0.6667, 0.8333, 0.95)
    v_knots = (0.010, 0.058, 0.114, 0.148)
    # Stepped thickness profile creating crisp double-fold hotel sheet layering
    fold_thickness = (0.0105, 0.0145, 0.0085, 0.0050)
    fold_step_lift = (0.0020, 0.0035, 0.0005, 0.0000)

    top_pts: list[list[Vector]] = []
    bot_pts: list[list[Vector]] = []

    for j, v in enumerate(v_knots):
        t_row: list[Vector] = []
        b_row: list[Vector] = []
        for i, u in enumerate(u_knots):
            wx, wy, wz, nvec = _duvet_surface(u, v, p)
            # Match existing ivory cuff's exact upper surface + tight chord-safe cushion
            existing_cuff_lift = 0.026 + 0.008 * math.sin(u * 5.0 + 0.7) * (v / 0.22)
            # Small interior crown cushion clears the intermediate nx_d=12 sinusoidal peak at u=±0.167
            shoulder_guard = 0.0025 if abs(u) >= 0.80 else 0.0038
            base_off = existing_cuff_lift + 0.015 + 0.0042 + shoulder_guard

            pleat = 0.0032 * math.sin(u * 5.2 + j * 1.15) * (1.0 - 0.55 * (u ** 4))
            edge_taper = 0.65 if (i in (0, len(u_knots) - 1)) else 1.0
            th = (fold_thickness[j] + max(0.0, pleat)) * edge_taper
            lift = base_off + fold_step_lift[j] * edge_taper

            b_row.append(_three_to_blender((wx + nvec.x * lift, wy + nvec.y * lift, wz + nvec.z * lift)))
            t_row.append(
                _three_to_blender(
                    (
                        wx + nvec.x * (lift + th),
                        wy + nvec.y * (lift + th),
                        wz + nvec.z * (lift + th),
                    )
                )
            )
        top_pts.append(t_row)
        bot_pts.append(b_row)

    def _cuff_band_mat(jj: int, _ii: int) -> int:
        if jj == 0:
            return mat_ivory    # Crisp turned-back upper linen sheet crest
        if jj == 1:
            return mat_oatmeal  # Recessed double-fold shadow crease tier
        return mat_sage         # Tailored Nordic sage contrast hem border

    _add_thick_grid(bm, top_pts, bot_pts, cell_mat_fn=_cuff_band_mat)


def _build_lumbar_bolster_pillow(
    bm: bmesh.types.BMesh,
    p: dict[str, float],
    *,
    mat_body: int,
    mat_piping: int,
) -> None:
    """Feature 2: Sculpted front decorative lumbar bolster pillow w/ pinched seams & piped edge.

    Nestled flush on the mattress top (`Y = 3.7455m`) at `Z = -2.285m`, leaning back `-13 deg`
    in the clean corridor between existing Cognac/Sage pillows (`Z <= -2.348m`) and duvet/cuff
    head edge (`Z >= -2.220m`) with zero clipping.
    """
    pw = 0.56
    ph = 0.162
    pt = 0.096
    center_three = (p["cx"], p["mat_top_y"] + 0.0915, -2.285)
    rot_rad = (math.radians(-13.0), 0.0, 0.0)
    xform = Matrix.Translation(_three_to_blender(center_three)) @ Euler(rot_rad, "XYZ").to_matrix().to_4x4()

    nx, ny = 6, 3

    def _bolster_xz(u: float, v: float) -> tuple[float, float]:
        # Sculpted corner ears + gentle upper lumbar karate-chop contour
        ear_flare = 1.0 + 0.075 * (u * u) * (v * v)
        x = u * (pw * 0.5) * ear_flare
        chop = 0.0
        if v > 0.30:
            t_top = (v - 0.30) / 0.70
            chop = 0.068 * (t_top ** 1.55) * math.exp(-((u / 0.48) ** 2))
        z = v * (ph * 0.5) * ear_flare - chop * ph
        return x, z

    def _half_thick(u: float, v: float) -> float:
        eu = max(0.0, math.cos(u * math.pi * 0.5))
        ev = max(0.0, math.cos(v * math.pi * 0.5))
        dome = (eu ** 0.68) * (ev ** 0.68)
        gravity = 1.0 + 0.12 * max(0.0, -v)
        # Tactile horizontal & diagonal fabric pinch wrinkles across pillow face
        creases = (
            1.0
            + 0.065 * math.sin(u * 4.6 + v * 2.4) * dome
            - 0.045 * math.cos(u * 8.2) * (1.0 - abs(v)) * dome
        )
        seam_t = 0.0035
        return seam_t + (pt * 0.5 - seam_t) * dome * gravity * creases

    f_grid: list[list[bmesh.types.BMVert]] = []
    b_grid: list[list[bmesh.types.BMVert]] = []
    for j in range(ny + 1):
        v = -1.0 + 2.0 * (j / ny)
        f_row: list[bmesh.types.BMVert] = []
        b_row: list[bmesh.types.BMVert] = []
        for i in range(nx + 1):
            u = -1.0 + 2.0 * (i / nx)
            px, pz = _bolster_xz(u, v)
            ht = _half_thick(u, v)
            f_row.append(bm.verts.new(xform @ Vector((px, -ht, pz))))
            b_row.append(bm.verts.new(xform @ Vector((px, +ht, pz))))
        f_grid.append(f_row)
        b_grid.append(b_row)

    prev_faces = set(bm.faces)
    for j in range(ny):
        for i in range(nx):
            bm.faces.new((f_grid[j][i], f_grid[j][i + 1], f_grid[j + 1][i + 1], f_grid[j + 1][i]))
            bm.faces.new((b_grid[j][i], b_grid[j + 1][i], b_grid[j + 1][i + 1], b_grid[j][i + 1]))

    for i in range(nx):
        bm.faces.new((f_grid[0][i], b_grid[0][i], b_grid[0][i + 1], f_grid[0][i + 1]))
        bm.faces.new((f_grid[ny][i + 1], b_grid[ny][i + 1], b_grid[ny][i], f_grid[ny][i]))
    for j in range(ny):
        bm.faces.new((f_grid[j + 1][0], b_grid[j + 1][0], b_grid[j][0], f_grid[j][0]))
        bm.faces.new((f_grid[j][nx], b_grid[j][nx], b_grid[j + 1][nx], f_grid[j + 1][nx]))

    for f in bm.faces:
        if f not in prev_faces:
            f.material_index = mat_body

    # Continuous 12-station contrast ivory piped welting cord wrapping the pinched perimeter seam
    pipe_uv: list[tuple[float, float]] = [
        (-1.0, -1.0),
        (-0.5, -1.0),
        (0.0, -1.0),
        (0.5, -1.0),
        (1.0, -1.0),
        (1.0, 0.0),
        (1.0, 1.0),
        (0.5, 1.0),
        (0.0, 1.0),
        (-0.5, 1.0),
        (-1.0, 1.0),
        (-1.0, 0.0),
    ]
    pipe_pts: list[Vector] = []
    for u, v in pipe_uv:
        px, pz = _bolster_xz(u, v)
        # Seat piping bead proud along the pinched seam edge (slight outward flare)
        out_x = math.copysign(0.0022, u) if abs(u) > 0.9 else 0.0
        out_z = math.copysign(0.0022, v) if abs(v) > 0.9 else 0.0
        pipe_pts.append(Vector((px + out_x, 0.0, pz + out_z)))

    _add_closed_piping_loop(bm, pipe_pts, radius=0.0052, xform=xform, sides=3, mat_idx=mat_piping)


def _build_ribbed_knit_bed_runner(
    bm: bmesh.types.BMesh,
    p: dict[str, float],
    *,
    mat_camel: int,
    mat_cognac: int,
) -> None:
    """Feature 3: Draped ribbed-knit wool bed runner hugging the foot & overhanging cleanly.

    Transitions cleanly from above the existing camel throw (`v <= 0.85`) smoothly over the
    foot mattress roll (`v = 0.84..0.89`) and cascades down the vertical foot waterfall to
    `v = 0.985`, with sculpted alternating knit wale ribs and contrast cognac border bands.
    """
    # Align u_knots with existing throw/duvet nx_d=12 vertices (±0.8333, ±0.6667, ±0.50) &
    # v_knots with throw v=0.7775/0.85 + duvet foot bend v=0.89 so the runner hugs tightly (~4mm).
    u_knots = (-0.96, -0.8333, -0.6667, -0.50, -0.25, 0.0, 0.25, 0.50, 0.6667, 0.8333, 0.96)
    v_knots = (0.7775, 0.850, 0.892, 0.942, 0.990)

    top_pts: list[list[Vector]] = []
    bot_pts: list[list[Vector]] = []

    for j, v in enumerate(v_knots):
        t_row: list[Vector] = []
        b_row: list[Vector] = []
        for i, u in enumerate(u_knots):
            wx, wy, wz, nvec = _duvet_surface(u, v, p)

            # Existing throw covers v in [0.56..0.85] up to off+0.014; duvet reaches 0.022
            existing_throw_top = 0.026 + 0.004 * math.sin(u * 6.5 + v * 4.0) + 0.014
            if v <= 0.850:
                surface_clearance = existing_throw_top + 0.0042
            elif v <= 0.895:
                # Smoothly conform around convex foot roll down to hanging duvet
                t_b = (v - 0.850) / 0.045
                surface_clearance = (existing_throw_top + 0.0042) * (1.0 - t_b) + 0.0285 * t_b
            else:
                surface_clearance = 0.0255

            # Slight extra guard on the 3D corner saddle so zero triangles clip
            corner_guard = 0.0022 if (abs(u) >= 0.80 and v >= 0.85) else 0.0010
            base_off = surface_clearance + corner_guard

            # 4 crisp chunky ribbed-knit wale ridges across the bed top and foot waterfall
            is_rib_crest = (i in (2, 4, 6, 8))
            rib_relief = 0.0055 if is_rib_crest else 0.0
            edge_taper = 0.62 if (i in (0, len(u_knots) - 1) or j in (0, len(v_knots) - 1)) else 1.0
            th = (0.0110 + rib_relief) * edge_taper

            b_row.append(
                _three_to_blender(
                    (
                        wx + nvec.x * base_off,
                        wy + nvec.y * base_off,
                        wz + nvec.z * base_off,
                    )
                )
            )
            t_row.append(
                _three_to_blender(
                    (
                        wx + nvec.x * (base_off + th),
                        wy + nvec.y * (base_off + th),
                        wz + nvec.z * (base_off + th),
                    )
                )
            )
        top_pts.append(t_row)
        bot_pts.append(b_row)

    def _runner_band_mat(jj: int, _ii: int) -> int:
        # Tailored Cognac border bands framing the Camel ribbed-knit body & foot waterfall
        return mat_cognac if jj in (0, len(v_knots) - 2) else mat_camel

    _add_thick_grid(bm, top_pts, bot_pts, cell_mat_fn=_runner_band_mat)


def _build_bed_plinth_cove_trim(
    bm: bmesh.types.BMesh,
    p: dict[str, float],
    *,
    mat_steel: int,
    mat_brass: int,
) -> None:
    """Feature 4: Recessed blackened-steel & brushed-brass architectural light-cove trim channels.

    1. 3-sided 45-degree mitered under-platform light-cove extrusion (outer blackened-steel
       shadow baffle + inner angled brushed-brass reflector trough) mounted strictly flush
       beneath `Loft_King_Bed` oak platform underside (`Y = 3.4455m`), cleanly outside the
       existing inset oak legs (`X = 1.74..3.06`, `Z = -2.53..-1.05`) and steel rail.
    2. Floor-anchored rear plinth cove trim channel with brushed-brass inlay reveal & twin
       rear riser stanchions seated strictly flush on the bare Loft floor at `Y = 3.2800m`
       along `Z = -2.84m` (9cm clear north of `Loft_Round_Carpet` outer rim `Z = -2.75m`).
    """
    loft_y = p["loft_y"]      # 3.2800
    deck_y0 = p["deck_y0"]    # 3.4455
    cx = p["cx"]              # 2.4000

    # Stay 0.3mm below oak platform underside so faces never coplanar Z-fight while visually flush
    y_mount_top = deck_y0 - 0.0003
    y_baffle_bot = deck_y0 - 0.0175

    # 1. Outer 3-sided blackened-steel shadow-baffle channel (West -> Foot -> East, 28 tris)
    x_out_w = cx - 0.776   # 1.624 (5.4cm recessed inside platform X=1.570)
    x_in_w = cx - 0.760    # 1.640
    x_in_e = cx + 0.760    # 3.160
    x_out_e = cx + 0.776   # 3.176 (5.4cm recessed inside platform X=3.230)
    z_rear = -2.840
    z_out_f = -0.944       # 5.4cm recessed inside foot platform Z=-0.890
    z_in_f = -0.960

    steel_outer = ((x_out_w, z_rear), (x_out_w, z_out_f), (x_out_e, z_out_f), (x_out_e, z_rear))
    steel_inner = ((x_in_w, z_rear), (x_in_w, z_in_f), (x_in_e, z_in_f), (x_in_e, z_rear))
    _add_mitered_u_channel(
        bm,
        steel_outer,
        steel_inner,
        y_bot_outer=y_baffle_bot,
        y_bot_inner=y_baffle_bot,
        y_top=y_mount_top,
        mat_idx=mat_steel,
    )

    # 2. Inner 3-sided beveled brushed-brass light-cove reflector trough (28 tris)
    # Outer brass edge extends 4mm below steel baffle as a crisp warm architectural reveal lip.
    bx_out_w = cx - 0.758  # 1.642 (2mm clean reveal inside steel baffle)
    bx_in_w = cx - 0.734   # 1.666 (7.6cm outside legs X>=1.742)
    bx_in_e = cx + 0.734   # 3.134
    bx_out_e = cx + 0.758  # 3.158
    bz_rear = -2.826
    bz_out_f = -0.962
    bz_in_f = -0.986       # 6.7cm ahead of front legs Z<=-1.053

    brass_outer = ((bx_out_w, bz_rear), (bx_out_w, bz_out_f), (bx_out_e, bz_out_f), (bx_out_e, bz_rear))
    brass_inner = ((bx_in_w, bz_rear), (bx_in_w, bz_in_f), (bx_in_e, bz_in_f), (bx_in_e, bz_rear))
    _add_mitered_u_channel(
        bm,
        brass_outer,
        brass_inner,
        y_bot_outer=deck_y0 - 0.0215,  # Crisp 4mm brushed-brass reveal lip peeking below steel
        y_bot_inner=deck_y0 - 0.0105,  # Angled architectural cove reflector facet
        y_top=y_mount_top,
        mat_idx=mat_brass,
    )

    # 3. Twin rear riser stanchions tying cove channels strictly down to Loft floor Y = 3.2800 (24 tris)
    stanchion_top = deck_y0 - 0.0217
    _add_box_three(bm, x_out_w, bx_in_w, loft_y, stanchion_top, -2.852, -2.828, mat_idx=mat_steel)
    _add_box_three(bm, bx_in_e, x_out_e, loft_y, stanchion_top, -2.852, -2.828, mat_idx=mat_steel)

    # 4. Rear floor-anchored architectural plinth cove rail & brushed-brass inlay at Y = 3.2800 (24 tris)
    rail_x0 = bx_in_w + 0.0005
    rail_x1 = bx_in_e - 0.0005
    _add_box_three(bm, rail_x0, rail_x1, loft_y, loft_y + 0.016, -2.850, -2.830, mat_idx=mat_steel)
    _add_box_three(bm, rail_x0 + 0.002, rail_x1 - 0.002, loft_y + 0.0162, loft_y + 0.023, -2.846, -2.834, mat_idx=mat_brass)


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, Any],
    materials: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Build Loft King Bed boutique bedding layers and recessed plinth light-cove trim."""
    parent = _ensure_cabin_static_group(groups)
    params = _extract_bed_params(layout)

    m_ivory = _resolve_material("Mat_Int_Linen_Ivory", materials)
    m_oatmeal = _resolve_material("Mat_Int_Linen_Oatmeal", materials)
    m_sage = _resolve_material("Mat_Int_Linen_Sage", materials)
    m_charcoal = _resolve_material("Mat_Int_Boucle_Charcoal", materials)
    m_camel = _resolve_material("Mat_Int_Throw_Camel", materials)
    m_cognac = _resolve_material("Mat_Int_Pillow_Cognac", materials)
    m_steel = _resolve_material("Mat_Int_Steel_Blackened", materials)
    m_brass = _resolve_material("Mat_Int_Brass_Brushed", materials)

    # 1. Merged smooth-shaded soft goods mesh (`CD_16_Loft_Bedding_Craft`)
    bm_soft = bmesh.new()
    soft_mats = [m_ivory, m_oatmeal, m_sage, m_charcoal, m_camel, m_cognac]
    _build_top_sheet_turnback_cuff(bm_soft, params, mat_ivory=0, mat_oatmeal=1, mat_sage=2)
    _build_lumbar_bolster_pillow(bm_soft, params, mat_body=3, mat_piping=0)
    _build_ribbed_knit_bed_runner(bm_soft, params, mat_camel=4, mat_cognac=5)
    obj_soft = _finalize_bmesh_object(bm_soft, "CD_16_Loft_Bedding_Craft", soft_mats, parent, smooth=True)

    # 2. Merged flat-shaded recessed metalwork mesh (`CD_16_Bed_Plinth_Cove`)
    bm_cove = bmesh.new()
    cove_mats = [m_steel, m_brass]
    _build_bed_plinth_cove_trim(bm_cove, params, mat_steel=0, mat_brass=1)
    obj_cove = _finalize_bmesh_object(bm_cove, "CD_16_Bed_Plinth_Cove", cove_mats, parent, smooth=False)

    created = [obj_soft, obj_cove]
    total_tris = sum(_count_tris(o) for o in created)
    used_mats = sorted({m.name for o in created for m in o.data.materials if m is not None})

    return {
        "module": MODULE_NAME,
        "objects": [o.name for o in created],
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Verification Harness
# ---------------------------------------------------------------------------


def _world_bbox_three(objs: Sequence[bpy.types.Object]) -> tuple[list[float], list[float]]:
    pts: list[tuple[float, float, float]] = []
    for obj in objs:
        mw = obj.matrix_world
        for v in obj.data.vertices:
            pts.append(_blender_to_three(mw @ v.co))
    return (
        [min(p[0] for p in pts), min(p[1] for p in pts), min(p[2] for p in pts)],
        [max(p[0] for p in pts), max(p[1] for p in pts), max(p[2] for p in pts)],
    )


def _signed_volume_check(obj: bpy.types.Object) -> tuple[int, int]:
    """Verify outward normals and positive signed volume on every closed connected shell."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    zero_normals = sum(1 for f in bm.faces if f.normal.length < 1e-6)
    visited: set[int] = set()
    neg_shells = 0
    for f in bm.faces:
        if f.index in visited:
            continue
        stack = [f]
        comp: list[bmesh.types.BMFace] = []
        visited.add(f.index)
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited:
                        visited.add(nf.index)
                        stack.append(nf)
        # Signed volume of closed component (6 * V = sum v0 . (v1 x v2))
        vol6 = 0.0
        for cf in comp:
            verts = [v.co for v in cf.verts]
            v0 = verts[0]
            for k in range(1, len(verts) - 1):
                vol6 += v0.dot(verts[k].cross(verts[k + 1]))
        if vol6 <= 0.0:
            neg_shells += 1
    bm.free()
    return zero_normals, neg_shells


def _run_standalone_verification() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    layout: dict[str, Any] = {}
    if layout_path.is_file():
        layout = json.loads(layout_path.read_text(encoding="utf-8"))

    static_grp = bpy.data.objects.new("Cabin_Static", None)
    static_grp.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(static_grp)

    res = build_detail(layout, {"Cabin_Static": static_grp}, None)
    bpy.context.view_layer.update()

    assert res["module"] == MODULE_NAME, f"Unexpected module: {res['module']}"
    objs = [bpy.data.objects[name] for name in res["objects"]]
    assert 1 <= len(objs) <= 2, f"Expected 1-2 merged meshes, got {len(objs)}"

    total_tris = 0
    for obj in objs:
        assert obj.name.startswith("CD_16_"), f"Bad object name: {obj.name}"
        assert obj.parent is static_grp, f"{obj.name} must be parented to Cabin_Static"
        assert len(obj.data.uv_layers) >= 1 and obj.data.uv_layers[0].name == "UVMap", (
            f"{obj.name} missing UVMap"
        )
        uv0 = obj.data.uv_layers[0]
        assert len(uv0.data) > 0, f"{obj.name} empty UVMap"
        us = [d.uv.x for d in uv0.data]
        vs = [d.uv.y for d in uv0.data]
        assert all(math.isfinite(u) and math.isfinite(v) for u, v in zip(us, vs)), (
            f"{obj.name} has non-finite UVs"
        )
        assert (max(us) - min(us)) > 1e-4 and (max(vs) - min(vs)) > 1e-4, (
            f"{obj.name} degenerate UVMap"
        )

        zero_n, neg_shells = _signed_volume_check(obj)
        assert zero_n == 0, f"{obj.name} has {zero_n} zero-length face normals"
        assert neg_shells == 0, f"{obj.name} has {neg_shells} inverted/non-positive-volume shells"

        tris = _count_tris(obj)
        total_tris += tris
        omin, omax = _world_bbox_three([obj])
        print(
            f"  - {obj.name:26s}: {tris:4d} tris | "
            f"X[{omin[0]:.3f}..{omax[0]:.3f}] Y[{omin[1]:.3f}..{omax[1]:.3f}] Z[{omin[2]:.3f}..{omax[2]:.3f}] | "
            f"mats={[m.name for m in obj.data.materials]}"
        )

    assert total_tris == res["triangles"], f"Reported tris {res['triangles']} != actual {total_tris}"
    assert 350 <= total_tris <= 650, f"Total tris {total_tris} outside hard budget [350..650]"

    # Verify lean standalone Principled BSDF materials (Coat=0, Sheen=0, Specular IOR=0.5)
    for mat in bpy.data.materials:
        if mat.node_tree is None:
            continue
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        assert bsdf is not None, f"Material {mat.name} missing Principled BSDF"
        assert bsdf.inputs["Coat Weight"].default_value <= 1e-5, f"{mat.name} Coat Weight != 0"
        assert bsdf.inputs["Sheen Weight"].default_value <= 1e-5, f"{mat.name} Sheen Weight != 0"
        assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) <= 1e-5, (
            f"{mat.name} Specular IOR Level != 0.5"
        )

    bmin, bmax = _world_bbox_three(objs)
    loft_y = _extract_bed_params(layout)["loft_y"]
    assert abs(bmin[1] - loft_y) <= 1e-4, f"Not grounded at loft floor Y={loft_y}: minY={bmin[1]:.5f}"
    assert 1.51 <= bmin[0] and bmax[0] <= 3.29, f"X bounds outside Furn_Loft_Bed: [{bmin[0]:.3f}..{bmax[0]:.3f}]"
    assert -2.92 <= bmin[2] and bmax[2] <= -0.82, f"Z bounds outside Furn_Loft_Bed: [{bmin[2]:.3f}..{bmax[2]:.3f}]"

    print(
        f"[{MODULE_NAME}] VERIFIED OK | total_tris={total_tris} | "
        f"bbox_three_min=({bmin[0]:.4f}, {bmin[1]:.4f}, {bmin[2]:.4f}) | "
        f"bbox_three_max=({bmax[0]:.4f}, {bmax[1]:.4f}, {bmax[2]:.4f}) | "
        f"materials={len(res['materials'])}"
    )


if __name__ == "__main__":
    _run_standalone_verification()
