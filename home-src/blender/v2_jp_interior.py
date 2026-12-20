"""Wave 2 Worker #7 — V2 Sendai & Zao Onsen (`/jp/`) Tea-Room Interior & Rotenburo Accents.

Exposes `build_jp_interior(contract=None) -> list[bpy.types.Object]` adding:
  - `Pivot_JP_Noren` + animated child `JP_Noren_Panels` (`Mat_Terracotta_Accent`)
  - `Prop_JP_OmikujiBox` standalone clickable hexagonal fortune shaker (`Mat_Miniature_Enamel`)
  - 4 grouped static meshes (`Mat_Cedar_Slat`, `Mat_Bronze_Frame`, `Mat_Miniature_Enamel`,
    `Mat_Emissive_Warm`) aligned strictly to `build_east_wing.py` & `world_contract.json`.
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

import common_kit as ck  # noqa: E402

# Verified coordinates from `build_east_wing.py` (`jp` blenderPos = [-7.6, 2.2, 1.65])
FLOOR_Z = 2.035          # JP_Travertine_Walls slab top
TATAMI_TOP_Z = 2.062     # Exact tatami top (supports furniture & Figure #08)
POOL_WATER_Z = 2.120     # JP_Rotenburo_Water surface top (Z in [2.090, 2.120])
PAV_CX, PAV_CY = -7.18, 2.50

DEFAULT_NOREN_BLENDER = (-7.22, 1.50, 3.83)
DEFAULT_NOREN_THREE = (-7.22, 3.83, -1.50)
DEFAULT_OMIKUJI_BLENDER = (-6.18, 2.86, 2.39)


def _paint_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    center: Sequence[float],
    hex_str: str,
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
) -> list[bmesh.types.BMVert]:
    verts = ck.add_box(bm, size, center, rot_euler)
    ck.paint_verts_color(bm, verts, hex_str)
    return verts


def _paint_cyl(
    bm: bmesh.types.BMesh,
    r1: float,
    r2: float,
    depth: float,
    segments: int,
    center: Sequence[float],
    hex_str: str,
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
) -> list[bmesh.types.BMVert]:
    verts = ck.add_cylinder(bm, r1, r2, depth, segments, center, rot_euler)
    ck.paint_verts_color(bm, verts, hex_str)
    return verts


def _add_lathe_vessel(
    bm: bmesh.types.BMesh,
    profile: Sequence[tuple[float, float]],
    segments: int,
    center_xy: tuple[float, float],
    base_z: float,
    hex_str: str,
    band_range: tuple[int, int, str] | None = None,
    top_cap_hex: str | None = None,
) -> list[bmesh.types.BMVert]:
    """Closed manifold revolved vessel from `profile=[(dz, radius), ...]`."""
    cx, cy = center_xy
    rings: list[list[bmesh.types.BMVert]] = []
    for dz, rad in profile:
        ring = [
            bm.verts.new((
                cx + rad * math.cos(2.0 * math.pi * i / segments),
                cy + rad * math.sin(2.0 * math.pi * i / segments),
                base_z + dz,
            ))
            for i in range(segments)
        ]
        rings.append(ring)

    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    for r_idx in range(len(rings) - 1):
        r0, r1 = rings[r_idx], rings[r_idx + 1]
        for i in range(segments):
            j = (i + 1) % segments
            bm.faces.new((r0[i], r0[j], r1[j], r1[i]))

    all_verts = [v for ring in rings for v in ring]
    ck.paint_verts_color(bm, all_verts, hex_str)
    if band_range is not None:
        i0, i1, band_hex = band_range
        band_verts = [v for ring in rings[i0 : i1 + 1] for v in ring]
        ck.paint_verts_color(bm, band_verts, band_hex)
    if top_cap_hex is not None:
        ck.paint_verts_color(bm, rings[-1], top_cap_hex)
    return all_verts


def _finalize_enamel(
    bm: bmesh.types.BMesh,
    name: str,
    col: bpy.types.Collection,
    location: Sequence[float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    obj = ck.bmesh_to_object(
        bm, name, "Mat_Miniature_Enamel", col, location=location, uv_scale=0.8,
    )
    me = obj.data
    if me.color_attributes and "Color" in me.color_attributes:
        me.color_attributes.active_color = me.color_attributes["Color"]
    return obj


def _local_to_world(
    cx: float, cy: float, yaw: float, lx: float, ly: float,
) -> tuple[float, float]:
    c, s = math.cos(yaw), math.sin(yaw)
    return (cx + lx * c - ly * s, cy + lx * s + ly * c)


def _add_draped_noren_panel(
    bm: bmesh.types.BMesh,
    xc: float,
    yc: float,
    width: float = 0.27,
) -> None:
    """Closed manifold hanging noren panel from local z=-0.001 (below rod) to z=-0.460."""
    hw = width * 0.5
    # (z, y_offset, half_thickness) — clean cloth drape hanging strictly from z=0.0 to z=-0.46
    sections = (
        (-0.001, 0.000, 0.006),
        (-0.030, 0.000, 0.0055),
        (-0.230, 0.001, 0.005),
        (-0.460, 0.000, 0.0045),
    )
    rings: list[list[bmesh.types.BMVert]] = []
    for z_val, dy, ht in sections:
        y0, y1 = yc + dy - ht, yc + dy + ht
        rings.append([
            bm.verts.new((xc - hw, y0, z_val)),
            bm.verts.new((xc + hw, y0, z_val)),
            bm.verts.new((xc + hw, y1, z_val)),
            bm.verts.new((xc - hw, y1, z_val)),
        ])
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    for idx in range(len(rings) - 1):
        r0, r1 = rings[idx], rings[idx + 1]
        for i in range(4):
            j = (i + 1) % 4
            bm.faces.new((r0[i], r0[j], r1[j], r1[i]))


def _build_noren_and_rod(
    contract: dict,
    col_jp: bpy.types.Collection,
    col_pivots: bpy.types.Collection,
    bm_bronze: bmesh.types.BMesh,
) -> list[bpy.types.Object]:
    spec = next(
        (p for p in contract.get("ambientPivots", []) if p["name"] == "Pivot_JP_Noren"),
        None,
    )
    bpos = tuple(float(v) for v in spec["blenderPos"]) if spec else DEFAULT_NOREN_BLENDER
    tpos = tuple(float(v) for v in spec["threePos"]) if spec else DEFAULT_NOREN_THREE

    pivot = ck.create_pivot("Pivot_JP_Noren", bpos, col_pivots, three_pos=tpos)

    bm_noren = bmesh.new()
    for ni in (-1, 0, 1):
        _add_draped_noren_panel(bm_noren, xc=ni * 0.31, yc=0.007, width=0.27)
    panels = ck.bmesh_to_object(
        bm_noren, "JP_Noren_Panels", "Mat_Terracotta_Accent", col_jp, uv_scale=1.2,
    )
    panels.parent = pivot
    panels.location = Vector((0.0, 0.0, 0.0))
    panels.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    panels.scale = Vector((1.0, 1.0, 1.0))

    # Stationary thin bronze hanging rod seated at z=+0.006 above panel tops + 2 brackets to soffit z=3.878
    rx, ry, rz = bpos[0], bpos[1] + 0.007, bpos[2] + 0.006
    ck.add_cylinder(bm_bronze, 0.006, 0.006, 1.04, 6, (rx, ry, rz), (0.0, math.pi * 0.5, 0.0))
    for end_x in (rx - 0.48, rx + 0.48):
        ck.add_box(bm_bronze, (0.016, 0.016, 0.044), (end_x, ry, rz + 0.020))
    return [pivot, panels]


def _build_omikuji_box(contract: dict, col_jp: bpy.types.Collection) -> bpy.types.Object:
    spec = next(
        (p for p in contract.get("codexProps", []) if p.get("nodeName") == "Prop_JP_OmikujiBox"),
        None,
    )
    bpos = tuple(float(v) for v in spec["blenderPos"]) if spec else DEFAULT_OMIKUJI_BLENDER
    # Local z in [-0.3275, +0.3275] -> world Z in [2.0625, 2.7175], flush on tatami & exact center == bpos
    bm = bmesh.new()
    _paint_box(bm, (0.26, 0.24, 0.0295), (0.0, 0.0, -0.31275), "#533926")  # plinth base
    _paint_box(bm, (0.236, 0.216, 0.236), (0.0, 0.0, -0.182), "#6B4B32")  # oak drawer cabinet
    _paint_box(bm, (0.264, 0.244, 0.020), (0.0, 0.0, -0.056), "#7D583B")  # overhanging lid
    # 2 fortune drawer fronts + brass pulls on hero west (-X) facade (recessed inside lid bounds)
    for dz in (-0.235, -0.125):
        _paint_box(bm, (0.010, 0.16, 0.072), (-0.119, 0.0, dz), "#895F3F")
        _paint_box(bm, (0.010, 0.026, 0.012), (-0.125, 0.0, dz), "#C9A45C")

    # Hexagonal cedar fortune shaker + brass rims + vermilion crest seal + dark top slot
    _paint_cyl(bm, 0.076, 0.076, 0.254, 6, (0.0, 0.0, 0.080), "#9A663F")
    _paint_cyl(bm, 0.081, 0.081, 0.024, 6, (0.0, 0.0, -0.034), "#C9A45C")
    _paint_cyl(bm, 0.081, 0.081, 0.024, 6, (0.0, 0.0, 0.194), "#C9A45C")
    _paint_cyl(bm, 0.026, 0.026, 0.014, 6, (0.0, 0.0, 0.209), "#221E1C")
    _paint_box(bm, (0.010, 0.044, 0.112), (-0.068, -0.016, 0.080), "#B85136", (0.0, 0.0, 0.52))

    # 4 pale bamboo fortune sticks emerging from top slot (tallest tip reaches local z=+0.3275)
    sticks = (
        (0.000, 0.000, 0.268, 0.119, (0.03, -0.04, 0.2), True),
        (-0.010, 0.008, 0.258, 0.104, (-0.14, -0.11, 0.5), True),
        (0.011, -0.007, 0.254, 0.098, (0.14, 0.16, -0.4), False),
        (0.006, 0.010, 0.248, 0.088, (-0.16, 0.13, 0.8), False),
    )
    for sx, sy, sz, slen, srot, red_tip in sticks:
        _paint_box(bm, (0.0075, 0.0075, slen), (sx, sy, sz), "#DFC896", srot)
        if red_tip:
            tip_off = Euler(srot, "XYZ").to_matrix() @ Vector((0.0, 0.0, slen * 0.5 - 0.007))
            tip_c = (sx + tip_off.x, sy + tip_off.y, sz + tip_off.z)
            _paint_box(bm, (0.0085, 0.0085, 0.014), tip_c, "#B85136", srot)

    return _finalize_enamel(bm, "Prop_JP_OmikujiBox", col_jp, location=bpos)


def _build_tatami_and_tea_set(
    bm_cedar: bmesh.types.BMesh,
    bm_enamel: bmesh.types.BMesh,
) -> None:
    # 1. Woven 5-mat tatami grid with dark brocade borders (clears pool curb X<=-7.82,Y<=1.95 & engawa Y<=1.72)
    tatami_z = TATAMI_TOP_Z - 0.0005  # 2.0615 (0.5mm zero-clip reveal beneath furniture at 2.0620)
    # Main North hall brocade base (X in [-8.38, -5.98], Y in [2.00, 3.44]) + 3 large rush mats
    _paint_box(bm_enamel, (2.40, 1.44, 0.020), (PAV_CX, 2.72, FLOOR_Z + 0.011), "#262D35")
    for ci, mx in enumerate((-7.971, -7.180, -6.389)):
        rush_hex = "#C9BE8F" if ci % 2 == 0 else "#BEB282"
        _paint_box(bm_enamel, (0.762, 1.384, 0.0045), (mx, 2.72, tatami_z - 0.00225), rush_hex)
    # South-East alcove brocade base (X in [-7.80, -5.98], Y in [1.74, 1.998]) + 2 transverse rush mats
    _paint_box(bm_enamel, (1.82, 0.258, 0.020), (-6.89, 1.869, FLOOR_Z + 0.011), "#262D35")
    for ci, mx in enumerate((-7.345, -6.435)):
        rush_hex = "#BEB282" if ci % 2 == 0 else "#C9BE8F"
        _paint_box(bm_enamel, (0.876, 0.214, 0.0045), (mx, 1.869, tatami_z - 0.00225), rush_hex)

    # 2. Low cedar chabudai tea table (Z: 2.062 -> 2.342)
    tb_x, tb_y, tb_top = -7.18, 2.48, TATAMI_TOP_Z + 0.280
    ck.add_box(bm_cedar, (0.86, 0.62, 0.036), (tb_x, tb_y, tb_top - 0.018))
    ck.add_box(bm_cedar, (0.74, 0.50, 0.044), (tb_x, tb_y, tb_top - 0.056))
    for lx in (-0.34, 0.34):
        for ly in (-0.22, 0.22):
            ck.add_box(bm_cedar, (0.044, 0.044, 0.236), (tb_x + lx, tb_y + ly, TATAMI_TOP_Z + 0.118))

    # 3. Two zabuton floor cushions (South at (-7.18, 1.98) for Figure #08; West at (-7.88, 2.48))
    zabutons = (
        (-7.18, 1.98, 0.44, 0.36, "#354556"),
        (-7.88, 2.48, 0.36, 0.44, "#9C4A36"),
    )
    for zx, zy, zw, zd, body_hex in zabutons:
        _paint_box(bm_enamel, (zw, zd, 0.026), (zx, zy, TATAMI_TOP_Z + 0.013), body_hex)
        _paint_box(bm_enamel, (zw - 0.045, zd - 0.045, 0.016), (zx, zy, TATAMI_TOP_Z + 0.033), body_hex)

    # 4. Dark ceramic kyusu teapot + 2 matcha teacups on coasters on chabudai tabletop
    tx, ty, tea_z = -7.30, 2.53, tb_top + 0.0005
    _add_lathe_vessel(
        bm_enamel,
        [(0.000, 0.038), (0.030, 0.064), (0.060, 0.050), (0.078, 0.022)],
        6, (tx, ty), tea_z, "#2B2829", band_range=(2, 3, "#232022"),
    )
    _paint_box(bm_enamel, (0.016, 0.016, 0.014), (tx, ty, tea_z + 0.084), "#C9A45C")
    _paint_box(bm_enamel, (0.016, 0.016, 0.074), (tx - 0.066, ty + 0.038, tea_z + 0.044), "#38302E", (0.25, 1.38, -0.52))
    _paint_box(bm_enamel, (0.018, 0.018, 0.052), (tx + 0.060, ty - 0.030, tea_z + 0.048), "#2B2829", (-0.30, -1.10, -0.45))

    for cx, cy in ((-7.00, 2.38), (-7.05, 2.60)):
        _paint_box(bm_enamel, (0.088, 0.088, 0.008), (cx, cy, tea_z + 0.004), "#5A3E2A")
        _add_lathe_vessel(
            bm_enamel,
            [(0.000, 0.024), (0.042, 0.031), (0.048, 0.029)],
            6, (cx, cy), tea_z + 0.0085, "#DDD5C5", top_cap_hex="#587A3E",
        )


def _build_tokonoma_and_sconce(
    bm_cedar: bmesh.types.BMesh,
    bm_bronze: bmesh.types.BMesh,
    bm_enamel: bmesh.types.BMesh,
    bm_emissive: bmesh.types.BMesh,
) -> None:
    # 1. Tokonoma alcove dais, tokobashira posts & transom (Y <= 3.455 clears mid-north post Y=3.465)
    dais_top = TATAMI_TOP_Z + 0.090  # 2.152
    ck.add_box(bm_cedar, (1.28, 0.315, 0.090), (PAV_CX, 3.2975, TATAMI_TOP_Z + 0.045))
    for px in (PAV_CX - 0.598, PAV_CX + 0.598):
        ck.add_box(bm_cedar, (0.060, 0.060, 1.52), (px, 3.416, dais_top + 0.752))
    ck.add_box(bm_cedar, (1.28, 0.074, 0.072), (PAV_CX, 3.421, 3.664))
    # Warm earthen Juraku plaster alcove backing panel (strictly inside frame posts & transom)
    _paint_box(bm_enamel, (1.132, 0.022, 1.472), (PAV_CX, 3.442, dais_top + 0.738), "#DDD4C2")

    # 2. Hanging kakejiku scroll + cast-bronze scroll weights (jikusaki & fuchin)
    sx = -7.24
    _paint_box(bm_enamel, (0.42, 0.012, 0.96), (sx, 3.418, 2.94), "#7B7261")  # silk brocade mount
    _paint_box(bm_enamel, (0.34, 0.010, 0.64), (sx, 3.412, 2.96), "#F0EAD9")  # cream washi center
    _paint_box(bm_enamel, (0.20, 0.006, 0.036), (sx - 0.02, 3.406, 3.04), "#2D2D30", (0.0, 0.22, 0.0))
    _paint_box(bm_enamel, (0.14, 0.006, 0.028), (sx + 0.04, 3.406, 2.92), "#474A4E", (0.0, -0.18, 0.0))
    _paint_box(bm_enamel, (0.026, 0.006, 0.026), (sx + 0.11, 3.406, 2.74), "#B84132")  # red hanko seal
    _paint_box(bm_enamel, (0.44, 0.018, 0.018), (sx, 3.414, 3.425), "#8A5A36")  # top mounting bar
    _paint_cyl(bm_enamel, 0.013, 0.013, 0.428, 6, (sx, 3.414, 2.455), "#8A5A36", (0.0, math.pi * 0.5, 0.0))
    # Bronze scroll end-caps, twin hanging scroll weights & wall hanging pin (0.5mm zero-clip clearance)
    for end_dx in (-0.233, 0.233):
        ck.add_cylinder(bm_bronze, 0.016, 0.016, 0.036, 6, (sx + end_dx, 3.414, 2.455), (0.0, math.pi * 0.5, 0.0))
    for w_dx in (-0.135, 0.135):
        ck.add_box(bm_bronze, (0.018, 0.018, 0.044), (sx + w_dx, 3.404, 2.416))
    ck.add_box(bm_bronze, (0.020, 0.014, 0.020), (sx, 3.421, 3.545))

    # 3. Tiny ceramic ikebana vase & plum-pine sprig on right tokonoma dais
    vx, vy, ik_z = -6.76, 3.28, dais_top + 0.0005
    _paint_box(bm_enamel, (0.18, 0.13, 0.016), (vx, vy, ik_z + 0.008), "#3B2B22")
    _add_lathe_vessel(
        bm_enamel,
        [(0.000, 0.028), (0.048, 0.046), (0.104, 0.020), (0.128, 0.025)],
        6, (vx, vy), ik_z + 0.0165, "#3E5258",
    )
    _paint_box(bm_enamel, (0.010, 0.010, 0.175), (vx - 0.024, vy - 0.008, ik_z + 0.205), "#59402E", (0.12, -0.34, 0.18))
    _paint_box(bm_enamel, (0.038, 0.026, 0.026), (vx - 0.056, vy - 0.020, ik_z + 0.285), "#4E6C48", (0.0, 0.2, 0.4))
    _paint_box(bm_enamel, (0.024, 0.024, 0.024), (vx - 0.012, vy - 0.018, ik_z + 0.245), "#E2B2AE", (0.2, -0.1, 0.3))

    # 4. Warm lantern sconce on East inner wall (X=-5.90, 2mm clear) + tokonoma ceiling graze strip
    sc_x, sc_y, sc_z = -5.966, 2.32, 2.86
    ck.add_box(bm_bronze, (0.012, 0.16, 0.28), (-5.908, sc_y, sc_z))  # bronze backplate (X in [-5.914,-5.902])
    ck.add_box(bm_cedar, (0.102, 0.18, 0.020), (sc_x, sc_y, sc_z + 0.145))  # sconce cap (X_max=-5.915)
    ck.add_box(bm_cedar, (0.102, 0.18, 0.020), (sc_x, sc_y, sc_z - 0.145))  # sconce base
    for sy_off in (-0.082, 0.082):
        ck.add_box(bm_cedar, (0.018, 0.018, 0.266), (sc_x - 0.042, sc_y + sy_off, sc_z))
    ck.add_box(bm_emissive, (0.080, 0.144, 0.256), (sc_x + 0.004, sc_y, sc_z))  # warm washi glow core
    ck.add_box(bm_emissive, (0.86, 0.036, 0.022), (PAV_CX, 3.35, 3.612))  # tokonoma warm graze strip


def _build_rotenburo_tray(bm_cedar: bmesh.types.BMesh, bm_enamel: bmesh.types.BMesh) -> None:
    """Floating hinoki cypress tray with miniature sake flask, cup & towel flush on pool water."""
    tcx, tcy, yaw = -8.50, 0.94, 0.22
    tw, td = 0.38, 0.25
    # Seated flush on POOL_WATER_Z = 2.120m (bottom at 2.1205 -> 0.5mm zero-clip water contact)
    deck_top = POOL_WATER_Z + 0.0265  # 2.1465
    ck.add_box(bm_cedar, (tw, td, 0.026), (tcx, tcy, deck_top - 0.013), (0.0, 0.0, yaw))
    rail_z = deck_top + 0.007  # embeds 2mm into deck & inset 2mm from edges -> 0 coincident verts
    for ly in (-td * 0.5 + 0.011, td * 0.5 - 0.011):
        wx, wy = _local_to_world(tcx, tcy, yaw, 0.0, ly)
        ck.add_box(bm_cedar, (tw - 0.004, 0.018, 0.018), (wx, wy, rail_z), (0.0, 0.0, yaw))
    for lx in (-tw * 0.5 + 0.011, tw * 0.5 - 0.011):
        wx, wy = _local_to_world(tcx, tcy, yaw, lx, 0.0)
        ck.add_box(bm_cedar, (0.018, td - 0.044, 0.018), (wx, wy, rail_z), (0.0, 0.0, yaw))

    prop_z = deck_top + 0.0005
    # Miniature porcelain sake flask (tokkuri) with indigo neck band
    fx, fy = _local_to_world(tcx, tcy, yaw, -0.085, 0.015)
    _add_lathe_vessel(
        bm_enamel,
        [(0.000, 0.022), (0.044, 0.032), (0.080, 0.012), (0.106, 0.016)],
        6, (fx, fy), prop_z, "#EFE9DC", band_range=(2, 3, "#2F475E"),
    )
    # Miniature sake cup (ochoko) with indigo inner rim glaze
    ox, oy = _local_to_world(tcx, tcy, yaw, 0.005, -0.032)
    _add_lathe_vessel(
        bm_enamel,
        [(0.000, 0.013), (0.028, 0.019)],
        6, (ox, oy), prop_z, "#EFE9DC", top_cap_hex="#3A5872",
    )
    # Neatly folded cotton onsen towel (tenugui)
    nx, ny = _local_to_world(tcx, tcy, yaw, 0.092, 0.010)
    _paint_box(bm_enamel, (0.105, 0.145, 0.022), (nx, ny, prop_z + 0.011), "#ECE6D8", (0.0, 0.0, yaw))
    _paint_box(bm_enamel, (0.108, 0.022, 0.0235), (nx, ny, prop_z + 0.0115), "#32485E", (0.0, 0.0, yaw))


def build_jp_interior(contract: dict | None = None) -> list[bpy.types.Object]:
    """Build curated V2 Sendai & Zao Onsen interior, swaying noren, omikuji box & pool tray."""
    if contract is None:
        contract = ck.load_contract()

    col_jp = ck.get_or_create_collection("Col_Landmark_JP")
    col_emissive = ck.get_or_create_collection("Col_Emissive")
    col_pivots = ck.get_or_create_collection("Col_Pivots")

    bm_cedar = bmesh.new()
    bm_bronze = bmesh.new()
    bm_enamel = bmesh.new()
    bm_emissive = bmesh.new()

    created: list[bpy.types.Object] = []
    created.extend(_build_noren_and_rod(contract, col_jp, col_pivots, bm_bronze))
    created.append(_build_omikuji_box(contract, col_jp))

    _build_tatami_and_tea_set(bm_cedar, bm_enamel)
    _build_tokonoma_and_sconce(bm_cedar, bm_bronze, bm_enamel, bm_emissive)
    _build_rotenburo_tray(bm_cedar, bm_enamel)

    created.append(ck.bmesh_to_object(bm_cedar, "JP_Interior_Cedar_Woodwork", "Mat_Cedar_Slat", col_jp, uv_scale=0.8))
    created.append(ck.bmesh_to_object(bm_bronze, "JP_Interior_Bronze_Fittings", "Mat_Bronze_Frame", col_jp, uv_scale=0.8))
    created.append(_finalize_enamel(bm_enamel, "JP_Interior_Enamel_Crafts", col_jp))
    created.append(ck.bmesh_to_object(bm_emissive, "Emissive_JP_TeaRoom_Sconce", "Mat_Emissive_Warm", col_emissive))

    ck.apply_all_transforms(created)
    return created


if __name__ == "__main__":
    import build_east_wing

    bpy.ops.wm.read_factory_settings(use_empty=True)
    contract_data = ck.load_contract()
    build_east_wing.build(contract_data)
    objs = build_jp_interior(contract_data)
    bpy.context.view_layer.update()

    total_tris = 0
    static_meshes = 0
    non_manifold = 0
    degen_faces = 0
    for o in objs:
        if o.type != "MESH":
            continue
        me = o.data
        tris = sum(max(0, len(p.vertices) - 2) for p in me.polygons)
        total_tris += tris
        if o.parent is None:
            static_meshes += 1
        bm_chk = bmesh.new()
        bm_chk.from_mesh(me)
        nm = sum(1 for e in bm_chk.edges if not e.is_manifold)
        dg = sum(1 for f in bm_chk.faces if f.calc_area() < 1e-7)
        bm_chk.free()
        non_manifold += nm
        degen_faces += dg
        print(f"  {o.name}: tris={tris} nm={nm} dg={dg} mat={me.materials[0].name}")

    piv = bpy.data.objects["Pivot_JP_Noren"]
    om = bpy.data.objects["Prop_JP_OmikujiBox"]
    piv_drift = (piv.matrix_world.translation - Vector(DEFAULT_NOREN_BLENDER)).length
    om_drift = (om.matrix_world.translation - Vector(DEFAULT_OMIKUJI_BLENDER)).length
    print(f"[v2_jp_interior] objects={len(objs)} static_meshes={static_meshes} total_tris={total_tris} nm={non_manifold} dg={degen_faces} piv_drift={piv_drift:.6f} om_drift={om_drift:.6f}")
    assert total_tris <= 1400, f"Exceeded 1,400 tri budget: {total_tris}"
    assert static_meshes <= 5, f"Exceeded 5 static mesh budget: {static_meshes}"
    assert non_manifold == 0, f"Non-manifold edges found: {non_manifold}"
    assert degen_faces == 0, f"Degenerate faces found: {degen_faces}"
    assert piv_drift <= 1e-4 and om_drift <= 1e-4
