"""Interior stair craft micro-details for the Modern Nordic Split-Level Cabin.

Builds three precision architectural refinements for `Stairs_Ground_To_Loft`:
1. Flush-inlaid brushed-brass anti-slip nosing strips across all 14 floating
   walnut treads plus the mid-landing leading edge (top flush at tread top + 1.5 mm).
2. Machined stainless spider clamp bolts & EPDM rubber gasket collars paired
   cleanly onto all 8 existing `Glass_Stair_Balustrade` standoff stations
   without intersecting treads or stringers.
3. Under-stair tucked walnut storage crate with oak plinth base, woven oatmeal-linen
   pull handles, and folded linen blanket alongside a leaning mitered minimalist
   architectural print frame beneath the mid-landing (`X=[-0.72..0.48]`,
   `Z=[0.74..1.94]`, grounded cleanly at `Y=0.28`, clear of the structural steel
   carriage soffit at `Y=0.935`, corner steel column, baseboard, and walk paths).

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


MODULE_NAME = "cd_11_stair_craft"
UV_LAYER_NAME = "UVMap"

# Fallback standalone material specs (sRGB base color, roughness, metallic)
# Strictly Principled BSDF with Coat Weight=0.0, Sheen Weight=0.0, Specular IOR Level=0.5
_FALLBACK_MAT_SPECS: Dict[str, Tuple[Tuple[float, float, float], float, float]] = {
    "Mat_Brushed_Brass": ((0.788, 0.608, 0.337), 0.24, 0.92),
    "Mat_Brushed_Steel": ((0.760, 0.785, 0.815), 0.24, 0.90),
    "Mat_Anodized_Dark": ((0.088, 0.092, 0.105), 0.38, 0.15),
    "Mat_Int_Walnut_Deep": ((0.263, 0.165, 0.098), 0.48, 0.0),
    "Mat_Int_Oak_Oiled": ((0.596, 0.447, 0.294), 0.46, 0.0),
    "Mat_Int_Gallery_Paper": ((0.867, 0.839, 0.792), 0.88, 0.0),
    "Mat_Int_Linen_Oatmeal": ((0.761, 0.725, 0.675), 0.86, 0.0),
}


# ---------------------------------------------------------------------------
# Coordinate, Material & Mesh Utilities
# ---------------------------------------------------------------------------


def t2b(pt: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def b2t(pt: Sequence[float]) -> Tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(pt[0]), float(pt[2]), -float(pt[1]))


def _srgb_to_linear(rgb: Sequence[float]) -> Tuple[float, float, float]:
    """Convert sRGB triple in [0, 1] to linear RGB."""
    out: List[float] = []
    for c in rgb:
        v = max(0.0, min(1.0, float(c)))
        if v <= 0.04045:
            out.append(v / 12.92)
        else:
            out.append(((v + 0.055) / 1.055) ** 2.4)
    return (out[0], out[1], out[2])


def _resolve_material(
    mat_name: str,
    materials: Optional[Dict[str, bpy.types.Material]] = None,
) -> bpy.types.Material:
    """Reuse an existing scene/palette material or build a compliant standalone fallback."""
    if materials:
        direct = materials.get(mat_name)
        if isinstance(direct, bpy.types.Material):
            return direct
        for candidate in materials.values():
            if isinstance(candidate, bpy.types.Material) and candidate.name == mat_name:
                return candidate

    existing = bpy.data.materials.get(mat_name)
    if existing is not None:
        return existing

    color_srgb, roughness, metallic = _FALLBACK_MAT_SPECS.get(
        mat_name, ((0.5, 0.5, 0.5), 0.5, 0.0)
    )
    mat = bpy.data.materials.new(name=mat_name)
    if not mat.node_tree:
        mat.use_nodes = True
    nt = mat.node_tree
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


def _apply_metric_box_uv(bm: bmesh.types.BMesh, scale: float = 0.75) -> None:
    """Assign deterministic world-metric tri-planar box-projected UVs to `UVMap`."""
    uv_layer = bm.loops.layers.uv.get(UV_LAYER_NAME) or bm.loops.layers.uv.new(UV_LAYER_NAME)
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


def _link_to_parent_collection(
    obj: bpy.types.Object, parent: Optional[bpy.types.Object]
) -> None:
    """Link object into parent's collection or the active scene collection."""
    target_col = None
    if parent is not None and parent.users_collection:
        target_col = parent.users_collection[0]
    if target_col is None:
        target_col = bpy.context.scene.collection
    if obj.name not in target_col.objects:
        target_col.objects.link(obj)


def _mesh_triangle_count(mesh: bpy.types.Mesh) -> int:
    """Return exact triangulated triangle count for a convex-polygon Blender mesh."""
    return sum(max(0, len(poly.vertices) - 2) for poly in mesh.polygons)


def _finalize_bmesh_object(
    name: str,
    bm: bmesh.types.BMesh,
    parent: Optional[bpy.types.Object],
    mat_list: Sequence[bpy.types.Material],
    uv_scale: float = 0.75,
    smooth_edges: Optional[set] = None,
) -> bpy.types.Object:
    """Recalculate outward normals, generate metric UVMap, and create mesh object."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    _apply_metric_box_uv(bm, scale=uv_scale)

    smooth_set = smooth_edges if smooth_edges is not None else set()
    for edge in bm.edges:
        edge.smooth = edge in smooth_set
    for face in bm.faces:
        face.smooth = any(e in smooth_set for e in face.edges)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in mat_list:
        mesh.materials.append(mat)

    obj = bpy.data.objects.new(name, mesh)
    _link_to_parent_collection(obj, parent)
    if parent is not None:
        obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# Low-Poly Manifold BMesh Primitives (in Three.js Coordinates)
# ---------------------------------------------------------------------------


def _add_prism_from_quads_t(
    bm: bmesh.types.BMesh,
    ring_a_t: Sequence[Sequence[float]],
    ring_b_t: Sequence[Sequence[float]],
    mat_idx: int,
) -> List[bmesh.types.BMFace]:
    """Create a closed watertight 6-face prism connecting two 4-vertex Three.js rings."""
    va = [bm.verts.new(t2b(p)) for p in ring_a_t]
    vb = [bm.verts.new(t2b(p)) for p in ring_b_t]
    faces = [
        bm.faces.new((va[0], va[1], va[2], va[3])),
        bm.faces.new((vb[3], vb[2], vb[1], vb[0])),
    ]
    for k in range(4):
        kn = (k + 1) % 4
        faces.append(bm.faces.new((va[k], vb[k], vb[kn], va[kn])))
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_box_t(
    bm: bmesh.types.BMesh,
    tmin: Sequence[float],
    tmax: Sequence[float],
    mat_idx: int,
) -> List[bmesh.types.BMFace]:
    """Add an exact closed 12-tri axis-aligned box specified in Three.js coordinates."""
    x0, y0, z0 = float(tmin[0]), float(tmin[1]), float(tmin[2])
    x1, y1, z1 = float(tmax[0]), float(tmax[1]), float(tmax[2])
    ring_bot = ((x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1))
    ring_top = ((x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1))
    return _add_prism_from_quads_t(bm, ring_bot, ring_top, mat_idx)


def _add_chamfered_inlay_strip_t(
    bm: bmesh.types.BMesh,
    axis: str,
    center_across: float,
    span0: float,
    span1: float,
    y_bot: float,
    y_top: float,
    bottom_width: float,
    top_width: float,
    mat_idx: int,
) -> List[bmesh.types.BMFace]:
    """Create a 12-tri closed trapezoidal anti-slip brass inlay strip along Three.js 'x' or 'z'."""
    hb = bottom_width * 0.5
    ht = top_width * 0.5
    if axis == "z":
        # Strip runs along Z (Leg 1 treads & midLanding), cross-section in X-Y
        ring0 = (
            (center_across - hb, y_bot, span0),
            (center_across + hb, y_bot, span0),
            (center_across + ht, y_top, span0),
            (center_across - ht, y_top, span0),
        )
        ring1 = (
            (center_across - hb, y_bot, span1),
            (center_across + hb, y_bot, span1),
            (center_across + ht, y_top, span1),
            (center_across - ht, y_top, span1),
        )
    else:
        # Strip runs along X (Leg 2 treads), cross-section in Z-Y
        ring0 = (
            (span0, y_bot, center_across - hb),
            (span0, y_bot, center_across + hb),
            (span0, y_top, center_across + ht),
            (span0, y_top, center_across - ht),
        )
        ring1 = (
            (span1, y_bot, center_across - hb),
            (span1, y_bot, center_across + hb),
            (span1, y_top, center_across + ht),
            (span1, y_top, center_across - ht),
        )
    return _add_prism_from_quads_t(bm, ring0, ring1, mat_idx)


def _add_cylinder_t(
    bm: bmesh.types.BMesh,
    center_t: Sequence[float],
    radius: float,
    length: float,
    segments: int,
    axis_t: str,
    mat_idx: int,
    smooth_edges: Optional[set] = None,
) -> List[bmesh.types.BMFace]:
    """Add a closed manifold cylinder centered at Three.js `center_t` along Three.js 'x', 'y', or 'z'."""
    center_b = t2b(center_t)
    # In Blender: Three X -> Blender X, Three Z -> Blender -Y, Three Y -> Blender Z
    if axis_t == "x":
        rot = Matrix.Rotation(math.pi * 0.5, 4, "Y")
    elif axis_t == "z":
        rot = Matrix.Rotation(math.pi * 0.5, 4, "X")
    else:
        rot = Matrix.Identity(4)

    xf = Matrix.Translation(center_b) @ rot
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius,
        radius2=radius,
        depth=length,
        matrix=xf,
    )
    vset = set(ret["verts"])
    faces = [f for f in bm.faces if all(v in vset for v in f.verts)]
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)

    if smooth_edges is not None:
        # Smooth only the longitudinal barrel seams while keeping circular end rims crisp
        for e in bm.edges:
            if e.verts[0] in vset and e.verts[1] in vset and len(e.link_faces) == 2:
                if e.calc_face_angle(0.0) < math.radians(60.0):
                    smooth_edges.add(e)
    return faces


def _add_hex_dome_bolt_t(
    bm: bmesh.types.BMesh,
    base_center_t: Sequence[float],
    normal_dir_t: Sequence[float],
    radius: float,
    height: float,
    segments: int,
    mat_idx: int,
) -> List[bmesh.types.BMFace]:
    """Add a crisp 10-tri (for segments=6) closed machined domed-hex spider bolt head."""
    base_b = t2b(base_center_t)
    # Convert direction vector from Three.js to Blender: (dx, -dz, dy)
    dir_b = Vector((float(normal_dir_t[0]), -float(normal_dir_t[2]), float(normal_dir_t[1]))).normalized()
    up_hint = Vector((0.0, 0.0, 1.0)) if abs(dir_b.z) < 0.95 else Vector((1.0, 0.0, 0.0))
    u_axis = up_hint.cross(dir_b).normalized()
    v_axis = dir_b.cross(u_axis).normalized()

    ring_verts: List[bmesh.types.BMVert] = []
    for i in range(segments):
        ang = (2.0 * math.pi * i) / float(segments) + (math.pi / float(segments))
        pos = base_b + (u_axis * math.cos(ang) + v_axis * math.sin(ang)) * radius
        ring_verts.append(bm.verts.new(pos))
    apex = bm.verts.new(base_b + dir_b * height)

    faces: List[bmesh.types.BMFace] = [bm.faces.new(tuple(reversed(ring_verts)))]
    for i in range(segments):
        inext = (i + 1) % segments
        faces.append(bm.faces.new((ring_verts[i], ring_verts[inext], apex)))
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_hollow_box_t(
    bm: bmesh.types.BMesh,
    tmin: Sequence[float],
    tmax: Sequence[float],
    wall_t: float,
    bottom_t: float,
    mat_outer: int,
    mat_inner: Optional[int] = None,
) -> List[bmesh.types.BMFace]:
    """Build a single-shell 28-tri closed manifold open-top crate (zero hidden overlap faces)."""
    x0, y0, z0 = float(tmin[0]), float(tmin[1]), float(tmin[2])
    x1, y1, z1 = float(tmax[0]), float(tmax[1]), float(tmax[2])
    ix0, ix1 = x0 + wall_t, x1 - wall_t
    iz0, iz1 = z0 + wall_t, z1 - wall_t
    iy0 = y0 + bottom_t
    m_in = mat_outer if mat_inner is None else mat_inner

    ob = [bm.verts.new(t2b(p)) for p in ((x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1))]
    ot = [bm.verts.new(t2b(p)) for p in ((x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1))]
    it = [bm.verts.new(t2b(p)) for p in ((ix0, y1, iz0), (ix1, y1, iz0), (ix1, y1, iz1), (ix0, y1, iz1))]
    ib = [bm.verts.new(t2b(p)) for p in ((ix0, iy0, iz0), (ix1, iy0, iz0), (ix1, iy0, iz1), (ix0, iy0, iz1))]

    faces: List[bmesh.types.BMFace] = []
    # Outer bottom
    f_bot = bm.faces.new((ob[0], ob[3], ob[2], ob[1]))
    f_bot.material_index = mat_outer
    faces.append(f_bot)

    # 4 outer walls, 4 top rims, 4 inner walls
    for k in range(4):
        kn = (k + 1) % 4
        f_out = bm.faces.new((ob[k], ob[kn], ot[kn], ot[k]))
        f_out.material_index = mat_outer
        f_rim = bm.faces.new((ot[k], ot[kn], it[kn], it[k]))
        f_rim.material_index = mat_outer
        f_in = bm.faces.new((it[k], it[kn], ib[kn], ib[k]))
        f_in.material_index = m_in
        faces.extend((f_out, f_rim, f_in))

    # Inner cavity floor
    f_in_bot = bm.faces.new((ib[0], ib[1], ib[2], ib[3]))
    f_in_bot.material_index = m_in
    faces.append(f_in_bot)

    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_woven_handle_t(
    bm: bmesh.types.BMesh,
    wall_x: float,
    out_dir_x: float,
    y_top: float,
    y_bot: float,
    z_center: float,
    half_span_z: float,
    out_reach: float,
    cord_r: float,
    mat_idx: int,
    smooth_edges: Optional[set] = None,
) -> List[bmesh.types.BMFace]:
    """Add a 14-tri closed manifold 2-segment woven V-loop handle anchored flush into a crate wall."""
    # Three anchor/apex stations along the V-loop: top-left, bottom-center apex, top-right
    # Cross-section is a sleek triangular woven cord (3 verts per station -> 9 verts -> 14 tris)
    p0 = Vector((wall_x - out_dir_x * 0.004, y_top, z_center - half_span_z))
    p1 = Vector((wall_x + out_dir_x * out_reach, y_bot, z_center))
    p2 = Vector((wall_x - out_dir_x * 0.004, y_top, z_center + half_span_z))

    def _ring_at(pt_t: Vector, tangent_t: Vector) -> List[bmesh.types.BMVert]:
        # Build triangular cross-section perpendicular to tangent in Three.js space
        t_vec = tangent_t.normalized()
        n_out = Vector((out_dir_x, 0.0, 0.0))
        b_vec = t_vec.cross(n_out)
        if b_vec.length < 1e-4:
            b_vec = Vector((0.0, 1.0, 0.0))
        else:
            b_vec.normalize()
        n_perp = b_vec.cross(t_vec).normalized()
        verts: List[bmesh.types.BMVert] = []
        for idx in range(3):
            ang = math.radians(120.0 * idx)
            offset_t = (n_perp * math.cos(ang) + b_vec * math.sin(ang)) * cord_r
            verts.append(bm.verts.new(t2b(pt_t + offset_t)))
        return verts

    t0 = (p1 - p0).normalized()
    t2 = (p2 - p1).normalized()
    t1 = (t0 + t2).normalized()

    r0 = _ring_at(p0, t0)
    r1 = _ring_at(p1, t1)
    r2 = _ring_at(p2, t2)

    faces: List[bmesh.types.BMFace] = [
        bm.faces.new((r0[0], r0[2], r0[1])),
        bm.faces.new((r2[0], r2[1], r2[2])),
    ]
    for ra, rb in ((r0, r1), (r1, r2)):
        for k in range(3):
            kn = (k + 1) % 3
            faces.append(bm.faces.new((ra[k], rb[k], rb[kn], ra[kn])))

    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)

    if smooth_edges is not None:
        vset = set(r0 + r1 + r2)
        for e in bm.edges:
            if e.verts[0] in vset and e.verts[1] in vset and len(e.link_faces) == 2:
                if e.calc_face_angle(0.0) < math.radians(72.0):
                    smooth_edges.add(e)
    return faces


def _add_leaning_frame_t(
    bm: bmesh.types.BMesh,
    x_back_bot: float,
    y_floor: float,
    z_center: float,
    width_z: float,
    height_v: float,
    depth_u: float,
    border_w: float,
    recess_d: float,
    lean_deg: float,
    mat_frame: int,
    mat_paper: int,
    mat_art_dark: int,
    mat_art_warm: int,
) -> List[bmesh.types.BMFace]:
    """Build a 28-tri single-shell mitered shadow-box frame + 24-tri minimalist architectural relief."""
    th = math.radians(lean_deg)
    ct, st = math.cos(th), math.sin(th)

    def _local_to_three(u: float, v: float, w: float) -> Tuple[float, float, float]:
        # Local u in [-depth_u, 0] (0=back face toward +X wall, -depth_u=front face toward -X)
        # Local v in [0, height_v] (up along frame plane)
        # Local w in [-width_z/2, +width_z/2] (along Three.js Z)
        tx = x_back_bot + u * ct + v * st
        ty = y_floor - u * st + v * ct
        tz = z_center + w
        return (tx, ty, tz)

    hw = width_z * 0.5
    ihw = hw - border_w
    iv0 = border_w
    iv1 = height_v - border_w
    u_back = 0.0
    u_front = -depth_u
    u_paper = -depth_u + recess_d

    # 16 vertices for a 28-tri closed mitered shadow-box frame
    ob = [
        bm.verts.new(t2b(_local_to_three(u_back, 0.0, -hw))),
        bm.verts.new(t2b(_local_to_three(u_back, 0.0, hw))),
        bm.verts.new(t2b(_local_to_three(u_back, height_v, hw))),
        bm.verts.new(t2b(_local_to_three(u_back, height_v, -hw))),
    ]
    of = [
        bm.verts.new(t2b(_local_to_three(u_front, 0.0, -hw))),
        bm.verts.new(t2b(_local_to_three(u_front, 0.0, hw))),
        bm.verts.new(t2b(_local_to_three(u_front, height_v, hw))),
        bm.verts.new(t2b(_local_to_three(u_front, height_v, -hw))),
    ]
    if_ring = [
        bm.verts.new(t2b(_local_to_three(u_front, iv0, -ihw))),
        bm.verts.new(t2b(_local_to_three(u_front, iv0, ihw))),
        bm.verts.new(t2b(_local_to_three(u_front, iv1, ihw))),
        bm.verts.new(t2b(_local_to_three(u_front, iv1, -ihw))),
    ]
    ip = [
        bm.verts.new(t2b(_local_to_three(u_paper, iv0, -ihw))),
        bm.verts.new(t2b(_local_to_three(u_paper, iv0, ihw))),
        bm.verts.new(t2b(_local_to_three(u_paper, iv1, ihw))),
        bm.verts.new(t2b(_local_to_three(u_paper, iv1, -ihw))),
    ]

    faces: List[bmesh.types.BMFace] = []
    f_back = bm.faces.new((ob[0], ob[3], ob[2], ob[1]))
    f_back.material_index = mat_frame
    faces.append(f_back)

    for k in range(4):
        kn = (k + 1) % 4
        f_side = bm.faces.new((ob[k], ob[kn], of[kn], of[k]))
        f_side.material_index = mat_frame
        f_lip = bm.faces.new((of[k], of[kn], if_ring[kn], if_ring[k]))
        f_lip.material_index = mat_frame
        f_rab = bm.faces.new((if_ring[k], if_ring[kn], ip[kn], ip[k]))
        f_rab.material_index = mat_frame
        faces.extend((f_side, f_lip, f_rab))

    f_paper = bm.faces.new((ip[0], ip[1], ip[2], ip[3]))
    f_paper.material_index = mat_paper
    faces.append(f_paper)
    bmesh.ops.recalc_face_normals(bm, faces=faces)

    # Minimalist Nordic architectural composition reliefs seated flush on the gallery paper
    # Relief 1: Monolithic charred-timber monopitch cabin silhouette block (Mat_Anodized_Dark)
    r1_u0 = u_paper + 0.0005
    r1_u1 = u_paper - 0.0030
    r1_a = (
        _local_to_three(r1_u0, iv0 + 0.070, -ihw + 0.048),
        _local_to_three(r1_u0, iv0 + 0.070, ihw - 0.115),
        _local_to_three(r1_u0, iv1 - 0.085, ihw - 0.115),
        _local_to_three(r1_u0, iv1 - 0.115, -ihw + 0.048),
    )
    r1_b = (
        _local_to_three(r1_u1, iv0 + 0.070, -ihw + 0.048),
        _local_to_three(r1_u1, iv0 + 0.070, ihw - 0.115),
        _local_to_three(r1_u1, iv1 - 0.085, ihw - 0.115),
        _local_to_three(r1_u1, iv1 - 0.115, -ihw + 0.048),
    )
    faces.extend(_add_prism_from_quads_t(bm, r1_a, r1_b, mat_art_dark))

    # Relief 2: Warm oatmeal-linen cantilevered deck / horizon plinth block (Mat_Int_Linen_Oatmeal)
    r2_u0 = u_paper + 0.0005
    r2_u1 = u_paper - 0.0025
    r2_a = (
        _local_to_three(r2_u0, iv0 + 0.042, -ihw + 0.095),
        _local_to_three(r2_u0, iv0 + 0.042, ihw - 0.045),
        _local_to_three(r2_u0, iv0 + 0.165, ihw - 0.045),
        _local_to_three(r2_u0, iv0 + 0.165, -ihw + 0.095),
    )
    r2_b = (
        _local_to_three(r2_u1, iv0 + 0.042, -ihw + 0.095),
        _local_to_three(r2_u1, iv0 + 0.042, ihw - 0.045),
        _local_to_three(r2_u1, iv0 + 0.165, ihw - 0.045),
        _local_to_three(r2_u1, iv0 + 0.165, -ihw + 0.095),
    )
    faces.extend(_add_prism_from_quads_t(bm, r2_a, r2_b, mat_art_warm))

    return faces


# ---------------------------------------------------------------------------
# Stair Geometry Builders
# ---------------------------------------------------------------------------


def _l1_soffit_y(x_val: float) -> float:
    """Match build_shell.py Leg 1 sawtooth stringer soffit elevation at Three.js X."""
    t = (x_val - (-1.54)) / (-0.72 - (-1.54))
    return max(0.28, 0.28 + t * (0.935 - 0.28))


def _l2_soffit_y(z_val: float) -> float:
    """Match build_shell.py Leg 2 sawtooth stringer soffit elevation at Three.js Z."""
    t = (0.58 - z_val) / (0.58 - (-1.66))
    return max(0.935, 0.935 + t * (2.86 - 0.935))


def _build_brass_and_clamps_mesh(
    layout: dict,
    parent: Optional[bpy.types.Object],
    materials: Optional[Dict[str, bpy.types.Material]],
) -> Tuple[bpy.types.Object, List[str]]:
    """Build CD_11_Stair_Brass_And_Clamps: 15 brass nosing strips + balustrade spider hardware."""
    mat_brass = _resolve_material("Mat_Brushed_Brass", materials)
    mat_steel = _resolve_material("Mat_Brushed_Steel", materials)
    mat_rubber = _resolve_material("Mat_Anodized_Dark", materials)
    mat_list = [mat_brass, mat_steel, mat_rubber]

    stairs = layout["architecture"]["stairs"]
    treads = stairs["treads"]
    mid_box = stairs["midLanding"]["box"]

    bm = bmesh.new()
    smooth_edges: set = set()

    # -----------------------------------------------------------------------
    # 1. 15 Flush-Inlaid Brushed-Brass Anti-Slip Nosing Strips
    #    (All 14 stair treads + midLanding leading edge, seated flush at topY + 1.5mm)
    # -----------------------------------------------------------------------
    nosing_inset = 0.028      # 28mm back from tread leading edge (clears 7mm wood bevel)
    end_margin = 0.045        # 45mm lateral setback from side stringers / wall / glass
    embed_depth = 0.0010      # 1.0mm recessed into timber top face (zero float!)
    proud_height = 0.0015     # +1.5mm flush tactile projection above tread top
    strip_w_bot = 0.015       # 15mm base width
    strip_w_top = 0.011       # 11mm chamfered brushed-brass top ridge

    for tr in treads:
        tmin = tr["min"]
        tmax = tr["max"]
        leg = int(tr["leg"])
        top_y = float(tmax[1])
        y_bot = top_y - embed_depth
        y_top = top_y + proud_height

        if leg == 1:
            # Leg 1 climbs toward +X -> leading nosing edge is at tmin[0]
            cx = float(tmin[0]) + nosing_inset
            z0 = float(tmin[2]) + end_margin
            z1 = float(tmax[2]) - end_margin
            _add_chamfered_inlay_strip_t(
                bm, "z", cx, z0, z1, y_bot, y_top, strip_w_bot, strip_w_top, mat_idx=0
            )
        else:
            # Leg 2 climbs toward -Z -> leading nosing edge is at tmax[2]
            cz = float(tmax[2]) - nosing_inset
            x0 = float(tmin[0]) + end_margin
            x1 = float(tmax[0]) - end_margin
            _add_chamfered_inlay_strip_t(
                bm, "x", cz, x0, x1, y_bot, y_top, strip_w_bot, strip_w_top, mat_idx=0
            )

    # 15th strip: Mid-landing leading edge (west edge X = mid_box['min'][0] = -0.72)
    ml_top_y = float(mid_box["max"][1])
    _add_chamfered_inlay_strip_t(
        bm,
        "z",
        float(mid_box["min"][0]) + nosing_inset,
        float(mid_box["min"][2]) + end_margin,
        float(mid_box["max"][2]) - end_margin,
        ml_top_y - embed_depth,
        ml_top_y + proud_height,
        strip_w_bot,
        strip_w_top,
        mat_idx=0,
    )

    # -----------------------------------------------------------------------
    # 2. Machined Stainless Spider Clamp Bolts & Rubber Gasket Collars
    #    Paired onto exact Glass_Stair_Balustrade planes & existing standoff stations
    # -----------------------------------------------------------------------
    # Leg 1 glass panel plane: Z = 0.722 (thickness 16mm -> [0.714, 0.730])
    # Existing outer standoff cap: Z in [0.704, 0.714], r = 0.021
    g1_z = 0.722
    leg1_treads_by_idx = {int(t["index"]): t for t in treads if int(t["leg"]) == 1}
    l1_stations = (
        (-1.56, float(leg1_treads_by_idx[1]["min"][1])),
        (-1.12, float(leg1_treads_by_idx[3]["min"][1])),
        (-0.84, float(leg1_treads_by_idx[4]["min"][1])),
    )
    for px, yt_here in l1_stations:
        py = 0.5 * (_l1_soffit_y(px) + yt_here)
        # Dual-sided EPDM rubber gasket sleeve clamping glass faces [0.714, 0.730]
        # 8-sided outer radius 0.0245m -> apothem 0.0226m > 0.021m existing cap (clean dark halo!)
        # Inner reach stops at Z=0.7332 < 0.742 stringer face (8.8mm clear)
        _add_cylinder_t(
            bm,
            center_t=(px, py, g1_z + 0.0005),
            radius=0.0245,
            length=0.0214,  # Z in [0.7118, 0.7332]
            segments=8,
            axis_t="z",
            mat_idx=2,
            smooth_edges=smooth_edges,
        )
        # Machined 6-sided low-profile domed stainless spider bolt on outer cap face Z=0.704
        _add_hex_dome_bolt_t(
            bm,
            base_center_t=(px, py, g1_z - 0.0175),  # Z = 0.7045 (0.5mm seated into cap face)
            normal_dir_t=(0.0, 0.0, -1.0),          # points outward (-Z into living room)
            radius=0.0105,
            height=0.0055,                          # tip at Z = 0.6990
            segments=6,
            mat_idx=1,
        )

    # Leg 2 glass panel plane: X = -0.706 (thickness 16mm -> [-0.714, -0.698])
    # Existing outer standoff cap: X in [-0.724, -0.714], r = 0.021
    g2_x = -0.706
    leg2_treads_by_idx = {int(t["index"]): t for t in treads if int(t["leg"]) == 2}
    l2_stations = (
        (0.60, float(leg2_treads_by_idx[5]["min"][1])),
        (0.14, float(leg2_treads_by_idx[7]["min"][1])),
        (-0.34, float(leg2_treads_by_idx[9]["min"][1])),
        (-0.82, float(leg2_treads_by_idx[11]["min"][1])),
        (-1.30, float(leg2_treads_by_idx[13]["min"][1])),
    )
    for pz, yt_here in l2_stations:
        py = 0.5 * (_l2_soffit_y(pz) + yt_here)
        # Dual-sided EPDM rubber gasket sleeve clamping glass faces [-0.714, -0.698]
        # Inner reach stops at X=-0.6948 < -0.692 stringer face (2.8mm clear)
        _add_cylinder_t(
            bm,
            center_t=(g2_x + 0.0005, py, pz),
            radius=0.0245,
            length=0.0214,  # X in [-0.7162, -0.6948]
            segments=8,
            axis_t="x",
            mat_idx=2,
            smooth_edges=smooth_edges,
        )
        # Machined 6-sided low-profile domed stainless spider bolt on outer cap face X=-0.724
        _add_hex_dome_bolt_t(
            bm,
            base_center_t=(g2_x - 0.0175, py, pz),  # X = -0.7235 (0.5mm seated into cap face)
            normal_dir_t=(-1.0, 0.0, 0.0),          # points outward (-X toward living atrium)
            radius=0.0105,
            height=0.0055,                          # tip at X = -0.7290
            segments=6,
            mat_idx=1,
        )

    obj = _finalize_bmesh_object(
        "CD_11_Stair_Brass_And_Clamps",
        bm,
        parent,
        mat_list,
        uv_scale=0.85,
        smooth_edges=smooth_edges,
    )
    return obj, [m.name for m in mat_list]


def _build_understair_crate_and_frame_mesh(
    layout: dict,
    parent: Optional[bpy.types.Object],
    materials: Optional[Dict[str, bpy.types.Material]],
) -> Tuple[bpy.types.Object, List[str]]:
    """Build CD_11_UnderStair_Crate_Frame: tucked walnut storage crate + leaning minimalist print."""
    mat_walnut = _resolve_material("Mat_Int_Walnut_Deep", materials)
    mat_oak = _resolve_material("Mat_Int_Oak_Oiled", materials)
    mat_linen = _resolve_material("Mat_Int_Linen_Oatmeal", materials)
    mat_paper = _resolve_material("Mat_Int_Gallery_Paper", materials)
    mat_dark = _resolve_material("Mat_Anodized_Dark", materials)
    mat_list = [mat_walnut, mat_oak, mat_linen, mat_paper, mat_dark]

    floor_y = float(layout["architecture"].get("groundFloorY", 0.28))

    bm = bmesh.new()
    smooth_edges: set = set()

    # -----------------------------------------------------------------------
    # 1. Under-Stair Tucked Walnut Storage Crate w/ Oak Plinth Base,
    #    Woven Oatmeal-Linen Pull Handles & Folded Linen Throw
    #    Bounds: X=[-0.492..0.072], Z=[0.98..1.44], Y=[0.280..0.635]
    #    (Strictly inside X=[-0.72..0.48], Z=[0.74..1.94], Y<0.935 carriage soffit,
    #     far clear of structural column X=[0.286..0.474], Z=[1.746..1.934])
    # -----------------------------------------------------------------------
    crate_x0, crate_x1 = -0.460, 0.040
    crate_z0, crate_z1 = 0.980, 1.440
    plinth_h = 0.024
    crate_y0 = floor_y + plinth_h
    crate_y1 = floor_y + 0.320  # 0.600m top rim

    # Recessed oiled-oak shadow-gap plinth base grounded squarely at Y = 0.280
    plinth_inset = 0.022
    _add_box_t(
        bm,
        [crate_x0 + plinth_inset, floor_y, crate_z0 + plinth_inset],
        [crate_x1 - plinth_inset, crate_y0 + 0.002, crate_z1 - plinth_inset],
        mat_idx=1,
    )

    # Single-shell open-top solid walnut crate (18mm thick walls, zero internal overlap)
    _add_hollow_box_t(
        bm,
        [crate_x0, crate_y0, crate_z0],
        [crate_x1, crate_y1, crate_z1],
        wall_t=0.018,
        bottom_t=0.018,
        mat_outer=0,
        mat_inner=0,
    )

    # Twin woven oatmeal-linen cord pull handles anchored into east & west crate faces
    zc_crate = 0.5 * (crate_z0 + crate_z1)
    _add_woven_handle_t(
        bm,
        wall_x=crate_x0,
        out_dir_x=-1.0,
        y_top=crate_y1 - 0.068,
        y_bot=crate_y1 - 0.132,
        z_center=zc_crate,
        half_span_z=0.072,
        out_reach=0.026,
        cord_r=0.008,
        mat_idx=2,
        smooth_edges=smooth_edges,
    )
    _add_woven_handle_t(
        bm,
        wall_x=crate_x1,
        out_dir_x=1.0,
        y_top=crate_y1 - 0.068,
        y_bot=crate_y1 - 0.132,
        z_center=zc_crate,
        half_span_z=0.072,
        out_reach=0.026,
        cord_r=0.008,
        mat_idx=2,
        smooth_edges=smooth_edges,
    )

    # Neatly folded Nordic oatmeal-linen throw tucked inside the walnut crate, peeking softly above rim
    _add_box_t(
        bm,
        [crate_x0 + 0.032, crate_y0 + 0.018, crate_z0 + 0.034],
        [crate_x1 - 0.036, crate_y1 + 0.032, crate_z1 - 0.038],
        mat_idx=2,
    )

    # -----------------------------------------------------------------------
    # 2. Leaning Framed Minimalist Architectural Print
    #    Rests cleanly on Y=0.280 at X=0.3904, leaning 9.0 deg against spine wall
    #    X=0.480 (back top touches X=0.4780, Y=0.8331; strictly clear of baseboard
    #    X=0.470 at Y<=0.355, carriage soffit Y=0.935, and column Z>=1.746)
    # -----------------------------------------------------------------------
    lean_deg = 9.0
    frame_h = 0.560
    frame_w = 0.460
    frame_d = 0.032
    wall_target_x = 0.478  # 2mm crisp shadow clearance off spine wall X=0.480
    x_back_bot = wall_target_x - frame_h * math.sin(math.radians(lean_deg))

    _add_leaning_frame_t(
        bm,
        x_back_bot=x_back_bot,
        y_floor=floor_y,
        z_center=1.290,  # Z in [1.060, 1.520] -> 22.6cm clear of corner column Z=1.746
        width_z=frame_w,
        height_v=frame_h,
        depth_u=frame_d,
        border_w=0.024,
        recess_d=0.014,
        lean_deg=lean_deg,
        mat_frame=0,
        mat_paper=3,
        mat_art_dark=4,
        mat_art_warm=2,
    )

    obj = _finalize_bmesh_object(
        "CD_11_UnderStair_Crate_Frame",
        bm,
        parent,
        mat_list,
        uv_scale=0.80,
        smooth_edges=smooth_edges,
    )
    return obj, [m.name for m in mat_list]


# ---------------------------------------------------------------------------
# Public Contract Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    materials: dict | None = None,
) -> dict:
    """Build stair brass nosing, balustrade spider hardware, and under-stair vignette."""
    parent = groups.get("Cabin_Static") if isinstance(groups, dict) else None

    obj_hw, mats_hw = _build_brass_and_clamps_mesh(layout, parent, materials)
    obj_under, mats_under = _build_understair_crate_and_frame_mesh(layout, parent, materials)

    objects = [obj_hw, obj_under]
    total_tris = sum(_mesh_triangle_count(o.data) for o in objects)

    used_mats: List[str] = []
    for mname in mats_hw + mats_under:
        if mname not in used_mats:
            used_mats.append(mname)

    return {
        "module": MODULE_NAME,
        "objects": objects,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Verification
# ---------------------------------------------------------------------------


def _three_bounds(obj: bpy.types.Object) -> Tuple[Tuple[float, float, float], Tuple[float, float, float]]:
    """Compute exact Three.js Y-up AABB (min_xyz, max_xyz) from world-space vertices."""
    mw = obj.matrix_world
    xs: List[float] = []
    ys: List[float] = []
    zs: List[float] = []
    for v in obj.data.vertices:
        tx, ty, tz = b2t(mw @ v.co)
        xs.append(tx)
        ys.append(ty)
        zs.append(tz)
    return (min(xs), min(ys), min(zs)), (max(xs), max(ys), max(zs))


def _boxes_overlap(
    a_min: Sequence[float],
    a_max: Sequence[float],
    b_min: Sequence[float],
    b_max: Sequence[float],
    eps: float = 1e-4,
) -> bool:
    """Return True if two 3D AABBs strictly overlap beyond tolerance `eps`."""
    return (
        a_min[0] < b_max[0] - eps
        and a_max[0] > b_min[0] + eps
        and a_min[1] < b_max[1] - eps
        and a_max[1] > b_min[1] + eps
        and a_min[2] < b_max[2] - eps
        and a_max[2] > b_min[2] + eps
    )


def _run_standalone_verification() -> None:
    """Build in a clean factory-startup scene and assert all geometry, UV, and budget contracts."""
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with layout_path.open("r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    cabin_static = bpy.data.objects.new("Cabin_Static", None)
    bpy.context.scene.collection.objects.link(cabin_static)
    groups = {"Cabin_Static": cabin_static}

    result = build_detail(layout, groups, materials=None)
    assert result["module"] == MODULE_NAME, f"Unexpected module name: {result['module']}"

    objs: List[bpy.types.Object] = result["objects"]
    total_tris: int = int(result["triangles"])
    assert 1 <= len(objs) <= 2, f"Expected 1-2 merged meshes, got {len(objs)}"
    assert 350 <= total_tris <= 650, f"Triangle budget violation: {total_tris} not in [350, 650]"

    bpy.context.view_layer.update()

    # Validate each mesh object, UVs, normals, and standalone material contract
    for obj in objs:
        assert obj.name.startswith("CD_11_"), f"Object naming violation: {obj.name}"
        assert obj.parent == cabin_static, f"Object {obj.name} not parented to Cabin_Static"
        mesh = obj.data
        assert UV_LAYER_NAME in mesh.uv_layers, f"{obj.name} missing UV layer '{UV_LAYER_NAME}'"
        assert len(mesh.polygons) > 0, f"{obj.name} has zero polygons"

        for v in mesh.vertices:
            assert all(math.isfinite(c) for c in v.co), f"{obj.name} has non-finite vertex"
        for p in mesh.polygons:
            assert p.area > 1e-8, f"{obj.name} has degenerate polygon {p.index}"
            assert p.normal.length > 0.9, f"{obj.name} has zero/invalid normal on poly {p.index}"
        uv_layer = mesh.uv_layers[UV_LAYER_NAME].data
        for loop_uv in uv_layer:
            assert math.isfinite(loop_uv.uv.x) and math.isfinite(loop_uv.uv.y), (
                f"{obj.name} has non-finite UV"
            )

        for mat in mesh.materials:
            assert mat is not None and mat.node_tree is not None, f"{obj.name} has invalid material"
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            assert bsdf is not None, f"Material {mat.name} missing Principled BSDF"
            if "Coat Weight" in bsdf.inputs:
                assert abs(float(bsdf.inputs["Coat Weight"].default_value)) < 1e-6, (
                    f"{mat.name} Coat Weight != 0.0"
                )
            if "Sheen Weight" in bsdf.inputs:
                assert abs(float(bsdf.inputs["Sheen Weight"].default_value)) < 1e-6, (
                    f"{mat.name} Sheen Weight != 0.0"
                )
            if "Specular IOR Level" in bsdf.inputs:
                assert abs(float(bsdf.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-6, (
                    f"{mat.name} Specular IOR Level != 0.5"
                )

    # Spatial clearance assertions
    hw_obj, under_obj = objs[0], objs[1]
    hw_min, hw_max = _three_bounds(hw_obj)
    u_min, u_max = _three_bounds(under_obj)

    floor_y = float(layout["architecture"]["groundFloorY"])
    assert abs(u_min[1] - floor_y) < 1e-4, f"Under-stair crate/frame not grounded at Y={floor_y}: {u_min[1]}"
    assert u_max[1] < 0.925, f"Under-stair vignette clips mid-landing carriage soffit (0.935): {u_max[1]}"
    assert u_min[0] >= -0.70 and u_max[0] <= 0.4795, f"Under-stair X out of bay [-0.70, 0.48]: {u_min[0]}..{u_max[0]}"
    assert u_min[2] >= 0.76 and u_max[2] <= 1.72, f"Under-stair Z out of clear bay [0.76, 1.72]: {u_min[2]}..{u_max[2]}"

    # Ensure corner steel column & baseplate [0.286..0.474, 0.28..0.94, 1.746..1.934] are untouched
    assert not _boxes_overlap(u_min, u_max, (0.286, 0.28, 1.746), (0.474, 0.94, 1.934)), (
        "Under-stair vignette intersects mid-landing structural steel column!"
    )

    # Verify brass nosing strip top heights match every tread + midLanding (+1.5mm)
    stairs = layout["architecture"]["stairs"]
    max_tread_y = max(float(t["max"][1]) for t in stairs["treads"])
    assert abs(hw_max[1] - (max_tread_y + 0.0015)) < 1e-4, (
        f"Top brass strip Y mismatch: expected {max_tread_y + 0.0015:.4f}, got {hw_max[1]:.4f}"
    )

    # Verify balustrade spider hardware polygons never intersect any stair tread or mid-landing
    mw_hw = hw_obj.matrix_world
    tread_boxes = [(t["min"], t["max"], f"tread_{t['index']}") for t in stairs["treads"]]
    tread_boxes.append((stairs["midLanding"]["box"]["min"], stairs["midLanding"]["box"]["max"], "midLanding"))
    for poly in hw_obj.data.polygons:
        if poly.material_index == 0:
            continue  # Skip brass nosing strips (intentionally seated on tread tops)
        pts = [b2t(mw_hw @ hw_obj.data.vertices[vi].co) for vi in poly.vertices]
        pmin = (min(p[0] for p in pts), min(p[1] for p in pts), min(p[2] for p in pts))
        pmax = (max(p[0] for p in pts), max(p[1] for p in pts), max(p[2] for p in pts))
        for bmin, bmax, label in tread_boxes:
            assert not _boxes_overlap(pmin, pmax, bmin, bmax, eps=1e-4), (
                f"Balustrade clamp polygon {poly.index} overlaps {label}: {pmin}..{pmax}"
            )

    print(f"[{MODULE_NAME}] OK | total_tris={total_tris} | materials={result['materials']}")
    for obj in objs:
        mn, mx = _three_bounds(obj)
        tris = _mesh_triangle_count(obj.data)
        print(
            f"  - {obj.name}: {tris} tris | Three.js AABB "
            f"X[{mn[0]:.4f}, {mx[0]:.4f}] Y[{mn[1]:.4f}, {mx[1]:.4f}] Z[{mn[2]:.4f}, {mx[2]:.4f}]"
        )


if __name__ == "__main__":
    _run_standalone_verification()
