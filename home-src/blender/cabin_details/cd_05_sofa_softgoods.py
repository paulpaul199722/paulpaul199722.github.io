"""Blender 5.3 Living Room L-Sectional Sofa Softgoods & Reading-Nook Side Table Builder.

Wave 1 ultra-micro detail module (`cd_05_sofa_softgoods`) for the Modern Nordic
Dark-Timber & Glass Split-Level Cabin Diorama.

Public contract:
    def build_detail(
        layout: dict,
        groups: dict,
        materials: dict | None = None,
    ) -> dict

Creates 2 cleanly merged static meshes parented under `groups["Cabin_Static"]`:
  1. `CD_05_Sofa_Softgoods`:
     - 8 delicately knotted wool knit fringe tassels hanging naturally from the bottom
       undulating hem of `Living_Sofa_Throw` (filling the open bays between the 7 existing
       hem stubs, strictly above `Living_Area_Rug` top Y = 0.295m).
     - Sculpted Nordic lumbar bolster pillow nestled cleanly on the center sofa seat crown
       (zero intersection with any of the 5 existing `Living_Sofa_Pillows`) finished with
       crisp contrasting oatmeal-linen piped welt trim rings and moss-olive end tuft buttons.
  2. `CD_05_Sofa_SideTable`:
     - Slim architectural C-shaped oiled-walnut & blackened-steel side table with brushed-brass
       stretcher bar positioned in the reading-nook pocket beside the West sofa armrest
       (flush on ground oak floor Y = 0.280m, strictly clear of sofa arm, rug, arc floor lamp,
       firewood cradle, hearth, and walk corridors).
     - Delicate folded brushed-brass reading glasses resting flush on tabletop Y = 0.650m.
     - Sculpted amber apothecary glass votive candle with beeswax pool & charred wick on a
       matte blackened-steel hexagonal coaster resting flush on tabletop Y = 0.650m.

Coordinate contract:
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


MODULE_NAME = "cd_05_sofa_softgoods"
TRIANGLE_BUDGET_MIN = 350
TRIANGLE_BUDGET_MAX = 650

# Material specifications: (canonical_name, palette_key_alias, hex_srgb, roughness, metallic)
_MATERIAL_SPECS: dict[str, tuple[str, str, str, float, float]] = {
    "throw_camel": ("Mat_Int_Throw_Camel", "throw_camel", "#7b5a3f", 0.86, 0.0),
    "linen_oatmeal": ("Mat_Int_Linen_Oatmeal", "linen_oatmeal", "#c2b9ac", 0.85, 0.0),
    "pillow_cognac": ("Mat_Int_Pillow_Cognac", "pillow_cognac", "#8a5230", 0.84, 0.0),
    "pillow_moss": ("Mat_Int_Pillow_Moss", "pillow_moss", "#2b3b30", 0.85, 0.0),
    "walnut": ("Mat_Int_Walnut_Oiled", "walnut", "#5c3b23", 0.42, 0.0),
    "brass": ("Mat_Int_Brass_Brushed", "brass", "#c99b56", 0.28, 0.92),
    "amber_vessel": ("Mat_Int_Amber_Vessel", "amber_vessel", "#7d3a12", 0.14, 0.0),
    "beeswax": ("Mat_Int_Beeswax_Candle", "beeswax", "#e0c896", 0.58, 0.0),
    "steel_black": ("Mat_Int_Steel_Blackened", "steel_black", "#1b1d22", 0.34, 0.86),
}


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Resolution Helpers
# ---------------------------------------------------------------------------


def three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def blender_to_three(vec: Vector) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(vec.x), float(vec.z), -float(vec.y))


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


def _make_standalone_material(
    name: str,
    hex_color: str,
    roughness: float,
    metallic: float,
) -> bpy.types.Material:
    """Create a lightweight Principled BSDF fallback material strictly obeying:
    Coat Weight = 0.0, Sheen Weight = 0.0, Specular IOR Level = 0.5.
    """
    mat = bpy.data.materials.new(name=name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    _set_bsdf_input(bsdf, "Base Color", _hex_to_linear_rgba(hex_color, 1.0))
    _set_bsdf_input(bsdf, "Metallic", float(metallic))
    _set_bsdf_input(bsdf, "Roughness", float(roughness))
    _set_bsdf_input(bsdf, "Coat Weight", 0.0)
    _set_bsdf_input(bsdf, "Sheen Weight", 0.0)
    _set_bsdf_input(bsdf, "Specular IOR Level", 0.5)
    return mat


def _resolve_materials(
    materials: dict[str, bpy.types.Material] | None,
) -> dict[str, bpy.types.Material]:
    """Reuse existing lightweight scene/palette materials first (+0 draw calls / shaders),
    falling back to compliant standalone Principled BSDF materials only when absent.
    """
    resolved: dict[str, bpy.types.Material] = {}
    for key, (mat_name, alias, hex_col, rough, metal) in _MATERIAL_SPECS.items():
        mat: bpy.types.Material | None = None
        if isinstance(materials, dict):
            mat = materials.get(mat_name) or materials.get(alias) or materials.get(key)
        if mat is None:
            mat = bpy.data.materials.get(mat_name)
        if mat is None:
            mat = _make_standalone_material(mat_name, hex_col, rough, metal)
        resolved[key] = mat
    return resolved


# ---------------------------------------------------------------------------
# Metric UV Projection & Watertight BMesh Primitives
# ---------------------------------------------------------------------------


def _apply_metric_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Assign deterministic 1:1 metric triplanar box-projected UVs into `"UVMap"`."""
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
    mats: list[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    uv_scale: float = 1.0,
) -> bpy.types.Object:
    """Recalculate outward face normals, assign metric UVMap, and link under parent."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in mats:
        mesh.materials.append(mat)
    _apply_metric_box_uv(mesh, scale=uv_scale)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector((0.0, 0.0, 0.0))
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


def _bm_add_box(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    center: tuple[float, float, float],
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    bevel: float = 0.0,
    segments: int = 1,
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    sx, sy, sz = size
    for v in ret["verts"]:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    new_faces = [f for f in bm.faces if f not in prev_faces]
    if bevel > 0.0:
        edges = list({e for f in new_faces for e in f.edges})
        bmesh.ops.bevel(
            bm,
            geom=edges,
            offset=bevel,
            segments=segments,
            affect="EDGES",
            clamp_overlap=True,
        )
    all_faces = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    all_verts = list({v for f in all_faces for v in f.verts})
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=all_verts)
    for f in all_faces:
        f.material_index = mat_idx
        f.smooth = smooth
    return all_faces


def _bm_add_prism(
    bm: bmesh.types.BMesh,
    radius1: float,
    radius2: float,
    depth: float,
    center: tuple[float, float, float],
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    segments: int = 8,
    mat_idx: int = 0,
    smooth_sides: bool = False,
) -> list[bmesh.types.BMFace]:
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
    new_faces = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    all_verts = list({v for f in new_faces for v in f.verts})
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=all_verts)
    for f in new_faces:
        f.material_index = mat_idx
        f.smooth = smooth_sides and len(f.verts) == 4
    return new_faces


def _bm_add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    center: tuple[float, float, float],
    *,
    segments: int = 8,
    cap_bottom: bool = True,
    cap_top: bool = True,
    mat_idx: int = 0,
    smooth_sides: bool = True,
    smooth_bands: Sequence[bool] | None = None,
) -> list[bmesh.types.BMFace]:
    """Revolve a `(radius, z_local)` profile around local +Z into a closed manifold."""
    prev_faces = set(bm.faces)
    rings: list[list[bmesh.types.BMVert]] = []
    for r, pz in profile_rz:
        row: list[bmesh.types.BMVert] = []
        for si in range(segments):
            ang = (2.0 * math.pi * si) / segments
            row.append(bm.verts.new((math.cos(ang) * r, math.sin(ang) * r, pz)))
        rings.append(row)

    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        band_smooth = smooth_bands[ri] if smooth_bands is not None else smooth_sides
        for si in range(segments):
            sj = (si + 1) % segments
            f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
            f.smooth = band_smooth

    if cap_bottom and profile_rz[0][0] > 1e-5:
        fb = bm.faces.new(list(reversed(rings[0])))
        fb.smooth = False
    if cap_top and profile_rz[-1][0] > 1e-5:
        ft = bm.faces.new(rings[-1])
        ft.smooth = False

    new_faces = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    all_verts = list({v for f in new_faces for v in f.verts})
    bmesh.ops.transform(bm, matrix=Matrix.Translation(Vector(center)), verts=all_verts)
    for f in new_faces:
        f.material_index = mat_idx
    return new_faces


def _bm_add_swept_wire(
    bm: bmesh.types.BMesh,
    points: Sequence[Vector],
    radii: Sequence[float],
    *,
    segments: int = 3,
    band_mats: Sequence[int] | None = None,
    mat_idx: int = 0,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Sweep a watertight variable-radius wire along a 3D polyline with parallel-transport frames."""
    pts = [Vector(p) for p in points]
    n_pts = len(pts)
    if n_pts < 2:
        return []
    prev_faces = set(bm.faces)

    tangents: list[Vector] = []
    for i in range(n_pts):
        if i == 0:
            t = pts[1] - pts[0]
        elif i == n_pts - 1:
            t = pts[-1] - pts[-2]
        else:
            t = (pts[i + 1] - pts[i]).normalized() + (pts[i] - pts[i - 1]).normalized()
        if t.length < 1e-6:
            t = Vector((1.0, 0.0, 0.0))
        tangents.append(t.normalized())

    t0 = tangents[0]
    ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.92 else Vector((1.0, 0.0, 0.0))
    n_vec = (ref - t0 * ref.dot(t0)).normalized()
    b_vec = t0.cross(n_vec).normalized()

    rings: list[list[bmesh.types.BMVert]] = []
    for i in range(n_pts):
        if i > 0:
            q = tangents[i - 1].rotation_difference(tangents[i])
            n_vec = q @ n_vec
            n_vec = (n_vec - tangents[i] * n_vec.dot(tangents[i])).normalized()
            b_vec = tangents[i].cross(n_vec).normalized()
        row: list[bmesh.types.BMVert] = []
        rad = float(radii[i])
        for si in range(segments):
            ang = (2.0 * math.pi * si) / segments
            offset = (n_vec * math.cos(ang) + b_vec * math.sin(ang)) * rad
            row.append(bm.verts.new(pts[i] + offset))
        rings.append(row)

    for i in range(n_pts - 1):
        mi = band_mats[i] if band_mats is not None else mat_idx
        r0, r1 = rings[i], rings[i + 1]
        for si in range(segments):
            sj = (si + 1) % segments
            f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
            f.material_index = mi
            f.smooth = smooth

    f0 = bm.faces.new(list(reversed(rings[0])))
    f0.material_index = band_mats[0] if band_mats is not None else mat_idx
    f0.smooth = False
    f1 = bm.faces.new(rings[-1])
    f1.material_index = band_mats[-1] if band_mats is not None else mat_idx
    f1.smooth = False

    return [f for f in bm.faces if f not in prev_faces and f.is_valid]


# ---------------------------------------------------------------------------
# Mesh 1: CD_05_Sofa_Softgoods (Throw Fringe Tassels + Piped Lumbar Bolster)
# ---------------------------------------------------------------------------


def _throw_hem_point(u: float) -> tuple[float, float, float]:
    """Exact Three.js (x, y, z) centerline point along the hanging bottom edge of
    `Living_Sofa_Throw` (matching `sculpt_living._build_living_sofa_throw` verbatim).
    """
    pz_prev, py_prev = 0.029, 0.396
    pz, py = 0.033, 0.348
    dz, dy = pz - pz_prev, py - py_prev
    tlen = math.hypot(dz, dy)
    nz, ny = -dy / tlen, dz / tlen

    x_center = -1.49
    half_w = 0.265
    yaw = math.radians(4.0)
    cy, sy = math.cos(yaw), math.sin(yaw)

    edge_soft = 1.0 - 0.28 * (u ** 4)
    pleat = 0.012 * math.sin(u * 4.6 + 2.0) * edge_soft
    width_flare = 1.045
    lx = u * half_w * width_flare
    rz_off = pz - (-0.28)
    wx = x_center + lx * cy - rz_off * sy
    wz = -0.28 + lx * sy + rz_off * cy

    lt = 0.013 * 0.55
    off_bot = 0.002 + max(0.0, pleat)
    off_mid = off_bot + lt * 0.5
    return (wx, py + ny * off_mid, wz + nz * off_mid)


def _add_knotted_tassel(
    bm: bmesh.types.BMesh,
    hem_three: tuple[float, float, float],
    *,
    length: float,
    sway_x: float,
    sway_z: float,
    phase_rad: float,
    mat_idx: int,
) -> None:
    """Build a watertight 3-sided smooth-shaded knotted knit fringe tassel (10 tris)
    anchored +2mm inside the throw hem with a plump top knot and clean trimmed bottom.
    """
    hx, hy, hz = hem_three
    # Top anchor apex tucked 2mm into bottom hem so zero floating seam occurs
    v_top = bm.verts.new(three_to_blender((hx, hy + 0.002, hz)))

    r_knot = 0.0044
    r_skirt = 0.0035
    y_knot = hy - 0.0065
    y_end = hy - length
    knot_c = three_to_blender((hx + sway_x * 0.18, y_knot, hz + sway_z * 0.18))
    end_c = three_to_blender((hx + sway_x, y_end, hz + sway_z))

    ring_k: list[bmesh.types.BMVert] = []
    ring_e: list[bmesh.types.BMVert] = []
    for si in range(3):
        ang = phase_rad + (2.0 * math.pi * si) / 3.0
        ca, sa = math.cos(ang), math.sin(ang)
        ring_k.append(bm.verts.new(knot_c + Vector((ca * r_knot, sa * r_knot, 0.0))))
        ring_e.append(bm.verts.new(end_c + Vector((ca * r_skirt, sa * r_skirt, 0.0))))

    for si in range(3):
        sj = (si + 1) % 3
        ft = bm.faces.new((v_top, ring_k[sj], ring_k[si]))
        ft.material_index = mat_idx
        ft.smooth = True
        fb = bm.faces.new((ring_k[si], ring_k[sj], ring_e[sj], ring_e[si]))
        fb.material_index = mat_idx
        fb.smooth = True

    f_cap = bm.faces.new((ring_e[0], ring_e[1], ring_e[2]))
    f_cap.material_index = mat_idx
    f_cap.smooth = False


def _add_piped_lumbar_bolster(
    bm: bmesh.types.BMesh,
    center_three: tuple[float, float, float],
    *,
    length: float,
    rad_z: float,
    rad_y: float,
    yaw_deg: float,
    body_mat: int,
    piping_mat: int,
    button_mat: int,
) -> None:
    """Sculpt a tailored Nordic lumbar bolster pillow nestled cleanly on the center sofa
    cushion, complete with gravity-settled underside, gathered end dimples, contrast
    tuft buttons, and crisp raised dual end-seam piped welt trim rings (172 tris).
    """
    n_rad = 8
    half_len = length * 0.5
    # Axial profile: (u in [-1..1], radial_scale)
    stations = [(-1.0, 0.86), (-0.52, 1.02), (0.52, 1.02), (1.0, 0.86)]
    rot_m = Euler((0.0, 0.0, math.radians(yaw_deg)), "XYZ").to_matrix()
    c_bl = three_to_blender(center_three)

    def _to_world(lx: float, ly_bl: float, lz_bl: float) -> Vector:
        # Gentle 2.4mm arch along X matching curved center seat cushion crown
        u_norm = max(-1.0, min(1.0, lx / half_len))
        lz_arch = lz_bl - 0.0024 * (u_norm ** 2)
        return c_bl + (rot_m @ Vector((lx, ly_bl, lz_arch)))

    def _cross_yz(theta: float, scale: float) -> tuple[float, float]:
        # Local Blender Y = depth (-Z_three), Z = height (+Y_three)
        cy = math.cos(theta) * rad_z * scale
        sz_raw = math.sin(theta)
        # Subtle bottom flatten for realistic upholstery settle on sofa seat
        flat = 0.92 if sz_raw < 0.0 else 1.02
        cz = sz_raw * rad_y * scale * flat
        return cy, cz

    rings: list[list[bmesh.types.BMVert]] = []
    for u, r_sc in stations:
        lx = u * half_len
        row: list[bmesh.types.BMVert] = []
        for si in range(n_rad):
            theta = (2.0 * math.pi * si) / n_rad
            ly, lz = _cross_yz(theta, r_sc)
            row.append(bm.verts.new(_to_world(lx, ly, lz)))
        rings.append(row)

    # Bolster cylindrical body (3 bands x 8 quads = 48 tris)
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for si in range(n_rad):
            sj = (si + 1) % n_rad
            f = bm.faces.new((r0[si], r1[si], r1[sj], r0[sj]))
            f.material_index = body_mat
            f.smooth = True

    # Gathered recessed end-cap fans (2 x 8 = 16 tris) + contrast end tuft buttons (2 x 6 = 12 tris)
    for side_idx, (sign_x, end_ring) in enumerate(((-1.0, rings[0]), (1.0, rings[-1]))):
        dimple_x = sign_x * (half_len - 0.006)
        v_dimple = bm.verts.new(_to_world(dimple_x, 0.0, 0.0))
        for si in range(n_rad):
            sj = (si + 1) % n_rad
            verts = (end_ring[si], end_ring[sj], v_dimple) if sign_x < 0 else (end_ring[sj], end_ring[si], v_dimple)
            fe = bm.faces.new(verts)
            fe.material_index = body_mat
            fe.smooth = True

        # Watertight 4-sided raised fabric tuft button centered in gathered dimple (6 tris each)
        btn_r = 0.011
        btn_base_x = dimple_x + sign_x * 0.001
        btn_tip_x = dimple_x + sign_x * 0.0075
        btn_ring = [
            bm.verts.new(_to_world(btn_base_x, math.cos(k * math.pi * 0.5) * btn_r, math.sin(k * math.pi * 0.5) * btn_r))
            for k in range(4)
        ]
        v_btip = bm.verts.new(_to_world(btn_tip_x, 0.0, 0.0))
        for k in range(4):
            kn = (k + 1) % 4
            bverts = (btn_ring[kn], btn_ring[k], v_btip) if sign_x < 0 else (btn_ring[k], btn_ring[kn], v_btip)
            fb = bm.faces.new(bverts)
            fb.material_index = button_mat
            fb.smooth = True
        bcap = list(reversed(btn_ring)) if sign_x > 0 else list(btn_ring)
        fc = bm.faces.new(bcap)
        fc.material_index = button_mat
        fc.smooth = False

    # Crisp contrasting piped welt trim rings tucked cleanly into BOTH bolster end seams (96 tris)
    welt_minor_r = 0.0038
    n_minor = 3
    for sign_x in (-1.0, 1.0):
        welt_x = sign_x * (half_len - 0.0008)
        welt_rings: list[list[bmesh.types.BMVert]] = []
        for si in range(n_rad):
            theta = (2.0 * math.pi * si) / n_rad
            cy, cz = _cross_yz(theta, 0.865)
            rad_dir = Vector((0.0, cy, cz))
            if rad_dir.length > 1e-5:
                rad_dir.normalize()
            else:
                rad_dir = Vector((0.0, 1.0, 0.0))
            axial_dir = Vector((sign_x, 0.0, 0.0))
            center_pt = Vector((welt_x, cy, cz)) + rad_dir * 0.0012

            w_row: list[bmesh.types.BMVert] = []
            for mi in range(n_minor):
                phi = (2.0 * math.pi * mi) / n_minor + (0.25 if sign_x > 0 else -0.25)
                off = (rad_dir * math.cos(phi) + axial_dir * math.sin(phi)) * welt_minor_r
                p_loc = center_pt + off
                w_row.append(bm.verts.new(_to_world(p_loc.x, p_loc.y, p_loc.z)))
            welt_rings.append(w_row)

        for si in range(n_rad):
            sj = (si + 1) % n_rad
            r0, r1 = welt_rings[si], welt_rings[sj]
            for mi in range(n_minor):
                mj = (mi + 1) % n_minor
                fw = bm.faces.new((r0[mi], r1[mi], r1[mj], r0[mj]))
                fw.material_index = piping_mat
                fw.smooth = True


def _build_sofa_softgoods(
    rug_top_y: float,
    static_grp: bpy.types.Object,
    mats_map: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build `CD_05_Sofa_Softgoods`: 8 knotted knit throw fringe tassels + piped lumbar bolster."""
    bm = bmesh.new()
    mat_list = [
        mats_map["throw_camel"],    # 0 - camel wool fringe yarn
        mats_map["linen_oatmeal"],  # 1 - oatmeal wool fringe yarn & bolster piped welt trim
        mats_map["pillow_cognac"],  # 2 - warm cognac bouclé lumbar bolster body
        mats_map["pillow_moss"],    # 3 - moss-olive end tuft buttons
    ]

    # 1. 8 symmetric knotted knit fringe tassels filling all 6 gaps between existing throw stubs
    # Existing stubs in Living_Sofa_Throw occupy xi = 0, 2, 4, 6, 8, 10, 12 (nx = 12).
    tassel_xi_list = (1.0, 3.0, 4.68, 5.32, 6.68, 7.32, 9.0, 11.0)
    for idx, xi in enumerate(tassel_xi_list):
        u = -1.0 + 2.0 * (xi / 12.0)
        hx, hy, hz = _throw_hem_point(u)
        # Keep every tassel strictly >= 12mm clear above Living_Area_Rug top Y (0.295m)
        raw_len = 0.036 + 0.003 * math.sin(idx * 2.1 + 0.4)
        max_len = max(0.020, (hy - rug_top_y) - 0.012)
        t_len = min(raw_len, max_len)
        sway_x = 0.0028 * math.sin(idx * 1.7 + 0.6)
        sway_z = 0.0026 + 0.0014 * math.cos(idx * 2.3)
        _add_knotted_tassel(
            bm,
            (hx, hy, hz),
            length=t_len,
            sway_x=sway_x,
            sway_z=sway_z,
            phase_rad=idx * 0.72,
            mat_idx=0 if idx % 2 == 0 else 1,
        )

    # 2. Extra sculpted lumbar bolster pillow nestled cleanly on center sofa seat crown
    # Center seat cushion raycast surface is Y = 0.642..0.649 at X[-2.30..-1.94], Z[-0.88..-0.76];
    # nearest existing pillow (#3 moss lumbar) stops at Z = -0.9012 (>2.5cm clear!).
    _add_piped_lumbar_bolster(
        bm,
        center_three=(-2.125, 0.692, -0.822),
        length=0.340,
        rad_z=0.056,
        rad_y=0.050,
        yaw_deg=3.0,
        body_mat=2,
        piping_mat=1,
        button_mat=3,
    )

    return _finalize_bmesh(bm, "CD_05_Sofa_Softgoods", mat_list, static_grp, uv_scale=1.2)


# ---------------------------------------------------------------------------
# Mesh 2: CD_05_Sofa_SideTable (Slim C-Table + Folded Brass Glasses + Candle)
# ---------------------------------------------------------------------------


def _add_continuous_c_rail(
    bm: bmesh.types.BMesh,
    *,
    x_outer: float,
    x_tip: float,
    y_floor: float,
    y_under_top: float,
    z_three: float,
    tube_w: float,
    mat_idx: int,
) -> None:
    """Build one continuous watertight mitered square-tube C-rail (28 tris, zero internal
    caps or coplanar overlap) resting strictly on `y_floor` and supporting `y_under_top`.
    """
    half_z = tube_w * 0.5
    # 4 corner loop profiles in Three.js (x, y): bottom tip -> bottom knee -> top knee -> top tip
    # Each loop has 4 verts in Blender space: (x, y_bl_south, z_bl), ...
    # Outer C-corner sits at x_outer, inner C-corner sits at x_outer + tube_w
    x_in = x_outer + tube_w
    y_bot_in = y_floor + tube_w
    y_top_in = y_under_top - tube_w

    # 4 cross-sectional 4-vert rings (bottom-tip, bottom-miter, top-miter, top-tip)
    # Ordered consistently around tube perimeter: (inner_north, outer_north, outer_south, inner_south)
    z_n = z_three - half_z
    z_s = z_three + half_z
    loop_specs = [
        # 0: Bottom cantilever tip (+X open end)
        [(x_tip, y_bot_in, z_n), (x_tip, y_floor, z_n), (x_tip, y_floor, z_s), (x_tip, y_bot_in, z_s)],
        # 1: Bottom-west 45-deg miter knee
        [(x_in, y_bot_in, z_n), (x_outer, y_floor, z_n), (x_outer, y_floor, z_s), (x_in, y_bot_in, z_s)],
        # 2: Top-west 45-deg miter knee
        [(x_in, y_top_in, z_n), (x_outer, y_under_top, z_n), (x_outer, y_under_top, z_s), (x_in, y_top_in, z_s)],
        # 3: Top cantilever tip under walnut slab
        [(x_tip, y_top_in, z_n), (x_tip, y_under_top, z_n), (x_tip, y_under_top, z_s), (x_tip, y_top_in, z_s)],
    ]
    rings = [[bm.verts.new(three_to_blender(p)) for p in lp] for lp in loop_specs]

    for ri in range(3):
        r0, r1 = rings[ri], rings[ri + 1]
        for k in range(4):
            kn = (k + 1) % 4
            f = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
            f.material_index = mat_idx
            f.smooth = False

    f_start = bm.faces.new(list(reversed(rings[0])))
    f_start.material_index = mat_idx
    f_start.smooth = False
    f_end = bm.faces.new(rings[-1])
    f_end.material_index = mat_idx
    f_end.smooth = False


def _add_brass_eye_rim(
    bm: bmesh.types.BMesh,
    center_bl: Vector,
    rot_m: Matrix,
    local_xy: tuple[float, float],
    *,
    r_out: float,
    r_in: float,
    height: float,
    segments: int,
    mat_idx: int,
) -> None:
    """Build a watertight 3-face triangular-wire brass lens rim sitting dead-flat on Z=0
    of the tabletop (48 tris for an 8-sided crisp round panto frame).
    """
    ox, oy = local_xy
    r_mid = 0.5 * (r_out + r_in)
    profile = [(r_out, 0.0), (r_mid, height), (r_in, 0.0)]

    rings: list[list[bmesh.types.BMVert]] = []
    for si in range(segments):
        ang = (2.0 * math.pi * si) / segments
        ca, sa = math.cos(ang), math.sin(ang)
        row: list[bmesh.types.BMVert] = []
        for rad, pz in profile:
            p_loc = Vector((ox + ca * rad, oy + sa * rad, pz))
            row.append(bm.verts.new(center_bl + (rot_m @ p_loc)))
        rings.append(row)

    for si in range(segments):
        sj = (si + 1) % segments
        r0, r1 = rings[si], rings[sj]
        for k in range(3):
            kn = (k + 1) % 3
            f = bm.faces.new((r0[k], r1[k], r1[kn], r0[kn]))
            f.material_index = mat_idx
            f.smooth = True


def _add_folded_reading_glasses(
    bm: bmesh.types.BMesh,
    center_three: tuple[float, float, float],
    *,
    yaw_deg: float,
    brass_mat: int,
    tip_mat: int,
) -> None:
    """Delicate folded brushed-brass reading glasses resting flush on tabletop Y = center_three[1]
    (twin 8-sided round panto brass rims + nose bridge + 2 folded two-tone temple arms = 136 tris).
    """
    c_bl = three_to_blender(center_three)
    rot_m = Euler((0.0, 0.0, math.radians(yaw_deg)), "XYZ").to_matrix()

    # 1. Twin 8-sided delicate brushed-brass round panto eye rims (2 x 48 = 96 tris)
    for sx in (-0.0255, 0.0255):
        _add_brass_eye_rim(
            bm,
            c_bl,
            rot_m,
            (sx, 0.0),
            r_out=0.0205,
            r_in=0.0176,
            height=0.0036,
            segments=8,
            mat_idx=brass_mat,
        )

    # 2. Delicate brass nose bridge connecting inner rim upper shoulders (12 tris)
    bridge_c = c_bl + (rot_m @ Vector((0.0, 0.0065, 0.0024)))
    _bm_add_box(
        bm,
        (0.0165, 0.0026, 0.0024),
        center=tuple(bridge_c),
        rot=(0.0, 0.0, math.radians(yaw_deg)),
        mat_idx=brass_mat,
        smooth=False,
    )

    # 3. Two folded temple arms (brass shafts + blackened-steel curved ear tips = 2 x 14 = 28 tris)
    # Left temple rests slightly below right temple so both fold cleanly without z-fighting!
    left_pts_loc = [
        Vector((-0.0455, 0.0055, 0.0036)),
        Vector((0.0270, -0.0055, 0.0048)),
        Vector((0.0440, -0.0145, 0.0024)),
    ]
    right_pts_loc = [
        Vector((0.0455, 0.0055, 0.0064)),
        Vector((-0.0270, -0.0035, 0.0074)),
        Vector((-0.0440, -0.0125, 0.0048)),
    ]
    for pts_loc in (left_pts_loc, right_pts_loc):
        pts_w = [c_bl + (rot_m @ p) for p in pts_loc]
        _bm_add_swept_wire(
            bm,
            pts_w,
            radii=(0.0014, 0.0013, 0.0018),
            segments=3,
            band_mats=(brass_mat, tip_mat),
            smooth=True,
        )


def _add_apothecary_candle_vignette(
    bm: bmesh.types.BMesh,
    center_three: tuple[float, float, float],
    *,
    coaster_mat: int,
    amber_mat: int,
    wax_mat: int,
    wick_mat: int,
) -> None:
    """Amber apothecary glass votive candle with beeswax fill & wick seated flush on a
    minimalist hexagonal blackened-steel coaster (108 tris total, all watertight).
    """
    cx, table_y, cz = center_three
    coaster_h = 0.0045
    coaster_top_y = table_y + coaster_h

    # 1. Minimalist matte blackened-steel hexagonal coaster (flush on table_y, 20 tris)
    _bm_add_prism(
        bm,
        radius1=0.044,
        radius2=0.043,
        depth=coaster_h,
        center=tuple(three_to_blender((cx, table_y + coaster_h * 0.5, cz))),
        rot=(0.0, 0.0, math.radians(15.0)),
        segments=6,
        mat_idx=coaster_mat,
        smooth_sides=False,
    )

    # 2. Sculpted amber apothecary glass votive jar seated strictly on coaster_top_y (60 tris)
    jar_profile = [
        (0.0275, 0.000),  # flush apothecary base
        (0.0315, 0.056),  # gently flared cylindrical glass wall
        (0.0275, 0.062),  # rolled apothecary lip
        (0.0252, 0.050),  # recessed inner wax shelf (closed watertight top cap)
    ]
    _bm_add_lathe(
        bm,
        jar_profile,
        center=tuple(three_to_blender((cx, coaster_top_y, cz))),
        segments=8,
        cap_bottom=True,
        cap_top=True,
        mat_idx=amber_mat,
        smooth_sides=True,
        smooth_bands=(True, False, False),
    )

    # 3. Warm beeswax candle fill disc nestled cleanly inside jar rim (20 tris)
    wax_h = 0.0040
    wax_y0 = coaster_top_y + 0.0500
    _bm_add_prism(
        bm,
        radius1=0.0250,
        radius2=0.0250,
        depth=wax_h,
        center=tuple(three_to_blender((cx, wax_y0 + wax_h * 0.5, cz))),
        segments=6,
        mat_idx=wax_mat,
        smooth_sides=True,
    )

    # 4. Charred cotton candle wick rising cleanly from beeswax center (8 tris)
    wick_h = 0.0080
    _bm_add_prism(
        bm,
        radius1=0.0014,
        radius2=0.0010,
        depth=wick_h,
        center=tuple(three_to_blender((cx, wax_y0 + wax_h + wick_h * 0.5 - 0.0005, cz))),
        segments=3,
        mat_idx=wick_mat,
        smooth_sides=False,
    )


def _build_sofa_side_table(
    ground_y: float,
    static_grp: bpy.types.Object,
    mats_map: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build `CD_05_Sofa_SideTable`: slim C-shaped oiled-walnut side table beside West
    sofa arm + folded brass reading glasses + amber apothecary votive candle on coaster.
    """
    bm = bmesh.new()
    mat_list = [
        mats_map["walnut"],        # 0 - oiled walnut chamfered tabletop
        mats_map["steel_black"],   # 1 - blackened-steel C-frame, coaster, glasses tips & wick
        mats_map["brass"],         # 2 - brushed-brass stretcher rod & reading glasses frame
        mats_map["amber_vessel"],  # 3 - amber apothecary glass votive jar
        mats_map["beeswax"],       # 4 - beeswax candle fill
    ]

    # Exact reading-nook pocket beside West sofa arm (X_min = -3.327), clear of:
    # - Living_Area_Rug (X_min = -3.298) -> rests 100% flush on oak floor Y = ground_y (0.280)
    # - Living_Floor_Lamp base (Z_max = -1.104) & shade (Z_max = -0.976)
    # - Hearth_Firewood_Cradle & Prop_Fireplace (Z_min = -0.420)
    # - Wall_West_Exterior (X = -4.16)
    cx, cz = -3.500, -0.750
    top_w, top_d, top_t = 0.300, 0.330, 0.022
    table_top_y = ground_y + 0.370  # 0.650m (ergonomic reach beside 0.648m seat & 0.74m arm)
    under_top_y = table_top_y - top_t  # 0.628m
    tube_w = 0.014

    # 1. Chamfered oiled-walnut tabletop slab (44 tris)
    _bm_add_box(
        bm,
        (top_w, top_d, top_t),
        center=tuple(three_to_blender((cx, table_top_y - top_t * 0.5, cz))),
        bevel=0.004,
        segments=1,
        mat_idx=0,
        smooth=False,
    )

    # 2. Twin continuous blackened-steel C-frame side rails (open mouth facing +X sofa arm, 56 tris)
    rail_z_north = cz - 0.132  # -0.882
    rail_z_south = cz + 0.132  # -0.618
    x_outer = cx - 0.128       # -3.628
    x_tip = cx + 0.132         # -3.368
    for rz in (rail_z_north, rail_z_south):
        _add_continuous_c_rail(
            bm,
            x_outer=x_outer,
            x_tip=x_tip,
            y_floor=ground_y,
            y_under_top=under_top_y,
            z_three=rz,
            tube_w=tube_w,
            mat_idx=1,
        )

    # 3. Rear blackened-steel floor cross-bar butt-joined between C-rails (12 tris)
    inner_span_z = (rail_z_south - rail_z_north) - tube_w
    _bm_add_box(
        bm,
        (tube_w, inner_span_z, tube_w),
        center=tuple(three_to_blender((x_outer + tube_w * 0.5, ground_y + tube_w * 0.5, cz))),
        mat_idx=1,
        smooth=False,
    )

    # 4. Brushed-brass mid-height horizontal stretcher accent uniting the uprights (12 tris)
    brass_bar_w = 0.008
    _bm_add_box(
        bm,
        (brass_bar_w, inner_span_z, brass_bar_w),
        center=tuple(three_to_blender((x_outer + tube_w * 0.5, ground_y + 0.175, cz))),
        mat_idx=2,
        smooth=False,
    )

    # 5. Folded brushed-brass reading glasses flush on front-east quadrant of tabletop (136 tris)
    _add_folded_reading_glasses(
        bm,
        center_three=(-3.442, table_top_y, -0.675),
        yaw_deg=28.0,
        brass_mat=2,
        tip_mat=1,
    )

    # 6. Amber apothecary votive candle on hexagonal coaster flush on rear-west quadrant (108 tris)
    _add_apothecary_candle_vignette(
        bm,
        center_three=(-3.550, table_top_y, -0.818),
        coaster_mat=1,
        amber_mat=3,
        wax_mat=4,
        wick_mat=1,
    )

    return _finalize_bmesh(bm, "CD_05_Sofa_SideTable", mat_list, static_grp, uv_scale=1.2)


# ---------------------------------------------------------------------------
# Public Module Contract Entrypoint
# ---------------------------------------------------------------------------


def _count_tris(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    materials: dict[str, bpy.types.Material] | None = None,
) -> dict[str, Any]:
    """Build Living Room sofa softgoods & reading-nook C-table micro-details."""
    static_grp = groups.get("Cabin_Static")
    if static_grp is None:
        raise KeyError("groups['Cabin_Static'] is required for cd_05_sofa_softgoods")

    arch = layout.get("architecture", {}) if isinstance(layout, dict) else {}
    ground_y = float(arch.get("groundFloorY", 0.28))

    rug_top_y = ground_y + 0.015
    for fp in arch.get("furnitureFootprints", []):
        if isinstance(fp, dict) and fp.get("id") == "Furn_Living_Rug":
            mx = fp.get("max")
            if isinstance(mx, (list, tuple)) and len(mx) >= 2:
                rug_top_y = float(mx[1])
            break

    mats_map = _resolve_materials(materials)

    softgoods_obj = _build_sofa_softgoods(rug_top_y, static_grp, mats_map)
    sidetable_obj = _build_sofa_side_table(ground_y, static_grp, mats_map)
    created = [softgoods_obj, sidetable_obj]

    total_tris = sum(_count_tris(o) for o in created)
    used_mat_names = sorted({m.name for o in created for m in o.data.materials if m is not None})

    return {
        "module": MODULE_NAME,
        "objects": [o.name for o in created],
        "triangles": total_tris,
        "materials": used_mat_names,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Verification Harness
# ---------------------------------------------------------------------------


def _world_aabb_three(obj: bpy.types.Object) -> tuple[list[float], list[float]]:
    mw = obj.matrix_world
    pts = [blender_to_three(mw @ Vector(c)) for c in obj.bound_box]
    mins = [min(p[i] for p in pts) for i in range(3)]
    maxs = [max(p[i] for p in pts) for i in range(3)]
    return mins, maxs


def _run_self_test() -> None:
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with open(layout_path, "r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    for gname in layout.get("structuralGroups", {"Cabin_Static": {}}).keys():
        emp = bpy.data.objects.new(gname, None)
        emp.location = Vector((0.0, 0.0, 0.0))
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    result = build_detail(layout, groups, materials=None)
    bpy.context.view_layer.update()

    assert result["module"] == MODULE_NAME, f"Unexpected module name: {result['module']}"
    obj_names = result["objects"]
    assert 1 <= len(obj_names) <= 2, f"Expected 1-2 merged meshes, got {len(obj_names)}"
    assert all(n.startswith("CD_05_") for n in obj_names), f"Bad object naming: {obj_names}"

    total_tris = int(result["triangles"])
    assert TRIANGLE_BUDGET_MIN <= total_tris <= TRIANGLE_BUDGET_MAX, (
        f"Triangle count {total_tris} outside hard budget [{TRIANGLE_BUDGET_MIN}, {TRIANGLE_BUDGET_MAX}]"
    )

    scene_tris = 0
    ground_y = float(layout["architecture"]["groundFloorY"])
    for oname in obj_names:
        obj = bpy.data.objects.get(oname)
        assert obj is not None and obj.type == "MESH", f"Missing mesh object {oname}"
        assert obj.parent is groups["Cabin_Static"], f"{oname} must be parented to Cabin_Static"
        mesh = obj.data

        # UVMap check
        uv = mesh.uv_layers.get("UVMap")
        assert uv is not None and len(uv.data) == len(mesh.loops), f"{oname} missing valid UVMap"
        for loop_uv in uv.data:
            assert math.isfinite(loop_uv.uv.x) and math.isfinite(loop_uv.uv.y), f"Non-finite UV in {oname}"

        # Vertices & outward non-zero normals check
        for v in mesh.vertices:
            assert all(math.isfinite(c) for c in v.co), f"NaN/Inf vertex in {oname}"
        assert len(mesh.polygons) > 0, f"Empty mesh {oname}"
        for p in mesh.polygons:
            assert p.normal.length > 0.99, f"Degenerate/zero normal in {oname} poly {p.index}"
            assert p.area > 1e-9, f"Degenerate zero-area face in {oname} poly {p.index}"

        # Standalone material rule check: Principled BSDF with Coat=0, Sheen=0, Specular IOR Level=0.5
        assert len(mesh.materials) > 0, f"{oname} has no materials"
        for mat in mesh.materials:
            assert mat is not None and mat.node_tree is not None, f"Invalid material on {oname}"
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            assert bsdf is not None, f"Material {mat.name} missing Principled BSDF"
            coat = bsdf.inputs.get("Coat Weight")
            sheen = bsdf.inputs.get("Sheen Weight")
            spec = bsdf.inputs.get("Specular IOR Level")
            if coat is not None:
                assert abs(float(coat.default_value) - 0.0) < 1e-5, f"{mat.name} Coat Weight != 0.0"
            if sheen is not None:
                assert abs(float(sheen.default_value) - 0.0) < 1e-5, f"{mat.name} Sheen Weight != 0.0"
            if spec is not None:
                assert abs(float(spec.default_value) - 0.5) < 1e-5, f"{mat.name} Specular IOR Level != 0.5"

        otris = _count_tris(obj)
        scene_tris += otris
        mn, mx = _world_aabb_three(obj)
        print(
            f"  {oname:24s}: {otris:4d} tris | "
            f"Three.js AABB min={[round(x, 4) for x in mn]} max={[round(x, 4) for x in mx]}"
        )

    assert scene_tris == total_tris, f"Reported tris {total_tris} != actual {scene_tris}"

    # Spatial snap & anti-clip assertions in Three.js Y-up space
    sg_min, sg_max = _world_aabb_three(bpy.data.objects["CD_05_Sofa_Softgoods"])
    st_min, st_max = _world_aabb_three(bpy.data.objects["CD_05_Sofa_SideTable"])

    # Tassels strictly clear above rug top (0.295m), bolster strictly inside sofa X/Z span
    assert sg_min[1] >= 0.305, f"Throw tassels too low / clipping rug: min_y={sg_min[1]:.4f}"
    # Side table grounded flush on oak floor Y = 0.280m, clear of sofa arm (-3.327), lamp (-0.976), hearth (-0.42)
    assert abs(st_min[1] - ground_y) < 0.001, f"Side table not grounded at Y={ground_y}: min_y={st_min[1]:.4f}"
    assert st_max[0] <= -3.345, f"Side table encroaches West sofa arm (-3.327): max_x={st_max[0]:.4f}"
    assert st_min[0] >= -4.100, f"Side table encroaches West wall (-4.160): min_x={st_min[0]:.4f}"
    assert st_min[2] >= -0.960, f"Side table encroaches Arc Floor Lamp (-0.976): min_z={st_min[2]:.4f}"
    assert st_max[2] <= -0.500, f"Side table encroaches Firewood Cradle / Hearth (-0.420): max_z={st_max[2]:.4f}"

    print(f"Total triangles: {total_tris} (budget: {TRIANGLE_BUDGET_MIN}..{TRIANGLE_BUDGET_MAX})")
    print(f"Materials ({len(result['materials'])}): {', '.join(result['materials'])}")
    print("PASS: cd_05_sofa_softgoods standalone verification succeeded with 0 errors.")


if __name__ == "__main__":
    _run_self_test()
