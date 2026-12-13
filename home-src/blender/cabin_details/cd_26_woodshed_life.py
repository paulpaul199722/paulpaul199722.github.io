#!/usr/bin/env python3
"""Micro-detail builder: West Eave Firewood Shed Life (`cd_26_woodshed_life`).

Enriches the Modern Nordic Cabin's west-eave blackened-steel firewood shed
(`Cabin_Firewood_Shed` in `build_shell.py`: Three.js X:[-4.776, -4.418],
Z:[0.027, 1.053], Y:[-0.010, 1.251]) by populating the adjacent open west gravel
service alcove (`X:[-4.800, -4.515], Z:[1.080, 1.930]`, `Y=0.000`) immediately
south of the shed and in front of `Win_West_Living_Corner` while staying cleanly
clear of `Cabin_Firewood_Shed`, `Wall_West_Exterior` (`X=-4.413`), window sill
drip (`X=-4.436`), west stepping flagstones (`X <= -4.825`), `Shrub_W_Hearth`
(`X <= -4.846`), `deckFront` (`Z >= 2.200`), and `Bollard_07/08`:

1. `CD_26_Kindling_Rack_Bundles`:
   - Low 2-tier welded blackened-steel & oiled-oak slatted kindling rack
     grounded at `Y=0.000` (`Z:[1.085, 1.395]`, `H=0.310m`)
   - Two perpendicular cross-stacked bundles of beveled split-grain birch
     kindling billets tied with saddle-leather straps
2. `CD_26_ChoppingBlock_Axe_Basket`:
   - Weathered organic 8-sided birch chopping block grounded at `Y=0.000`
     (`center=(-4.670, 0.0, 1.565)`, `H=0.420m`) with chamfered end-grain top
   - Forged blackened-steel & brushed-steel splitting axe embedded at ~22 deg
     into the block's north-east face with curved oiled-oak helve and collar
   - Freshly split beveled birch wood wedge leaning cleanly at `Y=0.000`
   - Pair of sculpted heavy canvas & saddle-leather work gloves draped
     casually over the chopping block's south-west chamfered rim
   - Slatted oiled-oak & blackened-steel wire kindling/wood-chip basket
     grounded at `Y=0.000` (`center=(-4.670, 0.0, 1.825)`) filled with angular
     wood chips over a dark chip bed, plus stray fallen chips at block base

Coordinate mapping:
    Three.js (x, y, z) [+Y up, +X right, +Z front]
    -> Blender (x, -z, y) [+Z up, +X right, -Y front]

Public entrypoint:
    build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Dict, List, Optional, Sequence, Tuple

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


MODULE_NAME = "cd_26_woodshed_life"
TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

# Canonical fallback material definitions (Principled BSDF: Coat=0.0, Sheen=0.0, SpecIOR=0.5)
_MATERIAL_SPECS: Dict[str, Tuple[Tuple[float, float, float], float, float, Tuple[str, ...]]] = {
    "Mat_Firewood_Rack": (
        (0.086, 0.094, 0.114),
        0.36,
        0.82,
        ("firewood_rack", "anodized_dark"),
    ),
    "Mat_Int_Steel_Blackened": (
        (0.106, 0.114, 0.133),
        0.38,
        0.86,
        ("steel_black", "steel_blackened"),
    ),
    "Mat_Brushed_Steel": (
        (0.760, 0.785, 0.815),
        0.24,
        0.90,
        ("brushed_steel", "steel_brushed"),
    ),
    "Mat_Int_Oak_Oiled": (
        (0.643, 0.498, 0.337),
        0.42,
        0.00,
        ("oak_oiled", "oak_floor"),
    ),
    "Mat_Birch_Bark": (
        (0.765, 0.725, 0.660),
        0.84,
        0.00,
        ("birch_bark", "bark_birch"),
    ),
    "Mat_Firewood_Inner": (
        (0.643, 0.471, 0.290),
        0.76,
        0.00,
        ("firewood_inner", "cedar_interior"),
    ),
    "Mat_Int_Saddle_Leather": (
        (0.420, 0.247, 0.141),
        0.38,
        0.00,
        ("saddle_leather",),
    ),
    "Mat_Int_Linen_Oatmeal": (
        (0.761, 0.725, 0.675),
        0.82,
        0.00,
        ("linen_oatmeal",),
    ),
    "Mat_Charred_Logs": (
        (0.032, 0.024, 0.020),
        0.95,
        0.00,
        ("charred_logs",),
    ),
}


# ---------------------------------------------------------------------------
# Coordinate Conversion & Material Resolution
# ---------------------------------------------------------------------------


def t2b(pt: Sequence[float]) -> Vector:
    """Convert Three.js Y-up (x, y, z) -> Blender Z-up (x, -z, y)."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def b2t(vec: Sequence[float]) -> Tuple[float, float, float]:
    """Convert Blender Z-up (x, y, z) -> Three.js Y-up (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _srgb_to_linear(rgb: Tuple[float, float, float]) -> Tuple[float, float, float]:
    out: List[float] = []
    for c in rgb:
        if c <= 0.04045:
            out.append(c / 12.92)
        else:
            out.append(((c + 0.055) / 1.055) ** 2.4)
    return (out[0], out[1], out[2])


def _create_fallback_pbr(
    name: str,
    color_srgb: Tuple[float, float, float],
    roughness: float,
    metallic: float,
) -> bpy.types.Material:
    """Create a strict lightweight Principled BSDF fallback material."""
    mat = bpy.data.materials.new(name=name)
    if not mat.node_tree:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        nt.nodes.clear()
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    else:
        for node in list(nt.nodes):
            if node.type not in ("BSDF_PRINCIPLED", "OUTPUT_MATERIAL"):
                nt.nodes.remove(node)

    lin = _srgb_to_linear(color_srgb)
    bsdf.inputs["Base Color"].default_value = (lin[0], lin[1], lin[2], 1.0)
    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = float(metallic)
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.0
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.5
    mat.diffuse_color = (lin[0], lin[1], lin[2], 1.0)
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


def _resolve_material(
    mat_name: str,
    materials_arg: Optional[dict],
) -> bpy.types.Material:
    """Reuse an existing scene material by exact name/alias, else create lean fallback."""
    color_srgb, roughness, metallic, aliases = _MATERIAL_SPECS[mat_name]
    if isinstance(materials_arg, dict):
        hit = materials_arg.get(mat_name)
        if isinstance(hit, bpy.types.Material):
            return hit
        for key in aliases:
            hit = materials_arg.get(key)
            if isinstance(hit, bpy.types.Material):
                return hit
        by_name = {
            v.name: v
            for v in materials_arg.values()
            if isinstance(v, bpy.types.Material)
        }
        if mat_name in by_name:
            return by_name[mat_name]

    existing = bpy.data.materials.get(mat_name)
    if existing is not None:
        return existing

    return _create_fallback_pbr(mat_name, color_srgb, roughness, metallic)


def _resolve_palette(materials_arg: Optional[dict]) -> Dict[str, bpy.types.Material]:
    """Resolve all 9 standard materials for the woodshed service vignette."""
    return {
        "rack_steel": _resolve_material("Mat_Firewood_Rack", materials_arg),
        "forged_steel": _resolve_material("Mat_Int_Steel_Blackened", materials_arg),
        "honed_steel": _resolve_material("Mat_Brushed_Steel", materials_arg),
        "oak": _resolve_material("Mat_Int_Oak_Oiled", materials_arg),
        "birch_bark": _resolve_material("Mat_Birch_Bark", materials_arg),
        "split_wood": _resolve_material("Mat_Firewood_Inner", materials_arg),
        "leather": _resolve_material("Mat_Int_Saddle_Leather", materials_arg),
        "canvas": _resolve_material("Mat_Int_Linen_Oatmeal", materials_arg),
        "dark_chip": _resolve_material("Mat_Charred_Logs", materials_arg),
    }


# ---------------------------------------------------------------------------
# Metric UVs, Mesh Finalization & Watertight BMesh Sculpting Primitives
# ---------------------------------------------------------------------------


def _apply_metric_box_uv(bm: bmesh.types.BMesh, scale: float = 1.0) -> None:
    """Assign world-metric tri-planar box-projected UVs into `UVMap`."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        face.normal_update()
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x * scale, co.y * scale
            elif ay >= ax and ay >= az:
                u, v = co.x * scale, co.z * scale
            else:
                u, v = co.y * scale, co.z * scale
            loop[uv_layer].uv = (u, v)


def _link_to_parent_collection(obj: bpy.types.Object, parent: bpy.types.Object) -> None:
    cols = list(parent.users_collection) if parent and parent.users_collection else [bpy.context.scene.collection]
    for col in cols:
        if obj.name not in col.objects:
            col.objects.link(obj)


def _finalize_mesh_object(
    name: str,
    bm: bmesh.types.BMesh,
    parent: bpy.types.Object,
    materials: Sequence[bpy.types.Material],
    uv_scale: float = 1.0,
) -> Tuple[bpy.types.Object, int, List[str]]:
    """Recalculate outward normals, generate metric UVs, compact slots, and bind to parent."""
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    _apply_metric_box_uv(bm, scale=uv_scale)

    used_indices = sorted({f.material_index for f in bm.faces})
    remap = {old_idx: new_idx for new_idx, old_idx in enumerate(used_indices)}
    for f in bm.faces:
        f.material_index = remap[f.material_index]
    compact_mats = [materials[i] for i in used_indices]

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for m in compact_mats:
        mesh.materials.append(m)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    _link_to_parent_collection(obj, parent)
    obj.parent = parent
    obj.location = Vector((0.0, 0.0, 0.0))

    tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
    return obj, tris, [m.name for m in compact_mats]


def _add_box_t(
    bm: bmesh.types.BMesh,
    tmin: Sequence[float],
    tmax: Sequence[float],
    mat_idx: int,
    smooth: bool = False,
) -> None:
    """Add a closed 12-tri axis-aligned box in Three.js world space."""
    bmin = t2b((tmin[0], tmin[1], tmax[2]))
    bmax = t2b((tmax[0], tmax[1], tmin[2]))
    dx, dy, dz = bmax.x - bmin.x, bmax.y - bmin.y, bmax.z - bmin.z
    if dx <= 1e-6 or dy <= 1e-6 or dz <= 1e-6:
        return
    xf = Matrix.Translation((bmin + bmax) * 0.5) @ Matrix.Diagonal((dx, dy, dz, 1.0))
    ret = bmesh.ops.create_cube(bm, size=1.0, matrix=xf)
    vset = set(ret["verts"])
    for f in bm.faces:
        if all(v in vset for v in f.verts):
            f.material_index = mat_idx
            f.smooth = smooth


def _add_rect_frame_loop_t(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    y0: float,
    y1: float,
    z0: float,
    z1: float,
    tube: float,
    mat_idx: int,
) -> None:
    """Build a watertight 32-tri welded rectangular steel frame loop in Three.js XY at span [z0, z1]."""
    yb0, yb1 = -z1, -z0
    xi0, xi1 = x0 + tube, x1 - tube
    zi0, zi1 = y0 + tube, y1 - tube

    outer_xy = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    inner_xy = [(xi0, zi0), (xi1, zi0), (xi1, zi1), (xi0, zi1)]

    of_v = [bm.verts.new(Vector((px, yb0, pz))) for px, pz in outer_xy]
    ob_v = [bm.verts.new(Vector((px, yb1, pz))) for px, pz in outer_xy]
    if_v = [bm.verts.new(Vector((px, yb0, pz))) for px, pz in inner_xy]
    ib_v = [bm.verts.new(Vector((px, yb1, pz))) for px, pz in inner_xy]

    for k in range(4):
        kn = (k + 1) % 4
        for verts in (
            (of_v[k], of_v[kn], if_v[kn], if_v[k]),  # -Y front face
            (ib_v[k], ib_v[kn], ob_v[kn], ob_v[k]),  # +Y back face
            (ob_v[k], ob_v[kn], of_v[kn], of_v[k]),  # outer rim
            (if_v[k], if_v[kn], ib_v[kn], ib_v[k]),  # inner opening rim
        ):
            f = bm.faces.new(verts)
            f.material_index = mat_idx
            f.smooth = False


def _add_beveled_split_billet_t(
    bm: bmesh.types.BMesh,
    center_t: Sequence[float],
    length: float,
    half_w: float,
    height: float,
    axis: str,
    yaw_rad: float,
    roll_rad: float,
    pitch_rad: float,
    mat_bark: int,
    mat_split: int,
    bevel_len: float = 0.014,
    ground_y: Optional[float] = None,
) -> None:
    """Build a 20-tri watertight 3-sided split-grain billet with 45-deg beveled ends.

    Cross-section forms an authentic hand-split wedge: bark along bottom/outer face
    and two freshly split pale heartwood planes meeting at an apex ridge, with
    chamfered split-grain end caps.
    """
    hl = length * 0.5
    bl = min(bevel_len, hl * 0.35)
    # 3-vertex cross-section around centroid in local YZ (extruded along local X)
    prof_yz = [
        (-half_w, -height * 0.36),
        (+half_w, -height * 0.36),
        (0.03 * half_w, +height * 0.64),
    ]
    base_rot = 0.0 if axis == "x" else math.pi * 0.5
    xf = (
        Matrix.Translation(t2b(center_t))
        @ Matrix.Rotation(base_rot + yaw_rad, 4, "Z")
        @ Matrix.Rotation(pitch_rad, 4, "Y")
        @ Matrix.Rotation(roll_rad, 4, "X")
    )

    stations = [
        (-hl, 0.68),
        (-hl + bl, 1.00),
        (+hl - bl, 1.00),
        (+hl, 0.68),
    ]
    rings: List[List[bmesh.types.BMVert]] = []
    all_verts: List[bmesh.types.BMVert] = []
    for lx, sc in stations:
        ring = [bm.verts.new(xf @ Vector((lx, py * sc, pz * sc))) for py, pz in prof_yz]
        rings.append(ring)
        all_verts.extend(ring)

    if ground_y is not None:
        min_z_b = min(v.co.z for v in all_verts)
        dz = float(ground_y) - min_z_b
        for v in all_verts:
            v.co.z += dz

    # End caps (split grain)
    f_cap0 = bm.faces.new((rings[0][2], rings[0][1], rings[0][0]))
    f_cap0.material_index = mat_split
    f_cap0.smooth = False
    f_cap1 = bm.faces.new((rings[-1][0], rings[-1][1], rings[-1][2]))
    f_cap1.material_index = mat_split
    f_cap1.smooth = False

    # Bevel collars & main shaft
    for r_i in range(3):
        r0, r1 = rings[r_i], rings[r_i + 1]
        is_shaft = r_i == 1
        for k in range(3):
            kn = (k + 1) % 3
            f = bm.faces.new((r0[k], r1[k], r1[kn], r0[kn]))
            if is_shaft and k == 0:
                f.material_index = mat_bark
                f.smooth = True
            else:
                f.material_index = mat_split
                f.smooth = False


def _add_ring_extrusion(
    bm: bmesh.types.BMesh,
    rings: Sequence[Sequence[bmesh.types.BMVert]],
    ring_mats: Sequence[int],
    cap_start_mat: Optional[int],
    cap_end_mat: Optional[int],
    smooth_sides: Sequence[bool],
) -> None:
    """Connect closed N-vertex loops into a watertight manifold solid."""
    n_seg = len(rings[0])
    for r_i in range(len(rings) - 1):
        r0, r1 = rings[r_i], rings[r_i + 1]
        m_idx = ring_mats[r_i]
        sm = smooth_sides[r_i]
        for k in range(n_seg):
            kn = (k + 1) % n_seg
            f = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
            f.material_index = m_idx
            f.smooth = sm

    if cap_start_mat is not None:
        f0 = bm.faces.new(tuple(reversed(rings[0])))
        f0.material_index = cap_start_mat
        f0.smooth = False
    if cap_end_mat is not None:
        f1 = bm.faces.new(tuple(rings[-1]))
        f1.material_index = cap_end_mat
        f1.smooth = False


def _add_trapezoid_strap_t(
    bm: bmesh.types.BMesh,
    center_t: Sequence[float],
    axis: str,
    band_len: float,
    half_w_bot: float,
    half_w_top: float,
    y_bot: float,
    y_top: float,
    mat_idx: int,
) -> None:
    """Build a 12-tri tapered trapezoidal leather strap snugly cinching a 3-billet bundle."""
    cx, _, cz = float(center_t[0]), float(center_t[1]), float(center_t[2])
    hl = band_len * 0.5
    if axis == "x":
        r0 = [
            bm.verts.new(t2b((cx - hl, y_bot, cz - half_w_bot))),
            bm.verts.new(t2b((cx - hl, y_bot, cz + half_w_bot))),
            bm.verts.new(t2b((cx - hl, y_top, cz + half_w_top))),
            bm.verts.new(t2b((cx - hl, y_top, cz - half_w_top))),
        ]
        r1 = [
            bm.verts.new(t2b((cx + hl, y_bot, cz - half_w_bot))),
            bm.verts.new(t2b((cx + hl, y_bot, cz + half_w_bot))),
            bm.verts.new(t2b((cx + hl, y_top, cz + half_w_top))),
            bm.verts.new(t2b((cx + hl, y_top, cz - half_w_top))),
        ]
    else:
        r0 = [
            bm.verts.new(t2b((cx - half_w_bot, y_bot, cz - hl))),
            bm.verts.new(t2b((cx + half_w_bot, y_bot, cz - hl))),
            bm.verts.new(t2b((cx + half_w_top, y_top, cz - hl))),
            bm.verts.new(t2b((cx - half_w_top, y_top, cz - hl))),
        ]
        r1 = [
            bm.verts.new(t2b((cx - half_w_bot, y_bot, cz + hl))),
            bm.verts.new(t2b((cx + half_w_bot, y_bot, cz + hl))),
            bm.verts.new(t2b((cx + half_w_top, y_top, cz + hl))),
            bm.verts.new(t2b((cx - half_w_top, y_top, cz + hl))),
        ]
    _add_ring_extrusion(
        bm,
        rings=(r0, r1),
        ring_mats=(mat_idx,),
        cap_start_mat=mat_idx,
        cap_end_mat=mat_idx,
        smooth_sides=(False,),
    )


# ---------------------------------------------------------------------------
# Mesh 1: Low Slatted Steel/Oak Rack + Cross-Stacked Kindling Bundles
# ---------------------------------------------------------------------------


def _build_kindling_rack_and_bundles(
    mats: Dict[str, bpy.types.Material],
    parent: bpy.types.Object,
) -> Tuple[bpy.types.Object, int, List[str]]:
    """Build `CD_26_Kindling_Rack_Bundles`: low slatted rack + 2-tier cross-stacked kindling."""
    bm = bmesh.new()
    mat_list = [
        mats["rack_steel"],   # 0
        mats["oak"],          # 1
        mats["birch_bark"],   # 2
        mats["split_wood"],   # 3
        mats["leather"],      # 4
    ]

    # Footprint cleanly tucked south of Cabin_Firewood_Shed (Z <= 1.053)
    # X: [-4.770, -4.540], Z: [1.085, 1.395], Y: [0.000, 0.310]
    rx0, rx1 = -4.770, -4.540
    rz0, rz1 = 1.085, 1.395
    tube = 0.018

    # 1. Two welded blackened-steel closed loop side frames grounded at Y = 0.000 (64 tris)
    # Bottom runner sits at Y=[0.000, 0.018], top crossbar at Y=[0.292, 0.310]
    _add_rect_frame_loop_t(bm, rx0, rx1, 0.000, 0.310, rz0, rz0 + tube, tube=tube, mat_idx=0)
    _add_rect_frame_loop_t(bm, rx0, rx1, 0.000, 0.310, rz1 - tube, rz1, tube=tube, mat_idx=0)

    # Mid shelf steel support crossbars at Y=[0.174, 0.190] (24 tris)
    _add_box_t(bm, [rx0 + tube, 0.174, rz0], [rx1 - tube, 0.190, rz0 + tube], mat_idx=0)
    _add_box_t(bm, [rx0 + tube, 0.174, rz1 - tube], [rx1 - tube, 0.190, rz1], mat_idx=0)

    # 2. Four oiled-oak shelf slats: 2 lower (Y=[0.018, 0.032]), 2 upper (Y=[0.190, 0.204]) (48 tris)
    for sx0, sx1 in ((-4.742, -4.670), (-4.640, -4.568)):
        _add_box_t(bm, [sx0, 0.018, rz0 + 0.004], [sx1, 0.032, rz1 - 0.004], mat_idx=1)
        _add_box_t(bm, [sx0, 0.190, rz0 + 0.004], [sx1, 0.204, rz1 - 0.004], mat_idx=1)

    # 3. Lower-tier kindling bundle (3 beveled split billets oriented along X, Y=[0.032..0.146]) (60 tris)
    # Beveled split-grain ends face outward toward -X and +X
    lower_billets = [
        # (center_t, length, half_w, height, yaw, roll, pitch)
        ((-4.655, 0.054, 1.202), 0.244, 0.030, 0.044,  0.03,  0.14,  0.01),
        ((-4.652, 0.054, 1.278), 0.238, 0.029, 0.042, -0.04, -0.18, -0.01),
        ((-4.656, 0.098, 1.240), 0.242, 0.030, 0.044,  0.02,  2.10,  0.02),
    ]
    for c_t, ln, hw, ht, yw, rl, pt in lower_billets:
        _add_beveled_split_billet_t(
            bm, c_t, ln, hw, ht, axis="x", yaw_rad=yw, roll_rad=rl, pitch_rad=pt, mat_bark=2, mat_split=3
        )
    # Saddle-leather tie strap cinching lower bundle around X=-4.655 (12 tris trapezoidal collar)
    _add_trapezoid_strap_t(
        bm,
        center_t=(-4.655, 0.080, 1.240),
        axis="x",
        band_len=0.024,
        half_w_bot=0.068,
        half_w_top=0.028,
        y_bot=0.031,
        y_top=0.126,
        mat_idx=4,
    )

    # 4. Upper-tier cross-stacked kindling bundle (3 beveled split billets oriented along Z, Y=[0.204..0.312]) (60 tris)
    # Oriented 90 deg perpendicular to lower bundle so split ends face +Z and -Z
    upper_billets = [
        ((-4.692, 0.226, 1.240), 0.296, 0.029, 0.042, -0.03, -0.16,  0.01),
        ((-4.618, 0.226, 1.238), 0.290, 0.030, 0.043,  0.03,  0.20, -0.01),
        ((-4.655, 0.268, 1.242), 0.294, 0.029, 0.043, -0.02, -2.05,  0.01),
    ]
    for c_t, ln, hw, ht, yw, rl, pt in upper_billets:
        _add_beveled_split_billet_t(
            bm, c_t, ln, hw, ht, axis="z", yaw_rad=yw, roll_rad=rl, pitch_rad=pt, mat_bark=2, mat_split=3
        )
    # Saddle-leather tie strap cinching upper bundle around Z=1.240 (12 tris trapezoidal collar)
    _add_trapezoid_strap_t(
        bm,
        center_t=(-4.655, 0.252, 1.240),
        axis="z",
        band_len=0.024,
        half_w_bot=0.068,
        half_w_top=0.028,
        y_bot=0.203,
        y_top=0.296,
        mat_idx=4,
    )

    return _finalize_mesh_object("CD_26_Kindling_Rack_Bundles", bm, parent, mat_list, uv_scale=1.4)


# ---------------------------------------------------------------------------
# Mesh 2: Birch Chopping Block, Embedded Axe, Wedge, Gloves & Wood-Chip Basket
# ---------------------------------------------------------------------------


def _add_chopping_block(
    bm: bmesh.types.BMesh,
    center_xz: Tuple[float, float],
    mat_bark: int,
    mat_top: int,
) -> None:
    """Build an organic 8-sided weathered birch chopping block grounded at Y=0.000 (44 tris)."""
    cx, cz = center_xz
    n_sides = 8
    r_base = 0.132
    r_shoulder = 0.120
    r_top = 0.111
    y_shoulder = 0.402
    y_top = 0.420

    # Subtle deterministic organic trunk irregularity
    rad_jitter = [1.0 + 0.032 * math.sin(k * 2.3 + 0.7) for k in range(n_sides)]

    ring_bot: List[bmesh.types.BMVert] = []
    ring_sh: List[bmesh.types.BMVert] = []
    ring_top: List[bmesh.types.BMVert] = []
    for k in range(n_sides):
        ang = (k / n_sides) * math.tau + 0.22
        ca, sa = math.cos(ang), math.sin(ang)
        j = rad_jitter[k]
        ring_bot.append(bm.verts.new(t2b((cx + ca * r_base * j, 0.000, cz + sa * r_base * j))))
        ring_sh.append(bm.verts.new(t2b((cx + ca * r_shoulder * j, y_shoulder, cz + sa * r_shoulder * j))))
        ring_top.append(bm.verts.new(t2b((cx + ca * r_top * j, y_top, cz + sa * r_top * j))))

    _add_ring_extrusion(
        bm,
        rings=(ring_bot, ring_sh, ring_top),
        ring_mats=(mat_bark, mat_top),
        cap_start_mat=mat_bark,
        cap_end_mat=mat_top,
        smooth_sides=(True, False),
    )


def _add_embedded_splitting_axe(
    bm: bmesh.types.BMesh,
    bite_three: Tuple[float, float, float],
    mat_forged: int,
    mat_honed: int,
    mat_oak: int,
) -> None:
    """Build a forged splitting axe embedded cleanly at ~22 deg into the block top (56 tris)."""
    bite_b = t2b(bite_three)
    # Tilt upward toward North-West (-X, +Y_bl) so handle clears gloves & rack cleanly
    tilt_m = Matrix.Rotation(math.radians(-16.0), 4, "Y") @ Matrix.Rotation(math.radians(-15.0), 4, "X")
    axe_xf = Matrix.Translation(bite_b) @ tilt_m @ Matrix.Rotation(math.radians(22.0), 4, "Z")

    # 1. Forged wedge axe head (local X = poll->bit, local Y = thickness, local Z = vertical along eye)
    # Bit edge embeds slightly below Z=0.0 so a crisp 16mm brushed-steel honed bevel gleams above the bite
    head_stations = [
        # (x0, x1, half_y, z_bot, z_top)
        (-0.072, -0.056, 0.017, 0.022, 0.074),  # poll back
        (-0.022,  0.012, 0.020, 0.018, 0.078),  # eye cheeks
        ( 0.032,  0.050, 0.010, 0.012, 0.082),  # honed bevel shoulder (16mm gleam visible above wood!)
        ( 0.052,  0.068, 0.002, -0.006, 0.086), # cutting edge biting cleanly into block
    ]
    # Build 4-ring tapered splitting head along poll -> bit
    head_rings: List[List[bmesh.types.BMVert]] = []
    for x0, x1, hy, zb, zt in head_stations:
        xm = 0.5 * (x0 + x1)
        pts = [
            Vector((xm, -hy, zb)),
            Vector((xm, +hy, zb)),
            Vector((xm, +hy, zt)),
            Vector((xm, -hy, zt)),
        ]
        head_rings.append([bm.verts.new(axe_xf @ p) for p in pts])

    _add_ring_extrusion(
        bm,
        rings=head_rings,
        ring_mats=(mat_forged, mat_forged, mat_honed),
        cap_start_mat=mat_forged,
        cap_end_mat=mat_honed,
        smooth_sides=(False, False, False),
    )

    # 2. Curved ergonomic oiled-oak helve rising from axe eye (+Z) w/ steel overstrike collar (28 tris)
    helve_stations = [
        # (cx, cy, cz, rx, ry)
        (-0.005, 0.000, 0.034, 0.015, 0.012),  # eye base
        (-0.004, 0.000, 0.118, 0.014, 0.011),  # overstrike steel collar top
        ( 0.006, 0.000, 0.285, 0.013, 0.010),  # mid ergonomic swell
        (-0.008, 0.000, 0.455, 0.017, 0.012),  # flared fawn's-foot pommel
    ]
    helve_rings: List[List[bmesh.types.BMVert]] = []
    for cx, cy, cz, rx, ry in helve_stations:
        pts = [
            Vector((cx - rx, cy, cz)),
            Vector((cx, cy - ry, cz)),
            Vector((cx + rx, cy, cz)),
            Vector((cx, cy + ry, cz)),
        ]
        helve_rings.append([bm.verts.new(axe_xf @ p) for p in pts])

    _add_ring_extrusion(
        bm,
        rings=helve_rings,
        ring_mats=(mat_forged, mat_oak, mat_oak),
        cap_start_mat=mat_oak,
        cap_end_mat=mat_oak,
        smooth_sides=(True, True, True),
    )


def _add_draped_work_gloves(
    bm: bmesh.types.BMesh,
    block_center_xz: Tuple[float, float],
    mat_canvas: int,
    mat_leather: int,
) -> None:
    """Sculpt a pair of heavy canvas & saddle-leather work gloves draped on the block rim (72 tris)."""
    bx, bz = block_center_xz
    glove_specs = [
        # (azimuth_deg, radial_shift, y_lift, yaw_offset_deg)
        (132.0, 0.000, 0.000, -10.0),
        (106.0, 0.003, 0.009, +14.0),
    ]
    for az_deg, r_off, y_lift, yaw_off in glove_specs:
        az = math.radians(az_deg)
        # Anchor at chopping block top rim (r ~ 0.095 at Y=0.420, draping outward to r=0.132 at Y=0.352)
        anchor_b = t2b((bx + math.cos(az) * 0.088, 0.421 + y_lift, bz + math.sin(az) * 0.088))
        g_xf = (
            Matrix.Translation(anchor_b)
            @ Matrix.Rotation(-az + math.radians(yaw_off), 4, "Z")
        )

        # 4-station continuous arched glove body: cuff -> wrist -> palm bend -> drooping fingers
        # Local +X points radially outward over the block edge; +Z points upward
        body_stations = [
            # (lx, lz_bot, lz_top, half_w)
            (-0.048, 0.000, 0.015, 0.029),  # canvas gauntlet cuff inner edge
            (-0.006, 0.000, 0.017, 0.026),  # canvas/leather wrist seam
            ( 0.028, -0.008, 0.009, 0.027), # leather palm bending over chamfered rim
            ( 0.044, -0.068, -0.054, 0.024),# drooping curled fingers beside bark cheek
        ]
        body_rings: List[List[bmesh.types.BMVert]] = []
        for lx, zb, zt, hw in body_stations:
            pts = [
                Vector((lx, -hw, zb)),
                Vector((lx, +hw, zb)),
                Vector((lx, +hw, zt)),
                Vector((lx, -hw, zt)),
            ]
            body_rings.append([bm.verts.new(g_xf @ p) for p in pts])

        _add_ring_extrusion(
            bm,
            rings=body_rings,
            ring_mats=(mat_canvas, mat_leather, mat_leather),
            cap_start_mat=mat_canvas,
            cap_end_mat=mat_leather,
            smooth_sides=(True, True, True),
        )

        # Articulated opposing saddle-leather thumb (3-sided tapered prism, 8 tris)
        t_p0 = g_xf @ Vector((0.008, 0.020, 0.006))
        t_p1 = g_xf @ Vector((0.029, 0.038, -0.015))
        t_dir = (t_p1 - t_p0).normalized()
        up = Vector((0.0, 0.0, 1.0))
        side = t_dir.cross(up).normalized()
        up_o = side.cross(t_dir).normalized()
        r_tb, r_tt = 0.009, 0.0055
        tri_off = [side * 0.9 + up_o * 0.5, -side * 0.9 + up_o * 0.5, -up_o * 0.9]
        r_base = [bm.verts.new(t_p0 + d * r_tb) for d in tri_off]
        r_tip = [bm.verts.new(t_p1 + d * r_tt) for d in tri_off]
        _add_ring_extrusion(
            bm,
            rings=(r_base, r_tip),
            ring_mats=(mat_leather,),
            cap_start_mat=mat_leather,
            cap_end_mat=mat_leather,
            smooth_sides=(True,),
        )


def _add_angular_wood_chip_t(
    bm: bmesh.types.BMesh,
    center_t: Sequence[float],
    size_xyz: Tuple[float, float, float],
    euler_rad: Tuple[float, float, float],
    mat_idx: int,
    ground_y: Optional[float] = None,
) -> None:
    """Build an 8-tri angular split wood chip wedge in Three.js space."""
    sx, sy, sz = size_xyz
    xf = Matrix.Translation(t2b(center_t)) @ Euler(euler_rad, "XYZ").to_matrix().to_4x4()
    prof = [(-sx * 0.5, -sz * 0.45), (+sx * 0.5, -sz * 0.35), (0.08 * sx, +sz * 0.55)]
    r0 = [bm.verts.new(xf @ Vector((px, py, -sy * 0.5))) for px, py in prof]
    r1 = [bm.verts.new(xf @ Vector((px * 0.72, py * 0.72, +sy * 0.5))) for px, py in prof]
    if ground_y is not None:
        all_v = r0 + r1
        dz = float(ground_y) - min(v.co.z for v in all_v)
        for v in all_v:
            v.co.z += dz
    _add_ring_extrusion(
        bm,
        rings=(r0, r1),
        ring_mats=(mat_idx,),
        cap_start_mat=mat_idx,
        cap_end_mat=mat_idx,
        smooth_sides=(False,),
    )


def _add_woodchip_basket(
    bm: bmesh.types.BMesh,
    center_xz: Tuple[float, float],
    mat_oak: int,
    mat_steel: int,
    mat_dark: int,
    mat_chip: int,
    mat_bark: int,
) -> None:
    """Build a slatted oak & blackened-steel wire kindling basket filled with wood chips (165 tris)."""
    cx, cz = center_xz
    n_sides = 5
    ang0 = 0.18
    r_base = 0.084
    r_top_stave = 0.098
    h_basket = 0.184
    cos_half = math.cos(math.pi / n_sides)

    # 1. Pentagonal oiled-oak bottom base plate grounded at Y = 0.000 (16 tris)
    b_bot: List[bmesh.types.BMVert] = []
    b_top: List[bmesh.types.BMVert] = []
    for k in range(n_sides):
        ang = (k / n_sides) * math.tau + ang0 + math.pi / n_sides
        ca, sa = math.cos(ang), math.sin(ang)
        rc = r_base / cos_half
        b_bot.append(bm.verts.new(t2b((cx + ca * rc, 0.000, cz + sa * rc))))
        b_top.append(bm.verts.new(t2b((cx + ca * rc, 0.015, cz + sa * rc))))
    _add_ring_extrusion(
        bm,
        rings=(b_bot, b_top),
        ring_mats=(mat_oak,),
        cap_start_mat=mat_oak,
        cap_end_mat=mat_oak,
        smooth_sides=(False,),
    )

    # 2. Five flared slatted oiled-oak staves seated flush inside the outer steel hoop (5 x 12 = 60 tris)
    stave_len = 0.168
    stave_tilt = math.atan2(r_top_stave - (r_base - 0.005), stave_len)
    for k in range(n_sides):
        ang = (k / n_sides) * math.tau + ang0
        ca, sa = math.cos(ang), math.sin(ang)
        r_mid = 0.5 * ((r_base - 0.005) + r_top_stave)
        st_pos = t2b((cx + ca * r_mid, 0.014 + stave_len * 0.5, cz + sa * r_mid))
        st_xf = (
            Matrix.Translation(st_pos)
            @ Matrix.Rotation(-ang, 4, "Z")
            @ Matrix.Rotation(stave_tilt, 4, "Y")
        )
        ht, hw, hh = 0.0045, 0.023, stave_len * 0.5
        corners = [
            (-ht, -hw, -hh), (+ht, -hw, -hh), (+ht, +hw, -hh), (-ht, +hw, -hh),
            (-ht, -hw, +hh), (+ht, -hw, +hh), (+ht, +hw, +hh), (-ht, +hw, +hh),
        ]
        sv = [bm.verts.new(st_xf @ Vector(c)) for c in corners]
        for qi in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6), (1, 2, 6, 5), (3, 0, 4, 7)):
            f = bm.faces.new((sv[qi[0]], sv[qi[1]], sv[qi[2]], sv[qi[3]]))
            f.material_index = mat_oak
            f.smooth = False

    # 3. Top blackened-steel band rim flush around outer stave faces at Y=[0.170..0.186] (30 tris)
    rim_rings: List[List[bmesh.types.BMVert]] = []
    rim_prof = [
        ((r_top_stave - 0.006) / cos_half, h_basket - 0.014),
        ((r_top_stave + 0.007) / cos_half, h_basket - 0.014),
        ((r_top_stave + 0.005) / cos_half, h_basket + 0.002),
    ]
    for k in range(n_sides):
        ang = (k / n_sides) * math.tau + ang0 + math.pi / n_sides
        ca, sa = math.cos(ang), math.sin(ang)
        rim_rings.append([bm.verts.new(t2b((cx + ca * rr, ry, cz + sa * rr))) for rr, ry in rim_prof])
    for k in range(n_sides):
        kn = (k + 1) % n_sides
        for s in range(3):
            sn = (s + 1) % 3
            f = bm.faces.new((rim_rings[k][s], rim_rings[kn][s], rim_rings[kn][sn], rim_rings[k][sn]))
            f.material_index = mat_steel
            f.smooth = False

    # 4. Solid layered interior wood-chip fill mound grounded on oak base Y=0.015..0.145 (19 tris)
    m_bot = []
    m_mid = []
    for k in range(n_sides):
        ang = (k / n_sides) * math.tau + ang0 + math.pi / n_sides
        ca, sa = math.cos(ang), math.sin(ang)
        m_bot.append(bm.verts.new(t2b((cx + ca * 0.078, 0.015, cz + sa * 0.078))))
        m_mid.append(bm.verts.new(t2b((cx + ca * 0.088, 0.118, cz + sa * 0.088))))
    m_apex = bm.verts.new(t2b((cx - 0.006, 0.148, cz + 0.005)))
    f_mbot = bm.faces.new(tuple(reversed(m_bot)))
    f_mbot.material_index = mat_dark
    f_mbot.smooth = False
    for k in range(n_sides):
        kn = (k + 1) % n_sides
        f_side = bm.faces.new((m_bot[k], m_bot[kn], m_mid[kn], m_mid[k]))
        f_side.material_index = mat_dark
        f_side.smooth = False
        f_top = bm.faces.new((m_mid[k], m_mid[kn], m_apex))
        f_top.material_index = mat_dark
        f_top.smooth = False

    # 5. Five angular split wood chips (3 embedded atop basket chip bed + 2 fallen beside block) (40 tris)
    chip_specs = [
        ((cx - 0.022, 0.138, cz - 0.016), (0.052, 0.016, 0.032), (0.22, -0.28, 0.60), mat_chip, None),
        ((cx + 0.022, 0.140, cz + 0.012), (0.054, 0.015, 0.030), (-0.28, 0.20, -0.75), mat_bark, None),
        ((cx - 0.002, 0.144, cz + 0.026), (0.048, 0.016, 0.028), (0.14, 0.34, 1.35), mat_chip, None),
        # Two stray wood chips resting flush on gravel at Y=0.000 beside the chopping block
        ((-4.775, 0.005, 1.682), (0.044, 0.011, 0.026), (0.02, 0.04, 0.42), mat_chip, 0.0),
        ((-4.575, 0.005, 1.702), (0.038, 0.011, 0.024), (-0.03, -0.02, -1.10), mat_bark, 0.0),
    ]
    for pos_t, sz, rot_e, cmat, gy in chip_specs:
        _add_angular_wood_chip_t(bm, pos_t, sz, rot_e, cmat, ground_y=gy)


def _build_chopping_block_axe_and_basket(
    mats: Dict[str, bpy.types.Material],
    parent: bpy.types.Object,
) -> Tuple[bpy.types.Object, int, List[str]]:
    """Build `CD_26_ChoppingBlock_Axe_Basket`: block, axe, wedge, gloves, basket & chips."""
    bm = bmesh.new()
    mat_list = [
        mats["birch_bark"],    # 0
        mats["split_wood"],    # 1
        mats["forged_steel"],  # 2
        mats["honed_steel"],   # 3
        mats["oak"],           # 4
        mats["canvas"],        # 5
        mats["leather"],       # 6
        mats["rack_steel"],    # 7
        mats["dark_chip"],     # 8
    ]

    block_xz = (-4.670, 1.555)
    basket_xz = (-4.670, 1.845)

    # 1. Weathered birch chopping block grounded at Y = 0.000 (44 tris)
    _add_chopping_block(bm, block_xz, mat_bark=0, mat_top=1)

    # 2. Forged splitting axe embedded into north-east top face (56 tris)
    _add_embedded_splitting_axe(
        bm,
        bite_three=(-4.642, 0.408, 1.515),
        mat_forged=2,
        mat_honed=3,
        mat_oak=4,
    )

    # 3. Freshly split birch wood wedge leaning cleanly at visible south-east front flank at Y=0.000 (20 tris)
    # Foot sits flush at Y=0.000 between block and basket, leaning toward block center (-4.670, 1.555)
    _add_beveled_split_billet_t(
        bm,
        center_t=(-4.578, 0.105, 1.682),
        length=0.220,
        half_w=0.038,
        height=0.054,
        axis="x",
        yaw_rad=-0.88,    # -X leans inward toward block center (-4.670, 1.555)
        roll_rad=-0.22,
        pitch_rad=1.18,   # +pitch lifts -X end up onto block cheek, +X foot rests at Y=0.000
        mat_bark=0,
        mat_split=1,
        bevel_len=0.015,
        ground_y=0.0,
    )

    # 4. Pair of sculpted heavy canvas & saddle-leather work gloves draped on south-west rim (72 tris)
    _add_draped_work_gloves(bm, block_xz, mat_canvas=5, mat_leather=6)

    # 5. Slatted oak & blackened-steel wire wood-chip basket w/ angular wood chips (178 tris)
    _add_woodchip_basket(
        bm,
        basket_xz,
        mat_oak=4,
        mat_steel=7,
        mat_dark=8,
        mat_chip=1,
        mat_bark=0,
    )

    return _finalize_mesh_object("CD_26_ChoppingBlock_Axe_Basket", bm, parent, mat_list, uv_scale=1.5)


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    materials: dict | None = None,
) -> dict:
    """Build west-eave woodshed life details under `groups["Cabin_Static"]`."""
    cabin_static = groups.get("Cabin_Static") if isinstance(groups, dict) else None
    if cabin_static is None:
        raise ValueError("build_detail: groups['Cabin_Static'] is required")

    # Sanity alignment check against layout foundation/deck limits
    fnd_min = layout.get("architecture", {}).get("foundation", {}).get("box", {}).get("min", [-4.4, 0.0, -3.2])
    deck_min = layout.get("architecture", {}).get("floors", {}).get("deckFront", {}).get("box", {}).get("min", [-4.8, 0.06, 2.2])
    if float(fnd_min[0]) < -4.45 or float(deck_min[2]) < 2.15:
        raise ValueError("Unexpected foundation/deck boundary in layout for west woodshed alcove")

    mats = _resolve_palette(materials)
    obj1, tris1, mats1 = _build_kindling_rack_and_bundles(mats, cabin_static)
    obj2, tris2, mats2 = _build_chopping_block_axe_and_basket(mats, cabin_static)

    total_tris = tris1 + tris2
    used_materials = sorted(set(mats1) | set(mats2))
    return {
        "module": MODULE_NAME,
        "objects": [obj1.name, obj2.name],
        "triangles": total_tris,
        "materials": used_materials,
    }


# ---------------------------------------------------------------------------
# Standalone Verification & Diagnostic Harness
# ---------------------------------------------------------------------------


def _world_aabb_three(obj: bpy.types.Object) -> Tuple[Tuple[float, float, float], Tuple[float, float, float]]:
    mw = obj.matrix_world
    pts = [b2t(mw @ Vector(corner)) for corner in obj.bound_box]
    mins = (min(p[0] for p in pts), min(p[1] for p in pts), min(p[2] for p in pts))
    maxs = (max(p[0] for p in pts), max(p[1] for p in pts), max(p[2] for p in pts))
    return mins, maxs


def _aabb_overlap_3d(
    amin: Sequence[float],
    amax: Sequence[float],
    bmin: Sequence[float],
    bmax: Sequence[float],
    margin: float = 0.015,
) -> bool:
    return (
        amin[0] < bmax[0] + margin
        and amax[0] > bmin[0] - margin
        and amin[1] < bmax[1] + margin
        and amax[1] > bmin[1] - margin
        and amin[2] < bmax[2] + margin
        and amax[2] > bmin[2] - margin
    )


def _run_standalone_verification() -> None:
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with layout_path.open("r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    cabin_static = bpy.data.objects.new("Cabin_Static", None)
    bpy.context.scene.collection.objects.link(cabin_static)

    result = build_detail(layout, {"Cabin_Static": cabin_static}, materials=None)
    bpy.context.view_layer.update()

    assert result["module"] == MODULE_NAME, f"Unexpected module name: {result['module']}"
    obj_names = result["objects"]
    assert 1 <= len(obj_names) <= 2, f"Expected 1-2 merged objects, got {obj_names}"

    counted_tris = 0
    aabbs: Dict[str, Tuple[Tuple[float, float, float], Tuple[float, float, float]]] = {}

    for oname in obj_names:
        assert oname.startswith("CD_26_"), f"Object must start with CD_26_: {oname}"
        obj = bpy.data.objects.get(oname)
        assert obj is not None and obj.type == "MESH", f"Missing mesh object: {oname}"
        assert obj.parent is cabin_static, f"{oname} must be parented to Cabin_Static"

        mesh = obj.data
        uv_layer = mesh.uv_layers.get("UVMap")
        assert uv_layer is not None, f"{oname} missing UVMap"
        assert len(uv_layer.data) == len(mesh.loops) and len(mesh.loops) > 0, f"{oname} empty UVMap"
        for uv_item in uv_layer.data:
            assert math.isfinite(uv_item.uv[0]) and math.isfinite(uv_item.uv[1]), f"{oname} non-finite UV"

        for v in mesh.vertices:
            assert all(math.isfinite(c) for c in v.co), f"{oname} non-finite vertex"

        assert len(mesh.polygons) > 0, f"{oname} has zero polygons"
        for poly in mesh.polygons:
            assert poly.area > 1e-8, f"{oname} degenerate face area {poly.area}"
            assert poly.normal.length > 0.99, f"{oname} invalid normal {poly.normal.length}"

        bm_chk = bmesh.new()
        bm_chk.from_mesh(mesh)
        non_manifold = [e for e in bm_chk.edges if not e.is_manifold]
        bm_chk.free()
        assert len(non_manifold) == 0, f"{oname} has {len(non_manifold)} non-manifold edges"

        assert len(mesh.materials) > 0, f"{oname} has zero materials"
        for mat in mesh.materials:
            assert mat is not None and mat.node_tree is not None, f"{oname} invalid material"
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            assert bsdf is not None, f"{mat.name} missing Principled BSDF"
            assert abs(float(bsdf.inputs["Coat Weight"].default_value)) < 1e-5, f"{mat.name} Coat Weight != 0"
            assert abs(float(bsdf.inputs["Sheen Weight"].default_value)) < 1e-5, f"{mat.name} Sheen Weight != 0"
            assert abs(float(bsdf.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-5, (
                f"{mat.name} Specular IOR Level != 0.5"
            )

        otris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
        counted_tris += otris
        bmin, bmax = _world_aabb_three(obj)
        aabbs[oname] = (bmin, bmax)
        assert abs(bmin[1] - 0.0) < 0.002, f"{oname} not grounded at Y=0.0: min_y={bmin[1]:.4f}"
        print(
            f"[CD_26] {oname}: {otris} tris | "
            f"Three.js BBox X[{bmin[0]:.4f}, {bmax[0]:.4f}] "
            f"Y[{bmin[1]:.4f}, {bmax[1]:.4f}] Z[{bmin[2]:.4f}, {bmax[2]:.4f}]"
        )

    assert counted_tris == result["triangles"], f"Tri mismatch: {counted_tris} != {result['triangles']}"
    assert TRI_BUDGET_MIN <= counted_tris <= TRI_BUDGET_MAX, (
        f"Triangle budget violation: {counted_tris} not in [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}]"
    )

    # Anti-collision checks against West Firewood Shed, Cabin Walls/Sill, Flagstones, Deck, Bollards & Shrub
    obstacles: List[Tuple[str, Sequence[float], Sequence[float]]] = [
        ("Cabin_Firewood_Shed", [-4.776, -0.010, 0.027], [-4.418, 1.251, 1.053]),
        ("Cabin_Walls_Exterior_West", [-4.413, 0.280, -3.200], [-4.160, 6.270, 2.200]),
        ("Cabin_Window_Sill_West", [-4.436, 0.257, 1.108], [-4.360, 0.424, 2.210]),
        ("Cabin_Foundation_West", [-4.400, 0.000, -3.200], [4.400, 0.280, 2.200]),
        ("Cabin_Deck_Front", [-4.800, 0.060, 2.200], [5.600, 0.240, 4.800]),
        ("Yard_Basalt_Flagstone_West_2", [-5.288, -0.009, 1.463], [-4.825, 0.042, 2.055]),
        ("Yard_Crevice_Moss_West", [-5.223, 0.006, 1.040], [-4.817, 0.026, 1.460]),
        ("Yard_Drainage_Basin_West", [-5.143, -0.011, -0.499], [-4.495, 0.082, -0.110]),
    ]
    for sh in layout["architecture"]["shrubs"]:
        if sh["id"] == "Shrub_W_Hearth":
            sx, _, sz = sh["position"]
            sr = float(sh["radius"])
            obstacles.append(("Shrub_W_Hearth", [sx - sr, 0.0, sz - sr], [sx + sr, float(sh["height"]), sz + sr]))
    for bol in layout["architecture"]["gardenBollards"]:
        if bol["id"] in ("Bollard_07", "Bollard_08"):
            bx, _, bz = bol["position"]
            br = float(bol["radius"]) + 0.04
            obstacles.append((bol["id"], [bx - br, 0.0, bz - br], [bx + br, float(bol["height"]), bz + br]))

    for oname, (omin, omax) in aabbs.items():
        for obs_name, bmin, bmax in obstacles:
            assert not _aabb_overlap_3d(omin, omax, bmin, bmax, margin=0.015), (
                f"{oname} collides/crowds {obs_name} (<1.5cm clearance)! "
                f"obj=({omin}..{omax}) vs obs=({bmin}..{bmax})"
            )

    print(
        f"[CD_26] PASS | total_tris={counted_tris} (budget {TRI_BUDGET_MIN}-{TRI_BUDGET_MAX}) | "
        f"materials={len(result['materials'])} ({', '.join(result['materials'])})"
    )


if __name__ == "__main__":
    _run_standalone_verification()
