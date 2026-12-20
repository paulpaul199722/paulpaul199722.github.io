"""Wave 2 Worker #8 — Curated IELTS 8 Library Tower Interior & Rooftop Telescope.

Exposes `build_ielts_interior() -> list[bpy.types.Object]` strictly inside the
IELTS Library Tower footprint (`bx=-3.8, by=6.4, bz=3.10`) using only canonical
materials from `home-src/world_contract.json`.
"""
from __future__ import annotations

import math
import sys
from pathlib import Path
from typing import Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

BLENDER_DIR = Path(__file__).resolve().parent
if str(BLENDER_DIR) not in sys.path:
    sys.path.insert(0, str(BLENDER_DIR))

import common_kit as ck  # noqa: E402

# Tower center & verified interior elevations from build_east_wing.py (#81 sync)
BX, BY, BZ = -3.80, 6.40, 3.10
Z_FL0, Z_FL1, Z_FL2, Z_FL3 = 3.50, 4.86, 6.04, 7.20
Z_ROOF_DECK = 8.30
STAIR_CX, STAIR_CY = -4.20, 6.42

# Heritage leather-bound book palette (vertex-colored Mat_Miniature_Enamel)
BOOK_COLORS = (
    "#6E232A",  # deep burgundy
    "#4A6B57",  # sage green
    "#233852",  # oxford navy
    "#E5D9C3",  # archival cream
    "#C48B36",  # warm ochre
)
PAGE_CREAM = "#EFE6D5"
EMERALD_SHADE = "#1B6B4D"


def _remove_if_exists(name: str) -> None:
    obj = bpy.data.objects.get(name)
    if obj is not None:
        mesh = obj.data if obj.type == "MESH" else None
        bpy.data.objects.remove(obj, do_unlink=True)
        if mesh is not None and mesh.users == 0:
            bpy.data.meshes.remove(mesh)


def _parent_to_pivot(obj: bpy.types.Object, pivot: bpy.types.Object) -> bpy.types.Object:
    obj.parent = pivot
    obj.location = Vector((0.0, 0.0, 0.0))
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    obj.scale = Vector((1.0, 1.0, 1.0))
    return obj


def _add_strut(
    bm: bmesh.types.BMesh,
    p0: Sequence[float],
    p1: Sequence[float],
    r0: float,
    r1: float,
    segments: int = 6,
) -> list[bmesh.types.BMVert]:
    """Append a closed manifold tapered cylinder connecting world points p0 -> p1."""
    v0 = Vector(p0)
    v1 = Vector(p1)
    delta = v1 - v0
    length = delta.length
    if length < 1e-5:
        return []
    mid = (v0 + v1) * 0.5
    rot_q = Vector((0.0, 0.0, 1.0)).rotation_difference(delta.normalized())
    mat = Matrix.Translation(mid) @ rot_q.to_matrix().to_4x4()
    res = bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=r0,
        radius2=r1,
        depth=length,
        matrix=mat,
    )
    return res["verts"]


def _add_wedge_tread(
    bm: bmesh.types.BMesh,
    cx: float,
    cy: float,
    z_top: float,
    angle: float,
    r_in: float = 0.056,
    r_out: float = 0.525,
    half_ang: float = 0.25,
    thick: float = 0.036,
) -> None:
    """Closed manifold radial tapered cedar spiral-stair tread (12 tris)."""
    z0 = z_top - thick
    a0, a1 = angle - half_ang, angle + half_ang
    pts = (
        (cx + r_in * math.cos(a0), cy + r_in * math.sin(a0)),
        (cx + r_out * math.cos(a0), cy + r_out * math.sin(a0)),
        (cx + r_out * math.cos(a1), cy + r_out * math.sin(a1)),
        (cx + r_in * math.cos(a1), cy + r_in * math.sin(a1)),
    )
    bot = [bm.verts.new((x, y, z0)) for x, y in pts]
    top = [bm.verts.new((x, y, z_top)) for x, y in pts]
    bm.faces.new((bot[0], bot[3], bot[2], bot[1]))
    bm.faces.new((top[0], top[1], top[2], top[3]))
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((bot[i], bot[j], top[j], top[i]))


def _add_helical_rail(
    bm: bmesh.types.BMesh,
    cx: float,
    cy: float,
    radius: float,
    z_start: float,
    z_end: float,
    ang_start: float,
    ang_end: float,
    steps: int = 18,
    half_w: float = 0.015,
    half_h: float = 0.016,
) -> None:
    """Closed manifold slim square-section helical bronze handrail."""
    rings: list[list[bmesh.types.BMVert]] = []
    for i in range(steps + 1):
        t = i / steps
        ang = ang_start + (ang_end - ang_start) * t
        z = z_start + (z_end - z_start) * t
        ca, sa = math.cos(ang), math.sin(ang)
        r_in, r_out = radius - half_w, radius + half_w
        sec = (
            (cx + r_in * ca, cy + r_in * sa, z - half_h),
            (cx + r_out * ca, cy + r_out * sa, z - half_h),
            (cx + r_out * ca, cy + r_out * sa, z + half_h),
            (cx + r_in * ca, cy + r_in * sa, z + half_h),
        )
        rings.append([bm.verts.new(p) for p in sec])
    bm.faces.new((rings[0][0], rings[0][3], rings[0][2], rings[0][1]))
    bm.faces.new((rings[-1][0], rings[-1][1], rings[-1][2], rings[-1][3]))
    for i in range(steps):
        r0, r1 = rings[i], rings[i + 1]
        for k in range(4):
            k2 = (k + 1) % 4
            bm.faces.new((r0[k], r0[k2], r1[k2], r1[k]))


def _add_colored_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    center: Sequence[float],
    hex_color: str,
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
) -> None:
    verts = ck.add_box(bm, size, center, rot_euler)
    ck.paint_verts_color(bm, verts, hex_color, layer_name="Color")


def _build_spiral_staircase(
    bm_cedar: bmesh.types.BMesh,
    bm_bronze: bmesh.types.BMesh,
    bm_brass: bmesh.types.BMesh,
) -> None:
    """Timber & bronze spiral stair ascending cleanly inside NW void X[-4.85,-3.58], Y[5.76,7.45]."""
    # Central bronze newel pole + grounded base flange + ceiling collar (z=3.495..8.160)
    ck.add_cylinder(bm_bronze, 0.064, 0.064, 4.655, 8, (STAIR_CX, STAIR_CY, 5.825))
    ck.add_cylinder(bm_bronze, 0.145, 0.112, 0.048, 8, (STAIR_CX, STAIR_CY, Z_FL0 + 0.020))
    ck.add_cylinder(bm_bronze, 0.105, 0.125, 0.046, 6, (STAIR_CX, STAIR_CY, 8.135))
    # Subtle warm-brass mid-newel ring collar at Level 2 gallery
    ck.add_cylinder(bm_brass, 0.086, 0.086, 0.042, 8, (STAIR_CX, STAIR_CY, Z_FL2 + 0.04))

    # 15 radial tapered cedar treads ascending cleanly from z=3.68 to z=7.58
    num_treads = 15
    z_start, z_end = 3.68, 7.58
    ang_start = -math.pi * 0.45
    step_ang = math.radians(40.0)
    ang_end = ang_start + (num_treads - 1) * step_ang
    for i in range(num_treads):
        t = i / (num_treads - 1)
        z_tread = z_start + (z_end - z_start) * t
        ang = ang_start + i * step_ang
        _add_wedge_tread(bm_cedar, STAIR_CX, STAIR_CY, z_tread, ang)

    # Slim outer helical bronze handrail (r=0.542, z=4.04..7.99 < 8.17 roof soffit)
    rail_r = 0.542
    rail_z0, rail_z1 = z_start + 0.36, z_end + 0.41
    _add_helical_rail(
        bm_bronze, STAIR_CX, STAIR_CY, rail_r, rail_z0, rail_z1, ang_start, ang_end, steps=15,
    )

    # 4 slender vertical bronze balusters anchoring the helical rail
    for i in (0, 5, 10, num_treads - 1):
        t = i / (num_treads - 1)
        ang = ang_start + i * step_ang
        z_bot = Z_FL0 + 0.004 if i == 0 else (z_start + (z_end - z_start) * t + 0.003)
        z_top = rail_z0 + (rail_z1 - rail_z0) * t - 0.018
        bx_p = STAIR_CX + (rail_r - 0.024) * math.cos(ang)
        by_p = STAIR_CY + (rail_r - 0.024) * math.sin(ang)
        ck.add_box(bm_bronze, (0.018, 0.018, z_top - z_bot), (bx_p, by_p, 0.5 * (z_bot + z_top)))


def _add_book_row(
    bm_enamel: bmesh.types.BMesh,
    axis: str,
    fixed_coord: float,
    span_start: float,
    span_end: float,
    z_shelf: float,
    bay_h: float,
    depth: float,
    count: int,
    seed_idx: int,
) -> None:
    """Pack varied leather-bound book clusters cleanly along a shelf bay."""
    total = span_end - span_start
    gap = 0.012
    slot = (total - gap * (count + 1)) / count
    for i in range(count):
        ci = (seed_idx + i * 2 + (i // 2)) % len(BOOK_COLORS)
        tilt = 0.12 if (i == count - 1 and (seed_idx % 2 == 0)) else 0.0
        h_frac = 0.66 + 0.16 * ((seed_idx + i * 3) % 3) / 2.0
        bw = slot * (0.82 if tilt > 0.0 else 0.94)
        max_bh = (bay_h - 0.020 - bw * abs(math.sin(tilt))) / math.cos(tilt)
        bh = min(max_bh, bay_h * h_frac)
        bd = depth * (0.76 + 0.10 * ((seed_idx + i) % 2))
        pos_along = span_start + gap + i * (slot + gap) + slot * 0.5
        z_half = 0.5 * (bh * math.cos(tilt) + bw * abs(math.sin(tilt)))
        cz = z_shelf + 0.003 + z_half
        if axis == "X":
            _add_colored_box(bm_enamel, (bw, bd, bh), (pos_along, fixed_coord, cz), BOOK_COLORS[ci], (0.0, tilt, 0.0))
        else:
            _add_colored_box(bm_enamel, (bd, bw, bh), (fixed_coord, pos_along, cz), BOOK_COLORS[ci], (-tilt, 0.0, 0.0))


def _build_bookshelves_and_books(
    bm_cedar: bmesh.types.BMesh,
    bm_enamel: bmesh.types.BMesh,
) -> None:
    """3 stacked tiers of open architectural cedar bookshelves on East & North-East gallery walls."""
    tiers = (
        (Z_FL1, 0.78, (0.37, 0.764)),  # Tier 1: z=4.86..5.64 (<5.655 cove)
        (Z_FL2, 0.78, (0.37, 0.764)),  # Tier 2: z=6.04..6.82 (<6.835 cove)
        (Z_FL3, 0.44, (0.424,)),       # Tier 3: z=7.20..7.64 (<7.655 cove)
    )
    for t_idx, (z_fl, height, board_dzs) in enumerate(tiers):
        # A. East Wall Bookshelf: X[-3.02, -2.79], Y[5.96, 7.09] (open-backed, visible through East glass)
        ex_c, ey0, ey1, edep = -2.905, 5.96, 7.09, 0.22
        for sy in (ey0 + 0.016, ey1 - 0.016):
            ck.add_box(bm_cedar, (edep, 0.030, height), (ex_c, sy, z_fl + height * 0.5))
        prev_z = z_fl
        for b_i, dz in enumerate(board_dzs):
            bz_board = z_fl + dz
            ck.add_box(bm_cedar, (edep - 0.008, (ey1 - ey0) - 0.068, 0.026), (ex_c, 0.5 * (ey0 + ey1), bz_board))
            _add_book_row(
                bm_enamel, "Y", ex_c, ey0 + 0.036, ey1 - 0.036,
                prev_z, (bz_board - 0.013) - prev_z, edep - 0.018, count=4, seed_idx=t_idx * 7 + b_i * 3,
            )
            prev_z = bz_board + 0.013

        # B. North-East Wall Bookshelf: X[-3.55, -2.85], Y[7.15, 7.36] (faces South louvers straight-on)
        nx0, nx1, ny_c, ndep = -3.55, -2.85, 7.255, 0.20
        for sx in (nx0 + 0.016, nx1 - 0.016):
            ck.add_box(bm_cedar, (0.030, ndep, height), (sx, ny_c, z_fl + height * 0.5))
        prev_z = z_fl
        for b_i, dz in enumerate(board_dzs):
            bz_board = z_fl + dz
            ck.add_box(bm_cedar, ((nx1 - nx0) - 0.068, ndep - 0.008, 0.026), (0.5 * (nx0 + nx1), ny_c, bz_board))
            _add_book_row(
                bm_enamel, "X", ny_c, nx0 + 0.036, nx1 - 0.036,
                prev_z, (bz_board - 0.013) - prev_z, ndep - 0.018, count=3, seed_idx=t_idx * 5 + b_i * 2 + 1,
            )
            prev_z = bz_board + 0.013


def _build_reading_nooks(
    bm_cedar: bmesh.types.BMesh,
    bm_brass: bmesh.types.BMesh,
    bm_enamel: bmesh.types.BMesh,
    bm_emissive: bmesh.types.BMesh,
) -> None:
    """Reading tables with open folio books and warm brass banker lamps behind South glazing."""
    for idx, (z_fl, cover_hex, stool_xy) in enumerate((
        (Z_FL1, BOOK_COLORS[0], (-3.26, 5.96)),  # Level 1 aligns with Figure #09 (-3.26, 5.98, 4.86)
        (Z_FL2, BOOK_COLORS[2], (-3.34, 5.94)),  # Level 2 gallery reading desk
    )):
        tx, ty = -3.54, 5.54
        top_z = z_fl + 0.42
        # Cedar tabletop + twin architectural trestle end-legs resting on SW & East slabs
        ck.add_box(bm_cedar, (1.04, 0.34, 0.034), (tx, ty, top_z - 0.017))
        for lx in (-3.98, -3.10):
            ck.add_box(bm_cedar, (0.032, 0.26, 0.382), (lx, ty, z_fl + 0.191))
        # Compact cedar reading stool (exact 0.175m maquette seat height)
        ck.add_box(bm_cedar, (0.24, 0.24, 0.175), (stool_xy[0], stool_xy[1], z_fl + 0.0875))

        # Open archival folio book + leaning parchment pages on left/center table
        fx, fy = -3.66, 5.55
        _add_colored_box(bm_enamel, (0.26, 0.18, 0.014), (fx, fy, top_z + 0.009), cover_hex)
        _add_colored_box(bm_enamel, (0.115, 0.16, 0.012), (fx - 0.058, fy, top_z + 0.025), PAGE_CREAM, (0.0, -0.18, 0.0))
        _add_colored_box(bm_enamel, (0.115, 0.16, 0.012), (fx + 0.058, fy, top_z + 0.025), PAGE_CREAM, (0.0, 0.18, 0.0))

        # Warm brass banker lamp on right side of table (-3.16, 5.54)
        lx, ly = -3.16, 5.54
        ck.add_box(bm_brass, (0.11, 0.09, 0.024), (lx, ly, top_z + 0.014))
        ck.add_box(bm_brass, (0.022, 0.022, 0.145), (lx, ly + 0.018, top_z + 0.100))
        _add_colored_box(bm_enamel, (0.16, 0.088, 0.058), (lx, ly - 0.006, top_z + 0.186), EMERALD_SHADE, (-0.20, 0.0, 0.0))
        ck.add_box(bm_emissive, (0.125, 0.056, 0.036), (lx, ly - 0.010, top_z + 0.148))

    # Grounded Level 3 brass floor lantern behind top South window so clerestory glows warmly
    lx3, ly3 = -3.26, 5.56
    ck.add_box(bm_brass, (0.14, 0.14, 0.036), (lx3, ly3, Z_FL3 + 0.018))
    ck.add_box(bm_emissive, (0.10, 0.10, 0.14), (lx3, ly3, Z_FL3 + 0.108))
    ck.add_box(bm_brass, (0.15, 0.15, 0.026), (lx3, ly3, Z_FL3 + 0.193))


def _build_rooftop_telescope(
    bm_bronze_static: bmesh.types.BMesh,
    col_ielts: bpy.types.Collection,
    col_pivots: bpy.types.Collection,
    contract: dict,
) -> list[bpy.types.Object]:
    """Static bronze tripod on rooftop deck (z=8.30) + Pivot_IELTS_Telescope optical assembly."""
    piv_spec = next(
        (p for p in contract.get("ambientPivots", []) if p["name"] == "Pivot_IELTS_Telescope"),
        {"blenderPos": [-2.78, 5.38, 8.95], "threePos": [-2.78, 8.95, -5.38]},
    )
    px, py, pz = (float(v) for v in piv_spec["blenderPos"])

    # Static bronze tripod grounded cleanly into rooftop terrace (z=8.30 -> 8.936)
    ck.add_cylinder(bm_bronze_static, 0.052, 0.044, 0.122, 8, (px, py, pz - 0.075))
    ck.add_cylinder(bm_bronze_static, 0.132, 0.132, 0.022, 6, (px, py, Z_ROOF_DECK + 0.26))
    for deg in (15.0, 135.0, 255.0):
        ang = math.radians(deg)
        ca, sa = math.cos(ang), math.sin(ang)
        p_top = (px + 0.032 * ca, py + 0.032 * sa, pz - 0.095)
        p_bot = (px + 0.210 * ca, py + 0.210 * sa, Z_ROOF_DECK - 0.004)
        _add_strut(bm_bronze_static, p_top, p_bot, 0.017, 0.012, segments=6)

    # Exact Pivot Empty from world_contract.json
    piv = ck.create_pivot("Pivot_IELTS_Telescope", (px, py, pz), col_pivots, three_pos=piv_spec["threePos"])

    # Optical axis pointing SE (-45 deg yaw) elevated +24 deg skyward (clears lantern & armillary)
    yaw = -math.pi * 0.25
    elev = math.radians(24.0)
    d = Vector((math.cos(elev) * math.cos(yaw), math.cos(elev) * math.sin(yaw), math.sin(elev)))
    u = Vector((-math.sin(elev) * math.cos(yaw), -math.sin(elev) * math.sin(yaw), math.cos(elev)))
    r = Vector((-math.sin(yaw), math.cos(yaw), 0.0))
    trun = Vector((0.0, 0.0, 0.072))

    # Child 1: Azimuth yoke + mounting saddle + finder bracket (Mat_Bronze_Frame)
    bm_yoke = bmesh.new()
    ck.add_cylinder(bm_yoke, 0.050, 0.050, 0.024, 8, (0.0, 0.0, 0.000))
    for sign in (-1.0, 1.0):
        arm = r * (0.054 * sign)
        ck.add_box(bm_yoke, (0.020, 0.032, 0.076), (arm.x, arm.y, 0.052), (0.0, 0.0, yaw))
    _add_strut(bm_yoke, trun - d * 0.044, trun + d * 0.044, 0.046, 0.046, segments=8)
    _add_strut(bm_yoke, trun + d * 0.03 + u * 0.032, trun + d * 0.03 + u * 0.074, 0.009, 0.009, segments=6)
    _add_strut(bm_yoke, trun + d * 0.399, trun + d * 0.405, 0.040, 0.040, segments=8)
    yoke_obj = _parent_to_pivot(
        ck.bmesh_to_object(bm_yoke, "IELTS_Telescope_Bronze", "Mat_Bronze_Frame", col_ielts),
        piv,
    )

    # Child 2: Brass refractor optical tube, dew shield, eyepiece & finder scope (Mat_Brass_Warm)
    bm_tube = bmesh.new()
    _add_strut(bm_tube, trun - d * 0.18, trun + d * 0.28, 0.030, 0.044, segments=10)
    _add_strut(bm_tube, trun + d * 0.265, trun + d * 0.40, 0.048, 0.052, segments=10)
    _add_strut(bm_tube, trun - d * 0.30, trun - d * 0.17, 0.017, 0.022, segments=8)
    _add_strut(bm_tube, trun + u * 0.074 - d * 0.06, trun + u * 0.074 + d * 0.16, 0.011, 0.015, segments=6)
    tube_obj = _parent_to_pivot(
        ck.bmesh_to_object(bm_tube, "IELTS_Telescope_Brass", "Mat_Brass_Warm", col_ielts, smooth=False),
        piv,
    )
    return [piv, yoke_obj, tube_obj]


def build_ielts_interior(contract: dict | None = None) -> list[bpy.types.Object]:
    """Build curated IELTS 8 Library Tower interior & rooftop telescope."""
    contract = contract or ck.load_contract()
    col_ielts = ck.get_or_create_collection("Col_Landmark_IELTS")
    col_emissive = ck.get_or_create_collection("Col_Emissive")
    col_pivots = ck.get_or_create_collection("Col_Pivots")

    for obj_name in (
        "IELTS_Int_Cedar_Wood",
        "IELTS_Int_Bronze_Metal",
        "IELTS_Int_Brass_Accents",
        "IELTS_Int_Enamel_Books",
        "IELTS_Int_Lamp_Glow",
        "IELTS_Telescope_Bronze",
        "IELTS_Telescope_Brass",
    ):
        _remove_if_exists(obj_name)

    bm_cedar = bmesh.new()
    bm_bronze = bmesh.new()
    bm_brass = bmesh.new()
    bm_enamel = bmesh.new()
    bm_emissive = bmesh.new()

    _build_spiral_staircase(bm_cedar, bm_bronze, bm_brass)
    _build_bookshelves_and_books(bm_cedar, bm_enamel)
    _build_reading_nooks(bm_cedar, bm_brass, bm_enamel, bm_emissive)

    created: list[bpy.types.Object] = []
    created.extend(_build_rooftop_telescope(bm_bronze, col_ielts, col_pivots, contract))

    # 5 static meshes grouped cleanly by canonical material (<= 5 static meshes)
    created.append(ck.bmesh_to_object(bm_cedar, "IELTS_Int_Cedar_Wood", "Mat_Cedar_Slat", col_ielts))
    created.append(ck.bmesh_to_object(bm_bronze, "IELTS_Int_Bronze_Metal", "Mat_Bronze_Frame", col_ielts))
    created.append(ck.bmesh_to_object(bm_brass, "IELTS_Int_Brass_Accents", "Mat_Brass_Warm", col_ielts))
    enamel_obj = ck.bmesh_to_object(bm_enamel, "IELTS_Int_Enamel_Books", "Mat_Miniature_Enamel", col_ielts)
    if enamel_obj.data.color_attributes and "Color" in enamel_obj.data.color_attributes:
        enamel_obj.data.color_attributes.active_color = enamel_obj.data.color_attributes["Color"]
    created.append(enamel_obj)
    created.append(ck.bmesh_to_object(bm_emissive, "IELTS_Int_Lamp_Glow", "Mat_Emissive_Warm", col_emissive))

    ck.apply_all_transforms(created)
    return created


if __name__ == "__main__":
    import build_east_wing  # noqa: E402

    bpy.ops.wm.read_factory_settings(use_empty=True)
    contract_data = ck.load_contract()
    build_east_wing.build(contract_data)
    objs = build_ielts_interior(contract_data)
    bpy.context.view_layer.update()

    static_meshes = [o for o in objs if o.type == "MESH" and o.parent is None]
    all_meshes = [o for o in objs if o.type == "MESH"]
    total_tris = sum(sum(max(0, len(p.vertices) - 2) for p in o.data.polygons) for o in all_meshes)
    nm_edges, degen_faces = 0, 0
    for o in all_meshes:
        bm_chk = bmesh.new()
        bm_chk.from_mesh(o.data)
        nm_edges += sum(1 for e in bm_chk.edges if not e.is_manifold)
        degen_faces += sum(1 for f in bm_chk.faces if f.calc_area() < 1e-7)
        bm_chk.free()
        assert len(o.data.uv_layers) >= 1 and o.data.uv_layers[0].name == "UVMap", f"Missing UVMap on {o.name}"

    piv = bpy.data.objects["Pivot_IELTS_Telescope"]
    drift = (piv.matrix_world.translation - Vector((-2.78, 5.38, 8.95))).length
    print(f"[v2_ielts_interior] objs={len(objs)} static={len(static_meshes)} tris={total_tris} nm={nm_edges} degen={degen_faces}")
    print(f"  Pivot_IELTS_Telescope world={tuple(round(v, 4) for v in piv.matrix_world.translation)} drift={drift:.6f}")
    assert len(static_meshes) <= 5 and total_tris <= 1800 and nm_edges == 0 and degen_faces == 0 and drift <= 1e-4
