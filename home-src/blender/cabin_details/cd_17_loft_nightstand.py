"""Blender 5.3 Micro-Detail Builder: Loft Bedside Nightstand Living Vignettes (`cd_17`).

Public entrypoint:
    build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict

Enriches both upper-loft nightstands (`Loft_Nightstand_West` & `Loft_Nightstand_East`,
countertop elevation `Y = 3.780m`) with five tactile bedtime rituals while strictly
clearing `Prop_Bedside_Lamp`, `Prop_Pill_Box` (including the full `-80°` open sweep of
`Prop_Pill_Box_Lid` and `Emissive_Pill_LED`), and `Loft_Nightstand_East_Decor`:

  1. Compact Minimalist Brass & Matte-Black Analog Alarm Clock (`Loft_Nightstand_East`
     South-West corner `[3.516, 3.780, -2.648]`, angled `-24°` toward the bed)
  2. Bedside Glass Carafe w/ Inverted Tumbler Glass (`Loft_Nightstand_West` North-West
     corner `[1.124, 3.780, -2.860]` — isolated into `CD_17_Bedside_Glass` using
     `Mat_Int_Glass_Carafe` so Cycles UV2 baking excludes it automatically)
  3. Open Face-Down Hardcover Novel w/ Silk Ribbon Bookmark (`Loft_Nightstand_West`
     North-East corner `[1.334, 3.780, -2.855]`, casually angled `-8°`)
  4. Amber Stoneware/Glass Reed Diffuser w/ Brass Collar & 5 Rattan Sticks
     (`Loft_Nightstand_East` North-East corner `[3.854, 3.780, -2.856]`)
  5. Chamfered Travertine & Oiled-Walnut Pill-Box Framing Catchall Organizer Tray
     (`Loft_Nightstand_West` framing `Prop_Pill_Box` footprint cleanly with an open
     inner pocket, stepped East walnut valet wing & brass ring, zero lid/hinge clash)

Coordinate convention:
    Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front].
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


MODULE_NAME = "cd_17_loft_nightstand"
TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

# Canonical fallbacks matching `cabin_layout.json` and `sculpt_rooms.py`
_DEFAULT_WEST_NS_TOP_Y = 3.780
_DEFAULT_EAST_NS_TOP_Y = 3.780
_DEFAULT_PILL_PIVOT = (1.26, 3.84, -2.76)
_DEFAULT_LAMP_PIVOT = (3.68, 3.98, -2.66)

# Standalone lean Principled BSDF fallbacks (Coat=0.0, Sheen=0.0, Specular IOR=0.5).
_MATERIAL_SPECS: dict[str, tuple[str, float, float, float, tuple[str, ...]]] = {
    # canonical_name: (hex_srgb, roughness, metallic, alpha, palette_aliases)
    "Mat_Int_Honed_Travertine": ("#d6cec1", 0.42, 0.00, 1.0, ("travertine",)),
    "Mat_Int_Walnut_Oiled": ("#5c3b23", 0.42, 0.00, 1.0, ("walnut",)),
    "Mat_Int_Brass_Brushed": ("#c99b56", 0.26, 0.92, 1.0, ("brass", "brass_brushed")),
    "Mat_Int_Steel_Blackened": ("#1b1d22", 0.30, 0.86, 1.0, ("steel_black", "steel_blackened")),
    "Mat_Int_Clock_Dial": ("#1d2026", 0.60, 0.00, 1.0, ("clock_dial",)),
    "Mat_Int_Book_Slate": ("#33424e", 0.72, 0.00, 1.0, ("book_slate",)),
    "Mat_Int_Book_Pages": ("#e6dfd2", 0.82, 0.00, 1.0, ("book_pages",)),
    "Mat_Int_Book_Terracotta": ("#7e452e", 0.72, 0.00, 1.0, ("book_terracotta",)),
    "Mat_Int_Amber_Vessel": ("#7d3a12", 0.14, 0.00, 1.0, ("amber_vessel",)),
    "Mat_Int_Oak_Oiled": ("#a47f56", 0.44, 0.00, 1.0, ("oak_oiled",)),
    "Mat_Int_Glass_Carafe": ("#d9e4ea", 0.06, 0.00, 0.28, ("glass_carafe",)),
}


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Helpers
# ---------------------------------------------------------------------------


def three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def blender_to_three(pos: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) -> Three.js (x, z, -y)."""
    return (float(pos[0]), float(pos[2]), -float(pos[1]))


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


def _set_bsdf_input(bsdf: bpy.types.Node, name: str, value: Any) -> None:
    inp = bsdf.inputs.get(name)
    if inp is not None:
        inp.default_value = value


def _resolve_material(
    mat_name: str,
    materials: dict[str, bpy.types.Material] | None,
) -> bpy.types.Material:
    """Reuse existing cabin material by name/alias first; else create lean Principled BSDF."""
    hex_col, roughness, metallic, alpha, aliases = _MATERIAL_SPECS[mat_name]
    if isinstance(materials, dict):
        hit = materials.get(mat_name)
        if hit is not None:
            return hit
        for alias in aliases:
            hit = materials.get(alias)
            if hit is not None:
                return hit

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

    _set_bsdf_input(bsdf, "Base Color", _hex_to_linear_rgba(hex_col, 1.0))
    _set_bsdf_input(bsdf, "Roughness", roughness)
    _set_bsdf_input(bsdf, "Metallic", metallic)
    _set_bsdf_input(bsdf, "Coat Weight", 0.0)
    _set_bsdf_input(bsdf, "Sheen Weight", 0.0)
    _set_bsdf_input(bsdf, "Specular IOR Level", 0.5)
    _set_bsdf_input(bsdf, "Alpha", alpha)
    if alpha < 0.999 and hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"

    if isinstance(materials, dict):
        materials[mat_name] = mat
    return mat


def _resolve_layout_anchors(layout: dict[str, Any] | None) -> dict[str, Any]:
    """Read nightstand top elevations and existing prop pivots strictly from layout."""
    west_y = _DEFAULT_WEST_NS_TOP_Y
    east_y = _DEFAULT_EAST_NS_TOP_Y
    pill_pivot = _DEFAULT_PILL_PIVOT
    lamp_pivot = _DEFAULT_LAMP_PIVOT

    if isinstance(layout, dict):
        arch = layout.get("architecture", {})
        for fp in arch.get("furnitureFootprints", []):
            fid = fp.get("id")
            if fid == "Furn_Loft_Nightstand_West":
                west_y = float(fp["max"][1])
            elif fid == "Furn_Loft_Nightstand_East":
                east_y = float(fp["max"][1])
        for prop in layout.get("props", []):
            pname = prop.get("nodeName")
            anim = prop.get("animation") or {}
            piv = anim.get("pivot") or prop.get("position")
            if piv and len(piv) == 3:
                if pname == "Prop_Pill_Box":
                    pill_pivot = (float(piv[0]), float(piv[1]), float(piv[2]))
                elif pname == "Prop_Bedside_Lamp":
                    lamp_pivot = (float(piv[0]), float(piv[1]), float(piv[2]))

    return {
        "west_top_y": west_y,
        "east_top_y": east_y,
        "pill_pivot": pill_pivot,
        "lamp_pivot": lamp_pivot,
    }


# ---------------------------------------------------------------------------
# Low-Level BMesh Sculpting & UV Helpers
# ---------------------------------------------------------------------------


def _apply_metric_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Create metric-proportional triplanar UV0 (`UVMap`) on every loop."""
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


def _finalize_bmesh_object(
    bm: bmesh.types.BMesh,
    name: str,
    materials: list[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    uv_scale: float = 1.0,
) -> bpy.types.Object:
    """Recalculate outward face normals, convert to mesh with clean UVMap, and link to parent."""
    if len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)
    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[0])

    _apply_metric_box_uv(mesh, scale=uv_scale)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector((0.0, 0.0, 0.0))
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    col = bpy.context.scene.collection
    if obj.name not in col.objects:
        col.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


def _add_box_t(
    bm: bmesh.types.BMesh,
    center_t: tuple[float, float, float],
    size_bl: tuple[float, float, float],
    *,
    rot_bl: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Create a watertight 12-tri oriented box at Three.js center with Blender (sx, sy, sz) & Euler."""
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    sx, sy, sz = size_bl
    for v in ret["verts"]:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    c_bl = three_to_blender(center_t)
    xform = Matrix.Translation(c_bl) @ Euler(rot_bl, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=ret["verts"])
    new_faces = [f for f in bm.faces if f not in prev_faces]
    for f in new_faces:
        f.material_index = mat_idx
        f.smooth = smooth
    return new_faces


def _add_cylinder_t(
    bm: bmesh.types.BMesh,
    center_t: tuple[float, float, float],
    radius1: float,
    radius2: float,
    depth: float,
    *,
    segments: int = 10,
    rot_bl: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Create a watertight capped cylinder centered at Three.js coordinate."""
    prev_faces = set(bm.faces)
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius1,
        radius2=radius2,
        depth=depth,
    )
    new_faces = [f for f in bm.faces if f not in prev_faces]
    verts = list({v for f in new_faces for v in f.verts})
    c_bl = three_to_blender(center_t)
    xform = Matrix.Translation(c_bl) @ Euler(rot_bl, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=verts)
    for f in new_faces:
        f.material_index = mat_idx
        f.smooth = smooth
    return new_faces


def _add_closed_lathe_t(
    bm: bmesh.types.BMesh,
    base_center_t: tuple[float, float, float],
    rings_ry: Sequence[tuple[float, float]],
    *,
    bottom_pole_dy: float | None = None,
    top_pole_dy: float | None = None,
    segments: int = 10,
    mat_idx: int = 0,
    smooth_sides: bool = True,
    smooth_caps: bool = False,
) -> list[bmesh.types.BMFace]:
    """Revolve a closed (radius, delta_y) profile around +Y_three (+Z_bl) into a watertight solid."""
    origin = three_to_blender(base_center_t)
    prev_faces = set(bm.faces)
    bm_rings: list[list[bmesh.types.BMVert]] = []
    for rad, dy in rings_ry:
        r = max(float(rad), 1e-4)
        row: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = math.tau * s / segments
            row.append(bm.verts.new(origin + Vector((math.cos(ang) * r, math.sin(ang) * r, float(dy)))))
        bm_rings.append(row)

    for i in range(len(bm_rings) - 1):
        r0, r1 = bm_rings[i], bm_rings[i + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx
            f.smooth = smooth_sides

    if bottom_pole_dy is not None:
        pb = bm.verts.new(origin + Vector((0.0, 0.0, float(bottom_pole_dy))))
        r0 = bm_rings[0]
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((pb, r0[sn], r0[s]))
            f.material_index = mat_idx
            f.smooth = smooth_caps

    if top_pole_dy is not None:
        pt = bm.verts.new(origin + Vector((0.0, 0.0, float(top_pole_dy))))
        rt = bm_rings[-1]
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((pt, rt[s], rt[sn]))
            f.material_index = mat_idx
            f.smooth = smooth_caps

    return [f for f in bm.faces if f not in prev_faces]


def _add_prism_t(
    bm: bmesh.types.BMesh,
    p0_t: tuple[float, float, float],
    p1_t: tuple[float, float, float],
    radius: float,
    *,
    sides: int = 4,
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Create a watertight N-sided straight rod between two Three.js endpoints."""
    v0 = three_to_blender(p0_t)
    v1 = three_to_blender(p1_t)
    delta = v1 - v0
    if delta.length < 1e-5:
        return []
    axis = delta.normalized()
    ref = Vector((1.0, 0.0, 0.0)) if abs(axis.x) < 0.85 else Vector((0.0, 1.0, 0.0))
    u = axis.cross(ref).normalized()
    v = axis.cross(u).normalized()

    r_bot = []
    r_top = []
    for s in range(sides):
        ang = math.tau * s / sides + (math.pi * 0.25 if sides == 4 else 0.0)
        offset = (u * math.cos(ang) + v * math.sin(ang)) * radius
        r_bot.append(bm.verts.new(v0 + offset))
        r_top.append(bm.verts.new(v1 + offset))

    faces: list[bmesh.types.BMFace] = []
    for s in range(sides):
        sn = (s + 1) % sides
        f = bm.faces.new((r_bot[s], r_bot[sn], r_top[sn], r_top[s]))
        f.material_index = mat_idx
        f.smooth = smooth
        faces.append(f)
    fb = bm.faces.new(tuple(reversed(r_bot)))
    ft = bm.faces.new(tuple(r_top))
    for f in (fb, ft):
        f.material_index = mat_idx
        f.smooth = False
        faces.append(f)
    return faces


def _add_extruded_poly_x_t(
    bm: bmesh.types.BMesh,
    origin_t: tuple[float, float, float],
    profile_yz_t: Sequence[tuple[float, float]],
    half_len_x: float,
    *,
    yaw: float = 0.0,
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Extrude a closed 2D (dy_three, dz_three) profile along local X, rotated by Three.js +Y yaw."""
    origin = three_to_blender(origin_t)
    rot_m = Euler((0.0, 0.0, yaw), "XYZ").to_matrix()

    def _pt(lx_t: float, ly_t: float, lz_t: float) -> Vector:
        # Three.js local (lx, ly, lz) -> Blender local (lx, -lz, ly)
        return origin + rot_m @ Vector((lx_t, -lz_t, ly_t))

    ring_l = [bm.verts.new(_pt(-half_len_x, py, pz)) for py, pz in profile_yz_t]
    ring_r = [bm.verts.new(_pt(+half_len_x, py, pz)) for py, pz in profile_yz_t]
    n = len(profile_yz_t)
    faces: list[bmesh.types.BMFace] = []
    for i in range(n):
        j = (i + 1) % n
        f = bm.faces.new((ring_l[i], ring_l[j], ring_r[j], ring_r[i]))
        f.material_index = mat_idx
        f.smooth = smooth
        faces.append(f)
    fl = bm.faces.new(tuple(reversed(ring_l)))
    fr = bm.faces.new(tuple(ring_r))
    for f in (fl, fr):
        f.material_index = mat_idx
        f.smooth = False
        faces.append(f)
    return faces


def _add_chamfered_loop_frame_t(
    bm: bmesh.types.BMesh,
    top_y: float,
    outer_rect: tuple[float, float, float, float],
    inner_rect: tuple[float, float, float, float],
    *,
    outer_chamfer: float = 0.008,
    inner_chamfer: float = 0.003,
    height: float = 0.013,
    top_bevel: float = 0.0025,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Build a watertight torus-topology chamfered catchall frame with open bottom cutout."""
    ox0, ox1, oz0, oz1 = outer_rect
    ix0, ix1, iz0, iz1 = inner_rect

    def _oct_ring(x0: float, x1: float, z0: float, z1: float, ch: float) -> list[tuple[float, float]]:
        return [
            (x0 + ch, z0),
            (x1 - ch, z0),
            (x1, z0 + ch),
            (x1, z1 - ch),
            (x1 - ch, z1),
            (x0 + ch, z1),
            (x0, z1 - ch),
            (x0, z0 + ch),
        ]

    outer_bot = _oct_ring(ox0, ox1, oz0, oz1, outer_chamfer)
    outer_top = _oct_ring(
        ox0 + top_bevel,
        ox1 - top_bevel,
        oz0 + top_bevel,
        oz1 - top_bevel,
        max(outer_chamfer - top_bevel * 0.5, 0.003),
    )
    inner_top = _oct_ring(
        ix0 - top_bevel * 0.5,
        ix1 + top_bevel * 0.5,
        iz0 - top_bevel * 0.5,
        iz1 + top_bevel * 0.5,
        max(inner_chamfer, 0.002),
    )
    inner_bot = _oct_ring(ix0, ix1, iz0, iz1, inner_chamfer)

    # 4 cross-section stations around the closed loop -> 4 * 8 = 32 quads (64 tris)
    stations = [
        (outer_bot, top_y),
        (outer_top, top_y + height),
        (inner_top, top_y + height),
        (inner_bot, top_y),
    ]
    bm_rings = [
        [bm.verts.new(three_to_blender((px, py, pz))) for px, pz in ring_xz]
        for ring_xz, py in stations
    ]
    faces: list[bmesh.types.BMFace] = []
    n_st = len(bm_rings)
    for si in range(n_st):
        r0 = bm_rings[si]
        r1 = bm_rings[(si + 1) % n_st]
        for k in range(8):
            kn = (k + 1) % 8
            f = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
            f.material_index = mat_idx
            f.smooth = False
            faces.append(f)
    return faces


# ---------------------------------------------------------------------------
# Five Bedtime Vignette Builders
# ---------------------------------------------------------------------------


def _build_pill_box_catchall_tray(
    bm: bmesh.types.BMesh,
    top_y: float,
    pill_pivot: tuple[float, float, float],
    *,
    mat_travertine: int,
    mat_walnut: int,
    mat_brass: int,
) -> None:
    """Item 5: Chamfered travertine & walnut organizer tray framing Prop_Pill_Box cleanly."""
    px, _py, pz = pill_pivot
    # Pill_Box_Base is width 0.220 centered at px, depth 0.128 from pz toward +Z (hinge pin at pz - 0.0055).
    # Inner pocket clears Pill_Box_Base & Lid hinge by >= 6.5mm on every side, with OPEN bottom.
    ix0, ix1 = px - 0.118, px + 0.118   # [1.142, 1.378] -> 8mm clearance around [1.150, 1.370]
    iz0, iz1 = pz - 0.012, pz + 0.142   # [-2.772, -2.618] -> 6.5mm behind hinge -2.7655, 8mm ahead of lid -2.626
    ox0, ox1 = ix0 - 0.014, ix1 + 0.014   # [1.128, 1.392]
    oz0, oz1 = iz0 - 0.010, iz1 + 0.014   # [-2.782, -2.604]

    _add_chamfered_loop_frame_t(
        bm,
        top_y,
        (ox0, ox1, oz0, oz1),
        (ix0, ix1, iz0, iz1),
        outer_chamfer=0.008,
        inner_chamfer=0.003,
        height=0.013,  # top Y = 3.793 -> 14.4mm below Emissive_Pill_LED (3.8074) & 41mm below lid (3.834)
        top_bevel=0.0025,
        mat_idx=mat_travertine,
    )

    # Attached East Oiled-Walnut Valet Catchall Wing (X=[1.392..1.454], Z=[-2.780..-2.606])
    # Sculpted as a watertight 28-tri closed 4-wall recessed valet tray + brass pocket bar.
    vx0, vx1 = ox1, ox1 + 0.062  # [1.392, 1.454], cleanly inside West Nightstand max X = 1.475
    vz0, vz1 = oz0 + 0.002, oz1 - 0.002
    vcx = 0.5 * (vx0 + vx1)
    vcz = 0.5 * (vz0 + vz1)
    floor_y = top_y + 0.005
    rim_y = top_y + 0.011
    rim_t = 0.008

    # Construct 4-sided recessed box (28 tris): bottom quad + 4 outer walls + 4 top rims + 4 inner walls + inner floor quad
    ob = [
        bm.verts.new(three_to_blender((vx0, top_y, vz0))),
        bm.verts.new(three_to_blender((vx1, top_y, vz0))),
        bm.verts.new(three_to_blender((vx1, top_y, vz1))),
        bm.verts.new(three_to_blender((vx0, top_y, vz1))),
    ]
    ot = [
        bm.verts.new(three_to_blender((vx0, rim_y, vz0))),
        bm.verts.new(three_to_blender((vx1, rim_y, vz0))),
        bm.verts.new(three_to_blender((vx1, rim_y, vz1))),
        bm.verts.new(three_to_blender((vx0, rim_y, vz1))),
    ]
    it = [
        bm.verts.new(three_to_blender((vx0 + rim_t, rim_y, vz0 + rim_t))),
        bm.verts.new(three_to_blender((vx1 - rim_t, rim_y, vz0 + rim_t))),
        bm.verts.new(three_to_blender((vx1 - rim_t, rim_y, vz1 - rim_t))),
        bm.verts.new(three_to_blender((vx0 + rim_t, rim_y, vz1 - rim_t))),
    ]
    ib = [
        bm.verts.new(three_to_blender((vx0 + rim_t, floor_y, vz0 + rim_t))),
        bm.verts.new(three_to_blender((vx1 - rim_t, floor_y, vz0 + rim_t))),
        bm.verts.new(three_to_blender((vx1 - rim_t, floor_y, vz1 - rim_t))),
        bm.verts.new(three_to_blender((vx0 + rim_t, floor_y, vz1 - rim_t))),
    ]
    tray_faces = [
        bm.faces.new((ob[3], ob[2], ob[1], ob[0])),
        bm.faces.new((ib[0], ib[1], ib[2], ib[3])),
    ]
    for k in range(4):
        kn = (k + 1) % 4
        tray_faces.append(bm.faces.new((ob[k], ob[kn], ot[kn], ot[k])))
        tray_faces.append(bm.faces.new((ot[k], ot[kn], it[kn], it[k])))
        tray_faces.append(bm.faces.new((it[k], it[kn], ib[kn], ib[k])))
    for tf in tray_faces:
        tf.material_index = mat_walnut
        tf.smooth = False

    # Brushed-brass pocket valet bar resting flush inside the recessed walnut tray floor (Y = floor_y)
    _add_box_t(
        bm,
        (vcx, floor_y + 0.0028, vcz - 0.012),
        (0.012, 0.044, 0.0056),
        rot_bl=(0.0, 0.0, math.radians(-10.0)),
        mat_idx=mat_brass,
    )


def _build_bedside_glass_carafe(
    bm_glass: bmesh.types.BMesh,
    top_y: float,
    *,
    mat_glass: int,
) -> None:
    """Item 2: Bedside glass carafe + inverted tumbler glass (watertight hollow glass shells)."""
    cx, cz = 1.124, -2.860  # NW rear corner of Loft_Nightstand_West

    # 1. Sculpted Nordic water carafe (height 0.120m, r_max 0.0365m) -> 6 rings * 9 segs = 108 tris
    carafe_rings = [
        (0.0285, 0.000),   # flat grounded base
        (0.0365, 0.034),   # plump pear belly
        (0.0195, 0.092),   # slender pouring neck
        (0.0218, 0.118),   # flared pouring lip outer
        (0.0188, 0.118),   # rounded lip inner
        (0.0245, 0.010),   # inner bottom perimeter
    ]
    _add_closed_lathe_t(
        bm_glass,
        (cx, top_y, cz),
        carafe_rings,
        bottom_pole_dy=0.000,
        top_pole_dy=0.010,
        segments=9,
        mat_idx=mat_glass,
        smooth_sides=True,
        smooth_caps=False,
    )

    # 2. Inverted drinking tumbler resting cleanly over the carafe neck (zero wall intersection!)
    # Carafe neck outer radius <= 0.0218 for dy in [0.088..0.118]; tumbler inner cavity >= 0.0238.
    # 4 rings * 9 segs = 72 tris
    tumbler_rings = [
        (0.0252, 0.150),   # inverted base outer rim (top)
        (0.0276, 0.086),   # inverted drinking rim outer (bottom)
        (0.0250, 0.086),   # inverted drinking rim inner
        (0.0236, 0.128),   # inner base perimeter (10mm above carafe lip 0.118!)
    ]
    _add_closed_lathe_t(
        bm_glass,
        (cx, top_y, cz),
        tumbler_rings,
        bottom_pole_dy=0.150,
        top_pole_dy=0.128,
        segments=9,
        mat_idx=mat_glass,
        smooth_sides=True,
        smooth_caps=False,
    )


def _build_facedown_novel(
    bm: bmesh.types.BMesh,
    top_y: float,
    *,
    mat_cover: int,
    mat_pages: int,
    mat_ribbon: int,
) -> None:
    """Item 3: Face-down tented open hardcover novel w/ silk ribbon bookmark (West NE corner)."""
    cx, cz = 1.348, -2.852
    yaw = math.radians(-22.0)

    # Tented hardcover jacket (8-point symmetric gable cross-section in dy/dz, resting at dy=0.0)
    # Outer splayed edges at dz = +/-0.043m, spine crest flat-chamfered at dy = 0.038..0.040m.
    cover_profile_yz = [
        (0.000, -0.043),
        (0.004, -0.044),
        (0.038, -0.007),
        (0.039, +0.007),
        (0.004, +0.044),
        (0.000, +0.043),
        (0.033, +0.006),
        (0.033, -0.006),
    ]
    _add_extruded_poly_x_t(
        bm,
        (cx, top_y, cz),
        cover_profile_yz,
        half_len_x=0.064,
        yaw=yaw,
        mat_idx=mat_cover,
        smooth=False,
    )

    # Recessed fanned page block nestled tightly under the tented covers (grounded at dy=0.000)
    pages_profile_yz = [
        (0.000, -0.039),
        (0.030, -0.006),
        (0.030, +0.006),
        (0.000, +0.039),
        (0.011, +0.005),
        (0.011, -0.005),
    ]
    _add_extruded_poly_x_t(
        bm,
        (cx, top_y, cz),
        pages_profile_yz,
        half_len_x=0.060,
        yaw=yaw,
        mat_idx=mat_pages,
        smooth=False,
    )

    # Silk ribbon bookmark emerging from the front-east gutter & draping flat across tabletop
    rot_m = Euler((0.0, 0.0, yaw), "XYZ").to_matrix()

    def _bpt_bl(lx_t: float, ly_t: float, lz_t: float) -> Vector:
        return three_to_blender((cx, top_y, cz)) + rot_m @ Vector((lx_t, -lz_t, ly_t))

    # Swept flat rectangular silk ribbon (bottom rests cleanly on top_y at outer stations)
    rib_stations = [
        (_bpt_bl(0.054, 0.005, 0.014), 0.0028, 0.0016),
        (_bpt_bl(0.070, 0.000, 0.030), 0.0030, 0.0016),
        (_bpt_bl(0.088, 0.000, 0.044), 0.0024, 0.0014),
    ]
    rib_rings: list[list[bmesh.types.BMVert]] = []
    for idx, (pt, hw, thick) in enumerate(rib_stations):
        if idx < len(rib_stations) - 1:
            fwd = rib_stations[idx + 1][0] - pt
        else:
            fwd = pt - rib_stations[idx - 1][0]
        fwd_xy = Vector((fwd.x, fwd.y, 0.0)).normalized()
        side = Vector((-fwd_xy.y, fwd_xy.x, 0.0))
        rib_rings.append([
            bm.verts.new(pt - side * hw),
            bm.verts.new(pt + side * hw),
            bm.verts.new(pt + side * hw + Vector((0.0, 0.0, thick))),
            bm.verts.new(pt - side * hw + Vector((0.0, 0.0, thick))),
        ])
    for i in range(len(rib_rings) - 1):
        r0, r1 = rib_rings[i], rib_rings[i + 1]
        for s in range(4):
            sn = (s + 1) % 4
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_ribbon
            f.smooth = False
    for cap in (tuple(reversed(rib_rings[0])), tuple(rib_rings[-1])):
        fc = bm.faces.new(cap)
        fc.material_index = mat_ribbon
        fc.smooth = False


def _build_analog_alarm_clock(
    bm: bmesh.types.BMesh,
    top_y: float,
    *,
    mat_black: int,
    mat_brass: int,
    mat_dial: int,
) -> None:
    """Item 1: Compact minimalist brass & matte-black analog alarm clock (East SW corner)."""
    cx, cz = 3.516, -2.648
    yaw = math.radians(-16.0)  # angled gently toward bed & room center
    tilt_x = math.radians(-8.0)  # slight upward tilt for bedside readability

    rot_yaw = Euler((0.0, 0.0, yaw), "XYZ").to_matrix()
    rot_drum = Euler((tilt_x, 0.0, yaw), "XYZ").to_matrix()
    base_bl = three_to_blender((cx, top_y, cz))

    # 1. Twin brushed-brass chamfered pedestal legs grounded strictly flat at top_y (convex loft)
    leg_r = 0.0032
    for sx in (-0.019, +0.019):
        c_bot = base_bl + rot_yaw @ Vector((sx, 0.0, 0.0))
        c_top = base_bl + rot_yaw @ Vector((sx * 0.85, 0.0, 0.015))
        ring_b = []
        ring_t = []
        for dx_l, dy_l in ((-leg_r, -leg_r), (leg_r, -leg_r), (leg_r, leg_r), (-leg_r, leg_r)):
            off = rot_yaw @ Vector((dx_l, dy_l, 0.0))
            ring_b.append(bm.verts.new(c_bot + off))
            ring_t.append(bm.verts.new(c_top + off * 0.85))
        for s in range(4):
            sn = (s + 1) % 4
            f = bm.faces.new((ring_b[s], ring_b[sn], ring_t[sn], ring_t[s]))
            f.material_index = mat_brass
            f.smooth = False
        for cap in (tuple(reversed(ring_b)), tuple(ring_t)):
            fc = bm.faces.new(cap)
            fc.material_index = mat_brass
            fc.smooth = False

    # 2. Unified multi-material revolved clock casing: matte-black drum + brass bezel + recessed dial
    # Revolve around local -Y_bl (forward toward viewer/bed) with 10 segments -> 100 tris total!
    drum_c_bl = Vector((0.0, 0.0, 0.041))
    segs = 10
    # (radius, dy_forward_in_local_drum, mat_idx_to_next_ring, smooth_band)
    prof = [
        (0.0310, +0.013, mat_black, True),    # rear bevel edge -> smooth drum wall
        (0.0332, -0.011, mat_black, True),    # front shoulder -> smooth brass chamfer
        (0.0338, -0.015, mat_brass, False),   # flat front brass bezel lip (crisp!)
        (0.0285, -0.015, mat_brass, False),   # inner bezel wall -> recessed dial step
        (0.0280, -0.0125, mat_dial, False),   # recessed matte charcoal dial edge
    ]
    rings_v: list[list[bmesh.types.BMVert]] = []
    for rad, dy_loc, _m, _sm in prof:
        row: list[bmesh.types.BMVert] = []
        for s in range(segs):
            ang = math.tau * s / segs
            pt_bl = base_bl + drum_c_bl + rot_drum @ Vector((math.cos(ang) * rad, dy_loc, math.sin(ang) * rad))
            row.append(bm.verts.new(pt_bl))
        rings_v.append(row)

    for ri in range(len(rings_v) - 1):
        r0, r1 = rings_v[ri], rings_v[ri + 1]
        mi = prof[ri][2]
        sm = prof[ri][3]
        for s in range(segs):
            sn = (s + 1) % segs
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mi
            f.smooth = sm

    rear_pole = bm.verts.new(base_bl + drum_c_bl + rot_drum @ Vector((0.0, +0.013, 0.0)))
    front_pole = bm.verts.new(base_bl + drum_c_bl + rot_drum @ Vector((0.0, -0.0125, 0.0)))
    for s in range(segs):
        sn = (s + 1) % segs
        fb = bm.faces.new((rear_pole, rings_v[0][sn], rings_v[0][s]))
        fb.material_index = mat_black
        fb.smooth = False
        fd = bm.faces.new((front_pole, rings_v[-1][s], rings_v[-1][sn]))
        fd.material_index = mat_dial
        fd.smooth = False

    # 3. Delicate brushed-brass hands (10:10 iconic pose, lean 3-sided needle prism = 16 tris)
    hub_bl = base_bl + drum_c_bl + rot_drum @ Vector((0.0, -0.0136, 0.0))
    for ang_deg, length, rad in ((145.0, 0.016, 0.0014), (35.0, 0.022, 0.0012)):
        rad_a = math.radians(ang_deg)
        tail_bl = hub_bl + rot_drum @ Vector((-math.cos(rad_a) * 0.003, 0.0, -math.sin(rad_a) * 0.003))
        tip_bl = hub_bl + rot_drum @ Vector((math.cos(rad_a) * length, 0.0, math.sin(rad_a) * length))
        _add_prism_t(bm, blender_to_three(tail_bl), blender_to_three(tip_bl), rad, sides=3, mat_idx=mat_brass, smooth=False)

    # 4. Top brushed-brass snooze plunger tab crowning the 12 o'clock rim (4-sided = 12 tris)
    btn_bot = blender_to_three(base_bl + drum_c_bl + rot_drum @ Vector((0.0, 0.0, 0.0325)))
    btn_top = blender_to_three(base_bl + drum_c_bl + rot_drum @ Vector((0.0, 0.0, 0.0405)))
    _add_prism_t(bm, btn_bot, btn_top, 0.0056, sides=4, mat_idx=mat_brass, smooth=False)


def _build_reed_diffuser(
    bm: bmesh.types.BMesh,
    top_y: float,
    *,
    mat_amber: int,
    mat_brass: int,
    mat_oak: int,
) -> None:
    """Item 4: Amber stoneware/glass apothecary reed diffuser w/ brass collar & 5 rattan sticks."""
    cx, cz = 3.854, -2.856  # NE rear corner of Loft_Nightstand_East

    # 1. Tapered amber apothecary bottle (height 0.082m, max radius 0.0285m) -> 4 rings * 8 = 64 tris
    bottle_rings = [
        (0.0235, 0.000),
        (0.0285, 0.018),
        (0.0255, 0.052),
        (0.0110, 0.072),
    ]
    _add_closed_lathe_t(
        bm,
        (cx, top_y, cz),
        bottle_rings,
        bottom_pole_dy=0.000,
        top_pole_dy=0.072,
        segments=8,
        mat_idx=mat_amber,
        smooth_sides=True,
        smooth_caps=False,
    )

    # 2. Machined brushed-brass neck collar at dy = 0.071..0.085 (8-seg cylinder = 28 tris)
    _add_cylinder_t(
        bm,
        (cx, top_y + 0.078, cz),
        0.0128,
        0.0128,
        0.014,
        segments=8,
        mat_idx=mat_brass,
        smooth=True,
    )

    # 3. 5 slender splayed rattan reed sticks rising organically from the brass neck (5 * 8 = 40 tris)
    reed_specs = [
        ((0.000, 0.080, 0.000), (-0.020, 0.162, -0.014)),
        ((0.003, 0.080, -0.002), (+0.024, 0.156, -0.018)),
        ((-0.003, 0.080, 0.003), (-0.014, 0.150, +0.024)),
        ((0.002, 0.080, 0.003), (+0.018, 0.166, +0.016)),
        ((0.000, 0.080, -0.003), (+0.002, 0.168, -0.024)),
    ]
    for (dx0, dy0, dz0), (dx1, dy1, dz1) in reed_specs:
        _add_prism_t(
            bm,
            (cx + dx0, top_y + dy0, cz + dz0),
            (cx + dx1, top_y + dy1, cz + dz1),
            0.0020,
            sides=3,
            mat_idx=mat_oak,
            smooth=False,
        )


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict[str, Any] | None,
    groups: dict[str, bpy.types.Object],
    materials: dict[str, bpy.types.Material] | None = None,
) -> dict[str, Any]:
    """Build Loft West & East Nightstand bedtime micro-details (`CD_17_*`)."""
    static_parent = groups.get("Cabin_Static")
    if static_parent is None:
        static_parent = bpy.data.objects.new("Cabin_Static", None)
        bpy.context.scene.collection.objects.link(static_parent)
        groups["Cabin_Static"] = static_parent

    anchors = _resolve_layout_anchors(layout)
    west_y = anchors["west_top_y"]
    east_y = anchors["east_top_y"]
    pill_pivot = anchors["pill_pivot"]

    opaque_names = [
        "Mat_Int_Honed_Travertine",  # 0
        "Mat_Int_Walnut_Oiled",      # 1
        "Mat_Int_Brass_Brushed",     # 2
        "Mat_Int_Steel_Blackened",   # 3
        "Mat_Int_Clock_Dial",        # 4
        "Mat_Int_Book_Slate",        # 5
        "Mat_Int_Book_Pages",        # 6
        "Mat_Int_Book_Terracotta",   # 7
        "Mat_Int_Amber_Vessel",      # 8
        "Mat_Int_Oak_Oiled",         # 9
    ]
    opaque_mats = [_resolve_material(name, materials) for name in opaque_names]
    mat_glass = _resolve_material("Mat_Int_Glass_Carafe", materials)

    # 1. Merged opaque bedtime vignette objects (`CD_17_Loft_Nightstand_Props`)
    bm_opaque = bmesh.new()
    _build_pill_box_catchall_tray(
        bm_opaque, west_y, pill_pivot,
        mat_travertine=0, mat_walnut=1, mat_brass=2,
    )
    _build_facedown_novel(
        bm_opaque, west_y,
        mat_cover=5, mat_pages=6, mat_ribbon=7,
    )
    _build_analog_alarm_clock(
        bm_opaque, east_y,
        mat_black=3, mat_brass=2, mat_dial=4,
    )
    _build_reed_diffuser(
        bm_opaque, east_y,
        mat_amber=8, mat_brass=2, mat_oak=9,
    )
    obj_opaque = _finalize_bmesh_object(
        bm_opaque, "CD_17_Loft_Nightstand_Props", opaque_mats, static_parent, uv_scale=1.0,
    )

    # 2. Isolated glass carafe & inverted tumbler (`CD_17_Bedside_Glass`, Mat_Int_Glass_Carafe)
    # Using Mat_Int_Glass_Carafe ensures bake_and_export.py auto-excludes this object from UV2.
    bm_glass = bmesh.new()
    _build_bedside_glass_carafe(bm_glass, west_y, mat_glass=0)
    obj_glass = _finalize_bmesh_object(
        bm_glass, "CD_17_Bedside_Glass", [mat_glass], static_parent, uv_scale=1.0,
    )

    created = [obj_opaque, obj_glass]
    total_tris = 0
    used_mats: list[str] = []
    seen_mats: set[str] = set()
    for obj in created:
        obj.data.calc_loop_triangles()
        total_tris += len(obj.data.loop_triangles)
        for m in obj.data.materials:
            if m is not None and m.name not in seen_mats:
                seen_mats.add(m.name)
                used_mats.append(m.name)

    return {
        "module": MODULE_NAME,
        "objects": [o.name for o in created],
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Blender 5.3 Self-Test & Clearance Verification
# ---------------------------------------------------------------------------


def _mesh_aabb_three(obj: bpy.types.Object) -> tuple[list[float], list[float]]:
    mw = obj.matrix_world
    mins = [1e9, 1e9, 1e9]
    maxs = [-1e9, -1e9, -1e9]
    for v in obj.data.vertices:
        tx, ty, tz = blender_to_three(mw @ v.co)
        for k, val in enumerate((tx, ty, tz)):
            mins[k] = min(mins[k], val)
            maxs[k] = max(maxs[k], val)
    return mins, maxs


def _aabb_overlap(
    a_min: Sequence[float],
    a_max: Sequence[float],
    b_min: Sequence[float],
    b_max: Sequence[float],
    eps: float = 0.001,
) -> bool:
    return (
        a_min[0] + eps < b_max[0]
        and a_max[0] - eps > b_min[0]
        and a_min[1] + eps < b_max[1]
        and a_max[1] - eps > b_min[1]
        and a_min[2] + eps < b_max[2]
        and a_max[2] - eps > b_min[2]
    )


def _verify_manifold_and_component_volumes(obj: bpy.types.Object) -> int:
    """Assert 0 non-manifold edges and strictly positive outward signed volume per shell."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    non_manifold = sum(1 for e in bm.edges if not e.is_manifold)
    assert non_manifold == 0, f"{obj.name} has {non_manifold} non-manifold edges"

    visited: set[int] = set()
    comp_count = 0
    for f in bm.faces:
        if f.index in visited:
            continue
        queue = deque([f])
        visited.add(f.index)
        comp_faces: list[bmesh.types.BMFace] = []
        while queue:
            cur = queue.popleft()
            comp_faces.append(cur)
            for edge in cur.edges:
                for nb in edge.link_faces:
                    if nb.index not in visited:
                        visited.add(nb.index)
                        queue.append(nb)
        # Signed volume of closed triangle fan around component centroid (avoids float32 precision loss)
        cverts = list({v for cf in comp_faces for v in cf.verts})
        centroid = sum((v.co for v in cverts), Vector((0.0, 0.0, 0.0))) / max(len(cverts), 1)
        vol6 = 0.0
        for cf in comp_faces:
            vs = [v.co - centroid for v in cf.verts]
            for i in range(1, len(vs) - 1):
                vol6 += vs[0].cross(vs[i]).dot(vs[i + 1])
        assert vol6 > 1e-11, f"{obj.name} shell #{comp_count} inverted/zero volume (6V={vol6:.3e})"
        comp_count += 1

    bm.free()
    return comp_count


def _run_self_test() -> None:
    """Run headless standalone build and assert triangle, UV, material, and clearance contracts."""
    import os

    bpy.ops.wm.read_factory_settings(use_empty=True)
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with open(layout_path, "r", encoding="utf-8") as fh:
        layout = json.load(fh)

    groups: dict[str, bpy.types.Object] = {}
    for gname in layout["structuralGroups"].keys():
        emp = bpy.data.objects.new(gname, None)
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    result = build_detail(layout, groups, materials=None)
    bpy.context.view_layer.update()

    assert result["module"] == MODULE_NAME, f"Bad module: {result['module']}"
    assert result["objects"] == ["CD_17_Loft_Nightstand_Props", "CD_17_Bedside_Glass"], result["objects"]
    total_tris = int(result["triangles"])
    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Triangle count {total_tris} outside [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}]"
    )

    poly_tris = 0
    for oname in result["objects"]:
        obj = bpy.data.objects[oname]
        assert obj.parent is groups["Cabin_Static"], f"{oname} not parented to Cabin_Static"
        mesh = obj.data
        assert "UVMap" in mesh.uv_layers, f"{oname} missing UVMap"
        assert len(mesh.color_attributes) == 0, f"{oname} must not contain COLOR_0"
        for v in mesh.vertices:
            assert all(math.isfinite(c) for c in v.co), f"Non-finite vertex in {oname}"
        for p in mesh.polygons:
            assert p.normal.length > 0.99, f"Zero/degenerate normal in {oname}"
            poly_tris += max(0, len(p.vertices) - 2)
        if oname == "CD_17_Bedside_Glass":
            assert [m.name for m in mesh.materials] == ["Mat_Int_Glass_Carafe"]
        else:
            assert all(m.name != "Mat_Int_Glass_Carafe" for m in mesh.materials)
        shells = _verify_manifold_and_component_volumes(obj)
        assert shells >= 2, f"Expected multiple closed shells in {oname}, got {shells}"

    assert poly_tris == total_tris, f"Triangle count mismatch: {poly_tris} vs {total_tris}"

    # Verify standalone Principled BSDF materials strictly obey lightweight rules
    for mname in result["materials"]:
        mat = bpy.data.materials[mname]
        assert mat.node_tree is not None
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        assert bsdf is not None, f"{mname} missing Principled BSDF"
        assert abs(float(bsdf.inputs["Coat Weight"].default_value)) < 1e-6, f"{mname} Coat != 0"
        assert abs(float(bsdf.inputs["Sheen Weight"].default_value)) < 1e-6, f"{mname} Sheen != 0"
        assert abs(float(bsdf.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-6, (
            f"{mname} Specular IOR != 0.5"
        )

    # Verify per-nightstand containment, exact grounding (Y=3.780m), and zero collision with all obstacles
    west_slab = ([1.067, 3.780, -2.928], [1.473, 4.300, -2.572])
    east_slab = ([3.447, 3.780, -2.928], [3.933, 4.300, -2.572])
    obstacles = {
        "Pill_Box_Base": ([1.150, 3.780, -2.7655], [1.370, 3.8432, -2.632]),
        "Prop_Pill_Box_Lid_Closed": ([1.150, 3.834, -2.760], [1.370, 3.8475, -2.626]),
        "Prop_Pill_Box_Lid_Open80": ([1.150, 3.834, -2.7659], [1.370, 3.9725, -2.626]),
        "Emissive_Pill_LED": ([1.182, 3.807, -2.634], [1.338, 3.812, -2.628]),
        "Bedside_Lamp_Base": ([3.608, 3.780, -2.731], [3.752, 4.073, -2.589]),
        "Emissive_Bedside_Globe": ([3.566, 3.902, -2.774], [3.794, 4.068, -2.546]),
        "East_Book_Specs": ([3.452, 3.780, -2.908], [3.658, 3.804, -2.742]),
        "East_Mug_Coaster": ([3.816, 3.780, -2.780], [3.905, 3.858, -2.700]),
        "Loft_King_Bed": ([1.535, 3.300, -2.902], [3.259, 4.340, -0.876]),
        "Wall_North_Exterior": ([-4.400, 0.280, -3.200], [4.400, 5.810, -2.960]),
        "Wall_East_Exterior": ([4.160, 0.280, -3.200], [4.400, 6.110, 2.200]),
    }

    west_min_y, east_min_y = 1e9, 1e9
    for oname in result["objects"]:
        obj = bpy.data.objects[oname]
        mw = obj.matrix_world
        for poly in obj.data.polygons:
            pmin = [1e9, 1e9, 1e9]
            pmax = [-1e9, -1e9, -1e9]
            for vi in poly.vertices:
                tx, ty, tz = blender_to_three(mw @ obj.data.vertices[vi].co)
                pmin[0], pmin[1], pmin[2] = min(pmin[0], tx), min(pmin[1], ty), min(pmin[2], tz)
                pmax[0], pmax[1], pmax[2] = max(pmax[0], tx), max(pmax[1], ty), max(pmax[2], tz)
            # Check placement strictly inside West or East nightstand slab
            in_west = (
                pmin[0] >= west_slab[0][0] and pmax[0] <= west_slab[1][0]
                and pmin[2] >= west_slab[0][2] and pmax[2] <= west_slab[1][2]
            )
            in_east = (
                pmin[0] >= east_slab[0][0] and pmax[0] <= east_slab[1][0]
                and pmin[2] >= east_slab[0][2] and pmax[2] <= east_slab[1][2]
            )
            assert in_west or in_east, f"{oname} polygon outside nightstand tabletops: {pmin}..{pmax}"
            assert pmin[1] >= 3.7799, f"{oname} sinks below Y=3.780: {pmin[1]:.5f}"
            if in_west:
                west_min_y = min(west_min_y, pmin[1])
            if in_east:
                east_min_y = min(east_min_y, pmin[1])
            for obs_name, (omin, omax) in obstacles.items():
                assert not _aabb_overlap(pmin, pmax, omin, omax, eps=0.001), (
                    f"{oname} polygon overlaps {obs_name}: poly={pmin}..{pmax} vs obs={omin}..{omax}"
                )

    assert abs(west_min_y - 3.780) < 1e-4, f"West props min_y={west_min_y:.5f} != 3.780"
    assert abs(east_min_y - 3.780) < 1e-4, f"East props min_y={east_min_y:.5f} != 3.780"

    # Smoke-test glTF export
    tmp_glb = "/tmp/test_cd_17_loft_nightstand_smoke.glb"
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

    gmin, gmax = _mesh_aabb_three(bpy.data.objects["CD_17_Loft_Nightstand_Props"])
    glmin, glmax = _mesh_aabb_three(bpy.data.objects["CD_17_Bedside_Glass"])
    print(
        f"[PASS] {MODULE_NAME} | objects={result['objects']} | "
        f"triangles={total_tris} (budget {TRI_BUDGET_MIN}..{TRI_BUDGET_MAX}) | "
        f"materials={len(result['materials'])} | smoke_glb={glb_kb:.1f}KB"
    )
    print(f"[AABB Props Three Y-up] min={[round(v, 4) for v in gmin]} max={[round(v, 4) for v in gmax]}")
    print(f"[AABB Glass Three Y-up] min={[round(v, 4) for v in glmin]} max={[round(v, 4) for v in glmax]}")


if __name__ == "__main__":
    _run_self_test()
