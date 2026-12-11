"""Blender 5.3 Kyoto Arashiyama Architectural Art Enrichment Builder.

Manifest-driven module that loads `Sanctuary_Art_Atlas.png` (1024x1024) once in sRGB
color space into ONE single lightweight Principled BSDF material (`Mat_JP_Sanctuary_Art`:
roughness=0.72, metallic=0.0, ZERO Coat/Sheen/Specular, ZERO `COLOR_0`) and sculpts +
precisely UV0-maps 6 museum-grade Japanese architectural art pieces under `Japan_Static`:

1. `Enrich_Tea_Fusuma_Screen` — 2-panel sliding Gold-Leaf Rimpa Fusuma screen (`fusuma_gold`)
   with dark-cedar `shikii`/`kamoi` tracks, transom mullions, and oval `hikite` pulls inside
   `Prop_Tea_Pavilion` (North interior bay, strictly clear of the East circular moon window).
2. `Enrich_Tea_Noren` — Hanging bamboo pole + 3 draped split indigo Noren curtain panels
   (`noren_tea`, `茶` crest + scale-matched Seigaiha wave hem, upright double-faced) across
   the pond-facing West entrance lintel of `Prop_Tea_Pavilion`.
3. `Enrich_Tokonoma_Scroll` — Sculpted hanging `kakejiku` ink scroll (`tokonoma_scroll`, misty
   Arashiyama mountains & crescent moon) with dark-cedar rollers (`jiku`), brushed-brass end
   caps (`jikusaki`), and silk suspension cord in the NE alcove bay of `Prop_Tea_Pavilion`.
4. `Enrich_Map_Signboard` — Twin dark-cedar posts on basalt pads, mini curved gabled kawara
   rain hood, and `1.12m x 1.12m` illustrated Kyoto Sanctuary map (`sanctuary_map`) at the
   South Torii Plaza approach (`Three.js [-0.72, 0.0, 12.85]`, rotated -10 deg toward approach).
5. `Enrich_Shrine_Nobori` — Twin 2.55m dark-bamboo L-frame festival flagpoles on carved granite
   bases flanking the Inari Shrine approach steps (`[9.8, 0.0, -7.2]` & `[14.6, 0.0, -7.2]`)
   with gently billowed double-faced vermilion banners (`nobori_inari` 稻荷大社 &
   `nobori_arashiyama` 嵐山秘境).
6. `Enrich_Onsen_Noren` — Traditional dark-cedar & lashed-bamboo bathhouse entry portal with
   mini gabled rain cap and 3-panel split indigo Noren curtain (`noren_onsen`, `ゆ` crest +
   Seigaiha hem, upright double-faced) framing the SE approach to `Prop_Onsen_Pool`.

Also exports `load_sanctuary_art_uv()`, `load_sanctuary_art_image()`, and
`get_or_create_sanctuary_art_material()` so `build_japan_terrain.py` shares the exact same
`Mat_JP_Sanctuary_Art` material for the `2x2` mirror-tiled Shirakawa Karesansui Zen gravel!

Coordinate contract:
  Canonical Three.js (+X right, +Y up, +Z front) -> Blender (+X right, +Y back/-Z, +Z up):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_japan_enrichment(
        layout: dict | None,
        groups: dict[str, bpy.types.Object],
        mats: dict[str, bpy.types.Material] | None = None,
    ) -> dict[str, Any]
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Callable, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


SCRIPT_DIR = Path(__file__).resolve().parent
ART_ATLAS_IMAGE_PATH = SCRIPT_DIR / "textures" / "Sanctuary_Art_Atlas.png"
ART_ATLAS_UV_JSON_PATH = SCRIPT_DIR / "textures" / "sanctuary_art_uv.json"
ART_MANIFEST_PATH = SCRIPT_DIR / "art_manifest.json"

_SANCTUARY_UV_CACHE: dict[str, tuple[float, float, float, float]] | None = None


# ---------------------------------------------------------------------------
# Coordinate, Color & Manifest Helpers
# ---------------------------------------------------------------------------


def three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert canonical Three.js (x, y, z) -> Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def _srgb_to_linear(c: float) -> float:
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def _hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    return (
        _srgb_to_linear(int(h[0:2], 16) / 255.0),
        _srgb_to_linear(int(h[2:4], 16) / 255.0),
        _srgb_to_linear(int(h[4:6], 16) / 255.0),
        float(alpha),
    )


def _ensure_mat_nodes(mat: bpy.types.Material) -> bpy.types.NodeTree:
    if mat.node_tree is None:
        mat.use_nodes = True
    return mat.node_tree


def _resolve_tea_pivot(layout: dict | None) -> tuple[float, float, float]:
    """Resolve Prop_Tea_Pavilion canonical Three.js pivot from layout or default."""
    if isinstance(layout, dict):
        props = layout.get("props")
        if isinstance(props, list):
            for item in props:
                if isinstance(item, dict) and (item.get("nodeName") or item.get("name")) == "Prop_Tea_Pavilion":
                    p = item.get("position") or item.get("pivot")
                    if isinstance(p, (list, tuple)) and len(p) >= 3:
                        return (float(p[0]), float(p[1]), float(p[2]))
        elif isinstance(props, dict) and "Prop_Tea_Pavilion" in props:
            entry = props["Prop_Tea_Pavilion"]
            p = entry.get("position") or entry.get("pivot") if isinstance(entry, dict) else entry
            if isinstance(p, (list, tuple)) and len(p) >= 3:
                return (float(p[0]), float(p[1]), float(p[2]))
    return (13.4, 0.0, 5.2)


# ---------------------------------------------------------------------------
# Shared Sanctuary Art Atlas Loader & Lightweight Principled BSDF Material
# ---------------------------------------------------------------------------


def load_sanctuary_art_uv() -> dict[str, tuple[float, float, float, float]]:
    """Load exact safe-inset Blender UV0 rects [uMin, vMin, uMax, vMax] from sanctuary_art_uv.json."""
    global _SANCTUARY_UV_CACHE
    if _SANCTUARY_UV_CACHE is not None:
        return _SANCTUARY_UV_CACHE
    if not ART_ATLAS_UV_JSON_PATH.exists():
        raise FileNotFoundError(f"Missing Sanctuary art UV manifest: {ART_ATLAS_UV_JSON_PATH}")
    data = json.loads(ART_ATLAS_UV_JSON_PATH.read_text(encoding="utf-8"))
    tiles: dict[str, tuple[float, float, float, float]] = {}
    for name, entry in data["tiles"].items():
        uv = entry["uv"]
        tiles[name] = (float(uv[0]), float(uv[1]), float(uv[2]), float(uv[3]))
    _SANCTUARY_UV_CACHE = tiles
    return tiles


def load_sanctuary_art_image() -> bpy.types.Image:
    """Load Sanctuary_Art_Atlas.png once in sRGB color space and pack cleanly."""
    img = (
        bpy.data.images.get("Sanctuary_Art_Atlas.png")
        or bpy.data.images.get("Sanctuary_Art_Atlas")
    )
    if img is None:
        if not ART_ATLAS_IMAGE_PATH.exists():
            raise FileNotFoundError(f"Missing Sanctuary art atlas texture: {ART_ATLAS_IMAGE_PATH}")
        img = bpy.data.images.load(str(ART_ATLAS_IMAGE_PATH), check_existing=True)
    img.name = "Sanctuary_Art_Atlas.png"
    img.colorspace_settings.name = "sRGB"
    if img.packed_file is None:
        try:
            img.pack()
        except Exception:
            pass
    return img


def get_or_create_sanctuary_art_material() -> bpy.types.Material:
    """Create or reuse ONE lightweight Principled BSDF material `Mat_JP_Sanctuary_Art`.

    Strictly roughness=0.72, metallic=0.0, ZERO Coat/Sheen/Specular extensions,
    single-sided (`use_backface_culling=True` matching `Mat_JP_Detail_Atlas` for
    100% WebGL2 shader program unification), and ZERO vertex-color links.
    """
    existing = bpy.data.materials.get("Mat_JP_Sanctuary_Art")
    if existing is not None:
        return existing

    atlas_img = load_sanctuary_art_image()
    mat = bpy.data.materials.new(name="Mat_JP_Sanctuary_Art")
    mat.use_backface_culling = True
    nt = _ensure_mat_nodes(mat)
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = atlas_img
    tex.extension = "EXTEND"
    tex.interpolation = "Linear"
    tex.location = (-360, 220)

    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.72
    bsdf.inputs["Metallic"].default_value = 0.0

    for sock_name, val in (
        ("Coat Weight", 0.0),
        ("Sheen Weight", 0.0),
        ("Specular IOR Level", 0.5),
        ("IOR", 1.5),
    ):
        sock = bsdf.inputs.get(sock_name)
        if sock is not None:
            sock.default_value = val

    return mat


def _get_or_make_fallback_pbr(
    name: str,
    hex_color: str,
    roughness: float,
    metallic: float = 0.0,
) -> bpy.types.Material:
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing
    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = True
    nt = _ensure_mat_nodes(mat)
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    rgba = _hex_to_linear_rgba(hex_color, 1.0)
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = float(metallic)
    mat.diffuse_color = rgba
    return mat


def _resolve_shared_materials(
    passed_mats: dict[str, bpy.types.Material] | None,
) -> dict[str, bpy.types.Material]:
    """Reuse canonical Nano Banana seamless Japanese PBR materials without inflating material count."""
    from build_japan_landmarks import get_or_create_japan_pbr_materials

    src = passed_mats if isinstance(passed_mats, dict) else {}
    pbr = get_or_create_japan_pbr_materials()

    def _pick(key: str, mat_name: str, hex_col: str, rough: float, metal: float = 0.0) -> bpy.types.Material:
        if key in src and src[key] is not None:
            return src[key]
        found = bpy.data.materials.get(mat_name)
        if found is not None:
            return found
        return _get_or_make_fallback_pbr(mat_name, hex_col, rough, metal)

    return {
        "sanctuary_art": get_or_create_sanctuary_art_material(),
        "cedar_dark": pbr["cedar_dark_tex"],
        "hinoki": pbr["cedar_timber"],
        "kawara": pbr["kawara_roof"],
        "basalt_dark": pbr["granite_dark"],
        "stone_mossy": pbr["granite_stone"],
        "bamboo_green": pbr["bamboo_stalk"],
        "bamboo_dry": pbr["bamboo_stalk"],
        "gold_brass": _pick("gold_brass", "Mat_JP_Gold_Brass", "#cfa24a", 0.32, 0.82),
        "collider": _pick("collider", "Mat_JP_Collider", "#444444", 0.90),
    }


# ---------------------------------------------------------------------------
# Low-Level BMesh Sculpting & Upright Un-Mirrored UV0 Helpers
# ---------------------------------------------------------------------------


def _xf_matrix(
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
) -> Matrix:
    return Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()


def _ensure_uv_layer(bm: bmesh.types.BMesh):
    layer = bm.loops.layers.uv.get("UVMap")
    if layer is None:
        layer = bm.loops.layers.uv.new("UVMap")
    return layer


def _bm_add_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    *,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    bevel: float = 0.0,
) -> list[bmesh.types.BMFace]:
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    sx, sy, sz = float(size[0]), float(size[1]), float(size[2])
    for v in verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    faces = list({f for v in verts for f in v.link_faces})
    if bevel > 0.0:
        edges = list({e for f in faces for e in f.edges if e.is_valid})
        b_res = bmesh.ops.bevel(
            bm,
            geom=edges,
            offset=min(bevel, min(sx, sy, sz) * 0.32),
            segments=1,
            profile=0.5,
            affect="EDGES",
            clamp_overlap=True,
        )
        faces = [f for f in (set(faces) | set(b_res.get("faces", []))) if f.is_valid]
        verts = list({v for f in faces for v in f.verts if v.is_valid})
    xf = _xf_matrix(center, rot)
    bmesh.ops.transform(bm, matrix=xf, verts=verts)
    for f in faces:
        if f.is_valid:
            f.material_index = mat_idx
    return faces


def _bm_add_cylinder(
    bm: bmesh.types.BMesh,
    radius_bottom: float,
    radius_top: float,
    depth: float,
    *,
    segments: int = 12,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot: Sequence[float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    cap_ends: bool = True,
) -> list[bmesh.types.BMFace]:
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=cap_ends,
        cap_tris=False,
        segments=max(3, int(segments)),
        radius1=float(radius_bottom),
        radius2=float(radius_top),
        depth=float(depth),
    )
    verts = ret["verts"]
    faces = list({f for v in verts for f in v.link_faces})
    xf = _xf_matrix(center, rot)
    bmesh.ops.transform(bm, matrix=xf, verts=verts)
    for f in faces:
        f.material_index = mat_idx
    return faces


def _bm_add_loft(
    bm: bmesh.types.BMesh,
    sections: Sequence[Sequence[Sequence[float]]],
    *,
    mat_idx: int = 0,
    cap_start: bool = True,
    cap_end: bool = True,
    close_ring: bool = False,
) -> list[bmesh.types.BMFace]:
    if len(sections) < 2:
        return []
    n_pts = len(sections[0])
    rings = [[bm.verts.new(Vector(p)) for p in sec] for sec in sections]
    faces: list[bmesh.types.BMFace] = []
    n_seg = n_pts if close_ring else (n_pts - 1)
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for j in range(n_seg):
            jn = (j + 1) % n_pts
            try:
                f = bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
                f.material_index = mat_idx
                faces.append(f)
            except ValueError:
                pass
    if cap_start and n_pts >= 3:
        try:
            f = bm.faces.new(list(reversed(rings[0])))
            f.material_index = mat_idx
            faces.append(f)
        except ValueError:
            pass
    if cap_end and n_pts >= 3:
        try:
            f = bm.faces.new(list(rings[-1]))
            f.material_index = mat_idx
            faces.append(f)
        except ValueError:
            pass
    return faces


def _bm_add_tube(
    bm: bmesh.types.BMesh,
    points: Sequence[Sequence[float]],
    radii: float | Sequence[float],
    *,
    segments: int = 6,
    mat_idx: int = 0,
    cap_start: bool = True,
    cap_end: bool = True,
) -> list[bmesh.types.BMFace]:
    pts = [Vector(p) for p in points]
    if len(pts) < 2:
        return []
    if isinstance(radii, (int, float)):
        r_list = [float(radii)] * len(pts)
    else:
        r_list = [float(r) for r in radii]
    sections: list[list[Vector]] = []
    for i, p in enumerate(pts):
        if i == 0:
            tan = pts[1] - pts[0]
        elif i == len(pts) - 1:
            tan = pts[-1] - pts[-2]
        else:
            tan = pts[i + 1] - pts[i - 1]
        tan = tan.normalized() if tan.length > 1e-6 else Vector((0.0, 0.0, 1.0))
        ref = Vector((0.0, 0.0, 1.0)) if abs(tan.z) < 0.92 else Vector((1.0, 0.0, 0.0))
        u_ax = tan.cross(ref).normalized()
        v_ax = tan.cross(u_ax).normalized()
        rad = r_list[i]
        ring = []
        for s in range(segments):
            ang = math.tau * s / segments
            ring.append(p + (u_ax * math.cos(ang) + v_ax * math.sin(ang)) * rad)
        sections.append(ring)
    return _bm_add_loft(bm, sections, mat_idx=mat_idx, cap_start=cap_start, cap_end=cap_end, close_ring=True)


def _bm_add_oriented_art_grid(
    bm: bmesh.types.BMesh,
    origin: Vector,
    right_vec: Vector,
    up_vec: Vector,
    width: float,
    height: float,
    uv_rect: tuple[float, float, float, float],
    *,
    nx: int = 1,
    nz: int = 1,
    thickness: float = 0.0,
    double_faced: bool = False,
    cap_edges: bool = False,
    disp_fn: Callable[[float, float], float] | None = None,
    u_map_fn: Callable[[float], float] | None = None,
    v_map_fn: Callable[[float], float] | None = None,
    edge_uv_pt: tuple[float, float] | None = None,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Build a crisp, upright, un-mirrored UV0-mapped art surface (flat or sculpted drape).

    Coordinate guarantee:
      - `right_vec` points to the viewer's RIGHT when looking at the front face.
      - `up_vec` points UP.
      - Outward front normal is `N = right_vec.cross(up_vec)`.
      - Front face maps `su in [0..1]` along `+right_vec` -> `u0..u1` and `sv in [0..1]` along
        `+up_vec` -> `v0..v1` (CCW winding -> normal `+N`, upright & un-mirrored!).
      - When `double_faced=True`, back face is offset by `-thickness * N` with outward normal
        `-N` and maps `su_back = 1 - su` so calligraphy/artwork reads upright & un-mirrored
        from BOTH sides with zero back-face holes!
    """
    uv_layer = _ensure_uv_layer(bm)
    u0, v0, u1, v1 = uv_rect
    r_hat = right_vec.normalized()
    u_hat = up_vec.normalized()
    n_hat = r_hat.cross(u_hat).normalized()
    half_t = thickness * 0.5 if double_faced else 0.0
    hw = width * 0.5
    hh = height * 0.5

    def _eval_u(s: float) -> float:
        t = u_map_fn(s) if u_map_fn is not None else s
        return u0 + (u1 - u0) * t

    def _eval_v(s: float) -> float:
        t = v_map_fn(s) if v_map_fn is not None else s
        return v0 + (v1 - v0) * t

    sus = [i / nx for i in range(nx + 1)]
    svs = [j / nz for j in range(nz + 1)]

    front_grid: list[list[bmesh.types.BMVert]] = []
    back_grid: list[list[bmesh.types.BMVert]] = []

    for j, sv in enumerate(svs):
        z_off = (sv - 0.5) * height
        f_row: list[bmesh.types.BMVert] = []
        b_row: list[bmesh.types.BMVert] = []
        for i, su in enumerate(sus):
            x_off = (su - 0.5) * width
            disp = disp_fn(su, sv) if disp_fn is not None else 0.0
            base_pt = origin + r_hat * x_off + u_hat * z_off
            f_row.append(bm.verts.new(base_pt + n_hat * (disp + half_t)))
            if double_faced:
                b_row.append(bm.verts.new(base_pt + n_hat * (disp - half_t)))
        front_grid.append(f_row)
        if double_faced:
            back_grid.append(b_row)

    faces: list[bmesh.types.BMFace] = []

    # Front faces (+N outward normal, upright un-mirrored)
    for j in range(nz):
        va, vb = _eval_v(svs[j]), _eval_v(svs[j + 1])
        for i in range(nx):
            ua, ub = _eval_u(sus[i]), _eval_u(sus[i + 1])
            f = bm.faces.new((
                front_grid[j][i],
                front_grid[j][i + 1],
                front_grid[j + 1][i + 1],
                front_grid[j + 1][i],
            ))
            f.material_index = mat_idx
            for loop, uv in zip(f.loops, ((ua, va), (ub, va), (ub, vb), (ua, vb))):
                loop[uv_layer].uv = uv
            faces.append(f)

    # Back faces (-N outward normal, flipped su so text reads upright & un-mirrored from behind!)
    if double_faced:
        for j in range(nz):
            va, vb = _eval_v(svs[j]), _eval_v(svs[j + 1])
            for i in range(nx):
                # Viewed from behind (-N): i+1 is LEFT (smaller su_back), i is RIGHT (larger su_back)
                ua_b = _eval_u(1.0 - sus[i + 1])
                ub_b = _eval_u(1.0 - sus[i])
                fb = bm.faces.new((
                    back_grid[j][i + 1],
                    back_grid[j][i],
                    back_grid[j + 1][i],
                    back_grid[j + 1][i + 1],
                ))
                fb.material_index = mat_idx
                for loop, uv in zip(fb.loops, ((ua_b, va), (ub_b, va), (ub_b, vb), (ua_b, vb))):
                    loop[uv_layer].uv = uv
                faces.append(fb)

        if cap_edges and thickness > 1e-4:
            e_uv = edge_uv_pt if edge_uv_pt is not None else (u0 + (u1 - u0) * 0.04, v0 + (v1 - v0) * 0.04)
            # Bottom & top hems
            for i in range(nx):
                for quad in (
                    (back_grid[0][i], back_grid[0][i + 1], front_grid[0][i + 1], front_grid[0][i]),
                    (front_grid[nz][i], front_grid[nz][i + 1], back_grid[nz][i + 1], back_grid[nz][i]),
                ):
                    fe = bm.faces.new(quad)
                    fe.material_index = mat_idx
                    for loop in fe.loops:
                        loop[uv_layer].uv = e_uv
                    faces.append(fe)
            # Left & right vertical edges
            for j in range(nz):
                for quad in (
                    (back_grid[j][0], front_grid[j][0], front_grid[j + 1][0], back_grid[j + 1][0]),
                    (front_grid[j][nx], back_grid[j][nx], back_grid[j + 1][nx], front_grid[j + 1][nx]),
                ):
                    fe = bm.faces.new(quad)
                    fe.material_index = mat_idx
                    for loop in fe.loops:
                        loop[uv_layer].uv = e_uv
                    faces.append(fe)

    return faces


def _add_curved_mini_roof(
    bm: bmesh.types.BMesh,
    width_x: float,
    depth_y: float,
    eave_z: float,
    ridge_z: float,
    *,
    center_xy: tuple[float, float] = (0.0, 0.0),
    sori_lift: float = 0.045,
    tile_idx: int = 2,
    hinoki_idx: int = 1,
    cedar_idx: int = 0,
    gold_idx: int = 5,
    n_ribs: int = 5,
) -> None:
    """Sculpt a graceful curved Japanese gabled kawara shingle rain hood (lean mobile-friendly tris)."""
    cx, cy = center_xy
    hx = width_x * 0.5
    hy = depth_y * 0.5
    nx_st = 5
    ny_st = 2

    def _pt(u: float, v: float, dz: float = 0.0) -> tuple[float, float, float]:
        # u in [-1, 1] along ridge X; v in [-1, 1] across gable slopes Y (0 = ridge)
        av = abs(v)
        au = abs(u)
        slope_z = ridge_z - (ridge_z - eave_z) * (av ** 0.88)
        sori = sori_lift * (au ** 2.2) * (av ** 1.3)
        return (cx + u * hx, cy + v * hy, slope_z + sori + dz)

    # Top curved tile canopy & exposed Hinoki soffit underside
    top_secs = [
        [_pt(-1.0 + 2.0 * i / (nx_st - 1), -1.0 + 2.0 * j / (ny_st * 2), 0.024) for j in range(ny_st * 2 + 1)]
        for i in range(nx_st)
    ]
    bot_secs = [
        [_pt(-1.0 + 2.0 * i / (nx_st - 1), -1.0 + 2.0 * j / (ny_st * 2), -0.024) for j in range(ny_st * 2 + 1)]
        for i in range(nx_st)
    ]
    top_faces = _bm_add_loft(bm, top_secs, mat_idx=tile_idx, cap_start=False, cap_end=False, close_ring=False)
    # Explicit slope-aligned Kawara tile UVs (U parallel to eaves along X, V running up slope from eave to ridge!)
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = bm.faces.layers.int.get("_explicit_uv") or bm.faces.layers.int.new("_explicit_uv")
    slope_ratio = math.hypot(hy, max(0.05, ridge_z - eave_z)) / max(hy, 1e-4)
    tile_scale = 0.90
    for f in top_faces:
        if not f.is_valid:
            continue
        f[tag_layer] = 1
        for loop in f.loops:
            co = loop.vert.co
            u_m = co.x - cx
            v_m = max(0.0, hy - abs(co.y - cy)) * slope_ratio
            loop[uv_layer].uv = (u_m * tile_scale, v_m * tile_scale)
    _bm_add_loft(bm, [list(reversed(sec)) for sec in bot_secs], mat_idx=hinoki_idx, cap_start=False, cap_end=False, close_ring=False)

    # Front & back dark-cedar eave fascia bands
    for v_end in (-1.0, 1.0):
        fas_bot = [_pt(-1.0 + 2.0 * i / (nx_st - 1), v_end, -0.026) for i in range(nx_st)]
        fas_top = [_pt(-1.0 + 2.0 * i / (nx_st - 1), v_end, 0.026) for i in range(nx_st)]
        pair = [fas_bot, fas_top] if v_end < 0 else [fas_top, fas_bot]
        _bm_add_loft(bm, pair, mat_idx=cedar_idx, cap_start=False, cap_end=False, close_ring=False)

    # Left & right gable bargeboards (hafu)
    for u_end in (-1.0, 1.0):
        b_bot = [_pt(u_end, -1.0 + 2.0 * j / (ny_st * 2), -0.030) for j in range(ny_st * 2 + 1)]
        b_top = [_pt(u_end, -1.0 + 2.0 * j / (ny_st * 2), 0.032) for j in range(ny_st * 2 + 1)]
        pair = [b_top, b_bot] if u_end < 0 else [b_bot, b_top]
        _bm_add_loft(bm, pair, mat_idx=cedar_idx, cap_start=False, cap_end=False, close_ring=False)

    # Raised kawara shingle ribs + exposed underside Hinoki rafters (crisp 3-point profiles)
    for ri in range(n_ribs):
        u_r = -0.88 + 1.76 * (ri / max(1, n_ribs - 1))
        for side_v in (-1.0, 1.0):
            rib_pts = [_pt(u_r, side_v * (k / 2.0), 0.034) for k in range(3)]
            _bm_add_tube(bm, rib_pts, 0.014, segments=3, mat_idx=tile_idx, cap_start=False, cap_end=True)
            raf_pts = [_pt(u_r, side_v * 0.06, -0.036), _pt(u_r, side_v * 0.94, -0.036)]
            _bm_add_tube(bm, raf_pts, 0.016, segments=4, mat_idx=hinoki_idx, cap_start=False, cap_end=True)

    # Main ridge beam cap (omune) + brass end caps
    _bm_add_box(bm, (width_x + 0.04, 0.075, 0.070), center=(cx, cy, ridge_z + 0.042), mat_idx=tile_idx)
    for s_end in (-1.0, 1.0):
        _bm_add_box(
            bm,
            (0.036, 0.095, 0.092),
            center=(cx + s_end * (hx + 0.025), cy, ridge_z + 0.055),
            mat_idx=gold_idx,
        )


_ENRICH_PBR_UV_SCALE: dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Bamboo_Stalk": 0.70,
}


def _bm_apply_box_uv_untagged(
    bm: bmesh.types.BMesh,
    materials: Sequence[bpy.types.Material],
    default_scale: float = 0.75,
) -> None:
    """Apply per-material world-scale box UVs to untagged faces while preserving explicit roof/art UVs."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    mat_scales = [
        _ENRICH_PBR_UV_SCALE.get(m.name if m is not None else "", default_scale)
        for m in materials
    ]
    for f in bm.faces:
        if tag_layer is not None and f[tag_layer] == 1:
            continue
        sc = mat_scales[f.material_index] if (0 <= f.material_index < len(mat_scales)) else default_scale
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            v = loop.vert.co
            if nz >= nx and nz >= ny:
                loop[uv_layer].uv = (v.x * sc, v.y * sc)
            elif nx >= ny:
                loop[uv_layer].uv = (v.y * sc, v.z * sc)
            else:
                loop[uv_layer].uv = (v.x * sc, v.z * sc)


def _apply_box_uv(mesh: bpy.types.Mesh, scale: float = 0.75) -> None:
    uv_layer = mesh.uv_layers.get("UVMap") or mesh.uv_layers.new(name="UVMap")
    uv_data = uv_layer.data
    verts = mesh.vertices
    mat_scales = [
        _ENRICH_PBR_UV_SCALE.get(m.name if m is not None else "", scale)
        for m in mesh.materials
    ]
    for poly in mesh.polygons:
        sc = mat_scales[poly.material_index] if (0 <= poly.material_index < len(mat_scales)) else scale
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for li in poly.loop_indices:
            v = verts[mesh.loops[li].vertex_index].co
            if nz >= nx and nz >= ny:
                uv_data[li].uv = (v.x * sc, v.y * sc)
            elif nx >= ny:
                uv_data[li].uv = (v.y * sc, v.z * sc)
            else:
                uv_data[li].uv = (v.x * sc, v.z * sc)


def _finalize_enrichment_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    location: Vector | tuple[float, float, float] = (0.0, 0.0, 0.0),
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
    is_art_mesh: bool = False,
    sharp_angle_deg: float = 48.0,
    is_collider: bool = False,
) -> bpy.types.Object:
    """Finalize enrichment mesh cleanly; art meshes strictly keep explicit UV0 and ZERO COLOR_0."""
    if not is_art_mesh:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    if not is_art_mesh and not is_collider:
        _bm_apply_box_uv_untagged(bm, materials, default_scale=0.75)
    if tag_layer is not None:
        bm.faces.layers.int.remove(tag_layer)

    if sharp_angle_deg > 0.0 and not is_collider:
        thresh = math.radians(sharp_angle_deg)
        sharp_edges = [
            e
            for e in bm.edges
            if len(e.link_faces) == 2 and e.calc_face_angle(0.0) > thresh
        ]
        if sharp_edges:
            bmesh.ops.split_edges(bm, edges=sharp_edges)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)

    # Art meshes already own explicit UV0 and must NEVER carry color_attributes
    if is_art_mesh:
        while len(mesh.color_attributes) > 0:
            mesh.color_attributes.remove(mesh.color_attributes[0])
    elif not is_collider and len(mesh.uv_layers) == 0:
        _apply_box_uv(mesh, scale=0.75)

    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [not is_collider] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    obj.rotation_euler = Euler(rotation, "XYZ")
    if is_collider:
        obj.hide_render = True
        obj.display_type = "WIRE"

    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


def _noren_flank_u_mapper(s: float) -> float:
    """Mirror-tile pure indigo Aizome linen + Seigaiha wave margin (u in [0.01..0.22]) 4x cleanly.

    Matches the exact Seigaiha wave frequency of the center crest panel while staying 100%
    clear of the central circular kanji crest (which occupies normalized u in [0.27..0.73]).
    """
    u_lo, u_hi = 0.015, 0.215
    phase = s * 4.0
    seg = int(math.floor(phase))
    frac = phase - seg
    if phase >= 4.0:
        seg = 3
        frac = 1.0
    if seg % 2 == 1:
        frac = 1.0 - frac
    return u_lo + (u_hi - u_lo) * frac


def _add_noren_three_panels(
    bm_art: bmesh.types.BMesh,
    center_top: Vector,
    right_vec: Vector,
    up_vec: Vector,
    panel_width: float,
    panel_height: float,
    split_gap: float,
    uv_rect: tuple[float, float, float, float],
    *,
    breeze_amp: float = 0.042,
    phase_seed: float = 0.0,
    pole_radius: float = 0.020,
    mat_idx: int = 0,
) -> None:
    """Sculpt 3 gently billowing split Noren fabric panels + indigo pole hanging tabs (chichi).

    Center panel maps full `uv_rect` (`茶` or `ゆ` crest + Seigaiha hem); flanking panels use
    scale-matched indigo linen + Seigaiha hem (`_noren_flank_u_mapper`). Every face (front &
    back) is upright and un-mirrored with zero back-face holes.
    """
    r_hat = right_vec.normalized()
    u_hat = up_vec.normalized()
    n_hat = r_hat.cross(u_hat).normalized()
    u0, v0, u1, v1 = uv_rect
    # Pure dark indigo sample near top-left corner of the Noren tile for cloth tabs & hem edges
    indigo_uv_rect = (
        u0 + (u1 - u0) * 0.03,
        v0 + (v1 - v0) * 0.80,
        u0 + (u1 - u0) * 0.14,
        v0 + (v1 - v0) * 0.94,
    )
    edge_uv = (u0 + (u1 - u0) * 0.06, v0 + (v1 - v0) * 0.86)

    stride = panel_width + split_gap
    for p_idx, offset_idx in enumerate((-1, 0, 1)):
        px_c = offset_idx * stride
        panel_origin = center_top + r_hat * px_c - u_hat * (panel_height * 0.5)
        is_center = offset_idx == 0
        p_phase = phase_seed + p_idx * 1.18

        def _drape_disp(su: float, sv: float, _ph: float = p_phase) -> float:
            # sv=1 at top rod (pinned = 0), sv=0 at free fluttering bottom hem!
            drop = max(0.0, 1.0 - sv)
            billow = breeze_amp * (drop ** 1.45) * (0.72 + 0.28 * math.sin(su * math.pi + _ph))
            ripple = 0.009 * (drop ** 1.2) * math.sin(su * math.pi * 2.0 + _ph * 0.7)
            return billow + ripple

        _bm_add_oriented_art_grid(
            bm_art,
            origin=panel_origin,
            right_vec=r_hat,
            up_vec=u_hat,
            width=panel_width,
            height=panel_height,
            uv_rect=uv_rect,
            nx=4 if not is_center else 4,
            nz=4,
            thickness=0.008,
            double_faced=True,
            cap_edges=True,
            disp_fn=_drape_disp,
            u_map_fn=None if is_center else _noren_flank_u_mapper,
            edge_uv_pt=edge_uv,
            mat_idx=mat_idx,
        )

        # Two small indigo cloth hanging loops (chichi) wrapping the bamboo pole at top of each panel
        for tab_s in (-0.32, 0.32):
            tab_center = center_top + r_hat * (px_c + tab_s * panel_width) + u_hat * (pole_radius * 0.45)
            _bm_add_oriented_art_grid(
                bm_art,
                origin=tab_center,
                right_vec=r_hat,
                up_vec=u_hat,
                width=0.042,
                height=pole_radius * 2.5,
                uv_rect=indigo_uv_rect,
                nx=1,
                nz=1,
                thickness=pole_radius * 2.15,
                double_faced=True,
                cap_edges=True,
                edge_uv_pt=edge_uv,
                mat_idx=mat_idx,
            )


# ---------------------------------------------------------------------------
# Piece 1: Enrich_Tea_Fusuma_Screen (inside Prop_Tea_Pavilion, North bay)
# ---------------------------------------------------------------------------


def _build_tea_fusuma_screen(
    tea_pivot_bl: Vector,
    uv_tiles: dict[str, tuple[float, float, float, float]],
    groups: dict[str, bpy.types.Object],
    m: dict[str, bpy.types.Material],
) -> list[bpy.types.Object]:
    """2-panel sliding Gold-Leaf Rimpa Fusuma screen (`2.05m W x 1.48m H`) in Tea Pavilion North bay."""
    bm_frame = bmesh.new()
    bm_art = bmesh.new()
    frame_mats = [m["cedar_dark"], m["hinoki"], m["gold_brass"]]
    # 0 = cedar_dark, 1 = hinoki, 2 = gold_brass

    # Pavilion local coords: deck_top = 0.32m, NE corner post at (+1.68, +1.78),
    # East circular moon window at x=+1.68, y in [-0.56, +0.56] -> 100% unobstructed!
    # North interior track sits at y_local = +1.64m, x_local in [-0.46, +1.59] (width = 2.05m),
    # facing -Y_bl (South / into Tea Pavilion toward Chabudai & Pond camera!).
    deck_z = 0.32
    y_track = 1.64
    x_center = 0.565  # spans x in [-0.46, +1.59] -> 2.05m wide!
    total_w = 2.05
    screen_h = 1.48
    z_bot = deck_z + 0.025  # 0.345m
    z_top = z_bot + screen_h  # 1.825m

    # 1. Bottom sliding track (shikii) & top sliding lintel (kamoi) + vertical jambs + transom (ranma)
    _bm_add_box(bm_frame, (total_w + 0.12, 0.092, 0.032), center=(x_center, y_track, deck_z + 0.016), mat_idx=0)
    _bm_add_box(bm_frame, (total_w + 0.12, 0.098, 0.072), center=(x_center, y_track, z_top + 0.036), mat_idx=0)
    # Slender structural tokobashira jamb post at left end (x = -0.49) & flush inner post at right (+1.595)
    _bm_add_box(bm_frame, (0.072, 0.095, 2.16), center=(-0.49, y_track, deck_z + 1.08), mat_idx=0)
    _bm_add_box(bm_frame, (0.068, 0.095, 2.16), center=(1.595, y_track, deck_z + 1.08), mat_idx=0)
    # Airy sukiya transom lattice (ranma) between kamoi (z=1.86) and pavilion tie beam (z=2.48)
    _bm_add_box(bm_frame, (total_w + 0.08, 0.055, 0.042), center=(x_center, y_track, 2.45), mat_idx=0)
    for ti in range(9):
        tx_m = -0.36 + ti * 0.23
        _bm_add_box(bm_frame, (0.022, 0.026, 0.56), center=(tx_m, y_track, 2.16), mat_idx=1)
    _bm_add_box(bm_frame, (total_w, 0.026, 0.024), center=(x_center, y_track, 2.16), mat_idx=1)

    # 2. Two slightly overlapping sliding Fusuma leaves (Left slightly forward, Right slightly recessed)
    u0, v0, u1, v1 = uv_tiles["fusuma_gold"]
    u_mid = 0.5 * (u0 + u1)
    leaf_w = 1.04
    leaf_h = screen_h
    frame_w = 0.034
    leaf_thick = 0.030
    art_w = leaf_w - 2.0 * frame_w
    art_h = leaf_h - 2.0 * frame_w

    leaf_specs = (
        # (center_x, center_y, uv_rect, hikite_side)
        (x_center - 0.505, y_track - 0.017, (u0, v0, u_mid, v1), -1.0),
        (x_center + 0.505, y_track + 0.017, (u_mid, v0, u1, v1), +1.0),
    )
    z_mid = z_bot + leaf_h * 0.5

    for lx, ly, uv_half, h_side in leaf_specs:
        # Dark-cedar perimeter stiles & rails + warm backing board on North exterior (+Y_bl)
        _bm_add_box(bm_frame, (frame_w, leaf_thick, leaf_h), center=(lx - leaf_w * 0.5 + frame_w * 0.5, ly, z_mid), mat_idx=0)
        _bm_add_box(bm_frame, (frame_w, leaf_thick, leaf_h), center=(lx + leaf_w * 0.5 - frame_w * 0.5, ly, z_mid), mat_idx=0)
        _bm_add_box(bm_frame, (leaf_w, leaf_thick, frame_w), center=(lx, ly, z_bot + frame_w * 0.5), mat_idx=0)
        _bm_add_box(bm_frame, (leaf_w, leaf_thick, frame_w), center=(lx, ly, z_top - frame_w * 0.5), mat_idx=0)
        # Solid backing core behind the gold-leaf panel (visible cleanly from Zen Garden North side!)
        _bm_add_box(bm_frame, (art_w + 0.01, leaf_thick * 0.65, art_h + 0.01), center=(lx, ly + 0.004, z_mid), mat_idx=1)
        # Subtle North-side vertical cedar batten strips for architectural finish
        for bx in (-0.28, 0.0, 0.28):
            _bm_add_box(bm_frame, (0.022, 0.010, art_h), center=(lx + bx, ly + leaf_thick * 0.5 + 0.002, z_mid), mat_idx=0)

        # Recessed dark-lacquer & brushed-brass oval hikite finger pull at authentic waist height
        hx = lx + h_side * (leaf_w * 0.5 - 0.088)
        hz = z_bot + 0.64
        _bm_add_box(bm_frame, (0.044, 0.010, 0.068), center=(hx, ly - leaf_thick * 0.5 - 0.002, hz), mat_idx=2)
        _bm_add_box(bm_frame, (0.032, 0.012, 0.052), center=(hx, ly - leaf_thick * 0.5 - 0.004, hz), mat_idx=0)

        # Gold-Leaf Rimpa art panel facing -Y_bl (South, into pavilion -> right=+X, up=+Z, normal=-Y)
        _bm_add_oriented_art_grid(
            bm_art,
            origin=Vector((lx, ly - leaf_thick * 0.5 + 0.002, z_mid)),
            right_vec=Vector((1.0, 0.0, 0.0)),
            up_vec=Vector((0.0, 0.0, 1.0)),
            width=art_w,
            height=art_h,
            uv_rect=uv_half,
            nx=1,
            nz=1,
            double_faced=False,
            mat_idx=0,
        )

    frame_obj = _finalize_enrichment_mesh(
        bm_frame,
        "Enrich_Tea_Fusuma_Screen_Frame",
        frame_mats,
        groups["Japan_Static"],
        location=tea_pivot_bl,
        is_art_mesh=False,
    )
    art_obj = _finalize_enrichment_mesh(
        bm_art,
        "Enrich_Tea_Fusuma_Screen_Art",
        [m["sanctuary_art"]],
        groups["Japan_Static"],
        location=tea_pivot_bl,
        is_art_mesh=True,
        sharp_angle_deg=0.0,
    )
    return [frame_obj, art_obj]


# ---------------------------------------------------------------------------
# Piece 2: Enrich_Tea_Noren (Tea Pavilion West pond-facing entrance lintel)
# ---------------------------------------------------------------------------


def _build_tea_noren(
    tea_pivot_bl: Vector,
    uv_tiles: dict[str, tuple[float, float, float, float]],
    groups: dict[str, bpy.types.Object],
    m: dict[str, bpy.types.Material],
) -> list[bpy.types.Object]:
    """Hanging bamboo pole + 3 draped split indigo Noren curtain panels (`茶` crest) at Tea Pavilion."""
    bm_frame = bmesh.new()
    bm_art = bmesh.new()
    frame_mats = [m["bamboo_dry"], m["cedar_dark"], m["gold_brass"]]
    # 0 = bamboo_dry, 1 = cedar_dark, 2 = gold_brass

    # West entrance lintel tie-beam is at x = -1.68, z = 2.45..2.59m.
    # Hang bamboo pole just below lintel at x = -1.70, z = 2.40m spanning y in [-0.88, +0.88].
    pole_x = -1.70
    pole_z = 2.40
    pole_len = 1.76
    pole_r = 0.020

    # Bamboo rod along Y axis
    _bm_add_cylinder(
        bm_frame,
        pole_r,
        pole_r,
        pole_len,
        segments=8,
        center=(pole_x, 0.0, pole_z),
        rot=(math.pi * 0.5, 0.0, 0.0),
        mat_idx=0,
    )
    # Authentic bamboo node rings + brushed brass end caps
    for ny in (-0.54, 0.0, 0.54):
        _bm_add_cylinder(
            bm_frame,
            pole_r * 1.15,
            pole_r * 1.15,
            0.016,
            segments=8,
            center=(pole_x, ny, pole_z),
            rot=(math.pi * 0.5, 0.0, 0.0),
            mat_idx=0,
        )
    for sy in (-1.0, 1.0):
        _bm_add_cylinder(
            bm_frame,
            pole_r * 1.08,
            pole_r * 1.08,
            0.026,
            segments=8,
            center=(pole_x, sy * (pole_len * 0.5 + 0.008), pole_z),
            rot=(math.pi * 0.5, 0.0, 0.0),
            mat_idx=2,
        )
        # Mounting bracket hooking pole neatly into underside of West eave beam (z=2.45m)
        _bm_add_box(bm_frame, (0.044, 0.036, 0.085), center=(pole_x + 0.01, sy * 0.83, pole_z + 0.042), mat_idx=1)
        _bm_add_box(bm_frame, (0.058, 0.042, 0.024), center=(pole_x, sy * 0.83, pole_z - 0.016), mat_idx=1)

    # 3 split Noren fabric panels (`1.56m W x 0.56m H`), facing -X_bl (West, toward Koi Pond & Bridge!)
    # Viewed from -X looking +X: viewer's RIGHT is -Y_bl (South), UP is +Z_bl -> R x U = (0,-1,0)x(0,0,1) = (-1,0,0) = -X!
    _add_noren_three_panels(
        bm_art,
        center_top=Vector((pole_x, 0.0, pole_z - pole_r * 0.6)),
        right_vec=Vector((0.0, -1.0, 0.0)),
        up_vec=Vector((0.0, 0.0, 1.0)),
        panel_width=0.50,
        panel_height=0.56,
        split_gap=0.03,
        uv_rect=uv_tiles["noren_tea"],
        breeze_amp=0.046,
        phase_seed=0.45,
        pole_radius=pole_r,
        mat_idx=0,
    )

    frame_obj = _finalize_enrichment_mesh(
        bm_frame,
        "Enrich_Tea_Noren_Frame",
        frame_mats,
        groups["Japan_Static"],
        location=tea_pivot_bl,
        is_art_mesh=False,
    )
    art_obj = _finalize_enrichment_mesh(
        bm_art,
        "Enrich_Tea_Noren_Art",
        [m["sanctuary_art"]],
        groups["Japan_Static"],
        location=tea_pivot_bl,
        is_art_mesh=True,
        sharp_angle_deg=0.0,
    )
    return [frame_obj, art_obj]


# ---------------------------------------------------------------------------
# Piece 3: Enrich_Tokonoma_Scroll (Tea Pavilion East-North alcove bay)
# ---------------------------------------------------------------------------


def _build_tokonoma_scroll(
    tea_pivot_bl: Vector,
    uv_tiles: dict[str, tuple[float, float, float, float]],
    groups: dict[str, bpy.types.Object],
    m: dict[str, bpy.types.Material],
) -> list[bpy.types.Object]:
    """Sculpted hanging kakejiku scroll (`0.68m W x 0.90m H`) in Tea Pavilion East-North alcove."""
    bm_frame = bmesh.new()
    bm_art = bmesh.new()
    frame_mats = [m["cedar_dark"], m["hinoki"], m["gold_brass"]]
    # 0 = cedar_dark, 1 = hinoki, 2 = gold_brass

    # East wall is at x_local = +1.68m; circular moon window occupies y in [-0.56, +0.56].
    # NE bay y in [0.72, 1.52] (0.80m W), z in [0.89, 2.27] is 100% clear of BOTH moon window
    # (+0.22m margin) AND North Fusuma screen (+0.18m margin)!
    scroll_y = 1.12
    scroll_z = 1.48
    scroll_w = 0.68
    scroll_h = 0.90
    wall_x = 1.652

    # 1. Clean recessed warm-Hinoki tokonoma alcove backing board framed in dark cedar
    _bm_add_box(bm_frame, (0.024, 0.82, 1.38), center=(wall_x, scroll_y, 1.58), mat_idx=1)
    for sy in (-0.41, 0.41):
        _bm_add_box(bm_frame, (0.036, 0.032, 1.40), center=(wall_x - 0.004, scroll_y + sy, 1.58), mat_idx=0)
    for sz in (0.89, 2.27):
        _bm_add_box(bm_frame, (0.036, 0.85, 0.032), center=(wall_x - 0.004, scroll_y, sz), mat_idx=0)

    # 2. Hanging scroll rollers (top hasso bar & bottom weighted jiku roller) + brushed-brass end caps
    scroll_x = wall_x - 0.030  # cleanly proud of backing board (zero Z-fighting)
    z_top = scroll_z + scroll_h * 0.5
    z_bot = scroll_z - scroll_h * 0.5

    # Top slender dark-cedar mounting bar (hasso)
    _bm_add_cylinder(
        bm_frame,
        0.012,
        0.012,
        scroll_w + 0.03,
        segments=8,
        center=(scroll_x, scroll_y, z_top + 0.008),
        rot=(math.pi * 0.5, 0.0, 0.0),
        mat_idx=0,
    )
    # Bottom turned dark-cedar scroll roller (jiku) + gleaming brass end caps (jikusaki)
    _bm_add_cylinder(
        bm_frame,
        0.019,
        0.019,
        scroll_w + 0.04,
        segments=8,
        center=(scroll_x, scroll_y, z_bot - 0.010),
        rot=(math.pi * 0.5, 0.0, 0.0),
        mat_idx=0,
    )
    for sy in (-1.0, 1.0):
        _bm_add_cylinder(
            bm_frame,
            0.022,
            0.021,
            0.042,
            segments=8,
            center=(scroll_x, scroll_y + sy * (scroll_w * 0.5 + 0.040), z_bot - 0.010),
            rot=(math.pi * 0.5, 0.0, 0.0),
            mat_idx=2,
        )
        # Small brass eyelet pins on top bar
        _bm_add_cylinder(
            bm_frame,
            0.008,
            0.008,
            0.014,
            segments=6,
            center=(scroll_x, scroll_y + sy * 0.22, z_top + 0.018),
            mat_idx=2,
        )

    # Inverted-V silk hanging cord (kakeo) + brass wall nail (ore-kugi)
    nail_z = z_top + 0.20
    _bm_add_cylinder(
        bm_frame,
        0.011,
        0.011,
        0.036,
        segments=6,
        center=(scroll_x + 0.008, scroll_y, nail_z),
        rot=(0.0, math.pi * 0.5, 0.0),
        mat_idx=2,
    )
    for sy in (-0.22, 0.22):
        _bm_add_tube(
            bm_frame,
            [(scroll_x, scroll_y + sy, z_top + 0.018), (scroll_x - 0.004, scroll_y, nail_z)],
            0.0045,
            segments=4,
            mat_idx=0,
        )

    # 3. Sculpted hanging silk scroll body facing -X_bl (West, toward Pond/Bridge entrance!)
    # Subtle gravity bow curving gently outward near bottom roller
    def _scroll_bow(su: float, sv: float) -> float:
        return 0.006 * math.sin(sv * math.pi)

    _bm_add_oriented_art_grid(
        bm_art,
        origin=Vector((scroll_x - 0.004, scroll_y, scroll_z)),
        right_vec=Vector((0.0, -1.0, 0.0)),
        up_vec=Vector((0.0, 0.0, 1.0)),
        width=scroll_w,
        height=scroll_h,
        uv_rect=uv_tiles["tokonoma_scroll"],
        nx=1,
        nz=3,
        thickness=0.006,
        double_faced=False,
        disp_fn=_scroll_bow,
        mat_idx=0,
    )

    frame_obj = _finalize_enrichment_mesh(
        bm_frame,
        "Enrich_Tokonoma_Scroll_Frame",
        frame_mats,
        groups["Japan_Static"],
        location=tea_pivot_bl,
        is_art_mesh=False,
    )
    art_obj = _finalize_enrichment_mesh(
        bm_art,
        "Enrich_Tokonoma_Scroll_Art",
        [m["sanctuary_art"]],
        groups["Japan_Static"],
        location=tea_pivot_bl,
        is_art_mesh=True,
        sharp_angle_deg=0.0,
    )
    return [frame_obj, art_obj]


# ---------------------------------------------------------------------------
# Piece 4: Enrich_Map_Signboard (South Torii Approach, Three.js [-0.72, 0.0, 12.85])
# ---------------------------------------------------------------------------


def _build_map_signboard(
    uv_tiles: dict[str, tuple[float, float, float, float]],
    groups: dict[str, bpy.types.Object],
    m: dict[str, bpy.types.Material],
) -> list[bpy.types.Object]:
    """Kyoto Sanctuary Illustrated Map Signboard (`1.56m W x 2.04m H`) at South Torii Plaza."""
    # Placed at Three.js [-0.72, 0.0, 12.85], rotated -10 deg toward SW Torii approach:
    # strictly clear of Torii Kasuga_R ([-2.0, 12.8]), accent boulder ([0.6, 12.6]),
    # stepping-stone loop (Z=11.48), Prop_Torii_Gate ([-4.2, 12.2]) & Vending ([3.4, 10.6]).
    pos_three = (-0.72, 0.0, 12.85)
    pos_bl = three_to_blender(pos_three)
    rot_z = math.radians(-10.0)

    bm_frame = bmesh.new()
    bm_art = bmesh.new()
    frame_mats = [m["cedar_dark"], m["hinoki"], m["kawara"], m["basalt_dark"], m["stone_mossy"], m["gold_brass"]]
    # 0=cedar_dark, 1=hinoki, 2=kawara, 3=basalt_dark, 4=stone_mossy, 5=gold_brass

    post_x = 0.62  # clear inner span ~1.14m housing the 1.12m x 1.12m illustrated map!
    post_h = 1.82

    # 1. Twin carved basalt footing pads + dark-cedar structural posts + bronze base shoes
    for side in (-1.0, 1.0):
        px = side * post_x
        _bm_add_box(bm_frame, (0.24, 0.24, 0.14), center=(px, 0.0, 0.03), mat_idx=3)
        _bm_add_box(bm_frame, (0.18, 0.18, 0.05), center=(px, 0.0, 0.12), mat_idx=4)
        _bm_add_box(bm_frame, (0.118, 0.118, 0.09), center=(px, 0.0, 0.185), mat_idx=5)
        _bm_add_box(bm_frame, (0.105, 0.105, post_h), center=(px, 0.0, 0.10 + post_h * 0.5), mat_idx=0)
        # Forward & rear angled timber eave support brackets (udegi)
        for sy in (-1.0, 1.0):
            _bm_add_box(
                bm_frame,
                (0.068, 0.26, 0.068),
                center=(px, sy * 0.14, 1.72),
                rot=(sy * math.radians(-30.0), 0.0, 0.0),
                mat_idx=0,
            )

    # 2. Horizontal cedar sill/header rails & recessed display cabinet (centered z = 1.13m)
    z_map = 1.13
    _bm_add_box(bm_frame, (1.42, 0.088, 0.088), center=(0.0, 0.0, 0.46), mat_idx=0)
    _bm_add_box(bm_frame, (1.46, 0.115, 0.095), center=(0.0, 0.0, 1.79), mat_idx=0)

    # Display cabinet outer cedar box (1.22m W x 1.22m H x 0.086m D) + inner warm Hinoki bezel
    _bm_add_box(bm_frame, (1.22, 0.082, 1.22), center=(0.0, 0.006, z_map), mat_idx=0)
    # Recessed Hinoki miter trim framing the 1.12m x 1.12m illustrated map
    for sx in (-0.575, 0.575):
        _bm_add_box(bm_frame, (0.032, 0.022, 1.18), center=(sx, -0.042, z_map), mat_idx=1)
    for sz in (z_map - 0.575, z_map + 0.575):
        _bm_add_box(bm_frame, (1.18, 0.022, 0.032), center=(0.0, -0.042, sz), mat_idx=1)
    # Brass corner reinforcement brackets on front frame
    for sx in (-0.585, 0.585):
        for sz in (z_map - 0.585, z_map + 0.585):
            _bm_add_box(bm_frame, (0.056, 0.026, 0.056), center=(sx, -0.044, sz), mat_idx=5)
    # Back (+Y_bl) vertical cedar board ribs so rear view from cabin/pond is finished
    for bx in (-0.36, 0.0, 0.36):
        _bm_add_box(bm_frame, (0.036, 0.014, 1.16), center=(bx, 0.050, z_map), mat_idx=1)

    # 3. Sweeping mini gabled kawara rain hood (1.56m W x 0.76m D, eaves 1.78m, ridge 2.04m)
    _add_curved_mini_roof(
        bm_frame,
        width_x=1.56,
        depth_y=0.76,
        eave_z=1.78,
        ridge_z=2.04,
        sori_lift=0.048,
        tile_idx=2,
        hinoki_idx=1,
        cedar_idx=0,
        gold_idx=5,
        n_ribs=5,
    )

    # 4. Crisp 1.12m x 1.12m Sanctuary Map face (front -Y_bl, right=+X, up=+Z -> upright & un-mirrored!)
    _bm_add_oriented_art_grid(
        bm_art,
        origin=Vector((0.0, -0.046, z_map)),
        right_vec=Vector((1.0, 0.0, 0.0)),
        up_vec=Vector((0.0, 0.0, 1.0)),
        width=1.12,
        height=1.12,
        uv_rect=uv_tiles["sanctuary_map"],
        nx=1,
        nz=1,
        double_faced=False,
        mat_idx=0,
    )

    frame_obj = _finalize_enrichment_mesh(
        bm_frame,
        "Enrich_Map_Signboard_Frame",
        frame_mats,
        groups["Japan_Static"],
        location=pos_bl,
        rotation=(0.0, 0.0, rot_z),
        is_art_mesh=False,
    )
    art_obj = _finalize_enrichment_mesh(
        bm_art,
        "Enrich_Map_Signboard_Art",
        [m["sanctuary_art"]],
        groups["Japan_Static"],
        location=pos_bl,
        rotation=(0.0, 0.0, rot_z),
        is_art_mesh=True,
        sharp_angle_deg=0.0,
    )

    # Watertight low-poly blocker box under Col_Japan_Blockers
    bm_col = bmesh.new()
    _bm_add_box(bm_col, (1.42, 0.42, 2.02), center=(0.0, 0.0, 1.01), mat_idx=0)
    col_obj = _finalize_enrichment_mesh(
        bm_col,
        "Col_Enrich_Map_Signboard",
        [m["collider"]],
        groups["Col_Japan_Blockers"],
        location=pos_bl,
        rotation=(0.0, 0.0, rot_z),
        sharp_angle_deg=0.0,
        is_collider=True,
    )
    return [frame_obj, art_obj, col_obj]


# ---------------------------------------------------------------------------
# Piece 5: Enrich_Shrine_Nobori (Twin Vermilion Banners flanking Inari stairs)
# ---------------------------------------------------------------------------


def _build_shrine_nobori(
    uv_tiles: dict[str, tuple[float, float, float, float]],
    groups: dict[str, bpy.types.Object],
    m: dict[str, bpy.types.Material],
) -> list[bpy.types.Object]:
    """Twin 2.55m dark-bamboo L-frame festival flagpoles & vermilion Nobori banners at Inari steps."""
    # Exact Three.js positions: Left [9.8, 0.0, -7.2] (`稻荷大社`), Right [14.6, 0.0, -7.2] (`嵐山秘境`).
    # Strictly clear of Senbon Torii kasagi eaves (X=10.36..14.04), cheek walls, terrace & boulders!
    bm_frame = bmesh.new()
    bm_art = bmesh.new()
    frame_mats = [m["cedar_dark"], m["bamboo_dry"], m["stone_mossy"], m["basalt_dark"], m["gold_brass"]]
    # 0=cedar_dark, 1=bamboo_dry, 2=stone_mossy, 3=basalt_dark, 4=gold_brass

    banner_w = 0.56
    banner_h = 1.54
    pole_h = 2.55
    arm_z = 2.41
    arm_len = banner_w + 0.08  # 0.64m horizontal bamboo top cross-arm

    nobori_specs = (
        # (three_pos, arm_dir_x, yaw_deg, tile_key, phase)
        ((9.8, 0.0, -7.2), -1.0, +7.0, "nobori_inari", 0.3),       # Left: arm extends -X outward
        ((14.6, 0.0, -7.2), +1.0, -7.0, "nobori_arashiyama", 2.1),  # Right: arm extends +X outward
    )

    col_objs: list[bpy.types.Object] = []
    for idx, (pos_t, arm_dir, yaw_deg, tile_key, phase) in enumerate(nobori_specs):
        base_bl = three_to_blender(pos_t)
        yaw = math.radians(yaw_deg)
        rot_m = Matrix.Rotation(yaw, 3, "Z")

        def _w(lx: float, ly: float, lz: float) -> Vector:
            return base_bl + (rot_m @ Vector((lx, ly, lz)))

        # 1. Carved stepped granite pedestal base + dark-basalt pole socket collar
        _bm_add_box(bm_frame, (0.36, 0.36, 0.14), center=_w(0.0, 0.0, 0.04), rot=(0.0, 0.0, yaw), mat_idx=3)
        _bm_add_box(bm_frame, (0.28, 0.28, 0.18), center=_w(0.0, 0.0, 0.18), rot=(0.0, 0.0, yaw), mat_idx=2)
        _bm_add_cylinder(bm_frame, 0.048, 0.040, 0.10, segments=8, center=_w(0.0, 0.0, 0.30), mat_idx=3)

        # 2. Tall slender dark-bamboo vertical flagpole (2.55m) + subtle node rings + brass finial
        _bm_add_cylinder(bm_frame, 0.028, 0.019, pole_h - 0.18, segments=8, center=_w(0.0, 0.0, 0.18 + (pole_h - 0.18) * 0.5), mat_idx=0)
        for nz in (0.72, 1.24, 1.76, 2.26):
            r_n = 0.028 - (0.009 * (nz / pole_h))
            _bm_add_cylinder(bm_frame, r_n * 1.16, r_n * 1.16, 0.018, segments=8, center=_w(0.0, 0.0, nz), mat_idx=1)
        # Brass pole finial cap & ball
        _bm_add_cylinder(bm_frame, 0.022, 0.016, 0.048, segments=8, center=_w(0.0, 0.0, pole_h + 0.022), mat_idx=4)
        _bm_add_cylinder(bm_frame, 0.024, 0.004, 0.036, segments=8, center=_w(0.0, 0.0, pole_h + 0.060), mat_idx=4)

        # 3. Horizontal L-frame top bamboo arm extending outward (`arm_dir`) + dark binding collar
        arm_cx = arm_dir * (arm_len * 0.5)
        _bm_add_cylinder(
            bm_frame,
            0.015,
            0.012,
            arm_len,
            segments=6,
            center=_w(arm_cx, 0.0, arm_z),
            rot=(0.0, math.pi * 0.5, yaw),
            mat_idx=1,
        )
        _bm_add_box(bm_frame, (0.068, 0.056, 0.064), center=_w(0.0, 0.0, arm_z), rot=(0.0, 0.0, yaw), mat_idx=0)
        _bm_add_cylinder(
            bm_frame,
            0.015,
            0.015,
            0.022,
            segments=6,
            center=_w(arm_dir * (arm_len + 0.006), 0.0, arm_z),
            rot=(0.0, math.pi * 0.5, yaw),
            mat_idx=4,
        )

        # 4. Small woven tie loops (chichi) attaching banner to top arm & vertical pole
        u0, v0, u1, v1 = uv_tiles[tile_key]
        # Pure crimson vermilion patch inside banner margin for tabs & edge caps
        vermilion_uv_rect = (
            u0 + (u1 - u0) * 0.06,
            v0 + (v1 - v0) * 0.06,
            u0 + (u1 - u0) * 0.14,
            v0 + (v1 - v0) * 0.14,
        )
        edge_uv = (u0 + (u1 - u0) * 0.08, v0 + (v1 - v0) * 0.08)

        right_world = (rot_m @ Vector((1.0, 0.0, 0.0))).normalized()
        up_world = Vector((0.0, 0.0, 1.0))

        # Banner center sits cleanly outward from pole (`x_local = arm_dir * (0.042 + banner_w * 0.5)`)
        banner_x_local = arm_dir * (0.042 + banner_w * 0.5)
        banner_z_center = arm_z - 0.026 - banner_h * 0.5  # z in [0.844, 2.384]

        def _nobori_billow(su: float, sv: float, _ad: float = arm_dir, _ph: float = phase) -> float:
            # Edge next to vertical pole (`pole_dist = 0`) is pinned; outer free edge & bottom flutter gracefully!
            pole_dist = su if _ad > 0.0 else (1.0 - su)
            drop = 1.0 - sv
            flex = (pole_dist ** 1.15) * (0.35 + 0.65 * (drop ** 0.9))
            return 0.058 * flex * math.sin(drop * math.pi * 1.35 + _ph) + 0.018 * flex

        _bm_add_oriented_art_grid(
            bm_art,
            origin=_w(banner_x_local, 0.0, banner_z_center),
            right_vec=right_world,
            up_vec=up_world,
            width=banner_w,
            height=banner_h,
            uv_rect=uv_tiles[tile_key],
            nx=3,
            nz=5,
            thickness=0.008,
            double_faced=True,
            cap_edges=True,
            disp_fn=_nobori_billow,
            edge_uv_pt=edge_uv,
            mat_idx=0,
        )

        # 3 top cloth loops along horizontal L-arm
        for f_top in (0.18, 0.50, 0.82):
            tx_l = arm_dir * (0.042 + banner_w * f_top)
            _bm_add_oriented_art_grid(
                bm_art,
                origin=_w(tx_l, 0.0, arm_z - 0.004),
                right_vec=right_world,
                up_vec=up_world,
                width=0.030,
                height=0.046,
                uv_rect=vermilion_uv_rect,
                nx=1,
                nz=1,
                thickness=0.032,
                double_faced=True,
                cap_edges=True,
                edge_uv_pt=edge_uv,
                mat_idx=0,
            )
        # 4 side cloth loops along vertical flagpole
        for f_side in (0.14, 0.38, 0.62, 0.86):
            tz_l = (arm_z - 0.026 - banner_h) + banner_h * f_side
            _bm_add_oriented_art_grid(
                bm_art,
                origin=_w(arm_dir * 0.022, 0.0, tz_l),
                right_vec=right_world,
                up_vec=up_world,
                width=0.048,
                height=0.028,
                uv_rect=vermilion_uv_rect,
                nx=1,
                nz=1,
                thickness=0.048,
                double_faced=True,
                cap_edges=True,
                edge_uv_pt=edge_uv,
                mat_idx=0,
            )

        # Compact granite plinth blocker per pole
        bm_col = bmesh.new()
        _bm_add_box(bm_col, (0.38, 0.38, 2.50), center=(0.0, 0.0, 1.25), mat_idx=0)
        col_objs.append(
            _finalize_enrichment_mesh(
                bm_col,
                f"Col_Enrich_Shrine_Nobori_{idx}",
                [m["collider"]],
                groups["Col_Japan_Blockers"],
                location=base_bl,
                rotation=(0.0, 0.0, yaw),
                sharp_angle_deg=0.0,
                is_collider=True,
            )
        )

    frame_obj = _finalize_enrichment_mesh(
        bm_frame,
        "Enrich_Shrine_Nobori_Frame",
        frame_mats,
        groups["Japan_Static"],
        is_art_mesh=False,
    )
    art_obj = _finalize_enrichment_mesh(
        bm_art,
        "Enrich_Shrine_Nobori_Art",
        [m["sanctuary_art"]],
        groups["Japan_Static"],
        is_art_mesh=True,
        sharp_angle_deg=0.0,
    )
    return [frame_obj, art_obj, *col_objs]


# ---------------------------------------------------------------------------
# Piece 6: Enrich_Onsen_Noren (Onsen Bamboo Entry Portal, SE approach)
# ---------------------------------------------------------------------------


def _build_onsen_noren(
    uv_tiles: dict[str, tuple[float, float, float, float]],
    groups: dict[str, bpy.types.Object],
    m: dict[str, bpy.types.Material],
) -> list[bpy.types.Object]:
    """Traditional cedar & lashed-bamboo Onsen entry arch (`1.94m W x 2.28m H`) + `ゆ` Noren."""
    # Placed at Three.js [-8.85, 0.0, -9.75], rotated +56 deg facing SE bamboo/cabin path:
    # strictly clear of Onsen Hinoki deck (>=0.26m), volcanic boulders (>=0.95m),
    # Path_Yukimi_07 lantern (>=1.65m), and cabin cutout (>=2.0m), while framing the
    # steaming turquoise Rotenburo, Yuzu fruits, and Takegaki fence directly behind the arch!
    pos_three = (-8.85, 0.0, -9.75)
    pos_bl = three_to_blender(pos_three)
    rot_z = math.radians(56.0)

    bm_frame = bmesh.new()
    bm_art = bmesh.new()
    frame_mats = [
        m["cedar_dark"],    # 0
        m["hinoki"],        # 1
        m["kawara"],        # 2
        m["basalt_dark"],   # 3
        m["bamboo_green"],  # 4
        m["bamboo_dry"],    # 5
        m["gold_brass"],    # 6
    ]

    post_x = 0.82  # clear walk span 1.50m, overall arch roof 1.96m W x 2.28m H
    post_h = 1.98

    # 1. Twin dark-cedar gateway posts on basalt pads + paired fresh green bamboo decorative poles
    for side in (-1.0, 1.0):
        px = side * post_x
        # Grounded basalt stone base pad
        _bm_add_box(bm_frame, (0.24, 0.24, 0.14), center=(px, 0.0, 0.03), mat_idx=3)
        _bm_add_box(bm_frame, (0.128, 0.128, 0.09), center=(px, 0.0, 0.145), mat_idx=6)
        # Main dark-cedar gateway post
        _bm_add_box(bm_frame, (0.115, 0.115, post_h), center=(px, 0.0, 0.10 + post_h * 0.5), mat_idx=0)
        # Twin decorative fresh green Moso bamboo accent stalks lashed beside outer/inner cheek
        for by in (-0.068, 0.068):
            _bm_add_cylinder(
                bm_frame,
                0.034,
                0.030,
                post_h - 0.08,
                segments=6,
                center=(px - side * 0.072, by, 0.10 + (post_h - 0.08) * 0.5),
                mat_idx=4,
            )
        # Black shuro-nawa palm-rope lashing collars tying bamboo stalks to cedar post
        for lz in (0.45, 1.15, 1.78):
            _bm_add_box(bm_frame, (0.18, 0.165, 0.044), center=(px - side * 0.035, 0.0, lz), mat_idx=0)
        # Angled knee braces supporting overhanging rain cap
        for sy in (-1.0, 1.0):
            _bm_add_box(
                bm_frame,
                (0.068, 0.24, 0.068),
                center=(px, sy * 0.13, 1.92),
                rot=(sy * math.radians(-28.0), 0.0, 0.0),
                mat_idx=0,
            )

    # 2. Horizontal cedar lintel header (nuki) + dry-bamboo Noren rod + hanging brackets
    _bm_add_box(bm_frame, (1.92, 0.115, 0.115), center=(0.0, 0.0, 1.99), mat_idx=0)
    _bm_add_box(bm_frame, (1.76, 0.085, 0.065), center=(0.0, 0.0, 2.08), mat_idx=1)

    pole_z = 1.88
    pole_r = 0.019
    pole_len = 1.60
    _bm_add_cylinder(
        bm_frame,
        pole_r,
        pole_r,
        pole_len,
        segments=8,
        center=(0.0, 0.0, pole_z),
        rot=(0.0, math.pi * 0.5, 0.0),
        mat_idx=5,
    )
    for nx in (-0.48, 0.0, 0.48):
        _bm_add_cylinder(
            bm_frame,
            pole_r * 1.16,
            pole_r * 1.16,
            0.015,
            segments=8,
            center=(nx, 0.0, pole_z),
            rot=(0.0, math.pi * 0.5, 0.0),
            mat_idx=5,
        )
    for sx in (-0.75, 0.75):
        _bm_add_box(bm_frame, (0.036, 0.044, 0.085), center=(sx, 0.0, pole_z + 0.042), mat_idx=0)

    # 3. Traditional mini curved gabled rain cap (1.96m W x 0.72m D, eaves 2.02m, ridge 2.28m)
    _add_curved_mini_roof(
        bm_frame,
        width_x=1.96,
        depth_y=0.72,
        eave_z=2.02,
        ridge_z=2.28,
        sori_lift=0.046,
        tile_idx=2,
        hinoki_idx=1,
        cedar_idx=0,
        gold_idx=6,
        n_ribs=7,
    )

    # 4. 3-panel split indigo Onsen Noren curtain (`1.44m W x 0.56m H`, `ゆ` crest + Seigaiha hem!)
    # Local front faces -Y_bl -> right=+X, up=+Z -> upright & un-mirrored on BOTH front SE & back NW!
    _add_noren_three_panels(
        bm_art,
        center_top=Vector((0.0, 0.0, pole_z - pole_r * 0.6)),
        right_vec=Vector((1.0, 0.0, 0.0)),
        up_vec=Vector((0.0, 0.0, 1.0)),
        panel_width=0.46,
        panel_height=0.56,
        split_gap=0.03,
        uv_rect=uv_tiles["noren_onsen"],
        breeze_amp=0.042,
        phase_seed=1.35,
        pole_radius=pole_r,
        mat_idx=0,
    )

    frame_obj = _finalize_enrichment_mesh(
        bm_frame,
        "Enrich_Onsen_Noren_Frame",
        frame_mats,
        groups["Japan_Static"],
        location=pos_bl,
        rotation=(0.0, 0.0, rot_z),
        is_art_mesh=False,
    )
    art_obj = _finalize_enrichment_mesh(
        bm_art,
        "Enrich_Onsen_Noren_Art",
        [m["sanctuary_art"]],
        groups["Japan_Static"],
        location=pos_bl,
        rotation=(0.0, 0.0, rot_z),
        is_art_mesh=True,
        sharp_angle_deg=0.0,
    )

    # Two slender pillar blockers ONLY (leaving central 1.44m walkthrough 100% open!)
    bm_col = bmesh.new()
    for sx in (-post_x, post_x):
        _bm_add_box(bm_col, (0.28, 0.28, 2.20), center=(sx, 0.0, 1.10), mat_idx=0)
    col_obj = _finalize_enrichment_mesh(
        bm_col,
        "Col_Enrich_Onsen_Noren",
        [m["collider"]],
        groups["Col_Japan_Blockers"],
        location=pos_bl,
        rotation=(0.0, 0.0, rot_z),
        sharp_angle_deg=0.0,
        is_collider=True,
    )
    return [frame_obj, art_obj, col_obj]


# ---------------------------------------------------------------------------
# Public Module Entrypoint
# ---------------------------------------------------------------------------


def _count_mesh_tris(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def build_japan_enrichment(
    layout: dict | None,
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material] | None = None,
) -> dict[str, Any]:
    """Build all 6 Kyoto Sanctuary architectural art enrichment pieces under `Japan_Static`.

    Loads `Sanctuary_Art_Atlas.png` once (`sRGB`, `pack()`) into `Mat_JP_Sanctuary_Art`
    (roughness=0.72, metallic=0.0, ZERO Coat/Sheen/Specular, ZERO COLOR_0).
    """
    if "Japan_Static" not in groups or groups["Japan_Static"] is None:
        raise RuntimeError("Missing canonical group `Japan_Static` for build_japan_enrichment")
    if "Col_Japan_Blockers" not in groups or groups["Col_Japan_Blockers"] is None:
        raise RuntimeError("Missing canonical group `Col_Japan_Blockers` for build_japan_enrichment")

    uv_tiles = load_sanctuary_art_uv()
    shared_mats = _resolve_shared_materials(mats)
    tea_pivot_bl = three_to_blender(_resolve_tea_pivot(layout))

    created: list[bpy.types.Object] = []
    created.extend(_build_tea_fusuma_screen(tea_pivot_bl, uv_tiles, groups, shared_mats))
    created.extend(_build_tea_noren(tea_pivot_bl, uv_tiles, groups, shared_mats))
    created.extend(_build_tokonoma_scroll(tea_pivot_bl, uv_tiles, groups, shared_mats))
    created.extend(_build_map_signboard(uv_tiles, groups, shared_mats))
    created.extend(_build_shrine_nobori(uv_tiles, groups, shared_mats))
    created.extend(_build_onsen_noren(uv_tiles, groups, shared_mats))

    tri_by_obj = {o.name: _count_mesh_tris(o) for o in created}
    total_tris = sum(tri_by_obj.values())
    print(
        f"  - Built 6 Sanctuary Art enrichment pieces ({len(created)} objects, "
        f"~{total_tris:,} tris) using shared `Mat_JP_Sanctuary_Art`."
    )
    return {
        "objects": [o.name for o in created],
        "art_material": shared_mats["sanctuary_art"].name,
        "total_tris": total_tris,
        "tris_by_object": tri_by_obj,
    }
