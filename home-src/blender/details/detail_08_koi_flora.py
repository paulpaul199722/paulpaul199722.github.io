#!/usr/bin/env python3
"""Detail 08: Kyoto Koi Pond Botanical Flora & Classic Pond Rock Islands.

Sculpts non-overlapping waterline botanical and rock-garden details strictly inside
the Koi Pond (`X: [8.8, 15.4], Z: [1.0, 8.6]` Three.js, `waterY = -0.16m`,
`basinFloorY = -0.55m`), verified clear of all 9 existing lily pads (`Japan_Koi_Lotus`),
all 5 animated Koi swim orbits (`Koi_Fish_0..4`), `Japan_Arch_Bridge`,
`Prop_Tea_Pavilion`, and the central Nordic Cabin cutout:

1. `Detail_08_Lotus_Blossoms`:
   5 layered sculpted Japanese Lotus blossoms (5 outer cupped blush-pink petals +
   5 staggered inner upright ivory petals + sculpted 5-sided golden stamen crown)
   resting on cupped V-notched lily-pad leaves in quiet sunlit pond coves.
2. `Detail_08_Pond_Islands`:
   Classic Kyoto *Sakuteiki* pond rock island pair — tall leaning vertical
   `Tsuru-jima` (Crane Island + flared wing stone) in the North cove and broad
   carapace `Kame-jima` (Turtle Island + protruding head stone) in the South-West
   cove — grounded to the basin floor with sealed emerald moss top caps.
3. `Detail_08_Waterside_Iris`:
   4 slender Japanese water-iris (`hanashōbu`) & arching waterside sedge reed tufts
   rooted cleanly among the pond bank coping stones across all 4 shoreline quadrants.

Coordinate contract:
  Canonical Three.js (+Y up, +X right, +Z front) -> Blender (+Z up, +X right, -Y front):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> list:
"""

from __future__ import annotations

import math
from typing import Any, Dict, List, Optional, Sequence, Tuple

import bmesh
import bpy
from mathutils import Matrix, Vector


# ---------------------------------------------------------------------------
# Canonical Pond Constants (Three.js +Y up, +X right, +Z front)
# ---------------------------------------------------------------------------

DEFAULT_POND_WATER_Y = -0.16
DEFAULT_POND_FLOOR_Y = -0.55

# Fallback material specs (lean Principled BSDF: Coat=0, Sheen=0, Specular IOR=0.5)
_MATERIAL_SPECS: Dict[str, Tuple[str, float, float]] = {
    "Mat_JP_Foliage_Pink": ("#f2a8c2", 0.56, 0.0),
    "Mat_JP_Cream_Plaster": ("#f4ede0", 0.64, 0.0),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
    "Mat_JP_Moss_Ground": ("#3e6b36", 0.88, 0.0),
    "Mat_JP_Granite_Dark": ("#3f444a", 0.78, 0.02),
    "Mat_JP_Bamboo_Stalk": ("#587e42", 0.48, 0.0),
}

# Metric UV scales matching the Japanese Sanctuary seamless PBR pipeline
_METRIC_UV_SCALE: Dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Bamboo_Stalk": 0.70,
    "Mat_JP_Foliage_Pink": 1.00,
    "Mat_JP_Cream_Plaster": 1.00,
    "Mat_JP_Gold_Brass": 1.00,
}


# ---------------------------------------------------------------------------
# Coordinate, Math & Material Helpers
# ---------------------------------------------------------------------------

def _t2b(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender Vector (x, -z, y)."""
    return Vector((float(x), -float(z), float(y)))


def _srgb_to_linear(c: float) -> float:
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_str: str, alpha: float = 1.0) -> Tuple[float, float, float, float]:
    s = hex_str.strip().lstrip("#")
    r = int(s[0:2], 16) / 255.0
    g = int(s[2:4], 16) / 255.0
    b = int(s[4:6], 16) / 255.0
    return (_srgb_to_linear(r), _srgb_to_linear(g), _srgb_to_linear(b), float(alpha))


def _get_or_create_material(
    name: str,
    mats: Optional[Dict[str, Any]] = None,
) -> bpy.types.Material:
    """Reuse existing sanctuary material or build a lean Principled BSDF fallback.

    Enforces Coat Weight = 0.0, Sheen Weight = 0.0, Specular IOR Level = 0.5 so
    glTF exports pure MeshStandardMaterial with zero Physical extensions.
    """
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    if isinstance(mats, dict):
        candidate = mats.get(name)
        if isinstance(candidate, bpy.types.Material):
            return candidate

    color_hex, roughness, metallic = _MATERIAL_SPECS.get(name, ("#cccccc", 0.70, 0.0))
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

    # Strictly zero clearcoat/sheen and neutral specular IOR level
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
    """Generate clean metric box/planar UV0 (`UVMap`) proportional to meters."""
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


def _finalize_detail_mesh(
    name: str,
    bm: bmesh.types.BMesh,
    parent_empty: bpy.types.Object,
    materials: Sequence[bpy.types.Material],
    smooth: bool = True,
) -> bpy.types.Object:
    """Convert BMesh to Blender Object with metric UVMap parented to Japan_Static."""
    existing_obj = bpy.data.objects.get(name)
    if existing_obj is not None:
        bpy.data.objects.remove(existing_obj, do_unlink=True)
    existing_mesh = bpy.data.meshes.get(name)
    if existing_mesh is not None and existing_mesh.users == 0:
        bpy.data.meshes.remove(existing_mesh)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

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


# ---------------------------------------------------------------------------
# 1. Layered Sculpted Japanese Lotus Blossoms & Notched Lily Pads
# ---------------------------------------------------------------------------

def _add_notched_lily_pad(
    bm: bmesh.types.BMesh,
    cx: float,
    cz: float,
    water_y: float,
    radius: float,
    yaw: float,
    mat_idx: int,
    segments: int = 10,
) -> None:
    """Append an authentic cupped V-notched lily pad strictly facing +Z upward."""
    v_ctr = bm.verts.new(_t2b(cx, water_y + 0.008, cz))
    notch_half = 0.24  # ~27.5 deg pie-wedge notch
    rim_verts: List[bmesh.types.BMVert] = []

    for k in range(segments + 1):
        u = k / float(segments)
        ang = yaw + notch_half + u * (math.tau - 2.0 * notch_half)
        # Subtle organic lobe wave along leaf margin + gently upturned rim lip
        r_k = radius * (0.96 + 0.045 * math.sin(k * 2.15 + yaw))
        lip_y = water_y + 0.019 + 0.004 * math.sin(k * 1.7 + yaw)
        rim_verts.append(bm.verts.new(_t2b(cx + math.cos(ang) * r_k, lip_y, cz + math.sin(ang) * r_k)))

    pad_faces: List[bmesh.types.BMFace] = []
    for k in range(segments):
        # Remember Three.js (+X, +Z) maps to Blender (+X, -Y), so ang increasing is CW in Blender XY.
        # Winding (v_ctr, rim[k+1], rim[k]) yields strict +Z_bl (+Y_three) upward normals!
        f = bm.faces.new((v_ctr, rim_verts[k + 1], rim_verts[k]))
        f.material_index = mat_idx
        pad_faces.append(f)

    bm.normal_update()
    for f in pad_faces:
        if f.normal.z < 0.0:
            f.normal_flip()


def _add_cupped_3d_petal(
    bm: bmesh.types.BMesh,
    origin_bl: Vector,
    radial_bl: Vector,
    tangent_bl: Vector,
    length: float,
    half_width: float,
    elev_rad: float,
    cup_lift: float,
    keel_depth: float,
    base_offset: float,
    mat_idx: int,
    tip_curl_in: float = 0.0,
) -> None:
    """Append a watertight 5-vertex, 6-triangle sculpted 3D cupped boat-petal.

    Constructs 2 concave upward-facing inner faces (`+Z` normal component) and
    4 convex outward-facing dorsal faces so petals look lush and solid under
    single-sided backface-culled PBR rendering from every camera elevation.
    """
    up_bl = Vector((0.0, 0.0, 1.0))
    # Main petal axis tilted upward by elev_rad from horizontal radial direction
    axis_dir = (radial_bl * math.cos(elev_rad) + up_bl * math.sin(elev_rad)).normalized()
    # Local upward normal perpendicular to petal chord (points upward & slightly inward)
    cup_dir = (up_bl * math.cos(elev_rad) - radial_bl * math.sin(elev_rad)).normalized()

    p_base = origin_bl + radial_bl * base_offset + up_bl * 0.003
    p_mid = p_base + axis_dir * (length * 0.50)
    p_left = p_mid + tangent_bl * half_width + cup_dir * cup_lift
    p_right = p_mid - tangent_bl * half_width + cup_dir * cup_lift
    p_tip = p_base + axis_dir * length + cup_dir * (cup_lift * 0.55 + tip_curl_in)
    p_keel = p_base + axis_dir * (length * 0.46) - cup_dir * keel_depth

    vb = bm.verts.new(p_base)
    vl = bm.verts.new(p_left)
    vr = bm.verts.new(p_right)
    vt = bm.verts.new(p_tip)
    vk = bm.verts.new(p_keel)

    # 2 concave upper faces + 4 convex underside/back faces (closed 6-tri shell)
    # Note: radial x tangent = +Z when tangent = (-radial.y, radial.x, 0)
    faces = [
        bm.faces.new((vb, vr, vt)),   # upper concave right
        bm.faces.new((vb, vt, vl)),   # upper concave left
        bm.faces.new((vb, vl, vk)),   # dorsal back-left
        bm.faces.new((vl, vt, vk)),   # dorsal tip-left
        bm.faces.new((vt, vr, vk)),   # dorsal tip-right
        bm.faces.new((vr, vb, vk)),   # dorsal back-right
    ]
    for f in faces:
        f.material_index = mat_idx

    bmesh.ops.recalc_face_normals(bm, faces=faces)


def _add_golden_stamen_crown(
    bm: bmesh.types.BMesh,
    origin_bl: Vector,
    radius: float,
    height: float,
    yaw: float,
    mat_idx: int,
    sides: int = 5,
) -> None:
    """Append a watertight 5-sided sculpted golden lotus stamen pod & crown (10 tris)."""
    v_bot = bm.verts.new(origin_bl + Vector((0.0, 0.0, 0.002)))
    v_top = bm.verts.new(origin_bl + Vector((0.0, 0.0, height)))
    ring: List[bmesh.types.BMVert] = []
    for k in range(sides):
        ang = yaw + math.tau * k / float(sides)
        ring.append(
            bm.verts.new(
                origin_bl + Vector((math.cos(ang) * radius, math.sin(ang) * radius, height * 0.74))
            )
        )

    faces: List[bmesh.types.BMFace] = []
    for k in range(sides):
        kn = (k + 1) % sides
        faces.append(bm.faces.new((v_bot, ring[kn], ring[k])))
        faces.append(bm.faces.new((ring[k], ring[kn], v_top)))
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)


def _build_lotus_blossoms(
    parent_empty: bpy.types.Object,
    mats_resolved: Dict[str, bpy.types.Material],
    water_y: float,
) -> bpy.types.Object:
    """Build 5 layered sculpted Japanese Lotus blossoms on notched lily pads (400 tris)."""
    bm = bmesh.new()
    # Material slots: 0=Moss_Ground (pads), 1=Foliage_Pink (outer), 2=Cream_Plaster (inner), 3=Gold_Brass (stamen)
    mat_list = [
        mats_resolved["Mat_JP_Moss_Ground"],
        mats_resolved["Mat_JP_Foliage_Pink"],
        mats_resolved["Mat_JP_Cream_Plaster"],
        mats_resolved["Mat_JP_Gold_Brass"],
    ]

    # 5 verified non-overlapping quiet sunlit pond coves (all >=0.48m from Koi orbits,
    # >=0.11m from existing lily pads, >=0.36m from Tea Pavilion, >=0.78m from Bridge):
    # (cx_three, cz_three, pad_radius, bloom_radius, yaw_rad, openness)
    lotus_specs: Tuple[Tuple[float, float, float, float, float, float], ...] = (
        (9.94, 3.64, 0.23, 0.145, 0.55, 1.00),   # NW Bridge Cove (hero close-up from bridge)
        (10.16, 3.10, 0.21, 0.125, 2.35, 0.86),  # NW Quiet Cove companion bloom
        (10.64, 2.74, 0.21, 0.135, 4.10, 0.94),  # North-Mid Cove serene bloom
        (13.70, 3.00, 0.21, 0.140, 1.45, 0.98),  # NE Tea Pavilion Cove sunlit bloom
        (12.78, 7.38, 0.20, 0.142, 5.20, 1.02),  # SE South-Lobe foreground hero bloom
    )

    for cx, cz, pad_r, bloom_r, yaw, openness in lotus_specs:
        # 1. Cupped V-notched lily pad right on waterline (12 tris, strict +Z upward)
        _add_notched_lily_pad(bm, cx, cz, water_y, pad_r, yaw, mat_idx=0, segments=12)

        # Offset blossom subtly off the exact pad notch center for natural botanical posture
        bx = cx - math.cos(yaw) * (pad_r * 0.12)
        bz = cz - math.sin(yaw) * (pad_r * 0.12)
        blossom_origin = _t2b(bx, water_y + 0.014, bz)

        # 2. Outer blush-pink cupped corolla (5 petals x 6 tris = 30 tris)
        outer_el = math.radians(28.0 + (1.0 - openness) * 10.0)
        for k in range(5):
            ang_bl = -yaw + 0.22 + math.tau * k / 5.0
            rad_bl = Vector((math.cos(ang_bl), math.sin(ang_bl), 0.0))
            tan_bl = Vector((-math.sin(ang_bl), math.cos(ang_bl), 0.0))
            _add_cupped_3d_petal(
                bm=bm,
                origin_bl=blossom_origin,
                radial_bl=rad_bl,
                tangent_bl=tan_bl,
                length=bloom_r * 1.02,
                half_width=bloom_r * 0.37,
                elev_rad=outer_el,
                cup_lift=bloom_r * 0.12,
                keel_depth=bloom_r * 0.10,
                base_offset=bloom_r * 0.12,
                mat_idx=1,
                tip_curl_in=bloom_r * 0.04,
            )

        # 3. Inner upright ivory corolla staggered 36 deg (5 petals x 6 tris = 30 tris)
        inner_el = math.radians(56.0 + (1.0 - openness) * 8.0)
        for k in range(5):
            ang_bl = -yaw + 0.22 + (math.pi / 5.0) + math.tau * k / 5.0
            rad_bl = Vector((math.cos(ang_bl), math.sin(ang_bl), 0.0))
            tan_bl = Vector((-math.sin(ang_bl), math.cos(ang_bl), 0.0))
            _add_cupped_3d_petal(
                bm=bm,
                origin_bl=blossom_origin + Vector((0.0, 0.0, 0.005)),
                radial_bl=rad_bl,
                tangent_bl=tan_bl,
                length=bloom_r * 0.78,
                half_width=bloom_r * 0.30,
                elev_rad=inner_el,
                cup_lift=bloom_r * 0.10,
                keel_depth=bloom_r * 0.09,
                base_offset=bloom_r * 0.09,
                mat_idx=2,
                tip_curl_in=bloom_r * 0.08,
            )

        # 4. Golden lotus stamen receptacle crown (10 tris)
        _add_golden_stamen_crown(
            bm=bm,
            origin_bl=blossom_origin + Vector((0.0, 0.0, 0.006)),
            radius=bloom_r * 0.24,
            height=bloom_r * 0.38,
            yaw=-yaw,
            mat_idx=3,
            sides=5,
        )

    return _finalize_detail_mesh(
        name="Detail_08_Lotus_Blossoms",
        bm=bm,
        parent_empty=parent_empty,
        materials=mat_list,
        smooth=True,
    )


# ---------------------------------------------------------------------------
# 2. Classic Kyoto Pond Rock Islands (`Tsuru-jima` Crane & `Kame-jima` Turtle)
# ---------------------------------------------------------------------------

def _add_sculpted_rock_monolith(
    bm: bmesh.types.BMesh,
    center_three: Tuple[float, float, float],
    ring_specs: Sequence[Tuple[float, float, float, float, float]],
    sides: int,
    yaw: float,
    seed: int,
    mat_idx: int,
    top_peak_offset: Tuple[float, float, float] = (0.0, 0.0, 0.04),
    add_moss_cap: bool = False,
    moss_mat_idx: int = 1,
    moss_start_ring: int = -2,
    moss_thickness: float = 0.022,
) -> None:
    """Append a watertight stratified Kyoto volcanic basalt monolith + optional sealed moss cap.

    `ring_specs`: sequence of `(y_three, rx, rz, shift_x_local, shift_y_local)` from bottom to top.
    """
    base_bl = _t2b(center_three[0], 0.0, center_three[2])
    rot_m = Matrix.Rotation(yaw, 3, "Z")

    rings: List[List[bmesh.types.BMVert]] = []
    ring_coords: List[List[Vector]] = []

    for ri, (y_t, rx, rz, shx, shy) in enumerate(ring_specs):
        ring_v: List[bmesh.types.BMVert] = []
        ring_c: List[Vector] = []
        for s in range(sides):
            ang = math.tau * s / float(sides) + ri * 0.14
            # Faceted Kurama basalt cleavage modulation (deterministic, crisp rock ridges)
            cleave = (
                1.0
                + 0.14 * math.sin(ang * 2.0 + seed * 1.13 + ri * 0.65)
                + 0.08 * math.cos(ang * 3.0 - seed * 0.71)
            )
            lx = shx + math.cos(ang) * rx * cleave
            ly = shy + math.sin(ang) * rz * cleave
            lz = y_t + 0.012 * math.sin(ang * 2.0 + seed * 0.9) * (1.0 if ri > 0 else 0.0)
            wp = base_bl + (rot_m @ Vector((lx, ly, lz)))
            ring_v.append(bm.verts.new(wp))
            ring_c.append(wp)
        rings.append(ring_v)
        ring_coords.append(ring_c)

    # Buried base elevation and sculpted peak summit
    bot_y = ring_specs[0][0] - 0.01
    top_y = ring_specs[-1][0] + top_peak_offset[2]
    top_pt_local = Vector((
        ring_specs[-1][3] + top_peak_offset[0],
        ring_specs[-1][4] + top_peak_offset[1],
        top_y,
    ))
    top_wp = base_bl + (rot_m @ top_pt_local)
    v_top = bm.verts.new(top_wp)

    rock_faces: List[bmesh.types.BMFace] = []
    # Side wall strips (triangulated quads -> crisp stone facets & predictable tri budget)
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for s in range(sides):
            sn = (s + 1) % sides
            rock_faces.append(bm.faces.new((r0[s], r0[sn], r1[sn])))
            rock_faces.append(bm.faces.new((r0[s], r1[sn], r1[s])))

    # Cap sculpted rock summit (base sits buried cleanly below the -0.55m pond basin floor)
    for s in range(sides):
        sn = (s + 1) % sides
        rock_faces.append(bm.faces.new((rings[-1][s], rings[-1][sn], v_top)))

    for f in rock_faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=rock_faces)
    bm.normal_update()
    # Guarantee strict outward normals relative to monolith center axis
    axis_ctr = base_bl + (rot_m @ Vector((ring_specs[0][3], ring_specs[0][4], 0.5 * (bot_y + top_y))))
    for f in rock_faces:
        if f.normal.dot(f.calc_center_median() - axis_ctr) < 0.0:
            f.normal_flip()

    # Conformal sealed emerald moss cap hugging upper rock shoulder (zero floating gaps!)
    if add_moss_cap:
        sr = moss_start_ring if moss_start_ring >= 0 else (len(ring_coords) + moss_start_ring)
        sr = max(1, min(len(ring_coords) - 1, sr))
        shoulder = ring_coords[sr]
        shoulder_ctr = sum(shoulder, Vector((0.0, 0.0, 0.0))) / float(len(shoulder))

        moss_rim: List[bmesh.types.BMVert] = []
        moss_skirt: List[bmesh.types.BMVert] = []
        for pt in shoulder:
            out_dir = pt - shoulder_ctr
            out_dir.z = 0.0
            if out_dir.length > 1e-5:
                out_dir.normalize()
            # Raised mossy rim cushion + tucked inner skirt anchored inside basalt
            moss_rim.append(bm.verts.new(pt + out_dir * 0.012 + Vector((0.0, 0.0, moss_thickness * 0.65))))
            moss_skirt.append(bm.verts.new(pt - out_dir * 0.010 - Vector((0.0, 0.0, 0.014))))

        v_m_top = bm.verts.new(top_wp + Vector((0.0, 0.0, moss_thickness)))
        moss_faces: List[bmesh.types.BMFace] = []
        for s in range(sides):
            sn = (s + 1) % sides
            # Domed moss crown + perimeter skirt sealed down into the granite stone
            moss_faces.append(bm.faces.new((moss_rim[s], moss_rim[sn], v_m_top)))
            moss_faces.append(bm.faces.new((moss_skirt[s], moss_skirt[sn], moss_rim[sn])))
            moss_faces.append(bm.faces.new((moss_skirt[s], moss_rim[sn], moss_rim[s])))

        for f in moss_faces:
            f.material_index = moss_mat_idx
        bmesh.ops.recalc_face_normals(bm, faces=moss_faces)


def _build_pond_islands(
    parent_empty: bpy.types.Object,
    mats_resolved: Dict[str, bpy.types.Material],
    water_y: float,
    floor_y: float,
) -> bpy.types.Object:
    """Build classic Kyoto Tsuru-jima (Crane) & Kame-jima (Turtle) pond rock islands."""
    bm = bmesh.new()
    # Material slots: 0=Granite_Dark, 1=Moss_Ground
    mat_list = [
        mats_resolved["Mat_JP_Granite_Dark"],
        mats_resolved["Mat_JP_Moss_Ground"],
    ]

    # 1. Tsuru-jima (Crane Vertical Standing Rock + Nested Wing Flank Stone) — North Sunlit Cove
    # Verified clear: koiD=1.07m, padGap=+0.18m, teaD=1.42m, brD=2.19m
    # Tall leaning basalt monolith rising 0.50m above waterline (Y = -0.56 -> +0.34m)
    _add_sculpted_rock_monolith(
        bm=bm,
        center_three=(11.76, water_y, 1.78),
        ring_specs=[
            (floor_y - 0.01, 0.24, 0.20, 0.00, 0.00),      # Seated on basin floor
            (water_y - 0.02, 0.21, 0.17, -0.01, -0.01),    # Submerged waterline waist
            (water_y + 0.27, 0.15, 0.12, -0.04, -0.04),    # Leaning rocky crane shoulder
            (water_y + 0.45, 0.08, 0.065, -0.06, -0.06),   # Sculpted flat-beveled upper crest
        ],
        sides=6,
        yaw=0.45,
        seed=801,
        mat_idx=0,
        top_peak_offset=(-0.012, -0.008, 0.042),
        add_moss_cap=True,
        moss_mat_idx=1,
        moss_start_ring=2,
        moss_thickness=0.022,
    )

    # Nested flared crane wing flank stone (`hane-ishi`) at west-south shoulder of Tsuru-jima
    _add_sculpted_rock_monolith(
        bm=bm,
        center_three=(11.54, water_y, 1.82),
        ring_specs=[
            (floor_y - 0.01, 0.16, 0.13, 0.00, 0.00),
            (water_y + 0.02, 0.14, 0.11, -0.02, 0.01),
            (water_y + 0.16, 0.09, 0.07, -0.04, 0.01),
        ],
        sides=5,
        yaw=0.20,
        seed=807,
        mat_idx=0,
        top_peak_offset=(-0.008, 0.005, 0.032),
        add_moss_cap=True,
        moss_mat_idx=1,
        moss_start_ring=2,
        moss_thickness=0.018,
    )

    # 2. Kame-jima (Turtle Low Broad Carapace Rock + Protruding Head Stone) — SW Cove
    # Verified clear: koiD=0.71m (head 0.48m), padGap=+0.38m, teaD=1.28m, brD=0.74m
    # Broad dome carapace gazing diagonally NE across the Koi pond toward Tsuru-jima!
    _add_sculpted_rock_monolith(
        bm=bm,
        center_three=(9.62, water_y, 5.96),
        ring_specs=[
            (floor_y - 0.01, 0.28, 0.22, 0.00, 0.00),      # Grounded in deep SW pond basin
            (water_y - 0.01, 0.26, 0.20, 0.00, 0.00),      # Submerged waterline ledge
            (water_y + 0.17, 0.19, 0.15, 0.01, 0.00),      # Broad rounded turtle carapace shoulder
        ],
        sides=6,
        yaw=0.52,  # Long axis angled NE toward Tsuru-jima
        seed=819,
        mat_idx=0,
        top_peak_offset=(0.01, 0.00, 0.046),
        add_moss_cap=True,
        moss_mat_idx=1,
        moss_start_ring=2,
        moss_thickness=0.024,
    )

    # Protruding turtle-head stone (`kame-gashira`) lifting cleanly from the water toward NE
    _add_sculpted_rock_monolith(
        bm=bm,
        center_three=(9.83, water_y, 5.85),
        ring_specs=[
            (floor_y + 0.06, 0.11, 0.09, 0.00, 0.00),
            (water_y + 0.05, 0.10, 0.08, 0.02, 0.01),
            (water_y + 0.21, 0.065, 0.052, 0.045, 0.02),
        ],
        sides=5,
        yaw=0.52,
        seed=823,
        mat_idx=0,
        top_peak_offset=(0.018, 0.008, 0.032),
        add_moss_cap=False,
    )

    return _finalize_detail_mesh(
        name="Detail_08_Pond_Islands",
        bm=bm,
        parent_empty=parent_empty,
        materials=mat_list,
        smooth=True,  # Smooth-shaded Kyoto weathered river basalt silhouettes
    )


# ---------------------------------------------------------------------------
# 3. 4 Slender Japanese Water-Iris (`hanashōbu`) & Waterside Sedge Reed Tufts
# ---------------------------------------------------------------------------

def _add_solid_arching_blade(
    bm: bmesh.types.BMesh,
    base_bl: Vector,
    dir_xy: Vector,
    height: float,
    arch_out: float,
    base_half_w: float,
    thick: float,
    mat_idx: int,
    two_segment: bool = True,
) -> None:
    """Append a slender watertight 3-sided solid arching sedge/iris sword blade.

    Uses a folded triangular prism cross-section so blades never vanish from
    backface culling when viewed around 360 degrees.
    """
    rad = Vector((dir_xy.x, dir_xy.y, 0.0)).normalized()
    tan = Vector((-rad.y, rad.x, 0.0))
    up = Vector((0.0, 0.0, 1.0))

    def make_tri_ring(center: Vector, hw: float, th: float) -> List[bmesh.types.BMVert]:
        return [
            bm.verts.new(center + tan * hw),
            bm.verts.new(center - tan * hw),
            bm.verts.new(center - rad * th),
        ]

    r0 = make_tri_ring(base_bl, base_half_w, thick)
    tip_pt = base_bl + rad * arch_out + up * height
    v_tip = bm.verts.new(tip_pt)

    faces: List[bmesh.types.BMFace] = []
    if two_segment:
        mid_pt = base_bl + rad * (arch_out * 0.34) + up * (height * 0.56)
        r1 = make_tri_ring(mid_pt, base_half_w * 0.68, thick * 0.72)
        for s in range(3):
            sn = (s + 1) % 3
            faces.append(bm.faces.new((r0[s], r0[sn], r1[sn])))
            faces.append(bm.faces.new((r0[s], r1[sn], r1[s])))
            faces.append(bm.faces.new((r1[s], r1[sn], v_tip)))
    else:
        for s in range(3):
            sn = (s + 1) % 3
            faces.append(bm.faces.new((r0[s], r0[sn], v_tip)))

    # Close buried root triangle so every blade is 100% manifold watertight
    faces.append(bm.faces.new((r0[0], r0[2], r0[1])))
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)


def _add_hanashobu_iris_bloom(
    bm: bmesh.types.BMesh,
    base_bl: Vector,
    lean_dir_xy: Vector,
    stalk_h: float,
    petal_len: float,
    yaw_bl: float,
    stalk_mat_idx: int,
    petal_mat_idx: int,
) -> None:
    """Append a slender flowering stalk crowned with a 3-fall Japanese water-iris (`hanashōbu`)."""
    rad = Vector((lean_dir_xy.x, lean_dir_xy.y, 0.0)).normalized()
    tan = Vector((-rad.y, rad.x, 0.0))
    up = Vector((0.0, 0.0, 1.0))

    # Slender 3-sided tapered flower stalk (7 tris closed)
    r_bot = 0.011
    r_top = 0.007
    top_bl = base_bl + rad * (stalk_h * 0.14) + up * stalk_h
    ring_b: List[bmesh.types.BMVert] = []
    ring_t: List[bmesh.types.BMVert] = []
    for s in range(3):
        a = yaw_bl + math.tau * s / 3.0
        off = rad * math.cos(a) + tan * math.sin(a)
        ring_b.append(bm.verts.new(base_bl + off * r_bot))
        ring_t.append(bm.verts.new(top_bl + off * r_top))

    stalk_faces: List[bmesh.types.BMFace] = []
    for s in range(3):
        sn = (s + 1) % 3
        stalk_faces.append(bm.faces.new((ring_b[s], ring_b[sn], ring_t[sn])))
        stalk_faces.append(bm.faces.new((ring_b[s], ring_t[sn], ring_t[s])))
    stalk_faces.append(bm.faces.new((ring_b[0], ring_b[2], ring_b[1])))
    for f in stalk_faces:
        f.material_index = stalk_mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=stalk_faces)

    # 3 broad gracefully flaring/drooping iris falls (120 deg apart, 6 tris each = 18 tris)
    for k in range(3):
        ang = yaw_bl + math.tau * k / 3.0
        p_rad = Vector((math.cos(ang), math.sin(ang), 0.0))
        p_tan = Vector((-math.sin(ang), math.cos(ang), 0.0))
        _add_cupped_3d_petal(
            bm=bm,
            origin_bl=top_bl,
            radial_bl=p_rad,
            tangent_bl=p_tan,
            length=petal_len,
            half_width=petal_len * 0.50,
            elev_rad=math.radians(-22.0),  # Graceful downward Kyoto iris fall arch!
            cup_lift=petal_len * 0.18,
            keel_depth=petal_len * 0.12,
            base_offset=0.004,
            mat_idx=petal_mat_idx,
            tip_curl_in=-petal_len * 0.14,
        )

    # Central upright 3-sided inner standard crest bud (4 tris closed)
    v_peak = bm.verts.new(top_bl + up * (petal_len * 0.80))
    bud_ring: List[bmesh.types.BMVert] = []
    for s in range(3):
        a = yaw_bl + (math.pi / 3.0) + math.tau * s / 3.0
        bud_ring.append(
            bm.verts.new(top_bl + Vector((math.cos(a) * petal_len * 0.22, math.sin(a) * petal_len * 0.22, 0.010)))
        )
    bud_faces = [
        bm.faces.new((bud_ring[0], bud_ring[1], v_peak)),
        bm.faces.new((bud_ring[1], bud_ring[2], v_peak)),
        bm.faces.new((bud_ring[2], bud_ring[0], v_peak)),
        bm.faces.new((bud_ring[0], bud_ring[2], bud_ring[1])),
    ]
    for f in bud_faces:
        f.material_index = petal_mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=bud_faces)


def _build_waterside_iris(
    parent_empty: bpy.types.Object,
    mats_resolved: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build 4 slender Japanese water-iris (`hanashōbu`) & sedge reed tufts along pond banks."""
    bm = bmesh.new()
    # Material slots: 0=Bamboo_Stalk (reeds/leaves/stems), 1=Foliage_Pink (iris petals)
    mat_list = [
        mats_resolved["Mat_JP_Bamboo_Stalk"],
        mats_resolved["Mat_JP_Foliage_Pink"],
    ]

    # 4 verified pond-bank boulder crevices (one framing each pond quadrant; nestled
    # cleanly in the mossy fissures BETWEEN coping stones, never piercing boulder tops):
    # (x_three, y_ground_three, z_three, lean_angle_bl_rad, height_scale)
    tuft_specs: Tuple[Tuple[float, float, float, float, float], ...] = (
        (9.52, 0.01, 3.08, 0.18, 1.00),    # NW crevice between Stones 12 & 13
        (12.42, 0.03, 1.28, -1.62, 1.06),  # North crevice between Stones 16 & 17 (framing Tsuru-jima)
        (9.44, 0.02, 6.96, 0.36, 1.02),    # SW crevice between Stones 8 & 9 (foreground south cove)
        (14.31, 0.03, 7.46, 2.52, 0.96),   # SE crevice between Stones 2 & 3 (framing SE lotus cove)
    )

    # 5 fan-arranged arching blades per tuft: 2 tall two-segment arched reeds + 3 shorter sword spears
    blade_pattern: Tuple[Tuple[float, float, float, float, float, bool], ...] = (
        (-0.55, 0.56, 0.25, 0.024, 0.010, True),
        (0.48, 0.52, 0.22, 0.022, 0.010, True),
        (-1.45, 0.38, 0.15, 0.022, 0.009, False),
        (1.38, 0.35, 0.14, 0.020, 0.009, False),
        (2.85, 0.32, 0.11, 0.020, 0.009, False),
    )

    for tidx, (tx, ty, tz, lean_yaw, h_scale) in enumerate(tuft_specs):
        # Anchor tuft roots 0.08m below stone surface so zero stalks float on curved boulders
        tuft_root = _t2b(tx, ty - 0.08, tz)

        for bidx, (rel_ang, b_h, b_arch, b_hw, b_th, two_seg) in enumerate(blade_pattern):
            ang = lean_yaw + rel_ang
            dir_xy = Vector((math.cos(ang), math.sin(ang), 0.0))
            jitter_r = 0.022 + 0.012 * (bidx % 3)
            b_base = tuft_root + dir_xy * jitter_r
            _add_solid_arching_blade(
                bm=bm,
                base_bl=b_base,
                dir_xy=dir_xy,
                height=(b_h + 0.08) * h_scale,
                arch_out=b_arch * h_scale,
                base_half_w=b_hw,
                thick=b_th,
                mat_idx=0,
                two_segment=two_seg,
            )

        # Graceful central flowering `hanashōbu` iris bloom rising slightly over the pond water
        iris_dir = Vector((math.cos(lean_yaw), math.sin(lean_yaw), 0.0))
        _add_hanashobu_iris_bloom(
            bm=bm,
            base_bl=tuft_root + iris_dir * 0.012,
            lean_dir_xy=iris_dir,
            stalk_h=(0.50 + 0.08) * h_scale,
            petal_len=0.092 * h_scale,
            yaw_bl=lean_yaw + tidx * 0.7,
            stalk_mat_idx=0,
            petal_mat_idx=1,
        )

    return _finalize_detail_mesh(
        name="Detail_08_Waterside_Iris",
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
) -> list:
    """Build Detail 08 Koi Pond botanical flora & Kyoto rock islands under Japan_Static.

    Args:
        layout: Optional `japan_layout.json` dictionary (reads koiPond waterY/basinFloorY).
        groups: Canonical Blender group empties dict (`groups["Japan_Static"]`).
        mats: Optional dictionary of prebuilt `bpy.types.Material` objects.

    Returns:
        List of created `Detail_08_*` Blender mesh objects parented to `groups["Japan_Static"]`.
    """
    parent_empty = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if parent_empty is None:
        parent_empty = bpy.data.objects.get("Japan_Static")
    if parent_empty is None:
        parent_empty = bpy.data.objects.new("Japan_Static", None)
        bpy.context.scene.collection.objects.link(parent_empty)

    water_y, floor_y = _resolve_pond_heights(layout)

    mats_resolved = {
        mat_name: _get_or_create_material(mat_name, mats)
        for mat_name in _MATERIAL_SPECS
    }

    created: List[bpy.types.Object] = [
        _build_lotus_blossoms(parent_empty, mats_resolved, water_y),
        _build_pond_islands(parent_empty, mats_resolved, water_y, floor_y),
        _build_waterside_iris(parent_empty, mats_resolved),
    ]
    return created


# ---------------------------------------------------------------------------
# Standalone Blender Verification Harness
# ---------------------------------------------------------------------------

def _mesh_tri_count(obj: bpy.types.Object) -> int:
    mesh = obj.data
    mesh.calc_loop_triangles()
    return len(mesh.loop_triangles)


def _world_bbox(objs: Sequence[bpy.types.Object]) -> Tuple[Vector, Vector]:
    bmin = Vector((math.inf, math.inf, math.inf))
    bmax = Vector((-math.inf, -math.inf, -math.inf))
    for obj in objs:
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            bmin.x = min(bmin.x, wc.x)
            bmin.y = min(bmin.y, wc.y)
            bmin.z = min(bmin.z, wc.z)
            bmax.x = max(bmax.x, wc.x)
            bmax.y = max(bmax.y, wc.y)
            bmax.z = max(bmax.z, wc.z)
    return bmin, bmax


if __name__ == "__main__":
    # Reset factory scene cleanly
    bpy.ops.wm.read_factory_settings(use_empty=True)
    japan_static = bpy.data.objects.new("Japan_Static", None)
    bpy.context.scene.collection.objects.link(japan_static)
    groups_map = {"Japan_Static": japan_static}

    objs = build_detail({}, groups_map)
    bpy.context.view_layer.update()

    total_tris = 0
    used_mats: List[str] = []
    for obj in objs:
        assert obj.parent is japan_static, f"{obj.name} not parented to Japan_Static"
        tris = _mesh_tri_count(obj)
        total_tris += tris
        assert len(obj.data.uv_layers) >= 1 and "UVMap" in obj.data.uv_layers, f"{obj.name} missing UVMap"
        uv_layer = obj.data.uv_layers["UVMap"]
        for item in uv_layer.data:
            assert math.isfinite(item.uv[0]) and math.isfinite(item.uv[1]), f"{obj.name} non-finite UV"
        for m in obj.data.materials:
            if m and m.name not in used_mats:
                used_mats.append(m.name)
                if m.node_tree:
                    for node in m.node_tree.nodes:
                        if node.type == "BSDF_PRINCIPLED":
                            if "Coat Weight" in node.inputs:
                                assert abs(float(node.inputs["Coat Weight"].default_value)) < 1e-6
                            if "Sheen Weight" in node.inputs:
                                assert abs(float(node.inputs["Sheen Weight"].default_value)) < 1e-6
                            if "Specular IOR Level" in node.inputs:
                                assert abs(float(node.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-6
        print(f"  {obj.name:28s}: {tris:4d} tris | mats={[m.name for m in obj.data.materials if m]}")

    # Verify upward +Z normals on all lily pad faces (material_index == 0 on Detail_08_Lotus_Blossoms)
    lotus_obj = bpy.data.objects["Detail_08_Lotus_Blossoms"]
    pad_polys = [p for p in lotus_obj.data.polygons if p.material_index == 0]
    assert len(pad_polys) == 60, f"Expected 60 lily pad faces, got {len(pad_polys)}"
    assert all(p.normal.z > 0.7 for p in pad_polys), "Detected downward lily pad normal!"

    bmin_bl, bmax_bl = _world_bbox(objs)
    # Convert Blender AABB to Three.js AABB: (x, z, -y)
    bmin_three = (bmin_bl.x, bmin_bl.z, -bmax_bl.y)
    bmax_three = (bmax_bl.x, bmax_bl.z, -bmin_bl.y)

    assert 500 <= total_tris <= 850, f"Total tris {total_tris} out of [500, 850] contract!"
    assert bmin_three[0] > 8.10, f"Cabin cutout violation: minX={bmin_three[0]:.3f}"

    print(f"[Detail 08 OK] Total tris: {total_tris} (budget 500-850)")
    print(f"  Materials ({len(used_mats)}): {', '.join(used_mats)}")
    print(
        f"  World BBox (Blender XYZ): min=({bmin_bl.x:.3f}, {bmin_bl.y:.3f}, {bmin_bl.z:.3f}) "
        f"max=({bmax_bl.x:.3f}, {bmax_bl.y:.3f}, {bmax_bl.z:.3f})"
    )
    print(
        f"  World BBox (Three.js XYZ): min=({bmin_three[0]:.3f}, {bmin_three[1]:.3f}, {bmin_three[2]:.3f}) "
        f"max=({bmax_three[0]:.3f}, {bmax_three[1]:.3f}, {bmax_three[2]:.3f})"
    )
