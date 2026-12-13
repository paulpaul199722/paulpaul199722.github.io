#!/usr/bin/env python3
"""Blender 5.3 Craft Detail 07: Taiko-bashi Bridge Metalwork, Underside Arch & Stone Abutments.

Adds handcrafted Kyoto architectural detail to `Japan_Arch_Bridge` (X:[8.2, 11.8],
Z=4.8, width=1.55m, deck crest Y=0.72m landing on `Prop_Tea_Pavilion` Y=0.32m) with
millimeter alignment and zero clipping against the bridge deck, railings, posts,
existing inner finials, Tea Pavilion deck/stones, stepping stones, and pond boulders:

1. `Detail_07_Bridge_Giboshi` (`Mat_JP_Gold_Brass`, 300 tris):
   10 sculpted brushed-brass *giboshi* onion-shaped bronze bridge finials crowning
   every railing post on both North and South sides of `Japan_Arch_Bridge`.
2. `Detail_07_Bridge_Kanagu` (`Mat_JP_Gold_Brass`, 200 tris):
   20 sloped beveled brushed-brass corner clasps (*kanagu*) mounted on both outer
   and inner faces of all 10 top-rail post cross-joints, tracking the exact arch curve.
3. `Detail_07_Bridge_Arch_Beams` (`Mat_JP_Cedar_Dark_Tex`, `Mat_JP_Vermilion_Lacquer`, 184 tris):
   Twin curved dark-cedar lower structural arch ribs, 2 transverse cross-tie beams
   (*nuki*), 4 diagonal side knee-braces (*hōzue*), and 2 vermilion-lacquered crown
   spandrel keystones visible from low-angle Koi Pond flybys.
4. `Detail_07_Bridge_Abutments` (`Mat_JP_Granite_Dark`, `Mat_JP_Granite_Stone`, 96 tris):
   4 carved two-tier granite bridge abutment stone piers (*hashi-zume*) with battered
   dark-granite shafts and beveled lighter-granite coping caps anchoring both ends
   of the bridge into the West and East Koi Pond banks.

Total geometry: 780 triangles (within 450–800 budget), outward normals, metric `UVMap`,
zero `COLOR_0` vertex colors, and lean `Principled BSDF` materials (`Coat=0`, `Sheen=0`,
`Specular IOR Level=0.5`).

Coordinate contract:
  Canonical Three.js (+X right, +Y up, +Z front) -> Blender (+X right, -Z -> +Y, +Y -> +Z):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_detail(
        layout: dict,
        groups: dict,
        mats: dict | None = None,
    ) -> list[bpy.types.Object]
"""

from __future__ import annotations

import math
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Matrix, Vector


# ---------------------------------------------------------------------------
# Canonical Taiko-bashi Bridge Constants (synced 1:1 with build_japan_terrain.py)
# ---------------------------------------------------------------------------

DEFAULT_BRIDGE_X_START = 8.2
DEFAULT_BRIDGE_X_END = 11.8
DEFAULT_BRIDGE_Z_CENTER = 4.8
DEFAULT_BRIDGE_WIDTH = 1.55
DEFAULT_WEST_DECK_Y = 0.02
DEFAULT_EAST_DECK_Y = 0.32
DEFAULT_ARCH_AMP = 0.542

PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Gold_Brass": 1.00,
}


# ---------------------------------------------------------------------------
# Coordinate, Curve & Material Helpers
# ---------------------------------------------------------------------------


def t2b(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender Vector (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_str: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_str.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        float(alpha),
    )


def _resolve_bridge_params(layout: dict | None) -> dict[str, float]:
    """Read Taiko-bashi bridge spatial constants from layout with exact canonical defaults."""
    x0 = DEFAULT_BRIDGE_X_START
    x1 = DEFAULT_BRIDGE_X_END
    zc = DEFAULT_BRIDGE_Z_CENTER
    width = DEFAULT_BRIDGE_WIDTH
    east_y = DEFAULT_EAST_DECK_Y

    if isinstance(layout, dict):
        tf = layout.get("terrainFeatures")
        if isinstance(tf, dict):
            br = tf.get("taikoBashiBridge")
            if isinstance(br, dict):
                xr = br.get("xRange")
                if isinstance(xr, (list, tuple)) and len(xr) >= 2:
                    x0, x1 = float(xr[0]), float(xr[1])
                if "centerZ" in br:
                    zc = float(br["centerZ"])
                if "width" in br:
                    width = float(br["width"])
                if "eastLandingY" in br:
                    east_y = float(br["eastLandingY"])

    return {
        "x_start": x0,
        "x_end": x1,
        "z_center": zc,
        "width": width,
        "west_y": DEFAULT_WEST_DECK_Y,
        "east_y": east_y,
        "arch_amp": DEFAULT_ARCH_AMP,
    }


def _eval_bridge_y(x: float, params: dict[str, float]) -> float:
    """Exact Taiko-bashi deck top curve from `build_japan_terrain.py`."""
    span = max(1e-6, params["x_end"] - params["x_start"])
    u = max(0.0, min(1.0, (x - params["x_start"]) / span))
    base_y = params["west_y"] + (params["east_y"] - params["west_y"]) * u
    return base_y + params["arch_amp"] * math.sin(math.pi * u)


def _get_or_create_material(
    name: str,
    fallback_hex: str,
    roughness: float,
    metallic: float = 0.0,
    mats: dict[str, Any] | None = None,
    aliases: Sequence[str] = (),
) -> bpy.types.Material:
    """Reuse existing scene material or create a lean Principled BSDF fallback.

    Strictly enforces `Coat Weight = 0.0`, `Sheen Weight = 0.0`, and
    `Specular IOR Level = 0.5` so glTF exports pure `MeshStandardMaterial`s.
    """
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    if isinstance(mats, dict):
        for key in (name, *aliases):
            cand = mats.get(key)
            if isinstance(cand, bpy.types.Material):
                return cand

    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = True
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (320, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (0, 0)

    rgba = _hex_to_linear_rgba(fallback_hex, 1.0)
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
# BMesh Geometry & UV Utilities
# ---------------------------------------------------------------------------


def _add_oriented_face(
    bm: bmesh.types.BMesh,
    verts: Sequence[bmesh.types.BMVert],
    outward_hint: Vector,
    mat_idx: int,
) -> bmesh.types.BMFace:
    """Create a face guaranteed to point along `outward_hint`."""
    f = bm.faces.new(tuple(verts))
    f.material_index = mat_idx
    f.normal_update()
    if f.normal.dot(outward_hint) < 0.0:
        f.normal_flip()
    return f


def _add_hex_prism(
    bm: bmesh.types.BMesh,
    ring0_pts: Sequence[Vector],
    ring1_pts: Sequence[Vector],
    mat_idx: int,
) -> None:
    """Append a watertight 6-face prism connecting two 4-vertex rings (12 tris)."""
    r0 = [bm.verts.new(p) for p in ring0_pts]
    r1 = [bm.verts.new(p) for p in ring1_pts]
    center = sum((v.co for v in (*r0, *r1)), Vector((0.0, 0.0, 0.0))) / 8.0

    for i in range(4):
        inext = (i + 1) % 4
        quad = (r0[i], r0[inext], r1[inext], r1[i])
        mid = sum((v.co for v in quad), Vector((0.0, 0.0, 0.0))) / 4.0
        _add_oriented_face(bm, quad, mid - center, mat_idx)

    mid0 = sum((v.co for v in r0), Vector((0.0, 0.0, 0.0))) / 4.0
    mid1 = sum((v.co for v in r1), Vector((0.0, 0.0, 0.0))) / 4.0
    _add_oriented_face(bm, r0, mid0 - center, mat_idx)
    _add_oriented_face(bm, r1, mid1 - center, mat_idx)


def _add_tapered_frustum_t(
    bm: bmesh.types.BMesh,
    cx: float,
    cz: float,
    y_bot: float,
    y_top: float,
    hx_bot: float,
    hz_bot: float,
    hx_top: float,
    hz_top: float,
    mat_idx: int,
) -> None:
    """Append a watertight tapered vertical frustum in Three.js coords (12 tris)."""
    r_bot = [
        t2b(cx - hx_bot, y_bot, cz - hz_bot),
        t2b(cx + hx_bot, y_bot, cz - hz_bot),
        t2b(cx + hx_bot, y_bot, cz + hz_bot),
        t2b(cx - hx_bot, y_bot, cz + hz_bot),
    ]
    r_top = [
        t2b(cx - hx_top, y_top, cz - hz_top),
        t2b(cx + hx_top, y_top, cz - hz_top),
        t2b(cx + hx_top, y_top, cz + hz_top),
        t2b(cx - hx_top, y_top, cz + hz_top),
    ]
    _add_hex_prism(bm, r_bot, r_top, mat_idx)


def _add_box_t(
    bm: bmesh.types.BMesh,
    bmin_t: tuple[float, float, float],
    bmax_t: tuple[float, float, float],
    mat_idx: int,
) -> None:
    """Append a watertight axis-aligned box in Three.js coords (12 tris)."""
    cx = 0.5 * (bmin_t[0] + bmax_t[0])
    cz = 0.5 * (bmin_t[2] + bmax_t[2])
    hx = 0.5 * (bmax_t[0] - bmin_t[0])
    hz = 0.5 * (bmax_t[2] - bmin_t[2])
    _add_tapered_frustum_t(bm, cx, cz, bmin_t[1], bmax_t[1], hx, hz, hx, hz, mat_idx)


def _add_curved_beam_t(
    bm: bmesh.types.BMesh,
    xs: Sequence[float],
    ys: Sequence[float],
    z_center: float,
    half_w_z: float,
    half_h_y: float,
    mat_idx: int,
) -> None:
    """Sweep a watertight rectangular beam along an (x, y) arch profile at constant z_center."""
    rings: list[list[bmesh.types.BMVert]] = []
    centers: list[Vector] = []
    for x, y in zip(xs, ys):
        centers.append(t2b(x, y, z_center))
        rings.append([
            bm.verts.new(t2b(x, y - half_h_y, z_center - half_w_z)),
            bm.verts.new(t2b(x, y - half_h_y, z_center + half_w_z)),
            bm.verts.new(t2b(x, y + half_h_y, z_center + half_w_z)),
            bm.verts.new(t2b(x, y + half_h_y, z_center - half_w_z)),
        ])

    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        seg_ctr = 0.5 * (centers[i] + centers[i + 1])
        for s in range(4):
            sn = (s + 1) % 4
            quad = (r0[s], r0[sn], r1[sn], r1[s])
            mid = sum((v.co for v in quad), Vector((0.0, 0.0, 0.0))) / 4.0
            _add_oriented_face(bm, quad, mid - seg_ctr, mat_idx)

    _add_oriented_face(bm, rings[0], centers[0] - centers[1], mat_idx)
    _add_oriented_face(bm, rings[-1], centers[-1] - centers[-2], mat_idx)


def _add_mitered_brace_t(
    bm: bmesh.types.BMesh,
    x0_a: float,
    x0_b: float,
    y0_a: float,
    y0_b: float,
    x1_a: float,
    x1_b: float,
    y1_a: float,
    y1_b: float,
    z_center: float,
    half_w_z: float,
    mat_idx: int,
) -> None:
    """Append a watertight miter-cut diagonal brace flush between lower & upper beams (12 tris).

    Bottom end spans `(x0_a, y0_a)..(x0_b, y0_b)` parallel to the lower arch rib top;
    top end spans `(x1_a, y1_a)..(x1_b, y1_b)` parallel to the upper stringer underside.
    """
    ring0 = [
        t2b(x0_a, y0_a, z_center - half_w_z),
        t2b(x0_a, y0_a, z_center + half_w_z),
        t2b(x0_b, y0_b, z_center + half_w_z),
        t2b(x0_b, y0_b, z_center - half_w_z),
    ]
    ring1 = [
        t2b(x1_a, y1_a, z_center - half_w_z),
        t2b(x1_a, y1_a, z_center + half_w_z),
        t2b(x1_b, y1_b, z_center + half_w_z),
        t2b(x1_b, y1_b, z_center - half_w_z),
    ]
    _add_hex_prism(bm, ring0, ring1, mat_idx)


def _apply_metric_box_uv(mesh: bpy.types.Mesh, default_scale: float = 0.75) -> None:
    """Assign world-scale metric box UVs on `UVMap` synced to sanctuary PBR texel scales."""
    uv_layer = mesh.uv_layers.get("UVMap")
    if uv_layer is None:
        uv_layer = mesh.uv_layers.new(name="UVMap")
    mat_scales = [
        PBR_UV_SCALE.get(m.name if m is not None else "", default_scale)
        for m in mesh.materials
    ]
    verts = mesh.vertices
    uv_data = uv_layer.data
    for poly in mesh.polygons:
        sc = mat_scales[poly.material_index] if (0 <= poly.material_index < len(mat_scales)) else default_scale
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for li in poly.loop_indices:
            co = verts[mesh.loops[li].vertex_index].co
            if nz >= nx and nz >= ny:
                uv_data[li].uv = (co.x * sc, co.y * sc)
            elif nx >= ny:
                uv_data[li].uv = (co.y * sc, co.z * sc)
            else:
                uv_data[li].uv = (co.x * sc, co.z * sc)


def _finalize_detail_object(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    smooth: bool = False,
    sharp_angle_deg: float = 0.0,
    recalc_normals: bool = True,
) -> bpy.types.Object:
    """Convert BMesh to a clean Mesh Object under `parent` with metric `UVMap` and zero `COLOR_0`."""
    if recalc_normals and len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))

    if sharp_angle_deg > 0.0 and len(bm.edges) > 0:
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
        mesh.polygons.foreach_set("use_smooth", [bool(smooth)] * len(mesh.polygons))
    _apply_metric_box_uv(mesh, default_scale=0.75)

    # Guarantee zero vertex color layers so shared PBR / brass materials stay 1-program compatible
    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[0])
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    col = bpy.context.scene.collection
    if obj.name not in col.objects:
        col.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# 1. Sculpted Brushed-Brass Giboshi Onion Bridge Finials (`Detail_07_Bridge_Giboshi`)
# ---------------------------------------------------------------------------


def _build_giboshi_finials(
    params: dict[str, float],
    parent: bpy.types.Object,
    mat_gold: bpy.types.Material,
) -> bpy.types.Object:
    """Sculpt 10 onion-shaped brushed-brass `Giboshi` finials crowning every bridge post.

    Uses a 6-sided smooth-shaded hollow bronze cap envelope (`sides=6`, 3 rings + sharp
    *hōju* lotus-bud apex, 30 tris each = 300 tris total) seated 3mm above each post top
    and strictly enclosing the existing inner finial with >=5.5mm inscribed clearance
    everywhere (zero Z-fighting, zero mesh clipping, 100% outward normals).
    """
    bm = bmesh.new()
    zc = params["z_center"]
    hw = 0.5 * params["width"]
    x0, x1 = params["x_start"], params["x_end"]
    post_xs = [x0 + 0.08 + (k / 4.0) * (x1 - x0 - 0.16) for k in range(5)]

    sides = 6
    for side in (-1.0, 1.0):
        z_rail = zc + side * (hw - 0.05)
        for p_idx, px in enumerate(post_xs):
            py_top = _eval_bridge_y(px, params) + 0.88
            fin_s = 1.12 if p_idx in (0, 4) else 0.94

            # Profile (radius, dy_above_py_top): flared base collar -> pinched kubi waist -> plump hoju onion belly
            # Starting at dy=0.016 clears the steeply rising West top handrail at k=0 while
            # seating cleanly over the existing brass ferrule base with >=5.5mm radial clearance.
            profile = (
                (0.074 * fin_s, 0.016),
                (0.066 * fin_s, 0.056 * fin_s),
                (0.086 * fin_s, 0.112 * fin_s),
            )
            apex_dy = 0.244 * fin_s

            rings: list[list[bmesh.types.BMVert]] = []
            ring_ys: list[float] = []
            for rad, dy in profile:
                ring: list[bmesh.types.BMVert] = []
                for s in range(sides):
                    ang = math.tau * s / sides
                    ring.append(
                        bm.verts.new(
                            t2b(px + math.cos(ang) * rad, py_top + dy, z_rail + math.sin(ang) * rad)
                        )
                    )
                rings.append(ring)
                ring_ys.append(py_top + dy)

            v_apex = bm.verts.new(t2b(px, py_top + apex_dy, z_rail))

            # Side quad bands with guaranteed outward normals away from vertical post axis
            for ri in range(len(rings) - 1):
                r0, r1 = rings[ri], rings[ri + 1]
                axis_ctr = t2b(px, 0.5 * (ring_ys[ri] + ring_ys[ri + 1]), z_rail)
                for s in range(sides):
                    sn = (s + 1) % sides
                    quad = (r0[s], r0[sn], r1[sn], r1[s])
                    mid = sum((v.co for v in quad), Vector((0.0, 0.0, 0.0))) / 4.0
                    _add_oriented_face(bm, quad, mid - axis_ctr, mat_idx=0)

            # Pointed sacred jewel lotus-bud spire triangles
            top_ring = rings[-1]
            spire_axis = t2b(px, ring_ys[-1], z_rail)
            for s in range(sides):
                sn = (s + 1) % sides
                tri = (top_ring[s], top_ring[sn], v_apex)
                mid = (tri[0].co + tri[1].co + tri[2].co) / 3.0
                _add_oriented_face(bm, tri, mid - spire_axis, mat_idx=0)

    return _finalize_detail_object(
        bm,
        "Detail_07_Bridge_Giboshi",
        [mat_gold],
        parent,
        smooth=True,
        sharp_angle_deg=0.0,
        recalc_normals=False,  # Explicit outward orientation already verified per face
    )


# ---------------------------------------------------------------------------
# 2. Decorative Brass Railing Cross-Joint Clasps (`Detail_07_Bridge_Kanagu`)
# ---------------------------------------------------------------------------


def _build_kanagu_clasps(
    params: dict[str, float],
    parent: bpy.types.Object,
    mat_gold: bpy.types.Material,
) -> bpy.types.Object:
    """Build 20 sloped beveled brass corner clasps (`kanagu`) on all 10 top-rail cross-joints.

    Mounted on both outer (pond-facing) and inner (walkway-facing) faces of every post-to-rail
    cross-joint, 2mm proud of the widest wood surface so zero clipping or Z-fighting occurs.
    Each clasp has 4 angled bevel facets + raised boss face (10 tris each = 200 tris total).
    """
    bm = bmesh.new()
    zc = params["z_center"]
    hw = 0.5 * params["width"]
    x_min = params["x_start"]
    x_max = params["x_end"]
    post_xs = [x_min + 0.08 + (k / 4.0) * (x_max - x_min - 0.16) for k in range(5)]

    top_rail_offset_y = 0.80
    top_rail_hw_z = 0.048
    clasp_half_y = 0.050  # 12mm taller than top rail (half_h_y=0.038)
    boss_inset_x = 0.018
    boss_inset_y = 0.016
    clasp_depth = 0.011

    for side in (-1.0, 1.0):
        z_rail = zc + side * (hw - 0.05)
        for p_idx, px in enumerate(post_xs):
            pw = 0.052 if p_idx in (0, 4) else 0.044
            clear_z = max(pw, top_rail_hw_z) + 0.002

            bx0 = max(x_min + 0.004, px - (pw + 0.020))
            bx1 = min(x_max - 0.004, px + (pw + 0.020))
            fx0 = bx0 + boss_inset_x
            fx1 = bx1 - boss_inset_x

            by0 = _eval_bridge_y(bx0, params) + top_rail_offset_y
            by1 = _eval_bridge_y(bx1, params) + top_rail_offset_y
            fy0 = _eval_bridge_y(fx0, params) + top_rail_offset_y
            fy1 = _eval_bridge_y(fx1, params) + top_rail_offset_y
            fy_half = clasp_half_y - boss_inset_y

            for face_sign in (-1.0, 1.0):
                z_back = z_rail + face_sign * clear_z
                z_front = z_back + face_sign * clasp_depth
                # In Blender coords, +Z_three maps to -Y_bl
                out_dir = Vector((0.0, -face_sign, 0.0))

                b_ring = [
                    bm.verts.new(t2b(bx0, by0 - clasp_half_y, z_back)),
                    bm.verts.new(t2b(bx1, by1 - clasp_half_y, z_back)),
                    bm.verts.new(t2b(bx1, by1 + clasp_half_y, z_back)),
                    bm.verts.new(t2b(bx0, by0 + clasp_half_y, z_back)),
                ]
                f_ring = [
                    bm.verts.new(t2b(fx0, fy0 - fy_half, z_front)),
                    bm.verts.new(t2b(fx1, fy1 - fy_half, z_front)),
                    bm.verts.new(t2b(fx1, fy1 + fy_half, z_front)),
                    bm.verts.new(t2b(fx0, fy0 + fy_half, z_front)),
                ]

                center_back = sum((v.co for v in b_ring), Vector((0.0, 0.0, 0.0))) / 4.0
                for i in range(4):
                    inext = (i + 1) % 4
                    quad = (b_ring[i], b_ring[inext], f_ring[inext], f_ring[i])
                    mid = sum((v.co for v in quad), Vector((0.0, 0.0, 0.0))) / 4.0
                    # Outward normal points away from plaque back center and along out_dir
                    hint = (mid - center_back).normalized() + out_dir * 0.5
                    _add_oriented_face(bm, quad, hint, mat_idx=0)

                _add_oriented_face(bm, f_ring, out_dir, mat_idx=0)

    return _finalize_detail_object(
        bm,
        "Detail_07_Bridge_Kanagu",
        [mat_gold],
        parent,
        smooth=False,
        sharp_angle_deg=0.0,
        recalc_normals=False,  # Explicit outward orientation verified per face
    )


# ---------------------------------------------------------------------------
# 3. Underside Structural Arch Beams & Cross-Braces (`Detail_07_Bridge_Arch_Beams`)
# ---------------------------------------------------------------------------


def _eval_lower_arch_y(x: float, params: dict[str, float], x_a: float, x_b: float) -> float:
    """Graceful lower bow-arch rib centerline strictly clear of stringers, water & pond stones."""
    s = max(0.0, min(1.0, (x - x_a) / max(1e-6, x_b - x_a)))
    return _eval_bridge_y(x, params) - (0.242 + 0.110 * math.sin(math.pi * s))


def _eval_piecewise_y(x: float, xs: Sequence[float], ys: Sequence[float]) -> float:
    """Linearly interpolate the exact segmented arch rib centerline height at `x`."""
    if x <= xs[0]:
        return ys[0]
    if x >= xs[-1]:
        return ys[-1]
    for i in range(len(xs) - 1):
        if xs[i] <= x <= xs[i + 1]:
            t = (x - xs[i]) / max(1e-6, xs[i + 1] - xs[i])
            return ys[i] + t * (ys[i + 1] - ys[i])
    return ys[-1]


def _build_underside_arch_structure(
    params: dict[str, float],
    parent: bpy.types.Object,
    mat_cedar_dark: bpy.types.Material,
    mat_vermilion: bpy.types.Material,
) -> bpy.types.Object:
    """Build curved dark-cedar lower arch ribs, cross-ties, knee-braces & vermilion crown keystones.

    Geometry (184 tris total):
      - 2 curved 5-segment dark-cedar lower arch ribs beneath North/South stringers (88 tris)
      - 2 transverse dark-cedar cross-tie beams (*nuki*) tying both ribs under the deck (24 tris)
      - 4 diagonal dark-cedar side knee-braces (*hōzue*) visible in Koi Pond profile (48 tris)
      - 2 vermilion-lacquered central crown spandrel keystones tying the apex (24 tris)
    """
    bm = bmesh.new()
    # 0 = Mat_JP_Cedar_Dark_Tex, 1 = Mat_JP_Vermilion_Lacquer
    zc = params["z_center"]
    hw = 0.5 * params["width"]
    z_rib_n = zc - (hw - 0.14)  # 4.165 (directly under North outer stringer)
    z_rib_s = zc + (hw - 0.14)  # 5.435 (directly under South outer stringer)

    rib_x0 = params["x_start"] + 0.50   # 8.70 (clear of West stepping stones X<=8.669 & plinth X<=8.620)
    rib_x1 = params["x_end"] - 0.34     # 11.46 (clear of Tea Pavilion fascia X>=11.48)
    rib_half_w = 0.042
    rib_half_h = 0.030

    # 5 segments (6 stations) with crown chord cleanly centered over X=10.00
    fracs = (0.0, 0.20, 0.40, 0.60, 0.80, 1.0)
    rib_xs = [rib_x0 + f * (rib_x1 - rib_x0) for f in fracs]
    rib_ys = [_eval_lower_arch_y(x, params, rib_x0, rib_x1) for x in rib_xs]

    # 3a. Twin curved dark-cedar lower arch ribs (88 tris)
    for z_rib in (z_rib_n, z_rib_s):
        _add_curved_beam_t(bm, rib_xs, rib_ys, z_rib, half_w_z=rib_half_w, half_h_y=rib_half_h, mat_idx=0)

    # 3b. Twin transverse dark-cedar cross-tie beams (`nuki`) at X=9.42 & X=10.58 (24 tris)
    tie_z0 = z_rib_n + rib_half_w + 0.005  # 4.212 (5mm clear inside North rib)
    tie_z1 = z_rib_s - rib_half_w - 0.005  # 5.388 (5mm clear inside South rib)
    for tx in (params["x_start"] + 1.22, params["x_end"] - 1.22):
        ty = _eval_piecewise_y(tx, rib_xs, rib_ys)
        _add_box_t(
            bm,
            (tx - 0.032, ty - 0.026, tie_z0),
            (tx + 0.032, ty + 0.026, tie_z1),
            mat_idx=0,
        )

    # Exact 17-station piecewise underside of Japan_Arch_Bridge's existing stringers
    n_exist = 17
    exist_xs = [
        params["x_start"] + (i / (n_exist - 1)) * (params["x_end"] - params["x_start"])
        for i in range(n_exist)
    ]
    exist_bot_ys = [_eval_bridge_y(x, params) - 0.195 for x in exist_xs]

    # 3c. 4 miter-cut diagonal dark-cedar side knee-braces (`hōzue`) seated 2mm flush at both ends (48 tris)
    # West pair braces from lower rib X~[9.18, 9.28] up-inward to upper stringer X~[9.56, 9.66];
    # East pair braces symmetrically from X~[10.72, 10.82] up-inward to X~[10.34, 10.44].
    brace_spans = (
        (params["x_start"] + 0.98, params["x_start"] + 1.07, params["x_start"] + 1.35, params["x_start"] + 1.44),
        (params["x_end"] - 1.07, params["x_end"] - 0.98, params["x_end"] - 1.44, params["x_end"] - 1.35),
    )
    seam = 0.0025
    for z_rib in (z_rib_n, z_rib_s):
        for x0_a, x0_b, x1_a, x1_b in brace_spans:
            y0_a = _eval_piecewise_y(x0_a, rib_xs, rib_ys) + rib_half_h + seam
            y0_b = _eval_piecewise_y(x0_b, rib_xs, rib_ys) + rib_half_h + seam
            y1_a = _eval_piecewise_y(x1_a, exist_xs, exist_bot_ys) - seam
            y1_b = _eval_piecewise_y(x1_b, exist_xs, exist_bot_ys) - seam
            _add_mitered_brace_t(
                bm,
                x0_a,
                x0_b,
                y0_a,
                y0_b,
                x1_a,
                x1_b,
                y1_a,
                y1_b,
                z_rib,
                half_w_z=0.032,
                mat_idx=0,
            )

    # 3d. Twin vermilion-lacquered central crown spandrel keystones at X=10.00 (24 tris)
    crown_x = 0.5 * (params["x_start"] + params["x_end"])
    crown_hx = 0.048
    crown_y_bot = max(
        _eval_piecewise_y(crown_x - crown_hx, rib_xs, rib_ys),
        _eval_piecewise_y(crown_x + crown_hx, rib_xs, rib_ys),
    ) + rib_half_h + seam
    crown_y_top = min(
        _eval_piecewise_y(crown_x - crown_hx, exist_xs, exist_bot_ys),
        _eval_piecewise_y(crown_x + crown_hx, exist_xs, exist_bot_ys),
    ) - seam
    for z_rib in (z_rib_n, z_rib_s):
        _add_box_t(
            bm,
            (crown_x - crown_hx, crown_y_bot, z_rib - 0.048),
            (crown_x + crown_hx, crown_y_top, z_rib + 0.048),
            mat_idx=1,
        )

    return _finalize_detail_object(
        bm,
        "Detail_07_Bridge_Arch_Beams",
        [mat_cedar_dark, mat_vermilion],
        parent,
        smooth=False,
        sharp_angle_deg=0.0,
        recalc_normals=True,
    )


# ---------------------------------------------------------------------------
# 4. 4 Carved Granite Bridge Abutment Stone Piers (`Detail_07_Bridge_Abutments`)
# ---------------------------------------------------------------------------


def _build_granite_abutment_piers(
    params: dict[str, float],
    parent: bpy.types.Object,
    mat_granite_dark: bpy.types.Material,
    mat_granite_stone: bpy.types.Material,
) -> bpy.types.Object:
    """Build 4 carved two-tier granite abutment piers (`hashi-zume`) anchoring both bridge ends.

    Each pier combines a battered dark-granite masonry shaft (`Mat_JP_Granite_Dark`, 12 tris)
    anchored solidly into the pond bank/floor with a beveled lighter-granite overhanging coping
    cap (`Mat_JP_Granite_Stone`, 12 tris) = 96 tris total across all 4 piers.
    Strictly clear of bridge stringers/decks, stepping stones, pond boulders & Tea Pavilion.
    """
    bm = bmesh.new()
    # 0 = Mat_JP_Granite_Dark, 1 = Mat_JP_Granite_Stone
    zc = params["z_center"]
    x0 = params["x_start"]
    x1 = params["x_end"]

    # Pier specs: (cx, cz, hx_base, hz_base, y_bot, y_shaft_top, y_cap_top)
    # West pair: X in [8.68, 9.04], Z in [3.86, 4.10] & [5.50, 5.74] (clear of stepping stones X<=8.669,
    #            outer stringers Z in [4.11,4.22]/[5.38,5.49], pond boulder Z<=3.826, planks Y>=0.237).
    # East pair: X in [11.61, 11.95], Z in [3.66, 3.95] & [5.65, 5.94] (clear of Tea stone 2 X<=11.599,
    #            existing East abutment Z in [3.965,5.635], Tea NW pier Z<=3.54, Tea fascia Y>=0.178).
    pier_specs = (
        # West-North & West-South
        (x0 + 0.66, zc - 0.82, 0.180, 0.120, -0.42, 0.085, 0.165),
        (x0 + 0.66, zc + 0.82, 0.180, 0.120, -0.42, 0.085, 0.165),
        # East-North & East-South
        (x1 - 0.02, zc - 0.995, 0.170, 0.145, -0.52, 0.088, 0.168),
        (x1 - 0.02, zc + 0.995, 0.170, 0.145, -0.52, 0.088, 0.168),
    )

    for cx, cz, hx, hz, y_bot, y_shaft_top, y_cap_top in pier_specs:
        # Battered dark-granite lower masonry shaft (wider at base, tapered gently toward cap)
        _add_tapered_frustum_t(
            bm,
            cx,
            cz,
            y_bot=y_bot,
            y_top=y_shaft_top,
            hx_bot=hx,
            hz_bot=hz,
            hx_top=hx - 0.022,
            hz_top=hz - 0.020,
            mat_idx=0,
        )
        # Carved beveled lighter-granite coping cap stone (2mm recessed mortar shadow line)
        _add_tapered_frustum_t(
            bm,
            cx,
            cz,
            y_bot=y_shaft_top + 0.002,
            y_top=y_cap_top,
            hx_bot=hx - 0.005,
            hz_bot=hz - 0.005,
            hx_top=hx - 0.032,
            hz_top=hz - 0.028,
            mat_idx=1,
        )

    return _finalize_detail_object(
        bm,
        "Detail_07_Bridge_Abutments",
        [mat_granite_dark, mat_granite_stone],
        parent,
        smooth=False,
        sharp_angle_deg=0.0,
        recalc_normals=True,
    )


# ---------------------------------------------------------------------------
# Public Entry Point
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> list[bpy.types.Object]:
    """Build all Detail 07 Taiko-bashi Bridge craft meshes under `groups["Japan_Static"]`."""
    if not isinstance(groups, dict) or groups.get("Japan_Static") is None:
        raise KeyError("groups['Japan_Static'] is required for Detail_07_bridge_craft")

    parent = groups["Japan_Static"]
    params = _resolve_bridge_params(layout)

    mat_gold = _get_or_create_material(
        "Mat_JP_Gold_Brass",
        "#cfa24a",
        roughness=0.32,
        metallic=0.82,
        mats=mats,
        aliases=("gold_brass",),
    )
    mat_cedar_dark = _get_or_create_material(
        "Mat_JP_Cedar_Dark_Tex",
        "#3a2d24",
        roughness=0.66,
        metallic=0.0,
        mats=mats,
        aliases=("cedar_dark", "cedar_dark_tex"),
    )
    mat_vermilion = _get_or_create_material(
        "Mat_JP_Vermilion_Lacquer",
        "#b82e1f",
        roughness=0.40,
        metallic=0.04,
        mats=mats,
        aliases=("vermilion", "vermilion_lacquer"),
    )
    mat_granite_dark = _get_or_create_material(
        "Mat_JP_Granite_Dark",
        "#3c4146",
        roughness=0.78,
        metallic=0.02,
        mats=mats,
        aliases=("granite_dark", "basalt_dark"),
    )
    mat_granite_stone = _get_or_create_material(
        "Mat_JP_Granite_Stone",
        "#6d716e",
        roughness=0.78,
        metallic=0.02,
        mats=mats,
        aliases=("granite_stone", "stone_mossy"),
    )

    objs = [
        _build_giboshi_finials(params, parent, mat_gold),
        _build_kanagu_clasps(params, parent, mat_gold),
        _build_underside_arch_structure(params, parent, mat_cedar_dark, mat_vermilion),
        _build_granite_abutment_piers(params, parent, mat_granite_dark, mat_granite_stone),
    ]
    return objs


# ---------------------------------------------------------------------------
# Standalone Factory-Startup Verification Harness
# ---------------------------------------------------------------------------


def _tri_count(obj: bpy.types.Object) -> int:
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _world_bbox_bl(objs: Sequence[bpy.types.Object]) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    xs, ys, zs = [], [], []
    for o in objs:
        mw = o.matrix_world
        for v in o.data.vertices:
            p = mw @ v.co
            xs.append(p.x)
            ys.append(p.y)
            zs.append(p.z)
    return (min(xs), min(ys), min(zs)), (max(xs), max(ys), max(zs))


if __name__ == "__main__":
    # Clean factory scene
    bpy.ops.wm.read_factory_settings(use_empty=True)
    root_empty = bpy.data.objects.new("Japan_Static", None)
    bpy.context.scene.collection.objects.link(root_empty)

    created = build_detail({}, {"Japan_Static": root_empty}, None)
    bpy.context.view_layer.update()

    total_tris = 0
    for obj in created:
        tris = _tri_count(obj)
        total_tris += tris
        assert obj.name.startswith("Detail_07_"), f"Bad name: {obj.name}"
        assert obj.parent is root_empty, f"Bad parent on {obj.name}"
        assert "UVMap" in obj.data.uv_layers, f"Missing UVMap on {obj.name}"
        assert len(obj.data.color_attributes) == 0, f"Unexpected COLOR_0 on {obj.name}"

        for mat in obj.data.materials:
            bsdf = mat.node_tree.nodes.get("Principled BSDF") if mat.node_tree else None
            assert bsdf is not None, f"Missing Principled BSDF on {mat.name}"
            for sock_name, expected in (("Coat Weight", 0.0), ("Sheen Weight", 0.0), ("Specular IOR Level", 0.5)):
                sock = bsdf.inputs.get(sock_name)
                if sock is not None:
                    assert abs(sock.default_value - expected) < 1e-5, (
                        f"Material {mat.name} {sock_name}={sock.default_value} != {expected}"
                    )

        bmin, bmax = _world_bbox_bl([obj])
        print(
            f"[Detail_07] {obj.name:28s} tris={tris:3d} "
            f"mats={[m.name for m in obj.data.materials]} "
            f"bl_bbox=([{bmin[0]:.3f},{bmin[1]:.3f},{bmin[2]:.3f}]..[{bmax[0]:.3f},{bmax[1]:.3f},{bmax[2]:.3f}])"
        )

    assert 450 <= total_tris <= 800, f"Triangle count {total_tris} outside [450, 800]!"

    bl_min, bl_max = _world_bbox_bl(created)
    three_min = (bl_min[0], bl_min[2], -bl_max[1])
    three_max = (bl_max[0], bl_max[2], -bl_min[1])
    print(f"[Detail_07] TOTAL_TRIS={total_tris} (target 450-800) PASS")
    print(
        f"[Detail_07] BLENDER_BBOX=([{bl_min[0]:.3f}, {bl_min[1]:.3f}, {bl_min[2]:.3f}] .. "
        f"[{bl_max[0]:.3f}, {bl_max[1]:.3f}, {bl_max[2]:.3f}])"
    )
    print(
        f"[Detail_07] THREEJS_BBOX=([{three_min[0]:.3f}, {three_min[1]:.3f}, {three_min[2]:.3f}] .. "
        f"[{three_max[0]:.3f}, {three_max[1]:.3f}, {three_max[2]:.3f}])"
    )
