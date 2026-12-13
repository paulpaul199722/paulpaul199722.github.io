"""Blender 5.3 Cabin Detail Builder CD_29: Deck Edison String-Light Rigging & Hardware.

Architectural structural rigging and vintage luminaire hardware upgrades for the ground
deck Edison festoon light system (`Prop_String_Lights`), mounted strictly under
`groups["Cabin_Static"]` without ever altering `Prop_String_Lights` pivot/hierarchy or
occluding the 14 glowing `Emissive_String_Bulb_00..13` glass teardrops:

  1. 4 Heavy Square Blackened-Steel Post Base Flanges + 16 Forged Corner Anchor Bolts
     Seated flush on `Cabin_Deck` (`Y = 0.240m`) strictly inside the deck perimeter
     (`X in [-4.80, 5.60]`, `Z <= 4.80`), enveloping the existing 11mm base plates with
     crisp beveled 22mm steel shoulders, 4 forged brushed-steel corner lag bolts each,
     and clean >=11mm separation from `Weather_Station_Mast` at the SW deck corner.
  2. 7 Hollow Forged Brushed-Steel Anchor Eye-Bolt Delta Rings + 6 Two-Tone Machined
     Turnbuckle Tensioners
     3 facade pier eye-bolts projecting cleanly along +Z from the solid wall brackets
     at `X = -4.28, +0.82, +4.28` (`Y = 2.72m, Z = 2.245m`), 4 post-top eye-bolt rings
     crowning all 4 steel fascia posts (`Y = 2.680..2.714m`), and 6 coaxial two-tone
     brushed-steel / brushed-brass machined wrench-flat turnbuckles seated dead-center
     along the first straight catenary chord of all 6 spans (`s = 0.036..0.184m` wall
     ends, `s = 0.030..0.178m` post ends).
  3. 14 Slender Stepped Vintage Brushed-Brass Edison Socket Collars
     Crowning every existing rubber festoon holder (`by - 0.055 .. by - 0.0265m`),
     strictly >=3.0mm above each glowing `Emissive_String_Bulb_XX` top cap (`by - 0.058m`)
     so wind-breeze bulb sway (`±0.025 rad`) never clips or occludes emissive glass.

Coordinate convention:
    Three.js `(x, y, z)` [+Y up, +Z front] -> Blender `(x, -z, y)` [+Z up, -Y front].

Public entrypoint:
    def build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Matrix, Vector

MODULE_NAME = "cd_29_stringlight_rig"
TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

# Canonical string-light structural geometry synchronized with build_shell.py:5776-5855
# (Three.js world meters: +X right, +Y up, +Z front).
POST_SPECS: tuple[dict[str, Any], ...] = (
    {
        "id": "post_sw",
        "x": -4.77,
        "z": 4.77,
        "size": 0.120,
        "clamp_x": "min",
        "clamp_z": "max",
        "bisector_xz": (0.45, -0.89),
    },
    {
        "id": "post_s",
        "x": 3.76,
        "z": 4.77,
        "size": 0.124,
        "clamp_x": "center",
        "clamp_z": "max",
        "bisector_xz": (0.28, -0.96),
    },
    {
        "id": "post_se",
        "x": 5.57,
        "z": 4.77,
        "size": 0.120,
        "clamp_x": "max",
        "clamp_z": "max",
        "bisector_xz": (-0.7071, -0.7071),
    },
    {
        "id": "post_e",
        "x": 5.57,
        "z": 0.42,
        "size": 0.124,
        "clamp_x": "max",
        "clamp_z": "center",
        "bisector_xz": (-0.31, 0.95),
    },
)

FACADE_ANCHORS: tuple[tuple[float, float, float], ...] = (
    (-4.28, 2.72, 2.245),  # West living corner pier
    (0.82, 2.72, 2.245),   # Center spine pier above switch
    (4.28, 2.72, 2.245),   # East wellness pier
)

# Six catenary spans: (start_three, end_three, sag_m, bulb_t_tuple, turnbuckle_s0)
CATENARY_SPANS: tuple[
    tuple[
        tuple[float, float, float],
        tuple[float, float, float],
        float,
        tuple[float, ...],
        float,
    ],
    ...,
] = (
    ((-4.28, 2.72, 2.245), (-4.77, 2.65, 4.77), 0.14, (0.35, 0.70), 0.036),
    ((-4.77, 2.65, 4.77), (0.82, 2.72, 2.245), 0.22, (0.20, 0.40, 0.60, 0.80), 0.030),
    ((0.82, 2.72, 2.245), (3.76, 2.65, 4.77), 0.19, (0.25, 0.50, 0.75), 0.036),
    ((3.76, 2.65, 4.77), (5.57, 2.65, 4.77), 0.11, (0.50,), 0.030),
    ((5.57, 2.65, 4.77), (5.57, 2.65, 0.42), 0.20, (0.25, 0.50, 0.75), 0.030),
    ((5.57, 2.65, 0.42), (4.28, 2.72, 2.245), 0.13, (0.50,), 0.030),
)

POST_TOP_Y = 2.65
CABLE_SEGS = 6
COLLAR_Y_TOP_OFFSET = -0.0265
COLLAR_Y_SHOULDER_OFFSET = -0.0305
COLLAR_Y_BOT_OFFSET = -0.0550
BULB_GLASS_TOP_OFFSET = -0.0580


# ---------------------------------------------------------------------------
# Coordinate, Color & Layout Utilities
# ---------------------------------------------------------------------------


def t2b(pt: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front]."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def b2t(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) -> Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def _srgb_to_linear(c: float) -> float:
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _srgb_tuple_to_linear_rgba(rgb: tuple[float, float, float]) -> tuple[float, float, float, float]:
    return (
        _srgb_to_linear(rgb[0]),
        _srgb_to_linear(rgb[1]),
        _srgb_to_linear(rgb[2]),
        1.0,
    )


def _eval_catenary(
    p0: tuple[float, float, float],
    p1: tuple[float, float, float],
    sag: float,
    t: float,
) -> tuple[float, float, float]:
    """Exact parabolic catenary matching build_shell.py:5857."""
    x = p0[0] + (p1[0] - p0[0]) * t
    y = p0[1] + (p1[1] - p0[1]) * t - 4.0 * sag * t * (1.0 - t)
    z = p0[2] + (p1[2] - p0[2]) * t
    return (x, y, z)


def _resolve_deck_bounds(layout: dict[str, Any] | None) -> tuple[float, float, float, float]:
    """Resolve deck top Y and outer X/Z perimeter bounds from cabin_layout.json."""
    deck_y = 0.24
    deck_min_x = -4.80
    deck_max_x = 5.60
    deck_max_z = 4.80
    if isinstance(layout, dict):
        floors = layout.get("architecture", {}).get("floors", {})
        df = floors.get("deckFront", {})
        if isinstance(df, dict):
            if "topY" in df:
                deck_y = float(df["topY"])
            box = df.get("box", {})
            bmin = box.get("min")
            bmax = box.get("max")
            if isinstance(bmin, (list, tuple)) and len(bmin) >= 3:
                deck_min_x = float(bmin[0])
            if isinstance(bmax, (list, tuple)) and len(bmax) >= 3:
                deck_max_x = float(bmax[0])
                deck_max_z = float(bmax[2])
    return deck_y, deck_min_x, deck_max_x, deck_max_z


def _link_to_parent_collection(obj: bpy.types.Object, parent: bpy.types.Object | None) -> None:
    if parent is not None and parent.users_collection:
        col = parent.users_collection[0]
    else:
        col = bpy.context.scene.collection
    if obj.name not in col.objects:
        col.objects.link(obj)


# ---------------------------------------------------------------------------
# Material Resolution (Reuse Existing Cabin Palette; Lean Principled Fallback)
# ---------------------------------------------------------------------------


def _get_or_create_material(
    canonical_name: str,
    candidate_keys: Sequence[str],
    srgb: tuple[float, float, float],
    *,
    roughness: float,
    metallic: float,
    materials: dict[str, bpy.types.Material] | None = None,
) -> bpy.types.Material:
    """Reuse existing lightweight scene material before creating a lean Principled fallback."""
    if isinstance(materials, dict):
        for key in (canonical_name, *candidate_keys):
            mat = materials.get(key)
            if isinstance(mat, bpy.types.Material):
                return mat
    for key in (canonical_name, *candidate_keys):
        existing = bpy.data.materials.get(key)
        if existing is not None:
            return existing

    mat = bpy.data.materials.new(name=canonical_name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    rgba = _srgb_tuple_to_linear_rgba(srgb)
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = float(metallic)
    mat.diffuse_color = rgba

    for sock_name, val in (
        ("Coat Weight", 0.0),
        ("Sheen Weight", 0.0),
        ("Specular IOR Level", 0.5),
    ):
        sock = bsdf.inputs.get(sock_name)
        if sock is not None:
            sock.default_value = val

    return mat


def _resolve_materials(
    materials: dict[str, bpy.types.Material] | None,
) -> dict[str, bpy.types.Material]:
    return {
        "blackened_steel": _get_or_create_material(
            "Mat_Anodized_Dark",
            ("Mat_Int_Steel_Blackened", "anodized_dark", "steel_black"),
            (0.088, 0.092, 0.105),
            roughness=0.28,
            metallic=0.88,
            materials=materials,
        ),
        "brushed_steel": _get_or_create_material(
            "Mat_Brushed_Steel",
            ("Mat_Int_Steel_Brushed", "brushed_steel", "steel_brushed"),
            (0.760, 0.785, 0.815),
            roughness=0.24,
            metallic=0.90,
            materials=materials,
        ),
        "brushed_brass": _get_or_create_material(
            "Mat_Brushed_Brass",
            ("Mat_Int_Brass_Brushed", "brushed_brass", "brass"),
            (0.788, 0.608, 0.337),
            roughness=0.24,
            metallic=0.92,
            materials=materials,
        ),
    }


# ---------------------------------------------------------------------------
# Closed Watertight BMesh Architectural Primitives
# ---------------------------------------------------------------------------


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


def _add_beveled_flange_slab_t(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    y0: float,
    y1: float,
    z0: float,
    z1: float,
    *,
    top_inset: float = 0.0020,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add a closed 12-tri tapered heavy architectural steel flange slab in Three.js bounds."""
    # Bottom ring (CCW viewed from +Y in Three.js -> CCW viewed from +Z in Blender)
    bot_t = [
        (x0, y0, z1),  # SW
        (x1, y0, z1),  # SE
        (x1, y0, z0),  # NE
        (x0, y0, z0),  # NW
    ]
    top_t = [
        (x0 + top_inset, y1, z1 - top_inset),
        (x1 - top_inset, y1, z1 - top_inset),
        (x1 - top_inset, y1, z0 + top_inset),
        (x0 + top_inset, y1, z0 + top_inset),
    ]
    vb = [bm.verts.new(t2b(p)) for p in bot_t]
    vt = [bm.verts.new(t2b(p)) for p in top_t]
    faces = [
        bm.faces.new((vb[3], vb[2], vb[1], vb[0])),  # bottom (-Z)
        bm.faces.new((vt[0], vt[1], vt[2], vt[3])),  # top (+Z)
    ]
    for i in range(4):
        j = (i + 1) % 4
        faces.append(bm.faces.new((vb[i], vb[j], vt[j], vt[i])))
    for f in faces:
        f.material_index = mat_idx
        f.smooth = False
    return faces


def _add_forged_anchor_bolt_t(
    bm: bmesh.types.BMesh,
    cx: float,
    y_base: float,
    cz: float,
    *,
    half_w: float = 0.0055,
    height: float = 0.0078,
    mat_idx: int = 1,
) -> list[bmesh.types.BMFace]:
    """Add a closed 6-tri forged square-base pyramid-head architectural timber anchor bolt."""
    vb = [
        bm.verts.new(t2b((cx - half_w, y_base, cz + half_w))),
        bm.verts.new(t2b((cx + half_w, y_base, cz + half_w))),
        bm.verts.new(t2b((cx + half_w, y_base, cz - half_w))),
        bm.verts.new(t2b((cx - half_w, y_base, cz - half_w))),
    ]
    apex = bm.verts.new(t2b((cx, y_base + height, cz)))
    faces = [
        bm.faces.new((vb[3], vb[2], vb[1], vb[0])),  # bottom
        bm.faces.new((vb[0], vb[1], apex)),
        bm.faces.new((vb[1], vb[2], apex)),
        bm.faces.new((vb[2], vb[3], apex)),
        bm.faces.new((vb[3], vb[0], apex)),
    ]
    for f in faces:
        f.material_index = mat_idx
        f.smooth = False
    return faces


def _add_forged_eyebolt_delta_ring_b(
    bm: bmesh.types.BMesh,
    center_b: Vector,
    u_axis_b: Vector,
    v_axis_b: Vector,
    *,
    major_r: float = 0.0165,
    minor_r: float = 0.0040,
    major_segs: int = 3,
    minor_segs: int = 3,
    phase_rad: float = 0.0,
    mat_idx: int = 1,
) -> list[bmesh.types.BMFace]:
    """Add a closed watertight hollow 3D forged delta eye-bolt ring (18 tris at 3x3)."""
    u_hat = u_axis_b.normalized()
    v_hat = (v_axis_b - u_hat * v_axis_b.dot(u_hat)).normalized()
    w_hat = u_hat.cross(v_hat).normalized()

    rings: list[list[bmesh.types.BMVert]] = []
    for i in range(major_segs):
        theta = phase_rad + (2.0 * math.pi * i) / float(major_segs)
        radial = u_hat * math.cos(theta) + v_hat * math.sin(theta)
        ring_center = center_b + radial * major_r
        ring: list[bmesh.types.BMVert] = []
        for j in range(minor_segs):
            phi = (2.0 * math.pi * j) / float(minor_segs)
            offset = radial * (minor_r * math.cos(phi)) + w_hat * (minor_r * math.sin(phi))
            ring.append(bm.verts.new(ring_center + offset))
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for i in range(major_segs):
        r0 = rings[i]
        r1 = rings[(i + 1) % major_segs]
        for j in range(minor_segs):
            jn = (j + 1) % minor_segs
            f = bm.faces.new((r0[j], r1[j], r1[jn], r0[jn]))
            f.material_index = mat_idx
            f.smooth = False
            faces.append(f)
    return faces


def _add_machined_turnbuckle_b(
    bm: bmesh.types.BMesh,
    p_start_b: Vector,
    axis_dir_b: Vector,
    *,
    s_start: float,
    cone_len: float = 0.028,
    barrel_len: float = 0.092,
    radius: float = 0.0112,
    sides: int = 4,
    mat_steel: int = 1,
    mat_brass: int = 2,
) -> list[bmesh.types.BMFace]:
    """Add a closed watertight 16-tri coaxial two-tone machined turnbuckle tensioner.

    Ends terminate cleanly on the cable centerline (inside the existing 4.8mm radius cable),
    transitioning through brushed-steel conical lock collars into a brushed-brass
    machined wrench-flat central turnbuckle barrel.
    """
    z_hat = axis_dir_b.normalized()
    up_hint = Vector((0.0, 0.0, 1.0))
    if abs(z_hat.dot(up_hint)) > 0.96:
        up_hint = Vector((1.0, 0.0, 0.0))
    x_hat = up_hint.cross(z_hat).normalized()
    y_hat = z_hat.cross(x_hat).normalized()

    s0 = s_start
    s1 = s0 + cone_len
    s2 = s1 + barrel_len
    s3 = s2 + cone_len

    v_a = bm.verts.new(p_start_b + z_hat * s0)
    v_b = bm.verts.new(p_start_b + z_hat * s3)

    ring1: list[bmesh.types.BMVert] = []
    ring2: list[bmesh.types.BMVert] = []
    for k in range(sides):
        ang = (2.0 * math.pi * k) / float(sides) + math.pi * 0.25
        rad_off = x_hat * (radius * math.cos(ang)) + y_hat * (radius * math.sin(ang))
        ring1.append(bm.verts.new(p_start_b + z_hat * s1 + rad_off))
        ring2.append(bm.verts.new(p_start_b + z_hat * s2 + rad_off))

    faces: list[bmesh.types.BMFace] = []
    for k in range(sides):
        kn = (k + 1) % sides
        # End steel cone 0
        f0 = bm.faces.new((v_a, ring1[kn], ring1[k]))
        f0.material_index = mat_steel
        f0.smooth = False
        faces.append(f0)
        # Central brass machined barrel
        f1 = bm.faces.new((ring1[k], ring1[kn], ring2[kn], ring2[k]))
        f1.material_index = mat_brass
        f1.smooth = False
        faces.append(f1)
        # End steel cone 1
        f2 = bm.faces.new((ring2[k], ring2[kn], v_b))
        f2.material_index = mat_steel
        f2.smooth = False
        faces.append(f2)
    return faces


def _add_stepped_edison_brass_collar_t(
    bm: bmesh.types.BMesh,
    bx: float,
    by: float,
    bz: float,
    *,
    sides: int = 5,
    r_shoulder: float = 0.0138,
    r_rim: float = 0.0150,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add a closed 18-tri stepped vintage brass Edison socket collar strictly above glass."""
    c_top = t2b((bx, by + COLLAR_Y_TOP_OFFSET, bz))
    c_sh = t2b((bx, by + COLLAR_Y_SHOULDER_OFFSET, bz))
    c_bot = t2b((bx, by + COLLAR_Y_BOT_OFFSET, bz))

    v_apex = bm.verts.new(c_top)
    ring_sh: list[bmesh.types.BMVert] = []
    ring_bot: list[bmesh.types.BMVert] = []
    for k in range(sides):
        ang = (2.0 * math.pi * k) / float(sides)
        ca, sa = math.cos(ang), math.sin(ang)
        ring_sh.append(bm.verts.new(c_sh + Vector((r_shoulder * ca, r_shoulder * sa, 0.0))))
        ring_bot.append(bm.verts.new(c_bot + Vector((r_rim * ca, r_rim * sa, 0.0))))

    faces: list[bmesh.types.BMFace] = []
    for k in range(sides):
        kn = (k + 1) % sides
        # Upper stepped conical brass crown
        fc = bm.faces.new((v_apex, ring_sh[k], ring_sh[kn]))
        fc.material_index = mat_idx
        fc.smooth = False
        faces.append(fc)
        # Slender flared vintage brass socket skirt
        fs = bm.faces.new((ring_sh[k], ring_bot[k], ring_bot[kn], ring_sh[kn]))
        fs.material_index = mat_idx
        fs.smooth = True
        faces.append(fs)

    # Bottom cap cleanly tucked >=3.0mm above bulb glass top
    fb = bm.faces.new(list(reversed(ring_bot)))
    fb.material_index = mat_idx
    fb.smooth = False
    faces.append(fb)
    return faces


def _finalize_mesh_object(
    name: str,
    bm: bmesh.types.BMesh,
    parent: bpy.types.Object,
    mats: Sequence[bpy.types.Material],
    *,
    uv_scale: float = 1.0,
) -> bpy.types.Object:
    """Recalculate outward normals, assign metric UVMap, build Mesh & link under parent."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    _apply_metric_box_uv(bm, scale=uv_scale)

    # Keep sharp mechanical creases crisp while letting smooth collar skirts curve cleanly
    for e in bm.edges:
        if len(e.link_faces) == 2 and all(f.smooth for f in e.link_faces):
            e.smooth = True
        else:
            e.smooth = False

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for m in mats:
        mesh.materials.append(m)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = (0.0, 0.0, 0.0)
    _link_to_parent_collection(obj, parent)
    obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    materials: dict | None = None,
) -> dict:
    """Build CD_29 deck string-light structural rigging & vintage brass Edison collars."""
    cabin_static = groups.get("Cabin_Static") if isinstance(groups, dict) else None
    if cabin_static is None:
        cabin_static = bpy.data.objects.get("Cabin_Static")
    if cabin_static is None:
        cabin_static = bpy.data.objects.new("Cabin_Static", None)
        cabin_static.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(cabin_static)

    mats = _resolve_materials(materials)
    deck_y, deck_min_x, deck_max_x, deck_max_z = _resolve_deck_bounds(layout)

    # -----------------------------------------------------------------------
    # Mesh 1: CD_29_StringLight_Rig
    #   - 4 heavy beveled blackened-steel post base flanges + 16 forged corner bolts
    #   - 7 hollow forged brushed-steel eye-bolt delta rings (3 facade + 4 post-top)
    #   - 6 coaxial two-tone machined steel/brass turnbuckle tensioners (1 per span)
    # -----------------------------------------------------------------------
    bm_rig = bmesh.new()
    # Material slots: 0=blackened_steel, 1=brushed_steel, 2=brushed_brass
    flange_h = 0.022
    flange_y0 = deck_y
    flange_y1 = deck_y + flange_h
    edge_margin = 0.0005  # 0.5mm inset inside outer deck rim -> zero overhang

    for spec in POST_SPECS:
        px = float(spec["x"])
        pz = float(spec["z"])
        size = float(spec["size"])

        if spec["clamp_x"] == "min":
            x0 = deck_min_x + edge_margin
            x1 = x0 + size
        elif spec["clamp_x"] == "max":
            x1 = deck_max_x - edge_margin
            x0 = x1 - size
        else:
            x0 = px - size * 0.5
            x1 = px + size * 0.5

        if spec["clamp_z"] == "max":
            z1 = deck_max_z - edge_margin
            z0 = z1 - size
        else:
            z0 = pz - size * 0.5
            z1 = pz + size * 0.5

        # Heavy square beveled blackened-steel flange plate seated flush at deck Y=0.24m
        _add_beveled_flange_slab_t(
            bm_rig,
            x0,
            x1,
            flange_y0,
            flange_y1,
            z0,
            z1,
            top_inset=0.0020,
            mat_idx=0,
        )

        # 4 forged corner anchor bolts seated cleanly on top of flange (Y=0.262..0.270m)
        bolt_inset = 0.0095 if size <= 0.121 else 0.0115
        for bx in (x0 + bolt_inset, x1 - bolt_inset):
            for bz in (z0 + bolt_inset, z1 - bolt_inset):
                _add_forged_anchor_bolt_t(
                    bm_rig,
                    bx,
                    flange_y1,
                    bz,
                    half_w=0.0055,
                    height=0.0078,
                    mat_idx=1,
                )

        # Post-top hollow forged brushed-steel eye-bolt loop seated solidly into brass finial
        bx_dir, bz_dir = spec["bisector_xz"]
        u_horiz_b = Vector((bx_dir, -bz_dir, 0.0)).normalized()
        v_up_b = Vector((0.0, 0.0, 1.0))
        ring_center_b = t2b((px, POST_TOP_Y + 0.040, pz))
        _add_forged_eyebolt_delta_ring_b(
            bm_rig,
            ring_center_b,
            u_horiz_b,
            v_up_b,
            major_r=0.0155,
            minor_r=0.0040,
            major_segs=4,
            minor_segs=3,
            phase_rad=0.0,  # bottom vertex seats 8.5mm into brass stud (Y=2.663..2.683)
            mat_idx=1,
        )

    # 3 facade wall anchor hollow forged brushed-steel eye-bolt delta rings
    for fx, fy, fz in FACADE_ANCHORS:
        # Project cleanly southward (+Z in Three.js -> -Y in Blender) out of existing lug
        ring_center_b = t2b((fx, fy, fz + 0.014))
        _add_forged_eyebolt_delta_ring_b(
            bm_rig,
            ring_center_b,
            Vector((0.0, -1.0, 0.0)),  # +Z Three.js forward
            Vector((0.0, 0.0, 1.0)),   # +Y Three.js upward
            major_r=0.0165,
            minor_r=0.0040,
            major_segs=3,
            minor_segs=3,
            phase_rad=0.0,  # apex points forward (+Z) toward cable turnbuckle
            mat_idx=1,
        )

    # 6 coaxial machined two-tone brushed-steel/brushed-brass turnbuckle tensioners
    for p0, p1, sag, _bulb_ts, tb_s0 in CATENARY_SPANS:
        c0_b = t2b(_eval_catenary(p0, p1, sag, 0.0))
        c1_b = t2b(_eval_catenary(p0, p1, sag, 1.0 / float(CABLE_SEGS)))
        chord_dir_b = (c1_b - c0_b).normalized()
        _add_machined_turnbuckle_b(
            bm_rig,
            c0_b,
            chord_dir_b,
            s_start=tb_s0,
            cone_len=0.028,
            barrel_len=0.092,
            radius=0.0112,
            sides=4,
            mat_steel=1,
            mat_brass=2,
        )

    rig_mats = [mats["blackened_steel"], mats["brushed_steel"], mats["brushed_brass"]]
    rig_obj = _finalize_mesh_object(
        "CD_29_StringLight_Rig",
        bm_rig,
        cabin_static,
        rig_mats,
        uv_scale=1.5,
    )

    # -----------------------------------------------------------------------
    # Mesh 2: CD_29_Edison_Brass_Collars
    #   - 14 slender stepped vintage brushed-brass socket collars crowning all
    #     14 Edison bulb holders strictly above glowing Emissive_String_Bulb_*
    # -----------------------------------------------------------------------
    bm_collars = bmesh.new()
    for p0, p1, sag, bulb_ts, _tb_s0 in CATENARY_SPANS:
        for bt in bulb_ts:
            bx, by, bz = _eval_catenary(p0, p1, sag, bt)
            _add_stepped_edison_brass_collar_t(
                bm_collars,
                bx,
                by,
                bz,
                sides=5,
                r_shoulder=0.0138,
                r_rim=0.0150,
                mat_idx=0,
            )

    collars_obj = _finalize_mesh_object(
        "CD_29_Edison_Brass_Collars",
        bm_collars,
        cabin_static,
        [mats["brushed_brass"]],
        uv_scale=2.0,
    )

    created = [rig_obj, collars_obj]
    total_tris = sum(
        sum(max(0, len(p.vertices) - 2) for p in o.data.polygons)
        for o in created
    )
    used_mat_names = sorted({m.name for o in created for m in o.data.materials if m is not None})

    return {
        "module": MODULE_NAME,
        "objects": [o.name for o in created],
        "triangles": total_tris,
        "materials": used_mat_names,
    }


# ---------------------------------------------------------------------------
# Standalone Blender 5.3 Verification Self-Test
# ---------------------------------------------------------------------------


def _verify_closed_components_outward(obj: bpy.types.Object) -> int:
    """Assert every connected component is closed watertight manifold with outward normals."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.normal_update()

    non_manifold = [e for e in bm.edges if not e.is_manifold]
    assert not non_manifold, f"{obj.name} has {len(non_manifold)} non-manifold edges"
    for f in bm.faces:
        assert f.normal.length > 0.99, f"{obj.name} has zero/degenerate face normal"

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
        assert signed_vol > 0.0, (
            f"{obj.name} component #{comp_count} has inverted signed_vol={signed_vol:.8f}"
        )
        comp_count += 1

    bm.free()
    return comp_count


def _verify_standalone() -> None:
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    layout: dict[str, Any] = {}
    if layout_path.is_file():
        layout = json.loads(layout_path.read_text(encoding="utf-8"))

    bpy.ops.wm.read_factory_settings(use_empty=True)
    cabin_static = bpy.data.objects.new("Cabin_Static", None)
    cabin_static.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(cabin_static)
    groups = {"Cabin_Static": cabin_static}

    result = build_detail(layout, groups, None)
    bpy.context.view_layer.update()

    assert result["module"] == MODULE_NAME, f"Unexpected module: {result['module']}"
    assert len(result["objects"]) == 2, f"Expected 2 objects, got {result['objects']}"
    total_tris = int(result["triangles"])
    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Triangle count {total_tris} out of [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}]"
    )

    objs = [bpy.data.objects[name] for name in result["objects"]]
    all_xs: list[float] = []
    all_ys: list[float] = []
    all_zs: list[float] = []

    for obj in objs:
        assert obj.name.startswith("CD_29_"), f"Bad object naming: {obj.name}"
        assert obj.parent == cabin_static, f"{obj.name} not parented to Cabin_Static"
        mesh = obj.data
        assert len(mesh.uv_layers) >= 1 and mesh.uv_layers[0].name == "UVMap", (
            f"{obj.name} missing UVMap at slot 0"
        )
        assert len(mesh.color_attributes) == 0, f"{obj.name} leaked vertex color attributes"

        for d in mesh.uv_layers[0].data:
            u, v = d.uv
            assert math.isfinite(u) and math.isfinite(v), f"{obj.name} non-finite UV"

        for mat in mesh.materials:
            assert mat is not None and mat.node_tree is not None
            bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
            assert bsdf is not None, f"{mat.name} missing Principled BSDF"
            assert abs(bsdf.inputs["Coat Weight"].default_value) < 1e-5, f"{mat.name} Coat Weight != 0"
            assert abs(bsdf.inputs["Sheen Weight"].default_value) < 1e-5, f"{mat.name} Sheen Weight != 0"
            assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5, (
                f"{mat.name} Specular IOR Level != 0.5"
            )

        comp_count = _verify_closed_components_outward(obj)
        mw = obj.matrix_world
        for v in mesh.vertices:
            tx, ty, tz = b2t(mw @ v.co)
            all_xs.append(tx)
            all_ys.append(ty)
            all_zs.append(tz)
            # Grounding & deck-perimeter sanity check
            assert ty >= 0.24 - 1e-4, f"{obj.name} vertex below deck Y=0.24: {ty:.4f}"
            assert -4.80 <= tx <= 5.60, f"{obj.name} vertex outside deck X [-4.80, 5.60]: {tx:.4f}"
            assert 0.30 <= tz <= 4.80, f"{obj.name} vertex outside Z [0.30, 4.80]: {tz:.4f}"
            # Verify SW post flange stays strictly clear of Weather_Station_Mast base (X>=-4.668, Z<=4.668)
            if ty < 0.35 and tx < -4.0:
                assert tx < -4.675 or tz > 4.675, (
                    f"{obj.name} collides with Weather_Station_Mast base at ({tx:.4f}, {ty:.4f}, {tz:.4f})"
                )

        print(
            f"  - {obj.name}: tris={sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)}, "
            f"components={comp_count}, mats={[m.name for m in mesh.materials]}"
        )

    # Verify all 14 stepped brass collars stay strictly >=2.5mm above glowing bulb glass top caps
    collars_obj = bpy.data.objects["CD_29_Edison_Brass_Collars"]
    bm_c = bmesh.new()
    bm_c.from_mesh(collars_obj.data)
    bulb_centers = [
        _eval_catenary(p0, p1, sag, bt)
        for p0, p1, sag, bulb_ts, _ in CATENARY_SPANS
        for bt in bulb_ts
    ]
    assert len(bulb_centers) == 14, f"Expected 14 bulbs, got {len(bulb_centers)}"
    for idx, (bx, by, bz) in enumerate(bulb_centers):
        bulb_glass_top_y = by + BULB_GLASS_TOP_OFFSET
        near_ys = [
            b2t(v.co)[1]
            for v in bm_c.verts
            if math.hypot(b2t(v.co)[0] - bx, b2t(v.co)[2] - bz) < 0.025
        ]
        assert near_ys, f"Missing brass collar near bulb {idx:02d} ({bx:.3f}, {by:.3f}, {bz:.3f})"
        collar_bot_y = min(near_ys)
        clearance = collar_bot_y - bulb_glass_top_y
        assert clearance >= 0.0025, (
            f"Collar {idx:02d} clearance above bulb glass top too small: {clearance*1000:.2f}mm"
        )
    bm_c.free()

    print(f"[{MODULE_NAME}] VERIFIED OK | total_tris={total_tris} | materials={result['materials']}")
    print(
        f"  - Three.js Y-up World BBox: "
        f"min=({min(all_xs):.4f}, {min(all_ys):.4f}, {min(all_zs):.4f}) "
        f"max=({max(all_xs):.4f}, {max(all_ys):.4f}, {max(all_zs):.4f})"
    )


if __name__ == "__main__":
    _verify_standalone()
