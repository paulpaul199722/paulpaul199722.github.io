#!/usr/bin/env python3
"""Blender 5.3 Detail Sculptor 05: South Map Plaza & Approach Craft.

Creates 4 non-overlapping static architectural craft assemblies under `Japan_Static`
within the South Torii & Map Signboard Plaza (`X[-10..7], Z[8.5..16.0]` Three.js):

1. `Detail_05_Fingerpost`: Carved cedar Kyoto directional fingerpost (`michishirube`)
   at Three.js `(1.52, 0.0, 12.32)` with octagonal granite collar base, chamfered
   dark-cedar post, 3 staggered bevelled arrow arms pointing toward 茶室 (East +16°),
   稻荷 (NE +62°), and 秘湯 (NW +136°), and a peaked Kawara tile hat.
2. `Detail_05_Dosojin_Milestone`: Weathered carved granite sanctuary milestone obelisk
   (`dōsojin` marker) near the Torii entrance at Three.js `(-6.90, 0.0, 14.40)` with
   bevelled `kasa` cap, recessed front carved stele niche, and mossy base stone.
3. `Detail_05_Signboard_Drip_Trough`: Chiseled dark-granite `ama-ochi` pebble-filled
   drip trough tucked cleanly beneath `Enrich_Map_Signboard`'s front eaves
   (`(-0.72, 0.0, 12.85)`, `-10°` yaw).
4. `Detail_05_SW_Bamboo_Border`: Two curved horizontal half-round split-bamboo path
   border rails (`wari-dake`) with bamboo stakes and dark hemp lashings framing the
   South-West moss bank (`X[-9.9..-7.4], Z[11.2..14.0]` Three.js).

Coordinate contract:
  Canonical Three.js (+X right, +Y up, +Z front) -> Blender (+X right, +Y back/-Z, +Z up):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list:
"""

from __future__ import annotations

import math
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Constants
# ---------------------------------------------------------------------------

_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Bamboo_Stalk": 0.70,
}

# Material specs: (canonical_name, alias_keys, fallback_hex, roughness, metallic)
_MATERIAL_SPECS: dict[str, tuple[str, tuple[str, ...], str, float, float]] = {
    "cedar_timber": (
        "Mat_JP_Cedar_Timber",
        ("cedar_timber", "hinoki"),
        "#b88a58",
        0.66,
        0.0,
    ),
    "cedar_dark": (
        "Mat_JP_Cedar_Dark_Tex",
        ("cedar_dark_tex", "cedar_dark"),
        "#3a2d24",
        0.66,
        0.0,
    ),
    "kawara": (
        "Mat_JP_Kawara_Roof",
        ("kawara_roof", "kawara"),
        "#232730",
        0.36,
        0.14,
    ),
    "granite_stone": (
        "Mat_JP_Granite_Stone",
        ("granite_stone", "stone_mossy"),
        "#6e736e",
        0.78,
        0.02,
    ),
    "granite_dark": (
        "Mat_JP_Granite_Dark",
        ("granite_dark", "basalt_dark"),
        "#353940",
        0.78,
        0.02,
    ),
    "bamboo_stalk": (
        "Mat_JP_Bamboo_Stalk",
        ("bamboo_stalk", "bamboo_green", "bamboo_dry"),
        "#4c743d",
        0.48,
        0.0,
    ),
    "moss_ground": (
        "Mat_JP_Moss_Ground",
        ("moss_ground",),
        "#436634",
        0.90,
        0.0,
    ),
}

# Signboard defaults matching Enrich_Map_Signboard in build_japan_enrichment.py
_DEFAULT_SIGNBOARD_POS_THREE = (-0.72, 0.0, 12.85)
_DEFAULT_SIGNBOARD_YAW_RAD = math.radians(-10.0)


def three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert canonical Three.js (x, y, z) -> Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        float(alpha),
    )


def _create_lean_fallback_material(
    name: str,
    hex_color: str,
    roughness: float,
    metallic: float = 0.0,
) -> bpy.types.Material:
    """Create a lean Principled BSDF fallback (Coat=0, Sheen=0, Specular IOR=0.5)."""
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
    mat.diffuse_color = rgba
    return mat


def _resolve_materials(mats: dict[str, bpy.types.Material] | None) -> dict[str, bpy.types.Material]:
    """Reuse canonical sanctuary materials by name or alias, with lean PBR fallbacks."""
    passed = mats if isinstance(mats, dict) else {}
    resolved: dict[str, bpy.types.Material] = {}
    for key, (mat_name, aliases, hex_col, rough, metal) in _MATERIAL_SPECS.items():
        found = passed.get(mat_name) or bpy.data.materials.get(mat_name)
        if found is None:
            for alias in aliases:
                cand = passed.get(alias)
                if cand is not None:
                    found = cand
                    break
        if found is None:
            found = _create_lean_fallback_material(mat_name, hex_col, rough, metal)
        resolved[key] = found
    return resolved


# ---------------------------------------------------------------------------
# Low-Level Watertight BMesh & Metric UV0 Helpers
# ---------------------------------------------------------------------------


def _ensure_uv_layer(bm: bmesh.types.BMesh):
    layer = bm.loops.layers.uv.get("UVMap")
    if layer is None:
        layer = bm.loops.layers.uv.new("UVMap")
    return layer


def _ensure_explicit_tag_layer(bm: bmesh.types.BMesh):
    layer = bm.faces.layers.int.get("_explicit_uv")
    if layer is None:
        layer = bm.faces.layers.int.new("_explicit_uv")
    return layer


def _add_loft_ring_solid(
    bm: bmesh.types.BMesh,
    rings: Sequence[Sequence[Vector]],
    *,
    mat_idx: int = 0,
    cap_bottom: bool = True,
    cap_top: bool = True,
) -> list[bmesh.types.BMFace]:
    """Build a closed manifold lofted solid from ordered cross-section rings."""
    bm_rings = [[bm.verts.new(pt) for pt in ring] for ring in rings]
    n_seg = len(bm_rings[0])
    faces: list[bmesh.types.BMFace] = []
    for r_i in range(len(bm_rings) - 1):
        ra, rb = bm_rings[r_i], bm_rings[r_i + 1]
        for k in range(n_seg):
            kn = (k + 1) % n_seg
            f = bm.faces.new((ra[k], ra[kn], rb[kn], rb[k]))
            f.material_index = mat_idx
            faces.append(f)
    if cap_bottom:
        f_bot = bm.faces.new(tuple(reversed(bm_rings[0])))
        f_bot.material_index = mat_idx
        faces.append(f_bot)
    if cap_top:
        f_top = bm.faces.new(tuple(bm_rings[-1]))
        f_top.material_index = mat_idx
        faces.append(f_top)
    return faces


def _add_prism_tapered(
    bm: bmesh.types.BMesh,
    bot_pts_xy: Sequence[tuple[float, float]],
    top_pts_xy: Sequence[tuple[float, float]],
    z0: float,
    z1: float,
    *,
    center_xy: tuple[float, float] = (0.0, 0.0),
    rot_z: float = 0.0,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Extrude a closed polygon prism from z0 to z1 with independent top/bottom profiles."""
    cx, cy = center_xy
    xf = Matrix.Translation(Vector((cx, cy, 0.0))) @ Matrix.Rotation(rot_z, 4, "Z")
    r_bot = [xf @ Vector((px, py, z0)) for px, py in bot_pts_xy]
    r_top = [xf @ Vector((px, py, z1)) for px, py in top_pts_xy]
    return _add_loft_ring_solid(bm, [r_bot, r_top], mat_idx=mat_idx)


def _chamfer_rect_pts(half_x: float, half_y: float, chamfer: float) -> list[tuple[float, float]]:
    """Return 8 CCW points of a chamfered rectangle in XY."""
    c = min(chamfer, half_x * 0.45, half_y * 0.45)
    hx, hy = half_x, half_y
    return [
        (hx - c, -hy),
        (hx, -hy + c),
        (hx, hy - c),
        (hx - c, hy),
        (-hx + c, hy),
        (-hx, hy - c),
        (-hx, -hy + c),
        (-hx + c, -hy),
    ]


def _regular_poly_pts(radius_x: float, radius_y: float, sides: int, phase: float = 0.0) -> list[tuple[float, float]]:
    return [
        (
            math.cos(phase + math.tau * i / sides) * radius_x,
            math.sin(phase + math.tau * i / sides) * radius_y,
        )
        for i in range(sides)
    ]


def _add_box_solid(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    *,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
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
    return faces


def _ensure_all_manifold_normals_outward(bm: bmesh.types.BMesh) -> None:
    """Recalculate outward normals and verify each closed shell has positive signed volume."""
    bm.normal_update()
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()

    # Double-check each connected component using signed tetrahedral volume
    visited: set[int] = set()
    bm.faces.ensure_lookup_table()
    for seed_f in bm.faces:
        if seed_f.index in visited:
            continue
        comp_faces: list[bmesh.types.BMFace] = []
        stack = [seed_f]
        visited.add(seed_f.index)
        while stack:
            f = stack.pop()
            comp_faces.append(f)
            for e in f.edges:
                for lf in e.link_faces:
                    if lf.index not in visited:
                        visited.add(lf.index)
                        stack.append(lf)
        vol6 = 0.0
        for f in comp_faces:
            vs = [v.co for v in f.verts]
            for i in range(1, len(vs) - 1):
                vol6 += vs[0].dot(vs[i].cross(vs[i + 1]))
        if vol6 < 0.0:
            for f in comp_faces:
                f.normal_flip()
    bm.normal_update()


def _apply_box_uv_untagged(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    default_scale: float = 0.70,
) -> None:
    """Assign world-scale metric box UVs to faces without `_explicit_uv` tags."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    mat_scales = [
        _PBR_UV_SCALE.get(m.name if m is not None else "", default_scale)
        for m in materials
    ]
    for f in bm.faces:
        if tag_layer is not None and f[tag_layer] == 1:
            continue
        sc = mat_scales[f.material_index] if (0 <= f.material_index < len(mat_scales)) else default_scale
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            v = loop.vert.co
            if nz >= nx and nz >= ny:
                loop[uv_layer].uv = (v.x * sc, v.y * sc)
            elif nx >= ny:
                loop[uv_layer].uv = (v.y * sc, v.z * sc)
            else:
                loop[uv_layer].uv = (v.x * sc, v.z * sc)


def _finalize_detail_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    location: Vector | tuple[float, float, float] = (0.0, 0.0, 0.0),
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
    sharp_angle_deg: float = 46.0,
) -> bpy.types.Object:
    """Finalize detail mesh with outward normals, metric UVMap, zero COLOR_0, and clean parenting."""
    _ensure_all_manifold_normals_outward(bm)
    _apply_box_uv_untagged(bm, materials, default_scale=0.70)

    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    if tag_layer is not None:
        bm.faces.layers.int.remove(tag_layer)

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

    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[0])

    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    obj.rotation_euler = Euler(rotation, "XYZ")

    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# Piece 1: Detail_05_Fingerpost (Kyoto Carved Cedar Michishirube)
# ---------------------------------------------------------------------------


def _add_bevelled_arrow_arm(
    bm: bmesh.types.BMesh,
    *,
    arm_z: float,
    yaw_rad: float,
    length: float,
    blade_h: float,
    mat_blade_idx: int,
    mat_collar_idx: int,
) -> None:
    """Add a mortised dark-cedar post collar + double-bevelled warm-cedar directional arrow arm."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_tag_layer(bm)

    # Dark-cedar mounting collar hugging the 0.114m post cleanly
    _add_box_solid(
        bm,
        (0.132, 0.132, blade_h + 0.016),
        center=(0.0, 0.0, arm_z),
        rot=(0.0, 0.0, yaw_rad),
        mat_idx=mat_collar_idx,
    )

    # 5-point arrow silhouette in arm local (x_along, z_up)
    x0 = -0.025
    x_sh = length - 0.145
    x_tip = length
    hh = blade_h * 0.5
    outer_xz = [
        (x0, -hh),
        (x_sh, -hh),
        (x_tip, 0.0),
        (x_sh, hh),
        (x0, hh),
    ]
    bev = 0.008
    # Slightly inset inner plateau for crisp chamfered top/bottom/tip edges
    cx_m = 0.5 * (x0 + x_sh)
    inner_xz = [
        (x0 + bev * 0.5, -hh + bev),
        (x_sh - bev * 0.4, -hh + bev),
        (x_tip - bev * 1.8, 0.0),
        (x_sh - bev * 0.4, hh - bev),
        (x0 + bev * 0.5, hh - bev),
    ]

    y_out = 0.021
    xf = Matrix.Translation(Vector((0.0, 0.0, arm_z))) @ Matrix.Rotation(yaw_rad, 4, "Z")

    # 3-ring double-bevelled blade: crisp chamfered front/back plateaus meeting along a bevelled edge ridge
    rings_local = [
        [Vector((px, -y_out, pz)) for px, pz in inner_xz],
        [Vector((px, 0.0, pz)) for px, pz in outer_xz],
        [Vector((px, +y_out, pz)) for px, pz in inner_xz],
    ]
    rings_world = [[xf @ p for p in ring] for ring in rings_local]
    faces = _add_loft_ring_solid(bm, rings_world, mat_idx=mat_blade_idx, cap_bottom=True, cap_top=True)

    # Assign wood-grain-aligned metric UVs along arrow length (local X) & height (local Z)
    xf_inv = xf.inverted()
    sc = 0.75
    for f in faces:
        f[tag_layer] = 1
        local_n = (xf_inv.to_3x3() @ f.normal).normalized()
        for loop in f.loops:
            lp = xf_inv @ loop.vert.co
            if abs(local_n.y) >= abs(local_n.z):
                loop[uv_layer].uv = ((lp.x - cx_m) * sc, lp.z * sc)
            else:
                loop[uv_layer].uv = ((lp.x - cx_m) * sc, lp.y * sc)


def _add_peaked_kawara_hat(
    bm: bmesh.types.BMesh,
    *,
    eave_z: float,
    ridge_z: float,
    width_x: float,
    depth_y: float,
    mat_kawara_idx: int,
    mat_cedar_idx: int,
) -> None:
    """Sculpt a tiny curved gabled Kawara tile hat with cedar soffit & crest ridge."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_tag_layer(bm)

    hx = width_x * 0.5
    hy = depth_y * 0.5
    xs_u = (-1.0, 0.0, 1.0)
    ys_v = (-1.0, 0.0, 1.0)

    def _roof_pt(u: float, v: float, dz: float) -> Vector:
        av = abs(v)
        au = abs(u)
        slope_z = ridge_z - (ridge_z - eave_z) * (av ** 0.90)
        sori = 0.022 * (au ** 2.0) * (av ** 1.2)
        return Vector((u * hx, v * hy, slope_z + sori + dz))

    # Closed gabled Kawara shell (top tile surface + under-eave thickness)
    thick_half = 0.018
    sec_verts: list[list[bmesh.types.BMVert]] = []
    for u in xs_u:
        top_row = [bm.verts.new(_roof_pt(u, v, thick_half)) for v in ys_v]
        bot_row = [bm.verts.new(_roof_pt(u, v, -thick_half)) for v in reversed(ys_v)]
        sec_verts.append(top_row + bot_row)

    n_ring = len(sec_verts[0])
    roof_faces: list[bmesh.types.BMFace] = []
    for i in range(len(sec_verts) - 1):
        ra, rb = sec_verts[i], sec_verts[i + 1]
        for k in range(n_ring):
            kn = (k + 1) % n_ring
            f = bm.faces.new((ra[k], ra[kn], rb[kn], rb[k]))
            # Bottom soffit faces (indices 3, 4 in 6-vert closed ring) get cedar; top/edges get kawara
            f.material_index = mat_cedar_idx if k in (3, 4) else mat_kawara_idx
            roof_faces.append(f)

    f_start = bm.faces.new(tuple(reversed(sec_verts[0])))
    f_start.material_index = mat_kawara_idx
    f_end = bm.faces.new(tuple(sec_verts[-1]))
    f_end.material_index = mat_kawara_idx
    roof_faces.extend((f_start, f_end))

    slope_ratio = math.hypot(hy, max(0.04, ridge_z - eave_z)) / max(hy, 1e-4)
    for f in roof_faces:
        if f.material_index == mat_kawara_idx:
            f[tag_layer] = 1
            for loop in f.loops:
                co = loop.vert.co
                u_m = co.x
                v_m = max(0.0, hy - abs(co.y)) * slope_ratio
                loop[uv_layer].uv = (u_m * 0.90, v_m * 0.90)

    # Central Kawara crest ridge tile (`ōmune`)
    _add_box_solid(
        bm,
        (width_x + 0.025, 0.056, 0.044),
        center=(0.0, 0.0, ridge_z + 0.026),
        mat_idx=mat_kawara_idx,
    )


def _build_fingerpost(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build `Detail_05_Fingerpost` at Three.js (1.52, 0.0, 12.32), clear of boulder (X<=1.14)."""
    pos_bl = three_to_blender((1.52, 0.0, 12.32))
    bm = bmesh.new()
    mats_list = [m["cedar_timber"], m["cedar_dark"], m["kawara"], m["granite_stone"]]
    # 0=cedar_timber, 1=cedar_dark, 2=kawara, 3=granite_stone

    # 1. Grounded octagonal carved granite collar base (`nemaki` + bevel plinth, z=-0.02..+0.25)
    phase8 = math.pi / 8.0
    base_rings = [
        [Vector((px, py, -0.020)) for px, py in _regular_poly_pts(0.165, 0.165, 8, phase8)],
        [Vector((px, py, 0.065)) for px, py in _regular_poly_pts(0.150, 0.150, 8, phase8)],
        [Vector((px, py, 0.245)) for px, py in _regular_poly_pts(0.095, 0.095, 8, phase8)],
    ]
    _add_loft_ring_solid(bm, base_rings, mat_idx=3)

    # 2. Chamfered square dark-cedar main post (z=0.23..1.74)
    post_pts = _chamfer_rect_pts(0.057, 0.057, 0.013)
    _add_prism_tapered(bm, post_pts, post_pts, 0.23, 1.74, mat_idx=1)

    # 3. 3 staggered bevelled arrow arms pointing toward 茶室 (E), 稻荷 (NE), 秘湯 (NW)
    # In Blender XY: +X=East (0°), +Y=North/-Z_three (+90°), -X=West (180°)
    arm_specs = [
        (1.48, math.radians(48.0), 0.43, 0.088),   # Top: Inari Shrine (NE)
        (1.29, math.radians(14.0), 0.45, 0.090),   # Mid: Tea Pavilion (East)
        (1.10, math.radians(136.0), 0.41, 0.088),  # Low: Yuzu Onsen (NW)
    ]
    for az, yaw_rad, alen, ah in arm_specs:
        _add_bevelled_arrow_arm(
            bm,
            arm_z=az,
            yaw_rad=yaw_rad,
            length=alen,
            blade_h=ah,
            mat_blade_idx=0,
            mat_collar_idx=1,
        )

    # 4. Tiny peaked Kawara tile hat crowning the fingerpost (z=1.70..1.89)
    _add_peaked_kawara_hat(
        bm,
        eave_z=1.70,
        ridge_z=1.85,
        width_x=0.38,
        depth_y=0.34,
        mat_kawara_idx=2,
        mat_cedar_idx=0,
    )

    return _finalize_detail_mesh(
        bm,
        "Detail_05_Fingerpost",
        mats_list,
        parent,
        location=pos_bl,
        sharp_angle_deg=44.0,
    )


# ---------------------------------------------------------------------------
# Piece 2: Detail_05_Dosojin_Milestone (Weathered Granite Sanctuary Obelisk)
# ---------------------------------------------------------------------------


def _build_dosojin_milestone(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build `Detail_05_Dosojin_Milestone` at Three.js (-6.90, 0.0, 14.40) facing Torii path."""
    pos_bl = three_to_blender((-6.90, 0.0, 14.40))
    # Rotate +26° around Blender +Z so front (-Y_local) faces SE toward Torii entrance path
    rot_z = math.radians(26.0)
    bm = bmesh.new()
    mats_list = [m["granite_stone"], m["granite_dark"], m["moss_ground"]]
    # 0=granite_stone, 1=granite_dark, 2=moss_ground

    # 1. Faceted weathered granite base boulder (6-sided cleaved rock, z=-0.025..+0.185)
    base_angles = [0.10, 1.12, 2.08, 3.22, 4.18, 5.26]
    base_radii = [0.275, 0.245, 0.285, 0.255, 0.265, 0.240]
    rock_rings = [
        [
            Vector((math.cos(a) * r * 1.06, math.sin(a) * r * 0.92, -0.025))
            for a, r in zip(base_angles, base_radii)
        ],
        [
            Vector((math.cos(a) * r * 1.02, math.sin(a) * r * 0.90, 0.085))
            for a, r in zip(base_angles, base_radii)
        ],
        [
            Vector((math.cos(a) * r * 0.72, math.sin(a) * r * 0.66, 0.185))
            for a, r in zip(base_angles, base_radii)
        ],
    ]
    _add_loft_ring_solid(bm, rock_rings, mat_idx=1)

    # Conformal mossy cushion draping softly over the visible side-front shoulder of the base stone
    moss_pts_bot = _regular_poly_pts(0.195, 0.145, 5, phase=0.25)
    moss_pts_top = _regular_poly_pts(0.145, 0.105, 5, phase=0.25)
    _add_prism_tapered(
        bm,
        moss_pts_bot,
        moss_pts_top,
        0.090,
        0.172,
        center_xy=(-0.095, -0.025),
        rot_z=0.55,
        mat_idx=2,
    )

    # 2. Tapering chamfered granite obelisk shaft (z=0.17..0.93)
    shaft_bot = _chamfer_rect_pts(0.106, 0.088, 0.018)
    shaft_top = _chamfer_rect_pts(0.084, 0.070, 0.015)
    _add_prism_tapered(bm, shaft_bot, shaft_top, 0.17, 0.93, mat_idx=0)

    # Carved front stele framing tablet + weathered Dōsojin figure boss on -Y face
    _add_box_solid(
        bm,
        (0.118, 0.022, 0.46),
        center=(0.0, -0.078, 0.56),
        rot=(math.radians(1.6), 0.0, 0.0),
        mat_idx=1,
    )
    _add_box_solid(
        bm,
        (0.078, 0.022, 0.36),
        center=(0.0, -0.088, 0.56),
        rot=(math.radians(1.6), 0.0, 0.0),
        mat_idx=0,
    )

    # 3. Bevelled tiered square granite `kasa` cap + carved stone finial (z=0.92..1.16)
    def _rect4(hx: float, hy: float) -> list[tuple[float, float]]:
        return [(-hx, -hy), (hx, -hy), (hx, hy), (-hx, hy)]

    cap_rings = [
        [Vector((px, py, 0.92)) for px, py in _rect4(0.098, 0.084)],
        [Vector((px, py, 0.96)) for px, py in _rect4(0.148, 0.128)],
        [Vector((px, py, 1.00)) for px, py in _rect4(0.140, 0.120)],
        [Vector((px, py, 1.09)) for px, py in _rect4(0.052, 0.044)],
    ]
    _add_loft_ring_solid(bm, cap_rings, mat_idx=1)

    # Small weathered stone `hōju` crown knob
    knob_bot = _regular_poly_pts(0.036, 0.032, 5)
    knob_top = _regular_poly_pts(0.012, 0.010, 5)
    _add_prism_tapered(bm, knob_bot, knob_top, 1.085, 1.155, mat_idx=0)

    return _finalize_detail_mesh(
        bm,
        "Detail_05_Dosojin_Milestone",
        mats_list,
        parent,
        location=pos_bl,
        rotation=(0.0, 0.0, rot_z),
        sharp_angle_deg=44.0,
    )


# ---------------------------------------------------------------------------
# Piece 3: Detail_05_Signboard_Drip_Trough (Pebble-Filled Granite Eave Trough)
# ---------------------------------------------------------------------------


def _resolve_signboard_pose() -> tuple[Vector, float]:
    """Match existing Enrich_Map_Signboard_Frame pose if present, else canonical spec."""
    existing = bpy.data.objects.get("Enrich_Map_Signboard_Frame")
    if existing is not None:
        return Vector(existing.location), float(existing.rotation_euler.z)
    return three_to_blender(_DEFAULT_SIGNBOARD_POS_THREE), _DEFAULT_SIGNBOARD_YAW_RAD


def _add_rounded_river_pebble(
    bm: bmesh.types.BMesh,
    center: tuple[float, float, float],
    rx: float,
    ry: float,
    rz: float,
    yaw: float,
    tilt_x: float,
    mat_idx: int,
) -> None:
    """Build a watertight 12-tri smooth-shaded flattened river cobble."""
    xf = Matrix.Translation(Vector(center)) @ Euler((tilt_x, 0.0, yaw), "XYZ").to_matrix().to_4x4()
    bot = [
        xf @ Vector((rx, 0.0, -rz * 0.45)),
        xf @ Vector((0.0, ry, -rz * 0.45)),
        xf @ Vector((-rx * 0.92, 0.0, -rz * 0.45)),
        xf @ Vector((0.0, -ry * 0.94, -rz * 0.45)),
    ]
    top = [
        xf @ Vector((rx * 0.56, 0.0, rz * 0.72)),
        xf @ Vector((0.0, ry * 0.54, rz * 0.78)),
        xf @ Vector((-rx * 0.52, 0.0, rz * 0.70)),
        xf @ Vector((0.0, -ry * 0.56, rz * 0.75)),
    ]
    _add_loft_ring_solid(bm, [bot, top], mat_idx=mat_idx)


def _build_signboard_drip_trough(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build `Detail_05_Signboard_Drip_Trough` tucked neatly beneath Enrich_Map_Signboard front eaves."""
    pos_bl, rot_z = _resolve_signboard_pose()
    bm = bmesh.new()
    mats_list = [m["granite_dark"], m["granite_stone"]]
    # 0=granite_dark, 1=granite_stone

    # Placed in signboard local coords under front eave drip line (y=-0.38):
    # y in [-0.415 .. -0.145] clears post footings (y in [-0.12..+0.12]) by 2.5cm!
    # x in [-0.72 .. +0.72] (1.44m wide) aligns under 1.56m eaves and stays >11cm clear of East boulder.
    x_out, y_front, y_back = 0.72, -0.415, -0.145
    wall_t = 0.044
    x_in = x_out - wall_t
    y_in_f = y_front + wall_t
    y_in_b = y_back - wall_t

    # 1. Hollow beveled dark-granite trough curb frame (watertight rectangular loop, 0 internal overlap)
    # Build 4 outer/inner closed ring prism vertices by bridging outer and inner walls cleanly:
    z_bot = -0.015
    z_top = 0.062
    bev = 0.008
    outer_bot = [(-x_out, y_front), (x_out, y_front), (x_out, y_back), (-x_out, y_back)]
    outer_top = [
        (-x_out + bev, y_front + bev),
        (x_out - bev, y_front + bev),
        (x_out - bev, y_back - bev),
        (-x_out + bev, y_back - bev),
    ]
    inner_top = [
        (-x_in - bev, y_in_f - bev),
        (x_in + bev, y_in_f - bev),
        (x_in + bev, y_in_b + bev),
        (-x_in - bev, y_in_b + bev),
    ]
    inner_bot = [(-x_in, y_in_f), (x_in, y_in_f), (x_in, y_in_b), (-x_in, y_in_b)]

    ob = [bm.verts.new((px, py, z_bot)) for px, py in outer_bot]
    ot = [bm.verts.new((px, py, z_top)) for px, py in outer_top]
    it = [bm.verts.new((px, py, z_top)) for px, py in inner_top]
    ib = [bm.verts.new((px, py, z_bot)) for px, py in inner_bot]

    for k in range(4):
        kn = (k + 1) % 4
        bm.faces.new((ob[k], ob[kn], ot[kn], ot[k])).material_index = 0
        bm.faces.new((ot[k], ot[kn], it[kn], it[k])).material_index = 0
        bm.faces.new((it[k], it[kn], ib[kn], ib[k])).material_index = 0
        bm.faces.new((ib[k], ib[kn], ob[kn], ob[k])).material_index = 0

    # Recessed dark granite gravel bed floor sitting cleanly above moss micro-swell (z=0.018)
    _add_box_solid(
        bm,
        (x_in * 2.0 + 0.004, (y_in_b - y_in_f) + 0.004, 0.030),
        center=(0.0, 0.5 * (y_in_f + y_in_b), 0.003),
        mat_idx=0,
    )

    # 2. 11 smooth rounded Kyoto river cobbles nestled richly inside the dark drainage bed
    y_mid = 0.5 * (y_in_f + y_in_b)
    pebble_specs = [
        (-0.58, y_mid - 0.022, 0.034, 0.078, 0.058, 0.030, 0.25, 0.06, 1),
        (-0.46, y_mid + 0.024, 0.035, 0.072, 0.054, 0.029, -0.45, -0.05, 0),
        (-0.34, y_mid - 0.018, 0.034, 0.082, 0.056, 0.030, 0.12, 0.04, 1),
        (-0.22, y_mid + 0.022, 0.035, 0.074, 0.054, 0.031, 0.65, -0.06, 1),
        (-0.10, y_mid - 0.020, 0.035, 0.076, 0.055, 0.029, -0.32, 0.05, 0),
        (0.02,  y_mid + 0.018, 0.036, 0.084, 0.058, 0.032, 0.22, 0.04, 1),
        (0.14,  y_mid - 0.022, 0.034, 0.074, 0.054, 0.029, -0.50, -0.04, 1),
        (0.25,  y_mid + 0.022, 0.035, 0.078, 0.056, 0.030, 0.40, 0.05, 0),
        (0.37,  y_mid - 0.018, 0.035, 0.080, 0.054, 0.030, -0.25, 0.06, 1),
        (0.49,  y_mid + 0.020, 0.034, 0.074, 0.052, 0.029, 0.30, -0.05, 1),
        (0.59,  y_mid - 0.014, 0.034, 0.072, 0.054, 0.029, -0.18, 0.04, 0),
    ]
    for px, py, pz, rx, ry, rz, yaw, tilt_x, midx in pebble_specs:
        _add_rounded_river_pebble(bm, (px, py, pz), rx, ry, rz, yaw, tilt_x, midx)

    return _finalize_detail_mesh(
        bm,
        "Detail_05_Signboard_Drip_Trough",
        mats_list,
        parent,
        location=pos_bl,
        rotation=(0.0, 0.0, rot_z),
        sharp_angle_deg=48.0,
    )


# ---------------------------------------------------------------------------
# Piece 4: Detail_05_SW_Bamboo_Border (Curved Split-Bamboo Path Border Rails)
# ---------------------------------------------------------------------------


def _eval_catmull_rom(pts: Sequence[Vector], t: float) -> Vector:
    """Evaluate a smooth 3D Catmull-Rom spline through control points for t in [0, 1]."""
    n = len(pts)
    if n == 2:
        return pts[0].lerp(pts[1], t)
    scaled = max(0.0, min(1.0, t)) * (n - 1)
    idx = min(n - 2, int(math.floor(scaled)))
    u = scaled - idx
    p0 = pts[max(0, idx - 1)]
    p1 = pts[idx]
    p2 = pts[min(n - 1, idx + 1)]
    p3 = pts[min(n - 1, idx + 2)]
    u2 = u * u
    u3 = u2 * u
    return 0.5 * (
        (2.0 * p1)
        + (-p0 + p2) * u
        + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * u2
        + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * u3
    )


def _add_curved_split_bamboo_rail(
    bm: bmesh.types.BMesh,
    ctrl_pts_three: Sequence[tuple[float, float, float]],
    *,
    rail_height: float,
    radius: float,
    n_segs: int,
    stake_ts: Sequence[float],
    mat_bamboo_idx: int,
    mat_tie_idx: int,
) -> None:
    """Sculpt a curved horizontal half-round split-bamboo border rail with stakes & lashings."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_tag_layer(bm)

    ctrl_bl = [three_to_blender(p) for p in ctrl_pts_three]
    samples = [_eval_catmull_rom(ctrl_bl, i / n_segs) for i in range(n_segs + 1)]

    # Cumulative arc lengths for metric bamboo grain UV0
    arc_len = [0.0]
    for i in range(n_segs):
        arc_len.append(arc_len[-1] + (samples[i + 1] - samples[i]).length)

    # Compute smooth horizontal tangents & outward normals (pointing toward +NE / path side)
    up_v = Vector((0.0, 0.0, 1.0))
    rings: list[list[Vector]] = []
    # Half-round D-section profile: flat split face toward moss (-out), convex rind toward path (+out)
    prof_offsets = [
        (0.0, -radius),
        (radius * 0.92, -radius * 0.45),
        (radius * 0.92, +radius * 0.45),
        (0.0, +radius),
    ]
    for i, pt in enumerate(samples):
        if i == 0:
            tan = (samples[1] - samples[0]).normalized()
        elif i == len(samples) - 1:
            tan = (samples[-1] - samples[-2]).normalized()
        else:
            tan = (samples[i + 1] - samples[i - 1]).normalized()
        # Outward path-side normal in XY (rotated -90 deg around Z from +X->-Y tangent = (-tan.y, tan.x))
        side_out = Vector((-tan.y, tan.x, 0.0)).normalized()
        center_pt = Vector((pt.x, pt.y, rail_height))
        rings.append([center_pt + side_out * ox + up_v * oz for ox, oz in prof_offsets])

    rail_faces = _add_loft_ring_solid(bm, rings, mat_idx=mat_bamboo_idx, cap_bottom=True, cap_top=True)

    # Tag rail faces with smooth arc-length metric UV0 so bamboo nodes run along the curve
    # Map each created vertex index back to station index i
    ring_v_to_s: dict[int, float] = {}
    # Assign UVs directly from nearest sample arc length on each face's vertices
    for f in rail_faces:
        f[tag_layer] = 1
        for loop in f.loops:
            co = loop.vert.co
            best_s = 0.0
            best_d2 = 1e9
            for idx_s, sp in enumerate(samples):
                dx = co.x - sp.x
                dy = co.y - sp.y
                d2 = dx * dx + dy * dy
                if d2 < best_d2:
                    best_d2 = d2
                    best_s = arc_len[idx_s]
            loop[uv_layer].uv = (best_s * 0.70, (co.z - rail_height) * 0.70)
    del ring_v_to_s

    # Driven vertical bamboo anchor stakes + dark palm-rope lashings (`shuro-nawa`)
    stake_sq = [(-0.020, -0.020), (0.020, -0.020), (0.020, 0.020), (-0.020, 0.020)]
    tie_sq = [(-0.026, -0.026), (0.026, -0.026), (0.026, 0.026), (-0.026, 0.026)]

    for t_s in stake_ts:
        pt = _eval_catmull_rom(ctrl_bl, t_s)
        pt_next = _eval_catmull_rom(ctrl_bl, min(1.0, t_s + 0.02))
        pt_prev = _eval_catmull_rom(ctrl_bl, max(0.0, t_s - 0.02))
        tan = (pt_next - pt_prev).normalized()
        yaw = math.atan2(tan.y, tan.x)
        side_out = Vector((-tan.y, tan.x, 0.0)).normalized()
        # Stake sits flush behind the flat split back of the rail
        stake_xy = (pt.x - side_out.x * 0.016, pt.y - side_out.y * 0.016)
        _add_prism_tapered(
            bm,
            stake_sq,
            stake_sq,
            -0.024,
            rail_height + 0.055,
            center_xy=stake_xy,
            rot_z=yaw,
            mat_idx=mat_bamboo_idx,
        )
        # Dark hemp cross-binding lashing collar hugging both stake and rail
        tie_xy = (pt.x - side_out.x * 0.003, pt.y - side_out.y * 0.003)
        _add_prism_tapered(
            bm,
            tie_sq,
            tie_sq,
            rail_height - 0.026,
            rail_height + 0.026,
            center_xy=tie_xy,
            rot_z=yaw,
            mat_idx=mat_tie_idx,
        )


def _build_sw_bamboo_border(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build `Detail_05_SW_Bamboo_Border` framing the South-West moss bank along the stone path."""
    bm = bmesh.new()
    mats_list = [m["bamboo_stalk"], m["cedar_dark"]]
    # 0=bamboo_stalk, 1=cedar_dark

    # Arc 1: Northeast path-edge of SW moss bank (hugging south edge of Jizō->Torii stepping stones)
    _add_curved_split_bamboo_rail(
        bm,
        [
            (-9.88, 0.0, 11.22),
            (-9.08, 0.0, 11.82),
            (-8.24, 0.0, 12.22),
            (-7.42, 0.0, 12.40),
        ],
        rail_height=0.185,
        radius=0.030,
        n_segs=4,
        stake_ts=(0.10, 0.50, 0.90),
        mat_bamboo_idx=0,
        mat_tie_idx=1,
    )

    # Arc 2: South-east margin of SW moss bank (between Dōsojin milestone & SW perimeter boulder)
    # Control points ordered so (-tan.y, tan.x) faces outward/south toward approach & boulder
    _add_curved_split_bamboo_rail(
        bm,
        [
            (-7.68, 0.0, 13.52),
            (-8.58, 0.0, 13.95),
            (-9.65, 0.0, 13.78),
        ],
        rail_height=0.175,
        radius=0.029,
        n_segs=3,
        stake_ts=(0.10, 0.50, 0.90),
        mat_bamboo_idx=0,
        mat_tie_idx=1,
    )

    return _finalize_detail_mesh(
        bm,
        "Detail_05_SW_Bamboo_Border",
        mats_list,
        parent,
        location=(0.0, 0.0, 0.0),
        sharp_angle_deg=44.0,
    )


# ---------------------------------------------------------------------------
# Public Entry Point
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material] | None = None,
) -> list[bpy.types.Object]:
    """Build all South Map Plaza detail meshes (`Detail_05_*`) parented to `Japan_Static`."""
    del layout  # Spatial placement is derived from verified sanctuary coordinates & live signboard pose
    parent = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if parent is None:
        parent = bpy.data.objects.get("Japan_Static")
    if parent is None:
        raise RuntimeError("Missing canonical group `Japan_Static` for detail_05_map_plaza.build_detail")

    resolved_mats = _resolve_materials(mats)
    created: list[bpy.types.Object] = [
        _build_fingerpost(parent, resolved_mats),
        _build_dosojin_milestone(parent, resolved_mats),
        _build_signboard_drip_trough(parent, resolved_mats),
        _build_sw_bamboo_border(parent, resolved_mats),
    ]
    return created


# ---------------------------------------------------------------------------
# Standalone Blender Verification (`--factory-startup`)
# ---------------------------------------------------------------------------


def _count_tris(obj: bpy.types.Object) -> int:
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _world_bbox_bl_and_three(objs: Sequence[bpy.types.Object]) -> tuple[tuple[float, ...], tuple[float, ...]]:
    xs, ys_bl, zs_bl = [], [], []
    for obj in objs:
        mw = obj.matrix_world
        for v in obj.data.vertices:
            wp = mw @ v.co
            xs.append(wp.x)
            ys_bl.append(wp.y)
            zs_bl.append(wp.z)
    bl_min = (min(xs), min(ys_bl), min(zs_bl))
    bl_max = (max(xs), max(ys_bl), max(zs_bl))
    three_min = (min(xs), min(zs_bl), -max(ys_bl))
    three_max = (max(xs), max(zs_bl), -min(ys_bl))
    return (*bl_min, *bl_max), (*three_min, *three_max)


def _verify_standalone() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    japan_static = bpy.data.objects.new("Japan_Static", None)
    scene.collection.objects.link(japan_static)

    objs = build_detail({}, {"Japan_Static": japan_static}, None)
    bpy.context.view_layer.update()

    total_tris = 0
    all_mats: set[str] = set()

    print("\n=== Detail 05: South Map Plaza Standalone Verification ===")
    for obj in objs:
        assert obj.parent == japan_static, f"{obj.name} wrong parent: {obj.parent}"
        mesh = obj.data
        assert len(mesh.uv_layers) >= 1 and mesh.uv_layers[0].name == "UVMap", f"{obj.name} missing UVMap"
        assert len(mesh.color_attributes) == 0, f"{obj.name} leaked color_attributes"

        uv_data = mesh.uv_layers[0].data
        for uv_elt in uv_data:
            u, v = uv_elt.uv
            assert math.isfinite(u) and math.isfinite(v), f"{obj.name} non-finite UV"

        for mat in mesh.materials:
            assert mat is not None
            all_mats.add(mat.name)
            bsdf = mat.node_tree.nodes.get("Principled BSDF") if mat.node_tree else None
            if bsdf is not None:
                for sname, expected in (("Coat Weight", 0.0), ("Sheen Weight", 0.0), ("Specular IOR Level", 0.5)):
                    sock = bsdf.inputs.get(sname)
                    if sock is not None:
                        assert abs(float(sock.default_value) - expected) < 1e-5, (
                            f"{mat.name}.{sname}={sock.default_value}"
                        )

        tris = _count_tris(obj)
        total_tris += tris
        mw = obj.matrix_world
        pts = [mw @ v.co for v in mesh.vertices]
        xs = [p.x for p in pts]
        zs_t = [-p.y for p in pts]
        ys_t = [p.z for p in pts]

        # Cabin cutout check: X[-8.08..8.08], Z[-7.58..7.58] Three.js
        for p in pts:
            zt = -p.y
            if -8.08 <= p.x <= 8.08 and -7.58 <= zt <= 7.58:
                raise AssertionError(f"{obj.name} penetrated Cabin Cutout at Three=({p.x:.3f}, {p.z:.3f}, {zt:.3f})")

        print(
            f"  - {obj.name:30s}: {tris:4d} tris | "
            f"Three X=[{min(xs):+.2f}..{max(xs):+.2f}] Y=[{min(ys_t):+.3f}..{max(ys_t):+.2f}] Z=[{min(zs_t):+.2f}..{max(zs_t):+.2f}]"
        )

    assert 450 <= total_tris <= 800, f"Total tris {total_tris} outside contract [450, 800]"

    bl_box, th_box = _world_bbox_bl_and_three(objs)
    print(f"Total Tris : {total_tris} (contract 450-800)")
    print(f"Materials  : {sorted(all_mats)}")
    print(
        f"BBox BL    : min=({bl_box[0]:+.3f}, {bl_box[1]:+.3f}, {bl_box[2]:+.3f}) "
        f"max=({bl_box[3]:+.3f}, {bl_box[4]:+.3f}, {bl_box[5]:+.3f})"
    )
    print(
        f"BBox Three : min=({th_box[0]:+.3f}, {th_box[1]:+.3f}, {th_box[2]:+.3f}) "
        f"max=({th_box[3]:+.3f}, {th_box[4]:+.3f}, {th_box[5]:+.3f})"
    )


if __name__ == "__main__":
    _verify_standalone()
