"""Blender 5.3 Detail 06: Kyoto Kenninji-gaki Perimeter Fence & Ishigaki Corner Buttresses.

Sculpts authentic Kyoto temple sanctuary perimeter architecture framing the outer
36m x 34m estate plinth (`X[-18..18], Z[-17..17]` Three.js, `Y=0.0..-0.95`), placed
strictly inside `X[-17.7..17.7], Z[-16.7..16.7]` with generous clearance from every
perimeter boulder, tree trunk, Inari Shrine terrace, Onsen pool, Tea Pavilion, and
the open front south entrance (`X[-8..8], Z>15.5`):

1. `Detail_06_Ishigaki_Corners` (`192` tris):
   Four 3-tier battered 5-sided chamfered Kyoto `Ishigaki` corner stone masonry
   buttresses anchoring the NW, NE, SW, and SE outer corners of the sanctuary plinth
   (dark granite stepped footing, battered pale granite ashlar body, and overhanging
   beveled dark granite coping capstone using `Mat_JP_Granite_Dark` and
   `Mat_JP_Granite_Stone`).

2. `Detail_06_Kenninji_Fence` (`652` tris):
   Five Kyoto `Kenninji-gaki` & dark-cedar temple perimeter fence segments along the
   North (`Z=-16.40`: NW, N-Center, NE Inari backdrop) and partial East/West garden
   borders (`X=+17.40` behind Tea Pavilion & Koi Pond, `X=-17.40` behind Arashiyama
   Bamboo Grove), featuring charred cedar posts (`Mat_JP_Cedar_Dark_Tex`), peaked
   Kawara tile post caps & continuous gabled wall coping (`Mat_JP_Kawara_Roof`),
   gilded brass terminal finials (`Mat_JP_Gold_Brass`), vertical split-bamboo slat
   panels & beveled horizontal ledger rails (`Mat_JP_Bamboo_Stalk`), and sculpted 3D
   dark hemp `shuro-nawa` diagonal cross-bindings (`Mat_JP_Cedar_Dark_Tex`).

Coordinate contract:
    Canonical Three.js (+X right, +Y up, +Z front) -> Blender (+X right, +Y back/-Z, +Z up):
        (x, y, z)_three -> (x, -z, y)_blender

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list
"""

from __future__ import annotations

import math
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Matrix, Vector


# ---------------------------------------------------------------------------
# Spatial Constants (Canonical Three.js Coordinates)
# ---------------------------------------------------------------------------

OUTER_BOUND_X = 17.70
OUTER_BOUND_Z = 16.70

NORTH_FENCE_Z = -16.40
EAST_FENCE_X = 17.40
WEST_FENCE_X = -17.40

# Fallback PBR specs matching `build_japan_landmarks.py` (ZERO Coat/Sheen/Spec extensions)
_MATERIAL_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Cedar_Dark_Tex": ("#3a2d24", 0.66, 0.0),
    "Mat_JP_Bamboo_Stalk": ("#6b874b", 0.48, 0.0),
    "Mat_JP_Kawara_Roof": ("#262a33", 0.36, 0.14),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
    "Mat_JP_Granite_Dark": ("#3c4147", 0.78, 0.02),
    "Mat_JP_Granite_Stone": ("#6f7370", 0.78, 0.02),
}

# Metric UV tiling density matching `_PBR_MATERIAL_UV_SCALE` across the sanctuary
_MAT_UV_SCALE: dict[str, float] = {
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Bamboo_Stalk": 0.75,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Gold_Brass": 1.00,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Granite_Stone": 0.70,
}

# 5 obstacle-free Kenninji-gaki fence runs:
#   (axis, fixed_coord_three, span_start, span_end, n_bays)
#   axis == "x": runs along X at fixed Z (North border)
#   axis == "z": runs along Z at fixed X (East / West borders)
_FENCE_SEGMENTS: tuple[tuple[str, float, float, float, int], ...] = (
    ("x", NORTH_FENCE_Z, -15.50, -10.70, 2),  # NW Onsen & Black Pine backdrop (4.80m)
    ("x", NORTH_FENCE_Z, -3.70, 0.20, 1),     # North-Center scenic garden rim (3.90m)
    ("x", NORTH_FENCE_Z, 6.85, 15.55, 3),     # NE Inari Shrine terrace backdrop (8.70m)
    ("z", EAST_FENCE_X, 3.55, 8.85, 2),       # East Tea Pavilion & Koi Pond backdrop (5.30m)
    ("z", WEST_FENCE_X, -0.80, 2.40, 1),      # West Arashiyama Bamboo Grove border (3.20m)
)

# 4 outer plinth corners (sx, sz) anchored strictly inside X[-17.7..17.7], Z[-16.7..16.7]
_ISHIGAKI_CORNERS: tuple[tuple[float, float], ...] = (
    (-1.0, -1.0),  # NW
    (1.0, -1.0),   # NE
    (-1.0, 1.0),   # SW
    (1.0, 1.0),    # SE
)


# ---------------------------------------------------------------------------
# Coordinate & Lean Material Utilities
# ---------------------------------------------------------------------------


def t2b(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) -> Blender (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def b2t(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) -> canonical Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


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


def _get_or_create_material(
    name: str,
    mats: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse existing Blender material by exact name, else build a lean Principled BSDF fallback."""
    if isinstance(mats, dict):
        direct = mats.get(name)
        if direct is not None:
            return direct
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic = _MATERIAL_SPECS[name]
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

    # Guarantee zero Clearcoat / Sheen / custom Specular glTF extensions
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


# ---------------------------------------------------------------------------
# Watertight Low-Poly BMesh Primitives (Zero N-gons, Explicit Metric UVs)
# ---------------------------------------------------------------------------


def _ensure_uv_and_tag(bm: bmesh.types.BMesh):
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    tag_layer = bm.faces.layers.int.get("_explicit_uv") or bm.faces.layers.int.new("_explicit_uv")
    return uv_layer, tag_layer


def _ensure_outward_faces(bm: bmesh.types.BMesh, faces: Sequence[bmesh.types.BMFace]) -> None:
    """Recalculate outward winding on a closed sub-solid."""
    valid = [f for f in faces if f.is_valid]
    if valid:
        bmesh.ops.recalc_face_normals(bm, faces=valid)


def _add_closed_box_local(
    bm: bmesh.types.BMesh,
    origin_bl: Vector,
    u_dir: Vector,
    v_dir: Vector,
    size_u: float,
    size_v: float,
    z0: float,
    z1: float,
    *,
    mat_idx: int,
    uv_mode: str = "box",
    uv_scale: float = 0.75,
) -> list[bmesh.types.BMFace]:
    """Build a watertight 12-tri oriented box with optional directional bamboo/wood metric UVs."""
    uv_layer, tag_layer = _ensure_uv_and_tag(bm)
    hu = 0.5 * size_u
    hv = 0.5 * size_v
    u_h = u_dir.normalized()
    v_h = v_dir.normalized()
    w_h = Vector((0.0, 0.0, 1.0))

    # Guarantee right-handed local frame (u x v == +w)
    if u_h.cross(v_h).dot(w_h) < 0.0:
        v_h = -v_h

    def pt(du: float, dv: float, dz: float) -> bmesh.types.BMVert:
        return bm.verts.new(origin_bl + u_h * du + v_h * dv + w_h * dz)

    b0 = pt(-hu, -hv, z0)
    b1 = pt(hu, -hv, z0)
    b2 = pt(hu, hv, z0)
    b3 = pt(-hu, hv, z0)
    t0 = pt(-hu, -hv, z1)
    t1 = pt(hu, -hv, z1)
    t2 = pt(hu, hv, z1)
    t3 = pt(-hu, hv, z1)

    quads = (
        (b0, b3, b2, b1),  # bottom (-Z)
        (t0, t1, t2, t3),  # top (+Z)
        (b0, b1, t1, t0),  # front (-v)
        (b2, b3, t3, t2),  # back (+v)
        (b3, b0, t0, t3),  # left (-u)
        (b1, b2, t2, t1),  # right (+u)
    )
    faces: list[bmesh.types.BMFace] = []
    for q in quads:
        f = bm.faces.new(q)
        f.material_index = mat_idx
        faces.append(f)

    if uv_mode in ("bamboo_vert", "bamboo_horiz"):
        for fi, f in enumerate(faces):
            f[tag_layer] = 1
            for loop in f.loops:
                rel = loop.vert.co - origin_bl
                lu = rel.dot(u_h)
                lv = rel.dot(v_h)
                lz = rel.z
                if uv_mode == "bamboo_vert":
                    # Vertical bamboo stalks along Z (V), packed horizontally along U
                    if fi in (2, 3):  # front / back main panel faces
                        loop[uv_layer].uv = (lu * uv_scale, lz * 0.70)
                    elif fi in (4, 5):  # side thickness edges
                        loop[uv_layer].uv = (lv * uv_scale, lz * 0.70)
                    else:
                        loop[uv_layer].uv = (lu * uv_scale, lv * uv_scale)
                else:
                    # Horizontal split-bamboo rail: bamboo culm axis (V) runs along fence u_dir!
                    if fi in (2, 3):  # front / back rail faces
                        loop[uv_layer].uv = (lz * uv_scale, lu * 0.70)
                    elif fi in (0, 1):  # top / bottom rail faces
                        loop[uv_layer].uv = (lv * uv_scale, lu * 0.70)
                    else:
                        loop[uv_layer].uv = (lv * uv_scale, lz * uv_scale)

    return faces


def _add_diamond_rail_local(
    bm: bmesh.types.BMesh,
    origin_bl: Vector,
    u_dir: Vector,
    v_dir: Vector,
    length_u: float,
    depth_v: float,
    height_z: float,
    center_z: float,
    *,
    mat_idx: int,
    uv_scale: float = 0.75,
) -> list[bmesh.types.BMFace]:
    """Build a watertight 12-tri split-bamboo horizontal ledger rail (diamond-chamfered profile).

    Four angled longitudinal faces catch architectural sunlight along both front & back
    faces of the Kenninji-gaki wall with horizontal bamboo-stalk UV alignment.
    """
    uv_layer, tag_layer = _ensure_uv_and_tag(bm)
    hu = 0.5 * length_u
    hv = 0.5 * depth_v
    hz = 0.5 * height_z
    u_h = u_dir.normalized()
    v_h = v_dir.normalized()
    w_h = Vector((0.0, 0.0, 1.0))
    if u_h.cross(v_h).dot(w_h) < 0.0:
        v_h = -v_h

    # 4-point diamond cross-section in (v, z): bottom, +v front ridge, top, -v back ridge
    prof = (
        (0.0, center_z - hz),
        (hv, center_z),
        (0.0, center_z + hz),
        (-hv, center_z),
    )
    r0 = [bm.verts.new(origin_bl - u_h * hu + v_h * pv + w_h * pz) for pv, pz in prof]
    r1 = [bm.verts.new(origin_bl + u_h * hu + v_h * pv + w_h * pz) for pv, pz in prof]

    faces: list[bmesh.types.BMFace] = []
    # 4 longitudinal quads (8 tris)
    for k in range(4):
        kn = (k + 1) % 4
        f = bm.faces.new((r0[k], r1[k], r1[kn], r0[kn]))
        f.material_index = mat_idx
        f[tag_layer] = 1
        # Map V horizontally along rail length u_dir so bamboo internodes run horizontally!
        u_a = k * 0.25 * (height_z + depth_v) * uv_scale
        u_b = (k + 1) * 0.25 * (height_z + depth_v) * uv_scale
        v_a = -hu * 0.70
        v_b = hu * 0.70
        for loop, uv_co in zip(f.loops, ((u_a, v_a), (u_a, v_b), (u_b, v_b), (u_b, v_a))):
            loop[uv_layer].uv = uv_co
        faces.append(f)

    # 2 end caps (4 tris)
    for cap_verts in ((r0[0], r0[3], r0[2], r0[1]), (r1[0], r1[1], r1[2], r1[3])):
        fc = bm.faces.new(cap_verts)
        fc.material_index = mat_idx
        fc[tag_layer] = 1
        for loop in fc.loops:
            rel = loop.vert.co - origin_bl
            loop[uv_layer].uv = (rel.dot(v_h) * uv_scale, (rel.z - center_z) * uv_scale)
        faces.append(fc)

    _ensure_outward_faces(bm, faces)
    return faces


def _add_peaked_gable_coping_local(
    bm: bmesh.types.BMesh,
    origin_bl: Vector,
    u_dir: Vector,
    v_dir: Vector,
    length_u: float,
    eave_width_v: float,
    eave_z: float,
    ridge_z: float,
    *,
    mat_idx: int,
    tile_scale: float = 0.90,
) -> list[bmesh.types.BMFace]:
    """Build a watertight 8-tri pitched Kawara gable wall coping with slope-aligned tile UVs."""
    uv_layer, tag_layer = _ensure_uv_and_tag(bm)
    hu = 0.5 * length_u
    hv = 0.5 * eave_width_v
    u_h = u_dir.normalized()
    v_h = v_dir.normalized()
    w_h = Vector((0.0, 0.0, 1.0))
    if u_h.cross(v_h).dot(w_h) < 0.0:
        v_h = -v_h

    slope_len = math.hypot(hv, max(0.01, ridge_z - eave_z))

    def pt(du: float, dv: float, dz: float) -> bmesh.types.BMVert:
        return bm.verts.new(origin_bl + u_h * du + v_h * dv + w_h * dz)

    # Start (-hu) and End (+hu) gable triangles: (front eave -v, back eave +v, ridge peak)
    s_f = pt(-hu, -hv, eave_z)
    s_b = pt(-hu, hv, eave_z)
    s_r = pt(-hu, 0.0, ridge_z)
    e_f = pt(hu, -hv, eave_z)
    e_b = pt(hu, hv, eave_z)
    e_r = pt(hu, 0.0, ridge_z)

    faces: list[bmesh.types.BMFace] = []

    # 2 pitched Kawara roof slopes (U along eave length, V climbing up slope to ridge!)
    f_slope1 = bm.faces.new((s_f, e_f, e_r, s_r))
    f_slope2 = bm.faces.new((e_b, s_b, s_r, e_r))
    for f_sl in (f_slope1, f_slope2):
        f_sl.material_index = mat_idx
        f_sl[tag_layer] = 1
        for loop, uv_co in zip(
            f_sl.loops,
            (
                (0.0, 0.0),
                (length_u * tile_scale, 0.0),
                (length_u * tile_scale, slope_len * tile_scale),
                (0.0, slope_len * tile_scale),
            ),
        ):
            loop[uv_layer].uv = uv_co
        faces.append(f_sl)

    # Flat soffit underside + 2 triangular gable ends
    f_bot = bm.faces.new((s_f, s_b, e_b, e_f))
    f_g0 = bm.faces.new((s_f, s_r, s_b))
    f_g1 = bm.faces.new((e_f, e_b, e_r))
    for f_other in (f_bot, f_g0, f_g1):
        f_other.material_index = mat_idx
        faces.append(f_other)

    _ensure_outward_faces(bm, faces)
    return faces


def _add_pyramid_cap_local(
    bm: bmesh.types.BMesh,
    center_xy_bl: Vector,
    u_dir: Vector,
    v_dir: Vector,
    base_size_u: float,
    base_size_v: float,
    z_base: float,
    z_apex: float,
    *,
    mat_idx: int,
    tile_scale: float = 0.90,
) -> list[bmesh.types.BMFace]:
    """Build a watertight 6-tri 4-sided peaked pyramid cap (Kawara post cap or brass finial)."""
    uv_layer, tag_layer = _ensure_uv_and_tag(bm)
    hu = 0.5 * base_size_u
    hv = 0.5 * base_size_v
    u_h = u_dir.normalized()
    v_h = v_dir.normalized()
    w_h = Vector((0.0, 0.0, 1.0))
    if u_h.cross(v_h).dot(w_h) < 0.0:
        v_h = -v_h

    c0 = bm.verts.new(center_xy_bl - u_h * hu - v_h * hv + w_h * z_base)
    c1 = bm.verts.new(center_xy_bl + u_h * hu - v_h * hv + w_h * z_base)
    c2 = bm.verts.new(center_xy_bl + u_h * hu + v_h * hv + w_h * z_base)
    c3 = bm.verts.new(center_xy_bl - u_h * hu + v_h * hv + w_h * z_base)
    apex = bm.verts.new(center_xy_bl + w_h * z_apex)

    slope_h = math.hypot(max(hu, hv), max(0.01, z_apex - z_base))
    faces: list[bmesh.types.BMFace] = []

    sides = ((c0, c1, apex, base_size_u), (c1, c2, apex, base_size_v), (c2, c3, apex, base_size_u), (c3, c0, apex, base_size_v))
    for va, vb, vt, edge_len in sides:
        f = bm.faces.new((va, vb, vt))
        f.material_index = mat_idx
        f[tag_layer] = 1
        for loop, uv_co in zip(
            f.loops,
            ((0.0, 0.0), (edge_len * tile_scale, 0.0), (0.5 * edge_len * tile_scale, slope_h * tile_scale)),
        ):
            loop[uv_layer].uv = uv_co
        faces.append(f)

    f_bot = bm.faces.new((c0, c3, c2, c1))
    f_bot.material_index = mat_idx
    faces.append(f_bot)

    _ensure_outward_faces(bm, faces)
    return faces


def _add_hemp_binding_knot_local(
    bm: bmesh.types.BMesh,
    center_bl: Vector,
    u_dir: Vector,
    v_dir: Vector,
    half_u: float,
    half_v: float,
    half_z: float,
    *,
    mat_idx: int,
) -> list[bmesh.types.BMFace]:
    """Build a watertight 8-tri octahedral shuro-nawa dark hemp X-binding collar."""
    u_h = u_dir.normalized()
    v_h = v_dir.normalized()
    w_h = Vector((0.0, 0.0, 1.0))
    if u_h.cross(v_h).dot(w_h) < 0.0:
        v_h = -v_h

    v_top = bm.verts.new(center_bl + w_h * half_z)
    v_bot = bm.verts.new(center_bl - w_h * half_z)
    eq = (
        bm.verts.new(center_bl + u_h * half_u),
        bm.verts.new(center_bl + v_h * half_v),
        bm.verts.new(center_bl - u_h * half_u),
        bm.verts.new(center_bl - v_h * half_v),
    )

    faces: list[bmesh.types.BMFace] = []
    for k in range(4):
        kn = (k + 1) % 4
        f_up = bm.faces.new((eq[k], eq[kn], v_top))
        f_dn = bm.faces.new((eq[kn], eq[k], v_bot))
        f_up.material_index = mat_idx
        f_dn.material_index = mat_idx
        faces.extend((f_up, f_dn))

    _ensure_outward_faces(bm, faces)
    return faces


def _add_pentagon_frustum_three(
    bm: bmesh.types.BMesh,
    bot_xz: Sequence[tuple[float, float]],
    top_xz: Sequence[tuple[float, float]],
    y_bot: float,
    y_top: float,
    *,
    mat_idx: int,
) -> list[bmesh.types.BMFace]:
    """Build a watertight 16-tri battered 5-sided stone masonry frustum (pure tris + quads, 0 n-gons)."""
    assert len(bot_xz) == 5 and len(top_xz) == 5
    rb = [bm.verts.new(t2b(px, y_bot, pz)) for px, pz in bot_xz]
    rt = [bm.verts.new(t2b(px, y_top, pz)) for px, pz in top_xz]

    faces: list[bmesh.types.BMFace] = []
    # 5 battered side quads (10 tris)
    for k in range(5):
        kn = (k + 1) % 5
        f = bm.faces.new((rb[k], rb[kn], rt[kn], rt[k]))
        f.material_index = mat_idx
        faces.append(f)

    # Explicit triangulated top & bottom caps (3 tris each = 6 tris -> 16 tris exact, zero n-gons!)
    for i in (1, 2, 3):
        ft = bm.faces.new((rt[0], rt[i], rt[i + 1]))
        fb = bm.faces.new((rb[0], rb[i + 1], rb[i]))
        ft.material_index = mat_idx
        fb.material_index = mat_idx
        faces.extend((ft, fb))

    _ensure_outward_faces(bm, faces)
    return faces


# ---------------------------------------------------------------------------
# Metric Box UV & Finalization Helper
# ---------------------------------------------------------------------------


def _apply_metric_box_uv_untagged(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    default_scale: float = 0.75,
) -> None:
    """Apply clean world-metric box UVs to faces without explicit slope/bamboo UVs."""
    uv_layer, tag_layer = _ensure_uv_and_tag(bm)
    bm.normal_update()
    scales = [
        _MAT_UV_SCALE.get(m.name if m is not None else "", default_scale)
        for m in materials
    ]
    for f in bm.faces:
        if f[tag_layer] == 1:
            continue
        sc = scales[f.material_index] if (0 <= f.material_index < len(scales)) else default_scale
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            co = loop.vert.co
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
    *,
    sharp_angle_deg: float = 36.0,
) -> bpy.types.Object:
    """Finalize UVMap, split crisp architectural edges, create Mesh object, and parent to group."""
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

    # Guarantee ZERO COLOR_0 attributes on Nano Banana PBR & brass meshes
    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[0])

    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [False] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = (0.0, 0.0, 0.0)
    col = bpy.context.scene.collection
    if obj.name not in col.objects:
        col.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# 1. Four Beveled Kyoto `Ishigaki` Corner Stone Masonry Buttresses (192 tris)
# ---------------------------------------------------------------------------


def _corner_pentagon_xz(
    sx: float,
    sz: float,
    outer_inset: float,
    arm_x: float,
    arm_z: float,
    shoulder: float,
) -> list[tuple[float, float]]:
    """Return 5 convex XZ vertices (Three.js) of a chamfered Kyoto corner Ishigaki bastion."""
    ox = sx * (OUTER_BOUND_X - outer_inset)
    oz = sz * (OUTER_BOUND_Z - outer_inset)
    return [
        (ox, oz),                                       # 0: outer plinth corner
        (ox - sx * arm_x, oz),                          # 1: along North/South rim
        (ox - sx * arm_x, oz - sz * shoulder),          # 2: inner shoulder return X
        (ox - sx * shoulder, oz - sz * arm_z),          # 3: 45-deg battered inner bastion face
        (ox, oz - sz * arm_z),                          # 4: along East/West rim
    ]


def _build_ishigaki_corners(
    parent: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build 4 three-tier battered beveled Kyoto `Ishigaki` corner stone masonry buttresses."""
    bm = bmesh.new()
    _ensure_uv_and_tag(bm)
    # 0 = Mat_JP_Granite_Dark, 1 = Mat_JP_Granite_Stone
    mat_list = [mats["Mat_JP_Granite_Dark"], mats["Mat_JP_Granite_Stone"]]

    for sx, sz in _ISHIGAKI_CORNERS:
        # Tier 1: Wide dark-granite foundation plinth grounded cleanly at Y = -0.02..+0.18
        t1_bot = _corner_pentagon_xz(sx, sz, outer_inset=0.00, arm_x=0.92, arm_z=1.00, shoulder=0.38)
        t1_top = _corner_pentagon_xz(sx, sz, outer_inset=0.03, arm_x=0.86, arm_z=0.94, shoulder=0.35)
        _add_pentagon_frustum_three(bm, t1_bot, t1_top, y_bot=-0.02, y_top=0.18, mat_idx=0)

        # Tier 2: Battered pale Kyoto granite ashlar wall (Y = +0.18..+0.50, ~12 deg temple batter)
        t2_bot = _corner_pentagon_xz(sx, sz, outer_inset=0.06, arm_x=0.80, arm_z=0.88, shoulder=0.32)
        t2_top = _corner_pentagon_xz(sx, sz, outer_inset=0.11, arm_x=0.70, arm_z=0.78, shoulder=0.28)
        _add_pentagon_frustum_three(bm, t2_bot, t2_top, y_bot=0.18, y_top=0.50, mat_idx=1)

        # Tier 3: Overhanging beveled dark-granite temple coping capstone (Y = +0.50..+0.64)
        t3_bot = _corner_pentagon_xz(sx, sz, outer_inset=0.07, arm_x=0.77, arm_z=0.85, shoulder=0.31)
        t3_top = _corner_pentagon_xz(sx, sz, outer_inset=0.15, arm_x=0.61, arm_z=0.69, shoulder=0.24)
        _add_pentagon_frustum_three(bm, t3_bot, t3_top, y_bot=0.50, y_top=0.64, mat_idx=0)

    return _finalize_detail_mesh(bm, "Detail_06_Ishigaki_Corners", mat_list, parent)


# ---------------------------------------------------------------------------
# 2. Kyoto `Kenninji-gaki` & Dark-Cedar Perimeter Fence Segments (652 tris)
# ---------------------------------------------------------------------------


def _build_kenninji_fence(
    parent: bpy.types.Object,
    mats: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build 5 authentic Kyoto Kenninji-gaki & dark-cedar temple perimeter fence segments."""
    bm = bmesh.new()
    _ensure_uv_and_tag(bm)
    # 0 = Mat_JP_Cedar_Dark_Tex, 1 = Mat_JP_Bamboo_Stalk, 2 = Mat_JP_Kawara_Roof, 3 = Mat_JP_Gold_Brass
    mat_list = [
        mats["Mat_JP_Cedar_Dark_Tex"],
        mats["Mat_JP_Bamboo_Stalk"],
        mats["Mat_JP_Kawara_Roof"],
        mats["Mat_JP_Gold_Brass"],
    ]

    # Canonical Kyoto garden fence elevations (Three.js +Y = Blender +Z)
    post_bot_z = -0.02
    end_post_top_z = 1.62
    mid_post_top_z = 1.46
    panel_bot_z = 0.01
    panel_top_z = 1.44
    coping_eave_z = 1.43
    coping_ridge_z = 1.55
    rail_heights = (0.30, 1.18)

    for axis, fixed_c, span0, span1, n_bays in _FENCE_SEGMENTS:
        length = abs(span1 - span0)
        mid_span = 0.5 * (span0 + span1)

        if axis == "x":
            # Runs along +X at fixed Z_three (North border)
            origin_bl = t2b(mid_span, 0.0, fixed_c)
            u_dir = Vector((1.0, 0.0, 0.0))
            v_dir = Vector((0.0, 1.0, 0.0))  # perpendicular (-Z Three.js)
        else:
            # Runs along +Z_three (-Y_bl) at fixed X (East / West borders)
            origin_bl = t2b(fixed_c, 0.0, mid_span)
            u_dir = Vector((0.0, -1.0, 0.0))
            v_dir = Vector((1.0, 0.0, 0.0))

        # 2a. Vertical split-bamboo slat panel (tucked 2cm inside end posts -> zero seam gap)
        _add_closed_box_local(
            bm,
            origin_bl,
            u_dir,
            v_dir,
            size_u=length - 0.04,
            size_v=0.062,
            z0=panel_bot_z,
            z1=panel_top_z,
            mat_idx=1,
            uv_mode="bamboo_vert",
            uv_scale=0.85,
        )

        # 2b. Continuous peaked Kawara gable wall coping roof (`kasagi`)
        _add_peaked_gable_coping_local(
            bm,
            origin_bl,
            u_dir,
            v_dir,
            length_u=length - 0.08,
            eave_width_v=0.21,
            eave_z=coping_eave_z,
            ridge_z=coping_ridge_z,
            mat_idx=2,
            tile_scale=0.90,
        )

        # 2c. Two horizontal split-bamboo ledger rails (`osae-buchi`) proud on BOTH faces
        for rail_z in rail_heights:
            _add_diamond_rail_local(
                bm,
                origin_bl,
                u_dir,
                v_dir,
                length_u=length - 0.04,
                depth_v=0.146,
                height_z=0.082,
                center_z=rail_z,
                mat_idx=1,
                uv_scale=0.75,
            )

        # 2d. Charred cedar posts: tall terminal end posts with peaked Kawara caps + brass finials,
        #     and intermediate framing posts tucked cleanly beneath the Kawara wall coping
        for p_idx in range(n_bays + 1):
            frac = p_idx / n_bays
            u_off = (frac - 0.5) * length
            post_xy = origin_bl + u_dir * u_off
            is_end = (p_idx == 0) or (p_idx == n_bays)

            if is_end:
                # Sturdy charred cedar terminal post (`hashira`)
                _add_closed_box_local(
                    bm,
                    post_xy,
                    u_dir,
                    v_dir,
                    size_u=0.132,
                    size_v=0.132,
                    z0=post_bot_z,
                    z1=end_post_top_z,
                    mat_idx=0,
                )
                # Overhanging peaked Kawara hip tile cap (lapped 2cm over post top)
                _add_pyramid_cap_local(
                    bm,
                    post_xy,
                    u_dir,
                    v_dir,
                    base_size_u=0.24,
                    base_size_v=0.24,
                    z_base=end_post_top_z - 0.02,
                    z_apex=end_post_top_z + 0.115,
                    mat_idx=2,
                    tile_scale=0.90,
                )
                # Gilded brass temple finial crowning the peaked Kawara cap
                _add_pyramid_cap_local(
                    bm,
                    post_xy,
                    u_dir,
                    v_dir,
                    base_size_u=0.066,
                    base_size_v=0.066,
                    z_base=end_post_top_z + 0.090,
                    z_apex=end_post_top_z + 0.175,
                    mat_idx=3,
                    tile_scale=1.0,
                )
            else:
                # Intermediate charred cedar bay post framed beneath the Kawara ridge hood
                _add_closed_box_local(
                    bm,
                    post_xy,
                    u_dir,
                    v_dir,
                    size_u=0.106,
                    size_v=0.106,
                    z0=post_bot_z,
                    z1=mid_post_top_z,
                    mat_idx=0,
                )

        # 2e. Dark hemp cross-bindings (`shuro-nawa`) clamping upper & lower rails at every bay center
        for b_idx in range(n_bays):
            bay_frac = (b_idx + 0.5) / n_bays
            u_off = (bay_frac - 0.5) * length
            for rail_z in rail_heights:
                knot_pos = origin_bl + u_dir * u_off + Vector((0.0, 0.0, rail_z))
                _add_hemp_binding_knot_local(
                    bm,
                    knot_pos,
                    u_dir,
                    v_dir,
                    half_u=0.066,
                    half_v=0.092,
                    half_z=0.062,
                    mat_idx=0,
                )

    return _finalize_detail_mesh(bm, "Detail_06_Kenninji_Fence", mat_list, parent)


# ---------------------------------------------------------------------------
# Public Contract Entry Point
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict | None,
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material] | None = None,
) -> list[bpy.types.Object]:
    """Build Detail 06 (Kyoto Kenninji-gaki perimeter fence & Ishigaki corner buttresses).

    Parents all created `Detail_06_*` meshes under `groups["Japan_Static"]` and returns
    the list of created Blender mesh objects.
    """
    del layout  # Canonical plinth coordinates are fixed to the 36m x 34m estate contract

    parent = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if parent is None:
        parent = bpy.data.objects.get("Japan_Static")
    if parent is None:
        parent = bpy.data.objects.new("Japan_Static", None)
        parent.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(parent)
        if isinstance(groups, dict):
            groups["Japan_Static"] = parent

    resolved_mats = {
        name: _get_or_create_material(name, mats)
        for name in _MATERIAL_SPECS
    }

    corners_obj = _build_ishigaki_corners(parent, resolved_mats)
    fence_obj = _build_kenninji_fence(parent, resolved_mats)
    return [corners_obj, fence_obj]


# ---------------------------------------------------------------------------
# Standalone Headless Verification (`blender --background --factory-startup`)
# ---------------------------------------------------------------------------


def _mesh_tri_count(obj: bpy.types.Object) -> int:
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _run_standalone_verification() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    root = bpy.data.objects.new("Japan_Static", None)
    root.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(root)
    groups = {"Japan_Static": root}

    objs = build_detail({}, groups, mats=None)
    bpy.context.view_layer.update()

    assert len(objs) == 2, f"Expected 2 Detail_06_* objects, got {len(objs)}"
    total_tris = 0
    all_tx: list[float] = []
    all_ty: list[float] = []
    all_tz: list[float] = []

    for obj in objs:
        assert obj.name.startswith("Detail_06_"), f"Bad object name: {obj.name}"
        assert obj.parent is root, f"{obj.name} not parented to Japan_Static"
        assert obj.type == "MESH" and obj.data is not None

        mesh = obj.data
        tris = _mesh_tri_count(obj)
        total_tris += tris

        # 1. Verify UVMap exists with valid finite coordinates & zero COLOR_0
        assert mesh.uv_layers.get("UVMap") is not None, f"{obj.name} missing UVMap"
        assert len(mesh.color_attributes) == 0, f"{obj.name} must not carry COLOR_0"

        # 2. Verify outward normals & signed positive volume on welded watertight check
        bm_chk = bmesh.new()
        bm_chk.from_mesh(mesh)
        bmesh.ops.remove_doubles(bm_chk, verts=bm_chk.verts, dist=1e-5)
        bm_chk.normal_update()
        non_manifold = sum(1 for e in bm_chk.edges if not e.is_manifold)
        vol = bm_chk.calc_volume(signed=True)
        bm_chk.free()
        assert non_manifold == 0, f"{obj.name} has {non_manifold} non-manifold edges"
        assert vol > 0.0, f"{obj.name} has inverted normals (signed volume={vol:.4f})"

        # 3. Verify strict Three.js bounds X[-17.7..17.7], Z[-16.7..16.7], open South entrance & cabin cutout
        mw = obj.matrix_world
        oxs, oys, ozs = [], [], []
        for v in mesh.vertices:
            tx, ty, tz = b2t(mw @ v.co)
            assert abs(tx) <= OUTER_BOUND_X + 1e-4, f"{obj.name} X={tx:.4f} outside ±{OUTER_BOUND_X}"
            assert abs(tz) <= OUTER_BOUND_Z + 1e-4, f"{obj.name} Z={tz:.4f} outside ±{OUTER_BOUND_Z}"
            assert not (-8.0 <= tx <= 8.0 and tz > 15.5), f"{obj.name} blocks south entrance at ({tx:.2f},{tz:.2f})"
            assert not (abs(tx) < 8.02 and abs(tz) < 7.52), f"{obj.name} enters cabin cutout at ({tx:.2f},{tz:.2f})"
            oxs.append(tx)
            oys.append(ty)
            ozs.append(tz)
        all_tx.extend(oxs)
        all_ty.extend(oys)
        all_tz.extend(ozs)
        print(
            f"  - {obj.name:28s}: {tris:4d} tris | vol={vol:.3f}m3 | "
            f"Three X[{min(oxs):6.2f},{max(oxs):6.2f}] Y[{min(oys):5.2f},{max(oys):5.2f}] Z[{min(ozs):6.2f},{max(ozs):6.2f}]"
        )

    # 4. Verify strict triangle budget [550..850]
    assert 550 <= total_tris <= 850, f"Total tris {total_tris} outside contract [550..850]"

    # 5. Verify lean Principled BSDF materials (Coat=0, Sheen=0, Specular IOR=0.5)
    for mat in bpy.data.materials:
        assert mat.node_tree is not None, f"{mat.name} missing node_tree"
        for node in mat.node_tree.nodes:
            if node.type == "BSDF_PRINCIPLED":
                if "Coat Weight" in node.inputs:
                    assert abs(node.inputs["Coat Weight"].default_value) < 1e-5
                if "Sheen Weight" in node.inputs:
                    assert abs(node.inputs["Sheen Weight"].default_value) < 1e-5
                if "Specular IOR Level" in node.inputs:
                    assert abs(node.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5

    print(
        f"[detail_06_plinth_rim] VERIFIED OK | total_tris={total_tris} | "
        f"bbox_three=X[{min(all_tx):.2f},{max(all_tx):.2f}] "
        f"Y[{min(all_ty):.2f},{max(all_ty):.2f}] "
        f"Z[{min(all_tz):.2f},{max(all_tz):.2f}]"
    )


if __name__ == "__main__":
    _run_standalone_verification()
