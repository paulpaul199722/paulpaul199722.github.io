"""Wave 2 Builder #9 (`v2-bld-west-int`): Curated V2 Interiors for West/SE Landmarks.

Builds architectural-maquette interiors for:
  1. `Col_Landmark_Workout` (`/workout/`): `Pivot_Workout_RowingErg` + treadmill,
     tiered dumbbell rack, sage yoga mat, and oak hydration station.
  2. `Col_Landmark_Pills` (`/pillsreminder/`): `Pivot_Pills_HerbMortar`,
     `Pivot_Pills_Sundial`, 36 glowing amber apothecary bottles on 3-tier cedar
     wall shelves, and overhead bronze herb-drying rack.
  3. `Col_Landmark_1TP` (`/1takepass/`): HK driving simulator rig and illuminated
     Hong Kong road-sign display board inside the glazed under-flyover lounge.

Exposes `build_west_interior(contract: dict | None = None) -> list[bpy.types.Object]`.
Coordinate system: Blender Z-up (`export_yup=True` -> Three.js `(bx, bz, -by)`).
"""
from __future__ import annotations

import math
import sys
from pathlib import Path
from typing import Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

BLENDER_DIR = Path(__file__).resolve().parent
if str(BLENDER_DIR) not in sys.path:
    sys.path.insert(0, str(BLENDER_DIR))

import common_kit as ck


def _attach_to_pivot(obj: bpy.types.Object, pivot: bpy.types.Object) -> bpy.types.Object:
    obj.parent = pivot
    obj.location = Vector((0.0, 0.0, 0.0))
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    obj.scale = Vector((1.0, 1.0, 1.0))
    return obj


def _finalize_enamel(
    bm: bmesh.types.BMesh,
    name: str,
    col: bpy.types.Collection,
) -> bpy.types.Object:
    """Finalize a vertex-colored `Mat_Miniature_Enamel` mesh and activate Color attr."""
    obj = ck.bmesh_to_object(bm, name, "Mat_Miniature_Enamel", col, bevel_width=0.0)
    me = obj.data
    if me.color_attributes and "Color" in me.color_attributes:
        me.color_attributes.active_color = me.color_attributes["Color"]
    return obj


def _add_enamel_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    center: Sequence[float],
    hex_str: str,
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
) -> list[bmesh.types.BMVert]:
    verts = ck.add_box(bm, size, center, rot_euler)
    ck.paint_verts_color(bm, verts, hex_str)
    return verts


def _add_enamel_cyl(
    bm: bmesh.types.BMesh,
    r1: float,
    r2: float,
    depth: float,
    segments: int,
    center: Sequence[float],
    hex_str: str,
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
) -> list[bmesh.types.BMVert]:
    verts = ck.add_cylinder(bm, r1, r2, depth, segments=segments, center=center, rot_euler=rot_euler)
    ck.paint_verts_color(bm, verts, hex_str)
    return verts


def _add_pyramid_cap(
    bm: bmesh.types.BMesh,
    base_center: Sequence[float],
    half_x: float,
    half_y: float,
    height: float,
) -> list[bmesh.types.BMVert]:
    """Append a watertight 4-sided faceted pyramid (6 tris, 0 non-manifold edges)."""
    cx, cy, cz = float(base_center[0]), float(base_center[1]), float(base_center[2])
    v0 = bm.verts.new((cx - half_x, cy - half_y, cz))
    v1 = bm.verts.new((cx + half_x, cy - half_y, cz))
    v2 = bm.verts.new((cx + half_x, cy + half_y, cz))
    v3 = bm.verts.new((cx - half_x, cy + half_y, cz))
    vt = bm.verts.new((cx, cy, cz + height))
    bm.faces.new((v3, v2, v1, v0))
    bm.faces.new((v0, v1, vt))
    bm.faces.new((v1, v2, vt))
    bm.faces.new((v2, v3, vt))
    bm.faces.new((v3, v0, vt))
    return [v0, v1, v2, v3, vt]


def _add_tri_prism_y(
    bm: bmesh.types.BMesh,
    pts_xz: Sequence[tuple[float, float]],
    y0: float,
    y1: float,
) -> list[bmesh.types.BMVert]:
    """Extrude a 3-point triangle in XZ along Y from y0 to y1 (8 tris, closed)."""
    f0 = [bm.verts.new((px, y0, pz)) for px, pz in pts_xz]
    f1 = [bm.verts.new((px, y1, pz)) for px, pz in pts_xz]
    bm.faces.new(tuple(f0))
    bm.faces.new(tuple(reversed(f1)))
    for i in range(3):
        j = (i + 1) % 3
        bm.faces.new((f0[j], f0[i], f1[i], f1[j]))
    return f0 + f1


def _add_tri_prism_x(
    bm: bmesh.types.BMesh,
    pts_yz: Sequence[tuple[float, float]],
    x0: float,
    x1: float,
) -> list[bmesh.types.BMVert]:
    """Extrude a 3-point triangle in YZ along X from x0 to x1 (8 tris, closed)."""
    f0 = [bm.verts.new((x0, py, pz)) for py, pz in pts_yz]
    f1 = [bm.verts.new((x1, py, pz)) for py, pz in pts_yz]
    bm.faces.new(tuple(reversed(f0)))
    bm.faces.new(tuple(f1))
    for i in range(3):
        j = (i + 1) % 3
        bm.faces.new((f0[i], f0[j], f1[j], f1[i]))
    return f0 + f1


def _add_revolved_profile(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    segments: int,
    center: Sequence[float],
) -> list[bmesh.types.BMVert]:
    """Revolve an open `(radius, z_offset)` polyline into a closed watertight solid."""
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])
    rings: list[list[bmesh.types.BMVert]] = []
    all_verts: list[bmesh.types.BMVert] = []
    for r, dz in profile_rz:
        ring: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = math.tau * (s / segments) + math.pi / segments
            v = bm.verts.new((cx + math.cos(ang) * r, cy + math.sin(ang) * r, cz + dz))
            ring.append(v)
            all_verts.append(v)
        rings.append(ring)
    for k in range(len(rings) - 1):
        r0, r1 = rings[k], rings[k + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    return all_verts


# ---------------------------------------------------------------------------
# 1. WORKOUT STUDIO (`Col_Landmark_Workout`)
# ---------------------------------------------------------------------------
def _build_workout_interior(col_workout: bpy.types.Collection) -> list[bpy.types.Object]:
    """Build Workout Studio interior matching `build_west_wing.py` deck_z = 0.960m."""
    deck_z = 0.962  # +2mm above oak deck top (0.960m) for zero coplanar Z-fighting
    objs: list[bpy.types.Object] = []

    bm_bronze = bmesh.new()
    bm_oak = bmesh.new()
    bm_enamel = bmesh.new()
    bm_emissive = bmesh.new()
    bm_glass = bmesh.new()

    # A. Rowing Ergometer static base (`X[4.94, 6.44], Y[-5.28, -4.88]`)
    erg_y = -5.08
    # Flywheel housing + flanking oak hub caps at West end (`x = 5.10`)
    ck.add_cylinder(
        bm_bronze, 0.16, 0.16, 0.11, segments=6,
        center=(5.10, erg_y, deck_z + 0.28), rot_euler=(math.radians(90.0), 0.0, 0.0),
    )
    ck.add_cylinder(
        bm_oak, 0.085, 0.085, 0.022, segments=6,
        center=(5.10, erg_y - 0.068, deck_z + 0.28), rot_euler=(math.radians(90.0), 0.0, 0.0),
    )
    ck.add_box(bm_bronze, (0.08, 0.36, 0.03), (5.10, erg_y, deck_z + 0.015))
    ck.add_box(bm_bronze, (0.06, 0.06, 0.26), (5.15, erg_y, deck_z + 0.155), (0.0, math.radians(-14.0), 0.0))
    # Monorail + oak side rail spanning `X[5.23, 6.41]` (top z = 1.218)
    ck.add_box(bm_bronze, (1.18, 0.055, 0.044), (5.82, erg_y, deck_z + 0.234))
    ck.add_box(bm_oak, (1.08, 0.095, 0.026), (5.80, erg_y, deck_z + 0.195))
    # Rear stabilizer pedestal supporting monorail tail
    ck.add_box(bm_bronze, (0.07, 0.34, 0.21), (6.39, erg_y, deck_z + 0.105))

    # Animated Pivot: `Pivot_Workout_RowingErg` at (5.71, -5.08, 1.26)
    piv_erg = ck.create_pivot(
        "Pivot_Workout_RowingErg",
        (5.71, -5.08, 1.26),
        col_workout,
        three_pos=(5.71, 1.26, 5.08),
    )
    objs.append(piv_erg)
    bm_carr = bmesh.new()
    # Carriage roller block (`z_world = 1.222..1.258`, +4mm clear of rail) + ergonomic seat
    _add_enamel_box(bm_carr, (0.16, 0.09, 0.036), (0.05, 0.0, -0.020), "#3A332C")
    _add_enamel_box(bm_carr, (0.22, 0.24, 0.036), (0.05, 0.0, 0.018), "#23272E")
    # Rowing pull-handle bar cleanly clearing flywheel at max -0.28m stroke
    _add_enamel_box(bm_carr, (0.026, 0.30, 0.026), (-0.13, 0.0, 0.095), "#9A663F")
    carr_obj = _finalize_enamel(bm_carr, "Pivot_Workout_RowingErg_Carriage", col_workout)
    objs.append(_attach_to_pivot(carr_obj, piv_erg))

    # B. Sleek Modern Treadmill (`X[7.68, 8.38], Y[-4.44, -3.34]`, facing South)
    tm_x = 8.03
    ck.add_box(bm_bronze, (0.68, 1.08, 0.088), (tm_x, -3.89, deck_z + 0.044))
    _add_enamel_box(bm_enamel, (0.50, 0.84, 0.018), (tm_x, -3.99, deck_z + 0.100), "#1E2228")
    ck.add_box(bm_bronze, (0.66, 0.22, 0.14), (tm_x, -3.45, deck_z + 0.160))
    for sx in (-0.29, 0.29):
        ck.add_box(bm_bronze, (0.05, 0.06, 0.84), (tm_x + sx, -3.50, deck_z + 0.54), (math.radians(-10.0), 0.0, 0.0))
    ck.add_box(bm_bronze, (0.64, 0.16, 0.12), (tm_x, -3.56, deck_z + 0.96), (math.radians(-26.0), 0.0, 0.0))
    ck.add_box(bm_emissive, (0.54, 0.020, 0.064), (tm_x, -3.656, deck_z + 0.996), (math.radians(-26.0), 0.0, 0.0))

    # C. Tiered Bronze Dumbbell Rack + 3 Weighted Pairs (`X[6.60, 7.42], Y[-3.52, -3.22]`)
    for rx in (6.64, 7.38):
        ck.add_box(bm_bronze, (0.045, 0.28, 0.56), (rx, -3.37, deck_z + 0.28))
    ck.add_box(bm_bronze, (0.78, 0.17, 0.028), (7.01, -3.41, deck_z + 0.21), (math.radians(10.0), 0.0, 0.0))
    ck.add_box(bm_bronze, (0.78, 0.17, 0.028), (7.01, -3.33, deck_z + 0.47), (math.radians(10.0), 0.0, 0.0))

    dumbbell_specs = (
        (6.75, -3.41, deck_z + 0.305, 0.064, 0.12),
        (6.92, -3.41, deck_z + 0.305, 0.064, 0.12),
        (7.10, -3.41, deck_z + 0.298, 0.054, 0.115),
        (7.27, -3.41, deck_z + 0.298, 0.054, 0.115),
        (6.86, -3.33, deck_z + 0.548, 0.046, 0.11),
        (7.16, -3.33, deck_z + 0.548, 0.046, 0.11),
    )
    for dx, dy, dz, hs, gl in dumbbell_specs:
        _add_enamel_box(bm_enamel, (0.022, gl, 0.022), (dx, dy, dz), "#C8CFD8")
        for sgn in (-1.0, 1.0):
            _add_enamel_box(
                bm_enamel, (hs, 0.036, hs), (dx, dy + sgn * (gl * 0.5 + 0.019), dz),
                "#23272E", (0.0, math.radians(45.0), 0.0),
            )

    # D. Unrolled Sage Yoga Mat (`Mat_Miniature_Enamel`, `X[6.76, 7.96], Y[-5.44, -4.96]`)
    _add_enamel_box(bm_enamel, (1.12, 0.46, 0.016), (7.32, -5.20, deck_z + 0.008), "#6A8A76")
    _add_enamel_cyl(
        bm_enamel, 0.046, 0.046, 0.46, 6, (7.93, -5.20, deck_z + 0.048),
        "#83A38E", (math.radians(90.0), 0.0, 0.0),
    )
    _add_enamel_box(bm_enamel, (0.038, 0.472, 0.020), (7.78, -5.20, deck_z + 0.027), "#B85136")

    # E. Oak Hydration Station + Glass Carafe (`X[8.48, 8.80], Y[-5.42, -4.98]`)
    hx, hy = 8.64, -5.20
    ck.add_box(bm_oak, (0.30, 0.42, 0.72), (hx, hy, deck_z + 0.36))
    top_z = deck_z + 0.722
    _add_enamel_box(bm_enamel, (0.20, 0.16, 0.055), (hx, hy - 0.10, top_z + 0.028), "#DFD7CA")
    ck.add_cylinder(bm_glass, 0.056, 0.032, 0.21, segments=6, center=(hx, hy + 0.08, top_z + 0.105))
    ck.add_cylinder(bm_glass, 0.025, 0.029, 0.072, segments=6, center=(hx - 0.07, hy + 0.16, top_z + 0.036))
    ck.add_box(bm_bronze, (0.068, 0.068, 0.024), (hx, hy + 0.08, top_z + 0.224))

    # Finalize 5 static meshes grouped by canonical material
    objs.append(ck.bmesh_to_object(bm_bronze, "Int_Workout_Bronze", "Mat_Bronze_Frame", col_workout, bevel_width=0.0))
    objs.append(ck.bmesh_to_object(bm_oak, "Int_Workout_Oak", "Mat_Oak_Deck", col_workout, bevel_width=0.0))
    objs.append(_finalize_enamel(bm_enamel, "Int_Workout_Enamel", col_workout))
    objs.append(ck.bmesh_to_object(bm_emissive, "Int_Workout_Emissive", "Mat_Emissive_Warm", col_workout, bevel_width=0.0))
    objs.append(ck.bmesh_to_object(bm_glass, "Int_Workout_Glass", "Mat_Glass_LowIron", col_workout, bevel_width=0.0))
    return objs


# ---------------------------------------------------------------------------
# 2. APOTHECARY GREENHOUSE (`Col_Landmark_Pills`)
# ---------------------------------------------------------------------------
def _build_pills_interior(col_pills: bpy.types.Collection) -> list[bpy.types.Object]:
    """Build Apothecary Greenhouse interior + outdoor sundial matching `build_west_wing.py`."""
    floor_z = 0.900
    table_top_z = 1.644
    objs: list[bpy.types.Object] = []

    bm_cedar = bmesh.new()
    bm_trav = bmesh.new()
    bm_bronze = bmesh.new()
    bm_emissive = bmesh.new()
    bm_enamel = bmesh.new()

    # A. Central worktable butcher-block prep riser & lower shelf (0 overlap w/ V1 table)
    ck.add_box(bm_cedar, (0.42, 0.36, 0.024), (-6.44, -4.58, table_top_z + 0.014))
    ck.add_box(bm_cedar, (0.54, 0.96, 0.032), (-6.40, -4.23, floor_z + 0.26))

    # Open herbal folio + miniature brass balance scale on open South table zone
    _add_enamel_box(bm_enamel, (0.18, 0.13, 0.016), (-6.54, -4.26, table_top_z + 0.010), "#B85136")
    _add_enamel_box(bm_enamel, (0.16, 0.11, 0.014), (-6.54, -4.26, table_top_z + 0.022), "#EBE3D5")
    _add_enamel_box(bm_enamel, (0.06, 0.06, 0.018), (-6.14, -4.58, table_top_z + 0.011), "#C9A45C")
    _add_enamel_box(bm_enamel, (0.018, 0.018, 0.14), (-6.14, -4.58, table_top_z + 0.088), "#C9A45C")
    _add_enamel_box(bm_enamel, (0.016, 0.16, 0.014), (-6.14, -4.58, table_top_z + 0.155), "#C9A45C")

    # Animated Pivot 1: `Pivot_Pills_HerbMortar` at (-6.44, -4.58, 1.70)
    piv_mortar = ck.create_pivot(
        "Pivot_Pills_HerbMortar",
        (-6.44, -4.58, 1.70),
        col_pills,
        three_pos=(-6.44, 1.70, 4.58),
    )
    objs.append(piv_mortar)

    # Carved hollow basalt mortar bowl centered at local (0, 0, 0), resting +4mm clear of riser
    bm_bowl = bmesh.new()
    mortar_profile = (
        (0.070, -0.026),
        (0.110, 0.028),
        (0.115, 0.068),
        (0.086, 0.068),
        (0.064, 0.016),
    )
    _add_revolved_profile(bm_bowl, mortar_profile, segments=8, center=(0.0, 0.0, 0.0))
    bowl_obj = ck.bmesh_to_object(bm_bowl, "Pivot_Pills_HerbMortar_Bowl", "Mat_Basalt_Paver", col_pills, bevel_width=0.0)
    objs.append(_attach_to_pivot(bowl_obj, piv_mortar))

    # Glowing amber herb bed + tilted luminous pestle parented to Pivot_Pills_HerbMortar
    bm_pestle = bmesh.new()
    ck.add_cylinder(bm_pestle, 0.058, 0.052, 0.032, segments=6, center=(0.0, 0.0, 0.036))
    ck.add_cylinder(
        bm_pestle, 0.015, 0.023, 0.15, segments=6,
        center=(0.020, -0.008, 0.108), rot_euler=(math.radians(12.0), math.radians(22.0), 0.0),
    )
    pestle_obj = ck.bmesh_to_object(bm_pestle, "Pivot_Pills_HerbMortar_Pestle", "Mat_Emissive_Warm", col_pills, bevel_width=0.0)
    objs.append(_attach_to_pivot(pestle_obj, piv_mortar))

    # B. Outdoor Travertine Sundial Pedestal (`bz = 0.752 -> 1.44`) & `Pivot_Pills_Sundial`
    sd_x, sd_y = -4.02, -6.28
    pedestal_profile = (
        (0.205, 0.752),
        (0.205, 0.815),
        (0.132, 0.870),
        (0.114, 1.335),
        (0.184, 1.422),
    )
    _add_revolved_profile(bm_trav, pedestal_profile, segments=8, center=(sd_x, sd_y, 0.0))
    ck.add_cylinder(bm_bronze, 0.194, 0.194, 0.014, segments=8, center=(sd_x, sd_y, 1.431))

    # Animated Pivot 2: `Pivot_Pills_Sundial` at (-4.02, -6.28, 1.44)
    piv_sundial = ck.create_pivot(
        "Pivot_Pills_Sundial",
        (-4.02, -6.28, 1.44),
        col_pills,
        three_pos=(-4.02, 1.44, 6.28),
    )
    objs.append(piv_sundial)

    bm_dial = bmesh.new()
    ck.add_cylinder(bm_dial, 0.204, 0.198, 0.020, segments=8, center=(0.0, 0.0, 0.012))
    ck.add_box(bm_dial, (0.34, 0.012, 0.008), (0.0, 0.0, 0.028))
    _add_tri_prism_x(bm_dial, [(-0.13, 0.024), (0.12, 0.024), (0.12, 0.215)], -0.008, 0.008)
    dial_obj = ck.bmesh_to_object(bm_dial, "Pivot_Pills_Sundial_Plate", "Mat_Brass_Warm", col_pills, bevel_width=0.0)
    objs.append(_attach_to_pivot(dial_obj, piv_sundial))

    # C. 3-Tier North Cedar Wall Shelves + 36 Glowing Amber Bottles & 36 Bronze Caps
    shelf_y = -3.40
    for ux in (-7.30, -5.50):
        ck.add_box(bm_cedar, (0.036, 0.16, 1.776), (ux, shelf_y, floor_z + 0.890))
    tier_zs = (1.674, 2.014, 2.354)
    for tz in tier_zs:
        ck.add_box(bm_cedar, (1.84, 0.16, 0.028), (-6.40, shelf_y, tz))
    ck.add_box(bm_cedar, (1.88, 0.18, 0.036), (-6.40, shelf_y, 2.68))

    # 3 tiers x 12 columns = exact 36 amber apothecary bottles + 36 bronze caps
    col_xs = [-7.19 + i * 0.1436 for i in range(12)]
    heights = (0.120, 0.150, 0.132, 0.160, 0.126, 0.144)
    for t_idx, tz in enumerate(tier_zs):
        shelf_top = tz + 0.016
        for c_idx, bx in enumerate(col_xs):
            bh = heights[(c_idx + t_idx * 2) % len(heights)]
            bw = 0.048 if (c_idx + t_idx) % 2 == 0 else 0.054
            ck.add_box(bm_emissive, (bw, bw, bh), (bx, shelf_y, shelf_top + bh * 0.5))
            _add_pyramid_cap(bm_bronze, (bx, shelf_y, shelf_top + bh + 0.002), bw * 0.36, bw * 0.36, 0.032)

    # D. Overhead Bronze Herb-Drying Rack + 8 Hanging Botanical Bundles
    rack_z = 2.74
    for rx in (-6.66, -6.14):
        ck.add_box(bm_bronze, (0.026, 1.28, 0.026), (rx, -4.45, rack_z))
    for ry in (-5.08, -3.82):
        ck.add_box(bm_bronze, (0.54, 0.026, 0.026), (-6.40, ry, rack_z))
    for rx in (-6.66, -6.14):
        for ry in (-5.08, -3.82):
            ck.add_box(bm_bronze, (0.018, 0.018, 1.076), (rx, ry, rack_z + 0.555))

    herb_palette = ("#5B7A5E", "#7B6B94", "#48664B", "#C9A45C")
    for s_idx, rx in enumerate((-6.66, -6.14)):
        for b_idx, by in enumerate((-4.90, -4.60, -4.30, -4.00)):
            verts = _add_pyramid_cap(bm_enamel, (rx, by, rack_z - 0.25), 0.048, 0.048, 0.23)
            ck.paint_verts_color(bm_enamel, verts, herb_palette[(b_idx + s_idx * 2) % len(herb_palette)])

    # Finalize 5 static meshes grouped by canonical material
    objs.append(ck.bmesh_to_object(bm_cedar, "Int_Pills_Cedar", "Mat_Cedar_Slat", col_pills, bevel_width=0.0))
    objs.append(ck.bmesh_to_object(bm_trav, "Int_Pills_Travertine", "Mat_Travertine_Wall", col_pills, bevel_width=0.0))
    objs.append(ck.bmesh_to_object(bm_bronze, "Int_Pills_Bronze", "Mat_Bronze_Frame", col_pills, bevel_width=0.0))
    objs.append(ck.bmesh_to_object(bm_emissive, "Int_Pills_Emissive", "Mat_Emissive_Warm", col_pills, bevel_width=0.0))
    objs.append(_finalize_enamel(bm_enamel, "Int_Pills_Enamel", col_pills))
    return objs


# ---------------------------------------------------------------------------
# 3. 1TAKEPASS OVERPASS LOUNGE (`Col_Landmark_1TP`)
# ---------------------------------------------------------------------------
def _build_1tp_interior(col_1tp: bpy.types.Collection) -> list[bpy.types.Object]:
    """Build 1TakePass glazed study lounge interior matching `build_west_wing.py` floor_z=1.805m."""
    floor_z = 1.807  # +2mm clear of oak floor (1.805m) for zero coplanar Z-fighting
    objs: list[bpy.types.Object] = []

    bm_bronze = bmesh.new()
    bm_enamel = bmesh.new()
    bm_emissive = bmesh.new()

    # A. Miniature HK Driving Simulator Rig (`X[6.68, 7.56], Y[2.16, 2.58]`, clear of V1 desk Y>=2.65)
    sy = 2.37
    # Rig base chassis + seat pedestal
    ck.add_box(bm_bronze, (0.84, 0.36, 0.044), (7.12, sy, floor_z + 0.022))
    ck.add_box(bm_bronze, (0.14, 0.14, 0.062), (7.34, sy, floor_z + 0.077))
    # Sculpted bucket seat (terracotta shell + charcoal headrest)
    _add_enamel_box(bm_enamel, (0.26, 0.30, 0.06), (7.34, sy, floor_z + 0.14), "#B85136")
    _add_enamel_box(bm_enamel, (0.06, 0.30, 0.34), (7.46, sy, floor_z + 0.33), "#B85136", (0.0, math.radians(16.0), 0.0))
    _add_enamel_box(bm_enamel, (0.055, 0.18, 0.11), (7.50, sy, floor_z + 0.54), "#23272E", (0.0, math.radians(12.0), 0.0))
    # Dual metallic pedals (brake + accelerator)
    for py in (sy - 0.06, sy + 0.06):
        _add_enamel_box(bm_enamel, (0.024, 0.065, 0.12), (6.84, py, floor_z + 0.11), "#C8CFD8", (0.0, math.radians(-24.0), 0.0))
    # Angled bronze steering column + steering wheel + brass hub
    ck.add_box(bm_bronze, (0.04, 0.04, 0.34), (6.92, sy, floor_z + 0.21), (0.0, math.radians(-30.0), 0.0))
    ck.add_cylinder(
        bm_bronze, 0.095, 0.095, 0.024, segments=8,
        center=(7.00, sy, floor_z + 0.34), rot_euler=(0.0, math.radians(66.0), 0.0),
    )
    _add_enamel_box(bm_enamel, (0.026, 0.046, 0.046), (7.032, sy, floor_z + 0.348), "#C9A45C", (0.0, math.radians(-24.0), 0.0))
    # Glowing HUD display stand, bezel & warm emissive screen angled toward SE camera
    ck.add_box(bm_bronze, (0.04, 0.08, 0.34), (6.75, sy, floor_z + 0.21))
    ck.add_box(bm_bronze, (0.036, 0.38, 0.24), (6.76, sy, floor_z + 0.46), (0.0, 0.0, math.radians(-12.0)))
    ck.add_box(bm_emissive, (0.014, 0.33, 0.19), (6.792, sy, floor_z + 0.46), (0.0, 0.0, math.radians(-12.0)))

    # B. Illuminated HK Road-Sign Display Board (`X[7.94, 8.90], Y[3.11, 3.17], Z[2.25, 2.58]`)
    board_y = 3.154
    board_z = 2.415
    ck.add_box(bm_bronze, (0.94, 0.032, 0.32), (8.42, board_y, board_z))
    # Warm rim-light bars along top & bottom edges (+4mm proud of lightbox front)
    ck.add_box(bm_emissive, (0.94, 0.016, 0.018), (8.42, 3.126, 2.572))
    ck.add_box(bm_emissive, (0.94, 0.016, 0.018), (8.42, 3.126, 2.258))

    # Sign 1: Iconic HK Red Prohibition Circle ("No Entry")
    _add_enamel_cyl(bm_enamel, 0.092, 0.092, 0.014, 8, (8.12, 3.130, board_z), "#D93829", (math.radians(90.0), 0.0, 0.0))
    _add_enamel_box(bm_enamel, (0.135, 0.010, 0.032), (8.12, 3.120, board_z), "#F4F1EA")

    # Sign 2: Iconic HK Blue Mandatory Directional Arrow
    _add_enamel_cyl(bm_enamel, 0.092, 0.092, 0.014, 8, (8.42, 3.130, board_z), "#1D5FA7", (math.radians(90.0), 0.0, 0.0))
    _add_enamel_box(bm_enamel, (0.026, 0.010, 0.082), (8.42, 3.120, board_z - 0.026), "#F4F1EA")
    arrow_verts = _add_tri_prism_y(
        bm_enamel,
        [(8.366, board_z + 0.010), (8.474, board_z + 0.010), (8.420, board_z + 0.072)],
        3.115,
        3.125,
    )
    ck.paint_verts_color(bm_enamel, arrow_verts, "#F4F1EA")

    # Sign 3: Iconic HK Yellow Warning Diamond
    _add_enamel_box(bm_enamel, (0.130, 0.014, 0.130), (8.72, 3.130, board_z), "#EAB308", (0.0, math.radians(45.0), 0.0))
    _add_enamel_box(bm_enamel, (0.020, 0.010, 0.078), (8.72, 3.120, board_z + 0.006), "#23272E")

    # Finalize 3 static meshes grouped by canonical material
    objs.append(ck.bmesh_to_object(bm_bronze, "Int_1TP_Bronze", "Mat_Bronze_Frame", col_1tp, bevel_width=0.0))
    objs.append(_finalize_enamel(bm_enamel, "Int_1TP_Enamel", col_1tp))
    objs.append(ck.bmesh_to_object(bm_emissive, "Int_1TP_Emissive", "Mat_Emissive_Warm", col_1tp, bevel_width=0.0))
    return objs


def build_west_interior(contract: dict | None = None) -> list[bpy.types.Object]:
    """Build curated V2 interiors for Workout, Apothecary Greenhouse, and 1TakePass."""
    _ = contract  # Contract coordinates strictly match world_contract.json
    col_workout = ck.get_or_create_collection("Col_Landmark_Workout")
    col_pills = ck.get_or_create_collection("Col_Landmark_Pills")
    col_1tp = ck.get_or_create_collection("Col_Landmark_1TP")

    objs: list[bpy.types.Object] = []
    objs.extend(_build_workout_interior(col_workout))
    objs.extend(_build_pills_interior(col_pills))
    objs.extend(_build_1tp_interior(col_1tp))
    return objs


def _standalone_verify(objs: list[bpy.types.Object], contract: dict) -> None:
    """Verify pivots, triangle budget (<=2200), manifoldness, and material grouping."""
    total_tris = 0
    non_manifold: list[tuple[str, int]] = []
    degenerate: list[tuple[str, int]] = []
    static_per_col: dict[str, int] = {}

    for obj in objs:
        if obj.type != "MESH":
            continue
        me = obj.data
        me.calc_loop_triangles()
        total_tris += len(me.loop_triangles)
        if obj.parent is None:
            cname = obj.users_collection[0].name if obj.users_collection else "Unknown"
            static_per_col[cname] = static_per_col.get(cname, 0) + 1
        bm = bmesh.new()
        bm.from_mesh(me)
        nm = sum(1 for e in bm.edges if not e.is_manifold)
        deg = sum(1 for f in bm.faces if f.calc_area() < 1e-7)
        bm.free()
        if nm:
            non_manifold.append((obj.name, nm))
        if deg:
            degenerate.append((obj.name, deg))

    expected = {
        p["name"]: Vector(p["blenderPos"])
        for p in contract.get("ambientPivots", [])
        if p["name"] in ("Pivot_Workout_RowingErg", "Pivot_Pills_HerbMortar", "Pivot_Pills_Sundial")
    }
    piv_errs: list[str] = []
    bpy.context.view_layer.update()
    for name, want in expected.items():
        pobj = bpy.data.objects.get(name)
        if pobj is None:
            piv_errs.append(f"Missing {name}")
            continue
        drift = (pobj.matrix_world.translation - want).length
        if drift > 1e-5:
            piv_errs.append(f"{name} drift={drift:.6f}m")
        if not pobj.children:
            piv_errs.append(f"{name} has 0 children")

    print(f"[v2_west_interior] Objects: {len(objs)} | Tris: {total_tris} / 2200 | Static/col: {static_per_col}")
    print(f"[v2_west_interior] Non-manifold: {non_manifold} | Degenerate: {degenerate} | Pivot errs: {piv_errs}")
    if total_tris > 2200:
        raise RuntimeError(f"Triangle budget exceeded: {total_tris} > 2200")
    if non_manifold or degenerate or piv_errs:
        raise RuntimeError(f"Verification failed: nm={non_manifold}, deg={degenerate}, piv={piv_errs}")


if __name__ == "__main__":
    import build_west_wing

    bpy.ops.wm.read_factory_settings(use_empty=True)
    contract_data = ck.load_contract()
    base_objs = build_west_wing.build(contract_data)
    int_objs = build_west_interior(contract_data)
    ck.apply_all_transforms(base_objs + int_objs)
    _standalone_verify(int_objs, contract_data)
    print("[v2_west_interior] OK — verified alongside build_west_wing.py.")
