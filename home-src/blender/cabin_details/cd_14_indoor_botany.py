"""Cabin Detail 14 — Multi-Tiered Indoor Botanical Micro-Sculpting (Living & Study).

Public entrypoint:
    build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict

Builds two merged, watertight, meter-scale indoor botanical ensembles parented under
`groups["Cabin_Static"]` (strictly clear of `Living_Houseplant_Tall`,
`Living_Houseplant_Corner`, `Study_Corner_Plant`, doorways, furniture, and walkways):

1. `CD_14_Living_Monstera` at Three.js `(-3.82, 0.28, -1.74)` (sunlit West Bay window):
   - 10-sided glazed dark ceramic drip saucer grounded flush at `Y = 0.28`
   - 6-flute ribbed matte-terracotta architectural planter w/ full-height vertical ribs,
     recessed lip & dark potting soil bed
   - 4 smooth low-poly river pebbles nestled on the soil mound inside the rim
   - 5 slender curved woody stems fanning organically outward to support 4 crisp folded
     notched Monstera/Philodendron blades + 1 inner unfurling heart shoot

2. `CD_14_Study_Trailing_Plant` at Three.js `(3.56, 0.28, -2.66)` (Study NE corner beside
   `Study_Bookshelf` and north of `Study_Walnut_Desk`):
   - Slender 3-leg oiled-walnut tripod pedestal stand grounded flush at `Y = 0.28`
   - Glazed dark ceramic drip saucer seated cleanly on the walnut tray (`Y = 0.742`)
   - Curved-belly matte-stoneware pot w/ recessed lip, dark soil bed & 3 river pebbles
   - 4 silky 5-point parabolic cascading spider-plant/ivy ribbons draping smoothly over
     the stoneware rim (`Y = 1.01 -> 0.62`) plus 3 lively arching inner crown shoots

Coordinate convention:
    Three.js `(x, y, z)` [+Y up, +Z front] -> Blender `(x, -z, y)` [+Z up, -Y front].
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

MODULE_NAME = "cd_14_indoor_botany"
TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

# Material specs: (blender_mat_name, palette_key, srgb_hex, roughness)
_MATERIAL_SPECS: dict[str, tuple[str, str, str, float]] = {
    "foliage_indoor": ("Mat_Int_Foliage_Indoor", "foliage_indoor", "#29442b", 0.42),
    "botanical": ("Mat_Int_Botanical_Green", "botanical", "#243e2a", 0.54),
    "terracotta_ribbed": ("Mat_Int_Terracotta_Ribbed", "terracotta_ribbed", "#9e563b", 0.78),
    "ceramic_matte_stone": ("Mat_Int_Ceramic_Matte_Stone", "ceramic_matte_vase", "#c6bdb1", 0.74),
    "ceramic_dark": ("Mat_Int_Ceramic_Dark", "ceramic_dark", "#1f2228", 0.36),
    "soil": ("Mat_Int_Soil_Dark", "soil", "#241b13", 0.95),
    "yard_rock": ("Mat_Yard_Rock", "yard_rock", "#4a4e54", 0.86),
    "walnut_deep": ("Mat_Int_Walnut_Deep", "walnut_deep", "#3e2616", 0.48),
}


# ---------------------------------------------------------------------------
# Coordinate & Material Helpers (Standalone + Integrated Safe)
# ---------------------------------------------------------------------------


def three_to_blender(pt: Sequence[float] | Vector) -> Vector:
    """Convert Three.js Y-up `(x, y, z)` to Blender Z-up `(x, -z, y)`."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def blender_to_three(pt: Sequence[float] | Vector) -> tuple[float, float, float]:
    """Convert Blender Z-up `(x, y, z)` back to Three.js Y-up `(x, z, -y)`."""
    return (float(pt[0]), float(pt[2]), -float(pt[1]))


def _srgb_to_linear(c: float) -> float:
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_str: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_str.lstrip("#")
    r = _srgb_to_linear(int(h[0:2], 16) / 255.0)
    g = _srgb_to_linear(int(h[2:4], 16) / 255.0)
    b = _srgb_to_linear(int(h[4:6], 16) / 255.0)
    return (r, g, b, alpha)


def _set_bsdf_input(bsdf: bpy.types.Node, name: str, value: Any) -> None:
    sock = bsdf.inputs.get(name)
    if sock is not None:
        sock.default_value = value


def _make_standalone_pbr_material(name: str, hex_color: str, roughness: float) -> bpy.types.Material:
    """Create a lightweight standard Principled BSDF fallback material with zero Physical extensions."""
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    mat = bpy.data.materials.new(name=name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        nt.nodes.clear()
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    _set_bsdf_input(bsdf, "Base Color", _hex_to_linear_rgba(hex_color, 1.0))
    _set_bsdf_input(bsdf, "Metallic", 0.0)
    _set_bsdf_input(bsdf, "Roughness", roughness)
    _set_bsdf_input(bsdf, "Coat Weight", 0.0)
    _set_bsdf_input(bsdf, "Sheen Weight", 0.0)
    _set_bsdf_input(bsdf, "Specular IOR Level", 0.5)
    return mat


def _resolve_materials(
    materials: dict[str, bpy.types.Material] | None,
) -> dict[str, bpy.types.Material]:
    """Resolve existing lightweight cabin materials first, creating compliant fallbacks if standalone."""
    resolved: dict[str, bpy.types.Material] = {}
    mat_map = materials or {}
    for local_key, (mat_name, pal_key, hex_col, rough) in _MATERIAL_SPECS.items():
        mat = (
            mat_map.get(mat_name)
            or mat_map.get(pal_key)
            or mat_map.get(local_key)
            or bpy.data.materials.get(mat_name)
        )
        if mat is None:
            mat = _make_standalone_pbr_material(mat_name, hex_col, rough)
        resolved[local_key] = mat
    return resolved


# ---------------------------------------------------------------------------
# Clean Watertight BMesh Primitives (Strict Tri-Budget Friendly)
# ---------------------------------------------------------------------------


def _apply_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Create meter-scale triplanar box-projected `UVMap` on `mesh`."""
    uv_layer = mesh.uv_layers.get("UVMap") or mesh.uv_layers.new(name="UVMap")
    uv_data = uv_layer.data
    verts = mesh.vertices
    for poly in mesh.polygons:
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for loop_idx in poly.loop_indices:
            v = verts[mesh.loops[loop_idx].vertex_index].co
            if nz >= nx and nz >= ny:
                uv_data[loop_idx].uv = (v.x * scale, v.y * scale)
            elif nx >= ny:
                uv_data[loop_idx].uv = (v.y * scale, v.z * scale)
            else:
                uv_data[loop_idx].uv = (v.x * scale, v.z * scale)


def _finalize_object(
    bm: bmesh.types.BMesh,
    name: str,
    mats: list[bpy.types.Material],
    parent: bpy.types.Object,
) -> tuple[bpy.types.Object, int]:
    """Recalculate outward normals, assign meter-scale `UVMap`, link under `parent`, return `(obj, tris)`."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in mats:
        mesh.materials.append(mat)

    _apply_box_uv(mesh, scale=1.0)
    mesh.update()

    tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)

    obj = bpy.data.objects.new(name, mesh)
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    return obj, tris


def _bm_add_lathe_vessel(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    center_bl: Vector,
    *,
    segments: int = 8,
    flute_count: int = 0,
    flute_amp: float = 0.0,
    flute_ring_indices: Sequence[int] = (),
    mat_idx: int = 0,
    top_cap_mat_idx: int | None = None,
    smooth_sides: bool = True,
) -> None:
    """Revolve a closed watertight vessel profile `(radius, local_z)` around local +Z.

    When `flute_count > 0` and `segments == 2 * flute_count`, alternating vertices on
    `flute_ring_indices` step out/in by `flute_amp` to carve crisp architectural flutes.
    """
    rings: list[list[bmesh.types.BMVert]] = []
    flute_set = set(flute_ring_indices)
    for ri, (r_base, lz) in enumerate(profile_rz):
        row: list[bmesh.types.BMVert] = []
        for si in range(segments):
            ang = (2.0 * math.pi * si) / segments
            r = r_base
            if flute_count > 0 and flute_amp > 0.0 and ri in flute_set:
                r += flute_amp if (si % 2 == 0) else -flute_amp * 0.75
            row.append(
                bm.verts.new(
                    (
                        center_bl.x + math.cos(ang) * r,
                        center_bl.y + math.sin(ang) * r,
                        center_bl.z + lz,
                    )
                )
            )
        rings.append(row)

    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for si in range(segments):
            sj = (si + 1) % segments
            f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
            f.smooth = smooth_sides
            f.material_index = mat_idx

    f_bot = bm.faces.new(list(reversed(rings[0])))
    f_bot.smooth = False
    f_bot.material_index = mat_idx

    f_top = bm.faces.new(rings[-1])
    f_top.smooth = False
    f_top.material_index = mat_idx if top_cap_mat_idx is None else top_cap_mat_idx


def _bm_add_river_pebble(
    bm: bmesh.types.BMesh,
    center_bl: Vector,
    radii: tuple[float, float, float],
    rot_xyz: tuple[float, float, float],
    *,
    mat_idx: int,
) -> None:
    """Add a watertight 8-triangle smooth-shaded river pebble (asymmetrical squashed octahedron)."""
    rx, ry, rz = radii
    local_pts = [
        Vector((+rx * 1.08, 0.0, 0.0)),
        Vector((0.0, +ry * 0.96, 0.0)),
        Vector((-rx * 0.94, 0.0, 0.0)),
        Vector((0.0, -ry * 1.04, 0.0)),
        Vector((0.0, 0.0, +rz * 0.92)),
        Vector((0.0, 0.0, -rz * 1.08)),
    ]
    rot_m = Euler(rot_xyz, "XYZ").to_matrix()
    verts = [bm.verts.new(center_bl + rot_m @ p) for p in local_pts]

    top_v, bot_v = verts[4], verts[5]
    for i in range(4):
        j = (i + 1) % 4
        ft = bm.faces.new((verts[i], verts[j], top_v))
        ft.smooth = True
        ft.material_index = mat_idx
        fb = bm.faces.new((verts[j], verts[i], bot_v))
        fb.smooth = True
        fb.material_index = mat_idx


def _bm_add_swept_stem(
    bm: bmesh.types.BMesh,
    points_bl: Sequence[Vector],
    radii: Sequence[float],
    *,
    segments: int = 3,
    mat_idx: int,
) -> None:
    """Sweep a watertight tapered curved woody stem along `points_bl` via parallel transport."""
    pts = [Vector(p) for p in points_bl]
    n = len(pts)
    if n < 2:
        return

    tangents: list[Vector] = []
    for i in range(n):
        if i == 0:
            t = pts[1] - pts[0]
        elif i == n - 1:
            t = pts[-1] - pts[-2]
        else:
            t = (pts[i + 1] - pts[i]).normalized() + (pts[i] - pts[i - 1]).normalized()
        if t.length < 1e-6:
            t = Vector((0.0, 0.0, 1.0))
        tangents.append(t.normalized())

    t0 = tangents[0]
    ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.92 else Vector((1.0, 0.0, 0.0))
    u_vec = (ref - t0 * ref.dot(t0)).normalized()
    v_vec = t0.cross(u_vec).normalized()

    rings: list[list[bmesh.types.BMVert]] = []
    for i in range(n):
        if i > 0:
            q = tangents[i - 1].rotation_difference(tangents[i])
            u_vec = q @ u_vec
            u_vec = (u_vec - tangents[i] * u_vec.dot(tangents[i])).normalized()
            v_vec = tangents[i].cross(u_vec).normalized()
        rad = float(radii[i])
        row = []
        for si in range(segments):
            ang = (2.0 * math.pi * si) / segments
            off = (u_vec * math.cos(ang) + v_vec * math.sin(ang)) * rad
            row.append(bm.verts.new(pts[i] + off))
        rings.append(row)

    for i in range(n - 1):
        r0, r1 = rings[i], rings[i + 1]
        for si in range(segments):
            sj = (si + 1) % segments
            f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
            f.smooth = True
            f.material_index = mat_idx

    f0 = bm.faces.new(list(reversed(rings[0])))
    f0.smooth = False
    f0.material_index = mat_idx
    f1 = bm.faces.new(rings[-1])
    f1.smooth = False
    f1.material_index = mat_idx


def _bm_add_tapered_leg(
    bm: bmesh.types.BMesh,
    foot_bl: Vector,
    top_bl: Vector,
    r_bot: float,
    r_top: float,
    yaw_rad: float,
    *,
    mat_idx: int,
) -> None:
    """Create a watertight 4-sided tapered wood pedestal leg mitered strictly flat at floor & top."""
    rot_z = Matrix.Rotation(yaw_rad, 3, "Z")
    unit_sq = [
        Vector((+1.0, +1.0, 0.0)),
        Vector((-1.0, +1.0, 0.0)),
        Vector((-1.0, -1.0, 0.0)),
        Vector((+1.0, -1.0, 0.0)),
    ]
    bot_v = [bm.verts.new(foot_bl + (rot_z @ (p * r_bot))) for p in unit_sq]
    top_v = [bm.verts.new(top_bl + (rot_z @ (p * r_top))) for p in unit_sq]

    for i in range(4):
        j = (i + 1) % 4
        f = bm.faces.new((bot_v[i], bot_v[j], top_v[j], top_v[i]))
        f.smooth = False
        f.material_index = mat_idx

    fb = bm.faces.new(list(reversed(bot_v)))
    fb.smooth = False
    fb.material_index = mat_idx
    ft = bm.faces.new(top_v)
    ft.smooth = False
    ft.material_index = mat_idx


def _clamp_xy(pt: Vector, center_bl: Vector, max_r: float) -> Vector:
    """Clamp horizontal XY displacement around `center_bl` strictly inside `max_r`."""
    dx = pt.x - center_bl.x
    dy = pt.y - center_bl.y
    r = math.hypot(dx, dy)
    if r > max_r and r > 1e-6:
        s = max_r / r
        return Vector((center_bl.x + dx * s, center_bl.y + dy * s, pt.z))
    return pt


def _bm_add_folded_leaf(
    bm: bmesh.types.BMesh,
    base_bl: Vector,
    forward_bl: Vector,
    up_hint_bl: Vector,
    length: float,
    width: float,
    *,
    stations: Sequence[tuple[float, float, float]],
    arch: float = 0.20,
    droop: float = 0.26,
    camber: float = 0.085,
    keel_t: float = 0.0022,
    mat_idx: int,
    clamp_center_bl: Vector | None = None,
    clamp_max_r: float | None = None,
) -> None:
    """Sculpt a watertight, crisp-faceted 3-vertex closed-keel folded botanical leaf blade.

    Uses flat-shaded sculptural V-planes (`smooth=False`) with a thin profile so the
    midrib crease & notched botanical lobes catch directional light cleanly without
    inflated smooth-normal distortion.
    - 4 stations (notched Monstera/Philodendron): 22 tris
    - 3 stations (unfurling heart leaf): 16 tris
    """
    fwd = forward_bl.normalized()
    right = fwd.cross(up_hint_bl)
    if right.length < 1e-5:
        right = fwd.cross(Vector((1.0, 0.0, 0.0)))
    right.normalize()
    up = right.cross(fwd).normalized()

    def _spine(s: float) -> Vector:
        z_curve = arch * math.sin(s * math.pi * 0.78) - droop * (s ** 2.20)
        return base_bl + fwd * (s * length) + up * (z_curve * length)

    def _place(p: Vector) -> Vector:
        if clamp_center_bl is not None and clamp_max_r is not None:
            return _clamp_xy(p, clamp_center_bl, clamp_max_r)
        return p

    rings: list[list[bmesh.types.BMVert]] = []
    for s, hw_f, c_mod in stations:
        c = _spine(s)
        hw = max(hw_f * width, 0.004)
        wing_drop = max(0.0018, camber * hw) + c_mod * width
        ridge_lift = keel_t * (1.0 - 0.40 * s)
        # 3-vertex closed thin blade: [left_margin, midrib_crest, right_margin]
        v_l = bm.verts.new(_place(c - right * hw - up * wing_drop))
        v_m = bm.verts.new(_place(c + up * ridge_lift))
        v_r = bm.verts.new(_place(c + right * hw - up * wing_drop))
        rings.append([v_l, v_m, v_r])

    v_tip = bm.verts.new(_place(_spine(1.0)))

    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for k in range(3):
            kn = (k + 1) % 3
            f = bm.faces.new((r0[k], r1[k], r1[kn], r0[kn]))
            f.smooth = False
            f.material_index = mat_idx

    last_r = rings[-1]
    for k in range(3):
        kn = (k + 1) % 3
        ft = bm.faces.new((last_r[k], v_tip, last_r[kn]))
        ft.smooth = False
        ft.material_index = mat_idx

    fb = bm.faces.new((rings[0][0], rings[0][2], rings[0][1]))
    fb.smooth = False
    fb.material_index = mat_idx


def _bm_add_trailing_ribbon(
    bm: bmesh.types.BMesh,
    spine_pts_bl: Sequence[Vector],
    half_widths: Sequence[float],
    *,
    mat_idx: int,
    clamp_center_bl: Vector | None = None,
    clamp_max_r: float | None = None,
) -> None:
    """Sculpt a watertight, crisp-folded arching & cascading spider-plant/ivy ribbon blade.

    Uses bisector-averaged tangents so every cross-section transitions smoothly over the
    pot rim with zero hairpin kinks.
    - 5 spine points (4 stations + pointed tip): 22 tris
    - 3 spine points (2 stations + pointed tip): 10 tris
    """
    pts = [Vector(p) for p in spine_pts_bl]
    n = len(pts)
    if n < 3 or len(half_widths) != n - 1:
        return

    def _place(p: Vector) -> Vector:
        if clamp_center_bl is not None and clamp_max_r is not None:
            return _clamp_xy(p, clamp_center_bl, clamp_max_r)
        return p

    horiz = Vector((pts[-1].x - pts[0].x, pts[-1].y - pts[0].y, 0.0))
    if horiz.length < 1e-5:
        horiz = Vector((1.0, 0.0, 0.0))
    horiz.normalize()
    side = Vector((-horiz.y, horiz.x, 0.0)).normalized()

    rings: list[list[bmesh.types.BMVert]] = []
    for i in range(n - 1):
        if i == 0:
            t_dir = (pts[1] - pts[0]).normalized()
        else:
            t_prev = (pts[i] - pts[i - 1]).normalized()
            t_next = (pts[i + 1] - pts[i]).normalized()
            t_dir = t_prev + t_next
            t_dir = t_dir.normalized() if t_dir.length > 1e-6 else t_next

        # Outward-upward normal perpendicular to both `side` and averaged `t_dir`
        out_n = side.cross(t_dir)
        if out_n.length < 1e-5:
            out_n = Vector((0.0, 0.0, 1.0))
        else:
            out_n.normalize()
        # Ensure normal points generally outward/upward from the ribbon's arch
        ref_out = horiz * 0.55 + Vector((0.0, 0.0, 0.85))
        if out_n.dot(ref_out) < 0.0:
            out_n = -out_n

        hw = float(half_widths[i])
        fold = max(0.0018, hw * 0.14)
        c = pts[i]
        v_l = bm.verts.new(_place(c - side * hw - out_n * fold))
        v_m = bm.verts.new(_place(c + out_n * 0.0018))
        v_r = bm.verts.new(_place(c + side * hw - out_n * fold))
        rings.append([v_l, v_m, v_r])

    v_tip = bm.verts.new(_place(pts[-1]))

    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for k in range(3):
            kn = (k + 1) % 3
            f = bm.faces.new((r0[k], r1[k], r1[kn], r0[kn]))
            f.smooth = False
            f.material_index = mat_idx

    last_r = rings[-1]
    for k in range(3):
        kn = (k + 1) % 3
        ft = bm.faces.new((last_r[k], v_tip, last_r[kn]))
        ft.smooth = False
        ft.material_index = mat_idx

    fb = bm.faces.new((rings[0][0], rings[0][2], rings[0][1]))
    fb.smooth = False
    fb.material_index = mat_idx


# ---------------------------------------------------------------------------
# 1. Living Room Low Sculptural Monstera / Philodendron Companion Planter
# ---------------------------------------------------------------------------


def _build_living_monstera(
    ground_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, int]:
    """Build `CD_14_Living_Monstera` in the sunlit West Bay window at Three.js `(-3.82, 0.28, -1.74)`.

    Strictly clear of:
    - West Wall (`X = -4.16`, `>= 12 cm` clear)
    - `Living_Floor_Lamp` (`Z_min = -1.376`, `>= 14 cm` clear)
    - `Living_Sectional_Sofa` (`X_min = -3.327`, `>= 27 cm` clear)
    - `Living_Vinyl_Console` (`Z_max = -2.412`, `>= 45 cm` clear)
    - `Living_Speaker_West` (`Z_max = -2.584`, `>= 62 cm` clear)
    - `Living_Houseplant_Tall` (`[-0.92, -2.66]`, `~3.0 m` away)
    - `Living_Houseplant_Corner` (`[-3.82, 1.52]`, `~3.26 m` away)
    """
    tx, tz = -3.82, -1.74
    base_bl = three_to_blender((tx, ground_y, tz))
    bm = bmesh.new()
    mats = [
        pal["ceramic_dark"],      # 0 - 10-sided crisp glazed drip saucer
        pal["terracotta_ribbed"], # 1 - 6-flute ribbed matte-terracotta planter
        pal["soil"],              # 2 - dark organic potting soil bed
        pal["yard_rock"],         # 3 - smooth river-pebble soil dressing
        pal["walnut_deep"],       # 4 - slender curved woody stems
        pal["foliage_indoor"],    # 5 - deep glossy Monstera foliage
        pal["botanical"],         # 6 - muted Nordic companion leaf tone
    ]

    # 1. 10-Sided Crisp Glazed Dark Ceramic Drip Saucer (exact min_y = ground_y = 0.280)
    saucer_well_z = 0.008
    _bm_add_lathe_vessel(
        bm,
        profile_rz=[
            (0.118, 0.000),
            (0.146, 0.022),
            (0.122, saucer_well_z),
        ],
        center_bl=base_bl,
        segments=10,
        mat_idx=0,
        smooth_sides=True,
    )

    # 2. 6-Flute Full-Height Ribbed Matte-Terracotta Planter seated inside saucer well
    pot_base_bl = base_bl + Vector((0.0, 0.0, saucer_well_z))
    pot_h = 0.204
    soil_local_z = 0.188
    _bm_add_lathe_vessel(
        bm,
        profile_rz=[
            (0.094, 0.000),
            (0.118, pot_h),
            (0.100, soil_local_z),
        ],
        center_bl=pot_base_bl,
        segments=12,
        flute_count=6,
        flute_amp=0.0068,
        flute_ring_indices=(0, 1),
        mat_idx=1,
        top_cap_mat_idx=2,
        smooth_sides=True,
    )
    soil_bl = pot_base_bl + Vector((0.0, 0.0, soil_local_z))

    # 3. 4 Smooth Low-Poly River Pebbles resting cleanly on dark soil inside rim (r <= 0.072)
    pebble_specs = [
        ((+0.048, +0.032, 0.003), (0.023, 0.017, 0.010), (0.12, -0.08, 0.45)),
        ((-0.046, +0.036, 0.002), (0.020, 0.015, 0.009), (-0.10, 0.14, 1.35)),
        ((+0.038, -0.048, 0.003), (0.022, 0.016, 0.010), (0.08, 0.12, 2.20)),
        ((-0.042, -0.038, 0.002), (0.019, 0.014, 0.009), (-0.14, -0.06, 0.90)),
    ]
    for (ox, oy, oz), radii, rot in pebble_specs:
        _bm_add_river_pebble(bm, soil_bl + Vector((ox, oy, oz)), radii, rot, mat_idx=3)

    # 4. 4 Sculpted Notched Monstera/Philodendron Leaves fanning low & wide on slender curved stems
    notched_stations = [
        (0.00, 0.09, 0.00),
        (0.28, 0.54, 0.012),
        (0.49, 0.20, -0.008),  # unmistakable Monstera/Fiddle notched waist silhouette
        (0.73, 0.56, 0.016),   # broad sculpted upper lobe
    ]
    up_z = Vector((0.0, 0.0, 1.0))
    hero_leaves = [
        # (azimuth_deg, stem_h, stem_reach, leaf_len, leaf_wid, pitch_up, droop, mat_idx)
        (-26.0, 0.175, 0.078, 0.215, 0.156, 0.24, 0.26, 5),  # SE wide into living room
        (+36.0, 0.215, 0.074, 0.208, 0.150, 0.30, 0.24, 6),  # NE toward vinyl corner
        (+114.0, 0.190, 0.066, 0.195, 0.142, 0.28, 0.24, 5), # N-NW framing bay window
        (-104.0, 0.140, 0.068, 0.190, 0.138, 0.18, 0.27, 6), # S-SE low foreground blade
    ]
    for deg, sh, sreach, llen, lwid, pitch, droop, mi in hero_leaves:
        ang = math.radians(deg)
        ca, sa = math.cos(ang), math.sin(ang)
        p0 = soil_bl + Vector((ca * 0.014, sa * 0.014, -0.006))
        p1 = soil_bl + Vector((ca * (sreach * 0.42), sa * (sreach * 0.42), sh * 0.64))
        p2 = soil_bl + Vector((ca * sreach, sa * sreach, sh))
        _bm_add_swept_stem(bm, [p0, p1, p2], [0.0056, 0.0042, 0.0030], segments=3, mat_idx=4)

        fwd = Vector((ca, sa, pitch)).normalized()
        _bm_add_folded_leaf(
            bm,
            p2 - fwd * 0.004,
            fwd,
            up_z,
            length=llen,
            width=lwid,
            stations=notched_stations,
            arch=0.18,
            droop=droop,
            camber=0.085,
            keel_t=0.0022,
            mat_idx=mi,
            clamp_center_bl=base_bl,
            clamp_max_r=0.220,
        )

    # 5. Inner Unfurling Center Philodendron Shoot (crowns the center naturally)
    inner_ang = math.radians(172.0)
    ica, isa = math.cos(inner_ang), math.sin(inner_ang)
    ip0 = soil_bl + Vector((0.0, 0.0, -0.005))
    ip1 = soil_bl + Vector((ica * 0.028, isa * 0.028, 0.138))
    _bm_add_swept_stem(bm, [ip0, ip1], [0.0048, 0.0028], segments=3, mat_idx=4)
    _bm_add_folded_leaf(
        bm,
        ip1 - Vector((0.0, 0.0, 0.003)),
        Vector((ica * 0.72, isa * 0.72, 0.69)).normalized(),
        up_z,
        length=0.148,
        width=0.104,
        stations=[(0.00, 0.10, 0.0), (0.42, 0.52, 0.01), (0.76, 0.36, 0.0)],
        arch=0.16,
        droop=0.14,
        camber=0.095,
        keel_t=0.0020,
        mat_idx=5,
        clamp_center_bl=base_bl,
        clamp_max_r=0.220,
    )

    return _finalize_object(bm, "CD_14_Living_Monstera", mats, parent)


# ---------------------------------------------------------------------------
# 2. Study NE Corner Pedestal Trailing Spider-Plant / Ivy Cluster
# ---------------------------------------------------------------------------


def _build_study_trailing_plant(
    ground_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, int]:
    """Build `CD_14_Study_Trailing_Plant` in the unobstructed Study NE corner at `(3.56, 0.28, -2.66)`.

    Strictly clear of:
    - `Study_Bookshelf` (`X_max = 3.075`, `>= 28 cm` clear)
    - East Exterior Wall (`X = 4.160`, `>= 39 cm` clear)
    - `Study_Acoustic_Slat_Wall` (`Z_max = -2.922`, `>= 8 cm` clear)
    - `Study_Walnut_Desk` (`Z_min = -2.380`, `>= 9 cm` clear)
    - `Study_Corner_Plant` (`[3.80, -0.05]`, `~2.6 m` away)
    """
    tx, tz = 3.56, -2.66
    base_bl = three_to_blender((tx, ground_y, tz))
    bm = bmesh.new()
    mats = [
        pal["walnut_deep"],         # 0 - slender 3-leg Nordic walnut tripod stand
        pal["ceramic_dark"],        # 1 - glazed dark drip saucer
        pal["ceramic_matte_stone"], # 2 - matte-stoneware curved planter pot
        pal["soil"],                # 3 - dark potting soil bed
        pal["yard_rock"],           # 4 - low-poly river-pebble mulch
        pal["botanical"],           # 5 - trailing spider-plant ribbon blades
        pal["foliage_indoor"],      # 6 - deep forest trailing ivy accents
    ]

    # 1. Slender 3-Leg Oiled-Walnut Architectural Tripod Pedestal (exact min_y = ground_y = 0.280)
    tray_bot_z = 0.440
    tray_top_z = 0.462
    for k in range(3):
        ang = k * (2.0 * math.pi / 3.0) + math.radians(30.0)
        ca, sa = math.cos(ang), math.sin(ang)
        foot_bl = base_bl + Vector((ca * 0.128, sa * 0.128, 0.000))
        top_bl = base_bl + Vector((ca * 0.094, sa * 0.094, tray_bot_z + 0.006))
        _bm_add_tapered_leg(bm, foot_bl, top_bl, 0.0125, 0.0105, ang, mat_idx=0)

    _bm_add_lathe_vessel(
        bm,
        profile_rz=[
            (0.118, tray_bot_z),
            (0.128, tray_top_z),
        ],
        center_bl=base_bl,
        segments=8,
        mat_idx=0,
        smooth_sides=False,
    )

    # 2. Crisp Glazed Dark Ceramic Drip Saucer seated cleanly on walnut tray
    saucer_base_bl = base_bl + Vector((0.0, 0.0, tray_top_z))
    saucer_well_z = 0.007
    _bm_add_lathe_vessel(
        bm,
        profile_rz=[
            (0.098, 0.000),
            (0.124, 0.019),
            (0.104, saucer_well_z),
        ],
        center_bl=saucer_base_bl,
        segments=8,
        mat_idx=1,
        smooth_sides=True,
    )

    # 3. Rounded Matte-Stoneware Planter Pot w/ Recessed Rim & Dark Soil Bed
    pot_base_bl = saucer_base_bl + Vector((0.0, 0.0, saucer_well_z))
    soil_local_z = 0.164
    _bm_add_lathe_vessel(
        bm,
        profile_rz=[
            (0.078, 0.000),
            (0.106, 0.088),
            (0.098, 0.178),
            (0.086, soil_local_z),
        ],
        center_bl=pot_base_bl,
        segments=8,
        mat_idx=2,
        top_cap_mat_idx=3,
        smooth_sides=True,
    )
    soil_bl = pot_base_bl + Vector((0.0, 0.0, soil_local_z))

    # 4. 3 Smooth River Pebbles nestled cleanly on soil inside pot rim (r <= 0.062)
    pebble_specs = [
        ((+0.038, +0.026, 0.002), (0.019, 0.014, 0.009), (0.10, -0.09, 0.60)),
        ((-0.040, +0.022, 0.002), (0.018, 0.014, 0.008), (-0.12, 0.08, 1.85)),
        ((+0.004, -0.044, 0.003), (0.020, 0.015, 0.009), (0.08, 0.14, 2.75)),
    ]
    for (ox, oy, oz), radii, rot in pebble_specs:
        _bm_add_river_pebble(bm, soil_bl + Vector((ox, oy, oz)), radii, rot, mat_idx=4)

    # 5. 4 Silky 5-Point Parabolic Cascading Spider-Plant / Ivy Ribbons (every bend <= 48 deg, ZERO kinks!)
    # Slender botanical width (`hw = 0.011..0.019m`) arching cleanly over stoneware rim & draping down
    cascade_specs = [
        # (azimuth_deg, scale_r, drop_z, sway, mat_idx)
        (-168.0, 1.00, -0.275, +0.018, 5),  # W cascading gracefully toward bookshelf
        (-112.0, 0.98, -0.305, -0.014, 6),  # S-SW hero front waterfall facing study
        (-52.0,  0.94, -0.245, +0.016, 5),  # SE framing desk corner cleanly
        (+26.0,  0.90, -0.220, -0.014, 6),  # NE balancing east/north wall
    ]
    for deg, sr, drop_z, sway, mi in cascade_specs:
        ang = math.radians(deg)
        ca, sa = math.cos(ang), math.sin(ang)
        sx, sy = -sa * sway, ca * sway
        pts = [
            soil_bl + Vector((ca * 0.012, sa * 0.012, 0.000)),
            soil_bl + Vector((ca * (0.060 * sr), sa * (0.060 * sr), +0.072)),
            soil_bl + Vector((ca * (0.118 * sr) + sx * 0.25, sa * (0.118 * sr) + sy * 0.25, +0.072)),
            soil_bl + Vector((ca * (0.162 * sr) + sx * 0.65, sa * (0.162 * sr) + sy * 0.65, -0.016)),
            soil_bl + Vector((ca * (0.186 * sr) + sx, sa * (0.186 * sr) + sy, drop_z)),
        ]
        _bm_add_trailing_ribbon(
            bm,
            pts,
            half_widths=(0.011, 0.019, 0.017, 0.011),
            mat_idx=mi,
            clamp_center_bl=base_bl,
            clamp_max_r=0.195,
        )

    # 6. 3 Lively Arching Fountain Crown Shoots (fills upper rosette organically from all angles)
    crown_specs = [
        # (azimuth_deg, r1, z1, r2, z2, mat_idx)
        (-138.0, 0.072, 0.128, 0.155, 0.078, 6),
        (-24.0,  0.074, 0.138, 0.158, 0.092, 5),
        (+116.0, 0.068, 0.130, 0.145, 0.086, 5),
    ]
    for deg, r1, z1, r2, z2, mi in crown_specs:
        ang = math.radians(deg)
        ca, sa = math.cos(ang), math.sin(ang)
        pts = [
            soil_bl + Vector((ca * 0.008, sa * 0.008, 0.000)),
            soil_bl + Vector((ca * r1, sa * r1, z1)),
            soil_bl + Vector((ca * r2, sa * r2, z2)),
        ]
        _bm_add_trailing_ribbon(
            bm,
            pts,
            half_widths=(0.012, 0.018),
            mat_idx=mi,
            clamp_center_bl=base_bl,
            clamp_max_r=0.195,
        )

    return _finalize_object(bm, "CD_14_Study_Trailing_Plant", mats, parent)


# ---------------------------------------------------------------------------
# Public Module Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    materials: dict[str, bpy.types.Material] | None = None,
) -> dict[str, Any]:
    """Build multi-tiered indoor botanical micro-details under `groups['Cabin_Static']`."""
    static_grp = groups["Cabin_Static"]
    ground_y = float(layout.get("architecture", {}).get("groundFloorY", 0.28))
    pal = _resolve_materials(materials)

    obj_living, tris_living = _build_living_monstera(ground_y, static_grp, pal)
    obj_study, tris_study = _build_study_trailing_plant(ground_y, static_grp, pal)

    objs = [obj_living, obj_study]
    total_tris = tris_living + tris_study
    used_mats = sorted({m.name for obj in objs for m in obj.data.materials if m is not None})

    return {
        "module": MODULE_NAME,
        "objects": [obj.name for obj in objs],
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Blender Verification Harness
# ---------------------------------------------------------------------------


def _world_aabb_three(obj: bpy.types.Object) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    """Compute world-space Three.js Y-up `(min_xyz, max_xyz)` AABB of `obj`."""
    bpy.context.view_layer.update()
    pts = [blender_to_three(obj.matrix_world @ v.co) for v in obj.data.vertices]
    mins = (min(p[0] for p in pts), min(p[1] for p in pts), min(p[2] for p in pts))
    maxs = (max(p[0] for p in pts), max(p[1] for p in pts), max(p[2] for p in pts))
    return mins, maxs


def _aabb_overlap_3d(
    a_min: Sequence[float],
    a_max: Sequence[float],
    b_min: Sequence[float],
    b_max: Sequence[float],
    margin: float = 0.0,
) -> bool:
    return (
        a_min[0] < b_max[0] + margin
        and a_max[0] > b_min[0] - margin
        and a_min[1] < b_max[1] + margin
        and a_max[1] > b_min[1] - margin
        and a_min[2] < b_max[2] + margin
        and a_max[2] > b_min[2] - margin
    )


def _run_standalone_self_check() -> None:
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with layout_path.open("r", encoding="utf-8") as fh:
        layout = json.load(fh)

    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)

    cabin_static = bpy.data.objects.new("Cabin_Static", None)
    bpy.context.scene.collection.objects.link(cabin_static)

    result = build_detail(layout, {"Cabin_Static": cabin_static}, materials=None)
    assert result["module"] == MODULE_NAME, f"Unexpected module name: {result['module']}"
    assert 1 <= len(result["objects"]) <= 2, f"Expected 1-2 merged meshes, got {result['objects']}"

    ground_y = float(layout["architecture"]["groundFloorY"])
    counted_tris = 0
    aabbs: dict[str, tuple[tuple[float, float, float], tuple[float, float, float]]] = {}

    for obj_name in result["objects"]:
        assert obj_name.startswith("CD_14_"), f"Object must start with CD_14_: {obj_name}"
        obj = bpy.data.objects.get(obj_name)
        assert obj is not None and obj.type == "MESH", f"Missing mesh object: {obj_name}"
        assert obj.parent == cabin_static, f"{obj_name} is not parented to Cabin_Static"

        mesh = obj.data
        assert "UVMap" in mesh.uv_layers, f"{obj_name} missing UVMap layer"
        uv_layer = mesh.uv_layers["UVMap"]
        assert len(uv_layer.data) == len(mesh.loops) and len(mesh.loops) > 0, f"{obj_name} empty UVMap"

        obj_tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
        counted_tris += obj_tris

        for poly in mesh.polygons:
            assert poly.area > 1e-8, f"{obj_name} has degenerate face area {poly.area}"
            assert poly.normal.length > 0.99, f"{obj_name} has zero/invalid face normal"

        bm_check = bmesh.new()
        bm_check.from_mesh(mesh)
        non_manifold = [e for e in bm_check.edges if not e.is_manifold]
        bm_check.free()
        assert len(non_manifold) == 0, f"{obj_name} has {len(non_manifold)} non-manifold edges"

        for mat in mesh.materials:
            assert mat is not None and mat.node_tree is not None, f"{obj_name} material missing node tree"
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            assert bsdf is not None, f"{mat.name} missing Principled BSDF"
            assert abs(float(bsdf.inputs["Coat Weight"].default_value)) < 1e-5, f"{mat.name} Coat Weight != 0"
            assert abs(float(bsdf.inputs["Sheen Weight"].default_value)) < 1e-5, f"{mat.name} Sheen Weight != 0"
            assert abs(float(bsdf.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-5, (
                f"{mat.name} Specular IOR Level != 0.5"
            )

        mins, maxs = _world_aabb_three(obj)
        aabbs[obj_name] = (mins, maxs)
        assert abs(mins[1] - ground_y) < 1e-4, f"{obj_name} not grounded at Y={ground_y}: min_y={mins[1]:.5f}"
        print(
            f"[cd_14] {obj_name}: {obj_tris} tris | "
            f"Three.js AABB X[{mins[0]:.3f}, {maxs[0]:.3f}] "
            f"Y[{mins[1]:.3f}, {maxs[1]:.3f}] Z[{mins[2]:.3f}, {maxs[2]:.3f}]"
        )

    assert counted_tris == result["triangles"], f"Tri mismatch: {counted_tris} != {result['triangles']}"
    assert TRI_BUDGET_MIN <= counted_tris <= TRI_BUDGET_MAX, (
        f"Tri budget violation: {counted_tris} not in [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}]"
    )

    existing_obstacles: list[tuple[str, Sequence[float], Sequence[float]]] = [
        (f["id"], f["min"], f["max"])
        for f in layout["architecture"]["furnitureFootprints"]
        if not f.get("walkable", False)
    ]
    existing_obstacles.extend(
        [
            ("Living_Houseplant_Corner", [-4.022, 0.28, 1.316], [-3.616, 0.84, 1.691]),
            ("Living_Floor_Lamp", [-3.896, 0.28, -1.376], [-3.365, 1.76, -0.976]),
            ("Living_Speaker_West", [-3.989, 0.28, -2.852], [-3.751, 1.18, -2.584]),
            ("Study_Corner_Plant", [3.557, 0.28, -0.314], [4.055, 1.22, 0.200]),
            ("Study_Acoustic_Slat_Wall", [1.220, 0.38, -2.948], [4.040, 2.94, -2.922]),
            ("Wall_West_Interior", [-4.400, 0.28, -3.200], [-4.160, 6.27, 2.200]),
            ("Wall_East_Interior", [4.160, 0.28, -3.200], [4.400, 6.11, 2.200]),
            ("Wall_North_Interior", [-4.400, 0.28, -3.200], [4.400, 5.81, -2.960]),
        ]
    )
    for obj_name, (omin, omax) in aabbs.items():
        for obs_name, bmin, bmax in existing_obstacles:
            assert not _aabb_overlap_3d(omin, omax, bmin, bmax, margin=0.02), (
                f"{obj_name} collides with {obs_name} (within 2cm clearance)!"
            )

    print(
        f"[cd_14] PASS | total_tris={counted_tris} (budget {TRI_BUDGET_MIN}-{TRI_BUDGET_MAX}) | "
        f"materials={len(result['materials'])} ({', '.join(result['materials'])})"
    )


if __name__ == "__main__":
    _run_standalone_self_check()
