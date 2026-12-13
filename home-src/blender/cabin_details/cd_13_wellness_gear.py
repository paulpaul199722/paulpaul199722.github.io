#!/usr/bin/env python3
"""Blender 5.3 Wellness Corner & Study Wall-Clock Architectural Micro-Details (`cd_13_wellness_gear`).

Builds two cleanly merged static meshes under `groups["Cabin_Static"]` strictly within
the 350..650 triangle budget and zero-material-bloat contract:
1. `CD_13_Wellness_Gear` (floor-grounded Wellness corner upgrades):
   - Beveled matte-rubber kettlebell landing pad beside `Prop_Dumbbells` kettlebell (`Y = 0.280`)
   - Insulated brushed-steel Nordic water bottle w/ brass screw cap & carry loop (`Y = 0.295`)
   - Coiled matte-rubber jump rope w/ turned walnut & saddle-leather handles on mat corner (`Y = 0.295`)
   - Sculpted peanut dual-ball mobility massage ball beside yoga mat (`Y = 0.280`)
   - Slatted oiled-oak towel basket w/ rolled charcoal & oatmeal towels beside bench/rack (`Y = 0.295`)
2. `CD_13_Clock_Escutcheon` (Study West wall framing around `Prop_Wall_Clock`):
   - Flush stepped blackened-steel & brushed-brass architectural mounting escutcheon ring
     framing `[0.745, 1.88, -0.68]` at `r >= 0.222m` without touching `Prop_Wall_Clock` or hands.

Public entrypoint:
    def build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict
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


MODULE_NAME = "cd_13_wellness_gear"
MIN_TRIS = 350
MAX_TRIS = 650


# ---------------------------------------------------------------------------
# Coordinate & Color Utilities
# ---------------------------------------------------------------------------


def three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert canonical Three.js (x, y, z) [+Y up, +Z front] to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def blender_to_three(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        float(alpha),
    )


# ---------------------------------------------------------------------------
# Material Resolution (Reuse Existing Standard Materials or Lightweight Fallback)
# ---------------------------------------------------------------------------

_MATERIAL_SPECS: dict[str, tuple[tuple[str, ...], str, float, float]] = {
    "Mat_Int_Rubber_Mat": (("rubber_mat",), "#1c1e23", 0.82, 0.0),
    "Mat_Int_Steel_Blackened": (("steel_black",), "#1b1d22", 0.28, 0.86),
    "Mat_Int_Steel_Brushed": (("steel_brushed",), "#a6acb4", 0.28, 0.92),
    "Mat_Int_Brass_Brushed": (("brass", "brushed_brass"), "#c99b56", 0.28, 0.92),
    "Mat_Int_Oak_Oiled": (("oak_oiled",), "#a47f56", 0.42, 0.0),
    "Mat_Int_Walnut_Oiled": (("walnut",), "#5c3b23", 0.42, 0.0),
    "Mat_Int_Saddle_Leather": (("saddle_leather",), "#6b3f24", 0.36, 0.0),
    "Mat_Int_Foam_Slate": (("foam_slate",), "#3e4853", 0.84, 0.0),
    "Mat_Int_Towel_Charcoal": (("towel_charcoal",), "#2d3138", 0.88, 0.0),
    "Mat_Int_Linen_Oatmeal": (("linen_oatmeal",), "#c2b9ac", 0.86, 0.0),
}


def _resolve_material(
    mat_name: str,
    materials: dict[str, Any] | None,
) -> bpy.types.Material:
    """Reuse an existing scene/palette material or create a lightweight Principled BSDF fallback."""
    aliases, hex_color, roughness, metallic = _MATERIAL_SPECS[mat_name]

    if isinstance(materials, dict):
        for key in (mat_name, *aliases):
            cand = materials.get(key)
            if isinstance(cand, bpy.types.Material):
                return cand

    existing = bpy.data.materials.get(mat_name)
    if existing is not None:
        return existing

    mat = bpy.data.materials.new(name=mat_name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    bsdf.inputs["Base Color"].default_value = _hex_to_linear_rgba(hex_color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Coat Weight"].default_value = 0.0
    bsdf.inputs["Sheen Weight"].default_value = 0.0
    bsdf.inputs["Specular IOR Level"].default_value = 0.5
    return mat


# ---------------------------------------------------------------------------
# Pure BMesh Architectural Sculpting Primitives
# ---------------------------------------------------------------------------


def _apply_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Create meter-scale triplanar box-projected `UVMap`."""
    uv_layer = mesh.uv_layers.get("UVMap") or mesh.uv_layers.new(name="UVMap")
    uv_data = uv_layer.data
    verts = mesh.vertices
    for poly in mesh.polygons:
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for loop_idx in poly.loop_indices:
            co = verts[mesh.loops[loop_idx].vertex_index].co
            if nz >= nx and nz >= ny:
                uv_data[loop_idx].uv = (co.x * scale, co.y * scale)
            elif nx >= ny:
                uv_data[loop_idx].uv = (co.y * scale, co.z * scale)
            else:
                uv_data[loop_idx].uv = (co.x * scale, co.z * scale)


def _finalize_mesh_object(
    bm: bmesh.types.BMesh,
    name: str,
    mats: list[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    location: Vector | tuple[float, float, float] = (0.0, 0.0, 0.0),
    smooth: bool = True,
    recalc_normals: bool = True,
) -> bpy.types.Object:
    """Recalculate outward normals, generate UVMap, build Object, and parent to `Cabin_Static`."""
    if recalc_normals:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for m in mats:
        mesh.materials.append(m)

    _apply_box_uv(mesh, scale=1.0)
    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [smooth] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


def _bm_add_box(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    center: tuple[float, float, float],
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    prev = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    sx, sy, sz = size
    for v in ret["verts"]:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=ret["verts"])
    faces = [f for f in bm.faces if f not in prev and f.is_valid]
    for f in faces:
        f.material_index = mat_idx
    return faces


def _bm_add_cylinder(
    bm: bmesh.types.BMesh,
    radius1: float,
    radius2: float,
    depth: float,
    center: tuple[float, float, float],
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    segments: int = 8,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    prev = set(bm.faces)
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius1,
        radius2=radius2,
        depth=depth,
    )
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=ret["verts"])
    faces = [f for f in bm.faces if f not in prev and f.is_valid]
    for f in faces:
        f.material_index = mat_idx
    return faces


def _bm_add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: list[tuple[float, float]],
    center: tuple[float, float, float],
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    segments: int = 8,
    cap_bottom: bool = True,
    cap_top: bool = True,
    span_mats: list[int] | None = None,
    cap_bot_mat: int | None = None,
    cap_top_mat: int | None = None,
    default_mat: int = 0,
) -> list[bmesh.types.BMFace]:
    """Revolve a (radius, z) profile around local +Z with optional per-span material indices."""
    prev = set(bm.faces)
    rings: list[list[bmesh.types.BMVert]] = []
    for r, z in profile_rz:
        rad = max(float(r), 1e-4)
        row: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = (2.0 * math.pi * s) / segments
            row.append(bm.verts.new((math.cos(ang) * rad, math.sin(ang) * rad, float(z))))
        rings.append(row)

    for ri in range(len(rings) - 1):
        r0 = rings[ri]
        r1 = rings[ri + 1]
        mi = span_mats[ri] if span_mats and ri < len(span_mats) else default_mat
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mi

    if cap_bottom and rings:
        f_bot = bm.faces.new(list(reversed(rings[0])))
        f_bot.material_index = default_mat if cap_bot_mat is None else cap_bot_mat
    if cap_top and rings:
        f_top = bm.faces.new(list(rings[-1]))
        f_top.material_index = default_mat if cap_top_mat is None else cap_top_mat

    new_fs = [f for f in bm.faces if f not in prev and f.is_valid]
    all_v = list({v for f in new_fs for v in f.verts})
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=all_v)
    return new_fs


def _bm_add_spline_tube(
    bm: bmesh.types.BMesh,
    points: list[Vector],
    radius: float,
    *,
    segments: int = 4,
    cap_ends: bool = True,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Sweep a continuous closed manifold tube along a 3D polyline using parallel transport."""
    if len(points) < 2:
        return []
    prev = set(bm.faces)
    n_pts = len(points)
    tangents: list[Vector] = []
    for i in range(n_pts):
        if i == 0:
            t = points[1] - points[0]
        elif i == n_pts - 1:
            t = points[-1] - points[-2]
        else:
            t = (points[i + 1] - points[i]).normalized() + (points[i] - points[i - 1]).normalized()
        if t.length < 1e-6:
            t = Vector((0.0, 0.0, 1.0))
        tangents.append(t.normalized())

    up_ref = Vector((0.0, 0.0, 1.0)) if abs(tangents[0].z) < 0.9 else Vector((1.0, 0.0, 0.0))
    normal = tangents[0].cross(up_ref).normalized()
    binormal = tangents[0].cross(normal).normalized()

    rings: list[list[bmesh.types.BMVert]] = []
    for i, pt in enumerate(points):
        if i > 0:
            q = tangents[i - 1].rotation_difference(tangents[i])
            normal = (q @ normal).normalized()
            binormal = tangents[i].cross(normal).normalized()
        ring: list[bmesh.types.BMVert] = []
        for s in range(segments):
            # Align s = segments-1 (or -pi/2) to -binormal so horizontal tubes sit flush on floor
            ang = (2.0 * math.pi * s) / segments - math.pi * 0.5
            offset = (normal * math.cos(ang) + binormal * math.sin(ang)) * radius
            ring.append(bm.verts.new(pt + offset))
        rings.append(ring)

    for i in range(n_pts - 1):
        r0 = rings[i]
        r1 = rings[i + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))

    if cap_ends:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(list(rings[-1]))

    new_fs = [f for f in bm.faces if f not in prev and f.is_valid]
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _bm_add_rect_collar(
    bm: bmesh.types.BMesh,
    outer_x: float,
    outer_y: float,
    wall_t: float,
    height_z: float,
    center: tuple[float, float, float],
    *,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Build a watertight hollow rectangular slat ring (32 tris)."""
    prev = set(bm.faces)
    ox, oy, hz = outer_x * 0.5, outer_y * 0.5, height_z * 0.5
    ix, iy = max(ox - wall_t, 1e-3), max(oy - wall_t, 1e-3)
    cx, cy, cz = center

    o_pts = [(-ox, -oy), (+ox, -oy), (+ox, +oy), (-ox, +oy)]
    i_pts = [(-ix, -iy), (+ix, -iy), (+ix, +iy), (-ix, +iy)]

    ob = [bm.verts.new((cx + px, cy + py, cz - hz)) for px, py in o_pts]
    ot = [bm.verts.new((cx + px, cy + py, cz + hz)) for px, py in o_pts]
    ib = [bm.verts.new((cx + px, cy + py, cz - hz)) for px, py in i_pts]
    it = [bm.verts.new((cx + px, cy + py, cz + hz)) for px, py in i_pts]

    for k in range(4):
        kn = (k + 1) % 4
        bm.faces.new((ob[k], ob[kn], ot[kn], ot[k]))  # outer wall
        bm.faces.new((it[k], it[kn], ib[kn], ib[k]))  # inner wall
        bm.faces.new((ot[k], ot[kn], it[kn], it[k]))  # top rim
        bm.faces.new((ib[k], ib[kn], ob[kn], ob[k]))  # bottom rim

    new_fs = [f for f in bm.faces if f not in prev and f.is_valid]
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


# ---------------------------------------------------------------------------
# Sub-Builders for the 6 Architectural Wellness & Clock Details
# ---------------------------------------------------------------------------


def _add_kettlebell_landing_pad(
    bm: bmesh.types.BMesh,
    floor_y: float,
    mat_rubber: int,
    mat_brass: int,
) -> None:
    """1. Beveled matte-rubber kettlebell landing pad beside `Prop_Dumbbells` kettlebell (Y=0.28).

    Placed at Three.js X:[2.30, 2.57], Z:[0.545, 0.710], strictly clear of:
    - Wall_Interior_Study_Wellness baseboard (Z=0.530, 15mm clear)
    - Prop_Dumbbells kettlebell (X>=2.592, 22mm clear)
    - Wellness_Training_Mat (Z>=0.720, 10mm clear)
    - Portal_Study_Wellness_Corridor (X<=2.150, 150mm clear)
    """
    cx, cz = 2.435, 0.6275
    hx, hz = 0.135, 0.0825
    cham = 0.020
    bev_in = 0.009
    pad_h = 0.014

    def octagon_pts(x_half: float, z_half: float, c_cut: float) -> list[tuple[float, float]]:
        return [
            (cx - x_half + c_cut, cz - z_half),
            (cx + x_half - c_cut, cz - z_half),
            (cx + x_half, cz - z_half + c_cut),
            (cx + x_half, cz + z_half - c_cut),
            (cx + x_half - c_cut, cz + z_half),
            (cx - x_half + c_cut, cz + z_half),
            (cx - x_half, cz + z_half - c_cut),
            (cx - x_half, cz - z_half + c_cut),
        ]

    bot_xz = octagon_pts(hx, hz, cham)
    top_xz = octagon_pts(hx - bev_in, hz - bev_in, max(cham - 0.004, 0.006))

    v_bot = [bm.verts.new(three_to_blender((px, floor_y, pz))) for px, pz in bot_xz]
    v_top = [bm.verts.new(three_to_blender((px, floor_y + pad_h, pz))) for px, pz in top_xz]

    for k in range(8):
        kn = (k + 1) % 8
        f_side = bm.faces.new((v_bot[kn], v_bot[k], v_top[k], v_top[kn]))
        f_side.material_index = mat_rubber

    f_bot = bm.faces.new(list(v_bot))
    f_bot.material_index = mat_rubber
    f_top = bm.faces.new(list(reversed(v_top)))
    f_top.material_index = mat_rubber

    # Crisp brushed-brass corner spec badge inlaid cleanly atop beveled rubber pad
    _bm_add_box(
        bm,
        (0.036, 0.015, 0.0025),
        center=tuple(three_to_blender((cx + 0.082, floor_y + pad_h + 0.00125, cz + 0.044))),
        mat_idx=mat_brass,
    )


def _add_nordic_water_bottle(
    bm: bmesh.types.BMesh,
    mat_top_y: float,
    mat_steel: int,
    mat_brass: int,
) -> None:
    """2. Insulated brushed-steel Nordic water bottle w/ flared brass cap & carry loop (Y=0.295)."""
    bx, bz = 2.78, 1.04
    base_bl = three_to_blender((bx, mat_top_y, bz))
    yaw = math.radians(24.0)

    # Continuous 4-span S=8 lathe: chamfered foot -> cylinder -> shoulder -> brass screw cap
    profile = [
        (0.032, 0.000),
        (0.037, 0.009),
        (0.037, 0.168),
        (0.024, 0.198),
        (0.0255, 0.222),
    ]
    _bm_add_lathe(
        bm,
        profile,
        center=tuple(base_bl),
        rot=(0.0, 0.0, yaw),
        segments=8,
        span_mats=[mat_steel, mat_steel, mat_steel, mat_brass],
        cap_bot_mat=mat_steel,
        cap_top_mat=mat_brass,
    )

    # Brushed-brass carry loop arch anchored cleanly into top of screw cap
    rot_m = Euler((0.0, 0.0, yaw), "XYZ").to_matrix()
    loop_pts = [
        base_bl + rot_m @ Vector((-0.0135, 0.0, 0.219)),
        base_bl + rot_m @ Vector((-0.0145, 0.0, 0.241)),
        base_bl + rot_m @ Vector((+0.0145, 0.0, 0.241)),
        base_bl + rot_m @ Vector((+0.0135, 0.0, 0.219)),
    ]
    _bm_add_spline_tube(bm, loop_pts, 0.0036, segments=3, cap_ends=True, mat_idx=mat_brass)


def _add_coiled_jump_rope(
    bm: bmesh.types.BMesh,
    mat_top_y: float,
    mat_rubber: int,
    mat_walnut: int,
    mat_leather: int,
    mat_brass: int,
) -> None:
    """3. Coiled matte-rubber jump rope w/ turned walnut & saddle-leather handles on NW mat corner."""
    r_cord = 0.0040

    # 11-point (10-segment) smooth circular-organic coil on mat_top_y, rising smoothly at crossover
    rope_three = [
        (2.582, mat_top_y + r_cord, 0.986),
        (2.608, mat_top_y + r_cord, 0.946),
        (2.592, mat_top_y + r_cord, 0.900),
        (2.548, mat_top_y + r_cord, 0.876),
        (2.494, mat_top_y + r_cord, 0.882),
        (2.452, mat_top_y + r_cord, 0.916),
        (2.440, mat_top_y + r_cord, 0.966),
        (2.464, mat_top_y + r_cord, 1.014),
        (2.512, mat_top_y + r_cord + 0.004, 1.036),
        (2.564, mat_top_y + r_cord + 0.008, 1.022),
        (2.562, mat_top_y + r_cord + 0.004, 1.044),
    ]
    rope_pts = [three_to_blender(p) for p in rope_three]
    _bm_add_spline_tube(bm, rope_pts, r_cord, segments=3, cap_ends=True, mat_idx=mat_rubber)

    # Two turned oiled-walnut & saddle-leather handles resting flush on mat_top_y
    r_handle = 0.0110
    handle_specs = [
        ((2.582, 0.986), (0.94, 0.34)),
        ((2.562, 1.044), (0.86, 0.51)),
    ]
    h_profile = [
        (0.0078, 0.000),
        (0.0108, 0.070),
        (0.0112, 0.106),
    ]
    for (tx, tz), (dx, dz) in handle_specs:
        d_len = math.hypot(dx, dz)
        ux, uz = dx / d_len, dz / d_len
        start_bl = three_to_blender((tx, mat_top_y + r_handle, tz))
        dir_bl = Vector((ux, -uz, 0.0)).normalized()
        q = Vector((0.0, 0.0, 1.0)).rotation_difference(dir_bl)
        eul = q.to_euler("XYZ")
        _bm_add_lathe(
            bm,
            h_profile,
            center=tuple(start_bl),
            rot=(eul.x, eul.y, eul.z),
            segments=5,
            span_mats=[mat_leather, mat_walnut],
            cap_bot_mat=mat_brass,
            cap_top_mat=mat_walnut,
        )


def _add_peanut_massage_ball(
    bm: bmesh.types.BMesh,
    floor_y: float,
    mat_foam: int,
) -> None:
    """4. Dual-ball peanut mobility massage ball resting flush on oak floor beside yoga mat."""
    px, pz = 2.25, 1.18
    r_ball = 0.033
    yaw = math.radians(22.0)
    center_bl = three_to_blender((px, floor_y + r_ball, pz))

    # Continuous 4-span S=8 peanut lathe revolved along local +Z, laid flat via X=+90 deg + yaw
    peanut_profile = [
        (0.015, -0.058),
        (r_ball, -0.030),
        (0.019, 0.000),
        (r_ball, +0.030),
        (0.015, +0.058),
    ]
    _bm_add_lathe(
        bm,
        peanut_profile,
        center=tuple(center_bl),
        rot=(math.radians(90.0), 0.0, yaw),
        segments=8,
        default_mat=mat_foam,
    )


def _add_slatted_towel_basket(
    bm: bmesh.types.BMesh,
    mat_top_y: float,
    mat_oak: int,
    mat_towel_charcoal: int,
    mat_linen_oatmeal: int,
) -> None:
    """5. Slatted oiled-oak towel basket w/ rolled charcoal & oatmeal towels beside bench & rack."""
    bx, bz = 3.71, 1.155
    w_x, d_z = 0.256, 0.236
    base_h = 0.014
    post_h = 0.232
    post_w = 0.022
    wall_t = 0.012

    base_bl = three_to_blender((bx, mat_top_y, bz))

    # Solid oak floor tray flush at mat_top_y = 0.295
    _bm_add_box(
        bm,
        (w_x, d_z, base_h),
        center=(base_bl.x, base_bl.y, base_bl.z + base_h * 0.5),
        mat_idx=mat_oak,
    )

    # 4 proud corner stiles (1mm step proud of slat bands eliminates coplanar z-fighting)
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            _bm_add_box(
                bm,
                (post_w, post_w, post_h),
                center=(
                    base_bl.x + sx * (w_x * 0.5 - post_w * 0.5 + 0.001),
                    base_bl.y + sy * (d_z * 0.5 - post_w * 0.5 + 0.001),
                    base_bl.z + base_h + post_h * 0.5,
                ),
                mat_idx=mat_oak,
            )

    # Two horizontal wrap-around oak slat bands leaving clean open architectural reveals
    _bm_add_rect_collar(
        bm,
        w_x,
        d_z,
        wall_t,
        0.056,
        center=(base_bl.x, base_bl.y, base_bl.z + base_h + 0.072),
        mat_idx=mat_oak,
    )
    _bm_add_rect_collar(
        bm,
        w_x,
        d_z,
        wall_t,
        0.056,
        center=(base_bl.x, base_bl.y, base_bl.z + base_h + post_h - 0.028),
        mat_idx=mat_oak,
    )

    # Two rolled gym towels resting flush inside on basket floor (base_bl.z + base_h)
    tray_floor_z = base_bl.z + base_h
    towel_specs = [
        # (dx_bl, dy_bl, radius, length, tilt_y_deg, tilt_x_deg, mat_idx)
        (-0.044, -0.015, 0.041, 0.285, -9.0, 4.0, mat_towel_charcoal),
        (+0.045, +0.017, 0.039, 0.268, +10.5, -5.0, mat_linen_oatmeal),
    ]
    for dx, dy, rad, t_len, ty_deg, tx_deg, mi in towel_specs:
        tilt_rad = math.hypot(math.radians(ty_deg), math.radians(tx_deg))
        cz = tray_floor_z + (t_len * 0.5) * math.cos(tilt_rad) + rad * math.sin(tilt_rad) + 0.001
        _bm_add_cylinder(
            bm,
            rad,
            rad,
            t_len,
            center=(base_bl.x + dx, base_bl.y + dy, cz),
            rot=(math.radians(tx_deg), math.radians(ty_deg), 0.0),
            segments=6,
            mat_idx=mi,
        )


def _build_clock_escutcheon(
    layout: dict[str, Any],
    static_grp: bpy.types.Object,
    mat_brass: bpy.types.Material,
    mat_steel_black: bpy.types.Material,
) -> bpy.types.Object:
    """6. Precision flush stepped shadow-bezel & brass escutcheon framing `Prop_Wall_Clock`.

    Strictly mounted flush against Study West Spine Wall (`X = 0.7202`), radially clear
    (`r >= 0.2265m`, apothem `>= 0.2221m > 0.220m`) of `Wall_Clock_Case`, and recessed
    `>= 20mm` behind `Clock_Hand_*` without modifying `Prop_Wall_Clock`.
    """
    clock_pivot = (0.745, 1.88, -0.68)
    for item in layout.get("props", []):
        if isinstance(item, dict) and item.get("nodeName") == "Prop_Wall_Clock":
            p = item.get("position")
            if isinstance(p, (list, tuple)) and len(p) >= 3:
                clock_pivot = (float(p[0]), float(p[1]), float(p[2]))
            break

    wall_x_east = 0.720
    for w in layout.get("architecture", {}).get("walls", []):
        if isinstance(w, dict) and w.get("id") == "Wall_Interior_Spine_Ground":
            wmax = w.get("box", {}).get("max")
            if isinstance(wmax, (list, tuple)) and len(wmax) >= 1:
                wall_x_east = float(wmax[0])
            break

    mount_x = wall_x_east + 0.0002
    center_bl = three_to_blender((mount_x, clock_pivot[1], clock_pivot[2]))

    # 24-segment closed 3-point stepped shadow-brass escutcheon cross-section around +X_bl:
    # Build closed watertight manifold first so `recalc_face_normals` guarantees outward
    # orientation, then split the 3 concentric crease loops so circumferential shading is
    # silky smooth while bevel transitions stay razor-crisp (zero extra triangles!).
    # Apothem at S=24: 0.2230 * cos(pi/24) = 0.2211m > 0.220m Wall_Clock_Case outer radius!
    segments = 24
    ring_prof = [
        (0.2230, 0.0000),  # inner wall contact flush on cedar spine wall
        (0.2285, 0.0075),  # blackened-steel shadow reveal crown
        (0.2385, 0.0000),  # subtle brushed-brass architectural mounting escutcheon flange
    ]

    bm = bmesh.new()
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, x_off in ring_prof:
        row: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = (2.0 * math.pi * s) / segments
            row.append(bm.verts.new((x_off, math.cos(ang) * rad, math.sin(ang) * rad)))
        rings.append(row)

    # 0 = mat_brass, 1 = mat_steel_black
    edge_mats = [1, 0, 1]
    for ei in range(3):
        r0 = rings[ei]
        r1 = rings[(ei + 1) % 3]
        mi = edge_mats[ei]
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mi

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    crease_edges = list({
        e
        for r in rings
        for s in range(segments)
        for e in r[s].link_edges
        if e.other_vert(r[s]) in r
    })
    bmesh.ops.split_edges(bm, edges=crease_edges)

    return _finalize_mesh_object(
        bm,
        "CD_13_Clock_Escutcheon",
        [mat_brass, mat_steel_black],
        static_grp,
        location=center_bl,
        smooth=True,
        recalc_normals=False,
    )


# ---------------------------------------------------------------------------
# Public Module Entrypoint
# ---------------------------------------------------------------------------


def _resolve_mat_top_y(floor_y: float) -> float:
    """Read actual flat cork surface Y of `Wellness_Training_Mat` if present, else `floor_y + 0.015`."""
    mat_obj = bpy.data.objects.get("Wellness_Training_Mat")
    if mat_obj is not None and mat_obj.type == "MESH" and mat_obj.data is not None:
        mw = mat_obj.matrix_world
        ys: list[float] = []
        for v in mat_obj.data.vertices:
            tx, ty, tz = blender_to_three(mw @ v.co)
            if 2.70 <= tx <= 3.85 and 0.85 <= tz <= 1.25 and ty < floor_y + 0.04:
                ys.append(ty)
        if ys:
            return max(ys)
    return floor_y + 0.015


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    materials: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Build all Wellness corner & Study wall-clock micro-details under `groups['Cabin_Static']`."""
    static_grp = groups.get("Cabin_Static")
    if static_grp is None:
        raise RuntimeError("Missing required structural group `Cabin_Static` in groups dict.")

    arch = layout.get("architecture", {})
    floor_y = float(arch.get("groundFloorY", 0.28))
    mat_top_y = _resolve_mat_top_y(floor_y)

    mat_rubber = _resolve_material("Mat_Int_Rubber_Mat", materials)
    mat_steel_black = _resolve_material("Mat_Int_Steel_Blackened", materials)
    mat_steel_brushed = _resolve_material("Mat_Int_Steel_Brushed", materials)
    mat_brass = _resolve_material("Mat_Int_Brass_Brushed", materials)
    mat_oak = _resolve_material("Mat_Int_Oak_Oiled", materials)
    mat_walnut = _resolve_material("Mat_Int_Walnut_Oiled", materials)
    mat_leather = _resolve_material("Mat_Int_Saddle_Leather", materials)
    mat_foam = _resolve_material("Mat_Int_Foam_Slate", materials)
    mat_towel_charcoal = _resolve_material("Mat_Int_Towel_Charcoal", materials)
    mat_linen_oatmeal = _resolve_material("Mat_Int_Linen_Oatmeal", materials)

    # 1. Merged Wellness Gear mesh (`CD_13_Wellness_Gear`)
    gear_mats = [
        mat_rubber,         # 0
        mat_brass,          # 1
        mat_steel_brushed,  # 2
        mat_walnut,         # 3
        mat_leather,        # 4
        mat_foam,           # 5
        mat_oak,            # 6
        mat_towel_charcoal, # 7
        mat_linen_oatmeal,  # 8
    ]
    bm_gear = bmesh.new()
    _add_kettlebell_landing_pad(bm_gear, floor_y, mat_rubber=0, mat_brass=1)
    _add_nordic_water_bottle(bm_gear, mat_top_y, mat_steel=2, mat_brass=1)
    _add_coiled_jump_rope(bm_gear, mat_top_y, mat_rubber=0, mat_walnut=3, mat_leather=4, mat_brass=1)
    _add_peanut_massage_ball(bm_gear, floor_y, mat_foam=5)
    _add_slatted_towel_basket(bm_gear, mat_top_y, mat_oak=6, mat_towel_charcoal=7, mat_linen_oatmeal=8)

    gear_obj = _finalize_mesh_object(
        bm_gear,
        "CD_13_Wellness_Gear",
        gear_mats,
        static_grp,
        location=(0.0, 0.0, 0.0),
        smooth=True,
    )

    # 2. Architectural Wall Clock Escutcheon (`CD_13_Clock_Escutcheon`)
    clock_esc_obj = _build_clock_escutcheon(layout, static_grp, mat_brass, mat_steel_black)

    bpy.context.view_layer.update()

    created = [gear_obj, clock_esc_obj]
    total_tris = sum(
        sum(max(0, len(p.vertices) - 2) for p in o.data.polygons)
        for o in created
    )
    used_mats = sorted(
        {m.name for o in created for m in o.data.materials if m is not None}
    )

    return {
        "module": MODULE_NAME,
        "objects": [o.name for o in created],
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Test Harness
# ---------------------------------------------------------------------------


def _world_aabb_three(obj: bpy.types.Object) -> tuple[list[float], list[float]]:
    mw = obj.matrix_world
    mins = [1e9, 1e9, 1e9]
    maxs = [-1e9, -1e9, -1e9]
    for v in obj.data.vertices:
        tx, ty, tz = blender_to_three(mw @ v.co)
        mins[0] = min(mins[0], tx)
        mins[1] = min(mins[1], ty)
        mins[2] = min(mins[2], tz)
        maxs[0] = max(maxs[0], tx)
        maxs[1] = max(maxs[1], ty)
        maxs[2] = max(maxs[2], tz)
    return mins, maxs


def _run_self_test() -> None:
    blender_dir = Path(__file__).resolve().parent.parent
    layout_path = blender_dir / "cabin_layout.json"
    with open(layout_path, "r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    for gname in layout.get("structuralGroups", {"Cabin_Static": {}}).keys():
        emp = bpy.data.objects.new(gname, None)
        emp.location = Vector((0.0, 0.0, 0.0))
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    result = build_detail(layout, groups, materials=None)
    bpy.context.view_layer.update()

    errors: list[str] = []
    if result.get("module") != MODULE_NAME:
        errors.append(f"Unexpected module name: {result.get('module')}")

    obj_names = result.get("objects", [])
    if not (1 <= len(obj_names) <= 2):
        errors.append(f"Expected 1..2 merged meshes, got {len(obj_names)}: {obj_names}")

    total_tris = int(result.get("triangles", 0))
    if not (MIN_TRIS <= total_tris <= MAX_TRIS):
        errors.append(f"Triangle budget violated: {total_tris} not in [{MIN_TRIS}..{MAX_TRIS}]")

    checked_mats: set[str] = set()
    for oname in obj_names:
        if not oname.startswith("CD_13_"):
            errors.append(f"Object {oname} missing CD_13_ prefix")
        obj = bpy.data.objects.get(oname)
        if obj is None or obj.type != "MESH":
            errors.append(f"Missing mesh object: {oname}")
            continue
        if obj.parent != groups["Cabin_Static"]:
            errors.append(f"{oname} not parented to Cabin_Static")

        mesh = obj.data
        if mesh.uv_layers.get("UVMap") is None:
            errors.append(f"{oname} missing UVMap")
        else:
            us = [d.uv.x for d in mesh.uv_layers["UVMap"].data]
            vs = [d.uv.y for d in mesh.uv_layers["UVMap"].data]
            if not us or (max(us) - min(us) < 1e-4 and max(vs) - min(vs) < 1e-4):
                errors.append(f"{oname} UVMap is degenerate")

        for v in mesh.vertices:
            if any(math.isnan(c) or math.isinf(c) for c in v.co):
                errors.append(f"NaN/Inf vertex in {oname}")
                break

        for poly in mesh.polygons:
            if poly.area <= 1e-10 or poly.normal.length < 0.99:
                errors.append(f"Zero-area or invalid normal polygon in {oname}")
                break

        for mat in mesh.materials:
            if mat is None:
                errors.append(f"Empty material slot in {oname}")
                continue
            if mat.name in checked_mats:
                continue
            checked_mats.add(mat.name)
            nt = mat.node_tree
            if nt is None:
                errors.append(f"Material {mat.name} missing node_tree")
                continue
            node_types = {n.type for n in nt.nodes}
            if node_types != {"BSDF_PRINCIPLED", "OUTPUT_MATERIAL"}:
                errors.append(f"Fallback material {mat.name} has non-standard nodes: {sorted(node_types)}")
            bsdf = nt.nodes.get("Principled BSDF")
            if bsdf is None:
                errors.append(f"Material {mat.name} missing Principled BSDF")
            else:
                coat = float(bsdf.inputs["Coat Weight"].default_value)
                sheen = float(bsdf.inputs["Sheen Weight"].default_value)
                spec = float(bsdf.inputs["Specular IOR Level"].default_value)
                if abs(coat) > 1e-5 or abs(sheen) > 1e-5 or abs(spec - 0.5) > 1e-5:
                    errors.append(
                        f"Material {mat.name} BSDF spec violation: Coat={coat}, Sheen={sheen}, SpecIOR={spec}"
                    )

    # Spatial verification of Clock Escutcheon radial & X clearance vs Prop_Wall_Clock
    esc_obj = bpy.data.objects.get("CD_13_Clock_Escutcheon")
    if esc_obj is not None:
        mw = esc_obj.matrix_world
        min_rad = 1e9
        min_x = 1e9
        max_x = -1e9
        for v in esc_obj.data.vertices:
            tx, ty, tz = blender_to_three(mw @ v.co)
            min_rad = min(min_rad, math.hypot(ty - 1.88, tz + 0.68))
            min_x = min(min_x, tx)
            max_x = max(max_x, tx)
        if min_rad <= 0.221:
            errors.append(f"CD_13_Clock_Escutcheon inner radius {min_rad:.4f}m clips Prop_Wall_Clock (0.220m)")
        if min_x < 0.720 or max_x > 0.745:
            errors.append(f"CD_13_Clock_Escutcheon X=[{min_x:.4f}..{max_x:.4f}] violates wall/hands envelope")
        front_nxs = [p.normal.x for p in esc_obj.data.polygons if p.material_index == 0]
        if not front_nxs or min(front_nxs) <= 0.0:
            errors.append(f"CD_13_Clock_Escutcheon brass front normals not facing +X: min_nx={min(front_nxs) if front_nxs else None}")

    # Smoke-test glTF Y-up export
    tmp_glb = "/tmp/test_cd_13_wellness_gear_smoke.glb"
    try:
        bpy.ops.export_scene.gltf(
            filepath=tmp_glb,
            export_format="GLB",
            export_yup=True,
            export_texcoords=True,
            export_normals=True,
            export_materials="EXPORT",
            export_lights=False,
            export_cameras=False,
        )
        glb_bytes = os.path.getsize(tmp_glb)
    finally:
        if os.path.exists(tmp_glb):
            os.remove(tmp_glb)

    print("=== cd_13_wellness_gear.py Self-Test Summary ===")
    print(f"Module:       {result['module']}")
    print(f"Objects ({len(obj_names)}):  {obj_names}")
    print(f"Total Tris:   {total_tris} (budget {MIN_TRIS}..{MAX_TRIS})")
    print(f"Materials ({len(result['materials'])}): {result['materials']}")
    for oname in obj_names:
        o = bpy.data.objects.get(oname)
        if o is not None:
            bb_min, bb_max = _world_aabb_three(o)
            otris = sum(max(0, len(p.vertices) - 2) for p in o.data.polygons)
            print(
                f"  {oname:24s} ({otris:3d} tris): "
                f"Three Y-up AABB min={[round(x, 4) for x in bb_min]} max={[round(x, 4) for x in bb_max]}"
            )
    print(f"Smoke GLB:    {glb_bytes / 1024.0:.1f} KB")

    if errors:
        print("ERRORS FOUND:")
        for e in errors:
            print(f"  - {e}")
        raise SystemExit(1)

    print("ALL SELF-TEST ASSERTIONS PASSED!")


if __name__ == "__main__":
    _run_self_test()
