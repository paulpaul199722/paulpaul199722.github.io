"""Automatic discovery, execution, and QA hardening runner for Nordic Cabin detail packs.

Dynamically discovers every `cd_01_*.py` .. `cd_30_*.py` module placed in
`home-src/blender/cabin_details/`, invokes `mod.build_detail(layout, groups, materials)`,
and validates/hardens every created mesh before PBR texture wiring, UV2 packing,
and Cycles lightmap baking:

  1. Strict non-mutation guarantee: snapshots all pre-existing `Prop_*` and animated
     child nodes (blinds, clock hands, turntable platter/tonearm, pill box lid,
     anemometer, terrace tub water) and verifies zero transforms/parents were altered.
  2. Clean hierarchy parenting under `Cabin_Static`, `Roof_Detachable`, `Window_Glass`,
     or `Lights_Emissive`, preserving exact world transforms.
  3. Opaque material hygiene: deduplicates accidental `Mat_*.001` datablocks and
     guarantees `Coat Weight = 0.0`, `Sheen Weight = 0.0`, `Specular IOR Level = 0.5`
     on all opaque non-glass/non-mirror/non-water materials used by detail modules.
  4. Outward-facing surface normals per connected component (closed shells verified
     via local signed volume; non-contiguous manifolds fixed via `recalc_face_normals`).
  5. Valid finite `UVMap` (`UV0` at index 0) with deterministic world-space metric
     box-projection fallback if missing or degenerate.
  6. Per-module triangle budgets, world Three.js bounding boxes, and cross-module
     BVHTree overlap audit.

Public API:
    build_all_cabin_details(layout: dict, groups: dict, materials: dict | None = None) -> dict
"""

from __future__ import annotations

import importlib
import inspect
import re
import time
from collections import deque
from pathlib import Path
from typing import Any

CABIN_DETAILS_DIR = Path(__file__).resolve().parent

_CD_FILE_RE = re.compile(r"^cd_(\d{2})_([A-Za-z0-9_]+)\.py$")
_DUP_MAT_RE = re.compile(r"^(Mat_[A-Za-z0-9_]+)\.\d{3}$")

ALLOWED_DETAIL_GROUPS: tuple[str, ...] = (
    "Cabin_Static",
    "Roof_Detachable",
    "Window_Glass",
    "Lights_Emissive",
)

_PROTECTED_ANIM_EXACT: frozenset[str] = frozenset(
    {
        "Prop_Vinyl_Tonearm",
        "Prop_Vinyl_Platter",
        "Prop_Pill_Box_Lid",
        "Prop_Weather_Anemometer",
        "Clock_Hand_Hour",
        "Clock_Hand_Minute",
        "Clock_Hand_Second",
        "Terrace_Tub_Water",
    }
)
_PROTECTED_ANIM_PREFIXES: tuple[str, ...] = ("Prop_", "Blind_Slat_", "Clock_Hand_")

_GLASS_NAME_RE = re.compile(r"(?:^|[_\-\s])(?:glass|glazing|carafe|acrylic)(?:$|[_\-\s\d])", re.IGNORECASE)
_MIRROR_NAME_RE = re.compile(r"mirror[_\-\s]?reflective", re.IGNORECASE)
_WATER_NAME_RE = re.compile(r"(?:^|[_\-\s])(?:water|tub[_\-\s]?water)(?:$|[_\-\s\d])", re.IGNORECASE)
_EMISSIVE_NAME_RE = re.compile(r"(?:^|[_\-\s])(?:emissive|embers?|leds?)(?:$|[_\-\s\d])", re.IGNORECASE)


# ---------------------------------------------------------------------------
# Discovery & Classification Helpers
# ---------------------------------------------------------------------------


def discover_cabin_detail_modules(
    details_dir: Path = CABIN_DETAILS_DIR,
) -> list[tuple[int, str, Path]]:
    """Return sorted `(index, module_stem, path)` tuples for `cd_01_*.py`..`cd_30_*.py`."""
    found: list[tuple[int, str, Path]] = []
    if not details_dir.is_dir():
        return found
    for path in details_dir.iterdir():
        if not path.is_file():
            continue
        match = _CD_FILE_RE.match(path.name)
        if not match:
            continue
        idx = int(match.group(1))
        if 1 <= idx <= 30:
            found.append((idx, path.stem, path))
    found.sort(key=lambda item: (item[0], item[1]))
    return found


def _is_protected_node_name(name: str) -> bool:
    if name in _PROTECTED_ANIM_EXACT:
        return True
    return any(name.startswith(pfx) for pfx in _PROTECTED_ANIM_PREFIXES)


def _get_top_group_name(obj: Any) -> str | None:
    cur = obj
    while cur is not None:
        if cur.name in ALLOWED_DETAIL_GROUPS:
            return cur.name
        cur = cur.parent
    return None


def _material_is_special_optical(mat: Any) -> bool:
    """Return True for glass, reflective mirror, or water materials that keep physical optics."""
    if mat is None:
        return False
    lname = mat.name.lower()
    if _MIRROR_NAME_RE.search(lname) or _WATER_NAME_RE.search(lname) or _GLASS_NAME_RE.search(lname):
        return True
    nt = mat.node_tree
    if nt is None:
        return False
    for node in nt.nodes:
        if node.type == "BSDF_GLASS":
            return True
        if node.type == "BSDF_PRINCIPLED":
            trans = node.inputs.get("Transmission Weight") or node.inputs.get("Transmission")
            alpha = node.inputs.get("Alpha")
            if trans is not None and not trans.is_linked and float(trans.default_value) > 0.25:
                return True
            if alpha is not None and not alpha.is_linked and float(alpha.default_value) < 0.90:
                return True
    return False


def _material_is_emissive(mat: Any) -> bool:
    if mat is None:
        return False
    if _EMISSIVE_NAME_RE.search(mat.name.lower()):
        return True
    nt = mat.node_tree
    if nt is None:
        return False
    for node in nt.nodes:
        if node.type == "EMISSION":
            st = node.inputs.get("Strength")
            if st is not None and (st.is_linked or float(st.default_value) > 0.35):
                return True
        elif node.type == "BSDF_PRINCIPLED":
            em = node.inputs.get("Emission Strength")
            if em is not None and (em.is_linked or float(em.default_value) > 0.35):
                return True
    return False


def _material_is_mirror(mat: Any) -> bool:
    if mat is None:
        return False
    return bool(_MIRROR_NAME_RE.search(mat.name.lower()))


def _object_is_mirror(obj: Any) -> bool:
    if obj.type != "MESH" or obj.data is None or len(obj.data.materials) == 0:
        return False
    mats = [m for m in obj.data.materials if m is not None]
    return bool(mats) and all(_material_is_mirror(m) for m in mats)


def _object_is_glass(obj: Any) -> bool:
    if _object_is_mirror(obj):
        return False
    if _get_top_group_name(obj) == "Window_Glass":
        return True
    if obj.type == "MESH" and obj.data is not None and len(obj.data.materials) > 0:
        mats = [m for m in obj.data.materials if m is not None]
        if mats and all(_GLASS_NAME_RE.search(m.name) for m in mats):
            return True
    return False


def _object_is_emissive(obj: Any) -> bool:
    if obj.name.startswith("Emissive_"):
        return True
    if _get_top_group_name(obj) == "Lights_Emissive":
        return True
    if obj.type == "MESH" and obj.data is not None and len(obj.data.materials) > 0:
        mats = [m for m in obj.data.materials if m is not None]
        if mats and all(_material_is_emissive(m) for m in mats):
            return True
    return False


def _flatten_returned_objects(value: Any, out: list[Any], seen: set[int]) -> None:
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


def _invoke_build_detail(
    fn: Any,
    layout: dict[str, Any],
    groups: dict[str, Any],
    materials: dict[str, Any],
) -> Any:
    try:
        sig = inspect.signature(fn)
        params = list(sig.parameters.values())
        accepts_mats = (
            any(p.kind in (inspect.Parameter.VAR_POSITIONAL, inspect.Parameter.VAR_KEYWORD) for p in params)
            or len(params) >= 3
            or "materials" in sig.parameters
            or "mats" in sig.parameters
        )
    except (TypeError, ValueError):
        accepts_mats = True

    if accepts_mats:
        return fn(layout, groups, materials)
    return fn(layout, groups)


# ---------------------------------------------------------------------------
# Hardening & Validation Helpers
# ---------------------------------------------------------------------------


def _deduplicate_materials(obj: Any) -> int:
    import bpy

    if obj.type != "MESH" or obj.data is None:
        return 0
    swaps = 0
    for idx, mat in enumerate(obj.data.materials):
        if mat is None:
            continue
        match = _DUP_MAT_RE.match(mat.name)
        if not match:
            continue
        canonical = bpy.data.materials.get(match.group(1))
        if canonical is not None and canonical != mat:
            obj.data.materials[idx] = canonical
            swaps += 1
            if mat.users == 0:
                try:
                    bpy.data.materials.remove(mat)
                except Exception:
                    pass
    return swaps


def _sanitize_opaque_material_physical_inputs(mat: Any) -> bool:
    """Enforce Coat=0, Sheen=0, Specular IOR Level=0.5 on opaque non-glass/mirror/water materials."""
    if mat is None or _material_is_special_optical(mat):
        return False
    nt = mat.node_tree
    if nt is None:
        return False
    changed = False
    for node in nt.nodes:
        if node.type != "BSDF_PRINCIPLED":
            continue
        for sock_name, target_val in (
            ("Coat Weight", 0.0),
            ("Sheen Weight", 0.0),
            ("Specular IOR Level", 0.5),
        ):
            sock = node.inputs.get(sock_name)
            if sock is None:
                continue
            if sock.is_linked:
                for link in list(sock.links):
                    nt.links.remove(link)
                changed = True
            cur_val = float(sock.default_value)
            if abs(cur_val - target_val) > 1e-4:
                sock.default_value = target_val
                changed = True
    return changed


def _ensure_canonical_parenting(obj: Any, groups: dict[str, Any], scene: Any) -> tuple[bool, str]:
    """Ensure every detail mesh lives cleanly under Cabin_Static / Roof_Detachable / Window_Glass / Lights_Emissive."""
    if len(obj.users_collection) == 0:
        scene.collection.objects.link(obj)

    obj.hide_viewport = False
    obj.hide_render = False
    try:
        obj.hide_set(False)
    except Exception:
        pass

    cur_top = _get_top_group_name(obj)
    if cur_top in ALLOWED_DETAIL_GROUPS:
        return False, cur_top

    if _object_is_emissive(obj):
        desired = "Lights_Emissive"
    elif _object_is_glass(obj):
        desired = "Window_Glass"
    else:
        desired = "Cabin_Static"

    target_root = groups.get(desired)
    if target_root is not None:
        mw = obj.matrix_world.copy()
        obj.parent = target_root
        obj.matrix_parent_inverse = target_root.matrix_world.inverted()
        obj.matrix_world = mw
        return True, desired

    return False, desired


def _validate_and_fix_normals(obj: Any) -> int:
    """Validate & repair outward normals per connected component without flipping thin single-sided leaves."""
    import bmesh

    mesh = obj.data
    if mesh is None or len(mesh.polygons) == 0:
        return 0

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

    def _signed_vol(faces: list[Any]) -> float:
        vol = 0.0
        for face in faces:
            verts = [v.co for v in face.verts]
            if len(verts) < 3:
                continue
            v0 = verts[0]
            for i in range(1, len(verts) - 1):
                vol += v0.dot(verts[i].cross(verts[i + 1])) / 6.0
        return vol

    fixes = 0
    for comp in components:
        if len(comp) < 2:
            continue
        comp_edges = {e for face in comp for e in face.edges}
        is_closed = len(comp) >= 4 and bool(comp_edges) and all(len(e.link_faces) == 2 for e in comp_edges)
        has_inconsistent = any(len(e.link_faces) == 2 and not e.is_contiguous for e in comp_edges)
        if is_closed:
            vol = _signed_vol(comp)
            if has_inconsistent or vol < -1e-9:
                bmesh.ops.recalc_face_normals(bm, faces=comp)
                bm.normal_update()
                if _signed_vol(comp) < -1e-9:
                    bmesh.ops.reverse_faces(bm, faces=comp)
                    bm.normal_update()
                fixes += 1
        elif has_inconsistent:
            bmesh.ops.recalc_face_normals(bm, faces=comp)
            bm.normal_update()
            fixes += 1

    if fixes > 0:
        bm.to_mesh(mesh)
        mesh.update()
    bm.free()
    return fixes


def _generate_metric_box_uv0(obj: Any, scale: float = 1.0) -> None:
    import bmesh

    mesh = obj.data
    mw = obj.matrix_world
    rot_mat = mw.to_3x3()

    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.active or bm.loops.layers.uv.new("UVMap")

    for face in bm.faces:
        wn = rot_mat @ face.normal
        ax, ay, az = abs(wn.x), abs(wn.y), abs(wn.z)
        for loop in face.loops:
            wp = mw @ loop.vert.co
            if az >= ax and az >= ay:
                u, v = wp.x * scale, wp.y * scale
            elif ax >= ay:
                u, v = wp.y * scale, wp.z * scale
            else:
                u, v = wp.x * scale, wp.z * scale
            loop[uv_layer].uv = (float(u), float(v))

    bm.to_mesh(mesh)
    bm.free()
    if len(mesh.uv_layers) > 0:
        mesh.uv_layers[0].name = "UVMap"
        mesh.uv_layers.active = mesh.uv_layers[0]
        mesh.uv_layers[0].active_render = True
    mesh.update()


def _validate_and_fix_uv0(obj: Any) -> bool:
    import numpy as np

    mesh = obj.data
    if mesh is None or len(mesh.polygons) == 0:
        return False

    if len(mesh.uv_layers) == 0:
        _generate_metric_box_uv0(obj)
        return True

    uv0 = mesh.uv_layers[0]
    if uv0.name != "UVMap":
        uv0.name = "UVMap"
    uv0.active_render = True
    mesh.uv_layers.active = uv0
    n_loops = len(uv0.data)
    if n_loops == 0:
        return False

    coords = np.empty(n_loops * 2, dtype=np.float32)
    uv0.data.foreach_get("uv", coords)
    coords2 = coords.reshape(-1, 2)
    has_bad = bool((~np.isfinite(coords2)).any())
    u_span = float(coords2[:, 0].max() - coords2[:, 0].min()) if not has_bad else 0.0
    v_span = float(coords2[:, 1].max() - coords2[:, 1].min()) if not has_bad else 0.0
    if has_bad or (u_span + v_span) < 1e-5:
        _generate_metric_box_uv0(obj)
        return True
    return False


def _compute_world_three_bbox(obj: Any) -> tuple[float, float, float, float, float, float] | None:
    import numpy as np

    mesh = obj.data
    if mesh is None or len(mesh.vertices) == 0:
        return None
    n_verts = len(mesh.vertices)
    local_co = np.empty(n_verts * 3, dtype=np.float32)
    mesh.vertices.foreach_get("co", local_co)
    local_co = local_co.reshape(-1, 3).astype(np.float64)
    mw = np.asarray(obj.matrix_world, dtype=np.float64)
    w_bl = local_co @ mw[:3, :3].T + mw[:3, 3]
    # Blender (x, y, z) -> Three.js (x, z, -y)
    return (
        float(w_bl[:, 0].min()),
        float(w_bl[:, 0].max()),
        float(w_bl[:, 2].min()),
        float(w_bl[:, 2].max()),
        float((-w_bl[:, 1]).min()),
        float((-w_bl[:, 1]).max()),
    )


def _check_cross_module_overlaps(
    module_meshes: list[tuple[str, list[Any]]],
) -> list[dict[str, Any]]:
    """Run fast AABB-pruned BVHTree triangle-intersection audit across distinct `cd_01..30` modules."""
    from mathutils.bvhtree import BVHTree

    entries: list[tuple[str, str, tuple[float, float, float, float, float, float], Any]] = []
    for mod_stem, objs in module_meshes:
        for obj in objs:
            bbox = _compute_world_three_bbox(obj)
            if bbox is None or obj.data is None or len(obj.data.polygons) == 0:
                continue
            mw = obj.matrix_world
            verts = [mw @ v.co for v in obj.data.vertices]
            polys = [tuple(p.vertices) for p in obj.data.polygons]
            bvh = BVHTree.FromPolygons(verts, polys)
            entries.append((mod_stem, obj.name, bbox, bvh))

    overlaps: list[dict[str, Any]] = []
    eps = 0.002  # ignore flush 2mm contact
    n = len(entries)
    for i in range(n):
        mod_a, name_a, ba, bvh_a = entries[i]
        for j in range(i + 1, n):
            mod_b, name_b, bb, bvh_b = entries[j]
            if mod_a == mod_b:
                continue
            if (
                ba[1] - eps < bb[0]
                or bb[1] - eps < ba[0]
                or ba[3] - eps < bb[2]
                or bb[3] - eps < ba[2]
                or ba[5] - eps < bb[4]
                or bb[5] - eps < ba[4]
            ):
                continue
            pairs = bvh_a.overlap(bvh_b)
            if pairs:
                overlaps.append(
                    {
                        "module_a": mod_a,
                        "obj_a": name_a,
                        "module_b": mod_b,
                        "obj_b": name_b,
                        "poly_pairs": len(pairs),
                    }
                )
    return overlaps


def _snapshot_protected_nodes() -> dict[str, tuple[str | None, tuple[float, ...]]]:
    import bpy

    snap: dict[str, tuple[str | None, tuple[float, ...]]] = {}
    for obj in bpy.data.objects:
        if _is_protected_node_name(obj.name):
            parent_name = obj.parent.name if obj.parent is not None else None
            mat_flat = tuple(round(float(v), 6) for row in obj.matrix_world for v in row)
            snap[obj.name] = (parent_name, mat_flat)
    return snap


def _verify_protected_nodes_unchanged(
    before: dict[str, tuple[str | None, tuple[float, ...]]],
) -> list[str]:
    import bpy

    issues: list[str] = []
    for name, (old_parent, old_mat) in before.items():
        obj = bpy.data.objects.get(name)
        if obj is None:
            issues.append(f"Protected node `{name}` was deleted!")
            continue
        cur_parent = obj.parent.name if obj.parent is not None else None
        if cur_parent != old_parent:
            issues.append(f"Protected node `{name}` reparented: {old_parent} -> {cur_parent}")
        cur_mat = tuple(round(float(v), 6) for row in obj.matrix_world for v in row)
        max_delta = max(abs(a - b) for a, b in zip(old_mat, cur_mat))
        if max_delta > 1e-4:
            issues.append(f"Protected node `{name}` matrix_world shifted by {max_delta:.5f}m!")
    return issues


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_all_cabin_details(
    layout: dict[str, Any],
    groups: dict[str, Any],
    materials: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Discover and execute `cd_01..30`, harden every mesh/material, and return telemetry."""
    import bpy

    t0 = time.perf_counter()
    importlib.invalidate_caches()
    discovered = discover_cabin_detail_modules()
    scene = bpy.context.scene

    print(
        f"\n[CabinDetails] Discovering micro-detail packs in {CABIN_DETAILS_DIR.name}/ "
        f"-> found {len(discovered)}/30 module(s)."
    )
    if not discovered:
        return {
            "modules_loaded": 0,
            "modules": [],
            "total_meshes": 0,
            "total_tris": 0,
            "repairs": {},
            "overlaps": [],
            "warnings": [],
            "elapsed_sec": round(time.perf_counter() - t0, 3),
        }

    bpy.context.view_layer.update()
    protected_before = _snapshot_protected_nodes()
    mats_before_ptrs = {m.as_pointer() for m in bpy.data.materials}

    module_reports: list[dict[str, Any]] = []
    module_meshes: list[tuple[str, list[Any]]] = []
    warnings: list[str] = []
    repairs = {
        "mat_dedups": 0,
        "mat_sanitized": 0,
        "reparents": 0,
        "normal_fixes": 0,
        "uv0_fixes": 0,
    }
    sanitized_mat_ptrs: set[int] = set()
    total_meshes = 0
    total_tris = 0

    for idx, stem, _path in discovered:
        t_mod = time.perf_counter()
        mod_qualname = f"{__name__}.{stem}"
        mod = importlib.import_module(mod_qualname)
        build_fn = getattr(mod, "build_detail", None)
        if not callable(build_fn):
            raise RuntimeError(
                f"Cabin detail module `{mod_qualname}` missing callable `build_detail(layout, groups, materials)`."
            )

        before_ptrs = {o.as_pointer() for o in bpy.data.objects}
        live_mats = {m.name: m for m in bpy.data.materials}
        if isinstance(materials, dict):
            for k, v in materials.items():
                if k not in live_mats and v is not None:
                    live_mats[k] = v

        ret = _invoke_build_detail(build_fn, layout, groups, live_mats)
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
        mod_groups: set[str] = set()
        mod_mats: set[str] = set()
        mod_notes: list[str] = []

        for obj in mesh_objs:
            swaps = _deduplicate_materials(obj)
            if swaps:
                repairs["mat_dedups"] += swaps
                mod_notes.append(f"dedup_mat={swaps}")

            reparented, grp_name = _ensure_canonical_parenting(obj, groups, scene)
            mod_groups.add(grp_name)
            if reparented:
                repairs["reparents"] += 1
                mod_notes.append(f"reparent->{grp_name}")

            n_fixes = _validate_and_fix_normals(obj)
            if n_fixes > 0:
                repairs["normal_fixes"] += n_fixes
                mod_notes.append(f"norm_fix={n_fixes}")

            if _validate_and_fix_uv0(obj):
                repairs["uv0_fixes"] += 1
                mod_notes.append("uv0_gen")

            for mat in obj.data.materials:
                if mat is None:
                    continue
                mod_mats.add(mat.name)
                mptr = mat.as_pointer()
                if mptr not in sanitized_mat_ptrs:
                    sanitized_mat_ptrs.add(mptr)
                    if _sanitize_opaque_material_physical_inputs(mat):
                        repairs["mat_sanitized"] += 1

            tris = sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
            mod_tris += tris

        total_meshes += len(mesh_objs)
        total_tris += mod_tris
        module_meshes.append((stem, mesh_objs))

        budget_flag = ""
        if mod_tris < 350 or mod_tris > 650:
            budget_flag = f" [BUDGET_WARN:{mod_tris}]"
            warnings.append(f"[{stem}] Tri count {mod_tris} outside 350-650 budget")

        note_str = f" ({', '.join(mod_notes)})" if mod_notes else ""
        print(
            f"  - [{idx:02d}] {stem:28s}: {len(mesh_objs):2d} mesh(es), {mod_tris:4d} tris, "
            f"groups={sorted(mod_groups)} ({time.perf_counter() - t_mod:.2f}s){budget_flag}{note_str}"
        )
        module_reports.append(
            {
                "index": idx,
                "module": stem,
                "meshes": [o.name for o in mesh_objs],
                "mesh_count": len(mesh_objs),
                "tris": mod_tris,
                "groups": sorted(mod_groups),
                "materials": sorted(mod_mats),
            }
        )

    # Also sanitize any newly created opaque material datablocks not yet visited.
    new_mat_names: list[str] = []
    for mat in bpy.data.materials:
        mptr = mat.as_pointer()
        if mptr not in mats_before_ptrs:
            new_mat_names.append(mat.name)
            if mptr not in sanitized_mat_ptrs:
                sanitized_mat_ptrs.add(mptr)
                if _sanitize_opaque_material_physical_inputs(mat):
                    repairs["mat_sanitized"] += 1

    # Strict contract check: zero mutations to pre-existing Prop_* or animated child nodes.
    bpy.context.view_layer.update()
    protected_issues = _verify_protected_nodes_unchanged(protected_before)
    if protected_issues:
        raise RuntimeError(
            "Cabin detail modules mutated protected Prop_*/animated nodes:\n  - "
            + "\n  - ".join(protected_issues)
        )

    # Cross-module BVHTree overlap check.
    overlaps = _check_cross_module_overlaps(module_meshes)
    if overlaps:
        print(f"  - [overlap-audit] Detected {len(overlaps)} cross-module mesh overlap(s):")
        for ov in overlaps:
            print(
                f"      * {ov['module_a']}:{ov['obj_a']} <-> {ov['module_b']}:{ov['obj_b']} "
                f"({ov['poly_pairs']} overlapping face pairs)"
            )
    else:
        print("  - [overlap-audit] 0 cross-module BVH overlaps across all 30 cabin detail modules.")

    elapsed = time.perf_counter() - t0
    print(
        f"[CabinDetails] Complete: {len(discovered)}/30 modules | {total_meshes} meshes | "
        f"{total_tris} tris | +{len(new_mat_names)} new mats ({new_mat_names}) | "
        f"protected_nodes={len(protected_before)} intact | repairs={repairs} | {elapsed:.2f}s"
    )
    return {
        "modules_loaded": len(discovered),
        "modules": module_reports,
        "total_meshes": total_meshes,
        "total_tris": total_tris,
        "new_materials": sorted(new_mat_names),
        "protected_nodes_verified": len(protected_before),
        "repairs": repairs,
        "overlaps": overlaps,
        "warnings": warnings,
        "elapsed_sec": round(elapsed, 3),
    }


__all__ = ["build_all_cabin_details", "discover_cabin_detail_modules"]
