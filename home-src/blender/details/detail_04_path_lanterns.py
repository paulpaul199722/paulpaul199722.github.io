"""Blender 5.3 Kyoto Path Yukimi-doro Stone Lanterns, Kutsunugi-ishi Curbs & Drainage Edging.

Sculpts low-altitude architectural granite details strictly outside the central Nordic Cabin
cutout (`|X| > 8.2` or `|Z| > 7.7` in canonical Three.js space) and clear of all existing
landmarks, stepping stones, boulders, trees, and path lanterns:

1. Five low 3-legged Kyoto `Yukimi-doro` snow-viewing granite lanterns (`Detail_04_Yukimi_Lanterns`)
   with curved splayed legs, hexagonal `chudai` platforms, 6-mullion faceted hexagonal fireboxes,
   and broad curved hexagonal `kasa` umbrella roofs crowned by `hoju` finials (`Mat_JP_Granite_Stone`,
   `Mat_JP_Granite_Dark`), each housing a warm glowing faceted hexagonal inner core
   (`Emissive_Detail_04_Yukimi_0..4` parented to `Japan_Emissive` using `Mat_JP_Detail_Emissive`):
     - `0`: Koi Pond West Shore `(8.90, 0.0, 8.55)`
     - `1`: South Torii Flank `(-5.85, 0.0, 10.30)`
     - `2`: Bamboo Grove Entrance `(-12.85, 0.0, 6.75)`
     - `3`: Tea Path Bend `(7.45, 0.0, 10.85)`
     - `4`: Onsen Approach `(-7.35, 0.0, -11.45)`

2. Four carved granite threshold curb stones (`kutsunugi-ishi`, `Detail_04_Kutsunugi_Curbs`)
   framing the South Torii and South-East Vending courtyard path transitions.

3. Shallow carved stone garden drainage edging channel (`Detail_04_Drainage_Edging`) along
   the South Courtyard path transition between the Torii and Vending thresholds.

Coordinate convention:
    Canonical Three.js (+X right, +Y up, +Z front) -> Blender (+X right, -Z front, +Y up):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list:
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Sequence

import bmesh
import bpy
from mathutils import Matrix, Vector


# ---------------------------------------------------------------------------
# Canonical Placement Data (Three.js +X right, +Y up, +Z front)
# ---------------------------------------------------------------------------

CUTOUT_GUARD_X = 8.20
CUTOUT_GUARD_Z = 7.70
GRANITE_UV_SCALE = 0.70

# 5 low Kyoto Yukimi-doro focal bend positions: (label, (x, y, z), yaw_rad)
YUKIMI_PLACEMENTS: tuple[tuple[str, tuple[float, float, float], float], ...] = (
    ("KoiWest", (8.90, 0.0, 8.55), 0.38),
    ("ToriiFlank", (-5.85, 0.0, 10.30), 0.72),
    ("BambooGate", (-12.85, 0.0, 6.75), 1.05),
    ("TeaBend", (7.45, 0.0, 10.85), -0.45),
    ("OnsenApproach", (-7.35, 0.0, -11.45), 0.90),
)

# 4 dressed granite kutsunugi-ishi threshold curb stones: (x0, x1, z0, z1, height)
KUTSUNUGI_CURBS: tuple[tuple[float, float, float, float, float], ...] = (
    # South -> Torii threshold cheeks
    (-5.58, -5.23, 7.80, 8.56, 0.068),
    (-3.17, -2.82, 7.80, 8.56, 0.068),
    # South-East -> Vending threshold cheeks
    (2.08, 2.42, 7.80, 8.56, 0.068),
    (4.38, 4.72, 7.80, 8.56, 0.068),
)

# Shallow stone garden drainage edging channel: (x0, x1, z0, z1, run_axis)
DRAINAGE_CHANNELS: tuple[tuple[float, float, float, float, str], ...] = (
    # South courtyard path transition (between Torii & Vending thresholds)
    (-2.60, 1.85, 7.86, 8.22, "x"),
)

# Fallback UV rect for washi_chochin tile in Japan_Detail_Atlas.png (if JSON absent standalone)
_DEFAULT_WASHI_TILE_UV = (0.505859375, 0.005859375, 0.994140625, 0.494140625)


# ---------------------------------------------------------------------------
# Coordinate & Material Helpers
# ---------------------------------------------------------------------------


def _t2b(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_str: str) -> tuple[float, float, float, float]:
    s = hex_str.strip().lstrip("#")
    return (
        _srgb_to_linear(int(s[0:2], 16) / 255.0),
        _srgb_to_linear(int(s[2:4], 16) / 255.0),
        _srgb_to_linear(int(s[4:6], 16) / 255.0),
        1.0,
    )


def _ensure_group(groups: dict[str, bpy.types.Object], name: str) -> bpy.types.Object:
    obj = groups.get(name) or bpy.data.objects.get(name)
    if obj is None:
        obj = bpy.data.objects.new(name, None)
        obj.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(obj)
    groups[name] = obj
    return obj


def _make_lean_fallback_mat(
    name: str,
    hex_color: str,
    *,
    roughness: float,
    metallic: float = 0.0,
    emission_hex: str | None = None,
    emission_strength: float = 0.0,
) -> bpy.types.Material:
    """Create a lean Principled BSDF fallback (Coat=0, Sheen=0, Specular IOR=0.5)."""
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

    rgba = _hex_to_linear_rgba(hex_color)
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

    if emission_hex is not None and emission_strength > 0.0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = _hex_to_linear_rgba(emission_hex)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = float(emission_strength)

    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


def _resolve_materials(mats: dict | None) -> dict[str, bpy.types.Material]:
    """Reuse canonical sanctuary materials with lean Principled BSDF fallbacks."""
    passed = mats if isinstance(mats, dict) else {}

    def _get_or_create(
        name: str,
        aliases: Sequence[str],
        hex_color: str,
        roughness: float,
        metallic: float = 0.0,
        emission_hex: str | None = None,
        emission_strength: float = 0.0,
    ) -> bpy.types.Material:
        if passed.get(name) is not None:
            return passed[name]
        existing = bpy.data.materials.get(name)
        if existing is not None:
            return existing
        for key in aliases:
            cand = passed.get(key)
            if cand is not None:
                return cand
        return _make_lean_fallback_mat(
            name,
            hex_color,
            roughness=roughness,
            metallic=metallic,
            emission_hex=emission_hex,
            emission_strength=emission_strength,
        )

    return {
        "granite_stone": _get_or_create(
            "Mat_JP_Granite_Stone",
            ("granite_stone", "stone_mossy"),
            "#6b706a",
            roughness=0.78,
            metallic=0.02,
        ),
        "granite_dark": _get_or_create(
            "Mat_JP_Granite_Dark",
            ("granite_dark", "basalt_dark"),
            "#3d4247",
            roughness=0.78,
            metallic=0.02,
        ),
        "detail_emissive": _get_or_create(
            "Mat_JP_Detail_Emissive",
            ("detail_emissive",),
            "#f5deb0",
            roughness=0.28,
            metallic=0.0,
            emission_hex="#ffb65c",
            emission_strength=2.4,
        ),
    }


def _load_washi_uv_band() -> tuple[float, float, float, float]:
    """Return clean warm-ivory ribbed washi strip UV rect inside `washi_chochin` tile."""
    uv_rect = _DEFAULT_WASHI_TILE_UV
    atlas_json = Path(__file__).resolve().parent.parent / "textures" / "japan_atlas_uv.json"
    if atlas_json.exists():
        try:
            data = json.loads(atlas_json.read_text(encoding="utf-8"))
            tile = data.get("tiles", {}).get("washi_chochin", {}).get("uv")
            if isinstance(tile, list) and len(tile) == 4:
                uv_rect = (float(tile[0]), float(tile[1]), float(tile[2]), float(tile[3]))
        except (OSError, ValueError, TypeError):
            pass
    u0, v0, u1, v1 = uv_rect
    du, dv = u1 - u0, v1 - v0
    # Upper warm glowing horizontal-ribbed paper band of Q4 (strictly clear of dark ink crests)
    return (u0 + 0.08 * du, v0 + 0.78 * dv, u0 + 0.92 * du, v0 + 0.96 * dv)


# ---------------------------------------------------------------------------
# Lean Sculpted BMesh Geometry Builders
# ---------------------------------------------------------------------------


def _add_hex_frustum(
    bm: bmesh.types.BMesh,
    center_t: tuple[float, float, float],
    rings_ry: Sequence[tuple[float, float]],
    *,
    sides: int = 6,
    yaw: float = 0.0,
    mat_idx: int = 0,
    cap_bottom: bool = True,
    cap_top: bool = True,
    apex_top_y: float | None = None,
    apex_mat_idx: int | None = None,
) -> None:
    """Build a watertight faceted polygonal prism/lathe around Three.js +Y with optional apex spire."""
    cx, cy, cz = center_t
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, ly in rings_ry:
        ring: list[bmesh.types.BMVert] = []
        for s in range(sides):
            ang = yaw + math.tau * s / sides
            ring.append(bm.verts.new(_t2b(cx + math.cos(ang) * rad, cy + ly, cz + math.sin(ang) * rad)))
        rings.append(ring)

    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(sides):
            sn = (s + 1) % sides
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s])).material_index = mat_idx

    if cap_bottom and rings:
        bm.faces.new(tuple(reversed(rings[0]))).material_index = mat_idx

    if apex_top_y is not None and rings:
        tip = bm.verts.new(_t2b(cx, cy + apex_top_y, cz))
        top_mat = mat_idx if apex_mat_idx is None else apex_mat_idx
        top_ring = rings[-1]
        for s in range(sides):
            sn = (s + 1) % sides
            bm.faces.new((top_ring[s], top_ring[sn], tip)).material_index = top_mat
    elif cap_top and rings:
        bm.faces.new(tuple(rings[-1])).material_index = mat_idx


def _add_curved_leg_3sided(
    bm: bmesh.types.BMesh,
    base_t: tuple[float, float, float],
    ang: float,
    mat_idx: int,
) -> None:
    """Sculpt one 2-segment arched 3-sided granite leg grounded cleanly at Three.js Y=0.0."""
    bx, by, bz = base_t
    ca, sa = math.cos(ang), math.sin(ang)
    # Foot grounded flat at Y=0.000, arched outward knee, tucked into chudai underside at Y=0.275
    stations = (
        (0.235, 0.000, 0.044),
        (0.215, 0.145, 0.040),
        (0.125, 0.275, 0.044),
    )
    rings: list[list[bmesh.types.BMVert]] = []
    for r_dist, ly, r_leg in stations:
        lx = bx + ca * r_dist
        lz = bz + sa * r_dist
        ring: list[bmesh.types.BMVert] = []
        for s in range(3):
            # Orient one flat stone facet outward along `ang`
            a = ang + math.pi + math.tau * s / 3.0
            ring.append(bm.verts.new(_t2b(lx + math.cos(a) * r_leg, by + ly, lz + math.sin(a) * r_leg)))
        rings.append(ring)

    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(3):
            sn = (s + 1) % 3
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s])).material_index = mat_idx
    bm.faces.new(tuple(reversed(rings[0]))).material_index = mat_idx
    bm.faces.new(tuple(rings[-1])).material_index = mat_idx


def _add_yukimi_doro(
    bm: bmesh.types.BMesh,
    base_t: tuple[float, float, float],
    yaw: float,
    *,
    stone_idx: int = 0,
    dark_idx: int = 1,
) -> None:
    """Sculpt a low 3-legged curved-roof Kyoto Yukimi-doro (144 tris, watertight, grounded at Y=0.0)."""
    bx, by, bz = base_t

    # 1. Three splayed curved dark-granite legs (`ashi`, 3 * 14 = 42 tris)
    for leg_i in range(3):
        _add_curved_leg_3sided(bm, base_t, yaw + leg_i * (math.tau / 3.0), mat_idx=dark_idx)

    # 2. Hexagonal flared pedestal platform (`chudai`, 20 tris)
    hex_yaw = yaw + math.pi / 6.0
    _add_hex_frustum(
        bm,
        base_t,
        ((0.155, 0.255), (0.245, 0.315)),
        sides=6,
        yaw=hex_yaw,
        mat_idx=stone_idx,
        cap_bottom=True,
        cap_top=True,
    )

    # 3. Faceted hexagonal firebox mullions (`hibukuro`: 6 closed 3-sided struts = 48 tris)
    for m_i in range(6):
        ang = hex_yaw + m_i * (math.tau / 6.0)
        mx = bx + math.cos(ang) * 0.175
        mz = bz + math.sin(ang) * 0.175
        _add_hex_frustum(
            bm,
            (mx, by, mz),
            ((0.023, 0.312), (0.021, 0.496)),
            sides=3,
            yaw=ang,
            mat_idx=stone_idx,
            cap_bottom=True,
            cap_top=True,
        )

    # 4. Wide curved hexagonal snow-viewing roof (`kasa`) + dark granite `hoju` spire (34 tris)
    _add_hex_frustum(
        bm,
        base_t,
        ((0.315, 0.492), (0.165, 0.576), (0.056, 0.626)),
        sides=6,
        yaw=hex_yaw,
        mat_idx=stone_idx,
        cap_bottom=True,
        cap_top=False,
        apex_top_y=0.715,
        apex_mat_idx=dark_idx,
    )


def _add_dressed_curb_stone(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    z0: float,
    z1: float,
    height: float,
    *,
    mat_idx: int = 1,
    chamfer: float = 0.024,
) -> None:
    """Append a 12-tri tapered chiseled granite kutsunugi-ishi curb block grounded at Y=0.0."""
    ch_x = min(chamfer, 0.25 * (x1 - x0))
    ch_z = min(chamfer, 0.25 * (z1 - z0))
    b_pts = ((x0, 0.0, z1), (x1, 0.0, z1), (x1, 0.0, z0), (x0, 0.0, z0))
    t_pts = (
        (x0 + ch_x, height, z1 - ch_z),
        (x1 - ch_x, height, z1 - ch_z),
        (x1 - ch_x, height, z0 + ch_z),
        (x0 + ch_x, height, z0 + ch_z),
    )
    bv = [bm.verts.new(_t2b(*p)) for p in b_pts]
    tv = [bm.verts.new(_t2b(*p)) for p in t_pts]
    for k in range(4):
        kn = (k + 1) % 4
        bm.faces.new((bv[k], bv[kn], tv[kn], tv[k])).material_index = mat_idx
    bm.faces.new(tuple(tv)).material_index = mat_idx
    bm.faces.new(tuple(reversed(bv))).material_index = mat_idx


def _add_drainage_channel(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    z0: float,
    z1: float,
    run_axis: str,
    *,
    curb_mat_idx: int = 0,
    bed_mat_idx: int = 1,
) -> None:
    """Append a 16-tri watertight shallow V-trough stone garden drainage edging grounded at Y=0.0."""
    # 5-point closed cross-section: outer curb lips 0.048m, recessed V-bed 0.014m
    width = (z1 - z0) if run_axis == "x" else (x1 - x0)
    prof = (
        (0.0, 0.0),
        (0.0, 0.048),
        (0.5 * width, 0.014),
        (width, 0.048),
        (width, 0.0),
    )
    seg_mats = (curb_mat_idx, bed_mat_idx, bed_mat_idx, curb_mat_idx, bed_mat_idx)

    if run_axis == "x":
        r0 = [bm.verts.new(_t2b(x0, py, z0 + u)) for u, py in prof]
        r1 = [bm.verts.new(_t2b(x1, py, z0 + u)) for u, py in prof]
    else:
        r0 = [bm.verts.new(_t2b(x0 + u, py, z0)) for u, py in prof]
        r1 = [bm.verts.new(_t2b(x0 + u, py, z1)) for u, py in prof]

    n = len(prof)
    for k in range(n):
        kn = (k + 1) % n
        bm.faces.new((r0[k], r0[kn], r1[kn], r1[k])).material_index = seg_mats[k]

    # Split each concave 5-gon end cap into 3 convex triangles (0-1-2, 0-2-4, 2-3-4)
    for end_ring, flip in ((r0, True), (r1, False)):
        tris = (
            (end_ring[0], end_ring[1], end_ring[2]),
            (end_ring[0], end_ring[2], end_ring[4]),
            (end_ring[2], end_ring[3], end_ring[4]),
        )
        for tri in tris:
            bm.faces.new(tuple(reversed(tri)) if flip else tri).material_index = curb_mat_idx


def _finalize_stone_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent_empty: bpy.types.Object,
) -> bpy.types.Object:
    """Recalculate outward normals, assign metric UV0, keep manifold topology, and parent cleanly."""
    if len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))

    # Apply metric box UVs proportional to meters (0.70 matches Mat_JP_Granite_Stone/Dark)
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            co = loop.vert.co
            if nz >= nx and nz >= ny:
                loop[uv_layer].uv = (co.x * GRANITE_UV_SCALE, co.y * GRANITE_UV_SCALE)
            elif nx >= ny:
                loop[uv_layer].uv = (co.y * GRANITE_UV_SCALE, co.z * GRANITE_UV_SCALE)
            else:
                loop[uv_layer].uv = (co.x * GRANITE_UV_SCALE, co.z * GRANITE_UV_SCALE)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)
    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[0])
    if len(mesh.polygons) > 0:
        # Faceted stonework: flat per-face normals keep hexagonal & chiseled edges razor-crisp
        mesh.polygons.foreach_set("use_smooth", [False] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent_empty
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


def _build_emissive_yukimi_core(
    name: str,
    world_pos_t: tuple[float, float, float],
    yaw: float,
    washi_uv: tuple[float, float, float, float],
    mat: bpy.types.Material,
    parent_empty: bpy.types.Object,
) -> bpy.types.Object:
    """Create a 12-tri faceted hexagonal glowing core mapped to warm ribbed washi paper."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    u0, v0, u1, v1 = washi_uv
    v_mid = 0.5 * (v0 + v1)

    sides = 6
    hex_yaw = yaw + math.pi / 6.0
    r_waist = 0.112
    h_half = 0.082

    waist = [
        bm.verts.new(_t2b(math.cos(hex_yaw + math.tau * s / sides) * r_waist, 0.0, math.sin(hex_yaw + math.tau * s / sides) * r_waist))
        for s in range(sides)
    ]
    v_top = bm.verts.new(_t2b(0.0, h_half, 0.0))
    v_bot = bm.verts.new(_t2b(0.0, -h_half, 0.0))

    for s in range(sides):
        sn = (s + 1) % sides
        ua = u0 + (s / sides) * (u1 - u0)
        ub = u0 + ((s + 1) / sides) * (u1 - u0)
        u_tip = 0.5 * (ua + ub)

        f_up = bm.faces.new((waist[s], waist[sn], v_top))
        f_up.material_index = 0
        for lp, uv_pt in zip(f_up.loops, ((ua, v_mid), (ub, v_mid), (u_tip, v1))):
            lp[uv_layer].uv = uv_pt

        f_dn = bm.faces.new((waist[sn], waist[s], v_bot))
        f_dn.material_index = 0
        for lp, uv_pt in zip(f_dn.loops, ((ub, v_mid), (ua, v_mid), (u_tip, v0))):
            lp[uv_layer].uv = uv_pt

    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[0])
    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [False] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = _t2b(*world_pos_t)
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent_empty
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict | None,
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material] | None = None,
) -> list[bpy.types.Object]:
    """Build 5 low Kyoto Yukimi-doro lanterns, kutsunugi-ishi curbs, and shallow drainage edging."""
    del layout
    static_grp = _ensure_group(groups, "Japan_Static")
    emissive_grp = _ensure_group(groups, "Japan_Emissive")
    resolved_mats = _resolve_materials(mats)

    stone_mat = resolved_mats["granite_stone"]
    dark_mat = resolved_mats["granite_dark"]
    em_mat = resolved_mats["detail_emissive"]
    washi_uv = _load_washi_uv_band()

    created: list[bpy.types.Object] = []

    # 1. Five sculptural Kyoto Yukimi-doro granite lanterns + 5 inner glowing cores
    bm_lanterns = bmesh.new()
    for idx, (_label, pos_t, yaw) in enumerate(YUKIMI_PLACEMENTS):
        _add_yukimi_doro(bm_lanterns, pos_t, yaw, stone_idx=0, dark_idx=1)
        core_pos = (pos_t[0], pos_t[1] + 0.402, pos_t[2])
        created.append(
            _build_emissive_yukimi_core(
                f"Emissive_Detail_04_Yukimi_{idx}",
                core_pos,
                yaw,
                washi_uv,
                em_mat,
                emissive_grp,
            )
        )

    created.append(
        _finalize_stone_mesh(
            bm_lanterns,
            "Detail_04_Yukimi_Lanterns",
            [stone_mat, dark_mat],
            static_grp,
        )
    )

    # 2. Four carved granite threshold curb stones (kutsunugi-ishi)
    bm_curbs = bmesh.new()
    for x0, x1, z0, z1, h in KUTSUNUGI_CURBS:
        _add_dressed_curb_stone(bm_curbs, x0, x1, z0, z1, h, mat_idx=0)
    created.append(
        _finalize_stone_mesh(
            bm_curbs,
            "Detail_04_Kutsunugi_Curbs",
            [dark_mat],
            static_grp,
        )
    )

    # 3. Shallow stone garden drainage edging channel
    bm_drain = bmesh.new()
    for x0, x1, z0, z1, axis in DRAINAGE_CHANNELS:
        _add_drainage_channel(bm_drain, x0, x1, z0, z1, axis, curb_mat_idx=0, bed_mat_idx=1)
    created.append(
        _finalize_stone_mesh(
            bm_drain,
            "Detail_04_Drainage_Edging",
            [stone_mat, dark_mat],
            static_grp,
        )
    )

    return created


# ---------------------------------------------------------------------------
# Standalone Smoke Verification
# ---------------------------------------------------------------------------


def _mesh_tri_count(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _run_standalone_verification() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    for gname in ("Japan_Static", "Japan_Emissive"):
        emp = bpy.data.objects.new(gname, None)
        emp.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    objs = build_detail(None, groups)
    bpy.context.view_layer.update()

    total_tris = 0
    world_pts: list[Vector] = []

    for obj in objs:
        assert obj.type == "MESH" and obj.data is not None
        tris = _mesh_tri_count(obj)
        total_tris += tris
        assert len(obj.data.uv_layers) >= 1, f"{obj.name} missing UVMap"
        assert len(obj.data.color_attributes) == 0, f"{obj.name} must not carry COLOR_0"

        bm_chk = bmesh.new()
        bm_chk.from_mesh(obj.data)
        non_manifold = sum(1 for e in bm_chk.edges if not e.is_manifold)
        volume = bm_chk.calc_volume(signed=True)
        bm_chk.free()
        assert non_manifold == 0, f"{obj.name} has {non_manifold} non-manifold edges"
        assert volume > 0.0, f"{obj.name} has inverted normals (signed volume={volume:.6f})"

        mw = obj.matrix_world
        for v in obj.data.vertices:
            wp = mw @ v.co
            world_pts.append(wp)
            tx, tz = wp.x, -wp.y
            assert abs(tx) > CUTOUT_GUARD_X or abs(tz) > CUTOUT_GUARD_Z, (
                f"{obj.name} vertex inside Cabin Cutout at Three.js ({tx:.3f}, {wp.z:.3f}, {tz:.3f})"
            )

        if obj.name.startswith("Emissive_Detail_04_"):
            assert obj.parent == groups["Japan_Emissive"], f"{obj.name} wrong parent"
            assert obj.data.materials[0].name == "Mat_JP_Detail_Emissive"
        else:
            assert obj.name.startswith("Detail_04_"), f"Unexpected name {obj.name}"
            assert obj.parent == groups["Japan_Static"], f"{obj.name} wrong parent"

    for mat in bpy.data.materials:
        if mat.node_tree is None:
            continue
        for node in mat.node_tree.nodes:
            if node.type == "BSDF_PRINCIPLED":
                assert abs(node.inputs["Coat Weight"].default_value) < 1e-5
                assert abs(node.inputs["Sheen Weight"].default_value) < 1e-5
                assert abs(node.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5

    assert 500 <= total_tris <= 850, f"Total tris {total_tris} outside [500, 850]"

    bx_min = min(p.x for p in world_pts)
    bx_max = max(p.x for p in world_pts)
    by_min = min(p.y for p in world_pts)
    by_max = max(p.y for p in world_pts)
    bz_min = min(p.z for p in world_pts)
    bz_max = max(p.z for p in world_pts)
    assert abs(bz_min) < 1e-4, f"Expected grounded at Z=0, got min_z={bz_min:.5f}"

    print(f"[detail_04_path_lanterns] VERIFIED OK | objects={len(objs)} | total_tris={total_tris}")
    for o in objs:
        print(f"  - {o.name:32s}: {_mesh_tri_count(o):4d} tris (parent={o.parent.name})")
    print(f"  - Blender BBox : X[{bx_min:.3f}, {bx_max:.3f}] Y[{by_min:.3f}, {by_max:.3f}] Z[{bz_min:.3f}, {bz_max:.3f}]")
    print(f"  - Three.js BBox: X[{bx_min:.3f}, {bx_max:.3f}] Y[{bz_min:.3f}, {bz_max:.3f}] Z[{-by_max:.3f}, {-by_min:.3f}]")
    for label, pos, _yaw in YUKIMI_PLACEMENTS:
        print(f"  - Yukimi {label:14s}: Three.js ({pos[0]:.2f}, {pos[1]:.2f}, {pos[2]:.2f})")


if __name__ == "__main__":
    _run_standalone_verification()
