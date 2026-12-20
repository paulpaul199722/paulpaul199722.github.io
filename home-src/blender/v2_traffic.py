"""Wave 3 Blender Worker #12 (`v2-bld-traffic`): Animated V2 Transport Vehicles.

Exposes `build_traffic(contract=None) -> list[bpy.types.Object]` building 3 animated
miniature transport vehicles aligned 100% to `world_contract.json`, `build_west_wing.py`,
and `build_east_wing.py`:
  1. `Pivot_1TP_Bus` (`Col_Landmark_1TP`): HK champagne-gold & terracotta double-decker bus
     (+X forward, tires seated at local z=-0.06m on asphalt deck 3.12m, roof <= 3.66m).
  2. `Pivot_1TP_Taxi` (`Col_Landmark_1TP`): HK urban crimson-and-silver taxi with glowing
     roof "TAXI" sign (+X forward, tires seated at local z=-0.06m).
  3. `Pivot_JP_RopewayCar_B` (`Col_Landmark_JP`): Twin counter-gliding Zao ski-resort
     gondola in pine-green & warm-ivory livery riding Cable B (by=4.05, bz=4.95).

Coordinate system: Blender Z-up (`export_yup=True` -> Three.js `(bx, bz, -by)`).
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

DEFAULT_PIVOTS: dict[str, tuple[tuple[float, float, float], tuple[float, float, float]]] = {
    "Pivot_1TP_Bus": ((8.648, 2.204, 3.18), (8.648, 3.18, -2.204)),
    "Pivot_1TP_Taxi": ((6.462, 2.814, 3.18), (6.462, 3.18, -2.814)),
    "Pivot_JP_RopewayCar_B": ((-7.6, 4.05, 4.85), (-7.6, 4.85, -4.05)),
}


def _attach_to_pivot(obj: bpy.types.Object, pivot: bpy.types.Object) -> bpy.types.Object:
    obj.parent = pivot
    obj.matrix_parent_inverse = Matrix.Identity(4)
    obj.location = Vector((0.0, 0.0, 0.0))
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    obj.scale = Vector((1.0, 1.0, 1.0))
    return obj


def _lookup_ambient_pivot(
    contract: dict,
    name: str,
) -> tuple[tuple[float, float, float], tuple[float, float, float]]:
    for spec in contract.get("ambientPivots", []):
        if spec.get("name") == name:
            bpos = tuple(float(v) for v in spec["blenderPos"])
            tpos = tuple(float(v) for v in spec["threePos"])
            return bpos, tpos
    return DEFAULT_PIVOTS[name]


def _add_tapered_box(
    bm: bmesh.types.BMesh,
    x0_b: float,
    x1_b: float,
    y0_b: float,
    y1_b: float,
    z0: float,
    x0_t: float,
    x1_t: float,
    y0_t: float,
    y1_t: float,
    z1: float,
    hex_str: str,
) -> list[bmesh.types.BMVert]:
    """Create a closed manifold tapered hexahedron (12 tris) and paint all loops."""
    b = [
        bm.verts.new((x0_b, y0_b, z0)),
        bm.verts.new((x1_b, y0_b, z0)),
        bm.verts.new((x1_b, y1_b, z0)),
        bm.verts.new((x0_b, y1_b, z0)),
    ]
    t = [
        bm.verts.new((x0_t, y0_t, z1)),
        bm.verts.new((x1_t, y0_t, z1)),
        bm.verts.new((x1_t, y1_t, z1)),
        bm.verts.new((x0_t, y1_t, z1)),
    ]
    bm.faces.new((b[3], b[2], b[1], b[0]))
    bm.faces.new((t[0], t[1], t[2], t[3]))
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((b[i], b[j], t[j], t[i]))
    verts = b + t
    ck.paint_verts_color(bm, verts, hex_str)
    return verts


def _paint_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    center: Sequence[float],
    hex_str: str,
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
) -> list[bmesh.types.BMVert]:
    verts = ck.add_box(bm, size, center, rot_euler)
    ck.paint_verts_color(bm, verts, hex_str)
    return verts


def _paint_cyl(
    bm: bmesh.types.BMesh,
    radius: float,
    depth: float,
    segments: int,
    center: Sequence[float],
    hex_str: str,
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
) -> list[bmesh.types.BMVert]:
    verts = ck.add_cylinder(
        bm, radius, radius, depth, segments=segments, center=center, rot_euler=rot_euler
    )
    ck.paint_verts_color(bm, verts, hex_str)
    return verts


def _finalize_enamel(
    bm: bmesh.types.BMesh,
    name: str,
    col: bpy.types.Collection,
) -> bpy.types.Object:
    obj = ck.bmesh_to_object(bm, name, "Mat_Miniature_Enamel", col, uv_scale=1.0, bevel_width=0.0)
    me = obj.data
    if me.color_attributes and "Color" in me.color_attributes:
        me.color_attributes.active_color = me.color_attributes["Color"]
    return obj


def _build_1tp_bus(
    contract: dict,
    col_1tp: bpy.types.Collection,
    col_emissive: bpy.types.Collection,
) -> list[bpy.types.Object]:
    """Iconic HK champagne-gold & terracotta double-decker bus (+X forward, roof <= 3.66m)."""
    bpos, tpos = _lookup_ambient_pivot(contract, "Pivot_1TP_Bus")
    piv = ck.create_pivot("Pivot_1TP_Bus", bpos, col_1tp, three_pos=tpos)

    bm_body = bmesh.new()
    # Terracotta lower skirt, recessed dark smoked window bands & champagne mid-deck belt
    _paint_box(bm_body, (0.880, 0.280, 0.094), (0.0, 0.0, 0.022), "#B85136")
    _paint_box(bm_body, (0.864, 0.266, 0.078), (0.002, 0.0, 0.104), "#253038")
    _paint_box(bm_body, (0.884, 0.284, 0.048), (0.0, 0.0, 0.163), "#D6BA82")
    _paint_box(bm_body, (0.866, 0.266, 0.114), (0.002, 0.0, 0.240), "#253038")
    # Canted champagne-gold upper roof crown + champagne-ivory roof A/C pod (top z=+0.394m -> 3.574m world)
    _add_tapered_box(
        bm_body, -0.438, 0.438, -0.140, 0.140, 0.292, -0.422, 0.412, -0.128, 0.128, 0.366, "#D6BA82"
    )
    _paint_box(bm_body, (0.440, 0.168, 0.032), (-0.035, 0.0, 0.378), "#E6D9BE")
    # Champagne structural mid-deck pillar wrap & rear ruby taillight housing (-X rear)
    _paint_box(bm_body, (0.044, 0.278, 0.236), (-0.030, 0.0, 0.180), "#D6BA82")
    _paint_box(bm_body, (0.016, 0.232, 0.028), (-0.442, 0.0, 0.018), "#9E2226")
    # 4 dark basalt wheels seated flush on asphalt deck (local z=-0.060m -> world z=3.120m)
    for wx in (-0.275, 0.275):
        for wy in (-0.118, 0.118):
            _paint_cyl(
                bm_body, 0.046, 0.036, 8, (wx, wy, -0.014), "#1E2228", (math.pi * 0.5, 0.0, 0.0)
            )

    body_obj = _attach_to_pivot(_finalize_enamel(bm_body, "Bus_1TP_Body", col_1tp), piv)

    bm_lights = bmesh.new()
    # Twin front headlights (+X), illuminated front destination display & warm upper cabin strip
    for hy in (-0.092, 0.092):
        ck.add_box(bm_lights, (0.016, 0.048, 0.024), (0.443, hy, 0.008))
    ck.add_box(bm_lights, (0.016, 0.156, 0.028), (0.444, 0.0, 0.163))
    ck.add_box(bm_lights, (0.760, 0.272, 0.028), (0.0, 0.0, 0.240))
    lights_obj = _attach_to_pivot(
        ck.bmesh_to_object(bm_lights, "Emissive_1TP_BusLights", "Mat_Emissive_Warm", col_emissive),
        piv,
    )
    return [piv, body_obj, lights_obj]


def _build_1tp_taxi(
    contract: dict,
    col_1tp: bpy.types.Collection,
    col_emissive: bpy.types.Collection,
) -> list[bpy.types.Object]:
    """Iconic HK urban crimson-and-silver taxi (+X forward, illuminated roof TAXI sign)."""
    bpos, tpos = _lookup_ambient_pivot(contract, "Pivot_1TP_Taxi")
    piv = ck.create_pivot("Pivot_1TP_Taxi", bpos, col_1tp, three_pos=tpos)

    bm_body = bmesh.new()
    # Silver lower sill & bumpers + crimson 3-box body + dark front grille + ruby taillights
    _paint_box(bm_body, (0.614, 0.244, 0.026), (0.0, 0.0, -0.011), "#CFD5DC")
    _add_tapered_box(
        bm_body, -0.299, 0.299, -0.125, 0.125, -0.002, -0.292, 0.288, -0.121, 0.121, 0.068, "#B8292F"
    )
    _paint_box(bm_body, (0.016, 0.096, 0.030), (0.298, 0.0, 0.030), "#20242A")
    _paint_box(bm_body, (0.016, 0.204, 0.024), (-0.298, 0.0, 0.034), "#8F1B20")
    # Dark glazed sloped greenhouse & iconic HK urban taxi silver roof cap
    _add_tapered_box(
        bm_body, -0.180, 0.130, -0.112, 0.112, 0.062, -0.136, 0.068, -0.098, 0.098, 0.140, "#26323B"
    )
    _add_tapered_box(
        bm_body, -0.142, 0.076, -0.104, 0.104, 0.136, -0.130, 0.064, -0.094, 0.094, 0.160, "#CFD5DC"
    )
    # 4 dark basalt wheels seated flush on asphalt deck (local z=-0.060m -> world z=3.120m)
    for wx in (-0.186, 0.186):
        for wy in (-0.106, 0.106):
            _paint_cyl(
                bm_body, 0.046, 0.034, 8, (wx, wy, -0.014), "#1E2228", (math.pi * 0.5, 0.0, 0.0)
            )

    body_obj = _attach_to_pivot(_finalize_enamel(bm_body, "Taxi_1TP_Body", col_1tp), piv)

    bm_lights = bmesh.new()
    # Twin front headlights (+X) & miniature illuminated roof "TAXI" sign (top z=+0.184m -> 0.244m tall)
    for hy in (-0.082, 0.082):
        ck.add_box(bm_lights, (0.016, 0.044, 0.024), (0.299, hy, 0.030))
    ck.add_box(bm_lights, (0.034, 0.092, 0.028), (-0.024, 0.0, 0.170))
    lights_obj = _attach_to_pivot(
        ck.bmesh_to_object(bm_lights, "Emissive_1TP_TaxiLights", "Mat_Emissive_Warm", col_emissive),
        piv,
    )
    return [piv, body_obj, lights_obj]


def _build_jp_ropeway_b(
    contract: dict,
    col_jp: bpy.types.Collection,
    col_emissive: bpy.types.Collection,
) -> list[bpy.types.Object]:
    """Twin counter-gliding Zao ski-resort gondola B hanging flush from Cable B (by=4.05, bz=4.95)."""
    bpos, tpos = _lookup_ambient_pivot(contract, "Pivot_JP_RopewayCar_B")
    piv = ck.create_pivot("Pivot_JP_RopewayCar_B", bpos, col_jp, three_pos=tpos)

    bm_cab = bmesh.new()
    # Cable B sits at bz=4.95 while pivot is at bz=4.85 -> local z=+0.100m is cable clamp & twin sheaves
    _paint_box(bm_cab, (0.220, 0.056, 0.048), (0.0, 0.0, 0.100), "#C9A45C")
    for sx in (-0.072, 0.072):
        _paint_cyl(bm_cab, 0.018, 0.032, 6, (sx, 0.0, 0.126), "#2A2623", (math.pi * 0.5, 0.0, 0.0))
    _paint_box(bm_cab, (0.036, 0.036, 0.256), (0.0, 0.0, -0.045), "#C9A45C")
    # Warm ivory tapered roof cap + 4 alpine pine-green corner window mullions
    _add_tapered_box(
        bm_cab, -0.222, 0.222, -0.152, 0.152, -0.203, -0.208, 0.208, -0.138, 0.138, -0.167, "#EFE6D4"
    )
    for cx_post in (-0.200, 0.200):
        for cy_post in (-0.130, 0.130):
            _paint_box(bm_cab, (0.032, 0.032, 0.168), (cx_post, cy_post, -0.279), "#2B5B45")
    # Alpine pine-green tapered lower hull + warm ivory waist stripe + brass lower rub-rail
    _add_tapered_box(
        bm_cab, -0.212, 0.212, -0.144, 0.144, -0.515, -0.230, 0.230, -0.160, 0.160, -0.355, "#2B5B45"
    )
    _paint_box(bm_cab, (0.468, 0.328, 0.030), (0.0, 0.0, -0.372), "#EFE6D4")
    _paint_box(bm_cab, (0.440, 0.304, 0.018), (0.0, 0.0, -0.494), "#C9A45C")

    cab_obj = _attach_to_pivot(_finalize_enamel(bm_cab, "JP_RopewayCarB_Cabin", col_jp), piv)

    bm_glow = bmesh.new()
    ck.add_box(bm_glow, (0.360, 0.240, 0.145), (0.0, 0.0, -0.276))
    glow_obj = _attach_to_pivot(
        ck.bmesh_to_object(bm_glow, "Emissive_JP_RopewayB_Glow", "Mat_Emissive_Warm", col_emissive),
        piv,
    )
    return [piv, cab_obj, glow_obj]


def build_traffic(contract: dict | None = None) -> list[bpy.types.Object]:
    """Build all 3 V2 animated transport vehicles (HK bus, HK taxi, twin Zao gondola B)."""
    if contract is None:
        contract = ck.load_contract()

    col_1tp = ck.get_or_create_collection("Col_Landmark_1TP")
    col_jp = ck.get_or_create_collection("Col_Landmark_JP")
    col_emissive = ck.get_or_create_collection("Col_Emissive")

    created: list[bpy.types.Object] = []
    created.extend(_build_1tp_bus(contract, col_1tp, col_emissive))
    created.extend(_build_1tp_taxi(contract, col_1tp, col_emissive))
    created.extend(_build_jp_ropeway_b(contract, col_jp, col_emissive))
    return created


def _world_z_bounds(objs: Sequence[bpy.types.Object]) -> tuple[float, float]:
    zs = [
        (o.matrix_world @ v.co).z
        for o in objs
        if o.type == "MESH"
        for v in o.data.vertices
    ]
    return min(zs), max(zs)


def _world_y_bounds(objs: Sequence[bpy.types.Object]) -> tuple[float, float]:
    ys = [
        (o.matrix_world @ v.co).y
        for o in objs
        if o.type == "MESH"
        for v in o.data.vertices
    ]
    return min(ys), max(ys)


if __name__ == "__main__":
    import build_east_wing
    import build_west_wing

    bpy.ops.wm.read_factory_settings(use_empty=True)
    contract_data = ck.load_contract()
    build_west_wing.build(contract_data)
    build_east_wing.build(contract_data)
    objs = build_traffic(contract_data)
    bpy.context.view_layer.update()

    budgets = {
        "Pivot_1TP_Bus": 260,
        "Pivot_1TP_Taxi": 220,
        "Pivot_JP_RopewayCar_B": 180,
    }
    total_nm = 0
    total_dg = 0
    unpainted_loops = 0

    for piv_name, max_tris in budgets.items():
        piv = bpy.data.objects[piv_name]
        expected_bpos, _ = _lookup_ambient_pivot(contract_data, piv_name)
        drift = (piv.matrix_world.translation - Vector(expected_bpos)).length
        kids = [c for c in objs if c.parent == piv and c.type == "MESH"]
        assert drift <= 1e-6, f"Pivot drift on {piv_name}: {drift}"
        assert len(kids) <= 2 and len(kids) == 2, f"{piv_name} expected 2 child meshes, got {len(kids)}"

        veh_tris = 0
        for ch in kids:
            me = ch.data
            tris = sum(max(0, len(p.vertices) - 2) for p in me.polygons)
            veh_tris += tris
            assert len(me.uv_layers) >= 1 and me.uv_layers[0].name == "UVMap", f"Missing UVMap on {ch.name}"
            bm_chk = bmesh.new()
            bm_chk.from_mesh(me)
            nm = sum(1 for e in bm_chk.edges if not e.is_manifold)
            dg = sum(1 for f in bm_chk.faces if f.calc_area() < 1e-7)
            bm_chk.free()
            total_nm += nm
            total_dg += dg
            if me.materials[0].name == "Mat_Miniature_Enamel":
                assert "Color" in me.color_attributes, f"Missing Color attr on {ch.name}"
                assert me.color_attributes.active_color == me.color_attributes["Color"]
                col_data = me.color_attributes["Color"].data
                unpainted = sum(
                    1 for c in col_data if c.color[3] < 0.99 or (c.color[0] == 0.0 and c.color[1] == 0.0 and c.color[2] == 0.0)
                )
                unpainted_loops += unpainted
            print(f"  {ch.name}: tris={tris} nm={nm} dg={dg} mat={me.materials[0].name}")

        z0, z1 = _world_z_bounds(kids)
        print(f"[v2_traffic] {piv_name}: drift={drift:.6f}m kids={len(kids)} tris={veh_tris}/{max_tris} world_z=[{z0:.3f}, {z1:.3f}]")
        assert veh_tris <= max_tris, f"{piv_name} exceeded tri budget: {veh_tris} > {max_tris}"

    # Verify Bus roof <= 3.66m and >= 140mm below actual Signal Gantry housing bottom (3.82m)
    bus_kids = [c for c in objs if c.parent and c.parent.name == "Pivot_1TP_Bus" and c.type == "MESH"]
    bus_z0, bus_z1 = _world_z_bounds(bus_kids)
    gantry_obj = bpy.data.objects["Pivot_1TP_SignalGantry_Frame"]
    gantry_housing_zs = [
        (gantry_obj.matrix_world @ v.co).z
        for v in gantry_obj.data.vertices
        if (gantry_obj.matrix_world @ v.co).y > 2.35
    ]
    gantry_bottom = min(gantry_housing_zs)
    bus_clearance_mm = (gantry_bottom - bus_z1) * 1000.0
    assert bus_z1 <= 3.66, f"Bus roof {bus_z1:.4f}m > 3.66m"
    assert bus_clearance_mm >= 140.0, f"Bus gantry clearance {bus_clearance_mm:.1f}mm < 140mm"
    assert abs(bus_z0 - 3.120) <= 0.002, f"Bus tire bottom {bus_z0:.4f}m not flush on road deck 3.120m"

    # Verify Taxi tire bottom seated cleanly on road deck & height ~0.24m
    taxi_kids = [c for c in objs if c.parent and c.parent.name == "Pivot_1TP_Taxi" and c.type == "MESH"]
    taxi_z0, taxi_z1 = _world_z_bounds(taxi_kids)
    assert abs(taxi_z0 - 3.120) <= 0.002, f"Taxi tire bottom {taxi_z0:.4f}m not flush on road deck 3.120m"

    # Verify Gondola B carriage rides Cable B (by=4.05, bz=4.95) & clears Gondola A cleanly
    gond_a = bpy.data.objects["JP_Ropeway_Cabin"]
    gond_b = bpy.data.objects["JP_RopewayCarB_Cabin"]
    ga_y0, ga_y1 = _world_y_bounds([gond_a])
    gb_y0, gb_y1 = _world_y_bounds([gond_b])
    gond_gap_mm = (gb_y0 - ga_y1) * 1000.0
    cable_b_clamp_zs = [
        (gond_b.matrix_world @ v.co).z for v in gond_b.data.vertices if (gond_b.matrix_world @ v.co).z > 4.90
    ]
    assert min(cable_b_clamp_zs) <= 4.95 <= max(cable_b_clamp_zs), "Gondola B clamp misses Cable B z=4.95m"
    assert gond_gap_mm >= 150.0, f"Gondola A/B gap too tight: {gond_gap_mm:.1f}mm"

    assert total_nm == 0 and total_dg == 0 and unpainted_loops == 0
    print(
        f"[v2_traffic] PASS | bus_roof={bus_z1:.3f}m (gantry={gantry_bottom:.3f}m, clearance={bus_clearance_mm:.1f}mm) "
        f"| taxi_h={(taxi_z1 - taxi_z0):.3f}m | gond_AB_gap={gond_gap_mm:.1f}mm | nm=0 dg=0 unpainted=0"
    )
