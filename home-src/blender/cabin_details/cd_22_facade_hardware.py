#!/usr/bin/env python3
"""Cabin architectural detail module 22: Charred-Timber Facade Hardware & Joinery.

Adds crisp Nordic architectural metalwork and entry storytelling nodes tightly
mounted against the Shou Sugi Ban charred-cedar exterior walls (`Mat_ShouSugiBan`)
of the Modern Nordic Cabin:
  1. `CD_22_Facade_Corner_Hardware` (`Cabin_Static`):
     - 4 full-height brake-formed L-section blackened-steel exterior corner
       flashings wrapping the SW, SE, NW, and NE vertical corners with a crisp
       45-degree outer catchlight chamfer (NE corner chamfered 10mm clear of
       the vertical NE rain downspout & clamp collars).
     - 5 architectural blackened-steel post/beam shear cap plates fastened with
       10 protruding 6-sided countersunk brushed-stainless hex-bolt heads at
       canonical exterior structural junctions (South spine canopy tie,
       South-East canopy header, East loft rim-beam, West hearth loft rim-beam,
       North loft-step rim-beam).
  2. `CD_22_Entry_Signage_Mailbox` (`Cabin_Static`):
     - Minimalist dark-bronze entry chime doorbell with recessed matte-black
       bezel, circular brushed-brass push button, and upper acoustic slit bar,
       mounted on the solid latch-side pier beside `Door_Front_Entry`.
     - Crisp 3D raised brushed-brass architectural numerals `"01"` mounted on a
       dark-bronze shadow backing bar directly above the doorbell and cleanly
       below `Emissive_Sconce_Front_R` to catch its warm downward light pool.
     - Sleek Nordic folded blackened-steel wall-mounted mailbox with overhanging
       pitched rain-cap lid, recessed front door leaf, tilted brushed-brass
       mail-slot flap, minimal brass nameplate strip, and brushed-steel lock
       cylinder on the sheltered South-East solid facade pier.

Coordinate mapping:
    Three.js (x, y, z) [+Y up, +X right, +Z front]
    -> Blender (x, -z, y) [+Z up, +X right, -Y front]

Public entrypoint:
    build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict

Standalone verification:
    /opt/homebrew/bin/blender --background --factory-startup --python-exit-code 1 \\
        --python home-src/blender/cabin_details/cd_22_facade_hardware.py
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Vector

MODULE_NAME = "cd_22_facade_hardware"
TRIANGLE_BUDGET_MIN = 350
TRIANGLE_BUDGET_MAX = 650

# Shou Sugi Ban horizontal cladding plank projection depth from build_shell.py
_CLADDING_DEPTH = 0.013

# Fallback material specs (lean Principled BSDF, zero Coat/Sheen/Specular ext)
_MATERIAL_SPECS: dict[str, dict[str, Any]] = {
    "Mat_Anodized_Dark": {
        "aliases": ("anodized_dark", "Mat_Anodized_Dark"),
        "srgb": (0.088, 0.092, 0.105),
        "roughness": 0.28,
        "metallic": 0.88,
    },
    "Mat_Int_Steel_Blackened": {
        "aliases": ("steel_black", "steel_blackened", "Mat_Int_Steel_Blackened"),
        "srgb": (0.106, 0.114, 0.133),
        "roughness": 0.32,
        "metallic": 0.86,
    },
    "Mat_Brushed_Steel": {
        "aliases": ("brushed_steel", "steel_brushed", "Mat_Brushed_Steel"),
        "srgb": (0.760, 0.785, 0.815),
        "roughness": 0.24,
        "metallic": 0.90,
    },
    "Mat_Brushed_Brass": {
        "aliases": ("brushed_brass", "brass", "Mat_Brushed_Brass"),
        "srgb": (0.788, 0.608, 0.337),
        "roughness": 0.24,
        "metallic": 0.92,
    },
    "Mat_Int_Bronze_Blackened": {
        "aliases": ("bronze_blackened", "dark_bronze", "Mat_Int_Bronze_Blackened"),
        "srgb": (0.153, 0.125, 0.106),
        "roughness": 0.32,
        "metallic": 0.88,
    },
}


# ---------------------------------------------------------------------------
# Coordinate, Layout & Lean Material Helpers
# ---------------------------------------------------------------------------


def _t2b(pt: Sequence[float]) -> Vector:
    """Map Three.js (x, y, z) -> Blender (x, -z, y)."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def _b2t(pt: Sequence[float]) -> tuple[float, float, float]:
    """Map Blender (x, y, z) -> Three.js (x, z, -y)."""
    return (float(pt[0]), float(pt[2]), -float(pt[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _roof_soffit_y(layout: dict, three_z: float) -> float:
    """Evaluate exact sloped roof soffit elevation Y (Three.js meters) at Z."""
    sp = (
        layout.get("architecture", {})
        .get("roof", {})
        .get("slopePlane", {})
    )
    ref_z = float(sp.get("referenceZ", -3.85))
    base_y = float(sp.get("soffitBaseY", 5.75))
    slope = float(sp.get("slopePerMeterZ", 0.085294))
    return base_y + (float(three_z) - ref_z) * slope


def _resolve_exterior_bounds(layout: dict) -> dict[str, float]:
    """Read canonical exterior wall outer planes and entry pier bounds from layout."""
    walls = {
        w.get("id"): w
        for w in layout.get("architecture", {}).get("walls", [])
        if isinstance(w, dict)
    }

    def _box(wid: str, default_min: Sequence[float], default_max: Sequence[float]) -> tuple[list[float], list[float]]:
        w = walls.get(wid, {})
        b = w.get("box", {})
        mn = b.get("min", default_min)
        mx = b.get("max", default_max)
        return [float(v) for v in mn], [float(v) for v in mx]

    n_min, _ = _box("Wall_North_Exterior", [-4.4, 0.28, -3.2], [4.4, 5.81, -2.96])
    w_min, _ = _box("Wall_West_Exterior", [-4.4, 0.28, -3.2], [-4.16, 6.27, 2.2])
    _, s_liv_max = _box("Wall_South_Living_Facade", [-4.4, 0.28, 1.96], [0.6, 6.27, 2.2])
    s_well_min, s_well_max = _box("Wall_South_Wellness_Facade", [0.6, 0.28, 1.96], [4.4, 3.04, 2.2])
    _, e_max = _box("Wall_East_Exterior", [4.16, 0.28, -3.2], [4.4, 6.11, 2.2])

    # Extract Door_Front_Entry and Win_South_Living_StairBay bounds for exact Pier B centering
    door_max_x = -2.14
    stair_win_min_x = -2.04
    for op in walls.get("Wall_South_Living_Facade", {}).get("openings", []):
        oid = op.get("id")
        if oid == "Door_Front_Entry":
            door_max_x = float(op["max"][0])
        elif oid == "Win_South_Living_StairBay":
            stair_win_min_x = float(op["min"][0])

    # Extract Door_Patio_Sliding right edge for South-East Pier D bounds
    patio_max_x = 3.70
    for op in walls.get("Wall_South_Wellness_Facade", {}).get("openings", []):
        if op.get("id") == "Door_Patio_Sliding":
            patio_max_x = float(op["max"][0])

    arch = layout.get("architecture", {})
    ground_y = float(arch.get("groundFloorY", 0.28))
    ground_ceil_y = float(arch.get("groundCeilingY", 3.04))
    loft_floor_y = float(arch.get("loftFloorY", 3.28))

    return {
        "x_west": w_min[0],
        "x_east": e_max[0],
        "z_north": n_min[2],
        "z_south": max(s_liv_max[2], s_well_max[2]),
        "spine_x": s_well_min[0],
        "ground_y": ground_y,
        "ground_ceil_y": ground_ceil_y,
        "loft_floor_y": loft_floor_y,
        "pier_b_x0": door_max_x,
        "pier_b_x1": stair_win_min_x,
        "pier_d_x0": patio_max_x,
        "pier_d_x1": e_max[0],
    }


def _resolve_material(
    canonical_name: str,
    materials: dict | None,
) -> bpy.types.Material:
    """Reuse existing scene/dict material or create a lean Principled BSDF fallback."""
    spec = _MATERIAL_SPECS[canonical_name]
    if isinstance(materials, dict):
        for key in (canonical_name, *spec["aliases"]):
            mat = materials.get(key)
            if isinstance(mat, bpy.types.Material):
                return mat

    existing = bpy.data.materials.get(canonical_name)
    if existing is not None:
        return existing

    # Standalone lean Principled BSDF (strictly Coat=0, Sheen=0, Specular IOR Level=0.5)
    mat = bpy.data.materials.new(name=canonical_name)
    if not mat.node_tree:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    r, g, b = spec["srgb"]
    bsdf.inputs["Base Color"].default_value = (
        _srgb_to_linear(r),
        _srgb_to_linear(g),
        _srgb_to_linear(b),
        1.0,
    )
    bsdf.inputs["Roughness"].default_value = float(spec["roughness"])
    bsdf.inputs["Metallic"].default_value = float(spec["metallic"])
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.0
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.5
    return mat


def _link_to_parent_collection(
    obj: bpy.types.Object, parent: bpy.types.Object | None
) -> None:
    """Link object into parent's collection (or active scene collection)."""
    target_col = None
    if parent is not None and parent.users_collection:
        target_col = parent.users_collection[0]
    if target_col is None:
        target_col = bpy.context.scene.collection
    if obj.name not in target_col.objects:
        target_col.objects.link(obj)


def _apply_metric_box_uv(bm: bmesh.types.BMesh, scale: float = 1.0) -> None:
    """Assign world-metric tri-planar box-projected UVs into layer `UVMap`."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x * scale, co.y * scale
            elif ax >= ay and ax >= az:
                u, v = co.y * scale, co.z * scale
            else:
                u, v = co.x * scale, co.z * scale
            loop[uv_layer].uv = (u, v)


def _finalize_mesh_object(
    name: str,
    bm: bmesh.types.BMesh,
    parent: bpy.types.Object,
    mats: Sequence[bpy.types.Material],
    uv_scale: float = 1.0,
) -> bpy.types.Object:
    """Recalculate outward normals, assign metric UVMap, build Mesh & parent."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()
    _apply_metric_box_uv(bm, scale=uv_scale)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for m in mats:
        mesh.materials.append(m)

    # Crisp flat architectural metalwork shading on planar facets
    for poly in mesh.polygons:
        poly.use_smooth = False

    mesh.calc_loop_triangles()
    obj = bpy.data.objects.new(name, mesh)
    _link_to_parent_collection(obj, parent)
    obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# Clean Watertight Convex BMesh Builders (Three.js Coordinates)
# ---------------------------------------------------------------------------


def _add_prism_from_quads_t(
    bm: bmesh.types.BMesh,
    ring_a: Sequence[tuple[float, float, float]],
    ring_b: Sequence[tuple[float, float, float]],
    mat_idx: int,
) -> None:
    """Create a closed watertight prism connecting two matching N-vertex rings (Three.js pts)."""
    n = len(ring_a)
    assert n == len(ring_b) and n >= 3
    va = [bm.verts.new(_t2b(p)) for p in ring_a]
    vb = [bm.verts.new(_t2b(p)) for p in ring_b]
    new_faces: list[bmesh.types.BMFace] = []

    for i in range(n):
        j = (i + 1) % n
        f = bm.faces.new((va[i], va[j], vb[j], vb[i]))
        f.material_index = mat_idx
        new_faces.append(f)

    fa = bm.faces.new(list(reversed(va)))
    fa.material_index = mat_idx
    new_faces.append(fa)

    fb = bm.faces.new(vb)
    fb.material_index = mat_idx
    new_faces.append(fb)

    bmesh.ops.recalc_face_normals(bm, faces=new_faces)


def _add_box_t(
    bm: bmesh.types.BMesh,
    tmin: Sequence[float],
    tmax: Sequence[float],
    mat_idx: int,
) -> None:
    """Add an axis-aligned closed box in Three.js coordinates (12 tris)."""
    x0, y0, z0 = float(tmin[0]), float(tmin[1]), float(tmin[2])
    x1, y1, z1 = float(tmax[0]), float(tmax[1]), float(tmax[2])
    ring_bot = [
        (x0, y0, z0),
        (x1, y0, z0),
        (x1, y0, z1),
        (x0, y0, z1),
    ]
    ring_top = [
        (x0, y1, z0),
        (x1, y1, z0),
        (x1, y1, z1),
        (x0, y1, z1),
    ]
    _add_prism_from_quads_t(bm, ring_bot, ring_top, mat_idx)


def _add_regular_prism_t(
    bm: bmesh.types.BMesh,
    center_t: tuple[float, float, float],
    normal_axis: str,
    radius: float,
    depth_neg: float,
    depth_pos: float,
    sides: int,
    mat_idx: int,
    angle_offset_rad: float = 0.0,
) -> None:
    """Add a closed regular N-gon prism aligned along a Three.js wall normal (+X/-X/+Z/-Z).

    `depth_neg` extends into the wall (opposite normal), `depth_pos` projects outward.
    """
    cx, cy, cz = center_t
    ring_in: list[tuple[float, float, float]] = []
    ring_out: list[tuple[float, float, float]] = []

    for i in range(sides):
        ang = angle_offset_rad + 2.0 * math.pi * (i / float(sides))
        u = radius * math.cos(ang)
        v = radius * math.sin(ang)
        if normal_axis == "+Z":
            ring_in.append((cx + u, cy + v, cz - depth_neg))
            ring_out.append((cx + u, cy + v, cz + depth_pos))
        elif normal_axis == "-Z":
            ring_in.append((cx - u, cy + v, cz + depth_neg))
            ring_out.append((cx - u, cy + v, cz - depth_pos))
        elif normal_axis == "+X":
            ring_in.append((cx - depth_neg, cy + v, cz - u))
            ring_out.append((cx + depth_pos, cy + v, cz - u))
        elif normal_axis == "-X":
            ring_in.append((cx + depth_neg, cy + v, cz + u))
            ring_out.append((cx - depth_pos, cy + v, cz + u))
        else:
            raise ValueError(f"Unsupported normal_axis: {normal_axis}")

    _add_prism_from_quads_t(bm, ring_in, ring_out, mat_idx)


# ---------------------------------------------------------------------------
# 1. Exterior Vertical L-Section Blackened-Steel Corner Flashings (SW/SE/NW/NE)
# ---------------------------------------------------------------------------


def _add_l_corner_flashing_t(
    bm: bmesh.types.BMesh,
    outer_x: float,
    outer_z: float,
    sx: float,
    sz: float,
    y0: float,
    y1: float,
    leg: float,
    thick: float,
    chamfer: float,
    mat_idx: int,
) -> None:
    """Add a crisp vertical brake-formed L-section corner flashing with 45-deg outer bevel.

    Uses explicit convex cap decomposition (2 quads + 1 triangle per cap -> 24 tris total)
    so no concave N-gon triangulation artifacts can occur.
    `sx` in {-1, +1} points outward along X; `sz` in {-1, +1} points outward along Z.
    """
    # Local inward offsets (u along -sx, v along -sz) from outer corner vertex (outer_x, outer_z)
    pts_uv = [
        (chamfer, 0.0),   # 0: Z-face chamfer edge
        (leg, 0.0),       # 1: Z-leg outer tip
        (leg, thick),     # 2: Z-leg wall-seated tip
        (thick, thick),   # 3: inner 90-deg corner
        (thick, leg),     # 4: X-leg wall-seated tip
        (0.0, leg),       # 5: X-leg outer tip
        (0.0, chamfer),   # 6: X-face chamfer edge
    ]

    bot_v = [
        bm.verts.new(_t2b((outer_x - sx * u, y0, outer_z - sz * v)))
        for u, v in pts_uv
    ]
    top_v = [
        bm.verts.new(_t2b((outer_x - sx * u, y1, outer_z - sz * v)))
        for u, v in pts_uv
    ]

    faces: list[bmesh.types.BMFace] = []
    n = len(pts_uv)
    # 7 vertical side quads (14 tris)
    for i in range(n):
        j = (i + 1) % n
        f = bm.faces.new((bot_v[i], bot_v[j], top_v[j], top_v[i]))
        f.material_index = mat_idx
        faces.append(f)

    # Convex cap decomposition on top & bottom (3 convex faces each = 5 tris each = 10 tris)
    cap_loops = (
        (0, 1, 2, 3),  # Z-leg trapezoid
        (0, 3, 6),     # 45-deg corner bevel gusset
        (6, 3, 4, 5),  # X-leg trapezoid
    )
    for loop_idx in cap_loops:
        ft = bm.faces.new([top_v[k] for k in loop_idx])
        ft.material_index = mat_idx
        faces.append(ft)

        fb = bm.faces.new([bot_v[k] for k in reversed(loop_idx)])
        fb.material_index = mat_idx
        faces.append(fb)

    bmesh.ops.recalc_face_normals(bm, faces=faces)


def _build_corner_flashings(
    bm: bmesh.types.BMesh,
    layout: dict,
    bounds: dict[str, float],
    mat_idx: int,
) -> None:
    """Place crisp L-section blackened-steel corner flashings on SW, SE, NW, NE corners."""
    xw = bounds["x_west"]   # -4.40
    xe = bounds["x_east"]   # +4.40
    zn = bounds["z_north"]  # -3.20
    zs = bounds["z_south"]  # +2.20

    sw_top_y = _roof_soffit_y(layout, zs - 0.04) + 0.010
    ne_top_y = _roof_soffit_y(layout, zn) + 0.010

    # (outer_x, outer_z, sx, sz, y0, y1, leg, thick, chamfer)
    # Every corner clears bolted baseplate gussets, top end-grain caps, string-light
    # anchors (X=-4.28 / +4.28), windows, and the NE rain downspout at (4.44, -3.24).
    corner_specs = [
        # SW corner: hugs structural column [-4.40..-4.24, Z:2.07..2.20], clears gusset Y<=0.351
        (xw - 0.014, zs + 0.014, -1.0, +1.0, 0.365, sw_top_y - 0.026, 0.088, 0.016, 0.005),
        # SE corner: proud of corner batten [4.365..4.418], clears gusset Y<=0.332 & anchor X<=4.304
        (xe + 0.023, zs + 0.023, +1.0, +1.0, 0.348, bounds["ground_ceil_y"] - 0.014, 0.095, 0.012, 0.005),
        # NW corner: proud of corner batten [-4.418..-4.365], sits cleanly between shoes (0.296..3.272)
        (xw - 0.023, zn - 0.023, -1.0, -1.0, 0.304, bounds["loft_floor_y"] - 0.014, 0.095, 0.012, 0.005),
        # NE corner: 10mm diagonal chamfer strictly clears NE downspout pipe & collars at (4.44, -3.24),
        # and terminates cleanly at Y=5.555 immediately beneath the rainwater receiver hopper (Y=5.565..5.655)
        (xe + 0.022, zn - 0.022, +1.0, -1.0, 0.304, min(ne_top_y - 0.024, 5.555), 0.095, 0.012, 0.010),
    ]

    for ox, oz, sx, sz, y0, y1, leg, thick, chamfer in corner_specs:
        _add_l_corner_flashing_t(bm, ox, oz, sx, sz, y0, y1, leg, thick, chamfer, mat_idx)


# ---------------------------------------------------------------------------
# 2. Architectural Countersunk Stainless Hex-Bolt Cap Plates
# ---------------------------------------------------------------------------


def _add_bolted_cap_plate_t(
    bm: bmesh.types.BMesh,
    center_t: tuple[float, float, float],
    normal_axis: str,
    width_u: float,
    height_y: float,
    orientation: str,
    mat_plate: int,
    mat_bolt: int,
) -> None:
    """Add a flush blackened-steel structural cap plate with 2 brushed-stainless hex bolts.

    Plate: 12 tris. 2 x 6-sided closed hex bolts: 40 tris. Total = 52 tris per junction.
    """
    cx, cy, cz = center_t
    plate_in = 0.003   # seats 3mm into cladding/post so zero floating gap
    plate_out = 0.007  # projects 7mm proud of outer cladding face
    hu = width_u * 0.5
    hy = height_y * 0.5

    if normal_axis == "+Z":
        _add_box_t(bm, (cx - hu, cy - hy, cz - plate_in), (cx + hu, cy + hy, cz + plate_out), mat_plate)
    elif normal_axis == "-Z":
        _add_box_t(bm, (cx - hu, cy - hy, cz - plate_out), (cx + hu, cy + hy, cz + plate_in), mat_plate)
    elif normal_axis == "+X":
        _add_box_t(bm, (cx - plate_in, cy - hy, cz - hu), (cx + plate_out, cy + hy, cz + hu), mat_plate)
    elif normal_axis == "-X":
        _add_box_t(bm, (cx - plate_out, cy - hy, cz - hu), (cx + plate_in, cy + hy, cz + hu), mat_plate)
    else:
        raise ValueError(f"Unsupported normal_axis: {normal_axis}")

    # Twin countersunk stainless hex-bolt heads (M16 architectural lag bolts, r=11mm)
    bolt_r = 0.011
    bolt_span = 0.038
    bolt_out_face = plate_out
    for sign in (-1.0, +1.0):
        du = (sign * bolt_span) if orientation == "horizontal" else 0.0
        dy = (sign * bolt_span) if orientation == "vertical" else 0.0

        if normal_axis == "+Z":
            b_ctr = (cx + du, cy + dy, cz + bolt_out_face)
        elif normal_axis == "-Z":
            b_ctr = (cx + du, cy + dy, cz - bolt_out_face)
        elif normal_axis == "+X":
            b_ctr = (cx + bolt_out_face, cy + dy, cz + du)
        else:  # "-X"
            b_ctr = (cx - bolt_out_face, cy + dy, cz + du)

        _add_regular_prism_t(
            bm,
            center_t=b_ctr,
            normal_axis=normal_axis,
            radius=bolt_r,
            depth_neg=0.002,
            depth_pos=0.0065,
            sides=6,
            mat_idx=mat_bolt,
            angle_offset_rad=math.pi / 6.0,
        )


def _build_structural_bolt_plates(
    bm: bmesh.types.BMesh,
    bounds: dict[str, float],
    mat_plate: int,
    mat_bolt: int,
) -> None:
    """Mount 5 exterior structural post/beam stainless hex-bolt cap plates across all 4 walls."""
    zs_clad = bounds["z_south"] + _CLADDING_DEPTH   # +2.213
    zn_clad = bounds["z_north"] - _CLADDING_DEPTH   # -3.213
    xe_clad = bounds["x_east"] + _CLADDING_DEPTH    # +4.413
    xw_clad = bounds["x_west"] - _CLADDING_DEPTH    # -4.413
    spine_x = bounds["spine_x"] + 0.005             # 0.605 (spine column center)
    spine_z = bounds["z_south"] + 0.018             # 2.218 (spine column outer face)

    # All 5 junctions sit strictly inside solid exterior courses (zero groove/window/sconce clash)
    junctions = [
        # 1. South Living/Wellness structural spine column just beneath Wellness Canopy (Y=3.04)
        ((spine_x, 2.900, spine_z), "+Z", 0.054, 0.132, "vertical"),
        # 2. South-East Wellness canopy header beam above mailbox pier (Course 10: Y=2.807..3.034)
        ((4.080, 2.910, zs_clad), "+Z", 0.136, 0.062, "horizontal"),
        # 3. East facade loft floor rim-beam between Study & Loft panoramic windows (Course 11)
        ((xe_clad, 3.175, 0.040), "+X", 0.136, 0.062, "horizontal"),
        # 4. West facade solid hearth pier loft rim-beam above firewood shed (Course 11)
        ((xw_clad, 3.175, 0.540), "-X", 0.136, 0.062, "horizontal"),
        # 5. North facade structural splice where West terrace wall meets East loft wing (Course 11)
        ((-1.400, 3.175, zn_clad), "-Z", 0.136, 0.062, "horizontal"),
    ]

    for ctr, n_axis, w_u, h_y, orient in junctions:
        _add_bolted_cap_plate_t(bm, ctr, n_axis, w_u, h_y, orient, mat_plate, mat_bolt)


# ---------------------------------------------------------------------------
# 3. Entry Chime Doorbell & 3D Raised Brass "01" Numerals (Pier B beside Door)
# ---------------------------------------------------------------------------


def _add_chamfered_zero_t(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    y0: float,
    y1: float,
    z0: float,
    z1: float,
    stroke: float,
    ch_out: float,
    ch_in: float,
    mat_idx: int,
) -> None:
    """Build a watertight hollow 8-point geometric Nordic '0' numeral (32 quads = 64 tris)."""
    ox0, ox1 = x0, x1
    oy0, oy1 = y0, y1
    ix0, ix1 = x0 + stroke, x1 - stroke
    iy0, iy1 = y0 + stroke, y1 - stroke

    # Counter-clockwise 8-vertex chamfered rectangle contours in (X, Y)
    outer_xy = [
        (ox0 + ch_out, oy0),
        (ox1 - ch_out, oy0),
        (ox1, oy0 + ch_out),
        (ox1, oy1 - ch_out),
        (ox1 - ch_out, oy1),
        (ox0 + ch_out, oy1),
        (ox0, oy1 - ch_out),
        (ox0, oy0 + ch_out),
    ]
    inner_xy = [
        (ix0 + ch_in, iy0),
        (ix1 - ch_in, iy0),
        (ix1, iy0 + ch_in),
        (ix1, iy1 - ch_in),
        (ix1 - ch_in, iy1),
        (ix0 + ch_in, iy1),
        (ix0, iy1 - ch_in),
        (ix0, iy0 + ch_in),
    ]

    n = len(outer_xy)
    ob = [bm.verts.new(_t2b((x, y, z0))) for x, y in outer_xy]
    of = [bm.verts.new(_t2b((x, y, z1))) for x, y in outer_xy]
    ib = [bm.verts.new(_t2b((x, y, z0))) for x, y in inner_xy]
    if_ = [bm.verts.new(_t2b((x, y, z1))) for x, y in inner_xy]

    faces: list[bmesh.types.BMFace] = []
    for i in range(n):
        j = (i + 1) % n
        # Front ring quad (+Z)
        faces.append(bm.faces.new((of[i], of[j], if_[j], if_[i])))
        # Back ring quad (-Z)
        faces.append(bm.faces.new((ob[j], ob[i], ib[i], ib[j])))
        # Outer perimeter rim quad
        faces.append(bm.faces.new((ob[i], ob[j], of[j], of[i])))
        # Inner hole rim quad
        faces.append(bm.faces.new((ib[j], ib[i], if_[i], if_[j])))

    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)


def _add_architectural_one_t(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    y0: float,
    y1: float,
    z0: float,
    z1: float,
    stroke: float,
    mat_idx: int,
) -> None:
    """Build a crisp Nordic architectural '1' from 3 clean convex prisms (36 tris)."""
    # Vertical stem aligned slightly right of center to balance angled upper flag
    stem_x1 = x1 - 0.0075
    stem_x0 = stem_x1 - stroke
    foot_y1 = y0 + stroke

    # 1. Vertical main stem (12 tris)
    _add_box_t(bm, (stem_x0, foot_y1 - 0.001, z0), (stem_x1, y1, z1), mat_idx)

    # 2. Horizontal architectural base foot matching exact baseline y0 (12 tris)
    _add_box_t(bm, (x0 + 0.0015, y0, z0), (x1 - 0.0015, foot_y1, z1), mat_idx)

    # 3. Crisp angled upper serif beak sloping cleanly down-left from stem top (12 tris)
    beak_drop = 0.017
    beak_h = stroke * 1.04
    ring_back = [
        (x0, y1 - beak_drop - beak_h, z0),
        (stem_x0 + 0.0015, y1 - beak_h, z0),
        (stem_x0 + 0.0015, y1, z0),
        (x0, y1 - beak_drop, z0),
    ]
    ring_front = [
        (x0, y1 - beak_drop - beak_h, z1),
        (stem_x0 + 0.0015, y1 - beak_h, z1),
        (stem_x0 + 0.0015, y1, z1),
        (x0, y1 - beak_drop, z1),
    ]
    _add_prism_from_quads_t(bm, ring_back, ring_front, mat_idx)


def _build_entry_doorbell_and_numerals(
    bm: bmesh.types.BMesh,
    bounds: dict[str, float],
    mat_anodized: int,
    mat_brass: int,
    mat_bronze: int,
) -> None:
    """Build minimalist dark-bronze entry chime & 3D raised brass '01' on Pier B."""
    pier_cx = 0.5 * (bounds["pier_b_x0"] + bounds["pier_b_x1"])  # -2.090
    z_wall = bounds["z_south"]  # +2.200
    z_seat = z_wall + 0.008     # +2.208 (seated 5mm into 13mm cladding, identical to sconces)

    # --- A. Minimalist Dark-Bronze Entry Chime Doorbell (Course 4: Y=1.246..1.350) ---
    bell_cy = 1.298
    # Outer dark-bronze housing (48mm x 104mm, 12 tris)
    _add_box_t(
        bm,
        (pier_cx - 0.024, bell_cy - 0.052, z_seat),
        (pier_cx + 0.024, bell_cy + 0.052, z_wall + 0.022),
        mat_bronze,
    )
    # Recessed matte-black inner shadow bezel (36mm x 88mm, 12 tris)
    _add_box_t(
        bm,
        (pier_cx - 0.018, bell_cy - 0.044, z_wall + 0.021),
        (pier_cx + 0.018, bell_cy + 0.044, z_wall + 0.025),
        mat_anodized,
    )
    # Upper brushed-brass micro chime acoustic grille bar (22mm x 5mm, 12 tris)
    _add_box_t(
        bm,
        (pier_cx - 0.011, bell_cy + 0.022, z_wall + 0.024),
        (pier_cx + 0.011, bell_cy + 0.027, z_wall + 0.0285),
        mat_brass,
    )
    # Lower circular 8-sided brushed-brass push button (Ø20mm, 28 tris)
    _add_regular_prism_t(
        bm,
        center_t=(pier_cx, bell_cy - 0.018, z_wall + 0.025),
        normal_axis="+Z",
        radius=0.010,
        depth_neg=0.001,
        depth_pos=0.007,
        sides=8,
        mat_idx=mat_brass,
        angle_offset_rad=math.pi / 8.0,
    )

    # --- B. 3D Raised Brushed-Brass Architectural Numerals "01" (Course 5: Y=1.482..1.606) ---
    # Positioned directly inside downward light pool of Emissive_Sconce_Front_R (Y=1.85)
    num_y0, num_y1 = 1.498, 1.590  # 92mm tall numerals
    # Slim dark-bronze architectural shadow backing plate (88mm x 124mm, 12 tris)
    _add_box_t(
        bm,
        (pier_cx - 0.044, num_y0 - 0.016, z_seat),
        (pier_cx + 0.044, num_y1 + 0.016, z_wall + 0.0175),
        mat_bronze,
    )
    num_z0 = z_wall + 0.0165
    num_z1 = z_wall + 0.0295  # 13mm proud 3D architectural brass relief

    # Digit "0": 39mm wide x 92mm tall (64 tris)
    _add_chamfered_zero_t(
        bm,
        x0=pier_cx - 0.038,
        x1=pier_cx + 0.001,
        y0=num_y0,
        y1=num_y1,
        z0=num_z0,
        z1=num_z1,
        stroke=0.0085,
        ch_out=0.009,
        ch_in=0.005,
        mat_idx=mat_brass,
    )
    # Digit "1": 27mm wide x 92mm tall, 10mm kerning gap after "0" (36 tris)
    _add_architectural_one_t(
        bm,
        x0=pier_cx + 0.011,
        x1=pier_cx + 0.038,
        y0=num_y0,
        y1=num_y1,
        z0=num_z0,
        z1=num_z1,
        stroke=0.0085,
        mat_idx=mat_brass,
    )


# ---------------------------------------------------------------------------
# 4. Nordic Minimalist Folded Blackened-Steel Wall-Mounted Mailbox (Pier D)
# ---------------------------------------------------------------------------


def _build_nordic_mailbox(
    bm: bmesh.types.BMesh,
    bounds: dict[str, float],
    mat_anodized: int,
    mat_steel_black: int,
    mat_steel_brushed: int,
    mat_brass: int,
) -> None:
    """Build sleek folded blackened-steel mailbox w/ brass mail-slot flap on South-East Pier D."""
    # Centered cleanly at X=4.00 on solid Pier D (X:[3.70, 4.40]): 12.4cm west of SE brise-soleil
    # post (X=4.26) for 100% unobstructed front-east view, 16.4cm east of Door_Patio_Sliding (3.70),
    # and 24.6cm below Emissive_Sconce_Patio (3.86, Y>=1.756) to catch its warm downward light.
    mb_cx = 4.000
    mb_cy = 1.320
    z_wall = bounds["z_south"]  # +2.200

    half_w = 0.130  # 260mm wide
    y_bot = mb_cy - 0.180  # 1.140
    y_top = mb_cy + 0.162  # 1.482
    z_body_back = z_wall + 0.020   # 2.220
    z_body_front = z_wall + 0.116  # 2.316

    # 1. Rear recessed shadow-gap mounting cleat anchored into wall core through plank groove (12 tris)
    _add_box_t(
        bm,
        (mb_cx - 0.110, y_bot + 0.022, z_wall + 0.002),
        (mb_cx + 0.110, y_top - 0.016, z_body_back + 0.002),
        mat_anodized,
    )

    # 2. Main folded blackened-steel mailbox cabinet body (12 tris)
    _add_box_t(
        bm,
        (mb_cx - half_w, y_bot, z_body_back),
        (mb_cx + half_w, y_top, z_body_front),
        mat_steel_black,
    )

    # 3. Overhanging pitched architectural rain-hood lid (12 tris)
    lid_hw = half_w + 0.006
    lid_z0 = z_body_back - 0.004
    lid_z1 = z_body_front + 0.016  # 16mm rain overhang past front face
    lid_ring_l = [
        (mb_cx - lid_hw, y_top + 0.016, lid_z0),
        (mb_cx - lid_hw, y_top - 0.006, lid_z1),
        (mb_cx - lid_hw, y_top + 0.006, lid_z1),
        (mb_cx - lid_hw, y_top + 0.028, lid_z0),
    ]
    lid_ring_r = [
        (mb_cx + lid_hw, y_top + 0.016, lid_z0),
        (mb_cx + lid_hw, y_top - 0.006, lid_z1),
        (mb_cx + lid_hw, y_top + 0.006, lid_z1),
        (mb_cx + lid_hw, y_top + 0.028, lid_z0),
    ]
    _add_prism_from_quads_t(bm, lid_ring_l, lid_ring_r, mat_anodized)

    # 4. Recessed folded front retrieval door leaf (12 tris)
    _add_box_t(
        bm,
        (mb_cx - 0.116, y_bot + 0.014, z_body_front - 0.002),
        (mb_cx + 0.116, y_bot + 0.244, z_body_front + 0.007),
        mat_steel_black,
    )

    # 5. Tilted brushed-brass mail-slot flap shedding rain outward (12 tris)
    flap_hw = 0.108  # 216mm wide letter slot
    flap_y_top = y_top - 0.028  # 1.454
    flap_y_bot = y_top - 0.066  # 1.416
    flap_ring_l = [
        (mb_cx - flap_hw, flap_y_bot, z_body_front + 0.007),
        (mb_cx - flap_hw, flap_y_bot, z_body_front + 0.014),
        (mb_cx - flap_hw, flap_y_top, z_body_front + 0.006),
        (mb_cx - flap_hw, flap_y_top, z_body_front - 0.001),
    ]
    flap_ring_r = [
        (mb_cx + flap_hw, flap_y_bot, z_body_front + 0.007),
        (mb_cx + flap_hw, flap_y_bot, z_body_front + 0.014),
        (mb_cx + flap_hw, flap_y_top, z_body_front + 0.006),
        (mb_cx + flap_hw, flap_y_top, z_body_front - 0.001),
    ]
    _add_prism_from_quads_t(bm, flap_ring_l, flap_ring_r, mat_brass)

    # 6. Minimal brushed-brass horizontal badge/nameplate bar (12 tris)
    _add_box_t(
        bm,
        (mb_cx - 0.054, mb_cy, z_body_front + 0.005),
        (mb_cx + 0.054, mb_cy + 0.015, z_body_front + 0.011),
        mat_brass,
    )

    # 7. Brushed-stainless 6-sided keyhole lock cylinder (20 tris)
    _add_regular_prism_t(
        bm,
        center_t=(mb_cx, mb_cy - 0.074, z_body_front + 0.007),
        normal_axis="+Z",
        radius=0.0095,
        depth_neg=0.002,
        depth_pos=0.0065,
        sides=6,
        mat_idx=mat_steel_brushed,
        angle_offset_rad=0.0,
    )


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    materials: dict | None = None,
) -> dict:
    """Build exterior facade hardware nodes parented cleanly under `groups['Cabin_Static']`.

    Args:
        layout: Parsed dictionary from `home-src/blender/cabin_layout.json`.
        groups: Dict mapping canonical root Empty names (requires `Cabin_Static`).
        materials: Optional dict of existing scene materials for zero-duplication reuse.

    Returns:
        Summary dict:
            {
                "module": "cd_22_facade_hardware",
                "objects": [name, ...],
                "triangles": total_tris,
                "materials": [mat_name, ...],
            }
    """
    cabin_static = groups.get("Cabin_Static")
    if cabin_static is None:
        raise ValueError("groups dict missing required root Empty 'Cabin_Static'")

    layout_dict = layout if isinstance(layout, dict) else {}
    bounds = _resolve_exterior_bounds(layout_dict)

    # Reuse canonical lightweight PBR materials (zero extra shader programs)
    mat_anodized = _resolve_material("Mat_Anodized_Dark", materials)
    mat_steel_black = _resolve_material("Mat_Int_Steel_Blackened", materials)
    mat_steel_brushed = _resolve_material("Mat_Brushed_Steel", materials)
    mat_brass = _resolve_material("Mat_Brushed_Brass", materials)
    mat_bronze = _resolve_material("Mat_Int_Bronze_Blackened", materials)

    created_objects: list[bpy.types.Object] = []

    # Mesh 1: Exterior Corner Flashings + Structural Countersunk Stainless Hex-Bolt Plates
    bm_struct = bmesh.new()
    struct_mats = [mat_anodized, mat_steel_black, mat_steel_brushed]
    _build_corner_flashings(bm_struct, layout_dict, bounds, mat_idx=0)
    _build_structural_bolt_plates(bm_struct, bounds, mat_plate=1, mat_bolt=2)
    obj_struct = _finalize_mesh_object(
        "CD_22_Facade_Corner_Hardware",
        bm_struct,
        cabin_static,
        struct_mats,
        uv_scale=0.85,
    )
    created_objects.append(obj_struct)

    # Mesh 2: Entry Chime Doorbell, 3D Raised Brass "01" Numerals & Nordic Mailbox
    bm_entry = bmesh.new()
    entry_mats = [mat_anodized, mat_steel_black, mat_steel_brushed, mat_brass, mat_bronze]
    _build_entry_doorbell_and_numerals(
        bm_entry,
        bounds,
        mat_anodized=0,
        mat_brass=3,
        mat_bronze=4,
    )
    _build_nordic_mailbox(
        bm_entry,
        bounds,
        mat_anodized=0,
        mat_steel_black=1,
        mat_steel_brushed=2,
        mat_brass=3,
    )
    obj_entry = _finalize_mesh_object(
        "CD_22_Entry_Signage_Mailbox",
        bm_entry,
        cabin_static,
        entry_mats,
        uv_scale=1.25,
    )
    created_objects.append(obj_entry)

    total_tris = 0
    used_mat_names: set[str] = set()
    for obj in created_objects:
        obj.data.calc_loop_triangles()
        total_tris += len(obj.data.loop_triangles)
        for m in obj.data.materials:
            if m is not None:
                used_mat_names.add(m.name)

    return {
        "module": MODULE_NAME,
        "objects": [o.name for o in created_objects],
        "triangles": total_tris,
        "materials": sorted(used_mat_names),
    }


# ---------------------------------------------------------------------------
# Standalone Self-Test & Spatial Clearance Verification
# ---------------------------------------------------------------------------


def _verify_all_shells_outward(obj: bpy.types.Object) -> int:
    """Verify every connected closed shell in `obj` has strictly positive signed volume."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.faces.ensure_lookup_table()
    mw = obj.matrix_world
    visited: set[int] = set()
    shell_count = 0

    for face in bm.faces:
        if face.index in visited:
            continue
        stack = [face]
        comp: list[bmesh.types.BMFace] = []
        visited.add(face.index)
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for edge in cur.edges:
                for lf in edge.link_faces:
                    if lf.index not in visited:
                        visited.add(lf.index)
                        stack.append(lf)

        # Shift component near origin for full numerical accuracy on small bolts/numerals
        origin = mw @ comp[0].verts[0].co
        vol6 = 0.0
        for f in comp:
            vs = [(mw @ v.co) - origin for v in f.verts]
            for k in range(1, len(vs) - 1):
                vol6 += vs[0].dot(vs[k].cross(vs[k + 1]))
        vol = vol6 / 6.0
        assert vol > 0.0, f"'{obj.name}' shell #{shell_count} has inverted normals (vol={vol:.8f})"
        shell_count += 1

    bm.free()
    assert shell_count > 0, f"'{obj.name}' contains zero shells"
    return shell_count


def _run_self_test() -> None:
    """Standalone Blender QA verification harness for `cd_22_facade_hardware`."""
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    assert layout_path.is_file(), f"Missing layout file: {layout_path}"
    with layout_path.open("r", encoding="utf-8") as fh:
        layout = json.load(fh)

    # Clean factory scene
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    cabin_static = bpy.data.objects.new("Cabin_Static", None)
    cabin_static.empty_display_type = "PLAIN_AXES"
    scene.collection.objects.link(cabin_static)
    groups = {"Cabin_Static": cabin_static}

    result = build_detail(layout, groups)
    bpy.context.view_layer.update()

    # 1. Return contract & naming assertions
    assert result["module"] == MODULE_NAME, f"Unexpected module: {result['module']}"
    obj_names = result["objects"]
    assert 1 <= len(obj_names) <= 2, f"Expected 1-2 merged meshes, got {len(obj_names)}"
    for name in obj_names:
        assert name.startswith("CD_22_"), f"Object '{name}' missing CD_22_ prefix"

    # 2. Triangle budget assertion
    tris = int(result["triangles"])
    assert TRIANGLE_BUDGET_MIN <= tris <= TRIANGLE_BUDGET_MAX, (
        f"Triangle count {tris} outside hard budget [{TRIANGLE_BUDGET_MIN}, {TRIANGLE_BUDGET_MAX}]"
    )

    # 3. Mesh integrity, manifoldness, outward normals, metric UVMap & lean material checks
    all_verts_three: list[tuple[str, tuple[float, float, float]]] = []
    all_poly_centers_three: list[tuple[str, tuple[float, float, float]]] = []
    recomputed_tris = 0

    for name in obj_names:
        obj = bpy.data.objects.get(name)
        assert obj is not None and obj.type == "MESH", f"Missing mesh object '{name}'"
        assert obj.parent == cabin_static, f"'{name}' not parented to Cabin_Static"
        mesh = obj.data
        mesh.calc_loop_triangles()
        recomputed_tris += len(mesh.loop_triangles)

        # UVMap present at index 0 with finite coordinates
        assert len(mesh.uv_layers) >= 1 and mesh.uv_layers[0].name == "UVMap", (
            f"'{name}' missing 'UVMap' at slot 0"
        )
        uv_data = mesh.uv_layers["UVMap"].data
        for uv_loop in uv_data:
            u, v = uv_loop.uv
            assert math.isfinite(u) and math.isfinite(v), f"Non-finite UV in '{name}'"

        # Manifold & outward normal checks via BMesh + signed volume
        bm_chk = bmesh.new()
        bm_chk.from_mesh(mesh)
        non_manifold = [e for e in bm_chk.edges if not e.is_manifold]
        degen = [f for f in bm_chk.faces if f.calc_area() < 1e-8]
        bm_chk.free()
        assert not non_manifold, f"'{name}' has {len(non_manifold)} non-manifold edges"
        assert not degen, f"'{name}' has {len(degen)} degenerate faces"

        _verify_all_shells_outward(obj)

        # Lean Principled BSDF check (Coat=0, Sheen=0, Specular IOR Level=0.5)
        for mat in mesh.materials:
            assert mat is not None and mat.node_tree is not None
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            assert bsdf is not None, f"Material '{mat.name}' missing Principled BSDF"
            if "Coat Weight" in bsdf.inputs:
                assert abs(float(bsdf.inputs["Coat Weight"].default_value)) < 1e-6, (
                    f"Material '{mat.name}' Coat Weight != 0.0"
                )
            if "Sheen Weight" in bsdf.inputs:
                assert abs(float(bsdf.inputs["Sheen Weight"].default_value)) < 1e-6, (
                    f"Material '{mat.name}' Sheen Weight != 0.0"
                )
            if "Specular IOR Level" in bsdf.inputs:
                assert abs(float(bsdf.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-6, (
                    f"Material '{mat.name}' Specular IOR Level != 0.5"
                )

        mw = obj.matrix_world
        for v in mesh.vertices:
            all_verts_three.append((name, _b2t(mw @ v.co)))
        for p in mesh.polygons:
            all_poly_centers_three.append((name, _b2t(mw @ p.center)))

    assert recomputed_tris == tris, f"Returned tris {tris} != actual {recomputed_tris}"

    # 4. Spatial collision assertions against ALL exterior window/door openings
    for wall in layout["architecture"]["walls"]:
        if wall.get("kind") != "exterior":
            continue
        for op in wall.get("openings", []):
            omin = [float(v) for v in op["min"]]
            omax = [float(v) for v in op["max"]]
            # Expand strictly along exterior projection zone so nothing floats across glazing
            axis = wall["axis"]
            if axis == "z":
                z_lo, z_hi = omin[2] - 0.16, omax[2] + 0.16
                x_lo, x_hi = omin[0] + 0.002, omax[0] - 0.002
            else:
                x_lo, x_hi = omin[0] - 0.16, omax[0] + 0.16
                z_lo, z_hi = omin[2] + 0.002, omax[2] - 0.002
            y_lo, y_hi = omin[1] + 0.002, omax[1] - 0.002
            for oname, (vx, vy, vz) in all_verts_three + all_poly_centers_three:
                assert not (x_lo <= vx <= x_hi and y_lo <= vy <= y_hi and z_lo <= vz <= z_hi), (
                    f"{oname} clips exterior opening '{op['id']}' at Three=({vx:.3f},{vy:.3f},{vz:.3f})"
                )

    # 5. Zero overlap with the 3 exterior wall sconces (from build_shell.py)
    sconce_boxes = [
        ("Emissive_Sconce_Front_L", (-3.495, 1.750, 2.205), (-3.425, 1.950, 2.285)),
        ("Emissive_Sconce_Front_R", (-2.095, 1.750, 2.205), (-2.025, 1.950, 2.285)),
        ("Emissive_Sconce_Patio", (3.825, 1.750, 2.205), (3.895, 1.950, 2.285)),
    ]
    for s_name, smin, smax in sconce_boxes:
        for oname, (vx, vy, vz) in all_verts_three + all_poly_centers_three:
            assert not (
                smin[0] <= vx <= smax[0]
                and smin[1] <= vy <= smax[1]
                and smin[2] <= vz <= smax[2]
            ), f"{oname} overlaps sconce '{s_name}' at Three=({vx:.3f},{vy:.3f},{vz:.3f})"

    # 6. Zero overlap with Prop_String_Lights wall switch & facade anchor brackets
    string_light_boxes = [
        ("Prop_String_Lights_Switch", (0.775, 1.315, 2.205), (0.865, 1.445, 2.260)),
        ("String_Anchor_SW", (-4.310, 2.680, 2.204), (-4.250, 2.760, 2.260)),
        ("String_Anchor_Spine", (0.790, 2.680, 2.204), (0.850, 2.760, 2.260)),
        ("String_Anchor_SE", (4.250, 2.680, 2.204), (4.310, 2.760, 2.260)),
    ]
    for sl_name, bmin, bmax in string_light_boxes:
        for oname, (vx, vy, vz) in all_verts_three + all_poly_centers_three:
            assert not (
                bmin[0] <= vx <= bmax[0]
                and bmin[1] <= vy <= bmax[1]
                and bmin[2] <= vz <= bmax[2]
            ), f"{oname} overlaps '{sl_name}' at Three=({vx:.3f},{vy:.3f},{vz:.3f})"

    # 7. NE vertical rain downspout & collar radial clearance check (pipe center 4.44, -3.24, collar r=0.0295)
    for oname, (vx, vy, vz) in all_verts_three:
        if vx > 4.30 and vz < -3.10:
            dist_pipe = math.hypot(vx - 4.44, vz - (-3.24))
            assert dist_pipe >= 0.030, (
                f"{oname} vertex ({vx:.4f},{vy:.3f},{vz:.4f}) too close to NE downspout "
                f"(dist={dist_pipe:.4f}m < 0.030m)"
            )

    print(
        f"[OK] {MODULE_NAME}: {len(obj_names)} objects ({', '.join(obj_names)}) | "
        f"{tris} tris (budget {TRIANGLE_BUDGET_MIN}..{TRIANGLE_BUDGET_MAX}) | "
        f"materials={result['materials']}"
    )


if __name__ == "__main__":
    _run_self_test()
