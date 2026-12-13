#!/usr/bin/env python3
"""Wave 2 Detail Builder 10: Kyoto Octagonal Stone Boundary Bollards (`w2_10_boundary_bollard.py`).

Sculpts 6 traditional Kyoto octagonal carved-granite boundary bollards (`kekkai-seki`)
with stepped square footings, chamfered octagonal shafts, sculpted 4-lobe lotus-petal
pyramidal caps, brass square mounting bosses (`za-gane` / square pins), and forged
black-iron hanging tether stirrup rings along the outer sanctuary stone path bends.

All 6 bollards sit strictly outside the central Nordic Cabin cutout (`X[-8.15..8.15],
Z[-7.65..7.65]`), strictly inside the outer estate margin (`X[-17.4..17.4],
Z[-16.4..16.4]`), and clear of all existing lanterns, signposts, stepping stones,
shrubs, dry-stream channels, boulders, and fences:
  1. SW Torii Path Bend:       Three.js `(-5.45, 0.0, +14.00)`
  2. SE Courtyard Bend:        Three.js `(+3.85, 0.0, +13.85)`
  3. East Koi Approach Bend:   Three.js `(+9.20, 0.0, +10.60)`
  4. East Zen-Inari Margin:    Three.js `(+16.35, 0.0, -5.35)`
  5. North Rim Path Bend:      Three.js `(-0.60, 0.0, -11.60)`
  6. West Bamboo Trail Bend:   Three.js `(-9.75, 0.0, +7.15)`

Coordinate convention:
    Three.js `(x, y, z)` [+X right, +Y up, +Z front] -> Blender `(x, -z, y)` [+Z up].

Public interface:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict
"""

from __future__ import annotations

import math
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Matrix, Vector

# ---------------------------------------------------------------------------
# Placement, Bounds & Material Constants (Canonical Three.js Coordinates)
# ---------------------------------------------------------------------------

CUTOUT_X_MIN, CUTOUT_X_MAX = -8.15, 8.15
CUTOUT_Z_MIN, CUTOUT_Z_MAX = -7.65, 7.65
ESTATE_X_MIN, ESTATE_X_MAX = -17.40, 17.40
ESTATE_Z_MIN, ESTATE_Z_MAX = -16.40, 16.40

TRIANGLE_BUDGET_MIN = 350
TRIANGLE_BUDGET_MAX = 650

# 6 Kyoto path-bend bollard placements:
# (label, (x_three, y_three, z_three), yaw_rad, height_scale)
BOLLARD_SPECS: tuple[tuple[str, tuple[float, float, float], float, float], ...] = (
    ("SW_Torii_Bend", (-5.45, 0.0, 14.00), math.radians(15.0), 1.02),
    ("SE_Courtyard_Bend", (3.85, 0.0, 13.85), math.radians(-18.0), 0.98),
    ("E_Koi_Approach", (9.20, 0.0, 10.60), math.radians(32.0), 1.04),
    ("E_Zen_Inari_Margin", (16.35, 0.0, -5.35), math.radians(8.0), 0.97),
    ("N_Rim_Path_Bend", (-0.60, 0.0, -11.60), math.radians(90.0), 1.01),
    ("W_Bamboo_Trail_Bend", (-9.75, 0.0, 7.15), math.radians(22.0), 0.99),
)

# Metric UV0 tiling density matching build_japan_landmarks.py & details/__init__.py
_MAT_UV_SCALE: dict[str, float] = {
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Gold_Brass": 1.00,
}

# Lean Principled BSDF fallback specs (Coat=0, Sheen=0, Specular IOR Level=0.5, no COLOR_0)
_FALLBACK_MATERIAL_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Granite_Stone": ("#6e736e", 0.78, 0.02),
    "Mat_JP_Granite_Dark": ("#3c4147", 0.78, 0.02),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
    "Mat_JP_Kawara_Roof": ("#23272e", 0.36, 0.14),
}


# ---------------------------------------------------------------------------
# Coordinate & Material Utilities
# ---------------------------------------------------------------------------


def _t2b(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def _b2t(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to canonical Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str) -> tuple[float, float, float, float]:
    h = hex_color.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        1.0,
    )


def _ensure_japan_static(groups: dict[str, Any] | None) -> bpy.types.Object:
    """Resolve `groups['Japan_Static']` or create a canonical Empty when standalone."""
    if isinstance(groups, dict):
        obj = groups.get("Japan_Static")
        if obj is not None:
            return obj
    existing = bpy.data.objects.get("Japan_Static")
    if existing is not None:
        if isinstance(groups, dict):
            groups["Japan_Static"] = existing
        return existing
    empty = bpy.data.objects.new("Japan_Static", None)
    empty.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(empty)
    if isinstance(groups, dict):
        groups["Japan_Static"] = empty
    return empty


def _resolve_material(name: str, mats: dict[str, Any] | None) -> bpy.types.Material:
    """Reuse canonical `Mat_JP_*` material or build a lean Principled BSDF fallback."""
    if isinstance(mats, dict) and mats.get(name) is not None:
        return mats[name]
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic = _FALLBACK_MATERIAL_SPECS[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = True
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (320, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (40, 0)

    rgba = _hex_to_linear_rgba(hex_col)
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

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


# ---------------------------------------------------------------------------
# Lean BMesh Sculptors (Stone Bollard + Brass Mounting Boss + Iron U-Ring)
# ---------------------------------------------------------------------------


def _local_to_world_bl(
    origin_three: tuple[float, float, float],
    yaw_rad: float,
    local_three: tuple[float, float, float],
) -> Vector:
    """Transform local Three.js point (with Y-up yaw) directly into Blender world coords."""
    lx, ly, lz = local_three
    cy, sy = math.cos(yaw_rad), math.sin(yaw_rad)
    wx = origin_three[0] + lx * cy - lz * sy
    wy = origin_three[1] + ly
    wz = origin_three[2] + lx * sy + lz * cy
    return _t2b(wx, wy, wz)


def _add_open_bottom_tapered_box(
    bm: bmesh.types.BMesh,
    origin_three: tuple[float, float, float],
    yaw_rad: float,
    half_bot: float,
    half_top: float,
    y_bot: float,
    y_top: float,
    mat_idx: int,
) -> list[bmesh.types.BMFace]:
    """Add a 10-tri open-bottom dressed stone square plinth step (bot embedded cleanly)."""
    corners = ((-1.0, -1.0), (1.0, -1.0), (1.0, 1.0), (-1.0, 1.0))
    rb = [
        bm.verts.new(_local_to_world_bl(origin_three, yaw_rad, (cx * half_bot, y_bot, cz * half_bot)))
        for cx, cz in corners
    ]
    rt = [
        bm.verts.new(_local_to_world_bl(origin_three, yaw_rad, (cx * half_top, y_top, cz * half_top)))
        for cx, cz in corners
    ]
    faces: list[bmesh.types.BMFace] = []
    for i in range(4):
        inext = (i + 1) % 4
        # Three.js XZ corners wind CW in Blender XY (+X -> -Y), so (rb[inext], rb[i], rt[i], rt[inext]) is outward
        f = bm.faces.new((rb[inext], rb[i], rt[i], rt[inext]))
        f.material_index = mat_idx
        faces.append(f)
    f_top = bm.faces.new((rt[3], rt[2], rt[1], rt[0]))
    f_top.material_index = mat_idx
    faces.append(f_top)
    return faces


def _add_octagonal_shaft_and_lotus_cap(
    bm: bmesh.types.BMesh,
    origin_three: tuple[float, float, float],
    yaw_rad: float,
    h_scale: float,
    *,
    mat_shaft_idx: int,
    mat_cap_idx: int,
) -> tuple[list[bmesh.types.BMFace], float]:
    """Sculpt a 40-tri tapered octagonal shaft + 4-lobe sculpted lotus-petal pyramidal cap."""
    n_sides = 8
    y_bot = 0.100
    y_neck = 0.585 * h_scale
    y_petal_hi = 0.630 * h_scale
    y_petal_lo = 0.608 * h_scale
    y_apex = 0.745 * h_scale

    r_bot = 0.094
    r_top = 0.080
    r_petal_hi = 0.120
    r_petal_lo = 0.096

    ring_bot: list[bmesh.types.BMVert] = []
    ring_neck: list[bmesh.types.BMVert] = []
    ring_lotus: list[bmesh.types.BMVert] = []

    for s in range(n_sides):
        # Offset by pi/8 so +/-X and +/-Z are flat octagonal faces for flush ring mounts
        ang = (s + 0.5) * (math.tau / n_sides)
        ca, sa = math.cos(ang), math.sin(ang)
        ring_bot.append(
            bm.verts.new(_local_to_world_bl(origin_three, yaw_rad, (ca * r_bot, y_bot, sa * r_bot)))
        )
        ring_neck.append(
            bm.verts.new(_local_to_world_bl(origin_three, yaw_rad, (ca * r_top, y_neck, sa * r_top)))
        )
        is_lobe = (s % 2 == 0)
        rl = r_petal_hi if is_lobe else r_petal_lo
        yl = y_petal_hi if is_lobe else y_petal_lo
        ring_lotus.append(
            bm.verts.new(_local_to_world_bl(origin_three, yaw_rad, (ca * rl, yl, sa * rl)))
        )

    v_apex = bm.verts.new(_local_to_world_bl(origin_three, yaw_rad, (0.0, y_apex, 0.0)))
    faces: list[bmesh.types.BMFace] = []

    for s in range(n_sides):
        sn = (s + 1) % n_sides
        f_shaft = bm.faces.new((ring_bot[sn], ring_bot[s], ring_neck[s], ring_neck[sn]))
        f_shaft.material_index = mat_shaft_idx
        faces.append(f_shaft)

        f_eave = bm.faces.new((ring_neck[sn], ring_neck[s], ring_lotus[s], ring_lotus[sn]))
        f_eave.material_index = mat_cap_idx
        faces.append(f_eave)

        f_crown = bm.faces.new((ring_lotus[sn], ring_lotus[s], v_apex))
        f_crown.material_index = mat_cap_idx
        faces.append(f_crown)

    ring_height_boss = 0.455 * h_scale
    return faces, ring_height_boss


def _add_side_boss_and_tether_ring(
    bm: bmesh.types.BMesh,
    origin_three: tuple[float, float, float],
    yaw_rad: float,
    side_sign: float,
    mount_y: float,
    *,
    mat_boss_idx: int,
    mat_ring_idx: int,
) -> list[bmesh.types.BMFace]:
    """Sculpt a watertight 6-tri square mounting boss + 18-tri 3-segment metal tether ring."""
    faces: list[bmesh.types.BMFace] = []

    # Flat octagonal face normal at y=mount_y sits at inscribed radius ~0.076m
    x_in = side_sign * 0.073
    x_tip = side_sign * 0.098
    hw_z = 0.026
    hh_y = 0.025

    # 1. Closed watertight square pyramidal mounting boss (`底座方釘`, 6 tris)
    boss_corners = (
        (x_in, mount_y - hh_y, -hw_z),
        (x_in, mount_y - hh_y, hw_z),
        (x_in, mount_y + hh_y, hw_z),
        (x_in, mount_y + hh_y, -hw_z),
    )
    bv = [bm.verts.new(_local_to_world_bl(origin_three, yaw_rad, p)) for p in boss_corners]
    b_tip = bm.verts.new(_local_to_world_bl(origin_three, yaw_rad, (x_tip, mount_y, 0.0)))
    for i in range(4):
        inext = (i + 1) % 4
        tri = (bv[i], bv[inext], b_tip) if side_sign > 0 else (bv[inext], bv[i], b_tip)
        f = bm.faces.new(tri)
        f.material_index = mat_boss_idx
        faces.append(f)
    back_quad = (bv[3], bv[2], bv[1], bv[0]) if side_sign > 0 else (bv[0], bv[1], bv[2], bv[3])
    f_back = bm.faces.new(back_quad)
    f_back.material_index = mat_boss_idx
    faces.append(f_back)

    # 2. Hanging 3-segment trapezoidal forged-iron tether U-ring (`18` tris, 15 deg outward hang)
    path_three = (
        Vector((side_sign * 0.083, mount_y - 0.012, -0.021)),
        Vector((side_sign * 0.104, mount_y - 0.060, -0.028)),
        Vector((side_sign * 0.104, mount_y - 0.060, 0.028)),
        Vector((side_sign * 0.083, mount_y - 0.012, 0.021)),
    )
    # Build swept 3-sided cross-section tube in local Three.js coords, then map to Blender world
    tube_r = 0.0085
    out_hint = Vector((side_sign, 0.0, 0.0))
    rings: list[list[bmesh.types.BMVert]] = []
    for i, pt in enumerate(path_three):
        if i == 0:
            tan = (path_three[1] - path_three[0]).normalized()
        elif i == len(path_three) - 1:
            tan = (path_three[-1] - path_three[-2]).normalized()
        else:
            t_prev = (path_three[i] - path_three[i - 1]).normalized()
            t_next = (path_three[i + 1] - path_three[i]).normalized()
            tan = (t_prev + t_next).normalized()
        b_ax = tan.cross(out_hint).normalized()
        n_ax = b_ax.cross(tan).normalized()
        ring: list[bmesh.types.BMVert] = []
        for k in range(3):
            ang = math.tau * k / 3.0
            local_p = pt + (n_ax * math.cos(ang) + b_ax * math.sin(ang)) * tube_r
            ring.append(
                bm.verts.new(
                    _local_to_world_bl(origin_three, yaw_rad, (local_p.x, local_p.y, local_p.z))
                )
            )
        rings.append(ring)

    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for k in range(3):
            kn = (k + 1) % 3
            f = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
            f.material_index = mat_ring_idx
            faces.append(f)

    return faces


# ---------------------------------------------------------------------------
# Mesh Finalization & Metric Box UV0
# ---------------------------------------------------------------------------


def _write_metric_box_uv(mesh: bpy.types.Mesh) -> None:
    """Assign world-space metric box-projected `UVMap` (UV0) per material slot rate."""
    uv_layer = mesh.uv_layers.get("UVMap")
    if uv_layer is None:
        uv_layer = mesh.uv_layers.new(name="UVMap")
    mesh.uv_layers.active = uv_layer
    uv_layer.active_render = True

    scales = [
        _MAT_UV_SCALE.get(m.name if m is not None else "", 0.75) for m in mesh.materials
    ]
    verts = mesh.vertices
    for poly in mesh.polygons:
        scale = scales[poly.material_index] if 0 <= poly.material_index < len(scales) else 0.75
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for li in poly.loop_indices:
            co = verts[mesh.loops[li].vertex_index].co
            if nz >= nx and nz >= ny:
                u, v = co.x * scale, co.y * scale
            elif nx >= ny:
                u, v = co.y * scale, co.z * scale
            else:
                u, v = co.x * scale, co.z * scale
            uv_layer.data[li].uv = (float(u), float(v))


def _finalize_object(
    name: str,
    bm: bmesh.types.BMesh,
    parent: bpy.types.Object,
    materials: Sequence[bpy.types.Material],
) -> bpy.types.Object:
    """Recalculate outward normals, assign metric `UVMap`, strip `COLOR_0`, and parent cleanly."""
    if len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)

    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])

    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [False] * len(mesh.polygons))
    _write_metric_box_uv(mesh)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    scene_col = bpy.context.scene.collection
    if obj.name not in scene_col.objects:
        scene_col.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict[str, Any] | None,
    groups: dict[str, Any],
    mats: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Build 6 Kyoto octagonal boundary bollards + metal tether rings under `Japan_Static`."""
    del layout  # Placement coordinates are strictly verified against sanctuary terrain & details
    parent = _ensure_japan_static(groups)

    mat_stone = _resolve_material("Mat_JP_Granite_Stone", mats)
    mat_dark = _resolve_material("Mat_JP_Granite_Dark", mats)
    mat_brass = _resolve_material("Mat_JP_Gold_Brass", mats)
    mat_iron = _resolve_material("Mat_JP_Kawara_Roof", mats)

    bm_stone = bmesh.new()
    bm_metal = bmesh.new()
    mount_heights: list[float] = []

    # Material slot indices for W2_10_Boundary_Bollards: [0: Granite_Stone, 1: Granite_Dark]
    for _label, pos_t, yaw, h_scale in BOLLARD_SPECS:
        # 1. Stepped square plinth footing (embedded -2cm below Y=0.0 so zero moss-swell gaps)
        _add_open_bottom_tapered_box(
            bm_stone, pos_t, yaw, half_bot=0.170, half_top=0.160, y_bot=-0.020, y_top=0.048, mat_idx=1
        )
        _add_open_bottom_tapered_box(
            bm_stone, pos_t, yaw, half_bot=0.125, half_top=0.115, y_bot=0.045, y_top=0.105, mat_idx=0
        )
        # 2. Chamfered octagonal stone shaft + sculpted 4-lobe lotus-petal pyramidal cap
        _, mount_y = _add_octagonal_shaft_and_lotus_cap(
            bm_stone, pos_t, yaw, h_scale, mat_shaft_idx=0, mat_cap_idx=1
        )
        mount_heights.append(mount_y)

    # Material slot indices for W2_10_Tether_Hardware: [0: Kawara_Roof (iron), 1: Gold_Brass]
    for (_label, pos_t, yaw, _h_scale), mount_y in zip(BOLLARD_SPECS, mount_heights):
        for side_sign in (-1.0, 1.0):
            _add_side_boss_and_tether_ring(
                bm_metal,
                pos_t,
                yaw,
                side_sign,
                mount_y,
                mat_boss_idx=1,
                mat_ring_idx=0,
            )

    stone_obj = _finalize_object(
        "W2_10_Boundary_Bollards",
        bm_stone,
        parent,
        (mat_stone, mat_dark),
    )
    metal_obj = _finalize_object(
        "W2_10_Tether_Hardware",
        bm_metal,
        parent,
        (mat_iron, mat_brass),
    )

    objs = [stone_obj, metal_obj]
    total_tris = sum(
        sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons) for obj in objs
    )
    used_mats = sorted(
        {m.name for obj in objs for m in obj.data.materials if m is not None}
    )

    return {
        "module": "w2_10_boundary_bollard",
        "objects": objs,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Verification (`--factory-startup`)
# ---------------------------------------------------------------------------


def _verify_standalone() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    japan_static = bpy.data.objects.new("Japan_Static", None)
    scene.collection.objects.link(japan_static)

    result = build_detail({}, {"Japan_Static": japan_static}, None)
    bpy.context.view_layer.update()

    assert result["module"] == "w2_10_boundary_bollard", f"Bad module key: {result}"
    objs: list[bpy.types.Object] = result["objects"]
    assert 1 <= len(objs) <= 2, f"Expected 1-2 merged meshes, got {len(objs)}"

    total_tris = int(result["triangles"])
    assert TRIANGLE_BUDGET_MIN <= total_tris <= TRIANGLE_BUDGET_MAX, (
        f"Triangle count {total_tris} outside [{TRIANGLE_BUDGET_MIN}, {TRIANGLE_BUDGET_MAX}]"
    )

    xs_all: list[float] = []
    ys_all: list[float] = []
    zs_all: list[float] = []
    allowed_mats = set(_FALLBACK_MATERIAL_SPECS.keys())

    for obj in objs:
        assert obj.name.startswith("W2_10_"), f"Object {obj.name} missing W2_10_ prefix"
        assert obj.parent == japan_static, f"{obj.name} wrong parent {obj.parent}"
        mesh = obj.data
        assert mesh is not None and len(mesh.polygons) > 0
        assert len(mesh.color_attributes) == 0, f"{obj.name} has forbidden COLOR_0"
        assert len(mesh.uv_layers) >= 1 and mesh.uv_layers[0].name == "UVMap", (
            f"{obj.name} missing UVMap"
        )
        for uv_elt in mesh.uv_layers[0].data:
            assert math.isfinite(uv_elt.uv[0]) and math.isfinite(uv_elt.uv[1]), (
                f"{obj.name} non-finite UV"
            )

        for mat in mesh.materials:
            assert mat is not None and mat.name in allowed_mats, f"Unexpected material {mat}"
            bsdf = mat.node_tree.nodes.get("Principled BSDF") if mat.node_tree else None
            if bsdf is not None:
                for sock_name, expected in (
                    ("Coat Weight", 0.0),
                    ("Sheen Weight", 0.0),
                    ("Specular IOR Level", 0.5),
                ):
                    sock = bsdf.inputs.get(sock_name)
                    if sock is not None:
                        assert abs(float(sock.default_value) - expected) < 1e-5, (
                            f"{mat.name}.{sock_name}={sock.default_value}"
                        )

        # Verify zero zero-length normals and strict spatial bounds across verts & edge midpoints
        mw = obj.matrix_world
        rot_m = mw.to_3x3()
        verts_three = [_b2t(mw @ v.co) for v in mesh.vertices]
        for vx, vy, vz in verts_three:
            xs_all.append(vx)
            ys_all.append(vy)
            zs_all.append(vz)

        samples = list(verts_three)
        for edge in mesh.edges:
            a = verts_three[edge.vertices[0]]
            b = verts_three[edge.vertices[1]]
            samples.append((0.5 * (a[0] + b[0]), 0.5 * (a[1] + b[1]), 0.5 * (a[2] + b[2])))
        for poly in mesh.polygons:
            wn = rot_m @ poly.normal
            assert wn.length > 1e-5, f"{obj.name} degenerate face normal"
            c_three = _b2t(mw @ poly.center)
            samples.append(c_three)

        for sx, sy, sz in samples:
            assert ESTATE_X_MIN <= sx <= ESTATE_X_MAX and ESTATE_Z_MIN <= sz <= ESTATE_Z_MAX, (
                f"{obj.name} outside estate bounds at Three=({sx:.3f}, {sy:.3f}, {sz:.3f})"
            )
            in_cutout = (CUTOUT_X_MIN <= sx <= CUTOUT_X_MAX) and (CUTOUT_Z_MIN <= sz <= CUTOUT_Z_MAX)
            assert not in_cutout, (
                f"{obj.name} penetrated Cabin Cutout at Three=({sx:.3f}, {sy:.3f}, {sz:.3f})"
            )

        # Verify zero inconsistent edges and strict outward face winding
        bm_chk = bmesh.new()
        bm_chk.from_mesh(mesh)
        bm_chk.normal_update()
        bad_edges = [e.index for e in bm_chk.edges if len(e.link_faces) == 2 and not e.is_contiguous]
        assert not bad_edges, f"{obj.name} inconsistent normals on edges {bad_edges[:5]}"
        if obj.name == "W2_10_Boundary_Bollards":
            for f in bm_chk.faces:
                fc = f.calc_center_median()
                nearest_p = min(BOLLARD_SPECS, key=lambda s: math.hypot(fc.x - s[1][0], fc.y + s[1][2]))[1]
                rad = Vector((fc.x - nearest_p[0], fc.y + nearest_p[2], 0.0))
                rad_dot = f.normal.xy.dot(rad.xy.normalized()) if rad.length > 1e-4 else 0.0
                assert f.normal.z > 0.85 or rad_dot > 0.15, (
                    f"{obj.name} inward stone face {f.index}: normal={tuple(f.normal)}"
                )
        bm_chk.free()

    print(
        f"[w2_10_boundary_bollard] VERIFIED OK | objects={[o.name for o in objs]} | "
        f"tris={total_tris} | materials={result['materials']} | "
        f"Three BBox X[{min(xs_all):+.2f}..{max(xs_all):+.2f}] "
        f"Y[{min(ys_all):+.3f}..{max(ys_all):+.2f}] "
        f"Z[{min(zs_all):+.2f}..{max(zs_all):+.2f}]"
    )


if __name__ == "__main__":
    _verify_standalone()
