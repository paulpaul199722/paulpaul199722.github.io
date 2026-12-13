#!/usr/bin/env python3
"""Wave 2 Kyoto Micro-Detail 08: Bamboo Grove Cedar Fire-Bucket Shelter (`w2_08_fire_buckets.py`).

Sculpts an authentic Kyoto machiya / temple-edge fire-prevention water bucket stand
(`防火用水` Bōka-yōsui) nestled cleanly along the east margin of the Arashiyama Bamboo
Grove (`Three.js center (-8.62, 0.0, -1.42)`, footprint `X[-8.86..-8.38], Z[-1.92..-0.92]`),
paired collinearly south of `Detail_20_Firewood_Rack` (`Z[-3.68..-2.52]`) and strictly
clear of the central Nordic Cabin cutout (`X <= -8.35`), all bamboo culms, stepping
stones, `Threshold_West_Bamboo`, `Threshold_NorthWest_Onsen`, stone lanterns, and
`details/detail_19_bamboo_life.py`:

1. `W2_08_Fire_Bucket_Shelter` (`Japan_Static`):
   - Two chamfered flat granite footing stones (`kutsu-ishi`) grounded at `Y=0.0`.
   - Charred dark-cedar sleepers + slatted warm-cedar bucket bench (`dai`).
   - Twin rear-offset vertical cedar posts, mortised top crossbar (`keta`), mid
     retaining rail, cantilever eave arms (`ude-gi`), and sloped Kawara-tile
     rain eaves (`hisashi`) with ridge coping (`mune`) and 4 sculpted barrel-tile ribs.
   - Angled cedar wooden fire-safety sign plaque (`防火用水` notice board) with
     vermilion lacquer crest bar, dark-cedar mounting cleat, and brass hardware.
2. `W2_08_Fire_Buckets_Props` (`Japan_Static`):
   - Three tapered 7-sided cedar coopered fire buckets seated squarely on the bench,
     each finished with bold vermilion warning bands, recessed dark-cedar interiors,
     and twin proud dark-iron tension hoops.
   - Long-handled bamboo dipper ladle (`hishaku`) with hollowed bamboo cup and
     nodular handle resting horizontally atop the center and south bucket rims.

Coordinate contract:
  Three.js (+X right, +Y up, +Z front/south) -> Blender (+X right, -Z north, +Z up):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public interface:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict:
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Canonical Anchors, Bounds & Material Specifications
# ---------------------------------------------------------------------------

# Centered along the east bamboo-grove / west cabin border, strictly outside
# Cabin Cutout (X <= -8.35), clear of Detail_20_Firewood_Rack (Z <= -2.52),
# bamboo culms (-8.9, -2.2) & (-9.1, -1.0), boulder (-9.62, -1.85), and
# Threshold_West_Bamboo (Z >= -0.40).
ANCHOR_CENTER_THREE: tuple[float, float, float] = (-8.62, 0.0, -1.48)

CABIN_FORBIDDEN_X = 8.15
CABIN_FORBIDDEN_Z = 7.65
MAX_ALLOWED_X_THREE = -8.35
ESTATE_MAX_X = 17.4
ESTATE_MAX_Z = 16.4
TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

ALLOWED_MATERIAL_NAMES: frozenset[str] = frozenset(
    {
        "Mat_JP_Cedar_Timber",
        "Mat_JP_Cedar_Dark_Tex",
        "Mat_JP_Vermilion_Lacquer",
        "Mat_JP_Kawara_Roof",
        "Mat_JP_Granite_Dark",
        "Mat_JP_Granite_Stone",
        "Mat_JP_Bamboo_Stalk",
        "Mat_JP_Gold_Brass",
    }
)

# Canonical UV repeat rates (repeats/meter) matching build_japan_landmarks.py
_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Bamboo_Stalk": 0.70,
    "Mat_JP_Gold_Brass": 1.00,
}

# Lean Principled BSDF fallback specs (Coat=0.0, Sheen=0.0, Specular IOR Level=0.5)
_FALLBACK_MAT_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Cedar_Timber": ("#a87b4f", 0.66, 0.0),
    "Mat_JP_Cedar_Dark_Tex": ("#3a2d24", 0.66, 0.0),
    "Mat_JP_Vermilion_Lacquer": ("#b82e1f", 0.40, 0.04),
    "Mat_JP_Kawara_Roof": ("#23272e", 0.36, 0.14),
    "Mat_JP_Granite_Dark": ("#3c4147", 0.78, 0.02),
    "Mat_JP_Granite_Stone": ("#6d726e", 0.78, 0.02),
    "Mat_JP_Bamboo_Stalk": ("#4e7639", 0.48, 0.0),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
}


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Helpers
# ---------------------------------------------------------------------------


def t2b(x: float, y: float, z: float) -> tuple[float, float, float]:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return (float(x), -float(z), float(y))


def t2b_vec(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender Vector."""
    return Vector((float(x), -float(z), float(y)))


def b2t(co: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to canonical Three.js (x, z, -y)."""
    return (float(co[0]), float(co[2]), -float(co[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_str: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_str.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        float(alpha),
    )


def _get_or_create_material(
    name: str,
    mats: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse canonical Mat_JP_* datablock or create a lean Principled BSDF fallback."""
    if name not in ALLOWED_MATERIAL_NAMES:
        raise ValueError(f"Disallowed material name for w2_08_fire_buckets: {name}")

    if isinstance(mats, dict):
        cand = mats.get(name)
        if isinstance(cand, bpy.types.Material):
            return cand

    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic = _FALLBACK_MAT_SPECS[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = True
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (320, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (40, 0)

    rgba = _hex_to_linear_rgba(hex_col, 1.0)
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = float(metallic)
    for sock_name, val in (
        ("Coat Weight", 0.0),
        ("Sheen Weight", 0.0),
        ("Specular IOR Level", 0.5),
        ("IOR", 1.5),
    ):
        sock = bsdf.inputs.get(sock_name)
        if sock is not None:
            sock.default_value = val

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


def _resolve_materials(
    mats: dict[str, bpy.types.Material] | None,
) -> dict[str, bpy.types.Material]:
    return {name: _get_or_create_material(name, mats) for name in ALLOWED_MATERIAL_NAMES}


def _resolve_static_group(groups: dict[str, bpy.types.Object]) -> bpy.types.Object:
    grp = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if grp is None:
        grp = bpy.data.objects.get("Japan_Static")
    if grp is None:
        grp = bpy.data.objects.new("Japan_Static", None)
        grp.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(grp)
        if isinstance(groups, dict):
            groups["Japan_Static"] = grp
    return grp


# ---------------------------------------------------------------------------
# Watertight BMesh Primitives & Metric UV Helpers
# ---------------------------------------------------------------------------


def _apply_metric_box_uv(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    default_scale: float = 0.75,
) -> None:
    """Write finite metric box-projected UV0 (`UVMap`) directly onto BMesh loops."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    bm.normal_update()
    scales = [
        _PBR_UV_SCALE.get(m.name if m is not None else "", default_scale)
        for m in materials
    ]
    for face in bm.faces:
        sc = scales[face.material_index] if 0 <= face.material_index < len(scales) else default_scale
        nx, ny, nz = abs(face.normal.x), abs(face.normal.y), abs(face.normal.z)
        for lp in face.loops:
            co = lp.vert.co
            if nz >= nx and nz >= ny:
                u, v = co.x * sc, co.y * sc
            elif nx >= ny:
                u, v = co.y * sc, co.z * sc
            else:
                u, v = co.x * sc, co.z * sc
            lp[uv_layer].uv = (float(u), float(v))


def _finalize_mesh(
    name: str,
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    parent_empty: bpy.types.Object,
) -> bpy.types.Object:
    """Ensure outward normals, clean metric UVMap, zero COLOR_0, and clean parenting."""
    if len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    _apply_metric_box_uv(bm, materials)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)

    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])

    if len(mesh.uv_layers) > 0:
        mesh.uv_layers[0].name = "UVMap"
        mesh.uv_layers.active = mesh.uv_layers[0]
        mesh.uv_layers[0].active_render = True
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    col = bpy.context.scene.collection
    if obj.name not in col.objects:
        col.objects.link(obj)
    obj.parent = parent_empty
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


def _add_box_t(
    bm: bmesh.types.BMesh,
    center_t: tuple[float, float, float],
    size_t: tuple[float, float, float],
    rot_three: tuple[float, float, float] = (0.0, 0.0, 0.0),
    *,
    mat_idx: int = 0,
    smooth: bool = False,
) -> None:
    """Append a closed 12-tri box defined by Three.js center, dimensions, and XYZ Euler."""
    sx, sy, sz = float(size_t[0]), float(size_t[1]), float(size_t[2])
    existing = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    rot_m = Euler(rot_three, "XYZ").to_matrix()
    cx, cy, cz = center_t
    for v in ret["verts"]:
        pt_t = rot_m @ Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
        v.co = t2b_vec(cx + pt_t.x, cy + pt_t.y, cz + pt_t.z)
    for f in bm.faces:
        if f not in existing:
            f.material_index = mat_idx
            f.smooth = smooth


def _add_kawara_rib_t(
    bm: bmesh.types.BMesh,
    *,
    x_east: float,
    y_east: float,
    x_west: float,
    y_west: float,
    z_center: float,
    half_w: float,
    rib_h: float,
    mat_idx: int,
) -> None:
    """Add a closed 8-tri sculpted Kawara barrel-tile rib seated flush along the sloped eave."""
    dx = x_east - x_west
    dy = y_east - y_west
    ln = max(1e-5, math.hypot(dx, dy))
    nx = -dy / ln
    ny = dx / ln
    if ny < 0.0:
        nx, ny = -nx, -ny

    def _tri_ring(px: float, py: float) -> list[bmesh.types.BMVert]:
        return [
            bm.verts.new(t2b(px, py, z_center - half_w)),
            bm.verts.new(t2b(px, py, z_center + half_w)),
            bm.verts.new(t2b(px + nx * rib_h, py + ny * rib_h, z_center)),
        ]

    re = _tri_ring(x_east, y_east)
    rw = _tri_ring(x_west, y_west)
    for s in range(3):
        sn = (s + 1) % 3
        f = bm.faces.new((re[s], re[sn], rw[sn], rw[s]))
        f.material_index = mat_idx
        f.smooth = False
    for cap in (tuple(reversed(re)), tuple(rw)):
        fc = bm.faces.new(cap)
        fc.material_index = mat_idx
        fc.smooth = False


def _add_lofted_rings_t(
    bm: bmesh.types.BMesh,
    rings_t: Sequence[Sequence[tuple[float, float, float]]],
    ring_mat_indices: Sequence[int],
    *,
    bottom_mat_idx: int,
    top_mat_idx: int,
    ring_smooth: Sequence[bool] | None = None,
) -> None:
    """Loft a closed watertight stack of equal-length Three.js rings with per-band materials."""
    n_rings = len(rings_t)
    if n_rings < 2:
        return
    n_sides = len(rings_t[0])
    bm_rings = [[bm.verts.new(t2b(*pt)) for pt in ring] for ring in rings_t]

    for r_idx in range(n_rings - 1):
        r0, r1 = bm_rings[r_idx], bm_rings[r_idx + 1]
        m_idx = ring_mat_indices[r_idx]
        sm = ring_smooth[r_idx] if ring_smooth is not None else True
        for s in range(n_sides):
            sn = (s + 1) % n_sides
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = m_idx
            f.smooth = sm

    f_bot = bm.faces.new(tuple(reversed(bm_rings[0])))
    f_bot.material_index = bottom_mat_idx
    f_bot.smooth = False

    f_top = bm.faces.new(tuple(bm_rings[-1]))
    f_top.material_index = top_mat_idx
    f_top.smooth = False


def _ring_circle_t(
    cx: float,
    y: float,
    cz: float,
    radius: float,
    sides: int,
    yaw_rad: float = 0.0,
) -> list[tuple[float, float, float]]:
    return [
        (
            cx + math.cos(yaw_rad + math.tau * s / sides) * radius,
            y,
            cz + math.sin(yaw_rad + math.tau * s / sides) * radius,
        )
        for s in range(sides)
    ]


# ---------------------------------------------------------------------------
# Sub-Assembly Builders
# ---------------------------------------------------------------------------


def _build_fire_bucket_shelter(
    parent_empty: bpy.types.Object,
    m: dict[str, bpy.types.Material],
    anchor: tuple[float, float, float],
) -> bpy.types.Object:
    """Build Mesh 1: granite footings, cedar bench & 2-post Kawara shelter + sign plaque."""
    cx, cy, cz = anchor
    bm = bmesh.new()
    # 0=Granite_Stone, 1=Cedar_Timber, 2=Cedar_Dark_Tex, 3=Kawara_Roof, 4=Vermilion, 5=Gold_Brass
    materials = [
        m["Mat_JP_Granite_Stone"],
        m["Mat_JP_Cedar_Timber"],
        m["Mat_JP_Cedar_Dark_Tex"],
        m["Mat_JP_Kawara_Roof"],
        m["Mat_JP_Vermilion_Lacquer"],
        m["Mat_JP_Gold_Brass"],
    ]

    post_x = cx + 0.11  # -8.51 (rear-aligned posts so front -X view of buckets is open)
    bench_x = cx - 0.03  # -8.65 (centered beneath buckets)

    # 1. Two flat hand-dressed granite footing stones grounded cleanly into Y=0.0 (24 tris)
    for sz_off in (-0.36, 0.36):
        _add_box_t(
            bm,
            (cx, cy + 0.017, cz + sz_off),
            (0.36, 0.070, 0.16),
            mat_idx=0,
        )

    # 2. Twin charred-cedar cross sleepers on granite stones + thick cedar bucket bench (36 tris)
    for sz_off in (-0.36, 0.36):
        _add_box_t(
            bm,
            (bench_x + 0.02, cy + 0.072, cz + sz_off),
            (0.28, 0.044, 0.056),
            mat_idx=2,
        )
    _add_box_t(
        bm,
        (bench_x, cy + 0.114, cz),
        (0.25, 0.040, 0.88),
        mat_idx=1,
    )

    # 3. Twin vertical cedar shelter posts + rear retaining rail + top mortised crossbar (48 tris)
    for sz_off in (-0.36, 0.36):
        _add_box_t(
            bm,
            (post_x, cy + 0.520, cz + sz_off),
            (0.056, 0.940, 0.056),
            mat_idx=1,
        )
    # Lower back retaining crossbar behind the buckets (`Y = 0.44..0.484m`, clears bucket rims)
    _add_box_t(
        bm,
        (post_x, cy + 0.462, cz),
        (0.042, 0.044, 0.74),
        mat_idx=2,
    )
    # Top horizontal crossbar (`keta`) with protruding Kyoto mortised tenon tails (`Y = 0.925..0.980m`)
    _add_box_t(
        bm,
        (post_x, cy + 0.952, cz),
        (0.066, 0.056, 0.94),
        mat_idx=2,
    )

    # 4. Two sloped cantilever eave arms (`ude-gi`) supporting the angled Kawara rain eaves (24 tris)
    roof_run = 0.46
    roof_drop = 0.165
    eave_pitch = math.atan2(roof_drop, roof_run)  # tilts down toward West (-X)
    for sz_off in (-0.36, 0.36):
        _add_box_t(
            bm,
            (cx - 0.01, cy + 1.005, cz + sz_off),
            (0.45, 0.044, 0.046),
            rot_three=(0.0, 0.0, eave_pitch),
            mat_idx=2,
        )

    # 5. Angled Kawara-tile rain eaves (`hisashi`): sloped deck + East ridge + 4 barrel ribs (56 tris)
    # East high edge: X = -8.39, Y = 1.115m -> West low drip eave: X = -8.85, Y = 0.950m
    roof_len_slope = math.hypot(roof_run, roof_drop)
    _add_box_t(
        bm,
        (cx, cy + 1.032, cz),
        (roof_len_slope + 0.02, 0.036, 0.98),
        rot_three=(0.0, 0.0, eave_pitch),
        mat_idx=3,
    )
    # East Kawara ridge coping bar (`mune`) strictly <= -8.38
    _add_box_t(
        bm,
        (cx + 0.21, cy + 1.135, cz),
        (0.068, 0.052, 1.00),
        mat_idx=3,
    )
    # 4 sculpted Kawara barrel-tile ribs (`maru-gawara`) seated flush on the tiled roof slope
    for rz in (cz - 0.40, cz - 0.135, cz + 0.135, cz + 0.40):
        _add_kawara_rib_t(
            bm,
            x_east=cx + 0.19,
            y_east=cy + 1.110,
            x_west=cx - 0.23,
            y_west=cy + 0.958,
            z_center=rz,
            half_w=0.022,
            rib_h=0.030,
            mat_idx=3,
        )

    # 6. Angled wooden fire-safety sign plaque (`防火用水`) suspended cleanly from crossbar (48 tris)
    # Negative Z rotation tilts -X face upward (+Y) toward bamboo path & aerial camera
    sign_tilt = -math.radians(18.0)
    sign_rot_m = Euler((0.0, 0.0, sign_tilt), "XYZ").to_matrix()
    sign_org = Vector((cx - 0.04, cy + 0.785, cz))

    # Dark cedar horizontal bracket cleat linking sign cleanly back to top crossbar & post plane
    _add_box_t(
        bm,
        (cx + 0.035, cy + 0.878, cz),
        (0.16, 0.032, 0.22),
        mat_idx=2,
    )
    # Angled warm-cedar wooden notice plaque board (0.34m wide x 0.155m tall x 0.020m thick)
    _add_box_t(
        bm,
        (sign_org.x, sign_org.y, sign_org.z),
        (0.020, 0.155, 0.34),
        rot_three=(0.0, 0.0, sign_tilt),
        mat_idx=1,
    )
    # Bold Kyoto vermilion lacquer warning header bar across the top of the plaque
    crest_pos = sign_org + (sign_rot_m @ Vector((0.0, 0.058, 0.0)))
    _add_box_t(
        bm,
        (crest_pos.x, crest_pos.y, crest_pos.z),
        (0.024, 0.036, 0.346),
        rot_three=(0.0, 0.0, sign_tilt),
        mat_idx=4,
    )
    # Brushed-brass mounting emblem clasp centering the plaque header
    brass_pos = sign_org + (sign_rot_m @ Vector((-0.011, 0.058, 0.0)))
    _add_box_t(
        bm,
        (brass_pos.x, brass_pos.y, brass_pos.z),
        (0.008, 0.026, 0.052),
        rot_three=(0.0, 0.0, sign_tilt),
        mat_idx=5,
    )

    return _finalize_mesh("W2_08_Fire_Bucket_Shelter", bm, materials, parent_empty)


def _build_fire_buckets_and_ladle(
    parent_empty: bpy.types.Object,
    m: dict[str, bpy.types.Material],
    anchor: tuple[float, float, float],
) -> bpy.types.Object:
    """Build Mesh 2: 3 coopered cedar fire buckets w/ iron hoops & vermilion bands + bamboo ladle."""
    cx, cy, cz = anchor
    bm = bmesh.new()
    # 0=Cedar_Timber, 1=Granite_Dark (forged iron hoops), 2=Vermilion_Lacquer, 3=Cedar_Dark_Tex, 4=Bamboo_Stalk
    materials = [
        m["Mat_JP_Cedar_Timber"],
        m["Mat_JP_Granite_Dark"],
        m["Mat_JP_Vermilion_Lacquer"],
        m["Mat_JP_Cedar_Dark_Tex"],
        m["Mat_JP_Bamboo_Stalk"],
    ]

    bench_top_y = cy + 0.134
    bucket_x = cx - 0.03  # -8.65, centered directly on bench plank

    # 1. Three tapered 7-sided cedar coopered fire buckets seated solidly on bench (`Y=0.132..0.367m`)
    # Total per bucket: 66 (recessed multi-mat body) + 2*24 (2 iron hoops) = 114 tris -> 342 tris total
    bucket_specs = (
        (-0.245, 0.14),
        (0.000, -0.09),
        (0.245, 0.24),
    )
    n_sides = 7
    r_bot = 0.080
    r_top = 0.104
    h_bucket = 0.235
    wall_t = 0.015
    y_band = 0.122  # Vermilion painted upper band transition height

    for dz, yaw in bucket_specs:
        bz = cz + dz
        y0 = bench_top_y - 0.002  # 2mm flush seating into bench
        y_mid = y0 + y_band
        y_top = y0 + h_bucket
        y_in = y_top - 0.080
        r_mid = r_bot + (r_top - r_bot) * (y_band / h_bucket)

        rings = (
            _ring_circle_t(bucket_x, y0, bz, r_bot, n_sides, yaw),
            _ring_circle_t(bucket_x, y_mid, bz, r_mid, n_sides, yaw),
            _ring_circle_t(bucket_x, y_top, bz, r_top, n_sides, yaw),
            _ring_circle_t(bucket_x, y_top, bz, r_top - wall_t, n_sides, yaw),
            _ring_circle_t(bucket_x, y_in, bz, r_top - wall_t - 0.014, n_sides, yaw),
        )
        _add_lofted_rings_t(
            bm,
            rings,
            ring_mat_indices=(0, 2, 2, 3),  # lower cedar -> vermilion upper band -> vermilion rim -> dark interior
            bottom_mat_idx=0,
            top_mat_idx=3,
            ring_smooth=(True, True, False, True),
        )

        # Two proud forged dark-iron tension hoops per bucket (`Mat_JP_Granite_Dark`)
        # Built with `_ring_circle_t` at identical `yaw` so hoops stay 100% concentric to staves.
        for h_lo, h_hi in ((0.036, 0.056), (0.178, 0.198)):
            t_lo = h_lo / h_bucket
            t_hi = h_hi / h_bucket
            rh_lo = r_bot + (r_top - r_bot) * t_lo + 0.0055
            rh_hi = r_bot + (r_top - r_bot) * t_hi + 0.0055
            _add_lofted_rings_t(
                bm,
                (
                    _ring_circle_t(bucket_x, y0 + h_lo, bz, rh_lo, n_sides, yaw),
                    _ring_circle_t(bucket_x, y0 + h_hi, bz, rh_hi, n_sides, yaw),
                ),
                ring_mat_indices=(1,),
                bottom_mat_idx=1,
                top_mat_idx=1,
                ring_smooth=(False,),
            )

    # 2. Horizontal long-handled bamboo dipper ladle (`hishaku`) resting cleanly atop bucket rims
    # Cup base rests physically on the center bucket's north rim (`cz - 0.094`), while the
    # tapered handle bridges across the center bucket's south rim (`cz + 0.094`) and south bucket's north rim.
    rim_y = bench_top_y + h_bucket - 0.002
    cup_x = bucket_x - 0.012
    cup_z = cz - 0.092

    # Hollowed 5-sided bamboo dipper cup seated squarely on center bucket north rim (36 tris)
    cup_r_out = 0.035
    cup_r_in = 0.029
    cup_h = 0.056
    cup_rings = (
        _ring_circle_t(cup_x, rim_y - 0.001, cup_z, cup_r_out * 0.92, 5, 0.25),
        _ring_circle_t(cup_x, rim_y + cup_h, cup_z, cup_r_out, 5, 0.25),
        _ring_circle_t(cup_x, rim_y + cup_h, cup_z, cup_r_in, 5, 0.25),
        _ring_circle_t(cup_x, rim_y + 0.012, cup_z, cup_r_in * 0.90, 5, 0.25),
    )
    _add_lofted_rings_t(
        bm,
        cup_rings,
        ring_mat_indices=(4, 4, 4),
        bottom_mat_idx=4,
        top_mat_idx=4,
        ring_smooth=(True, False, True),
    )

    # Long tapered bamboo handle (`4`-sided lofted 3-station cane w/ flared bamboo node, 20 tris)
    # Resting directly across the center bucket south rim and south bucket north rim (`y ≈ rim_y + 0.008`)
    handle_p0 = Vector((cup_x + 0.002, rim_y + 0.014, cup_z + 0.028))
    handle_p1 = Vector((bucket_x + 0.014, rim_y + 0.007, cz + 0.285))
    h_dir = (handle_p1 - handle_p0).normalized()
    ref_up = Vector((0.0, 1.0, 0.0))
    u_ax = h_dir.cross(ref_up).normalized()
    v_ax = u_ax.cross(h_dir).normalized()
    h_mid = handle_p0.lerp(handle_p1, 0.50)

    def _cane_ring(pt: Vector, rad: float) -> list[tuple[float, float, float]]:
        pts_r: list[tuple[float, float, float]] = []
        for s in range(4):
            ang = math.tau * s / 4.0 + math.pi * 0.25
            off = (u_ax * math.cos(ang) + v_ax * math.sin(ang)) * rad
            p = pt + off
            pts_r.append((p.x, p.y, p.z))
        return pts_r

    _add_lofted_rings_t(
        bm,
        (
            _cane_ring(handle_p0, 0.010),
            _cane_ring(h_mid, 0.0125),  # Flared natural bamboo node ridge resting over rim
            _cane_ring(handle_p1, 0.0075),
        ),
        ring_mat_indices=(4, 4),
        bottom_mat_idx=4,
        top_mat_idx=4,
        ring_smooth=(True, True),
    )

    return _finalize_mesh("W2_08_Fire_Buckets_Props", bm, materials, parent_empty)


# ---------------------------------------------------------------------------
# Public Wave 2 Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> dict:
    """Build Wave 2 Detail 08 (Kyoto Bamboo Grove Fire-Bucket Shelter & Dipper).

    Mounts `W2_08_Fire_Bucket_Shelter` and `W2_08_Fire_Buckets_Props` under
    `groups["Japan_Static"]` strictly outside the central Nordic Cabin cutout.
    """
    del layout  # Canonical coordinates pinned to surveyed bamboo-grove pocket
    static_grp = _resolve_static_group(groups)
    m = _resolve_materials(mats)

    shelter_obj = _build_fire_bucket_shelter(static_grp, m, ANCHOR_CENTER_THREE)
    buckets_obj = _build_fire_buckets_and_ladle(static_grp, m, ANCHOR_CENTER_THREE)
    objs = [shelter_obj, buckets_obj]

    total_tris = sum(
        sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        for obj in objs
    )
    used_mats = sorted(
        {
            mat.name
            for obj in objs
            for mat in obj.data.materials
            if mat is not None
        }
    )
    return {
        "module": "w2_08_fire_buckets",
        "objects": objs,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Smoke Verification (`blender --background --factory-startup`)
# ---------------------------------------------------------------------------


def _run_standalone_verification() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    layout_path = Path(__file__).resolve().parent.parent / "japan_layout.json"
    layout = json.loads(layout_path.read_text(encoding="utf-8")) if layout_path.exists() else {}

    static_grp = bpy.data.objects.new("Japan_Static", None)
    static_grp.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(static_grp)
    groups = {"Japan_Static": static_grp}

    result = build_detail(layout, groups, None)
    bpy.context.view_layer.update()

    assert result["module"] == "w2_08_fire_buckets", f"Unexpected module: {result['module']}"
    objs: list[bpy.types.Object] = result["objects"]
    assert 1 <= len(objs) <= 2, f"Expected 1-2 merged meshes, got {len(objs)}"

    total_tris = 0
    th_min = [1e9, 1e9, 1e9]
    th_max = [-1e9, -1e9, -1e9]
    bl_min = [1e9, 1e9, 1e9]
    bl_max = [-1e9, -1e9, -1e9]

    for obj in objs:
        assert obj.type == "MESH" and obj.data is not None
        assert obj.name.startswith("W2_08_"), f"Object must start with W2_08_: {obj.name}"
        assert obj.parent is static_grp, f"{obj.name} must be parented to Japan_Static"

        # UVMap & zero COLOR_0 checks
        uv0 = obj.data.uv_layers.get("UVMap")
        assert uv0 is not None and obj.data.uv_layers[0].name == "UVMap", f"{obj.name} missing UVMap"
        assert len(obj.data.color_attributes) == 0, f"{obj.name} must not have COLOR_0"
        for uv_item in uv0.data:
            assert math.isfinite(uv_item.uv.x) and math.isfinite(uv_item.uv.y), f"{obj.name} non-finite UV"

        # Allowed materials check
        for mat in obj.data.materials:
            assert mat is not None and mat.name in ALLOWED_MATERIAL_NAMES, (
                f"{obj.name} uses disallowed material: {mat.name if mat else None}"
            )

        # Manifold & outward normal check (positive signed volume)
        bm_chk = bmesh.new()
        bm_chk.from_mesh(obj.data)
        non_manifold = sum(1 for e in bm_chk.edges if not e.is_manifold)
        vol = bm_chk.calc_volume(signed=True)
        bm_chk.free()
        assert non_manifold == 0, f"{obj.name} has {non_manifold} non-manifold edges"
        assert vol > 0.0, f"{obj.name} has inverted normals (signed volume={vol:.6f})"

        # World bounds & cabin cutout / estate checks across verts, edge mids & centroids
        mw = obj.matrix_world
        obj_verts_w = [mw @ v.co for v in obj.data.vertices]
        sample_pts = list(obj_verts_w)
        for edge in obj.data.edges:
            sample_pts.append(0.5 * (obj_verts_w[edge.vertices[0]] + obj_verts_w[edge.vertices[1]]))
        for poly in obj.data.polygons:
            sample_pts.append(mw @ poly.center)

        obj_th_min = [1e9, 1e9, 1e9]
        obj_th_max = [-1e9, -1e9, -1e9]
        for wp in sample_pts:
            tx, ty, tz = b2t(wp)
            assert abs(tx) <= ESTATE_MAX_X and abs(tz) <= ESTATE_MAX_Z, (
                f"{obj.name} outside estate bounds at Three ({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            assert not (abs(tx) <= CABIN_FORBIDDEN_X and abs(tz) <= CABIN_FORBIDDEN_Z), (
                f"{obj.name} penetrates cabin cutout at Three ({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            assert tx <= MAX_ALLOWED_X_THREE, (
                f"{obj.name} violates X <= {MAX_ALLOWED_X_THREE}: X={tx:.3f}"
            )
            # Clear walking corridor clearPathXRange [-12.6..-10.6]
            assert not (-12.6 <= tx <= -10.6), f"{obj.name} enters walking path X[-12.6..-10.6]: X={tx:.3f}"
            for i, val in enumerate((tx, ty, tz)):
                obj_th_min[i] = min(obj_th_min[i], val)
                obj_th_max[i] = max(obj_th_max[i], val)
                th_min[i] = min(th_min[i], val)
                th_max[i] = max(th_max[i], val)
            for i, val in enumerate((wp.x, wp.y, wp.z)):
                bl_min[i] = min(bl_min[i], val)
                bl_max[i] = max(bl_max[i], val)

        tris = sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        total_tris += tris
        print(
            f"  - {obj.name:28s}: {tris:4d} tris | vol={vol:.4f} | "
            f"Three X[{obj_th_min[0]:+.2f}..{obj_th_max[0]:+.2f}] "
            f"Y[{obj_th_min[1]:+.2f}..{obj_th_max[1]:+.2f}] "
            f"Z[{obj_th_min[2]:+.2f}..{obj_th_max[2]:+.2f}]"
        )

    assert result["triangles"] == total_tris, "Returned triangle count mismatch"
    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Total tris {total_tris} outside hard budget [{TRI_BUDGET_MIN}..{TRI_BUDGET_MAX}]"
    )
    assert -0.04 <= th_min[1] <= 0.01, f"Shelter not grounded at Y=0.0 (minY={th_min[1]:.4f})"

    # Verify Principled BSDF fallback material contract
    for mat in bpy.data.materials:
        if mat.node_tree is None:
            continue
        for node in mat.node_tree.nodes:
            if node.type == "BSDF_PRINCIPLED":
                assert node.inputs["Coat Weight"].default_value <= 1e-5, f"{mat.name} Coat != 0"
                assert node.inputs["Sheen Weight"].default_value <= 1e-5, f"{mat.name} Sheen != 0"
                assert abs(node.inputs["Specular IOR Level"].default_value - 0.5) <= 1e-5, (
                    f"{mat.name} Specular IOR Level != 0.5"
                )

    print(
        f"[w2_08_fire_buckets] VERIFIED OK | total_tris={total_tris} | "
        f"materials={result['materials']}"
    )
    print(
        f"  Three.js BBox: X[{th_min[0]:+.3f}..{th_max[0]:+.3f}], "
        f"Y[{th_min[1]:+.3f}..{th_max[1]:+.3f}], Z[{th_min[2]:+.3f}..{th_max[2]:+.3f}]"
    )
    print(
        f"  Blender  BBox: X[{bl_min[0]:+.3f}..{bl_max[0]:+.3f}], "
        f"Y[{bl_min[1]:+.3f}..{bl_max[1]:+.3f}], Z[{bl_min[2]:+.3f}..{bl_max[2]:+.3f}]"
    )


if __name__ == "__main__":
    _run_standalone_verification()
