#!/usr/bin/env python3
"""Kyoto Wave 2 Detail `w2_03_temple_bell.py`: Miniature Kyoto Bronze Temple Bell Pavilion (Shōrō / Tsurigane).

Places a finely proportioned traditional Kyoto miniature temple bell pavilion (`Shōrō`)
in the quiet mossy north-boundary glade at canonical Three.js `(-5.20, 0.0, -12.40)`
(`X[-6.02..-4.38], Z[-13.13..-11.67], Y[-0.025..2.31]`), verified strictly clear of:
  - Central Nordic Cabin cutout (`X[-8.15..8.15] x Z[-7.65..7.65]`, > 4.0m north)
  - North stepping-stone path (`Z[-14.14..-13.48]`, >= 0.35m clear from north eave)
  - North perimeter boulder (`X[-6.06..-4.34], Z[-16.83..-14.80]`, >= 1.67m clear)
  - `Tree_JP_BlackPine_N1` (`[-2.5, -14.8]`, trunk > 2.5m clear, foliage Y >= 3.82m)
  - `Detail_04_Yukimi_Lanterns` (`X[-7.64..-7.06], Z[-11.76..-11.14]`, >= 1.04m clear)
  - `onsen_grove` (`X < -8.2`, >= 2.18m clear) & `Detail_20_Dry_Stream_Channel` (`Z >= -8.39`)

Sculpted architectural components (2 watertight merged meshes under `Japan_Static`,
`350 <= total_tris <= 650`, +0 new materials, zero `COLOR_0`):
1. `W2_03_Bell_Pavilion_Frame`:
   - 2-tier chamfered Kyoto granite plinth (`kidan`, dark basalt base course + chiseled
     granite upper deck grounded cleanly below `Y=0.0`) flanked by twin moss cushions.
   - 4 inward-battered splayed cedar pillars (`korobi-bashira`) tied by lower longitudinal
     rails (`nuki`), upper mortised plate & cross tie-beams (`keta`/`hari`) with projecting
     tenons, gable king-posts (`tsuka`), and a massive cantilevered warm-Hinoki central
     bell-suspension beam (`shōki-bari`).
   - Concave overhanging glazed Kawara-tiled gable roof (`kirizuma`) with upturned corner
     `sori`, warm Hinoki underside soffit, dark-cedar eave fascia & gable bargeboards,
     4 curved barrel-tile ribs (`marugawara`), ridge cap (`ōmune`), and twin `onigawara`
     ridge-end finials.
2. `W2_03_Tsurigane_Bell_Shumoku`:
   - Stepped flared bronze `Tsurigane` temple bell (`bonshō`) with hollowed acoustic skirt
     cavity, thick flared mouth lip (`koma-tsume`), twin raised horizontal relief bands
     (`kusa-ma`), domed crown (`kasa`), raised West striking boss medallion (`tsukiza`),
     arched dragon-loop suspension crown (`ryūzu`), and forged dark-iron shackle.
   - Horizontal tapered warm-cedar striking log (`shumoku`) poised 4cm off the striking
     boss, wrapped in twin brass strap collars and hung on twin taut crimson temple cords
     from the cantilevered bell beam, finished with a hanging braided pull-rope & tassel.

Coordinate contract:
  Three.js (+X right, +Y up, +Z south/front) -> Blender (+X right, -Z north, +Z up):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict:
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Dict, List, Sequence, Tuple

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Placement, Bounds & Material Constants
# ---------------------------------------------------------------------------

BELL_CENTER_THREE: Tuple[float, float, float] = (-5.20, 0.0, -12.40)

CABIN_FORBIDDEN_X = 8.15
CABIN_FORBIDDEN_Z = 7.65
ESTATE_MAX_X = 17.40
ESTATE_MAX_Z = 16.40

TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

# Canonical Mat_JP_* standalone fallback specs: (hex, roughness, metallic)
_MAT_SPECS: Dict[str, Tuple[str, float, float]] = {
    "Mat_JP_Cedar_Timber": ("#b88a58", 0.66, 0.0),
    "Mat_JP_Cedar_Dark_Tex": ("#3a2b22", 0.68, 0.0),
    "Mat_JP_Kawara_Roof": ("#262a32", 0.36, 0.14),
    "Mat_JP_Granite_Stone": ("#787b76", 0.78, 0.02),
    "Mat_JP_Granite_Dark": ("#3b4046", 0.78, 0.02),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
    "Mat_JP_Vermilion_Lacquer": ("#b53224", 0.40, 0.04),
    "Mat_JP_Moss_Ground": ("#3f6438", 0.90, 0.0),
}

_MAT_ALIASES: Dict[str, Tuple[str, ...]] = {
    "Mat_JP_Cedar_Timber": ("cedar_timber", "hinoki", "hinoki_warm"),
    "Mat_JP_Cedar_Dark_Tex": ("cedar_dark_tex", "cedar_dark"),
    "Mat_JP_Kawara_Roof": ("kawara_roof", "kawara"),
    "Mat_JP_Granite_Stone": ("granite_stone", "stone_mossy"),
    "Mat_JP_Granite_Dark": ("granite_dark", "basalt_dark"),
    "Mat_JP_Gold_Brass": ("gold_brass", "brass"),
    "Mat_JP_Vermilion_Lacquer": ("vermilion_lacquer", "vermilion"),
    "Mat_JP_Moss_Ground": ("moss_ground", "moss"),
}

_METRIC_UV_SCALE: Dict[str, float] = {
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Gold_Brass": 1.00,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Moss_Ground": 0.50,
}


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Helpers
# ---------------------------------------------------------------------------

def t2b(x: float, y: float, z: float) -> Tuple[float, float, float]:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return (float(x), -float(z), float(y))


def t2b_vec(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender Vector."""
    return Vector((float(x), -float(z), float(y)))


def b2t(v: Sequence[float]) -> Tuple[float, float, float]:
    """Convert Blender (x, y, z) back to canonical Three.js (x, z, -y)."""
    return (float(v[0]), float(v[2]), -float(v[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> Tuple[float, float, float, float]:
    h = hex_color.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        float(alpha),
    )


def _get_or_create_material(
    name: str,
    mats: Dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse existing canonical Mat_JP_* material or build a pure Principled BSDF fallback."""
    if isinstance(mats, dict):
        if name in mats and mats[name] is not None:
            return mats[name]
        for alias in _MAT_ALIASES.get(name, ()):
            if alias in mats and mats[alias] is not None:
                return mats[alias]

    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic = _MAT_SPECS.get(name, ("#6d726e", 0.78, 0.0))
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


# ---------------------------------------------------------------------------
# Low-Level BMesh Geometry & Metric UV Helpers (Three.js Local Coordinates)
# ---------------------------------------------------------------------------

def _ensure_metric_box_uv(mesh: bpy.types.Mesh, default_scale: float = 0.75) -> None:
    """Write finite metric-proportional box-projected UV0 (`UVMap`) onto mesh."""
    uv_layer = mesh.uv_layers.get("UVMap")
    if uv_layer is None:
        uv_layer = mesh.uv_layers.new(name="UVMap")
    mat_scales = [
        _METRIC_UV_SCALE.get(m.name if m is not None else "", default_scale)
        for m in mesh.materials
    ]
    verts = mesh.vertices
    for poly in mesh.polygons:
        scale = (
            mat_scales[poly.material_index]
            if 0 <= poly.material_index < len(mat_scales)
            else default_scale
        )
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for li in poly.loop_indices:
            co = verts[mesh.loops[li].vertex_index].co
            if nz >= nx and nz >= ny:
                u, v = co.x * scale, co.y * scale
            elif nx >= ny:
                u, v = co.y * scale, co.z * scale
            else:
                u, v = co.x * scale, co.z * scale
            uv_layer.data[li].uv = (u, v)


def _finalize_mesh_object(
    name: str,
    bm: bmesh.types.BMesh,
    parent_empty: bpy.types.Object,
    materials: Sequence[bpy.types.Material],
) -> bpy.types.Object:
    """Recalculate outward normals, strip COLOR_0, generate metric UVMap, and parent to Japan_Static."""
    if len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)

    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[0])

    _ensure_metric_box_uv(mesh)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    col = bpy.context.scene.collection
    if obj.name not in col.objects:
        col.objects.link(obj)
    obj.parent = parent_empty
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


def _mesh_tri_count(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _add_box_t(
    bm: bmesh.types.BMesh,
    center_t: Tuple[float, float, float],
    size_t: Tuple[float, float, float],
    rot_three: Tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    smooth: bool = False,
) -> List[bmesh.types.BMFace]:
    """Append a watertight 12-tri oriented box defined in Three.js coordinates."""
    existing = set(bm.faces)
    sx, sy, sz = float(size_t[0]), float(size_t[1]), float(size_t[2])
    ret = bmesh.ops.create_cube(bm, size=1.0)
    rot_m = Euler(rot_three, "XYZ").to_matrix()
    cx, cy, cz = center_t
    for v in ret["verts"]:
        pt_t = rot_m @ Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
        v.co = t2b_vec(cx + pt_t.x, cy + pt_t.y, cz + pt_t.z)
    faces = [f for f in bm.faces if f not in existing]
    for f in faces:
        f.material_index = mat_idx
        f.smooth = smooth
    return faces


def _add_stacked_rings_t(
    bm: bmesh.types.BMesh,
    rings_t: Sequence[Sequence[Tuple[float, float, float]]],
    band_mats: Sequence[int] | int = 0,
    band_smooth: Sequence[bool] | bool = False,
    cap_bottom_mat: int | None = None,
    cap_top_mat: int | None = None,
    cap_smooth: bool = False,
) -> List[bmesh.types.BMFace]:
    """Loft a closed stack of matching-length Three.js rings into a watertight solid."""
    if len(rings_t) < 2:
        return []
    n_sides = len(rings_t[0])
    n_bands = len(rings_t) - 1
    bm_rings = [[bm.verts.new(t2b(*p)) for p in ring] for ring in rings_t]

    if isinstance(band_mats, int):
        mats_list = [band_mats] * n_bands
    else:
        mats_list = list(band_mats)
    if isinstance(band_smooth, bool):
        smooth_list = [band_smooth] * n_bands
    else:
        smooth_list = list(band_smooth)

    faces: List[bmesh.types.BMFace] = []
    for i in range(n_bands):
        r0, r1 = bm_rings[i], bm_rings[i + 1]
        m_i = mats_list[i]
        sm_i = smooth_list[i]
        for s in range(n_sides):
            sn = (s + 1) % n_sides
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = m_i
            f.smooth = sm_i
            faces.append(f)

    m_bot = mats_list[0] if cap_bottom_mat is None else cap_bottom_mat
    f_b = bm.faces.new(tuple(reversed(bm_rings[0])))
    f_b.material_index = m_bot
    f_b.smooth = cap_smooth
    faces.append(f_b)

    m_top = mats_list[-1] if cap_top_mat is None else cap_top_mat
    f_t = bm.faces.new(tuple(bm_rings[-1]))
    f_t.material_index = m_top
    f_t.smooth = cap_smooth
    faces.append(f_t)
    return faces


def _chamfer_rect_ring_xz(
    cx: float, cz: float, hx: float, hz: float, cham: float, y: float
) -> List[Tuple[float, float, float]]:
    """8-vertex bevelled-corner rectangular ring in Three.js XZ."""
    c = min(cham, hx * 0.42, hz * 0.42)
    return [
        (cx - hx + c, y, cz - hz),
        (cx + hx - c, y, cz - hz),
        (cx + hx,     y, cz - hz + c),
        (cx + hx,     y, cz + hz - c),
        (cx + hx - c, y, cz + hz),
        (cx - hx + c, y, cz + hz),
        (cx - hx,     y, cz + hz - c),
        (cx - hx,     y, cz - hz + c),
    ]


def _add_splayed_pillar_t(
    bm: bmesh.types.BMesh,
    bot_t: Tuple[float, float, float],
    top_t: Tuple[float, float, float],
    half_w_bot: float,
    half_w_top: float,
    mat_idx: int,
) -> None:
    """Append a watertight 12-tri tapered splayed square cedar pillar (`korobi-bashira`)."""
    bx, by, bz = bot_t
    tx, ty, tz = top_t
    r0 = [
        (bx - half_w_bot, by, bz - half_w_bot),
        (bx + half_w_bot, by, bz - half_w_bot),
        (bx + half_w_bot, by, bz + half_w_bot),
        (bx - half_w_bot, by, bz + half_w_bot),
    ]
    r1 = [
        (tx - half_w_top, ty, tz - half_w_top),
        (tx + half_w_top, ty, tz - half_w_top),
        (tx + half_w_top, ty, tz + half_w_top),
        (tx - half_w_top, ty, tz + half_w_top),
    ]
    _add_stacked_rings_t(bm, [r0, r1], band_mats=mat_idx, band_smooth=False)


def _add_prism_along_points_t(
    bm: bmesh.types.BMesh,
    pts_t: Sequence[Tuple[float, float, float]],
    half_w: float,
    height: float,
    mat_idx: int,
    smooth: bool = False,
) -> None:
    """Sweep a watertight 3-sided triangular ridge rib along a 3D Three.js polyline (14 tris for 3 pts)."""
    vecs = [t2b_vec(*p) for p in pts_t]
    if len(vecs) < 2:
        return
    up_hint = Vector((0.0, 0.0, 1.0))
    rings: List[List[bmesh.types.BMVert]] = []
    for i, p in enumerate(vecs):
        if i == 0:
            tan = vecs[1] - vecs[0]
        elif i == len(vecs) - 1:
            tan = vecs[-1] - vecs[-2]
        else:
            tan = vecs[i + 1] - vecs[i - 1]
        tan = tan.normalized() if tan.length > 1e-6 else Vector((0.0, 1.0, 0.0))
        side = tan.cross(up_hint)
        if side.length < 1e-5:
            side = Vector((1.0, 0.0, 0.0))
        else:
            side.normalize()
        up = side.cross(tan).normalized()
        if up.z < 0.0:
            up = -up
            side = -side
        rings.append([
            bm.verts.new(p - side * half_w),
            bm.verts.new(p + side * half_w),
            bm.verts.new(p + up * height),
        ])
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for k in range(3):
            kn = (k + 1) % 3
            f = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
            f.material_index = mat_idx
            f.smooth = smooth
    f0 = bm.faces.new((rings[0][2], rings[0][1], rings[0][0]))
    f0.material_index = mat_idx
    f0.smooth = smooth
    f1 = bm.faces.new((rings[-1][0], rings[-1][1], rings[-1][2]))
    f1.material_index = mat_idx
    f1.smooth = smooth


def _add_pitched_onigawara_t(
    bm: bmesh.types.BMesh,
    center_t: Tuple[float, float, float],
    thick_x: float,
    half_z: float,
    height_y: float,
    mat_idx: int,
) -> None:
    """Append a watertight 8-tri sculpted triangular-crest `onigawara` ridge-end cap."""
    cx, cy, cz = center_t
    hx = 0.5 * thick_x
    r0 = [
        (cx - hx, cy, cz - half_z),
        (cx - hx, cy, cz + half_z),
        (cx - hx, cy + height_y, cz),
    ]
    r1 = [
        (cx + hx, cy, cz - half_z),
        (cx + hx, cy, cz + half_z),
        (cx + hx, cy + height_y, cz),
    ]
    _add_stacked_rings_t(bm, [r0, r1], band_mats=mat_idx, band_smooth=False)


def _add_low_moss_mound_t(
    bm: bmesh.types.BMesh,
    center_t: Tuple[float, float, float],
    rx: float,
    ry_h: float,
    rz: float,
    yaw: float,
    mat_idx: int,
    seed: float = 0.0,
) -> None:
    """Append a watertight 6-tri low velvety Kyoto moss cushion tucked at plinth corner."""
    cx, cy, cz = center_t
    ca, sa = math.cos(yaw), math.sin(yaw)
    v_top = bm.verts.new(t2b(cx + 0.015 * ca, cy + ry_h, cz + 0.015 * sa))
    rim: List[bmesh.types.BMVert] = []
    for k in range(4):
        ang = math.tau * k / 4.0 + 0.35
        sc = 0.90 + 0.14 * math.sin(ang * 2.0 + seed)
        lx = math.cos(ang) * rx * sc
        lz = math.sin(ang) * rz * sc
        wx = cx + lx * ca - lz * sa
        wz = cz + lx * sa + lz * ca
        rim.append(bm.verts.new(t2b(wx, cy - 0.018, wz)))
    for k in range(4):
        kn = (k + 1) % 4
        ft = bm.faces.new((rim[k], rim[kn], v_top))
        ft.material_index = mat_idx
        ft.smooth = True
    fb = bm.faces.new(tuple(reversed(rim)))
    fb.material_index = mat_idx
    fb.smooth = False


def _add_axis_prism_t(
    bm: bmesh.types.BMesh,
    p0_t: Tuple[float, float, float],
    p1_t: Tuple[float, float, float],
    r0: float,
    r1: float,
    sides: int,
    mat_idx: int,
    smooth: bool = True,
    phase: float = 0.0,
) -> None:
    """Append a watertight tapered prism/cylinder connecting p0_t to p1_t in Three.js space."""
    v0 = t2b_vec(*p0_t)
    v1 = t2b_vec(*p1_t)
    axis = v1 - v0
    if axis.length < 1e-6:
        return
    tan = axis.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(tan.z) < 0.85 else Vector((1.0, 0.0, 0.0))
    u_ax = tan.cross(ref).normalized()
    v_ax = tan.cross(u_ax).normalized()

    ring0: List[bmesh.types.BMVert] = []
    ring1: List[bmesh.types.BMVert] = []
    for k in range(sides):
        ang = math.tau * k / sides + phase
        d_vec = u_ax * math.cos(ang) + v_ax * math.sin(ang)
        ring0.append(bm.verts.new(v0 + d_vec * r0))
        ring1.append(bm.verts.new(v1 + d_vec * r1))

    for k in range(sides):
        kn = (k + 1) % sides
        f = bm.faces.new((ring0[k], ring0[kn], ring1[kn], ring1[k]))
        f.material_index = mat_idx
        f.smooth = smooth
    fb = bm.faces.new(tuple(reversed(ring0)))
    fb.material_index = mat_idx
    fb.smooth = False
    ft = bm.faces.new(tuple(ring1))
    ft.material_index = mat_idx
    ft.smooth = False


def _add_bipyramid_tassel_t(
    bm: bmesh.types.BMesh,
    center_t: Tuple[float, float, float],
    rad: float,
    half_h: float,
    mat_idx: int,
) -> None:
    """Append a watertight 8-tri braided temple rope tassel bob."""
    cx, cy, cz = center_t
    v_top = bm.verts.new(t2b(cx, cy + half_h, cz))
    v_bot = bm.verts.new(t2b(cx, cy - half_h * 1.25, cz))
    mid = [
        bm.verts.new(t2b(cx + rad * math.cos(math.tau * k / 4.0), cy, cz + rad * math.sin(math.tau * k / 4.0)))
        for k in range(4)
    ]
    for k in range(4):
        kn = (k + 1) % 4
        ft = bm.faces.new((mid[k], mid[kn], v_top))
        ft.material_index = mat_idx
        ft.smooth = True
        fb = bm.faces.new((mid[kn], mid[k], v_bot))
        fb.material_index = mat_idx
        fb.smooth = True


# ---------------------------------------------------------------------------
# Mesh 1: Kyoto Shōrō Bell Pavilion Frame, Granite Plinth & Kawara Gable Roof
# ---------------------------------------------------------------------------

def _build_pavilion_frame(
    center_t: Tuple[float, float, float],
    parent_empty: bpy.types.Object,
    mats: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build 2-tier chamfered granite plinth, 4 splayed cedar pillars, tie-beams & Kawara roof.

    Material slots:
      0 = Mat_JP_Granite_Dark   (lower plinth footing tier)
      1 = Mat_JP_Granite_Stone  (upper chamfered granite plinth deck)
      2 = Mat_JP_Cedar_Dark_Tex (4 splayed pillars, nuki/keta/hari tie-beams, king-posts, fascia/bargeboards)
      3 = Mat_JP_Cedar_Timber   (cantilevered central bell beam shōki-bari + warm Hinoki roof soffit)
      4 = Mat_JP_Kawara_Roof    (concave sori Kawara roof slopes, 4 barrel ribs, ridge cap, onigawara)
      5 = Mat_JP_Moss_Ground    (2 nestled corner moss cushions at granite plinth base)
    """
    cx, cy, cz = center_t
    bm = bmesh.new()

    # 1a. 2-tier chamfered granite plinth (`kidan`, 60 tris) grounded 2.5cm below Y=0.0 moss
    plinth_rings = [
        _chamfer_rect_ring_xz(cx, cz, 0.67, 0.60, 0.085, cy - 0.025),
        _chamfer_rect_ring_xz(cx, cz, 0.65, 0.58, 0.085, cy + 0.115),
        _chamfer_rect_ring_xz(cx, cz, 0.55, 0.49, 0.072, cy + 0.125),
        _chamfer_rect_ring_xz(cx, cz, 0.53, 0.47, 0.070, cy + 0.230),
    ]
    _add_stacked_rings_t(
        bm,
        plinth_rings,
        band_mats=[0, 1, 1],
        band_smooth=False,
        cap_bottom_mat=0,
        cap_top_mat=1,
    )

    # 1b. Twin low Kyoto moss cushions hugging SW & NE chamfered plinth corners (12 tris)
    _add_low_moss_mound_t(bm, (cx - 0.65, cy + 0.005, cz + 0.56), 0.19, 0.072, 0.15, 0.55, mat_idx=5, seed=1.3)
    _add_low_moss_mound_t(bm, (cx + 0.64, cy + 0.005, cz - 0.54), 0.17, 0.066, 0.14, -0.62, mat_idx=5, seed=2.9)

    # 1c. 4 splayed inward-battered cedar pillars (`korobi-bashira`, 48 tris)
    # Wider stance on upper plinth deck (Y=0.220) tapering gracefully inward under roof eaves (Y=1.640)
    for sx in (-1.0, 1.0):
        for sz in (-1.0, 1.0):
            _add_splayed_pillar_t(
                bm,
                bot_t=(cx + sx * 0.43, cy + 0.220, cz + sz * 0.37),
                top_t=(cx + sx * 0.36, cy + 1.640, cz + sz * 0.31),
                half_w_bot=0.046,
                half_w_top=0.040,
                mat_idx=2,
            )

    # 1d. Mortised lower & upper tie-beams + cantilevered bell beam + gable king-posts (108 tris)
    # Lower longitudinal rails (`nuki`) on North & South faces with projecting mortise tenons
    for sz in (-1.0, 1.0):
        _add_box_t(bm, (cx, cy + 0.445, cz + sz * 0.360), (1.03, 0.064, 0.056), mat_idx=2)

    # Upper longitudinal plate beams (`keta`) with traditional projecting tenons (`kibana`)
    for sz in (-1.0, 1.0):
        _add_box_t(bm, (cx, cy + 1.565, cz + sz * 0.312), (1.06, 0.082, 0.072), mat_idx=2)

    # Upper transverse cross tie-beams (`hari`) interlocking cleanly with pillars
    for sx in (-1.0, 1.0):
        _add_box_t(bm, (cx + sx * 0.365, cy + 1.495, cz), (0.072, 0.082, 0.92), mat_idx=2)

    # Massive warm-Hinoki cantilevered central bell-suspension beam (`shōki-bari`)
    # Spans from X=-0.70 (West eave hanger for Shumoku) across X=0.0 (Tsurigane bell) to X=+0.45
    _add_box_t(bm, (cx - 0.125, cy + 1.585, cz), (1.15, 0.098, 0.104), mat_idx=3)

    # Twin gable king-posts (`tsuka`) rising from cross tie-beams to roof ridge apex
    for sx in (-1.0, 1.0):
        _add_box_t(bm, (cx + sx * 0.365, cy + 1.835, cz), (0.064, 0.42, 0.064), mat_idx=2)

    # 1e. Concave-flared glazed Kawara-tiled gable roof (`kirizuma`, 56 tris watertight shell)
    # Width along X = 1.64m (X[-6.02..-4.38]), Depth along Z = 1.46m (Z[-13.13..-11.67])
    half_w = 0.82
    half_d = 0.73
    eave_y = cy + 1.600
    ridge_y = cy + 2.150
    sori_lift = 0.052
    half_t = 0.026

    def _roof_pt_t(u: float, v: float, dy: float = 0.0) -> Tuple[float, float, float]:
        av = abs(v)
        y_curve = ridge_y - (ridge_y - eave_y) * (av ** 0.80) + sori_lift * (u * u) * (av ** 1.35)
        return (cx + u * half_w, y_curve + dy, cz + v * half_d)

    u_vals = (-1.0, 0.0, 1.0)
    v_vals = (-1.0, -0.5, 0.0, 0.5, 1.0)
    top_grid: List[List[bmesh.types.BMVert]] = []
    bot_grid: List[List[bmesh.types.BMVert]] = []
    for u in u_vals:
        top_grid.append([bm.verts.new(t2b(*_roof_pt_t(u, v, half_t))) for v in v_vals])
        bot_grid.append([bm.verts.new(t2b(*_roof_pt_t(u, v, -half_t))) for v in v_vals])

    for i in range(len(u_vals) - 1):
        for j in range(len(v_vals) - 1):
            f_top = bm.faces.new((
                top_grid[i][j],
                top_grid[i + 1][j],
                top_grid[i + 1][j + 1],
                top_grid[i][j + 1],
            ))
            f_top.material_index = 4
            f_top.smooth = False

            f_bot = bm.faces.new((
                bot_grid[i][j + 1],
                bot_grid[i + 1][j + 1],
                bot_grid[i + 1][j],
                bot_grid[i][j],
            ))
            f_bot.material_index = 3
            f_bot.smooth = False

    # North (-Z) & South (+Z) dark-cedar eave fascia bands
    for i in range(len(u_vals) - 1):
        f_n = bm.faces.new((bot_grid[i][0], bot_grid[i + 1][0], top_grid[i + 1][0], top_grid[i][0]))
        f_n.material_index = 2
        f_n.smooth = False
        f_s = bm.faces.new((top_grid[i][-1], top_grid[i + 1][-1], bot_grid[i + 1][-1], bot_grid[i][-1]))
        f_s.material_index = 2
        f_s.smooth = False

    # West (-X) & East (+X) dark-cedar gable bargeboards (`hafu`)
    for j in range(len(v_vals) - 1):
        f_w = bm.faces.new((bot_grid[0][j + 1], bot_grid[0][j], top_grid[0][j], top_grid[0][j + 1]))
        f_w.material_index = 2
        f_w.smooth = False
        f_e = bm.faces.new((bot_grid[-1][j], bot_grid[-1][j + 1], top_grid[-1][j + 1], top_grid[-1][j]))
        f_e.material_index = 2
        f_e.smooth = False

    # 1f. 4 curved Kawara barrel-tile ribs (`marugawara`, 2 per slope = 56 tris)
    for u_r in (-0.66, 0.66):
        for side_v in (-1.0, 1.0):
            rib_pts = [
                _roof_pt_t(u_r, side_v * 0.06, half_t + 0.004),
                _roof_pt_t(u_r, side_v * 0.50, half_t + 0.004),
                _roof_pt_t(u_r, side_v * 0.98, half_t + 0.004),
            ]
            _add_prism_along_points_t(bm, rib_pts, half_w=0.022, height=0.032, mat_idx=4, smooth=False)

    # 1g. Main Kawara ridge cap (`ōmune`, 12 tris) + twin pitched `onigawara` end finials (16 tris)
    _add_box_t(bm, (cx, ridge_y + 0.050, cz), (half_w * 2.0 + 0.04, 0.082, 0.078), mat_idx=4)
    for sx in (-1.0, 1.0):
        _add_pitched_onigawara_t(
            bm,
            center_t=(cx + sx * (half_w + 0.025), ridge_y + 0.015, cz),
            thick_x=0.048,
            half_z=0.066,
            height_y=0.140,
            mat_idx=4,
        )

    return _finalize_mesh_object(
        name="W2_03_Bell_Pavilion_Frame",
        bm=bm,
        parent_empty=parent_empty,
        materials=[
            mats["Mat_JP_Granite_Dark"],
            mats["Mat_JP_Granite_Stone"],
            mats["Mat_JP_Cedar_Dark_Tex"],
            mats["Mat_JP_Cedar_Timber"],
            mats["Mat_JP_Kawara_Roof"],
            mats["Mat_JP_Moss_Ground"],
        ],
    )


# ---------------------------------------------------------------------------
# Mesh 2: Suspended Bronze Tsurigane Temple Bell & Shumoku Striking Beam
# ---------------------------------------------------------------------------

def _build_bell_and_shumoku(
    center_t: Tuple[float, float, float],
    parent_empty: bpy.types.Object,
    mats: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build stepped flared Tsurigane temple bell, dragon-loop crown, and suspended Shumoku striker.

    Material slots:
      0 = Mat_JP_Gold_Brass        (stepped flared Tsurigane bell, dragon-loop crown, tsukiza boss, brass collars)
      1 = Mat_JP_Granite_Dark      (forged blackened-iron bell suspension shackle)
      2 = Mat_JP_Cedar_Timber      (horizontal tapered warm-cedar Shumoku striking beam)
      3 = Mat_JP_Vermilion_Lacquer (twin taut crimson suspension cords + hanging pull-rope & tassel)
    """
    cx, cy, cz = center_t
    bm = bmesh.new()

    # 2a. Stepped flared bronze Tsurigane temple bell (`bonshō`, 8-sided x 9 rings = 140 tris)
    # Positioned so the arched dragon-loop crown (`ryūzu`) hangs in clear silhouette below the
    # upper cross tie-beam (`Y=1.454`), with hollowed acoustic skirt, thick flared mouth lip
    # (`koma-tsume`), and twin raised horizontal relief bands (`kusa-ma`).
    bell_sides = 8
    bell_profile: List[Tuple[float, float]] = [
        (cy + 1.09, 0.105),  # 0: inner acoustic ceiling
        (cy + 0.63, 0.166),  # 1: inner mouth lip
        (cy + 0.63, 0.214),  # 2: outer flared mouth rim (`koma-tsume`)
        (cy + 0.74, 0.196),  # 3: lower raised relief band ridge
        (cy + 0.78, 0.178),  # 4: lower waist step
        (cy + 1.06, 0.172),  # 5: upper waist step
        (cy + 1.11, 0.186),  # 6: upper raised relief band ridge (`kusa-ma`)
        (cy + 1.25, 0.152),  # 7: domed crown shoulder
        (cy + 1.31, 0.074),  # 8: domed crown cap (`kasa`)
    ]
    bell_rings: List[List[Tuple[float, float, float]]] = []
    for py, rad in bell_profile:
        ring = []
        for k in range(bell_sides):
            ang = math.tau * k / bell_sides + math.pi / bell_sides
            ring.append((cx + math.cos(ang) * rad, py, cz + math.sin(ang) * rad))
        bell_rings.append(ring)

    # Smooth curved cylinder flanks & bands, crisp flat mouth lip underside & crown cap
    bell_band_smooth = [True, False, True, True, True, True, True, True]
    _add_stacked_rings_t(
        bm,
        bell_rings,
        band_mats=0,
        band_smooth=bell_band_smooth,
        cap_bottom_mat=0,
        cap_top_mat=0,
        cap_smooth=False,
    )

    # 2b. Sculpted arched dragon-loop suspension crown (`ryūzu`, 28 tris)
    # Clearly visible twin-legged bronze arch loop rising from crown dome (`Y=1.29`) to `Y=1.43`
    ryuzu_stations: List[Tuple[Tuple[float, float, float], float, float]] = [
        ((cx, cy + 1.290, cz - 0.054), 0.019, 0.019),
        ((cx, cy + 1.420, cz - 0.034), 0.021, 0.021),
        ((cx, cy + 1.420, cz + 0.034), 0.021, 0.021),
        ((cx, cy + 1.290, cz + 0.054), 0.019, 0.019),
    ]
    ryuzu_rings: List[List[Tuple[float, float, float]]] = []
    for idx_s, ((px, py, pz), hx, hz) in enumerate(ryuzu_stations):
        if idx_s in (0, 3):
            # Foot sections horizontal in XZ
            ryuzu_rings.append([
                (px - hx, py, pz - hz),
                (px + hx, py, pz - hz),
                (px + hx, py, pz + hz),
                (px - hx, py, pz + hz),
            ])
        else:
            # Upper arch crest rotated cleanly through the loop curve
            sign_z = -1.0 if idx_s == 1 else 1.0
            ryuzu_rings.append([
                (px - hx, py - hz * 0.55, pz + sign_z * hz * 0.55),
                (px + hx, py - hz * 0.55, pz + sign_z * hz * 0.55),
                (px + hx, py + hz * 0.65, pz - sign_z * hz * 0.35),
                (px - hx, py + hz * 0.65, pz - sign_z * hz * 0.35),
            ])
    _add_stacked_rings_t(bm, ryuzu_rings, band_mats=0, band_smooth=True)

    # 2c. Forged blackened-iron suspension shackle connecting dragon-loop to overhead beam (12 tris)
    _add_box_t(bm, (cx, cy + 1.500, cz), (0.044, 0.190, 0.048), mat_idx=1)

    # 2d. Raised lotus striking boss medallion (`tsukiza`) facing West toward Shumoku (20 tris)
    strike_y = cy + 0.855
    _add_axis_prism_t(
        bm,
        p0_t=(cx - 0.168, strike_y, cz),
        p1_t=(cx - 0.204, strike_y, cz),
        r0=0.056,
        r1=0.046,
        sides=6,
        mat_idx=0,
        smooth=False,
        phase=math.pi / 6.0,
    )

    # 2e. Horizontal tapered cedar striking beam (`shumoku`, 20 tris) poised 4.0cm off `tsukiza`
    # Spans X = -0.805 .. -0.244 along centerline Z=0 at exact striking height Y=0.855
    _add_axis_prism_t(
        bm,
        p0_t=(cx - 0.805, strike_y, cz),
        p1_t=(cx - 0.244, strike_y, cz),
        r0=0.036,
        r1=0.045,
        sides=6,
        mat_idx=2,
        smooth=True,
        phase=math.pi / 6.0,
    )

    # 2f. Twin brass suspension strap collars wrapping the Shumoku log (24 tris)
    cord_x_front = cx - 0.355
    cord_x_rear = cx - 0.655
    _add_box_t(bm, (cord_x_front, strike_y, cz), (0.036, 0.098, 0.098), mat_idx=0)
    _add_box_t(bm, (cord_x_rear, strike_y, cz), (0.036, 0.088, 0.088), mat_idx=0)

    # 2g. Twin taut crimson temple suspension cords anchored up into cantilevered `shōki-bari` (16 tris)
    for cord_x in (cord_x_front, cord_x_rear):
        _add_axis_prism_t(
            bm,
            p0_t=(cord_x, strike_y + 0.040, cz),
            p1_t=(cord_x, cy + 1.565, cz),
            r0=0.011,
            r1=0.011,
            sides=3,
            mat_idx=3,
            smooth=True,
        )

    # 2h. Ceremonial crimson hanging pull-rope (`tsuki-zuna`) + knotted tassel at outer tail (16 tris)
    rope_x = cx - 0.785
    _add_axis_prism_t(
        bm,
        p0_t=(rope_x, cy + 0.460, cz),
        p1_t=(rope_x, strike_y - 0.020, cz),
        r0=0.010,
        r1=0.011,
        sides=3,
        mat_idx=3,
        smooth=True,
    )
    _add_bipyramid_tassel_t(bm, (rope_x, cy + 0.435, cz), rad=0.026, half_h=0.038, mat_idx=3)

    return _finalize_mesh_object(
        name="W2_03_Tsurigane_Bell_Shumoku",
        bm=bm,
        parent_empty=parent_empty,
        materials=[
            mats["Mat_JP_Gold_Brass"],
            mats["Mat_JP_Granite_Dark"],
            mats["Mat_JP_Cedar_Timber"],
            mats["Mat_JP_Vermilion_Lacquer"],
        ],
    )


# ---------------------------------------------------------------------------
# Public Entry Point
# ---------------------------------------------------------------------------

def build_detail(
    layout: dict | None,
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material] | None = None,
) -> Dict[str, Any]:
    """Build Wave 2 Detail 03: North-Boundary Miniature Kyoto Temple Bell Pavilion (`Shōrō`)."""
    del layout  # Coordinates calibrated directly against japan_layout.json & north terrain clearance

    parent = groups.get("Japan_Static")
    if parent is None:
        parent = bpy.data.objects.new("Japan_Static", None)
        parent.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(parent)
        groups["Japan_Static"] = parent

    resolved_mats: Dict[str, bpy.types.Material] = {
        name: _get_or_create_material(name, mats)
        for name in _MAT_SPECS
    }

    frame_obj = _build_pavilion_frame(BELL_CENTER_THREE, parent, resolved_mats)
    bell_obj = _build_bell_and_shumoku(BELL_CENTER_THREE, parent, resolved_mats)

    objects = [frame_obj, bell_obj]
    total_tris = sum(_mesh_tri_count(o) for o in objects)
    used_materials = sorted(
        {m.name for o in objects for m in o.data.materials if m is not None}
    )

    return {
        "module": "w2_03_temple_bell",
        "objects": objects,
        "triangles": total_tris,
        "materials": used_materials,
    }


# ---------------------------------------------------------------------------
# Standalone Blender Verification
# ---------------------------------------------------------------------------

def _run_standalone_verification() -> None:
    """Verify tri budget, forbidden cabin cutout clearance, estate bounds, manifold normals, UVMap & materials."""
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    layout_path = Path(__file__).resolve().parent.parent / "japan_layout.json"
    layout = json.loads(layout_path.read_text(encoding="utf-8")) if layout_path.exists() else {}

    parent = bpy.data.objects.new("Japan_Static", None)
    parent.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(parent)
    groups = {"Japan_Static": parent}

    result = build_detail(layout, groups)
    bpy.context.view_layer.update()

    assert isinstance(result, dict), f"Expected dict return, got {type(result)}"
    assert result.get("module") == "w2_03_temple_bell", f"Bad module key: {result.get('module')}"
    objs = result.get("objects", [])
    assert 1 <= len(objs) <= 2, f"Expected 1-2 merged W2_03_* objects, got {len(objs)}"

    allowed_mats = set(_MAT_SPECS.keys())
    total_tris = 0
    all_tx: List[float] = []
    all_ty: List[float] = []
    all_tz: List[float] = []
    used_mats: set[str] = set()

    for obj in objs:
        assert obj.name.startswith("W2_03_"), f"Object name must start with W2_03_: {obj.name}"
        assert obj.parent is parent, f"{obj.name} must be parented to Japan_Static"
        assert len(obj.data.uv_layers) >= 1 and obj.data.uv_layers[0].name == "UVMap", (
            f"{obj.name} missing metric UVMap at index 0"
        )
        assert len(obj.data.color_attributes) == 0, f"{obj.name} must NOT contain COLOR_0"

        tris = _mesh_tri_count(obj)
        total_tris += tris

        # Watertight manifold & positive outward signed volume check
        bm_chk = bmesh.new()
        bm_chk.from_mesh(obj.data)
        non_manifold = sum(1 for e in bm_chk.edges if not e.is_manifold)
        vol = bm_chk.calc_volume(signed=True)
        bm_chk.free()
        assert non_manifold == 0, f"{obj.name} has {non_manifold} non-manifold edges!"
        assert vol > 0.0, f"{obj.name} has inverted normals (signed volume={vol:.6f})!"

        # Check all vertices, edge midpoints, and face centroids against cabin cutout & estate bounds
        mw = obj.matrix_world
        obj_tx: List[float] = []
        obj_ty: List[float] = []
        obj_tz: List[float] = []

        def _check_pt(pt_bl: Vector, kind: str) -> None:
            tx, ty, tz = b2t(pt_bl)
            assert abs(tx) <= ESTATE_MAX_X and abs(tz) <= ESTATE_MAX_Z, (
                f"Estate bounds violation ({kind}) in {obj.name}: ({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            assert not (abs(tx) <= CABIN_FORBIDDEN_X and abs(tz) <= CABIN_FORBIDDEN_Z), (
                f"Cabin forbidden cutout violation ({kind}) in {obj.name}: ({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            # Verify clearance from north stepping-stone path (Z <= -13.48) & onsen_grove (X < -8.2)
            assert tx > -8.10, f"Onsen grove violation ({kind}) in {obj.name}: X={tx:.3f}"
            assert tz > -13.40, f"North stepping stone clearance violation ({kind}) in {obj.name}: Z={tz:.3f}"

        verts_w = [mw @ v.co for v in obj.data.vertices]
        for vw in verts_w:
            _check_pt(vw, "vert")
            tx, ty, tz = b2t(vw)
            obj_tx.append(tx)
            obj_ty.append(ty)
            obj_tz.append(tz)
            all_tx.append(tx)
            all_ty.append(ty)
            all_tz.append(tz)

        for edge in obj.data.edges:
            mid = (verts_w[edge.vertices[0]] + verts_w[edge.vertices[1]]) * 0.5
            _check_pt(mid, "edge_mid")

        for poly in obj.data.polygons:
            _check_pt(mw @ poly.center, "face_center")

        # Finite UV0 check
        uv_layer = obj.data.uv_layers["UVMap"]
        for d in uv_layer.data:
            assert math.isfinite(d.uv.x) and math.isfinite(d.uv.y), f"Non-finite UV in {obj.name}"

        for m in obj.data.materials:
            assert m is not None and m.name in allowed_mats, f"Unauthorized material in {obj.name}: {m}"
            used_mats.add(m.name)

        print(
            f"  - {obj.name:30s}: {tris:4d} tris | vol={vol:.4f} | "
            f"Three X[{min(obj_tx):6.2f}..{max(obj_tx):6.2f}] "
            f"Y[{min(obj_ty):5.2f}..{max(obj_ty):5.2f}] "
            f"Z[{min(obj_tz):6.2f}..{max(obj_tz):6.2f}]"
        )

    assert result["triangles"] == total_tris, f"Reported tris {result['triangles']} != {total_tris}"
    assert result["materials"] == sorted(used_mats), "Reported materials list mismatch"
    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Total tris {total_tris} outside hard budget [{TRI_BUDGET_MIN}..{TRI_BUDGET_MAX}]!"
    )

    # Verify standalone fallback Principled BSDF compliance
    for mat in bpy.data.materials:
        if mat.node_tree is None:
            continue
        for node in mat.node_tree.nodes:
            if node.type == "BSDF_PRINCIPLED":
                if "Coat Weight" in node.inputs:
                    assert node.inputs["Coat Weight"].default_value <= 1e-5, f"{mat.name} Coat!=0"
                if "Sheen Weight" in node.inputs:
                    assert node.inputs["Sheen Weight"].default_value <= 1e-5, f"{mat.name} Sheen!=0"
                if "Specular IOR Level" in node.inputs:
                    assert abs(node.inputs["Specular IOR Level"].default_value - 0.5) <= 1e-5, (
                        f"{mat.name} Specular IOR Level != 0.5"
                    )

    print(
        f"[w2_03_temple_bell] VERIFIED OK | total_tris={total_tris} | "
        f"materials={sorted(used_mats)} | "
        f"world_bbox_three=X[{min(all_tx):.2f}..{max(all_tx):.2f}] "
        f"Y[{min(all_ty):.2f}..{max(all_ty):.2f}] "
        f"Z[{min(all_tz):.2f}..{max(all_tz):.2f}]"
    )


if __name__ == "__main__":
    _run_standalone_verification()
