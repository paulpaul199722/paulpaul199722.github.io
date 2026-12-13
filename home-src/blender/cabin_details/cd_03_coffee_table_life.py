#!/usr/bin/env python3
"""Blender 5.3 micro-detail module: Living Room Coffee Table Life (`cd_03_coffee_table_life`).

Adds five grounded, zero-collision Nordic editorial living vignettes on and beside
`Living_Coffee_Table` (avoiding every vertex of `Living_CoffeeTable_Decor`, pedestals,
sofa, and fireplace hearth):
  1. Open Nordic architecture monograph spread with curved gull-wing page arches,
     recessed spine gutter crease, ochre editorial plate & silk ribbon bookmark
     (South-West tabletop foreground crescent, Y = 0.680).
  2. Chamfered low-rimmed oiled-walnut serving tray
     (North tabletop crescent facing the sofa, Y = 0.680).
  3. Hand-thrown porcelain pour-over handle cup & sculpted saucer with glossy
     espresso crema surface (seated flush in the walnut serving tray bed, Y = 0.686).
  4. Pair of faceted hexagonal brushed-brass coasters with recessed charcoal pads
     (South-East tabletop foreground pocket, Y = 0.680).
  5. 12-inch vinyl record sleeve with charcoal cover artwork, paper inner lip,
     and partially slid-out black vinyl LP with crimson center label
     (resting casually on `Living_Area_Rug` beside the South-West table edge, Y = 0.295).

Public entrypoint:
    build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict

Coordinate convention:
    Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front].
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

MODULE_NAME = "cd_03_coffee_table_life"
TRIANGLE_MIN = 350
TRIANGLE_MAX = 650

# Canonical `Living_Coffee_Table` pill/stadium top geometry from `sculpt_living.py`
TABLE_HALF_STRAIGHT_X = 0.070
TABLE_FLAT_RADIUS = 0.261  # 0.270 outer radius - 0.009 top bevel inset


# ---------------------------------------------------------------------------
# Coordinate & Color Helpers
# ---------------------------------------------------------------------------


def three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) [+Y up, +Z front] to Blender (x, -z, y) [+Z up, -Y front]."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def blender_to_three(vec: Vector) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(vec.x), float(vec.z), -float(vec.y))


def _srgb_to_linear(c: float) -> float:
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        alpha,
    )


def _set_bsdf_input(bsdf: bpy.types.Node, name: str, value: Any) -> None:
    inp = bsdf.inputs.get(name)
    if inp is not None:
        inp.default_value = value


# ---------------------------------------------------------------------------
# Material Resolution (Zero-Bloat Reuse + Lightweight Standalone Fallback)
# ---------------------------------------------------------------------------


_MATERIAL_SPECS: dict[str, tuple[str, str, float, float]] = {
    # palette_key -> (canonical_mat_name, srgb_hex, roughness, metallic)
    "book_pages": ("Mat_Int_Book_Pages", "#e6dfd2", 0.82, 0.0),
    "book_charcoal": ("Mat_Int_Book_Charcoal", "#25282e", 0.72, 0.0),
    "book_ochre": ("Mat_Int_Book_Ochre", "#9c723b", 0.72, 0.0),
    "porcelain_white": ("Mat_Int_Porcelain_White", "#e9e5de", 0.18, 0.0),
    "espresso_crema": ("Mat_Int_Espresso_Crema", "#3d1f0e", 0.20, 0.0),
    "walnut": ("Mat_Int_Walnut_Oiled", "#5c3b23", 0.42, 0.0),
    "brass": ("Mat_Int_Brass_Brushed", "#c99b56", 0.28, 0.92),
    "vinyl_black": ("Mat_Int_Vinyl_Black", "#0d0e11", 0.18, 0.04),
    "vinyl_label_crimson": ("Mat_Int_Vinyl_Label_Crimson", "#a23628", 0.46, 0.0),
}


def _resolve_material(
    palette_key: str,
    materials: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse an existing scene/palette material or build a clean standalone Principled BSDF."""
    mat_name, hex_col, roughness, metallic = _MATERIAL_SPECS[palette_key]

    if materials:
        found = materials.get(mat_name) or materials.get(palette_key)
        if found is not None:
            return found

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

    _set_bsdf_input(bsdf, "Base Color", _hex_to_linear_rgba(hex_col, 1.0))
    _set_bsdf_input(bsdf, "Metallic", metallic)
    _set_bsdf_input(bsdf, "Roughness", roughness)
    _set_bsdf_input(bsdf, "Coat Weight", 0.0)
    _set_bsdf_input(bsdf, "Sheen Weight", 0.0)
    _set_bsdf_input(bsdf, "Specular IOR Level", 0.5)
    return mat


# ---------------------------------------------------------------------------
# Mesh / UV / BMesh Primitives
# ---------------------------------------------------------------------------


def _apply_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Create meter-scale deterministic triplanar box-projected UVs on `UVMap`."""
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


def _finalize_bmesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: list[bpy.types.Material],
    parent: bpy.types.Object | None,
    *,
    uv_scale: float = 1.0,
) -> bpy.types.Object:
    """Recalculate outward normals, assign materials & meter-scale UVMap, and parent to group."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)

    mesh.update()
    _apply_box_uv(mesh, scale=uv_scale)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def _bm_add_box(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    center: Vector | tuple[float, float, float],
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Add a closed manifold box transformed in Blender space."""
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    sx, sy, sz = size
    for v in ret["verts"]:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=ret["verts"])
    new_fs = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    for f in new_fs:
        f.material_index = mat_idx
        f.smooth = smooth
    return new_fs


def _bm_add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    center: Vector | tuple[float, float, float],
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    segments: int = 10,
    band_mats: Sequence[int] | None = None,
    default_mat: int = 0,
    bottom_mat: int | None = None,
    top_mat: int | None = None,
    smooth_sides: bool = True,
) -> list[bmesh.types.BMFace]:
    """Revolve a `(radius, z)` profile around Blender local +Z into a closed manifold solid."""
    prev_faces = set(bm.faces)
    n_prof = len(profile_rz)
    rings: list[list[bmesh.types.BMVert]] = []

    for r_val, pz in profile_rz:
        row: list[bmesh.types.BMVert] = []
        for si in range(segments):
            ang = (2.0 * math.pi * si) / segments
            row.append(bm.verts.new((math.cos(ang) * r_val, math.sin(ang) * r_val, pz)))
        rings.append(row)

    for ri in range(n_prof - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        mi = band_mats[ri] if (band_mats is not None and ri < len(band_mats)) else default_mat
        for si in range(segments):
            sj = (si + 1) % segments
            f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
            f.material_index = mi
            f.smooth = smooth_sides

    # Crisp flat caps
    if profile_rz[0][0] > 1e-5:
        fb = bm.faces.new(list(reversed(rings[0])))
        fb.material_index = default_mat if bottom_mat is None else bottom_mat
        fb.smooth = False
    if profile_rz[-1][0] > 1e-5:
        ft = bm.faces.new(rings[-1])
        ft.material_index = default_mat if top_mat is None else top_mat
        ft.smooth = False

    new_fs = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    all_verts = list({v for f in new_fs for v in f.verts})
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=all_verts)
    return new_fs


def _bm_add_swept_tube(
    bm: bmesh.types.BMesh,
    points: Sequence[Vector | tuple[float, float, float]],
    radius: float,
    *,
    segments: int = 4,
    mat_idx: int = 0,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Sweep a closed manifold circular/polygonal tube along a 3D polyline."""
    pts = [Vector(p) for p in points]
    n_pts = len(pts)
    if n_pts < 2:
        return []

    prev_faces = set(bm.faces)
    tangents: list[Vector] = []
    for i in range(n_pts):
        if i == 0:
            t = pts[1] - pts[0]
        elif i == n_pts - 1:
            t = pts[-1] - pts[-2]
        else:
            t = (pts[i + 1] - pts[i]).normalized() + (pts[i] - pts[i - 1]).normalized()
        tangents.append(t.normalized() if t.length > 1e-6 else Vector((0.0, 0.0, 1.0)))

    t0 = tangents[0]
    ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.92 else Vector((1.0, 0.0, 0.0))
    n_vec = (ref - t0 * ref.dot(t0)).normalized()
    b_vec = t0.cross(n_vec).normalized()

    rings: list[list[bmesh.types.BMVert]] = []
    for i in range(n_pts):
        if i > 0:
            q = tangents[i - 1].rotation_difference(tangents[i])
            n_vec = q @ n_vec
            n_vec = (n_vec - tangents[i] * n_vec.dot(tangents[i])).normalized()
            b_vec = tangents[i].cross(n_vec).normalized()
        row: list[bmesh.types.BMVert] = []
        for si in range(segments):
            ang = (2.0 * math.pi * si) / segments
            offset = (n_vec * math.cos(ang) + b_vec * math.sin(ang)) * radius
            row.append(bm.verts.new(pts[i] + offset))
        rings.append(row)

    for i in range(n_pts - 1):
        r0, r1 = rings[i], rings[i + 1]
        for si in range(segments):
            sj = (si + 1) % segments
            f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
            f.material_index = mat_idx
            f.smooth = smooth

    f0 = bm.faces.new(list(reversed(rings[0])))
    f0.material_index = mat_idx
    f0.smooth = False
    f1 = bm.faces.new(rings[-1])
    f1.material_index = mat_idx
    f1.smooth = False

    return [f for f in bm.faces if f not in prev_faces and f.is_valid]


# ---------------------------------------------------------------------------
# 5 Bespoke Coffee Table Life Sculptures
# ---------------------------------------------------------------------------


def _add_open_nordic_magazine(
    bm: bmesh.types.BMesh,
    pos_three: tuple[float, float, float],
    yaw_deg: float,
    *,
    mat_pages: int,
    mat_cover: int,
    mat_ochre: int,
) -> None:
    """1. Open Nordic architectural monograph spread with curved page arches, spine crease,
    editorial ochre elevation print plate & silk ribbon bookmark resting flush on tabletop.
    """
    spread_w = 0.198
    page_d = 0.120
    cover_t = 0.0026
    half_pw = spread_w * 0.5 - 0.003
    half_pd = page_d * 0.5 - 0.003

    base_bl = three_to_blender(pos_three)
    rot_m = Euler((0.0, 0.0, math.radians(yaw_deg)), "XYZ").to_matrix()

    def to_world(lx: float, ly: float, lz: float) -> Vector:
        return base_bl + (rot_m @ Vector((lx, ly, lz)))

    # Hardcover linen backing board (exact bottom at z=0.0 -> table_top_y)
    _bm_add_box(
        bm,
        (spread_w, page_d, cover_t),
        center=to_world(0.0, 0.0, cover_t * 0.5),
        rot=(0.0, 0.0, math.radians(yaw_deg)),
        mat_idx=mat_cover,
        smooth=False,
    )

    # Softly curved 9-station gull-wing open page arches with crisp central spine crease
    # (u in [-1, 1], z_top above table_top_y); asymmetric thickness for natural reading progress
    profile_u_z: list[tuple[float, float]] = [
        (-1.00, 0.0094),
        (-0.74, 0.0148),
        (-0.44, 0.0176),
        (-0.15, 0.0128),
        (0.00, 0.0054),   # central spine gutter valley
        (0.15, 0.0118),
        (0.44, 0.0158),
        (0.74, 0.0132),
        (1.00, 0.0082),
    ]
    n_s = len(profile_u_z)
    top_front: list[bmesh.types.BMVert] = []
    top_back: list[bmesh.types.BMVert] = []
    bot_front: list[bmesh.types.BMVert] = []
    bot_back: list[bmesh.types.BMVert] = []

    for u, zt in profile_u_z:
        lx = u * half_pw
        top_front.append(bm.verts.new(to_world(lx, -half_pd, zt)))
        top_back.append(bm.verts.new(to_world(lx, +half_pd, zt)))
        bot_front.append(bm.verts.new(to_world(lx, -half_pd, cover_t)))
        bot_back.append(bm.verts.new(to_world(lx, +half_pd, cover_t)))

    for i in range(n_s - 1):
        # Curved open page spread surface (smooth arches, crisp gutter crease at i=3,4)
        f_top = bm.faces.new((top_front[i], top_front[i + 1], top_back[i + 1], top_back[i]))
        f_top.material_index = mat_pages
        f_top.smooth = i not in (3, 4)

        f_bot = bm.faces.new((bot_front[i + 1], bot_front[i], bot_back[i], bot_back[i + 1]))
        f_bot.material_index = mat_pages
        f_bot.smooth = False

        # Crisp front & back stacked page-block edges
        f_fr = bm.faces.new((bot_front[i], bot_front[i + 1], top_front[i + 1], top_front[i]))
        f_fr.material_index = mat_pages
        f_fr.smooth = False

        f_bk = bm.faces.new((bot_back[i + 1], bot_back[i], top_back[i], top_back[i + 1]))
        f_bk.material_index = mat_pages
        f_bk.smooth = False

    # Outer left & right fore-edge page-block caps
    f_l = bm.faces.new((bot_back[0], bot_front[0], top_front[0], top_back[0]))
    f_l.material_index = mat_pages
    f_l.smooth = False
    f_r = bm.faces.new((bot_front[-1], bot_back[-1], top_back[-1], top_front[-1]))
    f_r.material_index = mat_pages
    f_r.smooth = False

    # Ochre architectural print block conforming cleanly to the right page arch (stations 5, 6, 7)
    plate_idx = (5, 6, 7)
    p_hy = half_pd * 0.62
    p_lift = 0.0005
    p_thick = 0.0007
    pt_f, pt_b, pb_f, pb_b = [], [], [], []
    for idx in plate_idx:
        u, zt = profile_u_z[idx]
        lx = u * half_pw
        pb_f.append(bm.verts.new(to_world(lx, -p_hy, zt + p_lift)))
        pb_b.append(bm.verts.new(to_world(lx, +p_hy, zt + p_lift)))
        pt_f.append(bm.verts.new(to_world(lx, -p_hy, zt + p_lift + p_thick)))
        pt_b.append(bm.verts.new(to_world(lx, +p_hy, zt + p_lift + p_thick)))

    for j in range(len(plate_idx) - 1):
        for verts_quad in (
            (pt_f[j], pt_f[j + 1], pt_b[j + 1], pt_b[j]),
            (pb_f[j + 1], pb_f[j], pb_b[j], pb_b[j + 1]),
            (pb_f[j], pb_f[j + 1], pt_f[j + 1], pt_f[j]),
            (pb_b[j + 1], pb_b[j], pt_b[j], pt_b[j + 1]),
        ):
            f = bm.faces.new(verts_quad)
            f.material_index = mat_ochre
            f.smooth = False
    for verts_cap in (
        (pb_b[0], pb_f[0], pt_f[0], pt_b[0]),
        (pb_f[-1], pb_b[-1], pt_b[-1], pt_f[-1]),
    ):
        fc = bm.faces.new(verts_cap)
        fc.material_index = mat_ochre
        fc.smooth = False

    # Silk ochre ribbon bookmark emerging from front spine crease resting flush on tabletop
    rib_len = 0.018
    rib_t = 0.0014
    _bm_add_box(
        bm,
        (0.007, rib_len, rib_t),
        center=to_world(0.002, -(page_d * 0.5 + rib_len * 0.42), rib_t * 0.5),
        rot=(0.0, 0.0, math.radians(yaw_deg - 11.0)),
        mat_idx=mat_ochre,
        smooth=False,
    )


def _add_walnut_serving_tray(
    bm: bmesh.types.BMesh,
    pos_three: tuple[float, float, float],
    yaw_deg: float,
    *,
    mat_walnut: int,
) -> float:
    """2. Chamfered low-rimmed oiled-walnut serving tray resting flush on tabletop.

    Returns the exact Three.js Y height of the recessed inner serving bed.
    """
    hx, hy = 0.094, 0.058   # 18.8 cm x 11.6 cm outer footprint
    chamfer = 0.012
    rim_h = 0.0145
    bed_h = 0.0060

    def rect8(rx: float, ry: float, ch: float) -> list[tuple[float, float]]:
        c = min(ch, rx * 0.35, ry * 0.35)
        return [
            (rx - c, -ry),
            (rx, -ry + c),
            (rx, ry - c),
            (rx - c, ry),
            (-rx + c, ry),
            (-rx, ry - c),
            (-rx, -ry + c),
            (-rx + c, -ry),
        ]

    # Profile from bottom chamfer -> flared outer rim -> crisp flat top -> recessed inner bed
    ring_specs = [
        (0.0040, 0.0000),  # flush underside chamfer on table_top_y
        (0.0000, rim_h),   # crisp flared outer lip
        (0.0065, rim_h),   # flat top rim thickness
        (0.0105, bed_h),   # gently sloped inner wall to recessed bed
    ]

    base_bl = three_to_blender(pos_three)
    rot_m = Euler((0.0, 0.0, math.radians(yaw_deg)), "XYZ").to_matrix()

    rings: list[list[bmesh.types.BMVert]] = []
    for inset, pz in ring_specs:
        pts = rect8(hx - inset, hy - inset, max(0.005, chamfer - inset * 0.35))
        row = [bm.verts.new(base_bl + (rot_m @ Vector((px, py, pz)))) for px, py in pts]
        rings.append(row)

    n_seg = 8
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for si in range(n_seg):
            sj = (si + 1) % n_seg
            f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
            f.material_index = mat_walnut
            f.smooth = False

    fb = bm.faces.new(list(reversed(rings[0])))
    fb.material_index = mat_walnut
    fb.smooth = False
    ft = bm.faces.new(rings[-1])
    ft.material_index = mat_walnut
    ft.smooth = False

    return pos_three[1] + bed_h


def _add_pourover_cup_and_saucer(
    bm: bmesh.types.BMesh,
    pos_three: tuple[float, float, float],
    handle_yaw_deg: float,
    *,
    mat_porcelain: int,
    mat_crema: int,
) -> None:
    """3. Hand-thrown porcelain pour-over cup with curved C-handle & espresso crema surface,
    nested cleanly inside a sculpted glazed-porcelain saucer.
    """
    base_bl = three_to_blender(pos_three)
    well_z = 0.0040

    # Sculpted porcelain saucer (exact bottom at z=0.0 -> tray bed Y)
    saucer_profile = [
        (0.0245, 0.0000),  # foot ring bottom
        (0.0440, 0.0112),  # gently flared saucer rim
        (0.0418, 0.0120),  # rounded glazed lip
        (0.0235, well_z),  # recessed cup-seating well
    ]
    _bm_add_lathe(
        bm,
        saucer_profile,
        center=base_bl,
        segments=12,
        default_mat=mat_porcelain,
        bottom_mat=mat_porcelain,
        top_mat=mat_porcelain,
        smooth_sides=True,
    )

    # Tapered porcelain cup seated strictly inside saucer well (z = well_z) with integrated
    # glossy espresso crema surface closing the interior manifold
    cup_center_bl = base_bl + Vector((0.0, 0.0, well_z))
    cup_profile = [
        (0.0195, 0.0000),  # cup foot seated flush in saucer well
        (0.0285, 0.0170),  # organic belly curve
        (0.0315, 0.0540),  # flared drinking lip outer
        (0.0280, 0.0540),  # glazed lip thickness
        (0.0265, 0.0455),  # recessed interior wall down to coffee level
    ]
    _bm_add_lathe(
        bm,
        cup_profile,
        center=cup_center_bl,
        segments=12,
        band_mats=[mat_porcelain, mat_porcelain, mat_porcelain, mat_porcelain],
        bottom_mat=mat_porcelain,
        top_mat=mat_crema,
        smooth_sides=True,
    )

    # Graceful curved C-handle swept into cup wall (zero gap)
    rot_m = Euler((0.0, 0.0, math.radians(handle_yaw_deg)), "XYZ").to_matrix()
    local_handle = [
        Vector((0.0245, 0.0, 0.0165)),
        Vector((0.0390, 0.0, 0.0195)),
        Vector((0.0435, 0.0, 0.0330)),
        Vector((0.0390, 0.0, 0.0450)),
        Vector((0.0275, 0.0, 0.0470)),
    ]
    world_handle = [cup_center_bl + (rot_m @ p) for p in local_handle]
    _bm_add_swept_tube(bm, world_handle, radius=0.0034, segments=4, mat_idx=mat_porcelain, smooth=True)


def _add_brass_coaster_pair(
    bm: bmesh.types.BMesh,
    specs: Sequence[tuple[tuple[float, float, float], float]],
    *,
    mat_brass: int,
    mat_pad: int,
) -> None:
    """4. Pair of faceted hexagonal brushed-brass coasters with recessed charcoal pads."""
    coaster_profile = [
        (0.0405, 0.0000),  # bottom chamfer flush on table_top_y
        (0.0420, 0.0055),  # crisp machined hexagonal outer wall
        (0.0355, 0.0055),  # raised brushed-brass rim lip
        (0.0345, 0.0036),  # recessed coaster pad well
    ]
    for pos_three, yaw_deg in specs:
        _bm_add_lathe(
            bm,
            coaster_profile,
            center=three_to_blender(pos_three),
            rot=(0.0, 0.0, math.radians(yaw_deg)),
            segments=6,
            band_mats=[mat_brass, mat_brass, mat_brass],
            bottom_mat=mat_brass,
            top_mat=mat_pad,
            smooth_sides=False,
        )


def _add_vinyl_record_sleeve(
    bm: bmesh.types.BMesh,
    pos_three: tuple[float, float, float],
    yaw_deg: float,
    *,
    mat_sleeve: int,
    mat_artwork: int,
    mat_inner_paper: int,
    mat_vinyl: int,
    mat_label: int,
) -> None:
    """5. 12-inch vinyl record sleeve (31.2 cm square) resting flush on the wool rug beside
    the South-West table edge, with black LP record & crimson center label sliding out.
    """
    sleeve_w = 0.312
    sleeve_t = 0.0052
    base_bl = three_to_blender(pos_three)
    rot_z = math.radians(yaw_deg)
    rot_m = Euler((0.0, 0.0, rot_z), "XYZ").to_matrix()

    def to_world(lx: float, ly: float, lz: float) -> Vector:
        return base_bl + (rot_m @ Vector((lx, ly, lz)))

    # Outer 12-inch cardboard jacket (exact bottom at z=0.0 -> rug_top_y)
    _bm_add_box(
        bm,
        (sleeve_w, sleeve_w, sleeve_t),
        center=to_world(0.0, 0.0, sleeve_t * 0.5),
        rot=(0.0, 0.0, rot_z),
        mat_idx=mat_sleeve,
        smooth=False,
    )

    # Minimalist Nordic charcoal graphic artwork block on top cover face
    art_t = 0.0006
    _bm_add_box(
        bm,
        (sleeve_w * 0.62, sleeve_w * 0.56, art_t),
        center=to_world(-0.022, 0.018, sleeve_t + art_t * 0.5),
        rot=(0.0, 0.0, rot_z),
        mat_idx=mat_artwork,
        smooth=False,
    )

    # Cream paper inner sleeve lip peeking slightly out of open right mouth
    lip_w = 0.010
    lip_t = 0.0034
    _bm_add_box(
        bm,
        (lip_w, sleeve_w * 0.96, lip_t),
        center=to_world(sleeve_w * 0.5 + lip_w * 0.40, 0.0, sleeve_t * 0.5),
        rot=(0.0, 0.0, rot_z),
        mat_idx=mat_inner_paper,
        smooth=False,
    )

    # 12-inch black vinyl LP disc (Ø 29.8 cm) partially slid 14.5 cm out of the sleeve,
    # revealing both the grooved black playing surface and the crimson center label (Ø 10.0 cm)
    vinyl_z0 = 0.0014  # supported inside 5.2mm sleeve thickness (top = 0.0039 < 0.0052)
    vinyl_profile = [
        (0.1490, 0.0000),  # outer disc underside
        (0.1490, 0.0022),  # outer vinyl rim edge
        (0.0500, 0.0025),  # grooved black playing surface tapering gently to center label
    ]
    _bm_add_lathe(
        bm,
        vinyl_profile,
        center=to_world(0.145, 0.0, vinyl_z0),
        rot=(0.0, 0.0, rot_z),
        segments=14,
        band_mats=[mat_vinyl, mat_vinyl],
        bottom_mat=mat_vinyl,
        top_mat=mat_label,
        smooth_sides=True,
    )


# ---------------------------------------------------------------------------
# Layout Anchor Resolution & Public Entrypoint
# ---------------------------------------------------------------------------


def _extract_anchors(layout: dict[str, Any]) -> tuple[float, float, float, float]:
    """Read `(table_cx, table_cz, table_top_y, rug_top_y)` from `cabin_layout.json`."""
    cx, cz, table_top_y, rug_top_y = -2.50, -0.20, 0.680, 0.295
    footprints = layout.get("architecture", {}).get("furnitureFootprints", [])
    for fp in footprints:
        fp_id = fp.get("id")
        if fp_id == "Furn_Living_CoffeeTable":
            mn, mx = fp["min"], fp["max"]
            cx = 0.5 * (float(mn[0]) + float(mx[0]))
            cz = 0.5 * (float(mn[2]) + float(mx[2]))
            table_top_y = float(mx[1])
        elif fp_id == "Furn_Living_Rug":
            rug_top_y = float(fp["max"][1])
    return cx, cz, table_top_y, rug_top_y


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    materials: dict[str, bpy.types.Material] | None = None,
) -> dict[str, Any]:
    """Build living room coffee table life micro-details under `groups['Cabin_Static']`."""
    static_grp = groups.get("Cabin_Static")
    cx, cz, table_top_y, rug_top_y = _extract_anchors(layout or {})

    # Resolve all reusable lightweight standard materials
    m_pages = _resolve_material("book_pages", materials)
    m_charcoal = _resolve_material("book_charcoal", materials)
    m_ochre = _resolve_material("book_ochre", materials)
    m_porcelain = _resolve_material("porcelain_white", materials)
    m_crema = _resolve_material("espresso_crema", materials)
    m_walnut = _resolve_material("walnut", materials)
    m_brass = _resolve_material("brass", materials)
    m_vinyl = _resolve_material("vinyl_black", materials)
    m_crimson = _resolve_material("vinyl_label_crimson", materials)

    # -----------------------------------------------------------------------
    # Mesh 1: CD_03_CoffeeTable_Tabletop (Magazine, Walnut Tray, Cup/Saucer, Brass Coasters)
    # -----------------------------------------------------------------------
    bm_top = bmesh.new()
    top_mats = [
        m_pages,      # 0 - open monograph pages
        m_charcoal,   # 1 - monograph linen boards & coaster recessed pads
        m_ochre,      # 2 - editorial photo plate & silk bookmark ribbon
        m_walnut,     # 3 - chamfered low-rimmed serving tray
        m_porcelain,  # 4 - hand-thrown pour-over cup & saucer
        m_crema,      # 5 - dark glossy espresso crema surface
        m_brass,      # 6 - hexagonal brushed-brass coasters
    ]

    # 1. Open Nordic architectural monograph spread (South-West hero foreground crescent)
    _add_open_nordic_magazine(
        bm_top,
        pos_three=(cx - 0.048, table_top_y, cz + 0.174),
        yaw_deg=-6.0,
        mat_pages=0,
        mat_cover=1,
        mat_ochre=2,
    )

    # 2. Chamfered low-rimmed walnut serving tray (North sofa-facing crescent)
    tray_x = cx + 0.012
    tray_z = cz - 0.188
    tray_yaw_deg = -4.5
    tray_bed_y = _add_walnut_serving_tray(
        bm_top,
        pos_three=(tray_x, table_top_y, tray_z),
        yaw_deg=tray_yaw_deg,
        mat_walnut=3,
    )

    # 3. Hand-thrown pour-over handle cup & saucer seated flush inside the walnut tray
    tray_rot = math.radians(tray_yaw_deg)
    cup_lx = 0.026  # subtle Nordic asymmetry inside tray bed
    cup_x = tray_x + cup_lx * math.cos(tray_rot)
    cup_z = tray_z - cup_lx * math.sin(tray_rot)
    _add_pourover_cup_and_saucer(
        bm_top,
        pos_three=(cup_x, tray_bed_y, cup_z),
        handle_yaw_deg=tray_yaw_deg + 36.0,
        mat_porcelain=4,
        mat_crema=5,
    )

    # 4. Pair of hexagonal brushed-brass coasters (South-East foreground pocket)
    _add_brass_coaster_pair(
        bm_top,
        specs=[
            ((cx + 0.114, table_top_y, cz + 0.184), 14.0),
            ((cx + 0.200, table_top_y, cz + 0.144), -22.0),
        ],
        mat_brass=6,
        mat_pad=1,
    )

    obj_top = _finalize_bmesh(
        bm_top,
        "CD_03_CoffeeTable_Tabletop",
        top_mats,
        static_grp,
        uv_scale=1.0,
    )

    # -----------------------------------------------------------------------
    # Mesh 2: CD_03_CoffeeTable_VinylSleeve (12-inch LP Sleeve + Peeking Black Vinyl)
    # -----------------------------------------------------------------------
    bm_vinyl = bmesh.new()
    vinyl_mats = [
        m_ochre,     # 0 - 12-inch cardboard outer jacket
        m_charcoal,  # 1 - minimalist Nordic cover graphic block
        m_pages,     # 2 - cream paper inner sleeve lip
        m_vinyl,     # 3 - grooved 12-inch black vinyl LP disc
        m_crimson,   # 4 - crimson center record label
    ]

    # 5. Resting casually on `Living_Area_Rug` right beside the South-West table edge
    _add_vinyl_record_sleeve(
        bm_vinyl,
        pos_three=(cx - 0.315, rug_top_y, cz + 0.370),
        yaw_deg=-8.0,
        mat_sleeve=0,
        mat_artwork=1,
        mat_inner_paper=2,
        mat_vinyl=3,
        mat_label=4,
    )

    obj_vinyl = _finalize_bmesh(
        bm_vinyl,
        "CD_03_CoffeeTable_VinylSleeve",
        vinyl_mats,
        static_grp,
        uv_scale=1.0,
    )

    created = [obj_top, obj_vinyl]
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
        "module": MODULE_NAME,
        "objects": [o.name for o in created],
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Test & Geometric Contract Assertions
# ---------------------------------------------------------------------------


def _run_standalone_self_test() -> None:
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with layout_path.open("r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    cabin_static = bpy.data.objects.new("Cabin_Static", None)
    bpy.context.scene.collection.objects.link(cabin_static)
    groups = {"Cabin_Static": cabin_static}

    result = build_detail(layout, groups, materials=None)
    cx, cz, table_top_y, rug_top_y = _extract_anchors(layout)

    assert result["module"] == MODULE_NAME, f"Unexpected module name: {result['module']}"
    assert 1 <= len(result["objects"]) <= 2, f"Expected 1-2 merged meshes, got {result['objects']}"
    total_tris = int(result["triangles"])
    assert TRIANGLE_MIN <= total_tris <= TRIANGLE_MAX, (
        f"Triangle budget violation: {total_tris} not in [{TRIANGLE_MIN}, {TRIANGLE_MAX}]"
    )

    for obj_name in result["objects"]:
        assert obj_name.startswith("CD_03_"), f"Object name must start with CD_03_: {obj_name}"
        obj = bpy.data.objects[obj_name]
        assert obj.parent == cabin_static, f"{obj_name} is not parented to Cabin_Static"
        mesh = obj.data
        assert "UVMap" in mesh.uv_layers, f"{obj_name} missing UVMap"
        assert len(mesh.polygons) > 0, f"{obj_name} has zero polygons"

        for poly in mesh.polygons:
            assert poly.normal.length > 0.99, f"{obj_name} has degenerate normal on poly {poly.index}"

        # Standalone material contract checks
        for mat in mesh.materials:
            assert mat is not None and mat.node_tree is not None
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            assert bsdf is not None, f"{mat.name} missing Principled BSDF"
            assert abs(bsdf.inputs["Coat Weight"].default_value - 0.0) < 1e-6, f"{mat.name} Coat Weight != 0"
            assert abs(bsdf.inputs["Sheen Weight"].default_value - 0.0) < 1e-6, f"{mat.name} Sheen Weight != 0"
            assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-6, (
                f"{mat.name} Specular IOR Level != 0.5"
            )

        # Compute Three.js Y-up bounding box
        tpts = [blender_to_three(obj.matrix_world @ v.co) for v in mesh.vertices]
        mn = tuple(min(p[i] for p in tpts) for i in range(3))
        mx = tuple(max(p[i] for p in tpts) for i in range(3))
        mesh.calc_loop_triangles()
        print(
            f"[{MODULE_NAME}] {obj_name}: tris={len(mesh.loop_triangles)} "
            f"Three.js AABB min=({mn[0]:.4f}, {mn[1]:.4f}, {mn[2]:.4f}) "
            f"max=({mx[0]:.4f}, {mx[1]:.4f}, {mx[2]:.4f})"
        )

        if obj_name == "CD_03_CoffeeTable_Tabletop":
            assert abs(mn[1] - table_top_y) < 1e-4, (
                f"Tabletop props min Y {mn[1]:.4f} != table_top_y {table_top_y:.4f}"
            )
            # Verify every tabletop vertex lies inside the flat stadium tabletop
            max_capsule_dist = 0.0
            for px, _py, pz in tpts:
                dx_c = max(0.0, abs(px - cx) - TABLE_HALF_STRAIGHT_X)
                d = math.hypot(dx_c, pz - cz)
                max_capsule_dist = max(max_capsule_dist, d)
            assert max_capsule_dist <= TABLE_FLAT_RADIUS + 1e-4, (
                f"Tabletop overhang violation: max capsule dist {max_capsule_dist:.4f} > {TABLE_FLAT_RADIUS:.4f}"
            )
        elif obj_name == "CD_03_CoffeeTable_VinylSleeve":
            assert abs(mn[1] - rug_top_y) < 1e-4, (
                f"Vinyl sleeve min Y {mn[1]:.4f} != rug_top_y {rug_top_y:.4f}"
            )

    print(
        f"[{MODULE_NAME}] SELF-TEST PASSED: {total_tris} tris | "
        f"{len(result['objects'])} objects | {len(result['materials'])} materials: {result['materials']}"
    )


if __name__ == "__main__":
    _run_standalone_self_test()
