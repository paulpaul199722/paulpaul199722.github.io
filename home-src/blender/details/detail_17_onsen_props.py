#!/usr/bin/env python3
"""Blender 5.3 Detail Module 17: Yuzu Onsen Bathhouse Props & Ritual Craft.

Public entrypoint:
    build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list[bpy.types.Object]

Sculpts 4 curated Kyoto Rotenburo bathhouse detail clusters parented to
`groups["Japan_Static"]`, aligned to exact `Prop_Onsen_Pool` coordinates
(Three.js `(-12.6, 0.0, -10.8)`, Hinoki deck top `Y = 0.28m`, Onsen water
surface `Y = 0.22m`, South-SW flat volcanic rim `Y = 0.39–0.41m`, and North-NE
rear boulder rim cleft) with zero clipping against existing pool geometry,
Yuzu fruits, Yukimi lanterns, `Enrich_Onsen_Noren`, or neighboring detail packs:

1. `Detail_17_Deck_Oke_Stools`
   - 2 hollow coopered Hinoki wooden bath buckets (`oke`) wrapped in twin
     brushed-brass tension hoops + 2 traditional slatted Hinoki bath stools
     (`koshi-kake`) with splayed A-frame legs arranged as two washing pairs on
     unobstructed `Z = 0.280m` zones of the SE Hinoki cedar deck
     (`Mat_JP_Cedar_Timber`, `Mat_JP_Gold_Brass`).
2. `Detail_17_Towel_Ledge_Stack`
   - Smoothly dressed dark-basalt stone dressing ledge seated cleanly into the
     flat South-SW volcanic rim boulder (`local (-0.48, -1.74)`, `Z = 0.38–0.41m`)
     topped with a neatly staggered 3-tier stack of plump folded cream linen
     `tenugui` bath towels (`Mat_JP_Granite_Dark`, `Mat_JP_Cream_Plaster`).
3. `Detail_17_Floating_Sake_Tray` (parented to `Ukibune_Sake_Tray_Pivot` under `groups["Japan_Dynamic"]`)
   - Buoyant boat-shaped dark-cedar & vermilion-lacquer floating sake tray
     (`ukibune`) centered at `(0, 0, 0)` under Empty pivot `Ukibune_Sake_Tray_Pivot`
     placed at exact waterline `Z = 0.220m` (Three.js `Y = 0.220m`) in open
     pool center (`local (+0.10, -0.08)`, >= 0.50m clear of all 6 Yuzu fruits)
     carrying an hourglass ceramic `tokkuri` sake flask with vermilion shoulder
     band & 2 hollowed `ochoko` cups (`Mat_JP_Cedar_Dark_Tex`,
     `Mat_JP_Vermilion_Lacquer`, `Mat_JP_Cream_Plaster`).
4. `Detail_17_YuGuchi_Spout`
   - Carved volcanic basalt spring headstone monolith & lintel nestled into the
     North-NE rear boulder rim notch (`local (+0.72, +1.84)`, clear of the
     curved Takegaki fence & existing NW spout) feeding a thick hollow
     diagonal-cut Moso bamboo `yu-guchi` hot-spring water spout cradled on a
     dark-cedar twin-post crutch pouring toward the steaming pool
     (`Mat_JP_Granite_Dark`, `Mat_JP_Bamboo_Stalk`, `Mat_JP_Cedar_Dark_Tex`).

Coordinate contract:
    Three.js (x, y, z) [+Y up, +X right, +Z front] -> Blender (x, -z, y) [+Z up, +X right, -Y front].
"""

from __future__ import annotations

import math
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Canonical Onsen Spatial Constants (matching build_japan_landmarks.py)
# ---------------------------------------------------------------------------

DEFAULT_ONSEN_PIVOT_THREE: tuple[float, float, float] = (-12.6, 0.0, -10.8)

# SE Hinoki deck transform in Prop_Onsen_Pool local Blender space
DECK_CX: float = 1.92
DECK_CY: float = -1.78
DECK_ROT_Z: float = math.radians(-42.0)
DECK_TOP_Z: float = 0.280

# Exact Japan_Onsen_Water surface height in Blender Z (= Three.js Y)
ONSEN_WATER_Z: float = 0.220

# Canonical PBR UV scales matching build_japan_landmarks.py
_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Bamboo_Stalk": 0.70,
    "Mat_JP_Gold_Brass": 1.00,
    "Mat_JP_Cream_Plaster": 1.00,
}

# Lean Principled BSDF fallbacks (used only when running standalone without full scene)
_FALLBACK_SPECS: dict[str, tuple[str, float, float]] = {
    "Mat_JP_Cedar_Timber": ("#b88450", 0.66, 0.0),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
    "Mat_JP_Cream_Plaster": ("#efe8d8", 0.76, 0.0),
    "Mat_JP_Cedar_Dark_Tex": ("#48372b", 0.66, 0.0),
    "Mat_JP_Vermilion_Lacquer": ("#b8291e", 0.40, 0.04),
    "Mat_JP_Bamboo_Stalk": ("#6e8546", 0.48, 0.0),
    "Mat_JP_Granite_Dark": ("#464b52", 0.78, 0.02),
}


# ---------------------------------------------------------------------------
# Coordinate, Layout & Lightweight Material Helpers
# ---------------------------------------------------------------------------


def _three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def _blender_to_three(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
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


def _resolve_onsen_pivot(layout: dict | None) -> tuple[float, float, float]:
    """Resolve Prop_Onsen_Pool Three.js [x, y, z] pivot from optional layout dict."""
    if isinstance(layout, dict):
        props = layout.get("props")
        if isinstance(props, dict) and "Prop_Onsen_Pool" in props:
            entry = props["Prop_Onsen_Pool"]
            p = entry.get("position") or entry.get("pivot") if isinstance(entry, dict) else entry
            if isinstance(p, (list, tuple)) and len(p) >= 3:
                return (float(p[0]), float(p[1]), float(p[2]))
        elif isinstance(props, list):
            for item in props:
                if isinstance(item, dict) and (item.get("nodeName") or item.get("name")) == "Prop_Onsen_Pool":
                    p = item.get("position") or item.get("pivot")
                    if isinstance(p, (list, tuple)) and len(p) >= 3:
                        return (float(p[0]), float(p[1]), float(p[2]))
    return DEFAULT_ONSEN_PIVOT_THREE


def _get_or_create_material(
    name: str,
    passed_mats: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse canonical material from `passed_mats` or `bpy.data.materials`, else lean Principled BSDF.

    Strictly sets Coat Weight=0, Sheen Weight=0, Specular IOR Level=0.5, IOR=1.5
    so glTF export emits pure `MeshStandardMaterial` with zero KHR extensions.
    """
    if isinstance(passed_mats, dict):
        cand = passed_mats.get(name)
        if cand is not None:
            return cand

    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    hex_col, roughness, metallic = _FALLBACK_SPECS[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = True
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        nt.nodes.clear()
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.new("ShaderNodeOutputMaterial")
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


def _resolve_materials(passed_mats: dict[str, bpy.types.Material] | None) -> dict[str, bpy.types.Material]:
    return {name: _get_or_create_material(name, passed_mats) for name in _FALLBACK_SPECS}


# ---------------------------------------------------------------------------
# BMesh Primitives, UV Projection & Finalization Helpers
# ---------------------------------------------------------------------------


def _xf_matrix(
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
) -> Matrix:
    return Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()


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


def _apply_metric_box_uv(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    default_scale: float = 0.75,
) -> None:
    """Assign world-metric tri-planar UVMap to all faces not tagged with explicit UVs."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    mat_scales = [
        _PBR_UV_SCALE.get(m.name if m is not None else "", default_scale)
        for m in materials
    ]
    bm.normal_update()
    for f in bm.faces:
        if tag_layer is not None and f[tag_layer] == 1:
            continue
        sc = mat_scales[f.material_index] if 0 <= f.material_index < len(mat_scales) else default_scale
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            co = loop.vert.co
            if nz >= nx and nz >= ny:
                loop[uv_layer].uv = (co.x * sc, co.y * sc)
            elif nx >= ny:
                loop[uv_layer].uv = (co.y * sc, co.z * sc)
            else:
                loop[uv_layer].uv = (co.x * sc, co.z * sc)


def _add_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    *,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    sx, sy, sz = float(size[0]), float(size[1]), float(size[2])
    for v in verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    faces = list({f for v in verts for f in v.link_faces})
    xf = _xf_matrix(center, rot)
    bmesh.ops.transform(bm, matrix=xf, verts=verts)
    for f in faces:
        f.material_index = mat_idx
        f.smooth = smooth
    return faces


def _add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    *,
    segments: int = 8,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    scale_xy: tuple[float, float] = (1.0, 1.0),
    mat_idx: int = 0,
    band_mats: Sequence[int] | None = None,
    cap_bottom: bool = True,
    cap_top: bool = True,
    cap_bottom_mat: int | None = None,
    cap_top_mat: int | None = None,
    smooth: bool = True,
) -> list[bmesh.types.BMFace]:
    """Revolve an ordered (radius, z) profile around local +Z with outward CCW winding."""
    xf = _xf_matrix(center, rot)
    sx, sy = float(scale_xy[0]), float(scale_xy[1])
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, z_val in profile_rz:
        ring: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = math.tau * s / segments
            pt = xf @ Vector((math.cos(ang) * rad * sx, math.sin(ang) * rad * sy, z_val))
            ring.append(bm.verts.new(pt))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for bi in range(len(rings) - 1):
        r0, r1 = rings[bi], rings[bi + 1]
        m_i = band_mats[bi] if (band_mats is not None and bi < len(band_mats)) else mat_idx
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = m_i
            f.smooth = smooth
            faces.append(f)

    if cap_bottom and segments >= 3 and profile_rz[0][0] > 1e-5:
        f = bm.faces.new(list(reversed(rings[0])))
        f.material_index = mat_idx if cap_bottom_mat is None else cap_bottom_mat
        f.smooth = False
        faces.append(f)

    if cap_top and segments >= 3 and profile_rz[-1][0] > 1e-5:
        f = bm.faces.new(list(rings[-1]))
        f.material_index = mat_idx if cap_top_mat is None else cap_top_mat
        f.smooth = False
        faces.append(f)

    return faces


def _add_outward_hoop_band(
    bm: bmesh.types.BMesh,
    r_bottom: float,
    r_top: float,
    z_bottom: float,
    z_top: float,
    *,
    segments: int = 8,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a tight open-ended circular tension band with strictly outward radial normals."""
    cx, cy, cz = float(center[0]), float(center[1]), float(center[2])
    r0: list[bmesh.types.BMVert] = []
    r1: list[bmesh.types.BMVert] = []
    for s in range(segments):
        ang = math.tau * s / segments
        ca, sa = math.cos(ang), math.sin(ang)
        r0.append(bm.verts.new((cx + ca * r_bottom, cy + sa * r_bottom, cz + z_bottom)))
        r1.append(bm.verts.new((cx + ca * r_top, cy + sa * r_top, cz + z_top)))

    faces: list[bmesh.types.BMFace] = []
    for s in range(segments):
        sn = (s + 1) % segments
        f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
        f.material_index = mat_idx
        f.smooth = True
        faces.append(f)
    return faces


def _add_rounded_towel(
    bm: bmesh.types.BMesh,
    width_x: float,
    depth_y: float,
    height_z: float,
    *,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot_z: float = 0.0,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Sculpt a plump neatly folded linen towel with rounded U-fold edges (8-pt cross-section)."""
    hx = width_x * 0.5
    hy = depth_y * 0.5
    hz = height_z * 0.5
    r_fold = min(hy * 0.24, hz * 0.72)

    # 8-vertex rounded pill cross-section in local (Y, Z), extruded along X (-hx -> +hx)
    sec_yz = (
        (-hy, -hz * 0.42),
        (-hy + r_fold, -hz),
        (hy - r_fold, -hz),
        (hy, -hz * 0.42),
        (hy, hz * 0.42),
        (hy - r_fold, hz),
        (-hy + r_fold, hz),
        (-hy, hz * 0.42),
    )

    xf = _xf_matrix(center, (0.0, 0.0, rot_z))
    left_ring = [bm.verts.new(xf @ Vector((-hx, py, pz))) for (py, pz) in sec_yz]
    right_ring = [bm.verts.new(xf @ Vector((hx, py, pz))) for (py, pz) in sec_yz]

    faces: list[bmesh.types.BMFace] = []
    n = len(sec_yz)
    for i in range(n):
        inext = (i + 1) % n
        # Outward CCW along +X extrusion
        f = bm.faces.new((left_ring[i], right_ring[i], right_ring[inext], left_ring[inext]))
        f.material_index = mat_idx
        f.smooth = True
        faces.append(f)

    f_l = bm.faces.new(list(reversed(left_ring)))
    f_l.material_index = mat_idx
    f_l.smooth = False
    faces.append(f_l)

    f_r = bm.faces.new(list(right_ring))
    f_r.material_index = mat_idx
    f_r.smooth = False
    faces.append(f_r)
    return faces


def _finalize_detail_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    location: Vector | Sequence[float] = (0.0, 0.0, 0.0),
    rotation: Sequence[float] = (0.0, 0.0, 0.0),
    recalc_closed_only: bool = True,
    outward_open_faces: Sequence[tuple[bmesh.types.BMFace, Vector]] | None = None,
) -> bpy.types.Object:
    """Recalculate outward normals, assign metric UVMap, and link mesh under parent."""
    if recalc_closed_only and len(bm.faces) > 0:
        open_set = {f for f, _ in outward_open_faces} if outward_open_faces else set()
        closed_faces = [f for f in bm.faces if f.is_valid and f not in open_set]
        if closed_faces:
            bmesh.ops.recalc_face_normals(bm, faces=closed_faces)

    bm.normal_update()
    if outward_open_faces:
        for f, axis_origin in outward_open_faces:
            if not f.is_valid:
                continue
            radial = f.calc_center_median() - axis_origin
            radial.z = 0.0
            if radial.length > 1e-6 and f.normal.dot(radial) < 0.0:
                f.normal_flip()
        bm.normal_update()

    _apply_metric_box_uv(bm, materials)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    obj.rotation_euler = Euler(rotation, "XYZ")

    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# Prop 1: 2 Coopered Hinoki Bath Buckets (Oke) + 2 Bath Stools (Koshi-kake)
# ---------------------------------------------------------------------------


def _build_deck_oke_and_stools(
    pivot_bl: Vector,
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build 2 coopered Hinoki buckets w/ twin brass hoops + 2 Hinoki bath stools on SE deck."""
    bm = bmesh.new()
    mat_list = [
        m["Mat_JP_Cedar_Timber"],  # 0: warm Hinoki cypress
        m["Mat_JP_Gold_Brass"],    # 1: brushed brass tension hoops
    ]

    # Object origin sits directly at the SE deck center top (Z = 0.280m), rotated by DECK_ROT_Z,
    # so all local (lx, ly, lz) coordinates align directly to the Hinoki deck planks!
    deck_origin_bl = pivot_bl + Vector((DECK_CX, DECK_CY, DECK_TOP_Z))

    open_hoops: list[tuple[bmesh.types.BMFace, Vector]] = []

    def _add_coopered_oke(lx: float, ly: float) -> None:
        """Hollow 8-stave tapered Hinoki bath bucket (H=14.6cm, R=10.6..13.0cm) + 2 brass hoops."""
        oke_profile = (
            (0.106, 0.000),  # outer base resting cleanly on deck Z=0.280
            (0.130, 0.146),  # outer flared top rim
            (0.116, 0.146),  # inner wooden wall lip
            (0.098, 0.022),  # inner bottom floor
        )
        _add_lathe(
            bm,
            oke_profile,
            segments=8,
            center=(lx, ly, 0.0),
            mat_idx=0,
            cap_bottom=True,
            cap_top=True,
            smooth=True,
        )
        # Twin brushed-brass cooperage tension hoops hugging the outer stave taper
        axis_ref = Vector((lx, ly, 0.0))
        for z_lo, z_hi in ((0.028, 0.044), (0.096, 0.112)):
            # Exact outer wall radius at z_lo / z_hi + 4.2mm proud thickness for crisp twilight glint
            r_lo = 0.106 + (0.130 - 0.106) * (z_lo / 0.146) + 0.0042
            r_hi = 0.106 + (0.130 - 0.106) * (z_hi / 0.146) + 0.0042
            h_faces = _add_outward_hoop_band(
                bm,
                r_lo,
                r_hi,
                z_lo,
                z_hi,
                segments=8,
                center=(lx, ly, 0.0),
                mat_idx=1,
            )
            for f in h_faces:
                open_hoops.append((f, axis_ref))

    def _add_bath_stool(lx: float, ly: float, yaw_local: float) -> None:
        """Traditional Hinoki bathhouse stool (koshi-kake: 32cm x 20cm x 23cm) w/ twin slats & splayed legs."""
        cy_rot = math.cos(yaw_local)
        sy_rot = math.sin(yaw_local)

        def _sl(dx: float, dy: float, dz: float) -> tuple[float, float, float]:
            return (lx + dx * cy_rot - dy * sy_rot, ly + dx * sy_rot + dy * cy_rot, dz)

        # Twin wide Hinoki seat planks with classic 1.8cm central bathhouse finger-lift slot
        for py in (-0.052, 0.052):
            _add_box(
                bm,
                (0.320, 0.086, 0.026),
                center=_sl(0.0, py, 0.217),
                rot=(0.0, 0.0, yaw_local),
                mat_idx=0,
                smooth=False,
            )

        # Twin splayed A-frame Hinoki end-leg panels (grounded flush at lz = 0.000)
        tilt = math.radians(6.5)
        for side in (-1.0, 1.0):
            _add_box(
                bm,
                (0.026, 0.172, 0.210),
                center=_sl(side * 0.114, 0.0, 0.105),
                rot=(0.0, -side * tilt, yaw_local),
                mat_idx=0,
                smooth=False,
            )

        # Recessed horizontal Hinoki tie-stretcher bracing both legs
        _add_box(
            bm,
            (0.212, 0.030, 0.044),
            center=_sl(0.0, 0.0, 0.090),
            rot=(0.0, 0.0, yaw_local),
            mat_idx=0,
            smooth=False,
        )

    # Pair A (Poolside NW deck edge — clear of existing oke (-0.62, +0.16) & NE changing rack corner)
    _add_coopered_oke(-0.76, 0.46)
    _add_bath_stool(-0.22, 0.42, math.radians(10.0))

    # Pair B (Front-south deck zone — clear of existing stool (+0.64, +0.10), boulder bi=14 & Path_Yukimi_07)
    _add_coopered_oke(-0.22, -0.34)
    _add_bath_stool(0.18, -0.36, math.radians(-14.0))

    return _finalize_detail_mesh(
        bm,
        "Detail_17_Deck_Oke_Stools",
        mat_list,
        parent,
        location=deck_origin_bl,
        rotation=(0.0, 0.0, DECK_ROT_Z),
        recalc_closed_only=True,
        outward_open_faces=open_hoops,
    )


# ---------------------------------------------------------------------------
# Prop 2: Folded Cream Linen Tenugui Towel Stack on Smooth Stone Ledge
# ---------------------------------------------------------------------------


def _build_towel_ledge_stack(
    pivot_bl: Vector,
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build smoothly dressed basalt stone ledge + 3-tier folded cream linen tenugui towel stack."""
    bm = bmesh.new()
    mat_list = [
        m["Mat_JP_Granite_Dark"],   # 0: smooth carved basalt dressing stone ledge
        m["Mat_JP_Cream_Plaster"],  # 1: folded warm-cream linen tenugui bath towels
    ]

    # Centered directly atop the flat South-SW rim boulder (`bi=13`, measured ray_z = 0.38..0.41m, nz = 0.994)
    ledge_origin_bl = pivot_bl + Vector((-0.48, -1.74, 0.432))

    # Smoothly dressed 6-sided bevelled basalt dressing slab:
    # extends down to local z = -0.092m (world 0.340m) to seat solidly into boulder top with zero gap,
    # tapering cleanly up to a crisp flat table plane at local z = 0.000m (world 0.432m).
    ledge_profile = (
        (1.04, -0.092),
        (0.88, 0.000),
    )
    _add_lathe(
        bm,
        ledge_profile,
        segments=6,
        center=(0.0, 0.0, 0.0),
        rot=(0.0, 0.0, math.radians(16.0)),
        scale_xy=(0.225, 0.162),
        mat_idx=0,
        cap_bottom=True,
        cap_top=True,
        smooth=False,
    )

    # 3-tier neatly folded stack of plump cream linen tenugui towels resting cleanly on z = 0.000
    towel_specs = (
        # (dx, dy, base_z, w_x, d_y, h_z, yaw_deg)
        (0.000, 0.000, 0.000, 0.258, 0.172, 0.036, 14.0),
        (0.004, -0.004, 0.035, 0.248, 0.166, 0.035, 8.0),
        (-0.003, 0.004, 0.069, 0.236, 0.158, 0.034, 21.0),
    )
    for dx, dy, base_z, wx, dy_s, hz_s, yaw_deg in towel_specs:
        _add_rounded_towel(
            bm,
            wx,
            dy_s,
            hz_s,
            center=(dx, dy, base_z + hz_s * 0.5),
            rot_z=math.radians(yaw_deg),
            mat_idx=1,
        )

    return _finalize_detail_mesh(
        bm,
        "Detail_17_Towel_Ledge_Stack",
        mat_list,
        parent,
        location=ledge_origin_bl,
        rotation=(0.0, 0.0, 0.0),
    )


# ---------------------------------------------------------------------------
# Prop 3: Floating Lacquered Sake Tray (Ukibune) + Tokkuri & 2 Ochoko Cups
# ---------------------------------------------------------------------------


def _build_floating_sake_tray(
    pivot_bl: Vector,
    dynamic_parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build buoyant lacquered wooden sake tray parented to `Ukibune_Sake_Tray_Pivot` at waterline Y=0.22m."""
    bm = bmesh.new()
    mat_list = [
        m["Mat_JP_Cedar_Dark_Tex"],    # 0: outer dark-cedar buoyant boat hull
        m["Mat_JP_Vermilion_Lacquer"], # 1: gleaming vermilion lacquer serving deck & accents
        m["Mat_JP_Cream_Plaster"],     # 2: glazed cream-stoneware tokkuri flask & ochoko cups
    ]

    # Open hero water center (`local (+0.10, -0.08)` -> >= 0.50m clear of all 6 Yuzu & streams!)
    # Empty pivot `Ukibune_Sake_Tray_Pivot` sits at exact waterline Z = 0.220m (Three.js Y = 0.220m)
    # under `Japan_Dynamic`; local tray mesh vertices are centered at (0, 0, 0) for physical bobbing/rocking!
    tray_origin_bl = pivot_bl + Vector((0.10, -0.08, ONSEN_WATER_Z))
    tray_yaw = math.radians(26.0)

    tray_pivot = bpy.data.objects.new("Ukibune_Sake_Tray_Pivot", None)
    tray_pivot.location = Vector(tray_origin_bl)
    tray_pivot.rotation_euler = Euler((0.0, 0.0, tray_yaw), "XYZ")
    tray_pivot.scale = Vector((1.0, 1.0, 1.0))
    tray_pivot.empty_display_type = "PLAIN_AXES"
    tray_pivot.empty_display_size = 0.22
    scene = bpy.context.scene
    if tray_pivot.name not in scene.collection.objects:
        scene.collection.objects.link(tray_pivot)
    tray_pivot.parent = dynamic_parent
    tray_pivot.matrix_parent_inverse = Matrix.Identity(4)

    # 1. Buoyant Ukibune Boat-Shaped Lacquered Tray (0.44m L x 0.27m W)
    # Local z=0.000 is exact Onsen water plane (0.220m); keel floats submerged at -0.012m,
    # inner vermilion bed sits dry above water at +0.018m, raised lacquer rim reaches +0.044m.
    boat_pts_xy = (
        (-0.220, 0.000),   # stern tip
        (-0.145, -0.122),
        (0.145, -0.122),
        (0.220, 0.000),    # bow tip
        (0.145, 0.122),
        (-0.145, 0.122),
    )
    # 4 closed rings forming a watertight hollow boat tray:
    # ring 0: submerged outer keel (-0.012m)
    # ring 1: outer gunwale rim (+0.044m, gently lifted +6mm at bow/stern tips!)
    # ring 2: inner gunwale lip (+0.044m, inset 18mm)
    # ring 3: recessed inner vermilion serving deck (+0.018m)
    ring_defs = (
        (0.84, -0.012, 0.000),
        (1.03, 0.042, 0.006),
        (0.89, 0.042, 0.005),
        (0.85, 0.018, 0.000),
    )
    boat_rings: list[list[bmesh.types.BMVert]] = []
    for scale_r, z_base, tip_lift in ring_defs:
        ring: list[bmesh.types.BMVert] = []
        for px, py in boat_pts_xy:
            is_tip = 1.0 if abs(py) < 1e-4 else 0.0
            ring.append(bm.verts.new((px * scale_r, py * scale_r, z_base + tip_lift * is_tip)))
        boat_rings.append(ring)

    # Connect rings: outer hull (cedar_dark), top gunwale rim (vermilion), inner wall (vermilion)
    n_b = len(boat_pts_xy)
    band_materials = (0, 1, 1)
    for bi in range(3):
        r0, r1 = boat_rings[bi], boat_rings[bi + 1]
        m_i = band_materials[bi]
        for s in range(n_b):
            sn = (s + 1) % n_b
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = m_i
            f.smooth = False
    # Submerged keel bottom cap (cedar_dark) & inner serving deck floor (vermilion)
    f_keel = bm.faces.new(list(reversed(boat_rings[0])))
    f_keel.material_index = 0
    f_keel.smooth = False
    f_deck = bm.faces.new(list(boat_rings[3]))
    f_deck.material_index = 1
    f_deck.smooth = False

    deck_z = 0.018

    # 2. Ceramic Tokkuri Sake Flask resting cleanly at deck_z (+0.018m -> +0.194m)
    # Graceful hourglass lathe (segments=7) with vermilion glaze accent band around upper shoulder!
    tokkuri_profile = (
        (0.028, deck_z + 0.000),
        (0.052, deck_z + 0.056),
        (0.049, deck_z + 0.098),
        (0.018, deck_z + 0.146),
        (0.026, deck_z + 0.176),
        (0.015, deck_z + 0.164),
    )
    _add_lathe(
        bm,
        tokkuri_profile,
        segments=7,
        center=(-0.068, 0.012, 0.0),
        mat_idx=2,
        band_mats=(2, 1, 2, 2, 2),  # vermilion ceramic shoulder stripe (0 extra tris!)
        cap_bottom=True,
        cap_top=True,
        cap_bottom_mat=2,
        cap_top_mat=0,  # dark interior mouth bore
        smooth=True,
    )

    # 3. Two Tiny Hollow Ceramic Ochoko Sake Cups resting cleanly at deck_z
    ochoko_profile = (
        (0.018, deck_z + 0.000),
        (0.031, deck_z + 0.044),
        (0.024, deck_z + 0.044),
        (0.015, deck_z + 0.014),
    )
    for cx, cy in ((0.058, -0.038), (0.092, 0.036)):
        _add_lathe(
            bm,
            ochoko_profile,
            segments=6,
            center=(cx, cy, 0.0),
            mat_idx=2,
            band_mats=(2, 1, 1),  # cream porcelain exterior w/ vermilion lacquer inner rim & bowl!
            cap_bottom=True,
            cap_top=True,
            cap_bottom_mat=2,
            cap_top_mat=1,
            smooth=True,
        )

    return _finalize_detail_mesh(
        bm,
        "Detail_17_Floating_Sake_Tray",
        mat_list,
        tray_pivot,
        location=(0.0, 0.0, 0.0),
        rotation=(0.0, 0.0, 0.0),
    )


# ---------------------------------------------------------------------------
# Prop 4: Carved Basalt & Thick Bamboo Hot-Spring Water Spout (Yu-guchi)
# ---------------------------------------------------------------------------


def _build_yuguchi_water_spout(
    pivot_bl: Vector,
    parent: bpy.types.Object,
    m: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build carved basalt spring headstone & thick hollow bamboo yu-guchi spout on rear rim."""
    bm = bmesh.new()
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_uv_tag(bm)
    mat_list = [
        m["Mat_JP_Granite_Dark"],   # 0: carved volcanic basalt spring monolith & cap
        m["Mat_JP_Bamboo_Stalk"],   # 1: thick Moso bamboo hot-spring spout
        m["Mat_JP_Cedar_Dark_Tex"], # 2: dark cedar twin-post support crutch & rope lashing
    ]

    # Nestled into the open North-NE boulder rim cleft (`local (+0.62, +1.86)`):
    # - Framed cleanly between rear boulders `bi=4` (West) and `bi=3` (East), clearly visible past Noren
    # - ~0.50m inside Takegaki bamboo fence (`r_fence = 0.80`)
    # - 2.28m clear of existing NW spout; pours cleanly toward `(+0.36, +1.08, 0.22)`
    spout_origin_bl = pivot_bl + Vector((0.62, 1.86, 0.0))
    # Rotate local -Y (pouring direction) to aim directly from (+0.62, +1.86) -> (+0.36, +1.08)
    pour_vec = Vector((0.36 - 0.62, 1.08 - 1.86))
    # For local -Y to point along pour_vec: yaw = atan2(dx, -dy)
    spout_yaw = math.atan2(pour_vec.x, -pour_vec.y)

    # 1. Carved Volcanic Basalt Spring Monolith (natural chiselled hexagonal volcanic stone, z=-0.12..0.60m)
    mono_profile = (
        (1.10, -0.120),
        (0.86, 0.600),
    )
    _add_lathe(
        bm,
        mono_profile,
        segments=6,
        center=(0.0, 0.06, 0.0),
        rot=(0.0, 0.0, math.radians(15.0)),
        scale_xy=(0.33, 0.25),
        mat_idx=0,
        cap_bottom=True,
        cap_top=True,
        smooth=False,
    )
    # Twin carved basalt cheek-stones cradling the bamboo spout intake
    for sx in (-0.140, 0.140):
        _add_box(bm, (0.115, 0.30, 0.17), center=(sx, 0.05, 0.66), rot=(0.0, sx * 0.6, 0.0), mat_idx=0, smooth=False)
    # Hand-chiselled tapered hexagonal volcanic capstone crowning the spout head (organic Kyoto stone!)
    cap_profile = (
        (1.02, 0.735),
        (0.82, 0.845),
    )
    _add_lathe(
        bm,
        cap_profile,
        segments=6,
        center=(0.0, 0.05, 0.0),
        rot=(0.0, 0.0, math.radians(22.0)),
        scale_xy=(0.28, 0.23),
        mat_idx=0,
        cap_bottom=True,
        cap_top=True,
        smooth=False,
    )
    # Low waterline volcanic apron stone anchoring the twin support crutch cleanly at the pool edge
    apron_profile = (
        (1.06, -0.120),
        (0.92, 0.245),
    )
    _add_lathe(
        bm,
        apron_profile,
        segments=6,
        center=(0.0, -0.34, 0.0),
        rot=(0.0, 0.0, math.radians(8.0)),
        scale_xy=(0.24, 0.17),
        mat_idx=0,
        cap_bottom=True,
        cap_top=True,
        smooth=False,
    )

    # 2. Thick Hollow Moso Bamboo Hot-Spring Spout (yu-guchi) running along local -Y with 17-deg pitch!
    # Rear intake embedded cleanly inside basalt cradle at (0, +0.15, 0.69),
    # pouring diagonally down-forward to bevel-cut tip at (0, -0.71, 0.42).
    p_start = Vector((0.0, 0.15, 0.69))
    p_end = Vector((0.0, -0.71, 0.42))
    axis = (p_end - p_start).normalized()
    spout_len = (p_end - p_start).length
    right_ax = Vector((1.0, 0.0, 0.0))
    up_ax = right_ax.cross(axis).normalized()
    if up_ax.z < 0.0:
        up_ax = -up_ax

    r_out = 0.072
    r_in = 0.054
    segs = 6

    # Axial rings along outer shaft: rear -> node swell -> mid -> diagonal chisel-cut front lip!
    # Diagonal chisel cut extends the lower half of the bamboo lip forward by +5.5cm like an authentic yu-guchi!
    outer_ring_specs = (
        (0.00, r_out * 1.02, 0.000),        # rear inside basalt
        (spout_len * 0.44, r_out * 1.00, 0.000),  # before bamboo node
        (spout_len * 0.50, r_out * 1.11, 0.000),  # raised bamboo culm node ridge!
        (spout_len * 0.56, r_out * 0.99, 0.000),  # after bamboo node
        (spout_len, r_out * 0.96, 0.055),         # diagonal chisel-cut pouring lip!
    )
    outer_rings: list[list[bmesh.types.BMVert]] = []
    for dist_a, rad, bevel_shift in outer_ring_specs:
        ring: list[bmesh.types.BMVert] = []
        for s in range(segs):
            ang = math.tau * s / segs
            ca, sa = math.cos(ang), math.sin(ang)
            # Bottom of pipe (sa < 0) protrudes further along `axis` for authentic open pouring spout
            shift = -sa * bevel_shift
            pt = p_start + axis * (dist_a + shift) + (right_ax * ca + up_ax * sa) * rad
            ring.append(bm.verts.new(pt))
        outer_rings.append(ring)

    # Inner hollow bore rings (front bevel lip -> deep recessed dark interior bore)
    inner_front_ring: list[bmesh.types.BMVert] = []
    inner_deep_ring: list[bmesh.types.BMVert] = []
    for s in range(segs):
        ang = math.tau * s / segs
        ca, sa = math.cos(ang), math.sin(ang)
        shift = -sa * 0.055
        inner_front_ring.append(
            bm.verts.new(p_start + axis * (spout_len + shift) + (right_ax * ca + up_ax * sa) * r_in)
        )
        inner_deep_ring.append(
            bm.verts.new(p_start + axis * (spout_len * 0.62) + (right_ax * ca + up_ax * sa) * (r_in * 0.92))
        )

    bamboo_faces: list[bmesh.types.BMFace] = []
    # Outer bamboo shaft bands
    for bi in range(len(outer_rings) - 1):
        r0, r1 = outer_rings[bi], outer_rings[bi + 1]
        for s in range(segs):
            sn = (s + 1) % segs
            f = bm.faces.new((r0[s], r1[s], r1[sn], r0[sn]))
            f.material_index = 1
            f.smooth = True
            bamboo_faces.append(f)

    # Front cut annular bamboo wall rim
    r_front = outer_rings[-1]
    for s in range(segs):
        sn = (s + 1) % segs
        f = bm.faces.new((r_front[s], inner_front_ring[s], inner_front_ring[sn], r_front[sn]))
        f.material_index = 1
        f.smooth = False
        bamboo_faces.append(f)

    # Hollow inner throat bore + recessed inner septum plug
    for s in range(segs):
        sn = (s + 1) % segs
        f = bm.faces.new((inner_front_ring[s], inner_deep_ring[s], inner_deep_ring[sn], inner_front_ring[sn]))
        f.material_index = 2  # dark shadowed wet bamboo interior bore
        f.smooth = True

    f_plug = bm.faces.new(list(inner_deep_ring))
    f_plug.material_index = 2
    f_plug.smooth = False

    f_rear = bm.faces.new(list(reversed(outer_rings[0])))
    f_rear.material_index = 1
    f_rear.smooth = False
    bamboo_faces.append(f_rear)

    # Tag single-culm cylindrical UVs on the bamboo spout so Japan_Bamboo_Albedo maps cleanly
    u_base = (3 + 0.12) / 14.0
    u_span = 0.76 / 14.0
    for f in bamboo_faces:
        f[tag_layer] = 1
        for loop in f.loops:
            rel = loop.vert.co - p_start
            v_along = rel.dot(axis) * 0.70
            rx = rel.dot(right_ax)
            ry = rel.dot(up_ax)
            ang = math.atan2(ry, rx)
            t = abs(((ang / math.pi) + 1.0) % 2.0 - 1.0)
            loop[uv_layer].uv = (u_base + t * u_span, v_along)

    # 3. Dark-Cedar Twin-Post Support Crutch (`uma`) & Hemp Rope Binding Collar
    # Anchored cleanly into the waterline basalt apron stone beneath the spout
    crutch_y = -0.34
    crutch_z_top = 0.50
    for side in (-1.0, 1.0):
        _add_box(
            bm,
            (0.042, 0.042, 0.46),
            center=(side * 0.096, crutch_y, crutch_z_top - 0.19),
            rot=(0.0, side * math.radians(13.0), 0.0),
            mat_idx=2,
            smooth=False,
        )
    # Cross-tie bar & dark hemp lashing saddle cradling the bamboo pipe
    _add_box(bm, (0.21, 0.056, 0.046), center=(0.0, crutch_y, crutch_z_top - 0.025), mat_idx=2, smooth=False)

    return _finalize_detail_mesh(
        bm,
        "Detail_17_YuGuchi_Spout",
        mat_list,
        parent,
        location=spout_origin_bl,
        rotation=(0.0, 0.0, spout_yaw),
    )


# ---------------------------------------------------------------------------
# Public Module Contract
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict | None,
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material] | None = None,
) -> list[bpy.types.Object]:
    """Build Onsen Bathhouse micro-detail clusters (`Japan_Static`) & `Ukibune_Sake_Tray_Pivot` (`Japan_Dynamic`).

    Args:
        layout: Optional parsed `japan_layout.json` dict (or None for canonical Onsen pivot).
        groups: Canonical Empty parent groups dict (`Japan_Static` and `Japan_Dynamic`).
        mats: Optional pre-built materials dict; falls back to `bpy.data.materials.get(name)`
            then lean Principled BSDF (`Coat=0, Sheen=0, Specular IOR=0.5`).

    Returns:
        List of created `Detail_17_*` Blender mesh objects.
    """
    parent = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if parent is None:
        parent = bpy.data.objects.get("Japan_Static")
        if parent is None:
            parent = bpy.data.objects.new("Japan_Static", None)
            bpy.context.scene.collection.objects.link(parent)
        if isinstance(groups, dict):
            groups["Japan_Static"] = parent

    dynamic_parent = groups.get("Japan_Dynamic") if isinstance(groups, dict) else None
    if dynamic_parent is None:
        dynamic_parent = bpy.data.objects.get("Japan_Dynamic")
        if dynamic_parent is None:
            dynamic_parent = bpy.data.objects.new("Japan_Dynamic", None)
            bpy.context.scene.collection.objects.link(dynamic_parent)
        if isinstance(groups, dict):
            groups["Japan_Dynamic"] = dynamic_parent

    pivot_three = _resolve_onsen_pivot(layout)
    pivot_bl = _three_to_blender(pivot_three)
    mat_map = _resolve_materials(mats)

    created = [
        _build_deck_oke_and_stools(pivot_bl, parent, mat_map),
        _build_towel_ledge_stack(pivot_bl, parent, mat_map),
        _build_floating_sake_tray(pivot_bl, dynamic_parent, mat_map),
        _build_yuguchi_water_spout(pivot_bl, parent, mat_map),
    ]
    return created


# ---------------------------------------------------------------------------
# Standalone Self-Test & Geometry Validator
# ---------------------------------------------------------------------------


def _count_tris(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _world_bbox(objs: Sequence[bpy.types.Object]) -> tuple[Vector, Vector]:
    pts: list[Vector] = []
    for obj in objs:
        if obj.type != "MESH" or obj.data is None:
            continue
        mw = obj.matrix_world
        for corner in obj.bound_box:
            pts.append(mw @ Vector(corner))
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return mn, mx


def _validate_detail_objects(objs: Sequence[bpy.types.Object]) -> None:
    total_tris = 0
    for obj in objs:
        assert obj.name.startswith("Detail_17_"), f"Bad object name: {obj.name}"
        if obj.name == "Detail_17_Floating_Sake_Tray":
            assert obj.parent is not None and obj.parent.name == "Ukibune_Sake_Tray_Pivot", (
                f"Floating sake tray must be parented under Ukibune_Sake_Tray_Pivot, got {obj.parent}"
            )
            assert obj.parent.parent is not None and obj.parent.parent.name == "Japan_Dynamic", (
                f"Ukibune_Sake_Tray_Pivot must be parented under Japan_Dynamic, got {obj.parent.parent}"
            )
            assert obj.location.length < 1e-6, f"Detail_17_Floating_Sake_Tray local location not zero: {obj.location}"
            assert abs(obj.parent.matrix_world.translation.z - ONSEN_WATER_Z) < 1e-5, (
                f"Ukibune_Sake_Tray_Pivot Z={obj.parent.matrix_world.translation.z} != {ONSEN_WATER_Z}"
            )
        else:
            assert obj.parent is not None and obj.parent.name == "Japan_Static", f"Bad parent: {obj.name}"
        mesh = obj.data
        assert mesh is not None and len(mesh.polygons) > 0, f"Empty mesh: {obj.name}"
        assert mesh.uv_layers.get("UVMap") is not None, f"Missing UVMap: {obj.name}"

        # Validate lean Principled BSDF properties (Coat=0, Sheen=0, Specular IOR=0.5)
        for mat in mesh.materials:
            assert mat is not None and mat.node_tree is not None
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            assert bsdf is not None, f"Missing Principled BSDF on {mat.name}"
            for sock_name, expected in (("Coat Weight", 0.0), ("Sheen Weight", 0.0), ("Specular IOR Level", 0.5)):
                sock = bsdf.inputs.get(sock_name)
                if sock is not None:
                    val = float(sock.default_value)
                    assert abs(val - expected) < 1e-4, f"{mat.name} {sock_name}={val} != {expected}"

        # Check closed-shell signed volume > 0 (outward normals) per connected component
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bm.faces.ensure_lookup_table()
        bm.faces.index_update()
        bm.normal_update()
        visited: set[int] = set()
        for f in bm.faces:
            if f.index in visited:
                continue
            comp: list[bmesh.types.BMFace] = []
            stack = [f]
            visited.add(f.index)
            while stack:
                cur = stack.pop()
                comp.append(cur)
                for e in cur.edges:
                    for lf in e.link_faces:
                        if lf.index not in visited:
                            visited.add(lf.index)
                            stack.append(lf)
            is_closed = all(len(e.link_faces) == 2 for cf in comp for e in cf.edges)
            if is_closed:
                # Signed volume of closed component via divergence theorem
                vol = 0.0
                for cf in comp:
                    vs = [v.co for v in cf.verts]
                    v0 = vs[0]
                    for i in range(1, len(vs) - 1):
                        vol += v0.dot((vs[i] - v0).cross(vs[i + 1] - v0)) / 6.0
                assert vol > 0.0, f"Inverted normals (signed vol={vol:.6f}) in {obj.name}"
        bm.free()

        tris = _count_tris(obj)
        total_tris += tris
        mn, mx = _world_bbox([obj])
        t_min = _blender_to_three((mn.x, mx.y, mn.z))
        t_max = _blender_to_three((mx.x, mn.y, mx.z))
        # Strict outside Cabin Cutout check: X[-8.02..8.02], Z[-7.52..7.52]
        in_x = t_min[0] <= 8.02 and t_max[0] >= -8.02
        in_z = t_min[2] <= 7.52 and t_max[2] >= -7.52
        assert not (in_x and in_z), f"{obj.name} penetrates Cabin Cutout!"
        print(
            f"  [OK] {obj.name:28s} tris={tris:3d}  "
            f"three_bbox=([{t_min[0]:.2f},{t_max[0]:.2f}], [{t_min[1]:.2f},{t_max[1]:.2f}], [{t_min[2]:.2f},{t_max[2]:.2f}])"
        )

    assert 500 <= total_tris <= 850, f"Tri count {total_tris} outside required [500, 850]!"
    mn_all, mx_all = _world_bbox(objs)
    t_min_all = _blender_to_three((mn_all.x, mx_all.y, mn_all.z))
    t_max_all = _blender_to_three((mx_all.x, mn_all.y, mx_all.z))
    print(
        f"Detail 17 TOTAL: {len(objs)} objects, {total_tris} tris (budget 500-850)\n"
        f"  Blender BBox: min=({mn_all.x:.3f}, {mn_all.y:.3f}, {mn_all.z:.3f}) "
        f"max=({mx_all.x:.3f}, {mx_all.y:.3f}, {mx_all.z:.3f})\n"
        f"  Three.js BBox: X[{t_min_all[0]:.3f}, {t_max_all[0]:.3f}] "
        f"Y[{t_min_all[1]:.3f}, {t_max_all[1]:.3f}] Z[{t_min_all[2]:.3f}, {t_max_all[2]:.3f}]"
    )


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    root_static = bpy.data.objects.new("Japan_Static", None)
    bpy.context.scene.collection.objects.link(root_static)
    root_dynamic = bpy.data.objects.new("Japan_Dynamic", None)
    bpy.context.scene.collection.objects.link(root_dynamic)
    objs = build_detail(None, {"Japan_Static": root_static, "Japan_Dynamic": root_dynamic})
    bpy.context.view_layer.update()
    _validate_detail_objects(objs)
