"""V3 Wave 2 Builder #6 (`v3-bld-harbor`): HK Crimson Junk, Skiff Rope & Jetty Arch.

Builds the V3 harbor storytelling suite matching `home-src/research/v3-02-blender-v3.md` §1
and `home-src/world_contract.json` (`<= 2,200` raw tris total, `+2` net GLB draw calls):
  1. `Pivot_HK_Junk` (`Col_Props`, Blender `(-22.70, -1.79, 0.0)` / Three `(-22.70, 0.0, 1.79)`):
     - `HKJunk_Hull_Sails` (`Mat_Miniature_Enamel`, active `Color`, 0 unpainted loops)
     - `Emissive_HKJunk_Lanterns` (`Mat_Emissive_Warm`)
     Iconic HK Aqua Luna / Dukling wooden junk (`2.18m` L x `0.68m` B, bow `+X`, `<= 360` tris).
  2. Skiff Catenary Mooring Rope (`Col_Props`, `+0` draw calls via static batching):
     - `Props_V3_Harbor_Enamel` (`Mat_Miniature_Enamel`) braided hemp catenary + cleat/bow loops
     - `Props_V3_Harbor_Brass` (`Mat_Brass_Warm`) skiff bow mooring eye collar
  3. South Jetty Pierhead Entrance Arch (`Col_Props` + `Col_Emissive`, `+0` draw calls):
     - `Arch_V3_Jetty_Travertine` (`Mat_Travertine_Wall`)
     - `Arch_V3_Jetty_Bronze` (`Mat_Bronze_Frame`)
     - `Arch_V3_Jetty_Brass` (`Mat_Brass_Warm`)
     - `Emissive_V3_Jetty_ArchLanterns` (`Mat_Emissive_Warm`)

Exposes `build_harbor_story(contract=None) -> list[bpy.types.Object]`.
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
    "Pivot_HK_Junk",
    "HKJunk_Hull_Sails",
    "Emissive_HKJunk_Lanterns",
    "Props_V3_Harbor_Enamel",
    "Props_V3_Harbor_Brass",
    "Arch_V3_Jetty_Travertine",
    "Arch_V3_Jetty_Bronze",
    "Arch_V3_Jetty_Brass",
    "Emissive_V3_Jetty_ArchLanterns",
)

JUNK_DEFAULT_BLENDER = (-22.70, -1.79, 0.0)
JUNK_DEFAULT_THREE = (-22.70, 0.0, 1.79)

ROPE_P0 = Vector((1.550, -9.350, 0.838))   # South Jetty SE bronze cleat horn
ROPE_P1 = Vector((3.240, -10.600, 0.335))  # Pivot_Dock_Boat bow mooring ring
ROPE_SAG = Vector((0.08, 0.10, -0.16))     # Zero-clip 3D catenary bow-out & sag

ARCH_Y = -8.02
ARCH_PILLAR_X = 1.26
JETTY_DECK_Z = 0.750
GROUND_GAP = 0.001  # +1mm zero-clip flush contact on Plinth_Tier_Pavers


def _clear_previous() -> None:
    """Remove prior harbor-story objects idempotently."""
    for name in MANAGED_NAMES:
        obj = bpy.data.objects.get(name)
        if obj is not None:
            me = obj.data if obj.type == "MESH" else None
            bpy.data.objects.remove(obj, do_unlink=True)
            if me is not None and me.users == 0:
                bpy.data.meshes.remove(me)


def _pivot_coords(
    contract: dict | None,
    name: str,
    default_blender: tuple[float, float, float],
    default_three: tuple[float, float, float],
) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    if contract:
        for ap in contract.get("ambientPivots", []):
            if ap.get("name") == name:
                bp = tuple(float(v) for v in ap["blenderPos"])
                tp = tuple(float(v) for v in ap["threePos"])
                return (bp[0], bp[1], bp[2]), (tp[0], tp[1], tp[2])
    return default_blender, default_three


def _activate_color_layer(obj: bpy.types.Object) -> None:
    me = obj.data
    if me and me.color_attributes and "Color" in me.color_attributes:
        idx = me.color_attributes.find("Color")
        me.color_attributes.active_color = me.color_attributes["Color"]
        me.color_attributes.active_color_index = idx
        me.color_attributes.render_color_index = idx


def _attach_to_pivot(obj: bpy.types.Object, pivot: bpy.types.Object) -> bpy.types.Object:
    obj.parent = pivot
    obj.matrix_parent_inverse = Matrix.Identity(4)
    obj.location = Vector((0.0, 0.0, 0.0))
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    obj.scale = Vector((1.0, 1.0, 1.0))
    return obj


def _paint_faces(bm: bmesh.types.BMesh, faces: Iterable[bmesh.types.BMFace], hex_str: str) -> None:
    layer = bm.loops.layers.float_color.get("Color") or bm.loops.layers.float_color.new("Color")
    rgba = ck.hex_to_linear_rgba(hex_str, 1.0)
    for f in faces:
        for loop in f.loops:
            loop[layer] = rgba


def _add_painted_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    center: Sequence[float],
    hex_str: str,
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
) -> list[bmesh.types.BMVert]:
    verts = ck.add_box(bm, size, center, rot_euler)
    ck.paint_verts_color(bm, verts, hex_str)
    return verts


def _add_painted_cyl(
    bm: bmesh.types.BMesh,
    r1: float,
    r2: float,
    depth: float,
    segments: int,
    center: Sequence[float],
    hex_str: str,
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
    smooth_sides: bool = False,
) -> list[bmesh.types.BMVert]:
    verts = ck.add_cylinder(bm, r1, r2, depth, segments=segments, center=center, rot_euler=rot_euler)
    ck.paint_verts_color(bm, verts, hex_str)
    if smooth_sides:
        vset = set(verts)
        for v in vset:
            for f in v.link_faces:
                if len(f.verts) == 4 and all(fv in vset for fv in f.verts):
                    f.smooth = True
    return verts


def _add_octahedron(
    bm: bmesh.types.BMesh,
    center: Sequence[float],
    radius: float,
    z_scale: float = 1.2,
) -> list[bmesh.types.BMVert]:
    """Append a watertight 8-tri octahedron lantern globe."""
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])
    r = float(radius)
    rz = r * float(z_scale)
    vt = bm.verts.new((cx, cy, cz + rz))
    vb = bm.verts.new((cx, cy, cz - rz))
    eq = [
        bm.verts.new((cx + r, cy, cz)),
        bm.verts.new((cx, cy + r, cz)),
        bm.verts.new((cx - r, cy, cz)),
        bm.verts.new((cx, cy - r, cz)),
    ]
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((eq[i], eq[j], vt)).smooth = True
        bm.faces.new((eq[j], eq[i], vb)).smooth = True
    return [vt, vb] + eq


def _add_closed_loft(
    bm: bmesh.types.BMesh,
    station_rings: Sequence[Sequence[tuple[float, float, float]]],
    band_colors: Sequence[str],
    cap_start_color: str,
    cap_end_color: str,
    smooth_bands: Sequence[int] = (),
) -> None:
    """Build a watertight multi-station loft and paint every created face explicitly."""
    rings = [[bm.verts.new(pt) for pt in ring] for ring in station_rings]
    n_pt = len(rings[0])
    smooth_set = set(smooth_bands)

    for si in range(len(rings) - 1):
        r0, r1 = rings[si], rings[si + 1]
        for pi in range(n_pt):
            pj = (pi + 1) % n_pt
            f = bm.faces.new((r0[pi], r1[pi], r1[pj], r0[pj]))
            if pi in smooth_set:
                f.smooth = True
            _paint_faces(bm, [f], band_colors[pi])

    f_start = bm.faces.new(tuple(reversed(rings[0])))
    f_end = bm.faces.new(tuple(rings[-1]))
    _paint_faces(bm, [f_start], cap_start_color)
    _paint_faces(bm, [f_end], cap_end_color)


def _sail_point(
    luff_bot: Vector,
    luff_top: Vector,
    leech_bot: Vector,
    leech_top: Vector,
    camber_y: float,
    u: float,
    v: float,
) -> Vector:
    p_luff = luff_bot.lerp(luff_top, v)
    p_leech = leech_bot.lerp(leech_top, v)
    p = p_luff.lerp(p_leech, u)
    p.y -= camber_y * math.sin(math.pi * max(0.0, min(1.0, u))) * (1.0 - 0.18 * v)
    return p


def _add_cambered_lug_sail(
    bm: bmesh.types.BMesh,
    luff_bot: Vector,
    luff_top: Vector,
    leech_bot: Vector,
    leech_top: Vector,
    *,
    camber_y: float,
    half_thick: float = 0.005,
    nu: int = 2,
    nv: int = 1,
    hex_str: str = "#A8382B",
) -> None:
    """Build a closed thin-foil cambered crimson-terracotta battened lug sail."""
    port: list[list[bmesh.types.BMVert]] = []
    stbd: list[list[bmesh.types.BMVert]] = []
    faces: list[bmesh.types.BMFace] = []

    for iv in range(nv + 1):
        v = iv / nv
        row_p: list[bmesh.types.BMVert] = []
        row_s: list[bmesh.types.BMVert] = []
        for iu in range(nu + 1):
            p = _sail_point(luff_bot, luff_top, leech_bot, leech_top, camber_y, iu / nu, v)
            row_p.append(bm.verts.new((p.x, p.y + half_thick, p.z)))
            row_s.append(bm.verts.new((p.x, p.y - half_thick, p.z)))
        port.append(row_p)
        stbd.append(row_s)

    for iv in range(nv):
        for iu in range(nu):
            fp = bm.faces.new((port[iv][iu], port[iv][iu + 1], port[iv + 1][iu + 1], port[iv + 1][iu]))
            fs = bm.faces.new((stbd[iv][iu], stbd[iv + 1][iu], stbd[iv + 1][iu + 1], stbd[iv][iu + 1]))
            fp.smooth = True
            fs.smooth = True
            faces.extend((fp, fs))

    for iu in range(nu):
        faces.append(bm.faces.new((port[0][iu], stbd[0][iu], stbd[0][iu + 1], port[0][iu + 1])))
        faces.append(bm.faces.new((port[nv][iu + 1], stbd[nv][iu + 1], stbd[nv][iu], port[nv][iu])))
    for iv in range(nv):
        faces.append(bm.faces.new((port[iv + 1][0], stbd[iv + 1][0], stbd[iv][0], port[iv][0])))
        faces.append(bm.faces.new((port[iv][nu], stbd[iv][nu], stbd[iv + 1][nu], port[iv + 1][nu])))

    _paint_faces(bm, faces, hex_str)


def _add_cambered_batten(
    bm: bmesh.types.BMesh,
    luff_bot: Vector,
    luff_top: Vector,
    leech_bot: Vector,
    leech_top: Vector,
    *,
    camber_y: float,
    v: float,
    side_r: float = 0.017,
    up_r: float = 0.008,
    overhang: float = 0.016,
    hex_str: str = "#3A251A",
) -> None:
    """Append a watertight 2-segment 3-sided cambered bamboo batten rib proud on both faces (14t)."""
    p0 = _sail_point(luff_bot, luff_top, leech_bot, leech_top, camber_y, 0.0, v)
    pm = _sail_point(luff_bot, luff_top, leech_bot, leech_top, camber_y, 0.5, v)
    p1 = _sail_point(luff_bot, luff_top, leech_bot, leech_top, camber_y, 1.0, v)
    d0 = (pm - p0).normalized()
    d1 = (p1 - pm).normalized()
    pts = (p0 - d0 * overhang, pm, p1 + d1 * overhang)
    tans = (d0, (p1 - p0).normalized(), d1)

    rings: list[list[bmesh.types.BMVert]] = []
    for pt, tan in zip(pts, tans):
        side = tan.cross(Vector((0.0, 0.0, 1.0)))
        if side.length < 1e-5:
            side = Vector((0.0, 1.0, 0.0))
        side.normalize()
        up = side.cross(tan).normalized()
        ring = []
        for k in range(3):
            ang = math.tau * k / 3.0
            ring.append(bm.verts.new(pt + (math.cos(ang) * side_r) * side + (math.sin(ang) * up_r) * up))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = [
        bm.faces.new(tuple(reversed(rings[0]))),
        bm.faces.new(tuple(rings[-1])),
    ]
    for si in range(2):
        r0, r1 = rings[si], rings[si + 1]
        for k in range(3):
            kn = (k + 1) % 3
            faces.append(bm.faces.new((r0[k], r0[kn], r1[kn], r1[k])))
    _paint_faces(bm, faces, hex_str)


def _build_hk_junk(
    col_props: bpy.types.Collection,
    blender_pos: Sequence[float],
    three_pos: Sequence[float],
) -> list[bpy.types.Object]:
    """Build Pivot_HK_Junk (2.18m L x 0.68m B, bow +X, <= 360 tris, strictly 2 child meshes)."""
    pivot = ck.create_pivot("Pivot_HK_Junk", blender_pos, col_props, three_pos=three_pos)
    bm_hull = bmesh.new()

    # 1. 6-station lofted curved dark-teak hull with raised stern poop deck & raked upswept bow (68t)
    #    (sx_sheer, sx_keel, half_beam, z_keel, z_sheer)
    hull_stations = (
        (-1.06, -0.96, 0.220, -0.015, +0.380),
        (-0.56, -0.56, 0.310, -0.088, +0.315),
        (-0.14, -0.14, 0.340, -0.100, +0.200),
        (+0.36, +0.36, 0.305, -0.092, +0.212),
        (+0.80, +0.76, 0.185, -0.050, +0.278),
        (+1.12, +0.96, 0.024, +0.085, +0.340),
    )
    hull_rings: list[list[tuple[float, float, float]]] = []
    for sx, sxk, hb, zk, zs in hull_stations:
        yk = max(0.014, hb * 0.42)
        ys = max(0.020, hb * 0.94)
        zt = zs - 0.044
        sxt = sxk + 0.82 * (sx - sxk)
        hull_rings.append([
            (sxk, -yk, zk),
            (sxk, +yk, zk),
            (sxt, +ys, zt),
            (sx, +hb, zs),
            (sx, -hb, zs),
            (sxt, -ys, zt),
        ])
    _add_closed_loft(
        bm_hull,
        hull_rings,
        band_colors=(
            "#2E1B11",  # submerged keel
            "#4A2E1E",  # port dark-teak hull
            "#C89B54",  # port ochre gunwale trim
            "#6E442A",  # warm teak deck & poop deck
            "#C89B54",  # starboard ochre gunwale trim
            "#4A2E1E",  # starboard dark-teak hull
        ),
        cap_start_color="#4A2E1E",
        cap_end_color="#C89B54",
        smooth_bands=(1, 2, 4, 5),
    )

    # 2. Mid-aft cabin shell (x[-0.62, -0.02], y[-0.21, 0.21], z[0.20, 0.46]) + overhanging roof (24t)
    _add_painted_box(bm_hull, (0.60, 0.42, 0.26), (-0.32, 0.0, 0.33), "#5A3622")
    _add_painted_box(bm_hull, (0.64, 0.46, 0.030), (-0.32, 0.0, 0.472), "#3A251A")

    # 3. Three tapered dark-teak masts: fore (+8 deg), main (0 deg), mizzen (-6 deg) (36t)
    mast_specs = (
        (0.62, 0.14, 1.22, math.radians(+8.0), 0.017, 0.009),
        (0.08, 0.12, 1.68, 0.0, 0.022, 0.010),
        (-0.68, 0.24, 1.04, math.radians(-6.0), 0.015, 0.008),
    )
    for mx, mz0, mh, cant, r1, r2 in mast_specs:
        mcx = mx + 0.5 * mh * math.sin(cant)
        mcz = mz0 + 0.5 * mh * math.cos(cant)
        _add_painted_cyl(bm_hull, r1, r2, mh, 4, (mcx, 0.0, mcz), "#3A251A", (0.0, cant, 0.0), smooth_sides=True)

    # 4. Three closed thin-foil cambered crimson-terracotta fanned lug sails (60t) + 8 bamboo ribs (112t)
    sail_specs = (
        # Fore lug sail (iconic raked junk yard)
        (Vector((0.86, 0.016, 0.41)), Vector((0.85, 0.016, 1.08)),
         Vector((0.36, -0.020, 0.40)), Vector((0.38, -0.014, 1.32)), 0.056, (0.28, 0.68)),
        # Main lug sail (grand Aqua Luna / Dukling centerpiece with 4 crisp bamboo battens)
        (Vector((0.28, 0.018, 0.52)), Vector((0.24, 0.018, 1.34)),
         Vector((-0.46, -0.028, 0.53)), Vector((-0.44, -0.022, 1.76)), 0.072, (0.04, 0.35, 0.66, 0.96)),
        # Mizzen lug sail over raised poop deck
        (Vector((-0.55, 0.014, 0.54)), Vector((-0.58, 0.014, 1.02)),
         Vector((-1.02, -0.020, 0.55)), Vector((-1.08, -0.016, 1.24)), 0.050, (0.28, 0.68)),
    )
    for lb, lt, eb, et, camb, battens in sail_specs:
        _add_cambered_lug_sail(bm_hull, lb, lt, eb, et, camber_y=camb, half_thick=0.005, nu=2, nv=1, hex_str="#A8382B")
        for bv in battens:
            _add_cambered_batten(bm_hull, lb, lt, eb, et, camber_y=camb, v=bv, side_r=0.017, up_r=0.008, hex_str="#3A251A")

    # 5. Slender bow & stern dark-teak lantern staves seated cleanly beneath lantern globes (16t)
    _add_painted_cyl(bm_hull, 0.009, 0.007, 0.105, 3, (-1.04, 0.0, 0.395), "#3A251A")
    _add_painted_cyl(bm_hull, 0.009, 0.007, 0.084, 3, (+1.06, 0.0, 0.320), "#3A251A")

    hull_obj = ck.bmesh_to_object(bm_hull, "HKJunk_Hull_Sails", "Mat_Miniature_Enamel", col_props, uv_scale=0.65)
    _activate_color_layer(hull_obj)
    _attach_to_pivot(hull_obj, pivot)

    # 6. Emissive warm cabin window strips (24t) + hanging stern & bow octahedron lanterns (16t) = 40t
    bm_em = bmesh.new()
    for sy in (-0.216, +0.216):
        ck.add_box(bm_em, (0.44, 0.008, 0.060), (-0.32, sy, 0.365))
    _add_octahedron(bm_em, (-1.04, 0.0, 0.48), 0.024, z_scale=1.2)
    _add_octahedron(bm_em, (+1.06, 0.0, 0.39), 0.022, z_scale=1.2)

    em_obj = ck.bmesh_to_object(bm_em, "Emissive_HKJunk_Lanterns", "Mat_Emissive_Warm", col_props, uv_scale=1.0)
    _attach_to_pivot(em_obj, pivot)
    return [pivot, hull_obj, em_obj]


def _add_tube_along_points(
    bm: bmesh.types.BMesh,
    pts: Sequence[Vector],
    radius: float,
    sides: int,
    hex_pair: tuple[str, str] | None = None,
) -> None:
    """Append a watertight parallel-transport closed tube along 3D polyline `pts`."""
    rings: list[list[bmesh.types.BMVert]] = []
    prev_t: Vector | None = None
    normal = Vector((1.0, 0.0, 0.0))

    n_pts = len(pts)
    for i, pt in enumerate(pts):
        if i == 0:
            tan = (pts[1] - pts[0]).normalized()
        elif i == n_pts - 1:
            tan = (pts[-1] - pts[-2]).normalized()
        else:
            tan = (pts[i + 1] - pts[i - 1]).normalized()

        if prev_t is None:
            ref = Vector((0.0, 1.0, 0.0)) if abs(tan.x) > 0.85 else Vector((1.0, 0.0, 0.0))
            normal = (ref - tan * ref.dot(tan)).normalized()
        else:
            axis = prev_t.cross(tan)
            if axis.length > 1e-6:
                ang = math.acos(max(-1.0, min(1.0, prev_t.dot(tan))))
                normal = (Matrix.Rotation(ang, 3, axis.normalized()) @ normal).normalized()
            normal = (normal - tan * normal.dot(tan)).normalized()
        prev_t = tan
        binorm = tan.cross(normal).normalized()

        ring: list[bmesh.types.BMVert] = []
        for s in range(sides):
            a = math.tau * s / sides
            ring.append(bm.verts.new(pt + (math.cos(a) * normal + math.sin(a) * binorm) * radius))
        rings.append(ring)

    f0 = bm.faces.new(tuple(reversed(rings[0])))
    f1 = bm.faces.new(tuple(rings[-1]))
    if hex_pair is not None:
        _paint_faces(bm, [f0, f1], hex_pair[0])

    for i in range(n_pts - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(sides):
            sn = (s + 1) % sides
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.smooth = True
            if hex_pair is not None:
                _paint_faces(bm, [f], hex_pair[(i + s) % 2])


def _add_elliptical_torus(
    bm: bmesh.types.BMesh,
    major_rx: float,
    major_ry: float,
    minor_r: float,
    major_segs: int,
    minor_segs: int,
    center: Sequence[float],
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
    hex_pair: tuple[str, str] | None = None,
) -> None:
    """Append a closed manifold (optionally elliptical) torus."""
    mat = Matrix.Translation(Vector(center)) @ Euler(rot_euler, "XYZ").to_matrix().to_4x4()
    rings: list[list[bmesh.types.BMVert]] = []
    for i in range(major_segs):
        th = math.tau * i / major_segs
        ct, st = math.cos(th), math.sin(th)
        c_pt = Vector((major_rx * ct, major_ry * st, 0.0))
        rad_dir = Vector((ct / max(major_rx, 1e-4), st / max(major_ry, 1e-4), 0.0)).normalized()
        up_dir = Vector((0.0, 0.0, 1.0))
        ring: list[bmesh.types.BMVert] = []
        for j in range(minor_segs):
            phi = math.tau * j / minor_segs + math.pi / minor_segs
            local_p = c_pt + (math.cos(phi) * rad_dir + math.sin(phi) * up_dir) * minor_r
            ring.append(bm.verts.new(mat @ local_p))
        rings.append(ring)

    for i in range(major_segs):
        inext = (i + 1) % major_segs
        r0, r1 = rings[i], rings[inext]
        for j in range(minor_segs):
            jnext = (j + 1) % minor_segs
            f = bm.faces.new((r0[j], r1[j], r1[jnext], r0[jnext]))
            f.smooth = True
            if hex_pair is not None:
                _paint_faces(bm, [f], hex_pair[(i + j) % 2])


def _build_skiff_mooring_rope(col_props: bpy.types.Collection) -> list[bpy.types.Object]:
    """Build braided hemp 3D catenary mooring rope + cleat turn + skiff brass bow eye collar."""
    hemp_pair = ("#C2A276", "#AE8D62")
    bm_rope = bmesh.new()

    # 1. 12-segment 6-sided closed catenary tube (r = 0.013m) clearing cleat horn, fender & gunwale (152t)
    n_segs = 12
    t_start, t_end = 0.028, 0.972
    pts = []
    for i in range(n_segs + 1):
        t = t_start + (t_end - t_start) * (i / n_segs)
        pts.append(ROPE_P0.lerp(ROPE_P1, t) + ROPE_SAG * math.sin(math.pi * t))
    _add_tube_along_points(bm_rope, pts, radius=0.013, sides=6, hex_pair=hemp_pair)

    # 2. Braided figure-8 / waist wrap neatly encircling SE bronze cleat necks with zero clip (64t)
    _add_elliptical_torus(
        bm_rope,
        major_rx=0.038,
        major_ry=0.092,
        minor_r=0.009,
        major_segs=8,
        minor_segs=4,
        center=(1.550, -9.350, 0.790),
        rot_euler=(0.0, 0.0, 0.0),
        hex_pair=hemp_pair,
    )

    # 3. Braided hemp bow mooring eye splice loop meeting brass bow collar cleanly (48t)
    _add_elliptical_torus(
        bm_rope,
        major_rx=0.013,
        major_ry=0.013,
        minor_r=0.0065,
        major_segs=6,
        minor_segs=4,
        center=(3.218, -10.568, 0.333),
        rot_euler=(0.0, 0.0, math.radians(-22.0)),
        hex_pair=hemp_pair,
    )

    obj_rope = ck.bmesh_to_object(bm_rope, "Props_V3_Harbor_Enamel", "Mat_Miniature_Enamel", col_props, uv_scale=1.2)
    _activate_color_layer(obj_rope)

    # 4. Warm brass bow mooring eye collar mounted cleanly above skiff bow sheer at P1 (48t)
    bm_brass = bmesh.new()
    _add_elliptical_torus(
        bm_brass,
        major_rx=0.020,
        major_ry=0.020,
        minor_r=0.0055,
        major_segs=6,
        minor_segs=4,
        center=(ROPE_P1.x, ROPE_P1.y, ROPE_P1.z),
        rot_euler=(math.radians(90.0), 0.0, math.radians(-22.0)),
    )
    obj_brass = ck.bmesh_to_object(bm_brass, "Props_V3_Harbor_Brass", "Mat_Brass_Warm", col_props, uv_scale=1.2)
    return [obj_rope, obj_brass]


def _add_fluted_pier_shaft(
    bm: bmesh.types.BMesh,
    cx: float,
    cy: float,
    z0: float,
    z1: float,
    half_w: float = 0.100,
    flute_half: float = 0.042,
    flute_depth: float = 0.015,
) -> None:
    """Append a watertight 20-vert classical fluted square pilaster shaft (76 tris)."""
    h = half_w
    f = flute_half
    d = half_w - flute_depth
    # CCW perimeter starting SW corner (-h, -h) with recessed central flute on all 4 faces
    pts = (
        (-h, -h), (-f, -h), (-f, -d), (+f, -d), (+f, -h),
        (+h, -h), (+h, -f), (+d, -f), (+d, +f), (+h, +f),
        (+h, +h), (+f, +h), (+f, +d), (-f, +d), (-f, +h),
        (-h, +h), (-h, +f), (-d, +f), (-d, -f), (-h, -f),
    )
    bot = [bm.verts.new((cx + px, cy + py, z0)) for px, py in pts]
    top = [bm.verts.new((cx + px, cy + py, z1)) for px, py in pts]
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((bot[i], bot[j], top[j], top[i]))
    f_bot = bm.faces.new(tuple(reversed(bot)))
    f_top = bm.faces.new(tuple(top))
    bm.normal_update()
    bmesh.ops.triangulate(bm, faces=[f_bot, f_top], quad_method="BEAUTY", ngon_method="EAR_CLIP")


def _add_square_frustum(
    bm: bmesh.types.BMesh,
    cx: float,
    cy: float,
    z0: float,
    z1: float,
    half0: float,
    half1: float,
) -> None:
    """Append a closed 12-tri tapered square plinth or capital molding."""
    offs = ((-1.0, -1.0), (1.0, -1.0), (1.0, 1.0), (-1.0, 1.0))
    bot = [bm.verts.new((cx + ox * half0, cy + oy * half0, z0)) for ox, oy in offs]
    top = [bm.verts.new((cx + ox * half1, cy + oy * half1, z1)) for ox, oy in offs]
    bm.faces.new(tuple(reversed(bot)))
    bm.faces.new(tuple(top))
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((bot[i], bot[j], top[j], top[i]))


def _add_revolved_solid(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    segments: int,
    center: Sequence[float],
    smooth: bool = True,
) -> None:
    """Append a watertight revolved solid from (radius, dz) profile rings."""
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, dz in profile_rz:
        rings.append([
            bm.verts.new((
                cx + rad * math.cos(math.tau * s / segments),
                cy + rad * math.sin(math.tau * s / segments),
                cz + dz,
            ))
            for s in range(segments)
        ])
    bm.faces.new(tuple(reversed(rings[0])))
    bm.faces.new(tuple(rings[-1]))
    for k in range(len(rings) - 1):
        r0, r1 = rings[k], rings[k + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.smooth = smooth


def _add_segmental_arch_rib(
    bm: bmesh.types.BMesh,
    y_center: float,
    half_span: float,
    z_spring: float,
    z_crown: float,
    half_y: float,
    half_r: float,
    segments: int = 10,
) -> None:
    """Append a watertight circular-arc rectangular bronze arch rib spanning X in [-half_span, +half_span]."""
    rise = z_crown - z_spring
    rad = (half_span * half_span + rise * rise) / (2.0 * rise)
    zc = z_crown - rad
    th_max = math.asin(half_span / rad)

    rings: list[list[bmesh.types.BMVert]] = []
    for i in range(segments + 1):
        th = -th_max + 2.0 * th_max * (i / segments)
        st, ct = math.sin(th), math.cos(th)
        r_in = rad - half_r
        r_out = rad + half_r
        rings.append([
            bm.verts.new((r_in * st, y_center - half_y, zc + r_in * ct)),
            bm.verts.new((r_in * st, y_center + half_y, zc + r_in * ct)),
            bm.verts.new((r_out * st, y_center + half_y, zc + r_out * ct)),
            bm.verts.new((r_out * st, y_center - half_y, zc + r_out * ct)),
        ])
    bm.faces.new(tuple(reversed(rings[0])))
    bm.faces.new(tuple(rings[-1]))
    for i in range(segments):
        r0, r1 = rings[i], rings[i + 1]
        for k in range(4):
            kn = (k + 1) % 4
            bm.faces.new((r0[k], r1[k], r1[kn], r0[kn]))


def _build_jetty_entrance_arch(
    col_props: bpy.types.Collection,
    col_emissive: bpy.types.Collection,
) -> list[bpy.types.Object]:
    """Build classical HK pierhead entrance arch at Y=-8.02, X=+-1.26, Z_base=0.751m."""
    z0 = JETTY_DECK_Z + GROUND_GAP
    ay = ARCH_Y

    # 1. Travertine twin fluted piers + stepped HK pier pediment lintel + cornice dentils (~552t)
    bm_trav = bmesh.new()
    for sx in (-1.0, 1.0):
        px = sx * ARCH_PILLAR_X
        # Single watertight 3-ring stepped base plinth (0.24m footing -> 0.212m chamfered lip)
        plinth_rings = [
            [
                bm_trav.verts.new((px + ox * hw, ay + oy * hw, pz))
                for ox, oy in ((-1.0, -1.0), (1.0, -1.0), (1.0, 1.0), (-1.0, 1.0))
            ]
            for hw, pz in ((0.120, z0), (0.120, z0 + 0.100), (0.106, z0 + 0.170))
        ]
        bm_trav.faces.new(tuple(reversed(plinth_rings[0])))
        bm_trav.faces.new(tuple(plinth_rings[-1]))
        for ri in range(2):
            r0, r1 = plinth_rings[ri], plinth_rings[ri + 1]
            for ci in range(4):
                cj = (ci + 1) % 4
                bm_trav.faces.new((r0[ci], r0[cj], r1[cj], r1[ci]))
        _add_fluted_pier_shaft(bm_trav, px, ay, z0 + 0.168, 2.532, half_w=0.100)
        ck.add_box(bm_trav, (0.22, 0.22, 0.030), (px, ay, 2.545))
        _add_square_frustum(bm_trav, px, ay, 2.560, 2.630, 0.102, 0.132)
        ck.add_box(bm_trav, (0.25, 0.25, 0.090), (px, ay, 2.915))

    # Lintel architrave, frieze fascia, projecting cornice & trapezoidal pediment attic (z=2.63..2.98)
    ck.add_box(bm_trav, (2.82, 0.24, 0.080), (0.0, ay, 2.670))
    ck.add_box(bm_trav, (2.72, 0.20, 0.100), (0.0, ay, 2.760))
    ck.add_box(bm_trav, (2.96, 0.32, 0.060), (0.0, ay, 2.840))

    # Sculpted trapezoidal pediment crest (X=+-0.92 at z=2.87 -> X=+-0.32 at z=2.98)
    ped_bot = [
        bm_trav.verts.new((-0.92, ay - 0.12, 2.870)), bm_trav.verts.new((+0.92, ay - 0.12, 2.870)),
        bm_trav.verts.new((+0.92, ay + 0.12, 2.870)), bm_trav.verts.new((-0.92, ay + 0.12, 2.870)),
    ]
    ped_top = [
        bm_trav.verts.new((-0.32, ay - 0.11, 2.980)), bm_trav.verts.new((+0.32, ay - 0.11, 2.980)),
        bm_trav.verts.new((+0.32, ay + 0.11, 2.980)), bm_trav.verts.new((-0.32, ay + 0.11, 2.980)),
    ]
    bm_trav.faces.new(tuple(reversed(ped_bot)))
    bm_trav.faces.new(tuple(ped_top))
    for i in range(4):
        j = (i + 1) % 4
        bm_trav.faces.new((ped_bot[i], ped_bot[j], ped_top[j], ped_top[i]))

    # 18 crisp cornice dentils framing both South & North elevations (216t)
    for sy_off in (-0.116, +0.116):
        for di in range(-4, 5):
            ck.add_box(bm_trav, (0.055, 0.030, 0.030), (di * 0.30, ay + sy_off, 2.794))

    obj_trav = ck.bmesh_to_object(bm_trav, "Arch_V3_Jetty_Travertine", "Mat_Travertine_Wall", col_props, uv_scale=0.55)

    # 2. Slim blackened-bronze segmental arch rib, spandrel ties, cornice trim & lantern cages (~368t)
    bm_brz = bmesh.new()
    _add_segmental_arch_rib(bm_brz, ay, half_span=1.124, z_spring=2.552, z_crown=2.612, half_y=0.028, half_r=0.012, segments=10)
    for sx in (-1.0, 1.0):
        # Springer corbel shoe cleanly meeting pier necking (|X|=1.148, +2mm clear of 1.150 collar)
        ck.add_box(bm_brz, (0.032, 0.068, 0.056), (sx * 1.132, ay, 2.528))
        # Slim spandrel struts tying arch shoulders to lintel soffit (clear of lanterns at +-1.04)
        ck.add_box(bm_brz, (0.024, 0.024, 0.040), (sx * 0.86, ay, 2.608))
        ck.add_box(bm_brz, (0.024, 0.024, 0.022), (sx * 0.54, ay, 2.617))
        # Pier heritage plaque brackets on South & North pier faces (+2mm clear of shaft)
        for sy_off in (-0.108, +0.108):
            ck.add_box(bm_brz, (0.11, 0.012, 0.16), (sx * ARCH_PILLAR_X, ay + sy_off, 1.62))
        # Suspended bronze pierhead lantern hood, bottom saucer & twin side bail straps at X=+-1.04
        lx = sx * 1.04
        _add_revolved_solid(bm_brz, ((0.064, 0.0), (0.036, 0.014), (0.016, 0.021)), 6, (lx, ay, 2.526), smooth=False)
        _add_revolved_solid(bm_brz, ((0.014, 0.0), (0.046, 0.012)), 6, (lx, ay, 2.418), smooth=False)
        for bx_off in (-0.056, +0.056):
            ck.add_box(bm_brz, (0.010, 0.012, 0.102), (lx + bx_off, ay, 2.478))

    # Frieze heritage signboard plaques & bronze accent rails (+2mm proud of frieze Y=ay+-0.100)
    for sy_off in (-0.108, +0.108):
        ck.add_box(bm_brz, (0.96, 0.012, 0.050), (0.0, ay + sy_off, 2.750))
        ck.add_box(bm_brz, (2.66, 0.012, 0.010), (0.0, ay + sy_off, 2.718))

    obj_brz = ck.bmesh_to_object(bm_brz, "Arch_V3_Jetty_Bronze", "Mat_Bronze_Frame", col_props, uv_scale=0.8)

    # 3. Warm brass classical urn finials atop both piers + central pediment marine crest (124t)
    bm_brass = bmesh.new()
    pier_finial = ((0.066, 0.0), (0.034, 0.028), (0.056, 0.095), (0.012, 0.210))
    for sx in (-1.0, 1.0):
        _add_revolved_solid(bm_brass, pier_finial, 6, (sx * ARCH_PILLAR_X, ay, 2.962), smooth=True)
    crest_finial = ((0.058, 0.0), (0.044, 0.055), (0.010, 0.150))
    _add_revolved_solid(bm_brass, crest_finial, 6, (0.0, ay, 2.982), smooth=True)

    obj_brass = ck.bmesh_to_object(bm_brass, "Arch_V3_Jetty_Brass", "Mat_Brass_Warm", col_props, uv_scale=0.9)

    # 4. Twin suspended warm 2500K pierhead lantern globes at (+-1.04, -8.02, 2.48) (88t, Col_Emissive)
    bm_em = bmesh.new()
    lamp_profile = ((0.036, -0.048), (0.048, -0.008), (0.044, +0.044))
    for sx in (-1.0, 1.0):
        _add_revolved_solid(bm_em, lamp_profile, 8, (sx * 1.04, ay, 2.480), smooth=True)

    obj_em = ck.bmesh_to_object(bm_em, "Emissive_V3_Jetty_ArchLanterns", "Mat_Emissive_Warm", col_emissive, uv_scale=1.0)
    return [obj_trav, obj_brz, obj_brass, obj_em]


def build_harbor_story(contract: dict | None = None) -> list[bpy.types.Object]:
    """Build Pivot_HK_Junk, Skiff Catenary Mooring Rope & South Jetty Pierhead Entrance Arch."""
    _clear_previous()
    col_props = ck.get_or_create_collection("Col_Props")
    col_emissive = ck.get_or_create_collection("Col_Emissive")

    junk_b, junk_t = _pivot_coords(contract, "Pivot_HK_Junk", JUNK_DEFAULT_BLENDER, JUNK_DEFAULT_THREE)
    created: list[bpy.types.Object] = []
    created.extend(_build_hk_junk(col_props, junk_b, junk_t))
    created.extend(_build_skiff_mooring_rope(col_props))
    created.extend(_build_jetty_entrance_arch(col_props, col_emissive))

    ck.apply_all_transforms(created)
    return created


build = build_harbor_story


def _edist(x: float, y: float, cx: float, cy: float, rx: float, ry: float) -> float:
    dx, dy = (x - cx) / rx, (y - cy) / ry
    k0 = math.hypot(dx, dy)
    k1 = math.hypot(dx / rx, dy / ry)
    return abs(k0 * (k0 - 1.0) / k1)


def _audit_mesh(obj: bpy.types.Object) -> dict:
    me = obj.data
    me.calc_loop_triangles()
    tris = len(me.loop_triangles)
    assert me.uv_layers and me.uv_layers[0].name == "UVMap", f"Missing UVMap on {obj.name}"

    bm = bmesh.new()
    bm.from_mesh(me)
    nm = sum(1 for e in bm.edges if not e.is_manifold)
    dg = sum(1 for f in bm.faces if f.calc_area() < 1e-7)
    xs = [v.co.x for v in bm.verts]
    ys = [v.co.y for v in bm.verts]
    zs = [v.co.z for v in bm.verts]
    bm.free()

    mat_name = me.materials[0].name if me.materials else ""
    unpainted = 0
    if mat_name == "Mat_Miniature_Enamel":
        ca = me.color_attributes.get("Color")
        assert ca is not None and me.color_attributes.active_color == ca, f"Missing active Color on {obj.name}"
        for d in ca.data:
            if float(d.color[3]) < 0.99 or (d.color[0] == 0.0 and d.color[1] == 0.0 and d.color[2] == 0.0):
                unpainted += 1
    return {
        "name": obj.name,
        "mat": mat_name,
        "tris": tris,
        "nm": nm,
        "dg": dg,
        "unpainted": unpainted,
        "bx": (round(min(xs), 4), round(max(xs), 4)),
        "by": (round(min(ys), 4), round(max(ys), 4)),
        "bz": (round(min(zs), 4), round(max(zs), 4)),
    }


def _standalone_verify(new_objs: list[bpy.types.Object], existing_objs: list[bpy.types.Object]) -> None:
    from mathutils.bvhtree import BVHTree
    import v2_creatures

    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()

    piv = bpy.data.objects["Pivot_HK_Junk"]
    drift = (piv.matrix_world.translation - Vector(JUNK_DEFAULT_BLENDER)).length
    kids = [c for c in piv.children if c.type == "MESH"]
    junk_audits = [_audit_mesh(c) for c in kids]
    junk_tris = sum(a["tris"] for a in junk_audits)
    print(f"[v3_harbor] Pivot_HK_Junk pos={tuple(round(v, 4) for v in piv.matrix_world.translation)} drift={drift:.6f}m kids={len(kids)} tris={junk_tris}/360")
    assert drift <= 1e-6, f"Pivot_HK_Junk drift {drift}"
    assert len(kids) <= 2, f"Pivot_HK_Junk child count {len(kids)} > 2"
    assert junk_tris <= 360, f"Pivot_HK_Junk tris {junk_tris} > 360"

    mesh_objs = [o for o in new_objs if o.type == "MESH"]
    total_tris = 0
    for obj in mesh_objs:
        a = _audit_mesh(obj)
        total_tris += a["tris"]
        print(f"  [mesh] {a['name']:<30} mat={a['mat']:<21} tris={a['tris']:4d} nm={a['nm']} dg={a['dg']} unp={a['unpainted']} z={a['bz']}")
        assert a["nm"] == 0, f"{a['name']} non-manifold: {a['nm']}"
        assert a["dg"] == 0, f"{a['name']} degenerate: {a['dg']}"
        assert a["unpainted"] == 0, f"{a['name']} unpainted loops: {a['unpainted']}"
    assert total_tris <= 2200, f"Total v3_harbor_story tris {total_tris} > 2200"

    def _world_bvh(obj: bpy.types.Object) -> BVHTree:
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        bm.transform(obj.matrix_world)
        tree = BVHTree.FromBMesh(bm)
        bm.free()
        return tree

    new_bvhs = [(o.name, _world_bvh(o)) for o in mesh_objs]
    overlaps: list[tuple[str, str, int]] = []
    for ex in existing_objs:
        if ex.type != "MESH" or ex.data is None or len(ex.data.polygons) == 0:
            continue
        ex_bvh = _world_bvh(ex)
        for nname, nbvh in new_bvhs:
            hits = nbvh.overlap(ex_bvh)
            if hits:
                overlaps.append((nname, ex.name, len(hits)))
    for i in range(len(new_bvhs)):
        for j in range(i + 1, len(new_bvhs)):
            hits = new_bvhs[i][1].overlap(new_bvhs[j][1])
            if hits:
                overlaps.append((new_bvhs[i][0], new_bvhs[j][0], len(hits)))

    paver_bvh = BVHTree.FromObject(bpy.data.objects["Plinth_Tier_Pavers"], dg)
    hit_l, _, _, _ = paver_bvh.ray_cast(Vector((-ARCH_PILLAR_X, ARCH_Y, 5.0)), Vector((0.0, 0.0, -1.0)))
    hit_r, _, _, _ = paver_bvh.ray_cast(Vector((+ARCH_PILLAR_X, ARCH_Y, 5.0)), Vector((0.0, 0.0, -1.0)))
    gap_arch = max(abs((JETTY_DECK_Z + GROUND_GAP) - hit_l.z), abs((JETTY_DECK_Z + GROUND_GAP) - hit_r.z))

    bx, by = v2_creatures.BUOY_XY
    d_sail = _edist(bx, by, 0.0, 0.0, 16.2, 13.9)
    d_ferry = _edist(bx, by, 0.0, 0.0, 19.8, 16.8)
    d_junk = _edist(bx, by, 0.0, 0.0, 22.8, 19.6)
    d_sail_e = _edist(bx, by, -0.8, 0.0, 19.4, 18.2)
    d_ferry_e = _edist(bx, by, -0.8, 0.0, 22.8, 21.4)
    min_buoy = min(d_sail, d_ferry, d_junk, d_sail_e, d_ferry_e)

    print(f"[v3_harbor] total_tris={total_tris}/2200 | arch_gap={gap_arch:.4f}m | bvh_overlaps={overlaps}")
    print(f"[v3_harbor] buoy={v2_creatures.BUOY_XY} sail={d_sail:.2f}m ferry={d_ferry:.2f}m junk={d_junk:.2f}m min={min_buoy:.2f}m")
    assert not overlaps, f"BVH overlaps found: {overlaps}"
    assert gap_arch <= 0.005, f"Arch grounding gap {gap_arch:.4f}m > 5mm"
    assert v2_creatures.BUOY_XY == (12.00, -11.50), f"Unexpected BUOY_XY: {v2_creatures.BUOY_XY}"
    assert min_buoy >= 1.40, f"Relocated buoy min clearance {min_buoy:.2f}m < 1.40m"


if __name__ == "__main__":
    import build_foliage_props
    import build_terrain
    import v2_codex_props
    import v2_creatures
    import v2_figures
    import v2_maritime

    bpy.ops.wm.read_factory_settings(use_empty=True)
    contract_data = ck.load_contract()
    existing: list[bpy.types.Object] = []
    existing.extend(build_terrain.build(contract_data))
    existing.extend(build_foliage_props.build(contract_data))
    existing.extend(v2_creatures.build_shoreline_wildlife_props(contract_data))
    existing.extend(v2_figures.build_figures(contract_data))
    existing.extend(v2_codex_props.build_codex_props(contract_data))
    existing.extend(v2_maritime.build_maritime(contract_data))

    built = build_harbor_story(contract_data)
    _standalone_verify(built, existing)
    print("[v3_harbor_story] ALL SELF-TESTS PASSED.")
