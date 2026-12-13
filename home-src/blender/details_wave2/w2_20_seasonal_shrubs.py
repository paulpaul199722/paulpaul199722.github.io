"""Wave 2 Detail 20: Kyoto Four-Season Flowering Shrubs — Ajisai & Tsubaki (`w2_20_seasonal_shrubs.py`).

Sculpts six seasonal Kyoto garden shrub clusters placed in verified open perimeter
garden beds outside the central Nordic Cabin cutout (`X[-8.15..8.15], Z[-7.65..7.65]`)
and strictly inside the estate envelope (`X[-17.4..17.4], Z[-16.4..16.4]`), clear of
all stepping stones, perimeter boulders, lanterns, trees, water basins, and Wave 2 neighbors:

  1. Three Kyoto Hydrangea (`Ajisai`) shrubs — plump multi-ring broadleaf dome
     clusters crowned with faceted spherical hydrangea flower heads in lotus-pink
     (`Mat_JP_Lotus_Pink`) and pale-cream (`Mat_JP_Vending_Body`):
       - SW Torii Plaza garden bed   `(-10.80, ~0.009, +14.10)`
       - SE Koi Pond meadow border   `(+14.55, ~0.008,  +9.60)`
       - North Scenic Lawn border    `( -2.80, ~0.006, -10.60)`
  2. Three Kyoto Camellia (`Tsubaki`) shrubs — low velvet moss root collar cradling
     dense two-tier evergreen mounds with exposed dark woody stems dotted with 5-petal
     cupped vermilion (`Mat_JP_Vermilion_Lacquer`) and crimson (`Mat_JP_Cloth_Red`) blooms
     snapped cleanly onto the foliage surface via local BMesh BVH projection:
       - SE Courtyard border         `( +8.60, ~0.011, +12.95)`
       - NE Inari Shrine terrace     `(+14.95, +0.602, -13.32)` (grounded on `Y=0.60` terrace)
       - West Bamboo Grove border    `(-16.25, ~0.008,  +1.95)`

Outputs two clean closed-manifold meshes parented under `groups["Japan_Static"]`:
  - `W2_20_Shrub_Foliage` (foliage domes, moss collars, wooden stems & vermilion blooms)
  - `W2_20_Shrub_Blooms`  (faceted hydrangea flower heads & crimson camellia blooms)

Coordinate convention:
    Three.js (x, y, z) [+Y up, +X right, +Z front] -> Blender (x, -z, y) [+Z up].

Public contract:
    def build_detail(
        layout: dict,
        groups: dict,
        mats: dict | None = None,
    ) -> dict
"""

from __future__ import annotations

import json
import math
from collections import deque
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector
from mathutils.bvhtree import BVHTree

MODULE_NAME: str = "w2_20_seasonal_shrubs"

TRI_BUDGET_MIN: int = 350
TRI_BUDGET_MAX: int = 650

CABIN_CUTOUT_XZ: tuple[float, float, float, float] = (-8.15, 8.15, -7.65, 7.65)
ESTATE_BOUNDS_XZ: tuple[float, float, float, float] = (-17.4, 17.4, -16.4, 16.4)

ALLOWED_MATERIALS: frozenset[str] = frozenset(
    {
        "Mat_JP_Moss_Ground",
        "Mat_JP_Lotus_Green",
        "Mat_JP_Lotus_Pink",
        "Mat_JP_Vermilion_Lacquer",
        "Mat_JP_Cloth_Red",
        "Mat_JP_Vending_Body",
        "Mat_JP_Cedar_Dark_Tex",
    }
)

_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Lotus_Green": 1.00,
    "Mat_JP_Lotus_Pink": 1.00,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Cloth_Red": 1.00,
    "Mat_JP_Vending_Body": 1.00,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
}

# Lean Principled BSDF fallback palette (Coat=0.0, Sheen=0.0, Specular IOR=0.5)
_FALLBACK_MAT_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Moss_Ground": ("#3f5e2c", 0.90, 0.00),
    "Mat_JP_Lotus_Green": ("#386836", 0.58, 0.00),
    "Mat_JP_Lotus_Pink": ("#f0a6be", 0.54, 0.00),
    "Mat_JP_Vermilion_Lacquer": ("#b82e1f", 0.40, 0.04),
    "Mat_JP_Cloth_Red": ("#a82422", 0.90, 0.00),
    "Mat_JP_Vending_Body": ("#e6dfd2", 0.34, 0.15),
    "Mat_JP_Cedar_Dark_Tex": ("#524236", 0.66, 0.00),
}

_MAT_KEY_ALIASES: dict[str, tuple[str, ...]] = {
    "Mat_JP_Moss_Ground": ("moss_ground", "moss"),
    "Mat_JP_Lotus_Green": ("lotus_green",),
    "Mat_JP_Lotus_Pink": ("lotus_pink",),
    "Mat_JP_Vermilion_Lacquer": ("vermilion_lacquer", "vermilion"),
    "Mat_JP_Cloth_Red": ("cloth_red",),
    "Mat_JP_Vending_Body": ("vending_body",),
    "Mat_JP_Cedar_Dark_Tex": ("cedar_dark_tex", "cedar_dark"),
}

# (x, z, yaw_rad, scale, override_y, seed, cream_flags_for_3_heads)
_AJISAI_SPECS: tuple[tuple[float, float, float, float, float | None, int, tuple[bool, bool, bool]], ...] = (
    (-10.80, 14.10, 0.45, 1.00, None, 2001, (False, True, False)),
    (14.55, 9.60, 2.35, 0.94, None, 2003, (True, False, True)),
    (-2.80, -10.60, -1.55, 0.96, None, 2005, (False, False, True)),
)

# (x, z, yaw_rad, scale, override_y, seed)
_TSUBAKI_SPECS: tuple[tuple[float, float, float, float, float | None, int], ...] = (
    (8.60, 12.95, -0.60, 1.00, None, 2011),
    (14.95, -13.32, -2.35, 0.93, 0.602, 2013),
    (-16.25, 1.95, 0.15, 0.95, None, 2015),
)


# ---------------------------------------------------------------------------
# Coordinate, Ground Elevation & Noise Helpers
# ---------------------------------------------------------------------------


def _t2b_vec(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender Vector (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def _b2t(co: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to canonical Three.js (x, z, -y)."""
    return (float(co[0]), float(co[2]), -float(co[1]))


def _hash_float(seed: int) -> float:
    """Deterministic pseudo-random float in [0, 1)."""
    n = (seed * 1103515245 + 12345) & 0x7FFFFFFF
    n = ((n >> 16) ^ (n * 2654435761)) & 0x7FFFFFFF
    return (n % 1000003) / 1000003.0


def _organic_noise_3d(x: float, y: float, z: float, seed: float = 0.0) -> float:
    v1 = math.sin(x * 2.9 + seed * 1.3) * math.cos(y * 3.1 - seed * 0.9) * math.sin(z * 2.7 + 0.6)
    v2 = math.sin((x + y) * 4.7 - z * 3.5 + seed * 2.1) * 0.58
    v3 = math.cos((y - z) * 6.3 + x * 4.1 - seed * 1.7) * 0.36
    return (v1 + v2 + v3) / 1.94


def _eval_moss_ground_y(x: float, z: float) -> float:
    """Match build_japan_terrain.py `_build_mossy_ground` elevation at Three.js (x, z)."""
    near_cutout = abs(x) < 8.8 and abs(z) < 8.3
    near_landmark = (
        (abs(x + 4.2) < 3.4 and abs(z - 12.2) < 2.6)
        or (abs(x - 3.4) < 2.2 and abs(z - 10.6) < 2.2)
        or (abs(x + 11.8) < 2.4 and abs(z - 10.2) < 2.4)
        or (8.4 <= x <= 16.0 and -5.6 <= z <= 9.0)
        or (6.4 <= x <= 16.8 and -16.2 <= z <= -6.4)
        or (-15.8 <= x <= -9.4 and -13.6 <= z <= -8.0)
    )
    if near_cutout or near_landmark or abs(x) > 17.2 or abs(z) > 16.2:
        return 0.0
    n1 = _organic_noise_3d(x * 0.22, z * 0.22, 0.4, seed=11.3)
    n2 = _organic_noise_3d(x * 0.55, z * 0.55, 1.1, seed=27.9)
    y = 0.012 * (0.5 + 0.5 * n1) + 0.005 * n2
    return max(-0.004, min(0.016, y))


def _resolve_ground_y(x: float, z: float, override_y: float | None) -> float:
    """Return exact surface Three.js Y for ground beds or the elevated Inari terrace."""
    if override_y is not None:
        return float(override_y)
    return _eval_moss_ground_y(x, z)


# ---------------------------------------------------------------------------
# Material, Normal & Metric UV Helpers
# ---------------------------------------------------------------------------


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_str: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    s = hex_str.strip().lstrip("#")
    r = int(s[0:2], 16) / 255.0
    g = int(s[2:4], 16) / 255.0
    b = int(s[4:6], 16) / 255.0
    return (_srgb_to_linear(r), _srgb_to_linear(g), _srgb_to_linear(b), float(alpha))


def _get_or_create_material(
    name: str,
    passed_mats: dict[str, Any] | None,
) -> bpy.types.Material:
    """Reuse existing Mat_JP_* datablock or create a lean Principled BSDF fallback."""
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    if isinstance(passed_mats, dict):
        if isinstance(passed_mats.get(name), bpy.types.Material):
            return passed_mats[name]
        for alias in _MAT_KEY_ALIASES.get(name, ()):
            cand = passed_mats.get(alias)
            if isinstance(cand, bpy.types.Material):
                return cand

    hex_col, roughness, metallic = _FALLBACK_MAT_SPECS[name]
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


def _ensure_group(groups: dict[str, Any], name: str = "Japan_Static") -> bpy.types.Object:
    grp = groups.get(name) if isinstance(groups, dict) else None
    if grp is None:
        grp = bpy.data.objects.get(name)
    if grp is None:
        grp = bpy.data.objects.new(name, None)
        grp.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(grp)
        if isinstance(groups, dict):
            groups[name] = grp
    return grp


def _comp_signed_volume(faces: Sequence[bmesh.types.BMFace]) -> float:
    vol = 0.0
    for f in faces:
        verts = [v.co for v in f.verts]
        if len(verts) < 3:
            continue
        v0 = verts[0]
        for i in range(1, len(verts) - 1):
            vol += v0.dot(verts[i].cross(verts[i + 1])) / 6.0
    return vol


def _ensure_all_components_outward(bm: bmesh.types.BMesh) -> None:
    """Recalculate outward normals and guarantee positive signed volume per shell."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()

    visited: set[int] = set()
    for f in bm.faces:
        if f.index in visited:
            continue
        comp: list[bmesh.types.BMFace] = []
        queue: deque[bmesh.types.BMFace] = deque([f])
        visited.add(f.index)
        while queue:
            cur = queue.popleft()
            comp.append(cur)
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited:
                        visited.add(nf.index)
                        queue.append(nf)
        if _comp_signed_volume(comp) < -1e-9:
            bmesh.ops.reverse_faces(bm, faces=comp)
            bm.normal_update()


def _apply_metric_box_uv(bm: bmesh.types.BMesh, materials: Sequence[bpy.types.Material]) -> None:
    """Populate active `UVMap` (`UV0`) with world-space metric triplanar UVs."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    mat_scales = [
        _PBR_UV_SCALE.get(m.name if m is not None else "", 1.0)
        for m in materials
    ]
    for f in bm.faces:
        scale = mat_scales[f.material_index] if 0 <= f.material_index < len(mat_scales) else 1.0
        n = f.normal
        nx, ny, nz = abs(n.x), abs(n.y), abs(n.z)
        for lp in f.loops:
            co = lp.vert.co
            if nz >= nx and nz >= ny:
                u, v = co.x * scale, co.y * scale
            elif nx >= ny:
                u, v = co.y * scale, co.z * scale
            else:
                u, v = co.x * scale, co.z * scale
            lp[uv_layer].uv = (float(u), float(v))


def _finalize_mesh(
    name: str,
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    smooth_mat_indices: frozenset[int],
) -> bpy.types.Object:
    """Validate closed outward manifold, strip COLOR_0, write metric UVMap, and link."""
    _ensure_all_components_outward(bm)

    non_manifold = sum(1 for e in bm.edges if not e.is_manifold)
    if non_manifold > 0:
        raise RuntimeError(f"{name} has {non_manifold} non-manifold edge(s)")

    for col_layer in list(bm.loops.layers.color):
        bm.loops.layers.color.remove(col_layer)

    _apply_metric_box_uv(bm, materials)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])

    for mat in materials:
        mesh.materials.append(mat)
    for poly in mesh.polygons:
        poly.use_smooth = poly.material_index in smooth_mat_indices
    if len(mesh.uv_layers) > 0:
        mesh.uv_layers[0].name = "UVMap"
        mesh.uv_layers.active = mesh.uv_layers[0]
        mesh.uv_layers[0].active_render = True
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    col = bpy.context.scene.collection
    if obj.name not in col.objects:
        col.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# Botanical Closed-Manifold Geometry Primitives
# ---------------------------------------------------------------------------


def _append_closed_foliage_dome(
    bm: bmesh.types.BMesh,
    center_t: tuple[float, float, float],
    rx: float,
    rz: float,
    height: float,
    yaw: float,
    seed: int,
    *,
    n_sides: int,
    mat_idx: int,
    rings_profile: Sequence[tuple[float, float]] = ((0.86, 0.0), (1.00, 0.42), (0.68, 0.80)),
    skirt_drop: float = 0.025,
) -> list[bmesh.types.BMFace]:
    """Append a plump multi-ring closed foliage dome (`2 * len(rings_profile) * n_sides` tris).

    `rings_profile` entries are `(radius_frac, height_frac)` from base upward; a closed
    bottom cap at `-skirt_drop` and rounded crown apex at `height` seal the manifold.
    """
    cx, cy, cz = center_t
    cy_a, sy_a = math.cos(yaw), math.sin(yaw)
    phi1 = _hash_float(seed * 31 + 1) * math.tau
    phi2 = _hash_float(seed * 31 + 2) * math.tau
    apex_ox = (_hash_float(seed * 31 + 3) - 0.5) * rx * 0.14
    apex_oz = (_hash_float(seed * 31 + 4) - 0.5) * rz * 0.14

    def _local_to_bl(lx: float, ly: float, lz: float) -> Vector:
        wx = cx + lx * cy_a - lz * sy_a
        wz = cz + lx * sy_a + lz * cy_a
        return _t2b_vec(wx, cy + ly, wz)

    v_bot = bm.verts.new(_local_to_bl(0.0, -skirt_drop, 0.0))
    v_apex = bm.verts.new(_local_to_bl(apex_ox, height, apex_oz))

    rings: list[list[bmesh.types.BMVert]] = []
    for ri, (r_frac, h_frac) in enumerate(rings_profile):
        ring: list[bmesh.types.BMVert] = []
        ly = -skirt_drop if ri == 0 else height * h_frac
        shift_w = h_frac * 0.45
        for k in range(n_sides):
            ang_bl = math.tau * k / n_sides
            lobe = (
                1.0
                + 0.13 * math.sin(2.0 * ang_bl + phi1)
                + 0.07 * math.cos(3.0 * ang_bl + phi2)
            )
            dx_l = math.cos(ang_bl) * rx * r_frac * lobe + apex_ox * shift_w
            dz_l = -math.sin(ang_bl) * rz * r_frac * lobe + apex_oz * shift_w
            ly_j = ly + (0.014 * height * math.sin(2.0 * ang_bl + phi2) if ri > 0 else 0.0)
            ring.append(bm.verts.new(_local_to_bl(dx_l, ly_j, dz_l)))
        rings.append(ring)

    created: list[bmesh.types.BMFace] = []
    for k in range(n_sides):
        kn = (k + 1) % n_sides
        f_b = bm.faces.new((v_bot, rings[0][kn], rings[0][k]))
        f_b.material_index = mat_idx
        created.append(f_b)

    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for k in range(n_sides):
            kn = (k + 1) % n_sides
            f_q = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
            f_q.material_index = mat_idx
            created.append(f_q)

    r_top = rings[-1]
    for k in range(n_sides):
        kn = (k + 1) % n_sides
        f_t = bm.faces.new((r_top[k], r_top[kn], v_apex))
        f_t.material_index = mat_idx
        created.append(f_t)

    return created


def _append_woody_stem(
    bm: bmesh.types.BMesh,
    base_t: tuple[float, float, float],
    tip_t: tuple[float, float, float],
    r_base: float,
    r_tip: float,
    mat_idx: int,
    seed: int,
) -> None:
    """Append a closed 3-sided tapered woody shrub stem (`8` tris)."""
    p0 = _t2b_vec(*base_t)
    p1 = _t2b_vec(*tip_t)
    axis = (p1 - p0).normalized()
    ref = Vector((1.0, 0.0, 0.0)) if abs(axis.x) < 0.85 else Vector((0.0, 1.0, 0.0))
    u = axis.cross(ref).normalized()
    v = axis.cross(u).normalized()

    rot0 = _hash_float(seed * 13 + 1) * math.tau
    r0: list[bmesh.types.BMVert] = []
    r1: list[bmesh.types.BMVert] = []
    for k in range(3):
        ang = rot0 + math.tau * k / 3.0
        dir_v = u * math.cos(ang) + v * math.sin(ang)
        r0.append(bm.verts.new(p0 + dir_v * r_base))
        r1.append(bm.verts.new(p1 + dir_v * r_tip))

    bm.faces.new((r0[2], r0[1], r0[0])).material_index = mat_idx
    bm.faces.new((r1[0], r1[1], r1[2])).material_index = mat_idx
    for k in range(3):
        kn = (k + 1) % 3
        bm.faces.new((r0[k], r0[kn], r1[kn], r1[k])).material_index = mat_idx


def _append_hydrangea_globe(
    bm: bmesh.types.BMesh,
    center_bl: Vector,
    radius: float,
    yaw: float,
    mat_idx: int,
    seed: int,
) -> None:
    """Append a faceted spherical Ajisai hydrangea flower head (`20` tris icosahedron)."""
    rot_m = Euler(
        (0.18 * (_hash_float(seed + 1) - 0.5), 0.18 * (_hash_float(seed + 2) - 0.5), yaw),
        "XYZ",
    ).to_matrix()

    ret = bmesh.ops.create_icosphere(bm, subdivisions=0, radius=radius)
    verts: list[bmesh.types.BMVert] = list(ret["verts"])
    seen_faces: set[bmesh.types.BMFace] = set()
    for idx, v in enumerate(verts):
        jitter = 0.92 + 0.15 * _hash_float(seed * 41 + idx)
        lp = Vector((v.co.x * jitter, v.co.y * jitter, v.co.z * jitter * 0.88))
        v.co = center_bl + (rot_m @ lp)
        for f in v.link_faces:
            seen_faces.add(f)

    for f in seen_faces:
        f.material_index = mat_idx


def _append_camellia_bloom_bl(
    bm: bmesh.types.BMesh,
    surf_bl: Vector,
    normal_bl: Vector,
    radius: float,
    yaw: float,
    mat_idx: int,
    seed: int,
) -> None:
    """Append a closed 5-petal cupped Tsubaki camellia bloom (`10` tris) snapped to `surf_bl`."""
    n_bl = normal_bl.normalized()
    if n_bl.z < 0.20:
        n_bl = (n_bl + Vector((0.0, 0.0, 0.35))).normalized()

    ref = Vector((1.0, 0.0, 0.0)) if abs(n_bl.x) < 0.85 else Vector((0.0, 1.0, 0.0))
    u_ax = n_bl.cross(ref).normalized()
    v_ax = n_bl.cross(u_ax).normalized()

    # Anchor calyx 2.2cm inside the foliage dome while petals flare cleanly proud of surface.
    v_bot = bm.verts.new(surf_bl - n_bl * 0.022)
    v_cup = bm.verts.new(surf_bl + n_bl * 0.010)

    rim: list[bmesh.types.BMVert] = []
    for k in range(5):
        ang = yaw + math.tau * k / 5.0
        petal_r = radius * (0.94 + 0.12 * _hash_float(seed * 29 + k))
        petal_lift = 0.024 + 0.006 * ((k % 2) * 2 - 1)
        pt = surf_bl + (u_ax * math.cos(ang) + v_ax * math.sin(ang)) * petal_r + n_bl * petal_lift
        rim.append(bm.verts.new(pt))

    for k in range(5):
        kn = (k + 1) % 5
        bm.faces.new((v_bot, rim[kn], rim[k])).material_index = mat_idx
        bm.faces.new((rim[k], rim[kn], v_cup)).material_index = mat_idx


def _snap_to_local_foliage(
    local_bm: bmesh.types.BMesh,
    origin_bl: Vector,
    dir_bl: Vector,
    target_z_off: float,
    up_bias: float = 0.25,
) -> tuple[Vector, Vector]:
    """Raycast inward against `local_bm` to anchor a bloom/globe onto the exact dome surface."""
    bmesh.ops.recalc_face_normals(local_bm, faces=local_bm.faces)
    local_bm.normal_update()
    bvh = BVHTree.FromBMesh(local_bm)

    d_xy = Vector((dir_bl.x, dir_bl.y, 0.0))
    if d_xy.length < 1e-4:
        d_xy = Vector((0.0, 0.0, 1.0))
    else:
        d_xy.normalize()

    probe_target = origin_bl + Vector((0.0, 0.0, target_z_off))
    probe_dir = (d_xy * 0.78 + Vector((0.0, 0.0, max(up_bias, dir_bl.z)))).normalized()
    ray_origin = probe_target + probe_dir * 0.90
    loc, norm, _, _ = bvh.ray_cast(ray_origin, -probe_dir, 1.8)
    if loc is not None and norm is not None:
        return loc, norm.normalized()
    return probe_target + probe_dir * 0.24, probe_dir


# ---------------------------------------------------------------------------
# Shrub Cluster Builders (3 Ajisai + 3 Tsubaki)
# ---------------------------------------------------------------------------


def _build_ajisai_shrub(
    bm_foliage: bmesh.types.BMesh,
    bm_blooms: bmesh.types.BMesh,
    spec: tuple[float, float, float, float, float | None, int, tuple[bool, bool, bool]],
) -> None:
    """Build one Kyoto Hydrangea (Ajisai) shrub into foliage + blooms BMeshes (110 tris)."""
    cx, cz, yaw, sc, override_y, seed, cream_flags = spec
    gy = _resolve_ground_y(cx, cz, override_y)
    ca, sa = math.cos(yaw), math.sin(yaw)

    def _offset_xz(lx: float, lz: float) -> tuple[float, float]:
        return (cx + lx * ca - lz * sa, cz + lx * sa + lz * ca)

    bm_local = bmesh.new()

    # 1. Primary 3-ring rounded broadleaf dome grounded into soil (`n=5` -> 30 tris)
    _append_closed_foliage_dome(
        bm_local,
        (cx, gy, cz),
        rx=0.36 * sc,
        rz=0.33 * sc,
        height=0.29 * sc,
        yaw=yaw,
        seed=seed,
        n_sides=5,
        mat_idx=0,
        rings_profile=((0.85, 0.0), (1.00, 0.44), (0.68, 0.82)),
        skirt_drop=0.025,
    )

    # 2. Secondary asymmetric broadleaf lobe grounded alongside (`n=5` -> 20 tris)
    ax2, az2 = _offset_xz(0.11 * sc, -0.06 * sc)
    _append_closed_foliage_dome(
        bm_local,
        (ax2, gy, az2),
        rx=0.27 * sc,
        rz=0.25 * sc,
        height=0.33 * sc,
        yaw=yaw + 1.15,
        seed=seed + 37,
        n_sides=5,
        mat_idx=0,
        rings_profile=((0.86, 0.0), (0.94, 0.56)),
        skirt_drop=0.025,
    )

    # Copy foliage geometry into shared `bm_foliage`
    vert_map: dict[bmesh.types.BMVert, bmesh.types.BMVert] = {}
    for v in bm_local.verts:
        vert_map[v] = bm_foliage.verts.new(v.co)
    for f in bm_local.faces:
        nf = bm_foliage.faces.new([vert_map[v] for v in f.verts])
        nf.material_index = f.material_index

    # 3. Three faceted spherical hydrangea flower heads (`3 x 20 = 60 tris`)
    #    Snapped cleanly onto the upper broadleaf crown saddles with 25% embed (zero float!).
    origin_bl = _t2b_vec(cx, gy, cz)
    head_dirs: tuple[tuple[float, float, float, float, float], ...] = (
        (0.45, 0.85, -0.25, 0.24 * sc, 0.130 * sc),
        (-0.70, 0.72, 0.35, 0.20 * sc, 0.116 * sc),
        (0.15, 0.68, -0.78, 0.19 * sc, 0.110 * sc),
    )
    for hi, (dx_l, dy_l, dz_l, z_off, hr) in enumerate(head_dirs):
        dx_w = dx_l * ca - dz_l * sa
        dz_w = dx_l * sa + dz_l * ca
        dir_bl = Vector((dx_w, -dz_w, dy_l)).normalized()
        surf_bl, norm_bl = _snap_to_local_foliage(bm_local, origin_bl, dir_bl, z_off)
        globe_center = surf_bl + norm_bl * (hr * 0.46)
        mat_i = 1 if cream_flags[hi] else 0
        _append_hydrangea_globe(
            bm_blooms,
            center_bl=globe_center,
            radius=hr,
            yaw=yaw + hi * 1.35,
            mat_idx=mat_i,
            seed=seed + 100 + hi * 19,
        )

    bm_local.free()


def _build_tsubaki_shrub(
    bm_foliage: bmesh.types.BMesh,
    bm_blooms: bmesh.types.BMesh,
    spec: tuple[float, float, float, float, float | None, int],
) -> None:
    """Build one Kyoto Camellia (Tsubaki) shrub into foliage + blooms BMeshes."""
    cx, cz, yaw, sc, override_y, seed = spec
    gy = _resolve_ground_y(cx, cz, override_y)
    ca, sa = math.cos(yaw), math.sin(yaw)

    def _offset_xz(lx: float, lz: float) -> tuple[float, float]:
        return (cx + lx * ca - lz * sa, cz + lx * sa + lz * ca)

    # 1. On mossy ground beds, tuck a rounded 5-sided velvet moss root pillow beside stem (`20 tris`);
    #    on the Inari stone terrace (`override_y is not None`), use twin forked woody stems instead.
    if override_y is None:
        mx, mz = _offset_xz(-0.10 * sc, 0.09 * sc)
        _append_closed_foliage_dome(
            bm_foliage,
            (mx, gy, mz),
            rx=0.22 * sc,
            rz=0.19 * sc,
            height=0.095 * sc,
            yaw=yaw + 0.4,
            seed=seed + 7,
            n_sides=5,
            mat_idx=0,
            rings_profile=((0.90, 0.0), (0.88, 0.56)),
            skirt_drop=0.025,
        )

    bm_local = bmesh.new()

    # 2. Lower 3-ring dense evergreen mound grounded solidly to `gy` (`n=5` -> 30 tris)
    #    Slightly undercut (`0.76`) so exposed dark stems tuck neatly into the foliage base.
    lx1, lz1 = _offset_xz(0.03 * sc, 0.01 * sc)
    _append_closed_foliage_dome(
        bm_local,
        (lx1, gy, lz1),
        rx=0.33 * sc,
        rz=0.30 * sc,
        height=0.33 * sc,
        yaw=yaw + 0.25,
        seed=seed + 23,
        n_sides=5,
        mat_idx=0,
        rings_profile=((0.76, 0.0), (1.00, 0.44), (0.68, 0.82)),
        skirt_drop=0.025,
    )

    # 3. Upper layered glossy evergreen crown seated deep into lower mound (`n=5` -> 20 tris)
    ux, uz = _offset_xz(-0.04 * sc, -0.03 * sc)
    _append_closed_foliage_dome(
        bm_local,
        (ux, gy + 0.16 * sc, uz),
        rx=0.23 * sc,
        rz=0.21 * sc,
        height=0.28 * sc,
        yaw=yaw + 0.95,
        seed=seed + 43,
        n_sides=5,
        mat_idx=0,
        rings_profile=((0.84, 0.0), (0.94, 0.54)),
        skirt_drop=0.09 * sc,
    )

    # Copy green foliage mounds into shared `bm_foliage`
    vert_map: dict[bmesh.types.BMVert, bmesh.types.BMVert] = {}
    for v in bm_local.verts:
        vert_map[v] = bm_foliage.verts.new(v.co)
    for f in bm_local.faces:
        nf = bm_foliage.faces.new([vert_map[v] for v in f.verts])
        nf.material_index = f.material_index

    # 4. Exposed gnarled dark wooden camellia stem(s) (`Mat_JP_Cedar_Dark_Tex`, 8 tris each)
    #    Emerge just outside the undercut lower skirt (`r ~ 0.28m`) and angle up into canopy.
    stem_list: tuple[tuple[float, float, float, float], ...] = (
        (-0.22 * sc, 0.21 * sc, -0.06 * sc, 0.05 * sc),
        (0.22 * sc, -0.17 * sc, 0.06 * sc, -0.04 * sc),
    )
    active_stems = stem_list if override_y is not None else stem_list[:1]
    for si, (bx_l, bz_l, tx_l, tz_l) in enumerate(active_stems):
        bx, bz = _offset_xz(bx_l, bz_l)
        tx, tz = _offset_xz(tx_l, tz_l)
        _append_woody_stem(
            bm_foliage,
            base_t=(bx, gy - 0.020, bz),
            tip_t=(tx, gy + 0.19 * sc, tz),
            r_base=0.025 * sc,
            r_tip=0.014 * sc,
            mat_idx=1,
            seed=seed + 80 + si * 13,
        )

    # 5. Three 5-petal cupped camellia blooms (`3 x 10 = 30 tris`) snapped directly onto
    #    both lower-shoulder and upper-crown surfaces of the evergreen mound!
    origin_bl = _t2b_vec(cx, gy, cz)
    bloom_dirs: tuple[tuple[float, float, float, float, float, float, bool], ...] = (
        (0.84, 0.22, 0.48, 0.13 * sc, 0.10, 0.072 * sc, False),
        (-0.68, 0.56, 0.48, 0.24 * sc, 0.24, 0.068 * sc, True),
        (0.28, 0.68, -0.68, 0.27 * sc, 0.28, 0.070 * sc, False),
    )
    for bi, (dx_l, dy_l, dz_l, z_off, up_b, rad, is_crimson) in enumerate(bloom_dirs):
        if seed == 2015:
            is_crimson = not is_crimson
        dx_w = dx_l * ca - dz_l * sa
        dz_w = dx_l * sa + dz_l * ca
        dir_bl = Vector((dx_w, -dz_w, dy_l)).normalized()
        surf_bl, norm_bl = _snap_to_local_foliage(bm_local, origin_bl, dir_bl, z_off, up_bias=up_b)

        target_bm = bm_blooms if is_crimson else bm_foliage
        mat_idx = 2
        _append_camellia_bloom_bl(
            target_bm,
            surf_bl=surf_bl,
            normal_bl=norm_bl,
            radius=rad,
            yaw=yaw + bi * 1.15,
            mat_idx=mat_idx,
            seed=seed + 140 + bi * 23,
        )

    bm_local.free()


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> dict:
    """Build `W2_20_Shrub_Foliage` and `W2_20_Shrub_Blooms` under `groups["Japan_Static"]`."""
    del layout
    parent = _ensure_group(groups, "Japan_Static")

    mat_moss = _get_or_create_material("Mat_JP_Moss_Ground", mats)
    mat_cedar_dark = _get_or_create_material("Mat_JP_Cedar_Dark_Tex", mats)
    mat_vermilion = _get_or_create_material("Mat_JP_Vermilion_Lacquer", mats)

    mat_lotus_pink = _get_or_create_material("Mat_JP_Lotus_Pink", mats)
    mat_vending_body = _get_or_create_material("Mat_JP_Vending_Body", mats)
    mat_cloth_red = _get_or_create_material("Mat_JP_Cloth_Red", mats)

    bm_foliage = bmesh.new()
    bm_blooms = bmesh.new()

    for spec in _AJISAI_SPECS:
        _build_ajisai_shrub(bm_foliage, bm_blooms, spec)

    for spec in _TSUBAKI_SPECS:
        _build_tsubaki_shrub(bm_foliage, bm_blooms, spec)

    foliage_mats = [mat_moss, mat_cedar_dark, mat_vermilion]
    blooms_mats = [mat_lotus_pink, mat_vending_body, mat_cloth_red]

    obj_foliage = _finalize_mesh(
        "W2_20_Shrub_Foliage",
        bm_foliage,
        foliage_mats,
        parent,
        smooth_mat_indices=frozenset({0}),
    )
    obj_blooms = _finalize_mesh(
        "W2_20_Shrub_Blooms",
        bm_blooms,
        blooms_mats,
        parent,
        smooth_mat_indices=frozenset(),
    )

    objects = [obj_foliage, obj_blooms]
    total_tris = sum(sum(max(0, len(p.vertices) - 2) for p in o.data.polygons) for o in objects)
    used_mats = sorted({m.name for o in objects for m in o.data.materials if m is not None})
    return {
        "module": MODULE_NAME,
        "objects": objects,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Headless Verification
# ---------------------------------------------------------------------------


def _in_box_xz(x: float, z: float, box: tuple[float, float, float, float]) -> bool:
    return box[0] <= x <= box[1] and box[2] <= z <= box[3]


def _run_standalone_verify() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    japan_static = bpy.data.objects.new("Japan_Static", None)
    scene.collection.objects.link(japan_static)
    groups = {"Japan_Static": japan_static}

    layout_path = Path(__file__).resolve().parent.parent / "japan_layout.json"
    layout: dict[str, Any] = {}
    if layout_path.exists():
        layout = json.loads(layout_path.read_text(encoding="utf-8"))

    result = build_detail(layout, groups)
    bpy.context.view_layer.update()

    assert result["module"] == MODULE_NAME, f"Unexpected module: {result['module']}"
    objs = result["objects"]
    assert 1 <= len(objs) <= 2, f"Expected 1..2 W2_20_* objects, got {len(objs)}"

    total_tris = 0
    used_mats: set[str] = set()
    all_t: list[tuple[float, float, float]] = []
    all_b: list[Vector] = []

    print("[Wave 2 - 20: Seasonal Ajisai & Tsubaki Shrubs] Verification Summary:")
    for obj in objs:
        assert obj.name.startswith("W2_20_"), f"Unexpected object name: {obj.name}"
        assert obj.parent is japan_static, f"{obj.name} not parented to Japan_Static"
        mesh = obj.data
        assert mesh is not None and len(mesh.polygons) > 0, f"Empty mesh: {obj.name}"

        uv_layer = mesh.uv_layers.get("UVMap")
        assert uv_layer is not None and mesh.uv_layers[0].name == "UVMap", f"{obj.name} missing UVMap at UV0"
        assert len(mesh.color_attributes) == 0, f"{obj.name} must not carry COLOR_0"

        us = [d.uv.x for d in uv_layer.data]
        vs = [d.uv.y for d in uv_layer.data]
        assert all(math.isfinite(u) and math.isfinite(v) for u, v in zip(us, vs)), f"Non-finite UVs in {obj.name}"
        assert (max(us) - min(us)) > 1e-3 and (max(vs) - min(vs)) > 1e-3, f"Degenerate UVs in {obj.name}"

        bm_chk = bmesh.new()
        bm_chk.from_mesh(mesh)
        bm_chk.normal_update()
        non_man = sum(1 for e in bm_chk.edges if not e.is_manifold)
        assert non_man == 0, f"{obj.name} has {non_man} non-manifold edges"
        visited: set[int] = set()
        for f in bm_chk.faces:
            if f.index in visited:
                continue
            comp: list[bmesh.types.BMFace] = []
            q: deque[bmesh.types.BMFace] = deque([f])
            visited.add(f.index)
            while q:
                cur = q.popleft()
                comp.append(cur)
                for e in cur.edges:
                    for nf in e.link_faces:
                        if nf.index not in visited:
                            visited.add(nf.index)
                            q.append(nf)
            vol = _comp_signed_volume(comp)
            assert vol > 1e-8, f"{obj.name} component has non-positive signed volume {vol:.3e}"
        bm_chk.free()

        mw = obj.matrix_world
        verts_w = [mw @ v.co for v in mesh.vertices]
        for wp in verts_w:
            all_b.append(wp)
            tx, ty, tz = _b2t(wp)
            all_t.append((tx, ty, tz))
            assert not _in_box_xz(tx, tz, CABIN_CUTOUT_XZ), f"{obj.name} vertex in Cabin Cutout: ({tx:.3f}, {tz:.3f})"
            assert _in_box_xz(tx, tz, ESTATE_BOUNDS_XZ), f"{obj.name} vertex outside Estate: ({tx:.3f}, {tz:.3f})"
        for e in mesh.edges:
            mid = 0.5 * (verts_w[e.vertices[0]] + verts_w[e.vertices[1]])
            tx, _, tz = _b2t(mid)
            assert not _in_box_xz(tx, tz, CABIN_CUTOUT_XZ), f"{obj.name} edge midpoint in Cabin Cutout"
        for poly in mesh.polygons:
            assert poly.area > 1e-7, f"{obj.name} has degenerate face area {poly.area}"
            cen = mw @ poly.center
            tx, _, tz = _b2t(cen)
            assert not _in_box_xz(tx, tz, CABIN_CUTOUT_XZ), f"{obj.name} face centroid in Cabin Cutout"

        tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
        total_tris += tris
        omats = [m.name for m in mesh.materials if m is not None]
        used_mats.update(omats)
        print(f"  - {obj.name:24s}: {tris:4d} tris | mats={omats}")

    assert total_tris == result["triangles"], f"Reported tris mismatch: {result['triangles']} vs {total_tris}"
    assert sorted(used_mats) == result["materials"], "Reported materials list mismatch"
    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Total tris {total_tris} outside [{TRI_BUDGET_MIN}..{TRI_BUDGET_MAX}]"
    )

    for mname in sorted(used_mats):
        assert mname in ALLOWED_MATERIALS, f"Forbidden material: {mname}"
        mat = bpy.data.materials[mname]
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        assert bsdf is not None, f"{mname} missing Principled BSDF"
        assert abs(bsdf.inputs["Coat Weight"].default_value) < 1e-5, f"{mname} Coat Weight != 0"
        assert abs(bsdf.inputs["Sheen Weight"].default_value) < 1e-5, f"{mname} Sheen Weight != 0"
        assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5, f"{mname} Specular IOR != 0.5"

    t_min = tuple(min(p[i] for p in all_t) for i in range(3))
    t_max = tuple(max(p[i] for p in all_t) for i in range(3))
    b_min = tuple(min(p[i] for p in all_b) for i in range(3))
    b_max = tuple(max(p[i] for p in all_b) for i in range(3))
    print(f"  TOTAL TRIS : {total_tris} (budget: {TRI_BUDGET_MIN}..{TRI_BUDGET_MAX})")
    print(f"  MATERIALS  : {sorted(used_mats)}")
    print(f"  BBOX (3JS) : min=({t_min[0]:+.3f}, {t_min[1]:+.3f}, {t_min[2]:+.3f}) max=({t_max[0]:+.3f}, {t_max[1]:+.3f}, {t_max[2]:+.3f})")
    print(f"  BBOX (BL)  : min=({b_min[0]:+.3f}, {b_min[1]:+.3f}, {b_min[2]:+.3f}) max=({b_max[0]:+.3f}, {b_max[1]:+.3f}, {b_max[2]:+.3f})")
    print("  [PASS] All Wave 2-20 Seasonal Shrubs assertions passed!")


if __name__ == "__main__":
    _run_standalone_verify()
