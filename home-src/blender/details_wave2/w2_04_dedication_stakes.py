#!/usr/bin/env python3
"""Wave 2 Detail Module W2_04: Kyoto Inari Corner Hōnō Wooden Dedication Stakes (`奉納立札`).

Places a finely crafted row of 7 staggered Kyoto `Hōnō` wooden dedication stakes
along the South-West masonry footing of the raised Inari Shrine stone terrace
(`Three.js X[8.48..10.20], Z[-8.23..-7.87], Y=0.0`), strictly clear of the central
Nordic Cabin cutout (`X[-8.15..8.15] x Z[-7.65..7.65]`, maintaining both `X > 8.20`
and `Z < -7.75`), Grand South Stone Stairs (`X[10.8..13.6], Z[-8.4..-6.6]`),
Senbon-Torii arches, Left Nobori festival banner (`[9.8, 0.0, -7.2]`), and Ema rack:

  1. `W2_04_Dedication_Curb_Stakes` (parented to `groups["Japan_Static"]`):
     - Low beveled dark-granite foundation sill (`Mat_JP_Granite_Dark`) & 3 split
       chamfered pale-granite dressed coping stones (`Mat_JP_Granite_Stone`) seated
       solidly at `Y = 0.0` (`-0.025m` embed).
     - 7 staggered Hinoki/Cedar pentagonal-top dedication plaque boards (`Mat_JP_Cedar_Timber`)
       crowned with overhanging beveled vermilion (`Mat_JP_Vermilion_Lacquer`) and
       dark-lacquer (`Mat_JP_Cedar_Dark_Tex`) chevron gable caps (`笠木`).
     - 7 chamfered-back dark-cedar rear support posts (`Mat_JP_Cedar_Dark_Tex`) with
       rain-shed mitered tops, joined by twin horizontal cedar connecting support
       rails (`Mat_JP_Cedar_Timber`) with projecting tenon ends.
  2. `W2_04_Brackets_And_Tags` (parented to `groups["Japan_Static"]`):
     - 7 sculpted beveled brass bolt-bracket straps (`Mat_JP_Gold_Brass`) clamping through
       each stake, upper rail, and rear post.
     - 6 miniature hanging dedication ornaments tucked cleanly between stakes beneath
       the upper rail: 3 folded diamond white-paper *shide* charms (`Mat_JP_Vending_Body`)
       alternating with 3 gently wind-tilted vermilion *tanzaku* tags (`Mat_JP_Vermilion_Lacquer`).

Coordinate contract:
  Three.js (+X right, +Y up, +Z front/south) -> Blender (+X right, -Z back/north, +Y up):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict
"""

from __future__ import annotations

import math
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Spatial & Material Constants (Canonical Three.js Coordinates)
# ---------------------------------------------------------------------------

MODULE_NAME = "w2_04_dedication_stakes"

# Strict spatial guards (Three.js XZ meters)
DEFAULT_CUTOUT_BOUNDS = (-8.15, 8.15, -7.65, 7.65)
DEFAULT_ESTATE_BOUNDS = (-17.40, 17.40, -16.40, 16.40)
MIN_CLEAR_X = 8.20
MAX_CLEAR_Z = -7.75

# Anchor centerline along the Inari Terrace SW stone wall footing (Y = 0.0m)
BASE_Y = 0.0
WALL_ANCHOR_Z = -8.05
CURB_X_MIN = 8.48
CURB_X_MAX = 10.20

# Canonical metric UV tiling densities matching build_japan_landmarks.py
_MAT_UV_SCALE: dict[str, float] = {
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Gold_Brass": 1.00,
    "Mat_JP_Vending_Body": 1.00,
}

# Lean Principled BSDF fallback specs (used only when running standalone without scene mats)
_FALLBACK_MAT_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Cedar_Timber": ("#b88a58", 0.66, 0.00),
    "Mat_JP_Cedar_Dark_Tex": ("#47382d", 0.66, 0.00),
    "Mat_JP_Vermilion_Lacquer": ("#c43123", 0.40, 0.04),
    "Mat_JP_Granite_Stone": ("#8f928d", 0.78, 0.02),
    "Mat_JP_Granite_Dark": ("#42474d", 0.78, 0.02),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
    "Mat_JP_Vending_Body": ("#e6dfd2", 0.34, 0.15),
}

# 7 staggered Hōnō wooden dedication stakes:
# (cx_three, width_x, y_board_bot, y_shoulder, y_peak, use_vermilion_cap)
_STAKE_SPECS: tuple[tuple[float, float, float, float, float, bool], ...] = (
    (8.640, 0.152, 0.240, 0.720, 0.810, False),
    (8.872, 0.162, 0.220, 0.880, 0.980, True),
    (9.104, 0.156, 0.250, 0.790, 0.880, False),
    (9.340, 0.176, 0.200, 1.020, 1.140, True),
    (9.576, 0.158, 0.230, 0.840, 0.930, False),
    (9.808, 0.164, 0.210, 0.940, 1.045, True),
    (10.040, 0.152, 0.250, 0.740, 0.830, False),
)


# ---------------------------------------------------------------------------
# Coordinate, Material & UV Helpers
# ---------------------------------------------------------------------------


def _t2b(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def _b2t(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) to canonical Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        float(alpha),
    )


def _get_or_create_material(
    name: str,
    mats: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse canonical sanctuary material or create a lean Principled BSDF fallback."""
    if isinstance(mats, dict):
        hit = mats.get(name)
        if isinstance(hit, bpy.types.Material):
            return hit

    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic = _FALLBACK_MAT_SPECS[name]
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

    rgba = _hex_to_linear_rgba(hex_col, 1.0)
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
            sock.default_value = val

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


def _ensure_group(groups: dict[str, Any] | None, name: str) -> bpy.types.Object:
    grp = groups.get(name) if isinstance(groups, dict) else None
    if grp is None:
        grp = bpy.data.objects.get(name)
    if grp is None:
        grp = bpy.data.objects.new(name, None)
        grp.empty_display_type = "PLAIN_AXES"
        grp.empty_display_size = 0.40
        bpy.context.scene.collection.objects.link(grp)
    if isinstance(groups, dict):
        groups[name] = grp
    return grp


def _apply_metric_box_uv(bm: bmesh.types.BMesh, materials: Sequence[bpy.types.Material]) -> None:
    """Assign world-space metric UV0 (`UVMap`) respecting timber grain orientation."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    grain_layer = bm.faces.layers.int.get("_horiz_grain")
    scales = [_MAT_UV_SCALE.get(m.name if m is not None else "", 1.0) for m in materials]

    for f in bm.faces:
        s = scales[f.material_index] if 0 <= f.material_index < len(scales) else 1.0
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        horiz = grain_layer is not None and f[grain_layer] == 1
        for lp in f.loops:
            co = lp.vert.co
            if nz >= nx and nz >= ny:
                u, v = co.x * s, co.y * s
            elif nx >= ny:
                u, v = co.y * s, co.z * s
            else:
                u, v = co.x * s, co.z * s
            lp[uv_layer].uv = (v, u) if horiz else (u, v)

    if grain_layer is not None:
        bm.faces.layers.int.remove(grain_layer)


def _finalize_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
) -> bpy.types.Object:
    """Verify outward normals & zero COLOR_0, generate metric UVMap, and link under `parent`."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()

    non_manifold = sum(1 for e in bm.edges if not e.is_manifold)
    if non_manifold > 0:
        raise RuntimeError(f"{name} contains {non_manifold} non-manifold edge(s)")

    for col_layer in list(bm.loops.layers.color):
        bm.loops.layers.color.remove(col_layer)

    _apply_metric_box_uv(bm, materials)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])

    for mat in materials:
        mesh.materials.append(mat)
    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [False] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    obj.scale = (1.0, 1.0, 1.0)

    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# Closed Watertight BMesh Primitives (All Built in Canonical Three.js Coords)
# ---------------------------------------------------------------------------


def _ensure_horiz_grain(bm: bmesh.types.BMesh):
    return bm.faces.layers.int.get("_horiz_grain") or bm.faces.layers.int.new("_horiz_grain")


def _add_chamfered_stone_block_t(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    y0: float,
    y1: float,
    z0: float,
    z1: float,
    *,
    chamfer_xz: float = 0.014,
    chamfer_y: float = 0.014,
    mat_idx: int = 0,
) -> None:
    """Add a closed 20-tri top-chamfered dressed stone block in Three.js bounds."""
    yt = y1 - chamfer_y
    bx = [
        _t2b(x0, y0, z0),
        _t2b(x1, y0, z0),
        _t2b(x1, y0, z1),
        _t2b(x0, y0, z1),
    ]
    mx = [
        _t2b(x0, yt, z0),
        _t2b(x1, yt, z0),
        _t2b(x1, yt, z1),
        _t2b(x0, yt, z1),
    ]
    tx = [
        _t2b(x0 + chamfer_xz, y1, z0 + chamfer_xz),
        _t2b(x1 - chamfer_xz, y1, z0 + chamfer_xz),
        _t2b(x1 - chamfer_xz, y1, z1 - chamfer_xz),
        _t2b(x0 + chamfer_xz, y1, z1 - chamfer_xz),
    ]

    vb = [bm.verts.new(p) for p in bx]
    vm = [bm.verts.new(p) for p in mx]
    vt = [bm.verts.new(p) for p in tx]

    faces = [
        (vb[0], vb[1], vb[2], vb[3]),  # bottom (-Y Three / -Z Blender)
        (vt[3], vt[2], vt[1], vt[0]),  # top (+Y Three / +Z Blender)
    ]
    for i in range(4):
        j = (i + 1) % 4
        faces.append((vb[j], vb[i], vm[i], vm[j]))
        faces.append((vm[j], vm[i], vt[i], vt[j]))

    for verts in faces:
        f = bm.faces.new(verts)
        f.material_index = mat_idx


def _add_box_t(
    bm: bmesh.types.BMesh,
    center_t: Sequence[float],
    size_t: Sequence[float],
    *,
    rot_three: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    horiz_grain: bool = False,
) -> None:
    """Add a closed 12-tri box centered at `center_t` with Three.js size `(sx, sy, sz)`."""
    grain = _ensure_horiz_grain(bm) if horiz_grain else None
    hx, hy, hz = size_t[0] * 0.5, size_t[1] * 0.5, size_t[2] * 0.5
    c_bl = _t2b(*center_t)
    # Three.js Euler (rx, ry, rz) -> Blender (rx, -rz, ry)
    rot_m = Euler((rot_three[0], -rot_three[2], rot_three[1]), "XYZ").to_matrix()

    local_t = (
        (-hx, -hy, -hz),
        (hx, -hy, -hz),
        (hx, -hy, hz),
        (-hx, -hy, hz),
        (-hx, hy, -hz),
        (hx, hy, -hz),
        (hx, hy, hz),
        (-hx, hy, hz),
    )
    vs = [bm.verts.new(c_bl + (rot_m @ _t2b(*p))) for p in local_t]
    quads = (
        (vs[0], vs[1], vs[2], vs[3]),  # bottom
        (vs[7], vs[6], vs[5], vs[4]),  # top
        (vs[1], vs[0], vs[4], vs[5]),  # -Z Three
        (vs[2], vs[1], vs[5], vs[6]),  # +X Three
        (vs[3], vs[2], vs[6], vs[7]),  # +Z Three
        (vs[0], vs[3], vs[7], vs[4]),  # -X Three
    )
    for q in quads:
        f = bm.faces.new(q)
        f.material_index = mat_idx
        if grain is not None:
            f[grain] = 1


def _add_pentagonal_stake_board_t(
    bm: bmesh.types.BMesh,
    cx: float,
    y_bot: float,
    y_shld: float,
    y_peak: float,
    width_x: float,
    z_back: float,
    z_front: float,
    *,
    mat_idx: int = 0,
) -> None:
    """Add a closed 16-tri pentagonal-top Hinoki dedication plaque board."""
    hw = width_x * 0.5
    profile_xy = (
        (cx - hw, y_bot),
        (cx + hw, y_bot),
        (cx + hw, y_shld),
        (cx, y_peak),
        (cx - hw, y_shld),
    )
    vf = [bm.verts.new(_t2b(px, py, z_front)) for px, py in profile_xy]
    vb = [bm.verts.new(_t2b(px, py, z_back)) for px, py in profile_xy]

    # Front (+Z Three / -Y Blender) & Back (-Z Three / +Y Blender) faces
    front_tris = (
        (vf[0], vf[1], vf[2]),
        (vf[0], vf[2], vf[4]),
        (vf[4], vf[2], vf[3]),
    )
    back_tris = (
        (vb[0], vb[2], vb[1]),
        (vb[0], vb[4], vb[2]),
        (vb[4], vb[3], vb[2]),
    )
    for tri in front_tris + back_tris:
        bm.faces.new(tri).material_index = mat_idx

    for i in range(5):
        j = (i + 1) % 5
        bm.faces.new((vf[j], vf[i], vb[i], vb[j])).material_index = mat_idx


def _add_gable_cap_chevron_t(
    bm: bmesh.types.BMesh,
    cx: float,
    y_shld: float,
    y_peak: float,
    width_x: float,
    z_back: float,
    z_front: float,
    *,
    overhang_x: float = 0.015,
    cap_thick: float = 0.032,
    mat_idx: int = 0,
) -> None:
    """Add a closed 20-tri overhanging mitered gable top cap (`笠木`) over the stake shoulders."""
    grain = _ensure_horiz_grain(bm)
    hw = width_x * 0.5
    slope = (y_peak - y_shld) / max(1e-4, hw)
    xe = hw + overhang_x
    y_in_eave = y_shld - overhang_x * slope
    y_in_peak = y_peak - 0.002

    # 6-point chevron profile (counter-clockwise looking from +Z Three / -Y Blender)
    profile_xy = (
        (cx - xe, y_in_eave),                 # 0: left inner soffit eave
        (cx, y_in_peak),                      # 1: inner soffit ridge apex
        (cx + xe, y_in_eave),                 # 2: right inner soffit eave
        (cx + xe + 0.006, y_in_eave + cap_thick),  # 3: right outer eave bevel tip
        (cx, y_peak + cap_thick),             # 4: outer gable ridge apex
        (cx - xe - 0.006, y_in_eave + cap_thick),  # 5: left outer eave bevel tip
    )
    vf = [bm.verts.new(_t2b(px, py, z_front)) for px, py in profile_xy]
    vb = [bm.verts.new(_t2b(px, py, z_back)) for px, py in profile_xy]

    front_tris = (
        (vf[0], vf[1], vf[5]),
        (vf[5], vf[1], vf[4]),
        (vf[1], vf[2], vf[4]),
        (vf[4], vf[2], vf[3]),
    )
    back_tris = (
        (vb[0], vb[5], vb[1]),
        (vb[5], vb[4], vb[1]),
        (vb[1], vb[4], vb[2]),
        (vb[4], vb[3], vb[2]),
    )
    for tri in front_tris + back_tris:
        f = bm.faces.new(tri)
        f.material_index = mat_idx
        f[grain] = 1

    for i in range(6):
        j = (i + 1) % 6
        f = bm.faces.new((vf[i], vb[i], vb[j], vf[j]))
        f.material_index = mat_idx
        f[grain] = 1


def _add_chamfered_post_back_t(
    bm: bmesh.types.BMesh,
    cx: float,
    y_bot: float,
    y_top: float,
    z_front: float,
    z_back: float,
    *,
    width_x: float = 0.064,
    chamfer: float = 0.016,
    rain_drop: float = 0.012,
    mat_idx: int = 0,
) -> None:
    """Add a closed 20-tri 6-sided chamfered-back cedar rear post with rain-shed top."""
    hw = width_x * 0.5
    z_mid = z_back + chamfer
    # 6-vert horizontal footprint (flat front against board + 45 deg chamfered rear corners)
    ring_xz = (
        (cx - hw, z_front, 0.0),
        (cx + hw, z_front, 0.0),
        (cx + hw, z_mid, -rain_drop * 0.65),
        (cx + hw - chamfer, z_back, -rain_drop),
        (cx - hw + chamfer, z_back, -rain_drop),
        (cx - hw, z_mid, -rain_drop * 0.65),
    )
    vb = [bm.verts.new(_t2b(px, y_bot, pz)) for px, pz, _ in ring_xz]
    vt = [bm.verts.new(_t2b(px, y_top + dy, pz)) for px, pz, dy in ring_xz]

    # Bottom (-Y Three / -Z Blender) & Top (+Y Three / +Z Blender) caps
    bm.faces.new(tuple(vb)).material_index = mat_idx
    bm.faces.new(tuple(reversed(vt))).material_index = mat_idx
    for i in range(6):
        j = (i + 1) % 6
        bm.faces.new((vb[j], vb[i], vt[i], vt[j])).material_index = mat_idx


def _add_beveled_brass_bracket_t(
    bm: bmesh.types.BMesh,
    cx: float,
    cy: float,
    z_back: float,
    z_front: float,
    *,
    strap_w: float = 0.088,
    strap_h: float = 0.026,
    front_w: float = 0.036,
    front_h: float = 0.020,
    mat_idx: int = 0,
) -> None:
    """Add a closed 12-tri tapered brass bolt-bracket piercing stake, rail & post back."""
    hwb, hhb = strap_w * 0.5, strap_h * 0.5
    hwf, hhf = front_w * 0.5, front_h * 0.5

    vb = [
        bm.verts.new(_t2b(cx - hwb, cy - hhb, z_back)),
        bm.verts.new(_t2b(cx + hwb, cy - hhb, z_back)),
        bm.verts.new(_t2b(cx + hwb, cy + hhb, z_back)),
        bm.verts.new(_t2b(cx - hwb, cy + hhb, z_back)),
    ]
    vf = [
        bm.verts.new(_t2b(cx - hwf, cy - hhf, z_front)),
        bm.verts.new(_t2b(cx + hwf, cy - hhf, z_front)),
        bm.verts.new(_t2b(cx + hwf, cy + hhf, z_front)),
        bm.verts.new(_t2b(cx - hwf, cy + hhf, z_front)),
    ]
    bm.faces.new((vb[0], vb[3], vb[2], vb[1])).material_index = mat_idx
    bm.faces.new((vf[0], vf[1], vf[2], vf[3])).material_index = mat_idx
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((vb[i], vb[j], vf[j], vf[i])).material_index = mat_idx


def _add_diamond_shide_tag_t(
    bm: bmesh.types.BMesh,
    anchor_t: tuple[float, float, float],
    *,
    width_x: float = 0.038,
    height_y: float = 0.140,
    depth_z: float = 0.014,
    tilt_rad: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> None:
    """Add a closed 8-tri faceted diamond white-paper *shide* dedication charm."""
    a_bl = _t2b(*anchor_t)
    rot_m = Euler((tilt_rad[0], -tilt_rad[2], tilt_rad[1]), "XYZ").to_matrix()
    hw = width_x * 0.5
    hd = depth_z * 0.5
    ym = -height_y * 0.42

    local_t = (
        (0.0, 0.008, 0.0),       # 0: top knot tucked into rail
        (-hw, ym, 0.0),          # 1: left wing
        (0.0, ym, hd),           # 2: front crease
        (hw, ym, 0.0),           # 3: right wing
        (0.0, ym, -hd),          # 4: back crease
        (0.0, -height_y, 0.0),   # 5: bottom pointed tip
    )
    vs = [bm.verts.new(a_bl + (rot_m @ _t2b(*p))) for p in local_t]
    tris = (
        (vs[0], vs[1], vs[2]),
        (vs[0], vs[2], vs[3]),
        (vs[0], vs[3], vs[4]),
        (vs[0], vs[4], vs[1]),
        (vs[5], vs[2], vs[1]),
        (vs[5], vs[3], vs[2]),
        (vs[5], vs[4], vs[3]),
        (vs[5], vs[1], vs[4]),
    )
    for tri in tris:
        bm.faces.new(tri).material_index = mat_idx


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict | None,
    groups: dict[str, Any],
    mats: dict[str, bpy.types.Material] | None = None,
) -> dict[str, Any]:
    """Build the Kyoto Inari Hōnō wooden dedication stakes row under `groups["Japan_Static"]`."""
    del layout  # Coordinates are spatially locked to Inari Terrace SW footing & cleared pockets
    parent = _ensure_group(groups, "Japan_Static")

    mat_granite_dark = _get_or_create_material("Mat_JP_Granite_Dark", mats)
    mat_granite_stone = _get_or_create_material("Mat_JP_Granite_Stone", mats)
    mat_cedar_timber = _get_or_create_material("Mat_JP_Cedar_Timber", mats)
    mat_cedar_dark = _get_or_create_material("Mat_JP_Cedar_Dark_Tex", mats)
    mat_vermilion = _get_or_create_material("Mat_JP_Vermilion_Lacquer", mats)
    mat_gold_brass = _get_or_create_material("Mat_JP_Gold_Brass", mats)
    mat_vending_body = _get_or_create_material("Mat_JP_Vending_Body", mats)

    # -----------------------------------------------------------------------
    # Mesh 1: `W2_04_Dedication_Curb_Stakes`
    #   0 = Mat_JP_Granite_Dark, 1 = Mat_JP_Granite_Stone,
    #   2 = Mat_JP_Cedar_Timber, 3 = Mat_JP_Cedar_Dark_Tex, 4 = Mat_JP_Vermilion_Lacquer
    # -----------------------------------------------------------------------
    bm_stakes = bmesh.new()
    stakes_mats = [
        mat_granite_dark,
        mat_granite_stone,
        mat_cedar_timber,
        mat_cedar_dark,
        mat_vermilion,
    ]

    # 1a. Low dressed granite stone curb footing seated solidly at Y = 0.0
    _add_chamfered_stone_block_t(
        bm_stakes,
        CURB_X_MIN,
        CURB_X_MAX,
        -0.025,
        0.056,
        WALL_ANCHOR_Z - 0.18,
        WALL_ANCHOR_Z + 0.18,
        chamfer_xz=0.016,
        chamfer_y=0.014,
        mat_idx=0,
    )
    coping_spans = (
        (8.510, 9.045, 0.110),
        (9.070, 9.610, 0.114),
        (9.635, 10.170, 0.111),
    )
    for cx0, cx1, top_y in coping_spans:
        _add_chamfered_stone_block_t(
            bm_stakes,
            cx0,
            cx1,
            0.050,
            top_y,
            WALL_ANCHOR_Z - 0.145,
            WALL_ANCHOR_Z + 0.145,
            chamfer_xz=0.014,
            chamfer_y=0.012,
            mat_idx=1,
        )

    # 1b. Twin horizontal cedar connecting support rails (`横貫`) spanning behind all 7 boards
    rail_z_center = WALL_ANCHOR_Z + 0.021  # spans [-8.044 .. -8.014]
    rail_width = 1.620                     # spans X[8.530 .. 10.150] w/ projecting tenons
    for rail_y in (0.585, 0.315):
        _add_box_t(
            bm_stakes,
            (9.340, rail_y, rail_z_center),
            (rail_width, 0.050, 0.030),
            mat_idx=2,
            horiz_grain=True,
        )

    # 1c. 7 staggered bevelled pentagonal-top Hōnō stakes + chevron gable caps + chamfered post backs
    board_z_back = WALL_ANCHOR_Z + 0.032   # -8.018
    board_z_front = WALL_ANCHOR_Z + 0.062  # -7.988
    post_z_front = WALL_ANCHOR_Z + 0.034   # -8.016 (kisses board back cleanly)
    post_z_back = WALL_ANCHOR_Z - 0.028    # -8.078

    for cx, width_x, y_bot, y_shld, y_peak, use_vermilion in _STAKE_SPECS:
        _add_pentagonal_stake_board_t(
            bm_stakes,
            cx,
            y_bot,
            y_shld,
            y_peak,
            width_x,
            board_z_back,
            board_z_front,
            mat_idx=2,
        )
        _add_gable_cap_chevron_t(
            bm_stakes,
            cx,
            y_shld,
            y_peak,
            width_x,
            board_z_back - 0.010,
            board_z_front + 0.010,
            overhang_x=0.014,
            cap_thick=0.032,
            mat_idx=4 if use_vermilion else 3,
        )
        _add_chamfered_post_back_t(
            bm_stakes,
            cx,
            0.100,
            y_shld + 0.008,
            post_z_front,
            post_z_back,
            width_x=0.064,
            chamfer=0.016,
            rain_drop=0.012,
            mat_idx=3,
        )

    obj_curb_stakes = _finalize_mesh(
        bm_stakes,
        "W2_04_Dedication_Curb_Stakes",
        stakes_mats,
        parent,
    )

    # -----------------------------------------------------------------------
    # Mesh 2: `W2_04_Brackets_And_Tags`
    #   0 = Mat_JP_Gold_Brass, 1 = Mat_JP_Vending_Body, 2 = Mat_JP_Vermilion_Lacquer
    # -----------------------------------------------------------------------
    bm_accents = bmesh.new()
    accent_mats = [mat_gold_brass, mat_vending_body, mat_vermilion]

    # 2a. 7 sculpted square-flange brass bolt-bracket straps clamping boards, upper rail & rear posts
    for cx, _, _, _, _, _ in _STAKE_SPECS:
        _add_beveled_brass_bracket_t(
            bm_accents,
            cx,
            0.585,
            post_z_back - 0.006,
            board_z_front + 0.012,
            strap_w=0.046,
            strap_h=0.040,
            front_w=0.022,
            front_h=0.022,
            mat_idx=0,
        )

    # 2b. 6 miniature hanging tags tucked cleanly in the 6 inter-stake gaps under upper rail
    tag_z = rail_z_center + 0.020  # -8.009, seated cleanly along front face of upper cedar rail
    for gap_i in range(len(_STAKE_SPECS) - 1):
        cx_a = _STAKE_SPECS[gap_i][0]
        cx_b = _STAKE_SPECS[gap_i + 1][0]
        gx = 0.5 * (cx_a + cx_b)
        sway_z = (0.09 if gap_i % 2 == 0 else -0.08)
        sway_x = 0.06 if gap_i % 3 == 0 else -0.04

        if gap_i % 2 == 0:
            # White folded paper *shide* charm (`Mat_JP_Vending_Body`)
            _add_diamond_shide_tag_t(
                bm_accents,
                (gx, 0.562, tag_z),
                width_x=0.040,
                height_y=0.145,
                depth_z=0.016,
                tilt_rad=(sway_x, 0.04, sway_z),
                mat_idx=1,
            )
        else:
            # Vermilion lacquer *tanzaku* hanging dedication plaque (`Mat_JP_Vermilion_Lacquer`)
            _add_box_t(
                bm_accents,
                (gx, 0.493, tag_z),
                (0.032, 0.142, 0.010),
                rot_three=(sway_x, 0.05, sway_z),
                mat_idx=2,
                horiz_grain=False,
            )

    obj_accents = _finalize_mesh(
        bm_accents,
        "W2_04_Brackets_And_Tags",
        accent_mats,
        parent,
    )

    objs = [obj_curb_stakes, obj_accents]
    total_tris = sum(sum(max(0, len(p.vertices) - 2) for p in o.data.polygons) for o in objs)
    used_materials = sorted({m.name for o in objs for m in o.data.materials if m is not None})

    return {
        "module": MODULE_NAME,
        "objects": objs,
        "triangles": total_tris,
        "materials": used_materials,
    }


# ---------------------------------------------------------------------------
# Standalone Factory-Startup Verification
# ---------------------------------------------------------------------------


def _verify_closed_outward(obj: bpy.types.Object) -> int:
    """Verify every connected solid component is closed manifold with positive signed volume."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    bad_edges = [e for e in bm.edges if not e.is_manifold]
    assert not bad_edges, f"{obj.name} has {len(bad_edges)} non-manifold edges"

    visited: set[int] = set()
    comp_count = 0
    for f in bm.faces:
        if f.index in visited:
            continue
        comp_faces = []
        stack = [f]
        visited.add(f.index)
        while stack:
            cur = stack.pop()
            comp_faces.append(cur)
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited:
                        visited.add(nf.index)
                        stack.append(nf)

        comp_verts = {v for cf in comp_faces for v in cf.verts}
        centroid = sum((v.co for v in comp_verts), Vector((0.0, 0.0, 0.0))) / max(1, len(comp_verts))
        signed_vol = 0.0
        for cf in comp_faces:
            vs = [v.co - centroid for v in cf.verts]
            for i in range(1, len(vs) - 1):
                signed_vol += vs[0].dot(vs[i].cross(vs[i + 1])) / 6.0
        assert signed_vol > 0.0, f"{obj.name} component {comp_count} has signed_vol={signed_vol:.8f}"
        comp_count += 1

    bm.free()
    return comp_count


def _run_standalone_verification() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    _ensure_group(groups, "Japan_Static")

    result = build_detail({}, groups, None)
    bpy.context.view_layer.update()

    assert result["module"] == MODULE_NAME
    objs: list[bpy.types.Object] = result["objects"]
    assert 1 <= len(objs) <= 2, f"Expected 1-2 merged meshes, got {len(objs)}"

    total_tris = int(result["triangles"])
    assert 350 <= total_tris <= 650, f"Triangle count {total_tris} out of [350, 650]!"

    cx0, cx1, cz0, cz1 = DEFAULT_CUTOUT_BOUNDS
    ex0, ex1, ez0, ez1 = DEFAULT_ESTATE_BOUNDS

    all_t_pts: list[tuple[float, float, float]] = []
    allowed_mats = set(_FALLBACK_MAT_SPECS.keys())

    for obj in objs:
        assert obj.name.startswith("W2_04_"), f"Invalid object name: {obj.name}"
        assert obj.parent is groups["Japan_Static"], f"{obj.name} not parented to Japan_Static"
        mesh = obj.data
        assert mesh is not None and len(mesh.polygons) > 0
        assert len(mesh.color_attributes) == 0, f"{obj.name} must not have COLOR_0!"
        assert len(mesh.uv_layers) >= 1 and mesh.uv_layers[0].name == "UVMap", f"{obj.name} missing UVMap"

        uv0 = mesh.uv_layers[0]
        for uv_item in uv0.data:
            assert math.isfinite(uv_item.uv[0]) and math.isfinite(uv_item.uv[1]), f"{obj.name} has non-finite UV"

        for poly in mesh.polygons:
            assert poly.normal.length > 0.99, f"{obj.name} has degenerate normal"

        comps = _verify_closed_outward(obj)

        for mat in mesh.materials:
            assert mat is not None and mat.name in allowed_mats, f"Unexpected material {mat}"
            bsdf = mat.node_tree.nodes.get("Principled BSDF") if mat.node_tree else None
            assert bsdf is not None
            assert abs(float(bsdf.inputs["Coat Weight"].default_value)) < 1e-6
            assert abs(float(bsdf.inputs["Sheen Weight"].default_value)) < 1e-6
            assert abs(float(bsdf.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-6

        mw = obj.matrix_world
        v_three = [_b2t(mw @ v.co) for v in mesh.vertices]
        pts_to_check = list(v_three)
        for edge in mesh.edges:
            va, vb = v_three[edge.vertices[0]], v_three[edge.vertices[1]]
            pts_to_check.append(((va[0] + vb[0]) * 0.5, (va[1] + vb[1]) * 0.5, (va[2] + vb[2]) * 0.5))
        for poly in mesh.polygons:
            pts_to_check.append(_b2t(mw @ poly.center))

        for tx, ty, tz in pts_to_check:
            assert not (cx0 <= tx <= cx1 and cz0 <= tz <= cz1), (
                f"{obj.name} enters Nordic Cabin cutout at Three({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            assert tx > MIN_CLEAR_X and tz < MAX_CLEAR_Z, (
                f"{obj.name} violates corner clearance (X>{MIN_CLEAR_X}, Z<{MAX_CLEAR_Z}) at ({tx:.3f}, {tz:.3f})"
            )
            assert ex0 <= tx <= ex1 and ez0 <= tz <= ez1, (
                f"{obj.name} outside estate bounds at Three({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )

        all_t_pts.extend(v_three)
        tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
        print(
            f"  - {obj.name:30s} | tris={tris:4d} | comps={comps:2d} | "
            f"X[{min(p[0] for p in v_three):.3f}..{max(p[0] for p in v_three):.3f}] "
            f"Y[{min(p[1] for p in v_three):.3f}..{max(p[1] for p in v_three):.3f}] "
            f"Z[{min(p[2] for p in v_three):.3f}..{max(p[2] for p in v_three):.3f}]"
        )

    print(
        f"[{MODULE_NAME}] VERIFIED OK | total_tris={total_tris} | "
        f"Three BBox X[{min(p[0] for p in all_t_pts):.3f}..{max(p[0] for p in all_t_pts):.3f}] "
        f"Y[{min(p[1] for p in all_t_pts):.3f}..{max(p[1] for p in all_t_pts):.3f}] "
        f"Z[{min(p[2] for p in all_t_pts):.3f}..{max(p[2] for p in all_t_pts):.3f}] | "
        f"mats={result['materials']}"
    )


if __name__ == "__main__":
    _run_standalone_verification()
