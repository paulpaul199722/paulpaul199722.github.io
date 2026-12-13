#!/usr/bin/env python3
"""Blender 5.3 Botanical Ground-Layer Micro-Detail Builder (`Detail_21_*`).

Adds lush Kyoto botanical ground-layer richness across the 36m x 34m Japanese Sanctuary
strictly outside the central Nordic Cabin cutout (`X[-8.1..8.1], Z[-7.6..7.6]`), strictly
outside Koi Pond & Onsen water surfaces, and inside `X[-16.5..16.5], Z[-15.5..15.5]`:

1. `Detail_21_Moss_Mounds`  — 8 sculpted velvet `Koke-dama` cushion-moss mounds cradling
   perimeter boulder bases & tree nebari roots (`Mat_JP_Moss_Ground`).
2. `Detail_21_Azalea_Shrubs` — 6 organic compound cloud-pruned Kyoto Azalea (`Karikomi`)
   low garden shrubs framing the South Plaza corners, Zen Garden border, and Inari stairs
   base (`Mat_JP_Moss_Ground` + `Mat_JP_Foliage_Pink` occasional blossoms).
3. `Detail_21_Fern_Fronds`  — 10 gracefully arched V-creased Japanese woodland fern fronds
   (`Shida`) clustered beside damp boulders and the Onsen approach (`Mat_JP_Bamboo_Stalk`).
4. `Detail_21_Fallen_Leaves` — 40 sculpted 5-lobed fallen crimson & burnt-amber Japanese
   maple leaves (`Momiji`) resting 1.2cm above actual dark basalt stepping stones and mossy
   bank edges (`Mat_JP_Vermilion_Lacquer`, `Mat_JP_Foliage_Red`).

Coordinate contract:
    Three.js (+X right, +Y up, +Z front) -> Blender (+X right, -Y front, +Z up):
        (x, y, z)_three -> (x, -z, y)_blender

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list
"""

from __future__ import annotations

import math
from typing import Any, Dict, List, Optional, Sequence, Tuple

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Spatial Guard Constants (Three.js +X right, +Y up, +Z front)
# ---------------------------------------------------------------------------

SCOPE_X_MIN, SCOPE_X_MAX = -16.5, 16.5
SCOPE_Z_MIN, SCOPE_Z_MAX = -15.5, 15.5

# Strict Cabin Cutout guard (never allow any vertex inside)
CUTOUT_X_MIN, CUTOUT_X_MAX = -8.10, 8.10
CUTOUT_Z_MIN, CUTOUT_Z_MAX = -7.60, 7.60

# Koi Pond water & rim footprint
POND_CENTER_X, POND_CENTER_Z = 12.1, 4.8
POND_RX, POND_RZ = 3.22, 3.72

# Onsen water basin footprint
ONSEN_CENTER_X, ONSEN_CENTER_Z = -12.6, -10.8
ONSEN_WATER_RX, ONSEN_WATER_RZ = 2.45, 2.15

# Karesansui Zen gravel interior
ZEN_X_MIN, ZEN_X_MAX = 9.0, 15.6
ZEN_Z_MIN, ZEN_Z_MAX = -5.2, -0.2

# Stepping-stone top elevation above base_y (synced with build_japan_terrain.py)
STEPPING_STONE_TOP_OFFSET = 0.028
LEAF_HOVER_OFFSET = 0.012  # Exact 1.2cm resting elevation above stones & moss

# Metric UV scales matching build_japan_terrain.py / build_japan_landmarks.py
_PBR_UV_SCALE: Dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Bamboo_Stalk": 0.70,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Foliage_Pink": 1.00,
    "Mat_JP_Foliage_Red": 1.00,
}

# Clean emerald internode UV rectangles inside Japan_Bamboo_Albedo.png
# (avoids dark inter-culm vertical gaps & brown horizontal bamboo node rings!)
_FERN_INTERNODE_UV_PATCHES: Tuple[Tuple[float, float, float, float], ...] = (
    (0.056, 0.14, 0.084, 0.36),  # Stalk 1: fresh spring jade
    (0.118, 0.32, 0.150, 0.56),  # Stalk 2: lush deep emerald
    (0.256, 0.64, 0.288, 0.86),  # Stalk 4: rich woodland green
    (0.546, 0.32, 0.578, 0.54),  # Stalk 8: natural olive-jade
    (0.616, 0.58, 0.648, 0.80),  # Stalk 9: deep forest fern green
    (0.836, 0.60, 0.868, 0.82),  # Stalk 12: mossy shaded fern green
)

# Lush velvety moss UV island centers inside Japan_Moss_Albedo.png for Karikomi shrubs
_AZALEA_MOSS_UV_CENTERS: Tuple[Tuple[float, float], ...] = (
    (0.80, 0.52),
    (0.49, 0.42),
    (0.12, 0.70),
    (0.84, 0.56),
    (0.48, 0.45),
    (0.76, 0.48),
)


# ---------------------------------------------------------------------------
# Coordinate, Deterministic Noise & Terrain Height Helpers
# ---------------------------------------------------------------------------


def t2b(x: float, y: float, z: float) -> Tuple[float, float, float]:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return (float(x), -float(z), float(y))


def t2b_vec(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender Vector."""
    return Vector((float(x), -float(z), float(y)))


def b2t(co: Sequence[float]) -> Tuple[float, float, float]:
    """Convert Blender (x, y, z) back to canonical Three.js (x, z, -y)."""
    return (float(co[0]), float(co[2]), -float(co[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_str: str, alpha: float = 1.0) -> Tuple[float, float, float, float]:
    s = hex_str.strip().lstrip("#")
    r = int(s[0:2], 16) / 255.0
    g = int(s[2:4], 16) / 255.0
    b = int(s[4:6], 16) / 255.0
    return (_srgb_to_linear(r), _srgb_to_linear(g), _srgb_to_linear(b), float(alpha))


def _hash_float(seed: int) -> float:
    """Deterministic pseudo-random float in [0, 1) matching build_japan_terrain.py."""
    n = (seed * 1103515245 + 12345) & 0x7FFFFFFF
    n = ((n >> 16) ^ (n * 2654435761)) & 0x7FFFFFFF
    return (n % 1000003) / 1000003.0


def _organic_noise_3d(x: float, y: float, z: float, seed: float = 0.0) -> float:
    v1 = math.sin(x * 2.9 + seed * 1.3) * math.cos(y * 3.1 - seed * 0.9) * math.sin(z * 2.7 + 0.6)
    v2 = math.sin((x + y) * 4.7 - z * 3.5 + seed * 2.1) * 0.58
    v3 = math.cos((y - z) * 6.3 + x * 4.1 - seed * 1.7) * 0.36
    return (v1 + v2 + v3) / 1.94


def _eval_moss_ground_y(x: float, z: float) -> float:
    """Match build_japan_terrain.py `_build_mossy_ground` exact elevation at (x, z)."""
    near_cutout = abs(x) < 8.8 and abs(z) < 8.3
    near_landmark = (
        (abs(x + 4.2) < 3.4 and abs(z - 12.2) < 2.6)      # Torii Plaza
        or (abs(x - 3.4) < 2.2 and abs(z - 10.6) < 2.2)   # Vending Machine
        or (abs(x + 11.8) < 2.4 and abs(z - 10.2) < 2.4)  # Jizo Shrine
        or (8.4 <= x <= 16.0 and -5.6 <= z <= 9.0)        # Zen Garden & Koi Pond
        or (6.4 <= x <= 16.8 and -16.2 <= z <= -6.4)      # Inari Terrace & Stairs
        or (-15.8 <= x <= -9.4 and -13.6 <= z <= -8.0)    # Onsen Pool
    )
    if near_cutout or near_landmark or abs(x) > 17.2 or abs(z) > 16.2:
        return 0.0
    n1 = _organic_noise_3d(x * 0.22, z * 0.22, 0.4, seed=11.3)
    n2 = _organic_noise_3d(x * 0.55, z * 0.55, 1.1, seed=27.9)
    y = 0.012 * (0.5 + 0.5 * n1) + 0.005 * n2
    return max(-0.004, min(0.016, y))


def _is_inside_pond_water(x: float, z: float, margin: float = 1.06) -> bool:
    """Return True if Three.js (x, z) lies inside or too close to Koi Pond water."""
    nx = (x - POND_CENTER_X) / (POND_RX * margin)
    nz = (z - POND_CENTER_Z) / (POND_RZ * margin)
    ang = math.atan2(nz, nx)
    wobble = 1.0 + 0.07 * math.sin(ang * 3.0 + 0.4) + 0.05 * math.cos(ang * 2.0 - 0.7)
    return (nx * nx + nz * nz) < (wobble * wobble)


def _is_inside_onsen_water(x: float, z: float, margin: float = 1.0) -> bool:
    """Return True if Three.js (x, z) lies inside the Onsen pool water basin."""
    nx = (x - ONSEN_CENTER_X) / (ONSEN_WATER_RX * margin)
    nz = (z - ONSEN_CENTER_Z) / (ONSEN_WATER_RZ * margin)
    return (nx * nx + nz * nz) < 1.0


def _sample_polyline_stones(
    waypoints: Sequence[Tuple[float, float, float]],
    spacing: float,
    skip_first: bool = False,
) -> List[Tuple[float, float, float, float]]:
    """Reproduce exact stepping stone sampling from build_japan_terrain.py."""
    out: List[Tuple[float, float, float, float]] = []
    if len(waypoints) < 2:
        return out
    carry = spacing * 0.5 if skip_first else 0.0
    for i in range(len(waypoints) - 1):
        p0 = waypoints[i]
        p1 = waypoints[i + 1]
        dx = p1[0] - p0[0]
        dy = p1[1] - p0[1]
        dz = p1[2] - p0[2]
        seg_len = math.hypot(dx, dz)
        if seg_len < 1e-4:
            continue
        yaw = math.atan2(dz, dx)
        d = carry
        while d <= seg_len + 1e-4:
            t = max(0.0, min(1.0, d / seg_len))
            out.append((p0[0] + dx * t, p0[1] + dy * t, p0[2] + dz * t, yaw))
            d += spacing
        carry = d - seg_len
    return out


def _compute_stepping_stones() -> List[Tuple[float, float, float, float, float, float]]:
    """Reproduce exact (x, base_y, z, rx, rz, yaw) of Japan_Stepping_Stones."""
    cutout_x = 8.02
    cutout_z = 7.52
    paths: List[Tuple[Sequence[Tuple[float, float, float]], float, bool]] = [
        ([(-4.2, 0.0, 9.0), (-4.2, 0.0, 12.2), (-4.2, 0.0, 14.8)], 0.92, False),
        ([(-3.2, 0.0, 11.9), (-1.4, 0.0, 10.8), (0.8, 0.0, 10.4), (2.4, 0.0, 10.6)], 0.96, False),
        ([(3.4, 0.0, 8.95), (3.4, 0.0, 9.85)], 0.85, False),
        ([(4.5, 0.0, 10.4), (6.4, 0.0, 9.8), (7.9, 0.0, 8.4), (8.38, 0.0, 6.4), (8.38, 0.0, 5.4)], 0.98, False),
        ([(8.38, 0.0, 3.8), (8.38, 0.0, 1.4), (8.55, 0.0, -0.6), (8.55, 0.0, -2.6),
          (8.60, 0.0, -4.6), (9.8, 0.0, -5.8), (12.2, 0.0, -6.1)], 0.98, False),
        ([(9.4, 0.02, -2.4), (10.35, 0.02, -2.4), (11.15, 0.02, -2.4)], 0.85, False),
        ([(12.2, 0.60, -8.9), (12.2, 0.60, -10.5)], 0.82, False),
        ([(11.2, 0.60, -9.8), (9.8, 0.60, -10.4), (8.2, 0.60, -11.9), (7.2, 0.60, -12.3)], 0.96, False),
        ([(5.2, 0.0, -12.8), (3.4, 0.0, -13.8), (0.6, 0.0, -13.8), (-2.6, 0.0, -13.8),
          (-6.0, 0.0, -13.8), (-8.6, 0.0, -13.0), (-9.6, 0.0, -11.2)], 1.05, False),
        ([(-9.8, 0.0, -8.4), (-10.8, 0.0, -7.0), (-11.6, 0.0, -5.2), (-11.6, 0.0, -1.8),
          (-11.6, 0.0, 2.0), (-11.6, 0.0, 5.4), (-11.0, 0.0, 7.8), (-9.8, 0.0, 9.8),
          (-8.2, 0.0, 11.4), (-5.8, 0.0, 12.1)], 1.02, False),
        ([(-9.45, 0.0, 0.5), (-10.55, 0.0, 0.5)], 0.90, False),
        ([(-9.50, 0.0, -5.5), (-10.55, 0.0, -5.5)], 0.90, False),
    ]

    seed = 101
    placed_xz: List[Tuple[float, float]] = []
    stones: List[Tuple[float, float, float, float, float, float]] = []
    for pts, sp, sk in paths:
        for px, py, pz, yaw in _sample_polyline_stones(pts, sp, skip_first=sk):
            if abs(px) < cutout_x + 0.30 and abs(pz) < cutout_z + 0.30:
                continue
            if any(math.hypot(px - qx, pz - qz) < 0.62 for qx, qz in placed_xz):
                continue
            placed_xz.append((px, pz))
            seed += 1
            j_lat = (_hash_float(seed * 19 + 1) - 0.5) * 0.14
            px_j = px - math.sin(yaw) * j_lat
            pz_j = pz + math.cos(yaw) * j_lat
            if abs(px_j) < cutout_x + 0.30 and abs(pz_j) < cutout_z + 0.30:
                px_j, pz_j = px, pz
            rx = 0.28 + 0.08 * _hash_float(seed * 19 + 2)
            rz = 0.24 + 0.07 * _hash_float(seed * 19 + 3)
            yaw_j = yaw + (_hash_float(seed * 19 + 4) - 0.5) * 0.45
            stones.append((px_j, py, pz_j, rx, rz, yaw_j))
    return stones


# ---------------------------------------------------------------------------
# Lean Material Reuse / Fallback Helper (ZERO Coat / Sheen / Specular)
# ---------------------------------------------------------------------------


def _get_or_create_lean_pbr(
    name: str,
    hex_color: str,
    roughness: float,
    metallic: float = 0.0,
    passed_mats: Optional[Dict[str, Any]] = None,
    alias_keys: Sequence[str] = (),
) -> bpy.types.Material:
    """Reuse existing sanctuary material or create a strictly lean Principled BSDF fallback."""
    if isinstance(passed_mats, dict):
        if name in passed_mats and passed_mats[name] is not None:
            return passed_mats[name]
        for k in alias_keys:
            if k in passed_mats and passed_mats[k] is not None:
                return passed_mats[k]

    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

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
    rgba = _hex_to_linear_rgba(hex_color, 1.0)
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


def _resolve_materials(passed_mats: Optional[Dict[str, Any]]) -> Dict[str, bpy.types.Material]:
    return {
        "moss_ground": _get_or_create_lean_pbr(
            "Mat_JP_Moss_Ground",
            "#3f5e2c",
            roughness=0.90,
            metallic=0.0,
            passed_mats=passed_mats,
            alias_keys=("moss_ground",),
        ),
        "foliage_pink": _get_or_create_lean_pbr(
            "Mat_JP_Foliage_Pink",
            "#e887a8",
            roughness=0.78,
            metallic=0.0,
            passed_mats=passed_mats,
            alias_keys=("foliage_pink",),
        ),
        "bamboo_stalk": _get_or_create_lean_pbr(
            "Mat_JP_Bamboo_Stalk",
            "#4c743d",
            roughness=0.48,
            metallic=0.0,
            passed_mats=passed_mats,
            alias_keys=("bamboo_stalk", "bamboo_green"),
        ),
        "vermilion_lacquer": _get_or_create_lean_pbr(
            "Mat_JP_Vermilion_Lacquer",
            "#b82e1f",
            roughness=0.40,
            metallic=0.04,
            passed_mats=passed_mats,
            alias_keys=("vermilion_lacquer", "vermilion"),
        ),
        "foliage_red": _get_or_create_lean_pbr(
            "Mat_JP_Foliage_Red",
            "#c84c20",
            roughness=0.76,
            metallic=0.0,
            passed_mats=passed_mats,
            alias_keys=("foliage_red",),
        ),
    }


# ---------------------------------------------------------------------------
# Mesh Object Finalization & Metric UV Helpers
# ---------------------------------------------------------------------------


def _ensure_parent_group(groups: Dict[str, Any], name: str = "Japan_Static") -> bpy.types.Object:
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


def _apply_metric_box_uv(mesh: bpy.types.Mesh, default_scale: float = 0.5) -> None:
    uv_layer = mesh.uv_layers.get("UVMap")
    if uv_layer is None:
        uv_layer = mesh.uv_layers.new(name="UVMap")
    mat_scales = [
        _PBR_UV_SCALE.get(m.name if m is not None else "", default_scale)
        for m in mesh.materials
    ]
    verts = mesh.vertices
    for poly in mesh.polygons:
        p_scale = mat_scales[poly.material_index] if 0 <= poly.material_index < len(mat_scales) else default_scale
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for li in poly.loop_indices:
            co = verts[mesh.loops[li].vertex_index].co
            if nz >= nx and nz >= ny:
                u, v = co.x * p_scale, co.y * p_scale
            elif nx >= ny:
                u, v = co.y * p_scale, co.z * p_scale
            else:
                u, v = co.x * p_scale, co.z * p_scale
            uv_layer.data[li].uv = (u, v)


def _finalize_detail_mesh(
    name: str,
    bm: bmesh.types.BMesh,
    parent_empty: bpy.types.Object,
    materials: Sequence[bpy.types.Material],
    *,
    smooth: bool = True,
    apply_box_uv: bool = True,
) -> bpy.types.Object:
    bm.normal_update()
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)
    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [smooth] * len(mesh.polygons))
    if apply_box_uv and len(mesh.polygons) > 0 and len(mesh.uv_layers) == 0:
        _apply_metric_box_uv(mesh)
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


# ---------------------------------------------------------------------------
# 1. 8 Sculpted Velvet `Koke-dama` Cushion-Moss Mounds (192 tris)
# ---------------------------------------------------------------------------


def _append_moss_pillow(
    bm: bmesh.types.BMesh,
    center_t: Tuple[float, float, float],
    rx: float,
    rz: float,
    height: float,
    yaw: float,
    seed: int,
    *,
    n_sides: int = 8,
    mat_idx: int = 0,
    uv_layer=None,
    uv_center: Optional[Tuple[float, float]] = None,
    uv_scale: float = 0.28,
    skirt_drop: float = 0.025,
) -> List[bmesh.types.BMFace]:
    """Sculpt an organic velvety domed cushion with outward/upward (+Z Blender) normals.

    Topology: 1 apex + 2 concentric organic rings (`n_sides` verts each) -> `3 * n_sides` tris.
    """
    cx, cy, cz = center_t
    cy_a, sy_a = math.cos(yaw), math.sin(yaw)
    phi1 = _hash_float(seed * 31 + 1) * math.tau
    phi2 = _hash_float(seed * 31 + 2) * math.tau
    apex_ox = (_hash_float(seed * 31 + 3) - 0.5) * rx * 0.24
    apex_oz = (_hash_float(seed * 31 + 4) - 0.5) * rz * 0.24

    def _local_to_world(lx: float, ly: float, lz: float) -> Vector:
        wx = cx + lx * cy_a - lz * sy_a
        wz = cz + lx * sy_a + lz * cy_a
        return t2b_vec(wx, cy + ly, wz)

    v_apex = bm.verts.new(_local_to_world(apex_ox, height, apex_oz))
    ring_mid: List[bmesh.types.BMVert] = []
    ring_bot: List[bmesh.types.BMVert] = []

    for k in range(n_sides):
        # Angle runs CCW in Blender XY (+X -> +Y = -Z Three.js) so top faces naturally point +Z!
        ang_bl = math.tau * k / n_sides
        lobe = (
            1.0
            + 0.14 * math.sin(2.0 * ang_bl + phi1)
            + 0.08 * math.cos(3.0 * ang_bl + phi2)
        )
        # Convert Blender-CCW local direction (cos(ang_bl), -sin(ang_bl)) into Three.js (lx, lz)
        dx_l = math.cos(ang_bl) * rx * lobe
        dz_l = -math.sin(ang_bl) * rz * lobe

        # Plush rounded shoulder at r=0.60, h=0.68*height (organic swell)
        sh_h = height * (0.66 + 0.08 * math.sin(2.0 * ang_bl + phi2))
        ring_mid.append(bm.verts.new(_local_to_world(dx_l * 0.60 + apex_ox * 0.35, sh_h, dz_l * 0.60 + apex_oz * 0.35)))
        # Ground-tucked base skirt buried 2.5cm below surface for zero floating edge
        ring_bot.append(bm.verts.new(_local_to_world(dx_l, -skirt_drop, dz_l)))

    mound_origin_bl = t2b_vec(cx, cy - skirt_drop, cz)
    new_faces: List[bmesh.types.BMFace] = []
    for k in range(n_sides):
        kn = (k + 1) % n_sides
        f_cap = bm.faces.new((v_apex, ring_mid[k], ring_mid[kn]))
        f_cap.material_index = mat_idx
        new_faces.append(f_cap)

        f_skt = bm.faces.new((ring_mid[k], ring_bot[k], ring_bot[kn], ring_mid[kn]))
        f_skt.material_index = mat_idx
        new_faces.append(f_skt)

    # Guarantee strictly outward & upward (+Z) normals
    bm.normal_update()
    for f in new_faces:
        fc = f.calc_center_median()
        out_dir = fc - mound_origin_bl
        if f.normal.dot(out_dir) < 0.0 or f.normal.z < 0.0:
            f.normal_flip()

    if uv_layer is not None:
        uc, vc = uv_center if uv_center is not None else (0.0, 0.0)
        ref_bl = t2b_vec(cx, cy, cz)
        for f in new_faces:
            for lp in f.loops:
                d = lp.vert.co - ref_bl
                if uv_center is not None:
                    lp[uv_layer].uv = (uc + d.x * uv_scale, vc + d.y * uv_scale)
                else:
                    lp[uv_layer].uv = (lp.vert.co.x * uv_scale, lp.vert.co.y * uv_scale)

    return new_faces


def _build_moss_mounds(
    parent_empty: bpy.types.Object,
    mats: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build 8 sculpted velvet Koke-dama cushion-moss mounds cradling boulder bases & tree roots."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # (x, z, rx, rz, height, yaw, seed) — cradling real boulders & tree nebari roots in build_japan_terrain.py!
    mound_specs: Tuple[Tuple[float, float, float, float, float, float, int], ...] = (
        # 1. Weeping Sakura SW (-13.6, 12.6) SE nebari root cradle
        (-12.90, 12.10, 0.62, 0.50, 0.21, 0.42, 2101),
        # 2. SW Perimeter Boulder (-15.8, 15.6) & Momiji SW (-16.0, 14.5) front root cradle
        (-15.05, 14.78, 0.60, 0.48, 0.22, 1.15, 2102),
        # 3. South Courtyard Accent Boulder (0.6, 12.6) NW mossy shoulder cradle
        (0.08, 12.22, 0.46, 0.38, 0.16, -0.52, 2103),
        # 4. SE Black Pine (15.5, 13.8) NW nebari root cradle
        (14.82, 13.22, 0.66, 0.54, 0.23, 2.20, 2104),
        # 5. SE Perimeter Boulder (7.4, 15.4) north-west front foot cradle
        (6.85, 14.62, 0.56, 0.45, 0.19, 0.88, 2105),
        # 6. North Maple Tree (-2.5, -14.8) west-south root cradle (clear of N path Z=-13.8)
        (-3.12, -14.55, 0.56, 0.44, 0.20, -0.75, 2106),
        # 7. North Pine Tree (4.5, -14.5) west root cradle (clear of N path & boulders)
        (3.86, -14.62, 0.58, 0.46, 0.20, 0.32, 2107),
        # 8. NW Onsen Outer Boulder (-16.6, -12.6) inner mossy cradle (strictly outside Onsen water)
        (-15.72, -12.28, 0.56, 0.48, 0.21, 1.65, 2108),
    )

    for mx, mz, rx, rz, h, yaw, seed in mound_specs:
        gy = _eval_moss_ground_y(mx, mz)
        _append_moss_pillow(
            bm,
            (mx, gy, mz),
            rx=rx,
            rz=rz,
            height=h,
            yaw=yaw,
            seed=seed,
            n_sides=8,
            mat_idx=0,
            uv_layer=uv_layer,
            uv_center=None,  # seamless world-space metric moss UV matching ground!
            uv_scale=_PBR_UV_SCALE["Mat_JP_Moss_Ground"],
            skirt_drop=0.028,
        )

    return _finalize_detail_mesh(
        "Detail_21_Moss_Mounds",
        bm,
        parent_empty,
        [mats["moss_ground"]],
        smooth=True,
        apply_box_uv=False,
    )


# ---------------------------------------------------------------------------
# 2. 6 Cloud-Pruned Kyoto Azalea (`Karikomi`) Low Garden Shrubs (306 tris)
# ---------------------------------------------------------------------------


def _append_azalea_blossom_rosette(
    bm: bmesh.types.BMesh,
    uv_layer,
    pos_t: Tuple[float, float, float],
    normal_t: Tuple[float, float, float],
    radius: float,
    yaw: float,
    mat_idx: int = 1,
) -> None:
    """Sculpt a petite 3-tri raised Kirishima azalea blossom cluster perched on a Karikomi crown."""
    p_bl = t2b_vec(*pos_t)
    # Convert Three.js normal (nx, ny, nz) -> Blender (nx, -nz, ny)
    n_bl = Vector((normal_t[0], -normal_t[2], normal_t[1])).normalized()
    if n_bl.z < 0.35:
        n_bl = (n_bl + Vector((0.0, 0.0, 0.65))).normalized()

    ref = Vector((1.0, 0.0, 0.0)) if abs(n_bl.x) < 0.85 else Vector((0.0, 1.0, 0.0))
    u_ax = n_bl.cross(ref).normalized()
    v_ax = n_bl.cross(u_ax).normalized()

    v_tip = bm.verts.new(p_bl + n_bl * (radius * 0.52))
    ring: List[bmesh.types.BMVert] = []
    for k in range(3):
        ang = yaw + math.tau * k / 3.0
        pt = p_bl + (u_ax * math.cos(ang) + v_ax * math.sin(ang)) * radius - n_bl * (radius * 0.14)
        ring.append(bm.verts.new(pt))

    faces = []
    for k in range(3):
        kn = (k + 1) % 3
        f = bm.faces.new((v_tip, ring[k], ring[kn]))
        f.material_index = mat_idx
        faces.append(f)

    bm.normal_update()
    for f in faces:
        if f.normal.dot(n_bl) < 0.0:
            f.normal_flip()
        for lp in f.loops:
            d = lp.vert.co - p_bl
            lp[uv_layer].uv = (0.5 + d.x * 4.0, 0.5 + d.y * 4.0)


def _build_azalea_shrubs(
    parent_empty: bpy.types.Object,
    mats: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build 6 compound cloud-pruned Kyoto Azalea (Karikomi) low garden shrubs with pink blossoms."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # (x, z, main_rx, main_rz, main_h, side_off_x, side_off_z, side_r, side_h, yaw, seed)
    # Distributed around South Plaza corners, Zen Garden border, and Inari stairs base!
    shrub_specs: Tuple[Tuple[float, float, float, float, float, float, float, float, float, float, int], ...] = (
        # 1. South-West Torii Plaza corner (clear of boulder, milestone & path)
        (-8.85, 13.65, 0.56, 0.46, 0.46, 0.36, -0.22, 0.34, 0.31, 0.35, 2201),
        # 2. South-East Plaza corner (clear of vending bench & SE boulder)
        (5.65, 13.75, 0.58, 0.48, 0.48, -0.38, -0.20, 0.35, 0.33, 1.10, 2202),
        # 3. South Plaza inner-west garden pocket (strictly outside cabin cutout Z >= 8.1)
        (-6.85, 8.80, 0.50, 0.42, 0.40, -0.32, 0.18, 0.30, 0.27, -0.45, 2203),
        # 4. Zen Garden South-East border (tucked cleanly between Zen corner & Koi Pond NE rim)
        (15.45, 0.48, 0.52, 0.44, 0.44, 0.26, -0.28, 0.31, 0.29, 2.05, 2204),
        # 5. Inari Stairs East Base / Zen Garden North-East border
        (14.35, -6.05, 0.54, 0.44, 0.45, 0.35, 0.16, 0.32, 0.30, -0.82, 2205),
        # 6. Inari Stairs far-east flank hugging terrace wall & east garden border
        (15.55, -7.58, 0.50, 0.42, 0.42, -0.30, 0.22, 0.30, 0.28, 0.72, 2206),
    )

    for idx, (sx, sz, rx, rz, h, sox, soz, sr, sh, yaw, seed) in enumerate(shrub_specs):
        gy = _eval_moss_ground_y(sx, sz)
        uv_c = _AZALEA_MOSS_UV_CENTERS[idx % len(_AZALEA_MOSS_UV_CENTERS)]

        # Main Karikomi pruned cloud dome (8 sides = 24 tris)
        _append_moss_pillow(
            bm,
            (sx, gy, sz),
            rx=rx,
            rz=rz,
            height=h,
            yaw=yaw,
            seed=seed,
            n_sides=8,
            mat_idx=0,
            uv_layer=uv_layer,
            uv_center=uv_c,
            uv_scale=0.34,
            skirt_drop=0.025,
        )

        # Nested secondary Karikomi cloud cushion (5 sides = 15 tris) for authentic multi-tiered cloud silhouette!
        sub_x = sx + sox
        sub_z = sz + soz
        sub_gy = _eval_moss_ground_y(sub_x, sub_z)
        _append_moss_pillow(
            bm,
            (sub_x, sub_gy, sub_z),
            rx=sr,
            rz=sr * 0.88,
            height=sh,
            yaw=yaw + 1.2,
            seed=seed + 53,
            n_sides=5,
            mat_idx=0,
            uv_layer=uv_layer,
            uv_center=uv_c,
            uv_scale=0.36,
            skirt_drop=0.025,
        )

        # 4 sculpted pink azalea blossom tufts perched organically across sunlit upper shoulders (4 x 3 = 12 tris)
        blossom_anchors: Tuple[Tuple[float, float, float, float, float], ...] = (
            # (cx_t, cz_t, rad_frac_x, rad_frac_z, h_frac)
            (sx, sz, 0.28, 0.24, 0.84),
            (sx, sz, -0.34, 0.26, 0.76),
            (sx, sz, 0.14, -0.38, 0.78),
            (sub_x, sub_z, 0.18, 0.22, 0.84),
        )
        for bi, (bcx, bcz, fx, fz, fh) in enumerate(blossom_anchors):
            is_sub = bi == 3
            brx = sr if is_sub else rx
            brz = sr * 0.88 if is_sub else rz
            bh = sh if is_sub else h
            ang_j = yaw + bi * 1.45 + _hash_float(seed * 17 + bi * 7) * 0.5
            ca_b, sa_b = math.cos(yaw), math.sin(yaw)
            lx = fx * brx
            lz = fz * brz
            bx = bcx + lx * ca_b - lz * sa_b
            bz = bcz + lx * sa_b + lz * ca_b
            by = (sub_gy if is_sub else gy) + bh * fh
            nx = (bx - bcx) / max(brx, 0.1)
            nz = (bz - bcz) / max(brz, 0.1)
            _append_azalea_blossom_rosette(
                bm,
                uv_layer,
                pos_t=(bx, by, bz),
                normal_t=(nx * 0.55, 0.85, nz * 0.55),
                radius=0.056 + 0.014 * _hash_float(seed * 19 + bi),
                yaw=ang_j,
                mat_idx=1,
            )

    return _finalize_detail_mesh(
        "Detail_21_Azalea_Shrubs",
        bm,
        parent_empty,
        [mats["moss_ground"], mats["foliage_pink"]],
        smooth=True,
        apply_box_uv=False,
    )


# ---------------------------------------------------------------------------
# 3. 10 Low Arched Japanese Woodland Fern Fronds (`Shida`) (160 tris)
# ---------------------------------------------------------------------------


def _append_arched_fern_frond(
    bm: bmesh.types.BMesh,
    uv_layer,
    base_t: Tuple[float, float, float],
    yaw: float,
    length: float,
    max_half_w: float,
    arch_height: float,
    tip_height: float,
    uv_patch: Tuple[float, float, float, float],
    seed: int,
    mat_idx: int = 0,
) -> None:
    """Sculpt a gracefully arched V-creased Japanese woodland fern frond (16 tris, +Z normals).

    5 axial stations (`t = 0.0, 0.22, 0.48, 0.74, 0.90, 1.0`):
    - Base stem -> 1st pinnae row: 2 tris
    - 3 mid arched segments with depressed central rachis V-trough: 3 x 4 = 12 tris
    - Narrowing blade -> pointed tip: 2 tris
    Total = 16 tris per frond.
    """
    bx, by, bz = base_t
    # Direction vector in Three.js XZ (forward along yaw) & lateral perpendicular
    fwd_x, fwd_z = math.cos(yaw), math.sin(yaw)
    # Right vector in Three.js XZ such that (fwd x right) points +Y Three.js (= +Z Blender)
    # In Three.js right-handed (+X, +Y, +Z): right = (-sin(yaw), cos(yaw))? Check:
    # fwd=(1,0,0), right=(0,0,1) -> in Blender: fwd=(1,0,0), right=(0,-1,0) -> fwd x right = (0,0,-1)!
    # So to get +Z Blender from (fwd_bl x lat_bl), lat_bl = (-fwd_bl.y, fwd_bl.x, 0) -> lat_three = (sin(yaw), -cos(yaw))!
    left_x, left_z = math.sin(yaw), -math.cos(yaw)

    u0, v0, u1, v1 = uv_patch
    u_mid = 0.5 * (u0 + u1)
    sway = (_hash_float(seed * 23 + 1) - 0.5) * 0.06

    def _frond_pt(t: float, side: float, half_w: float, v_dip: float) -> Vector:
        # Smooth parabolic botanical arch peaking around t ~ 0.45, gently drooping to tip_height
        arch = math.sin(math.pi * (t ** 0.78)) * arch_height + t * tip_height
        # Anchor stem base slightly into moss (-1.5cm)
        y_val = by - 0.015 * (1.0 - min(1.0, t * 4.5)) + arch + v_dip
        dist = t * length
        lat = side * half_w + sway * (t * t) * length
        px = bx + fwd_x * dist + left_x * lat
        pz = bz + fwd_z * dist + left_z * lat
        return t2b_vec(px, y_val, pz)

    # Axial stations: (t, width_factor, wing_lift_m)
    # Tapered woodland fern silhouette: narrow petiole base -> lush broad mid-blade -> crisp lance tip
    stations: Tuple[Tuple[float, float, float], ...] = (
        (0.22, 0.72, 0.014),
        (0.48, 1.00, 0.018),
        (0.74, 0.74, 0.013),
        (0.90, 0.36, 0.007),
    )

    v_base = bm.verts.new(_frond_pt(0.0, 0.0, 0.0, 0.0))
    v_tip = bm.verts.new(_frond_pt(1.0, 0.0, 0.0, 0.0))

    rows: List[Tuple[bmesh.types.BMVert, bmesh.types.BMVert, bmesh.types.BMVert, float]] = []
    for t_val, wf, lift in stations:
        hw = max_half_w * wf
        vl = bm.verts.new(_frond_pt(t_val, 1.0, hw, lift))
        vm = bm.verts.new(_frond_pt(t_val, 0.0, 0.0, 0.0))
        vr = bm.verts.new(_frond_pt(t_val, -1.0, hw, lift))
        rows.append((vl, vm, vr, t_val))

    def _uv_at(u_norm: float, t_val: float) -> Tuple[float, float]:
        # u_norm in [-1, 1] -> [u0, u1], t_val in [0, 1] -> [v0, v1]
        u = u_mid + 0.5 * (u1 - u0) * u_norm
        v = v0 + (v1 - v0) * t_val
        return (u, v)

    created_faces: List[bmesh.types.BMFace] = []

    def _add_face_uv(verts_seq, uvs_seq):
        f = bm.faces.new(verts_seq)
        f.material_index = mat_idx
        for lp, uv_pt in zip(f.loops, uvs_seq):
            lp[uv_layer].uv = uv_pt
        created_faces.append(f)

    # Base fan (t=0 -> stations[0]): 2 tris (CCW from +Z: base -> right -> mid, base -> mid -> left)
    vl0, vm0, vr0, t0 = rows[0]
    _add_face_uv((v_base, vr0, vm0), (_uv_at(0.0, 0.0), _uv_at(-0.7, t0), _uv_at(0.0, t0)))
    _add_face_uv((v_base, vm0, vl0), (_uv_at(0.0, 0.0), _uv_at(0.0, t0), _uv_at(0.7, t0)))

    # Mid arched V-creased blade segments: 3 x 2 quads = 12 tris
    for i in range(len(rows) - 1):
        vl_a, vm_a, vr_a, ta = rows[i]
        vl_b, vm_b, vr_b, tb = rows[i + 1]
        _add_face_uv(
            (vr_a, vr_b, vm_b, vm_a),
            (_uv_at(-1.0, ta), _uv_at(-1.0, tb), _uv_at(0.0, tb), _uv_at(0.0, ta)),
        )
        _add_face_uv(
            (vm_a, vm_b, vl_b, vl_a),
            (_uv_at(0.0, ta), _uv_at(0.0, tb), _uv_at(1.0, tb), _uv_at(1.0, ta)),
        )

    # Tip taper (stations[-1] -> v_tip): 2 tris
    vl_n, vm_n, vr_n, tn = rows[-1]
    _add_face_uv((vr_n, v_tip, vm_n), (_uv_at(-0.4, tn), _uv_at(0.0, 1.0), _uv_at(0.0, tn)))
    _add_face_uv((vm_n, v_tip, vl_n), (_uv_at(0.0, tn), _uv_at(0.0, 1.0), _uv_at(0.4, tn)))

    # Guarantee 100% upward (+Z Blender) face normals on every frond blade!
    bm.normal_update()
    for f in created_faces:
        if f.normal.z < 0.0:
            f.normal_flip()


def _build_fern_fronds(
    parent_empty: bpy.types.Object,
    mats: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build 10 low arched Japanese woodland fern fronds tucking near damp boulders & Onsen approach."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # 10 fronds grouped organically into 4 damp Kyoto woodland clusters (3 + 3 + 2 + 2 = 10):
    # (x, z, yaw_three, length, half_width, arch_h, tip_h, seed)
    frond_specs: Tuple[Tuple[float, float, float, float, float, float, float, int], ...] = (
        # Cluster A (3 fronds) — Onsen SE Approach damp moss bank (west of lantern -10.4, -7.8)
        (-11.18, -7.65, 2.35, 0.56, 0.115, 0.21, 0.07, 2301),
        (-11.22, -7.72, 3.25, 0.50, 0.105, 0.19, 0.06, 2302),
        (-11.12, -7.60, 1.48, 0.45, 0.095, 0.17, 0.06, 2303),
        # Cluster B (3 fronds) — Onsen SW damp volcanic boulder crevice (outside Onsen water)
        (-15.12, -9.22, 0.45, 0.60, 0.120, 0.23, 0.08, 2304),
        (-15.16, -9.28, 1.32, 0.52, 0.108, 0.20, 0.07, 2305),
        (-15.08, -9.18, -0.42, 0.46, 0.096, 0.17, 0.06, 2306),
        # Cluster C (2 fronds) — Bamboo Grove West damp boulder foot (-16.7, -2.0)
        (-15.72, -1.72, -0.25, 0.58, 0.115, 0.22, 0.08, 2307),
        (-15.74, -1.80, 0.62, 0.48, 0.100, 0.18, 0.07, 2308),
        # Cluster D (2 fronds) — Damp SE Koi/Garden perimeter boulder foot (16.6, 10.6)
        (15.65, 10.35, 2.65, 0.56, 0.112, 0.21, 0.07, 2309),
        (15.68, 10.42, 3.52, 0.48, 0.098, 0.18, 0.06, 2310),
    )

    for idx, (fx, fz, yaw, ln, hw, ah, th, seed) in enumerate(frond_specs):
        gy = _eval_moss_ground_y(fx, fz)
        uv_patch = _FERN_INTERNODE_UV_PATCHES[idx % len(_FERN_INTERNODE_UV_PATCHES)]
        _append_arched_fern_frond(
            bm,
            uv_layer,
            base_t=(fx, gy, fz),
            yaw=yaw,
            length=ln,
            max_half_w=hw,
            arch_height=ah,
            tip_height=th,
            uv_patch=uv_patch,
            seed=seed,
            mat_idx=0,
        )

    return _finalize_detail_mesh(
        "Detail_21_Fern_Fronds",
        bm,
        parent_empty,
        [mats["bamboo_stalk"]],
        smooth=True,
        apply_box_uv=False,
    )


# ---------------------------------------------------------------------------
# 4. 40 Scattered Fallen Crimson & Burnt-Amber Maple Leaves (`Momiji`) (160 tris)
# ---------------------------------------------------------------------------


def _append_fallen_momiji_leaf(
    bm: bmesh.types.BMesh,
    uv_layer,
    center_t: Tuple[float, float, float],
    scale: float,
    yaw: float,
    mat_idx: int,
    seed: int,
) -> None:
    """Sculpt a crisp 5-lobed palmate Japanese Momiji maple leaf (4 tris, strict +Z normals).

    Rests cleanly at `center_t.y` (1.2cm above stepping stones or moss), with gentle
    organic upward lobe cupping (+3mm..+7mm) so low-altitude flybys catch warm highlights.
    """
    cx, cy, cz = center_t
    c_bl = t2b_vec(cx, cy, cz)
    # Subtle natural tilt (<= 5 deg) so leaf catches moonlight/sun while keeping normal.z > 0.96
    tilt_x = (_hash_float(seed * 29 + 1) - 0.5) * 0.14
    tilt_y = (_hash_float(seed * 29 + 2) - 0.5) * 0.14
    rot_m = Euler((tilt_x, tilt_y, yaw), "XYZ").to_matrix()

    # 6-vertex palmate 5-lobe maple silhouette in Blender local XY (+Z upward cupping)
    local_pts: Tuple[Tuple[float, float, float], ...] = (
        (0.00, -0.44, 0.000),  # 0: petiole base hub
        (0.88, -0.06, 0.004),  # 1: lower-right lobe tip
        (0.62, 0.72, 0.006),   # 2: upper-right lobe tip
        (0.00, 1.04, 0.007),   # 3: central apical maple tip
        (-0.62, 0.72, 0.006),  # 4: upper-left lobe tip
        (-0.88, -0.06, 0.004), # 5: lower-left lobe tip
    )

    verts: List[bmesh.types.BMVert] = []
    for lx, ly, lz in local_pts:
        lp = Vector((lx * scale, ly * scale, lz))
        verts.append(bm.verts.new(c_bl + (rot_m @ lp)))

    uv_scale = _PBR_UV_SCALE["Mat_JP_Vermilion_Lacquer"] if mat_idx == 0 else _PBR_UV_SCALE["Mat_JP_Foliage_Red"]
    u_off = _hash_float(seed * 37 + 3) * 0.65
    v_off = _hash_float(seed * 37 + 4) * 0.65

    tris = (
        (verts[0], verts[1], verts[2]),
        (verts[0], verts[2], verts[3]),
        (verts[0], verts[3], verts[4]),
        (verts[0], verts[4], verts[5]),
    )
    created: List[bmesh.types.BMFace] = []
    for tri in tris:
        f = bm.faces.new(tri)
        f.material_index = mat_idx
        for lp in f.loops:
            d = lp.vert.co - c_bl
            lp[uv_layer].uv = (u_off + d.x * uv_scale, v_off + d.y * uv_scale)
        created.append(f)

    # Guarantee 100% upward (+Z Blender) face normals on every fallen maple leaf!
    bm.normal_update()
    for f in created:
        if f.normal.z < 0.0:
            f.normal_flip()


def _build_fallen_maple_leaves(
    parent_empty: bpy.types.Object,
    mats: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Scatter 40 fallen crimson & burnt-amber Momiji leaves 1.2cm above stepping stones & moss."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    stones = _compute_stepping_stones()
    leaf_placements: List[Tuple[float, float, float, float, float, int, int]] = []

    # A. 22 fallen maple leaves resting exact 1.2cm (`+0.012m`) above actual dark basalt stepping stones!
    # Pick well-distributed stepping stone indices across Torii Plaza, Koi Bridge shore, Zen path,
    # North Scenic Rim, Onsen approach & Bamboo Grove trail.
    n_stones = len(stones)
    chosen_stone_indices: List[int] = []
    if n_stones > 0:
        stride = max(1, n_stones // 22)
        for idx in range(0, n_stones, stride):
            sx, sy, sz, srx, srz, _ = stones[idx]
            # Strictly keep within scope, outside cutout, outside water & Zen gravel interior
            if not (SCOPE_X_MIN + 0.25 <= sx <= SCOPE_X_MAX - 0.25 and SCOPE_Z_MIN + 0.25 <= sz <= SCOPE_Z_MAX - 0.25):
                continue
            if abs(sx) < CUTOUT_X_MAX + 0.15 and abs(sz) < CUTOUT_Z_MAX + 0.15:
                continue
            if _is_inside_pond_water(sx, sz) or _is_inside_onsen_water(sx, sz):
                continue
            if ZEN_X_MIN - 0.1 <= sx <= ZEN_X_MAX + 0.1 and ZEN_Z_MIN - 0.1 <= sz <= ZEN_Z_MAX + 0.1:
                continue
            chosen_stone_indices.append(idx)
            if len(chosen_stone_indices) >= 22:
                break

    for k, s_idx in enumerate(chosen_stone_indices):
        sx, sy, sz, srx, srz, syaw = stones[s_idx]
        seed = 2401 + k * 13
        # Organic off-center placement squarely atop the cleaved basalt stepping stone surface
        off_ang = syaw + _hash_float(seed + 1) * math.tau
        off_r = 0.28 * min(srx, srz) * (0.35 + 0.65 * _hash_float(seed + 2))
        lx = sx + math.cos(off_ang) * off_r
        lz = sz + math.sin(off_ang) * off_r
        ly = sy + STEPPING_STONE_TOP_OFFSET + LEAF_HOVER_OFFSET  # Exact 1.2cm above stone top!
        sc = 0.082 + 0.032 * _hash_float(seed + 3)
        yaw = _hash_float(seed + 4) * math.tau
        mat_idx = 0 if (k % 2 == 0) else 1  # Alternate crimson lacquer & burnt-amber Momiji
        leaf_placements.append((lx, ly, lz, sc, yaw, mat_idx, seed))

    # B. 18 fallen maple leaves resting exact 1.2cm (`+0.012m`) above mossy garden edges!
    moss_leaf_coords: Tuple[Tuple[float, float], ...] = (
        # Beneath SW Momiji maple (-16.0, 14.5) & Weeping Sakura SW drift
        (-14.65, 13.85),
        (-14.12, 14.28),
        (-13.45, 13.62),
        (-12.35, 12.68),
        (-10.65, 12.40),
        # South Torii Plaza & Vending moss shoulders
        (-6.20, 10.65),
        (-2.55, 10.20),
        (1.65, 11.45),
        (6.75, 11.20),
        # Koi Pond mossy banks & Zen Garden outer border (strictly outside water, stones & gravel!)
        (8.62, 7.65),
        (10.25, 9.45),
        (12.60, 9.45),
        (14.85, -6.75),
        # Beneath North Momiji maple (-2.5, -14.8) & North scenic moss rim
        (-2.85, -13.15),
        (-1.60, -14.15),
        (1.95, -13.10),
        # Bamboo Grove & Onsen approach mossy trail edges
        (-12.45, -6.25),
        (-12.55, 1.35),
    )

    for k, (mx, mz) in enumerate(moss_leaf_coords):
        seed = 2601 + k * 17
        gy = _eval_moss_ground_y(mx, mz)
        ly = gy + LEAF_HOVER_OFFSET  # Exact 1.2cm above moss ground!
        sc = 0.086 + 0.034 * _hash_float(seed + 1)
        yaw = _hash_float(seed + 2) * math.tau
        mat_idx = 0 if (k % 2 == 1) else 1
        leaf_placements.append((mx, ly, mz, sc, yaw, mat_idx, seed))

    for lx, ly, lz, sc, yaw, mat_idx, seed in leaf_placements:
        _append_fallen_momiji_leaf(
            bm,
            uv_layer,
            center_t=(lx, ly, lz),
            scale=sc,
            yaw=yaw,
            mat_idx=mat_idx,
            seed=seed,
        )

    return _finalize_detail_mesh(
        "Detail_21_Fallen_Leaves",
        bm,
        parent_empty,
        [mats["vermilion_lacquer"], mats["foliage_red"]],
        smooth=False,  # Crisp faceted fallen leaf pleats catch crisp grazing highlights
        apply_box_uv=False,
    )


# ---------------------------------------------------------------------------
# Public Contract Entry Point
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> list:
    """Build all `Detail_21_*` botanical ground-layer meshes under `groups["Japan_Static"]`."""
    del layout  # Coordinates are spatially locked to canonical Japan terrain/layout geometry
    parent_static = _ensure_parent_group(groups, "Japan_Static")
    mat_map = _resolve_materials(mats)

    mounds_obj = _build_moss_mounds(parent_static, mat_map)
    shrubs_obj = _build_azalea_shrubs(parent_static, mat_map)
    ferns_obj = _build_fern_fronds(parent_static, mat_map)
    leaves_obj = _build_fallen_maple_leaves(parent_static, mat_map)

    return [mounds_obj, shrubs_obj, ferns_obj, leaves_obj]


# ---------------------------------------------------------------------------
# Standalone Blender Verification (`blender --background --factory-startup`)
# ---------------------------------------------------------------------------


def _count_mesh_tris(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _run_standalone_verification() -> None:
    """Verify tri budget, outward/+Z normals, metric UV0, lean materials, cutout & water safety."""
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    static_empty = bpy.data.objects.new("Japan_Static", None)
    static_empty.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(static_empty)
    groups = {"Japan_Static": static_empty}

    objs = build_detail({}, groups, mats=None)
    bpy.context.view_layer.update()

    assert len(objs) == 4, f"Expected 4 Detail_21_* objects, got {len(objs)}"

    total_tris = 0
    min_t = [1e9, 1e9, 1e9]
    max_t = [-1e9, -1e9, -1e9]
    min_b = [1e9, 1e9, 1e9]
    max_b = [-1e9, -1e9, -1e9]

    used_materials = set()

    for obj in objs:
        assert obj.name.startswith("Detail_21_"), f"Unexpected object name: {obj.name}"
        assert obj.parent == static_empty, f"{obj.name} not parented to Japan_Static"
        mesh = obj.data
        assert mesh is not None and len(mesh.polygons) > 0, f"{obj.name} has empty mesh"
        assert mesh.uv_layers.get("UVMap") is not None, f"{obj.name} missing UVMap"
        assert len(mesh.color_attributes) == 0, f"{obj.name} must not carry COLOR_0"

        tris = _count_mesh_tris(obj)
        total_tris += tris

        for m in mesh.materials:
            assert m is not None
            used_materials.add(m.name)
            nt = m.node_tree
            assert nt is not None
            for node in nt.nodes:
                if node.type == "BSDF_PRINCIPLED":
                    assert abs(node.inputs["Coat Weight"].default_value) < 1e-5, f"{m.name} Coat != 0"
                    assert abs(node.inputs["Sheen Weight"].default_value) < 1e-5, f"{m.name} Sheen != 0"
                    assert abs(node.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5, f"{m.name} Specular != 0.5"

        # Verify coordinates, bounds, cutout, water & Zen gravel exclusions
        mw = obj.matrix_world
        for v in mesh.vertices:
            wp = mw @ v.co
            tx, ty, tz = b2t(wp)
            for axis, val in enumerate((tx, ty, tz)):
                min_t[axis] = min(min_t[axis], val)
                max_t[axis] = max(max_t[axis], val)
            for axis, val in enumerate((wp.x, wp.y, wp.z)):
                min_b[axis] = min(min_b[axis], val)
                max_b[axis] = max(max_b[axis], val)

            assert SCOPE_X_MIN <= tx <= SCOPE_X_MAX and SCOPE_Z_MIN <= tz <= SCOPE_Z_MAX, (
                f"{obj.name} out of scope bounds: Three=({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            assert not (CUTOUT_X_MIN <= tx <= CUTOUT_X_MAX and CUTOUT_Z_MIN <= tz <= CUTOUT_Z_MAX), (
                f"{obj.name} penetrated Cabin Cutout: Three=({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            assert not _is_inside_pond_water(tx, tz, margin=1.0), (
                f"{obj.name} penetrated Koi Pond water: Three=({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            assert not _is_inside_onsen_water(tx, tz, margin=1.0), (
                f"{obj.name} penetrated Onsen water: Three=({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            assert not (ZEN_X_MIN <= tx <= ZEN_X_MAX and ZEN_Z_MIN <= tz <= ZEN_Z_MAX), (
                f"{obj.name} penetrated Zen raked gravel: Three=({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )

        # Verify normals & non-degenerate face area
        min_nz = min(p.normal.z for p in mesh.polygons)
        min_area = min(p.area for p in mesh.polygons)
        assert min_area > 1e-6, f"{obj.name} has degenerate face area {min_area}"
        if obj.name == "Detail_21_Fallen_Leaves":
            assert min_nz > 0.85, f"{obj.name} leaf normal.z too low: {min_nz:.3f}"
        elif obj.name == "Detail_21_Fern_Fronds":
            assert min_nz > 0.45, f"{obj.name} fern normal.z too low: {min_nz:.3f}"
        else:
            assert min_nz > 0.0, f"{obj.name} has downward-facing polygon normal.z={min_nz:.3f}"

        print(f"  - {obj.name:26s}: {tris:4d} tris | min_nz={min_nz:+.3f} | mats={[m.name for m in mesh.materials]}")

    assert 550 <= total_tris <= 850, f"Total tris {total_tris} outside required [550..850]"
    print(f"[detail_21_ground_flora] VERIFIED OK | total_tris={total_tris} | materials={sorted(used_materials)}")
    print(
        f"  World BBox Three.js: min=({min_t[0]:.3f}, {min_t[1]:.3f}, {min_t[2]:.3f}) "
        f"max=({max_t[0]:.3f}, {max_t[1]:.3f}, {max_t[2]:.3f})"
    )
    print(
        f"  World BBox Blender : min=({min_b[0]:.3f}, {min_b[1]:.3f}, {min_b[2]:.3f}) "
        f"max=({max_b[0]:.3f}, {max_b[1]:.3f}, {max_b[2]:.3f})"
    )


if __name__ == "__main__":
    _run_standalone_verification()
