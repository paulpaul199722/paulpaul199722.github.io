"""Wave 2 Micro-Detail Builder: `cd_23_door_hardware` (Front Entry & Sliding Patio Door Hardware).

Adds precision architectural door-control hardware to `Door_Front_Entry` (`Prop_Front_Door`)
and `Door_Patio_Sliding` (`Prop_Patio_Door`), mounted strictly under `groups["Cabin_Static"]`
with verified zero collision against both moving door sweeps across their full animated ranges:

1. `CD_23_Front_Door_Hardware` (Front Entry Door `X=[-3.40..-2.14], Z=[1.96..2.20]`):
   - Beveled brushed-brass architectural threshold sill plate & exterior deck-step apron
     (`Y = 0.240..0.286`, thermal-break dark inlay + 2 flush stainless countersunk anchor caps),
     maintaining >= 6.5mm clearance beneath `Prop_Front_Door` (`Y >= 0.292`).
   - Right latch-jamb brushed-steel mortise strike-plate housing & recessed lock pocket
     with paired interior/exterior jamb return flanges (`Y = 0.955..1.145`).
   - Concealed 3-sided anodized-dark perimeter jamb stop & matte-rubber compression weatherstrip
     seal (`Z = 2.129..2.158`, strictly clear of `Prop_Front_Door` at all angles 0..+95 deg).
   - Solid brushed-brass & matte-rubber half-dome floor door stop grounded flush at `Y = 0.280`
     (`[-3.521, 0.280, 1.249]`) right behind the +95 deg (`1.658 rad`) inward swing arc.

2. `CD_23_Patio_Door_Hardware` (Sliding Patio Door `X=[1.00..3.70], Z=[1.96..2.20]`):
   - Full-width dual-track brushed-steel sliding sill & drainage rail system (`X = [1.00..3.70]`):
     interior flush trim & front guide rail, sub-leaf active roller track crown (`Y = 0.2994`,
     below `Prop_Patio_Door` `0.300`), center dual-track divider rail (`Z = 2.074..2.088`),
     exterior track curb, and beveled anodized exterior deck-bridge sill apron (`Y = 0.240..0.288`).
   - 4 rubber-cushioned anodized anti-derailment buffer end-stops at both jamb limits
     (`X = 1.004..1.094` left closed end & `X = 3.606..3.699` right open end).
   - Fixed right glass panel (`X = [2.34..3.70]`) back-to-back paired brushed-brass long
     architectural pull handles (`X = 3.621, Y = 0.88..1.78`, slim 17mm interior profile clear
     of sliding sash `Z <= 2.070`), plus fixed-jamb Euro lock cylinder escutcheon & interior
     thumb-turn escutcheon (`Y = 0.74..0.86`).

Public entrypoint:
    build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict

Coordinate convention:
    Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front].
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Matrix, Vector


MODULE_NAME = "cd_23_door_hardware"
TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

# Canonical lightweight Principled BSDF fallback parameters (Coat=0, Sheen=0, SpecIOR=0.5)
_MATERIAL_SPECS: dict[str, tuple[tuple[str, ...], tuple[float, float, float], float, float]] = {
    "Mat_Brushed_Brass": (
        ("brushed_brass", "brass", "Mat_Int_Brass_Brushed"),
        (0.788, 0.608, 0.337),
        0.24,
        0.92,
    ),
    "Mat_Brushed_Steel": (
        ("brushed_steel", "steel_brushed", "Mat_Int_Steel_Brushed"),
        (0.760, 0.785, 0.815),
        0.24,
        0.90,
    ),
    "Mat_Anodized_Dark": (
        ("anodized_dark", "steel_black", "Mat_Int_Steel_Blackened"),
        (0.088, 0.092, 0.105),
        0.28,
        0.88,
    ),
    "Mat_Int_Rubber_Mat": (
        ("rubber_mat", "Mat_Int_Rubber_Mat"),
        (0.110, 0.118, 0.137),
        0.82,
        0.00,
    ),
}


# ---------------------------------------------------------------------------
# Coordinate & Color Helpers
# ---------------------------------------------------------------------------


def t2b(pt: Sequence[float]) -> Vector:
    """Map Three.js (x, y, z) [+Y up, +Z front] to Blender (x, -z, y)."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def b2t(vec: Vector) -> tuple[float, float, float]:
    """Map Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(vec.x), float(vec.z), -float(vec.y))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _srgb_rgba(rgb: tuple[float, float, float]) -> tuple[float, float, float, float]:
    return (
        _srgb_to_linear(rgb[0]),
        _srgb_to_linear(rgb[1]),
        _srgb_to_linear(rgb[2]),
        1.0,
    )


# ---------------------------------------------------------------------------
# Material Resolution (Zero Material Bloat + Strict Standalone Fallbacks)
# ---------------------------------------------------------------------------


def _make_standalone_mat(
    name: str,
    srgb_color: tuple[float, float, float],
    roughness: float,
    metallic: float,
) -> bpy.types.Material:
    """Build a minimal Principled BSDF material with Coat=0, Sheen=0, Specular IOR=0.5."""
    mat = bpy.data.materials.new(name=name)
    if not mat.node_tree:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        nt.nodes.clear()
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    else:
        for node in list(nt.nodes):
            if node.type not in ("BSDF_PRINCIPLED", "OUTPUT_MATERIAL"):
                nt.nodes.remove(node)

    def _set(inp_name: str, val: Any) -> None:
        inp = bsdf.inputs.get(inp_name)
        if inp is not None:
            inp.default_value = val

    _set("Base Color", _srgb_rgba(srgb_color))
    _set("Metallic", float(metallic))
    _set("Roughness", float(roughness))
    _set("Coat Weight", 0.0)
    _set("Sheen Weight", 0.0)
    _set("Specular IOR Level", 0.5)
    return mat


def _resolve_material(
    mat_name: str,
    materials: dict[str, Any] | None,
) -> bpy.types.Material:
    """Reuse an existing scene/palette material or build a strict standalone fallback."""
    aliases, srgb_color, roughness, metallic = _MATERIAL_SPECS[mat_name]
    if isinstance(materials, dict):
        for key in (mat_name, *aliases):
            cand = materials.get(key)
            if isinstance(cand, bpy.types.Material):
                return cand
        for cand in materials.values():
            if isinstance(cand, bpy.types.Material) and cand.name in (mat_name, *aliases):
                return cand

    for candidate_name in (mat_name, *aliases):
        if candidate_name.startswith("Mat_"):
            existing = bpy.data.materials.get(candidate_name)
            if existing is not None:
                return existing

    return _make_standalone_mat(mat_name, srgb_color, roughness, metallic)


# ---------------------------------------------------------------------------
# Watertight BMesh Primitives & UV Finalizer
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


def _add_box_t(
    bm: bmesh.types.BMesh,
    tmin: Sequence[float],
    tmax: Sequence[float],
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add a closed 12-tri axis-aligned box specified in Three.js bounds."""
    x0, y0, z0 = float(tmin[0]), float(tmin[1]), float(tmin[2])
    x1, y1, z1 = float(tmax[0]), float(tmax[1]), float(tmax[2])
    bmin = Vector((min(x0, x1), min(-z0, -z1), min(y0, y1)))
    bmax = Vector((max(x0, x1), max(-z0, -z1), max(y0, y1)))
    center = 0.5 * (bmin + bmax)
    dims = bmax - bmin
    xf = Matrix.Translation(center) @ Matrix.Diagonal((dims.x, dims.y, dims.z, 1.0))
    ret = bmesh.ops.create_cube(bm, size=1.0, matrix=xf)
    vset = set(ret["verts"])
    faces = [f for f in bm.faces if all(v in vset for v in f.verts)]
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_extruded_yz_profile_t(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    profile_yz: Sequence[tuple[float, float]],
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Extrude a closed 2D Three.js (y, z) polygon along Three.js X in [x0, x1]."""
    ring_a = [bm.verts.new(t2b((x0, py, pz))) for py, pz in profile_yz]
    ring_b = [bm.verts.new(t2b((x1, py, pz))) for py, pz in profile_yz]
    n = len(profile_yz)
    faces: list[bmesh.types.BMFace] = []
    for i in range(n):
        j = (i + 1) % n
        faces.append(bm.faces.new((ring_a[i], ring_a[j], ring_b[j], ring_b[i])))
    faces.append(bm.faces.new(list(reversed(ring_a))))
    faces.append(bm.faces.new(ring_b))
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_cylinder_t(
    bm: bmesh.types.BMesh,
    center_t: Sequence[float],
    radius: float,
    height: float,
    segments: int = 6,
    axis_t: str = "y",
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add a closed prism/cylinder centered at `center_t` along Three.js axis ('x', 'y', 'z')."""
    c_b = t2b(center_t)
    if axis_t == "y":
        rot = Matrix.Identity(4)  # Blender +Z = Three.js +Y
    elif axis_t == "x":
        rot = Matrix.Rotation(math.pi * 0.5, 4, "Y")
    else:  # 'z' (Blender -Y)
        rot = Matrix.Rotation(math.pi * 0.5, 4, "X")
    xf = Matrix.Translation(c_b) @ rot
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius,
        radius2=radius,
        depth=height,
        matrix=xf,
    )
    vset = set(ret["verts"])
    faces = [f for f in bm.faces if all(v in vset for v in f.verts)]
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_lathe_t(
    bm: bmesh.types.BMesh,
    base_center_t: Sequence[float],
    profile_rh: Sequence[tuple[float, float]],
    segments: int = 8,
    mat_idx: int = 0,
    band_mats: Sequence[int] | None = None,
) -> list[bmesh.types.BMFace]:
    """Add a watertight closed lathe around vertical Three.js +Y (+Z Blender) starting at `base_center_t`."""
    c_b = t2b(base_center_t)
    rings: list[list[bmesh.types.BMVert]] = []
    for rad, h in profile_rh:
        ring: list[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = 2.0 * math.pi * (s / float(segments))
            ring.append(
                bm.verts.new(
                    (c_b.x + rad * math.cos(ang), c_b.y + rad * math.sin(ang), c_b.z + h)
                )
            )
        rings.append(ring)

    faces: list[bmesh.types.BMFace] = []
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        band_mi = band_mats[ri] if band_mats is not None else mat_idx
        for s in range(segments):
            sn = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = band_mi
            faces.append(f)
    f_bot = bm.faces.new(list(reversed(rings[0])))
    f_bot.material_index = band_mats[0] if band_mats is not None else mat_idx
    faces.append(f_bot)
    f_top = bm.faces.new(rings[-1])
    f_top.material_index = band_mats[-1] if band_mats is not None else mat_idx
    faces.append(f_top)
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_chamfered_plate_t(
    bm: bmesh.types.BMesh,
    cx: float,
    cy: float,
    z_back: float,
    z_front: float,
    width_x: float,
    height_y: float,
    bevel_xy: float = 0.0025,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add a closed 20-tri chamfered plate extruded along Three.js Z in [z_back, z_front]."""
    hx = 0.5 * width_x
    hy = 0.5 * height_y
    bx = max(0.002, hx - bevel_xy)
    by = max(0.002, hy - bevel_xy)
    z0, z1 = min(z_back, z_front), max(z_back, z_front)
    z_mid = z0 + 0.55 * (z1 - z0)

    def _ring(rx: float, ry: float, zv: float) -> list[bmesh.types.BMVert]:
        pts = (
            (cx - rx, cy - ry, zv),
            (cx + rx, cy - ry, zv),
            (cx + rx, cy + ry, zv),
            (cx - rx, cy + ry, zv),
        )
        return [bm.verts.new(t2b(p)) for p in pts]

    r_back = _ring(hx, hy, z0)
    r_sh = _ring(hx, hy, z_mid)
    r_front = _ring(bx, by, z1)
    faces: list[bmesh.types.BMFace] = [
        bm.faces.new(list(reversed(r_back))),
        bm.faces.new(r_front),
    ]
    for k in range(4):
        kn = (k + 1) % 4
        faces.append(bm.faces.new((r_back[k], r_back[kn], r_sh[kn], r_sh[k])))
        faces.append(bm.faces.new((r_sh[k], r_sh[kn], r_front[kn], r_front[k])))
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _finalize_mesh_object(
    name: str,
    bm: bmesh.types.BMesh,
    parent: bpy.types.Object,
    materials: Sequence[bpy.types.Material],
    uv_scale: float = 1.0,
) -> bpy.types.Object:
    """Recalculate outward normals, assign metric UVMap, build mesh object, and link under parent."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    _apply_metric_box_uv(bm, scale=uv_scale)

    for e in bm.edges:
        e.smooth = False
    for f in bm.faces:
        f.smooth = False

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for m in materials:
        mesh.materials.append(m)

    obj = bpy.data.objects.new(name, mesh)
    cols = list(parent.users_collection)
    if cols:
        for col in cols:
            col.objects.link(obj)
    else:
        bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# Layout Inspection Helpers
# ---------------------------------------------------------------------------


def _get_opening(layout: dict[str, Any], wall_id: str, opening_id: str) -> dict[str, Any]:
    for wall in layout.get("architecture", {}).get("walls", []):
        if wall.get("id") == wall_id:
            for op in wall.get("openings", []):
                if op.get("id") == opening_id:
                    return op
    raise KeyError(f"Opening '{opening_id}' not found on '{wall_id}'")


def _get_prop(layout: dict[str, Any], node_name: str) -> dict[str, Any]:
    for prop in layout.get("props", []):
        if prop.get("nodeName") == node_name:
            return prop
    raise KeyError(f"Prop '{node_name}' not found in layout['props']")


# ---------------------------------------------------------------------------
# Builder 1: Front Entry Door Hardware (`CD_23_Front_Door_Hardware`)
# ---------------------------------------------------------------------------


def _build_front_door_hardware(
    layout: dict[str, Any],
    cabin_static: bpy.types.Object,
    mat_brass: bpy.types.Material,
    mat_steel: bpy.types.Material,
    mat_dark: bpy.types.Material,
    mat_rubber: bpy.types.Material,
) -> bpy.types.Object:
    """Build beveled threshold sill, strike plate, weatherstrip seal & +95 deg floor door stop."""
    op_front = _get_opening(layout, "Wall_South_Living_Facade", "Door_Front_Entry")
    fd_prop = _get_prop(layout, "Prop_Front_Door")

    op_x0 = float(op_front["min"][0])   # -3.40
    op_x1 = float(op_front["max"][0])   # -2.14
    op_y0 = float(op_front["min"][1])   # 0.28
    op_y1 = float(op_front["max"][1])   # 2.70
    op_z0 = float(op_front["min"][2])   # 1.96
    op_z1 = float(op_front["max"][2])   # 2.20

    deck_y = float(layout["architecture"]["floors"]["deckFront"]["topY"])  # 0.24
    jamb_w = 0.028  # Matches build_shell.py front-door anodized jamb casing
    jamb_in_x0 = op_x0 + jamb_w         # -3.372
    jamb_in_x1 = op_x1 - jamb_w         # -2.168
    jamb_z0 = op_z0 + 0.020             # 1.980
    jamb_z1 = op_z1 - 0.020             # 2.180

    bm = bmesh.new()
    # 0=brass, 1=steel, 2=anodized_dark, 3=rubber
    mats = [mat_brass, mat_steel, mat_dark, mat_rubber]

    # 1. Beveled Brushed-Brass Threshold Sill Plate & Exterior Deck-Step Apron
    # Inner sill plate rests flush on Floor_Ground_Oak Y=0.280 (6.5mm clear below Prop_Front_Door Y=0.292)
    # and steps down cleanly after Z=2.201 to sit flush on Cabin_Deck Y=0.240 (0 foundation clip, 0 float).
    sill_prof = [
        (op_y0 - 0.0005, 2.025),
        (op_y0 + 0.0055, 2.036),
        (op_y0 + 0.0055, 2.198),
        (deck_y + 0.0180, 2.238),
        (deck_y + 0.0040, 2.332),
        (deck_y - 0.0005, 2.338),
        (deck_y - 0.0005, 2.201),
        (op_y0 - 0.0005, 2.201),
    ]
    _add_extruded_yz_profile_t(
        bm, jamb_in_x0 + 0.0005, jamb_in_x1 - 0.0005, sill_prof, mat_idx=0
    )

    # Recessed anodized-dark thermal-break center spline along inner sill (Y <= 0.2867 < 0.292)
    _add_box_t(
        bm,
        [jamb_in_x0 + 0.002, op_y0 + 0.0050, 2.075],
        [jamb_in_x1 - 0.002, op_y0 + 0.0067, 2.085],
        mat_idx=2,
    )

    # 2 flush countersunk stainless fastener caps on the exterior brass sill apron
    for fx in (-3.22, -2.32):
        _add_box_t(
            bm,
            [fx - 0.007, deck_y + 0.0095, 2.278],
            [fx + 0.007, deck_y + 0.0128, 2.292],
            mat_idx=1,
        )

    # 2. Right Latch-Jamb Brushed-Steel Strike Plate Assembly (Y = 0.955..1.145)
    # Placed strictly outside Prop_Front_Door sweep (Z >= 2.126 exterior rabbet + exterior/interior jamb flanges)
    sy_c = 1.050
    sy0, sy1 = 0.955, 1.145
    # Exterior rabbet strike-box proud on inner cheek X=-2.168
    _add_box_t(bm, [jamb_in_x1 - 0.016, sy0, 2.129], [jamb_in_x1 + 0.0005, sy1, 2.162], mat_idx=1)
    # Dark mortised latch-bolt pocket recess facing closed door latch edge
    _add_box_t(bm, [jamb_in_x1 - 0.013, sy0 + 0.030, 2.126], [jamb_in_x1 - 0.002, sy1 - 0.030, 2.1295], mat_idx=2)
    # Exterior jamb return escutcheon flange flush on Z=2.180
    _add_box_t(bm, [jamb_in_x1 + 0.001, sy0, jamb_z1 - 0.004], [op_x1 - 0.003, sy1, jamb_z1 + 0.0025], mat_idx=1)
    # Interior jamb strike flange & beveled latch guide lip flush on Z=1.980
    _add_box_t(bm, [jamb_in_x1 + 0.001, sy0 + 0.010, jamb_z0 - 0.010], [op_x1 - 0.003, sy1 - 0.010, jamb_z0 + 0.001], mat_idx=1)

    # 3. Concealed 3-Sided Acoustic/Airtight Jamb Stop & Matte-Rubber Weatherstrip Seal
    # Strictly positioned at Z=[2.129..2.158], >= 4mm exterior of closed door relief & never swept at theta > 0
    head_y0 = op_y1 - jamb_w             # 2.672
    stop_y0 = op_y0 + 0.0055             # 0.2855
    stop_h_top = head_y0 - 0.018         # 2.654

    # Left hinge-side jamb stop & rubber seal
    _add_box_t(bm, [jamb_in_x0 - 0.0005, stop_y0, 2.137], [jamb_in_x0 + 0.016, stop_h_top, 2.158], mat_idx=2)
    _add_box_t(bm, [jamb_in_x0 + 0.002, stop_y0, 2.1295], [jamb_in_x0 + 0.014, stop_h_top, 2.1375], mat_idx=3)

    # Head jamb stop & rubber seal
    _add_box_t(bm, [jamb_in_x0 - 0.0005, stop_h_top, 2.137], [jamb_in_x1 + 0.0005, head_y0 + 0.0005, 2.158], mat_idx=2)
    _add_box_t(bm, [jamb_in_x0 - 0.0005, stop_h_top + 0.002, 2.1295], [jamb_in_x1 + 0.0005, head_y0 - 0.002, 2.1375], mat_idx=3)

    # Right latch-side jamb stop & rubber seal (split cleanly below & above strike plate)
    for ry0, ry1 in ((stop_y0, sy0), (sy1, stop_h_top)):
        _add_box_t(bm, [jamb_in_x1 - 0.016, ry0, 2.137], [jamb_in_x1 + 0.0005, ry1, 2.158], mat_idx=2)
        _add_box_t(bm, [jamb_in_x1 - 0.014, ry0, 2.1295], [jamb_in_x1 - 0.002, ry1, 2.1375], mat_idx=3)

    # 4. Solid Brushed-Brass & Matte-Rubber Floor Door Stop at End of +95 deg Inward Swing Arc
    piv = fd_prop["animation"]["pivot"]  # [-3.38, 0.28, 2.08]
    theta_max = float(fd_prop["animation"]["range"][1])  # 1.658 rad (+95 deg)
    # Place 68mm beyond interior face center at dx=0.84m along door leaf -> ~7mm clear at full +95 deg open
    dx_stop = 0.840
    dz_stop = -0.068
    stop_x = float(piv[0]) + dx_stop * math.cos(theta_max) + dz_stop * math.sin(theta_max)
    stop_z = float(piv[2]) - dx_stop * math.sin(theta_max) + dz_stop * math.cos(theta_max)

    # Stepped solid brushed-brass dome plinth + molded matte-black rubber bumper waist at Y=0.280
    _add_lathe_t(
        bm,
        (stop_x, op_y0, stop_z),
        profile_rh=(
            (0.0250, 0.000),
            (0.0250, 0.006),
            (0.0205, 0.010),
            (0.0242, 0.013),
            (0.0242, 0.026),
            (0.0185, 0.030),
            (0.0105, 0.040),
        ),
        segments=8,
        band_mats=(0, 0, 3, 3, 3, 0),
    )

    return _finalize_mesh_object(
        "CD_23_Front_Door_Hardware", bm, cabin_static, mats, uv_scale=1.2
    )


# ---------------------------------------------------------------------------
# Builder 2: Sliding Patio Door Hardware (`CD_23_Patio_Door_Hardware`)
# ---------------------------------------------------------------------------


def _build_patio_door_hardware(
    layout: dict[str, Any],
    cabin_static: bpy.types.Object,
    mat_brass: bpy.types.Material,
    mat_steel: bpy.types.Material,
    mat_dark: bpy.types.Material,
    mat_rubber: bpy.types.Material,
) -> bpy.types.Object:
    """Build full-width dual-track sliding sill, anti-derail end stops & fixed-panel pull/lock hardware."""
    op_patio = _get_opening(layout, "Wall_South_Wellness_Facade", "Door_Patio_Sliding")
    op_x0 = float(op_patio["min"][0])   # 1.00
    op_x1 = float(op_patio["max"][0])   # 3.70
    op_y0 = float(op_patio["min"][1])   # 0.28
    op_z0 = float(op_patio["min"][2])   # 1.96
    op_z1 = float(op_patio["max"][2])   # 2.20

    deck_y = float(layout["architecture"]["floors"]["deckFront"]["topY"])  # 0.24
    fw = float(layout["architecture"]["glassMullions"]["frameWidth"])    # 0.055
    jamb_in_x0 = op_x0 + fw             # 1.055
    jamb_in_x1 = op_x1 - fw             # 3.645

    bm = bmesh.new()
    # 0=brass, 1=steel, 2=anodized_dark, 3=rubber
    mats = [mat_brass, mat_steel, mat_dark, mat_rubber]

    # 1. Full-Width Precision Dual-Track Brushed-Steel Sliding Sill & Drainage Track (X=[1.00..3.70])
    # Existing Cabin_Window_Mullions sill spans X=[1.004..3.696], Y=[0.280..0.298], Z=[2.015..2.145].
    # Prop_Patio_Door sliding leaf bottom is at Y=0.300, Z=[2.018..2.070]; fixed panel Z=[2.092..2.140].
    track_x0 = jamb_in_x0 + 0.001       # 1.056
    track_x1 = jamb_in_x1 - 0.001       # 3.644

    # Interior flush brushed-steel sill trim + raised front guide rail 1 (strictly interior of Z=2.018)
    front_rail_prof = [
        (op_y0 - 0.0005, 1.982),
        (op_y0 + 0.0055, 1.984),
        (op_y0 + 0.0055, 2.003),
        (op_y0 + 0.0260, 2.003),
        (op_y0 + 0.0260, 2.0135),
        (op_y0 - 0.0005, 2.0135),
    ]
    _add_extruded_yz_profile_t(bm, track_x0, track_x1, front_rail_prof, mat_idx=1)

    # Sub-leaf stainless active roller track crown (Y=0.2994 < Prop_Patio_Door Y=0.300!)
    _add_box_t(bm, [track_x0, op_y0 + 0.0175, 2.040], [track_x1, op_y0 + 0.0194, 2.048], mat_idx=1)

    # Center dual-track divider rail 2 in 22mm gap between sliding & fixed panels (Z=[2.074..2.088])
    _add_box_t(bm, [track_x0, op_y0 + 0.0175, 2.074], [track_x1, op_y0 + 0.0265, 2.088], mat_idx=1)

    # Exterior stainless track curb outside fixed panel (Z=[2.1455..2.159])
    _add_box_t(bm, [track_x0, op_y0 - 0.0005, 2.1455], [track_x1, op_y0 + 0.0240, 2.159], mat_idx=1)

    # Full-width beveled anodized-dark exterior sill bridge apron spanning X=[1.00..3.70] down to deck Y=0.240
    patio_apron_prof = [
        (op_y0 - 0.0005, 2.158),
        (op_y0 + 0.0085, 2.158),
        (op_y0 + 0.0085, 2.192),
        (deck_y + 0.0055, 2.258),
        (deck_y - 0.0005, 2.266),
        (deck_y - 0.0005, 2.201),
        (op_y0 - 0.0005, 2.201),
    ]
    _add_extruded_yz_profile_t(bm, op_x0 + 0.002, op_x1 - 0.002, patio_apron_prof, mat_idx=2)

    # 2. Four Anti-Derailment Buffer End-Stops (clear of Prop_Patio_Door X=[1.025..3.685])
    # 2a. Jamb pocket buffer brackets + matte-rubber cushion pads at left & right extremes
    for bx0, bx1, pad_x0, pad_x1 in (
        (op_x0 + 0.004, op_x0 + 0.017, op_x0 + 0.017, op_x0 + 0.022),   # Left closed end (< 1.025)
        (op_x1 - 0.009, op_x1 - 0.002, op_x1 - 0.013, op_x1 - 0.009),   # Right open end (> 3.685)
    ):
        _add_box_t(bm, [bx0, op_y0 + 0.0185, 2.019], [bx1, op_y0 + 0.068, 2.0345], mat_idx=2)
        _add_box_t(bm, [pad_x0, op_y0 + 0.022, 2.020], [pad_x1, op_y0 + 0.064, 2.033], mat_idx=3)

    # 2b. Track-mounted anti-derailment end-stop blocks on center rail
    for rx0, rx1 in ((jamb_in_x0 + 0.003, jamb_in_x0 + 0.039), (jamb_in_x1 - 0.039, jamb_in_x1 - 0.003)):
        _add_box_t(bm, [rx0, op_y0 + 0.0260, 2.0745], [rx1, op_y0 + 0.044, 2.0875], mat_idx=2)

    # 3. Fixed Glass Panel Back-to-Back Brushed-Brass Architectural Pull Handles (X = 3.621)
    # Fixed right stile spans X=[3.597..3.645], Z=[2.092..2.140].
    # Exterior (+Z >= 2.140) has full standoff projection; interior (-Z <= 2.092) uses slim 17mm bar
    # cleanly inside the 22mm sash gap (Z=[2.075..2.092] -> 5mm clear of sliding sash Z<=2.070!).
    hx = 3.621
    hy0, hy1 = 0.880, 1.780
    hy_mid = 0.5 * (hy0 + hy1)
    hy_len = hy1 - hy0

    # Exterior tall tubular brushed-brass pull bar + 2 machined stand-offs on Z=2.140
    _add_cylinder_t(bm, (hx, hy_mid, 2.178), radius=0.012, height=hy_len, segments=6, axis_t="y", mat_idx=0)
    for post_y in (1.020, 1.640):
        _add_box_t(bm, [hx - 0.009, post_y - 0.009, 2.1395], [hx + 0.009, post_y + 0.009, 2.178], mat_idx=0)

    # Interior paired slim brushed-brass pull bar + 2 stand-offs on Z=2.092 (Z >= 2.075)
    _add_box_t(bm, [hx - 0.011, hy0, 2.075], [hx + 0.011, hy1, 2.085], mat_idx=0)
    for post_y in (1.020, 1.640):
        _add_box_t(bm, [hx - 0.008, post_y - 0.012, 2.0845], [hx + 0.008, post_y + 0.012, 2.0925], mat_idx=0)

    # 4. Fixed Jamb Lock Cylinder Escutcheon & Interior Stile Thumb-Turn Escutcheon (Y=0.74..0.86)
    # Exterior Euro-cylinder escutcheon mounted flush on fixed right jamb Z=2.125 (X=[3.653..3.692])
    jamb_cx = 0.5 * (jamb_in_x1 + op_x1)  # 3.6725
    _add_chamfered_plate_t(
        bm,
        cx=jamb_cx,
        cy=0.795,
        z_back=2.1245,
        z_front=2.1335,
        width_x=0.036,
        height_y=0.112,
        bevel_xy=0.0025,
        mat_idx=0,
    )
    _add_cylinder_t(bm, (jamb_cx, 0.785, 2.137), radius=0.011, height=0.009, segments=6, axis_t="z", mat_idx=1)
    _add_box_t(bm, [jamb_cx - 0.0025, 0.778, 2.139], [jamb_cx + 0.0025, 0.793, 2.1422], mat_idx=2)

    # Interior paired brushed-brass thumb-turn escutcheon on fixed stile (X=3.621, Z=[2.076..2.092])
    _add_box_t(bm, [hx - 0.015, 0.745, 2.0845], [hx + 0.015, 0.845, 2.0925], mat_idx=0)
    _add_box_t(bm, [hx - 0.0045, 0.780, 2.0760], [hx + 0.0045, 0.810, 2.0850], mat_idx=0)

    return _finalize_mesh_object(
        "CD_23_Patio_Door_Hardware", bm, cabin_static, mats, uv_scale=1.2
    )


# ---------------------------------------------------------------------------
# Public Module Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    materials: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Build front entry and patio sliding door hardware under `groups["Cabin_Static"]`."""
    cabin_static = groups["Cabin_Static"]

    mat_brass = _resolve_material("Mat_Brushed_Brass", materials)
    mat_steel = _resolve_material("Mat_Brushed_Steel", materials)
    mat_dark = _resolve_material("Mat_Anodized_Dark", materials)
    mat_rubber = _resolve_material("Mat_Int_Rubber_Mat", materials)

    obj_front = _build_front_door_hardware(
        layout, cabin_static, mat_brass, mat_steel, mat_dark, mat_rubber
    )
    obj_patio = _build_patio_door_hardware(
        layout, cabin_static, mat_brass, mat_steel, mat_dark, mat_rubber
    )
    created = [obj_front, obj_patio]
    bpy.context.view_layer.update()

    total_tris = sum(
        sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        for obj in created
    )
    used_mats = sorted({m.name for obj in created for m in obj.data.materials if m is not None})

    return {
        "module": MODULE_NAME,
        "objects": [o.name for o in created],
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Self-Test & Kinematic Sweep Verification Harness
# ---------------------------------------------------------------------------


def _world_aabb_three(obj: bpy.types.Object) -> tuple[list[float], list[float]]:
    mw = obj.matrix_world
    pts = [b2t(mw @ v.co) for v in obj.data.vertices]
    return (
        [min(p[0] for p in pts), min(p[1] for p in pts), min(p[2] for p in pts)],
        [max(p[0] for p in pts), max(p[1] for p in pts), max(p[2] for p in pts)],
    )


def _split_islands_three_aabbs(obj: bpy.types.Object) -> list[tuple[list[float], list[float]]]:
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    mw = obj.matrix_world
    visited: set[int] = set()
    islands: list[tuple[list[float], list[float]]] = []
    for v in bm.verts:
        if v.index in visited:
            continue
        stack = [v]
        visited.add(v.index)
        pts: list[tuple[float, float, float]] = []
        while stack:
            cur = stack.pop()
            pts.append(b2t(mw @ cur.co))
            for e in cur.link_edges:
                nb = e.other_vert(cur)
                if nb.index not in visited:
                    visited.add(nb.index)
                    stack.append(nb)
        islands.append((
            [min(p[0] for p in pts), min(p[1] for p in pts), min(p[2] for p in pts)],
            [max(p[0] for p in pts), max(p[1] for p in pts), max(p[2] for p in pts)],
        ))
    bm.free()
    return islands


def _box_overlap(
    a_min: Sequence[float],
    a_max: Sequence[float],
    b_min: Sequence[float],
    b_max: Sequence[float],
    eps: float = 0.001,
) -> bool:
    return (
        a_min[0] + eps < b_max[0]
        and a_max[0] - eps > b_min[0]
        and a_min[1] + eps < b_max[1]
        and a_max[1] - eps > b_min[1]
        and a_min[2] + eps < b_max[2]
        and a_max[2] - eps > b_min[2]
    )


def _point_in_front_door_sweep(x: float, y: float, z: float, piv: Sequence[float], theta_max: float) -> bool:
    """Exact kinematic check against all sub-volumes of Prop_Front_Door over theta in [0, theta_max]."""
    if y < 0.2915 or y > 2.666:
        return False
    px, pz = float(piv[0]), float(piv[2])
    # Sub-volumes in door-local Three.js (dx, dy_min, dy_max, dz_min, dz_max):
    # 1) Main door slab & bezel; 2) Exterior relief planks; 3) Exterior keypad; 4) Pull bar handles
    subvols = [
        (0.000, 1.215, 0.292, 2.665, -0.0385, 0.0385),
        (0.060, 0.805, 0.320, 2.635, 0.0370, 0.0450),
        (1.077, 1.113, 0.960, 1.060, 0.0370, 0.0510),
        (1.082, 1.108, 1.020, 1.900, -0.1050, 0.1050),
    ]
    n_steps = 120
    for si in range(n_steps + 1):
        theta = theta_max * (si / float(n_steps))
        ct, st = math.cos(theta), math.sin(theta)
        # Inverse rotation around +Y_three:
        rx = x - px
        rz = z - pz
        dx = rx * ct - rz * st
        dz = rx * st + rz * ct
        for dx0, dx1, y0, y1, dz0, dz1 in subvols:
            if dx0 - 0.001 <= dx <= dx1 + 0.001 and y0 - 0.001 <= y <= y1 + 0.001 and dz0 - 0.001 <= dz <= dz1 + 0.001:
                return True
    return False


def _run_self_test() -> None:
    """Standalone Blender verification for cd_23_door_hardware.py."""
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with open(layout_path, "r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    for gname in layout["structuralGroups"].keys():
        emp = bpy.data.objects.new(gname, None)
        emp.location = (0.0, 0.0, 0.0)
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = empty = emp

    res = build_detail(layout, groups, materials=None)
    bpy.context.view_layer.update()

    assert res["module"] == MODULE_NAME, f"Unexpected module name: {res['module']}"
    objs = [bpy.data.objects[name] for name in res["objects"]]
    assert 1 <= len(objs) <= 2, f"Expected 1-2 objects, got {len(objs)}"
    total_tris = int(res["triangles"])
    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Triangle budget {total_tris} out of [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}]"
    )

    fd_prop = _get_prop(layout, "Prop_Front_Door")
    fd_piv = fd_prop["animation"]["pivot"]
    fd_theta_max = float(fd_prop["animation"]["range"][1])

    # Exact animated sweep envelopes for Prop_Patio_Door over offset in [0.0, 1.30]
    pd_sweep_boxes = (
        ([1.025, 0.300, 2.018], [3.685, 2.645, 2.070]),   # Sliding leaf frame & glass
        ([1.039, 1.220, 2.002], [2.365, 1.600, 2.086]),   # Interior & exterior pull handles
    )

    # Clear walk corridors & existing neighbor bounding boxes
    forbidden_boxes = (
        ("Door_Front_Entry_Clear", [-3.32, 0.32, 1.94], [-2.22, 2.60, 2.22]),
        ("Door_Patio_Sliding_Clear", [1.10, 0.32, 1.94], [2.26, 2.60, 2.22]),
        ("Door_Front_Entry_Approach", [-3.25, 0.35, 1.05], [-2.29, 2.20, 4.65]),
        ("Door_Patio_Sliding_Corridor", [1.15, 0.35, 1.40], [2.15, 2.20, 4.65]),
        ("Living_Houseplant_Corner", [-4.03, 0.28, 1.31], [-3.61, 0.85, 1.70]),
        ("Chimney_Hearth_Base", [-4.16, 0.28, -0.05], [-3.48, 0.56, 1.05]),
        ("Hearth_Tool_Stand", [-4.02, 0.28, 1.08], [-3.76, 0.96, 1.26]),
        ("CD_15_Patio_Diffuser", [2.48, 0.28, 1.844], [3.38, 0.285, 1.916]),
    )

    for obj in objs:
        assert obj.name.startswith("CD_23_"), f"Unexpected object name: {obj.name}"
        assert obj.parent == groups["Cabin_Static"], f"{obj.name} must parent to Cabin_Static"
        assert obj.data.uv_layers.get("UVMap") is not None, f"{obj.name} missing UVMap"

        bm = bmesh.new()
        bm.from_mesh(obj.data)
        bm.normal_update()
        assert len(bm.verts) > 0 and len(bm.faces) > 0
        for v in bm.verts:
            assert all(math.isfinite(c) for c in v.co), f"Non-finite vertex in {obj.name}"
        for e in bm.edges:
            assert e.is_manifold, f"Non-manifold edge in {obj.name}"
        for f in bm.faces:
            assert f.normal.length > 0.99, f"Zero/invalid face normal in {obj.name}"
            assert f.calc_area() > 1e-9, f"Zero-area face in {obj.name}"
        assert bm.calc_volume() > 0.0, f"Inverted normals (negative volume) in {obj.name}"
        bm.free()

        for mat in obj.data.materials:
            assert mat is not None and mat.node_tree is not None
            types = {n.type for n in mat.node_tree.nodes}
            assert types == {"BSDF_PRINCIPLED", "OUTPUT_MATERIAL"}, (
                f"Disallowed shader nodes in {mat.name}: {types}"
            )
            bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
            assert abs(bsdf.inputs["Coat Weight"].default_value) < 1e-6
            assert abs(bsdf.inputs["Sheen Weight"].default_value) < 1e-6
            assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-6

        # Verify all vertices, edge midpoints & face centers clear Prop_Front_Door & Prop_Patio_Door animated sweeps
        mw = obj.matrix_world
        sample_pts: list[tuple[float, float, float]] = [b2t(mw @ v.co) for v in obj.data.vertices]
        for e in obj.data.edges:
            va = mw @ obj.data.vertices[e.vertices[0]].co
            vb = mw @ obj.data.vertices[e.vertices[1]].co
            sample_pts.append(b2t(0.5 * (va + vb)))
        for p in obj.data.polygons:
            sample_pts.append(b2t(mw @ p.center))

        for tx, ty, tz in sample_pts:
            assert not _point_in_front_door_sweep(tx, ty, tz, fd_piv, fd_theta_max), (
                f"{obj.name} sample ({tx:.4f}, {ty:.4f}, {tz:.4f}) intrudes Prop_Front_Door sweep!"
            )
            for pmin, pmax in pd_sweep_boxes:
                assert not (
                    pmin[0] - 0.0005 <= tx <= pmax[0] + 0.0005
                    and pmin[1] - 0.0005 <= ty <= pmax[1] + 0.0005
                    and pmin[2] - 0.0005 <= tz <= pmax[2] + 0.0005
                ), f"{obj.name} sample ({tx:.4f}, {ty:.4f}, {tz:.4f}) intrudes Prop_Patio_Door sweep!"

        for imin, imax in _split_islands_three_aabbs(obj):
            assert imin[1] >= 0.238, f"Island drops below deck Y=0.24 in {obj.name}: {imin}"
            for fname, fmin, fmax in forbidden_boxes:
                assert not _box_overlap(imin, imax, fmin, fmax, eps=0.001), (
                    f"Island {imin}..{imax} in {obj.name} overlaps {fname}"
                )

    print("=== cd_23_door_hardware.py Self-Test Summary ===")
    print(f"Module:     {res['module']}")
    print(f"Triangles:  {total_tris} (budget {TRI_BUDGET_MIN}..{TRI_BUDGET_MAX})")
    print(f"Materials:  {res['materials']}")
    for obj in objs:
        bb = _world_aabb_three(obj)
        obj.data.calc_loop_triangles()
        print(
            f"  - {obj.name}: {len(obj.data.loop_triangles)} tris | "
            f"Three.js AABB min={[round(x, 4) for x in bb[0]]} max={[round(x, 4) for x in bb[1]]}"
        )
    print("ALL SELF-TEST ASSERTIONS PASSED (0 sweep collisions, watertight manifold, UVMap & materials verified)!")


if __name__ == "__main__":
    _run_self_test()
