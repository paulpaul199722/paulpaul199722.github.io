"""V2 HQ Main Pavilion curated architectural-maquette interior (`Col_Landmark_HQ`).

Builds the living V2 interior fitting cleanly inside `build_hq_hub.py`'s walls,
hearth chimney, and smoked-oak deck (`bz = 2.800m`), exposing:
  - `Pivot_HQ_Vinyl` at Blender (-0.38, 1.52, 3.485)
  - `Screen_HQ_Left` & `Screen_HQ_Right` flat quads with explicit [0..1]^2 UVMap
  - `Prop_HQ_EspressoCarafe` centered at Blender (2.08, 1.46, 3.68)
  - Grouped static interior furniture (`<= 5` static meshes, `<= 1,800` tris total)
"""
from __future__ import annotations

import math
import sys
from pathlib import Path
from typing import Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

BLENDER_DIR = Path(__file__).resolve().parent
if str(BLENDER_DIR) not in sys.path:
    sys.path.insert(0, str(BLENDER_DIR))

import common_kit as ck  # noqa: E402

FLOOR_Z = 2.800
V1_INTERIOR_NAMES = (
    "HQ_Interior_TimberFurniture",
    "HQ_Interior_LoungeSofa",
    "HQ_Interior_DeskHardware",
    "HQ_Interior_TerracottaVessels",
    "Emissive_HQ_InteriorCoves",
)
V2_PREFIXES = (
    "HQ_Int_",
    "HQ_Vinyl_",
    "Pivot_HQ_Vinyl",
    "Screen_HQ_",
    "Prop_HQ_EspressoCarafe",
)


def _clear_previous_interiors() -> None:
    """Remove obsolete V1 HQ furniture and prior V2 interior objects idempotently."""
    for obj in list(bpy.data.objects):
        if obj.name in V1_INTERIOR_NAMES or obj.name.startswith(V2_PREFIXES):
            bpy.data.objects.remove(obj, do_unlink=True)


def _add_painted_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    center: Sequence[float],
    hex_str: str,
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
) -> None:
    verts = ck.add_box(bm, size, center, rot_euler)
    ck.paint_verts_color(bm, verts, hex_str)


def _add_painted_cyl(
    bm: bmesh.types.BMesh,
    r1: float,
    r2: float,
    depth: float,
    segments: int,
    center: Sequence[float],
    hex_str: str,
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
) -> None:
    verts = ck.add_cylinder(bm, r1, r2, depth, segments, center, rot_euler)
    ck.paint_verts_color(bm, verts, hex_str)


def _activate_color_layer(obj: bpy.types.Object) -> None:
    me = obj.data
    if me and me.color_attributes and "Color" in me.color_attributes:
        me.color_attributes.active_color = me.color_attributes["Color"]


def _make_screen_quad(
    name: str,
    center: tuple[float, float, float],
    rot_z: float,
    width: float,
    height: float,
    col_emissive: bpy.types.Collection,
) -> bpy.types.Object:
    """Create a standalone flat screen quad facing -X (rotated by rot_z) with exact [0..1]^2 UVMap."""
    hw = 0.5 * width
    hh = 0.5 * height
    rot_mat = Euler((0.0, 0.0, rot_z), "XYZ").to_matrix()
    expected_normal = (rot_mat @ Vector((-1.0, 0.0, 0.0))).normalized()

    # Viewer sits at -X looking +X: Left = +Y, Right = -Y, Bottom = -Z, Top = +Z
    local_corners = [
        (rot_mat @ Vector((0.0, +hw, -hh)), (0.0, 0.0)),  # BL
        (rot_mat @ Vector((0.0, -hw, -hh)), (1.0, 0.0)),  # BR
        (rot_mat @ Vector((0.0, -hw, +hh)), (1.0, 1.0)),  # TR
        (rot_mat @ Vector((0.0, +hw, +hh)), (0.0, 1.0)),  # TL
    ]

    bm = bmesh.new()
    bm_verts = [bm.verts.new(pos) for pos, _ in local_corners]
    face = bm.faces.new(bm_verts)
    bm.normal_update()
    if face.normal.dot(expected_normal) < 0.0:
        face.normal_flip()

    obj = ck.bmesh_to_object(
        bm,
        name,
        "Mat_Emissive_Warm",
        col_emissive,
        location=center,
        auto_uv=False,
    )
    me = obj.data
    # Re-verify outward normal after bmesh_to_object's recalc_face_normals
    if me.polygons and me.polygons[0].normal.dot(expected_normal) < 0.0:
        me.flip_normals()
        me.update()

    uv_layer = me.uv_layers.new(name="UVMap") if not me.uv_layers else me.uv_layers[0]
    uv_layer.name = "UVMap"
    for poly in me.polygons:
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            best_uv = min(local_corners, key=lambda item: (co - item[0]).length_squared)[1]
            uv_layer.data[li].uv = best_uv
    uv_layer.active = True
    uv_layer.active_render = True
    return obj


def _populate_desk_and_chair(
    bm_oak: bmesh.types.BMesh,
    bm_bronze: bmesh.types.BMesh,
    bm_brass: bmesh.types.BMesh,
    bm_enamel: bmesh.types.BMesh,
) -> None:
    """East walnut L-desk, ergonomic task chair, monitor arms/bezels & desk accessories."""
    # Walnut L-desk: main east wing X[1.80, 2.58], Y[-1.36, +0.28], south return X[1.22, 1.796] (4mm shadow joint)
    ck.add_box(bm_oak, (0.78, 1.64, 0.048), (2.19, -0.54, 3.526))
    ck.add_box(bm_oak, (0.576, 0.58, 0.048), (1.508, -1.07, 3.526))
    # Bronze architectural slab legs & modesty tie bar (z = 2.800..3.502)
    ck.add_box(bm_bronze, (0.70, 0.040, 0.702), (2.19, 0.22, 3.151))
    ck.add_box(bm_bronze, (0.70, 0.040, 0.702), (2.19, -1.30, 3.151))
    ck.add_box(bm_bronze, (0.040, 0.50, 0.702), (1.28, -1.07, 3.151))
    ck.add_box(bm_bronze, (0.032, 1.48, 0.045), (2.50, -0.54, 3.120))
    # Ergonomic task chair at (1.44, -0.54, 2.800) facing +X
    ck.add_box(bm_bronze, (0.044, 0.044, 0.39), (1.44, -0.54, 3.030))
    ck.add_box(bm_bronze, (0.44, 0.032, 0.030), (1.44, -0.54, 2.818))
    ck.add_box(bm_bronze, (0.032, 0.44, 0.030), (1.44, -0.54, 2.818))
    ck.add_box(bm_oak, (0.44, 0.46, 0.036), (1.44, -0.54, 3.240))
    ck.add_box(bm_oak, (0.036, 0.42, 0.42), (1.23, -0.54, 3.470), (0.0, -0.10, 0.0))
    _add_painted_box(bm_enamel, (0.40, 0.42, 0.026), (1.45, -0.54, 3.271), "#2B3038")
    for ay in (-0.75, -0.33):
        ck.add_box(bm_bronze, (0.28, 0.032, 0.024), (1.42, ay, 3.390))

    # Dual articulated monitor stand, arms & slim bezels (screens sit 17mm proud toward -X)
    ck.add_box(bm_bronze, (0.040, 0.040, 0.34), (2.48, -0.54, 3.720))
    ck.add_box(bm_bronze, (0.026, 0.30, 0.026), (2.41, -0.39, 3.830), (0.0, 0.0, -0.42))
    ck.add_box(bm_bronze, (0.026, 0.30, 0.026), (2.41, -0.69, 3.830), (0.0, 0.0, 0.42))
    ck.add_box(bm_bronze, (0.026, 0.56, 0.30), (2.340, -0.244, 3.830), (0.0, 0.0, 0.16))
    ck.add_box(bm_bronze, (0.026, 0.56, 0.30), (2.340, -0.836, 3.830), (0.0, 0.0, -0.16))

    # Desk mat, mechanical keyboard, mouse, notebook & brass architect lamp
    _add_painted_box(bm_enamel, (0.38, 0.68, 0.008), (2.04, -0.54, 3.554), "#262B33")
    _add_painted_box(bm_enamel, (0.13, 0.34, 0.016), (1.98, -0.56, 3.566), "#E5DDD0")
    _add_painted_box(bm_enamel, (0.09, 0.056, 0.016), (1.98, -0.28, 3.566), "#232830")
    _add_painted_box(bm_enamel, (0.20, 0.15, 0.016), (1.58, -0.96, 3.558), "#C9973E", (0.0, 0.0, 0.18))
    ck.add_cylinder(bm_brass, 0.062, 0.056, 0.018, 6, (1.42, -1.18, 3.559))
    ck.add_box(bm_brass, (0.016, 0.016, 0.24), (1.42, -1.18, 3.680), (0.0, 0.16, 0.0))
    ck.add_cylinder(bm_brass, 0.050, 0.022, 0.072, 6, (1.48, -1.14, 3.790), (0.0, 0.55, 0.4))


def _populate_credenza_and_espresso(
    bm_oak: bmesh.types.BMesh,
    bm_trav: bmesh.types.BMesh,
    bm_bronze: bmesh.types.BMesh,
    bm_brass: bmesh.types.BMesh,
    bm_enamel: bmesh.types.BMesh,
) -> None:
    """North fluted walnut credenza, speakers, leaning LPs & NE espresso bar counter."""
    # Fluted walnut credenza X[-1.85, +0.25], Y[1.30, 1.76], Z[2.800, 3.420]
    ck.add_box(bm_oak, (2.10, 0.46, 0.620), (-0.80, 1.53, 3.110))
    for rx in (-1.50, -0.80, -0.10):
        ck.add_box(bm_oak, (0.036, 0.022, 0.56), (rx, 1.292, 3.110))

    # Turntable plinth cleanly below Pivot_HQ_Vinyl (bz = 3.485; plinth top = 3.474)
    ck.add_box(bm_oak, (0.46, 0.36, 0.050), (-0.34, 1.52, 3.449))
    # Static brass gimbal turret, counterweight & tonearm hovering cleanly at z = 3.512
    ck.add_cylinder(bm_brass, 0.024, 0.020, 0.048, 6, (-0.17, 1.63, 3.498))
    ck.add_cylinder(bm_brass, 0.014, 0.014, 0.030, 6, (-0.15, 1.67, 3.514), (math.radians(90), 0.0, 0.48))
    ck.add_box(bm_brass, (0.010, 0.21, 0.010), (-0.22, 1.53, 3.512), (0.0, 0.0, 0.48))
    ck.add_box(bm_bronze, (0.024, 0.042, 0.016), (-0.27, 1.435, 3.508), (0.0, 0.0, 0.48))

    # Twin walnut bookshelf speakers w/ recessed baffles & brass driver cones
    for sx in (-1.54, 0.08):
        ck.add_box(bm_oak, (0.22, 0.24, 0.316), (sx, 1.52, 3.582))
        ck.add_box(bm_bronze, (0.18, 0.014, 0.280), (sx, 1.396, 3.580))
        ck.add_cylinder(bm_brass, 0.052, 0.030, 0.018, 6, (sx, 1.384, 3.535), (math.radians(90), 0.0, 0.0))

    # Bronze vinyl rack end-bookends & 4 leaning LP sleeves
    ck.add_box(bm_bronze, (0.012, 0.22, 0.22), (-1.20, 1.52, 3.534))
    ck.add_box(bm_bronze, (0.012, 0.22, 0.22), (-0.76, 1.52, 3.534))
    lp_specs = (
        (-1.13, 0.14, "#B85136"),
        (-1.04, 0.08, "#E5DDD0"),
        (-0.94, -0.05, "#4E6E58"),
        (-0.84, -0.14, "#C9973E"),
    )
    for lx, tilt, hex_c in lp_specs:
        _add_painted_box(bm_enamel, (0.020, 0.26, 0.27), (lx, 1.52, 3.565), hex_c, (0.0, tilt, 0.0))

    # NE Espresso bar counter: walnut base + honed travertine slab (top bz = 3.580)
    ck.add_box(bm_oak, (1.32, 0.56, 0.720), (1.78, 1.48, 3.160))
    ck.add_box(bm_trav, (1.36, 0.60, 0.060), (1.78, 1.48, 3.550))

    # E61-style stainless & brass espresso machine + burr grinder + 2 ceramic mugs
    _add_painted_box(bm_enamel, (0.34, 0.34, 0.34), (1.58, 1.52, 3.750), "#CFD6DF")
    _add_painted_box(bm_enamel, (0.34, 0.14, 0.042), (1.58, 1.32, 3.601), "#252A32")
    _add_painted_box(bm_enamel, (0.09, 0.12, 0.12), (1.58, 1.33, 3.760), "#B4BECB")
    _add_painted_box(bm_enamel, (0.026, 0.11, 0.024), (1.58, 1.24, 3.715), "#6B4B32")
    _add_painted_box(bm_enamel, (0.020, 0.012, 0.020), (1.46, 1.346, 3.840), "#34D399")
    ck.add_cylinder(bm_brass, 0.030, 0.030, 0.016, 6, (1.66, 1.346, 3.835), (math.radians(90), 0.0, 0.0))
    ck.add_box(bm_brass, (0.012, 0.012, 0.14), (1.71, 1.35, 3.715), (0.32, 0.0, 0.0))
    ck.add_box(bm_brass, (0.32, 0.012, 0.012), (1.58, 1.37, 3.945))
    # Burr grinder & twin cream espresso mugs flanking Prop_HQ_EspressoCarafe (2.08, 1.46)
    _add_painted_box(bm_enamel, (0.14, 0.18, 0.18), (1.26, 1.52, 3.670), "#2B3038")
    _add_painted_cyl(bm_enamel, 0.042, 0.068, 0.11, 6, (1.26, 1.52, 3.817), "#3C261A")
    for mx, my in ((1.88, 1.36), (2.28, 1.38)):
        _add_painted_cyl(bm_enamel, 0.030, 0.036, 0.066, 6, (mx, my, 3.615), "#EFE8DC")


def _build_vinyl_pivot(
    col_hq: bpy.types.Collection,
    col_pivots: bpy.types.Collection,
) -> list[bpy.types.Object]:
    """Create Pivot_HQ_Vinyl at exact world_contract pos (-0.38, 1.52, 3.485) with spinning children."""
    pivot = ck.create_pivot(
        "Pivot_HQ_Vinyl",
        (-0.38, 1.52, 3.485),
        col_pivots,
        three_pos=(-0.38, 3.485, -1.52),
    )

    # Child 1: Aluminum platter + matte black LP + terracotta center label + cream spin cue
    bm_disc = bmesh.new()
    _add_painted_cyl(bm_disc, 0.145, 0.145, 0.011, 12, (0.0, 0.0, -0.0035), "#C8CFD8")
    _add_painted_cyl(bm_disc, 0.138, 0.138, 0.006, 12, (0.0, 0.0, 0.0055), "#181B21")
    _add_painted_cyl(bm_disc, 0.048, 0.048, 0.003, 8, (0.0, 0.0, 0.0105), "#B85136")
    _add_painted_box(bm_disc, (0.026, 0.010, 0.003), (0.024, 0.0, 0.0135), "#F3ECE0")
    disc_obj = ck.bmesh_to_object(bm_disc, "HQ_Vinyl_Disc", "Mat_Miniature_Enamel", col_hq, smooth=True)
    _activate_color_layer(disc_obj)
    disc_obj.parent = pivot
    disc_obj.location = Vector((0.0, 0.0, 0.0))

    # Child 2: Turned warm-brass stabilizer puck & spindle pin centered on Z spin axis
    bm_spindle = bmesh.new()
    ck.add_cylinder(bm_spindle, 0.020, 0.016, 0.012, 8, (0.0, 0.0, 0.018))
    ck.add_cylinder(bm_spindle, 0.005, 0.004, 0.014, 6, (0.0, 0.0, 0.030))
    spindle_obj = ck.bmesh_to_object(bm_spindle, "HQ_Vinyl_Spindle", "Mat_Brass_Warm", col_hq, smooth=True)
    spindle_obj.parent = pivot
    spindle_obj.location = Vector((0.0, 0.0, 0.0))

    return [pivot, disc_obj, spindle_obj]


def _build_espresso_carafe(col_hq: bpy.types.Collection) -> bpy.types.Object:
    """Create standalone Prop_HQ_EspressoCarafe centered at Blender (2.08, 1.46, 3.68)."""
    bm = bmesh.new()
    # Local origin = (2.08, 1.46, 3.68); counter top bz=3.580 sits cleanly at z_local = -0.100
    # Distinct radii & 1mm vertical clearances guarantee 0 welded internal non-manifold edges
    _add_painted_cyl(bm, 0.056, 0.062, 0.094, 8, (0.0, 0.0, -0.053), "#2B1810")  # Espresso vessel body
    _add_painted_cyl(bm, 0.055, 0.036, 0.060, 8, (0.0, 0.0, 0.026), "#7D4E2D")   # Tapered walnut-collared neck
    _add_painted_cyl(bm, 0.039, 0.047, 0.030, 8, (0.0, 0.0, 0.072), "#DCE8E6")   # Flared glass pouring lip
    _add_painted_cyl(bm, 0.037, 0.031, 0.012, 8, (0.0, 0.0, 0.094), "#C9A45C")   # Brass cap lid
    # Angled dark bronze handle loop on +X side (clear of vessel wall)
    _add_painted_box(bm, (0.014, 0.014, 0.118), (0.076, 0.0, 0.002), "#2A2623")
    _add_painted_box(bm, (0.028, 0.014, 0.014), (0.060, 0.0, 0.054), "#2A2623")

    obj = ck.bmesh_to_object(
        bm,
        "Prop_HQ_EspressoCarafe",
        "Mat_Miniature_Enamel",
        col_hq,
        location=(2.08, 1.46, 3.68),
        smooth=True,
    )
    _activate_color_layer(obj)
    return obj


def _populate_lounge_and_hearth(
    bm_oak: bmesh.types.BMesh,
    bm_trav: bmesh.types.BMesh,
    bm_bronze: bmesh.types.BMesh,
    bm_enamel: bmesh.types.BMesh,
    bm_emissive: bmesh.types.BMesh,
) -> None:
    """Woven rug, warm sunken L-sofa, travertine coffee table & basalt hearth glowing logs."""
    # Woven two-tone architectural rug (2mm clear of oak floor bz=2.800)
    _add_painted_box(bm_enamel, (2.26, 2.00, 0.012), (-0.25, -0.06, 2.808), "#D8CEC0")
    _add_painted_box(bm_enamel, (1.98, 1.72, 0.005), (-0.25, -0.06, 2.818), "#B85136")

    # Warm sunken L-sofa: walnut plinth (4mm corner joint) + beveled travertine/bouclé cushions
    ck.add_box(bm_oak, (1.76, 0.68, 0.100), (-0.16, 0.54, 2.868))
    ck.add_box(bm_oak, (0.70, 1.036, 0.100), (0.37, -0.322, 2.868))
    sofa_verts = []
    for sz, ct in (
        ((1.68, 0.64, 0.175), (-0.16, 0.52, 3.006)),
        ((0.66, 0.98, 0.175), (0.37, -0.31, 3.006)),
        ((1.72, 0.18, 0.350), (-0.16, 0.78, 3.272)),
        ((0.18, 1.48, 0.350), (0.62, -0.05, 3.272)),
        ((0.16, 0.58, 0.220), (-0.96, 0.48, 3.206)),
    ):
        sofa_verts.extend(ck.add_box(bm_trav, sz, ct))
    sofa_vset = set(sofa_verts)
    sofa_edges = [e for e in bm_trav.edges if e.verts[0] in sofa_vset and e.verts[1] in sofa_vset]
    bmesh.ops.bevel(bm_trav, geom=sofa_edges, offset=0.014, segments=1, profile=0.5, affect="EDGES", clamp_overlap=True)
    _add_painted_box(bm_enamel, (0.28, 0.11, 0.24), (-0.72, 0.64, 3.21), "#B85136", (0.18, 0.0, 0.35))
    _add_painted_box(bm_enamel, (0.26, 0.11, 0.23), (0.42, 0.62, 3.21), "#C9973E", (0.20, -0.15, -0.45))
    _add_painted_box(bm_enamel, (0.11, 0.26, 0.23), (0.46, -0.42, 3.21), "#56705A", (0.0, -0.22, 0.15))

    # Travertine low coffee table + curated art folios & ceramic kiln bowl
    ck.add_box(bm_oak, (0.06, 0.42, 0.264), (-0.90, -0.34, 2.950))
    ck.add_box(bm_oak, (0.06, 0.42, 0.264), (-0.34, -0.34, 2.950))
    ck.add_box(bm_trav, (0.94, 0.56, 0.056), (-0.62, -0.34, 3.112))
    _add_painted_box(bm_enamel, (0.24, 0.18, 0.022), (-0.78, -0.32, 3.151), "#2B3A4A", (0.0, 0.0, 0.08))
    _add_painted_box(bm_enamel, (0.20, 0.15, 0.018), (-0.77, -0.32, 3.173), "#EDE5D8", (0.0, 0.0, -0.06))
    _add_painted_cyl(bm_enamel, 0.048, 0.074, 0.068, 6, (-0.42, -0.36, 3.175), "#B85136")

    # Basalt hearth firebox log grate + 3 split glowing logs + hearth bench firewood stack
    for gy in (-0.56, -0.14):
        ck.add_box(bm_bronze, (0.36, 0.024, 0.058), (-1.90, gy, 3.210))
    for gx in (-2.02, -1.78):
        ck.add_box(bm_bronze, (0.022, 0.46, 0.020), (gx, -0.35, 3.268))
    ck.add_cylinder(bm_oak, 0.036, 0.032, 0.40, 6, (-1.95, -0.36, 3.318), (math.radians(88), 0.0, 0.14))
    ck.add_cylinder(bm_oak, 0.034, 0.030, 0.38, 6, (-1.83, -0.34, 3.332), (math.radians(93), 0.0, -0.20))
    ck.add_cylinder(bm_oak, 0.030, 0.026, 0.34, 6, (-1.89, -0.35, 3.392), (math.radians(82), 0.22, 0.32))
    # Glowing hearth flame cores & preserved North gallery wall architectural cove strip
    ck.add_box(bm_emissive, (0.14, 0.22, 0.075), (-1.90, -0.35, 3.350), (0.0, 0.0, 0.12))
    ck.add_box(bm_emissive, (0.09, 0.14, 0.090), (-1.85, -0.36, 3.410), (0.0, 0.0, -0.18))
    ck.add_box(bm_emissive, (2.68, 0.032, 0.036), (-0.65, 1.74, 4.680))
    # Neat firewood cradle on South travertine hearth bench (bench top bz = 3.146)
    for fy in (-1.45, -1.07):
        ck.add_box(bm_bronze, (0.34, 0.016, 0.15), (-1.92, fy, 3.225))
    for ly, lz in ((-1.33, 3.184), (-1.19, 3.184)):
        ck.add_cylinder(bm_oak, 0.034, 0.032, 0.34, 6, (-1.92, ly, lz), (0.0, math.radians(90), 0.0))


def build_hq_interior(contract: dict | None = None) -> list[bpy.types.Object]:
    """Build curated V2 HQ interior inside Col_Landmark_HQ and return all created objects."""
    _clear_previous_interiors()

    col_hq = ck.get_or_create_collection("Col_Landmark_HQ")
    col_emissive = ck.get_or_create_collection("Col_Emissive")
    col_pivots = ck.get_or_create_collection("Col_Pivots")

    bm_oak = bmesh.new()
    bm_trav = bmesh.new()
    bm_bronze = bmesh.new()
    bm_brass = bmesh.new()
    bm_enamel = bmesh.new()
    bm_emissive = bmesh.new()

    _populate_desk_and_chair(bm_oak, bm_bronze, bm_brass, bm_enamel)
    _populate_credenza_and_espresso(bm_oak, bm_trav, bm_bronze, bm_brass, bm_enamel)
    _populate_lounge_and_hearth(bm_oak, bm_trav, bm_bronze, bm_enamel, bm_emissive)

    created: list[bpy.types.Object] = []
    # <= 5 grouped static canonical-material interior meshes
    created.append(ck.bmesh_to_object(bm_oak, "HQ_Int_Oak", "Mat_Oak_Deck", col_hq, uv_scale=0.55))
    created.append(
        ck.bmesh_to_object(
            bm_trav,
            "HQ_Int_Travertine",
            "Mat_Travertine_Wall",
            col_hq,
        )
    )
    created.append(ck.bmesh_to_object(bm_bronze, "HQ_Int_Bronze", "Mat_Bronze_Frame", col_hq))
    created.append(ck.bmesh_to_object(bm_brass, "HQ_Int_Brass", "Mat_Brass_Warm", col_hq, smooth=True))
    enamel_obj = ck.bmesh_to_object(bm_enamel, "HQ_Int_Enamel", "Mat_Miniature_Enamel", col_hq)
    _activate_color_layer(enamel_obj)
    created.append(enamel_obj)

    # Emissive wall graze + hearth glow (replaces V1 cove + old V1 monitor glows)
    created.append(ck.bmesh_to_object(bm_emissive, "Emissive_HQ_InteriorCoves", "Mat_Emissive_Warm", col_emissive))

    # Standalone angled live-canvas dual screens facing West/SW around Blender (2.32, -0.54, 3.83)
    created.append(_make_screen_quad("Screen_HQ_Left", (2.323, -0.247, 3.830), 0.16, 0.52, 0.26, col_emissive))
    created.append(_make_screen_quad("Screen_HQ_Right", (2.323, -0.833, 3.830), -0.16, 0.52, 0.26, col_emissive))

    # Standalone espresso carafe prop + spinning vinyl turntable pivot assembly
    created.append(_build_espresso_carafe(col_hq))
    created.extend(_build_vinyl_pivot(col_hq, col_pivots))

    ck.apply_all_transforms(created)
    return created


build = build_hq_interior
