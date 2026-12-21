"""V3/V4 Coastal Flora & Continuous Onsen Thermal Stream (`v3_coastal_flora.py`).

Exposes `build_coastal_flora(contract=None) -> list[bpy.types.Object]` strictly matching
`home-src/research/v3-02-blender-v3.md` §3 and `home-src/research/v4-04-blender-v4.md` §1
(`<= 3,500` tris total, `+0` V4 draw calls):
  1. Continuous Rotenburo-to-Waterfall Thermal Stream: `Cliff_V3_Waterfall_Chute`
     (`Mat_Basalt_Plinth`: stepped basalt spillway bed, cliff corbel & 10 staggered kerbs),
     6 mossy kerb cushions + Carved Granite Water-Frog (`Props_V3_Coastal_Enamel`), and
     `Mesh_Onsen_Waterfall` (`Mat_Water_Onsen`, `Col_Glass`, `8x20` = 320 tris, exact UV0).
  2. Two Offshore Coastal Sea-Stack Islets (`R > 24.5m`, `d_junk > 4.7m`, dipping to `bz = -1.60m`):
     - NW Sea Stack `B(-24.50, +12.50, 0.0)` with miniature vermilion torii & gnarled coastal pine.
     - NE Sea Stack `B(+6.80, +23.60, 0.0)` with stacked stone cairn & warm amber solar seamark.
  3. Eight Coastal Moss Terraces & Camellia Shrubs grounded cleanly at the 8 audited §3.3 coordinates.
"""
from __future__ import annotations

import math
import sys
from pathlib import Path
from typing import Iterable, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

BLENDER_DIR = Path(__file__).resolve().parent
if str(BLENDER_DIR) not in sys.path:
    sys.path.insert(0, str(BLENDER_DIR))

import common_kit as ck  # noqa: E402

GROUND_GAP = 0.0025  # +2.5mm crisp zero-clip, zero-coplanar ground contact
SEAFLOOR_Z = -1.600  # Exact match to world_contract.json island.plinthBottomY

MANAGED_NAMES = (
    "Cliff_V3_Waterfall_Chute",
    "Mesh_Onsen_Waterfall",
    "Cliff_V3_SeaStacks",
    "Props_V3_Coastal_Terracotta",
    "Props_V3_Coastal_Oak",
    "Props_V3_Coastal_Enamel",
    "Emissive_V3_Coastal_Seamark",
)

# Botanical & coastal architectural-maquette enamel palette (no cartoons/neons)
HEX_PINE_DEEP = "#3B583B"
HEX_PINE_SHADE = "#2D452F"
HEX_MOSS_MAIN = "#4E6B47"
HEX_MOSS_DARK = "#3B5437"
HEX_LICHEN_MAIN = "#6A7A58"
HEX_LICHEN_SHADE = "#566547"
HEX_CAMELLIA_LEAF = "#3F5C3D"
HEX_BLOSSOM_PINK = "#E8C4C0"
HEX_BLOSSOM_IVORY = "#F2E9DB"
HEX_GRANITE_DORSAL = "#8F918D"
HEX_GRANITE_BELLY = "#6E726C"

# Audited 8 coastal moss terrace sites from v3-02-blender-v3.md §3.3:
# (id, label, x, y, tier_z, yaw, rx_fit, ry_fit, seed)
MOSS_TERRACE_SPECS: tuple[tuple[int, str, float, float, float, float, float, float, int], ...] = (
    (1, "SW Cove Rim", -6.25, -7.15, 0.75, 0.95, 0.24, 0.10, 11),
    (2, "SE Cove Rim", +6.45, -7.05, 0.75, +0.14, 0.36, 0.16, 23),
    (3, "East 1TP North Rim", +8.55, +5.85, 1.65, -0.18, 0.42, 0.24, 37),
    (4, "NE Ridge Shelf", +2.15, +6.85, 1.65, 0.22, 0.44, 0.28, 43),
    (5, "NW Apex North Ledge", -2.85, +8.85, 3.10, 0.08, 0.32, 0.16, 59),
    (6, "West Onsen North Edge", -8.45, +5.55, 1.65, -0.25, 0.44, 0.26, 71),
    (7, "SW Crown Flank", -3.28, -0.55, 2.55, math.pi * 0.5, 0.36, 0.17, 83),
    (8, "East Crown Shelf", +3.90, -0.95, 2.55, math.pi * 0.5, 0.34, 0.13, 97),
)


def _clear_managed_objects() -> None:
    for name in MANAGED_NAMES:
        obj = bpy.data.objects.get(name)
        if obj is not None:
            me = obj.data if obj.type == "MESH" else None
            bpy.data.objects.remove(obj, do_unlink=True)
            if me is not None and me.users == 0:
                bpy.data.meshes.remove(me)


def _paint_faces(bm: bmesh.types.BMesh, faces: Iterable[bmesh.types.BMFace], hex_str: str) -> None:
    layer = bm.loops.layers.float_color.get("Color") or bm.loops.layers.float_color.new("Color")
    rgba = ck.hex_to_linear_rgba(hex_str, 1.0)
    for f in faces:
        for loop in f.loops:
            loop[layer] = rgba


def _add_faceted_column(
    bm: bmesh.types.BMesh,
    center_xy: tuple[float, float],
    rx: float,
    ry: float,
    ring_specs: Sequence[tuple[float, float, float, float]],
    *,
    sides: int = 8,
    yaw: float = 0.0,
    seed: int = 1,
    jitter_amp: float = 0.12,
) -> list[bmesh.types.BMVert]:
    """Build a closed-manifold stratified volcanic basalt column from bottom->top ring specs.

    Each ring spec is `(z, scale_xy, ox, oy)` in local rotated space.
    """
    cx, cy = center_xy
    ca, sa = math.cos(yaw), math.sin(yaw)
    rings: list[list[bmesh.types.BMVert]] = []
    for r_idx, (rz, scl, ox, oy) in enumerate(ring_specs):
        ring: list[bmesh.types.BMVert] = []
        for i in range(sides):
            ang = (math.tau * i) / sides + 0.19 * seed
            j_ang = 1.0 + jitter_amp * math.cos(3.0 * ang + seed * 1.7 + r_idx * 0.65)
            j_str = 1.0 + 0.5 * jitter_amp * math.sin(5.0 * ang - seed * 0.9)
            lx = ox + math.cos(ang) * rx * scl * j_ang * j_str
            ly = oy + math.sin(ang) * ry * scl * j_ang * j_str
            wx = cx + lx * ca - ly * sa
            wy = cy + lx * sa + ly * ca
            ring.append(bm.verts.new((wx, wy, rz)))
        rings.append(ring)

    for k in range(len(rings) - 1):
        r0, r1 = rings[k], rings[k + 1]
        for i in range(sides):
            j = (i + 1) % sides
            bm.faces.new((r0[i], r0[j], r1[j], r1[i]))

    f_bot = bm.faces.new(list(reversed(rings[0])))
    f_top = bm.faces.new(rings[-1])
    bm.normal_update()
    bmesh.ops.triangulate(bm, faces=[f_bot, f_top], quad_method="BEAUTY", ngon_method="EAR_CLIP")
    return [v for ring in rings for v in ring]


def _add_organic_dome(
    bm: bmesh.types.BMesh,
    center: Sequence[float],
    rx: float,
    ry: float,
    hz: float,
    *,
    sides: int = 6,
    yaw: float = 0.0,
    seed: int = 1,
    hex_top: str = HEX_MOSS_MAIN,
    hex_base: str | None = None,
) -> list[bmesh.types.BMVert]:
    """Build a closed-manifold organic botanical dome cushion painted with vertex color."""
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])
    ca, sa = math.cos(yaw), math.sin(yaw)
    base_hex = hex_base or hex_top
    r_bot: list[bmesh.types.BMVert] = []
    r_mid: list[bmesh.types.BMVert] = []
    for i in range(sides):
        ang = (math.tau * i) / sides + 0.23 * seed
        j = 0.90 + 0.16 * math.sin(2.0 * ang + seed * 1.37)
        bx, by = math.cos(ang) * rx * j, math.sin(ang) * ry * j
        r_bot.append(bm.verts.new((cx + bx * ca - by * sa, cy + bx * sa + by * ca, cz)))
        mx, my = bx * 0.78, by * 0.78
        dz_j = hz * (0.64 + 0.08 * math.cos(3.0 * ang + seed))
        r_mid.append(bm.verts.new((cx + mx * ca - my * sa, cy + mx * sa + my * ca, cz + dz_j)))
    v_top = bm.verts.new((cx, cy, cz + hz))

    f_bot = bm.faces.new(list(reversed(r_bot)))
    bm.normal_update()
    res_b = bmesh.ops.triangulate(bm, faces=[f_bot], quad_method="BEAUTY", ngon_method="EAR_CLIP")
    _paint_faces(bm, res_b["faces"], base_hex)

    low_f: list[bmesh.types.BMFace] = []
    top_f: list[bmesh.types.BMFace] = []
    for i in range(sides):
        j = (i + 1) % sides
        low_f.append(bm.faces.new((r_bot[i], r_bot[j], r_mid[j], r_mid[i])))
        top_f.append(bm.faces.new((r_mid[i], r_mid[j], v_top)))
    _paint_faces(bm, low_f, base_hex)
    _paint_faces(bm, top_f, hex_top)
    return r_bot + r_mid + [v_top]


def _add_octa_blossom(bm: bmesh.types.BMesh, center: Sequence[float], r: float, hex_str: str) -> None:
    """Append a crisp 8-tri faceted camellia blossom rosette painted with `hex_str`."""
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])
    vp = bm.verts.new((cx + r, cy, cz))
    vn = bm.verts.new((cx - r, cy, cz))
    vq = bm.verts.new((cx, cy + r, cz))
    vm = bm.verts.new((cx, cy - r, cz))
    vt = bm.verts.new((cx, cy, cz + r * 0.85))
    vb = bm.verts.new((cx, cy, cz - r * 0.65))
    faces = []
    for a, b in ((vp, vq), (vq, vn), (vn, vm), (vm, vp)):
        faces.append(bm.faces.new((a, b, vt)))
        faces.append(bm.faces.new((b, a, vb)))
    _paint_faces(bm, faces, hex_str)


def _add_bezier_branch(
    bm: bmesh.types.BMesh,
    pts: tuple[Vector, Vector, Vector, Vector],
    r0: float,
    r1: float,
    rings: int = 4,
    segs: int = 5,
    flat_base: bool = False,
) -> None:
    """Append a watertight tapered cubic-Bezier coastal pine trunk/limb solid."""
    p0, p1, p2, p3 = pts
    ring_v: list[list[bmesh.types.BMVert]] = []
    prev_t: Vector | None = None
    norm = Vector((1.0, 0.0, 0.0))

    for i in range(rings + 1):
        t = i / rings
        u = 1.0 - t
        pos = (u**3) * p0 + 3.0 * (u**2) * t * p1 + 3.0 * u * (t**2) * p2 + (t**3) * p3
        tan = 3.0 * (u**2) * (p1 - p0) + 6.0 * u * t * (p2 - p1) + 3.0 * (t**2) * (p3 - p2)
        tan = tan.normalized() if tan.length > 1e-6 else Vector((0.0, 0.0, 1.0))
        if prev_t is None:
            ref = Vector((0.0, 1.0, 0.0)) if abs(tan.x) > 0.85 else Vector((1.0, 0.0, 0.0))
            norm = (ref - tan * ref.dot(tan)).normalized()
        else:
            axis = prev_t.cross(tan)
            if axis.length > 1e-6:
                ang = math.acos(max(-1.0, min(1.0, prev_t.dot(tan))))
                norm = (Matrix.Rotation(ang, 3, axis.normalized()) @ norm).normalized()
            norm = (norm - tan * norm.dot(tan)).normalized()
        prev_t = tan
        binorm = tan.cross(norm).normalized()
        rad = r0 * ((1.0 - t) ** 0.85) + r1 * (t**0.85)
        if flat_base and i == 0:
            ring_v.append([
                bm.verts.new(Vector((pos.x + math.cos(math.tau * s / segs) * rad, pos.y + math.sin(math.tau * s / segs) * rad, pos.z)))
                for s in range(segs)
            ])
        else:
            ring_v.append([
                bm.verts.new(pos + (math.cos(math.tau * s / segs) * norm + math.sin(math.tau * s / segs) * binorm) * rad)
                for s in range(segs)
            ])

    for i in range(rings):
        ra, rb = ring_v[i], ring_v[i + 1]
        for s in range(segs):
            sn = (s + 1) % segs
            bm.faces.new((ra[s], ra[sn], rb[sn], rb[s]))
    f_bot = bm.faces.new(list(reversed(ring_v[0])))
    f_top = bm.faces.new(ring_v[-1])
    bm.normal_update()
    bmesh.ops.triangulate(bm, faces=[f_bot, f_top], quad_method="BEAUTY", ngon_method="EAR_CLIP")


def _ridge_wall_x(y: float, z: float) -> float:
    """Conservative outer X of West Onsen ridge retaining wall along y in [-0.2, +0.9]."""
    return -12.668 - 0.694444 * (y - 0.35) - 0.258 * max(0.0, 1.65 - z)


def _paver_xmin(y: float) -> float:
    """Western boundary X of Plinth_Tier_Pavers (z = 1.650m) along the West Onsen cliff."""
    return -12.6451 - 0.694444 * (y - 0.35)


def _smoothstep(edge0: float, edge1: float, x: float) -> float:
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def _stream_half_width(bx: float) -> float:
    """Smooth half-width widening 0.21m (at x=-10.16) -> 0.31m (at x=-13.12)."""
    t = max(0.0, min(1.0, (-10.16 - bx) / 2.96))
    return 0.21 + 0.10 * _smoothstep(0.0, 1.0, t)


def _kerb_inner_y(bx: float, side: float) -> float:
    """Inner kerb clear edge flaring from y in [0.13, 0.57] (0.44m) to [0.04, 0.66] (0.62m)."""
    t = max(0.0, min(1.0, (-10.14 - bx) / 2.36))
    hw_clear = 0.22 + 0.09 * _smoothstep(0.0, 1.0, t)
    return 0.35 + side * hw_clear


# 10 staggered faceted volcanic basalt kerb blocks (5 south, 5 north):
# (side, x0_west, x1_east, y_out_west, y_out_east, z_top, seed)
STREAM_KERB_SPECS: tuple[tuple[float, float, float, float, float, float, int], ...] = (
    # South flank (side = -1.0; narrows to y >= +0.02 at east end to clear Yukimi-doro W)
    (-1.0, -10.560, -10.138, +0.022, +0.028, 1.852, 201),
    (-1.0, -11.055, -10.570, -0.020, +0.014, 1.822, 203),
    (-1.0, -11.535, -11.065, -0.038, -0.024, 1.805, 205),
    (-1.0, -11.975, -11.545, -0.038, -0.038, 1.830, 207),
    (-1.0, -12.368, -11.985, -0.034, -0.038, 1.792, 209),
    # North flank (side = +1.0; N3 widens to y=+0.835 at z_top=1.783 for Water-Frog seat)
    (+1.0, -10.655, -10.138, +0.678, +0.674, 1.855, 211),
    (+1.0, -11.175, -10.665, +0.732, +0.688, 1.818, 213),
    (+1.0, -11.735, -11.185, +0.835, +0.835, 1.783, 215),
    (+1.0, -12.155, -11.745, +0.740, +0.740, 1.826, 217),
    (+1.0, -12.555, -12.165, +0.740, +0.740, 1.788, 219),
)


def _add_kerb_block(
    bm: bmesh.types.BMesh,
    side: float,
    x0: float,
    x1: float,
    y_out0: float,
    y_out1: float,
    z_top: float,
    seed: int,
) -> None:
    """Build a closed-manifold 6-sided hand-hewn volcanic basalt kerb block at z_bot=1.6525m."""
    z_bot = 1.6525
    yi0, yi1 = _kerb_inner_y(x0, side), _kerb_inner_y(x1, side)
    y_mid0 = 0.52 * y_out0 + 0.48 * yi0
    y_mid1 = 0.52 * y_out1 + 0.48 * yi1
    ch = min(0.040, (0.12 + 0.04 * abs(math.sin(seed * 1.37))) * (x1 - x0))
    # Strictly convex CCW 6-gon with chamfered quarry-hewn outer ends (zero collinear edges)
    if side < 0.0:
        bot_xy = [
            (x0, yi0),
            (x0, y_mid0),
            (x0 + ch, y_out0),
            (x1 - ch, y_out1),
            (x1, y_mid1),
            (x1, yi1),
        ]
    else:
        bot_xy = [
            (x0, yi0),
            (x1, yi1),
            (x1, y_mid1),
            (x1 - ch, y_out1),
            (x0 + ch, y_out0),
            (x0, y_mid0),
        ]
    cx = sum(p[0] for p in bot_xy) / len(bot_xy)
    cy = sum(p[1] for p in bot_xy) / len(bot_xy)
    r_bot = [bm.verts.new((px, py, z_bot)) for px, py in bot_xy]
    r_top: list[bmesh.types.BMVert] = []
    for px, py in bot_xy:
        dx, dy = px - cx, py - cy
        dlen = math.hypot(dx, dy)
        inset = min(0.009, 0.18 * dlen) if dlen > 1e-5 else 0.0
        scale = (dlen - inset) / dlen if dlen > 1e-5 else 1.0
        r_top.append(bm.verts.new((cx + dx * scale, cy + dy * scale, z_top)))

    n = len(r_bot)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((r_bot[i], r_bot[j], r_top[j], r_top[i]))
    f_bot = bm.faces.new(list(reversed(r_bot)))
    f_top = bm.faces.new(r_top)
    bm.normal_update()
    bmesh.ops.triangulate(bm, faces=[f_bot, f_top], quad_method="BEAUTY", ngon_method="EAR_CLIP")


def _add_cliff_spill_corbel(bm: bmesh.types.BMesh) -> None:
    """Unified closed-manifold stepped basalt spillway bed (x=-10.135..-13.155) & cliff corbel."""
    u_slices = (0.0, 0.20, 0.50, 0.80, 1.0)
    prof_rings: list[list[bmesh.types.BMVert]] = []
    for yi, us in enumerate(u_slices):
        s_u = 2.0 * us - 1.0
        is_edge = yi in (0, 4)

        def _y_at(bx: float) -> float:
            hw = _stream_half_width(bx)
            if bx >= -12.50:
                hw_k = abs(_kerb_inner_y(bx, 1.0) - 0.35) - 0.004
                return 0.35 + s_u * min(hw + 0.005, hw_k)
            pad = 0.008 if bx < -12.95 else 0.006
            return 0.35 + s_u * (hw + pad)

        y_lip = 0.35 + s_u * 0.320  # Matches exact V3 outer corbel y in [0.030, 0.670]
        xr_rim = _ridge_wall_x(y_lip, 1.65) - 0.024
        x_rim = min(-12.46, xr_rim)  # Strictly outside retaining wall & directly above xr_rim
        xr_mid = _ridge_wall_x(y_lip, 1.18) - 0.024
        xr_bot = _ridge_wall_x(y_lip, 0.72) - 0.024
        z_lip = 1.552 if not is_edge else 1.556
        x_lip = -13.155 if not is_edge else -13.135
        x_nose = -13.095 if not is_edge else -13.055
        x_foot = min(xr_bot - 0.08, -13.02 if y_lip > 0.24 else -12.88)
        z_rim_top = 1.662 if y_lip > 0.45 else 1.668
        pts = (
            (xr_bot, y_lip, 0.715),
            (x_foot, y_lip, 0.715),
            (x_foot - 0.07, y_lip, 1.14),
            (x_nose, y_lip, 1.44),
            (x_lip, y_lip, z_lip - 0.03),
            (x_lip + 0.04, y_lip, z_lip),
            (x_rim, _y_at(x_rim), z_rim_top),
            (-11.500, _y_at(-11.500), 1.685),
            (-10.550, _y_at(-10.550), 1.698),
            (-10.135, _y_at(-10.135), 1.765),
            (-10.135, _y_at(-10.135), 1.6525),
            (-10.550, _y_at(-10.550), 1.6525),
            (-11.500, _y_at(-11.500), 1.6525),
            (x_rim, _y_at(x_rim), 1.6525),
            (xr_mid, y_lip, 1.18),
        )
        prof_rings.append([bm.verts.new(p) for p in pts])

    n_p = len(prof_rings[0])
    for yi in range(len(prof_rings) - 1):
        r0, r1 = prof_rings[yi], prof_rings[yi + 1]
        for k in range(n_p):
            kn = (k + 1) % n_p
            bm.faces.new((r0[k], r1[k], r1[kn], r0[kn]))
    f_s = bm.faces.new(list(reversed(prof_rings[0])))
    f_n = bm.faces.new(prof_rings[-1])
    bm.normal_update()
    bmesh.ops.triangulate(bm, faces=[f_s, f_n], quad_method="BEAUTY", ngon_method="EAR_CLIP")


def _build_waterfall_chute(col_props: bpy.types.Collection) -> bpy.types.Object:
    """Build Cliff_V3_Waterfall_Chute (Mat_Basalt_Plinth, Col_Props, stepped bed + 10 kerbs + corbel)."""
    bm = bmesh.new()
    _add_cliff_spill_corbel(bm)

    # 10 staggered faceted volcanic basalt kerb blocks (5 south, 5 north) flanking the runoff trough
    for side, x0, x1, y_out0, y_out1, z_top, sd in STREAM_KERB_SPECS:
        _add_kerb_block(bm, side, x0, x1, y_out0, y_out1, z_top, sd)

    # South wet flanking cliff cheek boulders (y <= +0.02, cleanly clearing water y >= +0.04 & retaining wall)
    _add_faceted_column(
        bm, (-12.88, -0.06), 0.13, 0.075,
        ((0.715, 0.94, 0.0, 0.0), (1.16, 1.04, -0.02, 0.0), (1.56, 1.00, -0.03, 0.0), (1.74, 0.72, 0.0, 0.0)),
        sides=6, yaw=-0.52, seed=13, jitter_amp=0.08,
    )
    _add_faceted_column(
        bm, (-12.60, -0.07), 0.10, 0.070,
        ((1.22, 0.92, 0.0, 0.0), (1.66, 0.96, 0.0, 0.0), (1.745, 0.72, 0.0, 0.0)),
        sides=5, yaw=0.18, seed=19, jitter_amp=0.08,
    )
    _add_faceted_column(
        bm, (-12.94, -0.11), 0.11, 0.075,
        ((0.704, 0.96, 0.0, 0.0), (0.98, 0.90, 0.0, 0.0), (1.18, 0.66, 0.0, 0.0)),
        sides=5, yaw=-0.30, seed=21, jitter_amp=0.08,
    )
    # North wet flanking cliff cheek boulders (y >= +0.71, cleanly clearing water y <= +0.66 & retaining wall)
    _add_faceted_column(
        bm, (-13.34, 0.79), 0.11, 0.075,
        ((0.704, 0.94, 0.0, 0.0), (1.18, 1.02, 0.0, 0.0), (1.58, 0.98, 0.01, 0.0), (1.74, 0.72, 0.02, 0.0)),
        sides=6, yaw=-0.55, seed=29, jitter_amp=0.08,
    )
    _add_faceted_column(
        bm, (-12.78, 0.81), 0.10, 0.078,
        ((1.6525, 1.0, 0.0, 0.0), (1.748, 0.72, 0.0, 0.0)),
        sides=6, yaw=-0.30, seed=31, jitter_amp=0.08,
    )
    _add_faceted_column(
        bm, (-13.40, 0.80), 0.11, 0.075,
        ((0.704, 0.96, 0.0, 0.0), (1.02, 0.88, 0.0, 0.0), (1.22, 0.64, 0.0, 0.0)),
        sides=5, yaw=-0.42, seed=35, jitter_amp=0.08,
    )
    return ck.bmesh_to_object(bm, "Cliff_V3_Waterfall_Chute", "Mat_Basalt_Plinth", col_props, uv_scale=0.55)


def _add_water_frog(bm_enamel: bmesh.types.BMesh) -> None:
    """Sculpt Carved Granite Water-Frog (Kaeru, 52 tris) at B(-11.45, +0.76, 1.785), yaw=-2.10 rad."""
    origin = Vector((-11.45, +0.76, 1.785))
    yaw = -2.10
    ca, sa = math.cos(yaw), math.sin(yaw)

    def _to_world(lx: float, ly: float, lz: float) -> Vector:
        return Vector((origin.x + lx * ca - ly * sa, origin.y + lx * sa + ly * ca, origin.z + lz))

    # 4 longitudinal cross-sections x 7 CCW verts (0.11 x 0.09 x 0.075m):
    # [bot_R, flank_R, brow_R, dorsal_mid, brow_L, flank_L, bot_L]
    rings_local = (
        # Ring 0: rounded crouched rump (x = -0.055)
        ((-0.055, -0.018, 0.000), (-0.055, -0.025, 0.016), (-0.055, -0.014, 0.030),
         (-0.055,  0.000, 0.034), (-0.055, +0.014, 0.030), (-0.055, +0.025, 0.016), (-0.055, +0.018, 0.000)),
        # Ring 1: twin folded hind haunches (y=+-0.045) + arched mossy back (x = -0.016)
        ((-0.016, -0.030, 0.000), (-0.016, -0.045, 0.036), (-0.016, -0.024, 0.058),
         (-0.016,  0.000, 0.068), (-0.016, +0.024, 0.058), (-0.016, +0.045, 0.036), (-0.016, +0.030, 0.000)),
        # Ring 2: twin raised brow ridges (z=0.075, valley z=0.062) + tucked forefeet (x = +0.026)
        ((+0.026, -0.022, 0.000), (+0.026, -0.034, 0.038), (+0.026, -0.021, 0.075),
         (+0.026,  0.000, 0.062), (+0.026, +0.021, 0.075), (+0.026, +0.034, 0.038), (+0.026, +0.022, 0.000)),
        # Ring 3: blunt carved granite snout (x = +0.055)
        ((+0.055, -0.012, 0.014), (+0.055, -0.017, 0.028), (+0.055, -0.010, 0.042),
         (+0.055,  0.000, 0.044), (+0.055, +0.010, 0.042), (+0.055, +0.017, 0.028), (+0.055, +0.012, 0.014)),
    )
    bm_rings = [[bm_enamel.verts.new(_to_world(*p)) for p in ring] for ring in rings_local]
    n_v = len(bm_rings[0])
    dorsal_f, belly_f, moss_f = [], [], []
    for k in range(len(bm_rings) - 1):
        r0, r1 = bm_rings[k], bm_rings[k + 1]
        for i in range(n_v):
            j = (i + 1) % n_v
            f = bm_enamel.faces.new((r0[i], r0[j], r1[j], r1[i]))
            if i in (0, 5, 6):
                belly_f.append(f)
            elif k in (0, 1) and i in (2, 3):
                moss_f.append(f)
            else:
                dorsal_f.append(f)
    f_rump = bm_enamel.faces.new(list(reversed(bm_rings[0])))
    f_snout = bm_enamel.faces.new(bm_rings[-1])
    bm_enamel.normal_update()
    res_caps = bmesh.ops.triangulate(bm_enamel, faces=[f_rump, f_snout], quad_method="BEAUTY", ngon_method="EAR_CLIP")
    _paint_faces(bm_enamel, dorsal_f + res_caps["faces"], HEX_GRANITE_DORSAL)
    _paint_faces(bm_enamel, belly_f, HEX_GRANITE_BELLY)
    _paint_faces(bm_enamel, moss_f, HEX_MOSS_MAIN)


def _add_stream_moss_and_frog(bm_enamel: bmesh.types.BMesh) -> None:
    """Append 6 organic moss cushions (+2mm atop kerb shoulders) & Carved Granite Water-Frog."""
    # (cx, cy, z_base = kerb_z_top + 0.002, rx, ry, hz, yaw, seed)
    stream_moss_specs = (
        (-10.35, +0.078, 1.854, 0.078, 0.032, 0.034, +0.10, 231),  # S1 shoulder (z_top=1.852)
        (-11.30, +0.022, 1.807, 0.084, 0.036, 0.032, -0.14, 233),  # S3 shoulder (z_top=1.805)
        (-12.18, +0.004, 1.794, 0.072, 0.030, 0.030, +0.22, 235),  # S5 shoulder (z_top=1.792)
        (-10.40, +0.625, 1.857, 0.082, 0.032, 0.034, -0.12, 237),  # N1 shoulder (z_top=1.855)
        (-11.95, +0.688, 1.828, 0.076, 0.034, 0.032, +0.18, 239),  # N4 shoulder (z_top=1.826)
        (-12.36, +0.698, 1.790, 0.074, 0.032, 0.028, -0.20, 241),  # N5 shoulder (z_top=1.788)
    )
    for mx, my, mz, rx, ry, hz, yaw, sd in stream_moss_specs:
        _add_organic_dome(
            bm_enamel, (mx, my, mz), rx, ry, hz,
            sides=5, yaw=yaw, seed=sd, hex_top=HEX_MOSS_MAIN, hex_base=HEX_MOSS_DARK,
        )
    _add_water_frog(bm_enamel)


def _build_waterfall_sheet(col_glass: bpy.types.Collection) -> bpy.types.Object:
    """Build unified continuous Mesh_Onsen_Waterfall (Mat_Water_Onsen, Col_Glass, 8x20 = 320 tris)."""
    nu, nv = 8, 20
    # Zone A (iv = 0..9, v = 1.00 -> 0.55): rotenburo overflow (-10.16, 1.805) -> (-10.55, 1.728) -> crest (-13.12, 1.580)
    zone_a_profile: tuple[tuple[float, float], ...] = (
        (-10.160, 1.8050),  # iv=0, v=1.00 rotenburo overflow weir
        (-10.550, 1.7280),  # iv=1, v=0.95 step transition
        (-10.890, 1.7230),  # iv=2, v=0.90
        (-11.225, 1.7180),  # iv=3, v=0.85
        (-11.560, 1.7130),  # iv=4, v=0.80
        (-11.895, 1.7080),  # iv=5, v=0.75
        (-12.230, 1.7030),  # iv=6, v=0.70
        (-12.565, 1.6980),  # iv=7, v=0.65
        (-12.915, 1.6880),  # iv=8, v=0.60 clears diagonal north paver/rim by >= 26mm
        (-13.120, 1.5800),  # iv=9, v=0.55 exact crest lip matching Zone B s=0
    )
    verts: list[tuple[float, float, float]] = []
    uv_grid: list[tuple[float, float]] = []
    for iv in range(nv + 1):
        v = 1.0 - iv / nv  # MANDATORY: v=1.0 pool -> v=0.55 crest (iv=9) -> v=0.0 sea splash
        if iv <= 9:
            bx_base, bz = zone_a_profile[iv]
            t = iv / 9.0
            hw = 0.21 + 0.10 * _smoothstep(0.0, 1.0, t)
            for iu in range(nu + 1):
                u = iu / nu
                by = 0.35 + (2.0 * u - 1.0) * hw
                verts.append((bx_base, by, bz))
                uv_grid.append((u, v))
        else:
            s = (iv - 9) / 11.0
            bz = 1.58 - 0.14 * s - 1.48 * (s * s)
            bx_base = -13.12 - 1.20 * s
            for iu in range(nu + 1):
                u = iu / nu
                by = 0.04 + 0.62 * u  # Exact 0.62m width across by in [+0.04, +0.66]
                camber_x = -0.018 * math.sin(math.pi * u) * math.sin(math.pi * s)
                verts.append((bx_base + camber_x, by, bz))
                uv_grid.append((u, v))

    faces: list[tuple[int, int, int, int]] = []
    for iv in range(nv):
        for iu in range(nu):
            a = iv * (nu + 1) + iu
            b = a + 1
            c = a + (nu + 1) + 1
            d = a + (nu + 1)
            faces.append((a, b, c, d))  # Outward normal points (-X, +Z)

    me = bpy.data.meshes.new("Mesh_Onsen_Waterfall")
    me.from_pydata(verts, [], faces)
    me.update()
    uv_layer = me.uv_layers.new(name="UVMap")
    for poly in me.polygons:
        for li in poly.loop_indices:
            uv_layer.data[li].uv = uv_grid[me.loops[li].vertex_index]
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))

    obj = bpy.data.objects.new("Mesh_Onsen_Waterfall", me)
    obj.data.materials.append(ck.get_material("Mat_Water_Onsen"))
    ck.link_to_collection(obj, col_glass)
    return obj


def _build_nw_sea_stack(
    bm_cliff: bmesh.types.BMesh,
    bm_terracotta: bmesh.types.BMesh,
    bm_oak: bmesh.types.BMesh,
    bm_enamel: bmesh.types.BMesh,
) -> None:
    """NW Sea Stack B(-24.50, +12.50, 0.0): columnar basalt crag, vermilion torii & coastal pine."""
    cx, cy = -24.50, +12.50
    # Primary stepped columnar basalt monolith dipping to seafloor -1.60m, summit crown at +2.65m
    _add_faceted_column(
        bm_cliff, (cx, cy), 1.56, 1.30,
        ((SEAFLOOR_Z, 1.18, 0.0, 0.0), (-0.52, 1.06, 0.0, 0.0), (-0.16, 0.94, 0.0, 0.0),
         (0.58, 1.05, -0.05, 0.04), (1.64, 0.88, -0.04, 0.02), (2.650, 0.72, 0.0, 0.0)),
        sides=12, yaw=0.22, seed=41, jitter_amp=0.10,
    )
    # 6 flanking hexagonal volcanic basalt organ-pipe columns & tidal reef spurs (within rx=2.4, ry=1.9)
    flanks = (
        (-1.28, +0.42, 0.82, 0.68, 2.28, 0.35, 43),
        (+1.32, +0.30, 0.78, 0.64, 1.92, -0.40, 47),
        (-0.88, -1.04, 0.76, 0.62, 1.46, 0.72, 53),
        (+0.98, -0.96, 0.72, 0.58, 1.08, -0.25, 59),
        (-0.18, +1.22, 0.84, 0.58, 1.72, 0.14, 61),
        (+1.68, -0.32, 0.64, 0.54, 0.64, 0.50, 67),
        (-1.66, -0.40, 0.66, 0.56, 0.78, -0.62, 71),
    )
    for dx, dy, rx, ry, h_top, yaw, sd in flanks:
        _add_faceted_column(
            bm_cliff, (cx + dx, cy + dy), rx, ry,
            ((SEAFLOOR_Z + 0.02, 1.12, 0.0, 0.0), (-0.12, 0.96, 0.0, 0.0),
             (h_top * 0.52, 0.98, 0.0, 0.0), (h_top, 0.76, 0.0, 0.0)),
            sides=6, yaw=yaw, seed=sd, jitter_amp=0.11,
        )

    # Miniature vermilion coastal torii (h=0.92m, Mat_Terracotta_Accent) facing SE toward Overview
    tx, ty, tz, tyaw = cx + 0.34, cy - 0.24, 2.650 + GROUND_GAP, -0.62
    rot_t = Euler((0.0, 0.0, tyaw), "XYZ").to_matrix().to_4x4()
    t_mat = Matrix.Translation(Vector((tx, ty, tz))) @ rot_t

    def _torii_box(size: tuple[float, float, float], loc: tuple[float, float, float], rot: tuple[float, float, float] = (0.0, 0.0, 0.0)) -> None:
        m = t_mat @ Matrix.Translation(Vector(loc)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
        bmesh.ops.create_cube(bm_terracotta, size=1.0, matrix=m @ Matrix.Diagonal((size[0], size[1], size[2], 1.0)))

    for sgn in (-1.0, 1.0):
        _torii_box((0.088, 0.088, 0.082), (0.0, sgn * 0.285, 0.041))
        _torii_box((0.056, 0.056, 0.785), (0.0, sgn * 0.268, 0.455), (sgn * 0.052, 0.0, 0.0))
        _torii_box((0.084, 0.235, 0.058), (0.0, sgn * 0.405, 0.878), (sgn * -0.22, 0.0, 0.0))
    _torii_box((0.044, 0.840, 0.050), (0.0, 0.0, 0.655))
    _torii_box((0.040, 0.068, 0.145), (0.0, 0.0, 0.752))
    _torii_box((0.092, 0.610, 0.064), (0.0, 0.0, 0.858))

    # Gnarled weathered coastal pine rooted cleanly on NW half of summit plateau
    px, py, pz = cx - 0.36, cy + 0.28, 2.650 + GROUND_GAP
    trunk_pts = (
        Vector((px, py, pz)),
        Vector((px - 0.06, py + 0.05, pz + 0.38)),
        Vector((px + 0.10, py - 0.08, pz + 0.74)),
        Vector((px + 0.24, py - 0.18, pz + 1.04)),
    )
    _add_bezier_branch(bm_oak, trunk_pts, 0.080, 0.025, rings=4, segs=5, flat_base=True)
    limbs = (
        (Vector((px - 0.01, py + 0.01, pz + 0.56)), Vector((px - 0.26, py + 0.16, pz + 0.66)),
         Vector((px - 0.48, py + 0.26, pz + 0.72)), Vector((px - 0.62, py + 0.32, pz + 0.75))),
        (Vector((px + 0.08, py - 0.06, pz + 0.76)), Vector((px + 0.30, py + 0.10, pz + 0.84)),
         Vector((px + 0.52, py + 0.22, pz + 0.89)), Vector((px + 0.66, py + 0.28, pz + 0.92))),
        (Vector((px + 0.12, py - 0.10, pz + 0.82)), Vector((px - 0.08, py - 0.28, pz + 0.90)),
         Vector((px - 0.26, py - 0.40, pz + 0.94)), Vector((px - 0.38, py - 0.46, pz + 0.96))),
    )
    for lpts in limbs:
        _add_bezier_branch(bm_oak, lpts, 0.036, 0.016, rings=2, segs=5)

    # 4 layered deep-pine foliage cloud pads (#3B583B) seated cleanly +26mm above branch tips (0 overlap)
    pads = (
        (trunk_pts[-1] + Vector((0.02, -0.02, 0.030)), 0.42, 0.34, 0.20, 0.4, 73),
        (limbs[0][-1] + Vector((-0.04, 0.02, 0.026)), 0.36, 0.28, 0.16, 1.1, 79),
        (limbs[1][-1] + Vector((0.04, 0.02, 0.026)), 0.34, 0.26, 0.15, -0.5, 83),
        (limbs[2][-1] + Vector((-0.02, -0.02, 0.026)), 0.32, 0.26, 0.15, 2.0, 89),
    )
    for p_pos, prx, pry, phz, pyaw, psd in pads:
        _add_organic_dome(
            bm_enamel, p_pos, prx, pry, phz,
            sides=6, yaw=pyaw, seed=psd, hex_top=HEX_PINE_DEEP, hex_base=HEX_PINE_SHADE,
        )


def _build_ne_sea_stack(bm_cliff: bmesh.types.BMesh, bm_emissive: bmesh.types.BMesh) -> None:
    """NE Sea Stack B(+6.80, +23.60, 0.0): stepped twin-spire crag, stone cairn & solar seamark."""
    cx, cy = +6.80, +23.60
    # Primary west-central basalt spire dipping to -1.60m, summit cairn shelf at +2.35m
    s1x, s1y = cx - 0.38, cy - 0.08
    _add_faceted_column(
        bm_cliff, (s1x, s1y), 1.22, 1.10,
        ((SEAFLOOR_Z, 1.18, 0.0, 0.0), (-0.50, 1.08, 0.0, 0.0), (-0.14, 0.94, 0.0, 0.0),
         (0.64, 1.02, -0.04, 0.03), (1.52, 0.82, -0.02, 0.01), (2.350, 0.54, 0.0, 0.0)),
        sides=11, yaw=-0.30, seed=101, jitter_amp=0.10,
    )
    # Secondary east-north sister spire rising to +1.82m
    _add_faceted_column(
        bm_cliff, (cx + 0.96, cy + 0.28), 0.92, 0.82,
        ((SEAFLOOR_Z + 0.02, 1.16, 0.0, 0.0), (-0.48, 1.06, 0.0, 0.0), (-0.12, 0.96, 0.0, 0.0),
         (0.55, 0.96, 0.02, -0.02), (1.24, 0.76, 0.0, 0.0), (1.82, 0.44, 0.0, 0.0)),
        sides=10, yaw=0.45, seed=107, jitter_amp=0.11,
    )
    # Connecting volcanic basalt reef saddle + 5 stepped flanking organ-pipe columns (within rx=2.1, ry=1.7)
    _add_faceted_column(
        bm_cliff, (cx + 0.30, cy + 0.10), 1.30, 0.88,
        ((SEAFLOOR_Z + 0.03, 1.08, 0.0, 0.0), (-0.10, 0.98, 0.0, 0.0), (0.66, 0.84, 0.0, 0.0)),
        sides=8, yaw=0.15, seed=109, jitter_amp=0.09,
    )
    ne_flanks = (
        (-1.32, +0.42, 0.68, 0.58, 1.34, 0.22, 113),
        (-1.05, -0.86, 0.66, 0.56, 0.96, -0.55, 127),
        (+0.38, -1.04, 0.72, 0.54, 0.82, 0.30, 131),
        (+1.42, -0.46, 0.60, 0.52, 0.74, -0.18, 137),
        (+0.18, +1.08, 0.74, 0.52, 1.18, 0.65, 139),
    )
    for dx, dy, rx, ry, h_top, yaw, sd in ne_flanks:
        _add_faceted_column(
            bm_cliff, (cx + dx, cy + dy), rx, ry,
            ((SEAFLOOR_Z + 0.02, 1.10, 0.0, 0.0), (-0.10, 0.96, 0.0, 0.0),
             (h_top * 0.54, 0.94, 0.0, 0.0), (h_top, 0.72, 0.0, 0.0)),
            sides=6, yaw=yaw, seed=sd, jitter_amp=0.11,
        )

    # Stacked volcanic stone cairn (3 tapered pentagonal basalt slabs, 48 tris) atop primary spire
    cairn_tiers = (
        (2.350 + GROUND_GAP, 2.482, 0.25, 0.22, 0.15, 149),
        (2.485, 2.600, 0.18, 0.16, 0.85, 151),
        (2.603, 2.704, 0.12, 0.11, -0.42, 157),
    )
    for zb, zt, crx, cry, cyaw, csd in cairn_tiers:
        _add_faceted_column(
            bm_cliff, (s1x, s1y), crx, cry,
            ((zb, 1.0, 0.0, 0.0), (zt, 0.74, 0.0, 0.0)),
            sides=5, yaw=cyaw, seed=csd, jitter_amp=0.07,
        )

    # Subtle warm amber solar seamark finial (Mat_Emissive_Warm, 26 tris) seated cleanly atop cairn
    r_bot = [bm_emissive.verts.new((s1x + 0.044 * math.cos(math.tau * i / 7), s1y + 0.044 * math.sin(math.tau * i / 7), 2.707)) for i in range(7)]
    r_mid = [bm_emissive.verts.new((s1x + 0.070 * math.cos(math.tau * i / 7), s1y + 0.070 * math.sin(math.tau * i / 7), 2.790)) for i in range(7)]
    v_tip = bm_emissive.verts.new((s1x, s1y, 2.885))
    for i in range(7):
        j = (i + 1) % 7
        bm_emissive.faces.new((r_bot[i], r_bot[j], r_mid[j], r_mid[i]))
        bm_emissive.faces.new((r_mid[i], r_mid[j], v_tip))
    f_cb = bm_emissive.faces.new(list(reversed(r_bot)))
    bm_emissive.normal_update()
    bmesh.ops.triangulate(bm_emissive, faces=[f_cb], quad_method="BEAUTY", ngon_method="EAR_CLIP")


def _build_moss_terraces(bm_cliff: bmesh.types.BMesh, bm_enamel: bmesh.types.BMesh) -> None:
    """Build 8 coastal moss terraces (kerb stones, moss cushions, lichen & camellia blossoms)."""
    for _tid, _lbl, cx, cy, tz, yaw, rx, ry, sd in MOSS_TERRACE_SPECS:
        ca, sa = math.cos(yaw), math.sin(yaw)
        z0 = tz + GROUND_GAP

        def _wxy(lx: float, ly: float) -> tuple[float, float]:
            return (cx + lx * ca - ly * sa, cy + lx * sa + ly * ca)

        # 2 low faceted volcanic basalt kerb stones strictly in front strip ly in [-0.95*ry, -0.48*ry]
        for sgn, k_sd, kh in ((-1.0, sd + 1, 0.068), (+1.0, sd + 2, 0.060)):
            kx, ky = _wxy(sgn * 0.42 * rx, -0.72 * ry)
            _add_faceted_column(
                bm_cliff, (kx, ky), 0.34 * rx, 0.18 * ry,
                ((z0, 1.0, 0.0, 0.0), (z0 + kh, 0.80, 0.0, 0.0)),
                sides=4, yaw=yaw + sgn * 0.06, seed=k_sd, jitter_amp=0.06,
            )

        # Primary mossy basalt cushion (#4E6B47), camellia shrub mound & coastal lichen (#6A7A58)
        mx, my = _wxy(-0.46 * rx, +0.24 * ry)
        _add_organic_dome(
            bm_enamel, (mx, my, z0), 0.36 * rx, 0.46 * ry, 0.115,
            sides=6, yaw=yaw + 0.18, seed=sd + 3, hex_top=HEX_MOSS_MAIN, hex_base=HEX_MOSS_DARK,
        )
        sx, sy = _wxy(+0.02 * rx, +0.30 * ry)
        sh_h = 0.185 if ry >= 0.18 else 0.155
        _add_organic_dome(
            bm_enamel, (sx, sy, z0), 0.34 * rx, 0.48 * ry, sh_h,
            sides=6, yaw=yaw - 0.14, seed=sd + 5, hex_top=HEX_CAMELLIA_LEAF, hex_base=HEX_PINE_SHADE,
        )
        lx, ly = _wxy(+0.50 * rx, +0.22 * ry)
        _add_organic_dome(
            bm_enamel, (lx, ly, z0), 0.32 * rx, 0.44 * ry, 0.078,
            sides=5, yaw=yaw + 0.42, seed=sd + 7, hex_top=HEX_LICHEN_MAIN, hex_base=HEX_LICHEN_SHADE,
        )

        # 3 delicate coastal camellia blossom clusters (#E8C4C0 / #F2E9DB) perched on shrub crown
        blossom_specs = (
            (-0.08 * rx, +0.26 * ry, sh_h * 0.90, 0.028, HEX_BLOSSOM_PINK),
            (+0.10 * rx, +0.36 * ry, sh_h * 0.86, 0.026, HEX_BLOSSOM_IVORY),
            (+0.02 * rx, +0.16 * ry, sh_h * 0.82, 0.025, HEX_BLOSSOM_PINK if (sd % 2) else HEX_BLOSSOM_IVORY),
        )
        for blx, bly, bdz, br, bhex in blossom_specs:
            bx, by = _wxy(blx, bly)
            _add_octa_blossom(bm_enamel, (bx, by, z0 + bdz), br, bhex)


def build_coastal_flora(contract: dict | None = None) -> list[bpy.types.Object]:
    """Build Onsen cliff waterfall, 2 offshore sea stacks & 8 coastal moss terraces."""
    _ = contract
    _clear_managed_objects()
    col_props = ck.get_or_create_collection("Col_Props")
    col_glass = ck.get_or_create_collection("Col_Glass")
    col_emissive = ck.get_or_create_collection("Col_Emissive")

    bm_cliff = bmesh.new()
    bm_terracotta = bmesh.new()
    bm_oak = bmesh.new()
    bm_enamel = bmesh.new()
    bm_emissive = bmesh.new()

    _build_nw_sea_stack(bm_cliff, bm_terracotta, bm_oak, bm_enamel)
    _build_ne_sea_stack(bm_cliff, bm_emissive)
    _build_moss_terraces(bm_cliff, bm_enamel)
    _add_stream_moss_and_frog(bm_enamel)

    obj_chute = _build_waterfall_chute(col_props)
    obj_water = _build_waterfall_sheet(col_glass)
    obj_stacks = ck.bmesh_to_object(bm_cliff, "Cliff_V3_SeaStacks", "Mat_Basalt_Plinth", col_props, uv_scale=0.32)
    obj_torii = ck.bmesh_to_object(bm_terracotta, "Props_V3_Coastal_Terracotta", "Mat_Terracotta_Accent", col_props, uv_scale=0.8)
    obj_oak = ck.bmesh_to_object(bm_oak, "Props_V3_Coastal_Oak", "Mat_Oak_Deck", col_props, uv_scale=0.85, smooth=True)
    obj_enamel = ck.bmesh_to_object(bm_enamel, "Props_V3_Coastal_Enamel", "Mat_Miniature_Enamel", col_props, uv_scale=0.8)
    me_en = obj_enamel.data
    if me_en.color_attributes and "Color" in me_en.color_attributes:
        c_idx = me_en.color_attributes.find("Color")
        me_en.color_attributes.active_color = me_en.color_attributes["Color"]
        me_en.color_attributes.active_color_index = c_idx
        me_en.color_attributes.render_color_index = c_idx
    obj_seamark = ck.bmesh_to_object(bm_emissive, "Emissive_V3_Coastal_Seamark", "Mat_Emissive_Warm", col_emissive, uv_scale=1.0)

    created = [obj_chute, obj_water, obj_stacks, obj_torii, obj_oak, obj_enamel, obj_seamark]
    ck.apply_all_transforms(created)
    return created


build = build_coastal_flora


def _edist(x: float, y: float, rx: float, ry: float) -> float:
    dx, dy = x / rx, y / ry
    k0 = math.hypot(dx, dy)
    k1 = math.hypot(dx / rx, dy / ry)
    return k0 * (k0 - 1.0) / k1


def _verify_coastal_flora() -> None:
    """Full Blender 5.3 self-test against terrain, landmarks, foliage, figures & Codex props."""
    from mathutils.bvhtree import BVHTree
    import build_east_wing, build_foliage_props, build_hq_hub, build_terrain, build_west_wing
    import v2_codex_props, v2_creatures, v2_figures, v3_arch_jewels, v3_harbor_story

    bpy.ops.wm.read_factory_settings(use_empty=True)
    contract = ck.load_contract()
    for mod in (build_terrain, build_hq_hub, build_east_wing, build_west_wing, build_foliage_props):
        mod.build(contract)
    v2_creatures.build_shoreline_wildlife_props(contract)
    v2_figures.build_figures(contract)
    v2_codex_props.build_codex_props(contract)
    v3_harbor_story.build_harbor_story(contract)
    v3_arch_jewels.build_arch_jewels(contract)
    existing = [o for o in bpy.data.objects if o.type == "MESH" and o.data and len(o.data.polygons) > 0]

    created = build_coastal_flora(contract)
    bpy.context.view_layer.update()

    total_tris, nm_solid, degen_total, unpainted = 0, 0, 0, 0
    for obj in created:
        me = obj.data
        me.calc_loop_triangles()
        tris = len(me.loop_triangles)
        total_tris += tris
        assert me.uv_layers and me.uv_layers[0].name == "UVMap", f"Missing UVMap on {obj.name}"
        bm = bmesh.new()
        bm.from_mesh(me)
        nm = sum(1 for e in bm.edges if not e.is_manifold)
        dg = sum(1 for f in bm.faces if f.calc_area() < 1e-7)
        bm.free()
        degen_total += dg
        if obj.name != "Mesh_Onsen_Waterfall":
            nm_solid += nm
        mat_name = me.materials[0].name if me.materials else "NONE"
        if mat_name == "Mat_Miniature_Enamel":
            ca = me.color_attributes.get("Color")
            assert ca is not None and me.color_attributes.active_color == ca, f"Missing active Color on {obj.name}"
            for item in ca.data:
                r, g, b, a = item.color
                if a < 0.99 or (r + g + b) < 1e-3:
                    unpainted += 1
        print(f"  [mesh] {obj.name:<28} tris={tris:4d}  nm={nm:2d}  dg={dg}  mat={mat_name}")

    # 1. Waterfall UV0 [0..1]^2 (v=1.0 pool z>1.79 -> v=0.55 crest iv=9 z~=1.58 -> v=0.0 splash z=-0.04) & bed clearance >= 22mm
    def _bvh(o: bpy.types.Object) -> BVHTree:
        verts = [o.matrix_world @ v.co for v in o.data.vertices]
        polys = [tuple(p.vertices) for p in o.data.polygons]
        return BVHTree.FromPolygons(verts, polys, all_triangles=False)

    wf = bpy.data.objects["Mesh_Onsen_Waterfall"]
    wf_me = wf.data
    wf_me.calc_loop_triangles()
    assert len(wf_me.loop_triangles) == 320, f"Waterfall tris {len(wf_me.loop_triangles)} != 320"
    assert any(c.name == "Col_Glass" for c in wf.users_collection), "Waterfall must be in Col_Glass"
    uv0 = wf_me.uv_layers["UVMap"].data
    us = [d.uv.x for d in uv0]
    vs = [d.uv.y for d in uv0]
    top_vs = [uv0[li].uv.y for p in wf_me.polygons for li in p.loop_indices if wf_me.vertices[wf_me.loops[li].vertex_index].co.z > 1.79]
    bot_vs = [uv0[li].uv.y for p in wf_me.polygons for li in p.loop_indices if wf_me.vertices[wf_me.loops[li].vertex_index].co.z < -0.03]
    crest_row = [wf_me.vertices[9 * 9 + iu].co for iu in range(9)]
    crest_vs = [uv0[li].uv.y for p in wf_me.polygons for li in p.loop_indices if wf_me.loops[li].vertex_index in range(9 * 9, 10 * 9)]
    avg_nx = sum(p.normal.x for p in wf_me.polygons) / len(wf_me.polygons)
    avg_nz = sum(p.normal.z for p in wf_me.polygons) / len(wf_me.polygons)

    chute_bvh = _bvh(bpy.data.objects["Cliff_V3_Waterfall_Chute"])
    paver_bvh = _bvh(bpy.data.objects["Plinth_Tier_Pavers"])
    min_bed_gap = 99.0
    for iv in range(10):
        for iu in range(9):
            p = wf_me.vertices[iv * 9 + iu].co
            samples = [p]
            if iv < 9:
                p_next = wf_me.vertices[(iv + 1) * 9 + iu].co
                for frac in (0.25, 0.50, 0.75):
                    samples.append(p.lerp(p_next, frac))
            for sp in samples:
                hc = chute_bvh.ray_cast(sp, Vector((0.0, 0.0, -1.0)))
                assert hc[0] is not None, f"Missing basalt bed below water point {sp}"
                min_bed_gap = min(min_bed_gap, sp.z - hc[0].z)
                hp = paver_bvh.ray_cast(sp, Vector((0.0, 0.0, -1.0)))
                if hp[0] is not None:
                    min_bed_gap = min(min_bed_gap, sp.z - hp[0].z)

    frog_hit = chute_bvh.ray_cast(Vector((-11.45, +0.76, 1.785)), Vector((0.0, 0.0, -1.0)))
    assert frog_hit[0] is not None and abs((1.785 - frog_hit[0].z) - 0.002) < 1e-4, f"Water-Frog seat mismatch: {frog_hit[0]}"
    print(
        f"  [waterfall] u=[{min(us):.3f},{max(us):.3f}] v=[{min(vs):.3f},{max(vs):.3f}] "
        f"top_v={min(top_vs):.3f} crest_v={min(crest_vs):.3f} crest_z={crest_row[4].z:.3f} "
        f"bot_v={max(bot_vs):.3f} bed_gap={min_bed_gap*1000:.1f}mm avgN=({avg_nx:.2f},{avg_nz:.2f})"
    )
    assert abs(min(us)) < 1e-5 and abs(max(us) - 1.0) < 1e-5
    assert abs(min(vs)) < 1e-5 and abs(max(vs) - 1.0) < 1e-5
    assert top_vs and min(top_vs) > 0.999 and bot_vs and max(bot_vs) < 0.001
    assert all(abs(cv - 0.55) < 1e-5 for cv in crest_vs)
    assert all(abs(c.x - (-13.12)) < 1e-4 and abs(c.z - 1.58) < 1e-4 for c in crest_row)
    assert min_bed_gap >= 0.022, f"Stream bed clearance {min_bed_gap*1000:.1f}mm < 22.0mm"
    assert avg_nx < -0.3 and avg_nz > 0.3

    # 2. Sea stacks clearance (R > 24.5m, d_junk > 4.7m, seafloor == -1.60m, tour waypoints >= 9.7m)
    min_stack_z = min(v.co.z for v in bpy.data.objects["Cliff_V3_SeaStacks"].data.vertices)
    for label, sx, sy in (("NW_Stack", -24.50, 12.50), ("NE_Stack", 6.80, 23.60)):
        r_dist = math.hypot(sx, sy)
        d_junk = _edist(sx, sy, 22.8, 19.6)
        min_wp = min(math.hypot(sx - wp["pos"][0], sy - (-wp["pos"][2])) for wp in contract["cinemaTourWaypoints"])
        print(f"  [stack] {label}: R={r_dist:.2f}m  d_junk={d_junk:.2f}m  min_wp={min_wp:.2f}m")
        assert r_dist > 24.5 and d_junk > 4.7 and min_wp >= 9.7
    assert abs(min_stack_z - SEAFLOOR_Z) < 1e-4, f"Sea stack seafloor {min_stack_z} != {SEAFLOOR_Z}"

    # 3. Moss terrace >= 0.45m clearance from stairs, bridges, trees, boulders, figures & Codex props
    dg = bpy.context.evaluated_depsgraph_get()
    clr_prefixes = ("Stair_", "Bridge_", "Tree_", "Boulder_Basalt_")
    clr_bvhs = [(o.name, BVHTree.FromObject(o, dg)) for o in existing if o.name.startswith(clr_prefixes)]
    fig_pts = [(s["id"], Vector(s["pos"])) for s in v2_figures.FIGURE_SPECS]
    codex_pts = [(c["id"], Vector(c["blenderPos"])) for c in contract["codexProps"]]
    min_clr = 99.0
    for tid, lbl, mx, my, mz, *_ in MOSS_TERRACE_SPECS:
        pt = Vector((mx, my, mz + 0.08))
        for nm, bvh in clr_bvhs:
            loc, _, _, d = bvh.find_nearest(pt)
            if loc is not None and d < min_clr:
                min_clr = d
            assert loc is None or d >= 0.45, f"Moss #{tid} ({lbl}) too close to {nm}: {d:.3f}m"
        for fid, fp in fig_pts:
            d = (pt - fp).length
            assert d >= 0.45, f"Moss #{tid} ({lbl}) too close to figure {fid}: {d:.3f}m"
        for cid, cp in codex_pts:
            d = (pt - cp).length
            assert d >= 0.45, f"Moss #{tid} ({lbl}) too close to codex {cid}: {d:.3f}m"

    # 4. Strict 0 BVH overlaps against ALL existing scene meshes & pairwise among created meshes
    new_bvhs = [(o.name, _bvh(o)) for o in created]
    ex_bvhs = [(o.name, _bvh(o)) for o in existing]
    overlaps: list[tuple[str, str, int]] = []
    for i, (n1, b1) in enumerate(new_bvhs):
        for n2, b2 in new_bvhs[i + 1 :]:
            ov = b1.overlap(b2)
            if ov:
                overlaps.append((n1, n2, len(ov)))
        for sn, sb in ex_bvhs:
            ov = b1.overlap(sb)
            if ov:
                overlaps.append((n1, sn, len(ov)))

    print(f"[v3_coastal_flora] tris={total_tris}/3500 nm={nm_solid} dg={degen_total} unpainted={unpainted} min_clr={min_clr:.2f}m overlaps={overlaps}")
    assert total_tris <= 3500 and nm_solid == 0 and degen_total == 0 and unpainted == 0 and not overlaps
    print("[v3_coastal_flora] OK — all waterfall UV0, sea stack, moss clearance, manifold & BVH checks passed!")


if __name__ == "__main__":
    _verify_coastal_flora()
