#!/usr/bin/env python3
"""Wave 1 Micro-Detail Builder: `cd_15_interior_trim` (Ground-Floor Interior Architectural Trim).

Adds bespoke Japanese / Nordic luxury interior finish hardware to the ground floor
(Living, Study, and Wellness zones), mounted flush to solid wall faces, portal jambs,
and oak floor (`Y = 0.28m`) with zero floating, zero wall clipping, and zero furniture overlap:

1. 4 Minimalist Brushed-Brass Toggle Switch Plates (`Y = 1.22–1.35`, clear of
   `Prop_Main_Dimmer` `[0.46, 1.38, -1.52]` and all door/window openings).
2. Blackened-Steel Shadow-Gap Corner Trim Collars & Recessed Door-Jamb Threshold Strips
   at `Portal_Living_Study` and `Portal_Study_Wellness` plus interior baseboard corners.
3. 3 Flush Brass Floor Power-Outlet Plates (`Y ~ 0.281`) at Living coffee-table,
   Living sofa-chaise, and Study desk perimeters.
4. 3 Slim Anodized-Dark Linear HVAC Floor Slot Diffusers flush at `Y = 0.28` along
   unobstructed perimeter windows (`Win_West_Vinyl_Bay`, `Door_Patio_Sliding`,
   `Win_East_Wellness_Glass`).

Public entrypoint:
    build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict

Coordinate convention:
    Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front].
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Iterable, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Coordinate & Color Helpers
# ---------------------------------------------------------------------------


def t2b(pt: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) [+Y up, +Z front] to Blender (x, -z, y)."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def b2t(vec: Vector) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(vec.x), float(vec.z), -float(vec.y))


def _srgb_to_linear(c: float) -> float:
    """Convert sRGB scalar [0..1] to linear RGB."""
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _srgb_tuple_to_linear(rgb: Sequence[float]) -> tuple[float, float, float, float]:
    return (
        _srgb_to_linear(float(rgb[0])),
        _srgb_to_linear(float(rgb[1])),
        _srgb_to_linear(float(rgb[2])),
        1.0,
    )


# ---------------------------------------------------------------------------
# Lightweight Material Resolution & Standalone Fallbacks
# ---------------------------------------------------------------------------


def _make_standalone_metal_mat(
    name: str,
    srgb_color: tuple[float, float, float],
    metallic: float,
    roughness: float,
) -> bpy.types.Material:
    """Create a strict lightweight Principled BSDF material (Coat=0, Sheen=0, SpecIOR=0.5)."""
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

    def set_inp(inp_name: str, val: Any) -> None:
        inp = bsdf.inputs.get(inp_name)
        if inp is not None:
            inp.default_value = val

    set_inp("Base Color", _srgb_tuple_to_linear(srgb_color))
    set_inp("Metallic", float(metallic))
    set_inp("Roughness", float(roughness))
    set_inp("Coat Weight", 0.0)
    set_inp("Sheen Weight", 0.0)
    set_inp("Specular IOR Level", 0.5)
    return mat


def _resolve_material(
    materials: dict[str, bpy.types.Material] | None,
    dict_keys: Sequence[str],
    bpy_names: Sequence[str],
    fallback_name: str,
    fallback_srgb: tuple[float, float, float],
    fallback_metallic: float,
    fallback_roughness: float,
) -> bpy.types.Material:
    """Reuse an existing standard material from `materials` or `bpy.data.materials`, else build fallback."""
    if isinstance(materials, dict):
        for key in dict_keys:
            mat = materials.get(key)
            if isinstance(mat, bpy.types.Material):
                return mat
        for bname in bpy_names:
            mat = materials.get(bname)
            if isinstance(mat, bpy.types.Material):
                return mat
    for bname in bpy_names:
        mat = bpy.data.materials.get(bname)
        if mat is not None:
            return mat
    return _make_standalone_metal_mat(
        fallback_name, fallback_srgb, fallback_metallic, fallback_roughness
    )


def _resolve_trim_materials(
    materials: dict[str, bpy.types.Material] | None,
) -> tuple[bpy.types.Material, bpy.types.Material]:
    """Resolve brushed-brass and anodized-dark / blackened-steel materials."""
    mat_brass = _resolve_material(
        materials,
        dict_keys=("brushed_brass", "brass", "Mat_Brushed_Brass", "Mat_Int_Brass_Brushed"),
        bpy_names=("Mat_Brushed_Brass", "Mat_Int_Brass_Brushed"),
        fallback_name="Mat_Brushed_Brass",
        fallback_srgb=(0.788, 0.608, 0.337),
        fallback_metallic=0.92,
        fallback_roughness=0.24,
    )
    mat_dark = _resolve_material(
        materials,
        dict_keys=("anodized_dark", "steel_black", "Mat_Anodized_Dark", "Mat_Int_Steel_Blackened"),
        bpy_names=("Mat_Anodized_Dark", "Mat_Int_Steel_Blackened"),
        fallback_name="Mat_Anodized_Dark",
        fallback_srgb=(0.088, 0.092, 0.105),
        fallback_metallic=0.88,
        fallback_roughness=0.28,
    )
    return mat_brass, mat_dark


# ---------------------------------------------------------------------------
# BMesh Geometric Primitives (Watertight Manifolds + Metric UVMap)
# ---------------------------------------------------------------------------


def _apply_metric_box_uv(bm: bmesh.types.BMesh, scale: float = 0.8) -> None:
    """Assign world-metric tri-planar box-projected UVs into `UVMap`."""
    bm.normal_update()
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x * scale, co.y * scale
            elif ay >= ax and ay >= az:
                u, v = co.x * scale, co.z * scale
            else:
                u, v = co.y * scale, co.z * scale
            loop[uv_layer].uv = (u, v)


def _add_box_t(
    bm: bmesh.types.BMesh,
    mn_t: Sequence[float],
    mx_t: Sequence[float],
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add a closed axis-aligned Three.js box (12 tris) directly in Blender coordinates."""
    bx0 = min(float(mn_t[0]), float(mx_t[0]))
    bx1 = max(float(mn_t[0]), float(mx_t[0]))
    by0 = min(-float(mx_t[2]), -float(mn_t[2]))
    by1 = max(-float(mx_t[2]), -float(mn_t[2]))
    bz0 = min(float(mn_t[1]), float(mx_t[1]))
    bz1 = max(float(mn_t[1]), float(mx_t[1]))

    sx, sy, sz = bx1 - bx0, by1 - by0, bz1 - bz0
    cx, cy, cz = 0.5 * (bx0 + bx1), 0.5 * (by0 + by1), 0.5 * (bz0 + bz1)
    xf = Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((sx, sy, sz, 1.0))
    ret = bmesh.ops.create_cube(bm, size=1.0, matrix=xf)
    vset = set(ret["verts"])
    faces = [f for f in bm.faces if all(v in vset for v in f.verts)]
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_tapered_prism_b(
    bm: bmesh.types.BMesh,
    base_center_b: Vector,
    bot_xy: tuple[float, float],
    top_xy: tuple[float, float],
    height_z: float,
    rot_mat: Matrix,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add a watertight 8-vertex tapered rectangular prism along local +Z of `rot_mat`."""
    hx0, hy0 = 0.5 * bot_xy[0], 0.5 * bot_xy[1]
    hx1, hy1 = 0.5 * top_xy[0], 0.5 * top_xy[1]
    pts_local = [
        Vector((-hx0, -hy0, 0.0)),
        Vector((+hx0, -hy0, 0.0)),
        Vector((+hx0, +hy0, 0.0)),
        Vector((-hx0, +hy0, 0.0)),
        Vector((-hx1, -hy1, height_z)),
        Vector((+hx1, -hy1, height_z)),
        Vector((+hx1, +hy1, height_z)),
        Vector((-hx1, +hy1, height_z)),
    ]
    verts = [bm.verts.new(base_center_b + rot_mat @ p) for p in pts_local]
    quad_indices = (
        (0, 3, 2, 1),  # bottom
        (4, 5, 6, 7),  # top
        (0, 1, 5, 4),  # -Y
        (1, 2, 6, 5),  # +X
        (2, 3, 7, 6),  # +Y
        (3, 0, 4, 7),  # -X
    )
    faces = [bm.faces.new(tuple(verts[i] for i in q)) for q in quad_indices]
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_chamfered_plate_b(
    bm: bmesh.types.BMesh,
    back_center_b: Vector,
    width_u: float,
    height_v: float,
    depth_w: float,
    bevel_uv: float,
    bevel_w: float,
    rot_mat: Matrix,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add a watertight 12-vertex (10-quad / 20-tri) chamfered faceplate along local +Z."""
    hu = 0.5 * width_u
    hv = 0.5 * height_v
    hu_f = max(0.002, hu - bevel_uv)
    hv_f = max(0.002, hv - bevel_uv)
    w_sh = max(0.0005, depth_w - bevel_w)

    pts_local = [
        # 0..3: back face (w = 0)
        Vector((-hu, -hv, 0.0)),
        Vector((+hu, -hv, 0.0)),
        Vector((+hu, +hv, 0.0)),
        Vector((-hu, +hv, 0.0)),
        # 4..7: shoulder ring (w = w_sh)
        Vector((-hu, -hv, w_sh)),
        Vector((+hu, -hv, w_sh)),
        Vector((+hu, +hv, w_sh)),
        Vector((-hu, +hv, w_sh)),
        # 8..11: front face (w = depth_w)
        Vector((-hu_f, -hv_f, depth_w)),
        Vector((+hu_f, -hv_f, depth_w)),
        Vector((+hu_f, +hv_f, depth_w)),
        Vector((-hu_f, +hv_f, depth_w)),
    ]
    verts = [bm.verts.new(back_center_b + rot_mat @ p) for p in pts_local]
    faces = [
        bm.faces.new((verts[0], verts[3], verts[2], verts[1])),     # back
        bm.faces.new((verts[8], verts[9], verts[10], verts[11])),   # front
    ]
    for k in range(4):
        kn = (k + 1) % 4
        faces.append(bm.faces.new((verts[k], verts[kn], verts[4 + kn], verts[4 + k])))
        faces.append(bm.faces.new((verts[4 + k], verts[4 + kn], verts[8 + kn], verts[8 + k])))
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_mitered_rect_frame_t(
    bm: bmesh.types.BMesh,
    cx: float,
    cz: float,
    y0: float,
    y1: float,
    outer_wx: float,
    outer_wz: float,
    rim_x: float,
    rim_z: float,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add a watertight 16-vertex (16-quad / 32-tri) mitered rectangular floor frame."""
    ox, oz = 0.5 * outer_wx, 0.5 * outer_wz
    ix, iz = max(0.004, ox - rim_x), max(0.004, oz - rim_z)

    def _ring(rx: float, rz: float, y_val: float) -> list[bmesh.types.BMVert]:
        corners = (
            (cx - rx, y_val, cz - rz),
            (cx + rx, y_val, cz - rz),
            (cx + rx, y_val, cz + rz),
            (cx - rx, y_val, cz + rz),
        )
        return [bm.verts.new(t2b(c)) for c in corners]

    ob = _ring(ox, oz, y0)
    ot = _ring(ox, oz, y1)
    ib = _ring(ix, iz, y0)
    it = _ring(ix, iz, y1)

    faces: list[bmesh.types.BMFace] = []
    for k in range(4):
        kn = (k + 1) % 4
        faces.append(bm.faces.new((ob[k], ob[kn], ot[kn], ot[k])))  # outer wall
        faces.append(bm.faces.new((ib[kn], ib[k], it[k], it[kn])))  # inner wall
        faces.append(bm.faces.new((ot[k], ot[kn], it[kn], it[k])))  # top rim
        faces.append(bm.faces.new((ib[k], ib[kn], ob[kn], ob[k])))  # bottom rim
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _finalize_detail_mesh(
    name: str,
    bm: bmesh.types.BMesh,
    parent: bpy.types.Object,
    materials: Sequence[bpy.types.Material],
    uv_scale: float = 0.8,
    sharp_angle_deg: float = 38.0,
) -> bpy.types.Object:
    """Recalculate outward normals, assign metric UVMap, apply crisp creases, and link under parent."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    _apply_metric_box_uv(bm, scale=uv_scale)

    for e in bm.edges:
        e.smooth = False
    for f in bm.faces:
        f.smooth = False

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for m in materials:
        mesh.materials.append(m)

    obj = bpy.data.objects.new(name, mesh)
    cols = list(parent.users_collection)
    if cols:
        for col in cols:
            col.objects.link(obj)
    else:
        bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# Layout Lookup Helpers
# ---------------------------------------------------------------------------


def _get_wall_by_id(layout: dict, wall_id: str) -> dict | None:
    for w in layout.get("architecture", {}).get("walls", []):
        if w.get("id") == wall_id:
            return w
    return None


def _get_opening_by_id(wall: dict | None, opening_id: str) -> dict | None:
    if not wall:
        return None
    for op in wall.get("openings", []):
        if op.get("id") == opening_id:
            return op
    return None


# ---------------------------------------------------------------------------
# Component Builders
# ---------------------------------------------------------------------------


def _add_toggle_switch_plate(
    bm: bmesh.types.BMesh,
    wall_pos_t: tuple[float, float, float],
    normal_three: tuple[float, float, float],
    mat_brass_idx: int,
    mat_dark_idx: int,
) -> None:
    """Build a minimalist chamfered brushed-brass single-toggle switch plate flush on a wall.

    Local plate frame: +Z = inward room normal, +Y = world up (+Y Three.js), +X = normal x +Z_bl.
    """
    n_bl = Vector((float(normal_three[0]), -float(normal_three[2]), float(normal_three[1]))).normalized()
    up_bl = Vector((0.0, 0.0, 1.0))
    u_bl = up_bl.cross(n_bl).normalized()
    v_bl = n_bl.cross(u_bl).normalized()
    rot_plate = Matrix((u_bl, v_bl, n_bl)).transposed().to_3x3()

    base_b = t2b(wall_pos_t)
    # 1. Chamfered brushed-brass faceplate: 76mm x 116mm x 4.5mm (back flush on wall face!)
    plate_depth = 0.0045
    _add_chamfered_plate_b(
        bm,
        back_center_b=base_b,
        width_u=0.076,
        height_v=0.116,
        depth_w=plate_depth,
        bevel_uv=0.0018,
        bevel_w=0.0018,
        rot_mat=rot_plate,
        mat_idx=mat_brass_idx,
    )

    # 2. Recessed dark anodized toggle bezel collar seated cleanly on plate front
    collar_base = base_b + n_bl * (plate_depth - 0.0002)
    _add_tapered_prism_b(
        bm,
        base_center_b=collar_base,
        bot_xy=(0.015, 0.015),
        top_xy=(0.012, 0.012),
        height_z=0.0032,
        rot_mat=rot_plate,
        mat_idx=mat_dark_idx,
    )

    # 3. Machined brushed-brass tapered toggle baton tilted +22 deg upward
    tilt_rad = math.radians(-22.0)  # rotates +Z toward +Y (world up) around local X (u_bl)
    rot_toggle = rot_plate @ Matrix.Rotation(tilt_rad, 3, "X")
    toggle_base = base_b + n_bl * (plate_depth + 0.0024)
    _add_tapered_prism_b(
        bm,
        base_center_b=toggle_base,
        bot_xy=(0.0048, 0.0048),
        top_xy=(0.0030, 0.0030),
        height_z=0.015,
        rot_mat=rot_toggle,
        mat_idx=mat_brass_idx,
    )


def _add_floor_power_outlet(
    bm: bmesh.types.BMesh,
    cx: float,
    cz: float,
    floor_y: float,
    mat_brass_idx: int,
    mat_dark_idx: int,
) -> None:
    """Build a flush twin-flap brushed-brass floor power-outlet plate (`Y ~ 0.281`, base at `floor_y`)."""
    # 1. Recessed anodized-dark perimeter shadow bezel resting flush on oak floor
    _add_box_t(
        bm,
        [cx - 0.062, floor_y, cz - 0.062],
        [cx + 0.062, floor_y + 0.0010, cz + 0.062],
        mat_idx=mat_dark_idx,
    )
    # 2. Twin flush brushed-brass hinged outlet covers (116mm x 56mm each, 3mm dark center reveal)
    for sz in (-1.0, 1.0):
        z_a = cz + (0.0015 if sz > 0 else -0.0580)
        z_b = cz + (0.0580 if sz > 0 else -0.0015)
        _add_box_t(
            bm,
            [cx - 0.058, floor_y + 0.0008, z_a],
            [cx + 0.058, floor_y + 0.0020, z_b],
            mat_idx=mat_brass_idx,
        )


def _add_portal_threshold_strip(
    bm: bmesh.types.BMesh,
    axis: str,
    u0: float,
    u1: float,
    c0: float,
    c1: float,
    floor_y: float,
    mat_dark_idx: int,
) -> None:
    """Build a chamfered blackened-steel doorway threshold saddle flush on floor_y."""
    span_u = u1 - u0
    span_c = c1 - c0
    uc = 0.5 * (u0 + u1)
    cc = 0.5 * (c0 + c1)

    if axis == "x":
        # Portal in X-wall (`Portal_Living_Study`): span along Z (`u`), thickness along X (`c`)
        center_b = t2b((cc, floor_y, uc))
        rot_m = Matrix.Identity(3)
        width_x, depth_z = span_c, span_u
    else:
        # Portal in Z-wall (`Portal_Study_Wellness`): span along X (`u`), thickness along Z (`c`)
        center_b = t2b((uc, floor_y, cc))
        rot_m = Matrix.Identity(3)
        width_x, depth_z = span_u, span_c

    _add_chamfered_plate_b(
        bm,
        back_center_b=center_b,
        width_u=width_x,
        height_v=depth_z,
        depth_w=0.0036,
        bevel_uv=0.006 if axis == "x" else 0.006,
        bevel_w=0.0020,
        rot_mat=rot_m,
        mat_idx=mat_dark_idx,
    )


def _add_linear_hvac_diffuser(
    bm: bmesh.types.BMesh,
    cx: float,
    cz: float,
    len_x: float,
    len_z: float,
    floor_y: float,
    mat_dark_idx: int,
) -> None:
    """Build a slim anodized-dark linear HVAC floor slot diffuser flush on floor_y."""
    # 1. Dark plenum base plate flush on oak floor (Y: floor_y .. floor_y + 0.0016)
    _add_box_t(
        bm,
        [cx - 0.5 * len_x + 0.004, floor_y, cz - 0.5 * len_z + 0.004],
        [cx + 0.5 * len_x - 0.004, floor_y + 0.0016, cz + 0.5 * len_z - 0.004],
        mat_idx=mat_dark_idx,
    )
    # 2. Mitered 4-sided perimeter flange frame (Y: floor_y .. floor_y + 0.0040)
    _add_mitered_rect_frame_t(
        bm,
        cx=cx,
        cz=cz,
        y0=floor_y,
        y1=floor_y + 0.0040,
        outer_wx=len_x,
        outer_wz=len_z,
        rim_x=0.008,
        rim_z=0.008,
        mat_idx=mat_dark_idx,
    )
    # 3. Crisp longitudinal central louver air-vane blade dividing twin linear air slots
    if len_z >= len_x:
        # Runs along Z
        _add_box_t(
            bm,
            [cx - 0.003, floor_y + 0.0012, cz - 0.5 * len_z + 0.007],
            [cx + 0.003, floor_y + 0.0042, cz + 0.5 * len_z - 0.007],
            mat_idx=mat_dark_idx,
        )
    else:
        # Runs along X
        _add_box_t(
            bm,
            [cx - 0.5 * len_x + 0.007, floor_y + 0.0012, cz - 0.003],
            [cx + 0.5 * len_x - 0.007, floor_y + 0.0042, cz + 0.003],
            mat_idx=mat_dark_idx,
        )


# ---------------------------------------------------------------------------
# Public Module Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    materials: dict | None = None,
) -> dict:
    """Build ground-floor architectural interior trim details under `groups["Cabin_Static"]`."""
    cabin_static = groups["Cabin_Static"]
    arch = layout.get("architecture", {})
    ground_y = float(arch.get("groundFloorY", 0.28))

    # Extract exact wall face coordinates from cabin_layout.json (with verified defaults)
    w_north = _get_wall_by_id(layout, "Wall_North_Exterior")
    w_west = _get_wall_by_id(layout, "Wall_West_Exterior")
    w_east = _get_wall_by_id(layout, "Wall_East_Exterior")
    w_south_well = _get_wall_by_id(layout, "Wall_South_Wellness_Facade")
    w_spine = _get_wall_by_id(layout, "Wall_Interior_Spine_Ground")
    w_sw = _get_wall_by_id(layout, "Wall_Interior_Study_Wellness")

    north_int_z = float(w_north["box"]["max"][2]) if w_north else -2.96
    west_int_x = float(w_west["box"]["max"][0]) if w_west else -4.16
    east_int_x = float(w_east["box"]["min"][0]) if w_east else 4.16
    south_well_int_z = float(w_south_well["box"]["min"][2]) if w_south_well else 1.96

    spine_x_liv = float(w_spine["box"]["min"][0]) if w_spine else 0.48
    spine_x_st = float(w_spine["box"]["max"][0]) if w_spine else 0.72
    sw_z_study = float(w_sw["box"]["min"][2]) if w_sw else 0.28
    sw_z_well = float(w_sw["box"]["max"][2]) if w_sw else 0.52

    op_ls = _get_opening_by_id(w_spine, "Portal_Living_Study")
    ls_z0 = float(op_ls["min"][2]) if op_ls else -2.90
    ls_z1 = float(op_ls["max"][2]) if op_ls else -1.60

    op_sw = _get_opening_by_id(w_sw, "Portal_Study_Wellness")
    sw_x0 = float(op_sw["min"][0]) if op_sw else 0.95
    sw_x1 = float(op_sw["max"][0]) if op_sw else 2.35

    mat_brass, mat_dark = _resolve_trim_materials(materials)

    # =========================================================================
    # Mesh 1: CD_15_Brass_Hardware (4 toggle switch plates + 3 floor outlets)
    # =========================================================================
    bm_brass = bmesh.new()
    # material slots: 0 = brass, 1 = dark anodized reveal/collar
    brass_mats = [mat_brass, mat_dark]

    # 1. 4 Minimalist Brushed-Brass Toggle Switch Plates (Y in [1.227, 1.343])
    switch_specs = (
        # Living North cedar wall (east of tall houseplant, clear of high north window & cd-07)
        ((-0.24, 1.285, north_int_z), (0.0, 0.0, 1.0)),
        # Study Spine wall (entry jamb side of Portal_Living_Study, clear of Prop_Wall_Clock & cd-10)
        ((spine_x_st, 1.285, -1.42), (1.0, 0.0, 0.0)),
        # Study South partition wall (east jamb of Portal_Study_Wellness, clear of framed print X>=2.74)
        ((sw_x1 + 0.17, 1.285, sw_z_study), (0.0, 0.0, -1.0)),
        # Wellness North partition pier (west pier of Portal_Study_Wellness, clear of Towel Rack)
        ((0.5 * (spine_x_st + sw_x0), 1.285, sw_z_well), (0.0, 0.0, 1.0)),
    )
    for pos_t, norm_t in switch_specs:
        _add_toggle_switch_plate(bm_brass, pos_t, norm_t, mat_brass_idx=0, mat_dark_idx=1)

    # 2. 3 Flush Brass Floor Power-Outlet Plates at Y ~ 0.281 (base flush at ground_y = 0.280)
    outlet_coords = (
        (-2.48, 0.66),   # Living: south of coffee table & rug perimeter (rug ends Z=0.545)
        (-0.96, 0.08),   # Living: east of sofa chaise & rug perimeter (clear of stairs X>=-0.72)
        (3.14, -0.78),   # Study: west-south perimeter of walnut desk (clear of chair & desk)
    )
    for ox, oz in outlet_coords:
        _add_floor_power_outlet(bm_brass, ox, oz, ground_y, mat_brass_idx=0, mat_dark_idx=1)

    obj_brass = _finalize_detail_mesh(
        "CD_15_Brass_Hardware", bm_brass, cabin_static, brass_mats, uv_scale=1.0
    )

    # =========================================================================
    # Mesh 2: CD_15_Dark_Steel_Trim (thresholds, shadow-gap collars, HVAC slots)
    # =========================================================================
    bm_dark = bmesh.new()

    # 3. Recessed Door-Jamb Threshold Strips at Portal_Living_Study & Portal_Study_Wellness
    # Span inside clear walnut portal liners (trim_t = 0.018) with <= 3mm projection past wall face
    _add_portal_threshold_strip(
        bm_dark,
        axis="x",
        u0=ls_z0 + 0.018,
        u1=ls_z1 - 0.018,
        c0=spine_x_liv - 0.003,
        c1=spine_x_st + 0.003,
        floor_y=ground_y,
        mat_dark_idx=0,
    )
    _add_portal_threshold_strip(
        bm_dark,
        axis="z",
        u0=sw_x0 + 0.018,
        u1=sw_x1 - 0.018,
        c0=sw_z_study - 0.003,
        c1=sw_z_well + 0.003,
        floor_y=ground_y,
        mat_dark_idx=0,
    )

    # 4. Blackened-Steel Shadow-Gap Portal Jamb Baseboard Collars (Y: 0.280..0.354, 11.5mm proud)
    collar_top_y = ground_y + 0.074
    collar_proj = 0.0115
    # Portal_Living_Study: 4 collars (North & South jambs x Living & Study wall faces)
    for jz0, jz1 in ((ls_z0 - 0.006, ls_z0 + 0.004), (ls_z1 - 0.004, ls_z1 + 0.006)):
        _add_box_t(
            bm_dark,
            [spine_x_liv - collar_proj, ground_y, jz0],
            [spine_x_liv, collar_top_y, jz1],
            mat_idx=0,
        )
        _add_box_t(
            bm_dark,
            [spine_x_st, ground_y, jz0],
            [spine_x_st + collar_proj, collar_top_y, jz1],
            mat_idx=0,
        )

    # Portal_Study_Wellness: 4 collars (West & East jambs x Study & Wellness wall faces)
    for jx0, jx1 in ((sw_x0 - 0.006, sw_x0 + 0.004), (sw_x1 - 0.004, sw_x1 + 0.006)):
        _add_box_t(
            bm_dark,
            [jx0, ground_y, sw_z_study - collar_proj],
            [jx1, collar_top_y, sw_z_study],
            mat_idx=0,
        )
        _add_box_t(
            bm_dark,
            [jx0, ground_y, sw_z_well],
            [jx1, collar_top_y, sw_z_well + collar_proj],
            mat_idx=0,
        )

    # 5. Interior Wall-Junction Shadow-Gap Corner Trim Collars (4 ground-floor room corners)
    corner_size = 0.012
    corner_boxes = (
        # Living NE corner (Wall_Interior_Spine_Ground x Wall_North_Exterior)
        ([spine_x_liv - corner_size, ground_y, north_int_z], [spine_x_liv, collar_top_y, north_int_z + corner_size]),
        # Study NW corner (Wall_Interior_Spine_Ground x Wall_North_Exterior)
        ([spine_x_st, ground_y, north_int_z], [spine_x_st + corner_size, collar_top_y, north_int_z + corner_size]),
        # Study SW corner (Wall_Interior_Spine_Ground x Wall_Interior_Study_Wellness)
        ([spine_x_st, ground_y, sw_z_study - corner_size], [spine_x_st + corner_size, collar_top_y, sw_z_study]),
        # Wellness NW corner (Wall_Interior_Spine_Ground x Wall_Interior_Study_Wellness)
        ([spine_x_st, ground_y, sw_z_well], [spine_x_st + corner_size, collar_top_y, sw_z_well + corner_size]),
    )
    for cmin, cmax in corner_boxes:
        _add_box_t(bm_dark, cmin, cmax, mat_idx=0)

    # 6. 3 Slim Anodized-Dark Linear HVAC Floor Slot Diffusers along Perimeter Windows
    diffuser_specs = (
        # Win_West_Vinyl_Bay (Living West window)
        (west_int_x + 0.10, -1.94, 0.072, 0.84),
        # Door_Patio_Sliding fixed glazing bay (Wellness South window)
        (2.93, south_well_int_z - 0.08, 0.90, 0.072),
        # Win_East_Wellness_Glass (Wellness East floor-to-ceiling window)
        (east_int_x - 0.08, 1.41, 0.072, 0.86),
    )
    for dx, dz, wx, wz in diffuser_specs:
        _add_linear_hvac_diffuser(bm_dark, dx, dz, wx, wz, ground_y, mat_dark_idx=0)

    obj_dark = _finalize_detail_mesh(
        "CD_15_Dark_Steel_Trim", bm_dark, cabin_static, [mat_dark], uv_scale=0.8
    )

    created = [obj_brass, obj_dark]
    total_tris = 0
    used_mats: list[str] = []
    seen_mats: set[str] = set()
    for obj in created:
        obj.data.calc_loop_triangles()
        total_tris += len(obj.data.loop_triangles)
        for m in obj.data.materials:
            if m is not None and m.name not in seen_mats:
                seen_mats.add(m.name)
                used_mats.append(m.name)

    return {
        "module": "cd_15_interior_trim",
        "objects": created,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Verification & Geometry Self-Test
# ---------------------------------------------------------------------------


def _world_aabb_three(obj: bpy.types.Object) -> tuple[list[float], list[float]] | None:
    if obj.type != "MESH" or not obj.data.vertices:
        return None
    mw = obj.matrix_world
    pts = [b2t(mw @ v.co) for v in obj.data.vertices]
    return (
        [min(p[0] for p in pts), min(p[1] for p in pts), min(p[2] for p in pts)],
        [max(p[0] for p in pts), max(p[1] for p in pts), max(p[2] for p in pts)],
    )


def _split_mesh_islands_three_aabbs(obj: bpy.types.Object) -> list[tuple[list[float], list[float]]]:
    """Compute per-connected-component Three.js Y-up AABBs for fine spatial checks."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    mw = obj.matrix_world
    visited: set[int] = set()
    islands: list[tuple[list[float], list[float]]] = []
    for v in bm.verts:
        if v.index in visited:
            continue
        stack = [v]
        visited.add(v.index)
        comp_pts: list[tuple[float, float, float]] = []
        while stack:
            cur = stack.pop()
            comp_pts.append(b2t(mw @ cur.co))
            for e in cur.link_edges:
                nb = e.other_vert(cur)
                if nb.index not in visited:
                    visited.add(nb.index)
                    stack.append(nb)
        islands.append((
            [min(p[0] for p in comp_pts), min(p[1] for p in comp_pts), min(p[2] for p in comp_pts)],
            [max(p[0] for p in comp_pts), max(p[1] for p in comp_pts), max(p[2] for p in comp_pts)],
        ))
    bm.free()
    return islands


def _box_overlap(a_min: Sequence[float], a_max: Sequence[float], b_min: Sequence[float], b_max: Sequence[float], eps: float = 0.002) -> bool:
    return (
        a_min[0] + eps < b_max[0]
        and a_max[0] - eps > b_min[0]
        and a_min[1] + eps < b_max[1]
        and a_max[1] - eps > b_min[1]
        and a_min[2] + eps < b_max[2]
        and a_max[2] - eps > b_min[2]
    )


def _run_self_test() -> None:
    """Standalone Blender verification for cd_15_interior_trim.py."""
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with open(layout_path, "r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    for gname in layout["structuralGroups"].keys():
        empty = bpy.data.objects.new(gname, None)
        empty.location = (0.0, 0.0, 0.0)
        bpy.context.scene.collection.objects.link(empty)
        groups[gname] = empty

    res = build_detail(layout, groups, materials=None)
    bpy.context.view_layer.update()

    assert res["module"] == "cd_15_interior_trim", f"Unexpected module name: {res['module']}"
    objs = res["objects"]
    assert 1 <= len(objs) <= 2, f"Expected 1-2 merged objects, got {len(objs)}"
    total_tris = int(res["triangles"])
    assert 350 <= total_tris <= 650, f"Triangle budget out of [350, 650]: {total_tris}"

    dimmer_pos = [0.46, 1.38, -1.52]
    for prop in layout.get("props", []):
        if prop.get("nodeName") == "Prop_Main_Dimmer":
            dimmer_pos = list(prop["position"])
            break

    wall_boxes = [
        (w["id"], w["box"]["min"], w["box"]["max"], w.get("openings", []))
        for w in layout["architecture"]["walls"]
    ]
    furn_boxes = [
        (fp["id"], fp["min"], fp["max"])
        for fp in layout["architecture"]["furnitureFootprints"]
        if not fp.get("walkable", False)
    ]

    for obj in objs:
        assert obj.name.startswith("CD_15_"), f"Object must be named CD_15_*: {obj.name}"
        assert obj.parent == groups["Cabin_Static"], f"{obj.name} must be parented to Cabin_Static"
        assert obj.data.uv_layers.get("UVMap") is not None, f"{obj.name} missing UVMap"

        # Verify manifoldness, non-zero face normals, and no NaNs
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        bm.normal_update()
        for v in bm.verts:
            assert not any(math.isnan(c) or math.isinf(c) for c in v.co), f"NaN vertex in {obj.name}"
        for e in bm.edges:
            assert e.is_manifold, f"Non-manifold edge in {obj.name}"
        for f in bm.faces:
            assert f.normal.length > 0.99, f"Zero/degenerate normal in {obj.name}"
            assert f.calc_area() > 1e-8, f"Zero-area face in {obj.name}"
        bm.free()

        # Verify standalone lightweight Principled BSDF material rules
        for mat in obj.data.materials:
            assert mat is not None and mat.node_tree is not None
            nodes = mat.node_tree.nodes
            types = {n.type for n in nodes}
            assert types == {"BSDF_PRINCIPLED", "OUTPUT_MATERIAL"}, (
                f"Standalone material {mat.name} has disallowed nodes: {types}"
            )
            bsdf = next(n for n in nodes if n.type == "BSDF_PRINCIPLED")
            assert abs(bsdf.inputs["Coat Weight"].default_value - 0.0) < 1e-6
            assert abs(bsdf.inputs["Sheen Weight"].default_value - 0.0) < 1e-6
            assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-6

        # Verify every connected island lies >= floor Y=0.28, clears Prop_Main_Dimmer,
        # clears solid walls (except doorway threshold inside opening), and clears furniture!
        for imin, imax in _split_mesh_islands_three_aabbs(obj):
            assert imin[1] >= 0.2799, f"Island below ground floor Y=0.28 in {obj.name}: {imin}..{imax}"
            dist_dimmer = math.sqrt(
                (0.5 * (imin[0] + imax[0]) - dimmer_pos[0]) ** 2
                + (0.5 * (imin[1] + imax[1]) - dimmer_pos[1]) ** 2
                + (0.5 * (imin[2] + imax[2]) - dimmer_pos[2]) ** 2
            )
            assert dist_dimmer > 0.25, f"Switch too close to Prop_Main_Dimmer: {dist_dimmer:.3f}m"

            for wid, wmin, wmax, openings in wall_boxes:
                if _box_overlap(imin, imax, wmin, wmax, eps=0.004):
                    in_op = any(
                        _box_overlap(imin, imax, op["min"], op["max"], eps=-0.004)
                        and imin[1] >= op["min"][1] - 0.002
                        and imax[1] <= op["max"][1] + 0.002
                        for op in openings
                    )
                    assert in_op, f"Island {imin}..{imax} in {obj.name} clips wall {wid}"

            for fid, fmin, fmax in furn_boxes:
                assert not _box_overlap(imin, imax, fmin, fmax, eps=0.004), (
                    f"Island {imin}..{imax} in {obj.name} clips furniture {fid}"
                )

    print("=== cd_15_interior_trim.py Self-Test Summary ===")
    print(f"Module:     {res['module']}")
    print(f"Triangles:  {total_tris} (budget 350..650)")
    print(f"Materials:  {res['materials']}")
    for obj in objs:
        bb = _world_aabb_three(obj)
        assert bb is not None
        obj.data.calc_loop_triangles()
        print(
            f"  - {obj.name}: {len(obj.data.loop_triangles)} tris | "
            f"Three.js AABB min={[round(x, 4) for x in bb[0]]} max={[round(x, 4) for x in bb[1]]}"
        )
    print("ALL SELF-TEST ASSERTIONS PASSED!")


if __name__ == "__main__":
    _run_self_test()
