"""Blender 5.3 Micro-Detail Builder: Living Room NW Vinyl & Audiophile Corner (`CD_04`).

Adds 5 bespoke audiophile micro-details around `Living_Vinyl_Console` and
`Prop_Vinyl_Player` under `groups["Cabin_Static"]` without altering or
obstructing `Prop_Vinyl_Player`, `Prop_Vinyl_Platter`, `Prop_Vinyl_Tonearm`
(-22 deg groove swing), `Living_Speaker_West/East`, or `Win_West_Vinyl_Bay`:

  1. Spare headshell / cartridge display box & anti-skate counterweight stand
     beside turntable plinth (`Y = 1.060`)
  2. Machined brass record weight resting on a saddle-leather coaster beside
     turntable (`Y = 1.060`)
  3. Slatted walnut floor LP crate divider holding angled 12" LP sleeves &
     protruding vinyl LP beside console (`Y = 0.280`)
  4. Anti-static carbon-fiber & brushed-aluminum vinyl brush resting on
     console top (`Y = 1.060`)
  5. Compact brushed-aluminum & blackened-steel hi-fi tube preamp with
     machined brass rotary knobs, toggle switches & twin tubes (`Y = 1.060`)

Coordinate convention:
    Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front].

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
from mathutils import Euler, Matrix, Vector

MODULE_NAME = "cd_04_vinyl_audiophile"
TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

# Canonical fallback coordinates matching `cabin_layout.json` and `sculpt_living.py`
_DEFAULT_GROUND_Y = 0.280
_DEFAULT_CONSOLE_MIN = (-3.650, 0.280, -2.920)
_DEFAULT_CONSOLE_MAX = (-2.450, 1.060, -2.420)

# Fallback PBR specs (strictly Principled BSDF, Coat=0.0, Sheen=0.0, Specular IOR=0.5)
_MATERIAL_SPECS: dict[str, tuple[str, str, float, float]] = {
    "brass": ("Mat_Int_Brass_Brushed", "#c99b56", 0.28, 0.92),
    "steel_black": ("Mat_Int_Steel_Blackened", "#1b1d22", 0.34, 0.86),
    "aluminum_anodized": ("Mat_Int_Aluminum_Anodized", "#363b44", 0.30, 0.84),
    "walnut_deep": ("Mat_Int_Walnut_Deep", "#432a19", 0.42, 0.00),
    "vinyl_black": ("Mat_Int_Vinyl_Black", "#0d0e11", 0.18, 0.04),
    "vinyl_label": ("Mat_Int_Vinyl_Label", "#b66832", 0.52, 0.00),
    "book_cream": ("Mat_Int_Book_Cream", "#cfc6b8", 0.74, 0.00),
    "book_terracotta": ("Mat_Int_Book_Terracotta", "#7e452e", 0.72, 0.00),
    "copper_speaker": ("Mat_Int_Copper_Speaker", "#b86f43", 0.24, 0.88),
    "saddle_leather": ("Mat_Int_Saddle_Leather", "#6b3f24", 0.36, 0.00),
}


def three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def blender_to_three(vec: Vector) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(vec.x), float(vec.z), -float(vec.y))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        1.0,
    )


def _create_fallback_pbr(
    mat_name: str,
    hex_color: str,
    roughness: float,
    metallic: float,
) -> bpy.types.Material:
    """Create a lightweight standalone Principled BSDF material with zero Coat/Sheen."""
    mat = bpy.data.materials.new(name=mat_name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    rgba = _hex_to_linear_rgba(hex_color)
    for sock_name, val in (
        ("Base Color", rgba),
        ("Metallic", float(metallic)),
        ("Roughness", float(roughness)),
        ("Coat Weight", 0.0),
        ("Sheen Weight", 0.0),
        ("Specular IOR Level", 0.5),
    ):
        sock = bsdf.inputs.get(sock_name)
        if sock is not None:
            sock.default_value = val
    mat.diffuse_color = rgba
    return mat


def _resolve_materials(
    passed_mats: dict[str, bpy.types.Material] | None,
) -> dict[str, bpy.types.Material]:
    """Reuse existing lightweight scene materials first, else create calibrated standalones."""
    src = passed_mats if isinstance(passed_mats, dict) else {}
    resolved: dict[str, bpy.types.Material] = {}
    for key, (mat_name, hex_col, rough, metal) in _MATERIAL_SPECS.items():
        mat = src.get(mat_name) or src.get(key) or bpy.data.materials.get(mat_name)
        if mat is None:
            mat = _create_fallback_pbr(mat_name, hex_col, rough, metal)
        resolved[key] = mat
    return resolved


def _resolve_console_anchor(layout: dict[str, Any] | None) -> tuple[float, float, float, float]:
    """Extract (ground_y, console_top_y, console_cx, console_cz) from layout with fallbacks."""
    ground_y = _DEFAULT_GROUND_Y
    cmin = _DEFAULT_CONSOLE_MIN
    cmax = _DEFAULT_CONSOLE_MAX

    if isinstance(layout, dict):
        arch = layout.get("architecture", {})
        if isinstance(arch, dict):
            if "groundFloorY" in arch:
                ground_y = float(arch["groundFloorY"])
            for fp in arch.get("furnitureFootprints", []):
                if isinstance(fp, dict) and fp.get("id") == "Furn_Living_VinylConsole":
                    mn = fp.get("min")
                    mx = fp.get("max")
                    if isinstance(mn, (list, tuple)) and isinstance(mx, (list, tuple)):
                        cmin = (float(mn[0]), float(mn[1]), float(mn[2]))
                        cmax = (float(mx[0]), float(mx[1]), float(mx[2]))
                    break

    console_top_y = cmax[1]
    console_cx = 0.5 * (cmin[0] + cmax[0])
    console_cz = 0.5 * (cmin[2] + cmax[2])
    return ground_y, console_top_y, console_cx, console_cz


def _apply_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Assign deterministic meter-scale triplanar box projection UVs named 'UVMap'."""
    uv_layer = mesh.uv_layers.get("UVMap") or mesh.uv_layers.new(name="UVMap")
    uv_data = uv_layer.data
    verts = mesh.vertices
    for poly in mesh.polygons:
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for loop_idx in poly.loop_indices:
            v = verts[mesh.loops[loop_idx].vertex_index].co
            if nz >= nx and nz >= ny:
                uv_data[loop_idx].uv = (v.x * scale, v.y * scale)
            elif nx >= ny:
                uv_data[loop_idx].uv = (v.y * scale, v.z * scale)
            else:
                uv_data[loop_idx].uv = (v.x * scale, v.z * scale)


def _bmesh_to_object(
    bm: bmesh.types.BMesh,
    name: str,
    materials: list[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    uv_scale: float = 1.0,
) -> bpy.types.Object:
    """Finalize BMesh with outward normals, UVMap, materials, and link under parent."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)
    _apply_box_uv(mesh, scale=uv_scale)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


def _combine_rot(outer_z: float, inner_x: float) -> tuple[float, float, float]:
    """Compose outer Z rotation after inner X tilt into XYZ Euler angles."""
    mat = Euler((0.0, 0.0, outer_z), "XYZ").to_matrix() @ Euler((inner_x, 0.0, 0.0), "XYZ").to_matrix()
    return tuple(mat.to_euler("XYZ"))


def _bm_add_box(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    center: tuple[float, float, float],
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    smooth: bool = False,
) -> list[bmesh.types.BMFace]:
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    sx, sy, sz = size
    for v in ret["verts"]:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    new_faces = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    verts = list({v for f in new_faces for v in f.verts})
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=verts)
    for f in new_faces:
        f.material_index = mat_idx
        f.smooth = smooth
    return new_faces


def _bm_add_cylinder(
    bm: bmesh.types.BMesh,
    r_bot: float,
    r_top: float,
    depth: float,
    center: tuple[float, float, float],
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    segments: int = 8,
    mat_idx: int = 0,
    smooth_sides: bool = True,
) -> list[bmesh.types.BMFace]:
    prev_faces = set(bm.faces)
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=r_bot,
        radius2=r_top,
        depth=depth,
    )
    new_faces = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    verts = list({v for f in new_faces for v in f.verts})
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=verts)
    for f in new_faces:
        f.material_index = mat_idx
        f.smooth = smooth_sides and abs(f.normal.z) < 0.85
    return new_faces


def _bm_add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz_mat: Sequence[tuple[float, float, int]],
    center: tuple[float, float, float],
    *,
    segments: int = 8,
    smooth_sides: bool = True,
) -> list[bmesh.types.BMFace]:
    """Revolve a `(radius, z_local, band_mat_idx)` profile around local +Z."""
    prev_faces = set(bm.faces)
    rings: list[list[bmesh.types.BMVert]] = []
    for r, pz, _ in profile_rz_mat:
        row: list[bmesh.types.BMVert] = []
        for si in range(segments):
            ang = (2.0 * math.pi * si) / segments
            row.append(bm.verts.new((math.cos(ang) * r, math.sin(ang) * r, pz)))
        rings.append(row)

    for ri in range(len(profile_rz_mat) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        band_mat = profile_rz_mat[ri][2]
        for si in range(segments):
            sj = (si + 1) % segments
            f = bm.faces.new((r0[si], r0[sj], r1[sj], r1[si]))
            f.material_index = band_mat
            f.smooth = smooth_sides

    # Flat watertight bottom and top caps
    fb = bm.faces.new(list(reversed(rings[0])))
    fb.material_index = profile_rz_mat[0][2]
    fb.smooth = False
    ft = bm.faces.new(rings[-1])
    ft.material_index = profile_rz_mat[-1][2]
    ft.smooth = False

    new_faces = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    verts = list({v for f in new_faces for v in f.verts})
    bmesh.ops.transform(bm, matrix=Matrix.Translation(Vector(center)), verts=verts)
    return new_faces


def _build_console_audiophile_gear(
    console_top_y: float,
    console_cx: float,
    console_cz: float,
    static_grp: bpy.types.Object,
    mats_map: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build 4 console-top audiophile items (`CD_04_Console_Audiophile_Gear`) flush on `console_top_y`:
      - Anti-static carbon-fiber vinyl brush (front-west strip)
      - Machined brass record weight on saddle-leather coaster (front-west beside plinth)
      - Spare cartridge/headshell walnut display box & anti-skate counterweight stand (front-east beside plinth)
      - Compact brushed-aluminum/blackened-steel twin-tube hi-fi preamp w/ rotary brass knobs & toggles (front-east)
    """
    bm = bmesh.new()
    mats = [
        mats_map["steel_black"],       # 0
        mats_map["aluminum_anodized"], # 1
        mats_map["brass"],             # 2
        mats_map["copper_speaker"],    # 3
        mats_map["walnut_deep"],       # 4
        mats_map["saddle_leather"],    # 5
        mats_map["vinyl_black"],       # 6
    ]

    # Reference offsets relative to canonical console center (-3.050, -2.670)
    ox = console_cx + 3.050
    oz = console_cz + 2.670

    # --- 1. Anti-Static Carbon-Fiber Vinyl Brush (front-west, flush at Y=console_top_y) ---
    bx, bz = -3.505 + ox, -2.476 + oz
    b_yaw = math.radians(6.0)
    # Bristle bed (Y: top .. +0.011)
    _bm_add_box(bm, (0.104, 0.017, 0.011), tuple(three_to_blender((bx, console_top_y + 0.0055, bz))), rot=(0.0, 0.0, b_yaw), mat_idx=6)
    # Anodized aluminum U-grip shell (Y: +0.011 .. +0.023)
    _bm_add_box(bm, (0.108, 0.021, 0.012), tuple(three_to_blender((bx, console_top_y + 0.0170, bz))), rot=(0.0, 0.0, b_yaw), mat_idx=1)
    # Brass top grounding spine bar (Y: +0.023 .. +0.028)
    _bm_add_box(bm, (0.098, 0.011, 0.005), tuple(three_to_blender((bx, console_top_y + 0.0255, bz))), rot=(0.0, 0.0, b_yaw), mat_idx=2)

    # --- 2. Machined Brass Record Weight on Saddle-Leather Coaster (beside plinth left-front) ---
    wx, wz = -3.320 + ox, -2.476 + oz
    coaster_h = 0.004
    _bm_add_cylinder(
        bm, 0.035, 0.035, coaster_h,
        tuple(three_to_blender((wx, console_top_y + coaster_h * 0.5, wz))),
        segments=10, mat_idx=5, smooth_sides=True,
    )
    weight_prof = [
        (0.0270, 0.000, 2),
        (0.0280, 0.014, 0),  # dark grip waist collar
        (0.0155, 0.021, 2),
        (0.0140, 0.036, 2),
    ]
    _bm_add_lathe(
        bm, weight_prof,
        tuple(three_to_blender((wx, console_top_y + coaster_h, wz))),
        segments=8, smooth_sides=True,
    )

    # --- 3. Cartridge / Headshell Display Box + Anti-Skate Calibration Post (beside plinth right) ---
    # 3a. Anti-skate counterweight stand at (-2.754, -2.558) -> >= 2.3cm clear of plinth (-2.790) & >= 4.5cm clear of easel (-2.616)
    ax, az = -2.754 + ox, -2.558 + oz
    base_h = 0.006
    _bm_add_cylinder(
        bm, 0.013, 0.012, base_h,
        tuple(three_to_blender((ax, console_top_y + base_h * 0.5, az))),
        segments=6, mat_idx=0, smooth_sides=True,
    )
    post_h = 0.036
    _bm_add_box(
        bm, (0.004, 0.004, post_h),
        tuple(three_to_blender((ax, console_top_y + base_h + post_h * 0.5, az))),
        mat_idx=2,
    )
    # Horizontal notched outrigger filament arm extending toward +X/+Z
    _bm_add_box(
        bm, (0.018, 0.003, 0.003),
        tuple(three_to_blender((ax + 0.009, console_top_y + base_h + post_h - 0.002, az))),
        mat_idx=2,
    )
    # Suspended brass anti-skate counterweight barrel seated directly on arm tip
    _bm_add_box(
        bm, (0.0085, 0.0085, 0.012),
        tuple(three_to_blender((ax + 0.016, console_top_y + base_h + post_h - 0.008, az))),
        mat_idx=2,
    )

    # 3b. Hinged Walnut Cartridge / Headshell Box at (-2.695, -2.488)
    cx, cz = -2.695 + ox, -2.488 + oz
    c_yaw = math.radians(-8.0)
    box_h = 0.014
    _bm_add_box(
        bm, (0.068, 0.046, box_h),
        tuple(three_to_blender((cx, console_top_y + box_h * 0.5, cz))),
        rot=(0.0, 0.0, c_yaw), mat_idx=4,
    )
    # Saddle-leather inner insert pad
    pad_h = 0.003
    _bm_add_box(
        bm, (0.058, 0.036, pad_h),
        tuple(three_to_blender((cx, console_top_y + box_h + pad_h * 0.5, cz))),
        rot=(0.0, 0.0, c_yaw), mat_idx=5,
    )
    # Spare anodized headshell sled + brass Moving-Coil cartridge resting inside tray
    tray_top = console_top_y + box_h + pad_h
    _bm_add_box(
        bm, (0.034, 0.012, 0.004),
        tuple(three_to_blender((cx - 0.006, tray_top + 0.002, cz + 0.002))),
        rot=(0.0, 0.0, c_yaw + math.radians(4.0)), mat_idx=1,
    )
    _bm_add_box(
        bm, (0.016, 0.012, 0.009),
        tuple(three_to_blender((cx + 0.014, tray_top + 0.0045, cz + 0.001))),
        rot=(0.0, 0.0, c_yaw + math.radians(4.0)), mat_idx=2,
    )
    # Open hinged walnut lid pivoted cleanly along rear box top edge (+66 deg upright reveal)
    lid_tilt = math.radians(-66.0)
    lid_d = 0.046
    lid_t = 0.004
    hinge_local = Vector((0.0, lid_d * 0.5, 0.0))
    lid_center_local = Vector((0.0, -lid_d * 0.5, lid_t * 0.5))
    rot_m = Euler((0.0, 0.0, c_yaw), "XYZ").to_matrix() @ Euler((lid_tilt, 0.0, 0.0), "XYZ").to_matrix()
    lid_pos = three_to_blender((cx, console_top_y + box_h, cz)) + Euler((0.0, 0.0, c_yaw), "XYZ").to_matrix() @ hinge_local + rot_m @ lid_center_local
    _bm_add_box(bm, (0.068, lid_d, lid_t), tuple(lid_pos), rot=(lid_tilt, 0.0, c_yaw), mat_idx=4)

    # --- 4. Compact Twin-Tube Hi-Fi Phono Preamp (front-east corner, flush at Y=console_top_y) ---
    px, pz = -2.570 + ox, -2.502 + oz
    pw, pd, ph = 0.144, 0.100, 0.028
    _bm_add_box(
        bm, (pw, pd, ph),
        tuple(three_to_blender((px, console_top_y + ph * 0.5, pz))),
        mat_idx=0,
    )
    # Brushed anodized aluminum front faceplate
    face_t = 0.004
    face_z = pz + pd * 0.5 + face_t * 0.5
    _bm_add_box(
        bm, (pw + 0.002, face_t, ph + 0.002),
        tuple(three_to_blender((px, console_top_y + (ph + 0.002) * 0.5, face_z))),
        mat_idx=1,
    )
    # Two machined brass rotary knobs (Volume & Input Load) on front faceplate
    knob_y = console_top_y + 0.015
    knob_rot = (math.radians(90.0), 0.0, 0.0)
    for dx, kr in ((-0.044, 0.0095), (0.044, 0.0075)):
        _bm_add_cylinder(
            bm, kr, kr * 0.94, 0.010,
            tuple(three_to_blender((px + dx, knob_y, face_z + face_t * 0.5 + 0.005))),
            rot=knob_rot, segments=8, mat_idx=2, smooth_sides=True,
        )
    # Two tactile brass toggle switches tilted forward between knobs
    for dx in (-0.012, 0.012):
        _bm_add_box(
            bm, (0.0032, 0.010, 0.0032),
            tuple(three_to_blender((px + dx, knob_y, face_z + face_t * 0.5 + 0.004))),
            rot=(math.radians(20.0), 0.0, 0.0), mat_idx=2,
        )
    # Twin miniature vacuum tubes rising from top deck (brass socket collar + copper/amber glass dome)
    tube_prof = [
        (0.0108, 0.000, 2),
        (0.0092, 0.006, 3),
        (0.0086, 0.021, 3),
        (0.0042, 0.026, 3),
    ]
    for dx in (-0.028, 0.028):
        _bm_add_lathe(
            bm, tube_prof,
            tuple(three_to_blender((px + dx, console_top_y + ph, pz - 0.006))),
            segments=8, smooth_sides=True,
        )

    return _bmesh_to_object(bm, "CD_04_Console_Audiophile_Gear", mats, static_grp, uv_scale=1.0)


def _build_vinyl_floor_crate(
    ground_y: float,
    console_cx: float,
    console_cz: float,
    static_grp: bpy.types.Object,
    mats_map: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build floor-standing walnut LP crate divider holding angled 12" LP sleeves (`CD_04_Vinyl_Floor_Crate`).

    Grounded cleanly at `Y = ground_y` (`0.280`) in the NW corner beside `Living_Vinyl_Console`
    and >= 28cm clear in front of `Living_Speaker_West`.
    """
    bm = bmesh.new()
    mats = [
        mats_map["walnut_deep"],     # 0
        mats_map["brass"],           # 1
        mats_map["book_cream"],      # 2
        mats_map["book_terracotta"], # 3
        mats_map["vinyl_label"],     # 4
        mats_map["vinyl_black"],     # 5
    ]

    ox = console_cx + 3.050
    oz = console_cz + 2.670

    # Positioned cleanly at (-3.820, 0.280, -2.140), angled +15 deg toward living area
    # (+60mm east offset clears CD_15 West-window HVAC floor diffuser X[-4.096..-4.024]!)
    crate_x, crate_z = -3.820 + ox, -2.140 + oz
    crate_yaw = math.radians(15.0)
    rot_m = Euler((0.0, 0.0, crate_yaw), "XYZ").to_matrix()
    origin_bl = three_to_blender((crate_x, ground_y, crate_z))

    def _cpos(lx: float, ly_bl: float, lz_up: float) -> tuple[float, float, float]:
        return tuple(origin_bl + rot_m @ Vector((lx, ly_bl, lz_up)))

    cw, cd = 0.320, 0.220
    base_h = 0.018
    side_t = 0.014
    side_h = 0.172

    # 1. Solid walnut crate floor base (flush at ground_y = 0.280!)
    _bm_add_box(bm, (cw, cd, base_h), _cpos(0.0, 0.0, base_h * 0.5), rot=(0.0, 0.0, crate_yaw), mat_idx=0)

    # 2. Left & Right walnut cheek panels
    for sx in (-1.0, 1.0):
        _bm_add_box(
            bm, (side_t, cd, side_h),
            _cpos(sx * (cw * 0.5 - side_t * 0.5), 0.0, base_h + side_h * 0.5),
            rot=(0.0, 0.0, crate_yaw), mat_idx=0,
        )

    # 3. Front & Rear horizontal walnut retaining rails
    rail_w = cw - 2.0 * side_t
    rail_h = 0.068
    rail_zc = base_h + 0.105
    for sy in (-1.0, 1.0):
        _bm_add_box(
            bm, (rail_w, side_t, rail_h),
            _cpos(0.0, sy * (cd * 0.5 - side_t * 0.5), rail_zc),
            rot=(0.0, 0.0, crate_yaw), mat_idx=0,
        )

    # 4. Brushed-brass center LP index divider bar
    _bm_add_box(
        bm, (rail_w, 0.006, 0.022),
        _cpos(0.0, 0.012, base_h + side_h + 0.012),
        rot=(0.0, 0.0, crate_yaw), mat_idx=1,
    )

    # 5. 3 angled 12" vinyl LP sleeves resting cleanly on crate floor (Y >= ground_y + base_h)
    lp_size = 0.282
    lp_thick = 0.008
    # (local_y_bl, tilt_x_deg, mat_idx, local_x_offset)
    sleeve_specs = [
        (-0.056, -13.0, 2, -0.003),
        (-0.024, -8.0, 3, 0.004),
        (0.050, 12.0, 4, -0.002),
    ]
    for ly, tilt_deg, mi, lx_off in sleeve_specs:
        tilt_rad = math.radians(tilt_deg)
        # Keep bottom edge strictly >= base_h + 0.001 despite tilt
        z_center = base_h + 0.5 * (lp_thick * abs(math.sin(tilt_rad)) + lp_size * math.cos(tilt_rad)) + 0.001
        _bm_add_box(
            bm, (lp_size, lp_thick, lp_size),
            _cpos(lx_off, ly, z_center),
            rot=_combine_rot(crate_yaw, tilt_rad), mat_idx=mi,
        )

    # 6. Partially pulled-out 12" black vinyl disc tucked behind front sleeve, upper rim peeking above
    disc_r = 0.132
    disc_tilt = math.radians(-11.0)
    _bm_add_cylinder(
        bm, disc_r, disc_r, 0.003,
        _cpos(0.006, -0.036, base_h + 0.194),
        rot=_combine_rot(crate_yaw, disc_tilt + math.pi * 0.5),
        segments=16, mat_idx=5, smooth_sides=True,
    )

    return _bmesh_to_object(bm, "CD_04_Vinyl_Floor_Crate", mats, static_grp, uv_scale=1.0)


def _count_tris(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def build_detail(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    materials: dict[str, bpy.types.Material] | None = None,
) -> dict[str, Any]:
    """Build NW living room vinyl & audiophile micro-details under `groups['Cabin_Static']`."""
    static_grp = groups.get("Cabin_Static")
    if static_grp is None:
        raise KeyError("Missing required structural group `Cabin_Static`")

    ground_y, console_top_y, console_cx, console_cz = _resolve_console_anchor(layout)
    mats_map = _resolve_materials(materials)

    created = [
        _build_console_audiophile_gear(console_top_y, console_cx, console_cz, static_grp, mats_map),
        _build_vinyl_floor_crate(ground_y, console_cx, console_cz, static_grp, mats_map),
    ]

    total_tris = sum(_count_tris(o) for o in created)
    used_mats: list[str] = []
    seen_mats: set[str] = set()
    for obj in created:
        for slot in obj.material_slots:
            if slot.material is not None and slot.material.name not in seen_mats:
                seen_mats.add(slot.material.name)
                used_mats.append(slot.material.name)

    return {
        "module": MODULE_NAME,
        "objects": [o.name for o in created],
        "triangles": total_tris,
        "materials": used_mats,
    }


def _world_aabb_three(obj: bpy.types.Object) -> tuple[list[float], list[float]]:
    mw = obj.matrix_world
    mins = [1e9, 1e9, 1e9]
    maxs = [-1e9, -1e9, -1e9]
    for corner in obj.bound_box:
        tx, ty, tz = blender_to_three(mw @ Vector(corner))
        mins[0] = min(mins[0], tx)
        mins[1] = min(mins[1], ty)
        mins[2] = min(mins[2], tz)
        maxs[0] = max(maxs[0], tx)
        maxs[1] = max(maxs[1], ty)
        maxs[2] = max(maxs[2], tz)
    return mins, maxs


def _box_overlap(a_min: Sequence[float], a_max: Sequence[float], b_min: Sequence[float], b_max: Sequence[float], eps: float = 0.004) -> bool:
    return (
        a_min[0] + eps < b_max[0]
        and a_max[0] - eps > b_min[0]
        and a_min[1] + eps < b_max[1]
        and a_max[1] - eps > b_min[1]
        and a_min[2] + eps < b_max[2]
        and a_max[2] - eps > b_min[2]
    )


def _run_self_test() -> None:
    script_dir = Path(__file__).resolve().parent
    layout_path = script_dir.parent / "cabin_layout.json"
    with open(layout_path, "r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: dict[str, bpy.types.Object] = {}
    for gname in layout["structuralGroups"].keys():
        emp = bpy.data.objects.new(gname, None)
        emp.location = Vector((0.0, 0.0, 0.0))
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    result = build_detail(layout, groups, materials=None)
    bpy.context.view_layer.update()

    assert result["module"] == MODULE_NAME, f"Unexpected module name: {result['module']}"
    total_tris = int(result["triangles"])
    assert TRI_BUDGET_MIN <= total_tris <= TRI_BUDGET_MAX, (
        f"Triangle count {total_tris} outside [{TRI_BUDGET_MIN}..{TRI_BUDGET_MAX}]"
    )
    assert 1 <= len(result["objects"]) <= 2, f"Expected 1-2 merged objects, got {result['objects']}"

    for oname in result["objects"]:
        assert oname.startswith("CD_04_"), f"Object name must start with CD_04_: {oname}"
        obj = bpy.data.objects.get(oname)
        assert obj is not None and obj.type == "MESH", f"Missing mesh object: {oname}"
        assert obj.parent is groups["Cabin_Static"], f"{oname} not parented to Cabin_Static"
        assert "UVMap" in obj.data.uv_layers, f"{oname} missing UVMap"
        assert len(obj.data.polygons) > 0, f"{oname} has zero faces"
        for v in obj.data.vertices:
            assert not any(math.isnan(c) or math.isinf(c) for c in v.co), f"NaN/Inf vert in {oname}"
        for poly in obj.data.polygons:
            n = poly.normal
            assert not any(math.isnan(c) or math.isinf(c) for c in n), f"NaN/Inf normal in {oname}"
            assert n.length > 0.9, f"Degenerate normal in {oname}"
        for slot in obj.material_slots:
            mat = slot.material
            assert mat is not None, f"Empty material slot in {oname}"
            bsdf = mat.node_tree.nodes.get("Principled BSDF") if mat.node_tree else None
            assert bsdf is not None, f"Material {mat.name} missing Principled BSDF"
            assert abs(bsdf.inputs["Coat Weight"].default_value) < 1e-5, f"{mat.name} Coat Weight != 0"
            assert abs(bsdf.inputs["Sheen Weight"].default_value) < 1e-5, f"{mat.name} Sheen Weight != 0"
            assert abs(bsdf.inputs["Specular IOR Level"].default_value - 0.5) < 1e-5, (
                f"{mat.name} Specular IOR Level != 0.5"
            )

    # Check exact grounding & clearance against existing NW vinyl corner occupants
    console_gear = bpy.data.objects["CD_04_Console_Audiophile_Gear"]
    floor_crate = bpy.data.objects["CD_04_Vinyl_Floor_Crate"]

    gear_min, gear_max = _world_aabb_three(console_gear)
    crate_min, crate_max = _world_aabb_three(floor_crate)

    assert abs(gear_min[1] - 1.060) <= 0.001, f"Console gear min_y={gear_min[1]:.4f} != 1.060"
    assert abs(crate_min[1] - 0.280) <= 0.001, f"Floor crate min_y={crate_min[1]:.4f} != 0.280"

    # Console gear must stay strictly inside flat console top XZ [-3.642..-2.458, -2.912..-2.428]
    assert -3.642 <= gear_min[0] and gear_max[0] <= -2.458, f"Gear X out of console bounds: {gear_min[0]}..{gear_max[0]}"
    assert -2.912 <= gear_min[2] and gear_max[2] <= -2.428, f"Gear Z out of console bounds: {gear_min[2]}..{gear_max[2]}"

    # Per-vertex clearance against turntable plinth/platter/tonearm, West LP stack, and East LP easel
    plinth_box = ((-3.240, 1.060, -2.850), (-2.790, 1.200, -2.490))
    west_stack_box = ((-3.575, 1.060, -2.830), (-3.275, 1.090, -2.530))
    east_easel_box = ((-2.780, 1.060, -2.755), (-2.490, 1.360, -2.612))
    for v in console_gear.data.vertices:
        tx, ty, tz = blender_to_three(console_gear.matrix_world @ v.co)
        for label, (bmin, bmax) in (
            ("Turntable_Plinth", plinth_box),
            ("West_LP_Stack", west_stack_box),
            ("East_LP_Easel", east_easel_box),
        ):
            assert not (
                bmin[0] - 0.005 < tx < bmax[0] + 0.005
                and bmin[1] - 0.005 < ty < bmax[1] + 0.005
                and bmin[2] - 0.005 < tz < bmax[2] + 0.005
            ), f"Console gear vertex ({tx:.3f}, {ty:.3f}, {tz:.3f}) clips {label}"

    # Floor crate clearance against console, speakers, walls, lamp, and sofa
    obstacles = (
        ("Living_Vinyl_Console", (-3.650, 0.280, -2.920), (-2.450, 1.060, -2.420)),
        ("Living_Speaker_West", (-3.989, 0.280, -2.852), (-3.751, 1.180, -2.588)),
        ("Living_Speaker_East", (-2.349, 0.280, -2.852), (-2.111, 1.180, -2.588)),
        ("Wall_West_Exterior", (-4.400, 0.280, -3.200), (-4.145, 3.280, 2.200)),
        ("Wall_North_Exterior", (-4.400, 0.280, -3.200), (4.400, 3.280, -2.945)),
        ("Living_Floor_Lamp_Base", (-3.900, 0.280, -1.380), (-3.620, 1.700, -1.100)),
        ("Furn_Living_Sofa_Main", (-3.350, 0.280, -1.400), (-1.450, 1.040, -0.600)),
    )
    for label, omin, omax in obstacles:
        assert not _box_overlap(crate_min, crate_max, omin, omax, eps=0.004), (
            f"Floor crate {crate_min}..{crate_max} overlaps {label} {omin}..{omax}"
        )

    print("=== cd_04_vinyl_audiophile.py Self-Test Summary ===")
    print(f"  Module:    {result['module']}")
    print(f"  Objects:   {result['objects']}")
    print(f"  Triangles: {total_tris} (budget {TRI_BUDGET_MIN}..{TRI_BUDGET_MAX})")
    print(f"  Materials: {result['materials']}")
    print(f"  CD_04_Console_Audiophile_Gear Three.js BBox: min={[round(x, 4) for x in gear_min]} max={[round(x, 4) for x in gear_max]}")
    print(f"  CD_04_Vinyl_Floor_Crate       Three.js BBox: min={[round(x, 4) for x in crate_min]} max={[round(x, 4) for x in crate_max]}")
    print("ALL CD_04 CHECKS PASSED!")


if __name__ == "__main__":
    _run_self_test()
