#!/usr/bin/env python3
"""Blender 5.3 Kyoto Wave 2 Detail Module 15: Kare-taki Volcanic Dry Waterfall (`w2_15_dry_waterfall.py`).

Public entrypoint:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict:

Sculpts a traditional Japanese Karesansui *Kare-taki* (枯滝, dry mountain waterfall)
volcanic basalt rock composition nestled in the tranquil mossy garden corridor
north of `Prop_Onsen_Pool` (`Three.js X ≈ -14.15..-10.65, Z ≈ -15.98..-14.48, Y = 0.0`),
framed naturally between `Detail_06_Kenninji_Fence` (`Z = -16.40`) to the north,
`Detail_18_Onsen_Screens` (`Z = -14.52..-14.16`) to the south, `Tree_JP_BlackPine_NW`
(`[-16.2, -14.8]`) to the west, and the NE perimeter boulder (`[-9.6, -15.6]`) to
the east, with strictly verified clearance from every landmark, fence, tree, boulder,
and `Collectible_Crane_7` (`[-14.2, 1.35, -12.6]`):

1. `W2_15_Karetaki_Waterfall` (parented to `groups["Japan_Static"]`):
   - Three-tier stacked volcanic basalt waterfall headstone ensemble rising to
     `Y ≈ 1.35m`: commanding chiseled dark-basalt *Taki-ishi* monolith (`1.35m`)
     with a flat-cleaved mountain cliff face, flanked closely by asymmetric tall
     *Fudo-ishi* (`1.04m`) and *Taki-soe-ishi* (`0.85m`) gorge sentinel rocks
     plus stepped outer buttress crags.
   - Broad cantilevered dark-basalt water-break ledges (*Mizu-wake-ishi* `0.56m`,
     *Ochii-ishi* `0.29m`, north gorge cheek ledge, and *Mizu-ochi-ishi* plunge-basin
     divider) crowned with 5 snug-seated plush velvety Kyoto moss pillows
     (*Koke-makura*) stepping naturally down to ground `Y = 0.0`.
2. `W2_15_Karetaki_Dry_Stream` (parented to `groups["Japan_Static"]`):
   - Fan-shaped pale Shirakawa granite dry-stream gravel apron spreading cleanly
     east-southeast from the waterfall plunge mouth into the open garden corridor.
   - 4 sculpted 3D concentric fanning pale-granite ripple gravel wave ribs
     (*Samon*) catching crisp raking light and shadow across the gravel fan.
   - 5 asymmetric low weathered pale-granite dry-stream bank apron stones
     (*Gogan-ishi*) plus 2 dark-basalt accent river stones anchoring the
     organic transition into the surrounding Kyoto moss turf.

Coordinate contract:
    Canonical Three.js `(x, y, z)` [+X right, +Y up, +Z front]
    -> Blender `(x, -z, y)` [+X right, +Y back/-Z, +Z up].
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


# ---------------------------------------------------------------------------
# Spatial & Material Constants
# ---------------------------------------------------------------------------

MODULE_ID = "w2_15_dry_waterfall"
DEFAULT_ONSEN_PIVOT_THREE: tuple[float, float, float] = (-12.6, 0.0, -10.8)

# Kare-taki local flow frame origin in Three.js XZ (centered cleanly in the mossy
# corridor north of Detail_18 and south of Detail_06, cascading gently east-southeast).
KARETAKI_ORIGIN_THREE_XZ: tuple[float, float] = (-13.46, -15.515)
KARETAKI_FLOW_YAW_RAD: float = math.radians(7.2)

# Hard estate & cabin cutout guards (Three.js XZ)
ESTATE_MIN_X, ESTATE_MAX_X = -17.4, 17.4
ESTATE_MIN_Z, ESTATE_MAX_Z = -16.4, 16.4
CABIN_CUTOUT_MIN_X, CABIN_CUTOUT_MAX_X = -8.15, 8.15
CABIN_CUTOUT_MIN_Z, CABIN_CUTOUT_MAX_Z = -7.65, 7.65

# Triangle hard budget
MIN_TRIS = 350
MAX_TRIS = 650

# Allowed canonical Mat_JP_* materials for w2_15
ALLOWED_MATERIALS: frozenset[str] = frozenset(
    {
        "Mat_JP_Granite_Dark",
        "Mat_JP_Granite_Stone",
        "Mat_JP_Moss_Ground",
        "Mat_JP_Kawara_Roof",
        "Mat_JP_Vending_Body",
    }
)

# Standalone fallback Principled BSDF specs (zero Clearcoat/Sheen/custom Specular)
_FALLBACK_MATERIAL_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Granite_Dark": ("#3a3f46", 0.78, 0.02),
    "Mat_JP_Granite_Stone": ("#7f837e", 0.78, 0.02),
    "Mat_JP_Moss_Ground": ("#3f6436", 0.90, 0.00),
    "Mat_JP_Kawara_Roof": ("#242830", 0.36, 0.14),
    "Mat_JP_Vending_Body": ("#e6dfd2", 0.34, 0.15),
}

# Alias map in case caller passes build_japan_landmarks.py short keys in `mats`
_MATERIAL_ALIASES: dict[str, tuple[str, ...]] = {
    "Mat_JP_Granite_Dark": ("Mat_JP_Granite_Dark", "granite_dark", "basalt_dark"),
    "Mat_JP_Granite_Stone": ("Mat_JP_Granite_Stone", "granite_stone", "stone_mossy"),
    "Mat_JP_Moss_Ground": ("Mat_JP_Moss_Ground", "moss_ground"),
    "Mat_JP_Kawara_Roof": ("Mat_JP_Kawara_Roof", "kawara_roof", "kawara"),
    "Mat_JP_Vending_Body": ("Mat_JP_Vending_Body", "vending_body"),
}

# Metric UV0 tile density (repeats per meter) matching build_japan_landmarks.py
_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Vending_Body": 1.00,
}


# ---------------------------------------------------------------------------
# Coordinate, Layout & Lean Material Helpers
# ---------------------------------------------------------------------------


def _t2b(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def _b2t(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to canonical Three.js (x, z, -y)."""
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


def _resolve_onsen_offset_three_xz(layout: dict | None) -> tuple[float, float]:
    """Return XZ delta from canonical Prop_Onsen_Pool pivot if overridden in layout."""
    if isinstance(layout, dict):
        props = layout.get("props")
        if isinstance(props, dict) and "Prop_Onsen_Pool" in props:
            entry = props["Prop_Onsen_Pool"]
            p = entry.get("position") or entry.get("pivot") if isinstance(entry, dict) else entry
            if isinstance(p, (list, tuple)) and len(p) >= 3:
                return (
                    float(p[0]) - DEFAULT_ONSEN_PIVOT_THREE[0],
                    float(p[2]) - DEFAULT_ONSEN_PIVOT_THREE[2],
                )
        elif isinstance(props, list):
            for item in props:
                if isinstance(item, dict) and (item.get("nodeName") or item.get("name")) == "Prop_Onsen_Pool":
                    p = item.get("position") or item.get("pivot")
                    if isinstance(p, (list, tuple)) and len(p) >= 3:
                        return (
                            float(p[0]) - DEFAULT_ONSEN_PIVOT_THREE[0],
                            float(p[2]) - DEFAULT_ONSEN_PIVOT_THREE[2],
                        )
    return (0.0, 0.0)


def _get_or_create_material(
    name: str,
    passed_mats: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse existing Mat_JP_* material or construct a lean Principled BSDF fallback.

    Enforces Coat Weight=0.0, Sheen Weight=0.0, Specular IOR Level=0.5, IOR=1.5
    so standalone GLTF exports emit pure MeshStandardMaterial with zero KHR extensions.
    """
    if name not in ALLOWED_MATERIALS:
        raise ValueError(f"Disallowed material requested: {name}")

    if isinstance(passed_mats, dict):
        for alias in _MATERIAL_ALIASES.get(name, (name,)):
            cand = passed_mats.get(alias)
            if isinstance(cand, bpy.types.Material):
                return cand

    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic = _FALLBACK_MATERIAL_SPECS[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = True
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        nt.nodes.clear()
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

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
    spec_tint = bsdf.inputs.get("Specular Tint")
    if spec_tint is not None:
        spec_tint.default_value = (1.0, 1.0, 1.0, 1.0)

    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


class _KaretakiFrame:
    """Local flow-aligned coordinate helper mapping `(u, v, y)` to Blender world space.

    - `u`: forward along dry-waterfall cascade flow (ESE, +11.5 deg from +X Three.js)
    - `v`: lateral right/south perpendicular to flow (-v is NNE toward outer fence,
           +v is SSW toward Onsen privacy screen)
    - `y`: vertical height in meters above ground plane (`Y = 0.0`)
    """

    def __init__(self, origin_x: float, origin_z: float, flow_yaw: float) -> None:
        self.ox = float(origin_x)
        self.oz = float(origin_z)
        self.cf = math.cos(flow_yaw)
        self.sf = math.sin(flow_yaw)

    def to_three(self, u: float, v: float, y: float) -> tuple[float, float, float]:
        tx = self.ox + u * self.cf - v * self.sf
        tz = self.oz + u * self.sf + v * self.cf
        return (tx, float(y), tz)

    def to_blender(self, u: float, v: float, y: float) -> Vector:
        tx, ty, tz = self.to_three(u, v, y)
        return _t2b(tx, ty, tz)


# ---------------------------------------------------------------------------
# BMesh Sculpting Primitives (100% Watertight Manifolds)
# ---------------------------------------------------------------------------


def _add_chiseled_basalt_rock(
    bm: bmesh.types.BMesh,
    frame: _KaretakiFrame,
    *,
    u_center: float,
    v_center: float,
    y_base: float,
    height: float,
    ru: float,
    rv: float,
    levels: Sequence[tuple[float, float, float, float, float, float]],
    segments: int = 6,
    yaw_local: float = 0.0,
    crest_tilt_uv: tuple[float, float] = (0.0, 0.0),
    front_cleave: float = 0.0,
    seed: float = 1.0,
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Sculpt a watertight stratified volcanic basalt rock in Kare-taki local `(u, v, y)` space.

    Each entry in `levels` is `(su, sv, frac_h, shift_u, shift_v, twist_rad)`:
      - `su, sv`: radial scale multipliers along local `(u, v)`
      - `frac_h`: height fraction `[0..1]` interpolating `y_base -> y_base + height`
      - `shift_u, shift_v`: horizontal center lean/overhang at this strata ring
      - `twist_rad`: angular rock cleavage twist at this strata ring
    `front_cleave` in `[0..0.45]` flattens the `+u` forward waterfall face for crisp
    chiseled Kyoto *Taki-ishi* cliff planes.
    """
    cy, sy = math.cos(yaw_local), math.sin(yaw_local)
    tu_tilt, tv_tilt = crest_tilt_uv
    rings: list[list[bmesh.types.BMVert]] = []

    for li, (su, sv, fh, du, dv, twist) in enumerate(levels):
        ring: list[bmesh.types.BMVert] = []
        y_ring = y_base + height * fh
        is_bottom = li == 0
        for s in range(segments):
            ang = math.tau * s / segments + twist
            ca, sa = math.cos(ang), math.sin(ang)
            # Deterministic angular basalt cleavage perturbation
            wob = (
                1.0
                + 0.14 * math.sin(2.0 * ang + seed * 1.7 + li * 0.45)
                + 0.09 * math.cos(3.0 * ang - seed * 1.3)
            )
            lu = ca * ru * su * wob
            lv = sa * rv * sv * wob

            # Optional cleaved forward cliff face (+u side) for authentic waterfall monoliths
            if front_cleave > 0.0 and lu > ru * su * (1.0 - front_cleave):
                lu = ru * su * (1.0 - front_cleave) + (lu - ru * su * (1.0 - front_cleave)) * 0.22

            # Rotate in local (u, v) plane
            ru_pt = lu * cy - lv * sy
            rv_pt = lu * sy + lv * cy

            u_pt = u_center + ru_pt + du
            v_pt = v_center + rv_pt + dv

            if is_bottom:
                y_pt = y_ring
            else:
                slope_dy = (ru_pt * tu_tilt + rv_pt * tv_tilt) * (fh ** 1.15)
                strata_dy = 0.018 * height * math.sin(2.0 * ang + seed * 0.9) * fh
                y_pt = max(y_base + 0.015, y_ring + slope_dy + strata_dy)

            ring.append(bm.verts.new(frame.to_blender(u_pt, v_pt, y_pt)))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx
            f.smooth = smooth
            faces.append(f)

    f_bot = bm.faces.new(list(reversed(rings[0])))
    f_bot.material_index = mat_idx
    f_bot.smooth = False
    faces.append(f_bot)

    f_top = bm.faces.new(list(rings[-1]))
    f_top.material_index = mat_idx
    f_top.smooth = False
    faces.append(f_top)
    return faces


def _add_moss_pillow(
    bm: bmesh.types.BMesh,
    frame: _KaretakiFrame,
    *,
    u_center: float,
    v_center: float,
    y_base: float,
    ru: float,
    rv: float,
    height: float,
    yaw_local: float = 0.0,
    segments: int = 5,
    seed: float = 1.0,
    mat_idx: int = 1,
) -> list[bmesh.types.BMFace]:
    """Sculpt a watertight plush domed Kyoto moss pillow (`4*segments - 2` tris)."""
    cy, sy = math.cos(yaw_local), math.sin(yaw_local)
    r_bot: list[bmesh.types.BMVert] = []
    r_shd: list[bmesh.types.BMVert] = []

    for s in range(segments):
        ang = math.tau * s / segments + 0.25 * seed
        wob = 1.0 + 0.12 * math.sin(2.0 * ang + seed * 2.1) + 0.06 * math.cos(3.0 * ang - seed)
        lu = math.cos(ang) * ru * wob
        lv = math.sin(ang) * rv * wob
        ru_p = lu * cy - lv * sy
        rv_p = lu * sy + lv * cy
        r_bot.append(bm.verts.new(frame.to_blender(u_center + ru_p, v_center + rv_p, y_base)))
        r_shd.append(
            bm.verts.new(
                frame.to_blender(
                    u_center + ru_p * 0.66,
                    v_center + rv_p * 0.66,
                    y_base + height * (0.64 + 0.08 * math.sin(ang + seed)),
                )
            )
        )

    v_apex = bm.verts.new(frame.to_blender(u_center, v_center, y_base + height))
    faces: list[bmesh.types.BMFace] = []
    for s in range(segments):
        sn = (s + 1) % segments
        fs = bm.faces.new((r_bot[s], r_bot[sn], r_shd[sn], r_shd[s]))
        fs.material_index = mat_idx
        fs.smooth = True
        faces.append(fs)
        ft = bm.faces.new((r_shd[s], r_shd[sn], v_apex))
        ft.material_index = mat_idx
        ft.smooth = True
        faces.append(ft)

    fb = bm.faces.new(list(reversed(r_bot)))
    fb.material_index = mat_idx
    fb.smooth = False
    faces.append(fb)
    return faces


def _add_dry_stream_fan_bed(
    bm: bmesh.types.BMesh,
    frame: _KaretakiFrame,
    stations: Sequence[tuple[float, float, float, float]],
    *,
    y_bot: float = -0.022,
    y_top: float = 0.024,
    mat_idx: int = 1,
) -> list[bmesh.types.BMFace]:
    """Sweep a watertight curved fan-shaped dry-stream gravel apron using convex quads.

    Each station is `(u, v_center, half_w_neg, half_w_pos)`:
      - `v_neg = v_center - half_w_neg` (North/left bank)
      - `v_pos = v_center + half_w_pos` (South/right bank)
    Top ring gently tapers inward (`0.90x`) to create crisp beveled gravel-bed shoulders.
    """
    rings: list[list[bmesh.types.BMVert]] = []
    for u, vc, hw_n, hw_p in stations:
        v_bot_n = vc - hw_n
        v_bot_p = vc + hw_p
        v_top_n = vc - hw_n * 0.90
        v_top_p = vc + hw_p * 0.90
        rings.append(
            [
                bm.verts.new(frame.to_blender(u, v_bot_n, y_bot)),  # 0: bottom north
                bm.verts.new(frame.to_blender(u, v_bot_p, y_bot)),  # 1: bottom south
                bm.verts.new(frame.to_blender(u, v_top_p, y_top)),  # 2: top south
                bm.verts.new(frame.to_blender(u, v_top_n, y_top)),  # 3: top north
            ]
        )

    faces: list[bmesh.types.BMFace] = []
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(4):
            sn = (s + 1) % 4
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx
            f.smooth = False
            faces.append(f)

    f_start = bm.faces.new(list(reversed(rings[0])))
    f_start.material_index = mat_idx
    f_start.smooth = False
    faces.append(f_start)

    f_end = bm.faces.new(list(rings[-1]))
    f_end.material_index = mat_idx
    f_end.smooth = False
    faces.append(f_end)
    return faces


def _add_ripple_gravel_rib(
    bm: bmesh.types.BMesh,
    frame: _KaretakiFrame,
    *,
    arc_origin_uv: tuple[float, float],
    radius: float,
    ang_start_deg: float,
    ang_end_deg: float,
    half_width: float,
    y_base: float,
    y_crest: float,
    stations: int = 5,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Sweep a watertight curved 3D Karesansui raked gravel ripple rib (`Samon`).

    Cross-section is a crisp peaked triangle (inner toe, outer toe, raised crest)
    swept along a concentric circular arc fanning outward from `arc_origin_uv`.
    """
    ou, ov = arc_origin_uv
    a0 = math.radians(ang_start_deg)
    a1 = math.radians(ang_end_deg)

    rings: list[list[bmesh.types.BMVert]] = []
    for i in range(stations):
        t = i / max(1, stations - 1)
        ang = a0 + (a1 - a0) * t
        ca, sa = math.cos(ang), math.sin(ang)
        # Subtle natural taper at the two lateral tips where ripples meet bank stones
        taper = 0.72 + 0.28 * math.sin(math.pi * t)
        hw = half_width * taper
        yc = y_base + (y_crest - y_base) * (0.78 + 0.22 * math.sin(math.pi * t))

        u_in = ou + ca * (radius - hw)
        v_in = ov + sa * (radius - hw)
        u_out = ou + ca * (radius + hw)
        v_out = ov + sa * (radius + hw)
        u_mid = ou + ca * radius
        v_mid = ov + sa * radius

        rings.append(
            [
                bm.verts.new(frame.to_blender(u_in, v_in, y_base)),    # 0: inner base toe
                bm.verts.new(frame.to_blender(u_out, v_out, y_base)),  # 1: outer base toe
                bm.verts.new(frame.to_blender(u_mid, v_mid, yc)),      # 2: raised raked crest
            ]
        )

    faces: list[bmesh.types.BMFace] = []
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(3):
            sn = (s + 1) % 3
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx
            f.smooth = False
            faces.append(f)

    f_s = bm.faces.new(list(reversed(rings[0])))
    f_s.material_index = mat_idx
    f_s.smooth = False
    faces.append(f_s)

    f_e = bm.faces.new(list(rings[-1]))
    f_e.material_index = mat_idx
    f_e.smooth = False
    faces.append(f_e)
    return faces


# ---------------------------------------------------------------------------
# Normal Verification, Metric UV0 & Mesh Finalization
# ---------------------------------------------------------------------------


def _ensure_outward_normals_per_shell(bm: bmesh.types.BMesh) -> None:
    """Recalculate normals and guarantee positive signed volume for every closed shell."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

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

        # Compute signed volume of closed component (positive => outward normals)
        vol6 = 0.0
        for cf in comp:
            verts = [v.co for v in cf.verts]
            v0 = verts[0]
            for k in range(1, len(verts) - 1):
                vol6 += v0.dot(verts[k].cross(verts[k + 1]))
        if vol6 < 0.0:
            for cf in comp:
                cf.normal_flip()
    bm.normal_update()


def _apply_metric_box_uv(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    default_scale: float = 0.70,
) -> None:
    """Assign world-metric tri-planar `UVMap` (`UV0`) proportional to meters."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    scales = [
        _PBR_UV_SCALE.get(m.name if m is not None else "", default_scale)
        for m in materials
    ]
    bm.normal_update()
    for f in bm.faces:
        sc = scales[f.material_index] if 0 <= f.material_index < len(scales) else default_scale
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            co = loop.vert.co
            if nz >= nx and nz >= ny:
                loop[uv_layer].uv = (co.x * sc, co.y * sc)
            elif nx >= ny:
                loop[uv_layer].uv = (co.y * sc, co.z * sc)
            else:
                loop[uv_layer].uv = (co.x * sc, co.z * sc)


def _finalize_mesh_object(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    sharp_angle_deg: float = 48.0,
    smooth_mat_indices: frozenset[int] = frozenset(),
) -> bpy.types.Object:
    """Guarantee outward normals, metric UV0, zero COLOR_0, crisp rock facets, and link under parent."""
    _ensure_outward_normals_per_shell(bm)

    # Strictly strip any vertex color layers (0 COLOR_0 leaks!)
    for col_layer in list(bm.loops.layers.color):
        bm.loops.layers.color.remove(col_layer)

    _apply_metric_box_uv(bm, materials)

    # Split sharp rock cleavage edges (skipping plush moss surfaces) without adding triangles
    if sharp_angle_deg > 0.0:
        thresh = math.radians(sharp_angle_deg)
        sharp_edges = [
            e
            for e in bm.edges
            if len(e.link_faces) == 2
            and e.calc_face_angle(0.0) > thresh
            and not (
                e.link_faces[0].material_index in smooth_mat_indices
                and e.link_faces[1].material_index in smooth_mat_indices
            )
        ]
        if sharp_edges:
            bmesh.ops.split_edges(bm, edges=sharp_edges)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)
    # Remove any accidental color_attributes at mesh level as double guard
    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector((0.0, 0.0, 0.0))
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")

    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = parent.matrix_world.inverted()
    return obj


# ---------------------------------------------------------------------------
# Sub-Builder 1: Three-Tier Stacked Basalt Waterfall Headstones, Ledges & Moss
# ---------------------------------------------------------------------------


def _build_waterfall_rock_ensemble(
    frame: _KaretakiFrame,
    parent: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build `W2_15_Karetaki_Waterfall`: 3-tier volcanic basalt gorge, stepped ledges & moss pillows."""
    bm = bmesh.new()
    mat_list = [
        mats["Mat_JP_Granite_Dark"],  # 0: chiseled dark volcanic basalt monoliths & ledges
        mats["Mat_JP_Moss_Ground"],   # 1: plush emerald Kyoto moss pillows (Koke-makura)
    ]

    # --- Tier 3: Central Tall Taki-ishi Waterfall Headstone (rising to Y = 1.35m) ---
    # Commanding broad-shouldered dark volcanic monolith with chiseled flat-cleaved
    # forward cliff face (+u) and asymmetric slanted mountain ridge crest (not a narrow spire!)
    taki_levels = (
        (1.06, 1.08, 0.00, 0.000, 0.000, 0.00),
        (1.04, 1.02, 0.36, 0.025, -0.008, 0.07),
        (0.92, 0.90, 0.74, 0.048, -0.012, -0.05),
        (0.68, 0.62, 1.00, 0.030, -0.020, -0.11),
    )
    _add_chiseled_basalt_rock(
        bm,
        frame,
        u_center=-0.16,
        v_center=-0.02,
        y_base=-0.028,
        height=1.352,
        ru=0.31,
        rv=0.28,
        levels=taki_levels,
        segments=7,
        yaw_local=math.radians(-5.0),
        crest_tilt_uv=(-0.22, 0.16),
        front_cleave=0.32,
        seed=15.1,
        mat_idx=0,
        smooth=False,
    )

    # --- Tier 3 Flanking Guardian: Tall North-Side Fudo-ishi Sentinel (Y = 1.04m) ---
    # Asymmetric broad-shouldered volcanic sentinel leaning subtly inward toward Taki-ishi
    fudo_levels = (
        (1.08, 1.04, 0.00, 0.000, 0.000, 0.00),
        (0.98, 0.96, 0.38, 0.016, 0.026, -0.09),
        (0.84, 0.78, 0.76, 0.026, 0.052, 0.06),
        (0.58, 0.50, 1.00, 0.014, 0.064, 0.12),
    )
    _add_chiseled_basalt_rock(
        bm,
        frame,
        u_center=-0.04,
        v_center=-0.34,
        y_base=-0.028,
        height=1.052,
        ru=0.25,
        rv=0.21,
        levels=fudo_levels,
        segments=6,
        yaw_local=math.radians(16.0),
        crest_tilt_uv=(-0.16, -0.24),
        front_cleave=0.20,
        seed=27.4,
        mat_idx=0,
        smooth=False,
    )

    # --- Tier 3 Flanking Shoulder: South-Side Taki-soe-ishi Crag (Y = 0.85m) ---
    soe_levels = (
        (1.06, 1.04, 0.00, 0.000, 0.000, 0.00),
        (0.94, 0.90, 0.52, 0.022, -0.024, 0.10),
        (0.64, 0.58, 1.00, 0.030, -0.044, -0.07),
    )
    _add_chiseled_basalt_rock(
        bm,
        frame,
        u_center=0.04,
        v_center=0.33,
        y_base=-0.028,
        height=0.862,
        ru=0.26,
        rv=0.22,
        levels=soe_levels,
        segments=6,
        yaw_local=math.radians(-20.0),
        crest_tilt_uv=(-0.14, 0.22),
        front_cleave=0.16,
        seed=39.8,
        mat_idx=0,
        smooth=False,
    )

    # --- Outer Flanking Buttress Rocks (anchoring the 3-tier asymmetric silhouette) ---
    buttress_n_levels = (
        (1.06, 1.04, 0.00, 0.000, 0.000, 0.00),
        (0.94, 0.88, 0.55, -0.014, 0.018, 0.07),
        (0.66, 0.58, 1.00, -0.022, 0.028, -0.05),
    )
    _add_chiseled_basalt_rock(
        bm,
        frame,
        u_center=-0.34,
        v_center=-0.36,
        y_base=-0.028,
        height=0.608,
        ru=0.23,
        rv=0.18,
        levels=buttress_n_levels,
        segments=5,
        yaw_local=math.radians(-14.0),
        crest_tilt_uv=(0.10, -0.18),
        seed=51.2,
        mat_idx=0,
        smooth=False,
    )

    buttress_s_levels = (
        (1.06, 1.04, 0.00, 0.000, 0.000, 0.00),
        (0.96, 0.90, 0.56, 0.018, -0.014, -0.09),
        (0.72, 0.64, 1.00, 0.024, -0.020, 0.05),
    )
    _add_chiseled_basalt_rock(
        bm,
        frame,
        u_center=0.34,
        v_center=0.40,
        y_base=-0.028,
        height=0.488,
        ru=0.25,
        rv=0.19,
        levels=buttress_s_levels,
        segments=5,
        yaw_local=math.radians(22.0),
        crest_tilt_uv=(-0.12, 0.16),
        seed=63.5,
        mat_idx=0,
        smooth=False,
    )

    # --- Tier 2: Upper Broad Water-Break Basalt Ledge (`Mizu-wake-ishi`, Y = 0.56m) ---
    # Wide flat-cleaved stratified basalt shelf cantilevered forward from Taki-ishi gorge
    ledge_upper_levels = (
        (1.04, 1.06, 0.00, 0.000, 0.000, 0.00),
        (1.02, 1.04, 0.66, 0.024, -0.004, 0.04),
        (0.92, 0.92, 1.00, 0.036, 0.002, -0.03),
    )
    _add_chiseled_basalt_rock(
        bm,
        frame,
        u_center=0.34,
        v_center=-0.03,
        y_base=-0.028,
        height=0.582,
        ru=0.28,
        rv=0.33,
        levels=ledge_upper_levels,
        segments=6,
        yaw_local=math.radians(6.0),
        crest_tilt_uv=(-0.12, 0.03),
        front_cleave=0.22,
        seed=74.9,
        mat_idx=0,
        smooth=False,
    )

    # --- Tier 1: Mid Zig-Zag Cascade Drop Ledge (`Ochii-ishi`, Y = 0.29m) ---
    # Broad horizontal terrace slab stepped forward & slightly south (+v) for organic flow
    ledge_mid_levels = (
        (1.04, 1.06, 0.00, 0.000, 0.000, 0.00),
        (1.00, 1.02, 0.68, 0.020, 0.006, -0.05),
        (0.90, 0.90, 1.00, 0.030, 0.010, 0.04),
    )
    _add_chiseled_basalt_rock(
        bm,
        frame,
        u_center=0.76,
        v_center=0.06,
        y_base=-0.028,
        height=0.318,
        ru=0.28,
        rv=0.32,
        levels=ledge_mid_levels,
        segments=6,
        yaw_local=math.radians(-9.0),
        crest_tilt_uv=(-0.10, -0.04),
        front_cleave=0.18,
        seed=88.3,
        mat_idx=0,
        smooth=False,
    )

    # --- North Gorge Cheek Ledge Rock (broad shelf framing cascade chute at Y = 0.38m) ---
    cheek_n_levels = (
        (1.06, 1.04, 0.00, 0.000, 0.000, 0.00),
        (0.98, 0.96, 0.62, 0.010, 0.010, -0.04),
        (0.86, 0.84, 1.00, 0.014, 0.016, 0.06),
    )
    _add_chiseled_basalt_rock(
        bm,
        frame,
        u_center=0.60,
        v_center=-0.35,
        y_base=-0.028,
        height=0.408,
        ru=0.26,
        rv=0.21,
        levels=cheek_n_levels,
        segments=5,
        yaw_local=math.radians(12.0),
        crest_tilt_uv=(-0.09, -0.08),
        seed=95.7,
        mat_idx=0,
        smooth=False,
    )

    # --- Plunge-Basin Water-Breaker Boulder (`Mizu-ochi-ishi`, Y = 0.21m) ---
    # Angular basalt rock seated at the throat of the Shirakawa dry-stream fan
    breaker_levels = (
        (1.06, 1.06, 0.00, 0.000, 0.000, 0.00),
        (0.96, 0.94, 0.58, 0.014, -0.006, 0.08),
        (0.68, 0.64, 1.00, 0.020, -0.010, -0.06),
    )
    _add_chiseled_basalt_rock(
        bm,
        frame,
        u_center=1.16,
        v_center=-0.04,
        y_base=-0.026,
        height=0.236,
        ru=0.19,
        rv=0.16,
        levels=breaker_levels,
        segments=5,
        yaw_local=math.radians(18.0),
        crest_tilt_uv=(-0.12, 0.08),
        seed=109.4,
        mat_idx=0,
        smooth=False,
    )

    # --- 5 Snug-Seated Plush Kyoto Moss Pillows (`Koke-makura`) ---
    # Every shelf moss cushion is inset strictly inside its host basalt top surface (zero
    # overhang/floating shadow), and ground cushions embed solidly to Y = -0.024m.
    moss_specs = (
        # (u, v, y_base, ru, rv, height, yaw_deg, seed)
        # 1. Draped snugly atop upper Mizu-wake-ishi flat north-rear shelf (host top ~0.55m)
        (0.30, -0.13, 0.500, 0.165, 0.175, 0.135, 16.0, 201.0),
        # 2. Draped snugly atop North Gorge Cheek flat shelf (host top ~0.37m)
        (0.60, -0.34, 0.330, 0.180, 0.155, 0.125, 10.0, 217.0),
        # 3. Draped snugly atop mid Ochii-ishi cascade shelf corner (host top ~0.29m)
        (0.73, 0.14, 0.255, 0.155, 0.145, 0.100, -14.0, 225.0),
        # 4. Plush ground-anchored moss cushion hugging South cascade flank & Ochii-ishi skirt
        (0.68, 0.34, -0.024, 0.240, 0.185, 0.215, -18.0, 233.0),
        # 5. Lush ground-anchored moss bank hugging NW rear foot of Taki-ishi / Buttress
        (-0.36, 0.16, -0.024, 0.260, 0.235, 0.200, -14.0, 249.0),
    )
    for mu, mv, myb, mru, mrv, mh, myaw, mseed in moss_specs:
        _add_moss_pillow(
            bm,
            frame,
            u_center=mu,
            v_center=mv,
            y_base=myb,
            ru=mru,
            rv=mrv,
            height=mh,
            yaw_local=math.radians(myaw),
            segments=5,
            seed=mseed,
            mat_idx=1,
        )

    return _finalize_mesh_object(
        bm,
        "W2_15_Karetaki_Waterfall",
        mat_list,
        parent,
        sharp_angle_deg=48.0,
        smooth_mat_indices=frozenset({1}),
    )


# ---------------------------------------------------------------------------
# Sub-Builder 2: Dry-Stream Gravel Fan, Carved Ripple Ribs & Apron Stones
# ---------------------------------------------------------------------------


def _build_dry_stream_apron(
    frame: _KaretakiFrame,
    parent: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build `W2_15_Karetaki_Dry_Stream`: pale Shirakawa gravel fan, 4 ripple ribs & apron stones."""
    bm = bmesh.new()
    mat_list = [
        mats["Mat_JP_Granite_Stone"],  # 0: pale Shirakawa granite gravel apron, ripple ribs & bank stones
        mats["Mat_JP_Granite_Dark"],   # 1: contrasting dark volcanic basalt stream & bank accent stones
    ]

    # 1. Fan-Shaped Pale Shirakawa Granite Dry-Stream Gravel Apron (`u = +0.88 .. +2.68`)
    # Widens naturally from the basalt plunge mouth into the tranquil east corridor
    # (`y_top = 0.025m` sits cleanly above `Y = 0.002..0.009m` moss turf with zero Z-fighting!)
    fan_stations = (
        # (u, v_center, half_w_north, half_w_south)
        (0.88, 0.00, 0.30, 0.31),
        (1.24, 0.01, 0.37, 0.37),
        (1.66, 0.02, 0.44, 0.43),
        (2.10, 0.01, 0.47, 0.44),
        (2.46, 0.00, 0.40, 0.38),
        (2.68, -0.01, 0.24, 0.23),
    )
    _add_dry_stream_fan_bed(
        bm,
        frame,
        fan_stations,
        y_bot=-0.022,
        y_top=0.025,
        mat_idx=0,
    )

    # 2. Four Carved 3D Concentric Fanning Ripple Gravel Wave Ribs (`Samon` / 砂紋)
    # Swept pale Shirakawa granite wave crests radiating outward from `(u=0.98, v=-0.01)`
    # with bold crisp raked ridges (`y_crest = 0.068..0.060m`, `half_width = 0.068m`) that
    # catch directional light and cast natural trough shadows without artificial striping!
    ripple_specs = (
        # (radius, ang_start_deg, ang_end_deg, half_width, y_crest)
        (0.41, -46.0, 47.0, 0.066, 0.068),
        (0.76, -34.0, 35.0, 0.070, 0.066),
        (1.12, -25.0, 25.0, 0.070, 0.063),
        (1.46, -18.0, 18.0, 0.065, 0.059),
    )
    for rad, a0, a1, hw, yc in ripple_specs:
        _add_ripple_gravel_rib(
            bm,
            frame,
            arc_origin_uv=(0.98, -0.01),
            radius=rad,
            ang_start_deg=a0,
            ang_end_deg=a1,
            half_width=hw,
            y_base=0.018,
            y_crest=yc,
            stations=5,
            mat_idx=0,
        )

    # 3. Five Asymmetric Low Broad Pale-Granite Dry-Stream Apron Stones (`Gogan-ishi`)
    # Naturally staggered along North & South banks (low flat-topped river-worn profiles,
    # NOT uniform tall teeth!), framing the gravel fan softly into the surrounding moss.
    apron_stone_levels = (
        (1.06, 1.04, 0.00, 0.000, 0.000, 0.00),
        (0.80, 0.76, 1.00, 0.010, 0.000, 0.08),
    )
    pale_apron_specs = (
        # (u, v, ru, rv, height, yaw_deg, seed)
        # North bank (3 asymmetrically staggered low flat river stones)
        (1.26, -0.38, 0.210, 0.135, 0.145, 14.0, 301.0),
        (1.86, -0.45, 0.235, 0.145, 0.115, -8.0, 313.0),
        (2.38, -0.39, 0.185, 0.125, 0.095, 24.0, 329.0),
        # South bank (2 broader low pale apron stones staggered against North bank)
        (1.60, 0.42, 0.230, 0.140, 0.120, 12.0, 361.0),
        (2.26, 0.39, 0.195, 0.128, 0.092, -20.0, 379.0),
    )
    for su, sv, sru, srv, sh, syaw, sseed in pale_apron_specs:
        _add_chiseled_basalt_rock(
            bm,
            frame,
            u_center=su,
            v_center=sv,
            y_base=-0.022,
            height=sh + 0.022,
            ru=sru,
            rv=srv,
            levels=apron_stone_levels,
            segments=5,
            yaw_local=math.radians(syaw),
            crest_tilt_uv=(-0.06, 0.05 if sv > 0 else -0.05),
            seed=sseed,
            mat_idx=0,
            smooth=False,
        )

    # 4. Two Contrasting Dark-Basalt Accent Stream Stones (`Mat_JP_Granite_Dark`)
    # (a) South throat anchor stone bridging dark waterfall cascade onto pale dry-stream bank
    # (b) Asymmetric low river-worn divider cobble peeking out of the outer ripple waves
    dark_accent_specs = (
        (1.14, 0.37, 0.195, 0.135, 0.155, -16.0, 347.0),
        (2.06, 0.13, 0.135, 0.105, 0.102, -32.0, 405.0),
    )
    for su, sv, sru, srv, sh, syaw, sseed in dark_accent_specs:
        _add_chiseled_basalt_rock(
            bm,
            frame,
            u_center=su,
            v_center=sv,
            y_base=-0.020,
            height=sh + 0.020,
            ru=sru,
            rv=srv,
            levels=apron_stone_levels,
            segments=5,
            yaw_local=math.radians(syaw),
            crest_tilt_uv=(-0.06, 0.06),
            seed=sseed,
            mat_idx=1,
            smooth=False,
        )

    return _finalize_mesh_object(
        bm,
        "W2_15_Karetaki_Dry_Stream",
        mat_list,
        parent,
        sharp_angle_deg=34.0,
    )


# ---------------------------------------------------------------------------
# Public Wave 2 Contract Entrypoint
# ---------------------------------------------------------------------------


def _count_tris(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> dict[str, Any]:
    """Build Wave 2 Detail 15: Kare-taki Volcanic Dry Waterfall north of Yuzu Onsen.

    Parents all `W2_15_*` meshes under `groups["Japan_Static"]` and returns:
        {
            "module": "w2_15_dry_waterfall",
            "objects": [...],
            "triangles": total_tris,
            "materials": [...],
        }
    """
    if not isinstance(groups, dict):
        raise TypeError("groups must be a dict containing 'Japan_Static'.")

    parent = groups.get("Japan_Static")
    if parent is None:
        parent = bpy.data.objects.new("Japan_Static", None)
        parent.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(parent)
        groups["Japan_Static"] = parent

    dx_onsen, dz_onsen = _resolve_onsen_offset_three_xz(layout)
    frame = _KaretakiFrame(
        KARETAKI_ORIGIN_THREE_XZ[0] + dx_onsen,
        KARETAKI_ORIGIN_THREE_XZ[1] + dz_onsen,
        KARETAKI_FLOW_YAW_RAD,
    )

    resolved_mats = {
        name: _get_or_create_material(name, mats)
        for name in (
            "Mat_JP_Granite_Dark",
            "Mat_JP_Granite_Stone",
            "Mat_JP_Moss_Ground",
        )
    }

    waterfall_obj = _build_waterfall_rock_ensemble(frame, parent, resolved_mats)
    dry_stream_obj = _build_dry_stream_apron(frame, parent, resolved_mats)

    created = [waterfall_obj, dry_stream_obj]
    total_tris = sum(_count_tris(o) for o in created)
    used_materials = sorted(
        {m.name for o in created if o.data is not None for m in o.data.materials if m is not None}
    )

    return {
        "module": MODULE_ID,
        "objects": created,
        "triangles": total_tris,
        "materials": used_materials,
    }


# ---------------------------------------------------------------------------
# Standalone Verification Entrypoint
# ---------------------------------------------------------------------------


def _verify_closed_outward_manifolds(obj: bpy.types.Object) -> tuple[int, int]:
    """Verify every connected shell is closed manifold with positive signed volume.

    Note: `split_edges` duplicates vertices along sharp edges for crisp normals, so we
    weld coincident vertices within `1e-5m` on a temporary verification copy before
    checking manifold edges and signed volume.
    """
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=1e-5)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    non_manifold = sum(1 for e in bm.edges if len(e.link_faces) != 2)
    visited: set[int] = set()
    shell_count = 0
    mw = obj.matrix_world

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
        shell_count += 1
        vol6 = 0.0
        for cf in comp:
            wverts = [mw @ v.co for v in cf.verts]
            v0 = wverts[0]
            for k in range(1, len(wverts) - 1):
                vol6 += v0.dot(wverts[k].cross(wverts[k + 1]))
        assert vol6 > 0.0, f"{obj.name} shell #{shell_count} has inverted normals (vol6={vol6:.6f})"

    bm.free()
    return shell_count, non_manifold


def _run_standalone_verification() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)

    layout_path = Path(__file__).resolve().parent.parent / "japan_layout.json"
    layout: dict[str, Any] = {}
    if layout_path.is_file():
        layout = json.loads(layout_path.read_text(encoding="utf-8"))

    japan_static = bpy.data.objects.new("Japan_Static", None)
    japan_static.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(japan_static)
    groups = {"Japan_Static": japan_static}

    result = build_detail(layout, groups, mats=None)
    bpy.context.view_layer.update()

    # 1. Contract schema assertions
    assert isinstance(result, dict), "build_detail must return a dict"
    assert result["module"] == MODULE_ID, f"Unexpected module id: {result['module']}"
    objs: list[bpy.types.Object] = result["objects"]
    total_tris: int = result["triangles"]
    mat_names: list[str] = result["materials"]

    assert 1 <= len(objs) <= 2, f"Expected 1-2 merged meshes, got {len(objs)}"
    assert MIN_TRIS <= total_tris <= MAX_TRIS, (
        f"Triangle count {total_tris} outside hard budget [{MIN_TRIS}, {MAX_TRIS}]"
    )
    assert set(mat_names).issubset(ALLOWED_MATERIALS), f"Disallowed materials: {mat_names}"

    # 2. Per-mesh geometry, material, UV, COLOR_0, normal & spatial clearance assertions
    b_min = [1e9, 1e9, 1e9]
    b_max = [-1e9, -1e9, -1e9]
    total_shells = 0

    for obj in objs:
        assert obj.name.startswith("W2_15_"), f"Object must be named W2_15_*, got {obj.name}"
        assert obj.parent == japan_static, f"{obj.name} must be parented to Japan_Static"
        mesh = obj.data
        assert mesh is not None and len(mesh.polygons) > 0, f"{obj.name} mesh is empty"
        assert len(mesh.color_attributes) == 0, f"{obj.name} must have ZERO COLOR_0 attributes"

        uv_layer = mesh.uv_layers.get("UVMap")
        assert uv_layer is not None, f"{obj.name} missing 'UVMap'"
        for uv_item in uv_layer.data:
            u_val, v_val = uv_item.uv
            assert math.isfinite(u_val) and math.isfinite(v_val), f"{obj.name} has non-finite UV"

        # Check standalone Principled BSDF hygiene
        for mat in mesh.materials:
            assert mat is not None and mat.name in ALLOWED_MATERIALS
            bsdf = mat.node_tree.nodes.get("Principled BSDF") if mat.node_tree else None
            assert bsdf is not None, f"{mat.name} missing Principled BSDF"
            for sock_name, expected in (
                ("Coat Weight", 0.0),
                ("Sheen Weight", 0.0),
                ("Specular IOR Level", 0.5),
            ):
                sock = bsdf.inputs.get(sock_name)
                if sock is not None:
                    assert abs(float(sock.default_value) - expected) < 1e-5, (
                        f"{mat.name}.{sock_name}={sock.default_value} != {expected}"
                    )

        shells, non_manifold = _verify_closed_outward_manifolds(obj)
        assert non_manifold == 0, f"{obj.name} has {non_manifold} non-manifold edges"
        total_shells += shells

        mw = obj.matrix_world
        for v in mesh.vertices:
            tx, ty, tz = _b2t(mw @ v.co)
            b_min[0] = min(b_min[0], tx)
            b_min[1] = min(b_min[1], ty)
            b_min[2] = min(b_min[2], tz)
            b_max[0] = max(b_max[0], tx)
            b_max[1] = max(b_max[1], ty)
            b_max[2] = max(b_max[2], tz)

            # Hard estate bounds
            assert ESTATE_MIN_X <= tx <= ESTATE_MAX_X, f"{obj.name} X={tx:.3f} outside estate bounds"
            assert ESTATE_MIN_Z <= tz <= ESTATE_MAX_Z, f"{obj.name} Z={tz:.3f} outside estate bounds"
            # Hard cabin cutout guard
            assert not (
                CABIN_CUTOUT_MIN_X <= tx <= CABIN_CUTOUT_MAX_X
                and CABIN_CUTOUT_MIN_Z <= tz <= CABIN_CUTOUT_MAX_Z
            ), f"{obj.name} intrudes central cabin cutout at ({tx:.3f}, {tz:.3f})"
            # Strict clearance from Detail_06_Kenninji_Fence (Z <= -16.28)
            assert tz >= -16.12, f"{obj.name} too close to Detail_06_Kenninji_Fence: Z={tz:.3f}"
            # Strict clearance from BlackPine_NW (-16.2, -14.8) & root beds
            assert math.hypot(tx - (-16.2), tz - (-14.8)) >= 1.75, (
                f"{obj.name} too close to Tree_JP_BlackPine_NW at ({tx:.3f}, {tz:.3f})"
            )
            # Strict clearance from NE perimeter boulder (-9.6, -15.6)
            assert math.hypot(tx - (-9.6), tz - (-15.6)) >= 1.05, (
                f"{obj.name} too close to NE perimeter boulder at ({tx:.3f}, {tz:.3f})"
            )
            # Strict clearance from Detail_18_Onsen_Screens center (Z=-14.52) & NE wing
            if tx <= -12.12:
                assert tz <= -14.70, f"{obj.name} too close to Detail_18 center screen at ({tx:.3f}, {tz:.3f})"
            else:
                z_wing = -14.52 + (tx + 12.12) * (0.36 / 1.37)
                assert tz <= z_wing - 0.16, (
                    f"{obj.name} too close to Detail_18 NE wing ({z_wing:.3f}) at ({tx:.3f}, {tz:.3f})"
                )
            # Strict clearance from Collectible_Crane_7 (-14.2, 1.35, -12.6)
            assert math.hypot(tx - (-14.2), tz - (-12.6)) >= 1.80, (
                f"{obj.name} too close to Collectible_Crane_7 at ({tx:.3f}, {tz:.3f})"
            )

    assert 1.25 <= b_max[1] <= 1.45, f"Peak waterfall height Y={b_max[1]:.3f}m expected ~1.35m"
    assert b_min[1] <= 0.0, f"Base must ground cleanly at/below Y=0.0, got {b_min[1]:.4f}m"

    print(f"[PASS] {MODULE_ID} standalone verification OK")
    print(f"  objects   : {[f'{o.name} ({_count_tris(o)} tris)' for o in objs]}")
    print(f"  total_tris: {total_tris} (budget {MIN_TRIS}..{MAX_TRIS}), closed_shells={total_shells}")
    print(f"  materials : {mat_names}")
    print(
        f"  bbox_three: X[{b_min[0]:.3f}..{b_max[0]:.3f}] "
        f"Y[{b_min[1]:.3f}..{b_max[1]:.3f}] Z[{b_min[2]:.3f}..{b_max[2]:.3f}]"
    )


if __name__ == "__main__":
    _run_standalone_verification()
