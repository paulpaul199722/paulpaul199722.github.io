"""Blender 5.3 Detail #15: Petite Shinto Chozuya (Purification Water Pavilion).

Places a finely proportioned 4-post dark-cedar Shinto Chozuya purification pavilion
on a 100% unobstructed spot on the west-front Inari Shrine Terrace courtyard
(`Three.js (9.42, 0.60, -9.20)` -> `Blender (9.42, +9.20, 0.60)`), strictly clear of
the terrace retaining walls & Tamagaki edges, Grand Stairs, Senbon-Torii eaves,
Path Yukimi Lantern #3, Prop_Ema_Board, stepping stones, Nobori banners, and the
central Cabin Cutout.

Sculpted features (500-850 tris total):
1. Grounded dark-stone cobblestone drainage bed with recessed perimeter curb,
   sculpted river cobbles, and 4 chiseled granite `soseki` post footings.
2. 4-post dark-cedar (`Mat_JP_Cedar_Dark_Tex`) pavilion with mortised tie-beams
   (`keta`/`hari`) with projecting tenons, gable king-posts (`tsuka`), ridge purlin,
   and graceful concave overhanging Kawara tile gable roof (`Mat_JP_Kawara_Roof`)
   with upturned corner `sori`, raised `marugawara` tile ribs, `omune` ridge cap,
   `onigawara` end caps, and warm Hinoki underside soffit & rafters (`Mat_JP_Cedar_Timber`).
3. Hollowed carved rectangular granite `Chozubachi` water trough (`Mat_JP_Granite_Stone`,
   wet interior `Mat_JP_Granite_Dark`) on twin basalt support sills, filled with a
   glossy jade-teal water surface & pouring trickle (`Mat_JP_Chozuya_Pool`), fed by a
   segmented bamboo `kakehi` pipe & spout (`Mat_JP_Bamboo_Stalk`), topped by twin
   bamboo rails holding 2 resting cedar wooden ladles (`hishaku`).
4. Warm hanging Washi lantern (`Emissive_Detail_15_Chozuya_Glow` parented to
   `groups["Japan_Emissive"]` using `Mat_JP_Detail_Emissive` mapped cleanly to the
   `washi_chochin` atlas tile) tucked neatly under the gable ridge.

Coordinate contract:
  Canonical Three.js (+X right, +Y up, +Z front) -> Blender (+X right, -Y front, +Z up):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list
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
# Placement & Architectural Constants (Canonical Three.js coordinates)
# ---------------------------------------------------------------------------

# Verified clear courtyard pocket on SW Inari Shrine Terrace (Y = 0.60m):
# - Terrace south edge Z=-8.40 (south roof eave Z=-8.72 -> +0.32m clear; +0.17m clear of Tamagaki)
# - Terrace west edge  X= 6.80 (west  roof eave X= 8.73 -> +1.93m clear)
# - Prop_Ema_Board     SW eave (8.44, -9.65)            -> >= 0.25m clear
# - Inari Senbon Torii west eave X=10.36                -> +0.25m clear
# - Lantern Path #3    (11.00, 0.60, -8.80, r=0.44)     -> +0.45m clear
# - Stepping stones    nearest (10.32, -10.21)          -> >= 0.28m clear
# - Left Nobori banner (9.15..9.98, -7.20)              -> > 1.45m clear
# - Cabin Cutout       (X <= 8.02, Z >= -7.52)          -> > 1.20m clear
CHOZUYA_POS_THREE: tuple[float, float, float] = (9.42, 0.60, -9.20)
CHOZUYA_YAW_RAD: float = 0.0

_ATLAS_UV_JSON_PATH = Path(__file__).resolve().parent.parent / "textures" / "japan_atlas_uv.json"
_DEFAULT_WASHI_CHOCHIN_UV: tuple[float, float, float, float] = (
    0.505859375,
    0.005859375,
    0.994140625,
    0.494140625,
)

_METRIC_UV_SCALE: dict[str, float] = {
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Bamboo_Stalk": 0.70,
    "Mat_JP_Chozuya_Pool": 1.00,
}


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Helpers
# ---------------------------------------------------------------------------


def three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert canonical Three.js (x, y, z) -> Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def blender_to_three(pos: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) -> canonical Three.js (x, z, -y)."""
    return (float(pos[0]), float(pos[2]), -float(pos[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        float(alpha),
    )


def _load_washi_chochin_uv() -> tuple[float, float, float, float]:
    """Read exact `washi_chochin` UV0 rect from japan_atlas_uv.json, with safe fallback."""
    try:
        if _ATLAS_UV_JSON_PATH.exists():
            data = json.loads(_ATLAS_UV_JSON_PATH.read_text(encoding="utf-8"))
            uv = data["tiles"]["washi_chochin"]["uv"]
            return (float(uv[0]), float(uv[1]), float(uv[2]), float(uv[3]))
    except Exception:
        pass
    return _DEFAULT_WASHI_CHOCHIN_UV


def _get_or_create_lean_pbr(
    name: str,
    hex_color: str,
    *,
    mats: dict[str, bpy.types.Material] | None = None,
    alias_keys: Sequence[str] = (),
    roughness: float = 0.72,
    metallic: float = 0.0,
    alpha: float = 1.0,
    emission_hex: str | None = None,
    emission_strength: float = 0.0,
    backface_culling: bool = True,
) -> bpy.types.Material:
    """Reuse an existing scene material or create a lean Principled BSDF fallback.

    Strictly keeps Coat Weight = 0.0, Sheen Weight = 0.0, Specular IOR Level = 0.5,
    and IOR = 1.5 so glTF exports pure MeshStandardMaterial with zero Physical extensions.
    """
    if isinstance(mats, dict):
        if name in mats and mats[name] is not None:
            return mats[name]
        for key in alias_keys:
            if key in mats and mats[key] is not None:
                return mats[key]

    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = backface_culling and alpha >= 0.999
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    rgba = _hex_to_linear_rgba(hex_color, 1.0)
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

    if alpha < 0.999:
        bsdf.inputs["Alpha"].default_value = float(alpha)
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"

    if emission_hex is not None and emission_strength > 0.0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = _hex_to_linear_rgba(emission_hex, 1.0)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = float(emission_strength)

    mat.diffuse_color = (rgba[0], rgba[1], rgba[2], float(alpha))
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


def _resolve_materials(mats: dict[str, bpy.types.Material] | None) -> dict[str, bpy.types.Material]:
    """Resolve all canonical Japanese Sanctuary materials with lean Principled BSDF fallbacks."""
    return {
        "cedar_dark": _get_or_create_lean_pbr(
            "Mat_JP_Cedar_Dark_Tex",
            "#3d2f25",
            mats=mats,
            alias_keys=("cedar_dark", "cedar_dark_tex"),
            roughness=0.66,
            metallic=0.0,
        ),
        "cedar_timber": _get_or_create_lean_pbr(
            "Mat_JP_Cedar_Timber",
            "#b88a58",
            mats=mats,
            alias_keys=("hinoki", "cedar_timber"),
            roughness=0.66,
            metallic=0.0,
        ),
        "kawara_roof": _get_or_create_lean_pbr(
            "Mat_JP_Kawara_Roof",
            "#272b33",
            mats=mats,
            alias_keys=("kawara", "kawara_roof"),
            roughness=0.36,
            metallic=0.14,
        ),
        "granite_stone": _get_or_create_lean_pbr(
            "Mat_JP_Granite_Stone",
            "#7a7d79",
            mats=mats,
            alias_keys=("stone_mossy", "granite_stone"),
            roughness=0.78,
            metallic=0.02,
        ),
        "granite_dark": _get_or_create_lean_pbr(
            "Mat_JP_Granite_Dark",
            "#3c4146",
            mats=mats,
            alias_keys=("basalt_dark", "granite_dark"),
            roughness=0.78,
            metallic=0.02,
        ),
        "bamboo_stalk": _get_or_create_lean_pbr(
            "Mat_JP_Bamboo_Stalk",
            "#6b8447",
            mats=mats,
            alias_keys=("bamboo_green", "bamboo_dry", "bamboo_stalk"),
            roughness=0.48,
            metallic=0.0,
        ),
        "basin_pool": _get_or_create_lean_pbr(
            "Mat_JP_Chozuya_Pool",
            "#3c7c82",
            mats=mats,
            alias_keys=("basin_pool",),
            roughness=0.14,
            metallic=0.04,
            alpha=1.0,
            backface_culling=True,
        ),
        "detail_emissive": _get_or_create_lean_pbr(
            "Mat_JP_Detail_Emissive",
            "#ffcb82",
            mats=mats,
            alias_keys=("detail_emissive",),
            roughness=0.28,
            metallic=0.0,
            emission_hex="#ffb65c",
            emission_strength=2.4,
        ),
    }


# ---------------------------------------------------------------------------
# BMesh Sculpting & Explicit/Metric UV0 Helpers
# ---------------------------------------------------------------------------


def _xf(center: Sequence[float] = (0.0, 0.0, 0.0), rot: Sequence[float] = (0.0, 0.0, 0.0)) -> Matrix:
    return Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()


def _ensure_uv_layer(bm: bmesh.types.BMesh):
    layer = bm.loops.layers.uv.get("UVMap")
    if layer is None:
        layer = bm.loops.layers.uv.new("UVMap")
    return layer


def _ensure_explicit_uv_tag(bm: bmesh.types.BMesh):
    layer = bm.faces.layers.int.get("_explicit_uv")
    if layer is None:
        layer = bm.faces.layers.int.new("_explicit_uv")
    return layer


def _add_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    *,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    sx, sy, sz = float(size[0]), float(size[1]), float(size[2])
    for v in verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    bmesh.ops.transform(bm, matrix=_xf(center, rot), verts=verts)
    faces = list({f for v in verts for f in v.link_faces})
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_frustum_box(
    bm: bmesh.types.BMesh,
    bot_xy: tuple[float, float],
    top_xy: tuple[float, float],
    z0: float,
    z1: float,
    *,
    center_xy: tuple[float, float] = (0.0, 0.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add a closed tapered rectangular plinth/frustum (12 tris, outward CCW normals)."""
    cx, cy = center_xy
    bx, by = bot_xy[0] * 0.5, bot_xy[1] * 0.5
    tx, ty = top_xy[0] * 0.5, top_xy[1] * 0.5
    vb = [
        bm.verts.new((cx - bx, cy - by, z0)),
        bm.verts.new((cx + bx, cy - by, z0)),
        bm.verts.new((cx + bx, cy + by, z0)),
        bm.verts.new((cx - bx, cy + by, z0)),
    ]
    vt = [
        bm.verts.new((cx - tx, cy - ty, z1)),
        bm.verts.new((cx + tx, cy - ty, z1)),
        bm.verts.new((cx + tx, cy + ty, z1)),
        bm.verts.new((cx - tx, cy + ty, z1)),
    ]
    faces: list[bmesh.types.BMFace] = []
    for i in range(4):
        j = (i + 1) % 4
        faces.append(bm.faces.new((vb[i], vb[j], vt[j], vt[i])))
    faces.append(bm.faces.new((vb[3], vb[2], vb[1], vb[0])))
    faces.append(bm.faces.new((vt[0], vt[1], vt[2], vt[3])))
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_cylinder(
    bm: bmesh.types.BMesh,
    radius_bottom: float,
    radius_top: float,
    depth: float,
    *,
    segments: int = 6,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    cap_ends: bool = True,
) -> list[bmesh.types.BMFace]:
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=cap_ends,
        cap_tris=False,
        segments=max(3, int(segments)),
        radius1=float(radius_bottom),
        radius2=float(radius_top),
        depth=float(depth),
    )
    verts = ret["verts"]
    bmesh.ops.transform(bm, matrix=_xf(center, rot), verts=verts)
    faces = list({f for v in verts for f in v.link_faces})
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_river_cobble(
    bm: bmesh.types.BMesh,
    radii: tuple[float, float, float],
    center: tuple[float, float, float],
    yaw: float,
    mat_idx: int,
) -> list[bmesh.types.BMFace]:
    """Add a lean sculpted flattened river cobblestone (10 tris, closed outward solid)."""
    rx, ry, rz = radii
    cx, cy, cz = center
    ca, sa = math.cos(yaw), math.sin(yaw)

    def _pt(lx: float, ly: float, lz: float) -> Vector:
        return Vector((cx + lx * ca - ly * sa, cy + lx * sa + ly * ca, cz + lz))

    # 5-sided grounded base ring + slightly offset rounded apex dome (10 tris total)
    ring_b: list[bmesh.types.BMVert] = []
    for i in range(5):
        a = (math.tau * i) / 5.0
        # Slight organic asymmetry so stones look hand-laid rather than identical
        mod = 1.0 + 0.10 * math.sin(a * 2.0 + yaw * 1.7)
        ring_b.append(bm.verts.new(_pt(math.cos(a) * rx * mod, math.sin(a) * ry * mod, -0.008)))
    v_top = bm.verts.new(_pt(rx * 0.06, -ry * 0.04, rz))

    faces: list[bmesh.types.BMFace] = []
    for i in range(5):
        j = (i + 1) % 5
        faces.append(bm.faces.new((ring_b[i], ring_b[j], v_top)))
    faces.append(bm.faces.new(list(reversed(ring_b))))
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_prism_along_points(
    bm: bmesh.types.BMesh,
    pts: Sequence[tuple[float, float, float]],
    half_w: float,
    height: float,
    *,
    mat_idx: int = 0,
    up_hint: Vector = Vector((0.0, 0.0, 1.0)),
) -> list[bmesh.types.BMFace]:
    """Sweep a watertight 3-sided triangular ridge rib along a 3D polyline (14 tris for 3 pts)."""
    vecs = [Vector(p) for p in pts]
    if len(vecs) < 2:
        return []
    rings: list[list[bmesh.types.BMVert]] = []
    for i, p in enumerate(vecs):
        if i == 0:
            tan = vecs[1] - vecs[0]
        elif i == len(vecs) - 1:
            tan = vecs[-1] - vecs[-2]
        else:
            tan = vecs[i + 1] - vecs[i - 1]
        tan = tan.normalized() if tan.length > 1e-6 else Vector((0.0, 1.0, 0.0))
        side = tan.cross(up_hint)
        if side.length < 1e-5:
            side = Vector((1.0, 0.0, 0.0))
        else:
            side.normalize()
        up = side.cross(tan).normalized()
        if up.z < 0.0:
            up = -up
            side = -side
        rings.append([
            bm.verts.new(p - side * half_w),
            bm.verts.new(p + side * half_w),
            bm.verts.new(p + up * height),
        ])
    faces: list[bmesh.types.BMFace] = []
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for k in range(3):
            kn = (k + 1) % 3
            faces.append(bm.faces.new((r0[k], r0[kn], r1[kn], r1[k])))
    faces.append(bm.faces.new((rings[0][2], rings[0][1], rings[0][0])))
    faces.append(bm.faces.new((rings[-1][0], rings[-1][1], rings[-1][2])))
    for f in faces:
        f.material_index = mat_idx
    return faces


def _tag_bamboo_culm_uv(
    bm: bmesh.types.BMesh,
    faces: Sequence[bmesh.types.BMFace],
    *,
    axis: str = "Z",
    center_pair: tuple[float, float] = (0.0, 0.0),
    col_index: int = 2,
    v_scale: float = 0.65,
) -> None:
    """Map cylindrical bamboo faces cleanly onto ONE single culm column of Japan_Bamboo_Albedo."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_uv_tag(bm)
    col = col_index % 14
    u_base = (col + 0.12) / 14.0
    u_span = 0.76 / 14.0
    c0, c1 = center_pair
    for f in faces:
        if not f.is_valid:
            continue
        f[tag_layer] = 1
        for loop in f.loops:
            co = loop.vert.co
            if axis == "Z":
                ang = math.atan2(co.y - c1, co.x - c0)
                v = co.z * v_scale
            elif axis == "X":
                ang = math.atan2(co.z - c1, co.y - c0)
                v = co.x * v_scale
            else:
                ang = math.atan2(co.z - c1, co.x - c0)
                v = co.y * v_scale
            t = abs(((ang / math.pi) + 1.0) % 2.0 - 1.0)
            loop[uv_layer].uv = (u_base + t * u_span, v)


def _apply_metric_box_uv_untagged(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    default_scale: float = 0.75,
) -> None:
    """Apply metric world-scale box UV0 to all untagged faces while preserving explicit UVs."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    mat_scales = [
        _METRIC_UV_SCALE.get(m.name if m is not None else "", default_scale)
        for m in materials
    ]
    for f in bm.faces:
        if tag_layer is not None and f[tag_layer] == 1:
            continue
        sc = mat_scales[f.material_index] if (0 <= f.material_index < len(mat_scales)) else default_scale
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            co = loop.vert.co
            if nz >= nx and nz >= ny:
                loop[uv_layer].uv = (co.x * sc, co.y * sc)
            elif nx >= ny:
                loop[uv_layer].uv = (co.y * sc, co.z * sc)
            else:
                loop[uv_layer].uv = (co.x * sc, co.z * sc)


def _finalize_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object | None,
    *,
    location: Vector | tuple[float, float, float] = (0.0, 0.0, 0.0),
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
    recalc_normals: bool = True,
    apply_box_uv: bool = True,
    sharp_angle_deg: float = 48.0,
) -> bpy.types.Object:
    """Finalize BMesh with outward normals, metric UVMap, crisp split creases, and zero COLOR_0."""
    if recalc_normals:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()

    # Strip any color attributes so textured PBR/atlas primitives emit zero redundant COLOR_0
    for col_layer in list(bm.loops.layers.color):
        bm.loops.layers.color.remove(col_layer)

    if apply_box_uv:
        _apply_metric_box_uv_untagged(bm, materials, default_scale=0.75)

    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    if tag_layer is not None:
        bm.faces.layers.int.remove(tag_layer)

    if sharp_angle_deg > 0.0:
        thresh = math.radians(sharp_angle_deg)
        sharp_edges = [
            e
            for e in bm.edges
            if len(e.link_faces) == 2 and e.calc_face_angle(0.0) > thresh
        ]
        if sharp_edges:
            bmesh.ops.split_edges(bm, edges=sharp_edges)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)

    if len(mesh.uv_layers) == 0:
        mesh.uv_layers.new(name="UVMap")

    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    obj.rotation_euler = Euler(rotation, "XYZ")

    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
        obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# Sculpted Architectural Sub-Assemblies
# ---------------------------------------------------------------------------


def _add_chozuya_foundation_and_cobbles(
    bm: bmesh.types.BMesh,
    *,
    granite_idx: int,
    dark_idx: int,
) -> None:
    """Build recessed dark-granite drainage bed, curb stones, river cobbles & 4 soseki footings."""
    # Single watertight hollowed recessed dark-basalt drainage curb & cobble bed (36 tris, zero corner overlap)
    def _ring(hx: float, hy: float, z: float) -> list[bmesh.types.BMVert]:
        return [
            bm.verts.new((-hx, -hy, z)),
            bm.verts.new((hx, -hy, z)),
            bm.verts.new((hx, hy, z)),
            bm.verts.new((-hx, hy, z)),
        ]

    r_bot = _ring(0.58, 0.388, -0.015)   # embedded 1.5cm into terrace (Y = 0.60m)
    r_out = _ring(0.58, 0.388, 0.056)    # dressed outer drainage curb top
    r_in_t = _ring(0.515, 0.322, 0.056)  # inner curb rim
    r_in_b = _ring(0.515, 0.322, 0.028)  # recessed wet cobblestone bed floor

    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((r_bot[i], r_bot[j], r_out[j], r_out[i])).material_index = dark_idx
        bm.faces.new((r_out[i], r_out[j], r_in_t[j], r_in_t[i])).material_index = dark_idx
        bm.faces.new((r_in_t[i], r_in_t[j], r_in_b[j], r_in_b[i])).material_index = dark_idx
    bm.faces.new((r_bot[3], r_bot[2], r_bot[1], r_bot[0])).material_index = dark_idx
    bm.faces.new((r_in_b[0], r_in_b[1], r_in_b[2], r_in_b[3])).material_index = dark_idx

    # 4 chiseled tapered granite corner post plinths (`soseki`) grounded cleanly at z = -0.015..0.095
    for sx in (-0.48, 0.48):
        for sy in (-0.30, 0.30):
            _add_frustum_box(
                bm,
                bot_xy=(0.17, 0.17),
                top_xy=(0.125, 0.125),
                z0=-0.015,
                z1=0.095,
                center_xy=(sx, sy),
                mat_idx=granite_idx,
            )

    # 5 hand-laid river cobblestones nestled visibly inside the recessed drainage bed
    cobble_specs = (
        (-0.30, -0.24, 0.028, (0.072, 0.054, 0.032), 0.35, granite_idx),
        (0.04, -0.25, 0.028, (0.068, 0.050, 0.028), 1.42, dark_idx),
        (0.35, -0.20, 0.028, (0.064, 0.052, 0.030), 2.20, granite_idx),
        (-0.24, 0.24, 0.028, (0.070, 0.050, 0.030), 0.90, dark_idx),
        (0.22, 0.24, 0.028, (0.066, 0.054, 0.032), 2.65, granite_idx),
    )
    for cx, cy, cz, rad, yaw, m_i in cobble_specs:
        _add_river_cobble(bm, rad, (cx, cy, cz), yaw, mat_idx=m_i)


def _add_chozuya_timber_frame(
    bm: bmesh.types.BMesh,
    *,
    cedar_dark_idx: int,
) -> None:
    """Build 4 dark-cedar square corner posts, mortised tie-beams (`keta`/`hari`), king-posts & ridge beam."""
    # 4 sturdy dark-cedar corner posts (`hashira`, z = 0.088 .. 1.61m)
    for sx in (-0.48, 0.48):
        for sy in (-0.30, 0.30):
            _add_box(bm, (0.082, 0.082, 1.522), center=(sx, sy, 0.849), mat_idx=cedar_dark_idx)

    # Front & rear mortised longitudinal plate beams (`keta`) with projecting tenon ends (`kibana`)
    for sy in (-0.30, 0.30):
        _add_box(bm, (1.20, 0.070, 0.088), center=(0.0, sy, 1.530), mat_idx=cedar_dark_idx)

    # Left & right mortised cross tie-beams (`hari`) interlocking at post tops
    for sx in (-0.48, 0.48):
        _add_box(bm, (0.070, 0.80, 0.084), center=(sx, 0.0, 1.448), mat_idx=cedar_dark_idx)
        # Gable king-post (`tsuka`) rising from cross tie-beam to support main ridge purlin
        _add_box(bm, (0.066, 0.066, 0.44), center=(sx, 0.0, 1.710), mat_idx=cedar_dark_idx)

    # Longitudinal ridge purlin (`munagi`) supporting the gable roof spine & lantern suspension
    _add_box(bm, (1.30, 0.064, 0.074), center=(0.0, 0.0, 1.915), mat_idx=cedar_dark_idx)


def _add_chozuya_kawara_roof(
    bm: bmesh.types.BMesh,
    *,
    kawara_idx: int,
    cedar_dark_idx: int,
    cedar_timber_idx: int,
) -> None:
    """Build a concave-curved overhanging Kawara tile gable roof with corner sori, ribs & rafters."""
    width_x = 1.38
    depth_y = 0.96
    eave_z = 1.58
    ridge_z = 2.02
    sori_lift = 0.042
    half_w = width_x * 0.5
    half_d = depth_y * 0.5
    half_t = 0.025

    def _roof_pt(u: float, v: float, dz: float = 0.0) -> tuple[float, float, float]:
        # u in [-1, 1] along ridge X; v in [-1, 1] across slopes Y (0 = ridge, +-1 = eaves)
        av = abs(v)
        z_curve = ridge_z - (ridge_z - eave_z) * (av ** 0.80) + sori_lift * (u * u) * (av ** 1.35)
        return (u * half_w, v * half_d, z_curve + dz)

    # 4 stations along X (3 smooth spans for upturned corner sori) x 5 stations across Y (4 slope strips)
    u_vals = (-1.0, -0.42, 0.42, 1.0)
    v_vals = (-1.0, -0.5, 0.0, 0.5, 1.0)
    top_grid: list[list[bmesh.types.BMVert]] = []
    bot_grid: list[list[bmesh.types.BMVert]] = []
    for u in u_vals:
        top_grid.append([bm.verts.new(_roof_pt(u, v, half_t)) for v in v_vals])
        bot_grid.append([bm.verts.new(_roof_pt(u, v, -half_t)) for v in v_vals])

    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_uv_tag(bm)
    slope_len = math.hypot(half_d, ridge_z - eave_z)
    slope_ratio = slope_len / max(half_d, 1e-4)
    tile_scale = 0.90

    # Top curved Kawara tile slopes (+Z outward normal) + explicit eave-aligned Kawara tile UV0
    for i in range(len(u_vals) - 1):
        for j in range(len(v_vals) - 1):
            f_top = bm.faces.new((
                top_grid[i][j],
                top_grid[i + 1][j],
                top_grid[i + 1][j + 1],
                top_grid[i][j + 1],
            ))
            f_top.material_index = kawara_idx
            f_top[tag_layer] = 1
            for loop in f_top.loops:
                co = loop.vert.co
                v_m = max(0.0, half_d - abs(co.y)) * slope_ratio
                loop[uv_layer].uv = (co.x * tile_scale, v_m * tile_scale)

            # Warm Hinoki underside soffit (-Z outward normal)
            f_bot = bm.faces.new((
                bot_grid[i][j + 1],
                bot_grid[i + 1][j + 1],
                bot_grid[i + 1][j],
                bot_grid[i][j],
            ))
            f_bot.material_index = cedar_timber_idx

    # Front (-Y) and Back (+Y) dark-cedar eave fascia bands
    for i in range(len(u_vals) - 1):
        f_front = bm.faces.new((bot_grid[i][0], bot_grid[i + 1][0], top_grid[i + 1][0], top_grid[i][0]))
        f_front.material_index = cedar_dark_idx
        f_back = bm.faces.new((top_grid[i][-1], top_grid[i + 1][-1], bot_grid[i + 1][-1], bot_grid[i][-1]))
        f_back.material_index = cedar_dark_idx

    # Left (-X) and Right (+X) dark-cedar gable bargeboards (`hafu`) sealing the roof shell cleanly
    for j in range(len(v_vals) - 1):
        f_left = bm.faces.new((bot_grid[0][j + 1], bot_grid[0][j], top_grid[0][j], top_grid[0][j + 1]))
        f_left.material_index = cedar_dark_idx
        f_right = bm.faces.new((bot_grid[-1][j], bot_grid[-1][j + 1], top_grid[-1][j + 1], top_grid[-1][j]))
        f_right.material_index = cedar_dark_idx

    # 3 raised curved Kawara tile ribs (`marugawara`) per slope (6 total) hugging the concave tiles
    for u_r in (-0.82, 0.0, 0.82):
        for side_v in (-1.0, 1.0):
            rib_pts = [
                _roof_pt(u_r, side_v * 0.06, half_t + 0.002),
                _roof_pt(u_r, side_v * 0.52, half_t + 0.002),
                _roof_pt(u_r, side_v * 0.98, half_t + 0.002),
            ]
            _add_prism_along_points(bm, rib_pts, half_w=0.019, height=0.024, mat_idx=kawara_idx)

    # 2 pairs of exposed warm Hinoki underside rafters (`taruki`) visible beneath the eaves
    for u_raf in (-0.30, 0.30):
        for side_v in (-1.0, 1.0):
            raf_pts = [
                _roof_pt(u_raf, side_v * 0.08, -half_t - 0.028),
                _roof_pt(u_raf, side_v * 0.90, -half_t - 0.028),
            ]
            _add_prism_along_points(bm, raf_pts, half_w=0.016, height=0.026, mat_idx=cedar_timber_idx)

    # Main Kawara ridge cap (`omune`) + twin traditional upturned `onigawara` end caps
    _add_box(bm, (width_x + 0.04, 0.072, 0.074), center=(0.0, 0.0, ridge_z + 0.046), mat_idx=kawara_idx)
    for sx in (-1.0, 1.0):
        _add_box(
            bm,
            (0.042, 0.104, 0.118),
            center=(sx * (half_w + 0.025), 0.0, ridge_z + 0.066),
            mat_idx=kawara_idx,
        )


def _add_chozubachi_trough(
    bm: bmesh.types.BMesh,
    *,
    granite_idx: int,
    dark_idx: int,
) -> None:
    """Sculpt hollowed monolithic rectangular granite `Chozubachi` water trough on basalt sills."""
    # Twin dark-basalt support sills (`makura-ishi`) cradling the stone trough over the drainage bed
    for sx in (-0.25, 0.25):
        _add_box(bm, (0.12, 0.36, 0.11), center=(sx, 0.0, 0.085), mat_idx=dark_idx)

    # Monolithic carved granite water trough (z = 0.14 .. 0.62m; hollowed cavity down to z = 0.48m)
    z_bot = 0.14
    z_sh = 0.56
    z_top = 0.62
    z_in = 0.48

    def _rect_ring(hx: float, hy: float, z: float) -> list[bmesh.types.BMVert]:
        return [
            bm.verts.new((-hx, -hy, z)),
            bm.verts.new((hx, -hy, z)),
            bm.verts.new((hx, hy, z)),
            bm.verts.new((-hx, hy, z)),
        ]

    r_bot = _rect_ring(0.385, 0.205, z_bot)   # slightly tapered grounded base
    r_sh = _rect_ring(0.410, 0.220, z_sh)     # chiseled outer body shoulder
    r_out = _rect_ring(0.422, 0.230, z_top)   # subtly flared carved rim lip
    r_in_t = _rect_ring(0.330, 0.142, z_top)  # inner water cavity top lip
    r_in_b = _rect_ring(0.320, 0.132, z_in)   # recessed wet dark basin bottom

    # Outer walls & chiseled bevel lip (`Mat_JP_Granite_Stone`)
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((r_bot[i], r_bot[j], r_sh[j], r_sh[i])).material_index = granite_idx
        bm.faces.new((r_sh[i], r_sh[j], r_out[j], r_out[i])).material_index = granite_idx
        # Flat mitered top rim
        bm.faces.new((r_out[i], r_out[j], r_in_t[j], r_in_t[i])).material_index = granite_idx
        # Inner wet cavity walls (`Mat_JP_Granite_Dark` for damp stone depth beneath water!)
        bm.faces.new((r_in_t[i], r_in_t[j], r_in_b[j], r_in_b[i])).material_index = dark_idx

    # Bottom cap & recessed inner wet stone floor
    bm.faces.new((r_bot[3], r_bot[2], r_bot[1], r_bot[0])).material_index = granite_idx
    bm.faces.new((r_in_b[0], r_in_b[1], r_in_b[2], r_in_b[3])).material_index = dark_idx


def _add_kakehi_and_hishaku(
    bm: bmesh.types.BMesh,
    *,
    bamboo_idx: int,
    cedar_timber_idx: int,
    cedar_dark_idx: int,
) -> None:
    """Build bamboo `kakehi` feed pipe, twin bamboo rails, and 2 resting cedar `hishaku` ladles."""
    # 1. Vertical bamboo water-supply riser beside west (-X) end of trough
    riser_x, riser_y = -0.455, 0.0
    f_riser = _add_cylinder(
        bm,
        0.028,
        0.025,
        0.84,
        segments=5,
        center=(riser_x, riser_y, 0.45),
        mat_idx=bamboo_idx,
    )
    _tag_bamboo_culm_uv(bm, f_riser, axis="Z", center_pair=(riser_x, riser_y), col_index=2)

    # Sloped bamboo spout pipe (`kakehi`) projecting eastward (+X) cleanly over the trough cavity
    spout_center = (-0.315, 0.0, 0.785)
    spout_rot = (0.0, math.pi * 0.5 + math.radians(8.0), 0.0)
    f_spout = _add_cylinder(
        bm,
        0.019,
        0.017,
        0.31,
        segments=5,
        center=spout_center,
        rot=spout_rot,
        mat_idx=bamboo_idx,
    )
    _tag_bamboo_culm_uv(bm, f_spout, axis="X", center_pair=(0.0, 0.785), col_index=5)

    # Black palm-twine binding collar wrapping the bamboo T-junction
    _add_cylinder(
        bm,
        0.034,
        0.034,
        0.056,
        segments=5,
        center=(riser_x, riser_y, 0.805),
        mat_idx=cedar_dark_idx,
    )

    # 2. Twin parallel horizontal bamboo ladle rails spanning neatly across the granite rim (z = 0.632m)
    for idx_r, ry in enumerate((-0.095, 0.095)):
        f_rail = _add_cylinder(
            bm,
            0.012,
            0.012,
            0.55,
            segments=5,
            center=(0.130, ry, 0.632),
            rot=(0.0, math.pi * 0.5, 0.0),
            mat_idx=bamboo_idx,
        )
        _tag_bamboo_culm_uv(bm, f_rail, axis="X", center_pair=(ry, 0.632), col_index=7 + idx_r)

    # 3. Two resting cedar wooden ladles (`hishaku`) laid neatly across the twin bamboo rails
    # Both ladle cups sit clearly visible inside the central pavilion opening with opposing handles
    ladle_specs = (
        # (cup_x, cup_y, handle_dir_y, yaw_deg)
        (0.015, -0.052, +1.0, 6.0),
        (0.210, +0.052, -1.0, -9.0),
    )
    for lx, ly, h_dir, yaw_deg in ladle_specs:
        yaw = math.radians(yaw_deg)
        ca, sa = math.cos(yaw), math.sin(yaw)
        # Sculpted round wooden ladle cup (`hishaku`, r = 0.035m, h = 0.058m) resting on rails
        _add_cylinder(
            bm,
            0.033,
            0.037,
            0.058,
            segments=6,
            center=(lx, ly, 0.673),
            rot=(0.0, 0.0, yaw),
            mat_idx=cedar_timber_idx,
        )
        # Slender tapered wooden ladle handle extending across both bamboo rails
        h_len = 0.30
        h_off = h_dir * (0.035 + h_len * 0.5 - 0.010)
        hx = lx - sa * h_off
        hy = ly + ca * h_off
        _add_box(
            bm,
            (0.012, h_len, 0.012),
            center=(hx, hy, 0.676),
            rot=(0.0, 0.0, yaw),
            mat_idx=cedar_timber_idx,
        )


def _add_lantern_hardware(
    bm: bmesh.types.BMesh,
    *,
    cedar_dark_idx: int,
    kawara_idx: int,
) -> None:
    """Build hanging suspension rod, flared hexagonal lantern cap, and bottom saucer under the ridge."""
    # Suspension rod from ridge purlin (z = 1.90m) down to lantern cap apex (z = 1.57m)
    _add_box(bm, (0.016, 0.016, 0.34), center=(0.0, 0.0, 1.735), mat_idx=cedar_dark_idx)
    # Flared hexagonal dark kawara pagoda cap (z = 1.505 .. 1.585m)
    _add_cylinder(bm, 0.125, 0.036, 0.080, segments=6, center=(0.0, 0.0, 1.545), mat_idx=kawara_idx)
    # Dark-cedar bottom lantern saucer collar (z = 1.320 .. 1.350m)
    _add_cylinder(bm, 0.068, 0.088, 0.030, segments=6, center=(0.0, 0.0, 1.335), mat_idx=cedar_dark_idx)


def _build_basin_pool_mesh(
    pivot_bl: Vector,
    yaw: float,
    parent: bpy.types.Object | None,
    pool_mat: bpy.types.Material,
) -> bpy.types.Object:
    """Build watertight tranquil water surface slab + pouring trickle stream from the bamboo spout."""
    bm = bmesh.new()

    # Closed glossy tranquil water slab resting cleanly inside carved trough (z = 0.560 .. 0.578m)
    _add_box(bm, (0.652, 0.274, 0.018), center=(0.0, 0.0, 0.569), mat_idx=0)

    # Slender glistening pouring water stream descending from bamboo spout mouth (-0.162, 0, 0.764) -> surface
    _add_cylinder(
        bm,
        0.007,
        0.009,
        0.194,
        segments=4,
        center=(-0.162, 0.0, 0.668),
        mat_idx=0,
    )

    return _finalize_mesh(
        bm,
        "Detail_15_Chozuya_Basin_Pool",
        [pool_mat],
        parent,
        location=pivot_bl,
        rotation=(0.0, 0.0, yaw),
        recalc_normals=True,
        apply_box_uv=True,
        sharp_angle_deg=48.0,
    )


def _build_hanging_lantern_emissive(
    pivot_bl: Vector,
    yaw: float,
    parent: bpy.types.Object | None,
    emissive_mat: bpy.types.Material,
) -> bpy.types.Object:
    """Build warm Washi Chochin hanging lantern core mapped cleanly to `washi_chochin` UV0."""
    bm = bmesh.new()
    uv_layer = _ensure_uv_layer(bm)
    u0, v0, u1, v1 = _load_washi_chochin_uv()
    du = u1 - u0
    va = v0 + 0.14 * (v1 - v0)
    vb = v0 + 0.86 * (v1 - v0)
    dv = vb - va

    # Gently swelled ovoid Washi lantern body tucked neatly between bottom saucer (1.35) & cap (1.505)
    profile_rz = (
        (0.068, 1.348),
        (0.088, 1.426),
        (0.068, 1.505),
    )
    z_min = profile_rz[0][1]
    z_max = profile_rz[-1][1]
    z_span = max(1e-5, z_max - z_min)
    segments = 8
    u_repeats = 2
    segs_per_rep = segments // u_repeats

    rings: list[list[bmesh.types.BMVert]] = []
    v_coords: list[float] = []
    for rad, zz in profile_rz:
        ring: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = math.radians(225.0) + (math.tau * s) / segments
            ring.append(bm.verts.new((math.cos(ang) * rad, math.sin(ang) * rad, zz)))
        rings.append(ring)
        v_coords.append(va + ((zz - z_min) / z_span) * dv)

    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        v_lo, v_hi = v_coords[ri], v_coords[ri + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            local_s = s % segs_per_rep
            ua_f = u0 + (local_s / segs_per_rep) * du
            ub_f = u0 + ((local_s + 1) / segs_per_rep) * du
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = 0
            for loop, uv in zip(f.loops, ((ua_f, v_lo), (ub_f, v_lo), (ub_f, v_hi), (ua_f, v_hi))):
                loop[uv_layer].uv = uv

    # Closed bottom & top caps mapped cleanly into warm paper margin of washi_chochin tile
    f_bot = bm.faces.new(list(reversed(rings[0])))
    f_bot.material_index = 0
    for loop in f_bot.loops:
        loop[uv_layer].uv = (u0 + 0.5 * du, va)

    f_top = bm.faces.new(list(rings[-1]))
    f_top.material_index = 0
    for loop in f_top.loops:
        loop[uv_layer].uv = (u0 + 0.5 * du, vb)

    return _finalize_mesh(
        bm,
        "Emissive_Detail_15_Chozuya_Glow",
        [emissive_mat],
        parent,
        location=pivot_bl,
        rotation=(0.0, 0.0, yaw),
        recalc_normals=False,
        apply_box_uv=False,
        sharp_angle_deg=60.0,
    )


# ---------------------------------------------------------------------------
# Public Detail Contract Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict | None,
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material] | None = None,
) -> list[bpy.types.Object]:
    """Build Detail #15 (Shinto Chozuya purification water pavilion) on the Inari Terrace.

    Parents `Detail_15_*` meshes under `groups["Japan_Static"]` and
    `Emissive_Detail_15_Chozuya_Glow` under `groups["Japan_Emissive"]`.
    """
    _ = layout  # Placement strictly follows verified Inari Terrace coordinates
    static_parent = groups.get("Japan_Static")
    emissive_parent = groups.get("Japan_Emissive")
    m = _resolve_materials(mats)

    pivot_bl = three_to_blender(CHOZUYA_POS_THREE)
    yaw = CHOZUYA_YAW_RAD

    # Material slots for opaque structural/stone/bamboo pavilion mesh (ZERO COLOR_0)
    pavilion_mats = [
        m["cedar_dark"],    # 0: Mat_JP_Cedar_Dark_Tex
        m["cedar_timber"],  # 1: Mat_JP_Cedar_Timber
        m["kawara_roof"],   # 2: Mat_JP_Kawara_Roof
        m["granite_stone"], # 3: Mat_JP_Granite_Stone
        m["granite_dark"],  # 4: Mat_JP_Granite_Dark
        m["bamboo_stalk"],  # 5: Mat_JP_Bamboo_Stalk
    ]

    bm = bmesh.new()
    _add_chozuya_foundation_and_cobbles(bm, granite_idx=3, dark_idx=4)
    _add_chozuya_timber_frame(bm, cedar_dark_idx=0)
    _add_chozuya_kawara_roof(bm, kawara_idx=2, cedar_dark_idx=0, cedar_timber_idx=1)
    _add_chozubachi_trough(bm, granite_idx=3, dark_idx=4)
    _add_kakehi_and_hishaku(bm, bamboo_idx=5, cedar_timber_idx=1, cedar_dark_idx=0)
    _add_lantern_hardware(bm, cedar_dark_idx=0, kawara_idx=2)

    pavilion_obj = _finalize_mesh(
        bm,
        "Detail_15_Chozuya_Pavilion",
        pavilion_mats,
        static_parent,
        location=pivot_bl,
        rotation=(0.0, 0.0, yaw),
        recalc_normals=True,
        apply_box_uv=True,
        sharp_angle_deg=48.0,
    )

    pool_obj = _build_basin_pool_mesh(
        pivot_bl=pivot_bl,
        yaw=yaw,
        parent=static_parent,
        pool_mat=m["basin_pool"],
    )

    emissive_obj = _build_hanging_lantern_emissive(
        pivot_bl=pivot_bl,
        yaw=yaw,
        parent=emissive_parent,
        emissive_mat=m["detail_emissive"],
    )

    return [pavilion_obj, pool_obj, emissive_obj]


# ---------------------------------------------------------------------------
# Standalone Factory-Startup Verification Harness
# ---------------------------------------------------------------------------


def _audit_created_objects(objs: Sequence[bpy.types.Object]) -> dict[str, Any]:
    bpy.context.view_layer.update()
    total_tris = 0
    min_b = [float("inf"), float("inf"), float("inf")]
    max_b = [float("-inf"), float("-inf"), float("-inf")]
    per_obj: list[dict[str, Any]] = []

    for obj in objs:
        if obj.type != "MESH" or obj.data is None:
            continue
        mesh = obj.data
        tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
        total_tris += tris

        if mesh.uv_layers.get("UVMap") is None:
            raise RuntimeError(f"Object `{obj.name}` is missing required `UVMap` layer!")
        if len(mesh.color_attributes) > 0:
            raise RuntimeError(f"Object `{obj.name}` leaked redundant vertex color attributes!")

        # Check material hygiene (Coat=0, Sheen=0, Specular IOR=0.5)
        for mat in mesh.materials:
            if mat is None or mat.node_tree is None:
                continue
            for node in mat.node_tree.nodes:
                if node.type != "BSDF_PRINCIPLED":
                    continue
                for sock_name, expected in (
                    ("Coat Weight", 0.0),
                    ("Sheen Weight", 0.0),
                    ("Specular IOR Level", 0.5),
                ):
                    sock = node.inputs.get(sock_name)
                    if sock is not None and abs(float(sock.default_value) - expected) > 1e-4:
                        raise RuntimeError(
                            f"Material `{mat.name}` violates lean BSDF contract: "
                            f"{sock_name}={sock.default_value} (expected {expected})"
                        )

        mw = obj.matrix_world
        for v in mesh.vertices:
            wp = mw @ v.co
            for k in range(3):
                if wp[k] < min_b[k]:
                    min_b[k] = float(wp[k])
                if wp[k] > max_b[k]:
                    max_b[k] = float(wp[k])

        per_obj.append({
            "name": obj.name,
            "parent": obj.parent.name if obj.parent else None,
            "tris": tris,
            "mats": [m.name for m in mesh.materials if m is not None],
        })

    if not (500 <= total_tris <= 850):
        raise RuntimeError(
            f"Detail #15 tri count {total_tris} is outside contract budget [500, 850]!"
        )

    bbox_three_min = (min_b[0], min_b[2], -max_b[1])
    bbox_three_max = (max_b[0], max_b[2], -min_b[1])
    return {
        "total_tris": total_tris,
        "objects": per_obj,
        "bbox_blender": (tuple(min_b), tuple(max_b)),
        "bbox_three": (bbox_three_min, bbox_three_max),
    }


def _main() -> None:
    scene = bpy.context.scene
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)

    groups: dict[str, bpy.types.Object] = {}
    for gname in ("Japan_Static", "Japan_Emissive"):
        empty = bpy.data.objects.new(gname, None)
        empty.location = (0.0, 0.0, 0.0)
        scene.collection.objects.link(empty)
        groups[gname] = empty

    created = build_detail({}, groups, None)
    report = _audit_created_objects(created)

    print("[Detail 15: Chozuya Pavilion] Verification PASSED")
    print(f"  Placement (Three.js): {CHOZUYA_POS_THREE}")
    print(f"  Placement (Blender):  {tuple(three_to_blender(CHOZUYA_POS_THREE))}")
    print(f"  Total triangles:      {report['total_tris']} (budget 500-850)")
    for entry in report["objects"]:
        print(
            f"  - {entry['name']:34s} parent={str(entry['parent']):14s} "
            f"tris={entry['tris']:4d} mats={entry['mats']}"
        )
    bmin_t, bmax_t = report["bbox_three"]
    bmin_b, bmax_b = report["bbox_blender"]
    print(
        f"  World BBox (Three.js): X[{bmin_t[0]:.3f}..{bmax_t[0]:.3f}] "
        f"Y[{bmin_t[1]:.3f}..{bmax_t[1]:.3f}] Z[{bmin_t[2]:.3f}..{bmax_t[2]:.3f}]"
    )
    print(
        f"  World BBox (Blender):  X[{bmin_b[0]:.3f}..{bmax_b[0]:.3f}] "
        f"Y[{bmin_b[1]:.3f}..{bmax_b[1]:.3f}] Z[{bmin_b[2]:.3f}..{bmax_b[2]:.3f}]"
    )


if __name__ == "__main__":
    _main()
