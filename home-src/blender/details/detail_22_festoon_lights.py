"""Blender 5.3 Detail Builder #22: Kyoto Matsuri Festoon Lantern Garlands.

Sculpts 3 catenary festival lantern spans anchored cleanly outside the central Nordic
Cabin cutout (`X in [-8.08, 8.08], Z in [-7.58, 7.58]` Three.js) at realistic overhead
walkway heights (`Y = 2.3..3.4m` Three.js):
  1. Torii South Approach Span   — 2 grounded blackened cedar guide poles with Kawara
     mini-caps flanking the approach to `Prop_Torii_Gate` (`5` ribbed `chōchin` lanterns).
  2. Koi Pond -> Tea Eave Span   — 1 grounded cedar guide pole on the South Koi shore
     anchored cleanly to the South Kawara eave of `Prop_Tea_Pavilion` (`4` lanterns).
  3. Inari Terrace Approach Span — 2 grounded cedar guide poles flanking the West
     approach toward `Prop_Inari_Shrine` & `Prop_Ema_Board` (`5` lanterns).

All components across `Detail_22_Festoon_Poles`, `Detail_22_Lantern_Caps`, and
`Emissive_Detail_22_Festoon_Bulbs` are closed watertight manifold solids with strict
outward normals, zero vertex-color leaks, and metric `UVMap` (`UV0`) coordinates.

Public entrypoint:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list:
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

_BLENDER_DIR = Path(__file__).resolve().parent.parent
_ATLAS_UV_JSON_PATH = _BLENDER_DIR / "textures" / "japan_atlas_uv.json"
_FALLBACK_WASHI_CHOCHIN_UV: tuple[float, float, float, float] = (
    0.505859375,
    0.005859375,
    0.994140625,
    0.494140625,
)

_DEFAULT_PIVOTS: dict[str, tuple[float, float, float]] = {
    "Prop_Torii_Gate": (-4.2, 0.0, 12.2),
    "Prop_Tea_Pavilion": (13.4, 0.0, 5.2),
    "Prop_Inari_Shrine": (12.2, 0.60, -12.4),
}

_MATERIAL_UV_SCALE: dict[str, float] = {
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Kawara_Roof": 0.90,
}


# ---------------------------------------------------------------------------
# Coordinate, Color & Layout Helpers
# ---------------------------------------------------------------------------


def _three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert canonical Three.js (x, y, z) [+Y up] -> Blender (x, -z, y) [+Z up]."""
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
        float(alpha),
    )


def _resolve_pivot(layout: dict | None, prop_name: str) -> tuple[float, float, float]:
    """Resolve canonical Three.js [x, y, z] pivot from optional layout dict."""
    if isinstance(layout, dict):
        props = layout.get("props")
        if isinstance(props, dict) and prop_name in props:
            entry = props[prop_name]
            if isinstance(entry, dict):
                p = entry.get("pivot") or entry.get("position")
                if isinstance(p, (list, tuple)) and len(p) >= 3:
                    return (float(p[0]), float(p[1]), float(p[2]))
            elif isinstance(entry, (list, tuple)) and len(entry) >= 3:
                return (float(entry[0]), float(entry[1]), float(entry[2]))
        elif isinstance(props, list):
            for item in props:
                if isinstance(item, dict) and (item.get("nodeName") or item.get("name")) == prop_name:
                    p = item.get("pivot") or item.get("position")
                    if isinstance(p, (list, tuple)) and len(p) >= 3:
                        return (float(p[0]), float(p[1]), float(p[2]))
    return _DEFAULT_PIVOTS[prop_name]


def _load_washi_chochin_uv() -> tuple[float, float, float, float]:
    """Read safe inset UV0 bounds for `washi_chochin` from japan_atlas_uv.json."""
    if _ATLAS_UV_JSON_PATH.exists():
        try:
            data = json.loads(_ATLAS_UV_JSON_PATH.read_text(encoding="utf-8"))
            uv = data["tiles"]["washi_chochin"]["uv"]
            return (float(uv[0]), float(uv[1]), float(uv[2]), float(uv[3]))
        except Exception:
            pass
    return _FALLBACK_WASHI_CHOCHIN_UV


# ---------------------------------------------------------------------------
# Material Resolution (Reuse Sanctuary Palette with Lean Principled Fallback)
# ---------------------------------------------------------------------------


def _get_or_create_material(
    name: str,
    hex_color: str,
    *,
    roughness: float,
    metallic: float = 0.0,
    emission_hex: str | None = None,
    emission_strength: float = 0.0,
    mats: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse existing material from `mats` or `bpy.data.materials`, else create lean Principled BSDF."""
    if isinstance(mats, dict) and name in mats and mats[name] is not None:
        return mats[name]
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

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
    mat.diffuse_color = rgba

    for sock_name, val in (
        ("Coat Weight", 0.0),
        ("Sheen Weight", 0.0),
        ("Specular IOR Level", 0.5),
        ("IOR", 1.5),
    ):
        sock = bsdf.inputs.get(sock_name)
        if sock is not None:
            sock.default_value = val

    if emission_hex is not None and emission_strength > 0.0:
        bsdf.inputs["Emission Color"].default_value = _hex_to_linear_rgba(emission_hex, 1.0)
        bsdf.inputs["Emission Strength"].default_value = float(emission_strength)

    return mat


def _resolve_materials(mats: dict[str, bpy.types.Material] | None) -> dict[str, bpy.types.Material]:
    return {
        "cedar_dark": _get_or_create_material(
            "Mat_JP_Cedar_Dark_Tex",
            "#524236",
            roughness=0.66,
            metallic=0.0,
            mats=mats,
        ),
        "kawara_roof": _get_or_create_material(
            "Mat_JP_Kawara_Roof",
            "#32373e",
            roughness=0.36,
            metallic=0.14,
            mats=mats,
        ),
        "detail_emissive": _get_or_create_material(
            "Mat_JP_Detail_Emissive",
            "#ffe3b0",
            roughness=0.28,
            metallic=0.0,
            emission_hex="#ffb65c",
            emission_strength=2.4,
            mats=mats,
        ),
    }


# ---------------------------------------------------------------------------
# Lean Watertight BMesh Primitives (Outward Normals & Metric UV0)
# ---------------------------------------------------------------------------


def _ensure_uv_layer(bm: bmesh.types.BMesh):
    return bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")


def _apply_metric_box_uv(bm: bmesh.types.BMesh, materials: Sequence[bpy.types.Material]) -> None:
    """Assign world-scale metric box UVMap proportional to meters."""
    uv_layer = _ensure_uv_layer(bm)
    mat_scales = [_MATERIAL_UV_SCALE.get(m.name if m else "", 0.75) for m in materials]
    for f in bm.faces:
        s = mat_scales[f.material_index] if 0 <= f.material_index < len(mat_scales) else 0.75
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
    parent: bpy.types.Object,
    *,
    smooth: bool = True,
    sharp_angle_deg: float = 0.0,
    recalc_normals: bool = True,
    apply_box_uv: bool = True,
) -> bpy.types.Object:
    """Convert BMesh to a clean Blender mesh object with zero vertex colors and metric UVMap."""
    if recalc_normals and len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))

    for col_layer in list(bm.loops.layers.color):
        bm.loops.layers.color.remove(col_layer)

    if apply_box_uv and len(bm.faces) > 0:
        bm.normal_update()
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
        mesh.polygons.foreach_set("use_smooth", [smooth] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


def _add_closed_lathe_prism(
    bm: bmesh.types.BMesh,
    center_bl: Vector,
    rings_rz: Sequence[tuple[float, float, int]],
    *,
    segments: int = 4,
    phase_offset: float = math.pi * 0.25,
    apex_z_mat: tuple[float, int] | None = None,
    cap_bottom: bool = True,
    cap_top: bool = False,
) -> None:
    """Create a closed watertight N-sided tapered column/cap/finial with per-band material indices."""
    rings: list[list[bmesh.types.BMVert]] = []
    for r, z_rel, _ in rings_rz:
        ring: list[bmesh.types.BMVert] = []
        for i in range(segments):
            ang = phase_offset + (math.tau * i) / segments
            pt = center_bl + Vector((math.cos(ang) * r, math.sin(ang) * r, z_rel))
            ring.append(bm.verts.new(pt))
        rings.append(ring)

    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        mat_idx = rings_rz[ri + 1][2]
        for i in range(segments):
            j = (i + 1) % segments
            f = bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            f.material_index = mat_idx

    if cap_bottom and rings:
        fb = bm.faces.new(list(reversed(rings[0])))
        fb.material_index = rings_rz[0][2]

    if apex_z_mat is not None and rings:
        apex_z, apex_mat = apex_z_mat
        v_apex = bm.verts.new(center_bl + Vector((0.0, 0.0, apex_z)))
        top_ring = rings[-1]
        is_upward = apex_z >= rings[-1][0].co.z - center_bl.z
        for i in range(segments):
            j = (i + 1) % segments
            verts = (top_ring[i], top_ring[j], v_apex) if is_upward else (top_ring[j], top_ring[i], v_apex)
            ft = bm.faces.new(verts)
            ft.material_index = apex_mat
        # Ensure base cap opposes apex direction when single-ring pyramid
        if cap_bottom and len(rings) == 1 and not is_upward:
            fb.normal_flip()
    elif cap_top and rings:
        ft = bm.faces.new(rings[-1])
        ft.material_index = rings_rz[-1][2]


def _add_box_bl(
    bm: bmesh.types.BMesh,
    center_bl: Vector,
    size_xyz: tuple[float, float, float],
    *,
    mat_idx: int = 0,
    rot_z: float = 0.0,
) -> None:
    """Append a closed axis-aligned or Z-rotated box in Blender space."""
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    xf = (
        Matrix.Translation(center_bl)
        @ Euler((0.0, 0.0, rot_z), "XYZ").to_matrix().to_4x4()
        @ Matrix.Diagonal((size_xyz[0], size_xyz[1], size_xyz[2], 1.0))
    )
    bmesh.ops.transform(bm, matrix=xf, verts=ret["verts"])
    for f in bm.faces:
        if f not in prev_faces:
            f.material_index = mat_idx


def _add_tube_bl(
    bm: bmesh.types.BMesh,
    points_bl: Sequence[Vector],
    radius: float,
    *,
    segments: int = 3,
    mat_idx: int = 0,
    cap_start: bool = True,
    cap_end: bool = True,
) -> None:
    """Sweep a lean closed N-sided tube along a 3D Blender polyline using parallel transport."""
    n = len(points_bl)
    if n < 2:
        return

    tangents: list[Vector] = []
    for i in range(n):
        if i == 0:
            t = points_bl[1] - points_bl[0]
        elif i == n - 1:
            t = points_bl[-1] - points_bl[-2]
        else:
            t = points_bl[i + 1] - points_bl[i - 1]
        tangents.append(t.normalized() if t.length > 1e-6 else Vector((0.0, 0.0, 1.0)))

    t0 = tangents[0]
    ref = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.85 else Vector((0.0, 1.0, 0.0))
    norm = t0.cross(ref).normalized()
    # Right-handed frame: (norm, binorm, tangent) -> binorm = tangent x norm
    binorm = t0.cross(norm).normalized()

    rings: list[list[bmesh.types.BMVert]] = []
    for i, p in enumerate(points_bl):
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
            a = (math.tau * s) / segments
            ring.append(bm.verts.new(p + (norm * math.cos(a) + binorm * math.sin(a)) * radius))
        rings.append(ring)

    # Ring angles run from +norm toward +binorm (CCW around +tangent), so (r0[s], r0[sn], r1[sn], r1[s])
    # gives (+binorm) x (+tangent) = +norm (strictly outward)!
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_idx

    if cap_start:
        fb = bm.faces.new(list(reversed(rings[0])))
        fb.material_index = mat_idx
    if cap_end:
        ft = bm.faces.new(rings[-1])
        ft.material_index = mat_idx


def _add_chochin_bulb_uv(
    bm: bmesh.types.BMesh,
    center_bl: Vector,
    uv_rect: tuple[float, float, float, float],
    *,
    phase_offset: float = math.pi * 0.25,
    mat_idx: int = 0,
) -> None:
    """Build a closed 4-sided, 3-station ribbed paper chōchin body mapped to `washi_chochin` UV0.

    Uses `u_repeats=2` (`4 % 2 == 0`) so both Enso and Sumi-e Pine motifs preserve 1:1 aspect
    ratio with horizontal bamboo ribs wrapping cleanly around all 4 faces (20 tris closed).
    """
    uv_layer = _ensure_uv_layer(bm)
    u0, v0, u1, v1 = uv_rect
    du = u1 - u0
    va_tile = v0 + 0.06 * (v1 - v0)
    vb_tile = v0 + 0.94 * (v1 - v0)
    dv = vb_tile - va_tile
    cap_uv = (u0 + 0.04 * du, v1 - 0.04 * (v1 - v0))

    profile_rz = (
        (0.054, -0.102),
        (0.090, 0.000),
        (0.054, +0.102),
    )
    z_min, z_max = profile_rz[0][1], profile_rz[-1][1]
    z_span = z_max - z_min
    segments = 4
    u_repeats = 2
    segs_per_rep = segments // u_repeats

    rings: list[list[bmesh.types.BMVert]] = []
    v_coords: list[float] = []
    for r_val, z_rel in profile_rz:
        ring = []
        for i in range(segments):
            ang = phase_offset + (math.tau * i) / segments
            pt = center_bl + Vector((math.cos(ang) * r_val, math.sin(ang) * r_val, z_rel))
            ring.append(bm.verts.new(pt))
        rings.append(ring)
        v_coords.append(va_tile + ((z_rel - z_min) / z_span) * dv)

    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        va, vb = v_coords[ri], v_coords[ri + 1]
        for i in range(segments):
            j = (i + 1) % segments
            local_i = i % segs_per_rep
            ua = u0 + (local_i / segs_per_rep) * du
            ub = u0 + ((local_i + 1) / segs_per_rep) * du
            f = bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            f.material_index = mat_idx
            for loop, uv in zip(f.loops, ((ua, va), (ub, va), (ub, vb), (ua, vb))):
                loop[uv_layer].uv = uv

    for cap_verts in (list(reversed(rings[0])), rings[-1]):
        fc = bm.faces.new(cap_verts)
        fc.material_index = mat_idx
        for loop in fc.loops:
            loop[uv_layer].uv = cap_uv


# ---------------------------------------------------------------------------
# Catenary Span Evaluation & Assembly
# ---------------------------------------------------------------------------


def _eval_catenary_three(
    p0_three: tuple[float, float, float],
    p1_three: tuple[float, float, float],
    sag_m: float,
    u: float,
) -> tuple[float, float, float]:
    """Evaluate smooth parabolic catenary at normalized parameter `u in [0, 1]` in Three.js space."""
    x = p0_three[0] + (p1_three[0] - p0_three[0]) * u
    y = p0_three[1] + (p1_three[1] - p0_three[1]) * u - sag_m * (4.0 * u * (1.0 - u))
    z = p0_three[2] + (p1_three[2] - p0_three[2]) * u
    return (x, y, z)


def _eval_piecewise_line_three(pts_three: Sequence[tuple[float, float, float]], u: float) -> tuple[float, float, float]:
    """Evaluate exact point along the piecewise-linear cable polyline so cords attach with zero gap."""
    n_seg = len(pts_three) - 1
    scaled = max(0.0, min(float(n_seg), u * n_seg))
    idx = min(n_seg - 1, int(math.floor(scaled)))
    frac = scaled - idx
    a, b = pts_three[idx], pts_three[idx + 1]
    return (
        a[0] + (b[0] - a[0]) * frac,
        a[1] + (b[1] - a[1]) * frac,
        a[2] + (b[2] - a[2]) * frac,
    )


def _ensure_group(groups: dict[str, bpy.types.Object], name: str) -> bpy.types.Object:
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
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(layout: dict | None, groups: dict[str, bpy.types.Object], mats: dict | None = None) -> list:
    """Build 3 catenary festival lantern spans with 5 cedar poles, cables, and 14 chōchin lanterns.

    Returns created Blender mesh objects:
      - `Detail_22_Festoon_Poles`          -> parented to `groups["Japan_Static"]`
      - `Detail_22_Lantern_Caps`           -> parented to `groups["Japan_Static"]`
      - `Emissive_Detail_22_Festoon_Bulbs` -> parented to `groups["Japan_Emissive"]`
    """
    static_grp = _ensure_group(groups, "Japan_Static")
    emissive_grp = _ensure_group(groups, "Japan_Emissive")

    resolved_mats = _resolve_materials(mats)
    washi_uv = _load_washi_chochin_uv()

    torii_p = _resolve_pivot(layout, "Prop_Torii_Gate")
    tea_p = _resolve_pivot(layout, "Prop_Tea_Pavilion")
    inari_p = _resolve_pivot(layout, "Prop_Inari_Shrine")
    inari_ground_y = inari_p[1] - 0.60

    # 3 architectural catenary spans in canonical Three.js (x, y, z) coordinates:
    spans = (
        {
            "name": "Torii_Approach",
            "poles": (
                ((torii_p[0] - 1.85, torii_p[1], torii_p[2] + 2.95), 3.28),
                ((torii_p[0] + 1.35, torii_p[1], torii_p[2] + 2.95), 3.28),
            ),
            "anchor_a": (torii_p[0] - 1.85, torii_p[1] + 3.20, torii_p[2] + 2.95),
            "anchor_b": (torii_p[0] + 1.35, torii_p[1] + 3.20, torii_p[2] + 2.95),
            "eave_bracket": None,
            "sag": 0.32,
            "lantern_us": (0.16, 0.33, 0.50, 0.67, 0.84),
        },
        {
            "name": "Koi_Tea_Eave",
            "poles": (
                ((tea_p[0] - 3.55, tea_p[1], tea_p[2] + 4.05), 3.28),
            ),
            "anchor_a": (tea_p[0] - 3.55, tea_p[1] + 3.20, tea_p[2] + 4.05),
            "anchor_b": (tea_p[0] - 0.65, tea_p[1] + 2.43, tea_p[2] + 2.58),
            "eave_bracket": (tea_p[0] - 0.65, tea_p[1] + 2.46, tea_p[2] + 2.58),
            "sag": 0.13,
            "lantern_us": (0.17, 0.36, 0.55, 0.75),
        },
        {
            "name": "Inari_Approach",
            "poles": (
                ((inari_p[0] - 7.65, inari_ground_y, inari_p[2] + 0.85), 3.28),
                ((inari_p[0] - 5.85, inari_ground_y, inari_p[2] + 3.55), 3.24),
            ),
            "anchor_a": (inari_p[0] - 7.65, inari_ground_y + 3.20, inari_p[2] + 0.85),
            "anchor_b": (inari_p[0] - 5.85, inari_ground_y + 3.16, inari_p[2] + 3.55),
            "eave_bracket": None,
            "sag": 0.30,
            "lantern_us": (0.16, 0.33, 0.50, 0.67, 0.84),
        },
    )

    bm_poles = bmesh.new()   # mat 0: cedar_dark, mat 1: kawara_roof
    bm_caps = bmesh.new()    # mat 0: cedar_dark
    bm_bulbs = bmesh.new()   # mat 0: detail_emissive

    lantern_idx = 0
    for span in spans:
        # 1. Grounded blackened cedar guide poles with Kawara mini-caps (22 tris/pole, closed)
        for base_three, pole_h in span["poles"]:
            pole_rings = (
                (0.082, -0.05, 0),
                (0.044, pole_h, 0),
                (0.128, pole_h + 0.012, 1),
            )
            _add_closed_lathe_prism(
                bm_poles,
                _three_to_blender(base_three),
                pole_rings,
                segments=4,
                phase_offset=math.pi * 0.25,
                apex_z_mat=(pole_h + 0.105, 1),
                cap_bottom=True,
            )

        # Tea Pavilion South eave mounting bracket (seated flush into eave underside)
        if span["eave_bracket"] is not None:
            _add_box_bl(
                bm_poles,
                _three_to_blender(span["eave_bracket"]),
                (0.09, 0.12, 0.08),
                mat_idx=0,
            )

        # 2. Catenary dark braided cable (4 segments x 3 sides, closed ends embedded in poles/bracket)
        cable_pts_three = [
            _eval_catenary_three(span["anchor_a"], span["anchor_b"], span["sag"], k / 4.0)
            for k in range(5)
        ]
        _add_tube_bl(
            bm_poles,
            [_three_to_blender(p) for p in cable_pts_three],
            radius=0.0085,
            segments=3,
            mat_idx=0,
            cap_start=True,
            cap_end=True,
        )

        # 3. Suspended miniature ribbed paper chōchin lanterns + closed cedar caps + cords
        for u in span["lantern_us"]:
            cable_pt = _eval_piecewise_line_three(cable_pts_three, u)
            bulb_center_three = (cable_pt[0], cable_pt[1] - 0.190, cable_pt[2])
            bulb_center_bl = _three_to_blender(bulb_center_three)

            # Align bulb & caps orthogonally to span heading for crisp diagonal framing
            dx = span["anchor_b"][0] - span["anchor_a"][0]
            dz = span["anchor_b"][2] - span["anchor_a"][2]
            span_yaw_bl = math.atan2(-dz, dx)
            phase = span_yaw_bl + math.pi * 0.25 + (math.pi * 0.5 if lantern_idx % 2 == 1 else 0.0)

            # Closed 3-sided suspension cord (8 tris, touching cable center & cap apex cleanly)
            cord_top_bl = _three_to_blender((cable_pt[0], cable_pt[1], cable_pt[2]))
            cord_bot_bl = bulb_center_bl + Vector((0.0, 0.0, 0.128))
            _add_tube_bl(
                bm_caps,
                [cord_bot_bl, cord_top_bl],
                radius=0.0048,
                segments=3,
                mat_idx=0,
                cap_start=True,
                cap_end=True,
            )

            # Closed 4-sided top cedar collar cap (6 tris, overhanging bulb neck cleanly)
            _add_closed_lathe_prism(
                bm_caps,
                bulb_center_bl,
                ((0.062, +0.095, 0),),
                segments=4,
                phase_offset=phase,
                apex_z_mat=(+0.128, 0),
                cap_bottom=True,
            )

            # Closed 4-sided bottom cedar collar finial (6 tris, overhanging bulb base cleanly)
            _add_closed_lathe_prism(
                bm_caps,
                bulb_center_bl,
                ((0.062, -0.095, 0),),
                segments=4,
                phase_offset=phase,
                apex_z_mat=(-0.128, 0),
                cap_bottom=True,
            )

            # Closed 4-sided ribbed paper chōchin body (20 tris, outward CCW, `washi_chochin` UV0)
            _add_chochin_bulb_uv(
                bm_bulbs,
                bulb_center_bl,
                washi_uv,
                phase_offset=phase,
                mat_idx=0,
            )
            lantern_idx += 1

    obj_poles = _finalize_mesh_object(
        bm_poles,
        "Detail_22_Festoon_Poles",
        [resolved_mats["cedar_dark"], resolved_mats["kawara_roof"]],
        static_grp,
        smooth=False,
        recalc_normals=False,
        apply_box_uv=True,
    )
    obj_caps = _finalize_mesh_object(
        bm_caps,
        "Detail_22_Lantern_Caps",
        [resolved_mats["cedar_dark"]],
        static_grp,
        smooth=False,
        recalc_normals=False,
        apply_box_uv=True,
    )
    obj_bulbs = _finalize_mesh_object(
        bm_bulbs,
        "Emissive_Detail_22_Festoon_Bulbs",
        [resolved_mats["detail_emissive"]],
        emissive_grp,
        smooth=True,
        recalc_normals=False,
        apply_box_uv=False,
    )

    return [obj_poles, obj_caps, obj_bulbs]


# ---------------------------------------------------------------------------
# Standalone Verification Runner
# ---------------------------------------------------------------------------


def _count_tris(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _world_bbox_three(objs: Sequence[bpy.types.Object]) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    xs: list[float] = []
    ys: list[float] = []
    zs: list[float] = []
    for obj in objs:
        if obj.type != "MESH" or obj.data is None:
            continue
        mw = obj.matrix_world
        for v in obj.data.vertices:
            tx, ty, tz = _blender_to_three(mw @ v.co)
            xs.append(tx)
            ys.append(ty)
            zs.append(tz)
    return (min(xs), min(ys), min(zs)), (max(xs), max(ys), max(zs))


def _verify_closed_components_outward(obj: bpy.types.Object) -> int:
    """Verify every connected component is closed watertight manifold with positive signed volume."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    non_manifold = [e for e in bm.edges if not e.is_manifold]
    assert not non_manifold, f"{obj.name} has {len(non_manifold)} non-manifold/open edges"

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
        assert signed_vol > 0.0, f"{obj.name} component {comp_count} has inverted signed_vol={signed_vol:.8f}"
        comp_count += 1

    bm.free()
    return comp_count


def _verify_standalone() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups = {}
    for gname in ("Japan_Static", "Japan_Emissive"):
        emp = bpy.data.objects.new(gname, None)
        emp.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    created = build_detail({}, groups, None)
    bpy.context.view_layer.update()

    total_tris = sum(_count_tris(o) for o in created)
    assert 450 <= total_tris <= 800, f"Tri count {total_tris} out of [450, 800] budget"

    washi_u0, washi_v0, washi_u1, washi_v1 = _load_washi_chochin_uv()

    for obj in created:
        mesh = obj.data
        assert len(mesh.uv_layers) >= 1 and mesh.uv_layers[0].name == "UVMap", f"{obj.name} missing UVMap"
        assert len(mesh.color_attributes) == 0, f"{obj.name} leaked vertex color attributes"

        uv_data = mesh.uv_layers[0].data
        for d in uv_data:
            u, v = d.uv
            assert math.isfinite(u) and math.isfinite(v), f"{obj.name} non-finite UV ({u}, {v})"
            if obj.name == "Emissive_Detail_22_Festoon_Bulbs":
                assert washi_u0 - 1e-5 <= u <= washi_u1 + 1e-5 and washi_v0 - 1e-5 <= v <= washi_v1 + 1e-5, (
                    f"{obj.name} UV ({u}, {v}) outside washi_chochin tile"
                )

        for mat in mesh.materials:
            nt = mat.node_tree
            bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
            assert abs(bsdf.inputs["Coat Weight"].default_value) < 1e-5
            assert abs(bsdf.inputs["Sheen Weight"].default_value) < 1e-5
            assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5

        mw = obj.matrix_world
        for v in mesh.vertices:
            tx, ty, tz = _blender_to_three(mw @ v.co)
            assert not (-8.08 <= tx <= 8.08 and -7.58 <= tz <= 7.58), (
                f"{obj.name} penetrates Cabin Cutout at ({tx:.3f}, {ty:.3f}, {tz:.3f})"
            )

        _verify_closed_components_outward(obj)

    bulbs_obj = bpy.data.objects["Emissive_Detail_22_Festoon_Bulbs"]
    mesh_b = bulbs_obj.data
    bulb_centers_three: list[tuple[float, float, float]] = []
    # Each closed 4-sided 3-station bulb has 8 side quads + 2 end quads = 10 polygons
    polys_per_bulb = 10
    assert len(mesh_b.polygons) == 14 * polys_per_bulb, f"Expected 140 bulb polys, got {len(mesh_b.polygons)}"
    for bi in range(14):
        sub_polys = mesh_b.polygons[bi * polys_per_bulb : (bi + 1) * polys_per_bulb]
        verts_idx = {vi for p in sub_polys for vi in p.vertices}
        pts_bl = [bulbs_obj.matrix_world @ mesh_b.vertices[vi].co for vi in verts_idx]
        avg_bl = sum(pts_bl, Vector((0.0, 0.0, 0.0))) / len(pts_bl)
        center_t = tuple(round(v, 3) for v in _blender_to_three(avg_bl))
        assert 2.30 <= center_t[1] <= 3.40, f"Bulb {bi} Y={center_t[1]} outside [2.30, 3.40]m"
        bulb_centers_three.append(center_t)

    bmin, bmax = _world_bbox_three(created)
    print(f"[detail_22_festoon_lights] VERIFIED OK | total_tris={total_tris}")
    for o in created:
        print(f"  - {o.name}: parent={o.parent.name}, tris={_count_tris(o)}, mats={[m.name for m in o.data.materials]}")
    print(f"  - World bbox Three.js: min=({bmin[0]:.3f}, {bmin[1]:.3f}, {bmin[2]:.3f}) max=({bmax[0]:.3f}, {bmax[1]:.3f}, {bmax[2]:.3f})")
    print("  - 14 Bulb centers (Three.js XYZ):")
    for idx, pos in enumerate(bulb_centers_three):
        print(f"      [{idx:02d}] {pos}")


if __name__ == "__main__":
    _verify_standalone()
