#!/usr/bin/env python3
"""Wave 2 Detail Pack 07: Kyoto Lawn-Edge Take-akari Bamboo Path Lights (`w2_07_bamboo_lights.py`).

Sculpts three paired, diagonally-cut Kyoto Take-akari (`竹あかり`) hollow bamboo ground lanterns
nestled along quiet moss-lawn edges strictly outside the central Nordic Cabin cutout
(`X[-8.15..8.15] x Z[-7.65..7.65]`) and clear of all existing stone lanterns, `lanternGlows`,
Torii plaza props, stepping stones, azalea shrubs, dry-stream channels, and sibling Wave 2 assets:

1. `W2_07_Bamboo_Lights_Body` (parented to `Japan_Static`, 540 tris):
   - Organic 6-sided chamfered dark-granite river-cobble pad (`Mat_JP_Granite_Dark`) seated
     8mm into the moss ground (`Y = -0.008..+0.044m`) flanked by a companion river pebble
     and velvety Kyoto moss cushion (`Mat_JP_Moss_Ground`).
   - Paired tall + short hollow Moso bamboo culms (`Mat_JP_Bamboo_Stalk`, mapped cleanly onto
     individual single-stalk internode bands of `Japan_Bamboo_Albedo.png` at metric V scale)
     featuring raised lower bamboo node rings (`竹節`), steep 52-deg chamfered diagonal cut
     openings, and deeply recessed inner node diaphragms.
   - Sleek 8-sided woven dark-cedar stadium lashing collar (`Mat_JP_Cedar_Dark_Tex`) binding
     each twin pair cleanly around their lower waist with zero culm clipping.
2. `Emissive_W2_07_Bamboo_Glow` (parented to `Japan_Emissive`, 108 tris):
   - Six smooth-shaded, softly domed warm inner glow cores (`Mat_JP_Emissive_Lantern`) nestled
     strictly inside the six hollowed diagonal bamboo cutouts with >= 10mm wall clearance.

Placements (canonical Three.js +X right, +Y up, +Z front):
  - SW Lawn Edge : `(-7.85, 0.0, +9.80)`  facing SSW toward Torii-to-Jizo stepping stones
  - SE Lawn Edge : `(+6.45, 0.0, +12.50)` facing SSW across South-East moss lawn
  - North Lawn   : `(+1.80, 0.0, -11.40)` facing NNW toward northern stepping-stone loop

Coordinate contract:
  Three.js `(x, y, z)` -> Blender `(x, -z, y)`

Public API:
  def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict
"""

from __future__ import annotations

import json
import math
from collections import deque
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Matrix, Vector


# ---------------------------------------------------------------------------
# Spatial & Craft Constants (Canonical Three.js Space)
# ---------------------------------------------------------------------------

MODULE_NAME = "w2_07_bamboo_lights"

CUTOUT_X_HALF = 8.15
CUTOUT_Z_HALF = 7.65
ESTATE_X_HALF = 17.40
ESTATE_Z_HALF = 16.40

TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

ALLOWED_MATERIALS: frozenset[str] = frozenset(
    {
        "Mat_JP_Bamboo_Stalk",
        "Mat_JP_Cedar_Dark_Tex",
        "Mat_JP_Granite_Dark",
        "Mat_JP_Moss_Ground",
        "Mat_JP_Emissive_Lantern",
    }
)

# Metric box-UV rates matching build_japan_landmarks.py / details/__init__.py
_UV_RATES: dict[str, float] = {
    "Mat_JP_Bamboo_Stalk": 0.70,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Emissive_Lantern": 1.00,
}

# Clean single-stalk (u_min, u_max, v_node_center) inside `Japan_Bamboo_Albedo.png`
# Aligning `v_node_center` directly to each culm's sculpted `y_node` ridge eliminates dark seams
# and keeps the glowing diagonal cut scoop cleanly inside spotless bamboo internode grain.
_BAMBOO_STALK_BANDS: tuple[tuple[float, float, float], ...] = (
    (0.184, 0.230, 0.319),  # Warm golden-olive stalk 2
    (0.325, 0.372, 0.422),  # Fresh olive-green stalk 4
    (0.756, 0.804, 0.417),  # Seasoned green-gold stalk 10
    (0.397, 0.444, 0.314),  # Warm sage stalk 5
    (0.469, 0.517, 0.428),  # Rich olive stalk 6
    (0.112, 0.157, 0.235),  # Deep Kyoto jade stalk 1
)

# Standalone lean Principled BSDF fallback specs (Coat=0, Sheen=0, Specular IOR=0.5)
_FALLBACK_SPECS: dict[str, dict[str, Any]] = {
    "Mat_JP_Bamboo_Stalk": {
        "aliases": ("bamboo_stalk", "bamboo_green", "bamboo_dry", "bamboo"),
        "hex": "#5c7a42",
        "roughness": 0.48,
        "metallic": 0.0,
    },
    "Mat_JP_Cedar_Dark_Tex": {
        "aliases": ("cedar_dark_tex", "cedar_dark", "bark_cherry"),
        "hex": "#34271e",
        "roughness": 0.66,
        "metallic": 0.0,
    },
    "Mat_JP_Granite_Dark": {
        "aliases": ("granite_dark", "basalt_dark"),
        "hex": "#3d4247",
        "roughness": 0.78,
        "metallic": 0.02,
    },
    "Mat_JP_Moss_Ground": {
        "aliases": ("moss_ground", "moss"),
        "hex": "#406538",
        "roughness": 0.90,
        "metallic": 0.0,
    },
    "Mat_JP_Emissive_Lantern": {
        "aliases": ("em_lantern", "emissive_lantern"),
        "hex": "#ffb65c",
        "roughness": 0.35,
        "metallic": 0.0,
        "emission_hex": "#ffb65c",
        "emission_strength": 5.5,
    },
}

# 3 curated quiet moss-lawn placements:
# (label, (x, y, z)_three, front_az_deg, mirror_handedness, height_scale, u_band_pair, seed)
TAKE_AKARI_SPECS: tuple[
    tuple[str, tuple[float, float, float], float, float, float, tuple[int, int], float], ...
] = (
    ("SW_Lawn", (-7.85, 0.0, 9.80), 102.0, 1.0, 1.00, (0, 1), 1.3),
    ("SE_Lawn", (6.45, 0.0, 12.50), 122.0, -1.0, 1.03, (2, 3), 4.7),
    ("North_Lawn", (1.80, 0.0, -11.40), -105.0, 1.0, 0.97, (4, 5), 8.2),
)


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Helpers
# ---------------------------------------------------------------------------


def _t2b(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def _b2t(co: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to canonical Three.js (x, z, -y)."""
    return (float(co[0]), float(co[2]), -float(co[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_str: str) -> tuple[float, float, float, float]:
    s = hex_str.strip().lstrip("#")
    return (
        _srgb_to_linear(int(s[0:2], 16) / 255.0),
        _srgb_to_linear(int(s[2:4], 16) / 255.0),
        _srgb_to_linear(int(s[4:6], 16) / 255.0),
        1.0,
    )


def _ensure_group(groups: dict[str, bpy.types.Object], name: str) -> bpy.types.Object:
    obj = groups.get(name) or bpy.data.objects.get(name)
    if obj is None:
        obj = bpy.data.objects.new(name, None)
        obj.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(obj)
    groups[name] = obj
    return obj


def _make_lean_fallback_mat(name: str, spec: dict[str, Any]) -> bpy.types.Material:
    """Build a standalone lean Principled BSDF fallback (Coat=0, Sheen=0, Specular IOR=0.5)."""
    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = True
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        nt.nodes.clear()
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    rgba = _hex_to_linear_rgba(spec["hex"])
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = float(spec["roughness"])
    bsdf.inputs["Metallic"].default_value = float(spec.get("metallic", 0.0))

    for sock_name, val in (
        ("Coat Weight", 0.0),
        ("Sheen Weight", 0.0),
        ("Specular IOR Level", 0.5),
        ("IOR", 1.5),
    ):
        sock = bsdf.inputs.get(sock_name)
        if sock is not None:
            sock.default_value = val

    em_hex = spec.get("emission_hex")
    em_str = float(spec.get("emission_strength", 0.0))
    if em_hex and em_str > 0.0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = _hex_to_linear_rgba(em_hex)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = em_str

    mat.diffuse_color = rgba
    mat.roughness = float(spec["roughness"])
    mat.metallic = float(spec.get("metallic", 0.0))
    return mat


def _resolve_materials(mats: dict | None) -> dict[str, bpy.types.Material]:
    """Reuse canonical sanctuary `Mat_JP_*` materials with lean Principled BSDF fallbacks."""
    passed = mats if isinstance(mats, dict) else {}
    resolved: dict[str, bpy.types.Material] = {}
    for canonical_name, spec in _FALLBACK_SPECS.items():
        mat = passed.get(canonical_name) or bpy.data.materials.get(canonical_name)
        if mat is None:
            for alias in spec.get("aliases", ()):
                cand = passed.get(alias)
                if cand is not None:
                    mat = cand
                    break
        if mat is None:
            mat = _make_lean_fallback_mat(canonical_name, spec)
        resolved[canonical_name] = mat
    return resolved


# ---------------------------------------------------------------------------
# Sculpted BMesh Geometry Builders (Watertight Manifold + Explicit Metric UVs)
# ---------------------------------------------------------------------------


def _ensure_uv_and_tag(bm: bmesh.types.BMesh):
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    tag_layer = bm.faces.layers.int.get("explicit_uv") or bm.faces.layers.int.new("explicit_uv")
    return uv_layer, tag_layer


def _local_to_world_t(
    origin_t: tuple[float, float, float],
    right_xz: tuple[float, float],
    front_xz: tuple[float, float],
    lx: float,
    ly: float,
    lz: float,
) -> Vector:
    """Map local (right=lx, up=ly, front=lz) around Three.js origin to Blender world Vector."""
    ox, oy, oz = origin_t
    rx, rz = right_xz
    fx, fz = front_xz
    wx = ox + rx * lx + fx * lz
    wy = oy + ly
    wz = oz + rz * lx + fz * lz
    return _t2b(wx, wy, wz)


def _add_river_cobble_pad(
    bm: bmesh.types.BMesh,
    origin_t: tuple[float, float, float],
    right_xz: tuple[float, float],
    front_xz: tuple[float, float],
    *,
    rx_pad: float,
    rz_pad: float,
    y_bot: float,
    y_top: float,
    sides: int,
    seed: float,
    mat_idx: int,
) -> None:
    """Sculpt a half-buried organic flat-topped Kyoto river-cobble base pad (24 tris for 7-gon)."""
    ring_bot: list[bmesh.types.BMVert] = []
    ring_top: list[bmesh.types.BMVert] = []

    for s in range(sides):
        ang = math.tau * s / sides + 0.14
        # Gentle organic cobble irregularity (bounded cleanly so pad keeps stable silhouette)
        wobble = 0.94 + 0.08 * math.sin(ang * 2.0 + seed) + 0.04 * math.cos(ang * 3.0 - seed * 0.7)
        cx = math.cos(ang) * rx_pad * wobble
        cz = math.sin(ang) * rz_pad * wobble
        ring_bot.append(bm.verts.new(_local_to_world_t(origin_t, right_xz, front_xz, cx, y_bot, cz)))
        # Taper softly inward to a flat river-worn top plateau (82% scale)
        ring_top.append(
            bm.verts.new(_local_to_world_t(origin_t, right_xz, front_xz, cx * 0.82, y_top, cz * 0.82))
        )

    for s in range(sides):
        sn = (s + 1) % sides
        f = bm.faces.new((ring_bot[s], ring_bot[sn], ring_top[sn], ring_top[s]))
        f.material_index = mat_idx
        f.smooth = True

    f_bot = bm.faces.new(tuple(reversed(ring_bot)))
    f_bot.material_index = mat_idx
    f_bot.smooth = False

    f_top = bm.faces.new(tuple(ring_top))
    f_top.material_index = mat_idx
    f_top.smooth = False


def _add_cushion_mound(
    bm: bmesh.types.BMesh,
    center_t: tuple[float, float, float],
    right_xz: tuple[float, float],
    front_xz: tuple[float, float],
    *,
    rx: float,
    rz: float,
    y_bot: float,
    y_mid: float,
    y_top: float,
    sides: int,
    seed: float,
    mat_idx: int,
) -> None:
    """Sculpt a watertight 5-sided smooth river pebble or velvety moss pillow (10 tris)."""
    v_bot = bm.verts.new(_local_to_world_t(center_t, right_xz, front_xz, 0.0, y_bot, 0.0))
    v_top = bm.verts.new(_local_to_world_t(center_t, right_xz, front_xz, 0.0, y_top, 0.0))
    rim: list[bmesh.types.BMVert] = []
    for s in range(sides):
        ang = math.tau * s / sides + seed * 0.35
        wob = 0.92 + 0.10 * math.sin(ang * 2.0 + seed * 1.4)
        lx = math.cos(ang) * rx * wob
        lz = math.sin(ang) * rz * wob
        rim.append(bm.verts.new(_local_to_world_t(center_t, right_xz, front_xz, lx, y_mid, lz)))

    for s in range(sides):
        sn = (s + 1) % sides
        ft = bm.faces.new((rim[s], rim[sn], v_top))
        ft.material_index = mat_idx
        ft.smooth = True
        fb = bm.faces.new((rim[sn], rim[s], v_bot))
        fb.material_index = mat_idx
        fb.smooth = True


def _add_hollow_take_akari_culm(
    bm: bmesh.types.BMesh,
    base_center_t: tuple[float, float, float],
    culm_az_rad: float,
    *,
    r_out: float,
    r_in: float,
    y_bot: float,
    y_node: float,
    y_cut_mid: float,
    cut_amp: float,
    y_floor: float,
    stalk_band: tuple[float, float, float],
    mat_idx: int,
    sides: int = 6,
) -> None:
    """Sculpt a watertight hollow diagonally-cut bamboo culm with node ridge & bevel lip (56 tris).

    Cross-section topology (5 concentric rings, closed bottom + recessed inner node septum):
      Ring 0: base root seated into river-cobble pad (`y_bot`, slight root flare `1.02 * r_out`)
      Ring 1: raised bamboo node ring (`y_node`, flared `1.08 * r_out`)
      Ring 2: steep diagonal cut outer rim (`y_cut_mid - cut_amp * cos(theta_rel)`, `r_out`)
      Ring 3: chamfered diagonal inner lip (`y_cut_mid - cut_amp * cos(theta_rel) - 0.008`, `r_in`)
      Ring 4: recessed hollow inner node floor (`y_floor`, `0.94 * r_in`)
    """
    uv_layer, tag_layer = _ensure_uv_and_tag(bm)
    cx, cy, cz = base_center_t
    u0, u1, v_node_tex = stalk_band
    u_mid = 0.5 * (u0 + u1)
    u_half = 0.48 * (u1 - u0)
    v_rate = _UV_RATES["Mat_JP_Bamboo_Stalk"]
    # Anchor the photograph's horizontal node line directly onto our sculpted `y_node` ridge
    v_seed = v_node_tex - y_node * v_rate

    # Local frame for this culm: front (`theta=0`) is low cut throat; back (`pi`) is tall hood
    f_x, f_z = math.cos(culm_az_rad), math.sin(culm_az_rad)
    r_x, r_z = -f_z, f_x

    ring_specs = (
        ("base", r_out * 1.02),
        ("node", r_out * 1.08),
        ("rim_out", r_out),
        ("rim_in", r_in),
        ("floor", r_in * 0.94),
    )

    rings: list[list[bmesh.types.BMVert]] = []
    ring_ys: list[list[float]] = []

    # Offset polygon phase by half-step (`pi / sides`) so a graceful flat-rimmed arch spans both
    # the low front scoop lip and the tall back bamboo crest (zero pointy diamond V-notch).
    phase = math.pi / sides
    for kind, rad in ring_specs:
        verts: list[bmesh.types.BMVert] = []
        ys: list[float] = []
        for s in range(sides):
            theta = phase + math.tau * s / sides
            ct, st = math.cos(theta), math.sin(theta)
            wx = cx + (f_x * ct + r_x * st) * rad
            wz = cz + (f_z * ct + r_z * st) * rad
            if kind == "base":
                ly = y_bot
            elif kind == "node":
                ly = y_node
            elif kind == "rim_out":
                ly = y_cut_mid - cut_amp * ct
            elif kind == "rim_in":
                ly = (y_cut_mid - cut_amp * ct) - 0.008
            else:
                ly = y_floor
            verts.append(bm.verts.new(_t2b(wx, cy + ly, wz)))
            ys.append(ly)
        rings.append(verts)
        ring_ys.append(ys)

    # Ping-pong U inside one clean bamboo stalk band so wrap seam is invisible
    u_ring = [u0 + (u1 - u0) * (1.0 - abs(2.0 * (s / sides) - 1.0)) for s in range(sides)]

    # Connect rings: (0->1 outer lower, 1->2 outer upper, 2->3 chamfer bevel, 3->4 inner scoop wall)
    strip_smooth = (True, True, False, True)
    for r_idx in range(4):
        ra, rb = rings[r_idx], rings[r_idx + 1]
        ya, yb = ring_ys[r_idx], ring_ys[r_idx + 1]
        is_smooth = strip_smooth[r_idx]
        is_bevel = r_idx == 2
        for s in range(sides):
            sn = (s + 1) % sides
            f = bm.faces.new((ra[s], ra[sn], rb[sn], rb[s]))
            f.material_index = mat_idx
            f.smooth = is_smooth
            f[tag_layer] = 1
            if is_bevel:
                # Warm creamy-green inner bamboo fiber strip for chamfered diagonal cut rim
                ua = u_mid - 0.35 * u_half
                ub = u_mid + 0.35 * u_half
                va = v_seed + ya[s] * v_rate
                vb = v_seed + yb[s] * v_rate
                uv_pts = ((ua, va), (ua, v_seed + ya[sn] * v_rate), (ub, v_seed + yb[sn] * v_rate), (ub, vb))
            else:
                ua, ub = u_ring[s], u_ring[sn]
                uv_pts = (
                    (ua, v_seed + ya[s] * v_rate),
                    (ub, v_seed + ya[sn] * v_rate),
                    (ub, v_seed + yb[sn] * v_rate),
                    (ua, v_seed + yb[s] * v_rate),
                )
            for lp, uv_pt in zip(f.loops, uv_pts):
                lp[uv_layer].uv = uv_pt

    # Cap bottom root (Ring 0) and recessed inner node septum (Ring 4)
    for ring_verts, flip, v_c in ((rings[0], True, v_seed + y_bot * v_rate), (rings[4], False, v_seed + y_floor * v_rate)):
        fc = bm.faces.new(tuple(reversed(ring_verts)) if flip else tuple(ring_verts))
        fc.material_index = mat_idx
        fc.smooth = False
        fc[tag_layer] = 1
        for k, lp in enumerate(fc.loops):
            ang = math.tau * k / sides
            lp[uv_layer].uv = (u_mid + math.cos(ang) * u_half * 0.45, v_c + math.sin(ang) * 0.025)


def _add_woven_lashing_collar(
    bm: bmesh.types.BMesh,
    origin_t: tuple[float, float, float],
    right_xz: tuple[float, float],
    front_xz: tuple[float, float],
    *,
    lx_a: float,
    lz_a: float,
    rad_a: float,
    lx_b: float,
    lz_b: float,
    rad_b: float,
    y_bot: float,
    y_top: float,
    mat_idx: int,
) -> None:
    """Sculpt a watertight 8-sided woven dark-cedar stadium strap binding both bamboo culms (28 tris)."""
    # Ensure left-to-right ordering along local X so stadium loop stays strictly convex CCW
    if lx_a > lx_b:
        lx_a, lz_a, rad_a, lx_b, lz_b, rad_b = lx_b, lz_b, rad_b, lx_a, lz_a, rad_a

    # 4 points wrapping left semicircle (90..270 deg) + 4 points wrapping right semicircle (-90..+90 deg)
    # Guarantees tangent front/back straps clear both culms completely with sleek ~8mm wrap relief.
    left_angs = (math.radians(90.0), math.radians(150.0), math.radians(210.0), math.radians(270.0))
    right_angs = (math.radians(-90.0), math.radians(-30.0), math.radians(30.0), math.radians(90.0))

    outline_2d: list[tuple[float, float]] = []
    for a in left_angs:
        outline_2d.append((lx_a + math.cos(a) * rad_a, lz_a + math.sin(a) * rad_a))
    for a in right_angs:
        outline_2d.append((lx_b + math.cos(a) * rad_b, lz_b + math.sin(a) * rad_b))

    ring_bot = [bm.verts.new(_local_to_world_t(origin_t, right_xz, front_xz, px, y_bot, pz)) for px, pz in outline_2d]
    ring_top = [bm.verts.new(_local_to_world_t(origin_t, right_xz, front_xz, px, y_top, pz)) for px, pz in outline_2d]

    n = len(outline_2d)
    for s in range(n):
        sn = (s + 1) % n
        f = bm.faces.new((ring_bot[s], ring_bot[sn], ring_top[sn], ring_top[s]))
        f.material_index = mat_idx
        f.smooth = True

    fb = bm.faces.new(tuple(reversed(ring_bot)))
    fb.material_index = mat_idx
    fb.smooth = False

    ft = bm.faces.new(tuple(ring_top))
    ft.material_index = mat_idx
    ft.smooth = False


def _add_emissive_glow_core(
    bm: bmesh.types.BMesh,
    base_center_t: tuple[float, float, float],
    yaw_rad: float,
    *,
    radius: float,
    y_bot: float,
    y_shoulder: float,
    y_apex: float,
    sides: int = 5,
    mat_idx: int = 0,
) -> None:
    """Sculpt a watertight smooth-domed warm inner glow cylinder nestled inside a bamboo cutout (18 tris)."""
    uv_layer, tag_layer = _ensure_uv_and_tag(bm)
    cx, cy, cz = base_center_t
    h_span = max(y_apex - y_bot, 1e-4)

    r_bot: list[bmesh.types.BMVert] = []
    r_sh: list[bmesh.types.BMVert] = []
    phase = math.pi / sides
    for s in range(sides):
        ang = yaw_rad + phase + math.tau * s / sides
        ca, sa = math.cos(ang), math.sin(ang)
        r_bot.append(bm.verts.new(_t2b(cx + ca * radius, cy + y_bot, cz + sa * radius)))
        r_sh.append(bm.verts.new(_t2b(cx + ca * (radius * 0.92), cy + y_shoulder, cz + sa * (radius * 0.92))))
    v_tip = bm.verts.new(_t2b(cx, cy + y_apex, cz))

    v_sh = (y_shoulder - y_bot) / h_span
    for s in range(sides):
        sn = (s + 1) % sides
        ua = s / sides
        ub = (s + 1) / sides
        u_mid = 0.5 * (ua + ub)

        fs = bm.faces.new((r_bot[s], r_bot[sn], r_sh[sn], r_sh[s]))
        fs.material_index = mat_idx
        fs.smooth = True
        fs[tag_layer] = 1
        for lp, uv_pt in zip(fs.loops, ((ua, 0.0), (ub, 0.0), (ub, v_sh), (ua, v_sh))):
            lp[uv_layer].uv = uv_pt

        fd = bm.faces.new((r_sh[s], r_sh[sn], v_tip))
        fd.material_index = mat_idx
        fd.smooth = True
        fd[tag_layer] = 1
        for lp, uv_pt in zip(fd.loops, ((ua, v_sh), (ub, v_sh), (u_mid, 1.0))):
            lp[uv_layer].uv = uv_pt

    fb = bm.faces.new(tuple(reversed(r_bot)))
    fb.material_index = mat_idx
    fb.smooth = False
    fb[tag_layer] = 1
    for k, lp in enumerate(fb.loops):
        ang = math.tau * k / sides
        lp[uv_layer].uv = (0.5 + 0.35 * math.cos(ang), 0.5 + 0.35 * math.sin(ang))


def _finalize_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent_empty: bpy.types.Object,
) -> bpy.types.Object:
    """Recalculate outward normals, assign metric UVMap where needed, strip COLOR_0, and parent."""
    if len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        bm.normal_update()

    uv_layer, tag_layer = _ensure_uv_and_tag(bm)
    mat_rates = [
        _UV_RATES.get(m.name if m is not None else "", 0.70)
        for m in materials
    ]
    for f in bm.faces:
        if f[tag_layer] != 0:
            continue
        rate = mat_rates[f.material_index] if 0 <= f.material_index < len(mat_rates) else 0.70
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for lp in f.loops:
            co = lp.vert.co
            if nz >= nx and nz >= ny:
                lp[uv_layer].uv = (co.x * rate, co.y * rate)
            elif nx >= ny:
                lp[uv_layer].uv = (co.y * rate, co.z * rate)
            else:
                lp[uv_layer].uv = (co.x * rate, co.z * rate)

    # Remove helper int tag layer before writing mesh
    bm.faces.layers.int.remove(tag_layer)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)

    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])

    if len(mesh.uv_layers) > 0:
        mesh.uv_layers[0].name = "UVMap"
        mesh.uv_layers.active = mesh.uv_layers[0]
        mesh.uv_layers[0].active_render = True

    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = (0.0, 0.0, 0.0)
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent_empty
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


def _mesh_tri_count(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict | None,
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material] | None = None,
) -> dict[str, Any]:
    """Build 3 paired Kyoto Take-akari bamboo path lights (`Japan_Static` + `Japan_Emissive`)."""
    del layout
    static_grp = _ensure_group(groups, "Japan_Static")
    emissive_grp = _ensure_group(groups, "Japan_Emissive")
    m = _resolve_materials(mats)

    # Static body material slots:
    #   0 = Mat_JP_Bamboo_Stalk
    #   1 = Mat_JP_Cedar_Dark_Tex
    #   2 = Mat_JP_Granite_Dark
    #   3 = Mat_JP_Moss_Ground
    body_materials = [
        m["Mat_JP_Bamboo_Stalk"],
        m["Mat_JP_Cedar_Dark_Tex"],
        m["Mat_JP_Granite_Dark"],
        m["Mat_JP_Moss_Ground"],
    ]
    glow_materials = [m["Mat_JP_Emissive_Lantern"]]

    bm_body = bmesh.new()
    bm_glow = bmesh.new()

    for _label, pos_t, az_deg, hand, h_scale, (u_idx_a, u_idx_b), seed in TAKE_AKARI_SPECS:
        az = math.radians(az_deg)
        front_xz = (math.cos(az), math.sin(az))
        right_xz = (-front_xz[1], front_xz[0])

        # 1. Grounded 6-sided chamfered dark-granite river-cobble pad (20 tris)
        _add_river_cobble_pad(
            bm_body,
            pos_t,
            right_xz,
            front_xz,
            rx_pad=0.220,
            rz_pad=0.160,
            y_bot=-0.008,
            y_top=0.044,
            sides=6,
            seed=seed,
            mat_idx=2,
        )

        # 2. Companion smooth dark river pebble hugging front-outer flank (10 tris)
        pebble_t = (
            pos_t[0] + right_xz[0] * (hand * 0.195) + front_xz[0] * 0.085,
            pos_t[1],
            pos_t[2] + right_xz[1] * (hand * 0.195) + front_xz[1] * 0.085,
        )
        _add_cushion_mound(
            bm_body,
            pebble_t,
            right_xz,
            front_xz,
            rx=0.068,
            rz=0.052,
            y_bot=-0.006,
            y_mid=0.015,
            y_top=0.038,
            sides=5,
            seed=seed + 1.1,
            mat_idx=2,
        )

        # 3. Velvety Kyoto moss cushion cradling rear-inner cobble edge (10 tris)
        moss_t = (
            pos_t[0] + right_xz[0] * (-hand * 0.185) + front_xz[0] * -0.070,
            pos_t[1],
            pos_t[2] + right_xz[1] * (-hand * 0.185) + front_xz[1] * -0.070,
        )
        _add_cushion_mound(
            bm_body,
            moss_t,
            right_xz,
            front_xz,
            rx=0.092,
            rz=0.068,
            y_bot=-0.006,
            y_mid=0.020,
            y_top=0.054,
            sides=5,
            seed=seed + 2.7,
            mat_idx=3,
        )

        # 4. Tall + Short paired hollow diagonally-cut bamboo culms (56 + 56 = 112 tris)
        lx_tall, lz_tall = -hand * 0.068, 0.008
        lx_short, lz_short = hand * 0.074, -0.012
        r_tall, r_short = 0.068, 0.056

        tall_base_t = (
            pos_t[0] + right_xz[0] * lx_tall + front_xz[0] * lz_tall,
            pos_t[1],
            pos_t[2] + right_xz[1] * lx_tall + front_xz[1] * lz_tall,
        )
        short_base_t = (
            pos_t[0] + right_xz[0] * lx_short + front_xz[0] * lz_short,
            pos_t[1],
            pos_t[2] + right_xz[1] * lx_short + front_xz[1] * lz_short,
        )

        tall_az = az - hand * 0.16
        short_az = az + hand * 0.26

        tall_cut_mid = 0.560 * h_scale
        tall_cut_amp = 0.125 * h_scale
        tall_floor = 0.345 * h_scale
        _add_hollow_take_akari_culm(
            bm_body,
            tall_base_t,
            tall_az,
            r_out=r_tall,
            r_in=0.050,
            y_bot=0.030,
            y_node=0.245 * h_scale,
            y_cut_mid=tall_cut_mid,
            cut_amp=tall_cut_amp,
            y_floor=tall_floor,
            stalk_band=_BAMBOO_STALK_BANDS[u_idx_a],
            mat_idx=0,
            sides=6,
        )

        short_cut_mid = 0.375 * h_scale
        short_cut_amp = 0.095 * h_scale
        short_floor = 0.215 * h_scale
        _add_hollow_take_akari_culm(
            bm_body,
            short_base_t,
            short_az,
            r_out=r_short,
            r_in=0.041,
            y_bot=0.030,
            y_node=0.165 * h_scale,
            y_cut_mid=short_cut_mid,
            cut_amp=short_cut_amp,
            y_floor=short_floor,
            stalk_band=_BAMBOO_STALK_BANDS[u_idx_b],
            mat_idx=0,
            sides=6,
        )

        # 5. Sleek 8-sided woven dark-cedar lashing collar cinching both culms (28 tris)
        # Radius padded by +19mm / +17mm so chord midpoints (`* cos(30deg)`) clear flared culms by >=4mm
        _add_woven_lashing_collar(
            bm_body,
            pos_t,
            right_xz,
            front_xz,
            lx_a=lx_tall,
            lz_a=lz_tall,
            rad_a=r_tall + 0.019,
            lx_b=lx_short,
            lz_b=lz_short,
            rad_b=r_short + 0.017,
            y_bot=0.114,
            y_top=0.138,
            mat_idx=1,
        )

        # 6. Twin softly-domed warm glowing inner lantern cores inside the cutouts (18 + 18 = 36 tris)
        _add_emissive_glow_core(
            bm_glow,
            tall_base_t,
            tall_az,
            radius=0.031,
            y_bot=tall_floor + 0.004,
            y_shoulder=(tall_cut_mid - 0.038 * h_scale),
            y_apex=(tall_cut_mid - 0.028 * h_scale),
            sides=5,
            mat_idx=0,
        )
        _add_emissive_glow_core(
            bm_glow,
            short_base_t,
            short_az,
            radius=0.024,
            y_bot=short_floor + 0.004,
            y_shoulder=(short_cut_mid - 0.024 * h_scale),
            y_apex=(short_cut_mid - 0.016 * h_scale),
            sides=5,
            mat_idx=0,
        )

    body_obj = _finalize_mesh(bm_body, "W2_07_Bamboo_Lights_Body", body_materials, static_grp)
    glow_obj = _finalize_mesh(bm_glow, "Emissive_W2_07_Bamboo_Glow", glow_materials, emissive_grp)

    created = [body_obj, glow_obj]
    total_tris = sum(_mesh_tri_count(o) for o in created)
    used_mats = sorted({mat.name for o in created for mat in o.data.materials if mat is not None})

    return {
        "module": MODULE_NAME,
        "objects": created,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Verification
# ---------------------------------------------------------------------------


def _connected_component_signed_volumes(mesh: bpy.types.Mesh) -> tuple[int, list[float]]:
    """Return `(non_manifold_edges, per_component_signed_volumes)` for watertight audit."""
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.faces.ensure_lookup_table()
    bm.edges.ensure_lookup_table()

    non_manifold = sum(1 for e in bm.edges if not e.is_manifold)

    visited: set[int] = set()
    vols: list[float] = []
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
        vol = 0.0
        for face in comp:
            vs = [v.co for v in face.verts]
            v0 = vs[0]
            for i in range(1, len(vs) - 1):
                vol += v0.dot(vs[i].cross(vs[i + 1])) / 6.0
        vols.append(vol)

    bm.free()
    return non_manifold, vols


def _run_standalone_verification() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)

    layout_path = Path(__file__).resolve().parent.parent / "japan_layout.json"
    layout: dict[str, Any] = {}
    if layout_path.is_file():
        layout = json.loads(layout_path.read_text(encoding="utf-8"))

    groups: dict[str, bpy.types.Object] = {}
    for gname in ("Japan_Static", "Japan_Emissive"):
        emp = bpy.data.objects.new(gname, None)
        emp.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    result = build_detail(layout, groups)
    bpy.context.view_layer.update()

    # 1. Return contract check
    assert isinstance(result, dict), "build_detail must return dict"
    assert result["module"] == MODULE_NAME, f"Unexpected module: {result['module']}"
    objs = result["objects"]
    assert len(objs) == 2, f"Expected 2 mesh objects, got {len(objs)}"
    total_tris = int(result["triangles"])
    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Total tris {total_tris} outside hard budget [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}]"
    )
    assert set(result["materials"]).issubset(ALLOWED_MATERIALS), (
        f"Disallowed materials: {set(result['materials']) - ALLOWED_MATERIALS}"
    )

    body_obj, glow_obj = objs
    assert body_obj.name == "W2_07_Bamboo_Lights_Body"
    assert body_obj.parent == groups["Japan_Static"]
    assert glow_obj.name == "Emissive_W2_07_Bamboo_Glow"
    assert glow_obj.parent == groups["Japan_Emissive"]
    assert [mat.name for mat in glow_obj.data.materials] == ["Mat_JP_Emissive_Lantern"]

    # 2. Per-mesh geometry, normals, UVMap, COLOR_0, cutout & bounds audit
    recomputed_tris = 0
    all_three_pts: list[tuple[float, float, float]] = []

    for obj in objs:
        assert obj.type == "MESH" and obj.data is not None
        mesh = obj.data
        recomputed_tris += _mesh_tri_count(obj)

        # Strict zero COLOR_0
        assert len(mesh.color_attributes) == 0, f"{obj.name} must not have COLOR_0"

        # Valid finite non-degenerate UVMap at index 0
        assert len(mesh.uv_layers) >= 1 and mesh.uv_layers[0].name == "UVMap", f"{obj.name} missing UVMap"
        uvs = [d.uv for d in mesh.uv_layers[0].data]
        assert uvs, f"{obj.name} has empty UVMap"
        assert all(math.isfinite(u.x) and math.isfinite(u.y) for u in uvs), f"{obj.name} has non-finite UV"
        u_span = max(u.x for u in uvs) - min(u.x for u in uvs)
        v_span = max(u.y for u in uvs) - min(u.y for u in uvs)
        assert (u_span + v_span) > 0.05, f"{obj.name} degenerate UVMap spans ({u_span:.4f}, {v_span:.4f})"

        # Watertight manifold & strictly outward normals per connected component
        non_manifold, comp_vols = _connected_component_signed_volumes(mesh)
        assert non_manifold == 0, f"{obj.name} has {non_manifold} non-manifold edges"
        assert len(comp_vols) >= 6, f"{obj.name} unexpected component count {len(comp_vols)}"
        assert all(v > 1e-7 for v in comp_vols), f"{obj.name} has inverted component normals: {comp_vols}"

        # Cabin cutout + estate bounds check across vertices and edge midpoints
        mw = obj.matrix_world
        w_three = [_b2t(mw @ v.co) for v in mesh.vertices]
        all_three_pts.extend(w_three)
        sample_pts = list(w_three)
        for e in mesh.edges:
            a, b = w_three[e.vertices[0]], w_three[e.vertices[1]]
            sample_pts.append((0.5 * (a[0] + b[0]), 0.5 * (a[1] + b[1]), 0.5 * (a[2] + b[2])))

        for tx, ty, tz in sample_pts:
            assert abs(tx) > CUTOUT_X_HALF or abs(tz) > CUTOUT_Z_HALF, (
                f"{obj.name} penetrates Cabin Cutout at Three.js ({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            assert -ESTATE_X_HALF <= tx <= ESTATE_X_HALF and -ESTATE_Z_HALF <= tz <= ESTATE_Z_HALF, (
                f"{obj.name} outside Estate Bounds at Three.js ({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )

    assert recomputed_tris == total_tris, f"Triangle count mismatch: {recomputed_tris} vs {total_tris}"

    # 3. Lean Principled BSDF material contract check
    for mat in bpy.data.materials:
        assert mat.name in ALLOWED_MATERIALS, f"Unexpected extra material: {mat.name}"
        assert mat.node_tree is not None
        for node in mat.node_tree.nodes:
            if node.type == "BSDF_PRINCIPLED":
                assert abs(node.inputs["Coat Weight"].default_value) < 1e-5
                assert abs(node.inputs["Sheen Weight"].default_value) < 1e-5
                assert abs(node.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5

    # 4. Grounding & lanternGlows clearance check
    min_y = min(p[1] for p in all_three_pts)
    max_y = max(p[1] for p in all_three_pts)
    assert -0.025 <= min_y <= 0.002, f"Expected grounded near Y=0, got min_y={min_y:.4f}"
    assert 0.45 <= max_y <= 0.85, f"Unexpected lamp height max_y={max_y:.4f}"

    if isinstance(layout.get("lanternGlows"), list):
        for label, pos_t, *_rest in TAKE_AKARI_SPECS:
            for glow in layout["lanternGlows"]:
                gx, _gy, gz = glow["position"]
                d = math.hypot(pos_t[0] - gx, pos_t[2] - gz)
                assert d >= 2.0, f"{label} too close ({d:.2f}m) to lanternGlow {glow['id']}"

    xs = [p[0] for p in all_three_pts]
    zs = [p[2] for p in all_three_pts]
    print(f"[{MODULE_NAME}] VERIFIED OK | objects={len(objs)} | total_tris={total_tris}")
    for o in objs:
        print(f"  - {o.name:30s}: {_mesh_tri_count(o):4d} tris (parent={o.parent.name}, mats={[m.name for m in o.data.materials]})")
    print(f"  - Three.js BBox: X[{min(xs):+.3f}, {max(xs):+.3f}] Y[{min_y:+.3f}, {max_y:+.3f}] Z[{min(zs):+.3f}, {max(zs):+.3f}]")
    for label, pos_t, az_deg, *_rest in TAKE_AKARI_SPECS:
        print(f"  - Take-akari {label:10s}: Three.js ({pos_t[0]:+.2f}, {pos_t[1]:+.2f}, {pos_t[2]:+.2f}) az={az_deg:+.0f}deg")


if __name__ == "__main__":
    _run_standalone_verification()
