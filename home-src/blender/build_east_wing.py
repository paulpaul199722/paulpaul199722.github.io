"""Wave 2 Builder #8 — East/NW Signature Wing:
Landmark 2 (`/jp/` Sendai & Zao Onsen Pavilion) & Landmark 3 (`/ielts8/` Archival Library Tower).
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


def _add_prism_z(
    bm: bmesh.types.BMesh,
    pts_xy: Sequence[tuple[float, float]],
    z0: float,
    z1: float,
    top_scale: tuple[float, float] = (1.0, 1.0),
    top_offset: tuple[float, float] = (0.0, 0.0),
) -> None:
    """Create a closed manifold vertical/tapered prism from a CCW XY polygon."""
    n = len(pts_xy)
    cx = sum(p[0] for p in pts_xy) / n
    cy = sum(p[1] for p in pts_xy) / n
    bot = [bm.verts.new((x, y, z0)) for x, y in pts_xy]
    top = [
        bm.verts.new((
            cx + (x - cx) * top_scale[0] + top_offset[0],
            cy + (y - cy) * top_scale[1] + top_offset[1],
            z1,
        ))
        for x, y in pts_xy
    ]
    bm.faces.new(list(reversed(bot)))
    bm.faces.new(top)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((bot[i], bot[j], top[j], top[i]))


def _add_irimoya_roof_shell(
    bm: bmesh.types.BMesh,
    cx: float,
    cy: float,
    half_w: float,
    half_d: float,
    z_eave: float,
    z_hip_top: float,
    z_peak: float,
    thick: float = 0.11,
) -> None:
    """Closed manifold Japanese irimoya (hip-and-gable) sweeping roof slab."""
    # Lower hip skirt from eave to mid-gable collar, then upper gable ridge along X
    collar_w = half_w * 0.62
    collar_d = half_d * 0.48
    bot_eave = [
        bm.verts.new((cx - half_w, cy - half_d, z_eave)),
        bm.verts.new((cx + half_w, cy - half_d, z_eave)),
        bm.verts.new((cx + half_w, cy + half_d, z_eave)),
        bm.verts.new((cx - half_w, cy + half_d, z_eave)),
    ]
    top_eave = [bm.verts.new((v.co.x, v.co.y, z_eave + thick)) for v in bot_eave]
    bot_col = [
        bm.verts.new((cx - collar_w, cy - collar_d, z_hip_top)),
        bm.verts.new((cx + collar_w, cy - collar_d, z_hip_top)),
        bm.verts.new((cx + collar_w, cy + collar_d, z_hip_top)),
        bm.verts.new((cx - collar_w, cy + collar_d, z_hip_top)),
    ]
    top_col = [bm.verts.new((v.co.x, v.co.y, z_hip_top + thick)) for v in bot_col]
    bot_ridge_l = bm.verts.new((cx - collar_w * 0.94, cy, z_peak - thick))
    bot_ridge_r = bm.verts.new((cx + collar_w * 0.94, cy, z_peak - thick))
    top_ridge_l = bm.verts.new((cx - collar_w * 0.94, cy, z_peak))
    top_ridge_r = bm.verts.new((cx + collar_w * 0.94, cy, z_peak))

    for i in range(4):
        j = (i + 1) % 4
        # Eave fascia
        bm.faces.new((bot_eave[i], bot_eave[j], top_eave[j], top_eave[i]))
        # Hip outer slope
        bm.faces.new((top_eave[i], top_eave[j], top_col[j], top_col[i]))
        # Hip soffit underside
        bm.faces.new((bot_col[i], bot_col[j], bot_eave[j], bot_eave[i]))

    # Upper gable outer slopes (south, north, west gable, east gable)
    bm.faces.new((top_col[0], top_col[1], top_ridge_r, top_ridge_l))
    bm.faces.new((top_col[2], top_col[3], top_ridge_l, top_ridge_r))
    bm.faces.new((top_col[3], top_col[0], top_ridge_l))
    bm.faces.new((top_col[1], top_col[2], top_ridge_r))
    # Upper gable underside
    bm.faces.new((bot_ridge_l, bot_ridge_r, bot_col[1], bot_col[0]))
    bm.faces.new((bot_ridge_r, bot_ridge_l, bot_col[3], bot_col[2]))
    bm.faces.new((bot_col[0], bot_col[3], bot_ridge_l))
    bm.faces.new((bot_col[2], bot_col[1], bot_ridge_r))


def _parent_to_pivot(obj: bpy.types.Object, pivot: bpy.types.Object) -> bpy.types.Object:
    obj.parent = pivot
    obj.location = Vector((0.0, 0.0, 0.0))
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    obj.scale = Vector((1.0, 1.0, 1.0))
    return obj


def _build_onsen_pavilion(
    lm_spec: dict,
    col_jp: bpy.types.Collection,
    col_glass: bpy.types.Collection,
    col_emissive: bpy.types.Collection,
    col_pivots: bpy.types.Collection,
) -> list[bpy.types.Object]:
    """Landmark 2: `/jp/` Sendai & Zao Onsen Pavilion anchored at [-7.6, 2.2, 1.65]."""
    created: list[bpy.types.Object] = []
    bx, by, bz = (float(v) for v in lm_spec["blenderPos"])  # -7.6, 2.2, 1.65
    z_skirt = bz - 0.05  # 1.60m solid anchor into ridge tier

    # 1. Dark Volcanic Basalt Plinth + Terraced Rotenburo Basin + Shishi-Odoshi Catch Basin
    bm_basalt = bmesh.new()
    # Main foundation plinth (5.04 x 4.18m, strictly within 5.4 x 4.6m footprint)
    kit.add_box(bm_basalt, (5.04, 4.18, 0.27), (bx, by, z_skirt + 0.135))
    # Entry step stone on SE approach
    kit.add_box(bm_basalt, (1.14, 0.54, 0.16), (bx + 1.38, by - 1.76, z_skirt + 0.08))
    # Rotenburo rock curb walls (overlapped cleanly by 35mm at corners -> zero shared non-manifold edges)
    pool_cx, pool_cy = bx - 1.35, by - 1.12  # -8.95, 1.08
    kit.add_box(bm_basalt, (2.26, 0.22, 0.34), (pool_cx, pool_cy - 0.76, bz + 0.38))
    kit.add_box(bm_basalt, (2.26, 0.22, 0.34), (pool_cx, pool_cy + 0.76, bz + 0.38))
    kit.add_box(bm_basalt, (0.24, 1.38, 0.33), (pool_cx - 1.00, pool_cy, bz + 0.385))
    kit.add_box(bm_basalt, (0.24, 1.38, 0.33), (pool_cx + 1.00, pool_cy, bz + 0.385))
    # Sculpted volcanic boulders framing rotenburo rim (non-coplanar offsets)
    rock_specs = [
        ((-9.96, 0.34, bz + 0.50), (0.40, 0.36, 0.28), (0.08, -0.06, 0.35)),
        ((-9.58, 0.28, bz + 0.46), (0.36, 0.30, 0.22), (-0.05, 0.09, 0.80)),
        ((-8.35, 0.30, bz + 0.45), (0.38, 0.30, 0.20), (0.04, 0.06, -0.42)),
        ((-9.98, 1.55, bz + 0.52), (0.42, 0.40, 0.30), (-0.07, 0.05, 0.22)),
        ((-9.45, 1.86, bz + 0.48), (0.40, 0.32, 0.24), (0.06, -0.05, 1.05)),
    ]
    for rc, rsz, rrot in rock_specs:
        kit.add_box(bm_basalt, rsz, rc, rrot)
    # Shishi-odoshi carved basalt catch basin under [-9.1, 0.75, 2.25]
    kit.add_cylinder(bm_basalt, 0.24, 0.27, 0.18, 12, (-9.10, 0.75, bz + 0.32))
    # North ropeway pylon stone footings
    for px in (bx - 1.95, bx + 1.95):
        kit.add_box(bm_basalt, (0.42, 0.42, 0.32), (px, 3.55, z_skirt + 0.16))
    created.append(kit.bmesh_to_object(
        bm_basalt, "JP_Basalt_Foundation", "Mat_Basalt_Plinth", col_jp, bevel_width=0.012, bevel_segments=1,
    ))

    # 2. Honed Travertine Core Walls & Plinth Coping
    bm_trav = bmesh.new()
    pav_cx, pav_cy = bx + 0.42, by + 0.30  # -7.18, 2.50 (main bathhouse pavilion)
    kit.add_box(bm_trav, (3.12, 2.46, 0.16), (pav_cx, pav_cy - 0.02, bz + 0.305))
    # North, East & West shear walls (cleanly overlapped/spaced >= 15mm -> 0 non-manifold corner merges)
    kit.add_box(bm_trav, (2.94, 0.16, 1.92), (pav_cx, pav_cy + 1.10, bz + 1.355))
    kit.add_box(bm_trav, (0.16, 1.56, 1.90), (pav_cx + 1.36, pav_cy + 0.20, bz + 1.345))
    kit.add_box(bm_trav, (0.16, 1.18, 1.82), (pav_cx - 1.36, pav_cy + 0.42, bz + 1.305))
    created.append(kit.bmesh_to_object(
        bm_trav, "JP_Travertine_Walls", "Mat_Travertine_Wall", col_jp, bevel_width=0.008, bevel_segments=1,
    ))

    # 3. Smoked Oak Engawa Veranda + Hinoki Bath Pail & Bench
    bm_oak = bmesh.new()
    kit.add_box(bm_oak, (3.36, 0.84, 0.09), (pav_cx - 0.06, pav_cy - 1.20, bz + 0.38))
    kit.add_box(bm_oak, (0.74, 1.74, 0.09), (pav_cx - 1.64, pav_cy - 0.12, bz + 0.38))
    # Low hinoki soaking stool & coopered wooden bath pail on engawa
    kit.add_box(bm_oak, (0.34, 0.24, 0.14), (pav_cx - 1.56, pav_cy - 0.62, bz + 0.505))
    kit.add_cylinder(bm_oak, 0.11, 0.125, 0.14, 14, (pav_cx - 1.54, pav_cy - 0.26, bz + 0.505))
    created.append(kit.bmesh_to_object(
        bm_oak, "JP_Oak_Engawa", "Mat_Oak_Deck", col_jp, bevel_width=0.006, bevel_segments=1,
    ))

    # 4. Sweeping Cedar Irimoya Roof, Posts, Eave Rafters & Shoji Muntin Lattice
    bm_cedar = bmesh.new()
    # 6 structural cedar posts supporting the overhanging eaves
    for px in (pav_cx - 1.38, pav_cx - 0.04, pav_cx + 1.30):
        for py in (pav_cy - 1.06, pav_cy + 1.02):
            kit.add_box(bm_cedar, (0.11, 0.11, 1.96), (px, py, bz + 1.38))
    # Main perimeter roof tie-beams
    kit.add_box(bm_cedar, (3.04, 0.12, 0.14), (pav_cx - 0.04, pav_cy - 1.06, bz + 2.30))
    kit.add_box(bm_cedar, (3.04, 0.12, 0.14), (pav_cx - 0.04, pav_cy + 1.02, bz + 2.30))
    # Sweeping irimoya hip-and-gable roof (peak z = 5.13 <= 5.5m, within [-10.30, -4.90])
    _add_irimoya_roof_shell(
        bm_cedar, pav_cx - 0.04, pav_cy, half_w=2.14, half_d=1.74,
        z_eave=bz + 2.38, z_hip_top=bz + 2.96, z_peak=bz + 3.48, thick=0.11,
    )
    # Exposed cedar eave rafters along south & north overhangs
    for i in range(9):
        rx = (pav_cx - 1.80) + i * 0.44
        kit.add_box(bm_cedar, (0.045, 0.58, 0.055), (rx, pav_cy - 1.38, bz + 2.33), (-0.24, 0.0, 0.0))
        kit.add_box(bm_cedar, (0.045, 0.58, 0.055), (rx, pav_cy + 1.38, bz + 2.33), (0.24, 0.0, 0.0))
    # Crisp shoji cedar muntin lattice (offset >= 10mm in front of backlit emissive shoji screen)
    shoji_y = pav_cy - 0.94
    for sx_mid in (pav_cx - 0.72, pav_cx + 0.62):
        kit.add_box(bm_cedar, (1.12, 0.032, 0.16), (sx_mid, shoji_y - 0.024, bz + 0.50))  # kickplate
        for v_idx in range(5):
            vx = sx_mid - 0.50 + v_idx * 0.25
            kit.add_box(bm_cedar, (0.022, 0.026, 1.48), (vx, shoji_y - 0.018, bz + 1.33))
        for h_idx in range(6):
            hz = bz + 0.62 + h_idx * 0.27
            kit.add_box(bm_cedar, (1.06, 0.020, 0.020), (sx_mid, shoji_y - 0.010, hz))
    created.append(kit.bmesh_to_object(
        bm_cedar, "JP_Cedar_Roof_And_Shoji", "Mat_Cedar_Slat", col_jp, bevel_width=0.004, bevel_segments=1,
    ))

    # 5. Blackened-Bronze Ridge Cap, Finials, Shishi-Odoshi Forks & Twin Ropeway Pylons
    bm_bronze = bmesh.new()
    kit.add_box(bm_bronze, (2.60, 0.18, 0.12), (pav_cx - 0.04, pav_cy, bz + 3.53))
    for end_x in (pav_cx - 1.38, pav_cx + 1.30):
        kit.add_box(bm_bronze, (0.14, 0.22, 0.20), (end_x, pav_cy, bz + 3.58))
    # Shishi-odoshi bronze twin pivot forks around [-9.1, 0.75, 2.25] + water spout pipe
    for fy_off in (-0.095, 0.095):
        kit.add_cylinder(bm_bronze, 0.018, 0.014, 0.56, 10, (-9.10, 0.75 + fy_off, bz + 0.365))
    kit.add_cylinder(bm_bronze, 0.018, 0.018, 0.26, 10, (-9.34, 0.75, bz + 0.78), (0.0, 1.25, 0.0))
    kit.add_cylinder(bm_bronze, 0.022, 0.022, 0.52, 10, (-9.46, 0.75, bz + 0.545))
    # Two slender Zao ropeway bronze lattice pylons at y = 3.55, embedded 20mm into stone footings
    for px in (bx - 1.95, bx + 1.95):
        kit.add_box(bm_bronze, (0.14, 0.14, 3.18), (px, 3.55, bz + 1.79))
        kit.add_box(bm_bronze, (0.34, 0.10, 0.08), (px, 3.55, 4.955))
        kit.add_cylinder(bm_bronze, 0.065, 0.065, 0.05, 12, (px, 3.55, 4.95), (math.pi * 0.5, 0.0, 0.0))
    created.append(kit.bmesh_to_object(
        bm_bronze, "JP_Bronze_Trim_And_Pylons", "Mat_Bronze_Frame", col_jp, bevel_width=0.004, bevel_segments=1,
    ))

    # 6. Warm Brass Ropeway Cable along North Ridge (y = +3.55, z = 4.95)
    bm_cable = bmesh.new()
    kit.add_cylinder(bm_cable, 0.014, 0.014, 4.02, 10, (bx, 3.55, 4.95), (0.0, math.pi * 0.5, 0.0))
    created.append(kit.bmesh_to_object(bm_cable, "JP_Ropeway_Cable", "Mat_Brass_Warm", col_jp))

    # 7. Kiln-Terracotta Noren Entrance Curtain & Miniature Vermilion Torii Gate
    bm_terra = bmesh.new()
    # 3-panel split noren hanging under front eave beam (>= 18mm clear of tie-beam face)
    for ni in (-1, 0, 1):
        kit.add_box(bm_terra, (0.28, 0.022, 0.52), (pav_cx - 0.04 + ni * 0.31, pav_cy - 1.00, bz + 1.92))
    # Miniature vermilion torii gate framing SE entry step (columns embedded cleanly into step stone, >=20mm above skirt cap)
    tx, ty = bx + 1.38, by - 1.62
    for side in (-0.44, 0.44):
        kit.add_cylinder(bm_terra, 0.052, 0.044, 1.54, 12, (tx + side, ty, z_skirt + 0.80))
    kit.add_box(bm_terra, (1.30, 0.11, 0.085), (tx, ty, bz + 1.48))  # kasagi top lintel
    kit.add_box(bm_terra, (1.12, 0.075, 0.062), (tx, ty, bz + 1.24))  # nuki tie beam
    kit.add_box(bm_terra, (0.07, 0.065, 0.16), (tx, ty, bz + 1.36))   # gakuzuka center strut
    created.append(kit.bmesh_to_object(
        bm_terra, "JP_Terracotta_Noren_Torii", "Mat_Terracotta_Accent", col_jp, bevel_width=0.004, bevel_segments=1,
    ))

    # 8. Backlit Shoji Screens + Underwater Rotenburo Glow (`Col_Emissive`)
    bm_em = bmesh.new()
    for sx_mid in (pav_cx - 0.72, pav_cx + 0.62):
        kit.add_box(bm_em, (1.08, 0.028, 1.44), (sx_mid, shoji_y + 0.020, bz + 1.32))
    # Warm 2300K underwater recessed pool light strip (below water surface)
    kit.add_box(bm_em, (1.28, 0.36, 0.04), (pool_cx, pool_cy, bz + 0.28))
    created.append(kit.bmesh_to_object(bm_em, "Emissive_JP_Shoji_And_Pool", "Mat_Emissive_Warm", col_emissive))

    # 9. Onsen Thermal Mineral Water Surface (`Col_Glass` -> `Mat_Water_Onsen`, overlapped 15mm into rock basin walls)
    bm_water = bmesh.new()
    kit.add_box(bm_water, (1.80, 1.34, 0.03), (pool_cx, pool_cy, bz + 0.455))
    created.append(kit.bmesh_to_object(bm_water, "JP_Rotenburo_Water", "Mat_Water_Onsen", col_glass))

    # 10. Animated Pivots (`Pivot_JP_ShishiOdoshi` & `Pivot_JP_RopewayCar`)
    pivots_by_name = {p["name"]: p for p in lm_spec["pivots"]}

    p_shishi = pivots_by_name["Pivot_JP_ShishiOdoshi"]
    piv_shishi = kit.create_pivot("Pivot_JP_ShishiOdoshi", p_shishi["blenderPos"], col_pivots, p_shishi["threePos"])
    created.append(piv_shishi)
    bm_rocker = bmesh.new()
    # Angled bamboo/cedar water tube + axle pin extending cleanly past bronze forks (>=15mm)
    kit.add_cylinder(bm_rocker, 0.036, 0.032, 0.52, 12, (0.02, 0.0, 0.03), (0.0, 1.18, 0.0))
    kit.add_cylinder(bm_rocker, 0.012, 0.012, 0.25, 8, (0.0, 0.0, 0.0), (math.pi * 0.5, 0.0, 0.0))
    created.append(_parent_to_pivot(
        kit.bmesh_to_object(bm_rocker, "JP_ShishiOdoshi_Rocker", "Mat_Cedar_Slat", col_jp, bevel_width=0.003, bevel_segments=1),
        piv_shishi,
    ))

    p_car = pivots_by_name["Pivot_JP_RopewayCar"]
    piv_car = kit.create_pivot("Pivot_JP_RopewayCar", p_car["blenderPos"], col_pivots, p_car["threePos"])
    created.append(piv_car)
    # Cable sits at z=4.95 while pivot is at z=4.85 -> local z=+0.10m is cable clamp!
    bm_hanger = bmesh.new()
    kit.add_box(bm_hanger, (0.22, 0.055, 0.048), (0.0, 0.0, 0.10))  # carriage clamp around cable
    kit.add_box(bm_hanger, (0.035, 0.035, 0.25), (0.0, 0.0, -0.045))  # vertical hanger arm
    kit.add_box(bm_hanger, (0.44, 0.30, 0.035), (0.0, 0.0, -0.185))   # cabin roof cap
    created.append(_parent_to_pivot(
        kit.bmesh_to_object(bm_hanger, "JP_Ropeway_Hanger", "Mat_Brass_Warm", col_jp, bevel_width=0.003, bevel_segments=1),
        piv_car,
    ))
    bm_cab_body = bmesh.new()
    kit.add_box(bm_cab_body, (0.46, 0.32, 0.16), (0.0, 0.0, -0.435))  # lower cabin hull
    for cx_post in (-0.20, 0.20):
        for cy_post in (-0.13, 0.13):
            kit.add_box(bm_cab_body, (0.03, 0.03, 0.17), (cx_post, cy_post, -0.275))
    created.append(_parent_to_pivot(
        kit.bmesh_to_object(bm_cab_body, "JP_Ropeway_Body", "Mat_Terracotta_Accent", col_jp, bevel_width=0.004, bevel_segments=1),
        piv_car,
    ))
    bm_cab_glass = bmesh.new()
    kit.add_box(bm_cab_glass, (0.38, 0.26, 0.15), (0.0, 0.0, -0.27))
    created.append(_parent_to_pivot(
        kit.bmesh_to_object(bm_cab_glass, "JP_Ropeway_Windows", "Mat_Glass_LowIron", col_glass),
        piv_car,
    ))
    bm_cab_glow = bmesh.new()
    kit.add_box(bm_cab_glow, (0.22, 0.14, 0.08), (0.0, 0.0, -0.28))
    created.append(_parent_to_pivot(
        kit.bmesh_to_object(bm_cab_glow, "Emissive_JP_Ropeway_Interior", "Mat_Emissive_Warm", col_emissive),
        piv_car,
    ))

    return created



def _add_ring_band(
    bm: bmesh.types.BMesh,
    radius: float,
    tube_w: float,
    tube_t: float,
    segments: int,
    rot_euler: Sequence[float],
) -> None:
    """Closed manifold rectangular-section brass ring for the armillary sphere."""
    rot_m = Euler(rot_euler, "XYZ").to_matrix().to_4x4()
    r_in = radius - tube_t * 0.5
    r_out = radius + tube_t * 0.5
    hw = tube_w * 0.5
    rings: list[list[bmesh.types.BMVert]] = []
    for i in range(segments):
        ang = (2.0 * math.pi * i) / segments
        ca, sa = math.cos(ang), math.sin(ang)
        sec = [
            rot_m @ Vector((r_in * ca, r_in * sa, -hw)),
            rot_m @ Vector((r_out * ca, r_out * sa, -hw)),
            rot_m @ Vector((r_out * ca, r_out * sa, hw)),
            rot_m @ Vector((r_in * ca, r_in * sa, hw)),
        ]
        rings.append([bm.verts.new(p) for p in sec])
    for i in range(segments):
        j = (i + 1) % segments
        for k in range(4):
            k2 = (k + 1) % 4
            bm.faces.new((rings[i][k], rings[j][k], rings[j][k2], rings[i][k2]))


def _build_library_tower(
    lm_spec: dict,
    col_ielts: bpy.types.Collection,
    col_glass: bpy.types.Collection,
    col_emissive: bpy.types.Collection,
    col_pivots: bpy.types.Collection,
) -> list[bpy.types.Object]:
    """Landmark 3: `/ielts8/` IELTS 8 Archival Library Tower at [-3.8, 6.4, 3.10], peak z=9.80m."""
    created: list[bpy.types.Object] = []
    bx, by, bz = (float(v) for v in lm_spec["blenderPos"])  # -3.8, 6.4, 3.10
    z_skirt = bz - 0.05  # 3.05m solid embed into apex pad

    # 1. Basalt Stepped Plinth Skirt (3.56 x 3.56m + south entry step, strictly <= 3.8 x 3.8m)
    bm_plinth = bmesh.new()
    kit.add_box(bm_plinth, (3.54, 3.50, 0.27), (bx, by + 0.04, z_skirt + 0.135))
    kit.add_box(bm_plinth, (1.44, 0.28, 0.15), (bx, by - 1.72, z_skirt + 0.075))  # south entry step (y_min = 4.54 >= 4.50)
    created.append(kit.bmesh_to_object(
        bm_plinth, "IELTS_Basalt_Plinth", "Mat_Basalt_Plinth", col_ielts, bevel_width=0.010, bevel_segments=1,
    ))

    # 2. Honed Travertine 3-Level Campanile Shaft, Loggia Piers & Cantilevered Cornice
    bm_trav = bmesh.new()
    # Ground podium slab (z = 3.22 -> 3.44)
    kit.add_box(bm_trav, (3.32, 3.32, 0.22), (bx, by, bz + 0.23))
    # 4 monolithic corner piers rising full tower shaft (z = 3.45 -> 7.95)
    for sx in (-1.22, 1.22):
        for sy in (-1.22, 1.22):
            kit.add_box(bm_trav, (0.48, 0.48, 4.50), (bx + sx, by + sy, bz + 2.60))
    # Intermediate ground colonnade loggia piers (z = 3.45 -> 4.61)
    for side in (-0.48, 0.48):
        kit.add_box(bm_trav, (0.24, 0.32, 1.16), (bx + side, by - 1.30, bz + 0.93))
        kit.add_box(bm_trav, (0.24, 0.32, 1.16), (bx + side, by + 1.30, bz + 0.93))
        kit.add_box(bm_trav, (0.32, 0.24, 1.16), (bx - 1.30, by + side, bz + 0.93))
        kit.add_box(bm_trav, (0.32, 0.24, 1.16), (bx + 1.30, by + side, bz + 0.93))
    # Horizontal travertine spandrel & shadow-reveal bands (non-coplanar offsets vs corner piers)
    for hz, h_thick in ((bz + 1.58, 0.22), (bz + 2.75, 0.14), (bz + 3.92, 0.14), (bz + 4.78, 0.22)):
        kit.add_box(bm_trav, (2.98, 2.98, h_thick), (bx, by, hz))
    # Cantilevered upper cornice terrace & parapet coping (z = 7.98 -> 8.26)
    kit.add_box(bm_trav, (3.36, 3.36, 0.18), (bx, by, bz + 4.97))
    kit.add_box(bm_trav, (2.84, 2.84, 0.13), (bx, by, bz + 5.135))
    created.append(kit.bmesh_to_object(
        bm_trav, "IELTS_Travertine_Campanile", "Mat_Travertine_Wall", col_ielts, bevel_width=0.008, bevel_segments=1,
    ))

    # 3. Interior Stacked Warm Oak Bookshelves & Study Floors (visible through tall glazing)
    bm_oak = bmesh.new()
    for lvl_z in (bz + 0.36, bz + 1.72, bz + 2.90, bz + 4.06):
        kit.add_box(bm_oak, (2.10, 2.10, 0.08), (bx, by, lvl_z))
    # 3 levels of sculpted oak bookcases + stepped archival book clusters inside tower core
    for shelf_z in (bz + 2.18, bz + 3.36):
        kit.add_box(bm_oak, (1.68, 0.26, 0.84), (bx, by + 0.42, shelf_z))
        for side_x in (-0.72, 0.72):
            kit.add_box(bm_oak, (0.24, 1.24, 0.84), (bx + side_x, by - 0.10, shelf_z))
    created.append(kit.bmesh_to_object(
        bm_oak, "IELTS_Oak_Bookstacks", "Mat_Oak_Deck", col_ielts, bevel_width=0.004, bevel_segments=1,
    ))
    # Archival terracotta-bound folio clusters on reading shelves (subtle warm interior silhouette detail)
    bm_folios = bmesh.new()
    for shelf_z in (bz + 2.66, bz + 3.84):
        for bi, bx_off in enumerate((-0.52, -0.16, 0.22, 0.54)):
            bh = 0.22 + (bi % 2) * 0.05
            kit.add_box(bm_folios, (0.20, 0.18, bh), (bx + bx_off, by + 0.42, shelf_z + bh * 0.5))
    created.append(kit.bmesh_to_object(bm_folios, "IELTS_Terracotta_Folios", "Mat_Terracotta_Accent", col_ielts))

    # 4. Flanking Static Vertical Cedar Brise-Soleil Fins (East, West & North bays, rotated around Z!)
    bm_cedar = bmesh.new()
    for fin_i in range(-3, 4):
        off = fin_i * 0.24
        kit.add_box(bm_cedar, (0.14, 0.036, 2.90), (bx - 1.54, by + off, bz + 3.20), (0.0, 0.0, 0.35))
        kit.add_box(bm_cedar, (0.14, 0.036, 2.90), (bx + 1.54, by + off, bz + 3.20), (0.0, 0.0, -0.35))
        kit.add_box(bm_cedar, (0.036, 0.14, 2.90), (bx + off, by + 1.54, bz + 3.20), (0.0, 0.0, 0.35))
    created.append(kit.bmesh_to_object(
        bm_cedar, "IELTS_Cedar_Side_Louvers", "Mat_Cedar_Slat", col_ielts, bevel_width=0.003, bevel_segments=1,
    ))

    # 5. Bronze Window Mullions & Crowning Open Blackened-Bronze Roof Lantern Pavilion
    bm_bronze = bmesh.new()
    # Tall reading window mullions on all 4 facades (z = 4.78 -> 7.76)
    for face_xy, rot_z in (((0.0, -1.42), 0.0), ((0.0, 1.42), 0.0), ((-1.42, 0.0), math.pi * 0.5), ((1.42, 0.0), math.pi * 0.5)):
        for mx in (-0.82, 0.0, 0.82):
            px = bx + (mx if rot_z == 0.0 else face_xy[0])
            py = by + (face_xy[1] if rot_z == 0.0 else mx)
            kit.add_box(bm_bronze, (0.045, 0.06, 2.96), (px, py, bz + 3.20), (0.0, 0.0, rot_z))
    # Rooftop 8-column octagonal bronze lantern pavilion (z = 8.21 -> 9.27)
    lantern_r = 0.96
    for i in range(8):
        ang = (2.0 * math.pi * i) / 8.0 + math.pi / 8.0
        cx_c = bx + lantern_r * math.cos(ang)
        cy_c = by + lantern_r * math.sin(ang)
        kit.add_cylinder(bm_bronze, 0.048, 0.042, 1.04, 10, (cx_c, cy_c, 8.74))
    # Lantern upper entablature ring + stepped pyramidal bronze cap (6mm gap so zero non-manifold shared ring)
    oct_pts = [
        (bx + 1.08 * math.cos(2.0 * math.pi * i / 8.0 + math.pi / 8.0),
         by + 1.08 * math.sin(2.0 * math.pi * i / 8.0 + math.pi / 8.0))
        for i in range(8)
    ]
    _add_prism_z(bm_bronze, oct_pts, 9.26, 9.375, top_scale=(0.96, 0.96))
    _add_prism_z(bm_bronze, oct_pts, 9.382, 9.54, top_scale=(0.24, 0.24))
    created.append(kit.bmesh_to_object(
        bm_bronze, "IELTS_Bronze_Lantern_And_Mullions", "Mat_Bronze_Frame", col_ielts, bevel_width=0.004, bevel_segments=1,
    ))

    # 6. Slender Warm-Brass Spire Finial Topping Cleanly at Exact z = 9.80m!
    bm_spire = bmesh.new()
    kit.add_cylinder(bm_spire, 0.14, 0.09, 0.075, 12, (bx, by, 9.56))
    # Cone from z = 9.604 to z = 9.800 (depth=0.196 centered at 9.702 -> exact apex z = 9.80m)
    kit.add_cylinder(bm_spire, 0.045, 0.006, 0.196, 12, (bx, by, 9.702))
    created.append(kit.bmesh_to_object(bm_spire, "IELTS_Brass_Spire_Apex", "Mat_Brass_Warm", col_ielts))

    # 7. Double-Height Low-Iron Reading Windows (`Col_Glass`, recessed >=12mm behind bronze mullions & embedded 20mm into spandrels)
    bm_glass = bmesh.new()
    kit.add_box(bm_glass, (1.76, 0.020, 3.06), (bx, by - 1.36, bz + 3.20))
    kit.add_box(bm_glass, (1.76, 0.020, 3.06), (bx, by + 1.36, bz + 3.20))
    kit.add_box(bm_glass, (0.020, 1.76, 3.06), (bx - 1.36, by, bz + 3.20))
    kit.add_box(bm_glass, (0.020, 1.76, 3.06), (bx + 1.36, by, bz + 3.20))
    created.append(kit.bmesh_to_object(bm_glass, "IELTS_Reading_Windows", "Mat_Glass_LowIron", col_glass))

    # 8. Warm Interior Study Coves & Loggia Lantern (`Col_Emissive`)
    bm_em = bmesh.new()
    for cz in (bz + 1.38, bz + 2.58, bz + 3.76, bz + 4.58):
        kit.add_box(bm_em, (1.56, 1.56, 0.05), (bx, by, cz))
    created.append(kit.bmesh_to_object(bm_em, "Emissive_IELTS_Study_Levels", "Mat_Emissive_Warm", col_emissive))

    # 9. Animated Pivots: Louvers L/R & Rooftop Armillary Sphere
    pivots_by_name = {p["name"]: p for p in lm_spec["pivots"]}

    for piv_name, sign in (("Pivot_IELTS_Louvers_L", 1.0), ("Pivot_IELTS_Louvers_R", -1.0)):
        pspec = pivots_by_name[piv_name]
        piv = kit.create_pivot(piv_name, pspec["blenderPos"], col_pivots, pspec["threePos"])
        created.append(piv)
        bm_louv = bmesh.new()
        # Outer bronze stile & top/bottom rails extending inward from hinge at x=0
        span_w = 0.86
        mid_x = sign * (span_w * 0.5)
        kit.add_box(bm_louv, (span_w, 0.038, 0.045), (mid_x, 0.0, 1.18))
        kit.add_box(bm_louv, (span_w, 0.038, 0.045), (mid_x, 0.0, -1.18))
        kit.add_box(bm_louv, (0.042, 0.042, 2.40), (sign * 0.022, 0.0, 0.0))
        kit.add_box(bm_louv, (0.036, 0.042, 2.40), (sign * (span_w - 0.018), 0.0, 0.0))
        # 5 vertical cedar sun-louvers per shutter leaf
        for li in range(5):
            lx = sign * (0.13 + li * 0.15)
            kit.add_box(bm_louv, (0.028, 0.11, 2.30), (lx, 0.0, 0.0), (0.0, 0.0, sign * 0.28))
        created.append(_parent_to_pivot(
            kit.bmesh_to_object(bm_louv, f"{piv_name}_Panel", "Mat_Cedar_Slat", col_ielts, bevel_width=0.003, bevel_segments=1),
            piv,
        ))

    p_arm = pivots_by_name["Pivot_IELTS_Armillary"]
    piv_arm = kit.create_pivot("Pivot_IELTS_Armillary", p_arm["blenderPos"], col_pivots, p_arm["threePos"])
    created.append(piv_arm)
    bm_arm = bmesh.new()
    _add_ring_band(bm_arm, 0.44, 0.036, 0.020, 28, (0.0, 0.0, 0.0))
    _add_ring_band(bm_arm, 0.39, 0.032, 0.018, 28, (math.radians(62), 0.0, math.radians(25)))
    _add_ring_band(bm_arm, 0.34, 0.028, 0.016, 24, (math.radians(-52), math.radians(35), 0.0))
    kit.add_cylinder(bm_arm, 0.014, 0.014, 0.94, 10, (0.0, 0.0, 0.0), (math.radians(23.5), 0.0, 0.0))
    created.append(_parent_to_pivot(
        kit.bmesh_to_object(bm_arm, "IELTS_Armillary_Rings", "Mat_Brass_Warm", col_ielts, smooth=True),
        piv_arm,
    ))
    bm_beacon = bmesh.new()
    bmesh.ops.create_icosphere(bm_beacon, subdivisions=2, radius=0.14)
    created.append(_parent_to_pivot(
        kit.bmesh_to_object(bm_beacon, "Emissive_IELTS_Armillary_Core", "Mat_Emissive_Warm", col_emissive, smooth=True),
        piv_arm,
    ))

    return created


def build(contract: dict) -> list[bpy.types.Object]:
    """Build Landmark 2 (`/jp/` Onsen Pavilion) and Landmark 3 (`/ielts8/` Library Tower)."""
    col_jp = kit.get_or_create_collection("Col_Landmark_JP")
    col_ielts = kit.get_or_create_collection("Col_Landmark_IELTS")
    col_glass = kit.get_or_create_collection("Col_Glass")
    col_emissive = kit.get_or_create_collection("Col_Emissive")
    col_pivots = kit.get_or_create_collection("Col_Pivots")

    landmarks = {lm["id"]: lm for lm in contract["landmarks"]}
    objs: list[bpy.types.Object] = []
    objs.extend(_build_onsen_pavilion(landmarks["jp"], col_jp, col_glass, col_emissive, col_pivots))
    objs.extend(_build_library_tower(landmarks["ielts8"], col_ielts, col_glass, col_emissive, col_pivots))
    kit.apply_all_transforms(objs)
    return objs


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    contract_data = kit.load_contract()
    built = build(contract_data)
    bpy.context.view_layer.update()

    total_tris = 0
    non_manifold_edges = 0
    degen_faces = 0
    for o in built:
        if o.type != "MESH":
            continue
        me = o.data
        total_tris += sum(max(0, len(p.vertices) - 2) for p in me.polygons)
        assert len(me.uv_layers) >= 1 and me.uv_layers[0].name == "UVMap", f"Missing UVMap on {o.name}"
        in_glass = any(c.name == "Col_Glass" for c in o.users_collection)
        if not in_glass:
            bm_chk = bmesh.new()
            bm_chk.from_mesh(me)
            non_manifold_edges += sum(1 for e in bm_chk.edges if not e.is_manifold)
            degen_faces += sum(1 for f in bm_chk.faces if f.calc_area() < 1e-7)
            bm_chk.free()

    print(f"[build_east_wing] objects={len(built)} tris={total_tris} non_manifold={non_manifold_edges} degen={degen_faces}")
    for lm_id in ("jp", "ielts8"):
        lm = next(x for x in contract_data["landmarks"] if x["id"] == lm_id)
        for p in lm["pivots"]:
            pobj = bpy.data.objects.get(p["name"])
            assert pobj is not None, f"Missing pivot {p['name']}"
            drift = (pobj.matrix_world.translation - Vector(p["blenderPos"])).length
            children = [c for c in built if c.parent == pobj]
            print(f"  pivot {p['name']}: pos={tuple(round(v, 4) for v in pobj.matrix_world.translation)} drift={drift:.6f} children={len(children)}")
            assert drift <= 1e-4, f"Pivot drift on {p['name']}: {drift}"
            assert len(children) >= 1, f"No children on {p['name']}"
    assert non_manifold_edges == 0, f"Found {non_manifold_edges} non-manifold edges"
    assert total_tris <= 16000, f"Exceeded 16,000 tri budget: {total_tris}"
