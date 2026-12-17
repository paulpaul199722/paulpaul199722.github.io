#!/usr/bin/env python3
"""Dual-Mode Blender Live MCP & Headless Sync Utility (`mcp_live_sync.py`).

Playstyle A + B bridge for the Kyoto Arashiyama Sanctuary (`home-src/blender/`),
invocable BOTH:
  1. Headlessly via Blender CLI:
     `/opt/homebrew/bin/blender --background home-src/blender/japan_sanctuary.blend \\
       --python home-src/blender/mcp_live_sync.py -- --audit-mesh`
  2. Live inside an active `uvx mcp-for-blender` (`127.0.0.1:9876`) session:
     ```python
     import sys
     sys.path.insert(0, "/path/to/home-src/blender")
     import mcp_live_sync
     report = mcp_live_sync.audit_ai_mesh_hygiene("My_AI_Prop", auto_repair=True)
     ```

Capabilities:
  - `audit_ai_mesh_hygiene(obj_name_or_all=None, max_tris=12000, auto_repair=False)`:
    Audits meshes for LTSHPjxuwlw Pitfall #3 hazards (tri budget, non-manifold edges,
    residual scale/rotation, missing/out-of-range/overlapping UV0/UV2, and bottom-center
    pivot alignment), with optional non-destructive `bmesh` auto-repair.
  - `sync_cameras_and_pois_from_scene(manifest_path=...)`:
    Bidirectional Codrops Tips #2 & #4 sync between live `Cam_Story_*`, `Cam_Target_*`,
    and `POI_*` Empties in Blender `(xb, yb, zb)` and Three.js `(xb, zb, -yb)` in
    `home-src/blender/cameras_pois_manifest.json`.
  - `preview_story_chapter(index: int)`:
    Snaps Blender's active render/viewport camera to `Cam_Story_{index:02d}` targeting
    `Cam_Target_{index:02d}` for instant Cycles/Eevee look-dev.
  - `fast_export_dev_glb(out_path=...)`:
    Exports a fast Meshopt dev GLB (< 5s) skipping 2K Cycles lightmap re-baking.
"""

from __future__ import annotations

import argparse
import datetime as _dt
import json
import math
import re
import sys
import time
from pathlib import Path
from typing import Any, Iterable

SCRIPT_DIR = Path(__file__).resolve().parent
HOME_SRC_DIR = SCRIPT_DIR.parent
DEFAULT_MANIFEST_PATH = SCRIPT_DIR / "cameras_pois_manifest.json"
DEFAULT_ART_MANIFEST_PATH = SCRIPT_DIR / "art_manifest.json"
DEFAULT_DEV_GLB_PATH = SCRIPT_DIR / "renders_tmp" / "japan_sanctuary_dev.glb"

UV_PRIMARY_NAME = "UVMap"
UV_LIGHTMAP_NAME = "UVMap_Light"
DEFAULT_MAX_TRIS = 12000
DEFAULT_WELD_DISTANCE = 1e-4
DEFAULT_PIVOT_TOLERANCE = 0.02
PREVIEW_CAMERA_NAME = "MCP_Preview_Camera"
ANCHOR_GROUP_NAME = "Japan_Cameras_POIs"

CANONICAL_EXPORT_GROUPS: tuple[str, ...] = (
    "Japan_Static",
    "Japan_Foliage",
    "Japan_Emissive",
    "Japan_Water",
    "Japan_Dynamic",
    "Col_Japan_Floors",
    "Col_Japan_Blockers",
    ANCHOR_GROUP_NAME,
)

CANONICAL_CHAPTER_IDS: tuple[str, ...] = (
    "panorama",
    "torii_vending",
    "tea_zen",
    "inari_shrine",
    "onsen_bamboo",
    "nordic_cabin",
)

_CAM_STORY_RE = re.compile(r"^Cam_Story_(\d+)(?:_.*)?$")
_CAM_TARGET_RE = re.compile(r"^Cam_Target_(\d+)(?:_.*)?$")
_POI_RE = re.compile(r"^POI_(\d+)_(.+)$")
_FOLIAGE_OBJ_RE = re.compile(
    r"(?:sakura|maple|momiji|bamboo[_\-\s]?leaf|foliage|blossom|bloom|fern|lotus|shrub|leaf|leaves)",
    re.IGNORECASE,
)
_EXEMPT_UV2_OBJ_RE = re.compile(
    r"(?:^Col_|^Emissive_|^Koi_Fish_|^Collectible_Crane_|_Water$|^Japan_.*_Water$|Foliage|Blossom|Leaf|Leaves|Shrub_Foliage|Shrub_Blooms|Glass)",
    re.IGNORECASE,
)
_CANONICAL_SCENE_OBJ_RE = re.compile(
    r"^(?:Prop_|Japan_|Detail_|W2_|Enrich_|Col_|Emissive_|Koi_Fish_|Collectible_Crane_|Shishi_|Shrine_|Furin_|Ukibune_|Weeping_|Tree_|Torii_|Vending_|Jizo_|Tea_|Ema_|Inari_)"
)


# ---------------------------------------------------------------------------
# Coordinate & Blender Runtime Helpers
# ---------------------------------------------------------------------------


def blender_to_three(pos: Iterable[float]) -> tuple[float, float, float]:
    """Convert Blender (+X right, +Y back, +Z up) -> Three.js/glTF (+X, +Z, -Y)."""
    xb, yb, zb = (float(v) for v in pos)
    return (round(xb, 4), round(zb, 4), round(-yb, 4))


def three_to_blender(pos: Iterable[float]) -> tuple[float, float, float]:
    """Convert Three.js/glTF (+X right, +Y up, +Z front) -> Blender (+X, -Z, +Y)."""
    xt, yt, zt = (float(v) for v in pos)
    return (round(xt, 4), round(-zt, 4), round(yt, 4))


def _require_bpy() -> tuple[Any, Any, Any]:
    """Import Blender modules lazily so pure-Python lint/py_compile runs outside Blender."""
    try:
        import bmesh  # type: ignore
        import bpy  # type: ignore
        from mathutils import Matrix, Vector  # type: ignore
    except ImportError as exc:
        raise RuntimeError(
            "mcp_live_sync must run inside Blender (headless `blender --background ...` "
            "or live `uvx mcp-for-blender`)."
        ) from exc
    return bpy, bmesh, (Matrix, Vector)


def _utc_now_iso() -> str:
    return _dt.datetime.now(_dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def _load_json_if_exists(path: Path) -> dict[str, Any] | None:
    if not path.exists():
        return None
    with path.open("r", encoding="utf-8") as fh:
        data = json.load(fh)
    return data if isinstance(data, dict) else None


def _write_json(path: Path, payload: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as fh:
        json.dump(payload, fh, indent=2, ensure_ascii=False)
        fh.write("\n")


# ---------------------------------------------------------------------------
# 2D UV Triangle Overlap Geometry (Pure Math, Fast Spatial Hash)
# ---------------------------------------------------------------------------


def _orient_2d(ax: float, ay: float, bx: float, by: float, cx: float, cy: float) -> float:
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)


def _segments_strictly_intersect(
    p1: tuple[float, float],
    p2: tuple[float, float],
    q1: tuple[float, float],
    q2: tuple[float, float],
    eps: float = 1e-6,
) -> bool:
    o1 = _orient_2d(p1[0], p1[1], p2[0], p2[1], q1[0], q1[1])
    o2 = _orient_2d(p1[0], p1[1], p2[0], p2[1], q2[0], q2[1])
    o3 = _orient_2d(q1[0], q1[1], q2[0], q2[1], p1[0], p1[1])
    o4 = _orient_2d(q1[0], q1[1], q2[0], q2[1], p2[0], p2[1])
    return (o1 * o2 < -eps) and (o3 * o4 < -eps)


def _point_strictly_in_tri(
    pt: tuple[float, float],
    a: tuple[float, float],
    b: tuple[float, float],
    c: tuple[float, float],
    eps: float = 1e-6,
) -> bool:
    d1 = _orient_2d(a[0], a[1], b[0], b[1], pt[0], pt[1])
    d2 = _orient_2d(b[0], b[1], c[0], c[1], pt[0], pt[1])
    d3 = _orient_2d(c[0], c[1], a[0], a[1], pt[0], pt[1])
    return (d1 > eps and d2 > eps and d3 > eps) or (d1 < -eps and d2 < -eps and d3 < -eps)


def _uv_tris_overlap(
    t1: tuple[tuple[float, float], tuple[float, float], tuple[float, float]],
    t2: tuple[tuple[float, float], tuple[float, float], tuple[float, float]],
) -> bool:
    """Return True if two 2D UV triangles overlap in positive interior area."""
    a1, b1, c1 = t1
    a2, b2, c2 = t2
    if (
        max(a1[0], b1[0], c1[0]) <= min(a2[0], b2[0], c2[0]) + 1e-6
        or max(a2[0], b2[0], c2[0]) <= min(a1[0], b1[0], c1[0]) + 1e-6
        or max(a1[1], b1[1], c1[1]) <= min(a2[1], b2[1], c2[1]) + 1e-6
        or max(a2[1], b2[1], c2[1]) <= min(a1[1], b1[1], c1[1]) + 1e-6
    ):
        return False

    edges1 = ((a1, b1), (b1, c1), (c1, a1))
    edges2 = ((a2, b2), (b2, c2), (c2, a2))
    for e1a, e1b in edges1:
        for e2a, e2b in edges2:
            if _segments_strictly_intersect(e1a, e1b, e2a, e2b):
                return True

    cent1 = ((a1[0] + b1[0] + c1[0]) / 3.0, (a1[1] + b1[1] + c1[1]) / 3.0)
    cent2 = ((a2[0] + b2[0] + c2[0]) / 3.0, (a2[1] + b2[1] + c2[1]) / 3.0)
    if _point_strictly_in_tri(cent1, a2, b2, c2) or _point_strictly_in_tri(cent2, a1, b1, c1):
        return True
    for pt in t1:
        if _point_strictly_in_tri(pt, a2, b2, c2):
            return True
    for pt in t2:
        if _point_strictly_in_tri(pt, a1, b1, c1):
            return True
    return False


# ---------------------------------------------------------------------------
# Mesh Hygiene Inspection & Repair (Pitfall #3)
# ---------------------------------------------------------------------------


def _resolve_target_meshes(
    bpy: Any,
    obj_name_or_all: str | Iterable[str] | None,
    skip_colliders: bool,
) -> tuple[list[Any], list[str]]:
    missing: list[str] = []
    if obj_name_or_all is None or (
        isinstance(obj_name_or_all, str) and obj_name_or_all.strip().lower() in ("", "all", "*")
    ):
        targets = [
            obj
            for obj in sorted(bpy.data.objects, key=lambda o: o.name)
            if obj.type == "MESH"
            and obj.data is not None
            and not (skip_colliders and obj.name.startswith("Col_"))
        ]
        return targets, missing

    names = [obj_name_or_all] if isinstance(obj_name_or_all, str) else list(obj_name_or_all)
    targets = []
    for name in names:
        obj = bpy.data.objects.get(str(name))
        if obj is None or obj.type != "MESH" or obj.data is None:
            missing.append(str(name))
        else:
            targets.append(obj)
    return targets, missing


def _inspect_uv_layer(
    bm: Any,
    uv_layer: Any,
    check_overlap: bool,
    max_tris_for_overlap: int = 8000,
) -> dict[str, Any]:
    out_of_range = 0
    zero_area_faces = 0
    overlap_pairs = 0
    uv_tris: list[tuple[int, set[int], tuple[tuple[float, float], tuple[float, float], tuple[float, float]]]] = []

    for face in bm.faces:
        if len(face.loops) < 3:
            continue
        uvs = [(float(loop[uv_layer].uv.x), float(loop[uv_layer].uv.y)) for loop in face.loops]
        v_ids = {loop.vert.index for loop in face.loops}
        for u, v in uvs:
            if u < -1e-4 or u > 1.0 + 1e-4 or v < -1e-4 or v > 1.0 + 1e-4:
                out_of_range += 1
        # Signed shoelace area in UV space
        area2 = 0.0
        n = len(uvs)
        for i in range(n):
            u1, v1 = uvs[i]
            u2, v2 = uvs[(i + 1) % n]
            area2 += u1 * v2 - u2 * v1
        if abs(area2) * 0.5 <= 1e-9:
            zero_area_faces += 1
            continue
        if check_overlap and len(uv_tris) < max_tris_for_overlap:
            anchor = uvs[0]
            for i in range(1, n - 1):
                uv_tris.append((face.index, v_ids, (anchor, uvs[i], uvs[i + 1])))

    if check_overlap and len(uv_tris) > 1:
        grid_res = 48
        buckets: dict[tuple[int, int], list[int]] = {}
        for idx, (_f_idx, _v_ids, tri) in enumerate(uv_tris):
            xs = (tri[0][0], tri[1][0], tri[2][0])
            ys = (tri[0][1], tri[1][1], tri[2][1])
            gx0 = max(0, min(grid_res - 1, int(math.floor(min(xs) * grid_res))))
            gx1 = max(0, min(grid_res - 1, int(math.floor(max(xs) * grid_res))))
            gy0 = max(0, min(grid_res - 1, int(math.floor(min(ys) * grid_res))))
            gy1 = max(0, min(grid_res - 1, int(math.floor(max(ys) * grid_res))))
            for gx in range(gx0, gx1 + 1):
                for gy in range(gy0, gy1 + 1):
                    buckets.setdefault((gx, gy), []).append(idx)

        seen_pairs: set[tuple[int, int]] = set()
        for cell in buckets.values():
            if len(cell) < 2 or len(cell) > 64:
                continue
            for i in range(len(cell)):
                ia = cell[i]
                fa, va, ta = uv_tris[ia]
                for j in range(i + 1, len(cell)):
                    ib = cell[j]
                    fb, vb, tb = uv_tris[ib]
                    if fa == fb or not va.isdisjoint(vb):
                        continue
                    pair = (fa, fb) if fa < fb else (fb, fa)
                    if pair in seen_pairs:
                        continue
                    seen_pairs.add(pair)
                    if _uv_tris_overlap(ta, tb):
                        overlap_pairs += 1
                        if overlap_pairs >= 64:
                            break
                if overlap_pairs >= 64:
                    break
            if overlap_pairs >= 64:
                break

    return {
        "outOfRangeLoops": out_of_range,
        "zeroAreaFaces": zero_area_faces,
        "overlappingPairs": overlap_pairs,
        "overlapTruncated": check_overlap and len(uv_tris) >= max_tris_for_overlap,
    }


def _inspect_single_mesh(
    obj: Any,
    bmesh: Any,
    *,
    max_tris: int,
    pivot_tolerance: float,
    uv2_required: bool,
    uv_overlap_check: bool,
) -> dict[str, Any]:
    mesh = obj.data
    tri_count = sum(max(0, len(p.vertices) - 2) for p in mesh.polygons)

    bm = bmesh.new()
    try:
        bm.from_mesh(mesh)
        bm.verts.ensure_lookup_table()
        bm.edges.ensure_lookup_table()
        bm.faces.ensure_lookup_table()

        open_boundary_edges = sum(1 for e in bm.edges if len(e.link_faces) == 1)
        multi_or_wire_edges = sum(1 for e in bm.edges if len(e.link_faces) == 0 or len(e.link_faces) > 2)
        non_manifold_edges = open_boundary_edges + multi_or_wire_edges
        loose_verts = sum(1 for v in bm.verts if not v.link_faces)
        zero_area_faces = sum(1 for f in bm.faces if f.calc_area() <= 1e-10)

        uv_names = [uv.name for uv in mesh.uv_layers]
        has_uv0 = len(uv_names) >= 1
        uv2_name = UV_LIGHTMAP_NAME if UV_LIGHTMAP_NAME in uv_names else (uv_names[1] if len(uv_names) >= 2 else None)
        has_uv2 = uv2_name is not None
        exempt_uv2 = bool(_EXEMPT_UV2_OBJ_RE.search(obj.name))
        is_foliage_sheet = bool(_FOLIAGE_OBJ_RE.search(obj.name))

        uv0_stats = None
        if has_uv0 and uv_names[0] in bm.loops.layers.uv:
            uv0_stats = _inspect_uv_layer(
                bm,
                bm.loops.layers.uv[uv_names[0]],
                check_overlap=uv_overlap_check and not _CANONICAL_SCENE_OBJ_RE.match(obj.name),
            )

        uv2_stats = None
        if uv2_name is not None and uv2_name in bm.loops.layers.uv:
            uv2_stats = _inspect_uv_layer(
                bm,
                bm.loops.layers.uv[uv2_name],
                check_overlap=uv_overlap_check,
            )
    finally:
        bm.free()

    _loc, rot_quat, scale = obj.matrix_local.decompose()
    euler_deg = [round(math.degrees(a), 3) for a in rot_quat.to_euler()]
    scale_vec = [round(float(s), 5) for s in scale]
    non_unit_scale = any(abs(s - 1.0) > 1e-4 for s in scale)
    non_zero_rotation = any(abs(a) > 1e-3 for a in rot_quat.to_euler())

    if len(mesh.vertices) > 0:
        xs = [v.co.x for v in mesh.vertices]
        ys = [v.co.y for v in mesh.vertices]
        zs = [v.co.z for v in mesh.vertices]
        cx = 0.5 * (min(xs) + max(xs))
        cy = 0.5 * (min(ys) + max(ys))
        min_z = min(zs)
    else:
        cx = cy = min_z = 0.0

    pivot_xy_offset = math.hypot(cx, cy)
    pivot_z_offset = abs(min_z)
    pivot_misaligned = (pivot_xy_offset > pivot_tolerance) or (pivot_z_offset > pivot_tolerance)

    issues: list[str] = []
    if tri_count > max_tris:
        issues.append(f"exceeds_max_tris:{tri_count}>{max_tris}")
    if multi_or_wire_edges > 0:
        issues.append(f"non_manifold_multi_or_wire:{multi_or_wire_edges}")
    if open_boundary_edges > 0 and not is_foliage_sheet:
        issues.append(f"open_boundary_edges:{open_boundary_edges}")
    if loose_verts > 0:
        issues.append(f"loose_verts:{loose_verts}")
    if zero_area_faces > 0:
        issues.append(f"zero_area_faces:{zero_area_faces}")
    if non_unit_scale:
        issues.append(f"non_unit_scale:{scale_vec}")
    if non_zero_rotation and not _CANONICAL_SCENE_OBJ_RE.match(obj.name):
        issues.append(f"non_zero_rotation_deg:{euler_deg}")
    if not has_uv0:
        issues.append("missing_uv0")
    if uv2_required and not exempt_uv2 and not has_uv2:
        issues.append("missing_uv2")
    if uv2_stats is not None:
        if uv2_stats["outOfRangeLoops"] > 0:
            issues.append(f"uv2_out_of_range:{uv2_stats['outOfRangeLoops']}")
        if uv2_stats["overlappingPairs"] > 0:
            issues.append(f"uv2_overlapping_pairs:{uv2_stats['overlappingPairs']}")
    if uv0_stats is not None and uv0_stats["overlappingPairs"] > 0:
        issues.append(f"uv0_overlapping_pairs:{uv0_stats['overlappingPairs']}")
    if pivot_misaligned and not _CANONICAL_SCENE_OBJ_RE.match(obj.name):
        issues.append(
            f"pivot_not_bottom_center:offset_xy={pivot_xy_offset:.4f}m,min_z={min_z:.4f}m"
        )

    return {
        "name": obj.name,
        "tris": tri_count,
        "maxTris": max_tris,
        "nonManifoldEdges": non_manifold_edges,
        "openBoundaryEdges": open_boundary_edges,
        "multiOrWireEdges": multi_or_wire_edges,
        "looseVerts": loose_verts,
        "zeroAreaFaces": zero_area_faces,
        "scale": scale_vec,
        "rotationDeg": euler_deg,
        "nonUnitScale": non_unit_scale,
        "nonZeroRotation": non_zero_rotation,
        "uvLayers": uv_names,
        "hasUv0": has_uv0,
        "hasUv2": has_uv2,
        "uv2Applicable": uv2_required and not exempt_uv2,
        "uv0Stats": uv0_stats,
        "uv2Stats": uv2_stats,
        "localBottomCenterOffset": [round(cx, 4), round(cy, 4), round(min_z, 4)],
        "pivotMisaligned": pivot_misaligned,
        "isCanonicalSceneObject": bool(_CANONICAL_SCENE_OBJ_RE.match(obj.name)),
        "isFoliageSheet": is_foliage_sheet,
        "issues": issues,
        "pass": len(issues) == 0,
    }


def _create_triplanar_uv_layer(bm: Any, layer_name: str, pack_unit_box: bool = False) -> None:
    """Deterministic bmesh triplanar projection needing zero UI context."""
    uv_layer = bm.loops.layers.uv.get(layer_name) or bm.loops.layers.uv.new(layer_name)
    coords = [v.co for v in bm.verts]
    if not coords:
        return
    min_x = min(c.x for c in coords)
    max_x = max(c.x for c in coords)
    min_y = min(c.y for c in coords)
    max_y = max(c.y for c in coords)
    min_z = min(c.z for c in coords)
    max_z = max(c.z for c in coords)
    span_x = max(max_x - min_x, 1e-4)
    span_y = max(max_y - min_y, 1e-4)
    span_z = max(max_z - min_z, 1e-4)
    max_span = max(span_x, span_y, span_z)

    bm.normal_update()
    # 6 directional buckets arranged in a non-overlapping 3x2 grid for UV2 safety
    axis_cell = {
        (0, 1): (0, 0),
        (0, -1): (1, 0),
        (1, 1): (2, 0),
        (1, -1): (0, 1),
        (2, 1): (1, 1),
        (2, -1): (2, 1),
    }

    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        if az >= ax and az >= ay:
            axis, sign = 2, (1 if n.z >= 0 else -1)
        elif ax >= ay:
            axis, sign = 0, (1 if n.x >= 0 else -1)
        else:
            axis, sign = 1, (1 if n.y >= 0 else -1)

        col, row = axis_cell[(axis, sign)]
        for loop in face.loops:
            co = loop.vert.co
            if axis == 2:
                u = (co.x - min_x) / span_x
                v = (co.y - min_y) / span_y
            elif axis == 0:
                u = (co.y - min_y) / span_y
                v = (co.z - min_z) / span_z
            else:
                u = (co.x - min_x) / span_x
                v = (co.z - min_z) / span_z

            if pack_unit_box:
                # 3x2 sub-cell pack with safe inner margin so UV2 never bleeds or overlaps across sides
                u = (col + 0.06 + 0.88 * u) / 3.0
                v = (row + 0.06 + 0.88 * v) / 2.0
            else:
                u *= max_span / (span_x if axis != 0 else span_y)
                v *= max_span / (span_y if axis == 2 else span_z)
            loop[uv_layer].uv = (u, v)


def _repair_single_mesh(
    bpy: Any,
    bmesh: Any,
    Matrix: Any,
    Vector: Any,
    obj: Any,
    *,
    weld_distance: float,
    fill_holes: bool,
    align_pivot: bool,
    apply_transforms: bool,
    ensure_uv0: bool,
    ensure_uv2: bool,
) -> list[str]:
    actions: list[str] = []
    mesh = obj.data

    view_layer = bpy.context.view_layer
    prev_active = view_layer.objects.active
    prev_mode = prev_active.mode if prev_active is not None else "OBJECT"
    prev_selected = [o for o in view_layer.objects if o.select_get()]

    try:
        if prev_active is not None and prev_mode != "OBJECT":
            bpy.ops.object.mode_set(mode="OBJECT")

        # 1. Bake residual scale/rotation first so bmesh weld/normals operate in true meter space
        if apply_transforms:
            _loc, rot_quat, scale = obj.matrix_local.decompose()
            has_scale = any(abs(s - 1.0) > 1e-4 for s in scale)
            has_rot = any(abs(a) > 1e-3 for a in rot_quat.to_euler())
            if has_scale or has_rot:
                rot_mat = rot_quat.to_matrix().to_4x4()
                scale_mat = Matrix.Diagonal((scale.x, scale.y, scale.z, 1.0))
                rs_mat = rot_mat @ scale_mat
                mesh.transform(rs_mat)
                mesh.update()
                for child in obj.children:
                    child.matrix_basis = rs_mat @ child.matrix_basis
                obj.scale = (1.0, 1.0, 1.0)
                if obj.rotation_mode == "QUATERNION":
                    obj.rotation_quaternion = (1.0, 0.0, 0.0, 0.0)
                elif obj.rotation_mode == "AXIS_ANGLE":
                    obj.rotation_axis_angle = (0.0, 0.0, 1.0, 0.0)
                else:
                    obj.rotation_euler = (0.0, 0.0, 0.0)
                actions.append("applied_rotation_scale_transforms")

        # 2. bmesh cleanup: weld doubles, drop loose/zero-area geometry, recalc outward normals
        bm = bmesh.new()
        try:
            bm.from_mesh(mesh)
            bm.verts.ensure_lookup_table()
            bm.edges.ensure_lookup_table()
            bm.faces.ensure_lookup_table()

            prev_verts = len(bm.verts)
            if prev_verts > 0:
                bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=weld_distance)
                welded = prev_verts - len(bm.verts)
                if welded > 0:
                    actions.append(f"weld_doubles:{welded}")

            loose = [v for v in bm.verts if not v.link_faces]
            if loose:
                for v in loose:
                    bm.verts.remove(v)
                actions.append(f"removed_loose_verts:{len(loose)}")

            degen = [f for f in bm.faces if f.calc_area() <= 1e-10]
            if degen:
                for f in degen:
                    bm.faces.remove(f)
                actions.append(f"removed_zero_area_faces:{len(degen)}")

            if fill_holes:
                open_edges = [e for e in bm.edges if len(e.link_faces) == 1]
                if open_edges:
                    bmesh.ops.holes_fill(bm, edges=open_edges, sides=0)
                    actions.append(f"filled_boundary_edges:{len(open_edges)}")

            if len(bm.faces) > 0:
                bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
                actions.append("recalc_outward_normals")

            if ensure_uv0 and len(bm.loops.layers.uv) == 0:
                _create_triplanar_uv_layer(bm, UV_PRIMARY_NAME, pack_unit_box=True)
                actions.append(f"created_uv0:{UV_PRIMARY_NAME}")

            if ensure_uv2 and UV_LIGHTMAP_NAME not in bm.loops.layers.uv and len(bm.loops.layers.uv) < 2:
                _create_triplanar_uv_layer(bm, UV_LIGHTMAP_NAME, pack_unit_box=True)
                actions.append(f"created_uv2:{UV_LIGHTMAP_NAME}")

            bm.to_mesh(mesh)
        finally:
            bm.free()

        mesh.update()

        # Optional Smart UV Project polish for non-overlapping UV0 / UV2 islands
        smart_targets: list[str] = []
        if ensure_uv0:
            smart_targets.append(mesh.uv_layers[0].name)
        if ensure_uv2:
            uv2_name = UV_LIGHTMAP_NAME if UV_LIGHTMAP_NAME in mesh.uv_layers else mesh.uv_layers[1].name
            smart_targets.append(uv2_name)
        if smart_targets:
            _smart_project_uv_layers(bpy, obj, smart_targets, actions)

        # 3. Bottom-center pivot alignment (preserves exact world vertex & child coordinates)
        if align_pivot and len(mesh.vertices) > 0:
            xs = [v.co.x for v in mesh.vertices]
            ys = [v.co.y for v in mesh.vertices]
            zs = [v.co.z for v in mesh.vertices]
            delta_local = Vector((0.5 * (min(xs) + max(xs)), 0.5 * (min(ys) + max(ys)), min(zs)))
            if delta_local.length > 1e-5:
                inv_trans = Matrix.Translation(-delta_local)
                mesh.transform(inv_trans)
                mesh.update()
                for child in obj.children:
                    child.matrix_basis = inv_trans @ child.matrix_basis
                parent_delta = obj.matrix_basis.to_3x3() @ delta_local
                obj.location = obj.location + parent_delta
                actions.append(
                    f"bottom_center_origin:shifted_({delta_local.x:.4f},{delta_local.y:.4f},{delta_local.z:.4f})"
                )

        view_layer.update()
    finally:
        for o in view_layer.objects:
            try:
                if o.select_get():
                    o.select_set(False)
            except Exception:
                pass
        for o in prev_selected:
            try:
                o.select_set(True)
            except Exception:
                pass
        if prev_active is not None:
            try:
                view_layer.objects.active = prev_active
                if prev_mode != "OBJECT":
                    bpy.ops.object.mode_set(mode=prev_mode)
            except Exception:
                pass
    return actions


def _smart_project_uv_layers(
    bpy: Any,
    obj: Any,
    layer_names: list[str],
    actions: list[str],
) -> None:
    """Run Smart UV Project per layer on `obj` alone, preserving Multi-Object Edit selection & UVs."""
    mesh = obj.data
    if not mesh.polygons:
        return
    view_layer = bpy.context.view_layer
    prev_active = view_layer.objects.active
    prev_mode = prev_active.mode if prev_active is not None else "OBJECT"
    prev_selected = [o for o in view_layer.objects if o.select_get()]
    prev_uv_idx = mesh.uv_layers.active_index
    was_hidden = bool(obj.hide_viewport)
    try:
        was_hide_set = bool(obj.hide_get())
    except Exception:
        was_hide_set = False

    try:
        obj.hide_viewport = False
        try:
            obj.hide_set(False)
        except Exception:
            pass
        if prev_active is not None and prev_mode != "OBJECT":
            bpy.ops.object.mode_set(mode="OBJECT")
        for o in view_layer.objects:
            if o.select_get():
                o.select_set(False)
        view_layer.objects.active = obj
        obj.select_set(True)
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        for layer_name in layer_names:
            uv = mesh.uv_layers.get(layer_name)
            if uv is None:
                continue
            mesh.uv_layers.active = uv
            bpy.ops.uv.smart_project(angle_limit=math.radians(66.0), island_margin=0.02)
            actions.append(f"smart_uv_project:{layer_name}")
        bpy.ops.object.mode_set(mode="OBJECT")
    except Exception:
        # Fallback triplanar UV layer already generated in bmesh above.
        try:
            cur_active = view_layer.objects.active
            if cur_active is not None and cur_active.mode != "OBJECT":
                bpy.ops.object.mode_set(mode="OBJECT")
        except Exception:
            pass
    finally:
        try:
            cur_active = view_layer.objects.active
            if cur_active is not None and cur_active.mode != "OBJECT":
                bpy.ops.object.mode_set(mode="OBJECT")
        except Exception:
            pass
        mesh.uv_layers.active_index = prev_uv_idx if 0 <= prev_uv_idx < len(mesh.uv_layers) else 0
        obj.hide_viewport = was_hidden
        try:
            obj.hide_set(was_hide_set)
        except Exception:
            pass
        for o in view_layer.objects:
            try:
                if o.select_get():
                    o.select_set(False)
            except Exception:
                pass
        for o in prev_selected:
            try:
                o.select_set(True)
            except Exception:
                pass
        if prev_active is not None:
            try:
                view_layer.objects.active = prev_active
                if prev_mode != "OBJECT":
                    bpy.ops.object.mode_set(mode=prev_mode)
            except Exception:
                pass


def audit_ai_mesh_hygiene(
    obj_name_or_all: str | Iterable[str] | None = None,
    max_tris: int = DEFAULT_MAX_TRIS,
    auto_repair: bool = False,
    *,
    weld_distance: float = DEFAULT_WELD_DISTANCE,
    pivot_tolerance: float = DEFAULT_PIVOT_TOLERANCE,
    uv2_required: bool = True,
    uv_overlap_check: bool = True,
    skip_colliders: bool = True,
    fill_holes: bool = False,
    preserve_canonical_pivots: bool = True,
    verbose: bool = False,
) -> dict[str, Any]:
    """Inspect (and optionally repair) meshes against LTSHPjxuwlw Pitfall #3 hygiene rules."""
    bpy, bmesh, (Matrix, Vector) = _require_bpy()
    t0 = time.perf_counter()

    targets, missing = _resolve_target_meshes(bpy, obj_name_or_all, skip_colliders=skip_colliders)
    explicit_target = obj_name_or_all is not None and not (
        isinstance(obj_name_or_all, str) and obj_name_or_all.strip().lower() in ("", "all", "*")
    )

    records: list[dict[str, Any]] = []
    repaired_records: list[dict[str, Any]] = []

    for obj in targets:
        report = _inspect_single_mesh(
            obj,
            bmesh,
            max_tris=int(max_tris),
            pivot_tolerance=float(pivot_tolerance),
            uv2_required=uv2_required,
            uv_overlap_check=uv_overlap_check,
        )

        if auto_repair:
            is_canonical = report["isCanonicalSceneObject"]
            allow_pivot_transform = explicit_target or not (preserve_canonical_pivots and is_canonical)
            if not report["pass"] or explicit_target:
                uv0_needs_repack = not report["hasUv0"] or (
                    not report["isCanonicalSceneObject"]
                    and (report["uv0Stats"] or {}).get("overlappingPairs", 0) > 0
                )
                uv2_needs_repack = report["uv2Applicable"] and (
                    not report["hasUv2"]
                    or (report["uv2Stats"] or {}).get("overlappingPairs", 0) > 0
                    or (report["uv2Stats"] or {}).get("outOfRangeLoops", 0) > 0
                )
                repairs = _repair_single_mesh(
                    bpy,
                    bmesh,
                    Matrix,
                    Vector,
                    obj,
                    weld_distance=float(weld_distance),
                    fill_holes=bool(fill_holes),
                    align_pivot=allow_pivot_transform,
                    apply_transforms=allow_pivot_transform,
                    ensure_uv0=uv0_needs_repack,
                    ensure_uv2=uv2_needs_repack,
                )
                after = _inspect_single_mesh(
                    obj,
                    bmesh,
                    max_tris=int(max_tris),
                    pivot_tolerance=float(pivot_tolerance),
                    uv2_required=uv2_required,
                    uv_overlap_check=uv_overlap_check,
                )
                repaired_records.append(
                    {
                        "name": obj.name,
                        "repairs": repairs,
                        "beforeIssues": report["issues"],
                        "afterIssues": after["issues"],
                    }
                )
                report = after

        records.append(report)

    summary = {
        "exceedsMaxTris": [r["name"] for r in records if r["tris"] > max_tris],
        "nonManifold": [r["name"] for r in records if r["multiOrWireEdges"] > 0],
        "openBoundary": [r["name"] for r in records if r["openBoundaryEdges"] > 0 and not r["isFoliageSheet"]],
        "residualTransform": [
            r["name"]
            for r in records
            if r["nonUnitScale"] or (r["nonZeroRotation"] and not r["isCanonicalSceneObject"])
        ],
        "missingUv0": [r["name"] for r in records if not r["hasUv0"]],
        "missingUv2": [r["name"] for r in records if r["uv2Applicable"] and not r["hasUv2"]],
        "overlappingUv0": [
            r["name"] for r in records if (r["uv0Stats"] or {}).get("overlappingPairs", 0) > 0
        ],
        "overlappingUv2": [
            r["name"] for r in records if (r["uv2Stats"] or {}).get("overlappingPairs", 0) > 0
        ],
        "pivotMisaligned": [
            r["name"]
            for r in records
            if r["pivotMisaligned"] and not r["isCanonicalSceneObject"]
        ],
    }

    flagged = [r for r in records if not r["pass"]]
    if missing:
        status = "FAIL"
    elif flagged:
        status = "WARN"
    else:
        status = "PASS"

    compact_flagged = [
        {"name": r["name"], "tris": r["tris"], "issues": r["issues"]} for r in flagged
    ]

    result = {
        "status": status,
        "auditedCount": len(records),
        "flaggedCount": len(flagged),
        "missingTargets": missing,
        "maxTris": int(max_tris),
        "autoRepair": bool(auto_repair),
        "repairedCount": len(repaired_records),
        "elapsedSec": round(time.perf_counter() - t0, 3),
        "summary": summary,
        "repaired": repaired_records,
        "objects": records if (verbose or explicit_target) else compact_flagged,
    }
    print(
        f"[mcp_live_sync] audit_ai_mesh_hygiene -> status={status}, audited={len(records)}, "
        f"flagged={len(flagged)}, repaired={len(repaired_records)}, elapsed={result['elapsedSec']}s"
    )
    return result


# ---------------------------------------------------------------------------
# Bidirectional Camera & POI Sync (Codrops Tips #2 & #4)
# ---------------------------------------------------------------------------


def _collect_scene_anchors(bpy: Any) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    bpy.context.view_layer.update()

    cam_stories: dict[int, tuple[Any, str]] = {}
    cam_targets: dict[int, Any] = {}
    pois: list[tuple[int, str, Any]] = []

    for obj in sorted(bpy.data.objects, key=lambda o: o.name):
        m_story = _CAM_STORY_RE.match(obj.name)
        if m_story:
            idx = int(m_story.group(1))
            cam_stories[idx] = (obj, obj.name)
            continue
        m_target = _CAM_TARGET_RE.match(obj.name)
        if m_target:
            idx = int(m_target.group(1))
            cam_targets[idx] = obj
            continue
        m_poi = _POI_RE.match(obj.name)
        if m_poi:
            pois.append((int(m_poi.group(1)), obj.name, obj))

    chapters: list[dict[str, Any]] = []
    for idx in sorted(cam_stories.keys()):
        cam_obj, cam_name = cam_stories[idx]
        tgt_obj = cam_targets.get(idx)
        cam_bl = tuple(round(float(v), 4) for v in cam_obj.matrix_world.translation)
        cam_three = list(blender_to_three(cam_bl))

        if tgt_obj is not None:
            tgt_bl = tuple(round(float(v), 4) for v in tgt_obj.matrix_world.translation)
            tgt_three = list(blender_to_three(tgt_bl))
            tgt_name = tgt_obj.name
        else:
            tgt_bl = (0.0, 0.0, 0.0)
            tgt_three = [0.0, 0.0, 0.0]
            tgt_name = f"Cam_Target_{idx:02d}"

        default_chapter_id = (
            CANONICAL_CHAPTER_IDS[idx] if idx < len(CANONICAL_CHAPTER_IDS) else f"chapter_{idx:02d}"
        )
        fov = cam_obj.get("fov")
        if fov is None and cam_obj.type == "CAMERA" and cam_obj.data is not None:
            fov = math.degrees(cam_obj.data.angle)
        chapters.append(
            {
                "index": idx,
                "chapterId": str(cam_obj.get("chapterId") or default_chapter_id),
                "camNode": cam_name,
                "targetNode": tgt_name,
                "pos": cam_three,
                "target": tgt_three,
                "blenderPos": list(cam_bl),
                "blenderTarget": list(tgt_bl),
                "fov": round(float(fov), 2) if fov is not None else 42.0,
            }
        )

    poi_entries: list[dict[str, Any]] = []
    for idx, poi_name, poi_obj in sorted(pois, key=lambda item: (item[0], item[1])):
        poi_bl = tuple(round(float(v), 4) for v in poi_obj.matrix_world.translation)
        poi_three = list(blender_to_three(poi_bl))
        raw_extents = poi_obj.get("halfExtents")
        half_extents = (
            [round(float(v), 4) for v in raw_extents]
            if raw_extents is not None and hasattr(raw_extents, "__iter__")
            else None
        )
        raw_fov = poi_obj.get("fov")
        poi_entries.append(
            {
                "index": idx,
                "nodeName": poi_name,
                "poiId": str(poi_obj.get("poiId") or poi_name.lower()),
                "chapterId": str(poi_obj.get("chapterId")) if poi_obj.get("chapterId") else None,
                "position": poi_three,
                "blenderPosition": list(poi_bl),
                "halfExtents": half_extents,
                "fov": round(float(raw_fov), 2) if raw_fov is not None else None,
            }
        )

    return chapters, poi_entries


def _update_chapter_record_inplace(existing: dict[str, Any], live: dict[str, Any]) -> None:
    """Update coordinate fields inside an existing manifest chapter dict without clobbering extra keys."""
    if "pos" in existing or "cameraPos" not in existing:
        existing["pos"] = live["pos"]
    if "cameraPos" in existing:
        existing["cameraPos"] = live["pos"]
    if "target" in existing or "cameraTarget" not in existing:
        existing["target"] = live["target"]
    if "cameraTarget" in existing:
        existing["cameraTarget"] = live["target"]
    existing["blenderPos"] = live["blenderPos"]
    existing["blenderTarget"] = live["blenderTarget"]
    if "fov" in existing or live.get("fov") is not None:
        existing["fov"] = live["fov"]


def _update_poi_record_inplace(existing: dict[str, Any], live: dict[str, Any]) -> None:
    """Update coordinate fields inside an existing manifest POI dict without clobbering extra keys."""
    if "position" in existing or "center" not in existing:
        existing["position"] = live["position"]
    if "center" in existing:
        existing["center"] = live["position"]
    existing["blenderPosition"] = live["blenderPosition"]
    if live.get("halfExtents") is not None:
        existing["halfExtents"] = live["halfExtents"]
    if live.get("fov") is not None:
        existing["fov"] = live["fov"]
    if live.get("chapterId") and "chapterId" in existing:
        existing["chapterId"] = live["chapterId"]


def _merge_manifest_dict(
    manifest: dict[str, Any] | None,
    chapters: list[dict[str, Any]],
    pois: list[dict[str, Any]],
) -> dict[str, Any]:
    doc: dict[str, Any] = dict(manifest) if manifest is not None else {}
    doc.setdefault("schemaVersion", "1.0.0")
    doc.setdefault(
        "coordinateSpace",
        {
            "threeUpAxis": "+Y",
            "blenderUpAxis": "+Z",
            "blenderToThree": "[xb, zb, -yb]",
            "threeToBlender": "[xt, -zt, yt]",
        },
    )
    doc["syncedAt"] = _utc_now_iso()
    doc["syncSource"] = "mcp_live_sync.py"

    # Detect existing chapter container key (`storyChapters`, `chapters`, or `cameras`)
    chap_key = next((k for k in ("storyChapters", "chapters", "cameras") if k in doc), "storyChapters")
    existing_chaps = doc.get(chap_key)
    if isinstance(existing_chaps, dict):
        for ch in chapters:
            key = next(
                (k for k in (ch["camNode"], ch["chapterId"], str(ch["index"])) if k in existing_chaps),
                ch["chapterId"],
            )
            entry = dict(existing_chaps.get(key, {}))
            _update_chapter_record_inplace(entry, ch)
            entry.setdefault("camNode", ch["camNode"])
            entry.setdefault("targetNode", ch["targetNode"])
            entry.setdefault("chapterId", ch["chapterId"])
            existing_chaps[key] = entry
    else:
        chap_list: list[dict[str, Any]] = list(existing_chaps) if isinstance(existing_chaps, list) else []
        for ch in chapters:
            match = next(
                (
                    item
                    for item in chap_list
                    if isinstance(item, dict)
                    and (
                        item.get("camNode") == ch["camNode"]
                        or item.get("cameraNode") == ch["camNode"]
                        or item.get("nodeName") == ch["camNode"]
                        or item.get("chapterId") == ch["chapterId"]
                        or item.get("id") == ch["chapterId"]
                        or item.get("index") == ch["index"]
                    )
                ),
                None,
            )
            if match is not None:
                _update_chapter_record_inplace(match, ch)
            else:
                chap_list.append(ch)
        doc[chap_key] = chap_list

    # Detect existing POI container (`pois`)
    existing_pois = doc.get("pois")
    if isinstance(existing_pois, dict):
        for p in pois:
            key = next(
                (k for k in (p["nodeName"], p["poiId"], str(p["index"])) if k in existing_pois),
                p["nodeName"],
            )
            entry = dict(existing_pois.get(key, {}))
            _update_poi_record_inplace(entry, p)
            entry.setdefault("nodeName", p["nodeName"])
            entry.setdefault("poiId", p["poiId"])
            existing_pois[key] = entry
    else:
        poi_list: list[dict[str, Any]] = list(existing_pois) if isinstance(existing_pois, list) else []
        for p in pois:
            match = next(
                (
                    item
                    for item in poi_list
                    if isinstance(item, dict)
                    and (
                        item.get("nodeName") == p["nodeName"]
                        or item.get("blenderNodeName") == p["nodeName"]
                        or item.get("poiNode") == p["nodeName"]
                        or item.get("poiId") == p["poiId"]
                        or item.get("id") == p["poiId"]
                    )
                ),
                None,
            )
            if match is not None:
                _update_poi_record_inplace(match, p)
            else:
                clean_p = {k: v for k, v in p.items() if v is not None}
                poi_list.append(clean_p)
        doc["pois"] = poi_list

    return doc


def _extract_chapters_and_pois_from_manifest(
    manifest: dict[str, Any],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    chapters: list[dict[str, Any]] = []
    for k in ("storyChapters", "chapters", "cameras"):
        raw = manifest.get(k)
        if isinstance(raw, list):
            chapters = [dict(it) for it in raw if isinstance(it, dict)]
            break
        if isinstance(raw, dict):
            chapters = [{"id": key, **val} for key, val in raw.items() if isinstance(val, dict)]
            break

    pois: list[dict[str, Any]] = []
    raw_pois = manifest.get("pois")
    if isinstance(raw_pois, list):
        pois = [dict(it) for it in raw_pois if isinstance(it, dict)]
    elif isinstance(raw_pois, dict):
        pois = [{"id": key, **val} for key, val in raw_pois.items() if isinstance(val, dict)]
    return chapters, pois


def _get_or_create_anchor_empty(
    bpy: Any,
    Matrix: Any,
    name: str,
    location_bl: tuple[float, float, float],
    parent: Any,
) -> Any:
    obj = bpy.data.objects.get(name)
    if obj is None:
        obj = bpy.data.objects.new(name, None)
        obj.empty_display_type = "PLAIN_AXES"
        obj.empty_display_size = 0.45
        bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    obj.location = location_bl
    return obj


def _push_manifest_to_scene(bpy: Any, Matrix: Any, manifest: dict[str, Any]) -> dict[str, Any]:
    chapters, pois = _extract_chapters_and_pois_from_manifest(manifest)
    anchor_group = bpy.data.objects.get(ANCHOR_GROUP_NAME)
    if anchor_group is None:
        anchor_group = bpy.data.objects.new(ANCHOR_GROUP_NAME, None)
        anchor_group.empty_display_type = "PLAIN_AXES"
        anchor_group.empty_display_size = 0.8
        bpy.context.scene.collection.objects.link(anchor_group)
    anchor_group.location = (0.0, 0.0, 0.0)

    updated_cams = 0
    for i, ch in enumerate(chapters):
        idx = int(ch.get("index", i))
        cam_name = ch.get("camNode") or ch.get("cameraNode") or f"Cam_Story_{idx:02d}"
        tgt_name = ch.get("targetNode") or f"Cam_Target_{idx:02d}"
        pos_three = ch.get("pos") or ch.get("cameraPos")
        tgt_three = ch.get("target") or ch.get("cameraTarget")
        if pos_three is not None:
            cam_obj = _get_or_create_anchor_empty(
                bpy, Matrix, cam_name, three_to_blender(pos_three), anchor_group
            )
            if ch.get("chapterId") or ch.get("id"):
                cam_obj["chapterId"] = str(ch.get("chapterId") or ch.get("id"))
            if ch.get("fov") is not None:
                cam_obj["fov"] = float(ch["fov"])
            updated_cams += 1
        if tgt_three is not None:
            _get_or_create_anchor_empty(bpy, Matrix, tgt_name, three_to_blender(tgt_three), anchor_group)

    updated_pois = 0
    for p in pois:
        node_name = p.get("nodeName") or p.get("blenderNodeName") or p.get("poiNode")
        pos_three = p.get("position") or p.get("center")
        if not node_name or pos_three is None:
            continue
        poi_obj = _get_or_create_anchor_empty(
            bpy, Matrix, str(node_name), three_to_blender(pos_three), anchor_group
        )
        if p.get("poiId") or p.get("id"):
            poi_obj["poiId"] = str(p.get("poiId") or p.get("id"))
        if p.get("chapterId"):
            poi_obj["chapterId"] = str(p["chapterId"])
        if isinstance(p.get("halfExtents"), (list, tuple)):
            poi_obj["halfExtents"] = [float(v) for v in p["halfExtents"]]
        if p.get("fov") is not None:
            poi_obj["fov"] = float(p["fov"])
        updated_pois += 1

    bpy.context.view_layer.update()
    return {
        "status": "ok",
        "direction": "manifest_to_scene",
        "updatedCameras": updated_cams,
        "updatedPois": updated_pois,
        "anchorGroup": ANCHOR_GROUP_NAME,
    }


def sync_cameras_and_pois_from_scene(
    manifest_path: str | Path | None = None,
    direction: str = "scene_to_manifest",
) -> dict[str, Any]:
    """Synchronize `Cam_Story_*`, `Cam_Target_*`, and `POI_*` Empties <-> manifest JSON."""
    bpy, _bmesh, (Matrix, _Vector) = _require_bpy()
    target_path = Path(manifest_path).resolve() if manifest_path is not None else DEFAULT_MANIFEST_PATH
    existing = _load_json_if_exists(target_path)

    if direction == "manifest_to_scene":
        if existing is None:
            raise FileNotFoundError(f"Cannot push manifest to scene; file not found: {target_path}")
        res = _push_manifest_to_scene(bpy, Matrix, existing)
        res["manifestPath"] = str(target_path)
        print(
            f"[mcp_live_sync] sync_cameras_and_pois(manifest_to_scene) -> "
            f"cams={res['updatedCameras']}, pois={res['updatedPois']}"
        )
        return res

    chapters, pois = _collect_scene_anchors(bpy)
    if not chapters and not pois:
        msg = (
            "No Cam_Story_*, Cam_Target_*, or POI_* objects found in open Blender scene; "
            "existing manifest left untouched."
        )
        print(f"[mcp_live_sync] sync_cameras_and_pois -> noop ({msg})")
        return {
            "status": "noop",
            "direction": "scene_to_manifest",
            "reason": msg,
            "manifestPath": str(target_path),
            "manifestExists": existing is not None,
            "chapterCount": 0,
            "poiCount": 0,
        }

    merged = _merge_manifest_dict(existing, chapters, pois)
    _write_json(target_path, merged)
    print(
        f"[mcp_live_sync] sync_cameras_and_pois(scene_to_manifest) -> "
        f"chapters={len(chapters)}, pois={len(pois)} -> {target_path}"
    )
    return {
        "status": "ok",
        "direction": "scene_to_manifest",
        "manifestPath": str(target_path),
        "chapterCount": len(chapters),
        "poiCount": len(pois),
        "chapters": chapters,
        "pois": pois,
    }


# ---------------------------------------------------------------------------
# Instant Story Chapter Viewport/Render Preview
# ---------------------------------------------------------------------------


def _resolve_chapter_pose(
    bpy: Any,
    index: int,
    manifest_path: Path,
) -> tuple[tuple[float, float, float], tuple[float, float, float], float, str, Any]:
    cam_prefix = f"Cam_Story_{index:02d}"
    tgt_prefix = f"Cam_Target_{index:02d}"

    cam_obj = bpy.data.objects.get(cam_prefix) or next(
        (o for o in bpy.data.objects if o.name.startswith(cam_prefix)),
        None,
    )
    tgt_obj = bpy.data.objects.get(tgt_prefix) or next(
        (o for o in bpy.data.objects if o.name.startswith(tgt_prefix)),
        None,
    )

    if cam_obj is not None:
        cam_bl = tuple(float(v) for v in cam_obj.matrix_world.translation)
        tgt_bl = (
            tuple(float(v) for v in tgt_obj.matrix_world.translation)
            if tgt_obj is not None
            else (0.0, 0.0, 0.0)
        )
        fov = float(cam_obj.get("fov") or 42.0)
        return cam_bl, tgt_bl, fov, "scene_empties", cam_obj

    manifest = _load_json_if_exists(manifest_path)
    if manifest is not None:
        chapters, _ = _extract_chapters_and_pois_from_manifest(manifest)
        match = next(
            (c for i, c in enumerate(chapters) if int(c.get("index", i)) == index),
            None,
        )
        if match is not None:
            pos_three = match.get("pos") or match.get("cameraPos")
            tgt_three = match.get("target") or match.get("cameraTarget") or [0.0, 1.5, 0.0]
            if pos_three is not None:
                return (
                    three_to_blender(pos_three),
                    three_to_blender(tgt_three),
                    float(match.get("fov") or 42.0),
                    "manifest_fallback",
                    None,
                )

    raise LookupError(
        f"Could not find {cam_prefix} in Blender scene or chapter index {index} in {manifest_path}"
    )


def preview_story_chapter(
    index: int,
    *,
    manifest_path: str | Path | None = None,
    render_out: str | Path | None = None,
    samples: int = 16,
    engine: str | None = None,
) -> dict[str, Any]:
    """Snap Blender's active viewport/render camera to `Cam_Story_{index:02d}` -> `Cam_Target_{index:02d}`."""
    bpy, _bmesh, (_Matrix, Vector) = _require_bpy()
    idx = int(index)
    m_path = Path(manifest_path).resolve() if manifest_path is not None else DEFAULT_MANIFEST_PATH
    cam_bl, tgt_bl, fov_deg, source, source_obj = _resolve_chapter_pose(bpy, idx, m_path)

    if source_obj is not None and source_obj.type == "CAMERA":
        cam_obj = source_obj
    else:
        cam_obj = bpy.data.objects.get(PREVIEW_CAMERA_NAME)
        if cam_obj is None or cam_obj.type != "CAMERA":
            cam_data = bpy.data.cameras.new(PREVIEW_CAMERA_NAME)
            cam_obj = bpy.data.objects.new(PREVIEW_CAMERA_NAME, cam_data)
            bpy.context.scene.collection.objects.link(cam_obj)

    cam_obj.location = cam_bl
    direction = Vector(tgt_bl) - Vector(cam_bl)
    if direction.length >= 1e-6:
        cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    cam_obj.data.lens_unit = "FOV"
    cam_obj.data.angle = math.radians(max(12.0, min(110.0, fov_deg)))
    cam_obj.data.clip_start = 0.08
    cam_obj.data.clip_end = 250.0
    bpy.context.scene.camera = cam_obj

    viewports_snapped = 0
    wm = getattr(bpy.context, "window_manager", None)
    if wm is not None:
        for win in wm.windows:
            for area in win.screen.areas:
                if area.type == "VIEW_3D":
                    for space in area.spaces:
                        if space.type == "VIEW_3D" and getattr(space, "region_3d", None) is not None:
                            space.region_3d.view_perspective = "CAMERA"
                            viewports_snapped += 1

    rendered_path: str | None = None
    if render_out is not None:
        out_png = Path(render_out).resolve()
        out_png.parent.mkdir(parents=True, exist_ok=True)
        scene = bpy.context.scene
        prev_engine = scene.render.engine
        prev_filepath = scene.render.filepath
        prev_samples = getattr(scene.cycles, "samples", None)
        try:
            if engine:
                scene.render.engine = engine
            if scene.render.engine == "CYCLES":
                scene.cycles.device = "CPU"
                scene.cycles.samples = max(4, int(samples))
            scene.render.filepath = str(out_png)
            bpy.ops.render.render(write_still=True)
            rendered_path = str(out_png)
        finally:
            scene.render.engine = prev_engine
            scene.render.filepath = prev_filepath
            if prev_samples is not None:
                scene.cycles.samples = prev_samples

    print(
        f"[mcp_live_sync] preview_story_chapter({idx:02d}) -> source={source}, "
        f"fov={fov_deg:.1f}deg, viewports={viewports_snapped}"
    )
    return {
        "status": "ok",
        "chapterIndex": idx,
        "source": source,
        "cameraName": cam_obj.name,
        "blenderPos": [round(v, 4) for v in cam_bl],
        "blenderTarget": [round(v, 4) for v in tgt_bl],
        "threePos": list(blender_to_three(cam_bl)),
        "threeTarget": list(blender_to_three(tgt_bl)),
        "fov": round(fov_deg, 2),
        "viewportsSnapped": viewports_snapped,
        "renderedPath": rendered_path,
    }


# ---------------------------------------------------------------------------
# Fast Meshopt Dev GLB Export (< 5s, Zero Lightmap Re-Bake)
# ---------------------------------------------------------------------------


def _iter_descendants(root_obj: Any) -> list[Any]:
    out: list[Any] = []
    stack = list(getattr(root_obj, "children", ()))
    while stack:
        cur = stack.pop()
        out.append(cur)
        stack.extend(getattr(cur, "children", ()))
    return out


def fast_export_dev_glb(
    out_path: str | Path | None = None,
    *,
    meshopt: bool = True,
    export_extras: bool = True,
    pack_images: bool = True,
) -> dict[str, Any]:
    """Export a fast Meshopt dev GLB without re-baking 2K Cycles lightmaps."""
    bpy, _bmesh, _mv = _require_bpy()
    t0 = time.perf_counter()

    target_glb = Path(out_path).resolve() if out_path is not None else DEFAULT_DEV_GLB_PATH
    target_glb.parent.mkdir(parents=True, exist_ok=True)

    saved_visibility: list[tuple[Any, bool, bool]] = []
    for grp_name in CANONICAL_EXPORT_GROUPS:
        grp = bpy.data.objects.get(grp_name)
        if grp is None:
            continue
        for node in (grp, *_iter_descendants(grp)):
            saved_visibility.append((node, bool(node.hide_viewport), bool(node.hide_get())))
            node.hide_viewport = False
            try:
                node.hide_set(False)
            except Exception:
                pass

    if pack_images:
        for img in bpy.data.images:
            if img.source == "FILE" and img.packed_file is None:
                try:
                    img.pack()
                except Exception:
                    pass

    try:
        export_kwargs: dict[str, Any] = {
            "filepath": str(target_glb),
            "export_format": "GLB",
            "export_yup": True,
            "export_apply": True,
            "export_normals": True,
            "export_texcoords": True,
            "export_attributes": True,
            "export_extras": bool(export_extras),
            "export_vertex_color": "ACTIVE",
            "export_materials": "EXPORT",
            "export_lights": False,
            "export_cameras": False,
        }
        rna_props = bpy.ops.export_scene.gltf.get_rna_type().properties
        if meshopt and "export_meshopt_compression_enable" in rna_props:
            export_kwargs["export_meshopt_compression_enable"] = True
            if "export_meshopt_extension" in rna_props:
                export_kwargs["export_meshopt_extension"] = "EXT_meshopt_compression"

        bpy.ops.export_scene.gltf(**export_kwargs)
    finally:
        for node, prev_vp, prev_hide in saved_visibility:
            node.hide_viewport = prev_vp
            try:
                node.hide_set(prev_hide)
            except Exception:
                pass

    size_bytes = target_glb.stat().st_size if target_glb.exists() else 0
    elapsed = round(time.perf_counter() - t0, 3)
    print(
        f"[mcp_live_sync] fast_export_dev_glb -> {target_glb} "
        f"({size_bytes / 1_000_000:.2f} MB in {elapsed}s, meshopt={meshopt})"
    )
    return {
        "status": "ok",
        "outPath": str(target_glb),
        "bytes": size_bytes,
        "mb": round(size_bytes / 1_000_000, 4),
        "elapsedSec": elapsed,
        "meshopt": bool(meshopt),
        "exportExtras": bool(export_extras),
        "lightmapRebaked": False,
    }


# ---------------------------------------------------------------------------
# Headless CLI Entrypoint
# ---------------------------------------------------------------------------


def _extract_cli_argv(argv: list[str] | None = None) -> list[str]:
    if argv is not None:
        return list(argv)
    raw = sys.argv[1:]
    if "--" in raw:
        return raw[raw.index("--") + 1 :]
    if sys.argv and "blender" in Path(sys.argv[0]).name.lower():
        return []
    return raw


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Dual-mode Blender live MCP & headless sync utility (audit, camera/POI sync, preview, fast GLB)."
    )
    parser.add_argument("--audit-mesh", action="store_true", help="Run Pitfall #3 AI/sculpted mesh hygiene audit.")
    parser.add_argument("--target", type=str, default=None, help="Target object name (omit for all scene meshes).")
    parser.add_argument("--max-tris", type=int, default=DEFAULT_MAX_TRIS, help="Max triangle threshold (default: 12000).")
    parser.add_argument("--repair", action="store_true", help="Apply non-destructive bmesh auto-repair when auditing.")
    parser.add_argument("--verbose", action="store_true", help="Include every audited mesh record in JSON output.")

    parser.add_argument("--sync-cameras", action="store_true", help="Sync Cam_Story_*/Cam_Target_*/POI_* <-> manifest.")
    parser.add_argument(
        "--direction",
        choices=("scene_to_manifest", "manifest_to_scene"),
        default="scene_to_manifest",
        help="Sync direction (default: scene_to_manifest).",
    )
    parser.add_argument("--manifest", type=Path, default=DEFAULT_MANIFEST_PATH, help="Manifest JSON path.")

    parser.add_argument("--preview-chapter", type=int, default=None, help="Snap camera to Cam_Story_{idx:02d}.")
    parser.add_argument("--render-out", type=Path, default=None, help="Optional PNG render output for --preview-chapter.")

    parser.add_argument("--fast-export", action="store_true", help="Export fast Meshopt dev GLB (< 5s, no lightmap bake).")
    parser.add_argument("--out", type=Path, default=DEFAULT_DEV_GLB_PATH, help="Output GLB path for --fast-export.")
    parser.add_argument("--no-meshopt", action="store_true", help="Disable Meshopt compression on --fast-export.")

    parser.add_argument("--save-blend", action="store_true", help="Save active .blend after --repair or manifest_to_scene.")
    parser.add_argument("--json", action="store_true", help="Emit single-line marked JSON report for bridge consumption.")
    return parser.parse_args(_extract_cli_argv(argv))


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    if not (
        args.audit_mesh
        or args.sync_cameras
        or args.preview_chapter is not None
        or args.fast_export
    ):
        parse_args(["--help"])
        return 0

    results: dict[str, Any] = {}
    if args.audit_mesh:
        results["auditMesh"] = audit_ai_mesh_hygiene(
            obj_name_or_all=args.target,
            max_tris=args.max_tris,
            auto_repair=args.repair,
            verbose=args.verbose,
        )
    if args.sync_cameras:
        results["syncCameras"] = sync_cameras_and_pois_from_scene(
            manifest_path=args.manifest,
            direction=args.direction,
        )
    if args.preview_chapter is not None:
        results["previewChapter"] = preview_story_chapter(
            args.preview_chapter,
            manifest_path=args.manifest,
            render_out=args.render_out,
        )
    if args.fast_export:
        results["fastExport"] = fast_export_dev_glb(
            out_path=args.out,
            meshopt=not args.no_meshopt,
        )

    if args.save_blend:
        bpy, _bm, _mv = _require_bpy()
        if bpy.data.filepath:
            bpy.ops.wm.save_mainfile()
            results["savedBlend"] = bpy.data.filepath

    if args.json:
        sys.stdout.write(
            f"\n__MCP_LIVE_SYNC_JSON__:{json.dumps(results, ensure_ascii=False)}__MCP_LIVE_SYNC_END__\n"
        )
        sys.stdout.flush()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
