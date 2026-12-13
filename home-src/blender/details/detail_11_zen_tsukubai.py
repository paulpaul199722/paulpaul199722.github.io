#!/usr/bin/env python3
"""Blender 5.3 Kyoto Zen Garden Detail Sculptor (Detail 11 of 30).

Creates three museum-grade Kyoto Karesansui architectural & garden craft ensembles
under `groups["Japan_Static"]` (500–850 tris total, outward normals, metric UVMap,
strictly zero collision with `Prop_Shishi_Odoshi`, `Shishi_Arm_Pivot`, existing
`iwakura` stones, stepping stones, Inari stairs, or the central Cabin Cutout):

  1. `Detail_11_Zen_Tsukubai` — Sculpted Kyoto carved-boulder `Tsukubai` water basin
     nestled near the SW/S edge of the Zen gravel (`Three.js ~[11.80, 0.02, -0.92]`),
     with hollowed dark-wet well, sunken `umi` pebble drain, green bamboo `kakehi`
     water spout with palm-twine lashing, resting bamboo `hishaku` ladle across twin
     bamboo rails, and 3 traditional surrounding ritual stones (`mae-ishi`,
     `teoke-ishi`, `teshoku-ishi`).
  2. `Detail_11_Sanzon_Seki` — Classic asymmetric 3-stone Buddhist Zen rock triad
     (`Chūzon-seki` main stone + flanking `Kyōji-seki` stones) with sculpted weathered
     granite crests and velvety emerald moss collars rising organically from the
     north-center raked Shirakawa gravel (`Three.js ~[12.16, 0.02, -4.22]`).
  3. `Detail_11_Shiorido_Kumade` — Low rustic arched woven-bamboo garden wicket gate
     (`Shiori-do`) standing gracefully ajar at the north-east transition from the Zen
     gravel toward the Inari steps (`Three.js ~[14.52, 0.00, -5.68]`), with a
     traditional 7-tooth wooden Zen garden rake (`Kumade`) leaning cleanly tangent
     against its front cedar post.

Coordinate contract:
  Three.js (+X right, +Y up, +Z front) -> Blender (+X right, -Z back->+Y, +Y up->+Z):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list:
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

# ---------------------------------------------------------------------------
# Material Spec & Metric UV Scales (aligned with build_japan_landmarks.py)
# ---------------------------------------------------------------------------

_FALLBACK_MATERIAL_SPECS: dict[str, tuple[str, float, float]] = {
    # name: (sRGB hex, roughness, metallic)
    "Mat_JP_Granite_Dark": ("#3a3e44", 0.78, 0.02),
    "Mat_JP_Granite_Stone": ("#6c706b", 0.78, 0.02),
    "Mat_JP_Bamboo_Stalk": ("#5c7c42", 0.48, 0.0),
    "Mat_JP_Cedar_Timber": ("#b58654", 0.66, 0.0),
    "Mat_JP_Cedar_Dark_Tex": ("#3b2e25", 0.66, 0.0),
    "Mat_JP_Moss_Ground": ("#476938", 0.90, 0.0),
}

_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Bamboo_Stalk": 0.70,
}

# Cabin Cutout guard (Three.js XZ)
_CABIN_CUTOUT_X = (-8.08, 8.08)
_CABIN_CUTOUT_Z = (-7.58, 7.58)


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Helpers
# ---------------------------------------------------------------------------


def _t2b(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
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
    """Reuse existing sanctuary material by name, else create a lean Principled BSDF fallback."""
    if isinstance(mats, dict):
        cand = mats.get(name)
        if isinstance(cand, bpy.types.Material):
            return cand

    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic = _FALLBACK_MATERIAL_SPECS.get(name, ("#7a7a7a", 0.72, 0.0))
    mat = bpy.data.materials.new(name=name)
    if mat.node_tree is None:
        mat.use_nodes = True
    mat.use_backface_culling = True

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


def _resolve_zen_bounds(layout: dict | None) -> tuple[float, float, float, float, float]:
    """Resolve Karesansui Zen gravel bounds (x0, x1, z0, z1, base_y) from layout or defaults."""
    x0, x1, z0, z1, by = 9.0, 15.6, -5.2, -0.2, 0.02
    if isinstance(layout, dict):
        tf = layout.get("terrainFeatures")
        if isinstance(tf, dict):
            kz = tf.get("karesansuiZenGarden")
            if isinstance(kz, dict):
                b = kz.get("boundsXZ")
                if isinstance(b, dict):
                    x0 = float(b.get("minX", x0))
                    x1 = float(b.get("maxX", x1))
                    z0 = float(b.get("minZ", z0))
                    z1 = float(b.get("maxZ", z1))
                by = float(kz.get("surfaceY", by))
    return (x0, x1, z0, z1, by)


# ---------------------------------------------------------------------------
# Low-Level BMesh Sculpting & UV Helpers
# ---------------------------------------------------------------------------


def _xf(
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
) -> Matrix:
    return Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()


def _ensure_uv_layer(bm: bmesh.types.BMesh):
    layer = bm.loops.layers.uv.get("UVMap")
    if layer is None:
        layer = bm.loops.layers.uv.new("UVMap")
    return layer


def _ensure_explicit_uv_tag(bm: bmesh.types.BMesh):
    layer = bm.faces.layers.int.get("_explicit_uv")
    if layer is None:
        layer = bm.faces.layers.int.new("_explicit_uv")
    return layer


def _tag_bamboo_stalk_uv(
    bm: bmesh.types.BMesh,
    faces: Sequence[bmesh.types.BMFace],
    *,
    p_start: Vector,
    axis_dir: Vector,
    col_index: int = 2,
    v_scale: float = 0.65,
) -> None:
    """Map cylindrical bamboo geometry cleanly onto one culm column of Japan_Bamboo_Albedo."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_uv_tag(bm)
    col = col_index % 14
    u_base = (col + 0.12) / 14.0
    u_span = 0.76 / 14.0

    ax = axis_dir.normalized() if axis_dir.length > 1e-6 else Vector((0.0, 0.0, 1.0))
    ref = Vector((1.0, 0.0, 0.0)) if abs(ax.x) < 0.85 else Vector((0.0, 1.0, 0.0))
    u_vec = ax.cross(ref).normalized()
    v_vec = ax.cross(u_vec).normalized()

    for f in faces:
        if not f.is_valid:
            continue
        f[tag_layer] = 1
        for loop in f.loops:
            rel = loop.vert.co - p_start
            along = rel.dot(ax)
            ang = math.atan2(rel.dot(v_vec), rel.dot(u_vec))
            t = abs(((ang / math.pi) + 1.0) % 2.0 - 1.0)
            loop[uv_layer].uv = (u_base + t * u_span, along * v_scale)


def _apply_metric_box_uv_untagged(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    default_scale: float = 0.72,
) -> None:
    """Apply per-material metric box-projected UV0 to untagged faces."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    scales = [_PBR_UV_SCALE.get(m.name if m is not None else "", default_scale) for m in materials]
    for f in bm.faces:
        if tag_layer is not None and f[tag_layer] == 1:
            continue
        sc = scales[f.material_index] if (0 <= f.material_index < len(scales)) else default_scale
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            co = loop.vert.co
            if nz >= nx and nz >= ny:
                loop[uv_layer].uv = (co.x * sc, co.y * sc)
            elif nx >= ny:
                loop[uv_layer].uv = (co.y * sc, co.z * sc)
            else:
                loop[uv_layer].uv = (co.x * sc, co.z * sc)


def _add_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    *,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    sx, sy, sz = float(size[0]), float(size[1]), float(size[2])
    for v in verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    bmesh.ops.transform(bm, matrix=_xf(center, rot), verts=verts)
    faces = list({f for v in verts for f in v.link_faces})
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_cylinder(
    bm: bmesh.types.BMesh,
    r_bot: float,
    r_top: float,
    depth: float,
    *,
    segments: int = 6,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    cap_ends: bool = True,
) -> list[bmesh.types.BMFace]:
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=cap_ends,
        cap_tris=False,
        segments=max(3, int(segments)),
        radius1=float(r_bot),
        radius2=float(r_top),
        depth=float(depth),
    )
    verts = ret["verts"]
    bmesh.ops.transform(bm, matrix=_xf(center, rot), verts=verts)
    faces = list({f for v in verts for f in v.link_faces})
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_segment_cylinder(
    bm: bmesh.types.BMesh,
    p0: Sequence[float],
    p1: Sequence[float],
    r0: float,
    r1: float,
    *,
    segments: int = 6,
    mat_idx: int = 0,
    cap_start: bool = True,
    cap_end: bool = True,
) -> list[bmesh.types.BMFace]:
    """Create a tapered cylinder spanning exact endpoints p0 -> p1."""
    v0 = Vector(p0)
    v1 = Vector(p1)
    diff = v1 - v0
    length = diff.length
    if length < 1e-5:
        return []
    ax = diff / length
    ref = Vector((1.0, 0.0, 0.0)) if abs(ax.x) < 0.85 else Vector((0.0, 1.0, 0.0))
    u = ax.cross(ref).normalized()
    w = ax.cross(u).normalized()

    ring0 = []
    ring1 = []
    for i in range(segments):
        ang = math.tau * i / segments
        ca, sa = math.cos(ang), math.sin(ang)
        dir_r = u * ca + w * sa
        ring0.append(bm.verts.new(v0 + dir_r * r0))
        ring1.append(bm.verts.new(v1 + dir_r * r1))

    faces: list[bmesh.types.BMFace] = []
    for i in range(segments):
        inext = (i + 1) % segments
        f = bm.faces.new((ring0[i], ring0[inext], ring1[inext], ring1[i]))
        f.material_index = mat_idx
        faces.append(f)
    if cap_start:
        f = bm.faces.new(list(reversed(ring0)))
        f.material_index = mat_idx
        faces.append(f)
    if cap_end:
        f = bm.faces.new(list(ring1))
        f.material_index = mat_idx
        faces.append(f)
    return faces


def _add_planar_arch_tube(
    bm: bmesh.types.BMesh,
    points: Sequence[Sequence[float]],
    plane_normal: Vector,
    radius: float,
    *,
    segments: int = 4,
    mat_idx: int = 0,
    cap_start: bool = True,
    cap_end: bool = True,
) -> list[bmesh.types.BMFace]:
    """Sweep a twist-free planar arch tube locked to `plane_normal` (zero corner pinching!)."""
    pts = [Vector(p) for p in points]
    if len(pts) < 2:
        return []
    n_hat = plane_normal.normalized()

    rings: list[list[bmesh.types.BMVert]] = []
    for i, pt in enumerate(pts):
        if i == 0:
            tan = (pts[1] - pts[0]).normalized()
        elif i == len(pts) - 1:
            tan = (pts[-1] - pts[-2]).normalized()
        else:
            t_prev = (pts[i] - pts[i - 1]).normalized()
            t_next = (pts[i + 1] - pts[i]).normalized()
            tan = (t_prev + t_next).normalized()
        # In-plane perpendicular vector + fixed plane normal -> zero twist!
        u = n_hat.cross(tan).normalized()
        w = n_hat
        ring = []
        for s in range(segments):
            ang = math.tau * s / segments + (math.pi * 0.25 if segments == 4 else 0.0)
            ring.append(bm.verts.new(pt + (u * math.cos(ang) + w * math.sin(ang)) * radius))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx
            faces.append(f)
    if cap_start:
        f = bm.faces.new(list(reversed(rings[0])))
        f.material_index = mat_idx
        faces.append(f)
    if cap_end:
        f = bm.faces.new(list(rings[-1]))
        f.material_index = mat_idx
        faces.append(f)
    return faces


def _add_flat_top_ritual_stone(
    bm: bmesh.types.BMesh,
    center_xy: tuple[float, float],
    rx: float,
    ry: float,
    height: float,
    *,
    z_base: float = -0.025,
    yaw: float = 0.0,
    seed: float = 1.0,
    segments: int = 7,
    mat_idx: int = 1,
) -> list[bmesh.types.BMFace]:
    """Sculpt a natural water-worn Kyoto flat-topped ritual boulder."""
    cx, cy = center_xy
    cyaw, syaw = math.cos(yaw), math.sin(yaw)

    def _pt(r_scale: float, ang: float, z_val: float, organic: float) -> Vector:
        wob = 1.0 + organic * (
            0.09 * math.sin(2.0 * ang + seed * 1.7)
            + 0.06 * math.cos(3.0 * ang - seed * 2.3)
        )
        lx = math.cos(ang) * rx * r_scale * wob
        ly = math.sin(ang) * ry * r_scale * wob
        wx = cx + lx * cyaw - ly * syaw
        wy = cy + lx * syaw + ly * cyaw
        return Vector((wx, wy, z_val))

    profile = (
        (1.04, z_base, 0.90),
        (1.02, height * 0.52, 1.00),
        (0.86, height, 0.72),
    )
    rings: list[list[bmesh.types.BMVert]] = []
    for r_sc, zv, org in profile:
        ring = [bm.verts.new(_pt(r_sc, math.tau * i / segments, zv, org)) for i in range(segments)]
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for i in range(segments):
            inext = (i + 1) % segments
            f = bm.faces.new((r0[i], r0[inext], r1[inext], r1[i]))
            f.material_index = mat_idx
            faces.append(f)
    # Flat workable ritual stone top (base sunk below gravel troughs)
    bm.faces.new(list(rings[-1])).material_index = mat_idx
    return faces


def _add_zen_triad_stone(
    bm: bmesh.types.BMesh,
    center_xy: tuple[float, float],
    rx: float,
    ry: float,
    height: float,
    *,
    z_base: float = -0.025,
    lean_xy: tuple[float, float] = (0.0, 0.0),
    crest_tilt_xy: tuple[float, float] = (0.14, -0.08),
    yaw: float = 0.0,
    seed: float = 1.0,
    segments: int = 7,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Sculpt a weathered Kyoto volcanic standing rock with an organic slanted granite ridge crest."""
    cx, cy = center_xy
    lx_lean, ly_lean = lean_xy
    tx_crest, ty_crest = crest_tilt_xy
    cyaw, syaw = math.cos(yaw), math.sin(yaw)

    # 4 sculpted profile rings finishing in a weathered beveled granite crest (not a needle pyramid!)
    levels = (
        (1.08, 1.04, z_base, 0.00, 0.00),
        (0.98, 0.96, height * 0.38, 0.34, 0.12),
        (0.76, 0.68, height * 0.78, 0.72, -0.14),
        (0.36, 0.24, height * 0.98, 0.96, -0.22),
    )
    rings: list[list[bmesh.types.BMVert]] = []
    for r_sx, r_sy, zv, lt, twist in levels:
        ring = []
        for i in range(segments):
            ang = math.tau * i / segments + twist
            wob = (
                1.0
                + 0.13 * math.sin(2.0 * ang + seed * 1.9)
                + 0.09 * math.cos(3.0 * ang - seed * 1.3)
            )
            px = math.cos(ang) * rx * r_sx * wob
            py = math.sin(ang) * ry * r_sy * wob
            wx = cx + (px * cyaw - py * syaw) + lx_lean * lt
            wy = cy + (px * syaw + py * cyaw) + ly_lean * lt
            # Natural sloped weathered ridge crest on upper rings
            slope_dz = (px * tx_crest + py * ty_crest) * (lt ** 1.3)
            strata_dz = 0.022 * height * math.sin(2.0 * ang + seed) if zv > 0.05 else 0.0
            ring.append(bm.verts.new(Vector((wx, wy, zv + slope_dz + strata_dz))))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for i in range(segments):
            inext = (i + 1) % segments
            f = bm.faces.new((r0[i], r0[inext], r1[inext], r1[i]))
            f.material_index = mat_idx
            faces.append(f)
    # Natural beveled granite ridge cap (base sunk below gravel troughs)
    bm.faces.new(list(rings[-1])).material_index = mat_idx
    return faces


def _add_river_pebble(
    bm: bmesh.types.BMesh,
    center: Sequence[float],
    rx: float,
    ry: float,
    rz: float,
    *,
    yaw: float = 0.0,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add a lean 4-tri grounded smooth-shaded river cobble or moss pillow."""
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])
    cyaw, syaw = math.cos(yaw), math.sin(yaw)
    eq = []
    for i in range(4):
        ang = math.tau * i / 4.0 + 0.35
        lx = math.cos(ang) * rx
        ly = math.sin(ang) * ry
        eq.append(bm.verts.new(Vector((cx + lx * cyaw - ly * syaw, cy + lx * syaw + ly * cyaw, cz - 0.012))))
    v_top = bm.verts.new(Vector((cx, cy, cz + rz)))
    faces: list[bmesh.types.BMFace] = []
    for i in range(4):
        inext = (i + 1) % 4
        ft = bm.faces.new((eq[i], eq[inext], v_top))
        ft.material_index = mat_idx
        faces.append(ft)
    return faces


def _finalize_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    location: Vector | Sequence[float] = (0.0, 0.0, 0.0),
    rotation: Sequence[float] = (0.0, 0.0, 0.0),
    sharp_angle_deg: float = 54.0,
) -> bpy.types.Object:
    """Finalize BMesh with outward normals, metric UVMap, crisp split edges, and clean parenting."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()

    _apply_metric_box_uv_untagged(bm, materials, default_scale=0.72)
    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    if tag_layer is not None:
        bm.faces.layers.int.remove(tag_layer)

    if sharp_angle_deg > 0.0:
        thresh = math.radians(sharp_angle_deg)
        sharp_edges = [
            e for e in bm.edges
            if len(e.link_faces) == 2 and e.calc_face_angle(0.0) > thresh
        ]
        if sharp_edges:
            bmesh.ops.split_edges(bm, edges=sharp_edges)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)

    # Keep zero COLOR_0 so all textured Japan_Static PBR meshes share the unified shader program
    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[0])

    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    obj.rotation_euler = Euler(rotation, "XYZ")

    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# Ensemble 1: Sculpted Kyoto Tsukubai Water Basin (`Detail_11_Zen_Tsukubai`)
# ---------------------------------------------------------------------------


def _build_zen_tsukubai(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
    zen_base_y: float,
) -> bpy.types.Object:
    """Sculpt Kyoto carved-boulder Tsukubai, kakehi spout, hishaku ladle & 3 ritual stones.

    Placed at Three.js `(11.80, 0.02, -0.92)` nestled right beside the SW/S Zen gravel
    edge and existing father iwakura stone `(10.35, -1.15)` while maintaining >=0.24m
    clearance from Stone A, `Prop_Shishi_Odoshi`, `Shishi_Arm_Pivot`, and South curb.
    """
    pos_bl = _t2b((11.80, zen_base_y, -0.92))
    bm = bmesh.new()
    mat_list = [
        m["granite_dark"],   # 0: carved wet boulder basin, teshoku-ishi, dark drain cobbles
        m["granite_stone"],  # 1: mae-ishi, teoke-ishi, light river cobbles
        m["bamboo_stalk"],   # 2: kakehi riser/spout, ladle rails, hishaku cup
        m["cedar_timber"],   # 3: hishaku handle
        m["cedar_dark"],     # 4: shuro-nawa palm-twine lashings
    ]

    # 1. Cleanly raised `Umi` dark-stone drainage bed collar + 3 river cobbles (clears gravel waves!)
    umi_segs = 8
    umi_outer = []
    umi_inner = []
    for i in range(umi_segs):
        ang = math.tau * i / umi_segs + 0.2
        wob = 1.0 + 0.04 * math.sin(3.0 * ang)
        umi_outer.append(bm.verts.new(Vector((math.cos(ang) * 0.345 * wob, math.sin(ang) * 0.325 * wob, -0.022))))
        umi_inner.append(bm.verts.new(Vector((math.cos(ang) * 0.310 * wob, math.sin(ang) * 0.292 * wob, 0.026))))
    for i in range(umi_segs):
        inext = (i + 1) % umi_segs
        bm.faces.new((umi_outer[i], umi_outer[inext], umi_inner[inext], umi_inner[i])).material_index = 0
    bm.faces.new(list(umi_inner)).material_index = 0

    for px, py, prx, pry, prz, pyaw, midx in (
        (-0.22, 0.14, 0.058, 0.044, 0.032, 0.4, 1),
        (0.06, 0.24, 0.054, 0.042, 0.028, 1.3, 0),
        (0.24, -0.04, 0.056, 0.044, 0.030, 2.2, 1),
    ):
        _add_river_pebble(bm, (px, py, 0.026), prx, pry, prz, yaw=pyaw, mat_idx=midx)

    # 2. Carved Kyoto River-Boulder Water Basin (`Chōzubachi`) with hollowed dark-wet well
    b_segs = 9
    # (radius, z_local, organic_factor)
    basin_profile = (
        (0.205, -0.022, 0.85),  # grounded root below gravel troughs
        (0.248, 0.135, 1.00),   # rounded water-worn natural boulder belly
        (0.232, 0.295, 0.90),   # sculpted upper boulder shoulder
        (0.188, 0.392, 0.65),   # chiseled outer lip bevel
        (0.132, 0.400, 0.08),   # crisp circular hollowed inner rim
        (0.118, 0.295, 0.04),   # recessed dark-wet water well floor
    )
    b_rings: list[list[bmesh.types.BMVert]] = []
    for r_val, z_val, org in basin_profile:
        ring = []
        for i in range(b_segs):
            ang = math.tau * i / b_segs + 0.18
            wob = 1.0 + org * (0.075 * math.sin(2.0 * ang + 0.5) + 0.045 * math.cos(3.0 * ang - 0.8))
            ring.append(bm.verts.new(Vector((math.cos(ang) * r_val * wob * 1.04, math.sin(ang) * r_val * wob * 0.96, z_val))))
        b_rings.append(ring)

    for ri in range(len(b_rings) - 1):
        r0, r1 = b_rings[ri], b_rings[ri + 1]
        for i in range(b_segs):
            inext = (i + 1) % b_segs
            bm.faces.new((r0[i], r0[inext], r1[inext], r1[i])).material_index = 0
    # Recessed dark-wet basin water floor (outer base sunk below gravel troughs)
    bm.faces.new(list(b_rings[-1])).material_index = 0

    # 3. Bamboo `Kakehi` water supply post, twine lashing & angled spout (SE back -> NW over basin)
    k_xy = (0.21, -0.27)
    k_p0 = Vector((k_xy[0], k_xy[1], -0.025))
    k_p1 = Vector((k_xy[0], k_xy[1], 0.65))
    f_post = _add_segment_cylinder(bm, k_p0, k_p1, 0.028, 0.025, segments=6, mat_idx=2, cap_start=False, cap_end=True)
    _tag_bamboo_stalk_uv(bm, f_post, p_start=k_p0, axis_dir=k_p1 - k_p0, col_index=3, v_scale=0.65)

    # Dark palm-twine lashing collar (`shuro-nawa`) at spout junction
    _add_cylinder(bm, 0.034, 0.034, 0.046, segments=6, center=(k_xy[0], k_xy[1], 0.545), mat_idx=4, cap_ends=True)

    # Diagonal protruding green bamboo spout pipe pouring cleanly over the hollowed well
    sp_p0 = Vector((k_xy[0] + 0.014, k_xy[1] - 0.016, 0.562))
    sp_p1 = Vector((0.055, -0.070, 0.468))
    f_spout = _add_segment_cylinder(bm, sp_p0, sp_p1, 0.018, 0.015, segments=6, mat_idx=2, cap_start=False, cap_end=True)
    _tag_bamboo_stalk_uv(bm, f_spout, p_start=sp_p0, axis_dir=sp_p1 - sp_p0, col_index=6, v_scale=0.65)

    # 4. Twin slim bamboo ladle-rest bars (`hishaku-oki`) + cleanly seated bamboo `Hishaku` ladle
    # Rest bars run SW <-> NE across the basin rim (angle = +38 deg in Blender XY)
    bar_ang = math.radians(38.0)
    b_dir = Vector((math.cos(bar_ang), math.sin(bar_ang), 0.0))
    b_perp = Vector((-math.sin(bar_ang), math.cos(bar_ang), 0.0))
    bar_z = 0.406
    bar_r = 0.008
    for off_s in (-0.042, 0.042):
        ctr = b_perp * (off_s + 0.035) + Vector((0.0, 0.0, bar_z))
        bp0 = ctr - b_dir * 0.175
        bp1 = ctr + b_dir * 0.175
        f_bar = _add_segment_cylinder(bm, bp0, bp1, bar_r, bar_r, segments=4, mat_idx=2, cap_start=True, cap_end=True)
        _tag_bamboo_stalk_uv(bm, f_bar, p_start=bp0, axis_dir=bp1 - bp0, col_index=8, v_scale=0.65)

    # Hishaku ladle resting centered cleanly BETWEEN & ATOP both parallel bars (zero overhang!)
    ladle_axis_ctr = b_perp * 0.035
    rail_top_z = bar_z + bar_r
    cup_h = 0.058
    cup_ctr = ladle_axis_ctr - b_dir * 0.072 + Vector((0.0, 0.0, rail_top_z + cup_h * 0.46))
    f_cup = _add_cylinder(
        bm,
        0.033,
        0.035,
        cup_h,
        segments=6,
        center=cup_ctr,
        rot=(0.0, 0.0, bar_ang),
        mat_idx=2,
        cap_ends=True,
    )
    _tag_bamboo_stalk_uv(bm, f_cup, p_start=cup_ctr - Vector((0, 0, cup_h * 0.5)), axis_dir=Vector((0, 0, 1)), col_index=10, v_scale=0.8)

    # Slender cedar handle centered right into the cup & resting flush along the twin rail line
    h_p0 = ladle_axis_ctr - b_dir * 0.052 + Vector((0.0, 0.0, rail_top_z + 0.012))
    h_p1 = ladle_axis_ctr + b_dir * 0.255 + Vector((0.0, 0.0, rail_top_z + 0.006))
    _add_segment_cylinder(bm, h_p0, h_p1, 0.0075, 0.0060, segments=4, mat_idx=3, cap_start=True, cap_end=True)

    # 5. Three Traditional Water-Worn Ritual Stones (`mae-ishi`, `teoke-ishi`, `teshoku-ishi`)
    #   - `mae-ishi`: Broad low front crouching stone (NW, facing approaching guest)
    #   - `teoke-ishi`: Medium flat-topped hot-water bucket stone (NE)
    #   - `teshoku-ishi`: Broader flat-topped candle/lantern stone (SW)
    _add_flat_top_ritual_stone(
        bm,
        center_xy=(-0.34, 0.31),
        rx=0.195,
        ry=0.145,
        height=0.115,
        z_base=-0.025,
        yaw=math.radians(-42.0),
        seed=1.4,
        segments=7,
        mat_idx=1,
    )
    _add_flat_top_ritual_stone(
        bm,
        center_xy=(0.25, 0.28),
        rx=0.148,
        ry=0.128,
        height=0.175,
        z_base=-0.025,
        yaw=math.radians(24.0),
        seed=2.7,
        segments=7,
        mat_idx=1,
    )
    _add_flat_top_ritual_stone(
        bm,
        center_xy=(-0.31, -0.25),
        rx=0.160,
        ry=0.135,
        height=0.205,
        z_base=-0.025,
        yaw=math.radians(58.0),
        seed=4.1,
        segments=7,
        mat_idx=0,
    )

    return _finalize_mesh(
        bm,
        "Detail_11_Zen_Tsukubai",
        mat_list,
        parent,
        location=pos_bl,
        sharp_angle_deg=66.0,
    )


# ---------------------------------------------------------------------------
# Ensemble 2: Classic Buddhist `Sanzon-seki` Rock Triad (`Detail_11_Sanzon_Seki`)
# ---------------------------------------------------------------------------


def _build_sanzon_seki(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
    zen_base_y: float,
) -> bpy.types.Object:
    """Sculpt asymmetric 3-stone Buddhist Zen rock triad with velvety emerald moss collars.

    Placed in the open north-center Shirakawa raked gravel (`Three.js ~[12.16, 0.02, -4.22]`),
    strictly clear of `Prop_Shishi_Odoshi` (+0.74m), existing Stone C (+0.70m), North curb
    (+0.43m), and `Collectible_Crane_4` (floating at Y=1.35m).
    """
    pos_bl = _t2b((12.16, zen_base_y, -4.22))
    bm = bmesh.new()
    mat_list = [
        m["granite_dark"],  # 0: cleaved dark volcanic granite Buddhist triad stones
        m["moss_ground"],   # 1: velvety emerald moss collar island & shoulder tufts
    ]

    # 1. Three classic `Sanzon-seki` weathered volcanic standing stones (`Shin - Gyo - So` triad)
    # Central tall Buddha stone (`Chūzon-seki`) with natural angled ridge crest
    _add_zen_triad_stone(
        bm,
        center_xy=(0.00, 0.06),
        rx=0.255,
        ry=0.205,
        height=0.82,
        z_base=-0.025,
        lean_xy=(-0.055, 0.030),
        crest_tilt_xy=(0.24, -0.10),
        yaw=math.radians(14.0),
        seed=11.3,
        segments=7,
        mat_idx=0,
    )
    # Left upright attendant (`Kyōji-seki L`) bowing subtly inward toward the central stone
    _add_zen_triad_stone(
        bm,
        center_xy=(-0.45, -0.09),
        rx=0.210,
        ry=0.175,
        height=0.50,
        z_base=-0.025,
        lean_xy=(0.065, 0.025),
        crest_tilt_xy=(-0.22, 0.12),
        yaw=math.radians(-22.0),
        seed=23.7,
        segments=6,
        mat_idx=0,
    )
    # Right broad low balancing stone (`Kyōji-seki R`)
    _add_zen_triad_stone(
        bm,
        center_xy=(0.48, -0.12),
        rx=0.255,
        ry=0.195,
        height=0.35,
        z_base=-0.025,
        lean_xy=(-0.035, -0.020),
        crest_tilt_xy=(0.18, 0.08),
        yaw=math.radians(32.0),
        seed=37.1,
        segments=6,
        mat_idx=0,
    )

    # 2. Continuous sculpted velvety emerald moss collar island embracing the triad roots
    moss_pts = (
        (-0.82, -0.12),
        (-0.70, -0.32),
        (-0.38, -0.39),
        (0.04, -0.37),
        (0.46, -0.41),
        (0.80, -0.27),
        (0.86, -0.02),
        (0.68, 0.22),
        (0.32, 0.34),
        (-0.08, 0.39),
        (-0.48, 0.29),
        (-0.76, 0.12),
    )
    n_m = len(moss_pts)
    m_ctr = Vector((0.02, -0.04, 0.078))
    ring_bot: list[bmesh.types.BMVert] = []
    ring_mid: list[bmesh.types.BMVert] = []
    ring_top: list[bmesh.types.BMVert] = []

    for i, (mx, my) in enumerate(moss_pts):
        p = Vector((mx, my, 0.0))
        to_ctr = Vector((m_ctr.x - mx, m_ctr.y - my, 0.0))
        ring_bot.append(bm.verts.new(Vector((mx, my, -0.020))))
        p_mid = p + to_ctr * 0.12
        ring_mid.append(bm.verts.new(Vector((p_mid.x, p_mid.y, 0.044 + 0.008 * math.sin(i * 1.4)))))
        p_top = p + to_ctr * 0.38
        ring_top.append(bm.verts.new(Vector((p_top.x, p_top.y, 0.074 + 0.008 * math.cos(i * 1.1)))))

    for i in range(n_m):
        inext = (i + 1) % n_m
        bm.faces.new((ring_bot[i], ring_bot[inext], ring_mid[inext], ring_mid[i])).material_index = 1
        bm.faces.new((ring_mid[i], ring_mid[inext], ring_top[inext], ring_top[i])).material_index = 1
    bm.faces.new(list(ring_top)).material_index = 1

    # Two plush emerald moss cushion collars nestled in the stone clefts
    for tx, ty, trx, try_, trz, tyaw in (
        (-0.23, 0.01, 0.150, 0.128, 0.078, 0.3),
        (0.24, -0.02, 0.160, 0.132, 0.072, -0.5),
    ):
        _add_river_pebble(bm, (tx, ty, 0.062), trx, try_, trz, yaw=tyaw, mat_idx=1)

    return _finalize_mesh(
        bm,
        "Detail_11_Sanzon_Seki",
        mat_list,
        parent,
        location=pos_bl,
        sharp_angle_deg=56.0,
    )


# ---------------------------------------------------------------------------
# Ensemble 3: Rustic `Shiori-do` Wicket Gate & `Kumade` Rake (`Detail_11_Shiorido_Kumade`)
# ---------------------------------------------------------------------------


def _build_shiorido_and_kumade(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sculpt rustic woven-bamboo `Shiori-do` garden wicket gate & wooden Zen rake (`Kumade`).

    Placed at Three.js `(14.52, 0.00, -5.68)` (rotated -10 deg yaw) right along the north-east
    transition from the Zen gravel toward the Inari steps, keeping the entire Inari stair
    corridor (`X <= 13.60`), stepping stones, Right Nobori, and East boulders 100% clear.
    """
    pos_bl = _t2b((14.52, 0.0, -5.68))
    rot_z = math.radians(-10.0)
    bm = bmesh.new()
    mat_list = [
        m["cedar_dark"],    # 0: twin rustic dark-cedar gate posts & palm-twine lashings
        m["bamboo_stalk"],  # 1: woven-bamboo shiori-do arched frame & lattice slats
        m["cedar_timber"],  # 2: wooden Zen garden rake (kumade) handle, braces, bar & 7 teeth
    ]

    # 1. Twin rustic dark-cedar gate posts (`x = +-0.52m`, height `0.96m`, grounded `-0.025m`)
    post_x = 0.52
    for sx in (-post_x, post_x):
        _add_segment_cylinder(
            bm,
            (sx, 0.0, -0.025),
            (sx, 0.0, 0.96),
            0.044,
            0.038,
            segments=6,
            mat_idx=0,
            cap_start=False,
            cap_end=True,
        )
    # Traditional bamboo latch loop (`kakegane`) & palm-twine tie on the east latch post
    _add_box(bm, (0.095, 0.088, 0.034), center=(post_x, 0.0, 0.62), mat_idx=0)
    f_latch = _add_segment_cylinder(
        bm,
        (post_x - 0.02, 0.0, 0.62),
        (post_x - 0.13, -0.02, 0.58),
        0.011,
        0.010,
        segments=4,
        mat_idx=1,
        cap_start=False,
        cap_end=True,
    )
    _tag_bamboo_stalk_uv(
        bm, f_latch, p_start=Vector((post_x - 0.02, 0.0, 0.62)), axis_dir=Vector((-1, 0, 0)), col_index=4, v_scale=0.7
    )

    # 2. Woven-bamboo `Shiori-do` gate leaf hinged at west post `(-0.52, 0.0)` and swung 26 deg ajar!
    hinge_origin = Vector((-post_x + 0.05, 0.0, 0.0))
    ajar_m = Matrix.Rotation(math.radians(26.0), 3, "Z")
    gate_normal = (ajar_m @ Vector((0.0, 1.0, 0.0))).normalized()

    def _gate_pt(gx: float, gy: float, gz: float) -> Vector:
        return hinge_origin + (ajar_m @ Vector((gx, gy, gz)))

    leaf_w = 0.90
    z_bot = 0.09
    z_shld = 0.76
    z_crown = 0.91

    # Left & right vertical bamboo frame stiles
    for idx_st, gx in enumerate((0.02, leaf_w - 0.02)):
        p0 = _gate_pt(gx, 0.0, z_bot)
        p1 = _gate_pt(gx, 0.0, z_shld)
        f_st = _add_segment_cylinder(bm, p0, p1, 0.017, 0.016, segments=4, mat_idx=1, cap_start=True, cap_end=False)
        _tag_bamboo_stalk_uv(bm, f_st, p_start=p0, axis_dir=p1 - p0, col_index=2 + idx_st * 3, v_scale=0.70)

    # Twist-free arched bent-bamboo top hoop (`yumi` arch characteristic of Kyoto shiori-do)
    arch_pts = []
    n_arch = 5
    for k in range(n_arch + 1):
        t = k / n_arch
        gx = 0.02 + t * (leaf_w - 0.04)
        gz = z_shld + (z_crown - z_shld) * math.sin(math.pi * t)
        arch_pts.append(_gate_pt(gx, 0.0, gz))
    f_arch = _add_planar_arch_tube(bm, arch_pts, gate_normal, 0.016, segments=4, mat_idx=1, cap_start=False, cap_end=False)
    _tag_bamboo_stalk_uv(bm, f_arch, p_start=arch_pts[0], axis_dir=arch_pts[-1] - arch_pts[0], col_index=5, v_scale=0.70)

    # 3 horizontal split-bamboo ledger rails
    for r_i, gz in enumerate((z_bot + 0.04, 0.43, z_shld - 0.03)):
        p0 = _gate_pt(0.01, 0.0, gz)
        p1 = _gate_pt(leaf_w - 0.01, 0.0, gz)
        f_rl = _add_segment_cylinder(bm, p0, p1, 0.012, 0.012, segments=4, mat_idx=1, cap_start=False, cap_end=False)
        _tag_bamboo_stalk_uv(bm, f_rl, p_start=p0, axis_dir=p1 - p0, col_index=7 + r_i, v_scale=0.70)

    # 3 vertical woven bamboo lattice slats (`tate-ko`) slightly staggered front/back for basket-weave depth
    for s_i, frac in enumerate((0.25, 0.50, 0.75)):
        gx = 0.02 + frac * (leaf_w - 0.04)
        gz_top = z_shld + (z_crown - z_shld) * math.sin(math.pi * frac) - 0.01
        gy_off = 0.012 if (s_i % 2 == 0) else -0.012
        p0 = _gate_pt(gx, gy_off, z_bot + 0.03)
        p1 = _gate_pt(gx, gy_off, gz_top)
        f_sl = _add_segment_cylinder(bm, p0, p1, 0.011, 0.010, segments=4, mat_idx=1, cap_start=False, cap_end=False)
        _tag_bamboo_stalk_uv(bm, f_sl, p_start=p0, axis_dir=p1 - p0, col_index=10 + s_i, v_scale=0.75)

    # Twin black palm-twine hinge lashings (`shuro-nawa`) tying gate stile cleanly to west cedar post
    for hz in (0.24, 0.68):
        _add_box(bm, (0.11, 0.075, 0.034), center=(-post_x + 0.025, 0.0, hz), mat_idx=0)

    # 3. Traditional Wooden Zen Garden Rake (`Kumade`) leaning cleanly TANGENT to west gate post!
    # Head rests on mossy ground (`z = 0.0`) on the Zen-facing (-Y_bl) side at y = -0.35;
    # handle passes cleanly tangent to the front face of the west post (post_r=0.039 + handle_r=0.014 -> y=-0.056 at z=0.88)
    # with ZERO interpenetration!
    rake_head_ctr = Vector((-post_x - 0.01, -0.35, 0.088))
    post_contact = Vector((-post_x - 0.01, -0.056, 0.88))
    handle_dir = (post_contact - rake_head_ctr).normalized()
    rake_lean_top = rake_head_ctr + handle_dir * 1.44

    # Crosshead axis runs nearly along local X (slight natural 10 deg casual angle)
    head_yaw = math.radians(-10.0)
    head_x = Vector((math.cos(head_yaw), math.sin(head_yaw), 0.0)).normalized()
    tooth_down = Vector((0.0, 0.0, -1.0))
    head_y = tooth_down.cross(head_x).normalized()

    # Long slender tapered wooden cedar handle (`1.44m`)
    _add_segment_cylinder(
        bm,
        rake_head_ctr - handle_dir * 0.015,
        rake_lean_top,
        0.015,
        0.013,
        segments=4,
        mat_idx=2,
        cap_start=True,
        cap_end=True,
    )

    # Dark twine neck binding at handle-to-crosshead mortise
    _add_segment_cylinder(
        bm,
        rake_head_ctr + handle_dir * 0.01,
        rake_head_ctr + handle_dir * 0.06,
        0.020,
        0.019,
        segments=4,
        mat_idx=0,
        cap_start=True,
        cap_end=True,
    )

    # Wide wooden crosshead bar (`0.46m` wide)
    bar_hw = 0.23
    _add_segment_cylinder(
        bm,
        rake_head_ctr - head_x * bar_hw,
        rake_head_ctr + head_x * bar_hw,
        0.022,
        0.022,
        segments=4,
        mat_idx=2,
        cap_start=True,
        cap_end=True,
    )

    # Twin diagonal cedar V-brace struts stiffening crosshead to handle
    brace_anchor = rake_head_ctr + handle_dir * 0.24
    for s_side in (-1.0, 1.0):
        b_end = rake_head_ctr + head_x * (s_side * 0.155)
        _add_segment_cylinder(
            bm,
            b_end,
            brace_anchor,
            0.009,
            0.009,
            segments=4,
            mat_idx=2,
            cap_start=False,
            cap_end=False,
        )

    # 7 crisp tapered wooden Karesansui rake teeth (`ha`) kissing mossy ground (`z = 0.000`)
    n_teeth = 7
    for ti in range(n_teeth):
        frac = -1.0 + 2.0 * (ti / (n_teeth - 1))
        t_top = rake_head_ctr + head_x * (frac * 0.202) - Vector((0.0, 0.0, 0.012))
        t_tip = Vector((t_top.x, t_top.y, 0.000)) - head_y * 0.008
        hw_x = 0.0085
        hw_y = 0.0125
        v_base = [
            bm.verts.new(t_top - head_x * hw_x - head_y * hw_y),
            bm.verts.new(t_top + head_x * hw_x - head_y * hw_y),
            bm.verts.new(t_top + head_x * hw_x + head_y * hw_y),
            bm.verts.new(t_top - head_x * hw_x + head_y * hw_y),
        ]
        v_apex = bm.verts.new(t_tip)
        for k in range(4):
            kn = (k + 1) % 4
            bm.faces.new((v_base[kn], v_base[k], v_apex)).material_index = 2

    return _finalize_mesh(
        bm,
        "Detail_11_Shiorido_Kumade",
        mat_list,
        parent,
        location=pos_bl,
        rotation=(0.0, 0.0, rot_z),
        sharp_angle_deg=48.0,
    )


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> list:
    """Build Detail 11 Kyoto Zen Tsukubai, Sanzon-seki triad & Shiori-do/Kumade gate.

    Parents all `Detail_11_*` meshes to `groups["Japan_Static"]` and returns the list
    of created `bpy.types.Object` instances.
    """
    parent = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if parent is None:
        parent = bpy.data.objects.get("Japan_Static")
    if parent is None:
        parent = bpy.data.objects.new("Japan_Static", None)
        parent.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(parent)
        if isinstance(groups, dict):
            groups["Japan_Static"] = parent

    _, _, _, _, zen_base_y = _resolve_zen_bounds(layout)

    resolved_mats = {
        "granite_dark": _get_or_create_material("Mat_JP_Granite_Dark", mats),
        "granite_stone": _get_or_create_material("Mat_JP_Granite_Stone", mats),
        "bamboo_stalk": _get_or_create_material("Mat_JP_Bamboo_Stalk", mats),
        "cedar_timber": _get_or_create_material("Mat_JP_Cedar_Timber", mats),
        "cedar_dark": _get_or_create_material("Mat_JP_Cedar_Dark_Tex", mats),
        "moss_ground": _get_or_create_material("Mat_JP_Moss_Ground", mats),
    }

    created = [
        _build_zen_tsukubai(parent, resolved_mats, zen_base_y),
        _build_sanzon_seki(parent, resolved_mats, zen_base_y),
        _build_shiorido_and_kumade(parent, resolved_mats),
    ]
    return created


# ---------------------------------------------------------------------------
# Standalone CLI Verification Entrypoint
# ---------------------------------------------------------------------------


def _count_tris(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _world_bbox(objs: Sequence[bpy.types.Object]) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    bpy.context.view_layer.update()
    pts: list[Vector] = []
    for obj in objs:
        if obj.type != "MESH" or obj.data is None:
            continue
        mw = obj.matrix_world
        for v in obj.data.vertices:
            pts.append(mw @ v.co)
    if not pts:
        return ((0.0, 0.0, 0.0), (0.0, 0.0, 0.0))
    return (
        (min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)),
        (max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)),
    )


def _run_standalone_verification() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)

    layout_path = Path(__file__).resolve().parent.parent / "japan_layout.json"
    layout: dict[str, Any] = {}
    if layout_path.exists():
        layout = json.loads(layout_path.read_text(encoding="utf-8"))

    japan_static = bpy.data.objects.new("Japan_Static", None)
    japan_static.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(japan_static)
    groups = {"Japan_Static": japan_static}

    objs = build_detail(layout, groups, mats=None)
    bpy.context.view_layer.update()

    total_tris = 0
    all_mats: set[str] = set()
    print("\n=== Detail 11: Kyoto Zen Tsukubai, Sanzon-seki & Shiori-do Verification ===")
    for obj in objs:
        assert obj.name.startswith("Detail_11_"), f"Unexpected object name: {obj.name}"
        assert obj.parent == japan_static, f"{obj.name} not parented to Japan_Static"
        mesh = obj.data
        assert mesh.uv_layers.get("UVMap") is not None, f"{obj.name} missing UVMap"
        assert len(mesh.color_attributes) == 0, f"{obj.name} should not carry COLOR_0"

        tris = _count_tris(obj)
        total_tris += tris
        bmin, bmax = _world_bbox([obj])
        t_x = (bmin[0], bmax[0])
        t_y = (bmin[2], bmax[2])
        t_z = (-bmax[1], -bmin[1])

        # Verify zero penetration into Cabin Cutout
        in_cutout = (
            t_x[0] < _CABIN_CUTOUT_X[1]
            and t_x[1] > _CABIN_CUTOUT_X[0]
            and t_z[0] < _CABIN_CUTOUT_Z[1]
            and t_z[1] > _CABIN_CUTOUT_Z[0]
        )
        assert not in_cutout, f"{obj.name} overlaps Cabin Cutout: X={t_x}, Z={t_z}"

        # Verify zero collision with Prop_Shishi_Odoshi & Shishi_Arm_Pivot (Three.js X[11.32..12.68], Z[-3.00..-1.64])
        hits_shishi = (
            t_x[0] < 12.68 and t_x[1] > 11.32 and t_z[0] < -1.64 and t_z[1] > -3.00
        )
        assert not hits_shishi, f"{obj.name} overlaps Prop_Shishi_Odoshi: X={t_x}, Z={t_z}"

        # Verify zero NaN & zero degenerate faces
        for v in mesh.vertices:
            assert all(math.isfinite(c) for c in v.co), f"Non-finite vert in {obj.name}"
        for p in mesh.polygons:
            assert p.area > 1e-8, f"Zero-area polygon in {obj.name}: {p.index}"

        # Verify lean Principled BSDF materials
        for mat in mesh.materials:
            assert mat is not None
            all_mats.add(mat.name)
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            assert bsdf is not None, f"{mat.name} missing Principled BSDF"
            assert abs(bsdf.inputs["Coat Weight"].default_value) < 1e-5
            assert abs(bsdf.inputs["Sheen Weight"].default_value) < 1e-5
            assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5

        print(
            f"  - {obj.name:26s} tris={tris:4d}  "
            f"Three X[{t_x[0]:6.2f},{t_x[1]:6.2f}] Y[{t_y[0]:5.2f},{t_y[1]:5.2f}] Z[{t_z[0]:6.2f},{t_z[1]:6.2f}]"
        )

    bmin_all, bmax_all = _world_bbox(objs)
    t_all_min = (bmin_all[0], bmin_all[2], -bmax_all[1])
    t_all_max = (bmax_all[0], bmax_all[2], -bmin_all[1])
    print(f"  TOTAL TRIS : {total_tris} (budget: 500-850)")
    print(f"  MATERIALS  : {sorted(all_mats)}")
    print(
        f"  WORLD BBOX (Blender) : min=({bmin_all[0]:.3f}, {bmin_all[1]:.3f}, {bmin_all[2]:.3f}) "
        f"max=({bmax_all[0]:.3f}, {bmax_all[1]:.3f}, {bmax_all[2]:.3f})"
    )
    print(
        f"  WORLD BBOX (Three.js): min=({t_all_min[0]:.3f}, {t_all_min[1]:.3f}, {t_all_min[2]:.3f}) "
        f"max=({t_all_max[0]:.3f}, {t_all_max[1]:.3f}, {t_all_max[2]:.3f})"
    )
    assert 500 <= total_tris <= 850, f"Total tris {total_tris} outside required [500, 850] budget!"
    print("  STATUS     : PASS")


if __name__ == "__main__":
    _run_standalone_verification()
