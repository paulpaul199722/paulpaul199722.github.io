#!/usr/bin/env python3
"""Wave 2 Detail 11 (`w2_11_indigo_drying`): Tea Pavilion Rear Kyoto Indigo Drying Rack & Stool.

Sculpts an atmospheric Kyoto dye-workshop / tea-house backyard laundry vignette nestled in the
quiet open mossy clearing directly behind `Prop_Tea_Pavilion` (canonical Three.js pivot
`(13.4, 0.0, 5.2)`, East deck edge `X ≈ 15.32`, East roof eave tip `X ≈ 15.933`, East perimeter
Kenninji bamboo fence `X ≈ 17.28`, Koi Pond stone rim `X <= 16.00`):

  Target Three.js footprint: `X ≈ 16.02..16.98, Z ≈ 3.98..6.32, Y = -0.025..1.90`
  (strictly clear of the Tea Pavilion roof eaves, Koi Pond rim, and Kenninji perimeter fence).

Two merged meshes parented under `groups["Japan_Static"]`:
1. `W2_11_Indigo_Drying_Rack` —
   - Twin A-frame lashed bamboo & cedar trestles grounded on 4 dressed dark-granite stone footings
     (`Mat_JP_Granite_Dark`, `Mat_JP_Bamboo_Stalk`, `Mat_JP_Cedar_Timber`, `Mat_JP_Cedar_Dark_Tex`).
   - Overhead tapered horizontal bamboo drying pole (`monohoshi-zao`) cradled cleanly in the
     crossed A-frame forks with dark shuro-nawa hemp cross-lashings.
   - 3 closed watertight softly billowing Kyoto dyed cloth panels draped over the bamboo pole with
     gentle wind-curved silhouettes, transverse wave pleats, staggered rear tails, and contrasting
     stitched bottom hems (`Mat_JP_Granite_Dark` deep sumi/indigo-charcoal matte weave,
     `Mat_JP_Cloth_Red` Kyoto crimson, and `Mat_JP_Vending_Body` unbleached sarashi ivory linen).
2. `W2_11_Dye_Stool_And_Basket` —
   - Low Kyoto slatted cedar work stool (`koshi-kake`) with splayed plank trestle legs and a
     wedged dark-cedar through-tenon stretcher (`Mat_JP_Cedar_Timber`, `Mat_JP_Cedar_Dark_Tex`).
   - Neatly stacked 3-layer folded dyed cloth bundle with rounded textile folds bound by a woven
     hemp strap (`Mat_JP_Granite_Dark`, `Mat_JP_Cloth_Red`, `Mat_JP_Vending_Body`, `Mat_JP_Tatami`).
   - Hollow flared woven bamboo work basket (`take-kago`, `Mat_JP_Tatami`, `Mat_JP_Bamboo_Stalk`,
     `Mat_JP_Cedar_Dark_Tex`) holding a casually tilted rolled bolt of dyed crimson cloth.

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

MODULE_NAME = "w2_11_indigo_drying"
DEFAULT_TEA_PIVOT_THREE: tuple[float, float, float] = (13.4, 0.0, 5.2)

# Vignette placement relative to Prop_Tea_Pavilion pivot (Three.js meters):
# Centered at Three.js (16.50, 0.0, 5.15) -> strictly inside X[16.02..16.98], Z[3.98..6.32].
_OFFSET_FROM_TEA_THREE: tuple[float, float, float] = (3.10, 0.0, -0.05)
_VIGNETTE_YAW_DEG: float = -3.5

# Strictly allowed canonical Mat_JP_* materials for Wave 2 Detail 11
ALLOWED_MATERIALS: frozenset[str] = frozenset(
    {
        "Mat_JP_Bamboo_Stalk",
        "Mat_JP_Cedar_Timber",
        "Mat_JP_Cedar_Dark_Tex",
        "Mat_JP_Kawara_Roof",
        "Mat_JP_Cloth_Red",
        "Mat_JP_Vending_Body",
        "Mat_JP_Granite_Dark",
        "Mat_JP_Tatami",
    }
)

# Metric UV0 tile scales matching build_japan_landmarks.py / details/__init__.py
_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Bamboo_Stalk": 0.70,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Cloth_Red": 1.00,
    "Mat_JP_Vending_Body": 1.00,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Tatami": 1.00,
}

# Lean Principled BSDF fallback specs (used ONLY when material does not yet exist in scene)
_FALLBACK_MATERIAL_SPECS: dict[str, tuple[str, float, float, tuple[str, ...]]] = {
    # mat_name: (srgb_hex, roughness, metallic, alias_keys)
    "Mat_JP_Bamboo_Stalk": ("#7d8a49", 0.48, 0.00, ("bamboo_stalk", "bamboo_green", "bamboo_dry")),
    "Mat_JP_Cedar_Timber": ("#b88a58", 0.66, 0.00, ("cedar_timber", "hinoki", "hinoki_warm")),
    "Mat_JP_Cedar_Dark_Tex": ("#3a2c22", 0.66, 0.00, ("cedar_dark_tex", "cedar_dark")),
    "Mat_JP_Kawara_Roof": ("#1e2128", 0.36, 0.14, ("kawara_roof", "kawara")),
    "Mat_JP_Cloth_Red": ("#a82422", 0.90, 0.00, ("cloth_red",)),
    "Mat_JP_Vending_Body": ("#e6dfd2", 0.34, 0.15, ("vending_body",)),
    "Mat_JP_Granite_Dark": ("#383c42", 0.78, 0.02, ("granite_dark", "basalt_dark")),
    "Mat_JP_Tatami": ("#a9a26e", 0.88, 0.00, ("tatami",)),
}


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Resolution Helpers
# ---------------------------------------------------------------------------


def _three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert canonical Three.js (x, y, z) -> Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def _blender_to_three(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) -> canonical Three.js (x, z, -y)."""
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


def _resolve_tea_pivot(layout: dict | None) -> tuple[float, float, float]:
    """Resolve `Prop_Tea_Pavilion` canonical Three.js pivot from layout or default."""
    if isinstance(layout, dict):
        props = layout.get("props")
        if isinstance(props, list):
            for item in props:
                if isinstance(item, dict) and (item.get("nodeName") or item.get("name")) == "Prop_Tea_Pavilion":
                    p = item.get("position") or item.get("pivot")
                    if isinstance(p, (list, tuple)) and len(p) >= 3:
                        return (float(p[0]), float(p[1]), float(p[2]))
        elif isinstance(props, dict) and "Prop_Tea_Pavilion" in props:
            entry = props["Prop_Tea_Pavilion"]
            p = entry.get("position") or entry.get("pivot") if isinstance(entry, dict) else entry
            if isinstance(p, (list, tuple)) and len(p) >= 3:
                return (float(p[0]), float(p[1]), float(p[2]))
    return DEFAULT_TEA_PIVOT_THREE


def _get_or_create_material(
    mat_name: str,
    mats: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse existing canonical `Mat_JP_*` material or build a lean Principled BSDF fallback."""
    if mat_name not in ALLOWED_MATERIALS:
        raise ValueError(f"Material `{mat_name}` is not in ALLOWED_MATERIALS")

    existing = bpy.data.materials.get(mat_name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic, aliases = _FALLBACK_MATERIAL_SPECS[mat_name]
    if isinstance(mats, dict):
        for key in (mat_name, *aliases):
            cand = mats.get(key)
            if cand is not None and cand.name in ALLOWED_MATERIALS:
                return cand

    mat = bpy.data.materials.new(name=mat_name)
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


def _resolve_materials(mats: dict[str, bpy.types.Material] | None) -> dict[str, bpy.types.Material]:
    return {name: _get_or_create_material(name, mats) for name in sorted(ALLOWED_MATERIALS)}


# ---------------------------------------------------------------------------
# Watertight Low-Poly BMesh Sculpting Primitives
# ---------------------------------------------------------------------------


def _xf_matrix(
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
) -> Matrix:
    return Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()


def _bm_add_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    *,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a closed 12-tri oriented box."""
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    sx, sy, sz = float(size[0]), float(size[1]), float(size[2])
    for v in verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    bmesh.ops.transform(bm, matrix=_xf_matrix(center, rot), verts=verts)
    faces = list({f for v in verts for f in v.link_faces})
    for f in faces:
        f.material_index = mat_idx
    return faces


def _bm_add_tapered_frustum(
    bm: bmesh.types.BMesh,
    bottom_xy: tuple[float, float],
    top_xy: tuple[float, float],
    z0: float,
    z1: float,
    *,
    center_xy: tuple[float, float] = (0.0, 0.0),
    yaw: float = 0.0,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a watertight 4-sided tapered stone/timber block (12 tris)."""
    cx, cy = float(center_xy[0]), float(center_xy[1])
    xf = _xf_matrix((cx, cy, 0.0), (0.0, 0.0, yaw))
    bx, by = bottom_xy[0] * 0.5, bottom_xy[1] * 0.5
    tx, ty = top_xy[0] * 0.5, top_xy[1] * 0.5

    r0 = [
        bm.verts.new(xf @ Vector((-bx, -by, z0))),
        bm.verts.new(xf @ Vector((bx, -by, z0))),
        bm.verts.new(xf @ Vector((bx, by, z0))),
        bm.verts.new(xf @ Vector((-bx, by, z0))),
    ]
    r1 = [
        bm.verts.new(xf @ Vector((-tx, -ty, z1))),
        bm.verts.new(xf @ Vector((tx, -ty, z1))),
        bm.verts.new(xf @ Vector((tx, ty, z1))),
        bm.verts.new(xf @ Vector((-tx, ty, z1))),
    ]
    faces: list[bmesh.types.BMFace] = []
    for i in range(4):
        j = (i + 1) % 4
        faces.append(bm.faces.new((r0[i], r0[j], r1[j], r1[i])))
    faces.append(bm.faces.new(list(reversed(r0))))
    faces.append(bm.faces.new(r1))
    for f in faces:
        f.material_index = mat_idx
    return faces


def _bm_add_pole(
    bm: bmesh.types.BMesh,
    p0: Sequence[float],
    p1: Sequence[float],
    r0: float,
    r1: float,
    *,
    segments: int = 5,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a watertight tapered polygonal bamboo/wood pole from `p0` to `p1`."""
    v0 = Vector(p0)
    v1 = Vector(p1)
    axis = v1 - v0
    if axis.length < 1e-5:
        return []
    fwd = axis.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(fwd.z) < 0.94 else Vector((1.0, 0.0, 0.0))
    u_ax = fwd.cross(ref).normalized()
    v_ax = fwd.cross(u_ax).normalized()

    ring0: list[bmesh.types.BMVert] = []
    ring1: list[bmesh.types.BMVert] = []
    for s in range(segments):
        ang = math.tau * s / segments
        radial = u_ax * math.cos(ang) + v_ax * math.sin(ang)
        ring0.append(bm.verts.new(v0 + radial * float(r0)))
        ring1.append(bm.verts.new(v1 + radial * float(r1)))

    faces: list[bmesh.types.BMFace] = []
    for s in range(segments):
        sn = (s + 1) % segments
        faces.append(bm.faces.new((ring0[s], ring0[sn], ring1[sn], ring1[s])))
    faces.append(bm.faces.new(list(reversed(ring0))))
    faces.append(bm.faces.new(ring1))
    for f in faces:
        f.material_index = mat_idx
    return faces


def _bm_add_draped_cloth_panel(
    bm: bmesh.types.BMesh,
    y_center: float,
    width: float,
    stations: Sequence[tuple[float, float, float, float]],
    *,
    cloth_mat: int,
    hem_mat: int,
    pleat_phase: float = 0.0,
) -> list[bmesh.types.BMFace]:
    """Sculpt a watertight 3D billowing cloth panel draped over the drying pole (80 tris).

    `stations` is a sequence of 7 `(x_mid, z_mid, thickness, wave_amp)` samples tracing the
    cloth from its front stitched bottom hem (station 0 -> 1), up the wind-billowed front sheet,
    over the bamboo pole crest, and down the rear tail. Each station forms a closed 6-vertex
    cross-section ring (3 points across width Y on outer face + 3 on inner face) so the cloth
    renders solidly from every direction even under single-sided backface culling.
    """
    n_st = len(stations)
    assert n_st >= 4
    hw = width * 0.5
    # 3 sample positions across cloth width (South edge, center pleat, North edge)
    w_fracs = (-1.0, 0.0, 1.0)

    # Precompute smooth tangent/normal along the (x, z) drape centerline
    centers_xz = [Vector((s[0], 0.0, s[1])) for s in stations]
    normals_xz: list[Vector] = []
    for i in range(n_st):
        if i == 0:
            t = centers_xz[1] - centers_xz[0]
        elif i == n_st - 1:
            t = centers_xz[-1] - centers_xz[-2]
        else:
            t = centers_xz[i + 1] - centers_xz[i - 1]
        t = t.normalized() if t.length > 1e-6 else Vector((0.0, 0.0, 1.0))
        # Outward normal in XZ plane: rotates (+z -> +x, -x -> +z, -z -> -x)
        n = Vector((t.z, 0.0, -t.x)).normalized()
        normals_xz.append(n)

    rings: list[list[bmesh.types.BMVert]] = []
    for i, (cx, cz, thick, wave_amp) in enumerate(stations):
        half_t = thick * 0.5
        n_vec = normals_xz[i]
        # Transverse breeze ripple across width Y (strongest near bottom hem, zero over pole)
        front_pts: list[Vector] = []
        back_pts: list[Vector] = []
        for wi, wf in enumerate(w_fracs):
            # Center vertex billows softly while edges counter-curl slightly for organic drape
            ripple = wave_amp * math.cos(wf * math.pi * 0.65 + pleat_phase)
            # Subtle vertical sag in the center of the hanging cloth
            z_sag = -abs(wave_amp) * 0.35 * (1.0 - wf * wf)
            base_p = Vector((cx, y_center + wf * hw, cz + z_sag)) + n_vec * ripple
            front_pts.append(base_p + n_vec * half_t)
            back_pts.append(base_p - n_vec * half_t)

        # Closed 6-vertex perimeter around the cloth cross-section:
        # outer(-Y, 0, +Y) then inner(+Y, 0, -Y)
        ring_coords = [
            front_pts[0],
            front_pts[1],
            front_pts[2],
            back_pts[2],
            back_pts[1],
            back_pts[0],
        ]
        rings.append([bm.verts.new(p) for p in ring_coords])

    faces: list[bmesh.types.BMFace] = []
    for si in range(n_st - 1):
        r0, r1 = rings[si], rings[si + 1]
        # Segment 0 (bottom-front 0 -> 1) is the contrasting stitched lower hem band!
        seg_mat = hem_mat if si == 0 else cloth_mat
        for k in range(6):
            kn = (k + 1) % 6
            f = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
            f.material_index = seg_mat
            faces.append(f)

    # Watertight stitched bottom hem caps on front and back ends
    f_start = bm.faces.new(list(reversed(rings[0])))
    f_start.material_index = hem_mat
    faces.append(f_start)

    f_end = bm.faces.new(list(rings[-1]))
    f_end.material_index = cloth_mat
    faces.append(f_end)
    return faces


def _bm_add_folded_cloth_slab(
    bm: bmesh.types.BMesh,
    size_xyz: tuple[float, float, float],
    *,
    center: Sequence[float],
    yaw: float = 0.0,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Sculpt a watertight folded textile slab with a plump rounded spine edge (16 tris).

    Cross-section in local XZ has 5 vertices: flat bottom, crisp layered West edge (-X),
    and a softly rounded folded fabric spine facing East (+X), extruded along local Y.
    """
    sx, sy, sz = float(size_xyz[0]), float(size_xyz[1]), float(size_xyz[2])
    hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
    xf = _xf_matrix(center, (0.0, 0.0, yaw))

    # 5-point CCW cross-section in local (x, z): rounded spine at +X, crisp folded edge at -X
    prof_xz = (
        (-hx, -hz),
        (hx * 0.84, -hz),
        (hx, 0.0),
        (hx * 0.84, hz),
        (-hx, hz),
    )
    ring_a = [bm.verts.new(xf @ Vector((px, -hy, pz))) for px, pz in prof_xz]
    ring_b = [bm.verts.new(xf @ Vector((px, hy, pz))) for px, pz in prof_xz]

    faces: list[bmesh.types.BMFace] = []
    n = len(prof_xz)
    for i in range(n):
        j = (i + 1) % n
        faces.append(bm.faces.new((ring_a[i], ring_a[j], ring_b[j], ring_b[i])))
    faces.append(bm.faces.new(list(reversed(ring_a))))
    faces.append(bm.faces.new(ring_b))
    for f in faces:
        f.material_index = mat_idx
    return faces


def _bm_add_hollow_basket(
    bm: bmesh.types.BMesh,
    center_xy: tuple[float, float],
    z_base: float,
    *,
    r_bot: float = 0.094,
    r_rim_out: float = 0.142,
    r_rim_in: float = 0.124,
    r_floor_in: float = 0.084,
    height: float = 0.142,
    segments: int = 6,
    yaw: float = 0.0,
    wall_mat: int = 0,
    rim_mat: int = 1,
    inner_mat: int = 2,
) -> list[bmesh.types.BMFace]:
    """Sculpt a watertight hollow flared woven bamboo work basket (`take-kago`, 44 tris)."""
    cx, cy = float(center_xy[0]), float(center_xy[1])
    profile_rz = (
        (r_bot, z_base),
        (r_rim_out, z_base + height),
        (r_rim_in, z_base + height + 0.005),
        (r_floor_in, z_base + 0.016),
    )
    band_mats = (wall_mat, rim_mat, inner_mat)

    rings: list[list[bmesh.types.BMVert]] = []
    for rad, z_val in profile_rz:
        ring: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = yaw + math.tau * s / segments
            ring.append(bm.verts.new((cx + math.cos(ang) * rad, cy + math.sin(ang) * rad, z_val)))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for bi in range(len(rings) - 1):
        r0, r1 = rings[bi], rings[bi + 1]
        m_idx = band_mats[bi]
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = m_idx
            faces.append(f)

    f_bot = bm.faces.new(list(reversed(rings[0])))
    f_bot.material_index = inner_mat
    faces.append(f_bot)

    f_in_floor = bm.faces.new(list(rings[-1]))
    f_in_floor.material_index = inner_mat
    faces.append(f_in_floor)
    return faces


def _apply_metric_box_uv(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    *,
    horizontal_y_faces: set[bmesh.types.BMFace] | None = None,
) -> None:
    """Assign clean world-metric box-projected UV0 (`UVMap`) matched to material scales.

    Faces in `horizontal_y_faces` (horizontal bamboo drying pole) orient `V` strictly along
    local `Y` so seamless bamboo culm rings wrap cleanly around the pole circumference.
    """
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    scales = [_PBR_UV_SCALE.get(m.name if m is not None else "", 1.0) for m in materials]
    horiz_set = horizontal_y_faces or set()
    for f in bm.faces:
        sc = scales[f.material_index] if 0 <= f.material_index < len(scales) else 1.0
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        if f in horiz_set and ny < 0.85:
            # Map circumference (x or z) -> U, pole length (y) -> V for authentic bamboo rings
            for loop in f.loops:
                co = loop.vert.co
                u_axis = co.x if nz >= nx else co.z
                loop[uv_layer].uv = (u_axis * sc, co.y * sc)
            continue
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
    parent: bpy.types.Object,
    location: Vector,
    yaw_rad: float,
    *,
    sharp_angle_deg: float = 48.0,
    horizontal_y_faces: set[bmesh.types.BMFace] | None = None,
) -> bpy.types.Object:
    """Recalculate outward normals, generate metric UVMap, strip COLOR_0, split creases & link."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()

    # Strictly forbid COLOR_0 on Wave 2 meshes
    for col_layer in list(bm.loops.layers.color):
        bm.loops.layers.color.remove(col_layer)

    _apply_metric_box_uv(bm, materials, horizontal_y_faces=horizontal_y_faces)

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

    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])

    for mat in materials:
        mesh.materials.append(mat)

    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    obj.rotation_euler = Euler((0.0, 0.0, float(yaw_rad)), "XYZ")

    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = parent.matrix_world.inverted() if parent is not None else Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# Mesh 1: Twin A-Frame Bamboo Drying Rack + Stone Footings + 3 Billowing Cloths
# ---------------------------------------------------------------------------


def _build_drying_rack_and_cloths(
    pivot_bl: Vector,
    yaw_rad: float,
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build `W2_11_Indigo_Drying_Rack` (444 tris)."""
    bm = bmesh.new()
    mat_list = [
        m["Mat_JP_Granite_Dark"],    # 0: carved stone footings & deep sumi-indigo matte dyed cloth
        m["Mat_JP_Bamboo_Stalk"],    # 1: A-frame bamboo legs & overhead drying pole
        m["Mat_JP_Cedar_Timber"],    # 2: horizontal cedar A-frame cross-braces
        m["Mat_JP_Cedar_Dark_Tex"],  # 3: shuro-nawa hemp apex cross-lashings
        m["Mat_JP_Cloth_Red"],       # 4: Kyoto vermilion/crimson dyed cloth panel
        m["Mat_JP_Vending_Body"],    # 5: bleached sarashi ivory linen cloth panel
    ]

    # Twin A-frame trestles spaced at local y = -0.78m (South) and y = +0.78m (North)
    trestle_ys = (-0.78, 0.78)
    foot_splay_x = 0.32
    pole_z = 1.715
    cross_z = 1.655
    horn_top_z = 1.880
    brace_z = 0.500

    for ti, ty in enumerate(trestle_ys):
        # 1a. Twin dressed dark-granite stone footings (embedded -2.5cm into moss -> zero floating!)
        for sx in (-1.0, 1.0):
            fx = sx * foot_splay_x
            _bm_add_tapered_frustum(
                bm,
                bottom_xy=(0.155, 0.165),
                top_xy=(0.118, 0.128),
                z0=-0.025,
                z1=0.052,
                center_xy=(fx, ty),
                yaw=math.radians(6.0 * sx * (1 if ti == 0 else -1)),
                mat_idx=0,
            )

        # 1b. Crossed A-frame tapered bamboo legs rising from footing pads to crossed upper horns
        # Offset legs slightly in Y (±0.024m) so they cross physically side-by-side cleanly!
        for sx, y_off in ((-1.0, -0.022), (1.0, 0.022)):
            p_foot = (sx * foot_splay_x, ty + y_off, 0.036)
            # Line from (sx*0.32, z=0.036) through (0.0, z=cross_z=1.655) continued to z=horn_top_z
            t_ext = (horn_top_z - 0.036) / (cross_z - 0.036)
            x_tip = sx * foot_splay_x * (1.0 - t_ext)
            p_tip = (x_tip, ty + y_off, horn_top_z)
            _bm_add_pole(bm, p_foot, p_tip, r0=0.027, r1=0.021, segments=5, mat_idx=1)

        # 1c. Mortised warm-cedar horizontal cross-brace spanning the A-frame legs at z = 0.50m
        t_brace = (brace_z - 0.036) / (cross_z - 0.036)
        brace_half_x = foot_splay_x * (1.0 - t_brace) + 0.048
        _bm_add_box(
            bm,
            (brace_half_x * 2.0, 0.036, 0.044),
            center=(0.0, ty, brace_z),
            mat_idx=2,
        )

        # 1d. Traditional shuro-nawa dark hemp X-lashing straps binding the A-frame apex & pole seat
        _bm_add_box(
            bm,
            (0.088, 0.098, 0.036),
            center=(0.0, ty, cross_z + 0.008),
            rot=(0.0, math.radians(28.0), 0.0),
            mat_idx=3,
        )
        _bm_add_box(
            bm,
            (0.088, 0.098, 0.036),
            center=(0.0, ty, cross_z + 0.008),
            rot=(0.0, math.radians(-28.0), 0.0),
            mat_idx=3,
        )

    # 1e. Main Horizontal Bamboo Drying Pole (`monohoshi-zao`, length 2.24m) cradled in apex V-forks
    pole_faces = set(
        _bm_add_pole(
            bm,
            (0.0, -1.12, pole_z),
            (0.0, 1.12, pole_z),
            r0=0.026,
            r1=0.023,
            segments=6,
            mat_idx=1,
        )
    )

    # 2. Three Softly Billowing Draped Kyoto Dyed Cloth Panels with Contrasting Stitched Hems
    #    Each panel wraps cleanly over the pole (z=1.715, r=0.025 -> crest z=1.752, shoulders x=±0.036)
    #    with an organic breeze-billowed S-curve (mid-belly swelling +X, hem gently swept, staggered
    #    rear tails), strictly clearing the cedar stool, folded stack & woven bamboo basket below!
    cloth_specs = (
        # (y_center, width, cloth_mat, hem_mat, front_bot_z, back_bot_z, belly_x, hem_x, back_x, pleat_phase)
        # Panel 1 (North): Deep Sumi-Indigo matte slubbed cloth with sarashi ivory stitched hem
        (0.45, 0.37, 0, 5, 0.56, 0.77, 0.135, 0.118, 0.012, 0.15),
        # Panel 2 (Center): Kyoto Vermilion / Akane crimson cloth with deep sumi stitched hem
        (0.02, 0.34, 4, 0, 0.75, 0.93, 0.155, 0.168, 0.024, -0.35),
        # Panel 3 (South): Bleached Sarashi ivory linen with deep sumi stitched hem
        (-0.40, 0.36, 5, 0, 0.67, 0.86, 0.128, 0.142, 0.010, 0.45),
    )

    for y_c, width, c_mat, h_mat, z_fb, z_bb, belly_x, hem_x, back_x, phase in cloth_specs:
        z_hem_top = z_fb + 0.062
        z_mid_front = 0.50 * (z_hem_top + pole_z) - 0.02
        stations = (
            # (x_mid, z_mid, thickness, transverse_wave_amp)
            (hem_x, z_fb, 0.017, 0.032),                # 0: Front bottom stitched hem edge
            (hem_x * 0.95 + 0.008, z_hem_top, 0.013, 0.028),  # 1: Stitched hem seam line
            (belly_x, z_mid_front, 0.010, 0.026),       # 2: Front breeze-billowed belly
            (0.037, pole_z - 0.004, 0.010, 0.003),      # 3: Front pole shoulder wrap
            (0.000, pole_z + 0.037, 0.011, 0.000),      # 4: Pole top crest
            (-0.037, pole_z - 0.004, 0.010, 0.003),     # 5: Rear pole shoulder wrap
            (back_x, z_bb, 0.013, 0.018),               # 6: Rear draped tail gently swayed in breeze
        )
        _bm_add_draped_cloth_panel(
            bm,
            y_c,
            width,
            stations,
            cloth_mat=c_mat,
            hem_mat=h_mat,
            pleat_phase=phase,
        )

    return _finalize_mesh(
        bm,
        "W2_11_Indigo_Drying_Rack",
        mat_list,
        parent,
        pivot_bl,
        yaw_rad,
        sharp_angle_deg=48.0,
        horizontal_y_faces=pole_faces,
    )


# ---------------------------------------------------------------------------
# Mesh 2: Low Cedar Work Stool + Folded Cloth Stack + Woven Bamboo Work Basket
# ---------------------------------------------------------------------------


def _build_stool_and_basket(
    pivot_bl: Vector,
    yaw_rad: float,
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build `W2_11_Dye_Stool_And_Basket` (180 tris)."""
    bm = bmesh.new()
    mat_list = [
        m["Mat_JP_Cedar_Timber"],    # 0: warm slatted cedar stool seat & splayed plank legs
        m["Mat_JP_Cedar_Dark_Tex"],  # 1: dark wedged through-tenon stretcher & basket base/lining
        m["Mat_JP_Granite_Dark"],    # 2: bottom folded deep sumi-indigo cloth slab
        m["Mat_JP_Cloth_Red"],       # 3: middle folded crimson cloth slab & basket cloth roll
        m["Mat_JP_Vending_Body"],    # 4: top folded ivory linen cloth slab
        m["Mat_JP_Tatami"],          # 5: woven hemp bundle strap & bamboo basket woven wall
        m["Mat_JP_Bamboo_Stalk"],    # 6: reinforced bamboo basket rim collar
    ]

    # Stool positioned cleanly along the East front side of the rack (strictly clear of
    # A-frame legs at y=±0.78m and comfortably below all hanging cloth hems z >= 0.67m!)
    sx_c = 0.20
    sy_c = -0.08
    seat_top_z = 0.320
    plank_t = 0.028
    stool_len_y = 0.76

    # 1a. Twin-plank slatted cedar seat with crisp 14mm central shadow groove (24 tris)
    for px_off in (-0.078, 0.078):
        _bm_add_box(
            bm,
            (0.142, stool_len_y, plank_t),
            center=(sx_c + px_off, sy_c, seat_top_z - plank_t * 0.5),
            mat_idx=0,
        )

    # 1b. Twin splayed Kyoto cedar plank trestle legs grounded solidly at z = -0.015m (24 tris)
    leg_z_bot = -0.015
    leg_z_top = seat_top_z - plank_t + 0.004
    leg_h = leg_z_top - leg_z_bot
    leg_z_mid = 0.5 * (leg_z_bot + leg_z_top)
    for side_y in (-1.0, 1.0):
        _bm_add_box(
            bm,
            (0.260, 0.032, leg_h),
            center=(sx_c, sy_c + side_y * 0.265, leg_z_mid),
            rot=(math.radians(-6.5 * side_y), 0.0, 0.0),
            mat_idx=0,
        )

    # 1c. Dark-cedar wedged mortise-and-tenon lower stretcher rail (`nuki`, 12 tris)
    _bm_add_box(
        bm,
        (0.056, 0.620, 0.044),
        center=(sx_c, sy_c, 0.125),
        mat_idx=1,
    )

    # 2. Neatly Folded 3-Layer Dyed Cloth Stack resting on North half of stool (60 tris)
    #    Bottom: deep sumi (`Mat_JP_Kawara_Roof`), Middle: crimson (`Mat_JP_Cloth_Red`),
    #    Top: sarashi ivory (`Mat_JP_Vending_Body`), bound with a crisp woven hemp tie (`Mat_JP_Tatami`).
    stack_x = sx_c + 0.005
    stack_y = sy_c + 0.195
    stack_specs = (
        # (size_xyz, z_bot, yaw_deg, mat_idx)
        ((0.228, 0.270, 0.044), seat_top_z - 0.001, 4.0, 2),
        ((0.208, 0.248, 0.040), seat_top_z + 0.042, -5.0, 3),
        ((0.186, 0.224, 0.036), seat_top_z + 0.081, 6.0, 4),
    )
    for sz_xyz, z_b, y_deg, m_idx in stack_specs:
        _bm_add_folded_cloth_slab(
            bm,
            sz_xyz,
            center=(stack_x, stack_y, z_b + sz_xyz[2] * 0.5),
            yaw=math.radians(y_deg),
            mat_idx=m_idx,
        )
    # Woven hemp bundle strap embracing the folded cloth stack cleanly (12 tris)
    _bm_add_box(
        bm,
        (0.236, 0.034, 0.122),
        center=(stack_x, stack_y, seat_top_z + 0.060),
        rot=(0.0, 0.0, math.radians(1.5)),
        mat_idx=5,
    )

    # 3. Flared Hollow Woven Bamboo Work Basket (`take-kago`) on South half of stool (44 + 16 = 60 tris)
    basket_x = sx_c + 0.005
    basket_y = sy_c - 0.175
    _bm_add_hollow_basket(
        bm,
        (basket_x, basket_y),
        seat_top_z - 0.002,
        r_bot=0.092,
        r_rim_out=0.138,
        r_rim_in=0.121,
        r_floor_in=0.082,
        height=0.138,
        segments=6,
        yaw=math.radians(15.0),
        wall_mat=5,
        rim_mat=6,
        inner_mat=1,
    )
    # Casually tilted rolled dyed crimson cloth bolt (`tanmono`) resting inside the work basket (16 tris)
    _bm_add_pole(
        bm,
        (basket_x - 0.038, basket_y - 0.032, seat_top_z + 0.042),
        (basket_x + 0.056, basket_y + 0.048, seat_top_z + 0.184),
        r0=0.040,
        r1=0.038,
        segments=5,
        mat_idx=3,
    )

    return _finalize_mesh(
        bm,
        "W2_11_Dye_Stool_And_Basket",
        mat_list,
        parent,
        pivot_bl,
        yaw_rad,
        sharp_angle_deg=48.0,
    )


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def _count_tris(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> dict[str, Any]:
    """Build Tea Pavilion rear Kyoto indigo drying rack, billowing cloths, stool & basket."""
    parent = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if parent is None:
        parent = bpy.data.objects.get("Japan_Static")
    if parent is None:
        parent = bpy.data.objects.new("Japan_Static", None)
        bpy.context.scene.collection.objects.link(parent)

    tea_pivot = _resolve_tea_pivot(layout)
    vignette_three = (
        tea_pivot[0] + _OFFSET_FROM_TEA_THREE[0],
        tea_pivot[1] + _OFFSET_FROM_TEA_THREE[1],
        tea_pivot[2] + _OFFSET_FROM_TEA_THREE[2],
    )
    pivot_bl = _three_to_blender(vignette_three)
    yaw_rad = math.radians(_VIGNETTE_YAW_DEG)
    resolved_mats = _resolve_materials(mats)

    objects: list[bpy.types.Object] = [
        _build_drying_rack_and_cloths(pivot_bl, yaw_rad, parent, resolved_mats),
        _build_stool_and_basket(pivot_bl, yaw_rad, parent, resolved_mats),
    ]

    total_tris = sum(_count_tris(o) for o in objects)
    used_mats = sorted({mat.name for o in objects for mat in o.data.materials if mat is not None})

    return {
        "module": MODULE_NAME,
        "objects": objects,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Factory-Startup Self-Test & QA Assertions
# ---------------------------------------------------------------------------


def _world_bbox_three(objs: Sequence[bpy.types.Object]) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    bpy.context.view_layer.update()
    t_pts: list[tuple[float, float, float]] = []
    for obj in objs:
        if obj.type != "MESH" or obj.data is None:
            continue
        mw = obj.matrix_world
        for v in obj.data.vertices:
            t_pts.append(_blender_to_three(mw @ v.co))
    assert t_pts, "No vertices found in built meshes"
    t_min = tuple(min(p[i] for p in t_pts) for i in range(3))
    t_max = tuple(max(p[i] for p in t_pts) for i in range(3))
    return t_min, t_max


def _run_standalone_test() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    layout_path = Path(__file__).resolve().parent.parent / "japan_layout.json"
    layout_data: dict[str, Any] = {}
    if layout_path.exists():
        layout_data = json.loads(layout_path.read_text(encoding="utf-8"))

    japan_static = bpy.data.objects.new("Japan_Static", None)
    japan_static.location = (0.0, 0.0, 0.0)
    scene.collection.objects.link(japan_static)

    result = build_detail(layout_data, {"Japan_Static": japan_static}, None)
    bpy.context.view_layer.update()

    assert isinstance(result, dict), "build_detail must return a dict"
    assert result.get("module") == MODULE_NAME, f"Unexpected module name: {result.get('module')}"
    objs = result.get("objects")
    assert isinstance(objs, list) and 1 <= len(objs) <= 2, f"Expected 1-2 objects, got {objs}"

    total_tris = int(result["triangles"])
    loop_tris_total = 0

    print(f"\n=== [{MODULE_NAME}] Standalone Verification ===")
    for obj in objs:
        assert obj.name.startswith("W2_11_"), f"Object `{obj.name}` must start with W2_11_"
        assert obj.parent == japan_static, f"Object `{obj.name}` not parented under Japan_Static"
        mesh = obj.data
        assert mesh is not None and len(mesh.polygons) > 0, f"Empty mesh `{obj.name}`"

        mesh.calc_loop_triangles()
        tris = _count_tris(obj)
        lt = len(mesh.loop_triangles)
        assert tris == lt, f"Triangle count mismatch on {obj.name}: {tris} vs {lt}"
        loop_tris_total += lt

        # Strict UVMap & ZERO COLOR_0 checks
        uv_names = [u.name for u in mesh.uv_layers]
        assert "UVMap" in uv_names, f"{obj.name} missing UVMap"
        assert len(mesh.color_attributes) == 0, f"{obj.name} has forbidden COLOR_0 attributes"

        uv_data = mesh.uv_layers["UVMap"].data
        us = [d.uv[0] for d in uv_data]
        vs = [d.uv[1] for d in uv_data]
        assert all(math.isfinite(u) and math.isfinite(v) for u, v in zip(us, vs)), f"Non-finite UVs in {obj.name}"
        assert (max(us) - min(us)) > 1e-3 and (max(vs) - min(vs)) > 1e-3, f"Degenerate UVs in {obj.name}"

        # Verify positive signed volume (outward normals on closed watertight geometry)
        signed_vol = 0.0
        for tri in mesh.loop_triangles:
            v0 = mesh.vertices[tri.vertices[0]].co
            v1 = mesh.vertices[tri.vertices[1]].co
            v2 = mesh.vertices[tri.vertices[2]].co
            signed_vol += v0.dot(v1.cross(v2)) / 6.0
        assert signed_vol > 1e-4, f"{obj.name} non-positive signed volume ({signed_vol:.6f}) -> inverted normals!"

        mn_o, mx_o = _world_bbox_three([obj])
        print(
            f"  - {obj.name:30s}: {tris:3d} tris | vol={signed_vol:.4f}m^3 | UVs={uv_names} | "
            f"Three X[{mn_o[0]:.3f}..{mx_o[0]:.3f}] Y[{mn_o[1]:.3f}..{mx_o[1]:.3f}] Z[{mn_o[2]:.3f}..{mx_o[2]:.3f}]"
        )

    assert total_tris == loop_tris_total, f"Reported tris {total_tris} != actual {loop_tris_total}"
    assert 350 <= total_tris <= 650, f"Triangle budget violation: {total_tris} not in [350, 650]"

    used_mats = result.get("materials", [])
    assert len(used_mats) > 0, "No materials reported"
    assert set(used_mats).issubset(ALLOWED_MATERIALS), f"Disallowed materials: {set(used_mats) - ALLOWED_MATERIALS}"

    for m_name in used_mats:
        mat = bpy.data.materials[m_name]
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        assert bsdf is not None, f"{m_name} missing Principled BSDF"
        assert abs(float(bsdf.inputs["Coat Weight"].default_value)) < 1e-6, f"{m_name} Coat Weight != 0.0"
        assert abs(float(bsdf.inputs["Sheen Weight"].default_value)) < 1e-6, f"{m_name} Sheen Weight != 0.0"
        assert abs(float(bsdf.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-6, f"{m_name} Spec != 0.5"

    t_min, t_max = _world_bbox_three(objs)
    # 1. Strictly outside central Nordic Cabin exclusion X[-8.15..8.15] x Z[-7.65..7.65]
    assert t_min[0] > 8.15, f"Intrudes into cabin exclusion zone: minX={t_min[0]:.3f}"
    # 2. Strictly within outer sanctuary plinth X[-17.4..17.4] x Z[-16.4..16.4] and rear tea clearing X<=17.2
    assert -17.4 <= t_min[0] and t_max[0] <= 17.20, f"X bounds violation: {t_min[0]:.3f}..{t_max[0]:.3f}"
    assert -16.4 <= t_min[2] and t_max[2] <= 16.4, f"Z bounds violation: {t_min[2]:.3f}..{t_max[2]:.3f}"
    # 3. Strictly clear of Tea Pavilion East roof eaves (X <= 15.933) and Kenninji fence (X >= 17.28)
    assert t_min[0] >= 16.00, f"Too close to Tea Pavilion eave / Koi Pond rim: minX={t_min[0]:.3f}"
    assert t_max[0] <= 17.15, f"Too close to Kenninji perimeter fence: maxX={t_max[0]:.3f}"
    # 4. Grounded cleanly on Y=0.0 with natural vertical height below eave overhang
    assert -0.04 <= t_min[1] <= 0.005, f"Grounding violation: minY={t_min[1]:.3f}"
    assert 1.50 <= t_max[1] <= 2.15, f"Unexpected rack height: maxY={t_max[1]:.3f}"

    print(f"  TOTAL TRIS : {total_tris} (budget [350..650] PASS)")
    print(f"  MATERIALS  : {used_mats}")
    print(
        f"  THREE BBOX : X[{t_min[0]:.3f}..{t_max[0]:.3f}] "
        f"Y[{t_min[1]:.3f}..{t_max[1]:.3f}] Z[{t_min[2]:.3f}..{t_max[2]:.3f}]"
    )
    print(f"[{MODULE_NAME}] ALL ASSERTIONS PASSED.")


if __name__ == "__main__":
    _run_standalone_test()
