"""Blender 5.3 Detail Module 14: Inari Shrine Altar & Sake Barrel Enrichment.

Public entrypoint:
    build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list

Sculpts three architectural detail clusters cleanly snapped to `Prop_Inari_Shrine`
(canonical Three.js pivot `(12.2, 0.60, -12.4)`, Blender `(12.2, 12.4, 0.60)`):
  1. `Detail_14_Saisen_Bako` — Upgraded slatted hinoki cedar Shinto offering box
     with stepped dark-cedar plinth & flared hopper rim, gilded brass corner fittings,
     central brass crest emblem, and 5 slanted hinoki coin-drop grate slats centered
     on the shrine approach porch (`Three.js [12.2, 0.60, -10.62]`), strictly clearing
     both stair giboshi posts (`|x| >= 0.604`) and `Shrine_Suzu_Pivot` tassel (`z >= 0.840`).
  2. `Detail_14_Kazaridaru_Barrels` — Iconic Kyoto stacked `Kazaridaru` ceremonial
     sake barrels (`2 rows x 3` octagonal straw-wrapped barrels with crimson lacquer
     decorative bands and raised gilded brewery crests) mounted in a mortised dark-cedar
     timber rack crowned by an overhanging gabled Kawara tile roof beside the shrine
     east flank (`Three.js [15.05, 0.60, -11.88]`, yaw `-20 deg` toward approach),
     strictly clear of the shrine veranda, Weeping Sakura, Collectible Crane, and walls.
  3. `Detail_14_Roof_Finials` & `Detail_14_Gohei_Wands` — Ornate gilded `Chigi`
     crossed roof horns with angled Shinto bevel tips & diamond crossing clasps
     (`x = +-1.62`), 2 smooth gilded `Katsuogi` ridge billets (`x = +-0.43`) completing
     a stately 5-billet Shinto ridge crown, and twin sacred `Gohei` folded zig-zag paper
     wands flanking the sanctuary double doors on the raised hinoki veranda deck
     (`Three.js [11.32/13.08, 1.1475, -11.22]`).

Coordinate convention:
    Three.js (x, y, z) [+Y up, +X right, +Z front] -> Blender (x, -z, y) [+Z up, +X right, -Y front].
"""

from __future__ import annotations

import math
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

DEFAULT_SHRINE_PIVOT_THREE: tuple[float, float, float] = (12.2, 0.60, -12.4)

_MAT_UV_SCALE: dict[str, float] = {
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Gold_Brass": 1.00,
    "Mat_JP_Cream_Plaster": 1.00,
}

_FALLBACK_MATERIAL_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Cedar_Timber": ("#c89a64", 0.66, 0.0),
    "Mat_JP_Cedar_Dark_Tex": ("#524236", 0.66, 0.0),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
    "Mat_JP_Cream_Plaster": ("#ede6d6", 0.84, 0.0),
    "Mat_JP_Vermilion_Lacquer": ("#b82a1e", 0.40, 0.04),
    "Mat_JP_Kawara_Roof": ("#383d44", 0.36, 0.14),
}


# ---------------------------------------------------------------------------
# Coordinate, Layout & Lean Principled BSDF Material Helpers
# ---------------------------------------------------------------------------


def three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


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


def _resolve_shrine_pivot(layout: dict | None) -> tuple[float, float, float]:
    """Resolve `Prop_Inari_Shrine` Three.js [x, y, z] pivot from optional layout dict."""
    if isinstance(layout, dict):
        props_sec = layout.get("props")
        if isinstance(props_sec, dict) and "Prop_Inari_Shrine" in props_sec:
            entry = props_sec["Prop_Inari_Shrine"]
            p = entry.get("pivot") or entry.get("position") if isinstance(entry, dict) else entry
            if isinstance(p, (list, tuple)) and len(p) >= 3:
                return (float(p[0]), float(p[1]), float(p[2]))
        elif isinstance(props_sec, list):
            for item in props_sec:
                if isinstance(item, dict) and (item.get("nodeName") or item.get("name")) == "Prop_Inari_Shrine":
                    p = item.get("position") or item.get("pivot")
                    if isinstance(p, (list, tuple)) and len(p) >= 3:
                        return (float(p[0]), float(p[1]), float(p[2]))
    return DEFAULT_SHRINE_PIVOT_THREE


def _get_or_create_material(
    name: str,
    mats: dict[str, Any] | None = None,
) -> bpy.types.Material:
    """Reuse an existing sanctuary material or create a lean Principled BSDF fallback."""
    if isinstance(mats, dict):
        cand = mats.get(name)
        if isinstance(cand, bpy.types.Material):
            return cand

    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_color, roughness, metallic = _FALLBACK_MATERIAL_SPECS.get(name, ("#cccccc", 0.65, 0.0))
    mat = bpy.data.materials.new(name=name)
    if mat.node_tree is None:
        mat.use_nodes = True
    mat.use_backface_culling = True

    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    bsdf.inputs["Base Color"].default_value = _hex_to_linear_rgba(hex_color, 1.0)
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

    return mat


# ---------------------------------------------------------------------------
# Low-Poly Architectural BMesh Primitives & Metric UV Helpers
# ---------------------------------------------------------------------------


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


def _xf_matrix(
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> Matrix:
    return Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()


def _add_box(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    *,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add a closed 12-tri rectangular prism."""
    hx, hy, hz = size[0] * 0.5, size[1] * 0.5, size[2] * 0.5
    xf = _xf_matrix(center, rot)
    corners = (
        (-hx, -hy, -hz),
        (hx, -hy, -hz),
        (hx, -hy, hz),
        (-hx, -hy, hz),
        (-hx, hy, -hz),
        (hx, hy, -hz),
        (hx, hy, hz),
        (-hx, hy, hz),
    )
    vs = [bm.verts.new(xf @ Vector(c)) for c in corners]
    quads = (
        (0, 1, 2, 3),  # -Y front
        (5, 4, 7, 6),  # +Y back
        (4, 0, 3, 7),  # -X left
        (1, 5, 6, 2),  # +X right
        (3, 2, 6, 7),  # +Z top
        (4, 5, 1, 0),  # -Z bottom
    )
    faces: list[bmesh.types.BMFace] = []
    for q in quads:
        f = bm.faces.new([vs[i] for i in q])
        f.material_index = mat_idx
        faces.append(f)
    return faces


def _add_rect_loft(
    bm: bmesh.types.BMesh,
    rings_xy_z: Sequence[tuple[float, float, float]],
    band_mats: Sequence[int],
    *,
    center_xy: tuple[float, float] = (0.0, 0.0),
    bottom_mat: int = 0,
    top_mat: int = 0,
) -> list[bmesh.types.BMFace]:
    """Loft stacked rectangular rings `(hx, hy, z)` into a single closed watertight mesh."""
    cx, cy = center_xy
    rings: list[list[bmesh.types.BMVert]] = []
    for hx, hy, z in rings_xy_z:
        rings.append(
            [
                bm.verts.new((cx - hx, cy - hy, z)),
                bm.verts.new((cx + hx, cy - hy, z)),
                bm.verts.new((cx + hx, cy + hy, z)),
                bm.verts.new((cx - hx, cy + hy, z)),
            ]
        )

    faces: list[bmesh.types.BMFace] = []
    for bi in range(len(rings) - 1):
        r0, r1 = rings[bi], rings[bi + 1]
        m_idx = band_mats[bi]
        for k in range(4):
            kn = (k + 1) % 4
            f = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
            f.material_index = m_idx
            faces.append(f)

    f_bot = bm.faces.new(list(reversed(rings[0])))
    f_bot.material_index = bottom_mat
    faces.append(f_bot)

    f_top = bm.faces.new(rings[-1])
    f_top.material_index = top_mat
    faces.append(f_top)
    return faces


def _add_diamond_pyramid(
    bm: bmesh.types.BMesh,
    half_x: float,
    half_z: float,
    protrude_y: float,
    *,
    base_center: tuple[float, float, float],
    normal_sign_y: float = -1.0,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add a closed 6-tri raised diamond-crested emblem facing `-Y` or `+Y`."""
    bx, by, bz = base_center
    sy = -1.0 if normal_sign_y < 0.0 else 1.0
    # 4 diamond base corners ordered CCW when viewed from outward Y direction
    if sy < 0.0:
        base_pts = (
            (bx, by, bz - half_z),      # bottom
            (bx + half_x, by, bz),      # right
            (bx, by, bz + half_z),      # top
            (bx - half_x, by, bz),      # left
        )
    else:
        base_pts = (
            (bx, by, bz - half_z),      # bottom
            (bx - half_x, by, bz),      # right (from +Y)
            (bx, by, bz + half_z),      # top
            (bx + half_x, by, bz),      # left (from +Y)
        )
    v_base = [bm.verts.new(p) for p in base_pts]
    v_apex = bm.verts.new((bx, by + sy * protrude_y, bz))

    faces: list[bmesh.types.BMFace] = []
    for k in range(4):
        kn = (k + 1) % 4
        f = bm.faces.new((v_base[k], v_base[kn], v_apex))
        f.material_index = mat_idx
        faces.append(f)

    f_back = bm.faces.new(list(reversed(v_base)))
    f_back.material_index = mat_idx
    faces.append(f_back)
    return faces


def _add_octahedron(
    bm: bmesh.types.BMesh,
    radii: tuple[float, float, float],
    *,
    center: tuple[float, float, float],
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add a closed 8-tri faceted gilded octahedron ornament."""
    rx, ry, rz = radii
    cx, cy, cz = center
    v_top = bm.verts.new((cx, cy, cz + rz))
    v_bot = bm.verts.new((cx, cy, cz - rz))
    ring = [
        bm.verts.new((cx + rx, cy, cz)),
        bm.verts.new((cx, cy + ry, cz)),
        bm.verts.new((cx - rx, cy, cz)),
        bm.verts.new((cx, cy - ry, cz)),
    ]
    faces: list[bmesh.types.BMFace] = []
    for k in range(4):
        kn = (k + 1) % 4
        f1 = bm.faces.new((ring[k], ring[kn], v_top))
        f1.material_index = mat_idx
        f2 = bm.faces.new((ring[kn], ring[k], v_bot))
        f2.material_index = mat_idx
        faces.extend((f1, f2))
    return faces


def _add_y_barrel_lathe(
    bm: bmesh.types.BMesh,
    rings_yr: Sequence[tuple[float, float]],
    band_mats: Sequence[int],
    *,
    center_xz: tuple[float, float],
    segments: int = 8,
    front_cap_mat: int = 0,
    back_cap_mat: int = 0,
) -> list[bmesh.types.BMFace]:
    """Revolve `(y_val, radius)` rings along local Y (ordered front -Y to back +Y)."""
    cx, cz = center_xz
    rings: list[list[bmesh.types.BMVert]] = []
    # Half-step phase keeps flat top/bottom edges nicely aligned with cedar shelf planks
    phase = math.pi / segments
    for y_val, rad in rings_yr:
        ring = []
        for i in range(segments):
            ang = phase + (2.0 * math.pi * i) / segments
            ring.append(bm.verts.new((cx + math.cos(ang) * rad, y_val, cz + math.sin(ang) * rad)))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for bi in range(len(rings) - 1):
        r0, r1 = rings[bi], rings[bi + 1]
        m_idx = band_mats[bi]
        for i in range(segments):
            j = (i + 1) % segments
            # As angle increases from +X toward +Z around +Y, outward normal follows (r0[i], r1[i], r1[j], r0[j])
            f = bm.faces.new((r0[i], r1[i], r1[j], r0[j]))
            f.material_index = m_idx
            faces.append(f)

    # Front (-Y) cap faces -Y; Rear (+Y) cap faces +Y
    f_front = bm.faces.new(rings[0])
    f_front.material_index = front_cap_mat
    faces.append(f_front)

    f_back = bm.faces.new(list(reversed(rings[-1])))
    f_back.material_index = back_cap_mat
    faces.append(f_back)
    return faces


def _add_folded_paper_ribbon(
    bm: bmesh.types.BMesh,
    stations_xz_width: Sequence[tuple[float, float, float]],
    *,
    y_center: float,
    thickness_y: float = 0.010,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Build a continuous watertight 3D zig-zag folded paper streamer from `(x_mid, z_mid, width_x)` stations."""
    hy = thickness_y * 0.5
    rings: list[list[bmesh.types.BMVert]] = []
    for xm, zm, w in stations_xz_width:
        hw = w * 0.5
        rings.append(
            [
                bm.verts.new((xm - hw, y_center - hy, zm)),
                bm.verts.new((xm + hw, y_center - hy, zm)),
                bm.verts.new((xm + hw, y_center + hy, zm)),
                bm.verts.new((xm - hw, y_center + hy, zm)),
            ]
        )

    faces: list[bmesh.types.BMFace] = []
    for si in range(len(rings) - 1):
        r0, r1 = rings[si], rings[si + 1]
        for k in range(4):
            kn = (k + 1) % 4
            f = bm.faces.new((r0[k], r1[k], r1[kn], r0[kn]))
            f.material_index = mat_idx
            faces.append(f)

    f_top = bm.faces.new(rings[0])
    f_top.material_index = mat_idx
    faces.append(f_top)

    f_bot = bm.faces.new(list(reversed(rings[-1])))
    f_bot.material_index = mat_idx
    faces.append(f_bot)
    return faces


def _apply_metric_box_uv(bm: bmesh.types.BMesh, materials: Sequence[bpy.types.Material]) -> None:
    """Apply clean world-meter box UVs to all untagged faces using sanctuary per-material scales."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    scales = [_MAT_UV_SCALE.get(m.name, 1.0) for m in materials]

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


def _finalize_detail_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object | None,
    *,
    location: Vector | tuple[float, float, float] = (0.0, 0.0, 0.0),
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
    sharp_angle_deg: float = 52.0,
) -> bpy.types.Object:
    """Recalculate outward normals, assign metric UVMap, preserve crisp creases, and link."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    # Guarantee zero stray COLOR_0 vertex color layers for shader batching
    for col_layer in list(bm.loops.layers.color):
        bm.loops.layers.color.remove(col_layer)

    _apply_metric_box_uv(bm, materials)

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

    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    obj.rotation_euler = Euler(rotation, "XYZ")
    if obj.name not in bpy.context.scene.collection.objects:
        bpy.context.scene.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# Element 1: Slatted Hinoki Cedar Saisen-bako Offering Box
# ---------------------------------------------------------------------------


def _build_saisen_bako(
    shrine_pivot_bl: Vector,
    parent: bpy.types.Object | None,
    mat_map: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build upgraded slatted hinoki cedar Saisen-bako centered on the shrine approach porch."""
    bm = bmesh.new()
    mat_list = [
        mat_map["Mat_JP_Cedar_Dark_Tex"],  # 0: base plinth, flared hopper rim, coin trough
        mat_map["Mat_JP_Cedar_Timber"],    # 1: warm hinoki chest walls & slanted coin slats
        mat_map["Mat_JP_Gold_Brass"],      # 2: corner fittings & front sacred diamond crest
    ]

    # Centered cleanly at shrine local (0.0, -1.78, 0.0) -> Three.js (12.2, 0.60, -10.62).
    # Stepped dimensions clear stair stringers (|x| >= 0.610), giboshi posts (|x| >= 0.604 below z=0.66,
    # |x| >= 0.648 at z=0.67..0.73), and Shrine_Suzu_Pivot tassel (z_min = 0.840), while staying >=15mm
    # proud of any pre-existing offering box carcass for zero z-fighting.
    _add_rect_loft(
        bm,
        [
            (0.594, 0.315, 0.000),  # 0: grounded base foot
            (0.594, 0.315, 0.090),  # 1: dark cedar plinth top
            (0.588, 0.308, 0.688),  # 2: gently tapered hinoki chest body
            (0.626, 0.342, 0.742),  # 3: flared dark cedar hopper rim shoulder
            (0.626, 0.342, 0.8055),  # 4: hopper rim lip & recessed dark coin-well floor
        ],
        band_mats=[0, 1, 0, 0],
        bottom_mat=0,
        top_mat=0,
    )

    # 5 bold slanted warm Hinoki wooden coin-drop grate slats (top ridge z = 0.828 < suzu 0.840)
    for si in range(5):
        sy = -0.220 + si * 0.110
        _add_box(
            bm,
            (1.116, 0.042, 0.015),
            center=(0.0, sy, 0.813),
            rot=(math.radians(30.0), 0.0, 0.0),
            mat_idx=1,
        )

    # 4 proud gilded brass corner fittings wrapping the front-left & front-right corners
    # (y in [-0.318..-0.236] stays well forward of the stair giboshi posts at y in [-0.173..-0.067])
    for sx in (-1.0, 1.0):
        for cz in (0.145, 0.625):
            _add_box(
                bm,
                (0.088, 0.082, 0.062),
                center=(sx * 0.562, -0.277, cz),
                mat_idx=2,
            )

    # Raised gilded brass sacred Inari diamond crest emblem on the front face
    _add_diamond_pyramid(
        bm,
        half_x=0.115,
        half_z=0.155,
        protrude_y=0.022,
        base_center=(0.0, -0.311, 0.390),
        normal_sign_y=-1.0,
        mat_idx=2,
    )

    loc_bl = shrine_pivot_bl + Vector((0.0, -1.78, 0.0))
    return _finalize_detail_mesh(
        bm,
        "Detail_14_Saisen_Bako",
        mat_list,
        parent,
        location=loc_bl,
        sharp_angle_deg=45.0,
    )


# ---------------------------------------------------------------------------
# Element 2: Stacked Kazaridaru Sake Barrels (2x3) + Cedar Rack + Kawara Roof
# ---------------------------------------------------------------------------


def _build_kazaridaru_rack(
    shrine_pivot_three: tuple[float, float, float],
    parent: bpy.types.Object | None,
    mat_map: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build 2x3 stacked ceremonial sake barrels on a cedar rack with gabled Kawara roof."""
    bm = bmesh.new()
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_uv_tag(bm)
    mat_list = [
        mat_map["Mat_JP_Cedar_Dark_Tex"],     # 0: mortised timber rack frame & shelves
        mat_map["Mat_JP_Kawara_Roof"],        # 1: overhanging miniature gabled kawara roof
        mat_map["Mat_JP_Cream_Plaster"],      # 2: straw-wrapped sake barrel bodies & lids
        mat_map["Mat_JP_Vermilion_Lacquer"],  # 3: crimson lacquer ceremonial barrel bands
        mat_map["Mat_JP_Gold_Brass"],         # 4: gilded brewery lid crests & gable bosses
    ]

    # 1. Grounded Dark-Cedar Timber Rack (1.50m W x 0.56m D x 1.26m eave height)
    # Heavy cedar base plinth cradle resting flush at terrace Y = 0.60m (local z = 0.0)
    _add_box(bm, (1.50, 0.56, 0.145), center=(0.0, 0.0, 0.0725), mat_idx=0)
    # 4 vertical corner posts
    for px in (-0.67, 0.67):
        for py in (-0.20, 0.20):
            _add_box(bm, (0.075, 0.075, 1.20), center=(px, py, 0.68), mat_idx=0)
    # Mid-tier horizontal cedar shelf supporting Row 2 barrels
    _add_box(bm, (1.44, 0.48, 0.056), center=(0.0, 0.0, 0.640), mat_idx=0)

    # 2. Miniature Overhanging Gabled Kawara Roof (width 1.66m, depth 0.78m, ridge z = 1.52m)
    # Total Three.js height = 0.60 + 1.61 = 2.21m (strictly below Weeping Sakura blossoms at 2.30m)
    hw_r = 0.83
    hd_r = 0.39
    eave_z = 1.260
    ridge_z = 1.520
    thick_r = 0.052
    profile_yz = (
        (-hd_r, eave_z - thick_r * 0.5),
        (-hd_r, eave_z + thick_r * 0.5),
        (0.0, ridge_z + thick_r * 0.5),
        (hd_r, eave_z + thick_r * 0.5),
        (hd_r, eave_z - thick_r * 0.5),
        (0.0, ridge_z - thick_r * 0.5),
    )
    r_left = [bm.verts.new((-hw_r, py, pz)) for py, pz in profile_yz]
    r_right = [bm.verts.new((hw_r, py, pz)) for py, pz in profile_yz]
    roof_faces: list[bmesh.types.BMFace] = []
    for k in range(6):
        kn = (k + 1) % 6
        f = bm.faces.new((r_left[k], r_right[k], r_right[kn], r_left[kn]))
        f.material_index = 1
        roof_faces.append(f)
    f_gl = bm.faces.new(list(reversed(r_left)))
    f_gl.material_index = 1
    roof_faces.append(f_gl)
    f_gr = bm.faces.new(r_right)
    f_gr.material_index = 1
    roof_faces.append(f_gr)

    # Explicit slope-aligned Kawara UVs so horizontal tile courses run parallel to the eaves
    slope_ratio = math.hypot(hd_r, ridge_z - eave_z) / hd_r
    tile_scale = 0.90
    for f in roof_faces:
        f[tag_layer] = 1
        for loop in f.loops:
            co = loop.vert.co
            dist_from_eave = max(0.0, hd_r - abs(co.y)) * slope_ratio
            loop[uv_layer].uv = (co.x * tile_scale, dist_from_eave * tile_scale)

    # Raised Kawara ridge beam (omune) + twin gilded gable ridge end-cap accents
    _add_box(bm, (1.72, 0.084, 0.072), center=(0.0, 0.0, ridge_z + 0.048), mat_idx=1)
    for sx in (-1.0, 1.0):
        _add_diamond_pyramid(
            bm,
            half_x=0.048,
            half_z=0.056,
            protrude_y=0.032,
            base_center=(sx * 0.835, -0.040, ridge_z + 0.048),
            normal_sign_y=-1.0,
            mat_idx=4,
        )

    # 3. Six Stacked Ceremonial Straw-Wrapped Sake Barrels (2 rows x 3 columns)
    barrel_cols = (-0.425, 0.0, 0.425)
    barrel_rows = (0.338, 0.861)  # Row 1 rests at z=0.145; Row 2 rests on mid shelf at z=0.668
    barrel_rings = (
        (-0.215, 0.178),  # front lid rim
        (-0.125, 0.193),  # crimson ceremonial band transition
        (0.215, 0.178),   # rear straw rim
    )
    for row_z in barrel_rows:
        for col_x in barrel_cols:
            _add_y_barrel_lathe(
                bm,
                barrel_rings,
                band_mats=[3, 2],  # front crimson decorative collar + pale straw drum
                center_xz=(col_x, row_z),
                segments=8,
                front_cap_mat=2,
                back_cap_mat=2,
            )
            # Raised gilded ceremonial sake-brewery diamond crest on each front barrel lid
            _add_diamond_pyramid(
                bm,
                half_x=0.068,
                half_z=0.068,
                protrude_y=0.018,
                base_center=(col_x, -0.215, row_z),
                normal_sign_y=-1.0,
                mat_idx=4,
            )

    # Positioned cleanly on the open east flank of the shrine terrace (~X=15.16, Y=0.60, Z=-11.96 Three.js)
    # angled -20 deg toward the Inari approach stairs to mirror Prop_Ema_Board on the west flank.
    px, py, pz = shrine_pivot_three
    rack_pos_bl = three_to_blender((px + 2.96, py, pz + 0.44))
    return _finalize_detail_mesh(
        bm,
        "Detail_14_Kazaridaru_Barrels",
        mat_list,
        parent,
        location=rack_pos_bl,
        rotation=(0.0, 0.0, math.radians(-20.0)),
        sharp_angle_deg=52.0,
    )


# ---------------------------------------------------------------------------
# Element 3a: Ornate Gilded Chigi Crossed Roof Horns & Katsuogi Ridge Billets
# ---------------------------------------------------------------------------


def _add_bevel_chigi_horn(
    bm: bmesh.types.BMesh,
    x_center: float,
    fork_dir: float,
    *,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Sculpt one soaring gilded Chigi horn with authentic angled Shinto bevel-cut tip."""
    # Exact ridge center of Prop_Inari_Shrine roof is y = -0.22, ridge z = 3.80..3.90.
    # Encases the base shrine stubs cleanly with >=14mm proud margins and rises to z = 4.58!
    hx = 0.058  # width_x = 0.116m (vs existing 0.085m -> +15.5mm proud on each side)
    hy = 0.068  # chord depth = 0.136m (vs existing 0.110m -> +13mm proud on front/back)

    theta = fork_dir * math.radians(30.0)
    axis_u = Vector((0.0, math.sin(theta), math.cos(theta)))  # up along horn
    perp_v = Vector((0.0, math.cos(theta), -math.sin(theta)))  # across horn thickness

    origin = Vector((x_center, -0.22, 3.40))
    s_bot = 0.04
    s_top = 1.18  # reaches z ~ 3.40 + 1.18 * 0.866 = 4.42m (stately proportional crown!)
    # Diagonal Shinto knife-cut tip (sotosogi): outer face rises slightly higher than inner face
    tip_bevel = 0.10 * fork_dir

    bot_v0 = origin + axis_u * s_bot - perp_v * hy
    bot_v1 = origin + axis_u * s_bot + perp_v * hy
    top_v0 = origin + axis_u * (s_top - tip_bevel) - perp_v * (hy * 0.82)
    top_v1 = origin + axis_u * (s_top + tip_bevel) + perp_v * (hy * 0.82)

    pts = (
        Vector((x_center - hx, bot_v0.y, bot_v0.z)),  # 0: left-inner-bot
        Vector((x_center + hx, bot_v0.y, bot_v0.z)),  # 1: right-inner-bot
        Vector((x_center + hx, bot_v1.y, bot_v1.z)),  # 2: right-outer-bot
        Vector((x_center - hx, bot_v1.y, bot_v1.z)),  # 3: left-outer-bot
        Vector((x_center - hx * 0.90, top_v0.y, top_v0.z)),  # 4: left-inner-top
        Vector((x_center + hx * 0.90, top_v0.y, top_v0.z)),  # 5: right-inner-top
        Vector((x_center + hx * 0.90, top_v1.y, top_v1.z)),  # 6: right-outer-top
        Vector((x_center - hx * 0.90, top_v1.y, top_v1.z)),  # 7: left-outer-top
    )
    vs = [bm.verts.new(p) for p in pts]
    quads = (
        (0, 1, 5, 4),
        (1, 2, 6, 5),
        (2, 3, 7, 6),
        (3, 0, 4, 7),
        (4, 5, 6, 7),
        (3, 2, 1, 0),
    )
    faces: list[bmesh.types.BMFace] = []
    for q in quads:
        f = bm.faces.new([vs[i] for i in q])
        f.material_index = mat_idx
        faces.append(f)
    return faces


def _build_roof_finials(
    shrine_pivot_bl: Vector,
    parent: bpy.types.Object | None,
    mat_map: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build ornate gilded Chigi crossed roof horns and Katsuogi ridge billets."""
    bm = bmesh.new()
    mat_list = [mat_map["Mat_JP_Gold_Brass"]]

    # 1. Twin Gilded Crossed Chigi Horn Pairs at both gable ends (local x = +-1.62, y = -0.22)
    for side in (-1.0, 1.0):
        cx = side * 1.62
        for fork_dir in (-1.0, 1.0):
            _add_bevel_chigi_horn(bm, cx, fork_dir, mat_idx=0)
        # Sculpted faceted gilded crossing ornament cradling the Chigi fork above the ridge
        _add_octahedron(
            bm,
            radii=(0.095, 0.145, 0.145),
            center=(cx, -0.22, 3.84),
            mat_idx=0,
        )

    # 2. Two Smooth Octagonal Gilded Katsuogi Billets filling the open ridge bays at x = +-0.43
    # (exact match to shrine ridge billets at x = -0.86, 0.0, +0.86 -> unified 5-billet Shinto crown!)
    for kx in (-0.43, 0.43):
        _add_y_barrel_lathe(
            bm,
            [
                (-0.500, 0.093),
                (0.060, 0.093),
            ],
            band_mats=[0],
            center_xz=(kx, 3.900),
            segments=8,
            front_cap_mat=0,
            back_cap_mat=0,
        )

    return _finalize_detail_mesh(
        bm,
        "Detail_14_Roof_Finials",
        mat_list,
        parent,
        location=shrine_pivot_bl,
        sharp_angle_deg=52.0,
    )


# ---------------------------------------------------------------------------
# Element 3b: Twin Sacred Gohei Folded Paper Wands flanking Sanctuary Entry
# ---------------------------------------------------------------------------


def _build_gohei_wands(
    shrine_pivot_bl: Vector,
    parent: bpy.types.Object | None,
    mat_map: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build twin sacred Gohei folded zig-zag paper wands flanking the sanctuary doors."""
    bm = bmesh.new()
    mat_list = [
        mat_map["Mat_JP_Cedar_Dark_Tex"],  # 0: grounded wooden altar stands
        mat_map["Mat_JP_Gold_Brass"],      # 1: gilded vertical ceremonial wand staves
        mat_map["Mat_JP_Cream_Plaster"],   # 2: folded zig-zag white/cream sacred paper streamers
    ]

    # Exact Hinoki veranda deck top is z = 0.5475; front veranda koran rail sits at y = -1.36
    # (z_top = 0.995); inner sanctuary pillars sit at (+-0.58, -0.98); outer pillars at (+-1.38, -0.98).
    # Placing Gohei at (+-0.88, -1.18, 0.5475) gives 100% clearance and frames the doors boldly!
    deck_z = 0.5475
    gohei_y = -1.18

    for side in (-1.0, 1.0):
        gx = side * 0.88

        # Grounded square dark-cedar altar stand resting flush on veranda deck
        _add_box(bm, (0.21, 0.16, 0.105), center=(gx, gohei_y, deck_z + 0.0525), mat_idx=0)
        # Slender gilded ceremonial wand shaft rising proudly above the koran railing
        _add_box(bm, (0.032, 0.032, 0.94), center=(gx, gohei_y, deck_z + 0.56), mat_idx=1)

        # Twin symmetrical cascading 3-segment zig-zag folded sacred paper streamers (Gohei / Shide)
        # Anchored directly into the cleft gilded wand apex with zero floating air gap!
        for wing in (-1.0, 1.0):
            stations = (
                (gx + wing * 0.015, deck_z + 1.005, 0.048),
                (gx + wing * 0.125, deck_z + 0.860, 0.066),
                (gx + wing * 0.055, deck_z + 0.700, 0.072),
                (gx + wing * 0.148, deck_z + 0.525, 0.064),
            )
            _add_folded_paper_ribbon(
                bm,
                stations,
                y_center=gohei_y - 0.008,
                thickness_y=0.011,
                mat_idx=2,
            )

    return _finalize_detail_mesh(
        bm,
        "Detail_14_Gohei_Wands",
        mat_list,
        parent,
        location=shrine_pivot_bl,
        sharp_angle_deg=42.0,
    )


# ---------------------------------------------------------------------------
# Public Detail Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict | None,
    groups: dict[str, bpy.types.Object],
    mats: dict[str, Any] | None = None,
) -> list[bpy.types.Object]:
    """Build Detail 14 Inari Shrine Altar & Ceremonial Sake Barrels under `Japan_Static`."""
    shrine_pivot_three = _resolve_shrine_pivot(layout)
    shrine_pivot_bl = three_to_blender(shrine_pivot_three)
    parent = groups.get("Japan_Static") if isinstance(groups, dict) else None

    mat_map = {
        name: _get_or_create_material(name, mats)
        for name in (
            "Mat_JP_Cedar_Timber",
            "Mat_JP_Cedar_Dark_Tex",
            "Mat_JP_Gold_Brass",
            "Mat_JP_Cream_Plaster",
            "Mat_JP_Vermilion_Lacquer",
            "Mat_JP_Kawara_Roof",
        )
    }

    created = [
        _build_saisen_bako(shrine_pivot_bl, parent, mat_map),
        _build_kazaridaru_rack(shrine_pivot_three, parent, mat_map),
        _build_roof_finials(shrine_pivot_bl, parent, mat_map),
        _build_gohei_wands(shrine_pivot_bl, parent, mat_map),
    ]
    return created


# ---------------------------------------------------------------------------
# Standalone Blender Verification Runner
# ---------------------------------------------------------------------------


def _count_tris(obj: bpy.types.Object) -> int:
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _world_bbox_three(objs: Sequence[bpy.types.Object]) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    bpy.context.view_layer.update()
    xs: list[float] = []
    ys: list[float] = []
    zs: list[float] = []
    for obj in objs:
        mw = obj.matrix_world
        for corner in obj.bound_box:
            w = mw @ Vector(corner)
            xs.append(w.x)
            ys.append(w.z)   # Three.js Y = Blender Z
            zs.append(-w.y)  # Three.js Z = -Blender Y
    return ((min(xs), min(ys), min(zs)), (max(xs), max(ys), max(zs)))


if __name__ == "__main__":
    # Reset factory startup scene cleanly for isolated verification
    bpy.ops.wm.read_factory_settings(use_empty=True)
    root_static = bpy.data.objects.new("Japan_Static", None)
    bpy.context.scene.collection.objects.link(root_static)

    objs = build_detail({}, {"Japan_Static": root_static}, mats=None)
    total_tris = 0
    mat_names: set[str] = set()
    print("=== Detail 14: Inari Shrine Altar & Kazaridaru Verification ===")
    for o in objs:
        tris = _count_tris(o)
        total_tris += tris
        uv_ok = "UVMap" in o.data.uv_layers
        vcol_count = len(o.data.color_attributes)
        o_mats = [m.name for m in o.data.materials if m is not None]
        mat_names.update(o_mats)
        bmin, bmax = _world_bbox_three([o])
        print(
            f"  {o.name}: tris={tris}, uv={uv_ok}, vcol={vcol_count}, "
            f"Three X[{bmin[0]:.2f}..{bmax[0]:.2f}] Y[{bmin[1]:.2f}..{bmax[1]:.2f}] Z[{bmin[2]:.2f}..{bmax[2]:.2f}]"
        )
        assert uv_ok, f"{o.name} missing UVMap"
        assert vcol_count == 0, f"{o.name} has unexpected vertex colors"
        assert o.parent is root_static, f"{o.name} not parented to Japan_Static"

    gmin, gmax = _world_bbox_three(objs)
    print(f"TOTAL_TRIS={total_tris}")
    print(f"MATERIALS={sorted(mat_names)}")
    print(
        f"WORLD_BBOX_THREE=X[{gmin[0]:.3f}..{gmax[0]:.3f}] "
        f"Y[{gmin[1]:.3f}..{gmax[1]:.3f}] Z[{gmin[2]:.3f}..{gmax[2]:.3f}]"
    )
    assert 500 <= total_tris <= 850, f"Triangle count {total_tris} outside contract [500, 850]!"
    print("STATUS=PASS")
