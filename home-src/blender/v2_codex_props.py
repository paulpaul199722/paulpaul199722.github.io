"""Wave 3 Builder #15 (`v2-bld-codex-props`): 4 Outdoor Bespoke Codex Discovery Props.

Builds the 4 outdoor bespoke Codex discovery prop assemblies in `Col_Props`, matching
`home-src/world_contract.json` Blender coordinates to 0.000m precision:
  1. `Pivot_Jetty_HarborBell`    @ (-1.05, -9.95, 1.48) — Star Ferry ship's bell & gantry
  2. `Pivot_Plaza_CompassNeedle` @ ( 0.00, -7.25, 0.78) — South Plaza inlaid compass rose
  3. `Pivot_1TP_CameraTripod`    @ ( 5.45,  0.05, 2.42) — Vintage twin-lens camera & tripod
  4. `Pivot_Workout_Guitar`      @ ( 5.02, -5.90, 1.38) — Acoustic dreadnought & A-frame stand

Exposes `build_codex_props(contract=None) -> list[bpy.types.Object]`.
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
    "Prop_Codex_Bronze",
    "Prop_Codex_Brass",
    "Prop_Codex_Enamel",
    "Pivot_Jetty_HarborBell",
    "Pivot_Jetty_HarborBell_Bell",
    "Pivot_Plaza_CompassNeedle",
    "Pivot_Plaza_CompassNeedle_Needle",
    "Pivot_1TP_CameraTripod",
    "Pivot_1TP_CameraTripod_Camera",
    "Pivot_Workout_Guitar",
    "Pivot_Workout_Guitar_Guitar",
)


def _remove_if_exists(name: str) -> None:
    obj = bpy.data.objects.get(name)
    if obj is not None:
        mesh = obj.data if obj.type == "MESH" else None
        bpy.data.objects.remove(obj, do_unlink=True)
        if mesh is not None and mesh.users == 0:
            bpy.data.meshes.remove(mesh)


def _pivot_spec(contract: dict, name: str, default_bpos: tuple[float, float, float]) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    for entry in contract.get("ambientPivots", []):
        if entry.get("name") == name:
            bp = tuple(float(v) for v in entry["blenderPos"])
            tp = tuple(float(v) for v in entry["threePos"])
            return bp, tp
    return default_bpos, ck.blender_to_three(default_bpos)


def _attach_to_pivot(obj: bpy.types.Object, pivot: bpy.types.Object) -> bpy.types.Object:
    obj.parent = pivot
    obj.matrix_parent_inverse = Matrix.Identity(4)
    obj.location = Vector((0.0, 0.0, 0.0))
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    obj.scale = Vector((1.0, 1.0, 1.0))
    return obj


def _finalize_enamel(bm: bmesh.types.BMesh, name: str, col: bpy.types.Collection, smooth: bool = False) -> bpy.types.Object:
    obj = ck.bmesh_to_object(bm, name, "Mat_Miniature_Enamel", col, uv_scale=0.8, bevel_width=0.0, smooth=smooth)
    me = obj.data
    if me.color_attributes and "Color" in me.color_attributes:
        me.color_attributes.active_color = me.color_attributes["Color"]
    return obj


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


def _add_strut_box(
    bm: bmesh.types.BMesh,
    p0: Sequence[float],
    p1: Sequence[float],
    width: float,
    thickness: float,
) -> list[bmesh.types.BMVert]:
    """Append a closed 12-tri rectangular strut from p0 to p1."""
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


def _add_pyramid(
    bm: bmesh.types.BMesh,
    center_xy: tuple[float, float],
    z_base: float,
    half_x: float,
    half_y: float,
    height: float,
) -> list[bmesh.types.BMVert]:
    cx, cy = center_xy
    v0 = bm.verts.new((cx - half_x, cy - half_y, z_base))
    v1 = bm.verts.new((cx + half_x, cy - half_y, z_base))
    v2 = bm.verts.new((cx + half_x, cy + half_y, z_base))
    v3 = bm.verts.new((cx - half_x, cy + half_y, z_base))
    vt = bm.verts.new((cx, cy, z_base + height))
    bm.faces.new((v3, v2, v1, v0))
    bm.faces.new((v0, v1, vt))
    bm.faces.new((v1, v2, vt))
    bm.faces.new((v2, v3, vt))
    bm.faces.new((v3, v0, vt))
    return [v0, v1, v2, v3, vt]


def _add_octahedron(
    bm: bmesh.types.BMesh,
    center: Sequence[float],
    rx: float,
    ry: float,
    rz: float,
) -> list[bmesh.types.BMVert]:
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])
    vp = bm.verts.new((cx + rx, cy, cz))
    vn = bm.verts.new((cx - rx, cy, cz))
    vq = bm.verts.new((cx, cy + ry, cz))
    vm = bm.verts.new((cx, cy - ry, cz))
    vt = bm.verts.new((cx, cy, cz + rz))
    vb = bm.verts.new((cx, cy, cz - rz))
    for a, b in ((vp, vq), (vq, vn), (vn, vm), (vm, vp)):
        bm.faces.new((a, b, vt))
        bm.faces.new((b, a, vb))
    return [vp, vn, vq, vm, vt, vb]


def _add_tri_prism_z(
    bm: bmesh.types.BMesh,
    pts_xy: Sequence[tuple[float, float]],
    z0: float,
    z1: float,
) -> list[bmesh.types.BMVert]:
    bot = [bm.verts.new((x, y, z0)) for x, y in pts_xy]
    top = [bm.verts.new((x, y, z1)) for x, y in pts_xy]
    bm.faces.new(tuple(reversed(bot)))
    bm.faces.new(tuple(top))
    for i in range(3):
        j = (i + 1) % 3
        bm.faces.new((bot[i], bot[j], top[j], top[i]))
    return bot + top


def _add_bevel_ring(
    bm: bmesh.types.BMesh,
    center_xy: tuple[float, float],
    r_in: float,
    r_out: float,
    z0: float,
    z1: float,
    segments: int = 12,
) -> list[bmesh.types.BMVert]:
    """Append a closed 3-face triangular-section beveled hollow ring."""
    cx, cy = center_xy
    r_mid = 0.5 * (r_in + r_out)
    v_in, v_out, v_top = [], [], []
    for i in range(segments):
        ang = math.tau * i / segments
        ca, sa = math.cos(ang), math.sin(ang)
        v_in.append(bm.verts.new((cx + r_in * ca, cy + r_in * sa, z0)))
        v_out.append(bm.verts.new((cx + r_out * ca, cy + r_out * sa, z0)))
        v_top.append(bm.verts.new((cx + r_mid * ca, cy + r_mid * sa, z1)))
    for i in range(segments):
        j = (i + 1) % segments
        bm.faces.new((v_out[i], v_in[i], v_in[j], v_out[j]))
        bm.faces.new((v_out[i], v_out[j], v_top[j], v_top[i]))
        bm.faces.new((v_top[i], v_top[j], v_in[j], v_in[i]))
    return v_in + v_out + v_top


def _add_revolved_solid(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    segments: int,
    center: Sequence[float] = (0.0, 0.0, 0.0),
) -> list[list[bmesh.types.BMVert]]:
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])
    rings: list[list[bmesh.types.BMVert]] = []
    for r, dz in profile_rz:
        rings.append([
            bm.verts.new((
                cx + r * math.cos(math.tau * s / segments),
                cy + r * math.sin(math.tau * s / segments),
                cz + dz,
            ))
            for s in range(segments)
        ])
    for k in range(len(rings) - 1):
        r0, r1 = rings[k], rings[k + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    return rings


def _build_harbor_bell(
    contract: dict,
    col: bpy.types.Collection,
    bm_bronze: bmesh.types.BMesh,
    bm_brass: bmesh.types.BMesh,
    bm_enamel: bmesh.types.BMesh,
) -> list[bpy.types.Object]:
    """1. South Jetty Star Ferry Harbor Bell (`Pivot_Jetty_HarborBell`)."""
    bpos, tpos = _pivot_spec(contract, "Pivot_Jetty_HarborBell", (-1.05, -9.95, 1.48))
    px, py, pz = bpos
    post_x, post_y = px, py + 0.31  # (-1.05, -9.64) — perpendicular to tip_z X-Z swing

    # Static bronze deck flange + collar grounded +2mm above South Jetty deck (bz = 0.750)
    ck.add_box(bm_bronze, (0.22, 0.22, 0.036), (post_x, post_y, 0.770))
    ck.add_box(bm_bronze, (0.132, 0.132, 0.060), (post_x, post_y, 0.820))
    # Static warm cedar pierhead gantry post + diagonal brace (`Mat_Miniature_Enamel`)
    _add_enamel_box(bm_enamel, (0.088, 0.088, 0.794), (post_x, post_y, 1.249), "#9A663F")
    brace_v = _add_strut_box(bm_enamel, (post_x, post_y - 0.056, 1.384), (post_x, post_y - 0.194, 1.540), 0.036, 0.036)
    ck.paint_verts_color(bm_enamel, brace_v, "#7E5130")
    # Static brass post cap + marine finial
    ck.add_box(bm_brass, (0.116, 0.116, 0.022), (post_x, post_y, 1.659))
    _add_pyramid(bm_brass, (post_x, post_y), 1.672, 0.038, 0.038, 0.062)
    # Static bronze wall plate, cantilevered bracket arm & hanging clevis above pivot
    ck.add_box(bm_bronze, (0.084, 0.016, 0.160), (post_x, post_y - 0.054, 1.540))
    ck.add_box(bm_bronze, (0.056, 0.340, 0.054), (post_x, post_y - 0.234, 1.584))
    ck.add_box(bm_bronze, (0.034, 0.034, 0.050), (px, py, pz + 0.050))

    # Animated Pivot + single cast-brass bell child mesh hanging down from local z = 0
    piv = ck.create_pivot("Pivot_Jetty_HarborBell", bpos, col, three_pos=tpos)
    bm_bell = bmesh.new()
    ck.add_box(bm_bell, (0.022, 0.028, 0.052), (0.0, 0.0, -0.008))
    bell_profile = (
        (0.042, -0.036),
        (0.074, -0.095),
        (0.088, -0.205),
        (0.136, -0.326),
        (0.114, -0.330),
        (0.052, -0.105),
    )
    _add_revolved_solid(bm_bell, bell_profile, segments=10)
    ck.add_box(bm_bell, (0.014, 0.014, 0.184), (0.0, 0.0, -0.206))
    _add_octahedron(bm_bell, (0.0, 0.0, -0.328), 0.025, 0.025, 0.025)
    bell_obj = ck.bmesh_to_object(bm_bell, "Pivot_Jetty_HarborBell_Bell", "Mat_Brass_Warm", col, smooth=True)
    return [piv, _attach_to_pivot(bell_obj, piv)]


def _add_slanted_leg(
    bm: bmesh.types.BMesh,
    top_xy: tuple[float, float],
    z_top: float,
    bot_xy: tuple[float, float],
    z_bot: float,
    half_top: float,
    half_bot: float,
) -> list[bmesh.types.BMVert]:
    """Append a closed 12-tri tapered leg with flat horizontal top & bottom caps."""
    tx, ty = top_xy
    bx, by = bot_xy
    offs = ((-1.0, -1.0), (1.0, -1.0), (1.0, 1.0), (-1.0, 1.0))
    bot = [bm.verts.new((bx + ox * half_bot, by + oy * half_bot, z_bot)) for ox, oy in offs]
    top = [bm.verts.new((tx + ox * half_top, ty + oy * half_top, z_top)) for ox, oy in offs]
    bm.faces.new((bot[3], bot[2], bot[1], bot[0]))
    bm.faces.new((top[0], top[1], top[2], top[3]))
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((bot[i], bot[j], top[j], top[i]))
    return bot + top


def _build_compass_rose(
    contract: dict,
    col: bpy.types.Collection,
    bm_brass: bmesh.types.BMesh,
    bm_enamel: bmesh.types.BMesh,
) -> list[bpy.types.Object]:
    """2. South Arrival Plaza Inlaid Compass Rose (`Pivot_Plaza_CompassNeedle`)."""
    bpos, tpos = _pivot_spec(contract, "Pivot_Plaza_CompassNeedle", (0.0, -7.25, 0.78))
    px, py, _ = bpos

    # Static basalt medallion disc grounded +2mm above South Plaza paving (bz = 0.750)
    med_v = ck.add_cylinder(bm_enamel, 0.580, 0.566, 0.018, segments=12, center=(px, py, 0.761))
    bm_enamel.normal_update()
    ck.paint_verts_color(bm_enamel, med_v, "#1C2027")
    vset = set(med_v)
    top_faces = [f for f in bm_enamel.faces if all(v in vset for v in f.verts) and f.normal.z > 0.9]
    _paint_faces(bm_enamel, top_faces, "#2E343E")

    # Static inlaid brass beveled bezel ring + cardinal N/E/S/W & intercardinal darts (z_top = 0.774)
    _add_bevel_ring(bm_brass, (px, py), 0.506, 0.556, 0.7715, 0.7740, segments=12)
    tick_specs = (
        (math.pi * 0.5, 0.275, 0.495, 0.044),   # North (+Y, boldest arrow)
        (0.0, 0.335, 0.492, 0.030),             # East (+X)
        (-math.pi * 0.5, 0.335, 0.492, 0.030),  # South (-Y)
        (math.pi, 0.335, 0.492, 0.030),         # West (-X)
        (math.pi * 0.25, 0.390, 0.490, 0.020),  # NE
        (math.pi * 0.75, 0.390, 0.490, 0.020),  # NW
        (-math.pi * 0.25, 0.390, 0.490, 0.020), # SE
        (-math.pi * 0.75, 0.390, 0.490, 0.020), # SW
    )
    for ang, r0, r1, hw in tick_specs:
        ca, sa = math.cos(ang), math.sin(ang)
        pts = (
            (px + ca * r0 - sa * hw, py + sa * r0 + ca * hw),
            (px + ca * r0 + sa * hw, py + sa * r0 - ca * hw),
            (px + ca * r1, py + sa * r1),
        )
        _add_tri_prism_z(bm_brass, pts, 0.7715, 0.7738)
    ck.add_cylinder(bm_brass, 0.056, 0.048, 0.004, segments=6, center=(px, py, 0.7735))

    # Animated Pivot + crimson-North / warm-brass-South diamond compass needle floating 8mm above medallion
    piv = ck.create_pivot("Pivot_Plaza_CompassNeedle", bpos, col, three_pos=tpos)
    bm_ndl = bmesh.new()
    for sgn, col_hex in ((1.0, "#B83227"), (-1.0, "#C9A45C")):
        yb = sgn * 0.053
        v_l = bm_ndl.verts.new((-0.052, yb, 0.004))
        v_r = bm_ndl.verts.new((+0.052, yb, 0.004))
        v_t = bm_ndl.verts.new((0.0, yb, 0.022))
        v_b = bm_ndl.verts.new((0.0, yb, 0.000))
        v_tip = bm_ndl.verts.new((0.0, sgn * 0.440, 0.008))
        blade_f = [
            bm_ndl.faces.new((v_l, v_b, v_r, v_t)),
            bm_ndl.faces.new((v_l, v_t, v_tip)),
            bm_ndl.faces.new((v_t, v_r, v_tip)),
            bm_ndl.faces.new((v_r, v_b, v_tip)),
            bm_ndl.faces.new((v_b, v_l, v_tip)),
        ]
        _paint_faces(bm_ndl, blade_f, col_hex)
    _add_enamel_cyl(bm_ndl, 0.050, 0.042, 0.024, 8, (0.0, 0.0, 0.012), "#E2C275")
    jewel_v = _add_pyramid(bm_ndl, (0.0, 0.0), 0.0255, 0.018, 0.018, 0.012)
    ck.paint_verts_color(bm_ndl, jewel_v, "#2A2623")
    ndl_obj = _finalize_enamel(bm_ndl, "Pivot_Plaza_CompassNeedle_Needle", col)
    return [piv, _attach_to_pivot(ndl_obj, piv)]


def _build_camera_tripod(
    contract: dict,
    col: bpy.types.Collection,
    bm_bronze: bmesh.types.BMesh,
    bm_brass: bmesh.types.BMesh,
) -> list[bpy.types.Object]:
    """3. East Ridge Overlook Vintage Film Camera & Tripod (`Pivot_1TP_CameraTripod`)."""
    bpos, tpos = _pivot_spec(contract, "Pivot_1TP_CameraTripod", (5.45, 0.05, 2.42))
    px, py, _ = bpos
    yaw_1tp = math.atan2(1.65 - py, 8.60 - px)  # Aims NE toward 1TakePass viaduct & gantry (+27 deg)

    # Static 3-leg bronze photographer's tripod grounded +2mm above East Ridge pavers (bz = 1.650)
    leg_angles = (math.radians(20.0), math.radians(140.0), math.radians(260.0))
    spreader_pts: list[tuple[float, float]] = []
    for ang in leg_angles:
        ca, sa = math.cos(ang), math.sin(ang)
        _add_slanted_leg(
            bm_bronze,
            (px + 0.036 * ca, py + 0.036 * sa), 2.280,
            (px + 0.245 * ca, py + 0.245 * sa), 1.652,
            0.013, 0.009,
        )
        spreader_pts.append((px + 0.132 * ca, py + 0.132 * sa))
    _add_tri_prism_z(bm_bronze, spreader_pts, 1.960, 1.980)
    ck.add_box(bm_bronze, (0.088, 0.088, 0.044), (px, py, 2.304))
    ck.add_box(bm_bronze, (0.032, 0.032, 0.030), (px, py, 2.343))
    ck.add_cylinder(bm_brass, 0.038, 0.036, 0.022, segments=6, center=(px, py, 2.371))
    ck.add_box(bm_bronze, (0.105, 0.085, 0.016), (px, py, 2.392), (0.0, 0.0, yaw_1tp))
    # Rear pan handle arm extending cleanly opposite the viaduct lens axis
    hb = Vector((px, py, 2.392)) + Vector((-math.cos(yaw_1tp), -math.sin(yaw_1tp), 0.0)) * 0.125
    ck.add_box(bm_bronze, (0.125, 0.018, 0.016), hb, (0.0, 0.0, yaw_1tp))

    # Animated Pivot + vintage twin-lens / Leica film camera (`Mat_Miniature_Enamel`)
    piv = ck.create_pivot("Pivot_1TP_CameraTripod", bpos, col, three_pos=tpos)
    bm_cam = bmesh.new()
    _add_enamel_box(bm_cam, (0.112, 0.228, 0.022), (0.0, 0.0, -0.005), "#C8CFD8")
    _add_enamel_box(bm_cam, (0.108, 0.224, 0.112), (0.0, 0.0, +0.064), "#1D2026")
    _add_enamel_box(bm_cam, (0.114, 0.230, 0.036), (0.0, 0.0, +0.140), "#D8DFE6")
    _add_enamel_box(bm_cam, (0.100, 0.086, 0.034), (-0.002, 0.0, +0.177), "#C8CFD8")
    # Primary stepped taking lens (anodized barrel + silver ring + sapphire optical element)
    l_v = _add_enamel_cyl(bm_cam, 0.044, 0.046, 0.044, 8, (0.078, 0.0, 0.062), "#232830", (0.0, math.pi * 0.5, 0.0))
    s_v = _add_enamel_cyl(bm_cam, 0.049, 0.042, 0.020, 8, (0.112, 0.0, 0.062), "#D8DFE6", (0.0, math.pi * 0.5, 0.0))
    # Secondary upper viewing lens + sapphire glass
    v2 = _add_enamel_cyl(bm_cam, 0.026, 0.025, 0.036, 6, (0.076, 0.0, 0.136), "#232830", (0.0, math.pi * 0.5, 0.0))
    bm_cam.normal_update()
    for verts_grp in (s_v, v2):
        gset = set(verts_grp)
        _paint_faces(bm_cam, [f for f in bm_cam.faces if all(v in gset for v in f.verts) and f.normal.x > 0.99], "#1B3850")
    # Brass shutter dial, shutter release button & silver rewind crank
    _add_enamel_box(bm_cam, (0.036, 0.036, 0.022), (0.0, -0.070, 0.171), "#C9A45C")
    btn_v = _add_pyramid(bm_cam, (0.014, -0.098), 0.160, 0.010, 0.010, 0.016)
    ck.paint_verts_color(bm_cam, btn_v, "#E5C472")
    rw_v = _add_pyramid(bm_cam, (0.0, 0.078), 0.160, 0.016, 0.016, 0.020)
    ck.paint_verts_color(bm_cam, rw_v, "#D8DFE6")
    bmesh.ops.rotate(bm_cam, verts=bm_cam.verts, cent=(0.0, 0.0, 0.0), matrix=Matrix.Rotation(yaw_1tp, 3, "Z"))
    cam_obj = _finalize_enamel(bm_cam, "Pivot_1TP_CameraTripod_Camera", col)
    return [piv, _attach_to_pivot(cam_obj, piv)]


def _add_side_peg(
    bm: bmesh.types.BMesh,
    x_base: float,
    x_tip: float,
    y_c: float,
    z_c: float,
    half_yz: float,
    hex_str: str,
) -> None:
    """Append a tiny 6-tri watertight horizontal pyramid tuning peg along +-X."""
    v0 = bm.verts.new((x_base, y_c - half_yz, z_c - half_yz))
    v1 = bm.verts.new((x_base, y_c + half_yz, z_c - half_yz))
    v2 = bm.verts.new((x_base, y_c + half_yz, z_c + half_yz))
    v3 = bm.verts.new((x_base, y_c - half_yz, z_c + half_yz))
    vt = bm.verts.new((x_tip, y_c, z_c))
    faces = [
        bm.faces.new((v0, v1, v2, v3)),
        bm.faces.new((v0, v1, vt)),
        bm.faces.new((v1, v2, vt)),
        bm.faces.new((v2, v3, vt)),
        bm.faces.new((v3, v0, vt)),
    ]
    _paint_faces(bm, faces, hex_str)


def _build_workout_guitar(
    contract: dict,
    col: bpy.types.Collection,
    bm_bronze: bmesh.types.BMesh,
    bm_enamel: bmesh.types.BMesh,
) -> list[bpy.types.Object]:
    """4. Workout South Waterfront Acoustic Guitar & A-Frame Stand (`Pivot_Workout_Guitar`)."""
    bpos, tpos = _pivot_spec(contract, "Pivot_Workout_Guitar", (5.02, -5.90, 1.38))
    px, py, _ = bpos
    yaw_g = math.radians(-16.0)
    ca, sa = math.cos(yaw_g), math.sin(yaw_g)

    def wxy(lx: float, ly: float) -> tuple[float, float]:
        return (px + lx * ca - ly * sa, py + lx * sa + ly * ca)

    # Static slim bronze A-frame stand grounded +2mm above Workout oak deck (bz = 0.960)
    for sgn in (-1.0, 1.0):
        _add_slanted_leg(bm_bronze, wxy(sgn * 0.058, +0.094), 1.358, wxy(sgn * 0.140, +0.018), 0.962, 0.009, 0.009)
        _add_slanted_leg(bm_bronze, wxy(sgn * 0.058, +0.114), 1.358, wxy(sgn * 0.132, +0.155), 0.962, 0.009, 0.009)
        cx, cy = wxy(sgn * 0.112, -0.045)
        ck.add_box(bm_bronze, (0.020, 0.126, 0.020), (cx, cy, 1.050), (0.0, 0.0, yaw_g))
        sx, sy = wxy(sgn * 0.112, -0.118)
        ck.add_box(bm_bronze, (0.020, 0.016, 0.048), (sx, sy, 1.070), (0.0, 0.0, yaw_g))
        px_pad, py_pad = wxy(sgn * 0.112, -0.048)
        _add_enamel_box(bm_enamel, (0.024, 0.096, 0.010), (px_pad, py_pad, 1.067), "#23272E", (0.0, 0.0, yaw_g))
    tx, ty = wxy(0.0, +0.104)
    ck.add_box(bm_bronze, (0.142, 0.038, 0.024), (tx, ty, 1.372), (0.0, 0.0, yaw_g))
    rx, ry = wxy(0.0, +0.072)
    _add_enamel_box(bm_enamel, (0.116, 0.016, 0.024), (rx, ry, 1.374), "#23272E", (0.0, 0.0, yaw_g))

    # Animated Pivot + sculpted spruce-and-mahogany dreadnought acoustic guitar
    piv = ck.create_pivot("Pivot_Workout_Guitar", bpos, col, three_pos=tpos)
    bm_g = bmesh.new()
    contour_xz = (
        (0.000, -0.298), (0.106, -0.286), (0.164, -0.228), (0.162, -0.138),
        (0.092, -0.038), (0.130, +0.068), (0.088, +0.138), (0.000, +0.154),
        (-0.088, +0.138), (-0.130, +0.068), (-0.092, -0.038), (-0.162, -0.138),
        (-0.164, -0.228), (-0.106, -0.286),
    )
    f_verts = [bm_g.verts.new((x, -0.046, z)) for x, z in contour_xz]
    b_verts = [bm_g.verts.new((x, +0.046, z)) for x, z in contour_xz]
    f_front = bm_g.faces.new(tuple(f_verts))
    f_back = bm_g.faces.new(tuple(reversed(b_verts)))
    side_faces = []
    n_c = len(contour_xz)
    for i in range(n_c):
        j = (i + 1) % n_c
        side_faces.append(bm_g.faces.new((f_verts[j], f_verts[i], b_verts[i], b_verts[j])))
    res_f = bmesh.ops.triangulate(bm_g, faces=[f_front], quad_method="BEAUTY", ngon_method="EAR_CLIP")
    res_b = bmesh.ops.triangulate(bm_g, faces=[f_back], quad_method="BEAUTY", ngon_method="EAR_CLIP")
    _paint_faces(bm_g, res_f["faces"], "#DFAA62")
    _paint_faces(bm_g, list(res_b["faces"]) + side_faces, "#4E2316")

    # Ivory rosette beveled ring surrounding deep ebony soundhole
    sh_v = _add_enamel_cyl(bm_g, 0.058, 0.040, 0.005, 8, (0.0, -0.0505, +0.008), "#EFE4CC", (math.pi * 0.5, 0.0, 0.0))
    bm_g.normal_update()
    sh_set = set(sh_v)
    _paint_faces(bm_g, [f for f in bm_g.faces if all(v in sh_set for v in f.verts) and f.normal.y < -0.995], "#16110F")
    # Rosewood bridge, ivory saddle, cedar neck, fretboard, ivory nut, headstock & 6 tuning pegs
    _add_enamel_box(bm_g, (0.112, 0.012, 0.026), (0.0, -0.054, -0.158), "#2A1B16")
    _add_enamel_box(bm_g, (0.078, 0.006, 0.008), (0.0, -0.064, -0.156), "#F4ECE0")
    _add_enamel_box(bm_g, (0.044, 0.026, 0.300), (0.0, -0.024, +0.308), "#9A663F")
    _add_enamel_box(bm_g, (0.046, 0.010, 0.382), (0.0, -0.054, +0.268), "#2C1E19")
    _add_enamel_box(bm_g, (0.048, 0.012, 0.010), (0.0, -0.054, +0.466), "#F5EFE2")
    _add_enamel_box(bm_g, (0.068, 0.018, 0.106), (0.0, -0.034, +0.526), "#5C2C1C")
    for sgn in (-1.0, 1.0):
        for zp in (0.494, 0.526, 0.558):
            _add_side_peg(bm_g, sgn * 0.036, sgn * 0.054, -0.034, zp, 0.0075, "#E8D5A8")

    rot_m = Euler((math.radians(-11.0), 0.0, yaw_g), "XYZ").to_matrix()
    bmesh.ops.rotate(bm_g, verts=bm_g.verts, cent=(0.0, 0.0, 0.0), matrix=rot_m)
    guitar_obj = _finalize_enamel(bm_g, "Pivot_Workout_Guitar_Guitar", col)
    return [piv, _attach_to_pivot(guitar_obj, piv)]


def build_codex_props(contract: dict | None = None) -> list[bpy.types.Object]:
    """Build the 4 outdoor bespoke Codex discovery prop assemblies in `Col_Props`."""
    contract = contract or ck.load_contract()
    col = ck.get_or_create_collection("Col_Props")
    for name in MANAGED_NAMES:
        _remove_if_exists(name)

    bm_bronze = bmesh.new()
    bm_brass = bmesh.new()
    bm_enamel = bmesh.new()

    created: list[bpy.types.Object] = []
    created.extend(_build_harbor_bell(contract, col, bm_bronze, bm_brass, bm_enamel))
    created.extend(_build_compass_rose(contract, col, bm_brass, bm_enamel))
    created.extend(_build_camera_tripod(contract, col, bm_bronze, bm_brass))
    created.extend(_build_workout_guitar(contract, col, bm_bronze, bm_enamel))

    # Exactly 3 grouped static meshes in Col_Props by canonical material
    created.append(ck.bmesh_to_object(bm_bronze, "Prop_Codex_Bronze", "Mat_Bronze_Frame", col, uv_scale=0.8))
    created.append(ck.bmesh_to_object(bm_brass, "Prop_Codex_Brass", "Mat_Brass_Warm", col, uv_scale=0.8))
    created.append(_finalize_enamel(bm_enamel, "Prop_Codex_Enamel", col))

    ck.apply_all_transforms(created)
    return created


build = build_codex_props


def _verify_codex_props(prop_objs: list[bpy.types.Object], scene_objs: list[bpy.types.Object], contract: dict) -> None:
    """Comprehensive Gate-A, ground-contact, enamel-loop & animated BVH self-test."""
    from mathutils.bvhtree import BVHTree

    bpy.context.view_layer.update()
    prop_meshes = [o for o in prop_objs if o.type == "MESH"]
    static_meshes = [o for o in prop_meshes if o.parent is None]
    assert len(static_meshes) <= 3, f"Expected <=3 static meshes, got {len(static_meshes)}"

    total_tris, nm_total, degen_total, unpainted_loops = 0, 0, 0, 0
    for obj in prop_meshes:
        me = obj.data
        me.calc_loop_triangles()
        tris = len(me.loop_triangles)
        total_tris += tris
        assert len(me.uv_layers) >= 1 and me.uv_layers[0].name == "UVMap", f"Missing UVMap on {obj.name}"
        bm = bmesh.new()
        bm.from_mesh(me)
        nm = sum(1 for e in bm.edges if not e.is_manifold)
        dg = sum(1 for f in bm.faces if f.calc_area() < 1e-7)
        bm.free()
        nm_total += nm
        degen_total += dg
        mat_name = me.materials[0].name if me.materials else "NONE"
        if mat_name == "Mat_Miniature_Enamel":
            ca = me.color_attributes.get("Color")
            assert ca is not None, f"Missing Color attribute on {obj.name}"
            for item in ca.data:
                r, g, b, a = item.color
                if a < 0.99 or (r < 1e-4 and g < 1e-4 and b < 1e-4):
                    unpainted_loops += 1
        print(f"  [mesh] {obj.name:<34} tris={tris:4d}  nm={nm}  degen={dg}  mat={mat_name}")

    # 1. Exact 0.000m pivot drift & <= 1 child mesh per pivot
    expected_pivs = (
        "Pivot_Jetty_HarborBell",
        "Pivot_Plaza_CompassNeedle",
        "Pivot_1TP_CameraTripod",
        "Pivot_Workout_Guitar",
    )
    for pname in expected_pivs:
        bpos, _ = _pivot_spec(contract, pname, (0.0, 0.0, 0.0))
        piv = bpy.data.objects[pname]
        drift = (piv.matrix_world.translation - Vector(bpos)).length
        mesh_kids = [c for c in piv.children if c.type == "MESH"]
        print(f"  [pivot] {pname:<28} drift={drift:.6f}m  children={len(mesh_kids)}")
        assert drift <= 1e-5, f"Pivot {pname} drift {drift}"
        assert len(mesh_kids) == 1, f"Pivot {pname} children={len(mesh_kids)}"

    # 2. Ground contact raycasts for all 4 stands/bases
    deps = bpy.context.evaluated_depsgraph_get()
    bvh_paver = BVHTree.FromObject(bpy.data.objects["Plinth_Tier_Pavers"], deps)
    bvh_oak = BVHTree.FromObject(bpy.data.objects["Landmark_Workout_OakDeck"], deps)
    ground_probes = (
        ("HarborBell_Gantry", (-1.05, -9.64), 0.752, bvh_paver),
        ("Compass_Medallion", (0.00, -7.25), 0.752, bvh_paver),
        ("Camera_Tripod", (5.45, 0.05), 1.652, bvh_paver),
        ("Guitar_Stand", (5.02, -5.90), 0.962, bvh_oak),
    )
    for label, (gx, gy), z_foot, gbvh in ground_probes:
        hit, _, _, _ = gbvh.ray_cast(Vector((gx, gy, 10.0)), Vector((0.0, 0.0, -1.0)))
        assert hit is not None, f"Ground raycast missed for {label}"
        gap = z_foot - hit.z
        print(f"  [ground] {label:<20} surface_z={hit.z:.4f}m  base_z={z_foot:.4f}m  gap={gap*1000:.2f}mm")
        assert 0.001 <= gap <= 0.005, f"Bad ground gap for {label}: {gap:.4f}m"

    # 3. Cross-mesh BVH overlap checks (scene + pairwise + animated extremes)
    def make_bvh(o: bpy.types.Object) -> BVHTree:
        verts = [o.matrix_world @ v.co for v in o.data.vertices]
        polys = [tuple(p.vertices) for p in o.data.polygons]
        return BVHTree.FromPolygons(verts, polys, all_triangles=False)

    scene_meshes = [o for o in scene_objs if o.type == "MESH" and len(o.data.polygons) > 0]
    scene_bvhs = [(o.name, make_bvh(o)) for o in scene_meshes]
    prop_bvhs = [(o.name, make_bvh(o)) for o in prop_meshes]
    overlaps: list[tuple[str, str, int]] = []
    for i, (n1, b1) in enumerate(prop_bvhs):
        for n2, b2 in prop_bvhs[i + 1 :]:
            ov = b1.overlap(b2)
            if ov:
                overlaps.append((n1, n2, len(ov)))
        for sn, sb in scene_bvhs:
            ov = b1.overlap(sb)
            if ov:
                overlaps.append((n1, sn, len(ov)))

    # Animated swing extremes (tip_z -> Blender Y rot, spin_y/swing_y -> Blender Z rot)
    anim_tests = (
        ("Pivot_Jetty_HarborBell", "Y", (-0.45, 0.45)),
        ("Pivot_Plaza_CompassNeedle", "Z", (0.785, 2.356, 3.927)),
        ("Pivot_1TP_CameraTripod", "Z", (-0.22, 0.22)),
        ("Pivot_Workout_Guitar", "Y", (-0.08, 0.08)),
    )
    static_bvhs = [(o.name, make_bvh(o)) for o in static_meshes]
    for pname, axis, angles in anim_tests:
        piv = bpy.data.objects[pname]
        kid = [c for c in piv.children if c.type == "MESH"][0]
        for ang in angles:
            piv.rotation_euler = Euler((0.0, ang if axis == "Y" else 0.0, ang if axis == "Z" else 0.0), "XYZ")
            bpy.context.view_layer.update()
            kb = make_bvh(kid)
            for sn, sb in static_bvhs + scene_bvhs:
                ov = kb.overlap(sb)
                if ov:
                    overlaps.append((f"{kid.name}@{ang:.2f}", sn, len(ov)))
        piv.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    bpy.context.view_layer.update()

    print(
        f"[v2_codex_props] static={len(static_meshes)}/3  tris={total_tris}/1100  "
        f"nm={nm_total}  degen={degen_total}  unpainted={unpainted_loops}  overlaps={len(overlaps)}"
    )
    if overlaps:
        for a, b, cnt in overlaps[:10]:
            print(f"  [OVERLAP] {a} <-> {b} ({cnt} poly pairs)")
    assert total_tris <= 1100, f"Tris {total_tris} > 1100"
    assert nm_total == 0, f"Non-manifold edges: {nm_total}"
    assert degen_total == 0, f"Degenerate faces: {degen_total}"
    assert unpainted_loops == 0, f"Unpainted enamel loops: {unpainted_loops}"
    assert not overlaps, f"BVH overlaps found: {overlaps[:5]}"
    print("[v2_codex_props] OK — all pivot, ground, manifold, enamel & BVH checks passed!")


if __name__ == "__main__":
    import build_foliage_props  # noqa: E402
    import build_terrain  # noqa: E402
    import build_west_wing  # noqa: E402

    bpy.ops.wm.read_factory_settings(use_empty=True)
    contract_data = ck.load_contract()
    scene_built: list[bpy.types.Object] = []
    for mod in (build_terrain, build_west_wing, build_foliage_props):
        scene_built.extend(mod.build(contract_data))
    codex_built = build_codex_props(contract_data)
    _verify_codex_props(codex_built, scene_built, contract_data)
