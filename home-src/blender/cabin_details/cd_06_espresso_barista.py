"""Blender 5.3 Micro-Detail Builder: Nordic Espresso Barista Ritual Props (`cd_06`).

Public entrypoint:
    build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict

Adds five handcrafted barista ritual details onto the open honed-travertine
countertop zones of `Furn_Living_EspressoBar` (`Y = 1.060m`) while strictly
preserving the existing `Prop_Espresso_Bar` E61 machine, pour-over carafe,
gooseneck kettle, knock-box, tamper, and porcelain espresso cup at
`[-1.62, 1.12, -2.62]`:
  1. Airtight Glass Coffee Bean Canister (`CD_06_BeanJar_Glass` + dark-roast
     bean mound + oiled walnut lid + brushed-brass knob)
  2. Corner Silicone Barista Tamping Mat w/ portafilter fork cradle & Weighted
     Chrome/Brass/Walnut Calibrated Tamper
  3. Secondary Tapered Brushed-Steel Latte-Art Milk Frothing Jug w/ pinched
     pouring spout & flat-strap handle
  4. Minimalist Brushed-Brass V60 Pour-Over Dripper Stand on chamfered walnut
     plinth w/ matte stoneware conical dripper
  5. Chamfered Oiled-Walnut Paddle Pastry Board w/ sculpted flaky crescent
     croissant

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


MODULE_NAME = "cd_06_espresso_barista"
TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

# Canonical fallback for Furn_Living_EspressoBar / Prop_Espresso_Bar
_DEFAULT_BAR_MIN = (-2.00, 0.28, -2.94)
_DEFAULT_BAR_MAX = (-1.24, 1.06, -2.44)
_DEFAULT_PIVOT = (-1.62, 1.06, -2.69)

# Standalone PBR fallback specs (Principled BSDF ONLY; strictly Coat=0.0, Sheen=0.0, Specular IOR=0.5)
_MATERIAL_SPECS: dict[str, tuple[str, str, float, float, float]] = {
    # canonical_name: (palette_key, hex_color, roughness, metallic, alpha)
    "Mat_Int_Walnut_Oiled": ("walnut", "#5c3b23", 0.44, 0.0, 1.0),
    "Mat_Int_Chrome_Steel": ("chrome_steel", "#d8dde2", 0.14, 0.96, 1.0),
    "Mat_Int_Steel_Brushed": ("steel_brushed", "#a6acb4", 0.28, 0.92, 1.0),
    "Mat_Int_Brass_Brushed": ("brass", "#c99b56", 0.26, 0.92, 1.0),
    "Mat_Int_Rubber_Mat": ("rubber_mat", "#1c1e23", 0.82, 0.0, 1.0),
    "Mat_Int_Ceramic_Matte_Stone": ("ceramic_matte_vase", "#c6bdb1", 0.74, 0.0, 1.0),
    "Mat_Int_Book_Ochre": ("book_ochre", "#9c723b", 0.72, 0.0, 1.0),
    "Mat_Int_Espresso_Crema": ("espresso_crema", "#3d1f0e", 0.22, 0.0, 1.0),
    "Mat_Int_Glass_Carafe": ("glass_carafe", "#d9e4ea", 0.08, 0.0, 0.28),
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
    """Reuse existing scene/palette material first; create lightweight Principled BSDF fallback."""
    pal_key, hex_color, roughness, metallic, alpha = _MATERIAL_SPECS[mat_name]
    if isinstance(materials, dict):
        if mat_name in materials and materials[mat_name] is not None:
            return materials[mat_name]
        if pal_key in materials and materials[pal_key] is not None:
            return materials[pal_key]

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

    _set_bsdf_input(bsdf, "Base Color", _hex_to_linear_rgba(hex_color, 1.0))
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


def _resolve_espresso_counter_frame(layout: dict[str, Any] | None) -> tuple[Vector, tuple[float, float], tuple[float, float]]:
    """Return Blender origin at countertop center `(bar_cx, -bar_cz, top_y)` and flat half-extents."""
    bmin = list(_DEFAULT_BAR_MIN)
    bmax = list(_DEFAULT_BAR_MAX)
    pivot = list(_DEFAULT_PIVOT)

    if isinstance(layout, dict):
        arch = layout.get("architecture", {})
        for fp in arch.get("furnitureFootprints", []):
            if fp.get("id") == "Furn_Living_EspressoBar":
                bmin = [float(v) for v in fp["min"]]
                bmax = [float(v) for v in fp["max"]]
                break
        for prop in layout.get("props", []):
            if prop.get("nodeName") == "Prop_Espresso_Bar":
                anim = prop.get("animation", {})
                if isinstance(anim.get("pivot"), list) and len(anim["pivot"]) == 3:
                    pivot = [float(v) for v in anim["pivot"]]
                break

    # Countertop surface sits strictly at Furn_Living_EspressoBar max Y (1.060m)
    top_y = float(bmax[1])
    cx = float(pivot[0])
    cz = float(pivot[2])
    half_x = (bmax[0] - bmin[0]) * 0.5
    half_y = (bmax[2] - bmin[2]) * 0.5
    return three_to_blender((cx, top_y, cz)), (-half_x, half_x), (-half_y, half_y)


# ---------------------------------------------------------------------------
# Lightweight BMesh Sculpting Primitives
# ---------------------------------------------------------------------------


def _apply_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Assign deterministic meter-scale triplanar box projection UVMap."""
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
    mats: list[bpy.types.Material],
    parent: bpy.types.Object | None,
    *,
    uv_scale: float = 1.0,
) -> bpy.types.Object:
    """Recalculate outward normals, generate meter-scale UVMap, and link object."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in mats:
        mesh.materials.append(mat)
    _apply_box_uv(mesh, scale=uv_scale)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def _bm_add_box(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    center: Vector | tuple[float, float, float],
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    prev = set(bm.faces)
    sx, sy, sz = size
    xform = (
        Matrix.Translation(Vector(center))
        @ Euler(rot, "XYZ").to_matrix().to_4x4()
        @ Matrix.Diagonal((sx, sy, sz, 1.0))
    )
    bmesh.ops.create_cube(bm, size=1.0, matrix=xform)
    new_fs = [f for f in bm.faces if f not in prev and f.is_valid]
    for f in new_fs:
        f.material_index = mat_idx
        f.smooth = smooth
    return new_fs


def _bm_add_chamfered_slab(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    center_bottom: Vector,
    *,
    chamfer: float = 0.0035,
    rot_z: float = 0.0,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a 20-triangle crisp top-chamfered architectural board/plinth resting at z=center_bottom.z."""
    prev = set(bm.faces)
    sx, sy, sz = size
    hx, hy = sx * 0.5, sy * 0.5
    ch = min(chamfer, hx * 0.25, hy * 0.25, sz * 0.45)

    z0 = 0.0
    z1 = sz - ch
    z2 = sz
    ring_defs = [
        (hx, hy, z0),
        (hx, hy, z1),
        (hx - ch, hy - ch, z2),
    ]
    rings: list[list[bmesh.types.BMVert]] = []
    for rx, ry, rz in ring_defs:
        rings.append([
            bm.verts.new((-rx, -ry, rz)),
            bm.verts.new((+rx, -ry, rz)),
            bm.verts.new((+rx, +ry, rz)),
            bm.verts.new((-rx, +ry, rz)),
        ])

    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for k in range(4):
            kn = (k + 1) % 4
            f = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
            f.smooth = False

    fb = bm.faces.new(list(reversed(rings[0])))
    fb.smooth = False
    ft = bm.faces.new(rings[-1])
    ft.smooth = False

    new_fs = [f for f in bm.faces if f not in prev and f.is_valid]
    verts = list({v for f in new_fs for v in f.verts})
    xform = Matrix.Translation(center_bottom) @ Euler((0.0, 0.0, rot_z), "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=verts)
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _bm_add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    origin: Vector,
    *,
    segments: int = 8,
    cap_bottom: bool = True,
    cap_top: bool = True,
    rot_z: float = 0.0,
    mat_idx: int = 0,
    smooth_sides: bool = True,
    vert_perturb: Any = None,
) -> list[bmesh.types.BMFace]:
    """Revolve a `(radius, z)` profile around local +Z, collapsing r<=1e-5 rings to a single apex."""
    prev = set(bm.faces)
    rings: list[list[bmesh.types.BMVert] | bmesh.types.BMVert] = []

    for ri, (rad, pz) in enumerate(profile_rz):
        if rad <= 1e-5:
            rings.append(bm.verts.new((0.0, 0.0, pz)))
        else:
            row: list[bmesh.types.BMVert] = []
            for si in range(segments):
                ang = (2.0 * math.pi * si) / segments
                r = rad
                z = pz
                if vert_perturb is not None:
                    r, z = vert_perturb(ri, si, ang, r, z)
                row.append(bm.verts.new((math.cos(ang) * r, math.sin(ang) * r, z)))
            rings.append(row)

    for ri in range(len(rings) - 1):
        a, b = rings[ri], rings[ri + 1]
        if isinstance(a, list) and isinstance(b, list):
            for si in range(segments):
                sj = (si + 1) % segments
                f = bm.faces.new((a[si], a[sj], b[sj], b[si]))
                f.smooth = smooth_sides
        elif isinstance(a, list) and not isinstance(b, list):
            for si in range(segments):
                sj = (si + 1) % segments
                f = bm.faces.new((a[si], a[sj], b))
                f.smooth = smooth_sides
        elif not isinstance(a, list) and isinstance(b, list):
            for si in range(segments):
                sj = (si + 1) % segments
                f = bm.faces.new((a, b[sj], b[si]))
                f.smooth = smooth_sides

    if cap_bottom and isinstance(rings[0], list):
        fb = bm.faces.new(list(reversed(rings[0])))
        fb.smooth = False
    if cap_top and isinstance(rings[-1], list):
        ft = bm.faces.new(rings[-1])
        ft.smooth = False

    new_fs = [f for f in bm.faces if f not in prev and f.is_valid]
    verts = list({v for f in new_fs for v in f.verts})
    xform = Matrix.Translation(origin) @ Euler((0.0, 0.0, rot_z), "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=verts)
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _bm_add_hollow_ring(
    bm: bmesh.types.BMesh,
    inner_r: float,
    outer_r: float,
    height: float,
    center: Vector,
    *,
    segments: int = 8,
    mat_idx: int = 0,
    smooth_sides: bool = True,
) -> list[bmesh.types.BMFace]:
    """Create a watertight rectangular-section hollow ring centered at `center`."""
    prev = set(bm.faces)
    hz = height * 0.5
    out_b: list[bmesh.types.BMVert] = []
    out_t: list[bmesh.types.BMVert] = []
    in_b: list[bmesh.types.BMVert] = []
    in_t: list[bmesh.types.BMVert] = []

    for si in range(segments):
        ang = (2.0 * math.pi * si) / segments
        ca, sa = math.cos(ang), math.sin(ang)
        out_b.append(bm.verts.new((center.x + ca * outer_r, center.y + sa * outer_r, center.z - hz)))
        out_t.append(bm.verts.new((center.x + ca * outer_r, center.y + sa * outer_r, center.z + hz)))
        in_b.append(bm.verts.new((center.x + ca * inner_r, center.y + sa * inner_r, center.z - hz)))
        in_t.append(bm.verts.new((center.x + ca * inner_r, center.y + sa * inner_r, center.z + hz)))

    for si in range(segments):
        sj = (si + 1) % segments
        f_out = bm.faces.new((out_b[si], out_b[sj], out_t[sj], out_t[si]))
        f_in = bm.faces.new((in_b[sj], in_b[si], in_t[si], in_t[sj]))
        f_top = bm.faces.new((out_t[si], out_t[sj], in_t[sj], in_t[si]))
        f_bot = bm.faces.new((in_b[si], in_b[sj], out_b[sj], out_b[si]))
        f_out.smooth = smooth_sides
        f_in.smooth = smooth_sides
        f_top.smooth = False
        f_bot.smooth = False

    new_fs = [f for f in bm.faces if f not in prev and f.is_valid]
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _bm_add_swept_strap(
    bm: bmesh.types.BMesh,
    points: Sequence[Vector],
    half_width: float,
    half_thick: float,
    *,
    cap_ends: bool = False,
    mat_idx: int = 0,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Sweep a crisp 4-sided rectangular metal/ceramic strap handle along a 3D curve."""
    pts = [Vector(p) for p in points]
    n_pts = len(pts)
    if n_pts < 2:
        return []

    prev = set(bm.faces)
    tangents: list[Vector] = []
    for i in range(n_pts):
        if i == 0:
            t = pts[1] - pts[0]
        elif i == n_pts - 1:
            t = pts[-1] - pts[-2]
        else:
            t = (pts[i + 1] - pts[i]).normalized() + (pts[i] - pts[i - 1]).normalized()
        tangents.append(t.normalized() if t.length > 1e-6 else Vector((0.0, 0.0, 1.0)))

    # Keep strap width horizontal/lateral by anchoring normal against radial XY direction
    ref_xy = Vector((pts[-1].x - pts[0].x, pts[-1].y - pts[0].y, 0.0))
    if ref_xy.length < 1e-5:
        ref_xy = Vector((1.0, 0.0, 0.0))
    # Lateral width axis perpendicular to curve plane
    side_axis = Vector((0.0, 0.0, 1.0)).cross(ref_xy)
    if side_axis.length < 1e-5:
        side_axis = Vector((0.0, 1.0, 0.0))
    side_axis.normalize()

    rings: list[list[bmesh.types.BMVert]] = []
    for i, p in enumerate(pts):
        t = tangents[i]
        # Orthogonalize lateral & thickness directions
        w_dir = (side_axis - t * side_axis.dot(t))
        if w_dir.length < 1e-5:
            w_dir = Vector((1.0, 0.0, 0.0))
        w_dir.normalize()
        n_dir = t.cross(w_dir).normalized()

        offsets = [
            -w_dir * half_width - n_dir * half_thick,
            +w_dir * half_width - n_dir * half_thick,
            +w_dir * half_width + n_dir * half_thick,
            -w_dir * half_width + n_dir * half_thick,
        ]
        rings.append([bm.verts.new(p + off) for off in offsets])

    for i in range(n_pts - 1):
        r0, r1 = rings[i], rings[i + 1]
        for k in range(4):
            kn = (k + 1) % 4
            f = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
            f.smooth = smooth

    if cap_ends:
        f0 = bm.faces.new(list(reversed(rings[0])))
        f1 = bm.faces.new(rings[-1])
        f0.smooth = False
        f1.smooth = False

    new_fs = [f for f in bm.faces if f not in prev and f.is_valid]
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _bm_add_croissant(
    bm: bmesh.types.BMesh,
    center_base: Vector,
    *,
    rot_z: float = 0.0,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Sculpt a 60-triangle flaky golden crescent croissant resting flush at z = center_base.z."""
    prev = set(bm.faces)
    arc_r = 0.040
    arc_half_deg = 78.0
    # 7 stations: curled pointed horn tips (r=0) -> laminated rolled ridges -> plump center belly
    stations = [
        (-1.00, 0.0000, 0.0038),
        (-0.68, 0.0095, 0.0076),
        (-0.34, 0.0155, 0.0124),
        (0.00, 0.0205, 0.0160),
        (+0.34, 0.0155, 0.0124),
        (+0.68, 0.0095, 0.0076),
        (+1.00, 0.0000, 0.0038),
    ]
    segs = 6
    z_squash = 0.82

    # Build spine points in local XY (curled crescent centered around origin)
    spine_pts: list[Vector] = []
    radial_dirs: list[Vector] = []
    for u, _, zc in stations:
        theta = math.radians(u * arc_half_deg)
        px = math.sin(theta) * arc_r
        py = (math.cos(theta) - 0.72) * arc_r
        spine_pts.append(Vector((px, py, zc)))
        radial_dirs.append(Vector((math.sin(theta), math.cos(theta), 0.0)).normalized())

    rings: list[list[bmesh.types.BMVert] | bmesh.types.BMVert] = []
    for idx, (_u, rad, _zc) in enumerate(stations):
        p = spine_pts[idx]
        if rad <= 1e-5:
            rings.append(bm.verts.new(p))
            continue
        r_dir = radial_dirs[idx]
        up_dir = Vector((0.0, 0.0, 1.0))
        # Subtle stepped laminated pastry folds along rolled segments
        pleat = 1.08 if idx == 3 else (0.94 if idx in (2, 4) else 1.04)
        row: list[bmesh.types.BMVert] = []
        for si in range(segs):
            phi = (2.0 * math.pi * si) / segs + math.pi / 6.0
            cr = math.cos(phi) * rad * pleat
            cz = math.sin(phi) * rad * z_squash * pleat
            pt = p + r_dir * cr + up_dir * cz
            # Seat bottommost vertices strictly flush on the walnut board (z = 0.000)
            if math.sin(phi) < -0.5 or pt.z < 0.0:
                pt.z = 0.0
            row.append(bm.verts.new(pt))
        rings.append(row)

    for i in range(len(rings) - 1):
        a, b = rings[i], rings[i + 1]
        if isinstance(a, list) and isinstance(b, list):
            for si in range(segs):
                sj = (si + 1) % segs
                f = bm.faces.new((a[si], a[sj], b[sj], b[si]))
                f.smooth = True
        elif not isinstance(a, list) and isinstance(b, list):
            for si in range(segs):
                sj = (si + 1) % segs
                f = bm.faces.new((a, b[sj], b[si]))
                f.smooth = True
        elif isinstance(a, list) and not isinstance(b, list):
            for si in range(segs):
                sj = (si + 1) % segs
                f = bm.faces.new((a[si], a[sj], b))
                f.smooth = True

    new_fs = [f for f in bm.faces if f not in prev and f.is_valid]
    verts = list({v for f in new_fs for v in f.verts})
    xform = Matrix.Translation(center_base) @ Euler((0.0, 0.0, rot_z), "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=verts)
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


# ---------------------------------------------------------------------------
# Public Builder Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    materials: dict[str, bpy.types.Material] | None = None,
) -> dict[str, Any]:
    """Build all five espresso barista ritual details on `Furn_Living_EspressoBar`."""
    counter_origin, _, _ = _resolve_espresso_counter_frame(layout)

    def _at(lx: float, ly: float, lz: float = 0.0) -> Vector:
        return counter_origin + Vector((lx, ly, lz))

    # Resolve reusable lightweight materials
    mat_walnut = _resolve_material("Mat_Int_Walnut_Oiled", materials)
    mat_chrome = _resolve_material("Mat_Int_Chrome_Steel", materials)
    mat_steel = _resolve_material("Mat_Int_Steel_Brushed", materials)
    mat_brass = _resolve_material("Mat_Int_Brass_Brushed", materials)
    mat_rubber = _resolve_material("Mat_Int_Rubber_Mat", materials)
    mat_ceramic = _resolve_material("Mat_Int_Ceramic_Matte_Stone", materials)
    mat_ochre = _resolve_material("Mat_Int_Book_Ochre", materials)
    mat_crema = _resolve_material("Mat_Int_Espresso_Crema", materials)
    mat_glass = _resolve_material("Mat_Int_Glass_Carafe", materials)

    opaque_mats = [
        mat_walnut,   # 0 - canister lid, V60 plinth, tamper handle, pastry board
        mat_chrome,   # 1 - calibrated tamper weighted piston base
        mat_steel,    # 2 - secondary latte-art milk frothing jug
        mat_brass,    # 3 - V60 dripper stand, canister knob, tamper collar
        mat_rubber,   # 4 - corner tamping mat, V60 base drip pad
        mat_ceramic,  # 5 - matte stoneware V60 pour-over cone
        mat_ochre,    # 6 - flaky golden-ochre crescent croissant
        mat_crema,    # 7 - dark-roast coffee bean mound inside glass canister
    ]

    bm = bmesh.new()
    bm_glass = bmesh.new()

    # -----------------------------------------------------------------------
    # 1. Airtight Glass Coffee Bean Canister (Back-West: lx=-0.286, ly=+0.168)
    #    Staggered cleanly clear of V60 stand, E61 machine (-0.205), and edges.
    # -----------------------------------------------------------------------
    jar_pos = _at(-0.286, +0.168, 0.0)

    # Translucent cylindrical glass jar body (separate object -> UV2 auto-excluded)
    _bm_add_lathe(
        bm_glass,
        [(0.0435, 0.000), (0.0435, 0.125)],
        jar_pos,
        segments=10,
        cap_bottom=True,
        cap_top=False,
        mat_idx=0,
        smooth_sides=True,
    )

    # Heaped dark-roast coffee bean mound inside glass (5.5mm radial wall clearance)
    def _bean_mound_perturb(ri: int, si: int, ang: float, r: float, z: float) -> tuple[float, float]:
        if ri == 1:
            z += 0.0045 * math.sin(ang * 3.0 + 0.6)
        return r, z

    _bm_add_lathe(
        bm,
        [(0.037, 0.004), (0.038, 0.078), (0.0, 0.097)],
        jar_pos,
        segments=8,
        cap_bottom=True,
        cap_top=False,
        mat_idx=7,
        smooth_sides=True,
        vert_perturb=_bean_mound_perturb,
    )

    # Turned oiled-walnut airtight lid + brushed-brass finial knob
    _bm_add_lathe(
        bm,
        [(0.0455, 0.123), (0.0440, 0.140)],
        jar_pos,
        segments=10,
        cap_bottom=True,
        cap_top=True,
        mat_idx=0,
        smooth_sides=True,
    )
    _bm_add_lathe(
        bm,
        [(0.0055, 0.140), (0.0090, 0.149)],
        jar_pos,
        segments=6,
        cap_bottom=True,
        cap_top=True,
        mat_idx=3,
        smooth_sides=True,
    )

    # -----------------------------------------------------------------------
    # 2. Corner Silicone Tamping Mat & Weighted Calibrated Tamper
    #    Front-West corner: lx=-0.295, ly=-0.192 (4mm inside front bevel edge).
    # -----------------------------------------------------------------------
    mat_cx, mat_cy = -0.295, -0.192
    mat_w, mat_d, mat_h = 0.132, 0.098, 0.006
    # Main flat silicone pad
    _bm_add_box(bm, (mat_w, mat_d, mat_h), _at(mat_cx, mat_cy, mat_h * 0.5), mat_idx=4)
    # Raised north retaining lip
    _bm_add_box(bm, (mat_w, 0.006, 0.004), _at(mat_cx, mat_cy + mat_d * 0.5 - 0.003, mat_h + 0.002), mat_idx=4)
    # Twin parallel portafilter fork cradle blocks on east half of mat
    for fy in (-0.017, +0.017):
        _bm_add_box(bm, (0.042, 0.011, 0.008), _at(mat_cx + 0.036, mat_cy - 0.004 + fy, mat_h + 0.004), mat_idx=4)

    # Weighted chrome/brass/walnut tamper seated on west half of tamping mat
    tamper_pos = _at(mat_cx - 0.031, mat_cy - 0.001, mat_h)
    _bm_add_lathe(
        bm,
        [(0.0260, 0.000), (0.0255, 0.013)],
        tamper_pos,
        segments=8,
        cap_bottom=True,
        cap_top=True,
        mat_idx=1,
        smooth_sides=True,
    )
    _bm_add_lathe(
        bm,
        [(0.0170, 0.013), (0.0120, 0.019)],
        tamper_pos,
        segments=6,
        cap_bottom=True,
        cap_top=True,
        mat_idx=3,
        smooth_sides=True,
    )
    _bm_add_lathe(
        bm,
        [(0.0105, 0.019), (0.0180, 0.060), (0.0105, 0.077)],
        tamper_pos,
        segments=8,
        cap_bottom=True,
        cap_top=True,
        mat_idx=0,
        smooth_sides=True,
    )

    # -----------------------------------------------------------------------
    # 3. Secondary Brushed-Steel Latte-Art Milk Frothing Jug
    #    Front-Left-Center: lx=-0.156, ly=-0.193, spout facing -15 deg (east)
    #    so both triangular spout & arched strap handle read in clean profile.
    # -----------------------------------------------------------------------
    jug_pos = _at(-0.156, -0.193, 0.0)
    jug_yaw = math.radians(-15.0)

    def _spout_perturb(ri: int, si: int, _ang: float, r: float, z: float) -> tuple[float, float]:
        if si == 0:
            if ri == 1:
                return r + 0.0085, z + 0.0035
            if ri == 2:
                return r + 0.0075, z + 0.0030
        return r, z

    _bm_add_lathe(
        bm,
        [(0.0345, 0.000), (0.0275, 0.094), (0.0245, 0.094), (0.0245, 0.068)],
        jug_pos,
        segments=8,
        cap_bottom=True,
        cap_top=True,
        rot_z=jug_yaw,
        mat_idx=2,
        smooth_sides=True,
        vert_perturb=_spout_perturb,
    )

    # Watertight flat-strap stainless steel handle on west side (angle jug_yaw + pi)
    h_dir = Vector((math.cos(jug_yaw + math.pi), math.sin(jug_yaw + math.pi), 0.0))
    jug_handle_pts = [
        jug_pos + h_dir * 0.025 + Vector((0.0, 0.0, 0.084)),
        jug_pos + h_dir * 0.049 + Vector((0.0, 0.0, 0.072)),
        jug_pos + h_dir * 0.046 + Vector((0.0, 0.0, 0.034)),
        jug_pos + h_dir * 0.030 + Vector((0.0, 0.0, 0.020)),
    ]
    _bm_add_swept_strap(
        bm,
        jug_handle_pts,
        half_width=0.0052,
        half_thick=0.0018,
        cap_ends=True,
        mat_idx=2,
        smooth=True,
    )

    # -----------------------------------------------------------------------
    # 4. Minimalist Brushed-Brass V60 Pour-Over Dripper Stand + Ceramic Cone
    #    Mid-West hero slot: lx=-0.310, ly=-0.022 (clear of machine, jar, mat).
    # -----------------------------------------------------------------------
    v60_x, v60_y = -0.310, -0.022
    v60_base_pos = _at(v60_x, v60_y, 0.0)
    plinth_h = 0.012
    ring_z = 0.146
    arm_h = 0.0055

    # Chamfered walnut plinth base + recessed black silicone drip pad
    _bm_add_chamfered_slab(bm, (0.112, 0.112, plinth_h), v60_base_pos, chamfer=0.003, mat_idx=0)
    _bm_add_box(bm, (0.064, 0.064, 0.0025), _at(v60_x, v60_y, plinth_h + 0.00125), mat_idx=4)

    # Architectural brushed-brass upright rod + flush cantilever arm + circular dripper ring
    post_rx, post_ry = -0.038, +0.036
    post_h = (ring_z + arm_h * 0.5) - plinth_h
    _bm_add_box(
        bm,
        (0.0075, 0.0075, post_h),
        _at(v60_x + post_rx, v60_y + post_ry, plinth_h + post_h * 0.5),
        mat_idx=3,
    )
    arm_vec = Vector((-post_rx, -post_ry, 0.0))
    arm_dist = arm_vec.length
    arm_dir = arm_vec.normalized()
    # Arm connects post center to outer edge of brass ring (r=0.033) with 2mm socket overlap
    arm_len = max(0.012, arm_dist - 0.031)
    arm_mid = Vector((post_rx, post_ry, 0.0)) + arm_dir * (arm_len * 0.5)
    arm_ang = math.atan2(arm_dir.y, arm_dir.x)
    _bm_add_box(
        bm,
        (arm_len, 0.0065, arm_h),
        _at(v60_x + arm_mid.x, v60_y + arm_mid.y, ring_z),
        rot=(0.0, 0.0, arm_ang),
        mat_idx=3,
    )
    _bm_add_hollow_ring(
        bm,
        inner_r=0.029,
        outer_r=0.035,
        height=0.006,
        center=_at(v60_x, v60_y, ring_z),
        segments=8,
        mat_idx=3,
        smooth_sides=True,
    )

    # Matte-stoneware V60 conical dripper seated in the brass ring + watertight ear handle
    _bm_add_lathe(
        bm,
        [(0.013, 0.128), (0.046, 0.200), (0.042, 0.200), (0.013, 0.138)],
        v60_base_pos,
        segments=8,
        cap_bottom=True,
        cap_top=True,
        mat_idx=5,
        smooth_sides=True,
    )
    v60_h_ang = math.radians(-155.0)
    v60_h_dir = Vector((math.cos(v60_h_ang), math.sin(v60_h_ang), 0.0))
    v60_handle_pts = [
        v60_base_pos + v60_h_dir * 0.041 + Vector((0.0, 0.0, 0.193)),
        v60_base_pos + v60_h_dir * 0.056 + Vector((0.0, 0.0, 0.174)),
        v60_base_pos + v60_h_dir * 0.028 + Vector((0.0, 0.0, 0.156)),
    ]
    _bm_add_swept_strap(
        bm,
        v60_handle_pts,
        half_width=0.0048,
        half_thick=0.0022,
        cap_ends=True,
        mat_idx=5,
        smooth=True,
    )

    # -----------------------------------------------------------------------
    # 5. Chamfered Walnut Paddle Pastry Board + Flaky Crescent Croissant
    #    Front-Center: lx=+0.020, ly=-0.196 (10.4cm vertical clearance below
    #    the airborne portafilter handle at lz=0.148..0.190!).
    # -----------------------------------------------------------------------
    board_x, board_y = +0.020, -0.196
    board_w, board_d, board_h = 0.142, 0.084, 0.011
    _bm_add_chamfered_slab(
        bm,
        (board_w, board_d, board_h),
        _at(board_x, board_y, 0.0),
        chamfer=0.0032,
        mat_idx=0,
    )
    # Tapered paddle grip extending cleanly west (-X) flush with slab
    paddle_len = 0.030
    _bm_add_box(
        bm,
        (paddle_len, 0.026, board_h - 0.002),
        _at(board_x - board_w * 0.5 - paddle_len * 0.5 + 0.002, board_y, (board_h - 0.002) * 0.5),
        mat_idx=0,
    )
    # Sculpted flaky golden-ochre crescent croissant resting strictly flush on board top
    _bm_add_croissant(
        bm,
        _at(board_x + 0.002, board_y - 0.002, board_h),
        rot_z=math.radians(168.0),
        mat_idx=6,
    )

    # -----------------------------------------------------------------------
    # Finalize Objects & Compute Telemetry
    # -----------------------------------------------------------------------
    static_parent = groups.get("Cabin_Static")
    glass_parent = groups.get("Window_Glass") or static_parent

    obj_opaque = _finalize_bmesh_object(bm, "CD_06_Espresso_Barista", opaque_mats, static_parent, uv_scale=1.0)
    obj_glass = _finalize_bmesh_object(bm_glass, "CD_06_BeanJar_Glass", [mat_glass], glass_parent, uv_scale=1.0)

    created_objs = [obj_opaque, obj_glass]
    total_tris = 0
    used_mat_names: list[str] = []
    seen_mats: set[str] = set()
    for obj in created_objs:
        obj.data.calc_loop_triangles()
        total_tris += len(obj.data.loop_triangles)
        for m in obj.data.materials:
            if m is not None and m.name not in seen_mats:
                seen_mats.add(m.name)
                used_mat_names.append(m.name)

    return {
        "module": MODULE_NAME,
        "objects": [o.name for o in created_objs],
        "triangles": total_tris,
        "materials": used_mat_names,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Test Harness
# ---------------------------------------------------------------------------


def _mesh_aabb_three(obj: bpy.types.Object) -> tuple[list[float], list[float]]:
    mw = obj.matrix_world
    mins = [1e9, 1e9, 1e9]
    maxs = [-1e9, -1e9, -1e9]
    for v in obj.data.vertices:
        tx, ty, tz = blender_to_three(mw @ v.co)
        mins[0] = min(mins[0], tx)
        mins[1] = min(mins[1], ty)
        mins[2] = min(mins[2], tz)
        maxs[0] = max(maxs[0], tx)
        maxs[1] = max(maxs[1], ty)
        maxs[2] = max(maxs[2], tz)
    return mins, maxs


def _aabb_overlap(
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


def _run_self_test() -> None:
    """Reset scene, run build_detail(), and assert all geometry/material/clearance contracts."""
    bpy.ops.wm.read_factory_settings(use_empty=True)

    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with open(layout_path, "r", encoding="utf-8") as fh:
        layout = json.load(fh)

    groups: dict[str, bpy.types.Object] = {}
    for gname in ("Cabin_Static", "Window_Glass"):
        emp = bpy.data.objects.new(gname, None)
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    result = build_detail(layout, groups, materials=None)
    bpy.context.view_layer.update()

    # 1. Contract & triangle budget assertions
    assert result["module"] == MODULE_NAME, f"Unexpected module: {result['module']}"
    total_tris = int(result["triangles"])
    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Triangle count {total_tris} outside [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}]"
    )

    objs = [bpy.data.objects[name] for name in result["objects"]]
    assert len(objs) == 2, f"Expected 2 objects, got {result['objects']}"
    assert all(o.name.startswith("CD_06_") for o in objs), f"Bad naming: {result['objects']}"
    assert bpy.data.objects["CD_06_Espresso_Barista"].parent == groups["Cabin_Static"]
    assert bpy.data.objects["CD_06_BeanJar_Glass"].parent == groups["Window_Glass"]

    # 2. UVMap, non-zero normals, and standalone Principled BSDF compliance
    gmin = [1e9, 1e9, 1e9]
    gmax = [-1e9, -1e9, -1e9]
    for obj in objs:
        mesh = obj.data
        assert "UVMap" in mesh.uv_layers, f"{obj.name} missing UVMap"
        assert len(mesh.polygons) > 0, f"{obj.name} has zero polygons"
        for poly in mesh.polygons:
            assert poly.normal.length > 0.99, f"{obj.name} has degenerate normal {poly.normal}"

        for mat in mesh.materials:
            assert mat is not None
            assert mat.node_tree is not None, f"{mat.name} missing node_tree"
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            assert bsdf is not None, f"{mat.name} missing Principled BSDF"
            assert abs(float(bsdf.inputs["Coat Weight"].default_value)) < 1e-6, f"{mat.name} Coat != 0"
            assert abs(float(bsdf.inputs["Sheen Weight"].default_value)) < 1e-6, f"{mat.name} Sheen != 0"
            assert abs(float(bsdf.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-6, (
                f"{mat.name} Specular IOR != 0.5"
            )

        amin, amax = _mesh_aabb_three(obj)
        for k in range(3):
            gmin[k] = min(gmin[k], amin[k])
            gmax[k] = max(gmax[k], amax[k])

    # 3. Strict countertop grounding & containment inside Furn_Living_EspressoBar flat top
    assert abs(gmin[1] - 1.060) < 1e-4, f"Floating or sinking: min Y = {gmin[1]:.5f} (expected 1.060)"
    assert gmin[0] >= -1.995 and gmax[0] <= -1.245, f"X out of countertop bounds: [{gmin[0]:.4f}, {gmax[0]:.4f}]"
    assert gmin[2] >= -2.935 and gmax[2] <= -2.445, f"Z out of countertop bounds: [{gmin[2]:.4f}, {gmax[2]:.4f}]"

    # 4. Per-vertex zero-clipping verification against ALL existing Prop_Espresso_Bar obstacles (Three.js space)
    existing_obstacles = {
        "E61_Machine_Body": ([-1.825, 1.086, -2.868], [-1.515, 1.545, -2.622]),
        "DripTray_Pitcher_Cup": ([-1.816, 1.060, -2.710], [-1.531, 1.185, -2.554]),
        "Portafilter_Handle": ([-1.706, 1.208, -2.602], [-1.628, 1.250, -2.474]),
        "PourOver_Carafe": ([-1.453, 1.060, -2.703], [-1.322, 1.280, -2.587]),
        "Gooseneck_Kettle": ([-1.446, 1.060, -2.881], [-1.278, 1.220, -2.687]),
        "Existing_KnockBox": ([-1.428, 1.060, -2.568], [-1.302, 1.135, -2.462]),
        "Existing_Tamper": ([-1.507, 1.060, -2.542], [-1.453, 1.148, -2.488]),
        "Espresso_Cup_Hero": ([-1.664, 1.088, -2.664], [-1.572, 1.152, -2.576]),
    }
    for obj in objs:
        mw = obj.matrix_world
        for poly in obj.data.polygons:
            pmin = [1e9, 1e9, 1e9]
            pmax = [-1e9, -1e9, -1e9]
            for vi in poly.vertices:
                tx, ty, tz = blender_to_three(mw @ obj.data.vertices[vi].co)
                pmin[0], pmin[1], pmin[2] = min(pmin[0], tx), min(pmin[1], ty), min(pmin[2], tz)
                pmax[0], pmax[1], pmax[2] = max(pmax[0], tx), max(pmax[1], ty), max(pmax[2], tz)
            for obs_name, (omin, omax) in existing_obstacles.items():
                assert not _aabb_overlap(pmin, pmax, omin, omax, eps=0.001), (
                    f"{obj.name} polygon clips existing {obs_name}: poly={pmin}..{pmax} vs obs={omin}..{omax}"
                )

    print(
        f"[PASS] {MODULE_NAME} | objects={result['objects']} | "
        f"triangles={total_tris} (budget {TRI_BUDGET_MIN}..{TRI_BUDGET_MAX}) | "
        f"materials={len(result['materials'])}"
    )
    print(
        f"[AABB Three.js Y-up] min={[round(v, 4) for v in gmin]} max={[round(v, 4) for v in gmax]}"
    )


if __name__ == "__main__":
    _run_self_test()
