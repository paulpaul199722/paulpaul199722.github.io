#!/usr/bin/env python3
"""Wave 2 Detail 02: Kyoto Koi Pond Stone Good-Luck Frogs (Kaeru) & Owls (Fukuro).

Sculpts 4 restrained, hand-chiseled Japanese granite lucky garden statues
paired with miniature mossy stone pedestals nestled along 4 open shore corners
of the Koi Pond (`Y ≈ 0.0..0.04`), avoiding the Taiko-bashi arch bridge
(`X=[8.2..11.8], Z=4.8`), Tea Pavilion (`[13.4, 5.2]`), North waterwheel zone
(`Z=[1.0..2.3]`), `detail_08_koi_flora.py`, stepping stones, lanterns, and the
central Nordic Cabin forbidden zone (`X[-8.15..8.15] x Z[-7.65..7.65]`):

1. `W2_02_Kaeru_Frogs`:
   Two seated Kyoto *Kaeru* frogs (`Kaeru_West` at `(8.54, 0.0, 7.36)`,
   `Kaeru_SE` at `(14.65, 0.0, 8.58)`) featuring plump upturned torsos,
   broad rounded snouts, domed craniums, rounded bulging eye ridges with dark
   granite pupils, bent squatting hind legs, planted forelegs, a modest
   auspicious red cloth bib on the West frog, and miniature mossy river-stone
   pedestals.
2. `W2_02_Fukuro_Owls`:
   Two round lucky *Fukurō* owls (`Fukuro_SW` at `(10.58, 0.0, 8.92)`,
   `Fukuro_East` at `(15.82, 0.0, 3.06)`) featuring plump egg-shaped bodies,
   domed crowns, stepped chest/belly breastplate relief, folded dark-granite
   wing silhouettes, angled ear feather tufts, flush circular eye orbits with
   dark granite pupils, chiseled beaks, a modest auspicious red cloth bib on
   the SW owl, and miniature mossy river-stone pedestals.

Coordinate contract:
  Canonical Three.js (+X right, +Y up, +Z front) -> Blender (+X right, -Z front, +Y up):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict:
"""

from __future__ import annotations

import math
from collections import deque
from typing import Any, Dict, List, Optional, Sequence, Tuple

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Spatial Guard & Canonical Placement Constants (Three.js +X, +Y up, +Z)
# ---------------------------------------------------------------------------

CUTOUT_FORBID_X = 8.15
CUTOUT_FORBID_Z = 7.65
ESTATE_BOUNDS_X = 17.40
ESTATE_BOUNDS_Z = 16.40

# Only reuse canonical Mat_JP_* materials (ZERO Coat/Sheen/Spec extensions, ZERO COLOR_0)
_MATERIAL_SPECS: Dict[str, Tuple[str, float, float]] = {
    "Mat_JP_Granite_Stone": ("#6b706a", 0.78, 0.02),
    "Mat_JP_Granite_Dark": ("#3d4247", 0.78, 0.02),
    "Mat_JP_Moss_Ground": ("#3e6b36", 0.90, 0.00),
    "Mat_JP_Cloth_Red": ("#a82422", 0.90, 0.00),
}

_MATERIAL_ALIASES: Dict[str, Tuple[str, ...]] = {
    "Mat_JP_Granite_Stone": ("granite_stone", "stone_mossy"),
    "Mat_JP_Granite_Dark": ("granite_dark", "basalt_dark"),
    "Mat_JP_Moss_Ground": ("moss_ground",),
    "Mat_JP_Cloth_Red": ("cloth_red",),
}

# Canonical metric UV0 tile rates matching details/__init__.py & build_japan_landmarks.py
_METRIC_UV_RATES: Dict[str, float] = {
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Cloth_Red": 1.00,
}


# ---------------------------------------------------------------------------
# Coordinate, Material & Manifold BMesh Helpers
# ---------------------------------------------------------------------------


def _t2b(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def _yaw_toward_three(pos_xz: Tuple[float, float], target_xz: Tuple[float, float]) -> float:
    """Return Blender Z-axis rotation aligning local +Y gaze toward Three.js target XZ."""
    dx_bl = target_xz[0] - pos_xz[0]
    dy_bl = -(target_xz[1] - pos_xz[1])
    return math.atan2(-dx_bl, dy_bl)


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_str: str) -> Tuple[float, float, float, float]:
    s = hex_str.strip().lstrip("#")
    return (
        _srgb_to_linear(int(s[0:2], 16) / 255.0),
        _srgb_to_linear(int(s[2:4], 16) / 255.0),
        _srgb_to_linear(int(s[4:6], 16) / 255.0),
        1.0,
    )


def _resolve_materials(mats: Optional[Dict[str, Any]]) -> Dict[str, bpy.types.Material]:
    """Reuse existing Mat_JP_* materials or create lean Principled BSDF fallbacks."""
    passed = mats if isinstance(mats, dict) else {}
    resolved: Dict[str, bpy.types.Material] = {}

    for name, (hex_col, rough, metal) in _MATERIAL_SPECS.items():
        mat = passed.get(name)
        if not isinstance(mat, bpy.types.Material):
            mat = bpy.data.materials.get(name)
        if not isinstance(mat, bpy.types.Material):
            for alias in _MATERIAL_ALIASES.get(name, ()):
                cand = passed.get(alias)
                if isinstance(cand, bpy.types.Material):
                    mat = cand
                    break

        if not isinstance(mat, bpy.types.Material):
            mat = bpy.data.materials.new(name=name)
            mat.use_backface_culling = True
            if mat.node_tree is None:
                mat.use_nodes = True
            nt = mat.node_tree
            nt.nodes.clear()
            out = nt.nodes.new("ShaderNodeOutputMaterial")
            out.location = (320, 0)
            bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
            bsdf.location = (20, 0)
            rgba = _hex_to_linear_rgba(hex_col)
            bsdf.inputs["Base Color"].default_value = rgba
            bsdf.inputs["Roughness"].default_value = float(rough)
            bsdf.inputs["Metallic"].default_value = float(metal)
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
            mat.roughness = float(rough)
            mat.metallic = float(metal)

        resolved[name] = mat

    return resolved


def _signed_volume(faces: Sequence[bmesh.types.BMFace]) -> float:
    """Compute signed volume of a closed face shell in local coordinates."""
    vol = 0.0
    for f in faces:
        vs = f.verts
        if len(vs) < 3:
            continue
        v0 = vs[0].co
        for i in range(1, len(vs) - 1):
            vol += v0.dot(vs[i].co.cross(vs[i + 1].co)) / 6.0
    return vol


def _enforce_outward_shell(bm: bmesh.types.BMesh, faces: Sequence[bmesh.types.BMFace]) -> None:
    """Guarantee consistent outward-facing normals on a closed manifold shell."""
    if not faces:
        return
    bmesh.ops.recalc_face_normals(bm, faces=list(faces))
    bm.normal_update()
    if _signed_volume(faces) < 0.0:
        bmesh.ops.reverse_faces(bm, faces=list(faces))
        bm.normal_update()


def _make_xform(origin_bl: Vector, yaw_bl: float, scale: float = 1.0) -> Matrix:
    """Build rigid+uniform-scale local-to-world matrix at Blender origin."""
    rot = Euler((0.0, 0.0, yaw_bl), "XYZ").to_matrix().to_4x4()
    scl = Matrix.Scale(scale, 4)
    return Matrix.Translation(origin_bl) @ rot @ scl


def _append_closed_loft(
    bm: bmesh.types.BMesh,
    xform: Matrix,
    rings_local: Sequence[Sequence[Vector]],
    mat_idx: int,
    cap_bot: bool = True,
    cap_top: bool = True,
    top_apex_local: Optional[Vector] = None,
    bot_apex_local: Optional[Vector] = None,
) -> List[bmesh.types.BMFace]:
    """Append a triangulated watertight manifold loft with optional domed caps."""
    bm_rings: List[List[bmesh.types.BMVert]] = [
        [bm.verts.new(xform @ p) for p in ring] for ring in rings_local
    ]
    sides = len(bm_rings[0])
    faces: List[bmesh.types.BMFace] = []

    for ri in range(len(bm_rings) - 1):
        r0, r1 = bm_rings[ri], bm_rings[ri + 1]
        for s in range(sides):
            sn = (s + 1) % sides
            faces.append(bm.faces.new((r0[s], r0[sn], r1[sn])))
            faces.append(bm.faces.new((r0[s], r1[sn], r1[s])))

    if bot_apex_local is not None:
        v_bot = bm.verts.new(xform @ bot_apex_local)
        r_b = bm_rings[0]
        for s in range(sides):
            sn = (s + 1) % sides
            faces.append(bm.faces.new((v_bot, r_b[sn], r_b[s])))
    elif cap_bot:
        r_b = bm_rings[0]
        for s in range(1, sides - 1):
            faces.append(bm.faces.new((r_b[0], r_b[s + 1], r_b[s])))

    if top_apex_local is not None:
        v_top = bm.verts.new(xform @ top_apex_local)
        r_t = bm_rings[-1]
        for s in range(sides):
            sn = (s + 1) % sides
            faces.append(bm.faces.new((r_t[s], r_t[sn], v_top)))
    elif cap_top:
        r_t = bm_rings[-1]
        for s in range(1, sides - 1):
            faces.append(bm.faces.new((r_t[0], r_t[s], r_t[s + 1])))

    for f in faces:
        f.material_index = mat_idx
    _enforce_outward_shell(bm, faces)
    return faces


def _append_pyramid(
    bm: bmesh.types.BMesh,
    xform: Matrix,
    base_ring_local: Sequence[Vector],
    apex_local: Vector,
    mat_idx: int,
) -> List[bmesh.types.BMFace]:
    """Append a watertight polygonal pyramid with triangulated base cap."""
    bverts = [bm.verts.new(xform @ p) for p in base_ring_local]
    vapex = bm.verts.new(xform @ apex_local)
    sides = len(bverts)
    faces: List[bmesh.types.BMFace] = []

    for s in range(sides):
        sn = (s + 1) % sides
        faces.append(bm.faces.new((bverts[s], bverts[sn], vapex)))
    for s in range(1, sides - 1):
        faces.append(bm.faces.new((bverts[0], bverts[s + 1], bverts[s])))

    for f in faces:
        f.material_index = mat_idx
    _enforce_outward_shell(bm, faces)
    return faces


def _append_bipyramid(
    bm: bmesh.types.BMesh,
    xform: Matrix,
    ring_local: Sequence[Vector],
    back_apex_local: Vector,
    front_apex_local: Vector,
    back_mat_idx: int,
    front_mat_idx: int,
) -> List[bmesh.types.BMFace]:
    """Append a closed faceted dome/gem with separate back/front materials."""
    rverts = [bm.verts.new(xform @ p) for p in ring_local]
    vback = bm.verts.new(xform @ back_apex_local)
    vfront = bm.verts.new(xform @ front_apex_local)
    sides = len(rverts)
    faces: List[bmesh.types.BMFace] = []

    for s in range(sides):
        sn = (s + 1) % sides
        fb = bm.faces.new((vback, rverts[sn], rverts[s]))
        fb.material_index = back_mat_idx
        ff = bm.faces.new((rverts[s], rverts[sn], vfront))
        ff.material_index = front_mat_idx
        faces.extend((fb, ff))

    _enforce_outward_shell(bm, faces)
    return faces


# ---------------------------------------------------------------------------
# Miniature Mossy Stone Pedestal (30 tris each: 16 stone + 14 domed moss pillow)
# ---------------------------------------------------------------------------


def _append_mossy_pedestal(
    bm: bmesh.types.BMesh,
    xform: Matrix,
    ped_rx: float,
    ped_ry: float,
    ped_top_z: float,
    seed: int,
    stone_mat_idx: int,
    moss_mat_idx: int,
) -> None:
    """Append a low hand-hewn river-stone pedestal + soft domed moss cushion."""
    # 1. Tapered 5-sided hand-cleft granite river-stone slab (16 tris)
    bot_z = -0.016
    bot_ring: List[Vector] = []
    top_ring: List[Vector] = []
    for k in range(5):
        ang = math.tau * k / 5.0 + 0.18 * seed
        mod = 0.90 + 0.16 * math.sin(ang * 2.0 + seed * 1.7)
        bx = math.cos(ang) * ped_rx * mod * 1.08
        by = math.sin(ang) * ped_ry * mod * 1.08
        tx = math.cos(ang) * ped_rx * mod * 0.90
        ty = math.sin(ang) * ped_ry * mod * 0.90
        bot_ring.append(Vector((bx, by, bot_z)))
        top_ring.append(Vector((tx, ty, ped_top_z)))
    _append_closed_loft(bm, xform, [bot_ring, top_ring], stone_mat_idx)

    # 2. Soft domed 4-sided moss pillow hugging the pedestal shoulder (14 tris)
    moss_yaw = 0.62 if (seed % 2 == 0) else -0.68
    mx_c = math.sin(moss_yaw) * ped_rx * 0.64
    my_c = math.cos(moss_yaw) * ped_ry * 0.68
    mrx = ped_rx * 0.56
    mry = ped_ry * 0.42
    ca, sa = math.cos(moss_yaw), math.sin(moss_yaw)

    def _moss_pt(lx: float, ly: float, lz: float) -> Vector:
        return Vector((mx_c + lx * ca - ly * sa, my_c + lx * sa + ly * ca, lz))

    m_bot = [
        _moss_pt(mrx, 0.0, bot_z + 0.002),
        _moss_pt(0.0, mry, bot_z + 0.002),
        _moss_pt(-mrx, 0.0, bot_z + 0.002),
        _moss_pt(0.0, -mry, bot_z + 0.002),
    ]
    m_mid = [
        _moss_pt(mrx * 0.68, 0.0, ped_top_z - 0.008),
        _moss_pt(0.0, mry * 0.68, ped_top_z - 0.006),
        _moss_pt(-mrx * 0.68, 0.0, ped_top_z - 0.008),
        _moss_pt(0.0, -mry * 0.68, ped_top_z - 0.004),
    ]
    _append_closed_loft(
        bm,
        xform,
        [m_bot, m_mid],
        moss_mat_idx,
        cap_top=False,
        top_apex_local=_moss_pt(0.0, 0.0, ped_top_z + 0.004),
    )


# ---------------------------------------------------------------------------
# Sculpted Seated Frog (`Kaeru`)
# ---------------------------------------------------------------------------


def _append_kaeru_frog(
    bm: bmesh.types.BMesh,
    center_three: Tuple[float, float, float],
    look_three_xz: Tuple[float, float],
    scale: float,
    seed: int,
    mat_idx_map: Dict[str, int],
    has_red_collar: bool = True,
) -> None:
    """Sculpt a seated Kyoto stone Kaeru frog on a miniature mossy stone pedestal."""
    cx, cy, cz = center_three
    origin_bl = _t2b(cx, cy, cz)
    yaw_bl = _yaw_toward_three((cx, cz), look_three_xz)
    xform = _make_xform(origin_bl, yaw_bl, scale=scale)

    m_stone = mat_idx_map["Mat_JP_Granite_Stone"]
    m_dark = mat_idx_map["Mat_JP_Granite_Dark"]
    m_moss = mat_idx_map["Mat_JP_Moss_Ground"]
    m_red = mat_idx_map["Mat_JP_Cloth_Red"]

    ped_z = 0.036
    _append_mossy_pedestal(bm, xform, 0.146, 0.142, ped_z, seed=seed, stone_mat_idx=m_dark, moss_mat_idx=m_moss)

    # 1. Unified plump seated torso + upturned frog snout + rounded cranium dome (38 tris)
    torso_stations = (
        (-0.012, ped_z - 0.006, 0.064, 0.056, 0.058, 0.000),
        (0.004, ped_z + 0.044, 0.078, 0.070, 0.066, 0.004),
        (0.032, ped_z + 0.100, 0.072, 0.064, 0.050, 0.015),
        (0.022, ped_z + 0.142, 0.046, 0.040, 0.036, 0.005),
    )
    torso_rings: List[List[Vector]] = []
    for yc, zc, rx, ry_f, ry_b, sb in torso_stations:
        torso_rings.append([
            Vector((0.0, yc + ry_f + sb, zc)),
            Vector((-rx * 0.92, yc + ry_f * 0.22, zc)),
            Vector((-rx * 0.68, yc - ry_b, zc)),
            Vector((rx * 0.68, yc - ry_b, zc)),
            Vector((rx * 0.92, yc + ry_f * 0.22, zc)),
        ])
    _append_closed_loft(
        bm,
        xform,
        torso_rings,
        m_stone,
        cap_top=False,
        top_apex_local=Vector((0.0, 0.022, ped_z + 0.156)),
    )

    # 2. Twin rounded bulging upper frog eye domes + dark carved pupil beads (2 * 14 = 28 tris)
    for side in (-1.0, 1.0):
        ex = side * 0.033
        ey = 0.045
        ez = ped_z + 0.144
        eye_ring = [
            Vector((ex + side * 0.020, ey, ez)),
            Vector((ex, ey + 0.022, ez)),
            Vector((ex - side * 0.018, ey, ez)),
            Vector((ex, ey - 0.020, ez)),
        ]
        if side < 0.0:
            eye_ring.reverse()
        _append_bipyramid(
            bm,
            xform,
            eye_ring,
            back_apex_local=Vector((ex, ey, ez - 0.016)),
            front_apex_local=Vector((ex + side * 0.002, ey + 0.005, ez + 0.017)),
            back_mat_idx=m_stone,
            front_mat_idx=m_stone,
        )
        # Dark granite forward-outer pupil gem
        px = ex + side * 0.006
        py = ey + 0.014
        pz = ez + 0.005
        p_ring = [
            Vector((px, py, pz + 0.009)),
            Vector((px - 0.009, py, pz)),
            Vector((px, py, pz - 0.009)),
            Vector((px + 0.009, py, pz)),
        ]
        _append_pyramid(bm, xform, p_ring, Vector((px + side * 0.003, py + 0.011, pz)), m_dark)

    # 3. Squatting folded hind legs: buried hip apex -> plump bent knee -> planted foot (2 * 14 = 28 tris)
    for side in (-1.0, 1.0):
        hip_apex = Vector((side * 0.044, -0.026, ped_z + 0.042))
        kx, ky, kz = side * 0.082, 0.020, ped_z + 0.042
        knee_ring = [
            Vector((kx, ky + 0.028, kz - 0.002)),
            Vector((kx - 0.018, ky, kz + 0.005)),
            Vector((kx, ky - 0.024, kz + 0.006)),
            Vector((kx + 0.018, ky, kz + 0.005)),
        ]
        fx, fy, fz = side * 0.080, 0.054, ped_z + 0.001
        foot_ring = [
            Vector((fx, fy + 0.032, fz)),
            Vector((fx - 0.020, fy, fz)),
            Vector((fx, fy - 0.028, fz)),
            Vector((fx + 0.020, fy, fz)),
        ]
        _append_closed_loft(
            bm,
            xform,
            [knee_ring, foot_ring],
            m_stone,
            cap_bot=False,
            bot_apex_local=hip_apex,
        )

    # 4. Short front forelegs bracing the chest onto the pedestal (2 * 8 = 16 tris)
    for side in (-1.0, 1.0):
        sh_c = Vector((side * 0.046, 0.044, ped_z + 0.070))
        paw_c = Vector((side * 0.044, 0.072, ped_z - 0.002))
        arm_rings = []
        for ctr, rad in ((sh_c, 0.016), (paw_c, 0.017)):
            arm_rings.append([
                ctr + Vector((math.cos(math.tau * k / 3.0) * rad, math.sin(math.tau * k / 3.0) * rad, 0.0))
                for k in range(3)
            ])
        _append_closed_loft(bm, xform, arm_rings, m_stone)

    # 5. Clean non-clipping auspicious red cloth bib nestled cleanly in front of the throat (12 tris)
    if has_red_collar:
        bib_top = [
            Vector((0.0, 0.114, ped_z + 0.091)),
            Vector((-0.050, 0.072, ped_z + 0.093)),
            Vector((0.0, 0.052, ped_z + 0.093)),
            Vector((0.050, 0.072, ped_z + 0.093)),
        ]
        bib_bot = [
            Vector((0.0, 0.103, ped_z + 0.063)),
            Vector((-0.046, 0.065, ped_z + 0.073)),
            Vector((0.0, 0.048, ped_z + 0.073)),
            Vector((0.046, 0.065, ped_z + 0.073)),
        ]
        _append_closed_loft(bm, xform, [bib_bot, bib_top], m_red)


# ---------------------------------------------------------------------------
# Sculpted Round Lucky Owl (`Fukurō`)
# ---------------------------------------------------------------------------


def _append_fukuro_owl(
    bm: bmesh.types.BMesh,
    center_three: Tuple[float, float, float],
    look_three_xz: Tuple[float, float],
    scale: float,
    seed: int,
    mat_idx_map: Dict[str, int],
    has_red_collar: bool = True,
) -> None:
    """Sculpt a round chubby Kyoto stone Fukuro owl on a miniature mossy pedestal."""
    cx, cy, cz = center_three
    origin_bl = _t2b(cx, cy, cz)
    yaw_bl = _yaw_toward_three((cx, cz), look_three_xz)
    xform = _make_xform(origin_bl, yaw_bl, scale=scale)

    m_stone = mat_idx_map["Mat_JP_Granite_Stone"]
    m_dark = mat_idx_map["Mat_JP_Granite_Dark"]
    m_moss = mat_idx_map["Mat_JP_Moss_Ground"]
    m_red = mat_idx_map["Mat_JP_Cloth_Red"]

    ped_z = 0.036
    _append_mossy_pedestal(bm, xform, 0.144, 0.140, ped_z, seed=seed, stone_mat_idx=m_dark, moss_mat_idx=m_moss)

    # 1. Plump egg-shaped torso + softly domed head crown (6-gon, 4 stations + apex = 46 tris)
    body_stations = (
        (ped_z - 0.006, 0.052, 0.050),
        (ped_z + 0.062, 0.076, 0.070),
        (ped_z + 0.138, 0.068, 0.062),
        (ped_z + 0.192, 0.048, 0.044),
    )
    body_rings: List[List[Vector]] = []
    for zb, rx, ry in body_stations:
        body_rings.append([
            Vector((math.cos(math.tau * k / 6.0) * rx, math.sin(math.tau * k / 6.0) * ry, zb))
            for k in range(6)
        ])
    _append_closed_loft(
        bm,
        xform,
        body_rings,
        m_stone,
        cap_top=False,
        top_apex_local=Vector((0.0, 0.0, ped_z + 0.208)),
    )

    # 2. Tapered sculpted chest/belly layered breastplate relief (14 tris)
    chest_bot = [
        Vector((0.0, 0.074, ped_z + 0.014)),
        Vector((-0.040, 0.048, ped_z + 0.018)),
        Vector((0.0, 0.032, ped_z + 0.018)),
        Vector((0.040, 0.048, ped_z + 0.018)),
    ]
    chest_mid = [
        Vector((0.0, 0.084, ped_z + 0.064)),
        Vector((-0.046, 0.054, ped_z + 0.066)),
        Vector((0.0, 0.034, ped_z + 0.066)),
        Vector((0.046, 0.054, ped_z + 0.066)),
    ]
    _append_closed_loft(
        bm,
        xform,
        [chest_bot, chest_mid],
        m_stone,
        cap_top=False,
        top_apex_local=Vector((0.0, 0.056, ped_z + 0.122)),
    )

    # 3. Folded side wing reliefs hugging left/right flanks (Mat_JP_Granite_Dark, 2 * 8 = 16 tris)
    for side in (-1.0, 1.0):
        wing_ring = [
            Vector((side * 0.068, 0.018, ped_z + 0.118)),
            Vector((side * 0.060, -0.026, ped_z + 0.114)),
            Vector((side * 0.062, -0.044, ped_z + 0.046)),
            Vector((side * 0.074, 0.016, ped_z + 0.048)),
        ]
        _append_bipyramid(
            bm,
            xform,
            wing_ring,
            back_apex_local=Vector((side * 0.050, -0.010, ped_z + 0.082)),
            front_apex_local=Vector((side * 0.088, -0.014, ped_z + 0.076)),
            back_mat_idx=m_dark,
            front_mat_idx=m_dark,
        )

    # 4. Twin angled ear feather tufts (`耳羽冠`, 2 * 6 = 12 tris)
    for side in (-1.0, 1.0):
        ex = side * 0.040
        ez = ped_z + 0.180
        ear_base = [
            Vector((ex + side * 0.014, 0.014, ez - 0.006)),
            Vector((ex - side * 0.014, 0.016, ez + 0.006)),
            Vector((ex - side * 0.010, -0.018, ez + 0.002)),
            Vector((ex + side * 0.014, -0.016, ez - 0.006)),
        ]
        ear_tip = Vector((ex + side * 0.026, -0.010, ped_z + 0.230))
        _append_pyramid(bm, xform, ear_base, ear_tip, m_stone)

    # 5. Twin flush circular eye orbits (`圓眼眶`) + dark pupils (2 * 18 = 36 tris)
    for side in (-1.0, 1.0):
        e_ctr = Vector((side * 0.029, 0.052, ped_z + 0.152))
        yaw_e = side * math.radians(-18.0)
        ce, se = math.cos(yaw_e), math.sin(yaw_e)

        def _eye_pt(lx: float, ly: float, lz: float) -> Vector:
            return e_ctr + Vector((lx * ce - ly * se, lx * se + ly * ce, lz))

        # Flush 5-gon stone rim bevel -> recessed/convex dark pupil (18 tris per eye)
        r_outer = 0.025
        r_inner = 0.013
        v_pup = bm.verts.new(xform @ _eye_pt(0.0, 0.011, 0.0))
        ring_out = [
            bm.verts.new(xform @ _eye_pt(math.cos(math.tau * k / 5.0) * r_outer, -0.004, math.sin(math.tau * k / 5.0) * r_outer))
            for k in range(5)
        ]
        ring_in = [
            bm.verts.new(xform @ _eye_pt(math.cos(math.tau * k / 5.0) * r_inner, 0.007, math.sin(math.tau * k / 5.0) * r_inner))
            for k in range(5)
        ]
        e_faces: List[bmesh.types.BMFace] = []
        # 3-tri back cap buried inside head
        for s in range(1, 4):
            fb = bm.faces.new((ring_out[0], ring_out[s + 1], ring_out[s]))
            fb.material_index = m_stone
            e_faces.append(fb)
        for k in range(5):
            kn = (k + 1) % 5
            f1 = bm.faces.new((ring_out[k], ring_in[kn], ring_out[kn]))
            f1.material_index = m_stone
            f2 = bm.faces.new((ring_out[k], ring_in[k], ring_in[kn]))
            f2.material_index = m_stone
            fp = bm.faces.new((ring_in[k], v_pup, ring_in[kn]))
            fp.material_index = m_dark
            e_faces.extend((f1, f2, fp))
        _enforce_outward_shell(bm, e_faces)

    # 6. Chiseled triangular beak nestled between the eyes (6 tris)
    beak_base = [
        Vector((0.0, 0.056, ped_z + 0.146)),
        Vector((-0.012, 0.058, ped_z + 0.136)),
        Vector((0.0, 0.062, ped_z + 0.123)),
        Vector((0.012, 0.058, ped_z + 0.136)),
    ]
    _append_pyramid(bm, xform, beak_base, Vector((0.0, 0.080, ped_z + 0.132)), m_dark)

    # 7. Graceful thin draped auspicious red cloth bib hugging the upper chest (12 tris)
    if has_red_collar:
        col_top = [
            Vector((0.0, 0.068, ped_z + 0.124)),
            Vector((-0.036, 0.052, ped_z + 0.128)),
            Vector((0.0, 0.036, ped_z + 0.128)),
            Vector((0.036, 0.052, ped_z + 0.128)),
        ]
        col_bot = [
            Vector((0.0, 0.079, ped_z + 0.088)),
            Vector((-0.034, 0.054, ped_z + 0.106)),
            Vector((0.0, 0.038, ped_z + 0.106)),
            Vector((0.034, 0.054, ped_z + 0.106)),
        ]
        _append_closed_loft(bm, xform, [col_bot, col_top], m_red)


# ---------------------------------------------------------------------------
# Metric UV0 & Mesh Finalization
# ---------------------------------------------------------------------------


def _apply_metric_uv(mesh: bpy.types.Mesh) -> None:
    """Assign clean world-space metric box-projected UV0 (`UVMap`) proportional to meters."""
    uv_layer = mesh.uv_layers.get("UVMap") or mesh.uv_layers.new(name="UVMap")
    uv_layer.active_render = True
    mesh.uv_layers.active = uv_layer

    mat_rates = [
        _METRIC_UV_RATES.get(m.name if m is not None else "", 0.70)
        for m in mesh.materials
    ]
    verts = mesh.vertices
    for poly in mesh.polygons:
        mi = poly.material_index
        rate = mat_rates[mi] if 0 <= mi < len(mat_rates) else 0.70
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for li in poly.loop_indices:
            co = verts[mesh.loops[li].vertex_index].co
            if nz >= nx and nz >= ny:
                u, v = co.x * rate, co.y * rate
            elif nx >= ny:
                u, v = co.y * rate, co.z * rate
            else:
                u, v = co.x * rate, co.z * rate
            uv_layer.data[li].uv = (float(u), float(v))


def _finalize_mesh_object(
    name: str,
    bm: bmesh.types.BMesh,
    parent_empty: bpy.types.Object,
    materials: Sequence[bpy.types.Material],
) -> bpy.types.Object:
    """Convert BMesh into a clean UV0-mapped Blender Object parented to Japan_Static."""
    existing_obj = bpy.data.objects.get(name)
    if existing_obj is not None:
        bpy.data.objects.remove(existing_obj, do_unlink=True)
    existing_mesh = bpy.data.meshes.get(name)
    if existing_mesh is not None and existing_mesh.users == 0:
        bpy.data.meshes.remove(existing_mesh)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)

    # Guarantee ZERO COLOR_0 / vertex color attributes on textured granite & moss meshes
    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])

    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
        _apply_metric_uv(mesh)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    col = bpy.context.scene.collection
    if obj.name not in col.objects:
        col.objects.link(obj)
    obj.parent = parent_empty
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


def _count_mesh_tris(obj: bpy.types.Object) -> int:
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> dict:
    """Build 4 carved granite Kaeru frogs & Fukuro owls around the Koi Pond shore.

    Args:
        layout: Optional `japan_layout.json` dictionary.
        groups: Canonical Blender group empties dict (`groups["Japan_Static"]`).
        mats: Optional dictionary of prebuilt `bpy.types.Material` objects.

    Returns:
        Contract dictionary:
        `{"module": "w2_02_stone_critters", "objects": [...], "triangles": total_tris, "materials": [...]}`
    """
    _ = layout
    parent_empty = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if parent_empty is None:
        parent_empty = bpy.data.objects.get("Japan_Static")
    if parent_empty is None:
        parent_empty = bpy.data.objects.new("Japan_Static", None)
        bpy.context.scene.collection.objects.link(parent_empty)

    mats_resolved = _resolve_materials(mats)
    mat_list = [
        mats_resolved["Mat_JP_Granite_Stone"],
        mats_resolved["Mat_JP_Granite_Dark"],
        mats_resolved["Mat_JP_Moss_Ground"],
        mats_resolved["Mat_JP_Cloth_Red"],
    ]
    mat_idx_map = {name: i for i, name in enumerate(_MATERIAL_SPECS)}

    # 1. Two Seated Kyoto Stone Frogs (`Kaeru`) — West & South-East pond banks
    bm_frogs = bmesh.new()
    _append_kaeru_frog(
        bm=bm_frogs,
        center_three=(8.54, 0.0, 7.36),
        look_three_xz=(10.60, 5.20),
        scale=1.04,
        seed=201,
        mat_idx_map=mat_idx_map,
        has_red_collar=True,
    )
    _append_kaeru_frog(
        bm=bm_frogs,
        center_three=(14.65, 0.0, 8.58),
        look_three_xz=(12.10, 5.20),
        scale=0.96,
        seed=202,
        mat_idx_map=mat_idx_map,
        has_red_collar=False,
    )
    frogs_obj = _finalize_mesh_object("W2_02_Kaeru_Frogs", bm_frogs, parent_empty, mat_list)

    # 2. Two Round Lucky Stone Owls (`Fukuro`) — South-West & East pond banks
    bm_owls = bmesh.new()
    _append_fukuro_owl(
        bm=bm_owls,
        center_three=(10.58, 0.0, 8.92),
        look_three_xz=(10.80, 5.40),
        scale=1.03,
        seed=203,
        mat_idx_map=mat_idx_map,
        has_red_collar=True,
    )
    _append_fukuro_owl(
        bm=bm_owls,
        center_three=(15.82, 0.0, 3.06),
        look_three_xz=(12.20, 2.20),
        scale=0.95,
        seed=204,
        mat_idx_map=mat_idx_map,
        has_red_collar=False,
    )
    owls_obj = _finalize_mesh_object("W2_02_Fukuro_Owls", bm_owls, parent_empty, mat_list)

    created_objs = [frogs_obj, owls_obj]
    total_tris = sum(_count_mesh_tris(o) for o in created_objs)
    used_mats = sorted({m.name for o in created_objs for m in o.data.materials if m is not None})

    return {
        "module": "w2_02_stone_critters",
        "objects": created_objs,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Blender Verification Harness
# ---------------------------------------------------------------------------


def _verify_closed_shells_outward(obj: bpy.types.Object) -> Tuple[int, float]:
    """Verify every connected component is closed manifold with positive signed volume."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    visited = set()
    shells = 0
    min_vol = math.inf
    for f in bm.faces:
        if f.index in visited:
            continue
        comp = []
        q = deque([f])
        visited.add(f.index)
        while q:
            cur = q.popleft()
            comp.append(cur)
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited:
                        visited.add(nf.index)
                        q.append(nf)
        edges = {e for face in comp for e in face.edges}
        assert all(len(e.link_faces) == 2 for e in edges), f"{obj.name} has non-manifold/open edge!"
        vol = _signed_volume(comp)
        assert vol > 1e-9, f"{obj.name} shell has non-positive signed volume {vol:.3e}!"
        min_vol = min(min_vol, vol)
        shells += 1
    bm.free()
    return shells, min_vol


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    japan_static = bpy.data.objects.new("Japan_Static", None)
    bpy.context.scene.collection.objects.link(japan_static)

    result = build_detail({}, {"Japan_Static": japan_static})
    bpy.context.view_layer.update()

    assert result["module"] == "w2_02_stone_critters"
    objs: List[bpy.types.Object] = result["objects"]
    assert 1 <= len(objs) <= 2, f"Expected 1-2 merged meshes, got {len(objs)}"
    total_tris = int(result["triangles"])
    assert 350 <= total_tris <= 650, f"Total tris {total_tris} out of [350, 650] budget!"

    allowed_mats = set(_MATERIAL_SPECS.keys())
    bmin_t = [math.inf, math.inf, math.inf]
    bmax_t = [-math.inf, -math.inf, -math.inf]

    for obj in objs:
        assert obj.name.startswith("W2_02_"), f"Bad mesh name {obj.name}"
        assert obj.parent is japan_static, f"{obj.name} not parented to Japan_Static"
        mesh = obj.data
        assert len(mesh.color_attributes) == 0, f"{obj.name} must NOT have COLOR_0!"
        assert "UVMap" in mesh.uv_layers and len(mesh.uv_layers) >= 1, f"{obj.name} missing UVMap"
        for uv_item in mesh.uv_layers["UVMap"].data:
            assert math.isfinite(uv_item.uv[0]) and math.isfinite(uv_item.uv[1]), f"{obj.name} non-finite UV"

        for mat in mesh.materials:
            assert mat is not None and mat.name in allowed_mats, f"Unauthorized material {mat}"
            assert mat.node_tree is not None
            bsdfs = [n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"]
            assert len(bsdfs) == 1, f"{mat.name} must use single Principled BSDF"
            bsdf = bsdfs[0]
            if "Coat Weight" in bsdf.inputs:
                assert abs(float(bsdf.inputs["Coat Weight"].default_value)) < 1e-6
            if "Sheen Weight" in bsdf.inputs:
                assert abs(float(bsdf.inputs["Sheen Weight"].default_value)) < 1e-6
            if "Specular IOR Level" in bsdf.inputs:
                assert abs(float(bsdf.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-6

        shells, min_vol = _verify_closed_shells_outward(obj)

        mw = obj.matrix_world
        pts_three = []
        for v in mesh.vertices:
            wp = mw @ v.co
            pts_three.append((wp.x, wp.z, -wp.y))
        for e in mesh.edges:
            w0 = mw @ mesh.vertices[e.vertices[0]].co
            w1 = mw @ mesh.vertices[e.vertices[1]].co
            wm = 0.5 * (w0 + w1)
            pts_three.append((wm.x, wm.z, -wm.y))
        for p in mesh.polygons:
            wc = mw @ p.center
            pts_three.append((wc.x, wc.z, -wc.y))

        for tx, ty, tz in pts_three:
            in_cutout = (abs(tx) <= CUTOUT_FORBID_X) and (abs(tz) <= CUTOUT_FORBID_Z)
            assert not in_cutout, f"{obj.name} sample ({tx:.3f}, {ty:.3f}, {tz:.3f}) penetrated cabin cutout!"
            assert -ESTATE_BOUNDS_X <= tx <= ESTATE_BOUNDS_X, f"{obj.name} X={tx:.3f} out of estate bounds!"
            assert -ESTATE_BOUNDS_Z <= tz <= ESTATE_BOUNDS_Z, f"{obj.name} Z={tz:.3f} out of estate bounds!"
            assert not (1.0 <= tz <= 2.3), f"{obj.name} sample at Z={tz:.3f} intruded north waterwheel Z=[1.0..2.3]!"
            assert not (8.2 <= tx <= 11.8 and 4.0 <= tz <= 5.6), f"{obj.name} intruded arch bridge!"
            bmin_t[0] = min(bmin_t[0], tx)
            bmin_t[1] = min(bmin_t[1], ty)
            bmin_t[2] = min(bmin_t[2], tz)
            bmax_t[0] = max(bmax_t[0], tx)
            bmax_t[1] = max(bmax_t[1], ty)
            bmax_t[2] = max(bmax_t[2], tz)

        print(f"  {obj.name:22s}: {_count_mesh_tris(obj):3d} tris | {shells:2d} closed shells (min_vol={min_vol:.2e})")

    print(f"[W2_02 OK] Total tris: {total_tris} (budget 350-650)")
    print(f"  Materials ({len(result['materials'])}): {', '.join(result['materials'])}")
    print(
        f"  World BBox (Three.js XYZ): X[{bmin_t[0]:.3f}..{bmax_t[0]:.3f}] "
        f"Y[{bmin_t[1]:.3f}..{bmax_t[1]:.3f}] Z[{bmin_t[2]:.3f}..{bmax_t[2]:.3f}]"
    )
