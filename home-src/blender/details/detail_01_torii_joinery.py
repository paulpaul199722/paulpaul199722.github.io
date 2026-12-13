#!/usr/bin/env python3
"""Architectural detail builder 01: Torii Gate Sacred Joinery & Stone Base.

Adds high-craft shrine joinery and masonry details precisely fitted to
`Prop_Torii_Gate` (canonical Three.js pivot `[-4.2, 0.0, 12.2]` -> Blender
`(-4.2, -12.2, 0.0)`):
  1. `Detail_01_Shimenawa` — Helically braided 3-ply sacred Shimenawa straw rope
     slung in a tapered catenary curve beneath the `nuki` tie-beam, with twin
     vertical suspension cords (`tsuri-himo`).
  2. `Detail_01_Shide` — 5 crisply folded 4-pleat white paper `Shide` streamers
     suspended along the Shimenawa belly (`Mat_JP_Cream_Plaster`).
  3. `Detail_01_Brass_Fittings` — Conformal brushed-brass upturned `kasagi`
     ridge end-caps + crest spines, `shimaki` tip caps, `nuki` pillar-flank
     clamping brackets, and `nuki` under-beam suspension brackets
     (`Mat_JP_Gold_Brass`).
  4. `Detail_01_Stone_Base` — Grounded chamfered granite foundation curbs
     (`kiso-ishi`), carved octagonal `nemaki` column collar rings, and twin
     carved hexagonal stone wheel-guards (`ishi-dome`) grounded at `Z=0`
     (`Mat_JP_Granite_Dark` / `Mat_JP_Granite_Stone`).

Public entrypoint:
    build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list

Standalone test:
    /opt/homebrew/bin/blender --background --factory-startup --python-exit-code 1 \\
        --python home-src/blender/details/detail_01_torii_joinery.py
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
# Canonical Torii Geometry Constants (matched to build_japan_landmarks.py)
# ---------------------------------------------------------------------------

DEFAULT_TORII_PIVOT_THREE: tuple[float, float, float] = (-4.2, 0.0, 12.2)

# Main Myojin Torii dimensions from `_build_torii_gate` (local Blender meters)
_PILLAR_HALF_X = 1.99
_PILLAR_TOP_X = 1.84
_PILLAR_TOP_Z = 3.84
_NUKI_Z = 3.12
_NUKI_DEPTH_Y = 0.16
_NUKI_HEIGHT_Z = 0.24
_SHIMAKI_HALF_SPAN = 2.38
_KASAGI_HALF_SPAN = 2.54

# Cabin Cutout bounds in Three.js (X, Z) — strictly excluded
_CUTOUT_X_MIN, _CUTOUT_X_MAX = -8.08, 8.08
_CUTOUT_Z_MIN, _CUTOUT_Z_MAX = -7.58, 7.58

# Per-material metric UV scales matching build_japan_landmarks.py
_MATERIAL_UV_SCALE: dict[str, float] = {
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Gold_Brass": 1.00,
    "Mat_JP_Cream_Plaster": 1.00,
}

# Fallback material specifications (strictly lean Principled BSDF, zero Clearcoat/Sheen/Specular ext)
_MATERIAL_SPECS: dict[str, dict[str, Any]] = {
    "Mat_JP_Cedar_Timber": {
        "aliases": ("cedar_timber", "hinoki", "Mat_JP_Cedar_Timber"),
        "hex": "#c29b66",
        "roughness": 0.72,
        "metallic": 0.0,
    },
    "Mat_JP_Cream_Plaster": {
        "aliases": ("cream_plaster", "washi_white", "shide_paper", "Mat_JP_Cream_Plaster"),
        "hex": "#f4efe3",
        "roughness": 0.86,
        "metallic": 0.0,
    },
    "Mat_JP_Gold_Brass": {
        "aliases": ("gold_brass", "brass", "Mat_JP_Gold_Brass"),
        "hex": "#cfa24a",
        "roughness": 0.32,
        "metallic": 0.82,
    },
    "Mat_JP_Granite_Dark": {
        "aliases": ("granite_dark", "basalt_dark", "Mat_JP_Granite_Dark"),
        "hex": "#4b5158",
        "roughness": 0.78,
        "metallic": 0.02,
    },
    "Mat_JP_Granite_Stone": {
        "aliases": ("granite_stone", "stone_mossy", "Mat_JP_Granite_Stone"),
        "hex": "#929490",
        "roughness": 0.78,
        "metallic": 0.02,
    },
}


# ---------------------------------------------------------------------------
# Coordinate, Layout & Lean Material Helpers
# ---------------------------------------------------------------------------


def _three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front]."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def _blender_to_three(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) -> Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        float(alpha),
    )


def _resolve_torii_pivot(layout: dict | None) -> tuple[float, float, float]:
    """Resolve Prop_Torii_Gate Three.js [x, y, z] pivot from layout dict, else canonical default."""
    if isinstance(layout, dict):
        props_sec = layout.get("props")
        if isinstance(props_sec, dict) and "Prop_Torii_Gate" in props_sec:
            entry = props_sec["Prop_Torii_Gate"]
            if isinstance(entry, dict):
                p = entry.get("pivot") or entry.get("position")
                if p and len(p) >= 3:
                    return (float(p[0]), float(p[1]), float(p[2]))
            elif isinstance(entry, (list, tuple)) and len(entry) >= 3:
                return (float(entry[0]), float(entry[1]), float(entry[2]))
        elif isinstance(props_sec, list):
            for item in props_sec:
                if not isinstance(item, dict):
                    continue
                if item.get("nodeName") == "Prop_Torii_Gate" or item.get("name") == "Prop_Torii_Gate":
                    p = item.get("pivot") or item.get("position")
                    if p and len(p) >= 3:
                        return (float(p[0]), float(p[1]), float(p[2]))
    return DEFAULT_TORII_PIVOT_THREE


def _get_or_create_material(
    mat_name: str,
    mats: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse existing sanctuary material or create a lean standalone Principled BSDF fallback."""
    existing = bpy.data.materials.get(mat_name)
    if existing is not None:
        return existing

    spec = _MATERIAL_SPECS[mat_name]
    if isinstance(mats, dict):
        for key in spec["aliases"]:
            candidate = mats.get(key)
            if candidate is not None and isinstance(candidate, bpy.types.Material):
                return candidate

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
    mat.diffuse_color = rgba
    return mat


# ---------------------------------------------------------------------------
# BMesh Sculpting & Metric UV Helpers
# ---------------------------------------------------------------------------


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


def _xf_matrix(
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
) -> Matrix:
    return Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()


def _bm_add_box(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    *,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    scale_m = Matrix.Diagonal((float(size[0]), float(size[1]), float(size[2]), 1.0))
    bmesh.ops.transform(bm, matrix=_xf_matrix(center, rot) @ scale_m, verts=verts)
    new_faces = [f for f in bm.faces if f not in prev_faces]
    for f in new_faces:
        f.material_index = mat_idx
    return new_faces


def _bm_add_loft(
    bm: bmesh.types.BMesh,
    sections: Sequence[Sequence[tuple[float, float, float]]],
    *,
    mat_idx: int = 0,
    band_mat_indices: Sequence[int] | None = None,
    cap_start: bool = True,
    cap_end: bool = True,
    close_ring: bool = True,
) -> tuple[list[list[bmesh.types.BMVert]], list[bmesh.types.BMFace]]:
    """Loft a closed/open ring stack with clean quad topology and optional per-band materials."""
    if len(sections) < 2:
        return [], []
    rings: list[list[bmesh.types.BMVert]] = [
        [bm.verts.new(Vector(p)) for p in sec] for sec in sections
    ]
    n_pts = len(rings[0])
    new_faces: list[bmesh.types.BMFace] = []

    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        band_mat = band_mat_indices[i] if band_mat_indices is not None else mat_idx
        limit = n_pts if close_ring else n_pts - 1
        for j in range(limit):
            jn = (j + 1) % n_pts
            try:
                f = bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
                f.material_index = band_mat
                new_faces.append(f)
            except ValueError:
                pass

    if cap_start and close_ring and n_pts >= 3:
        try:
            f0 = bm.faces.new(list(reversed(rings[0])))
            f0.material_index = band_mat_indices[0] if band_mat_indices is not None else mat_idx
            new_faces.append(f0)
        except ValueError:
            pass

    if cap_end and close_ring and n_pts >= 3:
        try:
            f1 = bm.faces.new(list(rings[-1]))
            f1.material_index = band_mat_indices[-1] if band_mat_indices is not None else mat_idx
            new_faces.append(f1)
        except ValueError:
            pass

    return rings, new_faces


def _bm_add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    *,
    segments: int = 8,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    phase_rad: float = 0.0,
    mat_idx: int = 0,
    band_mat_indices: Sequence[int] | None = None,
    cap_bottom: bool = True,
    cap_top: bool = True,
) -> list[bmesh.types.BMFace]:
    cx, cy, cz = center
    sections: list[list[tuple[float, float, float]]] = []
    for rad, z_val in profile_rz:
        ring: list[tuple[float, float, float]] = []
        for s in range(segments):
            ang = phase_rad + (2.0 * math.pi * s) / segments
            ring.append((cx + math.cos(ang) * rad, cy + math.sin(ang) * rad, cz + z_val))
        sections.append(ring)
    _, faces = _bm_add_loft(
        bm,
        sections,
        mat_idx=mat_idx,
        band_mat_indices=band_mat_indices,
        cap_start=cap_bottom,
        cap_end=cap_top,
        close_ring=True,
    )
    return faces


def _apply_metric_box_uv_untagged(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
) -> None:
    """Apply metric world-scale box UV projection to all faces without explicit UV tags."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    mat_scales = [_MATERIAL_UV_SCALE.get(m.name, 1.0) for m in materials]

    for f in bm.faces:
        if tag_layer is not None and f[tag_layer] == 1:
            continue
        f_scale = mat_scales[f.material_index] if 0 <= f.material_index < len(mat_scales) else 1.0
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            co = loop.vert.co
            if nz >= nx and nz >= ny:
                loop[uv_layer].uv = (co.x * f_scale, co.y * f_scale)
            elif nx >= ny:
                loop[uv_layer].uv = (co.y * f_scale, co.z * f_scale)
            else:
                loop[uv_layer].uv = (co.x * f_scale, co.z * f_scale)


def _finalize_detail_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object | None,
    location: Vector,
    *,
    sharp_angle_deg: float = 46.0,
) -> bpy.types.Object:
    """Recalculate outward normals, generate metric UVMap, strip vertex colors, and link object."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()

    # Guarantee ZERO COLOR_0 leaks on textured/metallic sanctuary materials
    for col_layer in list(bm.loops.layers.color):
        bm.loops.layers.color.remove(col_layer)

    _apply_metric_box_uv_untagged(bm, materials)
    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    if tag_layer is not None:
        bm.faces.layers.int.remove(tag_layer)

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

    for mat in materials:
        mesh.materials.append(mat)

    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = location.copy()
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")

    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# Shimenawa Catenary Helpers (Shared by Rope, Shide & Brass Brackets)
# ---------------------------------------------------------------------------

_ROPE_HALF_SPAN_X = 1.76
_ROPE_END_Z = 2.905
_ROPE_SAG_Z = 0.245


def _shimenawa_center_z(u: float) -> float:
    """Gentle traditional drum-bellied catenary center height beneath nuki (z=3.00)."""
    # At u=0 -> z=2.660m; at u=+-1 -> z=2.905m (tucked cleanly into pillars below kusabi z=2.925)
    t = max(0.0, 1.0 - u * u)
    return _ROPE_END_Z - _ROPE_SAG_Z * (t ** 1.12)


def _shimenawa_radius(u: float) -> float:
    """Drum-bellied radius profile: thick braided center (~9.2cm), gracefully tapered ends (~2.3cm)."""
    t = max(0.0, 1.0 - u * u)
    return 0.023 + 0.069 * (t ** 0.85)


# ---------------------------------------------------------------------------
# Part 1: Braided Sacred Shimenawa Straw Rope (`Detail_01_Shimenawa`)
# ---------------------------------------------------------------------------


def _build_shimenawa(
    pivot_bl: Vector,
    parent: bpy.types.Object | None,
    mat_cedar: bpy.types.Material,
) -> bpy.types.Object:
    """Build plump twin-strand helically braided Shimenawa straw rope + twin suspension cords."""
    bm = bmesh.new()
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_uv_tag(bm)

    n_segs = 10
    n_sides = 5  # Smooth-shaded plump circular strands (106 tris/strand x 2 = 212 tris)
    total_twist_rad = 1.65 * 2.0 * math.pi  # ~3.3 lush helical strand crossovers across 3.52m span
    uv_scale = _MATERIAL_UV_SCALE["Mat_JP_Cedar_Timber"]

    # Build 2 physically intertwined, tapered straw rope strands spiraling around the catenary spine
    for strand_i in range(2):
        phase = strand_i * math.pi
        strand_pts: list[Vector] = []
        strand_rads: list[float] = []
        arc_lens: list[float] = [0.0]

        for i in range(n_segs + 1):
            u = -1.0 + 2.0 * i / n_segs
            r_env = _shimenawa_radius(u)
            tw = phase + (u + 1.0) * 0.5 * total_twist_rad
            # Offset each strand cleanly around the catenary spine so both plump coils interlock tightly
            offset_r = r_env * 0.44
            cx = u * _ROPE_HALF_SPAN_X
            cy = math.cos(tw) * offset_r
            cz = _shimenawa_center_z(u) + math.sin(tw) * offset_r
            pt = Vector((cx, cy, cz))
            strand_pts.append(pt)
            strand_rads.append(r_env * 0.64)
            if i > 0:
                arc_lens.append(arc_lens[-1] + (pt - strand_pts[i - 1]).length)

        # Parallel-transport frame along the 3D helical strand polyline (zero twist flips)
        tangents: list[Vector] = []
        for i in range(n_segs + 1):
            if i == 0:
                t = strand_pts[1] - strand_pts[0]
            elif i == n_segs:
                t = strand_pts[-1] - strand_pts[-2]
            else:
                t = strand_pts[i + 1] - strand_pts[i - 1]
            tangents.append(t.normalized())

        ref = Vector((0.0, 0.0, 1.0)) if abs(tangents[0].z) < 0.85 else Vector((0.0, 1.0, 0.0))
        norm = tangents[0].cross(ref).normalized()
        binorm = tangents[0].cross(norm).normalized()

        sections: list[list[tuple[float, float, float]]] = []
        for i in range(n_segs + 1):
            if i > 0:
                prev_t = tangents[i - 1]
                cur_t = tangents[i]
                axis = prev_t.cross(cur_t)
                if axis.length > 1e-6:
                    ang_rot = math.acos(max(-1.0, min(1.0, prev_t.dot(cur_t))))
                    q = Matrix.Rotation(ang_rot, 3, axis.normalized())
                    norm = (q @ norm).normalized()
                    binorm = cur_t.cross(norm).normalized()
            p = strand_pts[i]
            rad = strand_rads[i]
            sec: list[tuple[float, float, float]] = []
            for s in range(n_sides):
                a = (2.0 * math.pi * s) / n_sides
                v = p + (norm * math.cos(a) + binorm * math.sin(a)) * rad
                sec.append((v.x, v.y, v.z))
            sections.append(sec)

        rings, _ = _bm_add_loft(
            bm, sections, mat_idx=0, cap_start=True, cap_end=True, close_ring=True
        )

        # Align vertical texture grain of Mat_JP_Cedar_Timber ALONG the braided strand (V = arc_len)
        for i in range(n_segs):
            v0_m = arc_lens[i] * uv_scale
            v1_m = arc_lens[i + 1] * uv_scale
            circ0 = 2.0 * math.pi * strand_rads[i] * uv_scale
            circ1 = 2.0 * math.pi * strand_rads[i + 1] * uv_scale
            r0, r1 = rings[i], rings[i + 1]
            for s in range(n_sides):
                sn = (s + 1) % n_sides
                f = bm.faces.get((r0[s], r0[sn], r1[sn], r1[s]))
                if f is None:
                    continue
                f[tag_layer] = 1
                u0a = (s / n_sides) * circ0 + v0_m * 0.25
                u0b = ((s + 1) / n_sides) * circ0 + v0_m * 0.25
                u1a = (s / n_sides) * circ1 + v1_m * 0.25
                u1b = ((s + 1) / n_sides) * circ1 + v1_m * 0.25
                uvs = ((u0a, v0_m), (u0b, v0_m), (u1b, v1_m), (u1a, v1_m))
                for loop, uv in zip(f.loops, uvs):
                    loop[uv_layer].uv = uv

    # Twin slender braided suspension cords (`tsuri-himo`) anchoring rope shoulders to nuki brackets
    for side in (-1.0, 1.0):
        u_tie = side * 0.43  # x = +-0.757m
        x_tie = u_tie * _ROPE_HALF_SPAN_X
        z_bot = _shimenawa_center_z(u_tie)  # anchored deep into braided strand core (zero gap)
        z_top = _NUKI_Z - _NUKI_HEIGHT_Z * 0.5 + 0.008  # tucked 8mm into nuki underside bracket
        _bm_add_lathe(
            bm,
            ((0.015, z_bot), (0.014, z_top)),
            segments=3,
            center=(x_tie, 0.0, 0.0),
            phase_rad=math.pi * 0.5,
            mat_idx=0,
            cap_bottom=True,
            cap_top=True,
        )

    return _finalize_detail_mesh(
        bm,
        "Detail_01_Shimenawa",
        [mat_cedar],
        parent,
        pivot_bl,
        sharp_angle_deg=80.0,
    )


# ---------------------------------------------------------------------------
# Part 2: 5 Folded White Paper `Shide` (`Detail_01_Shide`)
# ---------------------------------------------------------------------------


def _add_folded_shide_ribbon(
    bm: bmesh.types.BMesh,
    top_pos: tuple[float, float, float],
    *,
    scale: float = 1.0,
    flip_x: float = 1.0,
    mat_idx: int = 0,
) -> None:
    """Sculpt one continuous watertight 4-pleat zigzag paper Shide ribbon with metric planar UVs."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_uv_tag(bm)

    tx, ty, tz = top_pos
    s = scale
    fx = flip_x
    half_t = 0.004  # 8mm crisp manifold thickness so visible from both front (-Y) and back (+Y)

    # 5 cross-section rungs forming 4 alternating crisp lightning-bolt pleats (`/` `\` `/` `\`)
    # Each rung: (left_x, right_x, z_offset, y_flutter) in local meters before scaling
    rungs = (
        (-0.022, +0.022,  0.000,  0.000),  # 0: tucked cleanly into Shimenawa belly
        (+0.008, +0.060, -0.082, -0.010),  # 1: 1st sharp fold right
        (-0.052, +0.002, -0.162, +0.010),  # 2: 2nd sharp fold left
        (+0.004, +0.058, -0.242, -0.010),  # 3: 3rd sharp fold right
        (-0.036, +0.012, -0.320, +0.006),  # 4: lower tapered tip
    )

    sections: list[list[tuple[float, float, float]]] = []
    for lx, rx, dz, dy in rungs:
        x_a = tx + min(lx * fx, rx * fx) * s
        x_b = tx + max(lx * fx, rx * fx) * s
        y_c = ty + dy * s
        z_c = tz + dz * s
        # 4-vertex rectangular cross-section: front-left, front-right, back-right, back-left
        sections.append([
            (x_a, y_c - half_t, z_c),
            (x_b, y_c - half_t, z_c),
            (x_b, y_c + half_t, z_c),
            (x_a, y_c + half_t, z_c),
        ])

    _, faces = _bm_add_loft(bm, sections, mat_idx=mat_idx, cap_start=True, cap_end=True, close_ring=True)

    # Planar metric UV projection on X-Z plane (proportional to meters)
    uv_scale = _MATERIAL_UV_SCALE["Mat_JP_Cream_Plaster"]
    for f in faces:
        f[tag_layer] = 1
        for loop in f.loops:
            co = loop.vert.co
            loop[uv_layer].uv = ((co.x - tx) * uv_scale, (co.z - tz) * uv_scale)


def _build_shide_streamers(
    pivot_bl: Vector,
    parent: bpy.types.Object | None,
    mat_cream: bpy.types.Material,
) -> bpy.types.Object:
    """Build 5 symmetrical zig-zag folded white paper Shide suspended from the Shimenawa."""
    bm = bmesh.new()

    # Exact 5 Shide stations with hierarchical ceremonial scale (largest at center)
    shide_specs = (
        (-0.64, 0.86, -1.0),
        (-0.32, 0.95,  1.0),
        ( 0.00, 1.05,  1.0),
        (+0.32, 0.95, -1.0),
        (+0.64, 0.86,  1.0),
    )

    for u_pos, scale, flip_x in shide_specs:
        x_pos = u_pos * _ROPE_HALF_SPAN_X
        # Anchor top edge solidly inside twin braided rope belly (zero floating gap at any twist phase)
        z_top = _shimenawa_center_z(u_pos) - _shimenawa_radius(u_pos) * 0.25
        _add_folded_shide_ribbon(bm, (x_pos, 0.0, z_top), scale=scale, flip_x=flip_x, mat_idx=0)

    return _finalize_detail_mesh(
        bm,
        "Detail_01_Shide",
        [mat_cream],
        parent,
        pivot_bl,
        sharp_angle_deg=25.0,
    )


# ---------------------------------------------------------------------------
# Part 3: Brushed-Brass `Kasa` Ridge End-Caps & Tie Brackets (`Detail_01_Brass_Fittings`)
# ---------------------------------------------------------------------------


def _kasagi_section(u: float, expand: float = 0.008) -> list[tuple[float, float, float]]:
    """Exact conformal pentagonal cross-section of Torii kasagi expanded by `expand` meters."""
    au = abs(u)
    sori = 0.24 * (au ** 2.3)
    x_ka = u * _KASAGI_HALF_SPAN
    x_top_ka = x_ka * (1.035 if au > 0.7 else 1.0)
    z_ka = 3.98 + sori * 1.08
    w_ka = 0.23 + 0.05 * au
    h_ridge = 0.21 + 0.03 * au

    return [
        (x_ka, -(w_ka + expand), z_ka - expand * 0.6),
        (x_ka, +(w_ka + expand), z_ka - expand * 0.6),
        (x_top_ka, +(w_ka + 0.025 + expand), z_ka + 0.105 + expand * 0.4),
        (x_top_ka, 0.0, z_ka + h_ridge + expand),
        (x_top_ka, -(w_ka + 0.025 + expand), z_ka + 0.105 + expand * 0.4),
    ]


def _kasagi_ridge_crest_section(u: float) -> list[tuple[float, float, float]]:
    """Triangular-prism brass ridge crest spine seated atop the kasagi peak."""
    au = abs(u)
    sori = 0.24 * (au ** 2.3)
    x_ka = u * _KASAGI_HALF_SPAN
    x_top_ka = x_ka * (1.035 if au > 0.7 else 1.0)
    z_ka = 3.98 + sori * 1.08
    h_ridge = 0.21 + 0.03 * au
    z_base = z_ka + h_ridge - 0.004
    return [
        (x_top_ka, -0.052, z_base),
        (x_top_ka, +0.052, z_base),
        (x_top_ka,  0.000, z_base + 0.038),
    ]


def _shimaki_section(u: float, expand: float = 0.007) -> list[tuple[float, float, float]]:
    """Exact conformal 4-vertex cross-section of Torii shimaki expanded by `expand` meters."""
    au = abs(u)
    sori = 0.24 * (au ** 2.3)
    x_sh = u * _SHIMAKI_HALF_SPAN
    z_sh = 3.84 + sori
    tip_flare_y = 0.15 + 0.03 * au
    return [
        (x_sh, -(tip_flare_y + expand), z_sh - expand),
        (x_sh, +(tip_flare_y + expand), z_sh - expand),
        (x_sh, +(tip_flare_y + 0.02 + expand), z_sh + 0.15 + expand),
        (x_sh, -(tip_flare_y + 0.02 + expand), z_sh + 0.15 + expand),
    ]


def _build_brass_fittings(
    pivot_bl: Vector,
    parent: bpy.types.Object | None,
    mat_brass: bpy.types.Material,
) -> bpy.types.Object:
    """Build brushed-brass kasagi ridge end-caps, shimaki tip caps & nuki tie brackets."""
    bm = bmesh.new()

    for side in (-1.0, 1.0):
        # 1. Conformal brushed-brass kasagi upturned ridge end-cap (`u = +-0.88 .. +-1.016`)
        u_inner_k = side * 0.88
        u_outer_k = side * 1.016
        k_secs = (
            [_kasagi_section(u_outer_k), _kasagi_section(u_inner_k)]
            if side < 0.0
            else [_kasagi_section(u_inner_k), _kasagi_section(u_outer_k)]
        )
        _bm_add_loft(bm, k_secs, mat_idx=0, cap_start=True, cap_end=True, close_ring=True)

        # Raised triangular-prism brass ridge crest spine crowning each kasagi tip cap
        c_secs = (
            [_kasagi_ridge_crest_section(u_outer_k), _kasagi_ridge_crest_section(side * 0.85)]
            if side < 0.0
            else [_kasagi_ridge_crest_section(side * 0.85), _kasagi_ridge_crest_section(u_outer_k)]
        )
        _bm_add_loft(bm, c_secs, mat_idx=0, cap_start=True, cap_end=True, close_ring=True)

        # 2. Conformal brushed-brass shimaki under-beam tip end-cap (`u = +-0.90 .. +-1.015`)
        u_inner_s = side * 0.90
        u_outer_s = side * 1.015
        s_secs = (
            [_shimaki_section(u_outer_s), _shimaki_section(u_inner_s)]
            if side < 0.0
            else [_shimaki_section(u_inner_s), _shimaki_section(u_outer_s)]
        )
        _bm_add_loft(bm, s_secs, mat_idx=0, cap_start=True, cap_end=True, close_ring=True)

        # 3. Brushed-brass nuki tie-bracket clamping collars flanking both sides of each pillar/kusabi
        # Existing kusabi boxes span x=[1.588..2.148]; collars sit cleanly at x=+-1.54 and x=+-2.19
        for x_band in (side * 1.54, side * 2.19):
            _bm_add_box(
                bm,
                (0.062, _NUKI_DEPTH_Y + 0.024, _NUKI_HEIGHT_Z + 0.024),
                center=(x_band, 0.0, _NUKI_Z),
                mat_idx=0,
            )

        # 4. Brushed-brass under-nuki suspension tie-brackets anchoring the Shimenawa cords
        x_tie = side * 0.43 * _ROPE_HALF_SPAN_X
        _bm_add_box(
            bm,
            (0.072, _NUKI_DEPTH_Y + 0.020, 0.046),
            center=(x_tie, 0.0, _NUKI_Z - _NUKI_HEIGHT_Z * 0.5 + 0.012),
            mat_idx=0,
        )

    return _finalize_detail_mesh(
        bm,
        "Detail_01_Brass_Fittings",
        [mat_brass],
        parent,
        pivot_bl,
        sharp_angle_deg=35.0,
    )


# ---------------------------------------------------------------------------
# Part 4: Carved Granite Collar Rings (`nemaki`) & Twin Stone Wheel-Guards (`ishi-dome`)
# ---------------------------------------------------------------------------


def _build_stone_base(
    pivot_bl: Vector,
    parent: bpy.types.Object | None,
    mat_granite_dark: bpy.types.Material,
    mat_granite_stone: bpy.types.Material,
) -> bpy.types.Object:
    """Build grounded granite pillar plinth curbs, carved nemaki collars & twin ishi-dome guards."""
    bm = bmesh.new()
    # Material slots: 0 = Mat_JP_Granite_Dark, 1 = Mat_JP_Granite_Stone

    for side in (-1.0, 1.0):
        px = side * _PILLAR_HALF_X

        # 1. Grounded chamfered square granite foundation curb (`kiso-ishi`) at Z=0
        # Rotated 45 deg so flat faces align with +-X and +-Y axes (half-width = r * cos(45 deg)).
        # r=0.618 -> flat half-width = 0.437m, cleanly sheathing the r=0.413m basalt kamebara base!
        curb_prof = (
            (0.622, -0.040),
            (0.614,  0.065),
            (0.558,  0.108),
        )
        _bm_add_lathe(
            bm,
            curb_prof,
            segments=4,
            center=(px, 0.0, 0.0),
            phase_rad=math.pi * 0.25,
            band_mat_indices=(0, 1),  # Dark grounded footing rising to pale chiseled granite bevel
            cap_bottom=True,
            cap_top=True,
        )

        # 2. Carved octagonal granite `nemaki` column collar ring crowning the kamebara-to-sleeve joint
        # Kamebara top is r=0.22 at z=0.56, nemaki sleeve is r=0.215 at z=0.54..0.90.
        # Octagon circumradius 0.285m -> inradius 0.263m: cleanly proud around the joint!
        nemaki_prof = (
            (0.276, 0.505),
            (0.286, 0.585),
            (0.232, 0.635),
        )
        _bm_add_lathe(
            bm,
            nemaki_prof,
            segments=8,
            center=(px, 0.0, 0.0),
            phase_rad=math.pi / 8.0,
            mat_idx=1,  # Pale carved granite contrasting crisply against dark basalt kamebara & sleeve
            cap_bottom=True,
            cap_top=True,
        )

        # 3. Twin carved hexagonal stone wheel-guards (`ishi-dome`) grounded at Z=0
        # Placed on the front-inner approach flank of each pillar:
        #   - 2.58m wide clear central walkthrough between guards
        #   - 26cm clear of flanking Kasuga lanterns at (+-2.20, -0.60)
        #   - Base curb gently kisses the inner-front foundation stone corner like mortared masonry
        gx = side * 1.44
        gy = -0.32
        guard_prof = (
            (0.172, -0.040),  # buried 4cm into plaza floor for zero floating
            (0.166,  0.075),  # dark granite plinth base
            (0.136,  0.108),  # plinth step shoulder
            (0.124,  0.355),  # tapered hexagonal granite guard shaft
            (0.048,  0.455),  # beveled domed cap
        )
        _bm_add_lathe(
            bm,
            guard_prof,
            segments=6,
            center=(gx, gy, 0.0),
            phase_rad=math.pi / 6.0,
            band_mat_indices=(0, 0, 1, 1),  # Dark granite plinth + pale granite carved dome body
            cap_bottom=True,
            cap_top=True,
        )

    return _finalize_detail_mesh(
        bm,
        "Detail_01_Stone_Base",
        [mat_granite_dark, mat_granite_stone],
        parent,
        pivot_bl,
        sharp_angle_deg=38.0,
    )


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> list[bpy.types.Object]:
    """Build Torii sacred joinery & stone base details under `groups['Japan_Static']`."""
    pivot_three = _resolve_torii_pivot(layout)
    pivot_bl = _three_to_blender(pivot_three)
    parent = groups.get("Japan_Static") if isinstance(groups, dict) else None

    mat_cedar = _get_or_create_material("Mat_JP_Cedar_Timber", mats)
    mat_cream = _get_or_create_material("Mat_JP_Cream_Plaster", mats)
    mat_brass = _get_or_create_material("Mat_JP_Gold_Brass", mats)
    mat_granite_dark = _get_or_create_material("Mat_JP_Granite_Dark", mats)
    mat_granite_stone = _get_or_create_material("Mat_JP_Granite_Stone", mats)

    created: list[bpy.types.Object] = [
        _build_shimenawa(pivot_bl, parent, mat_cedar),
        _build_shide_streamers(pivot_bl, parent, mat_cream),
        _build_brass_fittings(pivot_bl, parent, mat_brass),
        _build_stone_base(pivot_bl, parent, mat_granite_dark, mat_granite_stone),
    ]
    return created


# ---------------------------------------------------------------------------
# Standalone Blender Verification Harness
# ---------------------------------------------------------------------------


def _eval_mesh_stats(objs: Sequence[bpy.types.Object]) -> dict[str, Any]:
    bpy.context.view_layer.update()
    total_tris = 0
    bmin = Vector((float("inf"), float("inf"), float("inf")))
    bmax = Vector((float("-inf"), float("-inf"), float("-inf")))
    per_obj: list[dict[str, Any]] = []
    mat_names: set[str] = set()

    for obj in objs:
        mesh = obj.data
        mesh.calc_loop_triangles()
        tris = len(mesh.loop_triangles)
        total_tris += tris
        uv_ok = "UVMap" in mesh.uv_layers
        vcol_count = len(mesh.color_attributes)
        obj_mats = [m.name for m in mesh.materials if m is not None]
        mat_names.update(obj_mats)

        omin = Vector((float("inf"), float("inf"), float("inf")))
        omax = Vector((float("-inf"), float("-inf"), float("-inf")))
        mw = obj.matrix_world
        for v in mesh.vertices:
            wp = mw @ v.co
            for axis in range(3):
                omin[axis] = min(omin[axis], wp[axis])
                omax[axis] = max(omax[axis], wp[axis])
                bmin[axis] = min(bmin[axis], wp[axis])
                bmax[axis] = max(bmax[axis], wp[axis])

        per_obj.append({
            "name": obj.name,
            "tris": tris,
            "uv": uv_ok,
            "vcols": vcol_count,
            "mats": obj_mats,
            "min_bl": tuple(round(c, 4) for c in omin),
            "max_bl": tuple(round(c, 4) for c in omax),
        })

    # Convert Blender world bbox to Three.js world bbox (x, z, -y)
    three_min = (round(bmin.x, 4), round(bmin.z, 4), round(-bmax.y, 4))
    three_max = (round(bmax.x, 4), round(bmax.z, 4), round(-bmin.y, 4))

    # Verify zero penetration into Cabin Cutout X[-8.08..8.08], Z[-7.58..7.58] (Three.js)
    cutout_overlap = (
        three_min[0] < _CUTOUT_X_MAX
        and three_max[0] > _CUTOUT_X_MIN
        and three_min[2] < _CUTOUT_Z_MAX
        and three_max[2] > _CUTOUT_Z_MIN
    )

    return {
        "total_tris": total_tris,
        "materials": sorted(mat_names),
        "per_obj": per_obj,
        "bbox_bl_min": tuple(round(c, 4) for c in bmin),
        "bbox_bl_max": tuple(round(c, 4) for c in bmax),
        "bbox_three_min": three_min,
        "bbox_three_max": three_max,
        "cutout_overlap": cutout_overlap,
    }


def _run_standalone() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)

    root_static = bpy.data.objects.new("Japan_Static", None)
    bpy.context.scene.collection.objects.link(root_static)
    groups = {"Japan_Static": root_static}

    layout_path = Path(__file__).resolve().parent.parent / "japan_layout.json"
    if layout_path.exists():
        layout = json.loads(layout_path.read_text(encoding="utf-8"))
    else:
        layout = {"props": {"Prop_Torii_Gate": {"pivot": list(DEFAULT_TORII_PIVOT_THREE)}}}

    objs = build_detail(layout, groups, None)
    stats = _eval_mesh_stats(objs)

    print("=== detail_01_torii_joinery standalone test ===")
    for item in stats["per_obj"]:
        print(
            f"  - {item['name']:26s} tris={item['tris']:4d} "
            f"UVMap={item['uv']} vcols={item['vcols']} mats={item['mats']}"
        )
    print(f"TOTAL_TRIS: {stats['total_tris']}")
    print(f"MATERIALS:  {stats['materials']}")
    print(f"WORLD_BBOX_BLENDER: min={stats['bbox_bl_min']} max={stats['bbox_bl_max']}")
    print(f"WORLD_BBOX_THREEJS: min={stats['bbox_three_min']} max={stats['bbox_three_max']}")
    print(f"CABIN_CUTOUT_OVERLAP: {stats['cutout_overlap']}")

    assert 450 <= stats["total_tris"] <= 800, f"Tri count {stats['total_tris']} outside [450, 800]!"
    assert not stats["cutout_overlap"], "Geometry overlaps Cabin Cutout!"
    for item in stats["per_obj"]:
        assert item["name"].startswith("Detail_01_"), f"Invalid name: {item['name']}"
        assert item["uv"], f"Missing UVMap on {item['name']}"
        assert item["vcols"] == 0, f"Unexpected vertex colors on {item['name']}"

    # Verify all fallback materials stay strictly lean Principled BSDF
    for mat_name in stats["materials"]:
        mat = bpy.data.materials[mat_name]
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        assert bsdf is not None
        assert abs(bsdf.inputs["Coat Weight"].default_value - 0.0) < 1e-5
        assert abs(bsdf.inputs["Sheen Weight"].default_value - 0.0) < 1e-5
        assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5

    print("ALL CHECKS PASSED.")


if __name__ == "__main__":
    _run_standalone()
