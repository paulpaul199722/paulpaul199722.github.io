#!/usr/bin/env python3
"""Blender 5.3 Wave 2 Micro-Detail: Arashiyama Bamboo Grove Gardener Nook (`W2_14_*`).

Crafts a serene Kyoto gardener's end-of-day corner nestled inside a culm-free
clearing of the North-West Arashiyama bamboo grove (`X[-15.6..-13.6],
Z[-6.2..-4.4], Y=0.0` Three.js), strictly outside the central Nordic Cabin
cutout (`X[-8.15..8.15] x Z[-7.65..7.65]`), the stepping-stone corridor
(`clearPathXRange [-12.6..-10.6]`), the Yuzu Onsen pool (`Z[-13.1..-8.5]`),
all standing bamboo culms, and `details/detail_19_bamboo_life.py`:

1. `W2_14_Compost_Crib` (`groups["Japan_Static"]`):
   Cylindrical slatted vertical bamboo-stake leaf compost crib (`ochiba-dame`)
   with twin horizontal woven bamboo lashing rings, dark hemp lashing knots,
   and a 3-tier layered humus / crimson Momiji autumn leaf / velvet moss mound
   inside, grounded cleanly into `Y=0.0`.
2. `W2_14_Tool_Rack_Bucket` (`groups["Japan_Static"]`):
   - A-frame cedar gardener leaning rack with lower skid tie, upper tool-rest
     crossbar, and twin brass divider pins.
   - 2 Kyoto *Takebōki* bamboo brooms (long tapered bamboo handles, bound dark
     lacquer/twine cuffs, and 3-tuft fanned dry bamboo-twig sweeping heads).
   - 1 Karesansui Zen gravel wooden rake (*kumade*) hooked teeth-up over the
     upper crossbar with 5 carved triangular wooden teeth.
   - Flat chamfered granite paver stone supporting a 7-sided hollow coopered
     cedar gardener bucket wrapped in twin proud dark-iron hoops, brass bail
     lugs, and an arched forged-iron carrying handle.

Coordinate contract:
    Three.js (+X right, +Y up, +Z front) -> Blender (+X right, -Z -> +Y, +Y -> +Z):
        (x, y, z)_three -> (x, -z, y)_blender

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


# ---------------------------------------------------------------------------
# Spatial & Material Contract Constants
# ---------------------------------------------------------------------------

MODULE_NAME = "w2_14_gardener_nook"

# Estate & Cutout Guards (Three.js XZ meters)
ESTATE_X_MIN, ESTATE_X_MAX = -17.4, 17.4
ESTATE_Z_MIN, ESTATE_Z_MAX = -16.4, 16.4
CABIN_CUTOUT_X = (-8.15, 8.15)
CABIN_CUTOUT_Z = (-7.65, 7.65)
CLEAR_PATH_X_RANGE = (-12.6, -10.6)
ONSEN_Z_RANGE = (-13.1, -8.5)

# Triangle budget
TRI_MIN = 350
TRI_MAX = 650

# Exact Three.js placements inside the culm-free NW grove clearing
CRIB_CENTER_THREE: tuple[float, float, float] = (-15.08, 0.0, -4.95)
RACK_CENTER_THREE: tuple[float, float, float] = (-14.12, 0.0, -5.20)
RACK_YAW_DEG: float = 48.0  # Front (-ly_local) faces SE toward trail & open glade
BUCKET_CENTER_THREE: tuple[float, float, float] = (-14.48, 0.0, -4.83)
BUCKET_YAW_DEG: float = 22.0

# Canonical metric UV tile rates matching build_japan_landmarks.py
_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Bamboo_Stalk": 0.70,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Gold_Brass": 1.00,
}

# Lean Principled BSDF fallback specs (Coat=0, Sheen=0, Specular=0.5, zero COLOR_0)
_FALLBACK_MAT_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Bamboo_Stalk": ("#5c7e42", 0.48, 0.00),
    "Mat_JP_Cedar_Timber": ("#8f6743", 0.66, 0.00),
    "Mat_JP_Cedar_Dark_Tex": ("#3c2f26", 0.66, 0.00),
    "Mat_JP_Moss_Ground": ("#436034", 0.90, 0.00),
    "Mat_JP_Vermilion_Lacquer": ("#b82e1f", 0.40, 0.04),
    "Mat_JP_Granite_Stone": ("#7d807e", 0.78, 0.02),
    "Mat_JP_Granite_Dark": ("#45494e", 0.78, 0.02),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
}

# Clean single-plank UV bands inside Japan_Cedar_Albedo.png (6 vertical planks along U)
_CEDAR_PLANK_BANDS: tuple[tuple[float, float], ...] = (
    (0.035, 0.135),
    (0.200, 0.305),
    (0.365, 0.470),
    (0.535, 0.640),
    (0.700, 0.805),
)

_DEFAULT_LAYOUT_PATH = Path(__file__).resolve().parent.parent / "japan_layout.json"


# ---------------------------------------------------------------------------
# Coordinate, Ground & Material Helpers
# ---------------------------------------------------------------------------


def t2b(x: float, y: float, z: float) -> tuple[float, float, float]:
    """Convert canonical Three.js (x, y, z) -> Blender (x, -z, y)."""
    return (float(x), -float(z), float(y))


def t2b_vec(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) -> Blender Vector."""
    return Vector((float(x), -float(z), float(y)))


def b2t(co: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) -> canonical Three.js (x, z, -y)."""
    return (float(co[0]), float(co[2]), -float(co[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_str: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_str.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        float(alpha),
    )


def _eval_ground_y_three(x: float, z: float) -> float:
    """Match build_japan_terrain.py mossy ground elevation inside NW bamboo grove."""
    if abs(x) < 8.8 and abs(z) < 8.3:
        return 0.0
    if -15.8 <= x <= -9.4 and -13.6 <= z <= -8.0:
        return 0.0
    # Smooth deterministic low moss contour (~+0.004..+0.009m in X[-16..-13], Z[-6..-4])
    n1 = math.sin(x * 0.638 + 14.69) * math.cos(z * 0.682 - 10.17) * math.sin(0.688)
    n2 = math.sin((x + z) * 1.034 - 0.14 + 23.73) * 0.58
    n3 = math.cos((z - 0.4) * 1.386 + x * 0.902 - 19.21) * 0.36
    base = 0.006 + 0.002 * ((n1 + n2 + n3) / 1.94)
    return max(0.0, min(0.012, base))


def _resolve_material(name: str, passed_mats: dict[str, Any] | None) -> bpy.types.Material:
    """Reuse canonical Mat_JP_* material or create a lean Principled BSDF fallback."""
    if isinstance(passed_mats, dict):
        mat = passed_mats.get(name)
        if mat is not None:
            return mat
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
    out.location = (300, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (20, 0)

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


def _resolve_materials(passed_mats: dict[str, Any] | None) -> dict[str, bpy.types.Material]:
    return {name: _resolve_material(name, passed_mats) for name in _FALLBACK_MAT_SPECS}


def _resolve_group(groups: dict[str, Any], name: str = "Japan_Static") -> bpy.types.Object:
    grp = groups.get(name) if isinstance(groups, dict) else None
    if grp is None:
        grp = bpy.data.objects.get(name)
    if grp is None:
        grp = bpy.data.objects.new(name, None)
        grp.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(grp)
        if isinstance(groups, dict):
            groups[name] = grp
    return grp


# ---------------------------------------------------------------------------
# BMesh Watertight Primitives & Clean Metric UV Helpers
# ---------------------------------------------------------------------------


def _ensure_uv_layers(bm: bmesh.types.BMesh):
    uv_layer = bm.loops.layers.uv.get("UVMap")
    if uv_layer is None:
        uv_layer = bm.loops.layers.uv.new("UVMap")
    tag_layer = bm.faces.layers.int.get("explicit_uv")
    if tag_layer is None:
        tag_layer = bm.faces.layers.int.new("explicit_uv")
    return uv_layer, tag_layer


def _tag_bamboo_faces_uv(
    bm: bmesh.types.BMesh,
    faces: Sequence[bmesh.types.BMFace],
    axis_origin: Vector,
    axis_dir: Vector,
    *,
    col_index: int = 2,
    v_scale: float = 0.65,
    v_clamp_range: tuple[float, float] | None = None,
) -> None:
    """Map elongated bamboo stakes, handles, rings or bristle heads onto ONE culm column."""
    uv_layer, tag_layer = _ensure_uv_layers(bm)
    col = col_index % 14
    u_base = (col + 0.14) / 14.0
    u_span = 0.72 / 14.0
    ax = axis_dir.normalized()
    ref = Vector((1.0, 0.0, 0.0)) if abs(ax.x) < 0.85 else Vector((0.0, 1.0, 0.0))
    u_ax = ax.cross(ref).normalized()
    v_ax = ax.cross(u_ax).normalized()

    pts_v = [((lp.vert.co - axis_origin).dot(ax)) for f in faces for lp in f.loops]
    v_min = min(pts_v) if pts_v else 0.0
    v_span = max((max(pts_v) - v_min) if pts_v else 1.0, 1e-4)

    for f in faces:
        f[tag_layer] = 1
        for lp in f.loops:
            rel = lp.vert.co - axis_origin
            ang = math.atan2(rel.dot(v_ax), rel.dot(u_ax))
            t = abs(((ang / math.pi) + 1.0) % 2.0 - 1.0)
            if v_clamp_range is not None:
                vn = (rel.dot(ax) - v_min) / v_span
                v = v_clamp_range[0] + vn * (v_clamp_range[1] - v_clamp_range[0])
            else:
                v = rel.dot(ax) * v_scale
            lp[uv_layer].uv = (u_base + t * u_span, v)


def _tag_cedar_grain_uv(
    bm: bmesh.types.BMesh,
    faces: Sequence[bmesh.types.BMFace],
    axis_origin: Vector,
    grain_dir: Vector,
    *,
    plank_idx: int = 2,
    v_scale: float = 0.75,
) -> None:
    """Align timber wood grain cleanly along `grain_dir` inside one plank strip of Japan_Cedar_Albedo."""
    uv_layer, tag_layer = _ensure_uv_layers(bm)
    u0, u1 = _CEDAR_PLANK_BANDS[plank_idx % len(_CEDAR_PLANK_BANDS)]
    u_mid = 0.5 * (u0 + u1)
    u_half = 0.45 * (u1 - u0)
    g_ax = grain_dir.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(g_ax.z) < 0.85 else Vector((1.0, 0.0, 0.0))
    lat_a = g_ax.cross(ref).normalized()
    lat_b = g_ax.cross(lat_a).normalized()

    for f in faces:
        f[tag_layer] = 1
        for lp in f.loops:
            rel = lp.vert.co - axis_origin
            proj_lat = rel.dot(lat_a) + 0.5 * rel.dot(lat_b)
            u = u_mid + max(-1.0, min(1.0, proj_lat * 2.5)) * u_half
            v = rel.dot(g_ax) * v_scale
            lp[uv_layer].uv = (u, v)


def _add_tapered_prism(
    bm: bmesh.types.BMesh,
    p0: Vector,
    p1: Vector,
    r0: float,
    r1: float,
    *,
    sides: int = 4,
    roll_rad: float = 0.0,
    scale_ab: tuple[float, float] = (1.0, 1.0),
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Build a closed manifold tapered prism between `p0` and `p1` (2 end caps + sides)."""
    delta = p1 - p0
    if delta.length < 1e-5:
        return []
    ax = delta.normalized()
    ref = Vector((0.0, 1.0, 0.0)) if abs(ax.y) < 0.85 else Vector((1.0, 0.0, 0.0))
    u_ax = ref.cross(ax).normalized()
    v_ax = ax.cross(u_ax).normalized()

    sx, sy = float(scale_ab[0]), float(scale_ab[1])
    ring0: list[bmesh.types.BMVert] = []
    ring1: list[bmesh.types.BMVert] = []
    for k in range(sides):
        ang = roll_rad + math.tau * k / sides
        ca, sa = math.cos(ang) * sx, math.sin(ang) * sy
        d_vec = u_ax * ca + v_ax * sa
        ring0.append(bm.verts.new(p0 + d_vec * r0))
        ring1.append(bm.verts.new(p1 + d_vec * r1))

    faces: list[bmesh.types.BMFace] = []
    for k in range(sides):
        kn = (k + 1) % sides
        f = bm.faces.new((ring0[k], ring0[kn], ring1[kn], ring1[k]))
        f.material_index = mat_idx
        f.smooth = smooth
        faces.append(f)

    for cap_verts in (list(reversed(ring0)), list(ring1)):
        fc = bm.faces.new(cap_verts)
        fc.material_index = mat_idx
        fc.smooth = False
        faces.append(fc)

    return faces


def _add_closed_band_ring(
    bm: bmesh.types.BMesh,
    center: Vector,
    r_inner: float,
    r_outer: float,
    half_h: float,
    *,
    segments: int = 6,
    rot_z: float = 0.0,
    mat_idx: int = 0,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Build a closed watertight polygonal lashing ring with a 3-vertex bevelled cross-section."""
    uv_layer, tag_layer = _ensure_uv_layers(bm)
    # 3-vertex cross section per angular station: inner mid, outer top, outer bottom
    stations: list[tuple[bmesh.types.BMVert, bmesh.types.BMVert, bmesh.types.BMVert]] = []
    for s in range(segments):
        ang = rot_z + math.tau * s / segments
        ca, sa = math.cos(ang), math.sin(ang)
        v_in = bm.verts.new(center + Vector((ca * r_inner, sa * r_inner, 0.0)))
        v_top = bm.verts.new(center + Vector((ca * r_outer, sa * r_outer, half_h)))
        v_bot = bm.verts.new(center + Vector((ca * r_outer, sa * r_outer, -half_h)))
        stations.append((v_in, v_top, v_bot))

    faces: list[bmesh.types.BMFace] = []
    u_base = (10 + 0.14) / 14.0
    u_span = 0.72 / 14.0
    for s in range(segments):
        sn = (s + 1) % segments
        in0, top0, bot0 = stations[s]
        in1, top1, bot1 = stations[sn]
        v0 = (s / segments) * (math.tau * r_outer * 0.65)
        v1 = ((s + 1) / segments) * (math.tau * r_outer * 0.65)
        for quad_verts, u_pair in (
            ((bot0, bot1, top1, top0), (u_base, u_base + u_span)),
            ((top0, top1, in1, in0), (u_base + 0.25 * u_span, u_base + 0.75 * u_span)),
            ((in0, in1, bot1, bot0), (u_base + 0.25 * u_span, u_base + 0.75 * u_span)),
        ):
            f = bm.faces.new(quad_verts)
            f.material_index = mat_idx
            f.smooth = smooth
            f[tag_layer] = 1
            ua, ub = u_pair
            for lp, uv_pt in zip(f.loops, ((ua, v0), (ua, v1), (ub, v1), (ub, v0))):
                lp[uv_layer].uv = uv_pt
            faces.append(f)

    return faces


def _apply_world_box_uv_untagged(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
) -> None:
    """Apply world-space metric box UVs to faces not explicitly UV-tagged."""
    uv_layer, tag_layer = _ensure_uv_layers(bm)
    rates = [
        _PBR_UV_SCALE.get(m.name if m is not None else "", 0.70)
        for m in materials
    ]
    bm.normal_update()
    for f in bm.faces:
        if f[tag_layer] == 1:
            continue
        rate = rates[f.material_index] if 0 <= f.material_index < len(rates) else 0.70
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for lp in f.loops:
            co = lp.vert.co
            if nz >= nx and nz >= ny:
                lp[uv_layer].uv = (co.x * rate, co.y * rate)
            elif nx >= ny:
                lp[uv_layer].uv = (co.y * rate, co.z * rate)
            else:
                lp[uv_layer].uv = (co.x * rate, co.z * rate)


def _finalize_merged_mesh(
    name: str,
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
) -> bpy.types.Object:
    """Fix per-component outward normals, assign metric UVs, and create mesh object."""
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    # Guarantee strictly positive outward normals per closed connected shell
    visited: set[int] = set()
    for f in bm.faces:
        if f.index in visited:
            continue
        comp: list[bmesh.types.BMFace] = []
        stack = [f]
        visited.add(f.index)
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited:
                        visited.add(nf.index)
                        stack.append(nf)
        bmesh.ops.recalc_face_normals(bm, faces=comp)
        bm.normal_update()
        # Signed volume check on connected shell
        vol = 0.0
        for face in comp:
            vs = [v.co for v in face.verts]
            v0 = vs[0]
            for i in range(1, len(vs) - 1):
                vol += v0.dot(vs[i].cross(vs[i + 1])) / 6.0
        if vol < -1e-9:
            bmesh.ops.reverse_faces(bm, faces=comp)
            bm.normal_update()

    _apply_world_box_uv_untagged(bm, materials)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for m in materials:
        mesh.materials.append(m)
    if len(mesh.uv_layers) > 0:
        mesh.uv_layers[0].name = "UVMap"
        mesh.uv_layers[0].active_render = True
        mesh.uv_layers.active = mesh.uv_layers[0]
    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    scene_col = bpy.context.scene.collection
    if obj.name not in scene_col.objects:
        scene_col.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# Component 1: Cylindrical Slatted Bamboo Leaf-Compost Crib (`W2_14_Compost_Crib`)
# ---------------------------------------------------------------------------


def _build_compost_crib(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build cylindrical slatted vertical bamboo compost crib w/ layered autumn leaf & moss mound."""
    cx, _, cz = CRIB_CENTER_THREE
    gy = _eval_ground_y_three(cx, cz)
    org = t2b_vec(cx, gy, cz)

    bm = bmesh.new()
    _ensure_uv_layers(bm)
    # 0=Bamboo_Stalk, 1=Cedar_Dark_Tex, 2=Vermilion_Lacquer, 3=Moss_Ground, 4=Cedar_Timber
    mats = [
        m["Mat_JP_Bamboo_Stalk"],
        m["Mat_JP_Cedar_Dark_Tex"],
        m["Mat_JP_Vermilion_Lacquer"],
        m["Mat_JP_Moss_Ground"],
        m["Mat_JP_Cedar_Timber"],
    ]

    crib_r = 0.262
    n_stakes = 7

    # 1. Seven vertical slatted bamboo stakes driven into mossy ground (7 x 12 = 84 tris)
    for k in range(n_stakes):
        ang = math.tau * k / n_stakes + 0.18
        ca, sa = math.cos(ang), math.sin(ang)
        h_var = 0.45 + 0.055 * ((k * 37) % 5) / 4.0
        flare = 0.016
        p0 = org + Vector((ca * crib_r, sa * crib_r, -0.025))
        p1 = org + Vector((ca * (crib_r + flare), sa * (crib_r + flare), h_var))
        s_faces = _add_tapered_prism(
            bm,
            p0,
            p1,
            0.020,
            0.018,
            sides=4,
            roll_rad=ang + math.pi * 0.25,
            scale_ab=(1.15, 0.82),
            mat_idx=0,
            smooth=False,
        )
        _tag_bamboo_faces_uv(bm, s_faces, p0, p1 - p0, col_index=3 if k % 2 == 0 else 4, v_scale=0.70)

    # 2. Two horizontal woven bamboo lashing rings binding the crib (2 x 42 = 84 tris)
    for ring_z, r_off in ((0.145, 0.016), (0.350, 0.023)):
        _add_closed_band_ring(
            bm,
            org + Vector((0.0, 0.0, ring_z)),
            r_inner=crib_r + r_off - 0.004,
            r_outer=crib_r + r_off + 0.011,
            half_h=0.012,
            segments=n_stakes,
            rot_z=0.18,
            mat_idx=0,
            smooth=False,
        )

    # 3. Dark hemp lashing knot collar on front-facing stake (8 tris)
    ang_knot = math.tau * 6 / n_stakes + 0.18
    ca_k, sa_k = math.cos(ang_knot), math.sin(ang_knot)
    kp = org + Vector((ca_k * (crib_r + 0.018), sa_k * (crib_r + 0.018), 0.350))
    tang_k = Vector((-sa_k, ca_k, 0.0))
    _add_tapered_prism(
        bm,
        kp - tang_k * 0.025,
        kp + tang_k * 0.025,
        0.017,
        0.017,
        sides=3,
        roll_rad=0.4,
        mat_idx=1,
        smooth=False,
    )

    # 4. 3-tier layered humus / amber dry-leaf / velvet moss mound inside (38 tris)
    # Natural earthy layering visible through stake gaps: dark humus -> golden-brown leaf litter -> moss crown
    m_sides = 5
    tier_specs = (
        (-0.022, 0.232, 0.0),   # bottom base embedded in ground
        (0.185, 0.228, 0.02),   # dark compost humus layer (Cedar_Dark_Tex)
        (0.295, 0.212, 0.03),   # amber-ochre autumn leaf litter layer (Cedar_Timber)
        (0.365, 0.158, 0.05),   # top velvet moss dome shoulder (Moss_Ground)
    )
    rings: list[list[bmesh.types.BMVert]] = []
    for ti, (tz, tr, wob) in enumerate(tier_specs):
        ring: list[bmesh.types.BMVert] = []
        for s in range(m_sides):
            ang = math.tau * s / m_sides + 0.27 + ti * 0.14
            rad_j = tr * (1.0 + wob * math.sin(s * 2.3 + ti))
            ring.append(bm.verts.new(org + Vector((math.cos(ang) * rad_j, math.sin(ang) * rad_j, tz))))
        rings.append(ring)
    v_apex = bm.verts.new(org + Vector((0.02, -0.01, 0.425)))

    # Bottom cap (Cedar_Dark_Tex humus)
    f_bot = bm.faces.new(list(reversed(rings[0])))
    f_bot.material_index = 1

    # Side layers: tier 0->1 (humus=1), tier 1->2 (dried amber leaves=4 -> reuse cedar_timber? Wait!)
    # Use Cedar_Dark_Tex (1) for humus, Vermilion_Lacquer (2) thin band? Wait: add Cedar_Timber to crib mats!
    tier_mats = (1, 4, 3)
    for ti, mat_i in enumerate(tier_mats):
        r_lo, r_hi = rings[ti], rings[ti + 1]
        for s in range(m_sides):
            sn = (s + 1) % m_sides
            f = bm.faces.new((r_lo[s], r_lo[sn], r_hi[sn], r_hi[s]))
            f.material_index = mat_i
            f.smooth = ti == 2

    # Mossy apex cap
    for s in range(m_sides):
        sn = (s + 1) % m_sides
        f = bm.faces.new((rings[-1][s], rings[-1][sn], v_apex))
        f.material_index = 3
        f.smooth = True

    # 5. Two small sculpted crimson autumn Momiji leaf clusters nestled atop mound (2 x 8 = 16 tris)
    leaf_clusters = (
        ((-0.075, -0.030, 0.365), (0.045, 0.025, 0.415), 0.35),
        ((0.025, 0.065, 0.370), (0.115, -0.035, 0.410), -0.45),
    )
    for lb, lt, r_ang in leaf_clusters:
        _add_tapered_prism(
            bm,
            org + Vector(lb),
            org + Vector(lt),
            0.034,
            0.008,
            sides=3,
            roll_rad=r_ang,
            scale_ab=(1.35, 0.32),
            mat_idx=2,
            smooth=False,
        )

    return _finalize_merged_mesh("W2_14_Compost_Crib", bm, mats, parent)


# ---------------------------------------------------------------------------
# Component 2: Cedar Tool Rack, 2 Takeboki Brooms, Karesansui Rake & Bucket
# ---------------------------------------------------------------------------


def _build_rack_tools_and_bucket(
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build cedar tool rack w/ 2 Takeboki brooms, Karesansui rake, paver stone & coopered bucket."""
    bm = bmesh.new()
    _ensure_uv_layers(bm)
    # 0=Cedar_Timber, 1=Cedar_Dark_Tex, 2=Bamboo_Stalk, 3=Vermilion_Lacquer,
    # 4=Granite_Stone, 5=Granite_Dark, 6=Gold_Brass
    mats = [
        m["Mat_JP_Cedar_Timber"],
        m["Mat_JP_Cedar_Dark_Tex"],
        m["Mat_JP_Bamboo_Stalk"],
        m["Mat_JP_Vermilion_Lacquer"],
        m["Mat_JP_Granite_Stone"],
        m["Mat_JP_Granite_Dark"],
        m["Mat_JP_Gold_Brass"],
    ]

    # --- A. Cedar Gardener Leaning Rack (`W2_14_Tool_Rack_Bucket`) ---
    rx, _, rz = RACK_CENTER_THREE
    r_gy = _eval_ground_y_three(rx, rz)
    r_org = t2b_vec(rx, r_gy, rz)
    r_rot = Matrix.Rotation(math.radians(RACK_YAW_DEG), 3, "Z")

    def _rk(lx: float, ly: float, lz: float) -> Vector:
        return r_org + (r_rot @ Vector((lx, ly, lz)))

    # 1. Twin front slanted cedar uprights (2 x 12 = 24 tris)
    for sx_i, lx in enumerate((-0.22, 0.22)):
        p0 = _rk(lx, -0.055, -0.025)
        p1 = _rk(lx, 0.055, 0.890)
        f_up = _add_tapered_prism(bm, p0, p1, 0.019, 0.017, sides=4, roll_rad=math.pi * 0.25, mat_idx=0)
        _tag_cedar_grain_uv(bm, f_up, p0, p1 - p0, plank_idx=1 + sx_i)

    # 2. Twin rear A-frame brace legs (2 x 12 = 24 tris)
    for sx_i, lx in enumerate((-0.22, 0.22)):
        p0 = _rk(lx, 0.195, -0.025)
        p1 = _rk(lx, 0.052, 0.855)
        f_leg = _add_tapered_prism(bm, p0, p1, 0.017, 0.015, sides=4, roll_rad=math.pi * 0.25, mat_idx=1)
        _tag_cedar_grain_uv(bm, f_leg, p0, p1 - p0, plank_idx=3 + sx_i)

    # 3. Lower skid tie bar (12 tris) & upper tool-rest crossbar (12 tris)
    skid_a, skid_b = _rk(-0.245, -0.038, 0.032), _rk(0.245, -0.038, 0.032)
    f_skid = _add_tapered_prism(bm, skid_a, skid_b, 0.015, 0.015, sides=4, roll_rad=math.pi * 0.25, mat_idx=1)
    _tag_cedar_grain_uv(bm, f_skid, skid_a, skid_b - skid_a, plank_idx=4)

    # At lz=0.855, front upright center is ly=+0.0507 -> front face is ly=+0.034.
    # Crossbar sits cleanly flush on the front face at ly=+0.017, lz=0.855!
    bar_a, bar_b = _rk(-0.275, 0.017, 0.855), _rk(0.275, 0.017, 0.855)
    f_bar = _add_tapered_prism(bm, bar_a, bar_b, 0.017, 0.017, sides=4, roll_rad=math.pi * 0.25, mat_idx=0)
    _tag_cedar_grain_uv(bm, f_bar, bar_a, bar_b - bar_a, plank_idx=2)

    # 4. Twin brass divider pegs projecting forward from crossbar (2 x 8 = 16 tris)
    for px in (-0.035, 0.115):
        peg_a = _rk(px, 0.004, 0.855)
        peg_b = _rk(px, -0.048, 0.865)
        _add_tapered_prism(bm, peg_a, peg_b, 0.008, 0.006, sides=3, roll_rad=0.5, mat_idx=6)

    # --- B. 2 Kyoto Takeboki Bamboo Brooms (`Takebōki`) (2 x 44 = 88 tris) ---
    broom_specs = (
        # (lx_bot, ly_bot, lx_top, length, cuff_mat_idx, col_handle, fan_yaw_deg)
        (-0.145, -0.135, -0.140, 1.24, 3, 2, -6.0),  # Left taller Takeboki w/ vermilion lacquer cord cuff
        (0.038, -0.125, 0.025, 1.15, 1, 3, 8.0),     # Center Takeboki w/ dark hemp cord cuff
    )
    for b_idx, (bx0, by0, bx_top, b_len, cuff_mat, h_col, fan_yaw) in enumerate(broom_specs):
        p_bot = _rk(bx0, by0, 0.002)
        # Touch front face of upper crossbar (ly_bar_front = 0.017 - 0.015 = +0.002 -> center at -0.010)
        p_rail = _rk(bx_top, -0.010, 0.855)
        b_dir = (p_rail - p_bot).normalized()
        p_head_top = p_bot + b_dir * 0.345
        p_handle_start = p_bot + b_dir * 0.335
        p_handle_end = p_bot + b_dir * b_len

        # Bamboo handle (3-sided smooth stalk = 8 tris)
        f_h = _add_tapered_prism(
            bm, p_handle_start, p_handle_end, 0.012, 0.010, sides=3, roll_rad=0.2 + b_idx, mat_idx=2, smooth=True
        )
        _tag_bamboo_faces_uv(bm, f_h, p_handle_start, b_dir, col_index=h_col, v_scale=0.65)

        # Bound twine / lacquer collar (3-sided tapered cuff = 8 tris)
        cuff_a = p_bot + b_dir * 0.300
        cuff_b = p_bot + b_dir * 0.375
        _add_tapered_prism(
            bm,
            cuff_a,
            cuff_b,
            0.027,
            0.017,
            sides=3,
            roll_rad=0.52,
            scale_ab=(1.35, 0.85),
            mat_idx=cuff_mat,
        )

        # Fanned overlapping 3-tuft bamboo-twig Takeboki broom head (3 x 8 = 24 tris)
        # Tight spread (+/-0.036m) with wide flattened fan blades so tufts merge into one crisp sweep
        fan_rot = Matrix.Rotation(math.radians(fan_yaw), 3, "Z") @ r_rot
        fan_lat = (fan_rot @ Vector((1.0, 0.0, 0.0))).normalized()
        for tuft_dir in (-1.0, 0.0, 1.0):
            spread = tuft_dir * 0.036
            t_bot = p_bot + fan_lat * spread + Vector((0.0, 0.0, 0.001 if tuft_dir == 0 else 0.008))
            t_top = p_bot + b_dir * 0.332 + fan_lat * (tuft_dir * 0.004)
            r_tip = 0.026 if tuft_dir == 0 else 0.021
            f_tuft = _add_tapered_prism(
                bm,
                t_bot,
                t_top,
                r_tip,
                0.007,
                sides=3,
                roll_rad=0.52,
                scale_ab=(1.85, 0.36),
                mat_idx=2,
                smooth=False,
            )
            # Sample clean node-free golden bamboo internode band [0.14..0.35] so bristles look uniform!
            _tag_bamboo_faces_uv(
                bm,
                f_tuft,
                t_bot,
                t_top - t_bot,
                col_index=10,
                v_clamp_range=(0.14, 0.35),
            )

    # --- C. 1 Karesansui Wooden Gravel Rake (`Kumade`) (52 tris) ---
    # Resting handle-down in Slot 3 with 4 carved wooden teeth hooked clearly above the crossbar!
    rk_bot = _rk(0.185, -0.125, -0.004)
    rk_rail = _rk(0.180, -0.010, 0.855)
    rk_dir = (rk_rail - rk_bot).normalized()
    rk_top = rk_bot + rk_dir * 1.085

    f_rk_h = _add_tapered_prism(bm, rk_bot, rk_top, 0.012, 0.011, sides=3, roll_rad=0.1, mat_idx=0, smooth=True)
    _tag_cedar_grain_uv(bm, f_rk_h, rk_bot, rk_dir, plank_idx=0)

    # Horizontal rake crossbar head centered cleanly on handle top (`width = 0.24m`)
    head_lat = (r_rot @ Vector((1.0, 0.0, 0.0))).normalized()
    head_fwd = (r_rot @ Vector((0.0, -1.0, 0.0))).normalized()
    head_a = rk_top - head_lat * 0.120
    head_b = rk_top + head_lat * 0.120
    f_rk_bar = _add_tapered_prism(bm, head_a, head_b, 0.017, 0.017, sides=4, roll_rad=math.pi * 0.25, mat_idx=1)
    _tag_cedar_grain_uv(bm, f_rk_bar, head_a, head_b - head_a, plank_idx=3)

    # 4 carved triangular Karesansui gravel-combing wooden teeth projecting forward & down (4 x 8 = 32 tris)
    tooth_dir = (head_fwd * 0.45 + Vector((0.0, 0.0, -0.89))).normalized()
    for ti in (-1.5, -0.5, 0.5, 1.5):
        t_root = rk_top + head_lat * (ti * 0.060) + head_fwd * 0.008
        t_tip = t_root + tooth_dir * 0.070
        f_tooth = _add_tapered_prism(
            bm, t_root, t_tip, 0.011, 0.003, sides=3, roll_rad=0.0, scale_ab=(0.80, 1.25), mat_idx=0
        )
        _tag_cedar_grain_uv(bm, f_tooth, t_root, tooth_dir, plank_idx=2)

    # --- D. Flat Granite Paver Stone + 7-Sided Coopered Bucket w/ Twin Iron Hoops & Handle ---
    bx, _, bz = BUCKET_CENTER_THREE
    b_gy = _eval_ground_y_three(bx, bz)
    b_org = t2b_vec(bx, b_gy, bz)
    b_rot_z = math.radians(BUCKET_YAW_DEG)

    # 1. Flat chamfered 5-sided natural granite paver stone grounded into moss (16 tris)
    paver_bot = b_org + Vector((0.0, 0.0, -0.022))
    paver_top = b_org + Vector((0.0, 0.0, 0.036))
    _add_tapered_prism(
        bm,
        paver_bot,
        paver_top,
        0.198,
        0.180,
        sides=5,
        roll_rad=b_rot_z + 0.3,
        scale_ab=(1.08, 0.94),
        mat_idx=4,
    )

    # 2. 7-sided hollow coopered cedar bucket seated flush on paver top (`z = 0.036m`) (136 tris)
    bkt_base_z = 0.036
    bkt_sides = 7
    # Profile: (radius, z_rel, mat_idx_to_next)
    # Two integrated proud bevelled dark-iron cooperage hoops (`mat_idx = 5`) at z=0.042..0.064 & z=0.158..0.180
    prof = (
        (0.098, 0.000, 0),  # 0: outer base -> lower cedar wall
        (0.104, 0.040, 5),  # 1: lower iron hoop bottom seam -> hoop ridge
        (0.111, 0.052, 5),  # 2: lower iron hoop ridge -> top seam
        (0.107, 0.064, 0),  # 3: lower hoop top seam -> mid cedar stave wall
        (0.118, 0.154, 5),  # 4: upper iron hoop bottom seam -> hoop ridge
        (0.125, 0.166, 5),  # 5: upper iron hoop ridge -> top seam
        (0.121, 0.178, 0),  # 6: upper hoop top seam -> upper cedar rim outer
        (0.126, 0.220, 0),  # 7: outer rim top -> inner rim top
        (0.111, 0.220, 0),  # 8: inner rim top -> recessed bucket floor
        (0.090, 0.032, 0),  # 9: inner cavity bottom
    )
    bkt_rings: list[list[bmesh.types.BMVert]] = []
    for rad, zr, _ in prof:
        ring: list[bmesh.types.BMVert] = []
        for s in range(bkt_sides):
            ang = b_rot_z + math.tau * s / bkt_sides
            ring.append(bm.verts.new(b_org + Vector((math.cos(ang) * rad, math.sin(ang) * rad, bkt_base_z + zr))))
        bkt_rings.append(ring)

    # Outer bottom cap (cedar)
    f_bkt_bot = bm.faces.new(list(reversed(bkt_rings[0])))
    f_bkt_bot.material_index = 0
    _tag_cedar_grain_uv(bm, [f_bkt_bot], b_org, Vector((1.0, 0.0, 0.0)), plank_idx=2)

    # Lathe side strips with stave-aligned cedar grain & clean iron hoop material
    for ri in range(len(prof) - 1):
        r0, r1 = bkt_rings[ri], bkt_rings[ri + 1]
        mat_band = prof[ri][2]
        band_faces: list[bmesh.types.BMFace] = []
        for s in range(bkt_sides):
            sn = (s + 1) % bkt_sides
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_band
            f.smooth = True
            band_faces.append(f)
        if mat_band == 0:
            _tag_cedar_grain_uv(bm, band_faces, b_org, Vector((0.0, 0.0, 1.0)), plank_idx=1)

    # Inner floor cap (cedar)
    f_bkt_in = bm.faces.new(bkt_rings[-1])
    f_bkt_in.material_index = 0
    _tag_cedar_grain_uv(bm, [f_bkt_in], b_org, Vector((1.0, 0.0, 0.0)), plank_idx=2)

    # 3. Twin brass bail ear lugs (2 x 8 = 16 tris) + 3-segment arched forged-iron handle (20 tris)
    lug_ang = b_rot_z + math.radians(15.0)
    lug_dir = Vector((math.cos(lug_ang), math.sin(lug_ang), 0.0))
    bail_tilt = Vector((-math.sin(lug_ang), math.cos(lug_ang), 0.0))
    lug_anchors: list[Vector] = []
    for side in (-1.0, 1.0):
        l_base = b_org + lug_dir * (side * 0.121) + Vector((0.0, 0.0, bkt_base_z + 0.195))
        l_top = b_org + lug_dir * (side * 0.124) + Vector((0.0, 0.0, bkt_base_z + 0.242))
        _add_tapered_prism(bm, l_base, l_top, 0.011, 0.009, sides=3, roll_rad=lug_ang, mat_idx=6)
        lug_anchors.append(l_top - Vector((0.0, 0.0, 0.006)))

    # 4-segment smoothly arched forged-iron carrying handle resting at a natural 42-deg tilt (26 tris)
    tilt_rad = math.radians(42.0)
    arch_axis = (Vector((0.0, 0.0, math.cos(tilt_rad))) + bail_tilt * math.sin(tilt_rad)).normalized()
    arch_center = b_org + Vector((0.0, 0.0, bkt_base_z + 0.236))
    arch_pts = (
        lug_anchors[0],
        arch_center - lug_dir * 0.105 + arch_axis * 0.068,
        arch_center + arch_axis * 0.112,
        arch_center + lug_dir * 0.105 + arch_axis * 0.068,
        lug_anchors[1],
    )
    h_rings: list[list[bmesh.types.BMVert]] = []
    for ai, ap in enumerate(arch_pts):
        if ai == 0:
            tan = (arch_pts[1] - arch_pts[0]).normalized()
        elif ai == len(arch_pts) - 1:
            tan = (arch_pts[-1] - arch_pts[-2]).normalized()
        else:
            tan = (arch_pts[ai + 1] - arch_pts[ai - 1]).normalized()
        s_ax = tan.cross(bail_tilt)
        s_ax = s_ax.normalized() if s_ax.length > 1e-4 else lug_dir
        u_ax = s_ax.cross(tan).normalized()
        h_rings.append([
            bm.verts.new(ap + (s_ax * math.cos(math.tau * s / 3.0) + u_ax * math.sin(math.tau * s / 3.0)) * 0.0055)
            for s in range(3)
        ])
    for ai in range(len(h_rings) - 1):
        r0, r1 = h_rings[ai], h_rings[ai + 1]
        for s in range(3):
            sn = (s + 1) % 3
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = 5
            f.smooth = True
    for cap_v in (list(reversed(h_rings[0])), list(h_rings[-1])):
        fc = bm.faces.new(cap_v)
        fc.material_index = 5

    return _finalize_merged_mesh("W2_14_Tool_Rack_Bucket", bm, mats, parent)


# ---------------------------------------------------------------------------
# Public Wave 2 Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> dict[str, Any]:
    """Build Wave 2 Pack 14: Arashiyama Bamboo Grove Gardener Nook (`W2_14_*`).

    Returns:
        {"module": "w2_14_gardener_nook", "objects": [...], "triangles": total_tris, "materials": [...]}
    """
    del layout
    parent = _resolve_group(groups, "Japan_Static")
    resolved_mats = _resolve_materials(mats)

    objs = [
        _build_compost_crib(parent, resolved_mats),
        _build_rack_tools_and_bucket(parent, resolved_mats),
    ]

    total_tris = sum(
        sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        for obj in objs
        if obj.type == "MESH" and obj.data is not None
    )
    used_mats = sorted({
        m.name
        for obj in objs
        if obj.data is not None
        for m in obj.data.materials
        if m is not None
    })

    return {
        "module": MODULE_NAME,
        "objects": objs,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Test (`blender --background --factory-startup`)
# ---------------------------------------------------------------------------


def _verify_standalone() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    japan_static = bpy.data.objects.new("Japan_Static", None)
    japan_static.empty_display_type = "PLAIN_AXES"
    scene.collection.objects.link(japan_static)
    groups = {"Japan_Static": japan_static}

    layout: dict[str, Any] = {}
    if _DEFAULT_LAYOUT_PATH.is_file():
        layout = json.loads(_DEFAULT_LAYOUT_PATH.read_text(encoding="utf-8"))

    res = build_detail(layout, groups, None)
    bpy.context.view_layer.update()

    assert res["module"] == MODULE_NAME, f"Bad module name: {res['module']}"
    objs = res["objects"]
    assert 1 <= len(objs) <= 2, f"Expected 1-2 merged meshes, got {len(objs)}"

    total_tris = 0
    th_min = [1e9, 1e9, 1e9]
    th_max = [-1e9, -1e9, -1e9]

    for obj in objs:
        assert obj.type == "MESH" and obj.data is not None
        assert obj.name.startswith("W2_14_"), f"Invalid name: {obj.name}"
        assert obj.parent == japan_static, f"{obj.name} not under Japan_Static"
        mesh = obj.data
        tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
        total_tris += tris

        # UVMap & zero COLOR_0
        assert "UVMap" in mesh.uv_layers, f"{obj.name} missing UVMap"
        assert len(mesh.color_attributes) == 0, f"{obj.name} has forbidden COLOR_0"
        uv_data = mesh.uv_layers["UVMap"].data
        for uv_item in uv_data:
            assert math.isfinite(uv_item.uv.x) and math.isfinite(uv_item.uv.y), f"{obj.name} non-finite UV"
        u_vals = [uv_item.uv.x for uv_item in uv_data]
        assert (max(u_vals) - min(u_vals)) > 0.01, f"{obj.name} degenerate UVMap"

        # Materials contract
        for m in mesh.materials:
            assert m is not None and m.name in _FALLBACK_MAT_SPECS, f"Disallowed material: {m}"
            for n in m.node_tree.nodes:
                if n.type == "BSDF_PRINCIPLED":
                    assert abs(float(n.inputs["Coat Weight"].default_value)) < 1e-5
                    assert abs(float(n.inputs["Sheen Weight"].default_value)) < 1e-5
                    assert abs(float(n.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-5

        # Watertight manifold & outward normals (positive signed volume, non-zero face normals)
        bm_chk = bmesh.new()
        bm_chk.from_mesh(mesh)
        bm_chk.normal_update()
        non_manifold = sum(1 for e in bm_chk.edges if not e.is_manifold)
        zero_norm = sum(1 for f in bm_chk.faces if f.normal.length < 1e-6)
        vol = bm_chk.calc_volume(signed=True)
        bm_chk.free()
        assert non_manifold == 0, f"{obj.name} has {non_manifold} non-manifold edges"
        assert zero_norm == 0, f"{obj.name} has {zero_norm} zero-area/zero-normal faces"
        assert vol > 0.0, f"{obj.name} inverted normals (signed_vol={vol:.6f})"

        # Bounds, Cabin Cutout, Clear Path & Onsen avoidance (verts + edge midpoints)
        mw = obj.matrix_world
        pts_three = [b2t(mw @ v.co) for v in mesh.vertices]
        for e in mesh.edges:
            va = mw @ mesh.vertices[e.vertices[0]].co
            vb = mw @ mesh.vertices[e.vertices[1]].co
            pts_three.append(b2t((va + vb) * 0.5))

        for tx, ty, tz in pts_three:
            th_min[0] = min(th_min[0], tx)
            th_min[1] = min(th_min[1], ty)
            th_min[2] = min(th_min[2], tz)
            th_max[0] = max(th_max[0], tx)
            th_max[1] = max(th_max[1], ty)
            th_max[2] = max(th_max[2], tz)

            assert ESTATE_X_MIN <= tx <= ESTATE_X_MAX, f"Out of estate X: {tx}"
            assert ESTATE_Z_MIN <= tz <= ESTATE_Z_MAX, f"Out of estate Z: {tz}"
            assert not (CABIN_CUTOUT_X[0] <= tx <= CABIN_CUTOUT_X[1] and CABIN_CUTOUT_Z[0] <= tz <= CABIN_CUTOUT_Z[1]), (
                f"Penetrates Cabin Cutout at ({tx:.3f}, {tz:.3f})"
            )
            assert not (CLEAR_PATH_X_RANGE[0] <= tx <= CLEAR_PATH_X_RANGE[1]), (
                f"Invades clearPathXRange at X={tx:.3f}"
            )
            assert not (ONSEN_Z_RANGE[0] <= tz <= ONSEN_Z_RANGE[1]), (
                f"Invades Onsen Z range at Z={tz:.3f}"
            )

        print(f"  - {obj.name:24s}: {tris:3d} tris | vol={vol:.5f} | mats={[m.name for m in mesh.materials]}")

    assert res["triangles"] == total_tris
    assert TRI_MIN <= total_tris <= TRI_MAX, f"Triangle count {total_tris} out of [{TRI_MIN}..{TRI_MAX}]"
    assert -0.04 <= th_min[1] <= 0.02, f"Not grounded near Y=0.0: minY={th_min[1]:.4f}"

    print(
        f"[{MODULE_NAME}] PASSED | total_tris={total_tris} (budget {TRI_MIN}..{TRI_MAX})\n"
        f"  Materials ({len(res['materials'])}): {res['materials']}\n"
        f"  Three.js BBox: X[{th_min[0]:.3f}..{th_max[0]:.3f}] "
        f"Y[{th_min[1]:.3f}..{th_max[1]:.3f}] Z[{th_min[2]:.3f}..{th_max[2]:.3f}]"
    )


if __name__ == "__main__":
    _verify_standalone()
