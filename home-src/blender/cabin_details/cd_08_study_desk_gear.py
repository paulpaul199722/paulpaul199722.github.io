#!/usr/bin/env python3
"""Cabin Detail 08 (`cd_08_study_desk_gear`): Study Dual-Monitor Workstation Micro-Gear.

Enriches the Modern Nordic Cabin Study walnut desk (`Furn_Study_Desk`, `Study_Walnut_Desk`:
Three.js X:[3.28..4.08], Z:[-2.38..-0.42], walnut desktop Y=1.030m, inlaid saddle-leather
desk mat X:[3.32..3.70], Z:[-1.82..-0.90], top Y=1.035m) with bespoke architect &
photographer workstation micro-details strictly clear of all pre-existing desktop props
(`Study_Keyboard`, `Study_Mouse`, `Prop_Study_PC`, `Prop_Desk_Lamp`, studio monitor
speakers, headphone stand, and coffee mug):

1. `CD_08_Desk_Mat_Accessories` — Tailored peripherals & desk-mat accessories resting flush
   on the existing saddle-leather desk mat (`Y=1.035m`) and stepping cleanly to the walnut
   desktop (`Y=1.030m`) at the machined brass cable grommet:
   - Sculpted ergonomic keyboard wrist rest (anodized aluminum cradle, dark leather cushion,
     brushed-brass end-cap trims) centered cleanly 16mm in front of `Study_Keyboard`
   - Custom coiled braided aviator USB-C keyboard cable (anodized plug, ribbed coil sleeve,
     chrome-steel & brass quick-disconnect coupler, rear braided lead entering `Brass_Grommet`)
   - Machined anodized-aluminum & brass precision architect CAD rotary puck (north of keyboard)
   - Slim saddle-leather catchall strip holding a triangular brushed-brass architect scale ruler
2. `CD_08_Notebook_And_Rangefinder` — Storytelling architect & photographer hero vignette
   resting flush on the unobstructed bare oiled-walnut desktop (`Y=1.030m`):
   - Open lined architectural hardcover notebook (charcoal linen boards, twin 3-segment curved
     ivory page blocks dipping into the center crease, subtle elevation sketch margin strip,
     and draped saddle-leather bookmark ribbon) bathed under `Prop_Desk_Lamp`
   - Machined hexagonal brushed-brass fountain pen (blackened-steel tapered grip, pointed
     chrome-steel nib) balanced cleanly across the open page crease, plus unposted brass cap
   - Classic silver/black rangefinder film camera (3-band brushed-chrome & dark-vulcanite
     stadium body, optical viewfinder + frosted white brightline condenser window, hot shoe,
     brushed-brass shutter speed dial & release button, silver rewind crank, and 4-stage
     stepped detachable chrome/black prime lens barrel) + spare detachable lens cap on the
     South-East desk corner

Coordinate convention:
    Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front].

Public API:
    def build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict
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


MODULE_NAME = "cd_08_study_desk_gear"
TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

# Canonical Study desk dimensions matching `cabin_layout.json` & `sculpt_rooms.py`
DEFAULT_DESK_TOP_Y = 1.030
DESK_MAT_THICKNESS = 0.005  # inlaid leather mat top = 1.035m

# Lean standalone Principled BSDF fallbacks (Coat=0.0, Sheen=0.0, Specular IOR Level=0.5).
# When integrated into `nordic_cabin.blend`, existing `Mat_Int_*` materials are reused 1:1.
_MATERIAL_SPECS: dict[str, tuple[str, float, float, tuple[str, ...]]] = {
    # mat_name: (srgb_hex, roughness, metallic, alias_keys)
    "Mat_Int_Saddle_Leather": ("#6b3f24", 0.40, 0.00, ("saddle_leather",)),
    "Mat_Int_Leather_Dark": ("#211f21", 0.48, 0.00, ("leather_dark",)),
    "Mat_Int_Aluminum_Anodized": ("#363b44", 0.30, 0.84, ("aluminum_anodized",)),
    "Mat_Int_Steel_Blackened": ("#1b1d22", 0.32, 0.86, ("steel_black", "steel_blackened")),
    "Mat_Int_Chrome_Steel": ("#d8dde2", 0.16, 0.95, ("chrome_steel",)),
    "Mat_Int_Brass_Brushed": ("#c99b56", 0.26, 0.92, ("brass", "brass_brushed")),
    "Mat_Int_Book_Pages": ("#e6dfd2", 0.82, 0.00, ("book_pages",)),
    "Mat_Int_Book_Charcoal": ("#25282e", 0.72, 0.00, ("book_charcoal",)),
    "Mat_Int_Porcelain_White": ("#e9e5de", 0.22, 0.00, ("porcelain_white",)),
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
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        alpha,
    )


def _get_or_create_material(
    mat_name: str,
    materials: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse existing cabin material from `materials` or `bpy.data.materials`; else lean fallback."""
    if isinstance(materials, dict):
        hit = materials.get(mat_name)
        if hit is not None:
            return hit
        spec = _MATERIAL_SPECS.get(mat_name)
        if spec is not None:
            for alias in spec[3]:
                hit = materials.get(alias)
                if hit is not None:
                    return hit

    existing = bpy.data.materials.get(mat_name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic, _aliases = _MATERIAL_SPECS[mat_name]
    mat = bpy.data.materials.new(name=mat_name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    bsdf.inputs["Base Color"].default_value = _hex_to_linear_rgba(hex_col, 1.0)
    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = float(metallic)
    # Enforce lean standard material contract (no Clearcoat / Sheen / custom Specular extensions)
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.0
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.5

    if isinstance(materials, dict):
        materials[mat_name] = mat
    return mat


def _resolve_desk_top_y(layout: dict[str, Any] | None) -> float:
    """Read `Furn_Study_Desk` top surface Y from `cabin_layout.json` (default 1.030m)."""
    if isinstance(layout, dict):
        arch = layout.get("architecture", {})
        if isinstance(arch, dict):
            for fp in arch.get("furnitureFootprints", []):
                if isinstance(fp, dict) and fp.get("id") == "Furn_Study_Desk":
                    mx = fp.get("max")
                    if isinstance(mx, (list, tuple)) and len(mx) >= 2:
                        return float(mx[1])
    return DEFAULT_DESK_TOP_Y


# ---------------------------------------------------------------------------
# Compact Watertight BMesh Primitives (Exact Triangle Budgeting)
# ---------------------------------------------------------------------------


def _bm_add_box(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    """Add a closed 12-triangle rectangular box."""
    sx, sy, sz = float(size[0]), float(size[1]), float(size[2])
    hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
    xf = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    corners = [
        (-hx, -hy, -hz),
        (+hx, -hy, -hz),
        (+hx, +hy, -hz),
        (-hx, +hy, -hz),
        (-hx, -hy, +hz),
        (+hx, -hy, +hz),
        (+hx, +hy, +hz),
        (-hx, +hy, +hz),
    ]
    verts = [bm.verts.new(xf @ Vector(c)) for c in corners]
    quad_indices = (
        (0, 3, 2, 1),  # bottom -Z
        (4, 5, 6, 7),  # top +Z
        (0, 1, 5, 4),  # front -Y
        (2, 3, 7, 6),  # back +Y
        (1, 2, 6, 5),  # right +X
        (3, 0, 4, 7),  # left -X
    )
    faces: list[bmesh.types.BMFace] = []
    for qi in quad_indices:
        f = bm.faces.new((verts[qi[0]], verts[qi[1]], verts[qi[2]], verts[qi[3]]))
        f.material_index = mat_idx
        f.smooth = smooth
        faces.append(f)
    return faces


def _bm_add_cylinder(
    bm: bmesh.types.BMesh,
    r_bot: float,
    r_top: float,
    height: float,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    segments: int = 8,
    mat_idx: int = 0,
    top_mat_idx: int | None = None,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Add a closed N-sided cylinder/frustum aligned along local +Z, centered at `center`."""
    hz = float(height) * 0.5
    xf = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bot_v: list[bmesh.types.BMVert] = []
    top_v: list[bmesh.types.BMVert] = []
    for i in range(segments):
        ang = (2.0 * math.pi * i) / segments
        ca, sa = math.cos(ang), math.sin(ang)
        bot_v.append(bm.verts.new(xf @ Vector((ca * r_bot, sa * r_bot, -hz))))
        top_v.append(bm.verts.new(xf @ Vector((ca * r_top, sa * r_top, +hz))))

    faces: list[bmesh.types.BMFace] = []
    for i in range(segments):
        j = (i + 1) % segments
        f = bm.faces.new((bot_v[i], bot_v[j], top_v[j], top_v[i]))
        f.material_index = mat_idx
        f.smooth = smooth
        faces.append(f)

    fb = bm.faces.new(list(reversed(bot_v)))
    fb.material_index = mat_idx
    fb.smooth = False
    faces.append(fb)

    ft = bm.faces.new(top_v)
    ft.material_index = mat_idx if top_mat_idx is None else top_mat_idx
    ft.smooth = False
    faces.append(ft)
    return faces


def _bm_add_multi_lathe(
    bm: bmesh.types.BMesh,
    rings_rz: Sequence[tuple[float, float]],
    band_mats: Sequence[int],
    origin: tuple[float, float, float] = (0.0, 0.0, 0.0),
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    segments: int = 8,
    bot_mat_idx: int | None = None,
    top_mat_idx: int | None = None,
    top_apex_z: float | None = None,
    top_apex_mat_idx: int | None = None,
    smooth_sides: bool = True,
) -> list[bmesh.types.BMFace]:
    """Revolve a multi-material (radius, local_z) profile around local +Z with zero inner caps."""
    assert len(band_mats) == len(rings_rz) - 1, "band_mats must match len(rings_rz) - 1"
    xf = Matrix.Translation(Vector(origin)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    ring_verts: list[list[bmesh.types.BMVert]] = []
    for r, z in rings_rz:
        rad = max(float(r), 1e-4)
        row: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = (2.0 * math.pi * s) / segments
            row.append(bm.verts.new(xf @ Vector((math.cos(ang) * rad, math.sin(ang) * rad, float(z)))))
        ring_verts.append(row)

    faces: list[bmesh.types.BMFace] = []
    for ri in range(len(ring_verts) - 1):
        r0 = ring_verts[ri]
        r1 = ring_verts[ri + 1]
        mi = band_mats[ri]
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mi
            f.smooth = smooth_sides
            faces.append(f)

    fb = bm.faces.new(list(reversed(ring_verts[0])))
    fb.material_index = band_mats[0] if bot_mat_idx is None else bot_mat_idx
    fb.smooth = False
    faces.append(fb)

    if top_apex_z is not None:
        apex = bm.verts.new(xf @ Vector((0.0, 0.0, float(top_apex_z))))
        top_ring = ring_verts[-1]
        ami = band_mats[-1] if top_apex_mat_idx is None else top_apex_mat_idx
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((top_ring[s], top_ring[sn], apex))
            f.material_index = ami
            f.smooth = smooth_sides
            faces.append(f)
    else:
        ft = bm.faces.new(ring_verts[-1])
        ft.material_index = band_mats[-1] if top_mat_idx is None else top_mat_idx
        ft.smooth = False
        faces.append(ft)
    return faces


def _bm_add_polygon_stack(
    bm: bmesh.types.BMesh,
    poly_xy: Sequence[tuple[float, float]],
    z_levels: Sequence[float],
    band_mats: Sequence[int],
    origin: tuple[float, float, float] = (0.0, 0.0, 0.0),
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    bot_mat_idx: int | None = None,
    top_mat_idx: int | None = None,
    smooth_sides: bool = False,
) -> list[bmesh.types.BMFace]:
    """Extrude a CCW 2D polygon across multiple vertical Z bands with per-band materials."""
    assert len(band_mats) == len(z_levels) - 1
    xf = Matrix.Translation(Vector(origin)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    n = len(poly_xy)
    layers: list[list[bmesh.types.BMVert]] = []
    for z in z_levels:
        layers.append([bm.verts.new(xf @ Vector((float(x), float(y), float(z)))) for x, y in poly_xy])

    faces: list[bmesh.types.BMFace] = []
    for bi in range(len(layers) - 1):
        l0 = layers[bi]
        l1 = layers[bi + 1]
        mi = band_mats[bi]
        for i in range(n):
            j = (i + 1) % n
            f = bm.faces.new((l0[i], l0[j], l1[j], l1[i]))
            f.material_index = mi
            f.smooth = smooth_sides
            faces.append(f)

    fb = bm.faces.new(list(reversed(layers[0])))
    fb.material_index = band_mats[0] if bot_mat_idx is None else bot_mat_idx
    fb.smooth = False
    faces.append(fb)

    ft = bm.faces.new(layers[-1])
    ft.material_index = band_mats[-1] if top_mat_idx is None else top_mat_idx
    ft.smooth = False
    faces.append(ft)
    return faces


def _bm_add_polyline_tube(
    bm: bmesh.types.BMesh,
    pts: Sequence[Vector],
    radius: float,
    *,
    segments: int = 4,
    mat_idx: int = 0,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Sweep a compact closed N-sided tube along a 3D polyline with parallel-transport frames."""
    assert len(pts) >= 2
    rings: list[list[bmesh.types.BMVert]] = []
    prev_t: Vector | None = None
    normal = Vector((0.0, 0.0, 1.0))

    for i, p in enumerate(pts):
        if i == 0:
            t = (pts[1] - pts[0]).normalized()
        elif i == len(pts) - 1:
            t = (pts[-1] - pts[-2]).normalized()
        else:
            t1 = (pts[i] - pts[i - 1]).normalized()
            t2 = (pts[i + 1] - pts[i]).normalized()
            t = (t1 + t2)
            t = t.normalized() if t.length > 1e-6 else t1

        if prev_t is None:
            ref = Vector((0.0, 0.0, 1.0)) if abs(t.z) < 0.92 else Vector((1.0, 0.0, 0.0))
            binorm = t.cross(ref).normalized()
            normal = binorm.cross(t).normalized()
        else:
            # Parallel transport previous normal to avoid twist
            normal = normal - t * normal.dot(t)
            if normal.length < 1e-6:
                ref = Vector((0.0, 0.0, 1.0)) if abs(t.z) < 0.92 else Vector((1.0, 0.0, 0.0))
                normal = t.cross(ref).normalized()
            else:
                normal.normalize()
            binorm = t.cross(normal).normalized()
        prev_t = t

        row: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = (2.0 * math.pi * s) / segments + math.pi * 0.25
            off = (normal * math.cos(ang) + binorm * math.sin(ang)) * float(radius)
            row.append(bm.verts.new(p + off))
        rings.append(row)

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


def _bm_add_sloped_extrusion_y(
    bm: bmesh.types.BMesh,
    profile_xz: Sequence[tuple[float, float]],
    y_stations: Sequence[float],
    band_mats: Sequence[int],
    origin: tuple[float, float, float] = (0.0, 0.0, 0.0),
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    end_mat_idx: int | None = None,
    smooth_sides: bool = False,
) -> list[bmesh.types.BMFace]:
    """Extrude a closed 2D (x, z) cross-section along local Y across per-band materials."""
    assert len(band_mats) == len(y_stations) - 1
    xf = Matrix.Translation(Vector(origin)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    n = len(profile_xz)
    layers: list[list[bmesh.types.BMVert]] = []
    for y in y_stations:
        layers.append([bm.verts.new(xf @ Vector((float(x), float(y), float(z)))) for x, z in profile_xz])

    faces: list[bmesh.types.BMFace] = []
    for bi in range(len(layers) - 1):
        l0, l1 = layers[bi], layers[bi + 1]
        mi = band_mats[bi]
        for i in range(n):
            j = (i + 1) % n
            f = bm.faces.new((l0[i], l1[i], l1[j], l0[j]))
            f.material_index = mi
            f.smooth = smooth_sides
            faces.append(f)

    f0 = bm.faces.new(layers[0])
    f0.material_index = band_mats[0] if end_mat_idx is None else end_mat_idx
    f0.smooth = False
    faces.append(f0)

    f1 = bm.faces.new(list(reversed(layers[-1])))
    f1.material_index = band_mats[-1] if end_mat_idx is None else end_mat_idx
    f1.smooth = False
    faces.append(f1)
    return faces


def _apply_metric_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Assign deterministic metric triplanar box-projected UV0 named `UVMap`."""
    uv_layer = mesh.uv_layers.get("UVMap") or mesh.uv_layers.new(name="UVMap")
    uv_layer.active_render = True
    mesh.uv_layers.active = uv_layer
    uv_data = uv_layer.data
    verts = mesh.vertices
    for poly in mesh.polygons:
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for loop_idx in poly.loop_indices:
            v = verts[mesh.loops[loop_idx].vertex_index].co
            if nz >= nx and nz >= ny:
                uv_data[loop_idx].uv = (float(v.x * scale), float(v.y * scale))
            elif nx >= ny:
                uv_data[loop_idx].uv = (float(v.y * scale), float(v.z * scale))
            else:
                uv_data[loop_idx].uv = (float(v.x * scale), float(v.z * scale))


def _finalize_bmesh_object(
    bm: bmesh.types.BMesh,
    name: str,
    mats: list[bpy.types.Material],
    parent: bpy.types.Object | None,
) -> bpy.types.Object:
    """Recalculate outward normals, generate metric UVMap, and link to Cabin_Static."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    # Ensure every closed shell has positive signed volume (guaranteed outward normals)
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
        # Signed volume of component via fan triangulation around origin
        vol6 = 0.0
        for cf in comp:
            vs = [v.co for v in cf.verts]
            v0 = vs[0]
            for k in range(1, len(vs) - 1):
                vol6 += v0.dot(vs[k].cross(vs[k + 1]))
        if vol6 < 0.0:
            bmesh.ops.reverse_faces(bm, faces=comp)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for m in mats:
        mesh.materials.append(m)
    mesh.update()
    _apply_metric_box_uv(mesh, scale=1.0)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    bpy.context.scene.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# Mesh 1: `CD_08_Desk_Mat_Accessories` (Workstation Peripherals & Leather Mat Craft)
# ---------------------------------------------------------------------------


def _build_desk_mat_accessories(
    desk_top_y: float,
    pad_top_y: float,
    parent: bpy.types.Object | None,
    materials: dict[str, bpy.types.Material] | None,
) -> bpy.types.Object:
    """Build non-colliding desk-mat accessories framing existing `Study_Keyboard` & `Study_Mouse`:
    1. Sculpted ergonomic anodized-aluminum, dark-leather & brushed-brass keyboard wrist rest
    2. Coiled braided USB-C aviator keyboard cable routed cleanly to existing `Brass_Grommet`
    3. Machined anodized-aluminum & brushed-brass architect CAD rotary puck
    4. Stitched saddle-leather catchall strip + triangular brushed-brass architect scale ruler
    """
    bm = bmesh.new()
    mats = [
        _get_or_create_material("Mat_Int_Aluminum_Anodized", materials),  # 0
        _get_or_create_material("Mat_Int_Leather_Dark", materials),       # 1
        _get_or_create_material("Mat_Int_Brass_Brushed", materials),      # 2
        _get_or_create_material("Mat_Int_Steel_Blackened", materials),    # 3
        _get_or_create_material("Mat_Int_Chrome_Steel", materials),       # 4
        _get_or_create_material("Mat_Int_Saddle_Leather", materials),     # 5
    ]

    # --- 1. Sculpted Ergonomic Wrist Rest in front of `Study_Keyboard` (Y_min = 1.035m) ---
    # Existing `Study_Keyboard`: X[3.436..3.566], Z[-1.567..-1.233].
    # Wrist rest sits at X[3.348..3.420] (16mm clear of keyboard, 28mm inside mat edge 3.320),
    # Z[-1.565..-1.235] (exact 330mm width of the 65% mechanical keyboard).
    wr_origin = tuple(_three_to_blender((3.384, pad_top_y, -1.400)))
    # Sloped ergonomic cross-section in local (x, z): front (-x) lower, rear (+x) higher
    # Lower CNC anodized aluminum cradle tray (flush z = 0.000)
    tray_prof = [
        (-0.036, 0.0000),
        (+0.036, 0.0000),
        (+0.036, 0.0068),
        (-0.036, 0.0046),
    ]
    _bm_add_sloped_extrusion_y(
        bm,
        tray_prof,
        y_stations=(-0.165, +0.165),
        band_mats=(0,),
        origin=wr_origin,
        end_mat_idx=0,
        smooth_sides=False,
    )
    # Contoured 3-band dark-leather cushion w/ twin machined brushed-brass end-cap inlays
    pad_prof = [
        (-0.034, 0.0046),
        (+0.034, 0.0068),
        (+0.032, 0.0148),
        (-0.032, 0.0102),
    ]
    _bm_add_sloped_extrusion_y(
        bm,
        pad_prof,
        y_stations=(-0.164, -0.157, +0.157, +0.164),
        band_mats=(2, 1, 2),
        origin=wr_origin,
        end_mat_idx=2,
        smooth_sides=False,
    )

    # --- 2. Coiled Braided Aviator Keyboard Cable (Keyboard rear -> Brass_Grommet) ---
    # Keyboard rear edge is X=3.566; plug starts cleanly at X=3.572 (6mm clear).
    plug_center = tuple(_three_to_blender((3.596, pad_top_y + 0.0040, -1.498)))
    _bm_add_box(bm, (0.044, 0.011, 0.008), center=plug_center, mat_idx=0, smooth=False)

    # Continuous 6-sided coiled cable + chrome/brass aviator quick-disconnect along Three -Z (+Y_bl).
    # Rotated (-90 deg around X) maps local +Z -> Blender +Y (Three -Z North), local -Y -> +Z.
    # For a 6-sided cross-section, max vertical extent is r * sin(60 deg) => flush on desk mat!
    coil_r_max = 0.0072
    coil_y_axis = pad_top_y + coil_r_max * math.sin(math.pi / 3.0)
    coil_origin = tuple(_three_to_blender((3.620, coil_y_axis, -1.498)))
    coil_rings = [
        (0.0050, 0.000),       # front coil collar
        (coil_r_max, 0.028),   # sculpted coiled braided barrel peak
        (0.0054, 0.068),       # transition into chrome aviator barrel
        (0.0070, 0.102),       # brushed-brass knurled quick-disconnect collar
        (0.0056, 0.136),       # chrome aviator rear barrel
    ]
    coil_mats = [3, 3, 4, 2]
    _bm_add_multi_lathe(
        bm,
        coil_rings,
        coil_mats,
        origin=coil_origin,
        rot=(-math.pi * 0.5, 0.0, 0.0),
        segments=6,
        bot_mat_idx=3,
        top_mat_idx=4,
        smooth_sides=True,
    )

    # Rear braided lead stepping off leather mat (X=3.700) down onto walnut desk (Y=1.030)
    # and terminating cleanly inside `Brass_Grommet` inner socket (3.92, -1.56, r_inner=0.022).
    # Stays Z <= -1.560 past X=3.75 => >=55mm clear north of `PC_Clamp_Base` (Z[-1.505..-1.295]).
    rear_pts = [
        _three_to_blender((3.620, pad_top_y + 0.0024, -1.634)),
        _three_to_blender((3.704, pad_top_y + 0.0024, -1.608)),
        _three_to_blender((3.908, desk_top_y + 0.0024, -1.562)),
    ]
    _bm_add_polyline_tube(bm, rear_pts, 0.0028, segments=4, mat_idx=3, smooth=True)

    # --- 3. Machined Aluminum & Brass Precision Architect CAD Rotary Puck ---
    # Placed on open north zone of leather desk mat: center (3.495, 1.035, -1.705), r=0.0285m.
    # Clearance: 109mm north of `Study_Keyboard` (-1.567), 86mm inside mat north edge (-1.820).
    dial_origin = tuple(_three_to_blender((3.495, pad_top_y, -1.705)))
    dial_rings = [
        (0.0285, 0.0000),  # flush anodized-aluminum rotary drum base on desk mat
        (0.0285, 0.0220),  # machined aluminum knurled rim
        (0.0245, 0.0265),  # brushed-brass chamfered crown
    ]
    _bm_add_multi_lathe(
        bm,
        dial_rings,
        [0, 2],
        origin=dial_origin,
        segments=8,
        bot_mat_idx=3,
        top_mat_idx=2,
        smooth_sides=True,
    )

    # --- 4. Saddle-Leather Catchall Strip & Triangular Brushed-Brass Architect Scale Ruler ---
    # Behind `Study_Mouse` (X_max=3.556) and inside mat rear (X=3.700), clear of Keyboard & Mug.
    valet_center = tuple(_three_to_blender((3.648, pad_top_y + 0.0030, -1.075)))
    _bm_add_box(bm, (0.046, 0.216, 0.006), center=valet_center, mat_idx=5, smooth=False)

    # Classic triangular architect brass scale ruler resting flush atop valet strip (Y=1.041)
    ruler_origin = tuple(_three_to_blender((3.648, pad_top_y + 0.0060, -1.075)))
    tri_prof = [(-0.0085, 0.0), (+0.0085, 0.0), (0.0, 0.0125)]
    _bm_add_sloped_extrusion_y(
        bm,
        tri_prof,
        y_stations=(-0.094, +0.094),
        band_mats=(2,),
        origin=ruler_origin,
        rot=(0.0, 0.0, math.radians(3.5)),
        end_mat_idx=2,
        smooth_sides=False,
    )

    return _finalize_bmesh_object(bm, "CD_08_Desk_Mat_Accessories", mats, parent)


# ---------------------------------------------------------------------------
# Mesh 2: `CD_08_Notebook_And_Rangefinder` (Architectural Sketchbook + Camera)
# ---------------------------------------------------------------------------


def _page_arch_z(s: float) -> float:
    """Smooth open-book page top height (meters above desk) for s in [0=spine .. 1=fore-edge]."""
    # Calibrated cubic-like arch: dips to 4.2mm at spine crease, crests at 14.2mm, settles at 11.0mm
    s_clamped = max(0.0, min(1.0, float(s)))
    return 0.0042 + 0.0068 * s_clamped + 0.0072 * math.sin(math.pi * (s_clamped ** 0.72))


def _build_notebook_and_rangefinder(
    desk_top_y: float,
    parent: bpy.types.Object | None,
    materials: dict[str, bpy.types.Material] | None,
) -> bpy.types.Object:
    """Build the two bare-walnut storytelling ensembles (flush at `desk_top_y = 1.030m`):
    1. Open lined architectural notebook (curved page blocks, charcoal hardcover, sketch rule,
       draped saddle-leather bookmark) + machined hexagonal brass fountain pen & unposted cap
       positioned under `Prop_Desk_Lamp` in the open North-Front desktop zone.
    2. Classic silver/black rangefinder film camera (3-band stadium body, optical viewfinder +
       frosted white brightline window, brass shutter speed dial & release button, silver rewind
       crank, hot shoe, and 4-step detachable lens barrel) + spare lens cap on South-East corner.
    """
    bm = bmesh.new()
    mats = [
        _get_or_create_material("Mat_Int_Book_Charcoal", materials),      # 0
        _get_or_create_material("Mat_Int_Book_Pages", materials),         # 1
        _get_or_create_material("Mat_Int_Saddle_Leather", materials),     # 2
        _get_or_create_material("Mat_Int_Brass_Brushed", materials),      # 3
        _get_or_create_material("Mat_Int_Steel_Blackened", materials),    # 4
        _get_or_create_material("Mat_Int_Chrome_Steel", materials),       # 5
        _get_or_create_material("Mat_Int_Leather_Dark", materials),       # 6
        _get_or_create_material("Mat_Int_Aluminum_Anodized", materials),  # 7
        _get_or_create_material("Mat_Int_Porcelain_White", materials),    # 8
    ]

    # =====================================================================
    # A. Open Architectural Notebook + Brass Fountain Pen (North-Front Zone)
    # =====================================================================
    # Center (3.465, 1.030, -2.045), rot_z=+14 deg (faces seated architect at -X/+Z).
    # Strictly clear of Desk edge (3.28), Speaker_North (X>=3.654), Desk Mat (Z>=-1.820), Lamp.
    nb_origin = _three_to_blender((3.465, desk_top_y, -2.045))
    nb_yaw = math.radians(14.0)
    nb_rot = Euler((0.0, 0.0, nb_yaw), "XYZ").to_matrix()

    def nb_pt(lx: float, ly: float, lz: float) -> Vector:
        return nb_origin + nb_rot @ Vector((lx, ly, lz))

    cover_h = 0.0028
    # 1. Hardcover charcoal linen base board resting 100% flush at z = 0.000m
    _bm_add_box(
        bm,
        (0.180, 0.248, cover_h),
        center=tuple(nb_pt(0.0, 0.0, cover_h * 0.5)),
        rot=(0.0, 0.0, nb_yaw),
        mat_idx=0,
        smooth=False,
    )

    # 2. Left (+Y) and Right (-Y) curved 3-segment open ivory page blocks
    page_hx = 0.086
    s_knots = (0.0, 0.30, 0.68, 1.0)
    for side in (+1.0, -1.0):
        ys = [side * (0.0025 + s * 0.1165) for s in s_knots]
        zs = [_page_arch_z(s) for s in s_knots]
        # Build clean closed curved page block along local Y (3 quads top, 3 bot, 3 front, 3 back, 2 ends)
        top_f = [bm.verts.new(nb_pt(-page_hx, y, z)) for y, z in zip(ys, zs)]
        top_b = [bm.verts.new(nb_pt(+page_hx, y, z)) for y, z in zip(ys, zs)]
        bot_f = [bm.verts.new(nb_pt(-page_hx, y, cover_h)) for y in ys]
        bot_b = [bm.verts.new(nb_pt(+page_hx, y, cover_h)) for y in ys]

        def _add_page_quad(v0: bmesh.types.BMVert, v1: bmesh.types.BMVert, v2: bmesh.types.BMVert, v3: bmesh.types.BMVert, sm: bool) -> None:
            f = bm.faces.new((v0, v1, v2, v3))
            f.material_index = 1
            f.smooth = sm

        for k in range(len(s_knots) - 1):
            if side > 0:
                _add_page_quad(top_f[k], top_b[k], top_b[k + 1], top_f[k + 1], True)
                _add_page_quad(bot_f[k], bot_f[k + 1], bot_b[k + 1], bot_b[k], False)
                _add_page_quad(bot_f[k], top_f[k], top_f[k + 1], bot_f[k + 1], False)
                _add_page_quad(bot_b[k], bot_b[k + 1], top_b[k + 1], top_b[k], False)
            else:
                _add_page_quad(top_f[k], top_f[k + 1], top_b[k + 1], top_b[k], True)
                _add_page_quad(bot_f[k], bot_b[k], bot_b[k + 1], bot_f[k + 1], False)
                _add_page_quad(bot_f[k], bot_f[k + 1], top_f[k + 1], top_f[k], False)
                _add_page_quad(bot_b[k], top_b[k], top_b[k + 1], bot_b[k + 1], False)

        # Inner spine end & outer fore-edge end
        if side > 0:
            _add_page_quad(bot_f[0], bot_b[0], top_b[0], top_f[0], False)
            _add_page_quad(bot_f[-1], top_f[-1], top_b[-1], bot_b[-1], False)
        else:
            _add_page_quad(bot_f[0], top_f[0], top_b[0], bot_b[0], False)
            _add_page_quad(bot_f[-1], bot_b[-1], top_b[-1], top_f[-1], False)

    # 3. Crisp architectural elevation/ruled ink bars resting cleanly atop left page (+Y)
    for lx_bar, len_y, s_bar in ((+0.056, 0.068, 0.48), (+0.036, 0.052, 0.42)):
        y_bar = 0.0025 + s_bar * 0.1165
        z_bar = _page_arch_z(s_bar)
        _bm_add_box(
            bm,
            (0.0045, len_y, 0.0012),
            center=tuple(nb_pt(lx_bar, y_bar, z_bar + 0.0005)),
            rot=(0.0, 0.0, nb_yaw),
            mat_idx=0,
            smooth=False,
        )

    # 4. Saddle-leather bookmark ribbon emerging from bottom spine (-X) onto walnut desk (z=0.000)
    _bm_add_box(
        bm,
        (0.044, 0.0085, 0.0014),
        center=tuple(nb_pt(-0.106, -0.002, 0.0007)),
        rot=(0.0, 0.0, nb_yaw - math.radians(10.0)),
        mat_idx=2,
        smooth=False,
    )

    # 5. Machined Hexagonal Brushed-Brass Fountain Pen resting across the open crease
    # Compute exact contact height at two page arch support points so pen sits flush on pages!
    p_tail_local = Vector((-0.050, +0.044, 0.0))
    p_tip_local = Vector((+0.068, -0.048, 0.0))
    s_tail = max(0.0, min(1.0, (abs(p_tail_local.y) - 0.0025) / 0.1165))
    s_tip = max(0.0, min(1.0, (abs(p_tip_local.y) - 0.0025) / 0.1165))
    pen_r = 0.0050
    p_tail_local.z = _page_arch_z(s_tail) + pen_r * 0.96
    p_tip_local.z = _page_arch_z(s_tip) + pen_r * 0.65

    p0_w = nb_pt(p_tail_local.x, p_tail_local.y, p_tail_local.z)
    p1_w = nb_pt(p_tip_local.x, p_tip_local.y, p_tip_local.z)
    pen_vec = p1_w - p0_w
    pen_len = pen_vec.length
    pen_quat = Vector((0.0, 0.0, 1.0)).rotation_difference(pen_vec.normalized())
    pen_euler = tuple(pen_quat.to_euler("XYZ"))

    # Continuous 6-sided hexagonal lathe with pointed chrome fountain nib (zero hidden caps)
    pen_rings = [
        (pen_r, 0.000),                   # hexagonal brass barrel rear
        (pen_r, pen_len * 0.68),          # brass barrel -> grip step
        (pen_r * 0.62, pen_len * 0.86),   # tapered blackened-steel grip section
    ]
    _bm_add_multi_lathe(
        bm,
        pen_rings,
        [3, 4],
        origin=tuple(p0_w),
        rot=pen_euler,
        segments=6,
        bot_mat_idx=3,
        top_apex_z=pen_len,
        top_apex_mat_idx=5,  # pointed chrome-steel nib!
        smooth_sides=False,
    )

    # 6. Unposted Hexagonal Brass Pen Cap resting flush on walnut desk beside notebook north edge
    cap_r = 0.0056
    cap_origin = nb_pt(+0.018, +0.148, cap_r * math.cos(math.pi / 6.0))
    cap_rot = (math.pi * 0.5, 0.0, nb_yaw + math.radians(78.0))
    _bm_add_cylinder(
        bm,
        cap_r,
        cap_r * 0.96,
        0.052,
        center=tuple(cap_origin),
        rot=cap_rot,
        segments=6,
        mat_idx=3,
        smooth=False,
    )

    # =====================================================================
    # B. Classic Silver/Black Rangefinder Camera + Stepped Lens + Spare Cap
    # =====================================================================
    # South-East walnut desk corner: center (3.760, 1.030, -0.515), rot_z = +145 deg
    # (unobstructed hero line-of-sight from both user seat and East window; lens points
    # cleanly toward Three (-0.819, -0.574) across the open corridor past Speaker_South).
    # Clearances: Speaker_South Z_max -0.6525 (>=65mm), Headphone_Stand X_max 3.516, Desk Z -0.42.
    cam_origin = _three_to_blender((3.760, desk_top_y, -0.515))
    cam_yaw = math.radians(145.0)
    cam_rot = Euler((0.0, 0.0, cam_yaw), "XYZ").to_matrix()

    def cam_pt(lx: float, ly: float, lz: float) -> tuple[float, float, float]:
        return tuple(cam_origin + cam_rot @ Vector((lx, ly, lz)))

    # 1. Classic 3-band chamfered-end Leica M stadium body (chrome base / vulcanite / chrome deck)
    hx, hy, ch = 0.0175, 0.068, 0.0105
    stadium_xy = [
        (-hx + ch, -hy),
        (+hx - ch, -hy),
        (+hx, -hy + ch),
        (+hx, +hy - ch),
        (+hx - ch, +hy),
        (-hx + ch, +hy),
        (-hx, +hy - ch),
        (-hx, -hy + ch),
    ]
    _bm_add_polygon_stack(
        bm,
        stadium_xy,
        z_levels=(0.0000, 0.0085, 0.0565, 0.0725),
        band_mats=(5, 6, 5),  # chrome baseplate -> dark vulcanite wrap -> brushed-chrome top deck
        origin=tuple(cam_origin),
        rot=(0.0, 0.0, cam_yaw),
        bot_mat_idx=5,
        top_mat_idx=5,
        smooth_sides=False,
    )

    # 2. Iconic Front Rangefinder Windows on Silver Top Deck (local +X = front)
    # Main optical viewfinder (dark glass) + frosted brightline condenser window (porcelain white)
    _bm_add_box(
        bm,
        (0.003, 0.018, 0.011),
        center=cam_pt(+hx + 0.0008, +0.036, 0.0645),
        rot=(0.0, 0.0, cam_yaw),
        mat_idx=4,
        smooth=False,
    )
    _bm_add_box(
        bm,
        (0.003, 0.011, 0.0085),
        center=cam_pt(+hx + 0.0008, +0.014, 0.0645),
        rot=(0.0, 0.0, cam_yaw),
        mat_idx=8,
        smooth=False,
    )

    # 3. Top Deck Mechanical Controls (z_deck = 0.0725)
    # Accessory hot shoe (center)
    _bm_add_box(
        bm,
        (0.018, 0.019, 0.0040),
        center=cam_pt(-0.001, 0.000, 0.0745),
        rot=(0.0, 0.0, cam_yaw),
        mat_idx=7,
        smooth=False,
    )
    # Brushed-brass shutter speed dial (user-right = local -Y)
    _bm_add_cylinder(
        bm,
        0.0110,
        0.0106,
        0.0084,
        center=cam_pt(+0.001, -0.025, 0.0767),
        rot=(0.0, 0.0, cam_yaw),
        segments=6,
        mat_idx=3,
        smooth=False,
    )
    # Brushed-brass shutter release button (far right corner)
    _bm_add_cylinder(
        bm,
        0.0062,
        0.0052,
        0.0082,
        center=cam_pt(+0.002, -0.049, 0.0766),
        rot=(0.0, 0.0, cam_yaw),
        segments=4,
        mat_idx=3,
        smooth=False,
    )
    # Brushed-chrome film rewind crank knob (far left = local +Y)
    _bm_add_cylinder(
        bm,
        0.0092,
        0.0088,
        0.0076,
        center=cam_pt(0.000, +0.048, 0.0763),
        rot=(0.0, 0.0, cam_yaw),
        segments=6,
        mat_idx=5,
        smooth=False,
    )

    # 4. Detachable 4-Step Prime Lens Barrel protruding along local +X (centered z = 0.034)
    # Local +Z tilted +90 deg around Y maps local +Z -> camera local +X!
    lens_rot_m = cam_rot @ Euler((0.0, math.pi * 0.5, 0.0), "XYZ").to_matrix()
    lens_euler = tuple(lens_rot_m.to_euler("XYZ"))
    lens_rings = [
        (0.0265, 0.0000),  # chrome bayonet mount flange against front plate
        (0.0265, 0.0065),  # bayonet step
        (0.0248, 0.0245),  # matte-black focus ring barrel
        (0.0232, 0.0350),  # machined chrome aperture control ring
        (0.0212, 0.0445),  # anodized filter hood outer rim -> recessed dark optical glass cap
    ]
    _bm_add_multi_lathe(
        bm,
        lens_rings,
        [5, 4, 5, 7],
        origin=cam_pt(+hx - 0.001, -0.004, 0.0340),
        rot=lens_euler,
        segments=8,
        bot_mat_idx=5,
        top_mat_idx=4,  # dark front optical element
        smooth_sides=True,
    )

    # 5. Spare Detachable Lens Cap resting flat on desk corner beside camera
    # Center (3.625, 1.030, -0.530), radius 0.0255m => 83mm clear of Headphone Stand (3.516),
    # 97mm clear of South Speaker (-0.6525), 84mm inside Desk South edge (-0.420).
    cap_center = tuple(_three_to_blender((3.625, desk_top_y, -0.530)))
    cap_yaw = math.radians(22.0)
    _bm_add_multi_lathe(
        bm,
        [
            (0.0255, 0.0000),  # flush on bare walnut desktop
            (0.0255, 0.0026),  # chrome bayonet trim lip
            (0.0242, 0.0072),  # matte-black knurled lens cap body
        ],
        [5, 4],
        origin=cap_center,
        rot=(0.0, 0.0, cap_yaw),
        segments=8,
        bot_mat_idx=5,
        top_mat_idx=4,
        smooth_sides=True,
    )
    # Raised anodized-aluminum center pinch-release bridge on top of lens cap
    _bm_add_box(
        bm,
        (0.032, 0.0075, 0.0028),
        center=tuple(_three_to_blender((3.625, desk_top_y + 0.0086, -0.530))),
        rot=(0.0, 0.0, cap_yaw),
        mat_idx=7,
        smooth=False,
    )

    return _finalize_bmesh_object(bm, "CD_08_Notebook_And_Rangefinder", mats, parent)


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def _count_mesh_tris(obj: bpy.types.Object) -> int:
    mesh = obj.data
    if mesh is None:
        return 0
    return sum(max(len(p.vertices) - 2, 0) for p in mesh.polygons)


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    materials: dict[str, bpy.types.Material] | None = None,
) -> dict[str, Any]:
    """Build Study Desk micro-details (`CD_08_*`) under `groups['Cabin_Static']`."""
    desk_top_y = _resolve_desk_top_y(layout)
    pad_top_y = desk_top_y + DESK_MAT_THICKNESS

    parent = groups.get("Cabin_Static") if isinstance(groups, dict) else None

    obj_mat_acc = _build_desk_mat_accessories(desk_top_y, pad_top_y, parent, materials)
    obj_hero = _build_notebook_and_rangefinder(desk_top_y, parent, materials)
    created = [obj_mat_acc, obj_hero]

    total_tris = sum(_count_mesh_tris(o) for o in created)
    used_mats = sorted(
        {m.name for o in created for m in o.data.materials if m is not None}
    )

    return {
        "module": MODULE_NAME,
        "objects": [o.name for o in created],
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Test Harness (`--background --factory-startup`)
# ---------------------------------------------------------------------------


def _mesh_three_bbox(objs: Sequence[bpy.types.Object]) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    pts: list[tuple[float, float, float]] = []
    for obj in objs:
        mw = obj.matrix_world
        for v in obj.data.vertices:
            pts.append(_blender_to_three(mw @ v.co))
    mn = tuple(min(p[i] for p in pts) for i in range(3))
    mx = tuple(max(p[i] for p in pts) for i in range(3))
    return mn, mx


def _aabb_overlap(
    a_min: Sequence[float],
    a_max: Sequence[float],
    b_min: Sequence[float],
    b_max: Sequence[float],
) -> bool:
    return (
        a_min[0] < b_max[0]
        and a_max[0] > b_min[0]
        and a_min[1] < b_max[1]
        and a_max[1] > b_min[1]
        and a_min[2] < b_max[2]
        and a_max[2] > b_min[2]
    )


def _run_standalone_test() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    layout: dict[str, Any] = {}
    if layout_path.is_file():
        layout = json.loads(layout_path.read_text(encoding="utf-8"))

    cabin_static = bpy.data.objects.new("Cabin_Static", None)
    cabin_static.location = (0.0, 0.0, 0.0)
    scene.collection.objects.link(cabin_static)
    groups = {"Cabin_Static": cabin_static}

    result = build_detail(layout, groups)
    bpy.context.view_layer.update()

    assert result["module"] == MODULE_NAME, f"Unexpected module key: {result['module']}"
    obj_names: list[str] = result["objects"]
    assert 1 <= len(obj_names) <= 2, f"Expected 1-2 merged meshes, got {len(obj_names)}"
    objs = [bpy.data.objects[name] for name in obj_names]

    total_tris = int(result["triangles"])
    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Triangle budget violation: {total_tris} not in [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}]"
    )

    print(f"\n[{MODULE_NAME}] Standalone Verification:")
    for obj in objs:
        assert obj.name.startswith("CD_08_"), f"Object name must start with CD_08_: {obj.name}"
        assert obj.parent == cabin_static, f"{obj.name} not parented to Cabin_Static"
        mesh = obj.data
        assert "UVMap" in [u.name for u in mesh.uv_layers], f"{obj.name} missing UVMap"
        assert mesh.uv_layers[0].name == "UVMap", f"{obj.name} UVMap not at index 0"
        assert len(mesh.color_attributes) == 0, f"{obj.name} leaked color_attributes"

        # Non-zero face normals & finite UV check
        for poly in mesh.polygons:
            assert poly.normal.length > 0.99, f"{obj.name} degenerate normal on poly {poly.index}"
        uv_layer = mesh.uv_layers["UVMap"].data
        u_vals = [d.uv[0] for d in uv_layer]
        v_vals = [d.uv[1] for d in uv_layer]
        assert all(math.isfinite(u) and math.isfinite(v) for u, v in zip(u_vals, v_vals))
        assert (max(u_vals) - min(u_vals)) + (max(v_vals) - min(v_vals)) > 1e-4

        o_min, o_max = _mesh_three_bbox([obj])
        tris = _count_mesh_tris(obj)
        print(
            f"  - {obj.name:32s}: {tris:4d} tris | "
            f"Three X:[{o_min[0]:.4f},{o_max[0]:.4f}] Y:[{o_min[1]:.4f},{o_max[1]:.4f}] Z:[{o_min[2]:.4f},{o_max[2]:.4f}]"
        )

    # Verify lean standalone Principled BSDF materials
    for mat_name in result["materials"]:
        mat = bpy.data.materials[mat_name]
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        assert bsdf is not None, f"{mat_name} missing Principled BSDF"
        assert abs(float(bsdf.inputs["Coat Weight"].default_value)) < 1e-6, f"{mat_name} Coat != 0"
        assert abs(float(bsdf.inputs["Sheen Weight"].default_value)) < 1e-6, f"{mat_name} Sheen != 0"
        assert abs(float(bsdf.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-6, f"{mat_name} Spec != 0.5"

    # Global Three.js Y-up bounds strictly inside `Study_Walnut_Desk` slab X[3.28..4.08], Z[-2.38..-0.42]
    g_min, g_max = _mesh_three_bbox(objs)
    desk_top_y = _resolve_desk_top_y(layout)
    assert g_min[0] >= 3.285 and g_max[0] <= 4.075, f"Desk X overhang: {g_min[0]:.4f}..{g_max[0]:.4f}"
    assert g_min[2] >= -2.375 and g_max[2] <= -0.425, f"Desk Z overhang: {g_min[2]:.4f}..{g_max[2]:.4f}"
    assert abs(g_min[1] - desk_top_y) < 1e-4, f"Not flush on desk_top_y={desk_top_y}: min_y={g_min[1]:.5f}"
    assert g_max[1] < 1.240, f"Too tall (risk hitting monitor underside Y=1.258): max_y={g_max[1]:.4f}"

    # Per-vertex collision check against pre-existing Study Desk obstacles from `sculpt_rooms.py`
    obstacles = {
        "Study_Keyboard": ([3.436, 1.035, -1.567], [3.566, 1.069, -1.233]),
        "Study_Mouse": ([3.444, 1.035, -1.094], [3.556, 1.074, -1.026]),
        "Speaker_North": ([3.653, 1.030, -2.088], [3.827, 1.230, -1.932]),
        "Speaker_South": ([3.653, 1.030, -0.808], [3.827, 1.230, -0.652]),
        "Mug_Coaster": ([3.410, 1.030, -0.869], [3.517, 1.125, -0.771]),
        "Headphone_Stand": ([3.399, 1.030, -0.643], [3.517, 1.297, -0.477]),
        "PC_Clamp_Base": ([3.877, 1.030, -1.505], [4.013, 1.060, -1.295]),
        "Desk_Lamp_Base": ([3.782, 1.030, -2.337], [3.958, 1.094, -2.163]),
    }
    for obj in objs:
        mw = obj.matrix_world
        for v in obj.data.vertices:
            tx, ty, tz = _blender_to_three(mw @ v.co)
            for obs_name, (omin, omax) in obstacles.items():
                inside = (
                    omin[0] < tx < omax[0]
                    and omin[1] < ty < omax[1]
                    and omin[2] < tz < omax[2]
                )
                assert not inside, f"{obj.name} vertex ({tx:.4f},{ty:.4f},{tz:.4f}) collides with {obs_name}"

    print(f"  TOTAL TRIS : {total_tris} (budget {TRI_BUDGET_MIN}-{TRI_BUDGET_MAX} PASS)")
    print(f"  MATERIALS  : {result['materials']}")
    print(
        f"  THREE BBOX : min=({g_min[0]:.4f}, {g_min[1]:.4f}, {g_min[2]:.4f}) "
        f"max=({g_max[0]:.4f}, {g_max[1]:.4f}, {g_max[2]:.4f})"
    )
    print(f"[{MODULE_NAME}] ALL CHECKS PASSED.")


if __name__ == "__main__":
    _run_standalone_test()
