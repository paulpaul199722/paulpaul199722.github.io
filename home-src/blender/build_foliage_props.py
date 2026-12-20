"""Wave 2 Builder #10 — Island Botanical Foliage, Basalt Boulders, Site Furniture & Moored Skiff.

Populates ChillPark Personal HQ Island with sculpted Japanese black pines, specimen sakura/maple
trees (`COLOR_0` seasonal/wind shader attributes + spherical canopy normals), boxwood shrubs,
coastal reeds, stratified basalt boulders, bronze garden bollards, cedar-basalt benches, carved
stone tōrō lanterns, jetty mooring cleats, and the moored harbor skiff (`Pivot_Dock_Boat`).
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

import common_kit  # noqa: E402

UV_QUADRANTS = {
    "pine": (0.014, 0.486, 0.514, 0.986),    # Q0 TL: Black Pine
    "maple": (0.514, 0.986, 0.514, 0.986),   # Q1 TR: Sakura / Maple
    "shrub": (0.014, 0.486, 0.014, 0.486),   # Q2 BL: Boxwood Shrub
    "reed": (0.514, 0.986, 0.014, 0.486),    # Q3 BR: Coastal Reeds
}


def _det_hash(idx: int, salt: int = 0) -> float:
    x = math.sin(idx * 12.9898 + salt * 78.233 + 0.317) * 43758.5453
    return x - math.floor(x)


def _ensure_foliage_material() -> bpy.types.Material:
    """Return Mat_Foliage_Atlas configured for crisp glTF MASK alphaCutoff=0.45."""
    mat = common_kit.get_material("Mat_Foliage_Atlas")
    nt = mat.node_tree
    if nt.nodes.get("CP_AlphaMask") is None:
        bsdf = nt.nodes["Principled BSDF"]
        tex = next((n for n in nt.nodes if n.type == "TEX_IMAGE"), None)
        if tex is not None:
            gate = nt.nodes.new("ShaderNodeMath")
            gate.name = "CP_AlphaMask"
            gate.operation = "GREATER_THAN"
            gate.inputs[1].default_value = 0.45
            gate.location = (-160, -40)
            nt.links.new(tex.outputs["Alpha"], gate.inputs[0])
            nt.links.new(gate.outputs["Value"], bsdf.inputs["Alpha"])
    return mat


def _cubic_bezier(p0: Vector, p1: Vector, p2: Vector, p3: Vector, t: float) -> tuple[Vector, Vector]:
    u = 1.0 - t
    pos = (u**3) * p0 + 3.0 * (u**2) * t * p1 + 3.0 * u * (t**2) * p2 + (t**3) * p3
    tan = 3.0 * (u**2) * (p1 - p0) + 6.0 * u * t * (p2 - p1) + 3.0 * (t**2) * (p3 - p2)
    if tan.length < 1e-6:
        tan = Vector((0.0, 0.0, 1.0))
    return pos, tan.normalized()


def _add_bezier_limb(
    bm: bmesh.types.BMesh,
    pts: tuple[Vector, Vector, Vector, Vector],
    r_start: float,
    r_end: float,
    rings: int = 8,
    segs: int = 7,
    flare_root: float = 0.0,
) -> None:
    """Append a smooth parallel-transport tapered Bezier limb as a closed manifold solid."""
    p0, p1, p2, p3 = pts
    ring_verts: list[list[bmesh.types.BMVert]] = []
    prev_t = None
    normal = Vector((1.0, 0.0, 0.0))

    for i in range(rings + 1):
        t = i / rings
        pos, tan = _cubic_bezier(p0, p1, p2, p3, t)
        if prev_t is None:
            ref = Vector((0.0, 1.0, 0.0)) if abs(tan.x) > 0.85 else Vector((1.0, 0.0, 0.0))
            normal = (ref - tan * ref.dot(tan)).normalized()
        else:
            axis = prev_t.cross(tan)
            if axis.length > 1e-6:
                angle = math.acos(max(-1.0, min(1.0, prev_t.dot(tan))))
                normal = (Matrix.Rotation(angle, 3, axis.normalized()) @ normal).normalized()
            normal = (normal - tan * normal.dot(tan)).normalized()
        prev_t = tan
        binorm = tan.cross(normal).normalized()

        rad = r_start * ((1.0 - t) ** 0.82) + r_end * (t**0.82)
        loop: list[bmesh.types.BMVert] = []
        for s in range(segs):
            ang = 2.0 * math.pi * s / segs
            lobe = 1.0 + flare_root * ((1.0 - min(t / 0.28, 1.0)) ** 2) * (0.55 + 0.45 * math.cos(ang * 4.0))
            rv = rad * lobe
            v_pos = pos + (math.cos(ang) * normal + math.sin(ang) * binorm) * rv
            loop.append(bm.verts.new(v_pos))
        ring_verts.append(loop)

    for i in range(rings):
        r0, r1 = ring_verts[i], ring_verts[i + 1]
        for s in range(segs):
            sn = (s + 1) % segs
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))

    # Clean manifold end caps (fan around center vertex for zero non-planar distortion)
    bot_c = bm.verts.new(p0 - prev_t * 0.0 if rings == 0 else _cubic_bezier(p0, p1, p2, p3, 0.0)[0])
    for s in range(segs):
        sn = (s + 1) % segs
        bm.faces.new((bot_c, ring_verts[0][sn], ring_verts[0][s]))

    top_pos, top_tan = _cubic_bezier(p0, p1, p2, p3, 1.0)
    top_c = bm.verts.new(top_pos + top_tan * (r_end * 0.45))
    for s in range(segs):
        sn = (s + 1) % segs
        bm.faces.new((ring_verts[-1][s], ring_verts[-1][sn], top_c))


class _FoliageBuilder:
    """Builds cambered 3D botanical alpha-card meshes with UV0, COLOR_0, and spherical normals."""

    def __init__(self) -> None:
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int, int] | tuple[int, int, int]] = []
        self.face_uvs: list[list[tuple[float, float]]] = []
        self.face_cols: list[list[tuple[float, float, float, float]]] = []
        self.vert_normals: list[Vector] = []

    def add_cambered_card(
        self,
        center: Vector,
        rot: Euler,
        width: float,
        height: float,
        camber: float,
        quadrant: str,
        canopy_origin: Vector,
        deciduous: float,
        sakura: float,
        card_seed: float,
        wind_base: float,
        wind_tip: float,
    ) -> None:
        """Append a 2x2 cambered 4-quad (8-tri) cupped leaf rosette card."""
        u0, u1, v0, v1 = UV_QUADRANTS[quadrant]
        um, vm = 0.5 * (u0 + u1), 0.5 * (v0 + v1)
        mat = Matrix.Translation(center) @ rot.to_matrix().to_4x4()

        # 3x3 grid of local vertices: gently arched dome so edge-on views stay lush
        grid_uv = [(u0, v0), (um, v0), (u1, v0), (u0, vm), (um, vm), (u1, vm), (u0, v1), (um, v1), (u1, v1)]
        grid_xy = [
            (-0.5, -0.5), (0.0, -0.5), (0.5, -0.5),
            (-0.5, 0.0), (0.0, 0.0), (0.5, 0.0),
            (-0.5, 0.5), (0.0, 0.5), (0.5, 0.5),
        ]
        base_idx = len(self.verts)
        v_winds: list[float] = []
        for lx, ly in grid_xy:
            dz = camber * (1.0 - 2.2 * (lx * lx + ly * ly))
            wp = mat @ Vector((lx * width, ly * height, dz))
            self.verts.append(wp)
            rel = wp - canopy_origin
            sph_n = Vector((rel.x, rel.y, rel.z * 0.85 + 0.32))
            self.vert_normals.append(sph_n.normalized() if sph_n.length > 1e-5 else Vector((0.0, 0.0, 1.0)))
            t_v = lx * 0.0 + (ly + 0.5)
            v_winds.append(max(0.2, min(1.0, wind_base + (wind_tip - wind_base) * t_v)))

        quads = [(0, 1, 4, 3), (1, 2, 5, 4), (3, 4, 7, 6), (4, 5, 8, 7)]
        seed_clamped = max(0.05, min(0.95, card_seed))
        for q in quads:
            self.faces.append((base_idx + q[0], base_idx + q[1], base_idx + q[2], base_idx + q[3]))
            self.face_uvs.append([grid_uv[i] for i in q])
            self.face_cols.append([(deciduous, sakura, seed_clamped, v_winds[i]) for i in q])

    def add_reed_blade_card(
        self,
        root_pos: Vector,
        yaw: float,
        tilt: float,
        width: float,
        height: float,
        card_seed: float,
    ) -> None:
        """Append a curved 3-segment (6-tri) coastal reed frond card fanning upward from root_pos."""
        u0, u1, v0, v1 = UV_QUADRANTS["reed"]
        rot_z = Matrix.Rotation(yaw, 4, "Z")
        base_idx = len(self.verts)
        levels = [
            (0.0, v0, 0.62, 0.00, 0.20),
            (0.36, v0 + 0.38 * (v1 - v0), 0.88, 0.07 * tilt, 0.50),
            (0.72, v0 + 0.74 * (v1 - v0), 1.00, 0.20 * tilt, 0.80),
            (1.00, v1, 0.82, 0.38 * tilt, 0.98),
        ]
        winds: list[float] = []
        uvs_ring: list[tuple[float, float]] = []
        for frac, vv, w_scale, lean, w_val in levels:
            for side, uu in ((-0.5, u0), (0.5, u1)):
                local = Vector((side * width * w_scale, lean * height, frac * height))
                wp = root_pos + (rot_z @ local)
                self.verts.append(wp)
                n_vec = (rot_z @ Vector((side * 0.35, 0.45, 0.85))).normalized()
                self.vert_normals.append(n_vec)
                winds.append(w_val)
                uvs_ring.append((uu, vv))

        seed_clamped = max(0.05, min(0.95, card_seed))
        for r in range(3):
            i0 = base_idx + r * 2
            q = (i0, i0 + 1, i0 + 3, i0 + 2)
            self.faces.append(q)
            self.face_uvs.append([uvs_ring[r * 2], uvs_ring[r * 2 + 1], uvs_ring[r * 2 + 3], uvs_ring[r * 2 + 2]])
            self.face_cols.append(
                [
                    (0.0, 0.0, seed_clamped, winds[r * 2]),
                    (0.0, 0.0, seed_clamped, winds[r * 2 + 1]),
                    (0.0, 0.0, seed_clamped, winds[r * 2 + 3]),
                    (0.0, 0.0, seed_clamped, winds[r * 2 + 2]),
                ]
            )

    def to_object(self, name: str, col: bpy.types.Collection) -> bpy.types.Object:
        me = bpy.data.meshes.new(name)
        me.from_pydata([tuple(v) for v in self.verts], [], self.faces)
        me.update()

        uv_layer = me.uv_layers.new(name="UVMap")
        ca = me.color_attributes.new(name="Color", type="BYTE_COLOR", domain="CORNER")
        me.color_attributes.active_color = ca
        me.color_attributes.render_color_index = 0

        loop_normals: list[Vector] = [Vector((0.0, 0.0, 1.0))] * len(me.loops)
        for fi, poly in enumerate(me.polygons):
            f_uv = self.face_uvs[fi]
            f_col = self.face_cols[fi]
            for k, li in enumerate(poly.loop_indices):
                uv_layer.data[li].uv = f_uv[k]
                ca.data[li].color = f_col[k]
                vi = me.loops[li].vertex_index
                loop_normals[li] = self.vert_normals[vi]

        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        me.normals_split_custom_set(loop_normals)

        obj = bpy.data.objects.new(name, me)
        obj.data.materials.append(_ensure_foliage_material())
        common_kit.link_to_collection(obj, col)
        return obj


def _build_sculpted_tree(
    idx: int,
    name_stem: str,
    origin: Sequence[float],
    height: float,
    lean_xy: tuple[float, float],
    species: str,
    col_props: bpy.types.Collection,
    col_foliage: bpy.types.Collection,
) -> list[bpy.types.Object]:
    """Build a wind-sculpted tree trunk + forked limbs (Col_Props) & cambered rosette crown (Col_Foliage)."""
    ox, oy, oz = float(origin[0]), float(origin[1]), float(origin[2])
    lx, ly = lean_xy
    bm = bmesh.new()

    p0 = Vector((ox, oy, oz - 0.06))
    p1 = Vector((ox + lx * 0.18, oy + ly * 0.18, oz + height * 0.34))
    p2 = Vector((ox + lx * 0.68, oy + ly * 0.62, oz + height * 0.70))
    p3 = Vector((ox + lx, oy + ly, oz + height))
    r_base = 0.155 if species == "pine" else 0.135
    _add_bezier_limb(bm, (p0, p1, p2, p3), r_base, 0.036, rings=10, segs=8, flare_root=0.38)

    fb = _FoliageBuilder()
    deciduous = 0.0 if species == "pine" else 1.0
    sakura = 1.0 if species == "sakura" else 0.0
    quad = "pine" if species == "pine" else "maple"

    pad_centers: list[tuple[Vector, float, float]] = [(p3, 0.72, 0.92)]
    n_limbs = 5 if species == "pine" else 6
    base_yaw = math.atan2(ly, lx) if (abs(lx) + abs(ly)) > 1e-3 else 0.4

    for b in range(n_limbs):
        t_attach = 0.46 + 0.44 * (b / max(1, n_limbs - 1))
        b_start, b_tan = _cubic_bezier(p0, p1, p2, p3, t_attach)
        b_ang = base_yaw + (b - (n_limbs - 1) * 0.5) * 1.18 + (_det_hash(idx * 17 + b, 3) - 0.5) * 0.35
        reach = (0.72 + 0.38 * (1.0 - t_attach * 0.5)) * (height / 3.0)
        rise = (0.24 if species == "pine" else 0.48) * reach
        dx, dy = math.cos(b_ang) * reach, math.sin(b_ang) * reach

        bp0 = b_start - b_tan * 0.03
        bp1 = b_start + Vector((dx * 0.35, dy * 0.35, rise * 0.55))
        bp2 = b_start + Vector((dx * 0.75, dy * 0.75, rise * 0.85))
        bp3 = b_start + Vector((dx, dy, rise))
        r0 = r_base * (0.52 - 0.20 * t_attach)
        _add_bezier_limb(bm, (bp0, bp1, bp2, bp3), r0, 0.022, rings=6, segs=6, flare_root=0.0)
        pad_centers.append((bp3, 0.58 + 0.16 * (1.0 - t_attach), 0.62 + 0.32 * t_attach))

    card_counter = 0
    for pad_pos, pad_radius, wind_tip in pad_centers:
        n_cards = 6 if species == "pine" else 8
        for c in range(n_cards):
            h1 = _det_hash(idx * 97 + card_counter, 11)
            h2 = _det_hash(idx * 97 + card_counter, 23)
            h3 = _det_hash(idx * 97 + card_counter, 37)
            card_counter += 1
            ang = 2.0 * math.pi * c / n_cards + h1 * 0.55
            rad = pad_radius * (0.24 + 0.52 * h2)
            dz = (h3 - 0.42) * (0.16 if species == "pine" else 0.34)
            c_pos = pad_pos + Vector((math.cos(ang) * rad, math.sin(ang) * rad, dz))
            pitch = (0.26 if species == "pine" else 0.52) * (0.5 + h2 * 0.8)
            roll = (h1 - 0.5) * 0.48
            rot = Euler((pitch * math.sin(ang), -pitch * math.cos(ang) + roll, ang + h3 * 1.2), "XYZ")
            w_card = pad_radius * (0.95 + 0.28 * h1)
            h_card = w_card * (0.82 if species == "pine" else 0.96)
            seed = 0.06 + 0.88 * ((card_counter * 0.61803398875 + idx * 0.19) % 1.0)
            fb.add_cambered_card(
                center=c_pos,
                rot=rot,
                width=w_card,
                height=h_card,
                camber=0.085 if species == "pine" else 0.10,
                quadrant=quad,
                canopy_origin=pad_pos - Vector((0.0, 0.0, 0.18)),
                deciduous=deciduous,
                sakura=sakura,
                card_seed=seed,
                wind_base=max(0.22, wind_tip - 0.28),
                wind_tip=min(1.0, wind_tip),
            )

    trunk_obj = common_kit.bmesh_to_object(
        bm, f"Tree_{name_stem}_Trunk", "Mat_Oak_Deck", col_props, uv_scale=0.9, smooth=True
    )
    canopy_obj = fb.to_object(f"Foliage_{name_stem}_Canopy", col_foliage)
    return [trunk_obj, canopy_obj]


def _build_shrubs_and_reeds(col_foliage: bpy.types.Collection) -> list[bpy.types.Object]:
    """Build 12 manicured boxwood karikomi shrub clusters and 16 coastal/brook reed tufts."""
    shrub_specs = [
        (-3.20, -2.55, 2.55, 0.46),
        (3.95, -2.35, 2.55, 0.44),
        (-2.55, 2.60, 2.55, 0.48),
        (2.65, 2.58, 2.55, 0.45),
        (-1.55, 5.85, 3.10, 0.42),
        (-3.80, 8.55, 3.10, 0.44),
        (-10.65, 3.25, 1.65, 0.52),
        (-4.65, 1.45, 1.65, 0.46),
        (4.55, 3.55, 1.65, 0.46),
        (10.35, -0.95, 1.65, 0.50),
        (-3.65, -5.60, 0.75, 0.48),
        (3.75, -5.55, 0.75, 0.48),
    ]
    fb_shrub = _FoliageBuilder()
    s_idx = 0
    for ci, (sx, sy, sz, sr) in enumerate(shrub_specs):
        mound_origin = Vector((sx, sy, sz + sr * 0.28))
        for k in range(8):
            h1 = _det_hash(ci * 31 + k, 5)
            h2 = _det_hash(ci * 31 + k, 13)
            s_idx += 1
            ang = 2.0 * math.pi * k / 8.0 + h1 * 0.45
            rad = sr * (0.18 + 0.42 * h2) if k < 6 else sr * 0.12
            cz = sz + sr * (0.34 if k < 6 else 0.52) + (h1 - 0.5) * 0.06
            c_pos = Vector((sx + math.cos(ang) * rad, sy + math.sin(ang) * rad, cz))
            tilt = 0.52 if k < 6 else 0.22
            rot = Euler((tilt * math.sin(ang), -tilt * math.cos(ang), ang + h2), "XYZ")
            seed = 0.07 + 0.86 * ((s_idx * 0.618034) % 1.0)
            fb_shrub.add_cambered_card(
                center=c_pos,
                rot=rot,
                width=sr * 1.05,
                height=sr * 0.88,
                camber=0.075,
                quadrant="shrub",
                canopy_origin=mound_origin,
                deciduous=0.0,
                sakura=0.0,
                card_seed=seed,
                wind_base=0.20,
                wind_tip=0.46,
            )

    reed_specs = [
        (-8.85, 0.15, 1.65, 0.68),
        (-6.15, 0.10, 1.65, 0.64),
        (-8.45, -2.55, 0.75, 0.74),
        (-5.25, -2.45, 0.75, 0.66),
        (-9.50, -4.60, 0.75, 0.76),
        (-8.20, -7.15, 0.75, 0.72),
        (-4.75, -7.55, 0.75, 0.68),
        (-9.95, -2.25, 0.75, 0.70),
        (-11.05, -3.15, 0.04, 0.82),
        (-3.15, -8.70, 0.04, 0.78),
        (3.15, -8.55, 0.04, 0.80),
        (4.60, -7.45, 0.75, 0.68),
        (8.35, -6.75, 0.75, 0.72),
        (9.75, -5.15, 0.75, 0.74),
        (9.85, -2.15, 0.75, 0.68),
        (11.15, -3.65, 0.04, 0.82),
    ]
    fb_reed = _FoliageBuilder()
    r_idx = 0
    for ti, (rx, ry, rz, rh) in enumerate(reed_specs):
        for b in range(6):
            h1 = _det_hash(ti * 29 + b, 7)
            h2 = _det_hash(ti * 29 + b, 19)
            r_idx += 1
            yaw = 2.0 * math.pi * b / 6.0 + h1 * 0.5
            off = 0.09 * h2
            root = Vector((rx + math.cos(yaw) * off, ry + math.sin(yaw) * off, rz - 0.04))
            seed = 0.06 + 0.88 * ((r_idx * 0.618034) % 1.0)
            fb_reed.add_reed_blade_card(
                root_pos=root,
                yaw=yaw,
                tilt=0.45 + 0.45 * h1,
                width=0.38 + 0.10 * h2,
                height=rh * (0.86 + 0.26 * h2),
                card_seed=seed,
            )

    return [
        fb_shrub.to_object("Foliage_Boxwood_Shrubs", col_foliage),
        fb_reed.to_object("Foliage_Coastal_Reeds", col_foliage),
    ]


def _build_boulders(col_props: bpy.types.Collection) -> list[bpy.types.Object]:
    """Sculpt 18 stratified volcanic basalt boulders firmly embedded -0.12m into ground."""
    boulder_specs = [
        (-9.85, -4.10, 0.75, 0.78, 0.56, 0.3),
        (-11.00, -2.95, 0.00, 0.92, 0.68, 1.1),
        (-9.35, -5.55, 0.75, 0.58, 0.36, 2.0),
        (-7.45, -7.35, 0.75, 0.66, 0.42, 0.8),
        (-10.75, 1.85, 1.65, 0.86, 0.66, 1.7),
        (-10.70, 4.15, 1.65, 0.72, 0.50, 2.5),
        (-8.95, -0.35, 1.65, 0.58, 0.40, 0.5),
        (-9.30, -2.05, 0.75, 0.64, 0.44, 1.4),
        (-5.85, 8.25, 3.10, 0.74, 0.54, 2.2),
        (-0.20, 8.35, 3.10, 0.70, 0.48, 0.9),
        (3.90, 2.55, 2.55, 0.68, 0.46, 1.8),
        (10.90, 0.75, 1.65, 0.78, 0.56, 2.7),
        (10.35, -1.25, 1.65, 0.56, 0.35, 0.4),
        (4.55, 0.30, 1.65, 0.62, 0.42, 1.3),
        (9.85, -4.75, 0.75, 0.76, 0.52, 2.1),
        (11.10, -3.45, 0.00, 0.88, 0.64, 0.7),
        (-3.25, -8.45, 0.00, 0.74, 0.50, 1.6),
        (3.75, -7.95, 0.00, 0.70, 0.46, 2.4),
    ]
    objs: list[bpy.types.Object] = []
    for i, (bx, by, tier_z, rx, hz, yaw) in enumerate(boulder_specs):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
        rot_m = Matrix.Rotation(yaw, 3, "Z")
        for v in bm.verts:
            p = v.co.copy()
            # Columnar hexagonal cleavage + horizontal volcanic strata shelves
            ang = math.atan2(p.y, p.x)
            facet = 0.88 + 0.12 * math.cos(ang * 5.0 + _det_hash(i, 1) * 6.28)
            strata = 1.0 - 0.09 * abs(math.sin(p.z * 5.5 + i * 0.7))
            n1 = 0.90 + 0.20 * _det_hash(i * 41 + int((p.x + 2.0) * 7.0) * 13 + int((p.y + 2.0) * 7.0), 9)
            sx = p.x * rx * facet * strata * n1
            sy = p.y * (rx * 0.82) * facet * strata * n1
            if p.z < 0.0:
                sz = max(-0.12, p.z * 0.18 - 0.04)
            else:
                # Subtle flat upper terrace shelf on volcanic stone
                sz = (p.z**0.78) * hz * (0.92 + 0.12 * math.cos(ang * 3.0))
            v.co = Vector((bx, by, tier_z)) + (rot_m @ Vector((sx, sy, sz)))
            if p.z < -0.32:
                v.co.z = tier_z - 0.12
        objs.append(
            common_kit.bmesh_to_object(
                bm, f"Boulder_Basalt_{i + 1:02d}", "Mat_Basalt_Plinth", col_props, uv_scale=0.65, smooth=False
            )
        )
    return objs


def _build_bollards(
    col_props: bpy.types.Collection, col_emissive: bpy.types.Collection
) -> list[bpy.types.Object]:
    """Build 10 slim blackened-bronze garden bollard lights + warm 2500K optical cores."""
    bollard_locs = [
        (-1.35, -6.05, 0.75),   # Grand Basalt Stair lower W
        (1.35, -6.05, 0.75),    # Grand Basalt Stair lower E
        (-1.35, -3.10, 2.55),   # Grand Basalt Stair upper W
        (2.05, -3.10, 2.55),    # Grand Basalt Stair upper E
        (-3.20, -6.80, 0.75),   # South Quay W
        (3.20, -6.80, 0.75),    # South Quay E
        (-1.65, -8.25, 0.75),   # South Jetty entry
        (4.00, 0.15, 2.55),     # East Sky-Walk HQ landing
        (4.65, 1.55, 1.65),     # East Sky-Walk 1TP landing
        (-5.10, -2.75, 0.75),   # West Promenade
    ]
    bm_bronze = bmesh.new()
    bm_glow = bmesh.new()
    for bx, by, bz in bollard_locs:
        common_kit.add_box(bm_bronze, (0.12, 0.12, 0.07), (bx, by, bz - 0.015))
        common_kit.add_box(bm_bronze, (0.072, 0.072, 0.37), (bx, by, bz + 0.21))
        for sx in (-0.027, 0.027):
            for sy in (-0.027, 0.027):
                common_kit.add_box(bm_bronze, (0.012, 0.012, 0.11), (bx + sx, by + sy, bz + 0.455))
        common_kit.add_box(bm_bronze, (0.096, 0.096, 0.032), (bx, by, bz + 0.531))
        common_kit.add_cylinder(bm_glow, 0.022, 0.022, 0.096, segments=10, center=(bx, by, bz + 0.455))

    return [
        common_kit.bmesh_to_object(
            bm_bronze, "Prop_Garden_Bollards", "Mat_Bronze_Frame", col_props, bevel_width=0.003, bevel_segments=1
        ),
        common_kit.bmesh_to_object(
            bm_glow, "Emissive_Bollard_Lenses", "Mat_Emissive_Warm", col_emissive, smooth=True
        ),
    ]


def _build_benches(col_props: bpy.types.Collection) -> list[bpy.types.Object]:
    """Build 4 minimalist cedar-and-basalt architectural benches along South Quay & HQ overlook."""
    bench_specs = [
        (-2.45, -7.25, 0.75, 0.0),
        (2.45, -7.25, 0.75, 0.0),
        (-2.40, -3.02, 2.55, 0.0),
        (2.85, -3.02, 2.55, 0.0),
    ]
    bm_stone = bmesh.new()
    bm_cedar = bmesh.new()
    bm_bronze = bmesh.new()

    for bx, by, bz, yaw in bench_specs:
        rot_z = Matrix.Rotation(yaw, 4, "Z")
        origin = Vector((bx, by, bz))
        for lx in (-0.48, 0.48):
            lp = origin + (rot_z @ Vector((lx, 0.0, 0.165)))
            common_kit.add_box(bm_stone, (0.15, 0.40, 0.43), lp, (0.0, 0.0, yaw))
        for ry in (-0.12, 0.12):
            rp = origin + (rot_z @ Vector((0.0, ry, 0.398)))
            common_kit.add_box(bm_bronze, (1.24, 0.026, 0.024), rp, (0.0, 0.0, yaw))
        for s in range(5):
            sy = -0.168 + s * 0.084
            sp = origin + (rot_z @ Vector((0.0, sy, 0.432)))
            common_kit.add_box(bm_cedar, (1.32, 0.068, 0.036), sp, (0.0, 0.0, yaw))

    return [
        common_kit.bmesh_to_object(
            bm_stone, "Prop_Bench_BasaltLegs", "Mat_Basalt_Plinth", col_props, bevel_width=0.006, bevel_segments=1
        ),
        common_kit.bmesh_to_object(
            bm_cedar, "Prop_Bench_CedarSlats", "Mat_Cedar_Slat", col_props, bevel_width=0.004, bevel_segments=1
        ),
        common_kit.bmesh_to_object(bm_bronze, "Prop_Bench_BronzeRails", "Mat_Bronze_Frame", col_props),
    ]


def _build_toro_lanterns(
    col_props: bpy.types.Collection, col_emissive: bpy.types.Collection
) -> list[bpy.types.Object]:
    """Build 2 carved hexagonal stone tōrō lanterns flanking the JP Onsen entrance."""
    locs = [(-8.62, -0.28, 1.65), (-6.58, -0.28, 1.65)]
    bm_stone = bmesh.new()
    bm_glow = bmesh.new()

    for lx, ly, lz in locs:
        common_kit.add_cylinder(bm_stone, 0.21, 0.17, 0.16, segments=6, center=(lx, ly, lz + 0.03))
        common_kit.add_cylinder(bm_stone, 0.085, 0.078, 0.36, segments=8, center=(lx, ly, lz + 0.295))
        common_kit.add_cylinder(bm_stone, 0.105, 0.105, 0.045, segments=8, center=(lx, ly, lz + 0.30))
        common_kit.add_cylinder(bm_stone, 0.10, 0.21, 0.11, segments=6, center=(lx, ly, lz + 0.535))
        for p in range(6):
            ang = 2.0 * math.pi * p / 6.0
            px, py = lx + math.cos(ang) * 0.145, ly + math.sin(ang) * 0.145
            common_kit.add_box(bm_stone, (0.028, 0.028, 0.20), (px, py, lz + 0.695), (0.0, 0.0, ang))
        common_kit.add_cylinder(bm_glow, 0.105, 0.105, 0.18, segments=6, center=(lx, ly, lz + 0.695))
        common_kit.add_cylinder(bm_stone, 0.29, 0.10, 0.13, segments=6, center=(lx, ly, lz + 0.865))
        common_kit.add_cylinder(bm_stone, 0.075, 0.015, 0.11, segments=6, center=(lx, ly, lz + 0.99))

    return [
        common_kit.bmesh_to_object(
            bm_stone, "Prop_Onsen_ToroLanterns", "Mat_Basalt_Paver", col_props, bevel_width=0.004, bevel_segments=1
        ),
        common_kit.bmesh_to_object(bm_glow, "Emissive_Onsen_ToroCores", "Mat_Emissive_Warm", col_emissive),
    ]


def _build_mooring_cleats(col_props: bpy.types.Collection) -> list[bpy.types.Object]:
    """Build 4 blackened-bronze marine horn cleats along the South Tidal Jetty."""
    cleat_locs = [
        (-1.55, -8.45, 0.75),
        (1.55, -8.45, 0.75),
        (-1.55, -9.35, 0.75),
        (1.55, -9.35, 0.75),
    ]
    bm = bmesh.new()
    for cx, cy, cz in cleat_locs:
        common_kit.add_box(bm, (0.09, 0.24, 0.06), (cx, cy, cz - 0.015))
        for dy in (-0.055, 0.055):
            common_kit.add_cylinder(bm, 0.022, 0.018, 0.065, segments=8, center=(cx, cy + dy, cz + 0.048))
        common_kit.add_cylinder(
            bm, 0.022, 0.022, 0.16, segments=8, center=(cx, cy, cz + 0.088), rot_euler=(math.pi * 0.5, 0.0, 0.0)
        )
        for sgn in (-1.0, 1.0):
            common_kit.add_cylinder(
                bm,
                0.022,
                0.009,
                0.095,
                segments=8,
                center=(cx, cy + sgn * 0.122, cz + 0.094),
                rot_euler=(sgn * math.pi * 0.46, 0.0, 0.0),
            )
    return [
        common_kit.bmesh_to_object(
            bm, "Prop_Jetty_MooringCleats", "Mat_Bronze_Frame", col_props, bevel_width=0.002, bevel_segments=1
        )
    ]


def _build_moored_skiff(
    contract: dict,
    col_props: bpy.types.Collection,
    col_emissive: bpy.types.Collection,
    col_pivots: bpy.types.Collection,
) -> list[bpy.types.Object]:
    """Create Pivot_Dock_Boat and sculpt a 2.4m miniature cedar & oak harbor skiff."""
    spec = contract["ambientPivots"][0]
    pivot = common_kit.create_pivot(spec["name"], spec["blenderPos"], col_pivots, spec["threePos"])
    yaw_rot = Matrix.Rotation(math.radians(-22.0), 4, "Z")

    # Closed watertight double-walled clinker cedar hull (2.40m length x 0.88m beam)
    bm_hull = bmesh.new()
    stations = 12
    prof_pts = 9
    outer_rings: list[list[bmesh.types.BMVert]] = []
    inner_rings: list[list[bmesh.types.BMVert]] = []

    for si in range(stations + 1):
        u = si / stations  # 0.0 = stern transom (-1.18m), 1.0 = pointed bow (+1.22m)
        x = -1.18 + 2.40 * u
        beam_env = math.sin(math.pi * (0.14 + 0.86 * (1.0 - u**1.35))) if u < 0.995 else 0.03
        half_b = max(0.022, 0.44 * beam_env)
        sheer_z = 0.15 + 0.11 * ((u - 0.38) ** 2) * 1.6 + (0.05 if u > 0.7 else 0.0)
        keel_z = -0.13 + 0.07 * (u**2.4)
        thick = 0.032 if u < 0.94 else 0.016

        o_loop: list[bmesh.types.BMVert] = []
        i_loop: list[bmesh.types.BMVert] = []
        for pi in range(prof_pts):
            s = (pi / (prof_pts - 1)) * 2.0 - 1.0  # -1 port gunwale .. 0 keel .. +1 stbd gunwale
            ab = abs(s)
            y_out = s * half_b * (ab**0.72 if ab > 0.0 else 0.0)
            z_out = keel_z + (sheer_z - keel_z) * (ab**1.55)
            hb_in = max(0.008, half_b - thick)
            y_in = s * hb_in * (ab**0.75 if ab > 0.0 else 0.0)
            z_in = (keel_z + 0.034) + (sheer_z - (keel_z + 0.034)) * (ab**1.55)
            o_loop.append(bm_hull.verts.new(yaw_rot @ Vector((x, y_out, z_out))))
            i_loop.append(bm_hull.verts.new(yaw_rot @ Vector((x, y_in, z_in))))
        outer_rings.append(o_loop)
        inner_rings.append(i_loop)

    for si in range(stations):
        for pi in range(prof_pts - 1):
            bm_hull.faces.new((outer_rings[si][pi], outer_rings[si + 1][pi], outer_rings[si + 1][pi + 1], outer_rings[si][pi + 1]))
            bm_hull.faces.new((inner_rings[si][pi], inner_rings[si][pi + 1], inner_rings[si + 1][pi + 1], inner_rings[si + 1][pi]))
        # Port & starboard gunwale cap strips
        bm_hull.faces.new((outer_rings[si][0], inner_rings[si][0], inner_rings[si + 1][0], outer_rings[si + 1][0]))
        bm_hull.faces.new((outer_rings[si + 1][-1], inner_rings[si + 1][-1], inner_rings[si][-1], outer_rings[si][-1]))

    # Close stern transom & bow stem thickness cleanly
    for pi in range(prof_pts - 1):
        bm_hull.faces.new((outer_rings[0][pi], outer_rings[0][pi + 1], inner_rings[0][pi + 1], inner_rings[0][pi]))
        bm_hull.faces.new((outer_rings[-1][pi], inner_rings[-1][pi], inner_rings[-1][pi + 1], outer_rings[-1][pi + 1]))

    # External skeg keel strip
    common_kit.add_box(bm_hull, (1.85, 0.036, 0.055), yaw_rot @ Vector((-0.12, 0.0, -0.145)), (0.0, 0.0, math.radians(-22.0)))

    # Oak thwarts, slatted floorboards & resting oars
    bm_oak = bmesh.new()
    yaw_rad = math.radians(-22.0)
    for fi in range(5):
        fy = -0.16 + fi * 0.08
        common_kit.add_box(bm_oak, (1.32, 0.058, 0.022), yaw_rot @ Vector((-0.10, fy, -0.068)), (0.0, 0.0, yaw_rad))
    common_kit.add_box(bm_oak, (0.26, 0.62, 0.028), yaw_rot @ Vector((-0.94, 0.0, 0.085)), (0.0, 0.0, yaw_rad))
    common_kit.add_box(bm_oak, (0.24, 0.78, 0.028), yaw_rot @ Vector((-0.08, 0.0, 0.075)), (0.0, 0.0, yaw_rad))
    common_kit.add_box(bm_oak, (0.34, 0.44, 0.028), yaw_rot @ Vector((0.76, 0.0, 0.115)), (0.0, 0.0, yaw_rad))
    for sgn in (-1.0, 1.0):
        common_kit.add_cylinder(
            bm_oak, 0.016, 0.013, 1.48, segments=8,
            center=yaw_rot @ Vector((-0.12, sgn * 0.24, 0.105)),
            rot_euler=(0.0, math.pi * 0.49, yaw_rad + sgn * 0.05),
        )
        common_kit.add_box(
            bm_oak, (0.38, 0.078, 0.014),
            yaw_rot @ Vector((-0.72, sgn * 0.22, 0.095)),
            (0.08 * sgn, 0.0, yaw_rad + sgn * 0.05),
        )

    # Bronze oarlocks & bow lantern bracket + warm 2500K riding lantern
    bm_bronze = bmesh.new()
    for sgn in (-1.0, 1.0):
        common_kit.add_cylinder(bm_bronze, 0.018, 0.018, 0.065, segments=8, center=yaw_rot @ Vector((-0.08, sgn * 0.42, 0.185)))
        common_kit.add_box(bm_bronze, (0.055, 0.024, 0.042), yaw_rot @ Vector((-0.08, sgn * 0.42, 0.225)), (0.0, 0.0, yaw_rad))
    bow_post = yaw_rot @ Vector((1.06, 0.0, 0.265))
    common_kit.add_cylinder(bm_bronze, 0.014, 0.011, 0.13, segments=8, center=bow_post)
    common_kit.add_cylinder(bm_bronze, 0.044, 0.018, 0.028, segments=8, center=bow_post + Vector((0.0, 0.0, 0.118)))

    bm_glow = bmesh.new()
    common_kit.add_cylinder(bm_glow, 0.028, 0.028, 0.062, segments=10, center=bow_post + Vector((0.0, 0.0, 0.068)))

    hull_obj = common_kit.bmesh_to_object(bm_hull, "Skiff_Cedar_Hull", "Mat_Cedar_Slat", col_props, smooth=True)
    oak_obj = common_kit.bmesh_to_object(bm_oak, "Skiff_Oak_Trim", "Mat_Oak_Deck", col_props, bevel_width=0.002, bevel_segments=1)
    brz_obj = common_kit.bmesh_to_object(bm_bronze, "Skiff_Bronze_Fittings", "Mat_Bronze_Frame", col_props)
    lantern_obj = common_kit.bmesh_to_object(bm_glow, "Emissive_Skiff_BowLantern", "Mat_Emissive_Warm", col_emissive, smooth=True)

    for child in (hull_obj, oak_obj, brz_obj, lantern_obj):
        child.parent = pivot
        child.location = Vector((0.0, 0.0, 0.0))

    return [pivot, hull_obj, oak_obj, brz_obj, lantern_obj]


def build(contract: dict) -> list[bpy.types.Object]:
    """Populate island foliage, boulders, site furniture, lighting, and moored harbor skiff."""
    col_foliage = common_kit.get_or_create_collection("Col_Foliage")
    col_props = common_kit.get_or_create_collection("Col_Props")
    col_emissive = common_kit.get_or_create_collection("Col_Emissive")
    col_pivots = common_kit.get_or_create_collection("Col_Pivots")

    created: list[bpy.types.Object] = []

    # 3 Sculpted Japanese Black Pines (NW & West ridges, keeping Onsen focus sightline 100% open)
    pines = [
        ("BlackPine_NW", (-10.8, 5.2, 1.65), 3.35, (0.52, -0.36)),
        ("BlackPine_Apex", (-1.0, 8.8, 3.10), 3.20, (0.44, -0.28)),
        ("BlackPine_West", (-10.8, 3.4, 1.65), 2.55, (-0.42, 0.24)),
    ]
    for idx, (stem, pos, h, lean) in enumerate(pines):
        created.extend(_build_sculpted_tree(idx + 1, stem, pos, h, lean, "pine", col_props, col_foliage))

    # 2 Specimen Sakura / Maple Trees (SW cove outer rim & NE ridge behind 1TakePass overpass)
    specimens = [
        ("Sakura_SW", (-9.9, -5.8, 0.75), 2.50, (-0.36, -0.18), "sakura"),
        ("Maple_East", (10.6, 4.4, 1.65), 2.75, (0.30, 0.24), "maple"),
    ]
    for idx, (stem, pos, h, lean, sp) in enumerate(specimens):
        created.extend(_build_sculpted_tree(idx + 10, stem, pos, h, lean, sp, col_props, col_foliage))

    # 12 Boxwood Shrubs, 16 Coastal Reeds & 18 Volcanic Basalt Boulders
    created.extend(_build_shrubs_and_reeds(col_foliage))
    created.extend(_build_boulders(col_props))

    # Site Furniture & Night Lighting: 10 Bollards, 4 Benches, 2 Tōrō Lanterns, 4 Mooring Cleats
    created.extend(_build_bollards(col_props, col_emissive))
    created.extend(_build_benches(col_props))
    created.extend(_build_toro_lanterns(col_props, col_emissive))
    created.extend(_build_mooring_cleats(col_props))

    # Moored Architectural Skiff (Pivot_Dock_Boat)
    created.extend(_build_moored_skiff(contract, col_props, col_emissive, col_pivots))
    return created


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    world_contract = common_kit.load_contract()
    built = build(world_contract)
    total_tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in built if o.type == "MESH")
    foliage_col = bpy.data.collections["Col_Foliage"]
    pivot_boat = bpy.data.objects["Pivot_Dock_Boat"]
    print(f"[build_foliage_props] Objects={len(built)} | TotalTris={total_tris}")
    print(f"[build_foliage_props] Pivot_Dock_Boat={tuple(round(v, 4) for v in pivot_boat.location)} children={len(pivot_boat.children)}")
    for f_obj in foliage_col.objects:
        ca_names = [c.name for c in f_obj.data.color_attributes]
        uv_names = [u.name for u in f_obj.data.uv_layers]
        print(f"  Foliage {f_obj.name}: tris={sum(len(p.vertices)-2 for p in f_obj.data.polygons)} uvs={uv_names} colors={ca_names}")
