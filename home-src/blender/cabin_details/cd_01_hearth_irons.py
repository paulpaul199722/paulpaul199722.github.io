#!/usr/bin/env python3
"""Micro-detail builder: Living Room Basalt Fireplace Hearth Irons & Birch Logs (`cd_01_hearth_irons`).

Adds museum-grade Nordic blacksmith & hearth craftsmanship to the ground-floor
living room basalt fireplace without touching `Prop_Fireplace` or colliding with
the existing grate, charred log pyramid, glowing ember/flame core, firewood
U-cradle, or flanking floor tool stand:

1. Pair of sculptural forged-iron andirons with splayed arched feet, S-scrolled
   front uprights, brushed-brass finial caps, billet shanks, and dual cross-bars.
2. Stacked cut birch firewood logs with organic 6-sided bark silhouettes and
   45-deg bevelled end-grain faces nestled on the front andiron cradle, cleanly
   framing the central ember bed and dancing flames.
3. Subtle contoured ash & charcoal drift apron lining the firebox hearth floor
   with faceted dark charcoal clinkers.
4. Forged-iron fireside tool ensemble (ash shovel, bristle brush, bowed log
   tongs, and hooked poker with brushed-brass grips) in a slim hearth-edge
   rack seated flush on the South basalt hearth bench ledge.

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
from typing import Dict, List, Optional, Sequence, Tuple

import bmesh
import bpy
from mathutils import Matrix, Vector


MODULE_NAME = "cd_01_hearth_irons"
TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650


# ---------------------------------------------------------------------------
# Coordinate Conversion & Layout Metrics
# ---------------------------------------------------------------------------


def t2b(pt: Sequence[float]) -> Vector:
    """Convert Three.js Y-up (x, y, z) to Blender Z-up (x, -z, y)."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def b2t(pt: Sequence[float]) -> Tuple[float, float, float]:
    """Convert Blender Z-up (x, y, z) back to Three.js Y-up (x, z, -y)."""
    return (float(pt[0]), float(pt[2]), -float(pt[1]))


def _extract_hearth_metrics(layout: dict) -> Dict[str, float]:
    """Extract canonical basalt hearth & firebox coordinates (Three.js meters)."""
    chim = layout.get("architecture", {}).get("chimney", {})
    hb = chim.get("hearthBaseBox", {})
    fb = chim.get("fireboxBox", {})

    hb_min = hb.get("min", [-4.16, 0.28, -0.05])
    hb_max = hb.get("max", [-3.48, 0.56, 1.05])
    fb_min = fb.get("min", [-4.16, 0.56, 0.05])
    fb_max = fb.get("max", [-3.54, 1.38, 0.95])

    fx0, fy0, fz0 = float(fb_min[0]), float(fb_min[1]), float(fb_min[2])
    fx1, fy1, fz1 = float(fb_max[0]), float(fb_max[1]), float(fb_max[2])

    return {
        "hb_min_x": float(hb_min[0]),
        "hb_min_y": float(hb_min[1]),
        "hb_min_z": float(hb_min[2]),
        "hb_max_x": float(hb_max[0]),
        "hearth_top_y": float(hb_max[1]),
        "hb_max_z": float(hb_max[2]),
        # Exact firebox cavity bounds matching build_shell.py:build_fireplace_and_chimney
        "fb_min_x": fx0,
        "fb_max_x": fx1,
        "fb_min_z": fz0,
        "fb_max_z": fz1,
        "back_x": fx0 + 0.10,
        "cav_y0": fy0 + 0.04,
        "cav_y1": fy1 - 0.14,
        "cav_z0": fz0 + 0.14,
        "cav_z1": fz1 - 0.14,
    }


# ---------------------------------------------------------------------------
# Material Resolution (+0 Draw Calls / +0 Shader Programs)
# ---------------------------------------------------------------------------


def _srgb_to_linear(rgb: Tuple[float, float, float]) -> Tuple[float, float, float]:
    out: List[float] = []
    for c in rgb:
        if c <= 0.04045:
            out.append(c / 12.92)
        else:
            out.append(((c + 0.055) / 1.055) ** 2.4)
    return (out[0], out[1], out[2])


def _ensure_mat_nodes(mat: bpy.types.Material) -> bpy.types.NodeTree:
    if not mat.node_tree:
        mat.use_nodes = True
    return mat.node_tree


def _create_fallback_pbr(
    name: str,
    color_srgb: Tuple[float, float, float],
    roughness: float,
    metallic: float,
) -> bpy.types.Material:
    """Create a minimal Principled BSDF fallback adhering strictly to shader caps."""
    mat = bpy.data.materials.new(name=name)
    nt = _ensure_mat_nodes(mat)
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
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
    materials_arg: Optional[dict],
    preferred_names: Sequence[str],
    fallback_name: str,
    color_srgb: Tuple[float, float, float],
    roughness: float,
    metallic: float,
) -> bpy.types.Material:
    """Reuse an existing scene material by priority order, else build a lightweight fallback."""
    if isinstance(materials_arg, dict):
        for key in preferred_names:
            cand = materials_arg.get(key)
            if isinstance(cand, bpy.types.Material):
                return cand
        by_name = {
            v.name: v
            for v in materials_arg.values()
            if isinstance(v, bpy.types.Material)
        }
        for name in preferred_names:
            if name in by_name:
                return by_name[name]

    for name in preferred_names:
        existing = bpy.data.materials.get(name)
        if existing is not None:
            return existing

    return _create_fallback_pbr(fallback_name, color_srgb, roughness, metallic)


def _resolve_hearth_palette(materials_arg: Optional[dict]) -> Dict[str, bpy.types.Material]:
    """Resolve the 6 standard hearth materials with zero new shaders when in full scene."""
    return {
        "iron": _resolve_material(
            materials_arg,
            ("Mat_Int_Steel_Blackened", "Mat_Anodized_Dark", "steel_black", "anodized_dark"),
            "Mat_Int_Steel_Blackened",
            color_srgb=(0.106, 0.114, 0.133),
            roughness=0.38,
            metallic=0.86,
        ),
        "brass": _resolve_material(
            materials_arg,
            ("Mat_Int_Brass_Brushed", "Mat_Brushed_Brass", "brass", "brushed_brass"),
            "Mat_Int_Brass_Brushed",
            color_srgb=(0.788, 0.608, 0.337),
            roughness=0.26,
            metallic=0.92,
        ),
        "birch_bark": _resolve_material(
            materials_arg,
            ("Mat_Birch_Bark", "Mat_Bark_Birch", "birch_bark"),
            "Mat_Birch_Bark",
            color_srgb=(0.765, 0.725, 0.660),
            roughness=0.84,
            metallic=0.0,
        ),
        "birch_inner": _resolve_material(
            materials_arg,
            ("Mat_Firewood_Inner", "Mat_Cedar_Interior", "Mat_Oak_Floor", "firewood_inner", "cedar_interior"),
            "Mat_Firewood_Inner",
            color_srgb=(0.643, 0.471, 0.290),
            roughness=0.76,
            metallic=0.0,
        ),
        "ash": _resolve_material(
            materials_arg,
            ("Mat_Basalt_Charcoal", "Mat_Int_Stone_Basalt", "basalt_charcoal"),
            "Mat_Basalt_Charcoal",
            color_srgb=(0.145, 0.148, 0.156),
            roughness=0.92,
            metallic=0.0,
        ),
        "charcoal": _resolve_material(
            materials_arg,
            ("Mat_Charred_Logs", "charred_logs"),
            "Mat_Charred_Logs",
            color_srgb=(0.032, 0.024, 0.020),
            roughness=0.95,
            metallic=0.0,
        ),
    }


# ---------------------------------------------------------------------------
# Low-Poly Sculpted BMesh Primitives, Metric UVs & Finalizer
# ---------------------------------------------------------------------------


def _apply_metric_box_uv(bm: bmesh.types.BMesh, scale: float = 1.0) -> None:
    """Assign world-metric tri-planar box-projected UVs into `UVMap`."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        face.normal_update()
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


def _add_box_t(
    bm: bmesh.types.BMesh,
    tmin: Sequence[float],
    tmax: Sequence[float],
    mat_idx: int,
) -> List[bmesh.types.BMFace]:
    """Add an exact closed 12-tri box in Three.js world coordinates."""
    bmin = Vector((float(tmin[0]), -float(tmax[2]), float(tmin[1])))
    bmax = Vector((float(tmax[0]), -float(tmin[2]), float(tmax[1])))
    dx = bmax.x - bmin.x
    dy = bmax.y - bmin.y
    dz = bmax.z - bmin.z
    if dx <= 1e-6 or dy <= 1e-6 or dz <= 1e-6:
        return []
    center = (bmin + bmax) * 0.5
    xf = Matrix.Translation(center) @ Matrix.Diagonal((dx, dy, dz, 1.0))
    ret = bmesh.ops.create_cube(bm, size=1.0, matrix=xf)
    vset = set(ret["verts"])
    faces = [f for f in bm.faces if all(v in vset for v in f.verts)]
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_swept_quad_t(
    bm: bmesh.types.BMesh,
    stations: Sequence[Tuple[Tuple[float, float, float], Tuple[float, float, float], Tuple[float, float, float]]],
    mat_idx: int,
    seg_mats: Optional[Sequence[int]] = None,
    cap_start_mat: Optional[int] = None,
    cap_end_mat: Optional[int] = None,
) -> List[bmesh.types.BMFace]:
    """Sweep a closed 4-corner forged-bar cross-section along Three.js stations.

    Each station is `(center_t, u_vec_t, v_vec_t)` where `center_t ± u_vec_t ± v_vec_t`
    gives the 4 corners of the rectangular/tapered cross-section in Three.js coordinates.
    """
    rings: List[List[bmesh.types.BMVert]] = []
    for c_t, u_t, v_t in stations:
        cx, cy, cz = c_t
        ux, uy, uz = u_t
        vx, vy, vz = v_t
        corners_t = (
            (cx - ux - vx, cy - uy - vy, cz - uz - vz),
            (cx + ux - vx, cy + uy - vy, cz + uz - vz),
            (cx + ux + vx, cy + uy + vy, cz + uz + vz),
            (cx - ux + vx, cy - uy + vy, cz - uz + vz),
        )
        rings.append([bm.verts.new(t2b(pt)) for pt in corners_t])

    faces: List[bmesh.types.BMFace] = []
    for si in range(len(rings) - 1):
        r0, r1 = rings[si], rings[si + 1]
        m_i = seg_mats[si] if (seg_mats is not None and si < len(seg_mats)) else mat_idx
        for k in range(4):
            kn = (k + 1) % 4
            f = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
            f.material_index = m_i
            faces.append(f)

    f_start = bm.faces.new(list(reversed(rings[0])))
    f_start.material_index = mat_idx if cap_start_mat is None else cap_start_mat
    faces.append(f_start)

    f_end = bm.faces.new(rings[-1])
    f_end.material_index = mat_idx if cap_end_mat is None else cap_end_mat
    faces.append(f_end)

    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_bevelled_birch_log_t(
    bm: bmesh.types.BMesh,
    center_t: Sequence[float],
    radius: float,
    length: float,
    yaw_deg: float,
    pitch_deg: float,
    roll_deg: float,
    mat_bark: int,
    mat_inner: int,
    seed: int = 1,
    sides: int = 6,
    bevel_len: float = 0.011,
) -> List[bmesh.types.BMFace]:
    """Add an organic cut birch log with bark silhouette and 45-deg bevelled end-grain."""
    half_l = length * 0.5
    inner_l = max(0.01, half_l - bevel_len)
    cap_scale = 0.78

    # Deterministic slight bark irregularity per angular facet (no bland uniform tube)
    radial_profile: List[Tuple[float, float]] = []
    for k in range(sides):
        ang = (2.0 * math.pi * k) / float(sides) + 0.22 * (seed % 3)
        wobble = 1.0 + 0.075 * math.sin(ang * 2.0 + seed * 1.7) + 0.045 * math.cos(ang * 3.0 - seed)
        radial_profile.append((math.cos(ang) * radius * wobble, math.sin(ang) * radius * wobble))

    # Construct rotation in Three.js space: local Z is along the log length
    cy, sy = math.cos(math.radians(yaw_deg)), math.sin(math.radians(yaw_deg))
    cp, sp = math.cos(math.radians(pitch_deg)), math.sin(math.radians(pitch_deg))
    cr, sr = math.cos(math.radians(roll_deg)), math.sin(math.radians(roll_deg))

    def _xform_local_t(lx: float, ly: float, lz: float) -> Tuple[float, float, float]:
        # Roll around local Z (log axis), then Pitch around X, then Yaw around Y
        x1 = lx * cr - ly * sr
        y1 = lx * sr + ly * cr
        z1 = lz
        y2 = y1 * cp - z1 * sp
        z2 = y1 * sp + z1 * cp
        x2 = x1
        x3 = x2 * cy + z2 * sy
        z3 = -x2 * sy + z2 * cy
        y3 = y2
        return (center_t[0] + x3, center_t[1] + y3, center_t[2] + z3)

    # 4 cross-section stations along local Z: endA -> bevelA -> bevelB -> endB
    station_specs = (
        (-half_l, cap_scale),
        (-inner_l, 1.0),
        (inner_l, 1.0),
        (half_l, cap_scale),
    )
    rings: List[List[bmesh.types.BMVert]] = []
    for lz, sc in station_specs:
        ring = [
            bm.verts.new(t2b(_xform_local_t(rx * sc, ry * sc, lz)))
            for rx, ry in radial_profile
        ]
        rings.append(ring)

    faces: List[bmesh.types.BMFace] = []
    # Strip 0 = end-grain bevel A, Strip 1 = birch bark barrel, Strip 2 = end-grain bevel B
    strip_mats = (mat_inner, mat_bark, mat_inner)
    for si, m_idx in enumerate(strip_mats):
        r0, r1 = rings[si], rings[si + 1]
        for k in range(sides):
            kn = (k + 1) % sides
            f = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
            f.material_index = m_idx
            faces.append(f)

    f_cap_a = bm.faces.new(list(reversed(rings[0])))
    f_cap_a.material_index = mat_inner
    faces.append(f_cap_a)

    f_cap_b = bm.faces.new(rings[-1])
    f_cap_b.material_index = mat_inner
    faces.append(f_cap_b)

    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_charcoal_clinker_t(
    bm: bmesh.types.BMesh,
    center_t: Sequence[float],
    rx: float,
    ry: float,
    rz: float,
    yaw_deg: float,
    mat_idx: int,
) -> List[bmesh.types.BMFace]:
    """Add a crisp 8-tri faceted charcoal lump resting solidly on the hearth ash bed."""
    cx, cy, cz = float(center_t[0]), float(center_t[1]), float(center_t[2])
    yaw = math.radians(yaw_deg)
    ca, sa = math.cos(yaw), math.sin(yaw)

    def _pt(lx: float, ly: float, lz: float) -> bmesh.types.BMVert:
        wx = cx + lx * ca + lz * sa
        wz = cz - lx * sa + lz * ca
        wy = cy + ly
        return bm.verts.new(t2b((wx, wy, wz)))

    # Slightly flattened bottom so it embeds naturally without hovering
    v_bot = _pt(0.0, -ry * 0.55, 0.0)
    v_top = _pt(rx * 0.12, ry, -rz * 0.08)
    v_ring = [
        _pt(rx, 0.0, rz * 0.12),
        _pt(-rx * 0.15, ry * 0.15, rz),
        _pt(-rx * 0.92, -ry * 0.05, -rz * 0.10),
        _pt(rx * 0.10, ry * 0.10, -rz * 0.95),
    ]
    faces: List[bmesh.types.BMFace] = []
    for k in range(4):
        kn = (k + 1) % 4
        f_top = bm.faces.new((v_ring[k], v_ring[kn], v_top))
        f_bot = bm.faces.new((v_ring[kn], v_ring[k], v_bot))
        f_top.material_index = mat_idx
        f_bot.material_index = mat_idx
        faces.extend((f_top, f_bot))

    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_wedge_cheek_t(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    y0: float,
    y1: float,
    z_back: float,
    z_front: float,
    mat_idx: int,
) -> List[bmesh.types.BMFace]:
    """Add a closed 8-tri tapered shovel side-lip wedge (narrow at top, flared at bottom)."""
    # Triangular profile in YZ (tall back edge along z_back, sloping front edge tapering to z_back at y1)
    p0_l = bm.verts.new(t2b((x0, y0, z_back)))
    p1_l = bm.verts.new(t2b((x0, y0, z_front)))
    p2_l = bm.verts.new(t2b((x0, y1, z_back)))
    p0_r = bm.verts.new(t2b((x1, y0, z_back)))
    p1_r = bm.verts.new(t2b((x1, y0, z_front)))
    p2_r = bm.verts.new(t2b((x1, y1, z_back)))

    faces = [
        bm.faces.new((p0_l, p1_l, p2_l)),
        bm.faces.new((p0_r, p2_r, p1_r)),
        bm.faces.new((p0_l, p0_r, p1_r, p1_l)),
        bm.faces.new((p1_l, p1_r, p2_r, p2_l)),
        bm.faces.new((p2_l, p2_r, p0_r, p0_l)),
    ]
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _link_to_parent_collection(obj: bpy.types.Object, parent: Optional[bpy.types.Object]) -> None:
    target_col = None
    if parent is not None and parent.users_collection:
        target_col = parent.users_collection[0]
    if target_col is None:
        target_col = bpy.context.scene.collection
    if obj.name not in target_col.objects:
        target_col.objects.link(obj)


def _finalize_detail_mesh(
    name: str,
    bm: bmesh.types.BMesh,
    parent: Optional[bpy.types.Object],
    materials: Sequence[bpy.types.Material],
    uv_scale: float = 1.6,
    smooth_angle_deg: float = 42.0,
) -> bpy.types.Object:
    """Finalize BMesh into a clean UV-mapped, normal-recalculated Blender Object."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    _apply_metric_box_uv(bm, scale=uv_scale)

    sharp_rad = math.radians(smooth_angle_deg)
    for e in bm.edges:
        if len(e.link_faces) == 2:
            e.smooth = e.calc_face_angle(0.0) <= sharp_rad
        else:
            e.smooth = False
    for f in bm.faces:
        f.smooth = True

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)

    obj = bpy.data.objects.new(name, mesh)
    _link_to_parent_collection(obj, parent)
    if parent is not None:
        obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# Sub-Assembly 1: Forged Andirons, Bevelled Birch Logs & Sculpted Ash Bed
# ---------------------------------------------------------------------------


def _build_andirons_logs_and_ash(
    m: Dict[str, float],
    pal: Dict[str, bpy.types.Material],
    parent: Optional[bpy.types.Object],
) -> bpy.types.Object:
    """Build `CD_01_Hearth_Andirons_Logs` inside the basalt firebox cavity."""
    bm = bmesh.new()
    # Material indices: 0=iron, 1=brass, 2=birch_bark, 3=birch_inner, 4=ash, 5=charcoal
    mats = [
        pal["iron"],
        pal["brass"],
        pal["birch_bark"],
        pal["birch_inner"],
        pal["ash"],
        pal["charcoal"],
    ]

    floor_y = m["cav_y0"]        # 0.600
    back_x = m["back_x"]         # -4.060
    front_x = m["fb_max_x"]      # -3.540
    cav_z0 = m["cav_z0"]         # 0.190
    cav_z1 = m["cav_z1"]         # 0.810

    # Andiron lateral centers flank existing grate (Z: [0.270, 0.710]) and clear
    # the firebox steel bezel inner faces (Z: [0.214, 0.786]).
    z_north = cav_z0 + 0.058     # 0.248
    z_south = cav_z1 - 0.058     # 0.752
    upright_x = front_x - 0.054  # -3.594
    rear_foot_x = back_x + 0.042 # -4.018

    # 1. Pair of Sculptural Forged-Iron Andirons (North & South)
    for zc in (z_north, z_south):
        # 1a. Splayed arched forged front legs (bottom toes planted flush on floor_y = 0.600)
        leg_stations = [
            ((upright_x + 0.008, floor_y + 0.006, zc - 0.024), (0.009, 0.0, 0.0), (0.0, 0.006, 0.0)),
            ((upright_x, floor_y + 0.032, zc), (0.009, 0.0, 0.0), (0.0, 0.008, 0.0)),
            ((upright_x + 0.008, floor_y + 0.006, zc + 0.024), (0.009, 0.0, 0.0), (0.0, 0.006, 0.0)),
        ]
        _add_swept_quad_t(bm, leg_stations, mat_idx=0)

        # 1b. Sculptural S-scrolled front upright (forged strap curving gracefully forward)
        scroll_stations = [
            ((upright_x, floor_y + 0.032, zc), (0.011, 0.0, 0.0), (0.0, 0.0, 0.009)),
            ((upright_x - 0.007, floor_y + 0.105, zc), (0.009, 0.0, 0.0), (0.0, 0.0, 0.008)),
            ((upright_x + 0.019, floor_y + 0.195, zc), (0.008, 0.0, 0.0), (0.0, 0.0, 0.007)),
            ((upright_x + 0.005, floor_y + 0.252, zc), (0.007, 0.0, 0.0), (0.0, 0.0, 0.007)),
        ]
        _add_swept_quad_t(bm, scroll_stations, mat_idx=0)

        # 1c. Sculpted faceted brushed-brass urn finial crown atop the scrolled neck
        finial_stations = [
            ((upright_x + 0.005, floor_y + 0.250, zc), (0.0085, 0.0, 0.0), (0.0, 0.0, 0.0085)),
            ((upright_x + 0.005, floor_y + 0.266, zc), (0.0135, 0.0, 0.0), (0.0, 0.0, 0.0135)),
            ((upright_x + 0.005, floor_y + 0.283, zc), (0.0055, 0.0, 0.0), (0.0, 0.0, 0.0055)),
        ]
        _add_swept_quad_t(bm, finial_stations, mat_idx=1)

        # 1d. Horizontal forged billet shank mitered cleanly down into rear foot on floor_y = 0.600
        # Billet Y spans [0.626, 0.642] (above ash pad 0.626, under charred logs 0.643)
        shank_stations = [
            ((upright_x - 0.008, floor_y + 0.034, zc), (0.0, 0.008, 0.0), (0.0, 0.0, 0.008)),
            ((rear_foot_x, floor_y + 0.034, zc), (-0.008, 0.008, 0.0), (0.0, 0.0, 0.008)),
            ((rear_foot_x, floor_y, zc), (-0.008, 0.0, 0.0), (0.0, 0.0, 0.008)),
        ]
        _add_swept_quad_t(bm, shank_stations, mat_idx=0)

    # 1e. Dual forged-iron cross-bars uniting the pair of andirons (strictly X >= -3.614,
    # staying clear in front of existing grate X <= -3.620)
    # Lower log-retainer cross-bar
    _add_box_t(
        bm,
        [upright_x - 0.018, floor_y + 0.044, z_north - 0.004],
        [upright_x - 0.004, floor_y + 0.058, z_south + 0.004],
        mat_idx=0,
    )
    # Upper front fender tie-rail + central brushed-brass collar band
    _add_box_t(
        bm,
        [upright_x + 0.006, floor_y + 0.068, z_north],
        [upright_x + 0.017, floor_y + 0.079, z_south],
        mat_idx=0,
    )
    z_mid = 0.5 * (z_north + z_south)
    _add_box_t(
        bm,
        [upright_x + 0.004, floor_y + 0.065, z_mid - 0.015],
        [upright_x + 0.019, floor_y + 0.082, z_mid + 0.015],
        mat_idx=1,
    )

    # 2. Stacked Cut Birch Firewood Logs nestled on the front andiron cradle
    # Positioned in X: [-3.666, -3.606] (strictly forward of existing charred logs
    # max_X = -3.678 and embers/flames max_X = -3.711) with a central fire window
    # at Z ~ 0.50 so flames and ember glow remain completely unobstructed.
    birch_specs = [
        # (center_t, radius, length, yaw_deg, pitch_deg, roll_deg, seed)
        # Lower North cut birch log nestled cleanly inside North andiron & cross-bar
        ((front_x - 0.095, floor_y + 0.082, z_north + 0.118), 0.027, 0.236, 3.5, 0.0, 12.0, 11),
        # Lower South cut birch log nestled cleanly inside South andiron & cross-bar
        ((front_x - 0.096, floor_y + 0.083, z_south - 0.116), 0.028, 0.234, -4.0, 0.0, -18.0, 23),
        # Upper angled hero birch billet stacked cleanly on South-front lower log
        ((front_x - 0.096, floor_y + 0.127, z_south - 0.094), 0.023, 0.168, -10.5, -3.5, -28.0, 49),
    ]
    for c_t, rad, length, yaw_d, pitch_d, roll_d, seed in birch_specs:
        _add_bevelled_birch_log_t(
            bm,
            center_t=c_t,
            radius=rad,
            length=length,
            yaw_deg=yaw_d,
            pitch_deg=pitch_d,
            roll_deg=roll_d,
            mat_bark=2,
            mat_inner=3,
            seed=seed,
            sides=6,
            bevel_len=0.012,
        )

    # 3. Subtle Contoured Ash & Charcoal Drift Lining Hearth Floor (Y = 0.600)
    # 3a. Contoured low-profile front ash drift apron spilling softly under the
    # front cross-bar toward the firebox lip (X: [-3.652, -3.556], Z: [0.226, 0.774])
    ash_x_back = front_x - 0.112   # -3.652
    ash_x_front = front_x - 0.016  # -3.556
    z_nodes = (
        cav_z0 + 0.036,  # 0.226
        cav_z0 + 0.205,  # 0.395
        cav_z1 - 0.205,  # 0.605
        cav_z1 - 0.036,  # 0.774
    )
    # Gentle natural crown under the center grate tapering smoothly toward hearth lip
    h_back = (0.011, 0.020, 0.019, 0.011)
    h_front = (0.002, 0.005, 0.005, 0.002)

    top_back = [bm.verts.new(t2b((ash_x_back, floor_y + h, zv))) for zv, h in zip(z_nodes, h_back)]
    top_front = [bm.verts.new(t2b((ash_x_front, floor_y + h, zv))) for zv, h in zip(z_nodes, h_front)]
    bot_back = [bm.verts.new(t2b((ash_x_back, floor_y, zv))) for zv in z_nodes]
    bot_front = [bm.verts.new(t2b((ash_x_front, floor_y, zv))) for zv in z_nodes]

    ash_faces: List[bmesh.types.BMFace] = []
    for ci in range(3):
        f_top = bm.faces.new((top_back[ci], top_front[ci], top_front[ci + 1], top_back[ci + 1]))
        f_b = bm.faces.new((bot_back[ci], top_back[ci], top_back[ci + 1], bot_back[ci + 1]))
        f_f = bm.faces.new((bot_front[ci + 1], top_front[ci + 1], top_front[ci], bot_front[ci]))
        for f in (f_top, f_b, f_f):
            f.material_index = 4
            ash_faces.append(f)
    for v_chain in (
        (bot_back[0], bot_front[0], top_front[0], top_back[0]),
        (bot_front[-1], bot_back[-1], top_back[-1], top_front[-1]),
    ):
        f_s = bm.faces.new(v_chain)
        f_s.material_index = 4
        ash_faces.append(f_s)
    f_bot_ash = bm.faces.new(
        (
            bot_back[0],
            bot_back[1],
            bot_back[2],
            bot_back[3],
            bot_front[3],
            bot_front[2],
            bot_front[1],
            bot_front[0],
        )
    )
    f_bot_ash.material_index = 4
    ash_faces.append(f_bot_ash)
    bmesh.ops.recalc_face_normals(bm, faces=ash_faces)

    # 3b. 3 Organic flattened matte charcoal clinkers scattered naturally on the ash drift
    clinker_specs = (
        ((front_x - 0.036, floor_y + 0.008, z_mid - 0.128), 0.019, 0.0070, 0.013, 19.0),
        ((front_x - 0.068, floor_y + 0.012, z_mid - 0.032), 0.014, 0.0075, 0.018, -42.0),
        ((front_x - 0.044, floor_y + 0.009, z_mid + 0.118), 0.017, 0.0068, 0.014, 58.0),
    )
    for c_pos, rx, ry, rz, yaw_d in clinker_specs:
        _add_charcoal_clinker_t(bm, c_pos, rx, ry, rz, yaw_d, mat_idx=5)

    return _finalize_detail_mesh(
        "CD_01_Hearth_Andirons_Logs",
        bm,
        parent=parent,
        materials=mats,
        uv_scale=1.8,
        smooth_angle_deg=44.0,
    )


# ---------------------------------------------------------------------------
# Sub-Assembly 2: Forged Hearth-Edge Fireside Tool Set (Poker, Tongs, Brush, Shovel)
# ---------------------------------------------------------------------------


def _build_fireside_tools(
    m: Dict[str, float],
    pal: Dict[str, bpy.types.Material],
    parent: Optional[bpy.types.Object],
) -> bpy.types.Object:
    """Build `CD_01_Hearth_Fireside_Tools` seated flush on the South basalt hearth bench.

    Placement:
        X: [-3.756, -3.498] (on the flat basalt hearth top, inside X <= -3.496 bevel)
        Y: [0.560, 0.931]   (flush on hearth_top_y = 0.560, 43cm below brass mantel 1.363)
        Z: [0.968, 1.030]   (12mm clear of basalt firebox stone Z <= 0.956; 60mm clear of
                             existing floor tool stand Z >= 1.090; 4mm inside bevel 1.034)
    """
    bm = bmesh.new()
    # Material indices: 0=iron, 1=brass, 2=charcoal (brush bristles)
    mats = [pal["iron"], pal["brass"], pal["charcoal"]]

    bench_y = m["hearth_top_y"]      # 0.560
    rack_x1 = m["hb_max_x"] - 0.018  # -3.498 (strictly inside flat bevel -3.496)
    rack_x0 = rack_x1 - 0.258        # -3.756 (strictly east of existing floor stand -3.770)
    rack_z0 = m["fb_max_z"] + 0.018  # 0.968 (12mm clear of stone relief max Z = 0.956)
    rack_z1 = m["hb_max_z"] - 0.020  # 1.030 (4mm inside flat hearth bevel 1.034)
    tool_z = 0.5 * (rack_z0 + rack_z1)  # 0.999

    tray_top_y = bench_y + 0.014  # 0.574
    rail_y = bench_y + 0.366      # 0.926 (compact bench-height stand aligning cleanly with hearth datum)

    # 1. Slim Forged-Iron Hearth-Edge Tool Stand (weighted base tray + mitered U-frame arch)
    _add_box_t(bm, [rack_x0, bench_y, rack_z0], [rack_x1, tray_top_y, rack_z1], mat_idx=0)

    # Continuous 45-deg mitered forged square-bar U-arch (constant 10mm x 12mm section)
    post_x0 = rack_x0 + 0.008
    post_x1 = rack_x1 - 0.008
    frame_stations = [
        ((post_x0, tray_top_y, tool_z), (0.005, 0.0, 0.0), (0.0, 0.0, 0.006)),
        ((post_x0, rail_y, tool_z), (0.005, -0.005, 0.0), (0.0, 0.0, 0.006)),
        ((post_x1, rail_y, tool_z), (-0.005, -0.005, 0.0), (0.0, 0.0, 0.006)),
        ((post_x1, tray_top_y, tool_z), (-0.005, 0.0, 0.0), (0.0, 0.0, 0.006)),
    ]
    _add_swept_quad_t(bm, frame_stations, mat_idx=0)

    # 4 distinct tool stations evenly spaced along the hearth-edge rail (61mm pitch)
    x_shovel = rack_x0 + 0.038  # -3.718
    x_brush = rack_x0 + 0.099   # -3.657
    x_tongs = rack_x0 + 0.160   # -3.596
    x_poker = rack_x0 + 0.221   # -3.535

    handle_bot_y = rail_y - 0.074  # 0.852
    handle_top_y = rail_y - 0.005  # 0.921

    def _add_tool_shaft_and_grip(tx: float, shaft_bot_y: float) -> None:
        """Continuous 2-segment forged iron shaft fused into brushed-brass grip handle."""
        stations = [
            ((tx, shaft_bot_y, tool_z), (0.0038, 0.0, 0.0), (0.0, 0.0, 0.0038)),
            ((tx, handle_bot_y, tool_z), (0.0042, 0.0, 0.0), (0.0, 0.0, 0.0042)),
            ((tx, handle_top_y, tool_z), (0.0068, 0.0, 0.0), (0.0, 0.0, 0.0068)),
        ]
        _add_swept_quad_t(
            bm,
            stations,
            mat_idx=0,
            seg_mats=(0, 1),
            cap_start_mat=0,
            cap_end_mat=1,
        )

    # 2. Tool 1: Forged Ash Shovel (flared scoop pan with tapered side cheeks)
    _add_tool_shaft_and_grip(x_shovel, tray_top_y + 0.082)
    _add_box_t(
        bm,
        [x_shovel - 0.020, tray_top_y + 0.010, tool_z - 0.008],
        [x_shovel + 0.020, tray_top_y + 0.084, tool_z - 0.002],
        mat_idx=0,
    )
    _add_wedge_cheek_t(
        bm,
        x_shovel - 0.022,
        x_shovel - 0.017,
        tray_top_y + 0.012,
        tray_top_y + 0.080,
        tool_z - 0.005,
        tool_z + 0.013,
        mat_idx=0,
    )
    _add_wedge_cheek_t(
        bm,
        x_shovel + 0.017,
        x_shovel + 0.022,
        tray_top_y + 0.012,
        tray_top_y + 0.080,
        tool_z - 0.005,
        tool_z + 0.013,
        mat_idx=0,
    )

    # 3. Tool 2: Forged Hearth Brush (forged ferrule + flared dark bristle tuft)
    _add_tool_shaft_and_grip(x_brush, tray_top_y + 0.072)
    brush_stations = [
        ((x_brush, tray_top_y + 0.072, tool_z), (0.012, 0.0, 0.0), (0.0, 0.0, 0.007)),
        ((x_brush, tray_top_y + 0.050, tool_z), (0.016, 0.0, 0.0), (0.0, 0.0, 0.009)),
        ((x_brush, tray_top_y + 0.010, tool_z), (0.021, 0.0, 0.0), (0.0, 0.0, 0.012)),
    ]
    _add_swept_quad_t(
        bm,
        brush_stations,
        mat_idx=2,
        seg_mats=(0, 2),
        cap_start_mat=0,
        cap_end_mat=2,
    )

    # 4. Tool 3: Sculpted Forged Log Tongs (brushed-brass spring bow + twin bowed pinch arms)
    _add_box_t(
        bm,
        [x_tongs - 0.008, handle_bot_y, tool_z - 0.006],
        [x_tongs + 0.008, handle_top_y, tool_z + 0.006],
        mat_idx=1,
    )
    for side in (-1.0, 1.0):
        arm_stations = [
            ((x_tongs + side * 0.005, handle_bot_y + 0.002, tool_z), (0.0032, 0.0, 0.0), (0.0, 0.0, 0.0040)),
            ((x_tongs + side * 0.015, tray_top_y + 0.130, tool_z), (0.0035, 0.0, 0.0), (0.0, 0.0, 0.0045)),
            ((x_tongs + side * 0.008, tray_top_y + 0.014, tool_z), (0.0052, 0.0, 0.0), (0.0, 0.0, 0.0075)),
        ]
        _add_swept_quad_t(bm, arm_stations, mat_idx=0)

    # 5. Tool 4: Forged Fire Poker (tapered spear point + lateral stoking hook)
    _add_tool_shaft_and_grip(x_poker, tray_top_y + 0.010)
    # Bent forged stoking hook projecting laterally toward -X (inside rack span)
    _add_box_t(
        bm,
        [x_poker - 0.022, tray_top_y + 0.024, tool_z - 0.0035],
        [x_poker + 0.004, tray_top_y + 0.034, tool_z + 0.0035],
        mat_idx=0,
    )

    return _finalize_detail_mesh(
        "CD_01_Hearth_Fireside_Tools",
        bm,
        parent=parent,
        materials=mats,
        uv_scale=2.0,
        smooth_angle_deg=38.0,
    )


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    materials: dict | None = None,
) -> dict:
    """Build hearth forged-iron micro-details parented under `groups['Cabin_Static']`."""
    cabin_static = groups.get("Cabin_Static")
    metrics = _extract_hearth_metrics(layout)
    pal = _resolve_hearth_palette(materials)

    obj_hearth = _build_andirons_logs_and_ash(metrics, pal, cabin_static)
    obj_tools = _build_fireside_tools(metrics, pal, cabin_static)
    created = [obj_hearth, obj_tools]

    total_tris = 0
    used_mat_names: List[str] = []
    seen_mats: set[str] = set()
    for obj in created:
        mesh = obj.data
        total_tris += sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
        for mat in mesh.materials:
            if mat is not None and mat.name not in seen_mats:
                seen_mats.add(mat.name)
                used_mat_names.append(mat.name)

    return {
        "module": MODULE_NAME,
        "objects": [o.name for o in created],
        "triangles": total_tris,
        "materials": used_mat_names,
    }


# ---------------------------------------------------------------------------
# Standalone Smoke Verification Harness
# ---------------------------------------------------------------------------


def _compute_world_bounds_three(obj: bpy.types.Object) -> Tuple[Tuple[float, float, float], Tuple[float, float, float]]:
    mw = obj.matrix_world
    pts = [b2t(mw @ v.co) for v in obj.data.vertices]
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    zs = [p[2] for p in pts]
    return ((min(xs), min(ys), min(zs)), (max(xs), max(ys), max(zs)))


def _run_standalone_verification() -> None:
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with layout_path.open("r", encoding="utf-8") as fh:
        layout = json.load(fh)

    # Clear default factory-startup scene objects
    bpy.ops.wm.read_factory_settings(use_empty=True)
    cabin_static = bpy.data.objects.new("Cabin_Static", None)
    bpy.context.scene.collection.objects.link(cabin_static)
    groups = {"Cabin_Static": cabin_static}

    result = build_detail(layout, groups, materials=None)
    total_tris = int(result["triangles"])

    assert result["module"] == MODULE_NAME, f"Unexpected module name: {result['module']}"
    assert len(result["objects"]) in (1, 2), f"Expected 1-2 merged meshes, got {result['objects']}"
    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Triangle budget violation: {total_tris} not in [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}]"
    )

    all_min = [float("inf"), float("inf"), float("inf")]
    all_max = [float("-inf"), float("-inf"), float("-inf")]

    for obj_name in result["objects"]:
        obj = bpy.data.objects.get(obj_name)
        assert obj is not None and obj.type == "MESH", f"Missing mesh object: {obj_name}"
        assert obj.name.startswith("CD_01_"), f"Object name must start with CD_01_: {obj.name}"
        assert obj.parent == cabin_static, f"{obj.name} must be parented to Cabin_Static"

        mesh = obj.data
        uv_layer = mesh.uv_layers.get("UVMap")
        assert uv_layer is not None, f"{obj.name} missing required UVMap layer"
        assert len(uv_layer.data) == len(mesh.loops), f"{obj.name} incomplete UVMap data"
        for uv_item in uv_layer.data:
            assert math.isfinite(uv_item.uv[0]) and math.isfinite(uv_item.uv[1]), f"{obj.name} non-finite UV"

        for v in mesh.vertices:
            for c in v.co:
                assert math.isfinite(c), f"{obj.name} non-finite vertex coordinate"

        assert len(mesh.polygons) > 0, f"{obj.name} has zero polygons"
        for poly in mesh.polygons:
            assert poly.normal.length > 1e-5, f"{obj.name} polygon {poly.index} has zero normal"

        # Verify standalone fallback materials strictly adhere to Principled BSDF rules
        for mat in mesh.materials:
            assert mat is not None and mat.node_tree is not None, f"{obj.name} invalid material"
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            assert bsdf is not None, f"Material {mat.name} missing Principled BSDF"
            assert abs(bsdf.inputs["Coat Weight"].default_value) < 1e-6, f"{mat.name} Coat Weight != 0"
            assert abs(bsdf.inputs["Sheen Weight"].default_value) < 1e-6, f"{mat.name} Sheen Weight != 0"
            assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-6, (
                f"{mat.name} Specular IOR Level != 0.5"
            )

        bmin, bmax = _compute_world_bounds_three(obj)
        tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
        print(
            f"[CD_01] {obj.name}: tris={tris} | "
            f"Three.js BBox X[{bmin[0]:.4f}, {bmax[0]:.4f}] "
            f"Y[{bmin[1]:.4f}, {bmax[1]:.4f}] Z[{bmin[2]:.4f}, {bmax[2]:.4f}]"
        )
        for i in range(3):
            all_min[i] = min(all_min[i], bmin[i])
            all_max[i] = max(all_max[i], bmax[i])

    # Spatial alignment & anti-collision assertions against cabin_layout.json
    hearth_obj = bpy.data.objects["CD_01_Hearth_Andirons_Logs"]
    h_min, h_max = _compute_world_bounds_three(hearth_obj)
    assert abs(h_min[1] - 0.600) < 0.002, f"Andirons/ash must rest flush on hearth floor Y=0.600, got {h_min[1]:.4f}"
    assert h_min[0] >= -4.055 and h_max[0] <= -3.540, f"Hearth assembly X out of firebox cavity: [{h_min[0]:.4f}, {h_max[0]:.4f}]"
    assert h_min[2] >= 0.214 and h_max[2] <= 0.786, f"Hearth assembly Z clips bezel [0.214,0.786]: [{h_min[2]:.4f}, {h_max[2]:.4f}]"
    assert h_max[1] <= 1.210, f"Hearth assembly Y clips lintel 1.216: {h_max[1]:.4f}"

    tools_obj = bpy.data.objects["CD_01_Hearth_Fireside_Tools"]
    t_min, t_max = _compute_world_bounds_three(tools_obj)
    assert abs(t_min[1] - 0.560) < 0.002, f"Tool stand must rest flush on hearth bench Y=0.560, got {t_min[1]:.4f}"
    assert t_min[0] >= -3.765 and t_max[0] <= -3.495, f"Tool stand X out of South bench zone: [{t_min[0]:.4f}, {t_max[0]:.4f}]"
    assert t_min[2] >= 0.960 and t_max[2] <= 1.034, (
        f"Tool stand Z clips basalt stone (<=0.956) or bench bevel (>1.034): [{t_min[2]:.4f}, {t_max[2]:.4f}]"
    )
    assert t_max[1] <= 1.350, f"Tool stand clips mantel underside 1.363: {t_max[1]:.4f}"

    print(
        f"[CD_01] PASS | total_tris={total_tris} | materials={result['materials']} | "
        f"Combined Three.js BBox X[{all_min[0]:.4f}, {all_max[0]:.4f}] "
        f"Y[{all_min[1]:.4f}, {all_max[1]:.4f}] Z[{all_min[2]:.4f}, {all_max[2]:.4f}]"
    )


if __name__ == "__main__":
    _run_standalone_verification()
