#!/usr/bin/env python3
"""Wave 2 Detail 09: Southeast Kyoto Moss-Garden Hewn Stone Table, Drum Stools & Kyusu Tea Set.

Sculpts an intimate Kyoto dry-garden stone tea vignette tucked into the quiet open
mossy pocket of the southeast sanctuary corner (`Three.js ~ (14.18, 0.0, 11.12)`,
footprint `X ~ [13.30..15.08], Z ~ [10.40..11.85]`), strictly clear of the Koi Pond
(`Z <= 8.77`), Tea Pavilion (`[13.4, 5.2]`), East perimeter boulder (`X >= 15.64`),
ferns (`X >= 15.15, Z <= 10.62`), Black Pine moss mound (`Z >= 12.56`), and
`Tree_JP_BlackPine_SE` (`[15.5, 13.8]`):

  1. `W2_09_Stone_Table_And_Stools` — Low organic moss-fringed stepping-stone pad
     grounded at `Y = 0.0`, embedded irregular granite apron & stool flagstones,
     hand-hewn granite boulder pedestal supporting a bevelled natural stone slab
     tabletop (`Y = 0.620m`), and 2 sculpted Kyoto barrel stone drum stools
     (`taiko-ishi`) with carved recessed waist grooves flanking the table.
  2. `W2_09_Kyusu_Tea_Set` — Low chamfered dark-cedar serving tray (`chabon`) with
     warm cedar bed resting flush on the stone tabletop (`Y = 0.620m`), holding a
     miniature vermilion Tokoname side-handled teapot (`kyusu`) with curved pouring
     spout, hollow side grip & brass lid finial, paired with 2 speckled stoneware
     `yunomi` tea cups filled with brewed Uji green tea.

Public contract:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict:
"""

from __future__ import annotations

import math
from collections import deque
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

# ---------------------------------------------------------------------------
# Placement Constants (Three.js +Y up, +X right, +Z front -> Blender X, -Z, Y)
# ---------------------------------------------------------------------------

SET_CENTER_THREE: tuple[float, float, float] = (14.18, 0.0, 11.12)
SET_YAW_DEG: float = -24.0  # Angles stools WNW-ESE, keeping clear of east ferns/boulder
TABLETOP_Y: float = 0.620
TRAY_LOCAL_YAW_DEG: float = 14.0

# Approved canonical Mat_JP_* materials for this module (zero new draw calls)
ALLOWED_MATERIALS: frozenset[str] = frozenset(
    {
        "Mat_JP_Granite_Stone",
        "Mat_JP_Granite_Dark",
        "Mat_JP_Moss_Ground",
        "Mat_JP_Cedar_Dark_Tex",
        "Mat_JP_Cedar_Timber",
        "Mat_JP_Vermilion_Lacquer",
        "Mat_JP_Vending_Body",
        "Mat_JP_Gold_Brass",
    }
)

# Canonical metric PBR UV tiling rates (repeats/meter) matching sanctuary pipeline
_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Vending_Body": 1.00,
    "Mat_JP_Gold_Brass": 1.00,
}

# Lean Principled BSDF fallback palette (used only in standalone verification)
_FALLBACK_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Granite_Stone": ("#7a7e78", 0.78, 0.02),
    "Mat_JP_Granite_Dark": ("#2b2e34", 0.78, 0.02),
    "Mat_JP_Moss_Ground": ("#466f3a", 0.90, 0.00),
    "Mat_JP_Cedar_Dark_Tex": ("#3b2d23", 0.66, 0.00),
    "Mat_JP_Cedar_Timber": ("#b88a58", 0.66, 0.00),
    "Mat_JP_Vermilion_Lacquer": ("#b82e1f", 0.40, 0.04),
    "Mat_JP_Vending_Body": ("#e6dfd2", 0.34, 0.15),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
}

_MAT_ALIAS_KEYS: dict[str, tuple[str, ...]] = {
    "Mat_JP_Granite_Stone": ("granite_stone", "stone_mossy"),
    "Mat_JP_Granite_Dark": ("granite_dark", "basalt_dark"),
    "Mat_JP_Moss_Ground": ("moss_ground",),
    "Mat_JP_Cedar_Dark_Tex": ("cedar_dark_tex", "cedar_dark"),
    "Mat_JP_Cedar_Timber": ("cedar_timber", "hinoki", "hinoki_warm"),
    "Mat_JP_Vermilion_Lacquer": ("vermilion_lacquer", "vermilion"),
    "Mat_JP_Vending_Body": ("vending_body",),
    "Mat_JP_Gold_Brass": ("gold_brass",),
}


# ---------------------------------------------------------------------------
# Coordinate, Material & BMesh Utilities
# ---------------------------------------------------------------------------


def _three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def _blender_to_three(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) to canonical Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str) -> tuple[float, float, float, float]:
    h = hex_color.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        1.0,
    )


def _resolve_material(name: str, mats: dict[str, Any] | None) -> bpy.types.Material:
    """Reuse an existing canonical Mat_JP_* material or create a lean Principled BSDF fallback."""
    if name not in ALLOWED_MATERIALS:
        raise ValueError(f"Disallowed material requested: {name}")

    if isinstance(mats, dict):
        if name in mats and mats[name] is not None:
            return mats[name]
        for alias in _MAT_ALIAS_KEYS.get(name, ()):
            if alias in mats and mats[alias] is not None:
                return mats[alias]

    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic = _FALLBACK_SPECS[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = True
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    rgba = _hex_to_linear_rgba(hex_col)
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
    mat.diffuse_color = rgba
    return mat


def _ensure_static_group(groups: dict[str, Any] | None) -> bpy.types.Object:
    grp = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if grp is None:
        grp = bpy.data.objects.get("Japan_Static")
    if grp is None:
        grp = bpy.data.objects.new("Japan_Static", None)
        grp.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(grp)
    if isinstance(groups, dict):
        groups["Japan_Static"] = grp
    return grp


def _organic_scale(angle: float, seed: float, amp: float) -> float:
    """Deterministic gentle radial modulation for hand-hewn stone & moss contours."""
    if amp <= 0.0:
        return 1.0
    return 1.0 + amp * (
        0.62 * math.sin(2.0 * angle + seed)
        + 0.38 * math.cos(3.0 * angle - seed * 1.37)
    )


def _add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    *,
    segments: int = 8,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    scale_xy: tuple[float, float] = (1.0, 1.0),
    yaw: float = 0.0,
    organic_amp: float = 0.0,
    organic_seed: float = 0.0,
    band_mats: Sequence[int] | None = None,
    default_mat: int = 0,
    cap_bottom_mat: int | None = None,
    cap_top_mat: int | None = None,
    smooth_bands: Sequence[bool] | None = None,
    default_smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Revolve a `(radius, z)` profile into a closed watertight manifold solid."""
    cx, cy, cz = (float(c) for c in center)
    sx, sy = float(scale_xy[0]), float(scale_xy[1])
    cos_y, sin_y = math.cos(yaw), math.sin(yaw)

    rings: list[list[bmesh.types.BMVert]] = []
    for ri, (rad, pz) in enumerate(profile_rz):
        ring: list[bmesh.types.BMVert] = []
        ring_seed = organic_seed + ri * 0.42
        for s in range(segments):
            ang = math.tau * s / segments
            mod = _organic_scale(ang, ring_seed, organic_amp)
            lx = math.cos(ang) * rad * sx * mod
            ly = math.sin(ang) * rad * sy * mod
            wx = cx + lx * cos_y - ly * sin_y
            wy = cy + lx * sin_y + ly * cos_y
            ring.append(bm.verts.new((wx, wy, cz + float(pz))))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for bi in range(len(rings) - 1):
        r0, r1 = rings[bi], rings[bi + 1]
        m_idx = band_mats[bi] if band_mats is not None else default_mat
        sm = smooth_bands[bi] if smooth_bands is not None else default_smooth
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = m_idx
            f.smooth = sm
            faces.append(f)

    if profile_rz[0][0] > 1e-5:
        fb = bm.faces.new(list(reversed(rings[0])))
        fb.material_index = default_mat if cap_bottom_mat is None else cap_bottom_mat
        fb.smooth = False
        faces.append(fb)

    if profile_rz[-1][0] > 1e-5:
        ft = bm.faces.new(list(rings[-1]))
        ft.material_index = default_mat if cap_top_mat is None else cap_top_mat
        ft.smooth = False
        faces.append(ft)

    return faces


def _add_tube(
    bm: bmesh.types.BMesh,
    stations: Sequence[tuple[Sequence[float], float]],
    *,
    segments: int = 5,
    mat_idx: int = 0,
    cap_start_mat: int | None = None,
    cap_end_mat: int | None = None,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Sweep a closed watertight tapered circular tube through `(point, radius)` stations."""
    pts = [Vector(st[0]) for st in stations]
    rads = [float(st[1]) for st in stations]
    if len(pts) < 2:
        return []

    rings: list[list[bmesh.types.BMVert]] = []
    prev_u: Vector | None = None
    for i, (pt, rad) in enumerate(zip(pts, rads)):
        if i == 0:
            tan = (pts[1] - pts[0]).normalized()
        elif i == len(pts) - 1:
            tan = (pts[-1] - pts[-2]).normalized()
        else:
            tan = ((pts[i + 1] - pts[i]).normalized() + (pts[i] - pts[i - 1]).normalized()).normalized()

        if prev_u is None:
            ref = Vector((0.0, 0.0, 1.0)) if abs(tan.z) < 0.92 else Vector((1.0, 0.0, 0.0))
            u_ax = tan.cross(ref).normalized()
        else:
            proj = prev_u - tan * prev_u.dot(tan)
            u_ax = proj.normalized() if proj.length > 1e-5 else tan.cross(Vector((0.0, 0.0, 1.0))).normalized()
        v_ax = tan.cross(u_ax).normalized()
        prev_u = u_ax

        ring: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = math.tau * s / segments
            ring.append(bm.verts.new(pt + (u_ax * math.cos(ang) + v_ax * math.sin(ang)) * rad))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx
            f.smooth = smooth
            faces.append(f)

    f_start = bm.faces.new(list(reversed(rings[0])))
    f_start.material_index = mat_idx if cap_start_mat is None else cap_start_mat
    f_start.smooth = False
    faces.append(f_start)

    f_end = bm.faces.new(list(rings[-1]))
    f_end.material_index = mat_idx if cap_end_mat is None else cap_end_mat
    f_end.smooth = False
    faces.append(f_end)

    return faces


def _add_tray(
    bm: bmesh.types.BMesh,
    center: Sequence[float],
    bot_half: tuple[float, float],
    rim_outer_half: tuple[float, float],
    rim_inner_half: tuple[float, float],
    bed_half: tuple[float, float],
    *,
    wall_h: float,
    floor_h: float,
    rim_mat_idx: int,
    bed_mat_idx: int,
) -> list[bmesh.types.BMFace]:
    """Build a watertight chamfered Japanese wooden serving tray (`chabon`)."""
    cx, cy, cz = (float(c) for c in center)

    def _rect(hx: float, hy: float, dz: float) -> list[bmesh.types.BMVert]:
        return [
            bm.verts.new((cx - hx, cy - hy, cz + dz)),
            bm.verts.new((cx + hx, cy - hy, cz + dz)),
            bm.verts.new((cx + hx, cy + hy, cz + dz)),
            bm.verts.new((cx - hx, cy + hy, cz + dz)),
        ]

    ob = _rect(bot_half[0], bot_half[1], 0.0)
    ot = _rect(rim_outer_half[0], rim_outer_half[1], wall_h)
    it = _rect(rim_inner_half[0], rim_inner_half[1], wall_h)
    ib = _rect(bed_half[0], bed_half[1], floor_h)

    faces: list[bmesh.types.BMFace] = []
    f_bot = bm.faces.new(tuple(reversed(ob)))
    f_bot.material_index = rim_mat_idx
    f_bot.smooth = False
    faces.append(f_bot)

    f_bed = bm.faces.new(tuple(ib))
    f_bed.material_index = bed_mat_idx
    f_bed.smooth = False
    faces.append(f_bed)

    for s in range(4):
        sn = (s + 1) % 4
        for quad in (
            (ob[s], ob[sn], ot[sn], ot[s]),
            (ot[s], ot[sn], it[sn], it[s]),
            (it[s], it[sn], ib[sn], ib[s]),
        ):
            f = bm.faces.new(quad)
            f.material_index = rim_mat_idx
            f.smooth = False
            faces.append(f)

    return faces


def _signed_volume(faces: Sequence[bmesh.types.BMFace]) -> float:
    vol = 0.0
    for face in faces:
        verts = [v.co for v in face.verts]
        if len(verts) < 3:
            continue
        v0 = verts[0]
        for i in range(1, len(verts) - 1):
            vol += v0.dot(verts[i].cross(verts[i + 1])) / 6.0
    return vol


def _enforce_outward_components(bm: bmesh.types.BMesh) -> None:
    """Recalculate outward normals and verify positive signed volume per closed component."""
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
        bmesh.ops.recalc_face_normals(bm, faces=comp)
        bm.normal_update()
        comp_edges = {e for fc in comp for e in fc.edges}
        if len(comp) >= 4 and all(len(e.link_faces) == 2 for e in comp_edges):
            if _signed_volume(comp) < -1e-9:
                bmesh.ops.reverse_faces(bm, faces=comp)
                bm.normal_update()


def _apply_metric_box_uv(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
) -> None:
    """Assign finite metric-scale triplanar UV0 (`UVMap`) for all faces."""
    uv_lay = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    mat_scales = [_PBR_UV_SCALE.get(m.name, 0.80) for m in materials]

    for f in bm.faces:
        sc = mat_scales[f.material_index] if 0 <= f.material_index < len(mat_scales) else 0.80
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            co = loop.vert.co
            if nz >= nx and nz >= ny:
                loop[uv_lay].uv = (co.x * sc, co.y * sc)
            elif nx >= ny:
                loop[uv_lay].uv = (co.y * sc, co.z * sc)
            else:
                loop[uv_lay].uv = (co.x * sc, co.z * sc)


def _finalize_mesh(
    name: str,
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    location: Vector | Sequence[float] = (0.0, 0.0, 0.0),
    rotation_z: float = 0.0,
    sharp_angle_deg: float = 42.0,
) -> bpy.types.Object:
    _enforce_outward_components(bm)
    _apply_metric_box_uv(bm, materials)

    if sharp_angle_deg > 0.0:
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

    # Strictly forbid COLOR_0 attributes
    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])

    if len(mesh.uv_layers) > 0:
        mesh.uv_layers[0].name = "UVMap"
        mesh.uv_layers.active = mesh.uv_layers[0]
        mesh.uv_layers[0].active_render = True

    for mat in materials:
        mesh.materials.append(mat)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    obj.rotation_euler = Euler((0.0, 0.0, rotation_z), "XYZ")

    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# Hero Mesh 1: Moss-Fringed Pad, Hewn Granite Stone Table & 2 Drum Stools
# ---------------------------------------------------------------------------


def _build_stone_table_and_stools(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
    anchor_bl: Vector,
    yaw_rad: float,
) -> bpy.types.Object:
    """Build organic moss-stone garden pad, hewn granite table & 2 carved stone drum stools."""
    mats = [
        m["granite_stone"],  # 0 light weathered Kyoto granite
        m["granite_dark"],   # 1 dark chiseled basalt/granite accents & waist grooves
        m["moss_ground"],    # 2 raised organic moss garden cushion
    ]

    bm = bmesh.new()

    # 1. Low organic moss-fringed garden pad grounded strictly at Z = 0.000
    _add_lathe(
        bm,
        [(0.94, 0.000), (0.76, 0.046)],
        segments=9,
        center=(0.0, 0.0, 0.0),
        scale_xy=(1.0, 0.72),
        yaw=0.18,
        organic_amp=0.052,
        organic_seed=0.75,
        band_mats=(2,),
        cap_bottom_mat=2,
        cap_top_mat=2,
        smooth_bands=(True,),
    )

    # Central irregular granite stepping-stone apron beneath the table pedestal
    _add_lathe(
        bm,
        [(0.365, 0.026), (0.320, 0.062)],
        segments=7,
        center=(0.0, 0.0, 0.0),
        scale_xy=(1.04, 0.94),
        yaw=0.42,
        organic_amp=0.055,
        organic_seed=1.9,
        band_mats=(1,),
        cap_bottom_mat=1,
        cap_top_mat=0,
        smooth_bands=(False,),
    )

    # 2 natural pentagonal stepping-stone footings nestled under the drum stools
    stool_specs = (
        (-0.62, 0.04, 0.25, 2.1),
        (0.62, -0.04, 0.65, 4.3),
    )
    for sx, sy, s_yaw, s_seed in stool_specs:
        _add_lathe(
            bm,
            [(0.220, 0.022), (0.188, 0.056)],
            segments=5,
            center=(sx, sy, 0.0),
            scale_xy=(1.05, 0.96),
            yaw=s_yaw,
            organic_amp=0.050,
            organic_seed=s_seed,
            band_mats=(1,),
            cap_bottom_mat=1,
            cap_top_mat=0,
            smooth_bands=(False,),
        )

    # 2. Hand-hewn granite boulder pedestal (seated into central slab -> underside of tabletop)
    _add_lathe(
        bm,
        [
            (0.232, 0.056),
            (0.196, 0.180),
            (0.170, 0.390),
            (0.206, 0.542),
        ],
        segments=7,
        center=(0.0, 0.0, 0.0),
        scale_xy=(1.03, 0.96),
        yaw=0.30,
        organic_amp=0.062,
        organic_seed=3.15,
        band_mats=(1, 0, 0),
        cap_bottom_mat=1,
        cap_top_mat=0,
        smooth_bands=(False, False, False),
    )

    # Bevelled natural granite slab tabletop with honed flat surface at exact Z = 0.620m
    _add_lathe(
        bm,
        [
            (0.228, 0.528),
            (0.376, 0.552),
            (0.388, 0.602),
            (0.362, TABLETOP_Y),
        ],
        segments=9,
        center=(0.0, 0.0, 0.0),
        scale_xy=(1.02, 0.94),
        yaw=-0.15,
        organic_amp=0.032,
        organic_seed=5.4,
        band_mats=(1, 1, 0),
        cap_bottom_mat=1,
        cap_top_mat=0,
        smooth_bands=(False, False, False),
    )

    # 3. Two Kyoto barrel stone drum stools (`taiko-ishi`) with carved recessed waist grooves
    drum_profile = (
        (0.136, 0.050),  # grounded base seated into footing flagstone
        (0.166, 0.175),  # lower barrel swell
        (0.140, 0.205),  # lower bevel of carved waist groove
        (0.140, 0.242),  # upper bevel of carved waist groove
        (0.166, 0.272),  # upper barrel swell
        (0.138, 0.405),  # bevelled flat sitting crown
    )
    for idx, (sx, sy, _s_yaw, _s_seed) in enumerate(stool_specs):
        _add_lathe(
            bm,
            drum_profile,
            segments=8,
            center=(sx, sy, 0.0),
            yaw=math.radians(22.5 * idx),
            organic_amp=0.010,
            organic_seed=7.0 + idx * 1.8,
            band_mats=(0, 1, 1, 1, 0),
            cap_bottom_mat=1,
            cap_top_mat=0,
            smooth_bands=(True, False, False, False, True),
        )

    return _finalize_mesh(
        "W2_09_Stone_Table_And_Stools",
        bm,
        mats,
        parent,
        location=anchor_bl,
        rotation_z=yaw_rad,
        sharp_angle_deg=52.0,
    )


# ---------------------------------------------------------------------------
# Hero Mesh 2: Dark-Cedar Tea Tray, Miniature Kyusu Teapot & 2 Yunomi Cups
# ---------------------------------------------------------------------------


def _build_kyusu_tea_set(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
    anchor_bl: Vector,
    yaw_rad: float,
) -> bpy.types.Object:
    """Build low dark-cedar tray, side-handled kyusu teapot & 2 tea cups on tabletop."""
    tray_world_bl = anchor_bl + Vector((0.0, 0.0, TABLETOP_Y))
    tray_yaw_bl = yaw_rad + math.radians(TRAY_LOCAL_YAW_DEG)

    mats = [
        m["cedar_dark"],     # 0 dark-cedar tray walls & rim
        m["cedar_timber"],   # 1 warm hinoki/cedar tray interior bed
        m["vermilion"],      # 2 Tokoname vermilion clay kyusu body, spout & side handle
        m["granite_dark"],   # 3 dark stoneware lid gallery, spout bore, handle end & cup foot
        m["gold_brass"],     # 4 brushed brass kyusu lid finial
        m["granite_stone"],  # 5 speckled Kyoto Shigaraki stoneware yunomi tea cups
        m["moss_ground"],    # 6 brewed Uji green tea liquid surface
    ]

    bm = bmesh.new()
    bed_z = 0.008

    # 1. Chamfered low dark-cedar serving tray resting flush at local Z = 0.000 (Y = 0.620m)
    _add_tray(
        bm,
        (0.0, 0.0, 0.0),
        bot_half=(0.162, 0.114),
        rim_outer_half=(0.172, 0.124),
        rim_inner_half=(0.156, 0.108),
        bed_half=(0.152, 0.104),
        wall_h=0.022,
        floor_h=bed_z,
        rim_mat_idx=0,
        bed_mat_idx=1,
    )

    # 2. Miniature Japanese Tokoname Kyusu teapot (resting cleanly on tray bed)
    kx, ky, kz = -0.056, 0.018, bed_z
    _add_lathe(
        bm,
        [
            (0.036, 0.000),  # stoneware foot
            (0.056, 0.028),  # plump squat kyusu belly
            (0.043, 0.054),  # rounded shoulder
            (0.034, 0.060),  # recessed dark lid seam
            (0.014, 0.072),  # domed fitted lid
        ],
        segments=7,
        center=(kx, ky, kz),
        band_mats=(2, 2, 3, 2),
        cap_bottom_mat=3,
        cap_top_mat=2,
        smooth_bands=(True, True, False, True),
    )

    # Brushed brass finial knob atop kyusu lid
    _add_lathe(
        bm,
        [(0.009, 0.070), (0.006, 0.084)],
        segments=5,
        center=(kx, ky, kz),
        band_mats=(4,),
        cap_bottom_mat=4,
        cap_top_mat=4,
        smooth_bands=(True,),
    )

    # Curved pouring spout aimed toward the two tea cups (+15 deg)
    ang_sp = math.radians(15.0)
    sp_dir = Vector((math.cos(ang_sp), math.sin(ang_sp), 0.0))
    k_base = Vector((kx, ky, kz))
    _add_tube(
        bm,
        [
            (k_base + sp_dir * 0.042 + Vector((0.0, 0.0, 0.024)), 0.0145),
            (k_base + sp_dir * 0.068 + Vector((0.0, 0.0, 0.040)), 0.0105),
            (k_base + sp_dir * 0.088 + Vector((0.0, 0.0, 0.056)), 0.0072),
        ],
        segments=5,
        mat_idx=2,
        cap_start_mat=2,
        cap_end_mat=3,
        smooth=True,
    )

    # Iconic Kyusu perpendicular hollow side handle (`yokote`, -75 deg toward front-left)
    ang_hd = math.radians(-75.0)
    hd_dir = Vector((math.cos(ang_hd), math.sin(ang_hd), 0.0))
    _add_tube(
        bm,
        [
            (k_base + hd_dir * 0.044 + Vector((0.0, 0.0, 0.034)), 0.0085),
            (k_base + hd_dir * 0.098 + Vector((0.0, 0.0, 0.048)), 0.0120),
        ],
        segments=5,
        mat_idx=2,
        cap_start_mat=2,
        cap_end_mat=3,
        smooth=True,
    )

    # 3. Two speckled Kyoto stoneware `yunomi` tea cups filled with Uji green tea
    cup_profile = (
        (0.019, 0.000),  # stoneware foot base
        (0.031, 0.023),  # rounded cup belly
        (0.029, 0.048),  # stoneware drinking rim
        (0.024, 0.039),  # recessed inner wall down to tea surface
    )
    for cx, cy in ((0.078, 0.044), (0.086, -0.038)):
        _add_lathe(
            bm,
            cup_profile,
            segments=6,
            center=(cx, cy, bed_z),
            band_mats=(5, 5, 5),
            cap_bottom_mat=3,
            cap_top_mat=6,
            smooth_bands=(True, True, True),
        )

    return _finalize_mesh(
        "W2_09_Kyusu_Tea_Set",
        bm,
        mats,
        parent,
        location=tray_world_bl,
        rotation_z=tray_yaw_bl,
        sharp_angle_deg=68.0,
    )


# ---------------------------------------------------------------------------
# Public Contract Entry Point
# ---------------------------------------------------------------------------


def _count_tris(obj: bpy.types.Object) -> int:
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> dict:
    """Build Wave 2 Detail 09 (Stone Table, 2 Drum Stools & Kyusu Tea Set) under Japan_Static."""
    del layout  # Audited clear SE garden coordinates pinned against full sanctuary terrain
    parent = _ensure_static_group(groups)

    resolved = {
        "granite_stone": _resolve_material("Mat_JP_Granite_Stone", mats),
        "granite_dark": _resolve_material("Mat_JP_Granite_Dark", mats),
        "moss_ground": _resolve_material("Mat_JP_Moss_Ground", mats),
        "cedar_dark": _resolve_material("Mat_JP_Cedar_Dark_Tex", mats),
        "cedar_timber": _resolve_material("Mat_JP_Cedar_Timber", mats),
        "vermilion": _resolve_material("Mat_JP_Vermilion_Lacquer", mats),
        "gold_brass": _resolve_material("Mat_JP_Gold_Brass", mats),
    }

    anchor_bl = _three_to_blender(SET_CENTER_THREE)
    yaw_rad = math.radians(SET_YAW_DEG)

    stone_obj = _build_stone_table_and_stools(parent, resolved, anchor_bl, yaw_rad)
    tea_obj = _build_kyusu_tea_set(parent, resolved, anchor_bl, yaw_rad)

    objects = [stone_obj, tea_obj]
    total_tris = sum(_count_tris(o) for o in objects)
    used_mats = sorted({mat.name for o in objects for mat in o.data.materials if mat is not None})

    return {
        "module": "w2_09_stone_tea_set",
        "objects": objects,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Blender Verification (`blender --background --factory-startup`)
# ---------------------------------------------------------------------------


def _verify_world_bounds(objs: Sequence[bpy.types.Object]) -> tuple[list[float], list[float]]:
    pts: list[tuple[float, float, float]] = []
    for obj in objs:
        mw = obj.matrix_world
        mesh = obj.data
        w_verts = [_blender_to_three(mw @ v.co) for v in mesh.vertices]
        pts.extend(w_verts)
        for e in mesh.edges:
            a, b = w_verts[e.vertices[0]], w_verts[e.vertices[1]]
            pts.append((0.5 * (a[0] + b[0]), 0.5 * (a[1] + b[1]), 0.5 * (a[2] + b[2])))

    for x, _y, z in pts:
        assert not (-8.15 < x < 8.15 and -7.65 < z < 7.65), (
            f"Cabin cutout violation at Three ({x:.3f}, {z:.3f})"
        )
        assert -17.4 <= x <= 17.4 and -16.4 <= z <= 16.4, (
            f"Estate bounds violation at Three ({x:.3f}, {z:.3f})"
        )

    bmin = [min(p[i] for p in pts) for i in range(3)]
    bmax = [max(p[i] for p in pts) for i in range(3)]
    return bmin, bmax


def _run_standalone_verification() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    static_empty = bpy.data.objects.new("Japan_Static", None)
    static_empty.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(static_empty)

    result = build_detail({}, {"Japan_Static": static_empty}, None)
    bpy.context.view_layer.update()

    assert result["module"] == "w2_09_stone_tea_set", f"Unexpected module: {result['module']}"
    objs: list[bpy.types.Object] = result["objects"]
    assert 1 <= len(objs) <= 2, f"Expected 1-2 merged meshes, got {len(objs)}"

    total_tris = 0
    for obj in objs:
        assert obj.name.startswith("W2_09_"), f"Unexpected mesh name: {obj.name}"
        assert obj.parent is static_empty, f"{obj.name} not parented to Japan_Static"
        assert len(obj.data.color_attributes) == 0, f"{obj.name} has forbidden COLOR_0 attribute"
        assert len(obj.data.uv_layers) >= 1 and obj.data.uv_layers[0].name == "UVMap", (
            f"{obj.name} missing UVMap"
        )
        # Validate finite non-degenerate UVs
        uv_layer = obj.data.uv_layers[0]
        us = [d.uv[0] for d in uv_layer.data]
        vs = [d.uv[1] for d in uv_layer.data]
        assert all(math.isfinite(u) and math.isfinite(v) for u, v in zip(us, vs)), (
            f"{obj.name} has non-finite UVs"
        )
        assert (max(us) - min(us)) + (max(vs) - min(vs)) > 1e-4, f"{obj.name} has degenerate UVs"

        for mat in obj.data.materials:
            assert mat.name in ALLOWED_MATERIALS, f"Disallowed material: {mat.name}"
            assert mat.node_tree is not None
            for node in mat.node_tree.nodes:
                if node.type == "BSDF_PRINCIPLED":
                    assert node.inputs["Coat Weight"].default_value <= 1e-5
                    assert node.inputs["Sheen Weight"].default_value <= 1e-5
                    assert abs(node.inputs["Specular IOR Level"].default_value - 0.5) <= 1e-5

        tris = _count_tris(obj)
        total_tris += tris
        print(f"  - {obj.name:30s}: {tris:4d} tris | mats={[m.name for m in obj.data.materials]}")

    assert total_tris == result["triangles"], "Returned triangle count mismatch"
    assert 350 <= total_tris <= 650, f"Triangle count {total_tris} outside [350..650]"

    bmin_t, bmax_t = _verify_world_bounds(objs)
    assert abs(bmin_t[1]) <= 1e-4, f"Not grounded at Y_three=0.0: minY={bmin_t[1]:.5f}"
    assert 13.0 <= bmin_t[0] and bmax_t[0] <= 15.6, f"X bounds outside SE pocket: [{bmin_t[0]:.3f}..{bmax_t[0]:.3f}]"
    assert 9.6 <= bmin_t[2] and bmax_t[2] <= 12.2, f"Z bounds outside SE pocket: [{bmin_t[2]:.3f}..{bmax_t[2]:.3f}]"

    print(
        f"[w2_09_stone_tea_set] VERIFIED OK | total_tris={total_tris} | "
        f"materials={len(result['materials'])} | "
        f"bbox_three_min=({bmin_t[0]:.3f}, {bmin_t[1]:.3f}, {bmin_t[2]:.3f}) | "
        f"bbox_three_max=({bmax_t[0]:.3f}, {bmax_t[1]:.3f}, {bmax_t[2]:.3f})"
    )


if __name__ == "__main__":
    _run_standalone_verification()
