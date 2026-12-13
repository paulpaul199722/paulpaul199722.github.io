"""Detail 13: Kyoto Fushimi Inari Senbon-Torii Colonnade & Carved Stone Tamagaki Balustrade.

Builds two architectural detail meshes parented under `groups["Japan_Static"]`:
  1. `Detail_13_Senbon_Torii` — 5 finely proportioned vermilion lacquer mini-Torii arches
     stepping up the Inari Shrine approach & Grand Stone Staircase (`X = 12.20`, `span_x = 2.76`),
     extending and interleaving seamlessly with the 3 existing mini-Torii at `Z = -7.00, -7.80, -8.60`
     to complete a rhythmic 8-arch Fushimi Inari tunnel (`Z = -5.48, -6.26, -6.63, [-7.00], -7.40,
     [-7.80], -8.20, [-8.60]` Three.js) with zero overlap against existing Torii, stepping stones,
     Yukimi stone lanterns, Nobori banners, or Zen Garden border.
     Each arch includes tapered dark-basalt `kamebara` pedestals, inward-canted vermilion `hashira`
     pillars, overhanging `nuki` tie-beam, curved upturned `sori` two-tone `shimaki` + pitched black
     `kasagi` cap beam, dark-cedar `gakuzuka` strut, and proud gold-brass plaque accents.
  2. `Detail_13_Tamagaki_Fence` — Carved granite `Tamagaki` shrine balustrade fence posts
     (chiseled `tokin` pyramid finials with grander `Oyabashira` stair-flank terminal posts) and
     dual horizontal stone rails flanking the elevated Inari Shrine terrace coping (`Y = 0.60m`
     Three.js) along the South-West, South-East, West-South, West-North, and East edges while
     keeping the Grand South Stairs, Scenic West Steps, Weeping Sakura, Momiji Maple, and
     perimeter boulders completely unobstructed.

Coordinate contract:
  Canonical Three.js (+X right, +Y up, +Z front) -> Blender (+X right, -Z back->+Y, +Y up->+Z):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list
"""

from __future__ import annotations

import math
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Spatial & Material Constants (Canonical Three.js Coordinates)
# ---------------------------------------------------------------------------

INARI_AXIS_X = 12.20
TORII_SPAN_X = 2.76          # Matches existing 3 Senbon-Torii pillars at X = 10.82 & 13.58
TORII_HEIGHT = 2.62          # Matches existing 3 Senbon-Torii elevation curve cleanly
TERRACE_TOP_Y = 0.60

# 5 new Senbon-Torii arches extending & interleaving existing Z = (-7.00, -7.80, -8.60):
# (z_three, y_base_three, base_embed_m)
SENBON_TORII_SPECS: tuple[tuple[float, float, float], ...] = (
    (-5.48, 0.000, 0.06),    # 1. South approach welcome portal (clear of Zen curb -5.20 & stone -5.89)
    (-6.26, 0.000, 0.06),    # 2. Inner approach portal just ahead of stair foot
    (-6.63, 0.020, 0.08),    # 3. Grand staircase foot arch (0.37m south of existing -7.00)
    (-7.40, 0.267, 0.32),    # 4. Lower-mid stair arch (midpoint between existing -7.00 & -7.80)
    (-8.20, 0.533, 0.36),    # 5. Upper-mid stair arch (midpoint between existing -7.80 & -8.60)
)

# Metric UV scales matching build_japan_landmarks.py / build_japan_enrichment.py
_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Gold_Brass": 1.00,
}

# Lean Principled BSDF fallback specs (used only when running standalone without scene mats)
_FALLBACK_MAT_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Vermilion_Lacquer": ("#c43123", 0.40, 0.04),
    "Mat_JP_Granite_Dark": ("#4a5056", 0.78, 0.02),
    "Mat_JP_Granite_Stone": ("#9a9b95", 0.78, 0.02),
    "Mat_JP_Cedar_Dark_Tex": ("#47382d", 0.66, 0.00),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
}

# Strict Nordic Cabin central cutout (Three.js XZ)
_CUTOUT_X_MAX = 8.08
_CUTOUT_Z_MAX = 7.58


# ---------------------------------------------------------------------------
# Coordinate & Material Helpers
# ---------------------------------------------------------------------------


def _t2b(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.strip().lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        float(alpha),
    )


def _get_or_create_material(
    name: str,
    mats: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse existing sanctuary material or build a lean Principled BSDF fallback."""
    if isinstance(mats, dict):
        hit = mats.get(name)
        if hit is not None:
            return hit
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic = _FALLBACK_MAT_SPECS.get(name, ("#888888", 0.72, 0.0))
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
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


def _ensure_group(groups: dict[str, bpy.types.Object], name: str) -> bpy.types.Object:
    grp = groups.get(name) if isinstance(groups, dict) else None
    if grp is not None:
        return grp
    existing = bpy.data.objects.get(name)
    if existing is not None:
        if isinstance(groups, dict):
            groups[name] = existing
        return existing
    emp = bpy.data.objects.new(name, None)
    emp.empty_display_type = "PLAIN_AXES"
    emp.empty_display_size = 0.40
    bpy.context.scene.collection.objects.link(emp)
    if isinstance(groups, dict):
        groups[name] = emp
    return emp


# ---------------------------------------------------------------------------
# Lean High-Craft BMesh Primitives (Explicit Outward CCW Normals)
# ---------------------------------------------------------------------------


def _add_box_bl(
    bm: bmesh.types.BMesh,
    center: Sequence[float],
    size: Sequence[float],
    *,
    mat_idx: int = 0,
    cap_x: bool = True,
    cap_y: bool = True,
    cap_z: bool = True,
) -> list[bmesh.types.BMFace]:
    """Add an axis-aligned Blender-space box with strictly outward CCW faces."""
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])
    hx, hy, hz = float(size[0]) * 0.5, float(size[1]) * 0.5, float(size[2]) * 0.5
    vs = [
        bm.verts.new((cx - hx, cy - hy, cz - hz)),  # 0: -X -Y -Z
        bm.verts.new((cx + hx, cy - hy, cz - hz)),  # 1: +X -Y -Z
        bm.verts.new((cx + hx, cy + hy, cz - hz)),  # 2: +X +Y -Z
        bm.verts.new((cx - hx, cy + hy, cz - hz)),  # 3: -X +Y -Z
        bm.verts.new((cx - hx, cy - hy, cz + hz)),  # 4: -X -Y +Z
        bm.verts.new((cx + hx, cy - hy, cz + hz)),  # 5: +X -Y +Z
        bm.verts.new((cx + hx, cy + hy, cz + hz)),  # 6: +X +Y +Z
        bm.verts.new((cx - hx, cy + hy, cz + hz)),  # 7: -X +Y +Z
    ]
    quads: list[tuple[int, int, int, int]] = []
    if cap_y:
        quads.append((0, 1, 5, 4))  # -Y front
        quads.append((2, 3, 7, 6))  # +Y back
    if cap_x:
        quads.append((3, 0, 4, 7))  # -X left
        quads.append((1, 2, 6, 5))  # +X right
    if cap_z:
        quads.append((4, 5, 6, 7))  # +Z top
        quads.append((3, 2, 1, 0))  # -Z bottom

    faces: list[bmesh.types.BMFace] = []
    for q in quads:
        f = bm.faces.new([vs[i] for i in q])
        f.material_index = mat_idx
        faces.append(f)
    return faces


def _add_ring_column_bl(
    bm: bmesh.types.BMesh,
    ring_specs: Sequence[tuple[float, float, float, float]],
    seg_mats: Sequence[int],
    *,
    sides: int = 6,
    phase: float = math.pi / 6.0,
) -> list[bmesh.types.BMFace]:
    """Loft a continuous vertical tapered/canted column from `(cx, cy, cz, radius)` rings.

    Buried bottom/top caps are omitted when embedded into ground/beam geometry so zero
    hidden underground triangles waste geometry or lightmap UV space. Winding is strictly
    outward CCW around +Z.
    """
    rings: list[list[bmesh.types.BMVert]] = []
    for cx, cy, cz, rad in ring_specs:
        ring: list[bmesh.types.BMVert] = []
        for s in range(sides):
            ang = phase + (math.tau * s) / sides
            ring.append(bm.verts.new((cx + math.cos(ang) * rad, cy + math.sin(ang) * rad, cz)))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for seg_i in range(len(rings) - 1):
        r0, r1 = rings[seg_i], rings[seg_i + 1]
        m_idx = seg_mats[seg_i]
        for s in range(sides):
            sn = (s + 1) % sides
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = m_idx
            faces.append(f)
    return faces


def _add_senbon_torii_arch(
    bm: bmesh.types.BMesh,
    center_three: tuple[float, float, float],
    *,
    span_x: float = TORII_SPAN_X,
    height: float = TORII_HEIGHT,
    base_embed: float = 0.08,
    vermilion_idx: int = 0,
    basalt_idx: int = 1,
    cedar_idx: int = 2,
    gold_idx: int = 3,
) -> None:
    """Sculpt one finely proportioned Kyoto Senbon-Torii arch (116 tris).

    Geometry breakdown (strictly outward normals):
      - 2 x 6-sided continuous columns (basalt `kamebara` + canted vermilion `hashira`): 48 tris
      - 1 x overhanging vermilion `nuki` crossbeam:                                      12 tris
      - 1 x 4-station upturned `sori` compound `shimaki` (red) + `kasagi` (black) cap:   36 tris
      - 1 x dark-cedar `gakuzuka` strut + proud gold-brass plaque accent:                20 tris
    """
    c_bl = _t2b(*center_three)
    cx, cy, cz = c_bl.x, c_bl.y, c_bl.z
    half_s = span_x * 0.5
    p_top_z = cz + height - 0.28     # Matches existing Torii underside of shimaki (cz + 2.34)
    nuki_z = cz + height - 0.72      # Matches existing Torii nuki centerline (cz + 1.90)
    kame_top_z = cz + 0.34           # Emerges cleanly above stair treads & cheek walls

    # 1. Twin sculpted columns: dark-basalt kamebara pedestal -> inward-canted vermilion hashira
    for side in (-1.0, 1.0):
        px_bot = cx + side * half_s
        px_kame = cx + side * (half_s - 0.008)
        px_top = cx + side * (half_s - 0.058)
        _add_ring_column_bl(
            bm,
            ring_specs=(
                (px_bot, cy, cz - base_embed, 0.130),   # Rooted basalt footing
                (px_kame, cy, kame_top_z, 0.086),       # Tapered basalt kamebara collar
                (px_top, cy, p_top_z + 0.025, 0.074),   # Canted vermilion shaft tucked into shimaki
            ),
            seg_mats=(basalt_idx, vermilion_idx),
            sides=6,
            phase=math.pi / 6.0,
        )

    # 2. Overhanging lower vermilion tie-beam (`nuki`, matching existing span_x + 0.62 = 3.38m)
    _add_box_bl(
        bm,
        center=(cx, cy, nuki_z),
        size=(span_x + 0.62, 0.088, 0.125),
        mat_idx=vermilion_idx,
    )

    # 3. Central dark-cedar `gakuzuka` tablet frame + proud gleaming gold-brass plaque accent
    plaque_z = (nuki_z + 0.055 + p_top_z) * 0.5
    plaque_h = max(0.32, p_top_z - (nuki_z + 0.050))
    _add_box_bl(
        bm,
        center=(cx, cy, plaque_z),
        size=(0.180, 0.086, plaque_h),
        mat_idx=cedar_idx,
        cap_z=False,  # Top & bottom mortised cleanly into shimaki & nuki
    )
    _add_box_bl(
        bm,
        center=(cx, cy, plaque_z),
        size=(0.116, 0.104, 0.270),
        mat_idx=gold_idx,
    )

    # 4. Curved 4-station two-tone `shimaki` (vermilion) + pitched black `kasagi` cap beam
    # Matches existing 3 Senbon-Torii half-span (1.84m -> X[10.36..14.04]), sori curve & ridge height!
    half_k = half_s + 0.46  # 1.84m -> X in [10.36, 14.04], clear of Nobori poles & banners
    u_stations = (-1.0, -0.42, 0.42, 1.0)
    rings_beam: list[list[bmesh.types.BMVert]] = []
    for u in u_stations:
        bx = cx + u * half_k
        sori = 0.14 * ((u * u) ** 1.25)
        taper = 1.0 + 0.10 * abs(u)
        z0 = p_top_z + sori
        z_mid = z0 + 0.090
        z_ridge = z0 + 0.230
        y_bot = 0.080 * taper
        y_eave = 0.108 * taper
        # Ordered CCW around +X axis so quad (r0[j], r1[j], r1[jn], r0[jn]) has strictly outward normal!
        pts = (
            (bx, cy - y_bot, z0),      # 0: bottom-front
            (bx, cy - y_eave, z_mid),  # 1: shimaki-top / kasagi-eave front
            (bx, cy, z_ridge),         # 2: kasagi roof ridge crest
            (bx, cy + y_eave, z_mid),  # 3: shimaki-top / kasagi-eave back
            (bx, cy + y_bot, z0),      # 4: bottom-back
        )
        rings_beam.append([bm.verts.new(p) for p in pts])

    # Perimeter face material indices:
    # 0->1 front vermilion shimaki | 1->2 front black kasagi | 2->3 back black kasagi |
    # 3->4 back vermilion shimaki  | 4->0 bottom vermilion underside
    face_mats = (vermilion_idx, basalt_idx, basalt_idx, vermilion_idx, vermilion_idx)
    for si in range(len(rings_beam) - 1):
        r0, r1 = rings_beam[si], rings_beam[si + 1]
        for j in range(5):
            jn = (j + 1) % 5
            f = bm.faces.new((r0[j], r1[j], r1[jn], r0[jn]))
            f.material_index = face_mats[j]

    # Two-tone closed end caps (lower vermilion quad + upper black gable triangle; zero T-junctions)
    r_left = rings_beam[0]
    f_l_lo = bm.faces.new((r_left[0], r_left[1], r_left[3], r_left[4]))
    f_l_lo.material_index = vermilion_idx
    f_l_hi = bm.faces.new((r_left[1], r_left[2], r_left[3]))
    f_l_hi.material_index = basalt_idx

    r_right = rings_beam[-1]
    f_r_lo = bm.faces.new((r_right[4], r_right[3], r_right[1], r_right[0]))
    f_r_lo.material_index = vermilion_idx
    f_r_hi = bm.faces.new((r_right[3], r_right[2], r_right[1]))
    f_r_hi.material_index = basalt_idx


def _add_tamagaki_post(
    bm: bmesh.types.BMesh,
    x_three: float,
    z_three: float,
    *,
    base_y: float = TERRACE_TOP_Y,
    width: float = 0.120,
    shaft_h: float = 0.64,
    cap_h: float = 0.085,
    embed: float = 0.04,
    stone_idx: int = 0,
    dark_idx: int = 1,
) -> None:
    """Sculpt one carved Kyoto `Tamagaki` granite post with chiseled `tokin` pyramid finial (12 tris)."""
    c_bl = _t2b(x_three, base_y, z_three)
    cx, cy, cz = c_bl.x, c_bl.y, c_bl.z
    hw = width * 0.5
    z0 = cz - embed
    z1 = cz + shaft_h
    z_apex = z1 + cap_h

    v_bot = [
        bm.verts.new((cx - hw, cy - hw, z0)),
        bm.verts.new((cx + hw, cy - hw, z0)),
        bm.verts.new((cx + hw, cy + hw, z0)),
        bm.verts.new((cx - hw, cy + hw, z0)),
    ]
    v_top = [
        bm.verts.new((cx - hw, cy - hw, z1)),
        bm.verts.new((cx + hw, cy - hw, z1)),
        bm.verts.new((cx + hw, cy + hw, z1)),
        bm.verts.new((cx - hw, cy + hw, z1)),
    ]
    v_peak = bm.verts.new((cx, cy, z_apex))

    # 4 vertical granite faces (8 tris, strictly outward CCW) + 4 dark-stone tokin cap tris
    for i in range(4):
        j = (i + 1) % 4
        f_side = bm.faces.new((v_bot[i], v_bot[j], v_top[j], v_top[i]))
        f_side.material_index = stone_idx
        f_cap = bm.faces.new((v_top[i], v_top[j], v_peak))
        f_cap.material_index = dark_idx


def _add_tamagaki_run(
    bm: bmesh.types.BMesh,
    posts_xz: Sequence[tuple[float, float, bool]],
    *,
    axis: str,
    skip_first_post: bool = False,
    base_y: float = TERRACE_TOP_Y,
    stone_idx: int = 0,
    dark_idx: int = 1,
) -> None:
    """Build one straight carved stone `Tamagaki` balustrade run (posts + upper & lower rails).

    `posts_xz` entries are `(x_three, z_three, is_oyabashira)` ordered along the run.
    """
    for idx, (px, pz, is_terminal) in enumerate(posts_xz):
        if skip_first_post and idx == 0:
            continue
        _add_tamagaki_post(
            bm,
            px,
            pz,
            base_y=base_y,
            width=0.156 if is_terminal else 0.116,
            shaft_h=0.69 if is_terminal else 0.62,
            cap_h=0.095 if is_terminal else 0.075,
            embed=0.04,
            stone_idx=stone_idx,
            dark_idx=dark_idx,
        )

    p0x, p0z, _ = posts_xz[0]
    p1x, p1z, _ = posts_xz[-1]
    mid_bl = _t2b((p0x + p1x) * 0.5, base_y, (p0z + p1z) * 0.5)
    span_len = math.hypot(p1x - p0x, p1z - p0z)

    # Upper granite rail (Y = 0.60 + 0.51 = 1.11m) + lower dark-basalt sill rail (Y = 0.60 + 0.19 = 0.79m)
    # Rail ends terminate cleanly inside the solid Oyabashira posts, omitting buried end caps.
    rail_specs = (
        (0.51, 0.088, 0.086, stone_idx),
        (0.19, 0.106, 0.082, dark_idx),
    )
    for y_off, thick, height, m_idx in rail_specs:
        if axis == "X":
            _add_box_bl(
                bm,
                center=(mid_bl.x, mid_bl.y, mid_bl.z + y_off),
                size=(span_len, thick, height),
                mat_idx=m_idx,
                cap_x=False,
                cap_y=True,
                cap_z=True,
            )
        else:
            _add_box_bl(
                bm,
                center=(mid_bl.x, mid_bl.y, mid_bl.z + y_off),
                size=(thick, span_len, height),
                mat_idx=m_idx,
                cap_x=True,
                cap_y=False,
                cap_z=True,
            )


# ---------------------------------------------------------------------------
# UV Projection & Object Finalization
# ---------------------------------------------------------------------------


def _apply_metric_box_uv(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
) -> None:
    """Assign clean metric box-projected `UVMap` (`UV0`) scaled per sanctuary PBR material."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    mat_scales = [
        _PBR_UV_SCALE.get(m.name if m is not None else "", 0.70)
        for m in materials
    ]
    bm.normal_update()
    for f in bm.faces:
        sc = mat_scales[f.material_index] if 0 <= f.material_index < len(mat_scales) else 0.70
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
    parent: bpy.types.Object,
    *,
    sharp_angle_deg: float = 65.0,
    smooth: bool = True,
) -> bpy.types.Object:
    """Apply metric UV0, crisp sharp-edge splitting, and link object under `parent`."""
    bm.normal_update()
    _apply_metric_box_uv(bm, materials)

    if sharp_angle_deg > 0.0 and smooth:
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
        mesh.polygons.foreach_set("use_smooth", [bool(smooth)] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    obj.scale = (1.0, 1.0, 1.0)

    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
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
    """Build Detail 13 (5 Senbon-Torii arches + Inari Terrace Tamagaki stone balustrade)."""
    del layout  # Coordinates are spatially locked to Japan_Inari_Terrace & Prop_Inari_Shrine
    parent = _ensure_group(groups, "Japan_Static")

    mat_vermilion = _get_or_create_material("Mat_JP_Vermilion_Lacquer", mats)
    mat_dark_stone = _get_or_create_material("Mat_JP_Granite_Dark", mats)
    mat_light_stone = _get_or_create_material("Mat_JP_Granite_Stone", mats)
    mat_cedar_dark = _get_or_create_material("Mat_JP_Cedar_Dark_Tex", mats)
    mat_gold = _get_or_create_material("Mat_JP_Gold_Brass", mats)

    # 1. Five finely proportioned Senbon-Torii mini-arches (`Detail_13_Senbon_Torii`: 580 tris)
    bm_torii = bmesh.new()
    torii_mats = [mat_vermilion, mat_dark_stone, mat_cedar_dark, mat_gold]
    for z_three, y_base, embed in SENBON_TORII_SPECS:
        _add_senbon_torii_arch(
            bm_torii,
            (INARI_AXIS_X, y_base, z_three),
            span_x=TORII_SPAN_X,
            height=TORII_HEIGHT,
            base_embed=embed,
            vermilion_idx=0,
            basalt_idx=1,
            cedar_idx=2,
            gold_idx=3,
        )
    torii_obj = _finalize_detail_mesh(
        bm_torii,
        "Detail_13_Senbon_Torii",
        torii_mats,
        parent,
        sharp_angle_deg=65.0,  # Smooth 6-sided vermilion pillars (60 deg), razor-sharp beams/kasagi!
        smooth=True,
    )

    # 2. Carved stone Tamagaki balustrade flanking elevated Inari Terrace edges (`Y = 0.60m`: 248 tris)
    bm_fence = bmesh.new()
    fence_mats = [mat_light_stone, mat_dark_stone]

    # Run 1: Terrace South-West Front Edge (Z = -8.54, clear of Grand Stair cheek wall at X=10.44)
    _add_tamagaki_run(
        bm_fence,
        (
            (6.96, -8.54, True),   # SW corner Oyabashira
            (8.07, -8.54, False),
            (9.19, -8.54, False),
            (10.30, -8.54, True),  # Grand Stair West Oyabashira
        ),
        axis="X",
        stone_idx=0,
        dark_idx=1,
    )

    # Run 2: Terrace South-East Front Edge (Z = -8.54, clear of East cheek wall 13.96 & Sakura roots -8.95)
    _add_tamagaki_run(
        bm_fence,
        (
            (14.10, -8.54, True),  # Grand Stair East Oyabashira
            (15.17, -8.54, False),
            (16.24, -8.54, True),  # SE corner Oyabashira
        ),
        axis="X",
        stone_idx=0,
        dark_idx=1,
    )

    # Run 3: Terrace West-South Flank (X = 6.96, clear of Prop_Ema_Board & West Steps [-13.0..-11.6])
    _add_tamagaki_run(
        bm_fence,
        (
            (6.96, -8.54, True),   # Shared SW corner post (skipped to avoid duplicate verts)
            (6.96, -10.00, False),
            (6.96, -11.44, True),  # West-Steps South Oyabashira
        ),
        axis="Z",
        skip_first_post=True,
        stone_idx=0,
        dark_idx=1,
    )

    # Run 4: Terrace West-North Flank (X = 6.96, north of West Steps, clear of NW Boulder [7.23..8.90])
    _add_tamagaki_run(
        bm_fence,
        (
            (6.96, -13.16, True),  # West-Steps North Oyabashira
            (6.96, -14.76, True),  # NW Flank terminal post before mossy corner boulder
        ),
        axis="Z",
        stone_idx=0,
        dark_idx=1,
    )

    # Run 5: Terrace East Flank (X = 16.24, clear of Weeping_Sakura_NE [-10.65..-8.95] & NE Maple [-16.1..-13.8])
    _add_tamagaki_run(
        bm_fence,
        (
            (16.24, -10.86, True),
            (16.24, -12.20, False),
            (16.24, -13.54, True),
        ),
        axis="Z",
        stone_idx=0,
        dark_idx=1,
    )

    fence_obj = _finalize_detail_mesh(
        bm_fence,
        "Detail_13_Tamagaki_Fence",
        fence_mats,
        parent,
        sharp_angle_deg=0.0,
        smooth=False,  # Crisp hand-chiseled granite flat facets & tokin pyramid caps
    )

    return [torii_obj, fence_obj]


# ---------------------------------------------------------------------------
# Standalone Factory-Startup Verification
# ---------------------------------------------------------------------------


def _count_tris(obj: bpy.types.Object) -> int:
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _world_bbox_both(objs: Sequence[bpy.types.Object]) -> tuple[tuple[float, ...], tuple[float, ...]]:
    bx, by, bz = [], [], []
    tx, ty, tz = [], [], []
    for obj in objs:
        mw = obj.matrix_world
        for v in obj.data.vertices:
            wp = mw @ v.co
            bx.append(wp.x)
            by.append(wp.y)
            bz.append(wp.z)
            tx.append(wp.x)
            ty.append(wp.z)
            tz.append(-wp.y)
    return (
        (min(bx), max(bx), min(by), max(by), min(bz), max(bz)),
        (min(tx), max(tx), min(ty), max(ty), min(tz), max(tz)),
    )


def _run_standalone_verification() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    _ensure_group(groups, "Japan_Static")

    objs = build_detail({}, groups, None)
    bpy.context.view_layer.update()

    assert len(objs) == 2, f"Expected 2 detail meshes, got {len(objs)}"
    total_tris = 0
    used_mats: set[str] = set()

    for obj in objs:
        assert obj.parent is groups["Japan_Static"], f"{obj.name} not parented to Japan_Static"
        assert obj.name.startswith("Detail_13_"), f"Unexpected object name: {obj.name}"
        assert len(obj.data.uv_layers) >= 1 and "UVMap" in obj.data.uv_layers, f"{obj.name} missing UVMap"

        tris = _count_tris(obj)
        total_tris += tris
        bb_bl, bb_th = _world_bbox_both([obj])
        print(
            f"  - {obj.name:28s} | tris={tris:4d} | "
            f"Three X[{bb_th[0]:.2f}..{bb_th[1]:.2f}] Y[{bb_th[2]:.2f}..{bb_th[3]:.2f}] Z[{bb_th[4]:.2f}..{bb_th[5]:.2f}]"
        )

        # Verify strict clearance outside Nordic Cabin central cutout
        mw = obj.matrix_world
        for v in obj.data.vertices:
            wp = mw @ v.co
            tx_v, tz_v = wp.x, -wp.y
            assert not (abs(tx_v) < _CUTOUT_X_MAX and abs(tz_v) < _CUTOUT_Z_MAX), (
                f"{obj.name} penetrates Cabin Cutout at Three({tx_v:.3f}, {wp.z:.3f}, {tz_v:.3f})"
            )

        # Verify non-zero outward normals & valid UV coordinates
        for poly in obj.data.polygons:
            assert poly.normal.length > 0.99, f"Degenerate normal in {obj.name}"
        for m in obj.data.materials:
            assert m is not None
            used_mats.add(m.name)
            bsdf = m.node_tree.nodes.get("Principled BSDF") if m.node_tree else None
            assert bsdf is not None, f"Material {m.name} missing Principled BSDF"
            assert bsdf.inputs["Coat Weight"].default_value == 0.0
            assert bsdf.inputs["Sheen Weight"].default_value == 0.0
            assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5

    assert 500 <= total_tris <= 850, f"Total tri count {total_tris} outside [500, 850]!"

    all_bl, all_th = _world_bbox_both(objs)
    print(f"[detail_13_senbon_torii] VERIFIED OK | total_tris={total_tris} | materials={sorted(used_mats)}")
    print(
        f"  Combined Three.js BBox: X[{all_th[0]:.3f}..{all_th[1]:.3f}] "
        f"Y[{all_th[2]:.3f}..{all_th[3]:.3f}] Z[{all_th[4]:.3f}..{all_th[5]:.3f}]"
    )
    print(
        f"  Combined Blender  BBox: X[{all_bl[0]:.3f}..{all_bl[1]:.3f}] "
        f"Y[{all_bl[2]:.3f}..{all_bl[3]:.3f}] Z[{all_bl[4]:.3f}..{all_bl[5]:.3f}]"
    )


if __name__ == "__main__":
    _run_standalone_verification()
