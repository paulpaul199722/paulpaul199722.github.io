#!/usr/bin/env python3
"""Blender 5.3 Wave 2 Craft Detail 17: South Koi Pond Yatsuhashi Koi-Viewing Pier.

Sculpts a traditional Kyoto *yatsuhashi* (八橋) two-segment staggered zigzag cedar
koi-viewing pier extending from the mossy south Koi Pond bank over open deep pond
water (`X ≈ 11.0..12.3, Z ≈ 7.0..8.9` Three.js, `waterY = -0.16m`, `basinFloorY = -0.55m`),
precision-aligned to avoid every neighboring landmark, boulder peak, lotus blossom,
lily pad, Tea Pavilion corner, Taiko-bashi Bridge, Koi swim orbit, and Wave 2 shore stone:

1. `W2_17_Yatsuhashi_Pier` (`Mat_JP_Cedar_Dark_Tex`, `Mat_JP_Cedar_Timber`,
   `Mat_JP_Gold_Brass`, `Mat_JP_Vermilion_Lacquer`):
   - 6 gently battered octagonal dark-cedar pilings driven cleanly down to `Y = -0.55m`
     pond floor, paired under 3 transverse horizontal cross-bearers (*keta*), plus a
     granite-seated shore sill sleeper (*dodai*) and 2 longitudinal tie-stringers (*nuki*).
   - 2 staggered zigzag thick cedar plank decks (`Y = +0.08..+0.12m`, each composed of
     twin thick planks with an 8mm drainage shadow seam) cantilevered cleanly above
     `waterY = -0.16m`, framed by beveled dark-cedar curb rails (trimmed cleanly at the
     stepped walkway transition) and 8 faceted brushed-brass bolt-head bosses.
   - 2 low corner mooring bollards crowned with brushed-brass collars and sculpted
     vermilion-lacquered *kashira* pyramidal post caps (at the shore entry and zigzag elbow),
     plus a compact mortised Kyoto cedar koi-viewing stool (*koshi-kake*) perched at the
     far waterward lookout tip facing the swimming Koi and Taiko-bashi Bridge.
2. `W2_17_Pier_Granite_Steps` (`Mat_JP_Granite_Stone`, `Mat_JP_Granite_Dark`,
   `Mat_JP_Moss_Ground`):
   - Carved shore-end granite *kutsunugi-ishi* threshold stone on a battered dark-granite
     masonry footing bridging smoothly from the mossy south lawn (`Y = 0.00m`) up to the
     shore sill beam, paired with a companion garden approach *tobi-ishi* stepping stone
     and a tucked emerald moss toe cushion.

Coordinate contract:
  Canonical Three.js (+X right, +Y up, +Z front) -> Blender (+X right, -Z -> +Y, +Y -> +Z):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict
"""

from __future__ import annotations

import math
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Matrix, Vector


# ---------------------------------------------------------------------------
# Canonical Sanctuary Constants & Material Specs
# ---------------------------------------------------------------------------

DEFAULT_WATER_Y = -0.16
DEFAULT_FLOOR_Y = -0.55

# Fallback lean Principled BSDF specs (Coat=0, Sheen=0, Specular IOR Level=0.5)
MATERIAL_FALLBACK_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Cedar_Timber": ("#8c5e3c", 0.66, 0.0),
    "Mat_JP_Cedar_Dark_Tex": ("#3a2d24", 0.66, 0.0),
    "Mat_JP_Granite_Stone": ("#747874", 0.78, 0.02),
    "Mat_JP_Granite_Dark": ("#3c4146", 0.78, 0.02),
    "Mat_JP_Vermilion_Lacquer": ("#b82e1f", 0.40, 0.04),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
    "Mat_JP_Moss_Ground": ("#3e6b36", 0.90, 0.0),
}

MATERIAL_ALIASES: dict[str, tuple[str, ...]] = {
    "Mat_JP_Cedar_Timber": ("cedar_timber", "hinoki_warm", "cedar"),
    "Mat_JP_Cedar_Dark_Tex": ("cedar_dark_tex", "cedar_dark"),
    "Mat_JP_Granite_Stone": ("granite_stone", "stone_mossy"),
    "Mat_JP_Granite_Dark": ("granite_dark", "basalt_dark"),
    "Mat_JP_Vermilion_Lacquer": ("vermilion_lacquer", "vermilion"),
    "Mat_JP_Gold_Brass": ("gold_brass", "brass"),
    "Mat_JP_Moss_Ground": ("moss_ground", "moss"),
}

# Metric UV0 tile rates (repeats per meter) synced with sanctuary PBR materials
PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Gold_Brass": 1.00,
    "Mat_JP_Moss_Ground": 0.28,
}

# Verified Three.js XZ plan geometry for the two staggered Yatsuhashi legs
# Leg 1 threads cleanly across the low West shore saddle (X≈11.55..11.88) into pond water;
# Leg 2 staggers laterally west and bends NW over 100% open deep water clear of Tea Pavilion & Koi.
LEG1_P0 = (11.70, 8.48)
LEG1_P1 = (11.56, 7.56)
LEG1_DECK_BOT_Y = 0.082
LEG1_DECK_TOP_Y = 0.122

LEG2_P0 = (11.44, 7.61)
LEG2_P1 = (11.12, 7.05)
LEG2_DECK_BOT_Y = 0.078
LEG2_DECK_TOP_Y = 0.118


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Helpers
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


def _resolve_pond_heights(layout: dict | None) -> tuple[float, float]:
    """Read Koi pond `waterY` and `basinFloorY` from layout dict with canonical defaults."""
    water_y = DEFAULT_WATER_Y
    floor_y = DEFAULT_FLOOR_Y
    if isinstance(layout, dict):
        wf = layout.get("waterFeatures")
        if isinstance(wf, dict):
            kp = wf.get("koiPond")
            if isinstance(kp, dict):
                if kp.get("waterY") is not None:
                    water_y = float(kp["waterY"])
                if kp.get("basinFloorY") is not None:
                    floor_y = float(kp["basinFloorY"])
    return water_y, floor_y


def _get_or_create_material(
    name: str,
    mats: dict[str, Any] | None = None,
) -> bpy.types.Material:
    """Reuse existing canonical `Mat_JP_*` material or build a lean Principled BSDF fallback."""
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    if isinstance(mats, dict):
        for key in (name, *MATERIAL_ALIASES.get(name, ())):
            cand = mats.get(key)
            if isinstance(cand, bpy.types.Material):
                return cand

    hex_col, roughness, metallic = MATERIAL_FALLBACK_SPECS[name]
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
# Local 2D Frame & Watertight BMesh Primitives (Three.js XZ + Y-up)
# ---------------------------------------------------------------------------


class _PlanFrame:
    """Orthonormal 2D horizontal frame along a Three.js XZ segment `(p0 -> p1)`."""

    def __init__(self, p0: tuple[float, float], p1: tuple[float, float]) -> None:
        self.x0, self.z0 = float(p0[0]), float(p0[1])
        self.x1, self.z1 = float(p1[0]), float(p1[1])
        dx = self.x1 - self.x0
        dz = self.z1 - self.z0
        self.length = math.hypot(dx, dz)
        self.ux = dx / self.length
        self.uz = dz / self.length
        # Right-hand perpendicular (+v points East/Right when walking p0 -> p1 Northward)
        # Note: walking North means uz < 0, so (-uz, ux) has positive X (+East)!
        self.vx = -self.uz
        self.vz = self.ux

    def pt_xz(self, s: float, v: float) -> tuple[float, float]:
        """Evaluate Three.js (x, z) at longitudinal distance `s` (meters) and lateral offset `v`."""
        return (self.x0 + self.ux * s + self.vx * v, self.z0 + self.uz * s + self.vz * v)

    def pt(self, s: float, y: float, v: float) -> Vector:
        """Evaluate Blender Vector at local `(s, y_three, v)`."""
        x, z = self.pt_xz(s, v)
        return t2b(x, y, z)


def _add_oriented_face(
    bm: bmesh.types.BMesh,
    verts: Sequence[bmesh.types.BMVert],
    outward_hint: Vector,
    mat_idx: int,
) -> bmesh.types.BMFace:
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
    """Append a watertight 6-quad prism connecting two 4-vertex rings (12 tris)."""
    r0 = [bm.verts.new(p) for p in ring0_pts]
    r1 = [bm.verts.new(p) for p in ring1_pts]
    ctr = sum((v.co for v in (*r0, *r1)), Vector((0.0, 0.0, 0.0))) / 8.0

    for i in range(4):
        inext = (i + 1) % 4
        quad = (r0[i], r0[inext], r1[inext], r1[i])
        mid = sum((v.co for v in quad), Vector((0.0, 0.0, 0.0))) / 4.0
        _add_oriented_face(bm, quad, mid - ctr, mat_idx)

    mid0 = sum((v.co for v in r0), Vector((0.0, 0.0, 0.0))) / 4.0
    mid1 = sum((v.co for v in r1), Vector((0.0, 0.0, 0.0))) / 4.0
    _add_oriented_face(bm, r0, mid0 - ctr, mat_idx)
    _add_oriented_face(bm, r1, mid1 - ctr, mat_idx)


def _add_frame_box(
    bm: bmesh.types.BMesh,
    frame: _PlanFrame,
    s0: float,
    s1: float,
    v0: float,
    v1: float,
    y0: float,
    y1: float,
    mat_idx: int,
    *,
    top_inset_s: float = 0.0,
    top_inset_v: float = 0.0,
) -> None:
    """Append a watertight rectangular or top-beveled timber/stone prism in `frame` space (12 tris)."""
    r_bot = [
        frame.pt(s0, y0, v0),
        frame.pt(s1, y0, v0),
        frame.pt(s1, y0, v1),
        frame.pt(s0, y0, v1),
    ]
    r_top = [
        frame.pt(s0 + top_inset_s, y1, v0 + top_inset_v),
        frame.pt(s1 - top_inset_s, y1, v0 + top_inset_v),
        frame.pt(s1 - top_inset_s, y1, v1 - top_inset_v),
        frame.pt(s0 + top_inset_s, y1, v1 - top_inset_v),
    ]
    _add_hex_prism(bm, r_bot, r_top, mat_idx)


def _add_frame_pyramid(
    bm: bmesh.types.BMesh,
    frame: _PlanFrame,
    sc: float,
    vc: float,
    hs: float,
    hv: float,
    y_base: float,
    y_apex: float,
    mat_idx: int,
) -> None:
    """Append a watertight 4-sided pyramid cap/boss in `frame` space (6 tris)."""
    r_base = [
        bm.verts.new(frame.pt(sc - hs, y_base, vc - hv)),
        bm.verts.new(frame.pt(sc + hs, y_base, vc - hv)),
        bm.verts.new(frame.pt(sc + hs, y_base, vc + hv)),
        bm.verts.new(frame.pt(sc - hs, y_base, vc + hv)),
    ]
    v_apex = bm.verts.new(frame.pt(sc, y_apex, vc))
    ctr = frame.pt(sc, y_base + 0.30 * (y_apex - y_base), vc)

    for i in range(4):
        inext = (i + 1) % 4
        tri = (r_base[i], r_base[inext], v_apex)
        mid = (tri[0].co + tri[1].co + tri[2].co) / 3.0
        _add_oriented_face(bm, tri, mid - ctr, mat_idx)

    _add_oriented_face(bm, r_base, Vector((0.0, 0.0, -1.0)), mat_idx)


def _add_ngon_frustum_t(
    bm: bmesh.types.BMesh,
    cx: float,
    cz: float,
    y_bot: float,
    y_top: float,
    rx_bot: float,
    rz_bot: float,
    rx_top: float,
    rz_top: float,
    sides: int,
    yaw_rad: float,
    mat_idx: int,
    *,
    wobble_seed: float | None = None,
    wobble_amp: float = 0.0,
) -> None:
    """Append a watertight N-sided vertical frustum in Three.js space (`2*sides + 2*(sides-2)` tris)."""
    cos_y = math.cos(yaw_rad)
    sin_y = math.sin(yaw_rad)

    def _ring(y_val: float, rx: float, rz: float) -> list[bmesh.types.BMVert]:
        ring: list[bmesh.types.BMVert] = []
        for k in range(sides):
            ang = math.tau * k / float(sides) + (math.pi / float(sides))
            mod = 1.0
            if wobble_seed is not None and wobble_amp > 0.0:
                mod += wobble_amp * (
                    0.65 * math.sin(ang * 2.0 + wobble_seed)
                    + 0.35 * math.cos(ang * 3.0 - wobble_seed * 0.7)
                )
            lx = math.cos(ang) * rx * mod
            lz = math.sin(ang) * rz * mod
            wx = cx + lx * cos_y - lz * sin_y
            wz = cz + lx * sin_y + lz * cos_y
            ring.append(bm.verts.new(t2b(wx, y_val, wz)))
        return ring

    r_bot = _ring(y_bot, rx_bot, rz_bot)
    r_top = _ring(y_top, rx_top, rz_top)
    ctr = t2b(cx, 0.5 * (y_bot + y_top), cz)

    for k in range(sides):
        kn = (k + 1) % sides
        quad = (r_bot[k], r_bot[kn], r_top[kn], r_top[k])
        mid = sum((v.co for v in quad), Vector((0.0, 0.0, 0.0))) / 4.0
        _add_oriented_face(bm, quad, mid - ctr, mat_idx)

    _add_oriented_face(bm, r_bot, Vector((0.0, 0.0, -1.0)), mat_idx)
    _add_oriented_face(bm, r_top, Vector((0.0, 0.0, 1.0)), mat_idx)


def _add_corner_post(
    bm: bmesh.types.BMesh,
    frame: _PlanFrame,
    sc: float,
    vc: float,
    y_bot: float,
    y_top_shaft: float,
    mat_dark: int,
    mat_brass: int,
    mat_vermilion: int,
) -> None:
    """Append a low dark-cedar mooring post with brushed-brass collar & vermilion kashira cap (42 tris)."""
    # 1. Square dark-cedar post shaft (12 tris)
    hw = 0.032
    _add_frame_box(
        bm,
        frame,
        sc - hw,
        sc + hw,
        vc - hw,
        vc + hw,
        y_bot,
        y_top_shaft,
        mat_dark,
        top_inset_s=0.002,
        top_inset_v=0.002,
    )
    # 2. Brushed-brass decorative ferrule collar (12 tris)
    chw = 0.036
    y_col_bot = y_top_shaft - 0.002
    y_col_top = y_top_shaft + 0.028
    _add_frame_box(
        bm,
        frame,
        sc - chw,
        sc + chw,
        vc - chw,
        vc + chw,
        y_col_bot,
        y_col_top,
        mat_brass,
        top_inset_s=0.002,
        top_inset_v=0.002,
    )
    # 3. Overhanging sculpted vermilion-lacquer kashira post cap (12 + 6 = 18 tris)
    cap_hw = 0.044
    y_cap_mid = y_col_top + 0.030
    _add_frame_box(
        bm,
        frame,
        sc - cap_hw,
        sc + cap_hw,
        vc - cap_hw,
        vc + cap_hw,
        y_col_top - 0.001,
        y_cap_mid,
        mat_vermilion,
        top_inset_s=0.006,
        top_inset_v=0.006,
    )
    _add_frame_pyramid(
        bm,
        frame,
        sc,
        vc,
        cap_hw - 0.006,
        cap_hw - 0.006,
        y_cap_mid - 0.001,
        y_cap_mid + 0.044,
        mat_vermilion,
    )


def _add_koi_viewing_stool(
    bm: bmesh.types.BMesh,
    frame: _PlanFrame,
    sc: float,
    vc: float,
    deck_top_y: float,
    mat_cedar: int,
    mat_dark: int,
) -> None:
    """Append a compact mortised Kyoto cedar koi-viewing stool (*koshi-kake*) on the pier tip (48 tris)."""
    seat_half_v = 0.145  # 0.29m wide seat spanning cleanly across the viewing deck
    seat_half_s = 0.088  # 0.176m deep seat
    seat_y0 = deck_top_y + 0.185
    seat_y1 = deck_top_y + 0.224

    # 1. Chamfered thick warm-cedar seat plank (12 tris)
    _add_frame_box(
        bm,
        frame,
        sc - seat_half_s,
        sc + seat_half_s,
        vc - seat_half_v,
        vc + seat_half_v,
        seat_y0,
        seat_y1,
        mat_cedar,
        top_inset_s=0.006,
        top_inset_v=0.006,
    )

    # 2. Twin gently splayed dark-cedar A-frame trestle leg panels (2 x 12 = 24 tris)
    leg_half_s = 0.062
    leg_thick = 0.026
    for side in (-1.0, 1.0):
        v_bot_c = vc + side * (seat_half_v - 0.032)
        v_top_c = vc + side * (seat_half_v - 0.048)
        r_bot = [
            frame.pt(sc - leg_half_s, deck_top_y - 0.002, v_bot_c - 0.5 * leg_thick),
            frame.pt(sc + leg_half_s, deck_top_y - 0.002, v_bot_c - 0.5 * leg_thick),
            frame.pt(sc + leg_half_s, deck_top_y - 0.002, v_bot_c + 0.5 * leg_thick),
            frame.pt(sc - leg_half_s, deck_top_y - 0.002, v_bot_c + 0.5 * leg_thick),
        ]
        r_top = [
            frame.pt(sc - leg_half_s + 0.006, seat_y0 + 0.004, v_top_c - 0.5 * leg_thick),
            frame.pt(sc + leg_half_s - 0.006, seat_y0 + 0.004, v_top_c - 0.5 * leg_thick),
            frame.pt(sc + leg_half_s - 0.006, seat_y0 + 0.004, v_top_c + 0.5 * leg_thick),
            frame.pt(sc - leg_half_s + 0.006, seat_y0 + 0.004, v_top_c + 0.5 * leg_thick),
        ]
        _add_hex_prism(bm, r_bot, r_top, mat_dark)

    # 3. Horizontal mortised dark-cedar stretcher tie-bar (`nuki`) locking both legs (12 tris)
    _add_frame_box(
        bm,
        frame,
        sc - 0.018,
        sc + 0.018,
        vc - (seat_half_v - 0.036),
        vc + (seat_half_v - 0.036),
        deck_top_y + 0.072,
        deck_top_y + 0.100,
        mat_dark,
    )


def _apply_metric_box_uv(mesh: bpy.types.Mesh, default_scale: float = 0.75) -> None:
    """Assign world-scale metric box UVs on `UVMap` synced to sanctuary PBR texel rates."""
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
        sc = (
            mat_scales[poly.material_index]
            if (0 <= poly.material_index < len(mat_scales))
            else default_scale
        )
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for li in poly.loop_indices:
            co = verts[mesh.loops[li].vertex_index].co
            if nz >= nx and nz >= ny:
                uv_data[li].uv = (co.x * sc, co.y * sc)
            elif nx >= ny:
                uv_data[li].uv = (co.y * sc, co.z * sc)
            else:
                uv_data[li].uv = (co.x * sc, co.z * sc)


def _finalize_mesh_object(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    smooth: bool = False,
) -> bpy.types.Object:
    """Finalize BMesh into a clean Blender Mesh Object with outward normals, metric UVMap, zero COLOR_0."""
    if len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))

    existing_obj = bpy.data.objects.get(name)
    if existing_obj is not None:
        bpy.data.objects.remove(existing_obj, do_unlink=True)
    existing_mesh = bpy.data.meshes.get(name)
    if existing_mesh is not None and existing_mesh.users == 0:
        bpy.data.meshes.remove(existing_mesh)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)

    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [bool(smooth)] * len(mesh.polygons))
    _apply_metric_box_uv(mesh, default_scale=0.75)

    # Guarantee strictly zero COLOR_0 vertex color attributes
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
# 1. Yatsuhashi Timber Superstructure (`W2_17_Yatsuhashi_Pier`)
# ---------------------------------------------------------------------------


def _build_yatsuhashi_pier(
    parent: bpy.types.Object,
    mats_resolved: dict[str, bpy.types.Material],
    floor_y: float,
) -> bpy.types.Object:
    """Build the two-segment staggered Yatsuhashi timber pier, 6 pilings, stool & vermilion posts."""
    bm = bmesh.new()
    # Material slots:
    # 0 = Mat_JP_Cedar_Dark_Tex, 1 = Mat_JP_Cedar_Timber,
    # 2 = Mat_JP_Gold_Brass, 3 = Mat_JP_Vermilion_Lacquer
    mat_list = [
        mats_resolved["Mat_JP_Cedar_Dark_Tex"],
        mats_resolved["Mat_JP_Cedar_Timber"],
        mats_resolved["Mat_JP_Gold_Brass"],
        mats_resolved["Mat_JP_Vermilion_Lacquer"],
    ]
    m_dark, m_cedar, m_brass, m_verm = 0, 1, 2, 3

    f1 = _PlanFrame(LEG1_P0, LEG1_P1)
    f2 = _PlanFrame(LEG2_P0, LEG2_P1)
    piling_bot_y = min(floor_y, DEFAULT_FLOOR_Y) - 0.01  # -0.56m solid anchor into -0.55m pond floor

    # --- 1A. 6 Octagonal Dark-Cedar Pilings driven down to pond floor (6 x 28 = 168 tris) ---
    # Pair 1: Leg 1 waterline cross-bearer (s1 = 0.78m -> Z ≈ 7.71m, cleanly inside pond basin)
    # Pair 2: Zigzag mortise junction cross-bearer (supporting both Leg 1 tip & Leg 2 base)
    # Pair 3: Leg 2 waterward viewing tip cross-bearer (s2 = 0.51m -> Z ≈ 7.17m, deep open water)
    piling_specs: tuple[tuple[float, float, float], ...] = (
        (*f1.pt_xz(0.78, -0.140), LEG1_DECK_BOT_Y - 0.008),
        (*f1.pt_xz(0.78, +0.140), LEG1_DECK_BOT_Y - 0.008),
        (*f2.pt_xz(0.11, -0.155), LEG2_DECK_BOT_Y - 0.008),
        (*f1.pt_xz(0.89, +0.150), LEG1_DECK_BOT_Y - 0.008),
        (*f2.pt_xz(0.545, -0.142), LEG2_DECK_BOT_Y - 0.008),
        (*f2.pt_xz(0.545, +0.142), LEG2_DECK_BOT_Y - 0.008),
    )
    for px, pz, py_top in piling_specs:
        _add_ngon_frustum_t(
            bm,
            cx=px,
            cz=pz,
            y_bot=piling_bot_y,
            y_top=py_top,
            rx_bot=0.043,
            rz_bot=0.043,
            rx_top=0.036,
            rz_top=0.036,
            sides=8,
            yaw_rad=0.0,
            mat_idx=m_dark,
        )

    # --- 1B. Horizontal Cross-Bearers (`keta`), Shore Sill (`dodai`) & Tie-Stringers (72 tris) ---
    # Shore sill sleeper beam seated cleanly atop the granite kutsunugi-ishi threshold slab
    _add_frame_box(
        bm,
        f1,
        0.010,
        0.085,
        -0.195,
        +0.195,
        0.056,
        LEG1_DECK_BOT_Y + 0.002,
        m_dark,
    )
    # Cross-bearer 1 under Leg 1 waterline pilings (Pair 1)
    _add_frame_box(
        bm,
        f1,
        0.742,
        0.818,
        -0.218,
        +0.218,
        0.026,
        LEG1_DECK_BOT_Y + 0.002,
        m_dark,
    )
    # Cross-bearer 2 (wide staggered junction bearer bridging Pilings 3 & 4 under BOTH decks!)
    p3_xz = f2.pt_xz(0.11, -0.155)
    p4_xz = f1.pt_xz(0.89, +0.150)
    f_junc = _PlanFrame(p3_xz, p4_xz)
    _add_frame_box(
        bm,
        f_junc,
        -0.072,
        f_junc.length + 0.072,
        -0.042,
        +0.042,
        0.022,
        LEG2_DECK_BOT_Y + 0.003,
        m_dark,
    )
    # Cross-bearer 3 under Leg 2 far waterward pilings (Pair 3)
    _add_frame_box(
        bm,
        f2,
        0.507,
        0.583,
        -0.232,
        +0.232,
        0.022,
        LEG2_DECK_BOT_Y + 0.002,
        m_dark,
    )
    # 2 central longitudinal mortise tie-stringers (`nuki`) tucked cleanly under both decks
    _add_frame_box(
        bm,
        f1,
        0.06,
        f1.length - 0.04,
        -0.036,
        +0.036,
        0.046,
        LEG1_DECK_BOT_Y + 0.001,
        m_dark,
    )
    _add_frame_box(
        bm,
        f2,
        0.05,
        f2.length - 0.04,
        -0.036,
        +0.036,
        0.042,
        LEG2_DECK_BOT_Y + 0.001,
        m_dark,
    )

    # --- 1C. 2 Staggered Zigzag Thick Cedar Plank Decks (4 twin planks = 48 tris) ---
    # Each leg features twin wide adzed cedar planks with an 8mm central drainage shadow seam
    # Leg 1: Y = +0.082..+0.122m (walking span v ∈ [-0.156, +0.156], strictly clear of bank boulders)
    seam_half = 0.004
    leg1_pw = 0.156
    for v_a, v_b in ((-leg1_pw, -seam_half), (+seam_half, +leg1_pw)):
        _add_frame_box(
            bm,
            f1,
            0.0,
            f1.length,
            v_a,
            v_b,
            LEG1_DECK_BOT_Y,
            LEG1_DECK_TOP_Y,
            m_cedar,
        )
    # Leg 2: Y = +0.078..+0.118m (4mm authentic lap step -> zero coplanar Z-fighting at overlap!)
    leg2_pw = 0.170
    for v_a, v_b in ((-leg2_pw, -seam_half), (+seam_half, +leg2_pw)):
        _add_frame_box(
            bm,
            f2,
            0.0,
            f2.length,
            v_a,
            v_b,
            LEG2_DECK_BOT_Y,
            LEG2_DECK_TOP_Y,
            m_cedar,
        )

    # --- 1D. 4 Beveled Dark-Cedar Curb Rails (4 x 12 = 48 tris) ---
    # Trimmed cleanly at the stepped Leg 1 -> Leg 2 transition so no curb blocks the walkway!
    rail_w = 0.038
    # Leg 1 West rail stops cleanly before the stepped entrance onto Leg 2
    _add_frame_box(
        bm,
        f1,
        0.010,
        0.770,
        -(leg1_pw + rail_w),
        -leg1_pw + 0.002,
        LEG1_DECK_TOP_Y - 0.004,
        LEG1_DECK_TOP_Y + 0.034,
        m_dark,
        top_inset_s=0.008,
        top_inset_v=0.006,
    )
    # Leg 1 East rail runs full outer edge between shore entry post and zigzag elbow post
    _add_frame_box(
        bm,
        f1,
        0.010,
        f1.length - 0.010,
        +leg1_pw - 0.002,
        +(leg1_pw + rail_w),
        LEG1_DECK_TOP_Y - 0.004,
        LEG1_DECK_TOP_Y + 0.034,
        m_dark,
        top_inset_s=0.008,
        top_inset_v=0.006,
    )
    # Leg 2 West outer rail runs full length along the sunlit SW pond edge
    _add_frame_box(
        bm,
        f2,
        0.010,
        f2.length - 0.010,
        -(leg2_pw + rail_w),
        -leg2_pw + 0.002,
        LEG2_DECK_TOP_Y - 0.004,
        LEG2_DECK_TOP_Y + 0.034,
        m_dark,
        top_inset_s=0.008,
        top_inset_v=0.006,
    )
    # Leg 2 East rail starts cleanly past the Leg 1 overlap
    _add_frame_box(
        bm,
        f2,
        0.135,
        f2.length - 0.010,
        +leg2_pw - 0.002,
        +(leg2_pw + rail_w),
        LEG2_DECK_TOP_Y - 0.004,
        LEG2_DECK_TOP_Y + 0.034,
        m_dark,
        top_inset_s=0.008,
        top_inset_v=0.006,
    )

    # --- 1E. 8 Tiny Brushed-Brass Bolt-Head Bosses atop the Curb Rails (8 x 6 = 48 tris) ---
    rail1_vc = leg1_pw + 0.5 * rail_w
    rail2_vc = leg2_pw + 0.5 * rail_w
    boss_h = 0.012
    boss_r = 0.012
    for sc, vc in (
        (0.14, -rail1_vc),
        (0.66, -rail1_vc),
        (0.32, +rail1_vc),
        (0.70, +rail1_vc),
    ):
        _add_frame_pyramid(
            bm,
            f1,
            sc,
            vc,
            boss_r,
            boss_r,
            LEG1_DECK_TOP_Y + 0.032,
            LEG1_DECK_TOP_Y + 0.032 + boss_h,
            m_brass,
        )
    for sc, vc in (
        (0.12, -rail2_vc),
        (0.545, -rail2_vc),
        (0.24, +rail2_vc),
        (0.545, +rail2_vc),
    ):
        _add_frame_pyramid(
            bm,
            f2,
            sc,
            vc,
            boss_r,
            boss_r,
            LEG2_DECK_TOP_Y + 0.032,
            LEG2_DECK_TOP_Y + 0.032 + boss_h,
            m_brass,
        )

    # --- 1F. 2 Low Corner Posts w/ Vermilion Lacquer Kashira Caps (2 x 42 = 84 tris) ---
    # Post 1: Shore-entry East corner framing arrival from the south garden
    _add_corner_post(
        bm,
        f1,
        sc=0.050,
        vc=+rail1_vc,
        y_bot=0.052,
        y_top_shaft=0.370,
        mat_dark=m_dark,
        mat_brass=m_brass,
        mat_vermilion=m_verm,
    )
    # Post 2: Waterward outer zigzag elbow corner directly above Piling 4 / Junction Bearer
    _add_corner_post(
        bm,
        f1,
        sc=0.885,
        vc=+rail1_vc,
        y_bot=0.045,
        y_top_shaft=0.355,
        mat_dark=m_dark,
        mat_brass=m_brass,
        mat_vermilion=m_verm,
    )

    # --- 1G. Mini Koi-Viewing Cedar Stool (`koshi-kake`) at Lookout Tip (48 tris) ---
    _add_koi_viewing_stool(
        bm,
        f2,
        sc=0.510,
        vc=0.0,
        deck_top_y=LEG2_DECK_TOP_Y,
        mat_cedar=m_cedar,
        mat_dark=m_dark,
    )

    return _finalize_mesh_object(
        bm,
        "W2_17_Yatsuhashi_Pier",
        mat_list,
        parent,
        smooth=False,
    )


# ---------------------------------------------------------------------------
# 2. Shore-End Granite Stepping Stones (`W2_17_Pier_Granite_Steps`)
# ---------------------------------------------------------------------------


def _build_granite_steps(
    parent: bpy.types.Object,
    mats_resolved: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build shore-end granite *kutsunugi-ishi* threshold stone, footing & companion *tobi-ishi* (72 tris)."""
    bm = bmesh.new()
    # 0 = Mat_JP_Granite_Stone, 1 = Mat_JP_Granite_Dark, 2 = Mat_JP_Moss_Ground
    mat_list = [
        mats_resolved["Mat_JP_Granite_Stone"],
        mats_resolved["Mat_JP_Granite_Dark"],
        mats_resolved["Mat_JP_Moss_Ground"],
    ]
    m_stone, m_dark, m_moss = 0, 1, 2

    f1 = _PlanFrame(LEG1_P0, LEG1_P1)
    yaw1 = math.atan2(f1.uz, f1.ux) + 0.5 * math.pi  # Align stone broad axis across Leg 1 entry

    # 2A. Inset battered dark-granite masonry footing plinth anchoring threshold stone into lawn (12 tris)
    _add_frame_box(
        bm,
        f1,
        -0.215,
        +0.055,
        -0.235,
        +0.235,
        -0.050,
        +0.038,
        m_dark,
        top_inset_s=0.014,
        top_inset_v=0.016,
    )

    # 2B. Hand-cleft 8-sided light-granite `kutsunugi-ishi` main landing stone (28 tris)
    # Overhangs dark plinth by ~2.5cm for crisp shadow undercut; flat top at Y = +0.082m meets Leg 1 flush!
    kx, kz = f1.pt_xz(-0.080, 0.0)
    _add_ngon_frustum_t(
        bm,
        cx=kx,
        cz=kz,
        y_bot=0.032,
        y_top=0.082,
        rx_bot=0.285,
        rz_bot=0.165,
        rx_top=0.252,
        rz_top=0.138,
        sides=8,
        yaw_rad=yaw1,
        mat_idx=m_stone,
        wobble_seed=17.3,
        wobble_amp=0.045,
    )

    # 2C. Garden approach `tobi-ishi` granite stepping stone on flat south mossy lawn (20 tris)
    ax, az = 11.94, 8.84
    _add_ngon_frustum_t(
        bm,
        cx=ax,
        cz=az,
        y_bot=-0.035,
        y_top=0.044,
        rx_bot=0.215,
        rz_bot=0.145,
        rx_top=0.185,
        rz_top=0.120,
        sides=6,
        yaw_rad=0.28,
        mat_idx=m_stone,
        wobble_seed=29.1,
        wobble_amp=0.055,
    )

    # 2D. Organic 6-sided emerald moss toe cushion snuggled smoothly into stone-lawn joint (20 tris)
    mx, mz = f1.pt_xz(-0.165, -0.195)
    _add_ngon_frustum_t(
        bm,
        cx=mx,
        cz=mz,
        y_bot=-0.020,
        y_top=0.022,
        rx_bot=0.145,
        rz_bot=0.110,
        rx_top=0.095,
        rz_top=0.072,
        sides=6,
        yaw_rad=yaw1 + 0.42,
        mat_idx=m_moss,
        wobble_seed=41.7,
        wobble_amp=0.10,
    )

    return _finalize_mesh_object(
        bm,
        "W2_17_Pier_Granite_Steps",
        mat_list,
        parent,
        smooth=False,
    )


# ---------------------------------------------------------------------------
# Public Builder Entry Point
# ---------------------------------------------------------------------------


def _mesh_tri_count(obj: bpy.types.Object) -> int:
    mesh = obj.data
    mesh.calc_loop_triangles()
    return len(mesh.loop_triangles)


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> dict:
    """Build Wave 2 Detail 17 (South Koi Pond Yatsuhashi Pier) under `groups["Japan_Static"]`."""
    parent = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if parent is None:
        parent = bpy.data.objects.get("Japan_Static")
    if parent is None:
        parent = bpy.data.objects.new("Japan_Static", None)
        bpy.context.scene.collection.objects.link(parent)

    _water_y, floor_y = _resolve_pond_heights(layout)

    mats_resolved = {
        name: _get_or_create_material(name, mats)
        for name in MATERIAL_FALLBACK_SPECS
    }

    pier_obj = _build_yatsuhashi_pier(parent, mats_resolved, floor_y)
    steps_obj = _build_granite_steps(parent, mats_resolved)
    objects = [pier_obj, steps_obj]

    total_tris = sum(_mesh_tri_count(o) for o in objects)
    used_mats: list[str] = []
    for o in objects:
        for m in o.data.materials:
            if m is not None and m.name not in used_mats:
                used_mats.append(m.name)

    return {
        "module": "w2_17_yatsuhashi_pier",
        "objects": objects,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Factory-Startup Verification Harness
# ---------------------------------------------------------------------------


def _world_bbox_three(objs: Sequence[bpy.types.Object]) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    xs: list[float] = []
    ys: list[float] = []
    zs: list[float] = []
    for o in objs:
        mw = o.matrix_world
        for v in o.data.vertices:
            p = mw @ v.co
            xs.append(p.x)
            ys.append(p.z)    # Blender +Z -> Three.js +Y
            zs.append(-p.y)   # Blender -Y -> Three.js +Z
    return (min(xs), min(ys), min(zs)), (max(xs), max(ys), max(zs))


def _check_closed_signed_volume(obj: bpy.types.Object) -> float:
    """Return total world-space signed volume (positive confirms outward normals on closed components)."""
    mesh = obj.data
    mesh.calc_loop_triangles()
    mw = obj.matrix_world
    verts = [mw @ v.co for v in mesh.vertices]
    vol6 = 0.0
    for tri in mesh.loop_triangles:
        v0, v1, v2 = verts[tri.vertices[0]], verts[tri.vertices[1]], verts[tri.vertices[2]]
        vol6 += v0.dot(v1.cross(v2))
    return vol6 / 6.0


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    japan_static = bpy.data.objects.new("Japan_Static", None)
    bpy.context.scene.collection.objects.link(japan_static)

    result = build_detail({}, {"Japan_Static": japan_static}, None)
    bpy.context.view_layer.update()

    assert result["module"] == "w2_17_yatsuhashi_pier", f"Bad module key: {result['module']}"
    objs = result["objects"]
    assert 1 <= len(objs) <= 2, f"Expected 1-2 merged meshes, got {len(objs)}"

    allowed_mats = set(MATERIAL_FALLBACK_SPECS.keys())
    recounted_tris = 0

    for obj in objs:
        assert obj.name.startswith("W2_17_"), f"Object must start with W2_17_: {obj.name}"
        assert obj.parent is japan_static, f"{obj.name} not parented to Japan_Static"
        assert "UVMap" in obj.data.uv_layers, f"{obj.name} missing UVMap"
        assert len(obj.data.color_attributes) == 0, f"{obj.name} must not have COLOR_0"

        uv_layer = obj.data.uv_layers["UVMap"]
        assert len(uv_layer.data) > 0, f"{obj.name} empty UVMap"
        for item in uv_layer.data:
            assert math.isfinite(item.uv[0]) and math.isfinite(item.uv[1]), f"{obj.name} non-finite UV"

        vol = _check_closed_signed_volume(obj)
        assert vol > 0.0, f"{obj.name} inverted normals (signed volume={vol:.6f})"

        for mat in obj.data.materials:
            assert mat is not None and mat.name in allowed_mats, f"Unauthorized material: {mat}"
            bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
            assert bsdf is not None, f"Missing Principled BSDF on {mat.name}"
            for sock_name, expected in (
                ("Coat Weight", 0.0),
                ("Sheen Weight", 0.0),
                ("Specular IOR Level", 0.5),
            ):
                sock = bsdf.inputs.get(sock_name)
                if sock is not None:
                    assert abs(float(sock.default_value) - expected) < 1e-5, (
                        f"{mat.name} {sock_name}={sock.default_value} != {expected}"
                    )

        tris = _mesh_tri_count(obj)
        recounted_tris += tris
        print(
            f"[w2_17] {obj.name:28s}: {tris:3d} tris | vol={vol:.5f} m3 | "
            f"mats={[m.name for m in obj.data.materials]}"
        )

    assert recounted_tris == result["triangles"], "Triangle count mismatch"
    assert 350 <= recounted_tris <= 650, f"Triangle count {recounted_tris} outside [350, 650]!"

    tmin, tmax = _world_bbox_three(objs)
    # Central cabin exclusion X[-8.15..8.15] x Z[-7.65..7.65] & outer estate X[-17.4..17.4], Z[-16.4..16.4]
    assert tmin[0] > 8.15, f"Cabin cutout violation: minX={tmin[0]:.3f}"
    assert -17.4 <= tmin[0] and tmax[0] <= 17.4, f"X out of estate bounds: [{tmin[0]:.3f}, {tmax[0]:.3f}]"
    assert -16.4 <= tmin[2] and tmax[2] <= 16.4, f"Z out of estate bounds: [{tmin[2]:.3f}, {tmax[2]:.3f}]"
    # Verify pilings reach down to -0.55m pond floor and decks sit cleanly above waterY=-0.16m
    assert tmin[1] <= -0.55, f"Pilings did not reach -0.55m pond floor: minY={tmin[1]:.3f}"
    assert tmax[1] > 0.40, f"Expected corner post caps above 0.40m: maxY={tmax[1]:.3f}"

    # Verify per-vertex clearance from central cabin cutout, Bridge, Tea Pavilion & w2_02 shore stones
    for obj in objs:
        mw = obj.matrix_world
        for v in obj.data.vertices:
            p = mw @ v.co
            tx, ty, tz = p.x, p.z, -p.y
            assert not (-8.15 <= tx <= 8.15 and -7.65 <= tz <= 7.65), f"Vertex inside cabin cutout: {(tx, ty, tz)}"
            assert not (8.2 <= tx <= 11.8 and 3.95 <= tz <= 5.65), f"Vertex clips Bridge: {(tx, ty, tz)}"
            assert not (tx >= 11.46 and tz <= 7.23), f"Vertex clips Tea Pavilion: {(tx, ty, tz)}"
            assert math.hypot(tx - 10.58, tz - 8.92) > 0.70, f"Too close to w2_02 West stone: {(tx, ty, tz)}"
            assert math.hypot(tx - 14.65, tz - 8.58) > 1.50, f"Too close to w2_02 East stone: {(tx, ty, tz)}"

    print(
        f"[w2_17 PASS] module={result['module']} | total_tris={recounted_tris} (budget 350-650) | "
        f"materials({len(result['materials'])})={result['materials']}"
    )
    print(
        f"[w2_17 PASS] Three.js BBox: X=[{tmin[0]:.3f}..{tmax[0]:.3f}] "
        f"Y=[{tmin[1]:.3f}..{tmax[1]:.3f}] Z=[{tmin[2]:.3f}..{tmax[2]:.3f}]"
    )
