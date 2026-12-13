#!/usr/bin/env python3
"""Cabin Detail Module 18: Loft Bedroom Nordic Dressing & Wardrobe Nook.

Builds a refined Scandinavian open-dressing micro-corner grounded strictly on the
second-floor loft mezzanine (`Y = 3.28m`) along the solid honey-cedar North wall
(`Wall_North_Exterior`, `Z = -2.96m`) between the stair landing / terrace approach
and `Loft_Nightstand_West` (`X in [-0.35, 1.00]`, `Z in [-2.945, -2.540]`):

  1. Arch-top oiled-walnut leaning full-length mirror (`X = -0.15m`, aligned near
     the staircase arrival axis, tilted 5.6 deg against the North wall with exact
     mitered floor contact at `Y = 3.28m` and >=16mm wall clearance):
       - Walnut arch perimeter frame & solid backing merged into `CD_18_Loft_Wardrobe`
       - Reflective mirror panel isolated as `CD_18_Mirror_Glass` using ONLY
         `Mat_Mirror_Reflective` so `bake_and_export.py` automatically excludes it
         from static UV2 lightmap baking.
  2. Sculptural A-frame oiled-walnut & brushed-brass garment rack (`X in [0.405, 0.995]`,
     grounded at `Y = 3.28m` on mitered brass ferrules, with slatted walnut lower
     shoe shelf, brass apex collars, and brushed-brass hanging rail at `Y = 4.80m`).
  3. Three distinct sculpted hanging garments on slender curved brushed-brass hooks:
       - Crisp ivory linen button-down shirt (`Mat_Int_Linen_Ivory`)
       - Textured Nordic sage knit pullover (`Mat_Int_Linen_Sage`)
       - Tailored long charcoal wool overcoat (`Mat_Int_Boucle_Charcoal`)
  4. Woven cylindrical oak/rattan laundry basket (`X = 0.225m`, grounded at `Y = 3.28m`)
     with camel braided rim & side leather handles and a plush folded oatmeal throw
     (`Mat_Int_Linen_Oatmeal`) draped over its front-east rim.

Coordinate convention:
    Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front].

Public contract:
    build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

MODULE_NAME = "cd_18_loft_wardrobe"
TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

# Canonical cabin materials reused from build_interior.py / sculpt_rooms.py (+0 new in full build).
# Standalone fallbacks strictly use Principled BSDF with Coat=0.0, Sheen=0.0, Specular IOR Level=0.5.
_MATERIAL_SPECS: dict[str, dict[str, Any]] = {
    "Mat_Int_Walnut_Oiled": {
        "aliases": ("walnut", "Mat_Int_Walnut_Oiled", "Mat_Int_Walnut_Deep"),
        "hex": "#5c3b23",
        "roughness": 0.44,
        "metallic": 0.0,
    },
    "Mat_Int_Brass_Brushed": {
        "aliases": ("brass", "Mat_Int_Brass_Brushed", "Mat_Brushed_Brass"),
        "hex": "#c99b56",
        "roughness": 0.28,
        "metallic": 0.92,
    },
    "Mat_Int_Linen_Ivory": {
        "aliases": ("linen_ivory", "Mat_Int_Linen_Ivory"),
        "hex": "#d4ccc0",
        "roughness": 0.86,
        "metallic": 0.0,
    },
    "Mat_Int_Linen_Sage": {
        "aliases": ("linen_sage", "Mat_Int_Linen_Sage"),
        "hex": "#677667",
        "roughness": 0.88,
        "metallic": 0.0,
    },
    "Mat_Int_Boucle_Charcoal": {
        "aliases": ("boucle_charcoal", "Mat_Int_Boucle_Charcoal"),
        "hex": "#26282d",
        "roughness": 0.90,
        "metallic": 0.0,
    },
    "Mat_Int_Oak_Oiled": {
        "aliases": ("oak_oiled", "Mat_Int_Oak_Oiled"),
        "hex": "#a47f56",
        "roughness": 0.56,
        "metallic": 0.0,
    },
    "Mat_Int_Throw_Camel": {
        "aliases": ("throw_camel", "Mat_Int_Throw_Camel"),
        "hex": "#7b5a3f",
        "roughness": 0.84,
        "metallic": 0.0,
    },
    "Mat_Int_Linen_Oatmeal": {
        "aliases": ("linen_oatmeal", "Mat_Int_Linen_Oatmeal"),
        "hex": "#c2b9ac",
        "roughness": 0.88,
        "metallic": 0.0,
    },
    "Mat_Mirror_Reflective": {
        "aliases": ("mirror_reflective", "Mat_Mirror_Reflective"),
        "hex": "#c4ced8",
        "roughness": 0.05,
        "metallic": 0.94,
    },
}


# ---------------------------------------------------------------------------
# Coordinate & Material Helpers
# ---------------------------------------------------------------------------


def t2b(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) [+Y up, +Z front] to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def b2t(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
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


def _create_fallback_material(canonical_name: str) -> bpy.types.Material:
    """Create a strictly compliant standalone Principled BSDF fallback material."""
    spec = _MATERIAL_SPECS[canonical_name]
    mat = bpy.data.materials.new(name=canonical_name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        nt.nodes.clear()
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    bsdf.inputs["Base Color"].default_value = _hex_to_linear_rgba(spec["hex"], 1.0)
    bsdf.inputs["Roughness"].default_value = float(spec["roughness"])
    bsdf.inputs["Metallic"].default_value = float(spec["metallic"])
    for sock_name, val in (
        ("Coat Weight", 0.0),
        ("Sheen Weight", 0.0),
        ("Specular IOR Level", 0.5),
    ):
        sock = bsdf.inputs.get(sock_name)
        if sock is not None:
            sock.default_value = val
    return mat


def _resolve_material(
    canonical_name: str,
    materials: dict[str, Any] | None = None,
) -> bpy.types.Material:
    """Reuse existing cabin material from `materials` dict or `bpy.data.materials` first."""
    spec = _MATERIAL_SPECS[canonical_name]
    aliases = spec["aliases"]

    if isinstance(materials, dict):
        cand = materials.get(canonical_name)
        if isinstance(cand, bpy.types.Material):
            return cand
        for alias in aliases:
            cand = materials.get(alias)
            if isinstance(cand, bpy.types.Material):
                return cand
        for m in materials.values():
            if isinstance(m, bpy.types.Material) and m.name == canonical_name:
                return m

    existing = bpy.data.materials.get(canonical_name)
    if existing is not None:
        return existing
    for alias in aliases:
        if alias.startswith("Mat_"):
            cand = bpy.data.materials.get(alias)
            if cand is not None:
                return cand

    return _create_fallback_material(canonical_name)


def _resolve_loft_anchors(layout: dict[str, Any] | None) -> dict[str, float]:
    """Read loft mezzanine floor Y, North wall interior Z, and roof soffit parameters."""
    loft_y = 3.28
    north_wall_z = -2.96
    soffit_ref_z = -3.85
    soffit_base_y = 5.75
    soffit_slope = 0.085294
    ns_west_min_x = 1.06

    if isinstance(layout, dict):
        arch = layout.get("architecture", {})
        floors = arch.get("floors", {})
        loft = floors.get("loftMezzanine", {})
        if "topY" in loft:
            loft_y = float(loft["topY"])
        elif "loftFloorY" in arch:
            loft_y = float(arch["loftFloorY"])

        for w in arch.get("walls", []):
            if isinstance(w, dict) and w.get("id") == "Wall_North_Exterior":
                wmax = w.get("box", {}).get("max")
                if isinstance(wmax, (list, tuple)) and len(wmax) >= 3:
                    north_wall_z = float(wmax[2])
                break

        sp = arch.get("roof", {}).get("slopePlane", {})
        if isinstance(sp, dict):
            soffit_ref_z = float(sp.get("referenceZ", soffit_ref_z))
            soffit_base_y = float(sp.get("soffitBaseY", soffit_base_y))
            soffit_slope = float(sp.get("slopePerMeterZ", soffit_slope))

        for fp in arch.get("furnitureFootprints", []):
            if isinstance(fp, dict) and fp.get("id") == "Furn_Loft_Nightstand_West":
                fmin = fp.get("min")
                if isinstance(fmin, (list, tuple)) and len(fmin) >= 1:
                    ns_west_min_x = float(fmin[0])
                break

    soffit_at_north = soffit_base_y + (north_wall_z - soffit_ref_z) * soffit_slope
    return {
        "loft_y": loft_y,
        "north_wall_z": north_wall_z,
        "soffit_at_north": soffit_at_north,
        "ns_west_min_x": ns_west_min_x,
    }


# ---------------------------------------------------------------------------
# BMesh Craft Primitives (Watertight, Metric UV, Outward Normals)
# ---------------------------------------------------------------------------


def _bm_add_box(
    bm: bmesh.types.BMesh,
    size_xyz_bl: tuple[float, float, float],
    center_bl: Vector,
    *,
    rot_bl: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Create a watertight oriented box (12 tris) centered at `center_bl`."""
    prev_faces = set(bm.faces)
    hx, hy, hz = size_xyz_bl[0] * 0.5, size_xyz_bl[1] * 0.5, size_xyz_bl[2] * 0.5
    xf = Matrix.Translation(center_bl) @ Euler(rot_bl, "XYZ").to_matrix().to_4x4()
    local_corners = [
        (-hx, -hy, -hz),
        (+hx, -hy, -hz),
        (+hx, +hy, -hz),
        (-hx, +hy, -hz),
        (-hx, -hy, +hz),
        (+hx, -hy, +hz),
        (+hx, +hy, +hz),
        (-hx, +hy, +hz),
    ]
    vs = [bm.verts.new(xf @ Vector(c)) for c in local_corners]
    quad_defs = (
        (0, 3, 2, 1),  # -Z
        (4, 5, 6, 7),  # +Z
        (0, 1, 5, 4),  # -Y
        (2, 3, 7, 6),  # +Y
        (0, 4, 7, 3),  # -X
        (1, 2, 6, 5),  # +X
    )
    for q in quad_defs:
        f = bm.faces.new((vs[q[0]], vs[q[1]], vs[q[2]], vs[q[3]]))
        f.material_index = mat_idx
        f.smooth = smooth
    return [f for f in bm.faces if f not in prev_faces]


def _bm_add_loft_rings(
    bm: bmesh.types.BMesh,
    rings_pts: list[list[Vector]],
    *,
    band_mats: list[int] | None = None,
    cap_start_mat: int | None = 0,
    cap_end_mat: int | None = 0,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Loft closed rings of equal vertex count into a watertight shell with outward normals."""
    prev_faces = set(bm.faces)
    n_rings = len(rings_pts)
    n_seg = len(rings_pts[0])
    v_rings = [[bm.verts.new(p) for p in ring] for ring in rings_pts]

    for r_idx in range(n_rings - 1):
        ra = v_rings[r_idx]
        rb = v_rings[r_idx + 1]
        mi = band_mats[r_idx] if band_mats is not None else 0
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            f = bm.faces.new((ra[s], ra[sn], rb[sn], rb[s]))
            f.material_index = mi
            f.smooth = smooth

    if cap_start_mat is not None:
        # Clean chord-strip triangulation of start ring (n_seg - 2 tris)
        r0 = v_rings[0]
        for k in range(1, n_seg - 1):
            f = bm.faces.new((r0[0], r0[k + 1], r0[k]))
            f.material_index = cap_start_mat
            f.smooth = False

    if cap_end_mat is not None:
        rt = v_rings[-1]
        for k in range(1, n_seg - 1):
            f = bm.faces.new((rt[0], rt[k], rt[k + 1]))
            f.material_index = cap_end_mat
            f.smooth = False

    return [f for f in bm.faces if f not in prev_faces]


def _bm_add_swept_wire(
    bm: bmesh.types.BMesh,
    points: list[Vector],
    radius: float,
    *,
    segments: int = 3,
    mat_idx: int = 0,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Sweep a slender polygonal wire along a 3D polyline using parallel transport."""
    n_pts = len(points)
    tangents: list[Vector] = []
    for i in range(n_pts):
        if i == 0:
            t = points[1] - points[0]
        elif i == n_pts - 1:
            t = points[-1] - points[-2]
        else:
            t = points[i + 1] - points[i - 1]
        t = t.normalized() if t.length > 1e-6 else Vector((0.0, 0.0, 1.0))
        tangents.append(t)

    ref = Vector((0.0, 0.0, 1.0)) if abs(tangents[0].z) < 0.92 else Vector((1.0, 0.0, 0.0))
    u = tangents[0].cross(ref).normalized()
    v = tangents[0].cross(u).normalized()

    rings_pts: list[list[Vector]] = []
    for i, pt in enumerate(points):
        if i > 0:
            q = tangents[i - 1].rotation_difference(tangents[i])
            u = (q @ u).normalized()
            v = tangents[i].cross(u).normalized()
        ring: list[Vector] = []
        for s in range(segments):
            ang = (2.0 * math.pi * s) / segments
            ring.append(pt + (u * math.cos(ang) + v * math.sin(ang)) * radius)
        rings_pts.append(ring)

    return _bm_add_loft_rings(
        bm,
        rings_pts,
        band_mats=[mat_idx] * (n_pts - 1),
        cap_start_mat=mat_idx,
        cap_end_mat=mat_idx,
        smooth=smooth,
    )


def _triangulate_convex_loop(
    bm: bmesh.types.BMesh,
    verts: list[bmesh.types.BMVert],
    *,
    reverse: bool = False,
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Triangulate a convex planar loop using well-conditioned zigzag strip (n - 2 tris)."""
    ordered = list(reversed(verts)) if reverse else list(verts)
    n = len(ordered)
    faces: list[bmesh.types.BMFace] = []
    lo = 0
    hi = n - 1
    flip = False
    while hi - lo >= 2:
        if not flip:
            tri = (ordered[lo], ordered[lo + 1], ordered[hi])
            lo += 1
        else:
            tri = (ordered[lo], ordered[hi - 1], ordered[hi])
            hi -= 1
        f = bm.faces.new(tri)
        f.material_index = mat_idx
        f.smooth = smooth
        faces.append(f)
        flip = not flip
    return faces


def _apply_metric_box_uv(bm: bmesh.types.BMesh, uv_scale: float = 1.0) -> None:
    """Assign clean finite world-space metric box-projected UVs to layer `'UVMap'`."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x * uv_scale, co.y * uv_scale
            elif ax >= ay:
                u, v = co.y * uv_scale, co.z * uv_scale
            else:
                u, v = co.x * uv_scale, co.z * uv_scale
            loop[uv_layer].uv = (u, v)


def _verify_and_orient_outward(bm: bmesh.types.BMesh) -> None:
    """Guarantee every closed connected shell has strictly outward-facing normals."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    visited: set[int] = set()
    bm.faces.ensure_lookup_table()
    for seed in bm.faces:
        if seed.index in visited:
            continue
        comp: list[bmesh.types.BMFace] = []
        stack = [seed]
        visited.add(seed.index)
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for edge in cur.edges:
                for nb in edge.link_faces:
                    if nb.index not in visited:
                        visited.add(nb.index)
                        stack.append(nb)
        # Signed volume of connected component (triangulated fan per face)
        vol6 = 0.0
        for f in comp:
            vs = f.verts
            v0 = vs[0].co
            for k in range(1, len(vs) - 1):
                vol6 += v0.dot(vs[k].co.cross(vs[k + 1].co))
        if vol6 < -1e-9:
            bmesh.ops.reverse_faces(bm, faces=comp)


def _finalize_bmesh_object(
    bm: bmesh.types.BMesh,
    name: str,
    mats: list[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    uv_scale: float = 1.0,
) -> tuple[bpy.types.Object, int]:
    """Orient normals outward, write metric UVMap, convert to Mesh Object, and parent cleanly."""
    _verify_and_orient_outward(bm)
    bm.normal_update()
    _apply_metric_box_uv(bm, uv_scale=uv_scale)

    mesh = bpy.data.meshes.new(name)
    # CRITICAL (Blender 5.3): populate mesh.materials BEFORE bm.to_mesh(mesh),
    # otherwise Blender clamps every polygon.material_index to 0!
    mesh.materials.clear()
    for m in mats:
        mesh.materials.append(m)

    bm.to_mesh(mesh)
    bm.free()
    mesh.update()

    # Replace stale object of identical name if re-invoked in same Blender session
    old_obj = bpy.data.objects.get(name)
    if old_obj is not None:
        bpy.data.objects.remove(old_obj, do_unlink=True)

    obj = bpy.data.objects.new(name, mesh)
    target_col = parent.users_collection[0] if parent.users_collection else bpy.context.scene.collection
    target_col.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = parent.matrix_world.inverted()

    tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
    return obj, tris


# ---------------------------------------------------------------------------
# Component 1: Sculptural A-Frame Walnut & Brass Garment Rack
# ---------------------------------------------------------------------------


def _build_garment_rack(
    bm: bmesh.types.BMesh,
    loft_y: float,
    *,
    walnut_idx: int,
    brass_idx: int,
) -> dict[str, float]:
    """Build A-frame oiled-walnut garment rack with brass ferrules, bottom shoe shelf & brass rod.

    Footprint: X in [0.405, 0.995], Z in [-2.916, -2.544], Y in [3.280, 4.900].
    """
    x_left = 0.445
    x_right = 0.955
    z_mid = -2.730
    z_rear_bot = -2.905
    z_front_bot = -2.555
    z_rear_top = -2.741
    z_front_top = -2.719

    y_bot = loft_y              # 3.280m strictly flush on floor
    y_ferrule = loft_y + 0.028  # 3.308m brushed-brass foot ferrule top
    y_rod = loft_y + 1.520      # 4.800m brushed-brass hanging rail centerline
    y_apex = loft_y + 1.620     # 4.900m A-frame top apex

    def _lerp_leg_z(z0: float, z1: float, y: float) -> float:
        t = (y - y_bot) / (y_apex - y_bot)
        return z0 + (z1 - z0) * t

    def _rect_ring_three(cx: float, y: float, cz: float, hx: float, hz: float) -> list[Vector]:
        # Counter-clockwise around +Z Blender (+Y Three.js) so ring loft points outward
        return [
            t2b((cx - hx, y, cz + hz)),
            t2b((cx + hx, y, cz + hz)),
            t2b((cx + hx, y, cz - hz)),
            t2b((cx - hx, y, cz - hz)),
        ]

    # 1. Four tapered A-frame walnut legs with mitered floor-flush brushed-brass ferrules (4 * 20 = 80 tris)
    for lx in (x_left, x_right):
        for z0, z1 in ((z_rear_bot, z_rear_top), (z_front_bot, z_front_top)):
            r0 = _rect_ring_three(lx, y_bot, _lerp_leg_z(z0, z1, y_bot), 0.0110, 0.0110)
            r1 = _rect_ring_three(lx, y_ferrule, _lerp_leg_z(z0, z1, y_ferrule), 0.0114, 0.0114)
            r2 = _rect_ring_three(lx, y_apex, _lerp_leg_z(z0, z1, y_apex), 0.0130, 0.0108)
            _bm_add_loft_rings(
                bm,
                [r0, r1, r2],
                band_mats=[brass_idx, walnut_idx],
                cap_start_mat=brass_idx,
                cap_end_mat=walnut_idx,
                smooth=False,
            )

    # 2. Two horizontal walnut side cross-ties linking front & rear legs for lower shoe shelf (2 * 12 = 24 tris)
    y_tie = loft_y + 0.155
    tie_h = 0.022
    z_tie_rear = _lerp_leg_z(z_rear_bot, z_rear_top, y_tie)
    z_tie_front = _lerp_leg_z(z_front_bot, z_front_top, y_tie)
    tie_depth = z_tie_front - z_tie_rear
    for lx in (x_left, x_right):
        _bm_add_box(
            bm,
            (0.020, tie_depth, tie_h),
            t2b((lx, y_tie, z_mid)),
            mat_idx=walnut_idx,
            smooth=False,
        )

    # 3. Three slatted walnut lower shoe-shelf boards resting atop the side cross-ties (3 * 12 = 36 tris)
    slat_h = 0.018
    y_slat = y_tie + tie_h * 0.5 + slat_h * 0.5
    slat_span_x = (x_right - x_left) + 0.022
    slat_cx = 0.5 * (x_left + x_right)
    for sz in (z_mid - 0.095, z_mid, z_mid + 0.095):
        _bm_add_box(
            bm,
            (slat_span_x, 0.058, slat_h),
            t2b((slat_cx, y_slat, sz)),
            mat_idx=walnut_idx,
            smooth=False,
        )

    # 4. Brushed-brass hanging rail spanning past both A-frames (6-sided smooth cylinder: 20 tris)
    rod_x0 = x_left - 0.040   # 0.405m
    rod_x1 = x_right + 0.040  # 0.995m (>= 70mm clear of Loft_Nightstand_West at 1.065m)
    rod_r = 0.0105
    rod_rings: list[list[Vector]] = []
    for rx in (rod_x0, rod_x1):
        ring: list[Vector] = []
        for s in range(6):
            ang = (2.0 * math.pi * s) / 6.0
            wy = y_rod + math.sin(ang) * rod_r
            wz = z_mid + math.cos(ang) * rod_r
            ring.append(t2b((rx, wy, wz)))
        rod_rings.append(ring)
    _bm_add_loft_rings(
        bm,
        rod_rings,
        band_mats=[brass_idx],
        cap_start_mat=brass_idx,
        cap_end_mat=brass_idx,
        smooth=True,
    )

    # 5. Two machined brushed-brass apex saddle collars clamping the brass rail to each A-frame (2 * 12 = 24 tris)
    for lx in (x_left, x_right):
        _bm_add_box(
            bm,
            (0.036, 0.072, 0.036),
            t2b((lx, y_rod, z_mid)),
            mat_idx=brass_idx,
            smooth=False,
        )

    return {
        "x_left": x_left,
        "x_right": x_right,
        "z_mid": z_mid,
        "y_rod": y_rod,
        "rod_r": rod_r,
        "y_shelf_top": y_slat + slat_h * 0.5,
    }


# ---------------------------------------------------------------------------
# Component 2: Three Sculpted Hanging Garments on Slender Brass Hangers
# ---------------------------------------------------------------------------


def _build_hanging_garments(
    bm: bmesh.types.BMesh,
    rack: dict[str, float],
    *,
    brass_idx: int,
    ivory_idx: int,
    sage_idx: int,
    charcoal_idx: int,
) -> None:
    """Build 3 distinct hanging garments (ivory linen shirt, sage knit, charcoal overcoat)
    suspended by curved brushed-brass shepherd's-crook hooks gripping the top rail.
    """
    y_rod = rack["y_rod"]
    z_mid = rack["z_mid"]

    # (x_pos, yaw_deg, mat_idx, stations[(y_rel, half_z, half_x, pleat_amp, hem_wave)])
    garment_specs = [
        # 1. Ivory Linen Button-Down Shirt (crisp collar peak, sloped shoulders, medium 0.66m)
        (
            0.555,
            11.0,
            ivory_idx,
            [
                (-0.056, 0.044, 0.013, 0.001, 0.000),  # crisp shirt collar around brass hook
                (-0.140, 0.160, 0.021, 0.004, 0.003),  # naturally sloped linen shoulders
                (-0.425, 0.146, 0.022, 0.006, 0.004),  # tailored waist taper + front placket pleat
                (-0.715, 0.162, 0.024, 0.008, 0.007),  # softly curved shirttail hem
            ],
        ),
        # 2. Sage Nordic Knit Pullover (plumper cozy shoulder drop, relaxed boxy hem 0.61m)
        (
            0.700,
            -7.0,
            sage_idx,
            [
                (-0.060, 0.050, 0.017, 0.002, 0.000),  # ribbed crew-neck collar
                (-0.148, 0.166, 0.028, 0.005, 0.003),  # soft dropped wool knit shoulders
                (-0.410, 0.162, 0.030, 0.008, 0.005),  # plush vertical knit folds
                (-0.670, 0.158, 0.027, 0.007, 0.006),  # relaxed ribbed hem
            ],
        ),
        # 3. Tailored Charcoal Wool Overcoat (dramatic 0.99m silhouette facing SE bedroom)
        (
            0.845,
            14.0,
            charcoal_idx,
            [
                (-0.052, 0.052, 0.017, 0.002, 0.000),  # structured notched lapel collar
                (-0.142, 0.176, 0.027, 0.005, 0.003),  # broad tailored wool coat shoulders
                (-0.560, 0.168, 0.029, 0.009, 0.005),  # contoured waist & lapel drape
                (-1.045, 0.190, 0.033, 0.011, 0.009),  # long architectural A-line coat hem
            ],
        ),
    ]

    for g_idx, (gx, yaw_deg, mat_idx, stations) in enumerate(garment_specs):
        yaw = math.radians(yaw_deg)
        cos_y = math.cos(yaw)
        sin_y = math.sin(yaw)

        def _g_world(lx: float, ly_world: float, lz: float) -> Vector:
            wx = gx + lx * cos_y + lz * sin_y
            wz = z_mid - lx * sin_y + lz * cos_y
            return t2b((wx, ly_world, wz))

        # 1. Curved slender brass shepherd's-crook hook arching cleanly over the brass rail (20 tris each)
        hook_pts = [
            _g_world(0.0, y_rod - 0.068, 0.0),      # anchored seamlessly inside garment collar
            _g_world(0.0, y_rod - 0.012, -0.015),   # rear rise behind brass rail
            _g_world(0.0, y_rod + 0.018, 0.000),    # arch apex curving cleanly over rail top
            _g_world(0.0, y_rod + 0.003, +0.015),   # front hook curl gripping rail front
        ]
        _bm_add_swept_wire(bm, hook_pts, radius=0.0030, segments=3, mat_idx=brass_idx, smooth=True)

        # 2. Sculpted 6-vert x 4-station draped cloth body with organic vertical folds (44 tris each)
        sign_p = 1.0 if (g_idx % 2 == 0) else -1.0
        rings: list[list[Vector]] = []
        for y_rel, hw, ht, p_amp, y_wave in stations:
            wy = y_rod + y_rel
            # 6-point perimeter around garment axis so East (+lx) & West (-lx) faces show vertical pleats
            ring_local = [
                (0.0, wy - y_wave * 0.4, +hw),
                (+ht + sign_p * p_amp, wy + y_wave * 0.6, +hw * 0.46),
                (+ht - sign_p * p_amp * 0.8, wy - y_wave * 0.5, -hw * 0.46),
                (0.0, wy + y_wave * 0.3, -hw),
                (-ht + sign_p * p_amp * 0.7, wy - y_wave * 0.4, -hw * 0.46),
                (-ht - sign_p * p_amp * 0.9, wy + y_wave * 0.5, +hw * 0.46),
            ]
            rings.append([_g_world(lx, ly, lz) for lx, ly, lz in ring_local])

        _bm_add_loft_rings(
            bm,
            rings,
            band_mats=[mat_idx] * (len(rings) - 1),
            cap_start_mat=mat_idx,
            cap_end_mat=mat_idx,
            smooth=True,
        )


# ---------------------------------------------------------------------------
# Component 3: Woven Cylindrical Laundry Basket + Folded Oatmeal Throw
# ---------------------------------------------------------------------------


def _build_woven_basket_and_throw(
    bm: bmesh.types.BMesh,
    loft_y: float,
    *,
    oak_idx: int,
    camel_idx: int,
    oatmeal_idx: int,
) -> None:
    """Build an 8-segment woven cylindrical laundry basket grounded strictly at `loft_y`
    with camel braided rim, twin stitched leather side handles, and a folded oatmeal
    throw blanket draped softly over the front-east rim.
    """
    bx, bz = 0.225, -2.745
    n_seg = 8

    # 5-ring profile (4 bands -> 76 tris): floor base -> woven belly -> camel rim -> inner floor
    profile_lean = [
        (0.112, 0.000),  # 0: flush floor base
        (0.133, 0.205),  # 1: swollen woven barrel mid-belly
        (0.135, 0.376),  # 2: braided camel top rim outer edge
        (0.116, 0.376),  # 3: braided camel top rim inner edge
        (0.110, 0.302),  # 4: recessed interior floor
    ]
    rings: list[list[Vector]] = []
    for r, y_rel in profile_lean:
        ring: list[Vector] = []
        for s in range(n_seg):
            ang = (2.0 * math.pi * s) / n_seg + (math.pi / n_seg)
            wx = bx + math.cos(ang) * r
            wz = bz + math.sin(ang) * r
            ring.append(t2b((wx, loft_y + y_rel, wz)))
        rings.append(ring)

    _bm_add_loft_rings(
        bm,
        rings,
        band_mats=[oak_idx, oak_idx, camel_idx, oak_idx],
        cap_start_mat=oak_idx,
        cap_end_mat=oak_idx,
        smooth=True,
    )

    # Twin stitched camel-leather side carry handles at West & East rim shoulders (2 * 12 = 24 tris)
    for side in (-1.0, 1.0):
        hx = bx + side * 0.134
        hy = loft_y + 0.354
        _bm_add_box(
            bm,
            (0.016, 0.068, 0.036),
            t2b((hx, hy, bz)),
            rot_bl=(0.0, side * math.radians(10.0), 0.0),
            mat_idx=camel_idx,
            smooth=False,
        )

    # Plush folded oatmeal throw draped from inside the basket over the front-east rim (36 tris)
    throw_yaw = math.radians(24.0)  # angled invitingly toward the SE bedroom camera
    cos_t = math.cos(throw_yaw)
    sin_t = math.sin(throw_yaw)

    def _th_pt(lt: float, ly_rel: float, lw: float) -> Vector:
        # lt = along drape path (+lt moves outward toward +Z/+X front-east rim); lw = blanket fold width
        wx = bx + lt * sin_t + lw * cos_t
        wz = bz + lt * cos_t - lw * sin_t
        return t2b((wx, loft_y + ly_rel, wz))

    # 5 cross-section stations (4 bands x 4-sided soft slab + 2 caps = 36 tris)
    # Each tuple: (lt_center, y_center, half_width, half_thickness, pitch_rad)
    throw_stations = [
        (-0.045, 0.332, 0.072, 0.017, math.radians(-12.0)),  # tucked snugly inside basket
        (+0.055, 0.398, 0.078, 0.022, math.radians(+10.0)),  # plush folded crown swelling over rim
        (+0.134, 0.392, 0.076, 0.020, math.radians(+55.0)),  # curving cleanly over camel rim lip
        (+0.150, 0.312, 0.074, 0.016, math.radians(+86.0)),  # upper hanging drape clear of outer wall
        (+0.146, 0.220, 0.076, 0.013, math.radians(+92.0)),  # soft folded lower throw edge
    ]
    throw_rings: list[list[Vector]] = []
    for lt, yc, hw, ht, pitch in throw_stations:
        # Normal vector perpendicular to drape tangent in the (lt, y) plane
        n_lt = math.sin(pitch)
        n_y = math.cos(pitch)
        ring = [
            _th_pt(lt + n_lt * ht, yc + n_y * ht, -hw),
            _th_pt(lt + n_lt * ht, yc + n_y * ht, +hw),
            _th_pt(lt - n_lt * ht, yc - n_y * ht, +hw),
            _th_pt(lt - n_lt * ht, yc - n_y * ht, -hw),
        ]
        throw_rings.append(ring)

    _bm_add_loft_rings(
        bm,
        throw_rings,
        band_mats=[oatmeal_idx] * (len(throw_rings) - 1),
        cap_start_mat=oatmeal_idx,
        cap_end_mat=oatmeal_idx,
        smooth=True,
    )


# ---------------------------------------------------------------------------
# Component 4: Arch-Top Walnut-Framed Leaning Full-Length Mirror
#   - Walnut arch frame + solid backing -> `CD_18_Loft_Wardrobe` (84 tris)
#   - Mirror reflective panel           -> `CD_18_Mirror_Glass`  (40 tris, ONLY Mat_Mirror_Reflective)
# ---------------------------------------------------------------------------


def _arch_outline_2d(
    half_w: float,
    v_bot: float,
    v_spring: float,
    n_arch_segs: int = 8,
) -> list[tuple[float, float]]:
    """Return CCW 2D (u, v) perimeter points for a semicircular arch-top rectangle."""
    pts: list[tuple[float, float]] = [
        (-half_w, v_bot),
        (+half_w, v_bot),
    ]
    for i in range(n_arch_segs + 1):
        ang = (math.pi * i) / n_arch_segs  # 0 (+half_w, v_spring) -> pi (-half_w, v_spring)
        pts.append((math.cos(ang) * half_w, v_spring + math.sin(ang) * half_w))
    return pts


def _build_arch_leaning_mirror(
    bm_frame: bmesh.types.BMesh,
    bm_glass: bmesh.types.BMesh,
    loft_y: float,
    north_wall_z: float,
    *,
    walnut_idx: int,
) -> None:
    """Build arch-top oiled-walnut leaning full-length mirror grounded strictly at `loft_y`,
    leaning 5.6 deg back against `Wall_North_Exterior` with >=16mm wall clearance, and
    emitting its reflective pane strictly into `bm_glass` (`CD_18_Mirror_Glass`).
    """
    mx = -0.150                 # aligned near staircase landing arrival centerline X=-0.12
    half_w = 0.198              # total width 0.396m -> X in [-0.348, 0.048]
    frame_w = 0.026             # crisp architectural walnut border width
    d_frame = 0.030             # frame depth normal to mirror plane
    v_spring = 1.430            # straight stile height to arch springline
    v_apex = v_spring + half_w  # 1.628m total length along mirror plane

    tilt = math.radians(5.6)
    sin_t = math.sin(tilt)
    cos_t = math.cos(tilt)
    tan_t = math.tan(tilt)

    # Position bottom rear heel so top rear arch apex sits cleanly 16mm off Wall_North_Exterior
    z_top_clearance = 0.016
    z_back_bot = (north_wall_z + z_top_clearance) + v_apex * sin_t  # ~ -2.785m

    def _mirror_world(u: float, v: float, n: float, *, floor_miter: bool = False) -> Vector:
        """Map mirror local (u across X, v up plane, n normal depth) to Blender Vector.

        When `floor_miter=True`, the bottom edge is projected onto exact `Y = loft_y`
        so front & rear bottom edges rest 100% flush on the loft floor without dipping below.
        """
        v_eff = (-n * tan_t) if floor_miter else v
        wx = mx + u
        wy = loft_y + v_eff * cos_t + n * sin_t
        wz = z_back_bot - v_eff * sin_t + n * cos_t
        return t2b((wx, wy, wz))

    n_arch_segs = 8
    outer_uv = _arch_outline_2d(half_w, 0.0, v_spring, n_arch_segs=n_arch_segs)
    inner_uv = _arch_outline_2d(half_w - frame_w, frame_w, v_spring, n_arch_segs=n_arch_segs)
    n_pts = len(outer_uv)  # 11 vertices

    # --- 1. Watertight Walnut Arch Frame + Recessed Solid Backing (84 tris in bm_frame) ---
    # Four matched loops: rear outer (n=0), front outer (n=d_frame), front inner (n=d_frame), recessed inner (n=0.014)
    n_seat = 0.014
    v_back_out = [
        bm_frame.verts.new(_mirror_world(u, v, 0.0, floor_miter=(idx < 2)))
        for idx, (u, v) in enumerate(outer_uv)
    ]
    v_front_out = [
        bm_frame.verts.new(_mirror_world(u, v, d_frame, floor_miter=(idx < 2)))
        for idx, (u, v) in enumerate(outer_uv)
    ]
    v_front_in = [
        bm_frame.verts.new(_mirror_world(u, v, d_frame, floor_miter=False))
        for u, v in inner_uv
    ]
    v_seat_in = [
        bm_frame.verts.new(_mirror_world(u, v, n_seat, floor_miter=False))
        for u, v in inner_uv
    ]

    for i in range(n_pts):
        j = (i + 1) % n_pts
        is_arch = i >= 2 and j >= 2
        # Outer perimeter wall
        f_out = bm_frame.faces.new((v_back_out[i], v_back_out[j], v_front_out[j], v_front_out[i]))
        f_out.material_index = walnut_idx
        f_out.smooth = is_arch
        # Front walnut bezel face
        f_rim = bm_frame.faces.new((v_front_out[i], v_front_out[j], v_front_in[j], v_front_in[i]))
        f_rim.material_index = walnut_idx
        f_rim.smooth = False
        # Inner stepped frame reveal leading down to recessed mirror pocket
        f_rev = bm_frame.faces.new((v_front_in[i], v_front_in[j], v_seat_in[j], v_seat_in[i]))
        f_rev.material_index = walnut_idx
        f_rev.smooth = is_arch

    # Close recessed front backing seat & solid rear back face cleanly (9 + 9 = 18 tris)
    _triangulate_convex_loop(bm_frame, v_seat_in, reverse=False, mat_idx=walnut_idx, smooth=False)
    _triangulate_convex_loop(bm_frame, v_back_out, reverse=True, mat_idx=walnut_idx, smooth=False)

    # --- 2. Dedicated Reflective Mirror Glass Pane (`CD_18_Mirror_Glass`, 40 tris in bm_glass) ---
    # Inset 0.6mm from inner frame walls and 2mm proud of walnut seat -> zero Z-fighting!
    glass_uv = _arch_outline_2d(
        half_w - frame_w - 0.0006,
        frame_w + 0.0006,
        v_spring,
        n_arch_segs=n_arch_segs,
    )
    n_g_back = 0.016
    n_g_front = 0.022  # 6mm solid mirror slab recessed 8mm cleanly inside walnut front bezel
    vg_back = [bm_glass.verts.new(_mirror_world(u, v, n_g_back)) for u, v in glass_uv]
    vg_front = [bm_glass.verts.new(_mirror_world(u, v, n_g_front)) for u, v in glass_uv]

    for i in range(n_pts):
        j = (i + 1) % n_pts
        f_edge = bm_glass.faces.new((vg_back[i], vg_back[j], vg_front[j], vg_front[i]))
        f_edge.material_index = 0
        f_edge.smooth = False

    _triangulate_convex_loop(bm_glass, vg_front, reverse=False, mat_idx=0, smooth=False)
    _triangulate_convex_loop(bm_glass, vg_back, reverse=True, mat_idx=0, smooth=False)


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    materials: dict | None = None,
) -> dict:
    """Build the Loft Bedroom Nordic Dressing & Wardrobe micro-corner under `Cabin_Static`.

    Returns:
        {
            "module": "cd_18_loft_wardrobe",
            "objects": ["CD_18_Loft_Wardrobe", "CD_18_Mirror_Glass"],
            "triangles": total_tris,
            "materials": [...],
        }
    """
    parent = groups.get("Cabin_Static") if isinstance(groups, dict) else None
    if parent is None:
        parent = bpy.data.objects.get("Cabin_Static")
    if parent is None:
        parent = bpy.data.objects.new("Cabin_Static", None)
        bpy.context.scene.collection.objects.link(parent)
        if isinstance(groups, dict):
            groups["Cabin_Static"] = parent

    anchors = _resolve_loft_anchors(layout)
    loft_y = anchors["loft_y"]
    north_wall_z = anchors["north_wall_z"]

    # Resolve canonical lightweight standard materials (reused from full scene when available)
    mat_walnut = _resolve_material("Mat_Int_Walnut_Oiled", materials)
    mat_brass = _resolve_material("Mat_Int_Brass_Brushed", materials)
    mat_ivory = _resolve_material("Mat_Int_Linen_Ivory", materials)
    mat_sage = _resolve_material("Mat_Int_Linen_Sage", materials)
    mat_charcoal = _resolve_material("Mat_Int_Boucle_Charcoal", materials)
    mat_oak = _resolve_material("Mat_Int_Oak_Oiled", materials)
    mat_camel = _resolve_material("Mat_Int_Throw_Camel", materials)
    mat_oatmeal = _resolve_material("Mat_Int_Linen_Oatmeal", materials)
    mat_mirror = _resolve_material("Mat_Mirror_Reflective", materials)

    opaque_mats = [
        mat_walnut,    # 0
        mat_brass,     # 1
        mat_ivory,     # 2
        mat_sage,      # 3
        mat_charcoal,  # 4
        mat_oak,       # 5
        mat_camel,     # 6
        mat_oatmeal,   # 7
    ]

    bm_opaque = bmesh.new()
    bm_mirror = bmesh.new()

    rack_info = _build_garment_rack(bm_opaque, loft_y, walnut_idx=0, brass_idx=1)
    _build_hanging_garments(
        bm_opaque,
        rack_info,
        brass_idx=1,
        ivory_idx=2,
        sage_idx=3,
        charcoal_idx=4,
    )
    _build_woven_basket_and_throw(
        bm_opaque,
        loft_y,
        oak_idx=5,
        camel_idx=6,
        oatmeal_idx=7,
    )
    _build_arch_leaning_mirror(
        bm_opaque,
        bm_mirror,
        loft_y,
        north_wall_z,
        walnut_idx=0,
    )

    wardrobe_obj, wardrobe_tris = _finalize_bmesh_object(
        bm_opaque,
        "CD_18_Loft_Wardrobe",
        opaque_mats,
        parent,
        uv_scale=1.25,
    )
    mirror_obj, mirror_tris = _finalize_bmesh_object(
        bm_mirror,
        "CD_18_Mirror_Glass",
        [mat_mirror],
        parent,
        uv_scale=1.0,
    )

    total_tris = wardrobe_tris + mirror_tris
    used_materials = [m.name for m in opaque_mats] + [mat_mirror.name]

    return {
        "module": MODULE_NAME,
        "objects": [wardrobe_obj.name, mirror_obj.name],
        "triangles": total_tris,
        "materials": used_materials,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Verification Suite
# ---------------------------------------------------------------------------


def _world_bbox_three(obj: bpy.types.Object) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    mw = obj.matrix_world
    pts = [b2t(mw @ v.co) for v in obj.data.vertices]
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    zs = [p[2] for p in pts]
    return ((min(xs), min(ys), min(zs)), (max(xs), max(ys), max(zs)))


def _box_overlap_3d(
    amin: Sequence[float],
    amax: Sequence[float],
    bmin: Sequence[float],
    bmax: Sequence[float],
    eps: float = 0.002,
) -> bool:
    return (
        amin[0] < bmax[0] - eps
        and amax[0] > bmin[0] + eps
        and amin[1] < bmax[1] - eps
        and amax[1] > bmin[1] + eps
        and amin[2] < bmax[2] - eps
        and amax[2] > bmin[2] + eps
    )


def _verify_closed_shell_normals(mesh: bpy.types.Mesh, label: str) -> None:
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.faces.ensure_lookup_table()
    # Every edge must be manifold (2 linked faces) for watertight shells
    non_manifold = [e for e in bm.edges if len(e.link_faces) != 2]
    assert not non_manifold, f"{label}: found {len(non_manifold)} non-manifold edge(s)"
    visited: set[int] = set()
    for seed in bm.faces:
        if seed.index in visited:
            continue
        comp: list[bmesh.types.BMFace] = []
        stack = [seed]
        visited.add(seed.index)
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for edge in cur.edges:
                for nb in edge.link_faces:
                    if nb.index not in visited:
                        visited.add(nb.index)
                        stack.append(nb)
        vol6 = 0.0
        for f in comp:
            vs = f.verts
            v0 = vs[0].co
            for k in range(1, len(vs) - 1):
                vol6 += v0.dot(vs[k].co.cross(vs[k + 1].co))
        assert vol6 > 0.0, f"{label}: inverted connected shell detected (signed vol6={vol6:.6e})"
    bm.free()


def _run_standalone_verification() -> None:
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with layout_path.open("r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    cabin_static = bpy.data.objects.new("Cabin_Static", None)
    bpy.context.scene.collection.objects.link(cabin_static)
    groups = {"Cabin_Static": cabin_static}

    result = build_detail(layout, groups, materials=None)
    total_tris = int(result["triangles"])

    assert result["module"] == MODULE_NAME, f"Unexpected module: {result['module']}"
    assert result["objects"] == ["CD_18_Loft_Wardrobe", "CD_18_Mirror_Glass"], (
        f"Unexpected objects list: {result['objects']}"
    )
    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Triangle count {total_tris} outside hard budget [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}]"
    )

    anchors = _resolve_loft_anchors(layout)
    loft_y = anchors["loft_y"]
    north_wall_z = anchors["north_wall_z"]
    soffit_at_north = anchors["soffit_at_north"]

    all_min = [float("inf")] * 3
    all_max = [float("-inf")] * 3

    for obj_name in result["objects"]:
        obj = bpy.data.objects.get(obj_name)
        assert obj is not None and obj.type == "MESH", f"Missing mesh object {obj_name}"
        assert obj.name.startswith("CD_18_"), f"Object name must start with CD_18_: {obj.name}"
        assert obj.parent == cabin_static, f"{obj.name} must be parented to Cabin_Static"

        mesh = obj.data
        uv_layer = mesh.uv_layers.get("UVMap")
        assert uv_layer is not None, f"{obj.name} missing required 'UVMap'"
        assert len(uv_layer.data) == len(mesh.loops), f"{obj.name} incomplete UVMap loop data"
        for item in uv_layer.data:
            assert math.isfinite(item.uv[0]) and math.isfinite(item.uv[1]), f"{obj.name} non-finite UV"
        for v in mesh.vertices:
            for c in v.co:
                assert math.isfinite(c), f"{obj.name} non-finite vertex coordinate"
        assert len(mesh.polygons) > 0, f"{obj.name} has no polygons"
        for p in mesh.polygons:
            assert p.normal.length > 1e-5, f"{obj.name} degenerate face normal"

        _verify_closed_shell_normals(mesh, obj.name)

        # Verify every assigned material slot actually has polygons (catches to_mesh slot clamping!)
        used_slot_idxs = {p.material_index for p in mesh.polygons}
        expected_slot_idxs = set(range(len(mesh.materials)))
        assert used_slot_idxs == expected_slot_idxs, (
            f"{obj.name}: unused/clamped material slots! used={sorted(used_slot_idxs)} "
            f"expected={sorted(expected_slot_idxs)}"
        )

        # Standalone fallback Principled BSDF strict compliance
        for mat in mesh.materials:
            assert mat is not None and mat.node_tree is not None, f"{obj.name} invalid material"
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            assert bsdf is not None, f"{mat.name} missing Principled BSDF"
            assert abs(bsdf.inputs["Coat Weight"].default_value) < 1e-6, f"{mat.name} Coat Weight != 0"
            assert abs(bsdf.inputs["Sheen Weight"].default_value) < 1e-6, f"{mat.name} Sheen Weight != 0"
            assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-6, (
                f"{mat.name} Specular IOR Level != 0.5"
            )

        bmin, bmax = _world_bbox_three(obj)
        tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
        print(
            f"[CD_18] {obj.name}: tris={tris} | "
            f"Three.js BBox X[{bmin[0]:.4f}, {bmax[0]:.4f}] "
            f"Y[{bmin[1]:.4f}, {bmax[1]:.4f}] Z[{bmin[2]:.4f}, {bmax[2]:.4f}]"
        )
        for k in range(3):
            all_min[k] = min(all_min[k], bmin[k])
            all_max[k] = max(all_max[k], bmax[k])

    # Dedicated reflective mirror pane checks (UV2 baker exclusion contract)
    mirror_obj = bpy.data.objects["CD_18_Mirror_Glass"]
    assert len(mirror_obj.data.materials) == 1, "CD_18_Mirror_Glass must have exactly 1 material slot"
    assert mirror_obj.data.materials[0].name == "Mat_Mirror_Reflective", (
        f"CD_18_Mirror_Glass must use Mat_Mirror_Reflective, got {mirror_obj.data.materials[0].name}"
    )
    wardrobe_obj = bpy.data.objects["CD_18_Loft_Wardrobe"]
    assert all(m.name != "Mat_Mirror_Reflective" for m in wardrobe_obj.data.materials), (
        "CD_18_Loft_Wardrobe must not mix Mat_Mirror_Reflective into opaque lightmapped mesh"
    )

    # Exact floor grounding & ceiling clearance
    w_min, w_max = _world_bbox_three(wardrobe_obj)
    assert abs(w_min[1] - loft_y) < 0.001, f"Wardrobe not grounded flush at Y={loft_y}: got {w_min[1]:.4f}"
    assert all_max[1] <= soffit_at_north - 0.50, (
        f"Wardrobe top Y={all_max[1]:.4f} too close to North roof soffit {soffit_at_north:.4f}"
    )

    # Strictly clear of Wall_North_Exterior (Z <= -2.96)
    assert all_min[2] >= north_wall_z + 0.012, (
        f"North wall clip: min_z={all_min[2]:.4f} vs wall Z={north_wall_z:.4f}"
    )

    # Strictly clear of stairwell cutout, terrace portal, terrace walk corridor, loft furniture & blinds
    forbidden_boxes = [
        ("Stairwell_Cutout", [-0.72, 3.04, -1.66], [0.48, 5.90, 0.40]),
        ("Portal_Loft_RoofTerrace", [-1.40, 3.28, -2.90], [-1.16, 5.53, -1.66]),
        ("Portal_Loft_Terrace_Corridor", [-1.90, 3.35, -2.75], [-0.40, 5.10, -1.75]),
        ("Prop_Loft_Blinds", [0.64, 4.50, 0.06], [4.16, 5.90, 0.24]),
    ]
    for fp in layout["architecture"]["furnitureFootprints"]:
        if fp.get("areaId") == "loft":
            forbidden_boxes.append((fp["id"], fp["min"], fp["max"]))
    for w in layout["architecture"]["walls"]:
        wbox = w["box"]
        forbidden_boxes.append((w["id"], wbox["min"], wbox["max"]))

    for obj_name in result["objects"]:
        omin, omax = _world_bbox_three(bpy.data.objects[obj_name])
        for fname, fmin, fmax in forbidden_boxes:
            assert not _box_overlap_3d(omin, omax, fmin, fmax, eps=0.005), (
                f"Collision: {obj_name} ({omin}..{omax}) overlaps {fname} ({fmin}..{fmax})"
            )

    # Verify comfortable stair landing walkway clearance (>= 0.85m from Z=-1.66)
    stair_clearance = -1.66 - all_max[2]
    assert stair_clearance >= 0.85, f"Insufficient stair landing clearance: {stair_clearance:.3f}m"

    print(
        f"[CD_18] PASS | total_tris={total_tris} | materials={result['materials']} | "
        f"stair_clearance={stair_clearance:.3f}m | "
        f"Combined Three.js BBox X[{all_min[0]:.4f}, {all_max[0]:.4f}] "
        f"Y[{all_min[1]:.4f}, {all_max[1]:.4f}] Z[{all_min[2]:.4f}, {all_max[2]:.4f}]"
    )


if __name__ == "__main__":
    _run_standalone_verification()
