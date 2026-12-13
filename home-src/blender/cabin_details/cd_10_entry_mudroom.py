"""Blender 5.3 Entry Mudroom Micro-Detail Builder (`cd_10_entry_mudroom.py`).

Builds a refined Nordic entry mudroom nook tucked cleanly into the unobstructed
solid interior cedar spine wall niche (`Wall_Interior_Spine_Ground` Living face at
`X = 0.48`, `Z = [-1.36, -0.52]`) beneath the upper floating stair flight (`Leg 2`):
  1. Slender slatted oiled-walnut entry bench grounded at `Y = 0.28` with splayed
     tapered legs, brushed-brass ankle ferrules, and slatted lower shoe shelf.
  2. 1 pair of cognac leather Chelsea boots resting on the slatted under-shelf plus
     1 pair of cozy cream-wool house slippers tucked neatly under the bench on floor `Y = 0.28`.
  3. Wall-mounted oiled-walnut & flared brushed-brass peg rail mounted flush on
     `X = 0.480` with a sculpted hanging charcoal wool overcoat and oatmeal canvas tote.

Spatial clearance guarantees (Three.js Y-up meters):
  - Clears `Prop_Front_Door` hinge `[-3.38, 0.28, 2.08]` inward swing arc & corridor (>2.2m)
  - Clears `Door_Front_Entry` / `Win_South_*` / `Win_West_*` glass (0% on glass)
  - Clears `Prop_Main_Dimmer` `[0.46, 1.38, -1.52]` (`Z >= -1.36`, >=10cm south)
  - Clears `Portal_Living_Study_Corridor` (`Z >= -1.75` by >=39cm)
  - Clears `Living_Sectional_Sofa` (`X <= -1.06` by >=1.12m) & `Living_Houseplant_Corner`
  - Clears `Stairs_Ground_To_Loft` treads, Leg 2 stringer soffit (>=25cm below),
    Leg 2 glass balustrade (`X=-0.706` by >=82cm), and mid-landing (`Z<=0.74`).

Coordinate convention:
    Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front].
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

_MODULE_NAME = "cd_10_entry_mudroom"
_MIN_TRIS = 350
_MAX_TRIS = 650

# Primary Living Room spine-wall under-stair mudroom placement (Three.js meters)
_WALL_FACE_X = 0.480
_BASEBOARD_CLEAR_X = 0.464  # keeps >=6mm clear of 10mm baseboard (X=0.470)


# ---------------------------------------------------------------------------
# Coordinate & Color Helpers
# ---------------------------------------------------------------------------


def three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def blender_to_three(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _srgb_to_linear(c: float) -> float:
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        1.0,
    )


# ---------------------------------------------------------------------------
# Material Resolution (+0 Draw Calls / Lightweight Principled Fallback)
# ---------------------------------------------------------------------------


def _resolve_material(
    materials: dict[str, bpy.types.Material] | None,
    pal_keys: Sequence[str],
    mat_name: str,
    fallback_hex: str,
    *,
    roughness: float = 0.60,
    metallic: float = 0.0,
) -> bpy.types.Material:
    """Reuse an existing scene/palette material or build a clean lightweight Principled BSDF fallback."""
    if materials:
        if mat_name in materials and materials[mat_name] is not None:
            return materials[mat_name]
        for key in pal_keys:
            mat = materials.get(key)
            if mat is not None:
                return mat

    existing = bpy.data.materials.get(mat_name)
    if existing is not None:
        return existing

    mat = bpy.data.materials.new(name=mat_name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def _set_inp(name: str, val: Any) -> None:
        inp = bsdf.inputs.get(name)
        if inp is not None:
            inp.default_value = val

    _set_inp("Base Color", _hex_to_linear_rgba(fallback_hex))
    _set_inp("Metallic", metallic)
    _set_inp("Roughness", roughness)
    _set_inp("Coat Weight", 0.0)
    _set_inp("Sheen Weight", 0.0)
    _set_inp("Specular IOR Level", 0.5)
    return mat


def _build_material_slots(
    materials: dict[str, bpy.types.Material] | None,
) -> dict[str, bpy.types.Material]:
    return {
        "walnut": _resolve_material(
            materials, ("walnut",), "Mat_Int_Walnut_Oiled", "#5c3b23", roughness=0.42
        ),
        "brass": _resolve_material(
            materials, ("brass", "brushed_brass"), "Mat_Int_Brass_Brushed", "#c99b56", roughness=0.28, metallic=0.92
        ),
        "saddle_leather": _resolve_material(
            materials, ("saddle_leather",), "Mat_Int_Saddle_Leather", "#6b3f24", roughness=0.38
        ),
        "leather_dark": _resolve_material(
            materials, ("leather_dark",), "Mat_Int_Leather_Dark", "#211f21", roughness=0.48
        ),
        "wool_cream": _resolve_material(
            materials, ("rug_cream", "wool_cream"), "Mat_Int_Wool_Rug_Cream", "#c8bfb2", roughness=0.88
        ),
        "boucle_charcoal": _resolve_material(
            materials, ("boucle_charcoal",), "Mat_Int_Boucle_Charcoal", "#26282d", roughness=0.86
        ),
        "linen_oatmeal": _resolve_material(
            materials, ("linen_oatmeal",), "Mat_Int_Linen_Oatmeal", "#c2b9ac", roughness=0.84
        ),
    }


# ---------------------------------------------------------------------------
# BMesh Construction & Triplanar Metric UVMap Helpers
# ---------------------------------------------------------------------------


def _apply_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Create metric-scale triplanar box-projected UVMap."""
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


def _finalize_bmesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: list[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    uv_scale: float = 1.0,
) -> bpy.types.Object:
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for mat in materials:
        mesh.materials.append(mat)
    _apply_box_uv(mesh, scale=uv_scale)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


def _add_box_three(
    bm: bmesh.types.BMesh,
    bmin_t: Sequence[float],
    bmax_t: Sequence[float],
    *,
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Add an axis-aligned box from Three.js min/max bounds."""
    cx = 0.5 * (bmin_t[0] + bmax_t[0])
    cy = 0.5 * (bmin_t[1] + bmax_t[1])
    cz = 0.5 * (bmin_t[2] + bmax_t[2])
    sx = abs(bmax_t[0] - bmin_t[0])
    sy = abs(bmax_t[1] - bmin_t[1])
    sz = abs(bmax_t[2] - bmin_t[2])
    xf = Matrix.Translation(three_to_blender((cx, cy, cz))) @ Matrix.Diagonal((sx, sz, sy, 1.0))
    ret = bmesh.ops.create_cube(bm, size=1.0, matrix=xf)
    vset = set(ret["verts"])
    faces: list[bmesh.types.BMFace] = []
    for f in bm.faces:
        if all(v in vset for v in f.verts):
            f.material_index = mat_idx
            f.smooth = smooth
            faces.append(f)
    return faces


def _add_closed_loft(
    bm: bmesh.types.BMesh,
    rings_bl: Sequence[Sequence[Vector]],
    *,
    band_mats: Sequence[int] | None = None,
    mat_idx: int = 0,
    cap_start: bool = True,
    cap_end: bool = True,
    cap_start_mat: int | None = None,
    cap_end_mat: int | None = None,
    smooth_sides: bool = True,
    smooth_caps: bool = False,
) -> list[bmesh.types.BMFace]:
    """Build a watertight manifold loft across equal-length Blender vertex rings."""
    n_rings = len(rings_bl)
    n_seg = len(rings_bl[0])
    bm_rings = [[bm.verts.new(p) for p in ring] for ring in rings_bl]
    created_faces: list[bmesh.types.BMFace] = []

    for ri in range(n_rings - 1):
        r0, r1 = bm_rings[ri], bm_rings[ri + 1]
        mi = band_mats[ri] if band_mats is not None else mat_idx
        for si in range(n_seg):
            sj = (si + 1) % n_seg
            f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
            f.material_index = mi
            f.smooth = smooth_sides
            created_faces.append(f)

    if cap_start:
        f_st = bm.faces.new(list(reversed(bm_rings[0])))
        f_st.material_index = mat_idx if cap_start_mat is None else cap_start_mat
        f_st.smooth = smooth_caps
        created_faces.append(f_st)
    if cap_end:
        f_en = bm.faces.new(list(bm_rings[-1]))
        f_en.material_index = mat_idx if cap_end_mat is None else cap_end_mat
        f_en.smooth = smooth_caps
        created_faces.append(f_en)

    bmesh.ops.recalc_face_normals(bm, faces=created_faces)
    return created_faces


def _circle_ring_bl(center_bl: Vector, radius: float, segments: int, axis: str = "Z") -> list[Vector]:
    pts: list[Vector] = []
    for i in range(segments):
        ang = (2.0 * math.pi * i) / segments
        ca, sa = math.cos(ang) * radius, math.sin(ang) * radius
        if axis == "Z":
            pts.append(center_bl + Vector((ca, sa, 0.0)))
        elif axis == "X":
            pts.append(center_bl + Vector((0.0, ca, sa)))
        else:
            pts.append(center_bl + Vector((ca, 0.0, sa)))
    return pts


def _square_ring_bl(center_bl: Vector, half_size: float) -> list[Vector]:
    """Axis-aligned square ring in Blender XY plane for crisp tapered Nordic legs."""
    return [
        center_bl + Vector((-half_size, -half_size, 0.0)),
        center_bl + Vector((half_size, -half_size, 0.0)),
        center_bl + Vector((half_size, half_size, 0.0)),
        center_bl + Vector((-half_size, half_size, 0.0)),
    ]


def _xform_rings(
    rings_local: Sequence[Sequence[Vector]],
    origin_three: Sequence[float],
    rot_euler_bl: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> list[list[Vector]]:
    """Transform local Three-oriented-into-Blender-Z rings by rotation and Three.js world translation."""
    rot_m = Euler(rot_euler_bl, "XYZ").to_matrix()
    orig_bl = three_to_blender(origin_three)
    return [[orig_bl + (rot_m @ p) for p in ring] for ring in rings_local]


# ---------------------------------------------------------------------------
# 1. Slatted Walnut Entry Bench + Cognac Leather Boots + Wool House Slippers
# ---------------------------------------------------------------------------


def _build_entry_bench(
    bm: bmesh.types.BMesh,
    ground_y: float,
    *,
    mat_walnut: int,
    mat_brass: int,
) -> dict[str, float]:
    """Build slender slatted walnut entry bench grounded at `Y = 0.280`."""
    x_min, x_max = 0.118, _BASEBOARD_CLEAR_X  # [0.118, 0.464], depth = 0.346m
    z_min, z_max = -1.360, -0.520             # length = 0.840m
    seat_top_y = ground_y + 0.440             # 0.720m
    slat_thick = 0.024
    seat_bot_y = seat_top_y - slat_thick      # 0.696m
    apron_bot_y = seat_bot_y - 0.036          # 0.660m
    shelf_bot_y = ground_y + 0.116            # 0.396m
    shelf_top_y = ground_y + 0.138            # 0.418m

    # 4 splayed tapered square-section Nordic walnut legs with brushed-brass ankle ferrules
    leg_specs = [
        (0.148, z_min + 0.055, 0.140, z_min + 0.040),
        (0.432, z_min + 0.055, 0.440, z_min + 0.040),
        (0.148, z_max - 0.055, 0.140, z_max - 0.040),
        (0.432, z_max - 0.055, 0.440, z_max - 0.040),
    ]
    ferrule_y = ground_y + 0.028
    for tx, tz, bx, bz in leg_specs:
        t_ferr = (ferrule_y - ground_y) / (seat_bot_y - ground_y)
        fx = bx + (tx - bx) * t_ferr
        fz = bz + (tz - bz) * t_ferr
        r_bot = _square_ring_bl(three_to_blender((bx, ground_y, bz)), 0.0105)
        r_mid = _square_ring_bl(three_to_blender((fx, ferrule_y, fz)), 0.0115)
        r_top = _square_ring_bl(three_to_blender((tx, seat_bot_y, tz)), 0.0155)
        _add_closed_loft(
            bm,
            [r_bot, r_mid, r_top],
            band_mats=[mat_brass, mat_walnut],
            cap_start_mat=mat_brass,
            cap_end_mat=mat_walnut,
            smooth_sides=False,
        )

    # Recessed under-seat perimeter apron frame (leaves light gaps cleanly visible under slats)
    rail_t = 0.020
    _add_box_three(bm, (0.148 - rail_t * 0.5, apron_bot_y, z_min + 0.048), (0.148 + rail_t * 0.5, seat_bot_y, z_max - 0.048), mat_idx=mat_walnut)
    _add_box_three(bm, (0.432 - rail_t * 0.5, apron_bot_y, z_min + 0.048), (0.432 + rail_t * 0.5, seat_bot_y, z_max - 0.048), mat_idx=mat_walnut)
    _add_box_three(bm, (0.158, apron_bot_y, z_min + 0.045), (0.422, seat_bot_y, z_min + 0.045 + rail_t), mat_idx=mat_walnut)
    _add_box_three(bm, (0.158, apron_bot_y, z_max - 0.045 - rail_t), (0.422, seat_bot_y, z_max - 0.045), mat_idx=mat_walnut)

    # 4 crisp longitudinal oiled-walnut seat slats (7.2cm wide, 1.9cm shadow gaps)
    n_seat_slats = 4
    slat_w = 0.072
    total_span_x = x_max - x_min
    gap_x = (total_span_x - n_seat_slats * slat_w) / (n_seat_slats - 1)
    for si in range(n_seat_slats):
        sx0 = x_min + si * (slat_w + gap_x)
        _add_box_three(bm, (sx0, seat_bot_y, z_min), (sx0 + slat_w, seat_top_y, z_max), mat_idx=mat_walnut)

    # Lower slatted walnut shoe shelf (2 cross-bearers + 3 longitudinal slats)
    _add_box_three(bm, (0.146, shelf_bot_y, z_min + 0.046), (0.434, shelf_bot_y + 0.011, z_min + 0.064), mat_idx=mat_walnut)
    _add_box_three(bm, (0.146, shelf_bot_y, z_max - 0.064), (0.434, shelf_bot_y + 0.011, z_max - 0.046), mat_idx=mat_walnut)
    shelf_slat_y0 = shelf_bot_y + 0.011
    for cx_s in (0.204, 0.290, 0.376):
        _add_box_three(bm, (cx_s - 0.031, shelf_slat_y0, z_min + 0.040), (cx_s + 0.031, shelf_top_y, z_max - 0.040), mat_idx=mat_walnut)

    return {
        "x_min": x_min,
        "x_max": x_max,
        "z_min": z_min,
        "z_max": z_max,
        "seat_top_y": seat_top_y,
        "shelf_top_y": shelf_top_y,
        "shelf_bot_y": shelf_bot_y,
        "apron_bot_y": apron_bot_y,
    }


def _shoe_profile_6pt(x_front: float, x_back: float, half_w: float, z_val: float) -> list[Vector]:
    """6-point rounded-almond shoe/boot cross-section facing -X in Blender local space."""
    x_toe = x_front * 0.94 + x_back * 0.06
    x_ball = 0.42 * x_front + 0.58 * x_back
    return [
        Vector((x_toe, -half_w * 0.48, z_val)),
        Vector((x_ball, -half_w, z_val)),
        Vector((x_back, -half_w * 0.68, z_val)),
        Vector((x_back, half_w * 0.68, z_val)),
        Vector((x_ball, half_w, z_val)),
        Vector((x_toe, half_w * 0.48, z_val)),
    ]


def _oval_profile_5pt(x_front: float, x_back: float, half_w: float, z_val: float) -> list[Vector]:
    """5-point rounded ankle-shaft cross-section facing -X in Blender local space."""
    x_mid = 0.40 * x_front + 0.60 * x_back
    return [
        Vector((x_front, 0.0, z_val)),
        Vector((x_mid, -half_w, z_val)),
        Vector((x_back, -half_w * 0.72, z_val)),
        Vector((x_back, half_w * 0.72, z_val)),
        Vector((x_mid, half_w, z_val)),
    ]


def _add_cognac_boot(
    bm: bmesh.types.BMesh,
    origin_three: tuple[float, float, float],
    yaw_rad: float,
    *,
    mat_leather: int,
    mat_sole: int,
) -> None:
    """Sculpt a sleek Nordic cognac Chelsea boot (~56 tris) grounded at origin_three[1]."""
    # 1. Dark stacked sole & welt base (local Blender Z = 0.000 .. 0.015)
    sole_rings = _xform_rings(
        [
            _shoe_profile_6pt(-0.124, 0.118, 0.044, 0.000),
            _shoe_profile_6pt(-0.126, 0.120, 0.045, 0.015),
        ],
        origin_three,
        (0.0, 0.0, yaw_rad),
    )
    _add_closed_loft(bm, sole_rings, mat_idx=mat_sole, smooth_sides=True)

    # 2. Sculpted cognac leather foot vamp (rounded almond toe box -> angled instep)
    vamp_rings = _xform_rings(
        [
            _shoe_profile_6pt(-0.122, 0.114, 0.043, 0.015),
            _shoe_profile_6pt(-0.088, 0.106, 0.036, 0.045),
        ],
        origin_three,
        (0.0, 0.0, yaw_rad),
    )
    _add_closed_loft(bm, vamp_rings, mat_idx=mat_leather, smooth_sides=True)

    # 3. Upright Chelsea ankle shaft rising cleanly from mid-foot/heel up to cuff
    shaft_rings = _xform_rings(
        [
            _oval_profile_5pt(-0.012, 0.106, 0.036, 0.038),
            _oval_profile_5pt(-0.004, 0.108, 0.038, 0.154),
        ],
        origin_three,
        (0.0, 0.0, yaw_rad),
    )
    _add_closed_loft(
        bm,
        shaft_rings,
        mat_idx=mat_leather,
        cap_end_mat=mat_sole,  # subtle dark interior collar contrast
        smooth_sides=True,
    )


def _add_wool_slipper(
    bm: bmesh.types.BMesh,
    origin_three: tuple[float, float, float],
    yaw_rad: float,
    *,
    mat_wool: int,
    mat_sole: int,
) -> None:
    """Sculpt a cozy Nordic felted-wool house slipper (~40 tris) grounded at origin_three[1]."""
    # Dark suede/leather sole pad (Z = 0.000 .. 0.010)
    sole_rings = _xform_rings(
        [
            _shoe_profile_6pt(-0.110, 0.105, 0.042, 0.000),
            _shoe_profile_6pt(-0.112, 0.106, 0.043, 0.010),
        ],
        origin_three,
        (0.0, 0.0, yaw_rad),
    )
    _add_closed_loft(bm, sole_rings, mat_idx=mat_sole, smooth_sides=True)

    # Cozy felted-wool mule hood (rounded toe, arched over instep with warm open heel)
    upper_rings = _xform_rings(
        [
            _shoe_profile_6pt(-0.108, 0.032, 0.041, 0.010),
            _shoe_profile_6pt(-0.072, 0.020, 0.033, 0.052),
        ],
        origin_three,
        (0.0, 0.0, yaw_rad),
    )
    _add_closed_loft(bm, upper_rings, mat_idx=mat_wool, smooth_sides=True)


# ---------------------------------------------------------------------------
# 2. Wall-Mounted Walnut & Brass Peg Rail + Wool Overcoat + Canvas Tote
# ---------------------------------------------------------------------------


def _build_peg_rail_and_garments(
    bm: bmesh.types.BMesh,
    *,
    mat_walnut: int,
    mat_brass: int,
    mat_coat: int,
    mat_tote: int,
    mat_strap: int,
) -> None:
    """Mount walnut & flared brass peg rail flush on `X = 0.480` with hanging wool coat & tote."""
    rail_x0, rail_x1 = 0.462, _WALL_FACE_X
    rail_y0, rail_y1 = 1.622, 1.682
    rail_z0, rail_z1 = -1.360, -0.640
    peg_y = 0.5 * (rail_y0 + rail_y1)  # 1.652m
    peg_zs = (-1.270, -1.090, -0.910, -0.730)

    # 1. Walnut mounting rail flush against Wall_Interior_Spine_Ground (X = 0.480)
    _add_box_three(bm, (rail_x0, rail_y0, rail_z0), (rail_x1, rail_y1, rail_z1), mat_idx=mat_walnut)

    # 2. 4 flared Scandinavian turned brushed-brass pegs (5-seg) projecting -X with subtle 5-deg lift
    tilt_rad = math.radians(5.0)
    for pz in peg_zs:
        p_base = three_to_blender((rail_x0 + 0.001, peg_y, pz))
        dx_dir = Vector((-math.cos(tilt_rad), 0.0, math.sin(tilt_rad)))
        p_tip = p_base + dx_dir * 0.058
        r_base = _circle_ring_bl(p_base, 0.0082, 5, "X")
        r_tip = _circle_ring_bl(p_tip, 0.0130, 5, "X")
        _add_closed_loft(bm, [r_base, r_tip], mat_idx=mat_brass, smooth_sides=True)

    # 3. Sculpted Hanging Charcoal Wool Overcoat on Peg 1 (Z = -1.270)
    # 6-point pleated A-line wool cross-section (center lapel fold + softly sloped shoulders)
    coat_cz = -1.265

    def _coat_ring(y_val: float, x_front: float, x_back: float, half_z: float, pleat_x: float) -> list[Vector]:
        xm = 0.45 * x_front + 0.55 * x_back
        pts_t = [
            (x_front + pleat_x, y_val, coat_cz),
            (x_front, y_val, coat_cz - half_z * 0.65),
            (xm, y_val, coat_cz - half_z),
            (x_back, y_val, coat_cz - half_z * 0.68),
            (x_back, y_val, coat_cz + half_z * 0.68),
            (xm, y_val, coat_cz + half_z),
            (x_front, y_val, coat_cz + half_z * 0.65),
        ]
        return [three_to_blender(p) for p in pts_t]

    coat_rings = [
        _coat_ring(1.664, 0.408, 0.456, 0.044, 0.004),  # collar loop hooked on Peg 1
        _coat_ring(1.595, 0.366, 0.456, 0.096, 0.010),  # natural curved shoulder slope
        _coat_ring(1.460, 0.352, 0.456, 0.112, 0.014),  # upper chest / torso drape
        _coat_ring(0.865, 0.336, 0.456, 0.124, 0.018),  # flared wool hem (14.5cm above bench!)
    ]
    _add_closed_loft(bm, coat_rings, mat_idx=mat_coat, smooth_sides=True)

    # Tailored folded wool collar roll resting cleanly over Peg 1
    collar_rings = [
        _circle_ring_bl(three_to_blender((0.420, 1.660, coat_cz)), 0.022, 4, "Z"),
        _circle_ring_bl(three_to_blender((0.426, 1.690, coat_cz)), 0.016, 4, "Z"),
    ]
    _add_closed_loft(bm, collar_rings, mat_idx=mat_coat, smooth_sides=True)

    # Draped hanging sleeve integrated softly along south shoulder of coat
    sleeve_rings = [
        _circle_ring_bl(three_to_blender((0.390, 1.565, coat_cz + 0.096)), 0.032, 4, "Z"),
        _circle_ring_bl(three_to_blender((0.376, 1.090, coat_cz + 0.116)), 0.024, 4, "Z"),
    ]
    _add_closed_loft(bm, sleeve_rings, mat_idx=mat_coat, smooth_sides=True)

    # 4. Hanging Canvas Tote Bag + Saddle-Leather Handles on Peg 4 (Z = -0.730)
    tote_cz = -0.730

    def _tote_ring(y_val: float, x_front: float, x_back: float, half_z: float) -> list[Vector]:
        xm = 0.5 * (x_front + x_back)
        pts_t = [
            (x_front, y_val, tote_cz - half_z * 0.78),
            (xm, y_val, tote_cz - half_z),
            (x_back, y_val, tote_cz - half_z * 0.78),
            (x_back, y_val, tote_cz + half_z * 0.78),
            (xm, y_val, tote_cz + half_z),
            (x_front, y_val, tote_cz + half_z * 0.78),
        ]
        return [three_to_blender(p) for p in pts_t]

    tote_rings = [
        _tote_ring(1.080, 0.372, 0.456, 0.128),  # bottom gusset (36cm above bench top!)
        _tote_ring(1.240, 0.368, 0.456, 0.132),  # softly filled mid belly
        _tote_ring(1.435, 0.402, 0.456, 0.120),  # pinched top opening
    ]
    _add_closed_loft(
        bm,
        tote_rings,
        mat_idx=mat_tote,
        cap_end_mat=mat_coat,  # subtle shadowed bag interior recess at top
        smooth_sides=True,
    )

    # Twin saddle-leather tote handles looping cleanly over Peg 4 down to tote rim
    def _strap_ring(cx: float, cy: float, cz: float, hx: float, hz: float) -> list[Vector]:
        return [
            three_to_blender((cx - hx, cy, cz - hz)),
            three_to_blender((cx + hx, cy, cz - hz)),
            three_to_blender((cx + hx, cy, cz + hz)),
            three_to_blender((cx - hx, cy, cz + hz)),
        ]

    for side_z in (-1.0, 1.0):
        strap_rings = [
            _strap_ring(0.432, 1.430, tote_cz + side_z * 0.068, 0.008, 0.004),
            _strap_ring(0.434, 1.664, tote_cz + side_z * 0.005, 0.008, 0.005),
        ]
        _add_closed_loft(bm, strap_rings, mat_idx=mat_strap, smooth_sides=False)


# ---------------------------------------------------------------------------
# Public Entrypoint (Exact Wave-1 Contract)
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    materials: dict[str, bpy.types.Material] | None = None,
) -> dict[str, Any]:
    """Build the Nordic Entry Mudroom micro-detail inside `groups['Cabin_Static']`."""
    static_grp = groups["Cabin_Static"]
    ground_y = float(layout["architecture"]["groundFloorY"])
    mat_map = _build_material_slots(materials)

    # --- Object 1: CD_10_Entry_Bench_Shoes ---
    bm_bench = bmesh.new()
    bench_mats = [
        mat_map["walnut"],          # 0
        mat_map["brass"],           # 1
        mat_map["saddle_leather"],  # 2
        mat_map["leather_dark"],    # 3
        mat_map["wool_cream"],      # 4
    ]
    bench_info = _build_entry_bench(bm_bench, ground_y, mat_walnut=0, mat_brass=1)

    shelf_y = bench_info["shelf_top_y"]
    _add_cognac_boot(bm_bench, (0.286, shelf_y, -0.790), math.radians(7.0), mat_leather=2, mat_sole=3)
    _add_cognac_boot(bm_bench, (0.296, shelf_y, -0.668), math.radians(-5.0), mat_leather=2, mat_sole=3)

    _add_wool_slipper(bm_bench, (0.178, ground_y, -1.168), math.radians(6.0), mat_wool=4, mat_sole=3)
    _add_wool_slipper(bm_bench, (0.194, ground_y, -1.036), math.radians(-4.0), mat_wool=4, mat_sole=3)

    obj_bench = _finalize_bmesh(
        bm_bench,
        "CD_10_Entry_Bench_Shoes",
        bench_mats,
        static_grp,
        uv_scale=1.0,
    )

    # --- Object 2: CD_10_Wall_Peg_Rail_Coat ---
    bm_rail = bmesh.new()
    rail_mats = [
        mat_map["walnut"],           # 0
        mat_map["brass"],            # 1
        mat_map["boucle_charcoal"],  # 2
        mat_map["linen_oatmeal"],    # 3
        mat_map["saddle_leather"],   # 4
    ]
    _build_peg_rail_and_garments(
        bm_rail,
        mat_walnut=0,
        mat_brass=1,
        mat_coat=2,
        mat_tote=3,
        mat_strap=4,
    )
    obj_rail = _finalize_bmesh(
        bm_rail,
        "CD_10_Wall_Peg_Rail_Coat",
        rail_mats,
        static_grp,
        uv_scale=1.0,
    )

    created = [obj_bench, obj_rail]
    bpy.context.view_layer.update()

    total_tris = sum(
        sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        for obj in created
    )
    used_mats = sorted({m.name for obj in created for m in obj.data.materials if m is not None})

    return {
        "module": _MODULE_NAME,
        "objects": [o.name for o in created],
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Test Harness
# ---------------------------------------------------------------------------


def _world_aabb_three(obj: bpy.types.Object) -> tuple[list[float], list[float]]:
    mw = obj.matrix_world
    mins = [1e9, 1e9, 1e9]
    maxs = [-1e9, -1e9, -1e9]
    for corner in obj.bound_box:
        tx, ty, tz = blender_to_three(mw @ Vector(corner))
        for k, val in enumerate((tx, ty, tz)):
            mins[k] = min(mins[k], val)
            maxs[k] = max(maxs[k], val)
    return mins, maxs


def _box_overlap(a_min: Sequence[float], a_max: Sequence[float], b_min: Sequence[float], b_max: Sequence[float], eps: float = 0.005) -> bool:
    return (
        a_min[0] + eps < b_max[0]
        and a_max[0] - eps > b_min[0]
        and a_min[1] + eps < b_max[1]
        and a_max[1] - eps > b_min[1]
        and a_min[2] + eps < b_max[2]
        and a_max[2] - eps > b_min[2]
    )


def _run_self_test() -> None:
    layout_path = Path(__file__).resolve().parents[1] / "cabin_layout.json"
    with open(layout_path, "r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    for gname in layout["structuralGroups"].keys():
        emp = bpy.data.objects.new(gname, None)
        emp.location = Vector((0.0, 0.0, 0.0))
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    res = build_detail(layout, groups, None)
    bpy.context.view_layer.update()

    errors: list[str] = []
    tris = res["triangles"]
    if not (_MIN_TRIS <= tris <= _MAX_TRIS):
        errors.append(f"Triangle count {tris} outside hard budget [{_MIN_TRIS}..{_MAX_TRIS}]")

    objs = [bpy.data.objects[name] for name in res["objects"]]
    if not (1 <= len(objs) <= 2):
        errors.append(f"Expected 1-2 merged CD_10_* objects, got {len(objs)}")

    for obj in objs:
        if not obj.name.startswith("CD_10_"):
            errors.append(f"Invalid object prefix: {obj.name}")
        if obj.parent is not groups["Cabin_Static"]:
            errors.append(f"Wrong parent for {obj.name}: {obj.parent}")

        mesh = obj.data
        uv_layer = mesh.uv_layers.get("UVMap")
        if uv_layer is None or len(uv_layer.data) == 0:
            errors.append(f"{obj.name} missing metric 'UVMap'")
        else:
            for d in uv_layer.data:
                if math.isnan(d.uv.x) or math.isnan(d.uv.y) or math.isinf(d.uv.x) or math.isinf(d.uv.y):
                    errors.append(f"{obj.name} contains NaN/Inf UVs")
                    break

        for v in mesh.vertices:
            if any(math.isnan(c) or math.isinf(c) for c in v.co):
                errors.append(f"{obj.name} contains NaN/Inf vertex coordinates")
                break

        for poly in mesh.polygons:
            if poly.area <= 1e-8 or poly.normal.length <= 0.9:
                errors.append(f"{obj.name} has degenerate/zero normal on polygon {poly.index}")
                break

        for mat in mesh.materials:
            if mat is None or mat.node_tree is None:
                errors.append(f"{obj.name} has invalid material {mat}")
                continue
            node_types = {n.type for n in mat.node_tree.nodes}
            if node_types != {"BSDF_PRINCIPLED", "OUTPUT_MATERIAL"}:
                errors.append(f"Standalone material {mat.name} uses disallowed nodes: {node_types}")
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            if bsdf is not None:
                for inp_name, exp in (("Coat Weight", 0.0), ("Sheen Weight", 0.0), ("Specular IOR Level", 0.5)):
                    inp = bsdf.inputs.get(inp_name)
                    if inp is None or abs(float(inp.default_value) - exp) > 1e-4:
                        errors.append(f"{mat.name}.{inp_name}={inp.default_value if inp else None} != {exp}")

    # Spatial verification in Three.js Y-up space
    ground_y = float(layout["architecture"]["groundFloorY"])
    bb_bench = _world_aabb_three(bpy.data.objects["CD_10_Entry_Bench_Shoes"])
    bb_rail = _world_aabb_three(bpy.data.objects["CD_10_Wall_Peg_Rail_Coat"])

    if abs(bb_bench[0][1] - ground_y) > 1e-3:
        errors.append(f"Bench not grounded at Y={ground_y}: min_y={bb_bench[0][1]:.4f}")
    if abs(bb_rail[1][0] - _WALL_FACE_X) > 1e-3:
        errors.append(f"Peg rail not flush against wall X={_WALL_FACE_X}: max_x={bb_rail[1][0]:.4f}")

    # Verify zero overlap with all walls, chimney, stairs, dimmer, front door swing & walk corridors
    blockers: list[tuple[str, Sequence[float], Sequence[float]]] = [
        ("Prop_Front_Door_Swing", (-3.49, 0.28, 0.84), (-2.14, 2.70, 2.12)),
        ("Door_Front_Entry_Approach", (-3.25, 0.35, 1.05), (-2.29, 2.20, 4.65)),
        ("Portal_Living_Study_Corridor", (0.15, 0.35, -2.75), (1.15, 2.20, -1.75)),
        ("Prop_Main_Dimmer", (0.43, 1.30, -1.60), (0.49, 1.46, -1.44)),
        ("Living_Sectional_Sofa", (-3.35, 0.28, -1.40), (-1.05, 1.04, 0.00)),
        ("Living_Houseplant_Corner", (-4.05, 0.28, 1.30), (-3.59, 1.00, 1.74)),
        ("Stairs_MidLanding", (-0.72, 0.93, 0.74), (0.48, 1.22, 1.94)),
        ("Stairs_Leg2_WestBalustrade", (-0.72, 0.96, -1.66), (-0.69, 4.24, 0.74)),
    ]
    for wall in layout["architecture"]["walls"]:
        blockers.append((wall["id"], wall["box"]["min"], wall["box"]["max"]))
    for tr in layout["architecture"]["stairs"]["treads"]:
        blockers.append((f"Stair_Tread_{tr['index']}", tr["min"], tr["max"]))
    chim = layout["architecture"]["chimney"]
    blockers.append(("Chimney_Hearth", chim["hearthBaseBox"]["min"], chim["hearthBaseBox"]["max"]))

    # Verify Leg 2 diagonal stringer soffit clearance
    for obj, (omin, omax) in ((bpy.data.objects["CD_10_Entry_Bench_Shoes"], bb_bench), (bpy.data.objects["CD_10_Wall_Peg_Rail_Coat"], bb_rail)):
        for bname, bmin, bmax in blockers:
            if _box_overlap(omin, omax, bmin, bmax, eps=0.006):
                errors.append(f"Collision: {obj.name} overlaps {bname}")
        # Leg 2 sawtooth soffit at omax[2] (largest Z = lowest stringer height)
        z_south = omax[2]
        soffit_y = max(0.935, 0.935 + ((0.58 - z_south) / 2.24) * 1.925)
        if omax[1] > soffit_y - 0.05:
            errors.append(f"Stair soffit clearance failed for {obj.name}: max_y={omax[1]:.3f} >= soffit({soffit_y:.3f}) - 0.05")

    print(f"=== {_MODULE_NAME}.py Standalone Self-Test ===")
    print(f"Total Triangles: {tris} (budget: [{_MIN_TRIS}..{_MAX_TRIS}])")
    print(f"Materials ({len(res['materials'])}): {res['materials']}")
    for obj, (omin, omax) in ((bpy.data.objects["CD_10_Entry_Bench_Shoes"], bb_bench), (bpy.data.objects["CD_10_Wall_Peg_Rail_Coat"], bb_rail)):
        otris = sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        print(
            f"  {obj.name:28s} | {otris:4d} tris | Three AABB: "
            f"X[{omin[0]:.3f}..{omax[0]:.3f}] Y[{omin[1]:.3f}..{omax[1]:.3f}] Z[{omin[2]:.3f}..{omax[2]:.3f}]"
        )

    if errors:
        print("ERRORS FOUND:")
        for e in errors:
            print(f"  - {e}")
        raise SystemExit(1)

    print("ALL CHECKS PASSED: budget, materials, UVMap, normals, grounding, wall-flush & 0 collisions!")


if __name__ == "__main__":
    _run_self_test()
