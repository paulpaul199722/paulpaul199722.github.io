#!/usr/bin/env python3
"""Cabin Micro-Detail Module 25: Exterior Rainwater Downspout Clamps, Kusari-doi Rain Chain,
Basalt Trench Drain Grates & Eave Drip-Edge Nose Cleats (`cd_25_gutter_drains.py`).

Sculpts four weatherproofing & stormwater drainage architectural craft layers strictly aligned
to `cabin_layout.json`, `build_shell.py`, and `build_landscape.py`:

1. Eight precision stand-off wall clamp collars + fastener flanges (`Cabin_Static`):
   Gripping the two stationary Ø45mm vertical downspouts (`(4.44, -3.24)` NE corner post and
   `(-4.44, -0.24)` West-Atrium cladding/step-back corner) at `Y = 0.70, 2.10, 4.06, 5.38`
   cleanly between existing shell brackets (`1.25, 3.10, 4.95`) with zero wall gaps.
2. Delicate copper/brass architectural Kusari-doi rain chain + river-stone splash basin (`Cabin_Static`):
   Thirteen faceted pentagonal lotus cups alternating brushed brass and hammered copper along a
   taut central tension spine + tapered plumb weight, hanging from the unobstructed west corner
   of the Rear LoftWing box gutter (`(-1.94, 5.718, -3.8875)`) down into a hexagonal dark-basalt
   splash dish & river cobbles grounded at `Y = 0.0`.
3. Two slotted blackened-steel & basalt linear trench drain grates (`Cabin_Static`):
   Flush at `Y ~ 0.01m` along the Front-West deck drip edge (`X:[-4.36,-3.80], Z:[4.815,4.935]`)
   and East deck edge (`X:[5.61,5.73], Z:[-1.52,-0.56]`), clear of steps, flagstones, and flora.
4. Roof eave drip-edge nose cleats & gutter corner drop spout (`Roof_Detachable`):
   Ten folded metal drip-edge nose cleats straddling the existing 22mm drip flashing along the
   Front LivingWing eave (`Z = 2.95`) and Wellness Canopy front eave (`Z = 2.85`), plus the
   tapered drop-spout outlet beneath the Rear LoftWing box gutter at `(-1.94, 5.718, -3.8875)` so
   Cutaway roof lifting detaches the eave hardware cleanly.

Coordinate mapping:
    Three.js (x, y, z) [+Y up, +X right, +Z front]
    -> Blender (x, -z, y) [+Z up, +X right, -Y front]

Public API:
    def build_detail(layout: dict, groups: dict, materials: dict | None = None) -> dict:
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Dict, List, Sequence, Tuple

import bmesh
import bpy
from mathutils import Vector


# ---------------------------------------------------------------------------
# Material Specs & Constants (zero-cost reuse + lean Principled BSDF fallback)
# ---------------------------------------------------------------------------

MODULE_NAME = "cd_25_gutter_drains"
TRI_MIN = 350
TRI_MAX = 650

# Fallback specs strictly match build_shell.py / sculpt_living.py palette while enforcing
# Coat Weight=0.0, Sheen Weight=0.0, Specular IOR Level=0.5 for standalone runs.
_MAT_SPECS: Dict[str, Tuple[Tuple[float, float, float], float, float, Tuple[str, ...]]] = {
    "Mat_Anodized_Dark": ((0.088, 0.092, 0.105), 0.28, 0.88, ("anodized_dark",)),
    "Mat_Zinc_Roof": ((0.112, 0.122, 0.142), 0.40, 0.68, ("zinc_roof",)),
    "Mat_Lead_Flashing": ((0.175, 0.188, 0.208), 0.54, 0.72, ("lead_flashing",)),
    "Mat_Brushed_Brass": ((0.788, 0.608, 0.337), 0.24, 0.92, ("brushed_brass", "brass")),
    "Mat_Int_Copper_Speaker": ((0.722, 0.435, 0.263), 0.24, 0.88, ("copper_speaker",)),
    "Mat_Basalt_Charcoal": ((0.067, 0.074, 0.087), 0.85, 0.0, ("basalt_charcoal",)),
    "Mat_Basalt_Stone": ((0.107, 0.117, 0.134), 0.83, 0.0, ("basalt_stone",)),
}


# ---------------------------------------------------------------------------
# Coordinate, Color & Material Helpers
# ---------------------------------------------------------------------------


def t2b(x: float, y: float, z: float) -> Vector:
    """Convert Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def b2t(pt: Sequence[float]) -> Tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(pt[0]), float(pt[2]), -float(pt[1]))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _resolve_material(
    mat_name: str,
    materials: dict | None = None,
) -> bpy.types.Material:
    """Reuse an existing standard material or build a lean Principled BSDF fallback."""
    _, _, _, short_keys = _MAT_SPECS[mat_name]
    if isinstance(materials, dict):
        if mat_name in materials and materials[mat_name] is not None:
            return materials[mat_name]
        for key in short_keys:
            cand = materials.get(key)
            if cand is not None:
                return cand

    existing = bpy.data.materials.get(mat_name)
    if existing is not None:
        return existing

    srgb, roughness, metallic, _ = _MAT_SPECS[mat_name]
    mat = bpy.data.materials.new(name=mat_name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (300, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (0, 0)

    rgba = (
        _srgb_to_linear(srgb[0]),
        _srgb_to_linear(srgb[1]),
        _srgb_to_linear(srgb[2]),
        1.0,
    )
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

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


def _link_to_parent_collection(obj: bpy.types.Object, parent: bpy.types.Object | None) -> None:
    target_col = None
    if parent is not None and parent.users_collection:
        target_col = parent.users_collection[0]
    if target_col is None:
        target_col = bpy.context.scene.collection
    if obj.name not in target_col.objects:
        target_col.objects.link(obj)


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
    uv_scale: float = 1.0,
) -> bpy.types.Object:
    """Recalc outward normals, write metric UVMap, and parent under target Empty."""
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.normal_update()
    _apply_metric_box_uv(bm, scale=uv_scale)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for m in mats:
        mesh.materials.append(m)
    for poly in mesh.polygons:
        poly.use_smooth = False

    mesh.calc_loop_triangles()
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    _link_to_parent_collection(obj, parent)
    obj.parent = parent
    return obj


# ---------------------------------------------------------------------------
# Low-Level Watertight BMesh Primitives (lean triangle budget)
# ---------------------------------------------------------------------------


def _add_box_t(
    bm: bmesh.types.BMesh,
    t_min: Sequence[float],
    t_max: Sequence[float],
    mat_idx: int = 0,
) -> None:
    """Add an axis-aligned watertight box in Three.js bounds (12 tris)."""
    x0, y0, z0 = min(t_min[0], t_max[0]), min(t_min[1], t_max[1]), min(t_min[2], t_max[2])
    x1, y1, z1 = max(t_min[0], t_max[0]), max(t_min[1], t_max[1]), max(t_min[2], t_max[2])
    pts = [
        t2b(x0, y0, z0),
        t2b(x1, y0, z0),
        t2b(x1, y0, z1),
        t2b(x0, y0, z1),
        t2b(x0, y1, z0),
        t2b(x1, y1, z0),
        t2b(x1, y1, z1),
        t2b(x0, y1, z1),
    ]
    vs = [bm.verts.new(p) for p in pts]
    faces = [
        bm.faces.new((vs[0], vs[1], vs[2], vs[3])),  # bottom (-Y three)
        bm.faces.new((vs[4], vs[7], vs[6], vs[5])),  # top (+Y three)
        bm.faces.new((vs[0], vs[4], vs[5], vs[1])),
        bm.faces.new((vs[1], vs[5], vs[6], vs[2])),
        bm.faces.new((vs[2], vs[6], vs[7], vs[3])),
        bm.faces.new((vs[3], vs[7], vs[4], vs[0])),
    ]
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)


def _add_extruded_poly_t(
    bm: bmesh.types.BMesh,
    xz_pts: Sequence[Tuple[float, float]],
    y0: float,
    y1: float,
    mat_idx: int = 0,
) -> None:
    """Extrude a closed 2D Three.js XZ polygon vertically from y0 to y1."""
    n = len(xz_pts)
    bot = [bm.verts.new(t2b(px, y0, pz)) for px, pz in xz_pts]
    top = [bm.verts.new(t2b(px, y1, pz)) for px, pz in xz_pts]
    created_faces = []
    for i in range(n):
        inext = (i + 1) % n
        created_faces.append(bm.faces.new((bot[i], bot[inext], top[inext], top[i])))
    created_faces.append(bm.faces.new(list(reversed(bot))))
    created_faces.append(bm.faces.new(top))
    for f in created_faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=created_faces)


def _add_extruded_zy_along_x_t(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    zy_pts: Sequence[Tuple[float, float]],
    mat_idx: int = 0,
) -> None:
    """Extrude a closed 2D Three.js (Z, Y) profile along X from x0 to x1."""
    n = len(zy_pts)
    v_a = [bm.verts.new(t2b(x0, py, pz)) for pz, py in zy_pts]
    v_b = [bm.verts.new(t2b(x1, py, pz)) for pz, py in zy_pts]
    created_faces = []
    for i in range(n):
        inext = (i + 1) % n
        created_faces.append(bm.faces.new((v_a[i], v_a[inext], v_b[inext], v_b[i])))
    created_faces.append(bm.faces.new(list(reversed(v_a))))
    created_faces.append(bm.faces.new(v_b))
    for f in created_faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=created_faces)


def _add_frustum_t(
    bm: bmesh.types.BMesh,
    center_xz: Tuple[float, float],
    y0: float,
    y1: float,
    r0: float,
    r1: float,
    segments: int,
    mat_idx: int = 0,
    yaw_rad: float = 0.0,
) -> None:
    """Add a closed tapered N-sided prism along Three.js +Y."""
    cx, cz = center_xz
    bot = []
    top = []
    for i in range(segments):
        ang = yaw_rad + math.tau * (i / float(segments))
        ca, sa = math.cos(ang), math.sin(ang)
        bot.append(bm.verts.new(t2b(cx + r0 * ca, y0, cz + r0 * sa)))
        top.append(bm.verts.new(t2b(cx + r1 * ca, y1, cz + r1 * sa)))
    created_faces = []
    for i in range(segments):
        inext = (i + 1) % segments
        created_faces.append(bm.faces.new((bot[i], bot[inext], top[inext], top[i])))
    created_faces.append(bm.faces.new(list(reversed(bot))))
    created_faces.append(bm.faces.new(top))
    for f in created_faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=created_faces)


def _add_inverted_pyramid_cup_t(
    bm: bmesh.types.BMesh,
    center_xz: Tuple[float, float],
    y_top: float,
    y_tip: float,
    radius: float,
    segments: int = 5,
    yaw_rad: float = 0.0,
    mat_idx: int = 0,
) -> None:
    """Add an architectural faceted Kusari-doi rain cup (flat top rim tapering to drip apex)."""
    cx, cz = center_xz
    rim = []
    for i in range(segments):
        ang = yaw_rad + math.tau * (i / float(segments))
        rim.append(bm.verts.new(t2b(cx + radius * math.cos(ang), y_top, cz + radius * math.sin(ang))))
    v_tip = bm.verts.new(t2b(cx, y_tip, cz))
    created_faces = [bm.faces.new(rim)]
    for i in range(segments):
        inext = (i + 1) % segments
        created_faces.append(bm.faces.new((rim[inext], rim[i], v_tip)))
    for f in created_faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=created_faces)


def _add_wedge_grate_bar_t(
    bm: bmesh.types.BMesh,
    axis: str,
    u0: float,
    u1: float,
    c_mid: float,
    half_w: float,
    y_bot: float,
    y_top: float,
    mat_idx: int = 0,
) -> None:
    """Add a crisp flat-top triangular-wedge steel grate bar (8 tris, solid manifold)."""
    if axis == "x":
        # Bar spans X[u0..u1], cross-section in (Z, Y)
        profile = [
            (c_mid - half_w, y_top),
            (c_mid + half_w, y_top),
            (c_mid, y_bot),
        ]
        _add_extruded_zy_along_x_t(bm, u0, u1, profile, mat_idx=mat_idx)
    else:
        # Bar spans Z[u0..u1], cross-section in (X, Y)
        pts_a = [
            bm.verts.new(t2b(c_mid - half_w, y_top, u0)),
            bm.verts.new(t2b(c_mid + half_w, y_top, u0)),
            bm.verts.new(t2b(c_mid, y_bot, u0)),
        ]
        pts_b = [
            bm.verts.new(t2b(c_mid - half_w, y_top, u1)),
            bm.verts.new(t2b(c_mid + half_w, y_top, u1)),
            bm.verts.new(t2b(c_mid, y_bot, u1)),
        ]
        faces = [
            bm.faces.new((pts_a[0], pts_a[1], pts_b[1], pts_b[0])),
            bm.faces.new((pts_a[1], pts_a[2], pts_b[2], pts_b[1])),
            bm.faces.new((pts_a[2], pts_a[0], pts_b[0], pts_b[2])),
            bm.faces.new(list(reversed(pts_a))),
            bm.faces.new(pts_b),
        ]
        for f in faces:
            f.material_index = mat_idx
        bmesh.ops.recalc_face_normals(bm, faces=faces)


def _add_faceted_cobble_t(
    bm: bmesh.types.BMesh,
    center_t: Tuple[float, float, float],
    rx: float,
    rz: float,
    ry_up: float,
    ry_dn: float,
    yaw_rad: float,
    mat_idx: int = 0,
) -> None:
    """Add a water-worn 4-equator faceted river cobble (8 tris, grounded underside)."""
    cx, cy, cz = center_t
    ca, sa = math.cos(yaw_rad), math.sin(yaw_rad)
    eq = []
    for i, (lx, lz) in enumerate(((rx, 0.0), (0.0, rz), (-rx * 0.92, 0.0), (0.0, -rz * 0.94))):
        wx = cx + lx * ca - lz * sa
        wz = cz + lx * sa + lz * ca
        wy = cy + (0.002 if i % 2 == 0 else -0.001)
        eq.append(bm.verts.new(t2b(wx, wy, wz)))
    v_top = bm.verts.new(t2b(cx + rx * 0.08 * ca, cy + ry_up, cz + rx * 0.08 * sa))
    v_bot = bm.verts.new(t2b(cx, cy - ry_dn, cz))
    faces = []
    for i in range(4):
        inext = (i + 1) % 4
        faces.append(bm.faces.new((eq[i], eq[inext], v_top)))
        faces.append(bm.faces.new((eq[inext], eq[i], v_bot)))
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)


# ---------------------------------------------------------------------------
# Component Builders
# ---------------------------------------------------------------------------


def _roof_soffit_y(layout: dict, three_z: float) -> float:
    sp = layout["architecture"]["roof"]["slopePlane"]
    return float(sp["soffitBaseY"]) + (float(three_z) - float(sp["referenceZ"])) * float(
        sp["slopePerMeterZ"]
    )


def _build_downspout_wall_clamps(
    bm: bmesh.types.BMesh,
    mat_collar: int,
    mat_flange: int,
) -> None:
    """Build 8 precision stand-off wall clamp collars + fastener flanges on the 2 vertical downspouts.

    Existing `Cabin_Rain_Downspouts` pipes (Ø45mm, r=0.0225m) stand at:
    - NE corner: `(4.44, Y:0.22..5.57, -3.24)` beside corner post `[4.365..4.418, -3.218..-3.165]`
    - West-Atrium: `(-4.44, Y:0.22..5.81, -0.24)` beside `Wall_West_Exterior` (`X=-4.413` outer cladding;
      above `Y=3.28` wall steps back to `Z >= -0.20`)
    Existing brackets sit at `Y = 1.25, 3.10, 4.95`; these 8 collars seat cleanly at
    `Y = 0.70, 2.10, 4.06, 5.38` aligned mid-course on exterior Shou Sugi Ban planks.
    """
    clamp_heights = (0.70, 2.10, 4.06, 5.38)
    r_col = 0.0305  # wraps Ø45mm pipe (r=0.0225m) with 8mm collar thickness
    col_h = 0.018
    flange_h = 0.048

    # 1. NE Corner Downspout (4 collars gripping corner post [4.365..4.418, -3.218..-3.165])
    dx_ne, dz_ne = 4.44, -3.24
    inv_s2 = 1.0 / math.sqrt(2.0)
    # Outward diagonal dir (+X, -Z) away from corner, lateral (+X, +Z)
    ox, oz = inv_s2, -inv_s2
    px, pz = inv_s2, inv_s2
    wx_ne, wz_ne = 4.420, -3.220  # seats flush against CD_22 NE corner flashing chamfer (x-z=7.634)

    for by in clamp_heights:
        y0, y1 = by - col_h * 0.5, by + col_h * 0.5
        collar_poly = [
            (dx_ne + ox * r_col, dz_ne + oz * r_col),
            (dx_ne + ox * 0.010 + px * r_col, dz_ne + oz * 0.010 + pz * r_col),
            (wx_ne + px * 0.008, wz_ne + pz * 0.008),
            (wx_ne - px * 0.008, wz_ne - pz * 0.008),
            (dx_ne + ox * 0.010 - px * r_col, dz_ne + oz * 0.010 - pz * r_col),
        ]
        _add_extruded_poly_t(bm, collar_poly, y0, y1, mat_idx=mat_collar)
        # Stand-off fastener flange plate seated cleanly outside CD_22 NE corner flashing (X>4.422, Z<-3.222)
        _add_box_t(
            bm,
            [4.424, by - flange_h * 0.5, -3.235],
            [4.435, by + flange_h * 0.5, -3.224],
            mat_idx=mat_flange,
        )

    # 2. West-Atrium Downspout (4 collars gripping Wall_West_Exterior X=-4.413 outer cladding)
    dx_w, dz_w = -4.44, -0.24
    for by in clamp_heights:
        y0, y1 = by - col_h * 0.5, by + col_h * 0.5
        if by < 3.28:
            # Lower zone: solid Wall_West_Exterior directly behind pipe at X=-4.413, Z=[-0.275,-0.205]
            collar_poly = [
                (dx_w - r_col, dz_w),
                (dx_w - 0.010, dz_w + r_col),
                (-4.406, dz_w + 0.011),
                (-4.406, dz_w - 0.011),
                (dx_w - 0.010, dz_w - r_col),
            ]
            _add_extruded_poly_t(bm, collar_poly, y0, y1, mat_idx=mat_collar)
            _add_box_t(
                bm,
                [-4.420, by - flange_h * 0.5, dz_w - 0.030],
                [-4.402, by + flange_h * 0.5, dz_w + 0.030],
                mat_idx=mat_flange,
            )
        else:
            # Upper zone (Y>3.28): Wall_West_Exterior steps back to Z >= -0.20 (cladding Z >= -0.196).
            # Angled offset stand-off arm anchors firmly onto solid west cladding at Z=[-0.192,-0.132]!
            target_z = -0.162
            collar_poly = [
                (dx_w - r_col, dz_w - 0.004),
                (dx_w - 0.008, dz_w + r_col),
                (-4.406, target_z + 0.012),
                (-4.406, target_z - 0.012),
                (dx_w - 0.010, dz_w - r_col),
            ]
            _add_extruded_poly_t(bm, collar_poly, y0, y1, mat_idx=mat_collar)
            _add_box_t(
                bm,
                [-4.420, by - flange_h * 0.5, target_z - 0.030],
                [-4.402, by + flange_h * 0.5, target_z + 0.030],
                mat_idx=mat_flange,
            )


def _build_kusari_doi_rain_chain(
    bm: bmesh.types.BMesh,
    layout: dict,
    mat_brass: int,
    mat_copper: int,
    mat_basin: int,
    mat_cobble: int,
) -> Tuple[float, float, float]:
    """Build an 11-cup copper/brass Kusari-doi rain chain + river-stone splash basin at Y=0.0.

    Hangs cleanly from the unobstructed West corner of Rear LoftWing box gutter
    (`(-1.94, 5.718, -3.8875)`) clear of `Tree_Pine_N_Tall_Crown` (`Z <= -4.066`) and
    `Yard_Bed_Edging` (`Z = -4.22`). Returns `(chain_x, gutter_y_bot, chain_z)` for the
    companion drop-spout outlet in `Roof_Detachable`.
    """
    plates = {p["id"]: p for p in layout["architecture"]["roof"]["plates"]}
    loft_fp = plates["Roof_Main_LoftWing"]["footprintXZ"]
    lf_x0 = float(loft_fp["minX"])  # -2.05
    lf_z0 = float(loft_fp["minZ"])  # -3.85

    chain_x = lf_x0 + 0.11  # -1.94 (12cm inside gutter west end-cap at -2.06)
    chain_z = lf_z0 - 0.0375  # -3.8875 (exact center of 65mm box gutter Z:[-3.920,-3.855])
    gutter_y_bot = _roof_soffit_y(layout, lf_z0) - 0.032  # 5.718m

    # 1. Taut 3-sided brass tension spine running from drop nozzle (gutter_y_bot - 0.03) into splash basin
    _add_frustum_t(
        bm,
        (chain_x, chain_z),
        y0=0.045,
        y1=gutter_y_bot - 0.025,
        r0=0.0045,
        r1=0.0045,
        segments=3,
        mat_idx=mat_brass,
    )

    # 2. Thirteen faceted pentagonal Kusari-doi lotus cups alternating copper & brushed brass
    n_cups = 13
    y_top_cup = gutter_y_bot - 0.30  # ~5.42m
    y_bot_cup = 0.50
    for idx in range(n_cups):
        t = idx / float(n_cups - 1)
        cy_top = y_top_cup + (y_bot_cup - y_top_cup) * t
        cup_h = 0.110
        _add_inverted_pyramid_cup_t(
            bm,
            (chain_x, chain_z),
            y_top=cy_top,
            y_tip=cy_top - cup_h,
            radius=0.045,
            segments=5,
            yaw_rad=idx * (math.pi / 5.0),
            mat_idx=mat_copper if (idx % 2 == 0) else mat_brass,
        )

    # 3. Weighted tapered brass plumb anchor seated onto central basin cobble (zero float)
    _add_frustum_t(
        bm,
        (chain_x, chain_z),
        y0=0.066,
        y1=0.180,
        r0=0.019,
        r1=0.008,
        segments=3,
        mat_idx=mat_brass,
        yaw_rad=0.4,
    )

    # 4. Hexagonal dark-basalt river-stone splash basin grounded cleanly through terrain/plinth
    #    (skirt to -0.026m seats into Plinth_Base; top dish at +0.048m clears ~0.035m gravel berm)
    _add_frustum_t(
        bm,
        (chain_x, chain_z),
        y0=-0.026,
        y1=0.048,
        r0=0.182,
        r1=0.168,
        segments=6,
        mat_idx=mat_basin,
        yaw_rad=math.pi / 6.0,
    )

    # 5. Four water-worn faceted river cobbles nestled prominently atop the splash basin
    cobble_specs = [
        (0.00, 0.00, 0.062, 0.052, 0.026, 0.014, 0.25),
        (-0.074, 0.054, 0.050, 0.042, 0.024, 0.012, 1.15),
        (0.078, -0.046, 0.054, 0.044, 0.025, 0.013, -0.85),
        (-0.050, -0.070, 0.046, 0.040, 0.022, 0.012, 2.05),
    ]
    for ox, oz, rx, rz, ry_up, ry_dn, yaw in cobble_specs:
        _add_faceted_cobble_t(
            bm,
            (chain_x + ox, 0.048, chain_z + oz),
            rx=rx,
            rz=rz,
            ry_up=ry_up,
            ry_dn=ry_dn,
            yaw_rad=yaw,
            mat_idx=mat_cobble,
        )

    return (chain_x, gutter_y_bot, chain_z)


def _build_linear_trench_drains(
    bm: bmesh.types.BMesh,
    layout: dict,
    mat_steel: int,
    mat_sump: int,
    mat_basalt: int,
) -> None:
    """Build 2 slotted blackened-steel & basalt linear trench drain grates flush at Y~0.01."""
    floors = layout["architecture"]["floors"]
    df_max_z = float(floors["deckFront"]["box"]["max"][2])  # 4.80
    de_max_x = float(floors["deckEast"]["box"]["max"][0])   # 5.60

    # Drain 1: Front-West Deck drip-line trench drain along Z = deckFront.maxZ (clear of steps & ferns)
    # Skirt extends to -0.026m to seat solidly through the deck-edge recessed gravel trough (-0.012m).
    d1_x0, d1_x1 = -4.36, -3.80
    d1_z0, d1_z1 = df_max_z + 0.015, df_max_z + 0.135  # [4.815, 4.935]
    _add_box_t(bm, [d1_x0, -0.026, d1_z0], [d1_x1, 0.010, d1_z1], mat_idx=mat_basalt)
    _add_box_t(bm, [d1_x0 + 0.020, -0.022, d1_z0 + 0.018], [d1_x1 - 0.020, 0.0115, d1_z1 - 0.018], mat_idx=mat_sump)
    for bz in (d1_z0 + 0.036, 0.5 * (d1_z0 + d1_z1), d1_z1 - 0.036):
        _add_wedge_grate_bar_t(
            bm,
            axis="x",
            u0=d1_x0 + 0.016,
            u1=d1_x1 - 0.016,
            c_mid=bz,
            half_w=0.0075,
            y_bot=0.0110,
            y_top=0.0155,
            mat_idx=mat_steel,
        )

    # Drain 2: East Deck drip-line trench drain along X = deckEast.maxX (clear of flagstones & bollards)
    d2_x0, d2_x1 = de_max_x + 0.012, de_max_x + 0.132  # [5.612, 5.732]
    d2_z0, d2_z1 = -1.52, -0.56
    _add_box_t(bm, [d2_x0, -0.026, d2_z0], [d2_x1, 0.010, d2_z1], mat_idx=mat_basalt)
    _add_box_t(bm, [d2_x0 + 0.018, -0.022, d2_z0 + 0.020], [d2_x1 - 0.018, 0.0115, d2_z1 - 0.020], mat_idx=mat_sump)
    for bx in (d2_x0 + 0.036, 0.5 * (d2_x0 + d2_x1), d2_x1 - 0.036):
        _add_wedge_grate_bar_t(
            bm,
            axis="z",
            u0=d2_z0 + 0.016,
            u1=d2_z1 - 0.016,
            c_mid=bx,
            half_w=0.0075,
            y_bot=0.0110,
            y_top=0.0155,
            mat_idx=mat_steel,
        )


def _build_eave_drip_cleats_and_spout(
    bm: bmesh.types.BMesh,
    layout: dict,
    spout_anchor: Tuple[float, float, float],
    mat_cleat: int,
    mat_spout: int,
) -> None:
    """Build crisp metal drip-edge nose cleats along Front & Wellness Canopy eaves + gutter drop spout."""
    plates = {p["id"]: p for p in layout["architecture"]["roof"]["plates"]}
    liv_fp = plates["Roof_Main_LivingWing"]["footprintXZ"]
    well_p = plates["Roof_Wellness_Canopy"]
    well_fp = well_p["footprintXZ"]

    # 1. Rear LoftWing box gutter corner drop-spout nozzle feeding the Kusari-doi rain chain
    sx, sy_bot, sz = spout_anchor
    _add_frustum_t(
        bm,
        (sx, sz),
        y0=sy_bot - 0.050,
        y1=sy_bot + 0.004,
        r0=0.016,
        r1=0.026,
        segments=4,
        mat_idx=mat_spout,
        yaw_rad=math.pi / 4.0,
    )

    # 2. Six crisp folded drip-edge nose cleats along Front LivingWing high eave (Z = 2.95)
    lv_z1 = float(liv_fp["maxZ"])  # 2.95
    y_sof_front = _roof_soffit_y(layout, lv_z1)  # 6.330m
    front_zy = [
        (lv_z1 + 0.002, y_sof_front + 0.028),  # inner top tucked against flashing
        (lv_z1 + 0.014, y_sof_front + 0.028),  # proud front shoulder
        (lv_z1 + 0.032, y_sof_front - 0.010),  # crisp 10mm kick-out drip nose
        (lv_z1 - 0.008, y_sof_front - 0.024),  # sharp downward drip-beak heel
    ]
    for cx in (-4.77, -3.65, -2.53, -1.41, -0.29, 0.83):
        _add_extruded_zy_along_x_t(bm, cx - 0.032, cx + 0.032, front_zy, mat_idx=mat_cleat)

    # 3. Four crisp folded drip-edge nose cleats along Wellness Canopy front eave (Z = 2.85)
    wz1 = float(well_fp["maxZ"])  # 2.85
    wy0 = float(well_p["flatYMin"])  # 3.04
    well_zy = [
        (wz1 + 0.002, wy0 + 0.028),
        (wz1 + 0.014, wy0 + 0.028),
        (wz1 + 0.032, wy0 - 0.010),
        (wz1 - 0.008, wy0 - 0.024),
    ]
    for cx in (1.52, 2.64, 3.76, 4.88):
        _add_extruded_zy_along_x_t(bm, cx - 0.029, cx + 0.029, well_zy, mat_idx=mat_cleat)


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_detail(
    layout: dict,
    groups: dict,
    materials: dict | None = None,
) -> dict:
    """Build stormwater gutter, rain-chain, clamp-collar, drain-grate & drip-cleat details.

    Args:
        layout: Parsed dictionary from `home-src/blender/cabin_layout.json`.
        groups: Dict mapping canonical structural Empty nodes (`Cabin_Static`, `Roof_Detachable`, ...).
        materials: Optional dict of pre-created Blender materials.

    Returns:
        Summary dictionary with module name, created object names, triangle count, and material names.
    """
    cabin_static = groups.get("Cabin_Static")
    roof_detachable = groups.get("Roof_Detachable")
    if cabin_static is None or roof_detachable is None:
        raise ValueError("groups dict must provide 'Cabin_Static' and 'Roof_Detachable' Empties")

    m_anodized = _resolve_material("Mat_Anodized_Dark", materials)
    m_zinc = _resolve_material("Mat_Zinc_Roof", materials)
    m_lead = _resolve_material("Mat_Lead_Flashing", materials)
    m_brass = _resolve_material("Mat_Brushed_Brass", materials)
    m_copper = _resolve_material("Mat_Int_Copper_Speaker", materials)
    m_charcoal = _resolve_material("Mat_Basalt_Charcoal", materials)
    m_basalt = _resolve_material("Mat_Basalt_Stone", materials)

    # --- 1. Static Exterior Hardware & Drainage (parented under Cabin_Static) ---
    bm_static = bmesh.new()
    static_mats = [m_anodized, m_lead, m_brass, m_copper, m_charcoal, m_basalt]
    # 0=anodized_dark, 1=lead_flashing, 2=brushed_brass, 3=copper_speaker, 4=basalt_charcoal, 5=basalt_stone
    _build_downspout_wall_clamps(bm_static, mat_collar=0, mat_flange=1)
    spout_anchor = _build_kusari_doi_rain_chain(
        bm_static,
        layout,
        mat_brass=2,
        mat_copper=3,
        mat_basin=4,
        mat_cobble=5,
    )
    _build_linear_trench_drains(bm_static, layout, mat_steel=0, mat_sump=4, mat_basalt=5)
    obj_static = _finalize_mesh(
        "CD_25_Gutter_Drains_Static",
        bm_static,
        cabin_static,
        static_mats,
        uv_scale=1.0,
    )

    # --- 2. Detachable Eave Drip-Edge Cleats & Gutter Drop Spout (parented under Roof_Detachable) ---
    bm_roof = bmesh.new()
    roof_mats = [m_zinc, m_anodized]
    _build_eave_drip_cleats_and_spout(bm_roof, layout, spout_anchor, mat_cleat=0, mat_spout=1)
    obj_roof = _finalize_mesh(
        "CD_25_Eave_Drip_Cleats",
        bm_roof,
        roof_detachable,
        roof_mats,
        uv_scale=1.0,
    )

    created = [obj_static, obj_roof]
    total_tris = 0
    used_mats: List[str] = []
    seen_mats = set()
    for obj in created:
        obj.data.calc_loop_triangles()
        total_tris += len(obj.data.loop_triangles)
        for m in obj.data.materials:
            if m is not None and m.name not in seen_mats:
                seen_mats.add(m.name)
                used_mats.append(m.name)

    return {
        "module": MODULE_NAME,
        "objects": [o.name for o in created],
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Blender Verification Self-Test
# ---------------------------------------------------------------------------


def _run_self_test() -> None:
    layout_path = Path(__file__).resolve().parent.parent / "cabin_layout.json"
    with open(layout_path, "r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: Dict[str, bpy.types.Object] = {}
    for gname in layout["structuralGroups"].keys():
        empty = bpy.data.objects.new(gname, None)
        empty.location = (0.0, 0.0, 0.0)
        bpy.context.scene.collection.objects.link(empty)
        groups[gname] = empty

    res = build_detail(layout, groups)
    bpy.context.view_layer.update()

    assert res["module"] == MODULE_NAME, f"Unexpected module name: {res['module']}"
    total_tris = int(res["triangles"])
    assert TRI_MIN <= total_tris <= TRI_MAX, (
        f"Triangle count {total_tris} outside hard budget [{TRI_MIN}, {TRI_MAX}]"
    )

    expected_parents = {
        "CD_25_Gutter_Drains_Static": "Cabin_Static",
        "CD_25_Eave_Drip_Cleats": "Roof_Detachable",
    }
    assert set(res["objects"]) == set(expected_parents.keys()), f"Unexpected objects: {res['objects']}"

    print(f"=== {MODULE_NAME} Self-Test Summary ===")
    print(f"Triangles total: {total_tris} (budget [{TRI_MIN}, {TRI_MAX}])")
    print(f"Materials ({len(res['materials'])}): {res['materials']}")

    for oname, exp_parent in expected_parents.items():
        obj = bpy.data.objects.get(oname)
        assert obj is not None and obj.type == "MESH", f"Missing mesh object {oname}"
        assert obj.parent is not None and obj.parent.name == exp_parent, (
            f"Wrong parent for {oname}: {obj.parent}"
        )

        mesh = obj.data
        uv_layer = mesh.uv_layers.get("UVMap")
        assert uv_layer is not None, f"{oname} missing UVMap"
        assert mesh.uv_layers[0].name == "UVMap", f"{oname} UVMap not at slot 0"
        for uv_item in uv_layer.data:
            u, v = uv_item.uv
            assert not (math.isnan(u) or math.isnan(v) or math.isinf(u) or math.isinf(v)), (
                f"Invalid UV in {oname}"
            )

        for poly in mesh.polygons:
            assert poly.normal.length > 1e-6, f"Zero-length normal in {oname} poly {poly.index}"

        # Verify manifold edges and positive outward signed volume per closed component
        from collections import deque

        bm_chk = bmesh.new()
        bm_chk.from_mesh(mesh)
        bm_chk.transform(obj.matrix_world)
        non_manifold = [e for e in bm_chk.edges if not e.is_manifold]
        assert not non_manifold, f"{oname} has {len(non_manifold)} non-manifold edges"
        visited = set()
        for f in bm_chk.faces:
            if f in visited:
                continue
            queue = deque([f])
            visited.add(f)
            comp_vol = 0.0
            while queue:
                cur = queue.popleft()
                vs = cur.verts
                for k in range(1, len(vs) - 1):
                    comp_vol += vs[0].co.dot(vs[k].co.cross(vs[k + 1].co)) / 6.0
                for e in cur.edges:
                    for lf in e.link_faces:
                        if lf not in visited:
                            visited.add(lf)
                            queue.append(lf)
            assert comp_vol > 0.0, f"Inward/negative component volume ({comp_vol:.8f}) in {oname}"
        signed_vol = bm_chk.calc_volume(signed=True)
        bm_chk.free()
        assert signed_vol > 0.0, f"Inward/negative signed volume ({signed_vol:.6f}) in {oname}"

        mw = obj.matrix_world
        pts_t = [b2t(mw @ v.co) for v in mesh.vertices]
        bb_min = [min(p[i] for p in pts_t) for i in range(3)]
        bb_max = [max(p[i] for p in pts_t) for i in range(3)]
        mesh.calc_loop_triangles()
        print(
            f"  {oname} -> parent={obj.parent.name}, tris={len(mesh.loop_triangles)}, "
            f"vol={signed_vol:.6f}m^3, Three.js bbox min={[round(x, 4) for x in bb_min]} "
            f"max={[round(x, 4) for x in bb_max]}"
        )

    # Verify standalone material compliance
    for mname in res["materials"]:
        mat = bpy.data.materials.get(mname)
        assert mat is not None and mat.node_tree is not None, f"Invalid material {mname}"
        bsdfs = [n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"]
        assert len(bsdfs) == 1 and len(mat.node_tree.nodes) == 2, (
            f"Standalone material {mname} must use lean Output+Principled BSDF only"
        )
        bsdf = bsdfs[0]
        assert abs(bsdf.inputs["Coat Weight"].default_value) < 1e-6, f"{mname} Coat Weight != 0"
        assert abs(bsdf.inputs["Sheen Weight"].default_value) < 1e-6, f"{mname} Sheen Weight != 0"
        assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-6, (
            f"{mname} Specular IOR Level != 0.5"
        )

    print("ALL CHECKS PASSED.")


if __name__ == "__main__":
    _run_self_test()
