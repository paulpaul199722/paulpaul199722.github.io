"""Wave 3 Builder #13 (`v2-bld-creatures`): Shoreline Buoy, Jetty Gear, Pond Lilies & Perched Gulls.

Adds architectural-maquette static coastal, harbor, and koi-habitat storytelling
details grouped into 4 canonical-material static meshes in `Col_Props`:
  1. `Props_Shoreline_Enamel`     (`Mat_Miniature_Enamel`, vertex-colored `Color`)
  2. `Props_Shoreline_Cedar`      (`Mat_Cedar_Slat`)
  3. `Props_Shoreline_Bronze`     (`Mat_Bronze_Frame`)
  4. `Props_Shoreline_BeaconGlow` (`Mat_Emissive_Warm`)

Exposes `build_shoreline_wildlife_props(contract=None) -> list[bpy.types.Object]`.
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

import common_kit as ck  # noqa: E402

# Verified world coordinates grounded against build_terrain / east / west / foliage
BUOY_XY = (12.00, -11.50)             # SE outer cove, V3 +1.803m ENE (Three [12.0, 0.0, 11.5])
JETTY_DECK_Z = 0.750                  # Plinth_Tier_Pavers south jetty top
BOULDER18_PERCH = (3.99, -7.99, 0.3865)  # Boulder_Basalt_18 flattest top shelf

PILLS_BED_Z = 0.810                   # Landmark_Pills_Basalt pond floor top
PILLS_WATER_Z = 0.865                 # Water_Pills_ReflectionPond surface Z
JP_BED_Z = 1.870                      # JP_Basalt_Foundation pool floor top
JP_WATER_Z = 2.120                    # JP_Rotenburo_Water surface top Z


def _color_layer(bm: bmesh.types.BMesh):
    return bm.loops.layers.float_color.get("Color") or bm.loops.layers.float_color.new("Color")


def _paint_faces(bm: bmesh.types.BMesh, faces: Sequence[bmesh.types.BMFace], hex_str: str) -> None:
    layer = _color_layer(bm)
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


def _add_revolved_colored(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    band_hexes: Sequence[str],
    cap_bot_hex: str,
    cap_top_hex: str,
    segments: int,
    center: Sequence[float],
) -> None:
    """Closed manifold revolved body with per-band vertex colors."""
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, dz in profile_rz:
        ring = [
            bm.verts.new((
                cx + rad * math.cos(math.tau * i / segments),
                cy + rad * math.sin(math.tau * i / segments),
                cz + dz,
            ))
            for i in range(segments)
        ]
        rings.append(ring)

    f_bot = bm.faces.new(list(reversed(rings[0])))
    f_top = bm.faces.new(rings[-1])
    _paint_faces(bm, [f_bot], cap_bot_hex)
    _paint_faces(bm, [f_top], cap_top_hex)

    for k in range(len(rings) - 1):
        r0, r1 = rings[k], rings[k + 1]
        band_faces = []
        for i in range(segments):
            j = (i + 1) % segments
            band_faces.append(bm.faces.new((r0[i], r0[j], r1[j], r1[i])))
        _paint_faces(bm, band_faces, band_hexes[k])


def _add_torus_colored(
    bm: bmesh.types.BMesh,
    major_r: float,
    minor_r: float,
    major_segs: int,
    minor_segs: int,
    center: Sequence[float],
    rot_euler: Sequence[float],
    seg_hexes: Sequence[str],
    z_scale: float = 1.0,
) -> None:
    """Closed manifold torus with per-major-segment vertex color bands."""
    mat = Matrix.Translation(Vector(center)) @ Euler(rot_euler, "XYZ").to_matrix().to_4x4()
    rings: list[list[bmesh.types.BMVert]] = []
    for i in range(major_segs):
        theta = math.tau * i / major_segs
        ct, st = math.cos(theta), math.sin(theta)
        ring: list[bmesh.types.BMVert] = []
        for j in range(minor_segs):
            phi = math.tau * j / minor_segs + math.pi / minor_segs
            rad = major_r + minor_r * math.cos(phi)
            lz = minor_r * math.sin(phi) * z_scale
            ring.append(bm.verts.new(mat @ Vector((rad * ct, rad * st, lz))))
        rings.append(ring)

    for i in range(major_segs):
        inext = (i + 1) % major_segs
        r0, r1 = rings[i], rings[inext]
        faces = []
        for j in range(minor_segs):
            jnext = (j + 1) % minor_segs
            faces.append(bm.faces.new((r0[j], r1[j], r1[jnext], r0[jnext])))
        _paint_faces(bm, faces, seg_hexes[i % len(seg_hexes)])


def _add_oriented_strut(
    bm: bmesh.types.BMesh,
    p0: Vector,
    p1: Vector,
    width: float,
    height: float,
) -> list[bmesh.types.BMVert]:
    """Closed manifold rectangular strut connecting p0 to p1."""
    vec = p1 - p0
    length = vec.length
    if length < 1e-5:
        return []
    x_axis = vec / length
    up_hint = Vector((0.0, 0.0, 1.0)) if abs(x_axis.z) < 0.92 else Vector((1.0, 0.0, 0.0))
    y_axis = up_hint.cross(x_axis).normalized()
    z_axis = x_axis.cross(y_axis).normalized()
    rot = Matrix((
        (x_axis.x, y_axis.x, z_axis.x, 0.0),
        (x_axis.y, y_axis.y, z_axis.y, 0.0),
        (x_axis.z, y_axis.z, z_axis.z, 0.0),
        (0.0, 0.0, 0.0, 1.0),
    ))
    mat = Matrix.Translation(0.5 * (p0 + p1)) @ rot @ Matrix.Diagonal(Vector((length, width, height, 1.0)))
    return bmesh.ops.create_cube(bm, size=1.0, matrix=mat)["verts"]


def _add_notched_lily_pad(
    bm: bmesh.types.BMesh,
    center_xy: tuple[float, float],
    z_bot: float,
    radius: float,
    thickness: float,
    yaw: float,
    hex_str: str,
) -> None:
    """Closed manifold floating sage-green lily pad with iconic V-cleft notch (20 tris)."""
    cx, cy = center_xy
    # 5 outer lobes spanning 310° + 1 inner V-cleft vertex at r = 0.24 * radius
    ang_deg = (25.0, 95.0, 165.0, 235.0, 305.0)
    pts_2d = []
    for deg in ang_deg:
        a = yaw + math.radians(deg)
        pts_2d.append((cx + math.cos(a) * radius, cy + math.sin(a) * radius))
    notch_a = yaw + math.radians(345.0)
    pts_2d.append((cx + math.cos(notch_a) * radius * 0.24, cy + math.sin(notch_a) * radius * 0.24))

    bot = [bm.verts.new((x, y, z_bot)) for x, y in pts_2d]
    top = [bm.verts.new((x, y, z_bot + thickness)) for x, y in pts_2d]
    faces = [bm.faces.new(list(reversed(bot))), bm.faces.new(top)]
    n = len(pts_2d)
    for i in range(n):
        j = (i + 1) % n
        faces.append(bm.faces.new((bot[i], bot[j], top[j], top[i])))
    _paint_faces(bm, faces, hex_str)


def _add_river_pebble(
    bm: bmesh.types.BMesh,
    center_xy: tuple[float, float],
    z_bot: float,
    rx: float,
    ry: float,
    height: float,
    yaw: float,
    hex_str: str,
) -> None:
    """Closed manifold smooth oblate dark basalt river pebble (16 tris)."""
    cx, cy = center_xy
    ca, sa = math.cos(yaw), math.sin(yaw)
    sides = 5
    bot: list[bmesh.types.BMVert] = []
    top: list[bmesh.types.BMVert] = []
    for i in range(sides):
        ang = math.tau * i / sides + 0.35
        jitter = 0.90 + 0.14 * math.sin(ang * 2.0 + yaw)
        lx, ly = math.cos(ang) * rx * jitter, math.sin(ang) * ry * jitter
        wx, wy = cx + lx * ca - ly * sa, cy + lx * sa + ly * ca
        bot.append(bm.verts.new((wx, wy, z_bot)))
        # Rounded tapered river-worn dome top (0.64 scale)
        tx, ty = cx + (lx * 0.64) * ca - (ly * 0.64) * sa, cy + (lx * 0.64) * sa + (ly * 0.64) * ca
        top.append(bm.verts.new((tx, ty, z_bot + height)))
    faces = [bm.faces.new(list(reversed(bot))), bm.faces.new(top)]
    for i in range(sides):
        j = (i + 1) % sides
        faces.append(bm.faces.new((bot[i], bot[j], top[j], top[i])))
    _paint_faces(bm, faces, hex_str)


def _add_lotus_bud(
    bm: bmesh.types.BMesh,
    center_xy: tuple[float, float],
    z_bot: float,
    scale: float = 1.0,
) -> None:
    """Closed manifold 5-petal pale ivory-blush lotus blossom bud (26 tris)."""
    profile = (
        (0.014 * scale, 0.000),
        (0.032 * scale, 0.014 * scale),
        (0.024 * scale, 0.034 * scale),
        (0.008 * scale, 0.044 * scale),
    )
    _add_revolved_colored(
        bm,
        profile,
        band_hexes=("#F6EDE8", "#E6B8C4", "#F4DDE2"),
        cap_bot_hex="#5A7A54",
        cap_top_hex="#E8C466",
        segments=5,
        center=(center_xy[0], center_xy[1], z_bot),
    )


def _build_harbor_buoy(
    bm_enamel: bmesh.types.BMesh,
    bm_bronze: bmesh.types.BMesh,
    bm_emissive: bmesh.types.BMesh,
) -> None:
    """Sculpted red-and-cream coastal navigation buoy anchored in SE outer cove."""
    bx, by = BUOY_XY
    # 1. Revolved buoy float hull: submerged ballast -> dark waterline -> red/cream/red body
    buoy_profile = (
        (0.11, -0.24),
        (0.32, -0.02),
        (0.31, +0.15),
        (0.26, +0.26),
        (0.20, +0.35),
    )
    _add_revolved_colored(
        bm_enamel,
        buoy_profile,
        band_hexes=("#23282F", "#B8382C", "#F2EAD8", "#B8382C"),
        cap_bot_hex="#1B2026",
        cap_top_hex="#A43227",
        segments=10,
        center=(bx, by, 0.0),
    )

    # 2. Bronze lattice tower cage (base plate + 4 tapered legs + 4 mid bars + lantern deck + rain cap)
    ck.add_box(bm_bronze, (0.30, 0.30, 0.028), (bx, by, 0.366))
    r_bot, r_top = 0.125, 0.068
    z_bot, z_mid, z_top = 0.376, 0.665, 0.945
    corners = ((-1.0, -1.0), (1.0, -1.0), (1.0, 1.0), (-1.0, 1.0))
    mid_pts: list[Vector] = []
    for sx, sy in corners:
        p0 = Vector((bx + sx * r_bot, by + sy * r_bot, z_bot))
        p1 = Vector((bx + sx * r_top, by + sy * r_top, z_top))
        _add_oriented_strut(bm_bronze, p0, p1, 0.020, 0.020)
        mid_pts.append(p0.lerp(p1, 0.50))
    for i in range(4):
        j = (i + 1) % 4
        _add_oriented_strut(bm_bronze, mid_pts[i], mid_pts[j], 0.016, 0.016)
    ck.add_box(bm_bronze, (0.19, 0.19, 0.024), (bx, by, z_top + 0.012))
    # Bronze lantern rain cap above glowing amber beacon
    ck.add_cylinder(bm_bronze, 0.072, 0.024, 0.032, segments=6, center=(bx, by, z_top + 0.136))

    # 3. Glowing warm amber navigation beacon lens cap (`Mat_Emissive_Warm`, 20 tris)
    ck.add_cylinder(bm_emissive, 0.056, 0.052, 0.088, segments=6, center=(bx, by, z_top + 0.072))


def _add_wing_shell(
    bm: bmesh.types.BMesh,
    mat: Matrix,
    side: float,
) -> None:
    """Closed manifold poised resting gull wing (slate mantle + charcoal tip, 20 tris)."""
    # 3 cross-section rings from shoulder -> mid wing -> poised dark primary tip (~0.18m total span)
    rings_local = (
        ((-0.015, side * 0.028, 0.072), (0.044, 0.009)),
        ((-0.052, side * 0.062, 0.084), (0.030, 0.0065)),
        ((-0.094, side * 0.090, 0.095), (0.011, 0.0035)),
    )
    rings: list[list[bmesh.types.BMVert]] = []
    for (cx, cy, cz), (hx, hz) in rings_local:
        pts = (
            Vector((cx + hx, cy, cz - hz)),
            Vector((cx - hx, cy, cz - hz)),
            Vector((cx - hx, cy, cz + hz)),
            Vector((cx + hx, cy, cz + hz)),
        )
        rings.append([bm.verts.new(mat @ p) for p in pts])

    f_root = bm.faces.new(list(reversed(rings[0])) if side > 0 else rings[0])
    f_tip = bm.faces.new(rings[-1] if side > 0 else list(reversed(rings[-1])))
    _paint_faces(bm, [f_root], "#6E7B88")
    _paint_faces(bm, [f_tip], "#282C33")
    band_hexes = ("#6E7B88", "#282C33")
    for k in range(2):
        r0, r1 = rings[k], rings[k + 1]
        bf = []
        for i in range(4):
            j = (i + 1) % 4
            quad = (r0[i], r0[j], r1[j], r1[i]) if side > 0 else (r0[j], r0[i], r1[i], r1[j])
            bf.append(bm.faces.new(quad))
        _paint_faces(bm, bf, band_hexes[k])


def _add_resting_seagull(
    bm: bmesh.types.BMesh,
    perch_pos: Sequence[float],
    yaw: float,
    scale: float = 1.0,
) -> None:
    """Sculpted architectural-maquette perched seagull (~0.18m wingspan, 110 tris)."""
    mat = (
        Matrix.Translation(Vector(perch_pos))
        @ Matrix.Rotation(yaw, 4, "Z")
        @ Matrix.Scale(scale, 4)
    )
    # 1. Twin slender ochre legs rising from local z = 0.000 to torso underside
    for sy in (-0.017, 0.017):
        verts = ck.add_cylinder(
            bm, 0.0045, 0.0038, 0.046, segments=3,
            center=(0.0, 0.0, 0.0),
        )
        for v in verts:
            v.co = mat @ (v.co + Vector((-0.004, sy, 0.023)))
        ck.paint_verts_color(bm, verts, "#C98C34")

    # 2. Lofted teardrop alabaster body & upturned tail (4 rings x 5 sides = 36 tris)
    body_specs = (
        (+0.056, 0.068, 0.022, 0.020),
        (+0.012, 0.066, 0.032, 0.027),
        (-0.044, 0.072, 0.022, 0.017),
        (-0.098, 0.088, 0.011, 0.005),
    )
    rings: list[list[bmesh.types.BMVert]] = []
    for bx, bz, ry, rz in body_specs:
        ring = []
        for s in range(5):
            ang = math.tau * s / 5.0 + math.pi * 0.1
            ring.append(bm.verts.new(mat @ Vector((bx, math.cos(ang) * ry, bz + math.sin(ang) * rz))))
        rings.append(ring)
    _paint_faces(bm, [bm.faces.new(rings[0]), bm.faces.new(list(reversed(rings[-1])))], "#F2EFE8")
    body_hexes = ("#F3EFE7", "#E6E4DF", "#ECE8E0")
    for k in range(3):
        r0, r1 = rings[k], rings[k + 1]
        bf = [bm.faces.new((r0[i], r1[i], r1[(i + 1) % 5], r0[(i + 1) % 5])) for i in range(5)]
        _paint_faces(bm, bf, body_hexes[k])

    # 3. Left & right poised folded slate wings with charcoal wingtips (span ~0.18m)
    _add_wing_shell(bm, mat, +1.0)
    _add_wing_shell(bm, mat, -1.0)

    # 4. Sculpted alabaster head + tapered ochre beak
    head_v = ck.add_box(bm, (0.044, 0.036, 0.038), (0.0, 0.0, 0.0), (0.0, 0.08, 0.14))
    for v in head_v:
        v.co = mat @ (v.co + Vector((0.064, 0.0, 0.102)))
    ck.paint_verts_color(bm, head_v, "#F3EFE7")

    # 4-sided tapered ochre beak pyramid (6 tris)
    b0 = bm.verts.new(mat @ Vector((0.086, -0.008, 0.095)))
    b1 = bm.verts.new(mat @ Vector((0.086, +0.008, 0.095)))
    b2 = bm.verts.new(mat @ Vector((0.086, +0.007, 0.107)))
    b3 = bm.verts.new(mat @ Vector((0.086, -0.007, 0.107)))
    bt = bm.verts.new(mat @ Vector((0.122, 0.000, 0.098)))
    beak_f = [
        bm.faces.new((b3, b2, b1, b0)),
        bm.faces.new((b0, b1, bt)),
        bm.faces.new((b1, b2, bt)),
        bm.faces.new((b2, b3, bt)),
        bm.faces.new((b3, b0, bt)),
    ]
    _paint_faces(bm, beak_f, "#D99B38")


def _build_jetty_maritime_props(
    bm_enamel: bmesh.types.BMesh,
    bm_cedar: bmesh.types.BMesh,
    bm_bronze: bmesh.types.BMesh,
) -> None:
    """South Jetty crates, hemp rope coils, cedar life-ring rack, piling & 2 perched gulls."""
    z0 = JETTY_DECK_Z + 0.001  # +1mm zero-clip flush contact on Plinth_Tier_Pavers

    # 1. Timber Harbor Crates Cluster on NW Jetty Flank (clear of Bell, Bollard, Cleats & Fig #01)
    # Crate A (-1.06, -8.56) + slatted lid + bronze shipping straps
    ck.add_box(bm_cedar, (0.40, 0.32, 0.28), (-1.06, -8.56, z0 + 0.140), (0.0, 0.0, 0.14))
    ck.add_box(bm_cedar, (0.42, 0.34, 0.032), (-1.06, -8.56, z0 + 0.298), (0.0, 0.0, 0.14))
    ck.add_box(bm_bronze, (0.412, 0.036, 0.286), (-1.06, -8.56, z0 + 0.143), (0.0, 0.0, 0.14))
    # Small dispatch box perched atop Crate A
    ck.add_box(bm_cedar, (0.22, 0.18, 0.12), (-1.04, -8.54, z0 + 0.376), (0.0, 0.0, -0.22))
    # Crate B (-1.02, -8.94) beside Crate A + bronze strap
    ck.add_box(bm_cedar, (0.28, 0.24, 0.22), (-1.02, -8.94, z0 + 0.110), (0.0, 0.0, -0.28))
    ck.add_box(bm_bronze, (0.034, 0.252, 0.226), (-1.02, -8.94, z0 + 0.113), (0.0, 0.0, -0.28))

    # 2. Cedar Life-Ring Rack + Classic Red-and-Cream Maritime Life Ring on NE Jetty Flank
    rx, ry, ryaw = 1.12, -8.82, -0.35
    ck.add_box(bm_cedar, (0.26, 0.16, 0.032), (rx, ry, z0 + 0.016), (0.0, 0.0, ryaw))
    ck.add_box(bm_cedar, (0.068, 0.068, 0.74), (rx, ry, z0 + 0.404), (0.0, 0.0, ryaw))
    ck.add_box(bm_cedar, (0.12, 0.10, 0.028), (rx, ry, z0 + 0.790), (0.0, 0.0, ryaw))
    # Bronze life-ring cradle peg facing SW (exact local -Y normal matching torus axis)
    fwd_ring = Vector((math.sin(ryaw), -math.cos(ryaw), 0.0))
    hook_c = Vector((rx, ry, z0 + 0.625)) + fwd_ring * 0.078
    ck.add_box(bm_bronze, (0.034, 0.088, 0.030), hook_c, (0.0, 0.0, ryaw))
    # Red & cream 12-seg torus life ring suspended cleanly on the bronze peg
    ring_c = Vector((rx, ry, z0 + 0.484)) + fwd_ring * 0.088
    ring_cols = [
        "#F2ECE0" if (i % 3 == 0) else "#C93E2F"
        for i in range(12)
    ]
    _add_torus_colored(
        bm_enamel, 0.165, 0.040, 12, 4,
        ring_c, (math.radians(90.0), 0.0, ryaw), ring_cols,
    )

    # 3. SE Pierhead Cedar Mooring Piling Post + Bronze Collar (supports Perched Seagull #1)
    px, py = 1.24, -10.30
    ck.add_cylinder(bm_cedar, 0.072, 0.068, 0.436, segments=6, center=(px, py, z0 + 0.218))
    ck.add_cylinder(bm_bronze, 0.075, 0.075, 0.036, segments=6, center=(px, py, z0 + 0.382))

    # 4. Two Coiled Braided Hemp Mooring Ropes grounded flush on jetty deck
    hemp_outer = ("#C5A57A", "#B9976B")
    hemp_inner = ("#AD8C60", "#C0A074")
    _add_torus_colored(
        bm_enamel, 0.128, 0.026, 8, 4,
        (0.96, -10.12, z0 + 0.026), (0.0, 0.0, 0.25), hemp_outer,
    )
    _add_torus_colored(
        bm_enamel, 0.076, 0.024, 5, 4,
        (0.96, -10.12, z0 + 0.062), (0.0, 0.0, 0.80), hemp_inner,
    )
    _add_torus_colored(
        bm_enamel, 0.105, 0.024, 6, 4,
        (-0.84, -8.28, z0 + 0.024), (0.0, 0.0, -0.40), hemp_outer,
    )

    # 5. Two Perched Architectural-Maquette Resting Seagulls (~0.18m wingspan)
    _add_resting_seagull(bm_enamel, (px, py, z0 + 0.438), yaw=-0.78, scale=1.0)
    _add_resting_seagull(bm_enamel, BOULDER18_PERCH, yaw=-2.15, scale=1.0)


def _build_koi_pond_habitats(bm_enamel: bmesh.types.BMesh) -> None:
    """Submerged smooth basalt river pebbles, floating lily pads & 2 pale lotus buds."""
    # 1. Apothecary Reflection Pond (`X[-8.31,-4.49], Y[-6.56,-5.92]`, bed=0.810, water=0.865)
    pills_pebbles = (
        ((-8.12, -6.01), 0.052, 0.038, 0.018, 0.30, "#1E2228"),
        ((-7.96, -5.99), 0.044, 0.034, 0.015, 1.15, "#282E36"),
        ((-8.08, -6.47), 0.056, 0.040, 0.019, -0.55, "#1A1E24"),
        ((-6.13, -6.47), 0.048, 0.034, 0.016, 0.72, "#242A32"),
        ((-4.64, -6.01), 0.052, 0.038, 0.018, -0.85, "#1E2228"),
        ((-4.66, -6.46), 0.046, 0.036, 0.016, 0.42, "#2C323B"),
    )
    for xy, rx, ry, h, yaw, hex_c in pills_pebbles:
        _add_river_pebble(bm_enamel, xy, PILLS_BED_Z + 0.001, rx, ry, h, yaw, hex_c)

    pills_pads = (
        ((-8.06, -6.06), 0.086, 0.35, "#4A6E47"),
        ((-7.89, -6.02), 0.066, 1.85, "#5B8055"),
        ((-8.14, -6.20), 0.058, -1.10, "#3F5E3D"),
        ((-6.14, -6.46), 0.054, 0.90, "#52764D"),
        ((-4.72, -6.40), 0.080, 2.40, "#4B6F48"),
        ((-4.64, -6.24), 0.062, -0.45, "#5E8457"),
    )
    for xy, rad, yaw, hex_c in pills_pads:
        _add_notched_lily_pad(bm_enamel, xy, PILLS_WATER_Z + 0.0015, rad, 0.008, yaw, hex_c)
    # Pale-blossom lotus bud #1 resting cleanly atop West cluster anchor pad
    _add_lotus_bud(bm_enamel, (-8.06, -6.06), PILLS_WATER_Z + 0.0105, scale=1.0)

    # 2. JP Onsen Rotenburo Open-Sky Water Edge (clear of travertine slab, engawa, tray, shishi & koi)
    jp_pebbles = (
        ((-8.38, 0.60), 0.088, 0.066, 0.050, 0.40, "#1E2228"),
        ((-8.60, 0.64), 0.074, 0.056, 0.044, -0.75, "#282E36"),
        ((-9.52, 1.50), 0.086, 0.064, 0.048, 1.20, "#1B1F25"),
        ((-9.34, 1.56), 0.076, 0.058, 0.044, -0.30, "#252B33"),
    )
    for xy, rx, ry, h, yaw, hex_c in jp_pebbles:
        _add_river_pebble(bm_enamel, xy, JP_BED_Z + 0.001, rx, ry, h, yaw, hex_c)

    jp_pads = (
        ((-8.36, 0.63), 0.080, 2.20, "#4B6F48"),
        ((-8.52, 0.60), 0.062, 0.65, "#5C8256"),
        ((-8.22, 0.68), 0.056, -1.40, "#3F5E3D"),
        ((-9.50, 1.52), 0.064, 1.15, "#53784E"),
    )
    for xy, rad, yaw, hex_c in jp_pads:
        _add_notched_lily_pad(bm_enamel, xy, JP_WATER_Z + 0.0015, rad, 0.008, yaw, hex_c)
    # Pale-blossom lotus bud #2 resting cleanly atop JP Onsen SE open-sky anchor pad
    _add_lotus_bud(bm_enamel, (-8.36, 0.63), JP_WATER_Z + 0.0105, scale=1.0)


def build_shoreline_wildlife_props(contract: dict | None = None) -> list[bpy.types.Object]:
    """Build static coastal buoy, jetty maritime gear, perched gulls & koi pond habitats."""
    _ = contract  # Coordinates verified directly against world_contract.json & V1 builders
    col_props = ck.get_or_create_collection("Col_Props")

    bm_enamel = bmesh.new()
    bm_cedar = bmesh.new()
    bm_bronze = bmesh.new()
    bm_emissive = bmesh.new()

    _build_harbor_buoy(bm_enamel, bm_bronze, bm_emissive)
    _build_jetty_maritime_props(bm_enamel, bm_cedar, bm_bronze)
    _build_koi_pond_habitats(bm_enamel)

    obj_enamel = ck.bmesh_to_object(
        bm_enamel, "Props_Shoreline_Enamel", "Mat_Miniature_Enamel", col_props, bevel_width=0.0, uv_scale=0.8,
    )
    if obj_enamel.data.color_attributes and "Color" in obj_enamel.data.color_attributes:
        obj_enamel.data.color_attributes.active_color = obj_enamel.data.color_attributes["Color"]

    obj_cedar = ck.bmesh_to_object(
        bm_cedar, "Props_Shoreline_Cedar", "Mat_Cedar_Slat", col_props, bevel_width=0.0, uv_scale=0.8,
    )
    obj_bronze = ck.bmesh_to_object(
        bm_bronze, "Props_Shoreline_Bronze", "Mat_Bronze_Frame", col_props, bevel_width=0.0, uv_scale=0.8,
    )
    obj_beacon = ck.bmesh_to_object(
        bm_emissive, "Props_Shoreline_BeaconGlow", "Mat_Emissive_Warm", col_props, bevel_width=0.0, uv_scale=1.0,
    )

    created = [obj_enamel, obj_cedar, obj_bronze, obj_beacon]
    ck.apply_all_transforms(created)
    return created


def _standalone_verify(
    new_objs: list[bpy.types.Object],
    existing_objs: list[bpy.types.Object],
) -> None:
    """Verify <=4 Col_Props meshes, <=1350 tris, 0 manifold/color issues, 0 BVH overlaps & grounding."""
    from mathutils.bvhtree import BVHTree

    allowed_mats = {"Mat_Miniature_Enamel", "Mat_Cedar_Slat", "Mat_Bronze_Frame", "Mat_Emissive_Warm"}
    total_tris = 0
    non_manifold = 0
    degen_faces = 0
    unpainted_loops = 0

    for obj in new_objs:
        assert obj.type == "MESH", f"Expected mesh, got {obj.type}"
        assert any(c.name == "Col_Props" for c in obj.users_collection), f"{obj.name} not in Col_Props"
        mat_name = obj.data.materials[0].name
        assert mat_name in allowed_mats, f"Forbidden material {mat_name} on {obj.name}"
        me = obj.data
        me.calc_loop_triangles()
        tris = len(me.loop_triangles)
        total_tris += tris
        assert me.uv_layers and me.uv_layers[0].name == "UVMap", f"Missing UVMap on {obj.name}"

        bm = bmesh.new()
        bm.from_mesh(me)
        nm = sum(1 for e in bm.edges if not e.is_manifold)
        dg = sum(1 for f in bm.faces if f.calc_area() < 1e-7)
        non_manifold += nm
        degen_faces += dg
        bm.free()

        if mat_name == "Mat_Miniature_Enamel":
            ca = me.color_attributes.get("Color")
            assert ca is not None, f"Missing Color attribute on {obj.name}"
            for item in ca.data:
                if item.color[0] == 0.0 and item.color[1] == 0.0 and item.color[2] == 0.0:
                    unpainted_loops += 1
        print(f"  [mesh] {obj.name:<28} mat={mat_name:<22} tris={tris:4d} nm={nm} dg={dg}")

    # BVH overlap check against ALL existing scene geometry (terrain, wings, props, water, interiors)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    new_bvhs = [(o.name, BVHTree.FromObject(o, dg)) for o in new_objs if o.type == "MESH"]
    overlaps: list[tuple[str, str, int]] = []
    for ex in existing_objs:
        if ex.type != "MESH" or ex.data is None or len(ex.data.polygons) == 0:
            continue
        ex_bvh = BVHTree.FromObject(ex, dg)
        for nname, nbvh in new_bvhs:
            hits = nbvh.overlap(ex_bvh)
            if hits:
                overlaps.append((nname, ex.name, len(hits)))

    # Verify buoy clearances against island & both ferry/sailboat ellipse specs
    def _edist(x: float, y: float, cx: float, cy: float, rx: float, ry: float) -> float:
        dx, dy = (x - cx) / rx, (y - cy) / ry
        k0 = math.hypot(dx, dy)
        k1 = math.hypot(dx / rx, dy / ry)
        return abs(k0 * (k0 - 1.0) / k1)

    bx, by = BUOY_XY
    d_sail_p = _edist(bx, by, 0.0, 0.0, 16.2, 13.9)
    d_ferry_p = _edist(bx, by, 0.0, 0.0, 19.8, 16.8)
    d_sail_e = _edist(bx, by, -0.8, 0.0, 19.4, 18.2)
    d_ferry_e = _edist(bx, by, -0.8, 0.0, 22.8, 21.4)
    d_boat = math.hypot(bx - 2.2, by - (-10.2))

    # Raycast exact support Z for key grounded anchor points
    paver_bvh = BVHTree.FromObject(bpy.data.objects["Plinth_Tier_Pavers"], dg)
    b18_bvh = BVHTree.FromObject(bpy.data.objects["Boulder_Basalt_18"], dg)
    hit_jetty, _, _, _ = paver_bvh.ray_cast(Vector((-1.06, -8.56, 5.0)), Vector((0.0, 0.0, -1.0)))
    hit_b18, _, _, _ = b18_bvh.ray_cast(Vector((BOULDER18_PERCH[0], BOULDER18_PERCH[1], 5.0)), Vector((0.0, 0.0, -1.0)))
    jetty_gap = abs((JETTY_DECK_Z + 0.001) - hit_jetty.z)
    b18_gap = abs(BOULDER18_PERCH[2] - hit_b18.z)

    print(
        f"[v2_creatures] meshes={len(new_objs)}/4 | tris={total_tris}/1350 | "
        f"nm={non_manifold} dg={degen_faces} unpainted={unpainted_loops} | bvh_overlaps={overlaps}"
    )
    print(
        f"[v2_creatures] buoy=({bx},{by}) boat={d_boat:.2f}m sailP={d_sail_p:.2f}m "
        f"ferryP={d_ferry_p:.2f}m sailEco={d_sail_e:.2f}m ferryEco={d_ferry_e:.2f}m | "
        f"jetty_gap={jetty_gap:.4f}m b18_gap={b18_gap:.4f}m"
    )
    assert len(new_objs) <= 4, f"Exceeded 4 static meshes: {len(new_objs)}"
    assert total_tris <= 1350, f"Exceeded 1,350 tri budget: {total_tris}"
    assert non_manifold == 0, f"Non-manifold edges: {non_manifold}"
    assert degen_faces == 0, f"Degenerate faces: {degen_faces}"
    assert unpainted_loops == 0, f"Unpainted enamel loops: {unpainted_loops}"
    assert not overlaps, f"BVH overlaps with existing geometry: {overlaps}"
    assert min(d_sail_p, d_ferry_p, d_sail_e, d_ferry_e) >= 1.40, "Buoy too close to vessel orbit"
    assert jetty_gap <= 0.005 and b18_gap <= 0.005, "Grounding gap exceeded 5mm"


if __name__ == "__main__":
    import build_east_wing
    import build_foliage_props
    import build_terrain
    import build_west_wing
    import v2_jp_interior
    import v2_west_interior

    bpy.ops.wm.read_factory_settings(use_empty=True)
    contract_data = ck.load_contract()
    existing: list[bpy.types.Object] = []
    existing.extend(build_terrain.build(contract_data))
    existing.extend(build_east_wing.build(contract_data))
    existing.extend(build_west_wing.build(contract_data))
    existing.extend(build_foliage_props.build(contract_data))
    existing.extend(v2_jp_interior.build_jp_interior(contract_data))
    existing.extend(v2_west_interior.build_west_interior(contract_data))

    built = build_shoreline_wildlife_props(contract_data)
    _standalone_verify(built, existing)
    print("[v2_creatures] OK — all geometry, budget, clearance & BVH checks passed.")
