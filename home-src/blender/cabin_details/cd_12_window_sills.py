"""Minimalist Nordic curtain hardware and window-sill craft details (`cd_12_window_sills`).

Adds four architectural window & sill detail groups to the Living and Study zones:
  1. Recessed matte-black architectural curtain tracks with machined end-caps and
     brushed-brass carrier gliders tucked cleanly into the interior head transom
     reveals of `Win_West_Vinyl_Bay` and `Win_South_Living_StairBay`.
  2. Delicate brushed-brass curtain pull rod, weighted draw chain with plumb bob,
     and wall-mounted horn cleat on the cedar pier beside `Win_West_Vinyl_Bay`.
  3. Two miniature stoneware & terracotta herb/moss pots seated flush on the
     `Win_West_Vinyl_Bay` interior cedar sill (`Y = 0.420m`).
  4. Nordic FitzRoy teardrop storm glass on an oiled-walnut disc stand & brass
     cradle seated flush on the `Win_East_Study_Picture` interior sill (`Y = 0.950m`),
     with its translucent outer shell separated as `CD_12_StormGlass_Globe` under
     `groups["Window_Glass"]` (`Mat_Int_Glass_Carafe`) for clean UV2 bake exclusion.

Coordinate convention:
    Three.js (x, y, z) [+Y up, +X right, +Z front]
    -> Blender (x, -z, y) [+Z up, +X right, -Y front].

Public entrypoint:
    build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict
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


MODULE_NAME = "cd_12_window_sills"
MIN_TRIS = 350
MAX_TRIS = 650

# Canonical material specs (exact names + standalone fallback Principled BSDF defaults)
_MATERIAL_SPECS: dict[str, dict[str, Any]] = {
    "Mat_Anodized_Dark": {
        "aliases": ("anodized_dark",),
        "color": (0.088, 0.092, 0.105, 1.0),
        "metallic": 0.88,
        "roughness": 0.28,
        "alpha": 1.0,
    },
    "Mat_Int_Brass_Brushed": {
        "aliases": ("brass", "brushed_brass"),
        "color": (0.584, 0.328, 0.093, 1.0),
        "metallic": 0.92,
        "roughness": 0.28,
        "alpha": 1.0,
    },
    "Mat_Int_Ceramic_Matte_Stone": {
        "aliases": ("ceramic_matte_vase", "ceramic_stone"),
        "color": (0.565, 0.509, 0.439, 1.0),
        "metallic": 0.0,
        "roughness": 0.74,
        "alpha": 1.0,
    },
    "Mat_Int_Terracotta_Ribbed": {
        "aliases": ("terracotta_ribbed",),
        "color": (0.342, 0.093, 0.044, 1.0),
        "metallic": 0.0,
        "roughness": 0.78,
        "alpha": 1.0,
    },
    "Mat_Int_Foliage_Indoor": {
        "aliases": ("foliage_indoor", "botanical"),
        "color": (0.022, 0.058, 0.024, 1.0),
        "metallic": 0.0,
        "roughness": 0.34,
        "alpha": 1.0,
    },
    "Mat_Int_Soil_Dark": {
        "aliases": ("soil", "soil_dark"),
        "color": (0.018, 0.011, 0.007, 1.0),
        "metallic": 0.0,
        "roughness": 0.95,
        "alpha": 1.0,
    },
    "Mat_Int_Walnut_Oiled": {
        "aliases": ("walnut", "walnut_deep"),
        "color": (0.107, 0.044, 0.017, 1.0),
        "metallic": 0.0,
        "roughness": 0.42,
        "alpha": 1.0,
    },
    "Mat_Int_Porcelain_White": {
        "aliases": ("porcelain_white",),
        "color": (0.815, 0.784, 0.730, 1.0),
        "metallic": 0.0,
        "roughness": 0.22,
        "alpha": 1.0,
    },
    "Mat_Int_Glass_Carafe": {
        "aliases": ("glass_carafe",),
        "color": (0.694, 0.776, 0.823, 1.0),
        "metallic": 0.0,
        "roughness": 0.06,
        "alpha": 0.28,
    },
}


# ---------------------------------------------------------------------------
# Coordinate & Material Helpers
# ---------------------------------------------------------------------------


def t2b(pt: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) [+Y up, +Z front] to Blender (x, -z, y)."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def b2t(pt: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(pt[0]), float(pt[2]), -float(pt[1]))


def _set_bsdf_input(bsdf: bpy.types.Node, name: str, value: Any) -> None:
    inp = bsdf.inputs.get(name)
    if inp is not None:
        inp.default_value = value


def _resolve_material(
    materials: dict[str, Any] | None,
    mat_name: str,
) -> bpy.types.Material:
    """Reuse an existing scene/palette material or build a clean Principled BSDF fallback."""
    spec = _MATERIAL_SPECS[mat_name]
    if materials is not None:
        direct = materials.get(mat_name)
        if isinstance(direct, bpy.types.Material):
            return direct
        for alias in spec["aliases"]:
            cand = materials.get(alias)
            if isinstance(cand, bpy.types.Material):
                return cand

    existing = bpy.data.materials.get(mat_name)
    if existing is not None:
        return existing

    mat = bpy.data.materials.new(name=mat_name)
    if not mat.node_tree:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    _set_bsdf_input(bsdf, "Base Color", spec["color"])
    _set_bsdf_input(bsdf, "Metallic", spec["metallic"])
    _set_bsdf_input(bsdf, "Roughness", spec["roughness"])
    _set_bsdf_input(bsdf, "Coat Weight", 0.0)
    _set_bsdf_input(bsdf, "Sheen Weight", 0.0)
    _set_bsdf_input(bsdf, "Specular IOR Level", 0.5)
    _set_bsdf_input(bsdf, "Alpha", spec["alpha"])
    if spec["alpha"] < 0.999 and hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"
    return mat


def _find_wall_and_opening(
    layout: dict[str, Any],
    wall_id: str,
    opening_id: str,
) -> tuple[dict[str, Any], dict[str, Any]]:
    """Look up a wall and named opening from `layout['architecture']['walls']`."""
    for wall in layout["architecture"]["walls"]:
        if wall.get("id") == wall_id:
            for op in wall.get("openings", []):
                if op.get("id") == opening_id:
                    return wall, op
    raise KeyError(f"Opening '{opening_id}' not found on wall '{wall_id}'")


# ---------------------------------------------------------------------------
# BMesh Construction, Metric Box UV & Finalization
# ---------------------------------------------------------------------------


def _apply_metric_box_uv(bm: bmesh.types.BMesh, scale: float = 1.0) -> None:
    """Assign meter-scale triplanar box-projected UVs into `UVMap`."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                uv = (co.x * scale, co.y * scale)
            elif ax >= ay:
                uv = (co.y * scale, co.z * scale)
            else:
                uv = (co.x * scale, co.z * scale)
            loop[uv_layer].uv = uv


def _link_to_parent(obj: bpy.types.Object, parent: bpy.types.Object) -> bpy.types.Object:
    """Link object into parent's collection and assign parent."""
    target_col = parent.users_collection[0] if parent.users_collection else bpy.context.scene.collection
    if obj.name not in target_col.objects:
        target_col.objects.link(obj)
    obj.parent = parent
    return obj


def _finalize_bmesh(
    bm: bmesh.types.BMesh,
    name: str,
    mats: list[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    uv_scale: float = 1.0,
    smooth_faces: bool = False,
) -> bpy.types.Object:
    """Recalculate outward normals, assign metric UVMap, and create mesh object."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    _apply_metric_box_uv(bm, scale=uv_scale)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for mat in mats:
        mesh.materials.append(mat)
    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [smooth_faces] * len(mesh.polygons))
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    return _link_to_parent(obj, parent)


def _add_box_t(
    bm: bmesh.types.BMesh,
    tmin: Sequence[float],
    tmax: Sequence[float],
    mat_idx: int = 0,
    *,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Add an axis-aligned watertight box specified in Three.js world bounds."""
    bmin = Vector((float(tmin[0]), -float(tmax[2]), float(tmin[1])))
    bmax = Vector((float(tmax[0]), -float(tmin[2]), float(tmax[1])))
    dx, dy, dz = bmax.x - bmin.x, bmax.y - bmin.y, bmax.z - bmin.z
    if dx <= 1e-6 or dy <= 1e-6 or dz <= 1e-6:
        return []
    center = 0.5 * (bmin + bmax)
    xf = Matrix.Translation(center) @ Matrix.Diagonal((dx, dy, dz, 1.0))
    prev = set(bm.faces)
    bmesh.ops.create_cube(bm, size=1.0, matrix=xf)
    faces = [f for f in bm.faces if f not in prev]
    for f in faces:
        f.material_index = mat_idx
        f.smooth = smooth
    return faces


def _add_u_track_t(
    bm: bmesh.types.BMesh,
    axis: str,
    u0: float,
    u1: float,
    c_mid: float,
    y_top: float,
    width: float = 0.036,
    height: float = 0.020,
    cheek_t: float = 0.009,
    flange_t: float = 0.005,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Extrude a watertight 8-vertex downward-slotted U-channel curtain track along X or Z."""
    hw = width * 0.5
    y_bot = y_top - height
    y_inner = y_top - flange_t
    c_l_out, c_l_in = c_mid - hw, c_mid - hw + cheek_t
    c_r_in, c_r_out = c_mid + hw - cheek_t, c_mid + hw

    # 8-point U-section in (cross_coord, y)
    sec = [
        (c_l_out, y_top),
        (c_r_out, y_top),
        (c_r_out, y_bot),
        (c_r_in, y_bot),
        (c_r_in, y_inner),
        (c_l_in, y_inner),
        (c_l_in, y_bot),
        (c_l_out, y_bot),
    ]

    def mk(u: float, c: float, y: float) -> bmesh.types.BMVert:
        # axis=='z' wall faces ±Z so span u runs along X and depth c runs along Z;
        # axis=='x' wall faces ±X so span u runs along Z and depth c runs along X.
        if axis == "z":
            return bm.verts.new(t2b((u, y, c)))
        return bm.verts.new(t2b((c, y, u)))

    r0 = [mk(u0, c, y) for c, y in sec]
    r1 = [mk(u1, c, y) for c, y in sec]
    created: list[bmesh.types.BMFace] = []
    n = len(sec)
    for i in range(n):
        j = (i + 1) % n
        created.append(bm.faces.new((r0[i], r0[j], r1[j], r1[i])))

    # Decompose U-section end caps cleanly into 3 convex quads per end
    for r, rev in ((r0, True), (r1, False)):
        quads = [
            (r[0], r[5], r[6], r[7]),
            (r[0], r[1], r[4], r[5]),
            (r[1], r[2], r[3], r[4]),
        ]
        for q in quads:
            created.append(bm.faces.new(tuple(reversed(q)) if rev else q))

    for f in created:
        f.material_index = mat_idx
        f.smooth = False
    bmesh.ops.recalc_face_normals(bm, faces=created)
    return created


def _add_lathe_t(
    bm: bmesh.types.BMesh,
    profile_ry: Sequence[tuple[float, float]],
    base_three: Sequence[float],
    *,
    segments: int = 8,
    cap_bottom: bool = True,
    cap_top: bool = True,
    apex_y: float | None = None,
    mat_idx: int = 0,
    smooth_sides: bool = True,
) -> list[bmesh.types.BMFace]:
    """Revolve a `(radius, y_offset)` profile around Three.js +Y (Blender +Z)."""
    base_b = t2b(base_three)
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, dy in profile_ry:
        row: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = (2.0 * math.pi * s) / segments
            row.append(
                bm.verts.new(
                    (base_b.x + math.cos(ang) * rad, base_b.y + math.sin(ang) * rad, base_b.z + dy)
                )
            )
        rings.append(row)

    created: list[bmesh.types.BMFace] = []
    for ri in range(len(rings) - 1):
        ra, rb = rings[ri], rings[ri + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((ra[s], ra[sn], rb[sn], rb[s]))
            f.smooth = smooth_sides
            created.append(f)

    if cap_bottom and profile_ry[0][0] > 1e-5:
        fb = bm.faces.new(list(reversed(rings[0])))
        fb.smooth = False
        created.append(fb)

    if apex_y is not None:
        v_apex = bm.verts.new((base_b.x, base_b.y, base_b.z + apex_y))
        rt = rings[-1]
        for s in range(segments):
            sn = (s + 1) % segments
            ft = bm.faces.new((rt[s], rt[sn], v_apex))
            ft.smooth = smooth_sides
            created.append(ft)
    elif cap_top and profile_ry[-1][0] > 1e-5:
        ft = bm.faces.new(rings[-1])
        ft.smooth = False
        created.append(ft)

    for f in created:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=created)
    return created


def _add_cylinder_t(
    bm: bmesh.types.BMesh,
    p0_t: Sequence[float],
    p1_t: Sequence[float],
    r0: float,
    r1: float,
    *,
    segments: int = 6,
    mat_idx: int = 0,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Add a closed tapered cylinder between two Three.js endpoints."""
    a = t2b(p0_t)
    b = t2b(p1_t)
    delta = b - a
    length = delta.length
    if length < 1e-6:
        return []
    rot_q = Vector((0.0, 0.0, 1.0)).rotation_difference(delta.normalized())
    xf = Matrix.Translation(0.5 * (a + b)) @ rot_q.to_matrix().to_4x4()
    prev = set(bm.faces)
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=r0,
        radius2=r1,
        depth=length,
        matrix=xf,
    )
    faces = [f for f in bm.faces if f not in prev]
    for f in faces:
        f.material_index = mat_idx
        f.smooth = smooth
    return faces


def _add_solid_leaf_t(
    bm: bmesh.types.BMesh,
    base_t: Sequence[float],
    dir_t: Sequence[float],
    length: float,
    width: float,
    *,
    arch: float = 0.010,
    thick: float = 0.0025,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a watertight 6-tri curved 3D botanical leaf blade in Three.js space."""
    base_b = t2b(base_t)
    fwd_b = (t2b((base_t[0] + dir_t[0], base_t[1] + dir_t[1], base_t[2] + dir_t[2])) - base_b).normalized()
    up_hint = Vector((0.0, 0.0, 1.0))
    right_b = fwd_b.cross(up_hint)
    if right_b.length < 1e-4:
        right_b = fwd_b.cross(Vector((1.0, 0.0, 0.0)))
    right_b.normalize()
    up_b = right_b.cross(fwd_b).normalized()

    mid_c = base_b + fwd_b * (0.48 * length) + up_b * arch
    tip_c = base_b + fwd_b * length - up_b * (arch * 0.35)

    v_base = bm.verts.new(base_b)
    v_l = bm.verts.new(mid_c - right_b * (width * 0.5) + up_b * (thick * 0.4))
    v_r = bm.verts.new(mid_c + right_b * (width * 0.5) + up_b * (thick * 0.4))
    v_k = bm.verts.new(mid_c - up_b * thick)
    v_tip = bm.verts.new(tip_c)

    ring = (v_l, v_r, v_k)
    faces: list[bmesh.types.BMFace] = []
    for i in range(3):
        j = (i + 1) % 3
        faces.append(bm.faces.new((v_base, ring[i], ring[j])))
        faces.append(bm.faces.new((ring[i], v_tip, ring[j])))

    for f in faces:
        f.material_index = mat_idx
        f.smooth = True
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


# ---------------------------------------------------------------------------
# Component Builders
# ---------------------------------------------------------------------------


def _build_curtain_track(
    name: str,
    layout: dict[str, Any],
    wall_id: str,
    opening_id: str,
    parent: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build a recessed matte-black curtain track tucked cleanly at window head transom."""
    wall, op = _find_wall_and_opening(layout, wall_id, opening_id)
    axis = wall["axis"]
    mull = layout["architecture"]["glassMullions"]
    fw = float(mull["frameWidth"])
    fd = float(mull["frameDepth"])

    omin, omax = op["min"], op["max"]
    y_head = float(omax[1])

    # Determine interior reveal center coordinate strictly between window frame & interior wall face
    if axis == "x":
        wall_c_mid = 0.5 * (float(omin[0]) + float(omax[0]))
        wall_ext_x = float(wall["box"]["min"][0])
        int_sign = +1.0 if wall_ext_x < wall_c_mid else -1.0
        frame_int_c = wall_c_mid + int_sign * (fd * 0.5)
        wall_int_c = float(omax[0]) if int_sign > 0 else float(omin[0])
        u0 = float(omin[2]) + fw + 0.005
        u1 = float(omax[2]) - fw - 0.005
    else:
        wall_c_mid = 0.5 * (float(omin[2]) + float(omax[2]))
        wall_ext_z = float(wall["box"]["max"][2])
        int_sign = -1.0 if wall_ext_z > wall_c_mid else +1.0
        frame_int_c = wall_c_mid + int_sign * (fd * 0.5)
        wall_int_c = float(omin[2]) if int_sign < 0 else float(omax[2])
        u0 = float(omin[0]) + fw + 0.005
        u1 = float(omax[0]) - fw - 0.005

    c_reveal = 0.5 * (frame_int_c + wall_int_c)
    y_track_top = y_head - 0.001
    track_w = 0.036
    track_h = 0.020
    cap_len = 0.010

    bm = bmesh.new()
    # 0=Mat_Anodized_Dark, 1=Mat_Int_Brass_Brushed
    # 1. Slotted recessed architectural track extrusion (strictly inside end-caps)
    _add_u_track_t(
        bm,
        axis=axis,
        u0=u0 + cap_len,
        u1=u1 - cap_len,
        c_mid=c_reveal,
        y_top=y_track_top,
        width=track_w,
        height=track_h,
        cheek_t=0.009,
        flange_t=0.005,
        mat_idx=0,
    )

    # 2. Machined end-caps (端塞) & parked brushed-brass glider drops near both jambs
    def add_local_box(ua: float, ub: float, ya: float, yb: float, ca: float, cb: float, mat_idx: int) -> None:
        if axis == "z":
            _add_box_t(bm, [ua, ya, ca], [ub, yb, cb], mat_idx=mat_idx)
        else:
            _add_box_t(bm, [ca, ya, ua], [cb, yb, ub], mat_idx=mat_idx)

    hw_cap = track_w * 0.5 + 0.002
    for ea, eb in ((u0, u0 + cap_len), (u1 - cap_len, u1)):
        add_local_box(ea, eb, y_track_top - track_h - 0.002, y_track_top, c_reveal - hw_cap, c_reveal + hw_cap, 0)

    for g_u in (u0 + 0.045, u1 - 0.045):
        # Carrier runner tucked into slot + brass curtain eyelet drop
        add_local_box(g_u - 0.006, g_u + 0.006, y_track_top - track_h - 0.006, y_track_top - 0.008, c_reveal - 0.005, c_reveal + 0.005, 1)

    return _finalize_bmesh(
        bm,
        name,
        [mats["Mat_Anodized_Dark"], mats["Mat_Int_Brass_Brushed"]],
        parent,
        uv_scale=2.0,
        smooth_faces=False,
    )


def _build_brass_pull_cleat(
    name: str,
    layout: dict[str, Any],
    parent: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build brushed-brass pull rod, weighted chain & horn cleat flush on cedar pier beside Win_West_Vinyl_Bay."""
    wall, op = _find_wall_and_opening(layout, "Wall_West_Exterior", "Win_West_Vinyl_Bay")
    x_wall_int = float(wall["box"]["max"][0])  # -4.160m interior cedar plane
    z_pier = float(op["max"][2]) + 0.080       # -0.370m (8cm south of window jamb, clear of chimney & firewood cradle)
    y_head = float(op["max"][1])               # 2.880m

    bm = bmesh.new()
    # 0=Mat_Int_Brass_Brushed, 1=Mat_Anodized_Dark

    # 1. Top wall rosette + standoff pulley arm (flush on x_wall_int)
    y_top = y_head - 0.065  # 2.815m
    _add_box_t(bm, [x_wall_int, y_top - 0.024, z_pier - 0.022], [x_wall_int + 0.005, y_top + 0.024, z_pier + 0.022], mat_idx=1)
    _add_box_t(bm, [x_wall_int + 0.005, y_top - 0.006, z_pier - 0.010], [x_wall_int + 0.030, y_top + 0.006, z_pier + 0.010], mat_idx=0)

    # 2. Delicate brushed-brass curtain pull rod & turned grip handle (Z = z_pier - 0.020)
    z_wand = z_pier - 0.020
    x_wand = x_wall_int + 0.022
    _add_cylinder_t(bm, (x_wand, 1.62, z_wand), (x_wand, y_top - 0.004, z_wand), 0.0028, 0.0028, segments=4, mat_idx=0, smooth=False)
    _add_lathe_t(
        bm,
        [(0.0018, 0.000), (0.0068, 0.018), (0.0032, 0.082)],
        (x_wand, 1.538, z_wand),
        segments=6,
        cap_bottom=True,
        cap_top=True,
        mat_idx=0,
        smooth_sides=True,
    )

    # 3. Weighted draw chain strand & tapered brass plumb bob (Z = z_pier + 0.014)
    z_chain = z_pier + 0.014
    _add_cylinder_t(bm, (x_wand, 1.32, z_chain), (x_wand, y_top - 0.004, z_chain), 0.0018, 0.0018, segments=4, mat_idx=0, smooth=False)
    _add_lathe_t(
        bm,
        [(0.0012, 0.000), (0.0072, 0.022), (0.0024, 0.060)],
        (x_wand, 1.260, z_chain),
        segments=6,
        cap_bottom=True,
        cap_top=True,
        mat_idx=0,
        smooth_sides=True,
    )

    # 4. Wall-mounted brushed-brass horn cleat (拉繩扣) at Y = 1.380m
    y_cleat = 1.380
    _add_box_t(bm, [x_wall_int, y_cleat - 0.032, z_chain - 0.014], [x_wall_int + 0.005, y_cleat + 0.032, z_chain + 0.014], mat_idx=1)
    _add_box_t(bm, [x_wall_int + 0.005, y_cleat - 0.007, z_chain - 0.007], [x_wall_int + 0.024, y_cleat + 0.007, z_chain + 0.007], mat_idx=0)
    _add_box_t(bm, [x_wall_int + 0.024, y_cleat - 0.038, z_chain - 0.005], [x_wall_int + 0.032, y_cleat + 0.038, z_chain + 0.005], mat_idx=0)

    return _finalize_bmesh(
        bm,
        name,
        [mats["Mat_Int_Brass_Brushed"], mats["Mat_Anodized_Dark"]],
        parent,
        uv_scale=3.0,
        smooth_faces=True,
    )


def _build_west_sill_pots(
    name: str,
    layout: dict[str, Any],
    parent: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build two miniature stoneware herb/moss pots seated flush on Win_West_Vinyl_Bay sill (Y=0.42)."""
    wall, op = _find_wall_and_opening(layout, "Wall_West_Exterior", "Win_West_Vinyl_Bay")
    fd = float(layout["architecture"]["glassMullions"]["frameDepth"])
    c_mid = 0.5 * (float(op["min"][0]) + float(op["max"][0]))
    x_frame_int = c_mid + fd * 0.5             # -4.235m
    x_wall_int = float(wall["box"]["max"][0])  # -4.160m
    x_sill = 0.5 * (x_frame_int + x_wall_int)  # -4.1975m (center of 75mm interior cedar sill)
    y_sill = float(op["min"][1])               # 0.420m

    z_pot1 = float(op["min"][2]) + 0.58        # -2.020m (clear in North bay)
    z_pot2 = z_pot1 + 0.13                     # -1.890m

    bm = bmesh.new()
    # 0=Mat_Int_Ceramic_Matte_Stone, 1=Mat_Int_Terracotta_Ribbed, 2=Mat_Int_Soil_Dark, 3=Mat_Int_Foliage_Indoor

    # 1. Miniature Stoneware Herb Pot (exact min_y = 0.420)
    _add_lathe_t(
        bm,
        [(0.025, 0.000), (0.032, 0.054), (0.028, 0.072)],
        (x_sill, y_sill, z_pot1),
        segments=8,
        cap_bottom=True,
        cap_top=True,
        mat_idx=0,
        smooth_sides=True,
    )
    _add_lathe_t(
        bm,
        [(0.027, 0.062)],
        (x_sill, y_sill, z_pot1),
        segments=8,
        cap_bottom=True,
        apex_y=0.074,
        mat_idx=2,
        smooth_sides=True,
    )
    _add_cylinder_t(bm, (x_sill, y_sill + 0.068, z_pot1), (x_sill, y_sill + 0.118, z_pot1), 0.0025, 0.0018, segments=4, mat_idx=2, smooth=False)
    for k in range(4):
        ang = k * 2.39996 + 0.4
        dx = math.cos(ang) * 0.55
        dz = math.sin(ang) * 0.55
        dy = 0.85 + 0.12 * (k % 2)
        h_off = 0.080 + 0.010 * k
        _add_solid_leaf_t(
            bm,
            (x_sill + dx * 0.004, y_sill + h_off, z_pot1 + dz * 0.004),
            (dx, dy, dz),
            length=0.045 - 0.003 * k,
            width=0.021,
            arch=0.006,
            mat_idx=3,
        )

    # 2. Miniature Terracotta Moss Bowl (exact min_y = 0.420)
    _add_lathe_t(
        bm,
        [(0.023, 0.000), (0.032, 0.024), (0.029, 0.046)],
        (x_sill, y_sill, z_pot2),
        segments=8,
        cap_bottom=True,
        cap_top=True,
        mat_idx=1,
        smooth_sides=True,
    )
    _add_lathe_t(
        bm,
        [(0.028, 0.041)],
        (x_sill, y_sill, z_pot2),
        segments=8,
        cap_bottom=True,
        apex_y=0.058,
        mat_idx=3,
        smooth_sides=True,
    )
    for k in range(3):
        ang = k * (2.0 * math.pi / 3.0) + 0.35
        dx = math.cos(ang) * 0.42
        dz = math.sin(ang) * 0.42
        _add_solid_leaf_t(
            bm,
            (x_sill + dx * 0.008, y_sill + 0.050, z_pot2 + dz * 0.008),
            (dx, 1.0, dz),
            length=0.036,
            width=0.015,
            arch=0.005,
            mat_idx=3,
        )

    return _finalize_bmesh(
        bm,
        name,
        [
            mats["Mat_Int_Ceramic_Matte_Stone"],
            mats["Mat_Int_Terracotta_Ribbed"],
            mats["Mat_Int_Soil_Dark"],
            mats["Mat_Int_Foliage_Indoor"],
        ],
        parent,
        uv_scale=2.5,
        smooth_faces=True,
    )


def _build_storm_glass(
    stand_name: str,
    globe_name: str,
    layout: dict[str, Any],
    static_parent: bpy.types.Object,
    glass_parent: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, bpy.types.Object]:
    """Build Nordic FitzRoy teardrop storm glass on walnut disc stand on Win_East_Study_Picture sill (Y=0.95)."""
    wall, op = _find_wall_and_opening(layout, "Wall_East_Exterior", "Win_East_Study_Picture")
    fd = float(layout["architecture"]["glassMullions"]["frameDepth"])
    c_mid = 0.5 * (float(op["min"][0]) + float(op["max"][0]))
    x_frame_int = c_mid - fd * 0.5             # 4.235m
    x_wall_int = float(wall["box"]["min"][0])  # 4.160m
    x_sill = 0.5 * (x_wall_int + x_frame_int)  # 4.1975m
    y_sill = float(op["min"][1])               # 0.950m
    z_pos = float(op["max"][2]) - 0.125        # -0.325m (clear south of desk Z=-0.42 & east of corner plant)

    # 1. Opaque Stand + Brass Collar + Inner Storm Crystal Mound (`Cabin_Static`)
    bm_st = bmesh.new()
    # 0=Mat_Int_Walnut_Oiled, 1=Mat_Int_Brass_Brushed, 2=Mat_Int_Porcelain_White
    _add_lathe_t(
        bm_st,
        [(0.031, 0.000), (0.033, 0.008), (0.028, 0.016)],
        (x_sill, y_sill, z_pos),
        segments=8,
        cap_bottom=True,
        cap_top=True,
        mat_idx=0,
        smooth_sides=True,
    )
    _add_lathe_t(
        bm_st,
        [(0.018, 0.015), (0.021, 0.022)],
        (x_sill, y_sill, z_pos),
        segments=8,
        cap_bottom=True,
        cap_top=True,
        mat_idx=1,
        smooth_sides=True,
    )
    _add_lathe_t(
        bm_st,
        [(0.014, 0.024)],
        (x_sill, y_sill, z_pos),
        segments=6,
        cap_bottom=True,
        apex_y=0.068,
        mat_idx=2,
        smooth_sides=True,
    )
    stand_obj = _finalize_bmesh(
        bm_st,
        stand_name,
        [mats["Mat_Int_Walnut_Oiled"], mats["Mat_Int_Brass_Brushed"], mats["Mat_Int_Porcelain_White"]],
        static_parent,
        uv_scale=2.5,
        smooth_faces=True,
    )

    # 2. Translucent Teardrop Glass Shell (`Window_Glass` + `Mat_Int_Glass_Carafe`)
    bm_gl = bmesh.new()
    _add_lathe_t(
        bm_gl,
        [
            (0.014, 0.018),
            (0.025, 0.028),
            (0.0295, 0.048),
            (0.0225, 0.082),
            (0.0095, 0.122),
        ],
        (x_sill, y_sill, z_pos),
        segments=9,
        cap_bottom=True,
        apex_y=0.152,
        mat_idx=0,
        smooth_sides=True,
    )
    globe_obj = _finalize_bmesh(
        bm_gl,
        globe_name,
        [mats["Mat_Int_Glass_Carafe"]],
        glass_parent,
        uv_scale=2.5,
        smooth_faces=True,
    )

    return stand_obj, globe_obj


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    materials: dict | None = None,
) -> dict:
    """Build window curtain tracks, brass pull cleat, sill pots, and FitzRoy storm glass.

    Args:
        layout: Parsed dictionary from `home-src/blender/cabin_layout.json`.
        groups: Dict mapping canonical root Empty names (`Cabin_Static`, `Window_Glass`, ...)
            to Blender Empty objects at world origin.
        materials: Optional lookup dict of existing materials (by name or palette key).

    Returns:
        Summary dict with `module`, `objects`, `triangles`, and `materials`.
    """
    if "Cabin_Static" not in groups or groups["Cabin_Static"] is None:
        raise ValueError("groups dict missing required root Empty 'Cabin_Static'")
    static_grp = groups["Cabin_Static"]
    glass_grp = groups.get("Window_Glass") or static_grp

    mats = {mname: _resolve_material(materials, mname) for mname in _MATERIAL_SPECS}

    created: list[bpy.types.Object] = [
        _build_curtain_track(
            "CD_12_West_Curtain_Track",
            layout,
            "Wall_West_Exterior",
            "Win_West_Vinyl_Bay",
            static_grp,
            mats,
        ),
        _build_curtain_track(
            "CD_12_South_Curtain_Track",
            layout,
            "Wall_South_Living_Facade",
            "Win_South_Living_StairBay",
            static_grp,
            mats,
        ),
        _build_brass_pull_cleat("CD_12_Brass_Pull_Cleat", layout, static_grp, mats),
        _build_west_sill_pots("CD_12_West_Sill_Pots", layout, static_grp, mats),
    ]
    stand_obj, globe_obj = _build_storm_glass(
        "CD_12_East_Sill_Stand",
        "CD_12_StormGlass_Globe",
        layout,
        static_grp,
        glass_grp,
        mats,
    )
    created.extend([stand_obj, globe_obj])

    total_tris = 0
    used_mat_names: list[str] = []
    seen_mats: set[str] = set()
    for obj in created:
        if obj.type == "MESH" and obj.data is not None:
            obj.data.calc_loop_triangles()
            total_tris += len(obj.data.loop_triangles)
            for m in obj.data.materials:
                if m is not None and m.name not in seen_mats:
                    seen_mats.add(m.name)
                    used_mat_names.append(m.name)

    return {
        "module": MODULE_NAME,
        "objects": [o.name for o in created],
        "triangles": total_tris,
        "materials": used_mat_names,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Test & Geometry/Material Verification
# ---------------------------------------------------------------------------


def _world_aabb_three(obj: bpy.types.Object) -> tuple[list[float], list[float]]:
    mw = obj.matrix_world
    pts = [b2t(mw @ v.co) for v in obj.data.vertices]
    return (
        [min(p[i] for p in pts) for i in range(3)],
        [max(p[i] for p in pts) for i in range(3)],
    )


def _box_overlap(a_min: Sequence[float], a_max: Sequence[float], b_min: Sequence[float], b_max: Sequence[float], eps: float = 0.005) -> bool:
    return (
        a_min[0] + eps < b_max[0]
        and a_max[0] - eps > b_min[0]
        and a_min[1] + eps < b_max[1]
        and a_max[1] - eps > b_min[1]
        and a_min[2] + eps < b_max[2]
        and a_max[2] - eps > b_min[2]
    )


def _box_inside(inner_min: Sequence[float], inner_max: Sequence[float], outer_min: Sequence[float], outer_max: Sequence[float], eps: float = 0.004) -> bool:
    return (
        inner_min[0] >= outer_min[0] - eps
        and inner_max[0] <= outer_max[0] + eps
        and inner_min[1] >= outer_min[1] - eps
        and inner_max[1] <= outer_max[1] + eps
        and inner_min[2] >= outer_min[2] - eps
        and inner_max[2] <= outer_max[2] + eps
    )


def _run_self_test() -> None:
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with open(layout_path, "r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    for gname in layout["structuralGroups"]:
        emp = bpy.data.objects.new(gname, None)
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    res = build_detail(layout, groups, materials=None)
    bpy.context.view_layer.update()

    errors: list[str] = []

    # 1. Triangle budget assertion
    total_tris = int(res["triangles"])
    if not (MIN_TRIS <= total_tris <= MAX_TRIS):
        errors.append(f"Triangle budget failed: {total_tris} not in [{MIN_TRIS}, {MAX_TRIS}]")

    # 2. Parent group & naming assertions
    expected_parents = {
        "CD_12_West_Curtain_Track": "Cabin_Static",
        "CD_12_South_Curtain_Track": "Cabin_Static",
        "CD_12_Brass_Pull_Cleat": "Cabin_Static",
        "CD_12_West_Sill_Pots": "Cabin_Static",
        "CD_12_East_Sill_Stand": "Cabin_Static",
        "CD_12_StormGlass_Globe": "Window_Glass",
    }
    if set(res["objects"]) != set(expected_parents):
        errors.append(f"Object set mismatch: {res['objects']} vs {sorted(expected_parents)}")

    # 3. Mesh integrity (UVMap, non-zero face normals, no NaN/Inf, wall/stair/furniture clearances)
    walls = layout["architecture"]["walls"]
    footprints = layout["architecture"]["furnitureFootprints"]
    treads = layout["architecture"]["stairs"]["treads"]

    print("=== cd_12_window_sills.py Self-Test ===")
    for oname in res["objects"]:
        obj = bpy.data.objects.get(oname)
        if obj is None or obj.type != "MESH":
            errors.append(f"Missing mesh object: {oname}")
            continue
        exp_parent = expected_parents.get(oname)
        if obj.parent is None or obj.parent.name != exp_parent:
            errors.append(f"Wrong parent on {oname}: {obj.parent.name if obj.parent else None} != {exp_parent}")

        uv_layer = obj.data.uv_layers.get("UVMap")
        if uv_layer is None or len(uv_layer.data) == 0:
            errors.append(f"Missing or empty UVMap on {oname}")

        for v in obj.data.vertices:
            if any(math.isnan(c) or math.isinf(c) for c in v.co):
                errors.append(f"NaN/Inf vertex in {oname}")
                break

        zero_normals = sum(1 for p in obj.data.polygons if p.normal.length < 0.5 or p.area <= 1e-9)
        if zero_normals:
            errors.append(f"{oname} has {zero_normals} degenerate/zero-normal faces")
        bm_chk = bmesh.new()
        bm_chk.from_mesh(obj.data)
        nm_edges = sum(1 for e in bm_chk.edges if not e.is_manifold)
        bm_chk.free()
        if nm_edges:
            errors.append(f"{oname} has {nm_edges} non-manifold edges")

        obj.data.calc_loop_triangles()
        tris = len(obj.data.loop_triangles)
        omin, omax = _world_aabb_three(obj)
        print(
            f"  {oname:26s} | {tris:3d} tris | parent={obj.parent.name:12s} | "
            f"Three AABB=[{omin[0]:.4f},{omin[1]:.4f},{omin[2]:.4f}]..[{omax[0]:.4f},{omax[1]:.4f},{omax[2]:.4f}]"
        )

        # Wall clip check (permit only inside declared openings)
        for wall in walls:
            wmin, wmax = wall["box"]["min"], wall["box"]["max"]
            if _box_overlap(omin, omax, wmin, wmax, eps=0.004):
                ix_min = [max(omin[k], wmin[k]) for k in range(3)]
                ix_max = [min(omax[k], wmax[k]) for k in range(3)]
                if not any(_box_inside(ix_min, ix_max, op["min"], op["max"], eps=0.002) for op in wall.get("openings", [])):
                    errors.append(f"Wall clip: {oname} overlaps solid {wall['id']}")

        # Stair tread clip check
        for tr in treads:
            if _box_overlap(omin, omax, tr["min"], tr["max"], eps=0.004):
                errors.append(f"Stair clip: {oname} overlaps tread #{tr['index']}")

        # Furniture footprint clip check
        for fp in footprints:
            if _box_overlap(omin, omax, fp["min"], fp["max"], eps=0.004):
                errors.append(f"Furniture clip: {oname} overlaps {fp['id']}")

    # 4. Exact sill seating checks
    pots_min, _ = _world_aabb_three(bpy.data.objects["CD_12_West_Sill_Pots"])
    if abs(pots_min[1] - 0.420) > 1e-4:
        errors.append(f"CD_12_West_Sill_Pots min_y={pots_min[1]:.5f} != 0.420")
    stand_min, _ = _world_aabb_three(bpy.data.objects["CD_12_East_Sill_Stand"])
    if abs(stand_min[1] - 0.950) > 1e-4:
        errors.append(f"CD_12_East_Sill_Stand min_y={stand_min[1]:.5f} != 0.950")

    # 5. Standalone material compliance assertions
    for mname in res["materials"]:
        mat = bpy.data.materials.get(mname)
        if mat is None or not mat.node_tree:
            errors.append(f"Missing material node tree: {mname}")
            continue
        node_types = {n.type for n in mat.node_tree.nodes}
        if node_types != {"BSDF_PRINCIPLED", "OUTPUT_MATERIAL"}:
            errors.append(f"Material {mname} unexpected nodes: {node_types}")
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        if bsdf is None:
            errors.append(f"Material {mname} missing Principled BSDF")
            continue
        for inp_name, expected_val in (
            ("Coat Weight", 0.0),
            ("Sheen Weight", 0.0),
            ("Specular IOR Level", 0.5),
        ):
            inp = bsdf.inputs.get(inp_name)
            if inp is None or abs(float(inp.default_value) - expected_val) > 1e-5:
                errors.append(f"Material {mname} {inp_name}={inp.default_value if inp else None} != {expected_val}")

    # 6. GLB export smoke test
    tmp_glb = "/tmp/test_cd_12_window_sills.glb"
    glb_size = 0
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
            export_apply=False,
        )
        glb_size = os.path.getsize(tmp_glb)
    finally:
        if os.path.exists(tmp_glb):
            os.remove(tmp_glb)

    print(f"Total Tris: {total_tris} (budget {MIN_TRIS}..{MAX_TRIS}) | Materials: {len(res['materials'])} | GLB: {glb_size / 1024.0:.1f} KB")

    if errors:
        print("ERRORS:")
        for e in errors:
            print(f"  - {e}")
        raise SystemExit(1)
    print("ALL CD_12 CHECKS PASSED!")


if __name__ == "__main__":
    _run_self_test()
