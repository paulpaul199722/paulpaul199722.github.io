"""Wave 2 Blender Builder #9 (`bld-west-wing`): Landmarks 4, 5 & 6.

Builds three museum-grade architectural landmarks for ChillPark Personal HQ Island:
  - Landmark 4: `/1takepass/` Urban Driving Exam Overpass Pavilion (`Col_Landmark_1TP`)
  - Landmark 5: `/workout/` Sunlit Glass Athletic Pavilion (`Col_Landmark_Workout`)
  - Landmark 6: `/pillsreminder/` Botanical Apothecary Greenhouse (`Col_Landmark_Pills`)

Exports `build(contract: dict) -> list[bpy.types.Object]`.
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


def _pivot_map(landmark: dict) -> dict[str, dict]:
    return {p["name"]: p for p in landmark.get("pivots", [])}


def _add_prism_extrude(
    bm: bmesh.types.BMesh,
    pts_2d: Sequence[tuple[float, float]],
    z0: float,
    z1: float,
    origin: Sequence[float] = (0.0, 0.0, 0.0),
) -> None:
    """Create a watertight closed vertical prism from a CCW 2D polygon in XY."""
    ox, oy, oz = float(origin[0]), float(origin[1]), float(origin[2])
    n = len(pts_2d)
    bot = [bm.verts.new((ox + x, oy + y, oz + z0)) for x, y in pts_2d]
    top = [bm.verts.new((ox + x, oy + y, oz + z1)) for x, y in pts_2d]
    bm.faces.new(list(reversed(bot)))
    bm.faces.new(top)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((bot[i], bot[j], top[j], top[i]))


def _add_swept_profile(
    bm: bmesh.types.BMesh,
    frames: Sequence[tuple[Vector, Vector, Vector]],
    profile_2d: Sequence[tuple[float, float]],
    cap_ends: bool = True,
) -> None:
    """Sweep a closed CCW 2D profile (u, v) along 3D frames (origin, right_u, up_v)."""
    m = len(profile_2d)
    rings: list[list[bmesh.types.BMVert]] = []
    for org, u_vec, v_vec in frames:
        ring = [bm.verts.new(org + u_vec * u + v_vec * v) for u, v in profile_2d]
        rings.append(ring)
    for k in range(len(rings) - 1):
        r0, r1 = rings[k], rings[k + 1]
        for i in range(m):
            j = (i + 1) % m
            bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
    if cap_ends and len(rings) >= 2:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])


def _add_quad_sheet(
    bm: bmesh.types.BMesh,
    p0: Sequence[float],
    p1: Sequence[float],
    p2: Sequence[float],
    p3: Sequence[float],
) -> None:
    """Add a single thin open quad (for Col_Glass panes)."""
    v0 = bm.verts.new(p0)
    v1 = bm.verts.new(p1)
    v2 = bm.verts.new(p2)
    v3 = bm.verts.new(p3)
    bm.faces.new((v0, v1, v2, v3))


def _attach_to_pivot(obj: bpy.types.Object, pivot: bpy.types.Object) -> bpy.types.Object:
    obj.parent = pivot
    obj.matrix_parent_inverse = Matrix.Identity(4)
    obj.location = Vector((0.0, 0.0, 0.0))
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    obj.scale = Vector((1.0, 1.0, 1.0))
    return obj


# ---------------------------------------------------------------------------
# LANDMARK 4 — /1takepass/ Urban Driving Exam Overpass Pavilion
# ---------------------------------------------------------------------------
def _viaduct_point_and_tangent(cx: float, cy: float, s: float) -> tuple[Vector, Vector]:
    """Curved viaduct centerline for s in [-1, 1] spanning 5.1m in X, gentle hillside arc."""
    dx = s * 2.55
    # Smooth gentle arch in Y: passes through (cx, cy) at s=0 with horizontal tangent (+X)
    dy = -0.48 * (s * s)
    tx = 2.55
    ty = -0.96 * s
    tan = Vector((tx, ty, 0.0)).normalized()
    return Vector((cx + dx, cy + dy, 0.0)), tan


def _build_landmark_1tp(contract: dict) -> list[bpy.types.Object]:
    lm = contract["landmarks"][3]
    cx, cy, cz = [float(v) for v in lm["blenderPos"]]  # [7.8, 2.6, 1.65]
    base_z = 1.60
    deck_z = 3.12

    col_main = ck.get_or_create_collection("Col_Landmark_1TP")
    col_glass = ck.get_or_create_collection("Col_Glass")
    col_emissive = ck.get_or_create_collection("Col_Emissive")
    col_pivots = ck.get_or_create_collection("Col_Pivots")
    objs: list[bpy.types.Object] = []

    # 1. Curved Travertine Viaduct Box Girder, Parapets, Tapered Piers & Lounge Core
    bm_trav = bmesh.new()
    segs = 14
    frames: list[tuple[Vector, Vector, Vector]] = []
    up = Vector((0.0, 0.0, 1.0))
    for i in range(segs + 1):
        s = -1.0 + 2.0 * (i / segs)
        pt, tan = _viaduct_point_and_tangent(cx, cy, s)
        right = Vector((-tan.y, tan.x, 0.0)).normalized()  # +Y at s=0
        frames.append((Vector((pt.x, pt.y, deck_z)), right, up))

    # Tapered sculptural architectural box-girder underside (below asphalt deck_z)
    girder_prof = [
        (-0.88, -0.08),
        (-0.56, -0.44),
        (0.56, -0.44),
        (0.88, -0.08),
        (0.88, -0.008),
        (-0.88, -0.008),
    ]
    _add_swept_profile(bm_trav, frames, girder_prof, cap_ends=True)

    # Twin sculpted travertine parapet walls flanking the road deck (4mm outer reveal, embedded cleanly)
    for side in (-1.0, 1.0):
        inner = side * 0.72
        outer = side * 0.886
        lo, hi = (inner, outer) if inner < outer else (outer, inner)
        if side < 0:
            p_ccw = [(lo, -0.03), (hi, -0.03), (hi, 0.44), (lo + 0.03, 0.44), (lo, 0.36)]
        else:
            p_ccw = [(lo, -0.03), (hi, -0.03), (hi, 0.36), (hi - 0.03, 0.44), (lo, 0.44)]
        _add_swept_profile(bm_trav, frames, p_ccw, cap_ends=True)

    # 2 tapered sculpted travertine viaduct piers grounded solidly at base_z=1.60m
    for s_pier in (-0.82, 0.82):
        pt, tan = _viaduct_point_and_tangent(cx, cy, s_pier)
        yaw = math.atan2(tan.y, tan.x)
        # Pier shaft + flared capital meeting girder underside
        ck.add_box(bm_trav, (0.48, 1.18, 1.18), (pt.x, pt.y, base_z + 0.59), (0.0, 0.0, yaw))
        ck.add_box(bm_trav, (0.64, 1.44, 0.18), (pt.x, pt.y, deck_z - 0.44 - 0.08), (0.0, 0.0, yaw))
        # Pier footing plinth seated at z=1.60m
        ck.add_box(bm_trav, (0.76, 1.56, 0.16), (pt.x, pt.y, base_z + 0.08), (0.0, 0.0, yaw))

    # Crisp travertine road center dashes offset +5mm above asphalt (deck_z + 0.005)
    for i in range(7):
        s0 = -0.82 + i * 0.273
        pt, tan = _viaduct_point_and_tangent(cx, cy, s0)
        yaw = math.atan2(tan.y, tan.x)
        ck.add_box(bm_trav, (0.38, 0.06, 0.008), (pt.x, pt.y, deck_z + 0.005), (0.0, 0.0, yaw))

    # Recessed driving study lounge rear travertine shear wall & roof soffit under the arch
    lx, ly = cx, cy + 0.06
    ck.add_box(bm_trav, (2.50, 0.20, 1.06), (lx, ly + 0.62, base_z + 0.53))
    ck.add_box(bm_trav, (2.56, 1.38, 0.10), (lx, ly, base_z + 1.11))

    objs.append(ck.bmesh_to_object(bm_trav, "Landmark_1TP_Travertine", "Mat_Travertine_Wall", col_main, bevel_width=0.0))

    # 2. Dark Basalt Asphalt Road Deck, Lounge Plinth & Road-Sign Bases
    bm_basalt = bmesh.new()
    # Road deck slab cleanly spanning between parapets (top exactly at deck_z = 3.12m)
    asphalt_prof = [(-0.712, -0.075), (0.712, -0.075), (0.712, 0.0), (-0.712, 0.0)]
    _add_swept_profile(bm_basalt, frames, asphalt_prof, cap_ends=True)
    # Study lounge basalt base plinth seated at z = 1.60m
    ck.add_box(bm_basalt, (2.86, 1.80, 0.14), (lx, ly - 0.06, base_z + 0.07))
    # 2 miniature HK road-sign basalt plinth bases seated at z = 1.60m
    sign_positions = [(cx - 1.95, cy - 1.15), (cx + 1.85, cy - 1.05)]
    for sx, sy in sign_positions:
        ck.add_box(bm_basalt, (0.34, 0.34, 0.14), (sx, sy, base_z + 0.07))
    objs.append(ck.bmesh_to_object(bm_basalt, "Landmark_1TP_RoadDeck", "Mat_Basalt_Plinth", col_main, bevel_width=0.0))

    # 3. Smoked Oak Lounge Floor & Interior Study Desk
    bm_oak = bmesh.new()
    ck.add_box(bm_oak, (2.44, 1.24, 0.06), (lx, ly - 0.02, base_z + 0.175))
    # Study desk + bench inside lounge
    ck.add_box(bm_oak, (1.42, 0.42, 0.05), (lx, ly + 0.20, base_z + 0.60))
    ck.add_box(bm_oak, (0.06, 0.38, 0.38), (lx - 0.62, ly + 0.20, base_z + 0.39))
    ck.add_box(bm_oak, (0.06, 0.38, 0.38), (lx + 0.62, ly + 0.20, base_z + 0.39))
    objs.append(ck.bmesh_to_object(bm_oak, "Landmark_1TP_OakLounge", "Mat_Oak_Deck", col_main, bevel_width=0.004, bevel_segments=1))

    # 4. Blackened-Bronze Viaduct Trim, Lounge Mullions & Road Sign Posts
    bm_bronze = bmesh.new()
    # Continuous slim bronze coping rails atop both parapets (offset +6mm above parapet top)
    for side in (-1.0, 1.0):
        mid = side * 0.80
        rail_prof = [(mid - 0.028, 0.446), (mid + 0.028, 0.446), (mid + 0.028, 0.51), (mid - 0.028, 0.51)]
        _add_swept_profile(bm_bronze, frames, rail_prof, cap_ends=True)

    # Lounge bronze mullion frame (front, left, right)
    front_y = ly - 0.60
    ck.add_box(bm_bronze, (2.48, 0.05, 0.05), (lx, front_y, base_z + 0.22))
    ck.add_box(bm_bronze, (2.48, 0.05, 0.05), (lx, front_y, base_z + 1.02))
    for mx in (-1.21, -0.40, 0.40, 1.21):
        ck.add_box(bm_bronze, (0.05, 0.05, 0.84), (lx + mx, front_y, base_z + 0.62))
    for side_x in (-1.21, 1.21):
        ck.add_box(bm_bronze, (0.05, 1.20, 0.05), (lx + side_x, ly, base_z + 0.22))
        ck.add_box(bm_bronze, (0.05, 1.20, 0.05), (lx + side_x, ly, base_z + 1.02))

    # 2 HK road-sign bronze posts + octagonal backing plates
    for sx, sy in sign_positions:
        ck.add_cylinder(bm_bronze, 0.028, 0.028, 1.18, segments=12, center=(sx, sy, base_z + 0.72))
        ck.add_cylinder(
            bm_bronze, 0.21, 0.21, 0.026, segments=8,
            center=(sx, sy, base_z + 1.28), rot_euler=(math.radians(90.0), 0.0, math.radians(22.5)),
        )
    objs.append(ck.bmesh_to_object(bm_bronze, "Landmark_1TP_Bronze", "Mat_Bronze_Frame", col_main, bevel_width=0.0))

    # 5. Terracotta Architectural HK Road-Sign Plates (offset -16mm in Y, clear of backing)
    bm_terra = bmesh.new()
    for sx, sy in sign_positions:
        ck.add_cylinder(
            bm_terra, 0.185, 0.185, 0.012, segments=8,
            center=(sx, sy - 0.020, base_z + 1.28), rot_euler=(math.radians(90.0), 0.0, math.radians(22.5)),
        )
    objs.append(ck.bmesh_to_object(bm_terra, "Landmark_1TP_Signs", "Mat_Terracotta_Accent", col_main, bevel_width=0.0))

    # 6. Low-Iron Glazing for Study Lounge (`Col_Glass`)
    bm_glass = bmesh.new()
    z_g0, z_g1 = base_z + 0.24, base_z + 1.00
    _add_quad_sheet(bm_glass, (lx - 1.18, front_y, z_g0), (lx + 1.18, front_y, z_g0), (lx + 1.18, front_y, z_g1), (lx - 1.18, front_y, z_g1))
    _add_quad_sheet(bm_glass, (lx - 1.21, ly + 0.50, z_g0), (lx - 1.21, front_y + 0.02, z_g0), (lx - 1.21, front_y + 0.02, z_g1), (lx - 1.21, ly + 0.50, z_g1))
    _add_quad_sheet(bm_glass, (lx + 1.21, front_y + 0.02, z_g0), (lx + 1.21, ly + 0.50, z_g0), (lx + 1.21, ly + 0.50, z_g1), (lx + 1.21, front_y + 0.02, z_g1))
    objs.append(ck.bmesh_to_object(bm_glass, "Glass_1TP_Lounge", "Mat_Glass_LowIron", col_glass))

    # 7. Warm Interior Study Screen, Desk Lamp & Under-Arch Glow (`Col_Emissive`)
    bm_em = bmesh.new()
    # Glowing study monitor screen on desk
    ck.add_box(bm_em, (0.46, 0.03, 0.26), (lx - 0.16, ly + 0.28, base_z + 0.77))
    # Warm linear ceiling cove inside study lounge
    ck.add_box(bm_em, (1.85, 0.10, 0.035), (lx, ly + 0.08, base_z + 1.015))
    # Warm under-viaduct architectural linear wash strip
    ck.add_box(bm_em, (2.20, 0.08, 0.025), (lx, ly - 0.42, deck_z - 0.455))
    objs.append(ck.bmesh_to_object(bm_em, "Emissive_1TP_Lounge", "Mat_Emissive_Warm", col_emissive))

    # 8. PIVOT 1: `Pivot_1TP_Car` at [7.8, 2.6, 3.18] — Sculpted Architectural Coupe
    pmap = _pivot_map(lm)
    p_car_spec = pmap["Pivot_1TP_Car"]
    piv_car = ck.create_pivot("Pivot_1TP_Car", p_car_spec["blenderPos"], col_pivots, p_car_spec["threePos"])
    objs.append(piv_car)

    # Local car coordinates: deck is at z = -0.06m; car faces +X
    # Merged from 5 -> 2 child meshes: 1 vertex-colored Mat_Miniature_Enamel body + 1 Mat_Emissive_Warm lights
    bm_car = bmesh.new()
    v_silver: list[bmesh.types.BMVert] = []
    # Sculpted tapered lower chassis, sleek hood, trunk deck & roof cap
    v_silver.extend(ck.add_box(bm_car, (1.16, 0.50, 0.15), (0.0, 0.0, 0.095)))
    v_silver.extend(ck.add_box(bm_car, (0.42, 0.46, 0.06), (0.34, 0.0, 0.185), (0.0, math.radians(7.0), 0.0)))
    v_silver.extend(ck.add_box(bm_car, (0.30, 0.46, 0.06), (-0.40, 0.0, 0.19), (0.0, math.radians(-5.0), 0.0)))
    v_silver.extend(ck.add_box(bm_car, (0.46, 0.40, 0.036), (-0.04, 0.0, 0.315)))
    silver_edges = list({e for v in v_silver for e in v.link_edges})
    bev_s = bmesh.ops.bevel(bm_car, geom=silver_edges, offset=0.012, segments=1, profile=0.5, affect="EDGES", clamp_overlap=True)
    ck.paint_verts_color(bm_car, [v for v in (set(v_silver) | set(bev_s["verts"])) if v.is_valid], "#C8CFD8")

    # Tinted dark architectural coupe cabin glazing
    v_cabin = ck.add_box(bm_car, (0.56, 0.42, 0.135), (-0.03, 0.0, 0.242))
    cab_edges = list({e for v in v_cabin for e in v.link_edges})
    bev_c = bmesh.ops.bevel(bm_car, geom=cab_edges, offset=0.008, segments=1, profile=0.5, affect="EDGES", clamp_overlap=True)
    ck.paint_verts_color(bm_car, [v for v in (set(v_cabin) | set(bev_c["verts"])) if v.is_valid], "#2C3A42")

    # 4 Basalt tires seated cleanly at local z = -0.06m (radius 0.095 -> center z = +0.035) + silver hubcaps
    v_tires: list[bmesh.types.BMVert] = []
    v_hubs: list[bmesh.types.BMVert] = []
    for wx in (-0.34, 0.36):
        for wy in (-0.23, 0.23):
            v_tires.extend(ck.add_cylinder(
                bm_car, 0.095, 0.095, 0.065, segments=16,
                center=(wx, wy, 0.035), rot_euler=(math.radians(90.0), 0.0, 0.0),
            ))
            v_hubs.extend(ck.add_cylinder(
                bm_car, 0.048, 0.048, 0.070, segments=12,
                center=(wx, wy, 0.035), rot_euler=(math.radians(90.0), 0.0, 0.0),
            ))
    ck.paint_verts_color(bm_car, v_tires, "#1E2228")
    ck.paint_verts_color(bm_car, v_hubs, "#C8CFD8")

    # Ruby terracotta taillight housings
    v_tail: list[bmesh.types.BMVert] = []
    for hy in (-0.15, 0.15):
        v_tail.extend(ck.add_box(bm_car, (0.022, 0.10, 0.042), (-0.588, hy, 0.132)))
    ck.paint_verts_color(bm_car, v_tail, "#B83227")

    # Scale coupe proportionally to HK Bus (0.88x0.28m) & Taxi (0.60x0.25m) while keeping tires flush at z=-0.06m
    for v in bm_car.verts:
        v.co.x *= 0.58
        v.co.y *= 0.56
        v.co.z = -0.06 + (v.co.z + 0.06) * 0.62

    car_body = ck.bmesh_to_object(bm_car, "Pivot_1TP_Car_Body", "Mat_Miniature_Enamel", col_pivots, bevel_width=0.0)
    if car_body.data.color_attributes and "Color" in car_body.data.color_attributes:
        car_body.data.color_attributes.active_color = car_body.data.color_attributes["Color"]
    objs.append(_attach_to_pivot(car_body, piv_car))

    # Warm 2700K Headlights (`Col_Emissive`)
    bm_head = bmesh.new()
    for hy in (-0.16, 0.16):
        ck.add_box(bm_head, (0.025, 0.09, 0.045), (0.588, hy, 0.125))
    for v in bm_head.verts:
        v.co.x *= 0.58
        v.co.y *= 0.56
        v.co.z = -0.06 + (v.co.z + 0.06) * 0.62
    car_head = ck.bmesh_to_object(bm_head, "Emissive_1TP_CarHeadlights", "Mat_Emissive_Warm", col_emissive)
    objs.append(_attach_to_pivot(car_head, piv_car))

    # 9. PIVOT 2: `Pivot_1TP_SignalGantry` at [8.6, 1.65, 4.25] + `Emissive_1TP_Signal`
    p_sig_spec = pmap["Pivot_1TP_SignalGantry"]
    gx, gy, gz = [float(v) for v in p_sig_spec["blenderPos"]]  # [8.6, 1.65, 4.25]
    piv_gantry = ck.create_pivot("Pivot_1TP_SignalGantry", p_sig_spec["blenderPos"], col_pivots, p_sig_spec["threePos"])
    objs.append(piv_gantry)

    bm_gantry = bmesh.new()
    mast_h = gz - base_z  # 2.65m down to z = 1.60m
    # Grounded footing & vertical blackened-bronze mast at local (0, 0)
    ck.add_box(bm_gantry, (0.30, 0.30, 0.16), (0.0, 0.0, -mast_h + 0.08))
    ck.add_cylinder(bm_gantry, 0.068, 0.056, mast_h, segments=14, center=(0.0, 0.0, -mast_h * 0.5))
    # Cantilevered horizontal boom spanning +Y over the road deck (y=1.65 -> y=2.85)
    ck.add_box(bm_gantry, (0.10, 1.38, 0.10), (0.0, 0.66, 0.02))
    # Diagonal knee brace
    ck.add_box(bm_gantry, (0.06, 0.58, 0.06), (0.0, 0.24, -0.22), (math.radians(42.0), 0.0, 0.0))
    # Crisp HK traffic signal housing suspended at boom tip over road centerline
    ck.add_box(bm_gantry, (0.18, 0.30, 0.50), (0.0, 0.96, -0.18))
    # Signal hood visor
    ck.add_box(bm_gantry, (0.09, 0.28, 0.03), (-0.12, 0.96, 0.04))
    gantry_obj = ck.bmesh_to_object(bm_gantry, "Pivot_1TP_SignalGantry_Frame", "Mat_Bronze_Frame", col_pivots, bevel_width=0.004, bevel_segments=1)
    objs.append(_attach_to_pivot(gantry_obj, piv_gantry))

    # Dedicated signal lamp mesh named `Emissive_1TP_Signal` using `Mat_Emissive_Signal`
    bm_sig_lamp = bmesh.new()
    # Dual-facing glowing signal lenses (visible from approach & hero SE camera, offset +8mm proud)
    ck.add_cylinder(
        bm_sig_lamp, 0.072, 0.072, 0.022, segments=16,
        center=(-0.098, 0.96, -0.18), rot_euler=(0.0, math.radians(90.0), 0.0),
    )
    ck.add_cylinder(
        bm_sig_lamp, 0.072, 0.072, 0.022, segments=16,
        center=(0.098, 0.96, -0.18), rot_euler=(0.0, math.radians(90.0), 0.0),
    )
    sig_lamp = ck.bmesh_to_object(bm_sig_lamp, "Emissive_1TP_Signal", "Mat_Emissive_Signal", col_emissive)
    objs.append(_attach_to_pivot(sig_lamp, piv_gantry))

    return objs


# ---------------------------------------------------------------------------
# LANDMARK 5 — /workout/ Sunlit Glass Athletic Pavilion
# ---------------------------------------------------------------------------
def _build_landmark_workout(contract: dict) -> list[bpy.types.Object]:
    lm = contract["landmarks"][4]
    cx, cy, cz = [float(v) for v in lm["blenderPos"]]  # [6.8, -4.4, 0.75]
    base_z = 0.70
    deck_top_z = 0.96

    col_main = ck.get_or_create_collection("Col_Landmark_Workout")
    col_glass = ck.get_or_create_collection("Col_Glass")
    col_emissive = ck.get_or_create_collection("Col_Emissive")
    col_pivots = ck.get_or_create_collection("Col_Pivots")
    objs: list[bpy.types.Object] = []

    # 1. Stepped Basalt Foundation Plinth & Interior Gym Weights
    bm_basalt = bmesh.new()
    # Grounded foundation apron (4.8m x 3.8m, seated at z = 0.70m)
    ck.add_box(bm_basalt, (4.70, 3.66, 0.16), (cx, cy, base_z + 0.08))
    # Rear terrace step
    ck.add_box(bm_basalt, (4.40, 0.34, 0.10), (cx, cy - 1.82, base_z + 0.05))
    # Interior gym silhouettes: weight plates on barbell + 3 kettlebells + bench pad
    rack_x, rack_y = cx - 1.05, cy + 0.45
    for side in (-0.56, 0.56):
        ck.add_cylinder(
            bm_basalt, 0.18, 0.18, 0.05, segments=16,
            center=(rack_x + side, rack_y - 0.12, deck_top_z + 1.15),
            rot_euler=(0.0, math.radians(90.0), 0.0),
        )
        ck.add_cylinder(
            bm_basalt, 0.14, 0.14, 0.04, segments=16,
            center=(rack_x + side * 1.11, rack_y - 0.12, deck_top_z + 1.15),
            rot_euler=(0.0, math.radians(90.0), 0.0),
        )
    # Bench pad
    ck.add_box(bm_basalt, (0.34, 1.04, 0.07), (cx + 0.15, cy + 0.15, deck_top_z + 0.44))
    # 3 Sculpted kettlebells lined along front training zone
    for i, rad in enumerate((0.085, 0.10, 0.115)):
        kx = cx + 1.05 + i * 0.28
        ky = cy - 0.35
        ck.add_cylinder(bm_basalt, rad * 0.85, rad, rad * 1.45, segments=12, center=(kx, ky, deck_top_z + rad * 0.725))
        ck.add_box(bm_basalt, (rad * 1.35, 0.032, 0.032), (kx, ky, deck_top_z + rad * 1.62))
    objs.append(ck.bmesh_to_object(bm_basalt, "Landmark_Workout_Basalt", "Mat_Basalt_Plinth", col_main, bevel_width=0.006, bevel_segments=1))

    # 2. Cantilevered Smoked-Oak Waterfront Training Deck
    bm_oak = bmesh.new()
    ck.add_box(bm_oak, (4.80, 3.70, 0.10), (cx, cy - 0.02, deck_top_z - 0.05))
    objs.append(ck.bmesh_to_object(bm_oak, "Landmark_Workout_OakDeck", "Mat_Oak_Deck", col_main, bevel_width=0.008, bevel_segments=1))

    # 3. Honed Travertine Rear Spine Wall, Flank Shear Piers + Detached Sawtooth Roof Slabs (`Pivot_Roof_Workout_Cutaway`)
    roof_spec = next(
        (r for r in contract.get("cutawayRoofs", []) if r["name"] == "Pivot_Roof_Workout_Cutaway"),
        {"name": "Pivot_Roof_Workout_Cutaway", "blenderPos": [6.8, -4.3, 3.3], "threePos": [6.8, 3.3, 4.3]},
    )
    roof_origin = Vector(tuple(float(v) for v in roof_spec["blenderPos"]))
    piv_roof_wo = ck.create_pivot(
        roof_spec["name"], roof_spec["blenderPos"], col_pivots, roof_spec.get("threePos")
    )
    objs.append(piv_roof_wo)

    bm_trav = bmesh.new()
    # Rear (north) monolithic spine wall
    north_y = cy + 1.36
    ck.add_box(bm_trav, (4.56, 0.24, 2.52), (cx, north_y, deck_top_z + 1.26))
    # Twin chamfered flank shear piers (west & east rear corners)
    for sx in (-2.16, 2.16):
        ck.add_box(bm_trav, (0.24, 1.02, 2.52), (cx + sx, cy + 0.96, deck_top_z + 1.26))
    # Exterior travertine chronometer dial backing disc on south facade (y = -5.69, facing -Y)
    ck.add_cylinder(
        bm_trav, 0.40, 0.40, 0.045, segments=24,
        center=(cx, -5.695, 2.55), rot_euler=(math.radians(90.0), 0.0, 0.0),
    )
    objs.append(ck.bmesh_to_object(bm_trav, "Landmark_Workout_Travertine", "Mat_Travertine_Wall", col_main, bevel_width=0.010, bevel_segments=1))

    # Detached asymmetric sawtooth north-light roof slabs under Pivot_Roof_Workout_Cutaway
    bm_roof_trav = bmesh.new()
    bay_w = 4.62
    south_slope_pts = [
        (cy - 1.32, 3.24),
        (cy + 0.26, 4.14),
        (cy + 0.26, 4.26),
        (cy - 1.32, 3.36),
    ]

    def _extrude_yz_along_x(bm_target: bmesh.types.BMesh, pts_yz: Sequence[tuple[float, float]], x0: float, x1: float) -> None:
        n = len(pts_yz)
        left = [bm_target.verts.new((x0, py, pz)) for py, pz in pts_yz]
        right = [bm_target.verts.new((x1, py, pz)) for py, pz in pts_yz]
        bm_target.faces.new(list(reversed(left)))
        bm_target.faces.new(right)
        for idx in range(n):
            nxt = (idx + 1) % n
            bm_target.faces.new((left[idx], left[nxt], right[nxt], right[idx]))

    _extrude_yz_along_x(bm_roof_trav, south_slope_pts, cx - bay_w * 0.5, cx + bay_w * 0.5)
    north_slope_pts = [
        (cy + 0.44, 3.44),
        (cy + 1.56, 4.24),
        (cy + 1.56, 4.36),
        (cy + 0.44, 3.56),
    ]
    _extrude_yz_along_x(bm_roof_trav, north_slope_pts, cx - bay_w * 0.5, cx + bay_w * 0.5)
    bmesh.ops.translate(bm_roof_trav, verts=bm_roof_trav.verts, vec=-roof_origin)
    objs.append(_attach_to_pivot(
        ck.bmesh_to_object(bm_roof_trav, "Workout_Roof_SawtoothTravertine", "Mat_Travertine_Wall", col_main, bevel_width=0.010, bevel_segments=1),
        piv_roof_wo,
    ))

    # 4. Detached Warm Cedar Acoustic Soffit Slats under Roof Overhangs
    bm_cedar = bmesh.new()
    for i in range(9):
        sx = cx - 1.92 + i * 0.48
        ck.add_box(bm_cedar, (0.14, 1.38, 0.03), (sx, cy - 0.54, 3.63), (math.radians(29.0), 0.0, 0.0))
    bmesh.ops.translate(bm_cedar, verts=bm_cedar.verts, vec=-roof_origin)
    objs.append(_attach_to_pivot(
        ck.bmesh_to_object(bm_cedar, "Landmark_Workout_CedarSoffit", "Mat_Cedar_Slat", col_main, bevel_width=0.0),
        piv_roof_wo,
    ))

    # 5. Static Blackened-Bronze Columns/Mullions/Squat Rack/Bezel + Detached Sawtooth Roof Trusses
    bm_bronze = bmesh.new()
    bm_roof_truss = bmesh.new()
    south_y = cy - 1.24  # -5.64
    # 4 structural bronze portal frames (static columns end cleanly at roof split z=3.30; roof trusses lift with lid)
    for px in (-2.12, -0.72, 0.72, 2.12):
        # Front south columns (z = 0.96..3.30)
        ck.add_box(bm_bronze, (0.08, 0.08, 2.34), (cx + px, south_y, deck_top_z + 1.17))
        # Mid columns supporting sawtooth valley (z = 0.96..3.30, cleanly clear of lifting tie beams)
        ck.add_box(bm_bronze, (0.07, 0.07, 2.34), (cx + px, cy + 0.42, deck_top_z + 1.17))
        # Exposed roof truss tie beams (raised to z=3.34 -> z in [3.30, 3.38], lifts cleanly above transoms)
        ck.add_box(bm_roof_truss, (0.06, 2.72, 0.08), (cx + px, cy + 0.06, 3.34))
        # Diagonal truss web strut
        ck.add_box(bm_roof_truss, (0.045, 0.96, 0.045), (cx + px, cy - 0.30, 3.54), (math.radians(32.0), 0.0, 0.0))
    bmesh.ops.translate(bm_roof_truss, verts=bm_roof_truss.verts, vec=-roof_origin)
    objs.append(_attach_to_pivot(
        ck.bmesh_to_object(bm_roof_truss, "Workout_Roof_BronzeTrusses", "Mat_Bronze_Frame", col_main, bevel_width=0.0),
        piv_roof_wo,
    ))

    # Perimeter window transoms & bottom tracks (south, east, west)
    ck.add_box(bm_bronze, (4.34, 0.08, 0.07), (cx, south_y, deck_top_z + 0.035))
    ck.add_box(bm_bronze, (4.34, 0.08, 0.08), (cx, south_y, 3.26))
    # Horizontal mid transom supporting chronometer dial at z = 2.55
    ck.add_box(bm_bronze, (4.34, 0.08, 0.07), (cx, south_y, 2.55))
    for sx in (-2.12, 2.12):
        ck.add_box(bm_bronze, (0.08, 2.10, 0.07), (cx + sx, cy - 0.22, deck_top_z + 0.035))
        ck.add_box(bm_bronze, (0.08, 2.10, 0.08), (cx + sx, cy - 0.22, 3.26))

    # Deck perimeter slim bronze coping strip
    ck.add_box(bm_bronze, (4.84, 0.04, 0.06), (cx, cy - 1.88, deck_top_z - 0.04))

    # Sculpted Interior Bronze Power Squat Rack & Bench Frame
    for rx in (-0.42, 0.42):
        for ry in (-0.30, 0.30):
            ck.add_box(bm_bronze, (0.055, 0.055, 1.88), (rack_x + rx, rack_y + ry, deck_top_z + 0.94))
        ck.add_box(bm_bronze, (0.05, 0.66, 0.05), (rack_x + rx, rack_y, deck_top_z + 1.86))
    ck.add_box(bm_bronze, (0.88, 0.05, 0.05), (rack_x, rack_y + 0.30, deck_top_z + 1.86))
    ck.add_box(bm_bronze, (0.88, 0.05, 0.05), (rack_x, rack_y - 0.30, deck_top_z + 1.86))
    # Bench legs
    for by in (-0.38, 0.38):
        ck.add_box(bm_bronze, (0.28, 0.05, 0.38), (cx + 0.15, cy + 0.15 + by, deck_top_z + 0.19))

    # Exterior chronometer bronze outer bezel ring (12 segments approximated by chamfered octagon/cylinder collar)
    ck.add_cylinder(
        bm_bronze, 0.44, 0.44, 0.036, segments=24,
        center=(cx, -5.675, 2.55), rot_euler=(math.radians(90.0), 0.0, 0.0),
    )
    objs.append(ck.bmesh_to_object(bm_bronze, "Landmark_Workout_Bronze", "Mat_Bronze_Frame", col_main, bevel_width=0.0))

    # 6. Brushed Silver Barbell Shaft inside Squat Rack
    bm_silver = bmesh.new()
    ck.add_cylinder(
        bm_silver, 0.020, 0.020, 1.56, segments=12,
        center=(rack_x, rack_y - 0.12, deck_top_z + 1.15), rot_euler=(0.0, math.radians(90.0), 0.0),
    )
    objs.append(ck.bmesh_to_object(bm_silver, "Landmark_Workout_Barbell", "Mat_Metal_Silver", col_main))

    # 7. Warm Brass 12-Tick Markers on Exterior Chronometer Face (offset -5.722m, clear of travertine face)
    bm_brass = bmesh.new()
    for i in range(12):
        ang = i * (math.tau / 12.0)
        is_cardinal = (i % 3 == 0)
        r_mid = 0.315
        tx = cx + math.sin(ang) * r_mid
        tz = 2.55 + math.cos(ang) * r_mid
        ck.add_box(
            bm_brass,
            (0.024 if is_cardinal else 0.014, 0.014, 0.075 if is_cardinal else 0.045),
            (tx, -5.724, tz),
            (0.0, ang, 0.0),
        )
    objs.append(ck.bmesh_to_object(bm_brass, "Landmark_Workout_DialTicks", "Mat_Brass_Warm", col_main))

    # 8. Wraparound Low-Iron Glazing (`Col_Glass`)
    bm_glass = bmesh.new()
    z0, z1 = deck_top_z + 0.08, 3.22
    # South facade glass
    _add_quad_sheet(bm_glass, (cx - 2.08, south_y, z0), (cx + 2.08, south_y, z0), (cx + 2.08, south_y, z1), (cx - 2.08, south_y, z1))
    # West & East wraparound glass
    _add_quad_sheet(bm_glass, (cx - 2.12, cy + 0.44, z0), (cx - 2.12, south_y + 0.03, z0), (cx - 2.12, south_y + 0.03, z1), (cx - 2.12, cy + 0.44, z1))
    _add_quad_sheet(bm_glass, (cx + 2.12, south_y + 0.03, z0), (cx + 2.12, cy + 0.44, z0), (cx + 2.12, cy + 0.44, z1), (cx + 2.12, south_y + 0.03, z1))
    objs.append(ck.bmesh_to_object(bm_glass, "Glass_Workout_Walls", "Mat_Glass_LowIron", col_glass))

    # 9. Detached Studio Ceiling Coves + Static Perimeter Deck Uplights (`Col_Emissive`)
    bm_em_roof = bmesh.new()
    # 2 interior linear ceiling light coves (lift with Pivot_Roof_Workout_Cutaway)
    ck.add_box(bm_em_roof, (3.60, 0.09, 0.035), (cx, cy - 0.35, 3.19))
    ck.add_box(bm_em_roof, (3.60, 0.09, 0.035), (cx, cy + 0.72, 3.19))
    bmesh.ops.translate(bm_em_roof, verts=bm_em_roof.verts, vec=-roof_origin)
    objs.append(_attach_to_pivot(
        ck.bmesh_to_object(bm_em_roof, "Emissive_Workout_RoofCoves", "Mat_Emissive_Warm", col_emissive),
        piv_roof_wo,
    ))

    bm_em_deck = bmesh.new()
    # 6 perimeter waterfront deck uplights (offset +5mm proud of oak deck)
    for i in range(6):
        ux = cx - 2.05 + i * 0.82
        ck.add_cylinder(bm_em_deck, 0.055, 0.055, 0.016, segments=12, center=(ux, cy - 1.72, deck_top_z + 0.008))
    objs.append(ck.bmesh_to_object(bm_em_deck, "Emissive_Workout_DeckUplights", "Mat_Emissive_Warm", col_emissive))

    # 10. PIVOT 3: `Pivot_Workout_Skylight` at world [6.8, -4.05, 3.65], nested under `Pivot_Roof_Workout_Cutaway`
    # Hinged bronze-framed sawtooth skylight clerestory louver bank around local (0,0,0)
    pmap = _pivot_map(lm)
    p_sky_spec = pmap["Pivot_Workout_Skylight"]
    piv_sky = ck.create_pivot("Pivot_Workout_Skylight", p_sky_spec["blenderPos"], col_pivots, p_sky_spec["threePos"])
    piv_sky.parent = piv_roof_wo
    piv_sky.matrix_parent_inverse = Matrix.Identity(4)
    piv_sky.location = Vector(tuple(float(v) for v in p_sky_spec["blenderPos"])) - roof_origin
    objs.append(piv_sky)

    bm_sky_fr = bmesh.new()
    # Outer hinged louver bank frame (3.96m wide along X, 0.56m tall along Z from local z=-0.06 to +0.50)
    ck.add_box(bm_sky_fr, (4.00, 0.06, 0.05), (0.0, 0.0, -0.02))
    ck.add_box(bm_sky_fr, (4.00, 0.06, 0.05), (0.0, 0.0, 0.48))
    for lx in (-1.97, -0.66, 0.66, 1.97):
        ck.add_box(bm_sky_fr, (0.05, 0.06, 0.54), (lx, 0.0, 0.23))
    # 3 slim horizontal louver blades
    for lz in (0.11, 0.24, 0.36):
        ck.add_box(bm_sky_fr, (3.90, 0.08, 0.022), (0.0, 0.0, lz), (math.radians(-18.0), 0.0, 0.0))
    sky_fr = ck.bmesh_to_object(bm_sky_fr, "Pivot_Workout_Skylight_Frame", "Mat_Bronze_Frame", col_pivots, bevel_width=0.0)
    objs.append(_attach_to_pivot(sky_fr, piv_sky))

    bm_sky_gl = bmesh.new()
    _add_quad_sheet(bm_sky_gl, (-1.94, 0.0, 0.01), (1.94, 0.0, 0.01), (1.94, 0.0, 0.45), (-1.94, 0.0, 0.45))
    sky_gl = ck.bmesh_to_object(bm_sky_gl, "Glass_Workout_Skylight", "Mat_Glass_LowIron", col_glass)
    objs.append(_attach_to_pivot(sky_gl, piv_sky))

    # 11. PIVOT 4: `Pivot_Workout_Dial` at [6.8, -5.75, 2.55]
    # Architectural 60-minute brass chronometer needle centered at local (0,0,0)
    p_dial_spec = pmap["Pivot_Workout_Dial"]
    piv_dial = ck.create_pivot("Pivot_Workout_Dial", p_dial_spec["blenderPos"], col_pivots, p_dial_spec["threePos"])
    objs.append(piv_dial)

    bm_needle = bmesh.new()
    # Center turned brass hub
    ck.add_cylinder(bm_needle, 0.042, 0.036, 0.032, segments=16, center=(0.0, 0.0, 0.0), rot_euler=(math.radians(90.0), 0.0, 0.0))
    # Tapered chronometer pointer sweeping upward (+Z) with balanced counterweight tail (-Z)
    ck.add_box(bm_needle, (0.026, 0.016, 0.30), (0.0, -0.008, 0.13))
    ck.add_box(bm_needle, (0.016, 0.016, 0.10), (0.0, -0.008, -0.05))
    needle_obj = ck.bmesh_to_object(bm_needle, "Pivot_Workout_Dial_Needle", "Mat_Brass_Warm", col_pivots, bevel_width=0.0)
    objs.append(_attach_to_pivot(needle_obj, piv_dial))

    return objs


# ---------------------------------------------------------------------------
# LANDMARK 6 — /pillsreminder/ Botanical Apothecary Greenhouse
# ---------------------------------------------------------------------------
def _build_landmark_pills(contract: dict) -> list[bpy.types.Object]:
    lm = contract["landmarks"][5]
    cx, cy, cz = [float(v) for v in lm["blenderPos"]]  # [-6.4, -4.8, 0.75]
    base_z = 0.70
    floor_z = 0.90

    col_main = ck.get_or_create_collection("Col_Landmark_Pills")
    col_glass = ck.get_or_create_collection("Col_Glass")
    col_emissive = ck.get_or_create_collection("Col_Emissive")
    col_pivots = ck.get_or_create_collection("Col_Pivots")
    objs: list[bpy.types.Object] = []

    # Conservatory spans X in [cx - 1.72, cx + 1.72] (3.44m) and Y in [cy - 0.95, cy + 1.65] (2.60m)
    # Reflection pond sits along south entrance Y in [cy - 1.80, cy - 1.05] (total footprint 4.2m x 3.6m <= 4.6x3.8m)
    gh_y0, gh_y1 = cy - 0.92, cy + 1.62
    gh_yc = 0.5 * (gh_y0 + gh_y1)
    gh_len = gh_y1 - gh_y0  # 2.54m
    half_w = 1.66
    spring_z = 2.26
    vault_r = 1.66  # Apex z = 3.92m <= 4.6m; at |dx|=0.45, z = 2.26 + 1.598 = 3.858m

    # 1. Chamfered Basalt Foundation Plinth & Recessed Reflection Pond Basin
    bm_basalt = bmesh.new()
    # Conservatory base plinth seated at z = 0.70m
    ck.add_box(bm_basalt, (3.64, 2.78, 0.16), (cx, gh_yc, base_z + 0.08))
    # Pond floor basin seated at z = 0.70m
    pond_yc = cy - 1.44
    ck.add_box(bm_basalt, (3.88, 0.84, 0.11), (cx, pond_yc, base_z + 0.055))
    # Soil beds inside terracotta planters
    for side_x in (-1.22, 1.22):
        ck.add_box(bm_basalt, (0.38, 1.84, 0.06), (cx + side_x, gh_yc + 0.08, floor_z + 0.42))
    objs.append(ck.bmesh_to_object(bm_basalt, "Landmark_Pills_Basalt", "Mat_Basalt_Plinth", col_main, bevel_width=0.006, bevel_segments=1))

    # 2. Basalt Paver Stepping Stones across the Reflection Pond
    bm_paver = bmesh.new()
    for sx, sy, sw, sd in (
        (cx - 0.62, pond_yc - 0.06, 0.46, 0.34),
        (cx + 0.02, pond_yc + 0.04, 0.52, 0.36),
        (cx + 0.66, pond_yc - 0.05, 0.44, 0.34),
    ):
        ck.add_box(bm_paver, (sw, sd, 0.13), (sx, sy, base_z + 0.145))
    objs.append(ck.bmesh_to_object(bm_paver, "Landmark_Pills_SteppingStones", "Mat_Basalt_Paver", col_main, bevel_width=0.008, bevel_segments=1))

    # 3. Honed Travertine Dwarf Wall & Pond Coping Rim (clean non-overlapping corners, 4mm cap reveal)
    bm_trav = bmesh.new()
    wall_h = 0.72  # z = 0.86..1.58m
    wall_zc = base_z + 0.16 + wall_h * 0.5
    cap_zc = base_z + 0.16 + wall_h + 0.034
    # West & East dwarf walls (trimmed between North & South walls so zero corner vertices coincide)
    for side_x in (-half_w, half_w):
        ck.add_box(bm_trav, (0.20, gh_len - 0.22, wall_h), (cx + side_x, gh_yc, wall_zc))
        ck.add_box(bm_trav, (0.26, gh_len - 0.28, 0.06), (cx + side_x, gh_yc, cap_zc))
    # North rear dwarf wall
    ck.add_box(bm_trav, (half_w * 2.0 + 0.20, 0.20, wall_h), (cx, gh_y1, wall_zc))
    ck.add_box(bm_trav, (half_w * 2.0 + 0.26, 0.26, 0.06), (cx, gh_y1, cap_zc))
    # South front dwarf wall flanks (leaving 0.96m center entrance opening)
    for side_x in (-1.14, 1.14):
        ck.add_box(bm_trav, (1.24, 0.20, wall_h), (cx + side_x, gh_y0, wall_zc))
        ck.add_box(bm_trav, (1.30, 0.26, 0.06), (cx + side_x, gh_y0, cap_zc))

    # Travertine pond perimeter coping rim seated at z = 0.70..0.92m (clean non-overlapping corners)
    rim_h = 0.22
    rim_zc = base_z + rim_h * 0.5
    ck.add_box(bm_trav, (4.06, 0.12, rim_h), (cx, pond_yc - 0.38, rim_zc))
    ck.add_box(bm_trav, (4.06, 0.12, rim_h), (cx, pond_yc + 0.38, rim_zc))
    for side_x in (-1.97, 1.97):
        ck.add_box(bm_trav, (0.12, 0.62, rim_h), (cx + side_x, pond_yc, rim_zc))
    objs.append(ck.bmesh_to_object(bm_trav, "Landmark_Pills_Travertine", "Mat_Travertine_Wall", col_main, bevel_width=0.008, bevel_segments=1))

    # 4. Interior Oak Floor & Apothecary Shelving Units
    bm_oak = bmesh.new()
    ck.add_box(bm_oak, (3.16, 2.38, 0.06), (cx, gh_yc, floor_z - 0.03))
    # Twin multi-tier apothecary timber shelving racks along West & East walls
    for side_x in (-1.22, 1.22):
        # 3 vertical uprights
        for uy in (gh_y0 + 0.42, gh_yc + 0.08, gh_y1 - 0.32):
            ck.add_box(bm_oak, (0.045, 0.045, 1.50), (cx + side_x, uy, floor_z + 0.75))
        # 3 horizontal shelves
        for sz in (0.76, 1.12, 1.46):
            ck.add_box(bm_oak, (0.34, 1.92, 0.038), (cx + side_x, gh_yc + 0.08, floor_z + sz))
    # Center oak potting & apothecary worktable
    ck.add_box(bm_oak, (0.76, 1.28, 0.048), (cx, gh_yc + 0.22, floor_z + 0.72))
    for tx in (-0.32, 0.32):
        for ty in (-0.54, 0.54):
            ck.add_box(bm_oak, (0.045, 0.045, 0.70), (cx + tx, gh_yc + 0.22 + ty, floor_z + 0.35))
    objs.append(ck.bmesh_to_object(bm_oak, "Landmark_Pills_OakShelves", "Mat_Oak_Deck", col_main, bevel_width=0.0))

    # 5. Terracotta Herb Planters & Apothecary Pots
    bm_terra = bmesh.new()
    # Long raised terracotta herb trough planters along both flanks
    for side_x in (-1.22, 1.22):
        ck.add_box(bm_terra, (0.44, 1.92, 0.42), (cx + side_x, gh_yc + 0.08, floor_z + 0.21))
    # 4 sculpted circular terracotta herb pots on center table & entrance plinth
    for px, py, pz, r1, r2, h in (
        (cx - 0.16, gh_yc + 0.56, floor_z + 0.744, 0.08, 0.105, 0.16),
        (cx + 0.18, gh_yc + 0.36, floor_z + 0.744, 0.07, 0.095, 0.14),
        (cx - 0.68, gh_y0 - 0.16, base_z + 0.16, 0.11, 0.14, 0.24),
        (cx + 0.68, gh_y0 - 0.16, base_z + 0.16, 0.11, 0.14, 0.24),
    ):
        ck.add_cylinder(bm_terra, r1, r2, h, segments=14, center=(px, py, pz + h * 0.5))
    objs.append(ck.bmesh_to_object(bm_terra, "Landmark_Pills_Terracotta", "Mat_Terracotta_Accent", col_main, bevel_width=0.004, bevel_segments=1))

    # 6. Sculpted Arched Blackened-Bronze Ribbed Barrel-Vault Conservatory Frame
    bm_bronze = bmesh.new()
    rib_ys = [gh_y0 + i * (gh_len / 4.0) for i in range(5)]
    arch_segs = 16
    # Vertical side mullions from dwarf wall top (1.64m) to vault springline (2.26m)
    for ry in rib_ys:
        for side_x in (-half_w, half_w):
            ck.add_box(bm_bronze, (0.065, 0.065, spring_z - 1.60), (cx + side_x, ry, 0.5 * (spring_z + 1.60)))
        # Swept semicircular bronze arch rib from angle 0 (+X) to pi (-X)
        rib_frames: list[tuple[Vector, Vector, Vector]] = []
        y_vec = Vector((0.0, 1.0, 0.0))
        for k in range(arch_segs + 1):
            ang = math.pi * (k / arch_segs)
            px = cx + math.cos(ang) * vault_r
            pz = spring_z + math.sin(ang) * vault_r
            rad_out = Vector((math.cos(ang), 0.0, math.sin(ang)))
            rib_frames.append((Vector((px, ry, pz)), y_vec, rad_out))
        rib_prof = [(-0.032, -0.042), (0.032, -0.042), (0.032, 0.042), (-0.032, 0.042)]
        _add_swept_profile(bm_bronze, rib_frames, rib_prof, cap_ends=True)

    # Longitudinal bronze purlins & eaves beams along Y
    for ang_deg in (0.0, 28.0, 56.0, 90.0, 124.0, 152.0, 180.0):
        ang = math.radians(ang_deg)
        px = cx + math.cos(ang) * vault_r
        pz = spring_z + math.sin(ang) * vault_r
        ck.add_box(bm_bronze, (0.05, gh_len + 0.08, 0.05), (px, gh_yc, pz), (0.0, -ang, 0.0))

    # Entrance portal bronze jambs & lintel on south gable (gh_y0)
    for dx in (-0.48, 0.48):
        ck.add_box(bm_bronze, (0.065, 0.08, 1.56), (cx + dx, gh_y0, floor_z + 0.78))
    ck.add_box(bm_bronze, (1.04, 0.08, 0.065), (cx, gh_y0, floor_z + 1.56))
    # Horizontal gable transom beams at springline
    for gy in (gh_y0, gh_y1):
        ck.add_box(bm_bronze, (half_w * 2.0, 0.06, 0.06), (cx, gy, spring_z))

    objs.append(ck.bmesh_to_object(bm_bronze, "Landmark_Pills_BronzeVault", "Mat_Bronze_Frame", col_main, bevel_width=0.0))

    # 7. Curved Barrel-Vault Low-Iron Glazing + Gable Glass + Reflection Pond Water (`Col_Glass`)
    bm_glass = bmesh.new()
    gl_r = vault_r - 0.022  # Inset 22mm cleanly inside outer bronze ribs
    # Curved barrel-vault panes (skip top vent bay between 74° and 106° in center Y bays for butterfly vents)
    for k in range(arch_segs):
        a0 = math.pi * (k / arch_segs)
        a1 = math.pi * ((k + 1) / arch_segs)
        # Leave central ridge open where butterfly vents sit (mid 65% of length, angles 72°..108°)
        mid_deg = math.degrees(0.5 * (a0 + a1))
        x0, z0 = cx + math.cos(a0) * gl_r, spring_z + math.sin(a0) * gl_r
        x1, z1 = cx + math.cos(a1) * gl_r, spring_z + math.sin(a1) * gl_r
        if 72.0 <= mid_deg <= 108.0:
            # Front and rear fixed caps only, leaving central vent opening clear
            _add_quad_sheet(bm_glass, (x0, gh_y0 + 0.02, z0), (x1, gh_y0 + 0.02, z1), (x1, gh_y0 + 0.48, z1), (x0, gh_y0 + 0.48, z0))
            _add_quad_sheet(bm_glass, (x0, gh_y1 - 0.48, z0), (x1, gh_y1 - 0.48, z1), (x1, gh_y1 - 0.02, z1), (x0, gh_y1 - 0.02, z0))
        else:
            _add_quad_sheet(bm_glass, (x0, gh_y0 + 0.02, z0), (x1, gh_y0 + 0.02, z1), (x1, gh_y1 - 0.02, z1), (x0, gh_y1 - 0.02, z0))

    # Vertical side glazing between dwarf wall & springline
    for side_x in (-gl_r, gl_r):
        _add_quad_sheet(bm_glass, (cx + side_x, gh_y0 + 0.02, 1.62), (cx + side_x, gh_y1 - 0.02, 1.62), (cx + side_x, gh_y1 - 0.02, spring_z), (cx + side_x, gh_y0 + 0.02, spring_z))

    # North & South arched gable lunette glass
    for gy in (gh_y0 + 0.02, gh_y1 - 0.02):
        for k in range(arch_segs):
            a0 = math.pi * (k / arch_segs)
            a1 = math.pi * ((k + 1) / arch_segs)
            v_c = bm_glass.verts.new((cx, gy, spring_z))
            v_0 = bm_glass.verts.new((cx + math.cos(a0) * gl_r, gy, spring_z + math.sin(a0) * gl_r))
            v_1 = bm_glass.verts.new((cx + math.cos(a1) * gl_r, gy, spring_z + math.sin(a1) * gl_r))
            bm_glass.faces.new((v_c, v_0, v_1))
    objs.append(ck.bmesh_to_object(bm_glass, "Glass_Pills_Conservatory", "Mat_Glass_LowIron", col_glass))

    # Tranquil Reflection Pond Water Surface (`Mat_Water_Onsen` in `Col_Glass`)
    bm_water = bmesh.new()
    _add_quad_sheet(
        bm_water,
        (cx - 1.90, pond_yc - 0.31, base_z + 0.165),
        (cx + 1.90, pond_yc - 0.31, base_z + 0.165),
        (cx + 1.90, pond_yc + 0.31, base_z + 0.165),
        (cx - 1.90, pond_yc + 0.31, base_z + 0.165),
    )
    objs.append(ck.bmesh_to_object(bm_water, "Water_Pills_ReflectionPond", "Mat_Water_Onsen", col_glass))

    # 8. Luminous Warm Amber Apothecary Bottles & Hanging Botanical Lamps (`Col_Emissive`)
    bm_em = bmesh.new()
    # Rows of luminous warm amber glass apothecary bottles on West & East oak shelves
    for side_x in (-1.20, 1.20):
        for sz in (0.78, 1.14, 1.48):
            for bi in range(5):
                by = gh_y0 + 0.56 + bi * 0.36
                h_bot = 0.13 + ((bi + int(sz * 10)) % 3) * 0.025
                ck.add_cylinder(bm_em, 0.036, 0.032, h_bot, segments=10, center=(cx + side_x, by, floor_z + sz + h_bot * 0.5))
    # 2 warm suspended botanical pendant globes under the conservatory ridge
    for py in (gh_yc - 0.55, gh_yc + 0.55):
        ck.add_cylinder(bm_em, 0.085, 0.065, 0.15, segments=12, center=(cx, py, 3.12))
    objs.append(ck.bmesh_to_object(bm_em, "Emissive_Pills_Apothecary", "Mat_Emissive_Warm", col_emissive))

    # 9. PIVOTS 5 & 6: `Pivot_Pills_Vent_L` and `Pivot_Pills_Vent_R`
    # Butterfly ridge vent flaps hinged at [-6.85, -4.8, 3.85] and [-5.95, -4.8, 3.85]
    pmap = _pivot_map(lm)
    for piv_name, dir_x in (("Pivot_Pills_Vent_L", 1.0), ("Pivot_Pills_Vent_R", -1.0)):
        p_spec = pmap[piv_name]
        piv = ck.create_pivot(piv_name, p_spec["blenderPos"], col_pivots, p_spec["threePos"])
        objs.append(piv)

        flap_w = 0.44
        flap_len = 1.54
        slope_rad = dir_x * math.radians(-11.0)
        # Flap extends from local hinge x=0 inward toward ridge (x = dir_x * flap_w)
        bm_vf = bmesh.new()
        cx_f = dir_x * flap_w * 0.5
        z_f = 0.045
        # Perimeter bronze vent frame
        ck.add_box(bm_vf, (flap_w, 0.04, 0.038), (cx_f, -flap_len * 0.5, z_f), (0.0, slope_rad, 0.0))
        ck.add_box(bm_vf, (flap_w, 0.04, 0.038), (cx_f, flap_len * 0.5, z_f), (0.0, slope_rad, 0.0))
        ck.add_box(bm_vf, (0.04, flap_len + 0.04, 0.038), (0.02 * dir_x, 0.0, 0.01), (0.0, slope_rad, 0.0))
        ck.add_box(bm_vf, (0.04, flap_len + 0.04, 0.038), (dir_x * (flap_w - 0.02), 0.0, 0.08), (0.0, slope_rad, 0.0))
        # Center mullion bar
        ck.add_box(bm_vf, (flap_w - 0.04, 0.032, 0.032), (cx_f, 0.0, z_f), (0.0, slope_rad, 0.0))
        vf_obj = ck.bmesh_to_object(bm_vf, f"{piv_name}_Frame", "Mat_Bronze_Frame", col_pivots, bevel_width=0.0)
        objs.append(_attach_to_pivot(vf_obj, piv))

        bm_vg = bmesh.new()
        x_in = dir_x * 0.03
        x_out = dir_x * (flap_w - 0.03)
        z_in = 0.014
        z_out = 0.076
        _add_quad_sheet(
            bm_vg,
            (x_in, -flap_len * 0.48, z_in),
            (x_out, -flap_len * 0.48, z_out),
            (x_out, flap_len * 0.48, z_out),
            (x_in, flap_len * 0.48, z_in),
        )
        vg_obj = ck.bmesh_to_object(bm_vg, f"Glass_{piv_name}", "Mat_Glass_LowIron", col_glass)
        objs.append(_attach_to_pivot(vg_obj, piv))

    return objs


def build(contract: dict) -> list[bpy.types.Object]:
    """Build Landmarks 4 (/1takepass/), 5 (/workout/), and 6 (/pillsreminder/)."""
    objs: list[bpy.types.Object] = []
    objs.extend(_build_landmark_1tp(contract))
    objs.extend(_build_landmark_workout(contract))
    objs.extend(_build_landmark_pills(contract))
    return objs


def _standalone_verify(objs: list[bpy.types.Object], contract: dict) -> None:
    """Verify triangle budget, exact pivot transforms, and manifold integrity."""
    total_tris = 0
    non_manifold_issues: list[tuple[str, int]] = []
    degenerate_issues: list[tuple[str, int]] = []
    glass_col = bpy.data.collections.get("Col_Glass")
    glass_objs = set(glass_col.objects) if glass_col else set()

    for obj in objs:
        if obj.type != "MESH":
            continue
        me = obj.data
        me.calc_loop_triangles()
        total_tris += len(me.loop_triangles)
        if obj in glass_objs:
            continue
        bm = bmesh.new()
        bm.from_mesh(me)
        nm = sum(1 for e in bm.edges if not e.is_manifold)
        deg = sum(1 for f in bm.faces if f.calc_area() < 1e-7)
        bm.free()
        if nm > 0:
            non_manifold_issues.append((obj.name, nm))
        if deg > 0:
            degenerate_issues.append((obj.name, deg))

    # Verify all 6 required landmark pivots + Pivot_Roof_Workout_Cutaway + Emissive_1TP_Signal
    bpy.context.view_layer.update()
    expected_pivots = []
    for idx in (3, 4, 5):
        expected_pivots.extend(contract["landmarks"][idx]["pivots"])
    expected_pivots.extend(r for r in contract.get("cutawayRoofs", []) if r["landmarkId"] == "workout")

    pivot_errors: list[str] = []
    for pspec in expected_pivots:
        pobj = bpy.data.objects.get(pspec["name"])
        if pobj is None:
            pivot_errors.append(f"Missing pivot: {pspec['name']}")
            continue
        want = Vector(pspec["blenderPos"])
        drift = (pobj.matrix_world.translation - want).length
        if drift > 1e-5:
            pivot_errors.append(f"Pivot {pspec['name']} drift={drift:.6f}m")
        if len(pobj.children) == 0:
            pivot_errors.append(f"Pivot {pspec['name']} has 0 children")

    car_piv = bpy.data.objects.get("Pivot_1TP_Car")
    car_mesh_kids = [c for c in car_piv.children if c.type == "MESH"] if car_piv else []
    if len(car_mesh_kids) > 2:
        pivot_errors.append(f"Pivot_1TP_Car has {len(car_mesh_kids)} child meshes (expected <= 2)")

    sig_mesh = bpy.data.objects.get("Emissive_1TP_Signal")
    if sig_mesh is None or not sig_mesh.data.materials or sig_mesh.data.materials[0].name != "Mat_Emissive_Signal":
        pivot_errors.append("Missing or mis-materialed Emissive_1TP_Signal")

    print(f"[build_west_wing] Objects: {len(objs)} | Total Triangles: {total_tris} / 18000")
    print(f"[build_west_wing] Non-manifold solid meshes: {non_manifold_issues}")
    print(f"[build_west_wing] Degenerate solid faces: {degenerate_issues}")
    print(f"[build_west_wing] Pivot checks: {'ALL 6 EXACT' if not pivot_errors else pivot_errors}")

    if total_tris > 18000:
        raise RuntimeError(f"Triangle budget exceeded: {total_tris} > 18000")
    if non_manifold_issues:
        raise RuntimeError(f"Non-manifold solid edges found: {non_manifold_issues}")
    if degenerate_issues:
        raise RuntimeError(f"Degenerate faces found: {degenerate_issues}")
    if pivot_errors:
        raise RuntimeError(f"Pivot verification failed: {pivot_errors}")


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    contract_data = ck.load_contract()
    built = build(contract_data)
    ck.apply_all_transforms(built)
    _standalone_verify(built, contract_data)
    print("[build_west_wing] OK — standalone verification passed.")
