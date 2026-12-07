"""Blender 5.3 v3 Ultra-Craft Deep Sculpting Module — Study, Loft Bedroom & Wellness Corner.

Public entrypoint:
    build_rooms_sculpted_furniture(
        layout: dict[str, Any],
        groups: dict[str, bpy.types.Object],
        pal: dict[str, bpy.types.Material],
        props: dict[str, bpy.types.Object],
        emissives: list[str],
    ) -> None

Coordinate convention:
    Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front].
    glTF export uses export_yup=True which reverses this mapping identically.
"""

from __future__ import annotations

import json
import math
import os
import sys
from pathlib import Path
from typing import Any, Callable

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

_THIS_DIR = str(Path(__file__).resolve().parent)
if _THIS_DIR not in sys.path:
    sys.path.insert(0, _THIS_DIR)

from build_interior import (
    _apply_box_uv,
    _bm_add_box,
    _bm_add_cylinder,
    _bm_add_hollow_ring,
    _bm_add_pinched_pillow,
    _bm_add_sphere,
    _bm_add_tube,
    _bmesh_to_object,
    _create_empty,
    _get_prop_pivot,
    _link_object,
    _make_pbr_material,
    _set_smooth,
    blender_to_three,
    rot_z_for_three_dir,
    three_to_blender,
)


# ---------------------------------------------------------------------------
# v3 Luxury Material Palette Extension (Zero Texture Bloat)
# ---------------------------------------------------------------------------


def _ensure_v3_materials(pal: dict[str, bpy.types.Material]) -> dict[str, bpy.types.Material]:
    """Ensure all v3 materials exist in `pal`, reusing existing 512px micro-maps cleanly."""
    walnut_n = bpy.data.images.get("Tex_WalnutInterior_Normal")
    walnut_r = bpy.data.images.get("Tex_WalnutInterior_Rough")
    boucle_n = bpy.data.images.get("Tex_BoucleFabric_Normal")
    boucle_r = bpy.data.images.get("Tex_BoucleFabric_Rough")
    brass_n = bpy.data.images.get("Tex_BrushedBrass_Normal")
    brass_r = bpy.data.images.get("Tex_BrushedBrass_Rough")

    def ensure(key: str, factory: Callable[[], bpy.types.Material]) -> bpy.types.Material:
        existing = pal.get(key)
        if existing is not None:
            return existing
        mat = factory()
        pal[key] = mat
        return mat

    # Critical v3 mirror fix: genuine architectural high-metallic reflective mirror
    ensure(
        "mirror_reflective",
        lambda: _make_pbr_material(
            "Mat_Mirror_Reflective",
            "#c4ced8",
            roughness=0.05,
            metallic=0.94,
            coat=0.45,
            coat_roughness=0.04,
            specular_ior=0.72,
        ),
    )
    ensure(
        "saddle_leather",
        lambda: _make_pbr_material(
            "Mat_Int_Saddle_Leather",
            "#6b3f24",
            roughness=0.36,
            coat=0.25,
            coat_roughness=0.26,
            sheen=0.18,
            sheen_roughness=0.62,
            specular_ior=0.48,
        ),
    )
    ensure(
        "terracotta_ribbed",
        lambda: _make_pbr_material(
            "Mat_Int_Terracotta_Ribbed",
            "#9e563b",
            roughness=0.78,
            specular_ior=0.36,
        ),
    )
    ensure(
        "porcelain_white",
        lambda: _make_pbr_material(
            "Mat_Int_Porcelain_White",
            "#e9e5de",
            roughness=0.16,
            coat=0.72,
            coat_roughness=0.08,
            specular_ior=0.56,
        ),
    )
    ensure(
        "foliage_indoor",
        lambda: _make_pbr_material(
            "Mat_Int_Foliage_Indoor",
            "#29442b",
            roughness=0.34,
            coat=0.30,
            coat_roughness=0.22,
            specular_ior=0.46,
        ),
    )
    ensure(
        "travertine",
        lambda: _make_pbr_material(
            "Mat_Int_Honed_Travertine",
            "#d6cec1",
            roughness=0.42,
            specular_ior=0.46,
        ),
    )
    ensure(
        "chrome_steel",
        lambda: _make_pbr_material(
            "Mat_Int_Chrome_Steel",
            "#d8dde2",
            roughness=0.14,
            metallic=0.96,
            specular_ior=0.66,
        ),
    )
    ensure(
        "oak_oiled",
        lambda: _make_pbr_material(
            "Mat_Int_Oak_Oiled",
            "#a47f56",
            roughness=0.42,
            coat=0.18,
            coat_roughness=0.28,
            specular_ior=0.46,
            normal_img=walnut_n,
            normal_strength=0.36,
            rough_img=walnut_r,
        ),
    )
    ensure(
        "felt_charcoal",
        lambda: _make_pbr_material(
            "Mat_Int_Acoustic_Felt",
            "#191b1f",
            roughness=0.95,
            sheen=0.52,
            sheen_roughness=0.72,
            specular_ior=0.18,
        ),
    )
    ensure(
        "cork_warm",
        lambda: _make_pbr_material(
            "Mat_Int_Cork_Warm",
            "#9b734c",
            roughness=0.84,
            specular_ior=0.26,
        ),
    )
    ensure(
        "copper_ring",
        lambda: _make_pbr_material(
            "Mat_Int_Copper_Brushed",
            "#b96b42",
            roughness=0.26,
            metallic=0.92,
            specular_ior=0.60,
            normal_img=brass_n,
            normal_strength=0.28,
            rough_img=brass_r,
        ),
    )
    ensure(
        "linen_sage",
        lambda: _make_pbr_material(
            "Mat_Int_Linen_Sage",
            "#677667",
            sheen=0.80,
            sheen_roughness=0.58,
            sheen_tint_hex="#9eaea0",
            specular_ior=0.26,
            normal_img=boucle_n,
            normal_strength=0.36,
            rough_img=boucle_r,
        ),
    )
    return pal


# ---------------------------------------------------------------------------
# Bespoke High-Craft BMesh Sculpting Primitives
# ---------------------------------------------------------------------------


def _bm_add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: list[tuple[float, float]],
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    segments: int = 24,
    cap_bottom: bool = True,
    cap_top: bool = True,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Revolve a 2D (radius, z) profile around local +Z into a clean watertight mesh."""
    prev_faces = set(bm.faces)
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
        for s in range(segments):
            sn = (s + 1) % segments
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))

    if cap_bottom and rings:
        c_bot = bm.verts.new((0.0, 0.0, float(profile_rz[0][1])))
        r0 = rings[0]
        for s in range(segments):
            sn = (s + 1) % segments
            bm.faces.new((c_bot, r0[sn], r0[s]))
    if cap_top and rings:
        c_top = bm.verts.new((0.0, 0.0, float(profile_rz[-1][1])))
        rt = rings[-1]
        for s in range(segments):
            sn = (s + 1) % segments
            bm.faces.new((c_top, rt[s], rt[sn]))

    new_fs = [f for f in bm.faces if f not in prev_faces]
    all_v = list({v for f in new_fs for v in f.verts})
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=all_v)
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _bm_add_chamfered_slat(
    bm: bmesh.types.BMesh,
    width_x: float,
    depth_y: float,
    height_z: float,
    center: tuple[float, float, float],
    *,
    chamfer: float = 0.0025,
    front_sign_y: float = -1.0,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a crisp vertical architectural slat with chamfered front corners (16 tris)."""
    prev_faces = set(bm.faces)
    hx = width_x * 0.5
    hy = depth_y * 0.5
    hz = height_z * 0.5
    c = min(chamfer, hx * 0.45, hy * 0.45)

    # 6-point cross-section in XY; front face is at front_sign_y * hy
    if front_sign_y < 0.0:
        pts_2d = [
            (-hx, +hy),
            (+hx, +hy),
            (+hx, -hy + c),
            (+hx - c, -hy),
            (-hx + c, -hy),
            (-hx, -hy + c),
        ]
    else:
        pts_2d = [
            (-hx, -hy),
            (+hx, -hy),
            (+hx, +hy - c),
            (+hx - c, +hy),
            (-hx + c, +hy),
            (-hx, +hy - c),
        ]

    cx, cy, cz = center
    bot = [bm.verts.new((cx + px, cy + py, cz - hz)) for px, py in pts_2d]
    top = [bm.verts.new((cx + px, cy + py, cz + hz)) for px, py in pts_2d]
    n = len(pts_2d)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((bot[i], bot[j], top[j], top[i]))
    bm.faces.new(list(reversed(bot)))
    bm.faces.new(top)

    new_fs = [f for f in bm.faces if f not in prev_faces]
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _bm_add_spline_tube(
    bm: bmesh.types.BMesh,
    points: list[Vector],
    r_start: float,
    r_end: float | None = None,
    *,
    segments: int = 10,
    cap_ends: bool = True,
    flat_bottom: bool = False,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Sweep a smooth continuous connected tube along a 3D polyline using parallel transport."""
    if len(points) < 2:
        return []
    r1 = r_start if r_end is None else r_end
    prev_faces = set(bm.faces)
    n_pts = len(points)

    tangents: list[Vector] = []
    for i in range(n_pts):
        if i == 0:
            t = points[1] - points[0]
        elif i == n_pts - 1:
            t = points[-1] - points[-2]
        else:
            t = points[i + 1] - points[i - 1]
        if t.length < 1e-6:
            t = Vector((0.0, 0.0, 1.0))
        else:
            t.normalize()
        tangents.append(t)

    # Initial orthonormal frame
    ref = Vector((0.0, 0.0, 1.0)) if abs(tangents[0].z) < 0.92 else Vector((1.0, 0.0, 0.0))
    u = tangents[0].cross(ref).normalized()
    v = tangents[0].cross(u).normalized()

    rings: list[list[bmesh.types.BMVert]] = []
    for i, pt in enumerate(points):
        if i > 0:
            t_prev = tangents[i - 1]
            t_cur = tangents[i]
            rot_q = t_prev.rotation_difference(t_cur)
            u = (rot_q @ u).normalized()
            v = t_cur.cross(u).normalized()
        frac = i / max(n_pts - 1, 1)
        rad = r_start + (r1 - r_start) * frac
        row: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = (2.0 * math.pi * s) / segments
            if flat_bottom and i == 0:
                # Miter-cut horizontal bottom foot strictly flush on floor z = pt.z
                co = Vector((pt.x + math.cos(ang) * rad, pt.y + math.sin(ang) * rad, pt.z))
            else:
                co = pt + (u * math.cos(ang) + v * math.sin(ang)) * rad
            row.append(bm.verts.new(co))
        rings.append(row)

    for i in range(n_pts - 1):
        ra = rings[i]
        rb = rings[i + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            bm.faces.new((ra[s], ra[sn], rb[sn], rb[s]))

    if cap_ends:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])

    new_fs = [f for f in bm.faces if f not in prev_faces]
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _bm_add_curved_leaf(
    bm: bmesh.types.BMesh,
    base_pt: Vector,
    dir_vec: Vector,
    up_vec: Vector,
    length: float,
    width: float,
    arch_drop: float,
    *,
    segs: int = 4,
    thick: float = 0.0028,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a sculpted tapered V-midrib arched botanical leaf blade (lean 4-vert diamond section)."""
    prev_faces = set(bm.faces)
    fwd = dir_vec.normalized()
    side = fwd.cross(up_vec)
    if side.length < 1e-5:
        side = fwd.cross(Vector((1.0, 0.0, 0.0)))
    side.normalize()
    up = side.cross(fwd).normalized()

    rings: list[list[bmesh.types.BMVert]] = []
    for i in range(segs):
        t = i / segs
        w_env = math.sin(max(t, 0.08) * math.pi) ** 0.72 * (1.0 - 0.16 * t)
        hw = max(width * 0.5 * w_env, 0.0022)
        arch = math.sin(t * math.pi * 0.85) * (length * 0.14) - (t ** 2.2) * arch_drop
        spine = base_pt + fwd * (t * length) + up * arch
        wing_lift = up * (hw * 0.18)
        ht = thick * (1.0 - 0.55 * t)
        # 4-point diamond cross-section: left wing, top midrib, right wing, bottom midrib
        rings.append([
            bm.verts.new(spine - side * hw + wing_lift),
            bm.verts.new(spine + up * (ht * 0.5)),
            bm.verts.new(spine + side * hw + wing_lift),
            bm.verts.new(spine - up * (ht * 0.5)),
        ])

    tip_arch = math.sin(0.85 * math.pi) * (length * 0.14) - arch_drop
    tip_v = bm.verts.new(base_pt + fwd * length + up * tip_arch)

    for i in range(segs - 1):
        ra, rb = rings[i], rings[i + 1]
        for s in range(4):
            sn = (s + 1) % 4
            bm.faces.new((ra[s], ra[sn], rb[sn], rb[s]))
    # Taper final ring cleanly to pointed leaf tip
    rl = rings[-1]
    for s in range(4):
        sn = (s + 1) % 4
        bm.faces.new((rl[s], rl[sn], tip_v))
    bm.faces.new(list(reversed(rings[0])))

    new_fs = [f for f in bm.faces if f not in prev_faces]
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _bm_add_thick_grid(
    bm: bmesh.types.BMesh,
    top_pts: list[list[Vector]],
    bot_pts: list[list[Vector]],
    *,
    mat_idx: int = 0,
    cell_mat_fn: Callable[[int, int], int] | None = None,
) -> list[bmesh.types.BMFace]:
    """Create a watertight manifold thickened sheet from two matched (ny+1)x(nx+1) Vector grids."""
    prev_faces = set(bm.faces)
    ny = len(top_pts) - 1
    nx = len(top_pts[0]) - 1
    t_grid = [[bm.verts.new(p) for p in row] for row in top_pts]
    b_grid = [[bm.verts.new(p) for p in row] for row in bot_pts]

    for j in range(ny):
        for i in range(nx):
            mi = cell_mat_fn(j, i) if cell_mat_fn else mat_idx
            f1 = bm.faces.new((t_grid[j][i], t_grid[j][i + 1], t_grid[j + 1][i + 1], t_grid[j + 1][i]))
            f2 = bm.faces.new((b_grid[j][i], b_grid[j + 1][i], b_grid[j + 1][i + 1], b_grid[j][i + 1]))
            f1.material_index = mi
            f2.material_index = mi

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


def _bm_add_lance_hand(
    bm: bmesh.types.BMesh,
    x_plane: float,
    tip_z: float,
    tail_z: float,
    half_w_base: float,
    half_w_tip: float,
    thickness: float,
    *,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Sculpt a faceted watchmaker lance hand pointing straight UP (+Z Blender) facing +X."""
    prev_faces = set(bm.faces)
    ht = thickness * 0.5
    # 4 longitudinal stations: tail -> hub -> mid -> tip
    stations = [
        (tail_z, half_w_base * 0.55),
        (0.0, half_w_base),
        (tip_z * 0.72, half_w_base * 0.62),
        (tip_z, half_w_tip),
    ]
    rings: list[list[bmesh.types.BMVert]] = []
    for sz, hw in stations:
        # 4-point diamond cross-section (front crest, right, back, left)
        rings.append([
            bm.verts.new((x_plane + ht * 1.25, 0.0, sz)),
            bm.verts.new((x_plane, +hw, sz)),
            bm.verts.new((x_plane - ht * 0.75, 0.0, sz)),
            bm.verts.new((x_plane, -hw, sz)),
        ])
    for i in range(len(rings) - 1):
        ra, rb = rings[i], rings[i + 1]
        for s in range(4):
            sn = (s + 1) % 4
            bm.faces.new((ra[s], ra[sn], rb[sn], rb[s]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])

    new_fs = [f for f in bm.faces if f not in prev_faces]
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _bm_add_tapered_book(
    bm: bmesh.types.BMesh,
    bw: float,
    bd: float,
    bh: float,
    center_bl: tuple[float, float, float],
    rot: tuple[float, float, float],
    cover_mat: int,
    pages_mat: int,
    *,
    spine_side: str = "front",
) -> None:
    """Create a realistic hardcover book with cover boards slightly overhanging recessed pages."""
    _bm_add_box(bm, (bw, bd, bh), center=center_bl, rot=rot, mat_idx=cover_mat)
    rot_m = Euler(rot, "XYZ").to_matrix()
    page_off = rot_m @ Vector((0.0, 0.0022 if spine_side == "front" else -0.0022, 0.0012))
    _bm_add_box(
        bm,
        (max(bw - 0.005, 0.006), max(bd - 0.006, 0.010), max(bh - 0.006, 0.010)),
        center=(center_bl[0] + page_off.x, center_bl[1] + page_off.y, center_bl[2] + page_off.z),
        rot=rot,
        mat_idx=pages_mat,
    )


# ---------------------------------------------------------------------------
# SECTION A: STUDY & WORKBENCH CRAFT
# ---------------------------------------------------------------------------


def _build_study_acoustic_slat_wall(
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Architectural oiled-walnut vertical acoustic slat panel over charcoal felt backing,
    mounted cleanly inside Study North wall (Z:[-2.948..-2.922], strictly >=12mm clear of
    Wall_North_Exterior Z=-2.96, clear behind Study_Bookshelf Z=-2.91, and clear of corridors).
    """
    bm = bmesh.new()
    mats = [pal["felt_charcoal"], pal["walnut"], pal["steel_black"]]

    x0, x1 = 1.22, 4.04
    y0, y1 = 0.38, 2.94
    panel_w = x1 - x0
    panel_h = y1 - y0
    cx = 0.5 * (x0 + x1)
    cy = 0.5 * (y0 + y1)

    # Dark charcoal acoustic felt backing (Z: -2.948..-2.940 -> 12mm clear of wall Z=-2.960)
    z_felt = -2.944
    _bm_add_box(
        bm,
        (panel_w, 0.008, panel_h),
        center=tuple(three_to_blender((cx, cy, z_felt))),
        mat_idx=0,
    )
    # Slim blackened-steel top & bottom shadow trim channels
    for trim_y in (y0 + 0.006, y1 - 0.006):
        _bm_add_box(
            bm,
            (panel_w, 0.014, 0.012),
            center=tuple(three_to_blender((cx, trim_y, -2.936))),
            mat_idx=2,
        )

    # 44 bold vertical chamfered oiled-walnut acoustic slats (Z: -2.940..-2.922 -> 12mm behind bookshelf Z=-2.91)
    n_slats = 44
    slat_w = 0.032
    slat_d = 0.018
    slat_h = panel_h - 0.024
    span_x = panel_w - 0.048
    z_slat = -2.931
    for i in range(n_slats):
        sx = (x0 + 0.024) + (i / (n_slats - 1)) * span_x
        _bm_add_chamfered_slat(
            bm,
            slat_w,
            slat_d,
            slat_h,
            center=tuple(three_to_blender((sx, cy, z_slat))),
            chamfer=0.0028,
            front_sign_y=-1.0,
            mat_idx=1,
        )

    return _bmesh_to_object(bm, "Study_Acoustic_Slat_Wall", mats, parent, smooth=False)


def _build_study_walnut_desk(
    floor_y: float,
    desk_top_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Bespoke Architect Walnut Desk (`min_y = 0.28`, top = `1.030`, inlaid leather mat top = `1.035`):
    waterfall chamfered oiled-walnut slab, twin fluted under-desk drawers with brushed-brass edge
    pulls, blackened-steel tapered A-frame legs with crossbar, saddle-leather desk mat, and
    machined brass cable grommet. Strictly inside Furn_Study_Desk X[3.26..4.10], Z[-2.40..-0.40].
    """
    bm = bmesh.new()
    mats = [
        pal["walnut"],          # 0 - oiled walnut top & fluted drawer fronts
        pal["walnut_deep"],     # 1 - drawer box carcass & chamfered apron
        pal["steel_black"],     # 2 - tapered blackened-steel A-frame legs & crossbar
        pal["brass"],           # 3 - edge pulls, leveling ferrules, cable grommet
        pal["saddle_leather"],  # 4 - inlaid cognac saddle-leather desk mat
    ]

    cx, cz = 3.68, -1.40
    depth_x = 0.80   # X: [3.28, 4.08]
    len_z = 1.96     # Z: [-2.38, -0.42]
    top_t = 0.036    # Y: [0.994, 1.030]

    # 1. Waterfall chamfered walnut desktop slab (undercut architectural chamfer)
    _bm_add_box(
        bm,
        (depth_x, len_z, top_t * 0.62),
        center=tuple(three_to_blender((cx, desk_top_y - top_t * 0.31, cz))),
        bevel=0.004,
        segments=1,
        mat_idx=0,
    )
    _bm_add_box(
        bm,
        (depth_x - 0.024, len_z - 0.024, top_t * 0.42),
        center=tuple(three_to_blender((cx, desk_top_y - top_t + top_t * 0.21, cz))),
        mat_idx=1,
    )

    # 2. Slim twin fluted under-desk drawers (Y: [0.902, 0.994], generous knee room below)
    apron_h = 0.092
    apron_y = desk_top_y - top_t - apron_h * 0.5
    # Recessed continuous walnut sub-apron frame
    _bm_add_box(
        bm,
        (depth_x - 0.14, len_z - 0.20, apron_h),
        center=tuple(three_to_blender((cx + 0.04, apron_y, cz))),
        mat_idx=1,
    )
    # Twin drawers on North & South bays facing -X (toward chair)
    for d_sign in (-1.0, 1.0):
        dz = cz + d_sign * 0.46
        dw_z = 0.82
        # Drawer front panel facing -X
        fx = cx - depth_x * 0.5 + 0.075
        _bm_add_box(
            bm,
            (0.020, dw_z, apron_h - 0.012),
            center=tuple(three_to_blender((fx, apron_y, dz))),
            mat_idx=0,
        )
        # 12 crisp vertical fluted walnut reeds along each drawer front (-X)
        n_reeds = 12
        for ri in range(n_reeds):
            rz = dz - (dw_z * 0.44) + (ri / (n_reeds - 1)) * (dw_z * 0.88)
            _bm_add_box(
                bm,
                (0.006, 0.014, apron_h - 0.022),
                center=tuple(three_to_blender((fx - 0.011, apron_y, rz))),
                mat_idx=0,
            )
        # Brushed-brass architectural edge lip pull along bottom edge of drawer
        _bm_add_box(
            bm,
            (0.014, 0.22, 0.008),
            center=tuple(three_to_blender((fx - 0.014, apron_y - apron_h * 0.42, dz))),
            mat_idx=3,
        )

    # 3. Blackened-steel tapered A-frame trestle legs (North Z=-2.26, South Z=-0.54)
    leg_top_y = desk_top_y - top_t
    foot_h = 0.008
    for z_leg in (cz - 0.86, cz + 0.86):
        # Top steel mounting rail connecting front & rear leg tops
        _bm_add_box(
            bm,
            (depth_x - 0.14, 0.036, 0.024),
            center=tuple(three_to_blender((cx, leg_top_y - 0.012, z_leg))),
            mat_idx=2,
        )
        # Splayed front (-X) & rear (+X) tapered steel legs resting on brass ferrules at exact floor_y=0.28
        for x_side in (-1.0, 1.0):
            x_top = cx + x_side * 0.27
            x_bot = cx + x_side * 0.34
            p_bot = three_to_blender((x_bot, floor_y + foot_h, z_leg))
            p_top = three_to_blender((x_top, leg_top_y - 0.018, z_leg))
            _bm_add_spline_tube(bm, [p_bot, p_top], 0.015, 0.021, segments=6, mat_idx=2)
            # Brushed-brass leveling foot ferrule strictly flush at floor_y = 0.280m
            _bm_add_cylinder(
                bm,
                0.017,
                0.015,
                foot_h,
                center=tuple(three_to_blender((x_bot, floor_y + foot_h * 0.5, z_leg))),
                segments=10,
                mat_idx=3,
            )
        # Lower horizontal A-frame tie bar
        _bm_add_tube(
            bm,
            three_to_blender((cx - 0.32, floor_y + 0.17, z_leg)),
            three_to_blender((cx + 0.32, floor_y + 0.17, z_leg)),
            0.011,
            segments=6,
            mat_idx=2,
        )
    # Longitudinal blackened-steel rear crossbar & concealed cable tray
    _bm_add_tube(
        bm,
        three_to_blender((cx + 0.31, floor_y + 0.17, cz - 0.86)),
        three_to_blender((cx + 0.31, floor_y + 0.17, cz + 0.86)),
        0.012,
        segments=6,
        mat_idx=2,
    )
    _bm_add_box(
        bm,
        (0.11, 1.12, 0.042),
        center=tuple(three_to_blender((cx + 0.26, leg_top_y - 0.075, cz))),
        mat_idx=2,
    )

    # 4. Recessed stitched saddle-leather desk mat (top strictly at Y = 1.035m for Keyboard/Mouse!)
    mat_h = 0.005
    _bm_add_box(
        bm,
        (0.38, 0.92, mat_h),
        center=tuple(three_to_blender((3.51, desk_top_y + mat_h * 0.5, -1.36))),
        bevel=0.0018,
        segments=1,
        mat_idx=4,
    )

    # 5. Machined brushed-brass circular cable grommet near rear center-north edge
    gx, gz = 3.92, -1.56
    _bm_add_hollow_ring(
        bm,
        0.022,
        0.032,
        0.004,
        center=tuple(three_to_blender((gx, desk_top_y + 0.0015, gz))),
        segments=14,
        mat_idx=3,
    )
    _bm_add_cylinder(
        bm,
        0.022,
        0.022,
        0.003,
        center=tuple(three_to_blender((gx, desk_top_y + 0.0005, gz))),
        segments=12,
        mat_idx=2,
    )

    return _bmesh_to_object(bm, "Study_Walnut_Desk", mats, parent, smooth=False)


def _build_study_desk_chair(
    floor_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sculpted Mid-Century Ergonomic Swivel Chair (`min_y = 0.28`):
    5-star blackened-steel caster base with twin rolling wheels, central pneumatic column,
    curved molded walnut plywood outer seat & lumbar shells, plump stitched saddle-leather
    cushions, and arched blackened-steel armrests with leather pads.
    Strictly inside Furn_Study_Chair X[2.56..3.12], Z[-1.72..-1.08].
    """
    bm = bmesh.new()
    mats = [
        pal["steel_black"],     # 0 - 5-star spider base, caster hoods, arms, spine brackets
        pal["chrome_steel"],    # 1 - pneumatic inner piston & fasteners
        pal["walnut"],          # 2 - curved molded walnut plywood outer shell
        pal["saddle_leather"],  # 3 - plump stitched cognac leather seat & lumbar pads
        pal["brass"],           # 4 - caster axle pins & shell bolt caps
        pal["rubber_mat"],      # 5 - dual rolling caster tires
    ]

    # Build centered at local (0, 0, 0) with floor at z=0, chair facing +X (toward desk)
    # Place object at (2.84, 0.28, -1.40) with subtle +10 deg editorial swivel!

    # 1. 5-Star Blackened-Steel Caster Base + 5 Dual-Wheel Rolling Casters (bottom z = 0.000!)
    wheel_r = 0.024
    wheel_cz = wheel_r  # strictly touches z = 0.000m!
    hub_z0, hub_z1 = 0.068, 0.118
    _bm_add_cylinder(bm, 0.036, 0.032, hub_z1 - hub_z0, center=(0.0, 0.0, 0.5 * (hub_z0 + hub_z1)), segments=12, mat_idx=0)

    arm_r = 0.228  # stays strictly inside Furn_Study_Chair X[2.56..3.12], Z[-1.72..-1.08]
    for k in range(5):
        ang = k * (2.0 * math.pi / 5.0) + math.radians(18.0)
        ca, sa = math.cos(ang), math.sin(ang)
        p0 = Vector((ca * 0.028, sa * 0.028, 0.098))
        p1 = Vector((ca * (arm_r * 0.58), sa * (arm_r * 0.58), 0.088))
        p2 = Vector((ca * arm_r, sa * arm_r, 0.064))
        _bm_add_spline_tube(bm, [p0, p1, p2], 0.015, 0.010, segments=6, mat_idx=0)
        _bm_add_cylinder(bm, 0.009, 0.009, 0.026, center=(ca * arm_r, sa * arm_r, 0.052), segments=8, mat_idx=1)
        cx_w = ca * arm_r - sa * 0.006
        cy_w = sa * arm_r + ca * 0.006
        w_rot = (math.radians(90), 0.0, ang)
        for side in (-0.010, +0.010):
            wx = cx_w - sa * side
            wy = cy_w + ca * side
            _bm_add_cylinder(bm, wheel_r, wheel_r, 0.010, center=(wx, wy, wheel_cz), rot=w_rot, segments=10, mat_idx=5)
        _bm_add_box(bm, (0.040, 0.028, 0.020), center=(cx_w, cy_w, wheel_cz + 0.014), rot=(0.0, 0.0, ang), mat_idx=0)
        _bm_add_cylinder(bm, 0.0045, 0.0045, 0.034, center=(cx_w, cy_w, wheel_cz), rot=w_rot, segments=6, mat_idx=4)

    # 2. Central Pneumatic Gas-Lift Column & Tilt Mechanism
    _bm_add_cylinder(bm, 0.025, 0.024, 0.16, center=(0.0, 0.0, 0.175), segments=12, mat_idx=0)
    _bm_add_cylinder(bm, 0.014, 0.014, 0.17, center=(0.0, 0.0, 0.325), segments=10, mat_idx=1)
    _bm_add_box(bm, (0.15, 0.12, 0.044), center=(-0.01, 0.0, 0.415), mat_idx=0)
    _bm_add_cylinder(bm, 0.020, 0.017, 0.052, center=(0.072, 0.0, 0.390), rot=(0.0, math.radians(65), 0.0), segments=10, mat_idx=0)
    _bm_add_tube(bm, (0.01, -0.05, 0.405), (0.04, -0.170, 0.398), 0.004, segments=6, mat_idx=1)
    _bm_add_box(bm, (0.042, 0.024, 0.008), center=(0.044, -0.180, 0.398), mat_idx=0)

    # 3. Curved Molded Walnut Plywood Seat Outer Shell (parametric loft!)
    nu_s, nv_s = 6, 6
    seat_top: list[list[Vector]] = []
    seat_bot: list[list[Vector]] = []
    shell_t = 0.014
    for j in range(nv_s + 1):
        v = -1.0 + 2.0 * (j / nv_s)
        t_row: list[Vector] = []
        b_row: list[Vector] = []
        for i in range(nu_s + 1):
            u = -1.0 + 2.0 * (i / nu_s)
            corner_trim = 1.0 - 0.08 * (u ** 4) * (v ** 2)
            px = u * 0.205 * corner_trim
            py = v * 0.228 * (0.94 + 0.06 * u) * corner_trim
            waterfall = -0.034 * max(0.0, u - 0.45) ** 1.65
            rear_kick = 0.022 * max(0.0, -u - 0.35) ** 1.5
            wings = 0.030 * (v ** 4)
            pz = 0.448 + waterfall + rear_kick + wings - 0.011 * u
            t_row.append(Vector((px, py, pz + shell_t * 0.5)))
            b_row.append(Vector((px, py, pz - shell_t * 0.5)))
        seat_top.append(t_row)
        seat_bot.append(b_row)
    _bm_add_thick_grid(bm, seat_top, seat_bot, mat_idx=2)

    # 4. Plump Stitched Saddle-Leather Seat Cushion nested snugly atop walnut shell
    nu_c, nv_c = 6, 5
    c_top: list[list[Vector]] = []
    c_bot: list[list[Vector]] = []
    for j in range(nv_c + 1):
        v = -1.0 + 2.0 * (j / nv_c)
        t_row = []
        b_row = []
        for i in range(nu_c + 1):
            u = -1.0 + 2.0 * (i / nu_c)
            px = u * 0.188
            py = v * 0.206 * (0.95 + 0.05 * u)
            waterfall = -0.026 * max(0.0, u - 0.45) ** 1.65
            wings = 0.020 * (v ** 4)
            base_z = 0.456 + waterfall + wings - 0.010 * u
            dome = (max(0.0, math.cos(u * math.pi * 0.5)) ** 0.55) * (max(0.0, math.cos(v * math.pi * 0.5)) ** 0.55)
            channel_groove = 0.0045 * (math.exp(-((u + 0.22) / 0.11) ** 2) + math.exp(-((u - 0.24) / 0.11) ** 2))
            ct = 0.008 + 0.044 * dome - channel_groove
            t_row.append(Vector((px, py, base_z + ct)))
            b_row.append(Vector((px, py, base_z)))
        c_top.append(t_row)
        c_bot.append(b_row)
    _bm_add_thick_grid(bm, c_top, c_bot, mat_idx=3)

    # 5. Twin Curved Blackened-Steel Spine Brackets linking seat chassis to contoured backrest
    for y_sp in (-0.092, +0.092):
        sp_pts = [
            Vector((-0.07, y_sp, 0.422)),
            Vector((-0.168, y_sp, 0.436)),
            Vector((-0.214, y_sp, 0.515)),
            Vector((-0.218, y_sp, 0.650)),
            Vector((-0.232, y_sp, 0.785)),
        ]
        _bm_add_spline_tube(bm, sp_pts, 0.010, 0.0085, segments=6, mat_idx=0)
        for bz in (0.640, 0.775):
            _bm_add_cylinder(
                bm, 0.007, 0.007, 0.008,
                center=(-0.234 if bz > 0.7 else -0.222, y_sp, bz),
                rot=(0.0, math.radians(90), 0.0),
                segments=6, mat_idx=4,
            )

    # 6. Curved Molded Walnut Plywood Ergonomic Lumbar Backrest Outer Shell
    nu_b, nv_b = 6, 6
    bk_front: list[list[Vector]] = []
    bk_back: list[list[Vector]] = []
    for j in range(nv_b + 1):
        v = -1.0 + 2.0 * (j / nv_b)
        f_row: list[Vector] = []
        r_row: list[Vector] = []
        for i in range(nu_b + 1):
            u = i / nu_b
            half_w = 0.220 * (1.0 - 0.14 * (u ** 1.4)) * (1.0 - 0.06 * ((2.0 * u - 1.0) ** 4))
            py = v * half_w
            pz = 0.555 + u * 0.385 - 0.014 * (v ** 2) * (1.0 if u > 0.5 else -0.6)
            lumbar = 0.020 * math.sin(u * math.pi * 1.15)
            recline = -0.044 * u
            wrap_x = 0.062 * (v ** 2) * (0.75 + 0.25 * (1.0 - u))
            px = -0.200 + lumbar + recline + wrap_x
            nx = 0.96
            ny = -0.28 * v
            inv = 1.0 / math.hypot(nx, ny)
            nvec = Vector((nx * inv, ny * inv, 0.0))
            f_row.append(Vector((px, py, pz)) + nvec * (shell_t * 0.5))
            r_row.append(Vector((px, py, pz)) - nvec * (shell_t * 0.5))
        bk_front.append(f_row)
        bk_back.append(r_row)
    _bm_add_thick_grid(bm, bk_front, bk_back, mat_idx=2)

    # 7. Plump Stitched Saddle-Leather Lumbar & Upper-Back Cushion nested inside walnut shell
    nu_bc, nv_bc = 6, 5
    bc_front: list[list[Vector]] = []
    bc_back: list[list[Vector]] = []
    for j in range(nv_bc + 1):
        v = -1.0 + 2.0 * (j / nv_bc)
        f_row = []
        r_row = []
        for i in range(nu_bc + 1):
            u = i / nu_bc
            half_w = 0.198 * (1.0 - 0.14 * (u ** 1.4))
            py = v * half_w
            pz = 0.575 + u * 0.348
            lumbar = 0.020 * math.sin(u * math.pi * 1.15)
            recline = -0.044 * u
            wrap_x = 0.056 * (v ** 2) * (0.75 + 0.25 * (1.0 - u))
            px = -0.193 + lumbar + recline + wrap_x
            nx = 0.96
            ny = -0.26 * v
            inv = 1.0 / math.hypot(nx, ny)
            nvec = Vector((nx * inv, ny * inv, 0.0))
            dome = (max(0.0, math.sin(u * math.pi)) ** 0.55) * (max(0.0, math.cos(v * math.pi * 0.5)) ** 0.55)
            stitch = 0.005 * (math.exp(-((u - 0.36) / 0.08) ** 2) + math.exp(-((u - 0.68) / 0.08) ** 2))
            thick = 0.008 + 0.038 * dome - stitch
            f_row.append(Vector((px, py, pz)) + nvec * thick)
            r_row.append(Vector((px, py, pz)))
        bc_front.append(f_row)
        bc_back.append(r_row)
    _bm_add_thick_grid(bm, bc_front, bc_back, mat_idx=3)

    # 8. Sculpted Arched Blackened-Steel Armrests with Contoured Saddle-Leather Pads
    for side in (-1.0, 1.0):
        ay = side * 0.230
        arm_pts = [
            Vector((0.055, side * 0.150, 0.432)),
            Vector((0.075, side * 0.220, 0.480)),
            Vector((0.105, ay, 0.585)),
            Vector((0.080, ay, 0.668)),
            Vector((-0.040, ay, 0.672)),
            Vector((-0.135, ay, 0.648)),
            Vector((-0.168, side * 0.198, 0.590)),
            Vector((-0.148, side * 0.150, 0.455)),
        ]
        _bm_add_spline_tube(bm, arm_pts, 0.009, 0.009, segments=6, mat_idx=0)
        _bm_add_box(bm, (0.20, 0.034, 0.016), center=(-0.015, ay, 0.680), bevel=0.005, segments=1, mat_idx=3)

    loc_bl = three_to_blender((2.86, floor_y, -1.40))
    return _bmesh_to_object(
        bm,
        "Study_Desk_Chair",
        mats,
        parent,
        location=loc_bl,
        rotation=(0.0, 0.0, math.radians(8.0)),
        smooth=True,
    )


def _build_study_keyboard_and_mouse(
    pad_top_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, bpy.types.Object]:
    """Sculpted 65% mechanical keyboard (`Study_Keyboard`, `min_y = 1.035`) with stepped keycap
    rows + brass encoder knob, and ergonomic sculpted wireless mouse (`Study_Mouse`, `min_y = 1.035`).
    """
    # --- 1. Study_Keyboard centered at (3.50, 1.035, -1.40), facing -X (length along Y_bl / Z_three) ---
    bm_k = bmesh.new()
    k_mats = [
        pal["steel_black"],        # 0 - CNC anodized chassis & dark modifier keycaps
        pal["aluminum_anodized"],  # 1 - main sculpted alphanumeric keycaps
        pal["brass"],              # 2 - rear brass weight bar & rotary volume knob
        pal["terracotta_ribbed"],  # 3 - artisan Esc & Enter accent keycaps
    ]
    kw_x = 0.128  # depth along X (front-to-back)
    kl_y = 0.334  # width along Blender Y (Three Z)
    kh_front = 0.013
    kh_rear = 0.023

    # Build clean 6-degree tilted CNC wedge aluminum case (flush bottom z = 0.000!)
    # Local coords: +X is rear (toward monitor), -X is front (toward user), +Y is user-left, -Y is user-right
    hx, hy = kw_x * 0.5, kl_y * 0.5
    v_b = [
        bm_k.verts.new((-hx, -hy, 0.0)),
        bm_k.verts.new((+hx, -hy, 0.0)),
        bm_k.verts.new((+hx, +hy, 0.0)),
        bm_k.verts.new((-hx, +hy, 0.0)),
    ]
    v_t = [
        bm_k.verts.new((-hx + 0.003, -hy + 0.003, kh_front)),
        bm_k.verts.new((+hx - 0.003, -hy + 0.003, kh_rear)),
        bm_k.verts.new((+hx - 0.003, +hy - 0.003, kh_rear)),
        bm_k.verts.new((-hx + 0.003, +hy - 0.003, kh_front)),
    ]
    for i in range(4):
        j = (i + 1) % 4
        bm_k.faces.new((v_b[i], v_b[j], v_t[j], v_t[i])).material_index = 0
    bm_k.faces.new(list(reversed(v_b))).material_index = 0
    bm_k.faces.new(v_t).material_index = 0

    # Rear brushed-brass accent weight inlay strip
    _bm_add_box(bm_k, (0.006, kl_y * 0.65, 0.009), center=(+hx - 0.001, 0.0, 0.011), mat_idx=2)

    # 5 stepped keycap rows tilted cleanly at wedge slope (~4.5 deg around Y)
    slope_rad = math.atan2(kh_rear - kh_front, kw_x)
    # Row specs: (row_x_frac, key_widths_units, is_bottom_row)
    rows_layout = [
        (0.36, [1.0] * 13 + [1.5], False),           # Number row (Esc at +Y left)
        (0.18, [1.5] + [1.0] * 12 + [1.0], False),   # QWERTY row
        (0.00, [1.75] + [1.0] * 11 + [1.75], False), # Home row (Enter accent on right)
        (-0.18, [2.25] + [1.0] * 10 + [2.25], False),# Shift row
        (-0.36, [1.25, 1.25, 1.25, 6.25, 1.25, 1.0, 1.0, 1.25], True),  # Spacebar row
    ]
    unit = 0.0205
    gap = 0.0022
    for r_idx, (xf, widths, is_bot) in enumerate(rows_layout):
        rx = xf * kw_x
        deck_z = kh_front + ((rx + hx) / kw_x) * (kh_rear - kh_front)
        total_u = sum(widths)
        cur_y = +0.5 * total_u * unit  # start at user-left (+Y)
        for k_idx, wu in enumerate(widths):
            key_y_len = wu * unit - gap
            ky = cur_y - 0.5 * wu * unit
            cur_y -= wu * unit
            # Skip last key on top row for machined brass rotary knob!
            if r_idx == 0 and k_idx == len(widths) - 1:
                _bm_add_cylinder(
                    bm_k, 0.0085, 0.0085, 0.011,
                    center=(rx, ky, deck_z + 0.0055),
                    rot=(0.0, -slope_rad, 0.0),
                    segments=14, mat_idx=2,
                )
                continue
            # Sculpted cherry-profile tapered keycap (frustum)
            if r_idx == 0 and k_idx == 0:
                mi = 3  # artisan Esc key
            elif r_idx == 2 and k_idx == len(widths) - 1:
                mi = 3  # artisan Enter key
            elif k_idx == 0 or k_idx == len(widths) - 1 or (is_bot and wu != 6.25):
                mi = 0  # dark modifiers
            else:
                mi = 1  # charcoal-anodized alphas
            cap_h = 0.0075 + (0.0012 if r_idx in (0, 4) else 0.0)
            _bm_add_box(
                bm_k,
                (0.016, key_y_len, cap_h),
                center=(rx, ky, deck_z + cap_h * 0.5 - 0.0005),
                rot=(0.0, -slope_rad, 0.0),
                mat_idx=mi,
            )

    kb_obj = _bmesh_to_object(
        bm_k,
        "Study_Keyboard",
        k_mats,
        parent,
        location=three_to_blender((3.50, pad_top_y, -1.40)),
        smooth=False,
    )

    # --- 2. Study_Mouse centered at (3.50, 1.035, -1.06), facing +X (toward monitors) ---
    bm_m = bmesh.new()
    m_mats = [pal["steel_black"], pal["chrome_steel"], pal["brass"]]
    nx_m, ny_m = 7, 5
    m_len = 0.112
    m_wid = 0.066
    m_h = 0.035
    top_m: list[list[Vector]] = []
    bot_m: list[list[Vector]] = []
    for j in range(ny_m + 1):
        v = -1.0 + 2.0 * (j / ny_m)
        t_row: list[Vector] = []
        b_row: list[Vector] = []
        for i in range(nx_m + 1):
            u = -1.0 + 2.0 * (i / nx_m)
            w_scale = 1.0 - 0.22 * (u ** 2) - 0.06 * u
            px = u * (m_len * 0.5)
            py = v * (m_wid * 0.5) * w_scale
            u_arch = max(0.0, math.cos(u * math.pi * 0.5))
            v_arch = max(0.0, math.cos(v * math.pi * 0.5))
            h_profile = (u_arch ** 0.65) * (v_arch ** 0.55) * (1.0 - 0.22 * u) * (1.0 + 0.08 * v)
            pz = 0.003 + m_h * h_profile
            t_row.append(Vector((px, py, pz)))
            b_row.append(Vector((px, py, 0.0)))
        top_m.append(t_row)
        bot_m.append(b_row)
    _bm_add_thick_grid(bm_m, top_m, bot_m, mat_idx=0)
    _bm_add_cylinder(
        bm_m, 0.0085, 0.0085, 0.007,
        center=(0.028, 0.0, 0.025),
        rot=(math.radians(90), 0.0, 0.0),
        segments=10, mat_idx=1,
    )
    _bm_add_cylinder(bm_m, 0.0025, 0.0025, 0.002, center=(0.011, 0.0, 0.0345), segments=6, mat_idx=2)

    mouse_obj = _bmesh_to_object(
        bm_m,
        "Study_Mouse",
        m_mats,
        parent,
        location=three_to_blender((3.50, pad_top_y, -1.06)),
        smooth=True,
    )
    return kb_obj, mouse_obj


def _build_study_desk_and_wall_decor(
    desk_top_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Detailed Study workstation props & wall print (`Study_Desk_And_Wall_Decor`):
    - Pair of angled compact matte-black studio monitor speakers with copper woofer rings
    - Brushed-aluminum headphone stand holding sculpted over-ear studio headphones
    - Ribbed stoneware coffee mug on cork coaster
    - Minimalist framed geometric architectural gallery print on Study South wall
    """
    bm = bmesh.new()
    mats = [
        pal["steel_black"],       # 0 - studio speaker cabinets, wall frame, headphone earcups
        pal["copper_ring"],       # 1 - copper woofer rings & speaker detail
        pal["aluminum_anodized"], # 2 - headphone stand & tweeter waveguides
        pal["saddle_leather"],    # 3 - headphone headband & earpads
        pal["cork_warm"],         # 4 - cork coaster
        pal["ceramic_stone"],     # 5 - stoneware coffee mug
        pal["espresso_crema"],    # 6 - dark coffee surface
        pal["walnut"],            # 7 - speaker isolation wedge & wall gallery frame
        pal["gallery_paper"],     # 8 - archival print mat
        pal["book_terracotta"],   # 9 - geometric print accent
        pal["brass"],             # 10 - headphone yokes & print bar
    ]

    # 1. Pair of angled compact matte-black studio monitor speakers flanking dual monitors
    # Strictly clear of Prop_Study_PC monitors (Z:[-1.93..-0.87]) and Prop_Desk_Lamp base (Z:[-2.34..-2.16])
    speaker_specs = [
        (3.74, -2.01, math.radians(-22.0)),  # North speaker angled inward toward chair
        (3.74, -0.73, math.radians(+22.0)),  # South speaker angled inward toward chair
    ]
    for sx, sz, yaw in speaker_specs:
        base_bl = three_to_blender((sx, desk_top_y, sz))
        rot_m = Euler((0.0, 0.0, yaw), "XYZ").to_matrix()

        def sp_pt(lx: float, ly: float, lz: float) -> tuple[float, float, float]:
            return tuple(base_bl + rot_m @ Vector((lx, ly, lz)))

        # Angled walnut isolation desk wedge (flush on desk_top_y)
        _bm_add_box(bm, (0.125, 0.105, 0.016), center=sp_pt(0.0, 0.0, 0.008), rot=(0.0, 0.0, yaw), mat_idx=7)
        # Main matte-black acoustic speaker cabinet (tilted slightly upward 5 deg toward ears)
        cab_rot = (0.0, math.radians(5.0), yaw)
        _bm_add_box(bm, (0.130, 0.112, 0.178), center=sp_pt(0.0, 0.0, 0.016 + 0.089), rot=cab_rot, bevel=0.004, segments=1, mat_idx=0)
        # Recessed front baffle acoustic ring: copper woofer trim ring + woofer cone (facing -X)
        w_rot = (0.0, math.radians(95.0), yaw)
        _bm_add_hollow_ring(bm, 0.032, 0.041, 0.006, center=sp_pt(-0.065, 0.0, 0.074), rot=w_rot, segments=10, mat_idx=1)
        _bm_add_cylinder(bm, 0.032, 0.014, 0.010, center=sp_pt(-0.061, 0.0, 0.074), rot=w_rot, segments=10, mat_idx=0)
        _bm_add_sphere(bm, (0.008, 0.013, 0.013), center=sp_pt(-0.062, 0.0, 0.074), u_segments=6, v_segments=4, mat_idx=1)
        _bm_add_hollow_ring(bm, 0.012, 0.020, 0.004, center=sp_pt(-0.062, 0.0, 0.144), rot=w_rot, segments=10, mat_idx=2)
        _bm_add_sphere(bm, (0.006, 0.011, 0.011), center=sp_pt(-0.063, 0.0, 0.144), u_segments=6, v_segments=4, mat_idx=0)

    # 2. Brushed-Aluminum Headphone Stand + Sculpted Over-Ear Headphones at (3.46, 1.03, -0.56)
    hx, hz = 3.46, -0.56
    h_yaw = math.radians(24.0)
    h_base = three_to_blender((hx, desk_top_y, hz))
    h_rot = Euler((0.0, 0.0, h_yaw), "XYZ").to_matrix()

    def hp_pt(lx: float, ly: float, lz: float) -> Vector:
        return h_base + h_rot @ Vector((lx, ly, lz))

    _bm_add_cylinder(bm, 0.056, 0.054, 0.012, center=tuple(hp_pt(0.0, 0.0, 0.006)), segments=14, mat_idx=2)
    _bm_add_cylinder(bm, 0.044, 0.044, 0.003, center=tuple(hp_pt(0.0, 0.0, 0.013)), segments=14, mat_idx=7)
    stand_pts = [
        hp_pt(0.012, 0.0, 0.012),
        hp_pt(0.022, 0.0, 0.105),
        hp_pt(0.014, 0.0, 0.195),
        hp_pt(0.0, 0.0, 0.242),
    ]
    _bm_add_spline_tube(bm, stand_pts, 0.0065, 0.0055, segments=6, mat_idx=2)
    _bm_add_box(bm, (0.042, 0.026, 0.012), center=tuple(hp_pt(0.0, 0.0, 0.244)), rot=(0.0, 0.0, h_yaw), mat_idx=3)

    band_pts = [
        hp_pt(0.0, -0.072, 0.145),
        hp_pt(0.0, -0.080, 0.198),
        hp_pt(0.0, -0.055, 0.240),
        hp_pt(0.0, 0.0, 0.258),
        hp_pt(0.0, +0.055, 0.240),
        hp_pt(0.0, +0.080, 0.198),
        hp_pt(0.0, +0.072, 0.145),
    ]
    _bm_add_spline_tube(bm, band_pts, 0.0095, 0.0095, segments=6, mat_idx=3)
    for side in (-1.0, 1.0):
        _bm_add_tube(bm, hp_pt(0.0, side * 0.073, 0.155), hp_pt(0.0, side * 0.068, 0.118), 0.0032, segments=6, mat_idx=10)
        cup_c = hp_pt(0.0, side * 0.058, 0.105)
        cup_rot = (math.radians(90 - side * 8.0), 0.0, h_yaw)
        _bm_add_cylinder(bm, 0.036, 0.031, 0.022, center=tuple(cup_c), rot=cup_rot, segments=12, mat_idx=0)
        pad_c = hp_pt(0.0, side * 0.044, 0.105)
        _bm_add_hollow_ring(bm, 0.018, 0.036, 0.016, center=tuple(pad_c), rot=cup_rot, segments=12, mat_idx=3)

    # 3. Hand-Thrown Stoneware Coffee Mug on Natural Cork Coaster at (3.47, 1.03, -0.82)
    mx, mz = 3.47, -0.82
    _bm_add_cylinder(
        bm, 0.048, 0.048, 0.006,
        center=tuple(three_to_blender((mx, desk_top_y + 0.003, mz))),
        segments=14, mat_idx=4,
    )
    mug_base = three_to_blender((mx, desk_top_y + 0.006, mz))
    mug_prof = [
        (0.032, 0.000),
        (0.038, 0.022),
        (0.039, 0.060),
        (0.036, 0.088),
        (0.031, 0.088),
        (0.031, 0.076),
    ]
    _bm_add_lathe(bm, mug_prof, center=tuple(mug_base), segments=14, cap_bottom=True, cap_top=False, mat_idx=5)
    _bm_add_cylinder(bm, 0.0315, 0.0315, 0.004, center=(mug_base.x, mug_base.y, mug_base.z + 0.075), segments=12, mat_idx=6)
    mh_pts = [
        Vector((mug_base.x - 0.036, mug_base.y, mug_base.z + 0.024)),
        Vector((mug_base.x - 0.056, mug_base.y, mug_base.z + 0.038)),
        Vector((mug_base.x - 0.056, mug_base.y, mug_base.z + 0.062)),
        Vector((mug_base.x - 0.035, mug_base.y, mug_base.z + 0.072)),
    ]
    _bm_add_spline_tube(bm, mh_pts, 0.0045, 0.0045, segments=6, mat_idx=5)

    # 4. Minimalist Framed Architectural Print on Study South Partition Wall (Z=0.28 -> Z_max = 0.266, 14mm clear!)
    ax, ay, az = 3.16, 1.82, 0.252
    fw, fh, fd = 0.84, 0.60, 0.024
    border = 0.022
    _bm_add_box(bm, (fw, fd, border), center=tuple(three_to_blender((ax, ay + fh * 0.5 - border * 0.5, az))), mat_idx=7)
    _bm_add_box(bm, (fw, fd, border), center=tuple(three_to_blender((ax, ay - fh * 0.5 + border * 0.5, az))), mat_idx=7)
    _bm_add_box(bm, (border, fd, fh - 2.0 * border), center=tuple(three_to_blender((ax - fw * 0.5 + border * 0.5, ay, az))), mat_idx=7)
    _bm_add_box(bm, (border, fd, fh - 2.0 * border), center=tuple(three_to_blender((ax + fw * 0.5 - border * 0.5, ay, az))), mat_idx=7)
    _bm_add_box(bm, (fw - 2.0 * border, 0.008, fh - 2.0 * border), center=tuple(three_to_blender((ax, ay, az + 0.004))), mat_idx=8)
    _bm_add_box(bm, (0.28, 0.005, 0.34), center=tuple(three_to_blender((ax - 0.12, ay - 0.02, az - 0.002))), mat_idx=0)
    _bm_add_cylinder(
        bm, 0.115, 0.115, 0.005,
        center=tuple(three_to_blender((ax + 0.12, ay + 0.05, az - 0.003))),
        rot=(math.radians(90), 0.0, 0.0),
        segments=18, mat_idx=9,
    )
    _bm_add_box(bm, (0.46, 0.004, 0.012), center=tuple(three_to_blender((ax + 0.02, ay - 0.12, az - 0.004))), mat_idx=10)

    return _bmesh_to_object(bm, "Study_Desk_And_Wall_Decor", mats, parent, smooth=True)


def _build_prop_study_pc(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Bespoke Prop_Study_PC (`min_y = 1.03`, EXACT pivot [3.82, 1.38, -1.40]):
    articulated brushed-aluminum dual-monitor VESA arm, ultra-slim CNC monitor housings,
    and Emissive_PC_Screen_L/R with untouched [0,1]x[0,1] UV0 facing -X!
    """
    pivot = _get_prop_pivot(layout, "Prop_Study_PC", (3.82, 1.38, -1.40))
    desk_top_y = 1.03
    z_desk = desk_top_y - pivot[1]  # -0.350m

    root = _create_empty("Prop_Study_PC", pivot, groups["Cabin_Static"])

    bm = bmesh.new()
    mats = [pal["aluminum_anodized"], pal["steel_black"], pal["brass"], pal["chrome_steel"]]

    # 1. Heavy CNC desk clamp base flush on desk_top_y (z_desk = -0.350)
    _bm_add_box(bm, (0.135, 0.21, 0.015), center=(0.125, 0.0, z_desk + 0.0075), bevel=0.003, segments=1, mat_idx=1)
    _bm_add_cylinder(bm, 0.032, 0.028, 0.016, center=(0.145, 0.0, z_desk + 0.022), segments=12, mat_idx=3)
    _bm_add_cylinder(bm, 0.019, 0.017, 0.375, center=(0.145, 0.0, z_desk + 0.024 + 0.1875), segments=12, mat_idx=0)
    _bm_add_cylinder(bm, 0.019, 0.016, 0.010, center=(0.145, 0.0, z_desk + 0.404), segments=12, mat_idx=2)
    for cz_clip in (z_desk + 0.14, z_desk + 0.25):
        _bm_add_hollow_ring(bm, 0.019, 0.025, 0.016, center=(0.145, 0.0, cz_clip), segments=10, mat_idx=1)
    _bm_add_cylinder(bm, 0.029, 0.029, 0.048, center=(0.145, 0.0, 0.0), segments=14, mat_idx=1)

    mon_w = 0.52
    mon_h = 0.31
    mon_t = 0.016
    bezel = 0.007
    chin = 0.013

    monitor_specs = [
        ("Emissive_PC_Screen_L", +0.275, math.radians(10.0), pal["emissive_pc_l"]),
        ("Emissive_PC_Screen_R", -0.275, math.radians(-10.0), pal["emissive_pc_r"]),
    ]
    for screen_name, y_off, yaw_z, screen_mat in monitor_specs:
        elbow = Vector((0.105, y_off * 0.56, -0.018))
        wrist = Vector((0.032, y_off, 0.004))
        _bm_add_spline_tube(bm, [Vector((0.145, 0.0, 0.0)), elbow], 0.013, 0.011, segments=8, mat_idx=3)
        _bm_add_cylinder(bm, 0.016, 0.016, 0.032, center=tuple(elbow), segments=10, mat_idx=1)
        _bm_add_cylinder(bm, 0.011, 0.011, 0.036, center=tuple(elbow), segments=8, mat_idx=2)
        _bm_add_spline_tube(bm, [elbow, wrist], 0.011, 0.0095, segments=8, mat_idx=3)
        _bm_add_box(bm, (0.018, 0.092, 0.092), center=(0.019, y_off, 0.004), rot=(0.0, 0.0, yaw_z), mat_idx=1)

        cz = 0.02
        _bm_add_box(bm, (mon_t, mon_w, mon_h), center=(0.0, y_off, cz), rot=(0.0, 0.0, yaw_z), bevel=0.003, segments=1, mat_idx=1)
        rear_off = Euler((0.0, 0.0, yaw_z), "XYZ").to_matrix() @ Vector((+0.010, 0.0, -0.005))
        _bm_add_box(
            bm, (0.010, mon_w * 0.68, mon_h * 0.62),
            center=(rear_off.x, y_off + rear_off.y, cz + rear_off.z),
            rot=(0.0, 0.0, yaw_z),
            mat_idx=0,
        )
        # Subtle brushed-brass micro chin accent facing -X
        badge = Euler((0.0, 0.0, yaw_z), "XYZ").to_matrix() @ Vector((-mon_t * 0.5 - 0.001, 0.0, -mon_h * 0.5 + 0.006))
        _bm_add_box(
            bm, (0.002, 0.032, 0.003),
            center=(badge.x, y_off + badge.y, cz + badge.z),
            rot=(0.0, 0.0, yaw_z),
            mat_idx=2,
        )

        # Dedicated glowing emissive screen quad facing -X with UNTOUCHED [0,1]x[0,1] UV0!
        scr_w = mon_w - 2.0 * bezel
        scr_h = mon_h - bezel - chin
        scr_z_off = (chin - bezel) * 0.5
        bm_scr = bmesh.new()
        uv_layer = bm_scr.loops.layers.uv.new("UVMap")
        x_face = -mon_t * 0.5 - 0.0012
        hw, hh = scr_w * 0.5, scr_h * 0.5
        v_bl = bm_scr.verts.new((x_face, +hw, -hh + scr_z_off))
        v_br = bm_scr.verts.new((x_face, -hw, -hh + scr_z_off))
        v_tr = bm_scr.verts.new((x_face, -hw, +hh + scr_z_off))
        v_tl = bm_scr.verts.new((x_face, +hw, +hh + scr_z_off))
        face = bm_scr.faces.new((v_bl, v_br, v_tr, v_tl))
        face.material_index = 0
        for loop, uv in zip(face.loops, ((0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0))):
            loop[uv_layer].uv = uv

        mesh_scr = bpy.data.meshes.new(screen_name)
        bm_scr.to_mesh(mesh_scr)
        bm_scr.free()
        mesh_scr.materials.append(screen_mat)
        mesh_scr.update()
        scr_obj = bpy.data.objects.new(screen_name, mesh_scr)
        scr_obj.location = Vector((0.0, y_off, cz))
        scr_obj.rotation_euler = Euler((0.0, 0.0, yaw_z), "XYZ")
        _link_object(scr_obj, root)
        emissives.append(screen_name)

    _bmesh_to_object(bm, "Study_PC_Chassis", mats, root, smooth=True)
    return root


def _build_prop_desk_lamp(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Articulated Brushed-Brass Architect Desk Lamp (`Prop_Desk_Lamp`, `min_y = 1.03`,
    EXACT pivot [3.78, 1.48, -2.18]) with balanced cantilever twin rods, tension spring,
    spun-brass architectural hood, and glowing warm diffuser `Emissive_Desk_Lamp`.
    """
    pivot = _get_prop_pivot(layout, "Prop_Desk_Lamp", (3.78, 1.48, -2.18))
    desk_top_y = 1.03
    z_desk = desk_top_y - pivot[1]  # -0.450m

    root = _create_empty("Prop_Desk_Lamp", pivot, groups["Cabin_Static"])

    bm = bmesh.new()
    mats = [pal["brass"], pal["steel_black"], pal["stone_basalt"]]

    # 1. Weighted stepped basalt & brushed-brass circular base flush at z_desk = -0.450m
    bx, by = 0.09, 0.07
    base_prof = [(0.088, 0.000), (0.088, 0.014), (0.080, 0.024)]
    _bm_add_lathe(bm, base_prof, center=(bx, by, z_desk), segments=18, mat_idx=2)
    _bm_add_cylinder(bm, 0.084, 0.080, 0.005, center=(bx, by, z_desk + 0.024), segments=18, mat_idx=0)
    _bm_add_cylinder(bm, 0.010, 0.009, 0.012, center=(bx - 0.044, by - 0.036, z_desk + 0.029), segments=10, mat_idx=0)
    _bm_add_cylinder(bm, 0.016, 0.013, 0.038, center=(bx, by, z_desk + 0.044), segments=12, mat_idx=0)

    # 2. Balanced cantilever twin parallel brushed-brass lower rods & tension spring
    p_base = Vector((bx, by, z_desk + 0.054))
    p_elbow = Vector((bx + 0.082, by + 0.060, -0.098))
    p_top = Vector((0.010, 0.006, 0.072))

    for off in (Vector((-0.010, 0.010, 0.0)), Vector((0.010, -0.010, 0.0))):
        _bm_add_tube(bm, p_base + off, p_elbow + off, 0.0042, segments=6, mat_idx=0)
    mid_lo = p_base.lerp(p_elbow, 0.35)
    mid_hi = p_base.lerp(p_elbow, 0.72)
    _bm_add_tube(bm, mid_lo + Vector((0.0, 0.0, 0.012)), mid_hi + Vector((0.0, 0.0, 0.012)), 0.0065, segments=6, mat_idx=1)

    _bm_add_cylinder(
        bm, 0.016, 0.016, 0.038,
        center=tuple(p_elbow),
        rot=(math.radians(90), 0.0, math.radians(-38)),
        segments=12, mat_idx=1,
    )
    _bm_add_cylinder(
        bm, 0.009, 0.009, 0.052,
        center=tuple(p_elbow),
        rot=(math.radians(90), 0.0, math.radians(-38)),
        segments=8, mat_idx=0,
    )

    _bm_add_spline_tube(bm, [p_elbow, p_elbow.lerp(p_top, 0.5) + Vector((0.0, 0.0, 0.012)), p_top], 0.0058, 0.0048, segments=6, mat_idx=0)
    _bm_add_sphere(bm, 0.013, center=tuple(p_top), u_segments=10, v_segments=6, mat_idx=0)

    # 3. Sculpted Spun-Brass Architectural Hood (lathed bell profile with rolled rim & vented cap!)
    shade_rot = (math.radians(26), math.radians(-30), 0.0)
    hood_prof = [
        (0.084, -0.052),
        (0.088, -0.046),
        (0.068, -0.012),
        (0.044, +0.022),
        (0.028, +0.046),
        (0.027, +0.064),
        (0.020, +0.072),
    ]
    _bm_add_lathe(bm, hood_prof, center=(0.0, 0.0, 0.018), rot=shade_rot, segments=18, cap_bottom=False, cap_top=True, mat_idx=0)
    neck_off = Euler(shade_rot, "XYZ").to_matrix() @ Vector((0.0, 0.0, 0.050))
    _bm_add_hollow_ring(
        bm, 0.027, 0.031, 0.016,
        center=(neck_off.x, neck_off.y, 0.018 + neck_off.z),
        rot=shade_rot,
        segments=14, mat_idx=1,
    )
    _bmesh_to_object(bm, "Desk_Lamp_Arm", mats, root, smooth=True)

    # 4. Warm opal glass diffuser inside spun-brass hood (`Emissive_Desk_Lamp`)
    bm_em = bmesh.new()
    diff_off = Euler(shade_rot, "XYZ").to_matrix() @ Vector((0.0, 0.0, -0.036))
    _bm_add_sphere(
        bm_em, (0.056, 0.056, 0.030),
        center=(diff_off.x, diff_off.y, 0.018 + diff_off.z),
        u_segments=12, v_segments=8, mat_idx=0,
    )
    _bmesh_to_object(bm_em, "Emissive_Desk_Lamp", [pal["emissive_warm"]], root, smooth=True)
    emissives.append("Emissive_Desk_Lamp")

    return root


def _build_study_bookshelf_ensemble(
    floor_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, bpy.types.Object, bpy.types.Object]:
    """Bespoke Architectural Walnut & Blackened-Steel Ladder Bookcase (`Study_Bookshelf`, `min_y = 0.28`),
    packed with 50+ varied hardcover upright & leaning books, brass L-bookends, ribbed ceramic
    vessels, leaning framed minimalist print, and cascading potted pothos plant (`Study_Bookshelf_Decor`),
    plus top monograph stack (`Study_Bookshelf_Stack_Top`).
    Strictly inside Furn_Study_Bookshelf X[1.70..3.10], Z[-2.94..-2.56], and clear of Acoustic Wall Z=-2.922.
    """
    x_min, x_max = 1.72, 3.08   # width 1.36m
    z_back, z_front = -2.905, -2.575  # depth 0.33m (17mm clear in front of acoustic slats Z=-2.922!)
    cx = 0.5 * (x_min + x_max)  # 2.40
    cz = 0.5 * (z_back + z_front)  # -2.74
    shelf_depth = z_front - z_back - 0.020  # 0.31m
    shelf_thick = 0.026
    total_h = 2.18  # top at 0.28 + 2.18 = 2.46m (<= 2.48m)

    # Exact top Y of the 6 walnut shelves
    shelf_tops = [
        floor_y + 0.14,  # 0.42
        floor_y + 0.52,  # 0.80
        floor_y + 0.90,  # 1.18
        floor_y + 1.28,  # 1.56
        floor_y + 1.66,  # 1.94
        floor_y + 2.04,  # 2.32
    ]

    # --- 1. Study_Bookshelf (architectural ladder frame + shelves + lower left credenza bay) ---
    bm_sh = bmesh.new()
    sh_mats = [pal["walnut"], pal["walnut_deep"], pal["steel_black"], pal["brass"]]

    post_xs = (x_min + 0.018, cx, x_max - 0.018)
    foot_h = 0.008
    for px in post_xs:
        for pz in (z_back + 0.014, z_front - 0.014):
            _bm_add_box(
                bm_sh, (0.022, 0.022, total_h - foot_h),
                center=tuple(three_to_blender((px, floor_y + foot_h + (total_h - foot_h) * 0.5, pz))),
                mat_idx=2,
            )
            _bm_add_cylinder(
                bm_sh, 0.013, 0.011, foot_h,
                center=tuple(three_to_blender((px, floor_y + foot_h * 0.5, pz))),
                segments=8, mat_idx=3,
            )
        for sy in shelf_tops:
            _bm_add_box(
                bm_sh, (0.018, z_front - z_back - 0.028, 0.018),
                center=tuple(three_to_blender((px, sy - shelf_thick - 0.009, cz))),
                mat_idx=2,
            )

    # Rear diagonal steel X-bracing rods behind upper bays
    for (xa, xb) in ((post_xs[0], post_xs[1]), (post_xs[1], post_xs[2])):
        _bm_add_tube(
            bm_sh,
            three_to_blender((xa, shelf_tops[1], z_back + 0.014)),
            three_to_blender((xb, shelf_tops[4], z_back + 0.014)),
            0.0045, segments=5, mat_idx=2,
        )
        _bm_add_tube(
            bm_sh,
            three_to_blender((xb, shelf_tops[1], z_back + 0.014)),
            three_to_blender((xa, shelf_tops[4], z_back + 0.014)),
            0.0045, segments=5, mat_idx=2,
        )

    # 6 Thick chamfered oiled-walnut shelves
    for sy in shelf_tops:
        _bm_add_box(
            bm_sh, (x_max - x_min - 0.016, shelf_depth, shelf_thick),
            center=tuple(three_to_blender((cx, sy - shelf_thick * 0.5, cz))),
            mat_idx=0,
        )

    # Lower-left enclosed walnut slatted cabinet box between shelf 0 (0.42) and shelf 1 (0.80)
    cab_y0 = shelf_tops[0]
    cab_y1 = shelf_tops[1] - shelf_thick
    cab_yc = 0.5 * (cab_y0 + cab_y1)
    cab_h = cab_y1 - cab_y0
    cab_x0, cab_x1 = post_xs[0] + 0.014, post_xs[1] - 0.014
    cab_xc = 0.5 * (cab_x0 + cab_x1)
    cab_w = cab_x1 - cab_x0
    _bm_add_box(bm_sh, (cab_w, shelf_depth - 0.02, cab_h), center=tuple(three_to_blender((cab_xc, cab_yc, cz))), mat_idx=1)
    for i in range(9):
        rx = cab_x0 + 0.03 + (i / 8.0) * (cab_w - 0.06)
        _bm_add_box(bm_sh, (0.014, 0.006, cab_h - 0.024), center=tuple(three_to_blender((rx, cab_yc, z_front - 0.016))), mat_idx=0)
    for kx in (cab_xc - 0.032, cab_xc + 0.032):
        _bm_add_cylinder(
            bm_sh, 0.008, 0.008, 0.012,
            center=tuple(three_to_blender((kx, cab_yc + 0.04, z_front - 0.008))),
            rot=(math.radians(90), 0.0, 0.0),
            segments=8, mat_idx=3,
        )

    shelf_obj = _bmesh_to_object(bm_sh, "Study_Bookshelf", sh_mats, parent, smooth=False)

    # --- 2. Study_Bookshelf_Decor: 50+ varied books, brass L-bookends, ribbed ceramic vessels, framed print, trailing pothos ---
    bm_d = bmesh.new()
    d_mats = [
        pal["book_charcoal"],     # 0
        pal["book_cream"],        # 1
        pal["book_terracotta"],   # 2
        pal["book_slate"],        # 3
        pal["book_ochre"],        # 4
        pal["book_pages"],        # 5
        pal["brass"],             # 6
        pal["terracotta_ribbed"], # 7
        pal["ceramic_dark"],      # 8
        pal["porcelain_white"],   # 9
        pal["walnut"],            # 10
        pal["gallery_paper"],     # 11
        pal["soil"],              # 12
        pal["foliage_indoor"],    # 13
    ]

    # Bay clear X spans (left bay & right bay clear of 3 vertical posts)
    bay_l = (post_xs[0] + 0.022, post_xs[1] - 0.022)  # ~ [1.76, 2.378] (0.618m)
    bay_r = (post_xs[1] + 0.022, post_xs[2] - 0.022)  # ~ [2.422, 3.04] (0.618m)

    def add_brass_bookend(bx: float, sy: float, dir_sign: float) -> None:
        # L-shaped brushed-brass bookend (dir_sign=+1 holds books to the right, -1 to the left)
        _bm_add_box(bm_d, (0.005, 0.13, 0.15), center=tuple(three_to_blender((bx, sy + 0.075, cz + 0.01))), mat_idx=6)
        _bm_add_box(bm_d, (0.065, 0.13, 0.004), center=tuple(three_to_blender((bx + dir_sign * 0.032, sy + 0.002, cz + 0.01))), mat_idx=6)

    # Curated upright & leaning book clusters across all 5 shelves (total = 52 books >= 45!)
    book_clusters = [
        (0, bay_r[0] + 0.02, 9, 11, True, False, True),    # Shelf 0 Right (10 books)
        (1, bay_l[0] + 0.02, 8, 23, True, False, False),   # Shelf 1 Left (9 books)
        (1, bay_r[0] + 0.24, 5, 37, False, True, True),    # Shelf 1 Right (5 books)
        (2, bay_l[0] + 0.22, 6, 43, True, True, False),    # Shelf 2 Left (7 books)
        (2, bay_r[0] + 0.02, 8, 59, False, False, True),   # Shelf 2 Right (8 books)
        (3, bay_l[0] + 0.02, 6, 71, True, False, False),   # Shelf 3 Left (7 books)
        (4, bay_l[0] + 0.03, 6, 83, False, True, True),    # Shelf 4 Left (6 books)
    ]
    book_count = 0
    for s_idx, x_start, count, seed, has_leaner, be_l, be_r in book_clusters:
        sy = shelf_tops[s_idx]
        cur_x = x_start
        if be_l:
            add_brass_bookend(cur_x - 0.006, sy, -1.0)
        for bi in range(count):
            h_hash = (seed * 7 + bi * 13) % 11
            w_hash = (seed * 3 + bi * 5) % 7
            bw = 0.021 + (w_hash % 4) * 0.0055
            bh = 0.185 + (h_hash % 6) * 0.017
            bd = 0.175 + ((bi + s_idx) % 3) * 0.018
            b_z = cz + 0.025 - (0.21 - bd) * 0.35
            mi = (bi + s_idx * 2 + seed) % 5
            _bm_add_tapered_book(
                bm_d, bw, bd, bh,
                center_bl=tuple(three_to_blender((cur_x + bw * 0.5, sy + bh * 0.5, b_z))),
                rot=(0.0, 0.0, 0.0),
                cover_mat=mi, pages_mat=5,
            )
            cur_x += bw + 0.0032
            book_count += 1
        if has_leaner:
            # Artfully leaning hardcover book tilted ~18 deg against the upright cluster
            lbw, lbd, lbh = 0.028, 0.19, 0.235
            tilt = math.radians(-18.0)  # tilts top toward -X (resting on cluster!)
            lx = cur_x + 0.044
            ly = sy + (lbh * 0.5) * math.cos(abs(tilt)) + (lbw * 0.5) * math.sin(abs(tilt))
            _bm_add_tapered_book(
                bm_d, lbw, lbd, lbh,
                center_bl=tuple(three_to_blender((lx, ly, cz + 0.02))),
                rot=(0.0, tilt, 0.0),
                cover_mat=(seed + 2) % 5, pages_mat=5,
            )
            book_count += 1
        elif be_r:
            add_brass_bookend(cur_x + 0.004, sy, +1.0)

    # Ribbed terracotta ceramic vessel on Shelf 1 Right (X = 2.53)
    v1_prof = [(0.042, 0.0), (0.056, 0.055), (0.052, 0.085), (0.055, 0.115), (0.044, 0.155), (0.028, 0.195), (0.032, 0.215)]
    _bm_add_lathe(bm_d, v1_prof, center=tuple(three_to_blender((2.53, shelf_tops[1], cz + 0.02))), segments=12, mat_idx=7)

    # Sculpted matte dark stoneware amphora + porcelain bud vase on Shelf 2 Left (X = 1.88)
    v2_prof = [(0.038, 0.0), (0.054, 0.065), (0.048, 0.125), (0.024, 0.165), (0.029, 0.195)]
    _bm_add_lathe(bm_d, v2_prof, center=tuple(three_to_blender((1.87, shelf_tops[2], cz + 0.02))), segments=12, mat_idx=8)
    v3_prof = [(0.026, 0.0), (0.034, 0.040), (0.020, 0.095), (0.023, 0.115)]
    _bm_add_lathe(bm_d, v3_prof, center=tuple(three_to_blender((1.96, shelf_tops[2], cz + 0.06))), segments=10, mat_idx=9)

    # Minimalist framed gallery print leaning casually on Shelf 3 Right (X = 2.74, tilted back 11 deg)
    sy3 = shelf_tops[3]
    fr_rot = (math.radians(-11.0), 0.0, math.radians(-5.0))
    fr_c = three_to_blender((2.74, sy3 + 0.145, cz - 0.02))
    _bm_add_box(bm_d, (0.24, 0.018, 0.29), center=tuple(fr_c), rot=fr_rot, mat_idx=10)
    p_off = Euler(fr_rot, "XYZ").to_matrix() @ Vector((0.0, -0.008, 0.0))
    _bm_add_box(bm_d, (0.20, 0.004, 0.25), center=(fr_c.x + p_off.x, fr_c.y + p_off.y, fr_c.z + p_off.z), rot=fr_rot, mat_idx=11)
    p_art = Euler(fr_rot, "XYZ").to_matrix() @ Vector((0.015, -0.010, -0.02))
    _bm_add_box(bm_d, (0.09, 0.003, 0.12), center=(fr_c.x + p_art.x, fr_c.y + p_art.y, fr_c.z + p_art.z), rot=fr_rot, mat_idx=2)

    # Horizontal book stack + brass orb on Shelf 3 Left open space (X = 2.24)
    _bm_add_tapered_book(bm_d, 0.21, 0.16, 0.026, tuple(three_to_blender((2.24, sy3 + 0.013, cz + 0.02))), (0.0, 0.0, math.radians(4.0)), 1, 5)
    _bm_add_sphere(bm_d, 0.036, center=tuple(three_to_blender((2.24, sy3 + 0.026 + 0.036, cz + 0.02))), u_segments=10, v_segments=6, mat_idx=6)

    # Sculpted potted trailing pothos plant cascading gracefully over Shelf 4 Right (X = 2.86, Y = 1.94)
    sy4 = shelf_tops[4]
    px_p, pz_p = 2.86, cz + 0.03
    pot_prof = [(0.048, 0.0), (0.064, 0.055), (0.068, 0.115), (0.064, 0.128)]
    _bm_add_lathe(bm_d, pot_prof, center=tuple(three_to_blender((px_p, sy4, pz_p))), segments=12, mat_idx=9)
    _bm_add_cylinder(bm_d, 0.060, 0.060, 0.010, center=tuple(three_to_blender((px_p, sy4 + 0.116, pz_p))), segments=10, mat_idx=12)

    # 4 gracefully cascading trailing pothos vines with 18 sculpted heart/lance leaves
    vine_specs = [
        (-0.02, 0.05, -0.07, 0.16, 0.34),
        (0.01, 0.06, 0.02, 0.17, 0.44),
        (0.04, 0.04, 0.09, 0.15, 0.28),
        (-0.04, 0.02, -0.11, 0.11, 0.20),
    ]
    for vi, (dx0, dz0, dx1, dz1, drop_h) in enumerate(vine_specs):
        pts_3 = [
            (px_p + dx0, sy4 + 0.12, pz_p + dz0),
            (px_p + dx0 + (dx1 - dx0) * 0.45, sy4 + 0.155, pz_p + dz0 + (dz1 - dz0) * 0.55),
            (px_p + dx1 * 0.85, sy4 + 0.06, pz_p + dz1),
            (px_p + dx1, sy4 - drop_h * 0.52, pz_p + dz1 + 0.012),
            (px_p + dx1 + (0.018 if vi % 2 == 0 else -0.018), sy4 - drop_h, pz_p + dz1 + 0.004),
        ]
        pts_bl = [three_to_blender(p) for p in pts_3]
        _bm_add_spline_tube(bm_d, pts_bl, 0.0032, 0.0018, segments=5, mat_idx=13)
        for li in range(1, len(pts_bl)):
            lp = pts_bl[li - 1].lerp(pts_bl[li], 0.65)
            side_sign = 1.0 if (li + vi) % 2 == 0 else -1.0
            ldir = Vector((side_sign * 0.55, -0.75, -0.35)).normalized()
            _bm_add_curved_leaf(bm_d, lp, ldir, Vector((0.0, 0.0, 1.0)), 0.068, 0.044, 0.014, segs=2, mat_idx=13)
        _bm_add_curved_leaf(bm_d, pts_bl[-1], Vector((0.15, -0.65, -0.75)), Vector((0.0, 1.0, 0.0)), 0.062, 0.040, 0.010, segs=2, mat_idx=13)
    for ci in range(4):
        ang = ci * (2.0 * math.pi / 4.0) + 0.4
        ldir = Vector((math.cos(ang) * 0.8, math.sin(ang) * 0.8, 0.55)).normalized()
        _bm_add_curved_leaf(bm_d, three_to_blender((px_p, sy4 + 0.122, pz_p)), ldir, Vector((0.0, 0.0, 1.0)), 0.086, 0.046, 0.022, segs=2, mat_idx=13)

    decor_obj = _bmesh_to_object(bm_d, "Study_Bookshelf_Decor", d_mats, parent, smooth=True)

    # --- 3. Study_Bookshelf_Stack_Top: curated architecture monograph stack + brass sculpture on Shelf 5 (Y=2.32) ---
    bm_top = bmesh.new()
    top_mats = [pal["book_charcoal"], pal["book_cream"], pal["book_slate"], pal["book_pages"], pal["brass"], pal["ceramic_dark"]]
    sy5 = shelf_tops[5]
    top_books = [
        (0.27, 0.21, 0.032, 0.0, 0),
        (0.24, 0.19, 0.028, 7.5, 1),
        (0.21, 0.17, 0.024, -5.0, 2),
    ]
    cur_y = sy5
    for bw, bd, bh, deg, mi in top_books:
        _bm_add_tapered_book(
            bm_top, bw, bd, bh,
            center_bl=tuple(three_to_blender((2.76, cur_y + bh * 0.5, cz + 0.01))),
            rot=(0.0, 0.0, math.radians(deg)),
            cover_mat=mi, pages_mat=3,
        )
        cur_y += bh
    _bm_add_hollow_ring(
        bm_top, 0.032, 0.046, 0.016,
        center=tuple(three_to_blender((2.76, cur_y + 0.046, cz + 0.01))),
        rot=(math.radians(90), 0.0, math.radians(18.0)),
        segments=14, mat_idx=4,
    )
    _bm_add_lathe(
        bm_top, [(0.055, 0.0), (0.095, 0.035), (0.092, 0.068), (0.082, 0.068), (0.072, 0.022)],
        center=tuple(three_to_blender((2.06, sy5, cz + 0.01))),
        segments=14, cap_bottom=True, cap_top=False, mat_idx=5,
    )
    top_obj = _bmesh_to_object(bm_top, "Study_Bookshelf_Stack_Top", top_mats, parent, smooth=True)

    return shelf_obj, decor_obj, top_obj


def _build_study_corner_plant(
    floor_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sculpted ribbed ceramic floor planter on oak tripod stand with arched snake-plant &
    broad indoor leaves (`Study_Corner_Plant`, `min_y = 0.28`, at (3.84, 0.28, -0.02)).
    Strictly clear of East wall (4.16), South wall (0.28), and Study desk (Z <= -0.40).
    """
    bm = bmesh.new()
    mats = [pal["oak_oiled"], pal["ceramic_dark"], pal["soil"], pal["foliage_indoor"], pal["botanical"]]
    px, pz = 3.80, -0.05
    base_bl = three_to_blender((px, floor_y, pz))

    # 1. Low oiled-oak 3-leg architectural cradle (strictly flush on floor_y = 0.280m)
    stand_h = 0.14
    for k in range(3):
        ang = k * (2.0 * math.pi / 3.0) + math.radians(20.0)
        ca, sa = math.cos(ang), math.sin(ang)
        _bm_add_spline_tube(
            bm,
            [base_bl + Vector((ca * 0.135, sa * 0.135, 0.0)), base_bl + Vector((ca * 0.125, sa * 0.125, stand_h + 0.08))],
            0.012, 0.010, segments=6, flat_bottom=True, mat_idx=0,
        )
        _bm_add_tube(
            bm,
            base_bl + Vector((0.0, 0.0, stand_h)),
            base_bl + Vector((ca * 0.128, sa * 0.128, stand_h)),
            0.010, segments=6, mat_idx=0,
        )

    # 2. Ribbed matte-dark ceramic cylindrical/tapered planter pot (Y: 0.40..0.72)
    pot_z0 = stand_h - 0.015
    pot_prof = [
        (0.095, 0.000),
        (0.118, 0.040),
        (0.134, 0.130),
        (0.130, 0.210),
        (0.135, 0.305),
        (0.126, 0.315),
        (0.118, 0.298),
    ]
    _bm_add_lathe(bm, pot_prof, center=(base_bl.x, base_bl.y, base_bl.z + pot_z0), segments=14, cap_bottom=True, cap_top=False, mat_idx=1)
    soil_z = base_bl.z + pot_z0 + 0.290
    _bm_add_cylinder(bm, 0.118, 0.118, 0.018, center=(base_bl.x, base_bl.y, soil_z), segments=12, mat_idx=2)

    # 3. 12 sculpted upright & gently arching architectural snake-plant / botanical blades
    for i in range(12):
        ring = 0 if i < 5 else 1
        ang = i * 2.399963 + 0.3
        rad_off = 0.026 if ring == 0 else 0.066
        l_base = Vector((base_bl.x + math.cos(ang) * rad_off, base_bl.y + math.sin(ang) * rad_off, soil_z + 0.004))
        lean = 0.15 if ring == 0 else 0.34
        ldir = Vector((math.cos(ang) * lean, math.sin(ang) * lean, 1.0)).normalized()
        l_up = Vector((-math.cos(ang), -math.sin(ang), 0.25)).normalized()
        l_len = 0.44 - ring * 0.08 + (i % 3) * 0.040
        l_wid = 0.062 - ring * 0.008
        _bm_add_curved_leaf(bm, l_base, ldir, l_up, l_len, l_wid, 0.040 + ring * 0.048, segs=3, mat_idx=3 if i % 2 == 0 else 4)

    return _bmesh_to_object(bm, "Study_Corner_Plant", mats, parent, smooth=True)


def _build_prop_wall_clock(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Luxury Recessed Brass Wall Clock (`Prop_Wall_Clock`, EXACT pivot [0.745, 1.88, -0.68], facing +X):
    deep spun-brass stepped architectural bezel rim (r=0.22m), recessed concave matte charcoal-obsidian
    dial face, 12 chamfered 3D brass baton hour markers + minute-track ring, sculpted tapered lance hands
    strictly following `#161` rotation contract (pointing +Z Blender / +Y Three at 0 rad, rotating clockwise
    via hand.rotation.x = -clockwiseRadians; posed at 10:10:25 for Cycles renders!), and central brass cap nut.
    """
    pivot = _get_prop_pivot(layout, "Prop_Wall_Clock", (0.745, 1.88, -0.68))
    root = _create_empty("Prop_Wall_Clock", pivot, groups["Cabin_Static"])

    r_outer = 0.220
    r_inner = 0.198

    # 1. Deep spun-brass stepped architectural bezel, matte charcoal concave dial, 12 batons, minute ring & cap nut
    bm = bmesh.new()
    mats = [pal["brass"], pal["steel_black"], pal["clock_dial"]]

    # Spun-brass stepped architectural bezel revolved around +X (rot Y = +90 deg maps local +Z -> +X)
    # Local x spans [-0.021..+0.024] -> world X: [0.724..0.769] (>=4mm clear of Spine Wall X=0.720!)
    bezel_rot = (0.0, math.radians(90), 0.0)
    _bm_add_hollow_ring(bm, r_inner + 0.004, r_outer, 0.029, center=(-0.0065, 0.0, 0.0), rot=bezel_rot, segments=28, mat_idx=1)
    bezel_prof = [
        (r_outer, 0.006),
        (r_outer, 0.022),
        (r_inner + 0.008, 0.024),
        (r_inner, 0.015),
        (r_inner - 0.004, 0.004),
    ]
    _bm_add_lathe(bm, bezel_prof, center=(0.0, 0.0, 0.0), rot=bezel_rot, segments=28, cap_bottom=False, cap_top=False, mat_idx=0)
    _bm_add_cylinder(bm, r_outer - 0.004, r_outer - 0.004, 0.006, center=(-0.017, 0.0, 0.0), rot=bezel_rot, segments=24, mat_idx=1)

    dial_prof = [
        (r_inner + 0.002, +0.003),
        (r_inner * 0.55, 0.000),
        (0.014, -0.0035),
    ]
    _bm_add_lathe(bm, dial_prof, center=(0.0, 0.0, 0.0), rot=bezel_rot, segments=28, cap_bottom=False, cap_top=True, mat_idx=2)

    _bm_add_hollow_ring(bm, 0.188, 0.1915, 0.002, center=(+0.0038, 0.0, 0.0), rot=bezel_rot, segments=28, mat_idx=0)

    for hr in range(12):
        ang = hr * (2.0 * math.pi / 12.0)
        is_cardinal = (hr % 3 == 0)
        tick_len = 0.030 if is_cardinal else 0.020
        tick_w = 0.0064 if is_cardinal else 0.0040
        r_mid = 0.168 if is_cardinal else 0.173
        if hr == 0:
            for dy_off in (-0.0060, +0.0060):
                _bm_add_box(bm, (0.005, 0.0044, 0.032), center=(+0.0045, dy_off, r_mid), mat_idx=0)
        else:
            ty = math.sin(ang) * r_mid
            tz = math.cos(ang) * r_mid
            _bm_add_box(bm, (0.005, tick_w, tick_len), center=(+0.0045, ty, tz), rot=(-ang, 0.0, 0.0), mat_idx=0)

    cap_prof = [(0.013, 0.0185), (0.012, 0.022), (0.005, 0.025)]
    _bm_add_lathe(bm, cap_prof, center=(0.0, 0.0, 0.0), rot=bezel_rot, segments=14, cap_bottom=True, cap_top=True, mat_idx=0)
    _bmesh_to_object(bm, "Wall_Clock_Case", mats, root, smooth=True)

    # 2. Independently pivoted sculpted tapered lance hands strictly at local (0, 0, 0)
    # Default watchmaker pose 10:10:25 via rotation_euler.x = -clockwise_rad
    hour_ang = -math.radians((10.0 + 10.0 / 60.0) / 12.0 * 360.0)
    min_ang = -math.radians(10.0 / 60.0 * 360.0)
    sec_ang = -math.radians(25.0 / 60.0 * 360.0)

    # Clock_Hand_Hour (brushed brass tapered lance pointing UP +Z_bl at 0 rad)
    bm_hr = bmesh.new()
    _bm_add_lance_hand(bm_hr, 0.0085, tip_z=0.120, tail_z=-0.024, half_w_base=0.0062, half_w_tip=0.0014, thickness=0.0032, mat_idx=0)
    _bm_add_cylinder(bm_hr, 0.0095, 0.0095, 0.004, center=(0.0085, 0.0, 0.0), rot=bezel_rot, segments=16, mat_idx=0)
    _bmesh_to_object(bm_hr, "Clock_Hand_Hour", [pal["brass"]], root, rotation=(hour_ang, 0.0, 0.0), smooth=False)

    # Clock_Hand_Minute (brushed brass elongated lance pointing UP +Z_bl at 0 rad)
    bm_min = bmesh.new()
    _bm_add_lance_hand(bm_min, 0.0128, tip_z=0.168, tail_z=-0.030, half_w_base=0.0046, half_w_tip=0.0010, thickness=0.0028, mat_idx=0)
    _bm_add_cylinder(bm_min, 0.008, 0.008, 0.0036, center=(0.0128, 0.0, 0.0), rot=bezel_rot, segments=16, mat_idx=0)
    _bmesh_to_object(bm_min, "Clock_Hand_Minute", [pal["brass"]], root, rotation=(min_ang, 0.0, 0.0), smooth=False)

    # Clock_Hand_Second (slender copper-terracotta needle pointing UP +Z_bl at 0 rad)
    bm_sec = bmesh.new()
    _bm_add_lance_hand(bm_sec, 0.0168, tip_z=0.178, tail_z=-0.044, half_w_base=0.0020, half_w_tip=0.0006, thickness=0.0020, mat_idx=0)
    _bm_add_cylinder(bm_sec, 0.0068, 0.0068, 0.0028, center=(0.0168, 0.0, -0.036), rot=bezel_rot, segments=14, mat_idx=0)
    _bmesh_to_object(bm_sec, "Clock_Hand_Second", [pal["clock_second"]], root, rotation=(sec_ang, 0.0, 0.0), smooth=True)

    return root


# ---------------------------------------------------------------------------
# SECTION B: LOFT BEDROOM CRAFT
# ---------------------------------------------------------------------------


def _build_loft_round_carpet(
    loft_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, float]:
    """Thick beveled circular woven Nordic wool carpet (`Loft_Round_Carpet`, `min_y = 3.28`)
    with subtle concentric spiral weave relief and exact top at `3.3005m` for Loft_King_Bed.
    """
    bm = bmesh.new()
    mats = [pal["rug_cream"], pal["rug_border"]]
    center_bl = three_to_blender((2.40, loft_y, -1.65))
    r_outer = 1.10
    r_inner = 1.01
    h_border = 0.018
    h_inner = 0.0205  # top strictly at 3.28 + 0.0205 = 3.3005m!

    # Softly beveled outer taupe wool border ring (no coplanar face with inner disc!)
    border_prof = [
        (r_outer - 0.010, 0.000),
        (r_outer, 0.006),
        (r_outer - 0.005, h_border),
        (r_inner - 0.010, h_border),
    ]
    _bm_add_lathe(bm, border_prof, center=tuple(center_bl), segments=28, cap_bottom=True, cap_top=False, mat_idx=1)

    # Inner cream wool disc with subtle sculpted concentric woven spiral ridges
    n_rings = 5
    n_seg = 28
    center_v = bm.verts.new(center_bl + Vector((0.0, 0.0, h_inner)))
    bot_c = bm.verts.new(center_bl + Vector((0.0, 0.0, 0.0)))
    rings_t: list[list[bmesh.types.BMVert]] = []
    for ri in range(1, n_rings + 1):
        frac = ri / n_rings
        rad = r_inner * frac
        # Subtle woven concentric relief ripple on middle rings; keep outer edge crisp at h_inner
        relief = 0.0012 * math.sin(frac * math.pi * 6.0) if ri < n_rings else 0.0
        row_t: list[bmesh.types.BMVert] = []
        for s in range(n_seg):
            ang = (2.0 * math.pi * s) / n_seg
            spiral_mod = 0.0006 * math.sin(ang * 3.0 + frac * 12.0) if ri < n_rings else 0.0
            row_t.append(bm.verts.new(center_bl + Vector((math.cos(ang) * rad, math.sin(ang) * rad, h_inner + relief + spiral_mod))))
        rings_t.append(row_t)

    # Bottom outer ring for watertight closure
    bot_outer = [
        bm.verts.new(center_bl + Vector((math.cos(2.0 * math.pi * s / n_seg) * r_inner, math.sin(2.0 * math.pi * s / n_seg) * r_inner, 0.0)))
        for s in range(n_seg)
    ]

    for s in range(n_seg):
        sn = (s + 1) % n_seg
        bm.faces.new((center_v, rings_t[0][s], rings_t[0][sn])).material_index = 0
        bm.faces.new((bot_c, bot_outer[sn], bot_outer[s])).material_index = 0
        bm.faces.new((bot_outer[s], bot_outer[sn], rings_t[-1][sn], rings_t[-1][s])).material_index = 0
    for ri in range(n_rings - 1):
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            bm.faces.new((rings_t[ri][s], rings_t[ri + 1][s], rings_t[ri + 1][sn], rings_t[ri][sn])).material_index = 0

    obj = _bmesh_to_object(bm, "Loft_Round_Carpet", mats, parent, smooth=True)
    return obj, loft_y + h_inner


def _build_loft_king_bed(
    rug_top_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sculpted Nordic King Platform Bed (`Loft_King_Bed`, `min_y = 3.3005`):
    tapered oiled-oak floating platform frame with mitered corners, plush 7-channel tufted
    oatmeal-bouclé headboard framed by vertical oak slats, plump rounded mattress, sculpted
    folded & draped linen duvet with organic sinusoidal cloth folds, 4 pinched plump pillows
    (2 ivory sleeping + 2 terracotta/sage lumbar), and textured knit throw runner across foot.
    Strictly inside Furn_Loft_Bed X[1.55..3.25], Z[-2.92..-0.88].
    """
    bm = bmesh.new()
    mats = [
        pal["oak_oiled"],      # 0 - tapered oiled-oak platform frame & headboard slats
        pal["steel_black"],    # 1 - recessed under-frame support rail
        pal["linen_oatmeal"],  # 2 - channel-tufted bouclé headboard & main duvet
        pal["linen_ivory"],    # 3 - fitted sheet, folded duvet top cuff, sleeping pillows
        pal["pillow_cognac"],  # 4 - terracotta/cognac lumbar cushion
        pal["linen_sage"],     # 5 - sage Nordic lumbar cushion
        pal["throw_camel"],    # 6 - textured knit throw runner across foot
    ]

    cx = 2.40
    z_head = -2.91
    z_foot = -0.89
    bed_w = 1.66  # X: [1.57, 3.23] strictly inside [1.55, 3.25]
    bed_l = z_foot - z_head  # 2.02m strictly inside [-2.92, -0.88]
    cz = 0.5 * (z_head + z_foot)  # -1.90

    # 1. Floating Tapered Oiled-Oak Platform Frame (all 4 inset legs rest strictly on rug_top_y = 3.3005m!)
    leg_h = 0.145
    deck_y0 = rug_top_y + leg_h        # 3.4455
    deck_h = 0.088
    deck_y1 = deck_y0 + deck_h         # 3.5335
    for lx in (cx - 0.64, cx + 0.64):
        for lz in (-2.50, -1.08):
            p_bot = three_to_blender((lx, rug_top_y, lz))
            p_top = three_to_blender((lx * 0.98 + cx * 0.02, deck_y0 + 0.01, lz))
            _bm_add_spline_tube(bm, [p_bot, p_top], 0.018, 0.027, segments=8, flat_bottom=True, mat_idx=0)
    _bm_add_box(bm, (bed_w - 0.36, bed_l - 0.42, 0.036), center=tuple(three_to_blender((cx, deck_y0 - 0.010, cz))), mat_idx=1)
    _bm_add_box(
        bm, (bed_w, bed_l - 0.01, deck_h),
        center=tuple(three_to_blender((cx, deck_y0 + deck_h * 0.5, cz + 0.005))),
        bevel=0.008, segments=1, mat_idx=0,
    )

    # 2. Plush Channel-Tufted Oatmeal-Bouclé Headboard framed by Vertical Oiled-Oak Slats
    hb_y0 = deck_y0 + 0.04
    hb_y1 = 4.34
    hb_h = hb_y1 - hb_y0
    hb_yc = 0.5 * (hb_y0 + hb_y1)
    hb_z_back = -2.895
    _bm_add_box(bm, (bed_w, 0.042, hb_h), center=tuple(three_to_blender((cx, hb_yc, hb_z_back + 0.014))), bevel=0.005, segments=1, mat_idx=0)
    for wing_sign in (-1.0, 1.0):
        for si in range(5):
            sx = cx + wing_sign * (0.615 + si * 0.046)
            _bm_add_chamfered_slat(
                bm, 0.028, 0.022, hb_h - 0.04,
                center=tuple(three_to_blender((sx, hb_yc, -2.846))),
                chamfer=0.0025, front_sign_y=-1.0, mat_idx=0,
            )
    n_channels = 7
    chan_span = 1.12
    chan_w = chan_span / n_channels
    for ci in range(n_channels):
        ch_x = (cx - chan_span * 0.5) + (ci + 0.5) * chan_w
        _bm_add_box(
            bm, (chan_w - 0.005, 0.088, hb_h - 0.07),
            center=tuple(three_to_blender((ch_x, hb_yc + 0.01, -2.838))),
            bevel=0.026, segments=1, mat_idx=2,
        )

    # 3. Plump Rounded Mattress (`X: 1.62..3.18`, `Z: -2.79..-0.94`, `Y: 3.5335..3.745`)
    mat_w = 1.56
    mat_z0, mat_z1 = -2.79, -0.94
    mat_l = mat_z1 - mat_z0
    mat_h = 0.212
    mat_top_y = deck_y1 + mat_h
    _bm_add_box(
        bm, (mat_w, mat_l, mat_h),
        center=tuple(three_to_blender((cx, deck_y1 + mat_h * 0.5, 0.5 * (mat_z0 + mat_z1)))),
        bevel=0.036, segments=2, mat_idx=3,
    )

    # 4. Sculpted Folded & Draped Linen Duvet Quilt with Organic Sinusoidal Cloth Folds
    nx_d, nz_d = 12, 9
    duv_top: list[list[Vector]] = []
    duv_bot: list[list[Vector]] = []
    duv_z0, duv_z1 = -2.22, -0.92
    duv_half_x = 0.805  # stays cleanly inside [1.59, 3.21] (bed width [1.57, 3.23])

    def _duvet_surface(u: float, v: float) -> tuple[float, float, float, Vector]:
        """Map (u in [-1,1] across X, v in [0,1] head-to-foot) to Three.js (x,y,z) + outward normal."""
        abs_u = abs(u)
        # Side skirt drape past mattress edge (|u| > 0.78)
        if abs_u <= 0.78:
            t_x = u / 0.78
            wx = cx + t_x * (mat_w * 0.5)
            side_drop = 0.0
            nx_n, ny_n = 0.0, 1.0
        else:
            s_drape = (abs_u - 0.78) / 0.22  # 0 at mattress corner -> 1 at hanging hem
            ang = s_drape * (math.pi * 0.48)
            wx = cx + math.copysign(mat_w * 0.5 + math.sin(ang) * 0.042, u)
            side_drop = (1.0 - math.cos(ang)) * 0.06 + max(0.0, s_drape - 0.35) * 0.21
            nx_n = math.copysign(math.sin(ang), u)
            ny_n = math.cos(ang)

        # Foot drape past mattress end (v > 0.84)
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

        # Organic multi-harmonic sinusoidal quilt puffiness & cloth wrinkles
        puff = 0.042 * (1.0 - 0.45 * (abs_u ** 2)) * (0.85 + 0.15 * math.sin(v * math.pi))
        fold = (
            0.012 * math.sin(u * 4.8 + v * 5.2 + 0.4)
            + 0.008 * math.cos(u * 7.5 - v * 3.8 + 1.1)
            + 0.005 * math.sin(v * 9.5 + u * 2.2)
        ) * (1.0 - 0.35 * (abs_u ** 4))
        wy = mat_top_y + 0.008 + puff + fold - max(side_drop, foot_drop)
        # Keep bottom hem safely above oak platform bottom
        wy = max(wy, deck_y0 + 0.035)
        nvec = Vector((nx_n, ny_n, nz_n)).normalized()
        return wx, wy, wz, nvec

    for j in range(nz_d + 1):
        v = j / nz_d
        t_row: list[Vector] = []
        b_row: list[Vector] = []
        for i in range(nx_d + 1):
            u = -1.0 + 2.0 * (i / nx_d)
            wx, wy, wz, nvec = _duvet_surface(u, v)
            # Softly tapered puffy duvet edge thickness
            edge_k = 0.55 if (i in (0, nx_d) or j in (0, nz_d)) else 1.0
            th = 0.022 * edge_k
            t_row.append(three_to_blender((wx + nvec.x * th, wy + nvec.y * th, wz + nvec.z * th)))
            b_row.append(three_to_blender((wx, wy, wz)))
        duv_top.append(t_row)
        duv_bot.append(b_row)
    _bm_add_thick_grid(bm, duv_top, duv_bot, mat_idx=2)

    # 5. Turned-Down Contrast Ivory Duvet Top Cuff Lapel resting cleanly ABOVE duvet (v in [0.0..0.24])
    cuff_top: list[list[Vector]] = []
    cuff_bot: list[list[Vector]] = []
    for j in range(4):
        v = (j / 3.0) * 0.22
        t_row = []
        b_row = []
        for i in range(nx_d + 1):
            u = -1.0 + 2.0 * (i / nx_d)
            wx, wy, wz, nvec = _duvet_surface(u, v)
            cuff_lift = 0.026 + 0.008 * math.sin(u * 5.0 + 0.7) * (j / 3.0)
            th_c = 0.015 * (0.6 if (i in (0, nx_d) or j in (0, 3)) else 1.0)
            t_row.append(three_to_blender((wx + nvec.x * (cuff_lift + th_c), wy + nvec.y * (cuff_lift + th_c), wz + nvec.z * (cuff_lift + th_c))))
            b_row.append(three_to_blender((wx + nvec.x * cuff_lift, wy + nvec.y * cuff_lift, wz + nvec.z * cuff_lift)))
        cuff_top.append(t_row)
        cuff_bot.append(b_row)
    _bm_add_thick_grid(bm, cuff_top, cuff_bot, mat_idx=3)

    # 6. Textured Camel Knit Throw Runner draped cleanly across the foot of the bed (v in [0.56..0.85])
    thr_top: list[list[Vector]] = []
    thr_bot: list[list[Vector]] = []
    for j in range(5):
        v = 0.56 + (j / 4.0) * 0.29
        t_row = []
        b_row = []
        for i in range(nx_d + 1):
            u = -1.0 + 2.0 * (i / nx_d)
            wx, wy, wz, nvec = _duvet_surface(u, v)
            off = 0.026 + 0.004 * math.sin(u * 6.5 + v * 4.0)
            th_t = 0.014 * (0.55 if (i in (0, nx_d) or j in (0, 4)) else 1.0)
            t_row.append(three_to_blender((wx + nvec.x * (off + th_t), wy + nvec.y * (off + th_t), wz + nvec.z * (off + th_t))))
            b_row.append(three_to_blender((wx + nvec.x * off, wy + nvec.y * off, wz + nvec.z * off)))
        thr_top.append(t_row)
        thr_bot.append(b_row)
    _bm_add_thick_grid(
        bm, thr_top, thr_bot, mat_idx=6,
        cell_mat_fn=lambda jj, _ii: 3 if jj in (1, 3) else 6,
    )

    # 7. 4 Pinched Plump Pillows (2 ivory sleeping pillows + 2 terracotta/sage lumbar cushions)
    pillow_specs = [
        (0.64, 0.38, 0.145, (cx - 0.37, mat_top_y + 0.165, -2.64), (-22.0, 2.0, -4.0), 3, 0.075),
        (0.64, 0.38, 0.145, (cx + 0.37, mat_top_y + 0.165, -2.64), (-22.0, -2.0, 5.0), 3, 0.075),
        (0.48, 0.28, 0.120, (cx - 0.27, mat_top_y + 0.130, -2.44), (-26.0, 3.0, 7.0), 4, 0.065),
        (0.46, 0.27, 0.115, (cx + 0.28, mat_top_y + 0.125, -2.43), (-25.0, -3.0, -8.0), 5, 0.060),
    ]
    for pw, ph, pt, pos3, rdeg, mi, chop in pillow_specs:
        _bm_add_pinched_pillow(bm, pw, ph, pt, pos3, rdeg, mi, grid_n=7, chop_depth=chop)

    return _bmesh_to_object(bm, "Loft_King_Bed", mats, parent, smooth=True)


def _build_loft_nightstand(
    name: str,
    cx: float,
    cz: float,
    width_x: float,
    depth_z: float,
    loft_y: float,
    top_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Tapered fluted walnut nightstand (`min_y = 3.28`, `top_y = 3.78`) with brushed-brass
    leg ferrules, open lower book shelf, fluted upper drawer front, and brass bar pull.
    """
    bm = bmesh.new()
    mats = [pal["walnut"], pal["walnut_deep"], pal["brass"], pal["book_cream"], pal["book_charcoal"]]
    h = top_y - loft_y  # 0.50m
    leg_h = 0.165
    ferrule_h = 0.022
    cab_h = h - leg_h   # 0.335m
    cab_y0 = loft_y + leg_h

    # 4 gently splayed tapered walnut legs tipped with brushed-brass ferrules strictly at loft_y = 3.280m
    for sx in (-1.0, 1.0):
        for sz in (-1.0, 1.0):
            x_top = cx + sx * (width_x * 0.40)
            z_top = cz + sz * (depth_z * 0.38)
            x_bot = cx + sx * (width_x * 0.44)
            z_bot = cz + sz * (depth_z * 0.42)
            p_f0 = three_to_blender((x_bot, loft_y, z_bot))
            p_f1 = three_to_blender((x_bot + (x_top - x_bot) * 0.14, loft_y + ferrule_h, z_bot + (z_top - z_bot) * 0.14))
            p_top = three_to_blender((x_top, cab_y0 + 0.01, z_top))
            _bm_add_spline_tube(bm, [p_f0, p_f1], 0.011, 0.0125, segments=6, flat_bottom=True, mat_idx=2)
            _bm_add_spline_tube(bm, [p_f1, p_top], 0.0125, 0.0175, segments=6, mat_idx=0)

    # Carcass: bottom deck, top slab (exact top_y = 3.780m), left/right walls, rear panel, mid divider
    pt = 0.022
    _bm_add_box(bm, (width_x, depth_z, pt), center=tuple(three_to_blender((cx, top_y - pt * 0.5, cz))), bevel=0.0025, segments=1, mat_idx=0)
    _bm_add_box(bm, (width_x - 0.01, depth_z - 0.01, pt), center=tuple(three_to_blender((cx, cab_y0 + pt * 0.5, cz))), mat_idx=0)
    for sx in (-1.0, 1.0):
        _bm_add_box(
            bm, (pt, depth_z - 0.01, cab_h - 2.0 * pt),
            center=tuple(three_to_blender((cx + sx * (width_x * 0.5 - pt * 0.5 - 0.004), cab_y0 + cab_h * 0.5, cz))),
            mat_idx=0,
        )
    _bm_add_box(
        bm, (width_x - 2.0 * pt, 0.016, cab_h - 2.0 * pt),
        center=tuple(three_to_blender((cx, cab_y0 + cab_h * 0.5, cz - depth_z * 0.5 + 0.014))),
        mat_idx=1,
    )

    mid_y = cab_y0 + cab_h * 0.44
    dr_h = (top_y - pt) - mid_y - 0.008
    dr_yc = mid_y + 0.004 + dr_h * 0.5
    dr_w = width_x - 2.0 * pt - 0.012
    _bm_add_box(
        bm, (dr_w, depth_z - 0.036, dr_h),
        center=tuple(three_to_blender((cx, dr_yc, cz + 0.004))),
        mat_idx=1,
    )
    z_front = cz + depth_z * 0.5 - 0.008
    n_flutes = 10
    for fi in range(n_flutes):
        fx = cx - (dr_w * 0.45) + (fi / (n_flutes - 1)) * (dr_w * 0.90)
        _bm_add_box(bm, (0.012, 0.007, dr_h - 0.012), center=tuple(three_to_blender((fx, dr_yc, z_front + 0.002))), mat_idx=0)
    _bm_add_box(bm, (0.11, 0.012, 0.009), center=tuple(three_to_blender((cx, dr_yc, z_front + 0.012))), mat_idx=2)

    _bm_add_box(
        bm, (width_x * 0.56, depth_z * 0.58, 0.022),
        center=tuple(three_to_blender((cx - 0.02, cab_y0 + pt + 0.011, cz + 0.02))),
        rot=(0.0, 0.0, math.radians(4.0)),
        mat_idx=3,
    )
    _bm_add_box(
        bm, (width_x * 0.48, depth_z * 0.50, 0.018),
        center=tuple(three_to_blender((cx - 0.01, cab_y0 + pt + 0.031, cz + 0.02))),
        rot=(0.0, 0.0, math.radians(-5.0)),
        mat_idx=4,
    )

    return _bmesh_to_object(bm, name, mats, parent, smooth=False)


def _build_prop_bedside_lamp(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Sculpted Frosted-Alabaster Mushroom Globe Lamp (`Prop_Bedside_Lamp`, `min_y = 3.78`,
    EXACT pivot [3.68, 3.98, -2.66]) on honed stone plinth & brushed-brass collar with
    revolved luminous opal dome `Emissive_Bedside_Globe`.
    """
    pivot = _get_prop_pivot(layout, "Prop_Bedside_Lamp", (3.68, 3.98, -2.66))
    stand_top_y = 3.78
    z_top = stand_top_y - pivot[1]  # -0.200m

    root = _create_empty("Prop_Bedside_Lamp", pivot, groups["Cabin_Static"])

    bm = bmesh.new()
    mats = [pal["travertine"], pal["brass"]]
    base_prof = [(0.070, 0.000), (0.072, 0.012), (0.066, 0.024), (0.056, 0.028)]
    _bm_add_lathe(bm, base_prof, center=(0.0, 0.0, z_top), segments=18, mat_idx=0)
    _bm_add_cylinder(bm, 0.0085, 0.008, 0.010, center=(0.0, -0.050, z_top + 0.026), segments=10, mat_idx=1)
    stem_prof = [(0.044, 0.026), (0.026, 0.064), (0.028, 0.096), (0.052, 0.114), (0.062, 0.124)]
    _bm_add_lathe(bm, stem_prof, center=(0.0, 0.0, z_top), segments=18, mat_idx=1)
    _bm_add_cylinder(bm, 0.014, 0.009, 0.010, center=(0.0, 0.0, +0.088), segments=12, mat_idx=1)
    _bmesh_to_object(bm, "Bedside_Lamp_Base", mats, root, smooth=True)

    # Frosted-alabaster mushroom globe shade (`Emissive_Bedside_Globe`, centered around pivot 0,0,0)
    bm_g = bmesh.new()
    globe_prof = [
        (0.058, -0.078),
        (0.082, -0.058),
        (0.106, -0.028),
        (0.114, +0.006),
        (0.104, +0.040),
        (0.076, +0.068),
        (0.038, +0.084),
        (0.012, +0.088),
    ]
    _bm_add_lathe(bm_g, globe_prof, center=(0.0, 0.0, 0.0), segments=20, cap_bottom=True, cap_top=True, mat_idx=0)
    _bmesh_to_object(bm_g, "Emissive_Bedside_Globe", [pal["emissive_globe"]], root, smooth=True)
    emissives.append("Emissive_Bedside_Globe")

    return root


def _build_prop_pill_box(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Refined Architectural Smart Pill Organizer (`Prop_Pill_Box`, `min_y = 3.78`,
    EXACT pivot [1.26, 3.84, -2.76]) with hinged smoked-acrylic lid `Prop_Pill_Box_Lid`
    at local (0, 0, 0) and glowing cyan indicator strip `Emissive_Pill_LED`.
    """
    pivot = _get_prop_pivot(layout, "Prop_Pill_Box", (1.26, 3.84, -2.76))
    stand_top_y = 3.78
    z_top = stand_top_y - pivot[1]  # -0.060m

    root = _create_empty("Prop_Pill_Box", pivot, groups["Cabin_Static"])

    box_w = 0.220
    box_d = 0.128
    base_h = 0.054
    cy = -box_d * 0.5

    bm = bmesh.new()
    mats = [pal["steel_black"], pal["aluminum_anodized"], pal["brass"], pal["pill_mint"], pal["pill_cream"]]

    _bm_add_box(bm, (box_w - 0.012, box_d - 0.012, 0.004), center=(0.0, cy, z_top + 0.002), mat_idx=2)
    wall_t = 0.008
    floor_h = 0.014
    _bm_add_box(bm, (box_w, box_d, floor_h), center=(0.0, cy, z_top + 0.004 + floor_h * 0.5), bevel=0.002, segments=1, mat_idx=0)
    wall_h = base_h - floor_h - 0.004
    wall_z = z_top + 0.004 + floor_h + wall_h * 0.5
    _bm_add_box(bm, (box_w, wall_t, wall_h), center=(0.0, -wall_t * 0.5, wall_z), mat_idx=0)
    _bm_add_box(bm, (box_w, wall_t, wall_h), center=(0.0, -box_d + wall_t * 0.5, wall_z), mat_idx=0)
    _bm_add_box(bm, (wall_t, box_d, wall_h), center=(-box_w * 0.5 + wall_t * 0.5, cy, wall_z), mat_idx=0)
    _bm_add_box(bm, (wall_t, box_d, wall_h), center=(+box_w * 0.5 - wall_t * 0.5, cy, wall_z), mat_idx=0)

    inner_w = box_w - 2.0 * wall_t
    slot_w = inner_w / 7.0
    for i in range(1, 7):
        dx = -inner_w * 0.5 + i * slot_w
        _bm_add_box(bm, (0.0032, box_d - 2.0 * wall_t, wall_h - 0.004), center=(dx, cy, wall_z - 0.002), mat_idx=1)

    for day_idx in (0, 1, 2, 4, 6):
        dx = -inner_w * 0.5 + (day_idx + 0.5) * slot_w
        c_rot = (math.radians(90), 0.0, math.radians(16 * (day_idx % 3 - 1)))
        _bm_add_cylinder(
            bm, 0.0062, 0.0062, 0.017,
            center=(dx, cy, z_top + 0.018 + 0.007),
            rot=c_rot,
            segments=8, mat_idx=3 if day_idx % 2 == 0 else 4,
        )

    _bm_add_cylinder(bm, 0.0055, 0.0055, 0.16, center=(0.0, 0.0, -0.002), rot=(0.0, math.radians(90), 0.0), segments=10, mat_idx=2)
    _bmesh_to_object(bm, "Pill_Box_Base", mats, root, smooth=False)

    bm_lid = bmesh.new()
    lid_mats = [pal["smoked_lid"], pal["brass"]]
    _bm_add_box(bm_lid, (box_w, box_d, 0.012), center=(0.0, cy, 0.0), bevel=0.003, segments=1, mat_idx=0)
    _bm_add_box(bm_lid, (0.056, 0.008, 0.004), center=(0.0, -box_d - 0.002, 0.0), mat_idx=1)
    for day_idx in range(7):
        dx = -inner_w * 0.5 + (day_idx + 0.5) * slot_w
        _bm_add_cylinder(bm_lid, 0.004, 0.004, 0.002, center=(dx, cy, 0.0065), segments=8, mat_idx=1)
    _bmesh_to_object(bm_lid, "Prop_Pill_Box_Lid", lid_mats, root, smooth=False)

    bm_led = bmesh.new()
    _bm_add_box(bm_led, (0.155, 0.005, 0.0045), center=(0.0, -box_d - 0.001, z_top + base_h * 0.55), mat_idx=0)
    _bmesh_to_object(bm_led, "Emissive_Pill_LED", [pal["emissive_cyan_led"]], root, smooth=False)
    emissives.append("Emissive_Pill_LED")

    return root


def _build_loft_nightstand_east_decor(
    ns_top_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Open hardcover book with curved arched page spread, tiny brushed-brass spectacles,
    and handmade stoneware tea mug resting flush on Loft_Nightstand_East (`min_y = 3.78`,
    strictly clear of Prop_Bedside_Lamp at [3.68, 3.98, -2.66]).
    """
    bm = bmesh.new()
    mats = [
        pal["book_charcoal"],   # 0 - hardcover boards
        pal["book_pages"],      # 1 - curved arched open pages
        pal["book_terracotta"], # 2 - silk bookmark ribbon
        pal["brass"],           # 3 - spectacles & mug coaster
        pal["porcelain_white"], # 4 - stoneware tea mug
        pal["espresso_crema"],  # 5 - warm tea pool
    ]

    # 1. Open hardcover book with true curved arched page spread at West-rear (3.555, 3.78, -2.825)
    bx, bz = 3.555, -2.825
    yaw = math.radians(12.0)
    rot_z = Euler((0.0, 0.0, yaw), "XYZ").to_matrix()
    b_origin = three_to_blender((bx, ns_top_y, bz))

    def b_pt(lx: float, ly: float, lz: float) -> Vector:
        return b_origin + rot_z @ Vector((lx, ly, lz))

    # Flat hardcover boards & spine flush on nightstand top (z = 0.000)
    _bm_add_box(bm, (0.088, 0.130, 0.004), center=tuple(b_pt(-0.047, 0.0, 0.002)), rot=(0.0, 0.0, yaw), mat_idx=0)
    _bm_add_box(bm, (0.088, 0.130, 0.004), center=tuple(b_pt(+0.047, 0.0, 0.002)), rot=(0.0, 0.0, yaw), mat_idx=0)
    _bm_add_box(bm, (0.016, 0.130, 0.005), center=tuple(b_pt(0.0, 0.0, 0.0025)), rot=(0.0, 0.0, yaw), mat_idx=0)

    # Sculpted curved arched left & right open page spreads (true parabolic arch from gutter!)
    for side in (-1.0, 1.0):
        nu_p, nv_p = 5, 2
        pt_top: list[list[Vector]] = []
        pt_bot: list[list[Vector]] = []
        for j in range(nv_p + 1):
            ly = -0.060 + 0.120 * (j / nv_p)
            t_r: list[Vector] = []
            b_r: list[Vector] = []
            for i in range(nu_p + 1):
                t = i / nu_p
                lx = side * (0.004 + t * 0.080)
                arch_z = 0.013 * math.sin(t * math.pi * 0.88) + 0.006 * (1.0 - t * 0.25)
                base_z = 0.0045
                t_r.append(b_pt(lx, ly, base_z + arch_z))
                b_r.append(b_pt(lx, ly, base_z))
            pt_top.append(t_r)
            pt_bot.append(b_r)
        _bm_add_thick_grid(bm, pt_top, pt_bot, mat_idx=1)

    rib_pts = [b_pt(0.0, 0.052, 0.010), b_pt(0.002, 0.0, 0.011), b_pt(0.006, -0.064, 0.009), b_pt(0.012, -0.082, 0.003)]
    _bm_add_spline_tube(bm, rib_pts, 0.0035, 0.0030, segments=5, mat_idx=2)

    sp_c = b_pt(+0.016, -0.024, 0.022)
    sp_yaw = yaw + math.radians(-26.0)
    sp_rot = Euler((0.0, 0.0, sp_yaw), "XYZ").to_matrix()

    def g_pt(gx: float, gy: float, gz: float) -> Vector:
        return sp_c + sp_rot @ Vector((gx, gy, gz))

    for side in (-1.0, 1.0):
        _bm_add_hollow_ring(
            bm, 0.0145, 0.0168, 0.0025,
            center=tuple(g_pt(side * 0.021, 0.0, 0.0)),
            rot=(0.0, 0.0, sp_yaw),
            segments=12, mat_idx=3,
        )
        _bm_add_tube(bm, g_pt(side * 0.037, 0.0, 0.0), g_pt(side * 0.032, 0.068, -0.003), 0.0014, segments=5, mat_idx=3)
    _bm_add_tube(bm, g_pt(-0.005, 0.002, 0.0), g_pt(+0.005, 0.002, 0.0), 0.0014, segments=5, mat_idx=3)

    mx, mz = 3.855, -2.74
    _bm_add_cylinder(bm, 0.040, 0.040, 0.004, center=tuple(three_to_blender((mx, ns_top_y + 0.002, mz))), segments=14, mat_idx=3)
    m_base = three_to_blender((mx, ns_top_y + 0.004, mz))
    tea_prof = [(0.025, 0.0), (0.031, 0.018), (0.033, 0.055), (0.031, 0.074), (0.026, 0.074), (0.026, 0.062)]
    _bm_add_lathe(bm, tea_prof, center=tuple(m_base), segments=14, cap_bottom=True, cap_top=False, mat_idx=4)
    _bm_add_cylinder(bm, 0.0265, 0.0265, 0.003, center=(m_base.x, m_base.y, m_base.z + 0.062), segments=12, mat_idx=5)
    th_pts = [
        Vector((m_base.x + 0.030, m_base.y, m_base.z + 0.020)),
        Vector((m_base.x + 0.047, m_base.y, m_base.z + 0.036)),
        Vector((m_base.x + 0.046, m_base.y, m_base.z + 0.054)),
        Vector((m_base.x + 0.029, m_base.y, m_base.z + 0.060)),
    ]
    _bm_add_spline_tube(bm, th_pts, 0.0038, 0.0038, segments=6, mat_idx=4)

    return _bmesh_to_object(bm, "Loft_Nightstand_East_Decor", mats, parent, smooth=True)


def _build_loft_ledge_console_and_props(
    loft_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, bpy.types.Object, bpy.types.Object]:
    """Sculpted Oiled-Walnut Loft Ledge Credenza (`Loft_Ledge_Console`, `min_y = 3.28`),
    sleek open CNC Aluminum Laptop (`Loft_Console_Laptop`), and curated Art Monographs
    (`Loft_Console_Books`). Strictly inside X[-1.13..-0.79], Z[-1.52..0.24], clear of
    Wall_Loft_West_Terrace (X=-1.16) and Balustrade_Stairwell_West (X=-0.72).
    """
    top_y = 3.90
    cx, cz = -0.96, -0.64
    w_x, l_z = 0.34, 1.72
    h = top_y - loft_y  # 0.62m

    # --- 1. Loft_Ledge_Console ---
    bm = bmesh.new()
    mats = [pal["walnut"], pal["walnut_deep"], pal["steel_black"], pal["brass"], pal["terracotta_ribbed"], pal["ceramic_dark"]]

    leg_h = 0.175
    for dz in (-l_z * 0.44, 0.0, +l_z * 0.44):
        for dx in (-w_x * 0.40, +w_x * 0.40):
            _bm_add_box(bm, (0.022, 0.022, leg_h), center=tuple(three_to_blender((cx + dx, loft_y + leg_h * 0.5, cz + dz))), mat_idx=2)
        _bm_add_box(bm, (w_x * 0.80, 0.020, 0.018), center=tuple(three_to_blender((cx, loft_y + 0.06, cz + dz))), mat_idx=2)
    _bm_add_box(bm, (w_x * 0.82, l_z * 0.88, 0.020), center=tuple(three_to_blender((cx, loft_y + leg_h, cz))), mat_idx=2)

    cab_h = h - leg_h
    cab_y = loft_y + leg_h + cab_h * 0.5
    _bm_add_box(bm, (w_x, l_z, cab_h), center=tuple(three_to_blender((cx, cab_y, cz))), bevel=0.004, segments=1, mat_idx=0)
    door_x = cx + w_x * 0.5 + 0.002
    for bay_z in (-0.54, 0.0, +0.54):
        for fi in range(6):
            fz = cz + bay_z - 0.19 + (fi / 5.0) * 0.38
            _bm_add_box(bm, (0.007, 0.022, cab_h - 0.055), center=tuple(three_to_blender((door_x, cab_y, fz))), mat_idx=1)
        _bm_add_box(bm, (0.012, 0.010, 0.14), center=tuple(three_to_blender((door_x + 0.006, top_y - 0.12, cz + bay_z + 0.21))), mat_idx=3)

    vase_prof = [(0.044, 0.0), (0.066, 0.065), (0.060, 0.115), (0.063, 0.155), (0.036, 0.210), (0.042, 0.245)]
    _bm_add_lathe(bm, vase_prof, center=tuple(three_to_blender((cx, top_y, cz + 0.56))), segments=14, mat_idx=4)
    _bm_add_lathe(bm, [(0.040, 0.0), (0.066, 0.022), (0.064, 0.034), (0.056, 0.034), (0.048, 0.012)], center=tuple(three_to_blender((cx, top_y, cz + 0.36))), segments=12, cap_bottom=True, cap_top=False, mat_idx=5)

    console_obj = _bmesh_to_object(bm, "Loft_Ledge_Console", mats, parent, smooth=True)

    # --- 2. Loft_Console_Laptop ---
    bm_lap = bmesh.new()
    lap_mats = [pal["chrome_steel"], pal["aluminum_anodized"], pal["steel_black"], pal["smoked_lid"]]
    lw_y, ld_x, base_t = 0.30, 0.205, 0.0095
    for fx in (-ld_x * 0.40, +ld_x * 0.40):
        for fy in (-lw_y * 0.42, +lw_y * 0.42):
            _bm_add_cylinder(bm_lap, 0.007, 0.007, 0.002, center=(fx, fy, 0.001), segments=6, mat_idx=2)
    _bm_add_box(bm_lap, (ld_x, lw_y, base_t), center=(0.0, 0.0, 0.002 + base_t * 0.5), bevel=0.002, segments=1, mat_idx=0)
    _bm_add_box(bm_lap, (0.096, 0.258, 0.002), center=(-0.022, 0.0, 0.002 + base_t + 0.0005), mat_idx=2)
    _bm_add_box(bm_lap, (0.064, 0.112, 0.0015), center=(+0.062, 0.0, 0.002 + base_t + 0.0004), mat_idx=1)
    hinge_x = -ld_x * 0.48
    hinge_z = 0.002 + base_t + 0.003
    _bm_add_cylinder(bm_lap, 0.0055, 0.0055, lw_y * 0.72, center=(hinge_x, 0.0, hinge_z), rot=(math.radians(90), 0.0, 0.0), segments=8, mat_idx=2)
    lid_h = 0.195
    lid_tilt = math.radians(-16.0)
    lid_dir = Euler((0.0, lid_tilt, 0.0), "XYZ").to_matrix() @ Vector((0.0, 0.0, lid_h * 0.5))
    lid_c = Vector((hinge_x, 0.0, hinge_z)) + lid_dir
    _bm_add_box(bm_lap, (0.005, lw_y, lid_h), center=tuple(lid_c), rot=(0.0, lid_tilt, 0.0), mat_idx=0)
    scr_n = Euler((0.0, lid_tilt, 0.0), "XYZ").to_matrix() @ Vector((0.003, 0.0, 0.004))
    _bm_add_box(bm_lap, (0.0015, lw_y - 0.014, lid_h - 0.018), center=tuple(lid_c + scr_n), rot=(0.0, lid_tilt, 0.0), mat_idx=3)

    lap_obj = _bmesh_to_object(
        bm_lap,
        "Loft_Console_Laptop",
        lap_mats,
        parent,
        location=three_to_blender((cx, top_y, -0.78)),
        rotation=(0.0, 0.0, math.radians(-12.0)),
        smooth=False,
    )

    # --- 3. Loft_Console_Books: Art Monographs Stack + Brass Arch Sculptural Object ---
    bm_bk = bmesh.new()
    bk_mats = [pal["book_charcoal"], pal["book_cream"], pal["book_terracotta"], pal["book_pages"], pal["brass"]]
    bk_specs = [
        (0.22, 0.27, 0.032, 0.0, 0),
        (0.19, 0.24, 0.026, 7.0, 1),
        (0.16, 0.20, 0.022, -5.0, 2),
    ]
    cur_y = top_y
    for bw, bd, bh, deg, mi in bk_specs:
        _bm_add_tapered_book(
            bm_bk, bw, bd, bh,
            center_bl=tuple(three_to_blender((cx, cur_y + bh * 0.5, -1.24))),
            rot=(0.0, 0.0, math.radians(deg)),
            cover_mat=mi, pages_mat=3,
        )
        cur_y += bh
    # Minimalist brushed-brass sculptural arch resting atop monographs
    arch_pts = [
        three_to_blender((cx, cur_y, -1.28)),
        three_to_blender((cx, cur_y + 0.065, -1.275)),
        three_to_blender((cx, cur_y + 0.095, -1.24)),
        three_to_blender((cx, cur_y + 0.065, -1.205)),
        three_to_blender((cx, cur_y, -1.20)),
    ]
    _bm_add_spline_tube(bm_bk, arch_pts, 0.008, 0.008, segments=10, mat_idx=4)
    books_obj = _bmesh_to_object(bm_bk, "Loft_Console_Books", bk_mats, parent, smooth=True)

    return console_obj, lap_obj, books_obj


def _build_loft_sheer_curtains(
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Gracefully pleated soft-drape sheer linen curtains (`Loft_Sheer_Curtains`) flanking
    Win_Loft_South_Panoramic, STRICTLY inside Z=[0.168..0.230] (clear of Prop_Loft_Blinds
    Z<=0.152 and window mullions Z>=0.235).
    """
    bm = bmesh.new()
    mats = [pal["curtain_sheer"], pal["steel_black"], pal["brass"]]

    z_center = 0.200  # Strictly centered in [0.168..0.230] -> with max +/-0.020m pleats stays in [0.178..0.222]!
    y_bot = 3.350
    y_top = 5.870

    _bm_add_box(bm, (3.48, 0.014, 0.014), center=tuple(three_to_blender((2.40, 5.884, z_center))), mat_idx=1)
    for ex in (0.66, 4.14):
        _bm_add_box(bm, (0.010, 0.016, 0.016), center=tuple(three_to_blender((ex, 5.884, z_center))), mat_idx=2)

    nx, ny = 13, 6
    thick = 0.0030
    for panel_idx, (x0, x1) in enumerate(((0.66, 1.04), (3.76, 4.14))):
        for gi in range(5):
            gx = x0 + 0.03 + (gi / 4.0) * (x1 - x0 - 0.06)
            _bm_add_cylinder(bm, 0.005, 0.005, 0.010, center=tuple(three_to_blender((gx, y_top + 0.005, z_center))), segments=6, mat_idx=2)

        f_pts: list[list[Vector]] = []
        b_pts: list[list[Vector]] = []
        phase = 0.0 if panel_idx == 0 else math.pi * 0.5
        for j in range(ny + 1):
            vf = j / ny  # 0 bottom hem -> 1 top pinch-pleat header
            wy = y_bot + vf * (y_top - y_bot)
            # Tighter crisp pinch pleats near top rail, softer fuller organic wave toward bottom hem
            pleat_amp = 0.0155 * (0.76 + 0.30 * (1.0 - vf))
            f_row: list[Vector] = []
            b_row: list[Vector] = []
            for i in range(nx + 1):
                uf = i / nx
                inward_edge = uf if panel_idx == 0 else (1.0 - uf)
                hem_flare = (1.0 - vf) * (1.0 - vf) * 0.018 * inward_edge * (1.0 if panel_idx == 0 else -1.0)
                wx = x0 + uf * (x1 - x0) + hem_flare
                primary_pleat = math.sin(uf * 5.0 * math.pi * 2.0 + phase + 0.25 * math.sin(vf * math.pi))
                secondary_billow = 0.22 * (1.0 - vf) * math.sin(uf * 2.0 * math.pi + vf * 2.2)
                wz = z_center + max(-0.022, min(0.022, pleat_amp * (primary_pleat + secondary_billow)))
                f_row.append(three_to_blender((wx, wy, wz - thick * 0.5)))
                b_row.append(three_to_blender((wx, wy, wz + thick * 0.5)))
            f_pts.append(f_row)
            b_pts.append(b_row)
        _bm_add_thick_grid(bm, f_pts, b_pts, mat_idx=0)

    return _bmesh_to_object(bm, "Loft_Sheer_Curtains", mats, parent, smooth=True)


# ---------------------------------------------------------------------------
# SECTION C: WELLNESS CORNER CRAFT
# ---------------------------------------------------------------------------


def _build_prop_wellness_mirror(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Reflective Backlit Architectural Mirror (`Prop_Wellness_Mirror`, EXACT pivot [3.10, 1.90, 0.538]):
    - CRITICAL v3 FIX: Genuine high-metallic `Mat_Mirror_Reflective` with 45 deg beveled glass
      perimeter facet so it gleams & reflects warm architectural light!
    - Frame strictly Z=[0.540, 0.564], inset mount Z=[0.526, 0.540],
      `Emissive_Wellness_Halo` strictly Z=[0.529, 0.537] (emission 8.0), glowing corner touch puck!
    """
    pivot = _get_prop_pivot(layout, "Prop_Wellness_Mirror", (3.10, 1.90, 0.538))
    root = _create_empty("Prop_Wellness_Mirror", pivot, groups["Cabin_Static"])

    mw, mh, md = 1.18, 1.38, 0.024
    # Three.js Z -> local Blender Y: y_bl = -(z_three - 0.538)
    frame_y_bl = -(0.552 - pivot[2])    # -0.014m -> Z=[0.540, 0.564]
    chassis_y_bl = -(0.533 - pivot[2])  # +0.005m -> Z=[0.526, 0.540]
    halo_y_bl = -(0.533 - pivot[2])     # +0.005m -> Z=[0.529, 0.537]

    # 1. Chamfered blackened-brass perimeter bezel + 45 deg beveled reflective mirror glass + touch puck bezel
    bm = bmesh.new()
    mats = [pal["steel_black"], pal["mirror_reflective"], pal["brass"]]

    # Inset rear architectural wall-mount chassis (Z=[0.526, 0.540])
    _bm_add_box(bm, (mw - 0.22, 0.014, mh - 0.22), center=(0.0, chassis_y_bl, 0.0), mat_idx=0)
    # Mirror backing structural plate recessed inside frame (Z=[0.540, 0.558])
    _bm_add_box(bm, (mw - 0.012, 0.018, mh - 0.012), center=(0.0, -(0.549 - pivot[2]), 0.0), mat_idx=0)

    # 4 chamfered blackened-brass outer perimeter bezel rails (Z=[0.540, 0.564])
    rail_w = 0.024
    _bm_add_box(bm, (mw, md, rail_w), center=(0.0, frame_y_bl, +mh * 0.5 - rail_w * 0.5), bevel=0.003, segments=1, mat_idx=0)
    _bm_add_box(bm, (mw, md, rail_w), center=(0.0, frame_y_bl, -mh * 0.5 + rail_w * 0.5), bevel=0.003, segments=1, mat_idx=0)
    _bm_add_box(bm, (rail_w, md, mh - 2.0 * rail_w), center=(-mw * 0.5 + rail_w * 0.5, frame_y_bl, 0.0), bevel=0.003, segments=1, mat_idx=0)
    _bm_add_box(bm, (rail_w, md, mh - 2.0 * rail_w), center=(+mw * 0.5 - rail_w * 0.5, frame_y_bl, 0.0), bevel=0.003, segments=1, mat_idx=0)

    # Delicate inner brushed-brass hairline step inlay framing mirror glass
    inlay_w = 0.005
    gw_out = mw - 2.0 * rail_w
    gh_out = mh - 2.0 * rail_w
    y_inlay = -(0.561 - pivot[2])
    _bm_add_box(bm, (gw_out, 0.006, inlay_w), center=(0.0, y_inlay, +gh_out * 0.5 - inlay_w * 0.5), mat_idx=2)
    _bm_add_box(bm, (gw_out, 0.006, inlay_w), center=(0.0, y_inlay, -gh_out * 0.5 + inlay_w * 0.5), mat_idx=2)
    _bm_add_box(bm, (inlay_w, 0.006, gh_out - 2.0 * inlay_w), center=(-gw_out * 0.5 + inlay_w * 0.5, y_inlay, 0.0), mat_idx=2)
    _bm_add_box(bm, (inlay_w, 0.006, gh_out - 2.0 * inlay_w), center=(+gw_out * 0.5 - inlay_w * 0.5, y_inlay, 0.0), mat_idx=2)

    # Reflective mirror glass with delicate 45 deg beveled perimeter facet (`Mat_Mirror_Reflective`, mat_idx=1)!
    # Outer glass perimeter at Z=0.558 (y_bl=-0.020), inner flat mirror plane proud at Z=0.564 (y_bl=-0.026)!
    g_hw = (gw_out - 2.0 * inlay_w) * 0.5
    g_hh = (gh_out - 2.0 * inlay_w) * 0.5
    bev_w = 0.022
    y_back_g = -(0.558 - pivot[2])   # -0.020m
    y_front_g = -(0.564 - pivot[2])  # -0.026m
    vo = [
        bm.verts.new((-g_hw, y_back_g, -g_hh)),
        bm.verts.new((+g_hw, y_back_g, -g_hh)),
        bm.verts.new((+g_hw, y_back_g, +g_hh)),
        bm.verts.new((-g_hw, y_back_g, +g_hh)),
    ]
    vi = [
        bm.verts.new((-(g_hw - bev_w), y_front_g, -(g_hh - bev_w))),
        bm.verts.new((+(g_hw - bev_w), y_front_g, -(g_hh - bev_w))),
        bm.verts.new((+(g_hw - bev_w), y_front_g, +(g_hh - bev_w))),
        bm.verts.new((-(g_hw - bev_w), y_front_g, +(g_hh - bev_w))),
    ]
    # Center mirror quad facing -Y_bl (+Z_three) + 4 sloped 45 deg bevel border facets
    f_center = bm.faces.new((vi[0], vi[1], vi[2], vi[3]))
    f_center.material_index = 1
    for k in range(4):
        kn = (k + 1) % 4
        fb = bm.faces.new((vo[k], vo[kn], vi[kn], vi[k]))
        fb.material_index = 1

    # Top & bottom brushed-brass mounting cleats
    for dx in (-0.42, 0.42):
        _bm_add_box(bm, (0.044, 0.014, 0.010), center=(dx, frame_y_bl, -mh * 0.5 - 0.005), mat_idx=2)
        _bm_add_box(bm, (0.044, 0.014, 0.010), center=(dx, frame_y_bl, +mh * 0.5 + 0.005), mat_idx=2)

    # Lower-right corner touch puck brushed-brass outer bezel ring proud on mirror front
    tx, tz = +0.47, -0.57
    puck_y_bl = y_front_g - 0.0022
    _bm_add_hollow_ring(
        bm, 0.016, 0.023, 0.0032,
        center=(tx, puck_y_bl, tz),
        rot=(math.radians(90), 0.0, 0.0),
        segments=24, mat_idx=2,
    )
    _bmesh_to_object(bm, "Wellness_Mirror_Frame", mats, root, smooth=False)

    # 2. Concealed perimeter backlit halo cleanly in Z=[0.529, 0.537] + recessed glowing corner touch puck
    bm_halo = bmesh.new()
    hw_out, hh_out = mw - 0.004, mh - 0.004
    strip_w = 0.028
    strip_d = 0.008  # exact Z=[0.529, 0.537]
    _bm_add_box(bm_halo, (hw_out, strip_d, strip_w), center=(0.0, halo_y_bl, +(hh_out - strip_w) * 0.5), mat_idx=0)
    _bm_add_box(bm_halo, (hw_out, strip_d, strip_w), center=(0.0, halo_y_bl, -(hh_out - strip_w) * 0.5), mat_idx=0)
    _bm_add_box(bm_halo, (strip_w, strip_d, hh_out - 2.0 * strip_w), center=(-(hw_out - strip_w) * 0.5, halo_y_bl, 0.0), mat_idx=0)
    _bm_add_box(bm_halo, (strip_w, strip_d, hh_out - 2.0 * strip_w), center=(+(hw_out - strip_w) * 0.5, halo_y_bl, 0.0), mat_idx=0)
    # Glowing recessed capacitive corner touch puck disc
    _bm_add_cylinder(
        bm_halo, 0.0145, 0.0145, 0.0025,
        center=(tx, puck_y_bl + 0.0003, tz),
        rot=(math.radians(90), 0.0, 0.0),
        segments=18, mat_idx=0,
    )
    _bmesh_to_object(bm_halo, "Emissive_Wellness_Halo", [pal["emissive_wellness_halo"]], root, smooth=True)
    emissives.append("Emissive_Wellness_Halo")

    return root


def _build_prop_dumbbells(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sculpted Cast-Iron Hex Dumbbells with Knurled Brushed-Steel Handles (3 graduated pairs)
    on a 2-tier oiled-oak & blackened-steel A-frame rack + sculpted matte-black cast-iron
    kettlebell (`Prop_Dumbbells`, `min_y = 0.28`, EXACT pivot [3.05, 0.72, 0.71]).
    Strictly inside Furn_Wellness_DumbbellRack X[2.55..3.55], Z[0.54..0.88].
    """
    pivot = _get_prop_pivot(layout, "Prop_Dumbbells", (3.05, 0.72, 0.71))
    floor_y = 0.28
    z_floor = floor_y - pivot[1]  # -0.440m

    root = _create_empty("Prop_Dumbbells", pivot, groups["Cabin_Static"])

    bm = bmesh.new()
    mats = [
        pal["steel_black"],    # 0 - blackened-steel A-frame uprights & kettlebell iron
        pal["oak_oiled"],      # 1 - oiled-oak angled shelf trays & inlays
        pal["steel_brushed"],  # 2 - knurled brushed-steel dumbbell handles & kettlebell horn
        pal["brass"],          # 3 - dumbbell weight collars & rack bolts
        pal["rubber_mat"],     # 4 - cast-iron rubberized hex bell heads & skids
    ]

    # 2-Tier Oiled-Oak & Blackened-Steel A-Frame Rack in local X: [-0.24, +0.46], Y: [-0.14, +0.14]
    rack_cx = 0.11
    rack_w = 0.68
    rack_h = 0.66  # top rail Y = 0.28 + 0.66 = 0.94m (< 1.10m)

    for side in (-1.0, 1.0):
        lx = rack_cx + side * (rack_w * 0.46)
        _bm_add_box(bm, (0.040, 0.26, 0.022), center=(lx, 0.0, z_floor + 0.011), mat_idx=0)
        _bm_add_spline_tube(
            bm,
            [Vector((lx, -0.105, z_floor + 0.020)), Vector((lx, -0.042, z_floor + rack_h))],
            0.015, 0.012, segments=6, mat_idx=0,
        )
        _bm_add_spline_tube(
            bm,
            [Vector((lx, +0.105, z_floor + 0.020)), Vector((lx, +0.042, z_floor + rack_h))],
            0.015, 0.012, segments=6, mat_idx=0,
        )
        _bm_add_box(bm, (0.042, 0.115, 0.022), center=(lx, 0.0, z_floor + rack_h + 0.006), mat_idx=1)

    tray_tilt = math.radians(8.0)
    tier_specs = [
        (0.24, [(-0.125, 0.056, 0.044, 0.118), (+0.010, 0.056, 0.044, 0.118), (+0.165, 0.049, 0.039, 0.114), (+0.290, 0.049, 0.039, 0.114)]),
        (0.54, [(+0.015, 0.042, 0.034, 0.110), (+0.205, 0.042, 0.034, 0.110)]),
    ]

    for tz_off, bells in tier_specs:
        tz = z_floor + tz_off
        _bm_add_box(bm, (rack_w - 0.02, 0.165, 0.022), center=(rack_cx, 0.0, tz), rot=(tray_tilt, 0.0, 0.0), mat_idx=1)
        _bm_add_box(bm, (rack_w, 0.014, 0.026), center=(rack_cx, -0.086, tz - 0.006), rot=(tray_tilt, 0.0, 0.0), mat_idx=0)
        for side in (-1.0, 1.0):
            _bm_add_cylinder(
                bm, 0.007, 0.007, 0.010,
                center=(rack_cx + side * (rack_w * 0.46 + 0.020), 0.0, tz),
                rot=(0.0, math.radians(90), 0.0),
                segments=8, mat_idx=3,
            )

        for bx, b_rad, b_wid, h_len in bells:
            db_z = tz + 0.011 + b_rad * 0.866
            db_rot = (math.radians(90.0) + tray_tilt, 0.0, 0.0)
            grip_prof = [
                (0.014, -h_len * 0.5),
                (0.0175, 0.0),
                (0.014, +h_len * 0.5),
            ]
            _bm_add_lathe(bm, grip_prof, center=(bx, 0.0, db_z), rot=db_rot, segments=8, mat_idx=2)
            ax_dir = Euler((tray_tilt, 0.0, 0.0), "XYZ").to_matrix() @ Vector((0.0, 1.0, 0.0))
            for end in (-1.0, 1.0):
                col_c = Vector((bx, 0.0, db_z)) + ax_dir * (end * (h_len * 0.5 - 0.006))
                _bm_add_cylinder(bm, 0.021, 0.021, 0.011, center=tuple(col_c), rot=db_rot, segments=8, mat_idx=3)
                bell_c = Vector((bx, 0.0, db_z)) + ax_dir * (end * (h_len * 0.5 + b_wid * 0.48))
                # Clean lathed chamfered hexagonal cast-iron bell head (6-sided, crisp beveled ends!)
                hw = b_wid * 0.5
                hex_prof = [
                    (b_rad * 0.86, -hw),
                    (b_rad, -hw + 0.006),
                    (b_rad, +hw - 0.006),
                    (b_rad * 0.86, +hw),
                ]
                _bm_add_lathe(bm, hex_prof, center=tuple(bell_c), rot=db_rot, segments=6, mat_idx=4)

    # Sculpted Matte-Black Cast-Iron Kettlebell sitting flush on floor at West end (local x = -0.37)
    kb_x, kb_y = -0.37, 0.00
    kb_r = 0.088
    kb_prof = [
        (kb_r * 0.72, 0.000),
        (kb_r * 0.92, 0.032),
        (kb_r * 1.00, 0.085),
        (kb_r * 0.88, 0.135),
        (kb_r * 0.46, 0.168),
    ]
    _bm_add_lathe(bm, kb_prof, center=(kb_x, kb_y, z_floor), segments=14, mat_idx=0)
    _bm_add_cylinder(
        bm, 0.024, 0.024, 0.004,
        center=(kb_x, kb_y - kb_r + 0.001, z_floor + 0.092),
        rot=(math.radians(90), 0.0, 0.0),
        segments=12, mat_idx=3,
    )
    h_z0 = z_floor + 0.142
    h_z1 = z_floor + 0.244
    kb_hpts = [
        Vector((kb_x - 0.054, kb_y, h_z0)),
        Vector((kb_x - 0.068, kb_y, h_z0 + 0.052)),
        Vector((kb_x - 0.048, kb_y, h_z1)),
        Vector((kb_x + 0.048, kb_y, h_z1)),
        Vector((kb_x + 0.068, kb_y, h_z0 + 0.052)),
        Vector((kb_x + 0.054, kb_y, h_z0)),
    ]
    _bm_add_spline_tube(bm, kb_hpts, 0.0145, 0.0145, segments=7, mat_idx=2)

    _bmesh_to_object(bm, "Dumbbell_Rack_Set", mats, root, smooth=True)
    return root


def _build_wellness_workout_bench(
    mat_top_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sculpted Stitched-Leather Weight Bench (`Wellness_Workout_Bench`, `min_y = 0.295`,
    top = `0.720m`): chamfered stitched dark/saddle-leather cushion bolster with ergonomic
    channel on oiled-walnut chassis and splayed blackened-steel architectural A-legs.
    Strictly inside Furn_Wellness_Bench X[2.85..3.78], Z[1.32..1.66].
    """
    bm = bmesh.new()
    mats = [
        pal["steel_black"],     # 0 - splayed blackened-steel legs & central spine beam
        pal["walnut"],          # 1 - sculpted oiled-walnut under-bolster tray
        pal["leather_dark"],    # 2 - main dark architectural stitched-leather bolster
        pal["saddle_leather"],  # 3 - cognac saddle-leather accent stitch welt & end trim
        pal["brass"],           # 4 - structural axle pivot pins & leveling ferrules
    ]

    cx, cz = 3.315, 1.49
    bench_l = 0.91   # X: [2.86, 3.77]
    bench_w = 0.32   # Z: [1.33, 1.65]
    top_y = 0.720
    tray_y0 = 0.618
    tray_y1 = 0.642

    # 1. Splayed Blackened-Steel Architectural A-Leg Frames (flush at mat_top_y = 0.295m!)
    foot_h = 0.008
    for lx_c in (cx - 0.34, cx + 0.34):
        _bm_add_box(bm, (0.044, bench_w * 0.76, 0.024), center=tuple(three_to_blender((lx_c, tray_y0 - 0.012, cz))), mat_idx=0)
        for sz in (-1.0, 1.0):
            z_top = cz + sz * 0.095
            z_bot = cz + sz * 0.148
            x_bot = lx_c + math.copysign(0.035, lx_c - cx)
            _bm_add_spline_tube(
                bm,
                [three_to_blender((x_bot, mat_top_y + foot_h, z_bot)), three_to_blender((lx_c, tray_y0 - 0.016, z_top))],
                0.015, 0.018, segments=6, mat_idx=0,
            )
            _bm_add_cylinder(
                bm, 0.019, 0.016, foot_h,
                center=tuple(three_to_blender((x_bot, mat_top_y + foot_h * 0.5, z_bot))),
                segments=10, mat_idx=4,
            )
        _bm_add_tube(
            bm,
            three_to_blender((lx_c + math.copysign(0.022, lx_c - cx), mat_top_y + 0.125, cz - 0.128)),
            three_to_blender((lx_c + math.copysign(0.022, lx_c - cx), mat_top_y + 0.125, cz + 0.128)),
            0.010, segments=6, mat_idx=0,
        )
    _bm_add_box(bm, (0.68, 0.044, 0.036), center=tuple(three_to_blender((cx, tray_y0 - 0.024, cz))), mat_idx=0)
    for px in (cx - 0.34, cx + 0.34):
        _bm_add_cylinder(
            bm, 0.008, 0.008, 0.056,
            center=tuple(three_to_blender((px, tray_y0 - 0.024, cz))),
            rot=(math.radians(90), 0.0, 0.0),
            segments=8, mat_idx=4,
        )

    # 2. Chamfered Oiled-Walnut Under-Bolster Tray (Y: [0.618, 0.642])
    _bm_add_box(
        bm, (bench_l - 0.02, bench_w - 0.02, tray_y1 - tray_y0),
        center=tuple(three_to_blender((cx, 0.5 * (tray_y0 + tray_y1), cz))),
        bevel=0.004, segments=1, mat_idx=1,
    )

    # 3. Sculpted Stitched-Leather Cushion Bolster (Y: [0.642, 0.720])
    nu_b, nv_b = 10, 6
    b_top: list[list[Vector]] = []
    b_bot: list[list[Vector]] = []
    bol_h = top_y - tray_y1  # 0.078m
    for j in range(nv_b + 1):
        v = -1.0 + 2.0 * (j / nv_b)
        t_row: list[Vector] = []
        b_row: list[Vector] = []
        for i in range(nu_b + 1):
            u = -1.0 + 2.0 * (i / nu_b)
            # Soft rounded bolster corner taper
            corner = 1.0 - 0.05 * (u ** 4) * (v ** 4)
            wx = cx + u * (bench_l * 0.5) * corner
            wz = cz + v * (bench_w * 0.5) * corner
            # Soft crowned cushion dome with 3 crisp stitched lateral rib channels
            edge_profile = (max(0.0, math.cos(u * math.pi * 0.5)) ** 0.30) * (max(0.0, math.cos(v * math.pi * 0.5)) ** 0.35)
            grooves = sum(math.exp(-((u - g) / 0.055) ** 2) for g in (-0.45, 0.0, +0.45)) * 0.0055
            h_cur = 0.026 + (bol_h - 0.026) * edge_profile - grooves
            t_row.append(three_to_blender((wx, tray_y1 + h_cur, wz)))
            b_row.append(three_to_blender((wx, tray_y1, wz)))
        b_top.append(t_row)
        b_bot.append(b_row)
    _bm_add_thick_grid(bm, b_top, b_bot, mat_idx=2)

    # Cognac saddle-leather accent stitch piping band around base perimeter of bolster
    _bm_add_box(bm, (bench_l + 0.004, bench_w + 0.004, 0.009), center=tuple(three_to_blender((cx, tray_y1 + 0.008, cz))), bevel=0.003, segments=1, mat_idx=3)

    return _bmesh_to_object(bm, "Wellness_Workout_Bench", mats, parent, smooth=True)


def _build_wellness_mat_and_stand(
    floor_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, bpy.types.Object, float, float]:
    """Textured dark-charcoal/cork `Wellness_Training_Mat` (`min_y = 0.28`, top = `0.295`)
    with neatly rolled spare yoga mat & stitched saddle-leather carry strap resting beside the
    bench, plus sculpted oiled-oak tripod `Wellness_Plant_Stand` (`min_y = 0.28`, top = `0.56`).
    """
    # 1. Wellness_Training_Mat: Furn_Wellness_Mat X[2.35..3.95], Z[0.72..1.78], Y[0.28..0.295]
    mat_h = 0.015
    mat_top_y = floor_y + mat_h  # 0.295m
    bm_m = bmesh.new()
    m_mats = [pal["rubber_mat"], pal["cork_warm"], pal["foam_slate"], pal["saddle_leather"], pal["brass"]]

    mx_c, mz_c = 3.15, 1.25
    mw, md = 1.60, 1.06
    border = 0.065
    yc_m = floor_y + mat_h * 0.5
    _bm_add_box(bm_m, (mw, border, mat_h), center=tuple(three_to_blender((mx_c, yc_m, mz_c - md * 0.5 + border * 0.5))), mat_idx=0)
    _bm_add_box(bm_m, (mw, border, mat_h), center=tuple(three_to_blender((mx_c, yc_m, mz_c + md * 0.5 - border * 0.5))), mat_idx=0)
    _bm_add_box(bm_m, (border, md - 2.0 * border, mat_h), center=tuple(three_to_blender((mx_c - mw * 0.5 + border * 0.5, yc_m, mz_c))), mat_idx=0)
    _bm_add_box(bm_m, (border, md - 2.0 * border, mat_h), center=tuple(three_to_blender((mx_c + mw * 0.5 - border * 0.5, yc_m, mz_c))), mat_idx=0)
    _bm_add_box(bm_m, (mw - 2.0 * border, md - 2.0 * border, mat_h), center=tuple(three_to_blender((mx_c, yc_m, mz_c))), mat_idx=1)

    rx, rz = 2.52, 1.48
    roll_r = 0.056
    roll_len = 0.56
    roll_y = mat_top_y + roll_r
    r_rot = (math.radians(90.0), 0.0, math.radians(6.0))
    for r_in, r_out, mi in ((0.014, 0.032, 0), (0.036, roll_r, 2)):
        _bm_add_hollow_ring(bm_m, r_in, r_out, roll_len, center=tuple(three_to_blender((rx, roll_y, rz))), rot=r_rot, segments=14, mat_idx=mi)
    rot_m = Euler((0.0, 0.0, math.radians(6.0)), "XYZ").to_matrix()
    base_roll = three_to_blender((rx, roll_y, rz))
    for s_off in (-0.17, +0.17):
        sc = base_roll + rot_m @ Vector((0.0, s_off, 0.0))
        _bm_add_hollow_ring(bm_m, roll_r - 0.001, roll_r + 0.0055, 0.024, center=tuple(sc), rot=r_rot, segments=14, mat_idx=3)
        bc = base_roll + rot_m @ Vector((0.0, s_off, roll_r + 0.008))
        _bm_add_box(bm_m, (0.022, 0.028, 0.007), center=tuple(bc), rot=(0.0, 0.0, math.radians(6.0)), mat_idx=4)
    strap_pts = [
        base_roll + rot_m @ Vector((0.0, -0.17, roll_r + 0.006)),
        base_roll + rot_m @ Vector((0.018, -0.09, roll_r + 0.026)),
        base_roll + rot_m @ Vector((0.024, 0.0, roll_r + 0.032)),
        base_roll + rot_m @ Vector((0.018, +0.09, roll_r + 0.026)),
        base_roll + rot_m @ Vector((0.0, +0.17, roll_r + 0.006)),
    ]
    _bm_add_spline_tube(bm_m, strap_pts, 0.0055, 0.0055, segments=6, mat_idx=3)

    mat_obj = _bmesh_to_object(bm_m, "Wellness_Training_Mat", m_mats, parent, smooth=True)

    stand_h = 0.28
    stand_top_y = floor_y + stand_h
    sx, sz = 3.88, 0.78
    bm_st = bmesh.new()
    st_mats = [pal["oak_oiled"], pal["brass"]]

    _bm_add_cylinder(
        bm_st, 0.132, 0.136, 0.020,
        center=tuple(three_to_blender((sx, stand_top_y - 0.010, sz))),
        segments=18, mat_idx=0,
    )
    for k in range(3):
        ang = k * (2.0 * math.pi / 3.0) + math.radians(15.0)
        ca, sa = math.cos(ang), math.sin(ang)
        p_bot = three_to_blender((sx + ca * 0.125, floor_y, sz + sa * 0.125))
        p_fer = three_to_blender((sx + ca * 0.122, floor_y + 0.022, sz + sa * 0.122))
        p_top = three_to_blender((sx + ca * 0.098, stand_top_y - 0.012, sz + sa * 0.098))
        _bm_add_spline_tube(bm_st, [p_bot, p_fer], 0.009, 0.0105, segments=6, flat_bottom=True, mat_idx=1)
        _bm_add_spline_tube(bm_st, [p_fer, p_top], 0.0105, 0.0135, segments=6, mat_idx=0)
        _bm_add_tube(
            bm_st,
            three_to_blender((sx, floor_y + 0.14, sz)),
            three_to_blender((sx + ca * 0.112, floor_y + 0.14, sz + sa * 0.112)),
            0.0085, segments=6, mat_idx=0,
        )
    _bm_add_cylinder(bm_st, 0.016, 0.016, 0.020, center=tuple(three_to_blender((sx, floor_y + 0.14, sz))), segments=10, mat_idx=1)
    stand_obj = _bmesh_to_object(bm_st, "Wellness_Plant_Stand", st_mats, parent, smooth=True)

    return mat_obj, stand_obj, mat_top_y, stand_top_y


def _build_wellness_potted_plant(
    stand_top_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sculpted Ribbed Ceramic Fern Planter (`Wellness_Potted_Plant`, `min_y = 0.56`)
    with 12 lush arching Nordic fern fronds sitting flush atop Wellness_Plant_Stand (3.88, 0.56, 0.78),
    strictly clear of East wall (4.16) and Study partition wall (0.52).
    """
    bm = bmesh.new()
    mats = [pal["terracotta_ribbed"], pal["porcelain_white"], pal["soil"], pal["foliage_indoor"], pal["botanical"]]
    px, pz = 3.88, 0.78
    base_bl = three_to_blender((px, stand_top_y, pz))

    pot_prof = [
        (0.068, 0.000),
        (0.088, 0.030),
        (0.102, 0.085),
        (0.098, 0.125),
        (0.101, 0.165),
        (0.088, 0.172),
        (0.082, 0.156),
    ]
    _bm_add_lathe(bm, pot_prof, center=tuple(base_bl), segments=14, cap_bottom=True, cap_top=False, mat_idx=0)
    _bm_add_hollow_ring(bm, 0.084, 0.099, 0.016, center=(base_bl.x, base_bl.y, base_bl.z + 0.164), segments=14, mat_idx=1)
    soil_z = base_bl.z + 0.156
    _bm_add_cylinder(bm, 0.084, 0.084, 0.014, center=(base_bl.x, base_bl.y, soil_z), segments=12, mat_idx=2)

    # 12 Lush compact arching fern fronds (max radial span <= 0.195m -> strictly >= 65mm clear of walls!)
    for i in range(12):
        inner = i < 4
        ang = i * 2.399963 + 0.5
        rad_off = 0.014 if inner else 0.034
        f_base = Vector((base_bl.x + math.cos(ang) * rad_off, base_bl.y + math.sin(ang) * rad_off, soil_z + 0.005))
        tilt = 0.34 if inner else 0.64
        f_dir = Vector((math.cos(ang) * tilt, math.sin(ang) * tilt, 1.0 if inner else 0.76)).normalized()
        f_up = Vector((-math.cos(ang) * 0.25, -math.sin(ang) * 0.25, 1.0)).normalized()
        f_len = 0.17 if inner else 0.185
        f_wid = 0.048 if inner else 0.054
        _bm_add_curved_leaf(bm, f_base, f_dir, f_up, f_len, f_wid, 0.045 if inner else 0.080, segs=3, mat_idx=3 if i % 2 == 0 else 4)

    return _bmesh_to_object(bm, "Wellness_Potted_Plant", mats, parent, smooth=True)


def _build_wellness_towel_rack_and_roller(
    floor_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, bpy.types.Object]:
    """Sculpted wall towel rail with plush spiral-rolled & manifold softly draped waffle towels
    (`Wellness_Towel_Rack` on Spine Wall X=0.72, `min_x >= 0.724`), plus deeply ridged EVA
    `Wellness_Foam_Roller` (`min_y = 0.28`) in oiled-walnut & blackened-steel floor cradle.
    """
    # --- 1. Wellness_Towel_Rack (Spine Wall East face X = 0.720 -> starts at X = 0.725!) ---
    bm_tr = bmesh.new()
    tr_mats = [pal["steel_black"], pal["brass"], pal["towel_charcoal"], pal["linen_oatmeal"]]
    ry, rz = 1.38, 1.18
    bar_len = 0.56  # Z: [0.90, 1.46]

    for dz in (-bar_len * 0.44, +bar_len * 0.44):
        _bm_add_box(bm_tr, (0.008, 0.028, 0.30), center=tuple(three_to_blender((0.729, ry, rz + dz))), mat_idx=0)
        for dy in (-0.11, +0.10):
            _bm_add_tube(
                bm_tr,
                three_to_blender((0.732, ry + dy, rz + dz)),
                three_to_blender((0.826, ry + dy, rz + dz)),
                0.0062, segments=7, mat_idx=0,
            )
            _bm_add_cylinder(
                bm_tr, 0.009, 0.008, 0.010,
                center=tuple(three_to_blender((0.830, ry + dy, rz + dz))),
                rot=(0.0, math.radians(90), 0.0),
                segments=8, mat_idx=1,
            )
    _bm_add_tube(bm_tr, three_to_blender((0.826, ry + 0.10, rz - bar_len * 0.5)), three_to_blender((0.826, ry + 0.10, rz + bar_len * 0.5)), 0.0075, segments=8, mat_idx=0)
    _bm_add_tube(bm_tr, three_to_blender((0.826, ry - 0.11, rz - bar_len * 0.5)), three_to_blender((0.826, ry - 0.11, rz + bar_len * 0.5)), 0.0062, segments=8, mat_idx=0)
    _bm_add_tube(bm_tr, three_to_blender((0.758, ry - 0.11, rz - bar_len * 0.5)), three_to_blender((0.758, ry - 0.11, rz + bar_len * 0.5)), 0.0062, segments=8, mat_idx=0)

    roll_specs = [
        (0.790, ry - 0.068, rz - 0.115, 2),
        (0.790, ry - 0.068, rz + 0.115, 2),
        (0.788, ry + 0.006, rz, 3),
    ]
    for tx, ty, tz, mi in roll_specs:
        _bm_add_hollow_ring(bm_tr, 0.016, 0.044, 0.185, center=tuple(three_to_blender((tx, ty, tz))), rot=(math.radians(90), 0.0, 0.0), segments=10, mat_idx=mi)

    # Softly draped manifold waffle hand towel hanging over upper bar (Z: [1.06, 1.32], X around 0.826)
    nx_t = 6
    t_prof_xy = [
        (0.812, ry - 0.08),
        (0.811, ry + 0.01),
        (0.814, ry + 0.095),
        (0.826, ry + 0.115),
        (0.838, ry + 0.090),
        (0.839, ry + 0.020),
        (0.841, ry - 0.065),
        (0.844, ry - 0.135),
        (0.846, ry - 0.185),
    ]
    tw_z = 0.25
    t_out: list[list[Vector]] = []
    t_in: list[list[Vector]] = []
    for si, (px, py) in enumerate(t_prof_xy):
        if si == 0:
            dx, dy = t_prof_xy[1][0] - px, t_prof_xy[1][1] - py
        elif si == len(t_prof_xy) - 1:
            dx, dy = px - t_prof_xy[si - 1][0], py - t_prof_xy[si - 1][1]
        else:
            dx, dy = t_prof_xy[si + 1][0] - t_prof_xy[si - 1][0], t_prof_xy[si + 1][1] - t_prof_xy[si - 1][1]
        inv = 1.0 / max(math.hypot(dx, dy), 1e-6)
        nx_n, ny_n = -dy * inv, dx * inv
        s_frac = abs((si / (len(t_prof_xy) - 1)) - 0.45) * 2.0
        r_o: list[Vector] = []
        r_i: list[Vector] = []
        for xi in range(nx_t + 1):
            u = -1.0 + 2.0 * (xi / nx_t)
            wz = (rz + 0.02) + u * (tw_z * 0.5) * (1.0 + 0.05 * s_frac)
            pleat = 0.0055 * s_frac * math.sin(u * 4.2 + 0.5)
            th = 0.0065
            r_o.append(three_to_blender((px + nx_n * (th + pleat), py + ny_n * (th + pleat), wz)))
            r_i.append(three_to_blender((px + nx_n * pleat, py + ny_n * pleat, wz)))
        t_out.append(r_o)
        t_in.append(r_i)
    _bm_add_thick_grid(bm_tr, t_out, t_in, mat_idx=2, cell_mat_fn=lambda jj, _ii: 3 if jj in (1, 6) else 2)
    towel_obj = _bmesh_to_object(bm_tr, "Wellness_Towel_Rack", tr_mats, parent, smooth=True)

    # --- 2. Wellness_Foam_Roller: Ridged EVA Trigger-Point Foam Roller in Sculpted Walnut Cradle ---
    fx, fz = 0.90, 1.74
    bm_fr = bmesh.new()
    fr_mats = [pal["walnut"], pal["steel_black"], pal["brass"], pal["foam_slate"]]

    cradle_prof = [(0.102, 0.000), (0.104, 0.012), (0.096, 0.026), (0.088, 0.028)]
    _bm_add_lathe(bm_fr, cradle_prof, center=tuple(three_to_blender((fx, floor_y, fz))), segments=16, mat_idx=0)
    for k in range(3):
        ang = k * (2.0 * math.pi / 3.0) + math.radians(30.0)
        ca, sa = math.cos(ang), math.sin(ang)
        s_pts = [
            three_to_blender((fx + ca * 0.084, floor_y + 0.022, fz + sa * 0.084)),
            three_to_blender((fx + ca * 0.092, floor_y + 0.135, fz + sa * 0.092)),
            three_to_blender((fx + ca * 0.086, floor_y + 0.245, fz + sa * 0.086)),
        ]
        _bm_add_spline_tube(bm_fr, s_pts, 0.0055, 0.0050, segments=6, mat_idx=1)
    _bm_add_hollow_ring(
        bm_fr, 0.080, 0.091, 0.015,
        center=tuple(three_to_blender((fx, floor_y + 0.245, fz))),
        segments=16, mat_idx=2,
    )

    roller_h = 0.48
    roller_y0 = floor_y + 0.028
    _bm_add_hollow_ring(
        bm_fr, 0.042, 0.048, roller_h - 0.004,
        center=tuple(three_to_blender((fx, roller_y0 + roller_h * 0.5, fz))),
        segments=12, mat_idx=1,
    )
    # Continuous lathed deeply ridged EVA trigger-point roller profile (clean & lean!)
    rib_prof: list[tuple[float, float]] = [(0.048, 0.0), (0.068, 0.0)]
    for ri in range(5):
        z0_r = 0.045 + ri * 0.088
        rib_prof.extend([(0.068, z0_r), (0.074, z0_r + 0.024), (0.068, z0_r + 0.048)])
    rib_prof.extend([(0.068, roller_h), (0.048, roller_h)])
    _bm_add_lathe(bm_fr, rib_prof, center=tuple(three_to_blender((fx, roller_y0, fz))), segments=14, cap_bottom=False, cap_top=False, mat_idx=3)
    roller_obj = _bmesh_to_object(bm_fr, "Wellness_Foam_Roller", fr_mats, parent, smooth=True)

    return towel_obj, roller_obj


# ---------------------------------------------------------------------------
# Public Module Entrypoint (Exact Shared Contract)
# ---------------------------------------------------------------------------


def build_rooms_sculpted_furniture(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    props: dict[str, bpy.types.Object],
    emissives: list[str],
) -> None:
    """Build all museum-grade Nordic sculpted Study, Loft Bedroom & Wellness Corner
    furniture and interactive hero props (ZERO Kenney/Quaternius .glb imports!).
    """
    _ensure_v3_materials(pal)

    static_grp = groups["Cabin_Static"]
    arch = layout["architecture"]
    ground_y = float(arch["groundFloorY"])  # 0.28
    loft_y = float(arch["loftFloorY"])      # 3.28

    # =======================================================================
    # A. STUDY & WORKBENCH CRAFT (floor Y = 0.28m)
    # =======================================================================
    desk_top_y = 1.03
    pad_top_y = desk_top_y + 0.005  # 1.035

    _build_study_acoustic_slat_wall(static_grp, pal)
    _build_study_walnut_desk(ground_y, desk_top_y, static_grp, pal)
    _build_study_desk_chair(ground_y, static_grp, pal)
    _build_study_keyboard_and_mouse(pad_top_y, static_grp, pal)
    _build_study_desk_and_wall_decor(desk_top_y, static_grp, pal)
    _build_study_bookshelf_ensemble(ground_y, static_grp, pal)
    _build_study_corner_plant(ground_y, static_grp, pal)

    props["Prop_Study_PC"] = _build_prop_study_pc(layout, groups, pal, emissives)
    props["Prop_Desk_Lamp"] = _build_prop_desk_lamp(layout, groups, pal, emissives)
    props["Prop_Wall_Clock"] = _build_prop_wall_clock(layout, groups, pal)

    # =======================================================================
    # B. LOFT BEDROOM CRAFT (floor Y = 3.28m)
    # =======================================================================
    ns_top_y = 3.78
    _, loft_rug_top_y = _build_loft_round_carpet(loft_y, static_grp, pal)
    _build_loft_king_bed(loft_rug_top_y, static_grp, pal)
    _build_loft_nightstand("Loft_Nightstand_West", 1.27, -2.75, 0.41, 0.36, loft_y, ns_top_y, static_grp, pal)
    _build_loft_nightstand("Loft_Nightstand_East", 3.69, -2.75, 0.49, 0.36, loft_y, ns_top_y, static_grp, pal)
    _build_loft_nightstand_east_decor(ns_top_y, static_grp, pal)
    _build_loft_ledge_console_and_props(loft_y, static_grp, pal)
    _build_loft_sheer_curtains(static_grp, pal)

    props["Prop_Bedside_Lamp"] = _build_prop_bedside_lamp(layout, groups, pal, emissives)
    props["Prop_Pill_Box"] = _build_prop_pill_box(layout, groups, pal, emissives)

    # =======================================================================
    # C. WELLNESS CORNER CRAFT (floor Y = 0.28m)
    # =======================================================================
    _, _, mat_top_y, stand_top_y = _build_wellness_mat_and_stand(ground_y, static_grp, pal)
    _build_wellness_towel_rack_and_roller(ground_y, static_grp, pal)
    _build_wellness_workout_bench(mat_top_y, static_grp, pal)
    _build_wellness_potted_plant(stand_top_y, static_grp, pal)

    props["Prop_Wellness_Mirror"] = _build_prop_wellness_mirror(layout, groups, pal, emissives)
    props["Prop_Dumbbells"] = _build_prop_dumbbells(layout, groups, pal)


# ---------------------------------------------------------------------------
# Standalone Self-Test Harness
# ---------------------------------------------------------------------------


def _run_self_test() -> None:
    from build_interior import (
        _box_inside,
        _box_overlap,
        _world_aabb_three,
        build_material_palette,
    )

    script_dir = Path(__file__).resolve().parent
    with open(script_dir / "cabin_layout.json", "r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    for gname in layout["structuralGroups"].keys():
        emp = bpy.data.objects.new(gname, None)
        emp.location = Vector((0.0, 0.0, 0.0))
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    pal = build_material_palette()
    props: dict[str, bpy.types.Object] = {}
    emissives: list[str] = []

    build_rooms_sculpted_furniture(layout, groups, pal, props, emissives)
    bpy.context.view_layer.update()

    errors: list[str] = []

    # 1. Exact prop pivots
    expected_pivots = {
        "Prop_Study_PC": (3.82, 1.38, -1.40),
        "Prop_Desk_Lamp": (3.78, 1.48, -2.18),
        "Prop_Wall_Clock": (0.745, 1.88, -0.68),
        "Prop_Bedside_Lamp": (3.68, 3.98, -2.66),
        "Prop_Pill_Box": (1.26, 3.84, -2.76),
        "Prop_Wellness_Mirror": (3.10, 1.90, 0.538),
        "Prop_Dumbbells": (3.05, 0.72, 0.71),
    }
    for pname, fallback in expected_pivots.items():
        obj = bpy.data.objects.get(pname)
        if obj is None:
            errors.append(f"Missing required prop: {pname}")
            continue
        if pname not in props or props[pname] != obj:
            errors.append(f"Prop {pname} not registered cleanly in props dict")
        exp = _get_prop_pivot(layout, pname, fallback)
        act = blender_to_three(obj.matrix_world.translation)
        err = math.sqrt(sum((a - b) ** 2 for a, b in zip(act, exp)))
        if err > 1e-3:
            errors.append(f"{pname} pivot mismatch: expected={exp}, actual={act} (err={err:.4f}m)")

    # 2. Required child & emissive nodes
    req_nodes = [
        "Emissive_PC_Screen_L",
        "Emissive_PC_Screen_R",
        "Emissive_Desk_Lamp",
        "Clock_Hand_Hour",
        "Clock_Hand_Minute",
        "Clock_Hand_Second",
        "Emissive_Bedside_Globe",
        "Prop_Pill_Box_Lid",
        "Emissive_Pill_LED",
        "Emissive_Wellness_Halo",
        "Study_Acoustic_Slat_Wall",
        "Study_Walnut_Desk",
        "Study_Desk_Chair",
        "Study_Keyboard",
        "Study_Mouse",
        "Study_Desk_And_Wall_Decor",
        "Study_Bookshelf",
        "Study_Bookshelf_Decor",
        "Study_Bookshelf_Stack_Top",
        "Study_Corner_Plant",
        "Loft_Round_Carpet",
        "Loft_King_Bed",
        "Loft_Nightstand_West",
        "Loft_Nightstand_East",
        "Loft_Nightstand_East_Decor",
        "Loft_Ledge_Console",
        "Loft_Console_Laptop",
        "Loft_Console_Books",
        "Loft_Sheer_Curtains",
        "Wellness_Training_Mat",
        "Wellness_Workout_Bench",
        "Wellness_Foam_Roller",
        "Wellness_Towel_Rack",
        "Wellness_Plant_Stand",
        "Wellness_Potted_Plant",
    ]
    for nname in req_nodes:
        if bpy.data.objects.get(nname) is None:
            errors.append(f"Missing required object: {nname}")

    # 3. Verify Clock_Hand_* orientation contract (#161): at rotation=0 all tips point straight UP (+Z Blender), default posed 10:10:25
    expected_rot_x = {
        "Clock_Hand_Hour": -math.radians((10.0 + 10.0 / 60.0) / 12.0 * 360.0),
        "Clock_Hand_Minute": -math.radians(10.0 / 60.0 * 360.0),
        "Clock_Hand_Second": -math.radians(25.0 / 60.0 * 360.0),
    }
    for hname, exp_rx in expected_rot_x.items():
        hobj = bpy.data.objects.get(hname)
        if hobj is None:
            continue
        if hobj.parent is None or hobj.parent.name != "Prop_Wall_Clock":
            errors.append(f"{hname} must be direct child of Prop_Wall_Clock")
        if hobj.location.length > 1e-4:
            errors.append(f"{hname} local origin must be (0,0,0), got {tuple(hobj.location)}")
        if abs(hobj.rotation_euler.x - exp_rx) > 1e-3 or abs(hobj.rotation_euler.y) > 1e-4 or abs(hobj.rotation_euler.z) > 1e-4:
            errors.append(f"{hname} default pose mismatch: {tuple(hobj.rotation_euler)} vs rx={exp_rx:.4f}")
        # Verify unrotated mesh geometry points straight UP (+Z_bl)
        max_z = max(v.co.z for v in hobj.data.vertices)
        min_z = min(v.co.z for v in hobj.data.vertices)
        max_abs_y = max(abs(v.co.y) for v in hobj.data.vertices)
        if max_z < 0.10 or abs(min_z) > max_z * 0.5 or max_abs_y > 0.02:
            errors.append(f"{hname} unrotated geometry does not point +Z: z=[{min_z:.3f},{max_z:.3f}], |y|<={max_abs_y:.3f}")

    # 4. Verify PC Screen [0,1]x[0,1] UV0 intact
    for sname in ("Emissive_PC_Screen_L", "Emissive_PC_Screen_R"):
        sobj = bpy.data.objects.get(sname)
        if sobj is not None:
            uv_l = sobj.data.uv_layers.get("UVMap")
            if uv_l is None:
                errors.append(f"{sname} missing UVMap")
            else:
                us = [d.uv.x for d in uv_l.data]
                vs = [d.uv.y for d in uv_l.data]
                if abs(min(us)) > 1e-4 or abs(max(us) - 1.0) > 1e-4 or abs(min(vs)) > 1e-4 or abs(max(vs) - 1.0) > 1e-4:
                    errors.append(f"{sname} UV0 not [0,1]x[0,1]: u=[{min(us):.3f},{max(us):.3f}] v=[{min(vs):.3f},{max(vs):.3f}]")

    # 5. Verify Mat_Mirror_Reflective exists with exact PBR parameters and is bound on Wellness_Mirror_Frame, plus halo Z pocket
    m_mat = bpy.data.materials.get("Mat_Mirror_Reflective")
    if m_mat is None:
        errors.append("Missing required Mat_Mirror_Reflective")
    else:
        bsdf = m_mat.node_tree.nodes.get("Principled BSDF")
        if bsdf is None:
            errors.append("Mat_Mirror_Reflective missing Principled BSDF")
        else:
            if abs(bsdf.inputs["Metallic"].default_value - 0.94) > 0.01:
                errors.append(f"Mat_Mirror_Reflective Metallic={bsdf.inputs['Metallic'].default_value} != 0.94")
            if abs(bsdf.inputs["Roughness"].default_value - 0.05) > 0.01:
                errors.append(f"Mat_Mirror_Reflective Roughness={bsdf.inputs['Roughness'].default_value} != 0.05")
    mf_obj = bpy.data.objects.get("Wellness_Mirror_Frame")
    if mf_obj is None or "Mat_Mirror_Reflective" not in [m.name for m in mf_obj.data.materials if m]:
        errors.append("Wellness_Mirror_Frame does not use Mat_Mirror_Reflective")
    halo_obj = bpy.data.objects.get("Emissive_Wellness_Halo")
    if halo_obj is not None:
        # Check halo perimeter bars Z (excluding front corner touch puck)
        halo_zs = [blender_to_three(halo_obj.matrix_world @ v.co)[2] for v in halo_obj.data.vertices]
        back_zs = [z for z in halo_zs if z < 0.550]
        if not back_zs or min(back_zs) < 0.528 or max(back_zs) > 0.538:
            errors.append(f"Emissive_Wellness_Halo back strip Z out of [0.529..0.537]: [{min(back_zs):.4f}..{max(back_zs):.4f}]")

    # 6. Verify Loft_Sheer_Curtains strictly inside Z=[0.168..0.230]
    curt_obj = bpy.data.objects.get("Loft_Sheer_Curtains")
    if curt_obj is not None:
        cbb = _world_aabb_three(curt_obj)
        if cbb is None or cbb[0][2] < 0.168 or cbb[1][2] > 0.230:
            errors.append(f"Loft_Sheer_Curtains Z={cbb} violates strict [0.168..0.230]")

    # 7. Verify Study_Acoustic_Slat_Wall >= 10mm clear of Wall_North_Exterior (Z=-2.96)
    slat_obj = bpy.data.objects.get("Study_Acoustic_Slat_Wall")
    if slat_obj is not None:
        sbb = _world_aabb_three(slat_obj)
        if sbb is None or sbb[0][2] < -2.950:
            errors.append(f"Study_Acoustic_Slat_Wall min_z={sbb[0][2] if sbb else None} < -2.950 (must keep >=10mm clear of wall Z=-2.96)")

    # 8. Verify expected_bottoms (+/- 0.004m)
    expected_bottoms = {
        "Study_Walnut_Desk": 0.28,
        "Study_Desk_Chair": 0.28,
        "Study_Bookshelf": 0.28,
        "Study_Keyboard": 1.035,
        "Study_Mouse": 1.035,
        "Study_Corner_Plant": 0.28,
        "Prop_Study_PC": 1.03,
        "Prop_Desk_Lamp": 1.03,
        "Loft_Round_Carpet": 3.28,
        "Loft_King_Bed": 3.3005,
        "Loft_Nightstand_West": 3.28,
        "Loft_Nightstand_East": 3.28,
        "Loft_Nightstand_East_Decor": 3.78,
        "Prop_Bedside_Lamp": 3.78,
        "Prop_Pill_Box": 3.78,
        "Loft_Ledge_Console": 3.28,
        "Wellness_Training_Mat": 0.28,
        "Wellness_Workout_Bench": 0.295,
        "Wellness_Plant_Stand": 0.28,
        "Wellness_Potted_Plant": 0.56,
        "Wellness_Foam_Roller": 0.28,
        "Prop_Dumbbells": 0.28,
    }
    for oname, exp_y in expected_bottoms.items():
        obj = bpy.data.objects.get(oname)
        bb = _world_aabb_three(obj) if obj else None
        if bb is None:
            errors.append(f"Expected object missing/empty: {oname}")
            continue
        if abs(bb[0][1] - exp_y) > 0.004:
            errors.append(f"Bottom Y mismatch on {oname}: actual={bb[0][1]:.4f}m vs expected={exp_y:.4f}m")

    # 9. Verify footprints from cabin_layout.json
    fp_map = {
        "Furn_Study_Desk": "Study_Walnut_Desk",
        "Furn_Study_Chair": "Study_Desk_Chair",
        "Furn_Study_Bookshelf": "Study_Bookshelf",
        "Furn_Wellness_Mat": "Wellness_Training_Mat",
        "Furn_Wellness_Bench": "Wellness_Workout_Bench",
        "Furn_Wellness_DumbbellRack": "Prop_Dumbbells",
        "Furn_Loft_Bed": "Loft_King_Bed",
        "Furn_Loft_Nightstand_West": "Loft_Nightstand_West",
        "Furn_Loft_Nightstand_East": "Loft_Nightstand_East",
        "Furn_Loft_LedgeConsole": "Loft_Ledge_Console",
    }
    for fp in layout["architecture"]["furnitureFootprints"]:
        oname = fp_map.get(fp["id"])
        if not oname:
            continue
        obj = bpy.data.objects.get(oname)
        bb = _world_aabb_three(obj) if obj else None
        if bb is None:
            continue
        fmin, fmax = fp["min"], fp["max"]
        omin, omax = bb
        tol = 0.04
        if omin[0] < fmin[0] - tol or omax[0] > fmax[0] + tol or omin[2] < fmin[2] - tol or omax[2] > fmax[2] + tol:
            errors.append(f"Footprint overflow on {oname}: XZ=[{omin[0]:.3f}..{omax[0]:.3f}, {omin[2]:.3f}..{omax[2]:.3f}] vs {fp['id']}")

    # 10. Wall, stair, corridor & furniture overlap checks + UVMap & NaN check
    wall_entries = [(w["id"], list(w["box"]["min"]), list(w["box"]["max"]), w.get("openings", [])) for w in layout["architecture"]["walls"]]
    walk_corridors = [
        ("Door_Front_Entry_Approach", [-3.25, 0.35, 1.05], [-2.29, 2.20, 4.65]),
        ("Portal_Living_Study_Corridor", [0.15, 0.35, -2.75], [1.15, 2.20, -1.75]),
        ("Portal_Study_Wellness_Corridor", [1.15, 0.35, -0.10], [2.15, 2.20, 0.90]),
        ("Door_Patio_Sliding_Corridor", [1.15, 0.35, 1.40], [2.15, 2.20, 4.65]),
        ("Portal_Loft_Terrace_Corridor", [-1.90, 3.35, -2.75], [-0.40, 5.10, -1.75]),
    ]
    checked_objs: list[bpy.types.Object] = []
    tri_total = 0
    per_obj_tris: list[tuple[str, int]] = []
    for o in bpy.context.scene.objects:
        if o.type == "MESH":
            if len(o.data.uv_layers) == 0:
                errors.append(f"Mesh missing UVMap: {o.name}")
            for v in o.data.vertices:
                if any(math.isnan(c) or math.isinf(c) for c in v.co):
                    errors.append(f"NaN/Inf vertex in {o.name}")
                    break
            t = sum(max(0, len(p.vertices) - 2) for p in o.data.polygons)
            tri_total += t
            per_obj_tris.append((o.name, t))
        if o.parent in (groups["Cabin_Static"], groups["Lights_Emissive"]):
            checked_objs.append(o)

    for obj in checked_objs:
        bb = _world_aabb_three(obj)
        if bb is None:
            continue
        omin, omax = bb
        for wid, wmin, wmax, openings in wall_entries:
            if _box_overlap(omin, omax, wmin, wmax, eps=0.008):
                ix_min = [max(omin[k], wmin[k]) for k in range(3)]
                ix_max = [min(omax[k], wmax[k]) for k in range(3)]
                if not any(_box_inside(ix_min, ix_max, op["min"], op["max"], eps=0.004) for op in openings):
                    errors.append(f"Wall clip: {obj.name} ({[round(x,3) for x in omin]}..{[round(x,3) for x in omax]}) vs {wid}")
        for tread in layout["architecture"]["stairs"]["treads"]:
            if _box_overlap(omin, omax, tread["min"], tread["max"], eps=0.005):
                errors.append(f"Stair clip: {obj.name} overlaps tread #{tread['index']}")
        for cname, cmin, cmax in walk_corridors:
            if _box_overlap(omin, omax, cmin, cmax, eps=0.01):
                errors.append(f"Walk corridor blocked: {obj.name} blocks {cname}")

    non_floor_ignore = {
        "Loft_Round_Carpet",
        "Wellness_Training_Mat",
        "Study_Acoustic_Slat_Wall",
        "Wellness_Towel_Rack",
        "Study_Desk_And_Wall_Decor",
        "Study_Bookshelf_Decor",
        "Study_Bookshelf_Stack_Top",
        "Study_Keyboard",
        "Study_Mouse",
        "Loft_Console_Laptop",
        "Loft_Console_Books",
        "Loft_Nightstand_East_Decor",
        "Loft_Sheer_Curtains",
        "Prop_Study_PC",
        "Prop_Desk_Lamp",
        "Prop_Bedside_Lamp",
        "Prop_Pill_Box",
    }
    floor_objs = [o for o in checked_objs if o.name not in non_floor_ignore]
    aabbs = [(o.name, _world_aabb_three(o)) for o in floor_objs]
    for i in range(len(aabbs)):
        n1, b1 = aabbs[i]
        if b1 is None:
            continue
        for j in range(i + 1, len(aabbs)):
            n2, b2 = aabbs[j]
            if b2 is None:
                continue
            if _box_overlap(b1[0], b1[1], b2[0], b2[1], eps=0.01):
                errors.append(f"Furniture overlap: {n1} overlaps {n2}")

    # 11. Verify poly budget target [20,000..30,000]
    if not (20000 <= tri_total <= 30000):
        errors.append(f"Triangle count {tri_total} outside target range [20000..30000]")

    # 12. Clean GLB export smoke test
    tmp_glb = "/tmp/test_sculpt_rooms_smoke.glb"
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

    print("=== sculpt_rooms.py Self-Test Summary ===")
    for nm, tc in sorted(per_obj_tris, key=lambda kv: -kv[1]):
        print(f"  {nm:30s}: {tc:5d} tris")
    print(f"Total Meshes:   {len(per_obj_tris)}")
    print(f"Total Tris:     {tri_total}")
    print(f"Props (7):      {sorted(props.keys())}")
    print(f"Emissives (6):  {emissives}")
    print(f"Smoke GLB size: {glb_size / 1024.0:.1f} KB")

    if errors:
        print("ERRORS FOUND:")
        for e in errors:
            print(f"  - {e}")
        raise SystemExit(1)

    print("ALL CHECKS PASSED: 7/7 exact pivots, 22/22 exact bottoms, Clock #161 OK, Mat_Mirror_Reflective OK, 0 overlaps, clean GLB!")


if __name__ == "__main__":
    _run_self_test()
