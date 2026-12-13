"""Wave 2 Nordic Cabin Yard Micro-Details: Dressed Basalt Curbs, Uplights & Steel Edging.

Constructs three architectural close-up landscape details strictly inside the
16m x 15m Nordic Cabin plinth footprint (`X in [-7.75, 7.75], Z in [-7.25, 7.25]`):

1. Dressed Basalt Curb & Bridge Border Stones (`CD_30_Basalt_Yard_Curbs`):
   - Stepped reveal-plinth basalt cheek curb flanking the SE lower front stone step.
   - Dressed basalt transition border stones flanking both the SE and SW front
     flagstone courtyard edges cleanly at `Y = 0.0`.
   - Two dressed basalt bridge stepping stones completing the east garden path
     across the gap beside `deckEast` and `Bollard_05`.

2. Four Architectural Uplight Housings (`CD_30_Steel_Edging_Uplights`):
   - Compact blackened-steel & brushed-brass ground-spike uplight housings tucked
     beside `Tree_Maple_SW_Low`, `Tree_Maple_E_Accent`, `Tree_Pine_NW_Tall`, and
     the NE corner of `deckEast`, anchored down to `Y <= 0.0` with flush terrain
     collars seated at yard elevation `gy` and barrels aimed toward their targets.

3. Architectural Steel Gravel Edging Strips (`CD_30_Steel_Edging_Uplights`):
   - Four crisp L-shaped blackened-steel perimeter corner frames inside the plinth
     coping curb (`NW`, `NE`, `SW`, `SE`) plus three terrain-following planting-bed
     and perimeter continuation strips completely clear of existing `Yard_Bed_Edging`,
     walkways, drainage basins, and bollards.

Coordinate contract (from `cabin_layout.json`):
  Three.js (+X right, +Y up, +Z front) -> Blender (+X right, -Z back, +Z up):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public interface:
    def build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Dict, List, Sequence, Tuple

import bmesh
import bpy
from mathutils import Matrix, Vector


# ---------------------------------------------------------------------------
# Spatial & Material Contracts
# ---------------------------------------------------------------------------

SAFE_BOUND_X = 7.75
SAFE_BOUND_Z = 7.25

TRIS_MIN = 350
TRIS_MAX = 650

# Fallback PBR specs matching `build_shell.py` & `build_landscape.py`
# Strictly Principled BSDF with Coat Weight=0.0, Sheen Weight=0.0, Specular IOR Level=0.5
_FALLBACK_MATERIAL_SPECS: Dict[str, Tuple[str, float, float]] = {
    "Mat_Basalt_Stone": ("#1b1e23", 0.84, 0.0),
    "Mat_Basalt_Charcoal": ("#101216", 0.85, 0.0),
    "Mat_Basalt_Flagstone": ("#232832", 0.54, 0.0),
    "Mat_Garden_Edging": ("#16191f", 0.42, 0.78),
    "Mat_Anodized_Dark": ("#17181b", 0.28, 0.88),
    "Mat_Brushed_Brass": ("#c99b56", 0.24, 0.92),
}

_UV_SCALE_BY_MAT: Dict[str, float] = {
    "Mat_Basalt_Stone": 0.70,
    "Mat_Basalt_Charcoal": 0.70,
    "Mat_Basalt_Flagstone": 0.78,
    "Mat_Garden_Edging": 1.60,
    "Mat_Anodized_Dark": 1.60,
    "Mat_Brushed_Brass": 1.60,
}


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Helpers
# ---------------------------------------------------------------------------

def t2b(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def b2t(vec: Sequence[float]) -> Tuple[float, float, float]:
    """Convert Blender (x, y, z) back to canonical Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _srgb_channel_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_str: str, alpha: float = 1.0) -> Tuple[float, float, float, float]:
    s = hex_str.strip().lstrip("#")
    return (
        _srgb_channel_to_linear(int(s[0:2], 16) / 255.0),
        _srgb_channel_to_linear(int(s[2:4], 16) / 255.0),
        _srgb_channel_to_linear(int(s[4:6], 16) / 255.0),
        float(alpha),
    )


def _get_or_create_material(
    name: str,
    materials: Dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse an existing scene material by exact name, or build a lean Principled BSDF fallback."""
    if isinstance(materials, dict):
        mat = materials.get(name)
        if mat is not None:
            return mat
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic = _FALLBACK_MATERIAL_SPECS.get(name, ("#232832", 0.70, 0.0))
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
# Deterministic Yard Elevation Query (mirrors `build_landscape._make_yard_height_fn`)
# ---------------------------------------------------------------------------

def _smoothstep(edge0: float, edge1: float, x: float) -> float:
    if edge1 <= edge0:
        return 1.0 if x >= edge1 else 0.0
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def _box_distance_xz(x: float, z: float, min_x: float, max_x: float, min_z: float, max_z: float) -> float:
    dx = max(min_x - x, 0.0, x - max_x)
    dz = max(min_z - z, 0.0, z - max_z)
    return math.hypot(dx, dz)


def _segment_distance_xz(x: float, z: float, x0: float, z0: float, x1: float, z1: float) -> float:
    vx, vz = x1 - x0, z1 - z0
    l2 = vx * vx + vz * vz
    if l2 < 1e-8:
        return math.hypot(x - x0, z - z0)
    t = max(0.0, min(1.0, ((x - x0) * vx + (z - z0) * vz) / l2))
    return math.hypot(x - (x0 + vx * t), z - (z0 + vz * t))


def _make_yard_height_fn(layout: dict):
    """Replicate deterministic terrain elevation y(x, z) matching `Yard_Ground_Terrain`."""
    arch = layout.get("architecture", {}) if isinstance(layout, dict) else {}
    trees = arch.get("trees", [])
    shrubs = arch.get("shrubs", [])
    bollards = arch.get("gardenBollards", [])
    plinth_box = arch.get("plinth", {}).get(
        "yardGravelBox",
        {"min": [-7.85, -0.02, -7.35], "max": [7.85, 0.0, 7.35]},
    )
    x_lim = min(abs(float(plinth_box["min"][0])), abs(float(plinth_box["max"][0]))) - 0.02
    z_lim = min(abs(float(plinth_box["min"][2])), abs(float(plinth_box["max"][2]))) - 0.02

    extra_berms = (
        (-6.2, 5.6, 1.15, 0.115),
        (5.8, 6.1, 1.15, 0.095),
        (6.8, 5.6, 1.00, 0.088),
        (-6.6, 1.8, 1.10, 0.105),
        (-6.4, -3.2, 1.25, 0.125),
        (0.0, -5.9, 1.65, 0.125),
        (4.4, -5.8, 1.35, 0.115),
        (6.8, -3.6, 1.20, 0.115),
        (6.8, 0.0, 1.00, 0.080),
    )
    hard_footprints = (
        (-4.42, 4.42, -3.22, 2.22),
        (-4.82, 5.62, 2.18, 4.82),
        (4.38, 5.62, -2.42, 2.22),
        (-3.22, 3.82, 4.78, 6.22),
    )
    flat_walk_zones = (
        (-3.55, 4.25, 6.15, 7.28),
        (-5.25, -4.40, -0.10, 4.90),
        (5.55, 6.20, -1.20, 5.10),
    )
    drainage_swales = (
        (4.52, -3.32, 5.18, -3.96, 0.34, 0.020),
        (-4.52, -0.24, -5.22, -0.64, 0.30, 0.018),
    )

    def yard_y(x: float, z: float) -> float:
        min_hard_d = min(_box_distance_xz(x, z, *b) for b in hard_footprints)
        if min_hard_d <= 0.0:
            return -0.012

        damp = _smoothstep(0.0, 0.45, min_hard_d)
        edge_margin = min(x_lim - abs(x), z_lim - abs(z))
        damp *= _smoothstep(0.0, 0.38, edge_margin)
        min_walk_d = min(_box_distance_xz(x, z, *b) for b in flat_walk_zones)
        damp *= 0.10 + 0.90 * _smoothstep(0.0, 0.55, min_walk_d)

        for bol in bollards:
            bx, _, bz = bol["position"]
            bd = math.hypot(x - bx, z - bz)
            if bd < 0.78:
                damp *= 0.14 + 0.86 * _smoothstep(0.28, 0.78, bd)

        mound = 0.0
        for tr in trees:
            tx, _, tz = tr["position"]
            r2 = (x - tx) ** 2 + (z - tz) ** 2
            mound = max(mound, 0.135 * math.exp(-r2 / (2.0 * 1.15 * 1.15)))

        for sh in shrubs:
            sx, _, sz = sh["position"]
            sig = max(0.62, float(sh["radius"]) * 1.05)
            r2 = (x - sx) ** 2 + (z - sz) ** 2
            mound = max(mound, 0.105 * math.exp(-r2 / (2.0 * sig * sig)))

        for bx, bz, sig, amp in extra_berms:
            r2 = (x - bx) ** 2 + (z - bz) ** 2
            mound = max(mound, amp * math.exp(-r2 / (2.0 * sig * sig)))

        ripple = 0.012 * (math.sin(x * 1.05 + z * 0.60) * math.cos(z * 1.10 - x * 0.45) + 0.5)
        raw_h = min(0.14, (mound + max(0.0, ripple) * 0.48) * damp)

        swale_cut = 0.0
        for sx0, sz0, sx1, sz1, sw_r, sw_depth in drainage_swales:
            sd = _segment_distance_xz(x, z, sx0, sz0, sx1, sz1)
            if sd < sw_r:
                swale_cut = max(swale_cut, sw_depth * (1.0 - _smoothstep(0.0, sw_r, sd)))

        return max(-0.014, 0.004 + raw_h - swale_cut)

    return yard_y


# ---------------------------------------------------------------------------
# Watertight Low-Poly BMesh Geometry Helpers
# ---------------------------------------------------------------------------

def _apply_metric_box_uv(mesh: bpy.types.Mesh, default_scale: float = 0.75) -> None:
    """Assign world-space metric box-projected UVs into `UVMap`."""
    uv_layer = mesh.uv_layers.get("UVMap")
    if uv_layer is None:
        uv_layer = mesh.uv_layers.new(name="UVMap")
    mat_scales = [
        _UV_SCALE_BY_MAT.get(m.name if m is not None else "", default_scale)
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
            uv_layer.data[li].uv = (float(u), float(v))
    mesh.uv_layers[0].name = "UVMap"
    mesh.uv_layers.active = mesh.uv_layers[0]
    mesh.uv_layers[0].active_render = True


def _finalize_mesh_object(
    name: str,
    bm: bmesh.types.BMesh,
    parent_empty: bpy.types.Object,
    materials: Sequence[bpy.types.Material],
) -> bpy.types.Object:
    """Fix outward normals, strip COLOR_0, generate metric UVMap, and parent to Cabin_Static."""
    if len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)

    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[0])

    _apply_metric_box_uv(mesh)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    scene_col = bpy.context.scene.collection
    if obj.name not in scene_col.objects:
        scene_col.objects.link(obj)
    obj.parent = parent_empty
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


def _add_rect_ring_t(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    y: float,
    z0: float,
    z1: float,
) -> Tuple[bmesh.types.BMVert, bmesh.types.BMVert, bmesh.types.BMVert, bmesh.types.BMVert]:
    """Create 4 CCW vertices in Three.js XZ plane at elevation y."""
    return (
        bm.verts.new(t2b(x0, y, z0)),
        bm.verts.new(t2b(x1, y, z0)),
        bm.verts.new(t2b(x1, y, z1)),
        bm.verts.new(t2b(x0, y, z1)),
    )


def _connect_closed_rings(
    bm: bmesh.types.BMesh,
    rings: Sequence[Sequence[bmesh.types.BMVert]],
    band_mats: Sequence[int],
    cap_bottom_mat: int,
    cap_top_mat: int,
    smooth_bands: Sequence[bool] | None = None,
) -> None:
    """Connect closed planar rings into a watertight solid with per-band materials."""
    n = len(rings[0])
    new_faces: List[bmesh.types.BMFace] = []
    f_bot = bm.faces.new(list(reversed(rings[0])))
    f_bot.material_index = cap_bottom_mat
    new_faces.append(f_bot)

    for bi in range(len(rings) - 1):
        r0 = rings[bi]
        r1 = rings[bi + 1]
        midx = band_mats[bi]
        sm = smooth_bands[bi] if smooth_bands is not None else False
        for k in range(n):
            kn = (k + 1) % n
            f = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
            f.material_index = midx
            f.smooth = sm
            new_faces.append(f)

    f_top = bm.faces.new(list(rings[-1]))
    f_top.material_index = cap_top_mat
    new_faces.append(f_top)
    bmesh.ops.recalc_face_normals(bm, faces=new_faces)


def _add_dressed_basalt_stone_t(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    y_bot: float,
    y_top: float,
    z0: float,
    z1: float,
    mat_idx: int,
    bevel_in: float = 0.009,
    bevel_h: float = 0.008,
) -> None:
    """Append a 20-tri watertight beveled dressed basalt curb/bridge stone."""
    r0 = _add_rect_ring_t(bm, x0, x1, y_bot, z0, z1)
    r1 = _add_rect_ring_t(bm, x0, x1, y_top - bevel_h, z0, z1)
    r2 = _add_rect_ring_t(bm, x0 + bevel_in, x1 - bevel_in, y_top, z0 + bevel_in, z1 - bevel_in)
    _connect_closed_rings(
        bm,
        rings=(r0, r1, r2),
        band_mats=(mat_idx, mat_idx),
        cap_bottom_mat=mat_idx,
        cap_top_mat=mat_idx,
    )


def _add_stepped_reveal_curb_t(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    y_bot: float,
    y_reveal_top: float,
    y_top: float,
    z0: float,
    z1: float,
    mat_reveal: int,
    mat_cap: int,
    reveal_inset: float = 0.008,
    bevel_in: float = 0.009,
    bevel_h: float = 0.008,
) -> None:
    """Append a 36-tri watertight 2-tier dressed basalt curb with recessed charcoal reveal."""
    r0 = _add_rect_ring_t(bm, x0 + reveal_inset, x1 - reveal_inset, y_bot, z0 + reveal_inset, z1 - reveal_inset)
    r1 = _add_rect_ring_t(bm, x0 + reveal_inset, x1 - reveal_inset, y_reveal_top, z0 + reveal_inset, z1 - reveal_inset)
    r2 = _add_rect_ring_t(bm, x0, x1, y_reveal_top + 0.002, z0, z1)
    r3 = _add_rect_ring_t(bm, x0, x1, y_top - bevel_h, z0, z1)
    r4 = _add_rect_ring_t(bm, x0 + bevel_in, x1 - bevel_in, y_top, z0 + bevel_in, z1 - bevel_in)
    _connect_closed_rings(
        bm,
        rings=(r0, r1, r2, r3, r4),
        band_mats=(mat_reveal, mat_cap, mat_cap, mat_cap),
        cap_bottom_mat=mat_reveal,
        cap_top_mat=mat_cap,
    )


def _add_oriented_box_t(
    bm: bmesh.types.BMesh,
    center_t: Tuple[float, float, float],
    size_t: Tuple[float, float, float],
    yaw_rad: float,
    mat_idx: int,
) -> None:
    """Append a 12-tri watertight box oriented around Three.js +Y (Blender +Z)."""
    cx, cy, cz = center_t
    hx, hy, hz = 0.5 * size_t[0], 0.5 * size_t[1], 0.5 * size_t[2]
    ca, sa = math.cos(yaw_rad), math.sin(yaw_rad)

    def pt(lx: float, ly: float, lz: float) -> bmesh.types.BMVert:
        wx = cx + lx * ca - lz * sa
        wz = cz + lx * sa + lz * ca
        return bm.verts.new(t2b(wx, cy + ly, wz))

    r_bot = (pt(-hx, -hy, -hz), pt(hx, -hy, -hz), pt(hx, -hy, hz), pt(-hx, -hy, hz))
    r_top = (pt(-hx, hy, -hz), pt(hx, hy, -hz), pt(hx, hy, hz), pt(-hx, hy, hz))
    _connect_closed_rings(bm, (r_bot, r_top), (mat_idx,), mat_idx, mat_idx)


def _add_ground_spike_uplight_t(
    bm: bmesh.types.BMesh,
    pos_xz: Tuple[float, float],
    target_xz: Tuple[float, float],
    gy: float,
    mat_dark: int,
    mat_brass: int,
    mat_lens: int,
) -> None:
    """Build an 80-tri blackened-steel & brushed-brass ground-spike architectural uplight."""
    px, pz = pos_xz
    tx, tz = target_xz
    dx, dz = tx - px, tz - pz
    yaw = math.atan2(dz, dx)

    # 1. Tapered 4-sided ground spike extending cleanly down below Y=0.0 (12 tris)
    y_spike_bot = min(-0.006, gy - 0.024)
    y_spike_top = gy + 0.003
    r_sb = 0.006
    r_st = 0.015
    ca, sa = math.cos(yaw), math.sin(yaw)

    def _sq_ring(y_val: float, rad: float) -> Tuple[bmesh.types.BMVert, ...]:
        pts = [(-rad, -rad), (rad, -rad), (rad, rad), (-rad, rad)]
        return tuple(bm.verts.new(t2b(px + ux * ca - uz * sa, y_val, pz + ux * sa + uz * ca)) for ux, uz in pts)

    _connect_closed_rings(
        bm,
        (_sq_ring(y_spike_bot, r_sb), _sq_ring(y_spike_top, r_st)),
        (mat_dark,),
        mat_dark,
        mat_dark,
    )

    # 2. Square blackened-steel ground collar flange seated flush on terrain surface `gy` (12 tris)
    _add_oriented_box_t(
        bm,
        center_t=(px, gy + 0.004, pz),
        size_t=(0.068, 0.012, 0.068),
        yaw_rad=yaw,
        mat_idx=mat_dark,
    )

    # 3. Compact angled mounting yoke neck (12 tris)
    _add_oriented_box_t(
        bm,
        center_t=(px, gy + 0.032, pz),
        size_t=(0.020, 0.044, 0.018),
        yaw_rad=yaw,
        mat_idx=mat_dark,
    )

    # 4. 8-sided cylindrical uplight barrel + machined brushed-brass bezel + dark lens (44 tris)
    pivot_bl = t2b(px, gy + 0.056, pz)
    dir_bl = (t2b(tx, gy + 0.68, tz) - t2b(px, gy + 0.056, pz)).normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(dir_bl.z) < 0.95 else Vector((1.0, 0.0, 0.0))
    u_vec = ref.cross(dir_bl).normalized()
    v_vec = dir_bl.cross(u_vec).normalized()

    barrel_specs = (
        (-0.030, 0.025),  # rear blackened-steel housing end
        (0.022, 0.028),   # front of steel barrel
        (0.036, 0.031),   # machined brushed-brass bezel rim
    )
    rings: List[List[bmesh.types.BMVert]] = []
    segs = 8
    for axial, rad in barrel_specs:
        c = pivot_bl + dir_bl * axial
        ring: List[bmesh.types.BMVert] = []
        for k in range(segs):
            ang = (k / segs) * math.tau
            pt = c + u_vec * (math.cos(ang) * rad) + v_vec * (math.sin(ang) * rad)
            ring.append(bm.verts.new(pt))
        rings.append(ring)

    _connect_closed_rings(
        bm,
        rings=rings,
        band_mats=(mat_dark, mat_brass),
        cap_bottom_mat=mat_dark,
        cap_top_mat=mat_lens,
        smooth_bands=(True, True),
    )


def _add_steel_edging_polyline_t(
    bm: bmesh.types.BMesh,
    pts_xz: Sequence[Tuple[float, float]],
    yard_y,
    mat_idx: int,
    thick: float = 0.011,
    height: float = 0.032,
    max_seg_len: float = 1.25,
) -> None:
    """Append a continuous watertight steel edging strip following terrain elevation `yard_y`."""
    sampled: List[Tuple[float, float]] = []
    for i in range(len(pts_xz) - 1):
        x0, z0 = pts_xz[i]
        x1, z1 = pts_xz[i + 1]
        seg_len = math.hypot(x1 - x0, z1 - z0)
        n_sub = max(1, int(math.ceil(seg_len / max_seg_len)))
        for s in range(n_sub):
            t = s / float(n_sub)
            sampled.append((x0 + (x1 - x0) * t, z0 + (z1 - z0) * t))
    sampled.append(pts_xz[-1])

    half_t = 0.5 * thick
    rings: List[Tuple[bmesh.types.BMVert, ...]] = []
    n_pts = len(sampled)
    for i, (px, pz) in enumerate(sampled):
        if i == 0:
            tx, tz = sampled[1][0] - px, sampled[1][1] - pz
        elif i == n_pts - 1:
            tx, tz = px - sampled[i - 1][0], pz - sampled[i - 1][1]
        else:
            tx0, tz0 = px - sampled[i - 1][0], pz - sampled[i - 1][1]
            tx1, tz1 = sampled[i + 1][0] - px, sampled[i + 1][1] - pz
            l0 = max(1e-6, math.hypot(tx0, tz0))
            l1 = max(1e-6, math.hypot(tx1, tz1))
            tx, tz = tx0 / l0 + tx1 / l1, tz0 / l0 + tz1 / l1

        t_len = max(1e-6, math.hypot(tx, tz))
        ux, uz = tx / t_len, tz / t_len
        nx, nz = -uz, ux
        # Scale miter offset gently at 90-degree corners so strip keeps uniform wall thickness
        if 0 < i < n_pts - 1:
            tx0, tz0 = px - sampled[i - 1][0], pz - sampled[i - 1][1]
            l0 = max(1e-6, math.hypot(tx0, tz0))
            dot_n = max(0.5, abs(nx * (-tz0 / l0) + nz * (tx0 / l0)))
            scale = min(1.5, 1.0 / dot_n)
        else:
            scale = 1.0

        off_x, off_z = nx * half_t * scale, nz * half_t * scale
        gy = yard_y(px, pz)
        y_bot = min(-0.004, gy - 0.012)
        y_top = gy + height
        v_bl = bm.verts.new(t2b(px - off_x, y_bot, pz - off_z))
        v_br = bm.verts.new(t2b(px + off_x, y_bot, pz + off_z))
        v_tr = bm.verts.new(t2b(px + off_x, y_top, pz + off_z))
        v_tl = bm.verts.new(t2b(px - off_x, y_top, pz - off_z))
        rings.append((v_bl, v_br, v_tr, v_tl))

    _connect_closed_rings(
        bm,
        rings=rings,
        band_mats=[mat_idx] * (len(rings) - 1),
        cap_bottom_mat=mat_idx,
        cap_top_mat=mat_idx,
    )


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------

def build_detail(
    layout: dict,
    groups: dict,
    materials: dict | None = None,
) -> dict:
    """Build Nordic cabin yard curb stones, 4 ground-spike uplights & steel edging strips."""
    cabin_static = groups.get("Cabin_Static") if isinstance(groups, dict) else None
    if cabin_static is None:
        cabin_static = bpy.data.objects.get("Cabin_Static")
    if cabin_static is None:
        cabin_static = bpy.data.objects.new("Cabin_Static", None)
        cabin_static.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(cabin_static)
        if isinstance(groups, dict):
            groups["Cabin_Static"] = cabin_static

    yard_y = _make_yard_height_fn(layout)

    mat_stone = _get_or_create_material("Mat_Basalt_Stone", materials)
    mat_charcoal = _get_or_create_material("Mat_Basalt_Charcoal", materials)
    mat_flagstone = _get_or_create_material("Mat_Basalt_Flagstone", materials)
    mat_edging = _get_or_create_material("Mat_Garden_Edging", materials)
    mat_dark = _get_or_create_material("Mat_Anodized_Dark", materials)
    mat_brass = _get_or_create_material("Mat_Brushed_Brass", materials)

    # -----------------------------------------------------------------------
    # 1. Dressed Basalt Curb & Bridge Border Stones (`CD_30_Basalt_Yard_Curbs`)
    # -----------------------------------------------------------------------
    bm_curbs = bmesh.new()
    # Slots: 0 = Mat_Basalt_Stone, 1 = Mat_Basalt_Charcoal, 2 = Mat_Basalt_Flagstone

    # 1a. Stepped reveal-plinth basalt cheek curb flanking CD_27 SE lower drainage channel (36 tris)
    gy_cheek = yard_y(4.04, 5.87)
    _add_stepped_reveal_curb_t(
        bm_curbs,
        x0=3.975,
        x1=4.105,
        y_bot=min(-0.005, gy_cheek - 0.012),
        y_reveal_top=max(0.014, gy_cheek + 0.008),
        y_top=gy_cheek + 0.048,
        z0=5.62,
        z1=6.12,
        mat_reveal=1,
        mat_cap=0,
    )

    # 1b. Dressed basalt border & bridge stones flanking SE/SW front apron & east path gap (6 x 20 = 120 tris)
    stone_specs: Tuple[Tuple[float, float, float, float, float, int], ...] = (
        # (x0, x1, z0, z1, height_above_gy, mat_slot)
        (3.88, 4.00, 6.30, 6.68, 0.042, 0),    # SE flagstone bridge curb (between Slab 03 & Slab 09)
        (3.97, 4.10, 6.82, 7.13, 0.042, 0),    # SE courtyard outer border curb (east of Slab 08)
        (-3.23, -3.09, 6.29, 6.69, 0.042, 0),  # SW courtyard border curb north (west of Slab 00)
        (-3.36, -3.24, 6.82, 7.13, 0.042, 0),  # SW courtyard border curb south (west of Slab 04)
        (5.68, 6.05, 3.02, 3.52, 0.032, 2),    # East path bridge stone south (north of Slab 12)
        (5.66, 5.98, 2.38, 2.88, 0.032, 2),    # East path bridge stone north (west of Bollard_05)
    )
    for x0, x1, z0, z1, h_above, m_slot in stone_specs:
        gy_s = yard_y(0.5 * (x0 + x1), 0.5 * (z0 + z1))
        _add_dressed_basalt_stone_t(
            bm_curbs,
            x0=x0,
            x1=x1,
            y_bot=min(-0.005, gy_s - 0.012),
            y_top=gy_s + h_above,
            z0=z0,
            z1=z1,
            mat_idx=m_slot,
        )

    curbs_obj = _finalize_mesh_object(
        name="CD_30_Basalt_Yard_Curbs",
        bm=bm_curbs,
        parent_empty=cabin_static,
        materials=(mat_stone, mat_charcoal, mat_flagstone),
    )

    # -----------------------------------------------------------------------
    # 2. 4 Ground-Spike Uplight Housings & Steel Edging (`CD_30_Steel_Edging_Uplights`)
    # -----------------------------------------------------------------------
    bm_hw = bmesh.new()
    # Slots: 0 = Mat_Anodized_Dark, 1 = Mat_Brushed_Brass, 2 = Mat_Garden_Edging, 3 = Mat_Basalt_Charcoal

    # 2a. Four architectural uplight housings beside specimen trees & east deck corner (4 x 80 = 320 tris)
    uplight_specs: Tuple[Tuple[Tuple[float, float], Tuple[float, float]], ...] = (
        ((-5.60, 3.72), (-6.25, 3.60)),    # Tree_Maple_SW_Low
        ((5.82, -2.02), (6.45, -2.10)),    # Tree_Maple_E_Accent
        ((-6.18, -4.44), (-6.35, -5.20)),  # Tree_Pine_NW_Tall
        ((5.42, -2.64), (5.48, -2.30)),    # East deck NE corner
    )
    for pos_xz, target_xz in uplight_specs:
        gy_u = yard_y(pos_xz[0], pos_xz[1])
        _add_ground_spike_uplight_t(
            bm_hw,
            pos_xz=pos_xz,
            target_xz=target_xz,
            gy=gy_u,
            mat_dark=0,
            mat_brass=1,
            mat_lens=3,
        )

    # 2b. Crisp architectural blackened-steel gravel corner frames & unframed bed strips (124 tris)
    edging_runs: Tuple[Tuple[List[Tuple[float, float]], float], ...] = (
        # Four gravel perimeter corner L-frames strictly inside X[-7.75..7.75], Z[-7.25..7.25] (4 x 20 = 80 tris)
        ([(-6.60, -7.10), (-7.60, -7.10), (-7.60, -6.10)], 1.20),  # NW gravel corner
        ([(6.60, -7.10), (7.60, -7.10), (7.60, -6.10)], 1.20),    # NE gravel corner
        ([(-6.60, 7.10), (-7.60, 7.10), (-7.60, 6.10)], 1.20),    # SW gravel corner
        ([(6.60, 7.10), (7.60, 7.10), (7.60, 6.10)], 1.20),      # SE gravel corner
        # Three planting-bed & north-margin steel edging continuations clear of Yard_Bed_Edging (20 + 12 + 12 = 44 tris)
        ([(-5.20, -3.55), (-5.20, -2.02)], 0.90),                 # West woodland gap clear of Bollard_08
        ([(5.86, -3.38), (5.86, -2.62)], 1.00),                   # NE maple bed border
        ([(-1.05, -7.10), (1.05, -7.10)], 2.50),                  # North center gravel perimeter border
    )
    for pts_xz, max_seg in edging_runs:
        _add_steel_edging_polyline_t(
            bm_hw,
            pts_xz=pts_xz,
            yard_y=yard_y,
            mat_idx=2,
            thick=0.011,
            height=0.032,
            max_seg_len=max_seg,
        )

    hw_obj = _finalize_mesh_object(
        name="CD_30_Steel_Edging_Uplights",
        bm=bm_hw,
        parent_empty=cabin_static,
        materials=(mat_dark, mat_brass, mat_edging, mat_charcoal),
    )

    created_objs = (curbs_obj, hw_obj)
    total_tris = sum(
        sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        for obj in created_objs
    )
    used_mats = sorted({
        m.name
        for obj in created_objs
        for m in obj.data.materials
        if m is not None
    })

    return {
        "module": "cd_30_cabin_yard_edge",
        "objects": [obj.name for obj in created_objs],
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Test Verification
# ---------------------------------------------------------------------------

def _run_self_test() -> None:
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    layout = json.loads(layout_path.read_text(encoding="utf-8")) if layout_path.exists() else {}

    bpy.ops.wm.read_factory_settings(use_empty=True)

    cabin_static = bpy.data.objects.new("Cabin_Static", None)
    cabin_static.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(cabin_static)
    groups: Dict[str, bpy.types.Object] = {"Cabin_Static": cabin_static}

    result = build_detail(layout, groups)
    bpy.context.view_layer.update()

    assert result["module"] == "cd_30_cabin_yard_edge", f"Unexpected module: {result['module']}"
    obj_names = result["objects"]
    assert 1 <= len(obj_names) <= 2, f"Expected 1-2 objects, got {len(obj_names)}: {obj_names}"

    total_tris = 0
    all_tx: List[float] = []
    all_ty: List[float] = []
    all_tz: List[float] = []

    for name in obj_names:
        assert name.startswith("CD_30_"), f"Invalid object name prefix: {name}"
        obj = bpy.data.objects.get(name)
        assert obj is not None, f"Missing created object: {name}"
        assert obj.parent is cabin_static, f"{name} is not parented to Cabin_Static"
        assert obj.type == "MESH" and obj.data is not None

        mesh = obj.data
        assert len(mesh.uv_layers) >= 1 and mesh.uv_layers[0].name == "UVMap", f"{name} missing UVMap"
        assert len(mesh.color_attributes) == 0, f"{name} must not have COLOR_0 attributes"

        # Verify finite UVs
        for uv_item in mesh.uv_layers[0].data:
            assert math.isfinite(uv_item.uv.x) and math.isfinite(uv_item.uv.y), f"{name} has non-finite UV"

        # Verify watertight manifold & outward normals
        bm_chk = bmesh.new()
        bm_chk.from_mesh(mesh)
        non_manifold = sum(1 for e in bm_chk.edges if not e.is_manifold)
        vol = bm_chk.calc_volume(signed=True)
        bm_chk.free()
        assert non_manifold == 0, f"{name} has {non_manifold} non-manifold edges"
        assert vol > 0.0, f"{name} has inverted normals (signed volume={vol:.6f})"

        tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
        total_tris += tris

        mw = obj.matrix_world
        for v in mesh.vertices:
            assert all(math.isfinite(c) for c in v.co), f"{name} has NaN/Inf vertex"
            tx, ty, tz = b2t(mw @ v.co)
            all_tx.append(tx)
            all_ty.append(ty)
            all_tz.append(tz)
            assert -SAFE_BOUND_X <= tx <= SAFE_BOUND_X, f"{name} X={tx:.3f} out of [-{SAFE_BOUND_X}, {SAFE_BOUND_X}]"
            assert -SAFE_BOUND_Z <= tz <= SAFE_BOUND_Z, f"{name} Z={tz:.3f} out of [-{SAFE_BOUND_Z}, {SAFE_BOUND_Z}]"
            assert -0.05 <= ty <= 0.40, f"{name} Y={ty:.3f} out of expected yard height range"

        print(f"  - {name:30s}: {tris:4d} tris | vol={vol:.5f} | non_manifold={non_manifold}")

    assert result["triangles"] == total_tris, "Returned triangles mismatch"
    assert TRIS_MIN <= total_tris <= TRIS_MAX, f"Total tris {total_tris} outside [{TRIS_MIN}, {TRIS_MAX}]"

    # Verify standalone fallback materials use pure Principled BSDF with Coat=0, Sheen=0, Specular IOR Level=0.5
    for mat_name in result["materials"]:
        mat = bpy.data.materials.get(mat_name)
        assert mat is not None and mat.node_tree is not None, f"Missing material {mat_name}"
        bsdfs = [n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"]
        assert len(bsdfs) == 1, f"{mat_name} must use single Principled BSDF"
        bsdf = bsdfs[0]
        if "Coat Weight" in bsdf.inputs:
            assert abs(bsdf.inputs["Coat Weight"].default_value) <= 1e-5, f"{mat_name} Coat Weight != 0"
        if "Sheen Weight" in bsdf.inputs:
            assert abs(bsdf.inputs["Sheen Weight"].default_value) <= 1e-5, f"{mat_name} Sheen Weight != 0"
        if "Specular IOR Level" in bsdf.inputs:
            assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) <= 1e-5, f"{mat_name} Spec != 0.5"

    print(
        f"[cd_30_cabin_yard_edge] VERIFIED OK | total_tris={total_tris} | "
        f"materials={result['materials']} | "
        f"Three X[{min(all_tx):.2f}..{max(all_tx):.2f}] "
        f"Y[{min(all_ty):.3f}..{max(all_ty):.3f}] "
        f"Z[{min(all_tz):.2f}..{max(all_tz):.2f}]"
    )


if __name__ == "__main__":
    _run_self_test()
