#!/usr/bin/env python3
"""Blender 5.3 Kyoto Wave 2 Detail Builder 18: South Entrance Gate Posts & Yotsume-gaki Fence Wings.

Frames the South Torii Plaza entrance corridor (`spawnPosition [-4.2, 0.0, 15.0]`
leading to `Prop_Torii_Gate [-4.2, 0.0, 12.2]`) with a symmetrical pair of
vermilion-lacquered Kyoto gate posts crowned by miniature Kawara-tile pillar
lanterns and flanking `Yotsume-gaki` charred-cedar + bamboo garden fence wings
grounded on carved granite curbs at `Y = 0.0`.

Strict placement & clearance invariants (canonical Three.js coordinates):
  - Central ceremonial approach walkway centered at `X = -4.20` maintains
    `>= 5.04m` clear passage between inner granite gate-post pedestals
    (West Gate Post `(-6.85, 0.0, 15.62)`, East Gate Post `(-1.55, 0.0, 15.62)`).
  - Strictly outside the central Nordic Cabin cutout (`X[-8.15..8.15] x Z[-7.65..7.65]`)
    and strictly inside Sanctuary bounds (`X[-17.4..17.4], Z[-16.4..16.4]`).
  - Strictly clears `Torii_Kasuga_L/R`, `Collectible_Crane_0 [-4.2, 1.25, 14.4]`,
    `Detail_01_*`, `Detail_05_Dosojin_Milestone (-6.90, 14.40)`,
    `Detail_05_Signboard_Drip_Trough`, `Detail_06_*`, `Detail_22_Festoon_Poles`
    (`(-6.05, 15.15)` & `(-2.85, 15.15)`), `w2_10` stone bollard `(-5.45, +14.00)`,
    and the mossy South perimeter boulders (`(-8.6, 15.4)` & `(-0.4, 15.6)`).

Scene objects produced:
  - `W2_18_South_Gate_Fence`      -> parented to `groups["Japan_Static"]`
  - `Emissive_W2_18_Gate_Lanterns` -> parented to `groups["Japan_Emissive"]`
    (using `Mat_JP_Emissive_Lantern`)

Coordinate contract:
  Three.js `(x, y, z)` [+X right, +Y up, +Z front] -> Blender `(x, -z, y)` [+Z up, -Y front].

Public entrypoint:
  def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict:

Standalone check:
  /opt/homebrew/bin/blender --background --factory-startup --python-exit-code 1 \
      --python home-src/blender/details_wave2/w2_18_south_gate_posts.py
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Matrix, Vector


# ---------------------------------------------------------------------------
# Canonical Placement & Spatial Constants (Three.js Coordinates)
# ---------------------------------------------------------------------------

CUTOUT_X_MIN, CUTOUT_X_MAX = -8.15, 8.15
CUTOUT_Z_MIN, CUTOUT_Z_MAX = -7.65, 7.65
ESTATE_X_MIN, ESTATE_X_MAX = -17.40, 17.40
ESTATE_Z_MIN, ESTATE_Z_MAX = -16.40, 16.40

MIN_TRIANGLE_BUDGET = 350
MAX_TRIANGLE_BUDGET = 650

# Symmetrical gate posts flanking the [-4.20] South approach corridor
DEFAULT_TORII_X = -4.20
GATE_HALF_SPAN_X = 2.65  # center-to-center = 5.30m -> inner plinth gap >= 5.05m
GATE_Z_THREE = 15.66

# Bamboo single-culm UV strip inside Japan_Bamboo_Albedo.png (avoids dark inter-culm gaps)
_BAMBOO_CULM_U0 = 0.118
_BAMBOO_CULM_U1 = 0.148

# Metric UV scales matching build_japan_landmarks.py
_MATERIAL_UV_SCALE: dict[str, float] = {
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Bamboo_Stalk": 0.70,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Gold_Brass": 1.00,
    "Mat_JP_Emissive_Lantern": 1.00,
}

# Canonical material specs (lean Principled BSDF fallback: Coat=0, Sheen=0, Specular=0.5)
_MATERIAL_SPECS: dict[str, dict[str, Any]] = {
    "Mat_JP_Vermilion_Lacquer": {
        "aliases": ("vermilion", "vermilion_lacquer", "Mat_JP_Vermilion_Lacquer"),
        "hex": "#bf3624",
        "roughness": 0.40,
        "metallic": 0.04,
    },
    "Mat_JP_Cedar_Dark_Tex": {
        "aliases": ("cedar_dark", "cedar_dark_tex", "Mat_JP_Cedar_Dark_Tex"),
        "hex": "#3d3027",
        "roughness": 0.66,
        "metallic": 0.0,
    },
    "Mat_JP_Cedar_Timber": {
        "aliases": ("hinoki", "cedar_timber", "Mat_JP_Cedar_Timber"),
        "hex": "#b88a58",
        "roughness": 0.66,
        "metallic": 0.0,
    },
    "Mat_JP_Bamboo_Stalk": {
        "aliases": ("bamboo_green", "bamboo_dry", "bamboo_stalk", "Mat_JP_Bamboo_Stalk"),
        "hex": "#5d7d43",
        "roughness": 0.48,
        "metallic": 0.0,
    },
    "Mat_JP_Kawara_Roof": {
        "aliases": ("kawara", "kawara_roof", "Mat_JP_Kawara_Roof"),
        "hex": "#262a33",
        "roughness": 0.36,
        "metallic": 0.14,
    },
    "Mat_JP_Granite_Stone": {
        "aliases": ("stone_mossy", "granite_stone", "Mat_JP_Granite_Stone"),
        "hex": "#878985",
        "roughness": 0.78,
        "metallic": 0.02,
    },
    "Mat_JP_Gold_Brass": {
        "aliases": ("gold_brass", "brass", "Mat_JP_Gold_Brass"),
        "hex": "#cfa24a",
        "roughness": 0.32,
        "metallic": 0.82,
    },
    "Mat_JP_Emissive_Lantern": {
        "aliases": ("em_lantern", "emissive_lantern", "Mat_JP_Emissive_Lantern"),
        "hex": "#ffb65c",
        "roughness": 0.35,
        "metallic": 0.0,
        "emission_hex": "#ffb65c",
        "emission_strength": 5.5,
    },
}


# ---------------------------------------------------------------------------
# Coordinate, Layout & Lean Material Helpers
# ---------------------------------------------------------------------------


def three_to_blender(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) -> Blender (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def blender_to_three(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) -> canonical Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        float(alpha),
    )


def _resolve_corridor_center_x(layout: dict | None) -> float:
    """Resolve Torii Plaza approach center X from layout dict, defaulting to -4.20."""
    if isinstance(layout, dict):
        props = layout.get("props")
        if isinstance(props, list):
            for item in props:
                if isinstance(item, dict) and item.get("nodeName") == "Prop_Torii_Gate":
                    pos = item.get("position") or item.get("pivot")
                    if isinstance(pos, (list, tuple)) and len(pos) >= 1:
                        return float(pos[0])
        elif isinstance(props, dict) and "Prop_Torii_Gate" in props:
            entry = props["Prop_Torii_Gate"]
            if isinstance(entry, dict):
                pos = entry.get("position") or entry.get("pivot")
                if isinstance(pos, (list, tuple)) and len(pos) >= 1:
                    return float(pos[0])
            elif isinstance(entry, (list, tuple)) and len(entry) >= 1:
                return float(entry[0])
    return DEFAULT_TORII_X


def _ensure_group(groups: dict[str, bpy.types.Object] | None, name: str) -> bpy.types.Object:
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


def _get_or_create_material(
    mat_name: str,
    mats: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse canonical sanctuary material or create a lean Principled BSDF fallback."""
    existing = bpy.data.materials.get(mat_name)
    if existing is not None:
        return existing

    spec = _MATERIAL_SPECS[mat_name]
    if isinstance(mats, dict):
        for key in spec["aliases"]:
            cand = mats.get(key)
            if cand is not None and isinstance(cand, bpy.types.Material):
                return cand

    mat = bpy.data.materials.new(name=mat_name)
    mat.use_backface_culling = True
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    rgba = _hex_to_linear_rgba(spec["hex"], 1.0)
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = float(spec["roughness"])
    bsdf.inputs["Metallic"].default_value = float(spec["metallic"])
    for sock_name, val in (
        ("Coat Weight", 0.0),
        ("Sheen Weight", 0.0),
        ("Specular IOR Level", 0.5),
        ("IOR", 1.5),
    ):
        sock = bsdf.inputs.get(sock_name)
        if sock is not None:
            sock.default_value = val

    if "emission_hex" in spec and float(spec.get("emission_strength", 0.0)) > 0.0:
        em_rgba = _hex_to_linear_rgba(spec["emission_hex"], 1.0)
        em_col_sock = bsdf.inputs.get("Emission Color")
        em_str_sock = bsdf.inputs.get("Emission Strength")
        if em_col_sock is not None:
            em_col_sock.default_value = em_rgba
        if em_str_sock is not None:
            em_str_sock.default_value = float(spec["emission_strength"])

    mat.diffuse_color = rgba
    return mat


# ---------------------------------------------------------------------------
# Watertight BMesh & Metric UV0 Primitives
# ---------------------------------------------------------------------------


def _ensure_uv_layer(bm: bmesh.types.BMesh):
    uv_layer = bm.loops.layers.uv.get("UVMap")
    if uv_layer is None:
        uv_layer = bm.loops.layers.uv.new("UVMap")
    return uv_layer


def _ensure_outward_faces(bm: bmesh.types.BMesh, faces: Sequence[bmesh.types.BMFace]) -> None:
    """Guarantee outward-facing normals for each newly added closed manifold part."""
    bmesh.ops.recalc_face_normals(bm, faces=list(faces))
    bm.normal_update()
    vol = 0.0
    for f in faces:
        verts = [v.co for v in f.verts]
        v0 = verts[0]
        for i in range(1, len(verts) - 1):
            vol += v0.dot(verts[i].cross(verts[i + 1])) / 6.0
    if vol < -1e-9:
        bmesh.ops.reverse_faces(bm, faces=list(faces))
        bm.normal_update()


def _assign_uv_quad(
    face: bmesh.types.BMFace,
    uv_layer: Any,
    uvs: Sequence[tuple[float, float]],
) -> None:
    for loop, uv in zip(face.loops, uvs):
        loop[uv_layer].uv = (float(uv[0]), float(uv[1]))


def _add_box_local(
    bm: bmesh.types.BMesh,
    origin_bl: Vector,
    u_dir: Vector,
    v_dir: Vector,
    size_u: float,
    size_v: float,
    z0: float,
    z1: float,
    *,
    mat_idx: int,
    uv_mode: str = "box",
    uv_scale: float = 0.75,
) -> list[bmesh.types.BMFace]:
    """Build a closed 6-face rectangular solid aligned with `(u_dir, v_dir, +Z)` with metric UV0."""
    uv_layer = _ensure_uv_layer(bm)
    hu = 0.5 * size_u
    hv = 0.5 * size_v
    u_h = u_dir.normalized()
    v_h = v_dir.normalized()
    w_h = Vector((0.0, 0.0, 1.0))
    if u_h.cross(v_h).dot(w_h) < 0.0:
        v_h = -v_h

    def pt(du: float, dv: float, dz: float) -> bmesh.types.BMVert:
        return bm.verts.new(origin_bl + u_h * du + v_h * dv + w_h * dz)

    b0 = pt(-hu, -hv, z0)
    b1 = pt(hu, -hv, z0)
    b2 = pt(hu, hv, z0)
    b3 = pt(-hu, hv, z0)
    t0 = pt(-hu, -hv, z1)
    t1 = pt(hu, -hv, z1)
    t2 = pt(hu, hv, z1)
    t3 = pt(-hu, hv, z1)

    quad_defs = (
        ("bot", (b0, b3, b2, b1)),
        ("top", (t0, t1, t2, t3)),
        ("side_v-", (b0, b1, t1, t0)),
        ("side_v+", (b2, b3, t3, t2)),
        ("side_u-", (b3, b0, t0, t3)),
        ("side_u+", (b1, b2, t2, t1)),
    )

    faces: list[bmesh.types.BMFace] = []
    for tag, verts in quad_defs:
        f = bm.faces.new(verts)
        f.material_index = mat_idx
        faces.append(f)

        for loop in f.loops:
            rel = loop.vert.co - origin_bl
            lu = rel.dot(u_h)
            lv = rel.dot(v_h)
            lz = rel.z
            if uv_mode == "bamboo_vert":
                # Vertical bamboo stalk: culm width in clean single-stalk U, stalk length along V
                if tag in ("side_v-", "side_v+"):
                    frac = max(0.0, min(1.0, (lu + hu) / max(size_u, 1e-4)))
                elif tag in ("side_u-", "side_u+"):
                    frac = max(0.0, min(1.0, (lv + hv) / max(size_v, 1e-4)))
                else:
                    frac = 0.5
                u_val = _BAMBOO_CULM_U0 + frac * (_BAMBOO_CULM_U1 - _BAMBOO_CULM_U0)
                v_val = lz * uv_scale
                loop[uv_layer].uv = (u_val, v_val)
            elif uv_mode == "bamboo_horiz":
                # Horizontal bamboo rail: culm length (lu) mapped to V so node rings cross the pole!
                if tag in ("side_v-", "side_v+"):
                    frac = max(0.0, min(1.0, (lz - z0) / max(z1 - z0, 1e-4)))
                    v_val = lu * uv_scale
                elif tag in ("top", "bot"):
                    frac = max(0.0, min(1.0, (lv + hv) / max(size_v, 1e-4)))
                    v_val = lu * uv_scale
                else:
                    frac = max(0.0, min(1.0, (lv + hv) / max(size_v, 1e-4)))
                    v_val = lz * uv_scale
                u_val = _BAMBOO_CULM_U0 + frac * (_BAMBOO_CULM_U1 - _BAMBOO_CULM_U0)
                loop[uv_layer].uv = (u_val, v_val)
            elif uv_mode == "cedar_vert":
                if tag in ("side_v-", "side_v+"):
                    loop[uv_layer].uv = (lu * uv_scale, lz * uv_scale)
                elif tag in ("side_u-", "side_u+"):
                    loop[uv_layer].uv = (lv * uv_scale, lz * uv_scale)
                else:
                    loop[uv_layer].uv = (lu * uv_scale, lv * uv_scale)
            elif uv_mode == "cedar_horiz":
                if tag in ("side_v-", "side_v+", "top", "bot"):
                    loop[uv_layer].uv = ((lz - z0) * uv_scale, lu * uv_scale)
                else:
                    loop[uv_layer].uv = (lv * uv_scale, lz * uv_scale)
            else:
                co = loop.vert.co
                if tag in ("top", "bot"):
                    loop[uv_layer].uv = (co.x * uv_scale, co.y * uv_scale)
                elif tag in ("side_u-", "side_u+"):
                    loop[uv_layer].uv = (lv * uv_scale, co.z * uv_scale)
                else:
                    loop[uv_layer].uv = (lu * uv_scale, co.z * uv_scale)

    _ensure_outward_faces(bm, faces)
    return faces


def _add_4sided_lathe(
    bm: bmesh.types.BMesh,
    center_bl: Vector,
    stations: Sequence[tuple[float, float]],
    *,
    mat_idx: int,
    uv_scale: float = 0.75,
    roof_slope_uv: bool = False,
) -> list[bmesh.types.BMFace]:
    """Build a closed 4-sided tapered/stepped square prism (plinths or flared Kawara roofs)."""
    uv_layer = _ensure_uv_layer(bm)
    rings: list[list[bmesh.types.BMVert]] = []
    for half_w, z_rel in stations:
        rings.append([
            bm.verts.new(center_bl + Vector((-half_w, -half_w, z_rel))),
            bm.verts.new(center_bl + Vector((half_w, -half_w, z_rel))),
            bm.verts.new(center_bl + Vector((half_w, half_w, z_rel))),
            bm.verts.new(center_bl + Vector((-half_w, half_w, z_rel))),
        ])

    faces: list[bmesh.types.BMFace] = []
    v_cum = 0.0
    for r_i in range(len(rings) - 1):
        r0, r1 = rings[r_i], rings[r_i + 1]
        hw0, z0 = stations[r_i]
        hw1, z1 = stations[r_i + 1]
        slope_step = math.hypot(hw0 - hw1, z1 - z0)
        v_next = v_cum + slope_step * uv_scale
        for k in range(4):
            kn = (k + 1) % 4
            f = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
            f.material_index = mat_idx
            faces.append(f)
            if roof_slope_uv:
                _assign_uv_quad(
                    f,
                    uv_layer,
                    (
                        (0.0, v_cum),
                        (2.0 * hw0 * uv_scale, v_cum),
                        (hw0 * uv_scale + hw1 * uv_scale, v_next),
                        (hw0 * uv_scale - hw1 * uv_scale, v_next),
                    ),
                )
            else:
                for loop in f.loops:
                    wp = loop.vert.co
                    if k in (0, 2):
                        loop[uv_layer].uv = (wp.x * uv_scale, wp.z * uv_scale)
                    else:
                        loop[uv_layer].uv = (wp.y * uv_scale, wp.z * uv_scale)
        v_cum = v_next

    for cap_verts in (tuple(reversed(rings[0])), tuple(rings[-1])):
        fc = bm.faces.new(cap_verts)
        fc.material_index = mat_idx
        faces.append(fc)
        for loop in fc.loops:
            wp = loop.vert.co
            loop[uv_layer].uv = (wp.x * uv_scale, wp.y * uv_scale)

    _ensure_outward_faces(bm, faces)
    return faces


def _add_pyramid_post(
    bm: bmesh.types.BMesh,
    center_bl: Vector,
    half_w: float,
    z_bot: float,
    z_shoulder: float,
    z_apex: float,
    *,
    mat_idx: int,
    uv_scale: float = 0.75,
) -> list[bmesh.types.BMFace]:
    """Build a watertight 14-tri square cedar post crowned with a 4-sided pitched cap."""
    uv_layer = _ensure_uv_layer(bm)
    b_verts = [
        bm.verts.new(center_bl + Vector((-half_w, -half_w, z_bot))),
        bm.verts.new(center_bl + Vector((half_w, -half_w, z_bot))),
        bm.verts.new(center_bl + Vector((half_w, half_w, z_bot))),
        bm.verts.new(center_bl + Vector((-half_w, half_w, z_bot))),
    ]
    s_verts = [
        bm.verts.new(center_bl + Vector((-half_w, -half_w, z_shoulder))),
        bm.verts.new(center_bl + Vector((half_w, -half_w, z_shoulder))),
        bm.verts.new(center_bl + Vector((half_w, half_w, z_shoulder))),
        bm.verts.new(center_bl + Vector((-half_w, half_w, z_shoulder))),
    ]
    v_apex = bm.verts.new(center_bl + Vector((0.0, 0.0, z_apex)))

    faces: list[bmesh.types.BMFace] = []
    f_bot = bm.faces.new(tuple(reversed(b_verts)))
    f_bot.material_index = mat_idx
    faces.append(f_bot)
    for loop in f_bot.loops:
        wp = loop.vert.co
        loop[uv_layer].uv = (wp.x * uv_scale, wp.y * uv_scale)

    for k in range(4):
        kn = (k + 1) % 4
        f_side = bm.faces.new((b_verts[k], b_verts[kn], s_verts[kn], s_verts[k]))
        f_cap = bm.faces.new((s_verts[k], s_verts[kn], v_apex))
        for f in (f_side, f_cap):
            f.material_index = mat_idx
            faces.append(f)
            for loop in f.loops:
                wp = loop.vert.co
                coord = wp.x if k in (0, 2) else wp.y
                loop[uv_layer].uv = (coord * uv_scale, wp.z * uv_scale)

    _ensure_outward_faces(bm, faces)
    return faces


def _add_octahedron_finial(
    bm: bmesh.types.BMesh,
    center_bl: Vector,
    radius_xy: float,
    z_bot: float,
    z_mid: float,
    z_top: float,
    *,
    mat_idx: int,
    uv_scale: float = 1.0,
) -> list[bmesh.types.BMFace]:
    """Build a watertight 8-tri faceted brass hoju jewel finial."""
    uv_layer = _ensure_uv_layer(bm)
    v_bot = bm.verts.new(center_bl + Vector((0.0, 0.0, z_bot)))
    v_top = bm.verts.new(center_bl + Vector((0.0, 0.0, z_top)))
    ring = [
        bm.verts.new(center_bl + Vector((radius_xy, 0.0, z_mid))),
        bm.verts.new(center_bl + Vector((0.0, radius_xy, z_mid))),
        bm.verts.new(center_bl + Vector((-radius_xy, 0.0, z_mid))),
        bm.verts.new(center_bl + Vector((0.0, -radius_xy, z_mid))),
    ]
    faces: list[bmesh.types.BMFace] = []
    for k in range(4):
        kn = (k + 1) % 4
        f_lo = bm.faces.new((v_bot, ring[kn], ring[k]))
        f_hi = bm.faces.new((ring[k], ring[kn], v_top))
        for f in (f_lo, f_hi):
            f.material_index = mat_idx
            faces.append(f)
            for loop in f.loops:
                wp = loop.vert.co
                loop[uv_layer].uv = ((wp.x + wp.y) * uv_scale, wp.z * uv_scale)

    _ensure_outward_faces(bm, faces)
    return faces


# ---------------------------------------------------------------------------
# Architectural Sub-Assemblies
# ---------------------------------------------------------------------------


def _build_gate_post(
    bm_static: bmesh.types.BMesh,
    bm_emissive: bmesh.types.BMesh,
    pos_three: tuple[float, float, float],
    mat_idx: dict[str, int],
) -> None:
    """Sculpt one vermilion Kyoto gate post crowned with a Kawara-roof slatted lantern."""
    base_bl = three_to_blender(*pos_three)
    u_x = Vector((1.0, 0.0, 0.0))
    v_y = Vector((0.0, 1.0, 0.0))

    # 1. Stepped 2-tier chamfered granite foundation pedestal (Y = -0.025 .. 0.130m) -> 20 tris
    _add_4sided_lathe(
        bm_static,
        base_bl,
        ((0.125, -0.025), (0.120, 0.075), (0.094, 0.130)),
        mat_idx=mat_idx["granite"],
        uv_scale=0.70,
    )

    # 2. Brushed brass foot collar sleeve (Y = 0.125 .. 0.185m) -> 12 tris
    _add_box_local(
        bm_static,
        base_bl,
        u_x,
        v_y,
        0.156,
        0.156,
        0.125,
        0.185,
        mat_idx=mat_idx["brass"],
        uv_mode="box",
        uv_scale=1.00,
    )

    # 3. Vermilion-lacquered square gate post shaft (Y = 0.175 .. 1.240m) -> 12 tris
    _add_box_local(
        bm_static,
        base_bl,
        u_x,
        v_y,
        0.136,
        0.136,
        0.175,
        1.240,
        mat_idx=mat_idx["vermilion"],
        uv_mode="cedar_vert",
        uv_scale=0.65,
    )

    # 4. Charred-cedar lower lantern sill & upper eave support plate -> 24 tris
    _add_box_local(
        bm_static,
        base_bl,
        u_x,
        v_y,
        0.256,
        0.256,
        1.235,
        1.275,
        mat_idx=mat_idx["cedar_dark"],
        uv_mode="cedar_horiz",
        uv_scale=0.75,
    )
    _add_box_local(
        bm_static,
        base_bl,
        u_x,
        v_y,
        0.276,
        0.276,
        1.495,
        1.530,
        mat_idx=mat_idx["cedar_dark"],
        uv_mode="cedar_horiz",
        uv_scale=0.75,
    )

    # 5. Slatted timber lantern firebox mullions (4 corner posts + mid horizontal lattice bar) -> 60 tris
    mullion_off = 0.098
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            _add_box_local(
                bm_static,
                base_bl + Vector((sx * mullion_off, sy * mullion_off, 0.0)),
                u_x,
                v_y,
                0.024,
                0.024,
                1.270,
                1.500,
                mat_idx=mat_idx["cedar_timber"],
                uv_mode="cedar_vert",
                uv_scale=0.75,
            )
    _add_box_local(
        bm_static,
        base_bl,
        u_x,
        v_y,
        0.212,
        0.212,
        1.378,
        1.396,
        mat_idx=mat_idx["cedar_timber"],
        uv_mode="cedar_horiz",
        uv_scale=0.75,
    )

    # 6. Miniature curved Kawara-tile hipped pagoda roof -> 20 tris
    _add_4sided_lathe(
        bm_static,
        base_bl,
        ((0.215, 1.522), (0.125, 1.585), (0.042, 1.660)),
        mat_idx=mat_idx["kawara"],
        uv_scale=1.80,
        roof_slope_uv=True,
    )

    # 7. Brushed brass hoju finial crowning the Kawara roof -> 8 tris
    _add_octahedron_finial(
        bm_static,
        base_bl,
        radius_xy=0.036,
        z_bot=1.655,
        z_mid=1.698,
        z_top=1.748,
        mat_idx=mat_idx["brass"],
        uv_scale=1.00,
    )

    # 8. Warm glowing emissive lantern firebox core (strictly inset inside mullions) -> 12 tris
    _add_box_local(
        bm_emissive,
        base_bl,
        u_x,
        v_y,
        0.132,
        0.132,
        1.278,
        1.492,
        mat_idx=0,
        uv_mode="box",
        uv_scale=1.00,
    )


def _build_yotsume_bay(
    bm_static: bmesh.types.BMesh,
    p0_three: tuple[float, float],
    p1_three: tuple[float, float],
    mat_idx: dict[str, int],
    *,
    build_p0_post: bool = False,
    build_p1_post: bool = True,
    n_slats: int = 2,
    lashing_slat_indices: Sequence[int] = (0,),
    rail_heights: tuple[float, float] = (0.25, 0.56),
) -> None:
    """Build one grounded Yotsume-gaki timber-and-bamboo garden fence bay between p0 and p1."""
    a_bl = three_to_blender(p0_three[0], 0.0, p0_three[1])
    b_bl = three_to_blender(p1_three[0], 0.0, p1_three[1])
    delta = b_bl - a_bl
    bay_len = delta.length
    u_dir = delta.normalized()
    v_dir = Vector((-u_dir.y, u_dir.x, 0.0))

    # 1. Granite curb stone grounded cleanly at Y = 0.0 (Y = -0.025 .. 0.068m)
    #    Extends generously under both end posts (+0.078m past post centers) and
    #    butts cleanly against Gate Post plinths / perpendicular corner curbs (0.060m).
    curb_start = -0.078 if build_p0_post else 0.060
    curb_end = bay_len + (0.078 if build_p1_post else -0.060)
    curb_len = max(0.12, curb_end - curb_start)
    curb_mid = a_bl + u_dir * (0.5 * (curb_start + curb_end))
    _add_box_local(
        bm_static,
        curb_mid,
        u_dir,
        v_dir,
        curb_len,
        0.138,
        -0.025,
        0.068,
        mat_idx=mat_idx["granite"],
        uv_mode="box",
        uv_scale=0.70,
    )

    # 2. Charred-cedar posts with pitched pyramid caps (0.084m square, seated cleanly into curb)
    post_locs: list[Vector] = []
    if build_p0_post:
        post_locs.append(a_bl)
    if build_p1_post:
        post_locs.append(b_bl)
    for p_bl in post_locs:
        _add_pyramid_post(
            bm_static,
            p_bl,
            half_w=0.042,
            z_bot=0.058,
            z_shoulder=0.770,
            z_apex=0.808,
            mat_idx=mat_idx["cedar_dark"],
            uv_scale=0.75,
        )

    # 3. Two horizontal bamboo rails tucked cleanly into Gate Post & end posts (zero gap)
    rail_start = -0.015 if not build_p0_post else 0.0
    rail_end = bay_len + (0.015 if not build_p1_post else 0.0)
    rail_len = max(0.10, rail_end - rail_start)
    rail_mid = a_bl + u_dir * (0.5 * (rail_start + rail_end))
    for ry in rail_heights:
        _add_box_local(
            bm_static,
            rail_mid,
            u_dir,
            v_dir,
            rail_len,
            0.042,
            ry - 0.021,
            ry + 0.021,
            mat_idx=mat_idx["bamboo"],
            uv_mode="bamboo_horiz",
            uv_scale=0.70,
        )

    # 4. Vertical bamboo slats (tucked cleanly against rails) + dark hemp shuro-nawa lashings
    slat_z0, slat_z1 = 0.064, 0.725
    slat_xs: list[float] = []
    for i in range(n_slats):
        frac = (i + 1) / (n_slats + 1)
        s_pos = a_bl + u_dir * (frac * bay_len)
        slat_xs.append(frac)
        _add_box_local(
            bm_static,
            s_pos,
            u_dir,
            v_dir,
            0.036,
            0.036,
            slat_z0,
            slat_z1,
            mat_idx=mat_idx["bamboo"],
            uv_mode="bamboo_vert",
            uv_scale=0.70,
        )

    for s_idx in lashing_slat_indices:
        if 0 <= s_idx < len(slat_xs):
            l_pos = a_bl + u_dir * (slat_xs[s_idx] * bay_len)
            ry = rail_heights[1]  # Upper structural rail lashing knot (prominent silhouette)
            _add_box_local(
                bm_static,
                l_pos,
                u_dir,
                v_dir,
                0.056,
                0.058,
                ry - 0.030,
                ry + 0.030,
                mat_idx=mat_idx["cedar_dark"],
                uv_mode="box",
                uv_scale=0.75,
            )


def _finalize_mesh_object(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    smooth: bool = False,
) -> bpy.types.Object:
    """Convert BMesh into a clean, VCol-free Blender Mesh object parented under `parent`."""
    if len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))

    for col_layer in list(bm.loops.layers.color):
        bm.loops.layers.color.remove(col_layer)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)
    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [smooth] * len(mesh.polygons))
    if len(mesh.uv_layers) > 0:
        mesh.uv_layers[0].name = "UVMap"
        mesh.uv_layers.active = mesh.uv_layers[0]
        mesh.uv_layers[0].active_render = True
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> dict[str, Any]:
    """Build South Entrance gate posts & Yotsume-gaki fence wings under Japan_Static/Japan_Emissive."""
    static_grp = _ensure_group(groups, "Japan_Static")
    emissive_grp = _ensure_group(groups, "Japan_Emissive")

    mat_vermilion = _get_or_create_material("Mat_JP_Vermilion_Lacquer", mats)
    mat_cedar_dark = _get_or_create_material("Mat_JP_Cedar_Dark_Tex", mats)
    mat_cedar_timber = _get_or_create_material("Mat_JP_Cedar_Timber", mats)
    mat_bamboo = _get_or_create_material("Mat_JP_Bamboo_Stalk", mats)
    mat_kawara = _get_or_create_material("Mat_JP_Kawara_Roof", mats)
    mat_granite = _get_or_create_material("Mat_JP_Granite_Stone", mats)
    mat_brass = _get_or_create_material("Mat_JP_Gold_Brass", mats)
    mat_em_lantern = _get_or_create_material("Mat_JP_Emissive_Lantern", mats)

    static_mats = [
        mat_vermilion,     # 0
        mat_cedar_dark,    # 1
        mat_cedar_timber,  # 2
        mat_bamboo,        # 3
        mat_kawara,        # 4
        mat_granite,       # 5
        mat_brass,         # 6
    ]
    mat_idx = {
        "vermilion": 0,
        "cedar_dark": 1,
        "cedar_timber": 2,
        "bamboo": 3,
        "kawara": 4,
        "granite": 5,
        "brass": 6,
    }

    center_x = _resolve_corridor_center_x(layout)
    west_post_x = center_x - GATE_HALF_SPAN_X   # -6.85m
    east_post_x = center_x + GATE_HALF_SPAN_X   # -1.55m

    bm_static = bmesh.new()
    bm_emissive = bmesh.new()

    # 1. Symmetrical Pair of Vermilion Gate Posts + Kawara Pillar Lanterns
    _build_gate_post(bm_static, bm_emissive, (west_post_x, 0.0, GATE_Z_THREE), mat_idx)
    _build_gate_post(bm_static, bm_emissive, (east_post_x, 0.0, GATE_Z_THREE), mat_idx)

    # 2. West Yotsume-gaki Wing (L-shaped framing West perimeter boulder with >= 0.15m clearance)
    _build_yotsume_bay(
        bm_static,
        (west_post_x - 0.055, GATE_Z_THREE),
        (west_post_x - 0.81, GATE_Z_THREE),
        mat_idx,
        build_p0_post=False,
        build_p1_post=True,
        n_slats=2,
        lashing_slat_indices=(0,),
    )
    _build_yotsume_bay(
        bm_static,
        (west_post_x - 0.81, GATE_Z_THREE),
        (west_post_x - 0.81, GATE_Z_THREE + 0.56),
        mat_idx,
        build_p0_post=False,
        build_p1_post=True,
        n_slats=1,
        lashing_slat_indices=(),
    )

    # 3. East Yotsume-gaki Wing (L-shaped hugging East boulder: corridor return + north wing)
    _build_yotsume_bay(
        bm_static,
        (east_post_x, GATE_Z_THREE - 0.055),
        (east_post_x, 14.42),
        mat_idx,
        build_p0_post=False,
        build_p1_post=True,
        n_slats=2,
        lashing_slat_indices=(0,),
    )
    _build_yotsume_bay(
        bm_static,
        (east_post_x, 14.42),
        (east_post_x + 1.38, 14.42),
        mat_idx,
        build_p0_post=False,
        build_p1_post=True,
        n_slats=2,
        lashing_slat_indices=(),
    )

    obj_static = _finalize_mesh_object(
        bm_static,
        "W2_18_South_Gate_Fence",
        static_mats,
        static_grp,
        smooth=False,
    )
    obj_emissive = _finalize_mesh_object(
        bm_emissive,
        "Emissive_W2_18_Gate_Lanterns",
        [mat_em_lantern],
        emissive_grp,
        smooth=False,
    )

    objs = [obj_static, obj_emissive]
    total_tris = 0
    used_mats: set[str] = set()
    for obj in objs:
        mesh = obj.data
        mesh.calc_loop_triangles()
        total_tris += len(mesh.loop_triangles)
        for m in mesh.materials:
            if m is not None:
                used_mats.add(m.name)

    return {
        "module": "w2_18_south_gate_posts",
        "objects": objs,
        "triangles": total_tris,
        "materials": sorted(used_mats),
    }


# ---------------------------------------------------------------------------
# Standalone Self-Verification Harness
# ---------------------------------------------------------------------------


def _eval_and_assert(result: dict[str, Any]) -> None:
    bpy.context.view_layer.update()
    objs: list[bpy.types.Object] = result["objects"]
    total_tris = 0
    bmin = Vector((float("inf"), float("inf"), float("inf")))
    bmax = Vector((float("-inf"), float("-inf"), float("-inf")))

    for obj in objs:
        mesh = obj.data
        mesh.calc_loop_triangles()
        tris = len(mesh.loop_triangles)
        total_tris += tris

        assert "UVMap" in mesh.uv_layers, f"Missing UVMap on {obj.name}"
        assert len(mesh.color_attributes) == 0, f"Forbidden COLOR_0 on {obj.name}"

        # Outward normals & watertight check per connected vertex/face component
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bm.faces.ensure_lookup_table()
        bm.edges.ensure_lookup_table()
        non_manifold = [e for e in bm.edges if len(e.link_faces) != 2]
        assert not non_manifold, f"{obj.name} has {len(non_manifold)} non-manifold edges!"

        visited_faces: set[int] = set()
        for f in bm.faces:
            if f.index in visited_faces:
                continue
            stack = [f]
            visited_faces.add(f.index)
            comp: list[bmesh.types.BMFace] = []
            while stack:
                cur = stack.pop()
                comp.append(cur)
                for e in cur.edges:
                    for nf in e.link_faces:
                        if nf.index not in visited_faces:
                            visited_faces.add(nf.index)
                            stack.append(nf)
            vol = 0.0
            for cf in comp:
                verts = [v.co for v in cf.verts]
                v0 = verts[0]
                for i in range(1, len(verts) - 1):
                    vol += v0.dot(verts[i].cross(verts[i + 1])) / 6.0
            assert vol > 1e-9, f"{obj.name} component has non-positive volume {vol:.6g}!"
        bm.free()

        mw = obj.matrix_world
        for v in mesh.vertices:
            wp = mw @ v.co
            tx, ty, tz = blender_to_three(wp)
            bmin.x = min(bmin.x, tx)
            bmin.y = min(bmin.y, ty)
            bmin.z = min(bmin.z, tz)
            bmax.x = max(bmax.x, tx)
            bmax.y = max(bmax.y, ty)
            bmax.z = max(bmax.z, tz)

            assert ESTATE_X_MIN <= tx <= ESTATE_X_MAX, f"Vertex X={tx:.3f} outside estate bounds!"
            assert ESTATE_Z_MIN <= tz <= ESTATE_Z_MAX, f"Vertex Z={tz:.3f} outside estate bounds!"
            assert not (
                CUTOUT_X_MIN <= tx <= CUTOUT_X_MAX and CUTOUT_Z_MIN <= tz <= CUTOUT_Z_MAX
            ), f"Vertex ({tx:.3f}, {tz:.3f}) penetrates Nordic Cabin cutout!"

        # Also check face centroids & edge midpoints against cabin cutout
        for poly in mesh.polygons:
            c_three = blender_to_three(mw @ poly.center)
            assert not (
                CUTOUT_X_MIN <= c_three[0] <= CUTOUT_X_MAX and CUTOUT_Z_MIN <= c_three[2] <= CUTOUT_Z_MAX
            ), f"Face centroid {c_three} penetrates Nordic Cabin cutout!"

        for edge in mesh.edges:
            v_a = mw @ mesh.vertices[edge.vertices[0]].co
            v_b = mw @ mesh.vertices[edge.vertices[1]].co
            mid_three = blender_to_three(0.5 * (v_a + v_b))
            assert not (
                CUTOUT_X_MIN <= mid_three[0] <= CUTOUT_X_MAX and CUTOUT_Z_MIN <= mid_three[2] <= CUTOUT_Z_MAX
            ), f"Edge midpoint {mid_three} penetrates Nordic Cabin cutout!"

    # Verify central walkway clearance >= 5.0m & exclusion of known plaza props/bollards
    center_x = DEFAULT_TORII_X
    west_post_x = center_x - GATE_HALF_SPAN_X
    east_post_x = center_x + GATE_HALF_SPAN_X
    clear_walkway_m = (east_post_x - 0.125) - (west_post_x + 0.125)
    assert clear_walkway_m >= 5.0, f"Central walkway {clear_walkway_m:.3f}m < 5.0m!"

    obj_static = bpy.data.objects["W2_18_South_Gate_Fence"]
    mw_s = obj_static.matrix_world
    forbidden_spots_xz = (
        ("Torii_Kasuga_L", -6.40, 12.80, 0.65),
        ("Torii_Kasuga_R", -2.00, 12.80, 0.65),
        ("Collectible_Crane_0", -4.20, 14.40, 1.20),
        ("Detail_05_Dosojin", -6.90, 14.40, 0.60),
        ("w2_10_bollard", -5.45, 14.00, 0.60),
    )
    for v in obj_static.data.vertices:
        tx, _, tz = blender_to_three(mw_s @ v.co)
        for label, fx, fz, rad in forbidden_spots_xz:
            dist = math.hypot(tx - fx, tz - fz)
            assert dist >= rad, f"Vertex ({tx:.2f}, {tz:.2f}) too close ({dist:.2f}m) to {label}!"

    assert MIN_TRIANGLE_BUDGET <= total_tris <= MAX_TRIANGLE_BUDGET, (
        f"Triangle count {total_tris} outside [{MIN_TRIANGLE_BUDGET}, {MAX_TRIANGLE_BUDGET}]!"
    )
    assert total_tris == result["triangles"], "Returned triangle count mismatch!"

    obj_static = bpy.data.objects["W2_18_South_Gate_Fence"]
    obj_em = bpy.data.objects["Emissive_W2_18_Gate_Lanterns"]
    assert obj_static.parent.name == "Japan_Static"
    assert obj_em.parent.name == "Japan_Emissive"
    assert [m.name for m in obj_em.data.materials] == ["Mat_JP_Emissive_Lantern"]

    # Check material Principled BSDF compliance
    for mat_name in result["materials"]:
        mat = bpy.data.materials[mat_name]
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        assert bsdf is not None, f"Missing Principled BSDF on {mat_name}"
        assert abs(bsdf.inputs["Coat Weight"].default_value - 0.0) < 1e-5
        assert abs(bsdf.inputs["Sheen Weight"].default_value - 0.0) < 1e-5
        assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5

    print("=== w2_18_south_gate_posts standalone test ===")
    print(f"OBJECTS:    {[o.name for o in objs]}")
    print(f"TOTAL_TRIS: {total_tris}")
    print(f"MATERIALS:  {result['materials']}")
    print(f"THREE_BBOX: X[{bmin.x:.3f}..{bmax.x:.3f}] Y[{bmin.y:.3f}..{bmax.y:.3f}] Z[{bmin.z:.3f}..{bmax.z:.3f}]")
    print("ALL CHECKS PASSED.")


def _run_standalone() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)

    grp_static = bpy.data.objects.new("Japan_Static", None)
    grp_emissive = bpy.data.objects.new("Japan_Emissive", None)
    bpy.context.scene.collection.objects.link(grp_static)
    bpy.context.scene.collection.objects.link(grp_emissive)
    groups = {"Japan_Static": grp_static, "Japan_Emissive": grp_emissive}

    layout_path = Path(__file__).resolve().parent.parent / "japan_layout.json"
    if layout_path.exists():
        layout = json.loads(layout_path.read_text(encoding="utf-8"))
    else:
        layout = {"props": [{"nodeName": "Prop_Torii_Gate", "position": [DEFAULT_TORII_X, 0.0, 12.2]}]}

    result = build_detail(layout, groups, None)
    _eval_and_assert(result)


if __name__ == "__main__":
    _run_standalone()
