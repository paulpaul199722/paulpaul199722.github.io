#!/usr/bin/env python3
"""Blender 5.3 Detail Pack 19: West Arashiyama Bamboo Grove Life.

Sculpts low-poly Kyoto Arashiyama micro-architecture and forest-floor details
strictly inside the West Bamboo Grove (`X[-16.5..-8.6], Z[-7.0..7.5]` Three.js),
strictly outside the Cabin Cutout (`X <= -8.4`), keeping the 2.0m central
stepping-stone trail (`X[-12.6..-10.6]`), both West Cabin threshold spurs
(`Z = +0.5`, `Z = -5.5`), all 34 standing Moso bamboo culms, and the Onsen
sightline `(-7.55, 2.85, -6.95) -> (-12.6, 0.5, -10.8)` 100% unobstructed:

1. `Detail_19_Take_Hogaki_Fences` (`Japan_Static`):
   4 curved Arashiyama `Take-hōgaki` low bundled-bamboo footpath edging fences
   lining both sides of the winding grove trail (5-sided bundled bamboo top
   bolsters, 4-sided lower tie rails, charred dark-cedar stakes, and dark hemp
   `shuro-nawa` rope lashing collars at the trail niche portals).
2. `Detail_19_Meditation_Bench` (`Japan_Static`):
   Weathered mossy cedar grove meditation bench (`engawa-koshi-kake`) tucked in
   the quiet culm-free west trail niche at Three.js `(-13.85, 0.0, +0.45)`,
   supported on mortised dark-cedar slab legs, lower stretcher beam, granite
   footing pads, velvet moss cushions, and a hand-cleft granite entry footstone.
3. `Detail_19_Ashimoto_Lanterns` (`Japan_Static`) +
   `Emissive_Detail_19_Grove_Lamp_0` & `Emissive_Detail_19_Grove_Lamp_1`
   (`Japan_Emissive`):
   2 low bamboo-hooded ground path lanterns (`ashimoto-tōrō`) nestling beneath
   the bamboo stalks with glowing warm kozo-washi lantern cores mapped cleanly
   to the warm ribbed paper band of `Mat_JP_Detail_Emissive` (`washi_chochin`).
4. `Detail_19_Grove_Floor_Props` (`Japan_Static`):
   3 sculpted stratified mossy forest boulders and 3 fallen segmented Moso
   bamboo culms grounding the grove floor.

Coordinate contract:
  Canonical Three.js (+X right, +Y up, +Z front) -> Blender (+X right, -Z -> +Y, +Y -> +Z):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list:
"""

from __future__ import annotations

import math
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Coordinate, Material & UV Constants
# ---------------------------------------------------------------------------

_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Bamboo_Stalk": 0.70,
}

# Pure warm horizontal-ribbed kozo washi paper band inside `Japan_Detail_Atlas.png`
# Q4 (`washi_chochin`: u in [0.506..0.994], v in [0.006..0.494]), cleanly above
# the dark sumi-e ink motifs so the glowing ground lanterns radiate soft warm amber.
_WASHI_WARM_UV_RECT: tuple[float, float, float, float] = (0.525, 0.355, 0.975, 0.478)

# Fallback lean Principled BSDF material definitions (ZERO Coat/Sheen/custom Specular!)
_FALLBACK_MAT_SPECS: dict[str, dict[str, Any]] = {
    "Mat_JP_Bamboo_Stalk": {
        "hex": "#4e7639",
        "roughness": 0.48,
        "metallic": 0.0,
    },
    "Mat_JP_Cedar_Dark_Tex": {
        "hex": "#3c2f26",
        "roughness": 0.66,
        "metallic": 0.0,
    },
    "Mat_JP_Cedar_Timber": {
        "hex": "#8f6743",
        "roughness": 0.66,
        "metallic": 0.0,
    },
    "Mat_JP_Granite_Dark": {
        "hex": "#484d52",
        "roughness": 0.78,
        "metallic": 0.02,
    },
    "Mat_JP_Moss_Ground": {
        "hex": "#436034",
        "roughness": 0.90,
        "metallic": 0.0,
    },
    "Mat_JP_Detail_Emissive": {
        "hex": "#ffd48e",
        "roughness": 0.28,
        "metallic": 0.0,
        "emission_hex": "#ffc468",
        "emission_strength": 2.4,
    },
}

# Exact world placements in canonical Three.js (x, y, z)
# 4 curved Take-hōgaki edging runs lining both sides of the winding bamboo path:
# strictly outside stepping stones & leaving Z=[-0.48..1.38] bench niche and
# Cabin West-Mid (Z=+0.5) / West-NW (Z=-5.5) threshold spurs wide open.
_TAKE_HOGAKI_RUNS: tuple[tuple[str, tuple[tuple[float, float], ...]], ...] = (
    ("W_North", ((-12.36, -5.85), (-12.64, -3.15), (-12.60, -0.48))),
    ("W_South", ((-12.64, 1.38), (-12.60, 3.95), (-12.20, 6.55))),
    ("E_North", ((-10.56, -4.45), (-10.58, -2.60), (-10.48, -0.78))),
    ("E_South", ((-10.50, 1.72), (-10.60, 3.80), (-10.22, 5.90))),
)

# 4 portal/niche stake indices receiving sculpted dark shuro-nawa rope lashing wraps:
# (run_index, station_index)
_LASHING_JOINTS: tuple[tuple[int, int], ...] = (
    (0, 2),  # W_North south niche post beside bench opening
    (1, 0),  # W_South north niche post beside bench opening
    (2, 2),  # E_North south portal post beside cabin West-Mid entry
    (3, 0),  # E_South north portal post beside cabin West-Mid entry
)

# Quiet west trail niche meditation bench (0.38m clear of all culms, 0.73m clear front)
_BENCH_CENTER_THREE: tuple[float, float, float] = (-13.85, 0.0, 0.45)
_BENCH_YAW_DEG: float = 6.0  # Facing ENE toward the trail & West-Mid cabin threshold
_FOOTSTONE_CENTER_THREE: tuple[float, float, float] = (-13.22, 0.0, 0.48)

# 2 low bamboo-hooded ground path lanterns (ashimoto-tōrō) nestling under stalks
# (name_suffix, (x, y, z)_three, yaw_deg)
_GROVE_LANTERN_SPECS: tuple[tuple[str, tuple[float, float, float], float], ...] = (
    ("0", (-13.02, 0.0, -3.02), 18.0),
    ("1", (-13.10, 0.0, 3.92), -16.0),
)

# 3 sculpted mossy forest boulders grounding the grove floor
# (center_three, rx, ry_h, rz, yaw_deg, seed)
_BOULDER_SPECS: tuple[tuple[tuple[float, float, float], float, float, float, float, int], ...] = (
    ((-14.52, 0.0, -0.34), 0.34, 0.28, 0.30, 22.0, 1901),   # Bench NW shoulder guardian boulder
    ((-9.62, 0.0, -1.85), 0.32, 0.25, 0.30, -35.0, 1907),   # East-North bamboo bank accent boulder
    ((-13.86, 0.0, 3.72), 0.37, 0.31, 0.34, 48.0, 1913),    # South-West grove lantern companion boulder
)

# 3 fallen segmented Moso bamboo culms resting naturally on the mossy floor
# (center_three, length, r_base, r_tip, yaw_deg, pitch_deg, stalk_col_idx)
_FALLEN_CULM_SPECS: tuple[tuple[tuple[float, float, float], float, float, float, float, float, int], ...] = (
    ((-14.08, 0.0, -3.12), 0.96, 0.048, 0.041, 22.0, 1.5, 2),
    ((-14.58, 0.0, 3.56), 0.92, 0.046, 0.039, -36.0, 1.8, 7),
    ((-9.58, 0.0, 4.12), 0.78, 0.044, 0.038, 32.0, 1.2, 11),
)


# ---------------------------------------------------------------------------
# Coordinate & Color Helpers
# ---------------------------------------------------------------------------


def t2b(x: float, y: float, z: float) -> tuple[float, float, float]:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return (float(x), -float(z), float(y))


def t2b_vec(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender Vector."""
    return Vector((float(x), -float(z), float(y)))


def b2t(co: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to canonical Three.js (x, z, -y)."""
    return (float(co[0]), float(co[2]), -float(co[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_str: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    s = hex_str.strip().lstrip("#")
    return (
        _srgb_to_linear(int(s[0:2], 16) / 255.0),
        _srgb_to_linear(int(s[2:4], 16) / 255.0),
        _srgb_to_linear(int(s[4:6], 16) / 255.0),
        float(alpha),
    )


def _hash_float(seed: int) -> float:
    n = (seed * 1103515245 + 12345) & 0x7FFFFFFF
    n = ((n >> 16) ^ (n * 2654435761)) & 0x7FFFFFFF
    return (n % 1000003) / 1000003.0


# ---------------------------------------------------------------------------
# Material Resolution (Reuse First, Lean Principled BSDF Fallback)
# ---------------------------------------------------------------------------


def _get_or_create_material(
    name: str,
    passed_mats: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse existing Blender material by canonical name, or create a lean fallback."""
    if isinstance(passed_mats, dict):
        cand = passed_mats.get(name)
        if cand is not None:
            return cand
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    spec = _FALLBACK_MAT_SPECS[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = True
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (320, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (40, 0)

    rgba = _hex_to_linear_rgba(spec["hex"], 1.0)
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = float(spec["roughness"])
    bsdf.inputs["Metallic"].default_value = float(spec["metallic"])

    for sock_name, val in (
        ("Coat Weight", 0.0),
        ("Sheen Weight", 0.0),
        ("Specular IOR Level", 0.5),
        ("IOR", 1.5),
    ):
        sock = bsdf.inputs.get(sock_name)
        if sock is not None:
            sock.default_value = val

    if spec.get("emission_hex") and float(spec.get("emission_strength", 0.0)) > 0.0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = _hex_to_linear_rgba(spec["emission_hex"], 1.0)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = float(spec["emission_strength"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    mat.diffuse_color = rgba
    mat.roughness = float(spec["roughness"])
    mat.metallic = float(spec["metallic"])
    return mat


def _resolve_materials(
    passed_mats: dict[str, bpy.types.Material] | None,
) -> dict[str, bpy.types.Material]:
    return {
        "bamboo": _get_or_create_material("Mat_JP_Bamboo_Stalk", passed_mats),
        "cedar_dark": _get_or_create_material("Mat_JP_Cedar_Dark_Tex", passed_mats),
        "cedar_timber": _get_or_create_material("Mat_JP_Cedar_Timber", passed_mats),
        "granite_dark": _get_or_create_material("Mat_JP_Granite_Dark", passed_mats),
        "moss": _get_or_create_material("Mat_JP_Moss_Ground", passed_mats),
        "emissive": _get_or_create_material("Mat_JP_Detail_Emissive", passed_mats),
    }


def _resolve_group(groups: dict[str, bpy.types.Object], name: str) -> bpy.types.Object:
    grp = groups.get(name) if isinstance(groups, dict) else None
    if grp is None:
        grp = bpy.data.objects.get(name)
    if grp is None:
        grp = bpy.data.objects.new(name, None)
        grp.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(grp)
        if isinstance(groups, dict):
            groups[name] = grp
    return grp


# ---------------------------------------------------------------------------
# Watertight BMesh & Metric UV Helpers
# ---------------------------------------------------------------------------


def _ensure_uv_layers(bm: bmesh.types.BMesh):
    uv_layer = bm.loops.layers.uv.get("UVMap")
    if uv_layer is None:
        uv_layer = bm.loops.layers.uv.new("UVMap")
    tag_layer = bm.faces.layers.int.get("explicit_uv")
    if tag_layer is None:
        tag_layer = bm.faces.layers.int.new("explicit_uv")
    return uv_layer, tag_layer


def _add_oriented_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    center_bl: Vector,
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
    *,
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Append a closed watertight oriented box in Blender coordinates."""
    sx, sy, sz = float(size[0]), float(size[1]), float(size[2])
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    for v in verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    xf = Matrix.Translation(center_bl) @ Euler(rot_euler, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xf, verts=verts)
    faces = list({f for v in verts for f in v.link_faces})
    for f in faces:
        f.material_index = mat_idx
        f.smooth = smooth
    return faces


def _add_curved_bamboo_tube(
    bm: bmesh.types.BMesh,
    points_bl: Sequence[Vector],
    radius: float,
    *,
    sides: int = 5,
    mat_idx: int = 0,
    u_start: float = 0.04,
    u_span: float = 0.36,
    v_scale: float = 0.70,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Build a closed curved bamboo bundle rail with horizontal stalk-aligned UVs."""
    uv_layer, tag_layer = _ensure_uv_layers(bm)
    n_pts = len(points_bl)
    if n_pts < 2:
        return []

    # Cumulative arc lengths for metric V mapping along the bamboo bundle
    arc_s = [0.0]
    for i in range(1, n_pts):
        arc_s.append(arc_s[-1] + (points_bl[i] - points_bl[i - 1]).length)

    rings: list[list[bmesh.types.BMVert]] = []
    world_up = Vector((0.0, 0.0, 1.0))
    for i, pt in enumerate(points_bl):
        if i == 0:
            tan = (points_bl[1] - points_bl[0]).normalized()
        elif i == n_pts - 1:
            tan = (points_bl[-1] - points_bl[-2]).normalized()
        else:
            t_in = (points_bl[i] - points_bl[i - 1]).normalized()
            t_out = (points_bl[i + 1] - points_bl[i]).normalized()
            tan = (t_in + t_out)
            tan = tan.normalized() if tan.length > 1e-5 else t_out
        side_ax = tan.cross(world_up)
        side_ax = side_ax.normalized() if side_ax.length > 1e-5 else Vector((1.0, 0.0, 0.0))
        up_ax = side_ax.cross(tan).normalized()

        ring: list[bmesh.types.BMVert] = []
        for s in range(sides):
            ang = math.tau * s / sides + (math.pi / sides)
            offset = (side_ax * math.cos(ang) + up_ax * math.sin(ang)) * radius
            ring.append(bm.verts.new(pt + offset))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for i in range(n_pts - 1):
        r0, r1 = rings[i], rings[i + 1]
        v0 = arc_s[i] * v_scale
        v1 = arc_s[i + 1] * v_scale
        for s in range(sides):
            sn = (s + 1) % sides
            u0 = u_start + (s / sides) * u_span
            u1 = u_start + ((s + 1) / sides) * u_span
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx
            f.smooth = smooth
            f[tag_layer] = 1
            for lp, uv_pt in zip(f.loops, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))):
                lp[uv_layer].uv = uv_pt
            faces.append(f)

    # Clean end caps
    for cap_verts, is_start in ((list(reversed(rings[0])), True), (list(rings[-1]), False)):
        fc = bm.faces.new(cap_verts)
        fc.material_index = mat_idx
        fc.smooth = False
        fc[tag_layer] = 1
        u_mid = u_start + 0.5 * u_span
        v_end = 0.0 if is_start else arc_s[-1] * v_scale
        for idx_l, lp in enumerate(fc.loops):
            ang = math.tau * idx_l / len(cap_verts)
            lp[uv_layer].uv = (u_mid + math.cos(ang) * 0.025, v_end + math.sin(ang) * 0.025)
        faces.append(fc)

    return faces


def _add_stratified_mossy_boulder(
    bm: bmesh.types.BMesh,
    center_three: tuple[float, float, float],
    rx: float,
    ry_h: float,
    rz: float,
    yaw_deg: float,
    seed: int,
    *,
    rock_mat_idx: int,
    moss_mat_idx: int,
) -> None:
    """Sculpt a watertight 5-sided cleaved-plateau volcanic boulder + velvet moss pillow (36 tris)."""
    cx, cy, cz = center_three
    origin_bl = t2b_vec(cx, cy, cz)
    rot_m = Matrix.Rotation(math.radians(yaw_deg), 3, "Z")
    n_sides = 5

    # Gentle geological strata tilt across the weathered flat-ish boulder crown
    tilt_x = (_hash_float(seed * 19 + 3) - 0.5) * 0.22
    tilt_y = (_hash_float(seed * 19 + 7) - 0.5) * 0.22

    # 1. Stratified volcanic rock body: grounded base -> bulging belly -> cleaved plateau (26 tris)
    base_ring: list[bmesh.types.BMVert] = []
    mid_ring: list[bmesh.types.BMVert] = []
    top_ring: list[bmesh.types.BMVert] = []
    mid_local: list[Vector] = []
    top_local: list[Vector] = []
    for k in range(n_sides):
        hk = seed * 37 + k * 13
        ang = math.tau * k / n_sides + (_hash_float(hk + 1) - 0.5) * 0.24
        ca, sa = math.cos(ang), math.sin(ang)
        r_j = 0.88 + 0.22 * _hash_float(hk + 2)
        m_j = 0.94 + 0.14 * _hash_float(hk + 3)
        t_j = 0.58 + 0.14 * _hash_float(hk + 4)

        bx, by = ca * rx * r_j, sa * rz * r_j
        mx, my = ca * rx * m_j, sa * rz * m_j
        mz = ry_h * (0.48 + 0.12 * _hash_float(hk + 5)) + (mx * tilt_x + my * tilt_y) * 0.25
        tx, ty = ca * rx * t_j, sa * rz * t_j
        tz = max(mz + 0.04, ry_h * (0.90 + 0.12 * _hash_float(hk + 6)) + (tx * tilt_x + ty * tilt_y) * 0.45)

        base_ring.append(bm.verts.new(origin_bl + (rot_m @ Vector((bx, by, -0.020)))))
        mp_mid = Vector((mx, my, mz))
        mid_local.append(mp_mid)
        mid_ring.append(bm.verts.new(origin_bl + (rot_m @ mp_mid)))
        tp = Vector((tx, ty, tz))
        top_local.append(tp)
        top_ring.append(bm.verts.new(origin_bl + (rot_m @ tp)))

    for k in range(n_sides):
        kn = (k + 1) % n_sides
        f_lo = bm.faces.new((base_ring[k], base_ring[kn], mid_ring[kn], mid_ring[k]))
        f_lo.material_index = rock_mat_idx
        f_lo.smooth = True
        f_hi = bm.faces.new((mid_ring[k], mid_ring[kn], top_ring[kn], top_ring[k]))
        f_hi.material_index = rock_mat_idx
        f_hi.smooth = True
    f_top = bm.faces.new(tuple(top_ring))
    f_top.material_index = rock_mat_idx
    f_top.smooth = True
    f_bot = bm.faces.new(tuple(reversed(base_ring)))
    f_bot.material_index = rock_mat_idx
    f_bot.smooth = False

    # 2. Closed watertight velvet moss cushion seated seamlessly into the upper boulder shoulder (10 tris)
    avg_top = sum(top_local, Vector((0.0, 0.0, 0.0))) / float(n_sides)
    moss_rim: list[bmesh.types.BMVert] = []
    for mp_mid, tp in zip(mid_local, top_local):
        # Tuck perimeter cleanly into the sloped upper rock shoulder -> zero overhanging gap!
        mp = mp_mid.lerp(tp, 0.72) - Vector((0.0, 0.0, 0.008))
        moss_rim.append(bm.verts.new(origin_bl + (rot_m @ mp)))
    v_m_top = bm.verts.new(origin_bl + (rot_m @ (avg_top + Vector((0.0, 0.0, 0.044)))))
    v_m_bot = bm.verts.new(origin_bl + (rot_m @ (avg_top - Vector((0.0, 0.0, 0.065)))))

    for k in range(n_sides):
        kn = (k + 1) % n_sides
        fm_top = bm.faces.new((moss_rim[k], moss_rim[kn], v_m_top))
        fm_top.material_index = moss_mat_idx
        fm_top.smooth = True
        fm_bot = bm.faces.new((moss_rim[kn], moss_rim[k], v_m_bot))
        fm_bot.material_index = moss_mat_idx
        fm_bot.smooth = False


def _add_fallen_bamboo_culm(
    bm: bmesh.types.BMesh,
    center_three: tuple[float, float, float],
    length: float,
    r_base: float,
    r_tip: float,
    yaw_deg: float,
    pitch_deg: float,
    stalk_col_idx: int,
    *,
    mat_idx: int,
) -> None:
    """Build a closed 4-sided smooth-shaded fallen bamboo segment with flared mid-node (20 tris)."""
    uv_layer, tag_layer = _ensure_uv_layers(bm)
    origin_bl = t2b_vec(center_three[0], center_three[1] + r_base * 0.72, center_three[2])
    rot_m = Euler((0.0, math.radians(pitch_deg), math.radians(yaw_deg)), "XYZ").to_matrix()

    # 3 stations along local X: base (-L/2), flared bamboo node (0), tip (+L/2)
    r_mid = 0.5 * (r_base + r_tip) * 1.15
    stations = (
        (-0.5 * length, r_base),
        (0.0, r_mid),
        (0.5 * length, r_tip),
    )
    sides = 4
    rings: list[list[bmesh.types.BMVert]] = []
    for x_loc, rad in stations:
        ring: list[bmesh.types.BMVert] = []
        for s in range(sides):
            ang = math.tau * s / sides + (math.pi * 0.25)
            pt = origin_bl + (rot_m @ Vector((x_loc, math.cos(ang) * rad, math.sin(ang) * rad)))
            ring.append(bm.verts.new(pt))
        rings.append(ring)

    # Single-culm cylindrical UVs matching `Japan_Bamboo_Culms` in build_japan_terrain.py
    col_i = stalk_col_idx % 14
    u_base = (col_i + 0.14) / 14.0
    u_span = 0.72 / 14.0
    v_scale = 0.70

    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        v0 = (stations[i][0] + 0.5 * length) * v_scale
        v1 = (stations[i + 1][0] + 0.5 * length) * v_scale
        for s in range(sides):
            sn = (s + 1) % sides
            t0 = abs((2.0 * s / sides) - 1.0)
            t1 = abs((2.0 * (s + 1) / sides) - 1.0)
            u0 = u_base + t0 * u_span
            u1 = u_base + t1 * u_span
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx
            f.smooth = True
            f[tag_layer] = 1
            for lp, uv_pt in zip(f.loops, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))):
                lp[uv_layer].uv = uv_pt

    for cap_verts, v_cap in ((list(reversed(rings[0])), 0.0), (list(rings[-1]), length * v_scale)):
        fc = bm.faces.new(cap_verts)
        fc.material_index = mat_idx
        fc.smooth = False
        fc[tag_layer] = 1
        for lp in fc.loops:
            lp[uv_layer].uv = (u_base + 0.5 * u_span, v_cap)


def _apply_metric_box_uv(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    default_scale: float = 0.70,
) -> None:
    """Apply clean metric box-projected `UVMap` to all faces lacking explicit custom UVs."""
    uv_layer, tag_layer = _ensure_uv_layers(bm)
    bm.normal_update()
    scales = [
        _PBR_UV_SCALE.get(m.name if m is not None else "", default_scale)
        for m in materials
    ]
    for f in bm.faces:
        if f[tag_layer] == 1:
            continue
        sc = scales[f.material_index] if 0 <= f.material_index < len(scales) else default_scale
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for lp in f.loops:
            co = lp.vert.co
            if nz >= nx and nz >= ny:
                u, v = co.x * sc, co.y * sc
            elif nx >= ny:
                u, v = co.y * sc, co.z * sc
            else:
                u, v = co.x * sc, co.z * sc
            lp[uv_layer].uv = (u, v)


def _finalize_mesh(
    name: str,
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    parent_empty: bpy.types.Object,
    *,
    location: tuple[float, float, float] = (0.0, 0.0, 0.0),
    apply_box_uv: bool = True,
) -> bpy.types.Object:
    """Recalculate outward normals, finalize `UVMap`, strip temp layers, and parent cleanly."""
    if len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    if apply_box_uv:
        _apply_metric_box_uv(bm, materials)

    # Remove helper int tag layer before writing mesh so exported GLB stays pristine
    tag_layer = bm.faces.layers.int.get("explicit_uv")
    if tag_layer is not None:
        bm.faces.layers.int.remove(tag_layer)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = location
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    col = bpy.context.scene.collection
    if obj.name not in col.objects:
        col.objects.link(obj)
    obj.parent = parent_empty
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# Sculpt Builders (4 Cohesive Components)
# ---------------------------------------------------------------------------


def _build_take_hogaki_fences(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build 4 curved Arashiyama `Take-hōgaki` low bundled-bamboo footpath edging runs."""
    bm = bmesh.new()
    # 0 = Mat_JP_Bamboo_Stalk, 1 = Mat_JP_Cedar_Dark_Tex
    materials = [m["bamboo"], m["cedar_dark"]]

    lashing_set = set(_LASHING_JOINTS)
    for run_idx, (_run_name, pts_xz) in enumerate(_TAKE_HOGAKI_RUNS):
        # Upper bundled bamboo bolster (5-sided smooth tube at Y = 0.40m)
        upper_pts = [t2b_vec(px, 0.40, pz) for px, pz in pts_xz]
        _add_curved_bamboo_tube(
            bm,
            upper_pts,
            radius=0.052,
            sides=5,
            mat_idx=0,
            u_start=0.04 + (run_idx % 3) * 0.12,
            u_span=0.38,
            v_scale=0.70,
            smooth=True,
        )

        # Lower bundled bamboo tie rail (4-sided smooth tube at Y = 0.17m)
        lower_pts = [t2b_vec(px, 0.17, pz) for px, pz in pts_xz]
        _add_curved_bamboo_tube(
            bm,
            lower_pts,
            radius=0.025,
            sides=4,
            mat_idx=0,
            u_start=0.46 + (run_idx % 2) * 0.14,
            u_span=0.22,
            v_scale=0.70,
            smooth=True,
        )

        # Charred dark-cedar support stakes + portal shuro-nawa rope lashing collars
        is_west = pts_xz[0][0] < -11.6
        outward_sign = -1.0 if is_west else 1.0  # Grove side of the bamboo rails
        for st_idx, (px, pz) in enumerate(pts_xz):
            if st_idx == 0:
                tx = pts_xz[1][0] - pts_xz[0][0]
                tz = pts_xz[1][1] - pts_xz[0][1]
            elif st_idx == len(pts_xz) - 1:
                tx = pts_xz[-1][0] - pts_xz[-2][0]
                tz = pts_xz[-1][1] - pts_xz[-2][1]
            else:
                tx = pts_xz[st_idx + 1][0] - pts_xz[st_idx - 1][0]
                tz = pts_xz[st_idx + 1][1] - pts_xz[st_idx - 1][1]
            yaw_bl = math.atan2(-tz, tx)

            # Seat dark-cedar stake 2cm into moss (Y = -0.02 .. +0.49m) on outer grove side
            stake_x = px + outward_sign * 0.052
            _add_oriented_box(
                bm,
                (0.056, 0.056, 0.51),
                t2b_vec(stake_x, 0.235, pz),
                rot_euler=(0.0, 0.0, yaw_bl),
                mat_idx=1,
                smooth=False,
            )

            # Hero dark palm-rope lashing wrap (`shuro-nawa`) binding bolster to portal stakes
            if (run_idx, st_idx) in lashing_set:
                collar_x = px + outward_sign * 0.024
                _add_oriented_box(
                    bm,
                    (0.068, 0.142, 0.118),
                    t2b_vec(collar_x, 0.40, pz),
                    rot_euler=(0.0, 0.0, yaw_bl),
                    mat_idx=1,
                    smooth=False,
                )

    return _finalize_mesh("Detail_19_Take_Hogaki_Fences", bm, materials, parent)


def _build_meditation_bench(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build weathered mossy cedar grove meditation bench + granite entry footstone."""
    bm = bmesh.new()
    # 0 = Mat_JP_Cedar_Timber, 1 = Mat_JP_Cedar_Dark_Tex, 2 = Mat_JP_Granite_Dark, 3 = Mat_JP_Moss_Ground
    materials = [m["cedar_timber"], m["cedar_dark"], m["granite_dark"], m["moss"]]

    bx, by, bz = _BENCH_CENTER_THREE
    origin_bl = t2b_vec(bx, by, bz)
    yaw_rad = math.radians(_BENCH_YAW_DEG)
    rot_m = Matrix.Rotation(yaw_rad, 3, "Z")

    def _local_to_world(lx: float, ly: float, lz: float) -> Vector:
        # Local Blender frame: +X faces east toward trail, ±Y runs along bench length (1.24m), +Z is up
        return origin_bl + (rot_m @ Vector((lx, ly, lz)))

    # 1. Twin weathered thick cedar seat planks (1.24m L x 0.21m D each, crisp 1.4cm central slot, top Z=0.44m)
    for px_off in (-0.112, 0.112):
        _add_oriented_box(
            bm,
            (0.208, 1.24, 0.056),
            _local_to_world(px_off, 0.0, 0.412),
            rot_euler=(0.0, 0.0, yaw_rad),
            mat_idx=0,
            smooth=False,
        )

    # 2. Twin heavy dark-cedar mortised slab legs + lower longitudinal stretcher beam (`nuki`)
    for sy in (-0.43, 0.43):
        # Dark-granite footing stone pad (`kutsu-ishi`, grounded 1.5cm into moss -> top Z=0.055m)
        _add_oriented_box(
            bm,
            (0.42, 0.18, 0.070),
            _local_to_world(0.0, sy, 0.020),
            rot_euler=(0.0, 0.0, yaw_rad),
            mat_idx=2,
            smooth=False,
        )
        # Solid mortised dark-cedar leg slab (Z = 0.050 .. 0.388m)
        _add_oriented_box(
            bm,
            (0.35, 0.072, 0.340),
            _local_to_world(0.0, sy, 0.220),
            rot_euler=(0.0, 0.0, yaw_rad),
            mat_idx=1,
            smooth=False,
        )

    # Lower mortised stretcher rail with protruding Kyoto joinery tenons (1.06m span, Z=0.16..0.225m)
    _add_oriented_box(
        bm,
        (0.062, 1.06, 0.066),
        _local_to_world(0.0, 0.0, 0.192),
        rot_euler=(0.0, 0.0, yaw_rad),
        mat_idx=1,
        smooth=False,
    )

    # 3. Hand-cleft dark-granite entry footstone (`fumi-ishi`) in front of the bench (5-sided slab, 16 tris)
    fx, fy, fz = _FOOTSTONE_CENTER_THREE
    f_org = t2b_vec(fx, fy, fz)
    f_rot = Matrix.Rotation(yaw_rad - 0.08, 3, "Z")
    n_f = 5
    f_bot: list[bmesh.types.BMVert] = []
    f_top: list[bmesh.types.BMVert] = []
    for k in range(n_f):
        ang = math.tau * k / n_f + 0.30
        rj = 0.88 + 0.18 * _hash_float(1930 + k * 11)
        px_l = math.cos(ang) * 0.20 * rj
        py_l = math.sin(ang) * 0.34 * rj
        f_bot.append(bm.verts.new(f_org + (f_rot @ Vector((px_l, py_l, -0.015)))))
        f_top.append(bm.verts.new(f_org + (f_rot @ Vector((px_l * 0.92, py_l * 0.92, 0.042)))))
    for k in range(n_f):
        kn = (k + 1) % n_f
        fs = bm.faces.new((f_bot[k], f_bot[kn], f_top[kn], f_top[k]))
        fs.material_index = 2
        fs.smooth = False
    ft = bm.faces.new(tuple(f_top))
    ft.material_index = 2
    ft.smooth = False
    fb = bm.faces.new(tuple(reversed(f_bot)))
    fb.material_index = 2
    fb.smooth = False

    # 4. 2 soft velvet moss cushions creeping over the weathered north plank end & south granite footpad
    moss_spots = (
        # (local_pos, rx, ry, h_top, h_bot)
        (_local_to_world(-0.08, 0.48, 0.436), 0.11, 0.13, 0.022, -0.004),  # North plank corner moss
        (_local_to_world(0.11, -0.45, 0.048), 0.12, 0.11, 0.026, -0.012), # South granite pad moss
    )
    for m_idx, (m_org, mrx, mry, mh_t, mh_b) in enumerate(moss_spots):
        m_rim: list[bmesh.types.BMVert] = []
        for k in range(4):
            ang = math.tau * k / 4.0 + m_idx * 0.5 + 0.35
            rj = 0.86 + 0.24 * _hash_float(1960 + m_idx * 23 + k * 7)
            lp = rot_m @ Vector((math.cos(ang) * mrx * rj, math.sin(ang) * mry * rj, 0.0))
            m_rim.append(bm.verts.new(m_org + lp))
        vm_top = bm.verts.new(m_org + Vector((0.0, 0.0, mh_t)))
        vm_bot = bm.verts.new(m_org + Vector((0.0, 0.0, mh_b)))
        for k in range(4):
            kn = (k + 1) % 4
            f_up = bm.faces.new((m_rim[k], m_rim[kn], vm_top))
            f_up.material_index = 3
            f_up.smooth = True
            f_dn = bm.faces.new((m_rim[kn], m_rim[k], vm_bot))
            f_dn.material_index = 3
            f_dn.smooth = False

    return _finalize_mesh("Detail_19_Meditation_Bench", bm, materials, parent)


def _add_pitched_bamboo_hood(
    bm: bmesh.types.BMesh,
    center_bl: Vector,
    yaw_rad: float,
    *,
    mat_idx: int,
) -> None:
    """Sculpt a closed watertight curved pitched split-bamboo lantern rain hood (20 tris)."""
    uv_layer, tag_layer = _ensure_uv_layers(bm)
    rot_m = Matrix.Rotation(yaw_rad, 3, "Z")

    # 6-point cross-section in local (Y_width, Z_height) extruded along local X (front-to-back depth 0.31m)
    # Local +X faces the trail, local ±Y is gable span (0.39m wide), Z runs 0.485..0.642m
    prof_yz: tuple[tuple[float, float], ...] = (
        (-0.195, 0.485),  # Left outer eave bottom
        (-0.195, 0.512),  # Left outer eave fascia top
        (0.000, 0.642),   # Pitched bamboo ridge crest
        (0.195, 0.512),   # Right outer eave fascia top
        (0.195, 0.485),   # Right outer eave bottom
        (0.000, 0.594),   # Recessed underside ridge soffit
    )
    half_depth = 0.155
    ring_back = [
        bm.verts.new(center_bl + (rot_m @ Vector((-half_depth, py, pz))))
        for py, pz in prof_yz
    ]
    ring_front = [
        bm.verts.new(center_bl + (rot_m @ Vector((half_depth, py, pz))))
        for py, pz in prof_yz
    ]

    n_p = len(prof_yz)
    for k in range(n_p):
        kn = (k + 1) % n_p
        f = bm.faces.new((ring_back[k], ring_back[kn], ring_front[kn], ring_front[k]))
        f.material_index = mat_idx
        f.smooth = False
        f[tag_layer] = 1
        # Map bamboo canes cleanly along the sloped roof eaves!
        v_len = math.hypot(prof_yz[kn][0] - prof_yz[k][0], prof_yz[kn][1] - prof_yz[k][1]) * 0.70
        u_span = (2.0 * half_depth) * 0.70
        for lp, uv_pt in zip(f.loops, ((0.06, 0.0), (0.06, v_len), (0.06 + u_span, v_len), (0.06 + u_span, 0.0))):
            lp[uv_layer].uv = uv_pt

    # End gable caps (6-gon -> 4 tris each)
    for cap_verts in (list(reversed(ring_back)), list(ring_front)):
        fc = bm.faces.new(cap_verts)
        fc.material_index = mat_idx
        fc.smooth = False
        fc[tag_layer] = 1
        for lp in fc.loops:
            # Project gable end cleanly onto bamboo stalk UVs
            rel = rot_m.inverted() @ (lp.vert.co - center_bl)
            lp[uv_layer].uv = (0.10 + rel.y * 0.70, rel.z * 0.70)


def _build_ashimoto_lanterns(
    static_parent: bpy.types.Object,
    emissive_parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> list[bpy.types.Object]:
    """Build 2 low bamboo-hooded ground path lanterns (`ashimoto-tōrō`) + glowing cores."""
    bm_static = bmesh.new()
    # 0 = Mat_JP_Bamboo_Stalk, 1 = Mat_JP_Cedar_Dark_Tex, 2 = Mat_JP_Granite_Dark
    static_mats = [m["bamboo"], m["cedar_dark"], m["granite_dark"]]
    emissive_objs: list[bpy.types.Object] = []

    u0, v0, u1, v1 = _WASHI_WARM_UV_RECT
    du = u1 - u0

    for suffix, pos_three, yaw_deg in _GROVE_LANTERN_SPECS:
        lx, ly, lz = pos_three
        org_bl = t2b_vec(lx, ly, lz)
        yaw_rad = math.radians(yaw_deg)
        rot_m = Matrix.Rotation(yaw_rad, 3, "Z")

        # 1. Grounded dark-granite plinth base (0.24m x 0.26m, Z = -0.015 .. +0.060m)
        _add_oriented_box(
            bm_static,
            (0.24, 0.26, 0.075),
            org_bl + Vector((0.0, 0.0, 0.0225)),
            rot_euler=(0.0, 0.0, yaw_rad),
            mat_idx=2,
            smooth=False,
        )

        # 2. Twin charred-cedar upright lantern mullions + bottom sill shelf cradling the glowing core
        for side_y in (-0.095, 0.095):
            post_c = org_bl + (rot_m @ Vector((0.0, side_y, 0.285)))
            _add_oriented_box(
                bm_static,
                (0.036, 0.036, 0.470),
                post_c,
                rot_euler=(0.0, 0.0, yaw_rad),
                mat_idx=1,
                smooth=False,
            )
        # Cedar sill crossbar right beneath the glowing washi core (`Z = 0.195 .. 0.225m`)
        _add_oriented_box(
            bm_static,
            (0.095, 0.220, 0.030),
            org_bl + (rot_m @ Vector((0.0, 0.0, 0.210))),
            rot_euler=(0.0, 0.0, yaw_rad),
            mat_idx=1,
            smooth=False,
        )

        # 3. Curved pitched split-bamboo gable rain hood (Z = 0.485 .. 0.642m)
        _add_pitched_bamboo_hood(bm_static, org_bl, yaw_rad, mat_idx=0)

        # 4. Glowing hexagonal warm kozo-washi core in `Japan_Emissive` (`Mat_JP_Detail_Emissive`)
        bm_em = bmesh.new()
        uv_em, tag_em = _ensure_uv_layers(bm_em)
        sides = 6
        rad_core = 0.066
        z_bot_local = -0.120
        z_top_local = 0.120

        r_bot = [
            bm_em.verts.new(Vector((
                math.cos(yaw_rad + math.tau * s / sides) * rad_core,
                math.sin(yaw_rad + math.tau * s / sides) * rad_core,
                z_bot_local,
            )))
            for s in range(sides)
        ]
        r_top = [
            bm_em.verts.new(Vector((
                math.cos(yaw_rad + math.tau * s / sides) * rad_core,
                math.sin(yaw_rad + math.tau * s / sides) * rad_core,
                z_top_local,
            )))
            for s in range(sides)
        ]
        for s in range(sides):
            sn = (s + 1) % sides
            ua = u0 + (s / sides) * du
            ub = u0 + ((s + 1) / sides) * du
            f = bm_em.faces.new((r_bot[s], r_bot[sn], r_top[sn], r_top[s]))
            f.material_index = 0
            f.smooth = True
            f[tag_em] = 1
            for lp, uv_pt in zip(f.loops, ((ua, v0), (ub, v0), (ub, v1), (ua, v1))):
                lp[uv_em].uv = uv_pt

        cap_uv = (u0 + 0.08 * du, 0.5 * (v0 + v1))
        for cap_verts in (list(reversed(r_bot)), list(r_top)):
            fc = bm_em.faces.new(cap_verts)
            fc.material_index = 0
            fc.smooth = False
            fc[tag_em] = 1
            for lp in fc.loops:
                lp[uv_em].uv = cap_uv

        em_obj = _finalize_mesh(
            f"Emissive_Detail_19_Grove_Lamp_{suffix}",
            bm_em,
            [m["emissive"]],
            emissive_parent,
            location=t2b(lx, ly + 0.342, lz),
            apply_box_uv=False,
        )
        emissive_objs.append(em_obj)

    static_obj = _finalize_mesh("Detail_19_Ashimoto_Lanterns", bm_static, static_mats, static_parent)
    return [static_obj, *emissive_objs]


def _build_grove_floor_props(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build 3 sculpted mossy forest boulders and 3 fallen segmented Moso bamboo culms."""
    bm = bmesh.new()
    # 0 = Mat_JP_Granite_Dark, 1 = Mat_JP_Moss_Ground, 2 = Mat_JP_Bamboo_Stalk
    materials = [m["granite_dark"], m["moss"], m["bamboo"]]

    for center_t, rx, ry_h, rz, yaw_deg, seed in _BOULDER_SPECS:
        _add_stratified_mossy_boulder(
            bm,
            center_t,
            rx,
            ry_h,
            rz,
            yaw_deg,
            seed,
            rock_mat_idx=0,
            moss_mat_idx=1,
        )

    for center_t, length, r_base, r_tip, yaw_deg, pitch_deg, col_i in _FALLEN_CULM_SPECS:
        _add_fallen_bamboo_culm(
            bm,
            center_t,
            length,
            r_base,
            r_tip,
            yaw_deg,
            pitch_deg,
            col_i,
            mat_idx=2,
        )

    return _finalize_mesh("Detail_19_Grove_Floor_Props", bm, materials, parent)


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> list:
    """Build Detail Pack 19 (West Arashiyama Bamboo Grove Life).

    Parents `Detail_19_*` static meshes under `groups["Japan_Static"]` and
    `Emissive_Detail_19_Grove_Lamp_*` glowing cores under `groups["Japan_Emissive"]`.
    """
    del layout  # Coordinates anchored directly to canonical build_japan_terrain.py grove layout
    static_grp = _resolve_group(groups, "Japan_Static")
    emissive_grp = _resolve_group(groups, "Japan_Emissive")
    m = _resolve_materials(mats)

    created: list[bpy.types.Object] = []
    created.append(_build_take_hogaki_fences(static_grp, m))
    created.append(_build_meditation_bench(static_grp, m))
    created.extend(_build_ashimoto_lanterns(static_grp, emissive_grp, m))
    created.append(_build_grove_floor_props(static_grp, m))
    return created


# ---------------------------------------------------------------------------
# Standalone Smoke Verification (`blender --background --factory-startup`)
# ---------------------------------------------------------------------------


def _mesh_tri_count(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _dist_point_to_segment_3d(
    p: tuple[float, float, float],
    a: tuple[float, float, float],
    b: tuple[float, float, float],
) -> float:
    vx, vy, vz = b[0] - a[0], b[1] - a[1], b[2] - a[2]
    l2 = vx * vx + vy * vy + vz * vz
    t = max(0.0, min(1.0, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy + (p[2] - a[2]) * vz) / max(l2, 1e-9)))
    return math.sqrt(
        (p[0] - (a[0] + t * vx)) ** 2
        + (p[1] - (a[1] + t * vy)) ** 2
        + (p[2] - (a[2] + t * vz)) ** 2
    )


def _run_standalone_verification() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    groups: dict[str, bpy.types.Object] = {}
    for gname in ("Japan_Static", "Japan_Emissive"):
        emp = bpy.data.objects.new(gname, None)
        emp.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    objs = build_detail({}, groups, None)
    bpy.context.view_layer.update()

    assert len(objs) == 6, f"Expected 6 objects (4 static + 2 emissive), got {len(objs)}"

    total_tris = 0
    bl_min = [1e9, 1e9, 1e9]
    bl_max = [-1e9, -1e9, -1e9]
    th_min = [1e9, 1e9, 1e9]
    th_max = [-1e9, -1e9, -1e9]
    min_sightline_dist = 1e9
    sight_a = (-7.55, 2.85, -6.95)
    sight_b = (-12.6, 0.50, -10.8)

    for obj in objs:
        assert obj.type == "MESH" and obj.data is not None
        if obj.name.startswith("Emissive_Detail_19_"):
            assert obj.parent == groups["Japan_Emissive"], f"{obj.name} wrong parent"
            assert obj.data.materials[0].name == "Mat_JP_Detail_Emissive"
        else:
            assert obj.name.startswith("Detail_19_"), f"Unexpected name {obj.name}"
            assert obj.parent == groups["Japan_Static"], f"{obj.name} wrong parent"

        tris = _mesh_tri_count(obj)
        total_tris += tris

        # Check UVMap & ZERO COLOR_0
        uv_layer = obj.data.uv_layers.get("UVMap")
        assert uv_layer is not None, f"{obj.name} missing UVMap"
        assert len(obj.data.color_attributes) == 0, f"{obj.name} must not have COLOR_0"
        for uv_item in uv_layer.data:
            assert math.isfinite(uv_item.uv.x) and math.isfinite(uv_item.uv.y), f"{obj.name} non-finite UV"

        # Verify watertight manifold & positive signed volume (100% outward normals)
        bm_chk = bmesh.new()
        bm_chk.from_mesh(obj.data)
        non_manifold = sum(1 for e in bm_chk.edges if not e.is_manifold)
        vol = bm_chk.calc_volume(signed=True)
        bm_chk.free()
        assert non_manifold == 0, f"{obj.name} has {non_manifold} non-manifold edges"
        assert vol > 0.0, f"{obj.name} has inverted normals (signed volume={vol:.6f})"

        # Verify world bounds, Cabin Cutout, Bamboo Grove scope, grounding & sightline
        mw = obj.matrix_world
        obj_z_min = 1e9
        for v in obj.data.vertices:
            wp = mw @ v.co
            tx, ty, tz = b2t(wp)
            obj_z_min = min(obj_z_min, wp.z)
            for i, val in enumerate((wp.x, wp.y, wp.z)):
                bl_min[i] = min(bl_min[i], val)
                bl_max[i] = max(bl_max[i], val)
            for i, val in enumerate((tx, ty, tz)):
                th_min[i] = min(th_min[i], val)
                th_max[i] = max(th_max[i], val)
            assert tx <= -8.4, f"{obj.name} violated X <= -8.4 cutout margin: X={tx:.3f}"
            assert -16.5 <= tx <= -8.6, f"{obj.name} outside grove X[-16.5..-8.6]: X={tx:.3f}"
            assert -7.0 <= tz <= 7.5, f"{obj.name} outside grove Z[-7.0..7.5]: Z={tz:.3f}"
            min_sightline_dist = min(min_sightline_dist, _dist_point_to_segment_3d((tx, ty, tz), sight_a, sight_b))

        if not obj.name.startswith("Emissive_"):
            assert -0.05 <= obj_z_min <= 0.02, f"{obj.name} not grounded near Z=0 (min_z={obj_z_min:.4f})"

        print(f"  - {obj.name:34s}: {tris:4d} tris | vol={vol:.4f} | parent={obj.parent.name}")

    # Verify lean Principled BSDF fallback materials
    for mat in bpy.data.materials:
        if mat.node_tree is None:
            continue
        for node in mat.node_tree.nodes:
            if node.type == "BSDF_PRINCIPLED":
                assert node.inputs["Coat Weight"].default_value == 0.0, f"{mat.name} Coat != 0"
                assert node.inputs["Sheen Weight"].default_value == 0.0, f"{mat.name} Sheen != 0"
                assert abs(node.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5, f"{mat.name} Specular != 0.5"

    assert 500 <= total_tris <= 850, f"Total tris {total_tris} outside required [500..850]"
    assert min_sightline_dist >= 2.0, f"Sightline clearance too small: {min_sightline_dist:.2f}m"

    print(
        f"[detail_19_bamboo_life] VERIFIED OK | total_tris={total_tris} | "
        f"sightline_clearance={min_sightline_dist:.2f}m"
    )
    print(
        f"  Three.js BBox: X[{th_min[0]:.2f}..{th_max[0]:.2f}], "
        f"Y[{th_min[1]:.2f}..{th_max[1]:.2f}], Z[{th_min[2]:.2f}..{th_max[2]:.2f}]"
    )
    print(
        f"  Blender  BBox: X[{bl_min[0]:.2f}..{bl_max[0]:.2f}], "
        f"Y[{bl_min[1]:.2f}..{bl_max[1]:.2f}], Z[{bl_min[2]:.2f}..{bl_max[2]:.2f}]"
    )


if __name__ == "__main__":
    _run_standalone_verification()
