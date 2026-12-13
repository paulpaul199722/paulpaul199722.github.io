"""Detail 03: Jizō Shrine Offerings & Sanctuary Nook (`detail_03_jizo_offerings.py`).

Sculpts museum-grade miniature Kyoto offerings framing `Prop_Jizo_Shrine`
(canonical Three.js pivot `(-11.8, 0.0, 10.2)`, Blender `(-11.8, -10.2, 0.0)`,
facing `+X/+Z` SE toward Torii Plaza at `rot_z = atan2(0.65, 0.76) ≈ 40.54 deg`):

  1. `Detail_03_Stone_Cairns`   — 3 stacked river-stone prayer cairns (`tsumi-ishi`)
     of 5, 4, and 4 smoothly bevelled flattened pebbles flanking the Jizō pedestal.
  2. `Detail_03_Incense_Burner` — Carved tiered granite incense burner (`kōro`) with
     recessed trough, bronze side lugs, ash mound & 3 slender bronze-tipped sticks
     centered in front of the shrine pedestal (clear of the companion stone lantern).
  3. `Detail_03_Offerings_Vases`— Twin oblique-cut bamboo flower vases (`hana-tate`)
     with arching tiny sakura sprigs flanking the front shelter posts, plus a low
     wooden offering tray holding 2 ceramic sake cups (`ochoko`) & 2 mini mandarins.
  4. `Detail_03_Bamboo_Fence`   — Low curved split-bamboo boundary border (`take-gaki`)
     with 6 charred-cedar anchor posts, continuous curved split-bamboo rails & upright
     mid-staves framing the rear and flanks of the Jizō nook.

Coordinate convention:
    Three.js (x, y, z) [+Y up, +X right, +Z front] -> Blender (x, -z, y) [+Z up].

Public contract:
    def build_detail(
        layout: dict | None,
        groups: dict[str, bpy.types.Object],
        mats: dict[str, bpy.types.Material] | None = None,
    ) -> list[bpy.types.Object]
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

DEFAULT_JIZO_PIVOT_THREE: tuple[float, float, float] = (-11.8, 0.0, 10.2)
# Exact facing direction from build_japan_landmarks._build_jizo_shrine (rot_z_for_three_dir(0.65, 0.76))
DEFAULT_JIZO_ROT_Z: float = math.atan2(0.65, 0.76)

# Metric UV scale table matching build_japan_landmarks.py
_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Bamboo_Stalk": 0.70,
    "Mat_JP_Cream_Plaster": 1.00,
    "Mat_JP_Gold_Brass": 1.00,
}

# Lean Principled BSDF fallback palette (used only when material is not yet in bpy.data.materials)
_FALLBACK_MAT_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Granite_Stone": ("#6e7370", 0.78, 0.02),
    "Mat_JP_Granite_Dark": ("#3f444a", 0.78, 0.02),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
    "Mat_JP_Bamboo_Stalk": ("#5e7c44", 0.48, 0.00),
    "Mat_JP_Cream_Plaster": ("#ebe4d5", 0.54, 0.00),
    "Mat_JP_Vermilion_Lacquer": ("#c43822", 0.40, 0.04),
    "Mat_JP_Cedar_Timber": ("#a67a4e", 0.66, 0.00),
    "Mat_JP_Cedar_Dark_Tex": ("#3c2f25", 0.66, 0.00),
}

# Optional lookup aliases when callers pass a keyed mats dict (e.g. build_japan_landmarks palette)
_MAT_KEY_ALIASES: dict[str, tuple[str, ...]] = {
    "Mat_JP_Granite_Stone": ("granite_stone", "stone_mossy"),
    "Mat_JP_Granite_Dark": ("granite_dark", "basalt_dark"),
    "Mat_JP_Gold_Brass": ("gold_brass",),
    "Mat_JP_Bamboo_Stalk": ("bamboo_stalk", "bamboo_green", "bamboo_dry"),
    "Mat_JP_Cream_Plaster": ("cream_plaster",),
    "Mat_JP_Vermilion_Lacquer": ("vermilion_lacquer", "vermilion"),
    "Mat_JP_Cedar_Timber": ("cedar_timber", "hinoki"),
    "Mat_JP_Cedar_Dark_Tex": ("cedar_dark_tex", "cedar_dark"),
}


# ---------------------------------------------------------------------------
# Coordinate, Material & UV Helpers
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
    """Reuse an existing sanctuary material or create a lean Principled BSDF fallback."""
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


def _resolve_jizo_transform(layout: dict | None) -> tuple[Vector, float]:
    """Resolve exact Jizō Shrine Blender world pivot and Z rotation."""
    jizo_obj = bpy.data.objects.get("Prop_Jizo_Shrine")
    if jizo_obj is not None:
        bpy.context.view_layer.update()
        loc = jizo_obj.matrix_world.translation.copy()
        rot_z = float(jizo_obj.matrix_world.to_euler("XYZ").z)
        return loc, rot_z

    pivot_three = DEFAULT_JIZO_PIVOT_THREE
    if isinstance(layout, dict):
        props = layout.get("props")
        if isinstance(props, list):
            for item in props:
                if isinstance(item, dict) and (item.get("nodeName") or item.get("name")) == "Prop_Jizo_Shrine":
                    p = item.get("position") or item.get("pivot")
                    if isinstance(p, (list, tuple)) and len(p) >= 3:
                        pivot_three = (float(p[0]), float(p[1]), float(p[2]))
                    break
        elif isinstance(props, dict) and "Prop_Jizo_Shrine" in props:
            entry = props["Prop_Jizo_Shrine"]
            p = entry.get("position") or entry.get("pivot") if isinstance(entry, dict) else entry
            if isinstance(p, (list, tuple)) and len(p) >= 3:
                pivot_three = (float(p[0]), float(p[1]), float(p[2]))
    return _three_to_blender(pivot_three), DEFAULT_JIZO_ROT_Z


def _ensure_uv_layer(bm: bmesh.types.BMesh):
    layer = bm.loops.layers.uv.get("UVMap")
    if layer is None:
        layer = bm.loops.layers.uv.new("UVMap")
    return layer


def _ensure_uv_tag(bm: bmesh.types.BMesh):
    layer = bm.faces.layers.int.get("_explicit_uv")
    if layer is None:
        layer = bm.faces.layers.int.new("_explicit_uv")
    return layer


def _apply_metric_box_uv_untagged(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
) -> None:
    """Apply metric world-scale box projection to all faces without explicit bamboo UVs."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    scales = [_PBR_UV_SCALE.get(m.name if m else "", 1.0) for m in materials]

    bm.normal_update()
    for f in bm.faces:
        if tag_layer is not None and f[tag_layer] == 1:
            continue
        sc = scales[f.material_index] if 0 <= f.material_index < len(scales) else 1.0
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            co = loop.vert.co
            if nz >= nx and nz >= ny:
                loop[uv_layer].uv = (co.x * sc, co.y * sc)
            elif nx >= ny:
                loop[uv_layer].uv = (co.y * sc, co.z * sc)
            else:
                loop[uv_layer].uv = (co.x * sc, co.z * sc)


def _tag_single_culm_bamboo_uv(
    bm: bmesh.types.BMesh,
    faces: Sequence[bmesh.types.BMFace],
    *,
    origin: Vector,
    axis_vec: Vector,
    col_index: int = 3,
    v_scale: float = 0.70,
) -> None:
    """Map cylindrical/split bamboo geometry cleanly onto one culm column of Japan_Bamboo_Albedo."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_uv_tag(bm)
    col = col_index % 14
    u_base = (col + 0.14) / 14.0
    u_span = 0.72 / 14.0

    ax = axis_vec.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(ax.z) < 0.9 else Vector((1.0, 0.0, 0.0))
    u_dir = ax.cross(ref).normalized()
    v_dir = ax.cross(u_dir).normalized()

    for f in faces:
        if not f.is_valid:
            continue
        f[tag_layer] = 1
        for loop in f.loops:
            rel = loop.vert.co - origin
            along = rel.dot(ax)
            ang = math.atan2(rel.dot(v_dir), rel.dot(u_dir))
            t = abs(((ang / math.pi) + 1.0) % 2.0 - 1.0)
            loop[uv_layer].uv = (u_base + t * u_span, along * v_scale)


def _tag_curved_rail_bamboo_uv(
    bm: bmesh.types.BMesh,
    faces: Sequence[bmesh.types.BMFace],
    *,
    arc_center_xy: tuple[float, float],
    mean_radius: float,
    col_index: int = 5,
    v_scale: float = 0.70,
) -> None:
    """Map a curved horizontal split-bamboo rail smoothly along arc length on one culm column."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_uv_tag(bm)
    col = col_index % 14
    u_base = (col + 0.14) / 14.0
    u_span = 0.72 / 14.0
    cx, cy = arc_center_xy

    for f in faces:
        if not f.is_valid:
            continue
        f[tag_layer] = 1
        for loop in f.loops:
            co = loop.vert.co
            theta = math.atan2(co.y - cy, co.x - cx)
            arc_s = theta * mean_radius
            # Wrap cross-section height cleanly inside the single culm strip
            u_t = max(0.0, min(1.0, (co.z % 0.08) / 0.08))
            loop[uv_layer].uv = (u_base + u_t * u_span, arc_s * v_scale)


def _xf_matrix(
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
) -> Matrix:
    return Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()


def _finalize_detail_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    xf_world: Matrix,
    *,
    sharp_angle_deg: float = 52.0,
) -> bpy.types.Object:
    """Recalculate outward normals, assign local-aligned metric UVMap, transform to world, and link."""
    # Guarantee outward normals while meshes are still closed manifolds
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))

    # Strip any accidental vertex-color layers (zero COLOR_0 bloat on textured/metallic PBR)
    for col_layer in list(bm.loops.layers.color):
        bm.loops.layers.color.remove(col_layer)

    # Compute local-aligned metric UVMap BEFORE rotating into world space so wood/granite axes align
    _apply_metric_box_uv_untagged(bm, materials)
    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    if tag_layer is not None:
        bm.faces.layers.int.remove(tag_layer)

    # Bake exact world position/orientation into vertices (obj stays at origin, identity scale)
    bmesh.ops.transform(bm, matrix=xf_world, verts=list(bm.verts))
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))

    # Crisp split-edge shading at sharp architectural creases (Blender 5.3 native, no auto_smooth)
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
# Reusable Low-Poly High-Craft BMesh Primitives
# ---------------------------------------------------------------------------


def _add_box(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    center: tuple[float, float, float],
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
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
    return faces


def _add_bevelled_pebble(
    bm: bmesh.types.BMesh,
    center_xy: tuple[float, float],
    z_bottom: float,
    rx: float,
    ry: float,
    height: float,
    *,
    segments: int = 5,
    yaw: float = 0.0,
    seed: int = 1,
    mat_idx: int = 0,
    flat_base: bool = False,
) -> list[bmesh.types.BMFace]:
    """Create a watertight smoothly bevelled flattened river pebble (4 * segments tris)."""
    prev = set(bm.faces)
    cx, cy = center_xy

    # Pole-to-pole 2-shoulder cushion profile for flat, river-worn bevelled silhouette
    z_lo = z_bottom + height * (0.20 if flat_base else 0.24)
    z_hi = z_bottom + height * 0.84
    z_top = z_bottom + height
    r_lo = 0.96 if flat_base else 1.00
    r_hi = 0.82

    v_bot = bm.verts.new((cx, cy, z_bottom))
    v_top = bm.verts.new((cx, cy, z_top))
    ring_lo: list[bmesh.types.BMVert] = []
    ring_hi: list[bmesh.types.BMVert] = []

    for i in range(segments):
        ang = yaw + (math.tau * i) / segments
        ca, sa = math.cos(ang), math.sin(ang)
        # Subtle organic river-worn asymmetry
        asym_lo = 1.0 + 0.075 * math.sin(2.0 * ang + seed * 1.7) + 0.04 * math.cos(3.0 * ang - seed * 0.9)
        asym_hi = 1.0 + 0.055 * math.sin(2.0 * ang + seed * 1.7 + 0.4)
        # Slight horizontal lean for natural hand-balanced feel
        lean_x = 0.04 * rx * math.cos(seed * 2.3)
        lean_y = 0.04 * ry * math.sin(seed * 2.3)
        ring_lo.append(bm.verts.new((cx + ca * rx * r_lo * asym_lo, cy + sa * ry * r_lo * asym_lo, z_lo)))
        ring_hi.append(
            bm.verts.new((cx + lean_x + ca * rx * r_hi * asym_hi, cy + lean_y + sa * ry * r_hi * asym_hi, z_hi))
        )

    for i in range(segments):
        j = (i + 1) % segments
        bm.faces.new((v_bot, ring_lo[j], ring_lo[i]))
        bm.faces.new((ring_lo[i], ring_lo[j], ring_hi[j], ring_hi[i]))
        bm.faces.new((ring_hi[i], ring_hi[j], v_top))

    faces = [f for f in bm.faces if f not in prev]
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_rect_lathe(
    bm: bmesh.types.BMesh,
    stations: Sequence[tuple[float, float, float, int]],
    center_xy: tuple[float, float],
    *,
    yaw: float = 0.0,
    bottom_mat_idx: int = 0,
    top_mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Loft a watertight 4-sided rectangular stepped profile `(half_x, half_y, z, band_mat_idx)`."""
    prev = set(bm.faces)
    xf = _xf_matrix((center_xy[0], center_xy[1], 0.0), (0.0, 0.0, yaw))
    corners = ((-1.0, -1.0), (1.0, -1.0), (1.0, 1.0), (-1.0, 1.0))

    rings: list[list[bmesh.types.BMVert]] = []
    for hx, hy, z_val, _ in stations:
        ring = [bm.verts.new(xf @ Vector((sx * hx, sy * hy, z_val))) for sx, sy in corners]
        rings.append(ring)

    for si in range(len(rings) - 1):
        r0, r1 = rings[si], rings[si + 1]
        bmat = stations[si][3]
        for i in range(4):
            j = (i + 1) % 4
            f = bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            f.material_index = bmat

    f_bot = bm.faces.new(list(reversed(rings[0])))
    f_bot.material_index = bottom_mat_idx
    f_top = bm.faces.new(list(rings[-1]))
    f_top.material_index = top_mat_idx

    return [f for f in bm.faces if f not in prev]


def _add_polar_lathe(
    bm: bmesh.types.BMesh,
    profile_rzm: Sequence[tuple[float, float, int]],
    center_xy: tuple[float, float],
    *,
    segments: int = 5,
    yaw: float = 0.0,
    oblique_ring_idx: int | None = None,
    oblique_slope_y: float = 0.0,
    bottom_mat_idx: int = 0,
    top_mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Loft a watertight N-sided circular/oblique profile `(radius, z, band_mat_idx)`."""
    prev = set(bm.faces)
    cx, cy = center_xy
    rings: list[list[bmesh.types.BMVert]] = []

    for ri, (rad, z_val, _) in enumerate(profile_rzm):
        ring: list[bmesh.types.BMVert] = []
        for i in range(segments):
            ang = yaw + (math.tau * i) / segments
            ca, sa = math.cos(ang), math.sin(ang)
            z_pt = z_val
            if oblique_ring_idx is not None and ri == oblique_ring_idx:
                z_pt += sa * oblique_slope_y
            ring.append(bm.verts.new((cx + ca * rad, cy + sa * rad, z_pt)))
        rings.append(ring)

    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        bmat = profile_rzm[ri][2]
        for i in range(segments):
            j = (i + 1) % segments
            f = bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            f.material_index = bmat

    f_bot = bm.faces.new(list(reversed(rings[0])))
    f_bot.material_index = bottom_mat_idx
    f_top = bm.faces.new(list(rings[-1]))
    f_top.material_index = top_mat_idx

    return [f for f in bm.faces if f not in prev]


def _add_tapered_prism3(
    bm: bmesh.types.BMesh,
    p0: Vector,
    p1: Vector,
    p2: Vector,
    r0: float,
    r1: float,
    *,
    mat_lower: int = 0,
    mat_upper: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a watertight 3-sided 2-segment tapered stick/twig from p0 -> p1 -> apex p2 (10 tris)."""
    prev = set(bm.faces)
    seg_dir = (p2 - p0).normalized()
    ref = Vector((1.0, 0.0, 0.0)) if abs(seg_dir.x) < 0.85 else Vector((0.0, 1.0, 0.0))
    u_ax = seg_dir.cross(ref).normalized()
    v_ax = seg_dir.cross(u_ax).normalized()

    ring0: list[bmesh.types.BMVert] = []
    ring1: list[bmesh.types.BMVert] = []
    for i in range(3):
        a = (math.tau * i) / 3.0
        n_vec = u_ax * math.cos(a) + v_ax * math.sin(a)
        ring0.append(bm.verts.new(p0 + n_vec * r0))
        ring1.append(bm.verts.new(p1 + n_vec * r1))
    v_tip = bm.verts.new(p2)

    f_bot = bm.faces.new((ring0[2], ring0[1], ring0[0]))
    f_bot.material_index = mat_lower
    for i in range(3):
        j = (i + 1) % 3
        f_lo = bm.faces.new((ring0[i], ring0[j], ring1[j], ring1[i]))
        f_lo.material_index = mat_lower
        f_hi = bm.faces.new((ring1[i], ring1[j], v_tip))
        f_hi.material_index = mat_upper

    return [f for f in bm.faces if f not in prev]


def _add_blossom_rosette4(
    bm: bmesh.types.BMesh,
    center: Vector,
    radius: float,
    half_h: float,
    *,
    yaw: float = 0.0,
    tilt_rad: float = 0.35,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a smooth-shaded 8-tri 4-petal sculpted sakura blossom rosette."""
    prev = set(bm.faces)
    xf = _xf_matrix((center.x, center.y, center.z), (tilt_rad, 0.0, yaw))
    v_bot = bm.verts.new(xf @ Vector((0.0, 0.0, -half_h * 0.65)))
    v_top = bm.verts.new(xf @ Vector((0.0, 0.0, half_h)))
    eq = [
        bm.verts.new(
            xf
            @ Vector(
                (
                    math.cos(math.tau * i / 4.0) * radius,
                    math.sin(math.tau * i / 4.0) * radius,
                    0.0,
                )
            )
        )
        for i in range(4)
    ]
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((v_bot, eq[j], eq[i]))
        bm.faces.new((eq[i], eq[j], v_top))
    faces = [f for f in bm.faces if f not in prev]
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_tetra_calyx(
    bm: bmesh.types.BMesh,
    center: Vector,
    radius: float,
    height: float,
    *,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a tiny 4-tri green stem calyx perched atop a mini mandarin."""
    prev = set(bm.faces)
    v_top = bm.verts.new(center + Vector((0.0, 0.0, height)))
    base = [
        bm.verts.new(
            center
            + Vector((math.cos(math.tau * i / 3.0) * radius, math.sin(math.tau * i / 3.0) * radius, 0.0))
        )
        for i in range(3)
    ]
    bm.faces.new((base[2], base[1], base[0]))
    for i in range(3):
        j = (i + 1) % 3
        bm.faces.new((base[i], base[j], v_top))
    faces = [f for f in bm.faces if f not in prev]
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_split_bamboo_stave(
    bm: bmesh.types.BMesh,
    center_xy: tuple[float, float],
    z_bot: float,
    z_top: float,
    outward_dir_xy: tuple[float, float],
    half_width: float,
    depth: float,
    *,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a watertight 3-sided split-bamboo vertical stave (8 tris) facing outward."""
    prev = set(bm.faces)
    out = Vector((outward_dir_xy[0], outward_dir_xy[1], 0.0)).normalized()
    tan = Vector((-out.y, out.x, 0.0))
    c = Vector((center_xy[0], center_xy[1], 0.0))

    # Flat inner chord + convex outer ridge mimicking halved bamboo culm
    pts_2d = (
        c - tan * half_width - out * (depth * 0.35),
        c + tan * half_width - out * (depth * 0.35),
        c + out * (depth * 0.65),
    )
    r0 = [bm.verts.new(Vector((p.x, p.y, z_bot))) for p in pts_2d]
    r1 = [bm.verts.new(Vector((p.x, p.y, z_top))) for p in pts_2d]

    bm.faces.new((r0[2], r0[1], r0[0]))
    bm.faces.new((r1[0], r1[1], r1[2]))
    for i in range(3):
        j = (i + 1) % 3
        bm.faces.new((r0[i], r0[j], r1[j], r1[i]))

    faces = [f for f in bm.faces if f not in prev]
    for f in faces:
        f.material_index = mat_idx
    return faces


# ---------------------------------------------------------------------------
# 1. Three Miniature Stacked River-Stone Prayer Cairns (`tsumi-ishi`)
# ---------------------------------------------------------------------------


def _build_stone_cairns(
    parent: bpy.types.Object,
    xf_world: Matrix,
    mat_stone: bpy.types.Material,
    mat_dark: bpy.types.Material,
) -> bpy.types.Object:
    """Build 3 stacked river-stone prayer cairns (5, 4, and 4 pebbles) flanking the Jizō base."""
    bm = bmesh.new()

    # (center_xy, [(rx, ry, h, dx, dy, yaw_deg, segs, mat_idx), ...])
    cairn_specs = (
        # Cairn 1 (Left flank, 5 pebbles — tallest, 0.000 .. 0.30m)
        (
            (-1.02, -0.06),
            (
                (0.128, 0.108, 0.084, 0.000, 0.000, 14.0, 5, 1),
                (0.102, 0.088, 0.072, 0.007, -0.005, 58.0, 5, 0),
                (0.080, 0.070, 0.062, -0.006, 0.006, 112.0, 4, 1),
                (0.060, 0.052, 0.052, 0.005, 0.003, 174.0, 4, 0),
                (0.042, 0.036, 0.040, -0.003, -0.003, 232.0, 4, 1),
            ),
        ),
        # Cairn 2 (Left-front outer companion, 4 pebbles — 0.000 .. 0.21m)
        (
            (-1.14, -0.44),
            (
                (0.106, 0.092, 0.074, 0.000, 0.000, 32.0, 5, 0),
                (0.082, 0.072, 0.060, -0.005, 0.004, 96.0, 5, 1),
                (0.062, 0.054, 0.050, 0.005, -0.004, 154.0, 4, 0),
                (0.043, 0.037, 0.038, -0.002, 0.002, 218.0, 4, 1),
            ),
        ),
        # Cairn 3 (Right flank balance, 4 pebbles — 0.000 .. 0.24m)
        (
            (1.04, 0.08),
            (
                (0.118, 0.100, 0.080, 0.000, 0.000, -22.0, 5, 0),
                (0.092, 0.078, 0.066, -0.006, -0.004, 44.0, 5, 1),
                (0.068, 0.058, 0.054, 0.006, 0.005, 108.0, 4, 0),
                (0.046, 0.040, 0.042, -0.003, 0.002, 186.0, 4, 1),
            ),
        ),
    )

    seed = 11
    for (cx, cy), pebbles in cairn_specs:
        z_cur = 0.0
        for pi, (rx, ry, h, dx, dy, yaw_deg, segs, m_idx) in enumerate(pebbles):
            seed += 7
            # Seat each upper stone slightly (~10%) onto the crown below so zero daylight gap shows
            z_base = 0.0 if pi == 0 else max(0.0, z_cur - h * 0.11)
            _add_bevelled_pebble(
                bm,
                (cx + dx, cy + dy),
                z_base,
                rx,
                ry,
                h,
                segments=segs,
                yaw=math.radians(yaw_deg),
                seed=seed,
                mat_idx=m_idx,
                flat_base=(pi == 0),
            )
            z_cur = z_base + h

    return _finalize_detail_mesh(
        bm,
        "Detail_03_Stone_Cairns",
        [mat_stone, mat_dark],
        parent,
        xf_world,
        sharp_angle_deg=95.0,
    )


# ---------------------------------------------------------------------------
# 2. Carved Granite Incense Burner (`kōro`) + Ash Mound + 3 Incense Sticks
# ---------------------------------------------------------------------------


def _build_incense_burner(
    parent: bpy.types.Object,
    xf_world: Matrix,
    mat_stone: bpy.types.Material,
    mat_dark: bpy.types.Material,
    mat_plaster: bpy.types.Material,
    mat_brass: bpy.types.Material,
) -> bpy.types.Object:
    """Build carved granite kōro centered in front of the Jizō pedestal (clear of lantern)."""
    bm = bmesh.new()
    # Positioned front-center-left of pedestal: clear of boulder (Y=-0.54) and lantern (+0.218, -0.976)
    kx, ky = -0.22, -0.80

    # 1. Unified 4-sided sculpted tiered stone kōro (base plinth + waist + flared recessed bowl)
    koro_stations = (
        # (half_x, half_y, z, band_mat_idx)
        (0.124, 0.098, 0.000, 1),  # Dark granite grounded base plinth
        (0.116, 0.092, 0.052, 0),  # Plinth bevel shoulder
        (0.072, 0.058, 0.068, 0),  # Pedestal waist bottom
        (0.076, 0.062, 0.162, 0),  # Pedestal waist top
        (0.118, 0.092, 0.296, 0),  # Flared carved granite bowl rim outer
        (0.088, 0.064, 0.302, 1),  # Recessed inner trough lip
        (0.074, 0.052, 0.250, 1),  # Ash trough floor
    )
    _add_rect_lathe(bm, koro_stations, (kx, ky), bottom_mat_idx=1, top_mat_idx=1)

    # 2. Twin tapered bronze side lugs (`mimi`) flanking the incense bowl
    for side in (-1.0, 1.0):
        # Crisp 3-sided wedge ear projecting cleanly from the flared granite side
        x_in = kx + side * 0.104
        x_out = kx + side * 0.138
        z0, z1 = 0.214, 0.264
        r0 = [
            bm.verts.new((x_in, ky - 0.022, z0)),
            bm.verts.new((x_in, ky + 0.022, z0)),
            bm.verts.new((x_out, ky, z0 + 0.008)),
        ]
        r1 = [
            bm.verts.new((x_in, ky - 0.020, z1)),
            bm.verts.new((x_in, ky + 0.020, z1)),
            bm.verts.new((x_out, ky, z1 - 0.006)),
        ]
        if side > 0.0:
            r0.reverse()
            r1.reverse()
        bm.faces.new((r0[2], r0[1], r0[0])).material_index = 3
        bm.faces.new((r1[0], r1[1], r1[2])).material_index = 3
        for i in range(3):
            j = (i + 1) % 3
            bm.faces.new((r0[i], r0[j], r1[j], r1[i])).material_index = 3

    # 3. Tiny pale wood-ash mound (`hai`) nestled inside the kōro trough (5-sided low cushion, 8 tris)
    ash_ring = [
        bm.verts.new(
            (
                kx + math.cos(math.tau * i / 5.0) * 0.070,
                ky + math.sin(math.tau * i / 5.0) * 0.048,
                0.264,
            )
        )
        for i in range(5)
    ]
    ash_peak = bm.verts.new((kx, ky, 0.304))
    bm.faces.new(list(reversed(ash_ring))).material_index = 2
    for i in range(5):
        j = (i + 1) % 5
        bm.faces.new((ash_ring[i], ash_ring[j], ash_peak)).material_index = 2

    # 4. Three slender bronze-tipped incense sticks planted in the ash mound
    stick_specs = (
        (-0.028, 0.004, -0.014, -0.008, 0.132),
        (0.000, -0.005, 0.003, 0.006, 0.146),
        (0.027, 0.006, 0.015, -0.005, 0.136),
    )
    for ox, oy, lean_x, lean_y, length in stick_specs:
        p0 = Vector((kx + ox, ky + oy, 0.286))
        p2 = Vector((kx + ox + lean_x, ky + oy + lean_y, 0.286 + length))
        # Gleaming bronze tip occupies upper ~34% of each slender stick for crisp readability
        p1 = p0.lerp(p2, 0.66)
        _add_tapered_prism3(
            bm,
            p0,
            p1,
            p2,
            r0=0.0054,
            r1=0.0050,
            mat_lower=1,
            mat_upper=3,
        )

    return _finalize_detail_mesh(
        bm,
        "Detail_03_Incense_Burner",
        [mat_stone, mat_dark, mat_plaster, mat_brass],
        parent,
        xf_world,
        sharp_angle_deg=44.0,
    )


# ---------------------------------------------------------------------------
# 3. Twin Bamboo Flower Vases (`hana-tate`) + Sprigs & Offering Tray
# ---------------------------------------------------------------------------


def _build_offerings_and_vases(
    parent: bpy.types.Object,
    xf_world: Matrix,
    mat_bamboo: bpy.types.Material,
    mat_dark_stone: bpy.types.Material,
    mat_cedar: bpy.types.Material,
    mat_cedar_dark: bpy.types.Material,
    mat_plaster: bpy.types.Material,
    mat_vermilion: bpy.types.Material,
) -> bpy.types.Object:
    """Build twin carved bamboo flower vases with sakura sprigs + wooden offering tray with cups & mandarins."""
    bm = bmesh.new()

    # 3a. Twin Carved Bamboo Flower Vases (`hana-tate`) flanking the front Hokora posts
    vase_specs = (
        # (vx, vy, yaw_deg, sprig_dir_x, bamboo_col)
        (-0.82, -0.50, 10.0, -0.11, 2),
        (0.82, -0.50, -10.0, 0.11, 9),
    )
    for vx, vy, yaw_deg, sprig_dx, col_idx in vase_specs:
        # Integrated stone grounding base + carved bamboo culm with diagonal `hasu-giri` open mouth
        vase_profile = (
            # (radius, z, band_mat_idx)
            (0.062, 0.000, 1),  # Dark-granite grounded collar foot
            (0.056, 0.044, 0),  # Step onto bamboo culm
            (0.043, 0.315, 0),  # Oblique diagonal cut rim (higher at rear +Y, open toward front -Y)
            (0.030, 0.245, 3),  # Recessed dark inner cavity
        )
        vase_faces = _add_polar_lathe(
            bm,
            vase_profile,
            (vx, vy),
            segments=5,
            yaw=math.radians(yaw_deg),
            oblique_ring_idx=2,
            oblique_slope_y=0.052,
            bottom_mat_idx=1,
            top_mat_idx=3,
        )
        bamboo_vase_faces = [f for f in vase_faces if f.material_index == 0]
        _tag_single_culm_bamboo_uv(
            bm,
            bamboo_vase_faces,
            origin=Vector((vx, vy, 0.0)),
            axis_vec=Vector((0.0, 0.0, 1.0)),
            col_index=col_idx,
            v_scale=0.75,
        )

        # Arching tiny sakura sprig rising cleanly from inside the bamboo tube
        p0 = Vector((vx, vy + 0.004, 0.250))
        p1 = Vector((vx + sprig_dx * 0.45, vy - 0.024, 0.405))
        p2 = Vector((vx + sprig_dx, vy - 0.052, 0.505))
        _add_tapered_prism3(bm, p0, p1, p2, r0=0.0075, r1=0.0055, mat_lower=3, mat_upper=3)

        # Two smooth sculpted 4-petal sakura blossoms (pale cream rosette + blush vermilion bud)
        _add_blossom_rosette4(
            bm,
            p1 + Vector((sprig_dx * 0.14, -0.012, 0.018)),
            0.030,
            0.015,
            yaw=0.45,
            tilt_rad=-0.42,
            mat_idx=4,
        )
        _add_blossom_rosette4(
            bm,
            p2 + Vector((0.0, -0.005, 0.005)),
            0.024,
            0.013,
            yaw=1.15,
            tilt_rad=-0.35,
            mat_idx=5,
        )

    # 3b. Low Wooden Offering Tray (`oshiki` / `sanbō`) holding 2 sake cups & 2 mini mandarins
    tx, ty = -0.62, -0.92
    tray_yaw = math.radians(14.0)
    tray_xf = _xf_matrix((tx, ty, 0.0), (0.0, 0.0, tray_yaw))

    # Two dark-cedar trestle sled feet grounded flush at Z = 0.000
    for fx in (-0.112, 0.112):
        foot_world = tray_xf @ Vector((fx, 0.0, 0.024))
        _add_box(
            bm,
            (0.032, 0.196, 0.048),
            (foot_world.x, foot_world.y, foot_world.z),
            rot=(0.0, 0.0, tray_yaw),
            mat_idx=3,
        )

    # Stepped cedar tray with raised bevelled rim & vermilion-lacquered offering bed (Z = 0.044 .. 0.088)
    tray_stations = (
        (0.168, 0.114, 0.044, 2),  # Cedar tray underside
        (0.174, 0.118, 0.086, 2),  # Flared outer cedar rim
        (0.152, 0.098, 0.086, 2),  # Inner cedar rim lip
        (0.146, 0.092, 0.068, 5),  # Recessed vermilion lacquer bed
    )
    _add_rect_lathe(bm, tray_stations, (tx, ty), yaw=tray_yaw, bottom_mat_idx=2, top_mat_idx=5)

    # Two ceramic sake cups (`ochoko`, Mat_JP_Cream_Plaster) resting on tray bed Z = 0.068
    cup_locals = ((-0.082, -0.022), (-0.018, 0.032))
    for ci, (clx, cly) in enumerate(cup_locals):
        cw = tray_xf @ Vector((clx, cly, 0.0))
        cup_prof = (
            (0.018, 0.068, 4),  # Ceramic foot ring
            (0.029, 0.114, 4),  # Flared rim
            (0.021, 0.082, 4),  # Hollow cup interior
        )
        _add_polar_lathe(
            bm,
            cup_prof,
            (cw.x, cw.y),
            segments=5,
            yaw=tray_yaw + ci * 0.6,
            bottom_mat_idx=4,
            top_mat_idx=4,
        )

    # Two glossy mini mandarins (`mikan`, Mat_JP_Vermilion_Lacquer + tiny bamboo-green stem calyx)
    mikan_locals = ((0.060, -0.024, 0.034, 0.050), (0.100, 0.032, 0.031, 0.046))
    for mi, (mlx, mly, mr, mh) in enumerate(mikan_locals):
        mw = tray_xf @ Vector((mlx, mly, 0.0))
        _add_bevelled_pebble(
            bm,
            (mw.x, mw.y),
            0.068,
            mr,
            mr * 0.96,
            mh,
            segments=5,
            yaw=tray_yaw + mi * 0.85,
            seed=71 + mi * 13,
            mat_idx=5,
            flat_base=True,
        )
        _add_tetra_calyx(bm, Vector((mw.x, mw.y, 0.068 + mh - 0.002)), 0.0085, 0.009, mat_idx=0)

    return _finalize_detail_mesh(
        bm,
        "Detail_03_Offerings_Vases",
        [mat_bamboo, mat_dark_stone, mat_cedar, mat_cedar_dark, mat_plaster, mat_vermilion],
        parent,
        xf_world,
        sharp_angle_deg=78.0,
    )


# ---------------------------------------------------------------------------
# 4. Low Curved Split-Bamboo Boundary Border (`take-gaki`)
# ---------------------------------------------------------------------------


def _build_bamboo_fence(
    parent: bpy.types.Object,
    xf_world: Matrix,
    mat_bamboo: bpy.types.Material,
    mat_cedar_dark: bpy.types.Material,
) -> bpy.types.Object:
    """Build low curved split-bamboo boundary border framing the rear & flanks of the Jizō nook."""
    bm = bmesh.new()

    # Smooth elliptical arc behind & flanking the Jizō shrine (clear of boulder, cairns, sakura & path)
    cx, cy = 0.0, 0.06
    rx, ry = 1.48, 1.10
    n_bays = 5
    theta_start = math.radians(8.0)
    theta_end = math.radians(174.0)

    def _arc_pt(theta: float) -> tuple[float, float, float, float]:
        px = cx + rx * math.cos(theta)
        py = cy + ry * math.sin(theta)
        # Outward normal of ellipse
        nx = math.cos(theta) / rx
        ny = math.sin(theta) / ry
        n_len = math.hypot(nx, ny)
        return px, py, nx / n_len, ny / n_len

    post_thetas = [theta_start + (theta_end - theta_start) * i / n_bays for i in range(n_bays + 1)]

    # 1. Six charred-cedar anchor posts grounded flush at Z = 0.000 .. 0.455m
    for th in post_thetas:
        px, py, nx, ny = _arc_pt(th)
        yaw = math.atan2(ny, nx)
        _add_box(bm, (0.048, 0.048, 0.455), (px, py, 0.2275), rot=(0.0, 0.0, yaw), mat_idx=1)

    # 2. Two continuous curved split-bamboo rails (upper coping `kasa-buchi` & lower tie rail)
    rail_thetas = [
        theta_start - math.radians(3.0),
        *post_thetas[1:-1],
        theta_end + math.radians(3.0),
    ]
    rail_specs = (
        # (z_bot, z_top, rad_in_off, rad_out_off, col_index)
        (0.382, 0.435, -0.022, 0.034, 4),  # Top curved split-bamboo coping rail
        (0.155, 0.198, -0.016, 0.030, 11),  # Lower horizontal split-bamboo rail
    )
    for z_lo, z_hi, r_in, r_out, col_idx in rail_specs:
        prev = set(bm.faces)
        rings: list[list[bmesh.types.BMVert]] = []
        z_mid = 0.5 * (z_lo + z_hi)
        for th in rail_thetas:
            px, py, nx, ny = _arc_pt(th)
            # 3-sided split-bamboo D-profile (flat inner face, rounded outer ridge)
            rings.append(
                [
                    bm.verts.new((px + nx * r_in, py + ny * r_in, z_lo)),
                    bm.verts.new((px + nx * r_out, py + ny * r_out, z_mid)),
                    bm.verts.new((px + nx * r_in, py + ny * r_in, z_hi)),
                ]
            )
        bm.faces.new((rings[0][2], rings[0][1], rings[0][0])).material_index = 0
        bm.faces.new((rings[-1][0], rings[-1][1], rings[-1][2])).material_index = 0
        for ri in range(len(rings) - 1):
            a, b = rings[ri], rings[ri + 1]
            for i in range(3):
                j = (i + 1) % 3
                bm.faces.new((a[i], a[j], b[j], b[i])).material_index = 0
        rail_faces = [f for f in bm.faces if f not in prev]
        _tag_curved_rail_bamboo_uv(
            bm,
            rail_faces,
            arc_center_xy=(cx, cy),
            mean_radius=0.5 * (rx + ry),
            col_index=col_idx,
            v_scale=0.70,
        )

    # 3. Five vertical split-bamboo mid-staves (1 centered per bay, grounded flush at Z = 0.000)
    for bi in range(n_bays):
        th_mid = 0.5 * (post_thetas[bi] + post_thetas[bi + 1])
        px, py, nx, ny = _arc_pt(th_mid)
        stave_faces = _add_split_bamboo_stave(
            bm,
            (px, py),
            z_bot=0.000,
            z_top=0.402,
            outward_dir_xy=(nx, ny),
            half_width=0.028,
            depth=0.026,
            mat_idx=0,
        )
        _tag_single_culm_bamboo_uv(
            bm,
            stave_faces,
            origin=Vector((px, py, 0.0)),
            axis_vec=Vector((0.0, 0.0, 1.0)),
            col_index=(1 + bi * 3) % 14,
            v_scale=0.75,
        )

    return _finalize_detail_mesh(
        bm,
        "Detail_03_Bamboo_Fence",
        [mat_bamboo, mat_cedar_dark],
        parent,
        xf_world,
        sharp_angle_deg=62.0,
    )


# ---------------------------------------------------------------------------
# Public Contract Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict | None,
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material] | None = None,
) -> list[bpy.types.Object]:
    """Build all Detail 03 Jizō Shrine offering meshes under `groups['Japan_Static']`."""
    parent = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if parent is None:
        parent = bpy.data.objects.get("Japan_Static")
    if parent is None:
        parent = bpy.data.objects.new("Japan_Static", None)
        bpy.context.scene.collection.objects.link(parent)

    mat_stone = _get_or_create_material("Mat_JP_Granite_Stone", mats)
    mat_dark = _get_or_create_material("Mat_JP_Granite_Dark", mats)
    mat_brass = _get_or_create_material("Mat_JP_Gold_Brass", mats)
    mat_bamboo = _get_or_create_material("Mat_JP_Bamboo_Stalk", mats)
    mat_plaster = _get_or_create_material("Mat_JP_Cream_Plaster", mats)
    mat_vermilion = _get_or_create_material("Mat_JP_Vermilion_Lacquer", mats)
    mat_cedar = _get_or_create_material("Mat_JP_Cedar_Timber", mats)
    mat_cedar_dark = _get_or_create_material("Mat_JP_Cedar_Dark_Tex", mats)

    pivot_bl, rot_z = _resolve_jizo_transform(layout)
    xf_world = _xf_matrix(tuple(pivot_bl), (0.0, 0.0, rot_z))

    objs = [
        _build_stone_cairns(parent, xf_world, mat_stone, mat_dark),
        _build_incense_burner(parent, xf_world, mat_stone, mat_dark, mat_plaster, mat_brass),
        _build_offerings_and_vases(
            parent,
            xf_world,
            mat_bamboo,
            mat_dark,
            mat_cedar,
            mat_cedar_dark,
            mat_plaster,
            mat_vermilion,
        ),
        _build_bamboo_fence(parent, xf_world, mat_bamboo, mat_cedar_dark),
    ]
    return objs


# ---------------------------------------------------------------------------
# Standalone Headless Verification
# ---------------------------------------------------------------------------


def _mesh_tri_count(obj: bpy.types.Object) -> int:
    mesh = obj.data
    return sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)


def _world_bbox(objs: Sequence[bpy.types.Object]) -> tuple[Vector, Vector]:
    bpy.context.view_layer.update()
    pts: list[Vector] = []
    for obj in objs:
        for v in obj.data.vertices:
            pts.append(obj.matrix_world @ v.co)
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

    created = build_detail(layout, groups)
    assert len(created) == 4, f"Expected 4 Detail_03_* objects, got {len(created)}"

    total_tris = 0
    used_mats: set[str] = set()
    print("[Detail 03: Jizō Shrine Offerings] Verification Summary:")
    for obj in created:
        assert obj.name.startswith("Detail_03_"), f"Unexpected object name: {obj.name}"
        assert obj.parent is japan_static, f"{obj.name} not parented to Japan_Static"
        assert obj.data.uv_layers.get("UVMap") is not None, f"{obj.name} missing UVMap"
        assert len(obj.data.color_attributes) == 0, f"{obj.name} has unexpected vertex colors"
        tris = _mesh_tri_count(obj)
        total_tris += tris
        omats = [m.name for m in obj.data.materials if m is not None]
        used_mats.update(omats)
        bmin_o, bmax_o = _world_bbox([obj])
        print(
            f"  - {obj.name:26s}: {tris:4d} tris | "
            f"BL X[{bmin_o.x:.3f}..{bmax_o.x:.3f}] Y[{bmin_o.y:.3f}..{bmax_o.y:.3f}] "
            f"Z[{bmin_o.z:.3f}..{bmax_o.z:.3f}] | mats={omats}"
        )

    # Validate lean Principled BSDF settings on every used material
    for mname in sorted(used_mats):
        mat = bpy.data.materials[mname]
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        assert bsdf is not None, f"Material {mname} missing Principled BSDF"
        assert abs(bsdf.inputs["Coat Weight"].default_value) < 1e-5, f"{mname} Coat Weight != 0"
        assert abs(bsdf.inputs["Sheen Weight"].default_value) < 1e-5, f"{mname} Sheen Weight != 0"
        assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5, f"{mname} Specular IOR != 0.5"

    bmin, bmax = _world_bbox(created)
    t_min = _blender_to_three((bmin.x, bmax.y, bmin.z))
    t_max = _blender_to_three((bmax.x, bmin.y, bmax.z))

    print(f"  TOTAL TRIS : {total_tris} (budget: 450..800)")
    print(f"  MATERIALS  : {sorted(used_mats)}")
    print(f"  BBOX (BL)  : min=({bmin.x:.3f}, {bmin.y:.3f}, {bmin.z:.3f}) max=({bmax.x:.3f}, {bmax.y:.3f}, {bmax.z:.3f})")
    print(f"  BBOX (3JS) : min=({t_min[0]:.3f}, {t_min[1]:.3f}, {t_min[2]:.3f}) max=({t_max[0]:.3f}, {t_max[1]:.3f}, {t_max[2]:.3f})")

    assert 450 <= total_tris <= 800, f"Tri count {total_tris} out of [450, 800] budget!"
    assert -1e-4 <= bmin.z <= 1e-4, f"Expected grounded Z=0, got bmin.z={bmin.z:.4f}"
    # Strictly outside Cabin Cutout X[-8.08..8.08], Z[-7.58..7.58] (Three.js)
    overlaps_cutout = (t_max[0] > -8.08 and t_min[0] < 8.08) and (t_max[2] > -7.58 and t_min[2] < 7.58)
    assert not overlaps_cutout, f"Detail 03 overlaps Cabin Cutout! 3JS bbox X[{t_min[0]:.2f}..{t_max[0]:.2f}] Z[{t_min[2]:.2f}..{t_max[2]:.2f}]"
    print("  [PASS] All Detail 03 assertions passed!")


if __name__ == "__main__":
    _run_standalone_verify()
