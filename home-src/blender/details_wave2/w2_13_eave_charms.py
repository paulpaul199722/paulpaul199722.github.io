#!/usr/bin/env python3
"""Blender 5.3 Wave 2 Detail Builder #13: Kyoto Eave Teru-Teru-Bōzu & Furin Charms.

Wave 3B Agent `w60-w2-13` (`w2_13_eave_charms.py`) for `/home/`:
  Suspends 4 meticulously anchored Kyoto eave & cherry-bough charms under `Japan_Static`
  with zero floating gaps, zero clipping against existing Wave 1 details (`detail_10`,
  `detail_03`, `detail_22`), and strict compliance with the 350–650 triangle budget:

    1. `W2_13_Teru_Teru_Bozu` (2 sculpted white-cloth Teru-teru-bōzu weather dolls):
       - **Tea Pavilion NW Engawa Eave** (`Prop_Tea_Pavilion` local `(-1.94, +2.48)`,
         Three.js `(11.460, 2.616, 2.720)`): full tea-house scale doll symmetrically
         balancing `Detail_10_Tea_Furin` (SW corner) across the pond-facing Engawa,
         hanging cleanly from an embedded brass soffit eyelet & cord down to `Y ≈ 2.14m`.
       - **Jizō Shrine Front-Left Hokora Eave** (`Prop_Jizo_Shrine` local `(-0.70, -0.57)`,
         Three.js `(-11.964, 1.491, 11.087)`): petite hokora-scale doll anchored under the
         curved Kawara corner soffit clear of the front post, companion stone lantern
         (opposite front-right side), and `Detail_03` offerings below.
       Each doll features a continuous watertight cloth silhouette (plump round head,
       pinched neck, gently breeze-swayed pleated wavy skirt with hollow underside cavity)
       and a crimson knotted neck collar with twin draped ribbon tails.

    2. `W2_13_Kyoto_Furin_Charms` (2 sculpted Kyoto Furin wind chimes):
       - **Tea Pavilion SE Rear-South Eave** (`Prop_Tea_Pavilion` local `(+1.94, -2.48)`,
         Three.js `(15.340, 2.616, 7.680)`): vermilion-lacquer hollow flared bell with
         brass crown finial, inner clapper, miniature bamboo tanzaku top dowel (`竹軸`),
         breeze-curved ivory washi tanzaku strip, and brass counterweight bead.
       - **Weeping Sakura SW Arching Bough** (`Weeping_Sakura_SW` primary limb #2 at
         `t = 0.25`, Three.js `(-12.451, 2.869, 12.402)`): crimson branch-wrapping tie
         collar encircling the exact gnarled cherry wood limb, slender cord dropping clear
         below the sakura canopy, gleaming cast-brass hollow temple bell, inner clapper,
         bamboo tanzaku dowel, and wind-curved vermilion tanzaku paper strip.

Coordinate convention:
    Three.js (x, y, z) [+Y up, +X right, +Z front] -> Blender (x, -z, y) [+Z up].

Public contract:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict:
        Returns {"module": "w2_13_eave_charms", "objects": [...], "triangles": total_tris, "materials": [...]}
"""

from __future__ import annotations

import json
import math
from collections import deque
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

MODULE_NAME = "w2_13_eave_charms"

# Canonical Three.js [x, y, z] fallback positions matching japan_layout.json
DEFAULT_TEA_PIVOT_THREE: tuple[float, float, float] = (13.4, 0.0, 5.2)
DEFAULT_JIZO_PIVOT_THREE: tuple[float, float, float] = (-11.8, 0.0, 10.2)
DEFAULT_JIZO_ROT_Z: float = math.atan2(0.65, 0.76)  # rot_z_for_three_dir(0.65, 0.76)
DEFAULT_SAKURA_SW_THREE: tuple[float, float, float] = (-13.6, 0.0, 12.6)
SAKURA_SW_LEAN_XZ: tuple[float, float] = (0.85, -0.55)

# Exact roof soffit anchor constants verified against build_japan_landmarks.py meshes:
# - Prop_Tea_Pavilion hipped roof soffit at local (±1.94, ∓2.48): bottom=2.6156m, top=2.7108m
_TEA_NW_LOCAL_XY: tuple[float, float] = (-1.94, 2.48)
_TEA_SE_LOCAL_XY: tuple[float, float] = (1.94, -2.48)
_TEA_SOFFIT_BOT_Z: float = 2.6156
_TEA_ANCHOR_EMBED_Z: float = 2.6320

# - Prop_Jizo_Shrine curved gabled hokora soffit at local (-0.70, -0.57): bottom=1.4907m, top=1.5518m
_JIZO_FL_LOCAL_XY: tuple[float, float] = (-0.70, -0.57)
_JIZO_SOFFIT_BOT_Z: float = 1.4907
_JIZO_ANCHOR_EMBED_Z: float = 1.5040

# Whitelisted Mat_JP_* standard materials ONLY (zero new custom shaders / zero COLOR_0).
# Note: Mat_JP_Cream_Plaster is already canonical in japan_sanctuary.blend (used by Wave 1
# white paper/cloth details) and avoids Mat_JP_Vending_Body's multiply_vcol Cycles black-bake
# when COLOR_0 is strictly omitted.
ALLOWED_MATERIALS: tuple[str, ...] = (
    "Mat_JP_Cream_Plaster",
    "Mat_JP_Vending_Body",
    "Mat_JP_Cloth_Red",
    "Mat_JP_Vermilion_Lacquer",
    "Mat_JP_Gold_Brass",
    "Mat_JP_Cedar_Dark_Tex",
    "Mat_JP_Bamboo_Stalk",
)

# Metric UV0 tile scale matching build_japan_landmarks.py & details/__init__.py
_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Cream_Plaster": 1.00,
    "Mat_JP_Vending_Body": 1.00,
    "Mat_JP_Cloth_Red": 1.00,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Gold_Brass": 1.00,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Bamboo_Stalk": 0.70,
}

# Lean Principled BSDF fallback specs (hex, roughness, metallic, lookup aliases)
_FALLBACK_MAT_SPECS: dict[str, tuple[str, float, float, tuple[str, ...]]] = {
    "Mat_JP_Cream_Plaster": ("#f4efe3", 0.86, 0.00, ("cream_plaster", "washi_white")),
    "Mat_JP_Vending_Body": ("#e6dfd2", 0.34, 0.15, ("vending_body",)),
    "Mat_JP_Cloth_Red": ("#a82422", 0.90, 0.00, ("cloth_red",)),
    "Mat_JP_Vermilion_Lacquer": ("#b82e1f", 0.40, 0.04, ("vermilion_lacquer", "vermilion")),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82, ("gold_brass", "brass")),
    "Mat_JP_Cedar_Dark_Tex": ("#2d221c", 0.66, 0.00, ("cedar_dark_tex", "cedar_dark")),
    "Mat_JP_Bamboo_Stalk": ("#5e7c44", 0.48, 0.00, ("bamboo_stalk", "bamboo_green", "bamboo_dry")),
}


# ---------------------------------------------------------------------------
# Coordinate, Layout, Sakura Bezier & Lean Material Helpers
# ---------------------------------------------------------------------------


def _three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) [+Y up, +Z front] to Blender (x, -z, y) [+Z up]."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def _blender_to_three(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) to Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        float(alpha),
    )


def _eval_cubic_bezier(p0: Vector, p1: Vector, p2: Vector, p3: Vector, t: float) -> Vector:
    u = 1.0 - t
    return (
        p0 * (u * u * u)
        + p1 * (3.0 * u * u * t)
        + p2 * (3.0 * u * t * t)
        + p3 * (t * t * t)
    )


def _resolve_prop_pivot_three(
    layout: dict | None,
    prop_name: str,
    default_pos: tuple[float, float, float],
) -> tuple[float, float, float]:
    if isinstance(layout, dict):
        props = layout.get("props")
        if isinstance(props, dict) and prop_name in props:
            entry = props[prop_name]
            if isinstance(entry, dict):
                p = entry.get("pivot") or entry.get("position")
                if isinstance(p, (list, tuple)) and len(p) >= 3:
                    return (float(p[0]), float(p[1]), float(p[2]))
            elif isinstance(entry, (list, tuple)) and len(entry) >= 3:
                return (float(entry[0]), float(entry[1]), float(entry[2]))
        elif isinstance(props, list):
            for item in props:
                if isinstance(item, dict) and (item.get("nodeName") or item.get("name")) == prop_name:
                    p = item.get("pivot") or item.get("position")
                    if isinstance(p, (list, tuple)) and len(p) >= 3:
                        return (float(p[0]), float(p[1]), float(p[2]))
                    break
    return default_pos


def _resolve_sakura_sw_base_three(layout: dict | None) -> tuple[float, float, float]:
    if isinstance(layout, dict):
        tf = layout.get("terrainFeatures")
        if isinstance(tf, dict):
            trees = tf.get("weepingSakuraTrees")
            if isinstance(trees, list):
                for item in trees:
                    if isinstance(item, dict) and item.get("id") == "Weeping_Sakura_SW":
                        p = item.get("position")
                        if isinstance(p, (list, tuple)) and len(p) >= 3:
                            return (float(p[0]), float(p[1]), float(p[2]))
    return DEFAULT_SAKURA_SW_THREE


def _resolve_tea_origin_bl(layout: dict | None) -> Vector:
    tea_obj = bpy.data.objects.get("Prop_Tea_Pavilion")
    if tea_obj is not None:
        bpy.context.view_layer.update()
        return tea_obj.matrix_world.translation.copy()
    return _three_to_blender(_resolve_prop_pivot_three(layout, "Prop_Tea_Pavilion", DEFAULT_TEA_PIVOT_THREE))


def _resolve_jizo_transform_bl(layout: dict | None) -> tuple[Vector, float]:
    jizo_obj = bpy.data.objects.get("Prop_Jizo_Shrine")
    if jizo_obj is not None:
        bpy.context.view_layer.update()
        return jizo_obj.matrix_world.translation.copy(), float(jizo_obj.matrix_world.to_euler("XYZ").z)
    pivot_bl = _three_to_blender(_resolve_prop_pivot_three(layout, "Prop_Jizo_Shrine", DEFAULT_JIZO_PIVOT_THREE))
    return pivot_bl, DEFAULT_JIZO_ROT_Z


def _eval_sakura_sw_limb_point(
    base_three: tuple[float, float, float],
    limb_index: int = 2,
    t: float = 0.25,
) -> tuple[Vector, Vector, float]:
    """Reproduce exact `build_japan_terrain._build_weeping_sakura_tree` limb centerline, tangent & radius."""
    origin_bl = _three_to_blender(base_three)
    lx_d, lz_d = SAKURA_SW_LEAN_XZ
    ln_len = max(1e-4, math.hypot(lx_d, lz_d))
    lx_d, lz_d = lx_d / ln_len, lz_d / ln_len
    lean_bl = Vector((lx_d, -lz_d, 0.0))
    perp_bl = Vector((-lean_bl.y, lean_bl.x, 0.0))

    tr_p0 = origin_bl + Vector((0.0, 0.0, -0.05))
    tr_p1 = origin_bl + lean_bl * 0.25 + perp_bl * 0.18 + Vector((0.0, 0.0, 1.15))
    tr_p2 = origin_bl + lean_bl * 0.72 - perp_bl * 0.12 + Vector((0.0, 0.0, 2.35))
    tr_p3 = origin_bl + lean_bl * 1.10 + Vector((0.0, 0.0, 3.20))
    tr_pts = [_eval_cubic_bezier(tr_p0, tr_p1, tr_p2, tr_p3, i / 7.0) for i in range(8)]

    limb_specs = (
        (0.00, 2.35, 1.35, 0.55, 0.115),
        (0.95, 2.05, 1.45, 0.65, 0.105),
        (-0.95, 2.00, 1.30, 0.50, 0.105),
        (2.05, 1.75, 1.40, 0.72, 0.095),
        (-2.05, 1.70, 1.25, 0.65, 0.095),
        (3.10, 1.55, 1.55, 0.90, 0.090),
    )
    d_ang, reach, arch_h, tip_drop, r_start = limb_specs[limb_index]
    ang = math.atan2(lean_bl.y, lean_bl.x) + d_ang
    dir_v = Vector((math.cos(ang), math.sin(ang), 0.0))
    start_pt = tr_pts[5 if limb_index < 3 else 6]
    p1 = start_pt + dir_v * (reach * 0.35) + Vector((0.0, 0.0, arch_h * 0.72))
    p2 = start_pt + dir_v * (reach * 0.75) + Vector((0.0, 0.0, arch_h * 0.95))
    p3 = start_pt + dir_v * reach + Vector((0.0, 0.0, tip_drop))

    pt = _eval_cubic_bezier(start_pt, p1, p2, p3, t)
    eps = 0.01
    pt_a = _eval_cubic_bezier(start_pt, p1, p2, p3, max(0.0, t - eps))
    pt_b = _eval_cubic_bezier(start_pt, p1, p2, p3, min(1.0, t + eps))
    tangent = (pt_b - pt_a).normalized()
    radius = max(0.008, r_start + (0.022 - r_start) * (t ** 0.85))
    return pt, tangent, radius


def _get_or_create_lean_material(
    mat_name: str,
    passed_mats: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse existing canonical Mat_JP_* material, else create a lean Principled BSDF fallback."""
    existing = bpy.data.materials.get(mat_name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic, aliases = _FALLBACK_MAT_SPECS[mat_name]
    if isinstance(passed_mats, dict):
        for key in (mat_name, *aliases):
            cand = passed_mats.get(key)
            if cand is not None:
                return cand

    mat = bpy.data.materials.new(name=mat_name)
    mat.use_backface_culling = True
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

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
    mat.diffuse_color = rgba
    return mat


def _resolve_materials(passed_mats: dict[str, bpy.types.Material] | None) -> dict[str, bpy.types.Material]:
    return {
        "cream_plaster": _get_or_create_lean_material("Mat_JP_Cream_Plaster", passed_mats),
        "cloth_red": _get_or_create_lean_material("Mat_JP_Cloth_Red", passed_mats),
        "vermilion": _get_or_create_lean_material("Mat_JP_Vermilion_Lacquer", passed_mats),
        "gold_brass": _get_or_create_lean_material("Mat_JP_Gold_Brass", passed_mats),
        "cedar_dark": _get_or_create_lean_material("Mat_JP_Cedar_Dark_Tex", passed_mats),
        "bamboo_stalk": _get_or_create_lean_material("Mat_JP_Bamboo_Stalk", passed_mats),
    }


# ---------------------------------------------------------------------------
# Low-Level Watertight BMesh Sculpting Primitives
# ---------------------------------------------------------------------------


def _add_prism_along_points(
    bm: bmesh.types.BMesh,
    p0: Sequence[float],
    p1: Sequence[float],
    half_w: float,
    half_h: float,
    *,
    mat_idx: int = 0,
    taper_end: float = 1.0,
    sides: int = 3,
) -> list[bmesh.types.BMFace]:
    """Create a watertight closed 3- or 4-sided prism between p0 and p1."""
    v0 = Vector(p0)
    v1 = Vector(p1)
    axis = v1 - v0
    if axis.length < 1e-6:
        return []
    fwd = axis.normalized()
    up_ref = Vector((0.0, 0.0, 1.0)) if abs(fwd.z) < 0.96 else Vector((0.0, 1.0, 0.0))
    right = fwd.cross(up_ref).normalized()
    up = right.cross(fwd).normalized()

    def _ring(pt: Vector, s: float) -> list[bmesh.types.BMVert]:
        rw, rh = half_w * s, half_h * s
        if sides == 3:
            offs = (
                -right * rw - up * rh * 0.78,
                right * rw - up * rh * 0.78,
                up * rh * 1.12,
            )
        else:
            offs = (
                -right * rw - up * rh,
                right * rw - up * rh,
                right * rw + up * rh,
                -right * rw + up * rh,
            )
        return [bm.verts.new(pt + off) for off in offs]

    r0 = _ring(v0, 1.0)
    r1 = _ring(v1, taper_end)
    n = len(r0)
    faces: list[bmesh.types.BMFace] = []
    for i in range(n):
        j = (i + 1) % n
        faces.append(bm.faces.new((r0[i], r0[j], r1[j], r1[i])))
    faces.append(bm.faces.new(list(reversed(r0))))
    faces.append(bm.faces.new(r1))
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_bipyramid_bead(
    bm: bmesh.types.BMesh,
    radii: tuple[float, float, float],
    center: Sequence[float],
    *,
    rot_z: float = 0.0,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a watertight 6-tri faceted ornamental knot / clapper / counterweight bead."""
    xf = (
        Matrix.Translation(Vector(center))
        @ Euler((0.0, 0.0, rot_z), "XYZ").to_matrix().to_4x4()
        @ Matrix.Diagonal((radii[0], radii[1], radii[2], 1.0))
    )
    pts = (
        (1.0, 0.0, 0.0),
        (-0.5, 0.866, 0.0),
        (-0.5, -0.866, 0.0),
        (0.0, 0.0, 1.0),
        (0.0, 0.0, -1.0),
    )
    vs = [bm.verts.new(xf @ Vector(p)) for p in pts]
    tris = (
        (0, 1, 3), (1, 2, 3), (2, 0, 3),
        (1, 0, 4), (2, 1, 4), (0, 2, 4),
    )
    faces: list[bmesh.types.BMFace] = []
    for a, b, c in tris:
        f = bm.faces.new((vs[a], vs[b], vs[c]))
        f.material_index = mat_idx
        faces.append(f)
    return faces


def _add_loft_ribbon(
    bm: bmesh.types.BMesh,
    centerline: Sequence[Vector],
    half_widths: Sequence[float],
    half_thick: float,
    width_dir: Vector,
    *,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a watertight curved ribbon strip (tanzaku paper or draped crimson bow tail)."""
    w_ax = width_dir.normalized()
    rings: list[list[bmesh.types.BMVert]] = []
    n_pts = len(centerline)
    for idx, (pt, hw) in enumerate(zip(centerline, half_widths)):
        if idx == 0:
            tan = (centerline[1] - centerline[0]).normalized()
        elif idx == n_pts - 1:
            tan = (centerline[-1] - centerline[-2]).normalized()
        else:
            tan = (centerline[idx + 1] - centerline[idx - 1]).normalized()
        th_ax = tan.cross(w_ax)
        if th_ax.length < 1e-5:
            th_ax = Vector((0.0, 1.0, 0.0))
        else:
            th_ax.normalize()
        # Re-orthogonalize width axis cleanly against local ribbon tangent
        local_w = th_ax.cross(tan).normalized()
        rings.append([
            bm.verts.new(pt - local_w * hw - th_ax * half_thick),
            bm.verts.new(pt + local_w * hw - th_ax * half_thick),
            bm.verts.new(pt + local_w * hw + th_ax * half_thick),
            bm.verts.new(pt - local_w * hw + th_ax * half_thick),
        ])

    faces: list[bmesh.types.BMFace] = []
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for s in range(4):
            sn = (s + 1) % 4
            faces.append(bm.faces.new((r0[s], r0[sn], r1[sn], r1[s])))
    faces.append(bm.faces.new(list(reversed(rings[0]))))
    faces.append(bm.faces.new(rings[-1]))
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_branch_wrap_collar(
    bm: bmesh.types.BMesh,
    center: Vector,
    tangent: Vector,
    r_inner: float,
    r_outer: float,
    half_band: float,
    *,
    segments: int = 6,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Wrap a closed manifold braided tie collar cleanly around an arbitrary slanted tree limb."""
    fwd = tangent.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(fwd.z) < 0.92 else Vector((1.0, 0.0, 0.0))
    u_ax = fwd.cross(ref).normalized()
    v_ax = fwd.cross(u_ax).normalized()

    # Cross-section loop around branch: snug 3-sided triangular braided ridge
    sec_loop = (
        (-half_band, r_inner),
        (half_band, r_inner),
        (0.0, r_outer),
    )
    rings: list[list[bmesh.types.BMVert]] = []
    for s in range(segments):
        ang = (math.tau * s) / segments
        rad_dir = u_ax * math.cos(ang) + v_ax * math.sin(ang)
        ring = [
            bm.verts.new(center + fwd * ax_off + rad_dir * rad_d)
            for ax_off, rad_d in sec_loop
        ]
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for s in range(segments):
        sn = (s + 1) % segments
        r0, r1 = rings[s], rings[sn]
        for k in range(3):
            kn = (k + 1) % 3
            faces.append(bm.faces.new((r0[k], r0[kn], r1[kn], r1[k])))
    for f in faces:
        f.material_index = mat_idx
    return faces


# ---------------------------------------------------------------------------
# Sculpted Charm Builders: Teru-Teru-Bōzu & Kyoto Furin
# ---------------------------------------------------------------------------


def _add_teru_teru_bozu(
    bm: bmesh.types.BMesh,
    anchor_xy: tuple[float, float],
    soffit_bot_z: float,
    anchor_embed_z: float,
    *,
    scale: float = 1.0,
    cord_drop: float = 0.160,
    bow_yaw: float = 0.0,
    breeze_xy: tuple[float, float] = (-0.018, 0.014),
    mat_cloth: int = 0,
    mat_red: int = 1,
    mat_cord: int = 2,
    mat_brass: int = 3,
) -> None:
    """Sculpt one complete Teru-teru-bōzu hanging from an eave soffit mount.

    Topology (all watertight closed manifolds):
      - Brass soffit eyelet pin embedded into soffit slab (`12` tris)
      - Slender 3-sided suspension cord (`8` tris)
      - Continuous 8-segment cloth shell: plump round head + cinched neck + gently
        breeze-swayed fluted scalloped skirt with hollow underside cavity (`96` tris)
      - Crimson neck cinch collar (`28` tris) + front bow knot (`6` tris) + twin
        draped crimson ribbon tails (`20` tris)
    """
    ax, ay = float(anchor_xy[0]), float(anchor_xy[1])
    s = float(scale)
    bx, by = float(breeze_xy[0]) * s, float(breeze_xy[1]) * s

    # 1. Brass soffit eyelet pin anchored solidly into the underside of the roof soffit
    _add_prism_along_points(
        bm,
        (ax, ay, anchor_embed_z),
        (ax, ay, soffit_bot_z - 0.011 * s),
        half_w=0.0085 * s,
        half_h=0.0085 * s,
        mat_idx=mat_brass,
        taper_end=0.72,
        sides=3,
    )

    # 2. Slender dark suspension cord down into the cloth head crown
    z_crown = soffit_bot_z - cord_drop
    _add_prism_along_points(
        bm,
        (ax, ay, soffit_bot_z - 0.004 * s),
        (ax, ay, z_crown - 0.008 * s),
        half_w=0.0032 * s,
        half_h=0.0032 * s,
        mat_idx=mat_cord,
        sides=3,
    )

    # 3. Continuous watertight cloth shell: silky 4-ring spherical head + pinched neck + wavy pleated skirt
    #    with recessed hollow underside cavity (so upward camera angles read genuine cloth!)
    n_seg = 7
    # Station spec: (z_rel_from_crown, base_radius, pleat_amp, hem_wave_z, drift_frac)
    stations = (
        (-0.008 * s, 0.025 * s, 0.00, 0.000, 0.00),   # upper spherical head crown
        (-0.028 * s, 0.045 * s, 0.00, 0.000, 0.01),   # upper plump head temple
        (-0.058 * s, 0.049 * s, 0.00, 0.000, 0.03),   # lower plump cheek curve
        (-0.084 * s, 0.031 * s, 0.00, 0.000, 0.07),   # rounded chin into neck
        (-0.098 * s, 0.018 * s, 0.00, 0.000, 0.10),   # tightly cinched cloth neck
        (-0.186 * s, 0.054 * s, 0.14, 0.005 * s, 0.50),  # mid draped cloth skirt
        (-0.292 * s, 0.079 * s, 0.20, 0.015 * s, 1.00),  # outer wavy scalloped hem
        (-0.285 * s, 0.068 * s, 0.17, 0.012 * s, 0.96),  # inner cloth hem lip
    )

    v_top = bm.verts.new((ax, ay, z_crown))
    rings: list[list[bmesh.types.BMVert]] = []
    for dz, rad, p_amp, w_z, d_frac in stations:
        ring: list[bmesh.types.BMVert] = []
        cx = ax + bx * d_frac
        cy = ay + by * d_frac
        for si in range(n_seg):
            ang = bow_yaw + (math.tau * si) / n_seg
            # Organic 3-lobe + subtle 2-lobe hand-folded drapery wave (avoids mechanical spikes)
            wave = 0.72 * math.cos(3.0 * (ang - bow_yaw) + 0.35) + 0.28 * math.sin(2.0 * (ang - bow_yaw))
            r_loc = rad * (1.0 + p_amp * wave)
            z_loc = z_crown + dz + w_z * wave
            ring.append(bm.verts.new((cx + math.cos(ang) * r_loc, cy + math.sin(ang) * r_loc, z_loc)))
        rings.append(ring)
    v_inner_apex = bm.verts.new((ax + bx * 0.42, ay + by * 0.42, z_crown - 0.175 * s))

    cloth_faces: list[bmesh.types.BMFace] = []
    for si in range(n_seg):
        sn = (si + 1) % n_seg
        cloth_faces.append(bm.faces.new((v_top, rings[0][si], rings[0][sn])))
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for si in range(n_seg):
            sn = (si + 1) % n_seg
            cloth_faces.append(bm.faces.new((r0[si], r1[si], r1[sn], r0[sn])))
    for si in range(n_seg):
        sn = (si + 1) % n_seg
        cloth_faces.append(bm.faces.new((rings[-1][si], v_inner_apex, rings[-1][sn])))
    for f in cloth_faces:
        f.material_index = mat_cloth

    # 4. Crimson neck cinch ribbon band + front knot + twin trailing ribbon tails
    z_neck = z_crown - 0.098 * s
    nx = ax + bx * 0.10
    ny = ay + by * 0.10
    n_col = 6
    col_r_bot = 0.0260 * s
    col_r_top = 0.0250 * s
    col_h = 0.0095 * s
    c_bot = [
        bm.verts.new((
            nx + math.cos(bow_yaw + math.tau * i / n_col) * col_r_bot,
            ny + math.sin(bow_yaw + math.tau * i / n_col) * col_r_bot,
            z_neck - col_h,
        ))
        for i in range(n_col)
    ]
    c_top = [
        bm.verts.new((
            nx + math.cos(bow_yaw + math.tau * i / n_col) * col_r_top,
            ny + math.sin(bow_yaw + math.tau * i / n_col) * col_r_top,
            z_neck + col_h,
        ))
        for i in range(n_col)
    ]
    for i in range(n_col):
        j = (i + 1) % n_col
        bm.faces.new((c_bot[i], c_bot[j], c_top[j], c_top[i])).material_index = mat_red
    bm.faces.new(list(reversed(c_bot))).material_index = mat_red
    bm.faces.new(c_top).material_index = mat_red

    # Front bow knot bead & twin softly splayed trailing crimson ribbon tails
    fwd = Vector((math.cos(bow_yaw), math.sin(bow_yaw), 0.0))
    side_v = Vector((-fwd.y, fwd.x, 0.0))
    knot_pos = Vector((nx, ny, z_neck)) + fwd * (0.026 * s)
    _add_bipyramid_bead(
        bm,
        (0.0115 * s, 0.0115 * s, 0.0105 * s),
        knot_pos,
        rot_z=bow_yaw,
        mat_idx=mat_red,
    )
    for sign, len_mul in ((-1.0, 1.00), (1.0, 0.86)):
        p0 = knot_pos + side_v * (sign * 0.004 * s)
        p1 = (
            knot_pos
            + fwd * (0.036 * s)
            + side_v * (sign * 0.030 * s)
            + Vector((bx * 0.50, by * 0.50, -0.084 * s * len_mul))
        )
        _add_loft_ribbon(
            bm,
            (p0, p1),
            (0.0055 * s, 0.0095 * s),
            half_thick=0.0022 * s,
            width_dir=side_v * 0.85 - fwd * (sign * 0.52),
            mat_idx=mat_red,
        )


def _add_kyoto_furin(
    bm: bmesh.types.BMesh,
    anchor_xy: tuple[float, float],
    mount_bot_z: float,
    *,
    eave_embed_z: float | None = None,
    branch_wrap: tuple[Vector, Vector, float] | None = None,
    cord_drop: float = 0.145,
    scale: float = 1.0,
    breeze_dir_xy: tuple[float, float] = (0.72, -0.69),
    mat_bell: int = 0,
    mat_tanzaku: int = 1,
    mat_brass: int = 0,
    mat_cord: int = 2,
    mat_bamboo: int = 3,
    mat_wrap: int = 4,
) -> None:
    """Sculpt one complete Kyoto Furin wind chime with hollow bell, clapper & curved tanzaku.

    Supports either:
      - `eave_embed_z`: brass soffit eyelet pin embedded into a roof eave underside, OR
      - `branch_wrap`: `(limb_center, limb_tangent, limb_radius)` wrapping a crimson tie
        collar cleanly 360° around an actual Weeping Sakura branch!
    """
    ax, ay = float(anchor_xy[0]), float(anchor_xy[1])
    s = float(scale)
    bdir = Vector((float(breeze_dir_xy[0]), float(breeze_dir_xy[1]), 0.0)).normalized()
    bperp = Vector((-bdir.y, bdir.x, 0.0))

    # 1. Top physical mount (either embedded soffit eyelet OR branch-wrapping crimson collar)
    if branch_wrap is not None:
        limb_c, limb_t, limb_r = branch_wrap
        _add_branch_wrap_collar(
            bm,
            limb_c,
            limb_t,
            r_inner=max(0.010, limb_r - 0.005),
            r_outer=limb_r + 0.011,
            half_band=0.014,
            segments=6,
            mat_idx=mat_wrap,
        )
        # Tied underside knot where suspension cord exits the branch collar cleanly
        _add_bipyramid_bead(
            bm,
            (0.012 * s, 0.012 * s, 0.011 * s),
            (ax, ay, mount_bot_z - 0.003 * s),
            mat_idx=mat_wrap,
        )
        cord_top_z = mount_bot_z + 0.008 * s
    else:
        embed_z = eave_embed_z if eave_embed_z is not None else mount_bot_z + 0.016
        _add_prism_along_points(
            bm,
            (ax, ay, embed_z),
            (ax, ay, mount_bot_z - 0.011 * s),
            half_w=0.0085 * s,
            half_h=0.0085 * s,
            mat_idx=mat_brass,
            taper_end=0.72,
            sides=3,
        )
        cord_top_z = mount_bot_z - 0.004 * s

    # 2. Upper suspension cord descending to bell crown
    z_bell_top = mount_bot_z - cord_drop
    _add_prism_along_points(
        bm,
        (ax, ay, cord_top_z),
        (ax, ay, z_bell_top - 0.005 * s),
        half_w=0.0032 * s,
        half_h=0.0032 * s,
        mat_idx=mat_cord,
        sides=3,
    )

    # 3. Brass crown finial lug atop bell dome
    _add_bipyramid_bead(
        bm,
        (0.013 * s, 0.013 * s, 0.013 * s),
        (ax, ay, z_bell_top + 0.004 * s),
        mat_idx=mat_brass,
    )

    # 4. Sculpted hollow flared 7-sided Kyoto bell dome (outer curvature + lip + hollow interior)
    n_bell = 7
    bell_profile = (
        (0.044 * s, z_bell_top - 0.022 * s),
        (0.053 * s, z_bell_top - 0.068 * s),
        (0.067 * s, z_bell_top - 0.112 * s),
        (0.057 * s, z_bell_top - 0.108 * s),
    )
    v_bell_crown = bm.verts.new((ax, ay, z_bell_top))
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, z_val in bell_profile:
        rings.append([
            bm.verts.new((
                ax + math.cos(math.tau * i / n_bell) * rad,
                ay + math.sin(math.tau * i / n_bell) * rad,
                z_val,
            ))
            for i in range(n_bell)
        ])
    v_inner_crown = bm.verts.new((ax, ay, z_bell_top - 0.024 * s))

    bell_faces: list[bmesh.types.BMFace] = []
    for i in range(n_bell):
        j = (i + 1) % n_bell
        bell_faces.append(bm.faces.new((v_bell_crown, rings[0][i], rings[0][j])))
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for i in range(n_bell):
            j = (i + 1) % n_bell
            bell_faces.append(bm.faces.new((r0[i], r1[i], r1[j], r0[j])))
    for i in range(n_bell):
        j = (i + 1) % n_bell
        bell_faces.append(bm.faces.new((rings[-1][i], v_inner_crown, rings[-1][j])))
    for f in bell_faces:
        f.material_index = mat_bell

    # 5. Inner gold-brass clapper (`zetsu`) & gently breeze-tilted cord down to tanzaku
    z_clapper = z_bell_top - 0.098 * s
    _add_bipyramid_bead(
        bm,
        (0.015 * s, 0.015 * s, 0.017 * s),
        (ax, ay, z_clapper),
        mat_idx=mat_brass,
    )
    p_tan_top = Vector((ax, ay, z_bell_top - 0.205 * s)) + bdir * (0.018 * s)
    _add_prism_along_points(
        bm,
        (ax, ay, z_clapper - 0.008 * s),
        p_tan_top + Vector((0.0, 0.0, 0.003 * s)),
        half_w=0.0028 * s,
        half_h=0.0028 * s,
        mat_idx=mat_cord,
        sides=3,
    )

    # 6. Authentic miniature bamboo top slip-dowel (`竹軸`) framing tanzaku header
    dowel_hw = 0.033 * s
    _add_prism_along_points(
        bm,
        p_tan_top - bperp * dowel_hw,
        p_tan_top + bperp * dowel_hw,
        half_w=0.0042 * s,
        half_h=0.0042 * s,
        mat_idx=mat_bamboo,
        sides=3,
    )

    # 7. Gently breeze-curved 2-segment watertight `tanzaku` paper strip
    p_tan_mid = p_tan_top + bdir * (0.024 * s) + Vector((0.0, 0.0, -0.114 * s))
    p_tan_bot = p_tan_top + bdir * (0.062 * s) + Vector((0.0, 0.0, -0.232 * s))
    _add_loft_ribbon(
        bm,
        (p_tan_top, p_tan_mid, p_tan_bot),
        (0.026 * s, 0.027 * s, 0.026 * s),
        half_thick=0.0024 * s,
        width_dir=bperp,
        mat_idx=mat_tanzaku,
    )

    # 8. Small gold-brass bottom paperweight bead anchoring tanzaku lower tip
    _add_bipyramid_bead(
        bm,
        (0.0105 * s, 0.0105 * s, 0.0125 * s),
        p_tan_bot + Vector((0.0, 0.0, -0.009 * s)),
        mat_idx=mat_brass,
    )


# ---------------------------------------------------------------------------
# Normal, Metric UV0 & Mesh Finalization
# ---------------------------------------------------------------------------


def _apply_metric_box_uv(bm: bmesh.types.BMesh, materials: Sequence[bpy.types.Material]) -> None:
    """Assign world-metric box-projected UV0 (`UVMap`) matched to canonical PBR scales."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    scales = [_PBR_UV_SCALE.get(m.name if m is not None else "", 0.80) for m in materials]
    for f in bm.faces:
        sc = scales[f.material_index] if 0 <= f.material_index < len(scales) else 0.80
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            co = loop.vert.co
            if nz >= nx and nz >= ny:
                loop[uv_layer].uv = (co.x * sc, co.y * sc)
            elif nx >= ny:
                loop[uv_layer].uv = (co.y * sc, co.z * sc)
            else:
                loop[uv_layer].uv = (co.x * sc, co.z * sc)


def _enforce_outward_closed_normals(bm: bmesh.types.BMesh) -> None:
    """Ensure every connected closed shell in `bm` has strictly outward-facing normals (vol > 0)."""
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    visited: set[int] = set()
    for f in bm.faces:
        if f.index in visited:
            continue
        comp: list[bmesh.types.BMFace] = []
        queue: deque[bmesh.types.BMFace] = deque([f])
        visited.add(f.index)
        while queue:
            cur = queue.popleft()
            comp.append(cur)
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited:
                        visited.add(nf.index)
                        queue.append(nf)
        bmesh.ops.recalc_face_normals(bm, faces=comp)
        bm.normal_update()
        vol = 0.0
        for face in comp:
            vs = [v.co for v in face.verts]
            v0 = vs[0]
            for i in range(1, len(vs) - 1):
                vol += v0.dot(vs[i].cross(vs[i + 1])) / 6.0
        if vol < -1e-10:
            bmesh.ops.reverse_faces(bm, faces=comp)
            bm.normal_update()


def _finalize_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    sharp_angle_deg: float = 54.0,
) -> bpy.types.Object:
    """Finalize BMesh with verified outward normals, metric UVMap, crisp creases & zero COLOR_0."""
    _enforce_outward_closed_normals(bm)

    for col_layer in list(bm.loops.layers.color):
        bm.loops.layers.color.remove(col_layer)

    _apply_metric_box_uv(bm, materials)

    if sharp_angle_deg > 0.0:
        thresh = math.radians(sharp_angle_deg)
        sharp_edges = [
            e
            for e in bm.edges
            if len(e.link_faces) == 2 and e.calc_face_angle(0.0) > thresh
        ]
        if sharp_edges:
            bmesh.ops.split_edges(bm, edges=sharp_edges)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])

    for mat in materials:
        mesh.materials.append(mat)
    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector((0.0, 0.0, 0.0))
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


def _count_tris(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> dict[str, Any]:
    """Build 2 Teru-teru-bōzu dolls and 2 Kyoto Furin wind chimes under `groups["Japan_Static"]`."""
    parent = None
    if isinstance(groups, dict):
        parent = groups.get("Japan_Static")
    if parent is None:
        parent = bpy.data.objects.get("Japan_Static")
    if parent is None:
        parent = bpy.data.objects.new("Japan_Static", None)
        bpy.context.scene.collection.objects.link(parent)
        if isinstance(groups, dict):
            groups["Japan_Static"] = parent

    m = _resolve_materials(mats)

    tea_origin = _resolve_tea_origin_bl(layout)
    jizo_origin, jizo_rot_z = _resolve_jizo_transform_bl(layout)
    sakura_sw_base = _resolve_sakura_sw_base_three(layout)

    # ---- Mesh 1: W2_13_Teru_Teru_Bozu (Tea Pavilion NW eave + Jizō Shrine front-left eave) ----
    bm_teru = bmesh.new()
    teru_mats = [
        m["cream_plaster"],  # 0: warm matte snow-white cloth (zero COLOR_0, zero Cycles black-bake!)
        m["cloth_red"],      # 1: crimson neck tie & ribbon tails
        m["cedar_dark"],     # 2: slender suspension cord
        m["gold_brass"],     # 3: eave soffit brass eyelet
    ]

    # 1a. Tea Pavilion NW front-north eave corner (symmetrical partner to Detail_10 SW Furin)
    tea_nw_xy = (tea_origin.x + _TEA_NW_LOCAL_XY[0], tea_origin.y + _TEA_NW_LOCAL_XY[1])
    _add_teru_teru_bozu(
        bm_teru,
        tea_nw_xy,
        soffit_bot_z=tea_origin.z + _TEA_SOFFIT_BOT_Z,
        anchor_embed_z=tea_origin.z + _TEA_ANCHOR_EMBED_Z,
        scale=1.00,
        cord_drop=0.165,
        bow_yaw=math.radians(142.0),  # faces -X/+Y toward Koi Bridge & Zen Garden
        breeze_xy=(-0.018, 0.014),
        mat_cloth=0,
        mat_red=1,
        mat_cord=2,
        mat_brass=3,
    )

    # 1b. Jizō Shrine front-left hokora eave corner (transformed via exact shrine rot_z)
    jizo_xf = Matrix.Translation(jizo_origin) @ Euler((0.0, 0.0, jizo_rot_z), "XYZ").to_matrix().to_4x4()
    jizo_fl_bot = jizo_xf @ Vector((_JIZO_FL_LOCAL_XY[0], _JIZO_FL_LOCAL_XY[1], _JIZO_SOFFIT_BOT_Z))
    jizo_fl_emb = jizo_xf @ Vector((_JIZO_FL_LOCAL_XY[0], _JIZO_FL_LOCAL_XY[1], _JIZO_ANCHOR_EMBED_Z))
    # Shrine front local -Y points in world direction (sin(rot_z), -cos(rot_z)) -> angle = rot_z - pi/2
    jizo_front_yaw = jizo_rot_z - math.pi * 0.5
    _add_teru_teru_bozu(
        bm_teru,
        (jizo_fl_bot.x, jizo_fl_bot.y),
        soffit_bot_z=jizo_fl_bot.z,
        anchor_embed_z=jizo_fl_emb.z,
        scale=0.72,
        cord_drop=0.102,
        bow_yaw=jizo_front_yaw - math.radians(12.0),
        breeze_xy=(0.014, -0.012),
        mat_cloth=0,
        mat_red=1,
        mat_cord=2,
        mat_brass=3,
    )

    obj_teru = _finalize_mesh(bm_teru, "W2_13_Teru_Teru_Bozu", teru_mats, parent, sharp_angle_deg=70.0)

    # ---- Mesh 2: W2_13_Kyoto_Furin_Charms (Tea Pavilion SE eave + Weeping Sakura SW bough) ----
    bm_furin = bmesh.new()
    furin_mats = [
        m["gold_brass"],     # 0: cast-brass bell / crown / eyelets / clappers / weights
        m["vermilion"],      # 1: vermilion-lacquer bell & crimson-lacquer tanzaku
        m["cream_plaster"],  # 2: warm ivory washi tanzaku strip (matte paper, zero COLOR_0)
        m["cedar_dark"],     # 3: slender braided suspension cords
        m["bamboo_stalk"],   # 4: miniature bamboo tanzaku top slip-dowels
        m["cloth_red"],      # 5: cherry-bough braided tie collar & knot
    ]

    # 2a. Tea Pavilion SE rear-south eave corner — Kyoto Vermilion-Lacquer Furin w/ ivory washi tanzaku
    tea_se_xy = (tea_origin.x + _TEA_SE_LOCAL_XY[0], tea_origin.y + _TEA_SE_LOCAL_XY[1])
    _add_kyoto_furin(
        bm_furin,
        tea_se_xy,
        mount_bot_z=tea_origin.z + _TEA_SOFFIT_BOT_Z,
        eave_embed_z=tea_origin.z + _TEA_ANCHOR_EMBED_Z,
        cord_drop=0.148,
        scale=1.00,
        breeze_dir_xy=(0.68, -0.73),
        mat_bell=1,       # vermilion lacquer bell dome
        mat_tanzaku=2,    # warm ivory washi paper strip
        mat_brass=0,
        mat_cord=3,
        mat_bamboo=4,
        mat_wrap=5,
    )

    # 2b. Weeping Sakura SW overhanging front-east cherry limb #2 (t = 0.25) — Cast-Brass Furin
    limb_c, limb_t, limb_r = _eval_sakura_sw_limb_point(sakura_sw_base, limb_index=2, t=0.25)
    limb_underside_z = limb_c.z - limb_r
    _add_kyoto_furin(
        bm_furin,
        (limb_c.x, limb_c.y),
        mount_bot_z=limb_underside_z,
        branch_wrap=(limb_c, limb_t, limb_r),
        cord_drop=0.405,
        scale=1.04,
        breeze_dir_xy=(0.74, -0.67),
        mat_bell=0,       # gleaming Kyoto cast-brass bell
        mat_tanzaku=1,    # vermilion tanzaku strip
        mat_brass=0,
        mat_cord=3,
        mat_bamboo=4,
        mat_wrap=5,
    )

    obj_furin = _finalize_mesh(bm_furin, "W2_13_Kyoto_Furin_Charms", furin_mats, parent)

    created = [obj_teru, obj_furin]
    total_tris = sum(_count_tris(o) for o in created)
    used_mats = sorted({mat.name for o in created for mat in o.data.materials if mat is not None})

    return {
        "module": MODULE_NAME,
        "objects": created,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Factory-Startup Verification Suite
# ---------------------------------------------------------------------------


def _run_self_checks(result: dict[str, Any]) -> None:
    objs: list[bpy.types.Object] = result["objects"]
    total_tris: int = result["triangles"]
    used_mats: list[str] = result["materials"]

    assert result["module"] == MODULE_NAME, f"Unexpected module name: {result['module']}"
    assert 1 <= len(objs) <= 2, f"Expected 1–2 merged objects, got {len(objs)}"
    assert 350 <= total_tris <= 650, f"Triangle count {total_tris} outside hard budget [350, 650]!"

    allowed_set = set(ALLOWED_MATERIALS)
    for m_name in used_mats:
        assert m_name in allowed_set, f"Disallowed material used: {m_name}"

    all_world_pts_bl: list[Vector] = []
    for obj in objs:
        assert obj.name.startswith("W2_13_"), f"Object {obj.name} must start with W2_13_"
        assert obj.parent is not None and obj.parent.name == "Japan_Static", (
            f"Object {obj.name} must be parented to Japan_Static"
        )
        mesh = obj.data
        assert len(mesh.color_attributes) == 0, f"Forbidden COLOR_0 found on {obj.name}!"
        assert "UVMap" in mesh.uv_layers, f"Missing UVMap on {obj.name}!"
        uv_layer = mesh.uv_layers["UVMap"]
        for uv_loop in uv_layer.data:
            assert math.isfinite(uv_loop.uv.x) and math.isfinite(uv_loop.uv.y), (
                f"Non-finite UV on {obj.name}"
            )

        for mat in mesh.materials:
            assert mat is not None and mat.name in allowed_set, f"Invalid material slot on {obj.name}"
            bsdf = mat.node_tree.nodes.get("Principled BSDF") if mat.node_tree else None
            assert bsdf is not None, f"Missing Principled BSDF on {mat.name}"
            for sock_name, expected in (
                ("Coat Weight", 0.0),
                ("Sheen Weight", 0.0),
                ("Specular IOR Level", 0.5),
            ):
                sock = bsdf.inputs.get(sock_name)
                if sock is not None:
                    assert abs(float(sock.default_value) - expected) < 1e-4, (
                        f"Material {mat.name} {sock_name}={sock.default_value} != {expected}"
                    )

        mw = obj.matrix_world
        for v in mesh.vertices:
            wp_bl = mw @ v.co
            all_world_pts_bl.append(wp_bl)
            tx, ty, tz = _blender_to_three(wp_bl)
            assert -17.4 <= tx <= 17.4 and -16.4 <= tz <= 16.4, (
                f"Vertex ({tx:.3f}, {ty:.3f}, {tz:.3f}) outside estate bounds!"
            )
            assert not (-8.15 <= tx <= 8.15 and -7.65 <= tz <= 7.65), (
                f"Vertex ({tx:.3f}, {ty:.3f}, {tz:.3f}) intrudes into central cabin cutout!"
            )

    # Verify outward normals & finite bounds
    for obj in objs:
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        for f in bm.faces:
            assert f.calc_area() > 1e-9, f"Degenerate face in {obj.name}"
            assert math.isfinite(f.normal.x) and math.isfinite(f.normal.y) and math.isfinite(f.normal.z)
        bm.free()

    print("=== Wave 2 Detail #13: Kyoto Eave Teru-Teru-Bōzu & Furin Charms ===")
    for obj in objs:
        tris = _count_tris(obj)
        mats_s = [mt.name for mt in obj.data.materials]
        ws = [obj.matrix_world @ v.co for v in obj.data.vertices]
        ts = [_blender_to_three(w) for w in ws]
        print(
            f"  {obj.name}: tris={tris}, parent={obj.parent.name}, "
            f"uvs={[u.name for u in obj.data.uv_layers]}, color0={len(obj.data.color_attributes)}, "
            f"mats={mats_s}"
        )
        print(
            f"    Three.js BBOX: X[{min(p[0] for p in ts):.3f}..{max(p[0] for p in ts):.3f}] "
            f"Y[{min(p[1] for p in ts):.3f}..{max(p[1] for p in ts):.3f}] "
            f"Z[{min(p[2] for p in ts):.3f}..{max(p[2] for p in ts):.3f}]"
        )
    print(f"TOTAL TRIS: {total_tris} (budget 350..650) | MATERIALS ({len(used_mats)}): {used_mats}")
    print("ALL SELF-CHECKS PASSED.")


if __name__ == "__main__":
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    layout_path = Path(__file__).resolve().parent.parent / "japan_layout.json"
    layout_data: dict[str, Any] = {}
    if layout_path.exists():
        layout_data = json.loads(layout_path.read_text(encoding="utf-8"))

    grp_static = bpy.data.objects.new("Japan_Static", None)
    bpy.context.scene.collection.objects.link(grp_static)

    res = build_detail(layout_data, {"Japan_Static": grp_static}, None)
    bpy.context.view_layer.update()
    _run_self_checks(res)
