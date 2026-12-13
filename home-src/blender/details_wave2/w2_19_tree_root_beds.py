#!/usr/bin/env python3
"""Blender 5.3 Kyoto Perimeter Tree Root-Bed Micro-Ecology Builder (`W2_19_*`).

Sculpts naturalistic Japanese garden root-zone micro-ecosystems around all 6 perimeter
Japanese Maple (`Momiji`) and Black Pine (`Kuromatsu`) trees of the 36m x 34m Kyoto
Sanctuary, strictly avoiding solid tree trunks, existing `Detail_21_*` flora, perimeter
boulders, stepping stones, Onsen screens, Inari terrace cliffs, and the central cabin
cutout (`X[-8.15..8.15] x Z[-7.65..7.65]`):

1. `W2_19_Root_Moss_Stones` (`Japan_Static`):
   - 6 organic multi-facet crescent/ring low-mounded moss root beds hugging each tree's
     nebari flare zone (`local Y = 0.0..0.10m`, grounded on `Y = 0.602m` Inari Terrace
     for `Tree_JP_Momiji_NE` and on undulating mossy terrain for the 5 ground trees;
     `Mat_JP_Moss_Ground`).
   - 10 angular weathered exposed-root granite accent stones (`ne-jime-ishi`) with
     slanted cleaved mineral tops tucked beside root flares (`Mat_JP_Granite_Stone`,
     `Mat_JP_Granite_Dark`), watertight closed manifolds.
2. `W2_19_Root_Litter` (`Japan_Static`):
   - 9 sculpted 5-sided Fibonacci-staggered Japanese Black Pine cones (`matsubokkuri`)
     nestled into the pine root moss beds (`Mat_JP_Cedar_Dark_Tex`, `Mat_JP_Cedar_Timber`).
   - 22 curled 5-lobed fallen vermilion, deep crimson, and golden-ochre maple leaf
     micro-clusters (`Momiji`) hugging the local moss slope beneath maple canopies and
     autumn drift pockets (`Mat_JP_Vermilion_Lacquer`, `Mat_JP_Cloth_Red`, `Mat_JP_Cedar_Timber`).

Coordinate contract:
    Three.js (+X right, +Y up, +Z front) -> Blender (+X right, -Y front, +Z up):
        (x, y, z)_three -> (x, -z, y)_blender

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict
"""

from __future__ import annotations

import json
import math
from collections import deque
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Spatial Guard & Sanctuary Geometry Constants (Three.js +X, +Y up, +Z front)
# ---------------------------------------------------------------------------

MODULE_NAME = "w2_19_tree_root_beds"

OUTER_X_MIN, OUTER_X_MAX = -17.4, 17.4
OUTER_Z_MIN, OUTER_Z_MAX = -16.4, 16.4

# Central Nordic Cabin forbidden zone
CUTOUT_X_MIN, CUTOUT_X_MAX = -8.15, 8.15
CUTOUT_Z_MIN, CUTOUT_Z_MAX = -7.65, 7.65

# Raised NE Inari Shrine terrace (flat top exact Y = 0.60m, mossy inlay Y = 0.602m)
TERRACE_X_MIN, TERRACE_X_MAX = 6.80, 16.40
TERRACE_Z_MIN, TERRACE_Z_MAX = -15.80, -8.40
TERRACE_SURFACE_Y = 0.602

# Koi Pond, Onsen water & Zen gravel exclusions for verification
POND_CENTER_X, POND_CENTER_Z = 12.1, 4.8
POND_RX, POND_RZ = 3.22, 3.72
ONSEN_CENTER_X, ONSEN_CENTER_Z = -12.6, -10.8
ONSEN_WATER_RX, ONSEN_WATER_RZ = 2.45, 2.15
ZEN_X_MIN, ZEN_X_MAX = 9.0, 15.6
ZEN_Z_MIN, ZEN_Z_MAX = -5.2, -0.2

# Canonical metric UV0 tile rates (repeats per meter) matching build_japan_landmarks.py
MATERIAL_UV_RATES: Dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Cloth_Red": 1.00,
}

ALLOWED_MATERIALS: frozenset[str] = frozenset(MATERIAL_UV_RATES.keys())

# Canonical 6 perimeter trees from japan_layout.json
DEFAULT_PERIMETER_TREES: Tuple[Dict[str, Any], ...] = (
    {"id": "Tree_JP_Momiji_SW", "species": "momiji", "position": [-16.0, 0.0, 14.5]},
    {"id": "Tree_JP_BlackPine_SE", "species": "black_pine", "position": [15.5, 0.0, 13.8]},
    {"id": "Tree_JP_Momiji_NE", "species": "momiji", "position": [16.0, 0.0, -15.0]},
    {"id": "Tree_JP_BlackPine_NW", "species": "black_pine", "position": [-16.2, 0.0, -14.8]},
    {"id": "Tree_JP_BlackPine_N1", "species": "black_pine", "position": [-2.5, 0.0, -14.8]},
    {"id": "Tree_JP_Momiji_N2", "species": "momiji", "position": [4.5, 0.0, -14.5]},
)

# Existing Detail_21_Moss_Mounds centers (for self-check collision verification)
_DETAIL21_MOSS_MOUNDS: Tuple[Tuple[float, float, float], ...] = (
    (-12.90, 12.10, 0.50),
    (-15.05, 14.78, 0.48),
    (0.08, 12.22, 0.38),
    (14.82, 13.22, 0.54),
    (6.85, 14.62, 0.45),
    (-3.12, -14.55, 0.44),
    (3.86, -14.62, 0.46),
    (-15.72, -12.28, 0.48),
)


# ---------------------------------------------------------------------------
# Coordinate, Noise & Terrain Surface Elevation Helpers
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


def _eval_surface_y(x: float, z: float, *, on_terrace: bool = False) -> float:
    """Evaluate exact sanctuary ground elevation matching build_japan_terrain.py."""
    if on_terrace or (TERRACE_X_MIN <= x <= TERRACE_X_MAX and TERRACE_Z_MIN <= z <= TERRACE_Z_MAX):
        return TERRACE_SURFACE_Y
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


# ---------------------------------------------------------------------------
# Lean Material Reuse / Fallback Helper (ZERO Coat / Sheen / Specular != 0.5)
# ---------------------------------------------------------------------------


def _get_or_create_lean_pbr(
    name: str,
    hex_color: str,
    roughness: float,
    metallic: float = 0.0,
    passed_mats: Optional[Dict[str, Any]] = None,
    alias_keys: Sequence[str] = (),
) -> bpy.types.Material:
    """Reuse canonical Mat_JP_* material or create strictly lean Principled BSDF fallback."""
    if isinstance(passed_mats, dict):
        if name in passed_mats and passed_mats[name] is not None:
            return passed_mats[name]
        for key in alias_keys:
            if key in passed_mats and passed_mats[key] is not None:
                return passed_mats[key]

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
        "granite_stone": _get_or_create_lean_pbr(
            "Mat_JP_Granite_Stone",
            "#7a7e78",
            roughness=0.78,
            metallic=0.02,
            passed_mats=passed_mats,
            alias_keys=("granite_stone", "stone_mossy"),
        ),
        "granite_dark": _get_or_create_lean_pbr(
            "Mat_JP_Granite_Dark",
            "#464b50",
            roughness=0.78,
            metallic=0.02,
            passed_mats=passed_mats,
            alias_keys=("granite_dark", "basalt_dark"),
        ),
        "cedar_dark_tex": _get_or_create_lean_pbr(
            "Mat_JP_Cedar_Dark_Tex",
            "#524236",
            roughness=0.66,
            metallic=0.0,
            passed_mats=passed_mats,
            alias_keys=("cedar_dark_tex", "cedar_dark", "bark_cherry"),
        ),
        "cedar_timber": _get_or_create_lean_pbr(
            "Mat_JP_Cedar_Timber",
            "#b88a58",
            roughness=0.66,
            metallic=0.0,
            passed_mats=passed_mats,
            alias_keys=("cedar_timber", "hinoki_warm", "hinoki"),
        ),
        "vermilion_lacquer": _get_or_create_lean_pbr(
            "Mat_JP_Vermilion_Lacquer",
            "#b82e1f",
            roughness=0.40,
            metallic=0.04,
            passed_mats=passed_mats,
            alias_keys=("vermilion_lacquer", "vermilion"),
        ),
        "cloth_red": _get_or_create_lean_pbr(
            "Mat_JP_Cloth_Red",
            "#a82422",
            roughness=0.90,
            metallic=0.0,
            passed_mats=passed_mats,
            alias_keys=("cloth_red",),
        ),
    }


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


# ---------------------------------------------------------------------------
# Tree Root-Bed Spatial Configurations (6 Perimeter Trees)
# ---------------------------------------------------------------------------


def _resolve_tree_centers(layout: Optional[Dict[str, Any]]) -> Dict[str, Tuple[float, float, str]]:
    """Resolve canonical `(tx, tz, species)` for the 6 perimeter trees from layout or defaults."""
    resolved: Dict[str, Tuple[float, float, str]] = {}
    for entry in DEFAULT_PERIMETER_TREES:
        pos = entry["position"]
        resolved[entry["id"]] = (float(pos[0]), float(pos[2]), str(entry["species"]))

    if isinstance(layout, dict):
        tf = layout.get("terrainFeatures")
        if isinstance(tf, dict):
            ptrees = tf.get("perimeterTrees")
            if isinstance(ptrees, list):
                for item in ptrees:
                    if not isinstance(item, dict):
                        continue
                    tid = item.get("id")
                    pos = item.get("position")
                    if tid in resolved and isinstance(pos, (list, tuple)) and len(pos) >= 3:
                        species = str(item.get("species", resolved[tid][2]))
                        resolved[tid] = (float(pos[0]), float(pos[2]), species)
    return resolved


class _MossArcSpec:
    """Parametric definition of an organic crescent/ring moss root bed around one tree."""

    __slots__ = (
        "tree_id",
        "cx",
        "cz",
        "on_terrace",
        "start_deg",
        "end_deg",
        "n_segs",
        "r_in",
        "r_out",
        "crest_h",
        "seed",
        "clamp_bounds",
    )

    def __init__(
        self,
        tree_id: str,
        cx: float,
        cz: float,
        *,
        on_terrace: bool,
        start_deg: float,
        end_deg: float,
        n_segs: int,
        r_in: float,
        r_out: float,
        crest_h: float,
        seed: int,
        clamp_bounds: Optional[Tuple[float, float, float, float]] = None,
    ) -> None:
        self.tree_id = tree_id
        self.cx = float(cx)
        self.cz = float(cz)
        self.on_terrace = bool(on_terrace)
        self.start_deg = float(start_deg)
        self.end_deg = float(end_deg)
        self.n_segs = int(n_segs)
        self.r_in = float(r_in)
        self.r_out = float(r_out)
        self.crest_h = float(crest_h)
        self.seed = int(seed)
        self.clamp_bounds = clamp_bounds


def _eval_arc_profile(
    spec: _MossArcSpec,
    u_arc: float,
    v_rad: float,
) -> Tuple[float, float, float]:
    """Evaluate exact Three.js `(wx, wy, wz)` on the organic crescent moss root bed."""
    ang_deg = spec.start_deg + (spec.end_deg - spec.start_deg) * u_arc
    ang = math.radians(ang_deg)

    phi1 = _hash_float(spec.seed * 31 + 1) * math.tau
    phi2 = _hash_float(spec.seed * 31 + 2) * math.tau

    end_env = math.sin(math.pi * max(0.02, min(0.98, u_arc))) ** 0.42
    width_scale = 0.62 + 0.38 * end_env
    height_scale = 0.48 + 0.52 * end_env

    r_wobble_in = 0.032 * math.sin(u_arc * math.pi * 3.0 + phi1)
    r_wobble_out = 0.068 * math.sin(u_arc * math.pi * 2.5 + phi2) + 0.028 * math.cos(u_arc * math.pi * 5.0 + phi1)
    h_wave = 1.0 + 0.12 * math.sin(u_arc * math.pi * 3.0 + phi2)

    r_mid = 0.5 * (spec.r_in + spec.r_out)
    half_w = 0.5 * (spec.r_out - spec.r_in) * width_scale
    r_in_loc = max(0.32, r_mid - half_w + r_wobble_in)
    r_out_loc = r_mid + half_w + r_wobble_out

    r = r_in_loc + (r_out_loc - r_in_loc) * v_rad
    wx = spec.cx + math.cos(ang) * r
    wz = spec.cz + math.sin(ang) * r

    if spec.clamp_bounds is not None:
        xmin, xmax, zmin, zmax = spec.clamp_bounds
        wx = max(xmin, min(xmax, wx))
        wz = max(zmin, min(zmax, wz))

    gy = _eval_surface_y(wx, wz, on_terrace=spec.on_terrace)

    if v_rad <= 0.001 or v_rad >= 0.999:
        local_h = -0.015
    else:
        arch = math.sin(math.pi * v_rad) ** 0.72
        local_h = spec.crest_h * height_scale * h_wave * arch
        max_local = 0.094 if spec.on_terrace else max(0.065, 0.098 - gy)
        local_h = min(local_h, max_local)

    return (wx, gy + local_h, wz)


def _eval_arc_normal_bl(spec: _MossArcSpec, u_arc: float, v_rad: float) -> Vector:
    """Compute local upward (+Z Blender) moss surface normal via finite differences."""
    du = 0.02
    dv = 0.03
    p_u0 = t2b_vec(*_eval_arc_profile(spec, max(0.02, u_arc - du), v_rad))
    p_u1 = t2b_vec(*_eval_arc_profile(spec, min(0.98, u_arc + du), v_rad))
    p_v0 = t2b_vec(*_eval_arc_profile(spec, u_arc, max(0.08, v_rad - dv)))
    p_v1 = t2b_vec(*_eval_arc_profile(spec, u_arc, min(0.92, v_rad + dv)))
    n = (p_v1 - p_v0).cross(p_u1 - p_u0)
    if n.length < 1e-6:
        return Vector((0.0, 0.0, 1.0))
    n.normalize()
    if n.z < 0.0:
        n = -n
    # Blend slightly toward vertical so leaves always keep crisp upward sky-facing orientation
    return (n * 0.78 + Vector((0.0, 0.0, 0.22))).normalized()


# ---------------------------------------------------------------------------
# 1. Sculpted Ring-Shaped Low-Mounded Moss Root Beds (`Mat_JP_Moss_Ground`)
# ---------------------------------------------------------------------------


def _append_moss_root_arc(
    bm: bmesh.types.BMesh,
    uv_layer: Any,
    spec: _MossArcSpec,
    mat_idx: int,
    smooth_flags: List[bool],
) -> None:
    """Append one organic multi-facet crescent moss root bed (`6 * n_segs + 6` tris, +Z normals)."""
    n_segs = spec.n_segs
    v_samples = (0.0, 0.34, 0.68, 1.0)
    uv_scale = MATERIAL_UV_RATES["Mat_JP_Moss_Ground"]

    rows: List[List[bmesh.types.BMVert]] = []
    for i in range(n_segs + 1):
        u_arc = i / float(n_segs)
        row: List[bmesh.types.BMVert] = []
        for v_rad in v_samples:
            wx, wy, wz = _eval_arc_profile(spec, u_arc, v_rad)
            row.append(bm.verts.new(t2b_vec(wx, wy, wz)))
        rows.append(row)

    arc_span_deg = spec.end_deg - spec.start_deg
    tip_deg_off = max(6.0, min(14.0, abs(arc_span_deg) * 0.055))
    sign_dir = 1.0 if arc_span_deg >= 0.0 else -1.0

    def _make_end_tip(ang_deg: float) -> bmesh.types.BMVert:
        ang = math.radians(ang_deg)
        r_mid = 0.5 * (spec.r_in + spec.r_out)
        wx = spec.cx + math.cos(ang) * r_mid
        wz = spec.cz + math.sin(ang) * r_mid
        if spec.clamp_bounds is not None:
            xmin, xmax, zmin, zmax = spec.clamp_bounds
            wx = max(xmin, min(xmax, wx))
            wz = max(zmin, min(zmax, wz))
        gy = _eval_surface_y(wx, wz, on_terrace=spec.on_terrace)
        return bm.verts.new(t2b_vec(wx, gy - 0.014, wz))

    v_start_tip = _make_end_tip(spec.start_deg - sign_dir * tip_deg_off)
    v_end_tip = _make_end_tip(spec.end_deg + sign_dir * tip_deg_off)

    created_faces: List[bmesh.types.BMFace] = []

    def _add_face(vseq: Sequence[bmesh.types.BMVert]) -> None:
        f = bm.faces.new(vseq)
        f.material_index = mat_idx
        for lp in f.loops:
            co = lp.vert.co
            lp[uv_layer].uv = (co.x * uv_scale, co.y * uv_scale)
        created_faces.append(f)
        smooth_flags.append(True)

    r0 = rows[0]
    _add_face((v_start_tip, r0[1], r0[0]))
    _add_face((v_start_tip, r0[2], r0[1]))
    _add_face((v_start_tip, r0[3], r0[2]))

    for i in range(n_segs):
        ra = rows[i]
        rb = rows[i + 1]
        for j in range(3):
            _add_face((ra[j], ra[j + 1], rb[j + 1], rb[j]))

    rn = rows[-1]
    _add_face((v_end_tip, rn[0], rn[1]))
    _add_face((v_end_tip, rn[1], rn[2]))
    _add_face((v_end_tip, rn[2], rn[3]))

    bmesh.ops.recalc_face_normals(bm, faces=created_faces)
    bm.normal_update()
    avg_nz = sum(f.normal.z for f in created_faces) / max(1, len(created_faces))
    if avg_nz < 0.0:
        bmesh.ops.reverse_faces(bm, faces=created_faces)
        bm.normal_update()


# ---------------------------------------------------------------------------
# 2. Angular Weathered Exposed-Root Granite Accent Stones (Slanted Cleaved Top)
# ---------------------------------------------------------------------------


def _append_weathered_accent_stone(
    bm: bmesh.types.BMesh,
    uv_layer: Any,
    center_t: Tuple[float, float, float],
    rx: float,
    ry_h: float,
    rz: float,
    yaw: float,
    *,
    sides: int = 5,
    mat_idx: int = 1,
    mat_name: str = "Mat_JP_Granite_Stone",
    seed: int = 1901,
    smooth_flags: List[bool],
) -> None:
    """Append a watertight closed cleaved Kyoto granite root boulder with slanted top plateau.

    - `sides=5`: 3 bottom + 10 battered angular flanks + 3 slanted cleaved top = 16 tris
    - `sides=4`: 2 bottom + 8 battered angular flanks + 2 slanted cleaved top = 12 tris
    Avoids pyramid apexes in favor of authentic hand-split Kyoto granite cleavage planes.
    """
    cx, cy, cz = center_t
    ca, sa = math.cos(yaw), math.sin(yaw)
    uv_scale = MATERIAL_UV_RATES.get(mat_name, 0.70)

    def _to_bl(lx: float, ly: float, lz: float) -> Vector:
        wx = cx + lx * ca - lz * sa
        wz = cz + lx * sa + lz * ca
        return t2b_vec(wx, cy + ly, wz)

    bot_ring: List[bmesh.types.BMVert] = []
    top_ring: List[bmesh.types.BMVert] = []

    # Natural sedimentary cleavage dip angle & horizontal boulder shear
    dip_ang = _hash_float(seed * 17 + 1) * math.tau
    dip_dx, dip_dz = math.cos(dip_ang), math.sin(dip_ang)
    shear_x = (_hash_float(seed * 19 + 2) - 0.5) * rx * 0.26
    shear_z = (_hash_float(seed * 19 + 3) - 0.5) * rz * 0.26

    for k in range(sides):
        ang_bl = math.tau * k / sides + (_hash_float(seed * 23 + k * 5 + 1) - 0.5) * (0.42 / sides)
        r_var_b = 0.86 + 0.28 * _hash_float(seed * 23 + k * 5 + 2)
        r_var_t = 0.54 + 0.22 * _hash_float(seed * 23 + k * 5 + 3)

        dx_u = math.cos(ang_bl)
        dz_u = -math.sin(ang_bl)

        # Tilted granite fracture plane across top + subtle chipped facet variation
        slope_proj = dx_u * dip_dx + dz_u * dip_dz
        h_top = ry_h * (0.76 + 0.22 * slope_proj + 0.08 * (_hash_float(seed * 23 + k * 5 + 4) - 0.5))

        bot_ring.append(bm.verts.new(_to_bl(dx_u * rx * r_var_b, -0.025, dz_u * rz * r_var_b)))
        top_ring.append(
            bm.verts.new(
                _to_bl(
                    dx_u * rx * r_var_t + shear_x,
                    h_top,
                    dz_u * rz * r_var_t + shear_z,
                )
            )
        )

    created: List[bmesh.types.BMFace] = []

    def _add_stone_face(vseq: Sequence[bmesh.types.BMVert]) -> None:
        f = bm.faces.new(vseq)
        f.material_index = mat_idx
        created.append(f)
        smooth_flags.append(False)

    # Closed bottom cap
    for k in range(1, sides - 1):
        _add_stone_face((bot_ring[0], bot_ring[k + 1], bot_ring[k]))

    # Battered angular granite flanks
    for k in range(sides):
        kn = (k + 1) % sides
        _add_stone_face((bot_ring[k], bot_ring[kn], top_ring[kn], top_ring[k]))

    # Slanted cleaved top plateau (triangulated for crisp angular mineral ridge)
    for k in range(1, sides - 1):
        _add_stone_face((top_ring[0], top_ring[k], top_ring[k + 1]))

    bmesh.ops.recalc_face_normals(bm, faces=created)
    bm.normal_update()
    vol = 0.0
    for f in created:
        vs = [v.co for v in f.verts]
        v0 = vs[0]
        for i in range(1, len(vs) - 1):
            vol += v0.dot(vs[i].cross(vs[i + 1])) / 6.0
    if vol < 0.0:
        bmesh.ops.reverse_faces(bm, faces=created)
        bm.normal_update()

    for f in created:
        ax, ay, az = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for lp in f.loops:
            co = lp.vert.co
            if az >= ax and az >= ay:
                lp[uv_layer].uv = (co.x * uv_scale, co.y * uv_scale)
            elif ax >= ay:
                lp[uv_layer].uv = (co.y * uv_scale, co.z * uv_scale)
            else:
                lp[uv_layer].uv = (co.x * uv_scale, co.z * uv_scale)


# ---------------------------------------------------------------------------
# 3. Sculpted 5-Sided Black Pine Cones (`matsubokkuri`) — 20 tris Watertight
# ---------------------------------------------------------------------------


def _append_pine_cone(
    bm: bmesh.types.BMesh,
    uv_layer: Any,
    center_t: Tuple[float, float, float],
    length: float,
    radius: float,
    yaw: float,
    pitch: float,
    *,
    mat_idx: int = 0,
    mat_name: str = "Mat_JP_Cedar_Dark_Tex",
    seed: int = 3101,
    smooth_flags: List[bool],
) -> None:
    """Sculpt a 20-tri watertight 5-sided Fibonacci-staggered Japanese Black Pine cone.

    Ovoid-conical proportions: blunt woody stem base -> 5-vert lower bract ring ->
    36-deg staggered 5-vert upper bract ring -> tapered conical tip (5 + 10 + 5 = 20 tris).
    """
    c_bl = t2b_vec(*center_t)
    roll = _hash_float(seed * 29 + 1) * math.tau
    rot_m = Euler((pitch, roll, yaw), "XYZ").to_matrix()
    uv_scale = MATERIAL_UV_RATES.get(mat_name, 0.75)

    # Local +X runs from blunt woody base (-0.45*L) toward tapered apex (+0.55*L)
    v_base = bm.verts.new(c_bl + rot_m @ Vector((-length * 0.45, 0.0, 0.0)))
    v_apex = bm.verts.new(c_bl + rot_m @ Vector((length * 0.55, 0.0, 0.0)))

    ring_lo: List[bmesh.types.BMVert] = []
    ring_hi: List[bmesh.types.BMVert] = []
    r_lo = radius * 1.00
    r_hi = radius * 0.72

    for k in range(5):
        a_lo = math.tau * k / 5.0
        a_hi = a_lo + math.pi / 5.0  # 36-deg Fibonacci spiral bract stagger
        p_lo = Vector((-length * 0.16, math.cos(a_lo) * r_lo, math.sin(a_lo) * r_lo))
        p_hi = Vector((length * 0.22, math.cos(a_hi) * r_hi, math.sin(a_hi) * r_hi))
        ring_lo.append(bm.verts.new(c_bl + rot_m @ p_lo))
        ring_hi.append(bm.verts.new(c_bl + rot_m @ p_hi))

    created: List[bmesh.types.BMFace] = []

    def _add_cone_tri(vseq: Sequence[bmesh.types.BMVert]) -> None:
        f = bm.faces.new(vseq)
        f.material_index = mat_idx
        created.append(f)
        smooth_flags.append(False)

    for k in range(5):
        kn = (k + 1) % 5
        _add_cone_tri((v_base, ring_lo[kn], ring_lo[k]))
        _add_cone_tri((ring_lo[k], ring_lo[kn], ring_hi[k]))
        _add_cone_tri((ring_lo[kn], ring_hi[kn], ring_hi[k]))
        _add_cone_tri((ring_hi[k], ring_hi[kn], v_apex))

    bmesh.ops.recalc_face_normals(bm, faces=created)
    bm.normal_update()
    vol = 0.0
    for f in created:
        vs = [v.co for v in f.verts]
        vol += vs[0].dot(vs[1].cross(vs[2])) / 6.0
    if vol < 0.0:
        bmesh.ops.reverse_faces(bm, faces=created)
        bm.normal_update()

    u_off = _hash_float(seed * 41 + 2) * 0.5
    v_off = _hash_float(seed * 41 + 3) * 0.5
    for f in created:
        ax, ay, az = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for lp in f.loops:
            d = lp.vert.co - c_bl
            if az >= ax and az >= ay:
                lp[uv_layer].uv = (u_off + d.x * uv_scale * 2.4, v_off + d.y * uv_scale * 2.4)
            elif ax >= ay:
                lp[uv_layer].uv = (u_off + d.y * uv_scale * 2.4, v_off + d.z * uv_scale * 2.4)
            else:
                lp[uv_layer].uv = (u_off + d.x * uv_scale * 2.4, v_off + d.z * uv_scale * 2.4)


# ---------------------------------------------------------------------------
# 4. Curled 5-Lobed Fallen Maple Leaves (`Momiji`) — 4 tris, Moss-Hugging +Z
# ---------------------------------------------------------------------------


def _append_curled_maple_leaf(
    bm: bmesh.types.BMesh,
    uv_layer: Any,
    center_t: Tuple[float, float, float],
    moss_normal_bl: Vector,
    scale: float,
    yaw: float,
    *,
    mat_idx: int,
    mat_name: str,
    seed: int,
    smooth_flags: List[bool],
) -> None:
    """Sculpt a curled 5-lobed palmate Momiji fallen leaf hugging the local moss slope (4 tris)."""
    c_bl = t2b_vec(*center_t)

    # Build orthonormal frame aligned to local moss normal so leaves kiss curved slopes cleanly
    n_ax = moss_normal_bl.normalized()
    ref_x = Vector((math.cos(yaw), math.sin(yaw), 0.0))
    u_ax = (ref_x - n_ax * ref_x.dot(n_ax))
    if u_ax.length < 1e-5:
        u_ax = Vector((1.0, 0.0, 0.0))
    else:
        u_ax.normalize()
    v_ax = n_ax.cross(u_ax).normalized()

    curl = 0.80 + 0.40 * _hash_float(seed * 29 + 3)

    # Crisp 5-lobed palmate Momiji maple silhouette with gentle upward lobe cupping (+5..12mm)
    local_pts: Tuple[Tuple[float, float, float], ...] = (
        (0.00, -0.36, 0.000),              # 0: petiole hub kissing moss
        (0.98, 0.04, 0.006 * curl),        # 1: sharp lower-right lobe
        (0.60, 0.78, 0.009 * curl),        # 2: upper-right lobe
        (0.00, 1.14, 0.012 * curl),        # 3: pointed central apical maple tip
        (-0.60, 0.78, 0.009 * curl),       # 4: upper-left lobe
        (-0.98, 0.04, 0.006 * curl),       # 5: sharp lower-left lobe
    )

    verts: List[bmesh.types.BMVert] = [
        bm.verts.new(c_bl + u_ax * (lx * scale) + v_ax * (ly * scale) + n_ax * lz)
        for lx, ly, lz in local_pts
    ]

    uv_scale = MATERIAL_UV_RATES.get(mat_name, 0.75)
    u_off = _hash_float(seed * 37 + 4) * 0.65
    v_off = _hash_float(seed * 37 + 5) * 0.65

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
        smooth_flags.append(False)

    bm.normal_update()
    for f in created:
        if f.normal.z < 0.0:
            f.normal_flip()


# ---------------------------------------------------------------------------
# Mesh Finalization Helper
# ---------------------------------------------------------------------------


def _finalize_merged_mesh(
    name: str,
    bm: bmesh.types.BMesh,
    parent_empty: bpy.types.Object,
    materials: Sequence[bpy.types.Material],
    smooth_flags: Sequence[bool],
) -> bpy.types.Object:
    bm.normal_update()
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)

    if len(mesh.polygons) > 0:
        if len(smooth_flags) == len(mesh.polygons):
            mesh.polygons.foreach_set("use_smooth", list(smooth_flags))
        else:
            mesh.polygons.foreach_set("use_smooth", [False] * len(mesh.polygons))

    if len(mesh.uv_layers) > 0:
        mesh.uv_layers[0].name = "UVMap"
        mesh.uv_layers.active = mesh.uv_layers[0]
        mesh.uv_layers[0].active_render = True

    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])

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


def _count_mesh_tris(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


# ---------------------------------------------------------------------------
# Master Layout Specs (Moss Arcs, Stones, Pine Cones & Maple Leaf Clusters)
# ---------------------------------------------------------------------------


def _build_all_moss_arc_specs(
    tree_centers: Dict[str, Tuple[float, float, str]],
) -> Dict[str, _MossArcSpec]:
    """Construct collision-free organic crescent moss root bed specs around all 6 trees."""
    sw_x, sw_z, _ = tree_centers["Tree_JP_Momiji_SW"]
    se_x, se_z, _ = tree_centers["Tree_JP_BlackPine_SE"]
    ne_x, ne_z, _ = tree_centers["Tree_JP_Momiji_NE"]
    nw_x, nw_z, _ = tree_centers["Tree_JP_BlackPine_NW"]
    n1_x, n1_z, _ = tree_centers["Tree_JP_BlackPine_N1"]
    n2_x, n2_z, _ = tree_centers["Tree_JP_Momiji_N2"]

    return {
        # 1. Momiji SW (-16.0, 14.5): clear of S boulder (-15.8, 15.6) & Detail_21 mound (-15.05, 14.78)
        "Tree_JP_Momiji_SW": _MossArcSpec(
            "Tree_JP_Momiji_SW",
            sw_x,
            sw_z,
            on_terrace=False,
            start_deg=152.0,
            end_deg=336.0,
            n_segs=5,
            r_in=0.36,
            r_out=1.02,
            crest_h=0.088,
            seed=1901,
            clamp_bounds=(OUTER_X_MIN + 0.12, OUTER_X_MAX - 0.12, OUTER_Z_MIN + 0.12, OUTER_Z_MAX - 0.12),
        ),
        # 2. BlackPine SE (15.5, 13.8): sweeping 234-deg arc clear of NW Detail_21 mound (14.82, 13.22)
        "Tree_JP_BlackPine_SE": _MossArcSpec(
            "Tree_JP_BlackPine_SE",
            se_x,
            se_z,
            on_terrace=False,
            start_deg=-82.0,
            end_deg=152.0,
            n_segs=5,
            r_in=0.38,
            r_out=1.06,
            crest_h=0.090,
            seed=1902,
            clamp_bounds=(OUTER_X_MIN + 0.12, OUTER_X_MAX - 0.12, OUTER_Z_MIN + 0.12, OUTER_Z_MAX - 0.12),
        ),
        # 3. Momiji NE (16.0, 0.60, -15.0): sits on Inari terrace top (Y=0.602); cradles trunk + boulder
        #    at (15.6, -14.8) cleanly outside boulder footprint & inside terrace edge X<=16.30, Z>=-15.68!
        "Tree_JP_Momiji_NE": _MossArcSpec(
            "Tree_JP_Momiji_NE",
            ne_x - 0.36,
            ne_z + 0.24,
            on_terrace=True,
            start_deg=80.0,
            end_deg=236.0,
            n_segs=4,
            r_in=0.64,
            r_out=1.00,
            crest_h=0.082,
            seed=1903,
            clamp_bounds=(TERRACE_X_MIN + 0.15, TERRACE_X_MAX - 0.10, TERRACE_Z_MIN + 0.10, TERRACE_Z_MAX - 0.15),
        ),
        # 4. BlackPine NW (-16.2, -14.8): sweeping 250-deg arc clear of Onsen screen (-15.32, -13.86)
        "Tree_JP_BlackPine_NW": _MossArcSpec(
            "Tree_JP_BlackPine_NW",
            nw_x,
            nw_z,
            on_terrace=False,
            start_deg=102.0,
            end_deg=352.0,
            n_segs=5,
            r_in=0.38,
            r_out=1.00,
            crest_h=0.088,
            seed=1904,
            clamp_bounds=(OUTER_X_MIN + 0.12, OUTER_X_MAX - 0.12, OUTER_Z_MIN + 0.12, OUTER_Z_MAX - 0.12),
        ),
        # 5. BlackPine N1 (-2.5, -14.8): clear of WSW Detail_21 mound (-3.12, -14.55) & N path (Z=-13.8)
        "Tree_JP_BlackPine_N1": _MossArcSpec(
            "Tree_JP_BlackPine_N1",
            n1_x,
            n1_z,
            on_terrace=False,
            start_deg=208.0,
            end_deg=382.0,
            n_segs=5,
            r_in=0.36,
            r_out=0.98,
            crest_h=0.084,
            seed=1905,
            clamp_bounds=(OUTER_X_MIN + 0.12, OUTER_X_MAX - 0.12, OUTER_Z_MIN + 0.12, OUTER_Z_MAX - 0.12),
        ),
        # 6. Momiji N2 (4.5, -14.5): clear of W Detail_21 mound (3.86, -14.62), NE boulder (5.4, -15.8) & N stepping stone
        "Tree_JP_Momiji_N2": _MossArcSpec(
            "Tree_JP_Momiji_N2",
            n2_x,
            n2_z,
            on_terrace=False,
            start_deg=-18.0,
            end_deg=128.0,
            n_segs=5,
            r_in=0.36,
            r_out=0.74,
            crest_h=0.084,
            seed=1906,
            clamp_bounds=(OUTER_X_MIN + 0.12, OUTER_X_MAX - 0.12, OUTER_Z_MIN + 0.12, OUTER_Z_MAX - 0.12),
        ),
    }


# 10 angular weathered exposed-root granite accent stones (`ne-jime-ishi`):
# 5 primary 5-sided cleaved stones (16 tris) + 5 companion 4-sided cleaved stones (12 tris) = 140 tris.
# (tree_id, ang_deg, radius_m, rx, ry_h, rz, yaw_rad, sides, mat_slot, seed)
_ACCENT_STONE_SPECS: Tuple[Tuple[str, float, float, float, float, float, float, int, int, int], ...] = (
    # Momiji SW: nestled in WNW & NE root flare pockets
    ("Tree_JP_Momiji_SW", 214.0, 0.68, 0.25, 0.21, 0.20, 0.45, 5, 1, 2101),
    ("Tree_JP_Momiji_SW", 312.0, 0.72, 0.18, 0.14, 0.15, 1.32, 4, 2, 2102),
    # BlackPine SE: primary dark boulder between S & NE nebari roots + pale SW companion
    ("Tree_JP_BlackPine_SE", 24.0, 0.74, 0.28, 0.23, 0.22, 2.05, 5, 2, 2201),
    ("Tree_JP_BlackPine_SE", 132.0, 0.76, 0.20, 0.15, 0.16, 0.80, 4, 1, 2202),
    # Momiji NE (Inari Terrace Y=0.602): crisp granite accent tucked cleanly outside SW boulder foot
    ("Tree_JP_Momiji_NE", 136.0, 0.86, 0.20, 0.16, 0.17, 1.65, 5, 1, 2301),
    # BlackPine NW: primary pale granite WNW between root flares + dark NE companion
    ("Tree_JP_BlackPine_NW", 206.0, 0.68, 0.25, 0.20, 0.20, 0.35, 5, 1, 2401),
    ("Tree_JP_BlackPine_NW", 322.0, 0.72, 0.18, 0.14, 0.15, 2.40, 4, 2, 2402),
    # BlackPine N1: dark cleaved stone tucked NE between NNW & E nebari roots
    ("Tree_JP_BlackPine_N1", 312.0, 0.68, 0.23, 0.19, 0.19, 1.12, 4, 2, 2501),
    # Momiji N2: primary pale granite stone in SE V-crotch + dark SSW companion facing north path
    ("Tree_JP_Momiji_N2", 46.0, 0.72, 0.25, 0.20, 0.19, 2.60, 5, 1, 2601),
    ("Tree_JP_Momiji_N2", 118.0, 0.68, 0.17, 0.13, 0.14, 0.65, 4, 2, 2602),
)


def _compute_stone_world_footprints(
    arc_specs: Dict[str, _MossArcSpec],
) -> List[Tuple[str, float, float, float, float, float, float, float, int, int, int]]:
    """Resolve world `(tid, sx, gy, sz, rx, ry_h, rz, yaw, sides, m_slot, seed)` for all stones."""
    out: List[Tuple[str, float, float, float, float, float, float, float, int, int, int]] = []
    for tid, ang_deg, rad, rx, ry_h, rz, yaw, sides, m_slot, seed in _ACCENT_STONE_SPECS:
        spec = arc_specs[tid]
        ang = math.radians(ang_deg)
        sx = spec.cx + math.cos(ang) * rad
        sz = spec.cz + math.sin(ang) * rad
        if spec.clamp_bounds is not None:
            xmin, xmax, zmin, zmax = spec.clamp_bounds
            sx = max(xmin + rx, min(xmax - rx, sx))
            sz = max(zmin + rz, min(zmax - rz, sz))
        gy = _eval_surface_y(sx, sz, on_terrace=spec.on_terrace)
        out.append((tid, sx, gy, sz, rx, ry_h, rz, yaw, sides, m_slot, seed))
    return out


# 9 Sculpted 5-Sided Black Pine Cones (`matsubokkuri`) @ 20 tris each = 180 tris.
# Placed cleanly clear of all accent stones & tree trunks along each pine root moss bed.
# (tree_id, u_arc, v_rad, length, radius, yaw, pitch, mat_slot, seed)
_PINE_CONE_SPECS: Tuple[Tuple[str, float, float, float, float, float, float, int, int], ...] = (
    # Tree_JP_BlackPine_SE (3 cones: pair nestled E/SE + third tucked S clear of both stones)
    ("Tree_JP_BlackPine_SE", 0.20, 0.56, 0.152, 0.048, 0.42, 0.12, 0, 3101),
    ("Tree_JP_BlackPine_SE", 0.62, 0.48, 0.142, 0.045, 1.85, -0.10, 1, 3102),
    ("Tree_JP_BlackPine_SE", 0.72, 0.64, 0.148, 0.047, 2.75, 0.11, 0, 3103),
    # Tree_JP_BlackPine_NW (3 cones tucked SW, N & E clear of WNW & NE stones)
    ("Tree_JP_BlackPine_NW", 0.18, 0.54, 0.150, 0.047, -0.65, 0.10, 0, 3201),
    ("Tree_JP_BlackPine_NW", 0.62, 0.46, 0.140, 0.044, 1.15, -0.12, 1, 3202),
    ("Tree_JP_BlackPine_NW", 0.70, 0.62, 0.146, 0.046, 2.20, 0.09, 0, 3203),
    # Tree_JP_BlackPine_N1 (2 cones nestled NNW & E clear of NE stone & N path)
    ("Tree_JP_BlackPine_N1", 0.30, 0.50, 0.148, 0.047, 0.90, 0.11, 0, 3301),
    ("Tree_JP_BlackPine_N1", 0.82, 0.58, 0.140, 0.044, -1.25, -0.09, 1, 3302),
    # Tree_JP_Momiji_N2 (1 stray pine cone tucked on E mossy shoulder clear of SE stone)
    ("Tree_JP_Momiji_N2", 0.14, 0.64, 0.142, 0.045, 2.10, 0.10, 0, 3401),
)


# 22 Curled Vermilion, Deep Crimson & Golden-Ochre Fallen Maple Leaves @ 4 tris each = 88 tris.
# Grouped into natural 2-3 leaf autumn micro-clusters strictly clear of every accent stone!
# (tree_id, u_arc, v_rad, scale, yaw, mat_slot, seed)
_MAPLE_LEAF_SPECS: Tuple[Tuple[str, float, float, float, float, int, int], ...] = (
    # Tree_JP_Momiji_SW (7 leaves: SW 3-leaf cluster + N 4-leaf cluster, strictly clear of 214° & 312° stones!)
    ("Tree_JP_Momiji_SW", 0.06, 0.54, 0.100, 2.15, 2, 4107),
    ("Tree_JP_Momiji_SW", 0.13, 0.42, 0.108, 0.35, 3, 4101),
    ("Tree_JP_Momiji_SW", 0.19, 0.64, 0.096, 1.75, 1, 4102),
    ("Tree_JP_Momiji_SW", 0.52, 0.46, 0.114, 2.65, 2, 4103),
    ("Tree_JP_Momiji_SW", 0.58, 0.64, 0.100, 4.10, 1, 4104),
    ("Tree_JP_Momiji_SW", 0.65, 0.42, 0.106, 5.25, 3, 4105),
    ("Tree_JP_Momiji_SW", 0.72, 0.58, 0.102, 0.85, 2, 4106),
    # Tree_JP_Momiji_NE on Inari Terrace Y=0.602 (6 leaves in S & WNW clusters, clear of boulder & 136° stone!)
    ("Tree_JP_Momiji_NE", 0.08, 0.62, 0.110, 0.62, 2, 4201),
    ("Tree_JP_Momiji_NE", 0.16, 0.78, 0.098, 2.10, 1, 4202),
    ("Tree_JP_Momiji_NE", 0.60, 0.64, 0.114, 3.10, 3, 4203),
    ("Tree_JP_Momiji_NE", 0.68, 0.78, 0.104, 4.45, 2, 4204),
    ("Tree_JP_Momiji_NE", 0.82, 0.66, 0.100, 5.40, 1, 4205),
    ("Tree_JP_Momiji_NE", 0.92, 0.74, 0.108, 1.15, 3, 4206),
    # Tree_JP_Momiji_N2 (6 leaves in E pocket & S central cluster, strictly clear of 46° & 118° stones!)
    ("Tree_JP_Momiji_N2", 0.06, 0.44, 0.106, 0.45, 2, 4301),
    ("Tree_JP_Momiji_N2", 0.16, 0.38, 0.098, 1.95, 1, 4302),
    ("Tree_JP_Momiji_N2", 0.22, 0.56, 0.108, 3.05, 3, 4303),
    ("Tree_JP_Momiji_N2", 0.65, 0.42, 0.106, 4.10, 2, 4304),
    ("Tree_JP_Momiji_N2", 0.70, 0.64, 0.096, 5.35, 1, 4305),
    ("Tree_JP_Momiji_N2", 0.75, 0.46, 0.102, 1.10, 3, 4306),
    # Tree_JP_BlackPine_N1 (3 wind-drifted autumn momiji leaves clear of 312° stone!)
    ("Tree_JP_BlackPine_N1", 0.14, 0.54, 0.104, 1.20, 2, 4401),
    ("Tree_JP_BlackPine_N1", 0.40, 0.64, 0.096, 3.45, 1, 4402),
    ("Tree_JP_BlackPine_N1", 0.92, 0.46, 0.106, 5.10, 3, 4403),
)


def _build_moss_and_stones_object(
    parent_empty: bpy.types.Object,
    mats: Dict[str, bpy.types.Material],
    arc_specs: Dict[str, _MossArcSpec],
) -> bpy.types.Object:
    """Build merged `W2_19_Root_Moss_Stones` (6 organic moss root beds + 10 cleaved accent stones)."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    smooth_flags: List[bool] = []

    mat_list = [mats["moss_ground"], mats["granite_stone"], mats["granite_dark"]]
    mat_names = ("Mat_JP_Moss_Ground", "Mat_JP_Granite_Stone", "Mat_JP_Granite_Dark")

    # A. 6 organic multi-facet ring-shaped moss root beds (5*36 + 30 = 210 tris)
    for tid in (
        "Tree_JP_Momiji_SW",
        "Tree_JP_BlackPine_SE",
        "Tree_JP_Momiji_NE",
        "Tree_JP_BlackPine_NW",
        "Tree_JP_BlackPine_N1",
        "Tree_JP_Momiji_N2",
    ):
        _append_moss_root_arc(bm, uv_layer, arc_specs[tid], mat_idx=0, smooth_flags=smooth_flags)

    # B. 10 slanted-cleaved weathered granite accent stones (5*16 + 5*12 = 140 tris)
    for _, sx, gy, sz, rx, ry_h, rz, yaw, sides, m_slot, seed in _compute_stone_world_footprints(arc_specs):
        _append_weathered_accent_stone(
            bm,
            uv_layer,
            center_t=(sx, gy, sz),
            rx=rx,
            ry_h=ry_h,
            rz=rz,
            yaw=yaw,
            sides=sides,
            mat_idx=m_slot,
            mat_name=mat_names[m_slot],
            seed=seed,
            smooth_flags=smooth_flags,
        )

    return _finalize_merged_mesh(
        "W2_19_Root_Moss_Stones",
        bm,
        parent_empty,
        mat_list,
        smooth_flags,
    )


def _build_litter_object(
    parent_empty: bpy.types.Object,
    mats: Dict[str, bpy.types.Material],
    arc_specs: Dict[str, _MossArcSpec],
) -> bpy.types.Object:
    """Build merged `W2_19_Root_Litter` (9 5-sided pine cones + 22 clustered curled maple leaves)."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    smooth_flags: List[bool] = []

    mat_list = [
        mats["cedar_dark_tex"],
        mats["cedar_timber"],
        mats["vermilion_lacquer"],
        mats["cloth_red"],
    ]
    mat_names = (
        "Mat_JP_Cedar_Dark_Tex",
        "Mat_JP_Cedar_Timber",
        "Mat_JP_Vermilion_Lacquer",
        "Mat_JP_Cloth_Red",
    )

    # A. 9 Sculpted 5-sided Black Pine Cones (180 tris)
    for tid, u_arc, v_rad, ln, rad, yaw, pitch, m_slot, seed in _PINE_CONE_SPECS:
        spec = arc_specs[tid]
        wx, wy_moss, wz = _eval_arc_profile(spec, u_arc, v_rad)
        cone_y = wy_moss + rad * 0.64
        _append_pine_cone(
            bm,
            uv_layer,
            center_t=(wx, cone_y, wz),
            length=ln,
            radius=rad,
            yaw=yaw,
            pitch=pitch,
            mat_idx=m_slot,
            mat_name=mat_names[m_slot],
            seed=seed,
            smooth_flags=smooth_flags,
        )

    # B. 22 Clustered Curled Fallen Maple Leaves (88 tris)
    for tid, u_arc, v_rad, sc, yaw, m_slot, seed in _MAPLE_LEAF_SPECS:
        spec = arc_specs[tid]
        wx, wy_moss, wz = _eval_arc_profile(spec, u_arc, v_rad)
        moss_n = _eval_arc_normal_bl(spec, u_arc, v_rad)
        # Kiss local velvet moss cushion closely (+5..9mm micro-stagger prevents leaf-to-leaf Z-fighting)
        leaf_y = wy_moss + 0.005 + 0.0018 * (seed % 3)
        _append_curled_maple_leaf(
            bm,
            uv_layer,
            center_t=(wx, leaf_y, wz),
            moss_normal_bl=moss_n,
            scale=sc,
            yaw=yaw,
            mat_idx=m_slot,
            mat_name=mat_names[m_slot],
            seed=seed,
            smooth_flags=smooth_flags,
        )

    return _finalize_merged_mesh(
        "W2_19_Root_Litter",
        bm,
        parent_empty,
        mat_list,
        smooth_flags,
    )


# ---------------------------------------------------------------------------
# Public Wave 2 Contract Entry Point
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> dict:
    """Build `W2_19_*` perimeter tree root beds, accent stones, pine cones & maple litter."""
    parent_static = _ensure_parent_group(groups, "Japan_Static")
    mat_map = _resolve_materials(mats)
    tree_centers = _resolve_tree_centers(layout)
    arc_specs = _build_all_moss_arc_specs(tree_centers)

    moss_stones_obj = _build_moss_and_stones_object(parent_static, mat_map, arc_specs)
    litter_obj = _build_litter_object(parent_static, mat_map, arc_specs)

    objs = [moss_stones_obj, litter_obj]
    total_tris = sum(_count_mesh_tris(o) for o in objs)
    used_mats = sorted({m.name for o in objs for m in o.data.materials if m is not None})

    return {
        "module": MODULE_NAME,
        "objects": objs,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Blender Verification (`blender --background --factory-startup`)
# ---------------------------------------------------------------------------


def _is_inside_pond_water(x: float, z: float) -> bool:
    nx = (x - POND_CENTER_X) / POND_RX
    nz = (z - POND_CENTER_Z) / POND_RZ
    return (nx * nx + nz * nz) < 1.0


def _is_inside_onsen_water(x: float, z: float) -> bool:
    nx = (x - ONSEN_CENTER_X) / ONSEN_WATER_RX
    nz = (z - ONSEN_CENTER_Z) / ONSEN_WATER_RZ
    return (nx * nx + nz * nz) < 1.0


def _verify_connected_component_normals(obj: bpy.types.Object) -> Tuple[int, int]:
    """Verify every closed shell has positive signed volume and every open shell faces +Z."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    bm.normal_update()

    visited: set[int] = set()
    closed_cnt = 0
    open_cnt = 0

    for f in bm.faces:
        if f.index in visited:
            continue
        comp: List[bmesh.types.BMFace] = []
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

        comp_edges = {e for face in comp for e in face.edges}
        is_closed = len(comp) >= 4 and all(len(e.link_faces) == 2 for e in comp_edges)
        for e in comp_edges:
            if len(e.link_faces) == 2:
                assert e.is_contiguous, f"{obj.name} has non-contiguous winding edge"

        if is_closed:
            closed_cnt += 1
            vol = 0.0
            for face in comp:
                vs = [v.co for v in face.verts]
                v0 = vs[0]
                for i in range(1, len(vs) - 1):
                    vol += v0.dot(vs[i].cross(vs[i + 1])) / 6.0
            assert vol > 1e-7, f"{obj.name} closed shell has non-positive signed volume {vol:.8f}"
        else:
            open_cnt += 1
            min_nz = min(face.normal.z for face in comp)
            assert min_nz > 0.15, f"{obj.name} open shell has low/downward normal.z={min_nz:.3f}"

    bm.free()
    return closed_cnt, open_cnt


def _run_standalone_verification() -> None:
    """Self-verify contract, tri budget, lean materials, UVs, normals, bounds & collisions."""
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    layout_path = Path(__file__).resolve().parent.parent / "japan_layout.json"
    layout: Dict[str, Any] = {}
    if layout_path.is_file():
        layout = json.loads(layout_path.read_text(encoding="utf-8"))

    static_empty = bpy.data.objects.new("Japan_Static", None)
    static_empty.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(static_empty)
    groups = {"Japan_Static": static_empty}

    result = build_detail(layout, groups, mats=None)
    bpy.context.view_layer.update()

    # 1. Return dict schema
    assert isinstance(result, dict), "build_detail must return a dict"
    assert result["module"] == MODULE_NAME, f"Unexpected module name: {result.get('module')}"
    objs = result["objects"]
    assert isinstance(objs, list) and 1 <= len(objs) <= 2, f"Expected 1-2 merged meshes, got {len(objs)}"
    total_tris = result["triangles"]
    assert 350 <= total_tris <= 650, f"Total tris {total_tris} outside hard budget [350..650]"

    tree_centers = _resolve_tree_centers(layout)
    arc_specs = _build_all_moss_arc_specs(tree_centers)
    stones = _compute_stone_world_footprints(arc_specs)

    # 2. Verify zero leaf/pine-cone intersection with our accent stones
    for tid, u_arc, v_rad, ln, rad, *_ in _PINE_CONE_SPECS:
        wx, _, wz = _eval_arc_profile(arc_specs[tid], u_arc, v_rad)
        for s_tid, sx, _, sz, rx, _, rz, *_ in stones:
            if s_tid == tid:
                d = math.hypot(wx - sx, wz - sz)
                assert d >= max(rx, rz) + 0.08, f"Pine cone at {tid} u={u_arc} clips stone (d={d:.3f}m)"

    for tid, u_arc, v_rad, sc, *_ in _MAPLE_LEAF_SPECS:
        wx, _, wz = _eval_arc_profile(arc_specs[tid], u_arc, v_rad)
        for s_tid, sx, _, sz, rx, _, rz, *_ in stones:
            if s_tid == tid:
                d = math.hypot(wx - sx, wz - sz)
                assert d >= max(rx, rz) + sc * 0.85, f"Maple leaf at {tid} u={u_arc} clips stone (d={d:.3f}m)"

    recounted_tris = 0
    min_t = [1e9, 1e9, 1e9]
    max_t = [-1e9, -1e9, -1e9]

    for obj in objs:
        assert obj.name.startswith("W2_19_"), f"Object must be named W2_19_*, got {obj.name}"
        assert obj.parent == static_empty, f"{obj.name} not parented to Japan_Static"
        mesh = obj.data
        assert mesh is not None and len(mesh.polygons) > 0, f"{obj.name} has empty mesh"
        assert mesh.uv_layers.get("UVMap") is not None, f"{obj.name} missing UVMap"
        assert len(mesh.color_attributes) == 0, f"{obj.name} must not contain COLOR_0"

        tris = _count_mesh_tris(obj)
        recounted_tris += tris

        for mat in mesh.materials:
            assert mat is not None
            assert mat.name in ALLOWED_MATERIALS, f"Forbidden material {mat.name}"
            nt = mat.node_tree
            assert nt is not None
            bsdfs = [n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"]
            assert len(bsdfs) == 1, f"{mat.name} must use Principled BSDF"
            bsdf = bsdfs[0]
            assert abs(bsdf.inputs["Coat Weight"].default_value) < 1e-5, f"{mat.name} Coat != 0"
            assert abs(bsdf.inputs["Sheen Weight"].default_value) < 1e-5, f"{mat.name} Sheen != 0"
            assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5, f"{mat.name} Specular != 0.5"

        uv_data = mesh.uv_layers["UVMap"].data
        for poly in mesh.polygons:
            assert poly.area > 1e-6, f"{obj.name} degenerate polygon area {poly.area}"
            for li in poly.loop_indices:
                u, v = uv_data[li].uv
                assert math.isfinite(u) and math.isfinite(v), f"{obj.name} non-finite UV"

        mw = obj.matrix_world
        for v in mesh.vertices:
            wp = mw @ v.co
            tx, ty, tz = b2t(wp)
            for ax, val in enumerate((tx, ty, tz)):
                min_t[ax] = min(min_t[ax], val)
                max_t[ax] = max(max_t[ax], val)

            assert OUTER_X_MIN <= tx <= OUTER_X_MAX and OUTER_Z_MIN <= tz <= OUTER_Z_MAX, (
                f"{obj.name} out of outer bounds: Three=({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            assert not (CUTOUT_X_MIN <= tx <= CUTOUT_X_MAX and CUTOUT_Z_MIN <= tz <= CUTOUT_Z_MAX), (
                f"{obj.name} penetrated Cabin Cutout: Three=({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            assert not _is_inside_pond_water(tx, tz), (
                f"{obj.name} penetrated Koi Pond: Three=({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            assert not _is_inside_onsen_water(tx, tz), (
                f"{obj.name} penetrated Onsen water: Three=({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            assert not (ZEN_X_MIN <= tx <= ZEN_X_MAX and ZEN_Z_MIN <= tz <= ZEN_Z_MAX), (
                f"{obj.name} penetrated Zen gravel: Three=({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )

            for tid, (cx, cz, _) in tree_centers.items():
                d_trunk = math.hypot(tx - cx, tz - cz)
                assert d_trunk >= 0.26, (
                    f"{obj.name} penetrated solid trunk {tid}: d={d_trunk:.3f}m at ({tx:.3f}, {tz:.3f})"
                )

            for mx, mz, mr in _DETAIL21_MOSS_MOUNDS:
                d_m = math.hypot(tx - mx, tz - mz)
                assert d_m >= mr * 0.60, (
                    f"{obj.name} overlapped Detail_21 mound ({mx:.2f},{mz:.2f}): d={d_m:.3f}m at ({tx:.3f},{tz:.3f})"
                )

            if ty > 0.35:
                assert (
                    TERRACE_X_MIN + 0.05 <= tx <= TERRACE_X_MAX - 0.04
                    and TERRACE_Z_MIN + 0.04 <= tz <= TERRACE_Z_MAX - 0.05
                ), f"{obj.name} terrace vertex overhangs edge: Three=({tx:.3f}, {ty:.3f}, {tz:.3f})"

        closed_cnt, open_cnt = _verify_connected_component_normals(obj)
        print(
            f"  - {obj.name:24s}: {tris:4d} tris | closed={closed_cnt:2d}, open={open_cnt:2d} | "
            f"mats={[m.name for m in mesh.materials]}"
        )

    assert recounted_tris == total_tris, f"Triangle count mismatch: {recounted_tris} != {total_tris}"
    assert set(result["materials"]).issubset(ALLOWED_MATERIALS)
    print(f"[{MODULE_NAME}] VERIFIED OK | total_tris={total_tris} | materials={result['materials']}")
    print(
        f"  World BBox Three.js: min=({min_t[0]:.3f}, {min_t[1]:.3f}, {min_t[2]:.3f}) "
        f"max=({max_t[0]:.3f}, {max_t[1]:.3f}, {max_t[2]:.3f})"
    )


if __name__ == "__main__":
    _run_standalone_verification()
