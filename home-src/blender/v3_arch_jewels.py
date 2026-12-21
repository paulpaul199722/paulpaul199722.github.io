"""V3 Wave 2 Builder #7 (`v3-bld-arch-jewels`): Architectural Jewels Pass.

Exposes `build_arch_jewels(contract=None) -> list[bpy.types.Object]` adding
museum-grade architectural miniature jewels (`<= 3,800` tris total, `+0` GLB draw
calls via canonical `Arch_V3_Jewels_*` in `Col_Props` + `Emissive_V3_Jewels` in
`Col_Emissive`):
  1. 1TakePass East & West Viaduct Tunnel Portal Hoods (`s = ±0.88`, soffit `3.760m`)
  2. IELTS Library Tower Corner Bronze Ties, Apex Brass Pendant & Rooftop Bench
  3. JP Onsen Chozuya Water Basin, 2 Yukimi-doro Lanterns & Torii Chochin Lantern
  4. HQ Terrace Pergola, Twin Atrium Bonsai, 4 Apothecary Fern Baskets & Workout Props

Coordinate system: Blender Z-up (`export_yup=True` -> Three.js `(bx, bz, -by)`).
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

MANAGED_NAMES = (
    "Arch_V3_Jewels_Travertine",
    "Arch_V3_Jewels_Basalt",
    "Arch_V3_Jewels_Cedar",
    "Arch_V3_Jewels_Oak",
    "Arch_V3_Jewels_Bronze",
    "Arch_V3_Jewels_Brass",
    "Arch_V3_Jewels_Terracotta",
    "Arch_V3_Jewels_Enamel",
    "Emissive_V3_Jewels",
)


def _remove_if_exists(name: str) -> None:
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


def _add_enamel_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    center: Sequence[float],
    hex_str: str,
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
) -> list[bmesh.types.BMVert]:
    verts = ck.add_box(bm, size, center, rot_euler)
    ck.paint_verts_color(bm, verts, hex_str)
    return verts


def _add_enamel_cyl(
    bm: bmesh.types.BMesh,
    r1: float,
    r2: float,
    depth: float,
    segments: int,
    center: Sequence[float],
    hex_str: str,
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
) -> list[bmesh.types.BMVert]:
    verts = ck.add_cylinder(bm, r1, r2, depth, segments, center, rot_euler)
    ck.paint_verts_color(bm, verts, hex_str)
    return verts


def _add_hollow_box(
    bm: bmesh.types.BMesh,
    cx: float,
    cy: float,
    outer_hx: float,
    outer_hy: float,
    inner_hx: float,
    inner_hy: float,
    z0: float,
    z1: float,
) -> list[bmesh.types.BMVert]:
    """Create a watertight genus-1 rectangular ring collar (32 tris)."""
    o_xy = ((cx - outer_hx, cy - outer_hy), (cx + outer_hx, cy - outer_hy),
            (cx + outer_hx, cy + outer_hy), (cx - outer_hx, cy + outer_hy))
    i_xy = ((cx - inner_hx, cy - inner_hy), (cx + inner_hx, cy - inner_hy),
            (cx + inner_hx, cy + inner_hy), (cx - inner_hx, cy + inner_hy))
    ob = [bm.verts.new((x, y, z0)) for x, y in o_xy]
    ot = [bm.verts.new((x, y, z1)) for x, y in o_xy]
    hb = [bm.verts.new((x, y, z0)) for x, y in i_xy]
    ht = [bm.verts.new((x, y, z1)) for x, y in i_xy]
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((ob[i], ob[j], ot[j], ot[i]))
        bm.faces.new((hb[j], hb[i], ht[i], ht[j]))
        bm.faces.new((ot[i], ot[j], ht[j], ht[i]))
        bm.faces.new((ob[j], ob[i], hb[i], hb[j]))
    return ob + ot + hb + ht


def _add_revolved(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    segments: int,
    center: Sequence[float],
    *,
    yaw: float = 0.0,
    hex_str: str | None = None,
) -> list[bmesh.types.BMVert]:
    """Revolve `(radius, z_offset)` polyline into a closed watertight solid."""
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, dz in profile_rz:
        rings.append([
            bm.verts.new((
                cx + rad * math.cos(yaw + math.tau * s / segments),
                cy + rad * math.sin(yaw + math.tau * s / segments),
                cz + dz,
            ))
            for s in range(segments)
        ])
    faces = [bm.faces.new(list(reversed(rings[0]))), bm.faces.new(rings[-1])]
    for k in range(len(rings) - 1):
        r0, r1 = rings[k], rings[k + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            faces.append(bm.faces.new((r0[s], r0[sn], r1[sn], r1[s])))
    if hex_str is not None:
        _paint_faces(bm, faces, hex_str)
    return [v for ring in rings for v in ring]


def _add_swept_profile(
    bm: bmesh.types.BMesh,
    frames: Sequence[tuple[Vector, Vector, Vector]],
    profile_2d: Sequence[tuple[float, float]],
) -> None:
    """Sweep a closed CCW 2D profile `(u, z_off)` along `(origin, right_u, up_z)` frames."""
    m = len(profile_2d)
    rings = [[bm.verts.new(org + u_vec * u + v_vec * v) for u, v in profile_2d] for org, u_vec, v_vec in frames]
    for k in range(len(rings) - 1):
        r0, r1 = rings[k], rings[k + 1]
        for i in range(m):
            j = (i + 1) % m
            bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])


def _add_slanted_leg(
    bm: bmesh.types.BMesh,
    top_xy: tuple[float, float],
    z_top: float,
    bot_xy: tuple[float, float],
    z_bot: float,
    half_top: float,
    half_bot: float,
) -> list[bmesh.types.BMVert]:
    """Closed 12-tri tapered leg with flat horizontal top & bottom caps."""
    tx, ty = top_xy
    bx, by = bot_xy
    offs = ((-1.0, -1.0), (1.0, -1.0), (1.0, 1.0), (-1.0, 1.0))
    bot = [bm.verts.new((bx + ox * half_bot, by + oy * half_bot, z_bot)) for ox, oy in offs]
    top = [bm.verts.new((tx + ox * half_top, ty + oy * half_top, z_top)) for ox, oy in offs]
    bm.faces.new((bot[3], bot[2], bot[1], bot[0]))
    bm.faces.new((top[0], top[1], top[2], top[3]))
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((bot[i], bot[j], top[j], top[i]))
    return bot + top


def _add_strut_box(
    bm: bmesh.types.BMesh,
    p0: Sequence[float],
    p1: Sequence[float],
    width: float,
    thickness: float,
    hex_str: str | None = None,
) -> list[bmesh.types.BMVert]:
    """Closed 12-tri rectangular strut from p0 to p1."""
    v0, v1 = Vector(p0), Vector(p1)
    delta = v1 - v0
    length = delta.length
    if length < 1e-5:
        return []
    z_axis = delta / length
    ref = Vector((0.0, 1.0, 0.0)) if abs(z_axis.x) > 0.85 else Vector((1.0, 0.0, 0.0))
    x_axis = ref.cross(z_axis).normalized()
    y_axis = z_axis.cross(x_axis).normalized()
    rot = Matrix((
        (x_axis.x, y_axis.x, z_axis.x, 0.0),
        (x_axis.y, y_axis.y, z_axis.y, 0.0),
        (x_axis.z, y_axis.z, z_axis.z, 0.0),
        (0.0, 0.0, 0.0, 1.0),
    ))
    mat = Matrix.Translation((v0 + v1) * 0.5) @ rot @ Matrix.Diagonal((width, thickness, length, 1.0))
    verts = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)["verts"]
    if hex_str is not None:
        ck.paint_verts_color(bm, verts, hex_str)
    return verts


def _viaduct_frame(s: float) -> tuple[Vector, Vector, Vector, float]:
    """Exact 1TakePass viaduct spline frame at parameter s (matches build_west_wing.py)."""
    pt = Vector((7.8 + 2.55 * s, 2.6 - 0.48 * (s * s), 3.120))
    tan = Vector((2.55, -0.96 * s, 0.0)).normalized()
    right = Vector((-tan.y, tan.x, 0.0)).normalized()
    return pt, tan, right, math.atan2(tan.y, tan.x)


def _sweep_range(s0: float, s1: float, steps: int = 2) -> list[tuple[Vector, Vector, Vector]]:
    up = Vector((0.0, 0.0, 1.0))
    lo, hi = (s0, s1) if s0 < s1 else (s1, s0)
    frames = []
    for i in range(steps + 1):
        s = lo + (hi - lo) * (i / steps)
        pt, _, right, _ = _viaduct_frame(s)
        frames.append((pt, right, up))
    return frames


def _build_viaduct_portals(
    bm_trav: bmesh.types.BMesh,
    bm_basalt: bmesh.types.BMesh,
    bm_bronze: bmesh.types.BMesh,
    bm_emissive: bmesh.types.BMesh,
) -> None:
    """1. 1TakePass East & West Viaduct Tunnel Portal Hoods (soffit z=3.760m, |u|<=0.715m clear)."""
    for side in (-1.0, 1.0):
        s_in = side * 0.892
        s_out = side * 1.028
        f_body = _sweep_range(s_in, s_out, steps=1)
        f_corn = _sweep_range(side * 0.884, side * 1.032, steps=1)
        f_rev = _sweep_range(s_in, side * 1.014, steps=1)

        # Sculpted travertine cheek piers (|u| in [0.896, 1.038], z in [2.660, 3.756])
        for u_sgn in (-1.0, 1.0):
            u0, u1 = u_sgn * 0.896, u_sgn * 1.038
            lo, hi = (u0, u1) if u0 < u1 else (u1, u0)
            u_out_flare = hi + 0.020 if u_sgn > 0 else lo - 0.020
            flo, fhi = (lo, u_out_flare) if u_sgn > 0 else (u_out_flare, hi)
            _add_swept_profile(bm_trav, f_body, [(flo, -0.460), (fhi, -0.460), (fhi, -0.320), (flo, -0.320)])
            _add_swept_profile(bm_trav, f_body, [(lo, -0.316), (hi, -0.316), (hi, 0.636), (lo, 0.636)])

            # Above-parapet blackened-bronze inner reveal spandrel (|u| in [0.718, 0.892], z=3.638..3.756)
            r0, r1 = u_sgn * 0.718, u_sgn * 0.892
            rlo, rhi = (r0, r1) if r0 < r1 else (r1, r0)
            _add_swept_profile(bm_bronze, f_rev, [(rlo, 0.518), (rhi, 0.518), (rhi, 0.636), (rlo, 0.636)])

        # Travertine lintel (exact underside z=3.760m -> rel +0.640) & cantilevered cornice (z=3.924..4.080)
        _add_swept_profile(bm_trav, f_body, [(-1.060, 0.640), (1.060, 0.640), (1.060, 0.800), (-1.060, 0.800)])
        _add_swept_profile(bm_trav, f_corn, [(-1.115, 0.804), (1.115, 0.804), (1.115, 0.960), (-1.115, 0.960)])

        # Portal mouth keystone & bronze mouth pilasters + top cornice coping bar
        pt_m, tan_m, _, yaw_m = _viaduct_frame(side * 0.884)
        pt_in, tan_in, right_in, yaw_in = _viaduct_frame(s_in)
        kc = pt_m + (-side * tan_m) * 0.018 + Vector((0.0, 0.0, 0.800))
        ck.add_box(bm_trav, (0.026, 0.240, 0.312), kc, (0.0, 0.0, yaw_m))
        for u_sgn in (-1.0, 1.0):
            pc = pt_in + (-side * tan_in) * 0.014 + right_in * (u_sgn * 0.916) + Vector((0.0, 0.0, 0.095))
            ck.add_box(bm_bronze, (0.020, 0.032, 1.080), pc, (0.0, 0.0, yaw_in))
        _add_swept_profile(bm_bronze, f_corn, [(-1.120, 0.964), (1.120, 0.964), (1.120, 0.986), (-1.120, 0.986)])

        # Dark basalt inner tunnel shadow baffle cap (above deck z=3.124..3.756, clears Skywalk & Bus sweep)
        f_baf = _sweep_range(side * 1.018, side * 1.028, steps=1)
        _add_swept_profile(bm_basalt, f_baf, [(-0.890, 0.004), (0.890, 0.004), (0.890, 0.636), (-0.890, 0.636)])

        # Twin recessed warm overhead tunnel wash strips (bottom exact z=3.745m -> +0.171m above Bus roof)
        for s_wash in (side * 0.928, side * 0.980):
            pt_w, _, _, yaw_w = _viaduct_frame(s_wash)
            ck.add_box(bm_emissive, (0.036, 1.160, 0.012), (pt_w.x, pt_w.y, 3.751), (0.0, 0.0, yaw_w))


def _build_ielts_jewels(
    bm_cedar: bmesh.types.BMesh,
    bm_bronze: bmesh.types.BMesh,
    bm_brass: bmesh.types.BMesh,
    bm_emissive: bmesh.types.BMesh,
) -> None:
    """2. IELTS Library Tower: 12 corner bronze ties, apex brass pendant & rooftop bench."""
    # A. 12 exterior wraparound bronze corner tie-straps (3 levels x 4 corner piers, 2mm clear of pier faces)
    bx, by = -3.80, 6.40
    for sx in (-1.22, 1.22):
        for sy in (-1.22, 1.22):
            px, py = bx + sx, by + sy
            for lz in (5.26, 6.44, 7.45):
                _add_hollow_box(bm_bronze, px, py, 0.252, 0.252, 0.242, 0.242, lz - 0.026, lz + 0.026)

    # B. Apex lantern hanging brass pendant at B(-3.80, 5.66, 9.06) (z=8.95..9.258, ceiling=9.260)
    lx, ly = -3.80, 5.66
    _add_revolved(bm_brass, ((0.020, 9.236), (0.044, 9.244), (0.048, 9.258)), 8, (lx, ly, 0.0))
    ck.add_cylinder(bm_brass, 0.008, 0.008, 0.096, 6, (lx, ly, 9.186))
    _add_revolved(bm_brass, ((0.064, 9.094), (0.054, 9.112), (0.020, 9.136)), 8, (lx, ly, 0.0))
    for k in range(3):
        ang = k * (math.tau / 3.0) + math.radians(30.0)
        ck.add_box(bm_brass, (0.010, 0.010, 0.104), (lx + 0.058 * math.cos(ang), ly + 0.058 * math.sin(ang), 9.040), (0.0, 0.0, ang))
    _add_revolved(bm_brass, ((0.006, 8.950), (0.020, 8.966), (0.056, 8.986)), 8, (lx, ly, 0.0))
    _add_revolved(bm_emissive, ((0.036, 8.992), (0.044, 9.040), (0.036, 9.088)), 6, (lx, ly, 0.0))

    # C. Cedar & bronze rooftop stargazing bench at B(-4.66, 5.18, 8.302) (0.84 x 0.26 x 0.24m)
    rcx, rcy, rz0 = -4.66, 5.18, 8.302
    for dx in (-0.30, 0.30):
        ck.add_box(bm_bronze, (0.034, 0.240, 0.018), (rcx + dx, rcy, rz0 + 0.009))
        for dy in (-0.096, 0.096):
            ck.add_box(bm_bronze, (0.028, 0.028, 0.172), (rcx + dx, rcy + dy, rz0 + 0.106))
        ck.add_box(bm_bronze, (0.036, 0.246, 0.016), (rcx + dx, rcy, rz0 + 0.202))
    ck.add_box(bm_bronze, (0.560, 0.024, 0.024), (rcx, rcy, rz0 + 0.084))
    for sy in (-0.099, -0.033, 0.033, 0.099):
        ck.add_box(bm_cedar, (0.840, 0.050, 0.026), (rcx, rcy + sy, rz0 + 0.227))


def _build_jp_courtyard_jewels(
    bm_basalt: bmesh.types.BMesh,
    bm_cedar: bmesh.types.BMesh,
    bm_bronze: bmesh.types.BMesh,
    bm_enamel: bmesh.types.BMesh,
    bm_emissive: bmesh.types.BMesh,
) -> None:
    """3. JP Onsen Courtyard: Chozuya water basin, 2 Yukimi-doro lanterns & Torii Chochin."""
    # A. Carved basalt & bamboo Chozuya water basin at B(-5.35, -0.18, 1.652)
    cx, cy, z0 = -5.35, -0.18, 1.652
    ck.add_box(bm_basalt, (0.460, 0.380, 0.064), (cx, cy, z0 + 0.032))
    ck.add_box(bm_basalt, (0.380, 0.300, 0.120), (cx, cy, z0 + 0.126))
    _add_hollow_box(bm_basalt, cx, cy, 0.210, 0.170, 0.150, 0.110, z0 + 0.188, z0 + 0.330)

    # Glossy jade enamel water surface (#2E6E72) + pale splash ring + bamboo kakehi spout + trickle
    _add_enamel_box(bm_enamel, (0.294, 0.214, 0.016), (cx, cy, z0 + 0.294), "#2E6E72")
    _add_enamel_cyl(bm_enamel, 0.036, 0.032, 0.004, 6, (cx, cy + 0.035, z0 + 0.306), "#6DA8AA")
    _add_enamel_cyl(bm_enamel, 0.016, 0.014, 0.436, 6, (cx, cy + 0.216, z0 + 0.218), "#68824B")
    _add_enamel_cyl(bm_enamel, 0.020, 0.020, 0.016, 6, (cx, cy + 0.216, z0 + 0.350), "#4F6638")
    _add_strut_box(bm_enamel, (cx, cy + 0.198, z0 + 0.420), (cx, cy + 0.038, z0 + 0.368), 0.024, 0.024, "#7B965B")
    _add_enamel_cyl(bm_enamel, 0.007, 0.006, 0.056, 5, (cx, cy + 0.035, z0 + 0.338), "#7FC6C8")

    # Bamboo rest rails + resting wooden hishaku ladle
    for rx in (cx - 0.10, cx + 0.10):
        ck.add_box(bm_cedar, (0.014, 0.340, 0.014), (rx, cy, z0 + 0.340))
    _add_enamel_cyl(bm_enamel, 0.024, 0.028, 0.044, 6, (cx - 0.055, cy - 0.020, z0 + 0.371), "#C4A36A")
    _add_enamel_box(bm_enamel, (0.220, 0.010, 0.010), (cx + 0.080, cy - 0.032, z0 + 0.376), "#B59155", (0.0, 0.0, -0.16))

    # Low cedar canopy shelter over basin (Y_max <= +0.035, >=75mm clear of JP plinth Y=0.11)
    for dx in (-0.250, 0.250):
        ck.add_box(bm_cedar, (0.040, 0.040, 0.568), (cx + dx, cy, z0 + 0.284))
    ck.add_box(bm_cedar, (0.560, 0.042, 0.042), (cx, cy, z0 + 0.592))
    for sgn in (-1.0, 1.0):
        ck.add_box(bm_cedar, (0.640, 0.220, 0.022), (cx, cy + sgn * 0.095, z0 + 0.656), (sgn * math.radians(-22.0), 0.0, 0.0))
    ck.add_box(bm_cedar, (0.650, 0.042, 0.026), (cx, cy, z0 + 0.712))

    # B. Two sculpted 3-legged basalt Yukimi-doro snow-viewing lanterns (h=0.54m, cap r=0.21m)
    for lx, ly in ((-4.82, 0.48), (-10.25, -0.30)):
        for k in range(3):
            ang = k * (math.tau / 3.0) + math.radians(30.0)
            ca, sa = math.cos(ang), math.sin(ang)
            _add_slanted_leg(
                bm_basalt,
                (lx + 0.066 * ca, ly + 0.066 * sa), z0 + 0.158,
                (lx + 0.132 * ca, ly + 0.132 * sa), z0,
                0.021, 0.025,
            )
        _add_revolved(bm_basalt, ((0.088, z0 + 0.160), (0.134, z0 + 0.214), (0.126, z0 + 0.222)), 6, (lx, ly, 0.0))
        for k in range(6):
            ang = k * (math.tau / 6.0)
            ck.add_box(bm_basalt, (0.018, 0.018, 0.132), (lx + 0.094 * math.cos(ang), ly + 0.094 * math.sin(ang), z0 + 0.290), (0.0, 0.0, ang))
        ck.add_cylinder(bm_emissive, 0.064, 0.064, 0.120, 6, (lx, ly, z0 + 0.290))
        _add_revolved(bm_basalt, ((0.208, z0 + 0.360), (0.136, z0 + 0.438), (0.052, z0 + 0.486)), 6, (lx, ly, 0.0))
        _add_revolved(bm_basalt, ((0.036, z0 + 0.488), (0.042, z0 + 0.510), (0.008, z0 + 0.540)), 5, (lx, ly, 0.0))

    # C. Warm hanging paper Chochin lantern beneath torii nuki beam at B(-6.22, +0.58, 2.685)
    tx, ty = -6.22, 0.58
    ck.add_cylinder(bm_bronze, 0.006, 0.006, 0.046, 6, (tx, ty, 2.834))
    _add_enamel_cyl(bm_enamel, 0.048, 0.048, 0.018, 8, (tx, ty, 2.799), "#2A2623")
    _add_enamel_cyl(bm_enamel, 0.054, 0.050, 0.012, 8, (tx, ty, 2.782), "#B83B2E")
    _add_revolved(bm_emissive, ((0.044, 2.596), (0.068, 2.636), (0.075, 2.685), (0.068, 2.734), (0.044, 2.774)), 8, (tx, ty, 0.0))
    _add_enamel_cyl(bm_enamel, 0.050, 0.054, 0.012, 8, (tx, ty, 2.588), "#B83B2E")
    _add_enamel_cyl(bm_enamel, 0.048, 0.048, 0.018, 8, (tx, ty, 2.571), "#2A2623")
    _add_enamel_cyl(bm_enamel, 0.010, 0.018, 0.024, 6, (tx, ty, 2.548), "#C9A45C")


def _build_hq_west_jewels(
    bm_basalt: bmesh.types.BMesh,
    bm_cedar: bmesh.types.BMesh,
    bm_oak: bmesh.types.BMesh,
    bm_bronze: bmesh.types.BMesh,
    bm_terra: bmesh.types.BMesh,
    bm_enamel: bmesh.types.BMesh,
) -> None:
    """4. HQ Pergola, Twin Bonsai, 4 Apothecary Fern Baskets & Workout Terrace Props."""
    # A. HQ East Terrace Cafe Pergola Trellis (X[2.90, 3.50], Y[-2.26, -0.78], Z=2.802..4.558)
    z_hq = 2.802
    for px in (2.918, 3.482):
        for py in (-2.242, -0.798):
            ck.add_box(bm_bronze, (0.068, 0.068, 0.018), (px, py, z_hq + 0.009))
            ck.add_box(bm_bronze, (0.036, 0.036, 1.638), (px, py, z_hq + 0.839))
        ck.add_box(bm_bronze, (0.036, 1.480, 0.044), (px, -1.520, 4.484))
    for py in (-2.242, -0.798):
        ck.add_box(bm_bronze, (0.520, 0.036, 0.044), (3.200, py, 4.484))
    for i in range(7):
        sy = -2.180 + i * (1.320 / 6.0)
        ck.add_box(bm_cedar, (0.600, 0.054, 0.048), (3.200, sy, 4.534))

    # B. Twin Potted Bonsai Planters flanking HQ atrium steps at B(-0.86/+1.66, -2.36, 2.802)
    for bx, sgn in ((-0.86, 1.0), (1.66, -1.0)):
        by = -2.36
        ck.add_box(bm_basalt, (0.128, 0.128, 0.018), (bx, by, z_hq + 0.009))
        _add_revolved(bm_basalt, ((0.095, z_hq + 0.020), (0.112, z_hq + 0.146)), 4, (bx, by, 0.0), yaw=math.radians(45.0))
        ck.add_box(bm_basalt, (0.160, 0.160, 0.020), (bx, by, z_hq + 0.158))
        # Gnarled multi-segment windswept oak bonsai trunk & side branch (clean gaps from rim & foliage)
        p0 = (bx, by, z_hq + 0.178)
        p1 = (bx + sgn * 0.022, by - 0.006, z_hq + 0.274)
        p2 = (bx - sgn * 0.014, by + 0.005, z_hq + 0.366)
        p3 = (bx + sgn * 0.048, by - 0.005, z_hq + 0.308)
        _add_strut_box(bm_oak, p0, p1, 0.024, 0.022)
        _add_strut_box(bm_oak, p1, p2, 0.016, 0.016)
        _add_strut_box(bm_oak, (bx + sgn * 0.018, by - 0.005, z_hq + 0.280), p3, 0.013, 0.013)
        # 3 layered sculpted niwaki clouds (r_from_center <= 0.096 -> >=69mm clear of Pivot_HQ_GlassDoor!)
        clouds = (
            ((bx - sgn * 0.016, by + 0.006, z_hq + 0.378), 0.068, 0.060, "#486443"),
            ((bx + sgn * 0.056, by - 0.006, z_hq + 0.320), 0.048, 0.048, "#57764D"),
            ((bx - sgn * 0.052, by - 0.014, z_hq + 0.280), 0.042, 0.044, "#3E563A"),
        )
        for (cx_c, cy_c, cz_c), cr, ch, chex in clouds:
            _add_revolved(bm_enamel, ((cr * 0.65, 0.0), (cr, ch * 0.45), (cr * 0.55, ch)), 5, (cx_c, cy_c, cz_c), hex_str=chex)

    # C. 4 Apothecary Hanging Botanical Fern Baskets under barrel-vault ribs (rib underside z=3.5388m)
    for fx in (-7.38, -5.42):
        for fy in (-5.085, -3.815):
            ck.add_cylinder(bm_bronze, 0.008, 0.008, 0.014, 4, (fx, fy, 3.517))
            ck.add_cylinder(bm_bronze, 0.005, 0.005, 0.428, 4, (fx, fy, 3.294))
            for k in range(3):
                ang = k * (math.tau / 3.0)
                _add_strut_box(bm_bronze, (fx, fy, 3.076), (fx + 0.094 * math.cos(ang), fy + 0.094 * math.sin(ang), 2.912), 0.006, 0.006)
            _add_revolved(bm_terra, ((0.038, 2.760), (0.072, 2.812), (0.086, 2.900)), 6, (fx, fy, 0.0))
            _add_revolved(bm_enamel, ((0.064, 2.908), (0.070, 2.940), (0.038, 2.976)), 5, (fx, fy, 0.0), hex_str="#4B6E48")
            for k in range(3):
                ang = k * (math.tau / 3.0) + math.radians(60.0)
                ca, sa = math.cos(ang), math.sin(ang)
                _add_strut_box(bm_enamel, (fx + 0.066 * ca, fy + 0.066 * sa, 2.948), (fx + 0.136 * ca, fy + 0.136 * sa, 2.898), 0.030, 0.012, "#62875A")
                _add_strut_box(bm_enamel, (fx + 0.042 * ca, fy + 0.042 * sa, 2.980), (fx + 0.104 * ca, fy + 0.104 * sa, 3.008), 0.024, 0.010, "#4B6E48")

    # D. Workout East Terrace Wooden Plyo Box & 3 Graduated Bronze Kettlebells (z=0.752m)
    z_wo = 0.752
    ck.add_box(bm_cedar, (0.340, 0.280, 0.244), (9.52, -3.30, z_wo + 0.122))
    ck.add_box(bm_cedar, (0.312, 0.252, 0.014), (9.52, -3.30, z_wo + 0.253))
    for sgn in (-1.0, 1.0):
        ck.add_box(bm_bronze, (0.008, 0.096, 0.030), (9.52 + sgn * 0.176, -3.30, z_wo + 0.165))
    for kx, ky, rad, yaw in ((9.52, -2.86, 0.075, 0.25), (9.66, -2.98, 0.065, -0.45), (9.42, -2.98, 0.055, 0.60)):
        _add_revolved(bm_bronze, ((rad * 0.70, z_wo), (rad, z_wo + rad * 0.74), (rad * 0.50, z_wo + rad * 1.46)), 5, (kx, ky, 0.0), yaw=yaw)
        ca, sa = math.cos(yaw), math.sin(yaw)
        h_span, h_top = rad * 0.68, z_wo + rad * 2.18
        for sgn in (-1.0, 1.0):
            p_sh = (kx + sgn * rad * 0.36 * ca, ky + sgn * rad * 0.36 * sa, z_wo + rad * 1.46)
            p_up = (kx + sgn * h_span * ca, ky + sgn * h_span * sa, h_top)
            _add_strut_box(bm_bronze, p_sh, p_up, rad * 0.26, rad * 0.26)
        ck.add_box(bm_bronze, (h_span * 2.18, rad * 0.28, rad * 0.28), (kx, ky, h_top + rad * 0.10), (0.0, 0.0, yaw))


def build_arch_jewels(contract: dict | None = None) -> list[bpy.types.Object]:
    """Build all V3 architectural jewels grouped strictly by canonical material (+0 draw calls)."""
    _ = contract
    for name in MANAGED_NAMES:
        _remove_if_exists(name)

    col_props = ck.get_or_create_collection("Col_Props")
    col_emissive = ck.get_or_create_collection("Col_Emissive")

    bm_trav = bmesh.new()
    bm_basalt = bmesh.new()
    bm_cedar = bmesh.new()
    bm_oak = bmesh.new()
    bm_bronze = bmesh.new()
    bm_brass = bmesh.new()
    bm_terra = bmesh.new()
    bm_enamel = bmesh.new()
    bm_emissive = bmesh.new()

    _build_viaduct_portals(bm_trav, bm_basalt, bm_bronze, bm_emissive)
    _build_ielts_jewels(bm_cedar, bm_bronze, bm_brass, bm_emissive)
    _build_jp_courtyard_jewels(bm_basalt, bm_cedar, bm_bronze, bm_enamel, bm_emissive)
    _build_hq_west_jewels(bm_basalt, bm_cedar, bm_oak, bm_bronze, bm_terra, bm_enamel)

    created: list[bpy.types.Object] = [
        ck.bmesh_to_object(bm_trav, "Arch_V3_Jewels_Travertine", "Mat_Travertine_Wall", col_props, uv_scale=0.65),
        ck.bmesh_to_object(bm_basalt, "Arch_V3_Jewels_Basalt", "Mat_Basalt_Plinth", col_props, uv_scale=0.80),
        ck.bmesh_to_object(bm_cedar, "Arch_V3_Jewels_Cedar", "Mat_Cedar_Slat", col_props, uv_scale=0.85),
        ck.bmesh_to_object(bm_oak, "Arch_V3_Jewels_Oak", "Mat_Oak_Deck", col_props, uv_scale=0.90),
        ck.bmesh_to_object(bm_bronze, "Arch_V3_Jewels_Bronze", "Mat_Bronze_Frame", col_props, uv_scale=0.85),
        ck.bmesh_to_object(bm_brass, "Arch_V3_Jewels_Brass", "Mat_Brass_Warm", col_props, uv_scale=1.00),
        ck.bmesh_to_object(bm_terra, "Arch_V3_Jewels_Terracotta", "Mat_Terracotta_Accent", col_props, uv_scale=0.95),
    ]
    enamel_obj = ck.bmesh_to_object(bm_enamel, "Arch_V3_Jewels_Enamel", "Mat_Miniature_Enamel", col_props, uv_scale=0.95)
    if enamel_obj.data.color_attributes and "Color" in enamel_obj.data.color_attributes:
        idx = enamel_obj.data.color_attributes.find("Color")
        enamel_obj.data.color_attributes.active_color = enamel_obj.data.color_attributes["Color"]
        enamel_obj.data.color_attributes.active_color_index = idx
        enamel_obj.data.color_attributes.render_color_index = idx
    created.append(enamel_obj)
    created.append(ck.bmesh_to_object(bm_emissive, "Emissive_V3_Jewels", "Mat_Emissive_Warm", col_emissive, uv_scale=1.00))

    ck.apply_all_transforms(created)
    return created


build = build_arch_jewels


def _make_bvh(obj: bpy.types.Object) -> "BVHTree":
    from mathutils.bvhtree import BVHTree

    verts = [obj.matrix_world @ v.co for v in obj.data.vertices]
    polys = [tuple(p.vertices) for p in obj.data.polygons]
    return BVHTree.FromPolygons(verts, polys, all_triangles=False)


def _verify_in_full_scene() -> None:
    """Self-test against ALL 14 existing island builders: budget, manifold, enamel & 0 BVH overlaps."""
    import build_east_wing, build_foliage_props, build_hq_hub, build_terrain, build_west_wing
    import v2_codex_props, v2_creatures, v2_figures, v2_hq_interior, v2_ielts_interior
    import v2_jp_interior, v2_maritime, v2_traffic, v2_west_interior

    bpy.ops.wm.read_factory_settings(use_empty=True)
    contract = ck.load_contract()
    for fn in (
        build_terrain.build, build_hq_hub.build, build_east_wing.build, build_west_wing.build,
        build_foliage_props.build, v2_hq_interior.build_hq_interior, v2_jp_interior.build_jp_interior,
        v2_ielts_interior.build_ielts_interior, v2_west_interior.build_west_interior,
        v2_maritime.build_maritime, v2_traffic.build_traffic,
        v2_creatures.build_shoreline_wildlife_props, v2_figures.build_figures, v2_codex_props.build_codex_props,
    ):
        fn(contract)

    existing_meshes = [o for o in bpy.data.objects if o.type == "MESH" and o.data and len(o.data.polygons) > 0]
    created = build_arch_jewels(contract)
    bpy.context.view_layer.update()

    total_tris, nm_total, dg_total, unpainted = 0, 0, 0, 0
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
        nm_total += nm
        dg_total += dg
        mat_name = me.materials[0].name
        if mat_name == "Mat_Miniature_Enamel":
            ca = me.color_attributes["Color"]
            assert me.color_attributes.active_color == ca
            unpainted += sum(1 for d in ca.data if d.color[3] < 0.99 or (d.color[0] + d.color[1] + d.color[2]) <= 0.004)
        print(f"  [mesh] {obj.name:<28} mat={mat_name:<22} tris={tris:4d} nm={nm} dg={dg}")

    new_bvhs = [(o.name, _make_bvh(o)) for o in created]
    overlaps: list[tuple[str, str, int]] = []
    # Pairwise self-overlaps among V3 jewel meshes + all static/resting scene meshes
    for i, (n1, b1) in enumerate(new_bvhs):
        for n2, b2 in new_bvhs[i + 1 :]:
            ov = b1.overlap(b2)
            if ov:
                overlaps.append((n1, n2, len(ov)))
    for ex in existing_meshes:
        eb = _make_bvh(ex)
        for nname, nb in new_bvhs:
            ov = nb.overlap(eb)
            if ov:
                overlaps.append((nname, ex.name, len(ov)))

    # Animated sweep 1: 1TP Bus/Taxi/Coupe across full viaduct s in [-0.88, +0.88]
    def _smoothstep(e0: float, e1: float, x: float) -> float:
        t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
        return t * t * (3.0 - 2.0 * t)

    veh_specs = (
        ("Pivot_1TP_Bus", -0.36, 1.0),
        ("Pivot_1TP_Taxi", +0.34, -1.0),
        ("Pivot_1TP_Car", +0.34, -1.0),
    )
    for piv_name, lane_u, direction in veh_specs:
        piv = bpy.data.objects[piv_name]
        orig_loc, orig_rot, orig_scl = piv.location.copy(), piv.rotation_euler.copy(), piv.scale.copy()
        kids = [c for c in piv.children if c.type == "MESH"]
        for step in range(41):
            s = -0.88 + 1.76 * (step / 40.0)
            sc = max(0.001, _smoothstep(0.88, 0.835, abs(s)))
            pt, tan, right, _ = _viaduct_frame(s)
            wp = pt + right * lane_u
            yaw = math.atan2(tan.y * direction, tan.x * direction)
            piv.location = Vector((wp.x, wp.y, 3.120 + 0.060 * sc))
            piv.rotation_euler = Euler((0.0, 0.0, yaw), "XYZ")
            piv.scale = Vector((sc, sc, sc))
            bpy.context.view_layer.update()
            for ch in kids:
                cb = _make_bvh(ch)
                for nname, nb in new_bvhs:
                    ov = nb.overlap(cb)
                    if ov:
                        overlaps.append((nname, f"{ch.name}@s={s:+.2f}", len(ov)))
        piv.location, piv.rotation_euler, piv.scale = orig_loc, orig_rot, orig_scl

    # Animated sweep 2: HQ sliding door (+0..1.35m), IELTS louvers (±0.78rad), cutaway roofs
    door = bpy.data.objects["Pivot_HQ_GlassDoor"]
    d0 = door.location.copy()
    for dx in (0.0, 0.45, 0.90, 1.35):
        door.location = d0 + Vector((dx, 0.0, 0.0))
        bpy.context.view_layer.update()
        for ch in (c for c in door.children if c.type == "MESH"):
            cb = _make_bvh(ch)
            for nname, nb in new_bvhs:
                if nb.overlap(cb):
                    overlaps.append((nname, f"{ch.name}@dx={dx:.2f}", 1))
    door.location = d0

    for pname, amp in (("Pivot_IELTS_Louvers_L", -0.78), ("Pivot_IELTS_Louvers_R", 0.78)):
        piv = bpy.data.objects[pname]
        r0 = piv.rotation_euler.copy()
        for frac in (0.5, 1.0):
            piv.rotation_euler = Euler((0.0, 0.0, amp * frac), "XYZ")
            bpy.context.view_layer.update()
            for ch in (c for c in piv.children if c.type == "MESH"):
                cb = _make_bvh(ch)
                for nname, nb in new_bvhs:
                    if nb.overlap(cb):
                        overlaps.append((nname, f"{ch.name}@a={amp*frac:.2f}", 1))
        piv.rotation_euler = r0

    for rname, lead_y in (("Pivot_Roof_HQ_Cutaway", 0.0), ("Pivot_Roof_JP_Cutaway", -1.15), ("Pivot_Roof_Workout_Cutaway", 0.0)):
        rp = bpy.data.objects[rname]
        rl0 = rp.location.copy()
        for frac in (0.35, 1.0):
            rp.location = rl0 + Vector((0.0, lead_y * min(1.0, frac / 0.38), 3.6 * frac))
            bpy.context.view_layer.update()
            for ch in (c for c in rp.children if c.type == "MESH"):
                cb = _make_bvh(ch)
                for nname, nb in new_bvhs:
                    if nb.overlap(cb):
                        overlaps.append((nname, f"{ch.name}@cut={frac:.2f}", 1))
        rp.location = rl0

    # Key numeric clearance & grounding raycast assertions
    arm_c = Vector((-3.80, 6.40, 8.95))
    brass_obj = bpy.data.objects["Arch_V3_Jewels_Brass"]
    min_arm_d = min((brass_obj.matrix_world @ v.co - arm_c).length for v in brass_obj.data.vertices)
    tele_c = Vector((-2.78, 5.38, 8.302))
    bench_d = (Vector((-4.66, 5.18, 8.302)) - tele_c).length
    ground_probes = (
        ("IELTS_Bench", (-4.66, 5.18), 8.302, "IELTS_Travertine_Campanile"),
        ("JP_Chozuya", (-5.35, -0.18), 1.652, "Plinth_Tier_Pavers"),
        ("JP_Yukimi_E", (-4.82, 0.48), 1.652, "Plinth_Tier_Pavers"),
        ("JP_Yukimi_W", (-10.25, -0.30), 1.652, "Plinth_Tier_Pavers"),
        ("HQ_Pergola", (2.918, -2.242), 2.802, "HQ_Oak_HarborDeck"),
        ("HQ_Bonsai_W", (-0.86, -2.36), 2.802, "HQ_Oak_HarborDeck"),
        ("HQ_Bonsai_E", (1.66, -2.36), 2.802, "HQ_Oak_HarborDeck"),
        ("WO_Plyo", (9.52, -3.30), 0.752, "Plinth_Tier_Pavers"),
        ("WO_Kettlebell", (9.52, -2.86), 0.752, "Plinth_Tier_Pavers"),
    )
    max_gap = 0.0
    for label, (gx, gy), z_base, supp_name in ground_probes:
        sbvh = _make_bvh(bpy.data.objects[supp_name])
        hit, *_ = sbvh.ray_cast(Vector((gx, gy, z_base + 0.30)), Vector((0.0, 0.0, -1.0)))
        assert hit is not None, f"Ground raycast missed {supp_name} for {label}"
        gap = abs(z_base - hit.z)
        max_gap = max(max_gap, gap)
        assert gap <= 0.005, f"Grounding gap > 5mm for {label}: {gap:.4f}m"
    print(
        f"[v3_arch_jewels] tris={total_tris}/3800 nm={nm_total} dg={dg_total} unpainted={unpainted} "
        f"armillary_clear={min_arm_d - 0.4702:.3f}m tele_clear={bench_d:.2f}m max_gap={max_gap*1000:.1f}mm overlaps={len(overlaps)}"
    )
    for a, b, cnt in overlaps[:12]:
        print(f"  [OVERLAP] {a} <-> {b} ({cnt})")
    assert total_tris <= 3800, f"Exceeded 3,800 tri cap: {total_tris}"
    assert nm_total == 0 and dg_total == 0 and unpainted == 0
    assert (min_arm_d - 0.4702) >= 0.20, f"Pendant too close to armillary sphere: {min_arm_d - 0.4702:.3f}m"
    assert bench_d >= 1.50, f"Bench too close to telescope: {bench_d:.3f}m"
    assert not overlaps, f"Found BVH overlaps: {overlaps[:5]}"
    print("[v3_arch_jewels] PASS — 0 overlaps across all buildings, vehicles, roofs, doors, louvers & figures!")


if __name__ == "__main__":
    _verify_in_full_scene()
