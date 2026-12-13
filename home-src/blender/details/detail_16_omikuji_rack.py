#!/usr/bin/env python3
"""Detail Module 16: Kyoto Omikuji-Musubi Fortune Lattice, Draw Box & Terrace Nook.

Creates an intimate Kyoto fortune-drawing and tying alcove grounded cleanly at
terrace elevation Y = 0.60m (Three.js) immediately north-east alongside
`Prop_Ema_Board` (Three.js `(8.6, 0.60, -10.8)`), strictly clear of the Ema
rack, Inari Shrine, West Terrace Steps, stepping stones, and NW boulder:

  1. `Detail_16_Omikuji_Rack` & `Detail_16_Omikuji_Slips`:
     Kyoto `Omikuji-musubi` cedar fortune-tying lattice frame with overhanging
     pitched cedar rain cap, 3 horizontal tying wires, and 38 crisp folded white
     V-shaped paper fortune slips (`omikuji`) tied in organic clusters.
  2. `Detail_16_Omikuji_DrawBox`:
     Timber `Omikuji` hexagonal brass-bound fortune-draw box (`omikuji-bako`) with
     protruding crimson fortune stick (`omikuji-bo`) and brass-clasped drawer box
     resting on a vermilion tray atop a 4-legged cedar stand.
  3. `Detail_16_Terrace_Lanterns_Curbs`:
     2 petite carved granite `Oki-doro` courtyard lanterns and 3 low chamfered
     granite border curb stones grounding the Ema & Omikuji nook at Y = 0.60m.

Public contract:
    build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list
"""

from __future__ import annotations

import math
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Coordinate & Material Helpers
# ---------------------------------------------------------------------------

_DEFAULT_EMA_PIVOT_THREE = (8.6, 0.60, -10.8)

_MATERIAL_SPECS: dict[str, dict[str, Any]] = {
    "Mat_JP_Cedar_Dark_Tex": {"hex": "#4a3b30", "roughness": 0.66, "metallic": 0.0, "uv_scale": 0.75},
    "Mat_JP_Cedar_Timber": {"hex": "#b88a58", "roughness": 0.66, "metallic": 0.0, "uv_scale": 0.75},
    "Mat_JP_Cream_Plaster": {"hex": "#f2ede2", "roughness": 0.80, "metallic": 0.0, "uv_scale": 1.00},
    "Mat_JP_Gold_Brass": {"hex": "#cfa24a", "roughness": 0.32, "metallic": 0.82, "uv_scale": 1.00},
    "Mat_JP_Vermilion_Lacquer": {"hex": "#b82e1f", "roughness": 0.40, "metallic": 0.04, "uv_scale": 0.65},
    "Mat_JP_Granite_Stone": {"hex": "#7c807c", "roughness": 0.78, "metallic": 0.02, "uv_scale": 0.70},
}


def _three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) [+Y up, +Z front] to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def _blender_to_three(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _rot_z_for_three_dir(dx: float, dz: float) -> float:
    """Blender Z rotation so a default -Y-facing mesh (+Z Three.js) faces (dx, dz)."""
    return math.atan2(float(dx), float(dz))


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


def _get_or_create_material(name: str, mats: dict | None = None) -> bpy.types.Material:
    """Reuse existing sanctuary material or create a strictly lean Principled BSDF fallback."""
    if isinstance(mats, dict):
        cand = mats.get(name)
        if isinstance(cand, bpy.types.Material):
            return cand
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    spec = _MATERIAL_SPECS[name]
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

    bsdf.inputs["Base Color"].default_value = _hex_to_linear_rgba(spec["hex"], 1.0)
    bsdf.inputs["Roughness"].default_value = float(spec["roughness"])
    bsdf.inputs["Metallic"].default_value = float(spec["metallic"])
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


def _resolve_ema_anchor(layout: dict | None) -> tuple[float, float, float]:
    """Resolve `Prop_Ema_Board` pivot [x, y, z] in Three.js coords from layout or default."""
    if isinstance(layout, dict):
        props = layout.get("props")
        if isinstance(props, dict) and "Prop_Ema_Board" in props:
            entry = props["Prop_Ema_Board"]
            p = entry.get("pivot") if isinstance(entry, dict) else entry
            if isinstance(p, (list, tuple)) and len(p) >= 3:
                return (float(p[0]), float(p[1]), float(p[2]))
        elif isinstance(props, list):
            for item in props:
                if isinstance(item, dict) and (item.get("nodeName") or item.get("name")) == "Prop_Ema_Board":
                    p = item.get("pivot") or item.get("position")
                    if isinstance(p, (list, tuple)) and len(p) >= 3:
                        return (float(p[0]), float(p[1]), float(p[2]))
    return _DEFAULT_EMA_PIVOT_THREE


# ---------------------------------------------------------------------------
# BMesh Geometry & Metric UV Helpers
# ---------------------------------------------------------------------------


def _xf_matrix(
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> Matrix:
    return Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()


def _ensure_horiz_grain_layer(bm: bmesh.types.BMesh):
    """Ensure `_horiz_grain` face layer exists before creating faces (avoids reallocation)."""
    return bm.faces.layers.int.get("_horiz_grain") or bm.faces.layers.int.new("_horiz_grain")


def _bm_add_box(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    *,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    horiz_grain: bool = False,
) -> list[bmesh.types.BMFace]:
    """Add a closed rectangular prism (`12` tris) transformed by center and XYZ Euler rot."""
    grain_layer = _ensure_horiz_grain_layer(bm) if horiz_grain else None
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    for v in ret["verts"]:
        v.co.x *= size[0]
        v.co.y *= size[1]
        v.co.z *= size[2]
    xf = _xf_matrix(center, rot)
    bmesh.ops.transform(bm, matrix=xf, verts=ret["verts"])
    new_faces = [f for f in bm.faces if f not in prev_faces]
    for f in new_faces:
        f.material_index = mat_idx
        if grain_layer is not None:
            f[grain_layer] = 1
    return new_faces


def _bm_add_prism(
    bm: bmesh.types.BMesh,
    radius_bottom: float,
    radius_top: float,
    height: float,
    *,
    segments: int = 6,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    cap_ends: bool = True,
    horiz_grain: bool = False,
) -> list[bmesh.types.BMFace]:
    """Add a closed tapered N-gon prism/cylinder centered at `center`."""
    grain_layer = _ensure_horiz_grain_layer(bm) if horiz_grain else None
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=cap_ends,
        cap_tris=False,
        segments=segments,
        radius1=radius_bottom,
        radius2=radius_top,
        depth=height,
    )
    xf = _xf_matrix(center, rot)
    bmesh.ops.transform(bm, matrix=xf, verts=ret["verts"])
    new_faces = [f for f in bm.faces if f not in prev_faces]
    for f in new_faces:
        f.material_index = mat_idx
        if grain_layer is not None:
            f[grain_layer] = 1
    return new_faces


def _bm_add_square_pyramid(
    bm: bmesh.types.BMesh,
    half_width: float,
    height: float,
    *,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> None:
    """Add a closed 4-sided pyramid (`6` tris) with clean base centered at `center`."""
    xf = _xf_matrix(center, rot)
    hw = half_width
    hz = height * 0.5
    v0 = bm.verts.new(xf @ Vector((-hw, -hw, -hz)))
    v1 = bm.verts.new(xf @ Vector((hw, -hw, -hz)))
    v2 = bm.verts.new(xf @ Vector((hw, hw, -hz)))
    v3 = bm.verts.new(xf @ Vector((-hw, hw, -hz)))
    vt = bm.verts.new(xf @ Vector((0.0, 0.0, hz)))
    for verts in ((v3, v2, v1, v0), (v0, v1, vt), (v1, v2, vt), (v2, v3, vt), (v3, v0, vt)):
        f = bm.faces.new(verts)
        f.material_index = mat_idx


def _bm_add_gable_cap(
    bm: bmesh.types.BMesh,
    width_x: float,
    depth_y: float,
    height_z: float,
    *,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> None:
    """Add a closed triangular-prism gable cap along X (`8` tris) with lengthwise grain."""
    grain_layer = _ensure_horiz_grain_layer(bm)
    hx = width_x * 0.5
    hy = depth_y * 0.5
    cx, cy, cz = center
    lf = bm.verts.new((cx - hx, cy - hy, cz))
    lb = bm.verts.new((cx - hx, cy + hy, cz))
    lt = bm.verts.new((cx - hx, cy, cz + height_z))
    rf = bm.verts.new((cx + hx, cy - hy, cz))
    rb = bm.verts.new((cx + hx, cy + hy, cz))
    rt = bm.verts.new((cx + hx, cy, cz + height_z))
    for verts in (
        (lf, rf, rt, lt),
        (rb, lb, lt, rt),
        (lb, rb, rf, lf),
        (lb, lf, lt),
        (rf, rb, rt),
    ):
        f = bm.faces.new(verts)
        f.material_index = mat_idx
        f[grain_layer] = 1


def _bm_add_omikuji_v_slip(
    bm: bmesh.types.BMesh,
    knot_local: tuple[float, float, float],
    *,
    tail_len: float,
    tail_width: float,
    splay_rad: float,
    twist_yaw: float,
    sway_pitch: float,
    mat_idx: int = 0,
) -> None:
    """Add a crisp folded white V-shaped paper `omikuji` slip (2 closed 4-tri tapered tails)."""
    kx, ky, kz = knot_local
    thickness = 0.0045
    hw = tail_width * 0.5
    slip_xf = _xf_matrix((kx, ky, kz), (sway_pitch, 0.0, twist_yaw))

    for side in (-1.0, 1.0):
        ang = side * splay_rad
        len_s = tail_len * (1.0 + 0.07 * side)
        dy_split = side * 0.0045
        tip_x = math.sin(ang) * len_s * 0.62
        tip_z = -math.cos(ang) * len_s

        ca = math.cos(side * 0.34)
        sa = math.sin(side * 0.34)

        def _tail_pt(lx: float, ly: float, lz: float) -> Vector:
            rx = lx * ca - ly * sa
            ry = lx * sa + ly * ca
            return slip_xf @ Vector((tip_x + rx, dy_split + ry, tip_z + lz))

        v_top = bm.verts.new(slip_xf @ Vector((side * 0.002, dy_split * 0.4, 0.004)))
        v_bl = bm.verts.new(_tail_pt(-hw, -thickness * 0.5, 0.0))
        v_br = bm.verts.new(_tail_pt(hw, -thickness * 0.5, 0.0))
        v_bk = bm.verts.new(_tail_pt(0.0, thickness * 0.85, 0.002))

        for tri in (
            (v_top, v_bl, v_br),
            (v_top, v_br, v_bk),
            (v_top, v_bk, v_bl),
            (v_bl, v_bk, v_br),
        ):
            f = bm.faces.new(tri)
            f.material_index = mat_idx


def _apply_metric_box_uv(bm: bmesh.types.BMesh, materials: Sequence[bpy.types.Material]) -> None:
    """Assign per-material metric box UV0 coordinates (`UVMap`) aligned to timber grain."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    grain_layer = bm.faces.layers.int.get("_horiz_grain")
    scales = [float(_MATERIAL_SPECS.get(m.name, {}).get("uv_scale", 1.0)) for m in materials]
    for f in bm.faces:
        s = scales[f.material_index] if 0 <= f.material_index < len(scales) else 1.0
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        flip_uv = grain_layer is not None and f[grain_layer] == 1
        for loop in f.loops:
            co = loop.vert.co
            if nz >= nx and nz >= ny:
                u, v = co.x * s, co.y * s
            elif nx >= ny:
                u, v = co.y * s, co.z * s
            else:
                u, v = co.x * s, co.z * s
            loop[uv_layer].uv = (v, u) if flip_uv else (u, v)
    if grain_layer is not None:
        bm.faces.layers.int.remove(grain_layer)


def _finalize_detail_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    location: Vector | tuple[float, float, float] = (0.0, 0.0, 0.0),
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
    sharp_angle_deg: float = 48.0,
) -> bpy.types.Object:
    """Recalculate outward normals, verify closed topology, generate metric UVMap, and link."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()

    non_manifold_pre = sum(1 for e in bm.edges if not e.is_manifold)
    if non_manifold_pre > 0:
        raise RuntimeError(f"{name} contains {non_manifold_pre} non-manifold edge(s) before split_edges!")

    for col_layer in list(bm.loops.layers.color):
        bm.loops.layers.color.remove(col_layer)

    _apply_metric_box_uv(bm, materials)

    if sharp_angle_deg > 0.0:
        thresh = math.radians(sharp_angle_deg)
        sharp_edges = [
            e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0.0) > thresh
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
    obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# Sculpt Builders
# ---------------------------------------------------------------------------


def _build_omikuji_rack_and_slips(
    origin_bl: Vector,
    rot_z: float,
    parent: bpy.types.Object,
    mat_cedar_dark: bpy.types.Material,
    mat_cedar_timber: bpy.types.Material,
    mat_cream: bpy.types.Material,
) -> list[bpy.types.Object]:
    """Build Kyoto `Omikuji-musubi` cedar lattice frame + 38 tied white V-shaped fortune slips."""
    bm_rack = bmesh.new()
    # 0 = Mat_JP_Cedar_Dark_Tex, 1 = Mat_JP_Cedar_Timber

    post_x = 0.56
    post_h = 1.24
    # 1. Twin dark-cedar foot sleds + mortised upright posts + tucked diagonal knee braces
    for side in (-1.0, 1.0):
        px = side * post_x
        _bm_add_box(bm_rack, (0.078, 0.34, 0.055), center=(px, 0.0, 0.022), mat_idx=0, horiz_grain=True)
        _bm_add_box(bm_rack, (0.072, 0.072, post_h), center=(px, 0.0, 0.04 + post_h * 0.5), mat_idx=0)
        _bm_add_box(
            bm_rack,
            (0.042, 0.044, 0.19),
            center=(px - side * 0.105, 0.0, 1.145),
            rot=(0.0, side * math.radians(44.0), 0.0),
            mat_idx=0,
        )

    # 2. Lower warm-cedar sill rail, top crossbeam & gently pitched overhanging gable rain cap
    _bm_add_box(bm_rack, (1.18, 0.052, 0.052), center=(0.0, 0.0, 0.24), mat_idx=1, horiz_grain=True)
    _bm_add_box(bm_rack, (1.26, 0.068, 0.064), center=(0.0, 0.0, 1.25), mat_idx=0, horiz_grain=True)
    _bm_add_gable_cap(bm_rack, 1.36, 0.28, 0.072, center=(0.0, 0.0, 1.28), mat_idx=1)

    # 3. Three taut slender horizontal tying wires/rods spanning between posts (closed ends)
    wire_zs = (0.48, 0.76, 1.04)
    for wz in wire_zs:
        _bm_add_prism(
            bm_rack,
            0.0055,
            0.0055,
            1.10,
            segments=4,
            center=(0.0, 0.0, wz),
            rot=(0.0, math.pi * 0.5, 0.0),
            mat_idx=1,
            cap_ends=True,
            horiz_grain=True,
        )

    rack_obj = _finalize_detail_mesh(
        bm_rack,
        "Detail_16_Omikuji_Rack",
        [mat_cedar_dark, mat_cedar_timber],
        parent,
        location=origin_bl,
        rotation=(0.0, 0.0, rot_z),
    )

    # 4. 38 crisp folded white V-shaped paper `omikuji` slips tied in organic clusters
    bm_slips = bmesh.new()
    row_clusters = (
        # Top wire (14 slips across 3 organic Kyoto fortune clusters)
        (-0.44, -0.39, -0.34, -0.28, -0.23, -0.09, -0.03, 0.02, 0.08, 0.22, 0.28, 0.34, 0.40, 0.45),
        # Middle wire (13 slips)
        (-0.43, -0.37, -0.31, -0.20, -0.14, -0.08, -0.02, 0.11, 0.17, 0.28, 0.34, 0.40, 0.45),
        # Lower wire (11 slips)
        (-0.41, -0.35, -0.27, -0.13, -0.07, -0.01, 0.12, 0.18, 0.32, 0.38, 0.44),
    )
    slip_idx = 0
    for row_i, (wz, xs) in enumerate(zip(wire_zs, row_clusters)):
        for sx in xs:
            slip_idx += 1
            h1 = math.sin(slip_idx * 12.9898 + row_i * 78.233) * 43758.5453
            frac1 = h1 - math.floor(h1)
            h2 = math.sin(slip_idx * 39.346 + row_i * 11.135) * 24634.6345
            frac2 = h2 - math.floor(h2)
            _bm_add_omikuji_v_slip(
                bm_slips,
                (sx, 0.0, wz),
                tail_len=0.078 + 0.036 * frac1,
                tail_width=0.0155 + 0.0035 * frac2,
                splay_rad=math.radians(14.0 + 18.0 * frac2),
                twist_yaw=math.radians(-22.0 + 44.0 * frac1),
                sway_pitch=math.radians(-12.0 + 24.0 * frac2),
                mat_idx=0,
            )

    slips_obj = _finalize_detail_mesh(
        bm_slips,
        "Detail_16_Omikuji_Slips",
        [mat_cream],
        parent,
        location=origin_bl,
        rotation=(0.0, 0.0, rot_z),
        sharp_angle_deg=35.0,
    )
    return [rack_obj, slips_obj]


def _build_omikuji_drawbox_stand(
    origin_bl: Vector,
    rot_z: float,
    parent: bpy.types.Object,
    mat_cedar_timber: bpy.types.Material,
    mat_cedar_dark: bpy.types.Material,
    mat_gold_brass: bpy.types.Material,
    mat_vermilion: bpy.types.Material,
) -> bpy.types.Object:
    """Build hexagonal brass-bound `Omikuji` draw box on a cedar stand with vermilion tray."""
    bm = bmesh.new()
    # 0 = Mat_JP_Cedar_Timber, 1 = Mat_JP_Cedar_Dark_Tex, 2 = Mat_JP_Gold_Brass, 3 = Mat_JP_Vermilion_Lacquer

    # 1. Grounded dark-cedar stand base & 4 mortised cedar legs + tabletop + vermilion tray
    _bm_add_box(bm, (0.42, 0.36, 0.045), center=(0.0, 0.0, 0.018), mat_idx=1, horiz_grain=True)
    for sx in (-0.15, 0.15):
        for sy in (-0.12, 0.12):
            _bm_add_box(bm, (0.042, 0.042, 0.68), center=(sx, sy, 0.37), mat_idx=0)
    _bm_add_box(bm, (0.46, 0.38, 0.042), center=(0.0, 0.0, 0.72), mat_idx=0, horiz_grain=True)
    _bm_add_box(bm, (0.38, 0.30, 0.024), center=(0.0, 0.0, 0.753), mat_idx=3, horiz_grain=True)

    # 2. Hexagonal brass-bound timber Omikuji fortune-draw box (`omikuji-bako`) on left of tray
    box_cx, box_cy, box_base_z = -0.085, 0.005, 0.765
    _bm_add_prism(
        bm,
        0.098,
        0.098,
        0.23,
        segments=6,
        center=(box_cx, box_cy, box_base_z + 0.115),
        mat_idx=0,
    )
    _bm_add_prism(
        bm,
        0.105,
        0.105,
        0.032,
        segments=6,
        center=(box_cx, box_cy, box_base_z + 0.016),
        mat_idx=2,
    )
    _bm_add_prism(
        bm,
        0.105,
        0.102,
        0.034,
        segments=6,
        center=(box_cx, box_cy, box_base_z + 0.222),
        mat_idx=2,
    )
    _bm_add_square_pyramid(
        bm,
        0.026,
        0.018,
        center=(box_cx, box_cy, box_base_z + 0.248),
        mat_idx=2,
    )
    # Protruding fortune stick (`omikuji-bo`) emerging from top aperture
    _bm_add_box(
        bm,
        (0.012, 0.012, 0.095),
        center=(box_cx + 0.008, box_cy - 0.004, box_base_z + 0.285),
        rot=(math.radians(8.0), math.radians(11.0), 0.2),
        mat_idx=3,
    )

    # 3. Compact brass-clasped cedar fortune-drawer / offering box (`omikuji-hikidashi`) beside shaker
    dr_cx, dr_cy, dr_z = 0.098, 0.005, 0.765
    _bm_add_box(bm, (0.145, 0.175, 0.088), center=(dr_cx, dr_cy, dr_z + 0.044), mat_idx=1, horiz_grain=True)
    _bm_add_box(bm, (0.044, 0.014, 0.026), center=(dr_cx, dr_cy - 0.088, dr_z + 0.046), mat_idx=2)

    return _finalize_detail_mesh(
        bm,
        "Detail_16_Omikuji_DrawBox",
        [mat_cedar_timber, mat_cedar_dark, mat_gold_brass, mat_vermilion],
        parent,
        location=origin_bl,
        rotation=(0.0, 0.0, rot_z),
    )


def _add_petite_stone_lantern(
    bm: bmesh.types.BMesh,
    center_bl: Vector,
    rot_z: float,
    mat_idx: int = 0,
) -> None:
    """Append a compact 0.48m carved granite `Oki-doro` terrace lantern grounded on terrace."""
    cx, cy, cz = center_bl.x, center_bl.y, center_bl.z
    _bm_add_box(bm, (0.25, 0.25, 0.065), center=(cx, cy, cz + 0.028), rot=(0.0, 0.0, rot_z), mat_idx=mat_idx)
    _bm_add_prism(
        bm,
        0.095,
        0.125,
        0.11,
        segments=4,
        center=(cx, cy, cz + 0.115),
        rot=(0.0, 0.0, rot_z + math.pi * 0.25),
        mat_idx=mat_idx,
    )
    _bm_add_box(
        bm,
        (0.145, 0.145, 0.14),
        center=(cx, cy, cz + 0.24),
        rot=(0.0, 0.0, rot_z),
        mat_idx=mat_idx,
    )
    _bm_add_prism(
        bm,
        0.195,
        0.065,
        0.115,
        segments=4,
        center=(cx, cy, cz + 0.367),
        rot=(0.0, 0.0, rot_z + math.pi * 0.25),
        mat_idx=mat_idx,
    )
    _bm_add_square_pyramid(
        bm,
        0.044,
        0.064,
        center=(cx, cy, cz + 0.456),
        rot=(0.0, 0.0, rot_z),
        mat_idx=mat_idx,
    )


def _build_lanterns_and_curbs(
    offset_three: tuple[float, float, float],
    parent: bpy.types.Object,
    mat_granite: bpy.types.Material,
) -> bpy.types.Object:
    """Build 2 petite stone terrace lanterns + 3 border curb stones grounding the nook."""
    bm = bmesh.new()
    ox, oy, oz = offset_three

    # 2 petite `Oki-doro` stone terrace lanterns flanking west and east sides of the Omikuji nook
    _add_petite_stone_lantern(bm, _three_to_blender((7.84 + ox, 0.60 + oy, -12.92 + oz)), math.radians(22.0), mat_idx=0)
    _add_petite_stone_lantern(bm, _three_to_blender((9.52 + ox, 0.60 + oy, -13.38 + oz)), math.radians(-18.0), mat_idx=0)

    # 3 low dressed granite border curb stones (`fuchi-ishi`) edging the moss-to-alcove arc
    curb_specs = (
        ((8.08, 0.60, -13.52), 0.72, 0.11, 0.082, math.radians(32.0)),
        ((8.76, 0.60, -13.78), 0.78, 0.11, 0.082, math.radians(16.0)),
        ((9.36, 0.60, -13.76), 0.60, 0.11, 0.082, math.radians(-26.0)),
    )
    for (cx, cy, cz), length, width, height, yaw in curb_specs:
        c_bl = _three_to_blender((cx + ox, cy + oy - 0.005 + height * 0.5, cz + oz))
        _bm_add_box(bm, (length, width, height), center=(c_bl.x, c_bl.y, c_bl.z), rot=(0.0, 0.0, yaw), mat_idx=0)

    return _finalize_detail_mesh(
        bm,
        "Detail_16_Terrace_Lanterns_Curbs",
        [mat_granite],
        parent,
    )


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list:
    """Build the Kyoto Omikuji-musubi rack, draw box stand & terrace lanterns/curbs.

    Args:
        layout: Optional `japan_layout.json` dict (resolves `Prop_Ema_Board` pivot).
        groups: Canonical group Empty mapping containing `groups["Japan_Static"]`.
        mats: Optional material lookup dictionary.

    Returns:
        List of created Blender mesh objects parented to `groups["Japan_Static"]`.
    """
    parent = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if parent is None:
        parent = bpy.data.objects.new("Japan_Static", None)
        parent.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(parent)
        if isinstance(groups, dict):
            groups["Japan_Static"] = parent

    mat_cedar_dark = _get_or_create_material("Mat_JP_Cedar_Dark_Tex", mats)
    mat_cedar_timber = _get_or_create_material("Mat_JP_Cedar_Timber", mats)
    mat_cream = _get_or_create_material("Mat_JP_Cream_Plaster", mats)
    mat_gold_brass = _get_or_create_material("Mat_JP_Gold_Brass", mats)
    mat_vermilion = _get_or_create_material("Mat_JP_Vermilion_Lacquer", mats)
    mat_granite = _get_or_create_material("Mat_JP_Granite_Stone", mats)

    ema_x, ema_y, ema_z = _resolve_ema_anchor(layout)
    off = (
        ema_x - _DEFAULT_EMA_PIVOT_THREE[0],
        ema_y - _DEFAULT_EMA_PIVOT_THREE[1],
        ema_z - _DEFAULT_EMA_PIVOT_THREE[2],
    )

    rack_origin_bl = _three_to_blender((8.68 + off[0], 0.60 + off[1], -13.16 + off[2]))
    rack_rot_z = _rot_z_for_three_dir(0.58, 0.81)

    drawbox_origin_bl = _three_to_blender((9.44 + off[0], 0.60 + off[1], -12.42 + off[2]))
    drawbox_rot_z = _rot_z_for_three_dir(0.35, 0.94)

    created: list[bpy.types.Object] = []
    created.extend(
        _build_omikuji_rack_and_slips(
            rack_origin_bl,
            rack_rot_z,
            parent,
            mat_cedar_dark,
            mat_cedar_timber,
            mat_cream,
        )
    )
    created.append(
        _build_omikuji_drawbox_stand(
            drawbox_origin_bl,
            drawbox_rot_z,
            parent,
            mat_cedar_timber,
            mat_cedar_dark,
            mat_gold_brass,
            mat_vermilion,
        )
    )
    created.append(_build_lanterns_and_curbs(off, parent, mat_granite))
    return created


# ---------------------------------------------------------------------------
# Standalone Self-Test
# ---------------------------------------------------------------------------


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    test_groups: dict[str, bpy.types.Object] = {}
    objs = build_detail({}, test_groups, None)
    bpy.context.view_layer.update()

    total_tris = 0
    world_pts_three: list[tuple[float, float, float]] = []

    for obj in objs:
        mesh = obj.data
        tris = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)
        total_tris += tris
        assert len(mesh.uv_layers) == 1 and mesh.uv_layers[0].name == "UVMap", f"{obj.name} missing UVMap"
        assert len(mesh.color_attributes) == 0, f"{obj.name} has unexpected color_attributes"

        pts_t = [_blender_to_three(obj.matrix_world @ v.co) for v in mesh.vertices]
        world_pts_three.extend(pts_t)
        xs = [p[0] for p in pts_t]
        ys = [p[1] for p in pts_t]
        zs = [p[2] for p in pts_t]
        mat_names = [m.name for m in mesh.materials if m is not None]
        print(
            f"  - {obj.name:34s}: {tris:4d} tris | "
            f"X[{min(xs):+.3f}..{max(xs):+.3f}] Y[{min(ys):+.3f}..{max(ys):+.3f}] Z[{min(zs):+.3f}..{max(zs):+.3f}] | "
            f"mats={mat_names}"
        )

    assert 450 <= total_tris <= 800, f"Triangle count {total_tris} out of [450..800] range!"

    all_x = [p[0] for p in world_pts_three]
    all_y = [p[1] for p in world_pts_three]
    all_z = [p[2] for p in world_pts_three]
    for px, _, pz in world_pts_three:
        if -8.08 <= px <= 8.08 and -7.58 <= pz <= 7.58:
            raise AssertionError(f"Cabin cutout penetration detected at Three.js ({px:.3f}, {pz:.3f})")

    print(
        f"Detail_16 Summary: {len(objs)} objects, {total_tris} tris total, "
        f"Three.js World BBox X[{min(all_x):+.3f}..{max(all_x):+.3f}] "
        f"Y[{min(all_y):+.3f}..{max(all_y):+.3f}] Z[{min(all_z):+.3f}..{max(all_z):+.3f}]"
    )
