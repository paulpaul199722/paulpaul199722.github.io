"""Blender 5.3 Kyoto Wave 2 Detail w2_12: Inari Shrine Boundary Wooden Well (Ido).

Sculpts a traditional Kyoto shrine wooden well (*tsurube-ido*) tucked cleanly
along the outer western *ishigaki* stone-wall boundary of the raised Inari
Shrine Terrace (`Three.js (5.38, 0.0, -10.70)`, yaw `+12 deg` facing WSW toward
the garden approach -> `Blender (5.38, 10.70, 0.0)`):

  1. `W2_12_Shrine_Well_Shelter` -> `groups["Japan_Static"]`:
     - Chamfered 2-tier octagonal dressed granite apron (`Mat_JP_Granite_Dark`
       base embedded into `Y=0.0` moss + `Mat_JP_Granite_Stone` stepped apron
       + twin `soseki` post footings + subtle SW corner moss cushion).
     - Timber-framed *igeta* square box well-curb (`Mat_JP_Cedar_Timber` hollow
       planks, `Mat_JP_Granite_Dark` recessed wet stone shaft floor,
       `Mat_JP_Cedar_Dark_Tex` interlocking notched top beams w/ projecting tenons)
       and slatted cedar half-lid (`waributa`) covering the east half while
       leaving the west half open for the rope and suspended bucket.
     - Twin sturdy dark-cedar posts (`hashira`), mortised tie-beam (`hari`),
       king-posts (`tsuka`), ridge purlin (`munagi`), and concave bevelled
       Kawara-tile gable shelter roof (`Mat_JP_Kawara_Roof`) w/ raised
       `marugawara` tile ribs, `omune` ridge cap, bevelled `onigawara` end
       finials, and warm cedar underside soffit.
  2. `W2_12_Pulley_Bucket` -> `groups["Japan_Static"]`:
     - Overhead wooden pulley housing & 8-sided grooved cedar pulley wheel
       (`tsurube-guruma`) on a forged dark-iron axle (`Mat_JP_Granite_Dark`),
       taut vertical hemp rope dropping dead-center into the open well shaft,
       and diagonal tie-off rope anchored to a south-post mooring peg.
     - Half-suspended coopered 8-stave cedar well bucket (`tsurube-oke`) w/
       hollow wet cedar interior, twin proud brass hoops (`Mat_JP_Gold_Brass`),
       and arched brass U-bail handle hanging cleanly above the well curb.

Strict spatial clearance:
  - Strictly outside Nordic Cabin cutout `X[-8.15..8.15] x Z[-7.65..7.65]` (`Z <= -9.5`).
  - Strictly inside Estate Bounds `X[-17.4..17.4] x Z[-16.4..16.4]`.
  - Strictly clear of Inari Terrace walls (`X >= 6.66`), West Steps (`Z <= -11.60`),
    `Tree_JP_Momiji_N2` (`[4.5, -14.5]`), North stepping stones (`Z <= -12.47`),
    and `Detail_22_Festoon_Poles` / overhead festoon lanterns (`Y >= 2.56m`).

Coordinate convention:
  Three.js (+X right, +Y up, +Z front) -> Blender (+X right, -Z back, +Z up):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
  def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict
"""

from __future__ import annotations

import math
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Placement & Contract Constants (Canonical Three.js Meters)
# ---------------------------------------------------------------------------

WELL_POS_THREE: tuple[float, float, float] = (5.38, 0.0, -10.70)
WELL_YAW_RAD: float = math.radians(12.0)

CUTOUT_X_MIN, CUTOUT_X_MAX = -8.15, 8.15
CUTOUT_Z_MIN, CUTOUT_Z_MAX = -7.65, 7.65
ESTATE_X_MIN, ESTATE_X_MAX = -17.4, 17.4
ESTATE_Z_MIN, ESTATE_Z_MAX = -16.4, 16.4

TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

ALLOWED_MATERIAL_SPECS: dict[str, tuple[str, float, float, Sequence[str]]] = {
    "Mat_JP_Cedar_Timber": ("#b88a58", 0.66, 0.0, ("cedar_timber", "hinoki")),
    "Mat_JP_Cedar_Dark_Tex": ("#524236", 0.66, 0.0, ("cedar_dark_tex", "cedar_dark")),
    "Mat_JP_Kawara_Roof": ("#32373e", 0.36, 0.14, ("kawara_roof", "kawara")),
    "Mat_JP_Granite_Stone": ("#7a7d79", 0.78, 0.02, ("granite_stone", "stone_mossy")),
    "Mat_JP_Granite_Dark": ("#3c4147", 0.78, 0.02, ("granite_dark", "basalt_dark")),
    "Mat_JP_Moss_Ground": ("#3f6438", 0.90, 0.0, ("moss_ground",)),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82, ("gold_brass",)),
    "Mat_JP_Bamboo_Stalk": ("#6b8447", 0.48, 0.0, ("bamboo_stalk", "bamboo_green", "bamboo_dry")),
}

_METRIC_UV_SCALE: dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.36,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Gold_Brass": 1.00,
    "Mat_JP_Bamboo_Stalk": 0.70,
}


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Resolution Helpers
# ---------------------------------------------------------------------------


def three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert canonical Three.js (x, y, z) -> Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def blender_to_three(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) -> canonical Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        float(alpha),
    )


def _ensure_static_group(groups: dict[str, Any] | None) -> bpy.types.Object:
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


def _get_or_create_material(
    name: str,
    mats: dict[str, Any] | None,
) -> bpy.types.Material:
    """Reuse canonical `Mat_JP_*` material or build a lean Principled BSDF fallback."""
    hex_color, roughness, metallic, aliases = ALLOWED_MATERIAL_SPECS[name]
    if isinstance(mats, dict):
        direct = mats.get(name)
        if isinstance(direct, bpy.types.Material):
            return direct
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing
    if isinstance(mats, dict):
        for alias in aliases:
            cand = mats.get(alias)
            if isinstance(cand, bpy.types.Material):
                return cand

    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = True
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        nt.nodes.clear()
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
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

    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


def _resolve_materials(mats: dict[str, Any] | None) -> dict[str, bpy.types.Material]:
    return {name: _get_or_create_material(name, mats) for name in ALLOWED_MATERIAL_SPECS}


# ---------------------------------------------------------------------------
# Watertight BMesh Primitives & Metric UV0 Helpers (Zero COLOR_0)
# ---------------------------------------------------------------------------


def _ensure_uv_layer(bm: bmesh.types.BMesh):
    return bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")


def _ensure_explicit_uv_tag(bm: bmesh.types.BMesh):
    return bm.faces.layers.int.get("_explicit_uv") or bm.faces.layers.int.new("_explicit_uv")


def _xf(center: Sequence[float] = (0.0, 0.0, 0.0), rot: Sequence[float] = (0.0, 0.0, 0.0)) -> Matrix:
    return Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()


def _add_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    *,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Append a closed 12-tri rectangular box in Blender local coordinates."""
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    sx, sy, sz = float(size[0]), float(size[1]), float(size[2])
    xf = _xf(center, rot) @ Matrix.Diagonal((sx, sy, sz, 1.0))
    bmesh.ops.transform(bm, matrix=xf, verts=ret["verts"])
    faces = [f for f in bm.faces if f not in prev_faces]
    for f in faces:
        f.material_index = mat_idx
        f.smooth = smooth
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
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Append a closed tapered rectangular stone/timber block."""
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
        f.smooth = smooth
    return faces


def _add_lathe_z(
    bm: bmesh.types.BMesh,
    center: Sequence[float],
    rings_rz: Sequence[tuple[float, float]],
    *,
    sides: int = 8,
    phase: float = math.pi / 8.0,
    band_mats: Sequence[int] | None = None,
    mat_idx: int = 0,
    cap_bottom: bool = True,
    cap_top: bool = True,
    bottom_mat: int | None = None,
    top_mat: int | None = None,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Revolve a `(radius, z_local)` profile around local +Z into a closed manifold."""
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, z_rel in rings_rz:
        ring = []
        for s in range(sides):
            ang = phase + (math.tau * s) / sides
            ring.append(bm.verts.new((cx + math.cos(ang) * rad, cy + math.sin(ang) * rad, cz + z_rel)))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for bi in range(len(rings) - 1):
        r0, r1 = rings[bi], rings[bi + 1]
        m_i = band_mats[bi] if band_mats is not None else mat_idx
        for s in range(sides):
            sn = (s + 1) % sides
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = m_i
            f.smooth = smooth
            faces.append(f)

    if cap_bottom and rings:
        fb = bm.faces.new(tuple(reversed(rings[0])))
        fb.material_index = mat_idx if bottom_mat is None else bottom_mat
        fb.smooth = False
        faces.append(fb)
    if cap_top and rings:
        ft = bm.faces.new(tuple(rings[-1]))
        ft.material_index = mat_idx if top_mat is None else top_mat
        ft.smooth = False
        faces.append(ft)
    return faces


def _add_lathe_x(
    bm: bmesh.types.BMesh,
    center: Sequence[float],
    rings_rx: Sequence[tuple[float, float]],
    *,
    sides: int = 8,
    phase: float = math.pi / 8.0,
    mat_idx: int = 0,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Revolve a `(radius, x_local)` profile around local +X into a closed manifold."""
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, x_rel in rings_rx:
        ring = []
        for s in range(sides):
            ang = phase + (math.tau * s) / sides
            ring.append(bm.verts.new((cx + x_rel, cy + math.cos(ang) * rad, cz + math.sin(ang) * rad)))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for bi in range(len(rings) - 1):
        r0, r1 = rings[bi], rings[bi + 1]
        for s in range(sides):
            sn = (s + 1) % sides
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx
            f.smooth = smooth
            faces.append(f)

    fb = bm.faces.new(tuple(reversed(rings[0])))
    fb.material_index = mat_idx
    fb.smooth = False
    faces.append(fb)

    ft = bm.faces.new(tuple(rings[-1]))
    ft.material_index = mat_idx
    ft.smooth = False
    faces.append(ft)
    return faces


def _add_tube_points(
    bm: bmesh.types.BMesh,
    pts: Sequence[Sequence[float]],
    radius: float,
    *,
    segments: int = 4,
    mat_idx: int = 0,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Sweep a closed N-sided tube along a 3D polyline using parallel transport."""
    vecs = [Vector(p) for p in pts]
    n = len(vecs)
    if n < 2:
        return []

    tangents: list[Vector] = []
    for i in range(n):
        if i == 0:
            t = vecs[1] - vecs[0]
        elif i == n - 1:
            t = vecs[-1] - vecs[-2]
        else:
            t = vecs[i + 1] - vecs[i - 1]
        tangents.append(t.normalized() if t.length > 1e-6 else Vector((0.0, 0.0, 1.0)))

    t0 = tangents[0]
    ref = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.85 else Vector((0.0, 1.0, 0.0))
    norm = t0.cross(ref).normalized()
    binorm = t0.cross(norm).normalized()

    rings: list[list[bmesh.types.BMVert]] = []
    for i, p in enumerate(vecs):
        if i > 0:
            prev_t, cur_t = tangents[i - 1], tangents[i]
            axis = prev_t.cross(cur_t)
            if axis.length > 1e-6:
                ang = math.acos(max(-1.0, min(1.0, prev_t.dot(cur_t))))
                q = Matrix.Rotation(ang, 3, axis.normalized())
                norm = (q @ norm).normalized()
                binorm = cur_t.cross(norm).normalized()
        ring = []
        for s in range(segments):
            a = math.pi * 0.25 + (math.tau * s) / segments
            ring.append(bm.verts.new(p + (norm * math.cos(a) + binorm * math.sin(a)) * radius))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx
            f.smooth = smooth
            faces.append(f)

    fb = bm.faces.new(list(reversed(rings[0])))
    fb.material_index = mat_idx
    fb.smooth = False
    faces.append(fb)

    ft = bm.faces.new(rings[-1])
    ft.material_index = mat_idx
    ft.smooth = False
    faces.append(ft)
    return faces


def _add_prism_along_points(
    bm: bmesh.types.BMesh,
    pts: Sequence[tuple[float, float, float]],
    half_w: float,
    height: float,
    *,
    mat_idx: int = 0,
    up_hint: Vector = Vector((0.0, 0.0, 1.0)),
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Sweep a watertight 3-sided triangular ridge rib along a 3D polyline."""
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
        tan = tan.normalized() if tan.length > 1e-6 else Vector((1.0, 0.0, 0.0))
        side = tan.cross(up_hint)
        if side.length < 1e-5:
            side = Vector((0.0, 1.0, 0.0))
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
            f = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
            f.material_index = mat_idx
            f.smooth = smooth
            faces.append(f)
    f0 = bm.faces.new((rings[0][2], rings[0][1], rings[0][0]))
    f0.material_index = mat_idx
    f0.smooth = False
    faces.append(f0)
    f1 = bm.faces.new((rings[-1][0], rings[-1][1], rings[-1][2]))
    f1.material_index = mat_idx
    f1.smooth = False
    faces.append(f1)
    return faces


def _apply_metric_box_uv_untagged(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    default_scale: float = 0.75,
) -> None:
    """Assign world-scale metric box UV0 (`UVMap`) to all untagged faces."""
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
    parent: bpy.types.Object,
    *,
    location: Vector | tuple[float, float, float],
    rotation_z: float,
) -> bpy.types.Object:
    """Finalize watertight BMesh with outward normals, metric UVMap, and zero COLOR_0."""
    if len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.normal_update()

    for col_layer in list(bm.loops.layers.color):
        bm.loops.layers.color.remove(col_layer)

    _apply_metric_box_uv_untagged(bm, materials, default_scale=0.75)

    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    if tag_layer is not None:
        bm.faces.layers.int.remove(tag_layer)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)
    if len(mesh.uv_layers) == 0:
        mesh.uv_layers.new(name="UVMap")
    mesh.uv_layers[0].name = "UVMap"
    mesh.uv_layers[0].active_render = True
    mesh.uv_layers.active = mesh.uv_layers[0]
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    obj.rotation_euler = Euler((0.0, 0.0, rotation_z), "XYZ")

    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# Sub-Assembly 1: Granite Apron, Igeta Well Curb, Half-Lid & Kawara Shelter
# ---------------------------------------------------------------------------


def _add_pyramid_cap(
    bm: bmesh.types.BMesh,
    center_xy: tuple[float, float],
    half_xy: tuple[float, float],
    z0: float,
    z1: float,
    *,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Append a closed 6-tri 4-sided pyramidal cap/finial."""
    cx, cy = center_xy
    hx, hy = half_xy
    vb = [
        bm.verts.new((cx - hx, cy - hy, z0)),
        bm.verts.new((cx + hx, cy - hy, z0)),
        bm.verts.new((cx + hx, cy + hy, z0)),
        bm.verts.new((cx - hx, cy + hy, z0)),
    ]
    v_top = bm.verts.new((cx, cy, z1))
    faces: list[bmesh.types.BMFace] = []
    for k in range(4):
        kn = (k + 1) % 4
        f = bm.faces.new((vb[k], vb[kn], v_top))
        f.material_index = mat_idx
        f.smooth = False
        faces.append(f)
    fb = bm.faces.new(tuple(reversed(vb)))
    fb.material_index = mat_idx
    fb.smooth = False
    faces.append(fb)
    return faces


def _add_granite_apron_and_moss(
    bm: bmesh.types.BMesh,
    *,
    stone_idx: int,
    dark_idx: int,
    moss_idx: int,
) -> None:
    """Build 2-tier octagonal dressed granite apron, post footings & corner moss pad."""
    # Closed 2-tier octagonal granite plinth/apron grounded into moss (z = -0.025..0.082m)
    # Sized generously so square igeta curb corners (r=0.396m) rest with >5cm stone border!
    _add_lathe_z(
        bm,
        (0.0, 0.0, 0.0),
        (
            (0.555, -0.025),
            (0.540, 0.038),
            (0.485, 0.082),
        ),
        sides=8,
        phase=math.pi / 8.0,
        band_mats=(dark_idx, stone_idx),
        bottom_mat=dark_idx,
        top_mat=stone_idx,
        smooth=False,
    )

    # Twin tapered dark-granite post plinth stones (`soseki`) flanking N/S (Y_bl = +-0.415m)
    for sy in (-0.415, 0.415):
        _add_frustum_box(
            bm,
            bot_xy=(0.165, 0.165),
            top_xy=(0.120, 0.120),
            z0=-0.025,
            z1=0.095,
            center_xy=(0.0, sy),
            mat_idx=dark_idx,
            smooth=False,
        )

    # Organic 3-sided moss cushion hugging outer SW apron shoulder (8 tris)
    _add_lathe_z(
        bm,
        (-0.46, -0.31, 0.0),
        ((0.118, -0.020), (0.068, 0.056)),
        sides=3,
        phase=0.35,
        mat_idx=moss_idx,
        smooth=True,
    )


def _add_igeta_well_curb_and_lid(
    bm: bmesh.types.BMesh,
    *,
    cedar_idx: int,
    dark_idx: int,
    granite_dark_idx: int,
) -> None:
    """Build hollow square cedar well-curb, notched igeta rim & slatted half-lid."""
    # 1. Hollow watertight square cedar plank box (`izutsu`, outer 0.56m, inner shaft 0.44m, z = 0.076..0.585m)
    ox, oy = 0.28, 0.28
    ix, iy = 0.22, 0.22
    z0, z1 = 0.076, 0.585

    def _rect(hx: float, hy: float, z: float) -> list[bmesh.types.BMVert]:
        return [
            bm.verts.new((-hx, -hy, z)),
            bm.verts.new((hx, -hy, z)),
            bm.verts.new((hx, hy, z)),
            bm.verts.new((-hx, hy, z)),
        ]

    r_bo = _rect(ox, oy, z0)
    r_to = _rect(ox, oy, z1)
    r_ti = _rect(ix, iy, z1)
    r_bi = _rect(ix, iy, z0)
    for k in range(4):
        kn = (k + 1) % 4
        for quad in (
            (r_bo[k], r_bo[kn], r_to[kn], r_to[k]),
            (r_to[k], r_to[kn], r_ti[kn], r_ti[k]),
            (r_ti[k], r_ti[kn], r_bi[kn], r_bi[k]),
            (r_bi[k], r_bi[kn], r_bo[kn], r_bo[k]),
        ):
            f = bm.faces.new(quad)
            f.material_index = cedar_idx
            f.smooth = False

    # Recessed dark wet stone shaft floor inside the open curb (z = 0.076..0.135m)
    _add_box(bm, (0.436, 0.436, 0.059), center=(0.0, 0.0, 0.1055), mat_idx=granite_dark_idx)

    # 2. Classic crisscrossed notched Kyoto `igeta` (#) rim beams w/ projecting corner tenons (z = 0.575..0.648m)
    for sx in (-0.250, 0.250):
        _add_box(bm, (0.068, 0.690, 0.064), center=(sx, 0.0, 0.608), mat_idx=dark_idx)
    for sy in (-0.250, 0.250):
        _add_box(bm, (0.690, 0.068, 0.064), center=(0.0, sy, 0.616), mat_idx=dark_idx)

    # 3. Slatted cedar half-lid (`waributa`) resting across the East half (+X: 0.035..0.285m)
    # 3 spaced warm-cedar lid planks leaving West half (-0.22..+0.03) open for bucket & rope
    for px in (0.070, 0.158, 0.246):
        _add_box(bm, (0.076, 0.520, 0.020), center=(px, 0.0, 0.658), mat_idx=cedar_idx)


def _add_shelter_frame_and_kawara_roof(
    bm: bmesh.types.BMesh,
    *,
    dark_idx: int,
    cedar_idx: int,
    kawara_idx: int,
) -> None:
    """Build 2 sturdy cedar posts, mortised tie-beam, king-posts & concave Kawara gable roof."""
    # 1. Twin sturdy dark-cedar posts (`hashira`, z = 0.090..1.640m) at North & South flanks
    for sy in (-0.415, 0.415):
        _add_box(bm, (0.084, 0.084, 1.550), center=(0.0, sy, 0.865), mat_idx=dark_idx)

    # 2. Horizontal mortised tie-beam (`hari`) w/ proud projecting tenons (z = 1.49..1.58m)
    _add_box(bm, (0.074, 1.060, 0.090), center=(0.0, 0.0, 1.535), mat_idx=dark_idx)

    # 3. Twin gable king-posts (`tsuka`) + main ridge purlin (`munagi`, z = 1.945m)
    for sy in (-0.415, 0.415):
        _add_box(bm, (0.062, 0.062, 0.360), center=(0.0, sy, 1.750), mat_idx=dark_idx)
    _add_box(bm, (0.062, 1.140, 0.072), center=(0.0, 0.0, 1.945), mat_idx=dark_idx)

    # 4. Concave-curved Kawara-tile gable roof (`kirizuma-yane`, ridge along local Y)
    width_x = 0.98
    depth_y = 1.14
    eave_z = 1.60
    ridge_z = 2.02
    half_w = width_x * 0.5
    half_d = depth_y * 0.5
    half_t = 0.023

    def _roof_pt(u: float, v: float, dz: float = 0.0) -> tuple[float, float, float]:
        au = abs(u)
        z_curve = ridge_z - (ridge_z - eave_z) * (au ** 0.78)
        return (u * half_w, v * half_d, z_curve + dz)

    u_vals = (-1.0, -0.46, 0.0, 0.46, 1.0)
    v_vals = (-1.0, 1.0)
    top_grid: list[list[bmesh.types.BMVert]] = []
    bot_grid: list[list[bmesh.types.BMVert]] = []
    for u in u_vals:
        top_grid.append([bm.verts.new(_roof_pt(u, v, half_t)) for v in v_vals])
        bot_grid.append([bm.verts.new(_roof_pt(u, v, -half_t)) for v in v_vals])

    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_uv_tag(bm)
    slope_len = math.hypot(half_w, ridge_z - eave_z)
    slope_ratio = slope_len / max(half_w, 1e-4)
    tile_scale = 0.90

    for i in range(len(u_vals) - 1):
        for j in range(len(v_vals) - 1):
            f_top = bm.faces.new((
                top_grid[i][j],
                top_grid[i + 1][j],
                top_grid[i + 1][j + 1],
                top_grid[i][j + 1],
            ))
            f_top.material_index = kawara_idx
            f_top.smooth = False
            f_top[tag_layer] = 1
            for loop in f_top.loops:
                co = loop.vert.co
                u_m = max(0.0, half_w - abs(co.x)) * slope_ratio
                loop[uv_layer].uv = (co.y * tile_scale, u_m * tile_scale)

            f_bot = bm.faces.new((
                bot_grid[i][j + 1],
                bot_grid[i + 1][j + 1],
                bot_grid[i + 1][j],
                bot_grid[i][j],
            ))
            f_bot.material_index = cedar_idx
            f_bot.smooth = False

    # Gable bargeboards (`hafu`, -Y and +Y ends)
    for i in range(len(u_vals) - 1):
        ff = bm.faces.new((bot_grid[i][0], bot_grid[i + 1][0], top_grid[i + 1][0], top_grid[i][0]))
        ff.material_index = dark_idx
        ff.smooth = False
        fb = bm.faces.new((top_grid[i][-1], top_grid[i + 1][-1], bot_grid[i + 1][-1], bot_grid[i][-1]))
        fb.material_index = dark_idx
        fb.smooth = False

    # Side eave fascia bands (-X and +X eaves)
    for j in range(len(v_vals) - 1):
        fl = bm.faces.new((bot_grid[0][j + 1], bot_grid[0][j], top_grid[0][j], top_grid[0][j + 1]))
        fl.material_index = dark_idx
        fl.smooth = False
        fr = bm.faces.new((bot_grid[-1][j], bot_grid[-1][j + 1], top_grid[-1][j + 1], top_grid[-1][j]))
        fr.material_index = dark_idx
        fr.smooth = False

    # 2 curved raised Kawara tile ribs (`marugawara`) per slope (4 total)
    for v_r in (-0.72, 0.72):
        for side_u in (-1.0, 1.0):
            rib_pts = [
                _roof_pt(side_u * 0.05, v_r, half_t + 0.002),
                _roof_pt(side_u * 0.46, v_r, half_t + 0.002),
                _roof_pt(side_u * 0.98, v_r, half_t + 0.002),
            ]
            _add_prism_along_points(bm, rib_pts, half_w=0.014, height=0.018, mat_idx=kawara_idx)

    # Main Kawara ridge cap (`omune`) + twin bevelled `onigawara` end finials (max Z = 2.13m)
    _add_box(bm, (0.068, depth_y + 0.036, 0.068), center=(0.0, 0.0, ridge_z + 0.044), mat_idx=kawara_idx)
    for sy in (-1.0, 1.0):
        _add_pyramid_cap(
            bm,
            (0.0, sy * (half_d + 0.020)),
            (0.048, 0.024),
            ridge_z + 0.010,
            ridge_z + 0.125,
            mat_idx=kawara_idx,
        )


# ---------------------------------------------------------------------------
# Sub-Assembly 2: Overhead Pulley Wheel, Taut Rope & Coopered Well Bucket
# ---------------------------------------------------------------------------


def _add_pulley_rope_and_bucket(
    bm: bmesh.types.BMesh,
    *,
    cedar_idx: int,
    dark_idx: int,
    iron_idx: int,
    brass_idx: int,
) -> None:
    """Build overhead pulley wheel w/ iron axle, taut hemp rope & half-suspended bucket."""
    # Pulley center at X = -0.10m (open West half of shaft), Y = -0.092m so +Y rim sits dead-center Y = 0.0!
    px, py, pz = -0.100, -0.092, 1.335
    wheel_r = 0.092

    # 1. Overhead pulley hanger cheek straps gripping tie-beam (`Y = -0.092m`, tucked cleanly into tie-beam)
    for sx in (-0.145, -0.055):
        _add_box(bm, (0.022, 0.054, 0.220), center=(sx, py, 1.415), mat_idx=dark_idx)

    # 2. 8-sided V-grooved wooden pulley wheel (`tsurube-guruma`) along X axis
    _add_lathe_x(
        bm,
        (px, py, pz),
        (
            (wheel_r, -0.022),
            (0.068, 0.000),
            (wheel_r, +0.022),
        ),
        sides=8,
        phase=math.pi / 8.0,
        mat_idx=cedar_idx,
        smooth=True,
    )

    # Forged dark-iron pulley axle pin projecting cleanly past both cheek straps
    _add_lathe_x(
        bm,
        (px, py, pz),
        ((0.015, -0.070), (0.015, +0.070)),
        sides=3,
        phase=0.0,
        mat_idx=iron_idx,
        smooth=True,
    )

    # 3. Taut vertical hemp rope dropping dead-center (`x = -0.10m, y = 0.0m`) from pulley rim -> bail knot
    rope_x = px
    rope_y = py + wheel_r  # 0.000m (dead-center in Y!)
    knot_z = 0.995
    _add_tube_points(
        bm,
        [(rope_x, rope_y, pz + 0.008), (rope_x, rope_y, knot_z - 0.006)],
        radius=0.0090,
        segments=3,
        mat_idx=cedar_idx,
        smooth=True,
    )

    # Diagonal tie-off rope segment from South pulley rim -> mooring peg on South post (`y = -0.415m`)
    cleat_pt = (-0.046, -0.382, 1.020)
    _add_tube_points(
        bm,
        [(rope_x, py - wheel_r + 0.006, pz + 0.008), cleat_pt],
        radius=0.0080,
        segments=3,
        mat_idx=cedar_idx,
        smooth=True,
    )
    # Tapered pyramidal timber mooring peg mounted on inner South post face
    _add_pyramid_cap(
        bm,
        (-0.044, -0.390),
        (0.016, 0.020),
        0.985,
        1.055,
        mat_idx=dark_idx,
    )

    # 4. Half-suspended coopered 8-stave cedar well bucket (`tsurube-oke`, z = 0.730..0.915m)
    # Multi-material lathe embeds twin brass hoops + dark wet cedar cavity in 1 watertight solid!
    bz = 0.730
    bucket_profile = (
        (0.088, 0.000),   # 0: base bottom outer
        (0.092, 0.036),   # 1: lower hoop bottom
        (0.098, 0.060),   # 2: lower hoop proud top
        (0.102, 0.128),   # 3: upper hoop bottom
        (0.107, 0.152),   # 4: upper hoop proud top
        (0.109, 0.185),   # 5: bucket rim outer
        (0.093, 0.185),   # 6: bucket rim inner
        (0.079, 0.025),   # 7: inner wet cavity floor
    )
    bucket_band_mats = (
        cedar_idx,  # 0->1 lower cedar
        brass_idx,  # 1->2 lower brass hoop
        cedar_idx,  # 2->3 mid cedar staves
        brass_idx,  # 3->4 upper brass hoop
        cedar_idx,  # 4->5 upper cedar staves
        cedar_idx,  # 5->6 top rim lip
        dark_idx,   # 6->7 wet dark interior wall
    )
    _add_lathe_z(
        bm,
        (rope_x, rope_y, bz),
        bucket_profile,
        sides=8,
        phase=math.pi / 8.0,
        band_mats=bucket_band_mats,
        bottom_mat=cedar_idx,
        top_mat=dark_idx,
        smooth=True,
    )

    # Arched brass U-bail handle seated into bucket walls & meeting taut rope knot
    rim_z = bz + 0.185
    bail_pts = (
        (rope_x - 0.101, rope_y, rim_z - 0.008),
        (rope_x - 0.054, rope_y, knot_z),
        (rope_x + 0.054, rope_y, knot_z),
        (rope_x + 0.101, rope_y, rim_z - 0.008),
    )
    _add_tube_points(bm, bail_pts, radius=0.0075, segments=3, mat_idx=brass_idx, smooth=True)


# ---------------------------------------------------------------------------
# Public Wave 2 Detail Contract Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict | None,
    groups: dict[str, bpy.types.Object],
    mats: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Build Kyoto Shrine Boundary Wooden Well (`W2_12_*`) under `groups["Japan_Static"]`."""
    _ = layout
    static_parent = _ensure_static_group(groups)
    m = _resolve_materials(mats)

    pivot_bl = three_to_blender(WELL_POS_THREE)
    yaw_bl = WELL_YAW_RAD

    # Mesh 1: `W2_12_Shrine_Well_Shelter` (Apron + Well Curb + Lid + Posts + Kawara Roof)
    shelter_mats = [
        m["Mat_JP_Cedar_Timber"],    # 0
        m["Mat_JP_Cedar_Dark_Tex"],  # 1
        m["Mat_JP_Kawara_Roof"],     # 2
        m["Mat_JP_Granite_Stone"],   # 3
        m["Mat_JP_Granite_Dark"],    # 4
        m["Mat_JP_Moss_Ground"],     # 5
    ]
    bm_shelter = bmesh.new()
    _add_granite_apron_and_moss(bm_shelter, stone_idx=3, dark_idx=4, moss_idx=5)
    _add_igeta_well_curb_and_lid(
        bm_shelter,
        cedar_idx=0,
        dark_idx=1,
        granite_dark_idx=4,
    )
    _add_shelter_frame_and_kawara_roof(bm_shelter, dark_idx=1, cedar_idx=0, kawara_idx=2)
    obj_shelter = _finalize_mesh(
        bm_shelter,
        "W2_12_Shrine_Well_Shelter",
        shelter_mats,
        static_parent,
        location=pivot_bl,
        rotation_z=yaw_bl,
    )

    # Mesh 2: `W2_12_Pulley_Bucket` (Pulley Bracket + Wheel + Axle + Rope + Coopered Bucket)
    bucket_mats = [
        m["Mat_JP_Cedar_Timber"],    # 0
        m["Mat_JP_Cedar_Dark_Tex"],  # 1
        m["Mat_JP_Granite_Dark"],    # 2
        m["Mat_JP_Gold_Brass"],      # 3
    ]
    bm_bucket = bmesh.new()
    _add_pulley_rope_and_bucket(bm_bucket, cedar_idx=0, dark_idx=1, iron_idx=2, brass_idx=3)
    obj_bucket = _finalize_mesh(
        bm_bucket,
        "W2_12_Pulley_Bucket",
        bucket_mats,
        static_parent,
        location=pivot_bl,
        rotation_z=yaw_bl,
    )

    created = [obj_shelter, obj_bucket]
    total_tris = sum(
        sum(max(0, len(p.vertices) - 2) for p in o.data.polygons)
        for o in created
    )
    used_mats = sorted({
        mat.name
        for o in created
        for mat in o.data.materials
        if mat is not None
    })

    return {
        "module": "w2_12_shrine_well",
        "objects": created,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Factory-Startup Verification Harness
# ---------------------------------------------------------------------------


def _verify_closed_outward_components(obj: bpy.types.Object) -> int:
    """Verify 0 non-manifold edges and strictly positive outward signed volume per shell."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    non_manifold = [e for e in bm.edges if not e.is_manifold]
    assert not non_manifold, f"{obj.name} has {len(non_manifold)} non-manifold edges!"

    visited: set[bmesh.types.BMVert] = set()
    comp_count = 0
    for v in bm.verts:
        if v in visited:
            continue
        comp_verts: set[bmesh.types.BMVert] = set()
        stack = [v]
        while stack:
            cur = stack.pop()
            if cur in comp_verts:
                continue
            comp_verts.add(cur)
            for e in cur.link_edges:
                other = e.other_vert(cur)
                if other not in comp_verts:
                    stack.append(other)
        visited.update(comp_verts)

        comp_faces = {f for cv in comp_verts for f in cv.link_faces}
        centroid = sum((cv.co for cv in comp_verts), Vector((0.0, 0.0, 0.0))) / max(1, len(comp_verts))
        signed_vol = 0.0
        for f in comp_faces:
            vs = [fv.co - centroid for fv in f.verts]
            for ti in range(1, len(vs) - 1):
                signed_vol += vs[0].dot(vs[ti].cross(vs[ti + 1])) / 6.0
        assert signed_vol > 0.0, (
            f"{obj.name} component #{comp_count} has inverted/zero signed_vol={signed_vol:.8f}"
        )
        comp_count += 1

    bm.free()
    return comp_count


def _run_standalone_verification() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)

    static_empty = bpy.data.objects.new("Japan_Static", None)
    static_empty.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(static_empty)
    groups: dict[str, bpy.types.Object] = {"Japan_Static": static_empty}

    result = build_detail({}, groups, mats=None)
    bpy.context.view_layer.update()

    assert isinstance(result, dict), "build_detail must return a dict"
    assert result.get("module") == "w2_12_shrine_well"
    objs = result.get("objects", [])
    assert 1 <= len(objs) <= 2, f"Expected 1-2 merged meshes, got {len(objs)}"

    total_tris = int(result.get("triangles", 0))
    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Triangle budget violation: {total_tris} outside [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}]"
    )

    min_t = [float("inf"), float("inf"), float("inf")]
    max_t = [float("-inf"), float("-inf"), float("-inf")]
    computed_tris = 0

    for obj in objs:
        assert obj.name.startswith("W2_12_"), f"Invalid object name: {obj.name}"
        assert obj.parent is static_empty, f"{obj.name} not parented to Japan_Static"
        mesh = obj.data
        assert mesh is not None and len(mesh.polygons) > 0
        assert len(mesh.uv_layers) >= 1 and mesh.uv_layers[0].name == "UVMap", (
            f"{obj.name} missing UVMap at slot 0"
        )
        assert len(mesh.color_attributes) == 0, f"{obj.name} leaked forbidden COLOR_0"

        uv_data = mesh.uv_layers[0].data
        for item in uv_data:
            u, v = item.uv
            assert math.isfinite(u) and math.isfinite(v), f"{obj.name} non-finite UV ({u}, {v})"

        for mat in mesh.materials:
            assert mat is not None and mat.name in ALLOWED_MATERIAL_SPECS, (
                f"{obj.name} uses disallowed material: {getattr(mat, 'name', None)}"
            )
            nt = mat.node_tree
            assert nt is not None
            for node in nt.nodes:
                if node.type == "BSDF_PRINCIPLED":
                    assert abs(float(node.inputs["Coat Weight"].default_value)) < 1e-5
                    assert abs(float(node.inputs["Sheen Weight"].default_value)) < 1e-5
                    assert abs(float(node.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-5

        comps = _verify_closed_outward_components(obj)
        tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
        computed_tris += tris

        mw = obj.matrix_world
        v_three = [blender_to_three(mw @ v.co) for v in mesh.vertices]
        sample_pts = list(v_three)
        for e in mesh.edges:
            va, vb = v_three[e.vertices[0]], v_three[e.vertices[1]]
            sample_pts.append((0.5 * (va[0] + vb[0]), 0.5 * (va[1] + vb[1]), 0.5 * (va[2] + vb[2])))
        for p in mesh.polygons:
            cx = sum(v_three[vi][0] for vi in p.vertices) / len(p.vertices)
            cy = sum(v_three[vi][1] for vi in p.vertices) / len(p.vertices)
            cz = sum(v_three[vi][2] for vi in p.vertices) / len(p.vertices)
            sample_pts.append((cx, cy, cz))

        for tx, ty, tz in sample_pts:
            assert not (CUTOUT_X_MIN <= tx <= CUTOUT_X_MAX and CUTOUT_Z_MIN <= tz <= CUTOUT_Z_MAX), (
                f"{obj.name} penetrates Cabin Cutout at Three.js ({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            assert tz <= -9.5, f"{obj.name} Z={tz:.3f} must stay <= -9.5 away from cabin!"
            assert ESTATE_X_MIN <= tx <= ESTATE_X_MAX and ESTATE_Z_MIN <= tz <= ESTATE_Z_MAX, (
                f"{obj.name} out of Estate bounds at ({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            assert not (6.60 <= tx <= 16.55 and -15.95 <= tz <= -8.25), (
                f"{obj.name} penetrates Inari Terrace at ({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )
            assert not (5.70 <= tx <= 6.85 and -13.05 <= tz <= -11.55), (
                f"{obj.name} penetrates Inari West Steps at ({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )

        for tx, ty, tz in v_three:
            min_t[0] = min(min_t[0], tx)
            min_t[1] = min(min_t[1], ty)
            min_t[2] = min(min_t[2], tz)
            max_t[0] = max(max_t[0], tx)
            max_t[1] = max(max_t[1], ty)
            max_t[2] = max(max_t[2], tz)

        print(
            f"  - {obj.name:28s}: tris={tris:4d}, components={comps:2d}, "
            f"mats={[m.name for m in mesh.materials]}"
        )

    assert computed_tris == total_tris
    assert min_t[1] <= 0.0, f"Well must be grounded at Y=0.0 (got min_Y={min_t[1]:.4f})"
    assert max_t[1] <= 2.35, f"Well roof exceeds clearance height under festoons (max_Y={max_t[1]:.4f})"

    print("[w2_12_shrine_well] Verification PASSED")
    print(f"  total_tris={total_tris} (budget {TRI_BUDGET_MIN}..{TRI_BUDGET_MAX})")
    print(f"  materials={result['materials']}")
    print(
        f"  World BBox (Three.js): X[{min_t[0]:.3f}..{max_t[0]:.3f}] "
        f"Y[{min_t[1]:.3f}..{max_t[1]:.3f}] Z[{min_t[2]:.3f}..{max_t[2]:.3f}]"
    )


if __name__ == "__main__":
    _run_standalone_verification()
