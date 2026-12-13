#!/usr/bin/env python3
"""Wave 2 Detail 06: Kyoto Koi Pond Submerged Mossy Bedrock Ledges & River Pebble Bed.

Sculpts fine underwater riverbed topography seated solidly on the Koi Pond basin floor
(`center=[11.8, -0.22, 4.9]`, `basinFloorY=-0.55m`, `waterY=-0.16m`) so realistic
stone terraces and multi-toned Kyoto river cobbles read clearly through the translucent
pond water while maintaining strict clearance below all 5 swimming `Koi_Fish_0..4`
(`Y=-0.22..-0.25m`, lowest fin/belly `-0.318m`) and water surface (`-0.16m`):

1. `W2_06_Submerged_Ledges` (3 terraced stratified bedrock ledges, 216 tris):
   Three 3-tier stepped flat granite, dark basalt, and mossy cap bedrock strata
   placed in the open sunlit North, NW Bridge-Side, and South-West pond coves,
   grounded solidly below the basin floor curve (`Y <= -0.56m`) with top plateaus
   strictly `<= -0.35m` (`<= -0.34m`).
2. `W2_06_River_Cobbles` (32 beveled smooth river cobbles & accent pebbles, 404 tris):
   A curated scatter of 10 octagonal-silhouette staggered river cobbles and 22 smooth
   ovoid river pebbles in pale weathered granite (`Mat_JP_Granite_Stone`), dark
   volcanic basalt (`Mat_JP_Granite_Dark`), mossy river stone (`Mat_JP_Moss_Ground`),
   warm river-ochre (`Mat_JP_Cedar_Timber`), and subtle Kyoto Kamo-gawa jasper accents
   (`Mat_JP_Vermilion_Lacquer`), nestled cleanly across the pond bed and rock steps.

Coordinate contract:
  Canonical Three.js (+X right, +Y up, +Z front) -> Blender (+X right, +Y back/-Z, +Z up):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict:
"""

from __future__ import annotations

import math
from typing import Any, Dict, List, Optional, Sequence, Tuple

import bmesh
import bpy
from mathutils import Matrix, Vector


# ---------------------------------------------------------------------------
# Canonical Koi Pond & Sanctuary Spatial Constants (Three.js +Y up)
# ---------------------------------------------------------------------------

MODULE_NAME = "w2_06_pond_pebble_bed"

DEFAULT_POND_WATER_Y = -0.16
DEFAULT_POND_FLOOR_Y = -0.55
POND_CENTER_X = 12.1
POND_CENTER_Z = 4.8
POND_X_MIN, POND_X_MAX = 8.8, 15.4
POND_Z_MIN, POND_Z_MAX = 1.0, 8.6

# Strict underwater vertical ceiling: zero collision with Koi_Fish_0..4 or water surface
MAX_SUBMERGED_TOP_Y = -0.34

# Central Nordic Cabin exclusion zone & outer estate sanctuary perimeter
CABIN_CUTOUT_XZ = (-8.15, 8.15, -7.65, 7.65)
ESTATE_BOUNDS_XZ = (-17.4, 17.4, -16.4, 16.4)

# Allowed Mat_JP_* fallback specs (Principled BSDF: Coat=0.0, Sheen=0.0, Specular IOR=0.5, NO COLOR_0)
_MATERIAL_SPECS: Dict[str, Tuple[str, float, float]] = {
    "Mat_JP_Granite_Stone": ("#7a7e78", 0.78, 0.02),
    "Mat_JP_Granite_Dark": ("#3a3e44", 0.78, 0.02),
    "Mat_JP_Moss_Ground": ("#456e38", 0.90, 0.00),
    "Mat_JP_Cedar_Timber": ("#b88a58", 0.66, 0.00),
    "Mat_JP_Vermilion_Lacquer": ("#b82e1f", 0.40, 0.04),
}

_MATERIAL_ALIASES: Dict[str, Tuple[str, ...]] = {
    "Mat_JP_Granite_Stone": ("granite_stone", "stone_mossy"),
    "Mat_JP_Granite_Dark": ("granite_dark", "basalt_dark"),
    "Mat_JP_Moss_Ground": ("moss_ground",),
    "Mat_JP_Cedar_Timber": ("cedar_timber", "hinoki", "hinoki_warm"),
    "Mat_JP_Vermilion_Lacquer": ("vermilion_lacquer", "vermilion"),
}

_METRIC_UV_SCALE: Dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Vermilion_Lacquer": 0.65,
}


# ---------------------------------------------------------------------------
# Coordinate, Basin Floor Evaluation & Material Helpers
# ---------------------------------------------------------------------------

def _t2b(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender Vector (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_str: str, alpha: float = 1.0) -> Tuple[float, float, float, float]:
    s = hex_str.strip().lstrip("#")
    r = int(s[0:2], 16) / 255.0
    g = int(s[2:4], 16) / 255.0
    b = int(s[4:6], 16) / 255.0
    return (_srgb_to_linear(r), _srgb_to_linear(g), _srgb_to_linear(b), float(alpha))


def _eval_pond_shore_pt(theta: float, scale: float = 1.0) -> Tuple[float, float]:
    """Mirror exact Koi Pond organic shore contour from build_japan_terrain.py."""
    rx, rz = 3.22 * scale, 3.72 * scale
    wobble = 1.0 + 0.065 * math.sin(theta * 3.0 + 0.4) + 0.045 * math.cos(theta * 2.0 - 0.7)
    x = max(POND_X_MIN, min(POND_X_MAX, POND_CENTER_X + math.cos(theta) * rx * wobble))
    z = max(POND_Z_MIN, min(POND_Z_MAX, POND_CENTER_Z + math.sin(theta) * rz * wobble))
    return (x, z)


def _eval_basin_floor_y(x: float, z: float, floor_y: float = DEFAULT_POND_FLOOR_Y) -> float:
    """Evaluate exact Koi Pond basin floor/shelf Three.js Y elevation at (x, z)."""
    dx = x - POND_CENTER_X
    dz = z - POND_CENTER_Z
    r_pt = math.hypot(dx, dz)
    if r_pt < 1e-6:
        return floor_y - 0.02

    th = math.atan2(dz, dx)
    ux, uz = _eval_pond_shore_pt(th, scale=1.0)
    r_unit = max(math.hypot(ux - POND_CENTER_X, uz - POND_CENTER_Z), 1e-6)
    s = r_pt / r_unit

    if s <= 0.68:
        t = s / 0.68
        return (floor_y - 0.02) + 0.02 * t
    if s <= 0.86:
        t = (s - 0.68) / 0.18
        return floor_y + (-0.26 - floor_y) * t
    if s <= 0.98:
        t = (s - 0.86) / 0.12
        return -0.26 + (0.025 - (-0.26)) * t
    return 0.025


def _footprint_min_floor_y(
    cx: float,
    cz: float,
    rx: float,
    rz: float,
    floor_y: float = DEFAULT_POND_FLOOR_Y,
) -> float:
    """Return lowest basin floor elevation across center and 8 perimeter sample points."""
    min_y = _eval_basin_floor_y(cx, cz, floor_y)
    for k in range(8):
        ang = math.tau * k / 8.0
        sx = cx + math.cos(ang) * rx
        sz = cz + math.sin(ang) * rz
        min_y = min(min_y, _eval_basin_floor_y(sx, sz, floor_y))
    return min_y


def _resolve_pond_heights(layout: Optional[Dict[str, Any]]) -> Tuple[float, float]:
    """Read canonical Koi pond waterY and basinFloorY from layout dict with safe fallback."""
    water_y = DEFAULT_POND_WATER_Y
    floor_y = DEFAULT_POND_FLOOR_Y
    if isinstance(layout, dict):
        wf = layout.get("waterFeatures")
        if isinstance(wf, dict):
            kp = wf.get("koiPond")
            if isinstance(kp, dict):
                if kp.get("waterY") is not None:
                    water_y = float(kp["waterY"])
                if kp.get("basinFloorY") is not None:
                    floor_y = float(kp["basinFloorY"])
    return water_y, floor_y


def _get_or_create_material(
    name: str,
    mats: Optional[Dict[str, Any]] = None,
) -> bpy.types.Material:
    """Reuse existing Mat_JP_* material or create lean Principled BSDF fallback."""
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    if isinstance(mats, dict):
        candidate = mats.get(name)
        if isinstance(candidate, bpy.types.Material):
            return candidate
        for alias in _MATERIAL_ALIASES.get(name, ()):
            alias_mat = mats.get(alias)
            if isinstance(alias_mat, bpy.types.Material):
                return alias_mat

    color_hex, roughness, metallic = _MATERIAL_SPECS[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = True
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (320, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (20, 0)
    rgba = _hex_to_linear_rgba(color_hex, 1.0)
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = float(metallic)

    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.0
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.5

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


def _ensure_metric_uv(mesh: bpy.types.Mesh, default_scale: float = 0.70) -> None:
    """Write metric triplanar UV0 (`UVMap`) proportional to meters."""
    uv_layer = mesh.uv_layers.get("UVMap")
    if uv_layer is None:
        uv_layer = mesh.uv_layers.new(name="UVMap")

    mat_scales = [
        _METRIC_UV_SCALE.get(m.name if m is not None else "", default_scale)
        for m in mesh.materials
    ]
    verts = mesh.vertices
    for poly in mesh.polygons:
        mi = poly.material_index
        sc = mat_scales[mi] if 0 <= mi < len(mat_scales) else default_scale
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for li in poly.loop_indices:
            co = verts[mesh.loops[li].vertex_index].co
            if nz >= nx and nz >= ny:
                u, v = co.x * sc, co.y * sc
            elif nx >= ny:
                u, v = co.y * sc, co.z * sc
            else:
                u, v = co.x * sc, co.z * sc
            uv_layer.data[li].uv = (u, v)


def _signed_volume_faces(faces: Sequence[bmesh.types.BMFace]) -> float:
    vol = 0.0
    for f in faces:
        vs = [v.co for v in f.verts]
        if len(vs) < 3:
            continue
        v0 = vs[0]
        for i in range(1, len(vs) - 1):
            vol += v0.dot(vs[i].cross(vs[i + 1])) / 6.0
    return vol


def _finalize_shell_normals(bm: bmesh.types.BMesh, faces: Sequence[bmesh.types.BMFace]) -> None:
    """Recalculate outward normals and guarantee positive signed volume for a closed shell."""
    bmesh.ops.recalc_face_normals(bm, faces=list(faces))
    bm.normal_update()
    if _signed_volume_faces(faces) < 0.0:
        bmesh.ops.reverse_faces(bm, faces=list(faces))
        bm.normal_update()


def _finalize_detail_mesh(
    name: str,
    bm: bmesh.types.BMesh,
    parent_empty: bpy.types.Object,
    materials: Sequence[bpy.types.Material],
    smooth: bool = True,
) -> bpy.types.Object:
    """Convert BMesh to Blender Object under `parent_empty` with metric UVMap and zero COLOR_0."""
    existing_obj = bpy.data.objects.get(name)
    if existing_obj is not None:
        bpy.data.objects.remove(existing_obj, do_unlink=True)
    existing_mesh = bpy.data.meshes.get(name)
    if existing_mesh is not None and existing_mesh.users == 0:
        bpy.data.meshes.remove(existing_mesh)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])

    for mat in materials:
        mesh.materials.append(mat)

    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [bool(smooth)] * len(mesh.polygons))
        _ensure_metric_uv(mesh)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    col = bpy.context.scene.collection
    if obj.name not in col.objects:
        col.objects.link(obj)
    obj.parent = parent_empty
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# 1. Terraced Submerged Mossy Bedrock Ledges (`W2_06_Submerged_Ledges`)
# ---------------------------------------------------------------------------

def _add_stratified_slab(
    bm: bmesh.types.BMesh,
    cx: float,
    cz: float,
    rx: float,
    rz: float,
    y_bot: float,
    y_top: float,
    yaw: float,
    seed: int,
    mat_idx: int,
    sides: int = 6,
    has_chamfer: bool = True,
    shoulder_scale: float = 0.94,
    top_scale: float = 0.85,
    chamfer_drop: float = 0.018,
) -> None:
    """Append a closed watertight beveled Kyoto bedrock slab (`32` / `20` tris)."""
    y_top_clamped = min(y_top, MAX_SUBMERGED_TOP_Y - 0.010)
    ca, sa = math.cos(yaw), math.sin(yaw)

    def make_ring(rad_mul: float, y_base: float, undulate_amp: float) -> List[bmesh.types.BMVert]:
        ring: List[bmesh.types.BMVert] = []
        for k in range(sides):
            ang = math.tau * k / float(sides)
            cleave = (
                1.0
                + 0.075 * math.sin(ang * 2.0 + seed * 1.17)
                + 0.045 * math.cos(ang * 3.0 - seed * 0.83)
            )
            lx = math.cos(ang) * rx * rad_mul * cleave
            lz = math.sin(ang) * rz * rad_mul * cleave
            wx = cx + lx * ca - lz * sa
            wz = cz + lx * sa + lz * ca
            wy = y_base + undulate_amp * math.sin(ang * 2.0 + seed * 0.61)
            if y_base > y_bot + 0.01:
                wy = min(wy, MAX_SUBMERGED_TOP_Y - 0.008)
            ring.append(bm.verts.new(_t2b(wx, wy, wz)))
        return ring

    r_bot = make_ring(1.00, y_bot, 0.0)
    faces: List[bmesh.types.BMFace] = []

    if has_chamfer:
        y_sh = min(y_top_clamped - chamfer_drop, y_top_clamped - 0.008)
        r_sh = make_ring(shoulder_scale, y_sh, 0.003)
        r_top = make_ring(top_scale, y_top_clamped, 0.003)
        rings = (r_bot, r_sh, r_top)
    else:
        r_top = make_ring(top_scale, y_top_clamped, 0.003)
        rings = (r_bot, r_top)

    # Bottom cap (triangulated fan from r_bot[0])
    for k in range(1, sides - 1):
        faces.append(bm.faces.new((r_bot[0], r_bot[k], r_bot[k + 1])))

    # Side wall & bevel strips (explicitly triangulated)
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for k in range(sides):
            kn = (k + 1) % sides
            faces.append(bm.faces.new((r0[k], r1[kn], r0[kn])))
            faces.append(bm.faces.new((r0[k], r1[k], r1[kn])))

    # Top plateau cap (triangulated fan from rings[-1][0])
    top_ring = rings[-1]
    for k in range(1, sides - 1):
        faces.append(bm.faces.new((top_ring[0], top_ring[k + 1], top_ring[k])))

    for f in faces:
        f.material_index = mat_idx
    _finalize_shell_normals(bm, faces)


def _build_submerged_ledges(
    parent_empty: bpy.types.Object,
    mats_resolved: Dict[str, bpy.types.Material],
    floor_y: float,
) -> bpy.types.Object:
    """Build 3 terraced stratified submerged mossy bedrock ledges (`W2_06_Submerged_Ledges`)."""
    bm = bmesh.new()
    # 0 = Mat_JP_Granite_Dark, 1 = Mat_JP_Granite_Stone, 2 = Mat_JP_Moss_Ground
    mat_list = [
        mats_resolved["Mat_JP_Granite_Dark"],
        mats_resolved["Mat_JP_Granite_Stone"],
        mats_resolved["Mat_JP_Moss_Ground"],
    ]

    # 3 sunlit non-colliding pond cove outcrops:
    # (cx, cz, yaw_rad, base_rx, base_rz, tier_mats(base, mid, cap), offsets_local, top_ys, seed)
    ledge_specs: Tuple[Tuple[Any, ...], ...] = (
        # 1. North Sunlit Cove Ledge (clear of Tsuru-jima, RChainNW, TeaP_NW & North lotus pads)
        (
            12.08,
            2.84,
            -0.30,
            0.40,
            0.29,
            (0, 1, 2),
            (-0.08, 0.03),
            (-0.13, 0.04),
            (-0.460, -0.402, -0.356),
            601,
        ),
        # 2. NW Bridge-Side Cove Ledge (visible directly from Taiko-bashi North railing)
        (
            10.68,
            3.55,
            0.46,
            0.38,
            0.27,
            (1, 0, 2),
            (0.07, -0.02),
            (0.11, -0.03),
            (-0.466, -0.412, -0.365),
            613,
        ),
        # 3. South-West Sunlit Cove Ledge (foreground south lobe echoing Kame-jima)
        (
            10.74,
            6.26,
            -0.48,
            0.42,
            0.31,
            (0, 1, 2),
            (-0.08, -0.03),
            (-0.13, -0.04),
            (-0.458, -0.400, -0.354),
            627,
        ),
    )

    for (
        cx,
        cz,
        yaw,
        brx,
        brz,
        (m_base, m_mid, m_cap),
        (ox1, oz1),
        (ox2, oz2),
        (y_t1, y_t2, y_t3),
        seed,
    ) in ledge_specs:
        ca, sa = math.cos(yaw), math.sin(yaw)
        y_bed = _footprint_min_floor_y(cx, cz, brx * 1.05, brz * 1.05, floor_y)

        # Tier 1: Broad lower bedrock shelf grounded solidly beneath pond basin curve (32 tris)
        _add_stratified_slab(
            bm=bm,
            cx=cx,
            cz=cz,
            rx=brx,
            rz=brz,
            y_bot=y_bed - 0.022,
            y_top=y_t1,
            yaw=yaw,
            seed=seed,
            mat_idx=m_base,
            sides=6,
            has_chamfer=True,
            shoulder_scale=0.95,
            top_scale=0.87,
            chamfer_drop=0.018,
        )

        # Tier 2: Offset middle granite/basalt terrace stratum (20 tris)
        mx = cx + ox1 * ca - oz1 * sa
        mz = cz + ox1 * sa + oz1 * ca
        _add_stratified_slab(
            bm=bm,
            cx=mx,
            cz=mz,
            rx=brx * 0.72,
            rz=brz * 0.72,
            y_bot=y_t1 - 0.020,
            y_top=y_t2,
            yaw=yaw + 0.22,
            seed=seed + 3,
            mat_idx=m_mid,
            sides=6,
            has_chamfer=False,
            top_scale=0.82,
        )

        # Tier 3: Conformal submerged moss terrace plateau (20 tris, strictly <= -0.35m)
        tx = cx + ox2 * ca - oz2 * sa
        tz = cz + ox2 * sa + oz2 * ca
        _add_stratified_slab(
            bm=bm,
            cx=tx,
            cz=tz,
            rx=brx * 0.48,
            rz=brz * 0.48,
            y_bot=y_t2 - 0.018,
            y_top=y_t3,
            yaw=yaw - 0.14,
            seed=seed + 7,
            mat_idx=m_cap,
            sides=6,
            has_chamfer=False,
            top_scale=0.76,
        )

    return _finalize_detail_mesh(
        name="W2_06_Submerged_Ledges",
        bm=bm,
        parent_empty=parent_empty,
        materials=mat_list,
        smooth=False,
    )


# ---------------------------------------------------------------------------
# 2. Beveled Smooth Multi-Color River Cobbles (`W2_06_River_Cobbles`)
# ---------------------------------------------------------------------------

def _add_antiprism_cobble(
    bm: bmesh.types.BMesh,
    cx: float,
    cz: float,
    rx: float,
    rz: float,
    y_bot: float,
    height: float,
    yaw: float,
    seed: int,
    mat_idx: int,
) -> None:
    """Append a 14-tri closed smooth octagonal-silhouette staggered river cobble."""
    y_top = min(y_bot + height, MAX_SUBMERGED_TOP_Y - 0.010)
    y_sh = y_bot + (y_top - y_bot) * 0.56

    def ring_verts(rad_scale: float, y_lvl: float, ang_off: float) -> List[bmesh.types.BMVert]:
        ca, sa = math.cos(yaw), math.sin(yaw)
        vs: List[bmesh.types.BMVert] = []
        for k in range(4):
            ang = ang_off + math.tau * k / 4.0
            wob = 1.0 + 0.09 * math.sin(ang * 2.0 + seed * 1.13) + 0.05 * math.cos(ang * 3.0 - seed)
            lx = math.cos(ang) * rx * rad_scale * wob
            lz = math.sin(ang) * rz * rad_scale * wob
            wx = cx + lx * ca - lz * sa
            wz = cz + lx * sa + lz * ca
            vs.append(bm.verts.new(_t2b(wx, y_lvl, wz)))
        return vs

    r_bot = ring_verts(0.84, y_bot, 0.0)
    r_sh = ring_verts(1.00, y_sh, math.pi * 0.25)
    ca, sa = math.cos(yaw), math.sin(yaw)
    cr_lx = 0.08 * rx * math.sin(seed * 0.9)
    cr_lz = 0.08 * rz * math.cos(seed * 1.2)
    v_top = bm.verts.new(
        _t2b(cx + cr_lx * ca - cr_lz * sa, y_top, cz + cr_lx * sa + cr_lz * ca)
    )

    faces: List[bmesh.types.BMFace] = [
        bm.faces.new((r_bot[0], r_bot[1], r_bot[2])),
        bm.faces.new((r_bot[0], r_bot[2], r_bot[3])),
    ]
    for k in range(4):
        kn = (k + 1) % 4
        faces.append(bm.faces.new((r_bot[k], r_sh[k], r_bot[kn])))
        faces.append(bm.faces.new((r_bot[kn], r_sh[k], r_sh[kn])))
        faces.append(bm.faces.new((r_sh[k], v_top, r_sh[kn])))

    for f in faces:
        f.material_index = mat_idx
    _finalize_shell_normals(bm, faces)


def _add_ovoid_pebble(
    bm: bmesh.types.BMesh,
    cx: float,
    cz: float,
    rx: float,
    rz: float,
    y_bot: float,
    height: float,
    yaw: float,
    seed: int,
    mat_idx: int,
) -> None:
    """Append a 12-tri closed smooth 6-sided water-worn ovoid river pebble."""
    y_top = min(y_bot + height, MAX_SUBMERGED_TOP_Y - 0.012)
    y_eq = y_bot + (y_top - y_bot) * 0.44
    ca, sa = math.cos(yaw), math.sin(yaw)

    v_bot = bm.verts.new(_t2b(cx, y_bot, cz))
    cr_lx = 0.07 * rx * math.cos(seed * 1.1)
    cr_lz = 0.07 * rz * math.sin(seed * 0.8)
    v_top = bm.verts.new(
        _t2b(cx + cr_lx * ca - cr_lz * sa, y_top, cz + cr_lx * sa + cr_lz * ca)
    )

    eq: List[bmesh.types.BMVert] = []
    for k in range(6):
        ang = math.tau * k / 6.0
        wob = 1.0 + 0.10 * math.sin(ang * 2.0 + seed * 1.31) + 0.05 * math.cos(ang * 3.0 - seed)
        lx = math.cos(ang) * rx * wob
        lz = math.sin(ang) * rz * wob
        wx = cx + lx * ca - lz * sa
        wz = cz + lx * sa + lz * ca
        eq.append(bm.verts.new(_t2b(wx, y_eq, wz)))

    faces: List[bmesh.types.BMFace] = []
    for k in range(6):
        kn = (k + 1) % 6
        faces.append(bm.faces.new((v_bot, eq[k], eq[kn])))
        faces.append(bm.faces.new((eq[k], v_top, eq[kn])))

    for f in faces:
        f.material_index = mat_idx
    _finalize_shell_normals(bm, faces)


# 32 multi-toned river cobbles distributed across 5 natural clusters & crevices
# (cx, cz, rx, rz, height, yaw_rad, mat_idx, is_hero_antiprism)
# mat_idx: 0=Granite_Stone(10), 1=Granite_Dark(7), 2=Moss_Ground(6), 3=Cedar_Timber/ochre(5), 4=Vermilion_Lacquer/jasper(4)
_COBBLE_SPECS: Tuple[Tuple[float, float, float, float, float, float, int, bool], ...] = (
    # Cluster A: North Sunlit Cove & Ledge 1 Crevices (8 cobbles)
    (11.64, 2.98, 0.106, 0.082, 0.074, 0.40, 0, True),
    (11.96, 3.22, 0.086, 0.068, 0.062, 1.15, 1, False),
    (12.48, 2.74, 0.108, 0.084, 0.076, 2.05, 2, True),
    (12.66, 2.98, 0.086, 0.068, 0.060, 0.72, 3, False),
    (12.04, 2.48, 0.078, 0.062, 0.056, 2.80, 4, False),
    (11.40, 2.78, 0.098, 0.074, 0.068, 1.65, 0, True),
    (12.82, 2.66, 0.082, 0.064, 0.058, 0.25, 1, False),
    (12.34, 3.28, 0.076, 0.060, 0.054, 2.35, 2, False),

    # Cluster B: NW Bridge-Side Cove & Ledge 2 Crevices (7 cobbles)
    (10.38, 3.34, 0.102, 0.078, 0.070, 0.90, 0, True),
    (10.98, 3.74, 0.104, 0.080, 0.072, 1.80, 0, True),
    (11.16, 3.48, 0.082, 0.064, 0.058, 0.35, 3, False),
    (10.50, 3.84, 0.084, 0.066, 0.060, 2.50, 2, False),
    (11.02, 3.16, 0.078, 0.060, 0.054, 1.30, 1, False),
    (10.74, 3.92, 0.072, 0.056, 0.050, 0.55, 4, False),
    (10.22, 3.68, 0.080, 0.062, 0.056, 2.15, 1, False),

    # Cluster C: South-West Foreground Cove & Ledge 3 Crevices (8 cobbles)
    (10.24, 6.20, 0.108, 0.082, 0.074, 1.10, 0, True),
    (10.52, 5.88, 0.092, 0.072, 0.066, 0.20, 2, True),
    (11.08, 6.46, 0.102, 0.078, 0.070, 2.40, 1, True),
    (11.24, 6.12, 0.084, 0.066, 0.060, 1.55, 3, False),
    (10.42, 6.56, 0.078, 0.062, 0.056, 0.78, 4, False),
    (10.90, 6.72, 0.088, 0.068, 0.062, 2.95, 0, False),
    (10.12, 5.84, 0.080, 0.062, 0.056, 1.92, 0, False),
    (11.32, 6.66, 0.076, 0.060, 0.054, 0.45, 2, False),

    # Cluster D: Central Under-Bridge Channel Shoal (5 cobbles)
    (10.48, 4.46, 0.098, 0.074, 0.068, 0.62, 0, True),
    (10.82, 4.78, 0.086, 0.066, 0.060, 1.75, 1, False),
    (10.60, 5.18, 0.084, 0.066, 0.058, 2.65, 3, False),
    (10.98, 4.32, 0.078, 0.062, 0.056, 1.12, 2, False),
    (10.30, 4.92, 0.080, 0.062, 0.056, 0.15, 0, False),

    # Cluster E: South-Central & SE Sunlit Basin Edge (4 cobbles)
    (12.24, 6.66, 0.100, 0.076, 0.070, 1.40, 0, True),
    (12.56, 6.82, 0.086, 0.068, 0.060, 0.50, 1, False),
    (12.88, 6.62, 0.082, 0.064, 0.056, 2.22, 3, False),
    (12.04, 6.42, 0.074, 0.058, 0.052, 1.88, 4, False),
)


def _build_river_cobbles(
    parent_empty: bpy.types.Object,
    mats_resolved: Dict[str, bpy.types.Material],
    floor_y: float,
) -> bpy.types.Object:
    """Build 32 beveled smooth multi-color river cobbles (`W2_06_River_Cobbles`)."""
    bm = bmesh.new()
    mat_list = [
        mats_resolved["Mat_JP_Granite_Stone"],
        mats_resolved["Mat_JP_Granite_Dark"],
        mats_resolved["Mat_JP_Moss_Ground"],
        mats_resolved["Mat_JP_Cedar_Timber"],
        mats_resolved["Mat_JP_Vermilion_Lacquer"],
    ]

    for idx, (cx, cz, rx, rz, h, yaw, mat_idx, is_hero) in enumerate(_COBBLE_SPECS):
        y_bed = _footprint_min_floor_y(cx, cz, rx, rz, floor_y)
        y_bot = y_bed - 0.014
        seed = 701 + idx * 17
        if is_hero:
            _add_antiprism_cobble(bm, cx, cz, rx, rz, y_bot, h + 0.014, yaw, seed, mat_idx)
        else:
            _add_ovoid_pebble(bm, cx, cz, rx, rz, y_bot, h + 0.014, yaw, seed, mat_idx)

    return _finalize_detail_mesh(
        name="W2_06_River_Cobbles",
        bm=bm,
        parent_empty=parent_empty,
        materials=mat_list,
        smooth=True,
    )


# ---------------------------------------------------------------------------
# Public Builder Entrypoint
# ---------------------------------------------------------------------------

def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> dict:
    """Build Wave 2 Detail 06 Koi Pond submerged bedrock ledges & river cobbles."""
    parent_empty = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if parent_empty is None:
        parent_empty = bpy.data.objects.get("Japan_Static")
    if parent_empty is None:
        parent_empty = bpy.data.objects.new("Japan_Static", None)
        bpy.context.scene.collection.objects.link(parent_empty)

    _water_y, floor_y = _resolve_pond_heights(layout)
    mats_resolved = {
        mat_name: _get_or_create_material(mat_name, mats)
        for mat_name in _MATERIAL_SPECS
    }

    ledges_obj = _build_submerged_ledges(parent_empty, mats_resolved, floor_y)
    cobbles_obj = _build_river_cobbles(parent_empty, mats_resolved, floor_y)
    created: List[bpy.types.Object] = [ledges_obj, cobbles_obj]

    bpy.context.view_layer.update()
    total_tris = 0
    used_mats: List[str] = []
    for obj in created:
        mesh = obj.data
        mesh.calc_loop_triangles()
        total_tris += len(mesh.loop_triangles)
        for m in mesh.materials:
            if m is not None and m.name not in used_mats:
                used_mats.append(m.name)

    return {
        "module": MODULE_NAME,
        "objects": created,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Blender Verification Harness
# ---------------------------------------------------------------------------

def _component_stats(obj: bpy.types.Object) -> Tuple[int, float]:
    """Return (component_count, min_signed_volume) across connected edge components."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.faces.ensure_lookup_table()
    visited = set()
    min_vol = math.inf
    comp_count = 0
    for f in bm.faces:
        if f.index in visited:
            continue
        comp: List[bmesh.types.BMFace] = []
        stack = [f]
        visited.add(f.index)
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for e in cur.edges:
                assert len(e.link_faces) == 2, f"{obj.name} non-manifold edge!"
                for nf in e.link_faces:
                    if nf.index not in visited:
                        visited.add(nf.index)
                        stack.append(nf)
        vol = _signed_volume_faces(comp)
        min_vol = min(min_vol, vol)
        comp_count += 1
    bm.free()
    return comp_count, min_vol


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    japan_static = bpy.data.objects.new("Japan_Static", None)
    bpy.context.scene.collection.objects.link(japan_static)
    groups_map = {"Japan_Static": japan_static}

    result = build_detail({}, groups_map)
    bpy.context.view_layer.update()

    assert result["module"] == MODULE_NAME
    objs = result["objects"]
    assert 1 <= len(objs) <= 2, f"Expected 1-2 objects, got {len(objs)}"
    total_tris = int(result["triangles"])
    assert 350 <= total_tris <= 650, f"Total tris {total_tris} outside [350, 650] budget!"

    allowed_mats = {
        "Mat_JP_Granite_Stone",
        "Mat_JP_Granite_Dark",
        "Mat_JP_Moss_Ground",
        "Mat_JP_Cedar_Timber",
        "Mat_JP_Vending_Body",
        "Mat_JP_Vermilion_Lacquer",
    }

    min_three = [math.inf, math.inf, math.inf]
    max_three = [-math.inf, -math.inf, -math.inf]

    for obj in objs:
        assert obj.name.startswith("W2_06_"), f"Unexpected object name {obj.name}"
        assert obj.parent is japan_static, f"{obj.name} not parented to Japan_Static"
        mesh = obj.data
        assert len(mesh.color_attributes) == 0, f"{obj.name} must not carry COLOR_0!"
        assert len(mesh.uv_layers) >= 1 and "UVMap" in mesh.uv_layers, f"{obj.name} missing UVMap!"
        for item in mesh.uv_layers["UVMap"].data:
            assert math.isfinite(item.uv[0]) and math.isfinite(item.uv[1]), f"{obj.name} non-finite UV!"

        for m in mesh.materials:
            assert m is not None and m.name in allowed_mats, f"Forbidden material {m}"
            if m.node_tree:
                for node in m.node_tree.nodes:
                    if node.type == "BSDF_PRINCIPLED":
                        if "Coat Weight" in node.inputs:
                            assert abs(float(node.inputs["Coat Weight"].default_value)) < 1e-6
                        if "Sheen Weight" in node.inputs:
                            assert abs(float(node.inputs["Sheen Weight"].default_value)) < 1e-6
                        if "Specular IOR Level" in node.inputs:
                            assert abs(float(node.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-6

        comps, min_vol = _component_stats(obj)
        assert min_vol > 0.0, f"{obj.name} has inverted component volume {min_vol}"

        mw = obj.matrix_world
        for v in mesh.vertices:
            wp = mw @ v.co
            tx, ty, tz = float(wp.x), float(wp.z), float(-wp.y)
            min_three[0] = min(min_three[0], tx)
            min_three[1] = min(min_three[1], ty)
            min_three[2] = min(min_three[2], tz)
            max_three[0] = max(max_three[0], tx)
            max_three[1] = max(max_three[1], ty)
            max_three[2] = max(max_three[2], tz)

            in_cutout = (
                CABIN_CUTOUT_XZ[0] <= tx <= CABIN_CUTOUT_XZ[1]
                and CABIN_CUTOUT_XZ[2] <= tz <= CABIN_CUTOUT_XZ[3]
            )
            assert not in_cutout, f"{obj.name} vertex intruded cabin cutout at Three ({tx:.3f}, {ty:.3f}, {tz:.3f})"
            assert ESTATE_BOUNDS_XZ[0] <= tx <= ESTATE_BOUNDS_XZ[1], f"Out of X bounds: {tx}"
            assert ESTATE_BOUNDS_XZ[2] <= tz <= ESTATE_BOUNDS_XZ[3], f"Out of Z bounds: {tz}"
            assert ty <= MAX_SUBMERGED_TOP_Y, (
                f"{obj.name} vertex too high ({ty:.3f}m > {MAX_SUBMERGED_TOP_Y:.3f}m)!"
            )

        print(f"  {obj.name:24s}: {comps:2d} shells | min_vol={min_vol:.7f} | mats={[m.name for m in mesh.materials]}")

    assert len(_COBBLE_SPECS) == 32, f"Expected 28-36 cobbles, got {len(_COBBLE_SPECS)}"
    assert _component_stats(objs[0])[0] == 9, "Expected 9 watertight shells (3 x 3-tier bedrock ledges)"
    assert _component_stats(objs[1])[0] == 32, "Expected 32 watertight cobble shells"

    # Verify pairwise cobble clearance (prevent cobble-cobble overlap)
    for i in range(len(_COBBLE_SPECS)):
        for j in range(i + 1, len(_COBBLE_SPECS)):
            ax, az, arx, arz, *_ = _COBBLE_SPECS[i]
            bx, bz, brx, brz, *_ = _COBBLE_SPECS[j]
            d = math.hypot(ax - bx, az - bz)
            min_d = max(arx, arz) + max(brx, brz) + 0.015
            assert d >= min_d, f"Cobbles {i} and {j} overlap/too close: dist={d:.3f} < {min_d:.3f}"

    print(
        f"[W2_06 OK] module={result['module']} | tris={total_tris} (350-650) | "
        f"Three Y=[{min_three[1]:.3f}..{max_three[1]:.3f}] (<= {MAX_SUBMERGED_TOP_Y:.2f})"
    )
    print(
        f"  BBox Three: X[{min_three[0]:.3f}..{max_three[0]:.3f}] "
        f"Y[{min_three[1]:.3f}..{max_three[1]:.3f}] "
        f"Z[{min_three[2]:.3f}..{max_three[2]:.3f}]"
    )
    print(f"  Materials ({len(result['materials'])}): {', '.join(result['materials'])}")
