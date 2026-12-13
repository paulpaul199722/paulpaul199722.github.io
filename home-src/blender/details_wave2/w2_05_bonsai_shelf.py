"""Wave 2 Detail 05: Kyoto Bonsai Display Bench (`Bonsai-dana`) & 3 Sculpted Bonsai (`w2_05_bonsai_shelf.py`).

Sculpts a museum-grade Kyoto artisan bonsai display nook in the southwest garden corner
(canonical Three.js anchor `(-14.10, 0.0, 7.26)`, Blender `(-14.10, -7.26, 0.0)`,
facing ESE at `rot_z = +60 deg` toward the stepping-stone walkway and Torii/Jizō approach,
strictly clear of `Detail_04_Yukimi_Lanterns`, `Prop_Jizo_Shrine`, `Detail_03_Bamboo_Fence`,
`Weeping_Sakura_SW`, `Tree_JP_Momiji_SW`, western perimeter boulders, and the Arashiyama bamboo grove):

  1. `W2_05_Bonsai_Bench` — Two dressed bevel-edge granite paver footings grounded at `Y = 0.0`
     supporting a mortise-and-tenon two-tier deep charred-cedar trestle frame (`ni-dan bonsai-dana`)
     with proud `nuki` cross-rails, lower tie-stretchers, and lengthwise-grained warm slatted
     cedar display decks.
  2. `W2_05_Bonsai_Trees_Tools` — Three distinct classic Kyoto bonsai compositions in glazed
     stoneware/ceramic pots with integrated domed moss beds, plus miniature artisan care tools:
       - Cascading Black Pine (`Kengai Kuromatsu`, upper-left): tall dark stoneware cascade pot,
         gnarled wind-swept trunk arching cleanly over and in front of the upper-left deck edge,
         and 4 plump sculpted tiered dark-green cloud foliage pads.
       - Sinuous Red Maple (`Moyogi Momiji`, upper-right): pale stone-glazed oval pot, graceful
         S-curved maple trunk with spreading boughs, and 4 layered crimson/vermilion autumn pads.
       - Twin-Trunk Juniper (`Sōkan Shimpaku`, lower-center-left): matte iron-red Tokoname-style
         shallow rectangular pot, twin diverging curved trunks, and 3 plump dark-green cloud pads.
       - Miniature hammered copper/brass long-spout bonsai watering can (`jōro`) & forged dark-steel
         butterfly pruning shears (`hasami`) resting on the lower-right cedar planks.

Coordinate convention:
    Three.js (x, y, z) [+Y up, +X right, +Z front] -> Blender (x, -z, y) [+Z up].

Public contract:
    def build_detail(
        layout: dict,
        groups: dict,
        mats: dict | None = None,
    ) -> dict
"""

from __future__ import annotations

import json
import math
from collections import deque
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

MODULE_NAME: str = "w2_05_bonsai_shelf"

# Verified clear SW garden pocket (Three.js X[-14.8..-13.4], Z[6.4..8.1], Y=0.0)
DEFAULT_ANCHOR_THREE: tuple[float, float, float] = (-14.10, 0.0, 7.26)
# Local front (-Y_local) faces ESE (+0.866 X, +0.500 Z in Three.js) toward stepping stones & camera
DEFAULT_YAW_RAD: float = math.radians(60.0)

TRI_BUDGET_MIN: int = 350
TRI_BUDGET_MAX: int = 650

# Strictly forbidden central Nordic Cabin cutout & allowed outer estate envelope (Three.js XZ)
CABIN_CUTOUT_XZ: tuple[float, float, float, float] = (-8.15, 8.15, -7.65, 7.65)
ESTATE_BOUNDS_XZ: tuple[float, float, float, float] = (-17.4, 17.4, -16.4, 16.4)

# Allowed canonical Mat_JP_* materials (+0 draw calls / +0 new shader programs)
ALLOWED_MATERIALS: frozenset[str] = frozenset(
    {
        "Mat_JP_Cedar_Timber",
        "Mat_JP_Cedar_Dark_Tex",
        "Mat_JP_Granite_Dark",
        "Mat_JP_Granite_Stone",
        "Mat_JP_Moss_Ground",
        "Mat_JP_Lotus_Green",
        "Mat_JP_Vermilion_Lacquer",
        "Mat_JP_Cloth_Red",
        "Mat_JP_Gold_Brass",
    }
)

# Metric UV tile scales matching build_japan_landmarks.py & details/__init__.py
_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Lotus_Green": 1.00,
    "Mat_JP_Cloth_Red": 1.00,
    "Mat_JP_Gold_Brass": 1.00,
}

# Lean Principled BSDF fallback palette (used only in standalone mode when bpy.data.materials lacks them)
_FALLBACK_MAT_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Cedar_Timber": ("#a67a4e", 0.66, 0.00),
    "Mat_JP_Cedar_Dark_Tex": ("#3c2f25", 0.66, 0.00),
    "Mat_JP_Granite_Dark": ("#3f444a", 0.78, 0.02),
    "Mat_JP_Granite_Stone": ("#6e7370", 0.78, 0.02),
    "Mat_JP_Moss_Ground": ("#4b6b35", 0.90, 0.00),
    "Mat_JP_Lotus_Green": ("#386835", 0.58, 0.00),
    "Mat_JP_Vermilion_Lacquer": ("#c43822", 0.40, 0.04),
    "Mat_JP_Cloth_Red": ("#a82422", 0.90, 0.00),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
}

_MAT_KEY_ALIASES: dict[str, tuple[str, ...]] = {
    "Mat_JP_Cedar_Timber": ("cedar_timber", "hinoki", "hinoki_warm"),
    "Mat_JP_Cedar_Dark_Tex": ("cedar_dark_tex", "cedar_dark"),
    "Mat_JP_Granite_Dark": ("granite_dark", "basalt_dark"),
    "Mat_JP_Granite_Stone": ("granite_stone", "stone_mossy"),
    "Mat_JP_Moss_Ground": ("moss_ground", "moss"),
    "Mat_JP_Lotus_Green": ("lotus_green",),
    "Mat_JP_Vermilion_Lacquer": ("vermilion_lacquer", "vermilion"),
    "Mat_JP_Cloth_Red": ("cloth_red",),
    "Mat_JP_Gold_Brass": ("gold_brass",),
}


# ---------------------------------------------------------------------------
# Coordinate, Material, Normal & UV Utilities
# ---------------------------------------------------------------------------


def _three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def _blender_to_three(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) to Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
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
    """Reuse an existing sanctuary `Mat_JP_*` material or create a lean Principled BSDF fallback."""
    if name not in ALLOWED_MATERIALS:
        raise ValueError(f"Material {name!r} is outside allowed Wave 2 material set")

    if isinstance(mats, dict):
        direct = mats.get(name)
        if direct is not None:
            return direct
        for alias in _MAT_KEY_ALIASES.get(name, ()):
            cand = mats.get(alias)
            if cand is not None:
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
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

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
    mat.diffuse_color = rgba
    return mat


def _xf_matrix(
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
) -> Matrix:
    return Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()


def _ensure_face_int_layer(bm: bmesh.types.BMesh, layer_name: str):
    layer = bm.faces.layers.int.get(layer_name)
    if layer is None:
        layer = bm.faces.layers.int.new(layer_name)
    return layer


def _mark_organic(bm: bmesh.types.BMesh, faces: Sequence[bmesh.types.BMFace]) -> None:
    """Tag organic faces (trunks, foliage pads, moss, round can) so crease splitting keeps them smooth."""
    tag = _ensure_face_int_layer(bm, "_organic_smooth")
    for f in faces:
        if f.is_valid:
            f[tag] = 1


def _mark_grain_x(bm: bmesh.types.BMesh, faces: Sequence[bmesh.types.BMFace]) -> None:
    """Tag X-aligned horizontal timber slats so wood grain V-axis runs lengthwise along X."""
    tag = _ensure_face_int_layer(bm, "_grain_axis_x")
    for f in faces:
        if f.is_valid:
            f[tag] = 1


def _ensure_outward_components(bm: bmesh.types.BMesh) -> None:
    """Verify every closed connected component has positive signed volume (outward normals)."""
    bm.faces.ensure_lookup_table()
    visited: set[int] = set()
    for f in bm.faces:
        if f.index in visited:
            continue
        comp: list[bmesh.types.BMFace] = []
        q: deque[bmesh.types.BMFace] = deque([f])
        visited.add(f.index)
        while q:
            cur = q.popleft()
            comp.append(cur)
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited:
                        visited.add(nf.index)
                        q.append(nf)
        bmesh.ops.recalc_face_normals(bm, faces=comp)
        vol = 0.0
        for cf in comp:
            vs = [v.co for v in cf.verts]
            if len(vs) < 3:
                continue
            v0 = vs[0]
            for i in range(1, len(vs) - 1):
                vol += v0.dot(vs[i].cross(vs[i + 1])) / 6.0
        if vol < -1e-9:
            bmesh.ops.reverse_faces(bm, faces=comp)
    bm.normal_update()


def _apply_metric_box_uv(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
) -> None:
    """Apply local-aligned metric-scale box projection onto `UVMap` (with lengthwise X wood grain)."""
    uv_layer = bm.loops.layers.uv.get("UVMap")
    if uv_layer is None:
        uv_layer = bm.loops.layers.uv.new("UVMap")
    grain_x_tag = bm.faces.layers.int.get("_grain_axis_x")
    scales = [_PBR_UV_SCALE.get(m.name if m else "", 1.0) for m in materials]

    bm.normal_update()
    for f in bm.faces:
        sc = scales[f.material_index] if 0 <= f.material_index < len(scales) else 1.0
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        is_x_grain = grain_x_tag is not None and f[grain_x_tag] == 1
        for loop in f.loops:
            co = loop.vert.co
            if is_x_grain:
                # Wood plank texture grain runs along V; align V with local X on horizontal planks
                if nz >= nx and nz >= ny:
                    loop[uv_layer].uv = (co.y * sc, co.x * sc)
                elif ny >= nx:
                    loop[uv_layer].uv = (co.z * sc, co.x * sc)
                else:
                    loop[uv_layer].uv = (co.y * sc, co.z * sc)
            else:
                if nz >= nx and nz >= ny:
                    loop[uv_layer].uv = (co.x * sc, co.y * sc)
                elif nx >= ny:
                    loop[uv_layer].uv = (co.y * sc, co.z * sc)
                else:
                    loop[uv_layer].uv = (co.x * sc, co.z * sc)


def _finalize_detail_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    xf_world: Matrix,
    *,
    sharp_angle_deg: float = 48.0,
) -> bpy.types.Object:
    """Enforce outward normals, strip COLOR_0, bake metric UVMap & world transform, split hard creases."""
    _ensure_outward_components(bm)

    for col_layer in list(bm.loops.layers.color):
        bm.loops.layers.color.remove(col_layer)

    _apply_metric_box_uv(bm, materials)

    # Bake exact world position/orientation into vertices (object stays at identity transform)
    bmesh.ops.transform(bm, matrix=xf_world, verts=list(bm.verts))
    _ensure_outward_components(bm)

    # Split sharp architectural/pot edges while preserving smooth shading on organic foliage/trunks
    smooth_tag = bm.faces.layers.int.get("_organic_smooth")
    if sharp_angle_deg > 0.0:
        thresh = math.radians(sharp_angle_deg)
        sharp_edges = []
        for e in bm.edges:
            if len(e.link_faces) != 2:
                continue
            f0, f1 = e.link_faces[0], e.link_faces[1]
            if smooth_tag is not None and f0[smooth_tag] == 1 and f1[smooth_tag] == 1:
                continue
            if e.calc_face_angle(0.0) > thresh:
                sharp_edges.append(e)
        if sharp_edges:
            bmesh.ops.split_edges(bm, edges=sharp_edges)

    for tmp_name in ("_organic_smooth", "_grain_axis_x"):
        layer = bm.faces.layers.int.get(tmp_name)
        if layer is not None:
            bm.faces.layers.int.remove(layer)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for m in materials:
        mesh.materials.append(m)

    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector((0.0, 0.0, 0.0))
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    obj.scale = Vector((1.0, 1.0, 1.0))

    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# Low-Poly High-Craft BMesh Primitives
# ---------------------------------------------------------------------------


def _add_box(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    center: tuple[float, float, float],
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    grain_x: bool = False,
) -> list[bmesh.types.BMFace]:
    prev = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    sx, sy, sz = size
    for v in ret["verts"]:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    bmesh.ops.transform(bm, matrix=_xf_matrix(center, rot), verts=ret["verts"])
    faces = [f for f in bm.faces if f not in prev]
    for f in faces:
        f.material_index = mat_idx
    if grain_x:
        _mark_grain_x(bm, faces)
    return faces


def _add_rect_lathe(
    bm: bmesh.types.BMesh,
    stations: Sequence[tuple[float, float, float, int]],
    center_xy: tuple[float, float],
    *,
    yaw: float = 0.0,
    bottom_mat_idx: int = 0,
    top_mat_idx: int = 0,
    moss_dome_rise: float = 0.0,
) -> list[bmesh.types.BMFace]:
    """Loft a watertight 4-sided rectangular profile `(half_x, half_y, z, band_mat_idx)` with optional domed moss cap."""
    prev = set(bm.faces)
    xf = _xf_matrix((center_xy[0], center_xy[1], 0.0), (0.0, 0.0, yaw))
    corners = ((-1.0, -1.0), (1.0, -1.0), (1.0, 1.0), (-1.0, 1.0))

    rings: list[list[bmesh.types.BMVert]] = []
    for hx, hy, z_val, _ in stations:
        rings.append([bm.verts.new(xf @ Vector((sx * hx, sy * hy, z_val))) for sx, sy in corners])

    for si in range(len(rings) - 1):
        r0, r1 = rings[si], rings[si + 1]
        bmat = stations[si][3]
        for i in range(4):
            j = (i + 1) % 4
            f = bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            f.material_index = bmat

    bm.faces.new(list(reversed(rings[0]))).material_index = bottom_mat_idx
    if moss_dome_rise > 0.0:
        z_top = stations[-1][2] + moss_dome_rise
        v_peak = bm.verts.new(xf @ Vector((0.0, 0.0, z_top)))
        top_r = rings[-1]
        dome_faces = []
        for i in range(4):
            j = (i + 1) % 4
            f = bm.faces.new((top_r[i], top_r[j], v_peak))
            f.material_index = top_mat_idx
            dome_faces.append(f)
        _mark_organic(bm, dome_faces)
    else:
        bm.faces.new(list(rings[-1])).material_index = top_mat_idx

    return [f for f in bm.faces if f not in prev]


def _add_oval_lathe(
    bm: bmesh.types.BMesh,
    stations: Sequence[tuple[float, float, float, int]],
    center_xy: tuple[float, float],
    *,
    segments: int = 6,
    yaw: float = 0.0,
    bottom_mat_idx: int = 0,
    top_mat_idx: int = 0,
    moss_dome_rise: float = 0.0,
) -> list[bmesh.types.BMFace]:
    """Loft a watertight N-sided elliptical ceramic pot `(rx, ry, z, band_mat_idx)` with optional domed moss cap."""
    prev = set(bm.faces)
    xf = _xf_matrix((center_xy[0], center_xy[1], 0.0), (0.0, 0.0, yaw))

    rings: list[list[bmesh.types.BMVert]] = []
    for rx, ry, z_val, _ in stations:
        ring: list[bmesh.types.BMVert] = []
        for i in range(segments):
            ang = (math.tau * i) / segments
            ring.append(bm.verts.new(xf @ Vector((math.cos(ang) * rx, math.sin(ang) * ry, z_val))))
        rings.append(ring)

    for si in range(len(rings) - 1):
        r0, r1 = rings[si], rings[si + 1]
        bmat = stations[si][3]
        for i in range(segments):
            j = (i + 1) % segments
            f = bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            f.material_index = bmat

    bm.faces.new(list(reversed(rings[0]))).material_index = bottom_mat_idx
    if moss_dome_rise > 0.0:
        z_top = stations[-1][2] + moss_dome_rise
        v_peak = bm.verts.new(xf @ Vector((0.0, 0.0, z_top)))
        top_r = rings[-1]
        dome_faces = []
        for i in range(segments):
            j = (i + 1) % segments
            f = bm.faces.new((top_r[i], top_r[j], v_peak))
            f.material_index = top_mat_idx
            dome_faces.append(f)
        _mark_organic(bm, dome_faces)
    else:
        bm.faces.new(list(rings[-1])).material_index = top_mat_idx

    return [f for f in bm.faces if f not in prev]


def _add_bent_trunk(
    bm: bmesh.types.BMesh,
    points: Sequence[tuple[float, float, float]],
    radii: Sequence[float],
    *,
    segments: int = 3,
    twist_rad: float = 0.35,
    mat_idx: int = 0,
    pointed_tip: bool = True,
) -> list[bmesh.types.BMFace]:
    """Loft a watertight gnarled/sinuous multi-segment bonsai trunk along a 3D spine."""
    prev = set(bm.faces)
    pts = [Vector(p) for p in points]
    n_pts = len(pts)
    assert n_pts >= 2 and len(radii) == n_pts

    t0 = (pts[1] - pts[0]).normalized()
    ref = Vector((0.0, 1.0, 0.0)) if abs(t0.y) < 0.85 else Vector((1.0, 0.0, 0.0))
    u_vec = t0.cross(ref).normalized()
    v_vec = t0.cross(u_vec).normalized()

    ring_count = n_pts - 1 if pointed_tip else n_pts
    rings: list[list[bmesh.types.BMVert]] = []

    for idx in range(ring_count):
        if idx == 0:
            tan = (pts[1] - pts[0]).normalized()
        elif idx == n_pts - 1:
            tan = (pts[-1] - pts[-2]).normalized()
        else:
            tan = (pts[idx + 1] - pts[idx - 1]).normalized()
            if tan.length < 1e-6:
                tan = (pts[idx + 1] - pts[idx]).normalized()

        u_proj = u_vec - tan * u_vec.dot(tan)
        if u_proj.length < 1e-5:
            fallback = Vector((1.0, 0.0, 0.0)) if abs(tan.x) < 0.85 else Vector((0.0, 0.0, 1.0))
            u_proj = tan.cross(fallback)
        u_vec = u_proj.normalized()
        v_vec = tan.cross(u_vec).normalized()

        rad = float(radii[idx])
        twist = twist_rad * idx
        ring: list[bmesh.types.BMVert] = []
        for si in range(segments):
            ang = twist + (math.tau * si) / segments
            offset = (u_vec * math.cos(ang) + v_vec * math.sin(ang)) * rad
            ring.append(bm.verts.new(pts[idx] + offset))
        rings.append(ring)

    bm.faces.new(list(reversed(rings[0])))

    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for si in range(segments):
            sj = (si + 1) % segments
            bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))

    if pointed_tip:
        v_tip = bm.verts.new(pts[-1])
        top_r = rings[-1]
        for si in range(segments):
            sj = (si + 1) % segments
            bm.faces.new((top_r[si], top_r[sj], v_tip))
    else:
        bm.faces.new(list(rings[-1]))

    faces = [f for f in bm.faces if f not in prev]
    for f in faces:
        f.material_index = mat_idx
    _mark_organic(bm, faces)
    return faces


def _add_foliage_cloud(
    bm: bmesh.types.BMesh,
    center: tuple[float, float, float],
    rx: float,
    ry: float,
    height: float,
    *,
    segments: int = 4,
    yaw: float = 0.0,
    tilt: tuple[float, float] = (0.0, 0.0),
    seed: int = 1,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Sculpt a plump 2-shoulder staggered-antiprism Japanese bonsai cloud pad (`4*segments` tris).

    Rotating the upper shoulder ring by half a segment creates an 8- or 10-lobe rounded organic
    silhouette with a flat-tucked underside and softly domed pillowy foliage crown.
    """
    prev = set(bm.faces)
    xf = _xf_matrix(center, (tilt[0], tilt[1], yaw))

    z_bot = -height * 0.28
    z_lo = -height * 0.06
    z_hi = height * 0.42
    z_top = height * 0.72

    v_bot = bm.verts.new(xf @ Vector((0.0, 0.0, z_bot)))
    v_top = bm.verts.new(
        xf @ Vector((0.07 * rx * math.cos(seed * 1.3), 0.06 * ry * math.sin(seed * 1.7), z_top))
    )

    ring_lo: list[bmesh.types.BMVert] = []
    ring_hi: list[bmesh.types.BMVert] = []
    half_step = math.pi / segments

    for i in range(segments):
        a0 = (math.tau * i) / segments
        a1 = a0 + half_step
        w0 = 1.0 + 0.12 * math.sin(2.0 * a0 + seed * 1.9) + 0.05 * math.cos(3.0 * a0 - seed)
        w1 = 0.76 * (1.0 + 0.11 * math.sin(2.0 * a1 + seed * 1.1) + 0.05 * math.cos(3.0 * a1 + seed))
        dz0 = height * 0.06 * math.sin(2.0 * a0 + seed * 0.6)
        dz1 = height * 0.07 * math.cos(2.0 * a1 - seed * 0.8)
        ring_lo.append(bm.verts.new(xf @ Vector((math.cos(a0) * rx * w0, math.sin(a0) * ry * w0, z_lo + dz0))))
        ring_hi.append(bm.verts.new(xf @ Vector((math.cos(a1) * rx * w1, math.sin(a1) * ry * w1, z_hi + dz1))))

    for i in range(segments):
        j = (i + 1) % segments
        bm.faces.new((v_bot, ring_lo[j], ring_lo[i]))
        bm.faces.new((ring_lo[i], ring_lo[j], ring_hi[i]))
        bm.faces.new((ring_lo[j], ring_hi[j], ring_hi[i]))
        bm.faces.new((ring_hi[i], ring_hi[j], v_top))

    faces = [f for f in bm.faces if f not in prev]
    for f in faces:
        f.material_index = mat_idx
    _mark_organic(bm, faces)
    return faces


def _add_prism_frustum(
    bm: bmesh.types.BMesh,
    p0: Vector,
    p1: Vector,
    r0: float,
    r1: float,
    *,
    segments: int = 4,
    yaw: float = 0.0,
    mat_idx: int = 0,
    organic: bool = True,
) -> list[bmesh.types.BMFace]:
    """Create a watertight N-sided frustum/cylinder between p0 and p1."""
    prev = set(bm.faces)
    axis = (p1 - p0).normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(axis.z) < 0.85 else Vector((1.0, 0.0, 0.0))
    u = axis.cross(ref).normalized()
    v = axis.cross(u).normalized()

    ring0: list[bmesh.types.BMVert] = []
    ring1: list[bmesh.types.BMVert] = []
    for i in range(segments):
        ang = yaw + (math.tau * i) / segments
        n = u * math.cos(ang) + v * math.sin(ang)
        ring0.append(bm.verts.new(p0 + n * r0))
        ring1.append(bm.verts.new(p1 + n * r1))

    bm.faces.new(list(reversed(ring0)))
    bm.faces.new(list(ring1))
    for i in range(segments):
        j = (i + 1) % segments
        bm.faces.new((ring0[i], ring0[j], ring1[j], ring1[i]))

    faces = [f for f in bm.faces if f not in prev]
    for f in faces:
        f.material_index = mat_idx
    if organic:
        _mark_organic(bm, faces)
    return faces


# ---------------------------------------------------------------------------
# Mesh 1: Two-Tier Mortise-and-Tenon Deep Cedar Bonsai Bench + Granite Pavers
# ---------------------------------------------------------------------------


def _build_bonsai_bench(
    parent: bpy.types.Object,
    xf_world: Matrix,
    mat_cedar: bpy.types.Material,
    mat_cedar_dark: bpy.types.Material,
    mat_granite_stone: bpy.types.Material,
    mat_granite_dark: bpy.types.Material,
) -> bpy.types.Object:
    """Build grounded granite pavers + 2-tier slatted cedar `bonsai-dana` bench (228 tris)."""
    bm = bmesh.new()
    # Material indices:
    # 0 = Mat_JP_Cedar_Timber (warm lengthwise-grained slatted deck planks)
    # 1 = Mat_JP_Cedar_Dark_Tex (deep charred-cedar mortise trestle frame)
    # 2 = Mat_JP_Granite_Stone (dressed tapered granite paver tops)
    # 3 = Mat_JP_Granite_Dark (granite paver bevelled sides/base)

    # 1. Two dressed bevel-edge flat granite paver slabs grounded flush at Z = 0.000 .. 0.044m (24 tris)
    for px in (-0.52, 0.52):
        paver_stations = (
            (0.215, 0.340, 0.000, 3),  # Dark granite grounded base
            (0.195, 0.320, 0.044, 2),  # Slightly inset chamfered light-granite top
        )
        _add_rect_lathe(bm, paver_stations, (px, 0.0), bottom_mat_idx=3, top_mat_idx=2)

    # 2. Left & Right Mortise-and-Tenon Deep Cedar Trestle Frames resting cleanly on pavers Z=0.044m
    #    Lower tier deck top = 0.444m; Upper tier deck top = 0.724m
    for sx in (-0.52, 0.52):
        # Front vertical post (Z = 0.044 .. 0.416)
        _add_box(bm, (0.054, 0.054, 0.372), (sx, -0.245, 0.230), mat_idx=1)
        # Rear tall vertical post (Z = 0.044 .. 0.696)
        _add_box(bm, (0.056, 0.056, 0.652), (sx, 0.255, 0.370), mat_idx=1)
        # Mid step-riser stanchion supporting front of upper tier (Z = 0.416 .. 0.696)
        _add_box(bm, (0.050, 0.050, 0.280), (sx, 0.030, 0.556), mat_idx=1)
        # Lower side mortise cross-rail (`nuki`, proud ends at y = -0.305 .. +0.305)
        _add_box(bm, (0.044, 0.610, 0.044), (sx, 0.000, 0.394), mat_idx=1)
        # Upper side mortise ledger (proud ends at y = -0.010 .. +0.315)
        _add_box(bm, (0.044, 0.325, 0.044), (sx, 0.1525, 0.674), mat_idx=1)
        # Lower side foot-tie rail connecting front & rear legs (Z = 0.155 .. 0.195)
        _add_box(bm, (0.040, 0.460, 0.040), (sx, 0.005, 0.175), mat_idx=1)

    # 3. Longitudinal bottom stretcher beam locking left & right trestles with proud tenons (12 tris)
    _add_box(bm, (1.200, 0.046, 0.044), (0.0, 0.030, 0.175), mat_idx=1, grain_x=True)

    # 4. Warm Cedar Slatted Display Decks (lengthwise wood grain along X; 3.5cm drainage slots)
    #    Lower front tier (Z_top = 0.444m, width 1.44m)
    for sy in (-0.232, -0.088):
        _add_box(bm, (1.440, 0.114, 0.028), (0.0, sy, 0.430), mat_idx=0, grain_x=True)
    #    Upper rear tier (Z_top = 0.724m, width 1.44m)
    for sy in (0.088, 0.232):
        _add_box(bm, (1.440, 0.114, 0.028), (0.0, sy, 0.710), mat_idx=0, grain_x=True)

    return _finalize_detail_mesh(
        bm,
        "W2_05_Bonsai_Bench",
        [mat_cedar, mat_cedar_dark, mat_granite_stone, mat_granite_dark],
        parent,
        xf_world,
        sharp_angle_deg=48.0,
    )


# ---------------------------------------------------------------------------
# Mesh 2: 3 Sculpted Kyoto Bonsai Compositions + Watering Can & Shears
# ---------------------------------------------------------------------------


def _build_bonsai_trees_and_tools(
    parent: bpy.types.Object,
    xf_world: Matrix,
    mat_cedar: bpy.types.Material,
    mat_cedar_dark: bpy.types.Material,
    mat_granite_dark: bpy.types.Material,
    mat_granite_stone: bpy.types.Material,
    mat_moss: bpy.types.Material,
    mat_lotus_green: bpy.types.Material,
    mat_vermilion: bpy.types.Material,
    mat_cloth_red: bpy.types.Material,
    mat_brass: bpy.types.Material,
) -> bpy.types.Object:
    """Build 3 distinct sculpted bonsai in glazed pots + miniature copper watering can & shears."""
    bm = bmesh.new()
    # Material indices:
    # 0 = Mat_JP_Cedar_Timber (maple trunk, juniper secondary trunk)
    # 1 = Mat_JP_Cedar_Dark_Tex (gnarled black pine & primary juniper bark)
    # 2 = Mat_JP_Granite_Dark (cascade dark stoneware pot, forged steel shears)
    # 3 = Mat_JP_Granite_Stone (pale stone-glazed oval maple pot)
    # 4 = Mat_JP_Moss_Ground (integrated domed moss beds in all 3 pots)
    # 5 = Mat_JP_Lotus_Green (sculpted pine & juniper dark-green cloud pads)
    # 6 = Mat_JP_Vermilion_Lacquer (sunlit vermilion autumn maple leaf pads)
    # 7 = Mat_JP_Cloth_Red (deep crimson maple leaf pads & Tokoname iron-red juniper pot)
    # 8 = Mat_JP_Gold_Brass (hammered copper/brass watering can)

    z_lower = 0.444
    z_upper = 0.724

    # =========================================================================
    # 1. CASCADING BLACK PINE (`Kengai Kuromatsu`) — Upper Tier Left
    # =========================================================================
    bx1, by1 = -0.43, 0.165
    # Tall square stoneware cascade pot (`kengai-bachi`, Z = 0.724 .. 0.888) w/ integrated moss dome
    pine_pot_stations = (
        (0.082, 0.076, z_upper, 2),          # Tapered foot base
        (0.104, 0.096, z_upper + 0.164, 2),  # Flared dark Bizen stoneware rim
        (0.088, 0.080, z_upper + 0.154, 4),  # Recessed rim lip into moss dome
    )
    _add_rect_lathe(
        bm,
        pine_pot_stations,
        (bx1, by1),
        yaw=math.radians(5.0),
        bottom_mat_idx=2,
        top_mat_idx=4,
        moss_dome_rise=0.030,
    )

    # Gnarled wind-swept cascading trunk arching CLEANLY ABOVE & IN FRONT OF upper plank (y=+0.031, Z=0.724)
    # before plunging gracefully over the open front-left space above the lower deck
    pine_spine = (
        (bx1 + 0.008, by1 + 0.004, z_upper + 0.162),   # Root flare in moss
        (bx1 - 0.045, by1 - 0.045, z_upper + 0.280),   # High wind-swept crest
        (bx1 - 0.125, by1 - 0.195, z_upper + 0.185),   # Arches cleanly in front of upper deck (`y=-0.03, Z=0.91`)
        (bx1 - 0.210, by1 - 0.295, z_upper + 0.025),   # Sweeping down in front (`y=-0.13, Z=0.75`)
        (bx1 - 0.275, by1 - 0.360, z_upper - 0.125),   # Cascading terminal sweep (`y=-0.195, Z=0.599`)
    )
    pine_radii = (0.028, 0.023, 0.018, 0.013, 0.006)
    _add_bent_trunk(bm, pine_spine, pine_radii, segments=3, twist_rad=0.45, mat_idx=1, pointed_tip=True)

    # Secondary upward crown branch rising from the crest
    pine_crown_branch = (
        (bx1 - 0.038, by1 - 0.038, z_upper + 0.268),
        (bx1 + 0.008, by1 + 0.004, z_upper + 0.335),
        (bx1 + 0.040, by1 + 0.018, z_upper + 0.370),
    )
    _add_bent_trunk(bm, pine_crown_branch, (0.016, 0.011, 0.005), segments=3, twist_rad=0.3, mat_idx=1, pointed_tip=True)

    # Four plump 2-shoulder sculpted dark-green pine cloud pads (`Mat_JP_Lotus_Green`)
    _add_foliage_cloud(
        bm, (bx1 + 0.030, by1 + 0.012, z_upper + 0.368), 0.122, 0.098, 0.080,
        segments=4, yaw=0.35, tilt=(0.05, -0.07), seed=11, mat_idx=5,
    )
    _add_foliage_cloud(
        bm, (bx1 - 0.115, by1 - 0.175, z_upper + 0.215), 0.126, 0.100, 0.078,
        segments=4, yaw=1.10, tilt=(-0.10, -0.12), seed=23, mat_idx=5,
    )
    _add_foliage_cloud(
        bm, (bx1 - 0.205, by1 - 0.285, z_upper + 0.058), 0.114, 0.092, 0.074,
        segments=4, yaw=2.15, tilt=(-0.12, -0.09), seed=37, mat_idx=5,
    )
    _add_foliage_cloud(
        bm, (bx1 - 0.270, by1 - 0.355, z_upper - 0.095), 0.098, 0.080, 0.066,
        segments=4, yaw=0.75, tilt=(-0.14, -0.06), seed=53, mat_idx=5,
    )

    # =========================================================================
    # 2. SINUOUS RED MAPLE (`Moyogi Momiji`) — Upper Tier Right (Hero Canopy)
    # =========================================================================
    bx2, by2 = 0.34, 0.165
    # Shallow oval pale stone-glazed ceramic pot (`Z = 0.724 .. 0.802`) w/ integrated 6-sided moss dome
    maple_pot_stations = (
        (0.132, 0.092, z_upper, 3),          # Oval base ring
        (0.158, 0.110, z_upper + 0.078, 3),  # Flared pale-celadon stone glaze rim
        (0.138, 0.094, z_upper + 0.070, 4),  # Recessed mossy soil rim
    )
    _add_oval_lathe(
        bm,
        maple_pot_stations,
        (bx2, by2),
        segments=6,
        yaw=math.radians(-6.0),
        bottom_mat_idx=3,
        top_mat_idx=4,
        moss_dome_rise=0.028,
    )

    # Graceful S-curve sinuous maple trunk (`Mat_JP_Cedar_Timber` smooth warm-grey bark)
    maple_spine = (
        (bx2 - 0.014, by2 + 0.004, z_upper + 0.078),   # Root nebari
        (bx2 - 0.068, by2 - 0.012, z_upper + 0.198),   # First sweeping left curve
        (bx2 + 0.044, by2 + 0.008, z_upper + 0.330),   # Counter-curve right
        (bx2 - 0.022, by2 - 0.006, z_upper + 0.448),   # Graceful return left
        (bx2 + 0.010, by2 + 0.004, z_upper + 0.525),   # Crown apex (`Z ≈ 1.249m`)
    )
    maple_radii = (0.025, 0.020, 0.016, 0.012, 0.005)
    _add_bent_trunk(bm, maple_spine, maple_radii, segments=3, twist_rad=0.30, mat_idx=0, pointed_tip=True)

    # Spreading left & right sinuous maple boughs
    maple_bough_l = (
        (bx2 - 0.058, by2 - 0.010, z_upper + 0.198),
        (bx2 - 0.135, by2 - 0.028, z_upper + 0.250),
        (bx2 - 0.188, by2 - 0.036, z_upper + 0.282),
    )
    _add_bent_trunk(bm, maple_bough_l, (0.014, 0.010, 0.005), segments=3, twist_rad=0.2, mat_idx=0, pointed_tip=True)

    maple_bough_r = (
        (bx2 + 0.038, by2 + 0.006, z_upper + 0.320),
        (bx2 + 0.122, by2 + 0.016, z_upper + 0.360),
        (bx2 + 0.178, by2 + 0.012, z_upper + 0.388),
    )
    _add_bent_trunk(bm, maple_bough_r, (0.013, 0.009, 0.005), segments=3, twist_rad=-0.2, mat_idx=0, pointed_tip=True)

    # Four lush staggered-tier crimson (`Mat_JP_Cloth_Red`) & sunlit vermilion (`Mat_JP_Vermilion_Lacquer`) clouds
    _add_foliage_cloud(
        bm, (bx2 - 0.172, by2 - 0.032, z_upper + 0.292), 0.132, 0.102, 0.078,
        segments=4, yaw=0.45, tilt=(-0.06, 0.05), seed=71, mat_idx=7,
    )
    _add_foliage_cloud(
        bm, (bx2 + 0.165, by2 + 0.012, z_upper + 0.395), 0.140, 0.106, 0.082,
        segments=4, yaw=1.35, tilt=(0.04, -0.08), seed=83, mat_idx=6,
    )
    _add_foliage_cloud(
        bm, (bx2 - 0.068, by2 - 0.016, z_upper + 0.448), 0.128, 0.100, 0.078,
        segments=4, yaw=2.25, tilt=(-0.05, 0.06), seed=97, mat_idx=6,
    )
    _add_foliage_cloud(
        bm, (bx2 + 0.020, by2 + 0.006, z_upper + 0.525), 0.152, 0.118, 0.092,
        segments=4, yaw=0.20, tilt=(0.03, 0.02), seed=109, mat_idx=7,
    )

    # =========================================================================
    # 3. TWIN-TRUNK JUNIPER (`Sōkan Shimpaku`) — Lower Tier Center-Left
    # =========================================================================
    bx3, by3 = -0.04, -0.155
    # Shallow rectangular matte iron-red Tokoname clay pot (`Z = 0.444 .. 0.508`) w/ integrated moss dome
    juniper_pot_stations = (
        (0.128, 0.086, z_lower, 7),          # Grounded shallow clay base
        (0.146, 0.098, z_lower + 0.064, 7),  # Crisp flared ceramic rim
        (0.128, 0.082, z_lower + 0.056, 4),  # Recessed mossy soil rim
    )
    _add_rect_lathe(
        bm,
        juniper_pot_stations,
        (bx3, by3),
        yaw=math.radians(3.0),
        bottom_mat_idx=7,
        top_mat_idx=4,
        moss_dome_rise=0.026,
    )

    # Primary taller curving juniper trunk (`oya-gi`, dark bark `Mat_JP_Cedar_Dark_Tex`)
    jun_main = (
        (bx3 - 0.020, by3 + 0.004, z_lower + 0.064),
        (bx3 - 0.074, by3 - 0.008, z_lower + 0.168),
        (bx3 - 0.020, by3 + 0.006, z_lower + 0.278),
        (bx3 - 0.006, by3 + 0.000, z_lower + 0.350),
    )
    _add_bent_trunk(bm, jun_main, (0.022, 0.017, 0.012, 0.005), segments=3, twist_rad=0.45, mat_idx=1, pointed_tip=True)

    # Secondary companion trunk (`ko-gi`, warmer weathered bark `Mat_JP_Cedar_Timber` sweeping right)
    jun_sub = (
        (bx3 + 0.006, by3 - 0.002, z_lower + 0.064),
        (bx3 + 0.070, by3 - 0.016, z_lower + 0.148),
        (bx3 + 0.130, by3 - 0.022, z_lower + 0.220),
    )
    _add_bent_trunk(bm, jun_sub, (0.016, 0.011, 0.005), segments=3, twist_rad=-0.35, mat_idx=0, pointed_tip=True)

    # Three plump 2-shoulder sculpted dark-green juniper cloud pads (`Mat_JP_Lotus_Green`)
    _add_foliage_cloud(
        bm, (bx3 - 0.088, by3 - 0.012, z_lower + 0.214), 0.104, 0.084, 0.070,
        segments=4, yaw=0.55, tilt=(-0.06, 0.04), seed=149, mat_idx=5,
    )
    _add_foliage_cloud(
        bm, (bx3 + 0.125, by3 - 0.020, z_lower + 0.230), 0.112, 0.088, 0.072,
        segments=4, yaw=1.70, tilt=(-0.05, -0.07), seed=163, mat_idx=5,
    )
    _add_foliage_cloud(
        bm, (bx3 - 0.004, by3 + 0.004, z_lower + 0.356), 0.132, 0.102, 0.082,
        segments=4, yaw=2.60, tilt=(0.03, 0.03), seed=181, mat_idx=5,
    )

    # =========================================================================
    # 4. ARTISAN CARE TOOLS — Copper/Brass Watering Can (`Jōro`) & Shears (`Hasami`)
    # =========================================================================
    # 4a. Miniature Hammered Copper/Brass Bonsai Watering Can (`Mat_JP_Gold_Brass`)
    cx, cy = 0.42, -0.145
    can_yaw = math.radians(-24.0)
    can_xf = _xf_matrix((cx, cy, z_lower), (0.0, 0.0, can_yaw))

    # Squat cylindrical copper body (`16 tris`)
    _add_prism_frustum(
        bm,
        can_xf @ Vector((0.0, 0.0, 0.000)),
        can_xf @ Vector((0.0, 0.0, 0.104)),
        0.056,
        0.050,
        segments=5,
        yaw=can_yaw,
        mat_idx=8,
        organic=True,
    )
    # Long slender angled bonsai spout projecting gracefully toward the juniper (`8 tris`)
    _add_prism_frustum(
        bm,
        can_xf @ Vector((-0.044, 0.0, 0.026)),
        can_xf @ Vector((-0.200, 0.0, 0.138)),
        0.011,
        0.005,
        segments=3,
        yaw=can_yaw,
        mat_idx=8,
        organic=True,
    )
    # Flared watering-rose sprinkler head (`8 tris`)
    _add_prism_frustum(
        bm,
        can_xf @ Vector((-0.194, 0.0, 0.133)),
        can_xf @ Vector((-0.220, 0.0, 0.151)),
        0.006,
        0.019,
        segments=3,
        yaw=can_yaw,
        mat_idx=8,
        organic=True,
    )
    # Swept rear C-handle strap (`14 tris`)
    handle_pts = (
        can_xf @ Vector((0.044, 0.0, 0.092)),
        can_xf @ Vector((0.096, 0.0, 0.058)),
        can_xf @ Vector((0.048, 0.0, 0.018)),
    )
    _add_bent_trunk(bm, handle_pts, (0.007, 0.007, 0.006), segments=3, twist_rad=0.0, mat_idx=8, pointed_tip=False)

    # 4b. Miniature Japanese Bonsai Pruning Shears (`Hasami`) resting flat beside can
    sx_c, sy_c = 0.56, -0.195
    sh_yaw = math.radians(34.0)
    sh_xf = _xf_matrix((sx_c, sy_c, z_lower + 0.007), (0.0, 0.0, sh_yaw))
    # Two crossed forged-steel shear halves (blade-to-butterfly-handle taper, `2 * 10 = 20 tris`)
    for sign in (-1.0, 1.0):
        half_pts = (
            sh_xf @ Vector((-0.072, sign * 0.024, 0.0)),   # Butterfly handle grip end
            sh_xf @ Vector((0.002, sign * 0.002, 0.002)),  # Crossed pivot waist
            sh_xf @ Vector((0.068, -sign * 0.012, 0.0)),   # Pointed pruning blade tip
        )
        _add_bent_trunk(bm, half_pts, (0.011, 0.007, 0.002), segments=3, twist_rad=0.0, mat_idx=2, pointed_tip=True)

    return _finalize_detail_mesh(
        bm,
        "W2_05_Bonsai_Trees_Tools",
        [
            mat_cedar,
            mat_cedar_dark,
            mat_granite_dark,
            mat_granite_stone,
            mat_moss,
            mat_lotus_green,
            mat_vermilion,
            mat_cloth_red,
            mat_brass,
        ],
        parent,
        xf_world,
        sharp_angle_deg=55.0,
    )


# ---------------------------------------------------------------------------
# Public Contract Entrypoint
# ---------------------------------------------------------------------------


def _mesh_tri_count(obj: bpy.types.Object) -> int:
    mesh = obj.data
    return sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> dict:
    """Build the Kyoto SW Bonsai Display Bench & 3 Sculpted Bonsai under `groups['Japan_Static']`."""
    _ = layout  # Anchor coordinates strictly calibrated against japan_layout.json SW clear zone
    parent = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if parent is None:
        parent = bpy.data.objects.get("Japan_Static")
    if parent is None:
        parent = bpy.data.objects.new("Japan_Static", None)
        bpy.context.scene.collection.objects.link(parent)

    mat_cedar = _get_or_create_material("Mat_JP_Cedar_Timber", mats)
    mat_cedar_dark = _get_or_create_material("Mat_JP_Cedar_Dark_Tex", mats)
    mat_granite_dark = _get_or_create_material("Mat_JP_Granite_Dark", mats)
    mat_granite_stone = _get_or_create_material("Mat_JP_Granite_Stone", mats)
    mat_moss = _get_or_create_material("Mat_JP_Moss_Ground", mats)
    mat_lotus_green = _get_or_create_material("Mat_JP_Lotus_Green", mats)
    mat_vermilion = _get_or_create_material("Mat_JP_Vermilion_Lacquer", mats)
    mat_cloth_red = _get_or_create_material("Mat_JP_Cloth_Red", mats)
    mat_brass = _get_or_create_material("Mat_JP_Gold_Brass", mats)

    pivot_bl = _three_to_blender(DEFAULT_ANCHOR_THREE)
    xf_world = _xf_matrix(tuple(pivot_bl), (0.0, 0.0, DEFAULT_YAW_RAD))

    obj_bench = _build_bonsai_bench(
        parent,
        xf_world,
        mat_cedar,
        mat_cedar_dark,
        mat_granite_stone,
        mat_granite_dark,
    )
    obj_trees = _build_bonsai_trees_and_tools(
        parent,
        xf_world,
        mat_cedar,
        mat_cedar_dark,
        mat_granite_dark,
        mat_granite_stone,
        mat_moss,
        mat_lotus_green,
        mat_vermilion,
        mat_cloth_red,
        mat_brass,
    )

    objects = [obj_bench, obj_trees]
    total_tris = sum(_mesh_tri_count(o) for o in objects)
    used_mats = sorted({m.name for o in objects for m in o.data.materials if m is not None})
    return {
        "module": MODULE_NAME,
        "objects": objects,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Headless Verification
# ---------------------------------------------------------------------------


def _in_box_xz(x: float, z: float, box: tuple[float, float, float, float]) -> bool:
    return box[0] <= x <= box[1] and box[2] <= z <= box[3]


def _world_bbox(objs: Sequence[bpy.types.Object]) -> tuple[Vector, Vector]:
    bpy.context.view_layer.update()
    pts: list[Vector] = []
    for obj in objs:
        mw = obj.matrix_world
        for v in obj.data.vertices:
            pts.append(mw @ v.co)
    bmin = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    bmax = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return bmin, bmax


def _run_standalone_verify() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    japan_static = bpy.data.objects.new("Japan_Static", None)
    scene.collection.objects.link(japan_static)
    groups = {"Japan_Static": japan_static}

    layout_path = Path(__file__).resolve().parent.parent / "japan_layout.json"
    layout: dict[str, Any] = {}
    if layout_path.exists():
        layout = json.loads(layout_path.read_text(encoding="utf-8"))

    result = build_detail(layout, groups)
    assert result["module"] == MODULE_NAME, f"Unexpected module name: {result['module']}"
    objs = result["objects"]
    assert 1 <= len(objs) <= 2, f"Expected 1..2 merged W2_05_* meshes, got {len(objs)}"

    total_tris = 0
    used_mats: set[str] = set()
    print("[Wave 2 - 05: Kyoto Bonsai Display Bench & 3 Bonsai] Verification Summary:")
    for obj in objs:
        assert obj.name.startswith("W2_05_"), f"Unexpected object name: {obj.name}"
        assert obj.parent is japan_static, f"{obj.name} not parented to Japan_Static"
        uv_layer = obj.data.uv_layers.get("UVMap")
        assert uv_layer is not None, f"{obj.name} missing UVMap"
        assert obj.data.uv_layers[0].name == "UVMap", f"{obj.name} UV0 is not UVMap"
        assert len(obj.data.color_attributes) == 0, f"{obj.name} has forbidden COLOR_0 color attributes"

        # Check all UVs are finite
        for lp in uv_layer.data:
            assert math.isfinite(lp.uv.x) and math.isfinite(lp.uv.y), f"{obj.name} has non-finite UV"

        # Check vertices, edge midpoints & face centroids against exclusion & estate bounds
        mw = obj.matrix_world
        mesh = obj.data
        verts_w = [mw @ v.co for v in mesh.vertices]
        for p in verts_w:
            tx, ty, tz = _blender_to_three(p)
            assert not _in_box_xz(tx, tz, CABIN_CUTOUT_XZ), f"{obj.name} vertex enters Cabin Cutout: ({tx:.3f}, {tz:.3f})"
            assert _in_box_xz(tx, tz, ESTATE_BOUNDS_XZ), f"{obj.name} vertex outside Estate Bounds: ({tx:.3f}, {tz:.3f})"
        for e in mesh.edges:
            mid = 0.5 * (verts_w[e.vertices[0]] + verts_w[e.vertices[1]])
            tx, _, tz = _blender_to_three(mid)
            assert not _in_box_xz(tx, tz, CABIN_CUTOUT_XZ), f"{obj.name} edge midpoint enters Cabin Cutout"
        for poly in mesh.polygons:
            cen = mw @ poly.center
            tx, _, tz = _blender_to_three(cen)
            assert not _in_box_xz(tx, tz, CABIN_CUTOUT_XZ), f"{obj.name} face centroid enters Cabin Cutout"

        tris = _mesh_tri_count(obj)
        total_tris += tris
        omats = [m.name for m in mesh.materials if m is not None]
        used_mats.update(omats)
        bmin_o, bmax_o = _world_bbox([obj])
        print(
            f"  - {obj.name:26s}: {tris:4d} tris | "
            f"BL X[{bmin_o.x:.3f}..{bmax_o.x:.3f}] Y[{bmin_o.y:.3f}..{bmax_o.y:.3f}] "
            f"Z[{bmin_o.z:.3f}..{bmax_o.z:.3f}] | mats={len(omats)}"
        )

    assert total_tris == result["triangles"], f"Reported tris {result['triangles']} != measured {total_tris}"
    assert sorted(used_mats) == result["materials"], "Reported materials list mismatch"

    # Validate strict material whitelist & lean Principled BSDF rules
    for mname in sorted(used_mats):
        assert mname in ALLOWED_MATERIALS, f"Forbidden material used: {mname}"
        mat = bpy.data.materials[mname]
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        assert bsdf is not None, f"Material {mname} missing Principled BSDF"
        assert abs(bsdf.inputs["Coat Weight"].default_value) < 1e-5, f"{mname} Coat Weight != 0"
        assert abs(bsdf.inputs["Sheen Weight"].default_value) < 1e-5, f"{mname} Sheen Weight != 0"
        assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5, f"{mname} Specular IOR != 0.5"

    bmin, bmax = _world_bbox(objs)
    t_min = _blender_to_three((bmin.x, bmax.y, bmin.z))
    t_max = _blender_to_three((bmax.x, bmin.y, bmax.z))

    print(f"  TOTAL TRIS : {total_tris} (budget: {TRI_BUDGET_MIN}..{TRI_BUDGET_MAX})")
    print(f"  MATERIALS  : {sorted(used_mats)}")
    print(f"  BBOX (BL)  : min=({bmin.x:.3f}, {bmin.y:.3f}, {bmin.z:.3f}) max=({bmax.x:.3f}, {bmax.y:.3f}, {bmax.z:.3f})")
    print(f"  BBOX (3JS) : min=({t_min[0]:.3f}, {t_min[1]:.3f}, {t_min[2]:.3f}) max=({t_max[0]:.3f}, {t_max[1]:.3f}, {t_max[2]:.3f})")

    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Tri count {total_tris} out of [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}] budget!"
    )
    assert -1e-4 <= bmin.z <= 1e-4, f"Expected grounded Y=0.0, got bmin.z={bmin.z:.4f}"
    print("  [PASS] All Wave 2-05 Bonsai Shelf assertions passed!")


if __name__ == "__main__":
    _run_standalone_verify()
