"""ChillPark 3D Personal HQ Island — Terrain, 4 Stepped Terraces & Grounded Connectors.

Builds museum-grade architectural miniature volcanic-basalt terrain conforming 100% to
`home-src/world_contract.json` in Blender Z-up coordinates (`export_yup=True` maps
Blender `(bx, by, bz)` -> Three.js `(bx, bz, -by)`).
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

import common_kit


# ---------------------------------------------------------------------------
# SDF & 2D Polygon Geometry Helpers
# ---------------------------------------------------------------------------
def _smin(a: float, b: float, k: float) -> float:
    h = max(0.0, min(1.0, 0.5 + 0.5 * (b - a) / k))
    return b * (1.0 - h) + a * h - k * h * (1.0 - h)


def _sd_ellipse(x: float, y: float, cx: float, cy: float, rx: float, ry: float) -> float:
    dx = (x - cx) / rx
    dy = (y - cy) / ry
    k0 = math.hypot(dx, dy)
    if k0 < 1e-6:
        return -min(rx, ry)
    k1 = math.hypot(dx / rx, dy / ry)
    return k0 * (k0 - 1.0) / k1


def _sd_contract_island(x: float, y: float, lobes: Sequence[dict]) -> float:
    """Evaluate smooth-unioned 3-lobe island SDF in Blender XY (by = -tz)."""
    d = 1e9
    for idx, lobe in enumerate(lobes):
        cx = float(lobe["cx"])
        cy = -float(lobe["cz"])
        rx = float(lobe["rx"])
        ry = float(lobe["rz"])
        k = float(lobe.get("sminK", 2.0))
        dl = _sd_ellipse(x, y, cx, cy, rx, ry)
        d = dl if idx == 0 else _smin(d, dl, k)
    return d


def _sd_island_sculpted(x: float, y: float, lobes: Sequence[dict], carve_coves: bool) -> float:
    """Contract 3-lobe SDF with crisp architectural octagonal facets & harbor coves."""
    d = _sd_contract_island(x, y, lobes)
    # Subtle octagonal basalt architectural faceting (keeps coastline sculpted, not blobby)
    ang = math.atan2(y, x)
    facet = 0.14 * math.cos(8.0 * ang + 0.35) + 0.06 * math.cos(16.0 * ang - 0.5)
    d += facet

    if carve_coves:
        # Carve East Harbor Cove around moored skiff Pivot_Dock_Boat (2.2, -10.2)
        # so the skiff floats cleanly in deep open water alongside the South Tidal Jetty.
        d_east_cove = _sd_ellipse(x, y, 2.95, -10.05, 2.25, 2.05)
        d = max(d, -d_east_cove)
        # Complementary West Harbor Cove on west flank of jetty
        d_west_cove = _sd_ellipse(x, y, -2.95, -10.05, 2.05, 1.90)
        d = max(d, -d_west_cove)
        # Preserve South Tidal Jetty pier root clean out to y = -11.35
        d_jetty_core = _sd_ellipse(x, y, 0.0, -9.85, 1.50, 1.60)
        d = _smin(d, d_jetty_core, 0.25)
    return d


def _sample_contour(lobes: Sequence[dict], n_pts: int, iso: float, carve_coves: bool) -> list[tuple[float, float]]:
    """Ray-march star-shaped CCW shoreline contour where sd(x, y) == iso."""
    pts: list[tuple[float, float]] = []
    for i in range(n_pts):
        ang = (2.0 * math.pi * i) / n_pts
        ca, sa = math.cos(ang), math.sin(ang)
        lo, hi = 2.0, 20.0
        for _ in range(28):
            mid = 0.5 * (lo + hi)
            if _sd_island_sculpted(ca * mid, sa * mid, lobes, carve_coves) < iso:
                lo = mid
            else:
                hi = mid
        r = 0.5 * (lo + hi)
        pts.append((ca * r, sa * r))
    return pts


def _offset_polygon_ccw(pts: Sequence[tuple[float, float]], offset: float) -> list[tuple[float, float]]:
    """Offset a simple CCW 2D polygon outward (+offset) or inward (-offset) with clamped miters."""
    n = len(pts)
    out: list[tuple[float, float]] = []
    for i in range(n):
        p_prev = Vector(pts[(i - 1) % n])
        p_curr = Vector(pts[i])
        p_next = Vector(pts[(i + 1) % n])
        e1 = (p_curr - p_prev)
        e2 = (p_next - p_curr)
        if e1.length < 1e-6 or e2.length < 1e-6:
            out.append((p_curr.x, p_curr.y))
            continue
        e1.normalize()
        e2.normalize()
        # Outward normals for CCW polygon: (ey, -ex)
        n1 = Vector((e1.y, -e1.x))
        n2 = Vector((e2.y, -e2.x))
        bis = n1 + n2
        blen = bis.length
        if blen < 1e-5:
            miter = n1 * offset
        else:
            bis /= blen
            denom = max(0.55, bis.dot(n1))
            miter = bis * (offset / denom)
        out.append((p_curr.x + miter.x, p_curr.y + miter.y))
    return out


def _add_extruded_polygon_prism(
    bm: bmesh.types.BMesh,
    pts_top: Sequence[tuple[float, float]],
    z_bot: float,
    z_top: float,
    *,
    chamfer_xy: float = 0.0,
    chamfer_z: float = 0.0,
    batter_bot_xy: float = 0.0,
) -> None:
    """Append a 100% closed-manifold extruded CCW 2D polygon prism with optional chamfer & batter."""
    n = len(pts_top)
    rings_xy: list[list[tuple[float, float]]] = []
    rings_z: list[float] = []

    pts_bot = _offset_polygon_ccw(pts_top, batter_bot_xy) if abs(batter_bot_xy) > 1e-5 else list(pts_top)
    rings_xy.append(pts_bot)
    rings_z.append(z_bot)

    if chamfer_xy > 1e-5 and chamfer_z > 1e-5 and (z_top - z_bot) > chamfer_z * 2.2:
        pts_shoulder = _offset_polygon_ccw(pts_top, chamfer_xy)
        rings_xy.append(pts_shoulder)
        rings_z.append(z_top - chamfer_z)
        rings_xy.append(list(pts_top))
        rings_z.append(z_top)
    else:
        rings_xy.append(list(pts_top))
        rings_z.append(z_top)

    ring_verts: list[list[bmesh.types.BMVert]] = []
    for r_xy, rz in zip(rings_xy, rings_z):
        ring_verts.append([bm.verts.new((x, y, rz)) for (x, y) in r_xy])

    for r_idx in range(len(ring_verts) - 1):
        v_lo = ring_verts[r_idx]
        v_hi = ring_verts[r_idx + 1]
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((v_lo[i], v_lo[j], v_hi[j], v_hi[i]))

    bot_face = bm.faces.new(list(reversed(ring_verts[0])))
    top_face = bm.faces.new(list(ring_verts[-1]))
    bm.normal_update()
    bmesh.ops.triangulate(bm, faces=[bot_face, top_face], quad_method="BEAUTY", ngon_method="EAR_CLIP")


def _add_oriented_beam(
    bm: bmesh.types.BMesh,
    p0: Vector,
    p1: Vector,
    width: float,
    height: float,
    up_hint: Vector = Vector((0.0, 0.0, 1.0)),
) -> None:
    """Append a closed-manifold rectangular beam from p0 to p1."""
    vec = p1 - p0
    length = vec.length
    if length < 1e-5:
        return
    x_axis = vec / length
    side = up_hint.cross(x_axis)
    if side.length < 1e-5:
        side = Vector((0.0, 1.0, 0.0)).cross(x_axis)
    y_axis = side.normalized()
    z_axis = x_axis.cross(y_axis).normalized()

    rot = Matrix((
        (x_axis.x, y_axis.x, z_axis.x, 0.0),
        (x_axis.y, y_axis.y, z_axis.y, 0.0),
        (x_axis.z, y_axis.z, z_axis.z, 0.0),
        (0.0, 0.0, 0.0, 1.0),
    ))
    center = 0.5 * (p0 + p1)
    scale = Matrix.Diagonal(Vector((length, width, height, 1.0)))
    mat = Matrix.Translation(center) @ rot @ scale
    bmesh.ops.create_cube(bm, size=1.0, matrix=mat)


def _add_trapezoid_slab(
    bm: bmesh.types.BMesh,
    center_xy: tuple[float, float],
    rx: float,
    ry: float,
    z_bot: float,
    z_top: float,
    yaw: float = 0.0,
    sides: int = 7,
    seed: int = 1,
    taper: float = 0.86,
) -> None:
    """Append a faceted closed-manifold volcanic basalt rock stratum slab."""
    cx, cy = center_xy
    ca, sa = math.cos(yaw), math.sin(yaw)
    top_pts: list[tuple[float, float]] = []
    bot_pts: list[tuple[float, float]] = []
    for i in range(sides):
        ang = (2.0 * math.pi * i) / sides + 0.17 * seed
        jitter = 0.86 + 0.24 * math.sin(ang * 3.0 + seed * 1.73)
        lx = math.cos(ang) * rx * jitter
        ly = math.sin(ang) * ry * jitter
        wx = cx + lx * ca - ly * sa
        wy = cy + lx * sa + ly * ca
        bot_pts.append((wx, wy))
        tx = cx + (lx * taper) * ca - (ly * taper) * sa
        ty = cy + (lx * taper) * sa + (ly * taper) * ca
        top_pts.append((tx, ty))

    v_bot = [bm.verts.new((x, y, z_bot)) for (x, y) in bot_pts]
    v_top = [bm.verts.new((x, y, z_top)) for (x, y) in top_pts]
    for i in range(sides):
        j = (i + 1) % sides
        bm.faces.new((v_bot[i], v_bot[j], v_top[j], v_top[i]))
    f_bot = bm.faces.new(list(reversed(v_bot)))
    f_top = bm.faces.new(v_top)
    bm.normal_update()
    bmesh.ops.triangulate(bm, faces=[f_bot, f_top], quad_method="BEAUTY", ngon_method="EAR_CLIP")


# ---------------------------------------------------------------------------
# Section Builders
# ---------------------------------------------------------------------------
def _build_island_plinth(
    contract: dict, col_terrain: bpy.types.Collection
) -> list[bpy.types.Object]:
    """Build main stratified volcanic-basalt island plinth dipping to z = -1.60m."""
    lobes = contract["island"]["sdfLobes"]
    z_bottom = float(contract["island"]["plinthBottomY"])  # -1.60
    z_wf = float(contract["island"]["tiers"]["waterfront"])  # 0.75

    bm = bmesh.new()
    n_seg = 96

    # 6 architectural horizontal strata rings from submerged plinth bottom (-1.60m)
    # up to waterfront sub-base (+0.69m, strictly below +0.75m paver slab).
    ring_specs = [
        (z_bottom, +0.28, False),       # Deep submerged volcanic skirt
        (-0.65, +0.10, True),           # Underwater reef ledge (clears boat draft)
        (-0.18, -0.05, True),           # Sub-tidal wave-cut notch
        (+0.14, -0.28, True),           # Tidal volcanic basalt bench above sea level
        (+0.46, -0.52, True),           # Lower cliff stratum shelf
        (z_wf - 0.055, -0.74, True),    # Chamfered waterfront sub-plinth top (z = 0.695)
    ]

    rings: list[list[bmesh.types.BMVert]] = []
    for r_idx, (rz, iso, carve) in enumerate(ring_specs):
        pts = _sample_contour(lobes, n_seg, iso, carve_coves=carve)
        ring_v: list[bmesh.types.BMVert] = []
        for i, (px, py) in enumerate(pts):
            # Subtle deterministic geological strata undulation on mid rings only
            dz = 0.0
            if r_idx in (2, 3, 4):
                ang = (2.0 * math.pi * i) / n_seg
                dz = 0.035 * math.sin(6.0 * ang + r_idx * 1.1) + 0.018 * math.cos(13.0 * ang)
            ring_v.append(bm.verts.new((px, py, rz + dz)))
        rings.append(ring_v)

    for r_idx in range(len(rings) - 1):
        v_lo = rings[r_idx]
        v_hi = rings[r_idx + 1]
        for i in range(n_seg):
            j = (i + 1) % n_seg
            bm.faces.new((v_lo[i], v_lo[j], v_hi[j], v_hi[i]))

    # Clean radial fan caps at bottom & top (guaranteed simple & manifold on star-shaped contour)
    bot_center = bm.verts.new((0.0, 0.0, z_bottom))
    top_center = bm.verts.new((0.0, 0.0, z_wf - 0.055))
    for i in range(n_seg):
        j = (i + 1) % n_seg
        bm.faces.new((bot_center, rings[0][j], rings[0][i]))
        bm.faces.new((top_center, rings[-1][i], rings[-1][j]))

    plinth_obj = common_kit.bmesh_to_object(
        bm, "Plinth_Island_Base", "Mat_Basalt_Plinth", col_terrain, uv_scale=0.18
    )

    # Sculpted basalt cliff strata shelves framing key coastal slopes & promontories
    bm_cliff = bmesh.new()
    strata_defs = [
        # West Onsen promontory stepped basalt headlands
        ((-12.8, 3.8), 2.1, 1.5, -0.40, 0.58, 0.25, 1),
        ((-13.6, 1.6), 1.9, 1.4, -0.50, 0.42, -0.35, 2),
        ((-11.8, 5.9), 2.2, 1.4, -0.30, 0.85, 0.45, 3),
        ((-10.8, 6.6), 1.9, 1.2, 0.20, 1.38, 0.30, 4),
        # NW IELTS Library Tower monumental stepped north basalt cliff backdrop
        ((-5.8, 9.5), 2.4, 1.3, -0.40, 1.15, 0.12, 5),
        ((-2.6, 9.8), 2.6, 1.3, -0.40, 1.55, -0.10, 6),
        ((-3.8, 9.4), 2.2, 1.1, 0.80, 2.35, 0.05, 7),
        ((0.8, 9.4), 2.4, 1.4, -0.40, 1.25, -0.25, 8),
        ((3.8, 8.6), 2.3, 1.5, -0.40, 1.05, -0.42, 9),
        # East 1TakePass coastal basalt cleft & cliff ledges
        ((11.6, 4.8), 1.7, 1.5, -0.40, 0.92, -0.55, 10),
        ((12.1, 1.8), 1.6, 1.8, -0.45, 0.68, -0.12, 11),
        ((11.6, -1.2), 1.7, 1.4, -0.45, 0.56, 0.22, 12),
        # SE Athletic & SW Apothecary coastal rocky ledges
        ((10.5, -5.6), 1.5, 1.3, -0.45, 0.38, 0.40, 13),
        ((7.8, -7.8), 1.8, 1.1, -0.45, 0.34, 0.15, 14),
        ((-7.8, -8.0), 1.8, 1.1, -0.45, 0.36, -0.18, 15),
        ((-10.5, -5.8), 1.6, 1.4, -0.45, 0.42, -0.42, 16),
        # SW thermal brook rocky cove mouth boulders/ledges
        ((-11.8, -2.6), 1.5, 1.1, -0.45, 0.38, -0.28, 17),
        ((-11.2, -4.4), 1.4, 1.0, -0.45, 0.32, 0.18, 18),
    ]
    for cxy, rx, ry, zb, zt, yaw, seed in strata_defs:
        _add_trapezoid_slab(bm_cliff, cxy, rx, ry, zb, zt, yaw=yaw, sides=7, seed=seed, taper=0.84)

    cliff_obj = common_kit.bmesh_to_object(
        bm_cliff, "Cliff_Basalt_Strata", "Mat_Basalt_Plinth", col_terrain, uv_scale=0.28
    )
    return [plinth_obj, cliff_obj]


def _build_terraces_and_copings(
    contract: dict, col_terrain: bpy.types.Collection
) -> list[bpy.types.Object]:
    """Build all 4 architectural stepped terraces with exact flat pads & seawall copings."""
    tiers = contract["island"]["tiers"]
    z_wf = float(tiers["waterfront"])  # 0.75
    z_rd = float(tiers["ridge"])       # 1.65
    z_cr = float(tiers["crown"])       # 2.55
    z_ap = float(tiers["apex"])        # 3.10

    # 1. Waterfront Tier (z = 0.75m): unified South Quay + SW Apothecary + SE Athletic
    # (South Tidal Jetty is built as an adjoining convex stone slab across a 6mm expansion joint)
    # Flat clearances guaranteed:
    # - South Quay around (0, -6.2)
    # - SE Athletic (+6.8, -4.4): [4.0, 9.6] x [-6.7, -2.1] (5.6 x 4.6m)
    # - SW Apothecary (-6.4, -4.8): [-9.0, -3.8] x [-7.0, -2.6] (5.2 x 4.4m) + Sakura (-9.2, -3.5)
    poly_waterfront = [
        (-4.40, -8.15),
        (+4.40, -8.15),
        (+6.20, -7.35),
        (+9.65, -6.85),
        (+10.15, -5.50),
        (+10.15, -2.25),
        (+9.65, -1.80),
        (+4.22, -1.80),
        (+4.22, -2.72),
        (+3.66, -3.35),
        (-3.68, -3.35),
        (-3.68, -2.35),
        (-6.90, -2.35),
        (-9.35, -2.45),
        (-10.05, -3.15),
        (-9.95, -5.10),
        (-9.25, -7.05),
        (-6.20, -7.45),
    ]

    # Convex South Tidal Jetty pier deck slab (z = 0.75m, 6mm architectural stone expansion joint at y = -8.15)
    poly_jetty = [
        (-1.40, -10.50),
        (+1.40, -10.50),
        (+1.40, -8.156),
        (-1.40, -8.156),
    ]

    # 2A. West Onsen Ridge (z = 1.65m):
    # Flat clearance: (-7.6, +2.2) [6.0 x 5.2m] + Pine 1 (-10.8, 5.2) + Pine 3 (-9.8, -0.8)
    poly_ridge_west = [
        (-8.75, -0.55),
        (-7.15, -0.42),
        (-4.55, -0.42),
        (-4.55, +4.50),
        (-6.18, +4.50),
        (-6.28, +5.85),
        (-9.60, +6.10),
        (-11.85, +5.60),
        (-13.30, +3.60),
        (-13.30, +1.35),
        (-12.05, -0.45),
        (-10.45, -1.35),
        (-9.15, -1.25),
    ]

    # 2B. East 1TakePass Ridge (z = 1.65m):
    # Flat clearance: (+7.8, +2.6) [+4.5, +11.1] x [+0.1, +5.1] (6.6 x 5.0m) + Maple (+10.8, -0.2)
    poly_ridge_east = [
        (+4.46, -0.85),
        (+11.25, -0.85),
        (+11.75, +1.50),
        (+11.35, +5.20),
        (+9.60, +6.25),
        (+5.60, +6.25),
        (+4.46, +5.45),
    ]

    # 2C. North-East Ridge Transition Terrace (z = 1.65m) linking north flank behind HQ & east of IELTS
    poly_ridge_ne = [
        (-1.45, +2.92),
        (+4.42, +2.92),
        (+4.42, +6.20),
        (+2.20, +7.65),
        (-0.32, +7.50),
        (-1.45, +6.55),
    ]

    # 3. Crown Tier — ChillPark HQ (z = 2.55m):
    # Flat clearance: (+0.4, -0.2) [-3.4, +4.2] x [-3.2, +2.8] (7.6 x 6.0m)
    # SE chamfer keeps retaining wall cleanly west of Workout building NW corner (+4.3, -2.4)
    poly_crown = [
        (-3.55, -3.30),
        (+3.52, -3.30),
        (+4.12, -2.70),
        (+4.12, +2.90),
        (-3.55, +2.90),
    ]

    # 4. Apex Tier — NW IELTS Library Tower (z = 3.10m):
    # Flat clearance: (-3.8, +6.4) [-6.1, -1.5] x [+4.1, +8.7] (4.6 x 4.6m) + NE spur Pine 2 (-1.0, +8.8)
    # SW step stays >= +4.505 so JP Onsen footprint (y <= +4.50) has zero clash
    poly_apex = [
        (-6.12, +4.508),
        (-4.72, +4.508),
        (-4.72, +4.08),
        (-1.42, +4.08),
        (-1.42, +6.60),
        (-0.35, +7.55),
        (-0.35, +9.15),
        (-1.60, +9.45),
        (-4.60, +9.25),
        (-6.12, +8.75),
    ]

    # Stepped basalt retaining cores (Mat_Basalt_Plinth)
    # Top of retaining core is z_tier - 0.045m, while paver slab bottom is z_tier - 0.060m
    # (15mm internal overlap -> ZERO coplanar faces and ZERO light leaks!).
    bm_ret = bmesh.new()
    _add_extruded_polygon_prism(bm_ret, poly_waterfront, -0.38, z_wf - 0.045, chamfer_xy=0.04, chamfer_z=0.03, batter_bot_xy=0.22)
    # Deep masonry pier substructure beneath South Tidal Jetty (x = ±1.37, crisp 30mm shadow reveal under 2.80m deck)
    common_kit.add_box(bm_ret, (2.74, 2.74, 2.245), center=(0.0, -9.24, -0.4175))

    # Ridge retaining cliffs (seated deeply into plinth at z = 0.54m)
    _add_extruded_polygon_prism(bm_ret, poly_ridge_west, 0.54, z_rd - 0.045, chamfer_xy=0.04, chamfer_z=0.03, batter_bot_xy=0.22)
    _add_extruded_polygon_prism(bm_ret, poly_ridge_east, 0.54, z_rd - 0.045, chamfer_xy=0.04, chamfer_z=0.03, batter_bot_xy=0.22)
    _add_extruded_polygon_prism(bm_ret, poly_ridge_ne, 0.54, z_rd - 0.045, chamfer_xy=0.03, chamfer_z=0.025, batter_bot_xy=0.18)

    # Crown retaining wall: controlled 0.11m batter keeps base <= +4.23m (clear of Workout x = +4.30m)
    _add_extruded_polygon_prism(bm_ret, _offset_polygon_ccw(poly_crown, 0.05), 0.56, z_rd - 0.08, chamfer_xy=0.03, chamfer_z=0.025, batter_bot_xy=0.08)
    _add_extruded_polygon_prism(bm_ret, poly_crown, z_rd - 0.14, z_cr - 0.045, chamfer_xy=0.035, chamfer_z=0.025, batter_bot_xy=0.11)

    # Apex retaining core seated down through Crown/Ridge (tight 0.02m batter avoids Onsen y=4.50 clash)
    _add_extruded_polygon_prism(bm_ret, _offset_polygon_ccw(poly_apex, 0.04), 0.66, z_cr - 0.08, chamfer_xy=0.03, chamfer_z=0.025, batter_bot_xy=0.08)
    _add_extruded_polygon_prism(bm_ret, poly_apex, z_cr - 0.14, z_ap - 0.045, chamfer_xy=0.03, chamfer_z=0.025, batter_bot_xy=0.02)

    ret_obj = common_kit.bmesh_to_object(
        bm_ret, "Plinth_Tier_Retaining", "Mat_Basalt_Plinth", col_terrain, uv_scale=0.35
    )

    # Precision architectural basalt paver top slabs (Mat_Basalt_Paver) at EXACT contract Z
    bm_paver = bmesh.new()
    paver_specs = [
        (poly_waterfront, z_wf),
        (poly_jetty, z_wf),
        (poly_ridge_west, z_rd),
        (poly_ridge_east, z_rd),
        (poly_ridge_ne, z_rd),
        (poly_crown, z_cr),
        (poly_apex, z_ap),
    ]
    for poly, zt in paver_specs:
        _add_extruded_polygon_prism(
            bm_paver,
            poly,
            zt - 0.060,
            zt,
            chamfer_xy=0.025,
            chamfer_z=0.020,
            batter_bot_xy=0.035,
        )

    paver_obj = common_kit.bmesh_to_object(
        bm_paver, "Plinth_Tier_Pavers", "Mat_Basalt_Paver", col_terrain, uv_scale=0.45
    )

    # Coastal seawall coping kerbs, cove rock steps & South Tidal Jetty sea steps (Mat_Basalt_Paver)
    # Strictly outside all 6 landmark flat clearance pads!
    bm_cope = bmesh.new()
    # Segmented coastal seawall coping blocks along South Quay & outer harbor rims (z_wf -> z_wf + 0.09)
    seawall_runs = [
        # (p0, p1, z_base, width, height)
        (Vector((+1.55, -8.02, z_wf)), Vector((+4.32, -8.02, z_wf)), 0.22, 0.09),
        (Vector((-4.32, -8.02, z_wf)), Vector((-1.55, -8.02, z_wf)), 0.22, 0.09),
        (Vector((+4.48, -7.95, z_wf)), Vector((+6.15, -7.22, z_wf)), 0.22, 0.09),
        (Vector((-6.15, -7.32, z_wf)), Vector((-4.48, -7.95, z_wf)), 0.22, 0.09),
        (Vector((+9.96, -5.45, z_wf)), Vector((+9.96, -2.35, z_wf)), 0.20, 0.08),
        (Vector((-9.78, -5.15, z_wf)), Vector((-9.15, -6.95, z_wf)), 0.20, 0.08),
        # Upper overlook low parapet kerbs (strictly outside building pads)
        (Vector((-3.46, -3.21, z_cr)), Vector((-1.30, -3.21, z_cr)), 0.16, 0.07),
        (Vector((+1.70, -3.21, z_cr)), Vector((+3.55, -3.21, z_cr)), 0.16, 0.07),
        (Vector((-5.98, +8.88, z_ap)), Vector((-1.65, +9.30, z_ap)), 0.18, 0.08),
        (Vector((-11.65, +5.45, z_rd)), Vector((-13.12, +3.60, z_rd)), 0.18, 0.08),
        (Vector((+11.20, +5.15, z_rd)), Vector((+9.55, +6.12, z_rd)), 0.18, 0.08),
    ]
    for p0, p1, w, h in seawall_runs:
        # Embed 12mm into slab so bottom face is never coplanar with slab top
        p0_c = Vector((p0.x, p0.y, p0.z + 0.5 * h - 0.006))
        p1_c = Vector((p1.x, p1.y, p1.z + 0.5 * h - 0.006))
        _add_oriented_beam(bm_cope, p0_c, p1_c, width=w, height=h + 0.012)

    # South Tidal Jetty descending basalt sea steps dipping from z = 0.75m down to z = -0.22m
    # Bottom sits at z = -1.46m (embedded inside jetty foundation, clear of plinth bottom -1.60m!)
    step_z_levels = [0.51, 0.27, 0.03, -0.21]
    for idx, sz in enumerate(step_z_levels):
        y_center = -10.63 - idx * 0.26
        step_h = sz - (-1.46)
        common_kit.add_box(
            bm_cope,
            (2.28 - idx * 0.04, 0.28, step_h),
            center=(0.0, y_center, -1.46 + 0.5 * step_h),
        )

    # Rocky coastal cove steps (SW cove beside jetty & SE cove beside Athletic terrace)
    # Bottom sits at z = -0.52m (clear of cliff strata bottom -0.45m!)
    cove_steps = [
        # West harbor cove tide steps dipping to -0.14m
        ((-5.3, -7.85), 1.45, 0.36, -0.52, 0.48, 0.30),
        ((-5.45, -8.18), 1.35, 0.36, -0.52, 0.18, 0.30),
        ((-5.60, -8.50), 1.25, 0.36, -0.52, -0.14, 0.30),
        # SE athletic cove tide steps dipping to -0.14m
        ((5.35, -7.78), 1.45, 0.36, -0.52, 0.48, -0.35),
        ((5.52, -8.12), 1.35, 0.36, -0.52, 0.18, -0.35),
        ((5.68, -8.45), 1.25, 0.36, -0.52, -0.14, -0.35),
    ]
    for (cx, cy), sx, sy, zb, zt, yaw in cove_steps:
        common_kit.add_box(
            bm_cope, (sx, sy, zt - zb), center=(cx, cy, 0.5 * (zb + zt)), rot_euler=(0.0, 0.0, yaw)
        )

    cope_obj = common_kit.bmesh_to_object(
        bm_cope, "Plinth_Seawall_Coping", "Mat_Basalt_Paver", col_terrain, uv_scale=0.5, bevel_width=0.008, bevel_segments=1
    )

    # South Tidal Jetty oak mooring timber edging & vertical marine fenders (Mat_Oak_Deck)
    bm_timber = bmesh.new()
    for sign in (-1.0, 1.0):
        # Horizontal smoked-oak mooring curb offset 10mm from jetty basalt edge (x = ±1.40)
        common_kit.add_box(
            bm_timber,
            (0.085, 2.32, 0.11),
            center=(sign * 1.452, -9.32, z_wf - 0.065),
        )
        # 4 vertical oak fender rubbing posts per side dipping below waterline (-0.30m, clear of -0.38m)
        for fy in (-8.38, -9.00, -9.64, -10.26):
            common_kit.add_box(
                bm_timber,
                (0.075, 0.09, 1.00),
                center=(sign * 1.460, fy, 0.20),
            )
    # South tip timber nosing bar (above first sea step)
    common_kit.add_box(bm_timber, (2.78, 0.08, 0.09), center=(0.0, -10.50, z_wf - 0.055))

    timber_obj = common_kit.bmesh_to_object(
        bm_timber, "Plinth_Jetty_Timber", "Mat_Oak_Deck", col_terrain, uv_scale=0.6, bevel_width=0.006, bevel_segments=1
    )

    return [ret_obj, paver_obj, cope_obj, timber_obj]


def _build_thermal_brook(
    contract: dict,
    col_terrain: bpy.types.Collection,
    col_glass: bpy.types.Collection,
) -> list[bpy.types.Object]:
    """Carved volcanic-basalt thermal runoff stone brook descending from Onsen to SW Cove."""
    # Spine waypoints descending cleanly from West Onsen ridge -> under West Footbridge -> SW cove
    # Cleared >= 0.45m west of north bridge abutment (-7.6, -0.2), passing directly under arch midpoint (-7.0, -1.35)
    pools = [
        ((-8.65, -0.60), (-8.05, -0.98), 1.44, 0.34),  # Upper weir leaving West Onsen ridge
        ((-8.05, -0.98), (-7.20, -1.34), 1.06, 0.40),  # Cascade pool approaching footbridge
        ((-7.20, -1.34), (-7.75, -1.68), 0.70, 0.46),  # Main pool directly under arched footbridge
        ((-7.75, -1.68), (-9.25, -1.96), 0.48, 0.44),  # Ravine run north of Apothecary terrace
        ((-9.25, -1.96), (-10.60, -2.46), 0.26, 0.48), # Lower stepped basin
        ((-10.60, -2.46), (-11.75, -3.32), 0.04, 0.56),# Outflow into SW rocky ocean cove
    ]

    bm_stone = bmesh.new()
    bm_water = bmesh.new()

    for idx, (p0_xy, p1_xy, zw, hw) in enumerate(pools):
        p0 = Vector((p0_xy[0], p0_xy[1], 0.0))
        p1 = Vector((p1_xy[0], p1_xy[1], 0.0))
        vec = p1 - p0
        seg_len = vec.length + 0.22
        yaw = math.atan2(vec.y, vec.x)
        mid = 0.5 * (p0 + p1)
        perp = Vector((-math.sin(yaw), math.cos(yaw), 0.0))

        # Solid stone riverbed basin seated deep into terrain (bottom z = -0.28m, clear of -0.38m)
        bed_z = zw - 0.09
        bed_h = max(0.24, bed_z - (-0.28))
        common_kit.add_box(
            bm_stone,
            (seg_len, hw * 2.0 + 0.56, bed_h),
            center=(mid.x, mid.y, -0.28 + 0.5 * bed_h),
            rot_euler=(0.0, 0.0, yaw),
        )

        # Raised sculpted basalt stone banks framing left & right of channel (never coplanar with 1.65m)
        for side in (-1.0, 1.0):
            bank_xy = mid + perp * (side * (hw + 0.16))
            bank_top = zw + 0.10 + (0.03 if side > 0 else 0.0)
            if abs(bank_top - 1.65) < 0.015:
                bank_top = 1.61
            bank_h = bank_top - (bed_z - 0.08)
            common_kit.add_box(
                bm_stone,
                (seg_len + 0.06, 0.26, bank_h),
                center=(bank_xy.x, bank_xy.y, (bed_z - 0.08) + 0.5 * bank_h),
                rot_euler=(0.0, 0.0, yaw),
            )

        # Sculpted weir lip stone at downstream end of each stepped pool
        if idx < len(pools) - 1:
            weir_h = 0.14
            common_kit.add_box(
                bm_stone,
                (0.14, hw * 2.0 + 0.12, weir_h),
                center=(p1.x, p1.y, zw - 0.09),
                rot_euler=(0.0, 0.0, yaw),
            )

        # Closed-manifold water surface slab cleanly offset >= 15mm above bed & inside banks
        common_kit.add_box(
            bm_water,
            (seg_len - 0.04, hw * 1.92, 0.036),
            center=(mid.x, mid.y, zw - 0.018),
            rot_euler=(0.0, 0.0, yaw),
        )

        # Thin descending cascade water veil connecting pool idx -> pool idx+1
        if idx < len(pools) - 1:
            next_zw = pools[idx + 1][2]
            drop = zw - next_zw
            if drop > 0.05:
                common_kit.add_box(
                    bm_water,
                    (0.06, hw * 1.50, drop + 0.04),
                    center=(p1.x + math.cos(yaw) * 0.05, p1.y + math.sin(yaw) * 0.05, next_zw + 0.5 * drop),
                    rot_euler=(0.0, 0.0, yaw),
                )

    stone_obj = common_kit.bmesh_to_object(
        bm_stone, "Plinth_Brook_Channel", "Mat_Basalt_Plinth", col_terrain, uv_scale=0.45, bevel_width=0.01, bevel_segments=1
    )
    water_obj = common_kit.bmesh_to_object(
        bm_water, "Water_Thermal_Brook", "Mat_Water_Onsen", col_glass, uv_scale=0.5, smooth=False
    )
    return [stone_obj, water_obj]


def _build_grand_basalt_stair(
    contract: dict,
    col_terrain: bpy.types.Collection,
    col_emissive: bpy.types.Collection,
    bm_led: bmesh.types.BMesh,
) -> list[bpy.types.Object]:
    """Connector 1: Grand Basalt Stair from South Quay (0.0, -6.2, 0.75) -> HQ (0.4, -3.0, 2.55)."""
    p0 = Vector((0.0, -6.2, 0.75))
    p1 = Vector((0.4, -3.0, 2.55))
    horiz = Vector((p1.x - p0.x, p1.y - p0.y, 0.0))
    span = horiz.length
    fwd = horiz.normalized()
    right = Vector((fwd.y, -fwd.x, 0.0))
    yaw = math.atan2(fwd.y, fwd.x)

    # 9 stone treads rise to 2.37m; final 10th riser steps cleanly up onto Crown Tier (z = 2.55m) at y = -3.30
    # Zero coplanar overlap with Crown Paver slab and zero encroachment into HQ footprint (y >= -2.80)!
    stair_span = span - 0.30
    n_risers = 10
    dz = (p1.z - p0.z) / n_risers       # 0.180m
    run = stair_span / (n_risers - 1)   # ~0.325m
    clear_w = 1.90
    cheek_w = 0.22

    bm_treads = bmesh.new()
    bm_carriage = bmesh.new()
    bm_rails = bmesh.new()

    for i in range(n_risers - 1):
        step_top_z = p0.z + (i + 1) * dz
        # Grounded basalt riser/carriage core embedded 8mm into tread slab (zero coplanar w/ LEDs!)
        core_d = run + 0.03
        core_center_s = (i + 0.5) * run
        core_xy = Vector((p0.x, p0.y, 0.0)) + fwd * core_center_s
        core_top = step_top_z - 0.040
        core_h = core_top - 0.62
        common_kit.add_box(
            bm_carriage,
            (core_d, clear_w - 0.02, core_h),
            center=(core_xy.x, core_xy.y, 0.62 + 0.5 * core_h),
            rot_euler=(0.0, 0.0, yaw),
        )

        # Cantilevered architectural basalt paver tread (0.048m thick, 28mm forward nosing overhang)
        tread_xy = Vector((p0.x, p0.y, 0.0)) + fwd * (core_center_s - 0.014)
        common_kit.add_box(
            bm_treads,
            (run + 0.034, clear_w, 0.048),
            center=(tread_xy.x, tread_xy.y, step_top_z - 0.024),
            rot_euler=(0.0, 0.0, yaw),
        )

        # Recessed warm 2500K under-tread LED strip (>= 12mm clear of riser & 8mm below tread soffit)
        led_xy = Vector((p0.x, p0.y, 0.0)) + fwd * (i * run - 0.016)
        common_kit.add_box(
            bm_led,
            (0.014, clear_w - 0.14, 0.012),
            center=(led_xy.x, led_xy.y, step_top_z - 0.062),
            rot_euler=(0.0, 0.0, yaw),
        )

    # 10th warm under-nosing LED tucked under the Crown Tier southern lip at y = -3.30
    top_led_xy = Vector((p0.x, p0.y, 0.0)) + fwd * (stair_span - 0.014)
    common_kit.add_box(
        bm_led,
        (0.014, clear_w - 0.14, 0.012),
        center=(top_led_xy.x, top_led_xy.y, p1.z - 0.068),
        rot_euler=(0.0, 0.0, yaw),
    )

    # Solid stepped basalt cheek walls terminating cleanly at stair_span (y <= -3.28, clear of HQ y >= -2.80!)
    for side in (-1.0, 1.0):
        lat_off = side * (0.5 * clear_w + 0.5 * cheek_w + 0.008)
        n_blocks = 5
        b_len = (stair_span + 0.06) / n_blocks
        for bi in range(n_blocks):
            s_mid = -0.06 + (bi + 0.5) * b_len
            z_top_b = p0.z + 0.34 + (bi + 0.52) * ((p1.z - p0.z) / n_blocks)
            z_top_b = min(z_top_b, p1.z + 0.16)
            b_xy = Vector((p0.x, p0.y, 0.0)) + fwd * s_mid + right * lat_off
            b_h = z_top_b - 0.62
            common_kit.add_box(
                bm_carriage,
                (b_len + 0.02, cheek_w, b_h),
                center=(b_xy.x, b_xy.y, 0.62 + 0.5 * b_h),
                rot_euler=(0.0, 0.0, yaw),
            )
            # Crisp basalt paver coping cap on each cheek step (embedded 10mm)
            common_kit.add_box(
                bm_treads,
                (b_len + 0.03, cheek_w + 0.03, 0.045),
                center=(b_xy.x, b_xy.y, z_top_b + 0.012),
                rot_euler=(0.0, 0.0, yaw),
            )

        # Slender blackened-bronze handrail mounted along cheek wall (stops cleanly before y = -3.10)
        rail_p0 = Vector((p0.x, p0.y, p0.z + 0.86)) + right * lat_off
        rail_p1 = Vector((p0.x, p0.y, p1.z + 0.82)) + fwd * stair_span + right * lat_off
        _add_oriented_beam(bm_rails, rail_p0, rail_p1, width=0.036, height=0.032)
        for st_t in (0.04, 0.35, 0.66, 0.96):
            post_top = rail_p0.lerp(rail_p1, st_t)
            post_bot = Vector((post_top.x, post_top.y, post_top.z - 0.62))
            _add_oriented_beam(bm_rails, post_bot, post_top, width=0.026, height=0.026)

    treads_obj = common_kit.bmesh_to_object(
        bm_treads, "Stair_Grand_Basalt", "Mat_Basalt_Paver", col_terrain, uv_scale=0.55, bevel_width=0.006, bevel_segments=1
    )
    carriage_obj = common_kit.bmesh_to_object(
        bm_carriage, "Stair_Grand_Carriage", "Mat_Basalt_Plinth", col_terrain, uv_scale=0.45
    )
    rails_obj = common_kit.bmesh_to_object(
        bm_rails, "Stair_Grand_Rails", "Mat_Bronze_Frame", col_terrain, uv_scale=0.8
    )
    return [treads_obj, carriage_obj, rails_obj]


def _build_west_footbridge(
    contract: dict,
    col_terrain: bpy.types.Collection,
    bm_led: bmesh.types.BMesh,
) -> list[bpy.types.Object]:
    """Connector 2: Arched West Cedar-Bronze Footbridge (-6.4, -2.5, 0.75) -> (-7.6, -0.2, 1.65)."""
    p0 = Vector((-6.4, -2.5, 0.75))
    p1 = Vector((-7.6, -0.2, 1.65))
    horiz = Vector((p1.x - p0.x, p1.y - p0.y, 0.0))
    span = horiz.length
    fwd = horiz.normalized()
    right = Vector((fwd.y, -fwd.x, 0.0))
    yaw = math.atan2(fwd.y, fwd.x)

    deck_w = 1.36
    arch_rise = 0.24

    def bridge_pt(t: float, lat: float = 0.0, z_off: float = 0.0) -> Vector:
        base = p0.lerp(p1, t)
        arch_z = arch_rise * math.sin(math.pi * t)
        return Vector((base.x, base.y, base.z + arch_z + z_off)) + right * lat

    bm_abut = bmesh.new()
    bm_oak = bmesh.new()
    bm_cedar = bmesh.new()
    bm_bronze = bmesh.new()

    # Grounded basalt stone abutments tucked cleanly inside terrace rims (clear of oak planks by >= 16mm)
    abut0 = Vector((p0.x, p0.y, 0.0)) + fwd * 0.02
    common_kit.add_box(bm_abut, (0.44, deck_w + 0.32, 0.36), center=(abut0.x, abut0.y, p0.z - 0.21), rot_euler=(0.0, 0.0, yaw))
    abut1 = Vector((p1.x, p1.y, 0.0)) - fwd * 0.04
    common_kit.add_box(bm_abut, (0.46, deck_w + 0.32, 1.14), center=(abut1.x, abut1.y, p1.z - 0.60), rot_euler=(0.0, 0.0, yaw))

    # Recessed warm abutment step accents
    for ab_pt, ab_z in ((abut0 + fwd * 0.16, p0.z + 0.05), (abut1 - fwd * 0.18, p1.z + 0.05)):
        for side in (-1.0, 1.0):
            lp = ab_pt + right * (side * (0.5 * deck_w + 0.08))
            common_kit.add_box(bm_led, (0.04, 0.04, 0.06), center=(lp.x, lp.y, ab_z), rot_euler=(0.0, 0.0, yaw))

    # 16 individually gapped arched smoked-oak deck planks (Mat_Oak_Deck)
    n_planks = 16
    plank_depth = (span / n_planks) - 0.014
    for i in range(n_planks):
        t = (i + 0.5) / n_planks
        pt = bridge_pt(t, 0.0, 0.018)
        p_a = bridge_pt(max(0.0, t - 0.02))
        p_b = bridge_pt(min(1.0, t + 0.02))
        dz_ds = (p_b.z - p_a.z) / max(1e-4, Vector((p_b.x - p_a.x, p_b.y - p_a.y)).length)
        pitch = -math.atan(dz_ds)
        rot_m = Euler((0.0, pitch, yaw), "XYZ")
        common_kit.add_box(bm_oak, (plank_depth, deck_w, 0.044), center=pt, rot_euler=rot_m)

    # Twin arched architectural cedar stringers & transverse cross-ties (Mat_Cedar_Slat)
    # Embedded 14mm into plank underside so ZERO air gap and >= 10mm separation from all plank planes!
    n_arch_seg = 10
    for side in (-1.0, 1.0):
        lat = side * (0.5 * deck_w - 0.07)
        for i in range(n_arch_seg):
            t0 = i / n_arch_seg
            t1 = (i + 1) / n_arch_seg
            _add_oriented_beam(bm_cedar, bridge_pt(t0, lat, -0.062), bridge_pt(t1, lat, -0.062), width=0.095, height=0.145)
    for ti in (0.15, 0.38, 0.62, 0.85):
        _add_oriented_beam(
            bm_cedar,
            bridge_pt(ti, -(0.5 * deck_w - 0.12), -0.105),
            bridge_pt(ti, +(0.5 * deck_w - 0.12), -0.105),
            width=0.065,
            height=0.072,
        )

    # Blackened-bronze stanchions, curved top rails & twin horizontal tension mid-rails
    rail_h = 0.78
    for side in (-1.0, 1.0):
        lat = side * (0.5 * deck_w + 0.035)
        for pi in range(5):
            t = pi / 4.0
            base_pt = bridge_pt(t, lat, -0.11)
            top_pt = bridge_pt(t, lat, rail_h)
            _add_oriented_beam(bm_bronze, base_pt, top_pt, width=0.032, height=0.032)
        for i in range(n_arch_seg):
            t0 = i / n_arch_seg
            t1 = (i + 1) / n_arch_seg
            _add_oriented_beam(bm_bronze, bridge_pt(t0, lat, rail_h), bridge_pt(t1, lat, rail_h), width=0.042, height=0.034)
            _add_oriented_beam(bm_bronze, bridge_pt(t0, lat, 0.48), bridge_pt(t1, lat, 0.48), width=0.015, height=0.015)
            _add_oriented_beam(bm_bronze, bridge_pt(t0, lat, 0.24), bridge_pt(t1, lat, 0.24), width=0.015, height=0.015)

    abut_obj = common_kit.bmesh_to_object(
        bm_abut, "Bridge_West_Abutments", "Mat_Basalt_Plinth", col_terrain, uv_scale=0.45, bevel_width=0.01, bevel_segments=1
    )
    oak_obj = common_kit.bmesh_to_object(
        bm_oak, "Bridge_West_OakDeck", "Mat_Oak_Deck", col_terrain, uv_scale=0.7, bevel_width=0.004, bevel_segments=1
    )
    cedar_obj = common_kit.bmesh_to_object(
        bm_cedar, "Bridge_West_CedarStringers", "Mat_Cedar_Slat", col_terrain, uv_scale=0.6
    )
    bronze_obj = common_kit.bmesh_to_object(
        bm_bronze, "Bridge_West_BronzeRails", "Mat_Bronze_Frame", col_terrain, uv_scale=0.8
    )
    return [abut_obj, oak_obj, cedar_obj, bronze_obj]


def _build_north_travertine_stair(
    contract: dict,
    col_terrain: bpy.types.Collection,
    bm_led: bmesh.types.BMesh,
) -> list[bpy.types.Object]:
    """Connector 3: North Travertine Gallery Stair (-1.2, +2.4, 2.55) -> (-3.8, +4.4, 3.10)."""
    p0 = Vector((-1.2, 2.4, 2.55))
    p1 = Vector((-3.8, 4.4, 3.10))
    horiz = Vector((p1.x - p0.x, p1.y - p0.y, 0.0))
    span = horiz.length
    fwd = horiz.normalized()
    right = Vector((fwd.y, -fwd.x, 0.0))
    yaw = math.atan2(fwd.y, fwd.x)

    # Start cleanly north of HQ (y > 2.40) and terminate cleanly south of IELTS (y < 4.50)
    # 4 travertine treads rise from 2.66m to 2.99m; final 5th riser steps smoothly onto Apex Tier (3.10m)!
    # Zero coplanar faces with Apex Paver and zero cheek encroachment into HQ or IELTS footprints!
    s_start = 0.56
    s_end = span - 0.72
    active_span = s_end - s_start
    n_risers = 5
    dz = (p1.z - p0.z) / n_risers        # 0.110m
    run = active_span / (n_risers - 1)   # ~0.50m
    clear_w = 1.46
    cheek_w = 0.16

    bm_trav = bmesh.new()
    bm_bronze = bmesh.new()

    for i in range(n_risers - 1):
        step_top = p0.z + (i + 1) * dz
        s_mid = s_start + (i + 0.5) * run
        xy = Vector((p0.x, p0.y, 0.0)) + fwd * s_mid
        # Solid travertine gallery block extending cleanly down to z = 1.52m (seats into NE ridge & Crown!)
        h_core = (step_top - 0.036) - 1.52
        common_kit.add_box(
            bm_trav,
            (run + 0.02, clear_w - 0.02, h_core),
            center=(xy.x, xy.y, 1.52 + 0.5 * h_core),
            rot_euler=(0.0, 0.0, yaw),
        )
        # Proud travertine gallery tread slab (24mm forward nosing overhang)
        t_xy = Vector((p0.x, p0.y, 0.0)) + fwd * (s_mid - 0.012)
        common_kit.add_box(
            bm_trav,
            (run + 0.032, clear_w, 0.042),
            center=(t_xy.x, t_xy.y, step_top - 0.021),
            rot_euler=(0.0, 0.0, yaw),
        )
        # Recessed warm under-nosing gallery LED ribbon (4mm clear forward of riser face!)
        l_xy = Vector((p0.x, p0.y, 0.0)) + fwd * (s_start + i * run - 0.020)
        common_kit.add_box(
            bm_led,
            (0.012, clear_w - 0.14, 0.012),
            center=(l_xy.x, l_xy.y, step_top - 0.056),
            rot_euler=(0.0, 0.0, yaw),
        )

    # Low architectural honed-travertine gallery cheek walls & slender bronze handrails
    for side in (-1.0, 1.0):
        lat = side * (0.5 * clear_w + 0.5 * cheek_w + 0.008)
        # Trim diagonal NE cheek slightly shorter so it stays strictly south of IELTS south wall (y = 4.50)
        c_start = s_start + (0.04 if side < 0 else 0.0)
        c_end = s_end - (0.38 if side > 0 else 0.0)
        c_span = max(0.8, c_end - c_start)
        for bi in range(3):
            b_len = c_span / 3.0
            s_mid = c_start + (bi + 0.5) * b_len
            zt = p0.z + 0.24 + (bi + 0.5) * ((p1.z - p0.z) / 3.0)
            xy = Vector((p0.x, p0.y, 0.0)) + fwd * s_mid + right * lat
            bh = zt - 1.52
            common_kit.add_box(
                bm_trav,
                (b_len + 0.02, cheek_w, bh),
                center=(xy.x, xy.y, 1.52 + 0.5 * bh),
                rot_euler=(0.0, 0.0, yaw),
            )
        r0 = Vector((p0.x, p0.y, p0.z + 0.84)) + fwd * c_start + right * lat
        r1 = Vector((p0.x, p0.y, p1.z + 0.78)) + fwd * c_end + right * lat
        _add_oriented_beam(bm_bronze, r0, r1, width=0.036, height=0.030)
        _add_oriented_beam(
            bm_bronze,
            Vector((r0.x, r0.y, r0.z - 0.34)),
            Vector((r1.x, r1.y, r1.z - 0.34)),
            width=0.016,
            height=0.016,
        )
        for st_t in (0.06, 0.50, 0.94):
            pt = r0.lerp(r1, st_t)
            _add_oriented_beam(bm_bronze, Vector((pt.x, pt.y, pt.z - 0.62)), pt, width=0.026, height=0.026)

    trav_obj = common_kit.bmesh_to_object(
        bm_trav, "Stair_North_Travertine", "Mat_Travertine_Wall", col_terrain, uv_scale=0.45, bevel_width=0.006, bevel_segments=1
    )
    rails_obj = common_kit.bmesh_to_object(
        bm_bronze, "Stair_North_BronzeRails", "Mat_Bronze_Frame", col_terrain, uv_scale=0.8
    )
    return [trav_obj, rails_obj]


def _build_east_skywalk(
    contract: dict,
    col_terrain: bpy.types.Collection,
    bm_led: bmesh.types.BMesh,
) -> list[bpy.types.Object]:
    """Connector 4: East Bronze Sky-Walk (+3.8, +0.8, 2.55) -> (+5.2, +2.2, 1.65)."""
    p0 = Vector((3.8, 0.8, 2.55))
    p1 = Vector((5.2, 2.2, 1.65))
    horiz = Vector((p1.x - p0.x, p1.y - p0.y, 0.0))
    span = horiz.length
    fwd = horiz.normalized()
    right = Vector((fwd.y, -fwd.x, 0.0))
    yaw = math.atan2(fwd.y, fwd.x)

    clear_w = 1.28
    n_steps = 6
    dz = (p1.z - p0.z) / n_steps  # -0.150m per step
    run = span / n_steps          # ~0.330m

    bm_foot = bmesh.new()
    bm_oak = bmesh.new()
    bm_truss = bmesh.new()

    # Grounded basalt anchor footings tucked cleanly flush below terrace top (-8mm) so zero protrusion
    # into HQ (x <= 3.80) or 1TakePass landing (z = 1.65m)!
    land_xy = Vector((p1.x, p1.y, 0.0)) + fwd * 0.14
    common_kit.add_box(bm_foot, (0.64, clear_w + 0.32, 0.18), center=(land_xy.x, land_xy.y, p1.z - 0.098), rot_euler=(0.0, 0.0, yaw))
    anchor_xy = Vector((p0.x, p0.y, 0.0)) + fwd * 0.12
    common_kit.add_box(bm_foot, (0.42, clear_w + 0.28, 0.20), center=(anchor_xy.x, anchor_xy.y, p0.z - 0.108), rot_euler=(0.0, 0.0, yaw))

    # Descending oak boardwalk steps (Mat_Oak_Deck) starting cleanly east of HQ edge (s >= 0.10)
    # and arriving cleanly onto 1TakePass ridge landing at z = 1.65m
    step_start = 0.08
    step_span = span - step_start
    step_run = step_span / n_steps
    for i in range(n_steps):
        s_mid = step_start + (i + 0.5) * step_run
        z_step = p0.z + (i + 1) * dz
        xy = Vector((p0.x, p0.y, 0.0)) + fwd * s_mid
        common_kit.add_box(
            bm_oak,
            (step_run + 0.02, clear_w, 0.044),
            center=(xy.x, xy.y, z_step + 0.006 if i < n_steps - 1 else p1.z - 0.028),
            rot_euler=(0.0, 0.0, yaw),
        )

    # Twin slender blackened-bronze Warren side trusses + portal struts (Mat_Bronze_Frame)
    truss_h = 0.86
    for side in (-1.0, 1.0):
        lat = side * (0.5 * clear_w + 0.042)
        b0 = Vector((p0.x, p0.y, p0.z - 0.06)) + right * lat
        b1 = Vector((p1.x, p1.y, p1.z - 0.06)) + right * lat
        t0 = Vector((p0.x, p0.y, p0.z + truss_h)) + right * lat
        t1 = Vector((p1.x, p1.y, p1.z + truss_h)) + right * lat

        # Bottom & top structural chords
        _add_oriented_beam(bm_truss, b0, b1, width=0.044, height=0.056)
        _add_oriented_beam(bm_truss, t0, t1, width=0.044, height=0.036)

        # End vertical posts & Warren diagonal web struts (4 bays)
        n_bays = 4
        for bi in range(n_bays + 1):
            u = bi / n_bays
            pb = b0.lerp(b1, u)
            pt = t0.lerp(t1, u)
            if bi in (0, n_bays):
                _add_oriented_beam(bm_truss, pb - Vector((0.0, 0.0, 0.06)), pt, width=0.036, height=0.036)
            else:
                _add_oriented_beam(bm_truss, pb, pt, width=0.020, height=0.020)
            if bi < n_bays:
                u_next = (bi + 1) / n_bays
                if bi % 2 == 0:
                    _add_oriented_beam(bm_truss, pb, t0.lerp(t1, u_next), width=0.022, height=0.022)
                else:
                    _add_oriented_beam(bm_truss, pt, b0.lerp(b1, u_next), width=0.022, height=0.022)

        # Angled steel/bronze structural V-strut anchored firmly into Ridge Tier (z = 1.56m)
        mid_b = b0.lerp(b1, 0.52)
        foot_pt = Vector((mid_b.x + fwd.x * 0.28, mid_b.y + fwd.y * 0.28, 1.56))
        _add_oriented_beam(bm_truss, foot_pt, mid_b, width=0.046, height=0.046)

        # Subtle warm linear LED strip tucked 14mm beneath bottom bronze chord
        led_0 = b0.lerp(b1, 0.08) - Vector((0.0, 0.0, 0.044))
        led_1 = b0.lerp(b1, 0.92) - Vector((0.0, 0.0, 0.044))
        _add_oriented_beam(bm_led, led_0, led_1, width=0.014, height=0.012)

    # Transverse bronze under-deck cross-beams tying the two Warren trusses rigidly
    for u in (0.15, 0.50, 0.85):
        lat_v = right * (0.5 * clear_w + 0.02)
        c_pt = Vector((p0.x, p0.y, p0.z - 0.07)).lerp(Vector((p1.x, p1.y, p1.z - 0.07)), u)
        _add_oriented_beam(bm_truss, c_pt - lat_v, c_pt + lat_v, width=0.042, height=0.042)

    foot_obj = common_kit.bmesh_to_object(
        bm_foot, "Bridge_East_Skywalk_Footings", "Mat_Basalt_Plinth", col_terrain, uv_scale=0.5, bevel_width=0.008, bevel_segments=1
    )
    oak_obj = common_kit.bmesh_to_object(
        bm_oak, "Bridge_East_Skywalk_Oak", "Mat_Oak_Deck", col_terrain, uv_scale=0.7, bevel_width=0.004, bevel_segments=1
    )
    truss_obj = common_kit.bmesh_to_object(
        bm_truss, "Bridge_East_Skywalk_Truss", "Mat_Bronze_Frame", col_terrain, uv_scale=0.8
    )
    return [foot_obj, oak_obj, truss_obj]


# ---------------------------------------------------------------------------
# Public Builder Entry Point
# ---------------------------------------------------------------------------
def build(contract: dict) -> list[bpy.types.Object]:
    """Build complete ChillPark Island terrain, 4 stepped tiers, brook, jetty & 4 connectors."""
    col_terrain = common_kit.get_or_create_collection("Col_Terrain")
    col_glass = common_kit.get_or_create_collection("Col_Glass")
    col_emissive = common_kit.get_or_create_collection("Col_Emissive")

    created: list[bpy.types.Object] = []
    bm_led = bmesh.new()

    created.extend(_build_island_plinth(contract, col_terrain))
    created.extend(_build_terraces_and_copings(contract, col_terrain))
    created.extend(_build_thermal_brook(contract, col_terrain, col_glass))
    created.extend(_build_grand_basalt_stair(contract, col_terrain, col_emissive, bm_led))
    created.extend(_build_west_footbridge(contract, col_terrain, bm_led))
    created.extend(_build_north_travertine_stair(contract, col_terrain, bm_led))
    created.extend(_build_east_skywalk(contract, col_terrain, bm_led))

    # Recessed warm linear LED strips tucked 12mm below South Tidal Jetty oak mooring timbers
    z_wf = float(contract["island"]["tiers"]["waterfront"])
    for sign in (-1.0, 1.0):
        common_kit.add_box(
            bm_led,
            (0.014, 2.08, 0.014),
            center=(sign * 1.448, -9.32, z_wf - 0.138),
        )

    led_obj = common_kit.bmesh_to_object(
        bm_led, "Emissive_Terrain_StepLEDs", "Mat_Emissive_Warm", col_emissive, uv_scale=1.0
    )
    created.append(led_obj)

    common_kit.apply_all_transforms(created)
    return created


# ---------------------------------------------------------------------------
# Standalone Verification Runner
# ---------------------------------------------------------------------------
def _verify_terrain(objs: list[bpy.types.Object], contract: dict) -> None:
    """Verify manifoldness, degenerate faces, tri budget, UVMap & exact pad Z elevations."""
    from mathutils.bvhtree import BVHTree

    total_tris = 0
    non_manifold_total = 0
    degen_total = 0
    missing_uv: list[str] = []

    for obj in objs:
        if obj.type != "MESH":
            continue
        me = obj.data
        me.calc_loop_triangles()
        tris = len(me.loop_triangles)
        total_tris += tris

        if not me.uv_layers or me.uv_layers[0].name != "UVMap":
            missing_uv.append(obj.name)

        bm = bmesh.new()
        bm.from_mesh(me)
        nm = sum(1 for e in bm.edges if not e.is_manifold)
        dg = sum(1 for f in bm.faces if f.calc_area() < 1e-7)
        non_manifold_total += nm
        degen_total += dg
        bm.free()

        print(f"  [mesh] {obj.name:<30} tris={tris:5d}  non_manifold={nm}  degen={dg}  mat={me.materials[0].name}")

    # Raycast exact surface Z on Plinth_Tier_Pavers across all 6 landmark pads + Quay + tree sites
    paver_obj = bpy.data.objects["Plinth_Tier_Pavers"]
    depsgraph = bpy.context.evaluated_depsgraph_get()
    bvh = BVHTree.FromObject(paver_obj, depsgraph)

    tiers = contract["island"]["tiers"]
    pad_checks = [
        ("South Quay", (0.0, -6.2), tiers["waterfront"]),
        ("South Jetty Tip", (0.0, -10.3), tiers["waterfront"]),
        ("SE Athletic Center", (6.8, -4.4), tiers["waterfront"]),
        ("SE Athletic Corner", (9.4, -6.5), tiers["waterfront"]),
        ("SW Apothecary Center", (-6.4, -4.8), tiers["waterfront"]),
        ("SW Sakura 1", (-9.2, -3.5), tiers["waterfront"]),
        ("West Onsen Center", (-7.6, 2.2), tiers["ridge"]),
        ("West Pine 1", (-10.8, 5.2), tiers["ridge"]),
        ("West Pine 3", (-9.8, -0.8), tiers["ridge"]),
        ("East 1TakePass Center", (7.8, 2.6), tiers["ridge"]),
        ("East 1TP Corner", (10.9, 4.9), tiers["ridge"]),
        ("East Maple 2", (10.8, -0.2), tiers["ridge"]),
        ("Center HQ Crown", (0.4, -0.2), tiers["crown"]),
        ("Center HQ Front", (0.4, -3.0), tiers["crown"]),
        ("NW IELTS Apex", (-3.8, 6.4), tiers["apex"]),
        ("NW IELTS Stair Landing", (-3.8, 4.4), tiers["apex"]),
        ("NW Pine 2 Spur", (-1.0, 8.8), tiers["apex"]),
    ]

    pad_failures: list[str] = []
    for label, (px, py), expected_z in pad_checks:
        hit_loc, _, _, _ = bvh.ray_cast(Vector((px, py, 10.0)), Vector((0.0, 0.0, -1.0)))
        if hit_loc is None or abs(hit_loc.z - expected_z) > 1e-4:
            got = None if hit_loc is None else round(hit_loc.z, 4)
            pad_failures.append(f"{label} ({px},{py}): expected {expected_z}, got {got}")

    # Verify moored skiff clearance over full 1.0 x 2.4m hull footprint around (2.2, -10.2)
    solid_bvhs = [
        (o.name, BVHTree.FromObject(o, depsgraph))
        for o in objs
        if o.type == "MESH" and o.name not in ("Water_Thermal_Brook", "Emissive_Terrain_StepLEDs")
    ]
    boat_max_z = -99.0
    for ix in range(5):
        for iy in range(5):
            bx = 1.72 + 0.96 * (ix / 4.0)
            by = -11.35 + 2.30 * (iy / 4.0)
            for _, sbvh in solid_bvhs:
                hit, _, _, _ = sbvh.ray_cast(Vector((bx, by, 5.0)), Vector((0.0, 0.0, -1.0)))
                if hit is not None and hit.z > boat_max_z:
                    boat_max_z = hit.z
    print(f"  [boat] Pivot_Dock_Boat (2.2, -10.2) max seafloor Z across 1.0x2.3m hull = {boat_max_z:.3f}m")

    # Cross-mesh Gate A2 coplanar overlap audit (|dot| > 0.996 and plane distance < 1.5mm)
    mesh_faces = []
    for o in objs:
        if o.type != "MESH":
            continue
        me = o.data
        verts = [o.matrix_world @ v.co for v in me.vertices]
        faces = []
        for p in me.polygons:
            pts = [verts[vi] for vi in p.vertices]
            mn = Vector((min(v.x for v in pts), min(v.y for v in pts), min(v.z for v in pts)))
            mx = Vector((max(v.x for v in pts), max(v.y for v in pts), max(v.z for v in pts)))
            c = sum(pts, Vector()) / len(pts)
            faces.append((mn, mx, c, p.normal.normalized()))
        mesh_faces.append((o.name, faces))

    coplanar_pairs = 0
    for i in range(len(mesh_faces)):
        _, f1s = mesh_faces[i]
        for j in range(i + 1, len(mesh_faces)):
            _, f2s = mesh_faces[j]
            for mn1, mx1, c1, norm1 in f1s:
                for mn2, mx2, c2, norm2 in f2s:
                    if mx1.x < mn2.x - 0.002 or mn1.x > mx2.x + 0.002:
                        continue
                    if mx1.y < mn2.y - 0.002 or mn1.y > mx2.y + 0.002:
                        continue
                    if mx1.z < mn2.z - 0.002 or mn1.z > mx2.z + 0.002:
                        continue
                    if abs(norm1.dot(norm2)) > 0.996 and abs((c2 - c1).dot(norm1)) < 0.0015:
                        ax = [abs(norm1.x), abs(norm1.y), abs(norm1.z)]
                        drop = ax.index(max(ax))
                        if all(min(mx1[k], mx2[k]) - max(mn1[k], mn2[k]) >= 0.005 for k in range(3) if k != drop):
                            coplanar_pairs += 1

    # Verify plinth bottom reaches z = -1.60m
    plinth_min_z = min(v.co.z for v in bpy.data.objects["Plinth_Island_Base"].data.vertices)
    print(
        f"  [summary] objects={len(objs)} total_tris={total_tris} non_manifold={non_manifold_total} "
        f"degen={degen_total} coplanar={coplanar_pairs} plinth_min_z={plinth_min_z:.3f}m"
    )

    errors: list[str] = []
    if total_tris > 16000:
        errors.append(f"Triangle budget exceeded: {total_tris} > 16000")
    if non_manifold_total > 0:
        errors.append(f"Non-manifold edges found: {non_manifold_total}")
    if degen_total > 0:
        errors.append(f"Degenerate faces found: {degen_total}")
    if coplanar_pairs > 0:
        errors.append(f"Coplanar overlapping face pairs found: {coplanar_pairs}")
    if missing_uv:
        errors.append(f"Missing UVMap on: {missing_uv}")
    if pad_failures:
        errors.append("Pad Z mismatches: " + "; ".join(pad_failures))
    if abs(plinth_min_z - float(contract["island"]["plinthBottomY"])) > 1e-3:
        errors.append(f"Plinth bottom Z {plinth_min_z} != {contract['island']['plinthBottomY']}")
    if boat_max_z > -0.30:
        errors.append(f"Boat cove seafloor too high around (2.2, -10.2): max_z={boat_max_z:.3f}m > -0.30m")

    if errors:
        for err in errors:
            print(f"  [FAIL] {err}")
        raise SystemExit(1)
    print("  [PASS] All terrain Gate-A manifold, elevation, clearance & budget checks passed!")


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    contract = common_kit.load_contract()
    built = build(contract)
    _verify_terrain(built, contract)
