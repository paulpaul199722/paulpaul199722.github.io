"""Blender 5.3 Architectural Master Sculptor for the 8 Iconic Japanese Sanctuary Landmarks.

Public entrypoint:
    build_japan_landmarks(layout: dict | None, groups: dict[str, bpy.types.Object]) -> dict

Builds 8 museum-grade sculpted Kyoto/Arashiyama Japanese sanctuary landmarks using pure
lightweight Principled BSDF materials (ZERO KHR_materials_clearcoat / sheen / specular
extensions for locked Mobile 60fps WebGL2 performance) and exact world pivots:
  1. Prop_Torii_Gate      [-4.2, 0.0, 12.2]   — Curved Myojin Torii + Twin Kasuga Stone Lanterns
  2. Prop_Vending_Machine [ 3.4, 0.0, 10.6]   — Retro Nocturnal Jihanki (-28 deg Y) + 18 Drinks + Bin
  3. Prop_Jizo_Shrine     [-11.8, 0.0, 10.2]  — Mossy Granite Jizo Bosatsu, Red Bib, Hokora & Lantern
  4. Prop_Tea_Pavilion    [13.4, 0.0,  5.2]   — Elevated Engawa Tea Pavilion, Tatami, Chochin & Tea Set
  5. Prop_Shishi_Odoshi   [12.0, 0.0, -2.4]   — Carved Tsukubai Basin, Kakehi & Shishi_Arm_Pivot
  6. Prop_Inari_Shrine    [12.2, 0.60, -12.4] — Irimoya Shrine, Shrine_Suzu_Pivot, Kitsune & 3 Senbon Torii
  7. Prop_Ema_Board       [ 8.6, 0.60, -10.8] — Covered Cedar Ema Rack, Shimenawa, Shide & 18 Plaques
  8. Prop_Onsen_Pool      [-12.6, 0.0, -10.8] — Volcanic Rotenburo, Japan_Onsen_Water, 6 Yuzu, Fence & Deck

Coordinate convention:
    Three.js (x, y, z) [+Y up, +X right, +Z front] -> Blender (x, -z, y) [+Z up, +X right, -Y front].
    glTF export uses export_yup=True which maps identically back to Three.js.
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Callable, Sequence

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

_SCRIPT_DIR = Path(__file__).resolve().parent
_ATLAS_IMAGE_PATH = _SCRIPT_DIR / "textures" / "Japan_Detail_Atlas.png"
_ATLAS_UV_JSON_PATH = _SCRIPT_DIR / "textures" / "japan_atlas_uv.json"
_PBR_DIR = _SCRIPT_DIR / "textures" / "pbr"
_ATLAS_UV_CACHE: dict[str, tuple[float, float, float, float]] | None = None

_PBR_MATERIAL_UV_SCALE: dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Bamboo_Stalk": 0.70,
}


# ---------------------------------------------------------------------------
# Canonical World Pivots (Three.js [x, y, z])
# ---------------------------------------------------------------------------

DEFAULT_PROP_PIVOTS: dict[str, tuple[float, float, float]] = {
    "Prop_Torii_Gate": (-4.2, 0.0, 12.2),
    "Prop_Vending_Machine": (3.4, 0.0, 10.6),
    "Prop_Jizo_Shrine": (-11.8, 0.0, 10.2),
    "Prop_Tea_Pavilion": (13.4, 0.0, 5.2),
    "Prop_Shishi_Odoshi": (12.0, 0.0, -2.4),
    "Prop_Inari_Shrine": (12.2, 0.60, -12.4),
    "Prop_Ema_Board": (8.6, 0.60, -10.8),
    "Prop_Onsen_Pool": (-12.6, 0.0, -10.8),
}

CANONICAL_GROUPS: tuple[str, ...] = (
    "Japan_Static",
    "Japan_Foliage",
    "Japan_Emissive",
    "Japan_Water",
    "Japan_Dynamic",
    "Col_Japan_Floors",
    "Col_Japan_Blockers",
)


# ---------------------------------------------------------------------------
# Coordinate & Color Helpers
# ---------------------------------------------------------------------------


def three_to_blender(pos: Sequence[float]) -> Vector:
    """Convert Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def blender_to_three(vec: Sequence[float]) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(vec[0]), float(vec[2]), -float(vec[1]))


def rot_z_for_three_dir(dx: float, dz: float) -> float:
    """Blender Z rotation so a default -Y-facing mesh (+Z Three.js) faces (dx, dz)."""
    return math.atan2(float(dx), float(dz))


def srgb_to_linear(c: float) -> float:
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    r = srgb_to_linear(int(h[0:2], 16) / 255.0)
    g = srgb_to_linear(int(h[2:4], 16) / 255.0)
    b = srgb_to_linear(int(h[4:6], 16) / 255.0)
    return (r, g, b, alpha)


def _resolve_pivot(layout: dict | None, prop_name: str) -> tuple[float, float, float]:
    """Resolve exact Three.js [x, y, z] pivot from optional layout dict, else canonical default."""
    if isinstance(layout, dict):
        props_sec = layout.get("props")
        if isinstance(props_sec, dict) and prop_name in props_sec:
            entry = props_sec[prop_name]
            if isinstance(entry, dict) and "pivot" in entry:
                p = entry["pivot"]
                return (float(p[0]), float(p[1]), float(p[2]))
            if isinstance(entry, (list, tuple)) and len(entry) >= 3:
                return (float(entry[0]), float(entry[1]), float(entry[2]))
        elif isinstance(props_sec, list):
            for item in props_sec:
                if isinstance(item, dict) and item.get("name") == prop_name:
                    p = item.get("pivot") or item.get("position")
                    if p and len(p) >= 3:
                        return (float(p[0]), float(p[1]), float(p[2]))
    return DEFAULT_PROP_PIVOTS[prop_name]


# ---------------------------------------------------------------------------
# Lightweight Shared Principled BSDF Material Palette (Zero Clearcoat/Sheen/Spec)
# ---------------------------------------------------------------------------


def _ensure_mat_nodes(mat: bpy.types.Material) -> bpy.types.NodeTree:
    if mat.node_tree is None:
        mat.use_nodes = True
    return mat.node_tree


def _make_clean_pbr(
    name: str,
    hex_color: str,
    *,
    roughness: float = 0.65,
    metallic: float = 0.0,
    alpha: float = 1.0,
    emission_hex: str | None = None,
    emission_strength: float = 0.0,
    multiply_vcol: bool = False,
    backface_culling: bool = True,
) -> bpy.types.Material:
    """Create or reuse a strictly lightweight Principled BSDF material.

    NEVER touches Coat Weight, Sheen Weight, Specular IOR Level, or Specular Tint so
    Blender 5.3 glTF 2.0 export produces pure MeshStandardMaterial with zero
    KHR_materials_clearcoat / sheen / specular extensions.
    """
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = backface_culling and alpha >= 0.999
    nt = _ensure_mat_nodes(mat)
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    base_rgba = hex_to_linear_rgba(hex_color, 1.0)
    if multiply_vcol:
        vc = nt.nodes.new("ShaderNodeVertexColor")
        vc.layer_name = "Color"
        vc.location = (-440, 220)
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        mix.inputs["A"].default_value = base_rgba
        mix.location = (-220, 220)
        nt.links.new(vc.outputs["Color"], mix.inputs["B"])
        nt.links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    else:
        bsdf.inputs["Base Color"].default_value = base_rgba

    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = float(metallic)
    if alpha < 0.999:
        bsdf.inputs["Alpha"].default_value = float(alpha)
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"

    if emission_hex is not None and emission_strength > 0.0:
        bsdf.inputs["Emission Color"].default_value = hex_to_linear_rgba(emission_hex, 1.0)
        bsdf.inputs["Emission Strength"].default_value = float(emission_strength)

    return mat


def _load_japan_atlas_uv() -> dict[str, tuple[float, float, float, float]]:
    """Load exact inset Blender UV0 coordinates [uMin, vMin, uMax, vMax] from japan_atlas_uv.json."""
    global _ATLAS_UV_CACHE
    if _ATLAS_UV_CACHE is not None:
        return _ATLAS_UV_CACHE
    data = json.loads(_ATLAS_UV_JSON_PATH.read_text(encoding="utf-8"))
    tiles: dict[str, tuple[float, float, float, float]] = {}
    for name, entry in data["tiles"].items():
        uv = entry["uv"]
        tiles[name] = (float(uv[0]), float(uv[1]), float(uv[2]), float(uv[3]))
    _ATLAS_UV_CACHE = tiles
    return tiles


def _load_japan_atlas_image() -> bpy.types.Image:
    """Load Japan_Detail_Atlas.png once in sRGB color space and pack cleanly."""
    img = bpy.data.images.get("Japan_Detail_Atlas.png") or bpy.data.images.get("Japan_Detail_Atlas")
    if img is None:
        if not _ATLAS_IMAGE_PATH.exists():
            raise FileNotFoundError(f"Missing Japanese detail atlas texture: {_ATLAS_IMAGE_PATH}")
        img = bpy.data.images.load(str(_ATLAS_IMAGE_PATH), check_existing=True)
    img.name = "Japan_Detail_Atlas.png"
    img.colorspace_settings.name = "sRGB"
    if img.packed_file is None:
        try:
            img.pack()
        except Exception:
            pass
    return img


def _make_atlas_pbr(
    name: str,
    atlas_img: bpy.types.Image,
    *,
    roughness: float,
    metallic: float = 0.0,
    emission_strength: float = 0.0,
) -> bpy.types.Material:
    """Create a strictly lightweight Principled BSDF atlas material (ZERO Coat/Sheen/Specular/VCol)."""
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

    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = atlas_img
    tex.extension = "EXTEND"
    tex.interpolation = "Linear"
    tex.location = (-360, 220)

    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = float(metallic)

    if emission_strength > 0.0:
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = float(emission_strength)

    return mat


def _load_pbr_albedo_image(filename: str) -> bpy.types.Image:
    """Load one seamless 512x512 Nano Banana PBR albedo image once in sRGB and pack cleanly."""
    stem = Path(filename).stem
    img = bpy.data.images.get(filename) or bpy.data.images.get(stem)
    if img is None:
        img_path = _PBR_DIR / filename
        if not img_path.exists():
            raise FileNotFoundError(f"Missing seamless Japanese PBR albedo texture: {img_path}")
        img = bpy.data.images.load(str(img_path), check_existing=True)
    img.name = filename
    img.colorspace_settings.name = "sRGB"
    if img.packed_file is None:
        try:
            img.pack()
        except Exception:
            pass
    return img


def _make_textured_pbr(
    name: str,
    image_filename: str,
    *,
    roughness: float,
    metallic: float = 0.0,
    tint_hex: str | None = None,
) -> bpy.types.Material:
    """Create/reuse a lightweight Principled BSDF material backed by a seamless PBR albedo texture.

    Strictly ZERO Coat/Sheen/Specular extensions and ZERO Vertex Color multiply links so
    all textured Japan_Static PBR materials compile into 1 shared WebGL2 shader program!
    Optional `tint_hex` multiplies via RGBA Mix (exported by Blender 5.3 as `baseColorFactor`
    sharing the exact same embedded image!).
    """
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    img = _load_pbr_albedo_image(image_filename)
    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = True
    nt = _ensure_mat_nodes(mat)
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex.extension = "REPEAT"
    tex.interpolation = "Linear"
    tex.location = (-520, 220)

    if tint_hex is not None:
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        mix.inputs["B"].default_value = hex_to_linear_rgba(tint_hex, 1.0)
        mix.location = (-240, 220)
        nt.links.new(tex.outputs["Color"], mix.inputs["A"])
        nt.links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    else:
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])

    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = float(metallic)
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


def get_or_create_japan_pbr_materials() -> dict[str, bpy.types.Material]:
    """Create or reuse the 6 seamless Nano Banana PBR materials (+2 dark-tinted shared-image variants)."""
    return {
        "moss_ground": _make_textured_pbr(
            "Mat_JP_Moss_Ground",
            "Japan_Moss_Albedo.png",
            roughness=0.90,
            metallic=0.0,
        ),
        "granite_stone": _make_textured_pbr(
            "Mat_JP_Granite_Stone",
            "Japan_Granite_Albedo.png",
            roughness=0.78,
            metallic=0.02,
        ),
        "granite_dark": _make_textured_pbr(
            "Mat_JP_Granite_Dark",
            "Japan_Granite_Albedo.png",
            roughness=0.78,
            metallic=0.02,
            tint_hex="#565c62",
        ),
        "vermilion_lacquer": _make_textured_pbr(
            "Mat_JP_Vermilion_Lacquer",
            "Japan_Lacquer_Albedo.png",
            roughness=0.40,
            metallic=0.04,
        ),
        "cedar_timber": _make_textured_pbr(
            "Mat_JP_Cedar_Timber",
            "Japan_Cedar_Albedo.png",
            roughness=0.66,
            metallic=0.0,
        ),
        "cedar_dark_tex": _make_textured_pbr(
            "Mat_JP_Cedar_Dark_Tex",
            "Japan_Cedar_Albedo.png",
            roughness=0.66,
            metallic=0.0,
            tint_hex="#524236",
        ),
        "kawara_roof": _make_textured_pbr(
            "Mat_JP_Kawara_Roof",
            "Japan_Kawara_Albedo.png",
            roughness=0.36,
            metallic=0.14,
        ),
        "bamboo_stalk": _make_textured_pbr(
            "Mat_JP_Bamboo_Stalk",
            "Japan_Bamboo_Albedo.png",
            roughness=0.48,
            metallic=0.0,
        ),
    }


def _build_japan_materials() -> dict[str, bpy.types.Material]:
    """Create/reuse the concise shared Japanese Sanctuary material palette."""
    atlas_img = _load_japan_atlas_image()
    pbr = get_or_create_japan_pbr_materials()
    return {
        "moss_ground": pbr["moss_ground"],
        "vermilion": pbr["vermilion_lacquer"],
        "cedar_dark": pbr["cedar_dark_tex"],
        "hinoki": pbr["cedar_timber"],
        "kawara": pbr["kawara_roof"],
        "stone_mossy": pbr["granite_stone"],
        "basalt_dark": pbr["granite_dark"],
        "bamboo_green": pbr["bamboo_stalk"],
        "bamboo_dry": pbr["bamboo_stalk"],
        "tatami": _make_clean_pbr("Mat_JP_Tatami", "#a9a26e", roughness=0.88),
        "gold_brass": _make_clean_pbr("Mat_JP_Gold_Brass", "#cfa24a", roughness=0.32, metallic=0.82),
        "cloth_red": _make_clean_pbr("Mat_JP_Cloth_Red", "#a82422", roughness=0.90),
        "vending_body": _make_clean_pbr(
            "Mat_JP_Vending_Body",
            "#e6dfd2",
            roughness=0.34,
            metallic=0.15,
            multiply_vcol=True,
        ),
        "glass_vending": _make_clean_pbr(
            "Mat_JP_Glass_Vending",
            "#d2ebf0",
            roughness=0.08,
            metallic=0.0,
            alpha=0.14,
            multiply_vcol=True,
            backface_culling=False,
        ),
        "em_lantern": _make_clean_pbr(
            "Mat_JP_Emissive_Lantern",
            "#ffb65c",
            roughness=0.35,
            emission_hex="#ffb65c",
            emission_strength=5.5,
        ),
        "em_onsen": _make_clean_pbr(
            "Mat_JP_Emissive_Onsen",
            "#66d9cc",
            roughness=0.30,
            emission_hex="#66d9cc",
            emission_strength=4.2,
        ),
        "detail_atlas": _make_atlas_pbr(
            "Mat_JP_Detail_Atlas",
            atlas_img,
            roughness=0.72,
            metallic=0.0,
        ),
        "detail_emissive": _make_atlas_pbr(
            "Mat_JP_Detail_Emissive",
            atlas_img,
            roughness=0.28,
            metallic=0.0,
            emission_strength=2.4,
        ),
    }


_VCOL_MAT_NAMES = frozenset({"Mat_JP_Vending_Body"})


# ---------------------------------------------------------------------------
# Scene Linking, UV & High-Craft BMesh Primitives
# ---------------------------------------------------------------------------


def _link_object(obj: bpy.types.Object, parent: bpy.types.Object | None) -> bpy.types.Object:
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def _create_empty(
    name: str,
    loc_blender: Vector | tuple[float, float, float],
    parent: bpy.types.Object | None,
    *,
    rot_euler: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    empty = bpy.data.objects.new(name, None)
    empty.empty_display_type = "PLAIN_AXES"
    empty.empty_display_size = 0.20
    empty.location = Vector(loc_blender)
    empty.rotation_euler = Euler(rot_euler, "XYZ")
    return _link_object(empty, parent)


def _apply_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    uv_layer = mesh.uv_layers.get("UVMap") or mesh.uv_layers.new(name="UVMap")
    uv_data = uv_layer.data
    verts = mesh.vertices
    for poly in mesh.polygons:
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for loop_idx in poly.loop_indices:
            v = verts[mesh.loops[loop_idx].vertex_index].co
            if nz >= nx and nz >= ny:
                uv_data[loop_idx].uv = (v.x * scale, v.y * scale)
            elif nx >= ny:
                uv_data[loop_idx].uv = (v.y * scale, v.z * scale)
            else:
                uv_data[loop_idx].uv = (v.x * scale, v.z * scale)


def _ensure_uv_layer(bm: bmesh.types.BMesh):
    layer = bm.loops.layers.uv.get("UVMap")
    if layer is None:
        layer = bm.loops.layers.uv.new("UVMap")
    return layer


def _ensure_explicit_uv_tag(bm: bmesh.types.BMesh):
    layer = bm.faces.layers.int.get("_explicit_uv")
    if layer is None:
        layer = bm.faces.layers.int.new("_explicit_uv")
    return layer


def _bm_apply_box_uv_untagged(
    bm: bmesh.types.BMesh,
    scale: float = 1.0,
    materials: Sequence[bpy.types.Material] | None = None,
) -> None:
    """Apply world-scale box UV projection ONLY to BMesh faces without explicit atlas/roof UVs."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    mat_scales: list[float] = []
    if materials is not None:
        for m in materials:
            mname = m.name if m is not None else ""
            mat_scales.append(_PBR_MATERIAL_UV_SCALE.get(mname, scale))
    for f in bm.faces:
        if tag_layer is not None and f[tag_layer] == 1:
            continue
        f_scale = mat_scales[f.material_index] if (materials is not None and 0 <= f.material_index < len(mat_scales)) else scale
        nx, ny, nz = abs(f.normal.x), abs(f.normal.y), abs(f.normal.z)
        for loop in f.loops:
            co = loop.vert.co
            if nz >= nx and nz >= ny:
                loop[uv_layer].uv = (co.x * f_scale, co.y * f_scale)
            elif nx >= ny:
                loop[uv_layer].uv = (co.y * f_scale, co.z * f_scale)
            else:
                loop[uv_layer].uv = (co.x * f_scale, co.z * f_scale)


def _bm_tag_bamboo_stalk_uv(
    bm: bmesh.types.BMesh,
    faces: Sequence[bmesh.types.BMFace],
    *,
    axis: str = "Z",
    center_xy: tuple[float, float] = (0.0, 0.0),
    col_index: int = 2,
    v_scale: float = 0.65,
) -> None:
    """Map individual cylindrical bamboo stalks onto ONE clean culm column of Japan_Bamboo_Albedo."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_uv_tag(bm)
    col = col_index % 14
    u_base = (col + 0.12) / 14.0
    u_span = 0.76 / 14.0
    c0, c1 = center_xy
    for f in faces:
        if not f.is_valid:
            continue
        f[tag_layer] = 1
        for loop in f.loops:
            co = loop.vert.co
            if axis == "Z":
                ang = math.atan2(co.y - c1, co.x - c0)
                v = co.z * v_scale
            elif axis == "Y":
                ang = math.atan2(co.z - c1, co.x - c0)
                v = co.y * v_scale
            else:
                ang = math.atan2(co.z - c1, co.y - c0)
                v = co.x * v_scale
            # Triangle-wave u wrap around cylinder [0..1..0] so zero seam jump inside the single bamboo stalk!
            t = abs(((ang / math.pi) + 1.0) % 2.0 - 1.0)
            loop[uv_layer].uv = (u_base + t * u_span, v)


def _bm_add_uv_quad(
    bm: bmesh.types.BMesh,
    corners_ccw: Sequence[tuple[float, float, float]],
    uv_rect: tuple[float, float, float, float],
    *,
    mat_idx: int = 0,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bmesh.types.BMFace:
    """Add a single explicit-UV quad with corners ordered (BL, BR, TR, TL) in CCW winding."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_uv_tag(bm)
    u0, v0, u1, v1 = uv_rect
    xf = _xf_matrix(center, rot)
    verts = [bm.verts.new(xf @ Vector(c)) for c in corners_ccw]
    face = bm.faces.new(verts)
    face.material_index = mat_idx
    face[tag_layer] = 1
    uvs = ((u0, v0), (u1, v0), (u1, v1), (u0, v1))
    for loop, uv in zip(face.loops, uvs):
        loop[uv_layer].uv = uv
    return face


def _bm_add_uv_box(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    uv_rect: tuple[float, float, float, float],
    *,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Add a closed box whose faces are all explicitly mapped into `uv_rect`."""
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_uv_tag(bm)
    u0, v0, u1, v1 = uv_rect
    hx, hy, hz = size[0] * 0.5, size[1] * 0.5, size[2] * 0.5
    xf = _xf_matrix(center, rot)
    # 8 corners transformed to world/local space
    pts = [
        xf @ Vector((-hx, -hy, -hz)),  # 0: front-left-bottom
        xf @ Vector((hx, -hy, -hz)),   # 1: front-right-bottom
        xf @ Vector((hx, -hy, hz)),    # 2: front-right-top
        xf @ Vector((-hx, -hy, hz)),   # 3: front-left-top
        xf @ Vector((-hx, hy, -hz)),   # 4: back-left-bottom
        xf @ Vector((hx, hy, -hz)),    # 5: back-right-bottom
        xf @ Vector((hx, hy, hz)),     # 6: back-right-top
        xf @ Vector((-hx, hy, hz)),    # 7: back-left-top
    ]
    vs = [bm.verts.new(p) for p in pts]
    # Outward CCW quad faces: (BL, BR, TR, TL)
    quad_defs = (
        (0, 1, 2, 3),  # -Y front
        (5, 4, 7, 6),  # +Y back
        (4, 0, 3, 7),  # -X left
        (1, 5, 6, 2),  # +X right
        (3, 2, 6, 7),  # +Z top
        (4, 5, 1, 0),  # -Z bottom
    )
    uvs = ((u0, v0), (u1, v0), (u1, v1), (u0, v1))
    faces: list[bmesh.types.BMFace] = []
    for q in quad_defs:
        f = bm.faces.new([vs[i] for i in q])
        f.material_index = mat_idx
        f[tag_layer] = 1
        for loop, uv in zip(f.loops, uvs):
            loop[uv_layer].uv = uv
        faces.append(f)
    return faces


def _bm_add_beveled_plaque_panel(
    bm: bmesh.types.BMesh,
    width: float,
    height: float,
    thickness: float,
    uv_rect: tuple[float, float, float, float],
    *,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    bevel_xy: float = 0.012,
    mat_idx: int = 0,
    double_sided: bool = False,
) -> list[bmesh.types.BMFace]:
    """Create a crisp slightly-proud beveled black-lacquer plaque panel with upright un-mirrored UVs.

    Front (-Y) maps (-X -> uMin, +X -> uMax, -Z -> vMin, +Z -> vMax).
    When `double_sided=True`, back (+Y) maps (+X -> uMin, -X -> uMax, -Z -> vMin, +Z -> vMax)
    so calligraphy reads cleanly upright and un-mirrored from either side!
    """
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_uv_tag(bm)
    u0, v0, u1, v1 = uv_rect
    # Pure black-lacquer outer corner inside the plaque tile for chamfer bevel faces
    du = (u1 - u0) * 0.012
    dv = (v1 - v0) * 0.012
    bevel_uv = (u0 + 0.002 * (u1 - u0), v0 + 0.002 * (v1 - v0), u0 + du, v0 + dv)

    hw, hh = width * 0.5, height * 0.5
    bw, bh = hw + bevel_xy, hh + bevel_xy
    hy = thickness * 0.5
    xf = _xf_matrix(center, rot)
    faces: list[bmesh.types.BMFace] = []
    uvs_rect = ((u0, v0), (u1, v0), (u1, v1), (u0, v1))
    uvs_bev = (
        (bevel_uv[0], bevel_uv[1]),
        (bevel_uv[2], bevel_uv[1]),
        (bevel_uv[2], bevel_uv[3]),
        (bevel_uv[0], bevel_uv[3]),
    )

    def _add_proud_side(sign_y: float) -> None:
        # sign_y = -1 for front (-Y normal), +1 for back (+Y normal)
        y_face = sign_y * hy
        y_base = sign_y * (hy - bevel_xy * 0.85) if double_sided else hy
        if sign_y < 0.0:
            # Viewing from -Y: -X is LEFT (u0), +X is RIGHT (u1)
            inner_pts = [(-hw, y_face, -hh), (hw, y_face, -hh), (hw, y_face, hh), (-hw, y_face, hh)]
            outer_pts = [(-bw, y_base, -bh), (bw, y_base, -bh), (bw, y_base, bh), (-bw, y_base, bh)]
        else:
            # Viewing from +Y: +X is LEFT (u0), -X is RIGHT (u1)
            inner_pts = [(hw, y_face, -hh), (-hw, y_face, -hh), (-hw, y_face, hh), (hw, y_face, hh)]
            outer_pts = [(bw, y_base, -bh), (-bw, y_base, -bh), (-bw, y_base, bh), (bw, y_base, bh)]

        vi = [bm.verts.new(xf @ Vector(p)) for p in inner_pts]
        vo = [bm.verts.new(xf @ Vector(p)) for p in outer_pts]

        f_main = bm.faces.new(vi)
        f_main.material_index = mat_idx
        f_main[tag_layer] = 1
        for loop, uv in zip(f_main.loops, uvs_rect):
            loop[uv_layer].uv = uv
        faces.append(f_main)

        # 4 beveled chamfer sides connecting outer ring to proud face (outward CCW)
        for k in range(4):
            kn = (k + 1) % 4
            fb = bm.faces.new((vo[k], vo[kn], vi[kn], vi[k]))
            fb.material_index = mat_idx
            fb[tag_layer] = 1
            for loop, uv in zip(fb.loops, uvs_bev):
                loop[uv_layer].uv = uv
            faces.append(fb)

    _add_proud_side(-1.0)
    if double_sided:
        _add_proud_side(1.0)
    return faces


def _bm_add_uv_lathe_cylindrical(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    uv_rect: tuple[float, float, float, float],
    *,
    segments: int = 18,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    phase_offset: float = 0.0,
    u_repeats: int = 1,
    v_crop: tuple[float, float] = (0.0, 1.0),
    cap_bottom: bool = True,
    cap_top: bool = True,
) -> list[bmesh.types.BMFace]:
    """Revolve (radius, z) profile around +Z with seamless un-mirrored cylindrical UV0 mapping.

    Supports integer `u_repeats` (e.g. 2 so square washi artwork keeps 1:1 round aspect ratio
    around a wide circumference) and `v_crop=(v_lo, v_hi)` within `[0..1]` of the tile height.
    """
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_uv_tag(bm)
    u0, v0, u1, v1 = uv_rect
    du = u1 - u0
    v_lo, v_hi = v_crop
    va_tile = v0 + v_lo * (v1 - v0)
    vb_tile = v0 + v_hi * (v1 - v0)
    dv = vb_tile - va_tile

    z_min = min(z for _, z in profile_rz)
    z_max = max(z for _, z in profile_rz)
    z_span = max(1e-5, z_max - z_min)

    # Ensure segments is divisible by u_repeats so seam aligns cleanly with an edge loop
    u_rep = max(1, int(u_repeats))
    if segments % u_rep != 0:
        segments = ((segments + u_rep - 1) // u_rep) * u_rep
    segs_per_rep = segments // u_rep

    xf = _xf_matrix(center, rot)
    rings: list[list[bmesh.types.BMVert]] = []
    v_coords: list[float] = []
    for r_base, z_val in profile_rz:
        ring: list[bmesh.types.BMVert] = []
        for i in range(segments):
            ang = phase_offset + (2.0 * math.pi * i) / segments
            pt = xf @ Vector((math.cos(ang) * r_base, math.sin(ang) * r_base, z_val))
            ring.append(bm.verts.new(pt))
        rings.append(ring)
        v_coords.append(va_tile + ((z_val - z_min) / z_span) * dv)

    faces: list[bmesh.types.BMFace] = []
    for ri in range(len(rings) - 1):
        r0 = rings[ri]
        r1 = rings[ri + 1]
        va = v_coords[ri]
        vb = v_coords[ri + 1]
        for i in range(segments):
            j = (i + 1) % segments
            local_i = i % segs_per_rep
            ua = u0 + (local_i / segs_per_rep) * du
            ub = u0 + ((local_i + 1) / segs_per_rep) * du
            try:
                f = bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            except ValueError:
                continue
            f.material_index = mat_idx
            f[tag_layer] = 1
            for loop, uv in zip(f.loops, ((ua, va), (ub, va), (ub, vb), (ua, vb))):
                loop[uv_layer].uv = uv
            faces.append(f)

    # Clean warm corner UV for hidden top/bottom caps
    cap_uv = (u0 + 0.04 * du, v1 - 0.04 * (v1 - v0))
    if cap_bottom and len(rings) > 0:
        try:
            fb = bm.faces.new(list(reversed(rings[0])))
            fb.material_index = mat_idx
            fb[tag_layer] = 1
            for loop in fb.loops:
                loop[uv_layer].uv = cap_uv
            faces.append(fb)
        except ValueError:
            pass
    if cap_top and len(rings) > 0:
        try:
            ft = bm.faces.new(rings[-1])
            ft.material_index = mat_idx
            ft[tag_layer] = 1
            for loop in ft.loops:
                loop[uv_layer].uv = cap_uv
            faces.append(ft)
        except ValueError:
            pass
    return faces


def _bm_add_tatami_slab(
    bm: bmesh.types.BMesh,
    center_xy: tuple[float, float],
    width_x: float,
    depth_y: float,
    z_center: float,
    thickness: float,
    uv_rect: tuple[float, float, float, float],
    *,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a tatami mat slab with dark-green `heri` borders strictly aligned along the LONG axis.

    In Japan_Detail_Atlas.png (Q3), `heri` borders run vertically along u=uMin and u=uMax,
    so the V axis spans the LONG axis of each tatami mat and the U axis spans the SHORT axis.
    """
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_uv_tag(bm)
    u0, v0, u1, v1 = uv_rect
    cx, cy = center_xy
    hx, hy, hz = width_x * 0.5, depth_y * 0.5, thickness * 0.5
    x_is_long = width_x > depth_y

    def _xy_to_uv(lx: float, ly: float) -> tuple[float, float]:
        nx = (lx + hx) / max(1e-5, width_x)
        ny = (ly + hy) / max(1e-5, depth_y)
        if x_is_long:
            # Y is short axis -> U (heri borders at y = +-hy), X is long axis -> V
            return (u0 + ny * (u1 - u0), v0 + nx * (v1 - v0))
        # X is short axis -> U (heri borders at x = +-hx), Y is long axis -> V
        return (u0 + nx * (u1 - u0), v0 + ny * (v1 - v0))

    local_corners = [
        (-hx, -hy, -hz),  # 0
        (hx, -hy, -hz),   # 1
        (hx, hy, -hz),    # 2
        (-hx, hy, -hz),   # 3
        (-hx, -hy, hz),   # 4
        (hx, -hy, hz),    # 5
        (hx, hy, hz),     # 6
        (-hx, hy, hz),    # 7
    ]
    vs = [bm.verts.new((cx + lx, cy + ly, z_center + lz)) for lx, ly, lz in local_corners]
    quad_defs = (
        (4, 5, 6, 7),  # +Z top
        (0, 1, 5, 4),  # -Y side
        (1, 2, 6, 5),  # +X side
        (2, 3, 7, 6),  # +Y side
        (3, 0, 4, 7),  # -X side
        (3, 2, 1, 0),  # -Z bottom
    )
    faces: list[bmesh.types.BMFace] = []
    for q in quad_defs:
        f = bm.faces.new([vs[i] for i in q])
        f.material_index = mat_idx
        f[tag_layer] = 1
        for loop, idx_c in zip(f.loops, q):
            lx, ly, _ = local_corners[idx_c]
            loop[uv_layer].uv = _xy_to_uv(lx, ly)
        faces.append(f)
    return faces


def _ensure_vcol_layer(bm: bmesh.types.BMesh):
    layer = bm.loops.layers.color.get("Color")
    if layer is None:
        layer = bm.loops.layers.color.new("Color")
    return layer


def _paint_faces(
    bm: bmesh.types.BMesh,
    faces: Sequence[bmesh.types.BMFace],
    color_rgba: tuple[float, float, float, float] | str | None,
) -> None:
    if color_rgba is None or not faces:
        return
    rgba = hex_to_linear_rgba(color_rgba, 1.0) if isinstance(color_rgba, str) else color_rgba
    layer = _ensure_vcol_layer(bm)
    for f in faces:
        for loop in f.loops:
            loop[layer] = rgba


def _init_white_vcol(bm: bmesh.types.BMesh) -> None:
    """Guarantee every loop starts at (1, 1, 1, 1) before painting specific faces."""
    layer = _ensure_vcol_layer(bm)
    white = (1.0, 1.0, 1.0, 1.0)
    for f in bm.faces:
        for loop in f.loops:
            loop[layer] = white


def _xf_matrix(
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    scale: tuple[float, float, float] = (1.0, 1.0, 1.0),
) -> Matrix:
    m_t = Matrix.Translation(Vector(center))
    m_r = Euler(rot, "XYZ").to_matrix().to_4x4()
    m_s = Matrix.Diagonal((scale[0], scale[1], scale[2], 1.0))
    return m_t @ m_r @ m_s


def _bm_add_box(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    *,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    bevel: float = 0.0,
    color: tuple[float, float, float, float] | str | None = None,
) -> list[bmesh.types.BMFace]:
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    for v in verts:
        v.co.x *= size[0]
        v.co.y *= size[1]
        v.co.z *= size[2]

    new_faces = [f for f in bm.faces if f not in prev_faces]
    if bevel > 1e-5:
        local_edges = list({e for f in new_faces for e in f.edges})
        bmesh.ops.bevel(
            bm,
            geom=local_edges,
            offset=min(bevel, min(size) * 0.35),
            segments=1,
            affect="EDGES",
            clamp_overlap=True,
        )
        new_faces = [f for f in bm.faces if f not in prev_faces]

    xf = _xf_matrix(center, rot)
    local_verts = list({v for f in new_faces for v in f.verts})
    bmesh.ops.transform(bm, matrix=xf, verts=local_verts)

    for f in new_faces:
        f.material_index = mat_idx
    if color is not None:
        _paint_faces(bm, new_faces, color)
    return new_faces


def _bm_add_cylinder(
    bm: bmesh.types.BMesh,
    radius_bottom: float,
    radius_top: float,
    height: float,
    *,
    segments: int = 16,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    cap_ends: bool = True,
    color: tuple[float, float, float, float] | str | None = None,
) -> list[bmesh.types.BMFace]:
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=cap_ends,
        cap_tris=False,
        segments=segments,
        radius1=radius_bottom,
        radius2=radius_top,
        depth=height,
    )
    xf = _xf_matrix(center, rot)
    bmesh.ops.transform(bm, matrix=xf, verts=ret["verts"])
    new_faces = [f for f in bm.faces if f not in prev_faces]
    for f in new_faces:
        f.material_index = mat_idx
    if color is not None:
        _paint_faces(bm, new_faces, color)
    return new_faces


def _bm_add_sphere(
    bm: bmesh.types.BMesh,
    radii: tuple[float, float, float],
    *,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    u_segments: int = 14,
    v_segments: int = 8,
    mat_idx: int = 0,
    color: tuple[float, float, float, float] | str | None = None,
) -> list[bmesh.types.BMFace]:
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_uvsphere(bm, u_segments=u_segments, v_segments=v_segments, radius=1.0)
    xf = _xf_matrix(center, rot, radii)
    bmesh.ops.transform(bm, matrix=xf, verts=ret["verts"])
    new_faces = [f for f in bm.faces if f not in prev_faces]
    for f in new_faces:
        f.material_index = mat_idx
    if color is not None:
        _paint_faces(bm, new_faces, color)
    return new_faces


def _bm_add_lathe(
    bm: bmesh.types.BMesh,
    profile_rz: Sequence[tuple[float, float]],
    *,
    segments: int = 16,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    close_loop: bool = False,
    cap_bottom: bool = False,
    cap_top: bool = False,
    phase_offset: float = 0.0,
    scale_xy: tuple[float, float] = (1.0, 1.0),
    color: tuple[float, float, float, float] | str | None = None,
) -> list[bmesh.types.BMFace]:
    """Revolve a 2D (radius, z) profile around local +Z."""
    prev_faces = set(bm.faces)
    rings: list[list[bmesh.types.BMVert]] = []
    sx, sy = scale_xy

    for r_base, z_val in profile_rz:
        ring: list[bmesh.types.BMVert] = []
        for i in range(segments):
            ang = phase_offset + (2.0 * math.pi * i) / segments
            ring.append(bm.verts.new((math.cos(ang) * r_base * sx, math.sin(ang) * r_base * sy, z_val)))
        rings.append(ring)

    n_rings = len(rings)
    pair_count = n_rings if close_loop else n_rings - 1
    for ri in range(pair_count):
        r0 = rings[ri]
        r1 = rings[(ri + 1) % n_rings]
        for i in range(segments):
            j = (i + 1) % segments
            try:
                bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            except ValueError:
                pass

    if cap_bottom and not close_loop and n_rings > 0:
        try:
            bm.faces.new(list(reversed(rings[0])))
        except ValueError:
            pass
    if cap_top and not close_loop and n_rings > 0:
        try:
            bm.faces.new(rings[-1])
        except ValueError:
            pass

    all_verts = [v for r in rings for v in r]
    xf = _xf_matrix(center, rot)
    bmesh.ops.transform(bm, matrix=xf, verts=all_verts)

    new_faces = [f for f in bm.faces if f not in prev_faces]
    for f in new_faces:
        f.material_index = mat_idx
    if color is not None:
        _paint_faces(bm, new_faces, color)
    return new_faces


def _bm_add_loft(
    bm: bmesh.types.BMesh,
    sections: Sequence[Sequence[tuple[float, float, float]]],
    *,
    mat_idx: int = 0,
    cap_start: bool = True,
    cap_end: bool = True,
    close_ring: bool = True,
    color: tuple[float, float, float, float] | str | None = None,
) -> list[bmesh.types.BMFace]:
    """Loft a sequence of equal-length 3D vertex rings into a crisp curved solid."""
    if len(sections) < 2 or len(sections[0]) < 2:
        return []
    prev_faces = set(bm.faces)
    rings = [[bm.verts.new(p) for p in sec] for sec in sections]
    n_pts = len(rings[0])

    for ri in range(len(rings) - 1):
        r0 = rings[ri]
        r1 = rings[ri + 1]
        count = n_pts if close_ring else n_pts - 1
        for i in range(count):
            j = (i + 1) % n_pts
            try:
                bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            except ValueError:
                pass

    if cap_start and close_ring and n_pts >= 3:
        try:
            bm.faces.new(list(reversed(rings[0])))
        except ValueError:
            pass
    if cap_end and close_ring and n_pts >= 3:
        try:
            bm.faces.new(rings[-1])
        except ValueError:
            pass

    new_faces = [f for f in bm.faces if f not in prev_faces]
    for f in new_faces:
        f.material_index = mat_idx
    if color is not None:
        _paint_faces(bm, new_faces, color)
    return new_faces


def _bm_add_tube(
    bm: bmesh.types.BMesh,
    points: Sequence[Vector | tuple[float, float, float]],
    radii: float | Sequence[float],
    *,
    segments: int = 10,
    mat_idx: int = 0,
    cap_start: bool = True,
    cap_end: bool = True,
    color: tuple[float, float, float, float] | str | None = None,
) -> list[bmesh.types.BMFace]:
    """Sweep a circular cross-section along a 3D polyline using parallel-transport frames."""
    pts = [Vector(p) for p in points]
    n = len(pts)
    if n < 2:
        return []
    r_list = [float(radii)] * n if isinstance(radii, (int, float)) else [float(r) for r in radii]

    tangents: list[Vector] = []
    for i in range(n):
        if i == 0:
            t = pts[1] - pts[0]
        elif i == n - 1:
            t = pts[-1] - pts[-2]
        else:
            t = pts[i + 1] - pts[i - 1]
        if t.length < 1e-6:
            t = Vector((0.0, 0.0, 1.0))
        tangents.append(t.normalized())

    t0 = tangents[0]
    ref = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.85 else Vector((0.0, 1.0, 0.0))
    norm = t0.cross(ref).normalized()
    binorm = t0.cross(norm).normalized()

    sections: list[list[tuple[float, float, float]]] = []
    for i in range(n):
        if i > 0:
            prev_t = tangents[i - 1]
            cur_t = tangents[i]
            axis = prev_t.cross(cur_t)
            if axis.length > 1e-6:
                ang = math.acos(max(-1.0, min(1.0, prev_t.dot(cur_t))))
                q = Matrix.Rotation(ang, 3, axis.normalized())
                norm = (q @ norm).normalized()
                binorm = cur_t.cross(norm).normalized()
        rad = r_list[i]
        p = pts[i]
        sec = []
        for s in range(segments):
            a = (2.0 * math.pi * s) / segments
            v = p + (norm * math.cos(a) + binorm * math.sin(a)) * rad
            sec.append((v.x, v.y, v.z))
        sections.append(sec)

    return _bm_add_loft(
        bm,
        sections,
        mat_idx=mat_idx,
        cap_start=cap_start,
        cap_end=cap_end,
        close_ring=True,
        color=color,
    )


def _bm_add_boulder(
    bm: bmesh.types.BMesh,
    radii: tuple[float, float, float],
    *,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    seed: int = 1,
    subdivisions: int = 2,
    flat_top_z: float | None = None,
    flat_bottom_z: float | None = None,
    mat_idx: int = 0,
    moss_mat_idx: int | None = None,
    moss_z_thresh: float = 0.65,
) -> list[bmesh.types.BMFace]:
    """Create a deterministic stratified volcanic/granite boulder (zero ugly raw spheres)."""
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_icosphere(bm, subdivisions=subdivisions, radius=1.0)
    verts = ret["verts"]
    sx, sy, sz = radii
    p1 = seed * 1.73 + 0.41
    p2 = seed * 2.91 + 1.17
    p3 = seed * 4.13 + 2.31

    for v in verts:
        nx, ny, nz = v.co.x, v.co.y, v.co.z
        # Stratified horizontal volcanic rock planes + deterministic angular facets
        n1 = math.sin(nx * 2.7 + p1) * math.cos(ny * 2.4 + p2)
        n2 = math.sin(nz * 4.2 + p3) * 0.55 + math.cos((nx - ny) * 3.1 + p1) * 0.45
        strata = math.sin(nz * 7.0 + p2) * 0.055
        disp = 1.0 + 0.16 * n1 + 0.09 * n2 + strata
        # Slight broad base stability
        if nz < 0.0:
            disp *= 1.0 + 0.10 * abs(nz)
        vx = nx * sx * disp
        vy = ny * sy * disp
        vz = nz * sz * disp
        if flat_top_z is not None and vz > flat_top_z:
            vz = flat_top_z + (vz - flat_top_z) * 0.12
        if flat_bottom_z is not None and vz < flat_bottom_z:
            vz = flat_bottom_z
        v.co = Vector((vx, vy, vz))

    xf = _xf_matrix(center, rot)
    bmesh.ops.transform(bm, matrix=xf, verts=verts)

    new_faces = [f for f in bm.faces if f not in prev_faces]
    for f in new_faces:
        if moss_mat_idx is not None and f.normal.z > moss_z_thresh:
            f.material_index = moss_mat_idx
        else:
            f.material_index = mat_idx
    return new_faces


def _bm_add_pillow(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    *,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    mat_idx: int = 0,
    tuft_depth: float = 0.22,
    color: tuple[float, float, float, float] | str | None = None,
) -> list[bmesh.types.BMFace]:
    """Sculpted plump zabuton floor cushion with pinched edges & central tuft dimple."""
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(bm, edges=list({e for v in ret["verts"] for e in v.link_edges}), cuts=3, use_grid_fill=True)
    new_faces = [f for f in bm.faces if f not in prev_faces]
    verts = list({v for f in new_faces for v in f.verts})
    sx, sy, sz = size
    for v in verts:
        u = max(-1.0, min(1.0, v.co.x * 2.0))
        w = max(-1.0, min(1.0, v.co.y * 2.0))
        z_sgn = v.co.z * 2.0
        # Rounded square puff profile + central button dimple
        r_edge = max(abs(u), abs(w))
        puff = math.sqrt(max(0.08, 1.0 - 0.72 * (u * u * 0.5 + w * w * 0.5)))
        edge_pinch = 1.0 - 0.55 * (r_edge ** 3)
        center_r2 = u * u + w * w
        tuft = 1.0 - tuft_depth * math.exp(-center_r2 * 5.5)
        v.co.x = u * 0.5 * sx * (1.0 - 0.04 * (w * w))
        v.co.y = w * 0.5 * sy * (1.0 - 0.04 * (u * u))
        v.co.z = z_sgn * 0.5 * sz * puff * edge_pinch * tuft
    xf = _xf_matrix(center, rot)
    bmesh.ops.transform(bm, matrix=xf, verts=verts)
    for f in new_faces:
        f.material_index = mat_idx
    if color is not None:
        _paint_faces(bm, new_faces, color)
    return new_faces


def _finalize_object(
    bm: bmesh.types.BMesh,
    name: str,
    materials: Sequence[bpy.types.Material],
    parent: bpy.types.Object | None,
    *,
    location: Vector | tuple[float, float, float] = (0.0, 0.0, 0.0),
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
    sharp_angle_deg: float = 48.0,
    uv_scale: float = 1.0,
    is_collider: bool = False,
    recalc_normals: bool = True,
    custom_uv_fn: Callable[[bpy.types.Mesh], None] | None = None,
) -> bpy.types.Object:
    """Finalize BMesh with crisp split creases, clean UV0 (preserving explicit atlas UVs), and linking."""
    if recalc_normals:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    # Guarantee meshes using vertex-colored enamel carry Color, while stripping unused legacy
    # vertex color layers from all textured PBR / atlas / metal sculpt meshes (0 COLOR_0 leaks!).
    uses_vcol = any(m.name in _VCOL_MAT_NAMES for m in materials)
    if uses_vcol:
        if bm.loops.layers.color.get("Color") is None:
            _init_white_vcol(bm)
    else:
        for col_layer in list(bm.loops.layers.color):
            bm.loops.layers.color.remove(col_layer)

    # Apply per-material world-scale box UVs to ALL untagged faces (preserving explicit atlas/roof/bamboo UVs!)
    tag_layer = bm.faces.layers.int.get("_explicit_uv")
    if custom_uv_fn is None and not is_collider:
        _bm_apply_box_uv_untagged(bm, scale=uv_scale, materials=materials)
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

    if custom_uv_fn is not None:
        custom_uv_fn(mesh)
    elif len(mesh.uv_layers) == 0:
        _apply_box_uv(mesh, scale=uv_scale)

    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [not is_collider] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    obj.rotation_euler = Euler(rotation, "XYZ")
    if is_collider:
        obj.hide_render = True
        obj.display_type = "WIRE"
    return _link_object(obj, parent)


def _add_collider_box(
    name: str,
    center_three: tuple[float, float, float],
    size_three: tuple[float, float, float],
    parent: bpy.types.Object,
    mat: bpy.types.Material,
    *,
    rot_y_rad: float = 0.0,
) -> bpy.types.Object:
    """Create a clean invisible collision box at exact Three.js center & size (sx, sy, sz)."""
    bm = bmesh.new()
    # Three.js (sx, sy_height, sz_depth) -> Blender (sx, sz_depth, sy_height)
    _bm_add_box(bm, (size_three[0], size_three[2], size_three[1]), mat_idx=0)
    return _finalize_object(
        bm,
        name,
        [mat],
        parent,
        location=three_to_blender(center_three),
        rotation=(0.0, 0.0, rot_y_rad),
        sharp_angle_deg=0.0,
        is_collider=True,
    )


def _add_collider_boxes_merged(
    name: str,
    boxes: Sequence[tuple[tuple[float, float, float], tuple[float, float, float], float]],
    parent: bpy.types.Object,
    mat: bpy.types.Material,
) -> bpy.types.Object:
    """Merge multiple world-space Three.js collision boxes (center, size, rot_y) into 1 mesh."""
    bm = bmesh.new()
    for c_three, sz_three, ry in boxes:
        _bm_add_box(
            bm,
            (sz_three[0], sz_three[2], sz_three[1]),
            center=tuple(three_to_blender(c_three)),
            rot=(0.0, 0.0, ry),
            mat_idx=0,
        )
    return _finalize_object(bm, name, [mat], parent, sharp_angle_deg=0.0, is_collider=True)


def _add_collider_surface(
    name: str,
    quads_three: Sequence[Sequence[tuple[float, float, float]]],
    parent: bpy.types.Object,
    mat: bpy.types.Material,
) -> bpy.types.Object:
    """Create a smooth walkable floor / ramp collider surface from Three.js quads."""
    bm = bmesh.new()
    for q in quads_three:
        vs = [bm.verts.new(three_to_blender(p)) for p in q]
        try:
            f = bm.faces.new(vs)
            if f.normal.z < 0.0:
                f.normal_flip()
            f.material_index = 0
        except ValueError:
            pass
    return _finalize_object(
        bm,
        name,
        [mat],
        parent,
        sharp_angle_deg=0.0,
        is_collider=True,
    )


# ---------------------------------------------------------------------------
# Reusable Architectural Motif Builders (Lanterns, Curved Roofs, Ropes, Mini Torii)
# ---------------------------------------------------------------------------


def _add_kasuga_lantern(
    bm_stone: bmesh.types.BMesh,
    bm_em: bmesh.types.BMesh,
    base_blender: tuple[float, float, float],
    *,
    firebox_z_rel: float = 1.45,
    scale: float = 1.0,
    stone_idx: int = 0,
    basalt_idx: int = 1,
    em_idx: int = 0,
) -> None:
    """Sculpt an authentic 6-tier hexagonal Kyoto Kasuga stone lantern (exact firebox center Z)."""
    bx, by, bz = base_blender
    s = scale
    # Compute shaft height so hibukuro (fire-box) center sits cleanly at bz + firebox_z_rel
    # Below firebox center: kiso (0.20*s) + kaeribana (0.12*s) + sao (h_shaft) + chudai (0.17*s) + half_firebox (0.20*s)
    h_fire = 0.40 * s
    h_kiso = 0.20 * s
    h_lotus = 0.12 * s
    h_chudai = 0.17 * s
    h_shaft = max(0.28 * s, firebox_z_rel - (h_kiso + h_lotus + h_chudai + h_fire * 0.5))

    z0 = bz
    # 1. Stepped hexagonal foundation (kiso)
    kiso_prof = [
        (0.35 * s, z0 - 0.04),
        (0.34 * s, z0 + h_kiso * 0.55),
        (0.29 * s, z0 + h_kiso * 0.65),
        (0.27 * s, z0 + h_kiso),
    ]
    _bm_add_lathe(bm_stone, kiso_prof, segments=6, center=(bx, by, 0.0), mat_idx=basalt_idx, cap_bottom=True, cap_top=True)

    # 2. Carved lotus base collar (kaeribana)
    z1 = z0 + h_kiso
    lotus_prof = [
        (0.26 * s, z1),
        (0.24 * s, z1 + h_lotus * 0.45),
        (0.16 * s, z1 + h_lotus),
    ]
    _bm_add_lathe(bm_stone, lotus_prof, segments=6, center=(bx, by, 0.0), mat_idx=stone_idx, cap_top=True)

    # 3. Gently entasis-tapered shaft (sao) with central carved ring (fushi)
    z2 = z1 + h_lotus
    sao_prof = [
        (0.125 * s, z2),
        (0.118 * s, z2 + h_shaft * 0.44),
        (0.138 * s, z2 + h_shaft * 0.48),
        (0.138 * s, z2 + h_shaft * 0.54),
        (0.114 * s, z2 + h_shaft * 0.58),
        (0.110 * s, z2 + h_shaft),
    ]
    _bm_add_lathe(bm_stone, sao_prof, segments=12, center=(bx, by, 0.0), mat_idx=stone_idx)

    # 4. Flared hexagonal lotus platform (chudai)
    z3 = z2 + h_shaft
    chudai_prof = [
        (0.13 * s, z3),
        (0.22 * s, z3 + h_chudai * 0.45),
        (0.28 * s, z3 + h_chudai * 0.78),
        (0.27 * s, z3 + h_chudai),
    ]
    _bm_add_lathe(bm_stone, chudai_prof, segments=6, center=(bx, by, 0.0), mat_idx=stone_idx, cap_top=True)

    # 5. Open hexagonal 6-pillar fire-box (hibukuro) + top/bottom stone sill rings
    z4 = z3 + h_chudai
    z_fire_mid = z4 + h_fire * 0.5
    _bm_add_lathe(bm_stone, [(0.22 * s, z4), (0.22 * s, z4 + 0.045 * s)], segments=6, center=(bx, by, 0.0), mat_idx=stone_idx, cap_top=True)
    _bm_add_lathe(
        bm_stone,
        [(0.22 * s, z4 + h_fire - 0.045 * s), (0.22 * s, z4 + h_fire)],
        segments=6,
        center=(bx, by, 0.0),
        mat_idx=stone_idx,
        cap_bottom=True,
        cap_top=True,
    )
    for k in range(6):
        ang = (2.0 * math.pi * k) / 6.0
        px = bx + math.cos(ang) * 0.195 * s
        py = by + math.sin(ang) * 0.195 * s
        _bm_add_cylinder(
            bm_stone,
            0.024 * s,
            0.022 * s,
            h_fire - 0.04 * s,
            segments=6,
            center=(px, py, z_fire_mid),
            mat_idx=stone_idx,
        )

    # Glowing warm inner lantern core
    _bm_add_cylinder(
        bm_em,
        0.115 * s,
        0.108 * s,
        h_fire * 0.72,
        segments=8,
        center=(bx, by, z_fire_mid),
        mat_idx=em_idx,
    )

    # 6. Sweeping curved hexagonal pagoda roof (kasa) with upturned corner scrolls + hoju finial
    z5 = z4 + h_fire
    kasa_prof = [
        (0.24 * s, z5 - 0.01 * s),
        (0.45 * s, z5 + 0.02 * s),
        (0.47 * s, z5 + 0.075 * s),
        (0.36 * s, z5 + 0.15 * s),
        (0.22 * s, z5 + 0.25 * s),
        (0.11 * s, z5 + 0.34 * s),
    ]
    _bm_add_lathe(bm_stone, kasa_prof, segments=6, center=(bx, by, 0.0), mat_idx=stone_idx, cap_bottom=True, cap_top=True)

    # 6 subtle upturned warabite roof corner nubs
    for k in range(6):
        ang = (2.0 * math.pi * k) / 6.0
        wx = bx + math.cos(ang) * 0.455 * s
        wy = by + math.sin(ang) * 0.455 * s
        _bm_add_sphere(bm_stone, (0.042 * s, 0.042 * s, 0.048 * s), center=(wx, wy, z5 + 0.095 * s), u_segments=6, v_segments=4, mat_idx=stone_idx)

    # Lotus-bud jewel finial (hoju)
    z6 = z5 + 0.34 * s
    hoju_prof = [
        (0.12 * s, z6),
        (0.08 * s, z6 + 0.04 * s),
        (0.105 * s, z6 + 0.10 * s),
        (0.075 * s, z6 + 0.17 * s),
        (0.015 * s, z6 + 0.25 * s),
    ]
    _bm_add_lathe(bm_stone, hoju_prof, segments=8, center=(bx, by, 0.0), mat_idx=stone_idx, cap_top=True)


def _add_yukimi_lantern(
    bm_stone: bmesh.types.BMesh,
    bm_em: bmesh.types.BMesh,
    base_blender: tuple[float, float, float],
    *,
    firebox_z_rel: float = 1.05,
    stone_idx: int = 0,
    basalt_idx: int = 1,
    em_idx: int = 0,
) -> None:
    """Sculpt an authentic Kyoto 3-legged Yukimi (snow-viewing) wide-umbrella stone lantern."""
    bx, by, bz = base_blender
    z_plat = bz + firebox_z_rel - 0.22
    # 3 gracefully arched curved legs meeting the hexagonal platform
    for k in range(3):
        ang = math.radians(30.0 + k * 120.0)
        ca, sa = math.cos(ang), math.sin(ang)
        leg_pts = [
            (bx + ca * 0.42, by + sa * 0.42, bz - 0.04),
            (bx + ca * 0.38, by + sa * 0.38, bz + 0.24),
            (bx + ca * 0.28, by + sa * 0.28, bz + 0.56),
            (bx + ca * 0.15, by + sa * 0.15, z_plat + 0.02),
        ]
        _bm_add_tube(bm_stone, leg_pts, [0.068, 0.062, 0.056, 0.058], segments=7, mat_idx=basalt_idx)

    # Wide hexagonal carved platform (chudai)
    plat_prof = [
        (0.20, z_plat - 0.06),
        (0.34, z_plat + 0.02),
        (0.36, z_plat + 0.08),
        (0.32, z_plat + 0.10),
    ]
    _bm_add_lathe(bm_stone, plat_prof, segments=6, center=(bx, by, 0.0), mat_idx=stone_idx, cap_bottom=True, cap_top=True)

    # Open hexagonal fire-box centered at bz + firebox_z_rel
    z_f0 = z_plat + 0.10
    h_fire = 0.28
    z_fmid = bz + firebox_z_rel
    for k in range(6):
        ang = (2.0 * math.pi * k) / 6.0
        _bm_add_cylinder(
            bm_stone,
            0.022,
            0.020,
            h_fire,
            segments=6,
            center=(bx + math.cos(ang) * 0.21, by + math.sin(ang) * 0.21, z_fmid),
            mat_idx=stone_idx,
        )
    _bm_add_cylinder(bm_em, 0.125, 0.118, h_fire * 0.74, segments=8, center=(bx, by, z_fmid), mat_idx=em_idx)

    # Iconic extra-wide curved hexagonal snow-viewing canopy (kasa, r = 0.58m!)
    z_k0 = z_f0 + h_fire - 0.02
    kasa_prof = [
        (0.24, z_k0),
        (0.58, z_k0 + 0.015),
        (0.57, z_k0 + 0.065),
        (0.42, z_k0 + 0.145),
        (0.24, z_k0 + 0.225),
        (0.10, z_k0 + 0.285),
    ]
    _bm_add_lathe(bm_stone, kasa_prof, segments=6, center=(bx, by, 0.0), mat_idx=stone_idx, cap_bottom=True, cap_top=True)

    # Compact finial knob (hoju)
    z_h0 = z_k0 + 0.285
    _bm_add_lathe(
        bm_stone,
        [(0.11, z_h0), (0.085, z_h0 + 0.06), (0.02, z_h0 + 0.14)],
        segments=8,
        center=(bx, by, 0.0),
        mat_idx=stone_idx,
        cap_top=True,
    )


def _add_curved_gabled_roof(
    bm: bmesh.types.BMesh,
    width_x: float,
    depth_y: float,
    eave_z: float,
    ridge_z: float,
    *,
    center_xy: tuple[float, float] = (0.0, 0.0),
    sori_lift: float = 0.06,
    tile_idx: int = 0,
    hinoki_idx: int = 1,
    cedar_idx: int = 2,
    gold_idx: int = 3,
    n_ribs: int = 9,
    n_rafters: int = 7,
    ridge_axis: str = "X",
) -> None:
    """Build an authentic concave-curved Japanese gabled (kirizuma) kawara tile roof."""
    cx, cy = center_xy
    half_w = width_x * 0.5
    half_d = depth_y * 0.5
    thick = 0.055
    steps_slope = 5

    # Build curved roof deck via loft along the ridge axis (default ridge runs along X, slopes along +-Y)
    def _pt(u_ridge: float, v_slope: float, dz: float = 0.0) -> tuple[float, float, float]:
        # u_ridge in [-1, 1], v_slope in [-1, 1] (0 at ridge, +-1 at eaves)
        av = abs(v_slope)
        # Concave Japanese roof curve: steeper near ridge, sweeping gently outward at eaves
        z_curve = ridge_z - (ridge_z - eave_z) * (av ** 0.78) + sori_lift * (u_ridge * u_ridge) * (av ** 1.4)
        if ridge_axis == "X":
            return (cx + u_ridge * half_w, cy + v_slope * half_d, z_curve + dz)
        return (cx + v_slope * half_w, cy + u_ridge * half_d, z_curve + dz)

    # Roof shell stations along ridge (-1..+1) with explicit slope-aligned Kawara UVs (U along eave, V up slope!)
    u_vals = [-1.0, -0.55, 0.0, 0.55, 1.0]
    v_vals = [(-1.0 + 2.0 * i / (steps_slope * 2)) for i in range(steps_slope * 2 + 1)]
    sections: list[list[tuple[float, float, float]]] = []
    for u in u_vals:
        ring: list[tuple[float, float, float]] = []
        # Top surface left->right
        for v in v_vals:
            ring.append(_pt(u, v, thick * 0.5))
        # Bottom surface right->left
        for v in reversed(v_vals):
            ring.append(_pt(u, v, -thick * 0.5))
        sections.append(ring)
    roof_faces = _bm_add_loft(bm, sections, mat_idx=tile_idx, cap_start=True, cap_end=True, close_ring=True)

    # Align Kawara tile courses parallel to eaves: U = along ridge * 0.90, V = up slope from eave * 0.90
    uv_layer = _ensure_uv_layer(bm)
    tag_layer = _ensure_explicit_uv_tag(bm)
    slope_half = half_d if ridge_axis == "X" else half_w
    slope_len = math.hypot(slope_half, max(0.05, ridge_z - eave_z))
    slope_ratio = slope_len / max(slope_half, 1e-4)
    tile_scale = 0.90
    for f in roof_faces:
        if not f.is_valid:
            continue
        f[tag_layer] = 1
        for loop in f.loops:
            co = loop.vert.co
            if ridge_axis == "X":
                u_m = co.x - cx
                dist_from_eave = max(0.0, slope_half - abs(co.y - cy)) * slope_ratio
            else:
                u_m = co.y - cy
                dist_from_eave = max(0.0, slope_half - abs(co.x - cx)) * slope_ratio
            loop[uv_layer].uv = (u_m * tile_scale, dist_from_eave * tile_scale)

    # Raised kawara cylindrical tile ribs (marugawara) running down both slopes
    for ri in range(n_ribs):
        u = -0.92 + 1.84 * (ri / max(1, n_ribs - 1))
        for side in (-1.0, 1.0):
            rib_pts = [_pt(u, side * (0.04 + 0.94 * k / 3.0), thick * 0.62) for k in range(4)]
            _bm_add_tube(bm, rib_pts, 0.022, segments=4, mat_idx=tile_idx)

    # Exposed warm Hinoki underside rafters (taruki) hugging the concave roof underside (zero poke-through!)
    for ri in range(n_rafters):
        u = -0.88 + 1.76 * (ri / max(1, n_rafters - 1))
        for side in (-1.0, 1.0):
            rafter_pts = [_pt(u, side * (0.06 + 0.90 * k / 3.0), -thick * 1.12) for k in range(4)]
            _bm_add_tube(bm, rafter_pts, 0.022, segments=4, mat_idx=hinoki_idx)

    # Elevated ridge beam (omune) + upturned onigawara end caps
    ridge_pts = [_pt(u, 0.0, thick * 0.5 + 0.055 + 0.018 * (u * u)) for u in (-1.04, -0.5, 0.0, 0.5, 1.04)]
    _bm_add_tube(bm, ridge_pts, [0.072, 0.058, 0.056, 0.058, 0.072], segments=6, mat_idx=tile_idx)
    for end_u in (-1.04, 1.04):
        p_cap = _pt(end_u, 0.0, thick * 0.5 + 0.11)
        _bm_add_box(
            bm,
            (0.06, 0.14, 0.15) if ridge_axis == "X" else (0.14, 0.06, 0.15),
            center=p_cap,
            mat_idx=tile_idx,
        )
        # Decorative brass gable boss
        p_boss = _pt(end_u * 0.98, 0.0, -0.05)
        _bm_add_sphere(bm, (0.04, 0.04, 0.04), center=p_boss, u_segments=6, v_segments=4, mat_idx=gold_idx)

    # Dark-cedar gable bargeboards (hafu) at both ends
    for end_u in (-0.98, 0.98):
        for side in (-1.0, 1.0):
            pts = [_pt(end_u, side * (k / 3.0), -0.015) for k in range(4)]
            _bm_add_tube(bm, pts, 0.032, segments=4, mat_idx=cedar_idx)


def _add_shide_streamer(
    bm: bmesh.types.BMesh,
    top_pos: tuple[float, float, float],
    *,
    scale: float = 1.0,
    rot_z: float = 0.0,
    mat_idx: int = 0,
    color: str = "#ffffff",
) -> None:
    """Build a crisp folded Japanese zigzag paper shide lightning streamer."""
    tx, ty, tz = top_pos
    s = scale
    # 4 alternating angled folded paper strips descending in a sacred zigzag
    segs = [
        ((0.00, 0.0, -0.035 * s), (0.045 * s, 0.008, 0.070 * s), (0.0, 0.18, rot_z)),
        ((0.025 * s, 0.0, -0.095 * s), (0.055 * s, 0.008, 0.075 * s), (0.0, -0.32, rot_z)),
        ((-0.020 * s, 0.0, -0.155 * s), (0.060 * s, 0.008, 0.075 * s), (0.0, 0.32, rot_z)),
        ((0.015 * s, 0.0, -0.215 * s), (0.050 * s, 0.008, 0.070 * s), (0.0, -0.22, rot_z)),
    ]
    ca, sa = math.cos(rot_z), math.sin(rot_z)
    for (ox, oy, oz), sz, r_eul in segs:
        wx = tx + ox * ca - oy * sa
        wy = ty + ox * sa + oy * ca
        _bm_add_box(bm, sz, center=(wx, wy, tz + oz), rot=r_eul, mat_idx=mat_idx, color=color)


def _add_mini_torii(
    bm: bmesh.types.BMesh,
    center_blender: tuple[float, float, float],
    *,
    span_x: float = 2.76,
    height_z: float = 2.65,
    base_embed: float = 0.22,
    vermilion_idx: int = 0,
    basalt_idx: int = 1,
    kawara_idx: int = 2,
    cedar_idx: int = 3,
    gold_idx: int = 4,
) -> None:
    """Build a sculpted Senbon Torii mini-gate (curved Myojin kasagi + basalt collars)."""
    cx, cy, cz = center_blender
    half_s = span_x * 0.5
    p_rad = 0.088
    p_top_z = cz + height_z - 0.28

    for side in (-1.0, 1.0):
        px_bot = cx + side * half_s
        px_top = cx + side * (half_s - 0.06)
        # Grounded basalt collar extending below step surface
        _bm_add_lathe(
            bm,
            [(0.155, cz - base_embed), (0.145, cz + 0.16), (0.115, cz + 0.26), (0.095, cz + 0.29)],
            segments=8,
            center=(px_bot, cy, 0.0),
            mat_idx=basalt_idx,
            cap_bottom=True,
            cap_top=True,
        )
        # Inward-canted tapered vermilion pillar
        lean = side * math.atan2(0.06, p_top_z - cz)
        _bm_add_cylinder(
            bm,
            p_rad,
            p_rad * 0.86,
            p_top_z - cz,
            segments=10,
            center=((px_bot + px_top) * 0.5, cy, (cz + p_top_z) * 0.5),
            rot=(0.0, -lean, 0.0),
            mat_idx=vermilion_idx,
        )
        # Dark collar ring (daiwa)
        _bm_add_cylinder(bm, p_rad * 1.02, p_rad * 1.06, 0.07, segments=10, center=(px_top, cy, p_top_z - 0.03), mat_idx=basalt_idx)
        # Wooden wedge (kusabi) on nuki
        _bm_add_box(bm, (0.24, 0.08, 0.06), center=(px_bot - side * 0.04, cy, cz + height_z - 0.72), mat_idx=cedar_idx)

    # Lower nuki tie-beam
    _bm_add_box(
        bm,
        (span_x + 0.62, 0.095, 0.13),
        center=(cx, cy, cz + height_z - 0.72),
        mat_idx=vermilion_idx,
    )
    # Central gakuzuka strut + gold emblem
    _bm_add_box(
        bm,
        (0.18, 0.10, 0.42),
        center=(cx, cy, cz + height_z - 0.50),
        mat_idx=cedar_idx,
    )
    _bm_add_box(
        bm,
        (0.11, 0.12, 0.24),
        center=(cx, cy, cz + height_z - 0.50),
        mat_idx=gold_idx,
    )

    # Curved upturned kasagi + shimaki loft (7 stations across X)
    half_k = half_s + 0.46
    shimaki_secs = []
    kasagi_secs = []
    for i in range(7):
        u = -1.0 + 2.0 * i / 6.0
        x = cx + u * half_k
        sori = 0.14 * (u * u) ** 1.25
        z_sh = p_top_z + sori
        taper = 1.0 + 0.14 * abs(u)
        shimaki_secs.append([
            (x, cy - 0.095, z_sh),
            (x, cy + 0.095, z_sh),
            (x, cy + 0.105, z_sh + 0.09),
            (x, cy - 0.105, z_sh + 0.09),
        ])
        z_ka = z_sh + 0.085
        kasagi_secs.append([
            (x, cy - 0.14 * taper, z_ka),
            (x, cy + 0.14 * taper, z_ka),
            (x, cy + 0.15 * taper, z_ka + 0.08),
            (x, cy, z_ka + 0.145),
            (x, cy - 0.15 * taper, z_ka + 0.08),
        ])
    _bm_add_loft(bm, shimaki_secs, mat_idx=vermilion_idx, cap_start=True, cap_end=True)
    _bm_add_loft(bm, kasagi_secs, mat_idx=basalt_idx, cap_start=True, cap_end=True)


# ---------------------------------------------------------------------------
# Landmark 1: Prop_Torii_Gate at [-4.2, 0.0, 12.2]
# ---------------------------------------------------------------------------


def _build_torii_gate(
    pivot_three: tuple[float, float, float],
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, list[bpy.types.Object]]:
    pivot_bl = three_to_blender(pivot_three)
    root = _create_empty("Prop_Torii_Gate", pivot_bl, groups["Japan_Static"])

    mat_list = [
        mats["vermilion"],     # 0
        mats["basalt_dark"],   # 1
        mats["kawara"],        # 2
        mats["cedar_dark"],    # 3
        mats["gold_brass"],    # 4
        mats["stone_mossy"],   # 5
    ]
    bm = bmesh.new()

    # Main Myojin Torii dimensions: 4.40m tall, 3.60m clear span between r=0.19m pillars
    pillar_half_x = 1.99  # clear inner span = 2 * (1.99 - 0.19) = 3.60m
    pillar_top_x = 1.84   # authentic ~2.2 deg inward korobi cant
    pillar_top_z = 3.84

    for side in (-1.0, 1.0):
        px_bot = side * pillar_half_x
        px_top = side * pillar_top_x

        # 1. Faceted basalt kamebara (turtle-belly) stone pedestal collar
        kame_prof = [
            (0.42, -0.08),
            (0.40, 0.14),
            (0.35, 0.22),
            (0.34, 0.34),
            (0.28, 0.48),
            (0.22, 0.56),
        ]
        _bm_add_lathe(bm, kame_prof, segments=12, center=(px_bot, 0.0, 0.0), mat_idx=1, cap_bottom=True, cap_top=True)
        # Blackened stone/copper base collar sleeve (nemaki) + brass trim band
        _bm_add_cylinder(bm, 0.215, 0.205, 0.36, segments=18, center=(px_bot, 0.0, 0.72), mat_idx=1)
        _bm_add_cylinder(bm, 0.212, 0.212, 0.045, segments=18, center=(px_bot, 0.0, 0.90), mat_idx=4)

        # 2. Tapered inward-canting vermilion pillar (hashira)
        lean = side * math.atan2(pillar_half_x - pillar_top_x, pillar_top_z)
        _bm_add_cylinder(
            bm,
            0.195,
            0.165,
            pillar_top_z - 0.50,
            segments=20,
            center=((px_bot + px_top) * 0.5, 0.0, (0.50 + pillar_top_z) * 0.5),
            rot=(0.0, -lean, 0.0),
            mat_idx=0,
        )

        # 3. Top collar rings (daiwa) + brass ring accent
        _bm_add_cylinder(bm, 0.185, 0.195, 0.11, segments=20, center=(px_top, 0.0, pillar_top_z - 0.05), mat_idx=1)
        _bm_add_cylinder(bm, 0.198, 0.198, 0.032, segments=20, center=(px_top, 0.0, pillar_top_z - 0.11), mat_idx=4)

        # 4. Protruding wooden locking wedges (kusabi) & mortise shoulders on nuki
        nuki_z = 3.12
        px_nuki = px_bot + (px_top - px_bot) * (nuki_z / pillar_top_z)
        _bm_add_box(bm, (0.56, 0.13, 0.11), center=(px_nuki, 0.0, nuki_z + 0.14), mat_idx=3, bevel=0.012)
        _bm_add_box(bm, (0.56, 0.13, 0.11), center=(px_nuki, 0.0, nuki_z - 0.14), mat_idx=3, bevel=0.012)
        # Pillar cap bracket (to-kyo) beneath shimaki
        _bm_add_box(bm, (0.48, 0.34, 0.10), center=(px_top, 0.0, pillar_top_z + 0.04), mat_idx=0, bevel=0.014)

    # 5. Lower tie-beam (nuki) extending cleanly past pillars
    _bm_add_box(bm, (4.96, 0.16, 0.24), center=(0.0, 0.0, 3.12), mat_idx=0, bevel=0.018)
    # Brass end caps on nuki tips
    for side in (-1.0, 1.0):
        _bm_add_box(bm, (0.04, 0.175, 0.255), center=(side * 2.48, 0.0, 3.12), mat_idx=4, bevel=0.008)

    # 6. Sweeping upturned Myojin kasagi (4.86m wide, peak 4.40m) & vermilion shimaki under-beam
    n_stat = 19
    half_span_sh = 2.38
    half_span_ka = 2.54
    shimaki_secs: list[list[tuple[float, float, float]]] = []
    kasagi_secs: list[list[tuple[float, float, float]]] = []

    for i in range(n_stat):
        u = -1.0 + 2.0 * i / (n_stat - 1)
        au = abs(u)
        sori = 0.24 * (au ** 2.3)

        # Shimaki (vermilion under-beam)
        x_sh = u * half_span_sh
        z_sh = 3.84 + sori
        tip_flare_y = 0.15 + 0.03 * au
        shimaki_secs.append([
            (x_sh, -tip_flare_y, z_sh),
            (x_sh, tip_flare_y, z_sh),
            (x_sh, tip_flare_y + 0.02, z_sh + 0.15),
            (x_sh, -(tip_flare_y + 0.02), z_sh + 0.15),
        ])

        # Kasagi (blackened-copper roof cap with pitched crest and crisp beveled tips)
        x_ka = u * half_span_ka
        # Slight upward angle at outer ends
        x_top_ka = x_ka * (1.035 if au > 0.7 else 1.0)
        z_ka = 3.98 + sori * 1.08
        w_ka = 0.23 + 0.05 * au
        h_ridge = 0.21 + 0.03 * au
        kasagi_secs.append([
            (x_ka, -w_ka, z_ka),
            (x_ka, w_ka, z_ka),
            (x_top_ka, w_ka + 0.025, z_ka + 0.105),
            (x_top_ka, 0.0, z_ka + h_ridge),
            (x_top_ka, -(w_ka + 0.025), z_ka + 0.105),
        ])

    _bm_add_loft(bm, shimaki_secs, mat_idx=0, cap_start=True, cap_end=True)
    _bm_add_loft(bm, kasagi_secs, mat_idx=1, cap_start=True, cap_end=True)
    # Central bronze crest cap along top kasagi ridge
    _bm_add_box(bm, (0.46, 0.14, 0.06), center=(0.0, 0.0, 4.21), mat_idx=4, bevel=0.012)

    # 7. Central gakuzuka strut & double-sided framed calligraphy plaque (hengaku)
    _bm_add_box(bm, (0.26, 0.15, 0.72), center=(0.0, 0.0, 3.50), mat_idx=0, bevel=0.012)
    # Centered double-sided gold-trimmed dark-lacquer frame wrapping cleanly around gakuzuka
    # so BOTH front (-Y) and back (+Y) plaque faces are 100% unobstructed and readable!
    plaque_center = (0.0, 0.0, 3.49)
    _bm_add_box(bm, (0.56, 0.21, 0.78), center=plaque_center, mat_idx=4, bevel=0.014)
    _bm_add_box(bm, (0.51, 0.222, 0.73), center=plaque_center, mat_idx=3, bevel=0.008)

    # Dedicated UV0-mapped proud beveled plaque faces (Mat_JP_Detail_Atlas, ZERO vertex colors!)
    atlas_uv = _load_japan_atlas_uv()
    bm_plaque = bmesh.new()
    _bm_add_beveled_plaque_panel(
        bm_plaque,
        0.46,
        0.68,
        0.244,  # front face at y=-0.122, back face at y=+0.122 (1.1cm proud on each side)
        atlas_uv["plaque_torii_vert"],
        center=plaque_center,
        bevel_xy=0.012,
        mat_idx=0,
        double_sided=True,
    )
    _finalize_object(
        bm_plaque,
        "Torii_Plaque_Atlas",
        [mats["detail_atlas"]],
        root,
        sharp_angle_deg=35.0,
        recalc_normals=False,
    )

    # 8. Flanking Twin Sculpted Kasuga Stone Lanterns at world [-6.4, 0.0, 12.8] & [-2.0, 0.0, 12.8]
    # Relative to pivot [-4.2, 0.0, 12.2]: dx = +-2.20, dz_three = +0.60 -> dy_blender = -0.60
    em_objs: list[bpy.types.Object] = []
    for suffix, world_pos in (
        ("L", (-6.4, 0.0, 12.8)),
        ("R", (-2.0, 0.0, 12.8)),
    ):
        rel_bl = three_to_blender(world_pos) - pivot_bl
        bm_em = bmesh.new()
        _add_kasuga_lantern(
            bm,
            bm_em,
            (rel_bl.x, rel_bl.y, rel_bl.z),
            firebox_z_rel=1.45,
            scale=1.0,
            stone_idx=5,
            basalt_idx=1,
            em_idx=0,
        )
        # Translate emissive mesh vertices to world coordinates under Japan_Emissive
        bmesh.ops.transform(bm_em, matrix=Matrix.Translation(pivot_bl), verts=list(bm_em.verts))
        em_obj = _finalize_object(
            bm_em,
            f"Emissive_JP_Lantern_Torii_{suffix}",
            [mats["em_lantern"]],
            groups["Japan_Emissive"],
            sharp_angle_deg=55.0,
        )
        em_objs.append(em_obj)

    _finalize_object(bm, "Torii_Gate_Sculpt", mat_list, root, sharp_angle_deg=48.0, uv_scale=0.6)

    # Colliders: pillar boxes (leaving 3.12m central walkthrough completely open!) + lantern boxes
    col_mat = mats["basalt_dark"]
    px, py, pz = pivot_three
    _add_collider_boxes_merged(
        "Col_Torii_Blockers",
        [
            ((px - 1.99, py + 1.5, pz), (0.84, 3.0, 0.84), 0.0),
            ((px + 1.99, py + 1.5, pz), (0.84, 3.0, 0.84), 0.0),
            ((-6.4, 1.1, 12.8), (0.76, 2.2, 0.76), 0.0),
            ((-2.0, 1.1, 12.8), (0.76, 2.2, 0.76), 0.0),
        ],
        groups["Col_Japan_Blockers"],
        col_mat,
    )

    return root, em_objs


# ---------------------------------------------------------------------------
# Landmark 2: Prop_Vending_Machine at [3.4, 0.0, 10.6] (rot -28 deg Y)
# ---------------------------------------------------------------------------


def _build_vending_machine(
    pivot_three: tuple[float, float, float],
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, list[bpy.types.Object]]:
    pivot_bl = three_to_blender(pivot_three)
    rot_z = math.radians(-28.0)  # -28 deg around Three.js Y == -28 deg around Blender Z
    root = _create_empty("Prop_Vending_Machine", pivot_bl, groups["Japan_Static"], rot_euler=(0.0, 0.0, rot_z))

    mat_list = [
        mats["vending_body"],  # 0 (vertex-color enabled retro painted enamel metal!)
        mats["gold_brass"],    # 1 (coin slot, metallic trim, caps)
    ]
    bm = bmesh.new()
    _init_white_vcol(bm)

    # Dimensions: 1.18m W x 1.98m H x 0.72m D (local -Y = front facing +Z Three.js)
    W, H, D = 1.18, 1.98, 0.72
    white = "#ffffff"
    enamel_red = "#bf2f20"
    dark_trim = "#22252b"
    chrome_dark = "#1c1f25"

    # 1. Leveling feet & base shadow kick-plinth
    for fx in (-0.48, 0.48):
        for fy in (-0.26, 0.26):
            _bm_add_cylinder(bm, 0.042, 0.045, 0.055, segments=8, center=(fx, fy, 0.027), mat_idx=0, color=chrome_dark)
    _bm_add_box(bm, (W - 0.06, D - 0.06, 0.09), center=(0.0, 0.0, 0.095), mat_idx=0, color=dark_trim)

    # 2. Sculpted main retro enamel cabinet built around the recessed upper display & lower dispense bay
    # Back core (y = -0.10 .. +0.36)
    _bm_add_box(bm, (W, 0.46, H - 0.14), center=(0.0, 0.13, 0.14 + (H - 0.14) * 0.5), mat_idx=0, bevel=0.022, color=white)
    # Left & Right full-height side cheeks enclosing the front showcase
    _bm_add_box(bm, (0.10, 0.26, H - 0.14), center=(-W * 0.5 + 0.05, -0.23, 0.14 + (H - 0.14) * 0.5), mat_idx=0, bevel=0.014, color=white)
    _bm_add_box(bm, (0.10, 0.26, H - 0.14), center=(W * 0.5 - 0.05, -0.23, 0.14 + (H - 0.14) * 0.5), mat_idx=0, bevel=0.014, color=white)
    # Middle solid front fascia between display window (z=0.96) and bottom dispense tray (z=0.46)
    _bm_add_box(bm, (W - 0.16, 0.25, 0.50), center=(0.0, -0.23, 0.71), mat_idx=0, color=white)
    # Lower apron around dispense chute (left/right cheeks + bottom sill)
    _bm_add_box(bm, (0.20, 0.24, 0.34), center=(-0.44, -0.23, 0.30), mat_idx=0, color=white)
    _bm_add_box(bm, (0.20, 0.24, 0.34), center=(0.44, -0.23, 0.30), mat_idx=0, color=white)
    _bm_add_box(bm, (W - 0.16, 0.24, 0.09), center=(0.0, -0.23, 0.175), mat_idx=0, color=white)
    # Retro Vermilion Red Crown Header (+0.004m Z offset -> top at z=1.984m, zero z-fighting with 1.980m body!)
    _bm_add_box(bm, (W + 0.015, D + 0.015, 0.17), center=(0.0, 0.0, 1.899), mat_idx=0, bevel=0.020, color=enamel_red)
    _bm_add_box(bm, (W + 0.01, 0.04, 0.065), center=(0.0, -0.352, 0.915), mat_idx=0, color=enamel_red)
    # Dark recessed interior showcase surround & slim inner chrome trim behind showcase plane (y=-0.320)
    _bm_add_box(bm, (0.98, 0.02, 0.85), center=(0.0, -0.305, 1.385), mat_idx=0, color=dark_trim)
    for sx_b in (-0.48, 0.48):
        _bm_add_box(bm, (0.022, 0.045, 0.85), center=(sx_b, -0.328, 1.385), mat_idx=0, color=chrome_dark)
    for sz_b in (0.968, 1.802):
        _bm_add_box(bm, (0.98, 0.045, 0.020), center=(0.0, -0.328, sz_b), mat_idx=0, color=chrome_dark)

    # 3. Interactive Control Cluster (right mid-panel: coin slot, bill acceptor, return lever, return cup)
    _bm_add_box(bm, (0.34, 0.035, 0.34), center=(0.30, -0.365, 0.70), mat_idx=0, color=chrome_dark)
    # Coin slot disc & vertical slit
    _bm_add_cylinder(bm, 0.026, 0.026, 0.024, segments=10, center=(0.39, -0.382, 0.78), rot=(math.pi * 0.5, 0.0, 0.0), mat_idx=1)
    # Bill acceptor bezel
    _bm_add_box(bm, (0.12, 0.028, 0.042), center=(0.24, -0.382, 0.77), mat_idx=0, color=dark_trim)
    # Digital price display window
    _bm_add_box(bm, (0.11, 0.020, 0.036), center=(0.24, -0.380, 0.83), mat_idx=0, color=enamel_red)
    # Coin return lever & recessed coin return cup
    _bm_add_box(bm, (0.045, 0.036, 0.022), center=(0.39, -0.386, 0.71), mat_idx=1)
    _bm_add_box(bm, (0.11, 0.045, 0.095), center=(0.34, -0.362, 0.60), mat_idx=0, color=dark_trim)
    # Decorative retro typography badge on left mid-panel
    _bm_add_box(bm, (0.42, 0.024, 0.16), center=(-0.22, -0.360, 0.72), mat_idx=0, color=enamel_red)
    _bm_add_box(bm, (0.34, 0.026, 0.08), center=(-0.22, -0.366, 0.72), mat_idx=0, color=white)

    # 5. Recessed Bottom Dispense Tray & Angled Push-Flap Door
    _bm_add_box(bm, (0.70, 0.24, 0.28), center=(0.0, -0.22, 0.34), mat_idx=0, color=dark_trim)
    # Angled dark hinged push-flap with silver grip bar
    _bm_add_box(bm, (0.64, 0.022, 0.22), center=(0.0, -0.33, 0.36), rot=(math.radians(14.0), 0.0, 0.0), mat_idx=0, color=chrome_dark)
    _bm_add_box(bm, (0.56, 0.028, 0.024), center=(0.0, -0.348, 0.30), mat_idx=1)

    # Side subtle ventilation louver slats
    for lv in range(4):
        _bm_add_box(bm, (0.02, 0.34, 0.018), center=(-W * 0.5 - 0.004, 0.08, 0.28 + lv * 0.048), mat_idx=0, color=dark_trim)

    # 6. Authentic Side Bottle/Can Recycle Bin (local x = +0.84m)
    bx_bin = 0.84
    _bm_add_box(bm, (0.42, 0.48, 0.64), center=(bx_bin, 0.04, 0.32), mat_idx=0, bevel=0.022, color="#d8d4ca")
    # Sloped hooded top in retro vermilion + twin circular CAN / PET throw-in openings
    hood_secs = [
        [(bx_bin - 0.21, -0.20, 0.64), (bx_bin + 0.21, -0.20, 0.64), (bx_bin + 0.21, 0.28, 0.64), (bx_bin - 0.21, 0.28, 0.64)],
        [(bx_bin - 0.20, -0.19, 0.76), (bx_bin + 0.20, -0.19, 0.76), (bx_bin + 0.20, 0.27, 0.86), (bx_bin - 0.20, 0.27, 0.86)],
        [(bx_bin - 0.16, -0.12, 0.84), (bx_bin + 0.16, -0.12, 0.84), (bx_bin + 0.16, 0.24, 0.88), (bx_bin - 0.16, 0.24, 0.88)],
    ]
    _bm_add_loft(bm, hood_secs, mat_idx=0, cap_start=True, cap_end=True, color=enamel_red)
    for hx in (bx_bin - 0.095, bx_bin + 0.095):
        _bm_add_cylinder(
            bm,
            0.056,
            0.056,
            0.030,
            segments=12,
            center=(hx, -0.12, 0.795),
            rot=(math.radians(38.0), 0.0, 0.0),
            mat_idx=0,
            color=dark_trim,
        )

    _finalize_object(bm, "Vending_Machine_Sculpt", mat_list, root, sharp_angle_deg=45.0, uv_scale=1.0)

    # Single-pane low-alpha display glass at y=-0.348 (alpha=0.14, roughness=0.08 -> specular glints without fogging!)
    bm_glass = bmesh.new()
    _init_white_vcol(bm_glass)
    g_hw, g_hh = 0.49, 0.42
    g_verts = [
        bm_glass.verts.new((-g_hw, -0.348, 1.38 - g_hh)),
        bm_glass.verts.new((g_hw, -0.348, 1.38 - g_hh)),
        bm_glass.verts.new((g_hw, -0.348, 1.38 + g_hh)),
        bm_glass.verts.new((-g_hw, -0.348, 1.38 + g_hh)),
    ]
    g_face = bm_glass.faces.new(g_verts)
    g_face.material_index = 0
    _paint_faces(bm_glass, [g_face], white)
    _finalize_object(
        bm_glass,
        "Vending_Showcase_Glass",
        [mats["glass_vending"]],
        root,
        sharp_angle_deg=60.0,
        recalc_normals=False,
    )

    # Crisp UV0-mapped glowing drink showcase plane (0.94m W x 0.82m H at y=-0.320, z=1.385)
    # + upper glowing warm ivory marquee strip (single Mat_JP_Detail_Emissive draw call, ZERO vertex colors!)
    atlas_uv = _load_japan_atlas_uv()
    bm_em = bmesh.new()
    sh_hw, sh_hh = 0.47, 0.41
    # Viewing -Y front from outside: -X is LEFT (uMin), +X is RIGHT (uMax), -Z is BOTTOM (vMin), +Z is TOP (vMax)
    _bm_add_uv_quad(
        bm_em,
        [
            (-sh_hw, -0.320, 1.385 - sh_hh),
            (sh_hw, -0.320, 1.385 - sh_hh),
            (sh_hw, -0.320, 1.385 + sh_hh),
            (-sh_hw, -0.320, 1.385 + sh_hh),
        ],
        atlas_uv["vending_showcase"],
        mat_idx=0,
    )
    # Upper warm glowing marquee strip mapped to clean warm-ivory upper strip of washi_chochin
    wu0, wv0, wu1, wv1 = atlas_uv["washi_chochin"]
    marquee_uv = (
        wu0 + 0.08 * (wu1 - wu0),
        wv0 + 0.91 * (wv1 - wv0),
        wu0 + 0.92 * (wu1 - wu0),
        wv0 + 0.97 * (wv1 - wv0),
    )
    _bm_add_uv_box(
        bm_em,
        (0.86, 0.022, 0.075),
        marquee_uv,
        center=(0.0, -0.362, 1.895),
        mat_idx=0,
    )
    # Transform emissive geometry into exact world position matching root's pivot + -28 deg rotation
    xf_world = _xf_matrix(tuple(pivot_bl), (0.0, 0.0, rot_z))
    bmesh.ops.transform(bm_em, matrix=xf_world, verts=list(bm_em.verts))
    em_vending = _finalize_object(
        bm_em,
        "Emissive_JP_Vending_Display",
        [mats["detail_emissive"]],
        groups["Japan_Emissive"],
        sharp_angle_deg=60.0,
        recalc_normals=False,
    )

    # Rotated collider covering vending machine + side recycle bin
    # Local combined center is (+0.22, 0.0, 0.0) in Blender -> rotate by rot_z
    off_local = Vector((0.22, 0.0, 0.0))
    off_world_bl = Euler((0.0, 0.0, rot_z), "XYZ").to_matrix() @ off_local
    col_pos_three = blender_to_three(pivot_bl + off_world_bl + Vector((0.0, 0.0, 1.0)))
    _add_collider_box(
        "Col_Vending_Machine",
        col_pos_three,
        (1.68, 2.0, 0.82),
        groups["Col_Japan_Blockers"],
        mats["basalt_dark"],
        rot_y_rad=rot_z,
    )

    return root, [em_vending]


# ---------------------------------------------------------------------------
# Landmark 3: Prop_Jizo_Shrine at [-11.8, 0.0, 10.2]
# ---------------------------------------------------------------------------


def _build_jizo_shrine(
    pivot_three: tuple[float, float, float],
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, list[bpy.types.Object]]:
    pivot_bl = three_to_blender(pivot_three)
    # Face +X/+Z toward Torii Plaza & South-West path (~+40 deg around Y/Z)
    rot_z = rot_z_for_three_dir(0.65, 0.76)
    root = _create_empty("Prop_Jizo_Shrine", pivot_bl, groups["Japan_Static"], rot_euler=(0.0, 0.0, rot_z))

    mat_list = [
        mats["stone_mossy"],   # 0
        mats["basalt_dark"],   # 1
        mats["cloth_red"],     # 2 (yodarekake bib & cap)
        mats["cedar_dark"],    # 3 (hokora posts & bargeboards)
        mats["hinoki"],        # 4 (rafters & altar shelf)
        mats["kawara"],        # 5 (hokora roof tiles)
        mats["gold_brass"],    # 6 (gable accent)
        mats["bamboo_green"],  # 7 (flower tubes)
        mats["vending_body"],  # 8 (white rice & orange tangerine offering!)
        mats["moss_ground"],   # 9 (mossy cushion atop boulder pedestal)
    ]
    bm = bmesh.new()
    _init_white_vcol(bm)

    # 1. Sculpted mossy boulder pedestal with flat altar shelf at z = 0.42m
    _bm_add_boulder(
        bm,
        (0.68, 0.58, 0.44),
        center=(0.0, 0.02, 0.16),
        seed=17,
        subdivisions=2,
        flat_top_z=0.26,
        flat_bottom_z=-0.22,
        mat_idx=0,
        moss_mat_idx=9,
    )
    # Flat chiseled dark-basalt altar top slab at z = 0.36..0.42m
    _bm_add_box(bm, (0.96, 0.78, 0.065), center=(0.0, 0.0, 0.39), mat_idx=1, bevel=0.016)

    # 2. Sculpted Mossy Granite Jizo Bosatsu Statue matching kitsune_jizo_sculpture_ref.png
    # Total height: z = 0.42 .. 1.21m (fits cleanly under 1.44m hokora shelter beams!)
    jz0 = 0.42
    j_cy = 0.040

    # 2a. Carved Multi-Petal Lotus Pedestal (renge-za, z = jz0 .. jz0 + 0.135m)
    rendai_core = [
        (0.145, jz0),
        (0.164, jz0 + 0.024),
        (0.205, jz0 + 0.068),
        (0.202, jz0 + 0.118),
        (0.188, jz0 + 0.132),
    ]
    _bm_add_lathe(bm, rendai_core, segments=16, center=(0.0, j_cy, 0.0), mat_idx=0, cap_bottom=True, cap_top=True)
    # Ring of 10 smooth sculpted overlapping granite lotus petals with pointed upturned tips
    n_petals = 10
    for pi in range(n_petals):
        p_ang = (2.0 * math.pi * pi) / n_petals
        ca_p, sa_p = math.cos(p_ang), math.sin(p_ang)
        tx_p, ty_p = -sa_p, ca_p
        petal_specs = (
            (0.158, 0.018, 0.044, 0.016),  # (r_out, z_rel, half_arc_w, thick)
            (0.228, 0.062, 0.066, 0.024),
            (0.234, 0.106, 0.052, 0.020),
            (0.212, 0.138, 0.014, 0.012),
        )
        p_secs: list[list[tuple[float, float, float]]] = []
        for r_out, z_r, hw_p, th_p in petal_specs:
            r_in = r_out - th_p
            # 5 smooth outer arc points (soft sculpted convex belly) + 3 inner points
            ring_p = []
            for s_u in (-1.0, -0.5, 0.0, 0.5, 1.0):
                bulge = 0.013 * (1.0 - s_u * s_u)
                r_pt = r_out + bulge
                px_p = ca_p * r_pt + tx_p * (s_u * hw_p)
                py_p = j_cy + sa_p * r_pt + ty_p * (s_u * hw_p)
                ring_p.append((px_p, py_p, jz0 + z_r))
            for s_u in (0.75, 0.0, -0.75):
                px_p = ca_p * r_in + tx_p * (s_u * hw_p)
                py_p = j_cy + sa_p * r_in + ty_p * (s_u * hw_p)
                ring_p.append((px_p, py_p, jz0 + z_r))
            p_secs.append(ring_p)
        _bm_add_loft(bm, p_secs, mat_idx=0, cap_start=True, cap_end=True)

    # 2b. Standing Bare Stone Feet peeking cleanly from beneath monk robe hem
    for side in (-1.0, 1.0):
        _bm_add_sphere(
            bm,
            (0.036, 0.056, 0.022),
            center=(side * 0.054, j_cy - 0.095, jz0 + 0.146),
            rot=(0.0, 0.0, side * math.radians(-8.0)),
            u_segments=10,
            v_segments=5,
            mat_idx=0,
        )

    # 2c. Layered Draping Monk Robe (kesa) Body with Fluted Lower Hem & Catenary Front Drapes
    robe_stations = (
        # (z_rel, rx, ry_front, ry_back, y_shift, flute_amp)
        (0.142, 0.156, 0.120, 0.125, 0.000, 0.040),
        (0.210, 0.164, 0.128, 0.132, 0.000, 0.032),
        (0.295, 0.158, 0.126, 0.128, -0.004, 0.022),
        (0.385, 0.150, 0.122, 0.124, -0.005, 0.012),
        (0.465, 0.142, 0.116, 0.118, -0.005, 0.006),
        (0.518, 0.122, 0.098, 0.100, -0.004, 0.000),
        (0.556, 0.070, 0.070, 0.070, -0.006, 0.000),
    )
    robe_secs: list[list[tuple[float, float, float]]] = []
    n_robe_seg = 16
    for z_r, rx_r, ry_f, ry_b, dy_r, fl_a in robe_stations:
        sec_r = []
        for si in range(n_robe_seg):
            ang = (2.0 * math.pi * si) / n_robe_seg
            ca, sa = math.cos(ang), math.sin(ang)
            flute = 1.0 + fl_a * math.cos(6.0 * ang)
            ry_use = ry_f if sa < 0.0 else ry_b
            sec_r.append((ca * rx_r * flute, j_cy + dy_r + sa * ry_use * flute, jz0 + z_r))
        robe_secs.append(sec_r)
    _bm_add_loft(bm, robe_secs, mat_idx=0, cap_start=True, cap_end=True)

    # 3 Curved U-shaped Concentric Front Robe Drapery Folds across chest/belly (smooth 8-seg tubes)
    for z_hi, z_lo, span_x, y_off in (
        (0.395, 0.352, 0.102, -0.124),
        (0.342, 0.296, 0.110, -0.128),
        (0.285, 0.238, 0.114, -0.130),
    ):
        fold_pts = []
        for k in range(9):
            u = -1.0 + 2.0 * k / 8.0
            fx = u * span_x
            fz_f = jz0 + z_lo + (z_hi - z_lo) * (u * u)
            fy_f = j_cy + y_off + 0.036 * (u * u)
            fold_pts.append((fx, fy_f, fz_f))
        _bm_add_tube(bm, fold_pts, 0.015, segments=8, mat_idx=0)

    # 2d. Silky-Smooth Sloping Monk Shoulders & Layered Draping Robe Sleeves (12 radial segs < 48 deg!)
    for side in (-1.0, 1.0):
        # Smooth sloping shoulder flowing seamlessly down into hanging draped bell-sleeve
        sleeve_specs = (
            # (x_c, y_c, z_r, rx, ry)
            (side * 0.088, j_cy + 0.002, 0.532, 0.034, 0.056),  # smoothly tucked into sloping neck/shoulder
            (side * 0.128, j_cy - 0.006, 0.495, 0.048, 0.072),  # gently rounded monk shoulder
            (side * 0.152, j_cy - 0.020, 0.425, 0.052, 0.086),  # upper arm drape
            (side * 0.156, j_cy - 0.024, 0.330, 0.050, 0.094),  # wide draped mid-sleeve
            (side * 0.148, j_cy - 0.016, 0.235, 0.044, 0.086),  # lower sleeve cascade
            (side * 0.138, j_cy - 0.008, 0.185, 0.032, 0.064),  # soft tapered sleeve cuff hem
        )
        sl_secs: list[list[tuple[float, float, float]]] = []
        for sx_c, sy_c, sz_r, srx, sry in sleeve_specs:
            ring_s = []
            for ki in range(12):
                a = (2.0 * math.pi * ki) / 12.0
                ring_s.append((sx_c + math.cos(a) * srx, sy_c + math.sin(a) * sry, jz0 + sz_r))
            sl_secs.append(ring_s)
        _bm_add_loft(bm, sl_secs, mat_idx=0, cap_start=True, cap_end=True)

        # Smooth draped front sleeve lapel fold tucked naturally along robe & inner sleeve
        _bm_add_tube(
            bm,
            [
                (side * 0.088, j_cy - 0.098, jz0 + 0.415),
                (side * 0.106, j_cy - 0.100, jz0 + 0.348),
                (side * 0.122, j_cy - 0.092, jz0 + 0.268),
                (side * 0.130, j_cy - 0.078, jz0 + 0.195),
            ],
            [0.018, 0.021, 0.020, 0.015],
            segments=10,
            mat_idx=0,
        )

        # Smooth sleeve-wrapped forearm angling gently forward into clasped gassho hands
        _bm_add_tube(
            bm,
            [
                (side * 0.142, j_cy - 0.025, jz0 + 0.422),
                (side * 0.122, j_cy - 0.072, jz0 + 0.398),
                (side * 0.082, j_cy - 0.118, jz0 + 0.402),
                (side * 0.034, j_cy - 0.148, jz0 + 0.425),
            ],
            [0.044, 0.040, 0.034, 0.026],
            segments=10,
            mat_idx=0,
        )

    # 2e. Smooth Sculpted Clasped Gassho Prayer Hands (twin pressed palms + tapered fingers in front of bib!)
    for side in (-1.0, 1.0):
        hand_specs = (
            # (x_off, y_c, z_r, rx, ry)
            (side * 0.017, j_cy - 0.160, 0.416, 0.019, 0.030),
            (side * 0.018, j_cy - 0.168, 0.448, 0.020, 0.034),
            (side * 0.016, j_cy - 0.168, 0.480, 0.017, 0.030),
            (side * 0.012, j_cy - 0.162, 0.506, 0.012, 0.022),
            (side * 0.005, j_cy - 0.156, 0.524, 0.006, 0.012),
        )
        h_secs: list[list[tuple[float, float, float]]] = []
        for hx_c, hy_c, hz_r, hrx, hry in hand_specs:
            ring_h = []
            for ki in range(10):
                a = (2.0 * math.pi * ki) / 10.0
                px_h = hx_c + math.cos(a) * hrx
                if side > 0.0:
                    px_h = max(0.001, px_h)
                else:
                    px_h = min(-0.001, px_h)
                ring_h.append((px_h, hy_c + math.sin(a) * hry, jz0 + hz_r))
            h_secs.append(ring_h)
        _bm_add_loft(bm, h_secs, mat_idx=0, cap_start=True, cap_end=True)

    # 2f. Serene Rounded Stone Head with Soft Cheeks, Peaceful Closed Eyelids, Brows, Nose, Smile & Urna
    head_c = (0.0, j_cy - 0.006, jz0 + 0.652)
    prev_f_head = set(bm.faces)
    _bm_add_sphere(bm, (0.100, 0.104, 0.112), center=head_c, u_segments=18, v_segments=12, mat_idx=0)
    head_verts = list({v for f in bm.faces if f not in prev_f_head for v in f.verts})
    for v in head_verts:
        lx = v.co.x - head_c[0]
        ly = v.co.y - head_c[1]
        lz = v.co.z - head_c[2]
        # Soft plump Jizo cheeks on lower-front face + gently tapered serene chin
        if ly < 0.0 and -0.065 < lz < 0.005:
            cheek = math.exp(-((abs(lx) - 0.052) / 0.042) ** 2) * math.exp(-((lz + 0.025) / 0.036) ** 2)
            v.co.y -= 0.009 * cheek
            v.co.x += (0.006 if lx >= 0.0 else -0.006) * cheek
        if lz < -0.065:
            v.co.x *= 0.90
    # Soft sculpted nose bridge, gentle serene smile & forehead urna dot
    _bm_add_sphere(bm, (0.011, 0.016, 0.020), center=(0.0, head_c[1] - 0.102, jz0 + 0.644), u_segments=8, v_segments=5, mat_idx=0)
    _bm_add_sphere(bm, (0.022, 0.012, 0.008), center=(0.0, head_c[1] - 0.098, jz0 + 0.612), u_segments=8, v_segments=4, mat_idx=0)
    _bm_add_sphere(bm, (0.007, 0.007, 0.007), center=(0.0, head_c[1] - 0.100, jz0 + 0.684), u_segments=8, v_segments=4, mat_idx=0)
    for side in (-1.0, 1.0):
        # Gentle arched upper brow ridge
        _bm_add_tube(
            bm,
            [
                (side * 0.012, head_c[1] - 0.098, jz0 + 0.666),
                (side * 0.036, head_c[1] - 0.096, jz0 + 0.674),
                (side * 0.060, head_c[1] - 0.084, jz0 + 0.666),
            ],
            0.0045,
            segments=6,
            mat_idx=0,
        )
        # Peaceful downward-curved closed eyelid crescent directly beneath brow
        _bm_add_tube(
            bm,
            [
                (side * 0.016, head_c[1] - 0.100, jz0 + 0.654),
                (side * 0.036, head_c[1] - 0.099, jz0 + 0.648),
                (side * 0.056, head_c[1] - 0.088, jz0 + 0.653),
            ],
            0.0038,
            segments=6,
            mat_idx=0,
        )
        # Elongated carved Buddha ears with outer rim & soft rounded earlobe
        _bm_add_sphere(
            bm,
            (0.020, 0.026, 0.046),
            center=(side * 0.099, head_c[1] + 0.006, jz0 + 0.642),
            rot=(0.0, side * math.radians(-8.0), 0.0),
            u_segments=10,
            v_segments=6,
            mat_idx=0,
        )
        _bm_add_sphere(
            bm,
            (0.015, 0.017, 0.019),
            center=(side * 0.096, head_c[1] + 0.004, jz0 + 0.598),
            u_segments=8,
            v_segments=5,
            mat_idx=0,
        )

    # Carved circular stone halo (kohai) rising gently behind Jizo's shoulders & head
    _bm_add_cylinder(
        bm,
        0.24,
        0.24,
        0.040,
        segments=24,
        center=(0.0, 0.215, jz0 + 0.54),
        rot=(math.pi * 0.5, 0.0, 0.0),
        mat_idx=0,
    )

    # 3. Sculpted Knitted Vermilion Red Beanie (Amiboshi) with Rolled Ribbed Cuff & Softly Folded Bib!
    # 3a. Knitted Red Beanie perched high & gently back on Jizo's crown (revealing forehead urna & brows!)
    cap_tilt = math.radians(16.0)
    cap_xf = _xf_matrix((0.0, head_c[1] + 0.012, jz0 + 0.728), (cap_tilt, 0.0, 0.0))
    n_knit = 24
    # Domed knitted crown with subtle radial knit-rib modulation
    crown_prof = (
        (0.102, -0.002),
        (0.101, 0.024),
        (0.088, 0.052),
        (0.060, 0.074),
        (0.020, 0.086),
    )
    crown_secs: list[list[tuple[float, float, float]]] = []
    for r_c, z_c in crown_prof:
        ring_c = []
        for ki in range(n_knit):
            a = (2.0 * math.pi * ki) / n_knit
            rib = 1.0 + 0.016 * (1.0 if ki % 2 == 0 else -1.0)
            p_c = cap_xf @ Vector((math.cos(a) * r_c * rib, math.sin(a) * r_c * 1.04 * rib, z_c))
            ring_c.append((p_c.x, p_c.y, p_c.z))
        crown_secs.append(ring_c)
    _bm_add_loft(bm, crown_secs, mat_idx=2, cap_start=False, cap_end=True)

    # Thick rolled ribbed knitted cuff brim sitting high above forehead urna & brows
    cuff_prof = (
        (0.098, -0.018),
        (0.112, -0.012),
        (0.116, 0.004),
        (0.112, 0.020),
        (0.100, 0.026),
    )
    cuff_secs: list[list[tuple[float, float, float]]] = []
    for r_cf, z_cf in cuff_prof:
        ring_cf = []
        for ki in range(n_knit):
            a = (2.0 * math.pi * ki) / n_knit
            rib = 1.0 + 0.032 * (1.0 if ki % 2 == 0 else -1.0)
            p_cf = cap_xf @ Vector((math.cos(a) * r_cf * rib, math.sin(a) * r_cf * 1.04 * rib, z_cf))
            ring_cf.append((p_cf.x, p_cf.y, p_cf.z))
        cuff_secs.append(ring_cf)
    _bm_add_loft(bm, cuff_secs, mat_idx=2, cap_start=True, cap_end=True)

    # 3b. Softly Folded Vermilion Cloth Bib (Yodarekake) with Rounded Curved Hem & Rear Bow Knot!
    _bm_add_lathe(
        bm,
        [(0.086, jz0 + 0.542), (0.092, jz0 + 0.556), (0.080, jz0 + 0.570)],
        segments=16,
        center=(0.0, j_cy - 0.006, 0.0),
        mat_idx=2,
        cap_bottom=True,
        cap_top=True,
    )
    # Soft rounded scalloped-hem front cloth apron sitting cleanly BEHIND gassho hands & OUTSIDE chest!
    bib_secs: list[list[tuple[float, float, float]]] = []
    for ri in range(5):
        t = ri / 4.0
        # Soft U-rounded taper toward bottom hem (eliminates blocky square corners!)
        ang_span = math.radians(48.0 - 12.0 * (t ** 1.6))
        rad = 0.096 + 0.056 * t
        ring_front = []
        ring_back = []
        for si in range(9):
            u = -1.0 + 2.0 * si / 8.0
            a = -math.pi * 0.5 + u * ang_span
            # Curved rounded bottom hem: slightly longer in center, softly curved up at edges
            hem_curve = 0.026 * (u * u) * t
            z_bib = jz0 + 0.555 - 0.145 * t + hem_curve
            wave = 0.006 * math.cos(u * math.pi * 2.0) * t
            r_out = rad + wave
            r_in = r_out - 0.011
            ring_front.append((math.cos(a) * r_out, j_cy - 0.008 + math.sin(a) * r_out, z_bib))
            ring_back.append((math.cos(a) * r_in, j_cy - 0.008 + math.sin(a) * r_in, z_bib))
        bib_secs.append(ring_front + list(reversed(ring_back)))
    _bm_add_loft(bm, bib_secs, mat_idx=2, cap_start=True, cap_end=True)

    # Charming rear-side tied bow knot & twin ribbon tails peeking out at Jizo's right-rear shoulder!
    knot_c = (0.094, j_cy + 0.034, jz0 + 0.556)
    _bm_add_sphere(bm, (0.018, 0.018, 0.018), center=knot_c, u_segments=8, v_segments=5, mat_idx=2)
    _bm_add_tube(
        bm,
        [knot_c, (0.126, j_cy + 0.042, jz0 + 0.568), (0.134, j_cy + 0.052, jz0 + 0.548), knot_c],
        [0.008, 0.013, 0.012, 0.008],
        segments=7,
        mat_idx=2,
    )
    _bm_add_tube(
        bm,
        [knot_c, (0.116, j_cy + 0.062, jz0 + 0.520), (0.126, j_cy + 0.070, jz0 + 0.478)],
        [0.011, 0.012, 0.009],
        segments=7,
        mat_idx=2,
    )
    _bm_add_tube(
        bm,
        [knot_c, (0.092, j_cy + 0.076, jz0 + 0.515), (0.096, j_cy + 0.086, jz0 + 0.468)],
        [0.010, 0.011, 0.008],
        segments=7,
        mat_idx=2,
    )

    # 4. Mini Cedar Gabled Hokora Roof Shelter framing Jizo
    for sx in (-0.52, 0.52):
        for sy in (-0.36, 0.36):
            _bm_add_box(bm, (0.075, 0.075, 1.48), center=(sx, sy, 0.72), mat_idx=3)
            _bm_add_box(bm, (0.11, 0.11, 0.08), center=(sx, sy, 0.02), mat_idx=1)
    # Top tie beams + side & back lattice rails
    _bm_add_box(bm, (1.16, 0.08, 0.085), center=(0.0, -0.36, 1.44), mat_idx=3)
    _bm_add_box(bm, (1.16, 0.08, 0.085), center=(0.0, 0.36, 1.44), mat_idx=3)
    for sx in (-0.52, 0.52):
        _bm_add_box(bm, (0.075, 0.82, 0.08), center=(sx, 0.0, 1.44), mat_idx=3)
        _bm_add_box(bm, (0.04, 0.66, 0.05), center=(sx, 0.0, 0.78), mat_idx=4)
    # Back hinoki planked screen behind halo
    _bm_add_box(bm, (0.98, 0.032, 0.96), center=(0.0, 0.35, 0.92), mat_idx=4)
    # Curved Japanese gabled kawara tile roof
    _add_curved_gabled_roof(
        bm,
        width_x=1.48,
        depth_y=1.22,
        eave_z=1.45,
        ridge_z=1.94,
        sori_lift=0.05,
        tile_idx=5,
        hinoki_idx=4,
        cedar_idx=3,
        gold_idx=6,
        n_ribs=5,
        n_rafters=5,
        ridge_axis="X",
    )

    # 5. Two Tiny Offering Bowls (rice & tangerine) + Bamboo Flower Tubes on Front Altar Ledge
    for ox, content_col in ((-0.26, "#f5f2ea"), (0.26, "#f2941e")):
        bowl_prof = [(0.036, jz0), (0.054, jz0 + 0.022), (0.062, jz0 + 0.052), (0.052, jz0 + 0.052)]
        _bm_add_lathe(bm, bowl_prof, segments=12, center=(ox, -0.26, 0.0), mat_idx=1, cap_bottom=True, cap_top=True)
        _bm_add_sphere(bm, (0.040, 0.040, 0.032), center=(ox, -0.26, jz0 + 0.056), u_segments=10, v_segments=6, mat_idx=8, color=content_col)
    for fx in (-0.39, 0.39):
        _bm_add_cylinder(bm, 0.024, 0.026, 0.14, segments=8, center=(fx, -0.22, jz0 + 0.07), mat_idx=7)

    # 6. Companion Warm Stone Lantern at EXACT world [-11.0, 0.0, 10.8] (fire-box Y = 1.10m)
    # Convert world lantern position into Prop_Jizo_Shrine's rotated local space
    lantern_world_bl = three_to_blender((-11.0, 0.0, 10.8))
    inv_rot = Euler((0.0, 0.0, -rot_z), "XYZ").to_matrix()
    lantern_local_bl = inv_rot @ (lantern_world_bl - pivot_bl)

    bm_em = bmesh.new()
    _add_kasuga_lantern(
        bm,
        bm_em,
        (lantern_local_bl.x, lantern_local_bl.y, lantern_local_bl.z),
        firebox_z_rel=1.10,
        scale=0.78,
        stone_idx=0,
        basalt_idx=1,
        em_idx=0,
    )
    # Transform emissive core into world coordinates under Japan_Emissive
    xf_world = _xf_matrix(tuple(pivot_bl), (0.0, 0.0, rot_z))
    bmesh.ops.transform(bm_em, matrix=xf_world, verts=list(bm_em.verts))
    em_jizo = _finalize_object(
        bm_em,
        "Emissive_JP_Lantern_Jizo",
        [mats["em_lantern"]],
        groups["Japan_Emissive"],
        sharp_angle_deg=55.0,
    )

    _finalize_object(bm, "Jizo_Shrine_Sculpt", mat_list, root, sharp_angle_deg=48.0, uv_scale=1.0)

    # Colliders for hokora & companion stone lantern
    px, py, pz = pivot_three
    _add_collider_boxes_merged(
        "Col_Jizo_Blockers",
        [
            ((px, py + 0.95, pz), (1.36, 1.90, 1.18), rot_z),
            ((-11.0, 0.80, 10.8), (0.58, 1.60, 0.58), 0.0),
        ],
        groups["Col_Japan_Blockers"],
        mats["basalt_dark"],
    )

    return root, [em_jizo]


# ---------------------------------------------------------------------------
# Landmark 4: Prop_Tea_Pavilion at [13.4, 0.0, 5.2] (facing -X toward Bridge)
# ---------------------------------------------------------------------------


def _build_tea_pavilion(
    pivot_three: tuple[float, float, float],
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, list[bpy.types.Object]]:
    pivot_bl = three_to_blender(pivot_three)
    # Keep pavilion aligned cleanly to world axes (facing -X toward Koi Pond & Taiko-bashi Bridge!)
    root = _create_empty("Prop_Tea_Pavilion", pivot_bl, groups["Japan_Static"])

    mat_list = [
        mats["cedar_dark"],    # 0 (posts, fascia, chabudai, kumiko waist, tatami borders)
        mats["hinoki"],        # 1 (engawa veranda planks, kumiko lattice, exposed rafters)
        mats["tatami"],        # 2 (woven igusa reed inlay)
        mats["kawara"],        # 3 (curved hipped roof tiles)
        mats["basalt_dark"],   # 4 (submerged piers, stepping stones, chawan bowl, cast-iron tetsubin)
        mats["gold_brass"],    # 5 (post collars, roof finial, chochin hook, teapot knob)
        mats["cloth_red"],     # 6 (zabuton cushion 1)
        mats["bamboo_dry"],    # 7 (chasen matcha whisk)
        mats["vending_body"],  # 8 (frothy green matcha tea & ceramic teacups)
        mats["moss_ground"],   # 9 (stepping stone moss accent)
    ]
    bm = bmesh.new()
    _init_white_vcol(bm)

    # Footprint: 3.80m deep along X (x in [-1.90, +1.90]) x 4.00m wide along Y (y in [-2.00, +2.00])
    # Floor deck top at EXACT z = 0.32m!
    half_x, half_y = 1.90, 2.00
    deck_top = 0.32

    # 1. Grounded Stilt Piers extending down to z = -0.60m (solidly seated even over Koi Pond!)
    for sx in (-1.68, 0.0, 1.68):
        for sy in (-1.78, 0.0, 1.78):
            _bm_add_box(bm, (0.24, 0.24, 0.72), center=(sx, sy, -0.24), mat_idx=4, bevel=0.018)
            _bm_add_box(bm, (0.14, 0.14, 0.26), center=(sx, sy, 0.12), mat_idx=0)
    # Structural under-deck beams & perimeter cedar fascia skirt (z = 0.18..0.315m)
    _bm_add_box(bm, (3.84, 4.04, 0.135), center=(0.0, 0.0, 0.245), mat_idx=0, bevel=0.012)

    # Warm Hinoki Engawa veranda planks framing the central 2.80m x 2.80m tatami inlay
    # West & East engawa plank borders (each 0.50m wide)
    for side in (-1.0, 1.0):
        for pi in range(4):
            px_p = side * (1.40 + 0.062 + pi * 0.124)
            _bm_add_box(bm, (0.118, 4.02, 0.022), center=(px_p, 0.0, deck_top - 0.011), mat_idx=1)
    # North & South engawa plank borders (each 0.60m wide, between x = -1.40..+1.40)
    # Rotate UV 90 deg so cedar plank seams run cleanly along X plank length!
    uv_layer_eng = _ensure_uv_layer(bm)
    tag_layer_eng = _ensure_explicit_uv_tag(bm)
    for side in (-1.0, 1.0):
        for pi in range(4):
            py_p = side * (1.40 + 0.075 + pi * 0.150)
            ns_faces = _bm_add_box(bm, (2.82, 0.142, 0.022), center=(0.0, py_p, deck_top - 0.011), mat_idx=1)
            for f in ns_faces:
                if abs(f.normal.z) > 0.7:
                    f[tag_layer_eng] = 1
                    for loop in f.loops:
                        co = loop.vert.co
                        loop[uv_layer_eng].uv = (co.y * 0.75, co.x * 0.75)

    # 2. Central 2.80m x 2.80m Woven Tatami Mat Inlay (5 pinwheel mats using Mat_JP_Detail_Atlas Q3!)
    # Outer dark heri frame
    _bm_add_box(bm, (2.82, 2.82, 0.016), center=(0.0, 0.0, deck_top - 0.006), mat_idx=0)
    # 5 tatami mats arranged in pinwheel (1.80 x 0.88 around a 0.88 x 0.88 center mat)
    # Dedicated UV0-mapped child mesh (Mat_JP_Detail_Atlas, ZERO vertex colors!) with dark-green heri along LONG axis
    atlas_uv = _load_japan_atlas_uv()
    tatami_rects = [
        (-0.46, 0.92, 1.80, 0.88),
        (0.92, 0.46, 0.88, 1.80),
        (0.46, -0.92, 1.80, 0.88),
        (-0.92, -0.46, 0.88, 1.80),
        (0.0, 0.0, 0.88, 0.88),
    ]
    bm_tatami = bmesh.new()
    for tx, ty, tw, td in tatami_rects:
        _bm_add_tatami_slab(
            bm_tatami,
            (tx, ty),
            tw,
            td,
            deck_top + 0.001,
            0.012,
            atlas_uv["tatami"],
            mat_idx=0,
        )
    _finalize_object(
        bm_tatami,
        "Tea_Tatami_Atlas",
        [mats["detail_atlas"]],
        root,
        sharp_angle_deg=48.0,
        recalc_normals=False,
    )

    # 3. Two Low Hand-Cleft Basalt Stepping Stones on the West side bridging from Taiko-bashi Bridge exit!
    # Bridge exits around world X = 11.8, Z = 4.8 -> local x = -1.60, y = +0.40 (in Blender, -z = +0.40!)
    # Wait: pivot is [13.4, 0.0, 5.2]. World [11.8, 0.32, 4.8] -> local Blender (-1.60, +0.40, +0.32)
    # Place 2 wide flat stepping stones just outside west deck edge (x = -2.15, y = +0.40 and x = -2.10, y = -0.55)
    _bm_add_boulder(
        bm,
        (0.42, 0.52, 0.24),
        center=(-2.12, 0.38, 0.14),
        seed=41,
        subdivisions=2,
        flat_top_z=0.14,
        flat_bottom_z=-0.58,
        mat_idx=4,
        moss_mat_idx=9,
        moss_z_thresh=0.92,
    )
    _bm_add_boulder(
        bm,
        (0.38, 0.44, 0.20),
        center=(-2.18, -0.42, 0.05),
        seed=47,
        subdivisions=2,
        flat_top_z=0.11,
        flat_bottom_z=-0.58,
        mat_idx=4,
        moss_mat_idx=9,
        moss_z_thresh=0.92,
    )

    # 4. Four Dark-Cedar Corner Posts, Tie Beams & Subtle East-Side Kumiko Lattice Screen
    post_h = 2.24
    post_z0 = deck_top
    post_top = post_z0 + post_h  # 2.56m
    for sx in (-1.68, 1.68):
        for sy in (-1.78, 1.78):
            _bm_add_box(bm, (0.15, 0.15, post_h), center=(sx, sy, post_z0 + post_h * 0.5), mat_idx=0, bevel=0.012)
            # Brass base shoe & top tie bracket collar
            _bm_add_box(bm, (0.175, 0.175, 0.10), center=(sx, sy, post_z0 + 0.05), mat_idx=5, bevel=0.008)
            _bm_add_box(bm, (0.28, 0.28, 0.09), center=(sx, sy, post_top - 0.04), mat_idx=0, bevel=0.010)
    # Perimeter eave tie beams (keta) + central interior ridge tie beam (for Chochin lantern!)
    for sy in (-1.78, 1.78):
        _bm_add_box(bm, (3.92, 0.13, 0.14), center=(0.0, sy, post_top - 0.04), mat_idx=0, bevel=0.010)
    for sx in (-1.68, 1.68):
        _bm_add_box(bm, (0.13, 4.12, 0.14), center=(sx, 0.0, post_top - 0.04), mat_idx=0, bevel=0.010)
    # Central cross tie-beam at z = 2.66m holding the hanging Chochin paper lantern
    _bm_add_box(bm, (3.44, 0.11, 0.12), center=(0.0, 0.0, 2.66), mat_idx=0, bevel=0.008)

    # Subtle East-Side Geometric Kumiko Lattice Screen (x = +1.68m, open airy view + circular moon frame)
    kx = 1.68
    # Low solid dark-cedar waist dado panel (z = 0.32..0.88m)
    _bm_add_box(bm, (0.06, 3.42, 0.56), center=(kx, 0.0, deck_top + 0.28), mat_idx=0, bevel=0.006)
    _bm_add_box(bm, (0.09, 3.46, 0.055), center=(kx, 0.0, deck_top + 0.56), mat_idx=1, bevel=0.006)
    # Airy vertical & horizontal Hinoki kumiko lattice mullions (z = 0.88..2.46m)
    for ki in range(11):
        ky = -1.50 + ki * 0.30
        _bm_add_box(bm, (0.028, 0.024, 1.56), center=(kx, ky, 1.67), mat_idx=1)
    for hz in (1.18, 1.48, 1.78, 2.08, 2.38):
        _bm_add_box(bm, (0.028, 3.40, 0.024), center=(kx, 0.0, hz), mat_idx=1)
    # Iconic central circular marumado (moon-window) wooden ring inlaid in the East screen
    moon_pts = [(kx - 0.018, math.cos(a) * 0.56, 1.68 + math.sin(a) * 0.56) for a in [2.0 * math.pi * i / 20 for i in range(21)]]
    _bm_add_tube(bm, moon_pts, 0.032, segments=6, mat_idx=0, cap_start=False, cap_end=False)

    # Low open veranda railing along South edge (y = -1.78) only, keeping West & North paths wide open
    _bm_add_box(bm, (3.24, 0.065, 0.055), center=(0.0, -1.78, deck_top + 0.42), mat_idx=0, bevel=0.008)
    for rx in (-0.84, 0.0, 0.84):
        _bm_add_box(bm, (0.055, 0.055, 0.42), center=(rx, -1.78, deck_top + 0.21), mat_idx=0)

    # 5. Authentic Curved Hipped Kawara Tile Roof (Yosemune) with Exposed Hinoki Rafters & Ridge Cap
    eave_rx, eave_ry = 2.52, 2.64
    ridge_half_y = 0.52  # short ridge along Y (parallel to pond/bridge)
    eave_z = 2.48
    ridge_z = 3.74
    # Build 5 concentric horizontal hipped rings from eave up to ridge with concave Japanese sori curve!
    roof_rings_top: list[list[tuple[float, float, float]]] = []
    roof_rings_bot: list[list[tuple[float, float, float]]] = []
    n_levels = 5

    def _hip_ring_pts(t: float, dz: float) -> list[tuple[float, float, float]]:
        rx = eave_rx * (1.0 - t) + 0.04 * t
        ry = eave_ry * (1.0 - t) + ridge_half_y * t
        z_base = eave_z + (ridge_z - eave_z) * (t ** 1.28)
        pts = []
        for side_i in range(4):
            for seg_i in range(4):
                s = -1.0 + 2.0 * (seg_i / 4.0)
                if side_i == 0:
                    x, y = rx, s * ry
                elif side_i == 1:
                    x, y = -s * rx, ry
                elif side_i == 2:
                    x, y = -rx, -s * ry
                else:
                    x, y = s * rx, -ry
                corner_f = ((abs(x) / max(0.05, rx)) * (abs(y) / max(0.05, ry))) ** 2.2
                sori = 0.18 * corner_f * ((1.0 - t) ** 1.6)
                pts.append((x, y, z_base + sori + dz))
        return pts

    for li in range(n_levels):
        t = li / (n_levels - 1)
        roof_rings_top.append(_hip_ring_pts(t, 0.045))
        roof_rings_bot.append(_hip_ring_pts(t, -0.045))

    hip_top_faces = _bm_add_loft(bm, roof_rings_top, mat_idx=3, cap_start=False, cap_end=True, close_ring=True)
    # Assign explicit slope-aligned Kawara tile UVs on all 4 curved hipped slopes (U parallel to each eave, V up slope!)
    uv_hip = _ensure_uv_layer(bm)
    tag_hip = _ensure_explicit_uv_tag(bm)
    hip_slope_scale = 0.90
    slope_len_x = math.hypot(eave_rx - 0.04, ridge_z - eave_z) / max(eave_rx - 0.04, 1e-4)
    slope_len_y = math.hypot(eave_ry - ridge_half_y, ridge_z - eave_z) / max(eave_ry - ridge_half_y, 1e-4)
    for f in hip_top_faces:
        if not f.is_valid:
            continue
        f[tag_hip] = 1
        fc = f.calc_center_median()
        # Determine which of the 4 hip quadrants (East/West vs North/South) this face belongs to
        nx_q = abs(fc.x) / max(eave_rx, 1e-4)
        ny_q = max(0.0, abs(fc.y) - ridge_half_y) / max(eave_ry - ridge_half_y, 1e-4)
        is_we_slope = nx_q >= ny_q
        for loop in f.loops:
            co = loop.vert.co
            if is_we_slope:
                u_m = co.y if fc.x >= 0.0 else -co.y
                v_m = max(0.0, eave_rx - abs(co.x)) * slope_len_x
            else:
                u_m = -co.x if fc.y >= 0.0 else co.x
                v_m = max(0.0, eave_ry - abs(co.y)) * slope_len_y
            loop[uv_hip].uv = (u_m * hip_slope_scale, v_m * hip_slope_scale)
    _bm_add_loft(bm, list(reversed(roof_rings_bot)), mat_idx=1, cap_start=True, cap_end=False, close_ring=True)
    _bm_add_loft(bm, [roof_rings_bot[0], roof_rings_top[0]], mat_idx=0, cap_start=False, cap_end=False, close_ring=True)

    # 4 sweeping hip ridges (kudari-mune) + upturned corner finials
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            hip_pts = []
            for li in range(n_levels):
                t = li / (n_levels - 1)
                rx = eave_rx * (1.0 - t) + 0.04 * t
                ry = eave_ry * (1.0 - t) + ridge_half_y * t
                z_base = eave_z + (ridge_z - eave_z) * (t ** 1.28)
                sori = 0.18 * ((1.0 - t) ** 1.6)
                hip_pts.append((sx * rx, sy * ry, z_base + sori + 0.075))
            _bm_add_tube(bm, hip_pts, 0.052, segments=5, mat_idx=3)
            _bm_add_box(bm, (0.11, 0.11, 0.12), center=(sx * eave_rx, sy * eave_ry, eave_z + 0.25), mat_idx=3)

    # Raised kawara tile ribs down West, East, North & South slopes + exposed Hinoki rafters
    for k in range(-2, 3):
        frac = k / 2.6
        for side in (-1.0, 1.0):
            pts_we = []
            for li in range(n_levels):
                t = li / (n_levels - 1)
                rx = eave_rx * (1.0 - t) + 0.04 * t
                ry = eave_ry * (1.0 - t) + ridge_half_y * t
                z_b = eave_z + (ridge_z - eave_z) * (t ** 1.28) + 0.18 * (abs(frac) ** 2.2) * ((1.0 - t) ** 1.6) + 0.058
                pts_we.append((side * rx, frac * ry, z_b))
            _bm_add_tube(bm, pts_we, 0.022, segments=4, mat_idx=3)
            p_in = Vector((side * 1.48, frac * 1.55, 2.74))
            p_out = Vector((side * 2.42, frac * 2.46, 2.47 + 0.12 * (abs(frac) ** 2.2)))
            _bm_add_tube(bm, [p_in, p_out], 0.024, segments=4, mat_idx=1)

    for k in range(-2, 3):
        frac = k / 2.6
        for side in (-1.0, 1.0):
            pts_ns = []
            for li in range(n_levels):
                t = li / (n_levels - 1)
                rx = eave_rx * (1.0 - t) + 0.04 * t
                ry = eave_ry * (1.0 - t) + ridge_half_y * t
                z_b = eave_z + (ridge_z - eave_z) * (t ** 1.28) + 0.18 * (abs(frac) ** 2.2) * ((1.0 - t) ** 1.6) + 0.058
                pts_ns.append((frac * rx, side * ry, z_b))
            _bm_add_tube(bm, pts_ns, 0.022, segments=4, mat_idx=3)
            p_in = Vector((frac * 1.45, side * 1.58, 2.74))
            p_out = Vector((frac * 2.34, side * 2.52, 2.47 + 0.12 * (abs(frac) ** 2.2)))
            _bm_add_tube(bm, [p_in, p_out], 0.024, segments=4, mat_idx=1)

    # Main ridge cap (omune) + onigawara end tiles + golden lotus finial (hoju)
    _bm_add_box(bm, (0.15, ridge_half_y * 2.25, 0.15), center=(0.0, 0.0, ridge_z + 0.08), mat_idx=3, bevel=0.020)
    for sy in (-1.0, 1.0):
        _bm_add_box(bm, (0.18, 0.09, 0.22), center=(0.0, sy * (ridge_half_y * 1.15), ridge_z + 0.14), mat_idx=3, bevel=0.014)
    _bm_add_lathe(
        bm,
        [(0.11, ridge_z + 0.15), (0.07, ridge_z + 0.22), (0.095, ridge_z + 0.30), (0.015, ridge_z + 0.42)],
        segments=10,
        center=(0.0, 0.0, 0.0),
        mat_idx=5,
        cap_top=True,
    )

    # 6. Hanging Glowing Washi Chochin Paper Lantern at EXACT world [13.4, 2.35, 5.2] (local [0, 0, 2.35]!)
    cz_ch = 2.35
    # Brass suspension rod from tie-beam (z=2.66) + dark cedar end collars & shoulder trim rings
    _bm_add_cylinder(bm, 0.010, 0.010, 0.10, segments=6, center=(0.0, 0.0, 2.61), mat_idx=5)
    _bm_add_cylinder(bm, 0.088, 0.078, 0.038, segments=16, center=(0.0, 0.0, cz_ch + 0.228), mat_idx=0)
    _bm_add_cylinder(bm, 0.078, 0.088, 0.038, segments=16, center=(0.0, 0.0, cz_ch - 0.228), mat_idx=0)
    # Slim dark shoulder accent rings leaving the central painted Enso & sumi-e pine band 100% unobstructed
    for dz_rib, r_rib in ((-0.172, 0.118), (0.172, 0.118)):
        pts_ring = [(math.cos(a) * r_rib, math.sin(a) * r_rib, cz_ch + dz_rib) for a in [2.0 * math.pi * i / 18 for i in range(19)]]
        _bm_add_tube(bm, pts_ring, 0.005, segments=4, mat_idx=0, cap_start=False, cap_end=False)

    # Glowing tall-oval Washi paper lantern core (Emissive_JP_Chochin under Japan_Emissive!)
    # H = 0.43m, r_max = 0.148m -> half-circumference 0.465m : height 0.43m -> 1:1 round Enso & Pine with u_repeats=2!
    bm_em = bmesh.new()
    chochin_prof = [
        (0.078, cz_ch - 0.215),
        (0.118, cz_ch - 0.160),
        (0.142, cz_ch - 0.075),
        (0.148, cz_ch),
        (0.142, cz_ch + 0.075),
        (0.118, cz_ch + 0.160),
        (0.078, cz_ch + 0.215),
    ]
    _bm_add_uv_lathe_cylindrical(
        bm_em,
        chochin_prof,
        atlas_uv["washi_chochin"],
        segments=24,
        center=tuple(pivot_bl),
        mat_idx=0,
        phase_offset=math.radians(130.0),
        u_repeats=2,
        v_crop=(0.06, 0.94),
        cap_bottom=True,
        cap_top=True,
    )
    em_chochin = _finalize_object(
        bm_em,
        "Emissive_JP_Chochin",
        [mats["detail_emissive"]],
        groups["Japan_Emissive"],
        sharp_angle_deg=65.0,
        recalc_normals=False,
    )

    # 7. Low Dark-Lacquered Chabudai Table (0.95m x 0.75m x 0.34m H) + 2 Zabuton Cushions + Tea Ceremony Set!
    tz0 = deck_top
    tbl_top_z = tz0 + 0.34  # 0.66m
    # Tabletop (0.75m along X, 0.95m along Y so seated guests sit on West & East sides looking over pond!)
    _bm_add_box(bm, (0.75, 0.95, 0.042), center=(0.0, 0.0, tbl_top_z - 0.021), mat_idx=0, bevel=0.012)
    # Recessed apron frame & 4 gently tapered curved neko-ashi legs
    _bm_add_box(bm, (0.62, 0.82, 0.045), center=(0.0, 0.0, tbl_top_z - 0.062), mat_idx=0)
    for lx in (-0.29, 0.29):
        for ly in (-0.39, 0.39):
            _bm_add_cylinder(bm, 0.022, 0.032, 0.30, segments=8, center=(lx, ly, tz0 + 0.15), mat_idx=0)

    # 2 Plump Zabuton Floor Cushions flanking the chabudai
    _bm_add_pillow(bm, (0.56, 0.56, 0.085), center=(-0.74, 0.0, tz0 + 0.042), rot=(0.0, 0.0, 0.06), mat_idx=6)
    _bm_add_pillow(bm, (0.56, 0.56, 0.085), center=(0.74, 0.0, tz0 + 0.042), rot=(0.0, 0.0, -0.08), mat_idx=6)

    # Ceramic Matcha Bowl (Chawan) filled with vibrant Uji Matcha green tea!
    ch_x, ch_y = -0.14, -0.14
    chawan_prof = [
        (0.038, tbl_top_z),
        (0.040, tbl_top_z + 0.012),
        (0.066, tbl_top_z + 0.032),
        (0.070, tbl_top_z + 0.074),
        (0.064, tbl_top_z + 0.076),
        (0.056, tbl_top_z + 0.048),
    ]
    _bm_add_lathe(bm, chawan_prof, segments=14, center=(ch_x, ch_y, 0.0), mat_idx=4, cap_bottom=True)
    # Frothy emerald matcha tea surface disc
    _bm_add_cylinder(bm, 0.058, 0.058, 0.008, segments=12, center=(ch_x, ch_y, tbl_top_z + 0.052), mat_idx=8, color="#4c8c32")

    # Bamboo Matcha Whisk (Chasen) standing upright next to chawan
    wh_x, wh_y = -0.16, 0.04
    chasen_prof = [
        (0.014, tbl_top_z),
        (0.014, tbl_top_z + 0.045),
        (0.018, tbl_top_z + 0.060),
        (0.032, tbl_top_z + 0.095),
        (0.028, tbl_top_z + 0.112),
        (0.022, tbl_top_z + 0.105),
    ]
    _bm_add_lathe(bm, chasen_prof, segments=12, center=(wh_x, wh_y, 0.0), mat_idx=7, cap_bottom=True)

    # Cast-Iron Tetsubin Teapot (squat ribbed kettle + curved spout + arched handle + brass lid knob)
    tp_x, tp_y = 0.12, 0.14
    tetsubin_prof = [
        (0.055, tbl_top_z + 0.010),
        (0.088, tbl_top_z + 0.042),
        (0.092, tbl_top_z + 0.078),
        (0.072, tbl_top_z + 0.110),
        (0.050, tbl_top_z + 0.118),
        (0.046, tbl_top_z + 0.126),
        (0.012, tbl_top_z + 0.132),
    ]
    _bm_add_lathe(bm, tetsubin_prof, segments=14, center=(tp_x, tp_y, 0.0), mat_idx=4, cap_bottom=True, cap_top=True)
    # Trivet mat & brass lid finial knob
    _bm_add_cylinder(bm, 0.074, 0.074, 0.010, segments=12, center=(tp_x, tp_y, tbl_top_z + 0.005), mat_idx=7)
    _bm_add_sphere(bm, (0.014, 0.014, 0.014), center=(tp_x, tp_y, tbl_top_z + 0.142), u_segments=8, v_segments=5, mat_idx=5)
    # Curved teapot spout
    _bm_add_tube(
        bm,
        [
            (tp_x - 0.075, tp_y - 0.02, tbl_top_z + 0.068),
            (tp_x - 0.118, tp_y - 0.03, tbl_top_z + 0.092),
            (tp_x - 0.136, tp_y - 0.035, tbl_top_z + 0.122),
        ],
        [0.018, 0.013, 0.009],
        segments=7,
        mat_idx=4,
    )
    # Arched cast-iron overhead bail handle
    handle_pts = [
        (tp_x, tp_y + math.cos(a) * 0.088, tbl_top_z + 0.105 + math.sin(a) * 0.095)
        for a in [math.pi * i / 8.0 for i in range(9)]
    ]
    _bm_add_tube(bm, handle_pts, 0.007, segments=6, mat_idx=4)
    # 2 miniature stoneware yunomi teacups
    for ux, uy in ((0.16, -0.18), (0.04, -0.26)):
        _bm_add_cylinder(bm, 0.024, 0.028, 0.056, segments=10, center=(ux, uy, tbl_top_z + 0.028), mat_idx=8, color="#e8e2d5")

    _finalize_object(bm, "Tea_Pavilion_Sculpt", mat_list, root, sharp_angle_deg=48.0, uv_scale=0.8)

    # Walkable Col_Japan_Floors: elevated engawa deck (Y=0.32m) + seamless West bridge entry & North Zen Garden step ramp!
    px, py, pz = pivot_three
    floor_quads = [
        # Main elevated deck surface at Y = 0.32m
        [(px - 1.92, 0.32, pz - 2.02), (px + 1.92, 0.32, pz - 2.02), (px + 1.92, 0.32, pz + 2.02), (px - 1.92, 0.32, pz + 2.02)],
        # West bridge-exit transition apron at Y = 0.32m (bridges cleanly to Taiko-bashi X=11.8, Z=4.0..5.6!)
        [(px - 2.35, 0.32, pz - 1.20), (px - 1.92, 0.32, pz - 1.20), (px - 1.92, 0.32, pz + 0.65), (px - 2.35, 0.32, pz + 0.65)],
        # West stepping stone ramp down to ground Y = 0.0
        [(px - 2.48, 0.00, pz + 0.65), (px - 1.92, 0.32, pz + 0.65), (px - 1.92, 0.32, pz + 1.50), (px - 2.48, 0.00, pz + 1.50)],
        # North exit ramp descending smoothly to Y = 0.0 toward Karesansui Zen Garden
        [(px - 1.40, 0.00, pz - 2.55), (px + 0.80, 0.00, pz - 2.55), (px + 0.80, 0.32, pz - 2.02), (px - 1.40, 0.32, pz - 2.02)],
    ]
    _add_collider_surface("Col_Tea_Pavilion_Floor", floor_quads, groups["Col_Japan_Floors"], mats["basalt_dark"])

    # Blockers: 4 corner posts, East kumiko wall, South low rail, and central chabudai table
    col_mat = mats["basalt_dark"]
    tea_boxes = [((px + sx, 1.44, pz + sz), (0.26, 2.25, 0.26), 0.0) for sx, sz in ((-1.68, -1.78), (1.68, -1.78), (-1.68, 1.78), (1.68, 1.78))]
    tea_boxes.extend([
        ((px + 1.68, 1.40, pz), (0.20, 2.20, 3.65), 0.0),
        ((px, 0.60, pz + 1.78), (3.40, 0.60, 0.20), 0.0),
        ((px, 0.56, pz), (0.86, 0.52, 1.04), 0.0),
    ])
    _add_collider_boxes_merged("Col_Tea_Pavilion_Blockers", tea_boxes, groups["Col_Japan_Blockers"], col_mat)

    return root, [em_chochin]


# ---------------------------------------------------------------------------
# Landmark 5: Prop_Shishi_Odoshi at [12.0, 0.0, -2.4] (with Shishi_Arm_Pivot)
# ---------------------------------------------------------------------------


def _build_shishi_odoshi(
    pivot_three: tuple[float, float, float],
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, list[bpy.types.Object]]:
    pivot_bl = three_to_blender(pivot_three)
    root = _create_empty("Prop_Shishi_Odoshi", pivot_bl, groups["Japan_Static"])

    mat_list = [
        mats["stone_mossy"],   # 0 (tsukubai basin & border stones)
        mats["basalt_dark"],   # 1 (pebbles & striking stone)
        mats["bamboo_green"],  # 2 (fresh bamboo posts & kakehi inlet)
        mats["bamboo_dry"],    # 3 (aged bamboo bindings & ladle)
        mats["cedar_dark"],    # 4 (black palm-twine lashings)
        mats["glass_vending"], # 5 (basin water disc & pouring stream)
    ]
    bm = bmesh.new()
    _init_white_vcol(bm)

    # 1. Grounded drainage stone pebble bed (sits cleanly over Zen gravel bed Y=0.02!)
    _bm_add_cylinder(bm, 0.68, 0.64, 0.06, segments=16, center=(0.0, -0.08, 0.03), mat_idx=1)
    # 12 river drainage pebbles + border cobbles
    for pi in range(12):
        ang = pi * 0.5236 + 0.2
        r_p = 0.52 + 0.09 * math.sin(pi * 2.1)
        _bm_add_boulder(
            bm,
            (0.11, 0.09, 0.075),
            center=(math.cos(ang) * r_p, -0.08 + math.sin(ang) * r_p * 0.85, 0.055),
            seed=60 + pi,
            subdivisions=1,
            mat_idx=0 if pi % 2 == 0 else 1,
        )

    # 2. Carved Mossy Basalt Tsukubai Water Basin (at local front y = -0.28m -> +Z Three.js)
    basin_y = -0.28
    # Outer irregular carved stone basin wall + recessed inner water well
    basin_prof = [
        (0.39, 0.02),
        (0.44, 0.16),
        (0.42, 0.34),
        (0.36, 0.42),
        (0.25, 0.43),
        (0.23, 0.32),
        (0.19, 0.24),
    ]
    _bm_add_lathe(bm, basin_prof, segments=14, center=(0.0, basin_y, 0.0), scale_xy=(1.06, 0.94), mat_idx=0, cap_bottom=True, cap_top=True)
    # Inner dark pebbles inside the basin + translucent glistening water disc at z = 0.365m
    for k in range(6):
        a = k * 1.05
        _bm_add_sphere(bm, (0.048, 0.038, 0.026), center=(math.cos(a) * 0.10, basin_y + math.sin(a) * 0.09, 0.265), u_segments=7, v_segments=4, mat_idx=1)
    _bm_add_cylinder(bm, 0.235, 0.235, 0.012, segments=14, center=(0.0, basin_y, 0.362), mat_idx=5, color="#3b7e7c")

    # Twin slim bamboo ladle-rest poles & traditional bamboo water ladle (hishaku) on basin rim
    for dy_r in (-0.09, 0.09):
        _bm_add_cylinder(bm, 0.012, 0.012, 0.54, segments=8, center=(0.0, basin_y + dy_r, 0.435), rot=(0.0, math.pi * 0.5, 0.0), mat_idx=2)
    # Hishaku ladle cup + slim handle
    _bm_add_cylinder(bm, 0.036, 0.038, 0.068, segments=10, center=(0.14, basin_y, 0.468), mat_idx=3)
    _bm_add_cylinder(bm, 0.008, 0.009, 0.38, segments=6, center=(-0.05, basin_y, 0.478), rot=(0.0, math.pi * 0.5, 0.0), mat_idx=3)

    # 3. Vertical Bamboo Fulcrum Support Posts (x = +-0.125m, y = +0.16m, fulcrum height z = 0.50m)
    fulc_y = 0.16
    fulc_z = 0.50
    for idx_s, side in enumerate((-1.0, 1.0)):
        px_p = side * 0.125
        f_post = _bm_add_cylinder(bm, 0.034, 0.031, 0.58, segments=10, center=(px_p, fulc_y, 0.29), mat_idx=2)
        _bm_tag_bamboo_stalk_uv(bm, f_post, axis="Z", center_xy=(px_p, fulc_y), col_index=3 + idx_s, v_scale=0.65)
        # Raised bamboo node rings
        for nz in (0.18, 0.38, 0.54):
            f_nr = _bm_add_cylinder(bm, 0.038, 0.038, 0.018, segments=10, center=(px_p, fulc_y, nz), mat_idx=3)
            _bm_tag_bamboo_stalk_uv(bm, f_nr, axis="Z", center_xy=(px_p, fulc_y), col_index=3 + idx_s, v_scale=0.65)
    # Cross fulcrum axle dowel pin (running along X through pivot (0, fulc_y, fulc_z))
    f_pin = _bm_add_cylinder(bm, 0.012, 0.012, 0.34, segments=8, center=(0.0, fulc_y, fulc_z), rot=(0.0, math.pi * 0.5, 0.0), mat_idx=3)
    _bm_tag_bamboo_stalk_uv(bm, f_pin, axis="X", center_xy=(fulc_y, fulc_z), col_index=6, v_scale=0.65)
    # Black twine lashings around post tops
    for side in (-1.0, 1.0):
        _bm_add_cylinder(bm, 0.039, 0.039, 0.040, segments=10, center=(side * 0.125, fulc_y, fulc_z), mat_idx=4)

    # 4. Flat-Topped Dark Basalt Striking Stone directly under the tail of the bamboo arm (y = +0.44m)
    _bm_add_boulder(
        bm,
        (0.18, 0.16, 0.16),
        center=(0.0, 0.44, 0.14),
        seed=73,
        subdivisions=2,
        flat_top_z=0.14,
        flat_bottom_z=-0.12,
        mat_idx=1,
    )

    # 5. Tall Bamboo Water-Inlet Stand & Spout (Kakehi) pouring into the open front tip of Shishi_Arm_Pivot
    stand_x, stand_y = -0.22, 0.28
    f_stand = _bm_add_cylinder(bm, 0.042, 0.038, 0.96, segments=10, center=(stand_x, stand_y, 0.48), mat_idx=2)
    _bm_tag_bamboo_stalk_uv(bm, f_stand, axis="Z", center_xy=(stand_x, stand_y), col_index=1, v_scale=0.65)
    for nz in (0.24, 0.50, 0.76, 0.94):
        f_sn = _bm_add_cylinder(bm, 0.046, 0.046, 0.020, segments=10, center=(stand_x, stand_y, nz), mat_idx=3)
        _bm_tag_bamboo_stalk_uv(bm, f_sn, axis="Z", center_xy=(stand_x, stand_y), col_index=1, v_scale=0.65)
    # Angled protruding bamboo spout pipe aimed cleanly above front bevel of tilting tube (0.0, -0.14, 0.62)
    spout_pts = [
        (stand_x - 0.02, stand_y + 0.04, 0.86),
        (stand_x * 0.45, 0.08, 0.78),
        (0.0, -0.10, 0.71),
    ]
    f_spout = _bm_add_tube(bm, spout_pts, [0.028, 0.026, 0.024], segments=10, mat_idx=2)
    _bm_tag_bamboo_stalk_uv(bm, f_spout, axis="Y", center_xy=(stand_x * 0.5, 0.78), col_index=5, v_scale=0.65)
    # Twine collar wrapping spout junction
    _bm_add_cylinder(bm, 0.052, 0.052, 0.055, segments=10, center=(stand_x, stand_y, 0.85), mat_idx=4)
    # Delicate glistening trickle stream descending neatly into the hollow rocker scoop
    _bm_add_cylinder(bm, 0.008, 0.010, 0.17, segments=6, center=(0.0, -0.105, 0.625), mat_idx=5, color="#8ee2e0")

    _finalize_object(bm, "Shishi_Odoshi_Stand", mat_list, root, sharp_angle_deg=48.0, uv_scale=1.2)

    # 6. Independently Pivoted Tilting Bamboo Arm: Shishi_Arm_Pivot (pivot EXACTLY on fulcrum pin!)
    # Arm extends along local Y (Blender -Y = front open beveled water scoop, +Y = weighted butt hitting stone!)
    # Rotating local X tips the open front end downward into the basin & clacks the butt onto the striking stone!
    bm_arm = bmesh.new()
    arm_mats = [mats["bamboo_green"], mats["bamboo_dry"], mats["cedar_dark"]]

    # Hollow-ended segmented green bamboo tube centered around pivot (0, 0, 0), angled gently tail-down (-12 deg)
    # Front scoop extends to y = -0.38m; weighted tail extends to y = +0.34m
    # Build main outer bamboo body with diagonal open scoop cut on front (-Y)
    n_seg = 12
    r_out = 0.044
    r_in = 0.032
    y_stations = [
        (-0.38, True),   # beveled front spout lip
        (-0.22, False),  # back of scoop cut
        (-0.02, False),  # fulcrum center
        (0.18, False),   # mid tail
        (0.34, False),   # closed butt end
    ]
    # Outer cylinder along Y (from y=-0.24 to y=+0.34)
    _bm_add_cylinder(
        bm_arm,
        r_out,
        r_out * 0.96,
        0.58,
        segments=n_seg,
        center=(0.0, 0.05, 0.0),
        rot=(math.pi * 0.5, 0.0, 0.0),
        mat_idx=0,
    )
    # Diagonal open scooped front half-trough (y = -0.24 to -0.40) so water visibly collects inside!
    scoop_secs = []
    for si in range(5):
        t = si / 4.0
        yy = -0.24 - 0.16 * t
        # Gradually open top half into a crisp diagonal bamboo cut
        ang_start = -math.pi * (1.0 - 0.45 * t)
        ang_end = math.pi * (0.0 + 0.45 * t)
        # Walk lower semicircle U-channel outer then inner
        ring = []
        n_arc = 7
        for ai in range(n_arc):
            a = -math.pi + (math.pi * ai / (n_arc - 1))  # bottom arc (-pi to 0)
            z_trim = math.sin(a) * r_out + 0.02 * (1.0 - t)
            ring.append((math.cos(a) * r_out, yy, z_trim))
        for ai in reversed(range(n_arc)):
            a = -math.pi + (math.pi * ai / (n_arc - 1))
            z_trim = math.sin(a) * r_in + 0.02 * (1.0 - t)
            ring.append((math.cos(a) * r_in, yy, z_trim))
        scoop_secs.append(ring)
    _bm_add_loft(bm_arm, scoop_secs, mat_idx=0, cap_start=True, cap_end=True)

    # Raised bamboo node rings + dark center axle reinforcement band
    for ny in (-0.20, 0.08, 0.31):
        _bm_add_cylinder(
            bm_arm,
            r_out + 0.005,
            r_out + 0.005,
            0.020,
            segments=n_seg,
            center=(0.0, ny, 0.0),
            rot=(math.pi * 0.5, 0.0, 0.0),
            mat_idx=1,
        )
    _bm_add_cylinder(
        bm_arm,
        r_out + 0.006,
        r_out + 0.006,
        0.045,
        segments=n_seg,
        center=(0.0, 0.0, 0.0),
        rot=(math.pi * 0.5, 0.0, 0.0),
        mat_idx=1,
    )
    # Dark closed butt plug on tail end (y = +0.345)
    _bm_add_cylinder(
        bm_arm,
        r_in,
        r_in,
        0.016,
        segments=n_seg,
        center=(0.0, 0.34, 0.0),
        rot=(math.pi * 0.5, 0.0, 0.0),
        mat_idx=1,
    )

    # Apply clean single-culm cylindrical bamboo UV across the entire tilting bamboo rocker arm
    _bm_tag_bamboo_stalk_uv(bm_arm, list(bm_arm.faces), axis="Y", center_xy=(0.0, 0.0), col_index=2, v_scale=0.65)
    _finalize_object(
        bm_arm,
        "Shishi_Arm_Pivot",
        arm_mats,
        root,
        location=(0.0, fulc_y, fulc_z),
        rotation=(math.radians(-10.0), 0.0, 0.0),
        sharp_angle_deg=50.0,
        uv_scale=0.70,
    )

    # Compact collider
    px, py, pz = pivot_three
    _add_collider_box("Col_Shishi_Odoshi", (px, py + 0.52, pz), (1.35, 1.05, 1.20), groups["Col_Japan_Blockers"], mats["basalt_dark"])

    return root, []


# ---------------------------------------------------------------------------
# Landmark 6: Prop_Inari_Shrine at [12.2, 0.60, -12.4] (facing +Z, Shrine_Suzu_Pivot)
# ---------------------------------------------------------------------------


def _add_kitsune_statue(
    bm: bmesh.types.BMesh,
    base_bl: tuple[float, float, float],
    *,
    rot_z: float = 0.0,
    holding_scroll: bool = True,
    stone_idx: int = 0,
    basalt_idx: int = 1,
    cloth_idx: int = 2,
    gold_idx: int = 3,
) -> None:
    """Sculpt a noble seated Kyoto Inari Kitsune fox statue matching kitsune_jizo_sculpture_ref.png."""
    bx, by, bz = base_bl
    ca, sa = math.cos(rot_z), math.sin(rot_z)

    def _w(lx: float, ly: float, lz: float) -> tuple[float, float, float]:
        return (bx + lx * ca - ly * sa, by + lx * sa + ly * ca, bz + lz)

    # 1. Crisp 2-Step Chamfered Granite Plinth (h = 0.44m, elongated front-to-back!)
    _bm_add_box(bm, (0.62, 0.72, 0.22), center=_w(0.0, 0.02, 0.11), rot=(0.0, 0.0, rot_z), mat_idx=basalt_idx, bevel=0.018)
    _bm_add_box(bm, (0.50, 0.60, 0.22), center=_w(0.0, 0.02, 0.33), rot=(0.0, 0.0, rot_z), mat_idx=stone_idx, bevel=0.016)

    fz = 0.44

    # 2. Continuous Sculpted Seated Body, Proud Chest & Graceful Arched Neck (9-station anatomical loft)
    torso_specs = (
        # (cy, cz_rel, rx, ry_front, ry_back)
        (0.09, 0.02, 0.112, 0.095, 0.104),
        (0.08, 0.12, 0.132, 0.114, 0.124),
        (0.04, 0.23, 0.114, 0.116, 0.108),
        (-0.01, 0.34, 0.118, 0.126, 0.098),
        (-0.04, 0.44, 0.116, 0.122, 0.092),
        (-0.05, 0.51, 0.088, 0.092, 0.082),
        (-0.045, 0.57, 0.070, 0.074, 0.072),
        (-0.042, 0.63, 0.064, 0.068, 0.066),
        (-0.048, 0.68, 0.062, 0.066, 0.064),
    )
    torso_secs: list[list[tuple[float, float, float]]] = []
    n_tseg = 12
    for cy_t, cz_t, rx_t, ry_f, ry_b in torso_specs:
        ring_t = []
        for si in range(n_tseg):
            a = (2.0 * math.pi * si) / n_tseg
            ca_a, sa_a = math.cos(a), math.sin(a)
            ry_u = ry_f if sa_a < 0.0 else ry_b
            ring_t.append(_w(ca_a * rx_t, cy_t + sa_a * ry_u, fz + cz_t))
        torso_secs.append(ring_t)
    _bm_add_loft(bm, torso_secs, mat_idx=stone_idx, cap_start=True, cap_end=True)

    # 2b. Smooth Sculpted Sloping Seated Haunches, Tucked Hind Legs & Hind Paws
    for side in (-1.0, 1.0):
        haunch_specs = (
            (side * 0.094, 0.10, 0.24, 0.054, 0.092),
            (side * 0.116, 0.07, 0.16, 0.062, 0.104),
            (side * 0.106, 0.06, 0.08, 0.054, 0.088),
            (side * 0.092, 0.08, 0.03, 0.040, 0.058),
        )
        h_secs: list[list[tuple[float, float, float]]] = []
        for hx_c, hy_c, hz_r, hrx, hry in haunch_specs:
            ring_h = []
            for ki in range(10):
                a = (2.0 * math.pi * ki) / 10.0
                ring_h.append(_w(hx_c + math.cos(a) * hrx, hy_c + math.sin(a) * hry, fz + hz_r))
            h_secs.append(ring_h)
        _bm_add_loft(bm, h_secs, mat_idx=stone_idx, cap_start=True, cap_end=True)
        # Resting forward-pointing hind paw tucked cleanly alongside lower flank
        _bm_add_sphere(
            bm,
            (0.038, 0.062, 0.024),
            center=_w(side * 0.092, 0.00, fz + 0.022),
            rot=(0.0, 0.0, rot_z + side * math.radians(-10.0)),
            u_segments=10,
            v_segments=5,
            mat_idx=stone_idx,
        )

    # 2c. Straight Slender Tapered Front Forelegs & Sculpted Forward Paws (smooth 10-seg tubes!)
    for side in (-1.0, 1.0):
        _bm_add_tube(
            bm,
            [
                _w(side * 0.088, -0.04, fz + 0.42),
                _w(side * 0.082, -0.06, fz + 0.29),
                _w(side * 0.072, -0.09, fz + 0.17),
                _w(side * 0.066, -0.11, fz + 0.06),
                _w(side * 0.066, -0.12, fz + 0.028),
            ],
            [0.052, 0.041, 0.033, 0.028, 0.030],
            segments=10,
            mat_idx=stone_idx,
        )
        # Forward-planted paw & subtle sculpted toe cluster
        _bm_add_sphere(
            bm,
            (0.036, 0.054, 0.024),
            center=_w(side * 0.066, -0.155, fz + 0.024),
            rot=(0.0, 0.0, rot_z),
            u_segments=10,
            v_segments=5,
            mat_idx=stone_idx,
        )
        for toe_dx in (-0.015, 0.0, 0.015):
            _bm_add_sphere(
                bm,
                (0.011, 0.018, 0.012),
                center=_w(side * 0.066 + toe_dx, -0.198, fz + 0.013),
                rot=(0.0, 0.0, rot_z),
                u_segments=6,
                v_segments=4,
                mat_idx=stone_idx,
            )

    # 3. Refined Smooth Noble Fox Head with Sculpted Tapered Cheek-Ruffs, Brow Ridge & Tapered Snout
    h_origin = Vector((0.0, -0.052, fz + 0.728))
    h_tilt = math.radians(-5.0)
    ct_h, st_h = math.cos(h_tilt), math.sin(h_tilt)

    def _hw(lx: float, ly: float, lz: float) -> tuple[float, float, float]:
        py_h = ly * ct_h - lz * st_h
        pz_h = ly * st_h + lz * ct_h
        return _w(h_origin.x + lx, h_origin.y + py_h, h_origin.z + pz_h)

    head_stations = (
        # (ly, dz, rx, rz, cheek_flare, brow_boost)
        (0.082, 0.010, 0.024, 0.024, 0.0, 0.0),
        (0.044, 0.012, 0.072, 0.072, 0.0, 0.0),
        (-0.008, 0.006, 0.086, 0.078, 0.022, 0.004),   # graceful diamond cheek-ruffs!
        (-0.048, 0.000, 0.076, 0.072, 0.010, 0.011),   # sculpted brow ridge over eye hollows!
        (-0.082, -0.010, 0.058, 0.054, 0.0, 0.004),    # smooth upper muzzle bridge transition
        (-0.120, -0.020, 0.044, 0.040, 0.0, 0.0),      # aristocratic snout bridge
        (-0.162, -0.027, 0.033, 0.030, 0.0, 0.0),      # slender tapered snout
        (-0.200, -0.030, 0.022, 0.020, 0.0, 0.0),      # fine muzzle tip
        (-0.218, -0.026, 0.010, 0.010, 0.0, 0.0),      # sculpted nose button
    )
    head_secs: list[list[tuple[float, float, float]]] = []
    n_hseg = 12
    for ly_s, dz_s, rx_s, rz_s, c_flare, b_boost in head_stations:
        ring_hd = []
        for si in range(n_hseg):
            a = (2.0 * math.pi * si) / n_hseg
            ca_a, sa_a = math.cos(a), math.sin(a)
            px = ca_a * rx_s
            pz = sa_a * rz_s
            if c_flare > 0.0 and -0.55 < sa_a < 0.25:
                px += (1.0 if ca_a >= 0.0 else -1.0) * c_flare * (abs(ca_a) ** 1.3)
            if b_boost > 0.0 and sa_a > 0.25 and abs(ca_a) > 0.25:
                pz += b_boost * (1.0 - abs(sa_a - 0.58))
            elif b_boost > 0.0 and -0.10 < sa_a <= 0.25 and abs(ca_a) > 0.45:
                px *= 0.92
            ring_hd.append(_hw(px, ly_s, dz_s + pz))
        head_secs.append(ring_hd)
    _bm_add_loft(bm, head_secs, mat_idx=stone_idx, cap_start=True, cap_end=True)

    # Carved almond eye beads + refined diagonal Kitsune brow arcs + parted lower jaw
    for side in (-1.0, 1.0):
        _bm_add_sphere(
            bm,
            (0.013, 0.017, 0.008),
            center=_hw(side * 0.046, -0.068, 0.010),
            rot=(0.0, side * math.radians(-18.0), rot_z),
            u_segments=8,
            v_segments=5,
            mat_idx=stone_idx,
        )
        _bm_add_tube(
            bm,
            [
                _hw(side * 0.022, -0.088, 0.016),
                _hw(side * 0.048, -0.072, 0.026),
                _hw(side * 0.068, -0.048, 0.028),
            ],
            0.005,
            segments=6,
            mat_idx=stone_idx,
        )
    _bm_add_tube(
        bm,
        [_hw(0.0, -0.06, -0.048), _hw(0.0, -0.14, -0.056), _hw(0.0, -0.195, -0.054)],
        [0.036, 0.024, 0.015],
        segments=8,
        mat_idx=stone_idx,
    )

    # 3b. Crisp Leaf-Curved Tall Triangular Fox Ears with Recessed Concave Inner Concha Hollows!
    for side in (-1.0, 1.0):
        ear_specs = (
            # (z_off, width_x, depth_back, depth_concha, x_shift, y_shift)
            (0.000, 0.033, 0.032, -0.007, 0.0, 0.0),
            (0.048, 0.036, 0.030, -0.003, side * 0.006, -0.005),
            (0.104, 0.024, 0.021, 0.003, side * 0.011, -0.009),
            (0.158, 0.005, 0.005, 0.001, side * 0.014, -0.011),
        )
        ear_secs: list[list[tuple[float, float, float]]] = []
        eb_x, eb_y, eb_z = side * 0.048, -0.004, 0.056
        eyaw = side * math.radians(-14.0)
        ce_y, se_y = math.cos(eyaw), math.sin(eyaw)
        for ez_o, ew, db, dc, ex_s, ey_s in ear_specs:
            local_ring = [
                (-ew, -0.006),
                (-ew * 0.78, db * 0.72),
                (-ew * 0.36, db * 1.06),
                (0.0, db * 1.16),
                (ew * 0.36, db * 1.06),
                (ew * 0.78, db * 0.72),
                (ew, -0.006),
                (ew * 0.44, dc),
                (0.0, dc + 0.009),
                (-ew * 0.44, dc),
            ]
            ring_e = []
            for rx_e, ry_e in local_ring:
                qx = rx_e * ce_y - ry_e * se_y
                qy = rx_e * se_y + ry_e * ce_y
                ring_e.append(_hw(eb_x + ex_s + qx, eb_y + ey_s + qy, eb_z + ez_o))
            ear_secs.append(ring_e)
        _bm_add_loft(bm, ear_secs, mat_idx=stone_idx, cap_start=True, cap_end=True)

    # 3c. Crisp Sacred Scroll (Left Fox) or Sculpted Flame-Tipped Wish Jewel Hoju (Right Fox)
    if holding_scroll:
        scroll_c = _hw(0.0, -0.188, -0.044)
        _bm_add_cylinder(
            bm,
            0.019,
            0.019,
            0.205,
            segments=10,
            center=scroll_c,
            rot=(0.0, math.pi * 0.5, rot_z),
            mat_idx=gold_idx,
        )
        for end_s in (-0.104, 0.104):
            _bm_add_cylinder(
                bm,
                0.024,
                0.024,
                0.018,
                segments=10,
                center=_hw(end_s, -0.188, -0.044),
                rot=(0.0, math.pi * 0.5, rot_z),
                mat_idx=gold_idx,
            )
    else:
        hoju_c = _hw(0.0, -0.205, -0.042)
        hoju_prof = [
            (0.018, -0.036),
            (0.042, -0.014),
            (0.044, 0.008),
            (0.028, 0.032),
            (0.006, 0.056),
        ]
        _bm_add_lathe(bm, hoju_prof, segments=12, center=hoju_c, rot=(0.0, 0.0, rot_z), mat_idx=gold_idx, cap_bottom=True, cap_top=True)

    # 4. Fuller Smooth Sculpted Upright S-Curve Flame-Tip Tail Hugging the Back!
    tail_specs = (
        # (cy, cz_rel, rx, ry)
        (0.16, 0.09, 0.044, 0.048),
        (0.24, 0.17, 0.068, 0.076),
        (0.27, 0.28, 0.088, 0.098),
        (0.26, 0.40, 0.098, 0.108),
        (0.23, 0.51, 0.084, 0.092),
        (0.19, 0.61, 0.054, 0.060),
        (0.17, 0.69, 0.024, 0.028),
        (0.18, 0.75, 0.007, 0.008),
    )
    tail_secs: list[list[tuple[float, float, float]]] = []
    n_tl = 10
    for ty_t, tz_t, trx, try_t in tail_specs:
        ring_tl = []
        for si in range(n_tl):
            a = (2.0 * math.pi * si) / n_tl
            ring_tl.append(_w(math.cos(a) * trx, ty_t + math.sin(a) * try_t, fz + tz_t))
        tail_secs.append(ring_tl)
    _bm_add_loft(bm, tail_secs, mat_idx=stone_idx, cap_start=True, cap_end=True)

    # 5. Draped Pleated Vermilion Cloth Bib (Yodarekake) with Rear Knot & Twin Ribbon Tails!
    _bm_add_lathe(
        bm,
        [(0.084, fz + 0.540), (0.090, fz + 0.556), (0.078, fz + 0.572)],
        segments=14,
        center=_w(0.0, -0.045, 0.0),
        rot=(0.0, 0.0, rot_z),
        mat_idx=cloth_idx,
        cap_bottom=True,
        cap_top=True,
    )
    bib_secs: list[list[tuple[float, float, float]]] = []
    for ri in range(5):
        t = ri / 4.0
        half_w = 0.082 + 0.032 * t
        y_base = -0.134 - 0.056 * math.sin(t * math.pi * 0.68)
        ring_f = []
        ring_b = []
        for si in range(11):
            u = -1.0 + 2.0 * si / 10.0
            lx = u * half_w
            curve_y = 0.038 * (u * u)
            pleat = 0.009 * math.cos(u * math.pi * 2.5) * (0.3 + 0.7 * t)
            hem_arc = 0.018 * (u * u) * t
            z_bib = fz + 0.548 - 0.258 * t + hem_arc
            yf = y_base + curve_y - pleat
            yb = yf + 0.012
            ring_f.append(_w(lx, yf, z_bib))
            ring_b.append(_w(lx, yb, z_bib))
        bib_secs.append(ring_f + list(reversed(ring_b)))
    _bm_add_loft(bm, bib_secs, mat_idx=cloth_idx, cap_start=True, cap_end=True)

    # Rear-side tied bow knot & twin fluttering ribbon tails behind fox neck!
    knot_side = -1.0 if holding_scroll else 1.0
    knot_p = _w(knot_side * 0.070, 0.020, fz + 0.556)
    _bm_add_sphere(bm, (0.018, 0.018, 0.018), center=knot_p, u_segments=8, v_segments=5, mat_idx=cloth_idx)
    _bm_add_tube(
        bm,
        [
            knot_p,
            _w(knot_side * 0.104, 0.044, fz + 0.568),
            _w(knot_side * 0.108, 0.058, fz + 0.544),
            knot_p,
        ],
        [0.008, 0.013, 0.011, 0.008],
        segments=7,
        mat_idx=cloth_idx,
    )
    _bm_add_tube(
        bm,
        [knot_p, _w(knot_side * 0.094, 0.068, fz + 0.505), _w(knot_side * 0.104, 0.090, fz + 0.435)],
        [0.011, 0.012, 0.009],
        segments=7,
        mat_idx=cloth_idx,
    )
    _bm_add_tube(
        bm,
        [knot_p, _w(knot_side * 0.072, 0.078, fz + 0.495), _w(knot_side * 0.076, 0.102, fz + 0.415)],
        [0.010, 0.011, 0.008],
        segments=7,
        mat_idx=cloth_idx,
    )


def _build_inari_shrine(
    pivot_three: tuple[float, float, float],
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, list[bpy.types.Object]]:
    pivot_bl = three_to_blender(pivot_three)
    root = _create_empty("Prop_Inari_Shrine", pivot_bl, groups["Japan_Static"])

    mat_list = [
        mats["vermilion"],     # 0 (shrine pillars, koran rail, senbon torii)
        mats["cedar_dark"],    # 1 (veranda framing, saisen box, bargeboards)
        mats["hinoki"],        # 2 (shrine walls, veranda deck, rafters, saisen slats)
        mats["kawara"],        # 3 (sweeping irimoya tile roof & hanging lantern roofs)
        mats["stone_mossy"],   # 4 (foundation plinth & twin Kitsune foxes)
        mats["basalt_dark"],   # 5 (stone steps, collars, fox base)
        mats["gold_brass"],    # 6 (chigi, katsuogi, giboshi, hinges, mirror, chains)
        mats["cloth_red"],     # 7 (fox bibs)
    ]
    bm = bmesh.new()

    # 1. Raised Cut-Stone Foundation (3.60m W x 2.80m D x 0.44m H) & Cedar Veranda Deck (z = 0.44..0.54m)
    _bm_add_box(bm, (3.64, 2.84, 0.44), center=(0.0, 0.0, 0.22), mat_idx=4, bevel=0.024)
    _bm_add_box(bm, (3.76, 2.96, 0.09), center=(0.0, 0.0, 0.045), mat_idx=5, bevel=0.015)
    # Raised cedar & warm hinoki veranda floor
    _bm_add_box(bm, (3.66, 2.86, 0.095), center=(0.0, 0.0, 0.485), mat_idx=1, bevel=0.012)
    _bm_add_box(bm, (3.54, 2.74, 0.025), center=(0.0, 0.0, 0.535), mat_idx=2, bevel=0.006)

    # Front 3-step timber entrance stairs descending along -Y (Three.js +Z front!)
    for si in range(3):
        st_z = 0.14 + si * 0.14
        st_y = -1.78 + si * 0.19
        _bm_add_box(bm, (1.24, 0.24, 0.14), center=(0.0, st_y, st_z - 0.07), mat_idx=2, bevel=0.010)
    # Stepped dark-cedar side stringers flanking entrance steps
    for side in (-0.66, 0.66):
        _bm_add_box(bm, (0.09, 0.68, 0.48), center=(side, -1.62, 0.24), mat_idx=1, bevel=0.010)
        # Golden giboshi finial posts at foot of stair stringers
        _bm_add_cylinder(bm, 0.052, 0.048, 0.30, segments=10, center=(side, -1.90, 0.42), mat_idx=0)
        _bm_add_lathe(
            bm,
            [(0.056, 0.57), (0.042, 0.61), (0.054, 0.66), (0.012, 0.73)],
            segments=10,
            center=(side, -1.90, 0.0),
            mat_idx=6,
            cap_top=True,
        )

    # Vermilion veranda railings (koran) with brass giboshi onion finials!
    rail_z = 0.96
    # Front left & right railings leaving central 1.32m stair opening clear
    for side in (-1.0, 1.0):
        _bm_add_box(bm, (1.14, 0.07, 0.07), center=(side * 1.24, -1.36, rail_z), mat_idx=0, bevel=0.010)
        _bm_add_box(bm, (1.14, 0.05, 0.05), center=(side * 1.24, -1.36, 0.74), mat_idx=0)
        # Side railings along X = +-1.78
        _bm_add_box(bm, (0.07, 2.78, 0.07), center=(side * 1.78, 0.0, rail_z), mat_idx=0, bevel=0.010)
        _bm_add_box(bm, (0.05, 2.72, 0.05), center=(side * 1.78, 0.0, 0.74), mat_idx=0)
        # Giboshi corner posts
        for cy_p in (-1.36, 1.36):
            _bm_add_cylinder(bm, 0.052, 0.048, 0.48, segments=10, center=(side * 1.78, cy_p, 0.76), mat_idx=0)
            _bm_add_lathe(
                bm,
                [(0.058, 1.00), (0.044, 1.04), (0.056, 1.09), (0.012, 1.16)],
                segments=10,
                center=(side * 1.78, cy_p, 0.0),
                mat_idx=6,
                cap_top=True,
            )
    # Back railing along Y = +1.36
    _bm_add_box(bm, (3.62, 0.07, 0.07), center=(0.0, 1.36, rail_z), mat_idx=0, bevel=0.010)

    # 2. Sanctuary Hall (Haiden): Vermilion Pillars, Hinoki Walls & Latticed Shrine Doors (Shitomido)
    atlas_uv = _load_japan_atlas_uv()
    hall_z0 = 0.54
    eave_z = 2.40
    pillar_h = eave_z - hall_z0
    # 8 vermilion round structural pillars + decorative tokyo eave brackets
    for px_p in (-1.38, -0.58, 0.58, 1.38):
        for py_p in (-0.98, 0.92):
            _bm_add_cylinder(bm, 0.092, 0.084, pillar_h, segments=10, center=(px_p, py_p, hall_z0 + pillar_h * 0.5), mat_idx=0)
            _bm_add_cylinder(bm, 0.104, 0.104, 0.08, segments=10, center=(px_p, py_p, hall_z0 + 0.04), mat_idx=5)
            # Bracket capital (masugumi)
            _bm_add_box(bm, (0.28, 0.28, 0.09), center=(px_p, py_p, eave_z - 0.04), mat_idx=0)
            _bm_add_box(bm, (0.42, 0.16, 0.08), center=(px_p, py_p, eave_z + 0.04), mat_idx=0)
    # Two forward porch canopy posts flanking front steps (supporting extended gohai awning!)
    for px_p in (-1.32, 1.32):
        _bm_add_cylinder(bm, 0.086, 0.080, pillar_h, segments=10, center=(px_p, -1.56, hall_z0 + pillar_h * 0.5), mat_idx=0)
        _bm_add_box(bm, (0.24, 0.24, 0.09), center=(px_p, -1.56, eave_z - 0.04), mat_idx=0)
    # Horizontal vermilion tie lintels (nageshi)
    for lz in (2.10, 2.34):
        _bm_add_box(bm, (3.12, 0.11, 0.10), center=(0.0, -0.98, lz), mat_idx=0)
        _bm_add_box(bm, (3.12, 0.11, 0.10), center=(0.0, 0.92, lz), mat_idx=0)
    _bm_add_box(bm, (2.96, 0.12, 0.12), center=(0.0, -1.56, 2.36), mat_idx=0)
    # Overhead carved frog-leg strut (kaerumata) + proud horizontal Inari plaque frame (plaque_inari_horiz!)
    _bm_add_box(bm, (0.46, 0.10, 0.20), center=(0.0, -1.56, 2.50), mat_idx=6)
    inari_plaque_center = (0.0, -1.62, 2.16)
    inari_plaque_rot = (math.radians(-6.0), 0.0, 0.0)
    _bm_add_box(bm, (0.94, 0.080, 0.52), center=inari_plaque_center, rot=inari_plaque_rot, mat_idx=6, bevel=0.012)
    _bm_add_box(bm, (0.89, 0.092, 0.48), center=inari_plaque_center, rot=inari_plaque_rot, mat_idx=1, bevel=0.008)
    # Brass hanger bracket beneath porch lintel for Shrine_Suzu_Pivot
    _bm_add_box(bm, (0.14, 0.08, 0.06), center=(0.0, -1.62, 1.91), mat_idx=6)

    # Dedicated UV0-mapped horizontal calligraphy plaque (Mat_JP_Detail_Atlas, ZERO vertex colors!)
    bm_inari_plaque = bmesh.new()
    _bm_add_beveled_plaque_panel(
        bm_inari_plaque,
        0.84,
        0.44,
        0.112,  # front face proud at y_local=-0.056 (clearly proud of frame front at -0.046!)
        atlas_uv["plaque_inari_horiz"],
        center=inari_plaque_center,
        rot=inari_plaque_rot,
        bevel_xy=0.010,
        mat_idx=0,
        double_sided=False,
    )
    _finalize_object(
        bm_inari_plaque,
        "Inari_Plaque_Atlas",
        [mats["detail_atlas"]],
        root,
        sharp_angle_deg=35.0,
        recalc_normals=False,
    )

    # Inner Hinoki Sanctuary Walls & Recessed Double Latticed Shrine Doors
    _bm_add_box(bm, (2.74, 1.84, 1.82), center=(0.0, -0.02, hall_z0 + 0.91), mat_idx=2)
    # Dark recessed double door bay on front (-Y)
    _bm_add_box(bm, (1.06, 0.08, 1.38), center=(0.0, -0.94, hall_z0 + 0.70), mat_idx=1)
    # Crisp vermilion & cedar latticed door panels (koshi-do) + brass hinge fittings
    for side in (-0.26, 0.26):
        _bm_add_box(bm, (0.48, 0.06, 1.32), center=(side, -0.96, hall_z0 + 0.68), mat_idx=0)
        for lx in (-0.14, 0.0, 0.14):
            _bm_add_box(bm, (0.022, 0.075, 1.18), center=(side + lx, -0.97, hall_z0 + 0.68), mat_idx=1)
        for lz in (0.78, 1.02, 1.26, 1.50, 1.72):
            _bm_add_box(bm, (0.44, 0.075, 0.022), center=(side, -0.97, lz), mat_idx=1)
        # Gold brass corner hinge fittings (kazari-kanagu)
        for hz in (0.74, 1.22, 1.70):
            _bm_add_box(bm, (0.10, 0.085, 0.045), center=(side + (0.18 if side > 0 else -0.18), -0.975, hz), mat_idx=6)
    # Gleaming circular brass sacred mirror (shinkyo) centered on front sanctuary transom
    _bm_add_cylinder(bm, 0.16, 0.16, 0.036, segments=12, center=(0.0, -0.985, hall_z0 + 1.18), rot=(math.pi * 0.5, 0.0, 0.0), mat_idx=6)

    # 3. Dramatic Sweeping Curved Irimoya (Hip-and-Gable) Tile Roof + Golden Chigi & Katsuogi Finials!
    # Lower overhanging curved eaves skirt (4.58m W x 3.92m D, sweeping forward over the front porch!)
    _add_curved_gabled_roof(
        bm,
        width_x=4.58,
        depth_y=3.92,
        eave_z=2.38,
        ridge_z=3.78,
        center_xy=(0.0, -0.22),
        sori_lift=0.18,
        tile_idx=3,
        hinoki_idx=2,
        cedar_idx=1,
        gold_idx=6,
        n_ribs=9,
        n_rafters=7,
        ridge_axis="X",
    )
    # Recessed dark-cedar gable pediment triangles (irimoya upper gables at X = +-1.65) + golden gegyo pendants
    for side in (-1.0, 1.0):
        gx = side * 1.76
        # Triangular cedar gable infill wall
        g_verts = [
            bm.verts.new((gx, -0.92, 3.02)),
            bm.verts.new((gx, 0.48, 3.02)),
            bm.verts.new((gx, -0.22, 3.76)),
        ]
        try:
            f_g = bm.faces.new(g_verts if side > 0 else list(reversed(g_verts)))
            f_g.material_index = 1
        except ValueError:
            pass
        # Golden gegyo gable pendant ornament
        _bm_add_box(bm, (0.06, 0.16, 0.24), center=(side * 2.26, -0.22, 3.54), mat_idx=6, bevel=0.012)

    # Iconic Golden Crossed Chigi Roof-Fork Finials at both gable ends!
    for side in (-1.0, 1.0):
        cx_ch = side * 1.62
        for fork_dir in (-1.0, 1.0):
            _bm_add_box(
                bm,
                (0.085, 0.11, 0.92),
                center=(cx_ch, -0.22 + fork_dir * 0.24, 3.82),
                rot=(fork_dir * math.radians(-30.0), 0.0, 0.0),
                mat_idx=6,
                bevel=0.010,
            )
    # 3 Golden Horizontal Katsuogi Billet Cylinders crowning the main ridge!
    for kx_kat in (-0.86, 0.0, 0.86):
        _bm_add_cylinder(
            bm,
            0.095,
            0.088,
            0.56,
            segments=12,
            center=(kx_kat, -0.22, 3.90),
            rot=(math.pi * 0.5, 0.0, 0.0),
            mat_idx=6,
        )

    # 4. Slatted Cedar Saisen-bako Offering Box out front (local y = -1.78 -> world Z = -10.62)
    sb_y = -1.78
    _bm_add_box(bm, (1.12, 0.52, 0.72), center=(0.0, sb_y, 0.36), mat_idx=1, bevel=0.014)
    # Flared dark-cedar top hopper rim
    _bm_add_box(bm, (1.20, 0.60, 0.08), center=(0.0, sb_y, 0.74), mat_idx=1, bevel=0.012)
    # 7 angled warm Hinoki coin-drop slats spanning top of offering box
    for si in range(7):
        sy_s = sb_y - 0.21 + si * 0.070
        _bm_add_box(bm, (1.06, 0.036, 0.048), center=(0.0, sy_s, 0.775), rot=(math.radians(24.0), 0.0, 0.0), mat_idx=2)
    # Brass decorative corner straps & central plaque on front of offering box
    for sx in (-0.55, 0.55):
        _bm_add_box(bm, (0.045, 0.54, 0.06), center=(sx, sb_y, 0.66), mat_idx=6)
        _bm_add_box(bm, (0.045, 0.54, 0.06), center=(sx, sb_y, 0.14), mat_idx=6)
    _bm_add_box(bm, (0.28, 0.03, 0.36), center=(0.0, sb_y - 0.262, 0.42), mat_idx=6, bevel=0.006)

    # 5. Twin Hanging Shrine Lanterns (Tsuri-doro) at EXACT world [10.8, 2.10, -11.6] & [13.6, 2.10, -11.6]
    # Relative to pivot [12.2, 0.60, -12.4]: dx = +-1.40, dz_bl = 1.50, dy_bl = -0.80
    em_objs: list[bpy.types.Object] = []
    for suffix, w_pos, lantern_phase in (
        ("L", (10.8, 2.10, -11.6), math.radians(225.0)),  # Enso facing -Y front!
        ("R", (13.6, 2.10, -11.6), math.radians(135.0)),  # Sumi-e Pine facing -Y front!
    ):
        rel = three_to_blender(w_pos) - pivot_bl
        lx, ly, lz = rel.x, rel.y, rel.z
        # Hanging brass rod/chain up to front eave (z = 2.50)
        _bm_add_cylinder(bm, 0.012, 0.012, max(0.25, 2.50 - (lz + 0.24)), segments=6, center=(lx, ly, (2.50 + lz + 0.24) * 0.5), mat_idx=6)
        # Flared hexagonal bronze-trimmed pagoda lantern cap & bottom saucer
        _bm_add_lathe(
            bm,
            [(0.22, lz + 0.13), (0.16, lz + 0.20), (0.04, lz + 0.26)],
            segments=6,
            center=(lx, ly, 0.0),
            mat_idx=3,
            cap_bottom=True,
            cap_top=True,
        )
        _bm_add_lathe(
            bm,
            [(0.06, lz - 0.20), (0.17, lz - 0.15), (0.16, lz - 0.12)],
            segments=6,
            center=(lx, ly, 0.0),
            mat_idx=6,
            cap_bottom=True,
            cap_top=True,
        )
        for k in range(6):
            a = 2.0 * math.pi * k / 6.0
            _bm_add_cylinder(bm, 0.011, 0.011, 0.26, segments=5, center=(lx + math.cos(a) * 0.145, ly + math.sin(a) * 0.145, lz), mat_idx=6)

        # Glowing cylindrical-oval Washi Chochin core mapped to washi_chochin (Q4) via Mat_JP_Detail_Emissive!
        bm_em = bmesh.new()
        w_bl = three_to_blender(w_pos)
        shrine_lantern_prof = [
            (0.084, -0.124),
            (0.112, -0.072),
            (0.120, 0.0),
            (0.112, 0.072),
            (0.084, 0.124),
        ]
        _bm_add_uv_lathe_cylindrical(
            bm_em,
            shrine_lantern_prof,
            atlas_uv["washi_chochin"],
            segments=20,
            center=(w_bl.x, w_bl.y, w_bl.z),
            mat_idx=0,
            phase_offset=lantern_phase,
            u_repeats=2,
            v_crop=(0.14, 0.86),
            cap_bottom=True,
            cap_top=True,
        )
        em_objs.append(
            _finalize_object(
                bm_em,
                f"Emissive_JP_Lantern_Inari_{suffix}",
                [mats["detail_emissive"]],
                groups["Japan_Emissive"],
                sharp_angle_deg=60.0,
                recalc_normals=False,
            )
        )

    # 6. Twin Sculpted Stone Kitsune Fox Statues flanking the front steps (world [10.55/-10.15] & [13.85/-10.15])
    _add_kitsune_statue(bm, (-1.65, -2.25, 0.0), rot_z=math.radians(16.0), holding_scroll=True, stone_idx=4, basalt_idx=5, cloth_idx=7, gold_idx=6)
    _add_kitsune_statue(bm, (1.65, -2.25, 0.0), rot_z=math.radians(-16.0), holding_scroll=False, stone_idx=4, basalt_idx=5, cloth_idx=7, gold_idx=6)

    # 7. Three Miniature Senbon Torii Mini-Gates lining the stone staircase at X=12.2, Z=-7.0, -7.8, -8.6!
    # Staircase ascends linearly from Y=0.0 at Z=-6.6 up to Y=0.60 at Z=-8.4 (flat 0.60 at Z=-8.6)
    for z_world, y_stair, embed in ((-7.0, 0.133, 0.42), (-7.8, 0.400, 0.46), (-8.6, 0.600, 0.26)):
        rel = three_to_blender((12.2, y_stair, z_world)) - pivot_bl
        _add_mini_torii(
            bm,
            (rel.x, rel.y, rel.z),
            span_x=2.76,
            height_z=2.62,
            base_embed=embed,
            vermilion_idx=0,
            basalt_idx=5,
            kawara_idx=3,
            cedar_idx=1,
            gold_idx=6,
        )

    _finalize_object(bm, "Inari_Shrine_Sculpt", mat_list, root, sharp_angle_deg=48.0, uv_scale=0.65)

    # 8. Interactive Pivoted Brass Suzu Bell + Braided White/Red Rope: Shrine_Suzu_Pivot (child of Prop_Inari_Shrine!)
    # Exact pivot at top hanging bracket under front porch lintel: local (0.0, -1.62, 2.22)
    bm_suzu = bmesh.new()
    suzu_mats = [mats["gold_brass"], mats["cloth_red"], mats["vending_body"]]
    _init_white_vcol(bm_suzu)

    # Top brass mounting eye & suspension chain down to Suzu bell (z = 0.0 .. -0.24m)
    _bm_add_cylinder(bm_suzu, 0.022, 0.022, 0.09, segments=10, center=(0.0, 0.0, -0.045), mat_idx=0)
    # Sculpted hollow-slotted brass Suzu shrine gong bell (centered at z = -0.22m, r = 0.145m!)
    suzu_prof = [
        (0.030, -0.09),
        (0.095, -0.115),
        (0.142, -0.175),
        (0.156, -0.215),  # crisp equatorial rib collar
        (0.156, -0.235),
        (0.138, -0.280),
        (0.088, -0.335),
        (0.028, -0.352),
    ]
    _bm_add_lathe(bm_suzu, suzu_prof, segments=16, center=(0.0, 0.0, 0.0), mat_idx=0, cap_top=True, cap_bottom=True)
    # Decorative vertical seam band & bottom clapper eyelet
    _bm_add_cylinder(bm_suzu, 0.036, 0.036, 0.045, segments=10, center=(0.0, 0.0, -0.368), mat_idx=0)

    # Thick helical 3-strand braided white-and-red Suzu-o bell rope (z = -0.37 .. -0.96m)!
    n_rope = 11
    for strand_i in range(3):
        m_idx = 1 if strand_i == 0 else 2
        col = None if m_idx == 1 else "#ffffff"
        phase = strand_i * (2.0 * math.pi / 3.0)
        pts_r = []
        rads_r = []
        for k in range(n_rope):
            t = k / (n_rope - 1)
            zz = -0.37 - 0.56 * t
            twist = phase + t * math.pi * 5.0
            swell = 0.026 + 0.012 * math.sin(t * math.pi)
            pts_r.append((math.cos(twist) * swell, math.sin(twist) * swell, zz))
            rads_r.append(0.023 + 0.007 * math.sin(t * math.pi))
        _bm_add_tube(bm_suzu, pts_r, rads_r, segments=5, mat_idx=m_idx, color=col)
    # Gold collar ring & flared red/white tassel knot at bottom of rope (clears Saisen box top at z=0.78!)
    _bm_add_cylinder(bm_suzu, 0.054, 0.054, 0.042, segments=12, center=(0.0, 0.0, -0.94), mat_idx=0)
    _bm_add_cylinder(bm_suzu, 0.068, 0.046, 0.10, segments=12, center=(0.0, 0.0, -1.01), mat_idx=1)

    _finalize_object(
        bm_suzu,
        "Shrine_Suzu_Pivot",
        suzu_mats,
        root,
        location=(0.0, -1.62, 1.90),
        sharp_angle_deg=52.0,
        uv_scale=1.5,
    )

    # Colliders (Shrine body, Saisen box, Twin Kitsune — keeping Senbon Torii stairs 100% open!)
    px, py, pz = pivot_three
    col_mat = mats["basalt_dark"]
    _add_collider_boxes_merged(
        "Col_Inari_Shrine_Blockers",
        [
            ((px, py + 1.80, pz), (3.76, 3.60, 2.98), 0.0),
            ((px, py + 0.45, pz + 1.78), (1.22, 0.90, 0.62), 0.0),
            ((px - 1.65, py + 0.72, pz + 2.25), (0.66, 1.44, 0.70), 0.0),
            ((px + 1.65, py + 0.72, pz + 2.25), (0.66, 1.44, 0.70), 0.0),
        ],
        groups["Col_Japan_Blockers"],
        col_mat,
    )

    return root, em_objs


# ---------------------------------------------------------------------------
# Landmark 7: Prop_Ema_Board at [8.6, 0.60, -10.8]
# ---------------------------------------------------------------------------


def _build_ema_board(
    pivot_three: tuple[float, float, float],
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, list[bpy.types.Object]]:
    pivot_bl = three_to_blender(pivot_three)
    # Angled gently toward shrine terrace center [12.2, 0.60, -10.0] -> facing +X/+Z
    rot_z = rot_z_for_three_dir(0.86, 0.51)
    root = _create_empty("Prop_Ema_Board", pivot_bl, groups["Japan_Static"], rot_euler=(0.0, 0.0, rot_z))

    mat_list = [
        mats["cedar_dark"],    # 0 (rack frame, posts, foot braces)
        mats["hinoki"],        # 1 (rafters & horizontal hanging backing strips)
        mats["kawara"],        # 2 (mini gabled tile roof)
        mats["basalt_dark"],   # 3 (stone foot pads)
        mats["tatami"],        # 4 (sacred twisted shimenawa straw rope)
        mats["cloth_red"],     # 5 (ema hanging cords)
        mats["gold_brass"],    # 6 (roof gable bosses)
        mats["vending_body"],  # 7 (18 colorful pentagonal ema plaques + 4 white shide streamers!)
    ]
    bm = bmesh.new()
    _init_white_vcol(bm)

    # Frame dimensions: 1.85m W x 1.85m H
    post_x = 0.84
    # 1. Grounded basalt foot pads + twin dark-cedar upright posts + flared foot braces (hikae-bashira)
    for side in (-1.0, 1.0):
        px_p = side * post_x
        _bm_add_box(bm, (0.20, 0.66, 0.08), center=(px_p, 0.0, 0.03), mat_idx=3, bevel=0.012)
        _bm_add_box(bm, (0.11, 0.11, 1.58), center=(px_p, 0.0, 0.82), mat_idx=0, bevel=0.010)
        # Forward & backward stabilizing foot shoes + angled knee braces
        _bm_add_box(bm, (0.10, 0.58, 0.09), center=(px_p, 0.0, 0.11), mat_idx=0, bevel=0.008)
        for fy in (-1.0, 1.0):
            _bm_add_box(
                bm,
                (0.07, 0.08, 0.34),
                center=(px_p, fy * 0.14, 0.25),
                rot=(fy * math.radians(-38.0), 0.0, 0.0),
                mat_idx=0,
                bevel=0.006,
            )

    # Top header beam + lower sill beam + 3 horizontal hanging rail bars
    _bm_add_box(bm, (1.92, 0.10, 0.10), center=(0.0, 0.0, 1.54), mat_idx=0, bevel=0.010)
    _bm_add_box(bm, (1.82, 0.08, 0.07), center=(0.0, 0.0, 0.44), mat_idx=0, bevel=0.008)
    rail_zs = (0.64, 0.95, 1.26)
    for rz in rail_zs:
        _bm_add_box(bm, (1.72, 0.05, 0.045), center=(0.0, 0.0, rz), mat_idx=1, bevel=0.006)
        _bm_add_cylinder(bm, 0.011, 0.011, 1.66, segments=6, center=(0.0, -0.045, rz), rot=(0.0, math.pi * 0.5, 0.0), mat_idx=0)

    # 2. Mini Gabled Dark-Tile Roof covering the Ema Rack (top ridge at ~1.86m!)
    _add_curved_gabled_roof(
        bm,
        width_x=2.12,
        depth_y=0.90,
        eave_z=1.54,
        ridge_z=1.86,
        sori_lift=0.04,
        tile_idx=2,
        hinoki_idx=1,
        cedar_idx=0,
        gold_idx=6,
        n_ribs=7,
        n_rafters=5,
        ridge_axis="X",
    )

    # 3. Sacred Twisted Shimenawa Straw Rope draped across upper front beam + 4 White Zigzag Shide!
    for strand_i in range(2):
        phase = strand_i * math.pi
        pts_sh = []
        rads_sh = []
        for k in range(11):
            u = -1.0 + 2.0 * k / 10.0
            xx = u * 0.82
            sag = -0.055 * (1.0 - u * u)
            thick = 0.036 * (1.0 - 0.52 * (u * u)) + 0.012
            tw = phase + u * math.pi * 4.5
            pts_sh.append((xx, -0.082 + math.cos(tw) * thick * 0.45, 1.46 + sag + math.sin(tw) * thick * 0.45))
            rads_sh.append(thick * 0.62)
        _bm_add_tube(bm, pts_sh, rads_sh, segments=5, mat_idx=4)

    for sx_sh in (-0.54, -0.18, 0.18, 0.54):
        u_s = sx_sh / 0.82
        sag_s = -0.055 * (1.0 - u_s * u_s)
        _add_shide_streamer(bm, (sx_sh, -0.105, 1.42 + sag_s), scale=0.82, rot_z=0.0, mat_idx=7, color="#ffffff")

    # 4. Eighteen Painted Pentagonal Wooden Ema Plaques hanging in 3 neat rows (6 per row)!
    # Dedicated UV0-mapped child mesh (Mat_JP_Detail_Atlas, ZERO vertex colors, ZERO extra draw calls!)
    atlas_uv = _load_japan_atlas_uv()
    ema_tiles = ("ema_fox", "ema_neko", "ema_fuji", "ema_daruma")
    back_uv = atlas_uv["ema_wood_back"]
    bu0, bv0, bu1, bv1 = back_uv
    bm_ema = bmesh.new()
    uv_ema = _ensure_uv_layer(bm_ema)
    tag_ema = _ensure_explicit_uv_tag(bm_ema)

    hw, hh, roof_h, hd = 0.085, 0.056, 0.024, 0.008
    shoulder_z = hh * 0.68
    z_min_p = -hh
    z_max_p = hh + roof_h
    z_span_p = z_max_p - z_min_p
    pent_2d = [(-hw, -hh), (hw, -hh), (hw, shoulder_z), (0.0, z_max_p), (-hw, shoulder_z)]

    for row_i, rz in enumerate(rail_zs):
        for col_i in range(6):
            idx = row_i * 6 + col_i
            ex = -0.66 + col_i * 0.264 + ((idx % 3) - 1) * 0.012
            ey = -0.062
            ez = rz - 0.125
            swing = math.radians(((idx * 17) % 15) - 7)  # natural subtle +-7 deg hang angle

            # Red hanging cord loop up to rail (in Ema_Board_Sculpt)
            _bm_add_cylinder(bm, 0.005, 0.005, 0.075, segments=5, center=(ex, ey + 0.008, rz - 0.038), mat_idx=5)

            cs, sn = math.cos(swing), math.sin(swing)

            def _ep(lx: float, lz: float, ly: float) -> tuple[float, float, float]:
                rx = lx * cs - lz * sn
                rz_l = lx * sn + lz * cs
                return (ex + rx, ey + ly, ez + rz_l)

            front_verts = [bm_ema.verts.new(_ep(px_e, pz_e, -hd)) for px_e, pz_e in pent_2d]
            back_verts = [bm_ema.verts.new(_ep(px_e, pz_e, hd)) for px_e, pz_e in pent_2d]

            # Front pentagonal face (-Y facing): exact planar UV projection into tile [uMin..uMax, vMin..vMax]
            tu0, tv0, tu1, tv1 = atlas_uv[ema_tiles[idx % 4]]
            f_front = bm_ema.faces.new(front_verts)
            f_front.material_index = 0
            f_front[tag_ema] = 1
            for loop, (px_e, pz_e) in zip(f_front.loops, pent_2d):
                u_n = (px_e + hw) / (2.0 * hw)
                v_n = (pz_e - z_min_p) / z_span_p
                loop[uv_ema].uv = (tu0 + u_n * (tu1 - tu0), tv0 + v_n * (tv1 - tv0))

            # Back pentagonal face (+Y facing): ema_wood_back
            f_back = bm_ema.faces.new(list(reversed(back_verts)))
            f_back.material_index = 0
            f_back[tag_ema] = 1
            for loop, (px_e, pz_e) in zip(f_back.loops, reversed(pent_2d)):
                u_n = 1.0 - (px_e + hw) / (2.0 * hw)
                v_n = (pz_e - z_min_p) / z_span_p
                loop[uv_ema].uv = (bu0 + u_n * (bu1 - bu0), bv0 + v_n * (bv1 - bv0))

            # 5 perimeter side faces (outward CCW): ema_wood_back wood grain
            n_p = len(pent_2d)
            for si in range(n_p):
                sj = (si + 1) % n_p
                f_side = bm_ema.faces.new((front_verts[si], back_verts[si], back_verts[sj], front_verts[sj]))
                f_side.material_index = 0
                f_side[tag_ema] = 1
                side_uvs = (
                    (bu0 + 0.08 * (bu1 - bu0), bv0 + 0.10 * (bv1 - bv0)),
                    (bu0 + 0.22 * (bu1 - bu0), bv0 + 0.10 * (bv1 - bv0)),
                    (bu0 + 0.22 * (bu1 - bu0), bv0 + 0.90 * (bv1 - bv0)),
                    (bu0 + 0.08 * (bu1 - bu0), bv0 + 0.90 * (bv1 - bv0)),
                )
                for loop, uv in zip(f_side.loops, side_uvs):
                    loop[uv_ema].uv = uv

    _finalize_object(bm, "Ema_Board_Sculpt", mat_list, root, sharp_angle_deg=48.0, uv_scale=1.2)
    _finalize_object(
        bm_ema,
        "Ema_Plaques_Atlas",
        [mats["detail_atlas"]],
        root,
        sharp_angle_deg=48.0,
        recalc_normals=False,
    )

    # Rotated collider box
    px, py, pz = pivot_three
    _add_collider_box(
        "Col_Ema_Board",
        (px, py + 0.94, pz),
        (1.96, 1.88, 0.72),
        groups["Col_Japan_Blockers"],
        mats["basalt_dark"],
        rot_y_rad=rot_z,
    )

    return root, []


# ---------------------------------------------------------------------------
# Landmark 8: Prop_Onsen_Pool at [-12.6, 0.0, -10.8] (with Japan_Onsen_Water)
# ---------------------------------------------------------------------------


def _build_onsen_pool(
    pivot_three: tuple[float, float, float],
    groups: dict[str, bpy.types.Object],
    mats: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, list[bpy.types.Object], bpy.types.Object]:
    pivot_bl = three_to_blender(pivot_three)
    root = _create_empty("Prop_Onsen_Pool", pivot_bl, groups["Japan_Static"])

    mat_list = [
        mats["basalt_dark"],   # 0 (volcanic boulders & pool basin)
        mats["stone_mossy"],   # 1 (Yukimi stone lantern)
        mats["bamboo_dry"],    # 2 (curved woven Takegaki bamboo fence & spout)
        mats["bamboo_green"],  # 3 (fresh bamboo water spout collar & yuzu stems)
        mats["cedar_dark"],    # 4 (fence posts & dark rope lashings)
        mats["hinoki"],        # 5 (SE Hinoki stepping deck, oke bucket & bath stool)
        mats["gold_brass"],    # 6 (copper/brass oke bucket hoops)
        mats["vending_body"],  # 7 (6 bright yellow Yuzu citrus fruits & folded white bath towel!)
        mats["glass_vending"], # 8 (kakehi pouring water stream)
        mats["moss_ground"],   # 9 (moss cushions draped atop volcanic boulders)
    ]
    bm = bmesh.new()
    _init_white_vcol(bm)

    # 1. Recessed Volcanic Stone Pool Floor & Inner Submerged Sitting Ledge (below Y = 0.22m water!)
    # Outer basin rim rx=2.25m, ry=1.90m (ellipse in Blender XY; note +Y Blender = -Z Three.js North!)
    basin_prof = [
        (0.05, -0.32),
        (1.55, -0.32),
        (1.75, -0.06),  # comfortable submerged stone sitting bench around inner perimeter!
        (2.08, -0.04),
        (2.38, 0.24),
    ]
    _bm_add_lathe(bm, basin_prof, segments=22, center=(0.0, 0.0, 0.0), scale_xy=(1.04, 0.88), mat_idx=0, cap_bottom=True)

    # 2. Ring of 18 Sculpted Stratified Volcanic Boulders (5.4m x 4.6m organic Rotenburo ring!)
    # SE entry deck sits around Blender angle -42 deg (Three.js +X/+Z -> Blender +X/-Y), so lower boulders there!
    n_boulders = 18
    for bi in range(n_boulders):
        ang = (2.0 * math.pi * bi) / n_boulders + 0.14 * math.sin(bi * 1.9)
        ca, sa = math.cos(ang), math.sin(ang)
        # Check proximity to SE entry deck direction (ang around -pi/4 = -0.785 rad in Blender)
        d_entry = abs(((ang + math.pi * 0.25 + math.pi) % (2.0 * math.pi)) - math.pi)
        if d_entry < 0.42:
            # Keep SE deck entry threshold open & low for smooth step-in!
            continue

        # Taller dramatic volcanic cliffs along NW back edge (Blender -X/+Y, ang ~ +2.35 rad)
        nw_factor = max(0.0, (-ca * 0.707 + sa * 0.707))
        rx_ring = 2.28 + 0.22 * math.sin(bi * 2.3)
        ry_ring = 1.92 + 0.18 * math.cos(bi * 1.7)
        bx = ca * rx_ring
        by = sa * ry_ring
        b_rad_x = 0.56 + 0.24 * nw_factor + 0.10 * math.sin(bi * 3.1)
        b_rad_y = 0.48 + 0.20 * nw_factor + 0.09 * math.cos(bi * 2.7)
        b_h = 0.42 + 0.58 * (nw_factor ** 1.2) + 0.10 * math.sin(bi * 4.3)
        _bm_add_boulder(
            bm,
            (b_rad_x, b_rad_y, b_h),
            center=(bx, by, b_h * 0.42 - 0.06),
            rot=(0.0, 0.0, ang + 0.3),
            seed=100 + bi * 3,
            subdivisions=2,
            flat_bottom_z=-0.38,
            mat_idx=0,
            moss_mat_idx=9 if bi % 2 == 0 else None,
            moss_z_thresh=0.62,
        )

    # 3. Six Bright-Yellow Sculpted Yuzu Citrus Fruits Bobbing on Water Surface (Y = 0.22m)!
    yuzu_offsets_three = (
        (-0.36, 0.22, 0.28),
        (0.54, 0.22, -0.34),
        (-0.68, 0.22, -0.50),
        (0.68, 0.22, 0.36),
        (0.06, 0.22, -0.82),
        (-0.88, 0.22, 0.54),
    )
    for yi, (yx, yy_h, yz) in enumerate(yuzu_offsets_three):
        y_bl = three_to_blender((yx, yy_h, yz))
        # Oblate dimpled Japanese Yuzu citrus profile floating half-submerged at z = 0.22m
        yuzu_prof = [
            (0.018, y_bl.z - 0.044),
            (0.056, y_bl.z - 0.026),
            (0.068, y_bl.z + 0.004),
            (0.058, y_bl.z + 0.032),
            (0.022, y_bl.z + 0.048),
        ]
        _bm_add_lathe(
            bm,
            yuzu_prof,
            segments=10,
            center=(y_bl.x, y_bl.y, 0.0),
            mat_idx=7,
            cap_bottom=True,
            cap_top=True,
            color="#fff218",
        )
        # Tiny fresh green citrus calyx star & mini stem
        _bm_add_cylinder(bm, 0.012, 0.005, 0.020, segments=6, center=(y_bl.x, y_bl.y, y_bl.z + 0.052), mat_idx=3)

    # 4. Curved Woven Takegaki (Kenninji-gaki) Bamboo Privacy Fence Wrapping the NW Back Edge!
    # Arc in Blender XY: from West-South-West (172 deg) around North-West (135 deg) to North-North-East (35 deg)
    n_bays = 7
    ang_start = math.radians(176.0)
    ang_end = math.radians(32.0)
    fence_rx, fence_ry = 3.02, 2.66
    fence_h = 1.88
    post_pts: list[tuple[float, float]] = []
    for i in range(n_bays + 1):
        t = i / n_bays
        a = ang_start + (ang_end - ang_start) * t
        px_f, py_f = math.cos(a) * fence_rx, math.sin(a) * fence_ry
        post_pts.append((px_f, py_f))
        # Sturdy vertical dark bamboo/cedar fence post
        _bm_add_cylinder(bm, 0.052, 0.048, fence_h + 0.08, segments=8, center=(px_f, py_f, fence_h * 0.5), mat_idx=4)

    # Packed split dry-bamboo privacy fence panels + 3 horizontal bamboo binding rails + split cap + twine knots!
    for bi in range(n_bays):
        p0 = Vector((post_pts[bi][0], post_pts[bi][1], 0.0))
        p1 = Vector((post_pts[bi + 1][0], post_pts[bi + 1][1], 0.0))
        seg_v = p1 - p0
        seg_len = seg_v.length
        seg_ang = math.atan2(seg_v.y, seg_v.x)
        mid = (p0 + p1) * 0.5

        # Solid woven dry-bamboo wall core + 4 fluted vertical bamboo slats per bay for tactile shadow depth
        _bm_add_box(bm, (seg_len, 0.055, fence_h - 0.06), center=(mid.x, mid.y, fence_h * 0.5), rot=(0.0, 0.0, seg_ang), mat_idx=2)
        for si in range(4):
            frac = (si + 0.5) / 4.0
            sp = p0.lerp(p1, frac)
            _bm_add_cylinder(bm, 0.036, 0.036, fence_h - 0.06, segments=5, center=(sp.x, sp.y, fence_h * 0.5), mat_idx=2)

        # 3 horizontal rounded bamboo binding rails (osae-buchi) + split-bamboo ridge cap (kasabuchi)
        for hz in (0.36, 0.96, 1.56):
            _bm_add_box(bm, (seg_len + 0.04, 0.095, 0.052), center=(mid.x, mid.y, hz), rot=(0.0, 0.0, seg_ang), mat_idx=2)
        _bm_add_box(bm, (seg_len + 0.08, 0.13, 0.075), center=(mid.x, mid.y, fence_h + 0.02), rot=(0.0, 0.0, seg_ang), mat_idx=2, bevel=0.015)

    # Black shuro-nawa palm-rope criss-cross lashings at every fence post
    for px_f, py_f in post_pts:
        for hz in (0.36, 0.96, 1.56):
            _bm_add_box(bm, (0.12, 0.12, 0.065), center=(px_f, py_f, hz), mat_idx=4)

    # 5. Carved Rock & Bamboo Kakehi Hot-Spring Water Spout on tall NW rock cairn!
    # Local NW corner: (-1.45, +1.35) in Blender -> pouring inward toward (-0.75, +0.70, 0.22)
    _bm_add_boulder(bm, (0.62, 0.54, 0.68), center=(-1.62, 1.48, 0.58), seed=185, subdivisions=2, mat_idx=0, moss_mat_idx=9)
    spout_pts = [
        (-1.68, 1.52, 0.92),
        (-1.26, 1.14, 0.80),
        (-0.88, 0.80, 0.68),
    ]
    _bm_add_tube(bm, spout_pts, [0.058, 0.052, 0.048], segments=10, mat_idx=2)
    # Green bamboo collar ring & black twine tie
    _bm_add_cylinder(bm, 0.062, 0.062, 0.06, segments=10, center=(-1.26, 1.14, 0.80), rot=(math.radians(22.0), math.radians(-18.0), math.radians(-42.0)), mat_idx=3)
    # Translucent arched pouring hot-spring water ribbon descending into pool surface (z = 0.22m)
    pour_pts = [
        (-0.88, 0.80, 0.66),
        (-0.76, 0.69, 0.52),
        (-0.68, 0.62, 0.34),
        (-0.64, 0.58, 0.20),
    ]
    _bm_add_tube(bm, pour_pts, [0.032, 0.028, 0.026, 0.036], segments=8, mat_idx=8, color="#7be6df")

    # 6. Wide Yukimi Snow-Viewing Stone Lantern at EXACT world [-14.6, 0.0, -9.8] (fire-box Y = 1.05m!)
    yukimi_rel = three_to_blender((-14.6, 0.0, -9.8)) - pivot_bl
    bm_em_yukimi = bmesh.new()
    _add_yukimi_lantern(
        bm,
        bm_em_yukimi,
        (yukimi_rel.x, yukimi_rel.y, yukimi_rel.z),
        firebox_z_rel=1.05,
        stone_idx=1,
        basalt_idx=0,
        em_idx=0,
    )
    bmesh.ops.transform(bm_em_yukimi, matrix=Matrix.Translation(pivot_bl), verts=list(bm_em_yukimi.verts))
    em_yukimi = _finalize_object(
        bm_em_yukimi,
        "Emissive_JP_Lantern_Onsen",
        [mats["em_lantern"]],
        groups["Japan_Emissive"],
        sharp_angle_deg=55.0,
    )

    # 7. Glowing Submerged Warm Rock Lights (Emissive_JP_Onsen_Glow, tucked smoothly beneath Y = 0.22m water!)
    bm_em_onsen = bmesh.new()
    for ang_deg in (35.0, 125.0, 215.0, 305.0):
        a = math.radians(ang_deg)
        gx = pivot_bl.x + math.cos(a) * 1.46
        gy = pivot_bl.y + math.sin(a) * 1.22
        _bm_add_sphere(bm_em_onsen, (0.20, 0.14, 0.045), center=(gx, gy, 0.05), rot=(0.0, 0.0, a), u_segments=8, v_segments=4, mat_idx=0)
    em_onsen_glow = _finalize_object(
        bm_em_onsen,
        "Emissive_JP_Onsen_Glow",
        [mats["em_onsen"]],
        groups["Japan_Emissive"],
        sharp_angle_deg=65.0,
    )

    # 8. Wooden Hinoki Stepping Deck (top Y = 0.28m, cleanly ABOVE Y=0.22m water!) + Oke Bucket & Bath Stool!
    # SE entry deck centered cleanly along SE rim: Blender (+1.92, -1.78), rotated -42 deg!
    deck_cx, deck_cy = 1.92, -1.78
    deck_rot = math.radians(-42.0)  # deck width spans tangential to SE rim, depth walks toward pool!
    deck_top_h = 0.28
    cd, sd = math.cos(deck_rot), math.sin(deck_rot)

    def _dw(lx: float, ly: float, lz: float) -> tuple[float, float, float]:
        return (deck_cx + lx * cd - ly * sd, deck_cy + lx * sd + ly * cd, lz)

    # Grounded dark cedar support sleepers & 9 Hinoki deck slats (2.14m W x 1.38m D, top at Y = 0.28m)
    _bm_add_box(bm, (2.06, 1.32, 0.24), center=_dw(0.0, 0.0, 0.12), rot=(0.0, 0.0, deck_rot), mat_idx=4)
    for pi in range(9):
        py_s = -0.60 + pi * 0.150
        _bm_add_box(bm, (2.14, 0.136, 0.036), center=_dw(0.0, py_s, deck_top_h - 0.018), rot=(0.0, 0.0, deck_rot), mat_idx=5)
    # Lower Hinoki entry step on outer SE edge (top at Y = 0.14m)
    _bm_add_box(bm, (1.72, 0.40, 0.14), center=_dw(0.0, -0.86, 0.07), rot=(0.0, 0.0, deck_rot), mat_idx=5)

    # Coopered Hinoki Oke Bath Bucket (bound with 2 gleaming brass/copper hoops!) + folded white towel
    oke_c = _dw(-0.62, 0.16, deck_top_h + 0.002)
    oke_prof = [
        (0.115, 0.0),
        (0.136, 0.135),
        (0.124, 0.135),
        (0.105, 0.025),
    ]
    _bm_add_lathe(bm, oke_prof, segments=14, center=oke_c, mat_idx=5, cap_bottom=True)
    for hz_h, r_h in ((0.036, 0.123), (0.102, 0.133)):
        _bm_add_cylinder(bm, r_h, r_h + 0.002, 0.014, segments=14, center=(oke_c[0], oke_c[1], oke_c[2] + hz_h), mat_idx=6, cap_ends=False)
    # Folded white onsen bath towel (tenugui) neatly stacked beside oke bucket
    _bm_add_box(bm, (0.24, 0.16, 0.038), center=_dw(-0.66, -0.16, deck_top_h + 0.021), rot=(0.0, 0.0, deck_rot + 0.22), mat_idx=7, bevel=0.010, color="#f6f3eb")

    # Hinoki Wooden Bath Stool (Furo-isu) seated on right side of deck
    st_c = (0.64, 0.10)
    _bm_add_box(bm, (0.34, 0.22, 0.032), center=_dw(st_c[0], st_c[1], deck_top_h + 0.225), rot=(0.0, 0.0, deck_rot - 0.15), mat_idx=5, bevel=0.006)
    for sx_l in (-0.12, 0.12):
        _bm_add_box(bm, (0.028, 0.19, 0.22), center=_dw(st_c[0] + sx_l, st_c[1], deck_top_h + 0.11), rot=(0.0, 0.0, deck_rot - 0.15), mat_idx=5)
    _bm_add_box(bm, (0.22, 0.032, 0.045), center=_dw(st_c[0], st_c[1], deck_top_h + 0.09), rot=(0.0, 0.0, deck_rot - 0.15), mat_idx=5)

    _finalize_object(bm, "Onsen_Pool_Sculpt", mat_list, root, sharp_angle_deg=48.0, uv_scale=0.8)

    # 9. Smooth Subdivided Water Mesh: Japan_Onsen_Water under Japan_Water at EXACT Y = 0.22m with clean UV0 [0..1]!
    bm_water = bmesh.new()
    _init_white_vcol(bm_water)
    w_rx, w_ry = 2.24, 1.88
    n_rings_w = 6
    n_seg_w = 24
    # Center vertex + concentric elliptical rings for smooth radial vertex distribution
    v_center = bm_water.verts.new((0.0, 0.0, 0.0))
    w_rings: list[list[bmesh.types.BMVert]] = []
    for ri in range(1, n_rings_w + 1):
        t = ri / n_rings_w
        ring: list[bmesh.types.BMVert] = []
        for si in range(n_seg_w):
            a = (2.0 * math.pi * si) / n_seg_w
            # Gentle organic edge contour matching inner boulder basin
            wob = 1.0 + 0.035 * math.sin(a * 3.0 + 0.4) * t
            ring.append(bm_water.verts.new((math.cos(a) * w_rx * t * wob, math.sin(a) * w_ry * t * wob, 0.0)))
        w_rings.append(ring)

    # Center fan
    for si in range(n_seg_w):
        sj = (si + 1) % n_seg_w
        f = bm_water.faces.new((v_center, w_rings[0][si], w_rings[0][sj]))
        f.material_index = 0
    # Concentric quad bands
    for ri in range(n_rings_w - 1):
        r0 = w_rings[ri]
        r1 = w_rings[ri + 1]
        for si in range(n_seg_w):
            sj = (si + 1) % n_seg_w
            f = bm_water.faces.new((r0[si], r1[si], r1[sj], r0[sj]))
            f.material_index = 0
    _paint_faces(bm_water, list(bm_water.faces), "#5be0d6")

    def _apply_onsen_planar_uv0(mesh: bpy.types.Mesh) -> None:
        """Assign clean normalized [0..1] planar UV0 across the entire water ellipse."""
        uv_layer = mesh.uv_layers.get("UVMap") or mesh.uv_layers.new(name="UVMap")
        uv_data = uv_layer.data
        verts = mesh.vertices
        inv_x = 0.5 / (w_rx * 1.04)
        inv_y = 0.5 / (w_ry * 1.04)
        for poly in mesh.polygons:
            for loop_idx in poly.loop_indices:
                v = verts[mesh.loops[loop_idx].vertex_index].co
                u = max(0.0, min(1.0, 0.5 + v.x * inv_x))
                w = max(0.0, min(1.0, 0.5 + v.y * inv_y))
                uv_data[loop_idx].uv = (u, w)

    water_loc_bl = three_to_blender((pivot_three[0], 0.22, pivot_three[2]))
    onsen_water_obj = _finalize_object(
        bm_water,
        "Japan_Onsen_Water",
        [mats["glass_vending"]],
        groups["Japan_Water"],
        location=water_loc_bl,
        sharp_angle_deg=0.0,  # Keep water 100% smooth & contiguous!
        custom_uv_fn=_apply_onsen_planar_uv0,
    )

    # 10. Walkable Hinoki Entry Deck under Col_Japan_Floors + Boulder/Fence/Yukimi Colliders under Col_Japan_Blockers
    def _d_three(lx: float, ly: float, y_h: float) -> tuple[float, float, float]:
        wb = pivot_bl + Vector(_dw(lx, ly, y_h))
        return blender_to_three(wb)

    onsen_floor_quads = [
        # Main Hinoki entry deck top (Y = 0.28m, dry above water!)
        [_d_three(-1.08, -0.70, deck_top_h), _d_three(1.08, -0.70, deck_top_h), _d_three(1.08, 0.70, deck_top_h), _d_three(-1.08, 0.70, deck_top_h)],
        # Smooth SE entry ramp from ground Y = 0.0 up onto deck Y = 0.28m
        [_d_three(-0.92, -1.24, 0.00), _d_three(0.92, -1.24, 0.00), _d_three(0.92, -0.70, deck_top_h), _d_three(-0.92, -0.70, deck_top_h)],
    ]
    _add_collider_surface("Col_Onsen_Deck_Floor", onsen_floor_quads, groups["Col_Japan_Floors"], mats["basalt_dark"])

    # Pool basin rim, NW bamboo privacy fence & Yukimi lantern blockers merged cleanly
    col_mat = mats["basalt_dark"]
    onsen_boxes: list[tuple[tuple[float, float, float], tuple[float, float, float], float]] = []
    for ci in range(8):
        a = (2.0 * math.pi * ci) / 8.0
        cx_c = pivot_bl.x + math.cos(a) * 2.15
        cy_c = pivot_bl.y + math.sin(a) * 1.82
        onsen_boxes.append((blender_to_three((cx_c, cy_c, 0.55)), (1.65, 1.10, 0.90), a + math.pi * 0.5))
    for bi in range(n_bays):
        p0 = Vector((post_pts[bi][0], post_pts[bi][1], 0.0))
        p1 = Vector((post_pts[bi + 1][0], post_pts[bi + 1][1], 0.0))
        mid = pivot_bl + (p0 + p1) * 0.5
        seg_v = p1 - p0
        onsen_boxes.append((blender_to_three((mid.x, mid.y, 0.95)), (seg_v.length + 0.12, 1.90, 0.28), math.atan2(seg_v.y, seg_v.x)))
    onsen_boxes.append(((-14.6, 0.78, -9.8), (1.05, 1.56, 1.05), 0.0))
    _add_collider_boxes_merged("Col_Onsen_Pool_Blockers", onsen_boxes, groups["Col_Japan_Blockers"], col_mat)

    return root, [em_yukimi, em_onsen_glow], onsen_water_obj


# ---------------------------------------------------------------------------
# Metrics Helper & Public API Entrypoint
# ---------------------------------------------------------------------------


def _count_subtree_tris(obj: bpy.types.Object) -> int:
    total = 0
    if obj.type == "MESH" and obj.data is not None:
        total += sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
    for ch in obj.children:
        total += _count_subtree_tris(ch)
    return total


def build_japan_landmarks(
    layout: dict | None,
    groups: dict[str, bpy.types.Object],
) -> dict[str, Any]:
    """Build all 8 sculpted Japanese Sanctuary landmarks into the canonical scene groups.

    Args:
        layout: Optional parsed dict from `japan_layout.json` (can be None to use canonical pivots).
        groups: Dict mapping canonical Empty parent nodes (`Japan_Static`, `Japan_Foliage`,
            `Japan_Emissive`, `Japan_Water`, `Japan_Dynamic`, `Col_Japan_Floors`,
            `Col_Japan_Blockers`). Any missing group is created safely at origin.

    Returns:
        Summary dictionary with created prop roots, animated pivots, water mesh, emissive
        objects, shared materials, and triangle metrics.
    """
    for gname in CANONICAL_GROUPS:
        if gname not in groups or groups[gname] is None:
            groups[gname] = _create_empty(gname, (0.0, 0.0, 0.0), None)

    mats = _build_japan_materials()

    props: dict[str, bpy.types.Object] = {}
    all_emissives: list[bpy.types.Object] = []

    p1 = _resolve_pivot(layout, "Prop_Torii_Gate")
    props["Prop_Torii_Gate"], ems = _build_torii_gate(p1, groups, mats)
    all_emissives.extend(ems)

    p2 = _resolve_pivot(layout, "Prop_Vending_Machine")
    props["Prop_Vending_Machine"], ems = _build_vending_machine(p2, groups, mats)
    all_emissives.extend(ems)

    p3 = _resolve_pivot(layout, "Prop_Jizo_Shrine")
    props["Prop_Jizo_Shrine"], ems = _build_jizo_shrine(p3, groups, mats)
    all_emissives.extend(ems)

    p4 = _resolve_pivot(layout, "Prop_Tea_Pavilion")
    props["Prop_Tea_Pavilion"], ems = _build_tea_pavilion(p4, groups, mats)
    all_emissives.extend(ems)

    p5 = _resolve_pivot(layout, "Prop_Shishi_Odoshi")
    props["Prop_Shishi_Odoshi"], ems = _build_shishi_odoshi(p5, groups, mats)
    all_emissives.extend(ems)

    p6 = _resolve_pivot(layout, "Prop_Inari_Shrine")
    props["Prop_Inari_Shrine"], ems = _build_inari_shrine(p6, groups, mats)
    all_emissives.extend(ems)

    p7 = _resolve_pivot(layout, "Prop_Ema_Board")
    props["Prop_Ema_Board"], ems = _build_ema_board(p7, groups, mats)
    all_emissives.extend(ems)

    p8 = _resolve_pivot(layout, "Prop_Onsen_Pool")
    props["Prop_Onsen_Pool"], ems, onsen_water = _build_onsen_pool(p8, groups, mats)
    all_emissives.extend(ems)

    # Compute exact metrics
    per_prop_tris = {name: _count_subtree_tris(obj) for name, obj in props.items()}
    emissive_tris = sum(_count_subtree_tris(o) for o in all_emissives)
    water_tris = _count_subtree_tris(onsen_water)
    col_tris = _count_subtree_tris(groups["Col_Japan_Floors"]) + _count_subtree_tris(groups["Col_Japan_Blockers"])
    total_tris = sum(per_prop_tris.values()) + emissive_tris + water_tris + col_tris

    return {
        "props": props,
        "emissives": all_emissives,
        "water": onsen_water,
        "animated_pivots": {
            "Shishi_Arm_Pivot": bpy.data.objects.get("Shishi_Arm_Pivot"),
            "Shrine_Suzu_Pivot": bpy.data.objects.get("Shrine_Suzu_Pivot"),
        },
        "materials": list(mats.values()),
        "metrics": {
            "total_tris": total_tris,
            "per_prop_tris": per_prop_tris,
            "emissive_tris": emissive_tris,
            "water_tris": water_tris,
            "collider_tris": col_tris,
            "material_count": len(mats),
        },
    }


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    test_groups = {name: _create_empty(name, (0.0, 0.0, 0.0), None) for name in CANONICAL_GROUPS}
    result = build_japan_landmarks(None, test_groups)
    print("Japan Landmarks Metrics:", result["metrics"])
