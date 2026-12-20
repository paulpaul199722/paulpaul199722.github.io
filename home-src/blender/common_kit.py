"""Shared Blender 5.3.0 utilities, canonical PBR material library, and contract loader.

All Wave 2 builders import `common_kit` so every collection, coordinate,
material, procedural micro-texture, and Pivot Empty conforms 100% to
`home-src/world_contract.json`.
"""
from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Iterable, Sequence

import bmesh
import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector

BLENDER_DIR = Path(__file__).resolve().parent
HOME_SRC_DIR = BLENDER_DIR.parent
CONTRACT_PATH = HOME_SRC_DIR / "world_contract.json"
GEN_TEX_DIR = BLENDER_DIR / "textures_gen"


def load_contract() -> dict:
    with CONTRACT_PATH.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js Y-up [tx, ty, tz] to Blender Z-up [tx, -tz, ty]."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def blender_to_three(pos: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender Z-up [bx, by, bz] to Three.js Y-up (bx, bz, -by)."""
    return (float(pos[0]), float(pos[2]), -float(pos[1]))


def hex_to_linear_rgba(hex_str: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_str.lstrip("#")
    r, g, b = (int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))

    def srgb_to_lin(c: float) -> float:
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (srgb_to_lin(r), srgb_to_lin(g), srgb_to_lin(b), alpha)


def get_or_create_collection(name: str, parent: bpy.types.Collection | None = None) -> bpy.types.Collection:
    col = bpy.data.collections.get(name)
    if col is None:
        col = bpy.data.collections.new(name)
        target = parent if parent is not None else bpy.context.scene.collection
        target.children.link(col)
    return col


def link_to_collection(obj: bpy.types.Object, col: bpy.types.Collection) -> bpy.types.Object:
    for existing in list(obj.users_collection):
        existing.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def create_pivot(
    name: str,
    blender_pos: Sequence[float],
    col: bpy.types.Collection,
    three_pos: Sequence[float] | None = None,
) -> bpy.types.Object:
    """Create a named Pivot Empty at exact world position with scale (1,1,1)."""
    existing = bpy.data.objects.get(name)
    if existing is not None:
        bpy.data.objects.remove(existing, do_unlink=True)
    empty = bpy.data.objects.new(name, None)
    empty.empty_display_type = "ARROWS"
    empty.empty_display_size = 0.35
    empty.location = Vector((float(blender_pos[0]), float(blender_pos[1]), float(blender_pos[2])))
    empty.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    empty.scale = Vector((1.0, 1.0, 1.0))
    empty["cp_pivot"] = True
    if three_pos is not None:
        empty["cp_three_pos"] = [float(v) for v in three_pos]
    link_to_collection(empty, col)
    return empty


def _ensure_image_from_rgba(name: str, rgba: np.ndarray, colorspace: str = "sRGB") -> bpy.types.Image:
    """Create or update a packed Blender image from a float32 (H, W, 4) array in [0..1]."""
    h, w, _ = rgba.shape
    img = bpy.data.images.get(name)
    if img is not None and (img.size[0] != w or img.size[1] != h):
        bpy.data.images.remove(img)
        img = None
    if img is None:
        img = bpy.data.images.new(name=name, width=w, height=h, alpha=True, float_buffer=False)
    img.colorspace_settings.name = colorspace
    # Blender image buffer is bottom-to-top
    flat = np.ascontiguousarray(np.flipud(rgba), dtype=np.float32).ravel()
    img.pixels.foreach_set(flat)
    img.pack()
    return img


def _make_tile_noise(size: int, seed: int, freq_x: int, freq_y: int) -> np.ndarray:
    """Deterministic tileable value noise in [0..1]."""
    rng = np.random.default_rng(seed)
    grid = rng.random((freq_y, freq_x), dtype=np.float32)
    y = np.linspace(0.0, freq_y, size, endpoint=False, dtype=np.float32)
    x = np.linspace(0.0, freq_x, size, endpoint=False, dtype=np.float32)
    yi = np.floor(y).astype(np.int32)
    xi = np.floor(x).astype(np.int32)
    yf = y - yi
    xf = x - xi
    yf = yf * yf * (3.0 - 2.0 * yf)
    xf = xf * xf * (3.0 - 2.0 * xf)
    y0 = yi % freq_y
    y1 = (yi + 1) % freq_y
    x0 = xi % freq_x
    x1 = (xi + 1) % freq_x
    c00 = grid[np.ix_(y0, x0)]
    c10 = grid[np.ix_(y0, x1)]
    c01 = grid[np.ix_(y1, x0)]
    c11 = grid[np.ix_(y1, x1)]
    top = c00 * (1.0 - xf[None, :]) + c10 * xf[None, :]
    bot = c01 * (1.0 - xf[None, :]) + c11 * xf[None, :]
    return top * (1.0 - yf[:, None]) + bot * yf[:, None]


def _height_to_normal_rgba(height: np.ndarray, strength: float = 2.0) -> np.ndarray:
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 0.5 * strength
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 0.5 * strength
    nx = -dx
    ny = dy
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    rgba = np.empty((height.shape[0], height.shape[1], 4), dtype=np.float32)
    rgba[..., 0] = nx * inv_len * 0.5 + 0.5
    rgba[..., 1] = ny * inv_len * 0.5 + 0.5
    rgba[..., 2] = nz * inv_len * 0.5 + 0.5
    rgba[..., 3] = 1.0
    return rgba


def build_water_normal_png(out_path: Path, size: int = 256) -> Path:
    """Generate a seamless tileable tangent-space water normal map."""
    h = (
        0.50 * _make_tile_noise(size, 401, 6, 6)
        + 0.30 * _make_tile_noise(size, 402, 12, 12)
        + 0.14 * _make_tile_noise(size, 403, 24, 24)
        + 0.06 * _make_tile_noise(size, 404, 48, 48)
    )
    rgba = _height_to_normal_rgba(h, strength=3.4)
    img = _ensure_image_from_rgba("Tex_Water_Normal", rgba, colorspace="Non-Color")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.filepath_raw = str(out_path)
    img.file_format = "PNG"
    img.save()
    return out_path


def _build_botanical_atlas_image(size: int = 512) -> bpy.types.Image:
    """Generate a crisp 2x2 RGBA botanical foliage alpha-card atlas with 8px edge dilation."""
    rgba = np.zeros((size, size, 4), dtype=np.float32)
    half = size // 2
    yy, xx = np.mgrid[0:half, 0:half].astype(np.float32)
    u = (xx + 0.5) / half * 2.0 - 1.0
    v = (yy + 0.5) / half * 2.0 - 1.0
    r = np.sqrt(u * u + v * v)
    ang = np.arctan2(v, u)

    def paint_quadrant(qrow: int, qcol: int, mask: np.ndarray, base_rgb: tuple[float, float, float], tip_rgb: tuple[float, float, float]):
        grad = np.clip(0.5 - 0.5 * v + 0.2 * (1.0 - r), 0.0, 1.0)
        vein = 0.06 * np.sin(ang * 14.0) * (1.0 - np.clip(r, 0.0, 1.0))
        c = np.zeros((half, half, 4), dtype=np.float32)
        for ch in range(3):
            c[..., ch] = np.clip(base_rgb[ch] * (1.0 - grad) + tip_rgb[ch] * grad + vein, 0.02, 0.98)
        c[..., 3] = np.clip(mask, 0.0, 1.0)
        rgba[qrow * half : (qrow + 1) * half, qcol * half : (qcol + 1) * half] = c

    # Q0 (TL): Japanese Black Pine needle cluster
    pine_lobe = 0.68 + 0.24 * np.cos(ang * 11.0) + 0.08 * np.sin(ang * 23.0)
    pine_mask = np.clip((pine_lobe - r) * 14.0, 0.0, 1.0)
    paint_quadrant(0, 0, pine_mask, (0.14, 0.25, 0.16), (0.26, 0.40, 0.24))

    # Q1 (TR): Deciduous Maple / Sakura leaf rosette
    maple_lobe = 0.58 + 0.28 * np.abs(np.cos(ang * 3.5)) + 0.10 * np.cos(ang * 7.0)
    maple_mask = np.clip((maple_lobe - r) * 12.0, 0.0, 1.0)
    paint_quadrant(0, 1, maple_mask, (0.26, 0.42, 0.22), (0.44, 0.58, 0.30))

    # Q2 (BL): Architectural shrub / boxwood leaf cluster
    shrub_lobe = 0.72 + 0.14 * np.sin(ang * 8.0) + 0.07 * np.cos(ang * 15.0)
    shrub_mask = np.clip((shrub_lobe - r) * 12.0, 0.0, 1.0)
    paint_quadrant(1, 0, shrub_mask, (0.19, 0.33, 0.18), (0.33, 0.49, 0.26))

    # Q3 (BR): Coastal reed / fern frond blades
    blade1 = np.exp(-((u + 0.28 * np.sin(v * 2.2)) ** 2) * 32.0) * (1.0 - np.clip(np.abs(v) - 0.1, 0.0, 1.0) * 1.1)
    blade2 = np.exp(-((u - 0.36 + 0.18 * v) ** 2) * 44.0) * (1.0 - np.clip(np.abs(v + 0.1), 0.0, 1.0) * 1.15)
    blade3 = np.exp(-((u + 0.36 - 0.18 * v) ** 2) * 44.0) * (1.0 - np.clip(np.abs(v + 0.1), 0.0, 1.0) * 1.15)
    reed_mask = np.clip((np.maximum.reduce([blade1, blade2, blade3]) - 0.18) * 6.0, 0.0, 1.0)
    paint_quadrant(1, 1, reed_mask, (0.24, 0.36, 0.20), (0.48, 0.56, 0.30))

    # 8px RGB edge dilation into transparent pixels to prevent black mip fringes
    rgb = rgba[..., :3].copy()
    alpha = rgba[..., 3]
    filled = alpha > 0.25
    for _ in range(8):
        if np.all(filled):
            break
        acc = np.zeros_like(rgb)
        cnt = np.zeros((size, size), dtype=np.float32)
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            s_mask = np.roll(filled, (dy, dx), axis=(0, 1)).astype(np.float32)
            s_rgb = np.roll(rgb, (dy, dx), axis=(0, 1))
            acc += s_rgb * s_mask[..., None]
            cnt += s_mask
        grow = (~filled) & (cnt > 0)
        rgb[grow] = acc[grow] / cnt[grow, None]
        filled = filled | grow
    rgba[..., :3] = rgb
    return _ensure_image_from_rgba("Tex_Foliage_Atlas", rgba, colorspace="sRGB")


def _build_micro_normal(name: str, seed: int, fx: int, fy: int, strength: float, size: int = 256) -> bpy.types.Image:
    h = 0.65 * _make_tile_noise(size, seed, fx, fy) + 0.35 * _make_tile_noise(size, seed + 17, fx * 2, fy * 2)
    rgba = _height_to_normal_rgba(h, strength=strength)
    return _ensure_image_from_rgba(name, rgba, colorspace="Non-Color")


def _attach_normal(mat: bpy.types.Material, img: bpy.types.Image, strength: float = 0.35) -> None:
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex.location = (-560, -240)
    nmap = nt.nodes.new("ShaderNodeNormalMap")
    nmap.inputs["Strength"].default_value = strength
    nmap.location = (-260, -240)
    nt.links.new(tex.outputs["Color"], nmap.inputs["Color"])
    nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])


def get_material(mat_id: str) -> bpy.types.Material:
    """Return canonical shared Blender 5.3 Material (zero Coat/Sheen/Specular bloat)."""
    existing = bpy.data.materials.get(mat_id)
    if existing is not None:
        return existing

    contract = load_contract()
    spec = contract["materials"].get(mat_id)
    if spec is None:
        raise KeyError(f"Unknown material ID in world_contract.json: {mat_id}")

    mat = bpy.data.materials.new(name=mat_id)
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    alpha = float(spec.get("alpha", 1.0))
    bsdf.inputs["Base Color"].default_value = hex_to_linear_rgba(spec["hex"], 1.0)
    bsdf.inputs["Roughness"].default_value = float(spec["roughness"])
    bsdf.inputs["Metallic"].default_value = float(spec["metallic"])
    bsdf.inputs["Alpha"].default_value = alpha

    if mat_id == "Mat_Basalt_Plinth":
        _attach_normal(mat, _build_micro_normal("Tex_Basalt_N", 101, 10, 10, 2.2), strength=0.40)
    elif mat_id == "Mat_Basalt_Paver":
        _attach_normal(mat, _build_micro_normal("Tex_Paver_N", 102, 16, 16, 1.8), strength=0.32)
    elif mat_id == "Mat_Travertine_Wall":
        _attach_normal(mat, _build_micro_normal("Tex_Travertine_N", 103, 6, 18, 1.3), strength=0.22)
    elif mat_id == "Mat_Cedar_Slat":
        _attach_normal(mat, _build_micro_normal("Tex_Cedar_N", 104, 24, 4, 1.6), strength=0.28)
    elif mat_id == "Mat_Oak_Deck":
        _attach_normal(mat, _build_micro_normal("Tex_Oak_N", 105, 4, 24, 1.5), strength=0.26)
    elif mat_id == "Mat_Foliage_Atlas":
        atlas = _build_botanical_atlas_image(512)
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = atlas
        tex.location = (-360, 120)
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        nt.links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
        mat.use_backface_culling = False
    elif mat_id in ("Mat_Glass_LowIron", "Mat_Water_Onsen"):
        mat.use_backface_culling = False
    elif mat_id in ("Mat_Emissive_Warm", "Mat_Emissive_Signal"):
        em = hex_to_linear_rgba(spec["hex"], 1.0)
        bsdf.inputs["Emission Color"].default_value = em
        bsdf.inputs["Emission Strength"].default_value = float(spec.get("emissiveStrength", 2.0))
    elif mat_id == "Mat_Miniature_Enamel":
        vcol = nt.nodes.new("ShaderNodeVertexColor")
        vcol.layer_name = "Color"
        vcol.location = (-320, 140)
        nt.links.new(vcol.outputs["Color"], bsdf.inputs["Base Color"])

    return mat


def ensure_uv0_box(me: bpy.types.Mesh, scale: float = 0.5) -> None:
    """Project clean box UVs onto UVMap (TEXCOORD_0) without requiring Edit Mode."""
    if not me.uv_layers:
        uv_layer = me.uv_layers.new(name="UVMap")
    else:
        uv_layer = me.uv_layers[0]
        uv_layer.name = "UVMap"
    uv_data = uv_layer.data
    verts = me.vertices
    for poly in me.polygons:
        n = poly.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for li in poly.loop_indices:
            co = verts[me.loops[li].vertex_index].co
            if az >= ax and az >= ay:
                uv_data[li].uv = (co.x * scale, co.y * scale)
            elif ax >= ay and ax >= az:
                uv_data[li].uv = (co.y * scale, co.z * scale)
            else:
                uv_data[li].uv = (co.x * scale, co.z * scale)


def bmesh_to_object(
    bm: bmesh.types.BMesh,
    name: str,
    mat_id: str,
    col: bpy.types.Collection,
    *,
    location: Sequence[float] = (0.0, 0.0, 0.0),
    uv_scale: float = 0.45,
    bevel_width: float = 0.0,
    bevel_segments: int = 2,
    auto_uv: bool = True,
    smooth: bool = False,
) -> bpy.types.Object:
    """Finalize a BMesh with manifold cleanup, optional clamped bevel, UVMap, and material."""
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bevel_width > 0.0 and len(bm.edges) > 0:
        sharp_edges = [e for e in bm.edges if e.is_manifold and e.calc_face_angle(0.0) > math.radians(32)]
        if sharp_edges:
            bmesh.ops.bevel(
                bm,
                geom=sharp_edges,
                offset=bevel_width,
                segments=bevel_segments,
                profile=0.5,
                affect="EDGES",
                clamp_overlap=True,
            )
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()

    if auto_uv:
        ensure_uv0_box(me, scale=uv_scale)
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))

    obj = bpy.data.objects.new(name, me)
    obj.location = Vector((float(location[0]), float(location[1]), float(location[2])))
    obj.data.materials.append(get_material(mat_id))
    link_to_collection(obj, col)
    return obj


def add_box(
    bm: bmesh.types.BMesh,
    size: Sequence[float],
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
) -> list[bmesh.types.BMVert]:
    """Append an oriented box of dimensions (sx, sy, sz) centered at `center`."""
    mat = (
        Matrix.Translation(Vector(center))
        @ Euler(rot_euler, "XYZ").to_matrix().to_4x4()
        @ Matrix.Diagonal(Vector((float(size[0]), float(size[1]), float(size[2]), 1.0)))
    )
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
    return res["verts"]


def add_cylinder(
    bm: bmesh.types.BMesh,
    radius1: float,
    radius2: float,
    depth: float,
    segments: int = 16,
    center: Sequence[float] = (0.0, 0.0, 0.0),
    rot_euler: Sequence[float] = (0.0, 0.0, 0.0),
    cap_ends: bool = True,
) -> list[bmesh.types.BMVert]:
    mat = Matrix.Translation(Vector(center)) @ Euler(rot_euler, "XYZ").to_matrix().to_4x4()
    res = bmesh.ops.create_cone(
        bm,
        cap_ends=cap_ends,
        cap_tris=False,
        segments=segments,
        radius1=radius1,
        radius2=radius2,
        depth=depth,
        matrix=mat,
    )
    return res["verts"]


def paint_verts_color(
    bm: bmesh.types.BMesh,
    verts: Sequence[bmesh.types.BMVert],
    hex_str: str,
    layer_name: str = "Color",
) -> None:
    """Paint all loops belonging to faces made of `verts` with linear RGBA vertex color."""
    layer = bm.loops.layers.float_color.get(layer_name) or bm.loops.layers.float_color.new(layer_name)
    rgba = hex_to_linear_rgba(hex_str, 1.0)
    vert_set = set(verts)
    for v in vert_set:
        for f in v.link_faces:
            if all(fv in vert_set for fv in f.verts):
                for loop in f.loops:
                    loop[layer] = rgba


def apply_all_transforms(objs: Iterable[bpy.types.Object]) -> None:
    """Apply scale/rotation cleanly on static meshes (never touch Pivot_* empties)."""
    for obj in objs:
        if obj.type != "MESH":
            continue
        if obj.parent is not None and obj.parent.get("cp_pivot"):
            continue
        if obj.scale != Vector((1.0, 1.0, 1.0)) or obj.rotation_euler != Euler((0.0, 0.0, 0.0)):
            mw = obj.matrix_world.copy()
            obj.data.transform(mw)
            obj.matrix_world = Matrix.Identity(4)
            obj.data.update()
