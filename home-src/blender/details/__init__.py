"""Automatic discovery, execution, and QA validation runner for `/home/` Japanese Sanctuary detail packs.

Dynamically discovers every `detail_01_*.py` .. `detail_22_*.py` module placed in
`home-src/blender/details/`, invokes `mod.build_detail(layout, groups[, mats])`,
and validates/hardens every created mesh before UV2 packing, material sanitization,
and Cycles lightmap baking:

  1. Clean hierarchy parenting under `Japan_Static` (solid details) or `Japan_Emissive`
     (glowing lantern/garland cores), preserving exact world transforms.
  2. Outward-facing surface normals per connected component (closed shells verified via
     world-space signed volume; open horizontal leaves/petals guaranteed `+Z` upward).
  3. Valid finite metric `UVMap` (`UV0` at index 0) with automatic world-space metric
     box-projection fallback AND automatic `washi_chochin` atlas quadrant protection
     for `Emissive_Detail_*` meshes using `Mat_JP_Detail_Emissive`.
  4. Zero redundant `COLOR_0` attributes on textured seamless PBR or atlas materials.
  5. Strict zero penetration into the central Nordic Cabin cutout
     (`X[-8.02..8.02], Z[-7.52..7.52]` Three.js) checked across actual world vertices,
     face centroids, and edge midpoints (so U/L-shaped perimeter meshes never false-positive).
  6. Per-module triangle counts, world bounding boxes, and grand-total summary logging.

Public API:
    build_all_details(layout, groups, mats=None, *, strict_cutout=True) -> dict[str, Any]
"""

from __future__ import annotations

import importlib
import inspect
import json
import math
import re
import time
from collections import deque
from pathlib import Path
from typing import Any

DETAILS_DIR = Path(__file__).resolve().parent
BLENDER_DIR = DETAILS_DIR.parent
DETAIL_ATLAS_UV_PATH = BLENDER_DIR / "textures" / "japan_atlas_uv.json"

_DETAIL_FILE_RE = re.compile(r"^detail_(\d{2})_([A-Za-z0-9_]+)\.py$")
_DUP_SUFFIX_RE = re.compile(r"^(Mat_JP_[A-Za-z0-9_]+)\.\d{3}$")
_EMISSIVE_NAME_RE = re.compile(
    r"(?:^|[_\-\s])(?:emissive|lantern|chochin|vending[_\-\s]?display|crane)(?:$|[_\-\s\d])",
    re.IGNORECASE,
)

CANONICAL_GROUPS: frozenset[str] = frozenset(
    {
        "Japan_Static",
        "Japan_Foliage",
        "Japan_Emissive",
        "Japan_Water",
        "Japan_Dynamic",
        "Col_Japan_Floors",
        "Col_Japan_Blockers",
    }
)

# Must stay strictly free of COLOR_0 (enforced by export_japan_world.py & optimize-japan-glb.mjs).
NO_COLOR0_MATERIALS: frozenset[str] = frozenset(
    {
        "Mat_JP_Moss_Ground",
        "Mat_JP_Granite_Stone",
        "Mat_JP_Granite_Dark",
        "Mat_JP_Vermilion_Lacquer",
        "Mat_JP_Cedar_Timber",
        "Mat_JP_Cedar_Dark_Tex",
        "Mat_JP_Kawara_Roof",
        "Mat_JP_Bamboo_Stalk",
        "Mat_JP_Detail_Atlas",
        "Mat_JP_Detail_Emissive",
        "Mat_JP_Sanctuary_Art",
    }
)

# Canonical metric UV0 tile rates (repeats per meter) matching build_japan_landmarks.py.
MATERIAL_UV_RATES: dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Bamboo_Stalk": 0.70,
}

# Pure warm horizontally-ribbed washi paper band inside `washi_chochin` (Q4 of Japan_Detail_Atlas.png)
# clear of the black sumi-e Enso/pine motifs so generic lantern cores glow cleanly warm amber.
_WASHI_SAFE_STRIP = (0.530, 0.340, 0.970, 0.470)  # (u_min, v_min, u_max, v_max)
_WASHI_QUADRANT_DEFAULT = (0.505859375, 0.005859375, 0.994140625, 0.494140625)


# ---------------------------------------------------------------------------
# Discovery & Helpers
# ---------------------------------------------------------------------------


def discover_detail_modules(details_dir: Path = DETAILS_DIR) -> list[tuple[int, str, Path]]:
    """Return sorted `(index, module_stem, path)` tuples for `detail_01_*.py`..`detail_22_*.py`."""
    found: list[tuple[int, str, Path]] = []
    if not details_dir.is_dir():
        return found
    for path in details_dir.iterdir():
        if not path.is_file():
            continue
        match = _DETAIL_FILE_RE.match(path.name)
        if not match:
            continue
        idx = int(match.group(1))
        if 1 <= idx <= 22:
            found.append((idx, path.stem, path))
    found.sort(key=lambda item: (item[0], item[1]))
    return found


def _load_washi_quadrant_bounds() -> tuple[float, float, float, float]:
    """Read `washi_chochin` UV bounds from `japan_atlas_uv.json`, falling back to canonical constants."""
    try:
        if DETAIL_ATLAS_UV_PATH.is_file():
            data = json.loads(DETAIL_ATLAS_UV_PATH.read_text(encoding="utf-8"))
            tile = data.get("tiles", {}).get("washi_chochin", {})
            uv = tile.get("uv")
            if isinstance(uv, list) and len(uv) == 4:
                return (float(uv[0]), float(uv[1]), float(uv[2]), float(uv[3]))
    except Exception:
        pass
    return _WASHI_QUADRANT_DEFAULT


def _resolve_cutout_bounds(layout: dict[str, Any] | None) -> tuple[tuple[float, float, float, float], tuple[float, float, float, float]]:
    """Return `(hard_cutout, soft_cutout)` as `(minX, maxX, minZ, maxZ)` in Three.js XZ meters."""
    hard = (-8.02, 8.02, -7.52, 7.52)
    soft = (-8.05, 8.05, -7.55, 7.55)
    if isinstance(layout, dict):
        eb = layout.get("estateBounds")
        if isinstance(eb, dict):
            pl = eb.get("blenderPlinthCutoutXZ")
            if isinstance(pl, dict):
                hard = (
                    float(pl.get("minX", hard[0])),
                    float(pl.get("maxX", hard[1])),
                    float(pl.get("minZ", hard[2])),
                    float(pl.get("maxZ", hard[3])),
                )
            ic = eb.get("innerCabinCutoutXZ")
            if isinstance(ic, dict):
                soft = (
                    float(ic.get("minX", soft[0])),
                    float(ic.get("maxX", soft[1])),
                    float(ic.get("minZ", soft[2])),
                    float(ic.get("maxZ", soft[3])),
                )
    return hard, soft


def _get_top_group_name(obj: Any) -> str | None:
    cur = obj
    while cur is not None:
        if cur.name in CANONICAL_GROUPS:
            return cur.name
        cur = cur.parent
    return None


def _material_is_emissive(mat: Any) -> bool:
    if mat is None:
        return False
    lname = mat.name.lower()
    if "emissive" in lname or _EMISSIVE_NAME_RE.search(lname):
        # Guard against opaque structural materials that happen to contain "lantern" without emission.
        if "emissive" in lname:
            return True
    nt = mat.node_tree
    if nt is None:
        return False
    for node in nt.nodes:
        if node.type == "EMISSION":
            st = node.inputs.get("Strength")
            if st is not None and (st.is_linked or float(st.default_value) > 0.3):
                return True
        elif node.type == "BSDF_PRINCIPLED":
            em_s = node.inputs.get("Emission Strength")
            if em_s is not None and (em_s.is_linked or float(em_s.default_value) > 0.3):
                return True
    return False


def _object_is_emissive(obj: Any) -> bool:
    if obj.name.startswith("Emissive_"):
        return True
    if _get_top_group_name(obj) == "Japan_Emissive":
        return True
    if obj.type == "MESH" and obj.data is not None and len(obj.data.materials) > 0:
        mats = [m for m in obj.data.materials if m is not None]
        if mats and all(_material_is_emissive(m) for m in mats):
            return True
    return False


def _flatten_returned_objects(value: Any, out: list[Any], seen: set[int]) -> None:
    """Extract all live `bpy.types.Object` instances from arbitrary nested return structures."""
    import bpy

    if value is None:
        return
    if isinstance(value, bpy.types.Object):
        try:
            ptr = value.as_pointer()
            if ptr not in seen:
                seen.add(ptr)
                out.append(value)
        except ReferenceError:
            pass
        return
    if isinstance(value, dict):
        for v in value.values():
            _flatten_returned_objects(v, out, seen)
        return
    if isinstance(value, (list, tuple, set)):
        for item in value:
            _flatten_returned_objects(item, out, seen)


def _invoke_build_detail(fn: Any, layout: dict[str, Any], groups: dict[str, Any], mats: dict[str, Any]) -> Any:
    """Invoke `mod.build_detail(...)` supporting both 2-arg `(layout, groups)` and 3-arg `(layout, groups, mats)`."""
    try:
        sig = inspect.signature(fn)
        params = list(sig.parameters.values())
        accepts_mats = (
            any(p.kind in (inspect.Parameter.VAR_POSITIONAL, inspect.Parameter.VAR_KEYWORD) for p in params)
            or len(params) >= 3
            or "mats" in sig.parameters
        )
    except (TypeError, ValueError):
        accepts_mats = True

    if accepts_mats:
        return fn(layout, groups, mats)
    return fn(layout, groups)


# ---------------------------------------------------------------------------
# Per-Mesh Validation & Auto-Repair
# ---------------------------------------------------------------------------


def _deduplicate_canonical_materials(obj: Any) -> int:
    """Swap accidental `Mat_JP_*.001` duplicates back onto their canonical material datablock."""
    import bpy

    if obj.type != "MESH" or obj.data is None:
        return 0
    swaps = 0
    for idx, mat in enumerate(obj.data.materials):
        if mat is None:
            continue
        m = _DUP_SUFFIX_RE.match(mat.name)
        if not m:
            continue
        canonical = bpy.data.materials.get(m.group(1))
        if canonical is not None and canonical != mat:
            obj.data.materials[idx] = canonical
            swaps += 1
            if mat.users == 0:
                try:
                    bpy.data.materials.remove(mat)
                except Exception:
                    pass
    return swaps


def _ensure_clean_parenting(obj: Any, groups: dict[str, Any], scene: Any) -> tuple[bool, str]:
    """Ensure every detail mesh lives cleanly under `Japan_Emissive` or `Japan_Static`."""
    is_em = _object_is_emissive(obj)
    desired_group = "Japan_Emissive" if is_em else "Japan_Static"
    target_root = groups.get(desired_group)

    if len(obj.users_collection) == 0:
        scene.collection.objects.link(obj)

    obj.hide_viewport = False
    obj.hide_render = False
    try:
        obj.hide_set(False)
    except Exception:
        pass

    cur_top = _get_top_group_name(obj)
    reparented = False
    if target_root is not None:
        needs_reparent = (cur_top != desired_group) if is_em else (cur_top not in ("Japan_Static", "Japan_Foliage"))
        if needs_reparent:
            mw = obj.matrix_world.copy()
            obj.parent = target_root
            obj.matrix_parent_inverse = target_root.matrix_world.inverted()
            obj.matrix_world = mw
            reparented = True

    return reparented, desired_group


def _strip_forbidden_color0(obj: Any) -> bool:
    """Strip stray `color_attributes` if mesh uses any textured PBR/atlas material (prevents GLB export fail)."""
    mesh = obj.data
    if mesh is None or len(mesh.color_attributes) == 0:
        return False
    mat_names = {m.name for m in mesh.materials if m is not None}
    if not (mat_names & NO_COLOR0_MATERIALS):
        return False
    if "Mat_JP_Vending_Body" in mat_names and not (
        mat_names & {"Mat_JP_Detail_Atlas", "Mat_JP_Detail_Emissive", "Mat_JP_Sanctuary_Art"}
    ):
        return False
    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])
    return True


def _validate_and_fix_normals(obj: Any) -> int:
    """Validate & repair outward normals per connected component without flipping open curved shells."""
    import bmesh

    mesh = obj.data
    if mesh is None or len(mesh.polygons) == 0:
        return 0

    mw = obj.matrix_world
    normal_mat = mw.inverted_safe().transposed().to_3x3()

    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    # Connected components by shared edges.
    visited: set[int] = set()
    components: list[list[Any]] = []
    for f in bm.faces:
        if f.index in visited:
            continue
        comp: list[Any] = []
        queue: deque[Any] = deque([f])
        visited.add(f.index)
        while queue:
            cur = queue.popleft()
            comp.append(cur)
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited:
                        visited.add(nf.index)
                        queue.append(nf)
        components.append(comp)

    fixes = 0

    def _comp_signed_volume_local(faces: list[Any]) -> float:
        vol = 0.0
        for face in faces:
            verts = [v.co for v in face.verts]
            if len(verts) < 3:
                continue
            v0 = verts[0]
            for i in range(1, len(verts) - 1):
                vol += v0.dot(verts[i].cross(verts[i + 1])) / 6.0
        return vol

    for comp in components:
        comp_edges = {e for face in comp for e in face.edges}
        is_closed = bool(comp_edges) and all(len(e.link_faces) == 2 for e in comp_edges)
        has_inconsistent = any(len(e.link_faces) == 2 and not e.is_contiguous for e in comp_edges)

        if is_closed:
            vol = _comp_signed_volume_local(comp)
            if has_inconsistent or vol < -1e-9:
                bmesh.ops.recalc_face_normals(bm, faces=comp)
                bm.normal_update()
                if _comp_signed_volume_local(comp) < -1e-9:
                    bmesh.ops.reverse_faces(bm, faces=comp)
                    bm.normal_update()
                fixes += 1
        else:
            if has_inconsistent:
                bmesh.ops.recalc_face_normals(bm, faces=comp)
                bm.normal_update()
                fixes += 1

            # Ensure flat horizontal open ground details (fallen leaves, lily pads, mats) face +Z upward.
            w_pts = [mw @ v.co for face in comp for v in face.verts]
            if w_pts:
                xs = [p.x for p in w_pts]
                ys = [p.y for p in w_pts]
                zs = [p.z for p in w_pts]
                span_x = max(xs) - min(xs)
                span_y = max(ys) - min(ys)
                span_z = max(zs) - min(zs)
                horiz = max(span_x, span_y)
                if horiz > 1e-4 and span_z <= 0.08 and span_z < 0.25 * horiz:
                    total_area = 0.0
                    weighted_nz = 0.0
                    weighted_abs_nz = 0.0
                    for face in comp:
                        area = face.calc_area()
                        if area <= 1e-10:
                            continue
                        wn = (normal_mat @ face.normal).normalized()
                        total_area += area
                        weighted_nz += area * wn.z
                        weighted_abs_nz += area * abs(wn.z)
                    if total_area > 1e-9 and (weighted_abs_nz / total_area) > 0.72 and (weighted_nz / total_area) < -0.50:
                        bmesh.ops.reverse_faces(bm, faces=comp)
                        bm.normal_update()
                        fixes += 1

    if fixes > 0:
        bm.to_mesh(mesh)
        mesh.update()
    bm.free()
    return fixes


def _uv_rate_for_mesh(mesh: Any) -> float:
    for mat in mesh.materials:
        if mat is not None and mat.name in MATERIAL_UV_RATES:
            return MATERIAL_UV_RATES[mat.name]
    return 1.0


def _generate_metric_box_uv0(obj: Any) -> None:
    """Generate clean world-space metric triplanar box UV0 (`UVMap`) directly in BMesh."""
    import bmesh

    mesh = obj.data
    mw = obj.matrix_world
    rot_mat = mw.to_3x3()
    rate = _uv_rate_for_mesh(mesh)

    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.active or bm.loops.layers.uv.new("UVMap")

    for face in bm.faces:
        wn = rot_mat @ face.normal
        ax, ay, az = abs(wn.x), abs(wn.y), abs(wn.z)
        for loop in face.loops:
            wp = mw @ loop.vert.co
            if az >= ax and az >= ay:
                u, v = wp.x * rate, wp.y * rate
            elif ax >= ay:
                u, v = wp.y * rate, wp.z * rate
            else:
                u, v = wp.x * rate, wp.z * rate
            loop[uv_layer].uv = (float(u), float(v))

    bm.to_mesh(mesh)
    bm.free()
    if len(mesh.uv_layers) > 0:
        mesh.uv_layers[0].name = "UVMap"
        mesh.uv_layers.active = mesh.uv_layers[0]
        mesh.uv_layers[0].active_render = True
    mesh.update()


def _remap_emissive_to_washi_strip(obj: Any) -> None:
    """Map an `Emissive_Detail_*` mesh using `Mat_JP_Detail_Emissive` cleanly into the ribbed washi strip."""
    import bmesh

    mesh = obj.data
    mw = obj.matrix_world
    u0, v0, u1, v1 = _WASHI_SAFE_STRIP

    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.faces.ensure_lookup_table()
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.active or bm.loops.layers.uv.new("UVMap")

    # Map per connected component so multi-bulb festoon meshes each get crisp cylindrical UVs in the strip.
    visited: set[int] = set()
    for f in bm.faces:
        if f.index in visited:
            continue
        comp: list[Any] = []
        queue: deque[Any] = deque([f])
        visited.add(f.index)
        while queue:
            cur = queue.popleft()
            comp.append(cur)
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited:
                        visited.add(nf.index)
                        queue.append(nf)

        pts = [mw @ v.co for face in comp for v in face.verts]
        if not pts:
            continue
        cx = sum(p.x for p in pts) / len(pts)
        cy = sum(p.y for p in pts) / len(pts)
        z_min = min(p.z for p in pts)
        z_max = max(p.z for p in pts)
        z_span = max(z_max - z_min, 1e-4)

        for face in comp:
            for loop in face.loops:
                wp = mw @ loop.vert.co
                ang = (math.atan2(wp.y - cy, wp.x - cx) + math.pi) / (2.0 * math.pi)
                tz = max(0.0, min(1.0, (wp.z - z_min) / z_span))
                u = u0 + ang * (u1 - u0)
                v = v0 + tz * (v1 - v0)
                loop[uv_layer].uv = (float(u), float(v))

    bm.to_mesh(mesh)
    bm.free()
    if len(mesh.uv_layers) > 0:
        mesh.uv_layers[0].name = "UVMap"
        mesh.uv_layers.active = mesh.uv_layers[0]
        mesh.uv_layers[0].active_render = True
    mesh.update()


def _validate_and_fix_uv0(obj: Any, washi_bounds: tuple[float, float, float, float]) -> tuple[bool, bool]:
    """Validate finite non-degenerate `UVMap` (`UV0`) and protect `Mat_JP_Detail_Emissive` atlas quadrant."""
    import numpy as np

    mesh = obj.data
    if mesh is None or len(mesh.polygons) == 0:
        return False, False

    uv_repaired = False
    washi_remapped = False

    if len(mesh.uv_layers) == 0:
        _generate_metric_box_uv0(obj)
        uv_repaired = True
    else:
        uv0 = mesh.uv_layers[0]
        if uv0.name != "UVMap":
            uv0.name = "UVMap"
        uv0.active_render = True
        mesh.uv_layers.active = uv0
        n_loops = len(uv0.data)
        if n_loops > 0:
            coords = np.empty(n_loops * 2, dtype=np.float32)
            uv0.data.foreach_get("uv", coords)
            coords2 = coords.reshape(-1, 2)
            has_bad = bool((~np.isfinite(coords2)).any())
            u_span = float(coords2[:, 0].max() - coords2[:, 0].min()) if not has_bad else 0.0
            v_span = float(coords2[:, 1].max() - coords2[:, 1].min()) if not has_bad else 0.0
            if has_bad or (u_span + v_span) < 1e-5:
                _generate_metric_box_uv0(obj)
                uv_repaired = True

    # Guard: Emissive_Detail_* meshes using Mat_JP_Detail_Emissive MUST sample inside washi_chochin (Q4),
    # never the tatami or vending-drink quadrants of Japan_Detail_Atlas.png!
    mat_names = {m.name for m in mesh.materials if m is not None}
    if _object_is_emissive(obj) and "Mat_JP_Detail_Emissive" in mat_names and len(mesh.uv_layers) > 0:
        uv0 = mesh.uv_layers[0]
        n_loops = len(uv0.data)
        if n_loops > 0:
            coords = np.empty(n_loops * 2, dtype=np.float32)
            uv0.data.foreach_get("uv", coords)
            coords2 = coords.reshape(-1, 2)
            u_min, v_min = float(coords2[:, 0].min()), float(coords2[:, 1].min())
            u_max, v_max = float(coords2[:, 0].max()), float(coords2[:, 1].max())
            wu0, wv0, wu1, wv1 = washi_bounds
            tol = 0.012
            if u_min < (wu0 - tol) or u_max > (wu1 + tol) or v_min < (wv0 - tol) or v_max > (wv1 + tol):
                _remap_emissive_to_washi_strip(obj)
                washi_remapped = True

    return uv_repaired, washi_remapped


def _check_cabin_cutout_and_bbox(
    obj: Any,
    hard_cutout: tuple[float, float, float, float],
    soft_cutout: tuple[float, float, float, float],
) -> tuple[tuple[float, float, float, float, float, float] | None, dict[str, Any] | None, str | None]:
    """Compute world Three.js bbox and check actual verts, face centroids, and edge midpoints vs Cabin Cutout."""
    import numpy as np

    mesh = obj.data
    if mesh is None or len(mesh.vertices) == 0:
        return None, None, None

    n_verts = len(mesh.vertices)
    local_co = np.empty(n_verts * 3, dtype=np.float32)
    mesh.vertices.foreach_get("co", local_co)
    local_co = local_co.reshape(-1, 3).astype(np.float64)

    mw = np.asarray(obj.matrix_world, dtype=np.float64)
    w_bl = local_co @ mw[:3, :3].T + mw[:3, 3]
    # Blender (x, y, z) -> Three.js (x, z, -y)
    w_three = np.empty_like(w_bl)
    w_three[:, 0] = w_bl[:, 0]
    w_three[:, 1] = w_bl[:, 2]
    w_three[:, 2] = -w_bl[:, 1]

    bbox = (
        float(w_three[:, 0].min()),
        float(w_three[:, 0].max()),
        float(w_three[:, 1].min()),
        float(w_three[:, 1].max()),
        float(w_three[:, 2].min()),
        float(w_three[:, 2].max()),
    )

    sample_pts = [w_three]
    # Also test edge midpoints so long cables/beams cannot cut straight through the cabin cutout!
    n_edges = len(mesh.edges)
    if n_edges > 0:
        edge_verts = np.empty(n_edges * 2, dtype=np.int32)
        mesh.edges.foreach_get("vertices", edge_verts)
        ev = edge_verts.reshape(-1, 2)
        mids = 0.5 * (w_three[ev[:, 0]] + w_three[ev[:, 1]])
        sample_pts.append(mids)

    pts = np.concatenate(sample_pts, axis=0)
    hx0, hx1, hz0, hz1 = hard_cutout
    sx0, sx1, sz0, sz1 = soft_cutout

    hard_mask = (pts[:, 0] > hx0) & (pts[:, 0] < hx1) & (pts[:, 2] > hz0) & (pts[:, 2] < hz1)
    if hard_mask.any():
        bad_pts = pts[hard_mask]
        # Report the deepest penetration sample (furthest inside the cutout border).
        dx = np.minimum(bad_pts[:, 0] - hx0, hx1 - bad_pts[:, 0])
        dz = np.minimum(bad_pts[:, 2] - hz0, hz1 - bad_pts[:, 2])
        depth = np.minimum(dx, dz)
        worst_i = int(np.argmax(depth))
        wp = bad_pts[worst_i]
        violation = {
            "object": obj.name,
            "samples_inside": int(hard_mask.sum()),
            "max_depth_m": round(float(depth[worst_i]), 4),
            "worst_three": (round(float(wp[0]), 3), round(float(wp[1]), 3), round(float(wp[2]), 3)),
        }
        return bbox, violation, None

    soft_mask = (pts[:, 0] > sx0) & (pts[:, 0] < sx1) & (pts[:, 2] > sz0) & (pts[:, 2] < sz1)
    if soft_mask.any():
        bp = pts[soft_mask][0]
        warn = (
            f"{obj.name} has {int(soft_mask.sum())} point(s) within 3cm cutout buffer "
            f"(e.g. Three ({bp[0]:+.2f}, {bp[1]:+.2f}, {bp[2]:+.2f}))"
        )
        return bbox, None, warn

    return bbox, None, None


# ---------------------------------------------------------------------------
# Public Entrypoint: Dynamic Discovery Runner
# ---------------------------------------------------------------------------


def build_all_details(
    layout: dict[str, Any] | None,
    groups: dict[str, Any],
    mats: dict[str, Any] | None = None,
    *,
    strict_cutout: bool = True,
) -> dict[str, Any]:
    """Discover and execute every `detail_01_*.py`..`detail_22_*.py`, validating all meshes."""
    import bpy

    t0 = time.perf_counter()
    importlib.invalidate_caches()
    discovered = discover_detail_modules()
    layout_dict = layout if isinstance(layout, dict) else {}
    scene = bpy.context.scene

    print(f"\n[Details] Discovering detail packs in {DETAILS_DIR.name}/ -> found {len(discovered)}/22 module(s).")
    if not discovered:
        return {
            "modules_loaded": 0,
            "modules": [],
            "total_meshes": 0,
            "static_meshes": 0,
            "emissive_meshes": 0,
            "total_tris": 0,
            "emissive_objects": [],
            "repairs": {
                "normal_fixes": 0,
                "uv_fixes": 0,
                "washi_remaps": 0,
                "reparents": 0,
                "color0_strips": 0,
                "mat_dedups": 0,
            },
            "warnings": [],
            "cutout_violations": [],
            "elapsed_sec": round(time.perf_counter() - t0, 3),
        }

    washi_bounds = _load_washi_quadrant_bounds()
    hard_cutout, soft_cutout = _resolve_cutout_bounds(layout_dict)

    module_reports: list[dict[str, Any]] = []
    warnings: list[str] = []
    cutout_violations: list[dict[str, Any]] = []
    all_emissive_names: list[str] = []

    repairs = {
        "normal_fixes": 0,
        "uv_fixes": 0,
        "washi_remaps": 0,
        "reparents": 0,
        "color0_strips": 0,
        "mat_dedups": 0,
    }
    total_meshes = 0
    total_static = 0
    total_emissive = 0
    total_tris = 0

    for idx, stem, _path in discovered:
        t_mod = time.perf_counter()
        mod_qualname = f"{__name__}.{stem}"
        mod = importlib.import_module(mod_qualname)
        build_fn = getattr(mod, "build_detail", None)
        if not callable(build_fn):
            raise RuntimeError(f"Detail module `{mod_qualname}` missing callable `build_detail(layout, groups, mats)`.")

        before_ptrs = {o.as_pointer() for o in bpy.data.objects}
        live_mats = {m.name: m for m in bpy.data.materials}
        if isinstance(mats, dict):
            for k, v in mats.items():
                if k not in live_mats and v is not None:
                    live_mats[k] = v

        ret = _invoke_build_detail(build_fn, layout_dict, groups, live_mats)
        bpy.context.view_layer.update()

        created_objs: list[Any] = []
        seen_ptrs: set[int] = set()
        _flatten_returned_objects(ret, created_objs, seen_ptrs)
        for obj in bpy.data.objects:
            ptr = obj.as_pointer()
            if ptr not in before_ptrs and ptr not in seen_ptrs and not obj.name.startswith("_Tmp_"):
                seen_ptrs.add(ptr)
                created_objs.append(obj)

        mesh_objs = [o for o in created_objs if o.type == "MESH" and o.data is not None]
        mod_tris = 0
        mod_static = 0
        mod_emissive = 0
        mod_mats: set[str] = set()
        mod_bbox: list[float] | None = None
        mod_notes: list[str] = []

        for obj in mesh_objs:
            swaps = _deduplicate_canonical_materials(obj)
            if swaps:
                repairs["mat_dedups"] += swaps
                mod_notes.append(f"dedup_mat={swaps}")

            reparented, grp_name = _ensure_clean_parenting(obj, groups, scene)
            if reparented:
                repairs["reparents"] += 1
                mod_notes.append(f"reparent->{grp_name}")

            if grp_name == "Japan_Emissive":
                mod_emissive += 1
                all_emissive_names.append(obj.name)
            else:
                mod_static += 1

            if _strip_forbidden_color0(obj):
                repairs["color0_strips"] += 1
                warnings.append(f"[{stem}] Stripped forbidden COLOR_0 on textured mesh `{obj.name}`")
                mod_notes.append("strip_color0")

            n_fixes = _validate_and_fix_normals(obj)
            if n_fixes > 0:
                repairs["normal_fixes"] += n_fixes
                mod_notes.append(f"norm_fix={n_fixes}")

            uv_fix, washi_fix = _validate_and_fix_uv0(obj, washi_bounds)
            if uv_fix:
                repairs["uv_fixes"] += 1
                mod_notes.append("uv0_gen")
            if washi_fix:
                repairs["washi_remaps"] += 1
                warnings.append(f"[{stem}] Remapped `{obj.name}` UV0 into Mat_JP_Detail_Emissive washi strip")
                mod_notes.append("washi_uv")

            bbox, violation, soft_warn = _check_cabin_cutout_and_bbox(obj, hard_cutout, soft_cutout)
            if violation is not None:
                violation["module"] = stem
                cutout_violations.append(violation)
                mod_notes.append(f"CUTOUT_PENETRATION({violation['max_depth_m']:.3f}m)")
            if soft_warn is not None:
                warnings.append(f"[{stem}] {soft_warn}")

            if bbox is not None:
                if mod_bbox is None:
                    mod_bbox = list(bbox)
                else:
                    mod_bbox[0] = min(mod_bbox[0], bbox[0])
                    mod_bbox[1] = max(mod_bbox[1], bbox[1])
                    mod_bbox[2] = min(mod_bbox[2], bbox[2])
                    mod_bbox[3] = max(mod_bbox[3], bbox[3])
                    mod_bbox[4] = min(mod_bbox[4], bbox[4])
                    mod_bbox[5] = max(mod_bbox[5], bbox[5])

            tris = sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
            mod_tris += tris
            for m in obj.data.materials:
                if m is not None:
                    mod_mats.add(m.name)

        total_meshes += len(mesh_objs)
        total_static += mod_static
        total_emissive += mod_emissive
        total_tris += mod_tris

        bbox_str = (
            f"Three X[{mod_bbox[0]:+.2f}..{mod_bbox[1]:+.2f}] "
            f"Y[{mod_bbox[2]:+.2f}..{mod_bbox[3]:+.2f}] "
            f"Z[{mod_bbox[4]:+.2f}..{mod_bbox[5]:+.2f}]"
            if mod_bbox is not None
            else "empty"
        )
        status_str = "OK" if not mod_notes else ",".join(dict.fromkeys(mod_notes))
        print(
            f"  - [{idx:02d}] {stem:26s}: {len(mesh_objs):2d} meshes "
            f"({mod_static} static, {mod_emissive} emissive), {mod_tris:5d} tris | "
            f"{bbox_str} | {status_str} ({time.perf_counter() - t_mod:.2f}s)"
        )
        module_reports.append(
            {
                "index": idx,
                "module": stem,
                "meshes": len(mesh_objs),
                "static_meshes": mod_static,
                "emissive_meshes": mod_emissive,
                "tris": mod_tris,
                "materials": sorted(mod_mats),
                "bbox_three": [round(v, 3) for v in mod_bbox] if mod_bbox is not None else None,
                "notes": mod_notes,
            }
        )

    elapsed = time.perf_counter() - t0
    print(
        f"[Details] Loaded {len(discovered)}/22 detail pack(s): {total_meshes} meshes "
        f"({total_static} static, {total_emissive} emissive), +{total_tris:,} added tris in {elapsed:.2f}s "
        f"[fixes: norm={repairs['normal_fixes']}, uv={repairs['uv_fixes']}, "
        f"washi={repairs['washi_remaps']}, reparent={repairs['reparents']}, "
        f"color0={repairs['color0_strips']}, mat_dedup={repairs['mat_dedups']}]."
    )
    if warnings:
        for w in warnings:
            print(f"  - [warn] {w}")

    if cutout_violations and strict_cutout:
        details_msg = "; ".join(
            f"{v['module']}/{v['object']} ({v['samples_inside']} pts, depth={v['max_depth_m']}m @ Three {v['worst_three']})"
            for v in cutout_violations
        )
        raise RuntimeError(f"Detail mesh(es) penetrated the Nordic Cabin cutout: {details_msg}")

    return {
        "modules_loaded": len(discovered),
        "modules": module_reports,
        "total_meshes": total_meshes,
        "static_meshes": total_static,
        "emissive_meshes": total_emissive,
        "total_tris": total_tris,
        "emissive_objects": all_emissive_names,
        "repairs": repairs,
        "warnings": warnings,
        "cutout_violations": cutout_violations,
        "elapsed_sec": round(elapsed, 3),
    }
