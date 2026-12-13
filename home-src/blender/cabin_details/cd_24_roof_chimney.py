#!/usr/bin/env python3
"""Micro-detail builder: Nordic Monopitch Roof & Chimney Crown Craft (`cd_24_roof_chimney`).

Adds crisp architectural zinc sheet-metal work, Alpine snow-guard hardware,
matte-zinc roof ventilation cowls, and chimney rain-hood wind-bracing + brass
lightning protection aligned strictly to `cabin_layout.json` and `build_shell.py`:

1. `CD_24_Roof_Craft` -> parented to `groups["Roof_Detachable"]` (lifts cleanly
   with roof cutaway mode):
   - Standing-seam ridge cap gussets along the high front eave (`Z = 2.95`)
     and folded L-profile zinc coping verges + seam splice clips along the Loft
     East (`X = 5.05`) and Loft West (`X = -2.05`) gables, following the exact
     monopitch slope `slopePerMeterZ = 0.085294`.
   - Clamped dual-rail reinforcement brackets & twin triangular ice-stop fins
     gripping all 4 existing Alpine snow-retention rail runs at mid-bay stations
     without clipping stanchions, seams, or roof pans.
   - Two sleek 6-sided matte-zinc roof ventilation cowls with recessed dark
     exhaust throats and sloped lead flashing weather skirts seated flush on
     the rear Loft roof plane.

2. `CD_24_Chimney_Crown` -> parented to `groups["Cabin_Static"]` (stays
   anchored on the stationary basalt/steel chimney flue):
   - Four angled blackened-steel wind-brace struts & upper corner gusset plates
     reinforcing the overhanging 3-tier chimney rain hood from the crown cornice
     to the Tier-1 soffit (`>= 0.50 m` clear of the central flue liner).
   - Slender turned brushed-brass lightning finial rising cleanly from the SW
     Tier-2 hood ledge (`0.566 m` clear of `smokeOrigin [-3.92, 7.30, 0.55]`)
     with a continuous swept brass grounding down-conductor and 3 brushed-steel
     stand-off bonding clips terminating onto the lead counter-flashing apron.

Coordinate mapping:
    Three.js (x, y, z) [+Y up, +X right, +Z front]
    -> Blender (x, -z, y) [+Z up, +X right, -Y front]

Public entrypoint:
    build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Callable, Dict, List, Optional, Sequence, Tuple

import bmesh
import bpy
from mathutils import Matrix, Vector


MODULE_NAME = "cd_24_roof_chimney"
TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

ROOF_OBJ_NAME = "CD_24_Roof_Craft"
CHIMNEY_OBJ_NAME = "CD_24_Chimney_Crown"


# ---------------------------------------------------------------------------
# Coordinate Conversion & Roof Slope Helpers
# ---------------------------------------------------------------------------


def t2b(pt: Sequence[float]) -> Vector:
    """Convert Three.js Y-up (x, y, z) to Blender Z-up (x, -z, y)."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def b2t(pt: Sequence[float]) -> Tuple[float, float, float]:
    """Convert Blender Z-up (x, y, z) back to Three.js Y-up (x, z, -y)."""
    return (float(pt[0]), float(pt[2]), -float(pt[1]))


def roof_top_y(layout: dict, three_z: float) -> float:
    """Evaluate exact Three.js Y elevation of the monopitch roof top plate at Z."""
    sp = layout["architecture"]["roof"]["slopePlane"]
    soffit = float(sp["soffitBaseY"]) + (float(three_z) - float(sp["referenceZ"])) * float(
        sp["slopePerMeterZ"]
    )
    return soffit + float(sp["thickness"])


def _srgb_to_linear(rgb: Tuple[float, float, float]) -> Tuple[float, float, float]:
    out: List[float] = []
    for c in rgb:
        val = max(0.0, min(1.0, float(c)))
        if val <= 0.04045:
            out.append(val / 12.92)
        else:
            out.append(((val + 0.055) / 1.055) ** 2.4)
    return (out[0], out[1], out[2])


# ---------------------------------------------------------------------------
# Material Resolution (Reuse Existing Shell/Interior Mats; Lean Fallback)
# ---------------------------------------------------------------------------

_FALLBACK_SPECS: Dict[str, Tuple[Tuple[str, ...], Tuple[float, float, float], float, float]] = {
    "Mat_Zinc_Roof": (
        ("zinc_roof", "Mat_Zinc_Roof"),
        (0.112, 0.122, 0.142),
        0.40,
        0.68,
    ),
    "Mat_Lead_Flashing": (
        ("lead_flashing", "Mat_Lead_Flashing"),
        (0.175, 0.188, 0.208),
        0.54,
        0.72,
    ),
    "Mat_Anodized_Dark": (
        ("anodized_dark", "Mat_Anodized_Dark"),
        (0.088, 0.092, 0.105),
        0.28,
        0.88,
    ),
    "Mat_Int_Steel_Blackened": (
        ("steel_black", "Mat_Int_Steel_Blackened", "anodized_dark", "Mat_Anodized_Dark"),
        (0.106, 0.114, 0.133),
        0.34,
        0.86,
    ),
    "Mat_Brushed_Steel": (
        ("brushed_steel", "steel_brushed", "Mat_Brushed_Steel", "Mat_Int_Steel_Brushed"),
        (0.760, 0.785, 0.815),
        0.24,
        0.90,
    ),
    "Mat_Brushed_Brass": (
        ("brushed_brass", "brass", "Mat_Brushed_Brass", "Mat_Int_Brass_Brushed"),
        (0.788, 0.608, 0.337),
        0.24,
        0.92,
    ),
}


def _create_lean_pbr_mat(
    name: str,
    color_srgb: Tuple[float, float, float],
    roughness: float,
    metallic: float,
) -> bpy.types.Material:
    """Create a strictly lean Principled BSDF fallback material (zero Clearcoat/Sheen/Spec ext)."""
    mat = bpy.data.materials.new(name=name)
    if not mat.node_tree:
        mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    lin = _srgb_to_linear(color_srgb)
    bsdf.inputs["Base Color"].default_value = (lin[0], lin[1], lin[2], 1.0)
    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = float(metallic)
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.0
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.5
    return mat


def _resolve_material(
    canonical_name: str,
    materials: Optional[dict],
) -> bpy.types.Material:
    """Resolve an existing standard material from `materials` or `bpy.data`, else create lean fallback."""
    aliases, color_srgb, roughness, metallic = _FALLBACK_SPECS[canonical_name]

    if isinstance(materials, dict):
        if canonical_name in materials and materials[canonical_name] is not None:
            return materials[canonical_name]
        for alias in aliases:
            if alias in materials and materials[alias] is not None:
                return materials[alias]
        for mat in materials.values():
            if mat is not None and getattr(mat, "name", None) in aliases:
                return mat

    existing = bpy.data.materials.get(canonical_name)
    if existing is not None:
        return existing
    for alias in aliases:
        if alias.startswith("Mat_"):
            alt = bpy.data.materials.get(alias)
            if alt is not None:
                return alt

    return _create_lean_pbr_mat(canonical_name, color_srgb, roughness, metallic)


# ---------------------------------------------------------------------------
# Pure BMesh Geometry Primitives (Watertight, Zero Concave N-gons)
# ---------------------------------------------------------------------------


def _add_box_t(
    bm: bmesh.types.BMesh,
    tmin: Sequence[float],
    tmax: Sequence[float],
    mat_idx: int,
) -> None:
    """Add an axis-aligned watertight box in Three.js world coordinates (12 tris)."""
    x0, y0, z0 = float(tmin[0]), float(tmin[1]), float(tmin[2])
    x1, y1, z1 = float(tmax[0]), float(tmax[1]), float(tmax[2])
    bmin = Vector((x0, -z1, y0))
    bmax = Vector((x1, -z0, y1))
    d = bmax - bmin
    if d.x <= 1e-5 or d.y <= 1e-5 or d.z <= 1e-5:
        return
    c = 0.5 * (bmin + bmax)
    xf = Matrix.Translation(c) @ Matrix.Diagonal((d.x, d.y, d.z, 1.0))
    ret = bmesh.ops.create_cube(bm, size=1.0, matrix=xf)
    vset = set(ret["verts"])
    for f in bm.faces:
        if all(v in vset for v in f.verts):
            f.material_index = mat_idx


def _add_sloped_prism_t(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    z0: float,
    z1: float,
    y_bot_fn: Callable[[float], float],
    y_top_fn: Callable[[float], float],
    mat_idx: int,
) -> None:
    """Add a watertight hexahedron in Three.js XZ whose bottom/top Y vary linearly with Z (12 tris)."""
    yb0, yt0 = y_bot_fn(z0), y_top_fn(z0)
    yb1, yt1 = y_bot_fn(z1), y_top_fn(z1)

    p000 = bm.verts.new((x0, -z1, yb1))
    p100 = bm.verts.new((x1, -z1, yb1))
    p110 = bm.verts.new((x1, -z0, yb0))
    p010 = bm.verts.new((x0, -z0, yb0))

    p001 = bm.verts.new((x0, -z1, yt1))
    p101 = bm.verts.new((x1, -z1, yt1))
    p111 = bm.verts.new((x1, -z0, yt0))
    p011 = bm.verts.new((x0, -z0, yt0))

    faces = [
        bm.faces.new((p000, p010, p110, p100)),
        bm.faces.new((p001, p101, p111, p011)),
        bm.faces.new((p000, p100, p101, p001)),
        bm.faces.new((p110, p010, p011, p111)),
        bm.faces.new((p010, p000, p001, p011)),
        bm.faces.new((p100, p110, p111, p101)),
    ]
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)


def _add_extruded_zy_profile_t(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    profile_zy: Sequence[Tuple[float, float]],
    mat_idx: int,
) -> None:
    """Extrude a convex 2D polygon in Three.js (Z, Y) along X:[x0, x1] cleanly watertight."""
    n = len(profile_zy)
    v_left = [bm.verts.new(t2b((x0, py, pz))) for (pz, py) in profile_zy]
    v_right = [bm.verts.new(t2b((x1, py, pz))) for (pz, py) in profile_zy]

    faces: List[bmesh.types.BMFace] = []
    # Fan-triangulate convex end caps explicitly so topology stays clean
    for i in range(1, n - 1):
        faces.append(bm.faces.new((v_left[0], v_left[i + 1], v_left[i])))
        faces.append(bm.faces.new((v_right[0], v_right[i], v_right[i + 1])))
    for i in range(n):
        j = (i + 1) % n
        faces.append(bm.faces.new((v_left[i], v_left[j], v_right[j], v_right[i])))

    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)


def _add_sloped_l_verge_t(
    bm: bmesh.types.BMesh,
    z0: float,
    z1: float,
    profile_x_dy: Sequence[Tuple[float, float]],
    y_top_fn: Callable[[float], float],
    mat_idx: int,
) -> None:
    """Extrude a 6-vertex L-profile (X, dY above y_top) along Z:[z0, z1] as all-quad manifold (20 tris).

    `profile_x_dy` must be ordered [p0_in_bot, p1_corner_bot, p2_drip_in, p3_drip_out, p4_out_top, p5_in_top]
    so diagonal (p1, p4) splits each end-cap cleanly into two strictly convex quads.
    """
    assert len(profile_x_dy) == 6
    v0 = [bm.verts.new(t2b((px, y_top_fn(z0) + dy, z0))) for (px, dy) in profile_x_dy]
    v1 = [bm.verts.new(t2b((px, y_top_fn(z1) + dy, z1))) for (px, dy) in profile_x_dy]

    faces: List[bmesh.types.BMFace] = [
        # z0 end cap split cleanly into 2 convex quads along (1, 4)
        bm.faces.new((v0[0], v0[1], v0[4], v0[5])),
        bm.faces.new((v0[1], v0[2], v0[3], v0[4])),
        # z1 end cap split cleanly into 2 convex quads along (1, 4)
        bm.faces.new((v1[5], v1[4], v1[1], v1[0])),
        bm.faces.new((v1[4], v1[3], v1[2], v1[1])),
    ]
    for i in range(6):
        j = (i + 1) % 6
        faces.append(bm.faces.new((v0[i], v0[j], v1[j], v1[i])))

    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)


def _add_revolved_spire_t(
    bm: bmesh.types.BMesh,
    cx: float,
    cz: float,
    rings_y_r: Sequence[Tuple[float, float]],
    apex_y: float,
    segments: int,
    ring_mat_indices: Sequence[int],
    apex_mat_idx: int,
    bottom_mat_idx: int,
    smooth_edges: Optional[set] = None,
) -> None:
    """Build a watertight multi-ring revolved solid in Three.js Y-up with conical apex."""
    n_rings = len(rings_y_r)
    ring_verts: List[List[bmesh.types.BMVert]] = []
    for y_val, rad in rings_y_r:
        row: List[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = 2.0 * math.pi * s / segments
            px = cx + rad * math.cos(ang)
            pz = cz + rad * math.sin(ang)
            row.append(bm.verts.new(t2b((px, y_val, pz))))
        ring_verts.append(row)

    v_apex = bm.verts.new(t2b((cx, apex_y, cz)))
    faces: List[bmesh.types.BMFace] = []

    # Bottom cap (convex n-gon fan)
    bot = ring_verts[0]
    for i in range(1, segments - 1):
        f = bm.faces.new((bot[0], bot[i + 1], bot[i]))
        f.material_index = bottom_mat_idx
        faces.append(f)

    # Ring-to-ring quad bands
    for r_i in range(n_rings - 1):
        r0 = ring_verts[r_i]
        r1 = ring_verts[r_i + 1]
        m_idx = ring_mat_indices[r_i]
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = m_idx
            faces.append(f)
            if smooth_edges is not None:
                e_long = bm.edges.get((r0[s], r1[s]))
                if e_long is not None:
                    smooth_edges.add(e_long)

    # Top conical apex fan
    top = ring_verts[-1]
    for s in range(segments):
        sn = (s + 1) % segments
        f = bm.faces.new((top[s], top[sn], v_apex))
        f.material_index = apex_mat_idx
        faces.append(f)
        if smooth_edges is not None:
            e_apex = bm.edges.get((top[s], v_apex))
            if e_apex is not None:
                smooth_edges.add(e_apex)

    bmesh.ops.recalc_face_normals(bm, faces=faces)


def _add_angled_beam_t(
    bm: bmesh.types.BMesh,
    p_start_t: Sequence[float],
    p_end_t: Sequence[float],
    width: float,
    depth: float,
    mat_idx: int,
) -> None:
    """Add a clean rectangular steel strut connecting two 3D Three.js points (12 tris)."""
    p0 = t2b(p_start_t)
    p1 = t2b(p_end_t)
    v = p1 - p0
    length = v.length
    if length < 1e-4:
        return
    z_axis = v.normalized()
    up_hint = Vector((0.0, 0.0, 1.0))
    if abs(z_axis.dot(up_hint)) > 0.96:
        up_hint = Vector((1.0, 0.0, 0.0))
    x_axis = up_hint.cross(z_axis).normalized()
    y_axis = z_axis.cross(x_axis).normalized()

    rot = Matrix((
        (x_axis.x, y_axis.x, z_axis.x, 0.0),
        (x_axis.y, y_axis.y, z_axis.y, 0.0),
        (x_axis.z, y_axis.z, z_axis.z, 0.0),
        (0.0, 0.0, 0.0, 1.0),
    ))
    xf = Matrix.Translation(0.5 * (p0 + p1)) @ rot @ Matrix.Diagonal((width, depth, length, 1.0))
    ret = bmesh.ops.create_cube(bm, size=1.0, matrix=xf)
    vset = set(ret["verts"])
    faces = [f for f in bm.faces if all(vt in vset for vt in f.verts)]
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)


def _add_triangular_gusset_t(
    bm: bmesh.types.BMesh,
    p0_t: Sequence[float],
    p1_t: Sequence[float],
    p2_t: Sequence[float],
    thickness: float,
    mat_idx: int,
) -> None:
    """Add a watertight extruded triangular steel gusset plate in Three.js coordinates (8 tris)."""
    a = t2b(p0_t)
    b = t2b(p1_t)
    c = t2b(p2_t)
    normal = (b - a).cross(c - a)
    if normal.length < 1e-6:
        return
    offset = normal.normalized() * (0.5 * thickness)

    v_pos = [bm.verts.new(p + offset) for p in (a, b, c)]
    v_neg = [bm.verts.new(p - offset) for p in (a, b, c)]

    faces = [
        bm.faces.new((v_pos[0], v_pos[1], v_pos[2])),
        bm.faces.new((v_neg[0], v_neg[2], v_neg[1])),
        bm.faces.new((v_pos[0], v_pos[1], v_neg[1], v_neg[0])),
        bm.faces.new((v_pos[1], v_pos[2], v_neg[2], v_neg[1])),
        bm.faces.new((v_pos[2], v_pos[0], v_neg[0], v_neg[2])),
    ]
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)


def _add_swept_conductor_t(
    bm: bmesh.types.BMesh,
    points_t: Sequence[Tuple[float, float, float]],
    radius: float,
    segments: int,
    mat_idx: int,
    smooth_edges: Optional[set] = None,
) -> None:
    """Sweep a continuous watertight cylindrical conductor rod along a 3D Three.js polyline."""
    pts_b = [t2b(p) for p in points_t]
    n_pts = len(pts_b)
    assert n_pts >= 2

    # Compute mitered ring frames via parallel transport for smooth kink-free bends
    tangents: List[Vector] = []
    for i in range(n_pts):
        if i == 0:
            t_vec = (pts_b[1] - pts_b[0]).normalized()
        elif i == n_pts - 1:
            t_vec = (pts_b[-1] - pts_b[-2]).normalized()
        else:
            t0 = (pts_b[i] - pts_b[i - 1]).normalized()
            t1 = (pts_b[i + 1] - pts_b[i]).normalized()
            t_sum = t0 + t1
            t_vec = t_sum.normalized() if t_sum.length > 1e-4 else t0
        tangents.append(t_vec)

    # Initial orthonormal frame
    t_init = tangents[0]
    ref = Vector((0.0, 1.0, 0.0)) if abs(t_init.y) < 0.9 else Vector((1.0, 0.0, 0.0))
    u_vec = ref.cross(t_init).normalized()
    v_vec = t_init.cross(u_vec).normalized()

    rings: List[List[bmesh.types.BMVert]] = []
    for i in range(n_pts):
        t_cur = tangents[i]
        if i > 0:
            # Project previous u_vec orthogonal to current tangent
            u_proj = u_vec - t_cur * u_vec.dot(t_cur)
            if u_proj.length > 1e-4:
                u_vec = u_proj.normalized()
            else:
                alt = Vector((0.0, 1.0, 0.0)) if abs(t_cur.y) < 0.9 else Vector((1.0, 0.0, 0.0))
                u_vec = alt.cross(t_cur).normalized()
            v_vec = t_cur.cross(u_vec).normalized()

        ring: List[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = 2.0 * math.pi * s / segments
            pt = pts_b[i] + (u_vec * math.cos(ang) + v_vec * math.sin(ang)) * radius
            ring.append(bm.verts.new(pt))
        rings.append(ring)

    faces: List[bmesh.types.BMFace] = []
    for i in range(n_pts - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx
            faces.append(f)
            if smooth_edges is not None:
                e_long = bm.edges.get((r0[s], r1[s]))
                if e_long is not None:
                    smooth_edges.add(e_long)

    # Start & end caps
    for i in range(1, segments - 1):
        f_s = bm.faces.new((rings[0][0], rings[0][i + 1], rings[0][i]))
        f_s.material_index = mat_idx
        faces.append(f_s)
        f_e = bm.faces.new((rings[-1][0], rings[-1][i], rings[-1][i + 1]))
        f_e.material_index = mat_idx
        faces.append(f_e)

    bmesh.ops.recalc_face_normals(bm, faces=faces)


# ---------------------------------------------------------------------------
# UV Projection & Object Finalizer
# ---------------------------------------------------------------------------


def _apply_metric_box_uv(bm: bmesh.types.BMesh, scale: float = 0.5) -> None:
    """Assign clean world-metric tri-planar box-projected UVs into `UVMap`."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x * scale, co.y * scale
            elif ay >= ax and ay >= az:
                u, v = co.x * scale, co.z * scale
            else:
                u, v = co.y * scale, co.z * scale
            loop[uv_layer].uv = (u, v)


def _link_to_parent_collection(obj: bpy.types.Object, parent: Optional[bpy.types.Object]) -> None:
    target_col = None
    if parent is not None and parent.users_collection:
        target_col = parent.users_collection[0]
    if target_col is None:
        target_col = bpy.context.scene.collection
    if obj.name not in target_col.objects:
        target_col.objects.link(obj)


def _finalize_object(
    name: str,
    bm: bmesh.types.BMesh,
    parent: Optional[bpy.types.Object],
    materials: Sequence[bpy.types.Material],
    uv_scale: float = 0.5,
    smooth_angle_deg: float = 42.0,
    smooth_edges: Optional[set] = None,
) -> Tuple[bpy.types.Object, int]:
    """Finalize BMesh into Blender Mesh Object with outward normals, metric UVMap & crease tagging."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    _apply_metric_box_uv(bm, scale=uv_scale)

    sharp_rad = math.radians(smooth_angle_deg)
    forced_smooth = smooth_edges or set()
    for e in bm.edges:
        if len(e.link_faces) == 2:
            e.smooth = (e in forced_smooth) or (e.calc_face_angle(0.0) <= sharp_rad)
        else:
            e.smooth = False
    for f in bm.faces:
        f.smooth = True

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for m in materials:
        mesh.materials.append(m)

    obj = bpy.data.objects.new(name, mesh)
    _link_to_parent_collection(obj, parent)
    if parent is not None:
        obj.parent = parent

    tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
    return obj, tris


# ---------------------------------------------------------------------------
# Sub-Assembly 1: Roof Craft (`CD_24_Roof_Craft` -> `Roof_Detachable`)
# ---------------------------------------------------------------------------


def _build_roof_craft(
    layout: dict,
    roof_parent: bpy.types.Object,
    mat_zinc: bpy.types.Material,
    mat_anodized: bpy.types.Material,
    mat_lead: bpy.types.Material,
    mat_steel: bpy.types.Material,
) -> Tuple[bpy.types.Object, int]:
    """Build ridge gussets, loft gable verges, snow-guard clamp/ice-stop fins & roof vent cowls."""
    bm = bmesh.new()
    smooth_edges: set = set()
    # Material slots: 0=zinc_roof, 1=anodized_dark, 2=lead_flashing, 3=brushed_steel
    roof_mats = [mat_zinc, mat_anodized, mat_lead, mat_steel]

    roof_spec = layout["architecture"]["roof"]
    plates = {p["id"]: p for p in roof_spec["plates"]}
    loft_fp = plates["Roof_Main_LoftWing"]["footprintXZ"]
    liv_fp = plates["Roof_Main_LivingWing"]["footprintXZ"]
    well_p = plates["Roof_Wellness_Canopy"]
    well_fp = well_p["footprintXZ"]

    lf_x0, lf_x1 = float(loft_fp["minX"]), float(loft_fp["maxX"])
    lf_z0, lf_z1 = float(loft_fp["minZ"]), float(loft_fp["maxZ"])
    lv_x0, lv_x1 = float(liv_fp["minX"]), float(liv_fp["maxX"])
    lv_z0, lv_z1 = float(liv_fp["minZ"]), float(liv_fp["maxZ"])
    wx0, wz1 = float(well_fp["minX"]), float(well_fp["maxZ"])
    wy1 = float(well_p["flatYMax"])

    def y_top(z_val: float) -> float:
        return roof_top_y(layout, z_val)

    # 1. Standing-Seam Ridge Cap Gussets along high front edge (Z = 2.95)
    # Aligned directly over 5 evenly spaced standing-seam ribs of Roof_Main_LivingWing
    seam_pitch = 0.56
    x_min_all = min(lf_x0, lv_x0)
    front_seam_indices = (1, 3, 5, 7, 9)  # X = -4.21, -3.09, -1.97, -0.85, +0.27
    gusset_half_w = 0.024
    for s_idx in front_seam_indices:
        sx = x_min_all + 0.28 + s_idx * seam_pitch
        # 5-vert convex profile in (Z, Y) hugging roof deck -> coping skirt -> proud ridge crown -> sloped wing
        z_back = lv_z1 - 0.210   # 2.740
        z_crest = lv_z1 - 0.110  # 2.840 (clears existing upper crown inner edge 2.849)
        z_front = lv_z1 + 0.028  # 2.978 (flush with existing lower coping overhang 2.978)
        profile_zy = (
            (z_back, y_top(z_back) - 0.002),
            (z_front, y_top(z_front) + 0.072),
            (z_front, y_top(z_front) + 0.124),
            (z_crest, y_top(z_crest) + 0.124),
            (z_back, y_top(z_back) + 0.048),
        )
        _add_extruded_zy_profile_t(
            bm,
            sx - gusset_half_w,
            sx + gusset_half_w,
            profile_zy,
            mat_idx=0,
        )

    # 2. Folded Architectural Zinc Gable Verge Coping Caps & Lock-Joint Splice Clips
    # Strictly follow slopePerMeterZ = 0.085294 along Loft East (X=5.05) & Loft West (X=-2.05)
    # East Loft Gable Verge (Z: [-3.868, 0.949], meeting South Loft stepped coping flush at Z=0.949)
    east_profile_x_dy = (
        (lf_x1 - 0.116, 0.074),  # 4.934 inner lip wrapping over parapet (4.943..5.062)
        (lf_x1 + 0.014, 0.074),  # 5.064 inner corner of downturned drip hem
        (lf_x1 + 0.014, 0.042),  # 5.064 drip hem inner bottom
        (lf_x1 + 0.034, 0.042),  # 5.084 drip hem outer kick lip
        (lf_x1 + 0.034, 0.112),  # 5.084 outer crown matching South Loft coping (+0.112)
        (lf_x1 - 0.116, 0.112),  # 4.934 inner crown
    )
    _add_sloped_l_verge_t(bm, lf_z0 - 0.018, lf_z1 - 0.101, east_profile_x_dy, y_top, mat_idx=0)
    for zc in (-2.35, -0.75):
        _add_sloped_prism_t(
            bm,
            lf_x1 - 0.124,
            lf_x1 + 0.040,
            zc - 0.022,
            zc + 0.022,
            lambda zv: y_top(zv) + 0.068,
            lambda zv: y_top(zv) + 0.122,
            mat_idx=1,
        )

    # West Loft Gable Verge (Z: [-3.868, -0.742], wrapping parapet X:[-2.062, -1.943])
    west_profile_x_dy = (
        (lf_x0 + 0.116, 0.074),  # -1.934 inner lip
        (lf_x0 - 0.014, 0.074),  # -2.064 inner corner of downturned drip hem
        (lf_x0 - 0.014, 0.042),  # -2.064 drip hem inner bottom
        (lf_x0 - 0.034, 0.042),  # -2.084 drip hem outer kick lip
        (lf_x0 - 0.034, 0.112),  # -2.084 outer crown
        (lf_x0 + 0.116, 0.112),  # -1.934 inner crown
    )
    _add_sloped_l_verge_t(bm, lf_z0 - 0.018, lv_z0 + 0.108, west_profile_x_dy, y_top, mat_idx=0)
    zc_w = -2.30
    _add_sloped_prism_t(
        bm,
        lf_x0 - 0.040,
        lf_x0 + 0.124,
        zc_w - 0.022,
        zc_w + 0.022,
        lambda zv: y_top(zv) + 0.068,
        lambda zv: y_top(zv) + 0.122,
        mat_idx=1,
    )

    # 3. Snow-Retention Rail Clamp Brackets & Twin Ice-Stop Fins (5 mid-bay stations across all 4 runs)
    # Existing rails sit at base_y + 0.088 & base_y + 0.152 (r = 0.0105); stanchions sit at seam X coords.
    # Mid-bay stations sit 0.28 m away from every standing seam and existing stanchion (zero clip).
    snow_stations = (
        # (mid_x, z_line, base_y)
        (2.23, lf_z1 - 0.33, y_top(lf_z1 - 0.33)),             # LoftWing south visible eave (west-mid bay)
        (3.91, lf_z1 - 0.33, y_top(lf_z1 - 0.33)),             # LoftWing south visible eave (east-mid bay)
        (wx0 + 0.36 + 2.5 * seam_pitch, wz1 - 0.33, wy1),      # Wellness Canopy front eave (X=2.36 mid-bay)
        (-3.37, lv_z0 + 0.35, y_top(lv_z0 + 0.35)),            # LivingWing terrace downhill eave over tub
        (1.67, lf_z0 + 0.35, y_top(lf_z0 + 0.35)),             # Rear LoftWing downhill low eave
    )

    for mx, z_line, base_y in snow_stations:
        # Center brushed-steel dual-rail clamping bracket gripping both horizontal Ø21mm bars
        _add_box_t(
            bm,
            [mx - 0.013, base_y + 0.072, z_line - 0.016],
            [mx + 0.013, base_y + 0.168, z_line + 0.016],
            mat_idx=3,
        )
        # Twin blackened-anodized ice-stop fins gripping the lower rail and hovering 8mm above roof pan
        fin_profile_zy = (
            (z_line - 0.015, base_y + 0.008),
            (z_line + 0.022, base_y + 0.104),
            (z_line - 0.015, base_y + 0.104),
        )
        for dx_fin in (-0.036, 0.036):
            _add_extruded_zy_profile_t(
                bm,
                mx + dx_fin - 0.006,
                mx + dx_fin + 0.006,
                fin_profile_zy,
                mat_idx=1,
            )

    # 4. Two Sleek Architectural Matte-Zinc Roof Ventilation Cowls w/ Sloped Lead Weather Skirts
    # Seated mid-bay on the rear Loft roof plane, clear of all seams (0.11m margin) & snow guards (>1.0m)
    cowl_positions = (
        (-0.01, -2.45),  # Mid-bay between seams -0.29 & +0.27 (rear-west loft utility vent)
        (2.79, -2.15),   # Mid-bay between seams +2.51 & +3.07 (rear-east loft exhaust vent)
    )
    for cx, cz in cowl_positions:
        # Sloped lead flashing weather skirt hugging roof plane strictly at slopePerMeterZ
        _add_sloped_prism_t(
            bm,
            cx - 0.155,
            cx + 0.155,
            cz - 0.170,
            cz + 0.170,
            lambda zv: y_top(zv) - 0.003,
            lambda zv: y_top(zv) + 0.024,
            mat_idx=2,
        )
        # Vertical 6-sided matte-zinc exhaust stack + dark louvered throat + overhanging rain hood
        yb = y_top(cz)
        _add_revolved_spire_t(
            bm,
            cx=cx,
            cz=cz,
            rings_y_r=(
                (yb + 0.008, 0.072),  # Base embedded cleanly inside sloped lead flashing skirt
                (yb + 0.245, 0.072),  # Vertical matte-zinc stack rising cleanly above winter snowpack
                (yb + 0.295, 0.056),  # Recessed dark exhaust louver throat
                (yb + 0.288, 0.130),  # Overhanging rain-hood drip rim
            ),
            apex_y=yb + 0.352,
            segments=6,
            ring_mat_indices=(0, 1, 1),
            apex_mat_idx=0,
            bottom_mat_idx=0,
            smooth_edges=smooth_edges,
        )

    return _finalize_object(
        ROOF_OBJ_NAME,
        bm,
        roof_parent,
        roof_mats,
        uv_scale=0.5,
        smooth_angle_deg=42.0,
        smooth_edges=smooth_edges,
    )


# ---------------------------------------------------------------------------
# Sub-Assembly 2: Chimney Crown (`CD_24_Chimney_Crown` -> `Cabin_Static`)
# ---------------------------------------------------------------------------


def _build_chimney_crown(
    layout: dict,
    static_parent: bpy.types.Object,
    mat_steel_black: bpy.types.Material,
    mat_brass: bpy.types.Material,
    mat_steel_brushed: bpy.types.Material,
) -> Tuple[bpy.types.Object, int]:
    """Build 4 wind-brace struts + corner gussets & brass lightning finial w/ grounding conductor."""
    bm = bmesh.new()
    smooth_edges: set = set()
    # Material slots: 0=steel_blackened, 1=brushed_brass, 2=brushed_steel
    chim_mats = [mat_steel_black, mat_brass, mat_steel_brushed]

    chim = layout["architecture"]["chimney"]
    fl_min = chim["flueBox"]["min"]
    fl_max = chim["flueBox"]["max"]
    flx0, flz0 = float(fl_min[0]), float(fl_min[2])
    flx1, fly1, flz1 = float(fl_max[0]), float(fl_max[1]), float(fl_max[2])

    cx = 0.5 * (flx0 + flx1)  # -3.92
    cz = 0.5 * (flz0 + flz1)  #  0.55

    # Exact offsets matched to build_shell.py:3429-3484:
    # - Stanchion outer corner: dx = +-0.295, dz = +-0.435 (Y: 7.25 -> 7.47)
    # - Crown cornice top:      dx = +-0.365, dz = +-0.505 (Y: 7.19 -> 7.25)
    # - Tier-1 rain hood:       dx = +-0.408, dz = +-0.548 (Y: 7.460 -> 7.515)
    # - Tier-2 rain hood:       dx = +-0.364, dz = +-0.504 (Y: 7.515 -> 7.565)
    # - Tier-3 rain hood cap:   dx = +-0.290, dz = +-0.430 (Y: 7.565 -> 7.615)

    # 1. Four Angled Blackened-Steel Wind-Brace Struts & Upper Corner Gusset Plates
    for sx in (-1.0, 1.0):
        for sz in (-1.0, 1.0):
            p_bot = (cx + sx * 0.298, fly1 + 0.002, cz + sz * 0.438)
            p_top = (cx + sx * 0.390, fly1 + 0.214, cz + sz * 0.530)
            _add_angled_beam_t(bm, p_bot, p_top, width=0.020, depth=0.020, mat_idx=0)

            # Upper triangular steel corner gusset web tucked cleanly under Tier-1 soffit
            g_in_top = (cx + sx * 0.290, fly1 + 0.213, cz + sz * 0.430)
            g_out_top = (cx + sx * 0.390, fly1 + 0.213, cz + sz * 0.530)
            g_in_low = (cx + sx * 0.290, fly1 + 0.118, cz + sz * 0.430)
            _add_triangular_gusset_t(bm, g_in_top, g_out_top, g_in_low, thickness=0.010, mat_idx=0)

    # 2. Slender Turned Brushed-Brass Lightning Finial (SW Tier-2 Ledge, 0.566m clear of smokeOrigin)
    fx = flx0 + 0.016   # -4.244 (centered on 66mm SW Tier-2 corner ledge)
    fz = flz1 - 0.016   #  1.014
    tier2_top_y = fly1 + 0.315  # 7.565

    # Square brushed-steel mounting flange seated flush on Tier-2 ledge (8mm clear of bevel & Tier-3)
    _add_box_t(
        bm,
        [fx - 0.024, tier2_top_y - 0.003, fz - 0.024],
        [fx + 0.024, tier2_top_y + 0.015, fz + 0.024],
        mat_idx=2,
    )

    # Turned 6-sided brass finial collar, decorative insulator node, and tapered air-terminal needle
    _add_revolved_spire_t(
        bm,
        cx=fx,
        cz=fz,
        rings_y_r=(
            (tier2_top_y + 0.013, 0.013),  # Embedded solidly inside mounting flange
            (tier2_top_y + 0.044, 0.0155), # Sleek turned brass insulator bead crest
            (tier2_top_y + 0.068, 0.0080), # Slender lightning mast shoulder
        ),
        apex_y=tier2_top_y + 0.595,        # 8.160 m slender needle tip
        segments=6,
        ring_mat_indices=(1, 1),
        apex_mat_idx=1,
        bottom_mat_idx=1,
        smooth_edges=smooth_edges,
    )

    # 3. Contour-Hugging Swept Brass Grounding Down-Conductor & 3 Stand-Off Bonding Clips
    # Wraps tightly over Tier-2 (-4.284) & Tier-1 (-4.328), tucks flush under Tier-1 soffit (7.460)
    # onto SW stanchion west face (-4.215, Z=0.962 — clear of SW wind-brace & -X louver fins),
    # steps around crown cornice (-4.285), and runs straight down the west flue chase to Y=6.640.
    clip_z = flz1 - 0.068  # 0.962 (aligned cleanly on SW stanchion west face, clear of fins <=0.885)
    conductor_path = (
        (fx, tier2_top_y + 0.009, fz),           # Finial base bonding lug
        (flx0 - 0.032, tier2_top_y + 0.009, flz1 - 0.040),  # Clears Tier-2 west edge (-4.284)
        (flx0 - 0.076, fly1 + 0.270, clip_z),    # Sweeps cleanly across Tier-1 top to rim (-4.336)
        (flx0 - 0.076, fly1 + 0.204, clip_z),    # Wraps cleanly around Tier-1 outer rim (Y=7.454)
        (flx0 + 0.036, fly1 + 0.204, clip_z),    # Tucks tightly under Tier-1 soffit to SW stanchion (-4.224)
        (flx0 + 0.036, fly1 + 0.006, clip_z),    # Hugs down SW stanchion outer face to cornice top (7.256)
        (flx0 - 0.032, fly1 + 0.006, clip_z),    # Steps cleanly over crown cornice lip (-4.292)
        (flx0 - 0.032, fly1 - 0.066, clip_z),    # Wraps down crown cornice west face (Y=7.184)
        (flx0 - 0.012, fly1 - 0.066, clip_z),    # Tucks flush onto west flue chase (-4.272, clears reveal -4.268)
        (flx0 - 0.012, 6.642, clip_z),           # Bonds onto lead counter-flashing apron top (Y=6.640)
    )
    _add_swept_conductor_t(
        bm,
        conductor_path,
        radius=0.0042,
        segments=3,
        mat_idx=1,
        smooth_edges=smooth_edges,
    )

    # 3 Machined Brushed-Steel Stand-Off Conductor Clips along cornice, mid-chase & flashing apron
    # Upper cornice stand-off clip (bolted into cornice west face -4.285, gripping wire at -4.292)
    _add_box_t(
        bm,
        [flx0 - 0.040, fly1 - 0.042, clip_z - 0.014],
        [flx0 - 0.023, fly1 - 0.018, clip_z + 0.014],
        mat_idx=2,
    )
    # Mid-chase stand-off clip (bolted into flue chase -4.260 at Y=6.972, clear of 6.90..6.93 reveal)
    _add_box_t(
        bm,
        [flx0 - 0.020, 6.960, clip_z - 0.014],
        [flx0 + 0.002, 6.984, clip_z + 0.014],
        mat_idx=2,
    )
    # Lower lead-apron earthing bonding lug (seated flush on lead counter-flashing top Y=6.640, X >= -4.279)
    _add_box_t(
        bm,
        [flx0 - 0.019, 6.638, clip_z - 0.018],
        [flx0 + 0.002, 6.666, clip_z + 0.018],
        mat_idx=2,
    )

    return _finalize_object(
        CHIMNEY_OBJ_NAME,
        bm,
        static_parent,
        chim_mats,
        uv_scale=0.65,
        smooth_angle_deg=42.0,
        smooth_edges=smooth_edges,
    )


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict:
    """Build sloped roof architectural craft (`Roof_Detachable`) and chimney crown (`Cabin_Static`)."""
    roof_parent = groups.get("Roof_Detachable")
    if roof_parent is None:
        roof_parent = bpy.data.objects.get("Roof_Detachable")
    if roof_parent is None:
        roof_parent = bpy.data.objects.new("Roof_Detachable", None)
        bpy.context.scene.collection.objects.link(roof_parent)
        groups["Roof_Detachable"] = roof_parent

    static_parent = groups.get("Cabin_Static")
    if static_parent is None:
        static_parent = bpy.data.objects.get("Cabin_Static")
    if static_parent is None:
        static_parent = bpy.data.objects.new("Cabin_Static", None)
        bpy.context.scene.collection.objects.link(static_parent)
        groups["Cabin_Static"] = static_parent

    mat_zinc = _resolve_material("Mat_Zinc_Roof", materials)
    mat_lead = _resolve_material("Mat_Lead_Flashing", materials)
    mat_anodized = _resolve_material("Mat_Anodized_Dark", materials)
    mat_steel_black = _resolve_material("Mat_Int_Steel_Blackened", materials)
    mat_steel_brushed = _resolve_material("Mat_Brushed_Steel", materials)
    mat_brass = _resolve_material("Mat_Brushed_Brass", materials)

    roof_obj, roof_tris = _build_roof_craft(
        layout,
        roof_parent,
        mat_zinc=mat_zinc,
        mat_anodized=mat_anodized,
        mat_lead=mat_lead,
        mat_steel=mat_steel_brushed,
    )
    chim_obj, chim_tris = _build_chimney_crown(
        layout,
        static_parent,
        mat_steel_black=mat_steel_black,
        mat_brass=mat_brass,
        mat_steel_brushed=mat_steel_brushed,
    )

    total_tris = roof_tris + chim_tris
    used_mats: List[str] = []
    for obj in (roof_obj, chim_obj):
        for m in obj.data.materials:
            if m is not None and m.name not in used_mats:
                used_mats.append(m.name)

    return {
        "module": MODULE_NAME,
        "objects": [roof_obj.name, chim_obj.name],
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Verification Harness
# ---------------------------------------------------------------------------


def _world_verts_three(obj: bpy.types.Object) -> List[Tuple[float, float, float]]:
    mw = obj.matrix_world
    return [b2t(mw @ v.co) for v in obj.data.vertices]


def _run_standalone_verification() -> None:
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with layout_path.open("r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    cabin_static = bpy.data.objects.new("Cabin_Static", None)
    roof_detach = bpy.data.objects.new("Roof_Detachable", None)
    bpy.context.scene.collection.objects.link(cabin_static)
    bpy.context.scene.collection.objects.link(roof_detach)
    groups = {
        "Cabin_Static": cabin_static,
        "Roof_Detachable": roof_detach,
    }

    result = build_detail(layout, groups, materials=None)
    total_tris = int(result["triangles"])

    assert result["module"] == MODULE_NAME, f"Unexpected module: {result['module']}"
    assert result["objects"] == [ROOF_OBJ_NAME, CHIMNEY_OBJ_NAME], f"Unexpected objects: {result['objects']}"
    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Triangle budget violation: {total_tris} not in [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}]"
    )

    roof_obj = bpy.data.objects[ROOF_OBJ_NAME]
    chim_obj = bpy.data.objects[CHIMNEY_OBJ_NAME]
    assert roof_obj.parent == roof_detach, f"{ROOF_OBJ_NAME} MUST be parented to Roof_Detachable"
    assert chim_obj.parent == cabin_static, f"{CHIMNEY_OBJ_NAME} MUST be parented to Cabin_Static"

    for obj in (roof_obj, chim_obj):
        mesh = obj.data
        uv_layer = mesh.uv_layers.get("UVMap")
        assert uv_layer is not None, f"{obj.name} missing UVMap"
        assert len(uv_layer.data) == len(mesh.loops), f"{obj.name} incomplete UVMap"
        for uv_item in uv_layer.data:
            assert math.isfinite(uv_item.uv[0]) and math.isfinite(uv_item.uv[1]), f"{obj.name} non-finite UV"
        for v in mesh.vertices:
            for coord in v.co:
                assert math.isfinite(coord), f"{obj.name} non-finite vertex"
        assert len(mesh.polygons) > 0, f"{obj.name} has zero polygons"
        for poly in mesh.polygons:
            assert poly.normal.length > 1e-5, f"{obj.name} zero-area/degenerate normal"

        # Verify watertight closed manifold topology (zero open boundary edges)
        bm_chk = bmesh.new()
        bm_chk.from_mesh(mesh)
        open_edges = [e for e in bm_chk.edges if len(e.link_faces) != 2]
        bm_chk.free()
        assert len(open_edges) == 0, f"{obj.name} has {len(open_edges)} non-manifold/open edges"

        # Verify standalone fallback Principled BSDF strict rules
        for mat in mesh.materials:
            assert mat is not None and mat.node_tree is not None, f"{obj.name} invalid material"
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            assert bsdf is not None, f"{mat.name} missing Principled BSDF"
            assert abs(bsdf.inputs["Coat Weight"].default_value) < 1e-6, f"{mat.name} Coat Weight != 0"
            assert abs(bsdf.inputs["Sheen Weight"].default_value) < 1e-6, f"{mat.name} Sheen Weight != 0"
            assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-6, (
                f"{mat.name} Specular IOR Level != 0.5"
            )

    # Spatial anti-collision & alignment assertions against cabin_layout.json
    cut = layout["architecture"]["roof"]["plates"][1]["chimneyCollarCutoutXZ"]
    roof_pts = _world_verts_three(roof_obj)
    for x, y, z in roof_pts:
        if y > 5.0:
            # Must stay strictly outside chimney cutout
            in_cut = (cut["minX"] <= x <= cut["maxX"]) and (cut["minZ"] <= z <= cut["maxZ"])
            assert not in_cut, f"Roof craft intrudes chimney cutout at ({x:.3f}, {y:.3f}, {z:.3f})"
            yt = roof_top_y(layout, z)
            assert yt - 0.010 <= y <= yt + 0.365, (
                f"Upper roof craft vertex out of slope band at Z={z:.3f}: Y={y:.4f} vs y_top={yt:.4f}"
            )
        else:
            # Wellness Canopy snow-guard clamp station (flat Y = 3.36)
            assert 3.365 <= y <= 3.535, f"Wellness canopy clamp out of Y band: {y:.4f}"

    smoke = layout["architecture"]["chimney"]["smokeOrigin"]
    chim_pts = _world_verts_three(chim_obj)
    min_smoke_dist = float("inf")
    max_finial_y = float("-inf")
    for x, y, z in chim_pts:
        max_finial_y = max(max_finial_y, y)
        radial_d = math.hypot(x - smoke[0], z - smoke[2])
        if y >= 7.24:
            min_smoke_dist = min(min_smoke_dist, radial_d)
        if y < 6.80:
            # Grounding conductor & bonding lug below Y=6.80 must clear roof collar cutout
            assert y >= 6.635, f"Chimney detail drops below lead apron top (6.64): Y={y:.4f}"
            assert cut["minX"] + 0.018 <= x <= cut["maxX"] - 0.018, (
                f"Lower conductor violates roof collar X clearance: X={x:.4f}"
            )
            assert cut["minZ"] + 0.018 <= z <= cut["maxZ"] - 0.018, (
                f"Lower conductor violates roof collar Z clearance: Z={z:.4f}"
            )

    assert min_smoke_dist >= 0.48, f"Chimney crown intrudes smokeOrigin clearance: {min_smoke_dist:.3f}m"
    assert 8.15 <= max_finial_y <= 8.28, f"Unexpected lightning finial apex height: {max_finial_y:.3f}m"

    for obj in (roof_obj, chim_obj):
        pts = _world_verts_three(obj)
        tris = sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        xs = [p[0] for p in pts]
        ys = [p[1] for p in pts]
        zs = [p[2] for p in pts]
        print(
            f"[CD_24] {obj.name} (parent={obj.parent.name}): tris={tris} | "
            f"Three.js BBox X[{min(xs):.4f}, {max(xs):.4f}] "
            f"Y[{min(ys):.4f}, {max(ys):.4f}] Z[{min(zs):.4f}, {max(zs):.4f}]"
        )

    print(
        f"[CD_24] PASS | total_tris={total_tris} | min_smoke_dist={min_smoke_dist:.3f}m | "
        f"finial_apex_y={max_finial_y:.3f}m | materials={result['materials']}"
    )


if __name__ == "__main__":
    _run_standalone_verification()
