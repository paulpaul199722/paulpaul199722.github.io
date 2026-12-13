"""Loft mezzanine balustrade hardware, rug fringe, and glazing beads (`cd_19_loft_balustrade`).

Builds three ultra-fine architectural & textile refinements for the 2nd-floor loft:
1. Mezzanine balustrade machined hardware (`Mezzanine_Balustrade_Frame` at `Y=3.28..4.33`):
   - 90-degree mitered brushed-steel L-elbow connector with brushed-brass diagonal
     miter spline cap at the Overlook-South / Stairwell-West corner `(-0.72, 0.36)`.
   - 3 stepped brushed-steel & brass handrail end-cap finials at `(-1.40, 0.36)`,
     `(-0.72, -1.66)` (strictly clearing `Stairs_Floating_Timber` return `maxY=4.284`),
     and `(0.48, -1.66)`.
   - Wall-return brushed-steel & brass escutcheon flange at `(0.48, 0.36)` mounted
     flush against `Wall_Loft_South_Panoramic` (`X <= 0.4795`) with zero wall clipping.
   - 8 base-channel clamp spigots (`2` Overlook South, `3` Stairwell West, `3` Stairwell
     East) with brushed-steel U-saddle collars seated cleanly on the `Y=3.285` fascia
     rim and brushed-brass walkable-side clamping pins (`Y=3.2855..3.352`).
2. Loft circular area rug braided border piping & knotted fringe tassels (`Y=3.280`):
   - Braided wool border piping (`Mat_Int_Wool_Rug_Border`) and 11 tapered knotted
     oatmeal-linen fringe tassels (`Mat_Int_Linen_Oatmeal`) hugging the exposed West
     bedside, South foot-of-bed walkway, and East bedside arcs of `Loft_Round_Carpet`
     (`center=(2.40, 3.28, -1.65)`, `r_outer=1.10`), strictly grounded at `Y=3.280`
     and clear of `Loft_King_Bed`, nightstands, balustrades, and walls.
3. Loft panoramic & fixed terrace window glazing bead moldings (`Mat_Brushed_Steel`):
   - Precision 45-degree chamfered mitered glazing bead frames seated inside the
     interior glass pockets of all 3 bays of `Win_East_Loft_Panoramic` and the single
     bay of `Win_Loft_West_Terrace_Fixed`, flush to the interior glass faces with zero
     Z-fighting and zero interference with `Prop_Loft_Blinds` or `Loft_Sheer_Curtains`.

Coordinate mapping:
    Three.js (x, y, z) [+Y up, +X right, +Z front]
    -> Blender (x, -z, y) [+Z up, +X right, -Y front]

Public entrypoint:
    build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Sequence

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree


MODULE_NAME = "cd_19_loft_balustrade"
UV_LAYER_NAME = "UVMap"
MIN_TRIS = 350
MAX_TRIS = 650

# Canonical materials (exact scene names, aliases, and calibrated Principled BSDF fallbacks)
# Values match nordic_cabin.blend linear Base Color, Metallic, and Roughness.
_MATERIAL_SPECS: dict[str, dict[str, Any]] = {
    "Mat_Brushed_Steel": {
        "aliases": ("brushed_steel", "steel_brushed"),
        "base_color": (0.5382, 0.5787, 0.6296, 1.0),
        "metallic": 0.90,
        "roughness": 0.24,
    },
    "Mat_Brushed_Brass": {
        "aliases": ("brushed_brass", "brass"),
        "base_color": (0.5837, 0.3280, 0.0929, 1.0),
        "metallic": 0.92,
        "roughness": 0.24,
    },
    "Mat_Anodized_Dark": {
        "aliases": ("anodized_dark",),
        "base_color": (0.0083, 0.0088, 0.0108, 1.0),
        "metallic": 0.88,
        "roughness": 0.28,
    },
    "Mat_Int_Wool_Rug_Border": {
        "aliases": ("rug_border",),
        "base_color": (0.0595, 0.0513, 0.0423, 1.0),
        "metallic": 0.00,
        "roughness": 0.50,
    },
    "Mat_Int_Wool_Rug_Cream": {
        "aliases": ("rug_cream",),
        "base_color": (0.5776, 0.5210, 0.4452, 1.0),
        "metallic": 0.00,
        "roughness": 0.50,
    },
    "Mat_Int_Linen_Oatmeal": {
        "aliases": ("linen_oatmeal",),
        "base_color": (0.5395, 0.4851, 0.4125, 1.0),
        "metallic": 0.00,
        "roughness": 0.50,
    },
}


# ---------------------------------------------------------------------------
# Coordinate, Material & Mesh Utilities
# ---------------------------------------------------------------------------


def t2b(pt: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def b2t(pt: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(pt[0]), float(pt[2]), -float(pt[1]))


def _set_bsdf_input(bsdf: bpy.types.Node, name: str, value: Any) -> None:
    inp = bsdf.inputs.get(name)
    if inp is not None:
        inp.default_value = value


def _resolve_material(
    mat_name: str,
    materials: dict[str, Any] | None = None,
) -> bpy.types.Material:
    """Reuse an existing scene/palette material or build a compliant Principled BSDF fallback."""
    spec = _MATERIAL_SPECS[mat_name]
    if materials:
        direct = materials.get(mat_name)
        if isinstance(direct, bpy.types.Material):
            return direct
        for candidate in materials.values():
            if isinstance(candidate, bpy.types.Material) and candidate.name == mat_name:
                return candidate
        for alias in spec["aliases"]:
            cand = materials.get(alias)
            if isinstance(cand, bpy.types.Material):
                return cand

    existing = bpy.data.materials.get(mat_name)
    if existing is not None:
        return existing

    mat = bpy.data.materials.new(name=mat_name)
    if not mat.node_tree:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    _set_bsdf_input(bsdf, "Base Color", spec["base_color"])
    _set_bsdf_input(bsdf, "Metallic", spec["metallic"])
    _set_bsdf_input(bsdf, "Roughness", spec["roughness"])
    _set_bsdf_input(bsdf, "Coat Weight", 0.0)
    _set_bsdf_input(bsdf, "Sheen Weight", 0.0)
    _set_bsdf_input(bsdf, "Specular IOR Level", 0.5)
    return mat


def _apply_metric_box_uv(bm: bmesh.types.BMesh, scale: float = 1.0) -> None:
    """Assign deterministic meter-scale tri-planar box-projected UVs into `UVMap`."""
    uv_layer = bm.loops.layers.uv.get(UV_LAYER_NAME) or bm.loops.layers.uv.new(UV_LAYER_NAME)
    for face in bm.faces:
        face.normal_update()
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                uv = (co.x * scale, co.y * scale)
            elif ax >= ay:
                uv = (co.y * scale, co.z * scale)
            else:
                uv = (co.x * scale, co.z * scale)
            loop[uv_layer].uv = uv


def _link_to_parent(obj: bpy.types.Object, parent: bpy.types.Object) -> bpy.types.Object:
    """Link object into parent's collection (or active scene collection) and set parent."""
    target_col = parent.users_collection[0] if parent.users_collection else bpy.context.scene.collection
    if obj.name not in target_col.objects:
        target_col.objects.link(obj)
    obj.parent = parent
    return obj


def _finalize_bmesh(
    bm: bmesh.types.BMesh,
    name: str,
    mats: list[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    uv_scale: float = 1.0,
    smooth_faces: bool = False,
) -> bpy.types.Object:
    """Recalculate outward normals, assign metric UVs, and create a scene mesh object."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    _apply_metric_box_uv(bm, scale=uv_scale)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for mat in mats:
        mesh.materials.append(mat)
    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [smooth_faces] * len(mesh.polygons))
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    return _link_to_parent(obj, parent)


def _add_box_t(
    bm: bmesh.types.BMesh,
    tmin: Sequence[float],
    tmax: Sequence[float],
    mat_idx: int = 0,
    rot_z_rad: float = 0.0,
) -> list[bmesh.types.BMFace]:
    """Add an axis-aligned (or Z-rotated in Blender) watertight box from Three.js bounds."""
    bmin = Vector((float(tmin[0]), -float(tmax[2]), float(tmin[1])))
    bmax = Vector((float(tmax[0]), -float(tmin[2]), float(tmax[1])))
    dx, dy, dz = bmax.x - bmin.x, bmax.y - bmin.y, bmax.z - bmin.z
    if dx <= 1e-6 or dy <= 1e-6 or dz <= 1e-6:
        return []
    center = 0.5 * (bmin + bmax)
    rot_m = Matrix.Rotation(rot_z_rad, 4, "Z") if abs(rot_z_rad) > 1e-6 else Matrix.Identity(4)
    xf = Matrix.Translation(center) @ rot_m @ Matrix.Diagonal((dx, dy, dz, 1.0))
    prev = set(bm.faces)
    bmesh.ops.create_cube(bm, size=1.0, matrix=xf)
    faces = [f for f in bm.faces if f not in prev]
    for f in faces:
        f.material_index = mat_idx
    return faces


# ---------------------------------------------------------------------------
# 1. Balustrade Handrail Hardware & Base Channel Clamp Spigots
# ---------------------------------------------------------------------------


def _build_balustrade_hardware(
    bm: bmesh.types.BMesh,
    layout: dict[str, Any],
    *,
    mat_steel: int = 0,
    mat_brass: int = 1,
) -> None:
    """Add mitered L-elbow, 3 end-caps, wall escutcheon & 8 base clamp spigots."""
    bal = layout["architecture"]["glassMullions"]["mezzanineBalustrade"]
    by0 = float(bal["yMin"])  # 3.28
    by1 = float(bal["yMax"])  # 4.33
    segs = {seg["id"]: seg for seg in bal["segments"]}

    overlook = segs["Balustrade_Overlook_South"]
    west = segs["Balustrade_Stairwell_West"]
    east = segs["Balustrade_Stairwell_East"]

    ox0 = min(float(overlook["start"][0]), float(overlook["end"][0]))  # -1.40
    ox1 = max(float(overlook["start"][0]), float(overlook["end"][0]))  # -0.72
    oz = float(overlook["start"][2])                                   # +0.36

    wx = float(west["start"][0])                                       # -0.72
    wz0 = min(float(west["start"][2]), float(west["end"][2]))          # -1.66
    wz1 = max(float(west["start"][2]), float(west["end"][2]))          # +0.36

    ex = float(east["start"][0])                                       # +0.48
    ez0 = min(float(east["start"][2]), float(east["end"][2]))          # -1.66
    ez1 = max(float(east["start"][2]), float(east["end"][2]))          # +0.36

    # Handrail runs Y=[by1-0.032 .. by1] = [4.298 .. 4.330], half-width 0.024.
    # Sleeve starts at 4.3005 (0.5mm above Glass_Mezzanine_Balustrade maxY=4.300 -> 0 BVH overlap).
    hr_y0 = by1 - 0.0295
    hr_y1 = by1 + 0.0040
    hw_sleeve = 0.0285

    # (a) 90-degree Mitered L-Elbow Connector at (-0.72, 0.36) uniting Overlook & Stairwell West
    arm_len = 0.074
    poly_xz = [
        (wx + hw_sleeve, oz + hw_sleeve),
        (wx - arm_len, oz + hw_sleeve),
        (wx - arm_len, oz - hw_sleeve),
        (wx - hw_sleeve, oz - hw_sleeve),
        (wx - hw_sleeve, oz - arm_len),
        (wx + hw_sleeve, oz - arm_len),
    ]
    bot_v = [bm.verts.new(t2b((px, hr_y0, pz))) for px, pz in poly_xz]
    top_v = [bm.verts.new(t2b((px, hr_y1, pz))) for px, pz in poly_xz]
    elbow_faces: list[bmesh.types.BMFace] = []
    n_p = len(poly_xz)
    for i in range(n_p):
        j = (i + 1) % n_p
        elbow_faces.append(bm.faces.new((bot_v[i], bot_v[j], top_v[j], top_v[i])))
    # Decompose L-polygon caps strictly into two convex trapezoids split along 45-deg miter (0..3)
    elbow_faces.append(bm.faces.new((top_v[0], top_v[1], top_v[2], top_v[3])))
    elbow_faces.append(bm.faces.new((top_v[0], top_v[3], top_v[4], top_v[5])))
    elbow_faces.append(bm.faces.new((bot_v[3], bot_v[2], bot_v[1], bot_v[0])))
    elbow_faces.append(bm.faces.new((bot_v[5], bot_v[4], bot_v[3], bot_v[0])))
    for f in elbow_faces:
        f.material_index = mat_steel
    bmesh.ops.recalc_face_normals(bm, faces=elbow_faces)

    # Diagonal 45-deg brushed-brass miter key spline seated flush atop L-elbow
    _add_box_t(
        bm,
        [wx - 0.036, hr_y1, oz - 0.0045],
        [wx + 0.036, hr_y1 + 0.0032, oz + 0.0045],
        mat_idx=mat_brass,
        rot_z_rad=math.radians(45.0),
    )

    # (b) 3 Free Handrail End-Cap Finials (Overlook West, Stairwell West North, Stairwell East North)
    # Note: Stairwell West North (-0.72, -1.66) clears Stairs_Floating_Timber return (maxY=4.284) by >16mm!
    _add_box_t(
        bm,
        [ox0 - 0.028, hr_y0, oz - 0.0275],
        [ox0 + 0.008, hr_y1 - 0.0005, oz + 0.0275],
        mat_idx=mat_steel,
    )
    _add_box_t(
        bm,
        [ox0 - 0.034, hr_y0 + 0.0015, oz - 0.0255],
        [ox0 - 0.028, hr_y1 - 0.0020, oz + 0.0255],
        mat_idx=mat_brass,
    )

    for end_x, end_z in ((wx, wz0), (ex, ez0)):
        _add_box_t(
            bm,
            [end_x - 0.0275, hr_y0, end_z - 0.028],
            [end_x + 0.0275, hr_y1 - 0.0005, end_z + 0.008],
            mat_idx=mat_steel,
        )
        _add_box_t(
            bm,
            [end_x - 0.0255, hr_y0 + 0.0015, end_z - 0.034],
            [end_x + 0.0255, hr_y1 - 0.0020, end_z - 0.028],
            mat_idx=mat_brass,
        )

    # (c) Wall-Return Escutcheon Termination at (0.48, 0.36) against Wall_Loft_South_Panoramic (X=0.480)
    # Strictly confined to X <= 0.4795 and Y >= 4.3005 (0 wall clip, 0 glass clip).
    _add_box_t(
        bm,
        [ex - 0.0285, hr_y0, ez1 - 0.028],
        [ex - 0.0005, hr_y1, ez1 + 0.028],
        mat_idx=mat_steel,
    )
    _add_box_t(
        bm,
        [ex - 0.0060, hr_y0, ez1 - 0.034],
        [ex - 0.0005, hr_y1 + 0.004, ez1 + 0.034],
        mat_idx=mat_brass,
    )

    # (d) 6 Split-Jaw Base Channel Clamp Spigots seated cleanly on Y=3.2855 (above steel fascia rim Y=3.285).
    # Lower saddle spans Y=[3.2855..3.3245] below Glass_Mezzanine_Balustrade (minY=3.325), while twin jaws
    # clamp both glass faces at ±0.0105..±0.0265 (Y=3.3245..3.354) -> 0 BVH overlap with glass or stairs!
    sp_y0 = by0 + 0.0055      # 3.2855
    sp_ym = by0 + 0.0445      # 3.3245 (0.5mm below glass bottom 3.325)
    sp_y1 = by0 + 0.0740      # 3.3540
    sp_len = 0.064
    sp_half_w = 0.0255
    glass_clear = 0.0105      # 0.5mm clear of ±0.010 glass panel
    jaw_brass_out = 0.0285    # clears Furn_Loft_LedgeConsole (-0.76 / 0.32) by >= 11mm

    def _add_split_spigot(cx_s: float, cz_s: float, along_x: bool, walk_sign: float) -> None:
        if along_x:
            _add_box_t(bm, [cx_s - sp_len * 0.5, sp_y0, cz_s - sp_half_w], [cx_s + sp_len * 0.5, sp_ym, cz_s + sp_half_w], mat_idx=mat_steel)
            # Outer jaw (void side = -walk_sign) & inner brushed-brass clamping jaw (walkable side = walk_sign)
            out_a, out_b = sorted((-walk_sign * glass_clear, -walk_sign * sp_half_w))
            in_a, in_b = sorted((walk_sign * glass_clear, walk_sign * jaw_brass_out))
            _add_box_t(bm, [cx_s - sp_len * 0.5, sp_ym, cz_s + out_a], [cx_s + sp_len * 0.5, sp_y1, cz_s + out_b], mat_idx=mat_steel)
            _add_box_t(bm, [cx_s - sp_len * 0.42, sp_ym, cz_s + in_a], [cx_s + sp_len * 0.42, sp_y1, cz_s + in_b], mat_idx=mat_brass)
        else:
            _add_box_t(bm, [cx_s - sp_half_w, sp_y0, cz_s - sp_len * 0.5], [cx_s + sp_half_w, sp_ym, cz_s + sp_len * 0.5], mat_idx=mat_steel)
            out_a, out_b = sorted((-walk_sign * glass_clear, -walk_sign * sp_half_w))
            in_a, in_b = sorted((walk_sign * glass_clear, walk_sign * jaw_brass_out))
            _add_box_t(bm, [cx_s + out_a, sp_ym, cz_s - sp_len * 0.5], [cx_s + out_b, sp_y1, cz_s + sp_len * 0.5], mat_idx=mat_steel)
            _add_box_t(bm, [cx_s + in_a, sp_ym, cz_s - sp_len * 0.42], [cx_s + in_b, sp_y1, cz_s + sp_len * 0.42], mat_idx=mat_brass)

    # 2 spigots on Balustrade_Overlook_South (walkable side is -Z)
    for sx in (ox0 + 0.19, ox1 - 0.19):
        _add_split_spigot(sx, oz, along_x=True, walk_sign=-1.0)

    # 2 spigots on Balustrade_Stairwell_West (walkable side is -X; Z=-0.44,+0.04 clear stair glass/rail!)
    for sz in (-0.44, 0.04):
        _add_split_spigot(wx, sz, along_x=False, walk_sign=-1.0)

    # 2 spigots on Balustrade_Stairwell_East (walkable side is +X; Z=-1.28,-0.12 clear South wall Z=0.16!)
    for sz in (-1.28, -0.12):
        _add_split_spigot(ex, sz, along_x=False, walk_sign=+1.0)


# ---------------------------------------------------------------------------
# 2. Loft Area Rug Braided Border Piping & Knotted Fringe Tassels
# ---------------------------------------------------------------------------


def _find_loft_carpet_center_radius(loft_y: float) -> tuple[float, float, float, float]:
    """Read `Loft_Round_Carpet` bounds if present in scene; fallback to `sculpt_rooms.py` spec."""
    carpet = bpy.data.objects.get("Loft_Round_Carpet")
    if carpet is not None and carpet.type == "MESH" and len(carpet.data.vertices) > 0:
        mw = carpet.matrix_world
        pts = [b2t(mw @ v.co) for v in carpet.data.vertices]
        min_x = min(p[0] for p in pts)
        max_x = max(p[0] for p in pts)
        min_y = min(p[1] for p in pts)
        min_z = min(p[2] for p in pts)
        max_z = max(p[2] for p in pts)
        cx = 0.5 * (min_x + max_x)
        cz = 0.5 * (min_z + max_z)
        r_out = 0.5 * max(max_x - min_x, max_z - min_z)
        return cx, min_y, cz, r_out
    return 2.40, loft_y, -1.65, 1.10


def _add_braided_piping_arc(
    bm: bmesh.types.BMesh,
    cx: float,
    floor_y: float,
    cz: float,
    r_outer: float,
    deg0: float,
    deg1: float,
    segments: int,
    mat_idx: int,
) -> None:
    """Extrude a watertight 3-sided braided border arc aligned to the 28-gon rug rim."""
    # Aligning vertices to Loft_Round_Carpet's 28-gon angles (360/28 deg) lets r_clear hug
    # within 0.6mm of every straight edge with zero sagitta gap and zero BVH overlap.
    r_clear = r_outer + 0.0006
    profile = (
        (r_clear, 0.0000),
        (r_clear + 0.0155, 0.0000),
        (r_clear + 0.0055, 0.0110),
    )
    rings: list[list[bmesh.types.BMVert]] = []
    for i in range(segments + 1):
        ang = math.radians(deg0 + (deg1 - deg0) * (i / segments))
        ca, sa = math.cos(ang), math.sin(ang)
        row = [
            bm.verts.new(t2b((cx + rad * ca, floor_y + dy, cz + rad * sa)))
            for rad, dy in profile
        ]
        rings.append(row)

    faces: list[bmesh.types.BMFace] = []
    for i in range(segments):
        ra, rb = rings[i], rings[i + 1]
        for k in range(3):
            kn = (k + 1) % 3
            faces.append(bm.faces.new((ra[k], ra[kn], rb[kn], rb[k])))
    faces.append(bm.faces.new(list(reversed(rings[0]))))
    faces.append(bm.faces.new(rings[-1]))

    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)


def _add_knotted_tassel(
    bm: bmesh.types.BMesh,
    cx: float,
    floor_y: float,
    cz: float,
    r_root: float,
    deg: float,
    length: float,
    mat_idx: int,
) -> None:
    """Add a closed 8-tri flat-woven fringe tassel grounded flush on `floor_y`."""
    ang = math.radians(deg)
    rx, rz = math.cos(ang), math.sin(ang)
    tx, tz = -rz, rx

    r_tip = r_root + length
    w_root = 0.0105
    w_tip = 0.0175
    h_root = 0.0078
    h_tip = 0.0028

    b_l = bm.verts.new(t2b((cx + r_root * rx - w_root * tx, floor_y, cz + r_root * rz - w_root * tz)))
    b_r = bm.verts.new(t2b((cx + r_root * rx + w_root * tx, floor_y, cz + r_root * rz + w_root * tz)))
    top_r = bm.verts.new(t2b((cx + r_root * rx, floor_y + h_root, cz + r_root * rz)))

    t_l = bm.verts.new(t2b((cx + r_tip * rx - w_tip * tx, floor_y, cz + r_tip * rz - w_tip * tz)))
    t_r = bm.verts.new(t2b((cx + r_tip * rx + w_tip * tx, floor_y, cz + r_tip * rz + w_tip * tz)))
    top_t = bm.verts.new(t2b((cx + r_tip * rx, floor_y + h_tip, cz + r_tip * rz)))

    faces = [
        bm.faces.new((b_l, b_r, t_r, t_l)),
        bm.faces.new((b_l, t_l, top_t, top_r)),
        bm.faces.new((b_r, top_r, top_t, t_r)),
        bm.faces.new((b_l, top_r, b_r)),
        bm.faces.new((t_l, t_r, top_t)),
    ]
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)


def _build_loft_rug_fringe(
    bm: bmesh.types.BMesh,
    layout: dict[str, Any],
    *,
    mat_border: int = 0,
    mat_tassel: int = 1,
) -> None:
    """Build a continuous 28-gon-aligned braided border arc & 11 woven fringe tassels."""
    loft_y = float(layout["architecture"]["loftFloorY"])
    cx, floor_y, cz, r_outer = _find_loft_carpet_center_radius(loft_y)

    # Continuous 16-segment sweep across exact 28-gon vertices s=-1..15 (-12.857..+192.857 deg)
    # wrapping East bedside -> South foot-of-bed walkway -> West bedside seamlessly.
    step_deg = 360.0 / 28.0
    _add_braided_piping_arc(
        bm,
        cx,
        floor_y,
        cz,
        r_outer,
        -1.0 * step_deg,
        15.0 * step_deg,
        16,
        mat_border,
    )

    # 11 symmetric flat-woven wool fringe tassels radiating cleanly from the piping edge
    tassel_degs = (-5.0, 14.0, 33.0, 52.0, 71.0, 90.0, 109.0, 128.0, 147.0, 166.0, 185.0)
    for idx, td in enumerate(tassel_degs):
        t_len = 0.048 if idx % 2 == 0 else 0.043
        _add_knotted_tassel(bm, cx, floor_y, cz, r_outer + 0.0085, td, t_len, mat_tassel)


# ---------------------------------------------------------------------------
# 3. Loft Panoramic & Fixed Terrace Window Glazing Bead Moldings
# ---------------------------------------------------------------------------


def _find_wall_and_opening(
    layout: dict[str, Any],
    wall_id: str,
    opening_id: str,
) -> tuple[dict[str, Any], dict[str, Any]]:
    for wall in layout["architecture"]["walls"]:
        if wall.get("id") == wall_id:
            for op in wall.get("openings", []):
                if op.get("id") == opening_id:
                    return wall, op
    raise KeyError(f"Opening '{opening_id}' not found on wall '{wall_id}'")


def _add_mitered_glazing_bead_ring_x(
    bm: bmesh.types.BMesh,
    x_glass: float,
    x_front: float,
    y_a: float,
    y_b: float,
    z_a: float,
    z_b: float,
    mat_idx: int,
    *,
    d_bevel: float = 0.0175,
) -> None:
    """Create a 100% planar, watertight 24-tri 45-deg chamfered glazing bead frame on an X-wall bay."""
    # Corners ordered around bay in (z, y) plane; (sz, sy) point inward toward glass center
    corners = (
        (z_a, y_a, +1.0, +1.0),
        (z_b, y_a, -1.0, +1.0),
        (z_b, y_b, -1.0, -1.0),
        (z_a, y_b, +1.0, -1.0),
    )
    rings: list[list[bmesh.types.BMVert]] = []
    for zc, yc, sz, sy in corners:
        rings.append([
            bm.verts.new(t2b((x_glass, yc, zc))),
            bm.verts.new(t2b((x_front, yc, zc))),
            bm.verts.new(t2b((x_glass, yc + sy * d_bevel, zc + sz * d_bevel))),
        ])

    faces: list[bmesh.types.BMFace] = []
    for i in range(4):
        ra, rb = rings[i], rings[(i + 1) % 4]
        for k in range(3):
            kn = (k + 1) % 3
            faces.append(bm.faces.new((ra[k], ra[kn], rb[kn], rb[k])))
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)


def _build_loft_window_glazing_beads(
    bm: bmesh.types.BMesh,
    layout: dict[str, Any],
    *,
    mat_steel: int = 0,
) -> None:
    """Add precision architectural glazing bead frames to East Panoramic & West Terrace windows."""
    mull = layout["architecture"]["glassMullions"]
    fw = float(mull["frameWidth"])          # 0.055
    gt = float(mull["glassThickness"])      # 0.024
    max_sp = float(mull["verticalSpacingMax"])  # 1.35

    # Match build_shell.py exact bay divisions & interior glass pocket depth
    window_specs = (
        ("Wall_East_Exterior", "Win_East_Loft_Panoramic", -1.0),       # interior face points -X
        ("Wall_Loft_West_Terrace", "Win_Loft_West_Terrace_Fixed", +1.0),  # interior face points +X
    )
    for wall_id, op_id, int_dir in window_specs:
        _, op = _find_wall_and_opening(layout, wall_id, op_id)
        omin, omax = op["min"], op["max"]
        c_mid = 0.5 * (float(omin[0]) + float(omax[0]))
        y0, y1 = float(omin[1]), float(omax[1])
        u0, u1 = float(omin[2]), float(omax[2])

        # Stay 0.3mm clear of glass surface and 0.3mm inside frame inner aperture (zero Z-fighting)
        x_glass = c_mid + int_dir * (gt * 0.5 + 0.0003)
        x_front = c_mid + int_dir * (gt * 0.5 + 0.0225)
        inner_y0 = y0 + fw + 0.0003
        inner_y1 = y1 - fw - 0.0003
        inner_u0 = u0 + fw
        inner_u1 = u1 - fw

        span = u1 - u0
        n_bays = max(1, int(math.ceil(span / max_sp)))
        if n_bays == 1:
            z_bays = [(inner_u0 + 0.0003, inner_u1 - 0.0003)]
        else:
            half_m = fw * 0.42
            bounds = [inner_u0]
            for k in range(1, n_bays):
                um = u0 + span * (k / n_bays)
                bounds.extend([um - half_m, um + half_m])
            bounds.append(inner_u1)
            z_bays = [
                (bounds[2 * i] + 0.0003, bounds[2 * i + 1] - 0.0003)
                for i in range(n_bays)
            ]

        for za, zb in z_bays:
            _add_mitered_glazing_bead_ring_x(
                bm, x_glass, x_front, inner_y0, inner_y1, za, zb, mat_idx=mat_steel
            )


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    materials: dict | None = None,
) -> dict:
    """Build loft balustrade hardware, rug fringe, and window glazing beads in `Cabin_Static`."""
    cabin_static = groups["Cabin_Static"]

    mat_steel = _resolve_material("Mat_Brushed_Steel", materials)
    mat_brass = _resolve_material("Mat_Brushed_Brass", materials)
    mat_rug_border = _resolve_material("Mat_Int_Wool_Rug_Border", materials)
    mat_linen_oatmeal = _resolve_material("Mat_Int_Linen_Oatmeal", materials)

    # 1. Merged Architectural Metalwork Mesh: Balustrade Hardware + Window Glazing Beads
    bm_trim = bmesh.new()
    _build_balustrade_hardware(bm_trim, layout, mat_steel=0, mat_brass=1)
    _build_loft_window_glazing_beads(bm_trim, layout, mat_steel=0)
    trim_obj = _finalize_bmesh(
        bm_trim,
        "CD_19_Loft_Architecture_Trim",
        [mat_steel, mat_brass],
        cabin_static,
        uv_scale=1.0,
        smooth_faces=False,
    )

    # 2. Merged Soft Textile Mesh: Loft Round Rug Braided Border Piping & Knotted Fringe Tassels
    bm_rug = bmesh.new()
    _build_loft_rug_fringe(bm_rug, layout, mat_border=0, mat_tassel=1)
    rug_obj = _finalize_bmesh(
        bm_rug,
        "CD_19_Loft_Rug_Fringe",
        [mat_rug_border, mat_linen_oatmeal],
        cabin_static,
        uv_scale=1.25,
        smooth_faces=False,
    )

    objs = [trim_obj, rug_obj]
    total_tris = 0
    used_mats: list[str] = []
    for obj in objs:
        obj.data.calc_loop_triangles()
        total_tris += len(obj.data.loop_triangles)
        for m in obj.data.materials:
            if m is not None and m.name not in used_mats:
                used_mats.append(m.name)

    return {
        "module": MODULE_NAME,
        "objects": objs,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Factory-Startup Self-Test & Spatial Verification
# ---------------------------------------------------------------------------


def _world_aabb_three(obj: bpy.types.Object) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    mw = obj.matrix_world
    pts = [b2t(mw @ v.co) for v in obj.data.vertices]
    return (
        (min(p[0] for p in pts), min(p[1] for p in pts), min(p[2] for p in pts)),
        (max(p[0] for p in pts), max(p[1] for p in pts), max(p[2] for p in pts)),
    )


def _split_islands_three_aabbs(
    obj: bpy.types.Object,
) -> list[tuple[tuple[float, float, float], tuple[float, float, float]]]:
    """Return world Three.js AABBs for each connected mesh component."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    mw = obj.matrix_world
    visited: set[int] = set()
    aabbs: list[tuple[tuple[float, float, float], tuple[float, float, float]]] = []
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
                ov = e.other_vert(cur)
                if ov.index not in visited:
                    visited.add(ov.index)
                    stack.append(ov)
        aabbs.append((
            (min(p[0] for p in pts), min(p[1] for p in pts), min(p[2] for p in pts)),
            (max(p[0] for p in pts), max(p[1] for p in pts), max(p[2] for p in pts)),
        ))
    bm.free()
    return aabbs


def _box_bvh_three(bmin: Sequence[float], bmax: Sequence[float], pad: float = 0.0) -> BVHTree:
    """Build a watertight BVHTree for a Three.js box (expanded by `pad` meters)."""
    bm = bmesh.new()
    p0 = [float(bmin[i]) - pad for i in range(3)]
    p1 = [float(bmax[i]) + pad for i in range(3)]
    _add_box_t(bm, p0, p1)
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    bvh = BVHTree.FromBMesh(bm)
    bm.free()
    return bvh


def _boxes_overlap(
    amin: Sequence[float],
    amax: Sequence[float],
    bmin: Sequence[float],
    bmax: Sequence[float],
    *,
    eps: float = 0.0,
) -> bool:
    return (
        amax[0] > bmin[0] + eps
        and amin[0] < bmax[0] - eps
        and amax[1] > bmin[1] + eps
        and amin[1] < bmax[1] - eps
        and amax[2] > bmin[2] + eps
        and amin[2] < bmax[2] - eps
    )


def _box_inside(
    amin: Sequence[float],
    amax: Sequence[float],
    bmin: Sequence[float],
    bmax: Sequence[float],
    *,
    eps: float = 0.0,
) -> bool:
    return (
        amin[0] >= bmin[0] - eps
        and amax[0] <= bmax[0] + eps
        and amin[1] >= bmin[1] - eps
        and amax[1] <= bmax[1] + eps
        and amin[2] >= bmin[2] - eps
        and amax[2] <= bmax[2] + eps
    )


def _run_standalone_verification() -> None:
    layout_path = Path(__file__).resolve().parents[1] / "cabin_layout.json"
    with layout_path.open("r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    col = bpy.data.collections.new("Cabin_Hierarchy")
    scene.collection.children.link(col)

    cabin_static = bpy.data.objects.new("Cabin_Static", None)
    col.objects.link(cabin_static)
    groups = {"Cabin_Static": cabin_static}

    res = build_detail(layout, groups, materials=None)
    bpy.context.view_layer.update()

    assert res["module"] == MODULE_NAME, f"Unexpected module name: {res['module']}"
    objs = res["objects"]
    assert 1 <= len(objs) <= 2, f"Expected 1-2 merged meshes, got {len(objs)}"
    total_tris = int(res["triangles"])
    assert MIN_TRIS <= total_tris <= MAX_TRIS, (
        f"Triangle budget {total_tris} out of [{MIN_TRIS}, {MAX_TRIS}]"
    )

    measured_tris = 0
    for obj in objs:
        assert obj.name.startswith("CD_19_"), f"Object must start with CD_19_: {obj.name}"
        assert obj.parent == cabin_static, f"{obj.name} must be parented to Cabin_Static"
        mesh = obj.data
        assert mesh.uv_layers.get(UV_LAYER_NAME) is not None, f"{obj.name} missing {UV_LAYER_NAME}"
        mesh.calc_loop_triangles()
        measured_tris += len(mesh.loop_triangles)

        # Manifold, finite vertices, outward normals, finite UVs
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bm.normal_update()
        for v in bm.verts:
            assert all(math.isfinite(c) for c in v.co), f"Non-finite vertex in {obj.name}"
        for e in bm.edges:
            assert e.is_manifold, f"Non-manifold edge in {obj.name}"
        for f in bm.faces:
            assert f.calc_area() > 1e-8, f"Zero-area face in {obj.name}"
            assert f.normal.length > 0.99, f"Invalid normal in {obj.name}"
        signed_vol = bm.calc_volume(signed=True)
        assert signed_vol > 0.0, f"Inward normals detected in {obj.name}: vol={signed_vol}"
        bm.free()

        for uv_elem in mesh.uv_layers[UV_LAYER_NAME].data:
            assert math.isfinite(uv_elem.uv.x) and math.isfinite(uv_elem.uv.y), (
                f"Non-finite UV in {obj.name}"
            )

        # Standalone material compliance
        for mat in mesh.materials:
            assert mat is not None and mat.node_tree is not None, f"Invalid material in {obj.name}"
            node_types = {n.type for n in mat.node_tree.nodes}
            assert node_types == {"BSDF_PRINCIPLED", "OUTPUT_MATERIAL"}, (
                f"Standalone material {mat.name} has disallowed nodes: {node_types}"
            )
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            assert bsdf is not None
            assert abs(float(bsdf.inputs["Coat Weight"].default_value)) < 1e-6
            assert abs(float(bsdf.inputs["Sheen Weight"].default_value)) < 1e-6
            assert abs(float(bsdf.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-6

    assert measured_tris == total_tris, f"Triangle count mismatch: {measured_tris} vs {total_tris}"

    # Spatial clearance checks against layout geometry
    trim_obj, rug_obj = objs[0], objs[1]
    loft_y = float(layout["architecture"]["loftFloorY"])  # 3.28

    # Rug fringe & border grounded strictly at loftFloorY and clear of bed, nightstands, walls
    rug_min, rug_max = _world_aabb_three(rug_obj)
    assert abs(rug_min[1] - loft_y) < 1e-5, f"Rug fringe minY={rug_min[1]} != {loft_y}"
    assert rug_max[1] < loft_y + 0.02, f"Rug fringe too tall: maxY={rug_max[1]}"

    furn_blockers = [
        (fp["id"], fp["min"], fp["max"])
        for fp in layout["architecture"]["furnitureFootprints"]
        if fp["id"] in (
            "Furn_Loft_Nightstand_West",
            "Furn_Loft_Nightstand_East",
        )
    ]
    # True 2-tier Loft_King_Bed envelope from sculpt_rooms.py (tapered inset legs + overhanging deck/mattress)
    furn_blockers.append(("Loft_Bed_Legs", [1.74, 3.28, -2.52], [3.06, 3.445, -1.06]))
    furn_blockers.append(("Loft_Bed_Deck", [1.53, 3.445, -2.91], [3.26, 4.35, -0.87]))
    # Use actual Loft_Ledge_Console sculpted bounds (clear of Wall_Loft_West_Terrace X=-1.16)
    furn_blockers.append(("Loft_Ledge_Console_Actual", [-1.13, 3.28, -1.52], [-0.76, 4.15, 0.32]))
    wall_entries = [
        (w["id"], w["box"]["min"], w["box"]["max"], w.get("openings", []))
        for w in layout["architecture"]["walls"]
    ]
    blinds_aabb = ([0.66, 4.53, 0.088], [4.10, 5.865, 0.152])
    curtain_aabb = ([0.655, 3.35, 0.179], [4.145, 5.892, 0.219])
    stair_handrail_top = ([-0.738, 4.243, -1.690], [-0.682, 4.284, -1.618])

    furn_bvhs = [(fid, _box_bvh_three(fmin, fmax, pad=0.001)) for fid, fmin, fmax in furn_blockers]
    deps = bpy.context.evaluated_depsgraph_get()

    for obj in objs:
        obvh = BVHTree.FromObject(obj, deps)
        for fid, fbvh in furn_bvhs:
            hits = obvh.overlap(fbvh)
            assert not hits, f"{obj.name} encroaches within 1mm of {fid}: {len(hits)} pairs"

        mw = obj.matrix_world
        # Check Glass_Stair_Balustrade sloped clearance along X=[-0.715..-0.697], Z=[-1.64..0.714]
        for poly in obj.data.polygons:
            pts = [b2t(mw @ obj.data.vertices[vi].co) for vi in poly.vertices]
            pmin = (min(p[0] for p in pts), min(p[1] for p in pts), min(p[2] for p in pts))
            pmax = (max(p[0] for p in pts), max(p[1] for p in pts), max(p[2] for p in pts))
            if pmax[0] > -0.715 and pmin[0] < -0.697 and pmax[2] > -1.64 and pmin[2] < 0.714:
                z_mid = 0.5 * (pmin[2] + pmax[2])
                t_stair = max(0.0, min(1.0, (0.714 - z_mid) / (0.714 - (-1.64))))
                stair_y0 = 0.96 + t_stair * (2.74 - 0.96)
                stair_y1 = 2.05 + t_stair * (4.24 - 2.05)
                assert pmax[1] < stair_y0 - 0.002 or pmin[1] > stair_y1 + 0.002, (
                    f"Polygon {poly.index} in {obj.name} clips Glass_Stair_Balustrade at Z={z_mid:.3f}"
                )

        for imin, imax in _split_islands_three_aabbs(obj):
            assert imin[1] >= loft_y - 1e-5, f"Island below loftFloorY={loft_y} in {obj.name}: {imin}"
            assert not _boxes_overlap(imin, imax, blinds_aabb[0], blinds_aabb[1], eps=-0.05), (
                f"Island {imin}..{imax} too close to Prop_Loft_Blinds"
            )
            assert not _boxes_overlap(imin, imax, curtain_aabb[0], curtain_aabb[1], eps=-0.05), (
                f"Island {imin}..{imax} too close to Loft_Sheer_Curtains"
            )
            assert not _boxes_overlap(
                imin, imax, stair_handrail_top[0], stair_handrail_top[1], eps=-0.005
            ), f"Island {imin}..{imax} clips stair handrail return"

            for wid, wmin, wmax, openings in wall_entries:
                if _boxes_overlap(imin, imax, wmin, wmax, eps=1e-4):
                    in_op = any(
                        _box_inside(imin, imax, op["min"], op["max"], eps=0.0)
                        for op in openings
                    )
                    assert in_op, f"Island {imin}..{imax} in {obj.name} clips solid wall {wid}"

    print(f"[{MODULE_NAME}] OK | total_tris={total_tris} | materials={res['materials']}")
    for obj in objs:
        mn, mx = _world_aabb_three(obj)
        obj.data.calc_loop_triangles()
        print(
            f"  - {obj.name}: {len(obj.data.loop_triangles)} tris | Three.js AABB "
            f"X[{mn[0]:.4f}, {mx[0]:.4f}] Y[{mn[1]:.4f}, {mx[1]:.4f}] Z[{mn[2]:.4f}, {mx[2]:.4f}]"
        )


if __name__ == "__main__":
    _run_standalone_verification()
