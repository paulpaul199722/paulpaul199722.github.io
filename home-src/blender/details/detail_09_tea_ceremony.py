#!/usr/bin/env python3
"""Detail 09: Uji Matcha Tea Ceremony, Silk Zabuton, Tokonoma Ikebana & Engawa Geta.

Sculpts four Kyoto tea-ceremony micro-storytelling vignettes inside and directly beside
`Prop_Tea_Pavilion` (canonical Three.js pivot `(13.4, 0.0, 5.2)`, Blender `(13.4, -5.2, 0.0)`):

1. `Detail_09_Tea_Table_Vignette` — Resting flush on the existing Chabudai tabletop
   (`local Z = 0.660m`, strictly clear of the pre-existing center tea pieces):
   - Cast-iron `tetsubin` kettle with arched overhead handle, curved spout & brass knob
   - 2 glazed stoneware matcha `chawan` bowls filled with vibrant Uji matcha tea
   - Carved bamboo `chasen` matcha whisk
   - Vermilion lacquered `natsume` tea caddy with gold *maki-e* seam ring
   - Folded white linen `chakin` tea cloth
2. `Detail_09_Zabuton_Cushions` — 2 plump bevelled silk `zabuton` floor cushions with
   golden corner tassels & central tuft knots flanking the open North and South sides of
   the Chabudai on the tatami mat (`local Z = 0.327m`, zero overlap with West/East cushions).
3. `Detail_09_Tokonoma_Ikebana` — Low dark-cedar `kadan` display board straddling the NE
   alcove directly beneath `Enrich_Tokonoma_Scroll` (`local X = 1.43, Y = 1.12`), holding
   an asymmetric stoneware `ikebana` vase (`tsubo`), gnarled wooden plum branch (`ume`),
   and 6 pink plum blossom buds cleanly below the scroll bottom roller (`Z = 1.00m`).
4. `Detail_09_Engawa_Geta` — Neatly aligned pair of traditional cedar wooden `geta`
   sandals with vermilion `hanao` V-straps resting toes-outward on the flat basalt
   stepping stone outside the West Engawa (`local X ≈ -2.21, Y ≈ -0.58, Z ≈ 0.165m`),
   strictly clear of `Japan_Arch_Bridge`.

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list:
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


DEFAULT_TEA_PIVOT_THREE: tuple[float, float, float] = (13.4, 0.0, 5.2)

# Metric UV scale matching build_japan_landmarks.py / build_japan_enrichment.py
_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Bamboo_Stalk": 0.70,
}

# Fallback lean Principled BSDF definitions (used only if material is not yet in bpy.data.materials)
_MATERIAL_SPECS: dict[str, tuple[str, float, float, tuple[str, ...]]] = {
    # mat_name: (hex_srgb, roughness, metallic, alias_keys_in_mats_dict)
    "Mat_JP_Granite_Dark": ("#383c42", 0.78, 0.02, ("granite_dark", "basalt_dark")),
    "Mat_JP_Cream_Plaster": ("#efe9dc", 0.58, 0.00, ("cream_plaster",)),
    "Mat_JP_Moss_Ground": ("#4c7c34", 0.88, 0.00, ("moss_ground",)),
    "Mat_JP_Bamboo_Stalk": ("#969e54", 0.48, 0.00, ("bamboo_stalk", "bamboo_dry", "bamboo_green")),
    "Mat_JP_Vermilion_Lacquer": ("#b82e1f", 0.40, 0.04, ("vermilion_lacquer", "vermilion")),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82, ("gold_brass",)),
    "Mat_JP_Cedar_Dark_Tex": ("#3a2c22", 0.66, 0.00, ("cedar_dark_tex", "cedar_dark")),
    "Mat_JP_Cedar_Timber": ("#b88a58", 0.66, 0.00, ("cedar_timber", "hinoki", "hinoki_warm")),
    "Mat_JP_Foliage_Pink": ("#e89fb2", 0.62, 0.00, ("foliage_pink",)),
}


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Helpers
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
    """Reuse existing sanctuary material or create a lean Principled BSDF fallback.

    Strictly sets Coat Weight=0.0, Sheen Weight=0.0, Specular IOR Level=0.5, IOR=1.5
    so glTF export produces pure MeshStandardMaterial with zero Physical extensions.
    """
    existing = bpy.data.materials.get(mat_name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic, aliases = _MATERIAL_SPECS[mat_name]
    if isinstance(mats, dict):
        if mat_name in mats and mats[mat_name] is not None:
            return mats[mat_name]
        for alias in aliases:
            if alias in mats and mats[alias] is not None:
                return mats[alias]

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


# ---------------------------------------------------------------------------
# Lean Watertight BMesh Sculpting Primitives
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
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    sx, sy, sz = float(size[0]), float(size[1]), float(size[2])
    for v in verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    xf = _xf_matrix(center, rot)
    bmesh.ops.transform(bm, matrix=xf, verts=verts)
    faces = list({f for v in verts for f in v.link_faces})
    for f in faces:
        f.material_index = mat_idx
    return faces


def _bm_add_cylinder(
    bm: bmesh.types.BMesh,
    r_bot: float,
    r_top: float,
    depth: float,
    *,
    segments: int = 8,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=max(3, int(segments)),
        radius1=float(r_bot),
        radius2=float(r_top),
        depth=float(depth),
    )
    verts = ret["verts"]
    xf = _xf_matrix(center, rot)
    bmesh.ops.transform(bm, matrix=xf, verts=verts)
    faces = list({f for v in verts for f in v.link_faces})
    for f in faces:
        f.material_index = mat_idx
    return faces


def _bm_add_octahedron(
    bm: bmesh.types.BMesh,
    radii: Sequence[float],
    *,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a watertight 8-triangle faceted diamond/bud (6 verts, 8 tris)."""
    rx, ry, rz = float(radii[0]), float(radii[1]), float(radii[2])
    xf = _xf_matrix(center, rot)
    pts = [
        xf @ Vector((0.0, 0.0, -rz)),   # 0 bottom
        xf @ Vector((rx, 0.0, 0.0)),    # 1 +X
        xf @ Vector((0.0, ry, 0.0)),    # 2 +Y
        xf @ Vector((-rx, 0.0, 0.0)),   # 3 -X
        xf @ Vector((0.0, -ry, 0.0)),   # 4 -Y
        xf @ Vector((0.0, 0.0, rz)),    # 5 top
    ]
    vs = [bm.verts.new(p) for p in pts]
    tri_defs = (
        (0, 2, 1), (0, 3, 2), (0, 4, 3), (0, 1, 4),
        (5, 1, 2), (5, 2, 3), (5, 3, 4), (5, 4, 1),
    )
    faces: list[bmesh.types.BMFace] = []
    for a, b, c in tri_defs:
        f = bm.faces.new((vs[a], vs[b], vs[c]))
        f.material_index = mat_idx
        faces.append(f)
    return faces


def _bm_add_pyramid4(
    bm: bmesh.types.BMesh,
    base_half: float,
    length: float,
    *,
    origin: Vector,
    direction: Vector,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a closed 4-sided pyramid (6 tris) with apex at `origin` flaring along `direction`."""
    d_hat = direction.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(d_hat.z) < 0.92 else Vector((1.0, 0.0, 0.0))
    u_ax = d_hat.cross(ref).normalized()
    v_ax = d_hat.cross(u_ax).normalized()
    base_c = origin + d_hat * length
    v_apex = bm.verts.new(origin)
    ring = [
        bm.verts.new(base_c + (u_ax * sx + v_ax * sy) * base_half)
        for sx, sy in ((1.0, 1.0), (-1.0, 1.0), (-1.0, -1.0), (1.0, -1.0))
    ]
    faces: list[bmesh.types.BMFace] = []
    for i in range(4):
        f = bm.faces.new((v_apex, ring[(i + 1) % 4], ring[i]))
        f.material_index = mat_idx
        faces.append(f)
    f_base = bm.faces.new(tuple(ring))
    f_base.material_index = mat_idx
    faces.append(f_base)
    return faces


def _bm_add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    *,
    segments: int = 8,
    center_xy: tuple[float, float] = (0.0, 0.0),
    band_mats: Sequence[int] | None = None,
    default_mat: int = 0,
    cap_bottom_mat: int | None = None,
    cap_top_mat: int | None = None,
) -> list[bmesh.types.BMFace]:
    """Revolve a `(radius, z)` profile around +Z into a closed watertight solid."""
    cx, cy = float(center_xy[0]), float(center_xy[1])
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, z_val in profile_rz:
        ring: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = math.tau * s / segments
            ring.append(bm.verts.new((cx + math.cos(ang) * rad, cy + math.sin(ang) * rad, z_val)))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for bi in range(len(rings) - 1):
        r0, r1 = rings[bi], rings[bi + 1]
        m_idx = band_mats[bi] if (band_mats is not None and bi < len(band_mats)) else default_mat
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = m_idx
            faces.append(f)

    f_bot = bm.faces.new(list(reversed(rings[0])))
    f_bot.material_index = default_mat if cap_bottom_mat is None else cap_bottom_mat
    faces.append(f_bot)

    f_top = bm.faces.new(list(rings[-1]))
    f_top.material_index = default_mat if cap_top_mat is None else cap_top_mat
    faces.append(f_top)
    return faces


def _bm_add_tube(
    bm: bmesh.types.BMesh,
    points: Sequence[Sequence[float]],
    radii: float | Sequence[float],
    *,
    segments: int = 4,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Sweep a closed watertight circular/polygonal tube along a 3D polyline."""
    pts = [Vector(p) for p in points]
    if len(pts) < 2:
        return []
    r_list = [float(radii)] * len(pts) if isinstance(radii, (int, float)) else [float(r) for r in radii]

    rings: list[list[bmesh.types.BMVert]] = []
    prev_u: Vector | None = None
    for i, p in enumerate(pts):
        if i == 0:
            tan = pts[1] - pts[0]
        elif i == len(pts) - 1:
            tan = pts[-1] - pts[-2]
        else:
            tan = pts[i + 1] - pts[i - 1]
        tan = tan.normalized() if tan.length > 1e-6 else Vector((0.0, 0.0, 1.0))

        # Parallel-transport frame so curved spouts, handles & plum branches never twist!
        if prev_u is None:
            ref = Vector((0.0, 0.0, 1.0)) if abs(tan.z) < 0.92 else Vector((1.0, 0.0, 0.0))
            u_ax = tan.cross(ref).normalized()
        else:
            u_proj = prev_u - tan * prev_u.dot(tan)
            if u_proj.length < 1e-5:
                ref = Vector((0.0, 0.0, 1.0)) if abs(tan.z) < 0.92 else Vector((1.0, 0.0, 0.0))
                u_ax = tan.cross(ref).normalized()
            else:
                u_ax = u_proj.normalized()
        v_ax = tan.cross(u_ax).normalized()
        prev_u = u_ax

        rad = r_list[i]
        ring = []
        for s in range(segments):
            ang = math.tau * s / segments
            ring.append(bm.verts.new(p + (u_ax * math.cos(ang) + v_ax * math.sin(ang)) * rad))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx
            faces.append(f)

    f_start = bm.faces.new(list(reversed(rings[0])))
    f_start.material_index = mat_idx
    faces.append(f_start)
    f_end = bm.faces.new(list(rings[-1]))
    f_end.material_index = mat_idx
    faces.append(f_end)
    return faces


def _finalize_detail_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    location: Vector,
    *,
    sharp_angle_deg: float = 48.0,
) -> bpy.types.Object:
    """Recalculate outward normals, generate metric box UVMap, split creases, and link."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    # Apply metric world-scale box projection into UV0 (`UVMap`)
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    mat_scales = [
        _PBR_UV_SCALE.get(m.name if m is not None else "", 1.0)
        for m in materials
    ]
    for f in bm.faces:
        sc = mat_scales[f.material_index] if 0 <= f.material_index < len(mat_scales) else 1.0
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            co = loop.vert.co
            if nz >= nx and nz >= ny:
                loop[uv_layer].uv = (co.x * sc, co.y * sc)
            elif nx >= ny:
                loop[uv_layer].uv = (co.y * sc, co.z * sc)
            else:
                loop[uv_layer].uv = (co.x * sc, co.z * sc)

    if sharp_angle_deg > 0.0:
        thresh = math.radians(sharp_angle_deg)
        sharp_edges = [
            e for e in bm.edges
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
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")

    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# Component 1: Uji Matcha Tea-Ceremony Tabletop Vignette
# ---------------------------------------------------------------------------


def _build_tea_table_vignette(
    tea_pivot_bl: Vector,
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sculpt tetsubin, 2 glazed matcha chawan bowls, bamboo chasen, vermilion natsume & chakin.

    Placed flush on the existing Chabudai tabletop (`local Z = 0.660m`, flat top `X[-0.36..+0.36],
    Y[-0.46..+0.46]`) along the open North & South ceremony rows, maintaining >= 4-10cm clearance
    from all pre-existing center items in `Tea_Pavilion_Sculpt`.
    """
    bm = bmesh.new()
    mat_list = [
        m["Mat_JP_Granite_Dark"],       # 0: cast-iron tetsubin body, spout, arched handle
        m["Mat_JP_Cream_Plaster"],      # 1: glazed matcha chawan ceramic bowls & folded chakin cloth
        m["Mat_JP_Moss_Ground"],        # 2: vibrant Uji matcha tea surface inside chawan
        m["Mat_JP_Bamboo_Stalk"],       # 3: bamboo chasen whisk
        m["Mat_JP_Vermilion_Lacquer"],  # 4: vermilion lacquered natsume tea caddy
        m["Mat_JP_Gold_Brass"],         # 5: tetsubin lid finial knob & natsume maki-e gold seam
    ]
    z_tbl = 0.660

    # 1. Cast-iron `tetsubin` teapot at NW ceremony spot (-0.19, +0.32)
    tp_x, tp_y = -0.19, 0.32
    _bm_add_lathe(
        bm,
        [
            (0.048, z_tbl),
            (0.077, z_tbl + 0.042),
            (0.048, z_tbl + 0.088),
            (0.015, z_tbl + 0.106),
        ],
        segments=8,
        center_xy=(tp_x, tp_y),
        default_mat=0,
    )
    # Brushed-brass finial knob crowning the cast-iron lid
    _bm_add_octahedron(
        bm,
        (0.011, 0.011, 0.011),
        center=(tp_x, tp_y, z_tbl + 0.114),
        mat_idx=5,
    )
    # Curved pouring spout sweeping SW cleanly clear of table edge & existing chasen
    _bm_add_tube(
        bm,
        [
            (tp_x - 0.056, tp_y - 0.028, z_tbl + 0.044),
            (tp_x - 0.098, tp_y - 0.048, z_tbl + 0.068),
            (tp_x - 0.120, tp_y - 0.058, z_tbl + 0.098),
        ],
        [0.016, 0.012, 0.008],
        segments=4,
        mat_idx=0,
    )
    # Overhead arched cast-iron bail handle perpendicular to spout axis (NW <-> SE)
    h_yaw = math.radians(-62.0)
    ca, sa = math.cos(h_yaw), math.sin(h_yaw)
    handle_pts = []
    for k in range(5):
        ang = math.pi * (k / 4.0)
        r_span = math.cos(ang) * 0.074
        z_arc = z_tbl + 0.078 + math.sin(ang) * 0.092
        handle_pts.append((tp_x + r_span * ca, tp_y + r_span * sa, z_arc))
    _bm_add_tube(bm, handle_pts, 0.0065, segments=3, mat_idx=0)

    # 2. Two Glazed Matcha `chawan` bowls (North guest & South guest) with emerald matcha surface
    for ch_x, ch_y in ((0.18, 0.35), (-0.15, -0.36)):
        _bm_add_lathe(
            bm,
            [
                (0.034, z_tbl),
                (0.062, z_tbl + 0.032),
                (0.064, z_tbl + 0.068),
                (0.054, z_tbl + 0.054),
            ],
            segments=8,
            center_xy=(ch_x, ch_y),
            default_mat=1,
            cap_top_mat=2,  # Inner tea meniscus top cap painted directly in Uji matcha green!
        )

    # 3. Carved Bamboo `chasen` Matcha Whisk standing upright beside South chawan (+0.03, -0.38)
    _bm_add_lathe(
        bm,
        [
            (0.013, z_tbl),
            (0.015, z_tbl + 0.040),
            (0.029, z_tbl + 0.088),
            (0.022, z_tbl + 0.106),
        ],
        segments=6,
        center_xy=(0.03, -0.38),
        default_mat=3,
    )

    # 4. Vermilion Lacquered `natsume` Tea Caddy with delicate gold seam ring (+0.02, +0.37)
    _bm_add_lathe(
        bm,
        [
            (0.022, z_tbl),
            (0.034, z_tbl + 0.044),
            (0.0335, z_tbl + 0.056),
            (0.023, z_tbl + 0.072),
        ],
        segments=6,
        center_xy=(0.02, 0.37),
        band_mats=(4, 5, 4),
        default_mat=4,
    )

    # 5. Folded White `chakin` Linen Tea Cloth at SE table corner (+0.21, -0.36)
    chakin_yaw = math.radians(10.0)
    _bm_add_box(
        bm,
        (0.114, 0.076, 0.0065),
        center=(0.21, -0.36, z_tbl + 0.00325),
        rot=(0.0, 0.0, chakin_yaw),
        mat_idx=1,
    )
    _bm_add_box(
        bm,
        (0.104, 0.070, 0.0055),
        center=(0.208, -0.359, z_tbl + 0.00925),
        rot=(0.0, 0.0, chakin_yaw),
        mat_idx=1,
    )

    return _finalize_detail_mesh(
        bm,
        "Detail_09_Tea_Table_Vignette",
        mat_list,
        parent,
        tea_pivot_bl,
        sharp_angle_deg=48.0,
    )


# ---------------------------------------------------------------------------
# Component 2: Two Plump Bevelled Silk Zabuton Floor Cushions with Tassels
# ---------------------------------------------------------------------------


def _add_bevelled_zabuton(
    bm: bmesh.types.BMesh,
    center_xy: tuple[float, float],
    z_floor: float,
    yaw: float,
    *,
    silk_mat: int = 0,
    gold_mat: int = 1,
) -> None:
    """Sculpt a plump chamfered square silk zabuton with central dimple & 4 golden corner tassels."""
    cx, cy = float(center_xy[0]), float(center_xy[1])
    xf = _xf_matrix((cx, cy, z_floor), (0.0, 0.0, yaw))

    def _rounded_square_ring(half_s: float, corner_cut: float, z_h: float) -> list[bmesh.types.BMVert]:
        c = half_s - corner_cut
        pts = (
            (c, -half_s), (half_s, -c),
            (half_s, c), (c, half_s),
            (-c, half_s), (-half_s, c),
            (-half_s, -c), (-c, -half_s),
        )
        return [bm.verts.new(xf @ Vector((px, py, z_h))) for px, py in pts]

    # Plump 3-ring bevelled silhouette resting flat on the tatami mat (z_local = 0.0)
    r_bot = _rounded_square_ring(0.245, 0.045, 0.000)
    r_mid = _rounded_square_ring(0.270, 0.055, 0.036)
    r_top = _rounded_square_ring(0.205, 0.048, 0.074)
    v_tuft = bm.verts.new(xf @ Vector((0.0, 0.0, 0.060)))

    n = 8
    for i in range(n):
        inext = (i + 1) % n
        bm.faces.new((r_bot[i], r_bot[inext], r_mid[inext], r_mid[i])).material_index = silk_mat
        bm.faces.new((r_mid[i], r_mid[inext], r_top[inext], r_top[i])).material_index = silk_mat
        bm.faces.new((r_top[i], r_top[inext], v_tuft)).material_index = silk_mat
    bm.faces.new(list(reversed(r_bot))).material_index = silk_mat

    # Central silk tuft diamond knot (`toji-ito`) nestled in the top dimple
    _bm_add_octahedron(
        bm,
        (0.016, 0.016, 0.009),
        center=tuple(xf @ Vector((0.0, 0.0, 0.065))),
        rot=(0.0, 0.0, yaw),
        mat_idx=gold_mat,
    )

    # 4 Golden corner silk tassels (`fusa`) draping gracefully onto the tatami mat
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            p_corner = xf @ Vector((sx * 0.242, sy * 0.242, 0.034))
            p_tip = xf @ Vector((sx * 0.285, sy * 0.285, 0.015))
            _bm_add_pyramid4(
                bm,
                base_half=0.011,
                length=(p_tip - p_corner).length,
                origin=p_corner,
                direction=p_tip - p_corner,
                mat_idx=gold_mat,
            )


def _build_zabuton_cushions(
    tea_pivot_bl: Vector,
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Place 2 silk zabuton cushions flanking the open North & South sides of the Chabudai."""
    bm = bmesh.new()
    mat_list = [
        m["Mat_JP_Vermilion_Lacquer"],  # 0: rich vermilion silk brocade
        m["Mat_JP_Gold_Brass"],         # 1: golden corner tassels & center tuft knot
    ]
    z_tatami = 0.327  # Exact top surface of Tea_Tatami_Atlas (0.321 + 0.012/2)

    # North guest cushion (facing South toward Chabudai, 47cm clear of Fusuma track at Y=+1.594)
    _add_bevelled_zabuton(bm, (0.0, 0.84), z_tatami, math.radians(5.0), silk_mat=0, gold_mat=1)
    # South guest cushion (facing North toward Chabudai, 66cm clear of South railing at Y=-1.78)
    _add_bevelled_zabuton(bm, (0.0, -0.84), z_tatami, math.radians(-6.0), silk_mat=0, gold_mat=1)

    return _finalize_detail_mesh(
        bm,
        "Detail_09_Zabuton_Cushions",
        mat_list,
        parent,
        tea_pivot_bl,
        sharp_angle_deg=52.0,
    )


# ---------------------------------------------------------------------------
# Component 3: Tokonoma Alcove Ikebana Ceramic Vase & Curved Plum Branch
# ---------------------------------------------------------------------------


def _build_tokonoma_ikebana(
    tea_pivot_bl: Vector,
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sculpt tokonoma display stand, ceramic vase, asymmetric plum branch & pink buds.

    Positioned directly beneath `Enrich_Tokonoma_Scroll` (`local X = 1.622, Y = 1.12,
    bottom roller Z = 1.00m`), strictly clear of the East dado cap (`X = 1.635`),
    North Fusuma (`Y = 1.594`), and East Moon Window (`Y <= 0.56`).
    """
    bm = bmesh.new()
    mat_list = [
        m["Mat_JP_Granite_Dark"],    # 0: glazed charcoal-stoneware ikebana ceramic vase
        m["Mat_JP_Cedar_Dark_Tex"],  # 1: dark-cedar kadan display board & curved plum branches
        m["Mat_JP_Foliage_Pink"],    # 2: delicate pink plum blossom buds
    ]

    # 1. Low dark-cedar tokonoma display board (`kadan`) grounded cleanly to Engawa Z=0.320m
    #    (straddles X=1.40 tatami-to-engawa 7mm step cleanly with zero floating gap!)
    board_x, board_y = 1.43, 1.12
    z_engawa = 0.320
    _bm_add_box(bm, (0.30, 0.56, 0.044), center=(board_x, board_y, z_engawa + 0.022), mat_idx=1)
    z_board_top = z_engawa + 0.044  # 0.364m

    # 2. Ceramic Ikebana Vase (`tsubo`) placed asymmetrically at Y = 1.03m on the display board
    vx, vy = 1.43, 1.03
    _bm_add_lathe(
        bm,
        [
            (0.050, z_board_top),
            (0.094, z_board_top + 0.118),
            (0.038, z_board_top + 0.214),
            (0.048, z_board_top + 0.252),
        ],
        segments=8,
        center_xy=(vx, vy),
        default_mat=0,
    )
    z_mouth = z_board_top + 0.242  # 0.606m

    # 3. Asymmetric curved wooden plum branch (`ume`) sweeping upward & North cleanly below scroll (Z < 0.98m)
    # Primary heaven bough (Shin)
    shin_pts = [
        (vx, vy, z_mouth),
        (vx - 0.025, vy + 0.045, z_mouth + 0.115),
        (vx - 0.055, vy + 0.145, z_mouth + 0.215),
        (vx - 0.048, vy + 0.245, z_mouth + 0.305),
        (vx - 0.068, vy + 0.315, z_mouth + 0.362),  # apex Z = 0.960m (< 1.00m scroll roller!)
    ]
    _bm_add_tube(bm, shin_pts, [0.011, 0.009, 0.007, 0.0055, 0.0035], segments=3, mat_idx=1)

    # Secondary counter-balancing twig (Soe) sweeping gently South-West
    soe_pts = [
        (vx - 0.026, vy + 0.050, z_mouth + 0.120),
        (vx - 0.082, vy - 0.055, z_mouth + 0.195),
        (vx - 0.112, vy - 0.145, z_mouth + 0.245),
    ]
    _bm_add_tube(bm, soe_pts, [0.0075, 0.005, 0.003], segments=3, mat_idx=1)

    # Lower accent twig (Hikae) extending West toward interior viewing angle
    hikae_pts = [
        (vx - 0.016, vy + 0.025, z_mouth + 0.068),
        (vx - 0.095, vy + 0.095, z_mouth + 0.118),
    ]
    _bm_add_tube(bm, hikae_pts, [0.006, 0.0035], segments=3, mat_idx=1)

    # 4. Six tiny pink plum blossom buds perched along the curved branches
    bud_specs = (
        ((vx - 0.052, vy + 0.165, z_mouth + 0.232), 0.017, (0.2, 0.4, 0.5)),
        ((vx - 0.044, vy + 0.250, z_mouth + 0.312), 0.018, (0.4, -0.3, 1.1)),
        ((vx - 0.068, vy + 0.318, z_mouth + 0.365), 0.015, (-0.2, 0.5, 0.8)),
        ((vx - 0.084, vy - 0.060, z_mouth + 0.204), 0.016, (0.3, 0.2, -0.7)),
        ((vx - 0.114, vy - 0.148, z_mouth + 0.250), 0.014, (-0.3, -0.2, 0.4)),
        ((vx - 0.096, vy + 0.098, z_mouth + 0.124), 0.015, (0.2, -0.4, 1.4)),
    )
    for b_pos, b_r, b_rot in bud_specs:
        _bm_add_octahedron(bm, (b_r, b_r * 0.92, b_r * 0.85), center=b_pos, rot=b_rot, mat_idx=2)

    return _finalize_detail_mesh(
        bm,
        "Detail_09_Tokonoma_Ikebana",
        mat_list,
        parent,
        tea_pivot_bl,
        sharp_angle_deg=48.0,
    )


# ---------------------------------------------------------------------------
# Component 4: Pair of Wooden Geta Sandals on West Engawa Stepping Stone
# ---------------------------------------------------------------------------


def _add_single_geta(
    bm: bmesh.types.BMesh,
    center_xy: tuple[float, float],
    z_tooth_bot: float,
    yaw: float,
    *,
    wood_mat: int = 0,
    strap_mat: int = 1,
) -> None:
    """Sculpt one traditional wooden `kaku-geta` sandal with twin teeth (`ha`) & V-strap (`hanao`).

    Local -X is the toe end (pointing outward away from the Engawa per Japanese tea-house etiquette).
    """
    xf = _xf_matrix((center_xy[0], center_xy[1], z_tooth_bot), (0.0, 0.0, yaw))
    tooth_h = 0.042
    board_t = 0.018
    z_board_top = tooth_h + board_t

    def _xform_box(size: tuple[float, float, float], local_c: tuple[float, float, float], m_idx: int) -> None:
        faces = _bm_add_box(bm, size, center=local_c, mat_idx=m_idx)
        verts = list({v for f in faces for v in f.verts})
        bmesh.ops.transform(bm, matrix=xf, verts=verts)

    # Twin transverse cedar support teeth (`ha`)
    _xform_box((0.018, 0.084, tooth_h), (-0.056, 0.0, tooth_h * 0.5), wood_mat)
    _xform_box((0.018, 0.084, tooth_h), (0.056, 0.0, tooth_h * 0.5), wood_mat)

    # Rectangular cedar footboard (`dai`, 22.4cm long x 8.8cm wide)
    _xform_box((0.224, 0.088, board_t), (0.0, 0.0, tooth_h + board_t * 0.5), wood_mat)

    # Vermilion V-shaped fabric `hanao` thong straps arching from toe-post back to both sides
    p_toe = xf @ Vector((-0.068, 0.0, z_board_top - 0.002))
    for side_y in (-1.0, 1.0):
        p_mid = xf @ Vector((-0.022, side_y * 0.032, z_board_top + 0.032))
        p_side = xf @ Vector((0.028, side_y * 0.040, z_board_top - 0.002))
        _bm_add_tube(bm, [p_toe, p_mid, p_side], [0.0065, 0.0080, 0.0065], segments=3, mat_idx=strap_mat)


def _build_engawa_geta(
    tea_pivot_bl: Vector,
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Place a neatly aligned pair of cedar geta sandals on the West Engawa stepping stone.

    Stepping stone #2 (`Tea_Pavilion_Sculpt`, centered `local X=-2.18, Y=-0.42`) has a flat
    exposed basalt plateau over `X[-2.34..-2.00], Y[-0.70..-0.47]` at `Z = 0.160..0.169m`,
    strictly clear of `Japan_Arch_Bridge` (`Y >= -0.435`). Teeth seat cleanly at `Z = 0.156m`.
    """
    bm = bmesh.new()
    mat_list = [
        m["Mat_JP_Cedar_Timber"],       # 0: warm hinoki/cedar wooden footboard & teeth
        m["Mat_JP_Vermilion_Lacquer"],  # 1: vermilion fabric hanao straps
    ]

    z_tooth_bot = 0.156  # Grounded 4-10mm into the hand-cleft basalt top (0.160..0.169m) -> zero gap!
    _add_single_geta(bm, (-2.205, -0.515), z_tooth_bot, math.radians(4.0), wood_mat=0, strap_mat=1)
    _add_single_geta(bm, (-2.215, -0.635), z_tooth_bot, math.radians(-3.0), wood_mat=0, strap_mat=1)

    return _finalize_detail_mesh(
        bm,
        "Detail_09_Engawa_Geta",
        mat_list,
        parent,
        tea_pivot_bl,
        sharp_angle_deg=48.0,
    )


# ---------------------------------------------------------------------------
# Public Contract Entrypoint
# ---------------------------------------------------------------------------


def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list:
    """Build Detail 09 (Tea Ceremony Vignette, Zabuton, Tokonoma Ikebana & Engawa Geta).

    Parents all `Detail_09_*` mesh objects under `groups["Japan_Static"]` and returns them.
    """
    parent = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if parent is None:
        parent = bpy.data.objects.get("Japan_Static")
    if parent is None:
        raise RuntimeError("Missing required canonical group `Japan_Static` in `groups`.")

    tea_pivot_three = _resolve_tea_pivot(layout)
    tea_pivot_bl = _three_to_blender(tea_pivot_three)

    resolved_mats: dict[str, bpy.types.Material] = {
        name: _get_or_create_material(name, mats)
        for name in _MATERIAL_SPECS
    }

    created: list[bpy.types.Object] = [
        _build_tea_table_vignette(tea_pivot_bl, parent, resolved_mats),
        _build_zabuton_cushions(tea_pivot_bl, parent, resolved_mats),
        _build_tokonoma_ikebana(tea_pivot_bl, parent, resolved_mats),
        _build_engawa_geta(tea_pivot_bl, parent, resolved_mats),
    ]
    return created


# ---------------------------------------------------------------------------
# Standalone Factory-Startup Self-Test
# ---------------------------------------------------------------------------


def _count_tris(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _world_bbox(objs: Sequence[bpy.types.Object]) -> tuple[Vector, Vector]:
    bpy.context.view_layer.update()
    pts: list[Vector] = []
    for obj in objs:
        if obj.type != "MESH" or obj.data is None:
            continue
        mw = obj.matrix_world
        pts.extend(mw @ v.co for v in obj.data.vertices)
    if not pts:
        return Vector((0.0, 0.0, 0.0)), Vector((0.0, 0.0, 0.0))
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return mn, mx


def _run_standalone_test() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    layout_path = Path(__file__).resolve().parent.parent / "japan_layout.json"
    layout: dict[str, Any] = {}
    if layout_path.exists():
        layout = json.loads(layout_path.read_text(encoding="utf-8"))

    japan_static = bpy.data.objects.new("Japan_Static", None)
    japan_static.location = (0.0, 0.0, 0.0)
    scene.collection.objects.link(japan_static)
    groups = {"Japan_Static": japan_static}

    objs = build_detail(layout, groups)
    bpy.context.view_layer.update()

    total_tris = 0
    used_mats: set[str] = set()
    print("\n[Detail 09] Uji Matcha Tea Ceremony Verification:")
    for obj in objs:
        tris = _count_tris(obj)
        total_tris += tris
        uv_names = [u.name for u in obj.data.uv_layers]
        mats_here = [mt.name for mt in obj.data.materials if mt is not None]
        used_mats.update(mats_here)
        mn_o, mx_o = _world_bbox([obj])
        assert obj.parent == japan_static, f"{obj.name} not parented to Japan_Static"
        assert "UVMap" in uv_names, f"{obj.name} missing UVMap"
        assert len(obj.data.color_attributes) == 0, f"{obj.name} leaked color_attributes"
        print(
            f"  - {obj.name:30s}: {tris:4d} tris | UVs={uv_names} | "
            f"bl_bbox=[({mn_o.x:.3f},{mn_o.y:.3f},{mn_o.z:.3f})..({mx_o.x:.3f},{mx_o.y:.3f},{mx_o.z:.3f})]"
        )

    # Verify lean Principled BSDF materials (Coat=0, Sheen=0, Specular IOR=0.5)
    for m_name in sorted(used_mats):
        mat = bpy.data.materials[m_name]
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        assert bsdf is not None, f"{m_name} missing Principled BSDF"
        assert abs(float(bsdf.inputs["Coat Weight"].default_value)) < 1e-6, f"{m_name} Coat != 0"
        assert abs(float(bsdf.inputs["Sheen Weight"].default_value)) < 1e-6, f"{m_name} Sheen != 0"
        assert abs(float(bsdf.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-6, f"{m_name} Spec != 0.5"

    mn_bl, mx_bl = _world_bbox(objs)
    t_corners = [
        _blender_to_three((x, y, z))
        for x in (mn_bl.x, mx_bl.x)
        for y in (mn_bl.y, mx_bl.y)
        for z in (mn_bl.z, mx_bl.z)
    ]
    t_min = tuple(min(c[i] for c in t_corners) for i in range(3))
    t_max = tuple(max(c[i] for c in t_corners) for i in range(3))

    assert 500 <= total_tris <= 850, f"Triangle budget violation: {total_tris} not in [500, 850]"
    # Verify strictly outside Cabin Cutout X[-8.08..8.08], Z[-7.58..7.58] Three.js
    assert t_min[0] > 8.10, f"Cabin cutout X clearance violation: min_x={t_min[0]:.3f}"

    print(f"  TOTAL TRIS : {total_tris} (budget 500-850 PASS)")
    print(f"  MATERIALS  : {sorted(used_mats)}")
    print(f"  BBOX BL    : ({mn_bl.x:.3f}, {mn_bl.y:.3f}, {mn_bl.z:.3f}) .. ({mx_bl.x:.3f}, {mx_bl.y:.3f}, {mx_bl.z:.3f})")
    print(f"  BBOX THREE : ({t_min[0]:.3f}, {t_min[1]:.3f}, {t_min[2]:.3f}) .. ({t_max[0]:.3f}, {t_max[1]:.3f}, {t_max[2]:.3f})")
    print("[Detail 09] ALL CHECKS PASSED.")


if __name__ == "__main__":
    _run_standalone_test()
