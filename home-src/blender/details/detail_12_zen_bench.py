#!/usr/bin/env python3
"""Detail 12: Kyoto Crimson Nodate-gasa, Shogi Tea Bench & Hanami Dango Viewing Vignette.

Sculpts a museum-grade Kyoto outdoor tea-viewing vignette placed cleanly in the open
east mossy garden margin (`Three.js ~ (16.12, 0.0, -0.52)`), angled 20 deg toward the
Karesansui Zen Garden, Shishi-Odoshi, Taiko-bashi Bridge, and Koi Pond with zero
clipping against any terrain boulder, Zen frame, stepping stone, fence, or cabin cutout:

  1. `Detail_12_Nodate_Gasa`  — Carved granite parasol base, tall segmented bamboo
     pole with node rings & runner hub, brass ferrule/finial, 16 exposed underside
     radial bamboo ribs + 8 cedar struts, and a dramatic 16-sided sloped crimson
     oiled-paper canopy.
  2. `Detail_12_Shogi_Bench`  — Traditional 3-plank cedar Shogi bench with mortised
     dark-cedar legs/stretchers draped with a pleated scarlet `mosen` felt cloth.
  3. `Detail_12_Tea_Tray_Dango` — Black-lacquered serving tray resting flush on the
     bench with 2 stoneware green-tea cups and a small ceramic plate holding 2
     three-color `hanami dango` skewers.

Public contract:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list:
"""

from __future__ import annotations

import math
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

# ---------------------------------------------------------------------------
# Placement Constants (Three.js +Y up, +X right, +Z front -> Blender X, -Z, Y)
# ---------------------------------------------------------------------------

# Verified clear pocket between Zen Garden East rail (X=15.60) and East cliff rim/fence
# (X>=17.40), bounded north/south by perimeter boulders at Z=-3.2 and Z=+2.2.
BENCH_CENTER_THREE: tuple[float, float, float] = (16.12, 0.0, -0.52)
VIGNETTE_YAW_DEG: float = 20.0  # Rotates local -X front toward WSW (Zen Garden + Koi Pond)
PARASOL_LOCAL_OFFSET: tuple[float, float, float] = (0.42, 0.32, 0.0)
TRAY_LOCAL_OFFSET: tuple[float, float, float] = (0.0, 0.20, 0.417)
TRAY_LOCAL_YAW_DEG: float = 8.0

# Canonical PBR UV tiling density (repeats/meter) synced with build_japan_landmarks.py
_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Bamboo_Stalk": 0.70,
}

# Lean Principled BSDF fallback palette (used only when run standalone)
_FALLBACK_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Vermilion_Lacquer": ("#b82e1f", 0.40, 0.04),
    "Mat_JP_Bamboo_Stalk": ("#567a42", 0.48, 0.00),
    "Mat_JP_Cedar_Dark_Tex": ("#3b2d23", 0.66, 0.00),
    "Mat_JP_Cedar_Timber": ("#b88a58", 0.66, 0.00),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
    "Mat_JP_Granite_Stone": ("#7a7e78", 0.78, 0.02),
    "Mat_JP_Granite_Dark": ("#24272c", 0.78, 0.02),
    "Mat_JP_Cream_Plaster": ("#ebe3d2", 0.54, 0.00),
    "Mat_JP_Foliage_Pink": ("#ec9bb2", 0.58, 0.00),
    "Mat_JP_Moss_Ground": ("#466f3a", 0.90, 0.00),
}

_MAT_ALIAS_KEYS: dict[str, tuple[str, ...]] = {
    "Mat_JP_Vermilion_Lacquer": ("vermilion_lacquer", "vermilion", "cloth_red"),
    "Mat_JP_Bamboo_Stalk": ("bamboo_stalk", "bamboo_green", "bamboo_dry"),
    "Mat_JP_Cedar_Dark_Tex": ("cedar_dark_tex", "cedar_dark"),
    "Mat_JP_Cedar_Timber": ("cedar_timber", "hinoki", "hinoki_warm"),
    "Mat_JP_Gold_Brass": ("gold_brass",),
    "Mat_JP_Granite_Stone": ("granite_stone", "stone_mossy"),
    "Mat_JP_Granite_Dark": ("granite_dark", "basalt_dark"),
    "Mat_JP_Cream_Plaster": ("cream_plaster",),
    "Mat_JP_Foliage_Pink": ("foliage_pink",),
    "Mat_JP_Moss_Ground": ("moss_ground",),
}


# ---------------------------------------------------------------------------
# Coordinate, Material & Mesh Utilities
# ---------------------------------------------------------------------------


def _three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def _srgb_to_linear(c: float) -> float:
    """Convert an sRGB channel in [0, 1] to linear RGB."""
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str) -> tuple[float, float, float, float]:
    """Parse a CSS hex color into linear RGBA."""
    h = hex_color.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        1.0,
    )


def _resolve_material(name: str, mats: dict[str, Any] | None) -> bpy.types.Material:
    """Reuse an existing sanctuary material or build a lean Principled BSDF fallback."""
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
    ):
        sock = bsdf.inputs.get(sock_name)
        if sock is not None:
            sock.default_value = val
    mat.diffuse_color = rgba
    return mat


def _ensure_static_group(groups: dict[str, Any]) -> bpy.types.Object:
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


def _tag_layer(bm: bmesh.types.BMesh):
    return bm.faces.layers.int.get("_explicit_uv") or bm.faces.layers.int.new("_explicit_uv")


def _uv_layer(bm: bmesh.types.BMesh):
    return bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")


def _add_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    *,
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    sx, sy, sz = float(size[0]), float(size[1]), float(size[2])
    for v in verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    xf = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xf, verts=verts)
    faces = list({f for v in verts for f in v.link_faces})
    for f in faces:
        f.material_index = mat_idx
        f.smooth = smooth
    return faces


def _add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    *,
    segments: int = 8,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    cap_bottom: bool = True,
    cap_top: bool = True,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    cx, cy, cz = (float(c) for c in center)
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, pz in profile_rz:
        ring = []
        for s in range(segments):
            ang = math.tau * s / segments
            ring.append(bm.verts.new((cx + math.cos(ang) * rad, cy + math.sin(ang) * rad, cz + pz)))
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

    if cap_bottom and profile_rz[0][0] > 1e-5:
        fb = bm.faces.new(list(reversed(rings[0])))
        fb.material_index = mat_idx
        fb.smooth = False
        faces.append(fb)
    if cap_top and profile_rz[-1][0] > 1e-5:
        ft = bm.faces.new(list(rings[-1]))
        ft.material_index = mat_idx
        ft.smooth = False
        faces.append(ft)
    return faces


def _add_strut(
    bm: bmesh.types.BMesh,
    p0: Sequence[float],
    p1: Sequence[float],
    r0: float,
    r1: float,
    *,
    segments: int = 3,
    mat_idx: int = 0,
    cap_ends: bool = False,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    v0, v1 = Vector(p0), Vector(p1)
    axis = v1 - v0
    if axis.length < 1e-6:
        return []
    tan = axis.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(tan.z) < 0.92 else Vector((1.0, 0.0, 0.0))
    u_ax = tan.cross(ref).normalized()
    v_ax = tan.cross(u_ax).normalized()

    rings = []
    for pt, rad in ((v0, r0), (v1, r1)):
        ring = []
        for s in range(segments):
            ang = math.tau * s / segments
            ring.append(bm.verts.new(pt + (u_ax * math.cos(ang) + v_ax * math.sin(ang)) * rad))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for s in range(segments):
        sn = (s + 1) % segments
        f = bm.faces.new((rings[0][s], rings[0][sn], rings[1][sn], rings[1][s]))
        f.material_index = mat_idx
        f.smooth = smooth
        faces.append(f)
    if cap_ends:
        for poly in (list(reversed(rings[0])), list(rings[1])):
            fc = bm.faces.new(poly)
            fc.material_index = mat_idx
            fc.smooth = False
            faces.append(fc)
    return faces


def _add_dish(
    bm: bmesh.types.BMesh,
    center: Sequence[float],
    bot_half: tuple[float, float],
    rim_outer_half: tuple[float, float],
    rim_inner_half: tuple[float, float],
    bed_half: tuple[float, float],
    *,
    wall_h: float,
    floor_h: float,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Append a chamfered rectangular serving tray or ceramic wagashi plate."""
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

    faces = [bm.faces.new(tuple(reversed(ob))), bm.faces.new(tuple(ib))]
    for s in range(4):
        sn = (s + 1) % 4
        faces.append(bm.faces.new((ob[s], ob[sn], ot[sn], ot[s])))
        faces.append(bm.faces.new((ot[s], ot[sn], it[sn], it[s])))
        faces.append(bm.faces.new((it[s], it[sn], ib[sn], ib[s])))
    for f in faces:
        f.material_index = mat_idx
        f.smooth = False
    return faces


def _apply_box_uv_untagged(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
) -> None:
    uv_lay = _uv_layer(bm)
    tag_lay = bm.faces.layers.int.get("_explicit_uv")
    mat_scales = [_PBR_UV_SCALE.get(m.name, 0.85) for m in materials]

    for f in bm.faces:
        if tag_lay is not None and f[tag_lay] == 1:
            continue
        sc = mat_scales[f.material_index] if 0 <= f.material_index < len(mat_scales) else 0.85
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
    sharp_angle_deg: float = 44.0,
) -> bpy.types.Object:
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.normal_update()
    _apply_box_uv_untagged(bm, materials)

    tag_lay = bm.faces.layers.int.get("_explicit_uv")
    if tag_lay is not None:
        bm.faces.layers.int.remove(tag_lay)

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
# Hero Sculpt 1: Kyoto Crimson Nodate-gasa Outdoor Tea Parasol
# ---------------------------------------------------------------------------


def _build_nodate_gasa(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
    anchor_bl: Vector,
    yaw_rad: float,
) -> bpy.types.Object:
    """Build carved granite base, segmented bamboo pole, ribs/struts & 16-sided crimson canopy."""
    rot_m = Matrix.Rotation(yaw_rad, 3, "Z")
    parasol_world_bl = anchor_bl + (rot_m @ Vector(PARASOL_LOCAL_OFFSET))

    mats = [
        m["vermilion"],      # 0 crimson oiled-paper canopy
        m["bamboo"],         # 1 pole, node joints & 16 radial ribs
        m["cedar_dark"],     # 2 runner hub, upper crown & 8 stretcher struts
        m["gold_brass"],     # 3 clamp collar & finial tip
        m["granite_stone"],  # 4 carved hexagonal stone parasol base
        m["granite_dark"],   # 5 recessed socket collar
    ]

    bm = bmesh.new()
    uv_lay = _uv_layer(bm)
    tag_lay = _tag_layer(bm)

    # 1. Carved hexagonal stepped granite parasol base (grounded at Z=0.000)
    _add_lathe(
        bm,
        [(0.165, 0.000), (0.155, 0.130), (0.056, 0.175)],
        segments=6,
        mat_idx=4,
        cap_bottom=True,
        cap_top=False,
        smooth=False,
    )
    _add_lathe(
        bm,
        [(0.056, 0.175), (0.048, 0.222)],
        segments=6,
        mat_idx=5,
        cap_bottom=False,
        cap_top=True,
        smooth=False,
    )
    # Brushed brass ferrule collar clamping the bamboo shaft
    _add_lathe(
        bm,
        [(0.034, 0.222), (0.030, 0.258)],
        segments=6,
        mat_idx=3,
        cap_bottom=False,
        cap_top=False,
        smooth=False,
    )

    # 2. Tall segmented bamboo pole + 2 raised node collars + dark-cedar runner & crown hub
    pole_faces = _add_lathe(
        bm,
        [(0.024, 0.240), (0.019, 2.225)],
        segments=6,
        mat_idx=1,
        cap_bottom=False,
        cap_top=False,
        smooth=True,
    )
    node_faces: list[bmesh.types.BMFace] = []
    for nz in (0.76, 1.30):
        nr = 0.024 - 0.005 * ((nz - 0.24) / 1.985)
        node_faces.extend(
            _add_lathe(
                bm,
                [(nr * 1.18, nz - 0.012), (nr * 1.18, nz + 0.012)],
                segments=6,
                mat_idx=1,
                cap_bottom=False,
                cap_top=False,
                smooth=True,
            )
        )
    # Cylindrical metric bamboo UV along pole & nodes
    b_sc = _PBR_UV_SCALE["Mat_JP_Bamboo_Stalk"]
    for f in [*pole_faces, *node_faces]:
        f[tag_lay] = 1
        for loop in f.loops:
            co = loop.vert.co
            u_ang = (math.atan2(co.y, co.x) + math.pi) / math.tau * 0.16 * b_sc
            loop[uv_lay].uv = (u_ang, co.z * b_sc)

    # Sliding runner hub (`rokuro`, z=1.58..1.65) + upper hub collar (z=2.17..2.22) + brass tip
    _add_lathe(
        bm,
        [(0.044, 1.580), (0.036, 1.650)],
        segments=6,
        mat_idx=2,
        cap_bottom=True,
        cap_top=False,
        smooth=False,
    )
    _add_lathe(
        bm,
        [(0.038, 2.170), (0.042, 2.220)],
        segments=6,
        mat_idx=2,
        cap_bottom=True,
        cap_top=False,
        smooth=False,
    )
    _add_lathe(
        bm,
        [(0.044, 2.222), (0.004, 2.330)],
        segments=6,
        mat_idx=3,
        cap_bottom=True,
        cap_top=True,
        smooth=False,
    )

    # 3. Dramatic 16-sided crimson oiled-paper canopy (closed manifold top sori dome + underside)
    n_sides = 16
    r_mid, r_rim = 0.36, 0.70
    z_top_apex, z_mid, z_rim = 2.230, 2.035, 1.740
    z_bot_apex = 2.205

    v_top_apex = bm.verts.new((0.0, 0.0, z_top_apex))
    v_bot_apex = bm.verts.new((0.0, 0.0, z_bot_apex))
    ring_mid: list[bmesh.types.BMVert] = []
    ring_rim: list[bmesh.types.BMVert] = []
    for k in range(n_sides):
        ang = math.tau * k / n_sides
        ca, sa = math.cos(ang), math.sin(ang)
        ring_mid.append(bm.verts.new((ca * r_mid, sa * r_mid, z_mid)))
        ring_rim.append(bm.verts.new((ca * r_rim, sa * r_rim, z_rim)))

    lac_sc = _PBR_UV_SCALE["Mat_JP_Vermilion_Lacquer"]
    canopy_faces: list[bmesh.types.BMFace] = []
    for k in range(n_sides):
        kn = (k + 1) % n_sides
        f_inner = bm.faces.new((v_top_apex, ring_mid[k], ring_mid[kn]))
        f_outer = bm.faces.new((ring_mid[k], ring_rim[k], ring_rim[kn], ring_mid[kn]))
        f_under = bm.faces.new((v_bot_apex, ring_rim[kn], ring_rim[k]))
        for f in (f_inner, f_outer, f_under):
            f.material_index = 0
            f.smooth = False  # Crisp faceted 16-gore oiled-paper umbrella creases
            f[tag_lay] = 1
            canopy_faces.append(f)

    # Metric radial UV projection across the crimson oiled-paper canopy
    for f in canopy_faces:
        for loop in f.loops:
            co = loop.vert.co
            loop[uv_lay].uv = (co.x * lac_sc, co.y * lac_sc)

    # 4. Exposed underside: 16 radial bamboo ribs aligned to canopy seams + 8 cedar struts
    for k in range(n_sides):
        ang = math.tau * k / n_sides
        ca, sa = math.cos(ang), math.sin(ang)
        # Main radial rib aligned cleanly beneath each canopy corner ridge (zero poke-through)
        rib_faces = _add_strut(
            bm,
            (ca * 0.032, sa * 0.032, 2.172),
            (ca * 0.678, sa * 0.678, 1.720),
            0.0075,
            0.0050,
            segments=3,
            mat_idx=1,
            cap_ends=False,
            smooth=False,
        )
        for rf in rib_faces:
            rf[tag_lay] = 1
            for loop in rf.loops:
                co = loop.vert.co
                loop[uv_lay].uv = (math.hypot(co.x, co.y) * b_sc, (co.z + ang * 0.1) * b_sc)

        # Alternating dark-cedar diagonal stretcher strut from sliding runner to mid-rib
        if k % 2 == 0:
            _add_strut(
                bm,
                (ca * 0.036, sa * 0.036, 1.615),
                (ca * 0.345, sa * 0.345, 1.946),
                0.0075,
                0.0065,
                segments=3,
                mat_idx=2,
                cap_ends=False,
                smooth=False,
            )

    return _finalize_mesh(
        "Detail_12_Nodate_Gasa",
        bm,
        mats,
        parent,
        location=parasol_world_bl,
        rotation_z=yaw_rad,
        sharp_angle_deg=44.0,
    )


# ---------------------------------------------------------------------------
# Hero Sculpt 2: Wooden Shogi Bench Draped with Scarlet Mosen Felt Cloth
# ---------------------------------------------------------------------------


def _build_shogi_bench(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
    anchor_bl: Vector,
    yaw_rad: float,
) -> bpy.types.Object:
    """Build 3-plank cedar Shogi tea-house bench draped with pleated scarlet mosen cloth."""
    mats = [
        m["cedar_timber"],  # 0 warm Hinoki/Sugi seat planks
        m["cedar_dark"],    # 1 mortised legs & stretcher rails
        m["vermilion"],     # 2 scarlet mosen felt cloth drape
    ]

    bm = bmesh.new()
    uv_lay = _uv_layer(bm)
    tag_lay = _tag_layer(bm)

    # 1. 4 sturdy mortised dark-cedar legs (grounded flush at Z=0.000..0.378)
    for lx in (-0.155, 0.155):
        for ly in (-0.54, 0.54):
            _add_strut(
                bm,
                (lx, ly, 0.000),
                (lx, ly, 0.378),
                0.034,
                0.034,
                segments=4,
                mat_idx=1,
                cap_ends=False,
                smooth=False,
            )

    # 2 transverse lower leg stretchers + 1 central longitudinal tie rail (ends tucked in legs)
    stretcher_spans = (
        ((-0.155, -0.54, 0.125), (0.155, -0.54, 0.125)),
        ((-0.155, 0.54, 0.125), (0.155, 0.54, 0.125)),
        ((0.0, -0.54, 0.125), (0.0, 0.54, 0.125)),
    )
    for p0, p1 in stretcher_spans:
        _add_strut(bm, p0, p1, 0.024, 0.024, segments=4, mat_idx=1, cap_ends=False, smooth=False)

    # 2. 3 warm cedar seat planks with lengthwise wood-grain UVs (L=1.34m, D=0.44m, Z_top=0.410m)
    cedar_sc = _PBR_UV_SCALE["Mat_JP_Cedar_Timber"]
    for px in (-0.148, 0.0, 0.148):
        p_faces = _add_box(bm, (0.134, 1.34, 0.032), center=(px, 0.0, 0.394), mat_idx=0)
        for f in p_faces:
            f[tag_lay] = 1
            for loop in f.loops:
                co = loop.vert.co
                # Orient wood grain cleanly along plank length (Y axis)
                loop[uv_lay].uv = (co.y * cedar_sc, (co.x + co.z) * cedar_sc)

    # 3. Draped scarlet mosen felt cloth (closed 7mm shell over middle 1.04m, flat top z=0.417m)
    y_stations = (-0.52, 0.0, 0.52)
    outer_rings: list[list[bmesh.types.BMVert]] = []
    inner_rings: list[list[bmesh.types.BMVert]] = []
    # Cross-section: front hem -> front bevel -> back bevel -> back hem
    for idx_y, py in enumerate(y_stations):
        ripple = 0.008 * math.sin(idx_y * 2.1 + 0.4)
        hem_lift = 0.010 if idx_y == 1 else 0.0
        outer_pts = [
            (-0.236 - ripple, py, 0.242 + hem_lift),
            (-0.224, py, 0.417),
            (0.224, py, 0.417),
            (0.236 + ripple, py, 0.242 + hem_lift),
        ]
        inner_pts = [
            (-0.229 - ripple, py, 0.242 + hem_lift),
            (-0.218, py, 0.410),
            (0.218, py, 0.410),
            (0.229 + ripple, py, 0.242 + hem_lift),
        ]
        outer_rings.append([bm.verts.new(p) for p in outer_pts])
        inner_rings.append([bm.verts.new(p) for p in inner_pts])

    n_prof = len(outer_rings[0])
    felt_faces: list[bmesh.types.BMFace] = []
    for yi in range(len(y_stations) - 1):
        ro0, ro1 = outer_rings[yi], outer_rings[yi + 1]
        ri0, ri1 = inner_rings[yi], inner_rings[yi + 1]
        for pi in range(n_prof - 1):
            fo = bm.faces.new((ro0[pi], ro0[pi + 1], ro1[pi + 1], ro1[pi]))
            fi = bm.faces.new((ri0[pi + 1], ri0[pi], ri1[pi], ri1[pi + 1]))
            felt_faces.extend((fo, fi))
        # Close bottom hanging front & back hems
        felt_faces.append(bm.faces.new((ro0[0], ro1[0], ri1[0], ri0[0])))
        felt_faces.append(bm.faces.new((ri0[-1], ri1[-1], ro1[-1], ro0[-1])))

    # Close left & right cloth drape ends
    for yi, flip in ((0, False), (len(y_stations) - 1, True)):
        ro, ri = outer_rings[yi], inner_rings[yi]
        for pi in range(n_prof - 1):
            quad = (ri[pi], ri[pi + 1], ro[pi + 1], ro[pi]) if not flip else (ro[pi], ro[pi + 1], ri[pi + 1], ri[pi])
            felt_faces.append(bm.faces.new(quad))

    lac_sc = _PBR_UV_SCALE["Mat_JP_Vermilion_Lacquer"]
    for ff in felt_faces:
        ff.material_index = 2
        ff.smooth = True
        ff[tag_lay] = 1
        for loop in ff.loops:
            co = loop.vert.co
            loop[uv_lay].uv = (co.y * lac_sc, (co.x - co.z) * lac_sc)

    return _finalize_mesh(
        "Detail_12_Shogi_Bench",
        bm,
        mats,
        parent,
        location=anchor_bl,
        rotation_z=yaw_rad,
        sharp_angle_deg=42.0,
    )


# ---------------------------------------------------------------------------
# Hero Sculpt 3: Lacquered Serving Tray, 2 Stoneware Cups & Hanami Dango
# ---------------------------------------------------------------------------


def _build_tea_tray_and_dango(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
    anchor_bl: Vector,
    yaw_rad: float,
) -> bpy.types.Object:
    """Build black-lacquered tray, 2 tea cups, plate & 2 three-color hanami dango skewers."""
    rot_m = Matrix.Rotation(yaw_rad, 3, "Z")
    tray_world_bl = anchor_bl + (rot_m @ Vector(TRAY_LOCAL_OFFSET))
    tray_yaw_bl = yaw_rad + math.radians(TRAY_LOCAL_YAW_DEG)

    mats = [
        m["granite_dark"],   # 0 black-lacquered serving tray
        m["cream_plaster"],  # 1 stoneware cup ceramic, wagashi plate & white dango
        m["moss_ground"],    # 2 brewed Uji green tea & matcha dango
        m["foliage_pink"],   # 3 sakura pink dango
        m["bamboo"],         # 4 bamboo skewers
    ]

    bm = bmesh.new()

    # 1. Black-lacquered serving tray (0.23m deep across bench X x 0.35m wide along bench Y)
    _add_dish(
        bm,
        (0.0, 0.0, 0.0),
        bot_half=(0.115, 0.175),
        rim_outer_half=(0.121, 0.181),
        rim_inner_half=(0.099, 0.159),
        bed_half=(0.095, 0.155),
        wall_h=0.022,
        floor_h=0.007,
        mat_idx=0,
    )

    # 2. 2 stoneware yunomi tea cups arranged on the south side (-Y) so zero occlusion occurs
    cup_positions = ((-0.026, -0.096, 0.007), (0.044, -0.044, 0.007))
    cup_prof = (
        (0.022, 0.000),
        (0.034, 0.032),
        (0.030, 0.058),
        (0.024, 0.044),
    )
    for cx, cy, cz in cup_positions:
        _add_lathe(bm, cup_prof, segments=7, center=(cx, cy, cz), mat_idx=1, cap_bottom=True, cap_top=False, smooth=True)
        # Brewed green Uji tea disc
        t_verts = [
            bm.verts.new((cx + math.cos(math.tau * s / 7) * 0.0245, cy + math.sin(math.tau * s / 7) * 0.0245, cz + 0.045))
            for s in range(7)
        ]
        tf = bm.faces.new(t_verts)
        tf.material_index = 2
        tf.smooth = False

    # 3. Small chamfered ceramic wagashi plate placed clearly on the north side (+Y)
    px_c, py_c, pz_c = -0.004, 0.060, 0.007
    pw, pd = 0.058, 0.068
    _add_dish(
        bm,
        (px_c, py_c, pz_c),
        bot_half=(pw * 0.86, pd * 0.86),
        rim_outer_half=(pw, pd),
        rim_inner_half=(pw * 0.82, pd * 0.82),
        bed_half=(pw * 0.82, pd * 0.82),
        wall_h=0.011,
        floor_h=0.006,
        mat_idx=1,
    )

    # 4. 2 three-color hanami dango skewers fanned on the ceramic plate (Pink, Cream, Matcha)
    skewer_specs = (
        (px_c - 0.014, py_c + 0.014, pz_c + 0.020, math.radians(108.0)),
        (px_c + 0.016, py_c - 0.012, pz_c + 0.020, math.radians(134.0)),
    )
    dango_offsets_and_mats = (
        (-0.028, 3),  # Sakura pink
        (0.000, 1),   # Mochi white
        (0.028, 2),   # Uji matcha green
    )
    for sx, sy, sz, sang in skewer_specs:
        dir_v = Vector((math.cos(sang), math.sin(sang), 0.0))
        # Slim bamboo skewer stick extending out the handle side (+dir_v)
        _add_strut(
            bm,
            Vector((sx, sy, sz)) - dir_v * 0.042,
            Vector((sx, sy, sz)) + dir_v * 0.068,
            0.0026,
            0.0022,
            segments=3,
            mat_idx=4,
            cap_ends=True,
            smooth=False,
        )
        # 3 plump mochi spheres
        for d_off, d_mat in dango_offsets_and_mats:
            ctr = Vector((sx, sy, sz)) + dir_v * d_off
            ret = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0)
            verts = ret["verts"]
            for v in verts:
                v.co.x *= 0.0155
                v.co.y *= 0.0155
                v.co.z *= 0.0135
                v.co += ctr
            for f in {f for v in verts for f in v.link_faces}:
                f.material_index = d_mat
                f.smooth = True

    return _finalize_mesh(
        "Detail_12_Tea_Tray_Dango",
        bm,
        mats,
        parent,
        location=tray_world_bl,
        rotation_z=tray_yaw_bl,
        sharp_angle_deg=44.0,
    )


# ---------------------------------------------------------------------------
# Public Contract Entry Point
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict | None,
    groups: dict[str, Any],
    mats: dict[str, Any] | None = None,
) -> list[bpy.types.Object]:
    """Build Detail 12 (Kyoto Nodate-gasa, Shogi Bench & Hanami Dango) under Japan_Static."""
    del layout  # Spatial coordinates pinned to audited clear east viewing margin
    parent = _ensure_static_group(groups)

    resolved = {
        "vermilion": _resolve_material("Mat_JP_Vermilion_Lacquer", mats),
        "bamboo": _resolve_material("Mat_JP_Bamboo_Stalk", mats),
        "cedar_dark": _resolve_material("Mat_JP_Cedar_Dark_Tex", mats),
        "cedar_timber": _resolve_material("Mat_JP_Cedar_Timber", mats),
        "gold_brass": _resolve_material("Mat_JP_Gold_Brass", mats),
        "granite_stone": _resolve_material("Mat_JP_Granite_Stone", mats),
        "granite_dark": _resolve_material("Mat_JP_Granite_Dark", mats),
        "cream_plaster": _resolve_material("Mat_JP_Cream_Plaster", mats),
        "foliage_pink": _resolve_material("Mat_JP_Foliage_Pink", mats),
        "moss_ground": _resolve_material("Mat_JP_Moss_Ground", mats),
    }

    anchor_bl = _three_to_blender(BENCH_CENTER_THREE)
    yaw_rad = math.radians(VIGNETTE_YAW_DEG)

    parasol_obj = _build_nodate_gasa(parent, resolved, anchor_bl, yaw_rad)
    bench_obj = _build_shogi_bench(parent, resolved, anchor_bl, yaw_rad)
    tray_obj = _build_tea_tray_and_dango(parent, resolved, anchor_bl, yaw_rad)
    return [parasol_obj, bench_obj, tray_obj]


# ---------------------------------------------------------------------------
# Standalone Blender Verification (`blender --background --factory-startup`)
# ---------------------------------------------------------------------------


def _count_tris(obj: bpy.types.Object) -> int:
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _world_bbox_three(objs: Sequence[bpy.types.Object]) -> tuple[list[float], list[float]]:
    pts: list[tuple[float, float, float]] = []
    for obj in objs:
        mw = obj.matrix_world
        for v in obj.data.vertices:
            wp = mw @ v.co
            pts.append((wp.x, wp.z, -wp.y))  # Blender -> Three.js (x, y, z)
    return (
        [min(p[0] for p in pts), min(p[1] for p in pts), min(p[2] for p in pts)],
        [max(p[0] for p in pts), max(p[1] for p in pts), max(p[2] for p in pts)],
    )


def _run_standalone_verification() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    static_empty = bpy.data.objects.new("Japan_Static", None)
    static_empty.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(static_empty)

    objs = build_detail({}, {"Japan_Static": static_empty}, None)
    bpy.context.view_layer.update()

    total_tris = 0
    for obj in objs:
        assert obj.name.startswith("Detail_12_"), f"Unexpected name: {obj.name}"
        assert obj.parent is static_empty, f"{obj.name} not parented to Japan_Static"
        assert len(obj.data.uv_layers) >= 1 and obj.data.uv_layers[0].name == "UVMap", f"{obj.name} missing UVMap"
        tris = _count_tris(obj)
        total_tris += tris
        print(f"  - {obj.name:28s}: {tris:4d} tris | mats={[m.name for m in obj.data.materials]}")

    # Verify lean Principled BSDF materials (Coat=0, Sheen=0, Specular=0.5)
    for mat in bpy.data.materials:
        if mat.node_tree is None:
            continue
        for node in mat.node_tree.nodes:
            if node.type == "BSDF_PRINCIPLED":
                assert node.inputs["Coat Weight"].default_value <= 1e-5
                assert node.inputs["Sheen Weight"].default_value <= 1e-5
                assert abs(node.inputs["Specular IOR Level"].default_value - 0.5) <= 1e-5

    bmin_t, bmax_t = _world_bbox_three(objs)
    assert 450 <= total_tris <= 800, f"Tri count {total_tris} outside [450..800]"
    assert abs(bmin_t[1]) <= 1e-4, f"Not grounded at Y_three=0 (Z_bl=0): {bmin_t[1]:.5f}"
    assert bmin_t[0] > 8.08, f"Cabin cutout violation: minX={bmin_t[0]:.3f}"

    print(
        f"[detail_12_zen_bench] VERIFIED OK | total_tris={total_tris} | "
        f"bbox_three_min=({bmin_t[0]:.3f}, {bmin_t[1]:.3f}, {bmin_t[2]:.3f}) | "
        f"bbox_three_max=({bmax_t[0]:.3f}, {bmax_t[1]:.3f}, {bmax_t[2]:.3f})"
    )


if __name__ == "__main__":
    _run_standalone_verification()
