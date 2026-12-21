"""Landmark 1 builder: `/` ChillPark HQ Main Pavilion (`Col_Landmark_HQ`).

Builds a museum-grade cantilevered cedar & honed-travertine harbor pavilion on
the Crown Tier (`blenderPos = [0.4, -0.2, 2.55]`), complete with corner low-iron
glass atrium, curated warm interior, split-face basalt hearth chimney, and exact
contract pivots (`Pivot_HQ_GlassDoor`, `Pivot_HQ_Beacon`).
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

import common_kit as kit  # noqa: E402


def _clear_previous_hq() -> None:
    """Remove any prior HQ objects so standalone/repeated runs stay idempotent."""
    prefixes = ("HQ_", "Pivot_HQ_", "Pivot_Roof_HQ_", "Emissive_HQ_", "Glass_HQ_")
    for obj in list(bpy.data.objects):
        if obj.name.startswith(prefixes):
            bpy.data.objects.remove(obj, do_unlink=True)


def _add_coursed_wall(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    y0: float,
    y1: float,
    z0: float,
    z1: float,
    courses: int = 6,
    reveal: float = 0.016,
    joint_z: float = 0.028,
) -> None:
    """Build a monolithic wall with recessed horizontal architectural reveal courses."""
    cx = 0.5 * (x0 + x1)
    cy = 0.5 * (y0 + y1)
    sx = x1 - x0
    sy = y1 - y0
    total_h = z1 - z0
    course_h = (total_h - (courses - 1) * joint_z) / courses

    # Recessed mortar band between courses (clear height >= 20mm so 6mm bevel never clamps)
    core_sx = max(0.06, sx - 2.0 * reveal)
    core_sy = max(0.06, sy - 2.0 * reveal)
    band_h = joint_z - 0.008
    for i in range(courses):
        cz0 = z0 + i * (course_h + joint_z)
        cz = cz0 + 0.5 * course_h
        kit.add_box(bm, (sx, sy, course_h), (cx, cy, cz))
        if i < courses - 1:
            jz = cz0 + course_h + 0.5 * joint_z
            kit.add_box(bm, (core_sx, core_sy, band_h), (cx, cy, jz))


def _build_foundation_and_deck(
    col_hq: bpy.types.Collection,
    col_emissive: bpy.types.Collection,
) -> list[bpy.types.Object]:
    """Build grounded basalt shadow-gap foundation, cantilevered oak deck, steps & balustrades."""
    objs: list[bpy.types.Object] = []

    # 1. Basalt recessed plinth (z = 2.50..2.66, seated 5cm into Crown tier z=2.55)
    bm_basalt = bmesh.new()
    kit.add_box(bm_basalt, (5.80, 4.30, 0.16), (0.35, -0.05, 2.58))
    # Lower arrival step tread from South Grand Basalt Stair (y = -2.72..-2.36)
    kit.add_box(bm_basalt, (1.96, 0.36, 0.13), (0.40, -2.54, 2.565))
    objs.append(
        kit.bmesh_to_object(
            bm_basalt,
            "HQ_Foundation_Plinth",
            "Mat_Basalt_Plinth",
            col_hq,
            bevel_width=0.010,
            bevel_segments=1,
        )
    )

    # 2. Cantilevered smoked-oak harbor viewing deck (z = 2.666..2.800)
    bm_oak = bmesh.new()
    # Main lower deck slab + slightly inset upper plank wearing surface for crisp edge reveal
    kit.add_box(bm_oak, (6.52, 4.86, 0.084), (0.40, -0.18, 2.708))
    kit.add_box(bm_oak, (6.44, 4.78, 0.044), (0.40, -0.18, 2.778))
    # Upper South entry floating oak tread (z = 2.64..2.70)
    kit.add_box(bm_oak, (1.88, 0.34, 0.056), (0.40, -2.46, 2.670))
    objs.append(
        kit.bmesh_to_object(
            bm_oak,
            "HQ_Oak_HarborDeck",
            "Mat_Oak_Deck",
            col_hq,
            bevel_width=0.008,
            bevel_segments=1,
            uv_scale=0.55,
        )
    )

    # 3. Perimeter blackened-bronze deck fascia trim & harbor balustrades
    bm_rail = bmesh.new()
    # Perimeter shadow-line drip trim around cantilevered deck (>= 6mm clear of oak slab)
    kit.add_box(bm_rail, (6.52, 0.032, 0.052), (0.40, -2.634, 2.722))  # South
    kit.add_box(bm_rail, (6.52, 0.032, 0.052), (0.40, 2.274, 2.722))   # North
    kit.add_box(bm_rail, (0.032, 4.84, 0.052), (3.684, -0.18, 2.722))  # East
    kit.add_box(bm_rail, (0.032, 4.84, 0.052), (-2.884, -0.18, 2.722)) # West

    def add_railing_run(p0: tuple[float, float], p1: tuple[float, float], posts: int) -> None:
        dx = p1[0] - p0[0]
        dy = p1[1] - p0[1]
        length = math.hypot(dx, dy)
        if length < 0.12:
            return
        ang = math.atan2(dy, dx)
        mx = 0.5 * (p0[0] + p1[0])
        my = 0.5 * (p0[1] + p1[1])
        # Top flat architectural handrail + 2 slender mid-rails
        kit.add_box(bm_rail, (length + 0.03, 0.042, 0.026), (mx, my, 3.60), (0.0, 0.0, ang))
        kit.add_box(bm_rail, (length, 0.016, 0.016), (mx, my, 3.32), (0.0, 0.0, ang))
        kit.add_box(bm_rail, (length, 0.016, 0.016), (mx, my, 3.04), (0.0, 0.0, ang))
        for i in range(posts):
            t = i / max(1, posts - 1) if posts > 1 else 0.5
            px = p0[0] + dx * t
            py = p0[1] + dy * t
            kit.add_box(bm_rail, (0.030, 0.030, 0.768), (px, py, 3.196))

    # South harbor edge left & right of Grand Stair entry (-0.62..1.42 open)
    add_railing_run((-2.78, -2.52), (-0.66, -2.52), 4)
    add_railing_run((1.46, -2.52), (3.56, -2.52), 4)
    # East promenade south & north of East Sky-Walk landing (0.32..1.32 open)
    add_railing_run((3.56, -2.48), (3.56, 0.28), 5)
    add_railing_run((3.56, 1.36), (3.56, 2.16), 2)
    # West edge return near South viewing corner
    add_railing_run((-2.78, -2.48), (-2.78, -1.78), 2)

    objs.append(
        kit.bmesh_to_object(
            bm_rail,
            "HQ_Deck_Balustrades",
            "Mat_Bronze_Frame",
            col_hq,
        )
    )

    # 4. Warm under-deck & step LED light coves (offset >= 6mm clear of stone/oak)
    bm_led = bmesh.new()
    kit.add_box(bm_led, (1.76, 0.024, 0.018), (0.40, -2.31, 2.626))  # Upper step riser glow
    kit.add_box(bm_led, (5.60, 0.026, 0.020), (0.40, -2.23, 2.648))  # South cantilevered soffit strip
    kit.add_box(bm_led, (0.026, 4.10, 0.020), (3.28, -0.05, 2.648))  # East cantilevered soffit strip
    objs.append(kit.bmesh_to_object(bm_led, "Emissive_HQ_DeckCoves", "Mat_Emissive_Warm", col_emissive))

    return objs


def _build_travertine_walls_and_chimney(
    col_hq: bpy.types.Collection,
    col_emissive: bpy.types.Collection,
) -> list[bpy.types.Object]:
    """Build twin coursed honed-travertine shear walls and split-face basalt hearth chimney."""
    objs: list[bpy.types.Object] = []

    # 1. Twin monumental honed travertine shear walls (z = 2.806..5.080)
    bm_trav = bmesh.new()
    # West primary shear wall (north of hearth) + South-West wing pier
    _add_coursed_wall(bm_trav, -2.62, -2.24, 0.22, 2.12, 2.806, 5.080, courses=6)
    _add_coursed_wall(bm_trav, -2.62, -2.24, -1.92, -0.92, 2.806, 5.080, courses=6)
    # North gallery spine wall (leaving clerestory niche & NW courtyard rhythm)
    _add_coursed_wall(bm_trav, -2.20, 0.82, 1.80, 2.14, 2.806, 5.080, courses=6)
    # East-North architectural fin wall anchoring cantilevered canopy
    _add_coursed_wall(bm_trav, 2.58, 2.96, 0.62, 2.14, 2.806, 5.080, courses=6)
    # Low interior travertine hearth bench extending along West side
    kit.add_box(bm_trav, (0.58, 2.54, 0.34), (-1.92, -0.35, 2.976))
    objs.append(
        kit.bmesh_to_object(
            bm_trav,
            "HQ_Travertine_ShearWalls",
            "Mat_Travertine_Wall",
            col_hq,
            bevel_width=0.006,
            bevel_segments=1,
            uv_scale=0.42,
        )
    )

    # 2. Split-face volcanic basalt fireplace & chimney mass (z = 2.51..5.90)
    bm_chim = bmesh.new()
    # Grounded lower chimney base (-2.50..-1.56, y = -0.88..0.18), z_bot = 2.51 (1cm clear of plinth z=2.50)
    kit.add_box(bm_chim, (0.94, 1.06, 0.67), (-2.03, -0.35, 2.845))
    # Firebox cheeks & back wall leaving open East-facing hearth mouth (z = 3.186..3.74)
    kit.add_box(bm_chim, (0.34, 1.06, 0.548), (-2.33, -0.35, 3.460))  # Back spine
    kit.add_box(bm_chim, (0.58, 0.22, 0.548), (-1.85, -0.77, 3.460))  # South cheek
    kit.add_box(bm_chim, (0.58, 0.22, 0.548), (-1.85, 0.07, 3.460))   # North cheek
    # Stepped upper chimney shaft rising cleanly through roof canopy to z = 5.90
    shaft_courses = [
        ((-2.03, -0.35, 4.10), (0.92, 1.02, 0.71)),
        ((-2.03, -0.35, 4.82), (0.86, 0.96, 0.71)),
        ((-2.03, -0.35, 5.54), (0.78, 0.88, 0.71)),
    ]
    for center, size in shaft_courses:
        kit.add_box(bm_chim, size, center)
    objs.append(
        kit.bmesh_to_object(
            bm_chim,
            "HQ_Basalt_Chimney",
            "Mat_Basalt_Plinth",
            col_hq,
            bevel_width=0.012,
            bevel_segments=1,
            uv_scale=0.50,
        )
    )

    # 3. Stepped blackened-bronze chimney rain hood & spark-arrestor louvers (z = 5.904..6.12)
    bm_hood = bmesh.new()
    kit.add_box(bm_hood, (0.86, 0.96, 0.036), (-2.03, -0.35, 5.922))  # Collar flashing
    for px in (-2.34, -1.72):
        for py in (-0.70, 0.00):
            kit.add_box(bm_hood, (0.036, 0.036, 0.13), (px, py, 6.010))
    kit.add_box(bm_hood, (0.92, 1.02, 0.038), (-2.03, -0.35, 6.098))  # Top rain cap
    # Mantel lintel trim bar above hearth mouth
    kit.add_box(bm_hood, (0.04, 1.08, 0.045), (-1.54, -0.35, 3.765))
    objs.append(
        kit.bmesh_to_object(
            bm_hood,
            "HQ_Chimney_RainHood",
            "Mat_Bronze_Frame",
            col_hq,
            bevel_width=0.004,
            bevel_segments=1,
        )
    )

    # 4. Glowing 2500K hearth ember bed & sculpted flame-kissed core inside firebox
    bm_ember = bmesh.new()
    kit.add_box(bm_ember, (0.38, 0.52, 0.055), (-1.94, -0.35, 3.225))
    kit.add_cylinder(bm_ember, 0.045, 0.040, 0.42, 10, (-1.92, -0.35, 3.29), (math.radians(86), 0.0, 0.18))
    kit.add_cylinder(bm_ember, 0.038, 0.035, 0.38, 10, (-1.86, -0.33, 3.33), (math.radians(94), 0.0, -0.22))
    objs.append(kit.bmesh_to_object(bm_ember, "Emissive_HQ_Hearth", "Mat_Emissive_Warm", col_emissive))

    return objs


def _parent_local_to_pivot(obj: bpy.types.Object, pivot: bpy.types.Object) -> bpy.types.Object:
    obj.parent = pivot
    obj.matrix_parent_inverse = Matrix.Identity(4)
    obj.location = Vector((0.0, 0.0, 0.0))
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    obj.scale = Vector((1.0, 1.0, 1.0))
    return obj


def _build_cantilevered_roof(
    contract: dict,
    col_hq: bpy.types.Collection,
    col_glass: bpy.types.Collection,
    col_emissive: bpy.types.Collection,
    col_pivots: bpy.types.Collection,
) -> tuple[bpy.types.Object, list[bpy.types.Object]]:
    """Build detachable cantilevered cedar-slatted roof canopy under Pivot_Roof_HQ_Cutaway."""
    objs: list[bpy.types.Object] = []

    roof_spec = next(
        (r for r in contract.get("cutawayRoofs", []) if r["name"] == "Pivot_Roof_HQ_Cutaway"),
        {"name": "Pivot_Roof_HQ_Cutaway", "blenderPos": [0.4, -0.12, 5.12], "threePos": [0.4, 5.12, 0.12]},
    )
    roof_origin = Vector(tuple(float(v) for v in roof_spec["blenderPos"]))
    pivot_roof = kit.create_pivot(
        roof_spec["name"], roof_spec["blenderPos"], col_pivots, roof_spec.get("threePos")
    )
    objs.append(pivot_roof)

    # Roof footprint: X in [-2.92, 3.72] (6.64m), Y in [-2.54, 2.30] (4.84m), Z in [5.12, 5.42]
    # Framed around skylight aperture X in [0.10, 1.70], Y in [-0.85, 0.45]
    # and widened chimney collar X in [-2.52, -1.54], Y in [-0.89, 0.45] (>=30mm clear of rain hood X[-2.49,-1.57], Y[-0.86,0.16])
    bm_bronze = bmesh.new()
    # Structural roof slab quadrants around skylight & chimney (no overlapping coplanar faces)
    # South roof deck band (y = -2.54..-0.89 -> 30mm south clearance to chimney rain cap y = -0.86)
    kit.add_box(bm_bronze, (6.64, 1.65, 0.18), (0.40, -1.715, 5.29))
    # North roof deck band (y = 0.45..2.30)
    kit.add_box(bm_bronze, (6.64, 1.85, 0.18), (0.40, 1.375, 5.29))
    # Middle band segments (y = -0.88..0.44): West tip, Mid bridge, East cantilever
    kit.add_box(bm_bronze, (0.40, 1.32, 0.18), (-2.72, -0.22, 5.29))   # West of chimney (x <= -2.52)
    kit.add_box(bm_bronze, (1.62, 1.32, 0.18), (-0.73, -0.22, 5.29))   # Between chimney & skylight (x >= -1.54)
    kit.add_box(bm_bronze, (2.00, 1.32, 0.18), (2.72, -0.22, 5.29))    # East of skylight

    # Crisp perimeter blackened-bronze fascia coping overhang (z = 5.10..5.45)
    kit.add_box(bm_bronze, (6.72, 0.048, 0.34), (0.40, -2.566, 5.27))  # South fascia
    kit.add_box(bm_bronze, (6.72, 0.048, 0.34), (0.40, 2.326, 5.27))   # North fascia
    kit.add_box(bm_bronze, (0.048, 4.84, 0.34), (3.746, -0.12, 5.27))  # East fascia
    kit.add_box(bm_bronze, (0.048, 4.84, 0.34), (-2.946, -0.12, 5.27)) # West fascia

    # Raised skylight bronze curb & 2 transverse skylight mullions (z = 5.386..5.52)
    kit.add_box(bm_bronze, (1.72, 0.048, 0.13), (0.90, -0.876, 5.452))
    kit.add_box(bm_bronze, (1.72, 0.048, 0.13), (0.90, 0.476, 5.452))
    kit.add_box(bm_bronze, (0.048, 1.30, 0.13), (0.076, -0.20, 5.452))
    kit.add_box(bm_bronze, (0.048, 1.30, 0.13), (1.724, -0.20, 5.452))
    kit.add_box(bm_bronze, (0.032, 1.28, 0.05), (0.63, -0.20, 5.485))
    kit.add_box(bm_bronze, (0.032, 1.28, 0.05), (1.17, -0.20, 5.485))

    # Static rooftop pedestal for Pivot_HQ_Beacon at (2.20, 0.80), z = 5.386..5.642
    kit.add_box(bm_bronze, (0.34, 0.34, 0.06), (2.20, 0.80, 5.418))
    kit.add_cylinder(bm_bronze, 0.095, 0.068, 0.19, 14, (2.20, 0.80, 5.545))

    # Apply the canonical 5mm architectural bevel to existing canopy geometry before appending V4 crisp arrays
    bmesh.ops.remove_doubles(bm_bronze, verts=bm_bronze.verts, dist=1e-4)
    bmesh.ops.recalc_face_normals(bm_bronze, faces=bm_bronze.faces)
    sharp_edges = [e for e in bm_bronze.edges if e.is_manifold and e.calc_face_angle(0.0) > math.radians(32)]
    if sharp_edges:
        bmesh.ops.bevel(
            bm_bronze,
            geom=sharp_edges,
            offset=0.005,
            segments=1,
            profile=0.5,
            affect="EDGES",
            clamp_overlap=True,
        )
        bmesh.ops.recalc_face_normals(bm_bronze, faces=bm_bronze.faces)

    # V4 Architectural Solar Louver Array (World X[-1.28,+1.08], Y[+0.98,+1.94], Z[5.382,5.660])
    kit.add_box(bm_bronze, (2.34, 0.044, 0.022), (-0.10, 1.18, 5.393))  # South longitudinal rail
    kit.add_box(bm_bronze, (2.34, 0.044, 0.024), (-0.10, 1.72, 5.600))  # North elevated rail
    for sx in (-1.18, 0.98):
        kit.add_box(bm_bronze, (0.040, 0.040, 0.204), (sx, 1.72, 5.484))  # North stanchions
    louver_tilt = math.radians(22.0)
    louver_rot = Euler((louver_tilt, 0.0, 0.0), "XYZ").to_matrix()
    fin_profile = ((-0.300, -0.010), (0.300, -0.010), (0.300, 0.002), (0.286, 0.010), (-0.286, 0.010), (-0.300, 0.002))
    for i in range(6):
        fx = -1.075 + i * 0.390
        org = Vector((fx, 1.45, 5.532))
        l_ring = [bm_bronze.verts.new(org + louver_rot @ Vector((-0.172, py, pz))) for py, pz in fin_profile]
        r_ring = [bm_bronze.verts.new(org + louver_rot @ Vector((+0.172, py, pz))) for py, pz in fin_profile]
        bm_bronze.faces.new(list(reversed(l_ring)))
        bm_bronze.faces.new(r_ring)
        for k in range(len(fin_profile)):
            kn = (k + 1) % len(fin_profile)
            bm_bronze.faces.new((l_ring[k], l_ring[kn], r_ring[kn], r_ring[k]))

    # V4 Bronze Weather-Station Parabolic Dish at World B(+2.88, -1.48, 5.382), z_top <= 5.92m
    dx, dy, dz0 = 2.88, -1.48, 5.382
    mast_prof = ((0.082, 0.000), (0.044, 0.026), (0.024, 0.228))
    m_rings = [
        [bm_bronze.verts.new((dx + r * math.cos(math.tau * s / 6), dy + r * math.sin(math.tau * s / 6), dz0 + h)) for s in range(6)]
        for r, h in mast_prof
    ]
    bm_bronze.faces.new(list(reversed(m_rings[0])))
    bm_bronze.faces.new(m_rings[-1])
    for b_idx in range(len(m_rings) - 1):
        r0, r1 = m_rings[b_idx], m_rings[b_idx + 1]
        for s in range(6):
            sn = (s + 1) % 6
            bm_bronze.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
    kit.add_box(bm_bronze, (0.068, 0.046, 0.046), (dx, dy, 5.635))  # Azimuth yoke

    dish_c = Vector((dx, dy, 5.710))
    dish_tilt, dish_az = math.radians(38.0), math.radians(-45.0)
    z_ax = Vector((math.sin(dish_tilt) * math.cos(dish_az), math.sin(dish_tilt) * math.sin(dish_az), math.cos(dish_tilt))).normalized()
    x_ax = Vector((0.0, 0.0, 1.0)).cross(z_ax).normalized()
    y_ax = z_ax.cross(x_ax).normalized()
    dish_prof = ((0.045, -0.022), (0.240, 0.056), (0.232, 0.068), (0.036, 0.002))
    d_rings = [
        [
            bm_bronze.verts.new(
                dish_c + x_ax * (r * math.cos(math.tau * s / 10)) + y_ax * (r * math.sin(math.tau * s / 10)) + z_ax * h
            )
            for s in range(10)
        ]
        for r, h in dish_prof
    ]
    bm_bronze.faces.new(list(reversed(d_rings[0])))
    bm_bronze.faces.new(d_rings[-1])
    for b_idx in range(len(d_rings) - 1):
        r0, r1 = d_rings[b_idx], d_rings[b_idx + 1]
        for s in range(10):
            sn = (s + 1) % 10
            bm_bronze.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
    for k in range(3):
        ang = k * (math.tau / 3.0) + math.radians(30.0)
        p0 = dish_c + x_ax * (0.195 * math.cos(ang)) + y_ax * (0.195 * math.sin(ang)) + z_ax * 0.068
        p1 = dish_c + x_ax * (0.018 * math.cos(ang)) + y_ax * (0.018 * math.sin(ang)) + z_ax * 0.205
        d_vec = p1 - p0
        sz_ax = d_vec.normalized()
        s_ref = Vector((0.0, 1.0, 0.0)) if abs(sz_ax.x) > 0.85 else Vector((1.0, 0.0, 0.0))
        sx_ax = s_ref.cross(sz_ax).normalized()
        sy_ax = sz_ax.cross(sx_ax).normalized()
        sr0 = [bm_bronze.verts.new(p0 + sx_ax * (0.007 * math.cos(math.tau * j / 3)) + sy_ax * (0.007 * math.sin(math.tau * j / 3))) for j in range(3)]
        sr1 = [bm_bronze.verts.new(p1 + sx_ax * (0.005 * math.cos(math.tau * j / 3)) + sy_ax * (0.005 * math.sin(math.tau * j / 3))) for j in range(3)]
        bm_bronze.faces.new(list(reversed(sr0)))
        bm_bronze.faces.new(sr1)
        for j in range(3):
            jn = (j + 1) % 3
            bm_bronze.faces.new((sr0[j], sr0[jn], sr1[jn], sr1[j]))

    bmesh.ops.translate(bm_bronze, verts=bm_bronze.verts, vec=-roof_origin)
    objs.append(
        _parent_local_to_pivot(
            kit.bmesh_to_object(
                bm_bronze,
                "HQ_Roof_BronzeCanopy",
                "Mat_Bronze_Frame",
                col_hq,
                bevel_width=0.0,
            ),
            pivot_roof,
        )
    )

    # Cedar-slatted underside soffit battens (z = 5.068..5.114, >= 6mm clear of perimeter bronze fascia)
    bm_cedar = bmesh.new()
    n_slats = 20
    for i in range(n_slats):
        sx = -2.81 + i * (6.42 / (n_slats - 1))
        in_chimney = -2.595 <= sx <= -1.465
        in_skylight = 0.06 <= sx <= 1.74
        if in_chimney:
            kit.add_box(bm_cedar, (0.15, 1.58, 0.044), (sx, -1.68, 5.091))
            kit.add_box(bm_cedar, (0.15, 2.02, 0.044), (sx, 1.22, 5.091))
        elif in_skylight:
            kit.add_box(bm_cedar, (0.15, 1.54, 0.044), (sx, -1.70, 5.091))
            kit.add_box(bm_cedar, (0.15, 1.74, 0.044), (sx, 1.36, 5.091))
        else:
            kit.add_box(bm_cedar, (0.15, 4.70, 0.044), (sx, -0.12, 5.091))
    # Interior warm timber ceiling rafters spanning E-W beneath cedar slats (ry=-0.55 trimmed to x >= -1.54 to clear chimney)
    for ry in (-1.45, 0.35, 1.25):
        kit.add_box(bm_cedar, (4.42, 0.085, 0.10), (0.00, ry, 5.010))
    kit.add_box(bm_cedar, (3.75, 0.085, 0.10), (0.335, -0.55, 5.010))
    bmesh.ops.translate(bm_cedar, verts=bm_cedar.verts, vec=-roof_origin)
    objs.append(
        _parent_local_to_pivot(
            kit.bmesh_to_object(
                bm_cedar,
                "HQ_Roof_CedarSoffit",
                "Mat_Cedar_Slat",
                col_hq,
                uv_scale=0.60,
            ),
            pivot_roof,
        )
    )

    # Skylight low-iron glass pane (z = 5.445, cleanly suspended inside bronze curb)
    bm_sky_glass = bmesh.new()
    kit.add_box(bm_sky_glass, (1.58, 1.24, 0.016), (0.90, -0.20, 5.445))
    # V4 Flush low-iron photovoltaic glass facets seated +2mm atop the 6 south-tilted solar louver fins
    for i in range(6):
        fx = -1.075 + i * 0.390
        g_center = Vector((fx, 1.45, 5.532)) + louver_rot @ Vector((0.0, 0.0, 0.0155))
        kit.add_box(bm_sky_glass, (0.320, 0.560, 0.007), g_center, (louver_tilt, 0.0, 0.0))
    bmesh.ops.translate(bm_sky_glass, verts=bm_sky_glass.verts, vec=-roof_origin)
    objs.append(
        _parent_local_to_pivot(
            kit.bmesh_to_object(bm_sky_glass, "Glass_HQ_Skylight", "Mat_Glass_LowIron", col_glass),
            pivot_roof,
        )
    )

    # Recessed warm architectural soffit wash ribbons along South & East eaves + dish telemetry beacon ring
    bm_soffit_led = bmesh.new()
    kit.add_box(bm_soffit_led, (5.40, 0.032, 0.018), (0.45, -2.32, 5.052))
    kit.add_box(bm_soffit_led, (0.032, 3.80, 0.018), (3.42, -0.15, 5.052))
    beacon_mat = Matrix((
        (x_ax.x, y_ax.x, z_ax.x, 0.0),
        (x_ax.y, y_ax.y, z_ax.y, 0.0),
        (x_ax.z, y_ax.z, z_ax.z, 0.0),
        (0.0, 0.0, 0.0, 1.0),
    ))
    b_c = dish_c + z_ax * 0.222
    bmesh.ops.create_cone(
        bm_soffit_led,
        cap_ends=True,
        cap_tris=False,
        segments=4,
        radius1=0.022,
        radius2=0.022,
        depth=0.016,
        matrix=Matrix.Translation(b_c) @ beacon_mat,
    )
    bmesh.ops.translate(bm_soffit_led, verts=bm_soffit_led.verts, vec=-roof_origin)
    objs.append(
        _parent_local_to_pivot(
            kit.bmesh_to_object(bm_soffit_led, "Emissive_HQ_SoffitWash", "Mat_Emissive_Warm", col_emissive),
            pivot_roof,
        )
    )

    return pivot_roof, objs


def _build_atrium_and_interior(
    col_hq: bpy.types.Collection,
    col_glass: bpy.types.Collection,
    col_emissive: bpy.types.Collection,
) -> list[bpy.types.Object]:
    """Build corner low-iron glass atrium, bronze mullions, and curated warm interior."""
    objs: list[bpy.types.Object] = []

    # 1. Fixed blackened-bronze atrium curtain-wall mullions & sliding door overhead track
    bm_mullion = bmesh.new()
    # South curtain-wall sill & head beams at y = -2.08 (z_bot = 2.808, >= 8mm clear of oak deck)
    # Left of sliding door opening (X = -2.22..-0.30), Right of opening (X = 1.10..2.84)
    kit.add_box(bm_mullion, (1.92, 0.046, 0.036), (-1.26, -2.08, 2.826))
    kit.add_box(bm_mullion, (1.74, 0.046, 0.036), (1.97, -2.08, 2.826))
    # Continuous transom bar at z = 4.49 & top header at z = 4.94 along South (X = -2.22..2.84)
    kit.add_box(bm_mullion, (5.06, 0.050, 0.044), (0.31, -2.08, 4.49))
    kit.add_box(bm_mullion, (5.06, 0.050, 0.044), (0.31, -2.08, 4.94))
    # Overhead cantilevered bronze sliding door track rail at y = -2.15 (7cm exterior offset, cleanly above rollers)
    kit.add_box(bm_mullion, (2.92, 0.044, 0.048), (1.08, -2.15, 4.532))

    # South vertical mullions (z = 2.852..4.462 & 4.520..4.910, cleanly clear of sill/head)
    for mx in (-2.20, -1.25, -0.30, 1.10, 1.96, 2.82):
        kit.add_box(bm_mullion, (0.042, 0.048, 1.610), (mx, -2.08, 3.657))
        kit.add_box(bm_mullion, (0.042, 0.048, 0.390), (mx, -2.08, 4.715))

    # East full-height curtain wall at x = 2.82 (Y = -2.02..0.60)
    kit.add_box(bm_mullion, (0.046, 2.60, 0.036), (2.82, -0.71, 2.826))
    kit.add_box(bm_mullion, (0.050, 2.60, 0.044), (2.82, -0.71, 4.49))
    kit.add_box(bm_mullion, (0.050, 2.60, 0.044), (2.82, -0.71, 4.94))
    for my in (-1.18, -0.30, 0.58):
        kit.add_box(bm_mullion, (0.048, 0.042, 1.610), (2.82, my, 3.657))
        kit.add_box(bm_mullion, (0.048, 0.042, 0.390), (2.82, my, 4.715))

    # North-East clerestory window frame at y = 1.96 (X = 0.85..2.55)
    kit.add_box(bm_mullion, (1.70, 0.046, 0.036), (1.70, 1.96, 2.826))
    kit.add_box(bm_mullion, (1.70, 0.050, 0.044), (1.70, 1.96, 4.94))
    for mx in (0.87, 1.70, 2.53):
        kit.add_box(bm_mullion, (0.042, 0.048, 2.060), (mx, 1.96, 3.882))

    objs.append(
        kit.bmesh_to_object(
            bm_mullion,
            "HQ_Atrium_Mullions",
            "Mat_Bronze_Frame",
            col_hq,
        )
    )

    # 2. Fixed low-iron glass atrium panes (offset cleanly inside bays, >= 6mm from mullions)
    bm_glass = bmesh.new()
    # South lower fixed bays (excluding doorway X = -0.30..1.10)
    kit.add_box(bm_glass, (0.89, 0.014, 1.61), (-1.725, -2.08, 3.655))
    kit.add_box(bm_glass, (0.89, 0.014, 1.61), (-0.775, -2.08, 3.655))
    kit.add_box(bm_glass, (0.80, 0.014, 1.61), (1.53, -2.08, 3.655))
    kit.add_box(bm_glass, (0.80, 0.014, 1.61), (2.39, -2.08, 3.655))
    # South upper clerestory transom glass bays (all 5 bays across South)
    for x0, x1 in ((-2.17, -1.28), (-1.22, -0.33), (-0.27, 1.07), (1.13, 1.93), (1.99, 2.79)):
        kit.add_box(bm_glass, (x1 - x0, 0.014, 0.39), (0.5 * (x0 + x1), -2.08, 4.715))
    # East lower & clerestory glass bays
    for y0, y1 in ((-2.04, -1.21), (-1.15, -0.33), (-0.27, 0.55)):
        cy = 0.5 * (y0 + y1)
        sy = y1 - y0
        kit.add_box(bm_glass, (0.014, sy, 1.61), (2.82, cy, 3.655))
        kit.add_box(bm_glass, (0.014, sy, 0.39), (2.82, cy, 4.715))
    # North-East garden view bays
    kit.add_box(bm_glass, (0.77, 0.014, 2.06), (1.285, 1.96, 3.88))
    kit.add_box(bm_glass, (0.77, 0.014, 2.06), (2.115, 1.96, 3.88))

    objs.append(kit.bmesh_to_object(bm_glass, "Glass_HQ_Atrium", "Mat_Glass_LowIron", col_glass))

    # 3. Curated Warm Interior: Lounge L-Sofa, Coffee Table, Command Desk & Credenza
    bm_furn_oak = bmesh.new()
    # Lounge L-sofa smoked-oak plinth frame (facing West hearth & South harbor)
    kit.add_box(bm_furn_oak, (1.68, 0.78, 0.11), (-0.18, 0.52, 2.862))
    kit.add_box(bm_furn_oak, (0.76, 1.08, 0.11), (0.28, -0.44, 2.862))
    # Sculpted low coffee table with dual architectural slab legs
    kit.add_box(bm_furn_oak, (0.98, 0.56, 0.042), (-0.52, -0.38, 3.12))
    kit.add_box(bm_furn_oak, (0.06, 0.44, 0.28), (-0.82, -0.38, 2.952))
    kit.add_box(bm_furn_oak, (0.06, 0.44, 0.28), (-0.22, -0.38, 2.952))
    # North architectural credenza cabinet along gallery spine wall
    kit.add_box(bm_furn_oak, (2.24, 0.44, 0.52), (-0.65, 1.52, 3.09))
    # East ChillPark Command Desk (cantilevered oak top)
    kit.add_box(bm_furn_oak, (0.74, 1.56, 0.048), (1.96, -0.42, 3.53))
    # Minimalist bent-oak task chair shell
    kit.add_box(bm_furn_oak, (0.44, 0.46, 0.045), (1.36, -0.42, 3.26))
    kit.add_box(bm_furn_oak, (0.045, 0.44, 0.42), (1.16, -0.42, 3.50))
    objs.append(
        kit.bmesh_to_object(
            bm_furn_oak,
            "HQ_Interior_TimberFurniture",
            "Mat_Oak_Deck",
            col_hq,
            bevel_width=0.008,
            bevel_segments=1,
        )
    )

    # Sofa cushions in warm limestone/bouclé tone (`Mat_Travertine_Wall`)
    bm_sofa = bmesh.new()
    kit.add_box(bm_sofa, (0.80, 0.72, 0.18), (-0.60, 0.50, 3.015))
    kit.add_box(bm_sofa, (0.80, 0.72, 0.18), (0.22, 0.50, 3.015))
    kit.add_box(bm_sofa, (0.70, 1.02, 0.18), (0.28, -0.42, 3.015))
    # Backrests & armrest bolster (cleanly separated at L-corner & bolster)
    kit.add_box(bm_sofa, (1.64, 0.18, 0.36), (-0.18, 0.79, 3.295))
    kit.add_box(bm_sofa, (0.18, 1.34, 0.36), (0.57, 0.01, 3.295))
    kit.add_box(bm_sofa, (0.16, 0.56, 0.23), (-0.94, 0.40, 3.245))
    objs.append(
        kit.bmesh_to_object(
            bm_sofa,
            "HQ_Interior_LoungeSofa",
            "Mat_Travertine_Wall",
            col_hq,
            bevel_width=0.022,
            bevel_segments=2,
            smooth=True,
        )
    )

    # Desk legs, chair pedestal & curved dual-monitor stand (`Mat_Bronze_Frame`)
    bm_desk_metal = bmesh.new()
    kit.add_box(bm_desk_metal, (0.66, 0.04, 0.68), (1.96, -1.12, 3.155))
    kit.add_box(bm_desk_metal, (0.66, 0.04, 0.68), (1.96, 0.28, 3.155))
    kit.add_cylinder(bm_desk_metal, 0.028, 0.028, 0.38, 10, (1.36, -0.42, 3.035))
    kit.add_cylinder(bm_desk_metal, 0.22, 0.22, 0.026, 12, (1.36, -0.42, 2.82))
    # Dual angled command monitors housing + stand arm (cleanly separated in Y & X)
    kit.add_box(bm_desk_metal, (0.04, 0.14, 0.22), (2.16, -0.42, 3.67))
    kit.add_box(bm_desk_metal, (0.032, 0.56, 0.34), (2.06, -0.74, 3.79), (0.0, 0.0, 0.16))
    kit.add_box(bm_desk_metal, (0.032, 0.56, 0.34), (2.06, -0.10, 3.79), (0.0, 0.0, -0.16))
    objs.append(
        kit.bmesh_to_object(
            bm_desk_metal,
            "HQ_Interior_DeskHardware",
            "Mat_Bronze_Frame",
            col_hq,
            bevel_width=0.003,
            bevel_segments=1,
        )
    )

    # Sculptural kiln-terracotta vessels (`Mat_Terracotta_Accent`, <= 5% visual punctuation)
    bm_terra = bmesh.new()

    def add_sculpted_vessel(center_xy: tuple[float, float], z_base: float, r_belly: float, h: float) -> None:
        cx, cy = center_xy
        kit.add_cylinder(bm_terra, r_belly * 0.62, r_belly, h * 0.55, 14, (cx, cy, z_base + h * 0.275))
        kit.add_cylinder(
            bm_terra, r_belly * 0.99, r_belly * 0.46, h * 0.44, 14, (cx, cy, z_base + h * 0.775)
        )

    # Note: clean valid Python identifier below
    objs_terra_specs = [
        ((-1.42, 1.52), 3.356, 0.13, 0.38),   # Tall amphora on North credenza
        ((-0.52, -0.38), 3.146, 0.11, 0.18),  # Low bowl on coffee table
        ((-1.92, 0.62), 3.152, 0.12, 0.32),   # Sculptural vessel on travertine hearth bench
    ]
    for cxy, zb, rb, vh in objs_terra_specs:
        add_sculpted_vessel(cxy, zb, rb, vh)
    objs.append(
        kit.bmesh_to_object(
            bm_terra,
            "HQ_Interior_TerracottaVessels",
            "Mat_Terracotta_Accent",
            col_hq,
            bevel_width=0.004,
            bevel_segments=1,
            smooth=True,
        )
    )

    # Interior warm architectural wall cove & dual command monitor glow (`Col_Emissive`)
    bm_int_em = bmesh.new()
    # Linear architectural light graze along North gallery wall (z = 4.68)
    kit.add_box(bm_int_em, (2.68, 0.032, 0.036), (-0.65, 1.74, 4.68))
    # Command monitor luminous amber/warm UI silhouettes (offset >= 8mm toward interior -X)
    kit.add_box(bm_int_em, (0.012, 0.50, 0.28), (2.028, -0.74, 3.79), (0.0, 0.0, 0.16))
    kit.add_box(bm_int_em, (0.012, 0.50, 0.28), (2.028, -0.10, 3.79), (0.0, 0.0, -0.16))
    objs.append(kit.bmesh_to_object(bm_int_em, "Emissive_HQ_InteriorCoves", "Mat_Emissive_Warm", col_emissive))

    return objs


def _build_pivots(
    hq_spec: dict,
    pivot_roof: bpy.types.Object,
    col_hq: bpy.types.Collection,
    col_glass: bpy.types.Collection,
    col_emissive: bpy.types.Collection,
    col_pivots: bpy.types.Collection,
) -> list[bpy.types.Object]:
    """Create exact contract pivots and parent local-space animated assemblies cleanly."""
    objs: list[bpy.types.Object] = []
    pivots_by_name = {p["name"]: p for p in hq_spec["pivots"]}

    # 1. Pivot_HQ_GlassDoor at [0.4, -2.15, 3.65] (slides +1.35m along +X)
    p_door = pivots_by_name["Pivot_HQ_GlassDoor"]
    pivot_door = kit.create_pivot(
        p_door["name"], p_door["blenderPos"], col_pivots, p_door["threePos"]
    )
    objs.append(pivot_door)

    # Local-space sliding atrium door frame (width 1.40m -> x in [-0.70, 0.70], height 1.62m -> z in [-0.81, 0.81])
    bm_door_frame = bmesh.new()
    kit.add_box(bm_door_frame, (1.40, 0.044, 0.048), (0.0, 0.0, 0.786))    # Top rail
    kit.add_box(bm_door_frame, (1.40, 0.044, 0.052), (0.0, 0.0, -0.784))   # Bottom rail
    kit.add_box(bm_door_frame, (0.048, 0.044, 1.518), (-0.676, 0.0, 0.0))  # Left stile
    kit.add_box(bm_door_frame, (0.048, 0.044, 1.518), (0.676, 0.0, 0.0))   # Right stile
    # Overhead roller carriages engaging the track at z = +0.83
    kit.add_box(bm_door_frame, (0.08, 0.036, 0.038), (-0.52, 0.0, 0.832))
    kit.add_box(bm_door_frame, (0.08, 0.036, 0.038), (0.52, 0.0, 0.832))
    # Architectural vertical pull bar handle mounted directly onto left bronze stile (zero glass contact)
    kit.add_box(bm_door_frame, (0.022, 0.022, 0.48), (-0.676, -0.056, -0.04))
    kit.add_box(bm_door_frame, (0.022, 0.022, 0.024), (-0.676, -0.038, 0.16))
    kit.add_box(bm_door_frame, (0.022, 0.022, 0.024), (-0.676, -0.038, -0.24))

    door_frame_obj = kit.bmesh_to_object(
        bm_door_frame,
        "HQ_GlassDoor_Frame",
        "Mat_Bronze_Frame",
        col_hq,
        bevel_width=0.003,
        bevel_segments=1,
    )
    door_frame_obj.parent = pivot_door
    door_frame_obj.location = Vector((0.0, 0.0, 0.0))
    objs.append(door_frame_obj)

    # Local-space low-iron glass door pane (clear of stiles/rails by 6mm)
    bm_door_glass = bmesh.new()
    kit.add_box(bm_door_glass, (1.288, 0.014, 1.504), (0.0, 0.0, 0.0))
    door_glass_obj = kit.bmesh_to_object(
        bm_door_glass, "Glass_HQ_SlidingDoor", "Mat_Glass_LowIron", col_glass
    )
    door_glass_obj.parent = pivot_door
    door_glass_obj.location = Vector((0.0, 0.0, 0.0))
    objs.append(door_glass_obj)

    # 2. Pivot_HQ_Beacon at world [2.2, 0.8, 5.65], nested under Pivot_Roof_HQ_Cutaway (lifts with roof)
    p_beacon = pivots_by_name["Pivot_HQ_Beacon"]
    pivot_beacon = kit.create_pivot(
        p_beacon["name"], p_beacon["blenderPos"], col_pivots, p_beacon["threePos"]
    )
    pivot_beacon.parent = pivot_roof
    pivot_beacon.matrix_parent_inverse = Matrix.Identity(4)
    pivot_beacon.location = Vector(tuple(float(v) for v in p_beacon["blenderPos"])) - pivot_roof.location
    objs.append(pivot_beacon)

    # Sculptural blackened-bronze harbor radar bar, central mast & directional weathervane fin
    bm_vane_bronze = bmesh.new()
    kit.add_cylinder(bm_vane_bronze, 0.036, 0.024, 0.42, 12, (0.0, 0.0, 0.21))
    # Slotted marine parking-radar array bar at local z = 0.29 (world z = 5.94)
    kit.add_box(bm_vane_bronze, (0.68, 0.056, 0.052), (0.0, 0.0, 0.29))
    kit.add_box(bm_vane_bronze, (0.72, 0.022, 0.028), (0.0, -0.034, 0.29))
    # Directional weathervane boom + vertical tail fin cleanly seated above boom
    kit.add_box(bm_vane_bronze, (0.020, 0.56, 0.020), (0.0, 0.04, 0.16))
    kit.add_box(bm_vane_bronze, (0.014, 0.18, 0.12), (0.0, 0.26, 0.236))
    # 3 radial anemometer cross-arms at local z = 0.37 (120 deg intervals)
    for k in range(3):
        ang = k * (2.0 * math.pi / 3.0)
        ax = math.cos(ang) * 0.115
        ay = math.sin(ang) * 0.115
        kit.add_box(bm_vane_bronze, (0.23, 0.016, 0.016), (ax, ay, 0.37), (0.0, 0.0, ang))

    vane_bronze_obj = kit.bmesh_to_object(
        bm_vane_bronze,
        "HQ_Beacon_RadarVane",
        "Mat_Bronze_Frame",
        col_hq,
        bevel_width=0.002,
        bevel_segments=1,
    )
    vane_bronze_obj.parent = pivot_beacon
    vane_bronze_obj.location = Vector((0.0, 0.0, 0.0))
    objs.append(vane_bronze_obj)

    # Warm-brass anemometer cups, gimbal ring & pointer nose cone (`Mat_Brass_Warm`)
    bm_vane_brass = bmesh.new()
    kit.add_cylinder(bm_vane_brass, 0.052, 0.052, 0.032, 14, (0.0, 0.0, 0.025))
    # Forward wind-pointer cone at -Y end of boom
    kit.add_cylinder(
        bm_vane_brass, 0.032, 0.004, 0.10, 12, (0.0, -0.27, 0.16), (math.radians(90), 0.0, 0.0)
    )
    for k in range(3):
        ang = k * (2.0 * math.pi / 3.0)
        cx = math.cos(ang) * 0.235
        cy = math.sin(ang) * 0.235
        tangent = ang + math.pi * 0.5
        kit.add_cylinder(
            bm_vane_brass, 0.034, 0.014, 0.038, 12, (cx, cy, 0.37), (math.radians(90), 0.0, tangent)
        )

    vane_brass_obj = kit.bmesh_to_object(
        bm_vane_brass,
        "HQ_Beacon_BrassTrim",
        "Mat_Brass_Warm",
        col_hq,
        smooth=True,
    )
    vane_brass_obj.parent = pivot_beacon
    vane_brass_obj.location = Vector((0.0, 0.0, 0.0))
    objs.append(vane_brass_obj)

    # Subtle emerald harbor beacon tip at local z = 0.460 (bottom 0.428 >= 8mm above mast, peak 6.142 <= 6.20m)
    bm_tip = bmesh.new()
    kit.add_cylinder(bm_tip, 0.030, 0.022, 0.064, 12, (0.0, 0.0, 0.460))
    tip_obj = kit.bmesh_to_object(
        bm_tip, "Emissive_HQ_BeaconTip", "Mat_Emissive_Signal", col_emissive, smooth=True
    )
    tip_obj.parent = pivot_beacon
    tip_obj.location = Vector((0.0, 0.0, 0.0))
    objs.append(tip_obj)

    return objs


def build(contract: dict) -> list[bpy.types.Object]:
    """Build Landmark 1 (`/` ChillPark HQ Main Pavilion) and return all created objects."""
    _clear_previous_hq()

    hq_spec = next(lm for lm in contract["landmarks"] if lm["id"] == "hq")
    col_hq = kit.get_or_create_collection(hq_spec["collection"])
    col_glass = kit.get_or_create_collection("Col_Glass")
    col_emissive = kit.get_or_create_collection("Col_Emissive")
    col_pivots = kit.get_or_create_collection("Col_Pivots")

    created: list[bpy.types.Object] = []
    created.extend(_build_foundation_and_deck(col_hq, col_emissive))
    created.extend(_build_travertine_walls_and_chimney(col_hq, col_emissive))
    pivot_roof, roof_objs = _build_cantilevered_roof(contract, col_hq, col_glass, col_emissive, col_pivots)
    created.extend(roof_objs)
    created.extend(_build_atrium_and_interior(col_hq, col_glass, col_emissive))
    created.extend(_build_pivots(hq_spec, pivot_roof, col_hq, col_glass, col_emissive, col_pivots))

    kit.apply_all_transforms(created)
    return created


def _verify_standalone(contract: dict, created: Sequence[bpy.types.Object]) -> None:
    """Verify bounds, grounding, manifold solids, UVMap, triangle budget, and exact pivots."""
    bpy.context.view_layer.update()
    hq_spec = next(lm for lm in contract["landmarks"] if lm["id"] == "hq")
    cx, cy, tier_z = hq_spec["blenderPos"]
    max_w, max_d = hq_spec["footprint"]
    peak_z_cap = float(hq_spec["peakY"])

    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    total_tris = 0
    non_manifold_edges = 0
    degenerate_faces = 0

    for obj in created:
        if obj.type != "MESH":
            continue
        me = obj.data
        assert len(me.uv_layers) >= 1 and me.uv_layers[0].name == "UVMap", f"Missing UVMap on {obj.name}"
        mw = obj.matrix_world
        for v in me.vertices:
            wv = mw @ v.co
            min_v.x = min(min_v.x, wv.x)
            min_v.y = min(min_v.y, wv.y)
            min_v.z = min(min_v.z, wv.z)
            max_v.x = max(max_v.x, wv.x)
            max_v.y = max(max_v.y, wv.y)
            max_v.z = max(max_v.z, wv.z)
        total_tris += sum(max(0, len(p.vertices) - 2) for p in me.polygons)

        is_glass = any(c.name == "Col_Glass" for c in obj.users_collection)
        bm_chk = bmesh.new()
        bm_chk.from_mesh(me)
        for f in bm_chk.faces:
            if f.calc_area() < 1e-7:
                degenerate_faces += 1
        if not is_glass:
            for e in bm_chk.edges:
                if not e.is_manifold:
                    non_manifold_edges += 1
        bm_chk.free()

    span_x = max_v.x - min_v.x
    span_y = max_v.y - min_v.y
    ground_delta = min_v.z - tier_z

    assert span_x <= max_w + 1e-4, f"Footprint X {span_x:.3f}m > {max_w}m"
    assert span_y <= max_d + 1e-4, f"Footprint Y {span_y:.3f}m > {max_d}m"
    assert abs(0.5 * (min_v.x + max_v.x) - cx) <= 0.45, "HQ X center drifted from pad"
    assert abs(0.5 * (min_v.y + max_v.y) - cy) <= 0.45, "HQ Y center drifted from pad"
    assert -0.08 <= ground_delta <= 0.005, f"Grounding delta {ground_delta:.4f}m out of [-0.08, +0.005]"
    assert max_v.z <= peak_z_cap + 1e-4, f"Peak Z {max_v.z:.3f}m > {peak_z_cap}m"
    assert non_manifold_edges == 0, f"Found {non_manifold_edges} non-manifold solid edges"
    assert degenerate_faces == 0, f"Found {degenerate_faces} degenerate faces"
    assert total_tris <= 12000, f"Triangle count {total_tris} > 12000 budget"

    expected_pivots = list(hq_spec["pivots"]) + [
        r for r in contract.get("cutawayRoofs", []) if r["landmarkId"] == "hq"
    ]
    for p in expected_pivots:
        p_obj = bpy.data.objects.get(p["name"])
        assert p_obj is not None, f"Missing pivot {p['name']}"
        drift = (p_obj.matrix_world.translation - Vector(p["blenderPos"])).length
        assert drift <= 1e-5, f"Pivot {p['name']} drifted by {drift:.6f}m"
        assert tuple(round(s, 5) for s in p_obj.scale) == (1.0, 1.0, 1.0), f"Bad scale on {p['name']}"
        children = [ch for ch in bpy.data.objects if ch.parent == p_obj and ch.type == "MESH"]
        assert len(children) >= 1, f"Pivot {p['name']} has no child meshes"

    # V4 Roof invariant: Pivot_Roof_HQ_Cutaway retains exact 4 child meshes (+0 draw calls)
    # and clears Pivot_HQ_Beacon 360-deg spin + +3.6m cutaway roof lift with 0 BVH overlaps.
    from mathutils.bvhtree import BVHTree

    def _bvh(o: bpy.types.Object) -> BVHTree:
        verts = [o.matrix_world @ v.co for v in o.data.vertices]
        polys = [tuple(poly.vertices) for poly in o.data.polygons]
        return BVHTree.FromPolygons(verts, polys, all_triangles=False)

    roof_piv = bpy.data.objects["Pivot_Roof_HQ_Cutaway"]
    roof_kids = [ch for ch in roof_piv.children if ch.type == "MESH"]
    assert len(roof_kids) == 4, f"Expected 4 mesh children under Pivot_Roof_HQ_Cutaway, got {len(roof_kids)}"
    roof_bvhs = [(ch.name, _bvh(ch)) for ch in roof_kids]
    for i, (n1, b1) in enumerate(roof_bvhs):
        for n2, b2 in roof_bvhs[i + 1 :]:
            assert not b1.overlap(b2), f"Roof child overlap: {n1} <-> {n2}"

    beacon_piv = bpy.data.objects["Pivot_HQ_Beacon"]
    beacon_kids = [ch for ch in beacon_piv.children if ch.type == "MESH"]
    b_rot0 = beacon_piv.rotation_euler.copy()
    for step in range(16):
        beacon_piv.rotation_euler = Euler((0.0, 0.0, math.tau * step / 16.0), "XYZ")
        bpy.context.view_layer.update()
        for ch in beacon_kids:
            cb = _bvh(ch)
            for rname, rb in roof_bvhs:
                assert not cb.overlap(rb), f"Beacon spin overlap at step {step}: {ch.name} <-> {rname}"
    beacon_piv.rotation_euler = b_rot0

    r_loc0 = roof_piv.location.copy()
    chim_bvhs = [_bvh(bpy.data.objects[n]) for n in ("HQ_Basalt_Chimney", "HQ_Chimney_RainHood")]
    for frac in (0.0, 0.35, 0.70, 1.0):
        roof_piv.location = r_loc0 + Vector((0.0, 0.0, 3.6 * frac))
        bpy.context.view_layer.update()
        for ch in roof_kids:
            rb = _bvh(ch)
            for cb in chim_bvhs:
                assert not rb.overlap(cb), f"Cutaway lift overlap at frac={frac}: {ch.name} <-> chimney"
    roof_piv.location = r_loc0
    bpy.context.view_layer.update()

    print(
        f"[build_hq_hub] PASS: {len(created)} objects | {total_tris} tris (<=12000) | "
        f"roof_kids=4 | footprint={span_x:.2f}x{span_y:.2f}m | z=[{min_v.z:.3f}, {max_v.z:.3f}]m | "
        f"non_manifold=0 | degenerate=0 | beacon_360=0_ov | lift_3.6m=0_ov | pivots={[p['name'] for p in expected_pivots]}"
    )


if __name__ == "__main__":
    contract_data = kit.load_contract()
    built = build(contract_data)
    _verify_standalone(contract_data, built)
