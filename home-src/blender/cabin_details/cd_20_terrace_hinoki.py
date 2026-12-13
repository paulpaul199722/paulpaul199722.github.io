#!/usr/bin/env python3
"""Wave 2 Micro-Detail Builder: `cd_20_terrace_hinoki` (Upper Roof Terrace Hinoki Spa Ritual).

Elevates the NW Upper Roof Terrace Hinoki soaking-tub zone (`Prop_Terrace_Tub` &
`Furn_Terrace_SideTable`, `Y = 3.28m`) with Kyoto x Nordic open-air onsen craft
without modifying `Prop_Terrace_Tub`, `Terrace_Tub_Water`, `Emissive_Tub_LED`,
or the existing Hinoki bath caddy tray:

1. Carved Hinoki Wood Water Ladle (`hishaku`) — 8-sided hollowed coopered cup
   with wet-Hinoki interior cavity, blackened-bronze tension band, and tapered
   through-tenon handle resting flush across the bare SSW tub rim (`Y = 3.920m`).
2. 2-Panel Slatted Hinoki Folding Tub Cover (`furo-futa`) — custom arc-trimmed
   2-panel double-folded Hinoki slats with wet-Hinoki grip battens and
   blackened-bronze fold hinges seated flush on the NW rear third of the tub
   rim (`uy in [0.314, 0.522]`, >=21mm clear of caddy tray, >57 deg clear of
   East bath filler, leaving central steam column completely unobstructed).
3. Two-Tier Mortised Hinoki Step Stool (`kigumi`) — sculpted L-stepped solid
   Hinoki trestle cheeks, blackened-bronze moisture-barrier skid rails, 4
   spaced drainage treads, and proud through-tenon wet-Hinoki cross-stretcher
   grounded flush at `Y = 3.280m` on the accessible South entry side of the tub.
4. Dark Basalt Sake Tray, Tokkuri & Dual Ochoko Cups — chiseled dark basalt
   serving slab resting flush on the open SW quadrant of `Terrace_Side_Table`
   (`Y = 3.720m`, >=14mm clear of towel, matcha bowl & tea-light lantern),
   topped with an 8-sided two-tone stoneware/porcelain sake carafe (`tokkuri`)
   and 2 hollowed porcelain/stoneware sake cups (`ochoko`).
5. Japanese-Nordic Aromatherapy Garden Lantern — stepped blackened-bronze
   plinth, 4 slender corner posts, pitched pagoda-Nordic hood, brushed-brass
   vent cap, brass candle dish, 8-sided beeswax pillar candle, and arched brass
   carry bail grounded flush at `Y = 3.280m` beside the step stool & side table.

Coordinate convention:
    Three.js (x, y, z) [+Y up, +X right, +Z front]
    -> Blender (x, -z, y) [+Z up, +X right, -Y front].

Public entrypoint:
    build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict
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


MODULE_NAME = "cd_20_terrace_hinoki"
TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650


# ---------------------------------------------------------------------------
# Coordinate & Color Helpers
# ---------------------------------------------------------------------------


def t2b(pt: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) [+Y up, +Z front] to Blender (x, -z, y)."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def b2t(vec: Vector | Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _srgb_to_linear(c: float) -> float:
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    r = int(h[0:2], 16) / 255.0
    g = int(h[2:4], 16) / 255.0
    b = int(h[4:6], 16) / 255.0
    return (_srgb_to_linear(r), _srgb_to_linear(g), _srgb_to_linear(b), 1.0)


# ---------------------------------------------------------------------------
# Material Resolution (+0 New Materials When Loaded In Cabin Scene)
# ---------------------------------------------------------------------------


_MATERIAL_SPECS: dict[str, tuple[str, list[str], str, float, float]] = {
    # key: (canonical_name, alias_keys, hex_srgb, roughness, metallic)
    "hinoki": (
        "Mat_Int_Hinoki_Cedar",
        ["Mat_Int_Hinoki_Cedar", "hinoki_cedar", "hinoki"],
        "#d7b88d",
        0.54,
        0.0,
    ),
    "hinoki_wet": (
        "Mat_Int_Hinoki_Cedar_Wet",
        ["Mat_Int_Hinoki_Cedar_Wet", "hinoki_wet"],
        "#9b774f",
        0.34,
        0.0,
    ),
    "basalt": (
        "Mat_Basalt_Charcoal",
        ["Mat_Basalt_Charcoal", "Mat_Int_Stone_Basalt", "basalt_charcoal", "stone_basalt"],
        "#25282e",
        0.56,
        0.0,
    ),
    "stoneware": (
        "Mat_Int_Stoneware_Clay",
        ["Mat_Int_Stoneware_Clay", "stoneware_clay"],
        "#8f7a65",
        0.74,
        0.0,
    ),
    "porcelain": (
        "Mat_Int_Porcelain_White",
        ["Mat_Int_Porcelain_White", "porcelain_white"],
        "#e6e1d7",
        0.24,
        0.0,
    ),
    "bronze": (
        "Mat_Int_Bronze_Blackened",
        ["Mat_Int_Bronze_Blackened", "Mat_Int_Steel_Blackened", "bronze_blackened", "steel_black"],
        "#27201b",
        0.34,
        0.88,
    ),
    "brass": (
        "Mat_Int_Brass_Brushed",
        ["Mat_Int_Brass_Brushed", "Mat_Brushed_Brass", "brass"],
        "#c59e58",
        0.28,
        0.92,
    ),
    "beeswax": (
        "Mat_Int_Beeswax_Candle",
        ["Mat_Int_Beeswax_Candle", "beeswax"],
        "#e0c896",
        0.58,
        0.0,
    ),
}


def _create_fallback_pbr(
    name: str,
    hex_srgb: str,
    roughness: float,
    metallic: float,
) -> bpy.types.Material:
    """Create a strict lightweight Principled BSDF fallback (Coat=0, Sheen=0, SpecIOR=0.5)."""
    mat = bpy.data.materials.new(name=name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    bsdf.inputs["Base Color"].default_value = _hex_to_linear_rgba(hex_srgb)
    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = float(metallic)
    bsdf.inputs["Coat Weight"].default_value = 0.0
    bsdf.inputs["Sheen Weight"].default_value = 0.0
    bsdf.inputs["Specular IOR Level"].default_value = 0.5
    return mat


def _resolve_palette(materials: dict[str, Any] | None) -> dict[str, bpy.types.Material]:
    """Reuse existing lightweight cabin materials, falling back to minimal Principled BSDF."""
    resolved: dict[str, bpy.types.Material] = {}
    for key, (canon_name, aliases, hex_srgb, rough, metal) in _MATERIAL_SPECS.items():
        found: bpy.types.Material | None = None
        if materials:
            for ak in aliases:
                cand = materials.get(ak)
                if isinstance(cand, bpy.types.Material):
                    found = cand
                    break
        if found is None:
            for ak in aliases:
                if ak.startswith("Mat_"):
                    cand = bpy.data.materials.get(ak)
                    if cand is not None:
                        found = cand
                        break
        if found is None:
            found = _create_fallback_pbr(canon_name, hex_srgb, rough, metal)
        resolved[key] = found
    return resolved


# ---------------------------------------------------------------------------
# Layout Metrics Extraction
# ---------------------------------------------------------------------------


def _extract_terrace_metrics(layout: dict[str, Any]) -> dict[str, Any]:
    """Read exact canonical terrace floor, tub pivot, and side table bounds from cabin_layout.json."""
    arch = layout.get("architecture", {})
    floors = arch.get("floors", {})
    terrace = floors.get("upperRoofTerrace", {})
    floor_y = float(terrace.get("topY", arch.get("loftFloorY", 3.28)))

    # Prop_Terrace_Tub exact pivot (default [-3.44, 3.28, -2.22])
    tub_pivot = (-3.44, floor_y, -2.22)
    for prop in layout.get("props", []):
        if prop.get("nodeName") == "Prop_Terrace_Tub":
            anim = prop.get("animation", {})
            piv = anim.get("pivot") or prop.get("position")
            if piv and len(piv) == 3:
                tub_pivot = (float(piv[0]), float(floor_y), float(piv[2]))
            break

    # Furn_Terrace_SideTable exact footprint (default min[-3.01,3.28,-0.87]..max[-2.63,3.72,-0.49])
    side_table_center = (-2.82, -0.68)
    side_table_top_y = floor_y + 0.440
    for fp in arch.get("furnitureFootprints", []):
        if fp.get("id") == "Furn_Terrace_SideTable":
            fmin = fp["min"]
            fmax = fp["max"]
            side_table_center = (
                0.5 * (float(fmin[0]) + float(fmax[0])),
                0.5 * (float(fmin[2]) + float(fmax[2])),
            )
            side_table_top_y = float(fmax[1])
            break

    planter_box = terrace.get("planterBox", {"min": [-4.24, 3.28, -1.1], "max": [-3.55, 3.82, -0.38]})
    walkable_box = terrace.get("walkableBox", {"min": [-4.22, 3.28, -3.02], "max": [-1.4, 5.5, -0.38]})

    return {
        "floor_y": floor_y,
        "tub_pivot": tub_pivot,
        "tub_rim_y": floor_y + 0.640,   # Matches sculpt_outdoor.py tub_h = 0.640m -> 3.920m
        "tub_r_inner": 0.464,
        "tub_r_outer": 0.535,
        "tub_r_crown": 0.495,
        "side_table_x": side_table_center[0],
        "side_table_z": side_table_center[1],
        "side_table_top_y": side_table_top_y,
        "side_table_flat_r": 0.176,
        "planter_min": [float(v) for v in planter_box["min"]],
        "planter_max": [float(v) for v in planter_box["max"]],
        "walk_min": [float(v) for v in walkable_box["min"]],
        "walk_max": [float(v) for v in walkable_box["max"]],
    }


# ---------------------------------------------------------------------------
# Manifold BMesh Sculpting Primitives
# ---------------------------------------------------------------------------


def _bm_add_quad_prism(
    bm: bmesh.types.BMesh,
    bottom_ring: Sequence[Vector],
    top_ring: Sequence[Vector],
    *,
    mat_idx: int = 0,
    smooth_sides: bool = False,
) -> list[bmesh.types.BMFace]:
    """Create a watertight closed prism lofted between two equal-length 3D rings."""
    n = len(bottom_ring)
    assert n >= 3 and len(top_ring) == n
    v_bot = [bm.verts.new(Vector(p)) for p in bottom_ring]
    v_top = [bm.verts.new(Vector(p)) for p in top_ring]

    faces: list[bmesh.types.BMFace] = []
    for i in range(n):
        j = (i + 1) % n
        f = bm.faces.new((v_bot[i], v_bot[j], v_top[j], v_top[i]))
        f.material_index = mat_idx
        f.smooth = smooth_sides
        faces.append(f)

    fb = bm.faces.new(list(reversed(v_bot)))
    fb.material_index = mat_idx
    fb.smooth = False
    faces.append(fb)

    ft = bm.faces.new(v_top)
    ft.material_index = mat_idx
    ft.smooth = False
    faces.append(ft)
    return faces


def _bm_add_box_bl(
    bm: bmesh.types.BMesh,
    size_xyz: Sequence[float],
    center_bl: Sequence[float],
    *,
    rot_xyz: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add an oriented watertight box in Blender coordinates (12 tris)."""
    hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
    xform = Matrix.Translation(Vector(center_bl)) @ Euler(rot_xyz, "XYZ").to_matrix().to_4x4()
    bot = [xform @ Vector(p) for p in ((-hx, -hy, -hz), (+hx, -hy, -hz), (+hx, +hy, -hz), (-hx, +hy, -hz))]
    top = [xform @ Vector(p) for p in ((-hx, -hy, +hz), (+hx, -hy, +hz), (+hx, +hy, +hz), (-hx, +hy, +hz))]
    return _bm_add_quad_prism(bm, bot, top, mat_idx=mat_idx, smooth_sides=False)


def _bm_add_frustum_box_bl(
    bm: bmesh.types.BMesh,
    bot_xy: tuple[float, float],
    top_xy: tuple[float, float],
    height: float,
    base_center_bl: Sequence[float],
    *,
    yaw_z: float = 0.0,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add a tapered 4-sided architectural frustum with bottom resting at base_center_bl.z (12 tris)."""
    hbx, hby = bot_xy[0] * 0.5, bot_xy[1] * 0.5
    htx, hty = top_xy[0] * 0.5, top_xy[1] * 0.5
    xform = Matrix.Translation(Vector(base_center_bl)) @ Euler((0.0, 0.0, yaw_z), "XYZ").to_matrix().to_4x4()
    bot = [xform @ Vector(p) for p in ((-hbx, -hby, 0.0), (+hbx, -hby, 0.0), (+hbx, +hby, 0.0), (-hbx, +hby, 0.0))]
    top = [xform @ Vector(p) for p in ((-htx, -hty, height), (+htx, -hty, height), (+htx, +hty, height), (-htx, +hty, height))]
    return _bm_add_quad_prism(bm, bot, top, mat_idx=mat_idx, smooth_sides=False)


def _bm_add_lathe_bl(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    base_center_bl: Sequence[float],
    *,
    segments: int = 8,
    span_mats: Sequence[int] | None = None,
    default_mat: int = 0,
    bot_cap_mat: int | None = None,
    top_cap_mat: int | None = None,
    smooth_sides: bool = True,
    yaw_offset: float = 0.0,
) -> list[bmesh.types.BMFace]:
    """Revolve an open or hollowed (radius, z) profile into a watertight solid around Blender +Z."""
    c = Vector(base_center_bl)
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, zv in profile_rz:
        ring: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = yaw_offset + (2.0 * math.pi * s) / segments
            ring.append(bm.verts.new(c + Vector((math.cos(ang) * rad, math.sin(ang) * rad, zv))))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    n_spans = len(rings) - 1
    for si in range(n_spans):
        r0 = rings[si]
        r1 = rings[si + 1]
        m_i = span_mats[si] if (span_mats is not None and si < len(span_mats)) else default_mat
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = m_i
            f.smooth = smooth_sides
            faces.append(f)

    fb = bm.faces.new(list(reversed(rings[0])))
    fb.material_index = default_mat if bot_cap_mat is None else bot_cap_mat
    fb.smooth = False
    faces.append(fb)

    ft = bm.faces.new(rings[-1])
    ft.material_index = default_mat if top_cap_mat is None else top_cap_mat
    ft.smooth = False
    faces.append(ft)
    return faces


def _bm_add_lofted_sections_bl(
    bm: bmesh.types.BMesh,
    sections: Sequence[Sequence[Vector]],
    *,
    mat_idx: int = 0,
    smooth_sides: bool = False,
) -> list[bmesh.types.BMFace]:
    """Loft a sequence of equal-length 3D cross-sections into a watertight manifold solid."""
    rings = [[bm.verts.new(Vector(p)) for p in sec] for sec in sections]
    n_ring = len(rings[0])
    faces: list[bmesh.types.BMFace] = []
    for si in range(len(rings) - 1):
        r0, r1 = rings[si], rings[si + 1]
        for k in range(n_ring):
            kn = (k + 1) % n_ring
            f = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
            f.material_index = mat_idx
            f.smooth = smooth_sides
            faces.append(f)

    f0 = bm.faces.new(list(reversed(rings[0])))
    f0.material_index = mat_idx
    f0.smooth = False
    faces.append(f0)

    f1 = bm.faces.new(rings[-1])
    f1.material_index = mat_idx
    f1.smooth = False
    faces.append(f1)
    return faces


# ---------------------------------------------------------------------------
# Normal Verification, Metric UV0 & Mesh Finalization
# ---------------------------------------------------------------------------


def _ensure_outward_normals(bm: bmesh.types.BMesh) -> None:
    """Recalculate outward normals and verify positive signed volume per closed component."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.faces.ensure_lookup_table()
    visited: set[int] = set()
    for f in bm.faces:
        if f.index in visited:
            continue
        comp: list[bmesh.types.BMFace] = []
        queue: deque[bmesh.types.BMFace] = deque([f])
        visited.add(f.index)
        while queue:
            cur = queue.popleft()
            comp.append(cur)
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited:
                        visited.add(nf.index)
                        queue.append(nf)

        # Signed volume of closed polyhedron using fan triangulation of each face
        vol6 = 0.0
        for cf in comp:
            vs = [v.co for v in cf.verts]
            v0 = vs[0]
            for idx in range(1, len(vs) - 1):
                vol6 += v0.dot(vs[idx].cross(vs[idx + 1]))
        if vol6 < 0.0:
            bmesh.ops.reverse_faces(bm, faces=comp)


def _apply_metric_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Assign meter-scale box-projected UV coordinates on layer 'UVMap'."""
    uv_layer = mesh.uv_layers.get("UVMap")
    if uv_layer is None:
        uv_layer = mesh.uv_layers.new(name="UVMap")
    uv_data = uv_layer.data
    verts = mesh.vertices
    for poly in mesh.polygons:
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for loop_idx in poly.loop_indices:
            co = verts[mesh.loops[loop_idx].vertex_index].co
            if nz >= nx and nz >= ny:
                uv_data[loop_idx].uv = (float(co.x * scale), float(co.y * scale))
            elif nx >= ny:
                uv_data[loop_idx].uv = (float(co.y * scale), float(co.z * scale))
            else:
                uv_data[loop_idx].uv = (float(co.x * scale), float(co.z * scale))


def _finalize_detail_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    mats: list[bpy.types.Material],
    parent: bpy.types.Object | None,
    *,
    uv_scale: float = 1.0,
) -> bpy.types.Object:
    """Finalize watertight outward-normal BMesh with metric UVMap and link under Cabin_Static."""
    _ensure_outward_normals(bm)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in mats:
        mesh.materials.append(mat)
    _apply_metric_box_uv(mesh, scale=uv_scale)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector((0.0, 0.0, 0.0))
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# Mesh 1: Hinoki Bath Woodwork (Folding Tub Cover + Ladle + Two-Tier Step Stool)
# ---------------------------------------------------------------------------


def _build_hinoki_woodwork(
    metrics: dict[str, Any],
    pal: dict[str, bpy.types.Material],
    parent: bpy.types.Object | None,
) -> bpy.types.Object:
    """Build merged CD_20_Terrace_Hinoki_Woodwork (cover + water ladle + mortised step stool)."""
    bm = bmesh.new()
    mats = [
        pal["hinoki"],      # 0 - warm dry Hinoki cedar
        pal["hinoki_wet"],  # 1 - darker wet/oiled Hinoki contrast (ladle cavity, battens, tenon)
        pal["bronze"],      # 2 - blackened-bronze hinges, ladle tension hoop & moisture skids
    ]

    tub_c = t2b(metrics["tub_pivot"])  # (-3.44, +2.22, 3.28)
    rim_z = float(metrics["tub_rim_y"])  # 3.920m in Blender Z
    floor_z = float(metrics["floor_y"])  # 3.280m in Blender Z

    # =========================================================================
    # 1. 2-Panel Slatted Hinoki Folding Tub Cover (NW rear third of tub rim)
    #    Matches caddy tray axes ux=(+cos45,+sin45,0), uy=(-sin45,+cos45,0).
    #    Existing caddy occupies uy in [0.133, 0.293]; cover sits cleanly in
    #    uy in [0.314, 0.522] (>=21mm gap from caddy, >57 deg from East filler).
    # =========================================================================
    ux = Vector((0.70710678, 0.70710678, 0.0))
    uy = Vector((-0.70710678, 0.70710678, 0.0))
    cover_rot_z = math.radians(45.0)

    def _tub_uvz(u_val: float, v_val: float, z_world: float) -> Vector:
        return Vector((tub_c.x, tub_c.y, z_world)) + ux * u_val + uy * v_val

    def _add_arc_slat(v0: float, v1: float, r_clip: float, z0: float, z1: float, mat_idx: int) -> None:
        hx0 = math.sqrt(max(0.001, r_clip * r_clip - v0 * v0))
        hx1 = math.sqrt(max(0.001, r_clip * r_clip - v1 * v1))
        bot = [
            _tub_uvz(-hx0, v0, z0),
            _tub_uvz(+hx0, v0, z0),
            _tub_uvz(+hx1, v1, z0),
            _tub_uvz(-hx1, v1, z0),
        ]
        top = [
            _tub_uvz(-hx0, v0, z1),
            _tub_uvz(+hx0, v0, z1),
            _tub_uvz(+hx1, v1, z1),
            _tub_uvz(-hx1, v1, z1),
        ]
        _bm_add_quad_prism(bm, bot, top, mat_idx=mat_idx, smooth_sides=False)

    # Lower Panel A (2 custom arc-trimmed Hinoki slats resting flush on rim_z = 3.920m)
    _add_arc_slat(0.314, 0.412, 0.528, rim_z, rim_z + 0.013, mat_idx=0)
    _add_arc_slat(0.418, 0.514, 0.528, rim_z, rim_z + 0.013, mat_idx=0)

    # Upper Folded Panel B (2 matching arc-trimmed slats neatly folded back atop Panel A)
    _add_arc_slat(0.324, 0.414, 0.518, rim_z + 0.015, rim_z + 0.028, mat_idx=0)
    _add_arc_slat(0.420, 0.508, 0.518, rim_z + 0.015, rim_z + 0.028, mat_idx=0)

    # 2 Transverse wet-Hinoki grip battens atop folded Panel B
    for u_bat in (-0.145, +0.145):
        _bm_add_box_bl(
            bm,
            (0.024, 0.156, 0.012),
            tuple(_tub_uvz(u_bat, 0.408, rim_z + 0.034)),
            rot_xyz=(0.0, 0.0, cover_rot_z),
            mat_idx=1,
        )

    # 2 Blackened-bronze fold hinge straps bridging the NW outer fold seam
    for u_hng in (-0.075, +0.075):
        _bm_add_box_bl(
            bm,
            (0.020, 0.020, 0.026),
            tuple(_tub_uvz(u_hng, 0.510, rim_z + 0.015)),
            rot_xyz=(0.0, 0.0, cover_rot_z),
            mat_idx=2,
        )

    # =========================================================================
    # 2. Carved Hinoki Wood Water Ladle (`hishaku`) across bare SSW tub rim
    #    Cup base rests flush on rim crown at ang=-118 deg, r=0.495m, Y=3.920m;
    #    tapered mortised handle slopes across rim chord so tail rests flush on
    #    rim crown at ang=-80 deg, r=0.495m, Y=3.920m.
    # =========================================================================
    r_crown = float(metrics["tub_r_crown"])  # 0.495m
    ang_cup = math.radians(-118.0)
    ang_tail = math.radians(-80.0)

    cup_xy = Vector((tub_c.x + math.cos(ang_cup) * r_crown, tub_c.y + math.sin(ang_cup) * r_crown, rim_z))
    tail_xy = Vector((tub_c.x + math.cos(ang_tail) * r_crown, tub_c.y + math.sin(ang_tail) * r_crown, rim_z))

    # 8-sided hollowed coopered Hinoki ladle cup (4 ring spans = 76 tris):
    # [0] blackened-bronze bottom coopered band, [1] carved Hinoki outer wall,
    # [2] 7mm rim lip, [3] wet-Hinoki hollowed inner wall & floor.
    ladle_profile_hollow = [
        (0.041, 0.000),  # 0: outer base (flush on rim_z)
        (0.0435, 0.022), # 1: blackened-bronze bottom coopered band top
        (0.045, 0.066),  # 2: upper carved Hinoki outer rim
        (0.038, 0.066),  # 3: inner lip edge
        (0.035, 0.012),  # 4: recessed wet-Hinoki inner floor
    ]
    _bm_add_lathe_bl(
        bm,
        ladle_profile_hollow,
        cup_xy,
        segments=8,
        span_mats=[2, 0, 0, 1],
        default_mat=0,
        bot_cap_mat=0,
        top_cap_mat=1,
        smooth_sides=True,
        yaw_offset=ang_cup,
    )

    # Tapered carved Hinoki through-tenon handle (12 tris closed tapered beam)
    # Starts 5mm past far wall of cup (classic protruding mortise tenon), passes through cup wall
    # at z = rim_z + 0.046m, and slopes down cleanly so its tail underside touches rim_z at tail_xy!
    chord_vec = tail_xy - cup_xy
    h_dir = Vector((chord_vec.x, chord_vec.y, 0.0)).normalized()
    h_side = Vector((-h_dir.y, h_dir.x, 0.0))

    p_start = cup_xy - h_dir * 0.049 + Vector((0.0, 0.0, 0.046))
    p_end = tail_xy + Vector((0.0, 0.0, 0.0055))  # half-height 5.5mm -> underside touches rim_z exact!
    # Ensure axis vector for orthogonal cross sections
    axis_v = (p_end - p_start).normalized()
    up_v = h_side.cross(axis_v).normalized()

    # Cross section at mortise start (narrower 10x12mm) -> tapered paddle tail (14x11mm)
    hw0, hh0 = 0.0055, 0.0060
    hw1, hh1 = 0.0072, 0.0055
    sec_start = [
        p_start - h_side * hw0 - up_v * hh0,
        p_start + h_side * hw0 - up_v * hh0,
        p_start + h_side * hw0 + up_v * hh0,
        p_start - h_side * hw0 + up_v * hh0,
    ]
    sec_end = [
        p_end - h_side * hw1 - up_v * hh1,
        p_end + h_side * hw1 - up_v * hh1,
        p_end + h_side * hw1 + up_v * hh1,
        p_end - h_side * hw1 + up_v * hh1,
    ]
    _bm_add_quad_prism(bm, sec_start, sec_end, mat_idx=0, smooth_sides=False)

    # =========================================================================
    # 3. Two-Tier Mortised Hinoki Step Stool (South entry side of tub, Y=3.28m)
    #    Three.js footprint: X in [-3.700, -3.260], Z in [-1.665, -1.325],
    #    Y in [3.280, 3.580] — 20mm clear of tub rim overhang, 95mm clear of
    #    existing SE step, 217mm clear of Terrace_Planter_Box.
    # =========================================================================
    # Coordinates relative to tub center for parametric layout resilience
    st_cx = float(metrics["tub_pivot"][0]) - 0.040  # -3.480m
    st_z_north = float(metrics["tub_pivot"][2]) + 0.555  # -1.665m (20mm South of rim overhang -1.685)
    st_z_mid = st_z_north + 0.168  # -1.497m
    st_z_south = st_z_north + 0.340  # -1.325m

    cheek_xs = (st_cx - 0.172, st_cx + 0.172)  # -3.652m and -3.308m
    cheek_thick = 0.028
    skid_h = 0.010

    # 3a. 2 Blackened-bronze moisture-barrier runner skids flush at floor_z = 3.280m (24 tris)
    for cx_s in cheek_xs:
        sk_center = t2b((cx_s, floor_z + skid_h * 0.5, 0.5 * (st_z_north + st_z_south)))
        _bm_add_box_bl(
            bm,
            (0.034, (st_z_south - st_z_north) - 0.024, skid_h),
            tuple(sk_center),
            mat_idx=2,
        )

    # 3b. 2 Sculpted L-stepped solid Hinoki side trestle cheeks resting on skids (40 tris)
    #     6-vertex L-profile in Three.js (Z, Y): lower tier top Y=floor+0.130, upper tier top Y=floor+0.280
    l_profile_zy = [
        (st_z_north + 0.015, floor_z + skid_h),
        (st_z_south - 0.015, floor_z + skid_h),
        (st_z_south - 0.015, floor_z + 0.130),
        (st_z_mid,           floor_z + 0.130),
        (st_z_mid,           floor_z + 0.280),
        (st_z_north + 0.015, floor_z + 0.280),
    ]
    for cx_s in cheek_xs:
        x0 = cx_s - cheek_thick * 0.5
        x1 = cx_s + cheek_thick * 0.5
        ring_left = [t2b((x0, py, pz)) for pz, py in l_profile_zy]
        ring_right = [t2b((x1, py, pz)) for pz, py in l_profile_zy]
        _bm_add_quad_prism(bm, ring_left, ring_right, mat_idx=0, smooth_sides=False)

    # 3c. 4 Spaced Hinoki Slatted Treads (2 upper at Y=3.560..3.580, 2 lower at Y=3.410..3.430) (48 tris)
    tread_thick = 0.020
    upper_slats = [
        (st_z_north, st_z_north + 0.080),
        (st_z_north + 0.088, st_z_north + 0.168),
    ]
    for z0, z1 in upper_slats:
        sc = t2b((st_cx, floor_z + 0.280 + tread_thick * 0.5, 0.5 * (z0 + z1)))
        _bm_add_box_bl(bm, (0.440, z1 - z0, tread_thick), tuple(sc), mat_idx=0)

    lower_slats = [
        (st_z_mid + 0.006, st_z_mid + 0.086),
        (st_z_mid + 0.094, st_z_south),
    ]
    for z0, z1 in lower_slats:
        sc = t2b((st_cx, floor_z + 0.130 + tread_thick * 0.5, 0.5 * (z0 + z1)))
        _bm_add_box_bl(bm, (0.424, z1 - z0, tread_thick), tuple(sc), mat_idx=0)

    # 3d. 1 Proud Through-Tenon Wet-Hinoki Cross-Stretcher piercing both side cheeks (12 tris)
    tenon_span = (cheek_xs[1] - cheek_xs[0]) + cheek_thick + 0.024  # protrudes 12mm cleanly past each cheek
    tenon_c = t2b((st_cx, floor_z + 0.088, st_z_north + 0.088))
    _bm_add_box_bl(bm, (tenon_span, 0.030, 0.034), tuple(tenon_c), mat_idx=1)

    return _finalize_detail_mesh(
        bm,
        "CD_20_Terrace_Hinoki_Woodwork",
        mats,
        parent,
        uv_scale=1.2,
    )


# ---------------------------------------------------------------------------
# Mesh 2: Basalt Sake Set on Side Table + Miniature Japanese-Nordic Garden Lantern
# ---------------------------------------------------------------------------


def _build_sake_and_lantern(
    metrics: dict[str, Any],
    pal: dict[str, bpy.types.Material],
    parent: bpy.types.Object | None,
) -> bpy.types.Object:
    """Build merged CD_20_Terrace_Sake_And_Lantern (basalt sake service + aromatherapy lantern)."""
    bm = bmesh.new()
    mats = [
        pal["basalt"],     # 0 - chiseled dark basalt sake tray
        pal["stoneware"],  # 1 - unglazed stoneware tokkuri lower belly & ochoko foot
        pal["porcelain"],  # 2 - glazed white porcelain tokkuri neck/lip & ochoko cup body
        pal["bronze"],     # 3 - blackened-bronze garden lantern plinth, 4 posts & roof hood
        pal["brass"],      # 4 - brushed-brass lantern vent cap, candle dish & carry bail
        pal["beeswax"],    # 5 - warm carved beeswax aromatherapy pillar candle
    ]

    floor_z = float(metrics["floor_y"])  # 3.280m
    tbl_x = float(metrics["side_table_x"])  # -2.820m
    tbl_z = float(metrics["side_table_z"])  # -0.680m
    tbl_top_y = float(metrics["side_table_top_y"])  # 3.720m

    # =========================================================================
    # 4. Dark Basalt Sake Tray + Tokkuri + 2 Ochoko Cups on Terrace_Side_Table
    #    Positioned in verified clear SW quadrant of tabletop:
    #    table-local Blender XY = (-0.064, -0.107), yaw = -30 deg ->
    #    >=14.4mm clear of existing rolled towel, matcha bowl & brass tea-light,
    #    and max corner radius 0.1708m <= 0.176m flat travertine top rim!
    # =========================================================================
    tbl_origin_bl = t2b((tbl_x, tbl_top_y, tbl_z))
    tray_local_bl = Vector((-0.064, -0.107, 0.0))
    tray_center_bl = tbl_origin_bl + tray_local_bl
    tray_yaw = math.radians(-30.0)
    tray_h = 0.010

    # 4a. Chiseled-edge Dark Basalt Sake Tray (11.2cm x 7.2cm base tapering to 10.6cm x 6.6cm top, 12 tris)
    _bm_add_frustum_box_bl(
        bm,
        bot_xy=(0.112, 0.072),
        top_xy=(0.106, 0.066),
        height=tray_h,
        base_center_bl=tray_center_bl,
        yaw_z=tray_yaw,
        mat_idx=0,
    )

    # Local orthonormal basis on top surface of basalt tray (z = tbl_top_y + tray_h = 3.730m)
    ct, st = math.cos(tray_yaw), math.sin(tray_yaw)
    t_u = Vector((ct, st, 0.0))
    t_v = Vector((-st, ct, 0.0))
    tray_deck_bl = tray_center_bl + Vector((0.0, 0.0, tray_h))

    def _tray_pt(u: float, v: float) -> Vector:
        return tray_deck_bl + t_u * u + t_v * v

    # 4b. Sculpted Sake Tokkuri Flask (8-sided two-tone stoneware & glazed porcelain, 76 tris)
    #     Height 10.4cm, bulbous lower belly r=2.05cm, narrow neck r=0.78cm, flared pouring lip r=1.18cm.
    tokkuri_profile = [
        (0.0135, 0.000),  # foot base flush on basalt tray
        (0.0205, 0.036),  # sculpted bulbous belly
        (0.0078, 0.082),  # slender pinched sake neck
        (0.0118, 0.104),  # flared pouring lip
        (0.0055, 0.094),  # recessed interior pouring throat
    ]
    _bm_add_lathe_bl(
        bm,
        tokkuri_profile,
        _tray_pt(-0.027, +0.001),
        segments=8,
        span_mats=[1, 2, 2, 2],  # stoneware lower belly dipped in white porcelain glaze above
        default_mat=2,
        bot_cap_mat=1,
        top_cap_mat=1,
        smooth_sides=True,
        yaw_offset=tray_yaw,
    )

    # 4c. Pair of Delicate Hollowed Porcelain/Stoneware Ochoko Sake Cups (2 x 44 = 88 tris)
    ochoko_profile = [
        (0.0090, 0.000),  # stoneware foot ring flush on basalt tray
        (0.0145, 0.030),  # flared porcelain rim
        (0.0118, 0.030),  # thin inner rim thickness (2.7mm)
        (0.0075, 0.010),  # hollowed inner cup well
    ]
    for u_cup, v_cup in ((+0.017, +0.015), (+0.031, -0.014)):
        _bm_add_lathe_bl(
            bm,
            ochoko_profile,
            _tray_pt(u_cup, v_cup),
            segments=6,
            span_mats=[2, 2, 2],
            default_mat=2,
            bot_cap_mat=1,
            top_cap_mat=2,
            smooth_sides=True,
            yaw_offset=tray_yaw,
        )

    # =========================================================================
    # 5. Miniature Japanese-Nordic Aromatherapy Garden Lantern
    #    Grounded flush on terrace deck at Y = 3.280m, Three.js (-3.08, 3.28, -1.34)
    #    beside the South step stool and framing the path to Terrace_Side_Table.
    # =========================================================================
    lan_three = (
        float(metrics["tub_pivot"][0]) + 0.360,  # -3.080m
        floor_z,                                  # 3.280m
        float(metrics["tub_pivot"][2]) + 0.880,  # -1.340m
    )
    lan_c = t2b(lan_three)
    lan_yaw = math.radians(56.0)
    cl, sl = math.cos(lan_yaw), math.sin(lan_yaw)
    l_x = Vector((cl, sl, 0.0))
    l_y = Vector((-sl, cl, 0.0))

    def _lan_pt(lx_v: float, ly_v: float, lz_v: float) -> Vector:
        return lan_c + l_x * lx_v + l_y * ly_v + Vector((0.0, 0.0, lz_v))

    # 5a. Stepped blackened-bronze plinth base flush at z = 0.000m (12 tris)
    _bm_add_frustum_box_bl(
        bm,
        bot_xy=(0.136, 0.136),
        top_xy=(0.128, 0.128),
        height=0.022,
        base_center_bl=lan_c,
        yaw_z=lan_yaw,
        mat_idx=3,
    )

    # 5b. 4 Slender blackened-bronze corner posts (4 x 12 = 48 tris)
    post_off = 0.055
    post_h = 0.182
    for sx in (-1.0, +1.0):
        for sy in (-1.0, +1.0):
            _bm_add_box_bl(
                bm,
                (0.009, 0.009, post_h),
                tuple(_lan_pt(sx * post_off, sy * post_off, 0.022 + post_h * 0.5)),
                rot_xyz=(0.0, 0.0, lan_yaw),
                mat_idx=3,
            )

    # 5c. Pitched 4-sided pagoda-Nordic blackened-bronze roof hood (12 tris)
    _bm_add_frustum_box_bl(
        bm,
        bot_xy=(0.156, 0.156),
        top_xy=(0.056, 0.056),
        height=0.048,
        base_center_bl=_lan_pt(0.0, 0.0, 0.204),
        yaw_z=lan_yaw,
        mat_idx=3,
    )

    # 5d. Brushed-brass vent chimney crown cap (12 tris)
    _bm_add_frustum_box_bl(
        bm,
        bot_xy=(0.044, 0.044),
        top_xy=(0.034, 0.034),
        height=0.016,
        base_center_bl=_lan_pt(0.0, 0.0, 0.252),
        yaw_z=lan_yaw,
        mat_idx=4,
    )

    # 5e. Brushed-brass square chamfered aromatherapy candle dish (12 tris)
    _bm_add_frustum_box_bl(
        bm,
        bot_xy=(0.072, 0.072),
        top_xy=(0.080, 0.080),
        height=0.008,
        base_center_bl=_lan_pt(0.0, 0.0, 0.022),
        yaw_z=lan_yaw,
        mat_idx=4,
    )

    # 5f. 8-sided warm carved beeswax aromatherapy pillar candle (28 tris)
    candle_profile = [
        (0.0265, 0.000),
        (0.0255, 0.088),
    ]
    _bm_add_lathe_bl(
        bm,
        candle_profile,
        _lan_pt(0.0, 0.0, 0.030),
        segments=8,
        span_mats=[5],
        default_mat=5,
        bot_cap_mat=5,
        top_cap_mat=5,
        smooth_sides=True,
        yaw_offset=lan_yaw,
    )

    # 5g. Sculpted 3-span arched brushed-brass carry bail handle (28 tris)
    #     Anchors cleanly at roof hood side eaves and arches 30mm over the brass vent cap.
    bail_pts = [
        _lan_pt(-0.068, 0.0, 0.214),
        _lan_pt(-0.044, 0.0, 0.296),
        _lan_pt(+0.044, 0.0, 0.296),
        _lan_pt(+0.068, 0.0, 0.214),
    ]
    bail_r = 0.0028
    bail_secs: list[list[Vector]] = []
    for idx, pt in enumerate(bail_pts):
        if idx == 0:
            tang = (bail_pts[1] - bail_pts[0]).normalized()
        elif idx == len(bail_pts) - 1:
            tang = (bail_pts[-1] - bail_pts[-2]).normalized()
        else:
            t_in = (bail_pts[idx] - bail_pts[idx - 1]).normalized()
            t_out = (bail_pts[idx + 1] - bail_pts[idx]).normalized()
            tang = (t_in + t_out).normalized()
        n_dir = tang.cross(l_y).normalized()
        bail_secs.append([
            pt - n_dir * bail_r - l_y * bail_r,
            pt + n_dir * bail_r - l_y * bail_r,
            pt + n_dir * bail_r + l_y * bail_r,
            pt - n_dir * bail_r + l_y * bail_r,
        ])
    _bm_add_lofted_sections_bl(bm, bail_secs, mat_idx=4, smooth_sides=False)

    return _finalize_detail_mesh(
        bm,
        "CD_20_Terrace_Sake_And_Lantern",
        mats,
        parent,
        uv_scale=1.6,
    )


# ---------------------------------------------------------------------------
# Public Entrypoint (Shared Cabin Micro-Detail Contract)
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, Any],
    materials: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Build NW Upper Roof Terrace Hinoki soaking-tub ritual details under `Cabin_Static`."""
    cabin_static = groups.get("Cabin_Static")
    metrics = _extract_terrace_metrics(layout)
    pal = _resolve_palette(materials)

    obj_wood = _build_hinoki_woodwork(metrics, pal, cabin_static)
    obj_sake_lan = _build_sake_and_lantern(metrics, pal, cabin_static)
    created = [obj_wood, obj_sake_lan]

    total_tris = 0
    used_mat_names: list[str] = []
    seen_mats: set[str] = set()
    for obj in created:
        mesh = obj.data
        total_tris += sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
        for mat in mesh.materials:
            if mat is not None and mat.name not in seen_mats:
                seen_mats.add(mat.name)
                used_mat_names.append(mat.name)

    return {
        "module": MODULE_NAME,
        "objects": [o.name for o in created],
        "triangles": total_tris,
        "materials": used_mat_names,
    }


# ---------------------------------------------------------------------------
# Standalone Factory-Startup Verification Harness
# ---------------------------------------------------------------------------


def _world_aabb_three(obj: bpy.types.Object) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    mw = obj.matrix_world
    pts = [b2t(mw @ v.co) for v in obj.data.vertices]
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    zs = [p[2] for p in pts]
    return ((min(xs), min(ys), min(zs)), (max(xs), max(ys), max(zs)))


def _split_mesh_islands_three_aabbs(
    obj: bpy.types.Object,
) -> list[tuple[tuple[float, float, float], tuple[float, float, float]]]:
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    mw = obj.matrix_world
    visited: set[int] = set()
    islands: list[tuple[tuple[float, float, float], tuple[float, float, float]]] = []
    for v in bm.verts:
        if v.index in visited:
            continue
        comp: list[tuple[float, float, float]] = []
        queue: deque[bmesh.types.BMVert] = deque([v])
        visited.add(v.index)
        while queue:
            cur = queue.popleft()
            comp.append(b2t(mw @ cur.co))
            for e in cur.link_edges:
                nv = e.other_vert(cur)
                if nv.index not in visited:
                    visited.add(nv.index)
                    queue.append(nv)
        xs = [p[0] for p in comp]
        ys = [p[1] for p in comp]
        zs = [p[2] for p in comp]
        islands.append(((min(xs), min(ys), min(zs)), (max(xs), max(ys), max(zs))))
    bm.free()
    return islands


def _box_overlap(
    a_min: Sequence[float],
    a_max: Sequence[float],
    b_min: Sequence[float],
    b_max: Sequence[float],
    eps: float = 0.002,
) -> bool:
    return (
        a_min[0] + eps < b_max[0]
        and a_max[0] - eps > b_min[0]
        and a_min[1] + eps < b_max[1]
        and a_max[1] - eps > b_min[1]
        and a_min[2] + eps < b_max[2]
        and a_max[2] - eps > b_min[2]
    )


def _run_standalone_verification() -> None:
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with layout_path.open("r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    for gname in layout.get("structuralGroups", {"Cabin_Static": {}}).keys():
        emp = bpy.data.objects.new(gname, None)
        emp.location = Vector((0.0, 0.0, 0.0))
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    res = build_detail(layout, groups, materials=None)
    bpy.context.view_layer.update()

    # 1. API Contract & Triangle Budget
    assert res["module"] == MODULE_NAME, f"Unexpected module: {res['module']}"
    obj_names = res["objects"]
    assert 1 <= len(obj_names) <= 2, f"Expected 1-2 merged meshes, got {obj_names}"
    total_tris = int(res["triangles"])
    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Triangle count {total_tris} out of budget [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}]"
    )

    metrics = _extract_terrace_metrics(layout)
    floor_y = metrics["floor_y"]
    tub_px, _, tub_pz = metrics["tub_pivot"]
    tub_rim_y = metrics["tub_rim_y"]
    tbl_x, tbl_z, tbl_top_y = metrics["side_table_x"], metrics["side_table_z"], metrics["side_table_top_y"]

    # 2. Per-object Geometry, Manifoldness, Normals, UVMap & Material Compliance
    for oname in obj_names:
        obj = bpy.data.objects.get(oname)
        assert obj is not None and obj.type == "MESH", f"Missing mesh: {oname}"
        assert obj.name.startswith("CD_20_"), f"Object must start with CD_20_: {obj.name}"
        assert obj.parent == groups["Cabin_Static"], f"{obj.name} must be parented to Cabin_Static"

        mesh = obj.data
        uv_layer = mesh.uv_layers.get("UVMap")
        assert uv_layer is not None, f"{obj.name} missing UVMap"
        assert len(uv_layer.data) == len(mesh.loops), f"{obj.name} incomplete UVMap"
        for uv_item in uv_layer.data:
            assert math.isfinite(uv_item.uv[0]) and math.isfinite(uv_item.uv[1]), f"{obj.name} non-finite UV"

        bm = bmesh.new()
        bm.from_mesh(mesh)
        bm.normal_update()
        for v in bm.verts:
            assert all(math.isfinite(c) for c in v.co), f"Non-finite vertex in {obj.name}"
        for e in bm.edges:
            assert e.is_manifold, f"Non-manifold edge in {obj.name}"
        for f in bm.faces:
            assert f.normal.length > 0.99, f"Degenerate normal in {obj.name}"
            assert f.calc_area() > 1e-8, f"Zero-area face in {obj.name}"
        bm.free()

        # Verify standalone fallback Principled BSDF strict shader constraints
        for mat in mesh.materials:
            assert mat is not None and mat.node_tree is not None, f"Invalid material on {obj.name}"
            node_types = {n.type for n in mat.node_tree.nodes}
            assert node_types == {"BSDF_PRINCIPLED", "OUTPUT_MATERIAL"}, (
                f"Standalone material {mat.name} has disallowed nodes: {node_types}"
            )
            bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
            assert abs(bsdf.inputs["Coat Weight"].default_value - 0.0) < 1e-6, f"{mat.name} Coat Weight != 0"
            assert abs(bsdf.inputs["Sheen Weight"].default_value - 0.0) < 1e-6, f"{mat.name} Sheen Weight != 0"
            assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-6, (
                f"{mat.name} Specular IOR Level != 0.5"
            )

    # 3. Spatial Grounding & Zero-Collision Assertions
    # Protected zones on Upper Roof Terrace (Three.js bounds)
    protected_zones = [
        ("Terrace_Planter_Box", metrics["planter_min"], metrics["planter_max"]),
        ("Terrace_Lounge_Chair", [-2.57, floor_y, -1.37], [-1.67, 4.08, -0.47]),
        ("Existing_Tub_SE_Step", [-3.165, floor_y, -1.945], [-2.886, floor_y + 0.285, -1.666]),
        ("Portal_Loft_Terrace_Corridor", [-1.90, 3.30, -2.75], [-0.40, 5.10, -1.75]),
    ]
    wmin, wmax = metrics["walk_min"], metrics["walk_max"]

    wood_obj = bpy.data.objects["CD_20_Terrace_Hinoki_Woodwork"]
    sake_obj = bpy.data.objects["CD_20_Terrace_Sake_And_Lantern"]

    # Check overall grounding of both merged meshes at exact terrace deck Y=3.280m
    wb_min, wb_max = _world_aabb_three(wood_obj)
    sb_min, sb_max = _world_aabb_three(sake_obj)
    assert abs(wb_min[1] - floor_y) < 0.001, f"Step stool not flush on Y={floor_y}: min_y={wb_min[1]:.4f}"
    assert abs(sb_min[1] - floor_y) < 0.001, f"Garden lantern not flush on Y={floor_y}: min_y={sb_min[1]:.4f}"

    # Verify every island is inside walkable terrace bounds & clear of protected zones
    for obj in (wood_obj, sake_obj):
        for imin, imax in _split_mesh_islands_three_aabbs(obj):
            assert imin[0] >= wmin[0] - 0.01 and imax[0] <= wmax[0] + 0.01, f"X out of terrace: {imin}..{imax}"
            assert imin[2] >= wmin[2] - 0.01 and imax[2] <= wmax[2] + 0.01, f"Z out of terrace: {imin}..{imax}"
            assert imin[1] >= floor_y - 0.001, f"Island sinks below floor Y={floor_y}: {imin}"
            for zname, zmin, zmax in protected_zones:
                assert not _box_overlap(imin, imax, zmin, zmax, eps=0.004), (
                    f"Island {imin}..{imax} in {obj.name} collides with {zname}"
                )

    # Verify folding cover + ladle stay completely clear of existing NW bath caddy (uy <= 0.293)
    # and East bath filler (ang in [0.3, 23.7] deg) and central steam column (r < 0.26)
    ux = Vector((0.70710678, 0.70710678, 0.0))
    uy = Vector((-0.70710678, 0.70710678, 0.0))
    tub_c_bl = t2b(metrics["tub_pivot"])
    for v in wood_obj.data.vertices:
        if v.co.z >= tub_rim_y - 0.002:
            rel = Vector((v.co.x - tub_c_bl.x, v.co.y - tub_c_bl.y, 0.0))
            r_val = rel.length
            ang_deg = math.degrees(math.atan2(rel.y, rel.x))
            v_uy = rel.dot(uy)
            # Clear of central steam column
            assert r_val > 0.30, f"Rim detail intrudes on steam center (r={r_val:.3f}m)"
            # Clear of East bath filler (ang in [-2, +26] deg)
            assert not (-2.0 <= ang_deg <= 26.0), f"Rim detail clips East bath filler at ang={ang_deg:.1f} deg"
            # Clear of existing bath caddy (uy in [0.133, 0.293])
            assert not (0.125 <= v_uy <= 0.300), f"Rim detail clips bath caddy at uy={v_uy:.3f}m"

    # Verify tabletop sake set sits flush at Y=3.720m and stays strictly inside flat top radius 0.176m
    tbl_origin_bl = t2b((tbl_x, tbl_top_y, tbl_z))
    sake_verts = [v.co for v in sake_obj.data.vertices if v.co.z >= tbl_top_y - 0.002]
    assert len(sake_verts) > 0, "Missing tabletop sake set vertices"
    sake_min_y = min(v.z for v in sake_verts)
    assert abs(sake_min_y - tbl_top_y) < 0.001, f"Basalt tray not flush on tabletop Y={tbl_top_y}: {sake_min_y:.4f}"
    max_sake_r = max(math.hypot(v.x - tbl_origin_bl.x, v.y - tbl_origin_bl.y) for v in sake_verts)
    assert max_sake_r <= metrics["side_table_flat_r"] - 0.002, (
        f"Sake set overhangs side table flat rim ({max_sake_r:.4f}m > {metrics['side_table_flat_r']})"
    )

    # Verify garden lantern base flush at Y=3.280m and clear of side table pedestal
    lan_verts = [v.co for v in sake_obj.data.vertices if v.co.z < tbl_top_y - 0.05]
    assert len(lan_verts) > 0, "Missing garden lantern vertices"
    lan_min_y = min(v.z for v in lan_verts)
    assert abs(lan_min_y - floor_y) < 0.001, f"Lantern not flush on deck Y={floor_y}: {lan_min_y:.4f}"

    # Print concise verification summary
    print("=== cd_20_terrace_hinoki.py Self-Test Summary ===")
    print(f"Module:     {res['module']}")
    print(f"Triangles:  {total_tris} (budget {TRI_BUDGET_MIN}..{TRI_BUDGET_MAX})")
    print(f"Materials:  {res['materials']}")
    for oname in obj_names:
        obj = bpy.data.objects[oname]
        bb = _world_aabb_three(obj)
        tris = sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        print(
            f"  - {oname}: {tris} tris | Three.js AABB "
            f"X[{bb[0][0]:.3f}..{bb[1][0]:.3f}] Y[{bb[0][1]:.3f}..{bb[1][1]:.3f}] Z[{bb[0][2]:.3f}..{bb[1][2]:.3f}]"
        )
    print(f"Sake set max tabletop radius: {max_sake_r:.4f}m / {metrics['side_table_flat_r']:.3f}m")
    print("ALL SELF-TEST ASSERTIONS PASSED!")


if __name__ == "__main__":
    _run_standalone_verification()
