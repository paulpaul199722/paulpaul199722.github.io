"""Blender 5.3 ultra-craft detail module: Living Espresso Bar Wall Shelving (`cd_07_bar_shelving`).

Adds a Nordic open wall-mounted shelving ensemble on the Living Room North interior
wall (`Wall_North_Exterior`, inner face `Z = -2.96`) directly above `Prop_Espresso_Bar`
(`X = [-2.05, -1.18]`, `Y = 1.62` and `Y = 2.08`), strictly clear of
`Win_North_Living_High` (`X = [-3.6, -2.2]`), `Living_Houseplant_Tall` (`X >= -1.13`),
`Prop_Espresso_Bar` equipment (`Y <= 1.539`), and `loftMezzanine` ceiling (`Y = 3.04`):
  1. Dual oiled-walnut wall shelves (`Y = 1.62`, `Y = 2.08`) flush at `Z = -2.96`
     with 4 slender blackened-steel L-brackets
  2. Stacked handmade stoneware & porcelain ceramic mugs with sculpted C-handles
  3. Glass cold-brew carafe (`CD_07_Glass_Carafe`, `Mat_Int_Glass_Carafe`) with
     turned walnut stopper (opaque stopper merged in `CD_07_Bar_Shelving` for UV2)
  4. Two cylindrical matte-black & brushed-brass tea canisters
  5. Under-shelf slender brushed-brass rail (`Y = 1.574`) with 2 hanging copper
     coffee dosing scoops positioned clear of the E61 machine & bean hopper

Public entrypoint:
    build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict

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


# ---------------------------------------------------------------------------
# Coordinate & Color Utilities
# ---------------------------------------------------------------------------


def three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) meters to Blender (x, -z, y) meters."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def blender_to_three(vec: Vector) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) meters back to Three.js (x, z, -y) meters."""
    return (float(vec.x), float(vec.z), -float(vec.y))


def _srgb_to_linear(c: float) -> float:
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    r = _srgb_to_linear(int(h[0:2], 16) / 255.0)
    g = _srgb_to_linear(int(h[2:4], 16) / 255.0)
    b = _srgb_to_linear(int(h[4:6], 16) / 255.0)
    return (r, g, b, alpha)


# ---------------------------------------------------------------------------
# Lightweight Material Resolution (Shared Reuse + Standalone Principled BSDF)
# ---------------------------------------------------------------------------


def _resolve_material(
    materials: dict[str, bpy.types.Material] | None,
    mat_name: str,
    pal_keys: Sequence[str],
    fallback_hex: str,
    *,
    roughness: float = 0.5,
    metallic: float = 0.0,
    alpha: float = 1.0,
) -> bpy.types.Material:
    """Reuse existing lightweight scene/palette material or build a clean Principled BSDF fallback."""
    if materials is not None:
        direct = materials.get(mat_name)
        if direct is not None:
            return direct
        for pk in pal_keys:
            aliased = materials.get(pk)
            if aliased is not None:
                return aliased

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

    def _set_input(name: str, value: Any) -> None:
        inp = bsdf.inputs.get(name)
        if inp is not None:
            inp.default_value = value

    _set_input("Base Color", _hex_to_linear_rgba(fallback_hex, 1.0))
    _set_input("Metallic", metallic)
    _set_input("Roughness", roughness)
    _set_input("Coat Weight", 0.0)
    _set_input("Sheen Weight", 0.0)
    _set_input("Specular IOR Level", 0.5)
    _set_input("Alpha", alpha)
    if alpha < 0.999 and hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"

    return mat


def _resolve_shelf_materials(
    materials: dict[str, bpy.types.Material] | None,
) -> dict[str, bpy.types.Material]:
    return {
        "walnut_deep": _resolve_material(
            materials,
            "Mat_Int_Walnut_Deep",
            ("walnut_deep", "walnut"),
            "#432a19",
            roughness=0.42,
        ),
        "steel_black": _resolve_material(
            materials,
            "Mat_Int_Steel_Blackened",
            ("steel_black",),
            "#1b1d22",
            roughness=0.38,
            metallic=0.86,
        ),
        "stoneware_clay": _resolve_material(
            materials,
            "Mat_Int_Stoneware_Clay",
            ("stoneware_clay",),
            "#8f7a65",
            roughness=0.78,
        ),
        "ceramic_matte": _resolve_material(
            materials,
            "Mat_Int_Ceramic_Matte_Stone",
            ("ceramic_matte_vase", "ceramic_matte_stone"),
            "#c6bdb1",
            roughness=0.74,
        ),
        "porcelain_white": _resolve_material(
            materials,
            "Mat_Int_Porcelain_White",
            ("porcelain_white",),
            "#e9e5de",
            roughness=0.20,
        ),
        "brass": _resolve_material(
            materials,
            "Mat_Int_Brass_Brushed",
            ("brass",),
            "#c99b56",
            roughness=0.28,
            metallic=0.92,
        ),
        "copper": _resolve_material(
            materials,
            "Mat_Int_Copper_Speaker",
            ("copper_speaker", "copper"),
            "#b86f43",
            roughness=0.26,
            metallic=0.88,
        ),
        "glass_carafe": _resolve_material(
            materials,
            "Mat_Int_Glass_Carafe",
            ("glass_carafe",),
            "#d9e4ea",
            roughness=0.06,
            alpha=0.28,
        ),
    }


# ---------------------------------------------------------------------------
# BMesh Geometric Primitives (Watertight, Metric UVMap, Mixed Smooth/Flat)
# ---------------------------------------------------------------------------


def _apply_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Ensure metric triplanar UVMap named 'UVMap'."""
    uv_layer = mesh.uv_layers.get("UVMap") or mesh.uv_layers.new(name="UVMap")
    uv_data = uv_layer.data
    verts = mesh.vertices
    for poly in mesh.polygons:
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for loop_idx in poly.loop_indices:
            co = verts[mesh.loops[loop_idx].vertex_index].co
            if nz >= nx and nz >= ny:
                uv_data[loop_idx].uv = (co.x * scale, co.y * scale)
            elif nx >= ny:
                uv_data[loop_idx].uv = (co.y * scale, co.z * scale)
            else:
                uv_data[loop_idx].uv = (co.x * scale, co.z * scale)


def _finalize_bmesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: list[bpy.types.Material],
    parent: bpy.types.Object,
) -> bpy.types.Object:
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for mat in materials:
        mesh.materials.append(mat)
    _apply_box_uv(mesh, scale=1.0)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


def _add_box_t(
    bm: bmesh.types.BMesh,
    t_min: Sequence[float],
    t_max: Sequence[float],
    *,
    mat_idx: int,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Create an axis-aligned box from Three.js min/max bounds."""
    p0 = three_to_blender(t_min)
    p1 = three_to_blender(t_max)
    c = (p0 + p1) * 0.5
    sx = abs(p1.x - p0.x)
    sy = abs(p1.y - p0.y)
    sz = abs(p1.z - p0.z)
    prev = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    for v in verts:
        v.co.x = v.co.x * sx + c.x
        v.co.y = v.co.y * sy + c.y
        v.co.z = v.co.z * sz + c.z
    faces = [f for f in bm.faces if f not in prev and f.is_valid]
    for f in faces:
        f.material_index = mat_idx
        f.smooth = smooth
    return faces


def _add_extruded_yz_polygon_t(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    yz_loop: Sequence[tuple[float, float]],
    *,
    mat_idx: int,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Extrude a closed 2D polygon in Three.js (y, z) cleanly along X in [x0, x1]."""
    loop_l = [bm.verts.new(three_to_blender((x0, y, z))) for y, z in yz_loop]
    loop_r = [bm.verts.new(three_to_blender((x1, y, z))) for y, z in yz_loop]
    n = len(yz_loop)
    faces: list[bmesh.types.BMFace] = []
    f_l = bm.faces.new(list(reversed(loop_l)))
    f_r = bm.faces.new(loop_r)
    faces.extend((f_l, f_r))
    for i in range(n):
        j = (i + 1) % n
        faces.append(bm.faces.new((loop_l[i], loop_l[j], loop_r[j], loop_r[i])))
    for f in faces:
        f.material_index = mat_idx
        f.smooth = smooth
    return faces


def _add_lathe_t(
    bm: bmesh.types.BMesh,
    profile_ry: Sequence[tuple[float, float]],
    center_xz: tuple[float, float],
    base_y: float,
    *,
    segments: int = 8,
    cap_bottom: bool = True,
    cap_top: bool = True,
    mat_indices: Sequence[int] | int = 0,
    smooth_sides: bool | Sequence[bool] = True,
    rot_bl: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> list[bmesh.types.BMFace]:
    """Revolve a (radius, height_above_base_y) profile around vertical +Y_three (+Z_bl)."""
    n_prof = len(profile_ry)
    rings: list[list[bmesh.types.BMVert]] = []
    for r, hy in profile_ry:
        row: list[bmesh.types.BMVert] = []
        for si in range(segments):
            ang = (2.0 * math.pi * si) / segments
            row.append(bm.verts.new((math.cos(ang) * r, math.sin(ang) * r, hy)))
        rings.append(row)

    prev = set(bm.faces)
    for ri in range(n_prof - 1):
        m_idx = mat_indices if isinstance(mat_indices, int) else mat_indices[ri]
        is_smooth = smooth_sides if isinstance(smooth_sides, bool) else smooth_sides[ri]
        r0, r1 = rings[ri], rings[ri + 1]
        for si in range(segments):
            sj = (si + 1) % segments
            f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
            f.material_index = m_idx
            f.smooth = is_smooth

    if cap_bottom and profile_ry[0][0] > 1e-5:
        fb = bm.faces.new(list(reversed(rings[0])))
        fb.material_index = mat_indices if isinstance(mat_indices, int) else mat_indices[0]
        fb.smooth = False
    if cap_top and profile_ry[-1][0] > 1e-5:
        ft = bm.faces.new(rings[-1])
        ft.material_index = mat_indices if isinstance(mat_indices, int) else mat_indices[-1]
        ft.smooth = False

    new_faces = [f for f in bm.faces if f not in prev and f.is_valid]
    all_verts = list({v for f in new_faces for v in f.verts})
    center_bl = three_to_blender((center_xz[0], base_y, center_xz[1]))
    xform = Matrix.Translation(center_bl) @ Euler(rot_bl, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=all_verts)
    return new_faces


def _add_swept_tube_bl(
    bm: bmesh.types.BMesh,
    points_bl: Sequence[Vector],
    radius: float,
    *,
    segments: int = 3,
    mat_idx: int = 0,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Sweep an open-ended curved tube along 3D Blender points (ends embed in parent wall)."""
    n_pts = len(points_bl)
    tangents: list[Vector] = []
    for i in range(n_pts):
        if i == 0:
            t = points_bl[1] - points_bl[0]
        elif i == n_pts - 1:
            t = points_bl[-1] - points_bl[-2]
        else:
            t = (points_bl[i + 1] - points_bl[i]).normalized() + (points_bl[i] - points_bl[i - 1]).normalized()
        tangents.append(t.normalized())

    t0 = tangents[0]
    ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.9 else Vector((1.0, 0.0, 0.0))
    n_vec = (ref - t0 * ref.dot(t0)).normalized()
    b_vec = t0.cross(n_vec).normalized()

    rings: list[list[bmesh.types.BMVert]] = []
    for i in range(n_pts):
        if i > 0:
            q = tangents[i - 1].rotation_difference(tangents[i])
            n_vec = q @ n_vec
            n_vec = (n_vec - tangents[i] * n_vec.dot(tangents[i])).normalized()
            b_vec = tangents[i].cross(n_vec).normalized()
        p = points_bl[i]
        row: list[bmesh.types.BMVert] = []
        for si in range(segments):
            ang = (2.0 * math.pi * si) / segments
            offset = (n_vec * math.cos(ang) + b_vec * math.sin(ang)) * radius
            row.append(bm.verts.new(p + offset))
        rings.append(row)

    faces: list[bmesh.types.BMFace] = []
    for i in range(n_pts - 1):
        r0, r1 = rings[i], rings[i + 1]
        for si in range(segments):
            sj = (si + 1) % segments
            f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
            f.material_index = mat_idx
            f.smooth = smooth
            faces.append(f)
    return faces


def _add_mug_with_handle_t(
    bm: bmesh.types.BMesh,
    center_xz: tuple[float, float],
    base_y: float,
    *,
    r_base: float,
    r_top: float,
    height: float,
    handle_ang_rad: float,
    mat_idx: int,
    hollow_rim: bool = True,
) -> None:
    """Sculpt a stoneware/porcelain mug with smooth tapered body & curved C-handle."""
    if hollow_rim:
        profile = [
            (r_base, 0.0),
            (r_top, height),
            (r_top - 0.006, height - 0.010),
        ]
        smooth_bands: bool | Sequence[bool] = (True, False)
    else:
        profile = [
            (r_base, 0.0),
            (r_top, height),
        ]
        smooth_bands = True
    _add_lathe_t(
        bm,
        profile,
        center_xz,
        base_y,
        segments=8,
        cap_bottom=True,
        cap_top=True,
        mat_indices=mat_idx,
        smooth_sides=smooth_bands,
    )

    # Curved 4-point C-handle anchored 4mm inside mug wall (swept ear curve)
    c_bl = three_to_blender((center_xz[0], base_y, center_xz[1]))
    dir_xy = Vector((math.cos(handle_ang_rad), math.sin(handle_ang_rad), 0.0))
    pts = [
        c_bl + dir_xy * (r_top - 0.005) + Vector((0.0, 0.0, height * 0.78)),
        c_bl + dir_xy * (r_top + 0.015) + Vector((0.0, 0.0, height * 0.62)),
        c_bl + dir_xy * (r_top + 0.015) + Vector((0.0, 0.0, height * 0.36)),
        c_bl + dir_xy * (r_base - 0.004) + Vector((0.0, 0.0, height * 0.22)),
    ]
    _add_swept_tube_bl(bm, pts, radius=0.0042, segments=3, mat_idx=mat_idx, smooth=True)


def _add_hanging_scoop_t(
    bm: bmesh.types.BMesh,
    rail_x: float,
    rail_y: float,
    rail_z: float,
    handle_drop: float,
    *,
    mat_idx: int,
) -> None:
    """Build a hanging copper coffee scoop (hooked over rail + slim stem + watertight cup bowl)."""
    # Hook + slim flat handle extruded along X (6-vertex L-hook profile = 20 tris)
    hw = 0.0038  # 7.6mm handle width
    t = 0.0024   # 2.4mm handle thickness
    r_rail = 0.0042
    hook_yz = [
        (rail_y + r_rail + 0.004, rail_z - r_rail - 0.003),
        (rail_y + r_rail + 0.004, rail_z + r_rail + 0.003),
        (rail_y - handle_drop, rail_z + r_rail + 0.003),
        (rail_y - handle_drop, rail_z + r_rail + 0.003 - t),
        (rail_y + r_rail + 0.004 - t, rail_z + r_rail + 0.003 - t),
        (rail_y + r_rail + 0.004 - t, rail_z - r_rail - 0.003),
    ]
    _add_extruded_yz_polygon_t(
        bm,
        rail_x - hw,
        rail_x + hw,
        hook_yz,
        mat_idx=mat_idx,
        smooth=False,
    )

    # Watertight 8-sided copper scoop cup bowl attached cleanly at handle bottom, facing +Z
    bowl_y = rail_y - handle_drop - 0.014
    bowl_z = rail_z + r_rail + 0.003 + 0.008
    bowl_prof = [
        (0.010, -0.009),
        (0.016, 0.009),
        (0.008, -0.004),
    ]
    _add_lathe_t(
        bm,
        bowl_prof,
        (rail_x, bowl_z),
        bowl_y,
        segments=8,
        cap_bottom=True,
        cap_top=True,
        mat_indices=mat_idx,
        smooth_sides=(True, False),
        rot_bl=(math.radians(90.0), 0.0, 0.0),
    )


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    materials: dict[str, bpy.types.Material] | None = None,
) -> dict[str, Any]:
    """Build the Nordic open shelving ensemble above Living Espresso Bar (`CD_07_*`)."""
    static_grp = groups["Cabin_Static"]
    pal = _resolve_shelf_materials(materials)

    # Resolve Wall_North_Exterior interior Z face strictly from layout (expected Z = -2.96)
    wall_north_z = -2.96
    for wall in layout.get("architecture", {}).get("walls", []):
        if wall.get("id") == "Wall_North_Exterior":
            wall_north_z = float(wall["box"]["max"][2])
            break

    x_min, x_max = -2.050, -1.180
    shelf_depth = 0.185
    z_back = wall_north_z                 # -2.960 flush against North interior wall
    z_front = z_back + shelf_depth        # -2.775
    shelf_thick = 0.022
    y_lower_top = 1.620
    y_upper_top = 2.080

    # --- 1. Opaque Static Mesh: CD_07_Bar_Shelving ---
    bm_opaque = bmesh.new()
    opaque_mats = [
        pal["walnut_deep"],      # 0 - walnut shelves & carafe stopper
        pal["steel_black"],      # 1 - slender L-brackets & matte-black canister bodies
        pal["stoneware_clay"],   # 2 - bottom stoneware ceramic mug
        pal["ceramic_matte"],    # 3 - top stacked stoneware ceramic mug
        pal["porcelain_white"],  # 4 - single porcelain mug
        pal["brass"],            # 5 - under-shelf brass rail & tea canister lids
        pal["copper"],           # 6 - hanging copper coffee scoops
    ]

    # 1a. Dual Walnut Wall Shelves (flush at Z = -2.960)
    for y_top in (y_lower_top, y_upper_top):
        _add_box_t(
            bm_opaque,
            (x_min, y_top - shelf_thick, z_back),
            (x_max, y_top, z_front),
            mat_idx=0,
            smooth=False,
        )

    # 1b. Four Slender Blackened-Steel L-Brackets (flush against Z = -2.960 & shelf undersides)
    bracket_t = 0.0055
    bracket_drop = 0.070
    bracket_arm_z = z_back + 0.145
    for y_top in (y_lower_top, y_upper_top):
        y_under = y_top - shelf_thick
        l_yz = [
            (y_under - bracket_drop, z_back),
            (y_under, z_back),
            (y_under, bracket_arm_z),
            (y_under - bracket_t, bracket_arm_z),
            (y_under - bracket_t, z_back + bracket_t),
            (y_under - bracket_drop, z_back + bracket_t),
        ]
        for bx in (-1.940, -1.290):
            _add_extruded_yz_polygon_t(
                bm_opaque,
                bx - 0.007,
                bx + 0.007,
                l_yz,
                mat_idx=1,
                smooth=False,
            )

    # 2. Stacked Stoneware & Porcelain Mugs w/ Handles on Lower Shelf (Y = 1.620)
    # 2-mug stack at left (-1.86, -2.858)
    _add_mug_with_handle_t(
        bm_opaque,
        (-1.860, -2.858),
        y_lower_top,
        r_base=0.035,
        r_top=0.039,
        height=0.072,
        handle_ang_rad=math.radians(-145.0),
        mat_idx=2,
        hollow_rim=False,
    )
    _add_mug_with_handle_t(
        bm_opaque,
        (-1.858, -2.858),
        y_lower_top + 0.072,
        r_base=0.033,
        r_top=0.037,
        height=0.068,
        handle_ang_rad=math.radians(-30.0),
        mat_idx=3,
        hollow_rim=True,
    )
    # Single porcelain mug on lower shelf right (-1.39, -2.858)
    _add_mug_with_handle_t(
        bm_opaque,
        (-1.390, -2.858),
        y_lower_top,
        r_base=0.034,
        r_top=0.038,
        height=0.070,
        handle_ang_rad=math.radians(-145.0),
        mat_idx=4,
        hollow_rim=True,
    )

    # 3a. Walnut Stopper for Glass Cold-Brew Carafe on Upper Shelf Left (-1.850, -2.858)
    carafe_xz = (-1.850, -2.858)
    stopper_prof = [
        (0.020, 0.172),
        (0.029, 0.188),
        (0.026, 0.210),
    ]
    _add_lathe_t(
        bm_opaque,
        stopper_prof,
        carafe_xz,
        y_upper_top,
        segments=6,
        cap_bottom=True,
        cap_top=True,
        mat_indices=0,
        smooth_sides=True,
    )

    # 4. Two Cylindrical Matte-Black & Brushed-Brass Tea Canisters on Upper Shelf Right
    canister_specs = [
        ((-1.465, -2.855), 0.042, 0.122, 0.146),
        ((-1.325, -2.862), 0.039, 0.086, 0.106),
    ]
    for cxz, rad, h_body, h_total in canister_specs:
        _add_lathe_t(
            bm_opaque,
            [(rad, 0.0), (rad, h_body), (rad, h_total)],
            cxz,
            y_upper_top,
            segments=8,
            cap_bottom=True,
            cap_top=True,
            mat_indices=(1, 5),
            smooth_sides=True,
        )

    # 5. Slender Brushed-Brass Rail & 2 Hanging Copper Scoops under Lower Shelf
    rail_y = 1.574
    rail_z = -2.812
    rail_x0, rail_x1 = -1.990, -1.240
    rail_len = rail_x1 - rail_x0
    _add_lathe_t(
        bm_opaque,
        [(0.004, -rail_len * 0.5), (0.004, rail_len * 0.5)],
        (0.5 * (rail_x0 + rail_x1), rail_z),
        rail_y,
        segments=6,
        cap_bottom=True,
        cap_top=True,
        mat_indices=5,
        smooth_sides=True,
        rot_bl=(0.0, math.radians(90.0), 0.0),
    )
    # 2 Brass Standoff Posts anchoring rail flush to Lower Shelf underside (Y = 1.598)
    y_under_lower = y_lower_top - shelf_thick
    for sx in (-1.975, -1.255):
        _add_box_t(
            bm_opaque,
            (sx - 0.004, rail_y, rail_z - 0.004),
            (sx + 0.004, y_under_lower, rail_z + 0.004),
            mat_idx=5,
            smooth=False,
        )

    # 2 Hanging Copper Coffee Scoops (strictly right of E61 machine X=-1.516, above pour-over)
    _add_hanging_scoop_t(bm_opaque, -1.455, rail_y, rail_z, 0.108, mat_idx=6)
    _add_hanging_scoop_t(bm_opaque, -1.335, rail_y, rail_z, 0.096, mat_idx=6)

    obj_opaque = _finalize_bmesh(bm_opaque, "CD_07_Bar_Shelving", opaque_mats, static_grp)

    # --- 2. Dedicated Translucent Glass Object: CD_07_Glass_Carafe ---
    # Separate object using Mat_Int_Glass_Carafe so UV2 lightmap baker auto-excludes it.
    bm_glass = bmesh.new()
    carafe_prof = [
        (0.039, 0.000),
        (0.046, 0.035),
        (0.024, 0.160),
        (0.028, 0.184),
    ]
    _add_lathe_t(
        bm_glass,
        carafe_prof,
        carafe_xz,
        y_upper_top,
        segments=8,
        cap_bottom=True,
        cap_top=True,
        mat_indices=0,
        smooth_sides=True,
    )
    obj_glass = _finalize_bmesh(bm_glass, "CD_07_Glass_Carafe", [pal["glass_carafe"]], static_grp)

    created_objs = [obj_opaque, obj_glass]
    total_tris = 0
    used_mat_names: list[str] = []
    seen_mats: set[str] = set()
    for obj in created_objs:
        obj.data.calc_loop_triangles()
        total_tris += len(obj.data.loop_triangles)
        for mat in obj.data.materials:
            if mat is not None and mat.name not in seen_mats:
                seen_mats.add(mat.name)
                used_mat_names.append(mat.name)

    return {
        "module": "cd_07_bar_shelving",
        "objects": [o.name for o in created_objs],
        "triangles": total_tris,
        "materials": used_mat_names,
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
        for k, v in enumerate((tx, ty, tz)):
            mins[k] = min(mins[k], v)
            maxs[k] = max(maxs[k], v)
    return mins, maxs


def _box_overlap(
    a_min: Sequence[float],
    a_max: Sequence[float],
    b_min: Sequence[float],
    b_max: Sequence[float],
    eps: float = 0.002,
) -> bool:
    return (
        a_min[0] + eps < b_max[0]
        and a_max[0] - eps > b_min[0]
        and a_min[1] + eps < b_max[1]
        and a_max[1] - eps > b_min[1]
        and a_min[2] + eps < b_max[2]
        and a_max[2] - eps > b_min[2]
    )


def _mesh_poly_overlaps_box(
    obj: bpy.types.Object,
    b_min: Sequence[float],
    b_max: Sequence[float],
    eps: float = 0.002,
) -> bool:
    """Check whether any actual polygon AABB of `obj` overlaps a blocker box in Three.js space."""
    mw = obj.matrix_world
    mesh = obj.data
    verts = mesh.vertices
    for poly in mesh.polygons:
        p_min = [1e9, 1e9, 1e9]
        p_max = [-1e9, -1e9, -1e9]
        for vi in poly.vertices:
            tx, ty, tz = blender_to_three(mw @ verts[vi].co)
            for k, val in enumerate((tx, ty, tz)):
                p_min[k] = min(p_min[k], val)
                p_max[k] = max(p_max[k], val)
        if _box_overlap(p_min, p_max, b_min, b_max, eps=eps):
            return True
    return False


def _run_self_test() -> None:
    import os

    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with open(layout_path, "r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    for gname in layout["structuralGroups"].keys():
        emp = bpy.data.objects.new(gname, None)
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    result = build_detail(layout, groups)
    bpy.context.view_layer.update()

    assert result["module"] == "cd_07_bar_shelving"
    assert result["objects"] == ["CD_07_Bar_Shelving", "CD_07_Glass_Carafe"], result["objects"]
    tris = result["triangles"]
    assert 350 <= tris <= 650, f"Triangle count {tris} outside [350, 650]"

    # Verify mesh contracts: UVMap, non-zero normals, NaN check, glass isolation, tris match
    poly_tris = 0
    combined_min = [1e9, 1e9, 1e9]
    combined_max = [-1e9, -1e9, -1e9]
    for oname in result["objects"]:
        obj = bpy.data.objects.get(oname)
        assert obj is not None and obj.type == "MESH", f"Missing mesh {oname}"
        assert obj.parent is groups["Cabin_Static"], f"{oname} not parented to Cabin_Static"
        mesh = obj.data
        assert "UVMap" in mesh.uv_layers, f"{oname} missing UVMap"
        for v in mesh.vertices:
            assert all(math.isfinite(c) for c in v.co), f"Non-finite vertex in {oname}"
        for p in mesh.polygons:
            assert p.normal.length > 0.99, f"Degenerate normal in {oname}"
            poly_tris += max(0, len(p.vertices) - 2)
        if oname == "CD_07_Glass_Carafe":
            assert [m.name for m in mesh.materials] == ["Mat_Int_Glass_Carafe"]
        else:
            assert all(m.name != "Mat_Int_Glass_Carafe" for m in mesh.materials)
        bmin, bmax = _world_aabb_three(obj)
        for k in range(3):
            combined_min[k] = min(combined_min[k], bmin[k])
            combined_max[k] = max(combined_max[k], bmax[k])

    assert poly_tris == tris, f"Polygon tri mismatch: {poly_tris} vs {tris}"

    # Verify standalone fallback materials adhere strictly to Principled BSDF light rules
    for mname in result["materials"]:
        mat = bpy.data.materials[mname]
        assert mat.node_tree is not None
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        assert bsdf is not None, f"{mname} missing Principled BSDF"
        assert abs(bsdf.inputs["Coat Weight"].default_value) < 1e-6
        assert abs(bsdf.inputs["Sheen Weight"].default_value) < 1e-6
        assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-6

    # Spatial alignment & clearance assertions in Three.js Y-up meters
    wall_north = next(w for w in layout["architecture"]["walls"] if w["id"] == "Wall_North_Exterior")
    win_north = next(op for op in wall_north["openings"] if op["id"] == "Win_North_Living_High")
    loft_bottom = float(layout["architecture"]["floors"]["loftMezzanine"]["footprint"]["min"][1])
    houseplant = next(f for f in layout["architecture"]["furnitureFootprints"] if f["id"] == "Furn_Living_Houseplant_Tall")

    assert abs(combined_min[2] - wall_north["box"]["max"][2]) < 1e-4, f"Not flush to Z=-2.96: {combined_min[2]}"
    assert combined_min[0] >= -2.055 and combined_max[0] <= -1.175
    assert combined_min[0] > win_north["max"][0] + 0.10, "Too close to Win_North_Living_High"
    assert combined_max[0] < houseplant["min"][0] - 0.04, "Too close to Living_Houseplant_Tall"
    assert combined_max[1] < loft_bottom - 0.50, "Too close to loftMezzanine soffit"

    # Espresso bar equipment polygon-level clearance checks (machine + hopper + pour-over + kettle)
    espresso_blockers = [
        ("Espresso_Counter_Slab", [-2.00, 0.28, -2.94], [-1.24, 1.06, -2.44]),
        ("Espresso_E61_Machine", [-1.825, 1.06, -2.868], [-1.515, 1.500, -2.622]),
        ("Espresso_Bean_Hopper", [-1.798, 1.42, -2.821], [-1.686, 1.540, -2.709]),
        ("Espresso_PourOver", [-1.455, 1.06, -2.705], [-1.335, 1.280, -2.585]),
        ("Espresso_Kettle", [-1.450, 1.06, -2.885], [-1.310, 1.220, -2.745]),
    ]
    for oname in result["objects"]:
        obj = bpy.data.objects[oname]
        for bname, bmin, bmax in espresso_blockers:
            assert not _mesh_poly_overlaps_box(obj, bmin, bmax, eps=0.002), (
                f"Geometry overlaps {bname}"
            )

    # Check glass carafe resting accurately on upper shelf Y = 2.080
    glass_min, _ = _world_aabb_three(bpy.data.objects["CD_07_Glass_Carafe"])
    assert abs(glass_min[1] - 2.080) < 1e-4, f"Glass carafe base {glass_min[1]} != 2.080"

    # Smoke-test GLB export into /tmp and remove immediately
    tmp_glb = "/tmp/test_cd_07_bar_shelving_smoke.glb"
    try:
        bpy.ops.export_scene.gltf(
            filepath=tmp_glb,
            export_format="GLB",
            export_yup=True,
            export_texcoords=True,
            export_normals=True,
            export_materials="EXPORT",
            export_lights=False,
            export_cameras=False,
        )
        glb_kb = os.path.getsize(tmp_glb) / 1024.0
    finally:
        if os.path.exists(tmp_glb):
            os.remove(tmp_glb)

    print(
        f"cd_07_bar_shelving.py PASS: {tris} tris | objects={result['objects']} | "
        f"mats={len(result['materials'])} | smoke_glb={glb_kb:.1f}KB | "
        f"three_aabb_min={[round(v, 4) for v in combined_min]} "
        f"three_aabb_max={[round(v, 4) for v in combined_max]}"
    )


if __name__ == "__main__":
    _run_self_test()
