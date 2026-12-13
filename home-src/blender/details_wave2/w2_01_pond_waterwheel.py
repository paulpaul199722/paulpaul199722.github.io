#!/usr/bin/env python3
"""Wave 2 Detail 01: Kyoto Koi Pond North-Bank Miniature Wooden Waterwheel (Suisha).

Sculpts a traditional Kyoto garden miniature overshot waterwheel (`suisha` 水車)
grounded cleanly into the north-west coping bank of the Koi Pond
(`X ≈ [10.88, 11.46], Z ≈ [1.04, 2.17]` Three.js, `waterY = -0.16m`), verified
clear of `Prop_Shishi_Odoshi` (`[12.0, 0.0, -2.4]`), the Karesansui Zen gravel
garden (`Z ∈ [-5.2, -0.2]`), all 5 animated Koi swim orbits, all 9 terrain lily
pads (`Japan_Koi_Lotus`), and every `details/detail_08_koi_flora.py` island,
lotus blossom, and waterside iris tuft:

1. `W2_01_Waterwheel_Wheel`:
   10-paddle bevelled warm-cedar overshot waterwheel (`R_tip = 0.315m`, axle at
   `Y = +0.11m`, dipping cleanly 4.5cm below `waterY = -0.16m`) with twin
   10-segment bevelled rim hoops, crossed dark-cedar through-spokes, 6-sided
   central hub, horizontal brass/iron axle shaft, and twin forged hub collars.
2. `W2_01_Waterwheel_Base_Kakehi`:
   Stacked mossy Kyoto granite wheel-pit retaining wall & wet dark-granite cheek
   pier footings grounded into the north bank and pond basin floor, dual dark-cedar
   timber A-frame axle trestles with mortised bearing saddles, and an elevated
   inclined concave split-bamboo *kakehi* (筧) water trough fed by a mossy-boulder
   bamboo standpipe and cradled on two crossed-bamboo X-frame lashings pouring
   cleanly onto the top-front paddles.

Coordinate contract:
  Canonical Three.js (+Y up, +X right, +Z front) -> Blender (+Z up, +X right, -Y front):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_detail(layout: dict, groups: dict, mats: dict | None = None) -> dict
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple

import bmesh
import bpy
from mathutils import Matrix, Vector


# ---------------------------------------------------------------------------
# Canonical Placement & Spatial Constants (Three.js +Y up, +X right, +Z front)
# ---------------------------------------------------------------------------

MODULE_NAME = "w2_01_pond_waterwheel"

# Verified clear north-west Koi pond bank pocket:
#   - West of Tsuru-jima Crane Island (X >= 11.37, Z in [1.54..1.99])
#   - East of Pad 1 (center 10.80, 1.90, r=0.24 -> X <= 11.03)
#   - North of Pad 2 (Z >= 2.20) & outer Koi swim orbit (Z >= 2.31)
#   - South of Karesansui (Z <= -0.20) & well west of North Iris (X >= 12.22)
WHEEL_CENTER_X = 11.20
WHEEL_CENTER_Z = 1.85
WHEEL_YAW_DEG = 82.0  # +u points SSE (+0.139, +0.990) into open water; +v points WSW (-0.990, +0.139)

DEFAULT_WATER_Y = -0.16
DEFAULT_FLOOR_Y = -0.55

# Wheel dimensions (overshot miniature Kyoto garden suisha)
WHEEL_RIM_INNER_R = 0.195
WHEEL_RIM_OUTER_R = 0.242
WHEEL_PADDLE_ROOT_R = 0.202
WHEEL_PADDLE_TIP_R = 0.315
WHEEL_AXLE_ABOVE_WATER = 0.270  # axle Y = waterY + 0.270 = +0.11m -> bottom dips to -0.205m (4.5cm into water)
WHEEL_NUM_PADDLES = 10

# Cabin cutout & estate safety bounds (Three.js XZ meters)
CABIN_CUTOUT_XZ = (-8.15, 8.15, -7.65, 7.65)
ESTATE_BOUNDS_XZ = (-17.4, 17.4, -16.4, 16.4)
TRI_BUDGET_MIN = 350
TRI_BUDGET_MAX = 650

# Canonical existing Mat_JP_* materials only (+0 draw calls / +0 shader programs)
# Fallback specs for standalone testing: (hex, roughness, metallic)
_MATERIAL_SPECS: Dict[str, Tuple[str, float, float]] = {
    "Mat_JP_Cedar_Timber": ("#b88a58", 0.66, 0.0),
    "Mat_JP_Cedar_Dark_Tex": ("#4a3a2e", 0.68, 0.0),
    "Mat_JP_Bamboo_Stalk": ("#587e42", 0.48, 0.0),
    "Mat_JP_Granite_Stone": ("#7c807c", 0.78, 0.02),
    "Mat_JP_Granite_Dark": ("#3f444a", 0.78, 0.02),
    "Mat_JP_Moss_Ground": ("#3e6b36", 0.90, 0.0),
    "Mat_JP_Gold_Brass": ("#cfa24a", 0.32, 0.82),
}

# Metric UV0 tile rates (repeats per meter) matching details/__init__.py & build_japan_terrain.py
_METRIC_UV_SCALE: Dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Bamboo_Stalk": 0.70,
    "Mat_JP_Gold_Brass": 1.00,
}


# ---------------------------------------------------------------------------
# Coordinate Frame, Material & Mesh Utilities
# ---------------------------------------------------------------------------

class _LocalFrame:
    """Right-handed local waterwheel frame mapped directly to Blender (+X right, -Z_t -> +Y_bl, +Y_t -> +Z_bl).

    Local coordinates `(u, v, y)`:
      - `u`: horizontal axis in wheel rotation plane (+u toward pond water, -u into north bank)
      - `v`: horizontal axis along wheel axle (+v toward WSW, -v toward ENE)
      - `y`: vertical Three.js world elevation in meters (`0.0` = estate ground plane)
    """

    def __init__(self, cx: float, cz: float, yaw_deg: float) -> None:
        self.cx = float(cx)
        self.cz = float(cz)
        rad = math.radians(yaw_deg)
        self.ux = math.cos(rad)
        self.uz = math.sin(rad)
        self.vx = -math.sin(rad)
        self.vz = math.cos(rad)

    def pt(self, u: float, v: float, y: float) -> Vector:
        """Convert local `(u, v, y)` to Blender world Vector `(x_t, -z_t, y_t)`."""
        xt = self.cx + u * self.ux + v * self.vx
        zt = self.cz + u * self.uz + v * self.vz
        return Vector((xt, -zt, float(y)))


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
    """Reuse existing canonical `Mat_JP_*` material or build a lean Principled BSDF fallback.

    Enforces `Coat Weight = 0.0`, `Sheen Weight = 0.0`, `Specular IOR Level = 0.5`
    so glTF exports pure `MeshStandardMaterial` with zero Physical extensions.
    """
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    if isinstance(mats, dict):
        candidate = mats.get(name)
        if isinstance(candidate, bpy.types.Material):
            return candidate

    color_hex, roughness, metallic = _MATERIAL_SPECS.get(name, ("#888888", 0.72, 0.0))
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


def _resolve_pond_heights(layout: Optional[Dict[str, Any]]) -> Tuple[float, float]:
    """Read canonical Koi pond `waterY` and `basinFloorY` from `layout` with safe fallbacks."""
    water_y = DEFAULT_WATER_Y
    floor_y = DEFAULT_FLOOR_Y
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


def _ensure_outward_solid(bm: bmesh.types.BMesh, faces: Sequence[bmesh.types.BMFace]) -> None:
    """Recalculate outward normals on a closed solid component and verify positive signed volume."""
    if not faces:
        return
    bmesh.ops.recalc_face_normals(bm, faces=list(faces))
    bm.normal_update()
    vol = 0.0
    for f in faces:
        verts = [v.co for v in f.verts]
        if len(verts) < 3:
            continue
        v0 = verts[0]
        for i in range(1, len(verts) - 1):
            vol += v0.dot(verts[i].cross(verts[i + 1])) / 6.0
    if vol < -1e-9:
        bmesh.ops.reverse_faces(bm, faces=list(faces))
        bm.normal_update()


def _add_prism_from_rings(
    bm: bmesh.types.BMesh,
    ring0: Sequence[Vector],
    ring1: Sequence[Vector],
    mat_idx: int,
    smooth: bool = False,
) -> List[bmesh.types.BMFace]:
    """Append a watertight closed prism connecting two co-indexed N-gons (strictly outward normals)."""
    n = len(ring0)
    assert n == len(ring1) and n >= 3
    v0 = [bm.verts.new(p) for p in ring0]
    v1 = [bm.verts.new(p) for p in ring1]

    faces: List[bmesh.types.BMFace] = []
    for i in range(n):
        j = (i + 1) % n
        faces.append(bm.faces.new((v0[i], v0[j], v1[j], v1[i])))
    faces.append(bm.faces.new(list(reversed(v0))))
    faces.append(bm.faces.new(list(v1)))

    for f in faces:
        f.material_index = mat_idx
        f.smooth = bool(smooth)
    _ensure_outward_solid(bm, faces)
    return faces


def _add_box_local(
    bm: bmesh.types.BMesh,
    frame: _LocalFrame,
    u0: float,
    u1: float,
    v0: float,
    v1: float,
    y0: float,
    y1: float,
    mat_idx: int,
    smooth: bool = False,
    top_inset_u: float = 0.0,
    top_inset_v: float = 0.0,
    skew_u_top: float = 0.0,
    skew_v_top: float = 0.0,
) -> List[bmesh.types.BMFace]:
    """Append a closed (optionally tapered/bevelled) stone or timber block in local `(u, v, y)`."""
    r0 = [
        frame.pt(u0, v0, y0),
        frame.pt(u1, v0, y0),
        frame.pt(u1, v1, y0),
        frame.pt(u0, v1, y0),
    ]
    r1 = [
        frame.pt(u0 + top_inset_u + skew_u_top, v0 + top_inset_v + skew_v_top, y1),
        frame.pt(u1 - top_inset_u + skew_u_top, v0 + top_inset_v + skew_v_top, y1),
        frame.pt(u1 - top_inset_u + skew_u_top, v1 - top_inset_v + skew_v_top, y1),
        frame.pt(u0 + top_inset_u + skew_u_top, v1 - top_inset_v + skew_v_top, y1),
    ]
    return _add_prism_from_rings(bm, r0, r1, mat_idx, smooth=smooth)


def _add_strut_between(
    bm: bmesh.types.BMesh,
    p0: Vector,
    p1: Vector,
    radius_a: float,
    radius_b: float,
    sides: int,
    mat_idx: int,
    smooth: bool = False,
    roll_rad: float = 0.0,
    r0_scale: float = 1.0,
    r1_scale: float = 1.0,
) -> List[bmesh.types.BMFace]:
    """Append a watertight closed polygonal timber beam or bamboo culm connecting `p0` -> `p1`."""
    axis = p1 - p0
    if axis.length < 1e-6:
        return []
    z_dir = axis.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(z_dir.z) < 0.92 else Vector((1.0, 0.0, 0.0))
    x_dir = ref.cross(z_dir).normalized()
    y_dir = z_dir.cross(x_dir).normalized()

    ring0: List[Vector] = []
    ring1: List[Vector] = []
    for k in range(sides):
        ang = roll_rad + math.tau * k / float(sides)
        ca, sa = math.cos(ang), math.sin(ang)
        off = x_dir * (ca * radius_a) + y_dir * (sa * radius_b)
        ring0.append(p0 + off * r0_scale)
        ring1.append(p1 + off * r1_scale)
    return _add_prism_from_rings(bm, ring0, ring1, mat_idx, smooth=smooth)


def _apply_metric_uv0(mesh: bpy.types.Mesh, default_scale: float = 0.70) -> None:
    """Write finite metric box-projected UV0 (`UVMap`) proportional to real-world meters."""
    uv_layer = mesh.uv_layers.get("UVMap")
    if uv_layer is None:
        uv_layer = mesh.uv_layers.new(name="UVMap")
    mesh.uv_layers.active = uv_layer
    uv_layer.active_render = True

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
            uv_layer.data[li].uv = (float(u), float(v))


def _finalize_mesh_object(
    name: str,
    bm: bmesh.types.BMesh,
    parent_empty: bpy.types.Object,
    materials: Sequence[bpy.types.Material],
) -> bpy.types.Object:
    """Bake BMesh into a clean UV0-mapped Blender Object (zero COLOR_0) under `Japan_Static`."""
    existing_obj = bpy.data.objects.get(name)
    if existing_obj is not None:
        bpy.data.objects.remove(existing_obj, do_unlink=True)
    existing_mesh = bpy.data.meshes.get(name)
    if existing_mesh is not None and existing_mesh.users == 0:
        bpy.data.meshes.remove(existing_mesh)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    # Strictly forbid any COLOR_0 vertex color attributes
    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])

    for mat in materials:
        mesh.materials.append(mat)

    if len(mesh.polygons) > 0:
        _apply_metric_uv0(mesh)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    col = bpy.context.scene.collection
    if obj.name not in col.objects:
        col.objects.link(obj)
    obj.parent = parent_empty
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


# ---------------------------------------------------------------------------
# 1. Miniature 10-Paddle Bevelled Cedar Waterwheel (`W2_01_Waterwheel_Wheel`)
# ---------------------------------------------------------------------------

def _add_rim_hoop(
    bm: bmesh.types.BMesh,
    frame: _LocalFrame,
    axle_y: float,
    r_in: float,
    r_out: float,
    v_min: float,
    v_max: float,
    segments: int,
    mat_idx: int,
) -> None:
    """Append a watertight closed decagonal cedar rim hoop with rectangular timber section."""
    rings: List[Tuple[bmesh.types.BMVert, bmesh.types.BMVert, bmesh.types.BMVert, bmesh.types.BMVert]] = []
    # Offset by half-step so paddle tips align symmetrically with bottom dead center & top crown
    for k in range(segments):
        ang = (k + 0.5) * math.tau / float(segments)
        ca, sa = math.cos(ang), math.sin(ang)
        v_il = bm.verts.new(frame.pt(r_in * ca, v_min, axle_y + r_in * sa))
        v_ol = bm.verts.new(frame.pt(r_out * ca, v_min, axle_y + r_out * sa))
        v_or = bm.verts.new(frame.pt(r_out * ca, v_max, axle_y + r_out * sa))
        v_ir = bm.verts.new(frame.pt(r_in * ca, v_max, axle_y + r_in * sa))
        rings.append((v_il, v_ol, v_or, v_ir))

    faces: List[bmesh.types.BMFace] = []
    for k in range(segments):
        kn = (k + 1) % segments
        a0, a1, a2, a3 = rings[k]
        b0, b1, b2, b3 = rings[kn]
        # 4 faces around rectangular cross-section (inner, outer, left cheek, right cheek)
        faces.append(bm.faces.new((a0, a1, b1, b0)))
        faces.append(bm.faces.new((a1, a2, b2, b1)))
        faces.append(bm.faces.new((a2, a3, b3, b2)))
        faces.append(bm.faces.new((a3, a0, b0, b3)))

    for f in faces:
        f.material_index = mat_idx
        f.smooth = False
    _ensure_outward_solid(bm, faces)


def _add_bevelled_paddle(
    bm: bmesh.types.BMesh,
    frame: _LocalFrame,
    axle_y: float,
    angle_rad: float,
    r_root: float,
    r_tip: float,
    half_width_v: float,
    mat_idx: int,
) -> None:
    """Append a tapered bevelled overshot cedar waterwheel scoop paddle angled into water flow."""
    ca, sa = math.cos(angle_rad), math.sin(angle_rad)
    # Unit radial & tangent vectors in the (u, y) wheel plane
    # Water pours onto upper-front (+u) arc -> wheel turns clockwise (angle decreasing),
    # so tilting the outer paddle edge +14 deg CCW cups the falling water cleanly!
    cant = math.radians(14.0)
    rc_x, rc_y = math.cos(angle_rad + cant), math.sin(angle_rad + cant)
    tc_x, tc_y = -rc_y, rc_x  # perpendicular to tilted paddle chord

    # Anchor root on rim hoop at angle_rad; extend radially along tilted chord
    u_root = r_root * ca
    y_root = axle_y + r_root * sa
    blade_len = r_tip - r_root
    u_tip = u_root + blade_len * rc_x
    y_tip = y_root + blade_len * rc_y

    # Tapered bevelled board: 20mm thick at mortised root, bevelled to crisp 8mm catching lip
    th_root = 0.010
    th_tip = 0.004

    # Left & right end-profile quads along axle v (closed 12-tri tapered bevelled board)
    pts_left = [
        frame.pt(u_root - tc_x * th_root, -half_width_v, y_root - tc_y * th_root),
        frame.pt(u_root + tc_x * th_root, -half_width_v, y_root + tc_y * th_root),
        frame.pt(u_tip + tc_x * th_tip, -half_width_v, y_tip + tc_y * th_tip),
        frame.pt(u_tip - tc_x * th_tip, -half_width_v, y_tip - tc_y * th_tip),
    ]
    pts_right = [
        frame.pt(u_root - tc_x * th_root, +half_width_v, y_root - tc_y * th_root),
        frame.pt(u_root + tc_x * th_root, +half_width_v, y_root + tc_y * th_root),
        frame.pt(u_tip + tc_x * th_tip, +half_width_v, y_tip + tc_y * th_tip),
        frame.pt(u_tip - tc_x * th_tip, +half_width_v, y_tip - tc_y * th_tip),
    ]
    _add_prism_from_rings(bm, pts_left, pts_right, mat_idx, smooth=False)


def _build_waterwheel_mesh(
    frame: _LocalFrame,
    axle_y: float,
    parent_empty: bpy.types.Object,
    mats_resolved: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build the 10-paddle bevelled cedar waterwheel, twin rim hoops, spokes, hub & brass axle."""
    bm = bmesh.new()
    # Slot 0: Cedar_Timber (rims & paddles), 1: Cedar_Dark_Tex (spokes & hub), 2: Gold_Brass (axle & collars)
    mat_list = [
        mats_resolved["Mat_JP_Cedar_Timber"],
        mats_resolved["Mat_JP_Cedar_Dark_Tex"],
        mats_resolved["Mat_JP_Gold_Brass"],
    ]

    # 1. Twin 10-segment bevelled cedar rim hoops (2 x 80 = 160 tris)
    _add_rim_hoop(
        bm, frame, axle_y,
        r_in=WHEEL_RIM_INNER_R, r_out=WHEEL_RIM_OUTER_R,
        v_min=-0.068, v_max=-0.046,
        segments=WHEEL_NUM_PADDLES, mat_idx=0,
    )
    _add_rim_hoop(
        bm, frame, axle_y,
        r_in=WHEEL_RIM_INNER_R, r_out=WHEEL_RIM_OUTER_R,
        v_min=+0.046, v_max=+0.068,
        segments=WHEEL_NUM_PADDLES, mat_idx=0,
    )

    # 2. 10 bevelled cedar overshot scoop paddles (10 x 12 = 120 tris)
    # Phase aligns one paddle cleanly at bottom (-pi/2) dipping into waterY=-0.16m
    for k in range(WHEEL_NUM_PADDLES):
        ang = -0.5 * math.pi + k * math.tau / float(WHEEL_NUM_PADDLES)
        _add_bevelled_paddle(
            bm, frame, axle_y,
            angle_rad=ang,
            r_root=WHEEL_PADDLE_ROOT_R,
            r_tip=WHEEL_PADDLE_TIP_R,
            half_width_v=0.072,
            mat_idx=0,
        )

    # 3. Crossed dark-cedar through-spokes (2 staggered mortised cross-bars = 24 tris)
    spoke_r = WHEEL_RIM_INNER_R + 0.026  # embedded cleanly into inner rim hoops
    for ang_deg, v_off in ((45.0, -0.008), (135.0, +0.008)):
        rad = math.radians(ang_deg)
        du, dy = math.cos(rad) * spoke_r, math.sin(rad) * spoke_r
        p0 = frame.pt(-du, v_off, axle_y - dy)
        p1 = frame.pt(+du, v_off, axle_y + dy)
        _add_strut_between(
            bm, p0, p1,
            radius_a=0.017, radius_b=0.013,
            sides=4, mat_idx=1, smooth=False, roll_rad=math.pi / 4.0,
        )

    # 4. Chamfered 6-sided weathered dark-cedar central wheel hub (20 tris)
    _add_strut_between(
        bm,
        frame.pt(0.0, -0.076, axle_y),
        frame.pt(0.0, +0.076, axle_y),
        radius_a=0.064, radius_b=0.064,
        sides=6, mat_idx=1, smooth=False, roll_rad=0.0,
    )

    # 5. Horizontal iron/brass axle shaft spanning cleanly across both A-frame saddles (16 tris)
    _add_strut_between(
        bm,
        frame.pt(0.0, -0.156, axle_y),
        frame.pt(0.0, +0.156, axle_y),
        radius_a=0.021, radius_b=0.021,
        sides=5, mat_idx=2, smooth=True, roll_rad=0.0,
    )

    # 6. Twin forged iron/brass axle collars locking the hub cheeks (2 x 12 = 24 tris)
    for v_start, v_end in ((-0.094, -0.073), (+0.073, +0.094)):
        _add_strut_between(
            bm,
            frame.pt(0.0, v_start, axle_y),
            frame.pt(0.0, v_end, axle_y),
            radius_a=0.044, radius_b=0.044,
            sides=4, mat_idx=2, smooth=False, roll_rad=math.pi / 4.0,
        )

    return _finalize_mesh_object(
        name="W2_01_Waterwheel_Wheel",
        bm=bm,
        parent_empty=parent_empty,
        materials=mat_list,
    )


# ---------------------------------------------------------------------------
# 2. Mossy Granite Wheel-Pit, Timber A-Frames & Split-Bamboo Kakehi Trough
# ---------------------------------------------------------------------------

def _add_split_bamboo_kakehi_trough(
    bm: bmesh.types.BMesh,
    frame: _LocalFrame,
    u_back: float,
    y_back: float,
    u_spout: float,
    y_spout: float,
    r_outer: float,
    wall_t: float,
    mat_idx: int,
) -> None:
    """Append a watertight concave split-bamboo half-pipe U-trough with bevelled pouring lip (28 tris)."""
    # Compute local downward slope unit vectors in (u, y)
    du = u_spout - u_back
    dy = y_spout - y_back
    length = math.hypot(du, dy)
    dir_u, dir_y = du / length, dy / length
    # Upward normal perpendicular to trough floor in (u, y)
    up_u, up_y = -dir_y, dir_u

    # 8-point closed U-channel cross-section in local (lateral v, normal n):
    # Outer curved bamboo bark + inner concave water trough channel
    r_in = max(0.008, r_outer - wall_t)
    w_mid_out = r_outer * 0.62
    w_mid_in = r_in * 0.58
    rim_n = r_outer * 0.16
    bot_out_n = -r_outer * 0.78
    bot_in_n = -r_in * 0.72

    # Ordered around closed concave U-polygon:
    # (v_offset, n_offset, spout_bevel_extra_u)
    profile: Tuple[Tuple[float, float, float], ...] = (
        (-r_outer,    rim_n,     -0.020),  # 0: East outer top rim
        (-w_mid_out,  bot_out_n, +0.026),  # 1: East lower outer belly (protruding pouring lip)
        (+w_mid_out,  bot_out_n, +0.026),  # 2: West lower outer belly (protruding pouring lip)
        (+r_outer,    rim_n,     -0.020),  # 3: West outer top rim
        (+r_in,       rim_n,     -0.018),  # 4: West inner top rim
        (+w_mid_in,   bot_in_n,  +0.024),  # 5: West inner channel floor
        (-w_mid_in,   bot_in_n,  +0.024),  # 6: East inner channel floor
        (-r_in,       rim_n,     -0.018),  # 7: East inner top rim
    )

    ring_back: List[Vector] = []
    ring_spout: List[Vector] = []
    for pv, pn, bevel_ext in profile:
        ring_back.append(frame.pt(u_back + up_u * pn, pv, y_back + up_y * pn))
        ring_spout.append(
            frame.pt(
                u_spout + dir_u * bevel_ext + up_u * pn,
                pv,
                y_spout + dir_y * bevel_ext + up_y * pn,
            )
        )

    n = len(profile)
    vb = [bm.verts.new(p) for p in ring_back]
    vs = [bm.verts.new(p) for p in ring_spout]
    faces: List[bmesh.types.BMFace] = []

    # 8 lengthwise faces (16 tris)
    for i in range(n):
        j = (i + 1) % n
        faces.append(bm.faces.new((vb[i], vb[j], vs[j], vs[i])))

    # Triangulate the two concave U-shaped end caps explicitly (3 clean quads = 6 tris per cap)
    # Quads cleanly pair outer-inner segments: (0,1,6,7), (1,2,5,6), (2,3,4,5)
    cap_quads = ((0, 1, 6, 7), (1, 2, 5, 6), (2, 3, 4, 5))
    for q0, q1, q2, q3 in cap_quads:
        faces.append(bm.faces.new((vb[q3], vb[q2], vb[q1], vb[q0])))
        faces.append(bm.faces.new((vs[q0], vs[q1], vs[q2], vs[q3])))

    for f in faces:
        f.material_index = mat_idx
        f.smooth = True
    _ensure_outward_solid(bm, faces)


def _build_base_and_kakehi_mesh(
    frame: _LocalFrame,
    axle_y: float,
    water_y: float,
    floor_y: float,
    parent_empty: bpy.types.Object,
    mats_resolved: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build mossy granite wheel-pit base, timber A-frame axle posts, and bamboo kakehi trough."""
    bm = bmesh.new()
    # Slots: 0=Granite_Stone, 1=Granite_Dark, 2=Moss_Ground, 3=Cedar_Dark_Tex, 4=Bamboo_Stalk
    mat_list = [
        mats_resolved["Mat_JP_Granite_Stone"],
        mats_resolved["Mat_JP_Granite_Dark"],
        mats_resolved["Mat_JP_Moss_Ground"],
        mats_resolved["Mat_JP_Cedar_Dark_Tex"],
        mats_resolved["Mat_JP_Bamboo_Stalk"],
    ]

    pier_bot_y = max(floor_y + 0.06, -0.46)
    pier_top_y = water_y + 0.11  # -0.05m: crisp wet granite bearing ledge above waterline

    # ------------------------------------------------------------------
    # A. Mossy Granite Wheel-Pit Base Grounded into North Pond Bank (84 tris)
    # ------------------------------------------------------------------

    # 1. East & West stepped Kyoto granite retaining stones forming north bank wheel-pit wall (24 tris)
    _add_box_local(
        bm, frame,
        u0=-0.65, u1=-0.35, v0=-0.21, v1=+0.02, y0=-0.22, y1=+0.22,
        mat_idx=0, smooth=False,
        top_inset_u=0.028, top_inset_v=0.020, skew_u_top=-0.012,
    )
    _add_box_local(
        bm, frame,
        u0=-0.63, u1=-0.35, v0=-0.02, v1=+0.21, y0=-0.22, y1=+0.20,
        mat_idx=0, smooth=False,
        top_inset_u=0.026, top_inset_v=0.020, skew_u_top=-0.010,
    )

    # 2. Wet dark-granite wheel-pit sill block seated deep behind spinning wheel arc (12 tris)
    _add_box_local(
        bm, frame,
        u0=-0.46, u1=-0.33, v0=-0.15, v1=+0.15, y0=-0.36, y1=+0.04,
        mat_idx=1, smooth=False,
        top_inset_u=0.018, top_inset_v=0.014,
    )

    # 3. Draped velvety emerald moss pillow cap sitting cleanly atop both retaining stones (12 tris)
    _add_box_local(
        bm, frame,
        u0=-0.63, u1=-0.37, v0=-0.195, v1=+0.195, y0=+0.195, y1=+0.268,
        mat_idx=2, smooth=True,
        top_inset_u=0.038, top_inset_v=0.032, skew_u_top=-0.010,
    )

    # 4. Twin submerged dark-granite cheek pier footings grounding the A-frames in basin floor (24 tris)
    for v_sign in (-1.0, 1.0):
        vc = v_sign * 0.112
        _add_box_local(
            bm, frame,
            u0=-0.24, u1=+0.16,
            v0=vc - 0.026, v1=vc + 0.026,
            y0=pier_bot_y, y1=pier_top_y,
            mat_idx=1, smooth=False,
            top_inset_u=0.014, top_inset_v=0.005,
        )

    # 5. Mossy bank intake stone anchoring the vertical bamboo supply standpipe (12 tris)
    _add_box_local(
        bm, frame,
        u0=-0.86, u1=-0.64, v0=-0.13, v1=+0.13, y0=+0.02, y1=+0.24,
        mat_idx=0, smooth=False,
        top_inset_u=0.026, top_inset_v=0.024,
    )

    # ------------------------------------------------------------------
    # B. Timber A-Frame Axle Posts & Mortised Bearing Saddles (72 tris)
    # ------------------------------------------------------------------
    for v_sign in (-1.0, 1.0):
        vc = v_sign * 0.112
        foot_y = pier_top_y - 0.03  # anchored 3cm into top of granite cheek pier!
        apex_y = axle_y + 0.075     # crisp mortised A-frame crown cradling the axle

        # Rear inclined A-frame timber leg (12 tris)
        _add_strut_between(
            bm,
            frame.pt(-0.155, vc, foot_y),
            frame.pt(-0.012, vc, apex_y),
            radius_a=0.019, radius_b=0.019,
            sides=4, mat_idx=3, smooth=False, roll_rad=math.pi / 4.0,
        )
        # Front inclined A-frame timber leg (12 tris)
        _add_strut_between(
            bm,
            frame.pt(+0.135, vc, foot_y),
            frame.pt(+0.012, vc, apex_y),
            radius_a=0.019, radius_b=0.019,
            sides=4, mat_idx=3, smooth=False, roll_rad=math.pi / 4.0,
        )
        # Horizontal mortised axle saddle & tie block cradling the brass axle (12 tris)
        _add_box_local(
            bm, frame,
            u0=-0.088, u1=+0.082,
            v0=vc - 0.021, v1=vc + 0.021,
            y0=axle_y - 0.034, y1=axle_y + 0.026,
            mat_idx=3, smooth=False,
            top_inset_u=0.008, top_inset_v=0.003,
        )

    # ------------------------------------------------------------------
    # C. Elevated Split-Bamboo Kakehi Trough & Crossed Bamboo Lashings (112 tris)
    # ------------------------------------------------------------------
    u_trough_back = -0.77
    y_trough_back = axle_y + 0.635   # +0.745m on north bank
    u_trough_spout = -0.01
    y_trough_spout = axle_y + 0.405  # +0.515m: clean 5.5cm pour clearance above top paddle crest (+0.425m)

    def _trough_y(u_val: float) -> float:
        t = (u_val - u_trough_back) / (u_trough_spout - u_trough_back)
        return y_trough_back + t * (y_trough_spout - y_trough_back)

    # 1. Concave split-bamboo U-channel water trough w/ diagonal pouring lip (28 tris)
    _add_split_bamboo_kakehi_trough(
        bm, frame,
        u_back=u_trough_back, y_back=y_trough_back,
        u_spout=u_trough_spout, y_spout=y_trough_spout,
        r_outer=0.042, wall_t=0.011,
        mat_idx=4,
    )

    # 2. Vertical bamboo supply standpipe rising from intake stone into rear of trough (12 tris)
    _add_strut_between(
        bm,
        frame.pt(-0.76, 0.0, +0.16),
        frame.pt(-0.76, 0.0, y_trough_back + 0.032),
        radius_a=0.022, radius_b=0.022,
        sides=4, mat_idx=4, smooth=True, roll_rad=math.pi / 4.0,
    )

    # 3. Two crossed-bamboo X-frame trestles + dark hemp/cedar lashing knots (72 tris)
    #    Rear X-frame grounded solidly in north bank stone; Front X-frame planted squarely in retaining wall
    xframe_specs: Tuple[Tuple[float, float, float, float], ...] = (
        (-0.61, +0.10, 0.135, 0.056),  # Rear X-frame (u, foot_y, foot_v, tip_v_above_cross)
        (-0.44, +0.15, 0.125, 0.054),  # Front X-frame seated squarely into mossy granite retaining stones
    )
    for u_xf, foot_y, foot_v, tip_v in xframe_specs:
        cross_y = _trough_y(u_xf) - 0.046  # tight cradle right underneath curved bamboo trough belly
        top_y = cross_y + 0.108            # concise traditional V-arms hugging both trough flanks
        # Slight ±0.010m stagger in u so the two crossed bamboo culms lap cleanly without Z-fighting
        for side_s, du_lap in ((-1.0, -0.010), (+1.0, +0.010)):
            p_foot = frame.pt(u_xf + du_lap, side_s * foot_v, foot_y)
            p_top = frame.pt(u_xf + du_lap, -side_s * tip_v, top_y)
            _add_strut_between(
                bm, p_foot, p_top,
                radius_a=0.014, radius_b=0.014,
                sides=4, mat_idx=4, smooth=True, roll_rad=math.pi / 4.0,
            )
        # Dark hemp/cedar lashing collar binding the crossed bamboo joint (12 tris)
        _add_box_local(
            bm, frame,
            u0=u_xf - 0.026, u1=u_xf + 0.026,
            v0=-0.028, v1=+0.028,
            y0=cross_y - 0.022, y1=cross_y + 0.024,
            mat_idx=3, smooth=False,
            top_inset_u=0.003, top_inset_v=0.003,
        )

    return _finalize_mesh_object(
        name="W2_01_Waterwheel_Base_Kakehi",
        bm=bm,
        parent_empty=parent_empty,
        materials=mat_list,
    )


# ---------------------------------------------------------------------------
# Public Wave 2 Builder Entrypoint
# ---------------------------------------------------------------------------

def _mesh_tri_count(obj: bpy.types.Object) -> int:
    mesh = obj.data
    mesh.calc_loop_triangles()
    return len(mesh.loop_triangles)


def build_detail(
    layout: dict,
    groups: dict,
    mats: dict | None = None,
) -> dict:
    """Build Wave 2 Detail 01 Koi Pond North-Bank Miniature Waterwheel under `Japan_Static`.

    Args:
        layout: Canonical `japan_layout.json` dictionary (reads `waterFeatures.koiPond`).
        groups: Canonical Blender group empties dictionary (`groups["Japan_Static"]`).
        mats: Optional dictionary of prebuilt `bpy.types.Material` objects.

    Returns:
        Summary dict `{"module": "w2_01_pond_waterwheel", "objects": [...],
        "triangles": total_tris, "materials": [...]}`.
    """
    parent_empty = groups.get("Japan_Static") if isinstance(groups, dict) else None
    if parent_empty is None:
        parent_empty = bpy.data.objects.get("Japan_Static")
    if parent_empty is None:
        parent_empty = bpy.data.objects.new("Japan_Static", None)
        bpy.context.scene.collection.objects.link(parent_empty)

    water_y, floor_y = _resolve_pond_heights(layout)
    axle_y = water_y + WHEEL_AXLE_ABOVE_WATER
    frame = _LocalFrame(WHEEL_CENTER_X, WHEEL_CENTER_Z, WHEEL_YAW_DEG)

    mats_resolved = {
        mat_name: _get_or_create_material(mat_name, mats)
        for mat_name in _MATERIAL_SPECS
    }

    wheel_obj = _build_waterwheel_mesh(frame, axle_y, parent_empty, mats_resolved)
    base_obj = _build_base_and_kakehi_mesh(frame, axle_y, water_y, floor_y, parent_empty, mats_resolved)
    created_objs = [wheel_obj, base_obj]

    total_tris = sum(_mesh_tri_count(obj) for obj in created_objs)
    used_mats: List[str] = []
    for obj in created_objs:
        for m in obj.data.materials:
            if m is not None and m.name not in used_mats:
                used_mats.append(m.name)

    return {
        "module": MODULE_NAME,
        "objects": created_objs,
        "triangles": total_tris,
        "materials": used_mats,
    }


# ---------------------------------------------------------------------------
# Standalone Blender Self-Verification Harness
# ---------------------------------------------------------------------------

def _load_layout_json() -> dict:
    layout_path = Path(__file__).resolve().parent.parent / "japan_layout.json"
    if layout_path.is_file():
        return json.loads(layout_path.read_text(encoding="utf-8"))
    return {}


def _check_point_outside_cutout_and_in_estate(pt_bl: Vector, tag: str) -> None:
    """Assert point (Blender XYZ) is strictly outside central Nordic cabin cutout and inside estate."""
    xt, zt = pt_bl.x, -pt_bl.y
    c_x0, c_x1, c_z0, c_z1 = CABIN_CUTOUT_XZ
    e_x0, e_x1, e_z0, e_z1 = ESTATE_BOUNDS_XZ
    in_cutout = (c_x0 <= xt <= c_x1) and (c_z0 <= zt <= c_z1)
    assert not in_cutout, f"{tag} penetrates Nordic cabin cutout at Three.js XZ=({xt:.3f}, {zt:.3f})"
    assert e_x0 <= xt <= e_x1 and e_z0 <= zt <= e_z1, (
        f"{tag} outside estate bounds at Three.js XZ=({xt:.3f}, {zt:.3f})"
    )


def _assert_mesh_contract(obj: bpy.types.Object, expected_parent: bpy.types.Object) -> Tuple[int, Vector, Vector]:
    assert obj.parent is expected_parent, f"{obj.name} not parented to Japan_Static"
    assert obj.name.startswith("W2_01_"), f"Unexpected object name: {obj.name}"
    mesh = obj.data
    assert isinstance(mesh, bpy.types.Mesh) and len(mesh.polygons) > 0, f"{obj.name} empty mesh"

    # 1. Zero COLOR_0 vertex colors
    assert len(mesh.color_attributes) == 0, f"{obj.name} has forbidden COLOR_0 color_attributes"

    # 2. Valid finite metric UVMap
    assert "UVMap" in mesh.uv_layers, f"{obj.name} missing UVMap"
    uv_layer = mesh.uv_layers["UVMap"]
    for item in uv_layer.data:
        assert math.isfinite(item.uv[0]) and math.isfinite(item.uv[1]), f"{obj.name} non-finite UV"

    # 3. Material compliance: canonical Mat_JP_* only, zero Coat/Sheen, neutral Specular IOR Level
    for m in mesh.materials:
        assert m is not None and m.name.startswith("Mat_JP_"), f"{obj.name} non-canonical material {m}"
        if m.node_tree is not None:
            for node in m.node_tree.nodes:
                if node.type == "BSDF_PRINCIPLED":
                    if "Coat Weight" in node.inputs:
                        assert abs(float(node.inputs["Coat Weight"].default_value)) < 1e-6
                    if "Sheen Weight" in node.inputs:
                        assert abs(float(node.inputs["Sheen Weight"].default_value)) < 1e-6
                    if "Specular IOR Level" in node.inputs:
                        assert abs(float(node.inputs["Specular IOR Level"].default_value) - 0.5) < 1e-6

    # 4. Strict cabin cutout & estate bounds across vertices, face centroids, and edge midpoints
    mw = obj.matrix_world
    bmin = Vector((math.inf, math.inf, math.inf))
    bmax = Vector((-math.inf, -math.inf, -math.inf))
    world_verts = [mw @ v.co for v in mesh.vertices]
    for wv in world_verts:
        _check_point_outside_cutout_and_in_estate(wv, f"{obj.name} vert")
        bmin.x, bmin.y, bmin.z = min(bmin.x, wv.x), min(bmin.y, wv.y), min(bmin.z, wv.z)
        bmax.x, bmax.y, bmax.z = max(bmax.x, wv.x), max(bmax.y, wv.y), max(bmax.z, wv.z)
    for edge in mesh.edges:
        mid = 0.5 * (world_verts[edge.vertices[0]] + world_verts[edge.vertices[1]])
        _check_point_outside_cutout_and_in_estate(mid, f"{obj.name} edge midpoint")
    for poly in mesh.polygons:
        ctr = mw @ poly.center
        _check_point_outside_cutout_and_in_estate(ctr, f"{obj.name} face centroid")

    # 5. Watertight manifold + strictly positive signed volume (outward normals) per component
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.faces.ensure_lookup_table()
    visited = set()
    for f in bm.faces:
        if f.index in visited:
            continue
        comp = []
        stack = [f]
        visited.add(f.index)
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for e in cur.edges:
                assert len(e.link_faces) == 2, f"{obj.name} non-manifold edge ({len(e.link_faces)} faces)"
                for nf in e.link_faces:
                    if nf.index not in visited:
                        visited.add(nf.index)
                        stack.append(nf)
        vol = 0.0
        for cf in comp:
            vs = [v.co for v in cf.verts]
            v0 = vs[0]
            for i in range(1, len(vs) - 1):
                vol += v0.dot(vs[i].cross(vs[i + 1])) / 6.0
        assert vol > 0.0, f"{obj.name} inverted closed component (signed vol={vol:.6f})"
    bm.free()

    return _mesh_tri_count(obj), bmin, bmax


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    japan_static = bpy.data.objects.new("Japan_Static", None)
    bpy.context.scene.collection.objects.link(japan_static)
    groups_map = {"Japan_Static": japan_static}

    layout_data = _load_layout_json()
    result = build_detail(layout_data, groups_map)
    bpy.context.view_layer.update()

    assert result["module"] == MODULE_NAME
    objs = result["objects"]
    assert 1 <= len(objs) <= 2, f"Expected 1-2 merged meshes, got {len(objs)}"

    gmin = Vector((math.inf, math.inf, math.inf))
    gmax = Vector((-math.inf, -math.inf, -math.inf))
    counted_tris = 0
    for obj in objs:
        tris, bmin, bmax = _assert_mesh_contract(obj, japan_static)
        counted_tris += tris
        gmin.x, gmin.y, gmin.z = min(gmin.x, bmin.x), min(gmin.y, bmin.y), min(gmin.z, bmin.z)
        gmax.x, gmax.y, gmax.z = max(gmax.x, bmax.x), max(gmax.y, bmax.y), max(gmax.z, bmax.z)
        print(f"  {obj.name:30s}: {tris:4d} tris | mats={[m.name for m in obj.data.materials if m]}")

    assert counted_tris == result["triangles"], "Reported triangle count mismatch"
    assert TRI_BUDGET_MIN <= counted_tris <= TRI_BUDGET_MAX, (
        f"Triangle count {counted_tris} outside [{TRI_BUDGET_MIN}, {TRI_BUDGET_MAX}]"
    )

    # Verify wheel cleanly dips into waterY = -0.16m
    water_y_val, _ = _resolve_pond_heights(layout_data)
    wheel_obj_check = bpy.data.objects["W2_01_Waterwheel_Wheel"]
    wheel_ys = [(wheel_obj_check.matrix_world @ v.co).z for v in wheel_obj_check.data.vertices]
    assert min(wheel_ys) < water_y_val - 0.02, f"Wheel does not dip below waterY={water_y_val}: minY={min(wheel_ys):.3f}"
    assert max(wheel_ys) > water_y_val + 0.45, f"Wheel crown too low: maxY={max(wheel_ys):.3f}"

    # Convert Blender AABB -> Three.js AABB (x, z, -y)
    t_min = (gmin.x, gmin.z, -gmax.y)
    t_max = (gmax.x, gmax.z, -gmin.y)
    assert t_min[2] > 0.50, f"Too close to Karesansui gravel (Z <= -0.20): minZ={t_min[2]:.3f}"
    assert t_max[2] < 2.25, f"Too close to Koi swim orbits: maxZ={t_max[2]:.3f}"

    print(f"[W2_01 OK] Total tris: {counted_tris} (budget {TRI_BUDGET_MIN}-{TRI_BUDGET_MAX})")
    print(f"  Materials ({len(result['materials'])}): {', '.join(result['materials'])}")
    print(
        f"  World BBox (Three.js XYZ): min=({t_min[0]:.3f}, {t_min[1]:.3f}, {t_min[2]:.3f}) "
        f"max=({t_max[0]:.3f}, {t_max[1]:.3f}, {t_max[2]:.3f})"
    )
