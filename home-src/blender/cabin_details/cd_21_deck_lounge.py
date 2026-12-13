#!/usr/bin/env python3
"""Cabin Detail 21: Ground Front Deck Evening Bistro Lounge Vignette.

Enriches the first-floor outdoor front timber deck (`deckFront`, Y=0.24m) around
`Deck_Round_Stone_Table`, `Deck_Lounge_Chair_West`, and `Deck_Lounge_Chair_East`
with an intimate dusk wine-and-candle vignette while strictly avoiding the
existing `Deck_Table_Lantern`, its 2 stoneware mugs/coasters, string-light
posts, and cabin walkway corridors:

1. `CD_21_Deck_Lounge` (`groups["Cabin_Static"]`, opaque):
   - Slim Bordeaux wine bottle (`Mat_Int_Amber_Apothecary` + `Mat_Int_Brass_Brushed`
     neck foil + `Mat_Int_Gallery_Paper` label) and extracted natural cork stopper
     (`Mat_Int_Cork_Warm`) resting cleanly on the open NE quadrant of
     `Deck_Round_Stone_Table` (`Y = 0.690m`).
   - Red wine pour meniscuses (`Mat_Int_Vinyl_Label_Crimson`) suspended inside the
     two stemmed wine glass bowls with 2.5mm+ internal glass clearance.
   - Stepped brushed-brass tea-light saucer base (`Mat_Int_Brass_Brushed`) holding
     a warm beeswax tea-light candle (`Mat_Int_Beeswax_Candle`) beside the bottle.
   - Draped folded camel knit wool throw blanket (`Mat_Int_Throw_Camel`) curved
     smoothly over the arched teak backrest crest rail and slats of
     `Deck_Lounge_Chair_East` with zero slat/cushion interpenetration.
   - Two pinched outdoor throw pillows with oatmeal-linen piped perimeter welt
     seams (`Mat_Int_Pillow_Cognac` on `Deck_Lounge_Chair_West`,
     `Mat_Int_Pillow_Moss` on `Deck_Lounge_Chair_East`, piping `Mat_Int_Linen_Oatmeal`),
     nestled cleanly onto the seat cushions against the lumbar bolsters.

2. `CD_21_Wine_Glass` (`groups["Cabin_Static"]`, pure `Mat_Int_Glass_Carafe`):
   - Pair of watertight stemmed tulip wine glass shells resting flush at `Y = 0.690m`.
   - Cylindrical hurricane tea-light glass wind-guard sleeve seated cleanly on the
     brass saucer base.
   - Separated onto its own `Mat_Int_Glass_Carafe` mesh so `bake_and_export.py`
     and `optimize-glb.mjs` automatically exclude it from matte UV2 baking.

Coordinate convention:
    Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front].

Public API:
    def build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Canonical Fallback Constants & Lean Material Palette
# ---------------------------------------------------------------------------

_DEFAULT_DECK_Y = 0.240
_DEFAULT_TABLE_XZ = (4.250, 3.550)
_DEFAULT_TABLE_TOP_Y = 0.690
_DEFAULT_CHAIR_WEST_XZ = (3.360, 3.820)
_DEFAULT_CHAIR_EAST_XZ = (5.100, 3.200)

# Fallback lean Principled BSDF definitions (used only when missing in bpy.data.materials / materials).
# Strictly enforces Coat Weight=0.0, Sheen Weight=0.0, Specular IOR Level=0.5.
_MATERIAL_SPECS: dict[str, dict[str, Any]] = {
    "Mat_Int_Glass_Carafe": {
        "hex": "#d9e4ea",
        "roughness": 0.06,
        "metallic": 0.0,
        "alpha": 0.28,
        "aliases": ("glass_carafe",),
    },
    "Mat_Int_Amber_Apothecary": {
        "hex": "#7c340e",
        "roughness": 0.10,
        "metallic": 0.0,
        "alpha": 1.0,
        "aliases": ("amber_apothecary",),
    },
    "Mat_Int_Brass_Brushed": {
        "hex": "#c99b56",
        "roughness": 0.28,
        "metallic": 0.92,
        "alpha": 1.0,
        "aliases": ("brass", "brass_brushed"),
    },
    "Mat_Int_Beeswax_Candle": {
        "hex": "#e0c896",
        "roughness": 0.58,
        "metallic": 0.0,
        "alpha": 1.0,
        "aliases": ("beeswax", "beeswax_candle"),
    },
    "Mat_Int_Throw_Camel": {
        "hex": "#7b5a3f",
        "roughness": 0.82,
        "metallic": 0.0,
        "alpha": 1.0,
        "aliases": ("throw_camel",),
    },
    "Mat_Int_Pillow_Cognac": {
        "hex": "#8a5230",
        "roughness": 0.78,
        "metallic": 0.0,
        "alpha": 1.0,
        "aliases": ("pillow_cognac",),
    },
    "Mat_Int_Pillow_Moss": {
        "hex": "#2b3b30",
        "roughness": 0.80,
        "metallic": 0.0,
        "alpha": 1.0,
        "aliases": ("pillow_moss",),
    },
    "Mat_Int_Linen_Oatmeal": {
        "hex": "#c2b9ac",
        "roughness": 0.80,
        "metallic": 0.0,
        "alpha": 1.0,
        "aliases": ("linen_oatmeal",),
    },
    "Mat_Int_Cork_Warm": {
        "hex": "#9b734c",
        "roughness": 0.84,
        "metallic": 0.0,
        "alpha": 1.0,
        "aliases": ("cork_warm",),
    },
    "Mat_Int_Gallery_Paper": {
        "hex": "#ddd6ca",
        "roughness": 0.88,
        "metallic": 0.0,
        "alpha": 1.0,
        "aliases": ("gallery_paper",),
    },
    "Mat_Int_Vinyl_Label_Crimson": {
        "hex": "#a23628",
        "roughness": 0.46,
        "metallic": 0.0,
        "alpha": 1.0,
        "aliases": ("vinyl_label_crimson",),
    },
}


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Helpers
# ---------------------------------------------------------------------------


def _three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def _blender_to_three(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _rot_z_for_three_dir(dx: float, dz: float) -> float:
    """Blender Z rotation so a default -Y-facing local chair faces Three.js (dx, dz)."""
    return math.atan2(float(dx), float(dz))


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


def _get_or_create_material(
    mat_name: str,
    materials: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse an existing cabin material or create a lean Principled BSDF fallback."""
    existing = bpy.data.materials.get(mat_name)
    if existing is not None:
        return existing

    spec = _MATERIAL_SPECS[mat_name]
    if isinstance(materials, dict):
        if mat_name in materials and materials[mat_name] is not None:
            return materials[mat_name]
        for alias in spec["aliases"]:
            if alias in materials and materials[alias] is not None:
                return materials[alias]

    mat = bpy.data.materials.new(name=mat_name)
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
        ("Alpha", float(spec["alpha"])),
    ):
        sock = bsdf.inputs.get(sock_name)
        if sock is not None:
            sock.default_value = val

    if float(spec["alpha"]) < 0.999 and hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"

    mat.diffuse_color = _hex_to_linear_rgba(spec["hex"], float(spec["alpha"]))
    return mat


def _ensure_static_group(groups: dict[str, Any] | None) -> bpy.types.Object:
    parent = groups.get("Cabin_Static") if isinstance(groups, dict) else None
    if parent is None:
        parent = bpy.data.objects.get("Cabin_Static")
    if parent is None:
        raise RuntimeError("Missing required canonical group `Cabin_Static` in `groups`.")
    return parent


def _resolve_deck_anchors(layout: dict[str, Any] | None) -> dict[str, Any]:
    """Resolve exact table and lounge chair transforms from live scene or layout."""
    deck_y = _DEFAULT_DECK_Y
    if isinstance(layout, dict):
        try:
            deck_y = float(layout["architecture"]["floors"]["deckFront"]["topY"])
        except (KeyError, TypeError, ValueError):
            deck_y = _DEFAULT_DECK_Y

    tbl_x, tbl_z = _DEFAULT_TABLE_XZ
    table_top_y = deck_y + (_DEFAULT_TABLE_TOP_Y - _DEFAULT_DECK_Y)
    tbl_obj = bpy.data.objects.get("Deck_Round_Stone_Table")
    if tbl_obj is not None and tbl_obj.type == "MESH" and tbl_obj.data is not None:
        mw = tbl_obj.matrix_world
        tx, _, tz = _blender_to_three(mw.translation)
        tbl_x, tbl_z = tx, tz
        table_top_y = max((mw @ v.co).z for v in tbl_obj.data.vertices)

    def _chair_pose(name: str, default_xz: tuple[float, float]) -> tuple[Vector, float]:
        obj = bpy.data.objects.get(name)
        if obj is not None:
            return obj.matrix_world.translation.copy(), float(obj.rotation_euler.z)
        cx, cz = default_xz
        return _three_to_blender((cx, deck_y, cz)), _rot_z_for_three_dir(tbl_x - cx, tbl_z - cz)

    west_loc_bl, west_rot_z = _chair_pose("Deck_Lounge_Chair_West", _DEFAULT_CHAIR_WEST_XZ)
    east_loc_bl, east_rot_z = _chair_pose("Deck_Lounge_Chair_East", _DEFAULT_CHAIR_EAST_XZ)

    return {
        "deck_y": deck_y,
        "table_three": (tbl_x, table_top_y, tbl_z),
        "chair_west": (west_loc_bl, west_rot_z),
        "chair_east": (east_loc_bl, east_rot_z),
    }


# ---------------------------------------------------------------------------
# Mesh Finalization & Watertight BMesh Primitives
# ---------------------------------------------------------------------------


def _apply_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Create metric triplanar box-projected `UVMap` at UV index 0."""
    uv_layer = mesh.uv_layers.get("UVMap") or mesh.uv_layers.new(name="UVMap")
    uv_data = uv_layer.data
    verts = mesh.vertices
    for poly in mesh.polygons:
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for loop_idx in poly.loop_indices:
            v = verts[mesh.loops[loop_idx].vertex_index].co
            if nz >= nx and nz >= ny:
                uv_data[loop_idx].uv = (v.x * scale, v.y * scale)
            elif nx >= ny:
                uv_data[loop_idx].uv = (v.y * scale, v.z * scale)
            else:
                uv_data[loop_idx].uv = (v.x * scale, v.z * scale)


def _finalize_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: list[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    sharp_angle_deg: float = 52.0,
    uv_scale: float = 1.0,
) -> bpy.types.Object:
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    pre_split_boundary = sum(1 for e in bm.edges if e.is_boundary)
    if pre_split_boundary > 0:
        bm.free()
        raise RuntimeError(f"{name} has {pre_split_boundary} pre-split boundary edges")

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
    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    _apply_box_uv(mesh, scale=uv_scale)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector((0.0, 0.0, 0.0))
    for col in parent.users_collection:
        col.objects.link(obj)
    if not parent.users_collection:
        bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


def _bm_add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    *,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    segments: int = 7,
    band_mats: Sequence[int] | int = 0,
    close_loop: bool = False,
    cap_bottom: bool = True,
    cap_top: bool = True,
    cap_bottom_mat: int | None = None,
    cap_top_mat: int | None = None,
) -> list[bmesh.types.BMFace]:
    """Revolve a 2D (radius, z) profile around local +Z into a closed manifold."""
    prev_faces = set(bm.faces)
    rings: list[list[bmesh.types.BMVert]] = []
    for r, z_val in profile_rz:
        ring: list[bmesh.types.BMVert] = []
        for i in range(segments):
            ang = (2.0 * math.pi * i) / segments
            ring.append(bm.verts.new((math.cos(ang) * r, math.sin(ang) * r, z_val)))
        rings.append(ring)

    n_rings = len(rings)
    pair_count = n_rings if close_loop else n_rings - 1
    for ri in range(pair_count):
        r0 = rings[ri]
        r1 = rings[(ri + 1) % n_rings]
        mi = band_mats if isinstance(band_mats, int) else int(band_mats[ri])
        for i in range(segments):
            j = (i + 1) % segments
            f = bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            f.material_index = mi

    default_mat = band_mats if isinstance(band_mats, int) else int(band_mats[0])
    if cap_bottom and not close_loop and n_rings > 0:
        fb = bm.faces.new(list(reversed(rings[0])))
        fb.material_index = default_mat if cap_bottom_mat is None else int(cap_bottom_mat)

    if cap_top and not close_loop and n_rings > 0:
        ft = bm.faces.new(rings[-1])
        top_default = band_mats if isinstance(band_mats, int) else int(band_mats[-1])
        ft.material_index = top_default if cap_top_mat is None else int(cap_top_mat)

    new_fs = [f for f in bm.faces if f not in prev_faces]
    all_v = list({v for f in new_fs for v in f.verts})
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=all_v)
    return new_fs


def _bm_add_curved_label(
    bm: bmesh.types.BMesh,
    center: Sequence[float],
    *,
    r_inner: float,
    r_outer: float,
    z0: float,
    z1: float,
    yaw_center: float,
    arc_half: float,
    mat_idx: int,
) -> None:
    """Create a watertight 1-arc-span curved bottle label badge (12 tris)."""
    angs = (yaw_center - arc_half, yaw_center + arc_half)
    zs = (z0, z1)
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])

    pts_in = [
        [
            bm.verts.new((cx + math.cos(a) * r_inner, cy + math.sin(a) * r_inner, cz + z))
            for a in angs
        ]
        for z in zs
    ]
    pts_out = [
        [
            bm.verts.new((cx + math.cos(a) * r_outer, cy + math.sin(a) * r_outer, cz + z))
            for a in angs
        ]
        for z in zs
    ]

    faces = [
        bm.faces.new((pts_out[0][0], pts_out[0][1], pts_out[1][1], pts_out[1][0])),  # outer
        bm.faces.new((pts_in[0][1], pts_in[0][0], pts_in[1][0], pts_in[1][1])),     # inner
        bm.faces.new((pts_in[0][0], pts_in[0][1], pts_out[0][1], pts_out[0][0])),   # bottom
        bm.faces.new((pts_out[1][0], pts_out[1][1], pts_in[1][1], pts_in[1][0])),   # top
        bm.faces.new((pts_in[0][0], pts_out[0][0], pts_out[1][0], pts_in[1][0])),   # left
        bm.faces.new((pts_out[0][1], pts_in[0][1], pts_in[1][1], pts_out[1][1])),   # right
    ]
    for f in faces:
        f.material_index = mat_idx


def _bm_add_pinched_piped_pillow(
    bm: bmesh.types.BMesh,
    width: float,
    height: float,
    thickness: float,
    local_center: Sequence[float],
    local_rot_deg: Sequence[float],
    chair_xform: Matrix,
    *,
    body_mat: int,
    piping_mat: int,
    chop_depth: float = 0.065,
) -> None:
    """Create a plump radial 8-point pinched throw pillow (64 tris) with center crown
    vertices and an oatmeal-linen piped perimeter welt seam.
    """
    prev_faces = set(bm.faces)
    n_seg = 8
    hw, hh = width * 0.5, height * 0.5
    ht_max = thickness * 0.5
    seam_t = 0.0080

    def _perimeter_xy(ang: float, scale: float) -> tuple[float, float]:
        # Superellipse-like rounded cushion outline with pinched corner ears & top chop
        ca, sa = math.cos(ang), math.sin(ang)
        u = math.copysign(abs(ca) ** 0.64, ca) * scale
        v = math.copysign(abs(sa) ** 0.64, sa) * scale
        flare = 1.0 + 0.065 * (u * u) * (v * v)
        px = u * hw * flare
        chop = 0.0
        if v > 0.25:
            t_top = (v - 0.25) / 0.75
            chop = chop_depth * (t_top ** 1.4) * math.exp(-((u / 0.55) ** 2))
        pz = v * hh * flare - chop * height
        return px, pz

    # Center crown vertices (true plump puff, zero flat plateau!)
    v_cf = bm.verts.new((0.0, -ht_max, -0.008 * hh))
    v_cb = bm.verts.new((0.0, +ht_max, -0.008 * hh))

    # Mid dome ring (55% radius, ~76% thickness) + pinched outer piped seam ring
    mid_f: list[bmesh.types.BMVert] = []
    mid_b: list[bmesh.types.BMVert] = []
    out_f: list[bmesh.types.BMVert] = []
    out_b: list[bmesh.types.BMVert] = []

    for i in range(n_seg):
        # Shift by +0.5 step (22.5 deg) so 8 points form rounded corners instead of top/side peaks
        ang = (2.0 * math.pi * (i + 0.5)) / n_seg
        mx, mz = _perimeter_xy(ang, 0.55)
        grav = 1.0 + 0.12 * max(0.0, -math.sin(ang))
        ht_m = ht_max * 0.76 * grav
        mid_f.append(bm.verts.new((mx, -ht_m, mz)))
        mid_b.append(bm.verts.new((mx, +ht_m, mz)))

        ox, oz = _perimeter_xy(ang, 1.015)
        out_f.append(bm.verts.new((ox, -seam_t, oz)))
        out_b.append(bm.verts.new((ox, +seam_t, oz)))

    for i in range(n_seg):
        j = (i + 1) % n_seg
        f1 = bm.faces.new((v_cf, mid_f[i], mid_f[j]))
        f2 = bm.faces.new((mid_f[i], out_f[i], out_f[j], mid_f[j]))
        b1 = bm.faces.new((v_cb, mid_b[j], mid_b[i]))
        b2 = bm.faces.new((mid_b[j], out_b[j], out_b[i], mid_b[i]))
        for f in (f1, f2, b1, b2):
            f.material_index = body_mat

        rim = bm.faces.new((out_f[i], out_b[i], out_b[j], out_f[j]))
        rim.material_index = piping_mat

    new_fs = [f for f in bm.faces if f not in prev_faces]
    all_v = list({v for f in new_fs for v in f.verts})
    local_xf = Matrix.Translation(Vector(local_center)) @ Euler(
        tuple(math.radians(a) for a in local_rot_deg), "XYZ"
    ).to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=chair_xform @ local_xf, verts=all_v)


def _bm_add_chair_throw_blanket(
    bm: bmesh.types.BMesh,
    chair_xform: Matrix,
    *,
    base_mat: int,
    x_min: float = -0.215,
    x_max: float = 0.095,
    thickness: float = 0.014,
) -> None:
    """Drape a folded camel knit throw blanket smoothly over Deck_Lounge_Chair_East backrest
    crest rail, front upper lumbar cushion, and rear slats with soft vertical cloth folds.
    """
    prev_faces = set(bm.faces)

    # 7 centerline inner-surface stations (y_local, z_local) at x=0:
    # hugs front upper lumbar cushion -> curves smoothly over crest rail -> drapes rear slats
    profile_yz = [
        (0.136, 0.568),  # 0: front cuff hem resting cleanly against upper lumbar cushion
        (0.168, 0.652),  # 1: curving snugly over lumbar cushion crown (z=0.660)
        (0.264, 0.746),  # 2: hugging front crest transition (>=22mm clear of top slat)
        (0.315, 0.795),  # 3: crest rail top apex (+13mm clear of crest rail)
        (0.341, 0.770),  # 4: crest rail rear shoulder (+13mm behind crest back)
        (0.296, 0.618),  # 5: rear mid-backrest drape (+9mm behind slats)
        (0.244, 0.430),  # 6: rear lower hem (+15mm behind lower slats)
    ]

    bow_weights = (0.12, 0.42, 0.92, 1.00, 1.00, 0.88, 0.65)
    u_cols = (-1.0, -0.34, 0.34, 1.0)  # N_x = 3 spans -> smooth pleated knit drape (108 tris)

    n_s = len(profile_yz)
    n_x = len(u_cols) - 1
    out_grid: list[list[bmesh.types.BMVert]] = []
    in_grid: list[list[bmesh.types.BMVert]] = []

    for si, (py, pz) in enumerate(profile_yz):
        if si == 0:
            dy, dz = profile_yz[1][0] - py, profile_yz[1][1] - pz
        elif si == n_s - 1:
            dy, dz = py - profile_yz[si - 1][0], pz - profile_yz[si - 1][1]
        else:
            dy, dz = profile_yz[si + 1][0] - profile_yz[si - 1][0], profile_yz[si + 1][1] - profile_yz[si - 1][1]
        tlen = max(math.hypot(dy, dz), 1e-6)
        ny, nz = -dz / tlen, dy / tlen
        bw = bow_weights[si]
        th = thickness * (0.65 if si in (0, n_s - 1) else 1.0)

        o_row: list[bmesh.types.BMVert] = []
        i_row: list[bmesh.types.BMVert] = []
        for u in u_cols:
            t_x = 0.5 * (u + 1.0)
            lx = x_min + t_x * (x_max - x_min)
            u_chair = lx / 0.275
            dx_bow = -0.022 * (u_chair * u_chair) * bw
            dz_arch = -0.010 * (u_chair * u_chair) * (1.0 if si in (2, 3, 4) else 0.35)
            # Natural knitted drape folds across the 4 width columns
            pleat = (0.0055 * math.cos(u * math.pi * 1.5) + 0.003) if si in (0, 5, 6) else 0.0

            p_in = Vector((lx, py + dx_bow + ny * pleat, pz + dz_arch + nz * pleat))
            p_out = p_in + Vector((0.0, ny * th, nz * th))
            i_row.append(bm.verts.new(p_in))
            o_row.append(bm.verts.new(p_out))
        in_grid.append(i_row)
        out_grid.append(o_row)

    for si in range(n_s - 1):
        for xi in range(n_x):
            fo = bm.faces.new((out_grid[si][xi], out_grid[si][xi + 1], out_grid[si + 1][xi + 1], out_grid[si + 1][xi]))
            fi = bm.faces.new((in_grid[si][xi], in_grid[si + 1][xi], in_grid[si + 1][xi + 1], in_grid[si][xi + 1]))
            fo.material_index = base_mat
            fi.material_index = base_mat

    for xi in range(n_x):
        f_front = bm.faces.new((out_grid[0][xi + 1], out_grid[0][xi], in_grid[0][xi], in_grid[0][xi + 1]))
        f_back = bm.faces.new((out_grid[-1][xi], out_grid[-1][xi + 1], in_grid[-1][xi + 1], in_grid[-1][xi]))
        f_front.material_index = base_mat
        f_back.material_index = base_mat
    for si in range(n_s - 1):
        fl = bm.faces.new((out_grid[si][0], out_grid[si + 1][0], in_grid[si + 1][0], in_grid[si][0]))
        fr = bm.faces.new((out_grid[si + 1][n_x], out_grid[si][n_x], in_grid[si][n_x], in_grid[si + 1][n_x]))
        fl.material_index = base_mat
        fr.material_index = base_mat

    new_fs = [f for f in bm.faces if f not in prev_faces]
    all_v = list({v for f in new_fs for v in f.verts})
    bmesh.ops.transform(bm, matrix=chair_xform, verts=all_v)


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, Any],
    materials: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Build first-floor outdoor front deck evening bistro lounge details."""
    static_grp = _ensure_static_group(groups)
    anchors = _resolve_deck_anchors(layout)

    tx, top_y, tz = anchors["table_three"]
    west_loc_bl, west_rot_z = anchors["chair_west"]
    east_loc_bl, east_rot_z = anchors["chair_east"]

    chair_west_xf = Matrix.Translation(west_loc_bl) @ Euler((0.0, 0.0, west_rot_z), "XYZ").to_matrix().to_4x4()
    chair_east_xf = Matrix.Translation(east_loc_bl) @ Euler((0.0, 0.0, east_rot_z), "XYZ").to_matrix().to_4x4()

    mat_glass = _get_or_create_material("Mat_Int_Glass_Carafe", materials)
    mat_amber = _get_or_create_material("Mat_Int_Amber_Apothecary", materials)
    mat_brass = _get_or_create_material("Mat_Int_Brass_Brushed", materials)
    mat_beeswax = _get_or_create_material("Mat_Int_Beeswax_Candle", materials)
    mat_camel = _get_or_create_material("Mat_Int_Throw_Camel", materials)
    mat_cognac = _get_or_create_material("Mat_Int_Pillow_Cognac", materials)
    mat_moss = _get_or_create_material("Mat_Int_Pillow_Moss", materials)
    mat_oatmeal = _get_or_create_material("Mat_Int_Linen_Oatmeal", materials)
    mat_cork = _get_or_create_material("Mat_Int_Cork_Warm", materials)
    mat_paper = _get_or_create_material("Mat_Int_Gallery_Paper", materials)
    mat_wine = _get_or_create_material("Mat_Int_Vinyl_Label_Crimson", materials)

    # Clear open NE quadrant offsets on Deck_Round_Stone_Table (r_flat = 0.340m)
    # Avoiding Deck_Table_Lantern (-0.045, -0.030) and both mugs (+0.140, +0.075) & (-0.130, +0.145)
    bottle_bl = _three_to_blender((tx + 0.105, top_y, tz - 0.160))
    cork_bl = _three_to_blender((tx + 0.145, top_y + 0.0105, tz - 0.095))
    glass1_bl = _three_to_blender((tx + 0.220, top_y, tz - 0.050))
    glass2_bl = _three_to_blender((tx - 0.015, top_y, tz - 0.225))
    tealight_bl = _three_to_blender((tx + 0.205, top_y, tz - 0.175))

    # -----------------------------------------------------------------------
    # 1. Opaque Lounge & Table Props (`CD_21_Deck_Lounge` -> Cabin_Static)
    # -----------------------------------------------------------------------
    bm_static = bmesh.new()
    static_mats = [
        mat_amber,    # 0 - slim Bordeaux wine bottle glass
        mat_brass,    # 1 - bottle foil neck collar & hurricane tea-light base
        mat_paper,    # 2 - archival cream wine bottle label
        mat_cork,     # 3 - extracted natural wine cork stopper
        mat_wine,     # 4 - ruby red wine pour inside glasses & bottle throat
        mat_beeswax,  # 5 - warm beeswax tea-light candle
        mat_camel,    # 6 - draped camel wool throw blanket
        mat_cognac,   # 7 - cognac pinched pillow (West chair)
        mat_moss,     # 8 - moss pinched pillow (East chair)
        mat_oatmeal,  # 9 - oatmeal linen piped welt edge on pillows
    ]

    # 1a. Slim Wine Bottle (segs=7, 5 rings -> 66 tris) + Brass foil neck + Cream front label (12 tris)
    bottle_prof = [
        (0.034, 0.000),
        (0.036, 0.158),
        (0.015, 0.204),
        (0.0135, 0.256),
        (0.016, 0.264),
    ]
    _bm_add_lathe(
        bm_static,
        bottle_prof,
        center=bottle_bl,
        segments=7,
        band_mats=(0, 0, 1, 1),
        cap_bottom=True,
        cap_top=True,
        cap_bottom_mat=0,
        cap_top_mat=4,
    )
    _bm_add_curved_label(
        bm_static,
        bottle_bl,
        r_inner=0.0363,
        r_outer=0.0372,
        z0=0.056,
        z1=0.132,
        yaw_center=math.radians(-32.0),
        arc_half=math.radians(48.0),
        mat_idx=2,
    )

    # 1b. Extracted Natural Wine Cork resting flush at Y = 0.690m beside bottle (segs=5 -> 16 tris)
    _bm_add_lathe(
        bm_static,
        [(0.0102, -0.019), (0.0110, 0.019)],
        center=cork_bl,
        rot=(math.radians(90.0), 0.0, math.radians(-38.0)),
        segments=5,
        band_mats=3,
        cap_bottom=True,
        cap_top=True,
    )

    # 1c. Red Wine Pour Meniscuses inside both glass bowls (2 x 20 = 40 tris, zero glass clip)
    wine_prof = [
        (0.010, 0.091),
        (0.0245, 0.120),
    ]
    for g_bl in (glass1_bl, glass2_bl):
        _bm_add_lathe(
            bm_static,
            wine_prof,
            center=g_bl,
            segments=6,
            band_mats=4,
            cap_bottom=True,
            cap_top=True,
        )

    # 1d. Mini Hurricane Tea-Light Brushed-Brass Base (20 tris) & Beeswax Candle (20 tris)
    _bm_add_lathe(
        bm_static,
        [(0.028, 0.000), (0.0275, 0.010)],
        center=tealight_bl,
        segments=6,
        band_mats=1,
        cap_bottom=True,
        cap_top=True,
    )
    _bm_add_lathe(
        bm_static,
        [(0.017, 0.0105), (0.0165, 0.033)],
        center=tealight_bl,
        segments=6,
        band_mats=5,
        cap_bottom=True,
        cap_top=True,
    )

    # 1e. Draped Camel Wool Throw Blanket over Deck_Lounge_Chair_East Backrest (108 tris)
    _bm_add_chair_throw_blanket(
        bm_static,
        chair_east_xf,
        base_mat=6,
        x_min=-0.215,
        x_max=0.095,
    )

    # 1f. Two Pinched Outdoor Linen-Piped Throw Pillows (2 x 64 = 128 tris)
    _bm_add_pinched_piped_pillow(
        bm_static,
        width=0.33,
        height=0.22,
        thickness=0.112,
        local_center=(0.020, 0.065, 0.514),
        local_rot_deg=(-26.0, 2.0, -7.0),
        chair_xform=chair_west_xf,
        body_mat=7,
        piping_mat=9,
        chop_depth=0.055,
    )
    _bm_add_pinched_piped_pillow(
        bm_static,
        width=0.31,
        height=0.215,
        thickness=0.108,
        local_center=(0.060, 0.063, 0.511),
        local_rot_deg=(-26.0, -2.0, 8.0),
        chair_xform=chair_east_xf,
        body_mat=8,
        piping_mat=9,
        chop_depth=0.050,
    )

    obj_static = _finalize_mesh(
        bm_static,
        "CD_21_Deck_Lounge",
        static_mats,
        static_grp,
        sharp_angle_deg=52.0,
        uv_scale=1.0,
    )

    # -----------------------------------------------------------------------
    # 2. Translucent Glass Vessels (`CD_21_Wine_Glass` -> Cabin_Static)
    # -----------------------------------------------------------------------
    bm_glass = bmesh.new()

    # 2a. Two Watertight Stemmed Wine Glasses (segs=7, 7 rings -> 2 x 94 = 188 tris)
    wine_glass_prof = [
        (0.029, 0.000),   # foot bottom rim (flush at Y=0.690m)
        (0.0042, 0.007),  # conical foot-to-stem transition
        (0.0038, 0.072),  # slender stem top
        (0.0320, 0.116),  # tulip bowl widest belly
        (0.0255, 0.172),  # tulip outer rim
        (0.0285, 0.116),  # curved inner bowl belly
        (0.0090, 0.086),  # curved inner bowl floor
    ]
    for g_bl in (glass1_bl, glass2_bl):
        _bm_add_lathe(
            bm_glass,
            wine_glass_prof,
            center=g_bl,
            segments=7,
            band_mats=0,
            cap_bottom=True,
            cap_top=True,
        )

    # 2b. Mini Hurricane Tea-Light Glass Wind-Guard Sleeve (segs=6 closed loop -> 48 tris)
    hurricane_prof = [
        (0.0245, 0.0105),
        (0.0245, 0.0785),
        (0.0220, 0.0785),
        (0.0220, 0.0105),
    ]
    _bm_add_lathe(
        bm_glass,
        hurricane_prof,
        center=tealight_bl,
        segments=6,
        band_mats=0,
        close_loop=True,
    )

    obj_glass = _finalize_mesh(
        bm_glass,
        "CD_21_Wine_Glass",
        [mat_glass],
        static_grp,
        sharp_angle_deg=52.0,
        uv_scale=1.0,
    )

    created = [obj_static, obj_glass]
    bpy.context.view_layer.update()

    total_tris = sum(
        sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        for obj in created
    )
    used_mats = sorted({
        m.name
        for obj in created
        for m in obj.data.materials
        if m is not None
    })

    return {
        "module": "cd_21_deck_lounge",
        "objects": [obj.name for obj in created],
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Test Harness
# ---------------------------------------------------------------------------


def _world_aabb_three(objs: Sequence[bpy.types.Object]) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    pts: list[tuple[float, float, float]] = []
    for obj in objs:
        mw = obj.matrix_world
        for v in obj.data.vertices:
            pts.append(_blender_to_three(mw @ v.co))
    mn = tuple(min(p[i] for p in pts) for i in range(3))
    mx = tuple(max(p[i] for p in pts) for i in range(3))
    return mn, mx


def _run_standalone_test() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    layout: dict[str, Any] = {}
    if layout_path.is_file():
        layout = json.loads(layout_path.read_text(encoding="utf-8"))

    cabin_static = bpy.data.objects.new("Cabin_Static", None)
    cabin_static.location = Vector((0.0, 0.0, 0.0))
    scene.collection.objects.link(cabin_static)
    groups = {"Cabin_Static": cabin_static}

    result = build_detail(layout, groups)
    bpy.context.view_layer.update()

    assert result["module"] == "cd_21_deck_lounge", f"Unexpected module: {result['module']}"
    total_tris = int(result["triangles"])
    assert 350 <= total_tris <= 650, f"Triangle budget violation: {total_tris} not in [350, 650]"

    objs = [bpy.data.objects[name] for name in result["objects"]]
    assert "CD_21_Deck_Lounge" in result["objects"]
    assert "CD_21_Wine_Glass" in result["objects"]

    glass_obj = bpy.data.objects["CD_21_Wine_Glass"]
    assert [m.name for m in glass_obj.data.materials] == ["Mat_Int_Glass_Carafe"], (
        f"CD_21_Wine_Glass materials mismatch: {[m.name for m in glass_obj.data.materials]}"
    )

    for obj in objs:
        assert obj.parent is cabin_static, f"{obj.name} parent != Cabin_Static"
        assert len(obj.data.uv_layers) >= 1 and obj.data.uv_layers[0].name == "UVMap", (
            f"{obj.name} missing primary UVMap"
        )
        assert len(obj.data.color_attributes) == 0, f"{obj.name} leaked color_attributes"

        bm_chk = bmesh.new()
        bm_chk.from_mesh(obj.data)
        bmesh.ops.remove_doubles(bm_chk, verts=bm_chk.verts, dist=1e-5)
        boundary_edges = [e for e in bm_chk.edges if e.is_boundary]
        assert len(boundary_edges) == 0, f"{obj.name} has {len(boundary_edges)} boundary edges after weld"
        assert bm_chk.calc_volume() > 0.0, f"{obj.name} has non-positive volume (inverted normals)"
        bm_chk.free()

        for v in obj.data.vertices:
            assert all(math.isfinite(c) for c in v.co), f"{obj.name} has non-finite vertex"
        for p in obj.data.polygons:
            assert p.normal.length > 0.99, f"{obj.name} has degenerate normal"

        uv_data = obj.data.uv_layers["UVMap"].data
        for d in uv_data:
            assert math.isfinite(d.uv.x) and math.isfinite(d.uv.y), f"{obj.name} non-finite UV"

    for mat_name in result["materials"]:
        mat = bpy.data.materials[mat_name]
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        assert bsdf is not None, f"{mat_name} missing Principled BSDF"
        assert abs(float(bsdf.inputs["Coat Weight"].default_value)) < 1e-6, f"{mat_name} Coat != 0"
        assert abs(float(bsdf.inputs["Sheen Weight"].default_value)) < 1e-6, f"{mat_name} Sheen != 0"
        assert abs(float(bsdf.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-6, (
            f"{mat_name} Specular IOR Level != 0.5"
        )

    bb_min, bb_max = _world_aabb_three(objs)
    print("\n=== cd_21_deck_lounge.py Self-Test Summary ===")
    for obj in objs:
        t = sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        o_min, o_max = _world_aabb_three([obj])
        print(
            f"  {obj.name:20s}: {t:4d} tris | "
            f"Three AABB X[{o_min[0]:.3f}..{o_max[0]:.3f}] "
            f"Y[{o_min[1]:.3f}..{o_max[1]:.3f}] "
            f"Z[{o_min[2]:.3f}..{o_max[2]:.3f}]"
        )
    print(f"Total triangles : {total_tris} (budget 350-650 PASS)")
    print(f"Materials ({len(result['materials']):2d})  : {result['materials']}")
    print(
        f"Combined Three  : X[{bb_min[0]:.3f}..{bb_max[0]:.3f}] "
        f"Y[{bb_min[1]:.3f}..{bb_max[1]:.3f}] "
        f"Z[{bb_min[2]:.3f}..{bb_max[2]:.3f}]"
    )
    print("ALL CHECKS PASSED.")


if __name__ == "__main__":
    _run_standalone_test()
