"""V4 Masterpiece Island Blender 5.3.0 Master Assembler, Cycles Metal GPU Baker, OIDN Denoiser & GLB Exporter.

Usage:
  blender --background --python home-src/blender/assemble_and_bake.py -- [--smoke-test] [--skip-optimize] [--skip-renders]
"""
from __future__ import annotations

import argparse
import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector

BLENDER_DIR = Path(__file__).resolve().parent
HOME_SRC_DIR = BLENDER_DIR.parent
RENDERS_TMP = BLENDER_DIR / "renders_tmp"
BLEND_OUT = BLENDER_DIR / "island_world.blend"
RAW_GLB_OUT = BLENDER_DIR / "island_world_raw.glb"

if str(BLENDER_DIR) not in sys.path:
    sys.path.insert(0, str(BLENDER_DIR))

import common_kit  # noqa: E402

EXCLUDED_BAKE_COLLECTIONS = {"Col_Glass", "Col_Foliage", "Col_Emissive", "Col_Pivots"}
EXCLUDED_SOLID_COLLECTIONS = {"Col_Glass", "Col_Foliage", "Col_Emissive", "Col_Pivots"}
NON_SOLID_MAT_FAMILIES = {"glass", "foliage", "emissive"}
NON_LIGHTMAPPED_MATERIALS = {
    "Mat_Miniature_Enamel",
    "Mat_Glass_LowIron",
    "Mat_Water_Onsen",
    "Mat_Foliage_Atlas",
    "Mat_Emissive_Warm",
    "Mat_Emissive_Signal",
    "Mat_Metal_Silver",
    "Mat_Brass_Warm",
}
CUTAWAY_ROOF_PIVOTS = (
    "Pivot_Roof_HQ_Cutaway",
    "Pivot_Roof_JP_Cutaway",
    "Pivot_Roof_Workout_Cutaway",
)
PIVOT_DRIFT_TOLERANCE_M = 0.015


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(description="Assemble, bake, render, and export ChillPark 3D Island")
    parser.add_argument("--smoke-test", action="store_true", help="Build fast smoke scene when builders are absent")
    parser.add_argument("--skip-optimize", action="store_true", help="Do not auto-invoke scripts/optimize-glb.mjs")
    parser.add_argument("--skip-renders", action="store_true", help="Skip 6 Cycles AgX beauty preview shots")
    parser.add_argument("--skip-bake", action="store_true", help="Reuse existing island_lightmap_raw.png without rebaking")
    parser.add_argument("--bake-size", type=int, default=0, help="Override lightmap bake resolution")
    return parser.parse_args(argv)


def clear_scene() -> None:
    """Completely wipe default Blender scene data blocks."""
    if bpy.context.active_object and bpy.context.active_object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for col in list(bpy.data.collections):
        bpy.data.collections.remove(col)
    for block_pool in (
        bpy.data.meshes,
        bpy.data.materials,
        bpy.data.lights,
        bpy.data.cameras,
        bpy.data.curves,
        bpy.data.images,
        bpy.data.node_groups,
        bpy.data.worlds,
    ):
        for block in list(block_pool):
            block_pool.remove(block)
    bpy.data.orphans_purge(do_recursive=True)


def ensure_base_collections() -> dict[str, bpy.types.Collection]:
    names = [
        "Col_Terrain",
        "Col_Landmark_HQ",
        "Col_Landmark_JP",
        "Col_Landmark_IELTS",
        "Col_Landmark_1TP",
        "Col_Landmark_Workout",
        "Col_Landmark_Pills",
        "Col_Props",
        "Col_Glass",
        "Col_Foliage",
        "Col_Emissive",
        "Col_Pivots",
    ]
    return {n: common_kit.get_or_create_collection(n) for n in names}


def is_under_pivot(obj: bpy.types.Object) -> bool:
    cur = obj.parent
    while cur is not None:
        if cur.get("cp_pivot") or cur.name.startswith("Pivot_"):
            return True
        cur = cur.parent
    return False


def get_obj_collection_names(obj: bpy.types.Object) -> set[str]:
    return {c.name for c in obj.users_collection}


def iter_descendant_meshes(root_obj: bpy.types.Object) -> list[bpy.types.Object]:
    """Return all descendant MESH objects under `root_obj`."""
    meshes: list[bpy.types.Object] = []
    stack = list(root_obj.children)
    while stack:
        cur = stack.pop()
        stack.extend(cur.children)
        if cur.type == "MESH" and cur.data is not None:
            meshes.append(cur)
    return meshes


def _is_lightmapped_material(mat_name: str, mat_specs: dict) -> bool:
    if mat_name in NON_LIGHTMAPPED_MATERIALS or mat_name.startswith("Mat_Emissive_"):
        return False
    return bool(mat_specs.get(mat_name, {}).get("lightmapped", False))


def ensure_active_vertex_colors() -> None:
    """Ensure every mesh with a 'Color' attribute sets active_color & render_color_index cleanly."""
    for me in bpy.data.meshes:
        if me.color_attributes and "Color" in me.color_attributes:
            idx = me.color_attributes.find("Color")
            me.color_attributes.active_color = me.color_attributes["Color"]
            me.color_attributes.active_color_index = idx
            me.color_attributes.render_color_index = idx


def build_smoke_scene(contract: dict) -> None:
    """Build compact contract-complete miniature scene exercising 100% of pipeline paths."""
    cols = ensure_base_collections()

    # Main basalt plinth + paver deck + organic boulder
    bm_plinth = bmesh.new()
    common_kit.add_box(bm_plinth, (22.0, 18.0, 2.35), (0.0, 0.0, -0.425))
    common_kit.bmesh_to_object(bm_plinth, "Terrain_Plinth_Main", "Mat_Basalt_Plinth", cols["Col_Terrain"], bevel_width=0.04)

    bm_paver = bmesh.new()
    common_kit.add_box(bm_paver, (14.0, 11.0, 0.20), (0.0, 0.0, 0.86))
    common_kit.bmesh_to_object(bm_paver, "Terrain_Plaza_Paver", "Mat_Basalt_Paver", cols["Col_Terrain"])

    bm_boulder = bmesh.new()
    bmesh.ops.create_icosphere(bm_boulder, subdivisions=2, radius=0.9)
    common_kit.bmesh_to_object(
        bm_boulder, "Boulder_Smoke_01", "Mat_Basalt_Plinth", cols["Col_Props"], location=(-9.5, -5.5, 0.65), smooth=True
    )

    # 6 miniature landmark shells + warm emissive interiors + glass panes
    landmark_mats = [
        "Mat_Travertine_Wall",
        "Mat_Cedar_Slat",
        "Mat_Travertine_Wall",
        "Mat_Bronze_Frame",
        "Mat_Oak_Deck",
        "Mat_Terracotta_Accent",
    ]
    for idx, lm in enumerate(contract["landmarks"]):
        col = cols[lm["collection"]]
        bx, by, bz = lm["blenderPos"]
        bm_lm = bmesh.new()
        common_kit.add_box(bm_lm, (2.2, 1.8, 1.6), (0.0, 0.0, 0.78))
        common_kit.bmesh_to_object(
            bm_lm, f"Arch_{lm['id']}_Shell", landmark_mats[idx % len(landmark_mats)], col, location=(bx, by, bz), bevel_width=0.015
        )

        bm_em = bmesh.new()
        common_kit.add_box(bm_em, (0.6, 0.6, 0.35), (0.0, 0.0, 0.95))
        common_kit.bmesh_to_object(
            bm_em, f"Emissive_{lm['id']}_Core", "Mat_Emissive_Warm", cols["Col_Emissive"], location=(bx, by, bz)
        )

        bm_gl = bmesh.new()
        common_kit.add_box(bm_gl, (1.2, 0.03, 0.9), (0.0, -0.92, 0.85))
        common_kit.bmesh_to_object(
            bm_gl, f"Glass_{lm['id']}_Window", "Mat_Glass_LowIron", cols["Col_Glass"], location=(bx, by, bz)
        )

        for piv in lm["pivots"]:
            p_empty = common_kit.create_pivot(piv["name"], piv["blenderPos"], cols["Col_Pivots"], piv["threePos"])
            bm_p = bmesh.new()
            common_kit.add_box(bm_p, (0.36, 0.12, 0.36), (0.0, 0.0, 0.0))
            mat_id = "Mat_Emissive_Signal" if "Signal" in piv["name"] else "Mat_Bronze_Frame"
            p_child = common_kit.bmesh_to_object(bm_p, f"{piv['name']}_Mesh", mat_id, col)
            p_child.parent = p_empty

    for ap in contract.get("ambientPivots", []):
        p_empty = common_kit.create_pivot(ap["name"], ap["blenderPos"], cols["Col_Pivots"], ap["threePos"])
        bm_boat = bmesh.new()
        common_kit.add_box(bm_boat, (0.9, 2.0, 0.28), (0.0, 0.0, 0.14))
        boat_mesh = common_kit.bmesh_to_object(bm_boat, f"{ap['name']}_Hull", "Mat_Cedar_Slat", cols["Col_Props"])
        boat_mesh.parent = p_empty

    for roof in contract.get("cutawayRoofs", []):
        r_empty = common_kit.create_pivot(roof["name"], roof["blenderPos"], cols["Col_Pivots"], roof["threePos"])
        bm_rf = bmesh.new()
        common_kit.add_box(bm_rf, (2.4, 2.0, 0.18), (0.0, 0.0, 0.0))
        rf_mesh = common_kit.bmesh_to_object(bm_rf, f"{roof['name']}_Cap", "Mat_Cedar_Slat", cols["Col_Props"])
        rf_mesh.parent = r_empty

    for cp in contract.get("codexProps", []):
        if bpy.data.objects.get(cp["nodeName"]) is not None:
            continue
        bm_cp = bmesh.new()
        verts = common_kit.add_box(bm_cp, (0.28, 0.28, 0.28), (0.0, 0.0, 0.0))
        mat_id = "Mat_Emissive_Warm" if cp["nodeName"].startswith("Screen_") else "Mat_Miniature_Enamel"
        if mat_id == "Mat_Miniature_Enamel":
            common_kit.paint_verts_color(bm_cp, verts, "#C85A38")
        target_col = cols["Col_Emissive"] if mat_id == "Mat_Emissive_Warm" else cols["Col_Props"]
        common_kit.bmesh_to_object(bm_cp, cp["nodeName"], mat_id, target_col, location=cp["blenderPos"])

    # Representative botanical alpha-card canopy with COLOR_0 attribute
    bm_fol = bmesh.new()
    v0 = bm_fol.verts.new((-0.6, 0.0, 1.2))
    v1 = bm_fol.verts.new((0.6, 0.0, 1.2))
    v2 = bm_fol.verts.new((0.6, 0.0, 2.4))
    v3 = bm_fol.verts.new((-0.6, 0.0, 2.4))
    bm_fol.faces.new((v0, v1, v2, v3))
    fol_obj = common_kit.bmesh_to_object(
        bm_fol, "Foliage_Smoke_Canopy", "Mat_Foliage_Atlas", cols["Col_Foliage"], location=(-8.8, 3.2, 1.65), auto_uv=False
    )
    me_fol = fol_obj.data
    uv0 = me_fol.uv_layers.new(name="UVMap")
    for li, uv_co in enumerate([(0.0, 0.5), (0.5, 0.5), (0.5, 1.0), (0.0, 1.0)]):
        uv0.data[li].uv = uv_co
    col_attr = me_fol.color_attributes.new(name="Color", type="BYTE_COLOR", domain="CORNER")
    for li in range(len(me_fol.loops)):
        col_attr.data[li].color = (1.0, 1.0, 0.42, 0.75)
    me_fol.color_attributes.active_color = col_attr

    # Representative V3 Onsen cliff waterfall ribbon in Col_Glass with exact [0..1]^2 UVMap (v:1 crest -> v:0 splash)
    bm_wf = bmesh.new()
    wf_v0 = bm_wf.verts.new((-14.32, 0.04, -0.04))
    wf_v1 = bm_wf.verts.new((-14.32, 0.66, -0.04))
    wf_v2 = bm_wf.verts.new((-13.12, 0.66, 1.58))
    wf_v3 = bm_wf.verts.new((-13.12, 0.04, 1.58))
    bm_wf.faces.new((wf_v0, wf_v1, wf_v2, wf_v3))
    wf_obj = common_kit.bmesh_to_object(
        bm_wf, "Mesh_Onsen_Waterfall", "Mat_Water_Onsen", cols["Col_Glass"], auto_uv=False
    )
    me_wf = wf_obj.data
    wf_uv0 = me_wf.uv_layers.new(name="UVMap")
    for li, uv_co in enumerate([(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]):
        wf_uv0.data[li].uv = uv_co
    wf_uv0.active_render = True


def run_builders(contract: dict, smoke_test: bool = False) -> None:
    ensure_base_collections()
    if smoke_test:
        print("[assemble] Building --smoke-test miniature verification scene...")
        build_smoke_scene(contract)
    else:
        import build_east_wing
        import build_foliage_props
        import build_hq_hub
        import build_terrain
        import build_west_wing
        import v2_codex_props
        import v2_creatures
        import v2_figures
        import v2_hq_interior
        import v2_ielts_interior
        import v2_jp_interior
        import v2_maritime
        import v2_traffic
        import v2_west_interior
        import v3_arch_jewels
        import v3_coastal_flora
        import v3_harbor_story
        import v4_island_craft

        builders = (
            ("build_terrain.build", build_terrain.build),
            ("build_hq_hub.build", build_hq_hub.build),
            ("build_east_wing.build", build_east_wing.build),
            ("build_west_wing.build", build_west_wing.build),
            ("build_foliage_props.build", build_foliage_props.build),
            ("v2_hq_interior.build_hq_interior", v2_hq_interior.build_hq_interior),
            ("v2_jp_interior.build_jp_interior", v2_jp_interior.build_jp_interior),
            ("v2_ielts_interior.build_ielts_interior", v2_ielts_interior.build_ielts_interior),
            ("v2_west_interior.build_west_interior", v2_west_interior.build_west_interior),
            ("v2_maritime.build_maritime", v2_maritime.build_maritime),
            ("v2_traffic.build_traffic", v2_traffic.build_traffic),
            ("v2_creatures.build_shoreline_wildlife_props", v2_creatures.build_shoreline_wildlife_props),
            ("v2_figures.build_figures", v2_figures.build_figures),
            ("v2_codex_props.build_codex_props", v2_codex_props.build_codex_props),
            ("v3_harbor_story.build_harbor_story", v3_harbor_story.build_harbor_story),
            ("v3_arch_jewels.build_arch_jewels", v3_arch_jewels.build_arch_jewels),
            ("v3_coastal_flora.build_coastal_flora", v3_coastal_flora.build_coastal_flora),
            ("v4_island_craft.build_island_craft", v4_island_craft.build_island_craft),
        )
        for label, fn in builders:
            print(f"[assemble] Running {label}(contract)...")
            fn(contract)

    bpy.context.view_layer.update()

    # Make shared static mesh datablocks single-user before baking world transforms
    static_meshes: list[bpy.types.Object] = []
    for obj in list(bpy.data.objects):
        if obj.type != "MESH" or obj.data is None:
            continue
        if is_under_pivot(obj):
            continue
        if obj.data.users > 1:
            obj.data = obj.data.copy()
        static_meshes.append(obj)

    common_kit.apply_all_transforms(static_meshes)
    ensure_active_vertex_colors()
    bpy.context.view_layer.update()


def build_all(contract: dict | None = None, smoke_test: bool = False) -> dict:
    """Clear scene, load world_contract.json if omitted, and assemble all 18 V4 modules."""
    clear_scene()
    c = contract if contract is not None else common_kit.load_contract()
    run_builders(c, smoke_test=smoke_test)
    return c


def is_solid_audit_mesh(obj: bpy.types.Object, contract: dict) -> bool:
    if obj.type != "MESH":
        return False
    if get_obj_collection_names(obj) & EXCLUDED_SOLID_COLLECTIONS:
        return False
    mat_specs = contract["materials"]
    mats = [s.material for s in obj.material_slots if s.material is not None]
    if mats and all(mat_specs.get(m.name, {}).get("family") in NON_SOLID_MAT_FAMILIES for m in mats):
        return False
    return True


V4_CRAFT_EXPECTED = (
    ("Arch_V4_Craft_Travertine", "Col_Props", "Mat_Travertine_Wall"),
    ("Arch_V4_Craft_Basalt", "Col_Props", "Mat_Basalt_Plinth"),
    ("Arch_V4_Craft_Cedar", "Col_Props", "Mat_Cedar_Slat"),
    ("Arch_V4_Craft_Bronze", "Col_Props", "Mat_Bronze_Frame"),
    ("Arch_V4_Craft_Brass", "Col_Props", "Mat_Brass_Warm"),
    ("Arch_V4_Craft_Enamel", "Col_Props", "Mat_Miniature_Enamel"),
    ("Emissive_V4_Craft", "Col_Emissive", "Mat_Emissive_Warm"),
)


def _audit_v4_scene_rules(non_manifold_meshes: list[dict]) -> tuple[list[str], dict]:
    """Validate V4 Props_Maquette_Figures, Pivot_Roof_HQ_Cutaway child count, and V4 craft batches."""
    errors: list[str] = []
    nm_by_name = {item["object"]: item["nonManifoldEdges"] for item in non_manifold_meshes}

    # 1. Props_Maquette_Figures exists and <= 2,000 triangles
    fig_obj = bpy.data.objects.get("Props_Maquette_Figures")
    fig_info: dict = {"name": "Props_Maquette_Figures", "exists": False, "triangles": 0, "maxTriangles": 2000, "passed": False}
    if fig_obj is None or fig_obj.type != "MESH" or fig_obj.data is None or len(fig_obj.data.polygons) == 0:
        errors.append("Missing or empty Props_Maquette_Figures mesh object")
    else:
        fig_tris = sum(max(0, len(p.vertices) - 2) for p in fig_obj.data.polygons)
        fig_nm = nm_by_name.get("Props_Maquette_Figures", 0)
        fig_ok = 0 < fig_tris <= 2000 and fig_nm == 0
        if fig_tris > 2000:
            errors.append(f"Props_Maquette_Figures triangle count {fig_tris} exceeds V4 cap 2000")
        if fig_nm > 0:
            errors.append(f"Props_Maquette_Figures has {fig_nm} non-manifold edges")
        fig_info = {
            "name": "Props_Maquette_Figures",
            "exists": True,
            "triangles": fig_tris,
            "maxTriangles": 2000,
            "nonManifoldEdges": fig_nm,
            "passed": fig_ok,
        }

    # 2. Pivot_Roof_HQ_Cutaway keeps exact 4 direct child meshes (+0 draw calls for solar louvers & weather dish)
    hq_roof = bpy.data.objects.get("Pivot_Roof_HQ_Cutaway")
    roof_info: dict = {
        "name": "Pivot_Roof_HQ_Cutaway",
        "exists": False,
        "directChildMeshes": [],
        "directChildMeshCount": 0,
        "expectedDirectChildMeshCount": 4,
        "passed": False,
    }
    if hq_roof is None:
        errors.append("Missing Pivot_Roof_HQ_Cutaway pivot")
    else:
        direct_meshes = sorted(ch.name for ch in hq_roof.children if ch.type == "MESH" and ch.data is not None)
        roof_ok = len(direct_meshes) == 4
        if not roof_ok:
            errors.append(
                f"Pivot_Roof_HQ_Cutaway has {len(direct_meshes)} direct child meshes "
                f"(expected 4 for +0 draw-call solar louvers & weather dish): {direct_meshes}"
            )
        roof_info = {
            "name": "Pivot_Roof_HQ_Cutaway",
            "exists": True,
            "directChildMeshes": direct_meshes,
            "directChildMeshCount": len(direct_meshes),
            "expectedDirectChildMeshCount": 4,
            "passed": roof_ok,
        }

    # 3. V4 island craft static meshes & emissive batch collections/materials
    craft_info: list[dict] = []
    for obj_name, exp_col, exp_mat in V4_CRAFT_EXPECTED:
        obj = bpy.data.objects.get(obj_name)
        if obj is None or obj.type != "MESH" or obj.data is None or len(obj.data.polygons) == 0:
            errors.append(f"Missing or empty V4 craft mesh: {obj_name}")
            craft_info.append({"name": obj_name, "exists": False, "passed": False})
            continue
        cols = get_obj_collection_names(obj)
        mats = [s.material.name for s in obj.material_slots if s.material is not None]
        tris = sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        nm = nm_by_name.get(obj_name, 0)
        ok = (exp_col in cols) and (mats == [exp_mat]) and (nm == 0)
        if exp_col not in cols:
            errors.append(f"{obj_name} must be in {exp_col} (found {sorted(cols)})")
        if mats != [exp_mat]:
            errors.append(f"{obj_name} material slots {mats} != [{exp_mat}]")
        if nm > 0:
            errors.append(f"{obj_name} has {nm} non-manifold edges")
        craft_info.append(
            {"name": obj_name, "exists": True, "collection": exp_col, "material": exp_mat, "triangles": tris, "passed": ok}
        )

    return errors, {"figures": fig_info, "hqRoofCutaway": roof_info, "craftMeshes": craft_info}


def run_gate_a_audit(contract: dict, smoke_test: bool = False) -> dict:
    """Audit 33 Pivot_* nodes, 16 codexProps, V4 Mesh_Onsen_Waterfall, figures, HQ roof, V4 craft & solids."""
    RENDERS_TMP.mkdir(parents=True, exist_ok=True)
    required_pivots = (
        [p for lm in contract["landmarks"] for p in lm["pivots"]]
        + list(contract.get("ambientPivots", []))
        + list(contract.get("cutawayRoofs", []))
    )

    pivot_results = []
    pivot_errors = []
    for spec in required_pivots:
        pname = spec["name"]
        expected = Vector(tuple(float(v) for v in spec["blenderPos"]))
        obj = bpy.data.objects.get(pname)
        if obj is None:
            pivot_errors.append(f"Missing pivot: {pname}")
            pivot_results.append({"name": pname, "exists": False, "passed": False})
            continue

        obj["cp_pivot"] = True
        obj["cp_three_pos"] = [float(v) for v in spec["threePos"]]
        bpy.context.view_layer.update()

        actual = obj.matrix_world.translation.copy()
        drift = float((actual - expected).length)
        sc = obj.matrix_world.to_scale()
        scale_err = max(abs(sc.x - 1.0), abs(sc.y - 1.0), abs(sc.z - 1.0))

        desc_meshes = iter_descendant_meshes(obj)
        child_meshes = [ch.name for ch in desc_meshes]
        child_polys = sum(len(ch.data.polygons) for ch in desc_meshes)

        ok = (drift <= PIVOT_DRIFT_TOLERANCE_M) and (scale_err <= 1e-4) and (child_polys > 0)
        if not ok:
            pivot_errors.append(
                f"Pivot {pname} invalid: drift={drift:.6f}m (limit {PIVOT_DRIFT_TOLERANCE_M}m), "
                f"scale_err={scale_err:.6f}, child_polys={child_polys}"
            )
        pivot_results.append(
            {
                "name": pname,
                "exists": True,
                "driftMeters": round(drift, 7),
                "scale": [round(sc.x, 5), round(sc.y, 5), round(sc.z, 5)],
                "childMeshes": child_meshes,
                "childPolygons": child_polys,
                "passed": ok,
            }
        )

    codex_specs = list(contract.get("codexProps", []))
    codex_results = []
    codex_errors = []
    for cp in codex_specs:
        cid = cp["id"]
        nname = cp["nodeName"]
        obj = bpy.data.objects.get(nname)
        if obj is None:
            codex_errors.append(f"Missing codex node: {nname} (id={cid})")
            codex_results.append({"id": cid, "nodeName": nname, "exists": False, "passed": False})
            continue
        actual = obj.matrix_world.translation.copy()
        codex_results.append(
            {
                "id": cid,
                "nodeName": nname,
                "exists": True,
                "type": obj.type,
                "worldPos": [round(float(actual.x), 4), round(float(actual.y), 4), round(float(actual.z), 4)],
                "passed": True,
            }
        )

    # Clean tiny accidental doubles & degenerate faces on solid meshes, then audit
    non_manifold_meshes = []
    degenerate_meshes = []
    total_tris = 0
    solid_checked = 0

    for obj in sorted(bpy.data.objects, key=lambda o: o.name):
        if obj.type != "MESH" or obj.data is None:
            continue
        me = obj.data
        if is_solid_audit_mesh(obj, contract):
            solid_checked += 1
            bm = bmesh.new()
            bm.from_mesh(me)
            bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
            degen_f = [f for f in bm.faces if f.calc_area() < 1e-7]
            if degen_f:
                bmesh.ops.delete(bm, geom=degen_f, context="FACES")
            loose_v = [v for v in bm.verts if not v.link_faces]
            if loose_v:
                bmesh.ops.delete(bm, geom=loose_v, context="VERTS")
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

            nm_edges = sum(1 for e in bm.edges if not e.is_manifold)
            rem_degen = sum(1 for f in bm.faces if f.calc_area() < 1e-7)
            bm.to_mesh(me)
            bm.free()
            me.update()

            if nm_edges > 0:
                non_manifold_meshes.append({"object": obj.name, "nonManifoldEdges": nm_edges})
            if rem_degen > 0:
                degenerate_meshes.append({"object": obj.name, "degenerateFaces": rem_degen})

        total_tris += sum(max(0, len(p.vertices) - 2) for p in me.polygons)

    ensure_active_vertex_colors()
    enamel_errors = []
    enamel_checked = 0
    for obj in sorted(bpy.data.objects, key=lambda o: o.name):
        if obj.type != "MESH" or obj.data is None:
            continue
        mats = [s.material.name for s in obj.material_slots if s.material is not None]
        if "Mat_Miniature_Enamel" in mats:
            enamel_checked += 1
            ca = obj.data.color_attributes
            if "Color" not in ca or ca.active_color is None or ca.render_color_index < 0:
                enamel_errors.append(f"Enamel mesh missing active/render Color attribute: {obj.name}")

    # Verify V4 Mesh_Onsen_Waterfall in Col_Glass (320 tris, [0..1]^2 UVMap: v=1.0 overflow -> 0.55 lip -> 0.0 splash)
    waterfall_errors: list[str] = []
    waterfall_info: dict = {"name": "Mesh_Onsen_Waterfall", "exists": False, "passed": False}
    wf_obj = bpy.data.objects.get("Mesh_Onsen_Waterfall")
    if wf_obj is None or wf_obj.type != "MESH" or wf_obj.data is None or len(wf_obj.data.polygons) == 0:
        waterfall_errors.append("Missing or empty Mesh_Onsen_Waterfall mesh object")
    else:
        wf_cols = get_obj_collection_names(wf_obj)
        in_col_glass = "Col_Glass" in wf_cols
        excluded_from_bake = bool(wf_cols & EXCLUDED_BAKE_COLLECTIONS)
        excluded_from_solid = not is_solid_audit_mesh(wf_obj, contract)
        if not in_col_glass:
            waterfall_errors.append(f"Mesh_Onsen_Waterfall must be in Col_Glass (found: {sorted(wf_cols)})")
        if not excluded_from_bake:
            waterfall_errors.append("Mesh_Onsen_Waterfall is not excluded from static lightmap baking")
        if not excluded_from_solid:
            waterfall_errors.append("Mesh_Onsen_Waterfall is not excluded from solid-manifold audit")

        wf_me = wf_obj.data
        wf_tris = sum(max(0, len(p.vertices) - 2) for p in wf_me.polygons)
        if (not smoke_test) and wf_tris != 320:
            waterfall_errors.append(f"Mesh_Onsen_Waterfall triangle count {wf_tris} != 320 (expected 8x20 V4 grid)")

        uv_layer = wf_me.uv_layers.get("UVMap")
        uv_bounds = None
        v_flows_downward = False
        overflow_v_min = None
        lip_z_mean = None
        splash_v_max = None
        if uv_layer is None or len(uv_layer.data) == 0:
            waterfall_errors.append("Mesh_Onsen_Waterfall missing UVMap (TEXCOORD_0)")
        else:
            u_min, u_max, v_min, v_max = 1e9, -1e9, 1e9, -1e9
            out_of_range = 0
            high_v_z: list[float] = []
            low_v_z: list[float] = []
            wf_samples: list[tuple[float, float]] = []
            mw = wf_obj.matrix_world
            for poly in wf_me.polygons:
                for li in poly.loop_indices:
                    u = float(uv_layer.data[li].uv.x)
                    v = float(uv_layer.data[li].uv.y)
                    if (
                        not math.isfinite(u)
                        or not math.isfinite(v)
                        or u < -1e-4
                        or u > 1.0 + 1e-4
                        or v < -1e-4
                        or v > 1.0 + 1e-4
                    ):
                        out_of_range += 1
                    else:
                        u_min, u_max = min(u_min, u), max(u_max, u)
                        v_min, v_max = min(v_min, v), max(v_max, v)
                        vz = float((mw @ wf_me.vertices[wf_me.loops[li].vertex_index].co).z)
                        wf_samples.append((v, vz))
                        if v >= 0.9:
                            high_v_z.append(vz)
                        elif v <= 0.1:
                            low_v_z.append(vz)
            if out_of_range > 0:
                waterfall_errors.append(f"Mesh_Onsen_Waterfall UVMap has {out_of_range} loops outside [0, 1]^2")
            elif u_min > 0.05 or u_max < 0.95 or v_min > 0.05 or v_max < 0.95:
                waterfall_errors.append(
                    f"Mesh_Onsen_Waterfall UVMap does not span [0, 1]^2 "
                    f"(u=[{u_min:.4f}, {u_max:.4f}], v=[{v_min:.4f}, {v_max:.4f}])"
                )
            if high_v_z and low_v_z:
                v_flows_downward = (sum(high_v_z) / len(high_v_z)) > (sum(low_v_z) / len(low_v_z))
                if not v_flows_downward:
                    waterfall_errors.append(
                        "Mesh_Onsen_Waterfall UVMap v orientation inverted (expected v=1 overflow -> v=0 splash)"
                    )
            if not smoke_test:
                overflow_vs = [v for v, vz in wf_samples if vz > 1.79]
                lip_zs = [vz for v, vz in wf_samples if abs(v - 0.55) <= 0.01]
                splash_vs = [v for v, vz in wf_samples if vz < 0.05]
                if not overflow_vs:
                    waterfall_errors.append("Mesh_Onsen_Waterfall missing rotenburo overflow loops at z > 1.79")
                else:
                    overflow_v_min = round(min(overflow_vs), 5)
                    if overflow_v_min < 0.99:
                        waterfall_errors.append(
                            f"Mesh_Onsen_Waterfall rotenburo overflow (z > 1.79) min v={overflow_v_min:.4f} < 0.99 (expected v=1.0)"
                        )
                if not lip_zs:
                    waterfall_errors.append("Mesh_Onsen_Waterfall missing cliff lip loops at v≈0.55")
                else:
                    lip_z_mean = round(sum(lip_zs) / len(lip_zs), 5)
                    if abs(lip_z_mean - 1.58) > 0.03:
                        waterfall_errors.append(
                            f"Mesh_Onsen_Waterfall cliff lip (v≈0.55) mean z={lip_z_mean:.4f}m != 1.58m (±0.03m)"
                        )
                if not splash_vs:
                    waterfall_errors.append("Mesh_Onsen_Waterfall missing splash loops at z < 0.05")
                else:
                    splash_v_max = round(max(splash_vs), 5)
                    if splash_v_max > 0.01:
                        waterfall_errors.append(
                            f"Mesh_Onsen_Waterfall splash (z < 0.05) max v={splash_v_max:.4f} > 0.01 (expected v=0.0)"
                        )
            uv_bounds = {
                "uMin": round(u_min, 5) if u_min < 1e8 else None,
                "uMax": round(u_max, 5) if u_max > -1e8 else None,
                "vMin": round(v_min, 5) if v_min < 1e8 else None,
                "vMax": round(v_max, 5) if v_max > -1e8 else None,
            }

        waterfall_info = {
            "name": "Mesh_Onsen_Waterfall",
            "exists": True,
            "inColGlass": in_col_glass,
            "excludedFromBake": excluded_from_bake,
            "excludedFromSolidAudit": excluded_from_solid,
            "triangles": wf_tris,
            "expectedTriangles": 320,
            "uvBounds": uv_bounds,
            "vFlowsDownward": v_flows_downward,
            "overflowVMin": overflow_v_min,
            "lipZMean": lip_z_mean,
            "splashVMax": splash_v_max,
            "passed": len(waterfall_errors) == 0,
        }

    v4_errors: list[str] = []
    v4_checks: dict = {}
    if not smoke_test:
        v4_errors, v4_checks = _audit_v4_scene_rules(non_manifold_meshes)

    all_errors = pivot_errors + codex_errors + enamel_errors + waterfall_errors + v4_errors
    report = {
        "passed": len(all_errors) == 0 and len(degenerate_meshes) == 0,
        "objectCount": len(bpy.data.objects),
        "meshCount": sum(1 for o in bpy.data.objects if o.type == "MESH"),
        "solidMeshesAudited": solid_checked,
        "totalTriangles": total_tris,
        "materialCount": len(bpy.data.materials),
        "pivotsRequired": len(required_pivots),
        "pivotsVerified": sum(1 for p in pivot_results if p.get("passed")),
        "pivotErrors": pivot_errors,
        "codexPropsRequired": len(codex_specs),
        "codexPropsVerified": sum(1 for c_res in codex_results if c_res.get("passed")),
        "codexErrors": codex_errors,
        "enamelMeshesVerified": enamel_checked - len(enamel_errors),
        "enamelErrors": enamel_errors,
        "waterfall": waterfall_info,
        "waterfallErrors": waterfall_errors,
        "v4Checks": v4_checks,
        "v4Errors": v4_errors,
        "nonManifoldTotalEdges": sum(x["nonManifoldEdges"] for x in non_manifold_meshes),
        "nonManifoldMeshes": non_manifold_meshes,
        "degenerateMeshes": degenerate_meshes,
        "pivots": pivot_results,
        "codexProps": codex_results,
    }
    report_path = RENDERS_TMP / "gate_a_report.json"
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    fig_summary = (
        f"{v4_checks['figures']['triangles']}/2000" if "figures" in v4_checks else "smoke"
    )
    roof_summary = (
        f"{v4_checks['hqRoofCutaway']['directChildMeshCount']}/4" if "hqRoofCutaway" in v4_checks else "smoke"
    )
    print(
        f"[Gate A V4] Pivots: {report['pivotsVerified']}/{report['pivotsRequired']} | "
        f"Codex: {report['codexPropsVerified']}/{report['codexPropsRequired']} | "
        f"Waterfall: {'PASS' if waterfall_info.get('passed') else 'FAIL'} ({waterfall_info.get('triangles', 0)}t) | "
        f"Figures: {fig_summary} | HQRoofKids: {roof_summary} | "
        f"Enamel COLOR_0: {report['enamelMeshesVerified']}/{enamel_checked} | "
        f"Tris: {total_tris:,} | Non-manifold edges: {report['nonManifoldTotalEdges']} | "
        f"Degenerate meshes: {len(degenerate_meshes)} -> {report_path}"
    )
    if all_errors:
        raise RuntimeError("Gate A V4 Audit FAILED:\n  " + "\n  ".join(all_errors))
    return report


def classify_uv_weight(obj: bpy.types.Object) -> float:
    cols = get_obj_collection_names(obj)
    if any(c.startswith("Col_Landmark_") for c in cols):
        return 1.4
    nl = obj.name.lower()
    mats = [s.material.name for s in obj.material_slots if s.material is not None]
    if any(k in nl for k in ("plinth", "cliff", "boulder", "rock", "seawall", "strata", "underside", "seastack", "islet")):
        return 0.5
    if "Col_Terrain" in cols and mats == ["Mat_Basalt_Plinth"]:
        return 0.5
    return 1.0


def build_dual_uv_atlas(contract: dict) -> list[bpy.types.Object]:
    """Build UVMap (TEXCOORD_0) + non-overlapping hero-weighted UVMap_Light (TEXCOORD_1)."""
    mat_specs = contract["materials"]
    baked_objs: list[bpy.types.Object] = []
    neutral_objs: list[bpy.types.Object] = []

    for obj in sorted(bpy.data.objects, key=lambda o: o.name):
        if obj.type != "MESH" or obj.data is None or len(obj.data.polygons) == 0:
            continue
        me = obj.data
        if not me.uv_layers:
            common_kit.ensure_uv0_box(me)
        else:
            me.uv_layers[0].name = "UVMap"
        while len(me.uv_layers) > 1:
            me.uv_layers.remove(me.uv_layers[-1])

        cols = get_obj_collection_names(obj)
        mats = [s.material for s in obj.material_slots if s.material is not None]
        has_lightmapped_mat = any(_is_lightmapped_material(m.name, mat_specs) for m in mats)
        is_excluded_col = bool(cols & EXCLUDED_BAKE_COLLECTIONS)

        if (not is_excluded_col) and (not is_under_pivot(obj)) and has_lightmapped_mat:
            if me.users > 1:
                obj.data = me.copy()
                me = obj.data
            me.uv_layers.new(name="UVMap_Light")
            baked_objs.append(obj)
        elif has_lightmapped_mat:
            # Pivot children (cutaway roofs, vessels/vehicles, louvers, skiff) sharing a
            # lightmapped architectural material sample the neutral patch (0.992, 0.992)
            # without wasting UV1 atlas texels; non-lightmapped materials (Mat_Miniature_Enamel,
            # Glass, Foliage, Emissive, Metals) never receive UVMap_Light.
            if me.users > 1:
                obj.data = me.copy()
                me = obj.data
            uv_l = me.uv_layers.new(name="UVMap_Light")
            for loop in uv_l.data:
                loop.uv = (0.992, 0.992)
            neutral_objs.append(obj)

    if not baked_objs:
        raise RuntimeError("No static baked opaque meshes found for UVMap_Light!")

    if bpy.context.active_object and bpy.context.active_object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.select_all(action="DESELECT")

    for obj in baked_objs:
        obj.hide_viewport = False
        obj.hide_set(False)
        obj.select_set(True)
        obj.data.uv_layers.active = obj.data.uv_layers["UVMap_Light"]

    bpy.context.view_layer.objects.active = baked_objs[0]
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(
        angle_limit=math.radians(66.0),
        island_margin=0.008,
        area_weight=0.0,
        correct_aspect=True,
        scale_to_bounds=False,
    )
    bpy.ops.object.mode_set(mode="OBJECT")

    # Apply hero prominence UV island weighting before global atlas pack
    for obj in baked_objs:
        w = classify_uv_weight(obj)
        uv_data = obj.data.uv_layers["UVMap_Light"].data
        for d in uv_data:
            d.uv.x *= w
            d.uv.y *= w

    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.context.scene.tool_settings.use_uv_select_sync = True
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.pack_islands(margin=0.006, margin_method="SCALED", rotate=True, scale=True, shape_method="CONVEX")
    bpy.ops.object.mode_set(mode="OBJECT")

    # Remap packed [0, 1] into [0.006, 0.980] so coords stay strictly in [0.004, 0.996] and spare (0.992, 0.992)
    min_u, max_u, min_v, max_v = 1e9, -1e9, 1e9, -1e9
    for obj in baked_objs:
        for d in obj.data.uv_layers["UVMap_Light"].data:
            u = 0.006 + float(d.uv.x) * 0.974
            v = 0.006 + float(d.uv.y) * 0.974
            d.uv = (u, v)
            min_u, max_u = min(min_u, u), max(max_u, u)
            min_v, max_v = min(min_v, v), max(max_v, v)

    for obj in baked_objs + neutral_objs:
        obj.data.uv_layers["UVMap"].active_render = True

    # Verify V4 craft meshes obey contract lightmapped rules (Arch_V4_Craft_{Travertine,Basalt,Cedar,Bronze} baked;
    # Arch_V4_Craft_{Enamel,Brass} & Emissive_V4_Craft unlightmapped with no UVMap_Light).
    baked_names = {obj.name for obj in baked_objs}
    for obj_name, _, exp_mat in V4_CRAFT_EXPECTED:
        obj = bpy.data.objects.get(obj_name)
        if obj is None or obj.type != "MESH" or obj.data is None:
            continue
        expect_baked = _is_lightmapped_material(exp_mat, mat_specs) and not (
            get_obj_collection_names(obj) & EXCLUDED_BAKE_COLLECTIONS
        )
        has_uv_light = "UVMap_Light" in obj.data.uv_layers
        if expect_baked and (obj_name not in baked_names or not has_uv_light):
            raise RuntimeError(f"[UV2] Expected lightmapped V4 craft mesh {obj_name} ({exp_mat}) to receive UVMap_Light")
        if (not expect_baked) and has_uv_light:
            raise RuntimeError(f"[UV2] Unlightmapped V4 craft mesh {obj_name} ({exp_mat}) must not receive UVMap_Light")

    print(
        f"[UV2] Packed {len(baked_objs)} baked meshes (+{len(neutral_objs)} neutral pivot meshes) "
        f"into [{min_u:.4f}..{max_u:.4f}, {min_v:.4f}..{max_v:.4f}]"
    )
    return baked_objs


def configure_cycles_metal(scene: bpy.types.Scene, samples: int = 40) -> None:
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    has_metal = False
    for dev in prefs.devices:
        dev.use = dev.type == "METAL"
        if dev.use:
            has_metal = True
    scene.cycles.device = "GPU" if has_metal else "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 1
    scene.cycles.transmission_bounces = 2
    scene.cycles.transparent_max_bounces = 4
    scene.cycles.sample_clamp_indirect = 6.0
    scene.cycles.use_denoising = False
    scene.render.bake.margin = 16
    scene.render.bake.margin_type = "EXTEND"
    scene.render.bake.use_clear = True
    scene.render.bake.use_selected_to_active = False


def denoise_float_oidn(raw_rgba: np.ndarray, tag: str) -> np.ndarray:
    """Run Blender 5.3 CPU OIDN via scene.compositor_effects.new('OIDN') on linear float32 Raw EXR."""
    h, w, _ = raw_rgba.shape
    src_img = bpy.data.images.new(name=f"__OIDN_In_{tag}", width=w, height=h, alpha=True, float_buffer=True)
    src_img.colorspace_settings.name = "Non-Color"
    src_img.pixels.foreach_set(np.ascontiguousarray(raw_rgba, dtype=np.float32).ravel())

    ds = bpy.data.scenes.new(f"__OIDN_Scene_{tag}")
    ds.render.engine = "CYCLES"
    ds.cycles.device = "CPU"
    ds.cycles.samples = 1
    ds.render.resolution_x = w
    ds.render.resolution_y = h
    ds.render.resolution_percentage = 100
    ds.render.compositor_device = "CPU"
    ds.view_settings.view_transform = "Raw"
    ds.view_settings.look = "None"
    ds.render.image_settings.file_format = "OPEN_EXR"
    ds.render.image_settings.color_depth = "32"
    ds.render.image_settings.color_mode = "RGBA"
    ds.render.use_compositing = True
    ds.render.use_sequencer = False

    cam_data = bpy.data.cameras.new(f"__OIDN_Cam_{tag}")
    cam_obj = bpy.data.objects.new(f"__OIDN_Cam_{tag}", cam_data)
    ds.collection.objects.link(cam_obj)
    ds.camera = cam_obj

    ng = bpy.data.node_groups.new(f"__OIDN_NG_{tag}", "CompositorNodeTree")
    ng.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    n_img = ng.nodes.new("CompositorNodeImage")
    n_img.image = src_img
    n_dn = ng.nodes.new("CompositorNodeDenoise")
    n_dn.inputs["HDR"].default_value = True
    n_dn.inputs["Prefilter"].default_value = "Accurate"
    n_dn.inputs["Quality"].default_value = "High"
    n_out = ng.nodes.new("NodeGroupOutput")
    ng.links.new(n_img.outputs["Image"], n_dn.inputs["Image"])
    ng.links.new(n_dn.outputs["Image"], n_out.inputs["Image"])

    eff = ds.compositor_effects.new("OIDN")
    eff.node_group = ng

    tmp_exr = Path(tempfile.gettempdir()) / f"cp_oidn_{tag}.exr"
    ds.render.filepath = str(tmp_exr)
    bpy.ops.render.render(scene=ds.name, write_still=True)

    loaded = bpy.data.images.load(str(tmp_exr))
    out = np.empty(h * w * 4, dtype=np.float32)
    loaded.pixels.foreach_get(out)
    out = out.reshape((h, w, 4))

    bpy.data.images.remove(loaded)
    bpy.data.scenes.remove(ds)
    bpy.data.objects.remove(cam_obj, do_unlink=True)
    bpy.data.cameras.remove(cam_data)
    bpy.data.node_groups.remove(ng)
    bpy.data.images.remove(src_img)
    if tmp_exr.exists():
        tmp_exr.unlink()
    return out


def dilate_rgb(rgb: np.ndarray, mask: np.ndarray, iterations: int = 16) -> np.ndarray:
    out = rgb.copy()
    filled = mask.copy()
    if not np.any(filled):
        return out
    offsets = ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1))
    for _ in range(iterations):
        if np.all(filled):
            break
        acc = np.zeros_like(out)
        cnt = np.zeros(filled.shape, dtype=np.float32)
        for dy, dx in offsets:
            sm = np.roll(filled, (dy, dx), axis=(0, 1)).astype(np.float32)
            sr = np.roll(out, (dy, dx), axis=(0, 1))
            acc += sr * sm[..., None]
            cnt += sm
        grow = (~filled) & (cnt > 0.0)
        if not np.any(grow):
            break
        out[grow] = acc[grow] / cnt[grow, None]
        filled = filled | grow
    return out


def _make_bake_mat(name: str, bake_img: bpy.types.Image, mode: str) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bake_img
    tex.select = True
    nt.nodes.active = tex

    if mode == "MASK":
        em = nt.nodes.new("ShaderNodeEmission")
        em.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
        em.inputs["Strength"].default_value = 1.0
        nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    elif mode == "AO":
        ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
        ao.samples = 16
        ao.only_local = False
        ao.inputs["Distance"].default_value = 1.6
        em = nt.nodes.new("ShaderNodeEmission")
        em.inputs["Strength"].default_value = 1.0
        nt.links.new(ao.outputs["AO"], em.inputs["Color"])
        nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    else:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        bsdf.inputs["Base Color"].default_value = (0.85, 0.85, 0.85, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.95
        bsdf.inputs["Metallic"].default_value = 0.0
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def _set_world_sky(scene: bpy.types.Scene, color: tuple[float, float, float], strength: float) -> None:
    if scene.world is None:
        scene.world = bpy.data.worlds.new("IslandWorld")
    nt = scene.world.node_tree
    nt.nodes.clear()
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (color[0], color[1], color[2], 1.0)
    bg.inputs["Strength"].default_value = strength
    wo = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(bg.outputs["Background"], wo.inputs["Surface"])


def _spawn_night_accent_lights(contract: dict, scene: bpy.types.Scene) -> list[bpy.types.Object]:
    """Place warm 2500K interior accent point lights inside all 6 landmarks for bake & dusk shots."""
    warm_rgb = (1.0, 0.34, 0.07)  # Linear ~2500K tungsten-amber
    energies = {"hq": 40.0, "jp": 36.0, "ielts8": 38.0, "1takepass": 30.0, "workout": 34.0, "pillsreminder": 34.0}
    offsets = {
        "hq": (0.0, 0.0, 1.35),
        "jp": (0.42, 0.30, 1.25),
        "ielts8": (0.0, 0.0, 2.40),
        "1takepass": (0.0, 0.0, 0.65),
        "workout": (0.0, 0.0, 1.25),
        "pillsreminder": (0.0, 0.0, 1.15),
    }
    spawned: list[bpy.types.Object] = []
    for lm in contract["landmarks"]:
        lid = lm["id"]
        bx, by, bz = lm["blenderPos"]
        dx, dy, dz = offsets.get(lid, (0.0, 0.0, 1.2))
        ldata = bpy.data.lights.new(name=f"__NightLight_{lid}", type="POINT")
        ldata.color = warm_rgb
        ldata.energy = energies.get(lid, 32.0)
        ldata.shadow_soft_size = 0.45
        lobj = bpy.data.objects.new(f"__NightLight_{lid}", ldata)
        lobj.location = Vector((bx + dx, by + dy, bz + dz))
        scene.collection.objects.link(lobj)
        spawned.append(lobj)
    return spawned


def _collect_cutaway_roof_meshes(contract: dict) -> list[bpy.types.Object]:
    """Collect all mesh descendants of the 3 cutaway roof pivots."""
    roof_names = list(CUTAWAY_ROOF_PIVOTS)
    for spec in contract.get("cutawayRoofs", []):
        if spec["name"] not in roof_names:
            roof_names.append(spec["name"])
    seen: set[str] = set()
    meshes: list[bpy.types.Object] = []
    for rname in roof_names:
        robj = bpy.data.objects.get(rname)
        if robj is None:
            continue
        for m in iter_descendant_meshes(robj):
            if m.name not in seen:
                seen.add(m.name)
                meshes.append(m)
    return meshes


def _suppress_bake_occluders(contract: dict) -> tuple[list[tuple[bpy.types.Object, bool, bool]], list[bpy.types.Object]]:
    """Disable shadow/diffuse occlusion on cutaway roofs, glass, and moving Pivot_* meshes during bake."""
    saved_vis: list[tuple[bpy.types.Object, bool, bool]] = []
    seen: set[str] = set()

    # Explicitly disable visible_shadow (and visible_diffuse) on all 3 cutaway roof subtrees
    cutaway_meshes = _collect_cutaway_roof_meshes(contract)
    for obj in cutaway_meshes:
        seen.add(obj.name)
        saved_vis.append((obj, obj.visible_shadow, obj.visible_diffuse))
        obj.visible_shadow = False
        obj.visible_diffuse = False

    # Hide Col_Glass and moving Pivot_* children from shadow/diffuse rays during static bake
    for obj in bpy.data.objects:
        if obj.type != "MESH" or obj.name in seen:
            continue
        cols = get_obj_collection_names(obj)
        mats = [s.material.name for s in obj.material_slots if s.material]
        is_glass = ("Col_Glass" in cols) or any(m in ("Mat_Glass_LowIron", "Mat_Water_Onsen") for m in mats)
        if is_glass or is_under_pivot(obj):
            seen.add(obj.name)
            saved_vis.append((obj, obj.visible_shadow, obj.visible_diffuse))
            obj.visible_shadow = False
            if is_under_pivot(obj):
                obj.visible_diffuse = False

    print(f"[Bake] Disabled shadow/diffuse on {len(cutaway_meshes)} cutaway roof meshes (+{len(saved_vis) - len(cutaway_meshes)} glass/pivot meshes)")
    return saved_vis, cutaway_meshes


def bake_three_channel_lightmap(contract: dict, baked_objs: list[bpy.types.Object], bake_size: int, smoke_test: bool) -> None:
    """Run 3-pass Cycles Metal GPU bake (R=AO, G=DaySky OIDN, B=NightWarm OIDN) + 16px dilation."""
    RENDERS_TMP.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    diffuse_samples = 12 if smoke_test else 64
    ao_samples = 8 if smoke_test else 24
    configure_cycles_metal(scene, samples=diffuse_samples)

    saved_vis, cutaway_meshes = _suppress_bake_occluders(contract)

    # Save original material assignments per slot
    saved_slots: dict[str, list[bpy.types.Material | None]] = {}
    for obj in baked_objs:
        saved_slots[obj.name] = [s.material for s in obj.material_slots]
        if len(obj.material_slots) == 0:
            obj.data.materials.append(None)

    bake_img = bpy.data.images.new("__BakeTarget", width=bake_size, height=bake_size, alpha=True, float_buffer=True)
    bake_img.colorspace_settings.name = "Non-Color"

    mat_mask = _make_bake_mat("__BakeMat_Mask", bake_img, "MASK")
    mat_ao = _make_bake_mat("__BakeMat_AO", bake_img, "AO")
    mat_diff = _make_bake_mat("__BakeMat_Diff", bake_img, "DIFF")

    def assign_override(override_mat: bpy.types.Material) -> None:
        bpy.ops.object.select_all(action="DESELECT")
        for obj in baked_objs:
            for slot in obj.material_slots:
                slot.material = override_mat
            obj.data.uv_layers.active = obj.data.uv_layers["UVMap_Light"]
            obj.select_set(True)
        bpy.context.view_layer.objects.active = baked_objs[0]

    def read_bake_rgba() -> np.ndarray:
        buf = np.empty(bake_size * bake_size * 4, dtype=np.float32)
        bake_img.pixels.foreach_get(buf)
        return buf.reshape((bake_size, bake_size, 4))

    # 0. Exact UV island coverage mask (1 sample, margin=0)
    scene.cycles.samples = 1
    assign_override(mat_mask)
    bake_img.generated_color = (0.0, 0.0, 0.0, 0.0)
    bpy.ops.object.bake(type="EMIT", uv_layer="UVMap_Light", use_clear=True, margin=0)
    cov_mask = read_bake_rgba()[..., 0] > 0.5

    # 1. Channel R = AO (16 samples EMIT)
    print(f"[Bake 1/3] Baking Channel R (AO, {ao_samples} samples, {bake_size}px)...")
    scene.cycles.samples = ao_samples
    assign_override(mat_ao)
    bpy.ops.object.bake(type="EMIT", uv_layer="UVMap_Light", use_clear=True, margin=16, margin_type="EXTEND")
    r_ao = np.power(np.clip(read_bake_rgba()[..., 0], 0.0, 1.0), 1.06)

    # Temporarily mute emissive materials & scene lights for pure DaySky pass
    saved_emissive: list[tuple[bpy.types.NodeSocket, float]] = []
    for mat in bpy.data.materials:
        if mat.name.startswith("__BakeMat_") or not mat.node_tree:
            continue
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        if bsdf and "Emission Strength" in bsdf.inputs:
            val = float(bsdf.inputs["Emission Strength"].default_value)
            if val > 0.0:
                saved_emissive.append((bsdf.inputs["Emission Strength"], val))
                bsdf.inputs["Emission Strength"].default_value = 0.0

    saved_lights: list[tuple[bpy.types.Object, bool]] = []
    for lobj in bpy.data.objects:
        if lobj.type == "LIGHT":
            saved_lights.append((lobj, lobj.hide_render))
            lobj.hide_render = True

    # 2. Channel G = DaySky + Blender 5.3 CPU OIDN
    print(f"[Bake 2/3] Baking Channel G (DaySky DIFFUSE, {diffuse_samples} samples + CPU OIDN)...")
    _set_world_sky(scene, (1.0, 1.0, 1.0), 1.0)
    scene.cycles.samples = diffuse_samples
    assign_override(mat_diff)
    bpy.ops.object.bake(
        type="DIFFUSE",
        pass_filter={"DIRECT", "INDIRECT"},
        uv_layer="UVMap_Light",
        use_clear=True,
        margin=16,
        margin_type="EXTEND",
    )
    sky_dn = denoise_float_oidn(read_bake_rgba(), "daysky")
    sky_luma = 0.2126 * sky_dn[..., 0] + 0.7152 * sky_dn[..., 1] + 0.0722 * sky_dn[..., 2]
    p99_sky = float(np.percentile(sky_luma[cov_mask], 99.0)) if np.any(cov_mask) else 1.0
    g_sky = np.clip(sky_luma / max(p99_sky, 1e-3), 0.0, 1.0)

    # Restore emissive materials & spawn warm 2500K interior lights for NightWarm pass
    for sock, val in saved_emissive:
        sock.default_value = val
    for lobj, hr in saved_lights:
        lobj.hide_render = hr

    # 3. Channel B = NightWarm + Blender 5.3 CPU OIDN
    print(f"[Bake 3/3] Baking Channel B (NightWarm 2500K DIFFUSE, {diffuse_samples} samples + CPU OIDN)...")
    _set_world_sky(scene, (0.0, 0.0, 0.0), 0.0)
    night_lights = _spawn_night_accent_lights(contract, scene)
    assign_override(mat_diff)
    bpy.ops.object.bake(
        type="DIFFUSE",
        pass_filter={"DIRECT", "INDIRECT"},
        uv_layer="UVMap_Light",
        use_clear=True,
        margin=16,
        margin_type="EXTEND",
    )
    warm_dn = denoise_float_oidn(read_bake_rgba(), "nightwarm")
    for lobj in night_lights:
        ldata = lobj.data
        bpy.data.objects.remove(lobj, do_unlink=True)
        bpy.data.lights.remove(ldata)

    warm_luma = np.maximum(0.0, 0.2126 * warm_dn[..., 0] + 0.7152 * warm_dn[..., 1] + 0.0722 * warm_dn[..., 2])
    warm_knee = warm_luma / (1.0 + 0.30 * warm_luma)
    p995_warm = float(np.percentile(warm_knee[cov_mask], 99.5)) if np.any(cov_mask) else 0.5
    b_warm = np.clip(warm_knee / max(p995_warm, 0.15), 0.0, 1.0)

    # Pack (R, G, B) + 16px NumPy dilation + neutral patch at (0.992, 0.992)
    packed_rgb = np.stack([r_ao, g_sky, b_warm], axis=-1).astype(np.float32)
    dilated_rgb = dilate_rgb(packed_rgb, cov_mask, iterations=16)

    p0 = max(0, int(round(0.985 * bake_size)))
    p1 = min(bake_size, max(p0 + 2, int(round(0.999 * bake_size))))
    dilated_rgb[p0:p1, p0:p1, 0] = 0.92
    dilated_rgb[p0:p1, p0:p1, 1] = 0.58
    dilated_rgb[p0:p1, p0:p1, 2] = 0.12

    rgba_out = np.ones((bake_size, bake_size, 4), dtype=np.float32)
    rgba_out[..., :3] = np.clip(dilated_rgb, 0.0, 1.0)

    out_img = bpy.data.images.new("__LightmapOut", width=bake_size, height=bake_size, alpha=False, float_buffer=False)
    out_img.colorspace_settings.name = "Non-Color"
    out_img.pixels.foreach_set(rgba_out.ravel())
    lm_raw_path = RENDERS_TMP / "island_lightmap_raw.png"
    out_img.filepath_raw = str(lm_raw_path)
    out_img.file_format = "PNG"
    out_img.save()
    bpy.data.images.remove(out_img)

    # Generate tileable water normal PNG
    water_raw_path = common_kit.build_water_normal_png(RENDERS_TMP / "water_normal_raw.png", size=256)

    # Restore original materials, active UVMap (TEXCOORD_0), and visibility
    for obj in baked_objs:
        orig_list = saved_slots[obj.name]
        for idx, slot in enumerate(obj.material_slots):
            slot.material = orig_list[idx] if idx < len(orig_list) else None
        obj.data.uv_layers.active = obj.data.uv_layers["UVMap"]
        obj.data.uv_layers["UVMap"].active_render = True

    for obj, vs, vd in saved_vis:
        obj.visible_shadow = vs
        obj.visible_diffuse = vd
    for obj in cutaway_meshes:
        obj.visible_shadow = True
        obj.visible_diffuse = True

    for tmp_mat in (mat_mask, mat_ao, mat_diff):
        bpy.data.materials.remove(tmp_mat)
    bpy.data.images.remove(bake_img)

    # Remove Tex_Water_Normal from blend before GLB export so unused image never bloats scene
    wn_img = bpy.data.images.get("Tex_Water_Normal")
    if wn_img is not None and wn_img.users == 0:
        bpy.data.images.remove(wn_img)

    print(
        f"[Bake] Saved {lm_raw_path} ({bake_size}x{bake_size}, coverage={100.0 * cov_mask.mean():.1f}%) "
        f"and {water_raw_path} | Restored visible_shadow=True on {len(cutaway_meshes)} cutaway roof meshes"
    )


def restore_cutaway_roof_pivots(contract: dict) -> None:
    """Restore all 3 cutaway roof pivots to exact resting world_contract.json blenderPos."""
    for spec in contract.get("cutawayRoofs", []):
        pname = spec["name"]
        robj = bpy.data.objects.get(pname)
        if robj is None:
            continue
        resting = Vector(tuple(float(v) for v in spec["blenderPos"]))
        robj.location = resting.copy()
    bpy.context.view_layer.update()
    for spec in contract.get("cutawayRoofs", []):
        pname = spec["name"]
        robj = bpy.data.objects.get(pname)
        if robj is None:
            continue
        resting = Vector(tuple(float(v) for v in spec["blenderPos"]))
        drift = float((robj.matrix_world.translation - resting).length)
        if drift > 1e-5:
            raise RuntimeError(f"Cutaway roof pivot {pname} failed to restore to resting blenderPos (drift={drift:.6f}m)")


def save_and_export_glb(contract: dict | None = None) -> None:
    """Restore resting roof pivots, save island_world.blend, and export island_world_raw.glb."""
    c = contract if contract is not None else common_kit.load_contract()
    restore_cutaway_roof_pivots(c)
    ensure_active_vertex_colors()

    # Ensure UVMap is active & active_render on every mesh so PBR normal/atlas textures bind TEXCOORD_0
    for me in bpy.data.meshes:
        if "UVMap" in me.uv_layers:
            me.uv_layers.active = me.uv_layers["UVMap"]
            me.uv_layers["UVMap"].active_render = True

    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_OUT), compress=True)
    print(f"[Export] Saved {BLEND_OUT}")

    bpy.ops.export_scene.gltf(
        filepath=str(RAW_GLB_OUT),
        export_format="GLB",
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_vertex_color="ACTIVE",
        export_attributes=False,
        export_extras=True,
        export_unused_images=False,
        export_unused_textures=False,
        export_original_specular=False,
        export_meshopt_compression_enable=False,
    )
    print(f"[Export] Saved {RAW_GLB_OUT} ({RAW_GLB_OUT.stat().st_size / (1024 * 1024):.2f} MiB)")


def _look_at_quat(cam_pos: Vector, target: Vector):
    direction = (target - cam_pos).normalized()
    return direction.to_track_quat("-Z", "Y")


def render_beauty_shots(contract: dict, smoke_test: bool = False) -> None:
    """Render 6 Gate A4 Cycles AgX inspection shots (1024x576, 36 samples + OIDN) into renders_tmp/."""
    RENDERS_TMP.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    res_x, res_y = (512, 288) if smoke_test else (1024, 576)
    samples = 8 if smoke_test else 36

    configure_cycles_metal(scene, samples=samples)
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"

    # Temporary ocean disc + sun + camera (always cleaned up in finally)
    bm_sea = bmesh.new()
    bmesh.ops.create_circle(bm_sea, cap_ends=True, cap_tris=False, segments=64, radius=95.0)
    me_sea = bpy.data.meshes.new("__BeautyOcean")
    bm_sea.to_mesh(me_sea)
    bm_sea.free()
    mat_sea = bpy.data.materials.new("__BeautyOceanMat")
    bsdf_sea = mat_sea.node_tree.nodes["Principled BSDF"]
    bsdf_sea.inputs["Base Color"].default_value = (0.015, 0.055, 0.078, 1.0)
    bsdf_sea.inputs["Roughness"].default_value = 0.08
    bsdf_sea.inputs["Metallic"].default_value = 0.1
    me_sea.materials.append(mat_sea)
    sea_obj = bpy.data.objects.new("__BeautyOcean", me_sea)
    sea_obj.location = Vector((0.0, 0.0, 0.0))
    scene.collection.objects.link(sea_obj)

    sun_data = bpy.data.lights.new("__BeautySun", type="SUN")
    sun_data.angle = math.radians(2.2)
    sun_obj = bpy.data.objects.new("__BeautySun", sun_data)
    sun_obj.rotation_euler = Euler((math.radians(48.0), math.radians(18.0), math.radians(-38.0)), "XYZ")
    scene.collection.objects.link(sun_obj)

    cam_data = bpy.data.cameras.new("__BeautyCam")
    cam_data.lens = 36.0
    cam_obj = bpy.data.objects.new("__BeautyCam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    # (filename, three_pos, three_target, mode, lens, cutaway_offset_blender)
    # mode: "dusk" | "day_fill" | "day"
    shots = [
        # 1. Full Island 3/4 Hero Overview (cohesive skyline, HQ solar louvers/dish, HK quay lamps, continuous stream)
        ("v4_01_overview.png", [-13.8, 15.6, 28.5], [-0.6, 2.5, 0.0], "day_fill", 26.0, None),
        # 2. JP Onsen continuous carved basalt runoff stream, mossy kerbs, granite water-frog, Figure #15 hiker & plunging cascade
        ("v4_02_waterfall_stream.png", [-17.2, 4.10, 5.10], [-12.20, 1.15, -0.25], "day_fill", 32.0, None),
        # 3. South Arrival Plaza — 2 HK emerald cast-iron street lamps, bronze island relief map pedestal, Figure #16 greeter & Jetty Arch
        ("v4_03_south_quay_craft.png", [2.8, 2.55, 12.4], [0.65, 1.55, 7.15], "day_fill", 30.0, None),
        # 4. IELTS Library Tower rooftop — carved stone Book-Owl finial, corner parapet balusters, Figure #14 stargazer on bench & Telescope
        ("v4_04_ielts_rooftop.png", [-1.75, 10.75, -1.40], [-3.78, 8.85, -5.65], "day_fill", 32.0, None),
        # 5. HQ roof solar louver array + bronze weather-station dish, East Skywalk stone bridge lanterns + Figure #13 photographer
        ("v4_05_hq_roof_workout.png", [11.6, 9.10, 5.60], [2.40, 3.55, -0.35], "day_fill", 29.0, None),
        # 6. Workout oak waterfront deck — 2 sunlit cedar loungers + folded striped towel & waterfront glass
        ("v4_06_workout_loungers.png", [10.15, 2.65, 9.85], [7.25, 1.48, 5.80], "day_fill", 34.0, None),
    ]

    try:
        for filename, t_pos, t_tgt, mode, lens, cutaway_cmd in shots:
            restore_cutaway_roof_pivots(contract)
            if cutaway_cmd is not None:
                rname, (dx, dy, dz) = cutaway_cmd
                robj = bpy.data.objects.get(rname)
                if robj is not None:
                    # Apply lead-out in Blender Y first (e.g. JP -1.15m), then lift in Blender Z (+3.6m)
                    robj.location = robj.location + Vector((dx, dy, 0.0))
                    bpy.context.view_layer.update()
                    robj.location = robj.location + Vector((0.0, 0.0, dz))
                    bpy.context.view_layer.update()

            cam_data.lens = lens
            b_pos = common_kit.three_to_blender(t_pos)
            b_tgt = common_kit.three_to_blender(t_tgt)
            cam_obj.location = b_pos
            cam_obj.rotation_mode = "QUATERNION"
            cam_obj.rotation_quaternion = _look_at_quat(b_pos, b_tgt)

            accent_lights: list[bpy.types.Object] = []
            try:
                if mode == "dusk":
                    _set_world_sky(scene, (0.04, 0.065, 0.14), 0.65)
                    sun_data.color = (1.0, 0.64, 0.36)
                    sun_data.energy = 1.15
                    accent_lights = _spawn_night_accent_lights(contract, scene)
                elif mode == "day_fill":
                    _set_world_sky(scene, (0.34, 0.50, 0.74), 0.80)
                    sun_data.color = (1.0, 0.90, 0.76)
                    sun_data.energy = 2.6
                    accent_lights = _spawn_night_accent_lights(contract, scene)
                else:
                    _set_world_sky(scene, (0.38, 0.54, 0.78), 0.85)
                    sun_data.color = (1.0, 0.93, 0.82)
                    sun_data.energy = 3.2

                out_path = RENDERS_TMP / filename
                scene.render.filepath = str(out_path)
                bpy.ops.render.render(write_still=True)
                print(f"[Render Gate A4] Saved {out_path}")
            finally:
                for lobj in accent_lights:
                    ld = lobj.data
                    bpy.data.objects.remove(lobj, do_unlink=True)
                    bpy.data.lights.remove(ld)
                restore_cutaway_roof_pivots(contract)
    finally:
        restore_cutaway_roof_pivots(contract)
        bpy.data.objects.remove(cam_obj, do_unlink=True)
        bpy.data.cameras.remove(cam_data)
        bpy.data.objects.remove(sun_obj, do_unlink=True)
        bpy.data.lights.remove(sun_data)
        bpy.data.objects.remove(sea_obj, do_unlink=True)
        bpy.data.meshes.remove(me_sea)
        bpy.data.materials.remove(mat_sea)


def run_node_optimizer(smoke_test: bool) -> None:
    opt_script = HOME_SRC_DIR / "scripts" / "optimize-glb.mjs"
    if not opt_script.exists():
        print(f"[Optimize] Skipping auto-invoke ({opt_script} not yet created).")
        return
    if not (HOME_SRC_DIR / "node_modules").exists():
        print(f"[Optimize] Skipping auto-invoke (home-src/node_modules missing; run node {opt_script} manually).")
        return
    cmd = ["node", str(opt_script)]
    if smoke_test:
        cmd.append("--smoke-test")
    print(f"[Optimize] Running {' '.join(cmd)} ...")
    subprocess.run(cmd, check=True)


def main() -> None:
    args = parse_args()
    bake_size = args.bake_size if args.bake_size > 0 else (512 if args.smoke_test else 2048)

    contract = build_all(smoke_test=args.smoke_test)
    run_gate_a_audit(contract, smoke_test=args.smoke_test)
    baked_objs = build_dual_uv_atlas(contract)
    if not args.skip_bake:
        bake_three_channel_lightmap(contract, baked_objs, bake_size=bake_size, smoke_test=args.smoke_test)
    else:
        print("[Bake] --skip-bake active: reusing existing renders_tmp/island_lightmap_raw.png")
    if not args.skip_renders:
        render_beauty_shots(contract, smoke_test=args.smoke_test)
    restore_cutaway_roof_pivots(contract)
    save_and_export_glb(contract)
    if not args.skip_optimize:
        run_node_optimizer(smoke_test=args.smoke_test)
    print("[assemble_and_bake] COMPLETE.")


if __name__ == "__main__":
    main()
