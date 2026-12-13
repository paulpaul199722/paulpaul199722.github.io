"""Blender 5.3 Detail Sculptor: Midnight Vending Corner Vignette (`Detail_02_*`).

Builds 4 cohesive Kyoto roadside details beside `Prop_Vending_Machine`
(Three.js pivot `(3.4, 0.0, 10.6)`, `-28 deg` Y; strictly outside Cabin Cutout
`Z >= 8.2` Three.js and clear of stepping stones and recycle bin):

1. `Detail_02_Rest_Bench`      — Slatted cedar nocturnal rest bench (~X=5.04, Z=11.05)
                                 with bevelled planks, mortised legs, wedged through-tenon
                                 joinery, and 2 tiny resting warm-coffee drink cans.
2. `Detail_02_Bottle_Crate`    — Wooden bottle crate tucked neatly near the vending
                                 recycling bin with cedar slats, vermilion rim & bottles.
3. `Detail_02_Umbrella_Stand`  — Slim blackened-steel umbrella stand beside the left flank
                                 holding 2 folded Kyoto umbrellas (vermilion & cream/cedar).
4. `Detail_02_Curb_Bumpers`    — 2 low chamfered granite curb wheel-stops grounding the
                                 roadside vending vignette.

Public entrypoint:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list:
"""

from __future__ import annotations

import math
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Material Palette & PBR UV Scales (Strictly Existing Sanctuary Material Names)
# ---------------------------------------------------------------------------

ALLOWED_MATERIAL_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Cedar_Timber": ("#b88a58", 0.66, 0.0),
    "Mat_JP_Cedar_Dark_Tex": ("#524236", 0.66, 0.0),
    "Mat_JP_Granite_Stone": ("#7d807b", 0.78, 0.02),
    "Mat_JP_Granite_Dark": ("#3a3e44", 0.78, 0.02),
    "Mat_JP_Vermilion_Lacquer": ("#b82e1f", 0.40, 0.04),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
    "Mat_JP_Cream_Plaster": ("#e8dfd0", 0.72, 0.0),
}

_METRIC_UV_SCALES: dict[str, float] = {
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Gold_Brass": 1.00,
    "Mat_JP_Cream_Plaster": 1.00,
}

_DEFAULT_VENDING_PIVOT_THREE: tuple[float, float, float] = (3.4, 0.0, 10.6)
_DEFAULT_VENDING_ROT_Y_DEG: float = -28.0


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Resolution Helpers
# ---------------------------------------------------------------------------


def _three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) [+Y up, +Z front] to Blender (x, -z, y)."""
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
    h = hex_color.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        float(alpha),
    )


def _resolve_vending_transform(layout: dict | None) -> tuple[tuple[float, float, float], float]:
    """Resolve Prop_Vending_Machine pivot (Three.js) and Y-rotation (deg)."""
    pivot = _DEFAULT_VENDING_PIVOT_THREE
    rot_deg = _DEFAULT_VENDING_ROT_Y_DEG
    if not isinstance(layout, dict):
        return pivot, rot_deg

    props = layout.get("props")
    entry: dict | None = None
    if isinstance(props, dict) and "Prop_Vending_Machine" in props:
        raw = props["Prop_Vending_Machine"]
        if isinstance(raw, dict):
            entry = raw
        elif isinstance(raw, (list, tuple)) and len(raw) >= 3:
            pivot = (float(raw[0]), float(raw[1]), float(raw[2]))
    elif isinstance(props, list):
        for item in props:
            if isinstance(item, dict) and (item.get("nodeName") or item.get("name")) == "Prop_Vending_Machine":
                entry = item
                break

    if entry is not None:
        pos = entry.get("pivot") or entry.get("position")
        if isinstance(pos, (list, tuple)) and len(pos) >= 3:
            pivot = (float(pos[0]), float(pos[1]), float(pos[2]))
        if "rotationYDeg" in entry:
            rot_deg = float(entry["rotationYDeg"])
    return pivot, rot_deg


def _get_or_create_sanctuary_material(
    name: str,
    passed_mats: dict[str, Any] | None,
) -> bpy.types.Material:
    """Reuse existing material from `mats` or `bpy.data.materials`, else lean Principled BSDF."""
    if name not in ALLOWED_MATERIAL_SPECS:
        raise ValueError(f"Material `{name}` is not in allowed sanctuary materials")

    if isinstance(passed_mats, dict):
        direct = passed_mats.get(name)
        if isinstance(direct, bpy.types.Material):
            return direct
        for candidate in passed_mats.values():
            if isinstance(candidate, bpy.types.Material) and candidate.name == name:
                return candidate

    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_color, roughness, metallic = ALLOWED_MATERIAL_SPECS[name]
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

    rgba = _hex_to_linear_rgba(hex_color, 1.0)
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = float(metallic)
    for sock_name, val in (
        ("Coat Weight", 0.0),
        ("Sheen Weight", 0.0),
        ("Specular IOR Level", 0.5),
    ):
        sock = bsdf.inputs.get(sock_name)
        if sock is not None:
            sock.default_value = val

    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


def _resolve_materials(passed_mats: dict[str, Any] | None) -> dict[str, bpy.types.Material]:
    return {
        "cedar_timber": _get_or_create_sanctuary_material("Mat_JP_Cedar_Timber", passed_mats),
        "cedar_dark": _get_or_create_sanctuary_material("Mat_JP_Cedar_Dark_Tex", passed_mats),
        "granite_stone": _get_or_create_sanctuary_material("Mat_JP_Granite_Stone", passed_mats),
        "granite_dark": _get_or_create_sanctuary_material("Mat_JP_Granite_Dark", passed_mats),
        "vermilion": _get_or_create_sanctuary_material("Mat_JP_Vermilion_Lacquer", passed_mats),
        "gold_brass": _get_or_create_sanctuary_material("Mat_JP_Gold_Brass", passed_mats),
        "cream_plaster": _get_or_create_sanctuary_material("Mat_JP_Cream_Plaster", passed_mats),
    }


def _ensure_japan_static_group(groups: dict[str, Any]) -> bpy.types.Object:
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
# Low-Poly Architectural BMesh Primitives (Outward Normals + Metric UVs)
# ---------------------------------------------------------------------------


def _xf_matrix(
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
) -> Matrix:
    return Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()


def _tag_faces_grain_axis(
    bm: bmesh.types.BMesh,
    faces: Sequence[bmesh.types.BMFace],
    grain_along_x: bool,
) -> None:
    layer = bm.faces.layers.int.get("_grain_x")
    if layer is None:
        layer = bm.faces.layers.int.new("_grain_x")
    val = 1 if grain_along_x else 0
    for f in faces:
        if f.is_valid:
            f[layer] = val


def _add_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    *,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    grain_along_x: bool = False,
) -> list[bmesh.types.BMFace]:
    prev = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    sx, sy, sz = float(size[0]), float(size[1]), float(size[2])
    for v in verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    bmesh.ops.transform(bm, matrix=_xf_matrix(center, rot), verts=verts)
    faces = [f for f in bm.faces if f not in prev]
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    for f in faces:
        f.material_index = mat_idx
    _tag_faces_grain_axis(bm, faces, grain_along_x)
    return faces


def _add_extruded_profile_x(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    profile_yz: Sequence[tuple[float, float]],
    *,
    mat_idx: int = 0,
    grain_along_x: bool = True,
) -> list[bmesh.types.BMFace]:
    """Extrude a CCW (y, z) cross-section along X from x0 to x1 with outward normals."""
    prev = set(bm.faces)
    r0 = [bm.verts.new((x0, float(py), float(pz))) for py, pz in profile_yz]
    r1 = [bm.verts.new((x1, float(py), float(pz))) for py, pz in profile_yz]
    n = len(profile_yz)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((r0[i], r1[i], r1[j], r0[j]))
    bm.faces.new(tuple(reversed(r0)))
    bm.faces.new(tuple(r1))
    faces = [f for f in bm.faces if f not in prev]
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    for f in faces:
        f.material_index = mat_idx
    _tag_faces_grain_axis(bm, faces, grain_along_x)
    return faces


def _add_rect_collar(
    bm: bmesh.types.BMesh,
    outer_w: float,
    outer_d: float,
    thickness: float,
    height: float,
    *,
    z_bottom: float = 0.0,
    mat_idx: int = 0,
    grain_along_x: bool = False,
) -> list[bmesh.types.BMFace]:
    """Create a watertight hollow rectangular frame loop (32 tris, zero corner overlaps)."""
    prev = set(bm.faces)
    ox, oy = outer_w * 0.5, outer_d * 0.5
    ix, iy = max(0.005, ox - thickness), max(0.005, oy - thickness)
    zb, zt = z_bottom, z_bottom + height

    outer_xy = [(-ox, -oy), (ox, -oy), (ox, oy), (-ox, oy)]
    inner_xy = [(-ix, -iy), (ix, -iy), (ix, iy), (-ix, iy)]

    ob = [bm.verts.new((x, y, zb)) for x, y in outer_xy]
    ot = [bm.verts.new((x, y, zt)) for x, y in outer_xy]
    ib = [bm.verts.new((x, y, zb)) for x, y in inner_xy]
    it = [bm.verts.new((x, y, zt)) for x, y in inner_xy]

    for k in range(4):
        kn = (k + 1) % 4
        bm.faces.new((ob[k], ob[kn], ot[kn], ot[k]))  # outer wall
        bm.faces.new((ib[kn], ib[k], it[k], it[kn]))  # inner wall
        bm.faces.new((ot[k], ot[kn], it[kn], it[k]))  # top rim
        bm.faces.new((ib[k], ib[kn], ob[kn], ob[k]))  # bottom rim

    faces = [f for f in bm.faces if f not in prev]
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    for f in faces:
        f.material_index = mat_idx
    _tag_faces_grain_axis(bm, faces, grain_along_x)
    return faces


def _add_lathe_rings(
    bm: bmesh.types.BMesh,
    rings_rz: Sequence[tuple[float, float]],
    *,
    segments: int = 6,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    cap_bottom: bool = True,
    cap_top: bool = True,
) -> list[bmesh.types.BMFace]:
    """Create a closed watertight radial profile from (radius, z_rel) stations."""
    prev = set(bm.faces)
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, z_rel in rings_rz:
        ring = []
        for s in range(segments):
            ang = math.tau * s / segments
            ring.append(bm.verts.new((math.cos(ang) * rad, math.sin(ang) * rad, z_rel)))
        rings.append(ring)

    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
    if cap_bottom and rings:
        bm.faces.new(tuple(reversed(rings[0])))
    if cap_top and rings:
        bm.faces.new(tuple(rings[-1]))

    verts = [v for ring in rings for v in ring]
    bmesh.ops.transform(bm, matrix=_xf_matrix(center, rot), verts=verts)
    faces = [f for f in bm.faces if f not in prev]
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    for f in faces:
        f.material_index = mat_idx
    return faces


def _add_swept_tube(
    bm: bmesh.types.BMesh,
    points: Sequence[Sequence[float]],
    radius: float,
    *,
    sides: int = 4,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Sweep a closed polygonal tube along a 3D polyline (for curved umbrella handles)."""
    prev = set(bm.faces)
    pts = [Vector(p) for p in points]
    tans: list[Vector] = []
    for i in range(len(pts)):
        if i == 0:
            t = pts[1] - pts[0]
        elif i == len(pts) - 1:
            t = pts[-1] - pts[-2]
        else:
            t = pts[i + 1] - pts[i - 1]
        tans.append(t.normalized() if t.length > 1e-6 else Vector((0.0, 0.0, 1.0)))

    t0 = tans[0]
    ref = Vector((0.0, 1.0, 0.0)) if abs(t0.y) < 0.85 else Vector((1.0, 0.0, 0.0))
    u_ax = t0.cross(ref).normalized()
    v_ax = t0.cross(u_ax).normalized()

    rings: list[list[bmesh.types.BMVert]] = []
    for i, (pt, tan) in enumerate(zip(pts, tans)):
        if i > 0:
            prev_t = tans[i - 1]
            axis = prev_t.cross(tan)
            sa = axis.length
            ca = max(-1.0, min(1.0, prev_t.dot(tan)))
            if sa > 1e-5:
                u_ax = (Matrix.Rotation(math.atan2(sa, ca), 3, axis.normalized()) @ u_ax).normalized()
            u_ax = (u_ax - tan * u_ax.dot(tan)).normalized()
            v_ax = tan.cross(u_ax).normalized()
        ring = []
        for s in range(sides):
            ang = math.tau * s / sides + math.pi * 0.25
            ring.append(bm.verts.new(pt + (u_ax * math.cos(ang) + v_ax * math.sin(ang)) * radius))
        rings.append(ring)

    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(sides):
            sn = (s + 1) % sides
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
    bm.faces.new(tuple(reversed(rings[0])))
    bm.faces.new(tuple(rings[-1]))

    faces = [f for f in bm.faces if f not in prev]
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    for f in faces:
        f.material_index = mat_idx
    return faces


def _apply_metric_box_uv(bm: bmesh.types.BMesh, materials: Sequence[bpy.types.Material]) -> None:
    """Assign clean metric UVMap; aligns horizontal cedar slats so grain runs along length."""
    uv_layer = bm.loops.layers.uv.get("UVMap")
    if uv_layer is None:
        uv_layer = bm.loops.layers.uv.new("UVMap")
    grain_layer = bm.faces.layers.int.get("_grain_x")

    mat_scales = [
        _METRIC_UV_SCALES.get(m.name if m is not None else "", 1.0)
        for m in materials
    ]
    for f in bm.faces:
        s = mat_scales[f.material_index] if 0 <= f.material_index < len(mat_scales) else 1.0
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        gx = bool(grain_layer is not None and f[grain_layer] == 1)
        for loop in f.loops:
            co = loop.vert.co
            if nz >= nx and nz >= ny:
                # Horizontal top/bottom: Japan_Cedar_Albedo grain runs along V -> map X to V when grain_along_x
                loop[uv_layer].uv = (co.y * s, co.x * s) if gx else (co.x * s, co.y * s)
            elif nx >= ny:
                loop[uv_layer].uv = (co.y * s, co.z * s)
            else:
                # Front/back vertical side: map X to V when horizontal rail grain_along_x
                loop[uv_layer].uv = (co.z * s, co.x * s) if gx else (co.x * s, co.z * s)


def _finalize_detail_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent_group: bpy.types.Object,
    *,
    location_three: Sequence[float],
    rot_z_deg: float = 0.0,
    sharp_angle_deg: float = 48.0,
) -> bpy.types.Object:
    """Finalize BMesh with metric UVMap, crisp split creases, zero COLOR_0, and clean parenting."""
    # Ensure strictly zero stray vertex-color layers (avoids COLOR_0 leakage on seamless PBR/metal)
    for col_layer in list(bm.loops.layers.color):
        bm.loops.layers.color.remove(col_layer)

    _apply_metric_box_uv(bm, materials)

    grain_layer = bm.faces.layers.int.get("_grain_x")
    if grain_layer is not None:
        bm.faces.layers.int.remove(grain_layer)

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
    obj.location = _three_to_blender(location_three)
    obj.rotation_euler = Euler((0.0, 0.0, math.radians(rot_z_deg)), "XYZ")
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent_group
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# 1. Detail_02_Rest_Bench (~X=5.04, Z=11.05, beside Vending & Stepping Path)
# ---------------------------------------------------------------------------


def _build_rest_bench(
    parent_group: bpy.types.Object,
    m: dict[str, bpy.types.Material],
    vending_pivot: tuple[float, float, float],
) -> bpy.types.Object:
    """Slatted cedar nocturnal rest bench with bevelled planks, mortised legs, and 2 coffee cans."""
    # Offset +1.64m X, +0.45m Z from Prop_Vending_Machine (3.4, 0, 10.6) -> ~(5.04, 0.0, 11.05)
    # Parallels the Stone E -> Stone F stepping stone path (+16.5 deg) while clearing bin & stones.
    bench_pos = (vending_pivot[0] + 1.64, 0.0, vending_pivot[2] + 0.45)
    bm = bmesh.new()
    mat_list = [
        m["cedar_timber"],  # 0: bevelled cedar seat slats & wedged tenon ends
        m["cedar_dark"],    # 1: mortised legs, aprons, stretcher & dark-roast coffee can
        m["gold_brass"],    # 2: gold canned coffee & espresso can top rim
    ]

    # 1. 4 bevelled cedar seat planks (1.02m L x 0.074m W x 0.030m H; z=0.380..0.410m)
    # 6-point chamfered top shoulder profile extruded along X (20 tris/plank -> 80 tris total)
    half_w = 0.037
    chamfer = 0.006
    z_bot, z_top = 0.380, 0.410
    plank_profile = (
        (-half_w, z_bot),
        (half_w, z_bot),
        (half_w, z_top - chamfer),
        (half_w - chamfer, z_top),
        (-half_w + chamfer, z_top),
        (-half_w, z_top - chamfer),
    )
    for py in (-0.132, -0.044, 0.044, 0.132):
        prof_shifted = [(py + y, z) for y, z in plank_profile]
        _add_extruded_profile_x(bm, -0.51, 0.51, prof_shifted, mat_idx=0, grain_along_x=True)

    # 2. Mortised dark-cedar H-frame legs, cross-bearers, lower tie-rails & wedged through-tenon stretcher
    leg_x = 0.355
    for sx in (-1.0, 1.0):
        lx = sx * leg_x
        for sy in (-1.0, 1.0):
            # Grounded vertical mortised leg (z = 0.000..0.382)
            _add_box(bm, (0.048, 0.048, 0.382), center=(lx, sy * 0.115, 0.191), mat_idx=1)
        # Upper mortised cross-bearer supporting all 4 slats
        _add_box(bm, (0.042, 0.330, 0.052), center=(lx, 0.0, 0.354), mat_idx=1)
        # Lower mortised tie-rail joining front & back legs
        _add_box(bm, (0.036, 0.270, 0.038), center=(lx, 0.0, 0.124), mat_idx=1)

    # Central longitudinal stretcher piercing through both leg frames + exposed cedar tenon wedges
    _add_box(bm, (0.85, 0.042, 0.044), center=(0.0, 0.0, 0.124), mat_idx=1, grain_along_x=True)
    for sx in (-1.0, 1.0):
        _add_box(bm, (0.020, 0.022, 0.072), center=(sx * 0.398, 0.0, 0.128), mat_idx=0)

    # 3. 2 tiny resting warm-coffee drink cans on the vending-side (-X) end of the bench (z = 0.410m)
    # Can 1: classic warm gold Japanese hot canned coffee (Mat_JP_Gold_Brass)
    _add_lathe_rings(
        bm,
        [(0.028, 0.0), (0.028, 0.074), (0.024, 0.095)],
        segments=6,
        center=(-0.395, -0.055, 0.410),
        mat_idx=2,
    )
    # Can 2: rich dark-roast black coffee can (Mat_JP_Cedar_Dark_Tex body + Mat_JP_Gold_Brass lid rim)
    _add_lathe_rings(
        bm,
        [(0.027, 0.0), (0.027, 0.072), (0.023, 0.088)],
        segments=6,
        center=(-0.320, 0.045, 0.410),
        mat_idx=1,
        cap_top=False,
    )
    _add_lathe_rings(
        bm,
        [(0.023, 0.088), (0.025, 0.095)],
        segments=6,
        center=(-0.320, 0.045, 0.410),
        mat_idx=2,
        cap_bottom=False,
    )

    return _finalize_detail_mesh(
        bm,
        "Detail_02_Rest_Bench",
        mat_list,
        parent_group,
        location_three=bench_pos,
        rot_z_deg=16.5,
    )


# ---------------------------------------------------------------------------
# 2. Detail_02_Bottle_Crate (Wooden crate tucked near vending recycling bin)
# ---------------------------------------------------------------------------


def _build_bottle_crate(
    parent_group: bpy.types.Object,
    m: dict[str, bpy.types.Material],
    vending_pivot: tuple[float, float, float],
    vending_rot_deg: float,
) -> bpy.types.Object:
    """Slatted cedar & vermilion bottle crate tucked neatly near the vending recycle bin."""
    # Bin sits at local (+0.84, +0.04) in vending space; place crate cleanly at Three.js (4.28, 0, 11.50)
    crate_pos = (vending_pivot[0] + 0.88, 0.0, vending_pivot[2] + 0.90)
    bm = bmesh.new()
    mat_list = [
        m["cedar_timber"],  # 0: wooden base, corner posts, lower slatted collar
        m["vermilion"],     # 1: vermilion-lacquered top crate rim & retro return bottles
    ]

    W, D, H = 0.34, 0.25, 0.21
    # Bottom floor slab grounded flush at Z = 0.000
    _add_box(bm, (W - 0.016, D - 0.016, 0.022), center=(0.0, 0.0, 0.011), mat_idx=0, grain_along_x=True)

    # 4 corner posts inset 2mm inside outer collar planes -> zero corner z-fighting
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            _add_box(
                bm,
                (0.030, 0.030, H),
                center=(sx * (W * 0.5 - 0.019), sy * (D * 0.5 - 0.019), H * 0.5),
                mat_idx=0,
            )

    # Watertight lower slatted cedar perimeter band + upper vermilion-lacquer collar rim
    _add_rect_collar(bm, W, D, 0.016, 0.056, z_bottom=0.045, mat_idx=0, grain_along_x=True)
    _add_rect_collar(bm, W + 0.002, D + 0.002, 0.018, 0.058, z_bottom=0.145, mat_idx=1, grain_along_x=True)

    # 2 retro return soda bottles (shoulder + slim neck) resting inside & rising above rim
    for bx, by, bh_scale in ((-0.072, -0.022, 1.00), (0.068, 0.028, 0.96)):
        _add_lathe_rings(
            bm,
            [
                (0.029, 0.0),
                (0.029, 0.115 * bh_scale),
                (0.012, 0.168 * bh_scale),
                (0.013, 0.238 * bh_scale),
            ],
            segments=5,
            center=(bx, by, 0.022),
            mat_idx=1,
        )

    return _finalize_detail_mesh(
        bm,
        "Detail_02_Bottle_Crate",
        mat_list,
        parent_group,
        location_three=crate_pos,
        rot_z_deg=vending_rot_deg + 3.0,
    )


# ---------------------------------------------------------------------------
# 3. Detail_02_Umbrella_Stand (Slim blackened-steel stand + 2 folded umbrellas)
# ---------------------------------------------------------------------------


def _build_umbrella_stand(
    parent_group: bpy.types.Object,
    m: dict[str, bpy.types.Material],
    vending_pivot: tuple[float, float, float],
    vending_rot_deg: float,
) -> bpy.types.Object:
    """Slim blackened-steel umbrella stand holding 2 folded Kyoto umbrellas."""
    # Place neatly off the front-left corner of the vending machine (~Three.js (2.75, 0, 10.98)),
    # strictly clear of Prop_Vending_Machine and Stepping Stone B (x<=2.52, z<=10.86).
    stand_pos_three = (vending_pivot[0] - 0.65, 0.0, vending_pivot[2] + 0.38)

    bm = bmesh.new()
    mat_list = [
        m["granite_dark"],   # 0: slim blackened-steel stand frame & drip tray
        m["vermilion"],      # 1: folded vermilion Kyoto umbrella canopy
        m["cream_plaster"],  # 2: folded cream Kyoto umbrella canopy
        m["cedar_dark"],     # 3: dark cedar umbrella shafts & curved J-handles
        m["gold_brass"],     # 4: brass ferrule tips
    ]

    # 1. Slim blackened-steel stand (0.22m W x 0.15m D x 0.48m H, grounded at Z=0)
    W, D, H = 0.22, 0.15, 0.48
    _add_box(bm, (W, D, 0.022), center=(0.0, 0.0, 0.011), mat_idx=0)
    post_h = H - 0.044
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            _add_box(
                bm,
                (0.014, 0.014, post_h),
                center=(sx * (W * 0.5 - 0.009), sy * (D * 0.5 - 0.009), 0.022 + post_h * 0.5),
                mat_idx=0,
            )
    _add_rect_collar(bm, W, D, 0.014, 0.022, z_bottom=H - 0.022, mat_idx=0)

    # 2. Two folded Kyoto umbrellas leaning inside the stand
    umbrella_specs = (
        # (center_xy, tilt_euler_deg, canopy_mat_idx, handle_dir_x)
        ((-0.048, -0.008), (4.5, -5.5, 10.0), 1, -1.0),   # Vermilion canopy
        ((0.048, 0.010), (-4.0, 6.0, -15.0), 2, 1.0),     # Cream canopy
    )
    for (ux, uy), (rx, ry, rz), canopy_mat, h_dir in umbrella_specs:
        rot_u = (math.radians(rx), math.radians(ry), math.radians(rz))
        xf_u = _xf_matrix((ux, uy, 0.022), rot_u)
        prev_u = set(bm.faces)

        # Brass ferrule tip resting on drip tray
        _add_lathe_rings(
            bm,
            [(0.005, 0.0), (0.010, 0.048)],
            segments=4,
            mat_idx=4,
        )
        # Tapered folded Kyoto umbrella canopy
        _add_lathe_rings(
            bm,
            [(0.011, 0.046), (0.032, 0.180), (0.012, 0.545)],
            segments=5,
            mat_idx=canopy_mat,
        )
        # Dark cedar shaft + J-hook handle rising gracefully above stand rim
        j_pts = (
            (0.0, 0.0, 0.542),
            (0.0, 0.0, 0.672),
            (h_dir * 0.032, 0.0, 0.712),
            (h_dir * 0.058, 0.0, 0.672),
        )
        _add_swept_tube(bm, j_pts, 0.009, sides=4, mat_idx=3)

        u_faces = [f for f in bm.faces if f not in prev_u]
        u_verts = list({v for f in u_faces for v in f.verts})
        bmesh.ops.transform(bm, matrix=xf_u, verts=u_verts)

    return _finalize_detail_mesh(
        bm,
        "Detail_02_Umbrella_Stand",
        mat_list,
        parent_group,
        location_three=stand_pos_three,
        rot_z_deg=vending_rot_deg,
    )


# ---------------------------------------------------------------------------
# 4. Detail_02_Curb_Bumpers (2 low corner curb wheel-stops / granite stones)
# ---------------------------------------------------------------------------


def _build_curb_bumpers(
    parent_group: bpy.types.Object,
    m: dict[str, bpy.types.Material],
    vending_pivot: tuple[float, float, float],
    vending_rot_deg: float,
) -> bpy.types.Object:
    """2 low chamfered granite curb wheel-stops grounding the roadside vending vignette."""
    bm = bmesh.new()
    mat_list = [m["granite_stone"]]

    # Grounding L-corner curb stops framing the front-south roadside vignette cleanly
    bumper_specs = (
        # (offset_from_vending_xz, rot_z_deg)
        ((-0.36, 1.26), vending_rot_deg),  # ~Three.js (3.04, 0.0, 11.86) parallel to vending front
        ((1.56, 1.14), 16.5),              # ~Three.js (4.96, 0.0, 11.74) parallel to rest bench
    )

    for (dx, dz), yaw_deg in bumper_specs:
        # Chamfered trapezoidal granite wheel-stop: 0.62m L x 0.17m W x 0.12m H, grounded Z=0
        # 28 tris per stone (tapered chamfered end noses + sloped upper wheel-stop faces)
        prev_b = set(bm.faces)
        ends_outer = ((-0.082, 0.0), (0.082, 0.0), (0.052, 0.106), (-0.052, 0.106))
        mid_profile = ((-0.088, 0.0), (0.088, 0.0), (0.056, 0.120), (-0.056, 0.120))

        stations = (
            (-0.31, ends_outer),
            (-0.27, mid_profile),
            (0.27, mid_profile),
            (0.31, ends_outer),
        )
        rings = [
            [bm.verts.new((sx, py, pz)) for py, pz in prof]
            for sx, prof in stations
        ]
        for ri in range(len(rings) - 1):
            r0, r1 = rings[ri], rings[ri + 1]
            for k in range(4):
                kn = (k + 1) % 4
                bm.faces.new((r0[k], r1[k], r1[kn], r0[kn]))
        bm.faces.new(tuple(reversed(rings[0])))
        bm.faces.new(tuple(rings[-1]))

        b_faces = [f for f in bm.faces if f not in prev_b]
        b_verts = list({v for f in b_faces for v in f.verts})
        loc_bl = _three_to_blender((vending_pivot[0] + dx, 0.0, vending_pivot[2] + dz))
        bmesh.ops.transform(
            bm,
            matrix=_xf_matrix(loc_bl, (0.0, 0.0, math.radians(yaw_deg))),
            verts=b_verts,
        )
        bmesh.ops.recalc_face_normals(bm, faces=b_faces)
        for f in b_faces:
            f.material_index = 0
        _tag_faces_grain_axis(bm, b_faces, False)

    # Parent centered at origin in Blender so both curb stones share world coords cleanly at Z=0
    return _finalize_detail_mesh(
        bm,
        "Detail_02_Curb_Bumpers",
        mat_list,
        parent_group,
        location_three=(0.0, 0.0, 0.0),
        rot_z_deg=0.0,
    )


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list:
    """Build all 4 Vending Corner vignette meshes (`Detail_02_*`) under `groups["Japan_Static"]`."""
    parent_group = _ensure_japan_static_group(groups)
    shared_mats = _resolve_materials(mats)
    vending_pivot, vending_rot_deg = _resolve_vending_transform(layout)

    created = [
        _build_rest_bench(parent_group, shared_mats, vending_pivot),
        _build_bottle_crate(parent_group, shared_mats, vending_pivot, vending_rot_deg),
        _build_umbrella_stand(parent_group, shared_mats, vending_pivot, vending_rot_deg),
        _build_curb_bumpers(parent_group, shared_mats, vending_pivot, vending_rot_deg),
    ]
    return created


# ---------------------------------------------------------------------------
# Standalone Smoke Verification (`blender --background --factory-startup`)
# ---------------------------------------------------------------------------


def _count_tris(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _world_bbox(objs: Sequence[bpy.types.Object]) -> tuple[Vector, Vector]:
    pts: list[Vector] = []
    for obj in objs:
        mw = obj.matrix_world
        for v in obj.data.vertices:
            pts.append(mw @ v.co)
    return (
        Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))),
        Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts))),
    )


def _verify_standalone() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    japan_static = bpy.data.objects.new("Japan_Static", None)
    japan_static.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(japan_static)
    groups = {"Japan_Static": japan_static}

    objs = build_detail({}, groups, None)
    bpy.context.view_layer.update()

    assert len(objs) == 4, f"Expected 4 Detail_02_* objects, got {len(objs)}"
    total_tris = 0
    used_mats: set[str] = set()

    for obj in objs:
        assert obj.name.startswith("Detail_02_"), f"Unexpected name: {obj.name}"
        assert obj.parent is japan_static, f"{obj.name} not parented to Japan_Static"
        assert obj.type == "MESH" and obj.data is not None
        assert len(obj.data.uv_layers) >= 1 and obj.data.uv_layers[0].name == "UVMap"
        assert len(obj.data.color_attributes) == 0, f"{obj.name} has unexpected vertex colors"

        uv_data = obj.data.uv_layers[0].data
        for item in uv_data:
            u, v = item.uv
            assert math.isfinite(u) and math.isfinite(v), f"Non-finite UV on {obj.name}"

        for poly in obj.data.polygons:
            assert poly.area > 1e-8, f"Degenerate polygon on {obj.name}"

        for mat in obj.data.materials:
            assert mat is not None and mat.name in ALLOWED_MATERIAL_SPECS, f"Forbidden mat: {mat}"
            used_mats.add(mat.name)
            bsdf = mat.node_tree.nodes.get("Principled BSDF") if mat.node_tree else None
            assert bsdf is not None, f"Missing Principled BSDF on {mat.name}"
            if "Coat Weight" in bsdf.inputs:
                assert bsdf.inputs["Coat Weight"].default_value <= 1e-5
            if "Sheen Weight" in bsdf.inputs:
                assert bsdf.inputs["Sheen Weight"].default_value <= 1e-5
            if "Specular IOR Level" in bsdf.inputs:
                assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) <= 1e-5

        tris = _count_tris(obj)
        total_tris += tris
        bmin, bmax = _world_bbox([obj])
        assert abs(bmin.z) <= 1e-4, f"{obj.name} not grounded at Z=0 (minZ={bmin.z:.5f})"
        # Blender -Y is Three.js +Z; Cabin Cutout requires Z_three >= 8.2 (y_bl <= -8.2)
        assert bmax.y <= -8.2, f"{obj.name} violates Cabin Cutout (max_y_bl={bmax.y:.3f} -> Z3={-bmax.y:.3f})"
        print(
            f"  - {obj.name:26s}: {tris:4d} tris | "
            f"bl_bbox=[({bmin.x:.3f},{bmin.y:.3f},{bmin.z:.3f})..({bmax.x:.3f},{bmax.y:.3f},{bmax.z:.3f})] | "
            f"three_xz=[({bmin.x:.3f},{-bmax.y:.3f})..({bmax.x:.3f},{-bmin.y:.3f})]"
        )

    assert 450 <= total_tris <= 800, f"Total tris {total_tris} outside [450, 800]"
    gmin, gmax = _world_bbox(objs)
    print(
        f"[detail_02_vending_corner] OK | total_tris={total_tris} | "
        f"materials={sorted(used_mats)} | "
        f"bl_bbox=[({gmin.x:.3f},{gmin.y:.3f},{gmin.z:.3f})..({gmax.x:.3f},{gmax.y:.3f},{gmax.z:.3f})]"
    )


if __name__ == "__main__":
    _verify_standalone()
