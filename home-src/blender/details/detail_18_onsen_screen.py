"""Blender 5.3 Micro-Detail Pack 18: Kyoto Onsen Screens, Datsuijo Rack & Foot-Washing Stones.

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list

Builds 3 museum-grade Japandi micro-detail installations framing `Prop_Onsen_Pool`
(`(-12.6, 0.0, -10.8)` Three.js) cleanly without blocking the bamboo entrance path
or the hero camera sightline from `(-7.55, 2.85, -6.95)` -> `(-12.6, 0.5, -10.8)`:
  1. `Detail_18_Onsen_Screens`:
     Layered Kyoto `Yotsume-gaki` (open 4-eye lattice) & tall `Kenninji-gaki`
     (split-bamboo privacy panel) screens along the West (`X~-16.05`) and North
     (`Z~-13.86..-14.52`) perimeter rim behind the Onsen pool, with charred-cedar
     posts and black `shuro-nawa` hemp-rope cross-knots.
  2. `Detail_18_Datsuijo_Shelf` + `Detail_18_Yukata_Stacks`:
     Covered cedar towel & yukata changing rack (`datsuijo` alcove shelf) tucked on
     the far north-east cedar deck corner (`Y=0.28m`) with overhanging smoked Kawara
     tile gable roof and 2 neatly folded indigo/cream yukata stacks.
  3. `Detail_18_Foot_Stones`:
     2 smooth mossy granite foot-washing stones grounded cleanly beside the cedar
     deck entrance step.

Coordinate convention:
    Three.js (x, y, z) [+Y up, +X right, +Z front] -> Blender (x, -z, y) [+Z up].
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

_SCRIPT_DIR = Path(__file__).resolve().parent
_BLENDER_DIR = _SCRIPT_DIR.parent
_DEFAULT_LAYOUT_PATH = _BLENDER_DIR / "japan_layout.json"

DEFAULT_ONSEN_PIVOT_THREE: tuple[float, float, float] = (-12.6, 0.0, -10.8)

# Metric UV0 density matching `build_japan_landmarks.py`
_PBR_MATERIAL_UV_SCALE: dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Bamboo_Stalk": 0.70,
    "Mat_JP_Cream_Plaster": 1.00,
    "Mat_JP_Cloth_Indigo": 1.00,
}

# Lean fallback colors when run standalone without `build_japan_landmarks.py`
_FALLBACK_MATERIAL_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Bamboo_Stalk": ("#7d8c4a", 0.48, 0.0),
    "Mat_JP_Cedar_Dark_Tex": ("#2b211b", 0.66, 0.0),
    "Mat_JP_Cedar_Timber": ("#b48554", 0.66, 0.0),
    "Mat_JP_Kawara_Roof": ("#21252d", 0.36, 0.14),
    "Mat_JP_Cream_Plaster": ("#efe8d8", 0.82, 0.0),
    "Mat_JP_Cloth_Indigo": ("#243a59", 0.85, 0.0),
    "Mat_JP_Granite_Dark": ("#3a3f46", 0.78, 0.02),
    "Mat_JP_Moss_Ground": ("#3f5e36", 0.90, 0.0),
}


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Helpers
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


def _resolve_onsen_pivot(layout: dict | None) -> tuple[float, float, float]:
    """Resolve `Prop_Onsen_Pool` Three.js pivot from layout dict or canonical default."""
    if isinstance(layout, dict):
        props = layout.get("props")
        if isinstance(props, dict) and "Prop_Onsen_Pool" in props:
            entry = props["Prop_Onsen_Pool"]
            p = entry.get("pivot") or entry.get("position") if isinstance(entry, dict) else entry
            if isinstance(p, (list, tuple)) and len(p) >= 3:
                return (float(p[0]), float(p[1]), float(p[2]))
        elif isinstance(props, list):
            for item in props:
                if isinstance(item, dict) and (item.get("nodeName") or item.get("name")) == "Prop_Onsen_Pool":
                    p = item.get("pivot") or item.get("position")
                    if isinstance(p, (list, tuple)) and len(p) >= 3:
                        return (float(p[0]), float(p[1]), float(p[2]))
    return DEFAULT_ONSEN_PIVOT_THREE


def _get_or_create_material(
    name: str,
    passed_mats: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse existing Blender material or build lean Principled BSDF fallback (Coat=0, Sheen=0)."""
    if isinstance(passed_mats, dict):
        mat_p = passed_mats.get(name)
        if mat_p is not None:
            return mat_p
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic = _FALLBACK_MATERIAL_SPECS[name]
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
    spec_tint = bsdf.inputs.get("Specular Tint")
    if spec_tint is not None:
        spec_tint.default_value = (1.0, 1.0, 1.0, 1.0)
    mat.diffuse_color = rgba
    return mat


def _resolve_materials(mats: dict[str, bpy.types.Material] | None) -> dict[str, bpy.types.Material]:
    return {name: _get_or_create_material(name, mats) for name in _FALLBACK_MATERIAL_SPECS}


# ---------------------------------------------------------------------------
# BMesh Primitives, Metric UV0 & Mesh Finalization
# ---------------------------------------------------------------------------


def _xf_matrix(
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
) -> Matrix:
    return Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()


def _add_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    *,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    prev = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    sx, sy, sz = float(size[0]), float(size[1]), float(size[2])
    for v in ret["verts"]:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    bmesh.ops.transform(bm, matrix=_xf_matrix(center, rot), verts=ret["verts"])
    faces = [f for f in bm.faces if f not in prev]
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_cylinder(
    bm: bmesh.types.BMesh,
    r_bottom: float,
    r_top: float,
    height: float,
    *,
    segments: int = 6,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    cap_ends: bool = True,
) -> list[bmesh.types.BMFace]:
    prev = set(bm.faces)
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=cap_ends,
        cap_tris=False,
        segments=max(3, int(segments)),
        radius1=float(r_bottom),
        radius2=float(r_top),
        depth=float(height),
    )
    bmesh.ops.transform(bm, matrix=_xf_matrix(center, rot), verts=ret["verts"])
    faces = [f for f in bm.faces if f not in prev]
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_rod_between(
    bm: bmesh.types.BMesh,
    p0: Vector,
    p1: Vector,
    radius: float,
    *,
    segments: int = 5,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a closed manifold bamboo/rope rod oriented cleanly from `p0` to `p1`."""
    delta = p1 - p0
    length = delta.length
    if length < 1e-4:
        return []
    mid = (p0 + p1) * 0.5
    quat = Vector((0.0, 0.0, 1.0)).rotation_difference(delta.normalized())
    prev = set(bm.faces)
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=max(3, int(segments)),
        radius1=float(radius),
        radius2=float(radius),
        depth=float(length),
    )
    xf = Matrix.Translation(mid) @ quat.to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xf, verts=ret["verts"])
    faces = [f for f in bm.faces if f not in prev]
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_shuro_nawa_knot(
    bm: bmesh.types.BMesh,
    center: Vector,
    tangent: Vector,
    normal: Vector,
    *,
    span: float = 0.095,
    thick: float = 0.022,
    mat_idx: int = 0,
) -> None:
    """Sculpt a crossed black palm-hemp (`shuro-nawa`) X-lashing knot oriented on a post."""
    t_dir = Vector((tangent.x, tangent.y, 0.0)).normalized()
    n_dir = Vector((normal.x, normal.y, 0.0)).normalized()
    up_dir = Vector((0.0, 0.0, 1.0))
    # Build local basis matrix (X=along screen, Y=normal to screen, Z=up)
    basis = Matrix((t_dir, n_dir, up_dir)).transposed().to_4x4()

    for tilt_deg in (34.0, -34.0):
        prev = set(bm.faces)
        ret = bmesh.ops.create_cone(
            bm,
            cap_ends=True,
            cap_tris=False,
            segments=3,
            radius1=thick * 0.72,
            radius2=thick * 0.72,
            depth=span,
        )
        local_xf = (
            Matrix.Translation(center)
            @ basis
            @ Euler((0.0, math.radians(90.0 + tilt_deg), 0.0), "XYZ").to_matrix().to_4x4()
            @ Matrix.Diagonal((1.0, 1.9, 1.0, 1.0))
        )
        bmesh.ops.transform(bm, matrix=local_xf, verts=ret["verts"])
        for f in bm.faces:
            if f not in prev:
                f.material_index = mat_idx


def _add_folded_garment(
    bm: bmesh.types.BMesh,
    size_xyz: Sequence[float],
    *,
    center: Sequence[float],
    rot: Sequence[float],
    mat_idx: int,
) -> None:
    """Create a plump folded yukata garment with softly tapered collar profile."""
    sx, sy, sz = float(size_xyz[0]), float(size_xyz[1]), float(size_xyz[2])
    hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
    # 6-vertex rounded rectangular profile extruded along X (20 tris, watertight)
    prof_yz = [
        (-hy * 0.88, -hz),
        (hy * 0.88, -hz),
        (hy, -hz * 0.15),
        (hy * 0.85, hz),
        (-hy * 0.85, hz),
        (-hy, -hz * 0.15),
    ]
    xf = _xf_matrix(center, rot)
    ring0 = [bm.verts.new(xf @ Vector((-hx, py, pz))) for py, pz in prof_yz]
    ring1 = [bm.verts.new(xf @ Vector((hx, py, pz))) for py, pz in prof_yz]

    n_p = len(prof_yz)
    for i in range(n_p):
        j = (i + 1) % n_p
        f = bm.faces.new((ring0[i], ring0[j], ring1[j], ring1[i]))
        f.material_index = mat_idx
    f_start = bm.faces.new(list(reversed(ring0)))
    f_start.material_index = mat_idx
    f_end = bm.faces.new(ring1)
    f_end.material_index = mat_idx


def _add_organic_lathe_stone(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    *,
    segments: int = 8,
    scale_xy: tuple[float, float] = (1.0, 1.0),
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot_z: float = 0.0,
    seed: int = 1,
    wobble_amp: float = 0.09,
    mat_idx: int = 0,
) -> None:
    """Revolve an organic river-smoothed granite stone or moss cushion with closed caps."""
    sx, sy = scale_xy
    xf = _xf_matrix(center, (0.0, 0.0, rot_z))
    rings: list[list[bmesh.types.BMVert]] = []
    for r_base, z_val in profile_rz:
        ring: list[bmesh.types.BMVert] = []
        for i in range(segments):
            ang = (2.0 * math.pi * i) / segments
            wob = 1.0 + wobble_amp * math.sin(ang * 2.0 + seed * 1.3) + 0.04 * math.cos(ang * 3.0 - seed)
            pt = xf @ Vector((math.cos(ang) * r_base * sx * wob, math.sin(ang) * r_base * sy * wob, z_val))
            ring.append(bm.verts.new(pt))
        rings.append(ring)

    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for i in range(segments):
            j = (i + 1) % segments
            f = bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            f.material_index = mat_idx

    f_bot = bm.faces.new(list(reversed(rings[0])))
    f_bot.material_index = mat_idx
    f_top = bm.faces.new(rings[-1])
    f_top.material_index = mat_idx


def _apply_metric_box_uv(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    default_scale: float = 1.0,
) -> None:
    """Assign clean metric UVMap (`UV0`) proportional to meters per material."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    scales = [
        _PBR_MATERIAL_UV_SCALE.get(m.name if m is not None else "", default_scale)
        for m in materials
    ]
    for f in bm.faces:
        s = scales[f.material_index] if 0 <= f.material_index < len(scales) else default_scale
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            co = loop.vert.co
            if nz >= nx and nz >= ny:
                loop[uv_layer].uv = (co.x * s, co.y * s)
            elif nx >= ny:
                loop[uv_layer].uv = (co.y * s, co.z * s)
            else:
                loop[uv_layer].uv = (co.x * s, co.z * s)


def _finalize_mesh_object(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object | None,
    *,
    location: Vector | tuple[float, float, float] = (0.0, 0.0, 0.0),
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
    sharp_angle_deg: float = 65.0,
) -> bpy.types.Object:
    """Recalculate outward normals, generate metric UV0, split sharp edges, and link to parent."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()

    # Keep seamless-PBR meshes strictly free of vertex color layers (0 COLOR_0 leaks!)
    for col_layer in list(bm.loops.layers.color):
        bm.loops.layers.color.remove(col_layer)

    _apply_metric_box_uv(bm, materials)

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
    return obj


# ---------------------------------------------------------------------------
# Sub-Builders for the 3 Onsen Micro-Detail Installations
# ---------------------------------------------------------------------------


def _build_onsen_screens(
    onsen_pivot_bl: Vector,
    parent: bpy.types.Object | None,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """1. Layered Kyoto `Yotsume-gaki` & `Kenninji-gaki` woven bamboo screens behind Onsen."""
    bm = bmesh.new()
    # 0 = dark charred cedar & black shuro-nawa knots; 1 = natural bamboo stalks/slats
    mat_list = [m["Mat_JP_Cedar_Dark_Tex"], m["Mat_JP_Bamboo_Stalk"]]

    # Delta relative to canonical Onsen pivot (-12.6, 0.0, -10.8) so layout offsets apply cleanly
    canon_bl = _three_to_blender(DEFAULT_ONSEN_PIVOT_THREE)
    offset_bl = onsen_pivot_bl - canon_bl

    def _p(x_three: float, z_three: float, h_up: float = 0.0) -> Vector:
        return _three_to_blender((x_three, h_up, z_three)) + offset_bl

    # --- A. West `Yotsume-gaki` Open 4-Eye Lattice Screen (X = -16.05, Z = -9.60..-11.40) ---
    west_posts_three = [(-16.05, -9.60), (-16.05, -10.50), (-16.05, -11.40)]
    west_h = 1.66
    for wx, wz in west_posts_three:
        pc = _p(wx, wz, west_h * 0.5 - 0.015)
        _add_box(bm, (0.068, 0.068, west_h + 0.05), center=pc, rot=(0.0, 0.0, math.radians(15.0)), mat_idx=0)

    # 2 horizontal rails + top bamboo cap spanning West screen
    for hz in (0.52, 1.16):
        _add_rod_between(bm, _p(-16.01, -9.55, hz), _p(-16.01, -11.45, hz), 0.021, segments=4, mat_idx=1)
    _add_rod_between(bm, _p(-16.05, -9.53, west_h - 0.02), _p(-16.05, -11.47, west_h - 0.02), 0.030, segments=4, mat_idx=1)

    # 2 centered vertical bamboo lattice poles (1 per bay -> crisp 4-eye Kyoto grid)
    for vz in (-10.05, -10.95):
        _add_rod_between(bm, _p(-16.04, vz, -0.02), _p(-16.04, vz, west_h - 0.03), 0.018, segments=4, mat_idx=1)

    # 2 shuro-nawa black hemp-rope X-knots on West posts
    for kz in (-9.60, -10.50):
        _add_shuro_nawa_knot(
            bm,
            _p(-16.02, kz, 1.16),
            tangent=Vector((0.0, 1.0, 0.0)),
            normal=Vector((1.0, 0.0, 0.0)),
            mat_idx=0,
        )

    # --- B. North Rim Layered `Yotsume-gaki` Wings + Tall Center `Kenninji-gaki` Privacy Screen ---
    north_posts_three = [
        (-15.32, -13.86, 2.04),  # N0: NW Yotsume end (peeks above 1.88m inner fence)
        (-13.78, -14.52, 2.22),  # N1: Center Kenninji West post
        (-12.12, -14.52, 2.22),  # N2: Center Kenninji East post
        (-10.75, -14.16, 2.04),  # N3: NE Yotsume end
    ]
    for nx, nz, nh in north_posts_three:
        pc = _p(nx, nz, nh * 0.5 - 0.015)
        _add_box(bm, (0.074, 0.074, nh + 0.05), center=pc, mat_idx=0)

    # Center Bay (N1 -> N2): Tall `Kenninji-gaki` split-bamboo privacy wall rising above inner fence
    p_n1 = _p(-13.78, -14.52, 0.0)
    p_n2 = _p(-12.12, -14.52, 0.0)
    bay_c = (p_n1 + p_n2) * 0.5
    bay_len = (p_n2 - p_n1).length
    kennin_h = 2.16
    # Core woven split-bamboo privacy panel
    _add_box(bm, (bay_len - 0.06, 0.042, kennin_h - 0.06), center=(bay_c.x, bay_c.y, kennin_h * 0.5), mat_idx=1)
    # 3 vertical bamboo rib poles along pool-facing front (-Y_bl) for deep twilight chiaroscuro
    for ri in range(3):
        frac = (ri + 0.5) / 3.0
        rx = p_n1.x + (p_n2.x - p_n1.x) * frac
        _add_rod_between(bm, Vector((rx, bay_c.y - 0.022, -0.02)), Vector((rx, bay_c.y - 0.022, kennin_h - 0.04)), 0.024, segments=4, mat_idx=1)
    # 2 horizontal `dobuchi` clamp rails + top rounded `tamabuchi` cap
    for hz in (0.76, 1.94):
        _add_rod_between(bm, Vector((p_n1.x - 0.02, bay_c.y - 0.036, hz)), Vector((p_n2.x + 0.02, bay_c.y - 0.036, hz)), 0.025, segments=4, mat_idx=1)
    _add_rod_between(bm, Vector((p_n1.x - 0.05, bay_c.y, kennin_h - 0.01)), Vector((p_n2.x + 0.05, bay_c.y, kennin_h - 0.01)), 0.036, segments=4, mat_idx=1)

    # Flanking NW & NE `Yotsume-gaki` Open Lattice Wings (upper band visible over inner fence!)
    wings = [
        (north_posts_three[0], north_posts_three[1], 2.00),
        (north_posts_three[2], north_posts_three[3], 2.00),
    ]
    for (ax, az, _), (bx, bz, _), wh in wings:
        pa = _p(ax, az, 0.0)
        pb = _p(bx, bz, 0.0)
        seg = pb - pa
        tang = Vector((seg.x, seg.y, 0.0)).normalized()
        inward_n = Vector((tang.y, -tang.x, 0.0)).normalized()  # points South toward pool (-Y_bl)
        if inward_n.y > 0:
            inward_n = -inward_n

        # 2 horizontal bamboo rails (lower + upper peeking band) + top split cap
        for hz in (0.96, 1.72):
            _add_rod_between(
                bm,
                pa + inward_n * 0.028 + Vector((0.0, 0.0, hz)),
                pb + inward_n * 0.028 + Vector((0.0, 0.0, hz)),
                0.021,
                segments=4,
                mat_idx=1,
            )
        _add_rod_between(
            bm,
            pa - tang * 0.03 + Vector((0.0, 0.0, wh - 0.02)),
            pb + tang * 0.03 + Vector((0.0, 0.0, wh - 0.02)),
            0.030,
            segments=4,
            mat_idx=1,
        )
        # 2 vertical lattice rods per wing
        for frac in (0.34, 0.66):
            vp = pa.lerp(pb, frac)
            _add_rod_between(bm, vp + Vector((0.0, 0.0, -0.02)), vp + Vector((0.0, 0.0, wh - 0.03)), 0.018, segments=4, mat_idx=1)

    # 3 shuro-nawa black hemp-rope X-knots on North upper rails (visible over inner fence!)
    for kx, kz, kh in (
        (-13.78, -14.52, 1.94),
        (-12.12, -14.52, 1.94),
        (-15.32, -13.86, 1.72),
    ):
        _add_shuro_nawa_knot(
            bm,
            _p(kx, kz - 0.02, kh),
            tangent=Vector((1.0, 0.0, 0.0)),
            normal=Vector((0.0, -1.0, 0.0)),
            mat_idx=0,
        )

    return _finalize_mesh_object(
        bm,
        "Detail_18_Onsen_Screens",
        mat_list,
        parent,
        sharp_angle_deg=66.0,
    )


def _build_datsuijo_rack(
    onsen_pivot_bl: Vector,
    parent: bpy.types.Object | None,
    m: dict[str, bpy.types.Material],
) -> list[bpy.types.Object]:
    """2. Covered cedar towel & yukata changing rack (`datsuijo`) + 2 folded yukata stacks."""
    # Exact Onsen cedar deck transform from `build_japan_landmarks.py` (top Y = 0.28m):
    # deck_cx, deck_cy = 1.92, -1.78, rot = -42 deg around Blender Z
    deck_cx, deck_cy = 1.92, -1.78
    deck_rot = math.radians(-42.0)
    cd, sd = math.cos(deck_rot), math.sin(deck_rot)
    deck_top_h = 0.28

    # Tucked cleanly onto the far north-east cedar deck corner (`lx = +0.54, ly = +0.49`),
    # giving >= 0.14m clearance from Bath Stool, >= 0.22m from Noren Post, and 0.73m below camera ray!
    shelf_lx, shelf_ly = 0.54, 0.49
    shelf_center_bl = onsen_pivot_bl + Vector((
        deck_cx + shelf_lx * cd - shelf_ly * sd,
        deck_cy + shelf_lx * sd + shelf_ly * cd,
        deck_top_h,
    ))

    # --- Part 2A: Cedar Alcove Rack + Smoked Kawara Tile Gable Roof ---
    bm_shelf = bmesh.new()
    # 0 = Mat_JP_Cedar_Timber, 1 = Mat_JP_Kawara_Roof, 2 = Mat_JP_Cedar_Dark_Tex
    shelf_mats = [m["Mat_JP_Cedar_Timber"], m["Mat_JP_Kawara_Roof"], m["Mat_JP_Cedar_Dark_Tex"]]

    w_s, d_s = 0.50, 0.26
    post_h = 0.62
    px_off = w_s * 0.5 - 0.022
    py_off = d_s * 0.5 - 0.022

    # 4 slender chamfered cedar posts grounded cleanly into deck surface (-0.004m embed)
    for sx in (-px_off, px_off):
        for sy in (-py_off, py_off):
            _add_box(bm_shelf, (0.036, 0.036, post_h + 0.008), center=(sx, sy, post_h * 0.5 - 0.002), mat_idx=0)

    # Bottom sandal/basket shelf (+0.07m) + middle shelf (+0.25m) + upper yukata shelf (+0.43m)
    _add_box(bm_shelf, (w_s - 0.02, d_s - 0.02, 0.020), center=(0.0, 0.0, 0.07), mat_idx=0)
    _add_box(bm_shelf, (w_s - 0.02, d_s - 0.02, 0.020), center=(0.0, 0.0, 0.25), mat_idx=0)
    _add_box(bm_shelf, (w_s - 0.02, d_s - 0.03, 0.020), center=(0.0, 0.0, 0.43), mat_idx=0)

    # Dark-cedar rear lattice rail (+ly back) keeping front & sides open to hero camera
    _add_box(bm_shelf, (0.048, 0.016, 0.46), center=(0.0, py_off + 0.002, 0.30), mat_idx=2)

    # Overhanging smoked Kawara tile gable roof (generous headroom above +0.43m yukata shelf)
    eave_z = 0.62
    ridge_z = 0.72
    roof_w = 0.58
    roof_slope_d = 0.205
    roof_pitch = math.atan2(ridge_z - eave_z, d_s * 0.5 + 0.045)
    for sy in (-1.0, 1.0):
        _add_box(
            bm_shelf,
            (roof_w, roof_slope_d, 0.022),
            center=(0.0, sy * 0.088, (eave_z + ridge_z) * 0.5),
            rot=(-sy * roof_pitch, 0.0, 0.0),
            mat_idx=1,
        )
    # Kawara ridge tile cap
    _add_box(bm_shelf, (roof_w + 0.02, 0.052, 0.032), center=(0.0, 0.0, ridge_z + 0.008), mat_idx=1)

    shelf_obj = _finalize_mesh_object(
        bm_shelf,
        "Detail_18_Datsuijo_Shelf",
        shelf_mats,
        parent,
        location=shelf_center_bl,
        rotation=(0.0, 0.0, deck_rot),
        sharp_angle_deg=55.0,
    )

    # --- Part 2B: 2 Neatly Folded Indigo / Cream Yukata Stacks (separate COLOR_0-safe mesh!) ---
    bm_yukata = bmesh.new()
    # 0 = Mat_JP_Cloth_Indigo, 1 = Mat_JP_Cream_Plaster
    yukata_mats = [m["Mat_JP_Cloth_Indigo"], m["Mat_JP_Cream_Plaster"]]

    # Both stacks side-by-side on the open +0.43m yukata shelf so hero camera sees both clearly!
    shelf_top_z = 0.440
    # Left Stack (`lx = -0.105`): Indigo base yukata + Cream folded yukata + Indigo sash
    _add_folded_garment(bm_yukata, (0.180, 0.168, 0.034), center=(-0.105, -0.008, shelf_top_z + 0.017), rot=(0.0, 0.0, 0.05), mat_idx=0)
    _add_folded_garment(bm_yukata, (0.165, 0.154, 0.030), center=(-0.105, -0.008, shelf_top_z + 0.049), rot=(0.0, 0.0, -0.06), mat_idx=1)
    _add_box(bm_yukata, (0.040, 0.160, 0.010), center=(-0.105, -0.008, shelf_top_z + 0.068), rot=(0.0, 0.0, -0.06), mat_idx=0)

    # Right Stack (`lx = +0.105`): Cream base yukata + Indigo folded yukata + Cream sash
    _add_folded_garment(bm_yukata, (0.180, 0.168, 0.034), center=(0.105, -0.008, shelf_top_z + 0.017), rot=(0.0, 0.0, -0.04), mat_idx=1)
    _add_folded_garment(bm_yukata, (0.165, 0.154, 0.030), center=(0.105, -0.008, shelf_top_z + 0.049), rot=(0.0, 0.0, 0.07), mat_idx=0)
    _add_box(bm_yukata, (0.040, 0.160, 0.010), center=(0.105, -0.008, shelf_top_z + 0.068), rot=(0.0, 0.0, 0.07), mat_idx=1)

    yukata_obj = _finalize_mesh_object(
        bm_yukata,
        "Detail_18_Yukata_Stacks",
        yukata_mats,
        parent,
        location=shelf_center_bl,
        rotation=(0.0, 0.0, deck_rot),
        sharp_angle_deg=55.0,
    )

    return [shelf_obj, yukata_obj]


def _build_foot_washing_stones(
    onsen_pivot_bl: Vector,
    parent: bpy.types.Object | None,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """3. Two smooth mossy granite foot-washing stones beside the cedar deck entrance."""
    bm = bmesh.new()
    # 0 = Mat_JP_Granite_Dark, 1 = Mat_JP_Moss_Ground
    stone_mats = [m["Mat_JP_Granite_Dark"], m["Mat_JP_Moss_Ground"]]

    canon_bl = _three_to_blender(DEFAULT_ONSEN_PIVOT_THREE)
    offset_bl = onsen_pivot_bl - canon_bl

    # Grounded at Y=0.0 outside the Hinoki entry step toe, clear of Yukimi lantern & stepping stones
    stone_specs = [
        # (three_x, three_z, scale_xy, height, rot_z, moss_offset_xy_bl, seed)
        (-11.60, -8.06, (0.21, 0.17), 0.082, 0.38, (-0.10, -0.05), 11),
        (-11.18, -7.70, (0.19, 0.16), 0.074, -0.28, (0.09, -0.05), 23),
    ]

    for sx, sz, scale_xy, h_stone, rz, moss_off, seed in stone_specs:
        base_bl = _three_to_blender((sx, 0.0, sz)) + offset_bl
        # Smooth river-worn flat-topped granite foot-washing stone (embedded -0.018m into moss)
        stone_prof = [
            (0.94, -0.018),
            (1.00, h_stone * 0.52),
            (0.68, h_stone),
        ]
        _add_organic_lathe_stone(
            bm,
            stone_prof,
            segments=7,
            scale_xy=scale_xy,
            center=(base_bl.x, base_bl.y, 0.0),
            rot_z=rz,
            seed=seed,
            wobble_amp=0.08,
            mat_idx=0,
        )
        # Velvet moss cushion hugging the upper shoulder & edge of each granite stone
        moss_prof = [
            (0.105, -0.005),
            (0.068, h_stone * 0.86),
        ]
        _add_organic_lathe_stone(
            bm,
            moss_prof,
            segments=6,
            scale_xy=(1.20, 0.88),
            center=(base_bl.x + moss_off[0], base_bl.y + moss_off[1], 0.0),
            rot_z=rz + 0.5,
            seed=seed + 5,
            wobble_amp=0.10,
            mat_idx=1,
        )

    return _finalize_mesh_object(
        bm,
        "Detail_18_Foot_Stones",
        stone_mats,
        parent,
        sharp_angle_deg=65.0,
    )


# ---------------------------------------------------------------------------
# Public Contract Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> list[bpy.types.Object]:
    """Build Detail Pack 18 (Onsen bamboo screens, Datsuijo shelf + yukatas, foot-washing stones).

    Parents all `Detail_18_*` objects to `groups["Japan_Static"]`.
    """
    if not isinstance(groups, dict) or groups.get("Japan_Static") is None:
        raise RuntimeError("build_detail requires groups['Japan_Static'] parent object.")

    parent = groups["Japan_Static"]
    resolved_mats = _resolve_materials(mats)
    onsen_pivot_bl = _three_to_blender(_resolve_onsen_pivot(layout))

    created: list[bpy.types.Object] = []
    created.append(_build_onsen_screens(onsen_pivot_bl, parent, resolved_mats))
    created.extend(_build_datsuijo_rack(onsen_pivot_bl, parent, resolved_mats))
    created.append(_build_foot_washing_stones(onsen_pivot_bl, parent, resolved_mats))
    return created


# ---------------------------------------------------------------------------
# Standalone Verification Entrypoint
# ---------------------------------------------------------------------------


def _count_tris(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _world_bbox_three(objs: Sequence[bpy.types.Object]) -> tuple[list[float], list[float]]:
    bpy.context.view_layer.update()
    b_min = [1e9, 1e9, 1e9]
    b_max = [-1e9, -1e9, -1e9]
    for obj in objs:
        if obj.type != "MESH" or obj.data is None:
            continue
        mw = obj.matrix_world
        for v in obj.data.vertices:
            tx, ty, tz = _blender_to_three(mw @ v.co)
            b_min[0] = min(b_min[0], tx)
            b_min[1] = min(b_min[1], ty)
            b_min[2] = min(b_min[2], tz)
            b_max[0] = max(b_max[0], tx)
            b_max[1] = max(b_max[1], ty)
            b_max[2] = max(b_max[2], tz)
    return b_min, b_max


def _verify_standalone() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    japan_static = bpy.data.objects.new("Japan_Static", None)
    scene.collection.objects.link(japan_static)
    groups = {"Japan_Static": japan_static}

    layout: dict[str, Any] = {}
    if _DEFAULT_LAYOUT_PATH.exists():
        layout = json.loads(_DEFAULT_LAYOUT_PATH.read_text(encoding="utf-8"))

    objs = build_detail(layout, groups)
    total_tris = 0
    used_mats: set[str] = set()
    print("[Detail_18] Standalone Verification:")
    for obj in objs:
        tris = _count_tris(obj)
        total_tris += tris
        assert obj.parent == japan_static, f"{obj.name} not parented to Japan_Static"
        assert obj.name.startswith("Detail_18_"), f"Invalid name {obj.name}"
        mesh = obj.data
        assert mesh is not None and len(mesh.uv_layers) >= 1 and "UVMap" in mesh.uv_layers, (
            f"{obj.name} missing UVMap"
        )
        # Verify outward normals & no non-zero-area degenerate UVs
        uv_data = mesh.uv_layers["UVMap"].data
        uv_span_u = max(uv_data[i].uv[0] for i in range(len(uv_data))) - min(uv_data[i].uv[0] for i in range(len(uv_data)))
        assert uv_span_u > 0.02, f"{obj.name} has degenerate UV0 span {uv_span_u}"
        for m in mesh.materials:
            if m is not None:
                used_mats.add(m.name)
                if m.node_tree:
                    for n in m.node_tree.nodes:
                        if n.type == "BSDF_PRINCIPLED":
                            assert abs(float(n.inputs["Coat Weight"].default_value)) < 1e-5
                            assert abs(float(n.inputs["Sheen Weight"].default_value)) < 1e-5
                            assert abs(float(n.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-5
        # Verify closed manifold normals point outward (signed volume > 0)
        bm_chk = bmesh.new()
        bm_chk.from_mesh(mesh)
        vol = bm_chk.calc_volume(signed=True)
        bm_chk.free()
        assert vol > 0.0, f"{obj.name} inverted/negative signed volume ({vol:.6f})"
        print(f"  - {obj.name:28s}: {tris:4d} tris, signed_vol={vol:.5f}, mats={[m.name for m in mesh.materials]}")

    b_min, b_max = _world_bbox_three(objs)
    assert 450 <= total_tris <= 800, f"Triangle budget out of range [450..800]: {total_tris}"
    # Strict Cabin Cutout clearance check: X[-8.08..8.08], Z[-7.58..7.58]
    assert b_max[0] < -8.08, f"Penetrates Cabin Cutout X: maxX={b_max[0]:.3f}"

    print(
        f"  Total Tris: {total_tris} (budget 450-800 OK)\n"
        f"  Materials ({len(used_mats)}): {sorted(used_mats)}\n"
        f"  Three.js World BBox: X[{b_min[0]:.3f}..{b_max[0]:.3f}], "
        f"Y[{b_min[1]:.3f}..{b_max[1]:.3f}], Z[{b_min[2]:.3f}..{b_max[2]:.3f}]"
    )


if __name__ == "__main__":
    _verify_standalone()
