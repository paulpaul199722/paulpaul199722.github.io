"""Blender 5.3 micro-detail builder — Study North Bookcase Architectural Collectibles (`CD_09`).

Adds 5 curated museum-grade architect's shelf collectibles onto open bays of
`Study_Bookshelf` without colliding with any shelf post, X-bracing, book cluster,
ceramic vessel, leaning print, or cascading pothos vine:
1. Miniature monopitch Nordic cabin study model on beveled walnut plinth (Shelf 4R, Y=1.94)
2. Stylized minimalist Nordic wood & matte-ceramic art figurine (Shelf 4L, Y=1.94)
3. Pair of sculpted brushed-brass arch/L bookends w/ 2 slim folios (Shelf 1L, Y=0.80)
4. Spiral-bound sketchbook stack w/ resting hexagonal graphite pencil (Shelf 2R, Y=1.18)
5. Ribbed terracotta mini pot w/ sculpted geometric rosette succulent (Shelf 3R, Y=1.56)

Coordinate convention:
    Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front].
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Coordinate, Material & BMesh Utilities
# ---------------------------------------------------------------------------

_FALLBACK_MATERIAL_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_Int_Walnut_Oiled": ("#5c3b23", 0.42, 0.0),
    "Mat_Int_Oak_Oiled": ("#a47f56", 0.42, 0.0),
    "Mat_Int_Brass_Brushed": ("#c99b56", 0.28, 0.92),
    "Mat_Int_Ceramic_Dark": ("#1f2228", 0.36, 0.0),
    "Mat_Int_Ceramic_Matte_Stone": ("#c6bdb1", 0.74, 0.0),
    "Mat_Int_Book_Pages": ("#e6dfd2", 0.82, 0.0),
    "Mat_Int_Book_Slate": ("#33424e", 0.72, 0.0),
    "Mat_Int_Terracotta_Ribbed": ("#9e563b", 0.78, 0.0),
    "Mat_Int_Foliage_Indoor": ("#29442b", 0.34, 0.0),
    "Mat_Int_Steel_Blackened": ("#1b1d22", 0.28, 0.86),
}


def _three_to_blender(pos: tuple[float, float, float]) -> Vector:
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def _blender_to_three(vec: Vector) -> tuple[float, float, float]:
    return (float(vec.x), float(vec.z), -float(vec.y))


def _srgb_to_linear(c: float) -> float:
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        1.0,
    )


def _resolve_material(
    mat_name: str,
    materials: dict[str, bpy.types.Material] | None,
) -> bpy.types.Material:
    """Reuse an existing scene/palette material or build a lean Principled BSDF fallback."""
    if materials:
        direct = materials.get(mat_name)
        if direct is not None:
            return direct
        for candidate in materials.values():
            if candidate is not None and candidate.name == mat_name:
                return candidate

    existing = bpy.data.materials.get(mat_name)
    if existing is not None:
        return existing

    hex_color, roughness, metallic = _FALLBACK_MATERIAL_SPECS[mat_name]
    mat = bpy.data.materials.new(name=mat_name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # Standalone fallback contract: pure Principled BSDF with zero Coat/Sheen and Specular IOR Level=0.5.
    for inp_name, val in (
        ("Base Color", _hex_to_linear_rgba(hex_color)),
        ("Metallic", metallic),
        ("Roughness", roughness),
        ("Coat Weight", 0.0),
        ("Sheen Weight", 0.0),
        ("Specular IOR Level", 0.5),
    ):
        inp = bsdf.inputs.get(inp_name)
        if inp is not None:
            inp.default_value = val
    return mat


def _apply_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Assign deterministic metric triplanar box-projected UVs into `UVMap`."""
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


def _finalize_bmesh_object(
    bm: bmesh.types.BMesh,
    name: str,
    mat_names: list[str],
    materials: dict[str, bpy.types.Material] | None,
    parent: bpy.types.Object,
) -> tuple[bpy.types.Object, list[bpy.types.Material], int]:
    """Recalculate outward normals, preserve per-face smooth flags, assign UVMap, and link."""
    used_indices = sorted({f.material_index for f in bm.faces})
    remap = {old_idx: new_idx for new_idx, old_idx in enumerate(used_indices)}
    for f in bm.faces:
        f.material_index = remap[f.material_index]

    used_mats = [_resolve_material(mat_names[i], materials) for i in used_indices]

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in used_mats:
        mesh.materials.append(mat)

    _apply_box_uv(mesh, scale=1.0)
    mesh.update()
    mesh.calc_loop_triangles()
    tri_count = len(mesh.loop_triangles)

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent
    return obj, used_mats, tri_count


def _add_transformed_box(
    bm: bmesh.types.BMesh,
    size_bl: tuple[float, float, float],
    center_bl: Vector | tuple[float, float, float],
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    top_scale_xy: tuple[float, float] = (1.0, 1.0),
    top_z_slope_y: float = 0.0,
    smooth: bool = False,
) -> None:
    """Create a box with optional frustum taper and monopitch roof slope in Blender coords."""
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    sx, sy, sz = size_bl
    tx, ty = top_scale_xy
    for v in ret["verts"]:
        is_top = v.co.z > 0.0
        v.co.x *= sx * (tx if is_top else 1.0)
        v.co.y *= sy * (ty if is_top else 1.0)
        v.co.z *= sz
        if is_top and top_z_slope_y != 0.0:
            v.co.z += (-v.co.y / max(sy, 1e-6)) * top_z_slope_y

    xform = Matrix.Translation(Vector(center_bl)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=ret["verts"])
    for f in bm.faces:
        if f not in prev_faces:
            f.material_index = mat_idx
            f.smooth = smooth


def _add_pyramid_wedge(
    bm: bmesh.types.BMesh,
    base_xy: tuple[float, float],
    height: float,
    center_bl: Vector,
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> None:
    """Create a sharp 4-sided pyramid (6 tris) with base centered at local z=0."""
    hx, hy = base_xy[0] * 0.5, base_xy[1] * 0.5
    b_vs = [
        bm.verts.new((-hx, -hy, 0.0)),
        bm.verts.new((+hx, -hy, 0.0)),
        bm.verts.new((+hx, +hy, 0.0)),
        bm.verts.new((-hx, +hy, 0.0)),
    ]
    apex = bm.verts.new((0.0, 0.0, height))
    faces = [bm.faces.new((b_vs[i], b_vs[(i + 1) % 4], apex)) for i in range(4)]
    faces.append(bm.faces.new(list(reversed(b_vs))))
    xform = Matrix.Translation(center_bl) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=b_vs + [apex])
    for f in faces:
        f.material_index = mat_idx
        f.smooth = False


def _add_prism_from_yz_profile(
    bm: bmesh.types.BMesh,
    profile_yz: list[tuple[float, float]],
    x0: float,
    x1: float,
    center_bl: Vector,
    *,
    mat_idx: int = 0,
) -> None:
    """Extrude a closed 2D (y_bl, z_bl) profile along Blender X from x0 to x1."""
    left_vs = [bm.verts.new(center_bl + Vector((x0, py, pz))) for py, pz in profile_yz]
    right_vs = [bm.verts.new(center_bl + Vector((x1, py, pz))) for py, pz in profile_yz]
    n = len(profile_yz)
    faces = [
        bm.faces.new((left_vs[i], left_vs[(i + 1) % n], right_vs[(i + 1) % n], right_vs[i]))
        for i in range(n)
    ]
    faces.append(bm.faces.new(list(reversed(left_vs))))
    faces.append(bm.faces.new(right_vs))
    for f in faces:
        f.material_index = mat_idx
        f.smooth = False


def _add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: list[tuple[float, float]],
    center_bl: Vector,
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    segments: int = 8,
    cap_bottom: bool = True,
    cap_top: bool = True,
    top_pole_z: float | None = None,
    top_mat_idx: int | None = None,
    band_mats: list[int] | None = None,
    mat_idx: int = 0,
    smooth_sides: bool = False,
) -> None:
    """Revolve a (radius, local_z) profile around Blender +Z with crisp flat caps."""
    rings: list[list[bmesh.types.BMVert]] = []
    for r, z in profile_rz:
        rad = max(float(r), 1e-4)
        row: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = (2.0 * math.pi * s) / segments
            row.append(bm.verts.new((math.cos(ang) * rad, math.sin(ang) * rad, float(z))))
        rings.append(row)

    all_verts = [v for row in rings for v in row]
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        bmi = band_mats[ri] if band_mats is not None else mat_idx
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = bmi
            f.smooth = smooth_sides

    if cap_bottom and rings:
        fb = bm.faces.new(list(reversed(rings[0])))
        fb.material_index = band_mats[0] if band_mats is not None else mat_idx
        fb.smooth = False

    if top_pole_z is not None and rings:
        pole = bm.verts.new((0.0, 0.0, float(top_pole_z)))
        all_verts.append(pole)
        rt = rings[-1]
        tmi = top_mat_idx if top_mat_idx is not None else (band_mats[-1] if band_mats is not None else mat_idx)
        for s in range(segments):
            sn = (s + 1) % segments
            ft = bm.faces.new((rt[s], rt[sn], pole))
            ft.material_index = tmi
            ft.smooth = smooth_sides
    elif cap_top and rings:
        ft = bm.faces.new(rings[-1])
        ft.material_index = mat_idx if top_mat_idx is None else top_mat_idx
        ft.smooth = False

    xform = Matrix.Translation(center_bl) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=all_verts)


def _add_local_book(
    bm: bmesh.types.BMesh,
    bw: float,
    bd: float,
    bh: float,
    center_three: tuple[float, float, float],
    rot_bl: tuple[float, float, float],
    cover_mat: int,
    pages_mat: int,
    *,
    upright: bool,
) -> None:
    """Create a hardcover book (cover boards + slightly inset cream page block)."""
    center_bl = _three_to_blender(center_three)
    _add_transformed_box(bm, (bw, bd, bh), center_bl, rot=rot_bl, mat_idx=cover_mat)
    rot_m = Euler(rot_bl, "XYZ").to_matrix()
    if upright:
        offset = rot_m @ Vector((0.0, 0.0020, 0.0010))
        page_sz = (max(bw - 0.005, 0.006), max(bd - 0.006, 0.010), max(bh - 0.006, 0.010))
    else:
        offset = rot_m @ Vector((0.0022, 0.0, 0.0002))
        page_sz = (max(bw - 0.006, 0.010), max(bd - 0.006, 0.010), max(bh - 0.004, 0.004))
    _add_transformed_box(bm, page_sz, center_bl + offset, rot=rot_bl, mat_idx=pages_mat)


# ---------------------------------------------------------------------------
# 5 Curated Architect Shelf Collectibles
# ---------------------------------------------------------------------------


def _build_monopitch_cabin_model(
    bm: bmesh.types.BMesh,
    shelf_y: float,
    m_idx: dict[str, int],
) -> None:
    """Item 1: Miniature monopitch Nordic cabin study model on beveled walnut plinth (Shelf 4R)."""
    origin = _three_to_blender((2.575, shelf_y, -2.735))
    yaw = math.radians(-5.0)
    rot_m = Euler((0.0, 0.0, yaw), "XYZ").to_matrix()

    def pt(lx: float, ly_bl: float, lz_bl: float) -> Vector:
        return origin + rot_m @ Vector((lx, ly_bl, lz_bl))

    # 1. Chamfered walnut plinth (H=0.014, Y=[1.940..1.954])
    _add_transformed_box(
        bm,
        (0.200, 0.136, 0.014),
        pt(0.0, 0.0, 0.007),
        rot=(0.0, 0.0, yaw),
        top_scale_xy=(0.955, 0.940),
        mat_idx=m_idx["walnut"],
    )
    # 2. Dark matte site baseplate + flush oiled-oak front deck terrace
    _add_transformed_box(
        bm,
        (0.174, 0.082, 0.004),
        pt(0.0, 0.015, 0.016),
        rot=(0.0, 0.0, yaw),
        mat_idx=m_idx["ceramic_dark"],
    )
    _add_transformed_box(
        bm,
        (0.136, 0.032, 0.004),
        pt(-0.008, -0.042, 0.016),
        rot=(0.0, 0.0, yaw),
        mat_idx=m_idx["oak"],
    )
    # 3. Main blackened-timber monopitch volume (north-to-south rising slope)
    _add_transformed_box(
        bm,
        (0.068, 0.066, 0.072),
        pt(-0.036, 0.011, 0.054),
        rot=(0.0, 0.0, yaw),
        top_z_slope_y=0.016,
        mat_idx=m_idx["steel_black"],
    )
    # 4. East warm oiled-oak loft wing (stepped back & lower)
    _add_transformed_box(
        bm,
        (0.072, 0.056, 0.056),
        pt(0.034, 0.019, 0.046),
        rot=(0.0, 0.0, yaw),
        top_z_slope_y=0.014,
        mat_idx=m_idx["oak"],
    )
    # 5. Cantilevered monopitch roof slabs pitched cleanly to match volume slopes
    pitch_main = math.atan2(0.016, 0.066)
    _add_transformed_box(
        bm,
        (0.084, 0.082, 0.005),
        pt(-0.036, 0.011, 0.0925),
        rot=(pitch_main, 0.0, yaw),
        mat_idx=m_idx["ceramic_dark"],
    )
    pitch_wing = math.atan2(0.014, 0.056)
    _add_transformed_box(
        bm,
        (0.084, 0.070, 0.0045),
        pt(0.036, 0.019, 0.076),
        rot=(pitch_wing, 0.0, yaw),
        mat_idx=m_idx["ceramic_dark"],
    )
    # 6. Twin architectural floor-to-ceiling south window panes on main wing
    for wx in (-0.048, -0.023):
        _add_transformed_box(
            bm,
            (0.018, 0.003, 0.046),
            pt(wx, -0.023, 0.045),
            rot=(0.0, 0.0, yaw),
            mat_idx=m_idx["stone"],
        )
    # 7. Brushed-brass architectural chimney stack rising cleanly through roof
    _add_transformed_box(
        bm,
        (0.011, 0.011, 0.036),
        pt(-0.058, -0.006, 0.102),
        rot=(0.0, 0.0, yaw),
        mat_idx=m_idx["brass"],
    )


def _build_brass_arch_bookends(
    bm: bmesh.types.BMesh,
    shelf_y: float,
    m_idx: dict[str, int],
) -> None:
    """Item 3: Pair of sculpted brushed-brass arch/L bookends w/ 2 slim folios (Shelf 1L)."""
    cz = -2.725
    base_h = 0.004
    arch_profile = [
        (-0.064, 0.0),
        (0.064, 0.0),
        (0.064, 0.104),
        (0.034, 0.152),
        (-0.034, 0.152),
        (-0.064, 0.104),
    ]
    base_y_bl = _three_to_blender((0.0, shelf_y + base_h, cz + 0.012))

    # Left bookend: thick sculpted brass arch upright X=[2.186..2.203], slip foot X=[2.186..2.252]
    _add_transformed_box(
        bm,
        (0.066, 0.132, base_h),
        _three_to_blender((2.219, shelf_y + base_h * 0.5, cz + 0.012)),
        mat_idx=m_idx["brass"],
    )
    _add_prism_from_yz_profile(bm, arch_profile, 2.186, 2.203, base_y_bl, mat_idx=m_idx["brass"])

    # Right bookend: thick sculpted brass arch upright X=[2.307..2.324], slip foot X=[2.258..2.324]
    _add_transformed_box(
        bm,
        (0.066, 0.132, base_h),
        _three_to_blender((2.291, shelf_y + base_h * 0.5, cz + 0.012)),
        mat_idx=m_idx["brass"],
    )
    _add_prism_from_yz_profile(bm, arch_profile, 2.307, 2.324, base_y_bl, mat_idx=m_idx["brass"])

    # Two slim upright architectural monographs seated flush on brass slip feet
    book_y = shelf_y + base_h
    _add_local_book(
        bm, 0.044, 0.152, 0.214,
        (2.227, book_y + 0.107, cz - 0.002),
        (0.0, 0.0, 0.0),
        m_idx["book_slate"], m_idx["book_pages"], upright=True,
    )
    _add_local_book(
        bm, 0.042, 0.144, 0.188,
        (2.282, book_y + 0.094, cz + 0.002),
        (0.0, 0.0, 0.0),
        m_idx["stone"], m_idx["book_pages"], upright=True,
    )


def _add_spiral_coil_v_loop(
    bm: bmesh.types.BMesh,
    p_top: Vector,
    p_outer: Vector,
    p_bot: Vector,
    radius: float,
    mat_idx: int,
) -> None:
    """Create a lean 12-tri 3-sided bent V-loop wire ring emerging from sketchbook spine."""
    pts = [p_top, p_outer, p_bot]
    rings: list[list[bmesh.types.BMVert]] = []
    y_axis = Vector((0.0, 1.0, 0.0))
    for i, pt in enumerate(pts):
        if i == 0:
            tangent = (p_outer - p_top).normalized()
        elif i == 2:
            tangent = (p_bot - p_outer).normalized()
        else:
            tangent = ((p_outer - p_top).normalized() + (p_bot - p_outer).normalized()).normalized()
        binorm = tangent.cross(y_axis).normalized()
        rings.append([
            bm.verts.new(pt + (y_axis * math.cos(a) + binorm * math.sin(a)) * radius)
            for a in (0.0, 2.0 * math.pi / 3.0, 4.0 * math.pi / 3.0)
        ])
    for ri in range(2):
        r0, r1 = rings[ri], rings[ri + 1]
        for s in range(3):
            sn = (s + 1) % 3
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx
            f.smooth = False


def _add_graphite_pencil(
    bm: bmesh.types.BMesh,
    center_bl: Vector,
    yaw_bl: float,
    m_idx: dict[str, int],
) -> None:
    """Create a continuous 6-sided graphite pencil w/ brass ferrule & sharpened tip (46 tris)."""
    r = 0.0038
    _add_lathe(
        bm,
        [
            (r * 0.96, -0.072),
            (r, -0.056),
            (r, 0.050),
            (0.0012, 0.064),
        ],
        center_bl,
        rot=(math.pi * 0.5, 0.0, yaw_bl),
        segments=6,
        cap_bottom=True,
        cap_top=False,
        top_pole_z=0.072,
        top_mat_idx=m_idx["ceramic_dark"],
        band_mats=[m_idx["brass"], m_idx["oak"], m_idx["oak"]],
        smooth_sides=False,
    )


def _build_spiral_sketchbook_stack(
    bm: bmesh.types.BMesh,
    shelf_y: float,
    m_idx: dict[str, int],
) -> None:
    """Item 4: Flat stacked spiral-bound sketchbooks w/ resting graphite pencil (Shelf 2R)."""
    cx, cz = 2.905, -2.712
    h1, h2 = 0.018, 0.015
    yaw1, yaw2 = math.radians(3.5), math.radians(-5.0)

    # Bottom charcoal hardcover sketchbook (Y = 1.180 .. 1.198)
    _add_local_book(
        bm, 0.184, 0.136, h1,
        (cx, shelf_y + h1 * 0.5, cz),
        (0.0, 0.0, yaw1),
        m_idx["ceramic_dark"], m_idx["book_pages"], upright=False,
    )
    # Top slate spiral sketchbook (Y = 1.198 .. 1.213)
    w2, d2 = 0.166, 0.124
    top_center_y = shelf_y + h1 + h2 * 0.5
    _add_local_book(
        bm, w2, d2, h2,
        (cx + 0.003, top_center_y, cz + 0.003),
        (0.0, 0.0, yaw2),
        m_idx["book_slate"], m_idx["book_pages"], upright=False,
    )

    # 4 blackened-steel spiral wire V-coils along the -X spine of the top sketchbook
    top_center_bl = _three_to_blender((cx + 0.003, top_center_y, cz + 0.003))
    rot2_m = Euler((0.0, 0.0, yaw2), "XYZ").to_matrix()
    for i in range(4):
        ly = -0.042 + i * 0.028
        p_top = top_center_bl + rot2_m @ Vector((-w2 * 0.5 + 0.003, ly, h2 * 0.5 - 0.001))
        p_out = top_center_bl + rot2_m @ Vector((-w2 * 0.5 - 0.008, ly + 0.002, 0.0))
        p_bot = top_center_bl + rot2_m @ Vector((-w2 * 0.5 + 0.003, ly + 0.004, -h2 * 0.5 + 0.001))
        _add_spiral_coil_v_loop(bm, p_top, p_out, p_bot, 0.0016, m_idx["steel_black"])

    # Hexagonal pencil resting flush on top cover surface
    pencil_r_flat = 0.0038 * math.cos(math.pi / 6.0)
    pencil_center = top_center_bl + rot2_m @ Vector((0.010, -0.004, h2 * 0.5 + pencil_r_flat))
    _add_graphite_pencil(bm, pencil_center, yaw2 + math.radians(24.0), m_idx)


def _build_nordic_art_figurine(
    bm: bmesh.types.BMesh,
    shelf_y: float,
    m_idx: dict[str, int],
) -> None:
    """Item 2: Stylized minimalist Nordic wood & matte-ceramic art figurine (Shelf 4L)."""
    origin = _three_to_blender((2.215, shelf_y, -2.725))
    yaw = math.radians(10.0)
    rot_m = Euler((0.0, 0.0, yaw), "XYZ").to_matrix()

    def pt(lx: float, ly_bl: float, lz_bl: float) -> Vector:
        return origin + rot_m @ Vector((lx, ly_bl, lz_bl))

    # 1. Dual matte-stoneware standing boots seated flush on shelf (Y=[1.940..1.970])
    for sx in (-0.013, 0.013):
        _add_transformed_box(
            bm,
            (0.016, 0.024, 0.030),
            pt(sx, 0.0, 0.015),
            rot=(0.0, 0.0, yaw),
            top_scale_xy=(0.86, 0.86),
            mat_idx=m_idx["stone"],
        )
    # 2. Sculpted dark-ceramic tapered torso (smooth sides, crisp caps, Y=[1.968..2.026])
    _add_lathe(
        bm,
        [(0.025, 0.0), (0.017, 0.058)],
        pt(0.0, 0.0, 0.028),
        rot=(0.0, 0.0, yaw),
        segments=8,
        mat_idx=m_idx["ceramic_dark"],
        smooth_sides=True,
    )
    # 3. Minimalist angled oak arms tucked at torso sides
    for side in (-1.0, 1.0):
        _add_transformed_box(
            bm,
            (0.011, 0.012, 0.044),
            pt(side * 0.024, 0.0, 0.060),
            rot=(0.0, side * math.radians(-16.0), yaw),
            top_scale_xy=(0.85, 0.85),
            mat_idx=m_idx["oak"],
        )
    # 4. Smooth rounded 8-sided dome head in oiled oak (Y=[2.024..2.075])
    _add_lathe(
        bm,
        [(0.018, 0.0), (0.030, 0.020), (0.023, 0.040)],
        pt(0.0, 0.0, 0.084),
        rot=(0.0, 0.0, yaw),
        segments=8,
        cap_bottom=True,
        cap_top=False,
        top_pole_z=0.051,
        mat_idx=m_idx["oak"],
        smooth_sides=True,
    )
    # 5. Twin brushed-brass geometric pyramid ears perched on crown
    for side in (-1.0, 1.0):
        _add_pyramid_wedge(
            bm,
            (0.011, 0.011),
            0.017,
            pt(side * 0.014, 0.0, 0.128),
            rot=(0.0, side * math.radians(-14.0), yaw),
            mat_idx=m_idx["brass"],
        )


def _add_rosette_petal(
    bm: bmesh.types.BMesh,
    base_bl: Vector,
    azimuth: float,
    pitch: float,
    length: float,
    width: float,
    thick: float,
    mat_idx: int,
) -> None:
    """Create a closed 6-tri sculpted geometric succulent petal radiating from base_bl."""
    dir_v = Vector((math.cos(azimuth) * math.cos(pitch), math.sin(azimuth) * math.cos(pitch), math.sin(pitch)))
    side_v = Vector((-math.sin(azimuth), math.cos(azimuth), 0.0))
    up_v = side_v.cross(dir_v).normalized()

    v_l = bm.verts.new(base_bl - side_v * (width * 0.48) + dir_v * (length * 0.30) + up_v * (thick * 0.15))
    v_r = bm.verts.new(base_bl + side_v * (width * 0.48) + dir_v * (length * 0.30) + up_v * (thick * 0.15))
    v_top = bm.verts.new(base_bl + up_v * (thick * 0.55))
    v_bot = bm.verts.new(base_bl - up_v * (thick * 0.45))
    v_tip = bm.verts.new(base_bl + dir_v * length + up_v * (length * 0.14))

    for tri in (
        (v_top, v_l, v_tip),
        (v_top, v_tip, v_r),
        (v_bot, v_tip, v_l),
        (v_bot, v_r, v_tip),
        (v_top, v_r, v_bot),
        (v_top, v_bot, v_l),
    ):
        f = bm.faces.new(tri)
        f.material_index = mat_idx
        f.smooth = False


def _build_terracotta_succulent(
    bm: bmesh.types.BMesh,
    shelf_y: float,
    m_idx: dict[str, int],
) -> None:
    """Item 5: Ribbed terracotta mini pot w/ sculpted geometric rosette succulent (Shelf 3R)."""
    base_bl = _three_to_blender((2.515, shelf_y, -2.720))

    # 1. Tapered terracotta pot with smooth sides & flat soil cap (H=0.062m)
    _add_lathe(
        bm,
        [(0.032, 0.0), (0.045, 0.054), (0.041, 0.062)],
        base_bl,
        segments=8,
        cap_bottom=True,
        cap_top=True,
        top_mat_idx=m_idx["ceramic_dark"],
        mat_idx=m_idx["terracotta"],
        smooth_sides=True,
    )

    # 2. Lush elevated 3-ring Echeveria rosette rising visibly above pot rim (12 faceted petals)
    rings = [
        (6, 0.0, 0.015, 0.28, 0.044, 0.025, 0.012, 0.063),
        (4, 0.48, 0.008, 0.68, 0.036, 0.020, 0.011, 0.067),
        (2, 1.15, 0.003, 1.08, 0.026, 0.015, 0.009, 0.071),
    ]
    for count, az_off, r_off, pitch, p_len, p_w, p_t, z_off in rings:
        for k in range(count):
            az = az_off + (2.0 * math.pi * k) / count
            p_base = base_bl + Vector((math.cos(az) * r_off, math.sin(az) * r_off, z_off))
            _add_rosette_petal(bm, p_base, az, pitch, p_len, p_w, p_t, m_idx["foliage"])


# ---------------------------------------------------------------------------
# Public Module Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    materials: dict[str, bpy.types.Material] | None = None,
) -> dict[str, Any]:
    """Build all 5 curated Study bookshelf micro-details under `groups["Cabin_Static"]`."""
    static_grp = groups.get("Cabin_Static")
    if static_grp is None:
        raise ValueError("groups dict missing required 'Cabin_Static' root object")

    floor_y = float(layout.get("architecture", {}).get("groundFloorY", 0.28))
    shelf_1_y = floor_y + 0.52   # 0.80m
    shelf_2_y = floor_y + 0.90   # 1.18m
    shelf_3_y = floor_y + 1.28   # 1.56m
    shelf_4_y = floor_y + 1.66   # 1.94m

    mat_names = [
        "Mat_Int_Walnut_Oiled",        # 0
        "Mat_Int_Oak_Oiled",           # 1
        "Mat_Int_Brass_Brushed",       # 2
        "Mat_Int_Ceramic_Dark",        # 3
        "Mat_Int_Ceramic_Matte_Stone", # 4
        "Mat_Int_Book_Pages",          # 5
        "Mat_Int_Book_Slate",          # 6
        "Mat_Int_Terracotta_Ribbed",   # 7
        "Mat_Int_Foliage_Indoor",      # 8
        "Mat_Int_Steel_Blackened",     # 9
    ]
    m_idx = {
        "walnut": 0,
        "oak": 1,
        "brass": 2,
        "ceramic_dark": 3,
        "stone": 4,
        "book_pages": 5,
        "book_slate": 6,
        "terracotta": 7,
        "foliage": 8,
        "steel_black": 9,
    }

    # Mesh 1: Hard-edged architectural collectibles (monopitch model, brass bookends, sketchbook+pencil)
    bm_arch = bmesh.new()
    _build_monopitch_cabin_model(bm_arch, shelf_4_y, m_idx)
    _build_brass_arch_bookends(bm_arch, shelf_1_y, m_idx)
    _build_spiral_sketchbook_stack(bm_arch, shelf_2_y, m_idx)
    obj_arch, mats_arch, tris_arch = _finalize_bmesh_object(
        bm_arch, "CD_09_Study_Bookcase_Arch", mat_names, materials, static_grp
    )

    # Mesh 2: Curved/sculpted collectibles (Nordic art figurine & terracotta succulent)
    bm_sculpt = bmesh.new()
    _build_nordic_art_figurine(bm_sculpt, shelf_4_y, m_idx)
    _build_terracotta_succulent(bm_sculpt, shelf_3_y, m_idx)
    obj_sculpt, mats_sculpt, tris_sculpt = _finalize_bmesh_object(
        bm_sculpt, "CD_09_Study_Bookcase_Sculpted", mat_names, materials, static_grp
    )

    created_objs = [obj_arch, obj_sculpt]
    used_mat_names = sorted({m.name for m in (mats_arch + mats_sculpt)})
    total_tris = tris_arch + tris_sculpt

    return {
        "module": "cd_09_study_bookcase",
        "objects": [o.name for o in created_objs],
        "triangles": total_tris,
        "materials": used_mat_names,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Test Harness
# ---------------------------------------------------------------------------


def _run_self_test() -> None:
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with open(layout_path, "r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    for gname in layout["structuralGroups"].keys():
        emp = bpy.data.objects.new(gname, None)
        emp.location = Vector((0.0, 0.0, 0.0))
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    res = build_detail(layout, groups, materials=None)
    bpy.context.view_layer.update()

    tris = int(res["triangles"])
    assert res["module"] == "cd_09_study_bookcase", f"Unexpected module name: {res['module']}"
    assert 350 <= tris <= 650, f"Triangle count {tris} outside [350..650]"
    assert 1 <= len(res["objects"]) <= 2, f"Expected 1-2 merged objects, got {res['objects']}"

    static_grp = groups["Cabin_Static"]
    for obj_name in res["objects"]:
        obj = bpy.data.objects.get(obj_name)
        assert obj is not None, f"Missing object {obj_name}"
        assert obj.name.startswith("CD_09_"), f"Object {obj_name} must start with CD_09_"
        assert obj.parent == static_grp, f"{obj_name} not parented to Cabin_Static"
        assert obj.type == "MESH" and obj.data is not None

        uv = obj.data.uv_layers.get("UVMap")
        assert uv is not None and len(uv.data) > 0, f"{obj_name} missing valid UVMap"

        for v in obj.data.vertices:
            assert not any(math.isnan(c) or math.isinf(c) for c in v.co), f"NaN/Inf vert in {obj_name}"
        for p in obj.data.polygons:
            assert p.normal.length > 1e-6 and p.area > 1e-9, f"Degenerate polygon in {obj_name}"

        for slot in obj.material_slots:
            mat = slot.material
            assert mat is not None and mat.node_tree is not None
            nodes = mat.node_tree.nodes
            bsdf = nodes.get("Principled BSDF")
            assert bsdf is not None, f"{mat.name} missing Principled BSDF"
            assert len(nodes) == 2, f"Standalone material {mat.name} has extra nodes: {[n.name for n in nodes]}"
            assert abs(bsdf.inputs["Coat Weight"].default_value) < 1e-6, f"{mat.name} Coat Weight != 0.0"
            assert abs(bsdf.inputs["Sheen Weight"].default_value) < 1e-6, f"{mat.name} Sheen Weight != 0.0"
            assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-6, (
                f"{mat.name} Specular IOR Level != 0.5"
            )

    # Check Three.js Y-up bounding boxes & Furn_Study_Bookshelf containment
    bookshelf_fp = next(
        fp for fp in layout["architecture"]["furnitureFootprints"] if fp["id"] == "Furn_Study_Bookshelf"
    )
    fmin, fmax = bookshelf_fp["min"], bookshelf_fp["max"]

    print("=== cd_09_study_bookcase.py Self-Test Summary ===")
    print(f"Module:    {res['module']}")
    print(f"Objects:   {res['objects']}")
    print(f"Triangles: {tris} (budget [350..650])")
    print(f"Materials: {res['materials']}")

    for obj_name in res["objects"]:
        obj = bpy.data.objects[obj_name]
        mw = obj.matrix_world
        pts3 = [_blender_to_three(mw @ v.co) for v in obj.data.vertices]
        bmin = [min(p[i] for p in pts3) for i in range(3)]
        bmax = [max(p[i] for p in pts3) for i in range(3)]
        print(
            f"  {obj_name} Three.js AABB: "
            f"X=[{bmin[0]:.4f}..{bmax[0]:.4f}], "
            f"Y=[{bmin[1]:.4f}..{bmax[1]:.4f}], "
            f"Z=[{bmin[2]:.4f}..{bmax[2]:.4f}]"
        )
        assert bmin[0] >= fmin[0] and bmax[0] <= fmax[0], f"{obj_name} X out of Furn_Study_Bookshelf"
        assert bmin[1] >= fmin[1] and bmax[1] <= fmax[1], f"{obj_name} Y out of Furn_Study_Bookshelf"
        assert bmin[2] >= fmin[2] and bmax[2] <= fmax[2], f"{obj_name} Z out of Furn_Study_Bookshelf"

    print("ALL CHECKS PASSED!")


if __name__ == "__main__":
    _run_self_test()
