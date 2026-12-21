"""V4 Wave 2 Builder #7 (`v4-bld-island-craft`): Museum-Grade Island Architectural Craft.

Exposes `build_island_craft(contract=None) -> list[bpy.types.Object]` adding
5 museum-grade architectural craft groups (`<= 2,500` raw tris, `+0` GLB draw
calls via canonical `Arch_V4_Craft_*` in `Col_Props` + `Emissive_V4_Craft` in
`Col_Emissive`):
  1. 2 HK Heritage Emerald-Green Cast-Iron Quay Street Lamps at B(+-1.36, -7.25, 0.752)
  2. Sculpted Bronze Island Relief Map Pedestal at B(+2.32, -6.10, 0.752)
  3. 2 Sunlit Cedar Deck Loungers + Folded Striped Towel at B(+6.85/+7.95, -5.88, 0.962)
  4. IELTS Carved Stone Book-Owl Finial & Corner Parapet Balusters at z = 8.302m
  5. 2 Warm Stone Bridge Lanterns flanking East Skywalk at B(+3.95,+1.55,2.552) & B(+5.60,+1.04,1.652)

Coordinate system: Blender Z-up (`export_yup=True` -> Three.js `(bx, bz, -by)`).
"""
from __future__ import annotations

import math
import sys
from pathlib import Path
from typing import Iterable, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

BLENDER_DIR = Path(__file__).resolve().parent
if str(BLENDER_DIR) not in sys.path:
    sys.path.insert(0, str(BLENDER_DIR))

import common_kit as ck  # noqa: E402

MANAGED_NAMES = (
    "Arch_V4_Craft_Travertine",
    "Arch_V4_Craft_Basalt",
    "Arch_V4_Craft_Cedar",
    "Arch_V4_Craft_Bronze",
    "Arch_V4_Craft_Brass",
    "Arch_V4_Craft_Enamel",
    "Emissive_V4_Craft",
)


def _remove_if_exists(name: str) -> None:
    obj = bpy.data.objects.get(name)
    if obj is not None:
        me = obj.data if obj.type == "MESH" else None
        bpy.data.objects.remove(obj, do_unlink=True)
        if me is not None and me.users == 0:
            bpy.data.meshes.remove(me)


def _paint_faces(bm: bmesh.types.BMesh, faces: Iterable[bmesh.types.BMFace], hex_str: str) -> None:
    layer = bm.loops.layers.float_color.get("Color") or bm.loops.layers.float_color.new("Color")
    rgba = ck.hex_to_linear_rgba(hex_str, 1.0)
    for f in faces:
        for loop in f.loops:
            loop[layer] = rgba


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


def _add_revolved(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    segments: int,
    center: Sequence[float],
    *,
    yaw: float = 0.0,
    scale_xy: tuple[float, float] = (1.0, 1.0),
    rot_mat: Matrix | None = None,
    hex_str: str | None = None,
) -> list[bmesh.types.BMVert]:
    """Revolve `(radius, z_offset)` polyline into a closed watertight solid."""
    org = Vector((float(center[0]), float(center[1]), float(center[2])))
    sx, sy = scale_xy
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, dz in profile_rz:
        ring: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = yaw + math.tau * s / segments
            local = Vector((rad * sx * math.cos(ang), rad * sy * math.sin(ang), dz))
            if rot_mat is not None:
                local = rot_mat @ local
            ring.append(bm.verts.new(org + local))
        rings.append(ring)
    faces = [bm.faces.new(list(reversed(rings[0]))), bm.faces.new(rings[-1])]
    for k in range(len(rings) - 1):
        r0, r1 = rings[k], rings[k + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            faces.append(bm.faces.new((r0[s], r0[sn], r1[sn], r1[s])))
    if hex_str is not None:
        _paint_faces(bm, faces, hex_str)
    return [v for ring in rings for v in ring]


def _add_frustum_box(
    bm: bmesh.types.BMesh,
    bot_xy: tuple[float, float],
    top_xy: tuple[float, float],
    z0: float,
    z1: float,
    center_xy: tuple[float, float],
    yaw: float = 0.0,
) -> list[bmesh.types.BMVert]:
    """Closed 12-tri tapered rectangular frustum centered at `(cx, cy)` from `z0` to `z1`."""
    cx, cy = center_xy
    ca, sa = math.cos(yaw), math.sin(yaw)
    bx, by = 0.5 * bot_xy[0], 0.5 * bot_xy[1]
    tx, ty = 0.5 * top_xy[0], 0.5 * top_xy[1]
    signs = ((-1.0, -1.0), (1.0, -1.0), (1.0, 1.0), (-1.0, 1.0))

    def _pt(lx: float, ly: float, z: float) -> bmesh.types.BMVert:
        return bm.verts.new((cx + lx * ca - ly * sa, cy + lx * sa + ly * ca, z))

    bot = [_pt(sx * bx, sy * by, z0) for sx, sy in signs]
    top = [_pt(sx * tx, sy * ty, z1) for sx, sy in signs]
    bm.faces.new((bot[3], bot[2], bot[1], bot[0]))
    bm.faces.new((top[0], top[1], top[2], top[3]))
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((bot[i], bot[j], top[j], top[i]))
    return bot + top


def _add_oriented_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    center: Vector,
    rot_mat: Matrix,
) -> list[bmesh.types.BMVert]:
    """Append a closed box using an exact 3x3 rotation matrix."""
    mat = (
        Matrix.Translation(center)
        @ rot_mat.to_4x4()
        @ Matrix.Diagonal(Vector((float(size[0]), float(size[1]), float(size[2]), 1.0)))
    )
    return bmesh.ops.create_cube(bm, size=1.0, matrix=mat)["verts"]


def _add_strut_box(
    bm: bmesh.types.BMesh,
    p0: Sequence[float],
    p1: Sequence[float],
    width: float,
    thickness: float,
) -> list[bmesh.types.BMVert]:
    """Closed 12-tri rectangular strut from p0 to p1."""
    v0, v1 = Vector(p0), Vector(p1)
    delta = v1 - v0
    length = delta.length
    if length < 1e-5:
        return []
    z_axis = delta / length
    ref = Vector((0.0, 1.0, 0.0)) if abs(z_axis.x) > 0.85 else Vector((1.0, 0.0, 0.0))
    x_axis = ref.cross(z_axis).normalized()
    y_axis = z_axis.cross(x_axis).normalized()
    rot = Matrix((
        (x_axis.x, y_axis.x, z_axis.x, 0.0),
        (x_axis.y, y_axis.y, z_axis.y, 0.0),
        (x_axis.z, y_axis.z, z_axis.z, 0.0),
        (0.0, 0.0, 0.0, 1.0),
    ))
    mat = Matrix.Translation((v0 + v1) * 0.5) @ rot @ Matrix.Diagonal((width, thickness, length, 1.0))
    return bmesh.ops.create_cube(bm, size=1.0, matrix=mat)["verts"]


def _build_quay_lamps(
    bm_enamel: bmesh.types.BMesh,
    bm_brass: bmesh.types.BMesh,
    bm_emissive: bmesh.types.BMesh,
) -> None:
    """1. 2 HK Heritage Emerald-Green Cast-Iron Quay Street Lamps at B(+-1.36, -7.25, 0.752)."""
    z0 = 0.752
    shaft_profile = (
        (0.095, 0.000),
        (0.095, 0.050),
        (0.070, 0.078),
        (0.058, 0.240),
        (0.032, 0.295),
        (0.024, 1.325),
        (0.044, 1.362),
    )
    for lx in (-1.36, 1.36):
        ly = -7.25
        _add_revolved(bm_enamel, shaft_profile, 8, (lx, ly, z0), yaw=math.radians(22.5), hex_str="#1D5B44")
        for sgn in (-1.0, 1.0):
            _add_enamel_box(bm_enamel, (0.082, 0.018, 0.018), (lx + sgn * 0.068, ly, 1.980), "#164734")
        _add_revolved(bm_enamel, ((0.034, 2.116), (0.056, 2.148)), 6, (lx, ly, 0.0), hex_str="#164734")
        _add_revolved(bm_brass, ((0.064, 2.150), (0.064, 2.166)), 6, (lx, ly, 0.0))
        _add_revolved(bm_emissive, ((0.044, 2.170), (0.075, 2.248), (0.048, 2.326)), 8, (lx, ly, 0.0))
        _add_revolved(bm_brass, ((0.082, 2.332), (0.062, 2.364), (0.018, 2.396), (0.005, 2.432)), 6, (lx, ly, 0.0))


def _build_relief_map_pedestal(
    bm_basalt: bmesh.types.BMesh,
    bm_bronze: bmesh.types.BMesh,
    bm_brass: bmesh.types.BMesh,
) -> None:
    """2. Sculpted Bronze Island Relief Map Pedestal at B(+2.32, -6.10, 0.752), yaw=-0.35 rad."""
    px, py, z0 = 2.32, -6.10, 0.752
    yaw = -0.35
    tilt = math.radians(28.0)
    rot_yaw = Matrix.Rotation(yaw, 3, "Z")
    rot_bez = rot_yaw @ Matrix.Rotation(tilt, 3, "X")

    # Stepped volcanic basalt plinth (z = 0.752..0.880)
    ck.add_box(bm_basalt, (0.460, 0.360, 0.052), (px, py, z0 + 0.026), (0.0, 0.0, yaw))
    ck.add_box(bm_basalt, (0.380, 0.290, 0.048), (px, py, z0 + 0.078), (0.0, 0.0, yaw))
    ck.add_box(bm_basalt, (0.260, 0.200, 0.024), (px, py, z0 + 0.116), (0.0, 0.0, yaw))

    # Tapered bronze pedestal shaft, neck collar & mounting cradle (z = 0.882..1.238)
    _add_frustum_box(bm_bronze, (0.210, 0.150), (0.150, 0.110), 0.882, 1.200, (px, py), yaw=yaw)
    ck.add_box(bm_bronze, (0.180, 0.130, 0.022), (px, py, 1.213), (0.0, 0.0, yaw))
    ck.add_box(bm_bronze, (0.130, 0.090, 0.012), (px, py, 1.232), (0.0, 0.0, yaw))

    # 28-deg angled bronze bezel frame (z_top <= 1.382m)
    bez_c = Vector((px, py, 1.278))

    def _to_world(lx: float, ly: float, lz: float) -> Vector:
        return bez_c + rot_bez @ Vector((lx, ly, lz))

    _add_oriented_box(bm_bronze, (0.440, 0.340, 0.018), bez_c, rot_bez)
    for sy in (-0.160, 0.160):
        _add_oriented_box(bm_bronze, (0.440, 0.020, 0.016), _to_world(0.0, sy, 0.019), rot_bez)
    for sx in (-0.210, 0.210):
        _add_oriented_box(bm_bronze, (0.020, 0.296, 0.016), _to_world(sx, 0.0, 0.019), rot_bez)

    # Miniature brass sea plate, 3-lobe island relief topography, 6 landmark blocks & compass rosettes
    _add_oriented_box(bm_brass, (0.388, 0.288, 0.005), _to_world(0.0, 0.0, 0.0135), rot_bez)
    _add_revolved(bm_brass, ((1.0, 0.000), (0.94, 0.008)), 8, _to_world(0.0, 0.0, 0.0175), scale_xy=(0.095, 0.084), rot_mat=rot_bez)
    _add_revolved(bm_brass, ((1.0, 0.000), (0.92, 0.008)), 6, _to_world(0.002, 0.006, 0.0270), scale_xy=(0.052, 0.042), rot_mat=rot_bez)
    _add_revolved(bm_brass, ((1.0, 0.000), (0.92, 0.008)), 6, _to_world(-0.130, 0.022, 0.0175), scale_xy=(0.030, 0.028), rot_mat=rot_bez)
    _add_oriented_box(bm_brass, (0.034, 0.038, 0.007), _to_world(0.0, -0.108, 0.0210), rot_bez)

    landmarks = (
        ((0.026, 0.020, 0.014), (0.004, -0.002, 0.0435)),   # HQ
        ((0.015, 0.015, 0.030), (-0.024, 0.026, 0.0515)),   # IELTS Campanile
        ((0.022, 0.018, 0.012), (-0.130, 0.022, 0.0330)),   # JP Onsen
        ((0.024, 0.015, 0.012), (0.072, 0.026, 0.0330)),    # 1TP Viaduct
        ((0.022, 0.016, 0.011), (0.062, -0.044, 0.0325)),   # Workout Studio
        ((0.020, 0.016, 0.011), (-0.056, -0.044, 0.0325)),  # Pills Apothecary
    )
    for lsize, lpos in landmarks:
        _add_oriented_box(bm_brass, lsize, _to_world(*lpos), rot_bez)
    for rx, ry in ((0.155, 0.105), (-0.155, -0.105)):
        _add_revolved(bm_brass, ((0.020, 0.000), (0.014, 0.005)), 4, _to_world(rx, ry, 0.0175), yaw=math.radians(45.0), rot_mat=rot_bez)


def _build_deck_loungers(
    bm_cedar: bmesh.types.BMesh,
    bm_bronze: bmesh.types.BMesh,
    bm_enamel: bmesh.types.BMesh,
) -> None:
    """3. 2 Sunlit Cedar Deck Loungers + Folded Striped Towel on Workout Waterfront Deck."""
    cy, z0 = -5.88, 0.962
    back_deg = math.radians(30.0)
    ca, sa = math.cos(back_deg), math.sin(back_deg)

    for cx, outer_dir in ((6.85, -1.0), (7.95, 1.0)):
        for dx in (-0.280, 0.280):
            ck.add_box(bm_bronze, (0.024, 0.270, 0.077), (cx + dx, cy, z0 + 0.0385))
        for dy in (-0.128, 0.128):
            ck.add_box(bm_bronze, (0.750, 0.018, 0.020), (cx, cy + dy, z0 + 0.089))

        # 6 flat sunlit cedar deck slats (z = 1.063..1.076 -> +2mm below towel at 1.078)
        for k in range(6):
            dx = -outer_dir * 0.352 + outer_dir * k * 0.084
            ck.add_box(bm_cedar, (0.064, 0.272, 0.013), (cx + dx, cy, 1.0695))

        # 4 tilted 30-deg outer cedar backrest slats + bronze spine & support strut
        hinge = Vector((cx + outer_dir * 0.130, cy, 1.0695))
        u_back = Vector((outer_dir * ca, 0.0, sa))
        n_back = Vector((-outer_dir * sa, 0.0, ca))
        rot_y = -outer_dir * back_deg
        for k in range(4):
            s = 0.044 + k * 0.070
            ck.add_box(bm_cedar, (0.056, 0.272, 0.013), hinge + u_back * s, (0.0, rot_y, 0.0))
        ck.add_box(bm_bronze, (0.240, 0.024, 0.014), hinge + u_back * 0.148 - n_back * 0.016, (0.0, rot_y, 0.0))
        p_foot = (cx + outer_dir * 0.340, cy, 1.063)
        p_head = hinge + u_back * 0.195 - n_back * 0.026
        _add_strut_box(bm_bronze, p_foot, p_head, 0.016, 0.016)

    # Folded navy/ivory/ochre striped beach towel resting +2mm atop Lounger #1 at B(+6.96, -5.88, 1.078)
    stripes = (
        (-0.088, "#28405C"),
        (-0.044, "#F2EAD8"),
        (0.000, "#C48B36"),
        (0.044, "#F2EAD8"),
        (0.088, "#28405C"),
    )
    for dx, hex_c in stripes:
        _add_enamel_box(bm_enamel, (0.042, 0.236, 0.024), (6.96 + dx, cy, 1.090), hex_c)
    _add_enamel_box(bm_enamel, (0.092, 0.232, 0.012), (7.01, cy, 1.110), "#F2EAD8")


def _build_ielts_rooftop_craft(
    bm_trav: bmesh.types.BMesh,
    bm_brass: bmesh.types.BMesh,
) -> None:
    """4. IELTS Carved Stone Book-Owl Finial & Corner Parapet Balusters at z = 8.302m."""
    z0 = 8.302
    bx, by = -3.80, 5.12

    # A. Carved Stone Book-Owl Finial on South parapet B(-3.80, +5.12, 8.302), h = 0.40m (z = 8.302..8.702)
    ck.add_box(bm_trav, (0.240, 0.220, 0.028), (bx, by, z0 + 0.014))
    r_lo = Matrix.Rotation(0.06, 3, "Z")
    _add_oriented_box(bm_trav, (0.210, 0.180, 0.046), Vector((bx, by, 8.355)), r_lo)
    _add_oriented_box(bm_trav, (0.016, 0.176, 0.042), Vector((bx, by, 8.355)) + r_lo @ Vector((-0.116, 0.0, 0.0)), r_lo)
    r_hi = Matrix.Rotation(-0.09, 3, "Z")
    _add_oriented_box(bm_trav, (0.184, 0.158, 0.044), Vector((bx, by, 8.402)), r_hi)
    _add_oriented_box(bm_trav, (0.016, 0.154, 0.040), Vector((bx, by, 8.402)) + r_hi @ Vector((0.103, 0.0, 0.0)), r_hi)

    # Sculpted stone owl torso, head, folded wings, ear tufts & hooked beak facing South (-Y)
    _add_revolved(bm_trav, ((0.048, 8.426), (0.066, 8.485), (0.064, 8.565), (0.044, 8.608)), 8, (bx, by, 0.0))
    _add_revolved(bm_trav, ((0.040, 8.610), (0.052, 8.644), (0.042, 8.678)), 8, (bx, by, 0.0))
    for sgn in (-1.0, 1.0):
        ck.add_box(bm_trav, (0.016, 0.076, 0.116), (bx + sgn * 0.083, by + 0.008, 8.516), (0.0, -sgn * 0.12, sgn * 0.10))
        _add_revolved(bm_trav, ((0.013, 8.680), (0.004, 8.702)), 4, (bx + sgn * 0.030, by - 0.008, 0.0), yaw=math.radians(45.0))
    ck.add_box(bm_trav, (0.016, 0.018, 0.022), (bx, by - 0.067, 8.642), (math.radians(-22.0), 0.0, 0.0))

    # Brass book clasps & South scholarly crest medallion (+3mm clear of travertine)
    ck.add_box(bm_brass, (0.020, 0.008, 0.034), (bx + 0.036, by - 0.098, 8.355), (0.0, 0.0, 0.06))
    ck.add_box(bm_brass, (0.018, 0.008, 0.032), (bx - 0.030, by - 0.090, 8.402), (0.0, 0.0, -0.09))
    ck.add_cylinder(bm_brass, 0.013, 0.013, 0.008, 6, (bx, 5.003, 8.316), (math.radians(90.0), 0.0, 0.0))

    # B. 5 square carved corner newel piers (low SE z_top=8.572m clears Telescope tube & tripod feet)
    newels = (
        (-5.13, 7.73, 8.652),  # NW
        (-2.47, 7.73, 8.652),  # NE
        (-5.13, 5.48, 8.652),  # SW-North (+0.176m north of SW Bench)
        (-2.47, 5.76, 8.652),  # SE-North (+0.108m north of Telescope sweep)
        (-2.47, 5.06, 8.572),  # Low SE corner pier
    )
    for nx, ny, z_top in newels:
        shaft_h = (z_top - 0.038) - z0
        ck.add_box(bm_trav, (0.114, 0.114, shaft_h), (nx, ny, z0 + 0.5 * shaft_h))
        ck.add_box(bm_trav, (0.130, 0.130, 0.036), (nx, ny, z_top - 0.018))

    # Turned stone balusters, bottom curbs & top coping rails (North, West, East; South kept open)
    bal_prof = ((0.024, 8.344), (0.034, 8.466), (0.022, 8.588))
    # North run X[-5.06,-2.54], Y=+7.73
    ck.add_box(bm_trav, (2.52, 0.088, 0.040), (-3.80, 7.73, 8.322))
    ck.add_box(bm_trav, (2.52, 0.106, 0.040), (-3.80, 7.73, 8.610))
    for k in range(5):
        _add_revolved(bm_trav, bal_prof, 4, (-5.05 + (k + 1) * (2.50 / 6.0), 7.73, 0.0), yaw=math.radians(45.0))
    # West run X=-5.13, Y[+5.55,+7.66]
    ck.add_box(bm_trav, (0.088, 2.11, 0.040), (-5.13, 6.605, 8.322))
    ck.add_box(bm_trav, (0.106, 2.11, 0.040), (-5.13, 6.605, 8.610))
    for k in range(4):
        _add_revolved(bm_trav, bal_prof, 4, (-5.13, 5.56 + (k + 1) * (2.09 / 5.0), 0.0), yaw=math.radians(45.0))
    # East run X=-2.47, Y[+5.83,+7.66]
    ck.add_box(bm_trav, (0.088, 1.83, 0.040), (-2.47, 6.745, 8.322))
    ck.add_box(bm_trav, (0.106, 1.83, 0.040), (-2.47, 6.745, 8.610))
    for k in range(3):
        _add_revolved(bm_trav, bal_prof, 4, (-2.47, 5.84 + (k + 1) * (1.81 / 4.0), 0.0), yaw=math.radians(45.0))


def _build_skywalk_lanterns(
    bm_basalt: bmesh.types.BMesh,
    bm_emissive: bmesh.types.BMesh,
) -> None:
    """5. 2 Warm Stone Bridge Lanterns flanking East Skywalk Abutments (h = 0.58m)."""
    for lx, ly, z0 in ((3.95, 1.55, 2.552), (5.60, 1.04, 1.652)):
        ck.add_box(bm_basalt, (0.200, 0.200, 0.048), (lx, ly, z0 + 0.024))
        ck.add_box(bm_basalt, (0.168, 0.168, 0.068), (lx, ly, z0 + 0.084))
        ck.add_box(bm_basalt, (0.118, 0.118, 0.130), (lx, ly, z0 + 0.185))
        ck.add_box(bm_basalt, (0.180, 0.180, 0.028), (lx, ly, z0 + 0.266))
        for dx in (-0.064, 0.064):
            for dy in (-0.064, 0.064):
                ck.add_box(bm_basalt, (0.022, 0.022, 0.166), (lx + dx, ly + dy, z0 + 0.365))
        ck.add_box(bm_basalt, (0.228, 0.228, 0.024), (lx, ly, z0 + 0.462))
        _add_frustum_box(bm_basalt, (0.214, 0.214), (0.044, 0.044), z0 + 0.476, z0 + 0.556, (lx, ly))
        ck.add_box(bm_basalt, (0.036, 0.036, 0.022), (lx, ly, z0 + 0.569))
        _add_revolved(bm_emissive, ((0.042, z0 + 0.288), (0.042, z0 + 0.442)), 6, (lx, ly, 0.0))


def build_island_craft(contract: dict | None = None) -> list[bpy.types.Object]:
    """Build all 5 V4 architectural craft groups grouped strictly by canonical material (+0 draw calls)."""
    _ = contract
    for name in MANAGED_NAMES:
        _remove_if_exists(name)

    col_props = ck.get_or_create_collection("Col_Props")
    col_emissive = ck.get_or_create_collection("Col_Emissive")

    bm_trav = bmesh.new()
    bm_basalt = bmesh.new()
    bm_cedar = bmesh.new()
    bm_bronze = bmesh.new()
    bm_brass = bmesh.new()
    bm_enamel = bmesh.new()
    bm_emissive = bmesh.new()

    _build_quay_lamps(bm_enamel, bm_brass, bm_emissive)
    _build_relief_map_pedestal(bm_basalt, bm_bronze, bm_brass)
    _build_deck_loungers(bm_cedar, bm_bronze, bm_enamel)
    _build_ielts_rooftop_craft(bm_trav, bm_brass)
    _build_skywalk_lanterns(bm_basalt, bm_emissive)

    created: list[bpy.types.Object] = [
        ck.bmesh_to_object(bm_trav, "Arch_V4_Craft_Travertine", "Mat_Travertine_Wall", col_props, uv_scale=0.75),
        ck.bmesh_to_object(bm_basalt, "Arch_V4_Craft_Basalt", "Mat_Basalt_Plinth", col_props, uv_scale=0.80),
        ck.bmesh_to_object(bm_cedar, "Arch_V4_Craft_Cedar", "Mat_Cedar_Slat", col_props, uv_scale=0.85),
        ck.bmesh_to_object(bm_bronze, "Arch_V4_Craft_Bronze", "Mat_Bronze_Frame", col_props, uv_scale=0.85),
        ck.bmesh_to_object(bm_brass, "Arch_V4_Craft_Brass", "Mat_Brass_Warm", col_props, uv_scale=1.00),
    ]
    enamel_obj = ck.bmesh_to_object(bm_enamel, "Arch_V4_Craft_Enamel", "Mat_Miniature_Enamel", col_props, uv_scale=0.95)
    if enamel_obj.data.color_attributes and "Color" in enamel_obj.data.color_attributes:
        idx = enamel_obj.data.color_attributes.find("Color")
        enamel_obj.data.color_attributes.active_color = enamel_obj.data.color_attributes["Color"]
        enamel_obj.data.color_attributes.active_color_index = idx
        enamel_obj.data.color_attributes.render_color_index = idx
    created.append(enamel_obj)
    created.append(ck.bmesh_to_object(bm_emissive, "Emissive_V4_Craft", "Mat_Emissive_Warm", col_emissive, uv_scale=1.00))

    ck.apply_all_transforms(created)
    return created


build = build_island_craft


def _make_bvh(obj: bpy.types.Object) -> "BVHTree":
    from mathutils.bvhtree import BVHTree

    verts = [obj.matrix_world @ v.co for v in obj.data.vertices]
    polys = [tuple(p.vertices) for p in obj.data.polygons]
    return BVHTree.FromPolygons(verts, polys, all_triangles=False)


def _verify_in_full_scene() -> None:
    """Self-test against ALL 17 existing island builders: budget, manifold, enamel, grounding & 0 BVH overlaps."""
    import build_east_wing, build_foliage_props, build_hq_hub, build_terrain, build_west_wing
    import v2_codex_props, v2_creatures, v2_figures, v2_hq_interior, v2_ielts_interior
    import v2_jp_interior, v2_maritime, v2_traffic, v2_west_interior
    import v3_arch_jewels, v3_coastal_flora, v3_harbor_story

    bpy.ops.wm.read_factory_settings(use_empty=True)
    contract = ck.load_contract()
    for fn in (
        build_terrain.build, build_hq_hub.build, build_east_wing.build, build_west_wing.build,
        build_foliage_props.build, v2_hq_interior.build_hq_interior, v2_jp_interior.build_jp_interior,
        v2_ielts_interior.build_ielts_interior, v2_west_interior.build_west_interior,
        v2_maritime.build_maritime, v2_traffic.build_traffic, v2_creatures.build_shoreline_wildlife_props,
        v2_figures.build_figures, v2_codex_props.build_codex_props,
        v3_harbor_story.build_harbor_story, v3_arch_jewels.build_arch_jewels, v3_coastal_flora.build_coastal_flora,
    ):
        fn(contract)

    existing_meshes = [o for o in bpy.data.objects if o.type == "MESH" and o.data and len(o.data.polygons) > 0]
    created = build_island_craft(contract)
    bpy.context.view_layer.update()

    assert tuple(o.name for o in created) == MANAGED_NAMES, f"Unexpected names: {[o.name for o in created]}"
    total_tris, nm_total, dg_total, unpainted = 0, 0, 0, 0
    for obj in created:
        me = obj.data
        me.calc_loop_triangles()
        tris = len(me.loop_triangles)
        total_tris += tris
        assert tris > 0, f"Empty mesh: {obj.name}"
        assert me.uv_layers and me.uv_layers[0].name == "UVMap", f"Missing UVMap on {obj.name}"
        bm = bmesh.new()
        bm.from_mesh(me)
        nm = sum(1 for e in bm.edges if not e.is_manifold)
        dg = sum(1 for f in bm.faces if f.calc_area() < 1e-7)
        bm.free()
        nm_total += nm
        dg_total += dg
        mat_name = me.materials[0].name
        if mat_name == "Mat_Miniature_Enamel":
            ca = me.color_attributes["Color"]
            assert me.color_attributes.active_color == ca
            unpainted += sum(1 for d in ca.data if d.color[3] < 0.99 or (d.color[0] + d.color[1] + d.color[2]) <= 0.004)
        print(f"  [mesh] {obj.name:<28} mat={mat_name:<22} tris={tris:4d} nm={nm} dg={dg}")

    new_bvhs = [(o.name, _make_bvh(o)) for o in created]
    overlaps: list[tuple[str, str, int]] = []
    for i, (n1, b1) in enumerate(new_bvhs):
        for n2, b2 in new_bvhs[i + 1 :]:
            ov = b1.overlap(b2)
            if ov:
                overlaps.append((n1, n2, len(ov)))
    for ex in existing_meshes:
        eb = _make_bvh(ex)
        for nname, nb in new_bvhs:
            ov = nb.overlap(eb)
            if ov:
                overlaps.append((nname, ex.name, len(ov)))

    # Animated sweeps: Telescope +-0.52 rad, Guitar +-0.08 rad, CameraTripod +-0.22 rad, Compass 360 deg
    sweep_specs = (
        ("Pivot_IELTS_Telescope", "z", -0.52, 0.52, 21),
        ("Pivot_Workout_Guitar", "x", -0.08, 0.08, 9),
        ("Pivot_Workout_Guitar", "y", -0.08, 0.08, 9),
        ("Pivot_1TP_CameraTripod", "z", -0.22, 0.22, 9),
        ("Pivot_Plaza_CompassNeedle", "z", 0.0, math.tau, 12),
    )
    for pname, axis, a0, a1, steps in sweep_specs:
        piv = bpy.data.objects[pname]
        r0 = piv.rotation_euler.copy()
        kids = [c for c in piv.children if c.type == "MESH"]
        for k in range(steps):
            ang = a0 + (a1 - a0) * (k / max(1, steps - 1))
            rot = Euler((ang if axis == "x" else 0.0, ang if axis == "y" else 0.0, ang if axis == "z" else 0.0), "XYZ")
            piv.rotation_euler = rot
            bpy.context.view_layer.update()
            for ch in kids:
                cb = _make_bvh(ch)
                for nname, nb in new_bvhs:
                    if nb.overlap(cb):
                        overlaps.append((nname, f"{ch.name}@{axis}={ang:+.2f}", 1))
        piv.rotation_euler = r0

    for rname in ("Pivot_Roof_HQ_Cutaway", "Pivot_Roof_Workout_Cutaway"):
        rp = bpy.data.objects[rname]
        rl0 = rp.location.copy()
        for frac in (0.35, 1.0):
            rp.location = rl0 + Vector((0.0, 0.0, 3.6 * frac))
            bpy.context.view_layer.update()
            for ch in (c for c in rp.children if c.type == "MESH"):
                cb = _make_bvh(ch)
                for nname, nb in new_bvhs:
                    if nb.overlap(cb):
                        overlaps.append((nname, f"{ch.name}@cut={frac:.2f}", 1))
        rp.location = rl0

    ground_probes = (
        ("Lamp_W", (-1.36, -7.25), 0.752, "Plinth_Tier_Pavers"),
        ("Lamp_E", (1.36, -7.25), 0.752, "Plinth_Tier_Pavers"),
        ("ReliefMap", (2.32, -6.10), 0.752, "Plinth_Tier_Pavers"),
        ("Lounger_1", (6.85, -5.88), 0.962, "Landmark_Workout_OakDeck"),
        ("Lounger_2", (7.95, -5.88), 0.962, "Landmark_Workout_OakDeck"),
        ("Towel_L1", (6.96, -5.88), 1.078, "Arch_V4_Craft_Cedar"),
        ("BookOwl", (-3.80, 5.12), 8.302, "IELTS_Travertine_Campanile"),
        ("Newel_NW", (-5.13, 7.73), 8.302, "IELTS_Travertine_Campanile"),
        ("Newel_NE", (-2.47, 7.73), 8.302, "IELTS_Travertine_Campanile"),
        ("Newel_SWN", (-5.13, 5.48), 8.302, "IELTS_Travertine_Campanile"),
        ("Newel_SEN", (-2.47, 5.76), 8.302, "IELTS_Travertine_Campanile"),
        ("Newel_SE", (-2.47, 5.06), 8.302, "IELTS_Travertine_Campanile"),
        ("Lantern_NW", (3.95, 1.55), 2.552, "Plinth_Tier_Pavers"),
        ("Lantern_SE", (5.60, 1.04), 1.652, "Plinth_Tier_Pavers"),
    )
    max_gap = 0.0
    for label, (gx, gy), z_base, supp_name in ground_probes:
        sbvh = _make_bvh(bpy.data.objects[supp_name])
        hit, *_ = sbvh.ray_cast(Vector((gx, gy, z_base + 0.30)), Vector((0.0, 0.0, -1.0)))
        assert hit is not None, f"Ground raycast missed {supp_name} for {label}"
        gap = abs(z_base - hit.z)
        max_gap = max(max_gap, gap)
        assert gap <= 0.005, f"Grounding gap > 5mm for {label}: {gap:.4f}m"

    trav_obj = bpy.data.objects["Arch_V4_Craft_Travertine"]
    max_ielts_z = max((trav_obj.matrix_world @ v.co).z for v in trav_obj.data.vertices)
    print(
        f"[v4_island_craft] tris={total_tris}/2500 nm={nm_total} dg={dg_total} unpainted={unpainted} "
        f"ielts_z_max={max_ielts_z:.3f}m max_gap={max_gap*1000:.1f}mm overlaps={len(overlaps)}"
    )
    for a, b, cnt in overlaps[:12]:
        print(f"  [OVERLAP] {a} <-> {b} ({cnt})")
    assert total_tris <= 2500, f"Exceeded 2,500 tri cap: {total_tris}"
    assert nm_total == 0 and dg_total == 0 and unpainted == 0
    assert max_ielts_z <= 8.705, f"IELTS Book-Owl exceeded z=8.702m: {max_ielts_z:.4f}m"
    assert not overlaps, f"Found BVH overlaps: {overlaps[:5]}"
    print("[v4_island_craft] PASS — 0 overlaps across all 17 builders, sweeps & grounded anchors!")


if __name__ == "__main__":
    _verify_in_full_scene()
