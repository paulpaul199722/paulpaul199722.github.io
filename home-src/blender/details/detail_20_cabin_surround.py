#!/usr/bin/env python3
"""Detail Pack 20: Nordic Cabin Perimeter & Threshold Life (`detail_20_cabin_surround.py`).

Sculpts three architectural Kyoto-meets-Nordic transition vignettes strictly outside the
16m x 15m Nordic Cabin cutout (`X[-8.08..8.08], Z[-7.58..7.58]` Three.js; every vertex
obeys `|X| >= 8.20` OR `|Z| >= 7.70` and clears the `0.24m` inner basalt curb, all 5 stone
thresholds, stepping stones, bamboo culms, and path lanterns):

1. `Detail_20_Bonsai_West` & `Detail_20_Bonsai_East` — Twin sculpted Japanese Black Pine
   (`Kuromatsu`) bonsais in wide bevelled Tokoname ceramic planters resting on stepped
   charred-cedar display plinths flanking the south cabin threshold margin at Three.js
   `(-5.85, 0.0, 8.24)` and `(+0.85, 0.0, 8.24)` with classic Shin-Soe-Hikae 3-tier
   flat-domed Niwaki cloud pads (strictly clear of `Threshold_South_Torii` `X[-5.20..-3.20]`,
   `Threshold_SouthEast_Vending` `X[2.45..4.35]`, and `Path_Yukimi_01`).
2. `Detail_20_Firewood_Rack` — Architecturally crafted Nordic x Japanese cedar firewood
   rack (`maki-dana`) tucked neatly along the west-north cabin margin at Three.js
   `(-8.58, 0.0, -3.10)` with twin granite runners, blackened-steel frame, charred-cedar
   bay divider, full glazed Kawara barrel-tile mini-roof (`hisashi`), and 10 nested
   5-sided split-round cedar firewood logs.
3. `Detail_20_Dry_Stream_Channel` — Curved dark-granite perimeter dry-stream pebble channel
   (`kare-nagare` drip edge) wrapping the NW-North (`(-8.53, -6.56)` around NW corner to
   `(+4.60, -8.04)`) and West-SW (`(-8.53, +1.78)` around SW corner to `(-6.74, +8.08)`)
   cabin-to-garden thresholds, accented with 6 sculpted flat-topped Kyoto river boulders.

Coordinate contract:
  Three.js (+X right, +Y up, +Z front/south) -> Blender (+X right, -Z back/north, +Z up):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list:
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Dict, List, Sequence, Tuple

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Canonical Constants & Material Specs
# ---------------------------------------------------------------------------

CUTOUT_GUARD_X = 8.08
CUTOUT_GUARD_Z = 7.58
MARGIN_MIN_X = 8.20
MARGIN_MIN_Z = 7.70

_PBR_FALLBACK_SPECS: Dict[str, Tuple[str, float, float]] = {
    "Mat_JP_Granite_Dark": ("#3c4147", 0.78, 0.02),
    "Mat_JP_Granite_Stone": ("#6d726e", 0.78, 0.02),
    "Mat_JP_Cedar_Dark_Tex": ("#2e221b", 0.76, 0.0),
    "Mat_JP_Cedar_Timber": ("#a87b4f", 0.66, 0.0),
    "Mat_JP_Moss_Ground": ("#3f6438", 0.90, 0.0),
    "Mat_JP_Kawara_Roof": ("#23272e", 0.48, 0.08),
}

_PBR_UV_SCALE: Dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.62,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Cedar_Timber": 0.85,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Kawara_Roof": 0.95,
}


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Helpers
# ---------------------------------------------------------------------------

def t2b(x: float, y: float, z: float) -> Tuple[float, float, float]:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return (float(x), -float(z), float(y))


def t2b_vec(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender Vector."""
    return Vector((float(x), -float(z), float(y)))


def b2t(v: Sequence[float]) -> Tuple[float, float, float]:
    """Convert Blender (x, y, z) back to canonical Three.js (x, z, -y)."""
    return (float(v[0]), float(v[2]), -float(v[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> Tuple[float, float, float, float]:
    h = hex_color.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        float(alpha),
    )


def _get_or_create_material(
    name: str,
    mats: Dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse existing sanctuary material or build a lean Principled BSDF fallback."""
    if isinstance(mats, dict):
        found = mats.get(name)
        if found is not None:
            return found

    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic = _PBR_FALLBACK_SPECS.get(name, ("#5a5e5a", 0.78, 0.0))
    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = True
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (320, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (40, 0)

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

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


# ---------------------------------------------------------------------------
# Low-Level BMesh Sculpting & Metric UV Helpers
# ---------------------------------------------------------------------------

def _ensure_metric_box_uv(mesh: bpy.types.Mesh, default_scale: float = 0.75) -> None:
    """Write clean metric-proportional box-projected UV0 (`UVMap`) onto mesh."""
    uv_layer = mesh.uv_layers.get("UVMap")
    if uv_layer is None:
        uv_layer = mesh.uv_layers.new(name="UVMap")
    mat_scales = [
        _PBR_UV_SCALE.get(m.name if m is not None else "", default_scale)
        for m in mesh.materials
    ]
    verts = mesh.vertices
    for poly in mesh.polygons:
        scale = mat_scales[poly.material_index] if 0 <= poly.material_index < len(mat_scales) else default_scale
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for li in poly.loop_indices:
            co = verts[mesh.loops[li].vertex_index].co
            if nz >= nx and nz >= ny:
                u, v = co.x * scale, co.y * scale
            elif nx >= ny:
                u, v = co.y * scale, co.z * scale
            else:
                u, v = co.x * scale, co.z * scale
            uv_layer.data[li].uv = (u, v)


def _finalize_mesh_object(
    name: str,
    bm: bmesh.types.BMesh,
    parent_empty: bpy.types.Object,
    materials: Sequence[bpy.types.Material],
) -> bpy.types.Object:
    """Recalculate outward normals, generate metric UVMap, and parent cleanly to Japan_Static."""
    if len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)

    # Strictly zero COLOR_0 so seamless PBR meshes share 1 WebGL2 shader program
    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[0])

    _ensure_metric_box_uv(mesh)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    col = bpy.context.scene.collection
    if obj.name not in col.objects:
        col.objects.link(obj)
    obj.parent = parent_empty
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


def _add_oriented_box_t(
    bm: bmesh.types.BMesh,
    center_t: Tuple[float, float, float],
    size_t: Tuple[float, float, float],
    rot_three: Tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    smooth: bool = False,
) -> List[bmesh.types.BMFace]:
    """Append a watertight 12-tri box defined in Three.js center, (sx, sy, sz), and Euler (rx, ry, rz)."""
    existing = set(bm.faces)
    sx, sy, sz = float(size_t[0]), float(size_t[1]), float(size_t[2])
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    rot_m = Euler(rot_three, "XYZ").to_matrix()
    cx, cy, cz = center_t
    for v in verts:
        pt_t = rot_m @ Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
        v.co = t2b_vec(cx + pt_t.x, cy + pt_t.y, cz + pt_t.z)
    faces = [f for f in bm.faces if f not in existing]
    for f in faces:
        f.material_index = mat_idx
        f.smooth = smooth
    return faces


def _add_stacked_rings_t(
    bm: bmesh.types.BMesh,
    rings_t: Sequence[Sequence[Tuple[float, float, float]]],
    mat_idx: int = 0,
    smooth: bool = False,
    cap_bottom: bool = True,
    cap_top: bool = True,
) -> List[bmesh.types.BMFace]:
    """Loft a closed stack of matching-length Three.js vertex rings into a watertight solid."""
    if len(rings_t) < 2:
        return []
    n_sides = len(rings_t[0])
    bm_rings = [[bm.verts.new(t2b(*p)) for p in ring] for ring in rings_t]
    faces: List[bmesh.types.BMFace] = []
    for i in range(len(bm_rings) - 1):
        r0, r1 = bm_rings[i], bm_rings[i + 1]
        for s in range(n_sides):
            sn = (s + 1) % n_sides
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx
            f.smooth = smooth
            faces.append(f)
    if cap_bottom:
        f_b = bm.faces.new(tuple(reversed(bm_rings[0])))
        f_b.material_index = mat_idx
        f_b.smooth = smooth
        faces.append(f_b)
    if cap_top:
        f_t = bm.faces.new(tuple(bm_rings[-1]))
        f_t.material_index = mat_idx
        f_t.smooth = smooth
        faces.append(f_t)
    return faces


def _rect_ring_xz(cx: float, cz: float, hx: float, hz: float, y: float) -> List[Tuple[float, float, float]]:
    return [
        (cx - hx, y, cz - hz),
        (cx + hx, y, cz - hz),
        (cx + hx, y, cz + hz),
        (cx - hx, y, cz + hz),
    ]


def _chamfer_rect_ring_xz(
    cx: float, cz: float, hx: float, hz: float, cham: float, y: float
) -> List[Tuple[float, float, float]]:
    """8-vertex bevelled-corner rectangular ring in Three.js XZ (authentic Tokoname planter plan)."""
    c = min(cham, hx * 0.42, hz * 0.42)
    return [
        (cx - hx + c, y, cz - hz),
        (cx + hx - c, y, cz - hz),
        (cx + hx,     y, cz - hz + c),
        (cx + hx,     y, cz + hz - c),
        (cx + hx - c, y, cz + hz),
        (cx - hx + c, y, cz + hz),
        (cx - hx,     y, cz + hz - c),
        (cx - hx,     y, cz - hz + c),
    ]


def _add_swept_tube_t(
    bm: bmesh.types.BMesh,
    pts_t: Sequence[Tuple[float, float, float]],
    rads: Sequence[float],
    sides: int = 4,
    mat_idx: int = 0,
    smooth: bool = True,
    pointed_tip: bool = False,
) -> None:
    """Sweep a watertight parallel-transport tapered organic branch tube in Three.js space."""
    pts_bl = [t2b_vec(*p) for p in pts_t]
    n_pts = len(pts_bl)
    if n_pts < 2:
        return

    tans: List[Vector] = []
    for i in range(n_pts):
        if i == 0:
            tv = pts_bl[1] - pts_bl[0]
        elif i == n_pts - 1:
            tv = pts_bl[-1] - pts_bl[-2]
        else:
            tv = pts_bl[i + 1] - pts_bl[i - 1]
        tans.append(tv.normalized() if tv.length > 1e-6 else Vector((0.0, 0.0, 1.0)))

    t0 = tans[0]
    ref = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.85 else Vector((0.0, 1.0, 0.0))
    u_ax = t0.cross(ref).normalized()
    v_ax = t0.cross(u_ax).normalized()

    rings: List[List[bmesh.types.BMVert]] = []
    for i, (pt, rad, tan) in enumerate(zip(pts_bl, rads, tans)):
        if i > 0:
            prev_t = tans[i - 1]
            axis = prev_t.cross(tan)
            sa = axis.length
            ca = max(-1.0, min(1.0, prev_t.dot(tan)))
            if sa > 1e-5:
                u_ax = (Matrix.Rotation(math.atan2(sa, ca), 3, axis.normalized()) @ u_ax).normalized()
            u_ax = u_ax - tan * u_ax.dot(tan)
            u_ax = u_ax.normalized() if u_ax.length > 1e-5 else tan.cross(Vector((0.0, 1.0, 0.0))).normalized()
            v_ax = tan.cross(u_ax).normalized()
        ring = []
        for s in range(sides):
            ang = math.tau * s / sides + 0.35
            ring.append(bm.verts.new(pt + (u_ax * math.cos(ang) + v_ax * math.sin(ang)) * rad))
        rings.append(ring)

    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(sides):
            sn = (s + 1) % sides
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx
            f.smooth = smooth

    f_b = bm.faces.new(tuple(reversed(rings[0])))
    f_b.material_index = mat_idx
    f_b.smooth = smooth
    if pointed_tip:
        tip = bm.verts.new(pts_bl[-1] + tans[-1] * max(0.015, rads[-1] * 1.1))
        for s in range(sides):
            sn = (s + 1) % sides
            f_t = bm.faces.new((rings[-1][s], rings[-1][sn], tip))
            f_t.material_index = mat_idx
            f_t.smooth = smooth
    else:
        f_t = bm.faces.new(tuple(rings[-1]))
        f_t.material_index = mat_idx
        f_t.smooth = smooth


def _add_plush_cloud_pad_t(
    bm: bmesh.types.BMesh,
    center_t: Tuple[float, float, float],
    rx: float,
    ry_top: float,
    ry_bot: float,
    rz: float,
    yaw: float = 0.0,
    sides: int = 5,
    mat_idx: int = 2,
    seed: float = 0.0,
) -> None:
    """Sculpt a watertight soft-domed Japanese Niwaki pine cloud-pad cushion (`3*sides + (sides-2)` = 18 tris).

    Features a softly cupped underside, wide scalloped outer rim, and rounded cushion dome
    cap matching authentic cloud-pruned Kuromatsu foliage pads without sharp cone peaks.
    """
    cx, cy, cz = center_t
    ca, sa = math.cos(yaw), math.sin(yaw)
    v_bot = bm.verts.new(t2b(cx, cy - ry_bot, cz))

    rim_mid: List[bmesh.types.BMVert] = []
    rim_top: List[bmesh.types.BMVert] = []
    for k in range(sides):
        ang = math.tau * k / sides
        scallop = 0.90 + 0.14 * math.sin(ang * 2.0 + seed * 1.7) + 0.05 * math.cos(ang * 3.0 - seed)
        lx = math.cos(ang) * rx * scallop
        lz = math.sin(ang) * rz * scallop
        wx = cx + lx * ca - lz * sa
        wz = cz + lx * sa + lz * ca
        wy_m = cy + 0.010 * math.sin(ang * 2.0 + seed)
        rim_mid.append(bm.verts.new(t2b(wx, wy_m, wz)))

        # Softly rounded upper shoulder (44% radius -> gentle dome without trapezoid plateau)
        top_scale = 0.44
        tx = cx + (lx * top_scale + 0.04 * rx) * ca - (lz * top_scale) * sa
        tz = cz + (lx * top_scale + 0.04 * rx) * sa + (lz * top_scale) * ca
        wy_t = cy + ry_top * (0.94 + 0.08 * math.cos(ang + seed))
        rim_top.append(bm.verts.new(t2b(tx, wy_t, tz)))

    for k in range(sides):
        kn = (k + 1) % sides
        fb = bm.faces.new((rim_mid[kn], rim_mid[k], v_bot))
        fb.material_index = mat_idx
        fb.smooth = True
        fs = bm.faces.new((rim_mid[k], rim_mid[kn], rim_top[kn], rim_top[k]))
        fs.material_index = mat_idx
        fs.smooth = True

    fc = bm.faces.new(tuple(rim_top))
    fc.material_index = mat_idx
    fc.smooth = True


def _add_low_moss_mound_t(
    bm: bmesh.types.BMesh,
    center_t: Tuple[float, float, float],
    rx: float,
    ry_top: float,
    ry_bot: float,
    rz: float,
    yaw: float = 0.0,
    sides: int = 5,
    mat_idx: int = 2,
    seed: float = 0.0,
) -> None:
    """Sculpt a watertight 10-tri velvety moss soil dome nested inside the Tokoname pot."""
    cx, cy, cz = center_t
    ca, sa = math.cos(yaw), math.sin(yaw)
    v_top = bm.verts.new(t2b(cx, cy + ry_top, cz))
    v_bot = bm.verts.new(t2b(cx, cy - ry_bot, cz))
    rim: List[bmesh.types.BMVert] = []
    for k in range(sides):
        ang = math.tau * k / sides
        sc = 0.94 + 0.08 * math.sin(ang * 2.0 + seed)
        lx = math.cos(ang) * rx * sc
        lz = math.sin(ang) * rz * sc
        rim.append(bm.verts.new(t2b(cx + lx * ca - lz * sa, cy, cz + lx * sa + lz * ca)))
    for k in range(sides):
        kn = (k + 1) % sides
        ft = bm.faces.new((rim[k], rim[kn], v_top))
        ft.material_index = mat_idx
        ft.smooth = True
        fb = bm.faces.new((rim[kn], rim[k], v_bot))
        fb.material_index = mat_idx
        fb.smooth = True


# ---------------------------------------------------------------------------
# 1. Twin Sculptural Potted Japanese Black Pine (`Kuromatsu`) Bonsais
# ---------------------------------------------------------------------------

def _build_bonsai_unit(
    name: str,
    center_xz: Tuple[float, float],
    lean_sign: float,
    seed: float,
    parent_empty: bpy.types.Object,
    mats: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build one sculpted Kuromatsu bonsai in a Tokoname ceramic planter on a charred-cedar plinth.

    Uses the classical Kyoto Shin-Soe-Hikae 3-cloud triad of plush flat-domed pine pads.

    Material slots:
      0 = Mat_JP_Cedar_Dark_Tex (stepped display plinth [flat] + muscular trunk & boughs [smooth])
      1 = Mat_JP_Granite_Dark   (wide bevelled Tokoname ceramic bonsai basin [flat])
      2 = Mat_JP_Moss_Ground    (domed moss soil + 3 wide plush Niwaki pine cloud pads [smooth])
    """
    cx, cz = center_xz
    bm = bmesh.new()

    # 1a. Stepped architectural charred-cedar plinth (`kadai`), embedded 1.8cm into moss (28 tris)
    plinth_rings = [
        _rect_ring_xz(cx, cz, 0.30, 0.25, -0.018),
        _rect_ring_xz(cx, cz, 0.30, 0.25,  0.075),
        _rect_ring_xz(cx, cz, 0.38, 0.33,  0.105),
        _rect_ring_xz(cx, cz, 0.38, 0.33,  0.170),
    ]
    _add_stacked_rings_t(bm, plinth_rings, mat_idx=0, smooth=False)

    # 1b. Wide bevelled Tokoname dark ceramic planter (`bonsai-bachi`, 8-sided chamfered plan, 44 tris)
    pot_rings = [
        _chamfer_rect_ring_xz(cx, cz, 0.24, 0.19, 0.055, 0.168),
        _chamfer_rect_ring_xz(cx, cz, 0.29, 0.23, 0.068, 0.348),
        _chamfer_rect_ring_xz(cx, cz, 0.32, 0.26, 0.072, 0.390),
    ]
    _add_stacked_rings_t(bm, pot_rings, mat_idx=1, smooth=False)

    # 1c. Velvety domed Kyoto moss soil mound seated cleanly inside planter rim (10 tris)
    _add_low_moss_mound_t(
        bm,
        (cx, 0.385, cz),
        rx=0.255,
        ry_top=0.058,
        ry_bot=0.025,
        rz=0.195,
        yaw=0.15 * lean_sign,
        sides=5,
        mat_idx=2,
        seed=seed + 0.4,
    )

    # 1d. Muscular sculpted Moyogi informal-upright Black Pine S-curve trunk (28 tris)
    ls = float(lean_sign)
    trunk_pts = [
        (cx - ls * 0.04, 0.400, cz - 0.01),
        (cx + ls * 0.06, 0.630, cz + 0.025),
        (cx - ls * 0.03, 0.875, cz - 0.015),
        (cx + ls * 0.02, 1.125, cz + 0.015),
    ]
    trunk_rads = [0.070, 0.048, 0.035, 0.022]
    _add_swept_tube_t(bm, trunk_pts, trunk_rads, sides=4, mat_idx=0, smooth=True, pointed_tip=False)

    # 1e. Sweeping primary lower bough (`sashi-eda`, 16 tris) & upper counter-bough (10 tris)
    bough1_pts = [
        (cx + ls * 0.05, 0.635, cz + 0.02),
        (cx + ls * 0.18, 0.690, cz + 0.045),
        (cx + ls * 0.28, 0.745, cz + 0.065),
    ]
    _add_swept_tube_t(bm, bough1_pts, [0.035, 0.024, 0.014], sides=3, mat_idx=0, smooth=True, pointed_tip=True)

    bough2_pts = [
        (cx - ls * 0.02, 0.860, cz - 0.01),
        (cx - ls * 0.22, 0.935, cz - 0.045),
    ]
    _add_swept_tube_t(bm, bough2_pts, [0.029, 0.013], sides=3, mat_idx=0, smooth=True, pointed_tip=True)

    # 1f. Shin-Soe-Hikae 3-tier plush rounded Niwaki pine cloud pads (3 x 18 = 54 tris)
    # Bough tips nestle cleanly into the soft cushion undersides; strictly outside Z >= 7.80
    pad_specs = [
        # (dx, y, dz, rx, ry_top, ry_bot, rz, yaw)
        ( ls * 0.27, 0.755,  0.065, 0.26, 0.095, 0.048, 0.21,  0.18 * ls),  # Hikae: broad lower sweeping pad
        (-ls * 0.22, 0.945, -0.045, 0.24, 0.090, 0.045, 0.20, -0.24 * ls),  # Soe: mid counter-balance pad
        ( ls * 0.02, 1.150,  0.010, 0.31, 0.120, 0.055, 0.25,  0.08 * ls),  # Shin: grand wide crown canopy
    ]
    for idx, (dx, py, dz, rx, ryt, ryb, rz, yaw) in enumerate(pad_specs):
        _add_plush_cloud_pad_t(
            bm,
            (cx + dx, py, cz + dz),
            rx=rx,
            ry_top=ryt,
            ry_bot=ryb,
            rz=rz,
            yaw=yaw,
            sides=5,
            mat_idx=2,
            seed=seed + idx * 1.9,
        )

    return _finalize_mesh_object(
        name=name,
        bm=bm,
        parent_empty=parent_empty,
        materials=[
            mats["Mat_JP_Cedar_Dark_Tex"],
            mats["Mat_JP_Granite_Dark"],
            mats["Mat_JP_Moss_Ground"],
        ],
    )


# ---------------------------------------------------------------------------
# 2. Nordic x Japanese Cedar Firewood Rack (`Detail_20_Firewood_Rack`)
# ---------------------------------------------------------------------------

def _add_round_split_log_t(
    bm: bmesh.types.BMesh,
    center_t: Tuple[float, float, float],
    length_x: float,
    radius_y: float,
    radius_z: float,
    roll_x: float,
    yaw_y: float,
    mat_idx: int,
    seed: float = 0.0,
) -> None:
    """Sculpt a watertight 16-tri 5-sided organic split-round cedar firewood log along X.

    Smooth-shaded cylindrical bark flanks paired with crisp flat-shaded cut end-grain caps.
    """
    hl = 0.5 * length_x
    rot_m = Euler((roll_x, yaw_y, 0.0), "XYZ").to_matrix()
    cx, cy, cz = center_t

    # 5-sided organic split-billet profile in local (Y, Z)
    sec_yz: List[Tuple[float, float]] = []
    for k in range(5):
        ang = math.tau * k / 5.0 + 0.18
        # Flatten bottom chord subtly like an axe-split half/quarter billet
        j = 0.90 + 0.12 * math.sin(seed * 2.3 + k * 1.7)
        ly = math.sin(ang) * radius_y * j
        lz = math.cos(ang) * radius_z * j
        if ly < -radius_y * 0.62:
            ly = -radius_y * 0.62
        sec_yz.append((ly, lz))

    ring_w: List[bmesh.types.BMVert] = []
    ring_e: List[bmesh.types.BMVert] = []
    for ly, lz in sec_yz:
        pw = rot_m @ Vector((-hl, ly, lz))
        pe = rot_m @ Vector(( hl, ly, lz))
        ring_w.append(bm.verts.new(t2b(cx + pw.x, cy + pw.y, cz + pw.z)))
        ring_e.append(bm.verts.new(t2b(cx + pe.x, cy + pe.y, cz + pe.z)))

    for s in range(5):
        sn = (s + 1) % 5
        f = bm.faces.new((ring_w[s], ring_w[sn], ring_e[sn], ring_e[s]))
        f.material_index = mat_idx
        f.smooth = True
    fw = bm.faces.new(tuple(reversed(ring_w)))
    fw.material_index = mat_idx
    fw.smooth = False
    fe = bm.faces.new(tuple(ring_e))
    fe.material_index = mat_idx
    fe.smooth = False


def _add_kawara_rib_t(
    bm: bmesh.types.BMesh,
    x_east: float,
    y_east: float,
    x_west: float,
    y_west: float,
    z_center: float,
    half_w: float,
    rib_h: float,
    mat_idx: int,
) -> None:
    """Append a crisp 8-tri triangular-barrel Kawara tile rib running down the roof slope."""
    dx = x_west - x_east
    dy = y_west - y_east
    ln = max(1e-5, math.hypot(dx, dy))
    nx = -dy / ln
    ny = dx / ln
    if ny < 0.0:
        nx, ny = -nx, -ny

    def _tri_ring(px: float, py: float) -> List[bmesh.types.BMVert]:
        return [
            bm.verts.new(t2b(px, py, z_center - half_w)),
            bm.verts.new(t2b(px, py, z_center + half_w)),
            bm.verts.new(t2b(px + nx * rib_h, py + ny * rib_h, z_center)),
        ]

    re = _tri_ring(x_east, y_east)
    rw = _tri_ring(x_west, y_west)
    for s in range(3):
        sn = (s + 1) % 3
        f = bm.faces.new((re[s], re[sn], rw[sn], rw[s]))
        f.material_index = mat_idx
        f.smooth = False
    fe = bm.faces.new(tuple(reversed(re)))
    fe.material_index = mat_idx
    fe.smooth = False
    fw = bm.faces.new(tuple(rw))
    fw.material_index = mat_idx
    fw.smooth = False


def _build_firewood_rack(
    parent_empty: bpy.types.Object,
    mats: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build the Nordic x Japanese cedar firewood rack along the West-North cabin margin.

    Centered at Three.js `(-8.58, 0.0, -3.10)`, strictly outside cabin curb (`X <= -8.29`)
    and clear of East-bank bamboo culms (`(-9.1, -3.8)` & `(-8.9, -2.2)`) and West thresholds.
    Low-slung architectural proportions (`0.80m..0.98m` tall) crowned by a full glazed
    Kawara tile mini-roof and filled with 10 nested 5-sided warm split-round cedar logs.

    Material slots:
      0 = Mat_JP_Granite_Dark   (twin granite runners + blackened-steel corner posts)
      1 = Mat_JP_Cedar_Dark_Tex (charred-cedar architectural central bay divider)
      2 = Mat_JP_Kawara_Roof    (sloped Kawara roof plate + ridge coping + 5 barrel-tile ribs)
      3 = Mat_JP_Cedar_Timber   (10 nested warm axe-split round cedar firewood logs)
    """
    cx, cz = -8.58, -3.10
    bm = bmesh.new()

    x_e, x_w = cx + 0.19, cx - 0.19  # -8.39 (East), -8.77 (West)
    z_n, z_s = cz - 0.48, cz + 0.48  # -3.58 (North), -2.62 (South)

    # 2a. Twin longitudinal granite runner plinths lifting frame & firewood off damp moss (24 tris)
    # Embedded 1.8cm into Y=0 moss ground (clears underground inner plinth skirt top at Y=-0.022!)
    _add_oriented_box_t(bm, (x_e, 0.036, cz), (0.09, 0.108, 1.04), mat_idx=0)
    _add_oriented_box_t(bm, (x_w, 0.036, cz), (0.09, 0.108, 1.04), mat_idx=0)

    # 2b. Blackened-steel vertical frame posts + charred-cedar central bay divider (60 tris)
    _add_oriented_box_t(bm, (x_e, 0.43, z_n), (0.044, 0.70, 0.044), mat_idx=0)
    _add_oriented_box_t(bm, (x_e, 0.43, z_s), (0.044, 0.70, 0.044), mat_idx=0)
    _add_oriented_box_t(bm, (x_w, 0.36, z_n), (0.044, 0.56, 0.044), mat_idx=0)
    _add_oriented_box_t(bm, (x_w, 0.36, z_s), (0.044, 0.56, 0.044), mat_idx=0)
    _add_oriented_box_t(bm, (cx,  0.39, cz),  (0.36,  0.60, 0.036), mat_idx=1)

    # 2c. Full glazed Kawara mini-roof (`hisashi`): sloped tile deck + ridge bar + 5 barrel ribs (64 tris)
    # East ridge Y=0.82 -> West drip eave Y=0.64 (pitch ~17.8 deg)
    roof_run = 0.56
    roof_drop = 0.18
    pitch_z = math.atan2(roof_drop, roof_run)
    roof_len_slope = math.hypot(roof_run, roof_drop)
    roof_mid_y = 0.73

    _add_oriented_box_t(
        bm,
        (cx, roof_mid_y, cz),
        (roof_len_slope, 0.042, 1.14),
        rot_three=(0.0, 0.0, pitch_z),
        mat_idx=2,
    )
    # East Kawara ridge coping bar (`mune`)
    _add_oriented_box_t(
        bm,
        (cx + 0.24, 0.842, cz),
        (0.085, 0.062, 1.16),
        mat_idx=2,
    )
    # 5 sculpted Kawara barrel-tile ribs (`maru-gawara`) seated flush on the tiled roof slope (40 tris)
    for rz in (cz - 0.50, cz - 0.25, cz, cz + 0.25, cz + 0.50):
        _add_kawara_rib_t(
            bm,
            x_east=cx + 0.22,
            y_east=0.818,
            x_west=cx - 0.27,
            y_west=0.660,
            z_center=rz,
            half_w=0.025,
            rib_h=0.034,
            mat_idx=2,
        )

    # 2d. 10 nested 5-sided split-round warm cedar firewood logs (3 bottom + 2 valley-nested top per bay = 160 tris)
    # (dz_from_cz, y_center, length_x, ry, rz, roll_x, yaw_y, seed)
    log_specs = [
        # North Bay (Z: -3.53..-3.12): 3 bottom billets + 2 valley-nested upper billets
        (-0.355, 0.175, 0.43, 0.088, 0.076,  0.15,  0.03, 1.1),
        (-0.225, 0.175, 0.41, 0.085, 0.074, -0.42, -0.02, 2.3),
        (-0.095, 0.172, 0.42, 0.083, 0.072,  0.85,  0.02, 3.5),
        (-0.290, 0.345, 0.44, 0.090, 0.078,  2.10, -0.03, 4.7),
        (-0.155, 0.345, 0.40, 0.088, 0.076, -1.20,  0.03, 5.9),
        # South Bay (Z: -3.08..-2.67): 3 bottom billets + 2 valley-nested upper billets
        ( 0.095, 0.172, 0.42, 0.083, 0.072, -0.35,  0.02, 6.2),
        ( 0.225, 0.175, 0.44, 0.088, 0.076,  1.40, -0.02, 7.4),
        ( 0.355, 0.175, 0.41, 0.085, 0.074, -0.95,  0.03, 8.6),
        ( 0.155, 0.345, 0.43, 0.088, 0.076,  0.55, -0.02, 9.8),
        ( 0.290, 0.345, 0.42, 0.090, 0.078,  2.60,  0.02, 11.0),
    ]
    for dz, ly, lx, ry, rz, roll_x, yaw_y, seed in log_specs:
        _add_round_split_log_t(
            bm,
            (cx, ly, cz + dz),
            lx,
            ry,
            rz,
            roll_x,
            yaw_y,
            mat_idx=3,
            seed=seed,
        )

    return _finalize_mesh_object(
        name="Detail_20_Firewood_Rack",
        bm=bm,
        parent_empty=parent_empty,
        materials=[
            mats["Mat_JP_Granite_Dark"],
            mats["Mat_JP_Cedar_Dark_Tex"],
            mats["Mat_JP_Kawara_Roof"],
            mats["Mat_JP_Cedar_Timber"],
        ],
    )


# ---------------------------------------------------------------------------
# 3. Curved Dark-Granite Dry-Stream Pebble Channel (`kare-nagare` drip edge)
# ---------------------------------------------------------------------------

def _add_curved_channel_ribbon_t(
    bm: bmesh.types.BMesh,
    centerline_xz_w: Sequence[Tuple[float, float, float]],
    y_bot: float,
    y_top: float,
    mat_idx: int,
) -> None:
    """Sweep a watertight curved dark-granite gravel channel strip in Three.js XZ."""
    n_pts = len(centerline_xz_w)
    if n_pts < 2:
        return

    rings: List[List[bmesh.types.BMVert]] = []
    for i, (px, pz, width) in enumerate(centerline_xz_w):
        if i == 0:
            tx = centerline_xz_w[1][0] - px
            tz = centerline_xz_w[1][1] - pz
        elif i == n_pts - 1:
            tx = px - centerline_xz_w[i - 1][0]
            tz = pz - centerline_xz_w[i - 1][1]
        else:
            tx = centerline_xz_w[i + 1][0] - centerline_xz_w[i - 1][0]
            tz = centerline_xz_w[i + 1][1] - centerline_xz_w[i - 1][1]
        ln = max(1e-5, math.hypot(tx, tz))
        nx, nz = -tz / ln, tx / ln
        hw = 0.5 * width
        hw_top = hw * 0.86
        rings.append([
            bm.verts.new(t2b(px - nx * hw,     y_bot, pz - nz * hw)),
            bm.verts.new(t2b(px + nx * hw,     y_bot, pz + nz * hw)),
            bm.verts.new(t2b(px + nx * hw_top, y_top, pz + nz * hw_top)),
            bm.verts.new(t2b(px - nx * hw_top, y_top, pz - nz * hw_top)),
        ])

    for i in range(n_pts - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(4):
            sn = (s + 1) % 4
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx
            f.smooth = False
    f_start = bm.faces.new(tuple(reversed(rings[0])))
    f_start.material_index = mat_idx
    f_start.smooth = False
    f_end = bm.faces.new(tuple(rings[-1]))
    f_end.material_index = mat_idx
    f_end.smooth = False


def _add_weathered_stream_stone_t(
    bm: bmesh.types.BMesh,
    center_xz: Tuple[float, float],
    rx: float,
    ry_h: float,
    rz: float,
    yaw: float,
    mat_idx: int,
    seed: float = 0.0,
) -> None:
    """Sculpt a watertight 12-tri flat-topped weathered Kyoto stream boulder/cobble."""
    cx, cz = center_xz
    ca, sa = math.cos(yaw), math.sin(yaw)

    bot_ring: List[bmesh.types.BMVert] = []
    top_ring: List[bmesh.types.BMVert] = []
    for k in range(4):
        ang = math.tau * k / 4.0 + 0.42
        j = 0.88 + 0.20 * math.sin(seed * 2.1 + k * 1.9)
        lx = math.cos(ang) * rx * j
        lz = math.sin(ang) * rz * j
        wx = cx + lx * ca - lz * sa
        wz = cz + lx * sa + lz * ca
        bot_ring.append(bm.verts.new(t2b(wx, -0.016, wz)))

        # Inset flat-domed weathered stone top (zero sharp cone peak!)
        tx = cx + (lx * 0.62 + 0.04 * rx) * ca - (lz * 0.62) * sa
        tz = cz + (lx * 0.62 + 0.04 * rx) * sa + (lz * 0.62) * ca
        wy = ry_h * (0.90 + 0.14 * math.cos(seed + k * 1.6))
        top_ring.append(bm.verts.new(t2b(tx, wy, tz)))

    for k in range(4):
        kn = (k + 1) % 4
        fs = bm.faces.new((bot_ring[k], bot_ring[kn], top_ring[kn], top_ring[k]))
        fs.material_index = mat_idx
        fs.smooth = True
    ft = bm.faces.new(tuple(top_ring))
    ft.material_index = mat_idx
    ft.smooth = True
    fb = bm.faces.new(tuple(reversed(bot_ring)))
    fb.material_index = mat_idx
    fb.smooth = True


def _build_dry_stream_channel(
    parent_empty: bpy.types.Object,
    mats: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build curved dark-granite `kare-nagare` drip-edge channels & weathered stream stones.

    Wraps:
      - Stretch A (NW-North): `(-8.53, -6.56)` curving around NW corner to `(+4.60, -8.04)`
      - Stretch B (West-SW):  `(-8.53, +1.78)` curving around SW corner to `(-6.74, +8.08)`
    Strictly outside inner basalt curb (`|X| >= 8.28` or `|Z| >= 7.78`), zero Z-fighting
    above moss (`Y_top = +0.022m`), and zero overlap with thresholds, bamboo, or Onsen Noren.

    Material slots:
      0 = Mat_JP_Granite_Dark  (recessed dark-granite pebble channel bed)
      1 = Mat_JP_Granite_Stone (6 sculpted flat-topped weathered Kyoto stream stones)
    """
    bm = bmesh.new()

    # 3a. Stretch A: Hero NW Corner -> meandering North cabin-to-garden drip edge (6 segs -> 52 tris)
    nw_north_pts = [
        (-8.54, -6.56, 0.40),
        (-8.56, -7.58, 0.42),
        (-8.50, -8.10, 0.46),
        (-5.60, -8.16, 0.46),
        (-2.10, -8.08, 0.44),
        ( 1.40, -8.16, 0.46),
        ( 4.60, -8.08, 0.40),
    ]
    _add_curved_channel_ribbon_t(bm, nw_north_pts, y_bot=-0.018, y_top=0.022, mat_idx=0)

    # 3b. Stretch B: West-South -> curved SW corner drip edge flowing toward West Bonsai (4 segs -> 36 tris)
    west_sw_pts = [
        (-8.54,  1.78, 0.40),
        (-8.55,  4.60, 0.44),
        (-8.56,  7.58, 0.44),
        (-8.38,  8.10, 0.44),
        (-6.74,  8.12, 0.38),
    ]
    _add_curved_channel_ribbon_t(bm, west_sw_pts, y_bot=-0.018, y_top=0.022, mat_idx=0)

    # 3c. 6 sculpted flat-topped weathered Kyoto river stones framing bends & moss transition (72 tris)
    stone_specs = [
        # NW corner wrap & meandering North border
        (-8.60, -7.82, 0.24, 0.120, 0.20, 0.68, 1, 1.2),
        (-5.90, -8.24, 0.24, 0.110, 0.18, 0.22, 1, 2.5),
        (-1.80, -8.18, 0.22, 0.105, 0.17, 1.95, 1, 3.8),
        ( 2.80, -8.18, 0.25, 0.115, 0.18, 0.55, 1, 5.1),
        # West-SW curve leading cleanly toward West Bonsai
        (-8.58,  7.74, 0.24, 0.120, 0.20, 1.12, 1, 6.4),
        (-7.38,  8.16, 0.22, 0.105, 0.17, 0.42, 1, 7.7),
    ]
    for cx, cz, rx, ry_h, rz, yaw, midx, seed in stone_specs:
        _add_weathered_stream_stone_t(bm, (cx, cz), rx, ry_h, rz, yaw, midx, seed)

    return _finalize_mesh_object(
        name="Detail_20_Dry_Stream_Channel",
        bm=bm,
        parent_empty=parent_empty,
        materials=[
            mats["Mat_JP_Granite_Dark"],
            mats["Mat_JP_Granite_Stone"],
        ],
    )


# ---------------------------------------------------------------------------
# Public Entry Point
# ---------------------------------------------------------------------------

def build_detail(
    layout: dict | None,
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material] | None = None,
) -> list[bpy.types.Object]:
    """Build Detail Pack 20 (Cabin Surround: Twin Bonsais, Firewood Rack, Dry-Stream Channel)."""
    del layout  # Canonical coordinates aligned directly to japan_layout.json & build_japan_terrain.py

    parent = groups.get("Japan_Static")
    if parent is None:
        parent = bpy.data.objects.new("Japan_Static", None)
        parent.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(parent)
        groups["Japan_Static"] = parent

    resolved_mats: Dict[str, bpy.types.Material] = {
        name: _get_or_create_material(name, mats)
        for name in _PBR_FALLBACK_SPECS
    }

    bonsai_west = _build_bonsai_unit(
        name="Detail_20_Bonsai_West",
        center_xz=(-5.85, 8.24),
        lean_sign=1.0,
        seed=20.1,
        parent_empty=parent,
        mats=resolved_mats,
    )
    bonsai_east = _build_bonsai_unit(
        name="Detail_20_Bonsai_East",
        center_xz=(0.85, 8.24),
        lean_sign=-1.0,
        seed=20.7,
        parent_empty=parent,
        mats=resolved_mats,
    )
    firewood_rack = _build_firewood_rack(parent_empty=parent, mats=resolved_mats)
    dry_stream = _build_dry_stream_channel(parent_empty=parent, mats=resolved_mats)

    return [bonsai_west, bonsai_east, firewood_rack, dry_stream]


# ---------------------------------------------------------------------------
# Standalone Blender Verification
# ---------------------------------------------------------------------------

def _mesh_tri_count(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _run_standalone_verification() -> None:
    """Verify tri budget, cutout clearance, outward normals, metric UV0, and lean materials."""
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    layout_path = Path(__file__).resolve().parent.parent / "japan_layout.json"
    layout = json.loads(layout_path.read_text(encoding="utf-8")) if layout_path.exists() else {}

    parent = bpy.data.objects.new("Japan_Static", None)
    parent.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(parent)
    groups = {"Japan_Static": parent}

    objs = build_detail(layout, groups)
    bpy.context.view_layer.update()

    assert len(objs) == 4, f"Expected 4 Detail_20_* objects, got {len(objs)}"

    total_tris = 0
    all_tx: List[float] = []
    all_ty: List[float] = []
    all_tz: List[float] = []
    all_mats: set[str] = set()

    for obj in objs:
        assert obj.name.startswith("Detail_20_"), f"Bad name: {obj.name}"
        assert obj.parent is parent, f"{obj.name} not parented to Japan_Static"
        assert len(obj.data.uv_layers) >= 1 and obj.data.uv_layers[0].name == "UVMap", f"{obj.name} missing UVMap"
        assert len(obj.data.color_attributes) == 0, f"{obj.name} must not carry COLOR_0"

        tris = _mesh_tri_count(obj)
        total_tris += tris

        # Watertight manifold & positive outward signed volume check
        bm_chk = bmesh.new()
        bm_chk.from_mesh(obj.data)
        non_manifold = sum(1 for e in bm_chk.edges if not e.is_manifold)
        vol = bm_chk.calc_volume(signed=True)
        bm_chk.free()
        assert non_manifold == 0, f"{obj.name} has {non_manifold} non-manifold edges!"
        assert vol > 0.0, f"{obj.name} has inverted normals (signed volume={vol:.6f})!"

        mw = obj.matrix_world
        obj_tx, obj_ty, obj_tz = [], [], []
        for v in obj.data.vertices:
            tx, ty, tz = b2t(mw @ v.co)
            obj_tx.append(tx)
            obj_ty.append(ty)
            obj_tz.append(tz)
            all_tx.append(tx)
            all_ty.append(ty)
            all_tz.append(tz)
            # STRICT ZERO penetration into Cabin Cutout X[-8.08..8.08] AND Z[-7.58..7.58]
            assert not (abs(tx) <= CUTOUT_GUARD_X and abs(tz) <= CUTOUT_GUARD_Z), (
                f"Cutout violation in {obj.name} at Three.js ({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            # Scope transition margin: |X| >= 8.20 OR |Z| >= 7.70
            assert (abs(tx) >= MARGIN_MIN_X or abs(tz) >= MARGIN_MIN_Z), (
                f"Margin violation in {obj.name} at Three.js ({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )

        for m in obj.data.materials:
            if m is not None:
                all_mats.add(m.name)

        print(
            f"  - {obj.name:30s}: {tris:4d} tris | vol={vol:.4f} | "
            f"Three X[{min(obj_tx):6.2f}..{max(obj_tx):6.2f}] "
            f"Y[{min(obj_ty):5.2f}..{max(obj_ty):5.2f}] "
            f"Z[{min(obj_tz):6.2f}..{max(obj_tz):6.2f}]"
        )

    # Verify pure lightweight Principled BSDF materials (Coat=0, Sheen=0, Specular IOR=0.5)
    for mat in bpy.data.materials:
        if mat.node_tree is None:
            continue
        for node in mat.node_tree.nodes:
            if node.type == "BSDF_PRINCIPLED":
                if "Coat Weight" in node.inputs:
                    assert node.inputs["Coat Weight"].default_value <= 1e-5, f"{mat.name} Coat!=0"
                if "Sheen Weight" in node.inputs:
                    assert node.inputs["Sheen Weight"].default_value <= 1e-5, f"{mat.name} Sheen!=0"
                if "Specular IOR Level" in node.inputs:
                    assert abs(node.inputs["Specular IOR Level"].default_value - 0.5) <= 1e-5, f"{mat.name} Spec!=0.5"

    assert 500 <= total_tris <= 850, f"Total tris {total_tris} outside required [500..850] range!"

    print(
        f"[detail_20_cabin_surround] VERIFIED OK | total_tris={total_tris} | "
        f"materials={sorted(all_mats)} | "
        f"world_bbox_three=X[{min(all_tx):.2f}..{max(all_tx):.2f}] "
        f"Y[{min(all_ty):.2f}..{max(all_ty):.2f}] "
        f"Z[{min(all_tz):.2f}..{max(all_tz):.2f}]"
    )


if __name__ == "__main__":
    _run_standalone_verification()
