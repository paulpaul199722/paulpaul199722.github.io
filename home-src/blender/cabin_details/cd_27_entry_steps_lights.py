"""Blender 5.3 Micro-Detail Pack CD_27: Entry Stone Steps & Garden Bollard Craft.

Upgrades the front volcanic-basalt entry steps and all 8 architectural garden bollards
(`Bollard_01..08`) inside the 16m x 15m Nordic Cabin diorama without altering
`Prop_Garden_Lights` pivots or occluding `Emissive_Step_LED_*` / `Emissive_Bollard_*`:

1. `CD_27_Bollard_Louvers` (parented to `Cabin_Static`, `Mat_Anodized_Dark` + `Mat_Brushed_Brass`):
   - Concentric 8-sided blackened-steel upper anti-glare visor collars wrapping each bollard
     top cap strictly above the glowing amber lantern glass (`Y >= 0.5973m > 0.5955m`).
   - Concentric 8-sided blackened-steel lower gallery bounce/louver collars wrapping each
     bollard neck strictly below the glowing amber core (`Y <= 0.4800m < 0.4845m`).
   - Beveled hexagonal plinth base rings grounded flush into gravel & `step_apron` with
     opposing machined brushed-brass anchor bolt studs per bollard.

2. `CD_27_Steps_Drainage_Moss` (parented to `Cabin_Static`, `Mat_Garden_Edging` +
   `Mat_Basalt_Charcoal` + `Mat_Yard_Moss`):
   - Four slim recessed dark-steel architectural L-trough drainage edge channels (with dark
     volcanic basalt recessed beds) tucked beneath the cantilevered outer cheeks of
     `step_upper` and `step_lower` (West & East flanks), strictly clear of the flanking
     Carex/fern roots, West stepping stone (`X <= -3.126`), `Cabin_Deck` (`Z <= 4.80`),
     `Prop_String_Lights` posts, and all 3 `Emissive_Step_LED_*` under-tread ribbons.
   - Ten smooth-shaded water-worn volcanic-basalt drainage cobbles nestled end-to-end inside
     the 4 recessed troughs.
   - Four low organic pillowed moss cushions hugging the uncovered base stone crevices
     between `step_lower` / `step_apron` flagstones and surrounding yard gravel at `Y = 0.0`.

Coordinate contract (canonical `cabin_layout.json`):
    Three.js (+X right, +Y up, +Z front) -> Blender (+X right, -Z front, +Y up):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Vector


MODULE_NAME = "cd_27_entry_steps_lights"
TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

# Material specifications: (canonical Blender name, optional alias keys, fallback hex, roughness, metallic)
_MAT_SPECS: dict[str, tuple[tuple[str, ...], str, float, float]] = {
    "Mat_Anodized_Dark": (("anodized_dark", "steel_black"), "#16171b", 0.28, 0.88),
    "Mat_Brushed_Brass": (("brushed_brass", "brass"), "#c99b56", 0.24, 0.92),
    "Mat_Garden_Edging": (("bed_edging", "garden_edging"), "#16191f", 0.42, 0.78),
    "Mat_Basalt_Charcoal": (("basalt_charcoal",), "#121418", 0.84, 0.0),
    "Mat_Yard_Moss": (("moss", "yard_moss"), "#1a291e", 0.90, 0.0),
}


# ---------------------------------------------------------------------------
# Coordinate, Deterministic Hash & Material Helpers
# ---------------------------------------------------------------------------


def _t2b(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def _hash_float(seed: int) -> float:
    """Deterministic pseudo-random float in [0, 1) without mutating global RNG state."""
    n = (seed * 1103515245 + 12345) & 0x7FFFFFFF
    n = ((n >> 16) ^ (n * 2654435761)) & 0x7FFFFFFF
    return (n % 1000003) / 1000003.0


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


def _resolve_material(
    name: str,
    materials: dict[str, Any] | None,
) -> bpy.types.Material:
    """Reuse an existing lightweight cabin material or create a lean Principled BSDF fallback."""
    aliases, hex_color, roughness, metallic = _MAT_SPECS[name]

    if isinstance(materials, dict):
        cand = materials.get(name)
        if isinstance(cand, bpy.types.Material):
            return cand
        for alias in aliases:
            cand = materials.get(alias)
            if isinstance(cand, bpy.types.Material):
                return cand

    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    # Standalone fallback: strictly Principled BSDF with Coat=0.0, Sheen=0.0, Specular IOR Level=0.5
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

    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


def _ensure_group(groups: dict[str, Any], name: str) -> bpy.types.Object:
    obj = groups.get(name) or bpy.data.objects.get(name)
    if obj is None:
        obj = bpy.data.objects.new(name, None)
        obj.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(obj)
    groups[name] = obj
    return obj


def _link_like_parent(obj: bpy.types.Object, parent: bpy.types.Object) -> None:
    if parent.users_collection:
        for col in parent.users_collection:
            if obj.name not in col.objects:
                col.objects.link(obj)
    elif obj.name not in bpy.context.scene.collection.objects:
        bpy.context.scene.collection.objects.link(obj)


def _remove_existing_object(name: str) -> None:
    old = bpy.data.objects.get(name)
    if old is not None:
        mesh_data = old.data if old.type == "MESH" else None
        bpy.data.objects.remove(old, do_unlink=True)
        if mesh_data is not None and mesh_data.users == 0:
            bpy.data.meshes.remove(mesh_data)


def _apply_metric_box_uv(bm: bmesh.types.BMesh, scale: float = 1.0) -> None:
    """Assign world-metric tri-planar box-projected UVs into `UVMap`."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x * scale, co.y * scale
            elif ay >= ax and ay >= az:
                u, v = co.x * scale, co.z * scale
            else:
                u, v = co.y * scale, co.z * scale
            loop[uv_layer].uv = (u, v)


def _finalize_mesh(
    name: str,
    bm: bmesh.types.BMesh,
    parent: bpy.types.Object,
    mats: Sequence[bpy.types.Material],
    *,
    uv_scale: float = 1.0,
) -> bpy.types.Object:
    """Recalculate outward normals, assign metric UVMap, and create/link object."""
    _remove_existing_object(name)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.normal_update()
    _apply_metric_box_uv(bm, scale=uv_scale)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in mats:
        mesh.materials.append(mat)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    _link_like_parent(obj, parent)
    obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# BMesh Geometric Primitives (Closed Watertight Manifolds, Zero Float)
# ---------------------------------------------------------------------------


def _add_bipyramid_collar_t(
    bm: bmesh.types.BMesh,
    cx: float,
    cz: float,
    radius: float,
    y_bot: float,
    y_rim: float,
    y_top: float,
    *,
    segments: int = 6,
    angle_offset: float = 0.0,
    mat_idx: int = 0,
    smooth: bool = False,
) -> None:
    """Add a closed watertight N-sided conical louver/plinth collar (`2*N` tris)."""
    v_top = bm.verts.new(_t2b(cx, y_top, cz))
    v_bot = bm.verts.new(_t2b(cx, y_bot, cz))
    ring: list[bmesh.types.BMVert] = []
    for k in range(segments):
        ang = angle_offset + (k / segments) * math.tau
        px = cx + math.cos(ang) * radius
        pz = cz + math.sin(ang) * radius
        ring.append(bm.verts.new(_t2b(px, y_rim, pz)))

    for k in range(segments):
        kn = (k + 1) % segments
        f_up = bm.faces.new((ring[k], ring[kn], v_top))
        f_up.material_index = mat_idx
        f_up.smooth = smooth
        f_dn = bm.faces.new((ring[kn], ring[k], v_bot))
        f_dn.material_index = mat_idx
        f_dn.smooth = smooth


def _add_anchor_bolt_stud_t(
    bm: bmesh.types.BMesh,
    cx: float,
    cz: float,
    y_base: float,
    y_apex: float,
    radius: float,
    *,
    yaw: float = 0.0,
    mat_idx: int = 1,
) -> None:
    """Add a closed 3-sided machined brass anchor bolt cap (`4` tris)."""
    base_verts: list[bmesh.types.BMVert] = []
    for k in range(3):
        ang = yaw + (k / 3.0) * math.tau
        px = cx + math.cos(ang) * radius
        pz = cz + math.sin(ang) * radius
        base_verts.append(bm.verts.new(_t2b(px, y_base, pz)))
    v_top = bm.verts.new(_t2b(cx, y_apex, cz))

    # Bottom cap + 3 pitched facets
    f_bot = bm.faces.new((base_verts[2], base_verts[1], base_verts[0]))
    f_bot.material_index = mat_idx
    f_bot.smooth = False
    for k in range(3):
        kn = (k + 1) % 3
        f_side = bm.faces.new((base_verts[k], base_verts[kn], v_top))
        f_side.material_index = mat_idx
        f_side.smooth = False


def _add_recessed_steel_l_channel_t(
    bm: bmesh.types.BMesh,
    x_outer: float,
    x_inner: float,
    z0: float,
    z1: float,
    *,
    y_bot: float = -0.014,
    y_bed: float = 0.010,
    y_rim: float = 0.036,
    lip_width: float = 0.015,
    mat_idx: int = 0,
    bed_mat_idx: int = 1,
) -> None:
    """Add a closed 6-vertex L-profile recessed drainage steel channel (`20` tris).

    Outer side (`x_outer`) rises into a crisp architectural steel curb lip (`mat_idx`);
    inner shelf (`x_lip_in -> x_inner`) forms a dark volcanic-stone recessed pebble bed
    (`bed_mat_idx`) tucking cleanly under the cantilevered stone step cheek.
    """
    direction = 1.0 if x_inner > x_outer else -1.0
    x_lip_in = x_outer + direction * lip_width

    # Cross-section in (X, Y) Three.js order (6 vertices)
    profile_xy = (
        (x_outer, y_bot),
        (x_outer, y_rim),
        (x_lip_in, y_rim),
        (x_lip_in, y_bed),
        (x_inner, y_bed),
        (x_inner, y_bot),
    )

    ring_n = [bm.verts.new(_t2b(px, py, z0)) for px, py in profile_xy]
    ring_s = [bm.verts.new(_t2b(px, py, z1)) for px, py in profile_xy]
    n_pts = len(profile_xy)

    for k in range(n_pts):
        kn = (k + 1) % n_pts
        f_side = bm.faces.new((ring_n[k], ring_n[kn], ring_s[kn], ring_s[k]))
        # Edge k=3 connects (x_lip_in, y_bed) -> (x_inner, y_bed): recessed volcanic stone trough bed
        f_side.material_index = bed_mat_idx if k == 3 else mat_idx
        f_side.smooth = False

    # Closed front & back caps (triangulated cleanly into 4 tris each via fan from concave corner idx 3)
    cap_tris = (
        (3, 4, 5),
        (3, 5, 0),
        (3, 0, 1),
        (3, 1, 2),
    )
    for a, b, c in cap_tris:
        fn = bm.faces.new((ring_n[a], ring_n[b], ring_n[c]))
        fn.material_index = mat_idx
        fn.smooth = False
        fs = bm.faces.new((ring_s[c], ring_s[b], ring_s[a]))
        fs.material_index = mat_idx
        fs.smooth = False


def _add_basalt_pebble_t(
    bm: bmesh.types.BMesh,
    cx: float,
    y_center: float,
    cz: float,
    rx: float,
    ry_top: float,
    ry_bot: float,
    rz: float,
    *,
    yaw: float,
    seed: int,
    mat_idx: int = 1,
) -> None:
    """Add a closed 5-sided smooth water-worn volcanic basalt drainage cobble (`10` tris)."""
    cy_c, sy_c = math.cos(yaw), math.sin(yaw)

    def _pt(lx: float, ly: float, lz: float) -> Vector:
        wx = cx + lx * cy_c - lz * sy_c
        wz = cz + lx * sy_c + lz * cy_c
        return _t2b(wx, y_center + ly, wz)

    n_eq = 5
    eq: list[bmesh.types.BMVert] = []
    for k in range(n_eq):
        ang = (k / n_eq) * math.tau + (_hash_float(seed * 17 + k * 5) - 0.5) * 0.22
        rad_j = 0.88 + 0.20 * _hash_float(seed * 23 + k * 7)
        y_j = (_hash_float(seed * 29 + k * 11) - 0.5) * 0.14 * ry_top
        eq.append(bm.verts.new(_pt(math.cos(ang) * rx * rad_j, y_j, math.sin(ang) * rz * rad_j)))

    top_ox = (_hash_float(seed * 31 + 1) - 0.5) * rx * 0.18
    top_oz = (_hash_float(seed * 31 + 2) - 0.5) * rz * 0.18
    v_top = bm.verts.new(_pt(top_ox, ry_top, top_oz))
    v_bot = bm.verts.new(_pt(0.0, -ry_bot, 0.0))

    for k in range(n_eq):
        kn = (k + 1) % n_eq
        f_up = bm.faces.new((eq[k], eq[kn], v_top))
        f_up.material_index = mat_idx
        f_up.smooth = True
        f_dn = bm.faces.new((eq[kn], eq[k], v_bot))
        f_dn.material_index = mat_idx
        f_dn.smooth = True


def _add_moss_cushion_t(
    bm: bmesh.types.BMesh,
    cx: float,
    cz: float,
    hx: float,
    hz: float,
    *,
    y_base: float = 0.002,
    y_bot: float = -0.004,
    crown_h: float = 0.018,
    seed: int,
    mat_idx: int = 2,
) -> None:
    """Add a closed 6-sided low organic pillowed moss cushion (`12` tris, smooth-shaded)."""
    n_eq = 6
    eq: list[bmesh.types.BMVert] = []
    for k in range(n_eq):
        ang = (k / n_eq) * math.tau + (_hash_float(seed * 19 + k * 7) - 0.5) * 0.18
        rj = 0.90 + 0.16 * _hash_float(seed * 23 + k * 11)
        px = cx + math.cos(ang) * hx * rj
        pz = cz + math.sin(ang) * hz * rj
        yj = y_base + (_hash_float(seed * 31 + k * 13) - 0.5) * 0.002
        eq.append(bm.verts.new(_t2b(px, yj, pz)))

    ox = (_hash_float(seed * 37 + 1) - 0.5) * hx * 0.20
    oz = (_hash_float(seed * 37 + 2) - 0.5) * hz * 0.20
    v_top = bm.verts.new(_t2b(cx + ox, y_base + crown_h, cz + oz))
    v_bot = bm.verts.new(_t2b(cx, y_bot, cz))

    for k in range(n_eq):
        kn = (k + 1) % n_eq
        f_up = bm.faces.new((eq[k], eq[kn], v_top))
        f_up.material_index = mat_idx
        f_up.smooth = True
        f_dn = bm.faces.new((eq[kn], eq[k], v_bot))
        f_dn.material_index = mat_idx
        f_dn.smooth = True


# ---------------------------------------------------------------------------
# Feature Builders
# ---------------------------------------------------------------------------


def _build_bollard_louvers_mesh(
    layout: dict[str, Any],
    cabin_static: bpy.types.Object,
    mat_anodized: bpy.types.Material,
    mat_brass: bpy.types.Material,
) -> bpy.types.Object:
    """Build 8-sided concentric anti-glare louver collars & bolted plinth rings for Bollard_01..08."""
    bm = bmesh.new()
    bollards = layout["architecture"]["gardenBollards"]
    louver_phase = math.pi / 8.0  # 4-fold symmetry aligned cleanly with the 4 diagonal lantern ribs
    plinth_phase = 0.0  # opposing hex lugs aligned along +/-X for crisp front/isometric silhouette

    for idx, bspec in enumerate(bollards):
        bx, by, bz = (float(v) for v in bspec["position"])
        bh = float(bspec["height"])
        brad = float(bspec["radius"])
        lamp_y = float(bspec["lampY"])

        # Exact existing `build_shell.py` bollard envelope (strict zero-occlusion margins):
        shaft_top = lamp_y - 0.085
        gal_bot = shaft_top
        gal_top = bh - 0.042
        lamp_half_h = (gal_top - gal_bot - 0.012) * 0.5
        lamp_min_y = lamp_y - lamp_half_h  # 0.4845m
        lamp_max_y = lamp_y + lamp_half_h  # 0.5955m

        # 1. Upper 8-sided concentric anti-glare louver visor collar (strictly ABOVE Emissive_Bollard)
        _add_bipyramid_collar_t(
            bm,
            cx=bx,
            cz=bz,
            radius=brad * 1.44,  # 0.1008m (+27mm proud architectural glare overhang beyond 0.0735m cap)
            y_bot=max(lamp_max_y + 0.0018, gal_top + 0.0193),  # 0.5973m > 0.5955m
            y_rim=gal_top + 0.0205,  # 0.5985m
            y_top=bh - 0.0020,  # 0.6180m < 0.6220m cap top
            segments=8,
            angle_offset=louver_phase,
            mat_idx=0,
            smooth=False,
        )

        # 2. Lower 8-sided concentric anti-glare bounce louver collar (strictly BELOW Emissive_Bollard)
        _add_bipyramid_collar_t(
            bm,
            cx=bx,
            cz=bz,
            radius=brad * 1.28,  # 0.0896m (smoothly clears 4 cage ribs at 0.067m)
            y_bot=shaft_top - 0.0070,  # 0.4480m seated cleanly into shaft
            y_rim=shaft_top + 0.0090,  # 0.4640m
            y_top=min(lamp_min_y - 0.0045, shaft_top + 0.0250),  # 0.4800m < 0.4845m
            segments=8,
            angle_offset=louver_phase,
            mat_idx=0,
            smooth=False,
        )

        # 3. Beveled hexagonal plinth base ring grounded cleanly into gravel & step_apron
        plinth_r = brad * 1.72  # 0.1204m
        plinth_y_top = by + 0.0860  # hidden inside existing 0.050m flange at r=0.056m (Y=0.0479m)
        plinth_y_rim = by + 0.0040  # flush into lowest yard gravel & step_apron (zero undercut)
        plinth_y_bot = by - 0.0160  # buried anchor root
        _add_bipyramid_collar_t(
            bm,
            cx=bx,
            cz=bz,
            radius=plinth_r,
            y_bot=plinth_y_bot,
            y_rim=plinth_y_rim,
            y_top=plinth_y_top,
            segments=6,
            angle_offset=plinth_phase,
            mat_idx=0,
            smooth=False,
        )

        # 4. Opposing machined brushed-brass anchor bolt studs along +/-X hex lugs
        bolt_ring_r = brad * 1.32  # 0.0924m (outside 0.0826m housing & inside apron emergence)
        for k in range(2):
            b_ang = plinth_phase + k * math.pi
            bolt_x = bx + math.cos(b_ang) * bolt_ring_r
            bolt_z = bz + math.sin(b_ang) * bolt_ring_r
            _add_anchor_bolt_stud_t(
                bm,
                cx=bolt_x,
                cz=bolt_z,
                y_base=by + 0.0175,
                y_apex=by + 0.0335,
                radius=0.0085,
                yaw=b_ang + idx * 0.15,
                mat_idx=1,
            )

    return _finalize_mesh(
        "CD_27_Bollard_Louvers",
        bm,
        cabin_static,
        [mat_anodized, mat_brass],
        uv_scale=2.0,
    )


def _get_step_box(layout: dict[str, Any], step_id: str) -> tuple[list[float], list[float]]:
    for st in layout["architecture"]["floors"]["frontStoneSteps"]:
        if st["id"] == step_id:
            return [float(v) for v in st["box"]["min"]], [float(v) for v in st["box"]["max"]]
    raise KeyError(f"Missing frontStoneSteps entry `{step_id}` in cabin_layout.json")


def _build_steps_drainage_and_moss_mesh(
    layout: dict[str, Any],
    cabin_static: bpy.types.Object,
    mat_edging: bpy.types.Material,
    mat_basalt: bpy.types.Material,
    mat_moss: bpy.types.Material,
) -> bpy.types.Object:
    """Build slim recessed drainage steel channels, basalt cobbles, and step-edge moss cushions."""
    bm = bmesh.new()

    u_min, u_max = _get_step_box(layout, "step_upper")
    l_min, l_max = _get_step_box(layout, "step_lower")
    _a_min, _a_max = _get_step_box(layout, "step_apron")

    # 1. Four slim recessed dark-steel architectural drainage channels (with volcanic basalt beds):
    #    - West step_upper: X[-3.355, -3.145], Z[4.84, 5.49] (clear of fern/Carex at X<=-3.46!)
    #    - West step_lower: X[-3.118, -2.945], Z[5.51, 6.18] (8mm clear of West flagstone X<=-3.126!)
    #    - East step_upper: X[3.545, 3.755], Z[4.84, 5.49] (clear of fern/Carex at X>=3.98!)
    #    - East step_lower: X[3.745, 3.955], Z[5.51, 6.18] (tightly proportioned architectural slot!)
    channels: list[tuple[str, float, float, float, float, float]] = [
        ("west_upper", u_min[0] - 0.155, u_min[0] + 0.055, u_min[2] + 0.040, u_max[2] - 0.010, 0.036),
        ("west_lower", l_min[0] - 0.118, l_min[0] + 0.055, l_min[2] + 0.010, l_max[2] - 0.020, 0.034),
        ("east_upper", u_max[0] + 0.155, u_max[0] - 0.055, u_min[2] + 0.040, u_max[2] - 0.010, 0.036),
        ("east_lower", l_max[0] + 0.155, l_max[0] - 0.055, l_min[2] + 0.010, l_max[2] - 0.020, 0.036),
    ]
    for _cid, x_out, x_in, z0, z1, y_rim in channels:
        _add_recessed_steel_l_channel_t(
            bm,
            x_outer=x_out,
            x_inner=x_in,
            z0=z0,
            z1=z1,
            y_bot=-0.014,
            y_bed=0.010,
            y_rim=y_rim,
            lip_width=0.015,
            mat_idx=0,
            bed_mat_idx=1,
        )

    # 2. Ten generous smooth-shaded 5-sided water-worn volcanic-basalt drainage cobbles
    #    packed end-to-end inside the 4 slim troughs (3 upper + 2 lower per flank, symmetric):
    #    (cx, cz, rx, rz, ry_top, yaw_deg, seed)
    pebbles: list[tuple[float, float, float, float, float, float, int]] = [
        # West step_upper trough (open pocket X[-3.340, -3.200], Z[4.85, 5.48])
        (u_min[0] - 0.070, u_min[2] + 0.155, 0.058, 0.095, 0.017, 12.0, 2701),
        (u_min[0] - 0.068, u_min[2] + 0.365, 0.060, 0.102, 0.018, -10.0, 2702),
        (u_min[0] - 0.072, u_min[2] + 0.575, 0.056, 0.092, 0.016, 15.0, 2703),
        # West step_lower narrow slot (open pocket X[-3.103, -3.000], Z[5.52, 6.17])
        (l_min[0] - 0.052, l_min[2] + 0.195, 0.041, 0.125, 0.015, 6.0, 2711),
        (l_min[0] - 0.050, l_min[2] + 0.495, 0.040, 0.130, 0.016, -7.0, 2712),
        # East step_upper trough (open pocket X[3.600, 3.740], Z[4.85, 5.48])
        (u_max[0] + 0.070, u_min[2] + 0.155, 0.058, 0.095, 0.017, -14.0, 2721),
        (u_max[0] + 0.068, u_min[2] + 0.365, 0.060, 0.102, 0.018, 11.0, 2722),
        (u_max[0] + 0.072, u_min[2] + 0.575, 0.056, 0.092, 0.016, -12.0, 2723),
        # East step_lower trough (open pocket X[3.800, 3.940], Z[5.52, 6.17])
        (l_max[0] + 0.070, l_min[2] + 0.195, 0.058, 0.128, 0.017, 9.0, 2731),
        (l_max[0] + 0.068, l_min[2] + 0.495, 0.057, 0.132, 0.018, -8.0, 2732),
    ]
    for cx, cz, rx, rz, ry_top, yaw_deg, seed in pebbles:
        _add_basalt_pebble_t(
            bm,
            cx=cx,
            y_center=0.015,
            cz=cz,
            rx=rx,
            ry_top=ry_top,
            ry_bot=0.008,
            rz=rz,
            yaw=math.radians(yaw_deg),
            seed=seed,
            mat_idx=1,
        )

    # 3. Four sweeping low organic 6-sided moss cushions hugging the uncovered stone-to-gravel
    #    base crevices of step_lower & step_apron (strictly clear of Yard_Crevice_Moss,
    #    Yard_Basalt_Flagstones, Yard_Bed_Edging, Emissive_Step_LED_Lower & Bollard_01..04):
    moss_cushions: list[tuple[float, float, float, float, float, int]] = [
        # (cx, cz, hx, hz, crown_h, seed)
        # SW outer gravel border flanking CD_30 SW north basalt curb (X[-3.40..-3.26], Z[6.32..6.68])
        (l_min[0] - 0.330, l_max[2] + 0.300, 0.068, 0.175, 0.018, 2751),
        # SW mortar-seam moss tuft nestled cleanly between CD_30 SW north & south curbs (Z[6.71..6.80])
        (l_min[0] - 0.190, l_max[2] + 0.555, 0.145, 0.048, 0.018, 2753),
        # SE mortar-seam moss tuft nestled cleanly between CD_30 SE north & south curbs (Z[6.71..6.80])
        (l_max[0] + 0.180, l_max[2] + 0.555, 0.115, 0.048, 0.019, 2754),
        # SE outer gravel pocket flanking CD_30 stepped cheek curb (X[4.125..4.295], Z[5.62..6.06])
        (l_max[0] + 0.410, l_min[2] + 0.340, 0.085, 0.220, 0.018, 2756),
    ]
    for cx, cz, hx, hz, ch, seed in moss_cushions:
        _add_moss_cushion_t(
            bm,
            cx=cx,
            cz=cz,
            hx=hx,
            hz=hz,
            y_base=0.002,
            y_bot=-0.004,
            crown_h=ch,
            seed=seed,
            mat_idx=2,
        )

    return _finalize_mesh(
        "CD_27_Steps_Drainage_Moss",
        bm,
        cabin_static,
        [mat_edging, mat_basalt, mat_moss],
        uv_scale=1.5,
    )


# ---------------------------------------------------------------------------
# Public Contract
# ---------------------------------------------------------------------------


def _mesh_tri_count(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, Any],
    materials: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Build CD_27 entry stone step drainage/moss & garden bollard louver craft meshes."""
    cabin_static = _ensure_group(groups, "Cabin_Static")

    mat_anodized = _resolve_material("Mat_Anodized_Dark", materials)
    mat_brass = _resolve_material("Mat_Brushed_Brass", materials)
    mat_edging = _resolve_material("Mat_Garden_Edging", materials)
    mat_basalt = _resolve_material("Mat_Basalt_Charcoal", materials)
    mat_moss = _resolve_material("Mat_Yard_Moss", materials)

    bollard_obj = _build_bollard_louvers_mesh(layout, cabin_static, mat_anodized, mat_brass)
    steps_obj = _build_steps_drainage_and_moss_mesh(
        layout, cabin_static, mat_edging, mat_basalt, mat_moss
    )

    created = [bollard_obj, steps_obj]
    total_tris = sum(_mesh_tri_count(o) for o in created)

    used_mat_names: list[str] = []
    for o in created:
        for m in o.data.materials:
            if m is not None and m.name not in used_mat_names:
                used_mat_names.append(m.name)

    return {
        "module": MODULE_NAME,
        "objects": [o.name for o in created],
        "triangles": total_tris,
        "materials": used_mat_names,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Test & Geometric Clearance Verification
# ---------------------------------------------------------------------------


def _aabb_intersects_point(
    pt_t: tuple[float, float, float],
    bmin: tuple[float, float, float],
    bmax: tuple[float, float, float],
) -> bool:
    return (
        bmin[0] <= pt_t[0] <= bmax[0]
        and bmin[1] <= pt_t[1] <= bmax[1]
        and bmin[2] <= pt_t[2] <= bmax[2]
    )


def _run_standalone_verification() -> None:
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with layout_path.open("r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    cabin_static = _ensure_group(groups, "Cabin_Static")

    res = build_detail(layout, groups, materials=None)
    bpy.context.view_layer.update()

    assert res["module"] == MODULE_NAME, f"Unexpected module name: {res['module']}"
    assert len(res["objects"]) == 2, f"Expected 2 merged meshes, got {len(res['objects'])}"
    total_tris = int(res["triangles"])
    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Total tris {total_tris} outside [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}]"
    )

    # Known glowing emissive exclusion zones (Three.js coordinates from build_shell.py)
    step_led_aabbs = [
        ("Emissive_Step_LED_Deck", (-3.12, 0.177, 4.748), (3.52, 0.190, 4.782)),
        ("Emissive_Step_LED_Upper", (-3.12, 0.111, 5.448), (3.52, 0.124, 5.482)),
        ("Emissive_Step_LED_Lower", (-2.92, 0.031, 6.148), (3.72, 0.044, 6.182)),
    ]
    bollard_led_aabbs: list[tuple[str, tuple[float, float, float], tuple[float, float, float]]] = []
    for i, bspec in enumerate(layout["architecture"]["gardenBollards"]):
        bx, _by, bz = (float(v) for v in bspec["position"])
        brad = float(bspec["radius"])
        bh = float(bspec["height"])
        lamp_y = float(bspec["lampY"])
        r_lamp = brad * 0.68
        half_h = ((bh - 0.042) - (lamp_y - 0.085) - 0.012) * 0.5
        bollard_led_aabbs.append(
            (
                f"Emissive_Bollard_{i}",
                (bx - r_lamp, lamp_y - half_h, bz - r_lamp),
                (bx + r_lamp, lamp_y + half_h, bz + r_lamp),
            )
        )

    # Verify standalone material rules (Principled BSDF, Coat=0, Sheen=0, Specular IOR Level=0.5)
    for mname in res["materials"]:
        mat = bpy.data.materials.get(mname)
        assert mat is not None, f"Missing material `{mname}`"
        assert mat.node_tree is not None, f"Material `{mname}` missing node tree"
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        assert bsdf is not None, f"Material `{mname}` missing Principled BSDF"
        assert abs(bsdf.inputs["Coat Weight"].default_value) < 1e-5, f"{mname} Coat Weight != 0"
        assert abs(bsdf.inputs["Sheen Weight"].default_value) < 1e-5, f"{mname} Sheen Weight != 0"
        assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5, (
            f"{mname} Specular IOR Level != 0.5"
        )

    all_three_pts: list[tuple[float, float, float]] = []
    recounted_tris = 0

    for obj_name in res["objects"]:
        obj = bpy.data.objects.get(obj_name)
        assert obj is not None and obj.type == "MESH" and obj.data is not None
        assert obj.name.startswith("CD_27_"), f"Unexpected prefix: {obj.name}"
        assert obj.parent == cabin_static, f"{obj.name} must be parented to Cabin_Static"

        mesh = obj.data
        recounted_tris += _mesh_tri_count(obj)
        assert len(mesh.uv_layers) >= 1 and mesh.uv_layers[0].name == "UVMap", (
            f"{obj.name} missing primary UVMap"
        )
        assert len(mesh.color_attributes) == 0, f"{obj.name} must not carry COLOR_0"

        uv_data = mesh.uv_layers["UVMap"].data
        for item in uv_data:
            assert math.isfinite(item.uv.x) and math.isfinite(item.uv.y), (
                f"{obj.name} contains non-finite UV"
            )

        # Verify watertight manifold, non-zero outward normals & positive per-island signed volume
        bm_chk = bmesh.new()
        bm_chk.from_mesh(mesh)
        bm_chk.normal_update()
        bm_chk.faces.ensure_lookup_table()
        non_manifold = sum(1 for e in bm_chk.edges if not e.is_manifold)
        zero_normals = sum(1 for f in bm_chk.faces if f.normal.length < 0.99)
        volume = bm_chk.calc_volume(signed=True)
        visited_f: set[int] = set()
        neg_islands = 0
        for f in bm_chk.faces:
            if f.index in visited_f:
                continue
            stack = [f]
            visited_f.add(f.index)
            comp_vol = 0.0
            while stack:
                cur = stack.pop()
                verts = [v.co for v in cur.verts]
                for k in range(1, len(verts) - 1):
                    comp_vol += verts[0].dot(verts[k].cross(verts[k + 1])) / 6.0
                for e in cur.edges:
                    for lf in e.link_faces:
                        if lf.index not in visited_f:
                            visited_f.add(lf.index)
                            stack.append(lf)
            if comp_vol <= 0.0:
                neg_islands += 1
        bm_chk.free()
        assert non_manifold == 0, f"{obj.name} has {non_manifold} non-manifold edges"
        assert zero_normals == 0, f"{obj.name} has {zero_normals} degenerate normals"
        assert volume > 0.0, f"{obj.name} has inverted normals (signed volume={volume:.6f})"
        assert neg_islands == 0, f"{obj.name} has {neg_islands} inverted-normal islands"

        mw = obj.matrix_world
        for v in mesh.vertices:
            wp = mw @ v.co
            tx, ty, tz = wp.x, wp.z, -wp.y  # Blender -> Three.js Y-up
            pt_t = (tx, ty, tz)
            all_three_pts.append(pt_t)

            # Stay strictly inside cabin diorama plinth
            assert -7.75 <= tx <= 7.75 and -7.25 <= tz <= 7.25, (
                f"{obj.name} vertex outside plinth at Three.js {pt_t}"
            )
            # Zero overlap with any Emissive_Step_LED_* strip
            for lname, bmin, bmax in step_led_aabbs:
                assert not _aabb_intersects_point(pt_t, bmin, bmax), (
                    f"{obj.name} vertex intersects {lname} at {pt_t}"
                )
            # Zero overlap with any Emissive_Bollard_* glowing core
            for bname, bmin, bmax in bollard_led_aabbs:
                assert not _aabb_intersects_point(pt_t, bmin, bmax), (
                    f"{obj.name} vertex intersects {bname} at {pt_t}"
                )
            # Bollard louver collars must never enter the exposed lantern window band Y[0.4845, 0.5955]
            if obj.name == "CD_27_Bollard_Louvers":
                assert not (0.4840 <= ty <= 0.5960), (
                    f"{obj.name} vertex enters glowing bollard lamp band at Y={ty:.4f}"
                )

    assert recounted_tris == total_tris, f"Triangle count mismatch: {recounted_tris} != {total_tris}"

    min_x = min(p[0] for p in all_three_pts)
    max_x = max(p[0] for p in all_three_pts)
    min_y = min(p[1] for p in all_three_pts)
    max_y = max(p[1] for p in all_three_pts)
    min_z = min(p[2] for p in all_three_pts)
    max_z = max(p[2] for p in all_three_pts)

    print(f"[{MODULE_NAME}] VERIFIED OK | objects={res['objects']} | triangles={total_tris}")
    for oname in res["objects"]:
        o = bpy.data.objects[oname]
        print(f"  - {oname:28s}: {_mesh_tri_count(o):4d} tris | parent={o.parent.name}")
    print(f"  - Materials ({len(res['materials'])}): {res['materials']}")
    print(
        f"  - Three.js Y-up BBox: X[{min_x:.3f}, {max_x:.3f}] "
        f"Y[{min_y:.3f}, {max_y:.3f}] Z[{min_z:.3f}, {max_z:.3f}]"
    )


if __name__ == "__main__":
    _run_standalone_verification()
