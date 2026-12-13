#!/usr/bin/env python3
"""Wave 2 Detail Builder 16: Perimeter Cedar Sleeper Footbridges & Granite Culvert Arch Headwalls.

Sculpts 8 grounded Kyoto sanctuary drainage & perimeter micro-craft assemblies
around all four outer garden margins and stone terrace/path drainage lines,
strictly inside `X[-17.10..17.10], Z[-16.10..16.10]`, strictly outside the central
Nordic Cabin cutout `X[-8.15..8.15] x Z[-7.65..7.65]`, and clear of all existing
lanterns, boulders, trunks, landmarks, `detail_06_plinth_rim.py`, and Wave 2 peers:

1. `W2_16_Cedar_Footbridges` (312 tris — 4 units x 78 tris):
   Four 3-plank bevelled cedar sleeper footbridges resting on low battered granite
   abutments over shallow recessed dark-basalt pebble drainage swales (`Y = 0.0..0.06m`)
   with a sculpted river cobble at each swale mouth:
     - NW Outer Rim Swale:        Three.js `(-7.45, 0.0, -15.30)` (weathered dark cedar)
     - SW Outer Rim Swale:        Three.js `(-12.15, 0.0, +15.15)` (weathered dark cedar)
     - South Front Rim Swale:     Three.js `(+2.55, 0.0, +15.20)` (warm cedar timber)
     - SE Garden Meadow Swale:    Three.js `(+10.75, 0.0, +12.65)` (warm cedar timber)

2. `W2_16_Stone_Culverts` (328 tris — 3 rim units x 84 tris + 1 terrace unit x 76 tris):
   Four carved granite culvert arch headwalls with recessed dark-basalt sluice
   chambers, sloped spill aprons, and 3 vertical forged dark-iron trash-rack bars:
     - North Kenninji Rim Arch:   Three.js `(-0.25, 0.0, -15.62)` (facing +Z, w/ moss berm)
     - Inari Terrace South Arch:  Three.js `(+7.60, 0.0, -8.04)`  (flush into terrace wall)
     - East Kenninji Rim Arch:    Three.js `(+16.62, 0.0, +8.15)` (facing -X, w/ moss berm)
     - West Outer Rim Arch:       Three.js `(-16.55, 0.0, +9.45)` (facing +X, w/ moss berm)

Coordinate convention:
    Three.js `(x, y, z)` [+X right, +Y up, +Z front] -> Blender `(x, -z, y)` [+Z up].

Public interface:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict
"""

from __future__ import annotations

import math
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Matrix, Vector

# ---------------------------------------------------------------------------
# Placement, Bounds & Material Constants (Canonical Three.js Coordinates)
# ---------------------------------------------------------------------------

CUTOUT_X_MIN, CUTOUT_X_MAX = -8.15, 8.15
CUTOUT_Z_MIN, CUTOUT_Z_MAX = -7.65, 7.65
ESTATE_X_MIN, ESTATE_X_MAX = -17.10, 17.10
ESTATE_Z_MIN, ESTATE_Z_MAX = -16.10, 16.10
CONTRACT_X_MIN, CONTRACT_X_MAX = -17.40, 17.40
CONTRACT_Z_MIN, CONTRACT_Z_MAX = -16.40, 16.40

TRIANGLE_BUDGET_MIN = 350
TRIANGLE_BUDGET_MAX = 650

# 4 Cedar sleeper footbridges over recessed pebble drainage swales:
# (label, (x_three, y_three, z_three), yaw_rad, plank_mat_name, plank_uv_shift)
FOOTBRIDGE_SPECS: tuple[tuple[str, tuple[float, float, float], float, str, int], ...] = (
    ("NW_Rim_Bridge", (-7.45, 0.0, -15.30), math.radians(6.0), "Mat_JP_Cedar_Dark_Tex", 0),
    ("SW_Rim_Bridge", (-12.15, 0.0, 15.15), math.radians(10.0), "Mat_JP_Cedar_Dark_Tex", 2),
    ("South_Rim_Bridge", (2.55, 0.0, 15.20), math.radians(-8.0), "Mat_JP_Cedar_Timber", 1),
    ("SE_Meadow_Bridge", (10.75, 0.0, 12.65), math.radians(25.0), "Mat_JP_Cedar_Timber", 3),
)

# 4 Granite arch culvert headwalls:
# (label, (x_three, y_three, z_three), yaw_rad_toward_front, has_moss_berm)
# yaw_rad = 0 faces +Z (South); -pi/2 faces -X (West); +pi/2 faces +X (East).
CULVERT_SPECS: tuple[tuple[str, tuple[float, float, float], float, bool], ...] = (
    ("North_Rim_Culvert", (-0.25, 0.0, -15.62), 0.0, True),
    ("Inari_Terrace_Culvert", (7.60, 0.0, -8.14), 0.0, False),
    ("East_Rim_Culvert", (16.62, 0.0, 8.15), -0.5 * math.pi, True),
    ("West_Rim_Culvert", (-16.55, 0.0, 9.45), 0.5 * math.pi, True),
)

# Metric UV0 tiling density matching build_japan_landmarks.py & details/__init__.py
_MAT_UV_SCALE: dict[str, float] = {
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Kawara_Roof": 0.90,
}

# Lean Principled BSDF fallback specs (Coat=0, Sheen=0, Specular IOR Level=0.5, no COLOR_0)
_FALLBACK_MATERIAL_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Granite_Stone": ("#6e736e", 0.78, 0.02),
    "Mat_JP_Granite_Dark": ("#3c4147", 0.78, 0.02),
    "Mat_JP_Cedar_Timber": ("#b88a58", 0.66, 0.0),
    "Mat_JP_Cedar_Dark_Tex": ("#524236", 0.66, 0.0),
    "Mat_JP_Moss_Ground": ("#456634", 0.90, 0.0),
    "Mat_JP_Kawara_Roof": ("#262a33", 0.36, 0.14),
}

# Distinct inner plank bands in Japan_Cedar_Albedo.png (seams sit near 0.13, 0.33, 0.53, 0.73, 0.93)
_CEDAR_PLANK_U_BANDS: tuple[tuple[float, float], ...] = (
    (0.165, 0.295),
    (0.365, 0.495),
    (0.565, 0.695),
    (0.765, 0.895),
)


# ---------------------------------------------------------------------------
# Coordinate, Ground Height & Material Utilities
# ---------------------------------------------------------------------------


def _t2b(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def _b2t(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to canonical Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _organic_noise_3d(x: float, y: float, z: float, seed: float = 0.0) -> float:
    v1 = math.sin(x * 2.9 + seed * 1.3) * math.cos(y * 3.1 - seed * 0.9) * math.sin(z * 2.7 + 0.6)
    v2 = math.sin((x + y) * 4.7 - z * 3.5 + seed * 2.1) * 0.58
    v3 = math.cos((y - z) * 6.3 + x * 4.1 - seed * 1.7) * 0.36
    return (v1 + v2 + v3) / 1.94


def _eval_moss_ground_y(x: float, z: float) -> float:
    """Reproduce exact `Japan_Moss_Ground` elevation from `build_japan_terrain.py`."""
    near_cutout = abs(x) < 8.8 and abs(z) < 8.3
    near_landmark = (
        (abs(x + 4.2) < 3.4 and abs(z - 12.2) < 2.6)
        or (abs(x - 3.4) < 2.2 and abs(z - 10.6) < 2.2)
        or (abs(x + 11.8) < 2.4 and abs(z - 10.2) < 2.4)
        or (8.4 <= x <= 16.0 and -5.6 <= z <= 9.0)
        or (6.4 <= x <= 16.8 and -16.2 <= z <= -6.4)
        or (-15.8 <= x <= -9.4 and -13.6 <= z <= -8.0)
    )
    if near_cutout or near_landmark or abs(x) > 17.2 or abs(z) > 16.2:
        return 0.0
    n1 = _organic_noise_3d(x * 0.22, z * 0.22, 0.4, seed=11.3)
    n2 = _organic_noise_3d(x * 0.55, z * 0.55, 1.1, seed=27.9)
    return max(-0.004, min(0.016, 0.012 * (0.5 + 0.5 * n1) + 0.005 * n2))


def _footprint_max_ground_y(cx: float, cz: float, half_span: float) -> float:
    """Sample max moss ground elevation across a local footprint to prevent Z-fighting."""
    offsets = (-half_span, 0.0, half_span)
    return max(_eval_moss_ground_y(cx + dx, cz + dz) for dx in offsets for dz in offsets)


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str) -> tuple[float, float, float, float]:
    h = hex_color.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        1.0,
    )


def _get_or_create_material(
    name: str,
    mats: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse canonical `Mat_JP_*` material or build a lean Principled BSDF fallback."""
    if isinstance(mats, dict) and mats.get(name) is not None:
        return mats[name]
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic = _FALLBACK_MATERIAL_SPECS[name]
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

    rgba = _hex_to_linear_rgba(hex_col)
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = float(metallic)
    for sock_name, val in (
        ("Coat Weight", 0.0),
        ("Sheen Weight", 0.0),
        ("Specular IOR Level", 0.5),
        ("IOR", 1.5),
    ):
        sock = bsdf.inputs.get(sock_name)
        if sock is not None:
            sock.default_value = float(val)

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


def _ensure_japan_static(groups: dict[str, bpy.types.Object] | None) -> bpy.types.Object:
    parent = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if parent is None:
        parent = bpy.data.objects.get("Japan_Static")
    if parent is None:
        parent = bpy.data.objects.new("Japan_Static", None)
        parent.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(parent)
    if isinstance(groups, dict):
        groups["Japan_Static"] = parent
    return parent


# ---------------------------------------------------------------------------
# Local Frame & Watertight BMesh Primitive Builders
# ---------------------------------------------------------------------------


def _local_frame(center_t: tuple[float, float, float], yaw_rad: float) -> tuple[Vector, Vector, Vector, Vector]:
    """Return `(origin_bl, u_dir, v_dir, w_dir)` in Blender right-handed space.

    For `yaw_rad == 0`:
      `u_dir = +X_bl` (+X Three.js)
      `v_dir = -Y_bl` (+Z Three.js / South front)
      `w_dir = +Z_bl` (+Y Three.js / Up)
    Check: `u_dir x v_dir = (+X) x (-Y) = -Z`? Wait: keep `u_dir` right-handed with
    `v_dir` so `u_dir x v_dir == +Z_bl`:
    In Three.js (+X right, +Z front): rotating by yaw around +Y_three rotates +Z toward +X.
    Let `v_dir` point along front (`yaw = 0` -> `(0, -1, 0)` in Blender = `+Z` Three.js).
    Then `u_dir = v_dir x w_dir`? Wait: `(0, -1, 0) x (0, 0, 1) = (-1, 0, 0)`, so
    `u_dir = w_dir x v_dir = (0, 0, 1) x (0, -1, 0) = (+1, 0, 0)`!
    Verify: `u_dir x v_dir = (+1, 0, 0) x (0, -1, 0) = (0, 0, -1)`!
    Wait: instead choose `u_dir` = right `(1,0,0)` and `v_dir` = back `(0,1,0)`? No,
    keep `front = v_dir`, and define `u_dir = w_dir.cross(v_dir)` so `(u_dir, front, w_dir)`
    is orthogonal and `v_dir.cross(u_dir) == w_dir`!
    """
    origin_bl = _t2b(*center_t)
    # Three.js yaw around +Y: front vector in Three.js is (sin(yaw), 0, cos(yaw)),
    # which maps to Blender (sin(yaw), -cos(yaw), 0).
    v_front = Vector((math.sin(yaw_rad), -math.cos(yaw_rad), 0.0)).normalized()
    w_up = Vector((0.0, 0.0, 1.0))
    u_right = w_up.cross(v_front).normalized()
    return origin_bl, u_right, v_front, w_up


def _pt_local(
    origin_bl: Vector,
    u_dir: Vector,
    v_dir: Vector,
    w_dir: Vector,
    du: float,
    dv: float,
    dz: float,
) -> Vector:
    return origin_bl + u_dir * du + v_dir * dv + w_dir * dz


def _add_chamfered_frustum_local(
    bm: bmesh.types.BMesh,
    origin_bl: Vector,
    u_dir: Vector,
    v_dir: Vector,
    w_dir: Vector,
    center_u: float,
    center_v: float,
    bot_hu: float,
    bot_hv: float,
    top_hu: float,
    top_hv: float,
    z0: float,
    z1: float,
    *,
    mat_idx: int,
    uv_layer: Any,
    tag_layer: Any,
    cedar_u_band: tuple[float, float] | None = None,
    uv_seed: float = 0.0,
) -> list[bmesh.types.BMFace]:
    """Append a watertight 12-tri tapered/bevelled frustum box with outward winding."""
    # Note: u_dir x v_dir == -w_dir, so (v_dir x u_dir) == +w_dir!
    # Therefore in (du, dv) order: (-,-)->(-,+)->(+,+)->(+,-) is CCW looking down from +w_dir!
    def mv(du: float, dv: float, dz: float) -> bmesh.types.BMVert:
        return bm.verts.new(_pt_local(origin_bl, u_dir, v_dir, w_dir, center_u + du, center_v + dv, dz))

    b0 = mv(-bot_hu, -bot_hv, z0)
    b1 = mv(-bot_hu, +bot_hv, z0)
    b2 = mv(+bot_hu, +bot_hv, z0)
    b3 = mv(+bot_hu, -bot_hv, z0)

    t0 = mv(-top_hu, -top_hv, z1)
    t1 = mv(-top_hu, +top_hv, z1)
    t2 = mv(+top_hu, +top_hv, z1)
    t3 = mv(+top_hu, -top_hv, z1)

    quads = (
        (b0, b3, b2, b1),  # bottom (-Z)
        (t0, t1, t2, t3),  # top (+Z)
        (b0, b1, t1, t0),  # left (-u)
        (b1, b2, t2, t1),  # front (+v)
        (b2, b3, t3, t2),  # right (+u)
        (b3, b0, t0, t3),  # back (-v)
    )
    faces: list[bmesh.types.BMFace] = []
    for q in quads:
        f = bm.faces.new(q)
        f.material_index = mat_idx
        faces.append(f)

    if cedar_u_band is not None:
        u_a, u_b = cedar_u_band
        u_mid = 0.5 * (u_a + u_b)
        u_span = u_b - u_a
        v_rate = _MAT_UV_SCALE["Mat_JP_Cedar_Timber"]
        for f in faces:
            f[tag_layer] = 1
            for loop in f.loops:
                rel = loop.vert.co - origin_bl
                lu = rel.dot(u_dir) - center_u
                lv = rel.dot(v_dir) - center_v
                lz = rel.z
                # Keep grain V along plank span `lu`, sample U safely inside single plank column
                u_norm = max(-0.48, min(0.48, (lv + 0.35 * (lz - z0)) / max(0.05, 2.0 * bot_hv)))
                loop[uv_layer].uv = (u_mid + u_norm * u_span, uv_seed + lu * v_rate)

    return faces


def _add_faceted_cobble_local(
    bm: bmesh.types.BMesh,
    origin_bl: Vector,
    u_dir: Vector,
    v_dir: Vector,
    w_dir: Vector,
    center_u: float,
    center_v: float,
    rx: float,
    ry: float,
    z_bot: float,
    z_top: float,
    yaw_off: float,
    *,
    mat_idx: int,
) -> list[bmesh.types.BMFace]:
    """Append a watertight 8-tri 6-vertex water-worn river cobble nestled in the swale bed."""
    ca, sa = math.cos(yaw_off), math.sin(yaw_off)

    def rpt(lx: float, ly: float, lz: float) -> bmesh.types.BMVert:
        du = center_u + lx * ca - ly * sa
        dv = center_v + lx * sa + ly * ca
        return bm.verts.new(_pt_local(origin_bl, u_dir, v_dir, w_dir, du, dv, lz))

    # 4 broad base corners seated slightly below swale surface + 2 gently crowned ridge verts
    b0 = rpt(-rx, -ry * 0.84, z_bot)
    b1 = rpt(+rx, -ry * 0.80, z_bot)
    b2 = rpt(+rx * 0.94, +ry * 0.84, z_bot)
    b3 = rpt(-rx * 0.94, +ry * 0.80, z_bot)
    t0 = rpt(-rx * 0.48, -0.05 * ry, z_top)
    t1 = rpt(+rx * 0.46, +0.05 * ry, z_top - 0.002)

    # Note: u_dir x v_dir == -w_dir; check orientation via recalc_face_normals
    faces = [
        bm.faces.new((b0, b3, b2, b1)),  # bottom
        bm.faces.new((b0, b1, t1, t0)),  # front flank
        bm.faces.new((b2, b3, t0, t1)),  # back flank
        bm.faces.new((b3, b0, t0)),      # left hip
        bm.faces.new((b1, b2, t1)),      # right hip
    ]
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_extruded_arch_headwall_local(
    bm: bmesh.types.BMesh,
    origin_bl: Vector,
    u_dir: Vector,
    v_dir: Vector,
    w_dir: Vector,
    v_back: float,
    v_front: float,
    *,
    mat_idx: int,
) -> list[bmesh.types.BMFace]:
    """Build a watertight 36-tri 4-segment battered granite arch headwall extruded in v."""
    # Refined Kyoto cambered stone headwall (battered flanks ±0.38 -> ±0.33, gentle cambered coping 0.395m)
    pts_out: tuple[tuple[float, float], ...] = (
        (-0.38, -0.025),
        (-0.33, 0.340),
        (0.00, 0.395),
        (0.33, 0.340),
        (0.38, -0.025),
    )
    pts_in: tuple[tuple[float, float], ...] = (
        (-0.17, 0.042),
        (-0.14, 0.210),
        (0.00, 0.270),
        (0.14, 0.210),
        (0.17, 0.042),
    )

    f_out = [bm.verts.new(_pt_local(origin_bl, u_dir, v_dir, w_dir, du, v_front, dz)) for du, dz in pts_out]
    f_in = [bm.verts.new(_pt_local(origin_bl, u_dir, v_dir, w_dir, du, v_front, dz)) for du, dz in pts_in]
    b_out = [bm.verts.new(_pt_local(origin_bl, u_dir, v_dir, w_dir, du, v_back, dz)) for du, dz in pts_out]
    b_in = [bm.verts.new(_pt_local(origin_bl, u_dir, v_dir, w_dir, du, v_back, dz)) for du, dz in pts_in]

    faces: list[bmesh.types.BMFace] = []
    for k in range(4):
        # Front face (+v), back face (-v), outer rim, inner arch soffit
        faces.append(bm.faces.new((f_out[k], f_in[k], f_in[k + 1], f_out[k + 1])))
        faces.append(bm.faces.new((b_out[k], b_out[k + 1], b_in[k + 1], b_in[k])))
        faces.append(bm.faces.new((b_out[k], f_out[k], f_out[k + 1], b_out[k + 1])))
        faces.append(bm.faces.new((f_in[k], b_in[k], b_in[k + 1], f_in[k + 1])))

    # Bottom granite foot caps (left pier k=0 & right pier k=4)
    faces.append(bm.faces.new((b_out[0], b_in[0], f_in[0], f_out[0])))
    faces.append(bm.faces.new((f_out[4], f_in[4], b_in[4], b_out[4])))

    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_extruded_sluice_apron_local(
    bm: bmesh.types.BMesh,
    origin_bl: Vector,
    u_dir: Vector,
    v_dir: Vector,
    w_dir: Vector,
    half_u: float,
    *,
    mat_idx: int,
) -> list[bmesh.types.BMFace]:
    """Build a watertight 16-tri 5-point dark basalt recessed sluice wall + sloped spill apron."""
    # Profile in (dv, dz); S3=(-0.05, 0.052) is the reflex vertex so end caps fan cleanly from S3!
    prof: tuple[tuple[float, float], ...] = (
        (-0.20, -0.025),  # S0: buried rear bottom
        (-0.20, 0.310),   # S1: rear baffle top (tucked inside arch headwall)
        (-0.05, 0.310),   # S2: recessed sluice back wall top (11cm behind +0.06 arch face)
        (-0.05, 0.052),   # S3: sluice sill corner (overlaps 7mm into 0.045 arch pier base)
        (0.24, -0.012),   # S4: sloped drainage spill apron entering moss cleanly
    )
    l_verts = [bm.verts.new(_pt_local(origin_bl, u_dir, v_dir, w_dir, -half_u, dv, dz)) for dv, dz in prof]
    r_verts = [bm.verts.new(_pt_local(origin_bl, u_dir, v_dir, w_dir, +half_u, dv, dz)) for dv, dz in prof]

    faces: list[bmesh.types.BMFace] = []
    n_p = len(prof)
    for k in range(n_p):
        kn = (k + 1) % n_p
        faces.append(bm.faces.new((l_verts[k], l_verts[kn], r_verts[kn], r_verts[k])))

    # Triangulate each pentagon cap strictly from reflex vertex S3 (index 3)
    for cap in (
        (l_verts[3], l_verts[0], l_verts[1]),
        (l_verts[3], l_verts[1], l_verts[2]),
        (l_verts[3], l_verts[4], l_verts[0]),
        (r_verts[3], r_verts[1], r_verts[0]),
        (r_verts[3], r_verts[2], r_verts[1]),
        (r_verts[3], r_verts[0], r_verts[4]),
    ):
        faces.append(bm.faces.new(cap))

    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_vertical_trash_bar_local(
    bm: bmesh.types.BMesh,
    origin_bl: Vector,
    u_dir: Vector,
    v_dir: Vector,
    w_dir: Vector,
    du_ctr: float,
    dv_ctr: float,
    z_bot: float,
    z_top: float,
    radius: float,
    *,
    mat_idx: int,
    uv_layer: Any,
    tag_layer: Any,
) -> list[bmesh.types.BMFace]:
    """Build an 8-tri closed 3-sided dark-iron vertical trash-rack bar with clean smooth-slate UV."""
    b_ring: list[bmesh.types.BMVert] = []
    t_ring: list[bmesh.types.BMVert] = []
    for k in range(3):
        # Orient flat face forward (+v) for sharp rim highlight
        ang = 0.5 * math.pi + math.tau * k / 3.0
        du = du_ctr + math.cos(ang) * radius
        dv = dv_ctr + math.sin(ang) * radius
        b_ring.append(bm.verts.new(_pt_local(origin_bl, u_dir, v_dir, w_dir, du, dv, z_bot)))
        t_ring.append(bm.verts.new(_pt_local(origin_bl, u_dir, v_dir, w_dir, du, dv, z_top)))

    faces: list[bmesh.types.BMFace] = []
    for k in range(3):
        kn = (k + 1) % 3
        faces.append(bm.faces.new((b_ring[k], b_ring[kn], t_ring[kn], t_ring[k])))
    faces.append(bm.faces.new((b_ring[2], b_ring[1], b_ring[0])))
    faces.append(bm.faces.new((t_ring[0], t_ring[1], t_ring[2])))

    for f in faces:
        f.material_index = mat_idx
        f[tag_layer] = 1
        for loop in f.loops:
            # Sample clean smooth gunmetal-charcoal tile column of Japan_Kawara_Albedo.png
            rel = loop.vert.co - origin_bl
            lu = rel.dot(u_dir) - du_ctr
            loop[uv_layer].uv = (0.095 + lu * 0.40, 0.25 + (rel.z - z_bot) * 0.80)

    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_moss_berm_wedge_local(
    bm: bmesh.types.BMesh,
    origin_bl: Vector,
    u_dir: Vector,
    v_dir: Vector,
    w_dir: Vector,
    half_u: float,
    *,
    mat_idx: int,
) -> list[bmesh.types.BMFace]:
    """Build an 8-tri watertight sloped mossy turf embankment tucked behind a rim culvert."""
    # Tucked cleanly inside ±0.31m width (< ±0.33..0.38m headwall) so zero side triangle protrudes
    prof: tuple[tuple[float, float], ...] = (
        (-0.10, -0.025),
        (-0.10, 0.285),
        (-0.44, -0.025),
    )
    l_verts = [bm.verts.new(_pt_local(origin_bl, u_dir, v_dir, w_dir, -half_u, dv, dz)) for dv, dz in prof]
    r_verts = [bm.verts.new(_pt_local(origin_bl, u_dir, v_dir, w_dir, +half_u, dv, dz)) for dv, dz in prof]

    faces: list[bmesh.types.BMFace] = []
    for k in range(3):
        kn = (k + 1) % 3
        faces.append(bm.faces.new((l_verts[k], l_verts[kn], r_verts[kn], r_verts[k])))
    faces.append(bm.faces.new((l_verts[0], l_verts[2], l_verts[1])))
    faces.append(bm.faces.new((r_verts[0], r_verts[1], r_verts[2])))

    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


# ---------------------------------------------------------------------------
# UV0 Metric Box Projection & Mesh Finalization
# ---------------------------------------------------------------------------


def _apply_metric_box_uv(bm: bmesh.types.BMesh, mat_list: Sequence[bpy.types.Material]) -> None:
    """Apply world-space metric triplanar UV0 (`UVMap`) to all non-explicit faces."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    tag_layer = bm.faces.layers.int.get("_explicit_uv")

    for face in bm.faces:
        if tag_layer is not None and face[tag_layer] == 1:
            continue
        mat = mat_list[face.material_index] if 0 <= face.material_index < len(mat_list) else None
        scale = _MAT_UV_SCALE.get(mat.name, 0.70) if mat is not None else 0.70
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            p = loop.vert.co
            if az >= ax and az >= ay:
                u, v = p.x * scale, p.y * scale
            elif ax >= ay:
                u, v = p.y * scale, p.z * scale
            else:
                u, v = p.x * scale, p.z * scale
            loop[uv_layer].uv = (u, v)

    if tag_layer is not None:
        bm.faces.layers.int.remove(tag_layer)


def _finalize_mesh(
    name: str,
    bm: bmesh.types.BMesh,
    mat_list: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
) -> bpy.types.Object:
    """Recalculate outward normals, generate metric UVMap, strip COLOR_0, and parent cleanly."""
    bm.normal_update()
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.normal_update()
    _apply_metric_box_uv(bm, mat_list)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])
    for mat in mat_list:
        mesh.materials.append(mat)
    mesh.polygons.foreach_set("use_smooth", [False] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = parent.matrix_world.inverted()
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)
    return obj


# ---------------------------------------------------------------------------
# 1. 4 Cedar Sleeper Footbridges over Shallow Pebble Swales (312 tris)
# ---------------------------------------------------------------------------


def _build_footbridges(
    parent: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build 4 3-plank bevelled cedar sleeper footbridges resting on low granite abutments."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    tag_layer = bm.faces.layers.int.new("_explicit_uv")

    # 0=Granite_Dark, 1=Granite_Stone, 2=Cedar_Timber, 3=Cedar_Dark_Tex
    mat_list = [
        mats["Mat_JP_Granite_Dark"],
        mats["Mat_JP_Granite_Stone"],
        mats["Mat_JP_Cedar_Timber"],
        mats["Mat_JP_Cedar_Dark_Tex"],
    ]
    mat_idx_map = {m.name: idx for idx, m in enumerate(mat_list)}

    for idx, (_label, pos_t, yaw_rad, plank_mat_name, uv_shift) in enumerate(FOOTBRIDGE_SPECS):
        origin_bl, u_dir, v_dir, w_dir = _local_frame(pos_t, yaw_rad)
        max_gy = _footprint_max_ground_y(pos_t[0], pos_t[2], half_span=0.52)

        # Recessed dark-basalt drainage swale bed (strictly proud of moss by >= 4mm -> 0 Z-fighting)
        swale_top_z = max(0.013, max_gy + 0.004)
        _add_chamfered_frustum_local(
            bm,
            origin_bl,
            u_dir,
            v_dir,
            w_dir,
            center_u=0.0,
            center_v=0.0,
            bot_hu=0.29,
            bot_hv=0.50,
            top_hu=0.24,
            top_hv=0.46,
            z0=-0.025,
            z1=swale_top_z,
            mat_idx=0,
            uv_layer=uv_layer,
            tag_layer=tag_layer,
        )

        # Single water-worn river cobble nestled asymmetrically at exposed swale mouth
        cobble_sign = 1.0 if idx % 2 == 0 else -1.0
        _add_faceted_cobble_local(
            bm,
            origin_bl,
            u_dir,
            v_dir,
            w_dir,
            center_u=-0.04 * cobble_sign,
            center_v=0.35 * cobble_sign,
            rx=0.105,
            ry=0.082,
            z_bot=swale_top_z - 0.006,
            z_top=swale_top_z + 0.013,
            yaw_off=0.35 + idx * 0.85,
            mat_idx=1,
        )

        # 2 low battered granite abutments flanking the swale (support all 3 cedar planks)
        abut_top_z = max(0.036, swale_top_z + 0.017)
        for u_sign in (-1.0, 1.0):
            _add_chamfered_frustum_local(
                bm,
                origin_bl,
                u_dir,
                v_dir,
                w_dir,
                center_u=0.33 * u_sign,
                center_v=0.0,
                bot_hu=0.095,
                bot_hv=0.36,
                top_hu=0.075,
                top_hv=0.34,
                z0=-0.025,
                z1=abut_top_z,
                mat_idx=1,
                uv_layer=uv_layer,
                tag_layer=tag_layer,
            )

        # 3 bevelled cedar sleeper planks (`Y = 0.034..0.059m`, 2mm seated on granite abutments)
        plank_mat_idx = mat_idx_map[plank_mat_name]
        plank_bot_z = abut_top_z - 0.002
        plank_top_z = min(0.059, plank_bot_z + 0.024)
        for p_i, v_off in enumerate((-0.21, 0.00, 0.21)):
            u_band = _CEDAR_PLANK_U_BANDS[(p_i + uv_shift) % len(_CEDAR_PLANK_U_BANDS)]
            _add_chamfered_frustum_local(
                bm,
                origin_bl,
                u_dir,
                v_dir,
                w_dir,
                center_u=0.0,
                center_v=v_off,
                bot_hu=0.43,
                bot_hv=0.092,
                top_hu=0.415,
                top_hv=0.078,
                z0=plank_bot_z,
                z1=plank_top_z,
                mat_idx=plank_mat_idx,
                uv_layer=uv_layer,
                tag_layer=tag_layer,
                cedar_u_band=u_band,
                uv_seed=0.17 * idx + 0.31 * p_i,
            )

    return _finalize_mesh("W2_16_Cedar_Footbridges", bm, mat_list, parent)


# ---------------------------------------------------------------------------
# 2. 4 Granite Culvert Arch Headwalls w/ Trash-Rack Bars (328 tris)
# ---------------------------------------------------------------------------


def _build_stone_culverts(
    parent: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build 4 carved granite culvert arch headwalls tucked flush along terrace/rim embankments."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    tag_layer = bm.faces.layers.int.new("_explicit_uv")

    # 0=Granite_Stone, 1=Granite_Dark, 2=Kawara_Roof (forged iron rack), 3=Moss_Ground
    mat_list = [
        mats["Mat_JP_Granite_Stone"],
        mats["Mat_JP_Granite_Dark"],
        mats["Mat_JP_Kawara_Roof"],
        mats["Mat_JP_Moss_Ground"],
    ]

    for _label, pos_t, yaw_rad, has_moss_berm in CULVERT_SPECS:
        origin_bl, u_dir, v_dir, w_dir = _local_frame(pos_t, yaw_rad)

        # 2a. Carved granite arch headwall (v = -0.22..+0.06, height z = -0.025..+0.45m)
        _add_extruded_arch_headwall_local(
            bm,
            origin_bl,
            u_dir,
            v_dir,
            w_dir,
            v_back=-0.22,
            v_front=0.06,
            mat_idx=0,
        )

        # 2b. Recessed dark basalt sluice back wall + sloped spill apron (v = -0.20..+0.24)
        _add_extruded_sluice_apron_local(
            bm,
            origin_bl,
            u_dir,
            v_dir,
            w_dir,
            half_u=0.25,
            mat_idx=1,
        )

        # 2c. 3 vertical forged dark-iron trash-rack bars inside arch recess (v = +0.01)
        for u_bar, z_top in ((-0.085, 0.248), (0.0, 0.285), (0.085, 0.248)):
            _add_vertical_trash_bar_local(
                bm,
                origin_bl,
                u_dir,
                v_dir,
                w_dir,
                du_ctr=u_bar,
                dv_ctr=0.01,
                z_bot=0.025,
                z_top=z_top,
                radius=0.017,
                mat_idx=2,
                uv_layer=uv_layer,
                tag_layer=tag_layer,
            )

        # 2d. Sloped mossy turf embankment collar cradled strictly behind stone headwall
        if has_moss_berm:
            _add_moss_berm_wedge_local(
                bm,
                origin_bl,
                u_dir,
                v_dir,
                w_dir,
                half_u=0.305,
                mat_idx=3,
            )

    return _finalize_mesh("W2_16_Stone_Culverts", bm, mat_list, parent)


# ---------------------------------------------------------------------------
# Public Contract Entry Point
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict | None,
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material] | None = None,
) -> dict[str, Any]:
    """Build Wave 2 Detail 16 (4 cedar sleeper footbridges + 4 stone culvert arch headwalls).

    Parents all created `W2_16_*` meshes under `groups["Japan_Static"]` and returns
    the unified Wave 2 metadata dictionary.
    """
    del layout  # Canonical coordinates aligned directly to japan_layout.json & terrain constants

    parent = _ensure_japan_static(groups)
    resolved_mats = {name: _get_or_create_material(name, mats) for name in _FALLBACK_MATERIAL_SPECS}

    bridges_obj = _build_footbridges(parent, resolved_mats)
    culverts_obj = _build_stone_culverts(parent, resolved_mats)
    objs = [bridges_obj, culverts_obj]

    total_tris = sum(
        sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        for obj in objs
    )
    used_mats = sorted({m.name for obj in objs for m in obj.data.materials if m is not None})

    return {
        "module": "w2_16_stone_culverts",
        "objects": objs,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Headless Verification (`--factory-startup`)
# ---------------------------------------------------------------------------


def _verify_standalone() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    japan_static = bpy.data.objects.new("Japan_Static", None)
    scene.collection.objects.link(japan_static)

    result = build_detail({}, {"Japan_Static": japan_static}, None)
    bpy.context.view_layer.update()

    assert result["module"] == "w2_16_stone_culverts", f"Bad module key: {result}"
    objs: list[bpy.types.Object] = result["objects"]
    assert 1 <= len(objs) <= 2, f"Expected 1-2 merged meshes, got {len(objs)}"

    total_tris = int(result["triangles"])
    assert TRIANGLE_BUDGET_MIN <= total_tris <= TRIANGLE_BUDGET_MAX, (
        f"Triangle count {total_tris} outside [{TRIANGLE_BUDGET_MIN}, {TRIANGLE_BUDGET_MAX}]"
    )

    xs_all: list[float] = []
    ys_all: list[float] = []
    zs_all: list[float] = []
    allowed_mats = set(_FALLBACK_MATERIAL_SPECS.keys())

    for obj in objs:
        assert obj.name.startswith("W2_16_"), f"Object {obj.name} missing W2_16_ prefix"
        assert obj.parent == japan_static, f"{obj.name} wrong parent {obj.parent}"
        mesh = obj.data
        assert mesh is not None and len(mesh.polygons) > 0
        assert len(mesh.color_attributes) == 0, f"{obj.name} has forbidden COLOR_0"
        assert len(mesh.uv_layers) >= 1 and mesh.uv_layers[0].name == "UVMap", (
            f"{obj.name} missing UVMap"
        )
        for uv_elt in mesh.uv_layers[0].data:
            assert math.isfinite(uv_elt.uv[0]) and math.isfinite(uv_elt.uv[1]), (
                f"{obj.name} non-finite UV"
            )

        for mat in mesh.materials:
            assert mat is not None and mat.name in allowed_mats, f"Unexpected material {mat}"
            bsdf = mat.node_tree.nodes.get("Principled BSDF") if mat.node_tree else None
            if bsdf is not None:
                for sock_name, expected in (
                    ("Coat Weight", 0.0),
                    ("Sheen Weight", 0.0),
                    ("Specular IOR Level", 0.5),
                ):
                    sock = bsdf.inputs.get(sock_name)
                    if sock is not None:
                        assert abs(float(sock.default_value) - expected) < 1e-5, (
                            f"{mat.name}.{sock_name}={sock.default_value}"
                        )

        mw = obj.matrix_world
        rot_m = mw.to_3x3()
        verts_three = [_b2t(mw @ v.co) for v in mesh.vertices]
        for vx, vy, vz in verts_three:
            xs_all.append(vx)
            ys_all.append(vy)
            zs_all.append(vz)

        samples = list(verts_three)
        for edge in mesh.edges:
            a = verts_three[edge.vertices[0]]
            b = verts_three[edge.vertices[1]]
            samples.append((0.5 * (a[0] + b[0]), 0.5 * (a[1] + b[1]), 0.5 * (a[2] + b[2])))
        for poly in mesh.polygons:
            wn = rot_m @ poly.normal
            assert wn.length > 1e-5, f"{obj.name} degenerate face normal"
            samples.append(_b2t(mw @ poly.center))

        for sx, sy, sz in samples:
            assert ESTATE_X_MIN <= sx <= ESTATE_X_MAX and ESTATE_Z_MIN <= sz <= ESTATE_Z_MAX, (
                f"{obj.name} outside perimeter bounds at Three=({sx:.3f}, {sy:.3f}, {sz:.3f})"
            )
            assert CONTRACT_X_MIN <= sx <= CONTRACT_X_MAX and CONTRACT_Z_MIN <= sz <= CONTRACT_Z_MAX, (
                f"{obj.name} outside contract bounds at Three=({sx:.3f}, {sy:.3f}, {sz:.3f})"
            )
            in_cutout = (CUTOUT_X_MIN <= sx <= CUTOUT_X_MAX) and (CUTOUT_Z_MIN <= sz <= CUTOUT_Z_MAX)
            assert not in_cutout, (
                f"{obj.name} penetrated Cabin Cutout at Three=({sx:.3f}, {sy:.3f}, {sz:.3f})"
            )

        # Verify watertight manifold & outward face winding per connected shell
        bm_chk = bmesh.new()
        bm_chk.from_mesh(mesh)
        bm_chk.normal_update()
        non_manifold = sum(1 for e in bm_chk.edges if not e.is_manifold)
        inconsistent = sum(1 for e in bm_chk.edges if len(e.link_faces) == 2 and not e.is_contiguous)
        vol = bm_chk.calc_volume(signed=True)
        bm_chk.free()
        assert non_manifold == 0, f"{obj.name} has {non_manifold} non-manifold edges"
        assert inconsistent == 0, f"{obj.name} has {inconsistent} inconsistent edges"
        assert vol > 0.0, f"{obj.name} has inverted normals (signed volume={vol:.5f})"

    print(
        f"[w2_16_stone_culverts] VERIFIED OK | objects={[o.name for o in objs]} | "
        f"tris={total_tris} | materials={result['materials']} | "
        f"Three BBox X[{min(xs_all):+.2f}..{max(xs_all):+.2f}] "
        f"Y[{min(ys_all):+.3f}..{max(ys_all):+.3f}] "
        f"Z[{min(zs_all):+.2f}..{max(zs_all):+.2f}]"
    )


if __name__ == "__main__":
    _verify_standalone()
