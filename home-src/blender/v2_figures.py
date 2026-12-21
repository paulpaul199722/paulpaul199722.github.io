"""Wave 3 / V4 Builder (`v2-bld-figures` / `v4-bld-figures-v4`) — 16 Architectural Maquette Figures & HQ Bistro Set.

Exposes `build_figures(contract=None) -> list[bpy.types.Object]` creating:
  1. `Props_Maquette_Figures` (`Mat_Miniature_Enamel`, `Col_Props`): 16 stylized
     architectural scale-model human figures (0.58-0.64m standing scale) grounded
     cleanly across the island (#01-12 from `v2-02-interiors.md` §3, #13-16 from
     `v4-04-blender-v4.md` §3).
  2. `Props_HQ_Bistro_Bronze` (`Mat_Bronze_Frame`, `Col_Props`) &
     `Props_HQ_Bistro_Travertine` (`Mat_Travertine_Wall`, `Col_Props`):
     HQ East Terrace café bistro table, 2 slim café chairs, and 2 tiny espresso cups.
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

# Tasteful warm architectural-maquette enamel palette (zero cartoonish neons)
SKIN_ALABASTER = "#EFE7DA"
IVORY_LINEN = "#E6DEC8"
SLATE_CHARCOAL = "#2E353E"
WARM_TERRACOTTA = "#B65339"
SAGE_JACKET = "#5B7462"
OCHRE_SCARF = "#C89542"
DARK_ESPRESSO = "#332620"
WARM_CEDAR_COAT = "#8C5D3C"
INDIGO_HAORI = "#354659"
SOFT_STONE = "#C4BBA9"
BRASS_ACCENT = "#C49E52"
IRON_WEIGHT = "#23272E"

GROUND_GAP = 0.002  # +2mm crisp zero-clip, zero-coplanar floor/seat contact


def _clear_previous_figures() -> None:
    """Remove prior figure/bistro meshes idempotently."""
    names = (
        "Props_Maquette_Figures",
        "Props_HQ_Bistro_Bronze",
        "Props_HQ_Bistro_Travertine",
    )
    for name in names:
        obj = bpy.data.objects.get(name)
        if obj is not None:
            me = obj.data if obj.type == "MESH" else None
            bpy.data.objects.remove(obj, do_unlink=True)
            if me is not None and me.users == 0:
                bpy.data.meshes.remove(me)


def _to_world(origin: Vector, yaw: float, pt: Sequence[float]) -> Vector:
    """Map figure-local (+X forward, +Y left, +Z up) point to Blender world space."""
    c, s = math.cos(yaw), math.sin(yaw)
    lx, ly, lz = float(pt[0]), float(pt[1]), float(pt[2])
    return Vector((origin.x + lx * c - ly * s, origin.y + lx * s + ly * c, origin.z + lz))


def _add_oval_head(
    bm: bmesh.types.BMesh,
    origin: Vector,
    yaw: float,
    local_center: Sequence[float],
    radii: tuple[float, float, float],
    pitch: float = 0.0,
    hex_str: str = SKIN_ALABASTER,
) -> list[bmesh.types.BMVert]:
    """Append a smooth 20-tri sculpted oval architectural maquette head (rounded crown)."""
    wc = _to_world(origin, yaw, local_center)
    rot_m = Euler((0.0, pitch, yaw), "XYZ").to_matrix().to_4x4()
    scl_m = Matrix.Diagonal(Vector((radii[0], radii[1], radii[2], 1.0)))
    # Tilt icosahedron by golden-ratio angle (31.717°) so crown is a smooth dome, never a pointy apex
    ico_m = Euler((math.radians(31.7175), 0.0, 0.0), "XYZ").to_matrix().to_4x4()
    res = bmesh.ops.create_icosphere(
        bm, subdivisions=1, radius=1.0, matrix=Matrix.Translation(wc) @ rot_m @ scl_m @ ico_m
    )
    verts = res["verts"]
    vset = set(verts)
    for v in verts:
        for f in v.link_faces:
            if all(fv in vset for fv in f.verts):
                f.smooth = True
    ck.paint_verts_color(bm, verts, hex_str)
    return verts


def _add_elliptical_coat(
    bm: bmesh.types.BMesh,
    origin: Vector,
    yaw: float,
    z0: float,
    z1: float,
    r0: tuple[float, float],
    r1: tuple[float, float],
    hex_str: str,
    lean_x: float = 0.0,
    x_base: float = 0.0,
) -> list[bmesh.types.BMVert]:
    """Append a 6-sided bilaterally symmetric tapered architectural coat/torso (20 tris)."""
    segs = 6
    bot_ring: list[bmesh.types.BMVert] = []
    top_ring: list[bmesh.types.BMVert] = []
    for i in range(segs):
        ang = (i + 0.5) * (math.tau / segs)  # Peaks at ±90° (±Y shoulders), flat chest/back
        ca, sa = math.cos(ang), math.sin(ang)
        p_bot = _to_world(origin, yaw, (x_base + r0[0] * ca, r0[1] * sa, z0))
        p_top = _to_world(origin, yaw, (x_base + lean_x + r1[0] * ca, r1[1] * sa, z1))
        bot_ring.append(bm.verts.new(p_bot))
        top_ring.append(bm.verts.new(p_top))

    f_bot = bm.faces.new(tuple(reversed(bot_ring)))
    f_top = bm.faces.new(tuple(top_ring))
    f_bot.smooth = False
    f_top.smooth = False
    for i in range(segs):
        j = (i + 1) % segs
        f_side = bm.faces.new((bot_ring[i], bot_ring[j], top_ring[j], top_ring[i]))
        f_side.smooth = True

    verts = bot_ring + top_ring
    ck.paint_verts_color(bm, verts, hex_str)
    return verts


def _add_tapered_limb(
    bm: bmesh.types.BMesh,
    origin: Vector,
    yaw: float,
    p0: Sequence[float],
    p1: Sequence[float],
    r0: tuple[float, float],
    r1: tuple[float, float],
    hex_str: str,
    *,
    segments: int = 4,
    flat_z0: bool = False,
    slope_z0: float = 0.0,
) -> list[bmesh.types.BMVert]:
    """Append a closed manifold tapered limb prism from local p0 -> p1."""
    w0 = _to_world(origin, yaw, p0)
    w1 = _to_world(origin, yaw, p1)
    axis = w1 - w0
    if axis.length < 1e-5:
        return []
    z_dir = axis.normalized()
    fwd = Vector((math.cos(yaw), math.sin(yaw), 0.0))
    left = Vector((-math.sin(yaw), math.cos(yaw), 0.0))
    u_dir = left - z_dir * left.dot(z_dir)
    if u_dir.length < 1e-4:
        u_dir = fwd - z_dir * fwd.dot(z_dir)
    u_dir.normalize()
    v_dir = z_dir.cross(u_dir).normalized()

    ring0: list[bmesh.types.BMVert] = []
    ring1: list[bmesh.types.BMVert] = []
    ang_off = math.pi / segments if segments == 4 else 0.0
    for i in range(segments):
        ang = (math.tau * i / segments) + ang_off
        ca, sa = math.cos(ang), math.sin(ang)
        if flat_z0:
            # Horizontal (or gently bridge-sloped) sole flush with ground plane
            off_fwd = r0[0] * sa
            off_left = r0[1] * ca
            pt0 = w0 + fwd * off_fwd + left * off_left + Vector((0.0, 0.0, off_fwd * slope_z0))
        else:
            pt0 = w0 + v_dir * (r0[0] * sa) + u_dir * (r0[1] * ca)
        pt1 = w1 + v_dir * (r1[0] * sa) + u_dir * (r1[1] * ca)
        ring0.append(bm.verts.new(pt0))
        ring1.append(bm.verts.new(pt1))

    bm.faces.new(tuple(reversed(ring0)))
    bm.faces.new(tuple(ring1))
    for i in range(segments):
        j = (i + 1) % segments
        bm.faces.new((ring0[i], ring0[j], ring1[j], ring1[i]))

    verts = ring0 + ring1
    ck.paint_verts_color(bm, verts, hex_str)
    return verts


def _add_local_box(
    bm: bmesh.types.BMesh,
    origin: Vector,
    yaw: float,
    size: Sequence[float],
    local_center: Sequence[float],
    hex_str: str,
    rot_local: Sequence[float] = (0.0, 0.0, 0.0),
) -> list[bmesh.types.BMVert]:
    """Append a figure-local oriented box painted with `hex_str`."""
    wc = _to_world(origin, yaw, local_center)
    rot_m = Euler((0.0, 0.0, yaw), "XYZ").to_matrix().to_4x4() @ Euler(rot_local, "XYZ").to_matrix().to_4x4()
    scl_m = Matrix.Diagonal(Vector((float(size[0]), float(size[1]), float(size[2]), 1.0)))
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation(wc) @ rot_m @ scl_m)
    verts = res["verts"]
    ck.paint_verts_color(bm, verts, hex_str)
    return verts


def _build_standing_figure(bm: bmesh.types.BMesh, spec: dict) -> None:
    """Sculpt a standing architectural-maquette figure (0.59-0.64m)."""
    org = Vector(spec["pos"])
    yaw = float(spec["yaw"])
    h = float(spec["height"])
    s = h / 0.62
    stride = float(spec.get("stride", 0.03)) * s
    stance_y = float(spec.get("stance_y", 0.038)) * s
    lean = float(spec.get("lean_x", 0.012)) * s
    dz_l = float(spec.get("dz_l", 0.0))
    dz_r = float(spec.get("dz_r", 0.0))
    slope = float(spec.get("slope_z0", 0.0))

    z_hip = 0.275 * s
    z_hem = float(spec.get("hem_frac", 0.205)) * s
    z_sh = 0.482 * s
    z_head = h - 0.056 * s

    # Tapered stride legs with flat soles grounded cleanly at floor_z + GROUND_GAP
    _add_tapered_limb(
        bm, org, yaw,
        (+stride, +stance_y, dz_l + GROUND_GAP), (0.008 * s, +0.036 * s, z_hip),
        (0.024 * s, 0.016 * s), (0.026 * s, 0.022 * s),
        spec["legs"], flat_z0=True, slope_z0=slope,
    )
    _add_tapered_limb(
        bm, org, yaw,
        (-stride, -stance_y, dz_r + GROUND_GAP), (-0.008 * s, -0.036 * s, z_hip),
        (0.024 * s, 0.016 * s), (0.026 * s, 0.022 * s),
        spec["legs"], flat_z0=True, slope_z0=slope,
    )

    # Sculpted 6-sided elliptical tailored coat/jacket
    r0 = spec.get("coat_r0", (0.056, 0.095))
    r1 = spec.get("coat_r1", (0.041, 0.078))
    _add_elliptical_coat(
        bm, org, yaw, z_hem, z_sh,
        (r0[0] * s, r0[1] * s), (r1[0] * s, r1[1] * s),
        spec["coat"], lean_x=lean,
    )

    # Distinct neck or sculpted architectural scarf collar + smooth oval alabaster head
    scarf = spec.get("scarf")
    if scarf:
        _add_tapered_limb(
            bm, org, yaw,
            (lean, 0.0, z_sh - 0.008 * s), (lean + 0.004 * s, 0.0, z_sh + 0.040 * s),
            (0.036 * s, 0.046 * s), (0.028 * s, 0.036 * s), scarf, segments=4,
        )
    else:
        _add_tapered_limb(
            bm, org, yaw,
            (lean, 0.0, z_sh - 0.008 * s), (lean + 0.004 * s, 0.0, z_head - 0.032 * s),
            (0.019 * s, 0.019 * s), (0.016 * s, 0.016 * s), SKIN_ALABASTER, segments=3,
        )
    _add_oval_head(
        bm, org, yaw, (lean + 0.006 * s, 0.0, z_head),
        (0.046 * s, 0.041 * s, 0.054 * s), pitch=float(spec.get("head_pitch", 0.04)),
    )

    # Posed tapered arms emerging smoothly from tailored shoulders
    arm_l = tuple(v * s for v in spec.get("arm_l", (-0.030, +0.095, 0.285)))
    arm_r = tuple(v * s for v in spec.get("arm_r", (+0.042, -0.095, 0.295)))
    sh_y = (r1[1] - 0.012) * s
    _add_tapered_limb(
        bm, org, yaw, (lean, +sh_y, z_sh - 0.028 * s), arm_l,
        (0.020 * s, 0.018 * s), (0.013 * s, 0.012 * s), spec["coat"],
    )
    _add_tapered_limb(
        bm, org, yaw, (lean, -sh_y, z_sh - 0.028 * s), arm_r,
        (0.020 * s, 0.018 * s), (0.013 * s, 0.012 * s), spec["coat"],
    )

    # Held storytelling props
    prop = spec.get("prop")
    if prop == "folio":
        _add_local_box(bm, org, yaw, (0.095 * s, 0.018 * s, 0.125 * s), (0.038 * s, +0.105 * s, 0.305 * s), OCHRE_SCARF, (0.0, 0.18, 0.0))
    elif prop == "dumbbells":
        for dy in (+0.088 * s, -0.088 * s):
            _add_tapered_limb(
                bm, org, yaw,
                (0.095 * s, dy - 0.036 * s, 0.370 * s), (0.095 * s, dy + 0.036 * s, 0.370 * s),
                (0.018 * s, 0.018 * s), (0.018 * s, 0.018 * s), IRON_WEIGHT, segments=3,
            )
    elif prop == "watering_can":
        _add_local_box(bm, org, yaw, (0.072 * s, 0.056 * s, 0.068 * s), (0.122 * s, -0.078 * s, 0.258 * s), BRASS_ACCENT, (0.0, 0.22, 0.0))
        _add_tapered_limb(
            bm, org, yaw,
            (0.148 * s, -0.078 * s, 0.250 * s), (0.205 * s, -0.078 * s, 0.278 * s),
            (0.011 * s, 0.011 * s), (0.006 * s, 0.006 * s), BRASS_ACCENT, segments=3,
        )
    elif prop == "walking_staff":
        # Slender grounded cedar hiking staff held neatly in left hand (+2mm flat sole, closed manifold)
        _add_tapered_limb(
            bm, org, yaw,
            (0.128 * s, +0.092 * s, GROUND_GAP), (0.092 * s, +0.086 * s, 0.565 * s),
            (0.008 * s, 0.008 * s), (0.010 * s, 0.010 * s),
            WARM_CEDAR_COAT, segments=4, flat_z0=True,
        )


def _build_seated_figure(bm: bmesh.types.BMesh, spec: dict) -> None:
    """Sculpt a seated architectural-maquette figure grounded on both seat & floor."""
    org = Vector(spec["pos"])
    yaw = float(spec["yaw"])
    h = float(spec["height"])
    s = h / 0.62
    seat_dz = float(spec["seat_z"]) - org.z + GROUND_GAP
    lean = float(spec.get("lean_x", 0.016)) * s

    z_sh = seat_dz + 0.238 * s
    z_head = z_sh + 0.088 * s

    # Seated hip/thigh block resting cleanly at seat_z + GROUND_GAP
    knee_x = float(spec.get("knee_x", 0.130)) * s
    foot_x = float(spec.get("foot_x", 0.138)) * s
    thigh_len = knee_x + 0.044 * s
    _add_local_box(bm, org, yaw, (thigh_len, 0.124 * s, 0.056 * s), (0.5 * thigh_len - 0.028 * s, 0.0, seat_dz + 0.028 * s), spec["legs"])

    # Two tapered lower legs/calves dropping cleanly in front of seat lip to floor_z + GROUND_GAP
    for sy in (+0.038 * s, -0.038 * s):
        _add_tapered_limb(
            bm, org, yaw,
            (foot_x, sy, GROUND_GAP), (knee_x, sy, seat_dz + 0.032 * s),
            (0.022 * s, 0.016 * s), (0.019 * s, 0.018 * s),
            spec["legs"], flat_z0=True,
        )

    # Tailored upper coat/cardigan seated cleanly above thigh block
    _add_elliptical_coat(
        bm, org, yaw, seat_dz + 0.040 * s, z_sh,
        (0.050 * s, 0.084 * s), (0.043 * s, 0.082 * s),
        spec["coat"], lean_x=lean, x_base=-0.010 * s,
    )

    scarf = spec.get("scarf")
    if scarf:
        _add_tapered_limb(
            bm, org, yaw,
            (lean - 0.010 * s, 0.0, z_sh - 0.008 * s), (lean - 0.006 * s, 0.0, z_sh + 0.038 * s),
            (0.034 * s, 0.044 * s), (0.026 * s, 0.034 * s), scarf, segments=4,
        )
    else:
        _add_tapered_limb(
            bm, org, yaw,
            (lean - 0.010 * s, 0.0, z_sh - 0.008 * s), (lean - 0.006 * s, 0.0, z_head - 0.030 * s),
            (0.018 * s, 0.018 * s), (0.015 * s, 0.015 * s), SKIN_ALABASTER, segments=3,
        )
    _add_oval_head(
        bm, org, yaw, (lean - 0.004 * s, 0.0, z_head),
        (0.045 * s, 0.040 * s, 0.054 * s), pitch=float(spec.get("head_pitch", 0.10)),
    )

    arm_l = tuple(v * s for v in spec.get("arm_l", (0.115, +0.068, seat_dz / s + 0.115)))
    arm_r = tuple(v * s for v in spec.get("arm_r", (0.135, -0.062, seat_dz / s + 0.125)))
    _add_tapered_limb(bm, org, yaw, (lean - 0.010 * s, +0.070 * s, z_sh - 0.026 * s), arm_l, (0.019 * s, 0.017 * s), (0.013 * s, 0.012 * s), spec["coat"])
    _add_tapered_limb(bm, org, yaw, (lean - 0.010 * s, -0.070 * s, z_sh - 0.026 * s), arm_r, (0.019 * s, 0.017 * s), (0.013 * s, 0.012 * s), spec["coat"])

    if spec.get("prop") == "book":
        _add_local_box(bm, org, yaw, (0.078 * s, 0.108 * s, 0.016 * s), (0.128 * s, 0.0, seat_dz + 0.132 * s), SKIN_ALABASTER, (0.0, 0.42, 0.0))


def _build_seiza_figure(bm: bmesh.types.BMesh, spec: dict) -> None:
    """Sculpt a seiza-kneeling Onsen tea-room figure grounded cleanly atop the zabuton."""
    org = Vector(spec["pos"])
    yaw = float(spec["yaw"])
    h = float(spec["height"])
    s = h / 0.62
    lean = float(spec.get("lean_x", 0.022)) * s
    z_sh = 0.258 * s
    z_head = z_sh + 0.086 * s

    # Folded kimono knees & shins resting flat at zabuton_z + GROUND_GAP
    _add_local_box(bm, org, yaw, (0.156 * s, 0.148 * s, 0.068 * s), (0.018 * s, 0.0, GROUND_GAP + 0.034 * s), spec["legs"])
    # Draped indigo haori kimono torso leaning gently forward toward chabudai tea set
    _add_elliptical_coat(
        bm, org, yaw, GROUND_GAP + 0.052 * s, z_sh,
        (0.058 * s, 0.092 * s), (0.044 * s, 0.082 * s),
        spec["coat"], lean_x=lean, x_base=-0.008 * s,
    )
    _add_tapered_limb(
        bm, org, yaw,
        (lean - 0.008 * s, 0.0, z_sh - 0.008 * s), (lean - 0.004 * s, 0.0, z_head - 0.030 * s),
        (0.018 * s, 0.018 * s), (0.015 * s, 0.015 * s), SKIN_ALABASTER, segments=3,
    )
    _add_oval_head(bm, org, yaw, (lean, 0.0, z_head), (0.045 * s, 0.040 * s, 0.054 * s), pitch=0.14)
    # Right arm reaching forward toward kyusu teapot, left arm resting near lap
    _add_tapered_limb(bm, org, yaw, (lean - 0.008 * s, +0.068 * s, z_sh - 0.026 * s), (0.088 * s, +0.060 * s, 0.115 * s), (0.019 * s, 0.017 * s), (0.013 * s, 0.012 * s), spec["coat"])
    _add_tapered_limb(bm, org, yaw, (lean - 0.008 * s, -0.068 * s, z_sh - 0.026 * s), (0.142 * s, -0.032 * s, 0.175 * s), (0.019 * s, 0.017 * s), (0.013 * s, 0.012 * s), spec["coat"])


FIGURE_SPECS: tuple[dict, ...] = (
    # 01: Jetty Stroller A — striding SE toward moored cedar skiff
    {
        "id": "01_jetty_stroller_a", "pose": "stand", "pos": (-0.42, -9.18, 0.750),
        "height": 0.63, "yaw": -1.25, "stride": 0.055, "lean_x": 0.018, "hem_frac": 0.185,
        "coat": WARM_TERRACOTTA, "legs": DARK_ESPRESSO, "scarf": OCHRE_SCARF,
        "arm_l": (-0.045, +0.096, 0.285), "arm_r": (+0.065, -0.096, 0.305),
    },
    # 02: Jetty Stroller B — paused gesturing E toward moored cedar skiff
    {
        "id": "02_jetty_stroller_b", "pose": "stand", "pos": (+0.34, -9.62, 0.750),
        "height": 0.59, "yaw": -0.35, "stride": 0.020, "lean_x": 0.010, "hem_frac": 0.200,
        "coat": IVORY_LINEN, "legs": SLATE_CHARCOAL,
        "arm_l": (-0.012, +0.092, 0.280), "arm_r": (+0.135, -0.072, 0.415), "head_pitch": -0.04,
    },
    # 03: HQ Terrace Coffee Sitter A — seated S café chair facing +Y toward table
    {
        "id": "03_hq_terrace_a", "pose": "sit", "pos": (+3.18, -1.86, 2.800), "seat_z": 2.975,
        "height": 0.61, "yaw": math.pi * 0.5, "lean_x": 0.016,
        "coat": WARM_CEDAR_COAT, "legs": DARK_ESPRESSO, "scarf": IVORY_LINEN,
        "arm_l": (+0.108, +0.068, 0.288), "arm_r": (+0.148, -0.048, 0.328), "head_pitch": 0.08,
    },
    # 04: HQ Terrace Coffee Sitter B — seated N café chair facing -Y across bistro table
    {
        "id": "04_hq_terrace_b", "pose": "sit", "pos": (+3.18, -1.18, 2.800), "seat_z": 2.975,
        "height": 0.60, "yaw": -math.pi * 0.5, "lean_x": 0.020,
        "coat": SLATE_CHARCOAL, "legs": SOFT_STONE,
        "arm_l": (+0.138, +0.056, 0.312), "arm_r": (+0.112, -0.068, 0.286), "head_pitch": 0.06,
    },
    # 05: HQ Crown Stair Arrival — standing overlooking South Arrival Plaza & harbor
    {
        "id": "05_hq_crown_arrival", "pose": "stand", "pos": (+1.72, -2.92, 2.550),
        "height": 0.62, "yaw": -1.90, "stride": 0.022, "lean_x": 0.008, "hem_frac": 0.230,
        "coat": SAGE_JACKET, "legs": DARK_ESPRESSO, "coat_r0": (0.052, 0.088),
        "arm_l": (+0.028, +0.088, 0.295), "arm_r": (-0.018, -0.090, 0.285), "head_pitch": 0.08,
    },
    # 06: West Footbridge Walker — uphill mid-stride grounded individually on arched planks 7 & 8
    {
        "id": "06_west_footbridge", "pose": "stand", "pos": (-7.00, -1.35, 1.480),
        "height": 0.62, "yaw": 2.052, "stride": 0.062, "lean_x": 0.024, "hem_frac": 0.195,
        "dz_l": +0.022, "dz_r": -0.020, "slope_z0": 0.347,
        "coat": WARM_CEDAR_COAT, "legs": SLATE_CHARCOAL, "scarf": OCHRE_SCARF,
        "arm_l": (-0.050, +0.096, 0.285), "arm_r": (+0.070, -0.096, 0.315),
    },
    # 07: Onsen Arrival Visitor — clear of bridge abutment, admiring Rotenburo pool & shishi-odoshi
    {
        "id": "07_onsen_visitor", "pose": "stand", "pos": (-8.05, -0.10, 1.650),
        "height": 0.60, "yaw": 2.02, "stride": 0.016, "lean_x": 0.010, "hem_frac": 0.175,
        "coat": IVORY_LINEN, "legs": DARK_ESPRESSO, "scarf": WARM_TERRACOTTA,
        "arm_l": (+0.078, +0.036, 0.315), "arm_r": (+0.078, -0.036, 0.315), "head_pitch": -0.06,
    },
    # 08: Onsen Tea Room Guest — seiza kneeling cleanly atop South indigo zabuton (z=2.103m)
    {
        "id": "08_onsen_tea_guest", "pose": "seiza", "pos": (-7.18, +1.98, 2.103),
        "height": 0.58, "yaw": math.pi * 0.5, "lean_x": 0.022,
        "coat": INDIGO_HAORI, "legs": DARK_ESPRESSO,
    },
    # 09: Library Tower Reader — seated on Level 1 cedar stool (-3.26, 5.96, z_top=5.035m)
    {
        "id": "09_library_reader", "pose": "sit", "pos": (-3.26, +5.96, 4.860), "seat_z": 5.035,
        "height": 0.61, "yaw": -math.pi * 0.5, "lean_x": 0.022, "prop": "book",
        "knee_x": 0.148, "foot_x": 0.156,
        "coat": SAGE_JACKET, "legs": DARK_ESPRESSO,
        "arm_l": (+0.118, +0.056, 0.305), "arm_r": (+0.118, -0.056, 0.305), "head_pitch": 0.20,
    },
    # 10: Library Apex Stargazer — standing on Apex terrace holding architectural folio looking SE
    {
        "id": "10_apex_stargazer", "pose": "stand", "pos": (-1.76, +4.72, 3.100),
        "height": 0.62, "yaw": -0.85, "stride": 0.024, "lean_x": 0.008, "hem_frac": 0.190,
        "coat": WARM_TERRACOTTA, "legs": SLATE_CHARCOAL, "prop": "folio",
        "arm_l": (+0.032, +0.095, 0.295), "arm_r": (-0.015, -0.092, 0.285), "head_pitch": -0.08,
    },
    # 11: Athletic Studio Athlete — inside Workout studio curling twin iron dumbbells
    {
        "id": "11_workout_athlete", "pose": "stand", "pos": (+6.36, -4.58, 0.960),
        "height": 0.64, "yaw": -0.65, "stride": 0.016, "stance_y": 0.050, "lean_x": 0.006,
        "hem_frac": 0.260, "coat_r0": (0.048, 0.082), "coat_r1": (0.046, 0.092),
        "coat": SLATE_CHARCOAL, "legs": WARM_TERRACOTTA, "prop": "dumbbells",
        "arm_l": (+0.095, +0.088, 0.370), "arm_r": (+0.095, -0.088, 0.370),
    },
    # 12: Apothecary Gardener — leaning gently south of pond with warm brass watering can
    {
        "id": "12_apothecary_gardener", "pose": "stand", "pos": (-4.62, -6.92, 0.750),
        "height": 0.60, "yaw": 2.30, "stride": 0.032, "lean_x": 0.026, "hem_frac": 0.215,
        "coat": SAGE_JACKET, "legs": SOFT_STONE, "prop": "watering_can",
        "arm_l": (-0.020, +0.090, 0.290), "arm_r": (+0.112, -0.078, 0.292), "head_pitch": 0.14,
    },
    # 13: East Ridge Photographer — framing shot behind Pivot_1TP_CameraTripod (d_codex=0.480m)
    {
        "id": "13_east_photographer", "pose": "stand", "pos": (5.022, -0.167, 1.650),
        "height": 0.62, "yaw": +0.4700, "stride": 0.028, "stance_y": 0.042, "lean_x": 0.018, "hem_frac": 0.200,
        "coat": WARM_CEDAR_COAT, "legs": SLATE_CHARCOAL, "scarf": OCHRE_SCARF,
        "arm_l": (+0.136, +0.052, 0.516), "arm_r": (+0.136, -0.052, 0.526), "head_pitch": -0.04,
    },
    # 14: IELTS Rooftop Stargazer — seated on bench Slat 1 (y=+5.155, seat_z=8.542) gazing skyward
    {
        "id": "14_rooftop_stargazer", "pose": "sit", "pos": (-4.660, +5.155, 8.300), "seat_z": 8.542,
        "height": 0.60, "yaw": -1.5708, "lean_x": -0.006,
        "coat": INDIGO_HAORI, "legs": DARK_ESPRESSO, "scarf": OCHRE_SCARF,
        "arm_l": (+0.068, +0.094, 0.342), "arm_r": (+0.126, -0.068, 0.432), "head_pitch": -0.26,
    },
    # 15: Onsen Waterfall Hiker — south of thermal stream kerb with grounded slender cedar staff
    {
        "id": "15_waterfall_hiker", "pose": "stand", "pos": (-11.420, -0.340, 1.650),
        "height": 0.62, "yaw": +2.5500, "stride": 0.034, "lean_x": 0.014, "hem_frac": 0.220,
        "coat": SAGE_JACKET, "legs": DARK_ESPRESSO, "scarf": WARM_TERRACOTTA, "prop": "walking_staff",
        "arm_l": (+0.106, +0.088, 0.340), "arm_r": (-0.025, -0.095, 0.285), "head_pitch": -0.04,
    },
    # 16: South Jetty Arch Greeter — raised welcoming wave greeting visitors emerging from pierhead arch
    {
        "id": "16_jetty_greeter", "pose": "stand", "pos": (+0.840, -7.720, 0.750),
        "height": 0.61, "yaw": -2.1800, "stride": 0.022, "lean_x": 0.010, "hem_frac": 0.195,
        "coat": WARM_TERRACOTTA, "legs": SLATE_CHARCOAL, "scarf": IVORY_LINEN,
        "arm_l": (+0.018, +0.090, 0.295), "arm_r": (+0.072, -0.145, 0.548), "head_pitch": -0.04,
    },
)


def _build_all_figures(col_props: bpy.types.Collection) -> bpy.types.Object:
    """Merge all 16 vertex-colored architectural maquette figures into 1 static mesh."""
    bm = bmesh.new()
    for spec in FIGURE_SPECS:
        pose = spec["pose"]
        if pose == "stand":
            _build_standing_figure(bm, spec)
        elif pose == "sit":
            _build_seated_figure(bm, spec)
        elif pose == "seiza":
            _build_seiza_figure(bm, spec)

    obj = ck.bmesh_to_object(
        bm, "Props_Maquette_Figures", "Mat_Miniature_Enamel", col_props, uv_scale=1.0, smooth=False
    )
    me = obj.data
    if me.color_attributes and "Color" in me.color_attributes:
        idx = me.color_attributes.find("Color")
        me.color_attributes.active_color = me.color_attributes["Color"]
        me.color_attributes.active_color_index = idx
        me.color_attributes.render_color_index = idx
    return obj


def _build_hq_bistro(col_props: bpy.types.Collection) -> list[bpy.types.Object]:
    """Build HQ East Terrace round travertine bistro table, 2 slim café chairs & 2 espresso cups."""
    deck_z = 2.800
    bm_bronze = bmesh.new()
    bm_trav = bmesh.new()

    # 1. Round Bistro Table at (3.18, -1.52) on HQ East Deck (top z = 3.100m)
    tx, ty = 3.18, -1.52
    ck.add_cylinder(bm_bronze, 0.095, 0.072, 0.022, 6, (tx, ty, deck_z + GROUND_GAP + 0.011))
    ck.add_box(bm_bronze, (0.026, 0.026, 0.252), (tx, ty, deck_z + GROUND_GAP + 0.146))
    ck.add_cylinder(bm_trav, 0.175, 0.175, 0.026, 10, (tx, ty, 3.087))

    # 2 tiny flared porcelain espresso cups seated cleanly at table_top + GROUND_GAP (z = 3.102m)
    for cx, cy in ((3.13, -1.61), (3.23, -1.43)):
        ck.add_cylinder(bm_trav, 0.014, 0.021, 0.032, 5, (cx, cy, 3.100 + GROUND_GAP + 0.016))

    # 2. Two Slim Bronze/Travertine Café Chairs at (3.18, -1.86) facing +Y & (3.18, -1.18) facing -Y
    for cy_chair, face_sign in ((-1.86, +1.0), (-1.18, -1.0)):
        front_y = cy_chair + face_sign * 0.086
        rear_y = cy_chair - face_sign * 0.094
        back_y = cy_chair - face_sign * 0.106
        for dx in (-0.088, +0.088):
            # Slim front leg (z = 2.802..2.951)
            ck.add_box(bm_bronze, (0.018, 0.018, 0.149), (tx + dx, front_y, deck_z + GROUND_GAP + 0.0745))
            # Tall rear leg continuing smoothly up as backrest stile (z = 2.802..3.156)
            ck.add_box(bm_bronze, (0.018, 0.018, 0.354), (tx + dx, rear_y, deck_z + GROUND_GAP + 0.177))
        # Contoured honed travertine seat cushion (top exact z = 2.975m) & slim backrest pad
        ck.add_box(bm_trav, (0.210, 0.200, 0.024), (tx, cy_chair, 2.963))
        ck.add_box(bm_trav, (0.204, 0.020, 0.082), (tx, back_y, 3.112), (face_sign * 0.08, 0.0, 0.0))

    bronze_obj = ck.bmesh_to_object(bm_bronze, "Props_HQ_Bistro_Bronze", "Mat_Bronze_Frame", col_props, uv_scale=0.9)
    trav_obj = ck.bmesh_to_object(bm_trav, "Props_HQ_Bistro_Travertine", "Mat_Travertine_Wall", col_props, uv_scale=0.9, smooth=False)
    return [bronze_obj, trav_obj]


def build_figures(contract: dict | None = None) -> list[bpy.types.Object]:
    """Build 16 grounded architectural maquette figures & HQ terrace bistro set in Col_Props."""
    _ = contract
    _clear_previous_figures()
    col_props = ck.get_or_create_collection("Col_Props")
    created: list[bpy.types.Object] = [_build_all_figures(col_props)]
    created.extend(_build_hq_bistro(col_props))
    ck.apply_all_transforms(created)
    return created


build = build_figures


def _verify_in_full_scene() -> None:
    """Self-test against full V1-V4 island builders: budget, manifold, enamel, grounding & BVH."""
    from mathutils.bvhtree import BVHTree
    import build_east_wing, build_foliage_props, build_hq_hub, build_terrain, build_west_wing
    import v2_codex_props, v2_creatures, v2_hq_interior, v2_ielts_interior, v2_jp_interior
    import v2_maritime, v2_traffic, v2_west_interior
    import v3_arch_jewels, v3_coastal_flora, v3_harbor_story

    try:
        import v4_island_craft
    except ImportError:
        v4_island_craft = None

    bpy.ops.wm.read_factory_settings(use_empty=True)
    contract = ck.load_contract()
    for mod in (build_terrain, build_hq_hub, build_east_wing, build_west_wing, build_foliage_props):
        mod.build(contract)
    v2_hq_interior.build_hq_interior(contract)
    v2_jp_interior.build_jp_interior(contract)
    v2_ielts_interior.build_ielts_interior(contract)
    v2_west_interior.build_west_interior(contract)
    v2_maritime.build_maritime(contract)
    v2_traffic.build_traffic(contract)
    v2_creatures.build_shoreline_wildlife_props(contract)
    v2_codex_props.build_codex_props(contract)
    v3_harbor_story.build_harbor_story(contract)
    v3_arch_jewels.build_arch_jewels(contract)
    v3_coastal_flora.build_coastal_flora(contract)
    if v4_island_craft is not None:
        v4_island_craft.build_island_craft(contract)

    existing_meshes = [o for o in bpy.data.objects if o.type == "MESH" and o.data and len(o.data.polygons) > 0]
    created = build_figures(contract)
    bpy.context.view_layer.update()

    total_tris, nm_total, degen_total = 0, 0, 0
    for obj in created:
        me = obj.data
        me.calc_loop_triangles()
        tris = len(me.loop_triangles)
        total_tris += tris
        assert len(me.uv_layers) >= 1 and me.uv_layers[0].name == "UVMap", f"Missing UVMap on {obj.name}"
        bm = bmesh.new()
        bm.from_mesh(me)
        nm = sum(1 for e in bm.edges if not e.is_manifold)
        dg = sum(1 for f in bm.faces if f.calc_area() < 1e-7)
        bm.free()
        nm_total += nm
        degen_total += dg
        print(f"  [mesh] {obj.name:<28} tris={tris:4d}  nm={nm}  dg={dg}  mat={me.materials[0].name}")

    # Verify 0 unpainted enamel loops on Props_Maquette_Figures
    fig_obj = bpy.data.objects["Props_Maquette_Figures"]
    ca = fig_obj.data.color_attributes["Color"]
    unpainted = sum(
        1 for d in ca.data
        if d.color[3] < 0.99 or (d.color[0] + d.color[1] + d.color[2]) <= 0.005 or (d.color[0] > 0.99 and d.color[1] > 0.99 and d.color[2] > 0.99)
    )
    print(f"  [enamel] loops={len(ca.data)} unpainted={unpainted}")

    # Raycast grounding check & full-scene BVH overlap check (including self-to-bistro!)
    dg = bpy.context.evaluated_depsgraph_get()
    scene_bvhs = [(o.name, o.matrix_world.copy(), o.matrix_world.inverted(), BVHTree.FromObject(o, dg)) for o in existing_meshes]
    bistro_objs = [o for o in created if o.name.startswith("Props_HQ_Bistro_")]
    ground_bvhs = scene_bvhs + [
        (o.name, o.matrix_world.copy(), o.matrix_world.inverted(), BVHTree.FromObject(o, dg)) for o in bistro_objs
    ]
    all_overlaps: list[tuple[str, str, int]] = []
    for obj in created:
        obvh = BVHTree.FromObject(obj, dg)
        for sname, _, _, sbvh in scene_bvhs:
            ov = obvh.overlap(sbvh)
            if ov:
                all_overlaps.append((obj.name, sname, len(ov)))
    fig_bvh = BVHTree.FromObject(fig_obj, dg)
    for bobj in bistro_objs:
        ov = fig_bvh.overlap(BVHTree.FromObject(bobj, dg))
        if ov:
            all_overlaps.append((fig_obj.name, bobj.name, len(ov)))

    # Verify clearance from all outdoor ambient pivots (incl. Wave 3 Codex props)
    codex_pivs = {
        p["name"]: Vector(p["blenderPos"])
        for p in contract.get("ambientPivots", [])
        if p["name"] in ("Pivot_Jetty_HarborBell", "Pivot_Plaza_CompassNeedle", "Pivot_1TP_CameraTripod", "Pivot_Workout_Guitar")
    }
    min_codex_d = 99.0
    for spec in FIGURE_SPECS:
        fp = Vector(spec["pos"])
        nearest_d, nearest_p = 99.0, ""
        for pname, pp in codex_pivs.items():
            d_xy = math.hypot(fp.x - pp.x, fp.y - pp.y)
            if d_xy < nearest_d:
                nearest_d, nearest_p = d_xy, pname
            assert d_xy >= 0.45, f"Figure {spec['id']} too close to {pname}: {d_xy:.3f}m"
        min_codex_d = min(min_codex_d, nearest_d)
        print(f"  [codex]  {spec['id']:<22} d_codex={nearest_d:.3f}m ({nearest_p})")

    # Per-figure raycast gap verification (<= 5mm Gate-A redline)
    max_gap = 0.0
    for spec in FIGURE_SPECS:
        org = Vector(spec["pos"])
        yaw = float(spec["yaw"])
        s = float(spec["height"]) / 0.62
        checks = []
        if spec["pose"] == "stand":
            st = float(spec.get("stride", 0.03)) * s
            sy = float(spec.get("stance_y", 0.038)) * s
            checks.append(("footL", _to_world(org, yaw, (+st, +sy, float(spec.get("dz_l", 0.0)) + GROUND_GAP))))
            checks.append(("footR", _to_world(org, yaw, (-st, -sy, float(spec.get("dz_r", 0.0)) + GROUND_GAP))))
            if spec.get("prop") == "walking_staff":
                checks.append(("staff", _to_world(org, yaw, (0.128 * s, +0.092 * s, GROUND_GAP))))
        elif spec["pose"] == "sit":
            checks.append(("seat", Vector((org.x, org.y, float(spec["seat_z"]) + GROUND_GAP))))
            checks.append(("feet", _to_world(org, yaw, (float(spec.get("foot_x", 0.138)) * s, 0.0, GROUND_GAP))))
        else:
            checks.append(("knees", Vector((org.x, org.y, org.z + GROUND_GAP))))
        for tag, pt in checks:
            best_z, best_n = -99.0, None
            probe_top = Vector((pt.x, pt.y, pt.z + 0.03))
            for sname, mw, mwi, sbvh in ground_bvhs:
                loc, *_ = sbvh.ray_cast(mwi @ probe_top, (mwi.to_3x3() @ Vector((0, 0, -1))).normalized())
                if loc is not None:
                    wz = (mw @ loc).z
                    if wz <= pt.z + 0.025 and wz > best_z:
                        best_z, best_n = wz, sname
            gap = abs(pt.z - best_z)
            max_gap = max(max_gap, gap)
            print(f"  [ground] {spec['id']:<22} {tag:<5} pt_z={pt.z:.4f} surf_z={best_z:.4f} gap={gap:.4f}m ({best_n})")
            assert gap <= 0.005, f"Grounding gap > 0.005m on {spec['id']} {tag}: {gap:.4f}m"

    v4_tag = "loaded" if v4_island_craft is not None else "standalone"
    print(
        f"[v2_figures] SUMMARY: figs={len(FIGURE_SPECS)} meshes={len(created)} tris={total_tris}/2000 "
        f"nm={nm_total} dg={degen_total} unpainted={unpainted} max_gap={max_gap:.4f}m "
        f"min_codex={min_codex_d:.3f}m v4_craft={v4_tag} overlaps={all_overlaps}"
    )
    assert (
        len(FIGURE_SPECS) == 16
        and len(created) == 3
        and total_tris <= 2000
        and nm_total == 0
        and degen_total == 0
        and unpainted == 0
        and max_gap <= 0.005
        and min_codex_d >= 0.45
        and not all_overlaps
    )


if __name__ == "__main__":
    _verify_in_full_scene()
