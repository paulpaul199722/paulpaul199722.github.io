#!/usr/bin/env python3
"""Blender 5.3 Tea Pavilion Roof Ornaments, Rain Chains, Eave Rafters & Furin Detail Builder.

Detail Agent 10 (`d30-tea-roof-eaves`) for `/home/`:
  Sculpts architectural finishing details anchored to `Prop_Tea_Pavilion`
  (Three.js pivot `(13.4, 0.0, 5.2)` -> Blender `(13.4, -5.2, 0.0)`):
    1. `Detail_10_Tea_Onigawara`: Sculpted horned `Onigawara` ridge-end ornament tiles
       with brass `kamon` bosses, curved `noshi-gawara` ridge crest saddles & collars,
       and 4 corner `sumi-oni` hip-end crest tiles (`Mat_JP_Kawara_Roof`, `Mat_JP_Gold_Brass`).
    2. `Detail_10_Tea_Rain_Chains`: 2 hanging Kyoto brass lotus-cup rain chains (`kusari-doi`)
       descending vertically from the front-west and rear-west roof eave corners into
       carved dark-granite pebble splash basins (`Mat_JP_Gold_Brass`, `Mat_JP_Granite_Dark`).
    3. `Detail_10_Tea_Eave_Brackets`: 4 diagonal corner hip rafters (`sumigi`), 8 splayed
       radiating cedar eave rafters (`taruki`), and 4 corner knee bracket assemblies (`hijiki`)
       tucked cleanly under the curved Kawara eaves (`Mat_JP_Cedar_Dark_Tex`, `Mat_JP_Cedar_Timber`).
    4. `Detail_10_Tea_Furin`: Delicate brass `fūrin` wind chime with inner clapper and
       wind-curved red `tanzaku` paper strip suspended from an Empty pivot
       `Furin_WindChime_Pivot` placed at its exact front Engawa eave hook point
       under `groups["Japan_Dynamic"]` (`Mat_JP_Gold_Brass`, `Mat_JP_Vermilion_Lacquer`).

Public contract:
    build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list[bpy.types.Object]
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

DEFAULT_TEA_PIVOT_THREE: tuple[float, float, float] = (13.4, 0.0, 5.2)

# Tea Pavilion architectural constants matching `build_japan_landmarks.py`
_EAVE_RX = 2.52
_EAVE_RY = 2.64
_RIDGE_HALF_Y = 0.52
_EAVE_Z = 2.48
_RIDGE_Z = 3.74
_POST_X = 1.68
_POST_Y = 1.78
_KETA_BOTTOM_Z = 2.45

_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Gold_Brass": 1.00,
}

_FALLBACK_MATERIAL_SPECS: dict[str, tuple[str, float, float, tuple[str, ...]]] = {
    "Mat_JP_Kawara_Roof": ("#1e2128", 0.36, 0.14, ("kawara", "kawara_roof")),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82, ("gold_brass", "brass")),
    "Mat_JP_Granite_Dark": ("#282b30", 0.78, 0.02, ("basalt_dark", "granite_dark")),
    "Mat_JP_Cedar_Dark_Tex": ("#2d221c", 0.66, 0.0, ("cedar_dark", "cedar_dark_tex")),
    "Mat_JP_Cedar_Timber": ("#b88a58", 0.66, 0.0, ("hinoki", "cedar_timber")),
    "Mat_JP_Vermilion_Lacquer": ("#b82e1f", 0.40, 0.04, ("vermilion", "vermilion_lacquer")),
}


# ---------------------------------------------------------------------------
# Coordinate, Layout & Lean Material Resolution
# ---------------------------------------------------------------------------


def _three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def _blender_to_three(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) to Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _srgb_to_linear(c: float) -> float:
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        alpha,
    )


def _resolve_tea_pivot(layout: dict | None) -> tuple[float, float, float]:
    """Resolve `Prop_Tea_Pavilion` canonical Three.js [x, y, z] pivot from layout or default."""
    if isinstance(layout, dict):
        props = layout.get("props")
        if isinstance(props, dict) and "Prop_Tea_Pavilion" in props:
            entry = props["Prop_Tea_Pavilion"]
            if isinstance(entry, dict):
                p = entry.get("pivot") or entry.get("position")
                if p and len(p) >= 3:
                    return (float(p[0]), float(p[1]), float(p[2]))
            elif isinstance(entry, (list, tuple)) and len(entry) >= 3:
                return (float(entry[0]), float(entry[1]), float(entry[2]))
        elif isinstance(props, list):
            for item in props:
                if isinstance(item, dict) and (item.get("nodeName") or item.get("name")) == "Prop_Tea_Pavilion":
                    p = item.get("pivot") or item.get("position")
                    if p and len(p) >= 3:
                        return (float(p[0]), float(p[1]), float(p[2]))
    return DEFAULT_TEA_PIVOT_THREE


def _get_or_create_lean_material(
    mat_name: str,
    passed_mats: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse existing sanctuary material by name, else create a lean Principled BSDF fallback."""
    existing = bpy.data.materials.get(mat_name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic, aliases = _FALLBACK_MATERIAL_SPECS[mat_name]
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
        "kawara": _get_or_create_lean_material("Mat_JP_Kawara_Roof", passed_mats),
        "gold_brass": _get_or_create_lean_material("Mat_JP_Gold_Brass", passed_mats),
        "granite_dark": _get_or_create_lean_material("Mat_JP_Granite_Dark", passed_mats),
        "cedar_dark": _get_or_create_lean_material("Mat_JP_Cedar_Dark_Tex", passed_mats),
        "cedar_timber": _get_or_create_lean_material("Mat_JP_Cedar_Timber", passed_mats),
        "vermilion": _get_or_create_lean_material("Mat_JP_Vermilion_Lacquer", passed_mats),
    }


# ---------------------------------------------------------------------------
# Low-Level BMesh Primitives, Metric UV0 & Mesh Finalization
# ---------------------------------------------------------------------------


def _xf_matrix(
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    scale: Sequence[float] = (1.0, 1.0, 1.0),
) -> Matrix:
    return (
        Matrix.Translation(Vector(center))
        @ Euler(rot, "XYZ").to_matrix().to_4x4()
        @ Matrix.Diagonal((float(scale[0]), float(scale[1]), float(scale[2]), 1.0))
    )


def _add_prism_along_points(
    bm: bmesh.types.BMesh,
    p0: Sequence[float],
    p1: Sequence[float],
    half_w: float,
    half_h: float,
    *,
    mat_idx: int = 0,
    taper_end: float = 1.0,
    sides: int = 4,
) -> list[bmesh.types.BMFace]:
    """Create a closed 3- or 4-sided prism from p0 to p1 aligned cleanly to world +Z."""
    v0 = Vector(p0)
    v1 = Vector(p1)
    axis = v1 - v0
    if axis.length < 1e-5:
        return []
    fwd = axis.normalized()
    up_ref = Vector((0.0, 0.0, 1.0)) if abs(fwd.z) < 0.96 else Vector((0.0, 1.0, 0.0))
    right = fwd.cross(up_ref).normalized()
    up = right.cross(fwd).normalized()

    def _ring(pt: Vector, s: float) -> list[bmesh.types.BMVert]:
        rw, rh = half_w * s, half_h * s
        if sides == 3:
            offsets = (
                (-right * rw - up * rh * 0.8),
                (right * rw - up * rh * 0.8),
                (up * rh * 1.1),
            )
        else:
            offsets = (
                (-right * rw - up * rh),
                (right * rw - up * rh),
                (right * rw + up * rh),
                (-right * rw + up * rh),
            )
        return [bm.verts.new(pt + off) for off in offsets]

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


def _add_extruded_profile(
    bm: bmesh.types.BMesh,
    profile_xz: Sequence[tuple[float, float]],
    y0: float,
    y1: float,
    *,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    scale_end: tuple[float, float] = (1.0, 1.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Extrude a closed 2D (x, z) CCW polygon along local Y from y0 to y1."""
    xf = _xf_matrix(center, rot)
    sx_e, sz_e = scale_end
    ring_a = [bm.verts.new(xf @ Vector((px, y0, pz))) for px, pz in profile_xz]
    ring_b = [bm.verts.new(xf @ Vector((px * sx_e, y1, pz * sz_e))) for px, pz in profile_xz]
    n = len(profile_xz)
    faces: list[bmesh.types.BMFace] = []
    for i in range(n):
        j = (i + 1) % n
        faces.append(bm.faces.new((ring_a[i], ring_a[j], ring_b[j], ring_b[i])))
    faces.append(bm.faces.new(list(reversed(ring_a))))
    faces.append(bm.faces.new(ring_b))
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    *,
    segments: int = 6,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    cap_bottom: bool = True,
    cap_top: bool = True,
    phase_offset: float = 0.0,
) -> list[bmesh.types.BMFace]:
    """Revolve a (radius, z) profile around local +Z."""
    xf = _xf_matrix(center, rot)
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, z_val in profile_rz:
        ring: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = phase_offset + (math.tau * s) / segments
            ring.append(bm.verts.new(xf @ Vector((math.cos(ang) * rad, math.sin(ang) * rad, z_val))))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            faces.append(bm.faces.new((r0[s], r0[sn], r1[sn], r1[s])))
    if cap_bottom and rings:
        faces.append(bm.faces.new(list(reversed(rings[0]))))
    if cap_top and rings:
        faces.append(bm.faces.new(rings[-1]))
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_hollow_cup(
    bm: bmesh.types.BMesh,
    r_rim: float,
    height: float,
    inner_depth: float,
    *,
    segments: int = 5,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    phase_offset: float = 0.0,
) -> list[bmesh.types.BMFace]:
    """Sculpt a watertight closed 5-petal lotus chalice (10 tris: pointed stem + concave bowl)."""
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])
    v_bot = bm.verts.new((cx, cy, cz))
    r_top = [
        bm.verts.new((
            cx + math.cos(phase_offset + math.tau * i / segments) * r_rim,
            cy + math.sin(phase_offset + math.tau * i / segments) * r_rim,
            cz + height,
        ))
        for i in range(segments)
    ]
    v_inner = bm.verts.new((cx, cy, cz + max(0.014, height - inner_depth)))

    faces: list[bmesh.types.BMFace] = []
    for i in range(segments):
        j = (i + 1) % segments
        faces.append(bm.faces.new((v_bot, r_top[j], r_top[i])))
        faces.append(bm.faces.new((r_top[i], r_top[j], v_inner)))
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_tetra_gem(
    bm: bmesh.types.BMesh,
    radius: float,
    *,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a tiny 4-tri faceted brass boss/gem."""
    xf = _xf_matrix(center, rot, (radius, radius, radius))
    pts = [
        (0.0, 0.0, 1.0),
        (0.94, 0.0, -0.33),
        (-0.47, 0.81, -0.33),
        (-0.47, -0.81, -0.33),
    ]
    vs = [bm.verts.new(xf @ Vector(p)) for p in pts]
    faces = []
    for a, b, c in ((0, 1, 2), (0, 2, 3), (0, 3, 1), (1, 3, 2)):
        f = bm.faces.new((vs[a], vs[b], vs[c]))
        f.material_index = mat_idx
        faces.append(f)
    return faces


def _add_bipyramid_pebble(
    bm: bmesh.types.BMesh,
    radii: tuple[float, float, float],
    *,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a watertight 6-tri organic pebble / bud (triangular bipyramid scaled anisotropically)."""
    xf = _xf_matrix(center, rot, radii)
    pts = [
        (1.0, 0.0, 0.0),
        (-0.52, 0.88, 0.06),
        (-0.48, -0.88, -0.04),
        (0.0, 0.0, 0.78),
        (0.0, 0.0, -0.66),
    ]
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


def _add_octa_pebble(
    bm: bmesh.types.BMesh,
    radii: tuple[float, float, float],
    *,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a smooth faceted 8-tri river pebble / boss (octahedron scaled anisotropically)."""
    xf = _xf_matrix(center, rot, radii)
    pts = [
        (1.0, 0.0, 0.0),
        (0.0, 1.0, 0.0),
        (-1.0, 0.0, 0.0),
        (0.0, -1.0, 0.0),
        (0.0, 0.0, 0.82),
        (0.0, 0.0, -0.68),
    ]
    vs = [bm.verts.new(xf @ Vector(p)) for p in pts]
    tris = (
        (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4),
        (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5),
    )
    faces: list[bmesh.types.BMFace] = []
    for a, b, c in tris:
        f = bm.faces.new((vs[a], vs[b], vs[c]))
        f.material_index = mat_idx
        faces.append(f)
    return faces


def _apply_metric_box_uv(bm: bmesh.types.BMesh, materials: Sequence[bpy.types.Material]) -> None:
    """Write world-metric box UV0 (`UVMap`) matched to each material's canonical texture scale."""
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


def _finalize_detail_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    location: Vector,
    *,
    sharp_angle_deg: float = 48.0,
) -> bpy.types.Object:
    """Finalize BMesh with outward normals, metric UV0, crisp crease splits, and zero COLOR_0 leaks."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()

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

    for mat in materials:
        mesh.materials.append(mat)
    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# 1. Sculpted Onigawara Ridge-End Tiles & Curved Crest Ridges
# ---------------------------------------------------------------------------


def _build_onigawara_and_crest(
    tea_pivot_bl: Vector,
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sculpt 2 horned Onigawara ridge-end tiles, curved crest saddles & 4 corner sumi-oni."""
    bm = bmesh.new()
    mats = [m["kawara"], m["gold_brass"]]  # 0 = Kawara, 1 = Gold Brass

    # 1a. Twin Main Sculpted Horned Onigawara Ridge-End Tiles (wrapping existing y=+-0.598 blocks)
    oni_profile = [
        (-0.135, 3.760),
        (0.135, 3.760),
        (0.188, 3.945),
        (0.162, 4.048),
        (0.000, 4.018),
        (-0.162, 4.048),
        (-0.188, 3.945),
    ]
    for sy in (-1.0, 1.0):
        y_in = sy * 0.540
        y_out = sy * 0.678
        if sy > 0:
            _add_extruded_profile(bm, oni_profile, y_in, y_out, mat_idx=0)
        else:
            _add_extruded_profile(bm, oni_profile, y_out, y_in, mat_idx=0)

        # Raised 5-petal faceted brushed-brass Kamon boss on outer face (8 tris each)
        rot_x = -math.pi * 0.5 if sy > 0 else math.pi * 0.5
        xf_boss = _xf_matrix((0.0, sy * 0.676, 3.912), (rot_x, 0.0, 0.0))
        base_v = [
            bm.verts.new(xf_boss @ Vector((math.cos(math.tau * i / 5) * 0.050, math.sin(math.tau * i / 5) * 0.050, 0.0)))
            for i in range(5)
        ]
        tip_v = bm.verts.new(xf_boss @ Vector((0.0, 0.0, 0.022)))
        for i in range(5):
            bm.faces.new((base_v[i], base_v[(i + 1) % 5], tip_v)).material_index = 1
        bm.faces.new(list(reversed(base_v))).material_index = 1

    # 1b. Curved Concave Crest Saddles (noshi-gawara) & Brass Ridge Collars flanking the central Hoju
    # Keep bottom anchored at z=3.860 inside existing ridge box (top=3.895) so ZERO hollow gap appears!
    for sy in (-1.0, 1.0):
        y_pts = [sy * 0.135, sy * 0.340, sy * 0.545]
        z_crests = [3.932, 3.948, 3.988]
        rings: list[list[bmesh.types.BMVert]] = []
        for yp, zc in zip(y_pts, z_crests):
            pts = [
                (-0.072, yp, 3.860),
                (0.072, yp, 3.860),
                (0.000, yp, zc),
            ]
            rings.append([bm.verts.new(p) for p in pts])
        ordered = rings if sy > 0 else list(reversed(rings))
        for ri in range(len(ordered) - 1):
            r0, r1 = ordered[ri], ordered[ri + 1]
            for s in range(3):
                sn = (s + 1) % 3
                bm.faces.new((r0[s], r0[sn], r1[sn], r1[s])).material_index = 0
        bm.faces.new(list(reversed(ordered[0]))).material_index = 0
        bm.faces.new(ordered[-1]).material_index = 0

        # Slim brushed-brass ridge collar band framing the Onigawara waist
        _add_prism_along_points(
            bm,
            (0.0, sy * 0.515, 3.860),
            (0.0, sy * 0.542, 3.860),
            half_w=0.088,
            half_h=0.098,
            mat_idx=1,
            sides=3,
        )

    # 1c. Four Swept Horned Corner `Sumi-Oni` Hip-End Crests seated cleanly on corner finials
    sumi_profile = [
        (-0.066, 0.000),
        (0.066, 0.000),
        (0.090, 0.138),
        (0.000, 0.098),
        (-0.090, 0.138),
    ]
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            yaw = math.atan2(sy, sx) + math.pi * 0.5
            cx, cy, cz = sx * _EAVE_RX, sy * _EAVE_RY, 2.762
            _add_extruded_profile(
                bm,
                sumi_profile,
                -0.042,
                0.042,
                center=(cx, cy, cz),
                rot=(0.0, 0.0, yaw),
                mat_idx=0,
            )
            dir_v = Vector((sx, sy, 0.0)).normalized()
            _add_tetra_gem(
                bm,
                0.024,
                center=(cx + dir_v.x * 0.046, cy + dir_v.y * 0.046, cz + 0.064),
                rot=(0.0, 0.0, yaw),
                mat_idx=1,
            )

    return _finalize_detail_mesh(bm, "Detail_10_Tea_Onigawara", mats, parent, tea_pivot_bl)


# ---------------------------------------------------------------------------
# 2. Hanging Lotus-Cup Rain Chains (Kusari-Doi) & Stone Pebble Splash Basins
# ---------------------------------------------------------------------------


def _build_rain_chains_and_basins(
    tea_pivot_bl: Vector,
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sculpt 2 brass lotus-cup kusari-doi rain chains & 2 dark-granite pebble splash basins."""
    bm = bmesh.new()
    mats = [m["gold_brass"], m["granite_dark"]]  # 0 = Brass, 1 = Granite Dark

    # Two West corners (local coords relative to Tea Pavilion pivot (13.4, -5.2, 0.0)):
    # - SW (front-west): hangs from J-hook just outside SW eave corner onto pond-rim stone at z_ground ~ +0.10m
    # - NW (rear-west): hangs from J-hook at NW eave corner into a carved granite pond-bed pedestal basin
    chain_specs = (
        # (hook_anchor_xy, drop_xy, z_hook, z_basin_base, z_basin_rim, z_dish_floor, cup_zs)
        (
            (-2.46, -2.58),
            (-2.56, -2.76),
            2.625,
            -0.14,
            0.22,
            0.14,
            (2.14, 1.75, 1.36, 0.97, 0.58),
        ),
        (
            (-2.46, 2.58),
            (-2.52, 2.66),
            2.625,
            -0.57,
            0.10,
            0.02,
            (2.12, 1.70, 1.28, 0.86, 0.44),
        ),
    )

    for ci, (anc_xy, drop_xy, z_hook, z_base, z_rim, z_floor, cup_zs) in enumerate(chain_specs):
        dx, dy = drop_xy
        ax, ay = anc_xy

        # 2a. Forged brass eave-corner J-bracket & flared upper collector lotus cup
        _add_prism_along_points(
            bm,
            (ax, ay, z_hook),
            (dx, dy, z_hook - 0.045),
            half_w=0.016,
            half_h=0.016,
            mat_idx=0,
            sides=3,
        )
        _add_hollow_cup(
            bm,
            r_rim=0.052,
            height=0.082,
            inner_depth=0.060,
            segments=5,
            center=(dx, dy, z_hook - 0.130),
            mat_idx=0,
            phase_offset=0.25 * ci,
        )

        # 2b. Continuous slender brass suspension rod spine & lower anchor bud
        z_bud_top = z_floor + 0.12
        _add_prism_along_points(
            bm,
            (dx, dy, z_hook - 0.05),
            (dx, dy, z_bud_top - 0.04),
            half_w=0.006,
            half_h=0.006,
            mat_idx=0,
            sides=3,
        )
        _add_bipyramid_pebble(
            bm,
            (0.022, 0.022, 0.044),
            center=(dx, dy, z_bud_top - 0.025),
            mat_idx=0,
        )

        # 2c. 5 Hanging Flared 5-petal Kyoto Lotus-Cup links (`hachi`) (+1 collector = 6 cups/chain!)
        for li, cz in enumerate(cup_zs):
            _add_hollow_cup(
                bm,
                r_rim=0.058,
                height=0.096,
                inner_depth=0.072,
                segments=5,
                center=(dx, dy, cz),
                mat_idx=0,
                phase_offset=li * 0.42 + ci * 0.2,
            )

        # 2d. Carved Hexagonal Dark-Granite Pebble Splash Basin (grounded solidly at z_base)
        n_sides = 6
        r_foot = 0.175
        r_outer_rim = 0.195
        r_inner_rim = 0.135
        ring_foot = []
        ring_wall_top = []
        ring_inner_rim = []
        for si in range(n_sides):
            ang = 0.32 * ci + (math.tau * si) / n_sides
            ca, sa = math.cos(ang), math.sin(ang)
            ring_foot.append(bm.verts.new((dx + ca * r_foot, dy + sa * r_foot, z_base)))
            ring_wall_top.append(bm.verts.new((dx + ca * r_outer_rim, dy + sa * r_outer_rim, z_rim)))
            ring_inner_rim.append(bm.verts.new((dx + ca * r_inner_rim, dy + sa * r_inner_rim, z_rim)))
        v_dish_ctr = bm.verts.new((dx, dy, z_floor))

        for si in range(n_sides):
            sn = (si + 1) % n_sides
            bm.faces.new((ring_foot[si], ring_foot[sn], ring_wall_top[sn], ring_wall_top[si])).material_index = 1
            bm.faces.new((ring_wall_top[si], ring_wall_top[sn], ring_inner_rim[sn], ring_inner_rim[si])).material_index = 1
            bm.faces.new((ring_inner_rim[si], ring_inner_rim[sn], v_dish_ctr)).material_index = 1
        bm.faces.new(list(reversed(ring_foot))).material_index = 1

        # 3 Sculpted river cobbles nestled inside the splash basin
        pebble_specs = (
            ((-0.048, -0.028, 0.022), (0.048, 0.040, 0.025), (0.2, -0.1, 0.4)),
            ((0.046, -0.032, 0.020), (0.044, 0.038, 0.023), (-0.1, 0.2, 1.3)),
            ((0.004, 0.048, 0.023), (0.050, 0.038, 0.026), (0.1, 0.1, 2.2)),
        )
        for p_off, p_rad, p_rot in pebble_specs:
            _add_bipyramid_pebble(
                bm,
                p_rad,
                center=(dx + p_off[0], dy + p_off[1], z_floor + p_off[2]),
                rot=p_rot,
                mat_idx=1,
            )

    return _finalize_detail_mesh(bm, "Detail_10_Tea_Rain_Chains", mats, parent, tea_pivot_bl)


# ---------------------------------------------------------------------------
# 3. Radiating Cedar Eave Rafters (Taruki) & Corner Knee Brackets (Hijiki)
# ---------------------------------------------------------------------------


def _build_eave_rafters_and_brackets(
    tea_pivot_bl: Vector,
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sculpt radiating corner taruki rafters, diagonal sumigi hip rafters & hijiki knee brackets."""
    bm = bmesh.new()
    mats = [m["cedar_dark"], m["cedar_timber"]]  # 0 = Cedar Dark, 1 = Cedar Timber (Hinoki)

    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            # 3a. Heavy diagonal corner hip rafter (`sumigi`) tucked neatly under corner soffit
            _add_prism_along_points(
                bm,
                (sx * 1.54, sy * 1.64, 2.750),
                (sx * 2.45, sy * 2.57, 2.592),
                half_w=0.028,
                half_h=0.028,
                mat_idx=0,
                taper_end=0.88,
            )

            # 3b. Pair of splayed radiating corner `taruki` rafters (filling corner fan cleanly)
            _add_prism_along_points(
                bm,
                (sx * 1.50, sy * 1.44, 2.740),
                (sx * 2.43, sy * 2.28, 2.548),
                half_w=0.021,
                half_h=0.021,
                mat_idx=1,
                taper_end=0.90,
            )
            _add_prism_along_points(
                bm,
                (sx * 1.36, sy * 1.60, 2.740),
                (sx * 2.18, sy * 2.53, 2.548),
                half_w=0.021,
                half_h=0.021,
                mat_idx=1,
                taper_end=0.90,
            )

            # 3c. Orthogonal chamfered `hijiki` corner knee brackets cradling the `keta` tie beams
            px, py = sx * _POST_X, sy * _POST_Y
            hijiki_wedge = [
                (-0.27, 2.450),
                (0.27, 2.450),
                (0.00, 2.345),
            ]
            _add_extruded_profile(
                bm,
                hijiki_wedge,
                py - 0.068,
                py + 0.068,
                center=(px, 0.0, 0.0),
                mat_idx=0,
            )
            _add_extruded_profile(
                bm,
                hijiki_wedge,
                -0.068,
                0.068,
                center=(px, py, -0.055),
                rot=(0.0, 0.0, math.pi * 0.5),
                mat_idx=0,
            )

            # 3d. Diagonal corner knee strut (`sumi-hōzue`) bracing corner post to sumigi underside
            _add_prism_along_points(
                bm,
                (sx * 1.72, sy * 1.82, 2.16),
                (sx * 2.16, sy * 2.26, 2.625),
                half_w=0.022,
                half_h=0.022,
                mat_idx=0,
                taper_end=0.88,
                sides=4,
            )

    return _finalize_detail_mesh(bm, "Detail_10_Tea_Eave_Brackets", mats, parent, tea_pivot_bl)


# ---------------------------------------------------------------------------
# 4. Suspended Brass Fūrin Wind Chime with Red Tanzaku Paper Strip
# ---------------------------------------------------------------------------


def _build_tea_furin(
    tea_pivot_bl: Vector,
    dynamic_parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sculpt a delicate brass fūrin wind chime parented to `Furin_WindChime_Pivot` at the eave hook."""
    bm = bmesh.new()
    mats = [m["gold_brass"], m["vermilion"]]  # 0 = Gold Brass, 1 = Vermilion Lacquer

    # Positioned cleanly beneath the front-south-west Engawa eave soffit (z_bot ~ 2.616m),
    # clearly separated from both the SW rain chain (-2.56, -2.76) and corner strut!
    # The Empty pivot `Furin_WindChime_Pivot` sits at the exact eave suspension hook point,
    # and all local mesh vertices hang downward from (0, 0, 0) so Three.js rotation swings it naturally.
    fx, fy = -1.94, -2.48
    z_hook = 2.625
    hook_bl = tea_pivot_bl + Vector((fx, fy, z_hook))

    furin_pivot = bpy.data.objects.new("Furin_WindChime_Pivot", None)
    furin_pivot.location = Vector(hook_bl)
    furin_pivot.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    furin_pivot.scale = Vector((1.0, 1.0, 1.0))
    furin_pivot.empty_display_type = "PLAIN_AXES"
    furin_pivot.empty_display_size = 0.18
    scene = bpy.context.scene
    if furin_pivot.name not in scene.collection.objects:
        scene.collection.objects.link(furin_pivot)
    furin_pivot.parent = dynamic_parent
    furin_pivot.matrix_parent_inverse = Matrix.Identity(4)

    # 4a. Brass soffit eyelet ring & suspension cord (local Z relative to hook at 0.000)
    _add_prism_along_points(
        bm,
        (0.0, 0.0, 0.015),
        (0.0, 0.0, 2.470 - z_hook),
        half_w=0.004,
        half_h=0.004,
        mat_idx=0,
        sides=3,
    )

    # 4b. Flared 5-sided sculpted brass fūrin wind-bell dome (closed watertight hollow bell shell)
    _add_lathe(
        bm,
        [
            (0.012, 2.448 - z_hook),
            (0.062, 2.362 - z_hook),
            (0.052, 2.442 - z_hook),
            (0.012, 2.478 - z_hook),
        ],
        segments=5,
        center=(0.0, 0.0, 0.0),
        mat_idx=0,
        cap_bottom=True,
        cap_top=True,
    )

    # 4c. Inner hanging brass clapper (`zetsu`) & cord down to tanzaku
    _add_tetra_gem(
        bm,
        0.018,
        center=(0.0, 0.0, 2.382 - z_hook),
        mat_idx=0,
    )
    _add_prism_along_points(
        bm,
        (0.0, 0.0, 2.365 - z_hook),
        (-0.014, -0.010, 2.255 - z_hook),
        half_w=0.003,
        half_h=0.003,
        mat_idx=0,
        sides=3,
    )

    # 4d. Gently breeze-fluttered curved red `tanzaku` paper strip (watertight curved ribbon slab)
    ribbon_pts = (
        (-0.014, -0.010, 2.255 - z_hook),
        (-0.036, -0.028, 2.020 - z_hook),
    )
    dir_tan = Vector((0.72, -0.69, 0.0)).normalized()
    thick_n = Vector((-0.69, -0.72, 0.0)).normalized() * 0.0025
    hw = 0.024
    rib_rings = []
    for rx, ry, rz in ribbon_pts:
        c = Vector((rx, ry, rz))
        rib_rings.append([
            bm.verts.new(c - dir_tan * hw - thick_n),
            bm.verts.new(c + dir_tan * hw - thick_n),
            bm.verts.new(c + dir_tan * hw + thick_n),
            bm.verts.new(c - dir_tan * hw + thick_n),
        ])
    for ri in range(len(rib_rings) - 1):
        r0, r1 = rib_rings[ri], rib_rings[ri + 1]
        for s in range(4):
            sn = (s + 1) % 4
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s])).material_index = 1
    bm.faces.new(list(reversed(rib_rings[0]))).material_index = 1
    bm.faces.new(rib_rings[-1]).material_index = 1

    # Small golden brass bottom weight bead on tanzaku tip
    _add_tetra_gem(
        bm,
        0.012,
        center=(-0.036, -0.028, 2.008 - z_hook),
        mat_idx=0,
    )

    return _finalize_detail_mesh(bm, "Detail_10_Tea_Furin", mats, furin_pivot, Vector((0.0, 0.0, 0.0)))


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def _count_tris(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> list[bpy.types.Object]:
    """Build Tea Pavilion roof/eave/rain-chain meshes under `Japan_Static` & `Furin_WindChime_Pivot` under `Japan_Dynamic`."""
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

    dynamic_parent = None
    if isinstance(groups, dict):
        dynamic_parent = groups.get("Japan_Dynamic")
    if dynamic_parent is None:
        dynamic_parent = bpy.data.objects.get("Japan_Dynamic")
    if dynamic_parent is None:
        dynamic_parent = bpy.data.objects.new("Japan_Dynamic", None)
        bpy.context.scene.collection.objects.link(dynamic_parent)
        if isinstance(groups, dict):
            groups["Japan_Dynamic"] = dynamic_parent

    tea_pivot_bl = _three_to_blender(_resolve_tea_pivot(layout))
    resolved_mats = _resolve_materials(mats)

    created: list[bpy.types.Object] = [
        _build_onigawara_and_crest(tea_pivot_bl, parent, resolved_mats),
        _build_rain_chains_and_basins(tea_pivot_bl, parent, resolved_mats),
        _build_eave_rafters_and_brackets(tea_pivot_bl, parent, resolved_mats),
        _build_tea_furin(tea_pivot_bl, dynamic_parent, resolved_mats),
    ]
    return created


# ---------------------------------------------------------------------------
# Standalone Factory-Startup Verification Test
# ---------------------------------------------------------------------------


if __name__ == "__main__":
    # Reset factory startup default objects so stats measure strictly Detail_10_*
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    layout_path = Path(__file__).resolve().parent.parent / "japan_layout.json"
    layout_data: dict[str, Any] = {}
    if layout_path.exists():
        layout_data = json.loads(layout_path.read_text(encoding="utf-8"))

    grp_static = bpy.data.objects.new("Japan_Static", None)
    bpy.context.scene.collection.objects.link(grp_static)
    grp_dynamic = bpy.data.objects.new("Japan_Dynamic", None)
    bpy.context.scene.collection.objects.link(grp_dynamic)

    objs = build_detail(layout_data, {"Japan_Static": grp_static, "Japan_Dynamic": grp_dynamic}, None)
    bpy.context.view_layer.update()

    furin_obj = bpy.data.objects.get("Detail_10_Tea_Furin")
    furin_pivot = bpy.data.objects.get("Furin_WindChime_Pivot")
    assert furin_pivot is not None and furin_pivot.type == "EMPTY", "Missing Furin_WindChime_Pivot!"
    assert furin_pivot.parent == grp_dynamic, "Furin_WindChime_Pivot must be parented under Japan_Dynamic!"
    assert furin_obj is not None and furin_obj.parent == furin_pivot, "Detail_10_Tea_Furin must be parented under Furin_WindChime_Pivot!"
    assert furin_obj.location.length < 1e-6, f"Detail_10_Tea_Furin local location not zero: {furin_obj.location}"
    furin_local_zs = [v.co.z for v in furin_obj.data.vertices]
    assert min(furin_local_zs) < -0.55 and max(furin_local_zs) <= 0.03, (
        f"Detail_10_Tea_Furin must hang downward from hook (0,0,0), got local Z [{min(furin_local_zs):.3f}..{max(furin_local_zs):.3f}]"
    )
    print(
        f"  [Pivot OK] Furin_WindChime_Pivot world_bl={tuple(round(v, 4) for v in furin_pivot.matrix_world.translation)} "
        f"world_three={tuple(round(v, 4) for v in _blender_to_three(furin_pivot.matrix_world.translation))} "
        f"local_z=[{min(furin_local_zs):.3f}..{max(furin_local_zs):.3f}]"
    )

    total_tris = 0
    world_pts: list[Vector] = []
    print("=== Detail 10: Tea Pavilion Roof, Rain Chains, Eaves & Furin ===")
    for obj in objs:
        tris = _count_tris(obj)
        total_tris += tris
        mats_used = [m.name for m in obj.data.materials]
        uvs = [uv.name for uv in obj.data.uv_layers]
        verts_w = [obj.matrix_world @ v.co for v in obj.data.vertices]
        world_pts.extend(verts_w)
        mn = (min(v.x for v in verts_w), min(v.y for v in verts_w), min(v.z for v in verts_w))
        mx = (max(v.x for v in verts_w), max(v.y for v in verts_w), max(v.z for v in verts_w))
        print(
            f"  {obj.name}: tris={tris}, parent={obj.parent.name if obj.parent else None}, "
            f"uvs={uvs}, mats={mats_used}, bbox_bl=({mn[0]:.3f}..{mx[0]:.3f}, "
            f"{mn[1]:.3f}..{mx[1]:.3f}, {mn[2]:.3f}..{mx[2]:.3f})"
        )

    assert 450 <= total_tris <= 800, f"Triangle count {total_tris} outside [450, 800]!"
    w_min_bl = (min(v.x for v in world_pts), min(v.y for v in world_pts), min(v.z for v in world_pts))
    w_max_bl = (max(v.x for v in world_pts), max(v.y for v in world_pts), max(v.z for v in world_pts))
    t_min = _blender_to_three((w_min_bl[0], w_max_bl[1], w_min_bl[2]))
    t_max = _blender_to_three((w_max_bl[0], w_min_bl[1], w_max_bl[2]))
    print(f"TOTAL TRIS: {total_tris}")
    print(
        f"WORLD BBOX (Blender XYZ): X[{w_min_bl[0]:.3f}..{w_max_bl[0]:.3f}] "
        f"Y[{w_min_bl[1]:.3f}..{w_max_bl[1]:.3f}] Z[{w_min_bl[2]:.3f}..{w_max_bl[2]:.3f}]"
    )
    print(
        f"WORLD BBOX (Three.js XYZ): X[{t_min[0]:.3f}..{t_max[0]:.3f}] "
        f"Y[{t_min[1]:.3f}..{t_max[1]:.3f}] Z[{t_min[2]:.3f}..{t_max[2]:.3f}]"
    )
