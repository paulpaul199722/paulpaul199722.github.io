"""Automatic discovery, execution, and QA validation runner for Kyoto Wave 2 detail packs.

Dynamically discovers every `w2_01_*.py` .. `w2_20_*.py` module placed in
`home-src/blender/details_wave2/`, invokes `mod.build_detail(layout, groups[, mats])`,
and validates/hardens every created mesh before UV2 packing and Cycles lightmap baking:

  1. Clean hierarchy parenting under `Japan_Static` (solid details) or `Japan_Emissive`
     (glowing bamboo/gate lantern cores), preserving exact world transforms.
  2. Outward-facing surface normals per connected component (closed shells verified via
     signed volume; flat horizontal ground litter checked for `+Z` upward).
  3. Valid finite metric `UVMap` (`UV0` at index 0) with automatic world-space metric
     triplanar box-projection fallback if missing or degenerate.
  4. Zero `COLOR_0` (`color_attributes`) on any Wave 2 mesh, plus automatic canonical
     non-vertex-color material swap if a COLOR_0-free mesh received a vertex-color-multiplied
     material (`Mat_JP_Vending_Body` -> `Mat_JP_Cream_Plaster`, `Mat_JP_Lotus_Pink` ->
     `Mat_JP_Foliage_Pink`) so Cycles albedo never turns black.
  5. Zero glTF Physical extensions (`Coat Weight = 0.0`, `Sheen Weight = 0.0`,
     `Specular IOR Level = 0.5`, `IOR = 1.5`) on all non-glass/non-water/non-mirror
     materials used by Wave 2 meshes, plus `.001` material deduplication.
  6. Strict spatial check across ALL vertices, edge midpoints, and face centroids:
     - Strictly outside central Nordic Cabin cutout `X[-8.05..8.05] x Z[-7.55..7.55]`
     - Strictly inside outer estate frame `X[-17.4..17.4] x Z[-16.4..16.4]`
  7. Per-module triangle counts, world Three.js bounding boxes, and grand-total summary.

Public API:
    build_all_wave2_details(layout, groups, mats=None, *, strict_cutout=True) -> dict[str, Any]
"""

from __future__ import annotations

import importlib
import inspect
import re
import time
from collections import deque
from pathlib import Path
from typing import Any

DETAILS_WAVE2_DIR = Path(__file__).resolve().parent

_WAVE2_FILE_RE = re.compile(r"^w2_(\d{2})_([A-Za-z0-9_]+)\.py$")
_DUP_SUFFIX_RE = re.compile(r"^(Mat_JP_[A-Za-z0-9_]+)\.\d{3}$")
_EMISSIVE_NAME_RE = re.compile(
    r"(?:^|[_\-\s])(?:emissive|lantern|chochin|vending[_\-\s]?display|crane)(?:$|[_\-\s\d])",
    re.IGNORECASE,
)
_PROTECTED_EXT_MAT_RE = re.compile(
    r"(?:glass|glazing|window[_\-\s]?pane|water|mirror[_\-\s]?reflective)",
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

# Canonical non-vertex-color equivalents for COLOR_0-free Wave 2 meshes when the scene
# material multiplies Base Color by a ShaderNodeVertexColor attribute.
_VCOL_MATERIAL_REPLACEMENTS: dict[str, str] = {
    "Mat_JP_Vending_Body": "Mat_JP_Cream_Plaster",
    "Mat_JP_Lotus_Pink": "Mat_JP_Foliage_Pink",
}

DEFAULT_CABIN_CUTOUT_XZ: tuple[float, float, float, float] = (-8.05, 8.05, -7.55, 7.55)
DEFAULT_OUTER_ESTATE_XZ: tuple[float, float, float, float] = (-17.4, 17.4, -16.4, 16.4)

__all__ = ["build_all_wave2_details", "discover_wave2_modules"]


# ---------------------------------------------------------------------------
# Discovery & Helpers
# ---------------------------------------------------------------------------


def discover_wave2_modules(details_dir: Path = DETAILS_WAVE2_DIR) -> list[tuple[int, str, Path]]:
    """Return sorted `(index, module_stem, path)` tuples for `w2_01_*.py`..`w2_20_*.py`."""
    found: list[tuple[int, str, Path]] = []
    if not details_dir.is_dir():
        return found
    for path in details_dir.iterdir():
        if not path.is_file():
            continue
        match = _WAVE2_FILE_RE.match(path.name)
        if not match:
            continue
        idx = int(match.group(1))
        if 1 <= idx <= 20:
            found.append((idx, path.stem, path))
    found.sort(key=lambda item: (item[0], item[1]))
    return found


def _resolve_spatial_bounds(
    layout: dict[str, Any] | None,
) -> tuple[tuple[float, float, float, float], tuple[float, float, float, float]]:
    """Return `(cabin_cutout_xz, outer_estate_xz)` as `(minX, maxX, minZ, maxZ)` in Three.js meters."""
    cutout = DEFAULT_CABIN_CUTOUT_XZ
    outer = DEFAULT_OUTER_ESTATE_XZ
    if isinstance(layout, dict):
        eb = layout.get("estateBounds")
        if isinstance(eb, dict):
            ic = eb.get("innerCabinCutoutXZ")
            if isinstance(ic, dict):
                cutout = (
                    float(ic.get("minX", cutout[0])),
                    float(ic.get("maxX", cutout[1])),
                    float(ic.get("minZ", cutout[2])),
                    float(ic.get("maxZ", cutout[3])),
                )
    return cutout, outer


def _ensure_canonical_group(groups: dict[str, Any] | None, name: str, scene: Any) -> Any:
    """Resolve or create a canonical Empty root group (`Japan_Static` / `Japan_Emissive`)."""
    import bpy

    grp = groups.get(name) if isinstance(groups, dict) else None
    if grp is None:
        grp = bpy.data.objects.get(name)
    if grp is None:
        grp = bpy.data.objects.new(name, None)
        grp.location = (0.0, 0.0, 0.0)
        scene.collection.objects.link(grp)
    if isinstance(groups, dict):
        groups[name] = grp
    return grp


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
# Per-Mesh Hardening & QA Validation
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


def _material_uses_vertex_color(mat: Any) -> bool:
    nt = getattr(mat, "node_tree", None)
    if nt is None:
        return False
    return any(node.type in ("VERTEX_COLOR", "ATTRIBUTE") for node in nt.nodes)


def _strip_all_color_attributes(obj: Any) -> bool:
    """Strictly remove ALL `color_attributes` (`COLOR_0`) from Wave 2 meshes."""
    mesh = obj.data
    if mesh is None or len(mesh.color_attributes) == 0:
        return False
    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[-1])
    return True


def _swap_vcol_multiplied_materials(obj: Any) -> int:
    """Swap vertex-color-multiplied materials onto clean canonical equivalents when COLOR_0 is absent."""
    import bpy

    mesh = obj.data
    if mesh is None or len(mesh.color_attributes) > 0:
        return 0

    swaps = 0
    for idx, mat in enumerate(mesh.materials):
        if mat is None:
            continue
        replacement_name = _VCOL_MATERIAL_REPLACEMENTS.get(mat.name)
        if not replacement_name or not _material_uses_vertex_color(mat):
            continue
        replacement = bpy.data.materials.get(replacement_name)
        if replacement is not None and replacement != mat:
            mesh.materials[idx] = replacement
            swaps += 1
    return swaps


def _sanitize_wave2_materials(obj: Any) -> int:
    """Enforce Coat=0, Sheen=0, Specular IOR=0.5, IOR=1.5 on non-glass/water/mirror materials."""
    mesh = obj.data
    if mesh is None:
        return 0

    sanitized = 0
    for mat in mesh.materials:
        if mat is None or _PROTECTED_EXT_MAT_RE.search(mat.name):
            continue
        nt = mat.node_tree
        if nt is None:
            continue
        changed = False
        for node in nt.nodes:
            if node.type != "BSDF_PRINCIPLED":
                continue
            for sock_name, target_val in (
                ("Coat Weight", 0.0),
                ("Sheen Weight", 0.0),
                ("Specular IOR Level", 0.5),
                ("IOR", 1.5),
            ):
                sock = node.inputs.get(sock_name)
                if sock is None:
                    continue
                if sock.is_linked:
                    for link in list(sock.links):
                        nt.links.remove(link)
                    changed = True
                if abs(float(sock.default_value) - target_val) > 1e-5:
                    sock.default_value = target_val
                    changed = True
            spec_tint = node.inputs.get("Specular Tint")
            if spec_tint is not None:
                if spec_tint.is_linked:
                    for link in list(spec_tint.links):
                        nt.links.remove(link)
                    changed = True
                cur = tuple(float(c) for c in spec_tint.default_value)
                if len(cur) >= 3 and any(abs(c - 1.0) > 1e-4 for c in cur[:3]):
                    spec_tint.default_value = (1.0, 1.0, 1.0, 1.0)
                    changed = True
        if changed:
            sanitized += 1
    return sanitized


def _ensure_clean_parenting(obj: Any, groups: dict[str, Any], scene: Any) -> tuple[bool, str]:
    """Ensure every Wave 2 mesh lives cleanly under `Japan_Emissive` or `Japan_Static`."""
    is_em = _object_is_emissive(obj)
    desired_group = "Japan_Emissive" if is_em else "Japan_Static"
    target_root = _ensure_canonical_group(groups, desired_group, scene)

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
    if target_root is not None and cur_top != desired_group:
        mw = obj.matrix_world.copy()
        obj.parent = target_root
        obj.matrix_parent_inverse = target_root.matrix_world.inverted()
        obj.matrix_world = mw
        reparented = True

    return reparented, desired_group


def _validate_and_fix_normals(obj: Any) -> int:
    """Validate & repair outward normals per connected component without flipping split-edge solid faces."""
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

    lname = obj.name.lower()
    is_flat_foliage_obj = any(tok in lname for tok in ("leaf", "leaves", "lily", "pad", "momiji", "litter"))
    if is_flat_foliage_obj:
        all_zs = [(mw @ v.co).z for v in bm.verts]
        if all_zs and (max(all_zs) - min(all_zs)) > 0.25:
            is_flat_foliage_obj = False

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
        if len(comp) == 1 and not is_flat_foliage_obj:
            continue

        comp_edges = {e for face in comp for e in face.edges}
        is_closed = len(comp) >= 4 and bool(comp_edges) and all(len(e.link_faces) == 2 for e in comp_edges)
        has_inconsistent = len(comp) >= 2 and any(
            len(e.link_faces) == 2 and not e.is_contiguous for e in comp_edges
        )

        if is_closed:
            vol = _comp_signed_volume_local(comp)
            if has_inconsistent or vol < -1e-9:
                bmesh.ops.recalc_face_normals(bm, faces=comp)
                bm.normal_update()
                if _comp_signed_volume_local(comp) < -1e-9:
                    bmesh.ops.reverse_faces(bm, faces=comp)
                    bm.normal_update()
                fixes += 1
        elif has_inconsistent:
            bmesh.ops.recalc_face_normals(bm, faces=comp)
            bm.normal_update()
            fixes += 1
        elif is_flat_foliage_obj:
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


def _validate_and_fix_uv0(obj: Any) -> bool:
    """Validate finite non-degenerate `UVMap` (`UV0` at index 0) or rebuild metric box UV0."""
    import numpy as np

    mesh = obj.data
    if mesh is None or len(mesh.polygons) == 0:
        return False

    uv_repaired = False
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

    return uv_repaired


def _sample_world_points_three(obj: Any) -> tuple[Any, tuple[float, float, float, float, float, float] | None]:
    """Return all Three.js world points (vertices, edge midpoints, face centroids) and bbox."""
    import bmesh
    import numpy as np

    mesh = obj.data
    if mesh is None or len(mesh.vertices) == 0:
        return None, None

    n_verts = len(mesh.vertices)
    local_co = np.empty(n_verts * 3, dtype=np.float32)
    mesh.vertices.foreach_get("co", local_co)
    local_co = local_co.reshape(-1, 3).astype(np.float64)

    mw = np.asarray(obj.matrix_world, dtype=np.float64)
    w_bl = local_co @ mw[:3, :3].T + mw[:3, 3]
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

    n_edges = len(mesh.edges)
    if n_edges > 0:
        edge_verts = np.empty(n_edges * 2, dtype=np.int32)
        mesh.edges.foreach_get("vertices", edge_verts)
        ev = edge_verts.reshape(-1, 2)
        sample_pts.append(0.5 * (w_three[ev[:, 0]] + w_three[ev[:, 1]]))

    if len(mesh.polygons) > 0:
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bm.transform(obj.matrix_world)
        c_bl = np.array([f.calc_center_median() for f in bm.faces], dtype=np.float64)
        bm.free()
        if len(c_bl) > 0:
            c_three = np.empty_like(c_bl)
            c_three[:, 0] = c_bl[:, 0]
            c_three[:, 1] = c_bl[:, 2]
            c_three[:, 2] = -c_bl[:, 1]
            sample_pts.append(c_three)

    return np.concatenate(sample_pts, axis=0), bbox


def _check_spatial_bounds(
    obj: Any,
    cabin_cutout_xz: tuple[float, float, float, float],
    outer_estate_xz: tuple[float, float, float, float],
) -> tuple[
    tuple[float, float, float, float, float, float] | None,
    dict[str, Any] | None,
    dict[str, Any] | None,
]:
    """Verify vertices, edge midpoints & face centroids sit outside Cabin cutout and inside Estate frame."""
    import numpy as np

    pts, bbox = _sample_world_points_three(obj)
    if pts is None or bbox is None:
        return None, None, None

    cx0, cx1, cz0, cz1 = cabin_cutout_xz
    ox0, ox1, oz0, oz1 = outer_estate_xz

    cut_mask = (pts[:, 0] >= cx0) & (pts[:, 0] <= cx1) & (pts[:, 2] >= cz0) & (pts[:, 2] <= cz1)
    cutout_violation: dict[str, Any] | None = None
    if cut_mask.any():
        bad_pts = pts[cut_mask]
        dx = np.minimum(bad_pts[:, 0] - cx0, cx1 - bad_pts[:, 0])
        dz = np.minimum(bad_pts[:, 2] - cz0, cz1 - bad_pts[:, 2])
        depth = np.minimum(dx, dz)
        worst_i = int(np.argmax(depth))
        wp = bad_pts[worst_i]
        cutout_violation = {
            "object": obj.name,
            "samples_inside": int(cut_mask.sum()),
            "max_depth_m": round(float(depth[worst_i]), 4),
            "worst_three": (round(float(wp[0]), 3), round(float(wp[1]), 3), round(float(wp[2]), 3)),
        }

    out_mask = (pts[:, 0] < ox0) | (pts[:, 0] > ox1) | (pts[:, 2] < oz0) | (pts[:, 2] > oz1)
    outer_violation: dict[str, Any] | None = None
    if out_mask.any():
        bad_pts = pts[out_mask]
        dx_out = np.maximum(0.0, np.maximum(ox0 - bad_pts[:, 0], bad_pts[:, 0] - ox1))
        dz_out = np.maximum(0.0, np.maximum(oz0 - bad_pts[:, 2], bad_pts[:, 2] - oz1))
        overshoot = np.hypot(dx_out, dz_out)
        worst_i = int(np.argmax(overshoot))
        wp = bad_pts[worst_i]
        outer_violation = {
            "object": obj.name,
            "samples_outside": int(out_mask.sum()),
            "max_overshoot_m": round(float(overshoot[worst_i]), 4),
            "worst_three": (round(float(wp[0]), 3), round(float(wp[1]), 3), round(float(wp[2]), 3)),
        }

    return bbox, cutout_violation, outer_violation


# ---------------------------------------------------------------------------
# Public Entrypoint: Dynamic Discovery Runner
# ---------------------------------------------------------------------------


def build_all_wave2_details(
    layout: dict[str, Any] | None,
    groups: dict[str, Any],
    mats: dict[str, Any] | None = None,
    *,
    strict_cutout: bool = True,
) -> dict[str, Any]:
    """Discover and execute every `w2_01_*.py`..`w2_20_*.py`, hardening and validating all meshes."""
    import bpy

    t0 = time.perf_counter()
    importlib.invalidate_caches()
    discovered = discover_wave2_modules()
    layout_dict = layout if isinstance(layout, dict) else {}
    groups_dict = groups if isinstance(groups, dict) else {}
    scene = bpy.context.scene

    print(
        f"\n[DetailsWave2] Discovering Wave 2 packs in {DETAILS_WAVE2_DIR.name}/ -> "
        f"found {len(discovered)}/20 module(s)."
    )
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
                "reparents": 0,
                "color0_strips": 0,
                "mat_dedups": 0,
                "vcol_mat_swaps": 0,
                "mat_phys_sanitized": 0,
            },
            "warnings": [],
            "cutout_violations": [],
            "outer_bounds_violations": [],
            "elapsed_sec": round(time.perf_counter() - t0, 3),
        }

    _ensure_canonical_group(groups_dict, "Japan_Static", scene)
    _ensure_canonical_group(groups_dict, "Japan_Emissive", scene)
    cabin_cutout_xz, outer_estate_xz = _resolve_spatial_bounds(layout_dict)

    module_reports: list[dict[str, Any]] = []
    warnings: list[str] = []
    cutout_violations: list[dict[str, Any]] = []
    outer_bounds_violations: list[dict[str, Any]] = []
    all_emissive_names: list[str] = []

    repairs = {
        "normal_fixes": 0,
        "uv_fixes": 0,
        "reparents": 0,
        "color0_strips": 0,
        "mat_dedups": 0,
        "vcol_mat_swaps": 0,
        "mat_phys_sanitized": 0,
    }
    total_meshes = 0
    total_static = 0
    total_emissive = 0
    total_tris = 0

    for idx, stem, _path in discovered:
        t_mod = time.perf_counter()
        mod_qualname = stem if __name__ == "__main__" else f"{__name__}.{stem}"
        mod = importlib.import_module(mod_qualname)
        build_fn = getattr(mod, "build_detail", None)
        if not callable(build_fn):
            raise RuntimeError(
                f"Wave 2 module `{mod_qualname}` missing callable `build_detail(layout, groups, mats)`."
            )

        before_ptrs = {o.as_pointer() for o in bpy.data.objects}
        live_mats = {m.name: m for m in bpy.data.materials}
        if isinstance(mats, dict):
            for k, v in mats.items():
                if k not in live_mats and v is not None:
                    live_mats[k] = v

        ret = _invoke_build_detail(build_fn, layout_dict, groups_dict, live_mats)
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

            reparented, grp_name = _ensure_clean_parenting(obj, groups_dict, scene)
            if reparented:
                repairs["reparents"] += 1
                mod_notes.append(f"reparent->{grp_name}")

            if grp_name == "Japan_Emissive":
                mod_emissive += 1
                all_emissive_names.append(obj.name)
            else:
                mod_static += 1

            if _strip_all_color_attributes(obj):
                repairs["color0_strips"] += 1
                warnings.append(f"[{stem}] Stripped forbidden COLOR_0 attribute on Wave 2 mesh `{obj.name}`")
                mod_notes.append("strip_color0")

            vcol_swaps = _swap_vcol_multiplied_materials(obj)
            if vcol_swaps:
                repairs["vcol_mat_swaps"] += vcol_swaps
                mod_notes.append(f"vcol_mat_swap={vcol_swaps}")

            phys_fixed = _sanitize_wave2_materials(obj)
            if phys_fixed:
                repairs["mat_phys_sanitized"] += phys_fixed
                mod_notes.append(f"phys_zero={phys_fixed}")

            n_fixes = _validate_and_fix_normals(obj)
            if n_fixes > 0:
                repairs["normal_fixes"] += n_fixes
                mod_notes.append(f"norm_fix={n_fixes}")

            if _validate_and_fix_uv0(obj):
                repairs["uv_fixes"] += 1
                mod_notes.append("uv0_gen")

            bbox, cut_viol, out_viol = _check_spatial_bounds(obj, cabin_cutout_xz, outer_estate_xz)
            if cut_viol is not None:
                cut_viol["module"] = stem
                cutout_violations.append(cut_viol)
                mod_notes.append(f"CUTOUT_PENETRATION({cut_viol['max_depth_m']:.3f}m)")
            if out_viol is not None:
                out_viol["module"] = stem
                outer_bounds_violations.append(out_viol)
                mod_notes.append(f"OUTER_BOUNDS({out_viol['max_overshoot_m']:.3f}m)")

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

        if not (350 <= mod_tris <= 650):
            warnings.append(f"[{stem}] Triangle count {mod_tris} outside 350..650 budget")
            mod_notes.append(f"tris_budget={mod_tris}")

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
            f"({mod_static} static, {mod_emissive} emissive), {mod_tris:4d} tris | "
            f"{bbox_str} | {status_str} ({time.perf_counter() - t_mod:.2f}s)"
        )
        module_reports.append(
            {
                "index": idx,
                "module": stem,
                "objects": [o.name for o in mesh_objs],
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
        f"[DetailsWave2] Loaded {len(discovered)}/20 Wave 2 pack(s): {total_meshes} meshes "
        f"({total_static} static, {total_emissive} emissive), +{total_tris:,} added tris in {elapsed:.2f}s "
        f"[fixes: norm={repairs['normal_fixes']}, uv={repairs['uv_fixes']}, "
        f"reparent={repairs['reparents']}, color0={repairs['color0_strips']}, "
        f"mat_dedup={repairs['mat_dedups']}, vcol_swap={repairs['vcol_mat_swaps']}, "
        f"phys={repairs['mat_phys_sanitized']}]."
    )
    if warnings:
        for w in warnings:
            print(f"  - [warn] {w}")

    if strict_cutout and (cutout_violations or outer_bounds_violations):
        errs: list[str] = []
        if cutout_violations:
            errs.append(
                "Cabin cutout violations: "
                + "; ".join(
                    f"{v['module']}/{v['object']} ({v['samples_inside']} pts, depth={v['max_depth_m']}m @ Three {v['worst_three']})"
                    for v in cutout_violations
                )
            )
        if outer_bounds_violations:
            errs.append(
                "Outer estate bounds violations: "
                + "; ".join(
                    f"{v['module']}/{v['object']} ({v['samples_outside']} pts, overshoot={v['max_overshoot_m']}m @ Three {v['worst_three']})"
                    for v in outer_bounds_violations
                )
            )
        raise RuntimeError(" | ".join(errs))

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
        "outer_bounds_violations": outer_bounds_violations,
        "elapsed_sec": round(elapsed, 3),
    }
