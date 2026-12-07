"""Blender 5.3 v3 Ultra-Craft Sculpted Outdoor Spa & Patio Furniture Builder.

Public entrypoint:
    build_outdoor_sculpted_furniture(layout, groups, pal, props, emissives) -> None

Builds all luxury sculpted NW Upper Terrace & Ground Front Deck furnishings and hero props
with ZERO Kenney/Quaternius .glb imports:
  1. Prop_Terrace_Tub         — 36-stave coopered Hinoki cedar soaking tub, contoured
                                overhanging rim, 2 riveted blackened-bronze hoops with
                                brushed-brass turnbuckle lugs/rods/hex nuts, curved arc
                                submerged bench, slatted duckboard + brass drain grate,
                                smooth Japanese curved gooseneck brass bath filler with
                                dual cross-handle valves, NW-offset Hinoki bath caddy tray
                                (folded waffle towel, dark-stoneware kyusu teapot + teacup,
                                amber essential-oil bottle), 2-tier tub-hugging step stool,
                                exact Y=3.80m Terrace_Tub_Water disc ([0,1] UVMap), and
                                concealed underwater Emissive_Tub_LED ring.
  2. Danish Slatted Teak      — Deck_Lounge_Chair_West, Deck_Lounge_Chair_East, and
     Outdoor Lounge Chairs      Terrace_Lounge_Chair: splayed tapered compass teak legs,
                                mortised stretchers, slatted seat deck, 7 curved ergonomic
                                chamfered backrest slats, sculpted lofted paddle armrests,
                                and plump oatmeal-bouclé cushions with ivory edge piping.
  3. Outdoor Tables & Lantern — Deck_Round_Stone_Table (24-flute honed travertine drum
                                pedestal + basalt/brass shadow collar + bullnose stone top),
                                Deck_Table_Lantern (+ Deck_Lantern_Glass + Emissive_Deck_Lantern
                                + 2 matching stoneware coffee mugs on teak coasters), and
                                Terrace_Side_Table (18-flute Hinoki spa drum + travertine top
                                + rolled waffle towel, matcha bowl & brass tea-light lantern).
  4. Prop_Weather_Station     — Machined anodized-charcoal & brushed-brass meteorological
                                totem: weighted tapered basalt plinth collar, 6-plate
                                louvered Stevenson solar radiation shield, cantilevered
                                brass-rimmed rain-gauge funnel, aerodynamic wind-vane arrow,
                                glowing Emissive_Weather_Ring, and hollowed 3-cup spinning
                                Prop_Weather_Anemometer at exact pivot [-4.55, 1.52, 4.55].

Coordinate convention:
    Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front].
"""

from __future__ import annotations

import json
import math
import os
import sys
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

_SCRIPT_DIR = str(Path(__file__).resolve().parent)
if _SCRIPT_DIR not in sys.path:
    sys.path.insert(0, _SCRIPT_DIR)

from build_interior import (  # noqa: E402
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
# Extra Calibrated Luxury Materials (Zero New Texture Bloat)
# ---------------------------------------------------------------------------


def _get_outdoor_materials(pal: dict[str, bpy.types.Material]) -> dict[str, bpy.types.Material]:
    """Resolve v3 palette materials with clean fallbacks reusing existing packed micro-maps."""
    walnut_n = bpy.data.images.get("Tex_WalnutInterior_Normal")
    walnut_r = bpy.data.images.get("Tex_WalnutInterior_Rough")
    brass_n = bpy.data.images.get("Tex_BrushedBrass_Normal")
    brass_r = bpy.data.images.get("Tex_BrushedBrass_Rough")

    teak_outdoor = pal.get("teak_outdoor")
    if teak_outdoor is None:
        teak_outdoor = _make_pbr_material(
            "Mat_Int_Teak_Outdoor",
            "#7c5636",
            roughness=0.46,
            coat=0.14,
            coat_roughness=0.34,
            specular_ior=0.46,
            normal_img=walnut_n,
            normal_strength=0.40,
            rough_img=walnut_r,
        )

    travertine = pal.get("travertine")
    if travertine is None:
        travertine = _make_pbr_material(
            "Mat_Int_Honed_Travertine",
            "#d6cec1",
            roughness=0.42,
            specular_ior=0.46,
        )

    bronze_blackened = pal.get("bronze_blackened")
    if bronze_blackened is None:
        bronze_blackened = _make_pbr_material(
            "Mat_Int_Bronze_Blackened",
            "#27201b",
            roughness=0.32,
            metallic=0.88,
            specular_ior=0.56,
            normal_img=brass_n,
            normal_strength=0.22,
            rough_img=brass_r,
        )

    amber_apothecary = _make_pbr_material(
        "Mat_Int_Amber_Apothecary",
        "#7c340e",
        roughness=0.07,
        coat=0.85,
        coat_roughness=0.05,
        specular_ior=0.72,
    )

    matcha_tea = _make_pbr_material(
        "Mat_Int_Matcha_Tea",
        "#486933",
        roughness=0.24,
        coat=0.52,
        coat_roughness=0.14,
        specular_ior=0.50,
    )

    stoneware_clay_rim = _make_pbr_material(
        "Mat_Int_Stoneware_Clay",
        "#8f7a65",
        roughness=0.78,
        specular_ior=0.34,
    )

    return {
        "teak_outdoor": teak_outdoor,
        "travertine": travertine,
        "bronze_blackened": bronze_blackened,
        "amber_apothecary": amber_apothecary,
        "matcha_tea": matcha_tea,
        "stoneware_clay": stoneware_clay_rim,
    }


# ---------------------------------------------------------------------------
# High-Craft BMesh Sculpting Primitives
# ---------------------------------------------------------------------------


def _finalize_sculpted_object(
    bm: bmesh.types.BMesh,
    name: str,
    materials: list[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    location: Vector | tuple[float, float, float] = (0.0, 0.0, 0.0),
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
    sharp_angle_deg: float = 52.0,
    uv_scale: float = 1.0,
) -> bpy.types.Object:
    """Split crisp architectural creases (> sharp_angle_deg) while keeping curved
    sculpted surfaces silky-smooth in both Cycles and WebGL2 glTF.
    """
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if sharp_angle_deg > 0.0:
        thresh = math.radians(sharp_angle_deg)
        sharp_edges = [
            e
            for e in bm.edges
            if len(e.link_faces) == 2 and e.calc_face_angle(0.0) > thresh
        ]
        if sharp_edges:
            bmesh.ops.split_edges(bm, edges=sharp_edges)

    obj = _bmesh_to_object(
        bm,
        name,
        materials,
        parent,
        location=location,
        rotation=rotation,
        smooth=True,
        ensure_uv=False,
    )
    _apply_box_uv(obj.data, scale=uv_scale)
    _set_smooth(obj.data, True)
    obj.data.update()
    return obj


def _bm_add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    *,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    segments: int = 24,
    mat_idx: int = 0,
    close_loop: bool = False,
    cap_bottom: bool = False,
    cap_top: bool = False,
    flute_n: int = 0,
    flute_amp: float = 0.0,
    flute_z_range: tuple[float, float] | None = None,
) -> list[bmesh.types.BMFace]:
    """Revolve a 2D (radius, z) profile around local +Z with optional architectural fluting."""
    prev_faces = set(bm.faces)
    rings: list[list[bmesh.types.BMVert]] = []

    for r_base, z_val in profile_rz:
        ring: list[bmesh.types.BMVert] = []
        apply_flute = flute_n > 0 and abs(flute_amp) > 1e-6 and r_base > 1e-5
        if apply_flute and flute_z_range is not None:
            fz0, fz1 = flute_z_range
            if z_val < fz0 - 1e-5 or z_val > fz1 + 1e-5:
                apply_flute = False
        for i in range(segments):
            ang = (2.0 * math.pi * i) / segments
            rad = r_base
            if apply_flute:
                rad = max(0.002, r_base + flute_amp * math.cos(flute_n * ang))
            ring.append(bm.verts.new((math.cos(ang) * rad, math.sin(ang) * rad, z_val)))
        rings.append(ring)

    n_rings = len(rings)
    pair_count = n_rings if close_loop else n_rings - 1
    for ri in range(pair_count):
        r0 = rings[ri]
        r1 = rings[(ri + 1) % n_rings]
        for i in range(segments):
            j = (i + 1) % segments
            try:
                bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            except ValueError:
                pass

    if cap_bottom and not close_loop and n_rings > 0:
        try:
            bm.faces.new(list(reversed(rings[0])))
        except ValueError:
            pass

    if cap_top and not close_loop and n_rings > 0:
        try:
            bm.faces.new(rings[-1])
        except ValueError:
            pass

    new_fs = [f for f in bm.faces if f not in prev_faces]
    all_v = list({v for f in new_fs for v in f.verts})
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=all_v)
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _bm_add_swept_tube(
    bm: bmesh.types.BMesh,
    points: Sequence[Vector | tuple[float, float, float]],
    radii: float | Sequence[float],
    *,
    segments: int = 8,
    mat_idx: int = 0,
    cap_ends: bool = True,
    closed: bool = False,
    aspect_xy: tuple[float, float] = (1.0, 1.0),
) -> list[bmesh.types.BMFace]:
    """Sweep a smooth parallel-transport circular/elliptical tube along a 3D path."""
    pts = [Vector(p) for p in points]
    n_pts = len(pts)
    if n_pts < 2:
        return []
    if isinstance(radii, (int, float)):
        r_list = [float(radii)] * n_pts
    else:
        r_list = [float(r) for r in radii]
        if len(r_list) != n_pts:
            raise ValueError("radii sequence length must match points length")

    prev_faces = set(bm.faces)
    tangents: list[Vector] = []
    for i in range(n_pts):
        if closed:
            t = pts[(i + 1) % n_pts] - pts[(i - 1) % n_pts]
        elif i == 0:
            t = pts[1] - pts[0]
        elif i == n_pts - 1:
            t = pts[-1] - pts[-2]
        else:
            t = pts[i + 1] - pts[i - 1]
        if t.length < 1e-7:
            t = Vector((0.0, 0.0, 1.0))
        else:
            t.normalize()
        tangents.append(t)

    t0 = tangents[0]
    ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.92 else Vector((1.0, 0.0, 0.0))
    n_vec = t0.cross(ref).normalized()
    b_vec = t0.cross(n_vec).normalized()

    rings: list[list[bmesh.types.BMVert]] = []
    ax, ay = aspect_xy
    for i in range(n_pts):
        ti = tangents[i]
        if i > 0:
            q = tangents[i - 1].rotation_difference(ti)
            n_vec = (q @ n_vec).normalized()
            n_vec = n_vec - ti * n_vec.dot(ti)
            if n_vec.length < 1e-6:
                ref = Vector((0.0, 0.0, 1.0)) if abs(ti.z) < 0.92 else Vector((1.0, 0.0, 0.0))
                n_vec = ti.cross(ref).normalized()
            else:
                n_vec.normalize()
            b_vec = ti.cross(n_vec).normalized()

        rad = r_list[i]
        ring: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = (2.0 * math.pi * s) / segments
            offset = n_vec * (math.cos(ang) * rad * ax) + b_vec * (math.sin(ang) * rad * ay)
            ring.append(bm.verts.new(pts[i] + offset))
        rings.append(ring)

    n_spans = n_pts if closed else n_pts - 1
    for i in range(n_spans):
        r0 = rings[i]
        r1 = rings[(i + 1) % n_pts]
        for s in range(segments):
            sn = (s + 1) % segments
            try:
                bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            except ValueError:
                pass

    if cap_ends and not closed:
        try:
            bm.faces.new(list(reversed(rings[0])))
        except ValueError:
            pass
        try:
            bm.faces.new(rings[-1])
        except ValueError:
            pass

    new_fs = [f for f in bm.faces if f not in prev_faces]
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _bm_add_lofted_sections(
    bm: bmesh.types.BMesh,
    sections: Sequence[Sequence[Vector | tuple[float, float, float]]],
    *,
    mat_idx: int = 0,
    cap_ends: bool = True,
) -> list[bmesh.types.BMFace]:
    """Loft a sequence of equal-length 3D cross-section loops into a manifold solid."""
    if len(sections) < 2:
        return []
    prev_faces = set(bm.faces)
    rings = [[bm.verts.new(Vector(p)) for p in sec] for sec in sections]
    n_ring = len(rings[0])

    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(n_ring):
            sn = (s + 1) % n_ring
            try:
                bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            except ValueError:
                pass

    if cap_ends:
        try:
            bm.faces.new(list(reversed(rings[0])))
        except ValueError:
            pass
        try:
            bm.faces.new(rings[-1])
        except ValueError:
            pass

    new_fs = [f for f in bm.faces if f not in prev_faces]
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _chamfered_rect_2d(w: float, h: float, c: float) -> list[tuple[float, float]]:
    """Return 8-point CCW chamfered rectangle centered at (0, 0)."""
    hw, hh = w * 0.5, h * 0.5
    ch = min(c, hw * 0.45, hh * 0.45)
    return [
        (-hw + ch, -hh),
        (+hw - ch, -hh),
        (+hw, -hh + ch),
        (+hw, +hh - ch),
        (+hw - ch, +hh),
        (-hw + ch, +hh),
        (-hw, +hh - ch),
        (-hw, -hh + ch),
    ]


def _soft_hex_rect_2d(w: float, h: float) -> list[tuple[float, float]]:
    """Return 6-point softly contoured horizontal slat/armrest section centered at (0, 0)."""
    hw, hh = w * 0.5, h * 0.5
    return [
        (-hw * 0.72, -hh),
        (+hw * 0.72, -hh),
        (+hw, 0.0),
        (+hw * 0.72, +hh),
        (-hw * 0.72, +hh),
        (-hw, 0.0),
    ]


def _bm_add_coopered_stave(
    bm: bmesh.types.BMesh,
    r_inner: float,
    r_outer: float,
    z0: float,
    z1: float,
    ang_center: float,
    half_ang: float,
    *,
    seam_gap: float = 0.0022,
    chamfer: float = 0.0032,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a single chamfered trapezoidal Hinoki cedar coopered barrel stave (20 tris)."""
    # Inner chord overlaps adjacent stave by 0.5mm for 100% light-tight waterproof joinery,
    # while outer chord preserves a crisp 2.2mm dark coopered V-groove shadow seam.
    w_in = max(0.016, 2.0 * r_inner * math.sin(half_ang) + 0.0010)
    w_out = max(0.018, 2.0 * r_outer * math.sin(half_ang) - seam_gap)
    ch = min(chamfer, w_out * 0.16, (r_outer - r_inner) * 0.22)

    # 6-point cross section: chamfered exterior corners (crisp V-groove shadows) + tight mitered inner wall
    prof_uv = [
        (r_inner, -w_in * 0.5),
        (r_outer - ch, -w_out * 0.5),
        (r_outer, -w_out * 0.5 + ch),
        (r_outer, +w_out * 0.5 - ch),
        (r_outer - ch, +w_out * 0.5),
        (r_inner, +w_in * 0.5),
    ]

    ca, sa = math.cos(ang_center), math.sin(ang_center)

    def _to_3d(u: float, v: float, z: float) -> Vector:
        return Vector((u * ca - v * sa, u * sa + v * ca, z))

    sec_bot = [_to_3d(u, v, z0) for u, v in prof_uv]
    sec_top = [_to_3d(u, v, z1) for u, v in prof_uv]
    return _bm_add_lofted_sections(bm, [sec_bot, sec_top], mat_idx=mat_idx, cap_ends=True)


def _bm_add_sculpted_cushion(
    bm: bmesh.types.BMesh,
    width: float,
    depth: float,
    thickness: float,
    *,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    piping_mat_idx: int | None = None,
    nu: int = 5,
    nv: int = 4,
    crown: float = 0.017,
    corner_r: float = 0.050,
    piping_r: float = 0.0040,
) -> list[bmesh.types.BMFace]:
    """Create a plump Scandinavian outdoor cushion with bullnose side walls, organic
    crown dome, and optional tailored perimeter piping cord around top seam.
    Local coords: X=width, Y=depth, Z=thickness (centered at 0).
    """
    prev_faces = set(bm.faces)
    hw = width * 0.5
    hd = depth * 0.5
    ht = thickness * 0.5
    cr = min(corner_r, hw * 0.35, hd * 0.35)

    def _rounded_xy(u: float, v: float) -> tuple[float, float]:
        x = u * hw
        y = v * hd
        ax, ay = abs(x), abs(y)
        ix, iy = hw - cr, hd - cr
        if ax > ix and ay > iy:
            dx = (ax - ix) / cr
            dy = (ay - iy) / cr
            rad = math.hypot(dx, dy)
            if rad > 1.0:
                ax = ix + (dx / rad) * cr
                ay = iy + (dy / rad) * cr
                x = math.copysign(ax, x)
                y = math.copysign(ay, y)
        return x, y

    def _dome_z(u: float, v: float) -> float:
        eu = max(0.0, math.cos(u * math.pi * 0.5))
        ev = max(0.0, math.cos(v * math.pi * 0.5))
        d = (eu ** 0.58) * (ev ** 0.58)
        ripple = 1.0 + 0.03 * math.sin(u * 3.1 + v * 2.4)
        return crown * d * ripple

    top_grid: list[list[bmesh.types.BMVert]] = []
    bot_grid: list[list[bmesh.types.BMVert]] = []

    for j in range(nv + 1):
        v = -1.0 + 2.0 * (j / nv)
        t_row: list[bmesh.types.BMVert] = []
        b_row: list[bmesh.types.BMVert] = []
        for i in range(nu + 1):
            u = -1.0 + 2.0 * (i / nu)
            px, py = _rounded_xy(u, v)
            dz = _dome_z(u, v)
            edge_k = max(abs(u), abs(v))
            tuck = 0.008 * (edge_k ** 4)
            t_row.append(bm.verts.new((px, py, +(ht - tuck + dz))))
            b_row.append(bm.verts.new((px, py, -(ht - tuck + dz * 0.40))))
        top_grid.append(t_row)
        bot_grid.append(b_row)

    for j in range(nv):
        for i in range(nu):
            bm.faces.new((top_grid[j][i], top_grid[j][i + 1], top_grid[j + 1][i + 1], top_grid[j + 1][i]))
            bm.faces.new((bot_grid[j][i], bot_grid[j + 1][i], bot_grid[j + 1][i + 1], bot_grid[j][i + 1]))

    perim_top: list[bmesh.types.BMVert] = []
    perim_bot: list[bmesh.types.BMVert] = []
    for i in range(nu):
        perim_top.append(top_grid[0][i])
        perim_bot.append(bot_grid[0][i])
    for j in range(nv):
        perim_top.append(top_grid[j][nu])
        perim_bot.append(bot_grid[j][nu])
    for i in range(nu, 0, -1):
        perim_top.append(top_grid[nv][i])
        perim_bot.append(bot_grid[nv][i])
    for j in range(nv, 0, -1):
        perim_top.append(top_grid[j][0])
        perim_bot.append(bot_grid[j][0])

    perim_mid: list[bmesh.types.BMVert] = []
    for vt, vb in zip(perim_top, perim_bot):
        mid = (vt.co + vb.co) * 0.5
        radial = Vector((mid.x, mid.y, 0.0))
        if radial.length > 1e-5:
            radial.normalize()
        perim_mid.append(bm.verts.new(mid + radial * 0.0075))

    n_p = len(perim_top)
    for k in range(n_p):
        kn = (k + 1) % n_p
        bm.faces.new((perim_bot[k], perim_bot[kn], perim_mid[kn], perim_mid[k]))
        bm.faces.new((perim_mid[k], perim_mid[kn], perim_top[kn], perim_top[k]))

    cushion_fs = [f for f in bm.faces if f not in prev_faces]
    for f in cushion_fs:
        f.material_index = mat_idx

    if piping_mat_idx is not None:
        pipe_pts: list[Vector] = []
        for vt in perim_top:
            pt = vt.co
            rdir = Vector((pt.x, pt.y, 0.0))
            if rdir.length > 1e-5:
                rdir.normalize()
            pipe_pts.append(pt + rdir * 0.002 + Vector((0.0, 0.0, 0.001)))
        _bm_add_swept_tube(
            bm,
            pipe_pts,
            piping_r,
            segments=4,
            mat_idx=piping_mat_idx,
            cap_ends=False,
            closed=True,
        )

    all_new_fs = [f for f in bm.faces if f not in prev_faces]
    all_v = list({v for f in all_new_fs for v in f.verts})
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=all_v)
    return all_new_fs


# ---------------------------------------------------------------------------
# 1. Masterpiece 36-Stave Coopered Hinoki Soaking Tub (Prop_Terrace_Tub)
# ---------------------------------------------------------------------------


def _build_sculpted_terrace_tub(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    extra_mats: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Build masterpiece 36-stave coopered Hinoki soaking tub at exact pivot [-3.44, 3.28, -2.22]."""
    pivot = _get_prop_pivot(layout, "Prop_Terrace_Tub", (-3.44, 3.28, -2.22))
    root = _create_empty("Prop_Terrace_Tub", pivot, groups["Cabin_Static"])

    r_outer = 0.520
    r_inner = 0.464
    tub_h = 0.640  # Rim crown at exact Y = 3.28 + 0.640 = 3.920m
    water_z = 3.80 - pivot[1]  # +0.520m -> exact Y = 3.80m

    bm = bmesh.new()
    mats = [
        pal["hinoki_cedar"],              # 0 - dry warm Hinoki cedar staves, rim, caddy, step stool
        pal["hinoki_wet"],                # 1 - wet submerged Hinoki floor, duckboard, curved bench
        extra_mats["bronze_blackened"],   # 2 - riveted blackened-bronze tension hoops
        pal["brass"],                     # 3 - brushed brass turnbuckles, gooseneck spout, valves, drain
        pal["linen_ivory"],               # 4 - folded cream waffle spa towel
        pal["ceramic_dark"],              # 5 - handmade dark-stoneware kyusu teapot & teacup
        extra_mats["amber_apothecary"],   # 6 - glossy amber glass hinoki essential-oil bottle
        pal["steel_black"],               # 7 - drainage plinth ring, oil bottle dropper cap
        extra_mats["matcha_tea"],         # 8 - warm Japanese sencha/matcha tea in teacup
    ]

    # 1. Recessed blackened-steel drainage plinth ring (flush at local z = 0.000m -> Y = 3.28m)
    _bm_add_cylinder(bm, 0.490, 0.494, 0.022, center=(0.0, 0.0, 0.011), segments=20, mat_idx=7)

    # 2. Submerged wet-Hinoki inner floor base slab (z: 0.022..0.064m)
    _bm_add_cylinder(bm, r_inner + 0.008, r_inner + 0.008, 0.042, center=(0.0, 0.0, 0.043), segments=20, mat_idx=1)

    # 3. 36 individually chamfered vertical coopered Hinoki cedar staves (z: 0.004..0.618m)
    n_staves = 36
    half_ang = math.pi / n_staves
    for i in range(n_staves):
        ang = (2.0 * math.pi * i) / n_staves
        _bm_add_coopered_stave(
            bm,
            r_inner=r_inner,
            r_outer=r_outer,
            z0=0.004,
            z1=0.618,
            ang_center=ang,
            half_ang=half_ang,
            seam_gap=0.0022,
            chamfer=0.0032,
            mat_idx=0,
        )

    # 4. Sculpted contoured overhanging rounded top rim (z: 0.608..0.640m, r: 0.454..0.535m)
    rim_profile = [
        (0.464, 0.608),
        (0.454, 0.621),
        (0.462, 0.637),
        (0.495, 0.640),
        (0.527, 0.637),
        (0.535, 0.623),
        (0.520, 0.608),
    ]
    _bm_add_lathe(bm, rim_profile, segments=36, mat_idx=0, close_loop=True)

    # 5. 2 Blackened-bronze riveted tension hoops + sculpted brass turnbuckle lugs, rods & hex nuts
    lug_ang = math.radians(160.0)  # WNW side: showcased cleanly in 05_terrace_foliage_closeup, inside footprint!
    ca_l, sa_l = math.cos(lug_ang), math.sin(lug_ang)
    rad_v = Vector((ca_l, sa_l, 0.0))
    tan_v = Vector((-sa_l, ca_l, 0.0))

    for hz in (0.165, 0.465):
        hoop_prof = [
            (r_outer - 0.001, hz - 0.013),
            (r_outer + 0.0060, hz - 0.011),
            (r_outer + 0.0060, hz + 0.011),
            (r_outer - 0.001, hz + 0.013),
        ]
        _bm_add_lathe(bm, hoop_prof, segments=36, mat_idx=2, close_loop=True)

        # 8 low-profile forged bronze rivets spaced cleanly around each tension hoop
        for ri in range(8):
            rang = (2.0 * math.pi * ri) / 8.0 + math.radians(22.5)
            if abs(((rang - lug_ang + math.pi) % (2.0 * math.pi)) - math.pi) < math.radians(18.0):
                continue
            rx = math.cos(rang) * (r_outer + 0.0066)
            ry = math.sin(rang) * (r_outer + 0.0066)
            _bm_add_cylinder(
                bm, 0.0046, 0.0028, 0.0034,
                center=(rx, ry, hz),
                rot=(0.0, math.radians(90.0), rang),
                segments=4, mat_idx=2,
            )

        # Sculpted brushed-brass turnbuckle tension lugs + threaded rod + hex nuts at lug_ang
        for sign in (-1.0, +1.0):
            lug_pos = rad_v * (r_outer + 0.012) + tan_v * (sign * 0.024) + Vector((0.0, 0.0, hz))
            _bm_add_box(
                bm, (0.022, 0.015, 0.030),
                center=tuple(lug_pos),
                rot=(0.0, 0.0, lug_ang),
                mat_idx=3,
            )
            nut_pos = rad_v * (r_outer + 0.014) + tan_v * (sign * 0.036) + Vector((0.0, 0.0, hz))
            _bm_add_cylinder(
                bm, 0.0095, 0.0095, 0.009,
                center=tuple(nut_pos),
                rot=(math.radians(90.0), 0.0, lug_ang),
                segments=6, mat_idx=3,
            )
        rod_p0 = rad_v * (r_outer + 0.014) - tan_v * 0.045 + Vector((0.0, 0.0, hz))
        rod_p1 = rad_v * (r_outer + 0.014) + tan_v * 0.045 + Vector((0.0, 0.0, hz))
        _bm_add_tube(bm, rod_p0, rod_p1, 0.0046, segments=6, mat_idx=3)

    # 6. Submerged Curved Arc Hinoki Soaking Bench (NW quadrant, ang 92..208 deg, z = 0.295m)
    bench_z = 0.295
    arc_steps = 5
    a0, a1 = math.radians(92.0), math.radians(208.0)
    for r_s0, r_s1 in ((0.245, 0.308), (0.314, 0.382), (0.388, 0.460)):
        secs: list[list[Vector]] = []
        for k in range(arc_steps + 1):
            ang = a0 + (a1 - a0) * (k / arc_steps)
            ca, sa = math.cos(ang), math.sin(ang)
            prof_u = [
                (r_s0, bench_z - 0.016),
                (r_s1, bench_z - 0.016),
                (r_s1, bench_z + 0.016),
                (r_s0, bench_z + 0.016),
            ]
            secs.append([Vector((u * ca, u * sa, zz)) for u, zz in prof_u])
        _bm_add_lofted_sections(bm, secs, mat_idx=1, cap_ends=True)

    leg_h = (bench_z - 0.016) - 0.064
    for bang_deg in (104.0, 150.0, 196.0):
        bang = math.radians(bang_deg)
        lx, ly = math.cos(bang) * 0.355, math.sin(bang) * 0.355
        _bm_add_box(
            bm, (0.20, 0.032, leg_h),
            center=(lx, ly, 0.064 + leg_h * 0.5),
            rot=(0.0, 0.0, bang),
            mat_idx=1,
        )

    # 7. Slatted Bottom Foot Duckboard + Brushed-Brass Floor Drain Grate (SE footwell floor)
    duck_ang = math.radians(-45.0)
    duck_rot = Euler((0.0, 0.0, duck_ang), "XYZ").to_matrix()
    for bx_local in (-0.12, +0.12):
        bp = duck_rot @ Vector((0.08, bx_local, 0.070))
        _bm_add_box(bm, (0.34, 0.022, 0.012), center=tuple(bp), rot=(0.0, 0.0, duck_ang), mat_idx=1)
    for sr, slen in ((-0.075, 0.40), (-0.025, 0.46), (+0.025, 0.48), (+0.075, 0.46), (+0.125, 0.40), (+0.175, 0.32)):
        sp = duck_rot @ Vector((sr + 0.14, 0.0, 0.082))
        _bm_add_box(bm, (0.038, slen, 0.012), center=tuple(sp), rot=(0.0, 0.0, duck_ang), mat_idx=1)

    dr_x, dr_y = 0.035, -0.035
    _bm_add_hollow_ring(bm, 0.034, 0.044, 0.008, center=(dr_x, dr_y, 0.068), segments=14, mat_idx=3)
    _bm_add_cylinder(bm, 0.034, 0.034, 0.003, center=(dr_x, dr_y, 0.065), segments=14, mat_idx=7)
    for gi in (-0.018, 0.0, +0.018):
        glen = 2.0 * math.sqrt(max(0.0001, 0.034 * 0.034 - gi * gi))
        _bm_add_box(bm, (glen, 0.005, 0.004), center=(dr_x, dr_y + gi, 0.070), rot=(0.0, 0.0, duck_ang), mat_idx=3)

    # 8. Sculpted Japanese Curved Gooseneck Brushed-Brass Bath Filler & Dual Cross-Handle Valves
    # Positioned cleanly on East rim (ang = 12 deg) with generous clearance from NW bath caddy & SE step!
    sp_ang = math.radians(12.0)
    ca_s, sa_s = math.cos(sp_ang), math.sin(sp_ang)
    r_rim_mid = 0.496
    sp_base = Vector((ca_s * r_rim_mid, sa_s * r_rim_mid, tub_h))
    in_dir = Vector((-ca_s, -sa_s, 0.0))
    tan_s = Vector((-sa_s, ca_s, 0.0))

    # Brushed-brass deck escutcheon plate resting flush on rim top (z = 0.640..0.649m)
    _bm_add_box(
        bm, (0.048, 0.195, 0.009),
        center=tuple(sp_base + Vector((0.0, 0.0, 0.0045))),
        rot=(0.0, 0.0, sp_ang),
        mat_idx=3,
    )
    _bm_add_cylinder(bm, 0.019, 0.015, 0.024, center=tuple(sp_base + Vector((0.0, 0.0, 0.020))), segments=10, mat_idx=3)

    # Smooth curved Japanese gooseneck spout (13-point graceful shepherd's-crook arch)
    gooseneck_pts: list[Vector] = [
        sp_base + Vector((0.0, 0.0, 0.026)),
        sp_base + Vector((0.0, 0.0, 0.088)),
    ]
    gooseneck_rads: list[float] = [0.0105, 0.0098]
    arch_r = 0.072
    arch_center = sp_base + in_dir * arch_r + Vector((0.0, 0.0, 0.118))
    for k in range(9):
        th = math.radians(168.0) * (k / 8.0)
        p = arch_center - in_dir * (arch_r * math.cos(th)) + Vector((0.0, 0.0, arch_r * math.sin(th)))
        gooseneck_pts.append(p)
        gooseneck_rads.append(0.0096 - 0.0010 * (k / 8.0))
    tip_dir = (gooseneck_pts[-1] - gooseneck_pts[-2]).normalized()
    gooseneck_pts.append(gooseneck_pts[-1] + tip_dir * 0.018)
    gooseneck_rads.append(0.0112)
    _bm_add_swept_tube(bm, gooseneck_pts, gooseneck_rads, segments=8, mat_idx=3, cap_ends=True)

    # Dual cross-handle hot/cold thermostatic valves flanking the gooseneck spout
    for side in (-1.0, +1.0):
        vc = sp_base + tan_s * (side * 0.068)
        _bm_add_cylinder(bm, 0.015, 0.012, 0.026, center=tuple(vc + Vector((0.0, 0.0, 0.021))), segments=8, mat_idx=3)
        _bm_add_cylinder(bm, 0.009, 0.009, 0.022, center=tuple(vc + Vector((0.0, 0.0, 0.043))), segments=8, mat_idx=3)
        hz_val = vc.z + 0.047
        base_yaw = sp_ang + math.radians(22.0 * side)
        for spk in range(4):
            ang_spk = base_yaw + spk * (math.pi * 0.5)
            d_spk = Vector((math.cos(ang_spk), math.sin(ang_spk), 0.0))
            p_start = Vector((vc.x, vc.y, hz_val)) + d_spk * 0.007
            p_end = Vector((vc.x, vc.y, hz_val)) + d_spk * 0.029
            _bm_add_tube(bm, p_start, p_end, 0.0032, segments=4, mat_idx=3)
            _bm_add_sphere(bm, 0.0046, center=tuple(p_end), u_segments=5, v_segments=3, mat_idx=3)

    # 9. Hinoki Wooden Bath Caddy Tray (NW chord offset d=0.215m, resting at z=0.642 -> Y=3.922m)
    ux = Vector((0.70710678, 0.70710678, 0.0))
    uy = Vector((-0.70710678, 0.70710678, 0.0))
    caddy_rot_z = math.radians(45.0)
    caddy_center = uy * 0.215
    caddy_z0 = tub_h + 0.002  # Exact Y = 3.922m
    caddy_len = 0.940         # Custom-fitted flush to outer rim contour
    caddy_w = 0.152
    caddy_thick = 0.018
    caddy_top_z = caddy_z0 + caddy_thick

    def _caddy_pt(lx: float, ly: float, lz: float) -> tuple[float, float, float]:
        p = caddy_center + ux * lx + uy * ly + Vector((0.0, 0.0, lz))
        return (p.x, p.y, p.z)

    for sly in (-0.050, 0.0, +0.050):
        _bm_add_box(
            bm, (caddy_len, 0.044, caddy_thick),
            center=_caddy_pt(0.0, sly, caddy_z0 + caddy_thick * 0.5),
            rot=(0.0, 0.0, caddy_rot_z),
            mat_idx=0,
        )
    for side in (-1.0, +1.0):
        _bm_add_box(
            bm, (0.60, 0.010, 0.010),
            center=_caddy_pt(0.0, side * (caddy_w * 0.48), caddy_top_z + 0.005),
            rot=(0.0, 0.0, caddy_rot_z),
            mat_idx=0,
        )
        _bm_add_box(
            bm, (0.024, caddy_w * 0.86, 0.016),
            center=_caddy_pt(side * 0.375, 0.0, caddy_z0 - 0.008),
            rot=(0.0, 0.0, caddy_rot_z),
            mat_idx=0,
        )

    # 9a. Folded cream waffle spa towel on SW end of caddy
    tw_w, tw_d, tw_h = 0.175, 0.122, 0.036
    _bm_add_sculpted_cushion(
        bm, tw_w, tw_d, tw_h * 0.52,
        center=_caddy_pt(-0.22, 0.0, caddy_top_z + tw_h * 0.25),
        rot=(0.0, 0.0, caddy_rot_z + math.radians(3.0)),
        mat_idx=4, piping_mat_idx=None, nu=3, nv=2, crown=0.004, corner_r=0.018,
    )
    _bm_add_sculpted_cushion(
        bm, tw_w * 0.96, tw_d * 0.96, tw_h * 0.52,
        center=_caddy_pt(-0.22, 0.0, caddy_top_z + tw_h * 0.72),
        rot=(0.0, 0.0, caddy_rot_z + math.radians(1.0)),
        mat_idx=4, piping_mat_idx=None, nu=3, nv=2, crown=0.005, corner_r=0.018,
    )

    # 9b. Handmade dark-stoneware Japanese kyusu teapot + teacup
    tp_pos = _caddy_pt(0.00, 0.008, caddy_top_z)
    kyusu_profile = [
        (0.026, 0.000),
        (0.044, 0.020),
        (0.046, 0.038),
        (0.036, 0.054),
        (0.026, 0.064),
        (0.009, 0.074),
        (0.001, 0.082),
    ]
    _bm_add_lathe(bm, kyusu_profile, center=tp_pos, segments=12, mat_idx=5, cap_bottom=True)
    tp_v = Vector(tp_pos)
    spout_dir = (-ux * 0.85 - uy * 0.52).normalized()
    handle_dir = (-uy * 0.85 + ux * 0.52).normalized()
    _bm_add_swept_tube(
        bm,
        [
            tp_v + spout_dir * 0.038 + Vector((0.0, 0.0, 0.028)),
            tp_v + spout_dir * 0.060 + Vector((0.0, 0.0, 0.042)),
            tp_v + spout_dir * 0.074 + Vector((0.0, 0.0, 0.058)),
        ],
        [0.011, 0.0075, 0.0052], segments=5, mat_idx=5, cap_ends=True,
    )
    _bm_add_swept_tube(
        bm,
        [
            tp_v + handle_dir * 0.038 + Vector((0.0, 0.0, 0.036)),
            tp_v + handle_dir * 0.074 + Vector((0.0, 0.0, 0.041)),
            tp_v + handle_dir * 0.100 + Vector((0.0, 0.0, 0.044)),
        ],
        [0.0072, 0.0092, 0.0082], segments=5, mat_idx=5, cap_ends=True,
    )

    cup_pos = _caddy_pt(0.125, -0.012, caddy_top_z)
    cup_profile = [
        (0.018, 0.000),
        (0.026, 0.018),
        (0.028, 0.052),
        (0.023, 0.052),
        (0.022, 0.043),
    ]
    _bm_add_lathe(bm, cup_profile, center=cup_pos, segments=10, mat_idx=5, cap_bottom=True)
    _bm_add_cylinder(
        bm, 0.0235, 0.0235, 0.003,
        center=(cup_pos[0], cup_pos[1], cup_pos[2] + 0.045),
        segments=10, mat_idx=8,
    )

    # 9c. Tiny amber apothecary hinoki essential-oil bottle
    oil_pos = _caddy_pt(0.215, 0.014, caddy_top_z)
    oil_profile = [
        (0.015, 0.000),
        (0.0155, 0.042),
        (0.013, 0.049),
        (0.0075, 0.057),
    ]
    _bm_add_lathe(bm, oil_profile, center=oil_pos, segments=8, mat_idx=6, cap_bottom=True, cap_top=True)
    _bm_add_cylinder(bm, 0.0092, 0.0092, 0.011, center=(oil_pos[0], oil_pos[1], oil_pos[2] + 0.063), segments=8, mat_idx=7)
    _bm_add_cylinder(bm, 0.0052, 0.0040, 0.013, center=(oil_pos[0], oil_pos[1], oil_pos[2] + 0.075), segments=6, mat_idx=7)

    # 10. Upgraded 2-Tier Slatted Hinoki Entry Step-Stool tucked cleanly on SE side (ang = -45 deg)
    st_rad = Vector((0.70710678, -0.70710678, 0.0))
    st_tan = Vector((0.70710678, 0.70710678, 0.0))
    st_rot_z = math.radians(-45.0)

    def _st_pt(r_off: float, t_off: float, z_val: float) -> tuple[float, float, float]:
        p = st_rad * r_off + st_tan * t_off + Vector((0.0, 0.0, z_val))
        return (p.x, p.y, p.z)

    for r_sl in (0.542, 0.571, 0.600):
        _bm_add_box(
            bm, (0.025, 0.280, 0.020),
            center=_st_pt(r_sl, 0.0, 0.275),
            rot=(0.0, 0.0, st_rot_z),
            mat_idx=0,
        )
    for r_sl in (0.634, 0.668):
        _bm_add_box(
            bm, (0.028, 0.204, 0.020),
            center=_st_pt(r_sl, 0.0, 0.135),
            rot=(0.0, 0.0, st_rot_z),
            mat_idx=0,
        )
    for side in (-1.0, +1.0):
        _bm_add_box(bm, (0.024, 0.024, 0.266), center=_st_pt(0.540, side * 0.118, 0.133), rot=(0.0, 0.0, st_rot_z), mat_idx=0)
        _bm_add_box(bm, (0.024, 0.024, 0.266), center=_st_pt(0.600, side * 0.118, 0.133), rot=(0.0, 0.0, st_rot_z), mat_idx=0)
        _bm_add_box(bm, (0.084, 0.016, 0.026), center=_st_pt(0.570, side * 0.118, 0.252), rot=(0.0, 0.0, st_rot_z), mat_idx=0)
        _bm_add_box(bm, (0.084, 0.016, 0.020), center=_st_pt(0.570, side * 0.118, 0.068), rot=(0.0, 0.0, st_rot_z), mat_idx=0)
        _bm_add_box(bm, (0.022, 0.022, 0.126), center=_st_pt(0.668, side * 0.084, 0.063), rot=(0.0, 0.0, st_rot_z), mat_idx=0)
        _bm_add_box(bm, (0.072, 0.016, 0.024), center=_st_pt(0.634, side * 0.084, 0.112), rot=(0.0, 0.0, st_rot_z), mat_idx=0)
    _bm_add_box(bm, (0.016, 0.220, 0.022), center=_st_pt(0.570, 0.0, 0.068), rot=(0.0, 0.0, st_rot_z), mat_idx=0)

    _finalize_sculpted_object(bm, "Terrace_Tub_Body", mats, root, sharp_angle_deg=52.0, uv_scale=1.0)

    # 11. STRICTLY PRESERVED Direct Mesh Child: Terrace_Tub_Water at EXACT Y = 3.80m
    bm_w = bmesh.new()
    uv_layer = bm_w.loops.layers.uv.new("UVMap")
    r_water = r_inner + 0.004
    n_rings = 3
    n_seg = 36
    center_v = bm_w.verts.new((0.0, 0.0, water_z))
    rings: list[list[bmesh.types.BMVert]] = []
    for ri in range(1, n_rings + 1):
        rad = r_water * (ri / n_rings)
        row: list[bmesh.types.BMVert] = []
        for si in range(n_seg):
            ang = (2.0 * math.pi * si) / n_seg
            row.append(bm_w.verts.new((math.cos(ang) * rad, math.sin(ang) * rad, water_z)))
        rings.append(row)

    for si in range(n_seg):
        sj = (si + 1) % n_seg
        f = bm_w.faces.new((center_v, rings[0][si], rings[0][sj]))
        f.material_index = 0
    for ri in range(n_rings - 1):
        for si in range(n_seg):
            sj = (si + 1) % n_seg
            f = bm_w.faces.new((rings[ri][si], rings[ri + 1][si], rings[ri + 1][sj], rings[ri][sj]))
            f.material_index = 0

    for f in bm_w.faces:
        for loop in f.loops:
            co = loop.vert.co
            u = 0.5 + co.x / (2.0 * r_water)
            v = 0.5 + co.y / (2.0 * r_water)
            loop[uv_layer].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, v)))

    water_mesh = bpy.data.meshes.new("Terrace_Tub_Water")
    bm_w.to_mesh(water_mesh)
    bm_w.free()
    water_mesh.materials.append(pal["tub_water"])
    _set_smooth(water_mesh, True)
    water_mesh.update()
    water_obj = bpy.data.objects.new("Terrace_Tub_Water", water_mesh)
    water_obj.location = Vector((0.0, 0.0, 0.0))
    _link_object(water_obj, root)

    # 12. STRICTLY PRESERVED Concealed Underwater 2400K Amber LED Ring: Emissive_Tub_LED
    bm_led = bmesh.new()
    _bm_add_hollow_ring(
        bm_led, r_inner - 0.016, r_inner - 0.003, 0.014,
        center=(0.0, 0.0, 0.340),
        segments=28, mat_idx=0,
    )
    _bmesh_to_object(bm_led, "Emissive_Tub_LED", [pal["emissive_tub_amber"]], root, smooth=True)
    emissives.append("Emissive_Tub_LED")

    return root


# ---------------------------------------------------------------------------
# 2. Mid-Century Danish Slatted Teak Outdoor Lounge Chairs
# ---------------------------------------------------------------------------


def _build_danish_teak_lounge_chair(
    name: str,
    location_three: tuple[float, float, float],
    rot_z: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
    extra_mats: dict[str, bpy.types.Material],
    *,
    width: float = 0.62,
    depth: float = 0.64,
    height: float = 0.78,
) -> bpy.types.Object:
    """Sculpted mid-century Danish slatted teak outdoor lounge chair (Wegner/Mogensen craft).

    Local Blender coordinates before transform:
      -Y = front (+Z Three.js), +Y = back, +Z = up from exact floor z = 0.000m.
    """
    bm = bmesh.new()
    mats = [
        extra_mats["teak_outdoor"],  # 0 - oiled Scandinavian outdoor teak frame & slats
        pal["linen_oatmeal"],        # 1 - plump oatmeal-bouclé seat & lumbar cushions
        pal["linen_ivory"],          # 2 - tailored cushion edge piping
        pal["brass"],                # 3 - flush brass leg ferrules & mortise pin caps
    ]

    hw = width * 0.5
    hd = depth * 0.5
    x_leg = hw - 0.030
    x_foot_out = hw - 0.018

    y_front_foot = -hd + 0.024
    y_front_seat = -hd + 0.068
    y_front_arm = -hd + 0.060
    y_rear_foot = +hd - 0.020
    y_rear_seat = +hd - 0.145
    y_back_top = +hd - 0.022

    z_seat_f = 0.335
    z_seat_r = 0.282
    z_arm_f = 0.538
    z_arm_r = 0.506
    z_top = height

    # 1. Left & right compass teak frames
    for side in (-1.0, +1.0):
        xf = side * x_foot_out
        xl = side * x_leg

        # Brass floor glide ferrules flush at exact z = 0.000m
        _bm_add_cylinder(bm, 0.0135, 0.0145, 0.016, center=(xf, y_front_foot, 0.008), segments=8, mat_idx=3)
        _bm_add_cylinder(bm, 0.0135, 0.0145, 0.016, center=(xf, y_rear_foot, 0.008), segments=8, mat_idx=3)

        # Splayed tapered oval front leg
        fl_pts = [
            Vector((xf, y_front_foot, 0.012)),
            Vector((xl, y_front_seat, z_seat_f)),
            Vector((xl, y_front_arm, z_arm_f - 0.008)),
        ]
        _bm_add_swept_tube(
            bm, fl_pts, [0.014, 0.020, 0.016],
            segments=7, mat_idx=0, cap_ends=True, aspect_xy=(0.86, 1.12),
        )

        # Continuous splayed rear leg -> angled ergonomic backrest stile
        rl_pts = [
            Vector((xf, y_rear_foot, 0.012)),
            Vector((xl, y_rear_seat, z_seat_r)),
            Vector((xl, y_rear_seat + (y_back_top - y_rear_seat) * 0.46, z_arm_r)),
            Vector((xl, y_back_top, z_top - 0.014)),
        ]
        _bm_add_swept_tube(
            bm, rl_pts, [0.014, 0.021, 0.018, 0.014],
            segments=7, mat_idx=0, cap_ends=True, aspect_xy=(0.82, 1.18),
        )

        # Tapered side seat rail & lower mortised side stretcher
        rail_p0 = Vector((xl, y_front_seat - 0.005, z_seat_f - 0.014))
        rail_p1 = Vector((xl, y_rear_seat + 0.005, z_seat_r - 0.014))
        _bm_add_swept_tube(
            bm, [rail_p0, rail_p1], [0.017, 0.017],
            segments=6, mat_idx=0, cap_ends=True, aspect_xy=(0.70, 1.35),
        )
        st_y0 = y_front_foot + (y_front_seat - y_front_foot) * 0.40
        st_y1 = y_rear_foot + (y_rear_seat - y_rear_foot) * 0.45
        st_x0 = xf * 0.62 + xl * 0.38
        st_x1 = xf * 0.52 + xl * 0.48
        _bm_add_swept_tube(
            bm,
            [Vector((st_x0, st_y0, 0.140)), Vector((st_x1, st_y1, 0.128))],
            [0.0115, 0.0115],
            segments=6, mat_idx=0, cap_ends=True, aspect_xy=(0.80, 1.15),
        )

        # Smoothly contoured beveled Danish paddle armrest (5-station lofted soft-hex profile)
        arm_y_back = y_rear_seat + (y_back_top - y_rear_seat) * 0.46
        arm_stations = [
            (arm_y_back + 0.012, z_arm_r - 0.003, 0.017, 0.010),
            (0.02, (z_arm_r + z_arm_f) * 0.5 + 0.006, 0.025, 0.012),
            (y_front_arm + 0.015, z_arm_f + 0.004, 0.027, 0.0125),
            (y_front_arm - 0.024, z_arm_f + 0.002, 0.021, 0.0105),
            (y_front_arm - 0.040, z_arm_f - 0.004, 0.011, 0.0065),
        ]
        arm_secs: list[list[Vector]] = []
        for ay, az, ahw, aht in arm_stations:
            ring_2d = _soft_hex_rect_2d(ahw * 2.0, aht * 2.0)
            arm_secs.append([
                Vector((xl + px, ay, az + pz + (0.0022 if pz > 0 else 0.0)))
                for px, pz in ring_2d
            ])
        _bm_add_lofted_sections(bm, arm_secs, mat_idx=0, cap_ends=True)

        # Flush brass mortise pin cap at rear armrest-to-stile joint
        _bm_add_cylinder(
            bm, 0.0045, 0.0045, 0.005,
            center=(xl + side * 0.017, arm_y_back, z_arm_r),
            rot=(0.0, math.radians(90.0), 0.0),
            segments=6, mat_idx=3,
        )

    # 2. Cross-stretcher, Front/Rear Seat Aprons & 6 Slatted Teak Seat Deck Slats
    span_x = x_leg * 2.0
    _bm_add_swept_tube(bm, [Vector((-x_leg, 0.02, 0.134)), Vector((+x_leg, 0.02, 0.134))], 0.011, segments=6, mat_idx=0)
    _bm_add_swept_tube(
        bm,
        [Vector((-x_leg, y_front_seat, z_seat_f - 0.014)), Vector((+x_leg, y_front_seat, z_seat_f - 0.014))],
        0.016, segments=6, mat_idx=0, aspect_xy=(0.85, 1.25),
    )
    _bm_add_swept_tube(
        bm,
        [Vector((-x_leg, y_rear_seat, z_seat_r - 0.014)), Vector((+x_leg, y_rear_seat, z_seat_r - 0.014))],
        0.015, segments=6, mat_idx=0, aspect_xy=(0.85, 1.25),
    )

    seat_tilt = math.atan2(z_seat_f - z_seat_r, y_rear_seat - y_front_seat)
    n_seat_slats = 6
    for si in range(n_seat_slats):
        t = (si + 0.5) / n_seat_slats
        sy = y_front_seat + 0.022 + t * (y_rear_seat - y_front_seat - 0.044)
        sz = z_seat_f + t * (z_seat_r - z_seat_f) - 0.008
        _bm_add_box(
            bm, (span_x - 0.014, 0.044, 0.014),
            center=(0.0, sy, sz),
            rot=(-seat_tilt, 0.0, 0.0),
            mat_idx=0,
        )

    # 3. Gently Canted Curved Ergonomic Slatted Backrest (7 Curved Teak Slats + Sculpted Crest Rail)
    back_vec = Vector((0.0, y_back_top - y_rear_seat, z_top - 0.014 - z_seat_r))
    back_tilt = math.atan2(back_vec.y, back_vec.z)
    cos_b, sin_b = math.cos(back_tilt), math.sin(back_tilt)
    n_back_slats = 7
    slat_x_steps = 3
    slat_prof = _soft_hex_rect_2d(0.013, 0.036)
    for bi in range(n_back_slats):
        t = 0.14 + (bi / (n_back_slats - 1)) * 0.74
        by_base = y_rear_seat + t * (y_back_top - y_rear_seat)
        bz_base = z_seat_r + t * (z_top - 0.014 - z_seat_r)
        bow_depth = 0.022 * (0.75 + 0.25 * math.sin(t * math.pi))

        secs_b: list[list[Vector]] = []
        for k in range(slat_x_steps + 1):
            u = -1.0 + 2.0 * (k / slat_x_steps)
            px = u * (x_leg - 0.006)
            bow = bow_depth * (1.0 - u * u)
            ring: list[Vector] = []
            for dy_p, dz_p in slat_prof:
                ry = dy_p * cos_b + dz_p * sin_b
                rz = -dy_p * sin_b + dz_p * cos_b
                ring.append(Vector((px, by_base + bow + ry, bz_base + rz)))
            secs_b.append(ring)
        _bm_add_lofted_sections(bm, secs_b, mat_idx=0, cap_ends=True)

    # Sculpted curved solid-teak top crest rail crowning the backrest
    crest_secs: list[list[Vector]] = []
    crest_prof = _soft_hex_rect_2d(0.024, 0.032)
    for k in range(5):
        u = -1.0 + 2.0 * (k / 4.0)
        px = u * (x_leg + 0.008)
        bow = 0.022 * (1.0 - u * u)
        arch_z = 0.010 * (1.0 - u * u)
        ring = []
        for dy_p, dz_p in crest_prof:
            ry = dy_p * cos_b + dz_p * sin_b
            rz = -dy_p * sin_b + dz_p * cos_b
            ring.append(Vector((px, y_back_top + bow + ry, z_top - 0.016 + arch_z + rz)))
        crest_secs.append(ring)
    _bm_add_lofted_sections(bm, crest_secs, mat_idx=0, cap_ends=True)

    # 4. Plump Chamfered Oatmeal-Bouclé Seat & Lumbar Back Cushions with Tailored Piping
    cush_w = span_x - 0.046
    cush_d = (y_rear_seat - y_front_seat) + 0.022
    cush_th = 0.092
    seat_mid_y = (y_front_seat + y_rear_seat) * 0.5 - 0.006
    seat_mid_z = (z_seat_f + z_seat_r) * 0.5 + cush_th * 0.5 + 0.002

    _bm_add_sculpted_cushion(
        bm,
        width=cush_w,
        depth=cush_d,
        thickness=cush_th,
        center=(0.0, seat_mid_y, seat_mid_z),
        rot=(-seat_tilt, 0.0, 0.0),
        mat_idx=1,
        piping_mat_idx=2,
        nu=5,
        nv=4,
        crown=0.016,
        corner_r=0.048,
        piping_r=0.0040,
    )

    # Lumbar back cushion nestled snugly onto top of seat cushion (zero daylight gap!)
    back_cush_h = 0.315
    back_cush_th = 0.088
    bc_t = 0.42
    bc_y = y_rear_seat + bc_t * (y_back_top - y_rear_seat) - 0.036
    bc_z = z_seat_r + bc_t * (z_top - 0.014 - z_seat_r) + 0.018
    _bm_add_sculpted_cushion(
        bm,
        width=cush_w - 0.018,
        depth=back_cush_h,
        thickness=back_cush_th,
        center=(0.0, bc_y, bc_z),
        rot=(math.radians(90.0) - back_tilt, 0.0, 0.0),
        mat_idx=1,
        piping_mat_idx=2,
        nu=5,
        nv=4,
        crown=0.018,
        corner_r=0.055,
        piping_r=0.0038,
    )

    return _finalize_sculpted_object(
        bm,
        name,
        mats,
        parent,
        location=three_to_blender(location_three),
        rotation=(0.0, 0.0, rot_z),
        sharp_angle_deg=52.0,
        uv_scale=1.25,
    )


# ---------------------------------------------------------------------------
# 3. Sculpted Outdoor Bistro Table, Architectural Storm Lantern & Terrace Side Table
# ---------------------------------------------------------------------------


def _build_deck_round_stone_table(
    center_x: float,
    deck_y: float,
    center_z: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
    extra_mats: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, float]:
    """Sculpted 24-flute honed travertine & basalt drum pedestal bistro table (top_y = 0.690m)."""
    h = 0.450
    top_y = deck_y + h  # 0.690m exact
    bm = bmesh.new()
    mats = [
        extra_mats["travertine"],  # 0 - honed architectural travertine fluted drum & bullnose top
        pal["stone_basalt"],       # 1 - weighted dark basalt plinth & recessed shadow neck
        pal["brass"],              # 2 - brushed-brass shadow reveal collar ring
    ]

    # 1. Weighted beveled dark basalt plinth base flush at local z = 0.000m
    plinth_prof = [
        (0.246, 0.000),
        (0.246, 0.018),
        (0.236, 0.028),
        (0.200, 0.032),
    ]
    _bm_add_lathe(bm, plinth_prof, segments=24, mat_idx=1, cap_bottom=True, cap_top=True)

    # 2. 18-flute architectural honed travertine drum pedestal (72 angular segs = 4 segs/flute for deep shadow valleys!)
    drum_prof = [
        (0.184, 0.032),
        (0.184, 0.044),
        (0.184, 0.376),
        (0.180, 0.386),
    ]
    _bm_add_lathe(
        bm, drum_prof, segments=72, mat_idx=0, cap_bottom=True, cap_top=True,
        flute_n=18, flute_amp=0.0115, flute_z_range=(0.040, 0.378),
    )

    # 3. Recessed basalt shadow reveal neck + brushed-brass inlay collar
    _bm_add_cylinder(bm, 0.160, 0.160, 0.022, center=(0.0, 0.0, 0.397), segments=20, mat_idx=1)
    _bm_add_hollow_ring(bm, 0.160, 0.172, 0.006, center=(0.0, 0.0, 0.390), segments=20, mat_idx=2)

    # 4. Softly bullnosed chamfered honed travertine tabletop (exact top Y = 0.690m)
    top_prof = [
        (0.155, 0.408),
        (0.332, 0.408),
        (0.354, 0.416),
        (0.360, 0.429),
        (0.354, 0.443),
        (0.340, 0.450),
    ]
    _bm_add_lathe(bm, top_prof, segments=24, mat_idx=0, cap_bottom=True, cap_top=True)

    obj = _finalize_sculpted_object(
        bm,
        "Deck_Round_Stone_Table",
        mats,
        parent,
        location=three_to_blender((center_x, deck_y, center_z)),
        sharp_angle_deg=54.0,
        uv_scale=0.85,
    )
    return obj, top_y


def _build_deck_table_lantern_and_mugs(
    table_x: float,
    table_top_y: float,
    table_z: float,
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    extra_mats: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Architectural blackened-steel open-frame hurricane storm lantern with curved brass bail,
    glass cylinder sleeve (Deck_Lantern_Glass), thick beeswax pillar candle (Emissive_Deck_Lantern),
    and 2 matching stoneware outdoor coffee mugs on teak coasters resting flush at Y = 0.690m.
    """
    static_grp = groups["Cabin_Static"]
    emissive_grp = groups["Lights_Emissive"]

    lx, lz = table_x - 0.045, table_z - 0.030

    bm = bmesh.new()
    mats = [
        pal["steel_black"],            # 0 - blackened-steel open hurricane frame & vent hood
        pal["brass"],                  # 1 - curved brass carry bail, candle dish, vent crown
        pal["beeswax"],                # 2 - thick carved beeswax pillar candle base
        extra_mats["teak_outdoor"],    # 3 - turned oiled-teak coasters
        pal["ceramic_stone"],          # 4 - 2 matching glazed stoneware outdoor coffee mugs
        extra_mats["stoneware_clay"],  # 5 - unglazed stoneware mug foot rims
        pal["espresso_crema"],         # 6 - dark Nordic coffee meniscus inside mugs
    ]

    lan_w = 0.144
    lan_h = 0.258

    # 1. Open architectural hurricane storm lantern frame (flush at z = 0.000m -> Y = 0.690m)
    for fx in (-lan_w * 0.42, +lan_w * 0.42):
        for fy in (-lan_w * 0.42, +lan_w * 0.42):
            _bm_add_box(bm, (0.016, 0.016, 0.007), center=(fx, fy, 0.0035), mat_idx=0)

    _bm_add_box(bm, (lan_w, lan_w, 0.015), center=(0.0, 0.0, 0.0145), mat_idx=0)
    _bm_add_cylinder(bm, 0.056, 0.058, 0.005, center=(0.0, 0.0, 0.0245), segments=14, mat_idx=1)
    _bm_add_hollow_ring(bm, 0.054, 0.058, 0.012, center=(0.0, 0.0, 0.030), segments=14, mat_idx=1)

    post_off = lan_w * 0.46
    for sx in (-1.0, +1.0):
        for sy in (-1.0, +1.0):
            _bm_add_box(
                bm, (0.0085, 0.0085, lan_h - 0.044),
                center=(sx * post_off, sy * post_off, 0.022 + (lan_h - 0.044) * 0.5),
                mat_idx=0,
            )

    _bm_add_box(bm, (lan_w + 0.004, lan_w + 0.004, 0.010), center=(0.0, 0.0, lan_h - 0.017), mat_idx=0)
    hood_prof = [
        (0.068, lan_h - 0.012),
        (0.064, lan_h - 0.002),
        (0.044, lan_h + 0.014),
    ]
    _bm_add_lathe(bm, hood_prof, segments=12, mat_idx=0, cap_bottom=True, cap_top=True)
    _bm_add_cylinder(bm, 0.034, 0.028, 0.009, center=(0.0, 0.0, lan_h + 0.024), segments=12, mat_idx=1)
    for k in range(4):
        ang = k * math.pi * 0.5 + math.pi * 0.25
        _bm_add_cylinder(
            bm, 0.003, 0.003, 0.008,
            center=(math.cos(ang) * 0.024, math.sin(ang) * 0.024, lan_h + 0.018),
            segments=4, mat_idx=1,
        )

    # Smooth curved brushed-brass carry bail handle arching over hood
    bail_pts = [
        Vector((0.072 * math.cos(math.pi * (k / 8.0)), 0.0, (lan_h - 0.010) + 0.095 * math.sin(math.pi * (k / 8.0))))
        for k in range(9)
    ]
    _bm_add_swept_tube(bm, bail_pts, 0.0038, segments=5, mat_idx=1, cap_ends=True)
    for side in (-1.0, +1.0):
        _bm_add_cylinder(
            bm, 0.0075, 0.0075, 0.010,
            center=(side * (lan_w * 0.5 + 0.002), 0.0, lan_h - 0.015),
            rot=(0.0, math.radians(90.0), 0.0),
            segments=6, mat_idx=1,
        )

    # Thick carved beeswax pillar candle lower body
    candle_prof = [
        (0.032, 0.027),
        (0.0325, 0.092),
        (0.029, 0.097),
    ]
    _bm_add_lathe(bm, candle_prof, segments=12, mat_idx=2, cap_bottom=True, cap_top=True)

    # 2. Two matching stoneware outdoor coffee mugs on oiled-teak coasters beside lantern
    mug_specs = [
        (+0.185, +0.105, -28.0),
        (-0.085, +0.175, -145.0),
    ]
    for dx_t, dz_t, h_yaw in mug_specs:
        mx, my = dx_t, -dz_t
        coaster_prof = [
            (0.048, 0.000),
            (0.050, 0.0065),
            (0.043, 0.0065),
        ]
        _bm_add_lathe(bm, coaster_prof, center=(mx, my, 0.0), segments=12, mat_idx=3, cap_bottom=True, cap_top=True)
        _bm_add_cylinder(bm, 0.027, 0.030, 0.009, center=(mx, my, 0.010), segments=12, mat_idx=5)

        mug_prof = [
            (0.030, 0.014),
            (0.0345, 0.034),
            (0.0345, 0.088),
            (0.030, 0.089),
            (0.0285, 0.072),
        ]
        _bm_add_lathe(bm, mug_prof, center=(mx, my, 0.0), segments=12, mat_idx=4, cap_bottom=False, cap_top=False)
        _bm_add_cylinder(bm, 0.029, 0.029, 0.003, center=(mx, my, 0.076), segments=10, mat_idx=6)

        hy = math.radians(h_yaw)
        h_dir = Vector((math.cos(hy), math.sin(hy), 0.0))
        mh_pts = [
            Vector((mx, my, 0.074)) + h_dir * 0.032,
            Vector((mx, my, 0.074)) + h_dir * 0.050,
            Vector((mx, my, 0.054)) + h_dir * 0.055,
            Vector((mx, my, 0.034)) + h_dir * 0.049,
            Vector((mx, my, 0.030)) + h_dir * 0.031,
        ]
        _bm_add_swept_tube(bm, mh_pts, 0.0048, segments=5, mat_idx=4, cap_ends=True)

    lantern_loc = three_to_blender((lx, table_top_y, lz))
    frame_obj = _finalize_sculpted_object(
        bm,
        "Deck_Table_Lantern",
        mats,
        static_grp,
        location=lantern_loc,
        sharp_angle_deg=52.0,
        uv_scale=1.2,
    )

    # 3. Translucent Glass Hurricane Cylinder Sleeve (direct child Deck_Lantern_Glass)
    bm_g = bmesh.new()
    _bm_add_hollow_ring(
        bm_g, 0.051, 0.0545, 0.204,
        center=(0.0, 0.0, 0.028 + 0.102),
        segments=20, mat_idx=0,
    )
    _bmesh_to_object(bm_g, "Deck_Lantern_Glass", [pal["glass_carafe"]], frame_obj, location=(0.0, 0.0, 0.0), smooth=True)

    # 4. Warm Glowing Beeswax Upper Core + Teardrop Candle Flame (Emissive_Deck_Lantern)
    bm_em = bmesh.new()
    em_candle_prof = [
        (0.031, 0.094),
        (0.030, 0.125),
        (0.023, 0.130),
        (0.012, 0.125),
    ]
    _bm_add_lathe(bm_em, em_candle_prof, segments=14, mat_idx=0, cap_bottom=True, cap_top=True)
    flame_prof = [
        (0.001, 0.134),
        (0.0072, 0.144),
        (0.0048, 0.158),
        (0.0008, 0.167),
    ]
    _bm_add_lathe(bm_em, flame_prof, segments=10, mat_idx=0, cap_bottom=True, cap_top=True)
    _bmesh_to_object(bm_em, "Emissive_Deck_Lantern", [pal["emissive_candle"]], emissive_grp, location=lantern_loc, smooth=True)
    emissives.append("Emissive_Deck_Lantern")

    return frame_obj


def _build_sculpted_terrace_side_table(
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
    extra_mats: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sculpted 18-flute Hinoki & honed travertine spa side table at [-2.82, 3.28, -0.68],
    topped with a neatly rolled waffle spa towel, ceramic matcha bowl & brass tea-light lantern.
    """
    floor_y = 3.28
    tx, tz = -2.82, -0.68
    h = 0.440

    bm = bmesh.new()
    mats = [
        pal["hinoki_cedar"],        # 0 - 18-flute sculpted Hinoki spa pedestal
        extra_mats["travertine"],   # 1 - bullnose honed travertine tabletop
        pal["steel_black"],         # 2 - weighted recessed foot ring
        pal["brass"],               # 3 - hairline brass inlay collar & tiny tea-light lantern
        pal["linen_ivory"],         # 4 - neatly rolled cream waffle spa towel
        pal["towel_charcoal"],      # 5 - subtle dark linen spa tie ribbon
        pal["ceramic_dark"],        # 6 - handmade ceramic Japanese matcha bowl (chawan)
        extra_mats["matcha_tea"],   # 7 - frothy emerald-jade matcha tea surface
        pal["beeswax"],             # 8 - warm beeswax tea-light candle core
    ]

    # 1. Weighted recessed blackened-steel foot ring flush at z = 0.000m (Y = 3.28m)
    _bm_add_cylinder(bm, 0.142, 0.138, 0.016, center=(0.0, 0.0, 0.008), segments=16, mat_idx=2)

    # 2. 14-flute sculpted Hinoki hourglass/drum spa pedestal (56 segs = 4 segs/flute for deep shadow valleys!)
    ped_prof = [
        (0.140, 0.016),
        (0.120, 0.215),
        (0.140, 0.398),
        (0.132, 0.408),
    ]
    _bm_add_lathe(
        bm, ped_prof, segments=56, mat_idx=0, cap_bottom=True, cap_top=True,
        flute_n=14, flute_amp=0.0084, flute_z_range=(0.014, 0.400),
    )

    # 3. Brushed-brass hairline accent collar + bullnose honed travertine tabletop
    _bm_add_hollow_ring(bm, 0.128, 0.138, 0.008, center=(0.0, 0.0, 0.410), segments=16, mat_idx=3)
    top_prof = [
        (0.126, 0.414),
        (0.175, 0.414),
        (0.186, 0.427),
        (0.176, 0.440),
    ]
    _bm_add_lathe(bm, top_prof, segments=20, mat_idx=1, cap_bottom=True, cap_top=True)

    # 4a. Neatly rolled cream waffle spa towel resting flush on tabletop
    tw_r = 0.036
    tw_len = 0.150
    tw_yaw = math.radians(24.0)
    tw_center = (-0.068, 0.038, h + tw_r)
    _bm_add_cylinder(
        bm, tw_r, tw_r, tw_len,
        center=tw_center,
        rot=(math.radians(90.0), 0.0, tw_yaw),
        segments=12, mat_idx=4,
    )
    for side in (-1.0, +1.0):
        ec = Vector(tw_center) + Euler((0.0, 0.0, tw_yaw), "XYZ").to_matrix() @ Vector((0.0, side * (tw_len * 0.5 + 0.001), 0.0))
        _bm_add_hollow_ring(
            bm, 0.012, 0.022, 0.002,
            center=tuple(ec),
            rot=(math.radians(90.0), 0.0, tw_yaw),
            segments=8, mat_idx=5,
        )
    _bm_add_hollow_ring(
        bm, tw_r - 0.001, tw_r + 0.0025, 0.020,
        center=tw_center,
        rot=(math.radians(90.0), 0.0, tw_yaw),
        segments=12, mat_idx=5,
    )

    # 4b. Handmade ceramic Japanese matcha bowl (chawan) with frothy matcha tea
    mb_x, mb_y = 0.058, 0.044
    chawan_prof = [
        (0.024, 0.000),
        (0.046, 0.016),
        (0.053, 0.038),
        (0.050, 0.059),
        (0.045, 0.059),
        (0.044, 0.042),
    ]
    _bm_add_lathe(bm, chawan_prof, center=(mb_x, mb_y, h), segments=12, mat_idx=6, cap_bottom=True)
    _bm_add_cylinder(bm, 0.045, 0.045, 0.003, center=(mb_x, mb_y, h + 0.044), segments=10, mat_idx=7)

    # 4c. Tiny brushed-brass architectural tea-light lantern
    tl_x, tl_y = 0.038, -0.072
    _bm_add_cylinder(bm, 0.028, 0.026, 0.008, center=(tl_x, tl_y, h + 0.004), segments=10, mat_idx=3)
    _bm_add_hollow_ring(bm, 0.022, 0.026, 0.006, center=(tl_x, tl_y, h + 0.064), segments=10, mat_idx=3)
    for k in range(4):
        ang = k * math.pi * 0.5 + math.pi * 0.25
        rx, ry = tl_x + math.cos(ang) * 0.0235, tl_y + math.sin(ang) * 0.0235
        _bm_add_tube(bm, (rx, ry, h + 0.007), (rx, ry, h + 0.063), 0.0022, segments=4, mat_idx=3)
    tl_bail = [
        Vector((tl_x - 0.024, tl_y, h + 0.065)),
        Vector((tl_x - 0.014, tl_y, h + 0.086)),
        Vector((tl_x, tl_y, h + 0.093)),
        Vector((tl_x + 0.014, tl_y, h + 0.086)),
        Vector((tl_x + 0.024, tl_y, h + 0.065)),
    ]
    _bm_add_swept_tube(bm, tl_bail, 0.0018, segments=4, mat_idx=3, cap_ends=True)
    _bm_add_cylinder(bm, 0.017, 0.016, 0.024, center=(tl_x, tl_y, h + 0.020), segments=8, mat_idx=8)

    return _finalize_sculpted_object(
        bm,
        "Terrace_Side_Table",
        mats,
        parent,
        location=three_to_blender((tx, floor_y, tz)),
        sharp_angle_deg=52.0,
        uv_scale=1.1,
    )


# ---------------------------------------------------------------------------
# 4. Refined Architectural Weather Station (Prop_Weather_Station)
# ---------------------------------------------------------------------------


def _build_sculpted_weather_station(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Sculpted architectural meteorological totem at exact pivot [-4.55, 1.52, 4.55]."""
    pivot = _get_prop_pivot(layout, "Prop_Weather_Station", (-4.55, 1.52, 4.55))
    deck_top_y = float(layout["architecture"]["floors"]["deckFront"]["topY"])
    z_deck = deck_top_y - pivot[1]  # -1.280m

    root = _create_empty("Prop_Weather_Station", pivot, groups["Cabin_Static"])

    # 1. Weather_Station_Mast
    bm = bmesh.new()
    mats = [
        pal["aluminum_anodized"],  # 0 - anodized charcoal architectural mast & brackets
        pal["stone_basalt"],       # 1 - weighted tapered dark basalt plinth collar
        pal["brass"],              # 2 - brushed-brass collars, anchor bolts, rain funnel rim, pointer
        pal["steel_black"],        # 3 - mounting flange, louver core, dark telemetry bezels
        pal["steel_brushed"],      # 4 - bright machined Stevenson solar-shield plates & shafts
    ]

    # Precision octagonal deck flange plate flush at z_deck (Y = 0.240m)
    _bm_add_cylinder(bm, 0.118, 0.114, 0.018, center=(0.0, 0.0, z_deck + 0.009), segments=8, mat_idx=3)
    for k in range(4):
        ang = k * math.pi * 0.5 + math.pi * 0.25
        _bm_add_cylinder(
            bm, 0.0075, 0.0075, 0.009,
            center=(math.cos(ang) * 0.088, math.sin(ang) * 0.088, z_deck + 0.022),
            segments=6, mat_idx=2,
        )

    # Weighted tapered basalt architectural plinth collar
    basalt_prof = [
        (0.096, z_deck + 0.018),
        (0.056, z_deck + 0.146),
        (0.048, z_deck + 0.158),
    ]
    _bm_add_lathe(bm, basalt_prof, segments=12, mat_idx=1, cap_bottom=True, cap_top=True)
    _bm_add_cylinder(bm, 0.048, 0.038, 0.018, center=(0.0, 0.0, z_deck + 0.167), segments=12, mat_idx=2)

    # Sleek tapered anodized-charcoal aluminum totem mast + twin brass datum rings
    mast_z0 = z_deck + 0.176
    mast_z1 = -0.024
    mast_h = mast_z1 - mast_z0
    _bm_add_cylinder(bm, 0.033, 0.021, mast_h, center=(0.0, 0.0, mast_z0 + mast_h * 0.5), segments=12, mat_idx=0)
    for dz_ring, rr in ((z_deck + 0.52, 0.030), (z_deck + 0.78, 0.028)):
        _bm_add_hollow_ring(bm, rr - 0.002, rr + 0.0035, 0.010, center=(0.0, 0.0, dz_ring), segments=10, mat_idx=2)

    # Cantilevered angled rain-gauge collector funnel (pointing NE, clear of SW corner & Post 1!)
    rg_ang = math.radians(38.0)
    rg_dir = Vector((math.cos(rg_ang), math.sin(rg_ang), 0.0))
    rg_z = -0.540
    rg_dist = 0.112
    _bm_add_cylinder(bm, 0.034, 0.034, 0.024, center=(0.0, 0.0, rg_z), segments=10, mat_idx=3)
    _bm_add_tube(bm, (0.0, 0.0, rg_z), rg_dir * rg_dist + Vector((0.0, 0.0, rg_z)), 0.0075, segments=5, mat_idx=0)
    _bm_add_tube(bm, (0.0, 0.0, rg_z - 0.055), rg_dir * (rg_dist * 0.65) + Vector((0.0, 0.0, rg_z - 0.004)), 0.0045, segments=4, mat_idx=0)
    rg_c = rg_dir * rg_dist
    _bm_add_cylinder(bm, 0.028, 0.030, 0.088, center=(rg_c.x, rg_c.y, rg_z + 0.028), segments=10, mat_idx=0)
    funnel_prof = [
        (0.030, rg_z + 0.072),
        (0.038, rg_z + 0.098),
        (0.034, rg_z + 0.099),
        (0.014, rg_z + 0.076),
    ]
    _bm_add_lathe(bm, funnel_prof, center=(rg_c.x, rg_c.y, 0.0), segments=10, mat_idx=2, cap_bottom=True)

    # Stacked 6-Plate Louvered Solar Radiation Shield (Stevenson Screen Fins!)
    _bm_add_cylinder(bm, 0.036, 0.036, 0.155, center=(0.0, 0.0, -0.348), segments=10, mat_idx=3)
    for i in range(6):
        lz = -0.418 + i * 0.026
        plate_prof = [
            (0.038, lz + 0.005),
            (0.078, lz - 0.006),
            (0.038, lz + 0.000),
        ]
        _bm_add_lathe(bm, plate_prof, segments=12, mat_idx=4 if i % 2 == 0 else 0, close_loop=True)
    cap_prof = [
        (0.076, -0.264),
        (0.064, -0.251),
        (0.026, -0.244),
    ]
    _bm_add_lathe(bm, cap_prof, segments=12, mat_idx=4, cap_bottom=True, cap_top=True)
    for k in range(3):
        tang = k * (2.0 * math.pi / 3.0) + math.radians(30.0)
        tx_r, ty_r = math.cos(tang) * 0.056, math.sin(tang) * 0.056
        _bm_add_tube(bm, (tx_r, ty_r, -0.422), (tx_r, ty_r, -0.256), 0.0024, segments=4, mat_idx=2)

    # Telemetry Collar Housing framing Emissive_Weather_Ring at z = -0.170m
    _bm_add_cylinder(bm, 0.049, 0.049, 0.032, center=(0.0, 0.0, -0.204), segments=12, mat_idx=3)
    _bm_add_cylinder(bm, 0.049, 0.044, 0.030, center=(0.0, 0.0, -0.136), segments=12, mat_idx=3)
    _bm_add_hollow_ring(bm, 0.048, 0.0515, 0.004, center=(0.0, 0.0, -0.184), segments=12, mat_idx=2)
    _bm_add_hollow_ring(bm, 0.048, 0.0515, 0.004, center=(0.0, 0.0, -0.156), segments=12, mat_idx=2)

    # Sleek Finned Aerodynamic Wind-Vane Arrow at z = -0.082m
    vane_z = -0.082
    vane_yaw = math.radians(28.0)
    vane_m = Euler((0.0, 0.0, vane_yaw), "XYZ").to_matrix()

    def _vp(lx: float, ly: float, lz: float) -> Vector:
        return vane_m @ Vector((lx, ly, lz)) + Vector((0.0, 0.0, vane_z))

    _bm_add_cylinder(bm, 0.025, 0.023, 0.026, center=(0.0, 0.0, vane_z), segments=10, mat_idx=0)
    _bm_add_tube(bm, _vp(-0.118, 0.0, 0.0), _vp(+0.138, 0.0, 0.0), 0.0042, segments=5, mat_idx=4)
    fin_s0 = [_vp(0.068, -0.0028, -0.014), _vp(0.068, +0.0028, -0.014), _vp(0.088, +0.0028, +0.042), _vp(0.088, -0.0028, +0.042)]
    fin_s1 = [_vp(0.140, -0.0020, -0.020), _vp(0.140, +0.0020, -0.020), _vp(0.156, +0.0020, +0.050), _vp(0.156, -0.0020, +0.050)]
    _bm_add_lofted_sections(bm, [fin_s0, fin_s1], mat_idx=0, cap_ends=True)
    _bm_add_tube(bm, _vp(0.068, 0.0, -0.014), _vp(0.088, 0.0, +0.042), 0.0032, segments=4, mat_idx=2)
    _bm_add_cylinder(
        bm, 0.012, 0.0018, 0.042,
        center=tuple(_vp(-0.124, 0.0, 0.0)),
        rot=(0.0, math.radians(-90.0), vane_yaw),
        segments=8, mat_idx=2,
    )

    _finalize_sculpted_object(bm, "Weather_Station_Mast", mats, root, sharp_angle_deg=52.0, uv_scale=1.5)

    # 2. Glowing Cyan Telemetry Collar Ring: Emissive_Weather_Ring
    bm_ring = bmesh.new()
    _bm_add_cylinder(bm_ring, 0.0505, 0.0505, 0.019, center=(0.0, 0.0, -0.170), segments=20, mat_idx=0)
    _bmesh_to_object(bm_ring, "Emissive_Weather_Ring", [pal["emissive_cyan_led"]], root, smooth=True)
    emissives.append("Emissive_Weather_Ring")

    # 3. Precision Hollowed 3-Cup Spinning Anemometer: Prop_Weather_Anemometer (exact pivot 0,0,0!)
    bm_anem = bmesh.new()
    anem_mats = [pal["steel_black"], pal["steel_brushed"], pal["brass"]]
    hub_prof = [
        (0.022, -0.020),
        (0.021, +0.014),
        (0.014, +0.022),
    ]
    _bm_add_lathe(bm_anem, hub_prof, segments=10, mat_idx=0, cap_bottom=True, cap_top=True)
    _bm_add_sphere(bm_anem, (0.014, 0.014, 0.010), center=(0.0, 0.0, 0.022), u_segments=8, v_segments=4, mat_idx=2)

    for idx in range(3):
        ang = idx * (2.0 * math.pi / 3.0)
        dx, dy = math.cos(ang), math.sin(ang)
        r_arm = 0.128
        tip = Vector((dx * r_arm, dy * r_arm, 0.004))
        _bm_add_tube(bm_anem, (dx * 0.018, dy * 0.018, 0.004), tip, 0.0036, segments=5, mat_idx=1)
        _bm_add_tube(bm_anem, (dx * 0.019, dy * 0.019, 0.004), (dx * 0.036, dy * 0.036, 0.004), 0.0052, segments=5, mat_idx=2)

        tang_ang = ang + math.pi * 0.5
        cup_rot = (math.radians(90.0), 0.0, tang_ang)
        cup_r = 0.025
        cup_t = 0.0028
        cup_prof: list[tuple[float, float]] = [
            (0.002, -cup_r),
            (cup_r * 0.72, -cup_r * 0.68),
            (cup_r, 0.000),
            (cup_r - cup_t, 0.000),
            ((cup_r - cup_t) * 0.70, -(cup_r - cup_t) * 0.66),
            (0.002, -(cup_r - cup_t)),
        ]
        _bm_add_lathe(
            bm_anem,
            cup_prof,
            center=tuple(tip + Vector((-dy * 0.008, dx * 0.008, 0.0))),
            rot=cup_rot,
            segments=8,
            mat_idx=1,
            close_loop=True,
        )

    _finalize_sculpted_object(bm_anem, "Prop_Weather_Anemometer", anem_mats, root, sharp_angle_deg=54.0, uv_scale=2.0)

    return root


# ---------------------------------------------------------------------------
# Public Entrypoint (Shared Module Contract)
# ---------------------------------------------------------------------------


def build_outdoor_sculpted_furniture(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    props: dict[str, bpy.types.Object],
    emissives: list[str],
) -> None:
    """Build all v3 sculpted NW Upper Terrace & Ground Front Deck furnishings and hero props."""
    static_grp = groups["Cabin_Static"]
    arch = layout["architecture"]
    loft_y = float(arch["loftFloorY"])                     # 3.28m
    deck_y = float(arch["floors"]["deckFront"]["topY"])    # 0.24m

    extra_mats = _get_outdoor_materials(pal)

    # 1. NW Upper Terrace: Masterpiece 36-Stave Coopered Hinoki Soaking Tub
    p_tub = _build_sculpted_terrace_tub(layout, groups, pal, extra_mats, emissives)
    props["Prop_Terrace_Tub"] = p_tub

    # 2. NW Upper Terrace: Sculpted Danish Slatted Teak Lounge Chair & Fluted Spa Side Table
    _build_danish_teak_lounge_chair(
        "Terrace_Lounge_Chair",
        location_three=(-2.12, loft_y, -0.92),
        rot_z=math.radians(-125.0),
        parent=static_grp,
        pal=pal,
        extra_mats=extra_mats,
        width=0.65,
        depth=0.67,
        height=0.78,
    )
    _build_sculpted_terrace_side_table(static_grp, pal, extra_mats)

    # 3. Ground Front Deck: Fluted Travertine Bistro Table, Hurricane Storm Lantern & 2 Coffee Mugs
    deck_tbl_x, deck_tbl_z = 4.25, 3.55
    _, deck_tbl_top_y = _build_deck_round_stone_table(
        deck_tbl_x, deck_y, deck_tbl_z, static_grp, pal, extra_mats
    )
    _build_deck_table_lantern_and_mugs(
        deck_tbl_x, deck_tbl_top_y, deck_tbl_z, groups, pal, extra_mats, emissives
    )

    # 4. Ground Front Deck: Pair of Sculpted Danish Slatted Teak Lounge Chairs facing the bistro table
    deck_chair_specs = [
        ("Deck_Lounge_Chair_West", 3.36, 3.82),
        ("Deck_Lounge_Chair_East", 5.10, 3.20),
    ]
    for cname, cx, cz in deck_chair_specs:
        ang = rot_z_for_three_dir(deck_tbl_x - cx, deck_tbl_z - cz)
        _build_danish_teak_lounge_chair(
            cname,
            location_three=(cx, deck_y, cz),
            rot_z=ang,
            parent=static_grp,
            pal=pal,
            extra_mats=extra_mats,
            width=0.61,
            depth=0.63,
            height=0.77,
        )

    # 5. Ground Front Deck (SW corner): Refined Architectural Weather Station
    p_wx = _build_sculpted_weather_station(layout, groups, pal, emissives)
    props["Prop_Weather_Station"] = p_wx


# ---------------------------------------------------------------------------
# Standalone Self-Test & GLB Smoke Verification Harness
# ---------------------------------------------------------------------------


def _run_self_test() -> None:
    from build_interior import _box_inside, _box_overlap, _world_aabb_three, build_material_palette

    script_dir = Path(__file__).resolve().parent
    layout_path = script_dir / "cabin_layout.json"
    with open(layout_path, "r", encoding="utf-8") as fh:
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

    build_outdoor_sculpted_furniture(layout, groups, pal, props, emissives)
    bpy.context.view_layer.update()

    errors: list[str] = []

    # 1. Exact prop pivots
    expected_pivots = {
        "Prop_Terrace_Tub": _get_prop_pivot(layout, "Prop_Terrace_Tub", (-3.44, 3.28, -2.22)),
        "Prop_Weather_Station": _get_prop_pivot(layout, "Prop_Weather_Station", (-4.55, 1.52, 4.55)),
    }
    for pname, exp_piv in expected_pivots.items():
        obj = bpy.data.objects.get(pname)
        if obj is None:
            errors.append(f"Missing prop object: {pname}")
            continue
        if props.get(pname) is not obj:
            errors.append(f"props[{pname}] did not store bpy.types.Object reference")
        act = blender_to_three(obj.matrix_world.translation)
        dist = math.sqrt(sum((a - b) ** 2 for a, b in zip(act, exp_piv)))
        if dist > 1e-4:
            errors.append(f"{pname} pivot mismatch: expected={exp_piv}, actual={act} (err={dist:.6f}m)")

    # 2. Required child & emissive nodes
    required_nodes = [
        "Terrace_Tub_Body",
        "Terrace_Tub_Water",
        "Emissive_Tub_LED",
        "Terrace_Lounge_Chair",
        "Terrace_Side_Table",
        "Deck_Round_Stone_Table",
        "Deck_Table_Lantern",
        "Deck_Lantern_Glass",
        "Emissive_Deck_Lantern",
        "Deck_Lounge_Chair_West",
        "Deck_Lounge_Chair_East",
        "Weather_Station_Mast",
        "Prop_Weather_Anemometer",
        "Emissive_Weather_Ring",
    ]
    for nname in required_nodes:
        if bpy.data.objects.get(nname) is None:
            errors.append(f"Missing required node: {nname}")

    # 3. Verify Terrace_Tub_Water exact Y=3.80m, +Z normals, direct child & [0,1] UVMap
    water_obj = bpy.data.objects.get("Terrace_Tub_Water")
    if water_obj is not None:
        if water_obj.parent is None or water_obj.parent.name != "Prop_Terrace_Tub":
            errors.append("Terrace_Tub_Water must be a direct child of Prop_Terrace_Tub")
        wbb = _world_aabb_three(water_obj)
        if wbb is None or abs(wbb[0][1] - 3.80) > 0.0015 or abs(wbb[1][1] - 3.80) > 0.0015:
            errors.append(f"Terrace_Tub_Water Y mismatch: {wbb}")
        if any(p.normal.z < 0.99 for p in water_obj.data.polygons):
            errors.append("Terrace_Tub_Water has flipped/non-upward normals")
        uv_l = water_obj.data.uv_layers.get("UVMap")
        if uv_l is None:
            errors.append("Terrace_Tub_Water missing UVMap")
        else:
            us = [d.uv.x for d in uv_l.data]
            vs = [d.uv.y for d in uv_l.data]
            if min(us) < -1e-4 or max(us) > 1.0001 or min(vs) < -1e-4 or max(vs) > 1.0001:
                errors.append(f"Terrace_Tub_Water UVMap out of [0,1]: u=[{min(us):.3f},{max(us):.3f}] v=[{min(vs):.3f},{max(vs):.3f}]")
        if not water_obj.data.materials or water_obj.data.materials[0].name != "Mat_Terrace_Tub_Water":
            errors.append("Terrace_Tub_Water must use Mat_Terrace_Tub_Water")

    # 4. Verify expected_bottoms (±0.004m)
    expected_bottoms = {
        "Prop_Terrace_Tub": 3.28,
        "Terrace_Lounge_Chair": 3.28,
        "Terrace_Side_Table": 3.28,
        "Deck_Round_Stone_Table": 0.24,
        "Deck_Table_Lantern": 0.69,
        "Deck_Lounge_Chair_West": 0.24,
        "Deck_Lounge_Chair_East": 0.24,
        "Prop_Weather_Station": 0.24,
    }
    for oname, exp_y in expected_bottoms.items():
        obj = bpy.data.objects.get(oname)
        bb = _world_aabb_three(obj) if obj else None
        if bb is None:
            errors.append(f"Empty or missing object: {oname}")
            continue
        if abs(bb[0][1] - exp_y) > 0.004:
            errors.append(f"Surface snap error on {oname}: min_y={bb[0][1]:.4f}m vs expected={exp_y:.4f}m")
        if oname == "Deck_Round_Stone_Table" and abs(bb[1][1] - 0.69) > 0.002:
            errors.append(f"Deck_Round_Stone_Table top_y={bb[1][1]:.4f}m != 0.6900m")

    # 5. Verify footprints (Prop_Terrace_Tub, Terrace_Lounge_Chair, Terrace_Side_Table)
    footprints = {
        "Prop_Terrace_Tub": ([-3.96, 3.28, -2.74], [-2.92, 4.12, -1.70]),
        "Terrace_Lounge_Chair": ([-2.57, 3.28, -1.37], [-1.67, 4.08, -0.47]),
        "Terrace_Side_Table": ([-3.01, 3.28, -0.87], [-2.63, 3.85, -0.49]),
    }
    for fname, (fmin, fmax) in footprints.items():
        obj = bpy.data.objects.get(fname)
        bb = _world_aabb_three(obj) if obj else None
        if bb is None:
            continue
        omin, omax = bb
        tol = 0.06
        if (
            omin[0] < fmin[0] - tol
            or omax[0] > fmax[0] + tol
            or omin[2] < fmin[2] - tol
            or omax[2] > fmax[2] + tol
        ):
            errors.append(
                f"Footprint overflow: {fname} XZ=[{omin[0]:.3f}..{omax[0]:.3f}, {omin[2]:.3f}..{omax[2]:.3f}] "
                f"vs [{fmin[0]:.2f}..{fmax[0]:.2f}, {fmin[2]:.2f}..{fmax[2]:.2f}] (tol={tol})"
            )

    # 6. Verify zero UVMap missing, zero NaN/Inf, zero wall/planter/corridor/post/furniture overlaps
    checked_objs = [
        o for o in bpy.context.scene.objects
        if o.parent in (groups["Cabin_Static"], groups["Lights_Emissive"])
    ]
    total_tris = 0
    per_obj_tris: list[tuple[str, int]] = []
    for o in bpy.context.scene.objects:
        if o.type == "MESH":
            t_cnt = sum(max(0, len(p.vertices) - 2) for p in o.data.polygons)
            total_tris += t_cnt
            per_obj_tris.append((o.name, t_cnt))
            if len(o.data.uv_layers) == 0:
                errors.append(f"Mesh missing UVMap: {o.name}")
            for v in o.data.vertices:
                if any(math.isnan(c) or math.isinf(c) for c in v.co):
                    errors.append(f"Mesh has NaN/Inf vertex: {o.name}")
                    break

    wall_entries = [
        (w["id"], list(w["box"]["min"]), list(w["box"]["max"]), w.get("openings", []))
        for w in layout["architecture"]["walls"]
    ]
    pbox = layout["architecture"]["floors"]["upperRoofTerrace"]["planterBox"]
    wall_entries.append(("Terrace_Planter_Box", list(pbox["min"]), list(pbox["max"]), []))
    for pidx, (px, pz) in enumerate([(-4.77, 4.77), (3.76, 4.77), (5.57, 4.77), (5.57, 0.42)], 1):
        wall_entries.append((f"StringLight_Post_{pidx}", [px - 0.026, 0.14, pz - 0.026], [px + 0.026, 2.66, pz + 0.026], []))

    walk_corridors = [
        ("Door_Front_Entry_Approach", [-3.25, 0.35, 1.05], [-2.29, 2.20, 4.65]),
        ("Door_Patio_Sliding_Corridor", [1.15, 0.35, 1.40], [2.15, 2.20, 4.65]),
        ("Portal_Loft_Terrace_Corridor", [-1.90, 3.35, -2.75], [-0.40, 5.10, -1.75]),
    ]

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
                    errors.append(f"Clip: {obj.name} ({[round(x,3) for x in omin]}..{[round(x,3) for x in omax]}) clips {wid}")
        for cname, cmin, cmax in walk_corridors:
            if _box_overlap(omin, omax, cmin, cmax, eps=0.01):
                errors.append(f"Corridor blocked: {obj.name} blocks {cname}")

    floor_objs = [o for o in checked_objs if o.name not in ("Deck_Table_Lantern", "Emissive_Deck_Lantern")]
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

    # 7. Smoke GLB export with export_yup=True
    tmp_glb = "/tmp/test_sculpt_outdoor_smoke.glb"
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

    print("=== sculpt_outdoor.py Self-Test Summary ===")
    for mname, tcnt in sorted(per_obj_tris):
        print(f"  {mname:28s}: {tcnt:5d} tris")
    print(f"Total triangles:   {total_tris} (target 10,000-16,000)")
    print(f"Props registered:  {sorted(props.keys())}")
    print(f"Emissives added:   {emissives}")
    print(f"Smoke GLB size:    {glb_size / 1024.0:.1f} KB")
    for cname in ("Prop_Terrace_Tub", "Terrace_Lounge_Chair", "Terrace_Side_Table", "Deck_Round_Stone_Table", "Deck_Table_Lantern", "Deck_Lounge_Chair_West", "Deck_Lounge_Chair_East", "Prop_Weather_Station"):
        bb = _world_aabb_three(bpy.data.objects[cname])
        if bb:
            print(f"  AABB {cname:24s}: X[{bb[0][0]:6.3f}..{bb[1][0]:6.3f}] Y[{bb[0][1]:5.3f}..{bb[1][1]:5.3f}] Z[{bb[0][2]:6.3f}..{bb[1][2]:6.3f}]")

    if not (10000 <= total_tris <= 16000):
        errors.append(f"Total triangles {total_tris} outside target range 10,000-16,000")

    if errors:
        print("ERRORS FOUND:")
        for e in errors:
            print(f"  - {e}")
        raise SystemExit(1)

    print("ALL CHECKS PASSED: exact pivots, Terrace_Tub_Water Y=3.80m & UV0 [0,1], 0 floating, 0 overlaps, clean GLB!")


if __name__ == "__main__":
    _run_self_test()
