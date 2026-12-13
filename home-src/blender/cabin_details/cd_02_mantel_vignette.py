"""Blender 5.3 Micro-Detail: Living Room Fireplace Mantel Architectural Vignette (`CD_02_*`).

Adds curated Scandinavian editorial still-life details along the open negative space
of the cantilevered brushed-brass fireplace mantel shelf (`Y_three = 1.415m`), strictly
clear of the split-face volcanic basalt chimney breast (`X <= -3.576m`) and all existing
`Living_Mantel_Decor` elements (mitered walnut shadow-box, 3 North beeswax candles, and
South ribbed ceramic amphora + eucalyptus branches):

  1. `CD_02_Mantel_BudVase_Pampas` — Organic wheel-thrown tapered stoneware bud vase
     (`Mat_Int_Stoneware_Clay` + dipped `Mat_Int_Ceramic_Matte_Stone` collar) holding
     3 slender arching dried pampas reeds (`Mat_Int_Book_Cream`) topped with layered
     feathered plumes (`Mat_Int_Linen_Oatmeal`, `Mat_Int_Book_Cream`).
  2. `CD_02_Mantel_Accents` — Grounded tabletop grouping composed cleanly along the shelf:
     - Partially open Nordic charcoal matchbox (`Mat_Int_Book_Charcoal`, `Mat_Int_Book_Cream`,
       `Mat_Int_Linen_Oatmeal`, `Mat_Int_Book_Terracotta` match tips) beside the North candles
     - Delicate brushed-brass candle wick trimmer (`Mat_Int_Brass_Brushed`) resting flat
     - Secondary layered mini mitered architectural print frame (`Mat_Int_Walnut_Deep`,
       `Mat_Int_Gallery_Paper`, `Mat_Int_Stoneware_Clay`, `Mat_Int_Book_Charcoal`,
       `Mat_Int_Brass_Brushed`) leaning cleanly at 8.5 deg in front of the lower-right
       margin of the existing shadow-box without clipping.

Public entrypoint:
    build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict

Coordinate convention:
    Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front].
"""

from __future__ import annotations

import json
import math
import os
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


MODULE_NAME = "cd_02_mantel_vignette"
DEFAULT_MANTEL_Y_THREE = 1.415

# Lean Principled BSDF fallbacks (Coat Weight=0.0, Sheen Weight=0.0, Specular IOR Level=0.5)
# Used ONLY when a material is not already present in `materials` or `bpy.data.materials`.
_MATERIAL_SPECS: dict[str, tuple[str, float, float, tuple[str, ...]]] = {
    "Mat_Int_Stoneware_Clay": ("#8f7a65", 0.78, 0.0, ("stoneware_clay",)),
    "Mat_Int_Ceramic_Matte_Stone": ("#c6bdb1", 0.74, 0.0, ("ceramic_matte_vase", "ceramic_matte_stone")),
    "Mat_Int_Linen_Oatmeal": ("#c2b9ac", 0.84, 0.0, ("linen_oatmeal",)),
    "Mat_Int_Book_Cream": ("#cfc6b8", 0.74, 0.0, ("book_cream",)),
    "Mat_Int_Book_Charcoal": ("#25282e", 0.72, 0.0, ("book_charcoal",)),
    "Mat_Int_Book_Terracotta": ("#7e452e", 0.72, 0.0, ("book_terracotta",)),
    "Mat_Int_Brass_Brushed": ("#c99b56", 0.28, 0.92, ("brass", "brass_brushed")),
    "Mat_Int_Walnut_Deep": ("#432a19", 0.42, 0.0, ("walnut_deep",)),
    "Mat_Int_Gallery_Paper": ("#ddd6ca", 0.88, 0.0, ("gallery_paper",)),
}


# ---------------------------------------------------------------------------
# Coordinate, Material & Mesh Utilities
# ---------------------------------------------------------------------------


def three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) [+Y up, +Z front] to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def blender_to_three(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) to Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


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
    materials: dict[str, Any] | None,
) -> bpy.types.Material:
    """Reuse an existing scene/palette material or create a lean Principled BSDF fallback."""
    spec = _MATERIAL_SPECS[mat_name]
    hex_col, roughness, metallic, aliases = spec

    if isinstance(materials, dict):
        for candidate_key in (mat_name, *aliases):
            cand = materials.get(candidate_key)
            if isinstance(cand, bpy.types.Material):
                return cand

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
    return mat


def _apply_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Create a deterministic metric-scale triplanar `UVMap` at index 0."""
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
    mat_list: list[bpy.types.Material],
    parent: bpy.types.Object,
    uv_scale: float = 1.0,
) -> bpy.types.Object:
    """Finalize BMesh with outward normals, metric UVMap, and clean parent linkage."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in mat_list:
        mesh.materials.append(mat)
    _apply_box_uv(mesh, scale=uv_scale)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# Low-Poly Watertight BMesh Sculpting Primitives
# ---------------------------------------------------------------------------


def _add_box(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    center: Vector | tuple[float, float, float],
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    sx, sy, sz = size
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    for v in verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    bmesh.ops.transform(bm, matrix=xform, verts=verts)
    new_faces = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    for f in new_faces:
        f.material_index = mat_idx
        f.smooth = smooth
    return new_faces


def _add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    center_bl: Vector,
    *,
    segments: int = 10,
    band_mats: Sequence[int] | None = None,
    default_mat: int = 0,
    cap_bottom: bool = True,
    cap_top: bool = True,
    top_cap_mat: int | None = None,
) -> list[bmesh.types.BMFace]:
    """Revolve a `(radius, z_local)` profile around +Z_bl with per-band material control."""
    prev_faces = set(bm.faces)
    rings: list[list[bmesh.types.BMVert]] = []
    for r, pz in profile_rz:
        row: list[bmesh.types.BMVert] = []
        for si in range(segments):
            ang = (2.0 * math.pi * si) / segments
            row.append(
                bm.verts.new(center_bl + Vector((math.cos(ang) * r, math.sin(ang) * r, pz)))
            )
        rings.append(row)

    for ri in range(len(profile_rz) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        m_idx = band_mats[ri] if (band_mats is not None and ri < len(band_mats)) else default_mat
        for si in range(segments):
            sj = (si + 1) % segments
            f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
            f.material_index = m_idx
            f.smooth = True

    if cap_bottom and profile_rz[0][0] > 1e-5:
        fb = bm.faces.new(list(reversed(rings[0])))
        fb.material_index = band_mats[0] if band_mats else default_mat
        fb.smooth = False
    if cap_top and profile_rz[-1][0] > 1e-5:
        ft = bm.faces.new(rings[-1])
        ft.material_index = top_cap_mat if top_cap_mat is not None else default_mat
        ft.smooth = False

    return [f for f in bm.faces if f not in prev_faces and f.is_valid]


def _add_swept_tube(
    bm: bmesh.types.BMesh,
    points_bl: Sequence[Vector],
    radii: Sequence[float],
    *,
    segments: int = 4,
    mat_idx: int = 0,
) -> None:
    """Sweep a closed tapered polyline tube along 3D points using parallel transport."""
    n_pts = len(points_bl)
    if n_pts < 2:
        return

    tangents: list[Vector] = []
    for i in range(n_pts):
        if i == 0:
            t = points_bl[1] - points_bl[0]
        elif i == n_pts - 1:
            t = points_bl[-1] - points_bl[-2]
        else:
            t = (points_bl[i + 1] - points_bl[i]).normalized() + (
                points_bl[i] - points_bl[i - 1]
            ).normalized()
        tangents.append(t.normalized() if t.length > 1e-6 else Vector((0.0, 0.0, 1.0)))

    t0 = tangents[0]
    ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.92 else Vector((1.0, 0.0, 0.0))
    n_vec = (ref - t0 * ref.dot(t0)).normalized()
    b_vec = t0.cross(n_vec).normalized()

    rings: list[list[bmesh.types.BMVert]] = []
    for i, pt in enumerate(points_bl):
        if i > 0:
            q = tangents[i - 1].rotation_difference(tangents[i])
            n_vec = q @ n_vec
            n_vec = (n_vec - tangents[i] * n_vec.dot(tangents[i])).normalized()
            b_vec = tangents[i].cross(n_vec).normalized()
        rad = float(radii[i])
        row = [
            bm.verts.new(
                pt
                + (
                    n_vec * math.cos(2.0 * math.pi * si / segments)
                    + b_vec * math.sin(2.0 * math.pi * si / segments)
                )
                * rad
            )
            for si in range(segments)
        ]
        rings.append(row)

    for i in range(n_pts - 1):
        r0, r1 = rings[i], rings[i + 1]
        for si in range(segments):
            sj = (si + 1) % segments
            f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
            f.material_index = mat_idx
            f.smooth = True

    f0 = bm.faces.new(list(reversed(rings[0])))
    f0.material_index = mat_idx
    f0.smooth = False
    f1 = bm.faces.new(rings[-1])
    f1.material_index = mat_idx
    f1.smooth = False


def _add_pampas_tuft(
    bm: bmesh.types.BMesh,
    base_bl: Vector,
    axis_dir: Vector,
    length: float,
    rx: float,
    ry: float,
    roll_rad: float,
    mat_idx: int,
) -> None:
    """Create a closed 4-sided tapered feathered spikelet tuft (8 tris, watertight)."""
    fwd = axis_dir.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(fwd.z) < 0.92 else Vector((1.0, 0.0, 0.0))
    u_ax = (ref - fwd * ref.dot(fwd)).normalized()
    v_ax = fwd.cross(u_ax).normalized()
    cr, sr = math.cos(roll_rad), math.sin(roll_rad)
    u_rot = u_ax * cr + v_ax * sr
    v_rot = -u_ax * sr + v_ax * cr

    v_bot = bm.verts.new(base_bl)
    v_top = bm.verts.new(base_bl + fwd * length)
    waist = base_bl + fwd * (length * 0.34)
    ring = [
        bm.verts.new(waist + u_rot * rx),
        bm.verts.new(waist + v_rot * ry),
        bm.verts.new(waist - u_rot * rx),
        bm.verts.new(waist - v_rot * ry),
    ]
    for si in range(4):
        sj = (si + 1) % 4
        f_lo = bm.faces.new((v_bot, ring[sj], ring[si]))
        f_hi = bm.faces.new((ring[si], ring[sj], v_top))
        f_lo.material_index = mat_idx
        f_hi.material_index = mat_idx
        f_lo.smooth = True
        f_hi.smooth = True


def _add_flat_loop(
    bm: bmesh.types.BMesh,
    center_bl: Vector,
    rx_out: float,
    ry_out: float,
    wall: float,
    height_z: float,
    rot_z: float,
    segments: int,
    mat_idx: int,
) -> None:
    """Build a closed flat-bottomed oval ring sitting flush on `center_bl.z`."""
    rot_m = Matrix.Rotation(rot_z, 4, "Z")
    rx_in = max(0.002, rx_out - wall)
    ry_in = max(0.002, ry_out - wall)

    def _pt(r_x: float, r_y: float, z: float, ang: float) -> bmesh.types.BMVert:
        local = Vector((math.cos(ang) * r_x, math.sin(ang) * r_y, z))
        return bm.verts.new(center_bl + (rot_m @ local))

    loops: list[list[bmesh.types.BMVert]] = [[], [], [], []]
    for si in range(segments):
        ang = (2.0 * math.pi * si) / segments
        loops[0].append(_pt(rx_out, ry_out, 0.0, ang))
        loops[1].append(_pt(rx_out, ry_out, height_z, ang))
        loops[2].append(_pt(rx_in, ry_in, height_z, ang))
        loops[3].append(_pt(rx_in, ry_in, 0.0, ang))

    for k in range(4):
        kn = (k + 1) % 4
        r0, r1 = loops[k], loops[kn]
        is_flat_cap = k in (1, 3)
        for si in range(segments):
            sj = (si + 1) % segments
            f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
            f.material_index = mat_idx
            f.smooth = not is_flat_cap


# ---------------------------------------------------------------------------
# Hero Sub-Assemblies (Mantel Surface Y_three = 1.415m)
# ---------------------------------------------------------------------------


def _build_bud_vase_and_pampas(
    parent: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
    mantel_y: float,
) -> bpy.types.Object:
    """Build `CD_02_Mantel_BudVase_Pampas`: stoneware bud vase + 3 arching pampas reeds."""
    bm = bmesh.new()
    mat_list = [
        mats["Mat_Int_Stoneware_Clay"],       # 0 - unglazed warm stoneware body
        mats["Mat_Int_Ceramic_Matte_Stone"],  # 1 - dipped matte stone collar & inner rim
        mats["Mat_Int_Book_Cream"],           # 2 - dried reed stalks & light feather tufts
        mats["Mat_Int_Linen_Oatmeal"],        # 3 - warm oatmeal feather plume tufts
    ]

    vx, vz = -3.492, 0.568
    vase_center_bl = three_to_blender((vx, mantel_y, vz))

    # Organic tapered bottle profile: flat grounded foot at z=0 (Y_three=1.415)
    # Full warm stoneware clay exterior for crisp silhouette contrast against gallery paper;
    # matte ceramic stone glaze reserved for inner mouth bevel & throat.
    profile_rz = [
        (0.0195, 0.000),  # foot ring
        (0.0280, 0.036),  # organic belly
        (0.0220, 0.072),  # tapered shoulder
        (0.0115, 0.106),  # slender neck constriction
        (0.0142, 0.132),  # flared mouth outer lip
        (0.0080, 0.110),  # inner throat bore
    ]
    band_mats = [0, 0, 0, 0, 1]
    _add_lathe(
        bm,
        profile_rz,
        vase_center_bl,
        segments=12,
        band_mats=band_mats,
        default_mat=0,
        cap_bottom=True,
        cap_top=True,
        top_cap_mat=1,
    )

    # 3 slender arching pampas reeds rising from bore (Y=1.525 -> 1.64..1.72)
    # Strictly clear of shadow-box (X >= -3.505 > -3.524) and mini frame (Z <= 0.625 < 0.673)
    reed_specs = [
        {
            "pts": [
                (vx, mantel_y + 0.112, vz - 0.002),
                (vx + 0.005, mantel_y + 0.178, vz - 0.010),
                (vx + 0.012, mantel_y + 0.238, vz - 0.022),
                (vx + 0.018, mantel_y + 0.288, vz - 0.034),
            ],
            "tufts": [
                # Splayed feathered barbs fanning alternately off the arching stalk
                (0.45, 0.050, 0.011, 0.004, (-0.08, 0.74, -0.66), 0.30, 0),
                (0.68, 0.050, 0.011, 0.004, (0.42, 0.78, 0.36), 1.20, 3),
                (0.92, 0.044, 0.009, 0.004, (0.24, 0.70, -0.40), 2.10, 2),
            ],
        },
        {
            "pts": [
                (vx + 0.002, mantel_y + 0.112, vz + 0.002),
                (vx + 0.006, mantel_y + 0.168, vz + 0.014),
                (vx + 0.012, mantel_y + 0.218, vz + 0.030),
                (vx + 0.017, mantel_y + 0.254, vz + 0.044),
            ],
            "tufts": [
                (0.46, 0.044, 0.010, 0.004, (0.35, 0.74, 0.56), 0.40, 0),
                (0.70, 0.046, 0.010, 0.004, (-0.05, 0.78, -0.25), 1.35, 3),
                (0.94, 0.038, 0.007, 0.004, (0.24, 0.64, 0.48), 0.85, 2),
            ],
        },
        {
            "pts": [
                (vx + 0.003, mantel_y + 0.112, vz),
                (vx + 0.008, mantel_y + 0.158, vz - 0.002),
                (vx + 0.015, mantel_y + 0.196, vz - 0.006),
                (vx + 0.022, mantel_y + 0.222, vz - 0.010),
            ],
            "tufts": [
                (0.52, 0.042, 0.010, 0.004, (0.45, 0.74, -0.45), 0.55, 3),
                (0.90, 0.038, 0.008, 0.004, (0.40, 0.62, -0.22), 2.25, 2),
            ],
        },
    ]

    for spec in reed_specs:
        pts_bl = [three_to_blender(p) for p in spec["pts"]]
        _add_swept_tube(bm, pts_bl, [0.0017, 0.0014, 0.0011, 0.0008], segments=3, mat_idx=2)
        for t_pos, t_len, rx, ry, dir_t, roll, m_idx in spec["tufts"]:
            scaled = t_pos * (len(pts_bl) - 1)
            seg_i = min(len(pts_bl) - 2, max(0, int(scaled)))
            frac = scaled - seg_i
            anchor_bl = pts_bl[seg_i].lerp(pts_bl[seg_i + 1], frac)
            axis_bl = Vector((float(dir_t[0]), -float(dir_t[2]), float(dir_t[1])))
            _add_pampas_tuft(bm, anchor_bl, axis_bl, t_len, rx, ry, roll, m_idx)

    return _finalize_bmesh(bm, "CD_02_Mantel_BudVase_Pampas", mat_list, parent, uv_scale=1.0)


def _add_wick_trimmer_to_bmesh(
    bm: bmesh.types.BMesh,
    center_three: tuple[float, float, float],
    yaw_rad: float,
    brass_idx: int,
) -> None:
    """Add a delicate flat-resting brushed-brass candle wick trimmer onto the mantel."""
    origin_bl = three_to_blender(center_three)
    rot_m = Matrix.Rotation(yaw_rad, 4, "Z")

    def _xf(lx: float, ly: float, lz: float) -> Vector:
        return origin_bl + (rot_m @ Vector((lx, ly, lz)))

    # 1. Two offset 5-sided oval finger loops resting flat at z_local=0 (mantel_y)
    loop_specs = [
        (0.0115, -0.044, 0.0105, 0.0135, -0.20),
        (-0.0115, -0.041, 0.0105, 0.0135, 0.20),
    ]
    for lx, ly, rx, ry, r_ang in loop_specs:
        _add_flat_loop(
            bm,
            _xf(lx, ly, 0.0),
            rx,
            ry,
            wall=0.0028,
            height_z=0.0042,
            rot_z=yaw_rad + r_ang,
            segments=5,
            mat_idx=brass_idx,
        )

    # 2. Crossed slender scissor shanks meeting cleanly at pivot pin (0, 0.002)
    _add_box(
        bm,
        (0.0034, 0.072, 0.0026),
        _xf(0.001, -0.004, 0.0013),
        rot=(0.0, 0.0, yaw_rad + 0.18),
        mat_idx=brass_idx,
    )
    _add_box(
        bm,
        (0.0034, 0.072, 0.0026),
        _xf(-0.001, -0.003, 0.0039),
        rot=(0.0, 0.0, yaw_rad - 0.18),
        mat_idx=brass_idx,
    )

    # 3. Machined pivot pin at scissor hinge (flush bottom at z=0)
    _add_lathe(
        bm,
        [(0.0040, 0.000), (0.0040, 0.0062)],
        _xf(0.0, 0.002, 0.0),
        segments=5,
        default_mat=brass_idx,
    )

    # 4. Angled snuffer debris catch tray w/ integral raised rear lip at North tip (+Y_bl)
    tw, tl, th_base, th_lip, lip_t = 0.024, 0.026, 0.0026, 0.0060, 0.0028
    hy0, hy1 = 0.028, 0.028 + tl
    hx = tw * 0.5
    # L-shaped cross-section in YZ extruded along X (closed 6-sided polygon -> 16 tris)
    l_yz = [
        (hy0, 0.0),
        (hy1, 0.0),
        (hy1, th_lip),
        (hy1 - lip_t, th_lip),
        (hy1 - lip_t, th_base),
        (hy0, th_base),
    ]
    l_left = [bm.verts.new(_xf(-hx, py, pz)) for py, pz in l_yz]
    l_right = [bm.verts.new(_xf(hx, py, pz)) for py, pz in l_yz]
    for si in range(len(l_yz)):
        sj = (si + 1) % len(l_yz)
        f = bm.faces.new((l_left[si], l_right[si], l_right[sj], l_left[sj]))
        f.material_index = brass_idx
        f.smooth = False
    for cap in (list(reversed(l_left)), l_right):
        fc = bm.faces.new(cap)
        fc.material_index = brass_idx
        fc.smooth = False

    # Upper cutting blade resting slightly proud across tray
    _add_box(
        bm,
        (0.0040, 0.022, 0.0022),
        _xf(-0.003, 0.036, 0.0034),
        rot=(0.0, 0.0, yaw_rad - 0.12),
        mat_idx=brass_idx,
    )


def _add_nordic_matchbox_to_bmesh(
    bm: bmesh.types.BMesh,
    center_three: tuple[float, float, float],
    yaw_rad: float,
    charcoal_idx: int,
    cream_idx: int,
    wood_idx: int,
    tip_idx: int,
) -> None:
    """Add a partially open Nordic matchbox w/ wooden matches & dipped tips resting flat."""
    origin_bl = three_to_blender(center_three)
    rot_m = Matrix.Rotation(yaw_rad, 4, "Z")

    def _xf(lx: float, ly: float, lz: float) -> Vector:
        return origin_bl + (rot_m @ Vector((lx, ly, lz)))

    # 1. Hollow charcoal outer sleeve (0.044 x 0.066 x 0.015m), open on -Y_bl (+Z_three) mouth
    sw, sl, sh = 0.044, 0.066, 0.015
    wall_t = 0.0020
    hw, hl = sw * 0.5, sl * 0.5
    ihw = hw - wall_t

    outer_y0, outer_y1 = -hl, hl
    # Build 4 outer loops (front open mouth & back closed end)
    o_front = [
        bm.verts.new(_xf(-hw, outer_y0, 0.0)),
        bm.verts.new(_xf(hw, outer_y0, 0.0)),
        bm.verts.new(_xf(hw, outer_y0, sh)),
        bm.verts.new(_xf(-hw, outer_y0, sh)),
    ]
    o_back = [
        bm.verts.new(_xf(-hw, outer_y1, 0.0)),
        bm.verts.new(_xf(hw, outer_y1, 0.0)),
        bm.verts.new(_xf(hw, outer_y1, sh)),
        bm.verts.new(_xf(-hw, outer_y1, sh)),
    ]
    i_front = [
        bm.verts.new(_xf(-ihw, outer_y0, wall_t)),
        bm.verts.new(_xf(ihw, outer_y0, wall_t)),
        bm.verts.new(_xf(ihw, outer_y0, sh - wall_t)),
        bm.verts.new(_xf(-ihw, outer_y0, sh - wall_t)),
    ]
    i_back = [
        bm.verts.new(_xf(-ihw, outer_y1 - wall_t, wall_t)),
        bm.verts.new(_xf(ihw, outer_y1 - wall_t, wall_t)),
        bm.verts.new(_xf(ihw, outer_y1 - wall_t, sh - wall_t)),
        bm.verts.new(_xf(-ihw, outer_y1 - wall_t, sh - wall_t)),
    ]

    for si in range(4):
        sj = (si + 1) % 4
        for quad in (
            (o_front[si], o_front[sj], o_back[sj], o_back[si]),
            (i_front[sj], i_front[si], i_back[si], i_back[sj]),
            (o_front[si], o_front[sj], i_front[sj], i_front[si]),
        ):
            f = bm.faces.new(quad)
            f.material_index = charcoal_idx
            f.smooth = False
    for cap in (o_back, list(reversed(i_back))):
        fc = bm.faces.new(cap)
        fc.material_index = charcoal_idx
        fc.smooth = False

    # Minimalist cream architectural label badge on top of charcoal sleeve
    _add_box(
        bm,
        (0.026, 0.040, 0.0012),
        _xf(0.0, 0.002, sh + 0.0005),
        rot=(0.0, 0.0, yaw_rad),
        mat_idx=cream_idx,
    )

    # 2. Partially open inner cream drawer slid out 2.5cm along -Y_bl (+Z_three)
    # Rests cleanly on the inner sleeve floor (z = wall_t + 0.0002) with zero Z-fighting;
    # low front tray lip keeps dipped match tips unmistakably visible from living-room eye level.
    tray_w = sw - 2.0 * wall_t - 0.0014
    tray_l = 0.058
    tray_h = 0.0068
    tray_z0 = wall_t + 0.0002
    tray_cy = outer_y0 + 0.003  # protrudes ~2.6cm out of front mouth!
    thw = tray_w * 0.5
    tiw = thw - 0.0018
    # Seamless U-channel drawer base & side walls extruded along Y
    u_xz = [
        (-thw, tray_z0),
        (thw, tray_z0),
        (thw, tray_z0 + tray_h),
        (tiw, tray_z0 + tray_h),
        (tiw, tray_z0 + 0.0022),
        (-tiw, tray_z0 + 0.0022),
        (-tiw, tray_z0 + tray_h),
        (-thw, tray_z0 + tray_h),
    ]
    u_front = [bm.verts.new(_xf(px, tray_cy - tray_l * 0.5 + 0.0022, pz)) for px, pz in u_xz]
    u_back = [bm.verts.new(_xf(px, tray_cy + tray_l * 0.5, pz)) for px, pz in u_xz]
    for si in range(len(u_xz)):
        sj = (si + 1) % len(u_xz)
        f = bm.faces.new((u_front[si], u_front[sj], u_back[sj], u_back[si]))
        f.material_index = cream_idx
        f.smooth = False
    for cap in (list(reversed(u_front)), u_back):
        fc = bm.faces.new(cap)
        fc.material_index = cream_idx
        fc.smooth = False
    # Low solid front end wall closing the drawer mouth
    _add_box(
        bm,
        (tray_w, 0.0022, tray_h),
        _xf(0.0, tray_cy - tray_l * 0.5 + 0.0011, tray_z0 + tray_h * 0.5),
        rot=(0.0, 0.0, yaw_rad),
        mat_idx=cream_idx,
    )

    # 3. 2 wooden matchsticks inside open tray + 1 pitched upward resting cleanly on front rim
    match_z = tray_z0 + 0.0038
    match_specs = [
        (-0.0070, tray_cy + 0.001, match_z, 0.05, 0.0),
        (0.0020, tray_cy - 0.001, match_z, -0.06, 0.0),
        # Third match resting back inside tray and pitching UPWARD (+0.15 rad) over front lip
        (0.0090, tray_cy - 0.004, match_z + 0.0036, 0.20, 0.15),
    ]
    for mx, my, mz, m_rot, m_pitch in match_specs:
        shaft_len = 0.042
        # Local match direction along -Y_bl; positive rot_x tilts -Y_bl UPWARD (+Z_bl)
        _add_box(
            bm,
            (0.0026, shaft_len, 0.0026),
            _xf(mx, my + 0.004, mz),
            rot=(-m_pitch, 0.0, yaw_rad + m_rot),
            mat_idx=wood_idx,
        )
        # Euler(-m_pitch, 0, yaw+m_rot) pitches the -Y_bl matchstick tip upward (+Z_bl)
        local_dir = Vector((math.sin(m_rot), -math.cos(m_rot) * math.cos(m_pitch), math.sin(m_pitch)))
        tip_dir = (rot_m @ local_dir).normalized()
        tip_base = _xf(
            mx + local_dir.x * (shaft_len * 0.5 - 0.0005),
            my + 0.004 + local_dir.y * (shaft_len * 0.5 - 0.0005),
            mz + local_dir.z * (shaft_len * 0.5 - 0.0005),
        )
        _add_pampas_tuft(bm, tip_base, tip_dir, 0.0072, 0.0026, 0.0024, 0.0, tip_idx)


def _add_leaning_mini_frame_to_bmesh(
    bm: bmesh.types.BMesh,
    center_three_z: float,
    top_back_x: float,
    mantel_y: float,
    walnut_idx: int,
    paper_idx: int,
    clay_idx: int,
    charcoal_idx: int,
    brass_idx: int,
) -> None:
    """Add a secondary layered mini mitered architectural print frame leaning at 8.5 deg."""
    w = 0.150
    h = 0.180
    d = 0.013
    border = 0.011
    tilt = math.radians(8.5)
    cos_t, sin_t = math.cos(tilt), math.sin(tilt)
    tan_t = math.tan(tilt)

    # Bottom-back sits on mantel_y (Z_bl = mantel_y) so top-back at local z=h reaches top_back_x
    bot_back_x = top_back_x + h * sin_t
    y_center_bl = -center_three_z
    z_base_bl = mantel_y

    def _lean_pt(lx: float, ly: float, lz: float, snap_bottom: bool = False) -> Vector:
        # Rotate around +Y_bl by -tilt so +lz leans toward -X (wall/shadow-box)
        rx = lx * cos_t - lz * sin_t
        rz = lx * sin_t + lz * cos_t
        if snap_bottom and lz <= 1e-6:
            # Slide down along tilted face plane onto exact mantel plane rz = 0
            rx += rz * tan_t
            rz = 0.0
        return Vector((bot_back_x + rx, y_center_bl + ly, z_base_bl + rz))

    hw, hh = w * 0.5, h * 0.5
    outer_yz = [(-hw, 0.0), (hw, 0.0), (hw, h), (-hw, h)]
    inner_yz = [
        (-hw + border, border),
        (hw - border, border),
        (hw - border, h - border),
        (-hw + border, h - border),
    ]
    loops = [
        [bm.verts.new(_lean_pt(0.0, py, pz, snap_bottom=True)) for py, pz in outer_yz],
        [bm.verts.new(_lean_pt(d, py, pz, snap_bottom=True)) for py, pz in outer_yz],
        [bm.verts.new(_lean_pt(d, py, pz, snap_bottom=False)) for py, pz in inner_yz],
        [bm.verts.new(_lean_pt(0.0, py, pz, snap_bottom=False)) for py, pz in inner_yz],
    ]
    for k in range(4):
        kn = (k + 1) % 4
        r0, r1 = loops[k], loops[kn]
        for ci in range(4):
            cj = (ci + 1) % 4
            f = bm.faces.new((r0[ci], r0[cj], r1[cj], r1[ci]))
            f.material_index = walnut_idx
            f.smooth = False

    def _add_leaning_box(
        lx0: float, lx1: float, ly0: float, ly1: float, lz0: float, lz1: float, m_idx: int
    ) -> None:
        corners = [
            _lean_pt(lx0, ly0, lz0),
            _lean_pt(lx1, ly0, lz0),
            _lean_pt(lx1, ly1, lz0),
            _lean_pt(lx0, ly1, lz0),
            _lean_pt(lx0, ly0, lz1),
            _lean_pt(lx1, ly0, lz1),
            _lean_pt(lx1, ly1, lz1),
            _lean_pt(lx0, ly1, lz1),
        ]
        vs = [bm.verts.new(c) for c in corners]
        quads = [
            (0, 3, 2, 1),
            (4, 5, 6, 7),
            (0, 1, 5, 4),
            (1, 2, 6, 5),
            (2, 3, 7, 6),
            (3, 0, 4, 7),
        ]
        for q in quads:
            f = bm.faces.new([vs[idx] for idx in q])
            f.material_index = m_idx
            f.smooth = False

    # Recessed archival gallery-paper mat backing
    _add_leaning_box(0.002, 0.006, -hw + border, hw - border, border, h - border, paper_idx)

    # Minimalist Nordic 3D architectural geometric print motif inside recess
    _add_leaning_box(0.006, 0.009, -0.040, 0.008, 0.036, 0.118, clay_idx)
    _add_leaning_box(0.006, 0.010, -0.006, 0.038, 0.048, 0.142, charcoal_idx)
    _add_leaning_box(0.009, 0.0115, -0.044, 0.042, 0.088, 0.092, brass_idx)


def _build_mantel_accents(
    parent: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
    mantel_y: float,
) -> bpy.types.Object:
    """Build `CD_02_Mantel_Accents`: brass wick trimmer + open matchbox + leaning mini frame."""
    bm = bmesh.new()
    mat_list = [
        mats["Mat_Int_Brass_Brushed"],    # 0
        mats["Mat_Int_Book_Charcoal"],    # 1
        mats["Mat_Int_Book_Cream"],       # 2
        mats["Mat_Int_Linen_Oatmeal"],    # 3
        mats["Mat_Int_Book_Terracotta"],  # 4
        mats["Mat_Int_Walnut_Deep"],      # 5
        mats["Mat_Int_Gallery_Paper"],    # 6
        mats["Mat_Int_Stoneware_Clay"],   # 7
    ]

    # 1. Partially open Nordic matchbox beside North candles (angled toward +X viewer)
    _add_nordic_matchbox_to_bmesh(
        bm,
        center_three=(-3.508, mantel_y, 0.304),
        yaw_rad=math.radians(32.0),
        charcoal_idx=1,
        cream_idx=2,
        wood_idx=3,
        tip_idx=4,
    )

    # 2. Delicate brass wick trimmer resting flat beside matchbox (angled cleanly toward +X)
    _add_wick_trimmer_to_bmesh(
        bm,
        center_three=(-3.502, mantel_y, 0.448),
        yaw_rad=math.radians(-38.0),
        brass_idx=0,
    )

    # 3. Secondary layered mini architectural print frame leaning in front of shadow-box
    # (Three.js Z: 0.673..0.823, top-back at X=-3.5215 clear of shadow-box X=-3.524!)
    _add_leaning_mini_frame_to_bmesh(
        bm,
        center_three_z=0.748,
        top_back_x=-3.5215,
        mantel_y=mantel_y,
        walnut_idx=5,
        paper_idx=6,
        clay_idx=7,
        charcoal_idx=1,
        brass_idx=0,
    )

    return _finalize_bmesh(bm, "CD_02_Mantel_Accents", mat_list, parent, uv_scale=1.0)


# ---------------------------------------------------------------------------
# Public Module Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, Any],
    materials: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Build fireplace mantel architectural still-life vignette inside `groups["Cabin_Static"]`."""
    if "Cabin_Static" not in groups:
        raise KeyError("Missing required structural group Empty: 'Cabin_Static'")

    static_grp = groups["Cabin_Static"]
    mantel_y = DEFAULT_MANTEL_Y_THREE

    # Validate against chimney flue bounds if present in layout
    chim = layout.get("architecture", {}).get("chimney", {}) if isinstance(layout, dict) else {}
    flue = chim.get("flueBox", {})
    if isinstance(flue, dict) and "min" in flue:
        mantel_y = max(DEFAULT_MANTEL_Y_THREE, float(flue["min"][1]) + 0.035)

    resolved_mats = {
        m_name: _resolve_material(m_name, materials)
        for m_name in _MATERIAL_SPECS
    }

    objs = [
        _build_bud_vase_and_pampas(static_grp, resolved_mats, mantel_y),
        _build_mantel_accents(static_grp, resolved_mats, mantel_y),
    ]

    total_tris = 0
    used_mats: list[str] = []
    seen_mats: set[str] = set()
    for obj in objs:
        total_tris += sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        for mat in obj.data.materials:
            if mat is not None and mat.name not in seen_mats:
                seen_mats.add(mat.name)
                used_mats.append(mat.name)

    return {
        "module": MODULE_NAME,
        "objects": [o.name for o in objs],
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Factory-Startup Self-Test & Geometry/Clearance Assertions
# ---------------------------------------------------------------------------


def _world_aabb_three(obj: bpy.types.Object) -> tuple[list[float], list[float]]:
    mw = obj.matrix_world
    pts = [blender_to_three(mw @ v.co) for v in obj.data.vertices]
    mins = [min(p[i] for p in pts) for i in range(3)]
    maxs = [max(p[i] for p in pts) for i in range(3)]
    return mins, maxs


def _box_overlap(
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


def _verify_standalone() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    layout: dict[str, Any] = {}
    if layout_path.exists():
        layout = json.loads(layout_path.read_text(encoding="utf-8"))

    cabin_static = bpy.data.objects.new("Cabin_Static", None)
    cabin_static.empty_display_type = "PLAIN_AXES"
    scene.collection.objects.link(cabin_static)
    groups = {"Cabin_Static": cabin_static}

    result = build_detail(layout, groups, None)
    bpy.context.view_layer.update()

    assert result["module"] == MODULE_NAME, f"Unexpected module: {result['module']}"
    assert len(result["objects"]) in (1, 2), f"Expected 1-2 objects, got {result['objects']}"
    total_tris = int(result["triangles"])
    assert 350 <= total_tris <= 650, f"Triangle budget violation: {total_tris} not in [350, 650]"

    # Exclusion zones from build_shell.py (mantel/basalt) & sculpt_living.py (Living_Mantel_Decor)
    exclusions = [
        ("Chimney_Basalt_Breast", [-4.26, 1.418, 0.056], [-3.576, 5.960, 1.044]),
        ("Living_Mantel_ShadowBox", [-3.548, 1.520, 0.200], [-3.524, 2.180, 0.860]),
        ("Living_Mantel_Candles", [-3.529, 1.415, 0.0855], [-3.455, 1.580, 0.2430]),
        ("Living_Mantel_Amphora", [-3.541, 1.415, 0.8984], [-3.447, 1.630, 0.9916]),
        ("Living_Mantel_Eucalyptus", [-3.541, 1.610, 0.8300], [-3.435, 1.850, 1.0700]),
    ]

    bm_check = bmesh.new()
    for obj_name in result["objects"]:
        obj = bpy.data.objects.get(obj_name)
        assert obj is not None, f"Missing object: {obj_name}"
        assert obj.name.startswith("CD_02_"), f"Invalid name prefix: {obj.name}"
        assert obj.parent is cabin_static, f"{obj.name} not parented to Cabin_Static"
        assert obj.type == "MESH" and obj.data is not None

        mesh = obj.data
        assert len(mesh.uv_layers) >= 1 and mesh.uv_layers[0].name == "UVMap", f"{obj.name} missing UVMap"
        assert len(mesh.color_attributes) == 0, f"{obj.name} leaked color_attributes"

        for uv_item in mesh.uv_layers[0].data:
            assert math.isfinite(uv_item.uv[0]) and math.isfinite(uv_item.uv[1]), f"Non-finite UV on {obj.name}"

        for v in mesh.vertices:
            assert all(math.isfinite(c) for c in v.co), f"Non-finite vertex in {obj.name}"

        for poly in mesh.polygons:
            assert poly.area > 1e-8, f"Degenerate polygon in {obj.name}"
            assert poly.normal.length > 0.9, f"Zero normal in {obj.name}"

        # Verify signed volume > 0 on closed mesh components (outward-facing normals)
        bm_check.clear()
        bm_check.from_mesh(mesh)
        bm_check.verts.ensure_lookup_table()
        bm_check.faces.ensure_lookup_table()
        vol = bm_check.calc_volume(signed=True)
        assert vol > 0.0, f"{obj.name} has non-positive signed volume {vol:.8f} (inverted normals)"

        for mat in mesh.materials:
            assert mat is not None and mat.name in _MATERIAL_SPECS, f"Unexpected mat: {mat}"
            bsdf = mat.node_tree.nodes.get("Principled BSDF") if mat.node_tree else None
            assert bsdf is not None, f"Missing Principled BSDF on {mat.name}"
            assert abs(float(bsdf.inputs["Coat Weight"].default_value)) <= 1e-6
            assert abs(float(bsdf.inputs["Sheen Weight"].default_value)) <= 1e-6
            assert abs(float(bsdf.inputs["Specular IOR Level"].default_value) - 0.5) <= 1e-6

        omin, omax = _world_aabb_three(obj)
        # Flush resting on brushed-brass mantel top (Y=1.415) within +-1mm
        assert abs(omin[1] - DEFAULT_MANTEL_Y_THREE) <= 1e-3, (
            f"{obj.name} min_y={omin[1]:.4f} != mantel {DEFAULT_MANTEL_Y_THREE:.4f}"
        )
        # Inside usable cantilevered mantel surface X[-3.575..-3.445], Z[0.035..1.065]
        assert omin[0] >= -3.572 and omax[0] <= -3.448, (
            f"{obj.name} X[{omin[0]:.4f}..{omax[0]:.4f}] outside safe mantel X[-3.572..-3.448]"
        )
        assert omin[2] >= 0.038 and omax[2] <= 1.062, (
            f"{obj.name} Z[{omin[2]:.4f}..{omax[2]:.4f}] outside safe mantel Z[0.038..1.062]"
        )

        # Verify zero overlap against basalt breast & every existing mantel item at vertex level
        mw = obj.matrix_world
        for v in mesh.vertices:
            tx, ty, tz = blender_to_three(mw @ v.co)
            for ex_name, ex_min, ex_max in exclusions:
                if (
                    ex_min[0] - 0.001 < tx < ex_max[0] + 0.001
                    and ex_min[1] - 0.001 < ty < ex_max[1] + 0.001
                    and ex_min[2] - 0.001 < tz < ex_max[2] + 0.001
                ):
                    raise AssertionError(
                        f"{obj.name} vertex ({tx:.4f}, {ty:.4f}, {tz:.4f}) encroaches on {ex_name}"
                    )

        # Also verify face-bbox vs exclusion overlap
        if _box_overlap(omin, omax, exclusions[0][1], exclusions[0][2], eps=0.001):
            raise AssertionError(f"{obj.name} AABB clips Chimney_Basalt_Breast")

        o_tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
        print(
            f"  - {obj.name:28s}: {o_tris:3d} tris | vol={vol * 1e6:7.2f} cm3 | "
            f"Three BBox=[({omin[0]:.3f},{omin[1]:.3f},{omin[2]:.3f})..({omax[0]:.3f},{omax[1]:.3f},{omax[2]:.3f})]"
        )

    bm_check.free()

    # Smoke-test glTF export with export_yup=True
    tmp_glb = "/tmp/test_cd_02_mantel_smoke.glb"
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
            export_apply=False,
        )
        glb_kb = os.path.getsize(tmp_glb) / 1024.0
    finally:
        if os.path.exists(tmp_glb):
            os.remove(tmp_glb)

    print(
        f"[{MODULE_NAME}] PASS | total_tris={total_tris} (budget 350..650) | "
        f"materials={result['materials']} | smoke_glb={glb_kb:.1f} KB"
    )


if __name__ == "__main__":
    _verify_standalone()
