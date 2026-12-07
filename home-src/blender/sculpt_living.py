"""Blender 5.3 v3 Ultra-Craft Deep Sculpted Living & Hearth Furniture Builder.

Public entrypoint:
    build_living_sculpted_furniture(layout, groups, pal, props, emissives) -> None

Replaces every Living Room Kenney/Quaternius placeholder with bespoke museum-grade
Nordic archviz `bmesh` furniture (ZERO external `.glb` imports):
  1. Living_Area_Rug (plush beveled woven wool + contrast binding + 36 braided tassels)
  2. Living_Sectional_Sofa (8 tapered walnut legs, recessed plinth, plump bouclé cushions
     with piped welt seams) + Living_Sofa_Pillows (5 pinched cushions) + Living_Sofa_Throw
  3. Living_Coffee_Table (pill walnut top on twin fluted tambour pedestals) +
     Living_CoffeeTable_Decor (monographs, travertine tray & knot, espresso cup, amber candle)
  4. Living_Vinyl_Console (splayed legs, sliding fluted tambour doors, 14 upright LPs) +
     Prop_Vinyl_Player (machined strobe platter, S-curve Prop_Vinyl_Tonearm with -22 deg
     groove math, Emissive_Vinyl_LED) + Living_Speaker_West/East (3-way copper-cone towers)
  5. Prop_Espresso_Bar (fluted walnut & travertine cabinet, chrome/walnut E61 machine,
     portafilter, dials, steam wand & pitcher, bean hopper, gooseneck kettle, Espresso_Glass_Carafe,
     porcelain espresso cup at exact [-1.62, 1.12, -2.62], Emissive_Espresso_LED)
  6. Living_Houseplant_Tall & Living_Houseplant_Corner (ribbed matte-terracotta pots,
     walnut dowel stand, curved branching woody stems, 28+ sculpted 3D fiddle-leaf blades)
  7. Living_Floor_Lamp (honed travertine cylinder base, sweeping brass arc, pleated linen
     drum shade, finial) + Emissive_Floor_Lamp_Bulb
  8. Living_Mantel_Decor (mitered walnut shadow-box, Mat_Int_Gallery_Paper mat, 3D ceramic
     relief art, ribbed matte-ceramic vase + eucalyptus stems, 3 dished beeswax candles on
     brass coasters) + Emissive_Mantel_Candles

Coordinate convention:
    Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front].
"""

from __future__ import annotations

import json
import math
import os
import sys
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

_SCRIPT_DIR = Path(__file__).resolve().parent
if str(_SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(_SCRIPT_DIR))

from build_interior import (  # noqa: E402
    _apply_box_uv,
    _bm_add_box,
    _bm_add_cylinder,
    _bm_add_hollow_ring,
    _bm_add_pinched_pillow,
    _bm_add_sphere,
    _bm_add_tube,
    _bmesh_to_object,
    _create_empty,
    _get_prop_pivot,
    _link_object,
    _make_pbr_material,
    _set_smooth,
    blender_to_three,
    rot_z_for_three_dir,
    three_to_blender,
)


# ---------------------------------------------------------------------------
# v3 Luxury Material Palette Resolution (Standalone + Integrated Safe)
# ---------------------------------------------------------------------------


def _ensure_living_v3_materials(pal: dict[str, bpy.types.Material]) -> dict[str, bpy.types.Material]:
    """Return a view of `pal` augmented with calibrated v3 Living Room PBR materials.

    Uses `pal.get(...)` first so integrated runs reuse `build_interior.build_material_palette()`
    directly, while standalone runs create identically named & calibrated materials cleanly.
    """
    walnut_n = bpy.data.images.get("Tex_WalnutInterior_Normal")
    walnut_r = bpy.data.images.get("Tex_WalnutInterior_Rough")
    brass_n = bpy.data.images.get("Tex_BrushedBrass_Normal")
    brass_r = bpy.data.images.get("Tex_BrushedBrass_Rough")

    def _get_or_make(key: str, mat_name: str, hex_col: str, **kwargs: Any) -> bpy.types.Material:
        existing = pal.get(key)
        if existing is not None:
            return existing
        mat = _make_pbr_material(mat_name, hex_col, **kwargs)
        pal[key] = mat
        return mat

    _get_or_make(
        "travertine",
        "Mat_Int_Honed_Travertine",
        "#d6cec1",
        roughness=0.42,
        specular_ior=0.46,
    )
    _get_or_make(
        "saddle_leather",
        "Mat_Int_Saddle_Leather",
        "#6b3f24",
        roughness=0.36,
        coat=0.25,
        coat_roughness=0.28,
        sheen=0.18,
        sheen_roughness=0.55,
    )
    _get_or_make(
        "terracotta_ribbed",
        "Mat_Int_Terracotta_Ribbed",
        "#9e563b",
        roughness=0.78,
        specular_ior=0.36,
    )
    _get_or_make(
        "chrome_steel",
        "Mat_Int_Chrome_Steel",
        "#d8dde2",
        metallic=0.96,
        roughness=0.14,
        specular_ior=0.68,
    )
    _get_or_make(
        "porcelain_white",
        "Mat_Int_Porcelain_White",
        "#e9e5de",
        roughness=0.16,
        coat=0.72,
        coat_roughness=0.08,
        specular_ior=0.56,
        specular_tint_hex="#ffffff",
    )
    _get_or_make(
        "foliage_indoor",
        "Mat_Int_Foliage_Indoor",
        "#29442b",
        roughness=0.34,
        coat=0.30,
        coat_roughness=0.22,
        specular_ior=0.48,
    )
    _get_or_make(
        "copper_speaker",
        "Mat_Int_Copper_Speaker",
        "#b86f43",
        metallic=0.88,
        roughness=0.24,
        coat=0.16,
        coat_roughness=0.22,
        normal_img=brass_n,
        normal_strength=0.16,
        rough_img=brass_r,
    )
    _get_or_make(
        "amber_vessel",
        "Mat_Int_Amber_Vessel",
        "#7d3a12",
        roughness=0.10,
        coat=0.82,
        coat_roughness=0.05,
        specular_ior=0.72,
    )
    _get_or_make(
        "vinyl_label_crimson",
        "Mat_Int_Vinyl_Label_Crimson",
        "#a23628",
        roughness=0.46,
        specular_ior=0.42,
    )
    _get_or_make(
        "walnut_tambour",
        "Mat_Int_Walnut_Tambour",
        "#52341f",
        coat=0.18,
        coat_roughness=0.28,
        specular_ior=0.46,
        normal_img=walnut_n,
        normal_strength=0.40,
        rough_img=walnut_r,
    )
    return pal


# ---------------------------------------------------------------------------
# Sculpting BMesh Primitives (Mixed Smooth/Flat, Lathes, Cushions, Leaves)
# ---------------------------------------------------------------------------


def _mark_faces_smooth(faces: Sequence[bmesh.types.BMFace], smooth: bool = True) -> None:
    for f in faces:
        if f.is_valid:
            f.smooth = smooth


def _bmesh_to_mixed_object(
    bm: bmesh.types.BMesh,
    name: str,
    materials: list[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    location: Vector | tuple[float, float, float] = (0.0, 0.0, 0.0),
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
    uv_scale: float = 1.0,
) -> bpy.types.Object:
    """Finalize a BMesh while preserving per-face `f.smooth` flags set during sculpting."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for mat in materials:
        mesh.materials.append(mat)
    if len(mesh.uv_layers) == 0:
        _apply_box_uv(mesh, scale=uv_scale)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    obj.rotation_euler = Euler(rotation, "XYZ")
    return _link_object(obj, parent)


def _bm_add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    segments: int = 24,
    cap_bottom: bool = True,
    cap_top: bool = True,
    flute_count: int = 0,
    flute_amp: float = 0.0,
    flute_z_range: tuple[float, float] | None = None,
    mat_idx: int = 0,
    smooth_sides: bool = True,
) -> list[bmesh.types.BMFace]:
    """Revolve a `(radius, z)` profile around local +Z with optional architectural fluting.

    Side faces are smooth-shaded while flat caps remain crisp-flat to prevent shading artifacts.
    """
    prev_faces = set(bm.faces)
    rings: list[list[bmesh.types.BMVert]] = []
    n_prof = len(profile_rz)
    for r_base, pz in profile_rz:
        in_flute = flute_count > 0 and flute_amp > 0.0
        flute_weight = 0.0
        if in_flute and flute_z_range is not None:
            z0, z1 = flute_z_range
            if z0 - 1e-5 <= pz <= z1 + 1e-5:
                flute_weight = 1.0
        elif in_flute:
            flute_weight = 1.0

        row: list[bmesh.types.BMVert] = []
        for si in range(segments):
            ang = (2.0 * math.pi * si) / segments
            r = r_base
            if flute_weight > 0.0:
                # Half-round convex tambour/ceramic flute rib profile
                rib = abs(math.sin(ang * flute_count * 0.5))
                r += flute_amp * flute_weight * (rib ** 0.72)
            row.append(bm.verts.new((math.cos(ang) * r, math.sin(ang) * r, pz)))
        rings.append(row)

    side_faces: list[bmesh.types.BMFace] = []
    for ri in range(n_prof - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for si in range(segments):
            sj = (si + 1) % segments
            try:
                f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
                f.smooth = smooth_sides
                side_faces.append(f)
            except ValueError:
                pass

    cap_faces: list[bmesh.types.BMFace] = []
    if cap_bottom and profile_rz[0][0] > 1e-5:
        try:
            fb = bm.faces.new(list(reversed(rings[0])))
            fb.smooth = False
            cap_faces.append(fb)
        except ValueError:
            pass
    if cap_top and profile_rz[-1][0] > 1e-5:
        try:
            ft = bm.faces.new(rings[-1])
            ft.smooth = False
            cap_faces.append(ft)
        except ValueError:
            pass

    new_fs = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    all_v = list({v for f in new_fs for v in f.verts})
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=all_v)
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _bm_add_swept_tube(
    bm: bmesh.types.BMesh,
    points: Sequence[Vector | tuple[float, float, float]],
    radii: float | Sequence[float],
    *,
    segments: int = 10,
    cap_ends: bool = True,
    mat_idx: int = 0,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Sweep a smooth variable-radius tube along a 3D polyline via parallel transport frames."""
    pts = [Vector(p) for p in points]
    n_pts = len(pts)
    if n_pts < 2:
        return []
    if isinstance(radii, (int, float)):
        r_list = [float(radii)] * n_pts
    else:
        r_list = [float(r) for r in radii]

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
            t = Vector((0.0, 0.0, 1.0))
        tangents.append(t.normalized())

    # Initial orthogonal normal frame
    t0 = tangents[0]
    ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.92 else Vector((1.0, 0.0, 0.0))
    n_vec = (ref - t0 * ref.dot(t0)).normalized()
    b_vec = t0.cross(n_vec).normalized()

    rings: list[list[bmesh.types.BMVert]] = []
    for i in range(n_pts):
        if i > 0:
            q = tangents[i - 1].rotation_difference(tangents[i])
            n_vec = (q @ n_vec)
            n_vec = (n_vec - tangents[i] * n_vec.dot(tangents[i])).normalized()
            b_vec = tangents[i].cross(n_vec).normalized()
        p = pts[i]
        rad = r_list[i]
        row: list[bmesh.types.BMVert] = []
        for si in range(segments):
            ang = (2.0 * math.pi * si) / segments
            offset = (n_vec * math.cos(ang) + b_vec * math.sin(ang)) * rad
            row.append(bm.verts.new(p + offset))
        rings.append(row)

    for i in range(n_pts - 1):
        r0, r1 = rings[i], rings[i + 1]
        for si in range(segments):
            sj = (si + 1) % segments
            try:
                f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
                f.smooth = smooth
            except ValueError:
                pass

    if cap_ends:
        try:
            f0 = bm.faces.new(list(reversed(rings[0])))
            f0.smooth = False
        except ValueError:
            pass
        try:
            f1 = bm.faces.new(rings[-1])
            f1.smooth = False
        except ValueError:
            pass

    new_fs = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _bm_add_stadium_slab(
    bm: bmesh.types.BMesh,
    length_x: float,
    width_y: float,
    thickness_z: float,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    bevel: float = 0.008,
    arc_segs: int = 12,
    mat_idx: int = 0,
    smooth_sides: bool = True,
) -> list[bmesh.types.BMFace]:
    """Build a sculpted pill/stadium-shaped solid slab (tabletop or tray) with rounded chamfered edges."""
    prev_faces = set(bm.faces)
    r_end = width_y * 0.5
    half_straight = max(0.0, length_x * 0.5 - r_end)
    bev = min(bevel, thickness_z * 0.42, r_end * 0.35)
    hz = thickness_z * 0.5

    # 2D stadium perimeter unit/offset points (CCW in XY)
    base_pts: list[tuple[float, float, float, float]] = []  # (cx, cy, nx, ny)
    # East semicircle (+X) from -pi/2 to +pi/2
    for i in range(arc_segs + 1):
        ang = -math.pi * 0.5 + math.pi * (i / arc_segs)
        ca, sa = math.cos(ang), math.sin(ang)
        base_pts.append((half_straight + ca * r_end, sa * r_end, ca, sa))
    # West semicircle (-X) from +pi/2 to 3*pi/2
    for i in range(arc_segs + 1):
        ang = math.pi * 0.5 + math.pi * (i / arc_segs)
        ca, sa = math.cos(ang), math.sin(ang)
        base_pts.append((-half_straight + ca * r_end, sa * r_end, ca, sa))

    # Vertical chamfer profile: (radial_inset, z_offset)
    z_profile = [
        (bev, -hz),
        (bev * 0.28, -hz + bev * 0.35),
        (0.0, -hz + bev),
        (0.0, +hz - bev),
        (bev * 0.28, +hz - bev * 0.35),
        (bev, +hz),
    ]

    rings: list[list[bmesh.types.BMVert]] = []
    for inset, pz in z_profile:
        row: list[bmesh.types.BMVert] = []
        for px, py, nx, ny in base_pts:
            row.append(bm.verts.new((px - nx * inset, py - ny * inset, pz)))
        rings.append(row)

    n_ring = len(base_pts)
    for ri in range(len(z_profile) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for si in range(n_ring):
            sj = (si + 1) % n_ring
            try:
                f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
                f.smooth = smooth_sides
            except ValueError:
                pass

    # Clean flat top & bottom faces
    try:
        fb = bm.faces.new(list(reversed(rings[0])))
        fb.smooth = False
    except ValueError:
        pass
    try:
        ft = bm.faces.new(rings[-1])
        ft.smooth = False
    except ValueError:
        pass

    new_fs = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    all_v = list({v for f in new_fs for v in f.verts})
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=all_v)
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _bm_add_plump_cushion(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    nx: int = 5,
    ny: int = 4,
    nz: int = 2,
    crown_z: float = 0.022,
    bulge_xy: float = 0.012,
    corner_round: float = 0.024,
    piping: bool = True,
    piping_bottom: bool = False,
    piping_r: float = 0.0055,
    mat_idx: int = 0,
    piping_mat_idx: int = 1,
) -> list[bmesh.types.BMFace]:
    """Sculpt a plush, organically crowned upholstered bouclé cushion with soft rounded
    edges, ergonomic surface pillowing, and raised piped welt seams along top & bottom hems.
    """
    prev_faces = set(bm.faces)
    sx, sy, sz = size
    hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5

    # Build a subdivided unit cube grid and warp smoothly into a plush upholstered volume
    # Outer faces parameterized by (u, v, w) in [-1, 1] on the 6 cube boundary shells
    vert_cache: dict[tuple[int, int, int], bmesh.types.BMVert] = {}

    def _warp(ix: int, iy: int, iz: int) -> bmesh.types.BMVert:
        key = (ix, iy, iz)
        if key in vert_cache:
            return vert_cache[key]
        u = -1.0 + 2.0 * (ix / nx)
        v = -1.0 + 2.0 * (iy / ny)
        w = -1.0 + 2.0 * (iz / nz)

        # Soft superellipsoid corner tuck so silhouette never reads as a boxy cube
        au, av, aw = abs(u), abs(v), abs(w)
        # Corner pull-in near edges & corners (strongest where 2+ axes approach +-1)
        xy_corner = (au ** 3.2) * (av ** 3.2)
        xz_edge = (au ** 3.4) * (aw ** 2.6)
        yz_edge = (av ** 3.4) * (aw ** 2.6)

        px = u * hx
        py = v * hy
        pz = w * hz

        # Round corners inward slightly
        r_c = min(corner_round, hx * 0.25, hy * 0.25, hz * 0.42)
        px -= math.copysign(r_c * 0.55 * (xy_corner + xz_edge * 0.55), u) if au > 1e-4 else 0.0
        py -= math.copysign(r_c * 0.55 * (xy_corner + yz_edge * 0.55), v) if av > 1e-4 else 0.0
        pz -= math.copysign(r_c * 0.62 * (xz_edge + yz_edge) * 0.65, w) if aw > 1e-4 else 0.0

        # Convex crown across top (+w) and gentler settle on bottom (-w)
        dome_xy = math.cos(u * math.pi * 0.5) ** 0.80 * math.cos(v * math.pi * 0.5) ** 0.80
        # Subtle organic central sit-softness / natural upholstery contour
        micro_wave = 0.0025 * math.sin(u * 2.4 + 0.5) * math.cos(v * 2.1)
        if w > 0.0:
            pz += (crown_z * dome_xy + micro_wave * dome_xy) * (w ** 1.1)
        elif w < 0.0:
            pz -= (crown_z * 0.30 * dome_xy) * ((-w) ** 1.1)

        # Gentle side belly fullness at mid-height (w ~ 0)
        mid_w = math.cos(w * math.pi * 0.5) ** 0.9
        px += math.copysign(bulge_xy * mid_w * (math.cos(v * math.pi * 0.5) ** 0.7), u) * (au ** 2.0) if au > 1e-4 else 0.0
        py += math.copysign(bulge_xy * mid_w * (math.cos(u * math.pi * 0.5) ** 0.7), v) * (av ** 2.0) if av > 1e-4 else 0.0

        vert = bm.verts.new((px, py, pz))
        vert_cache[key] = vert
        return vert

    # Top (+Z) and Bottom (-Z)
    for iy in range(ny):
        for ix in range(nx):
            f_top = bm.faces.new((_warp(ix, iy, nz), _warp(ix + 1, iy, nz), _warp(ix + 1, iy + 1, nz), _warp(ix, iy + 1, nz)))
            f_bot = bm.faces.new((_warp(ix, iy, 0), _warp(ix, iy + 1, 0), _warp(ix + 1, iy + 1, 0), _warp(ix + 1, iy, 0)))
            f_top.smooth = True
            f_bot.smooth = True
            f_top.material_index = mat_idx
            f_bot.material_index = mat_idx

    # Front (-Y) and Back (+Y)
    for iz in range(nz):
        for ix in range(nx):
            f_fr = bm.faces.new((_warp(ix, 0, iz), _warp(ix + 1, 0, iz), _warp(ix + 1, 0, iz + 1), _warp(ix, 0, iz + 1)))
            f_bk = bm.faces.new((_warp(ix + 1, ny, iz), _warp(ix, ny, iz), _warp(ix, ny, iz + 1), _warp(ix + 1, ny, iz + 1)))
            f_fr.smooth = True
            f_bk.smooth = True
            f_fr.material_index = mat_idx
            f_bk.material_index = mat_idx

    # Left (-X) and Right (+X)
    for iz in range(nz):
        for iy in range(ny):
            f_l = bm.faces.new((_warp(0, iy + 1, iz), _warp(0, iy, iz), _warp(0, iy, iz + 1), _warp(0, iy + 1, iz + 1)))
            f_r = bm.faces.new((_warp(nx, iy, iz), _warp(nx, iy + 1, iz), _warp(nx, iy + 1, iz + 1), _warp(nx, iy, iz + 1)))
            f_l.smooth = True
            f_r.smooth = True
            f_l.material_index = mat_idx
            f_r.material_index = mat_idx

    # Raised piped welt seam cord tracing visible cushion edges (top hem + optional bottom hem)
    if piping and piping_r > 0.0:
        seam_levels = (0, nz) if piping_bottom else (nz,)
        for iz_seam in seam_levels:
            loop_pts: list[Vector] = []
            for ix in range(nx):
                loop_pts.append(_warp(ix, 0, iz_seam).co.copy())
            for iy in range(ny):
                loop_pts.append(_warp(nx, iy, iz_seam).co.copy())
            for ix in range(nx, 0, -1):
                loop_pts.append(_warp(ix, ny, iz_seam).co.copy())
            for iy in range(ny, 0, -1):
                loop_pts.append(_warp(0, iy, iz_seam).co.copy())
            z_sign = 1.0 if iz_seam == nz else -1.0
            proud_pts: list[Vector] = []
            for pt in loop_pts:
                xy_dir = Vector((pt.x / max(hx, 1e-4), pt.y / max(hy, 1e-4), 0.0))
                if xy_dir.length > 1e-4:
                    xy_dir.normalize()
                proud_pts.append(pt + xy_dir * (piping_r * 0.45) + Vector((0.0, 0.0, z_sign * piping_r * 0.25)))
            proud_pts.append(proud_pts[0].copy())
            _bm_add_swept_tube(
                bm, proud_pts, piping_r, segments=5, cap_ends=False, mat_idx=piping_mat_idx, smooth=True
            )

    new_fs = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    all_v = list({v for f in new_fs for v in f.verts})
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=all_v)
    return new_fs


def _bm_add_botanical_leaf(
    bm: bmesh.types.BMesh,
    base_bl: Vector,
    forward_bl: Vector,
    up_hint_bl: Vector,
    length: float,
    width: float,
    *,
    arch: float = 0.20,
    droop: float = 0.24,
    cup: float = 0.14,
    midrib_t: float = 0.0038,
    variant: str = "fiddle",
    mat_idx: int = 0,
    clamp_center_bl: Vector | None = None,
    clamp_max_r: float | None = None,
) -> list[bmesh.types.BMFace]:
    """Sculpt a watertight 3D curved botanical leaf blade (violin-lobed fiddle-leaf fig,
    broad architectural leaf, or slender olive/eucalyptus leaf) with raised midrib & drooping tip.
    """
    prev_faces = set(bm.faces)
    fwd = forward_bl.normalized()
    right = fwd.cross(up_hint_bl)
    if right.length < 1e-5:
        right = fwd.cross(Vector((1.0, 0.0, 0.0)))
    right.normalize()
    up = right.cross(fwd).normalized()

    if variant == "fiddle":
        # Classic Ficus lyrata violin/lyre silhouette: narrow base -> cinched waist -> broad upper lobes
        stations = [
            (0.00, 0.08, 0.00),
            (0.24, 0.34, 0.02),
            (0.42, 0.27, -0.02),  # iconic fiddle waist cinch!
            (0.74, 0.51, 0.03),   # broad ruffled upper lobe
        ]
    elif variant == "broad":
        stations = [
            (0.00, 0.10, 0.00),
            (0.32, 0.48, 0.015),
            (0.68, 0.44, -0.01),
        ]
    else:  # "olive" / eucalyptus slender pointed leaf
        stations = [
            (0.00, 0.08, 0.00),
            (0.45, 0.48, 0.00),
        ]

    def _place_pt(p: Vector) -> Vector:
        if clamp_center_bl is not None and clamp_max_r is not None:
            dx = p.x - clamp_center_bl.x
            dy = p.y - clamp_center_bl.y
            r = math.hypot(dx, dy)
            if r > clamp_max_r:
                scale = clamp_max_r / r
                p = Vector((clamp_center_bl.x + dx * scale, clamp_center_bl.y + dy * scale, p.z))
        return p

    def _spine_pos(s: float) -> Vector:
        # Organic botanical arch up then graceful gravity droop toward tip
        z_curve = arch * math.sin(s * math.pi * 0.78) - droop * (s ** 2.35)
        return base_bl + fwd * (s * length) + up * (z_curve * length)

    rings: list[list[bmesh.types.BMVert]] = []
    for s, hw_f, ruff in stations:
        c = _spine_pos(s)
        hw = hw_f * width
        cup_lift = cup * hw + ruff * width
        rib_half = midrib_t * (1.0 - 0.55 * s)
        # 4-vert diamond cross-section: [left_margin, top_midrib, right_margin, bottom_keel]
        v_l = bm.verts.new(_place_pt(c - right * hw + up * cup_lift))
        v_t = bm.verts.new(_place_pt(c + up * rib_half))
        v_r = bm.verts.new(_place_pt(c + right * hw + up * cup_lift))
        v_b = bm.verts.new(_place_pt(c - up * rib_half))
        rings.append([v_l, v_t, v_r, v_b])

    v_tip = bm.verts.new(_place_pt(_spine_pos(1.0)))

    # Connect rings into watertight manifold blade
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for k in range(4):
            kn = (k + 1) % 4
            f = bm.faces.new((r0[k], r1[k], r1[kn], r0[kn]))
            f.smooth = True

    # Pointed organic tip fan
    last_r = rings[-1]
    for k in range(4):
        kn = (k + 1) % 4
        ft = bm.faces.new((last_r[k], v_tip, last_r[kn]))
        ft.smooth = True

    # Base cap at petiole
    try:
        fb = bm.faces.new((rings[0][0], rings[0][1], rings[0][2], rings[0][3]))
        fb.smooth = True
    except ValueError:
        pass

    new_fs = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _bm_add_torus(
    bm: bmesh.types.BMesh,
    major_r: float,
    minor_r: float,
    center: tuple[float, float, float],
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    major_segs: int = 20,
    minor_segs: int = 8,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a smooth sculptural torus ring (used for travertine knot sculpture)."""
    prev_faces = set(bm.faces)
    rings: list[list[bmesh.types.BMVert]] = []
    for i in range(major_segs):
        theta = (2.0 * math.pi * i) / major_segs
        ct, st = math.cos(theta), math.sin(theta)
        row: list[bmesh.types.BMVert] = []
        for j in range(minor_segs):
            phi = (2.0 * math.pi * j) / minor_segs
            cp, sp = math.cos(phi), math.sin(phi)
            r = major_r + minor_r * cp
            row.append(bm.verts.new((r * ct, r * st, minor_r * sp)))
        rings.append(row)

    for i in range(major_segs):
        inext = (i + 1) % major_segs
        r0, r1 = rings[i], rings[inext]
        for j in range(minor_segs):
            jnext = (j + 1) % minor_segs
            f = bm.faces.new((r0[j], r1[j], r1[jnext], r0[jnext]))
            f.smooth = True

    new_fs = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    all_v = list({v for f in new_fs for v in f.verts})
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=all_v)
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


# ---------------------------------------------------------------------------
# 1. Living_Area_Rug (min_y = 0.28, top Y = 0.295)
# ---------------------------------------------------------------------------


def _build_living_area_rug(
    ground_y: float,
    static_grp: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, float]:
    """Thick beveled plush woven wool rug with rounded contrast edge binding and 36 delicate
    end tassels along East/West edges. Strictly inside Furn_Living_Rug X[-3.30,-1.20], Z[-1.30,0.55].
    """
    rug_h = 0.015
    rug_top_y = ground_y + rug_h  # 0.295
    cx, cz = -2.25, -0.375
    body_w = 2.02   # X: [-3.26, -1.24] -> leaves 4cm per side for braided tassels inside [-3.30, -1.20]!
    body_d = 1.84   # Z: [-1.295, +0.545]
    border_w = 0.048

    bm = bmesh.new()
    mats = [pal["rug_cream"], pal["rug_border"]]

    # Main central plush cream wool field (flush bottom at ground_y, flat top at rug_top_y)
    inner_w = body_w - 2.0 * border_w
    inner_d = body_d - 2.0 * border_w
    fs_inner = _bm_add_box(
        bm,
        (inner_w, inner_d, rug_h),
        center=tuple(three_to_blender((cx, ground_y + rug_h * 0.5, cz))),
        bevel=0.004,
        segments=1,
        mat_idx=0,
    )
    _mark_faces_smooth(fs_inner, False)

    # Rounded contrast woven border strips framing all 4 edges (zero overlap with inner field)
    # North & South binding borders
    for sign_z in (-1.0, 1.0):
        bz = cz + sign_z * (inner_d * 0.5 + border_w * 0.5)
        fs = _bm_add_box(
            bm,
            (body_w, border_w, rug_h),
            center=tuple(three_to_blender((cx, ground_y + rug_h * 0.5, bz))),
            bevel=0.0055,
            segments=1,
            mat_idx=1,
        )
        _mark_faces_smooth(fs, True)
    # West & East binding borders (between North & South strips)
    for sign_x in (-1.0, 1.0):
        bx = cx + sign_x * (inner_w * 0.5 + border_w * 0.5)
        fs = _bm_add_box(
            bm,
            (border_w, inner_d, rug_h),
            center=tuple(three_to_blender((bx, ground_y + rug_h * 0.5, cz))),
            bevel=0.0055,
            segments=1,
            mat_idx=1,
        )
        _mark_faces_smooth(fs, True)

    # Delicate braided wool end tassels along West (-3.298..-3.26) & East (-1.24..-1.202) edges
    n_tassels = 14
    z_start = cz - body_d * 0.46
    z_step = (body_d * 0.92) / (n_tassels - 1)
    for side_idx, sign_x in enumerate((-1.0, 1.0)):
        x_root = cx + sign_x * (body_w * 0.5 - 0.002)
        for ti in range(n_tassels):
            tz = z_start + ti * z_step
            t_len = 0.036 + 0.004 * math.sin(ti * 1.9 + side_idx)
            yaw = math.radians(5.5 * math.sin(ti * 2.7 + side_idx * 1.4))
            x_tip = x_root + sign_x * t_len
            z_tip = tz + math.sin(yaw) * t_len
            p0 = three_to_blender((x_root, ground_y + 0.006, tz))
            p1 = three_to_blender((x_tip, ground_y + 0.0042, z_tip))
            _bm_add_swept_tube(
                bm, [p0, p1], [0.0042, 0.0024], segments=4, cap_ends=True, mat_idx=0, smooth=True
            )

    obj = _bmesh_to_mixed_object(bm, "Living_Area_Rug", mats, static_grp, uv_scale=1.2)
    return obj, rug_top_y


# ---------------------------------------------------------------------------
# 2. Living_Sectional_Sofa (min_y = 0.295), Living_Sofa_Pillows, Living_Sofa_Throw
# ---------------------------------------------------------------------------


def _build_living_sectional_sofa(
    rug_top_y: float,
    static_grp: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Museum-grade L-shaped Nordic modular sectional sofa:
    - 8 tapered turned walnut legs (Ø3.6cm -> Ø2.2cm) with brass foot ferrules resting
      strictly on rug top Y = 0.295 (ALL 8 legs physically on the rug!)
    - Recessed solid oiled-walnut architectural plinth rail
    - Plump multi-segment bouclé seat cushions + softly canted ergonomic backrest cushions
      + rounded sculpted upholstered arms with raised piped welt seams.
    Zero overlap with Living_Coffee_Table (X[-2.85..-2.15], Z[-0.55..0.15]) or Floor Lamp.
    """
    bm = bmesh.new()
    mats = [
        pal["boucle_charcoal"],  # 0 - main plush bouclé cushions & arms
        pal["boucle_obsidian"],  # 1 - piped welt seams, deck liner & rear shell
        pal["walnut"],           # 2 - recessed plinth rail & turned tapered legs
        pal["brass"],            # 3 - machined brass leg foot ferrules
    ]

    leg_h = 0.130       # Y: 0.295 .. 0.425
    plinth_h = 0.055    # Y: 0.425 .. 0.480
    plinth_y0 = rug_top_y + leg_h
    plinth_y1 = plinth_y0 + plinth_h  # 0.480

    # 1. 8 tapered turned walnut legs (Ø3.6cm top -> Ø2.2cm foot) with 18mm brass ankle ferrules
    # All 8 coordinates lie physically inside the rug top surface (X[-3.26..-1.24], Z[-1.29..+0.54])!
    leg_coords_xz = [
        # Rear rail (4 legs at Z = -1.24)
        (-3.18, -1.24),
        (-2.52, -1.24),
        (-1.86, -1.24),
        (-1.24, -1.24),
        # Main front rail (2 legs at Z = -0.69)
        (-3.18, -0.69),
        (-2.22, -0.69),
        # Chaise front rail (2 legs at Z = -0.13)
        (-1.69, -0.13),
        (-1.24, -0.13),
    ]
    ferrule_h = 0.020
    # Lathe profiles in Blender local Z (bottom = 0.0 -> exact rug_top_y!)
    ferrule_prof = [
        (0.0110, 0.000),   # Ø2.2cm exact foot bottom
        (0.0118, ferrule_h),
    ]
    wood_leg_prof = [
        (0.0118, ferrule_h),
        (0.0148, leg_h * 0.55),
        (0.0180, leg_h),   # Ø3.6cm top shoulder
    ]
    for lx, lz in leg_coords_xz:
        base_b = tuple(three_to_blender((lx, rug_top_y, lz)))
        _bm_add_lathe(bm, ferrule_prof, center=base_b, segments=10, mat_idx=3, smooth_sides=True)
        _bm_add_lathe(bm, wood_leg_prof, center=base_b, segments=10, mat_idx=2, smooth_sides=True)

    # 2. Recessed oiled-walnut architectural plinth rail (Main + Chaise L-frame)
    # Main plinth: X[-3.25..-1.14] (W=2.11), Z[-1.30..-0.65] (D=0.65)
    fs = _bm_add_box(
        bm,
        (2.11, 0.65, plinth_h),
        center=tuple(three_to_blender((-2.195, plinth_y0 + plinth_h * 0.5, -0.975))),
        bevel=0.004,
        segments=1,
        mat_idx=2,
    )
    _mark_faces_smooth(fs, False)
    # Chaise plinth extension: X[-1.76..-1.14] (W=0.62), Z[-0.65..-0.07] (D=0.58)
    fs = _bm_add_box(
        bm,
        (0.62, 0.58, plinth_h),
        center=tuple(three_to_blender((-1.45, plinth_y0 + plinth_h * 0.5, -0.36))),
        bevel=0.004,
        segments=1,
        mat_idx=2,
    )
    _mark_faces_smooth(fs, False)

    # 3. Upholstered dark bouclé under-deck support & sculptural outer backrest frame
    deck_h = 0.048
    deck_y0 = plinth_y1
    deck_y1 = deck_y0 + deck_h  # 0.528
    fs = _bm_add_box(
        bm,
        (2.22, 0.74, deck_h),
        center=tuple(three_to_blender((-2.20, deck_y0 + deck_h * 0.5, -1.00))),
        bevel=0.008,
        segments=1,
        mat_idx=1,
    )
    _mark_faces_smooth(fs, True)
    fs = _bm_add_box(
        bm,
        (0.69, 0.62, deck_h),
        center=tuple(three_to_blender((-1.45, deck_y0 + deck_h * 0.5, -0.34))),
        bevel=0.008,
        segments=1,
        mat_idx=1,
    )
    _mark_faces_smooth(fs, True)

    # Outer sculpted backrest shell along North edge (X[-3.31..-1.07], Z[-1.38..-1.23], Y[0.48..0.85])
    _bm_add_plump_cushion(
        bm,
        (2.24, 0.145, 0.37),
        center=tuple(three_to_blender((-2.19, 0.665, -1.305))),
        nx=5,
        ny=2,
        nz=2,
        crown_z=0.012,
        bulge_xy=0.006,
        corner_round=0.022,
        piping=False,
        mat_idx=1,
    )

    # 4. Rounded sculpted upholstered armrests (West full-depth arm + East lounge bolster arm)
    _bm_add_plump_cushion(
        bm,
        (0.15, 0.75, 0.245),
        center=tuple(three_to_blender((-3.245, 0.603, -0.99))),
        nx=2,
        ny=5,
        nz=3,
        crown_z=0.018,
        bulge_xy=0.009,
        corner_round=0.028,
        piping=True,
        piping_r=0.0052,
        mat_idx=0,
        piping_mat_idx=1,
    )
    _bm_add_plump_cushion(
        bm,
        (0.125, 0.82, 0.245),
        center=tuple(three_to_blender((-1.122, 0.603, -0.955))),
        nx=2,
        ny=5,
        nz=3,
        crown_z=0.018,
        bulge_xy=0.008,
        corner_round=0.026,
        piping=True,
        piping_r=0.0052,
        mat_idx=0,
        piping_mat_idx=1,
    )

    # 5. Three Plump Multi-Segment Bouclé Seat Cushions with Raised Piped Welt Seams
    seat_h = 0.116
    seat_yc = 0.516 + seat_h * 0.5  # 0.574 -> top ~0.632..0.652
    _bm_add_plump_cushion(
        bm,
        (0.685, 0.60, seat_h),
        center=tuple(three_to_blender((-2.82, seat_yc, -0.908))),
        nx=5,
        ny=4,
        nz=2,
        crown_z=0.020,
        bulge_xy=0.010,
        corner_round=0.024,
        piping=True,
        piping_r=0.0055,
        mat_idx=0,
        piping_mat_idx=1,
    )
    _bm_add_plump_cushion(
        bm,
        (0.675, 0.60, seat_h),
        center=tuple(three_to_blender((-2.13, seat_yc, -0.908))),
        nx=5,
        ny=4,
        nz=2,
        crown_z=0.020,
        bulge_xy=0.010,
        corner_round=0.024,
        piping=True,
        piping_r=0.0055,
        mat_idx=0,
        piping_mat_idx=1,
    )
    _bm_add_plump_cushion(
        bm,
        (0.60, 1.18, seat_h),
        center=tuple(three_to_blender((-1.485, seat_yc, -0.615))),
        nx=5,
        ny=6,
        nz=2,
        crown_z=0.021,
        bulge_xy=0.011,
        corner_round=0.026,
        piping=True,
        piping_r=0.0055,
        mat_idx=0,
        piping_mat_idx=1,
    )

    # 6. Three Softly Canted Ergonomic Backrest Cushions with Raised Piped Welt Seams
    back_specs = [
        (-2.82, 0.675),
        (-2.13, 0.665),
        (-1.485, 0.590),
    ]
    for bx, bw in back_specs:
        _bm_add_plump_cushion(
            bm,
            (bw, 0.145, 0.315),
            center=tuple(three_to_blender((bx, 0.765, -1.165))),
            rot=(math.radians(-13.0), 0.0, 0.0),
            nx=5,
            ny=2,
            nz=4,
            crown_z=0.012,
            bulge_xy=0.016,
            corner_round=0.028,
            piping=True,
            piping_r=0.0050,
            mat_idx=0,
            piping_mat_idx=1,
        )

    return _bmesh_to_mixed_object(bm, "Living_Sectional_Sofa", mats, static_grp, uv_scale=1.0)


def _build_living_sofa_pillows(
    static_grp: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """5 organically pinched & puffed throw cushions with varied lean angles and subtle
    karate-chop crease dimples (terracotta/cognac, cream-bouclé/oatmeal, moss-olive).
    """
    bm = bmesh.new()
    mats = [
        pal["pillow_cognac"],  # 0 - warm terracotta / cognac bouclé
        pal["linen_oatmeal"],  # 1 - cream-oatmeal bouclé
        pal["pillow_moss"],    # 2 - muted Nordic moss-olive
    ]
    # (width, height, thickness, three_pos, rot_xyz_deg, mat_idx, chop_depth)
    pillow_specs = [
        # 1. West corner hero terracotta cushion
        (0.41, 0.39, 0.130, (-2.96, 0.765, -0.995), (-19.0, 4.0, -28.0), 0, 0.092),
        # 2. Cream-bouclé cushion layered softly in front of West seat
        (0.35, 0.33, 0.115, (-2.63, 0.745, -0.945), (-23.0, -3.5, 14.0), 1, 0.072),
        # 3. Sculpted moss-olive lumbar pillow at center seat
        (0.44, 0.27, 0.115, (-2.12, 0.725, -0.985), (-22.0, 1.5, -5.0), 2, 0.052),
        # 4. East chaise corner moss-olive cushion (tucked cleanly into back-east corner)
        (0.40, 0.37, 0.125, (-1.33, 0.765, -1.020), (-18.0, -4.5, 22.0), 2, 0.088),
        # 5. Terracotta accent cushion layered cleanly forward-west (zero overlap with #4!)
        (0.33, 0.31, 0.105, (-1.67, 0.742, -0.925), (-24.0, 3.0, -14.0), 0, 0.078),
    ]
    for pw, ph, pt, pos_3, rot_deg, mi, chop in pillow_specs:
        _bm_add_pinched_pillow(bm, pw, ph, pt, pos_3, rot_deg, mi, grid_n=7, chop_depth=chop)

    return _bmesh_to_object(bm, "Living_Sofa_Pillows", mats, static_grp, smooth=True)


def _build_living_sofa_throw(
    static_grp: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sculpted organic folded ribbed-knit wool throw draped naturally over the chaise
    front edge/corner with soft hanging undulating cloth folds, folded lapel & knit tassels.
    """
    bm = bmesh.new()
    mats = [pal["linen_oatmeal"], pal["throw_camel"]]

    # Continuous centerline drape in Three.js (Z, Y) hugging our plump chaise seat (top ~0.648, bullnose Z=-0.02)
    profile_zy = [
        (-0.56, 0.651),
        (-0.44, 0.652),
        (-0.31, 0.651),
        (-0.18, 0.649),
        (-0.075, 0.644),
        (-0.022, 0.630),
        (0.008, 0.602),
        (0.019, 0.546),
        (0.024, 0.468),
        (0.029, 0.396),
        (0.033, 0.348),
    ]

    x_center = -1.49
    half_w = 0.265
    yaw = math.radians(4.0)
    cy, sy = math.cos(yaw), math.sin(yaw)
    nx = 12

    def _build_ribbed_sheet(
        pts: Sequence[tuple[float, float]],
        sheet_half_w: float,
        thickness: float,
        normal_offset: float,
        stripe_rows: set[int],
        base_mat: int,
        stripe_mat: int,
    ) -> list[tuple[float, float, float]]:
        n_s = len(pts)
        top_grid: list[list[bmesh.types.BMVert]] = []
        bot_grid: list[list[bmesh.types.BMVert]] = []
        hem_points: list[tuple[float, float, float]] = []

        for si, (pz, py) in enumerate(pts):
            if si == 0:
                dz, dy = pts[1][0] - pz, pts[1][1] - py
            elif si == n_s - 1:
                dz, dy = pz - pts[si - 1][0], py - pts[si - 1][1]
            else:
                dz, dy = pts[si + 1][0] - pts[si - 1][0], pts[si + 1][1] - pts[si - 1][1]
            tlen = max(math.hypot(dz, dy), 1e-6)
            nz, ny = -dy / tlen, dz / tlen
            s_frac = si / max(n_s - 1, 1)

            t_row: list[bmesh.types.BMVert] = []
            b_row: list[bmesh.types.BMVert] = []
            for xi in range(nx + 1):
                u = -1.0 + 2.0 * (xi / nx)
                edge_soft = 1.0 - 0.28 * (u ** 4)
                # Macro hanging drape fold + tactile knit rib flute
                pleat = (0.0045 + 0.0075 * s_frac) * math.sin(u * 4.6 + 0.5 + s_frac * 1.5) * edge_soft
                rib = 0.0018 * math.cos(u * math.pi * 6.0)
                width_flare = 1.0 + 0.045 * (s_frac ** 2)
                lx = u * sheet_half_w * width_flare
                rz_off = pz - (-0.28)
                wx = x_center + lx * cy - rz_off * sy
                wz = -0.28 + lx * sy + rz_off * cy
                wy = py

                edge_t = 0.55 if (xi == 0 or xi == nx or si == 0 or si == n_s - 1) else 1.0
                lt = thickness * edge_t
                off_bot = normal_offset + max(0.0, pleat)
                off_top = off_bot + lt + max(0.0, rib)

                t_row.append(bm.verts.new(three_to_blender((wx, wy + ny * off_top, wz + nz * off_top))))
                b_row.append(bm.verts.new(three_to_blender((wx, wy + ny * off_bot, wz + nz * off_bot))))
                if si == n_s - 1:
                    hem_points.append((wx, wy + ny * (off_bot + lt * 0.5), wz + nz * (off_bot + lt * 0.5)))

            top_grid.append(t_row)
            bot_grid.append(b_row)

        for si in range(n_s - 1):
            mi = stripe_mat if si in stripe_rows else base_mat
            for xi in range(nx):
                f1 = bm.faces.new((top_grid[si][xi], top_grid[si][xi + 1], top_grid[si + 1][xi + 1], top_grid[si + 1][xi]))
                f2 = bm.faces.new((bot_grid[si][xi], bot_grid[si + 1][xi], bot_grid[si + 1][xi + 1], bot_grid[si][xi + 1]))
                f1.material_index = mi
                f2.material_index = mi

        for xi in range(nx):
            f_st = bm.faces.new((top_grid[0][xi + 1], top_grid[0][xi], bot_grid[0][xi], bot_grid[0][xi + 1]))
            f_en = bm.faces.new((top_grid[n_s - 1][xi], top_grid[n_s - 1][xi + 1], bot_grid[n_s - 1][xi + 1], bot_grid[n_s - 1][xi]))
            f_st.material_index = base_mat
            f_en.material_index = base_mat
        for si in range(n_s - 1):
            mi = stripe_mat if si in stripe_rows else base_mat
            f_l = bm.faces.new((top_grid[si][0], top_grid[si + 1][0], bot_grid[si + 1][0], bot_grid[si][0]))
            f_r = bm.faces.new((top_grid[si + 1][nx], top_grid[si][nx], bot_grid[si][nx], bot_grid[si + 1][nx]))
            f_l.material_index = mi
            f_r.material_index = mi

        return hem_points

    hem_pts = _build_ribbed_sheet(
        profile_zy,
        sheet_half_w=half_w,
        thickness=0.013,
        normal_offset=0.002,
        stripe_rows={2, 7},
        base_mat=0,
        stripe_mat=1,
    )
    # Soft folded-back top cuff cleanly above primary drape (+17mm -> zero interpenetration)
    _build_ribbed_sheet(
        profile_zy[:5],
        sheet_half_w=half_w * 0.92,
        thickness=0.011,
        normal_offset=0.017,
        stripe_rows={2},
        base_mat=0,
        stripe_mat=1,
    )
    # Hanging knit wool fringe tassels along front lower hem (strictly above rug Y=0.295)
    for ti in range(0, len(hem_pts), 2):
        hx, hy, hz = hem_pts[ti]
        _bm_add_cylinder(
            bm,
            0.0045,
            0.0030,
            0.032,
            center=tuple(three_to_blender((hx, hy - 0.015, hz))),
            segments=5,
            mat_idx=0 if (ti // 2) % 2 == 0 else 1,
        )

    return _bmesh_to_object(bm, "Living_Sofa_Throw", mats, static_grp, smooth=True)


# ---------------------------------------------------------------------------
# 3. Living_Coffee_Table (min_y = 0.295, top = 0.680) & Living_CoffeeTable_Decor
# ---------------------------------------------------------------------------


def _build_living_coffee_table(
    rug_top_y: float,
    static_grp: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, float]:
    """Sculpted pill-shaped solid oiled-walnut coffee table supported by twin fluted
    tambour-ribbed walnut cylinder pedestals on recessed blackened-steel/brass shadow rings.
    Strictly inside Furn_Living_CoffeeTable X[-2.85..-2.15], Z[-0.55..0.15].
    """
    coffee_top_y = 0.680
    cx, cz = -2.50, -0.20
    top_t = 0.036
    plinth_h = 0.012
    ped_h = (coffee_top_y - rug_top_y) - top_t - plinth_h  # 0.337m

    bm = bmesh.new()
    mats = [
        pal["walnut"],          # 0 - solid walnut pill tabletop & tie rail
        pal["walnut_tambour"],  # 1 - fluted tambour cylinder pedestals
        pal["steel_black"],     # 2 - recessed base shadow plinth
        pal["brass"],           # 3 - fine brushed-brass shadow reveal ring
    ]

    # 1. Pill-shaped softly chamfered solid walnut tabletop (0.68m x 0.54m, top flush at 0.680)
    _bm_add_stadium_slab(
        bm,
        length_x=0.68,
        width_y=0.54,
        thickness_z=top_t,
        center=tuple(three_to_blender((cx, coffee_top_y - top_t * 0.5, cz))),
        bevel=0.009,
        arc_segs=14,
        mat_idx=0,
        smooth_sides=True,
    )
    # Recessed underside structural walnut bridge rail connecting the twin pedestals
    fs_rail = _bm_add_box(
        bm,
        (0.36, 0.11, 0.022),
        center=tuple(three_to_blender((cx, coffee_top_y - top_t - 0.011, cz))),
        bevel=0.003,
        segments=1,
        mat_idx=0,
    )
    _mark_faces_smooth(fs_rail, False)

    # 2. Twin Fluted Tambour-Ribbed Cylinder Pedestals (16 crisp vertical flutes each)
    ped_prof = [
        (0.088, 0.0),
        (0.088, 0.018),
        (0.088, ped_h - 0.018),
        (0.088, ped_h),
    ]
    foot_prof = [
        (0.078, 0.0),
        (0.082, plinth_h),
    ]
    for dx in (-0.175, +0.175):
        px = cx + dx
        # Recessed blackened-steel floor disc (exact min_y = rug_top_y = 0.295!)
        _bm_add_lathe(
            bm,
            foot_prof,
            center=tuple(three_to_blender((px, rug_top_y, cz))),
            segments=24,
            mat_idx=2,
            smooth_sides=True,
        )
        # Hairline brushed-brass collar ring right above floor disc
        _bm_add_lathe(
            bm,
            [(0.086, 0.0), (0.086, 0.004)],
            center=tuple(three_to_blender((px, rug_top_y + plinth_h - 0.001, cz))),
            segments=24,
            mat_idx=3,
            smooth_sides=True,
        )
        # Fluted tambour walnut pedestal drum (42 segments -> 14 crisp 3-point convex flutes + shadow valleys!)
        _bm_add_lathe(
            bm,
            ped_prof,
            center=tuple(three_to_blender((px, rug_top_y + plinth_h, cz))),
            segments=42,
            flute_count=14,
            flute_amp=0.0068,
            flute_z_range=(0.006, ped_h - 0.006),
            mat_idx=1,
            smooth_sides=True,
        )

    obj = _bmesh_to_mixed_object(bm, "Living_Coffee_Table", mats, static_grp, uv_scale=1.0)
    return obj, coffee_top_y


def _build_living_coffee_table_decor(
    table_top_y: float,
    static_grp: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Editorial Nordic coffee table vignette flush on table_top_y (0.680):
    - Stacked architectural art monographs (ArchDaily / Kinfolk stepped hardcovers with page blocks)
    - Sculpted travertine two-link architectural knot atop the books
    - Honed travertine recessed oval tray
    - Handmade glazed porcelain espresso cup + crema + curved handle
    - Glossy amber-glass scented candle vessel with beeswax fill & wick
    """
    bm = bmesh.new()
    mats = [
        pal["book_charcoal"],   # 0 - ArchDaily charcoal linen hardcover
        pal["book_cream"],      # 1 - Kinfolk oatmeal linen hardcover
        pal["book_terracotta"], # 2 - Nordic monographs terracotta hardcover
        pal["book_pages"],      # 3 - recessed cream book page blocks
        pal["brass"],           # 4 - gold foil spine band & accents
        pal["travertine"],      # 5 - honed travertine tray & sculptural knot
        pal["porcelain_white"], # 6 - handmade porcelain espresso cup
        pal["espresso_crema"],  # 7 - dark glossy espresso crema
        pal["amber_vessel"],    # 8 - amber-glass candle jar
        pal["beeswax"],         # 9 - candle wax pool
        pal["steel_black"],     # 10 - candle wick
    ]
    cx, cz = -2.50, -0.20

    # 1. Three Stepped Architectural Art Monographs (West half of tabletop)
    # (width_x, depth_z, height_y, yaw_deg, cover_mat_idx)
    books = [
        (0.245, 0.195, 0.025, 3.0, 0),
        (0.215, 0.172, 0.021, 10.5, 1),
        (0.185, 0.148, 0.018, -5.0, 2),
    ]
    cur_y = table_top_y
    bx_stack, bz_stack = cx - 0.145, cz - 0.015
    for bw, bd, bh, deg, c_mi in books:
        yaw = math.radians(deg)
        board_t = 0.0032
        page_h = bh - 2.0 * board_t
        # Clean hardcover boards + cream recessed page block + gold foil spine band
        _bm_add_box(bm, (bw, bd, board_t), center=tuple(three_to_blender((bx_stack, cur_y + board_t * 0.5, bz_stack))), rot=(0.0, 0.0, yaw), mat_idx=c_mi)
        _bm_add_box(bm, (bw - 0.008, bd - 0.008, page_h), center=tuple(three_to_blender((bx_stack, cur_y + bh * 0.5, bz_stack))), rot=(0.0, 0.0, yaw), mat_idx=3)
        _bm_add_box(bm, (bw, bd, board_t), center=tuple(three_to_blender((bx_stack, cur_y + bh - board_t * 0.5, bz_stack))), rot=(0.0, 0.0, yaw), mat_idx=c_mi)
        sp_off = Euler((0.0, 0.0, yaw), "XYZ").to_matrix() @ Vector((0.0, -bd * 0.5 + 0.002, 0.0))
        sp_c = three_to_blender((bx_stack, cur_y + bh * 0.5, bz_stack)) + sp_off
        _bm_add_box(bm, (bw, 0.006, bh), center=tuple(sp_c), rot=(0.0, 0.0, yaw), mat_idx=c_mi)
        band_off = Euler((0.0, 0.0, yaw), "XYZ").to_matrix() @ Vector((0.0, -bd * 0.5 - 0.0008, 0.0))
        band_c = three_to_blender((bx_stack, cur_y + bh * 0.5, bz_stack)) + band_off
        _bm_add_box(bm, (bw * 0.36, 0.0015, 0.004), center=tuple(band_c), rot=(0.0, 0.0, yaw), mat_idx=4)
        cur_y += bh

    # 2. Sculpted Honed-Travertine Two-Link Knot perched cleanly atop the monograph stack
    knot_y = cur_y + 0.032
    _bm_add_torus(
        bm,
        major_r=0.036,
        minor_r=0.0135,
        center=tuple(three_to_blender((bx_stack - 0.018, knot_y, bz_stack))),
        rot=(math.radians(52), math.radians(16), math.radians(18)),
        major_segs=14,
        minor_segs=7,
        mat_idx=5,
    )
    _bm_add_torus(
        bm,
        major_r=0.036,
        minor_r=0.0135,
        center=tuple(three_to_blender((bx_stack + 0.020, knot_y + 0.004, bz_stack + 0.005))),
        rot=(math.radians(-48), math.radians(-22), math.radians(64)),
        major_segs=14,
        minor_segs=7,
        mat_idx=5,
    )

    # 3. Honed Travertine Stoneware Oval Tray (East half of tabletop, recessed interior floor!)
    tx, tz = cx + 0.145, cz - 0.01
    tray_yaw = math.radians(-12.0)
    _bm_add_stadium_slab(
        bm,
        length_x=0.25,
        width_y=0.175,
        thickness_z=0.008,
        center=tuple(three_to_blender((tx, table_top_y + 0.004, tz))),
        rot=(0.0, 0.0, tray_yaw),
        bevel=0.0025,
        arc_segs=8,
        mat_idx=5,
        smooth_sides=True,
    )
    tray_r_seg = 18
    tray_rx, tray_ry = 0.123, 0.086
    rim_t = 0.010
    tray_c_bl = three_to_blender((tx, table_top_y + 0.008, tz))
    rot_m = Euler((0.0, 0.0, tray_yaw), "XYZ").to_matrix()
    # Sculpt oval raised rim directly via 4-loop watertight ring
    rim_loops: list[list[bmesh.types.BMVert]] = []
    for rad_scale, z_off in ((1.0, 0.0), (1.0, 0.011), (0.91, 0.011), (0.91, 0.0)):
        row: list[bmesh.types.BMVert] = []
        for si in range(tray_r_seg):
            ang = (2.0 * math.pi * si) / tray_r_seg
            lx = math.cos(ang) * tray_rx * rad_scale
            ly = math.sin(ang) * tray_ry * rad_scale
            row.append(bm.verts.new(tray_c_bl + rot_m @ Vector((lx, ly, z_off))))
        rim_loops.append(row)
    for k in range(4):
        kn = (k + 1) % 4
        r0, r1 = rim_loops[k], rim_loops[kn]
        for si in range(tray_r_seg):
            sj = (si + 1) % tray_r_seg
            f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
            f.material_index = 5
            f.smooth = True

    tray_floor_y = table_top_y + 0.008

    # 4. Handmade Ceramic Espresso Cup + Dark Crema + Curved Handle resting on tray
    cup_x, cup_z = tx + 0.048, tz + 0.018
    cup_prof = [
        (0.020, 0.000),
        (0.025, 0.014),
        (0.031, 0.046),
        (0.033, 0.062),  # gently flared lip
        (0.029, 0.062),  # rim thickness
        (0.027, 0.050),  # recessed interior wall
    ]
    _bm_add_lathe(
        bm,
        cup_prof,
        center=tuple(three_to_blender((cup_x, tray_floor_y, cup_z))),
        segments=14,
        cap_bottom=True,
        cap_top=False,
        mat_idx=6,
        smooth_sides=True,
    )
    _bm_add_cylinder(
        bm,
        0.0275,
        0.0275,
        0.003,
        center=tuple(three_to_blender((cup_x, tray_floor_y + 0.052, cup_z))),
        segments=12,
        mat_idx=7,
    )
    h_pts = [
        three_to_blender((cup_x + 0.028, tray_floor_y + 0.019, cup_z)),
        three_to_blender((cup_x + 0.044, tray_floor_y + 0.026, cup_z)),
        three_to_blender((cup_x + 0.046, tray_floor_y + 0.044, cup_z)),
        three_to_blender((cup_x + 0.031, tray_floor_y + 0.053, cup_z)),
    ]
    _bm_add_swept_tube(bm, h_pts, 0.0038, segments=5, cap_ends=True, mat_idx=6, smooth=True)

    # 5. Amber-Glass Scented Candle on tray (West-rear of tray)
    can_x, can_z = tx - 0.046, tz - 0.012
    jar_prof = [
        (0.031, 0.000),
        (0.035, 0.008),
        (0.035, 0.072),
        (0.033, 0.076),
        (0.030, 0.076),
        (0.029, 0.064),
    ]
    _bm_add_lathe(
        bm,
        jar_prof,
        center=tuple(three_to_blender((can_x, tray_floor_y, can_z))),
        segments=14,
        cap_bottom=True,
        cap_top=False,
        mat_idx=8,
        smooth_sides=True,
    )
    _bm_add_cylinder(
        bm,
        0.0295,
        0.0295,
        0.004,
        center=tuple(three_to_blender((can_x, tray_floor_y + 0.064, can_z))),
        segments=12,
        mat_idx=9,
    )
    _bm_add_cylinder(
        bm,
        0.0014,
        0.0011,
        0.009,
        center=tuple(three_to_blender((can_x, tray_floor_y + 0.070, can_z))),
        segments=6,
        mat_idx=10,
    )

    return _bmesh_to_mixed_object(bm, "Living_CoffeeTable_Decor", mats, static_grp, uv_scale=1.2)


# ---------------------------------------------------------------------------
# 4. Living_Vinyl_Console, Prop_Vinyl_Player, Living_Speaker_West & East
# ---------------------------------------------------------------------------


def _build_living_vinyl_console(
    ground_y: float,
    static_grp: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, float]:
    """Mid-century fluted tambour oiled-walnut credenza on 4 splayed brass-tipped tapered
    walnut legs, with sliding ribbed tambour doors, brushed-brass edge pulls, lower brass
    record divider bay, and 14 colorful upright vinyl LP sleeves!
    Exact footprint: Furn_Living_VinylConsole X[-3.65..-2.45], Z[-2.92..-2.42], Y[0.28..1.06].
    """
    console_top_y = 1.060
    cx, cz = -3.05, -2.67
    cw, cd = 1.20, 0.50
    leg_h = 0.215       # Y: 0.280 .. 0.495
    cab_y0 = ground_y + leg_h
    cab_h = console_top_y - cab_y0  # 0.565m (Y: 0.495..1.060)

    bm = bmesh.new()
    mats = [
        pal["walnut"],           # 0 - cabinet outer shell, mitered top, splayed legs
        pal["walnut_deep"],      # 1 - recessed dark interior carcass & back panel
        pal["walnut_tambour"],   # 2 - sliding fluted tambour door ribs
        pal["brass"],            # 3 - leg ferrules, edge pulls, LP divider rods
        pal["book_charcoal"],    # 4 - LP sleeve charcoal
        pal["book_cream"],       # 5 - LP sleeve cream
        pal["book_terracotta"],  # 6 - LP sleeve terracotta
        pal["book_slate"],       # 7 - LP sleeve slate blue
        pal["book_ochre"],       # 8 - LP sleeve warm ochre
        pal["pillow_moss"],      # 9 - LP sleeve moss olive
        pal["vinyl_label_crimson"],  # 10 - LP sleeve crimson
    ]

    # 1. 4 splayed tapered mid-century walnut legs with brushed-brass ankle ferrules (exact min_y = 0.280!)
    ferrule_h = 0.032
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            top_x = cx + sx * (cw * 0.43)
            top_z = cz + sy * (cd * 0.38)
            bot_x = top_x + sx * 0.026
            bot_z = top_z + sy * 0.018
            # Split at ferrule junction so bottom stays flush horizontal at Y = ground_y
            t_ferr = ferrule_h / leg_h
            mid_x = bot_x + (top_x - bot_x) * t_ferr
            mid_z = bot_z + (top_z - bot_z) * t_ferr
            p_bot = three_to_blender((bot_x, ground_y, bot_z))
            p_mid = three_to_blender((mid_x, ground_y + ferrule_h, mid_z))
            p_top = three_to_blender((top_x, cab_y0 + 0.008, top_z))
            # Flat horizontal brass floor cap disk + swept brass ferrule + tapered walnut leg
            _bm_add_cylinder(
                bm, 0.0115, 0.0125, 0.006,
                center=tuple(three_to_blender((bot_x, ground_y + 0.003, bot_z))),
                segments=8, mat_idx=3,
            )
            _bm_add_swept_tube(bm, [p_bot + Vector((0, 0, 0.004)), p_mid], [0.0122, 0.0145], segments=8, cap_ends=True, mat_idx=3, smooth=True)
            _bm_add_swept_tube(bm, [p_mid, p_top], [0.0145, 0.0205], segments=8, cap_ends=True, mat_idx=0, smooth=True)

    # Under-cabinet mitered walnut stretcher rail connecting the 4 legs
    fs_ap = _bm_add_box(
        bm,
        (cw * 0.88, cd * 0.78, 0.028),
        center=tuple(three_to_blender((cx, cab_y0 - 0.014, cz))),
        bevel=0.003,
        segments=1,
        mat_idx=0,
    )
    _mark_faces_smooth(fs_ap, False)

    # 2. Chamfered Oiled-Walnut Credenza Carcass (top slab strictly flush at Y = 1.060!)
    t_panel = 0.026
    _mark_faces_smooth(
        _bm_add_box(bm, (cw, cd, t_panel), center=tuple(three_to_blender((cx, console_top_y - t_panel * 0.5, cz))), bevel=0.004, segments=1, mat_idx=0),
        False,
    )
    _mark_faces_smooth(
        _bm_add_box(bm, (cw - 0.010, cd - 0.014, t_panel), center=tuple(three_to_blender((cx, cab_y0 + t_panel * 0.5, cz))), bevel=0.003, segments=1, mat_idx=0),
        False,
    )
    side_h = cab_h - 2.0 * t_panel
    side_yc = cab_y0 + t_panel + side_h * 0.5
    for sx in (-1.0, 1.0):
        _mark_faces_smooth(
            _bm_add_box(bm, (t_panel, cd - 0.016, side_h), center=tuple(three_to_blender((cx + sx * (cw * 0.5 - t_panel * 0.5 - 0.004), side_yc, cz))), bevel=0.003, segments=1, mat_idx=0),
            False,
        )
    # Recessed dark back panel
    _mark_faces_smooth(
        _bm_add_box(bm, (cw - 0.056, 0.018, side_h), center=tuple(three_to_blender((cx, side_yc, cz - cd * 0.5 + 0.020))), mat_idx=1),
        False,
    )
    # Horizontal mid-shelf separating upper sliding tambour doors from lower LP vinyl record bay
    # LP records are 0.315m tall -> lower bay height 0.335m (Y: 0.521..0.856), upper tambour bay Y: 0.876..1.034 (0.158m)
    mid_shelf_y = cab_y0 + t_panel + 0.335  # 0.856
    _mark_faces_smooth(
        _bm_add_box(bm, (cw - 0.056, cd - 0.036, 0.020), center=tuple(three_to_blender((cx, mid_shelf_y + 0.010, cz + 0.004))), bevel=0.002, segments=1, mat_idx=0),
        False,
    )
    # Dark vertical center partition inside upper cabinet
    _mark_faces_smooth(
        _bm_add_box(bm, (0.018, cd - 0.06, 0.158), center=tuple(three_to_blender((cx, mid_shelf_y + 0.020 + 0.079, cz))), mat_idx=1),
        False,
    )

    # 3. Upper Twin Sliding Fluted Tambour Doors (18 vertical half-round ribs + brushed-brass edge pulls!)
    door_y0 = mid_shelf_y + 0.022
    door_h = (console_top_y - t_panel) - door_y0 - 0.002  # ~0.154m
    door_yc = door_y0 + door_h * 0.5
    front_z = cz + cd * 0.5 - 0.020  # slightly recessed inside top overhang lip!

    # Left & Right tambour doors (slightly offset in Z to suggest authentic overlapping sliding track!)
    door_bays = [
        (cx - 0.565, cx - 0.015, front_z - 0.004, cx - 0.028),  # Left sliding door + right edge pull
        (cx + 0.015, cx + 0.565, front_z + 0.004, cx + 0.028),  # Right sliding door + left edge pull
    ]
    for dx0, dx1, dz_plane, pull_x in door_bays:
        bw = dx1 - dx0
        # Backing board behind tambour ribs
        _mark_faces_smooth(
            _bm_add_box(bm, (bw, 0.010, door_h), center=tuple(three_to_blender((0.5 * (dx0 + dx1), door_yc, dz_plane - 0.007))), mat_idx=1),
            False,
        )
        # 10 crisp vertical rounded walnut tambour slats per door (20 total across credenza!)
        n_ribs = 10
        rib_pitch = bw / n_ribs
        rib_r = rib_pitch * 0.44
        for ri in range(n_ribs):
            rx = dx0 + (ri + 0.5) * rib_pitch
            _mark_faces_smooth(
                _bm_add_cylinder(
                    bm,
                    rib_r,
                    rib_r,
                    door_h - 0.002,
                    center=tuple(three_to_blender((rx, door_yc, dz_plane))),
                    segments=6,
                    mat_idx=2,
                ),
                True,
            )
        # Sleek brushed-brass recessed edge pull bar
        _mark_faces_smooth(
            _bm_add_box(bm, (0.012, 0.014, door_h * 0.62), center=tuple(three_to_blender((pull_x, door_yc, dz_plane + 0.009))), bevel=0.002, segments=1, mat_idx=3),
            False,
        )

    # 4. Lower Open LP Record Bay: 3 Brushed-Brass Divider Rods + 14 Colorful Vinyl LP Sleeves!
    bay_floor_y = cab_y0 + t_panel  # 0.521
    bay_ceil_y = mid_shelf_y        # 0.856
    # 3 slender vertical U-shaped brushed-brass dividers
    for div_x in (cx - 0.30, cx, cx + 0.30):
        pts_u = [
            three_to_blender((div_x, bay_floor_y, cz + 0.16)),
            three_to_blender((div_x, bay_floor_y + 0.25, cz + 0.16)),
            three_to_blender((div_x, bay_floor_y + 0.25, cz - 0.14)),
            three_to_blender((div_x, bay_floor_y, cz - 0.14)),
        ]
        _bm_add_swept_tube(bm, pts_u, 0.0038, segments=6, cap_ends=True, mat_idx=3, smooth=True)

    # 14 colorful upright vinyl LP record sleeves (31cm x 31cm) arranged across the 4 bay cubbies!
    lp_specs = [
        # Cubby 1 (West: cx-0.55..cx-0.31) - 4 sleeves leaning gently left
        (cx - 0.505, -5.5, 4, 0.01),
        (cx - 0.470, -4.0, 6, -0.01),
        (cx - 0.435, -3.0, 5, 0.015),
        (cx - 0.398, -6.0, 8, 0.00),
        # Cubby 2 (cx-0.29..cx-0.01) - 4 sleeves leaning right against divider
        (cx - 0.215, 7.5, 7, 0.01),
        (cx - 0.178, 5.0, 10, -0.005),
        (cx - 0.142, 3.0, 5, 0.018),
        (cx - 0.105, 1.5, 4, 0.002),
        # Cubby 3 (cx+0.01..cx+0.29) - 3 sleeves
        (cx + 0.065, -4.5, 9, 0.012),
        (cx + 0.102, -3.0, 8, -0.008),
        (cx + 0.140, -1.5, 6, 0.016),
        # Cubby 4 (East: cx+0.31..cx+0.55) - 3 sleeves leaning cleanly
        (cx + 0.365, -5.0, 4, 0.008),
        (cx + 0.404, -3.5, 5, -0.006),
        (cx + 0.445, -7.0, 10, 0.014),
    ]
    lp_h = 0.308
    lp_d = 0.308
    for lx, tilt_deg, mi, z_jit in lp_specs:
        tilt_rad = math.radians(tilt_deg)
        # Keep bottom edge strictly >= bay_floor_y despite tilt
        y_lift = abs(math.sin(tilt_rad)) * 0.005 + lp_h * 0.5 * math.cos(tilt_rad) + 0.001
        _mark_faces_smooth(
            _bm_add_box(
                bm,
                (0.0075, lp_d, lp_h),
                center=tuple(three_to_blender((lx, bay_floor_y + y_lift, cz + 0.045 + z_jit))),
                rot=(0.0, tilt_rad, 0.0),
                mat_idx=mi,
            ),
            False,
        )

    obj = _bmesh_to_mixed_object(bm, "Living_Vinyl_Console", mats, static_grp, uv_scale=1.0)
    return obj, console_top_y


def _build_prop_vinyl_player(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Audiophile Turntable (`Prop_Vinyl_Player`) at EXACT pivot [-3.05, 1.09, -2.67]:
    - Chamfered solid walnut plinth on 4 isolated brushed-aluminum & brass feet (min_y = 1.06)
    - Machined aluminum strobe-dot platter (`Prop_Vinyl_Platter`) + matte vinyl LP + printed
      crimson/amber label + brass record weight clamp
    - Gimbaled S-curve tonearm (`Prop_Vinyl_Tonearm`) at EXACT gimbal pivot [-2.855, 1.098, -2.765]
      with graduated brass counterweight & exact -22 deg groove swing math
    - Glowing amber strobe LED (`Emissive_Vinyl_LED`)
    - Minimalist brushed-brass "Now Playing" display easel & stacked vinyl sleeves on console top.
    """
    pivot = _get_prop_pivot(layout, "Prop_Vinyl_Player", (-3.05, 1.09, -2.67))
    console_top_y = 1.06
    z_floor = console_top_y - pivot[1]  # exact -0.030m in local Blender Z

    root = _create_empty("Prop_Vinyl_Player", pivot, groups["Cabin_Static"])

    # 1. Turntable plinth, isolation feet, controls, gimbal collar & tabletop vinyl styling
    bm = bmesh.new()
    mats = [
        pal["walnut"],               # 0 - chamfered solid walnut plinth
        pal["steel_black"],          # 1 - motor sub-deck, gimbal collar, rubber rings
        pal["chrome_steel"],         # 2 - brushed/machined aluminum isolation feet & switches
        pal["brass"],                # 3 - speed dial, strobe bezel, display easel
        pal["book_charcoal"],        # 4 - LP sleeve
        pal["book_cream"],           # 5 - LP sleeve
        pal["book_terracotta"],      # 6 - LP sleeve
        pal["book_slate"],           # 7 - LP sleeve
        pal["vinyl_label_crimson"],  # 8 - Now Playing hero album sleeve
    ]

    px = 0.035
    pw, pd = 0.45, 0.36
    foot_h = 0.006
    ph = 0.024
    # Exact check: z_floor (-0.030) + foot_h (0.006) + ph (0.024) = 0.000!
    plinth_z0 = z_floor + foot_h
    plinth_z1 = plinth_z0 + ph  # exact 0.000m!

    # 4 machined brushed-aluminum isolation feet with rubber rings flush at z_floor
    foot_prof = [
        (0.0175, 0.000),
        (0.0185, 0.0025),
        (0.0155, foot_h),
    ]
    for fx in (px - pw * 0.41, px + pw * 0.41):
        for fy in (-pd * 0.39, pd * 0.39):
            _bm_add_lathe(bm, foot_prof, center=(fx, fy, z_floor), segments=10, mat_idx=2, smooth_sides=True)

    # Chamfered walnut plinth + recessed dark aluminum sub-chassis plate
    _mark_faces_smooth(
        _bm_add_box(bm, (pw, pd, ph), center=(px, 0.0, plinth_z0 + ph * 0.5), bevel=0.005, segments=1, mat_idx=0),
        False,
    )
    _bm_add_cylinder(bm, 0.157, 0.157, 0.003, center=(0.0, 0.0, plinth_z1 + 0.0015), segments=24, mat_idx=1)

    # Stationary gimbal mounting collar at exact (gx=0.195, gy=0.095) -> world [-2.855, 1.098, -2.765]
    gx, gy = 0.195, 0.095
    _bm_add_lathe(
        bm,
        [(0.028, 0.0), (0.026, 0.004), (0.021, 0.008)],
        center=(gx, gy, plinth_z1),
        segments=14,
        mat_idx=1,
        smooth_sides=True,
    )
    _bm_add_cylinder(bm, 0.004, 0.004, 0.018, center=(gx, -0.045, plinth_z1 + 0.009), segments=6, mat_idx=1)
    _bm_add_box(bm, (0.013, 0.007, 0.005), center=(gx, -0.045, plinth_z1 + 0.018), mat_idx=3)

    _bm_add_lathe(
        bm,
        [(0.0145, 0.0), (0.0145, 0.004), (0.0125, 0.012)],
        center=(0.210, -0.125, plinth_z1),
        segments=12,
        mat_idx=3,
        smooth_sides=True,
    )
    _bm_add_box(bm, (0.014, 0.056, 0.003), center=(0.232, -0.045, plinth_z1 + 0.0015), mat_idx=1)
    _bm_add_box(bm, (0.011, 0.014, 0.008), center=(0.232, -0.045, plinth_z1 + 0.005), mat_idx=2)
    _bm_add_lathe(
        bm,
        [(0.012, 0.0), (0.011, 0.011), (0.0075, 0.013)],
        center=(-0.145, -0.140, plinth_z1),
        segments=10,
        mat_idx=3,
        smooth_sides=True,
    )

    # Minimal brushed-brass "Now Playing" LP easel: low front cradle lip + rear angled A-frame backrest (zero sleeve clip!)
    easel_x = 0.415
    easel_yaw = math.radians(-8.0)
    em_rot = Euler((0.0, 0.0, easel_yaw), "XYZ").to_matrix()
    def _easel_pt(lx: float, ly: float, lz: float) -> Vector:
        return Vector((easel_x, -0.02, z_floor)) + em_rot @ Vector((lx, ly, lz))

    # Flat base bar + low front retaining ledge (1.8cm tall, cradling sleeve bottom edge cleanly)
    _bm_add_box(bm, (0.16, 0.075, 0.006), center=tuple(_easel_pt(0.0, 0.015, 0.003)), rot=(0.0, 0.0, easel_yaw), mat_idx=3)
    _bm_add_box(bm, (0.16, 0.006, 0.018), center=tuple(_easel_pt(0.0, -0.020, 0.012)), rot=(0.0, 0.0, easel_yaw), mat_idx=3)
    # Rear wire support easel strictly behind the leaning sleeve (+Y_local)
    for ex_s in (-0.052, +0.052):
        _bm_add_swept_tube(
            bm,
            [_easel_pt(ex_s, 0.012, 0.006), _easel_pt(ex_s, 0.056, 0.165), _easel_pt(ex_s, 0.095, 0.006)],
            0.0030,
            segments=5,
            cap_ends=True,
            mat_idx=3,
            smooth=True,
        )
    # Hero "Now Playing" LP sleeve leaning back cleanly against rear easel struts
    _mark_faces_smooth(
        _bm_add_box(
            bm,
            (0.282, 0.007, 0.282),
            center=tuple(_easel_pt(0.0, 0.018, 0.146)),
            rot=(math.radians(-14.0), 0.0, easel_yaw),
            mat_idx=8,
        ),
        False,
    )
    for i, smi in enumerate((4, 5, 6)):
        sz = 0.0065
        _mark_faces_smooth(
            _bm_add_box(
                bm,
                (0.275, 0.275, sz),
                center=(-0.375, 0.01 + (i - 1) * 0.008, z_floor + (i + 0.5) * sz),
                rot=(0.0, 0.0, math.radians((i - 1) * 5.0)),
                mat_idx=smi,
            ),
            False,
        )

    _bmesh_to_mixed_object(bm, "Vinyl_Plinth_Body", mats, root)

    # 2. Independently Pivoted S-Curve Tonearm: Prop_Vinyl_Tonearm
    bm_arm = bmesh.new()
    arm_mats = [pal["steel_black"], pal["chrome_steel"], pal["brass"]]
    _bm_add_lathe(bm_arm, [(0.012, 0.0), (0.011, 0.025)], center=(0.0, 0.0, 0.0), segments=12, mat_idx=1, smooth_sides=True)
    _bm_add_hollow_ring(bm_arm, 0.013, 0.018, 0.010, center=(0.0, 0.0, 0.023), rot=(0.0, math.radians(90), 0.0), segments=12, mat_idx=0)
    _bm_add_lathe(
        bm_arm,
        [(0.0115, -0.013), (0.014, -0.011), (0.014, 0.011), (0.012, 0.013)],
        center=(0.0, 0.043, 0.023),
        rot=(math.radians(90), 0.0, 0.0),
        segments=12,
        mat_idx=2,
        smooth_sides=True,
    )
    _bm_add_cylinder(
        bm_arm, 0.0146, 0.0146, 0.004,
        center=(0.0, 0.029, 0.023),
        rot=(math.radians(90), 0.0, 0.0),
        segments=12, mat_idx=0,
    )
    arm_pts = [
        Vector((0.000, 0.044, 0.023)),
        Vector((0.000, 0.000, 0.023)),
        Vector((0.005, -0.058, 0.0225)),
        Vector((0.005, -0.108, 0.0215)),
        Vector((-0.002, -0.148, 0.0195)),
        Vector((-0.012, -0.184, 0.0165)),
    ]
    _bm_add_swept_tube(bm_arm, arm_pts, 0.0031, segments=8, cap_ends=True, mat_idx=1, smooth=True)
    _mark_faces_smooth(
        _bm_add_box(
            bm_arm,
            (0.016, 0.032, 0.010),
            center=(-0.017, -0.197, 0.015),
            rot=(0.0, 0.0, math.radians(-19.0)),
            bevel=0.002,
            segments=1,
            mat_idx=0,
        ),
        False,
    )
    _bm_add_swept_tube(
        bm_arm,
        [Vector((-0.010, -0.193, 0.018)), Vector((0.000, -0.195, 0.019)), Vector((0.007, -0.200, 0.022))],
        0.0015,
        segments=5,
        cap_ends=True,
        mat_idx=2,
        smooth=True,
    )
    _bm_add_cylinder(
        bm_arm, 0.0016, 0.0006, 0.0045,
        center=(-0.018, -0.201, 0.0092),
        segments=6, mat_idx=2,
    )
    _bmesh_to_mixed_object(
        bm_arm,
        "Prop_Vinyl_Tonearm",
        arm_mats,
        root,
        location=(gx, gy, plinth_z1 + 0.008),
    )

    # 3. Spinning Machined Strobe-Dot Platter + 12" LP + Printed Crimson/Amber Label + Brass Clamp
    bm_pl = bmesh.new()
    pl_mats = [
        pal["chrome_steel"],
        pal["vinyl_black"],
        pal["vinyl_label_crimson"],
        pal["vinyl_label"],
        pal["brass"],
    ]
    platter_prof = [
        (0.1525, plinth_z1 + 0.002),
        (0.1525, plinth_z1 + 0.0045),
        (0.1505, plinth_z1 + 0.0115),
        (0.1485, plinth_z1 + 0.0130),
    ]
    _bm_add_lathe(
        bm_pl,
        platter_prof,
        center=(0.0, 0.0, 0.0),
        segments=28,
        flute_count=28,
        flute_amp=0.0012,
        flute_z_range=(plinth_z1 + 0.004, plinth_z1 + 0.0115),
        mat_idx=0,
        smooth_sides=True,
    )
    lp_prof = [
        (0.1480, plinth_z1 + 0.0130),
        (0.1480, plinth_z1 + 0.0160),
        (0.1400, plinth_z1 + 0.0156),
        (0.0520, plinth_z1 + 0.0156),
    ]
    _bm_add_lathe(bm_pl, lp_prof, center=(0.0, 0.0, 0.0), segments=28, mat_idx=1, smooth_sides=True)
    _bm_add_cylinder(bm_pl, 0.050, 0.050, 0.0014, center=(0.0, 0.0, plinth_z1 + 0.0164), segments=20, mat_idx=2)
    _bm_add_cylinder(bm_pl, 0.032, 0.032, 0.0010, center=(0.0, 0.0, plinth_z1 + 0.0172), segments=18, mat_idx=3)
    clamp_prof = [
        (0.018, plinth_z1 + 0.0174),
        (0.018, plinth_z1 + 0.023),
        (0.014, plinth_z1 + 0.028),
        (0.0032, plinth_z1 + 0.034),
    ]
    _bm_add_lathe(bm_pl, clamp_prof, center=(0.0, 0.0, 0.0), segments=14, mat_idx=4, smooth_sides=True)
    _bmesh_to_mixed_object(bm_pl, "Prop_Vinyl_Platter", pl_mats, root)

    # 4. Glowing Amber Strobe LED: Emissive_Vinyl_LED
    bm_led = bmesh.new()
    _bm_add_sphere(bm_led, (0.0055, 0.0055, 0.0045), center=(-0.145, -0.140, plinth_z1 + 0.0135), u_segments=8, v_segments=6, mat_idx=0)
    _bmesh_to_object(bm_led, "Emissive_Vinyl_LED", [pal["emissive_amber_led"]], root, smooth=True)
    emissives.append("Emissive_Vinyl_LED")

    return root


def _build_living_floorstanding_speakers(
    ground_y: float,
    static_grp: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> list[bpy.types.Object]:
    """Pair of Sculpted 3-Way Audiophile Floorstanding Speakers (`Living_Speaker_West` at X=-3.87,
    `Living_Speaker_East` at X=-2.23, Z=-2.72, min_y=0.28, H=0.90m):
    - Blackened-steel outrigger plinth on 4 machined brass floor isolation spikes
    - Chamfered oiled-walnut tower cabinet with recessed satin-black front acoustic baffle
    - Visible sculpted recessed copper/bronze midrange & dual bass woofer cones with black
      rubber roll surrounds + recessed brass dome tweeter waveguide!
    """
    created: list[bpy.types.Object] = []
    w, d, total_h = 0.22, 0.25, 0.90  # top at Y = 1.18m
    spike_h = 0.022
    plinth_h = 0.016
    cab_y0 = ground_y + spike_h + plinth_h  # 0.318
    cab_h = total_h - spike_h - plinth_h    # 0.862

    for spk_name, sx in (("Living_Speaker_West", -3.87), ("Living_Speaker_East", -2.23)):
        sz = -2.72
        bm = bmesh.new()
        mats = [
            pal["walnut_deep"],      # 0 - chamfered audiophile walnut tower cabinet
            pal["steel_black"],      # 1 - outrigger plinth & recessed satin-black front baffle
            pal["copper_speaker"],   # 2 - sculpted copper/bronze midrange & woofer cones
            pal["rubber_mat"],       # 3 - curved rubber roll surrounds
            pal["brass"],            # 4 - isolation spikes, tweeter dome, phase plugs, trim rings
        ]

        # 1. 4 machined brass acoustic isolation spikes (tips exact at ground_y = 0.280!)
        for dx in (-w * 0.44, +w * 0.44):
            for dz in (-d * 0.42, +d * 0.42):
                _bm_add_lathe(
                    bm,
                    [(0.0020, 0.0), (0.0085, spike_h)],
                    center=tuple(three_to_blender((sx + dx, ground_y, sz + dz))),
                    segments=8,
                    mat_idx=4,
                    smooth_sides=True,
                )
        # Blackened-steel outrigger plinth plate
        _mark_faces_smooth(
            _bm_add_box(bm, (w + 0.018, d + 0.014, plinth_h), center=tuple(three_to_blender((sx, ground_y + spike_h + plinth_h * 0.5, sz))), bevel=0.003, segments=1, mat_idx=1),
            False,
        )

        # 2. Chamfered Walnut Cabinet (built with generous acoustic front bevels)
        # Main cabinet body depth 0.232m so front recessed baffle + proud 3-way driver baskets fit within D=0.255m!
        cab_d = d - 0.018
        cab_cz = sz - 0.009
        _mark_faces_smooth(
            _bm_add_box(bm, (w, cab_d, cab_h), center=tuple(three_to_blender((sx, cab_y0 + cab_h * 0.5, cab_cz))), bevel=0.014, segments=1, mat_idx=0),
            False,
        )
        # Recessed satin-black front baffle plate (+Z_three / -Y_bl), with proud chamfered bezel frame
        baffle_front_z = cab_cz + cab_d * 0.5 + 0.002
        _mark_faces_smooth(
            _bm_add_box(bm, (w - 0.036, 0.006, cab_h - 0.036), center=tuple(three_to_blender((sx, cab_y0 + cab_h * 0.5, baffle_front_z - 0.001))), mat_idx=1),
            False,
        )

        # Proud acoustic driver pods: driver rings sit 22mm forward of baffle so concave copper cones
        # recede cleanly to +2mm IN FRONT of the black baffle (100% visible recessed copper cones + brass plugs!)
        front_rot = (math.radians(90.0), 0.0, 0.0)
        face_z = baffle_front_z + 0.020

        # 3a. Top Brushed-Brass Dome Tweeter in shallow waveguide (Y = 1.075)
        tw_c = tuple(three_to_blender((sx, 1.075, baffle_front_z + 0.008)))
        _bm_add_lathe(
            bm,
            [(0.034, -0.008), (0.034, 0.004), (0.027, 0.005), (0.019, -0.002)],
            center=tw_c,
            rot=front_rot,
            segments=16,
            cap_bottom=False,
            cap_top=False,
            mat_idx=1,
            smooth_sides=True,
        )
        _bm_add_lathe(
            bm,
            [(0.019, -0.002), (0.014, 0.006), (0.001, 0.011)],
            center=tw_c,
            rot=front_rot,
            segments=14,
            cap_bottom=False,
            cap_top=True,
            mat_idx=4,
            smooth_sides=True,
        )

        # 3b. Sculpted 3-Way Recessed Copper/Bronze Midrange + Dual Bass Woofer Cones
        drivers = [
            (0.925, 0.056, 0.017),
            (0.725, 0.068, 0.018),
            (0.520, 0.068, 0.018),
        ]
        for dy, r_out, c_dep in drivers:
            dc = tuple(three_to_blender((sx, dy, face_z)))
            r_surr_in = r_out * 0.80
            r_cap = r_out * 0.24
            # Matte-black machined outer driver basket housing bridging baffle -> driver bezel
            _bm_add_lathe(
                bm,
                [(r_out * 1.04, -0.020), (r_out * 1.04, 0.002), (r_out * 0.96, 0.002)],
                center=dc,
                rot=front_rot,
                segments=18,
                cap_bottom=False,
                cap_top=False,
                mat_idx=1,
                smooth_sides=True,
            )
            # Outer brushed-brass bezel ring cleanly framing each driver
            _bm_add_hollow_ring(bm, r_out * 0.95, r_out * 1.03, 0.004, center=tuple(three_to_blender((sx, dy, face_z + 0.002))), rot=front_rot, segments=18, mat_idx=4)
            # Convex black rubber roll surround bulging forward (+Z_three)
            surr_prof = [
                (r_out * 0.96, 0.001),
                (r_out * 0.88, 0.0075),
                (r_surr_in, 0.001),
            ]
            _bm_add_lathe(bm, surr_prof, center=dc, rot=front_rot, segments=18, cap_bottom=False, cap_top=False, mat_idx=3, smooth_sides=True)
            # Visible sculpted concave copper/bronze woofer cone receding cleanly in front of baffle!
            cone_prof = [
                (r_surr_in, 0.001),
                (r_out * 0.54, -c_dep * 0.52),
                (r_cap, -c_dep),
            ]
            _bm_add_lathe(bm, cone_prof, center=dc, rot=front_rot, segments=18, cap_bottom=False, cap_top=False, mat_idx=2, smooth_sides=True)
            # Machined brass phase-plug bullet dome at cone apex
            plug_prof = [
                (r_cap, -c_dep),
                (r_cap * 0.72, -c_dep + 0.009),
                (0.001, -c_dep + 0.015),
            ]
            _bm_add_lathe(bm, plug_prof, center=dc, rot=front_rot, segments=12, cap_bottom=False, cap_top=True, mat_idx=4, smooth_sides=True)

        _bm_add_hollow_ring(
            bm, 0.018, 0.024, 0.006,
            center=tuple(three_to_blender((sx, 0.390, baffle_front_z + 0.003))),
            rot=front_rot, segments=14, mat_idx=1,
        )
        _bm_add_box(bm, (0.044, 0.004, 0.010), center=tuple(three_to_blender((sx, 0.345, baffle_front_z + 0.003))), mat_idx=4)

        created.append(_bmesh_to_mixed_object(bm, spk_name, mats, static_grp, uv_scale=1.0))

    return created


# ---------------------------------------------------------------------------
# 5. Prop_Espresso_Bar (min_y = 0.28, pivot [-1.62, 1.06, -2.69])
# ---------------------------------------------------------------------------


def _build_prop_espresso_bar(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Luxury Chrome & Walnut E61 Espresso Bar (`Prop_Espresso_Bar`):
    - Exact pivot [-1.62, 1.06, -2.69], footprint X[-2.00..-1.24], Z[-2.94..-2.44], min_y = 0.28
    - Fluted walnut coffee cabinet on tapered turned walnut legs topped with thick honed
      travertine slab (flush top Y = 1.06 -> local z = 0.000)
    - Architectural Chrome & Walnut E61 Espresso Machine: protruding E61 grouphead + brew lever,
      twin recessed analog dials, walnut-handled bottomless portafilter, curved brass steam wand +
      steel frothing pitcher, dark-roast bean mound inside translucent glass bean hopper,
      stainless cup-warmer rail with stacked porcelain demitasse cups & saucers, walnut knock-box
      & calibrated tamper, gooseneck pour-over kettle, Espresso_Glass_Carafe (Mat_Int_Glass_Carafe),
      ceramic espresso cup centered at EXACT [-1.62, 1.12, -2.62], and Emissive_Espresso_LED!
    """
    pivot = _get_prop_pivot(layout, "Prop_Espresso_Bar", (-1.62, 1.06, -2.69))
    ground_y = float(layout["architecture"]["groundFloorY"])  # 0.28
    z_floor = ground_y - pivot[1]  # exact -0.780m; travertine top is local z = 0.000m

    root = _create_empty("Prop_Espresso_Bar", pivot, groups["Cabin_Static"])

    bm = bmesh.new()
    mats = [
        pal["walnut"],           # 0 - cabinet carcass, turned legs, walnut accents, knock-box
        pal["walnut_deep"],      # 1 - dark cabinet interior
        pal["walnut_tambour"],   # 2 - fluted tambour door front
        pal["travertine"],       # 3 - thick honed travertine countertop slab
        pal["chrome_steel"],     # 4 - polished/brushed E61 chrome housing, pitcher, rails
        pal["steel_black"],      # 5 - drip grate, gooseneck kettle, knock bar, rubber feet
        pal["brass"],            # 6 - leg ferrules, E61 brew cap, steam wand, dial bezels, pulls
        pal["porcelain_white"],  # 7 - glazed white porcelain espresso cup & stacked demitasses
        pal["espresso_crema"],   # 8 - espresso crema, coffee pool & dark-roast bean mound
        pal["clock_dial"],       # 9 - recessed analog pressure gauge faces
        pal["ceramic_dark"],     # 10 - matte dark V60 dripper & coffee canister
    ]

    # 1. Fluted Walnut Coffee Cabinet on 4 Tapered Turned Walnut Legs + Honed Travertine Slab
    cw, cd = 0.76, 0.50
    leg_h = 0.145
    top_t = 0.032
    cab_h = (0.0 - z_floor) - leg_h - top_t  # 0.603m
    cab_z0 = z_floor + leg_h
    cab_zc = cab_z0 + cab_h * 0.5

    # 4 tapered turned walnut legs with brass ferrules (exact bottom z = z_floor -> Y = 0.280!)
    for lx in (-cw * 0.43, +cw * 0.43):
        for ly in (-cd * 0.40, +cd * 0.40):
            _bm_add_lathe(bm, [(0.011, 0.0), (0.012, 0.022)], center=(lx, ly, z_floor), segments=8, mat_idx=6, smooth_sides=True)
            _bm_add_lathe(bm, [(0.012, 0.022), (0.0185, leg_h)], center=(lx, ly, z_floor), segments=8, mat_idx=0, smooth_sides=True)
    for lx in (-cw * 0.43, +cw * 0.43):
        _bm_add_box(bm, (0.018, cd * 0.80, 0.018), center=(lx, 0.0, z_floor + 0.062), mat_idx=5)
    _bm_add_box(bm, (cw * 0.86, 0.018, 0.018), center=(0.0, +cd * 0.16, z_floor + 0.062), mat_idx=5)

    # Cabinet carcass (back, left, right, bottom, right open display shelf)
    pt = 0.024
    _mark_faces_smooth(_bm_add_box(bm, (cw - 0.014, pt, cab_h), center=(0.0, cd * 0.5 - pt * 0.5 - 0.008, cab_zc), mat_idx=1), False)
    _mark_faces_smooth(_bm_add_box(bm, (pt, cd - 0.020, cab_h), center=(-cw * 0.5 + pt * 0.5 + 0.006, 0.0, cab_zc), mat_idx=0), False)
    _mark_faces_smooth(_bm_add_box(bm, (pt, cd - 0.020, cab_h), center=(+cw * 0.5 - pt * 0.5 - 0.006, 0.0, cab_zc), mat_idx=0), False)
    _mark_faces_smooth(_bm_add_box(bm, (cw - 0.018, cd - 0.020, pt), center=(0.0, 0.0, cab_z0 + pt * 0.5), mat_idx=0), False)
    _mark_faces_smooth(_bm_add_box(bm, (0.020, cd - 0.044, cab_h - pt), center=(0.02, 0.004, cab_zc + pt * 0.4), mat_idx=1), False)

    # Left bay: upper drawer + lower fluted tambour walnut door with brass pulls
    door_w = 0.355
    door_cx = -0.175
    door_front_y = -cd * 0.5 + 0.018
    _mark_faces_smooth(_bm_add_box(bm, (door_w, 0.018, 0.135), center=(door_cx, door_front_y, cab_z0 + cab_h - 0.074), bevel=0.002, segments=1, mat_idx=0), False)
    _mark_faces_smooth(_bm_add_box(bm, (0.11, 0.012, 0.009), center=(door_cx, door_front_y - 0.012, cab_z0 + cab_h - 0.074), mat_idx=6), False)
    lower_h = cab_h - 0.175
    lower_zc = cab_z0 + pt + lower_h * 0.5
    _mark_faces_smooth(_bm_add_box(bm, (door_w, 0.012, lower_h), center=(door_cx, door_front_y + 0.004, lower_zc), mat_idx=1), False)
    n_flutes = 9
    f_step = door_w / n_flutes
    for fi in range(n_flutes):
        fx = door_cx - door_w * 0.5 + (fi + 0.5) * f_step
        _mark_faces_smooth(_bm_add_cylinder(bm, f_step * 0.44, f_step * 0.44, lower_h - 0.004, center=(fx, door_front_y - 0.002, lower_zc), segments=6, mat_idx=2), True)
    _mark_faces_smooth(_bm_add_box(bm, (0.010, 0.013, 0.13), center=(door_cx + door_w * 0.44, door_front_y - 0.013, lower_zc + 0.05), mat_idx=6), False)

    # Right open cubby: walnut mid-shelf + 2 porcelain cups & dark stoneware bean tin
    shelf_z = cab_z0 + cab_h * 0.48
    _mark_faces_smooth(_bm_add_box(bm, (0.315, cd - 0.048, 0.020), center=(0.195, 0.0, shelf_z), mat_idx=0), False)
    for cx_c in (0.125, 0.225):
        _bm_add_lathe(bm, [(0.024, 0.0), (0.032, 0.068), (0.028, 0.068)], center=(cx_c, -0.04, shelf_z + 0.010), segments=10, mat_idx=7, smooth_sides=True)
    _bm_add_lathe(bm, [(0.046, 0.0), (0.046, 0.132)], center=(0.24, 0.05, cab_z0 + pt), segments=12, mat_idx=10, smooth_sides=True)
    _bm_add_lathe(bm, [(0.047, 0.0), (0.045, 0.018)], center=(0.24, 0.05, cab_z0 + pt + 0.132), segments=12, mat_idx=6, smooth_sides=True)

    # Thick beveled honed travertine / marble countertop slab (top strictly flush at local z = 0.000!)
    _mark_faces_smooth(
        _bm_add_box(bm, (cw, cd, top_t), center=(0.0, 0.0, -top_t * 0.5), bevel=0.005, segments=1, mat_idx=3),
        False,
    )

    # 2. Architectural Chrome & Walnut E61 Espresso Machine
    mx, my = -0.050, 0.055
    mw, md, mh = 0.285, 0.245, 0.335
    drip_h = 0.026

    _mark_faces_smooth(_bm_add_box(bm, (mw - 0.008, 0.155, drip_h), center=(mx, -0.058, drip_h * 0.5), bevel=0.003, segments=1, mat_idx=4), False)
    _mark_faces_smooth(_bm_add_box(bm, (mw - 0.034, 0.125, 0.004), center=(mx, -0.066, drip_h + 0.001), mat_idx=5), False)
    _mark_faces_smooth(_bm_add_box(bm, (mw, md, mh), center=(mx, my, drip_h + mh * 0.5), bevel=0.008, segments=1, mat_idx=4), False)
    for side in (-1.0, 1.0):
        _mark_faces_smooth(
            _bm_add_box(bm, (0.013, md - 0.028, mh - 0.030), center=(mx + side * (mw * 0.5 + 0.005), my, drip_h + mh * 0.5), bevel=0.0035, segments=1, mat_idx=0),
            False,
        )

    top_z = drip_h + mh
    rail_z = top_z + 0.022
    for rx in (mx - mw * 0.43, mx + mw * 0.43):
        _bm_add_cylinder(bm, 0.0032, 0.0032, 0.024, center=(rx, my - md * 0.36, top_z + 0.012), segments=6, mat_idx=4)
        _bm_add_cylinder(bm, 0.0032, 0.0032, 0.024, center=(rx, my + md * 0.36, top_z + 0.012), segments=6, mat_idx=4)
        _bm_add_tube(bm, (rx, my - md * 0.36, rail_z), (rx, my + md * 0.36, rail_z), 0.0032, segments=6, mat_idx=4)
    _bm_add_tube(bm, (mx - mw * 0.43, my + md * 0.36, rail_z), (mx + mw * 0.43, my + md * 0.36, rail_z), 0.0032, segments=6, mat_idx=4)
    for ci, cx_w in enumerate((mx + 0.015, mx + 0.085)):
        _bm_add_lathe(bm, [(0.030, 0.0), (0.035, 0.005)], center=(cx_w, my + 0.01, top_z), segments=10, mat_idx=7, smooth_sides=True)
        _bm_add_lathe(bm, [(0.025, 0.005), (0.020, 0.044)], center=(cx_w, my + 0.01, top_z), segments=10, mat_idx=7, smooth_sides=True)
        if ci == 0:
            _bm_add_lathe(bm, [(0.023, 0.044), (0.018, 0.078)], center=(cx_w, my + 0.01, top_z), segments=10, mat_idx=7, smooth_sides=True)

    hop_x, hop_y = mx - 0.072, my + 0.020
    _bm_add_lathe(bm, [(0.032, 0.0), (0.030, 0.018)], center=(hop_x, hop_y, top_z), segments=12, mat_idx=5, smooth_sides=True)
    # Dark-roast coffee bean mound tucked cleanly 5mm INSIDE the translucent glass hopper cone!
    _bm_add_lathe(
        bm,
        [(0.024, 0.018), (0.034, 0.054), (0.030, 0.072), (0.002, 0.082)],
        center=(hop_x, hop_y, top_z),
        segments=12,
        mat_idx=8,
        smooth_sides=True,
    )

    gx, gy = 0.00, -0.070
    _mark_faces_smooth(_bm_add_box(bm, (0.078, 0.062, 0.088), center=(gx, gy + 0.024, 0.252), bevel=0.005, segments=1, mat_idx=4), False)
    e61_prof = [(0.035, 0.194), (0.038, 0.206), (0.035, 0.278), (0.031, 0.288)]
    _bm_add_lathe(bm, e61_prof, center=(gx, gy, 0.0), segments=14, mat_idx=4, smooth_sides=True)
    _bm_add_lathe(bm, [(0.029, 0.288), (0.024, 0.302), (0.014, 0.306)], center=(gx, gy, 0.0), segments=12, mat_idx=6, smooth_sides=True)
    _bm_add_cylinder(bm, 0.011, 0.011, 0.022, center=(gx + 0.042, gy, 0.236), rot=(0.0, math.radians(90), 0.0), segments=10, mat_idx=4)
    _bm_add_swept_tube(bm, [(gx + 0.050, gy, 0.236), (gx + 0.058, gy - 0.035, 0.215)], [0.0038, 0.0032], segments=6, mat_idx=4, smooth=True)
    _bm_add_sphere(bm, 0.009, center=(gx + 0.058, gy - 0.039, 0.212), u_segments=8, v_segments=6, mat_idx=0)

    _bm_add_lathe(bm, [(0.034, 0.168), (0.037, 0.192)], center=(gx, gy, 0.0), segments=14, mat_idx=4, smooth_sides=True)
    _bm_add_hollow_ring(bm, 0.026, 0.033, 0.010, center=(gx, gy, 0.165), segments=14, mat_idx=4)
    pf_pts = [
        Vector((gx - 0.016, gy - 0.026, 0.180)),
        Vector((gx - 0.034, gy - 0.058, 0.176)),
        Vector((gx - 0.056, gy - 0.102, 0.168)),
        Vector((gx - 0.072, gy - 0.132, 0.162)),
    ]
    _bm_add_swept_tube(bm, pf_pts[:2], [0.0075, 0.0082], segments=8, mat_idx=4, smooth=True)
    _bm_add_swept_tube(bm, pf_pts[1:], [0.0095, 0.0135, 0.0120], segments=8, mat_idx=0, smooth=True)
    _bm_add_sphere(bm, 0.0115, center=tuple(pf_pts[-1]), u_segments=8, v_segments=5, mat_idx=6)

    sw_pts = [
        Vector((mx - 0.095, my - md * 0.5, 0.258)),
        Vector((mx - 0.108, my - md * 0.5 - 0.028, 0.244)),
        Vector((mx - 0.116, my - md * 0.5 - 0.042, 0.185)),
        Vector((mx - 0.122, my - md * 0.5 - 0.048, 0.118)),
    ]
    _bm_add_lathe(bm, [(0.017, 0.0), (0.015, 0.022)], center=(mx - 0.095, my - md * 0.5, 0.296), rot=(math.radians(90), 0.0, 0.0), segments=10, mat_idx=6, smooth_sides=True)
    _bm_add_swept_tube(bm, sw_pts, [0.0048, 0.0044, 0.0042, 0.0052], segments=6, cap_ends=True, mat_idx=6, smooth=True)
    pit_x, pit_y = mx - 0.098, -0.068
    pit_prof = [(0.032, 0.000), (0.033, 0.014), (0.027, 0.092), (0.024, 0.092), (0.024, 0.078)]
    _bm_add_lathe(bm, pit_prof, center=(pit_x, pit_y, drip_h + 0.002), segments=12, cap_bottom=True, cap_top=False, mat_idx=4, smooth_sides=True)
    _bm_add_swept_tube(
        bm,
        [(pit_x - 0.027, pit_y, drip_h + 0.080), (pit_x - 0.044, pit_y, drip_h + 0.062), (pit_x - 0.032, pit_y, drip_h + 0.026)],
        0.0036, segments=5, mat_idx=4, smooth=True,
    )

    dial_y = my - md * 0.5
    for g_off, needle_ang in ((-0.036, 38.0), (+0.068, -28.0)):
        _bm_add_hollow_ring(bm, 0.016, 0.021, 0.009, center=(mx + g_off, dial_y - 0.003, 0.312), rot=(math.radians(90), 0.0, 0.0), segments=12, mat_idx=6)
        _bm_add_cylinder(bm, 0.0165, 0.0165, 0.003, center=(mx + g_off, dial_y - 0.004, 0.312), rot=(math.radians(90), 0.0, 0.0), segments=12, mat_idx=9)
        nr = math.radians(needle_ang)
        _bm_add_box(bm, (0.002, 0.002, 0.013), center=(mx + g_off + math.sin(nr) * 0.003, dial_y - 0.0065, 0.312 + math.cos(nr) * 0.003), rot=(0.0, nr, 0.0), mat_idx=6)

    # 3. Ceramic Espresso Cup centered at EXACT world [-1.62, 1.12, -2.62] -> local (0.00, -0.070, +0.060)
    cup_z0 = drip_h + 0.002
    _bm_add_lathe(bm, [(0.030, 0.0), (0.044, 0.005), (0.024, 0.003)], center=(gx, gy, cup_z0), segments=14, mat_idx=7, smooth_sides=True)
    cup_prof = [(0.019, 0.004), (0.024, 0.018), (0.031, 0.062), (0.027, 0.062), (0.026, 0.050)]
    _bm_add_lathe(bm, cup_prof, center=(gx, gy, cup_z0), segments=14, cap_bottom=True, cap_top=False, mat_idx=7, smooth_sides=True)
    _bm_add_cylinder(bm, 0.0268, 0.0268, 0.003, center=(gx, gy, cup_z0 + 0.052), segments=12, mat_idx=8)
    _bm_add_swept_tube(
        bm,
        [(gx + 0.027, gy, cup_z0 + 0.020), (gx + 0.043, gy, cup_z0 + 0.036), (gx + 0.029, gy, cup_z0 + 0.054)],
        0.0038, segments=5, mat_idx=7, smooth=True,
    )

    # 4a. Pour-Over Station
    px, py = 0.225, -0.045
    _bm_add_cylinder(bm, 0.058, 0.058, 0.006, center=(px, py, 0.003), segments=14, mat_idx=5)
    _bm_add_cylinder(bm, 0.046, 0.041, 0.052, center=(px, py, 0.009 + 0.026), segments=14, mat_idx=8)
    _bm_add_hollow_ring(bm, 0.032, 0.041, 0.007, center=(px, py, 0.144), segments=14, mat_idx=6)
    _bm_add_lathe(
        bm,
        [(0.015, 0.146), (0.052, 0.218), (0.048, 0.218), (0.014, 0.152)],
        center=(px, py, 0.0),
        segments=16,
        flute_count=8,
        flute_amp=0.0018,
        cap_bottom=False,
        cap_top=False,
        mat_idx=10,
        smooth_sides=True,
    )

    # 4b. Sculpted Matte-Black Gooseneck Pour-Over Kettle
    kx, ky = 0.24, 0.125
    kettle_prof = [(0.064, 0.000), (0.066, 0.012), (0.056, 0.112), (0.041, 0.132)]
    _bm_add_lathe(bm, kettle_prof, center=(kx, ky, 0.0), segments=14, mat_idx=5, smooth_sides=True)
    _bm_add_lathe(bm, [(0.007, 0.132), (0.016, 0.145), (0.012, 0.156)], center=(kx, ky, 0.0), segments=10, mat_idx=0, smooth_sides=True)
    spout_pts = [
        Vector((kx - 0.022, ky - 0.055, 0.024)),
        Vector((kx - 0.032, ky - 0.090, 0.056)),
        Vector((kx - 0.034, ky - 0.105, 0.118)),
        Vector((kx - 0.036, ky - 0.122, 0.140)),
    ]
    _bm_add_swept_tube(bm, spout_pts, [0.0085, 0.0062, 0.0052, 0.0046], segments=6, cap_ends=True, mat_idx=5, smooth=True)
    kh_pts = [
        Vector((kx + 0.054, ky + 0.015, 0.106)),
        Vector((kx + 0.095, ky + 0.022, 0.092)),
        Vector((kx + 0.094, ky + 0.022, 0.034)),
        Vector((kx + 0.062, ky + 0.015, 0.022)),
    ]
    _bm_add_swept_tube(bm, kh_pts, 0.0065, segments=6, cap_ends=True, mat_idx=5, smooth=True)

    # 4c. Walnut Knock-Box & Calibrated Tamper (zero coplanar corner overlap!)
    kbx, kby = 0.255, -0.175
    kb_w, kb_d, kb_h = 0.125, 0.105, 0.072
    wt = 0.011
    _mark_faces_smooth(_bm_add_box(bm, (kb_w - 2.0 * wt, kb_d - 2.0 * wt, 0.010), center=(kbx, kby, 0.005), mat_idx=0), False)
    _mark_faces_smooth(_bm_add_box(bm, (kb_w, wt, kb_h), center=(kbx, kby - kb_d * 0.5 + wt * 0.5, kb_h * 0.5), mat_idx=0), False)
    _mark_faces_smooth(_bm_add_box(bm, (kb_w, wt, kb_h), center=(kbx, kby + kb_d * 0.5 - wt * 0.5, kb_h * 0.5), mat_idx=0), False)
    _mark_faces_smooth(_bm_add_box(bm, (wt, kb_d - 2.0 * wt, kb_h), center=(kbx - kb_w * 0.5 + wt * 0.5, kby, kb_h * 0.5), mat_idx=0), False)
    _mark_faces_smooth(_bm_add_box(bm, (wt, kb_d - 2.0 * wt, kb_h), center=(kbx + kb_w * 0.5 - wt * 0.5, kby, kb_h * 0.5), mat_idx=0), False)
    _bm_add_cylinder(bm, 0.0085, 0.0085, kb_w - 2.0 * wt, center=(kbx, kby, kb_h - 0.016), rot=(0.0, math.radians(90), 0.0), segments=10, mat_idx=5)

    tpx, tpy = 0.140, -0.175
    _bm_add_lathe(bm, [(0.027, 0.000), (0.027, 0.012), (0.023, 0.016)], center=(tpx, tpy, 0.0), segments=12, mat_idx=4, smooth_sides=True)
    _bm_add_lathe(
        bm,
        [(0.023, 0.016), (0.011, 0.028), (0.0175, 0.068), (0.004, 0.086)],
        center=(tpx, tpy, 0.0),
        segments=12,
        mat_idx=0,
        smooth_sides=True,
    )

    _bmesh_to_mixed_object(bm, "Espresso_Bar_Counter", mats, root)

    # 5. Translucent Glass Vessels (`Espresso_Glass_Carafe`, Mat_Int_Glass_Carafe)
    bm_gl = bmesh.new()
    carafe_prof = [(0.052, 0.007), (0.057, 0.036), (0.044, 0.095), (0.035, 0.132), (0.039, 0.144)]
    _bm_add_lathe(bm_gl, carafe_prof, center=(px, py, 0.0), segments=18, cap_bottom=True, cap_top=False, mat_idx=0, smooth_sides=True)
    _bm_add_swept_tube(
        bm_gl,
        [(px + 0.037, py, 0.128), (px + 0.066, py, 0.104), (px + 0.068, py, 0.058), (px + 0.052, py, 0.028)],
        0.0048, segments=6, cap_ends=True, mat_idx=0, smooth=True,
    )
    hopper_prof = [(0.031, top_z + 0.016), (0.054, top_z + 0.106), (0.056, top_z + 0.114), (0.050, top_z + 0.118)]
    _bm_add_lathe(bm_gl, hopper_prof, center=(hop_x, hop_y, 0.0), segments=14, cap_bottom=False, cap_top=True, mat_idx=0, smooth_sides=True)
    _bmesh_to_object(bm_gl, "Espresso_Glass_Carafe", [pal["glass_carafe"]], root, smooth=True)

    # 6. Warm Brew-Ready Indicator LED: Emissive_Espresso_LED
    bm_led = bmesh.new()
    _bm_add_cylinder(
        bm_led, 0.0062, 0.0062, 0.005,
        center=(mx - 0.105, dial_y - 0.004, 0.340),
        rot=(math.radians(90), 0.0, 0.0),
        segments=8, mat_idx=0,
    )
    _bm_add_box(bm_led, (0.040, 0.004, 0.0045), center=(mx + 0.015, dial_y - 0.003, 0.340), mat_idx=0)
    _bmesh_to_object(bm_led, "Emissive_Espresso_LED", [pal["emissive_espresso_led"]], root, smooth=True)
    emissives.append("Emissive_Espresso_LED")

    return root


# ---------------------------------------------------------------------------
# 6. Living_Houseplant_Tall & Living_Houseplant_Corner (3D Sculpted Fiddle-Leaf Fig)
# ---------------------------------------------------------------------------


def _build_living_houseplants(
    ground_y: float,
    static_grp: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> list[bpy.types.Object]:
    """Build both sculptural indoor architectural houseplants (ZERO flat cutout planes!):
    1. `Living_Houseplant_Tall` at [-0.92, 0.28, -2.66]:
       Ribbed matte-terracotta cylinder pot nested in crossed oiled-walnut dowel plant stand,
       dark soil bed, curved branching woody stems, and 28 sculpted 3D arched fiddle-leaf fig leaves!
       Strictly inside Furn_Living_Houseplant_Tall X[-1.13..-0.71], Z[-2.87..-2.45], Y[0.28..1.30].
    2. `Living_Houseplant_Corner` at [-3.82, 0.28, 1.52]:
       Sculpted ribbed matte-terracotta planter bowl + dark soil + 16 lush curved architectural
       broad leaves (clear of West wall, South wall, Hearth Tool Stand & Front Entry Corridor).
    """
    created: list[bpy.types.Object] = []

    # --- A. Living_Houseplant_Tall (Ficus lyrata in ribbed terracotta & walnut dowel stand) ---
    tx, tz = -0.92, -2.66
    c_bl = three_to_blender((tx, ground_y, tz))
    bm_t = bmesh.new()
    mats_t = [
        pal["terracotta_ribbed"],  # 0 - sculpted ribbed matte-terracotta cylinder pot
        pal["walnut"],             # 1 - crossed oiled-walnut mid-century dowel stand
        pal["soil"],               # 2 - dark organic potting soil bed
        pal["walnut_deep"],        # 3 - curved branching woody fiddle-leaf trunk & stems
        pal["foliage_indoor"],     # 4 - glossy 3D curved fiddle-leaf fig blades
    ]

    # 1. Crossed oiled-walnut dowel mid-century plant stand (exact bottom Y = 0.280!)
    stand_r = 0.138
    leg_h = 0.265
    for k in range(4):
        ang = k * math.pi * 0.5 + math.pi * 0.25
        lx = tx + math.cos(ang) * stand_r
        lz = tz + math.sin(ang) * stand_r
        _bm_add_lathe(
            bm_t,
            [(0.011, 0.0), (0.014, leg_h)],
            center=tuple(three_to_blender((lx, ground_y, lz))),
            segments=8,
            mat_idx=1,
            smooth_sides=True,
        )
    for ang in (math.pi * 0.25, math.pi * 0.75):
        dx = math.cos(ang) * stand_r
        dz = math.sin(ang) * stand_r
        _bm_add_swept_tube(
            bm_t,
            [three_to_blender((tx - dx, ground_y + 0.088, tz - dz)), three_to_blender((tx + dx, ground_y + 0.088, tz + dz))],
            0.012,
            segments=6,
            cap_ends=True,
            mat_idx=1,
            smooth=True,
        )

    # 2. Sculpted Ribbed Matte-Terracotta Cylinder Pot (14 crisp vertical artisan ribs)
    pot_y0 = ground_y + 0.092
    pot_prof = [
        (0.112, 0.000),
        (0.124, 0.018),
        (0.126, 0.214),
        (0.132, 0.234),
        (0.115, 0.236),
        (0.112, 0.212),
    ]
    _bm_add_lathe(
        bm_t,
        pot_prof,
        center=tuple(three_to_blender((tx, pot_y0, tz))),
        segments=42,
        flute_count=14,
        flute_amp=0.0052,
        flute_z_range=(0.014, 0.216),
        cap_bottom=True,
        cap_top=False,
        mat_idx=0,
        smooth_sides=True,
    )
    soil_y = pot_y0 + 0.212
    _bm_add_lathe(
        bm_t,
        [(0.114, 0.0), (0.085, 0.016), (0.004, 0.022)],
        center=tuple(three_to_blender((tx, soil_y, tz))),
        segments=12,
        cap_bottom=False,
        cap_top=True,
        mat_idx=2,
        smooth_sides=True,
    )

    trunk_pts = [
        three_to_blender((tx + 0.000, soil_y + 0.010, tz + 0.000)),
        three_to_blender((tx - 0.010, soil_y + 0.145, tz + 0.008)),
        three_to_blender((tx + 0.006, soil_y + 0.295, tz - 0.012)),
        three_to_blender((tx + 0.014, soil_y + 0.435, tz + 0.006)),
        three_to_blender((tx + 0.004, soil_y + 0.565, tz + 0.002)),
    ]
    _bm_add_swept_tube(bm_t, trunk_pts, [0.0165, 0.0135, 0.0110, 0.0082, 0.0052], segments=6, mat_idx=3, smooth=True)

    branches = [
        ([(0.002, 0.23, -0.004), (-0.055, 0.34, 0.032), (-0.092, 0.46, 0.048)], [0.0095, 0.0070, 0.0042]),
        ([(0.005, 0.27, -0.010), (0.058, 0.38, 0.038), (0.088, 0.50, 0.052)], [0.0090, 0.0065, 0.0040]),
        ([(0.006, 0.31, -0.012), (-0.048, 0.42, -0.055), (-0.075, 0.54, -0.078)], [0.0085, 0.0062, 0.0038]),
        ([(0.012, 0.38, 0.002), (0.052, 0.48, -0.042), (0.072, 0.58, -0.058)], [0.0080, 0.0058, 0.0036]),
    ]
    branch_nodes: list[tuple[Vector, float]] = []
    for b_offs, b_rads in branches:
        b_pts = [three_to_blender((tx + ox, soil_y + oy, tz + oz)) for ox, oy, oz in b_offs]
        _bm_add_swept_tube(bm_t, b_pts, b_rads, segments=5, mat_idx=3, smooth=True)
        for bi in (1, 2):
            ox, _, oz = b_offs[bi]
            branch_nodes.append((b_pts[bi], math.atan2(-oz, ox)))

    # 4. 28 Sculpted Arched 3D Fiddle-Leaf Fig Leaves distributed naturally along trunk & branches!
    up_z = Vector((0.0, 0.0, 1.0))
    golden_ang = 2.3999632
    for i in range(12):
        frac = i / 11.0
        wy = soil_y + 0.165 + frac * 0.425
        ang = i * golden_ang + 0.35
        stem_off = 0.014 * math.sin(frac * math.pi)
        base_p = three_to_blender((tx + math.cos(ang) * stem_off, wy, tz - math.sin(ang) * stem_off))
        pitch_up = 0.34 + 0.26 * frac
        fwd = Vector((math.cos(ang), math.sin(ang), pitch_up)).normalized()
        l_len = 0.155 - 0.035 * frac + 0.014 * math.sin(i * 2.1)
        l_wid = l_len * 0.64
        tip_pet = base_p + fwd * 0.018
        _bm_add_swept_tube(bm_t, [base_p, tip_pet], [0.0028, 0.0018], segments=4, cap_ends=False, mat_idx=3, smooth=True)
        _bm_add_botanical_leaf(
            bm_t,
            tip_pet,
            fwd,
            up_z,
            length=l_len,
            width=l_wid,
            arch=0.22,
            droop=0.26 - 0.06 * frac,
            cup=0.14,
            variant="fiddle",
            mat_idx=4,
            clamp_center_bl=c_bl,
            clamp_max_r=0.202,
        )

    for bi, (b_pos, base_ang) in enumerate(branch_nodes):
        for li in range(2):
            ang = base_ang + (li - 0.5) * 1.15 + bi * 0.22
            pitch_up = 0.28 + 0.24 * li + (0.14 if bi % 2 == 1 else 0.0)
            fwd = Vector((math.cos(ang), math.sin(ang), pitch_up)).normalized()
            l_len = 0.132 - 0.016 * (bi % 2) + 0.010 * li
            l_wid = l_len * 0.66
            tip_pet = b_pos + fwd * 0.015
            _bm_add_swept_tube(bm_t, [b_pos, tip_pet], [0.0024, 0.0016], segments=4, cap_ends=False, mat_idx=3, smooth=True)
            _bm_add_botanical_leaf(
                bm_t,
                tip_pet,
                fwd,
                up_z,
                length=l_len,
                width=l_wid,
                arch=0.20,
                droop=0.24,
                cup=0.13,
                variant="fiddle",
                mat_idx=4,
                clamp_center_bl=c_bl,
                clamp_max_r=0.202,
            )

    created.append(_bmesh_to_mixed_object(bm_t, "Living_Houseplant_Tall", mats_t, static_grp, uv_scale=1.5))

    # --- B. Living_Houseplant_Corner (SW glass corner: [-3.82, 0.28, 1.52]) ---
    cx2, cz2 = -3.82, 1.52
    c2_bl = three_to_blender((cx2, ground_y, cz2))
    bm_c = bmesh.new()
    bowl_prof = [
        (0.098, 0.000),
        (0.144, 0.115),
        (0.140, 0.205),
        (0.135, 0.236),
        (0.123, 0.236),
        (0.120, 0.205),
    ]
    _bm_add_lathe(
        bm_c,
        bowl_prof,
        center=tuple(c2_bl),
        segments=36,
        flute_count=12,
        flute_amp=0.0050,
        flute_z_range=(0.022, 0.218),
        cap_bottom=True,
        cap_top=False,
        mat_idx=0,
        smooth_sides=True,
    )
    soil2_y = ground_y + 0.208
    _bm_add_lathe(
        bm_c,
        [(0.122, 0.0), (0.090, 0.016), (0.004, 0.022)],
        center=tuple(three_to_blender((cx2, soil2_y, cz2))),
        segments=12,
        cap_bottom=False,
        cap_top=True,
        mat_idx=2,
        smooth_sides=True,
    )
    for i in range(16):
        tier = i // 6
        ang = i * golden_ang + 0.6
        r_stem = 0.020 + 0.028 * (2 - tier)
        stem_h = 0.095 + 0.085 * tier + 0.022 * math.sin(i * 1.7)
        p0 = three_to_blender((cx2 + math.cos(ang) * 0.015, soil2_y + 0.008, cz2 - math.sin(ang) * 0.015))
        p1 = three_to_blender((cx2 + math.cos(ang) * r_stem, soil2_y + stem_h, cz2 - math.sin(ang) * r_stem))
        _bm_add_swept_tube(bm_c, [p0, p1], [0.0040, 0.0025], segments=4, cap_ends=False, mat_idx=3, smooth=True)
        pitch_up = 0.20 + 0.28 * tier
        fwd = Vector((math.cos(ang), math.sin(ang), pitch_up)).normalized()
        l_len = 0.165 - 0.022 * tier + 0.012 * math.cos(i * 2.3)
        l_wid = l_len * 0.62
        _bm_add_botanical_leaf(
            bm_c,
            p1,
            fwd,
            up_z,
            length=l_len,
            width=l_wid,
            arch=0.22,
            droop=0.30 - 0.06 * tier,
            cup=0.14,
            variant="broad",
            mat_idx=4,
            clamp_center_bl=c2_bl,
            clamp_max_r=0.204,
        )

    created.append(_bmesh_to_mixed_object(bm_c, "Living_Houseplant_Corner", mats_t, static_grp, uv_scale=1.5))
    return created


# ---------------------------------------------------------------------------
# 7. Living_Floor_Lamp (min_y = 0.28) & Emissive_Floor_Lamp_Bulb
# ---------------------------------------------------------------------------


def _build_living_floor_lamp(
    ground_y: float,
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Sculptural Nordic Arc Floor Lamp (`Living_Floor_Lamp` + `Emissive_Floor_Lamp_Bulb`):
    - Heavy honed-travertine cylinder base (exact min_y = 0.280) with brass top collar
    - Graceful sweeping brushed-brass curved arc stem peaking at Y = 1.77m
    - Pleated oatmeal-linen drum shade (36 crisp sinusoidal pleats) with internal brass spider
      ring & turned brass finial
    - Warm recessed `Emissive_Floor_Lamp_Bulb` under `Lights_Emissive`!
    Strictly clear of West Wall (X=-4.16), Sofa AABB (min_X=-3.32), and Firewood Cradle (Z=-0.42).
    """
    static_grp = groups["Cabin_Static"]
    emissive_grp = groups["Lights_Emissive"]

    bx, bz = -3.76, -1.24
    sx, sz = -3.55, -1.16  # Shade radius 0.182 -> max_X = -3.368 (< Sofa min_X = -3.32 by 4.8cm!)
    base_h = 0.220
    shade_y0 = 1.400
    shade_y1 = 1.635
    shade_h = shade_y1 - shade_y0

    bm = bmesh.new()
    mats = [
        pal["travertine"],     # 0 - heavy honed travertine cylinder base
        pal["brass"],          # 1 - sweeping brushed-brass curved arc stem, spider & finial
        pal["linen_oatmeal"],  # 2 - pleated oatmeal-linen drum shade
        pal["steel_black"],    # 3 - inset felt base pad & lamp socket core
    ]

    # 1. Heavy Honed-Travertine Cylinder Base (exact min_y = 0.280)
    _bm_add_lathe(
        bm,
        [(0.128, 0.000), (0.130, 0.005)],
        center=tuple(three_to_blender((bx, ground_y, bz))),
        segments=18,
        mat_idx=3,
        smooth_sides=True,
    )
    trav_prof = [(0.134, 0.005), (0.136, 0.012), (0.136, base_h - 0.010), (0.130, base_h)]
    _bm_add_lathe(bm, trav_prof, center=tuple(three_to_blender((bx, ground_y, bz))), segments=20, mat_idx=0, smooth_sides=True)
    _bm_add_lathe(
        bm,
        [(0.036, base_h), (0.030, base_h + 0.016), (0.016, base_h + 0.024)],
        center=tuple(three_to_blender((bx, ground_y, bz))),
        segments=12,
        mat_idx=1,
        smooth_sides=True,
    )
    _bm_add_lathe(bm, [(0.0145, 0.0), (0.0145, 0.065)], center=tuple(three_to_blender((bx, 1.06, bz))), segments=10, mat_idx=1, smooth_sides=True)

    # 2. Graceful Sweeping Brushed-Brass Curved Arc Stem (cubic Bezier sampled smoothly)
    p0 = Vector((bx, ground_y + base_h + 0.018, bz))
    c0 = Vector((bx, 1.24, bz))
    c1 = Vector((bx - 0.015, 1.78, bz - 0.01))
    c2 = Vector((sx - 0.01, 1.84, sz))
    c3 = Vector((sx, shade_y1 + 0.018, sz))
    arc_pts_bl: list[Vector] = [three_to_blender(p0), three_to_blender((bx, 0.85, bz))]
    n_arc = 11
    for i in range(n_arc + 1):
        t = i / n_arc
        u = 1.0 - t
        pt = (u ** 3) * c0 + 3.0 * (u ** 2) * t * c1 + 3.0 * u * (t ** 2) * c2 + (t ** 3) * c3
        arc_pts_bl.append(three_to_blender(pt))
    _bm_add_swept_tube(bm, arc_pts_bl, 0.0085, segments=8, cap_ends=True, mat_idx=1, smooth=True)

    # 3. Pleated Oatmeal-Linen Drum Shade (watertight double-walled thin pleated drum, 26 crisp pleats!)
    n_pleats = 26
    n_seg = n_pleats * 2
    r_bot = 0.180
    r_top = 0.162
    pleat_amp = 0.0055
    wall_t = 0.0045
    shade_c_bl = three_to_blender((sx, shade_y0, sz))

    bot_out: list[bmesh.types.BMVert] = []
    top_out: list[bmesh.types.BMVert] = []
    bot_in: list[bmesh.types.BMVert] = []
    top_in: list[bmesh.types.BMVert] = []
    for si in range(n_seg):
        ang = (2.0 * math.pi * si) / n_seg
        ca, sa = math.cos(ang), math.sin(ang)
        wave = pleat_amp if (si % 2 == 0) else -pleat_amp
        rb = r_bot + wave
        rt = r_top + wave * 0.9
        bot_out.append(bm.verts.new(shade_c_bl + Vector((ca * rb, sa * rb, 0.0))))
        top_out.append(bm.verts.new(shade_c_bl + Vector((ca * rt, sa * rt, shade_h))))
        bot_in.append(bm.verts.new(shade_c_bl + Vector((ca * (rb - wall_t), sa * (rb - wall_t), 0.0))))
        top_in.append(bm.verts.new(shade_c_bl + Vector((ca * (rt - wall_t), sa * (rt - wall_t), shade_h))))

    for si in range(n_seg):
        sj = (si + 1) % n_seg
        # Outer pleated wall, inner wall, top rim cap, bottom rim cap
        for verts_q in (
            (bot_out[si], bot_out[sj], top_out[sj], top_out[si]),
            (bot_in[sj], bot_in[si], top_in[si], top_in[sj]),
            (top_in[si], top_out[si], top_out[sj], top_in[sj]),
            (bot_out[si], bot_in[si], bot_in[sj], bot_out[sj]),
        ):
            f = bm.faces.new(verts_q)
            f.material_index = 2
            f.smooth = True

    # Internal brushed-brass top spider ring, 3 spokes, E27 socket cup & turned top brass finial
    _bm_add_hollow_ring(
        bm, r_top - 0.012, r_top - 0.004, 0.005,
        center=tuple(three_to_blender((sx, shade_y1 - 0.022, sz))),
        segments=18, mat_idx=1,
    )
    for k in range(3):
        ang = k * (2.0 * math.pi / 3.0)
        p_in = three_to_blender((sx, shade_y1 - 0.022, sz))
        p_out = three_to_blender((sx + math.cos(ang) * (r_top - 0.008), shade_y1 - 0.022, sz + math.sin(ang) * (r_top - 0.008)))
        _bm_add_tube(bm, p_in, p_out, 0.0024, segments=5, mat_idx=1)
    _bm_add_lathe(
        bm,
        [(0.022, shade_y1 - 0.062), (0.022, shade_y1 - 0.015), (0.014, shade_y1 + 0.008)],
        center=tuple(three_to_blender((sx, 0.0, sz))),
        segments=10,
        mat_idx=1,
        smooth_sides=True,
    )
    _bm_add_lathe(
        bm,
        [(0.015, shade_y1 + 0.008), (0.011, shade_y1 + 0.024), (0.014, shade_y1 + 0.036), (0.003, shade_y1 + 0.048)],
        center=tuple(three_to_blender((sx, 0.0, sz))),
        segments=10,
        mat_idx=1,
        smooth_sides=True,
    )

    lamp_obj = _bmesh_to_mixed_object(bm, "Living_Floor_Lamp", mats, static_grp, uv_scale=1.2)

    # 4. Warm Recessed Emissive_Floor_Lamp_Bulb inside shade
    bm_em = bmesh.new()
    _bm_add_sphere(
        bm_em,
        (0.044, 0.044, 0.052),
        center=tuple(three_to_blender((sx, shade_y0 + shade_h * 0.44, sz))),
        u_segments=10,
        v_segments=7,
        mat_idx=0,
    )
    _bmesh_to_object(bm_em, "Emissive_Floor_Lamp_Bulb", [pal["emissive_warm"]], emissive_grp, smooth=True)
    emissives.append("Emissive_Floor_Lamp_Bulb")

    return lamp_obj


# ---------------------------------------------------------------------------
# 8. Living_Mantel_Decor (min_y = 1.415) & Emissive_Mantel_Candles
# ---------------------------------------------------------------------------


def _build_living_mantel_decor(
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Architectural Fireplace Mantel Ensemble (`Living_Mantel_Decor` + `Emissive_Mantel_Candles`):
    1. Deep 45-deg mitered solid-walnut shadow-box frame (X: -3.548..-3.524, strictly clear
       of basalt masonry <= -3.575!), smooth archival gallery-paper mat (`Mat_Int_Gallery_Paper`),
       and layered minimalist 3D ceramic-relief abstract composition
    2. Sculptural ribbed matte-ceramic amphora vase (min_y = 1.415) holding organically curved
       olive/eucalyptus branches with sculpted 3D leaves
    3. 3 staggered beeswax pillar candles with slightly melted concave dish crowns resting on
       chamfered brushed-brass coasters (min_y = 1.415) + glowing flames (`Emissive_Mantel_Candles`).
    """
    static_grp = groups["Cabin_Static"]
    emissive_grp = groups["Lights_Emissive"]
    mantel_y = 1.415

    bm = bmesh.new()
    mats = [
        pal["walnut"],             # 0 - deep mitered solid-walnut shadow-box frame
        pal["steel_black"],        # 1 - recessed shadow liner & candle wicks
        pal["gallery_paper"],      # 2 - smooth archival gallery-paper mat (zero bouclé ribbing!)
        pal["travertine"],         # 3 - 3D carved ceramic-relief travertine arch
        pal["terracotta_ribbed"],  # 4 - 3D ceramic terracotta sun half-dome relief
        pal["book_charcoal"],      # 5 - charcoal relief monolith
        pal["brass"],              # 6 - brushed-brass relief rod & candle coasters
        pal["beeswax"],            # 7 - dished beeswax pillar candles
        pal["ceramic_matte_vase"], # 8 - ribbed matte-ceramic sculptural vase
        pal["walnut_deep"],        # 9 - olive/eucalyptus woody stems
        pal["foliage_indoor"],     # 10 - sculpted 3D olive/eucalyptus leaves
    ]

    # 1. Deep Mitered Solid-Walnut Shadow-Box Frame (X: -3.548..-3.524, Y: 1.52..2.18, Z: 0.20..0.86)
    art_x0, art_x1 = -3.548, -3.524  # exact 24mm deep shadow-box clear of basalt masonry!
    art_xc = 0.5 * (art_x0 + art_x1)
    art_y = 1.85   # Y: 1.52..2.18 (H = 0.66m)
    art_z = 0.53   # Z: 0.20..0.86 (W = 0.66m)
    fw, fh, fd = 0.66, 0.66, art_x1 - art_x0
    border = 0.022

    # Build true 45-degree mitered outer shadow-box frame ring (clean watertight quad ring!)
    outer_yz = [
        (art_y - fh * 0.5, art_z - fw * 0.5),
        (art_y - fh * 0.5, art_z + fw * 0.5),
        (art_y + fh * 0.5, art_z + fw * 0.5),
        (art_y + fh * 0.5, art_z - fw * 0.5),
    ]
    inner_yz = [
        (art_y - fh * 0.5 + border, art_z - fw * 0.5 + border),
        (art_y - fh * 0.5 + border, art_z + fw * 0.5 - border),
        (art_y + fh * 0.5 - border, art_z + fw * 0.5 - border),
        (art_y + fh * 0.5 - border, art_z - fw * 0.5 + border),
    ]
    # 4 loops: outer_back, outer_front, inner_front, inner_back
    frame_loops = [
        [bm.verts.new(three_to_blender((art_x0, y, z))) for y, z in outer_yz],
        [bm.verts.new(three_to_blender((art_x1, y, z))) for y, z in outer_yz],
        [bm.verts.new(three_to_blender((art_x1, y, z))) for y, z in inner_yz],
        [bm.verts.new(three_to_blender((art_x0, y, z))) for y, z in inner_yz],
    ]
    for k in range(4):
        kn = (k + 1) % 4
        r0, r1 = frame_loops[k], frame_loops[kn]
        for ci in range(4):
            cj = (ci + 1) % 4
            f = bm.faces.new((r0[ci], r0[cj], r1[cj], r1[ci]))
            f.material_index = 0
            f.smooth = False

    # Recessed dark backing plate & smooth archival gallery-paper mat (`Mat_Int_Gallery_Paper`)
    _mark_faces_smooth(_bm_add_box(bm, (0.004, fw - 2.0 * border, fh - 2.0 * border), center=tuple(three_to_blender((art_x0 + 0.002, art_y, art_z))), mat_idx=1), False)
    _mark_faces_smooth(_bm_add_box(bm, (0.005, fw - 0.068, fh - 0.068), center=tuple(three_to_blender((art_x0 + 0.0065, art_y, art_z))), mat_idx=2), False)

    # Layered Minimalist 3D Ceramic-Relief Abstract Composition (X: -3.539..-3.526, recessed inside shadow-box!)
    relief_x = art_x0 + 0.009
    _mark_faces_smooth(_bm_add_box(bm, (0.009, 0.21, 0.26), center=tuple(three_to_blender((relief_x + 0.0045, art_y - 0.055, art_z - 0.085))), mat_idx=3), False)
    _bm_add_lathe(
        bm,
        [(0.105, 0.000), (0.105, 0.008), (0.098, 0.010)],
        center=tuple(three_to_blender((relief_x, art_y + 0.075, art_z - 0.085))),
        rot=(0.0, math.radians(90), 0.0),
        segments=28,
        mat_idx=3,
        smooth_sides=True,
    )
    _mark_faces_smooth(_bm_add_box(bm, (0.007, 0.145, 0.30), center=tuple(three_to_blender((relief_x + 0.0035, art_y - 0.04, art_z - 0.145))), mat_idx=5), False)
    _bm_add_lathe(
        bm,
        [(0.102, 0.000), (0.096, 0.007), (0.064, 0.013), (0.002, 0.015)],
        center=tuple(three_to_blender((relief_x, art_y + 0.085, art_z + 0.085))),
        rot=(0.0, math.radians(90), 0.0),
        segments=28,
        cap_bottom=False,
        cap_top=True,
        mat_idx=4,
        smooth_sides=True,
    )
    _mark_faces_smooth(_bm_add_box(bm, (0.008, 0.19, 0.095), center=tuple(three_to_blender((relief_x + 0.004, art_y - 0.145, art_z + 0.095))), mat_idx=3), False)
    _bm_add_cylinder(
        bm, 0.005, 0.005, 0.44,
        center=tuple(three_to_blender((relief_x + 0.010, art_y + 0.015, art_z + 0.015))),
        segments=8, mat_idx=6,
    )

    # 2. 3 Staggered Beeswax Pillar Candles with Melted Dish Crowns on Brushed-Brass Coasters (min_y = 1.415!)
    candle_specs = [
        (-3.498, 0.115, 0.022, 0.136),
        (-3.482, 0.172, 0.0195, 0.098),
        (-3.504, 0.218, 0.0175, 0.066),
    ]
    bm_wicks = bmesh.new()
    for cx, cz, cr, ch in candle_specs:
        _bm_add_lathe(
            bm,
            [(cr + 0.0055, 0.000), (cr + 0.0075, 0.004), (cr + 0.001, 0.003)],
            center=tuple(three_to_blender((cx, mantel_y, cz))),
            segments=12,
            mat_idx=6,
            smooth_sides=True,
        )
        wax_y0 = mantel_y + 0.003
        wax_prof = [
            (cr, 0.000),
            (cr * 0.97, ch),
            (cr * 0.80, ch + 0.0022),
            (cr * 0.58, ch - 0.0055),
            (0.002, ch - 0.0070),
        ]
        _bm_add_lathe(
            bm,
            wax_prof,
            center=tuple(three_to_blender((cx, wax_y0, cz))),
            segments=12,
            cap_bottom=True,
            cap_top=True,
            mat_idx=7,
            smooth_sides=True,
        )
        wick_y = wax_y0 + ch - 0.0065
        _bm_add_cylinder(
            bm, 0.0014, 0.0010, 0.011,
            center=tuple(three_to_blender((cx, wick_y + 0.0055, cz))),
            segments=5, mat_idx=1,
        )
        flame_prof = [(0.0010, 0.000), (0.0050, 0.007), (0.0034, 0.016), (0.0005, 0.026)]
        _bm_add_lathe(
            bm_wicks,
            flame_prof,
            center=tuple(three_to_blender((cx, wick_y + 0.010, cz))),
            segments=8,
            cap_bottom=True,
            cap_top=True,
            mat_idx=0,
            smooth_sides=True,
        )

    # 3. Sculptural Ribbed Matte-Ceramic Amphora Vase + Organically Curved Olive/Eucalyptus Stems
    vx, vz = -3.494, 0.945
    vase_prof = [
        (0.028, 0.000),
        (0.039, 0.036),
        (0.044, 0.076),
        (0.041, 0.114),
        (0.028, 0.152),
        (0.018, 0.184),
        (0.025, 0.215),
        (0.018, 0.215),
        (0.015, 0.188),
    ]
    _bm_add_lathe(
        bm,
        vase_prof,
        center=tuple(three_to_blender((vx, mantel_y, vz))),
        segments=42,
        flute_count=14,
        flute_amp=0.0026,
        flute_z_range=(0.014, 0.202),
        cap_bottom=True,
        cap_top=False,
        mat_idx=8,
        smooth_sides=True,
    )

    # 3 graceful curved olive/eucalyptus branches rising naturally from vase mouth (clear of artwork Z<=0.86 & flue X<=-3.55!)
    stem_paths = [
        [
            (vx, mantel_y + 0.195, vz),
            (vx + 0.008, mantel_y + 0.280, vz - 0.020),
            (vx + 0.018, mantel_y + 0.355, vz - 0.045),
            (vx + 0.026, mantel_y + 0.415, vz - 0.062),
        ],
        [
            (vx, mantel_y + 0.195, vz),
            (vx + 0.010, mantel_y + 0.270, vz + 0.024),
            (vx + 0.020, mantel_y + 0.335, vz + 0.052),
            (vx + 0.028, mantel_y + 0.382, vz + 0.072),
        ],
        [
            (vx, mantel_y + 0.195, vz),
            (vx + 0.014, mantel_y + 0.295, vz + 0.004),
            (vx + 0.024, mantel_y + 0.375, vz - 0.008),
        ],
    ]
    up_z = Vector((0.0, 0.0, 1.0))
    for s_idx, sp in enumerate(stem_paths):
        pts_bl = [three_to_blender(p) for p in sp]
        _bm_add_swept_tube(bm, pts_bl, [0.0026 - 0.0004 * k for k in range(len(pts_bl))], segments=6, cap_ends=True, mat_idx=9, smooth=True)
        # Attach paired 3D arched eucalyptus/olive leaves along upper segments
        for k in range(1, len(pts_bl)):
            seg_dir = (pts_bl[k] - pts_bl[k - 1]).normalized()
            for side in (-1.0, 1.0):
                # Fan leaves gently outward +X/+Y/-Y (always keeping X > -3.535 clear of basalt chimney!)
                leaf_dir = Vector((0.55 + 0.20 * side, side * 0.72 + (0.2 if s_idx == 0 else -0.2), 0.38 + 0.15 * k)).normalized()
                if leaf_dir.x < 0.25:
                    leaf_dir.x = 0.35
                    leaf_dir.normalize()
                _bm_add_botanical_leaf(
                    bm,
                    pts_bl[k] - seg_dir * 0.012,
                    leaf_dir,
                    up_z,
                    length=0.056 - 0.005 * k,
                    width=0.024,
                    arch=0.14,
                    droop=0.16,
                    cup=0.10,
                    midrib_t=0.0014,
                    variant="olive",
                    mat_idx=10,
                )

    decor_obj = _bmesh_to_mixed_object(bm, "Living_Mantel_Decor", mats, static_grp, uv_scale=1.2)
    _bmesh_to_object(bm_wicks, "Emissive_Mantel_Candles", [pal["emissive_candle"]], emissive_grp, smooth=True)
    emissives.append("Emissive_Mantel_Candles")
    return decor_obj


# ---------------------------------------------------------------------------
# Primary Shared Module Contract Entrypoint
# ---------------------------------------------------------------------------


def build_living_sculpted_furniture(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    props: dict[str, bpy.types.Object],
    emissives: list[str],
) -> None:
    """Build the complete v3 Ultra-Craft sculpted Living & Hearth furniture ensemble
    with ZERO Kenney/Quaternius .glb imports.
    """
    static_grp = groups["Cabin_Static"]
    ground_y = float(layout["architecture"]["groundFloorY"])  # 0.28

    _ensure_living_v3_materials(pal)

    # 1. Plush beveled wool area rug + braided tassels (min_y = 0.28 -> rug_top_y = 0.295)
    _, rug_top_y = _build_living_area_rug(ground_y, static_grp, pal)

    # 2. Sculpted L-sectional sofa (8 tapered walnut legs, piped bouclé cushions) + 5 pillows + throw
    _build_living_sectional_sofa(rug_top_y, static_grp, pal)
    _build_living_sofa_pillows(static_grp, pal)
    _build_living_sofa_throw(static_grp, pal)

    # 3. Pill-shaped walnut coffee table on twin fluted tambour pedestals + styled decor vignette
    _, coffee_top_y = _build_living_coffee_table(rug_top_y, static_grp, pal)
    _build_living_coffee_table_decor(coffee_top_y, static_grp, pal)

    # 4. Fluted tambour vinyl credenza + audiophile turntable + pair of 3-way copper-cone speakers
    _build_living_vinyl_console(ground_y, static_grp, pal)
    _build_living_floorstanding_speakers(ground_y, static_grp, pal)
    p_vinyl = _build_prop_vinyl_player(layout, groups, pal, emissives)
    props["Prop_Vinyl_Player"] = p_vinyl

    # 5. Fluted walnut & travertine E61 Espresso Bar + Glass Carafe/Hopper + Emissive_Espresso_LED
    p_espresso = _build_prop_espresso_bar(layout, groups, pal, emissives)
    props["Prop_Espresso_Bar"] = p_espresso

    # 6. Sculpted 3D Fiddle-Leaf Fig (Tall) & Corner Terracotta Planter (28+ arched 3D leaves)
    _build_living_houseplants(ground_y, static_grp, pal)

    # 7. Travertine & Brushed-Brass Arc Floor Lamp + Pleated Linen Shade + Emissive_Floor_Lamp_Bulb
    _build_living_floor_lamp(ground_y, groups, pal, emissives)

    # 8. Mitered Shadow-Box Ceramic Relief Art + Ribbed Vase + Eucalyptus + 3 Dished Candles
    _build_living_mantel_decor(groups, pal, emissives)


# ---------------------------------------------------------------------------
# Standalone Self-Test Harness
# ---------------------------------------------------------------------------


def _world_aabb_three(obj: bpy.types.Object) -> tuple[list[float], list[float]] | None:
    meshes: list[bpy.types.Object] = []
    if obj.type == "MESH":
        meshes.append(obj)
    for child in obj.children_recursive:
        if child.type == "MESH":
            meshes.append(child)
    if not meshes:
        return None
    mins = [1e9, 1e9, 1e9]
    maxs = [-1e9, -1e9, -1e9]
    for m in meshes:
        mw = m.matrix_world
        for corner in m.bound_box:
            tx, ty, tz = blender_to_three(mw @ Vector(corner))
            mins[0] = min(mins[0], tx)
            mins[1] = min(mins[1], ty)
            mins[2] = min(mins[2], tz)
            maxs[0] = max(maxs[0], tx)
            maxs[1] = max(maxs[1], ty)
            maxs[2] = max(maxs[2], tz)
    return mins, maxs


def _box_overlap(a_min: list[float], a_max: list[float], b_min: list[float], b_max: list[float], eps: float = 0.005) -> bool:
    return (
        a_min[0] + eps < b_max[0]
        and a_max[0] - eps > b_min[0]
        and a_min[1] + eps < b_max[1]
        and a_max[1] - eps > b_min[1]
        and a_min[2] + eps < b_max[2]
        and a_max[2] - eps > b_min[2]
    )


def _box_inside(inner_min: list[float], inner_max: list[float], outer_min: list[float], outer_max: list[float], eps: float = 0.004) -> bool:
    return (
        inner_min[0] >= outer_min[0] - eps
        and inner_max[0] <= outer_max[0] + eps
        and inner_min[1] >= outer_min[1] - eps
        and inner_max[1] <= outer_max[1] + eps
        and inner_min[2] >= outer_min[2] - eps
        and inner_max[2] <= outer_max[2] + eps
    )


def _run_self_test() -> None:
    from build_interior import build_material_palette

    layout_path = _SCRIPT_DIR / "cabin_layout.json"
    with open(layout_path, "r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    for gname in layout["structuralGroups"].keys():
        emp = bpy.data.objects.new(gname, None)
        emp.location = Vector((0.0, 0.0, 0.0))
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    pal = build_material_palette()
    props: dict[str, bpy.types.Object] = {}
    emissives: list[str] = []

    build_living_sculpted_furniture(layout, groups, pal, props, emissives)
    bpy.context.view_layer.update()

    errors: list[str] = []

    # 1. Exact prop pivots
    expected_pivots = {
        "Prop_Vinyl_Player": _get_prop_pivot(layout, "Prop_Vinyl_Player", (-3.05, 1.09, -2.67)),
        "Prop_Espresso_Bar": _get_prop_pivot(layout, "Prop_Espresso_Bar", (-1.62, 1.06, -2.69)),
    }
    for pname, exp_piv in expected_pivots.items():
        obj = bpy.data.objects.get(pname)
        if obj is None:
            errors.append(f"Missing prop: {pname}")
            continue
        if props.get(pname) is not obj:
            errors.append(f"props[{pname!r}] did not register the Blender object")
        actual = blender_to_three(obj.matrix_world.translation)
        err = math.sqrt(sum((a - b) ** 2 for a, b in zip(actual, exp_piv)))
        if err > 1e-4:
            errors.append(f"{pname} pivot mismatch: expected={exp_piv}, actual={actual} (err={err:.5f}m)")

    # 2. Required child / emissive nodes + exact Prop_Vinyl_Tonearm gimbal pivot & -22 deg groove check
    required_nodes = [
        "Living_Area_Rug",
        "Living_Sectional_Sofa",
        "Living_Sofa_Pillows",
        "Living_Sofa_Throw",
        "Living_Coffee_Table",
        "Living_CoffeeTable_Decor",
        "Living_Vinyl_Console",
        "Living_Speaker_West",
        "Living_Speaker_East",
        "Living_Floor_Lamp",
        "Living_Houseplant_Tall",
        "Living_Houseplant_Corner",
        "Living_Mantel_Decor",
        "Prop_Vinyl_Player",
        "Prop_Vinyl_Platter",
        "Prop_Vinyl_Tonearm",
        "Emissive_Vinyl_LED",
        "Prop_Espresso_Bar",
        "Espresso_Glass_Carafe",
        "Emissive_Espresso_LED",
        "Emissive_Floor_Lamp_Bulb",
        "Emissive_Mantel_Candles",
    ]
    for nname in required_nodes:
        if bpy.data.objects.get(nname) is None:
            errors.append(f"Missing required Living node: {nname}")

    arm_obj = bpy.data.objects.get("Prop_Vinyl_Tonearm")
    if arm_obj is not None:
        if arm_obj.parent is None or arm_obj.parent.name != "Prop_Vinyl_Player":
            errors.append("Prop_Vinyl_Tonearm must be a direct child of Prop_Vinyl_Player")
        arm_world = blender_to_three(arm_obj.matrix_world.translation)
        exp_arm = (-2.855, 1.098, -2.765)
        arm_err = math.sqrt(sum((a - b) ** 2 for a, b in zip(arm_world, exp_arm)))
        if arm_err > 1e-4:
            errors.append(f"Prop_Vinyl_Tonearm gimbal pivot mismatch: expected={exp_arm}, actual={arm_world}")
        tip_local = min((v.co.copy() for v in arm_obj.data.vertices), key=lambda p: p.y)
        gx, gy = arm_obj.location.x, arm_obj.location.y
        rest_r = math.hypot(gx + tip_local.x, gy + tip_local.y)
        ang = math.radians(-22.0)
        rx = tip_local.x * math.cos(ang) - tip_local.y * math.sin(ang)
        ry = tip_local.x * math.sin(ang) + tip_local.y * math.cos(ang)
        play_r = math.hypot(gx + rx, gy + ry)
        if rest_r <= 0.155:
            errors.append(f"Prop_Vinyl_Tonearm rest tip overlaps platter: rest_r={rest_r:.3f}m <= 0.155m")
        if not (0.060 <= play_r <= 0.146):
            errors.append(f"Prop_Vinyl_Tonearm -22 deg swing misses LP groove [0.060..0.146]: play_r={play_r:.3f}m")
        print(f"Tonearm groove math: rest_r={rest_r:.4f}m (>0.155), play_r(-22 deg)={play_r:.4f}m in [0.060..0.146]")

    # 3. Exact expected_bottoms (±0.004m strict check!)
    expected_bottoms = {
        "Living_Area_Rug": 0.28,
        "Living_Sectional_Sofa": 0.295,
        "Living_Coffee_Table": 0.295,
        "Living_Mantel_Decor": 1.415,
        "Living_Vinyl_Console": 0.28,
        "Living_Speaker_West": 0.28,
        "Living_Speaker_East": 0.28,
        "Living_Floor_Lamp": 0.28,
        "Living_Houseplant_Tall": 0.28,
        "Living_Houseplant_Corner": 0.28,
        "Prop_Vinyl_Player": 1.06,
        "Prop_Espresso_Bar": 0.28,
    }
    for oname, exp_y in expected_bottoms.items():
        obj = bpy.data.objects.get(oname)
        bb = _world_aabb_three(obj) if obj else None
        if bb is None:
            errors.append(f"Empty geometry for {oname}")
            continue
        min_y = bb[0][1]
        if abs(min_y - exp_y) > 0.004:
            errors.append(f"Surface snap error on {oname}: min_y={min_y:.4f}m vs expected={exp_y:.4f}m")

    # 4. Footprint checks against cabin_layout.json + v2_footprints
    fp_map = {
        "Furn_Living_Rug": "Living_Area_Rug",
        "Furn_Living_CoffeeTable": "Living_Coffee_Table",
        "Furn_Living_VinylConsole": "Living_Vinyl_Console",
        "Furn_Living_EspressoBar": "Prop_Espresso_Bar",
        "Furn_Living_Houseplant_Tall": "Living_Houseplant_Tall",
    }
    for fp in layout["architecture"]["furnitureFootprints"]:
        oname = fp_map.get(fp["id"])
        if not oname:
            continue
        fmin, fmax = list(fp["min"]), list(fp["max"])
        obj = bpy.data.objects.get(oname)
        bb = _world_aabb_three(obj) if obj else None
        if bb is None:
            continue
        omin, omax = bb
        tol = 0.04
        if omin[0] < fmin[0] - tol or omax[0] > fmax[0] + tol or omin[2] < fmin[2] - tol or omax[2] > fmax[2] + tol:
            errors.append(
                f"Footprint overflow: {oname} XZ=[{omin[0]:.3f}..{omax[0]:.3f}, {omin[2]:.3f}..{omax[2]:.3f}] "
                f"exceeds {fp['id']} XZ=[{fmin[0]:.3f}..{fmax[0]:.3f}, {fmin[2]:.3f}..{fmax[2]:.3f}]"
            )

    # 5. Wall, chimney, basalt relief, stair & walk corridor clip checks
    wall_entries: list[tuple[str, list[float], list[float], list[dict[str, Any]]]] = []
    for wall in layout["architecture"]["walls"]:
        wall_entries.append((wall["id"], list(wall["box"]["min"]), list(wall["box"]["max"]), wall.get("openings", [])))
    chim = layout["architecture"]["chimney"]
    wall_entries.append(("Chimney_Hearth", chim["hearthBaseBox"]["min"], chim["hearthBaseBox"]["max"], []))
    wall_entries.append(("Chimney_Firebox", chim["fireboxBox"]["min"], chim["fireboxBox"]["max"], []))
    wall_entries.append(("Chimney_Flue", chim["flueBox"]["min"], chim["flueBox"]["max"], []))
    # Also verify clear of v3 basalt stone relief (max +X = -3.575) & hearth hardware (tools/cradle)
    wall_entries.append(("Hearth_Tool_Stand", [-4.02, 0.28, 1.08], [-3.76, 0.96, 1.26], []))
    wall_entries.append(("Hearth_Firewood_Cradle", [-4.08, 0.28, -0.42], [-3.56, 0.68, -0.08], []))

    walk_corridors = [
        ("Door_Front_Entry_Approach", [-3.25, 0.35, 1.05], [-2.29, 2.20, 4.65]),
        ("Portal_Living_Study_Corridor", [0.15, 0.35, -2.75], [1.15, 2.20, -1.75]),
    ]

    checked_objs: list[bpy.types.Object] = []
    tri_total = 0
    per_obj_tris: list[tuple[str, int]] = []
    for o in bpy.context.scene.objects:
        if o.type == "MESH":
            if len(o.data.uv_layers) == 0:
                errors.append(f"Mesh missing UVMap: {o.name}")
            for v in o.data.vertices:
                if any(math.isnan(c) or math.isinf(c) for c in v.co):
                    errors.append(f"NaN/Inf vertex in {o.name}")
                    break
            t = sum(max(0, len(p.vertices) - 2) for p in o.data.polygons)
            tri_total += t
            per_obj_tris.append((o.name, t))
        if o.parent in (groups["Cabin_Static"], groups["Lights_Emissive"]):
            checked_objs.append(o)

    for obj in checked_objs:
        bb = _world_aabb_three(obj)
        if bb is None:
            continue
        omin, omax = bb
        for wid, wmin, wmax, openings in wall_entries:
            if _box_overlap(omin, omax, wmin, wmax, eps=0.008):
                ix_min = [max(omin[k], wmin[k]) for k in range(3)]
                ix_max = [min(omax[k], wmax[k]) for k in range(3)]
                if not any(_box_inside(ix_min, ix_max, op["min"], op["max"], eps=0.004) for op in openings):
                    errors.append(f"Wall/Chimney clip: {obj.name} clips {wid} ({[round(x,3) for x in omin]}..{[round(x,3) for x in omax]})")
        for tread in layout["architecture"]["stairs"]["treads"]:
            if _box_overlap(omin, omax, tread["min"], tread["max"], eps=0.005):
                errors.append(f"Stair clip: {obj.name} overlaps tread #{tread['index']}")
        for cname, cmin, cmax in walk_corridors:
            if _box_overlap(omin, omax, cmin, cmax, eps=0.01):
                errors.append(f"Walk corridor blocked: {obj.name} blocks {cname}")

    # 6. Mantel shadow-box strict basalt masonry clearance check (min_X >= -3.550)
    mantel_obj = bpy.data.objects.get("Living_Mantel_Decor")
    if mantel_obj is not None:
        mbb = _world_aabb_three(mantel_obj)
        if mbb is not None and mbb[0][0] < -3.552:
            errors.append(f"Living_Mantel_Decor min_X={mbb[0][0]:.4f} encroaches on basalt masonry (<-3.552)")

    # 7. Pairwise furniture overlap checks (including exact L-sofa vs coffee-table vertex check!)
    non_floor = [
        o for o in checked_objs
        if o.name not in (
            "Living_Area_Rug",
            "Living_Sofa_Pillows",
            "Living_Sofa_Throw",
            "Living_CoffeeTable_Decor",
            "Living_Mantel_Decor",
            "Emissive_Mantel_Candles",
            "Emissive_Floor_Lamp_Bulb",
            "Prop_Vinyl_Player",
        )
    ]
    aabbs = [(o.name, _world_aabb_three(o)) for o in non_floor]
    for i in range(len(aabbs)):
        n1, b1 = aabbs[i]
        if b1 is None:
            continue
        for j in range(i + 1, len(aabbs)):
            n2, b2 = aabbs[j]
            if b2 is None:
                continue
            if {n1, n2} == {"Living_Sectional_Sofa", "Living_Coffee_Table"}:
                sofa_obj = bpy.data.objects["Living_Sectional_Sofa"]
                ct_min, ct_max = b2 if n2 == "Living_Coffee_Table" else b1
                mw = sofa_obj.matrix_world
                for v in sofa_obj.data.vertices:
                    tx, ty, tz = blender_to_three(mw @ v.co)
                    if ct_min[0] + 0.01 < tx < ct_max[0] - 0.01 and ct_min[2] + 0.01 < tz < ct_max[2] - 0.01:
                        errors.append("Geometry overlap: Living_Sectional_Sofa clips Living_Coffee_Table")
                        break
                continue
            if _box_overlap(b1[0], b1[1], b2[0], b2[1], eps=0.01):
                errors.append(f"Furniture overlap: {n1} ({[round(x,3) for x in b1[0]]}..{[round(x,3) for x in b1[1]]}) overlaps {n2} ({[round(x,3) for x in b2[0]]}..{[round(x,3) for x in b2[1]]})")

    # 8. Triangle budget check (18,000..28,000 target)
    if not (18000 <= tri_total <= 28000):
        errors.append(f"Living Room triangle count {tri_total} outside target [18000..28000]")

    # 9. Smoke-test glTF export with export_yup=True
    tmp_glb = "/tmp/test_sculpt_living_smoke.glb"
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

    print("=== sculpt_living.py Standalone Self-Test Summary ===")
    for name, tc in sorted(per_obj_tris):
        print(f"  {name:30s}: {tc:6d} tris")
    print(f"Total Living Tris: {tri_total} (target: 18,000-28,000)")
    print(f"Emissives:         {emissives}")
    print(f"Props registered:  {sorted(props.keys())}")
    print(f"Smoke GLB size:    {glb_kb:.1f} KB")

    if errors:
        print("ERRORS FOUND:")
        for e in errors:
            print(f"  - {e}")
        raise SystemExit(1)

    print("ALL LIVING SCULPT CHECKS PASSED: 0 errors, exact pivots & bottoms, -22 deg groove, 0 clips/overlaps, clean GLB!")


if __name__ == "__main__":
    _run_self_test()
