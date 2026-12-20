"""Wave 3 Builder #11 (`v2-bld-maritime`): Harbor Coastal Vessels (`Col_Props`).

Builds 2 iconic Hong Kong coastal architectural-maquette vessels aligned to
`world_contract.json` & `research/v2-01-ecology.md`:
  1. `Pivot_Star_Ferry` at Blender (16.34, -14.11, 0.0) / Three.js (16.34, 0.0, 14.11)
     - `StarFerry_Hull` (`Mat_Miniature_Enamel`) + `Emissive_StarFerry_Cabin`
       (`Mat_Emissive_Warm`), combined <= 420 tris.
  2. `Pivot_Harbor_Sailboat` at Blender (-14.44, -12.95, 0.0) / Three.js (-14.44, 0.0, 12.95)
     - `Sailboat_Hull_Sails` (`Mat_Miniature_Enamel`) + `Emissive_Sailboat_Lantern`
       (`Mat_Emissive_Warm`), combined <= 300 tris.

Forward axis convention (matching `v2-01-ecology.md` & glTF `export_yup=True`):
  - Local `+X` = Bow / Forward (both Blender & Three.js)
  - Local `-X` = Stern / Aft
  - Local `+Y` (Blender) = `-Z` (Three.js) = Port
  - Local `+Z` (Blender) = `+Y` (Three.js) = Up, Waterline = `0.0`
"""
from __future__ import annotations

import math
import sys
from pathlib import Path
from typing import Sequence

import bmesh
import bpy
from mathutils import Euler, Vector

BLENDER_DIR = Path(__file__).resolve().parent
if str(BLENDER_DIR) not in sys.path:
    sys.path.insert(0, str(BLENDER_DIR))

import common_kit as ck  # noqa: E402

MANAGED_NAMES = (
    "Pivot_Star_Ferry",
    "StarFerry_Hull",
    "Emissive_StarFerry_Cabin",
    "Pivot_Harbor_Sailboat",
    "Sailboat_Hull_Sails",
    "Emissive_Sailboat_Lantern",
)


def _clear_previous() -> None:
    """Remove any prior maritime pivot/mesh objects idempotently."""
    for name in MANAGED_NAMES:
        obj = bpy.data.objects.get(name)
        if obj is not None:
            bpy.data.objects.remove(obj, do_unlink=True)


def _activate_color_layer(obj: bpy.types.Object) -> None:
    me = obj.data
    if me and me.color_attributes and "Color" in me.color_attributes:
        me.color_attributes.active_color = me.color_attributes["Color"]


def _attach_to_pivot(obj: bpy.types.Object, pivot: bpy.types.Object) -> bpy.types.Object:
    obj.parent = pivot
    obj.location = Vector((0.0, 0.0, 0.0))
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    obj.scale = Vector((1.0, 1.0, 1.0))
    return obj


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
    z_scale: float = 1.15,
) -> list[bmesh.types.BMVert]:
    """Append a watertight 8-tri octahedron lantern globe (0 non-manifold edges)."""
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])
    r = float(radius)
    rz = r * float(z_scale)
    v_top = bm.verts.new((cx, cy, cz + rz))
    v_bot = bm.verts.new((cx, cy, cz - rz))
    eq = [
        bm.verts.new((cx + r, cy, cz)),
        bm.verts.new((cx, cy + r, cz)),
        bm.verts.new((cx - r, cy, cz)),
        bm.verts.new((cx, cy - r, cz)),
    ]
    for i in range(4):
        j = (i + 1) % 4
        f_up = bm.faces.new((eq[i], eq[j], v_top))
        f_dn = bm.faces.new((eq[j], eq[i], v_bot))
        f_up.smooth = True
        f_dn.smooth = True
    return [v_top, v_bot] + eq


def _add_closed_loft(
    bm: bmesh.types.BMesh,
    station_rings: Sequence[Sequence[tuple[float, float, float]]],
    band_colors: Sequence[str],
    cap_start_color: str,
    cap_end_color: str,
    smooth_bands: Sequence[int] = (),
) -> list[list[bmesh.types.BMVert]]:
    """Build a watertight multi-station loft and paint each band via `ck.paint_verts_color`."""
    rings = [[bm.verts.new(pt) for pt in ring] for ring in station_rings]
    n_st = len(rings)
    n_pt = len(rings[0])
    smooth_set = set(smooth_bands)

    for si in range(n_st - 1):
        r0, r1 = rings[si], rings[si + 1]
        for pi in range(n_pt):
            pj = (pi + 1) % n_pt
            f = bm.faces.new((r0[pi], r1[pi], r1[pj], r0[pj]))
            if pi in smooth_set:
                f.smooth = True

    bm.faces.new(tuple(reversed(rings[0])))
    bm.faces.new(tuple(rings[-1]))

    for pi, hex_str in enumerate(band_colors):
        pj = (pi + 1) % n_pt
        band_verts = [r[pi] for r in rings] + [r[pj] for r in rings]
        ck.paint_verts_color(bm, band_verts, hex_str)

    ck.paint_verts_color(bm, rings[0], cap_start_color)
    ck.paint_verts_color(bm, rings[-1], cap_end_color)
    return rings


def _add_tiered_loft(
    bm: bmesh.types.BMesh,
    station_rings: Sequence[Sequence[tuple[float, float, float]]],
    tier_colors: Sequence[str],
    cap_bot_color: str,
    cap_top_color: str,
    smooth_sides: bool = False,
) -> list[list[bmesh.types.BMVert]]:
    """Build a watertight stacked-tier loft painting each vertical band via `ck.paint_verts_color`."""
    rings = [[bm.verts.new(pt) for pt in ring] for ring in station_rings]
    n_st = len(rings)
    n_pt = len(rings[0])

    for si in range(n_st - 1):
        r0, r1 = rings[si], rings[si + 1]
        for pi in range(n_pt):
            pj = (pi + 1) % n_pt
            f = bm.faces.new((r0[pi], r0[pj], r1[pj], r1[pi]))
            if smooth_sides:
                f.smooth = True

    bm.faces.new(tuple(reversed(rings[0])))
    bm.faces.new(tuple(rings[-1]))

    for si, hex_str in enumerate(tier_colors):
        ck.paint_verts_color(bm, rings[si] + rings[si + 1], hex_str)
    ck.paint_verts_color(bm, rings[0], cap_bot_color)
    ck.paint_verts_color(bm, rings[-1], cap_top_color)
    return rings


def _add_cambered_sail(
    bm: bmesh.types.BMesh,
    luff_bot: Vector,
    luff_top: Vector,
    leech_bot: Vector,
    leech_top: Vector,
    *,
    nu: int,
    nv: int,
    camber_y: float,
    half_thick: float,
    roach_x: float,
    hex_str: str,
) -> list[bmesh.types.BMVert]:
    """Build a watertight billowing cambered foil sail with non-degenerate headboard."""
    port: list[list[bmesh.types.BMVert]] = []
    stbd: list[list[bmesh.types.BMVert]] = []
    all_verts: list[bmesh.types.BMVert] = []

    for iv in range(nv + 1):
        v = iv / nv
        p_luff = luff_bot.lerp(luff_top, v)
        p_leech = leech_bot.lerp(leech_top, v)
        roach = roach_x * math.sin(math.pi * v)
        row_p: list[bmesh.types.BMVert] = []
        row_s: list[bmesh.types.BMVert] = []
        for iu in range(nu + 1):
            u = iu / nu
            p = p_luff.lerp(p_leech, u)
            p.x += roach * u
            belly = math.sin(math.pi * u) * (1.0 - 0.35 * v)
            p.y -= camber_y * belly
            vp = bm.verts.new((p.x, p.y + half_thick, p.z))
            vs = bm.verts.new((p.x, p.y - half_thick, p.z))
            row_p.append(vp)
            row_s.append(vs)
            all_verts.extend((vp, vs))
        port.append(row_p)
        stbd.append(row_s)

    for iv in range(nv):
        for iu in range(nu):
            fp = bm.faces.new((port[iv][iu], port[iv][iu + 1], port[iv + 1][iu + 1], port[iv + 1][iu]))
            fs = bm.faces.new((stbd[iv][iu], stbd[iv + 1][iu], stbd[iv + 1][iu + 1], stbd[iv][iu + 1]))
            fp.smooth = True
            fs.smooth = True

    for iu in range(nu):
        bm.faces.new((port[0][iu], stbd[0][iu], stbd[0][iu + 1], port[0][iu + 1]))
        bm.faces.new((port[nv][iu + 1], stbd[nv][iu + 1], stbd[nv][iu], port[nv][iu]))
    for iv in range(nv):
        bm.faces.new((port[iv + 1][0], stbd[iv + 1][0], stbd[iv][0], port[iv][0]))
        bm.faces.new((port[iv][nu], stbd[iv][nu], stbd[iv + 1][nu], port[iv + 1][nu]))

    ck.paint_verts_color(bm, all_verts, hex_str)
    return all_verts


def _build_star_ferry(
    col_props: bpy.types.Collection,
    blender_pos: Sequence[float],
    three_pos: Sequence[float],
) -> list[bpy.types.Object]:
    """Build Pivot_Star_Ferry (~2.06m L x 0.66m B, bow +X, <= 420 tris, 2 child meshes)."""
    pivot = ck.create_pivot("Pivot_Star_Ferry", blender_pos, col_props, three_pos=three_pos)
    bm_hull = bmesh.new()

    # 1. Symmetrical double-ended hull loft (6 stations x 8 pts = 92 tris)
    #    Emerald green lower hull (#1A6B49), cream waterline boot-stripe (#F2E7D3), warm deck
    stations_spec = (
        (-1.03, 0.016),
        (-0.74, 0.252),
        (-0.34, 0.330),
        (+0.34, 0.330),
        (+0.74, 0.252),
        (+1.03, 0.016),
    )
    hull_rings: list[list[tuple[float, float, float]]] = []
    for sx, b_deck in stations_spec:
        u = abs(sx) / 1.03
        z_keel = -0.085 + 0.032 * (u**2.4)
        z_wl0 = -0.014 + 0.008 * (u**2.0)
        z_wl1 = +0.028 + 0.010 * (u**2.0)
        z_deck = +0.158 + 0.032 * (u**2.2)
        y_k = max(0.010, b_deck * 0.52)
        y_w0 = max(0.013, b_deck * 0.86)
        y_w1 = max(0.014, b_deck * 0.92)
        y_d = max(0.016, b_deck)
        hull_rings.append([
            (sx, -y_k, z_keel),
            (sx, +y_k, z_keel),
            (sx, +y_w0, z_wl0),
            (sx, +y_w1, z_wl1),
            (sx, +y_d, z_deck),
            (sx, -y_d, z_deck),
            (sx, -y_w1, z_wl1),
            (sx, -y_w0, z_wl0),
        ])
    _add_closed_loft(
        bm_hull,
        hull_rings,
        band_colors=(
            "#113B29",  # keel bottom
            "#144D35",  # port lower bilge
            "#F2E7D3",  # port cream waterline stripe
            "#1A6B49",  # port emerald lower hull
            "#9E7B52",  # warm teak main deck
            "#1A6B49",  # starboard emerald lower hull
            "#F2E7D3",  # starboard cream waterline stripe
            "#144D35",  # starboard lower bilge
        ),
        cap_start_color="#1A6B49",
        cap_end_color="#1A6B49",
        smooth_bands=(1, 2, 3, 5, 6, 7),
    )

    # 2. Lower cabin core (12t), tapered double-ended upper deck slab (28t), upper cabin (12t)
    _add_painted_box(bm_hull, (1.16, 0.44, 0.200), (0.0, 0.0, 0.255), "#F2E7D3")
    deck_rings = [
        [(dx, -hy, 0.352), (dx, +hy, 0.352), (dx, +hy, 0.386), (dx, -hy, 0.386)]
        for dx, hy in ((-0.84, 0.195), (-0.58, 0.325), (+0.58, 0.325), (+0.84, 0.195))
    ]
    _add_closed_loft(
        bm_hull,
        deck_rings,
        band_colors=("#DFD6C4", "#F5EFE4", "#C8B392", "#F5EFE4"),
        cap_start_color="#F5EFE4",
        cap_end_color="#F5EFE4",
    )
    _add_painted_box(bm_hull, (1.04, 0.38, 0.195), (0.0, 0.0, 0.4805), "#F4EDE0")

    # 3. Upper promenade cream waist rails (24t), brass top handrails (24t),
    #    grounded bow/stern end parapets (24t), and 4 slender corner roof stanchions (32t)
    for sgn in (-1.0, 1.0):
        _add_painted_box(bm_hull, (1.16, 0.022, 0.072), (0.0, sgn * 0.305, 0.422), "#F2E7D3")
        _add_painted_box(bm_hull, (1.18, 0.028, 0.018), (0.0, sgn * 0.306, 0.464), "#C9A45C")
        _add_painted_box(bm_hull, (0.024, 0.37, 0.088), (sgn * 0.812, 0.0, 0.428), "#F2E7D3")
    for sx in (-0.56, 0.56):
        for sy in (-0.295, 0.295):
            _add_painted_cyl(bm_hull, 0.013, 0.013, 0.194, 3, (sx, sy, 0.479), "#2A2623")

    # 4. Curved barrel-vaulted upper passenger canopy roof (20 tris)
    roof_rings = [
        [
            (rx, -0.310, 0.572),
            (rx, +0.310, 0.572),
            (rx, +0.310, 0.592),
            (rx, +0.145, 0.628),
            (rx, -0.145, 0.628),
            (rx, -0.310, 0.592),
        ]
        for rx in (-0.74, +0.74)
    ]
    _add_closed_loft(
        bm_hull,
        roof_rings,
        band_colors=("#DFD6C4", "#1A6B49", "#F7F3EA", "#F7F3EA", "#F7F3EA", "#1A6B49"),
        cap_start_color="#F7F3EA",
        cap_end_color="#F7F3EA",
        smooth_bands=(2, 3, 4),
    )

    # 5. Twin symmetrical pilot houses fore (+X) & aft (-X) with overhanging emerald visors (40 tris)
    for sx in (-0.50, +0.50):
        wh_rings = [
            [(sx - hx, -hy, z), (sx + hx, -hy, z), (sx + hx, +hy, z), (sx - hx, +hy, z)]
            for hx, hy, z in (
                (0.115, 0.155, 0.615),
                (0.110, 0.148, 0.728),
                (0.132, 0.172, 0.756),
            )
        ]
        _add_tiered_loft(
            bm_hull,
            wh_rings,
            tier_colors=("#F2E7D3", "#1A6B49"),
            cap_bot_color="#F2E7D3",
            cap_top_color="#262B30",
        )

    # 6. Iconic golden-amber central smokestack funnel with dark top band (44 tris)
    funnel_rings: list[list[tuple[float, float, float]]] = []
    for rx, ry, fz in (
        (0.092, 0.068, 0.618),
        (0.085, 0.063, 0.808),
        (0.081, 0.060, 0.888),
    ):
        ring = []
        for k in range(8):
            ang = k * (math.tau / 8.0)
            ring.append((rx * math.cos(ang), ry * math.sin(ang), fz))
        funnel_rings.append(ring)
    _add_tiered_loft(
        bm_hull,
        funnel_rings,
        tier_colors=("#D6983A", "#1E2228"),
        cap_bot_color="#D6983A",
        cap_top_color="#14171B",
        smooth_sides=True,
    )

    hull_obj = ck.bmesh_to_object(bm_hull, "StarFerry_Hull", "Mat_Miniature_Enamel", col_props)
    _activate_color_layer(hull_obj)
    _attach_to_pivot(hull_obj, pivot)

    # 7. Emissive warm cabin windows + twin pilot bridge glows + port/starboard lanterns (64 tris)
    bm_em = bmesh.new()
    ck.add_box(bm_em, (0.94, 0.456, 0.072), (0.0, 0.0, 0.275))
    ck.add_box(bm_em, (0.84, 0.396, 0.082), (0.0, 0.0, 0.495))
    for sx in (-0.50, +0.50):
        ck.add_box(bm_em, (0.236, 0.240, 0.044), (sx, 0.0, 0.695))
    for sy in (-0.328, +0.328):
        _add_octahedron(bm_em, (0.0, sy, 0.532), 0.025, z_scale=1.15)

    em_obj = ck.bmesh_to_object(bm_em, "Emissive_StarFerry_Cabin", "Mat_Emissive_Warm", col_props)
    _attach_to_pivot(em_obj, pivot)
    return [pivot, hull_obj, em_obj]


def _build_harbor_sailboat(
    col_props: bpy.types.Collection,
    blender_pos: Sequence[float],
    three_pos: Sequence[float],
) -> list[bpy.types.Object]:
    """Build Pivot_Harbor_Sailboat (~1.58m L x 0.48m B, bow +X, <= 300 tris, 2 child meshes)."""
    pivot = ck.create_pivot("Pivot_Harbor_Sailboat", blender_pos, col_props, three_pos=three_pos)
    bm_hull = bmesh.new()

    # 1. Sleek tapered cruising sloop hull (6 stations x 6 pts = 68 tris)
    #    Navy-slate topsides (#1F3447), crisp white sheer stripe (#F5F0E6), warm teak deck (#8C5D38)
    hull_stations = (
        (-0.78, 0.148, -0.028, +0.132),
        (-0.48, 0.222, -0.088, +0.120),
        (-0.14, 0.240, -0.100, +0.118),
        (+0.22, 0.205, -0.086, +0.132),
        (+0.54, 0.118, -0.048, +0.156),
        (+0.80, 0.010, +0.022, +0.186),
    )
    hull_rings: list[list[tuple[float, float, float]]] = []
    for sx, hb, zk, zs in hull_stations:
        yk = max(0.008, hb * 0.26)
        ys = max(0.009, hb * 0.94)
        hull_rings.append([
            (sx, -yk, zk),
            (sx, +yk, zk),
            (sx, +ys, zs - 0.032),
            (sx, +hb, zs),
            (sx, -hb, zs),
            (sx, -ys, zs - 0.032),
        ])
    _add_closed_loft(
        bm_hull,
        hull_rings,
        band_colors=(
            "#132230",  # underwater keel bottom
            "#1F3447",  # port navy-slate hull
            "#F5F0E6",  # port crisp white sheer stripe
            "#8C5D38",  # warm teak cockpit & foredeck
            "#F5F0E6",  # starboard crisp white sheer stripe
            "#1F3447",  # starboard navy-slate hull
        ),
        cap_start_color="#1F3447",
        cap_end_color="#1F3447",
        smooth_bands=(1, 2, 4, 5),
    )

    # 2. Streamlined low-profile ivory coachroof cabin trunk (20 tris)
    coach_rings = [
        [(cx, -hy, zb), (cx, +hy, zb), (cx, +hy * 0.88, zt), (cx, -hy * 0.88, zt)]
        for cx, hy, zb, zt in (
            (-0.14, 0.130, 0.110, 0.232),
            (+0.16, 0.122, 0.120, 0.238),
            (+0.34, 0.072, 0.132, 0.190),
        )
    ]
    _add_closed_loft(
        bm_hull,
        coach_rings,
        band_colors=("#8C5D38", "#EAE2D3", "#F4EDE0", "#EAE2D3"),
        cap_start_color="#8C5D38",
        cap_end_color="#F4EDE0",
    )

    # 3. Warm teak cockpit benches (24t) + stern helm tiller (12t)
    for sy in (-0.142, +0.142):
        _add_painted_box(bm_hull, (0.46, 0.056, 0.048), (-0.41, sy, 0.140), "#8C5D38")
    _add_painted_box(bm_hull, (0.24, 0.022, 0.022), (-0.62, 0.0, 0.168), "#8C5D38", (0.0, -0.14, 0.0))

    # 4. Slender blackened-bronze mast (20t), boom (12t), and spreader bar (12t)
    _add_painted_cyl(bm_hull, 0.015, 0.008, 1.44, 6, (0.14, 0.0, 0.94), "#2A2623", smooth_sides=True)
    _add_painted_box(bm_hull, (0.76, 0.018, 0.022), (-0.24, -0.028, 0.345), "#2A2623", (0.0, 0.0, -0.075))
    _add_painted_box(bm_hull, (0.012, 0.18, 0.012), (0.142, 0.0, 1.04), "#2A2623")

    # 5. Softly cambered cream mainsail (44t) + foresail jib (32t), closed watertight foils
    _add_cambered_sail(
        bm_hull,
        luff_bot=Vector((0.120, 0.0, 0.362)),
        luff_top=Vector((0.120, 0.0, 1.610)),
        leech_bot=Vector((-0.615, -0.056, 0.362)),
        leech_top=Vector((0.095, -0.004, 1.610)),
        nu=3,
        nv=2,
        camber_y=0.078,
        half_thick=0.005,
        roach_x=-0.045,
        hex_str="#F4EDE0",
    )
    _add_cambered_sail(
        bm_hull,
        luff_bot=Vector((0.760, 0.0, 0.195)),
        luff_top=Vector((0.165, 0.0, 1.560)),
        leech_bot=Vector((0.190, -0.058, 0.355)),
        leech_top=Vector((0.185, -0.004, 1.540)),
        nu=2,
        nv=2,
        camber_y=0.055,
        half_thick=0.0045,
        roach_x=-0.015,
        hex_str="#F4EDE0",
    )

    hull_obj = ck.bmesh_to_object(bm_hull, "Sailboat_Hull_Sails", "Mat_Miniature_Enamel", col_props)
    _activate_color_layer(hull_obj)
    _attach_to_pivot(hull_obj, pivot)

    # 6. Emissive warm masthead riding lamp + stern lantern + twin cabin portholes (40 tris)
    bm_em = bmesh.new()
    _add_octahedron(bm_em, (0.14, 0.0, 1.682), 0.020, z_scale=1.15)
    _add_octahedron(bm_em, (-0.74, 0.0, 0.168), 0.022, z_scale=1.15)
    for sy in (-0.128, +0.128):
        ck.add_box(bm_em, (0.24, 0.014, 0.036), (0.02, sy, 0.186))

    em_obj = ck.bmesh_to_object(bm_em, "Emissive_Sailboat_Lantern", "Mat_Emissive_Warm", col_props)
    _attach_to_pivot(em_obj, pivot)
    return [pivot, hull_obj, em_obj]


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


def build_maritime(contract: dict | None = None) -> list[bpy.types.Object]:
    """Build Star Ferry & Harbor Sailboat pivots and meshes inside `Col_Props`."""
    _clear_previous()
    col_props = ck.get_or_create_collection("Col_Props")

    sf_b, sf_t = _pivot_coords(
        contract,
        "Pivot_Star_Ferry",
        (16.34, -14.11, 0.0),
        (16.34, 0.0, 14.11),
    )
    sb_b, sb_t = _pivot_coords(
        contract,
        "Pivot_Harbor_Sailboat",
        (-14.44, -12.95, 0.0),
        (-14.44, 0.0, 12.95),
    )

    created: list[bpy.types.Object] = []
    created.extend(_build_star_ferry(col_props, sf_b, sf_t))
    created.extend(_build_harbor_sailboat(col_props, sb_b, sb_t))
    return created


build = build_maritime


def _audit_mesh(obj: bpy.types.Object) -> dict:
    me = obj.data
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    nm_edges = sum(1 for e in bm.edges if not e.is_manifold)
    degen_faces = sum(1 for f in bm.faces if f.calc_area() < 1e-7)
    tris = sum(max(0, len(f.verts) - 2) for f in bm.faces)
    xs = [v.co.x for v in bm.verts]
    ys = [v.co.y for v in bm.verts]
    zs = [v.co.z for v in bm.verts]
    bm.free()

    mat_name = obj.data.materials[0].name if obj.data.materials else ""
    unpainted = 0
    has_color_attr = "Color" in me.color_attributes
    active_ok = bool(has_color_attr and me.color_attributes.active_color == me.color_attributes["Color"])
    if mat_name == "Mat_Miniature_Enamel":
        if not has_color_attr:
            unpainted = len(me.loops)
        else:
            cdata = me.color_attributes["Color"].data
            unpainted = sum(1 for d in cdata if float(d.color[3]) < 0.99)

    return {
        "name": obj.name,
        "material": mat_name,
        "tris": tris,
        "non_manifold": nm_edges,
        "degenerate": degen_faces,
        "has_color": has_color_attr,
        "active_color_ok": active_ok,
        "unpainted_loops": unpainted,
        "bbox_x": (round(min(xs), 4), round(max(xs), 4)),
        "bbox_y": (round(min(ys), 4), round(max(ys), 4)),
        "bbox_z": (round(min(zs), 4), round(max(zs), 4)),
    }


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    world_contract = ck.load_contract()
    built = build_maritime(world_contract)
    bpy.context.view_layer.update()

    checks = (
        ("Pivot_Star_Ferry", Vector((16.34, -14.11, 0.0)), 420),
        ("Pivot_Harbor_Sailboat", Vector((-14.44, -12.95, 0.0)), 300),
    )
    for pname, expected, tri_budget in checks:
        piv = bpy.data.objects[pname]
        drift = (piv.matrix_world.translation - expected).length
        children = [c for c in piv.children if c.type == "MESH"]
        audits = [_audit_mesh(c) for c in children]
        total_tris = sum(a["tris"] for a in audits)
        print(
            f"[v2_maritime] {pname}: pos={tuple(round(v, 4) for v in piv.matrix_world.translation)} "
            f"drift={drift:.6f}m children={len(children)} total_tris={total_tris}/{tri_budget}"
        )
        for a in audits:
            print(f"  - {a}")
            assert a["non_manifold"] == 0, f"{a['name']} has non-manifold edges: {a['non_manifold']}"
            assert a["degenerate"] == 0, f"{a['name']} has degenerate faces: {a['degenerate']}"
            if a["material"] == "Mat_Miniature_Enamel":
                assert a["has_color"] and a["active_color_ok"], f"{a['name']} missing active Color attr"
                assert a["unpainted_loops"] == 0, f"{a['name']} has {a['unpainted_loops']} unpainted loops"
        assert drift <= 1e-6, f"{pname} drift {drift}"
        assert len(children) <= 2, f"{pname} child count {len(children)} > 2"
        assert total_tris <= tri_budget, f"{pname} tris {total_tris} > {tri_budget}"
    print("[v2_maritime] ALL SELF-TESTS PASSED.")
