"""Blender 5.3 interior furniture, editorial styling, and hero interactive props builder.

Public entrypoint:
    build_interior(layout: dict, groups: dict, assets_dir: str) -> dict

Coordinate convention:
    Three.js (x, y, z) [+Y up, +Z front] -> Blender (x, -z, y) [+Z up, -Y front].
    glTF export uses export_yup=True which reverses this mapping identically.
"""

from __future__ import annotations

import json
import math
import os
from pathlib import Path
from typing import Any

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Coordinate & Color Helpers
# ---------------------------------------------------------------------------


def three_to_blender(pos: list[float] | tuple[float, float, float]) -> Vector:
    """Convert Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pos[0]), -float(pos[2]), float(pos[1])))


def blender_to_three(vec: Vector) -> tuple[float, float, float]:
    """Convert Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(vec.x), float(vec.z), -float(vec.y))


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


def _ensure_mat_nodes(mat: bpy.types.Material) -> bpy.types.NodeTree:
    """Blender 5.3-safe guard for material node tree."""
    if not mat.node_tree:
        mat.use_nodes = True
    return mat.node_tree


def _set_bsdf_input(bsdf: bpy.types.Node, name: str, value: Any) -> None:
    inp = bsdf.inputs.get(name)
    if inp is not None:
        inp.default_value = value


# ---------------------------------------------------------------------------
# Dark Nordic Luxury PBR Material Palette
# ---------------------------------------------------------------------------


def _make_pbr_material(
    name: str,
    hex_color: str,
    *,
    roughness: float = 0.65,
    metallic: float = 0.0,
    coat: float = 0.0,
    coat_roughness: float = 0.25,
    sheen: float = 0.0,
    sheen_roughness: float = 0.6,
    alpha: float = 1.0,
    emission_hex: str | None = None,
    emission_strength: float = 0.0,
) -> bpy.types.Material:
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing
    mat = bpy.data.materials.new(name=name)
    nt = _ensure_mat_nodes(mat)
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    _set_bsdf_input(bsdf, "Base Color", hex_to_linear_rgba(hex_color, 1.0))
    _set_bsdf_input(bsdf, "Roughness", roughness)
    _set_bsdf_input(bsdf, "Metallic", metallic)
    _set_bsdf_input(bsdf, "Coat Weight", coat)
    _set_bsdf_input(bsdf, "Coat Roughness", coat_roughness)
    _set_bsdf_input(bsdf, "Sheen Weight", sheen)
    _set_bsdf_input(bsdf, "Sheen Roughness", sheen_roughness)
    _set_bsdf_input(bsdf, "Alpha", alpha)
    if alpha < 0.999 and hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"

    if emission_hex and emission_strength > 0.0:
        _set_bsdf_input(bsdf, "Emission Color", hex_to_linear_rgba(emission_hex, 1.0))
        _set_bsdf_input(bsdf, "Emission Strength", emission_strength)

    return mat


def _make_dashboard_screen_material(
    name: str,
    img_name: str,
    variant: str,
    emission_strength: float = 2.4,
) -> bpy.types.Material:
    """Create a glTF-exportable packed dark-mode dashboard UI emissive screen material."""
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    w, h = 256, 160
    img = bpy.data.images.get(img_name)
    if img is None:
        img = bpy.data.images.new(img_name, width=w, height=h, alpha=False)

    # Pixel buffer (RGBA float, bottom-to-top in Blender image space)
    pixels = [0.0] * (w * h * 4)

    def fill_rect(x0: int, y0: int, x1: int, y1: int, rgba: tuple[float, float, float]) -> None:
        r, g, b = rgba
        cx0 = max(0, min(w, x0))
        cx1 = max(0, min(w, x1))
        cy0 = max(0, min(h, y0))
        cy1 = max(0, min(h, y1))
        for yy in range(cy0, cy1):
            row = yy * w * 4
            for xx in range(cx0, cx1):
                idx = row + xx * 4
                pixels[idx] = r
                pixels[idx + 1] = g
                pixels[idx + 2] = b
                pixels[idx + 3] = 1.0

    bg = (0.025, 0.036, 0.052)
    panel = (0.048, 0.068, 0.095)
    panel_hi = (0.072, 0.098, 0.132)
    cyan = (0.14, 0.78, 0.82)
    amber = (0.94, 0.58, 0.22)
    emerald = (0.16, 0.76, 0.56)
    muted = (0.24, 0.30, 0.38)
    text_dim = (0.42, 0.50, 0.60)

    fill_rect(0, 0, w, h, bg)
    # Top minimalist header bar
    fill_rect(0, h - 16, w, h, panel)
    fill_rect(10, h - 10, 42, h - 6, cyan if variant == "left" else amber)
    fill_rect(w - 38, h - 10, w - 10, h - 6, muted)

    if variant == "left":
        # Left screen: ChillPark code/architecture dark IDE layout
        fill_rect(6, 8, 52, h - 22, panel)
        for i in range(6):
            yy = h - 34 - i * 16
            fill_rect(12, yy, 44, yy + 5, cyan if i == 1 else muted)
        # Main editor card
        fill_rect(60, 48, w - 8, h - 22, panel)
        line_specs = [
            (70, 128, cyan),
            (78, 178, text_dim),
            (78, 152, amber),
            (86, 206, text_dim),
            (86, 168, emerald),
            (78, 140, muted),
            (70, 192, cyan),
        ]
        for idx, (lx0, lx1, col) in enumerate(line_specs):
            yy = h - 34 - idx * 12
            fill_rect(lx0, yy, lx1, yy + 4, col)
        # Bottom terminal strip
        fill_rect(60, 8, w - 8, 42, panel_hi)
        fill_rect(70, 28, 130, 32, emerald)
        fill_rect(70, 16, 185, 20, muted)
    else:
        # Right screen: Nordic smart-cabin & 1TakePass telemetry dashboard
        # Top two KPI cards
        fill_rect(8, 86, 124, h - 22, panel)
        fill_rect(132, 86, w - 8, h - 22, panel)
        fill_rect(18, 122, 62, 127, amber)
        fill_rect(18, 102, 92, 114, (0.98, 0.68, 0.30))
        fill_rect(142, 122, 196, 127, cyan)
        fill_rect(142, 102, 224, 114, emerald)
        # Bottom chart card with clean bar/sparkline telemetry
        fill_rect(8, 8, w - 8, 78, panel)
        bar_heights = [22, 34, 28, 44, 52, 40, 56, 48, 38, 46]
        for i, bh in enumerate(bar_heights):
            bx0 = 20 + i * 22
            col = cyan if i % 3 == 0 else (amber if i == 6 else panel_hi)
            fill_rect(bx0, 16, bx0 + 13, 16 + bh, col)

    img.pixels.foreach_set(pixels)
    img.pack()

    mat = bpy.data.materials.new(name=name)
    nt = _ensure_mat_nodes(mat)
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tex_node = nt.nodes.new("ShaderNodeTexImage")
    tex_node.image = img
    tex_node.interpolation = "Linear"

    nt.links.new(tex_node.outputs["Color"], bsdf.inputs["Base Color"])
    if "Emission Color" in bsdf.inputs:
        nt.links.new(tex_node.outputs["Color"], bsdf.inputs["Emission Color"])
    _set_bsdf_input(bsdf, "Emission Strength", emission_strength)
    _set_bsdf_input(bsdf, "Roughness", 0.14)
    _set_bsdf_input(bsdf, "Metallic", 0.05)
    _set_bsdf_input(bsdf, "Coat Weight", 0.35)
    _set_bsdf_input(bsdf, "Coat Roughness", 0.08)
    return mat


def build_material_palette() -> dict[str, bpy.types.Material]:
    """Create the unified Dark Nordic Luxury PBR material library."""
    return {
        "boucle_charcoal": _make_pbr_material(
            "Mat_Int_Boucle_Charcoal", "#26282d", roughness=0.85, sheen=0.25, sheen_roughness=0.65
        ),
        "boucle_obsidian": _make_pbr_material(
            "Mat_Int_Boucle_Obsidian", "#1b1d22", roughness=0.88, sheen=0.20
        ),
        "linen_oatmeal": _make_pbr_material(
            "Mat_Int_Linen_Oatmeal", "#c2b9ac", roughness=0.88, sheen=0.20
        ),
        "linen_ivory": _make_pbr_material(
            "Mat_Int_Linen_Ivory", "#d4ccc0", roughness=0.86, sheen=0.18
        ),
        "throw_camel": _make_pbr_material(
            "Mat_Int_Throw_Camel", "#7b5a3f", roughness=0.90, sheen=0.28
        ),
        "pillow_cognac": _make_pbr_material(
            "Mat_Int_Pillow_Cognac", "#8a5230", roughness=0.80, sheen=0.18
        ),
        "pillow_moss": _make_pbr_material(
            "Mat_Int_Pillow_Moss", "#2b3b30", roughness=0.86, sheen=0.20
        ),
        "rug_cream": _make_pbr_material(
            "Mat_Int_Wool_Rug_Cream", "#c8bfb2", roughness=0.92, sheen=0.30
        ),
        "rug_border": _make_pbr_material(
            "Mat_Int_Wool_Rug_Border", "#45403a", roughness=0.92, sheen=0.22
        ),
        "walnut": _make_pbr_material(
            "Mat_Int_Walnut_Oiled", "#5c3b23", roughness=0.42, coat=0.14, coat_roughness=0.30
        ),
        "walnut_deep": _make_pbr_material(
            "Mat_Int_Walnut_Deep", "#432a19", roughness=0.45, coat=0.10, coat_roughness=0.32
        ),
        "teak_charred": _make_pbr_material(
            "Mat_Int_Teak_Charred", "#35261c", roughness=0.52
        ),
        "steel_black": _make_pbr_material(
            "Mat_Int_Steel_Blackened", "#1b1d22", roughness=0.32, metallic=0.85
        ),
        "steel_brushed": _make_pbr_material(
            "Mat_Int_Steel_Brushed", "#a2a8b0", roughness=0.26, metallic=0.90
        ),
        "aluminum_anodized": _make_pbr_material(
            "Mat_Int_Aluminum_Anodized", "#363b44", roughness=0.34, metallic=0.84
        ),
        "brass": _make_pbr_material(
            "Mat_Int_Brass_Brushed", "#c99b56", roughness=0.28, metallic=0.90
        ),
        "ceramic_dark": _make_pbr_material(
            "Mat_Int_Ceramic_Dark", "#1f2228", roughness=0.46, coat=0.22, coat_roughness=0.18
        ),
        "ceramic_stone": _make_pbr_material(
            "Mat_Int_Ceramic_Stone", "#b5ada0", roughness=0.58
        ),
        "stone_basalt": _make_pbr_material(
            "Mat_Int_Stone_Basalt", "#23262d", roughness=0.50
        ),
        "rubber_mat": _make_pbr_material(
            "Mat_Int_Rubber_Mat", "#1c1e23", roughness=0.82
        ),
        "leather_dark": _make_pbr_material(
            "Mat_Int_Leather_Dark", "#211f21", roughness=0.52, coat=0.10, coat_roughness=0.35
        ),
        "vinyl_black": _make_pbr_material(
            "Mat_Int_Vinyl_Black", "#0d0e11", roughness=0.18, metallic=0.05, coat=0.55, coat_roughness=0.12
        ),
        "vinyl_label": _make_pbr_material(
            "Mat_Int_Vinyl_Label", "#b66832", roughness=0.52
        ),
        "botanical": _make_pbr_material(
            "Mat_Int_Botanical_Green", "#243e2a", roughness=0.56, sheen=0.14
        ),
        "soil": _make_pbr_material(
            "Mat_Int_Soil_Dark", "#241b13", roughness=0.95
        ),
        "mirror": _make_pbr_material(
            "Mat_Int_Mirror_Glass", "#dce3ec", roughness=0.03, metallic=0.96
        ),
        "smoked_lid": _make_pbr_material(
            "Mat_Int_Smoked_Acrylic", "#181c24", roughness=0.14, metallic=0.12, coat=0.45, coat_roughness=0.08
        ),
        "book_charcoal": _make_pbr_material("Mat_Int_Book_Charcoal", "#25282e", roughness=0.72),
        "book_cream": _make_pbr_material("Mat_Int_Book_Cream", "#cfc6b8", roughness=0.74),
        "book_terracotta": _make_pbr_material("Mat_Int_Book_Terracotta", "#7e452e", roughness=0.72),
        "book_slate": _make_pbr_material("Mat_Int_Book_Slate", "#33424e", roughness=0.72),
        "book_ochre": _make_pbr_material("Mat_Int_Book_Ochre", "#9c723b", roughness=0.72),
        "pill_mint": _make_pbr_material("Mat_Int_Pill_Mint", "#66c7b8", roughness=0.32),
        "pill_cream": _make_pbr_material("Mat_Int_Pill_Cream", "#dfd7c8", roughness=0.32),
        "emissive_warm": _make_pbr_material(
            "Mat_Emissive_Warm_Lamp",
            "#ffe6c2",
            roughness=0.25,
            emission_hex="#ffbe6b",
            emission_strength=7.5,
        ),
        "emissive_globe": _make_pbr_material(
            "Mat_Emissive_Bedside_Globe",
            "#fff1db",
            roughness=0.32,
            emission_hex="#ffc478",
            emission_strength=6.0,
        ),
        "emissive_amber_led": _make_pbr_material(
            "Mat_Emissive_Amber_LED",
            "#ffb850",
            roughness=0.20,
            emission_hex="#ffa530",
            emission_strength=5.5,
        ),
        "emissive_cyan_led": _make_pbr_material(
            "Mat_Emissive_Cyan_LED",
            "#60f6e6",
            roughness=0.20,
            emission_hex="#34ebdc",
            emission_strength=5.4,
        ),
        "emissive_candle": _make_pbr_material(
            "Mat_Emissive_Deck_Candle",
            "#ffdba0",
            roughness=0.30,
            emission_hex="#ffad4f",
            emission_strength=5.5,
        ),
        "emissive_pc_l": _make_dashboard_screen_material(
            "Mat_Emissive_PC_Screen_L", "PC_Dashboard_L_Tex", "left", emission_strength=2.4
        ),
        "emissive_pc_r": _make_dashboard_screen_material(
            "Mat_Emissive_PC_Screen_R", "PC_Dashboard_R_Tex", "right", emission_strength=2.4
        ),
    }


# ---------------------------------------------------------------------------
# Mesh / BMesh Construction & UV Utilities
# ---------------------------------------------------------------------------


def _link_object(obj: bpy.types.Object, parent: bpy.types.Object | None) -> bpy.types.Object:
    scene = bpy.context.scene
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def _create_empty(name: str, loc_three: list[float] | tuple[float, float, float], parent: bpy.types.Object) -> bpy.types.Object:
    empty = bpy.data.objects.new(name, None)
    empty.empty_display_type = "PLAIN_AXES"
    empty.empty_display_size = 0.15
    empty.location = three_to_blender(loc_three)
    return _link_object(empty, parent)


def _apply_box_uv(mesh: bpy.types.Mesh, scale: float = 1.0) -> None:
    """Ensure mesh has a clean UVMap via deterministic triplanar box projection."""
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


def _set_smooth(mesh: bpy.types.Mesh, smooth: bool = True) -> None:
    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [smooth] * len(mesh.polygons))


def _bmesh_to_object(
    bm: bmesh.types.BMesh,
    name: str,
    materials: list[bpy.types.Material],
    parent: bpy.types.Object,
    *,
    location: Vector | tuple[float, float, float] = (0.0, 0.0, 0.0),
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
    smooth: bool = False,
    ensure_uv: bool = True,
) -> bpy.types.Object:
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for mat in materials:
        mesh.materials.append(mat)
    if ensure_uv and len(mesh.uv_layers) == 0:
        _apply_box_uv(mesh)
    _set_smooth(mesh, smooth)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    obj.rotation_euler = Euler(rotation, "XYZ")
    return _link_object(obj, parent)


def _bm_add_box(
    bm: bmesh.types.BMesh,
    size: tuple[float, float, float],
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    bevel: float = 0.0,
    segments: int = 2,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    prev_faces = set(bm.faces)
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    sx, sy, sz = size
    for v in verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
    new_faces = [f for f in bm.faces if f not in prev_faces]
    if bevel > 0.0:
        edges = list({e for f in new_faces for e in f.edges})
        bmesh.ops.bevel(
            bm,
            geom=edges,
            offset=bevel,
            segments=segments,
            affect="EDGES",
            clamp_overlap=True,
        )
    all_faces = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    all_verts = list({v for f in all_faces for v in f.verts})

    mat_xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=mat_xform, verts=all_verts)
    for f in all_faces:
        f.material_index = mat_idx
    return all_faces


def _bm_add_cylinder(
    bm: bmesh.types.BMesh,
    radius1: float,
    radius2: float,
    depth: float,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    segments: int = 24,
    bevel: float = 0.0,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    prev_faces = set(bm.faces)
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius1,
        radius2=radius2,
        depth=depth,
    )
    new_faces = [f for f in bm.faces if f not in prev_faces]
    if bevel > 0.0:
        cap_edges = [
            e
            for e in {e for f in new_faces for e in f.edges}
            if len(e.link_faces) == 2 and abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-4
        ]
        if cap_edges:
            bmesh.ops.bevel(
                bm,
                geom=cap_edges,
                offset=bevel,
                segments=2,
                affect="EDGES",
                clamp_overlap=True,
            )
    all_faces = [f for f in bm.faces if f not in prev_faces and f.is_valid]
    all_verts = list({v for f in all_faces for v in f.verts})

    mat_xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=mat_xform, verts=all_verts)
    for f in all_faces:
        f.material_index = mat_idx
    return all_faces


def _bm_add_tube(
    bm: bmesh.types.BMesh,
    p0: Vector | tuple[float, float, float],
    p1: Vector | tuple[float, float, float],
    radius: float,
    *,
    segments: int = 12,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    v0 = Vector(p0)
    v1 = Vector(p1)
    delta = v1 - v0
    length = delta.length
    if length < 1e-5:
        return []
    mid = (v0 + v1) * 0.5
    q = Vector((0.0, 0.0, 1.0)).rotation_difference(delta.normalized())
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius,
        radius2=radius,
        depth=length,
    )
    verts = ret["verts"]
    vset = set(verts)
    faces = [f for f in bm.faces if all(v in vset for v in f.verts)]
    xform = Matrix.Translation(mid) @ q.to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=verts)
    for f in faces:
        f.material_index = mat_idx
    return faces


def _bm_add_sphere(
    bm: bmesh.types.BMesh,
    radius: float | tuple[float, float, float],
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    *,
    u_segments: int = 24,
    v_segments: int = 16,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    ret = bmesh.ops.create_uvsphere(
        bm, u_segments=u_segments, v_segments=v_segments, radius=1.0
    )
    verts = ret["verts"]
    if isinstance(radius, (int, float)):
        rx = ry = rz = float(radius)
    else:
        rx, ry, rz = float(radius[0]), float(radius[1]), float(radius[2])
    cx, cy, cz = center
    for v in verts:
        v.co.x = v.co.x * rx + cx
        v.co.y = v.co.y * ry + cy
        v.co.z = v.co.z * rz + cz
    vset = set(verts)
    faces = [f for f in bm.faces if all(v in vset for v in f.verts)]
    for f in faces:
        f.material_index = mat_idx
    return faces


# ---------------------------------------------------------------------------
# CC0 GLB Asset Importer, Scale Normalizer & Luxury Material Upgrader
# ---------------------------------------------------------------------------


def _default_material_for_slot(slot_name: str, pal: dict[str, bpy.types.Material]) -> bpy.types.Material:
    n = slot_name.lower()
    if "light" in n and "metal" not in n:
        return pal["emissive_warm"]
    if "plant" in n or "leaf" in n or "green" in n or "grass" in n:
        return pal["botanical"]
    if "brown" in n or "dirt" in n or "soil" in n or "wooddark" in n:
        return pal["soil"]
    if "metaldark" in n or "black" in n:
        return pal["steel_black"]
    if "metal" in n or "grey" in n or "gray" in n:
        return pal["steel_black"]
    if "carpet" in n or "couch" in n or "red" in n or "blue" in n:
        return pal["boucle_charcoal"]
    if "white" in n or "orange" in n or "beige" in n:
        return pal["linen_oatmeal"]
    if "wood" in n:
        return pal["walnut"]
    return pal["walnut"]


def import_cc0_asset(
    assets_dir: str,
    rel_path: str,
    name: str,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
    *,
    target_dims_blender: tuple[float | None, float | None, float | None] | None = None,
    uniform_height: float | None = None,
    uniform_width: float | None = None,
    location_three: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot_z: float = 0.0,
    material_overrides: dict[str, bpy.types.Material] | None = None,
    smooth: bool = False,
    split_material_to_emissive: tuple[str, str, bpy.types.Object, bpy.types.Material] | None = None,
) -> bpy.types.Object:
    """Import a CC0 .glb, merge sub-parts cleanly, normalize exact metric scale, snap bottom min_z
    flush to floor/surface Z, apply Dark Nordic Luxury PBR materials, and link under parent.

    location_three is (center_x, bottom_y, center_z) in Three.js meters.
    target_dims_blender is (size_x, size_y_blender, size_z_height) in meters BEFORE rot_z.
    """
    full_path = os.path.join(assets_dir, rel_path)
    if not os.path.isfile(full_path):
        raise FileNotFoundError(f"CC0 asset missing: {full_path}")

    before_objs = set(bpy.data.objects)
    before_mats = set(bpy.data.materials)

    bpy.ops.import_scene.gltf(filepath=full_path)
    bpy.context.view_layer.update()

    new_objs = [o for o in bpy.data.objects if o not in before_objs]
    mesh_objs = [o for o in new_objs if o.type == "MESH"]
    other_objs = [o for o in new_objs if o.type != "MESH"]

    if not mesh_objs:
        raise RuntimeError(f"Imported GLB contained no meshes: {rel_path}")

    # Detach parents and bake world transforms directly into unique mesh data
    for m_obj in mesh_objs:
        if m_obj.data.users > 1:
            m_obj.data = m_obj.data.copy()
        mw = m_obj.matrix_world.copy()
        m_obj.parent = None
        m_obj.matrix_world = Matrix.Identity(4)
        m_obj.data.transform(mw)
        if mw.determinant() < 0.0:
            bm_fix = bmesh.new()
            bm_fix.from_mesh(m_obj.data)
            bmesh.ops.reverse_faces(bm_fix, faces=bm_fix.faces)
            bm_fix.to_mesh(m_obj.data)
            bm_fix.free()
        m_obj.data.update()

    for empty_obj in other_objs:
        bpy.data.objects.remove(empty_obj, do_unlink=True)

    # Join sub-parts into one clean object
    if len(mesh_objs) > 1:
        bpy.ops.object.select_all(action="DESELECT")
        for m_obj in mesh_objs:
            m_obj.select_set(True)
        bpy.context.view_layer.objects.active = mesh_objs[0]
        bpy.ops.object.join()
        obj = bpy.context.view_layer.objects.active
    else:
        obj = mesh_objs[0]

    obj.name = name
    obj.data.name = f"{name}_Mesh"

    # Measure exact local vertex bounds (pre-normalization)
    verts = obj.data.vertices
    xs = [v.co.x for v in verts]
    ys = [v.co.y for v in verts]
    zs = [v.co.z for v in verts]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    min_z, max_z = min(zs), max(zs)
    raw_x = max(max_x - min_x, 1e-6)
    raw_y = max(max_y - min_y, 1e-6)
    raw_z = max(max_z - min_z, 1e-6)
    cx = 0.5 * (min_x + max_x)
    cy = 0.5 * (min_y + max_y)

    if uniform_height is not None:
        s = uniform_height / raw_z
        sx = sy = sz = s
    elif uniform_width is not None:
        s = uniform_width / raw_x
        sx = sy = sz = s
    elif target_dims_blender is not None:
        tx, ty, tz = target_dims_blender
        sx = (tx / raw_x) if tx is not None else None
        sy = (ty / raw_y) if ty is not None else None
        sz = (tz / raw_z) if tz is not None else None
        defined = [v for v in (sx, sy, sz) if v is not None]
        fallback = sum(defined) / len(defined) if defined else 1.0
        sx = sx if sx is not None else fallback
        sy = sy if sy is not None else fallback
        sz = sz if sz is not None else fallback
    else:
        sx = sy = sz = 1.0

    # Normalize vertices: centered in XY, bottom min_z strictly at 0.0
    for v in verts:
        v.co.x = (v.co.x - cx) * sx
        v.co.y = (v.co.y - cy) * sy
        v.co.z = (v.co.z - min_z) * sz

    # Optional: split out a named emissive material slot (e.g., floor lamp bulb)
    if split_material_to_emissive is not None:
        match_slot, em_name, em_parent, em_mat = split_material_to_emissive
        bm_src = bmesh.new()
        bm_src.from_mesh(obj.data)
        em_slot_indices = {
            idx
            for idx, slot in enumerate(obj.material_slots)
            if slot.material and slot.material.name.split(".")[0].lower() == match_slot.lower()
        }
        if em_slot_indices:
            em_faces = [f for f in bm_src.faces if f.material_index in em_slot_indices]
            if em_faces:
                bm_em = bmesh.new()
                v_map: dict[int, bmesh.types.BMVert] = {}
                for f in em_faces:
                    new_vs = []
                    for v in f.verts:
                        if v.index not in v_map:
                            v_map[v.index] = bm_em.verts.new(v.co)
                        new_vs.append(v_map[v.index])
                    try:
                        nf = bm_em.faces.new(new_vs)
                        nf.material_index = 0
                    except ValueError:
                        pass
                bmesh.ops.delete(bm_src, geom=em_faces, context="FACES")
                bm_src.to_mesh(obj.data)
                bm_src.free()

                em_obj = _bmesh_to_object(
                    bm_em,
                    em_name,
                    [em_mat],
                    em_parent,
                    location=three_to_blender(location_three),
                    rotation=(0.0, 0.0, rot_z),
                    smooth=True,
                )
                # Ensure world transform matches parent object
                _ = em_obj
            else:
                bm_src.free()
        else:
            bm_src.free()

    # Override every CC0 material slot with our Dark Nordic Luxury PBR palette
    overrides_lc = {k.lower(): v for k, v in (material_overrides or {}).items()}
    if len(obj.material_slots) == 0:
        obj.data.materials.append(pal["walnut"])
    else:
        for slot in obj.material_slots:
            orig_name = slot.material.name if slot.material else ""
            # Strip Blender numeric suffixes like .001
            base_name = orig_name.split(".")[0].lower()
            replacement = overrides_lc.get(base_name)
            if replacement is None:
                for key, mat_val in overrides_lc.items():
                    if key in base_name:
                        replacement = mat_val
                        break
            if replacement is None:
                replacement = _default_material_for_slot(base_name, pal)
            slot.material = replacement

    # Replace any legacy/out-of-bounds CC0 UVs with clean metric box-projected UVMap
    # so Cycles lightmap packing (UVMap_Light / TEXCOORD_1) is 100% deterministic
    while len(obj.data.uv_layers) > 0:
        obj.data.uv_layers.remove(obj.data.uv_layers[0])
    _apply_box_uv(obj.data, scale=1.0)
    _set_smooth(obj.data, smooth)
    obj.data.update()

    # Place cleanly at target location and Z rotation (glTF importer defaults to QUATERNION!)
    obj.rotation_mode = "XYZ"
    obj.location = three_to_blender(location_three)
    obj.rotation_euler = Euler((0.0, 0.0, rot_z), "XYZ")

    # Parent cleanly into requested structural group
    _link_object(obj, parent)

    # Purge unused CC0 materials imported with this GLB so GLB material count stays lean
    for m in list(bpy.data.materials):
        if m not in before_mats and m.users == 0:
            bpy.data.materials.remove(m)

    return obj


# ---------------------------------------------------------------------------
# Hero Interactive Props (Exact Pivots from cabin_layout.json)
# ---------------------------------------------------------------------------


def _get_prop_pivot(layout: dict[str, Any], node_name: str, fallback: tuple[float, float, float]) -> tuple[float, float, float]:
    for p in layout.get("props", []):
        if p.get("nodeName") == node_name:
            anim = p.get("animation") or {}
            piv = anim.get("pivot") or p.get("position")
            if piv and len(piv) == 3:
                return (float(piv[0]), float(piv[1]), float(piv[2]))
    return fallback


def _build_prop_vinyl_player(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Bespoke Prop_Vinyl_Player with walnut plinth, spinning Prop_Vinyl_Platter,
    brushed-steel tonearm, warm amber power LED, and stacked/leaning vinyl sleeves.
    """
    pivot = _get_prop_pivot(layout, "Prop_Vinyl_Player", (-3.05, 1.09, -2.67))
    console_top_y = 1.06
    z_floor = console_top_y - pivot[1]  # -0.030m in local Blender Z

    root = _create_empty("Prop_Vinyl_Player", pivot, groups["Cabin_Static"])

    # 1. Plinth, isolation feet, tonearm, controls, and console vinyl sleeves
    bm = bmesh.new()
    mats = [
        pal["walnut"],          # 0
        pal["steel_black"],     # 1
        pal["steel_brushed"],   # 2
        pal["brass"],           # 3
        pal["book_charcoal"],   # 4
        pal["book_cream"],      # 5
        pal["book_terracotta"], # 6
        pal["book_slate"],      # 7
        pal["book_ochre"],      # 8
    ]

    # Plinth center offset +0.035m in X so platter sits centered at (0, 0) while tonearm fits on +X
    px = 0.035
    pw, pd, ph = 0.44, 0.35, 0.025
    foot_h = 0.005
    # 4 brass/rubber isolation feet flush on console top (z_floor)
    for fx in (px - pw * 0.42, px + pw * 0.42):
        for fy in (-pd * 0.40, pd * 0.40):
            _bm_add_cylinder(
                bm, 0.017, 0.015, foot_h,
                center=(fx, fy, z_floor + foot_h * 0.5),
                segments=16, mat_idx=3,
            )

    plinth_z0 = z_floor + foot_h
    plinth_z1 = plinth_z0 + ph  # ~ 0.000
    _bm_add_box(
        bm, (pw, pd, ph),
        center=(px, 0.0, plinth_z0 + ph * 0.5),
        bevel=0.004, segments=2, mat_idx=0,
    )
    # Recessed blackened-steel sub-plate beneath platter
    _bm_add_cylinder(
        bm, 0.156, 0.156, 0.003,
        center=(0.0, 0.0, plinth_z1 + 0.0015),
        segments=36, mat_idx=1,
    )

    # Brushed-steel tonearm gimbal & counterweight on rear-right (+X, +Y)
    gx, gy = 0.195, 0.095
    _bm_add_cylinder(bm, 0.026, 0.024, 0.008, center=(gx, gy, plinth_z1 + 0.004), segments=20, mat_idx=1)
    _bm_add_cylinder(bm, 0.011, 0.011, 0.028, center=(gx, gy, plinth_z1 + 0.018), segments=16, mat_idx=2)
    _bm_add_cylinder(
        bm, 0.014, 0.014, 0.024,
        center=(gx + 0.004, gy + 0.044, plinth_z1 + 0.031),
        rot=(math.radians(90), 0.0, math.radians(-8)),
        segments=16, mat_idx=3,
    )
    # S-curved tonearm tube sweeping over the vinyl record groove
    arm_pts = [
        Vector((gx + 0.004, gy + 0.042, plinth_z1 + 0.031)),
        Vector((gx, gy, plinth_z1 + 0.031)),
        Vector((gx - 0.004, 0.015, plinth_z1 + 0.030)),
        Vector((gx - 0.024, -0.045, plinth_z1 + 0.027)),
        Vector((0.128, -0.088, plinth_z1 + 0.024)),
    ]
    for a, b in zip(arm_pts, arm_pts[1:]):
        _bm_add_tube(bm, a, b, 0.0032, segments=10, mat_idx=2)
    # Cartridge headshell + brass finger lift
    _bm_add_box(
        bm, (0.016, 0.034, 0.011),
        center=(0.122, -0.096, plinth_z1 + 0.023),
        rot=(0.0, 0.0, math.radians(-38)),
        bevel=0.002, segments=1, mat_idx=1,
    )
    # Brushed-brass speed dial & power toggle at front-right
    _bm_add_cylinder(
        bm, 0.014, 0.013, 0.012,
        center=(0.205, -0.118, plinth_z1 + 0.006),
        segments=18, bevel=0.0015, mat_idx=3,
    )
    _bm_add_box(
        bm, (0.012, 0.022, 0.006),
        center=(0.165, -0.122, plinth_z1 + 0.003),
        bevel=0.001, segments=1, mat_idx=2,
    )

    # Stacked horizontal vinyl sleeves to the right of turntable (flush on console top)
    sleeve_mats = [4, 5, 6, 7, 8]
    for i in range(3):
        sz = 0.006
        _bm_add_box(
            bm, (0.29, 0.29, sz),
            center=(0.415, 0.01 + (i - 1) * 0.008, z_floor + (i + 0.5) * sz),
            rot=(0.0, 0.0, math.radians((i - 1) * 5.5)),
            bevel=0.001, segments=1, mat_idx=sleeve_mats[(i + 1) % len(sleeve_mats)],
        )

    # Upright vinyl record rack + 5 leaning sleeves to the left of turntable
    rack_x = -0.37
    _bm_add_box(bm, (0.17, 0.24, 0.008), center=(rack_x, 0.02, z_floor + 0.004), bevel=0.001, mat_idx=1)
    for rx in (rack_x - 0.08, rack_x + 0.08):
        _bm_add_tube(bm, (rx, -0.09, z_floor + 0.008), (rx, -0.09, z_floor + 0.19), 0.004, segments=8, mat_idx=1)
        _bm_add_tube(bm, (rx, 0.13, z_floor + 0.008), (rx, 0.13, z_floor + 0.19), 0.004, segments=8, mat_idx=1)
        _bm_add_tube(bm, (rx, -0.09, z_floor + 0.19), (rx, 0.13, z_floor + 0.19), 0.004, segments=8, mat_idx=1)
    for i in range(5):
        lx = rack_x - 0.048 + i * 0.022
        tilt = math.radians(-10.0 + i * 2.5)
        _bm_add_box(
            bm, (0.007, 0.30, 0.30),
            center=(lx, 0.02, z_floor + 0.008 + 0.148),
            rot=(0.0, tilt, 0.0),
            bevel=0.001, segments=1, mat_idx=sleeve_mats[i % len(sleeve_mats)],
        )

    _bmesh_to_object(bm, "Vinyl_Plinth_Body", mats, root, smooth=False)

    # 2. Spinning turntable platter child: Prop_Vinyl_Platter (centered at local 0,0,0!)
    bm_pl = bmesh.new()
    pl_mats = [pal["steel_brushed"], pal["vinyl_black"], pal["vinyl_label"], pal["brass"]]
    # Machined aluminum platter
    _bm_add_cylinder(
        bm_pl, 0.152, 0.150, 0.011,
        center=(0.0, 0.0, plinth_z1 + 0.0075),
        segments=40, bevel=0.0015, mat_idx=0,
    )
    # 12-inch vinyl LP record
    _bm_add_cylinder(
        bm_pl, 0.148, 0.148, 0.003,
        center=(0.0, 0.0, plinth_z1 + 0.0145),
        segments=40, mat_idx=1,
    )
    # Subtle raised groove rings & center record label
    _bm_add_cylinder(
        bm_pl, 0.050, 0.050, 0.0015,
        center=(0.0, 0.0, plinth_z1 + 0.0165),
        segments=28, mat_idx=2,
    )
    # Center brushed-brass spindle pin
    _bm_add_cylinder(
        bm_pl, 0.0038, 0.0030, 0.016,
        center=(0.0, 0.0, plinth_z1 + 0.024),
        segments=12, mat_idx=3,
    )
    _bmesh_to_object(bm_pl, "Prop_Vinyl_Platter", pl_mats, root, smooth=True)

    # 3. Subtle warm amber power LED
    bm_led = bmesh.new()
    _bm_add_cylinder(
        bm_led, 0.0055, 0.0055, 0.003,
        center=(-0.145, -0.140, plinth_z1 + 0.0015),
        segments=14, mat_idx=0,
    )
    _bmesh_to_object(bm_led, "Emissive_Vinyl_LED", [pal["emissive_amber_led"]], root, smooth=True)
    emissives.append("Emissive_Vinyl_LED")

    return root


def _build_prop_study_pc(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Bespoke Prop_Study_PC: ultra-slim dual-screen monitor workstation on anodized arm,
    facing -X (toward study desk chair), with Emissive_PC_Screen_L & Emissive_PC_Screen_R.
    """
    pivot = _get_prop_pivot(layout, "Prop_Study_PC", (3.82, 1.38, -1.40))
    desk_top_y = 1.03
    z_desk = desk_top_y - pivot[1]  # -0.350m

    root = _create_empty("Prop_Study_PC", pivot, groups["Cabin_Static"])

    # 1. Anodized aluminum dual-monitor arm + ultra-slim monitor housings
    bm = bmesh.new()
    mats = [pal["aluminum_anodized"], pal["steel_black"], pal["brass"]]

    # Heavy desk mount base flush on desk (rear edge +X toward East window)
    _bm_add_box(
        bm, (0.14, 0.22, 0.014),
        center=(0.12, 0.0, z_desk + 0.007),
        bevel=0.003, segments=2, mat_idx=1,
    )
    # Vertical anodized mast
    _bm_add_cylinder(
        bm, 0.020, 0.018, 0.38,
        center=(0.14, 0.0, z_desk + 0.014 + 0.19),
        segments=20, mat_idx=0,
    )
    # VESA collar hub & twin articulated arms
    _bm_add_cylinder(bm, 0.028, 0.028, 0.044, center=(0.14, 0.0, 0.0), segments=20, mat_idx=1)

    mon_w = 0.52
    mon_h = 0.31
    mon_t = 0.016
    bezel = 0.007
    chin = 0.013

    # Left monitor (user's TRUE left when facing +X -> North = +Y in Blender)
    # Right monitor (user's TRUE right when facing +X -> South = -Y in Blender)
    # Facing -X: rotating +10 deg around Z turns (-1,0) inward toward -Y; -10 deg turns inward toward +Y
    monitor_specs = [
        ("Emissive_PC_Screen_L", +0.275, math.radians(10.0), pal["emissive_pc_l"]),
        ("Emissive_PC_Screen_R", -0.275, math.radians(-10.0), pal["emissive_pc_r"]),
    ]

    for screen_name, y_off, yaw_z, screen_mat in monitor_specs:
        # Articulated arm strut from mast to rear VESA plate
        elbow = Vector((0.10, y_off * 0.55, 0.0))
        vesa = Vector((0.025, y_off, 0.0))
        _bm_add_tube(bm, (0.14, 0.0, 0.0), elbow, 0.011, segments=12, mat_idx=0)
        _bm_add_tube(bm, elbow, vesa, 0.010, segments=12, mat_idx=0)
        _bm_add_box(
            bm, (0.016, 0.09, 0.09),
            center=(0.018, y_off, 0.0),
            rot=(0.0, 0.0, yaw_z),
            bevel=0.002, mat_idx=1,
        )

        # Ultra-slim matte-black bezel chassis (facing -X)
        cz = 0.02
        _bm_add_box(
            bm, (mon_t, mon_w, mon_h),
            center=(0.0, y_off, cz),
            rot=(0.0, 0.0, yaw_z),
            bevel=0.003, segments=2, mat_idx=1,
        )
        # Subtle brushed-brass micro chin accent facing -X
        local_badge = Euler((0.0, 0.0, yaw_z), "XYZ").to_matrix() @ Vector((-mon_t * 0.5 - 0.001, 0.0, -mon_h * 0.5 + 0.006))
        _bm_add_box(
            bm, (0.002, 0.028, 0.003),
            center=(local_badge.x, y_off + local_badge.y, cz + local_badge.z),
            rot=(0.0, 0.0, yaw_z),
            mat_idx=2,
        )

        # Dedicated glowing emissive screen quad facing -X with clean left-to-right [0,1] UVs
        scr_w = mon_w - 2.0 * bezel
        scr_h = mon_h - bezel - chin
        scr_z_off = (chin - bezel) * 0.5
        bm_scr = bmesh.new()
        uv_layer = bm_scr.loops.layers.uv.new("UVMap")
        x_face = -mon_t * 0.5 - 0.0012
        hw, hh = scr_w * 0.5, scr_h * 0.5
        # Looking at -X face from the chair (+X gaze): left edge is +Y (+hw), right edge is -Y (-hw)
        v_bl = bm_scr.verts.new((x_face, +hw, -hh + scr_z_off))
        v_br = bm_scr.verts.new((x_face, -hw, -hh + scr_z_off))
        v_tr = bm_scr.verts.new((x_face, -hw, +hh + scr_z_off))
        v_tl = bm_scr.verts.new((x_face, +hw, +hh + scr_z_off))
        # Winding (v_bl, v_br, v_tr, v_tl): cross((0,-1,0), (0,0,1)) = (-1,0,0) -> faces -X!
        face = bm_scr.faces.new((v_bl, v_br, v_tr, v_tl))
        face.material_index = 0
        uv_coords = [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]
        for loop, uv in zip(face.loops, uv_coords):
            loop[uv_layer].uv = uv

        mesh_scr = bpy.data.meshes.new(screen_name)
        bm_scr.to_mesh(mesh_scr)
        bm_scr.free()
        mesh_scr.materials.append(screen_mat)
        mesh_scr.update()
        scr_obj = bpy.data.objects.new(screen_name, mesh_scr)
        scr_obj.location = Vector((0.0, y_off, cz))
        scr_obj.rotation_euler = Euler((0.0, 0.0, yaw_z), "XYZ")
        _link_object(scr_obj, root)
        emissives.append(screen_name)

    _bmesh_to_object(bm, "Study_PC_Chassis", mats, root, smooth=False)
    return root


def _build_prop_desk_lamp(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Bespoke Prop_Desk_Lamp: articulated matte-black & brushed-brass architect lamp
    with glowing warm bulb diffuser Emissive_Desk_Lamp.
    """
    pivot = _get_prop_pivot(layout, "Prop_Desk_Lamp", (3.78, 1.48, -2.18))
    desk_top_y = 1.03
    z_desk = desk_top_y - pivot[1]  # -0.450m

    root = _create_empty("Prop_Desk_Lamp", pivot, groups["Cabin_Static"])

    bm = bmesh.new()
    mats = [pal["steel_black"], pal["brass"]]

    # Weighted circular stepped base flush on desk top, tucked slightly back (+X, +Y)
    bx, by = 0.09, 0.07
    _bm_add_cylinder(
        bm, 0.088, 0.084, 0.024,
        center=(bx, by, z_desk + 0.012),
        segments=28, bevel=0.003, mat_idx=0,
    )
    _bm_add_cylinder(
        bm, 0.086, 0.086, 0.005,
        center=(bx, by, z_desk + 0.025),
        segments=28, mat_idx=1,
    )
    # Lower brass swivel post
    _bm_add_cylinder(bm, 0.014, 0.014, 0.032, center=(bx, by, z_desk + 0.042), segments=16, mat_idx=1)

    # Articulated twin parallel lower rods to elbow joint
    p_base = Vector((bx, by, z_desk + 0.052))
    p_elbow = Vector((bx + 0.075, by + 0.055, -0.105))
    p_top = Vector((0.008, 0.005, 0.068))

    for off in (Vector((-0.009, 0.009, 0.0)), Vector((0.009, -0.009, 0.0))):
        _bm_add_tube(bm, p_base + off, p_elbow + off, 0.0045, segments=10, mat_idx=0)
    # Brass elbow tension knuckle
    _bm_add_cylinder(
        bm, 0.016, 0.016, 0.034,
        center=tuple(p_elbow),
        rot=(math.radians(90), 0.0, math.radians(-38)),
        segments=16, bevel=0.002, mat_idx=1,
    )
    # Upper arm to shade neck
    _bm_add_tube(bm, p_elbow, p_top, 0.0055, segments=12, mat_idx=0)
    _bm_add_sphere(bm, 0.014, center=tuple(p_top), u_segments=16, v_segments=10, mat_idx=1)

    # Spun conical Nordic architect shade angled warmly toward desk workspace (-X, -Y)
    shade_rot = (math.radians(28), math.radians(-30), 0.0)
    _bm_add_cylinder(
        bm, 0.080, 0.028, 0.112,
        center=(0.0, 0.0, 0.018),
        rot=shade_rot,
        segments=24, bevel=0.002, mat_idx=0,
    )
    # Brass collar cap at top of shade
    cap_off = Euler(shade_rot, "XYZ").to_matrix() @ Vector((0.0, 0.0, 0.064))
    _bm_add_cylinder(
        bm, 0.029, 0.022, 0.022,
        center=(cap_off.x, cap_off.y, 0.018 + cap_off.z),
        rot=shade_rot,
        segments=18, mat_idx=1,
    )
    _bmesh_to_object(bm, "Desk_Lamp_Arm", mats, root, smooth=True)

    # Recessed glowing warm diffuser Emissive_Desk_Lamp inside shade opening
    bm_em = bmesh.new()
    diff_off = Euler(shade_rot, "XYZ").to_matrix() @ Vector((0.0, 0.0, -0.048))
    _bm_add_sphere(
        bm_em, (0.058, 0.058, 0.032),
        center=(diff_off.x, diff_off.y, 0.018 + diff_off.z),
        u_segments=20, v_segments=12, mat_idx=0,
    )
    _bmesh_to_object(bm_em, "Emissive_Desk_Lamp", [pal["emissive_warm"]], root, smooth=True)
    emissives.append("Emissive_Desk_Lamp")

    return root


def _build_prop_bedside_lamp(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Bespoke Prop_Bedside_Lamp: frosted-glass warm glowing Nordic globe lamp
    Emissive_Bedside_Globe on a sculpted brushed-brass & dark-stone pedestal.
    """
    pivot = _get_prop_pivot(layout, "Prop_Bedside_Lamp", (3.68, 3.98, -2.66))
    stand_top_y = 3.78
    z_top = stand_top_y - pivot[1]  # -0.200m

    root = _create_empty("Prop_Bedside_Lamp", pivot, groups["Cabin_Static"])

    bm = bmesh.new()
    mats = [pal["stone_basalt"], pal["brass"]]
    # Honed dark stone base flush on nightstand top
    _bm_add_cylinder(
        bm, 0.078, 0.074, 0.024,
        center=(0.0, 0.0, z_top + 0.012),
        segments=32, bevel=0.003, mat_idx=0,
    )
    # Brushed-brass touch-dimmer accent knob on front of plinth
    _bm_add_cylinder(
        bm, 0.008, 0.008, 0.008,
        center=(0.0, -0.052, z_top + 0.026),
        segments=14, mat_idx=1,
    )
    # Sculpted brushed-brass pedestal stem + globe cradle collar
    _bm_add_cylinder(
        bm, 0.044, 0.024, 0.072,
        center=(0.0, 0.0, z_top + 0.024 + 0.036),
        segments=28, bevel=0.002, mat_idx=1,
    )
    _bm_add_cylinder(
        bm, 0.036, 0.064, 0.026,
        center=(0.0, 0.0, z_top + 0.096 + 0.013),
        segments=32, bevel=0.002, mat_idx=1,
    )
    _bmesh_to_object(bm, "Bedside_Lamp_Base", mats, root, smooth=True)

    # Frosted-glass warm glowing Nordic globe centered at exact pivot (0, 0, 0)
    bm_g = bmesh.new()
    _bm_add_sphere(bm_g, 0.094, center=(0.0, 0.0, 0.0), u_segments=32, v_segments=20, mat_idx=0)
    _bmesh_to_object(bm_g, "Emissive_Bedside_Globe", [pal["emissive_globe"]], root, smooth=True)
    emissives.append("Emissive_Bedside_Globe")

    return root


def _build_prop_pill_box(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Bespoke Prop_Pill_Box: sleek matte-obsidian smart 7-day pill organizer capsule
    with hinged lid (Prop_Pill_Box_Lid) and glowing cyan indicator strip Emissive_Pill_LED.
    """
    pivot = _get_prop_pivot(layout, "Prop_Pill_Box", (1.26, 3.84, -2.76))
    stand_top_y = 3.78
    z_top = stand_top_y - pivot[1]  # -0.060m

    root = _create_empty("Prop_Pill_Box", pivot, groups["Cabin_Static"])

    # Organizer dimensions: rear hinge at y=0.0, extends forward to y=-0.128 (Three Z -2.76..-2.632)
    box_w = 0.22
    box_d = 0.128
    base_h = 0.054
    cy = -box_d * 0.5

    # 1. Matte-obsidian smart organizer base + 7 compartments + capsules + brass hinge
    bm = bmesh.new()
    mats = [pal["steel_black"], pal["aluminum_anodized"], pal["brass"], pal["pill_mint"], pal["pill_cream"]]

    # Bottom rubberized floor pad & main hollow tray shell (built as floor + 4 perimeter walls so compartments are real!)
    wall_t = 0.008
    floor_h = 0.016
    _bm_add_box(
        bm, (box_w, box_d, floor_h),
        center=(0.0, cy, z_top + floor_h * 0.5),
        bevel=0.003, segments=2, mat_idx=0,
    )
    wall_h = base_h - floor_h
    wall_z = z_top + floor_h + wall_h * 0.5
    # Back, Front, Left, Right perimeter walls
    _bm_add_box(bm, (box_w, wall_t, wall_h), center=(0.0, -wall_t * 0.5, wall_z), bevel=0.0015, mat_idx=0)
    _bm_add_box(bm, (box_w, wall_t, wall_h), center=(0.0, -box_d + wall_t * 0.5, wall_z), bevel=0.0015, mat_idx=0)
    _bm_add_box(bm, (wall_t, box_d, wall_h), center=(-box_w * 0.5 + wall_t * 0.5, cy, wall_z), bevel=0.0015, mat_idx=0)
    _bm_add_box(bm, (wall_t, box_d, wall_h), center=(+box_w * 0.5 - wall_t * 0.5, cy, wall_z), bevel=0.0015, mat_idx=0)

    # 6 internal dividers creating 7 daily compartments (Mon-Sun)
    inner_w = box_w - 2.0 * wall_t
    slot_w = inner_w / 7.0
    for i in range(1, 7):
        dx = -inner_w * 0.5 + i * slot_w
        _bm_add_box(
            bm, (0.0035, box_d - 2.0 * wall_t, wall_h - 0.004),
            center=(dx, cy, z_top + floor_h + (wall_h - 0.004) * 0.5),
            mat_idx=1,
        )
    # Miniature capsules tucked in 5 of the 7 compartments
    for day_idx in (0, 1, 2, 4, 6):
        dx = -inner_w * 0.5 + (day_idx + 0.5) * slot_w
        _bm_add_cylinder(
            bm, 0.0065, 0.0065, 0.018,
            center=(dx, cy, z_top + floor_h + 0.007),
            rot=(math.radians(90), 0.0, math.radians(15 * (day_idx % 3 - 1))),
            segments=12, bevel=0.003, mat_idx=3 if day_idx % 2 == 0 else 4,
        )
    # Brushed-brass rear hinge barrel right along local y=0, z=0
    _bm_add_cylinder(
        bm, 0.0055, 0.0055, 0.14,
        center=(0.0, 0.0, -0.003),
        rot=(0.0, math.radians(90), 0.0),
        segments=14, mat_idx=2,
    )
    _bmesh_to_object(bm, "Pill_Box_Base", mats, root, smooth=False)

    # 2. Hinged Lid pivoted cleanly at (0, 0, 0) local (= exact cabin_layout pivot!)
    bm_lid = bmesh.new()
    lid_mats = [pal["smoked_lid"], pal["brass"]]
    _bm_add_box(
        bm_lid, (box_w, box_d, 0.012),
        center=(0.0, cy, 0.0),
        bevel=0.003, segments=2, mat_idx=0,
    )
    # 7 tactile brass day-indicator dots along top of lid
    for day_idx in range(7):
        dx = -inner_w * 0.5 + (day_idx + 0.5) * slot_w
        _bm_add_cylinder(
            bm_lid, 0.004, 0.004, 0.002,
            center=(dx, cy, 0.0065),
            segments=12, mat_idx=1,
        )
    _bmesh_to_object(bm_lid, "Prop_Pill_Box_Lid", lid_mats, root, smooth=False)

    # 3. Subtle glowing cyan status LED strip along front bevel
    bm_led = bmesh.new()
    _bm_add_box(
        bm_led, (0.155, 0.005, 0.005),
        center=(0.0, -box_d - 0.001, z_top + base_h * 0.55),
        bevel=0.001, segments=1, mat_idx=0,
    )
    _bmesh_to_object(bm_led, "Emissive_Pill_LED", [pal["emissive_cyan_led"]], root, smooth=False)
    emissives.append("Emissive_Pill_LED")

    return root


def _build_prop_dumbbells(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Bespoke Prop_Dumbbells: vertical blackened-steel dumbbell rack with 3 pairs of
    hex/knurled brushed-steel dumbbells + matte-black kettlebell beside the mat.
    Strictly inside Furn_Wellness_DumbbellRack [2.55..3.55] x [0.54..0.88].
    """
    pivot = _get_prop_pivot(layout, "Prop_Dumbbells", (3.05, 0.72, 0.71))
    floor_y = 0.28
    z_floor = floor_y - pivot[1]  # -0.440m

    root = _create_empty("Prop_Dumbbells", pivot, groups["Cabin_Static"])

    bm = bmesh.new()
    mats = [pal["steel_black"], pal["steel_brushed"], pal["brass"], pal["rubber_mat"]]

    # A-frame vertical rack positioned in local X: [-0.20, +0.44], Y: [-0.14, +0.14]
    rack_cx = 0.12
    rack_w = 0.62
    rack_h = 0.76  # top at Y = 0.28 + 0.76 = 1.04m (< 1.10m)

    # Floor rubberized skids & upright steel legs
    for side in (-1, 1):
        lx = rack_cx + side * (rack_w * 0.45)
        # Wide floor foot bar
        _bm_add_box(
            bm, (0.044, 0.26, 0.022),
            center=(lx, 0.0, z_floor + 0.011),
            bevel=0.004, segments=2, mat_idx=0,
        )
        # Tapered A-frame vertical uprights (front & rear struts meeting at top)
        _bm_add_tube(
            bm,
            (lx, -0.10, z_floor + 0.022),
            (lx, -0.035, z_floor + rack_h),
            0.015, segments=12, mat_idx=0,
        )
        _bm_add_tube(
            bm,
            (lx, +0.10, z_floor + 0.022),
            (lx, +0.035, z_floor + rack_h),
            0.015, segments=12, mat_idx=0,
        )
        # Top cap plate
        _bm_add_box(
            bm, (0.044, 0.105, 0.018),
            center=(lx, 0.0, z_floor + rack_h),
            bevel=0.003, mat_idx=0,
        )

    # 3 tiered steel cradle shelves + 3 pairs (6 total) of hex/knurled dumbbells
    tiers = [
        # (tier_z_from_floor, bell_radius, bell_width, handle_len)
        (0.20, 0.064, 0.046, 0.13),  # bottom heavy pair
        (0.45, 0.055, 0.040, 0.125), # mid medium pair
        (0.69, 0.046, 0.035, 0.12),  # top light pair
    ]

    for tz_off, b_rad, b_wid, h_len in tiers:
        tz = z_floor + tz_off
        # Twin parallel cradle rails spanning between uprights
        for ry in (-0.046, +0.046):
            _bm_add_box(
                bm, (rack_w, 0.020, 0.018),
                center=(rack_cx, ry, tz),
                bevel=0.002, mat_idx=0,
            )
            # Brass end-bolt accent on outer uprights
            for side in (-1, 1):
                _bm_add_cylinder(
                    bm, 0.007, 0.007, 0.008,
                    center=(rack_cx + side * (rack_w * 0.45 + 0.022), ry, tz),
                    rot=(0.0, math.radians(90), 0.0),
                    segments=10, mat_idx=2,
                )

        # Pair of dumbbells sitting side by side on this tier
        db_z = tz + 0.009 + b_rad * 0.866  # flat hex bottom rests flush on rails!
        for pair_side in (-1, 1):
            dx = rack_cx + pair_side * 0.145
            # Knurled brushed-steel grip shaft (along X)
            _bm_add_cylinder(
                bm, 0.0155, 0.0155, h_len,
                center=(dx, 0.0, db_z),
                rot=(0.0, math.radians(90), 0.0),
                segments=16, mat_idx=1,
            )
            # Twin brushed-brass weight collar rings + hexagonal matte-obsidian bells
            for end in (-1, 1):
                collar_x = dx + end * (h_len * 0.5 - 0.008)
                _bm_add_cylinder(
                    bm, 0.021, 0.021, 0.012,
                    center=(collar_x, 0.0, db_z),
                    rot=(0.0, math.radians(90), 0.0),
                    segments=14, mat_idx=2,
                )
                bell_x = dx + end * (h_len * 0.5 + b_wid * 0.48)
                _bm_add_cylinder(
                    bm, b_rad, b_rad, b_wid,
                    center=(bell_x, 0.0, db_z),
                    rot=(0.0, math.radians(90), 0.0),
                    segments=6, bevel=0.006, mat_idx=3,
                )

    # Matte-black cast-iron kettlebell sitting flush on floor right beside rack (local x=-0.36)
    kb_x, kb_y = -0.36, -0.01
    kb_r = 0.088
    # Flat-bottom kettlebell body (sphere + flat base puck so it never floats or tips)
    _bm_add_cylinder(
        bm, kb_r * 0.72, kb_r * 0.86, 0.024,
        center=(kb_x, kb_y, z_floor + 0.012),
        segments=24, mat_idx=3,
    )
    _bm_add_sphere(
        bm, (kb_r, kb_r, kb_r * 0.94),
        center=(kb_x, kb_y, z_floor + kb_r * 0.96),
        u_segments=24, v_segments=16, mat_idx=3,
    )
    # Brushed-steel arched kettlebell handle loop
    h_z0 = z_floor + kb_r * 1.65
    h_z1 = z_floor + kb_r * 2.75
    h_pts = [
        Vector((kb_x - 0.056, kb_y, h_z0)),
        Vector((kb_x - 0.068, kb_y, (h_z0 + h_z1) * 0.5)),
        Vector((kb_x - 0.044, kb_y, h_z1)),
        Vector((kb_x + 0.044, kb_y, h_z1)),
        Vector((kb_x + 0.068, kb_y, (h_z0 + h_z1) * 0.5)),
        Vector((kb_x + 0.056, kb_y, h_z0)),
    ]
    for a, b in zip(h_pts, h_pts[1:]):
        _bm_add_tube(bm, a, b, 0.0145, segments=12, mat_idx=1)

    _bmesh_to_object(bm, "Dumbbell_Rack_Set", mats, root, smooth=False)
    return root


def _build_prop_weather_station(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Bespoke Prop_Weather_Station: minimalist anodized aluminum Nordic outdoor weather
    pedestal on SW deck corner (deck top Y=0.24m), wind cups anemometer at exact pivot,
    wind vane fin, and glowing cyan status ring Emissive_Weather_Ring.
    """
    pivot = _get_prop_pivot(layout, "Prop_Weather_Station", (-4.55, 1.52, 4.55))
    deck_top_y = float(layout["architecture"]["floors"]["deckFront"]["topY"])
    z_deck = deck_top_y - pivot[1]  # -1.280m

    root = _create_empty("Prop_Weather_Station", pivot, groups["Cabin_Static"])

    # 1. Pedestal base, tapered mast, Stevenson radiation shield louvers, wind vane
    bm = bmesh.new()
    mats = [pal["aluminum_anodized"], pal["steel_black"], pal["steel_brushed"]]

    # Chamfered square deck mounting flange flush on deck top
    _bm_add_box(
        bm, (0.21, 0.21, 0.032),
        center=(0.0, 0.0, z_deck + 0.016),
        bevel=0.006, segments=2, mat_idx=1,
    )
    # 4 corner stainless anchor bolts
    for bx in (-0.075, 0.075):
        for by in (-0.075, 0.075):
            _bm_add_cylinder(
                bm, 0.008, 0.008, 0.010,
                center=(bx, by, z_deck + 0.036),
                segments=6, mat_idx=2,
            )
    # Base plinth collar + tapered anodized mast rising from deck to anemometer hub
    _bm_add_cylinder(bm, 0.056, 0.044, 0.08, center=(0.0, 0.0, z_deck + 0.072), segments=24, bevel=0.003, mat_idx=1)
    mast_z0 = z_deck + 0.112
    mast_z1 = -0.025
    mast_h = mast_z1 - mast_z0
    _bm_add_cylinder(
        bm, 0.032, 0.020, mast_h,
        center=(0.0, 0.0, mast_z0 + mast_h * 0.5),
        segments=24, mat_idx=0,
    )

    # Sculpted Stevenson solar-radiation shield louver stack (6 crisp discs)
    for i in range(6):
        lz = -0.37 + i * 0.026
        _bm_add_cylinder(
            bm, 0.074, 0.068, 0.012,
            center=(0.0, 0.0, lz),
            segments=28, bevel=0.002, mat_idx=2 if i % 2 == 0 else 0,
        )

    # Telemetry sensor collar housing (surrounding Emissive_Weather_Ring at z = -0.17)
    _bm_add_cylinder(bm, 0.048, 0.048, 0.034, center=(0.0, 0.0, -0.205), segments=28, bevel=0.002, mat_idx=1)
    _bm_add_cylinder(bm, 0.048, 0.044, 0.032, center=(0.0, 0.0, -0.135), segments=28, bevel=0.002, mat_idx=1)

    # Aerodynamic directional wind vane fin at z = -0.085
    _bm_add_cylinder(bm, 0.024, 0.024, 0.022, center=(0.0, 0.0, -0.085), segments=20, mat_idx=0)
    _bm_add_tube(bm, (-0.11, 0.0, -0.085), (0.12, 0.0, -0.085), 0.0045, segments=10, mat_idx=2)
    # Tail fin blade (+X) & arrow counterweight (-X)
    _bm_add_box(bm, (0.075, 0.005, 0.048), center=(0.105, 0.0, -0.078), bevel=0.001, mat_idx=1)
    _bm_add_cylinder(
        bm, 0.011, 0.002, 0.034,
        center=(-0.115, 0.0, -0.085),
        rot=(0.0, math.radians(-90), 0.0),
        segments=12, mat_idx=2,
    )
    _bmesh_to_object(bm, "Weather_Station_Mast", mats, root, smooth=True)

    # 2. Glowing cyan status telemetry ring Emissive_Weather_Ring (at Y=1.35m -> local z=-0.17)
    bm_ring = bmesh.new()
    _bm_add_cylinder(
        bm_ring, 0.050, 0.050, 0.018,
        center=(0.0, 0.0, -0.170),
        segments=32, mat_idx=0,
    )
    _bmesh_to_object(bm_ring, "Emissive_Weather_Ring", [pal["emissive_cyan_led"]], root, smooth=True)
    emissives.append("Emissive_Weather_Ring")

    # 3. Spinning wind-cup anemometer child at exact pivot (0, 0, 0)!
    bm_anem = bmesh.new()
    anem_mats = [pal["steel_black"], pal["steel_brushed"]]
    _bm_add_cylinder(bm_anem, 0.022, 0.018, 0.036, center=(0.0, 0.0, 0.0), segments=20, bevel=0.002, mat_idx=0)
    for idx in range(3):
        ang = idx * (2.0 * math.pi / 3.0)
        dx, dy = math.cos(ang), math.sin(ang)
        tip = Vector((dx * 0.135, dy * 0.135, 0.004))
        _bm_add_tube(bm_anem, (0.0, 0.0, 0.004), tip, 0.004, segments=8, mat_idx=1)
        # Cup facing tangentially around Z
        tang_ang = ang + math.pi * 0.5
        cup_rot = (math.radians(90), 0.0, tang_ang)
        _bm_add_cylinder(
            bm_anem, 0.027, 0.010, 0.028,
            center=tuple(tip),
            rot=cup_rot,
            segments=18, bevel=0.002, mat_idx=1,
        )
    _bmesh_to_object(bm_anem, "Prop_Weather_Anemometer", anem_mats, root, smooth=True)

    return root


# ---------------------------------------------------------------------------
# Bespoke Architectural Interior Accents & Editorial Styling Helpers
# ---------------------------------------------------------------------------


def _bm_add_pinched_pillow(
    bm: bmesh.types.BMesh,
    width: float,
    height: float,
    thickness: float,
    center_three: tuple[float, float, float],
    rot_deg: tuple[float, float, float],
    mat_idx: int,
    *,
    grid_n: int = 12,
    chop_depth: float = 0.08,
) -> list[bmesh.types.BMFace]:
    """Create a soft, tapered knife-edge/pinched-seam throw cushion mesh with natural plump
    center, pinched perimeter seam, gentle corner ears, and subtle top karate-chop contour.
    """
    prev_faces = set(bm.faces)
    n = grid_n
    front_grid: list[list[bmesh.types.BMVert]] = []
    back_grid: list[list[bmesh.types.BMVert]] = []

    def pillow_xy(u: float, v: float) -> tuple[float, float]:
        # Gentle corner flare + soft top karate-chop tuck
        corner_boost = 1.0 + 0.06 * (u * u) * (v * v)
        x = u * (width * 0.5) * corner_boost
        chop = 0.0
        if v > 0.35:
            t_top = (v - 0.35) / 0.65
            chop = chop_depth * (t_top ** 1.6) * math.exp(-((u / 0.45) ** 2))
        y_h = v * (height * 0.5) * corner_boost - chop * height
        return x, y_h

    def half_thick(u: float, v: float) -> float:
        # Smoothly tapers to razor-crisp ~4mm half-seam at |u|=1 or |v|=1
        eu = math.cos(u * math.pi * 0.5)
        ev = math.cos(v * math.pi * 0.5)
        dome = (max(0.0, eu) ** 0.72) * (max(0.0, ev) ** 0.72)
        # Slightly fuller lower half (gravity settle) + subtle natural fabric ripple
        gravity = 1.0 + 0.14 * max(0.0, -v)
        ripple = 1.0 + 0.035 * math.sin(u * 4.2 + v * 2.6) * dome
        seam_t = 0.0035
        return seam_t + (thickness * 0.5 - seam_t) * dome * gravity * ripple

    for j in range(n + 1):
        v = -1.0 + 2.0 * (j / n)
        f_row: list[bmesh.types.BMVert] = []
        b_row: list[bmesh.types.BMVert] = []
        for i in range(n + 1):
            u = -1.0 + 2.0 * (i / n)
            px, pz = pillow_xy(u, v)
            ht = half_thick(u, v)
            # In local Blender coords: X=width, Y=thickness (-Y front), Z=height
            f_row.append(bm.verts.new((px, -ht, pz)))
            b_row.append(bm.verts.new((px, +ht, pz)))
        front_grid.append(f_row)
        back_grid.append(b_row)

    # Front faces (-Y normal) & back faces (+Y normal)
    for j in range(n):
        for i in range(n):
            bm.faces.new((front_grid[j][i], front_grid[j][i + 1], front_grid[j + 1][i + 1], front_grid[j + 1][i]))
            bm.faces.new((back_grid[j][i], back_grid[j + 1][i], back_grid[j + 1][i + 1], back_grid[j][i + 1]))

    # Stitch pinched perimeter seam cleanly (watertight manifold!)
    for i in range(n):
        # Bottom seam (j = 0)
        bm.faces.new((front_grid[0][i], back_grid[0][i], back_grid[0][i + 1], front_grid[0][i + 1]))
        # Top seam (j = n)
        bm.faces.new((front_grid[n][i + 1], back_grid[n][i + 1], back_grid[n][i], front_grid[n][i]))
    for j in range(n):
        # Left seam (i = 0)
        bm.faces.new((front_grid[j + 1][0], back_grid[j + 1][0], back_grid[j][0], front_grid[j][0]))
        # Right seam (i = n)
        bm.faces.new((front_grid[j][n], back_grid[j][n], back_grid[j + 1][n], front_grid[j + 1][n]))

    new_fs = [f for f in bm.faces if f not in prev_faces]
    all_v = list({v for f in new_fs for v in f.verts})
    xform = Matrix.Translation(three_to_blender(center_three)) @ Euler(
        tuple(math.radians(a) for a in rot_deg), "XYZ"
    ).to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=all_v)
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _build_throw_pillows(
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sculpt 3 soft tapered pinched-seam Nordic accent cushions nestled naturally against
    the Living Room L-sofa backrest (seat top Y=0.61-0.63, backrest front face Z=-1.11).
    """
    bm = bmesh.new()
    mats = [pal["pillow_cognac"], pal["linen_oatmeal"], pal["pillow_moss"]]
    # (width, height, thickness, three_pos, rot_xyz_deg, mat_idx, chop_depth)
    # Positive X rotation tilts top toward +Y (Three -Z backrest) so pillows lean back naturally!
    pillow_specs = [
        (0.42, 0.39, 0.13, (-2.96, 0.745, -0.99), (-20, 4, -26), 0, 0.085),
        (0.36, 0.32, 0.115, (-2.60, 0.735, -0.97), (-23, -3, 12), 1, 0.065),
        (0.42, 0.38, 0.13, (-1.42, 0.755, -1.01), (-19, -4, 24), 2, 0.080),
    ]
    for pw, ph, pt, pos_3, rot_deg, mi, chop in pillow_specs:
        _bm_add_pinched_pillow(bm, pw, ph, pt, pos_3, rot_deg, mi, grid_n=12, chop_depth=chop)
    return _bmesh_to_object(bm, "Living_Sofa_Pillows", mats, parent, smooth=True)


def _build_sofa_chaise_throw(
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Drape a soft folded Scandinavian knit wool throw blanket (oatmeal wool with woven
    camel Nordic accent stripes & hanging tassels) cleanly over the Living Room L-sofa
    chaise edge with zero layer interpenetration.
    """
    bm = bmesh.new()
    mats = [pal["linen_oatmeal"], pal["throw_camel"]]

    # Continuous centerline drape in Three.js (Z, Y): folded atop chaise -> bullnose -> front drop
    profile_zy = [
        (-0.52, 0.616),
        (-0.44, 0.618),
        (-0.35, 0.616),
        (-0.26, 0.617),
        (-0.17, 0.616),
        (-0.085, 0.615),
        (-0.032, 0.610),
        (0.002, 0.594),
        (0.016, 0.560),
        (0.020, 0.505),
        (0.022, 0.445),
        (0.025, 0.388),
        (0.029, 0.352),
    ]

    x_center = -1.50
    half_w = 0.275
    yaw = math.radians(4.5)
    cy, sy = math.cos(yaw), math.sin(yaw)
    nx = 18
    ns = len(profile_zy)

    def _build_sheet(
        pts: list[tuple[float, float]],
        sheet_half_w: float,
        thickness: float,
        normal_offset: float,
        stripe_rows: set[int],
        base_mat: int,
        stripe_mat: int,
    ) -> list[tuple[float, float, float]]:
        prev_faces = set(bm.faces)
        n_s = len(pts)
        top_grid: list[list[bmesh.types.BMVert]] = []
        bot_grid: list[list[bmesh.types.BMVert]] = []
        hem_points: list[tuple[float, float, float]] = []

        for si, (pz, py) in enumerate(pts):
            if si == 0:
                dz, dy = pts[1][0] - pz, pts[1][1] - py
            elif si == n_s - 1:
                dz, dy = pz - pts[si - 1][0], py - pts[si - 1][1]
            else:
                dz, dy = pts[si + 1][0] - pts[si - 1][0], pts[si + 1][1] - pts[si - 1][1]
            tlen = max(math.hypot(dz, dy), 1e-6)
            nz, ny = -dy / tlen, dz / tlen
            s_frac = si / max(n_s - 1, 1)

            t_row: list[bmesh.types.BMVert] = []
            b_row: list[bmesh.types.BMVert] = []
            for xi in range(nx + 1):
                u = -1.0 + 2.0 * (xi / nx)
                # Shared gentle organic cloth pleats so folded top lapel tracks base identically
                edge_soft = 1.0 - 0.30 * (u ** 4)
                pleat = (0.004 + 0.006 * s_frac) * math.sin(u * 4.5 + 0.6 + s_frac * 1.4) * edge_soft
                width_flare = 1.0 + 0.045 * (s_frac ** 2)
                lx = u * sheet_half_w * width_flare
                rz_off = pz - (-0.25)
                wx = x_center + lx * cy - rz_off * sy
                wz = -0.25 + lx * sy + rz_off * cy
                wy = py

                # Rounded soft folded hem taper at edges
                edge_t = 0.55 if (xi == 0 or xi == nx or si == 0 or si == n_s - 1) else 1.0
                lt = thickness * edge_t
                off_bot = normal_offset + max(0.0, pleat)
                off_top = off_bot + lt

                p_top = three_to_blender((wx, wy + ny * off_top, wz + nz * off_top))
                p_bot = three_to_blender((wx, wy + ny * off_bot, wz + nz * off_bot))
                t_row.append(bm.verts.new(p_top))
                b_row.append(bm.verts.new(p_bot))

                if si == n_s - 1:
                    hem_points.append((wx, wy + ny * (off_bot + lt * 0.5), wz + nz * (off_bot + lt * 0.5)))

            top_grid.append(t_row)
            bot_grid.append(b_row)

        for si in range(n_s - 1):
            mi = stripe_mat if si in stripe_rows else base_mat
            for xi in range(nx):
                f1 = bm.faces.new((top_grid[si][xi], top_grid[si][xi + 1], top_grid[si + 1][xi + 1], top_grid[si + 1][xi]))
                f2 = bm.faces.new((bot_grid[si][xi], bot_grid[si + 1][xi], bot_grid[si + 1][xi + 1], bot_grid[si][xi + 1]))
                f1.material_index = mi
                f2.material_index = mi

        for xi in range(nx):
            f_start = bm.faces.new((top_grid[0][xi + 1], top_grid[0][xi], bot_grid[0][xi], bot_grid[0][xi + 1]))
            f_end = bm.faces.new((top_grid[n_s - 1][xi], top_grid[n_s - 1][xi + 1], bot_grid[n_s - 1][xi + 1], bot_grid[n_s - 1][xi]))
            f_start.material_index = base_mat
            f_end.material_index = base_mat
        for si in range(n_s - 1):
            mi = stripe_mat if si in stripe_rows else base_mat
            f_l = bm.faces.new((top_grid[si][0], top_grid[si + 1][0], bot_grid[si + 1][0], bot_grid[si][0]))
            f_r = bm.faces.new((top_grid[si + 1][nx], top_grid[si][nx], bot_grid[si][nx], bot_grid[si + 1][nx]))
            f_l.material_index = mi
            f_r.material_index = mi

        return hem_points

    # 1. Primary draped chunky oatmeal wool throw with two crisp woven camel Nordic stripe bands
    hem_pts = _build_sheet(
        profile_zy,
        sheet_half_w=half_w,
        thickness=0.014,
        normal_offset=0.002,
        stripe_rows={2, 9},
        base_mat=0,
        stripe_mat=1,
    )

    # 2. Soft folded-back top cuff resting cleanly ABOVE the primary sheet (same pleat phase, +16mm offset -> zero clipping!)
    _build_sheet(
        profile_zy[:6],
        sheet_half_w=half_w * 0.94,
        thickness=0.011,
        normal_offset=0.018,
        stripe_rows={3},
        base_mat=0,
        stripe_mat=1,
    )

    # 3. Delicate knit fringe tassels hanging cleanly from the front lower hem (above rug Y=0.295)
    for ti in range(0, len(hem_pts), 2):
        hx, hy, hz = hem_pts[ti]
        _bm_add_cylinder(
            bm, 0.0045, 0.0032, 0.032,
            center=tuple(three_to_blender((hx, hy - 0.015, hz))),
            segments=8, mat_idx=0 if (ti // 2) % 2 == 0 else 1,
        )

    return _bmesh_to_object(bm, "Living_Sofa_Throw", mats, parent, smooth=True)


def _build_coffee_table_styling(
    table_top_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Stacked art monographs, matte dark ceramic mug on brass coaster, and stone bowl
    resting flush on the Living Room coffee table top.
    """
    bm = bmesh.new()
    mats = [
        pal["book_charcoal"],   # 0
        pal["book_cream"],      # 1
        pal["book_terracotta"], # 2
        pal["ceramic_dark"],    # 3
        pal["brass"],           # 4
        pal["ceramic_stone"],   # 5
    ]
    cx, cz = -2.50, -0.20

    # Stack of 3 editorial architecture monographs at west side of coffee table
    books = [
        (0.24, 0.19, 0.024, 0.0, 0),
        (0.21, 0.17, 0.020, 8.0, 1),
        (0.18, 0.14, 0.018, -6.0, 2),
    ]
    cur_y = table_top_y
    for bw, bd, bh, deg, mi in books:
        loc = three_to_blender((cx - 0.14, cur_y + bh * 0.5, cz - 0.03))
        _bm_add_box(bm, (bw, bd, bh), center=tuple(loc), rot=(0.0, 0.0, math.radians(deg)), bevel=0.002, mat_idx=mi)
        cur_y += bh

    # Matte dark ceramic mug on brushed-brass coaster (east-front of coffee table)
    mx, mz = cx + 0.15, cz + 0.08
    coaster_loc = three_to_blender((mx, table_top_y + 0.002, mz))
    _bm_add_cylinder(bm, 0.048, 0.048, 0.004, center=tuple(coaster_loc), segments=20, mat_idx=4)
    mug_loc = three_to_blender((mx, table_top_y + 0.004 + 0.045, mz))
    _bm_add_cylinder(bm, 0.036, 0.040, 0.090, center=tuple(mug_loc), segments=22, bevel=0.003, mat_idx=3)
    # Mug handle loop
    hl0 = three_to_blender((mx + 0.036, table_top_y + 0.028, mz))
    hl1 = three_to_blender((mx + 0.056, table_top_y + 0.048, mz))
    hl2 = three_to_blender((mx + 0.036, table_top_y + 0.072, mz))
    _bm_add_tube(bm, hl0, hl1, 0.005, segments=8, mat_idx=3)
    _bm_add_tube(bm, hl1, hl2, 0.005, segments=8, mat_idx=3)

    # Low sculpted ceramic stone catchall bowl (east-rear of coffee table)
    bx, bz = cx + 0.14, cz - 0.12
    bowl_loc = three_to_blender((bx, table_top_y + 0.022, bz))
    _bm_add_cylinder(bm, 0.048, 0.078, 0.044, center=tuple(bowl_loc), segments=24, bevel=0.004, mat_idx=5)

    return _bmesh_to_object(bm, "Living_CoffeeTable_Decor", mats, parent, smooth=True)


def _build_study_desk_accents(
    desk_top_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Dark leather desk mat pad, ceramic espresso cup, and Study wall artwork frame."""
    bm = bmesh.new()
    mats = [pal["leather_dark"], pal["ceramic_dark"], pal["brass"], pal["steel_black"], pal["linen_oatmeal"], pal["book_terracotta"]]

    # Sleek beveled dark leather desk pad flush on desk top (under keyboard & mouse)
    pad_loc = three_to_blender((3.52, desk_top_y + 0.0025, -1.36))
    _bm_add_box(bm, (0.38, 0.86, 0.005), center=tuple(pad_loc), bevel=0.0015, mat_idx=0)

    # Ceramic coffee mug on brass coaster near South-West corner of desk
    cx, cz = 3.50, -0.78
    _bm_add_cylinder(bm, 0.046, 0.046, 0.004, center=tuple(three_to_blender((cx, desk_top_y + 0.002, cz))), segments=20, mat_idx=2)
    _bm_add_cylinder(bm, 0.034, 0.038, 0.088, center=tuple(three_to_blender((cx, desk_top_y + 0.048, cz))), segments=22, bevel=0.003, mat_idx=1)

    # Minimalist framed geometric architectural print on Study side of South partition wall
    # Wall_Interior_Study_Wellness inner North face is Z = 0.28 (solid X: 2.35..4.16)
    art_loc = three_to_blender((3.10, 1.82, 0.262))
    _bm_add_box(bm, (0.86, 0.028, 0.62), center=tuple(art_loc), bevel=0.003, mat_idx=3)
    # Recessed oatmeal linen mat board + muted terracotta abstract monolith
    canvas_loc = three_to_blender((3.10, 1.82, 0.252))
    _bm_add_box(bm, (0.78, 0.008, 0.54), center=tuple(canvas_loc), mat_idx=4)
    shape_loc = three_to_blender((3.04, 1.80, 0.246))
    _bm_add_box(bm, (0.34, 0.005, 0.34), center=tuple(shape_loc), mat_idx=5)

    return _bmesh_to_object(bm, "Study_Desk_And_Wall_Decor", mats, parent, smooth=False)


def _build_bookshelf_curated_rows(
    shelf_min_x: float,
    shelf_max_x: float,
    shelf_center_z: float,
    shelf_base_y: float,
    shelf_h: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Populate Bookshelf.glb shelves with upright hardcover book rows, ceramic vessels,
    and brass sculptural objects sitting FLUSH on exact measured shelf top heights.
    """
    # Exact normalized shelf top Zs measured from quaternius/Bookshelf.glb
    shelf_norms = [0.1501, 0.2915, 0.4328, 0.5741, 0.7154]
    bm = bmesh.new()
    mats = [
        pal["book_charcoal"],   # 0
        pal["book_cream"],      # 1
        pal["book_terracotta"], # 2
        pal["book_slate"],      # 3
        pal["book_ochre"],      # 4
        pal["ceramic_dark"],    # 5
        pal["ceramic_stone"],   # 6
        pal["brass"],           # 7
    ]

    inner_x0 = shelf_min_x + 0.11
    inner_x1 = shelf_max_x - 0.11

    for s_idx, zn in enumerate(shelf_norms):
        y_top = shelf_base_y + zn * shelf_h
        # Alternating curated rows of upright hardcovers
        start_x = inner_x0 + (0.04 if s_idx % 2 == 0 else 0.42)
        count = 6 if s_idx % 2 == 0 else 5
        cur_x = start_x
        for b_idx in range(count):
            bw = 0.026 + (b_idx % 3) * 0.007
            bh = 0.20 + ((b_idx + s_idx) % 4) * 0.018
            bd = 0.18 + (b_idx % 2) * 0.025
            if cur_x + bw > inner_x1:
                break
            loc = three_to_blender((cur_x + bw * 0.5, y_top + bh * 0.5, shelf_center_z + 0.02))
            _bm_add_box(bm, (bw, bd, bh), center=tuple(loc), bevel=0.002, mat_idx=(b_idx + s_idx * 2) % 5)
            cur_x += bw + 0.005

        # Curated sculptural ceramic vessel or brass orb on the open half of each shelf
        dec_x = inner_x1 - 0.22 if s_idx % 2 == 0 else inner_x0 + 0.18
        if s_idx % 3 == 0:
            # Matte dark ceramic architectural vase
            loc = three_to_blender((dec_x, y_top + 0.105, shelf_center_z + 0.02))
            _bm_add_cylinder(bm, 0.056, 0.034, 0.21, center=tuple(loc), segments=20, bevel=0.004, mat_idx=5)
        elif s_idx % 3 == 1:
            # Sculpted warm stone bottle + brass sphere accent
            loc1 = three_to_blender((dec_x, y_top + 0.085, shelf_center_z + 0.02))
            _bm_add_cylinder(bm, 0.046, 0.026, 0.17, center=tuple(loc1), segments=20, bevel=0.003, mat_idx=6)
            loc2 = three_to_blender((dec_x + 0.11, y_top + 0.042, shelf_center_z + 0.04))
            _bm_add_sphere(bm, 0.042, center=tuple(loc2), u_segments=16, v_segments=12, mat_idx=7)
        else:
            # Horizontal book stack + small dark ceramic dish
            loc = three_to_blender((dec_x, y_top + 0.014, shelf_center_z + 0.02))
            _bm_add_box(bm, (0.20, 0.16, 0.028), center=tuple(loc), bevel=0.002, mat_idx=1)
            loc2 = three_to_blender((dec_x, y_top + 0.028 + 0.022, shelf_center_z + 0.02))
            _bm_add_cylinder(bm, 0.036, 0.054, 0.044, center=tuple(loc2), segments=18, bevel=0.003, mat_idx=5)

    return _bmesh_to_object(bm, "Study_Bookshelf_Decor", mats, parent, smooth=True)


def _build_loft_ledge_console(
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, float]:
    """Sleek minimalist oiled-walnut ledge credenza along the Loft West overlook
    (strictly clear of Wall_Loft_West_Terrace X=-1.16 and Balustrade_Stairwell_West X=-0.72).
    """
    # Footprint Furn_Loft_LedgeConsole is X[-1.36..-0.76], Z[-1.62..0.32], Y[3.28..3.92]
    # Keep strictly inside X[-1.13..-0.79] (depth 0.34m) & Z[-1.50..0.22] (length 1.72m)
    floor_y = 3.28
    top_y = 3.90
    cx = -0.96
    cz = -0.64
    w_x = 0.34
    l_z = 1.72
    h = top_y - floor_y  # 0.62m

    bm = bmesh.new()
    mats = [pal["walnut"], pal["steel_black"], pal["brass"], pal["ceramic_dark"]]

    # Slim blackened-steel base frame legs (flush on loft floor Y=3.28)
    leg_h = 0.18
    for dx in (-w_x * 0.42, +w_x * 0.42):
        for dz in (-l_z * 0.46, +l_z * 0.46):
            loc = three_to_blender((cx + dx, floor_y + leg_h * 0.5, cz + dz))
            _bm_add_box(bm, (0.022, 0.022, leg_h), center=tuple(loc), bevel=0.002, mat_idx=1)
    # Horizontal steel stretcher rail
    _bm_add_box(bm, (w_x * 0.84, l_z * 0.92, 0.020), center=tuple(three_to_blender((cx, floor_y + leg_h, cz))), mat_idx=1)

    # Walnut credenza cabinet box with 3 subtle recessed brass pulls facing +X
    cab_h = h - leg_h
    cab_y = floor_y + leg_h + cab_h * 0.5
    _bm_add_box(
        bm, (w_x, l_z, cab_h),
        center=tuple(three_to_blender((cx, cab_y, cz))),
        bevel=0.005, segments=2, mat_idx=0,
    )
    for dz in (-0.52, 0.0, 0.52):
        p_loc = three_to_blender((cx + w_x * 0.5 + 0.008, top_y - 0.09, cz + dz))
        _bm_add_box(bm, (0.012, 0.14, 0.010), center=tuple(p_loc), bevel=0.002, mat_idx=2)

    # Minimalist sculptural dark ceramic vase on top
    v_loc = three_to_blender((cx, top_y + 0.125, cz + 0.56))
    _bm_add_cylinder(bm, 0.062, 0.036, 0.25, center=tuple(v_loc), segments=22, bevel=0.004, mat_idx=3)

    obj = _bmesh_to_object(bm, "Loft_Ledge_Console", mats, parent, smooth=False)
    return obj, top_y


def _build_terrace_side_table(
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Minimalist dark-basalt & blackened-steel outdoor side table on Upper Roof Terrace
    beside the lounge chair (strictly inside terrace walkableBox, clear of planter & portal).
    """
    floor_y = 3.28
    tx, tz = -3.92, -2.56
    h = 0.44
    bm = bmesh.new()
    mats = [pal["stone_basalt"], pal["steel_black"], pal["ceramic_stone"]]

    # Base disc flush at floor_y = 3.28
    _bm_add_cylinder(bm, 0.13, 0.12, 0.018, center=tuple(three_to_blender((tx, floor_y + 0.009, tz))), segments=20, bevel=0.002, mat_idx=1)
    # Slim steel stem
    _bm_add_cylinder(bm, 0.018, 0.018, h - 0.044, center=tuple(three_to_blender((tx, floor_y + 0.018 + (h - 0.044) * 0.5, tz))), segments=14, mat_idx=1)
    # Honed dark stone tabletop
    _bm_add_cylinder(bm, 0.19, 0.19, 0.026, center=tuple(three_to_blender((tx, floor_y + h - 0.013, tz))), segments=24, bevel=0.004, mat_idx=0)
    # Ceramic tea cup resting flush on tabletop
    _bm_add_cylinder(bm, 0.032, 0.038, 0.072, center=tuple(three_to_blender((tx + 0.04, floor_y + h + 0.036, tz + 0.02))), segments=16, bevel=0.003, mat_idx=2)

    return _bmesh_to_object(bm, "Terrace_Side_Table", mats, parent, smooth=True)


def _build_wellness_mat_mirror_and_stand(
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, bpy.types.Object, bpy.types.Object, float, float]:
    """Build Wellness Corner matte-charcoal rubber training mat, wall-mounted minimalist
    dark-frame mirror on Wall_Interior_Study_Wellness (Z=0.52), and sleek steel plant stand.
    """
    floor_y = 0.28

    # 1. Matte charcoal rubber training mat: Furn_Wellness_Mat X[2.35..3.95], Z[0.72..1.78]
    mat_h = 0.015
    mat_top_y = floor_y + mat_h  # 0.295m
    bm_m = bmesh.new()
    _bm_add_box(
        bm_m, (1.60, 1.06, mat_h),
        center=tuple(three_to_blender((3.15, floor_y + mat_h * 0.5, 1.25))),
        bevel=0.004, segments=2, mat_idx=0,
    )
    mat_obj = _bmesh_to_object(bm_m, "Wellness_Training_Mat", [pal["rubber_mat"]], parent, smooth=False)

    # 2. Sleek wall-mounted minimalist dark-frame mirror (above dumbbell rack, Z=0.52..0.555)
    # Wall_Interior_Study_Wellness South face is Z=0.52 (solid East of portal X=2.35..4.16)
    bm_mir = bmesh.new()
    mir_mats = [pal["steel_black"], pal["mirror"], pal["brass"]]
    mx, my, mz = 3.10, 1.90, 0.538
    mw, mh, md = 1.18, 1.38, 0.028
    # Slim outer blackened-steel frame
    _bm_add_box(bm_mir, (mw, md, mh), center=tuple(three_to_blender((mx, my, mz))), bevel=0.004, segments=2, mat_idx=0)
    # Reflective mirror glass proud of frame face (+Z facing into Wellness room)
    _bm_add_box(bm_mir, (mw - 0.044, 0.006, mh - 0.044), center=tuple(three_to_blender((mx, my, mz + md * 0.5 + 0.001))), mat_idx=1)
    # Subtle top & bottom brass mounting cleats
    for dx in (-0.42, 0.42):
        _bm_add_box(bm_mir, (0.04, 0.014, 0.010), center=tuple(three_to_blender((mx + dx, my - mh * 0.5 - 0.005, mz))), mat_idx=2)
    mirror_obj = _bmesh_to_object(bm_mir, "Wellness_Wall_Mirror", mir_mats, parent, smooth=False)

    # 3. Minimalist blackened-steel plant stand in NE Wellness corner (X=3.88, Z=0.78)
    stand_h = 0.28
    stand_top_y = floor_y + stand_h
    sx, sz = 3.88, 0.78
    bm_st = bmesh.new()
    _bm_add_cylinder(bm_st, 0.135, 0.135, 0.014, center=tuple(three_to_blender((sx, stand_top_y - 0.007, sz))), segments=24, bevel=0.002, mat_idx=0)
    for k in range(3):
        ang = k * (2.0 * math.pi / 3.0)
        lx = sx + math.cos(ang) * 0.115
        lz = sz + math.sin(ang) * 0.115
        _bm_add_tube(bm_st, three_to_blender((lx, floor_y, lz)), three_to_blender((lx, stand_top_y - 0.01, lz)), 0.008, segments=10, mat_idx=0)
    stand_obj = _bmesh_to_object(bm_st, "Wellness_Plant_Stand", [pal["steel_black"]], parent, smooth=True)

    return mat_obj, mirror_obj, stand_obj, mat_top_y, stand_top_y


def _build_deck_table_lantern(
    table_x: float,
    table_top_y: float,
    table_z: float,
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Minimalist dark-steel & brass architectural lantern resting flush on the Deck
    round stone table, with a warm glowing candle core under Lights_Emissive.
    """
    bm = bmesh.new()
    mats = [pal["steel_black"], pal["brass"]]
    h = 0.24
    r = 0.068
    _bm_add_cylinder(bm, r, r, 0.016, center=tuple(three_to_blender((table_x, table_top_y + 0.008, table_z))), segments=20, bevel=0.002, mat_idx=0)
    _bm_add_cylinder(bm, r * 0.96, r * 0.85, 0.016, center=tuple(three_to_blender((table_x, table_top_y + h - 0.008, table_z))), segments=20, bevel=0.002, mat_idx=0)
    # 4 vertical brass corner posts
    for k in range(4):
        ang = k * math.pi * 0.5 + math.pi * 0.25
        px = table_x + math.cos(ang) * (r * 0.82)
        pz = table_z + math.sin(ang) * (r * 0.82)
        _bm_add_tube(bm, three_to_blender((px, table_top_y + 0.014, pz)), three_to_blender((px, table_top_y + h - 0.014, pz)), 0.004, segments=8, mat_idx=1)
    # Top carrying bail handle
    _bm_add_tube(
        bm,
        three_to_blender((table_x - 0.04, table_top_y + h, table_z)),
        three_to_blender((table_x, table_top_y + h + 0.042, table_z)),
        0.004, segments=8, mat_idx=1,
    )
    _bm_add_tube(
        bm,
        three_to_blender((table_x + 0.04, table_top_y + h, table_z)),
        three_to_blender((table_x, table_top_y + h + 0.042, table_z)),
        0.004, segments=8, mat_idx=1,
    )
    frame_obj = _bmesh_to_object(bm, "Deck_Table_Lantern", mats, groups["Cabin_Static"], smooth=True)

    bm_c = bmesh.new()
    _bm_add_cylinder(
        bm_c, 0.028, 0.026, 0.095,
        center=tuple(three_to_blender((table_x, table_top_y + 0.016 + 0.0475, table_z))),
        segments=18, bevel=0.004, mat_idx=0,
    )
    _bmesh_to_object(bm_c, "Emissive_Deck_Lantern", [pal["emissive_candle"]], groups["Lights_Emissive"], smooth=True)
    emissives.append("Emissive_Deck_Lantern")
    return frame_obj


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_interior(layout: dict[str, Any], groups: dict[str, bpy.types.Object], assets_dir: str) -> dict[str, Any]:
    """Assemble cohesive Dark Nordic Luxury interior furnishings and all 7 interactive
    interior/deck hero props into the canonical structural groups.
    """
    required_groups = (
        "Cabin_Static",
        "Roof_Detachable",
        "Lights_Emissive",
        "Window_Glass",
        "Foliage_Crowns",
        "Tree_Trunks",
        "Snow_Overlay",
        "Col_Walkable",
    )
    for gname in required_groups:
        if gname not in groups:
            raise KeyError(f"Missing required structural group Empty: {gname}")

    static_grp = groups["Cabin_Static"]
    emissive_grp = groups["Lights_Emissive"]

    arch = layout["architecture"]
    ground_y = float(arch["groundFloorY"])       # 0.28
    loft_y = float(arch["loftFloorY"])           # 3.28
    deck_y = float(arch["floors"]["deckFront"]["topY"])  # 0.24

    pal = build_material_palette()
    furniture: list[str] = []
    emissives: list[str] = []
    props_created: dict[str, str] = {}

    # =======================================================================
    # 1. LIVING & HEARTH (floor Y = 0.28m)
    # =======================================================================

    # Woven cream wool area rug (Furn_Living_Rug: X[-3.3..-1.2], Z[-1.3..0.55], H=0.015)
    rug_h = 0.015
    rug_top_y = ground_y + rug_h  # 0.295
    obj = import_cc0_asset(
        assets_dir, "kenney/rugRectangle.glb", "Living_Area_Rug", static_grp, pal,
        target_dims_blender=(2.10, 1.85, rug_h),
        location_three=(-2.25, ground_y, -0.375),
        material_overrides={"carpet": pal["rug_cream"], "carpetdarker": pal["rug_border"]},
    )
    furniture.append(obj.name)

    # L-shaped charcoal bouclé sectional sofa (Furn_Living_Sofa_Main + Chaise)
    # Footprint X[-3.35..-1.05], Z[-1.40..0.00], Y[0.28..1.04]; sits flush on rug top
    obj = import_cc0_asset(
        assets_dir, "quaternius/Couch_L.glb", "Living_Sectional_Sofa", static_grp, pal,
        target_dims_blender=(2.26, 1.38, 0.745),
        location_three=(-2.20, rug_top_y, -0.70),
        rot_z=0.0,
        material_overrides={
            "couch_beige": pal["boucle_charcoal"],
            "couch_beigedark": pal["boucle_obsidian"],
        },
        smooth=True,
    )
    furniture.append(obj.name)

    # 3 soft tapered pinched-seam Nordic accent cushions + draped folded knit chaise throw
    obj = _build_throw_pillows(static_grp, pal)
    furniture.append(obj.name)

    obj = _build_sofa_chaise_throw(static_grp, pal)
    furniture.append(obj.name)

    # Warm oiled walnut coffee table (Furn_Living_CoffeeTable: X[-2.85..-2.15], Z[-0.55..0.15], top 0.68)
    coffee_top_y = 0.68
    obj = import_cc0_asset(
        assets_dir, "kenney/tableCoffee.glb", "Living_Coffee_Table", static_grp, pal,
        target_dims_blender=(0.70, 0.66, coffee_top_y - rug_top_y),
        location_three=(-2.50, rug_top_y, -0.20),
        material_overrides={"wood": pal["walnut"]},
    )
    furniture.append(obj.name)

    # Coffee table art monographs, matte ceramic mug & stone bowl
    obj = _build_coffee_table_styling(coffee_top_y, static_grp, pal)
    furniture.append(obj.name)

    # Walnut media/vinyl credenza (Furn_Living_VinylConsole: X[-3.65..-2.45], Z[-2.92..-2.42], top 1.06)
    console_top_y = 1.06
    obj = import_cc0_asset(
        assets_dir, "kenney/sideTableDrawers.glb", "Living_Vinyl_Console", static_grp, pal,
        target_dims_blender=(1.20, 0.50, console_top_y - ground_y),
        location_three=(-3.05, ground_y, -2.67),
        rot_z=0.0,
        material_overrides={
            "wood": pal["walnut"],
            "_defaultmat": pal["walnut_deep"],
            "metal": pal["brass"],
        },
    )
    furniture.append(obj.name)

    # Flanking hi-fi floor-standing studio speakers beside vinyl console (clear of portal & windows)
    for spk_name, sx in (("Living_Speaker_West", -3.86), ("Living_Speaker_East", -2.24)):
        obj = import_cc0_asset(
            assets_dir, "kenney/speaker.glb", spk_name, static_grp, pal,
            target_dims_blender=(0.22, 0.24, 0.88),
            location_three=(sx, ground_y, -2.72),
            rot_z=0.0,
            material_overrides={"wood": pal["walnut_deep"], "metalmedium": pal["steel_black"]},
        )
        furniture.append(obj.name)

    # HERO PROP #1: Prop_Vinyl_Player (with spinning Prop_Vinyl_Platter)
    p_vinyl = _build_prop_vinyl_player(layout, groups, pal, emissives)
    props_created["Prop_Vinyl_Player"] = p_vinyl.name

    # Sculptural floor lamp (Light_Floor1.glb + split warm HDR Emissive_Floor_Lamp_Bulb)
    obj = import_cc0_asset(
        assets_dir, "quaternius/Light_Floor1.glb", "Living_Floor_Lamp", static_grp, pal,
        uniform_height=1.62,
        location_three=(-3.72, ground_y, -1.24),
        material_overrides={
            "grey": pal["ceramic_dark"],
            "lightmetal": pal["steel_black"],
        },
        smooth=True,
        split_material_to_emissive=("light", "Emissive_Floor_Lamp_Bulb", emissive_grp, pal["emissive_warm"]),
    )
    furniture.append(obj.name)
    emissives.append("Emissive_Floor_Lamp_Bulb")

    # Tall potted fiddle-leaf houseplant (North wall east of right speaker, clear of study portal)
    obj = import_cc0_asset(
        assets_dir, "quaternius/Houseplant_1.glb", "Living_Houseplant_Tall", static_grp, pal,
        target_dims_blender=(0.62, 0.60, 1.04),
        location_three=(-1.55, ground_y, -2.56),
        rot_z=math.radians(24),
        material_overrides={"black": pal["ceramic_dark"], "brown": pal["soil"], "plant_green": pal["botanical"]},
        smooth=True,
    )
    furniture.append(obj.name)

    # Secondary broad-leaf corner houseplant (SW glass corner, south of hearth, west of front door)
    obj = import_cc0_asset(
        assets_dir, "quaternius/Houseplant_5.glb", "Living_Houseplant_Corner", static_grp, pal,
        target_dims_blender=(0.42, 0.42, 0.52),
        location_three=(-3.82, ground_y, 1.50),
        rot_z=math.radians(8.0),
        material_overrides={"black": pal["ceramic_dark"], "brown": pal["soil"], "plant_green": pal["botanical"]},
        smooth=True,
    )
    furniture.append(obj.name)

    # =======================================================================
    # 2. STUDY & WORKBENCH (floor Y = 0.28m)
    # =======================================================================

    # Wide oiled-walnut developer desk (Furn_Study_Desk: X[3.26..4.10], Z[-2.40..-0.40], top 1.03)
    # Desk front/drawer faces -X (rot_z = -pi/2), so pre-rot X=length(2.00), Y=depth(0.84)
    desk_top_y = 1.03
    obj = import_cc0_asset(
        assets_dir, "kenney/desk.glb", "Study_Walnut_Desk", static_grp, pal,
        target_dims_blender=(2.00, 0.84, desk_top_y - ground_y),
        location_three=(3.68, ground_y, -1.40),
        rot_z=-math.pi * 0.5,
        material_overrides={"wood": pal["walnut"], "metal": pal["brass"]},
    )
    furniture.append(obj.name)

    # Ergonomic swivel desk chair (Furn_Study_Chair: X[2.56..3.12], Z[-1.72..-1.08])
    # Chair faces +X toward desk (rot_z = +pi/2) with subtle editorial twist
    obj = import_cc0_asset(
        assets_dir, "kenney/chairDesk.glb", "Study_Desk_Chair", static_grp, pal,
        target_dims_blender=(0.56, 0.58, 0.92),
        location_three=(2.84, ground_y, -1.40),
        rot_z=math.pi * 0.5 + math.radians(8.0),
        material_overrides={"carpet": pal["boucle_charcoal"], "metalmedium": pal["steel_black"]},
        smooth=True,
    )
    furniture.append(obj.name)

    # Tall walnut study bookshelf (Furn_Study_Bookshelf: X[1.70..3.10], Z[-2.94..-2.56], H=2.20)
    shelf_h = 2.20
    obj = import_cc0_asset(
        assets_dir, "quaternius/Bookshelf.glb", "Study_Bookshelf", static_grp, pal,
        target_dims_blender=(1.40, 0.38, shelf_h),
        location_three=(2.40, ground_y, -2.75),
        rot_z=0.0,
        material_overrides={"white": pal["walnut_deep"]},
    )
    furniture.append(obj.name)

    # CC0 book stack accent + curated bookshelf rows flush on measured shelves
    obj = import_cc0_asset(
        assets_dir, "kenney/books.glb", "Study_Bookshelf_Stack_Top", static_grp, pal,
        target_dims_blender=(0.24, 0.16, 0.17),
        location_three=(2.75, ground_y + 0.8568 * shelf_h, -2.74),
        rot_z=math.radians(6.0),
        material_overrides={
            "carpetdarker": pal["book_charcoal"],
            "carpetwhite": pal["book_cream"],
            "plant": pal["book_slate"],
            "metal": pal["brass"],
        },
    )
    furniture.append(obj.name)

    obj = _build_bookshelf_curated_rows(1.70, 3.10, -2.75, ground_y, shelf_h, static_grp, pal)
    furniture.append(obj.name)

    # Desk pad, mug & minimalist wall print
    obj = _build_study_desk_accents(desk_top_y, static_grp, pal)
    furniture.append(obj.name)

    # Minimalist keyboard & mouse resting flush on leather desk pad (Y = desk_top_y + 0.005)
    pad_top_y = desk_top_y + 0.005
    obj = import_cc0_asset(
        assets_dir, "kenney/computerKeyboard.glb", "Study_Keyboard", static_grp, pal,
        target_dims_blender=(0.36, 0.14, 0.024),
        location_three=(3.50, pad_top_y, -1.40),
        rot_z=-math.pi * 0.5,
        material_overrides={"metaldark": pal["steel_black"], "metalmedium": pal["aluminum_anodized"]},
    )
    furniture.append(obj.name)

    obj = import_cc0_asset(
        assets_dir, "kenney/computerMouse.glb", "Study_Mouse", static_grp, pal,
        target_dims_blender=(0.065, 0.108, 0.032),
        location_three=(3.50, pad_top_y, -1.06),
        rot_z=-math.pi * 0.5,
        material_overrides={"metaldark": pal["steel_black"]},
        smooth=True,
    )
    furniture.append(obj.name)

    # Tall minimalist corner plant in Study SE corner (clear of desk & Wellness portal)
    obj = import_cc0_asset(
        assets_dir, "kenney/pottedPlant.glb", "Study_Corner_Plant", static_grp, pal,
        uniform_height=0.92,
        location_three=(3.84, ground_y, -0.02),
        material_overrides={"wood": pal["ceramic_dark"], "wooddark": pal["soil"], "plant": pal["botanical"]},
        smooth=True,
    )
    furniture.append(obj.name)

    # HERO PROP #2: Prop_Study_PC (dual monitors + Emissive_PC_Screen_L & Emissive_PC_Screen_R)
    p_pc = _build_prop_study_pc(layout, groups, pal, emissives)
    props_created["Prop_Study_PC"] = p_pc.name

    # HERO PROP #3: Prop_Desk_Lamp (articulated architect lamp + Emissive_Desk_Lamp)
    p_dlamp = _build_prop_desk_lamp(layout, groups, pal, emissives)
    props_created["Prop_Desk_Lamp"] = p_dlamp.name

    # =======================================================================
    # 3. LOFT BEDROOM & UPPER WALK-OUT ROOF TERRACE (floor Y = 3.28m)
    # =======================================================================

    # Soft round oatmeal wool carpet under the bed (nudge inner disc +2mm to prevent coplanar z-fighting)
    loft_rug_h = 0.018
    loft_rug_top_y = loft_y + loft_rug_h  # 3.298
    obj = import_cc0_asset(
        assets_dir, "quaternius/Carpet_Round.glb", "Loft_Round_Carpet", static_grp, pal,
        target_dims_blender=(2.20, 2.20, loft_rug_h),
        location_three=(2.40, loft_y, -1.65),
        material_overrides={"lightorange": pal["rug_cream"], "darkred": pal["rug_border"]},
        smooth=True,
    )
    # Elevate inner cream wool disc vertices slightly above outer border so Cycles/WebGL never z-fight
    cream_idx = {i for i, s in enumerate(obj.material_slots) if s.material == pal["rug_cream"]}
    if cream_idx:
        raised = set()
        for poly in obj.data.polygons:
            if poly.material_index in cream_idx:
                for vi in poly.vertices:
                    raised.add(vi)
        for vi in raised:
            v = obj.data.vertices[vi]
            if v.co.z > loft_rug_h * 0.5:
                v.co.z += 0.0025
        obj.data.update()
    loft_rug_top_y = loft_y + loft_rug_h + 0.0025
    furniture.append(obj.name)

    # Low Nordic king platform bed (Furn_Loft_Bed: X[1.55..3.25], Z[-2.92..-0.88], Y[3.28..3.84])
    obj = import_cc0_asset(
        assets_dir, "quaternius/Bed_King.glb", "Loft_King_Bed", static_grp, pal,
        target_dims_blender=(1.70, 2.04, 0.56),
        location_three=(2.40, loft_rug_top_y, -1.90),
        rot_z=0.0,
        material_overrides={
            "wood": pal["walnut"],
            "red": pal["boucle_charcoal"],
            "darkred": pal["throw_camel"],
            "grey": pal["linen_ivory"],
            "white": pal["linen_oatmeal"],
        },
        smooth=True,
    )
    furniture.append(obj.name)

    # Walnut nightstands (West: X[1.06..1.48], East: X[3.44..3.94], Z[-2.94..-2.56], top 3.78)
    ns_top_y = 3.78
    obj = import_cc0_asset(
        assets_dir, "quaternius/NightStand_1.glb", "Loft_Nightstand_West", static_grp, pal,
        target_dims_blender=(0.42, 0.38, ns_top_y - loft_y),
        location_three=(1.27, loft_y, -2.75),
        rot_z=0.0,
        material_overrides={"wood": pal["walnut"], "metal": pal["brass"]},
    )
    furniture.append(obj.name)

    obj = import_cc0_asset(
        assets_dir, "quaternius/NightStand_1.glb", "Loft_Nightstand_East", static_grp, pal,
        target_dims_blender=(0.50, 0.38, ns_top_y - loft_y),
        location_three=(3.69, loft_y, -2.75),
        rot_z=0.0,
        material_overrides={"wood": pal["walnut"], "metal": pal["brass"]},
    )
    furniture.append(obj.name)

    # HERO PROP #4: Prop_Bedside_Lamp (East Nightstand, Emissive_Bedside_Globe)
    p_blamp = _build_prop_bedside_lamp(layout, groups, pal, emissives)
    props_created["Prop_Bedside_Lamp"] = p_blamp.name

    # HERO PROP #5: Prop_Pill_Box (West Nightstand, Prop_Pill_Box_Lid + Emissive_Pill_LED)
    p_pill = _build_prop_pill_box(layout, groups, pal, emissives)
    props_created["Prop_Pill_Box"] = p_pill.name

    # Loft West overlook ledge console + laptop & art books
    ledge_obj, ledge_top_y = _build_loft_ledge_console(static_grp, pal)
    furniture.append(ledge_obj.name)

    obj = import_cc0_asset(
        assets_dir, "kenney/laptop.glb", "Loft_Console_Laptop", static_grp, pal,
        target_dims_blender=(0.30, 0.22, 0.19),
        location_three=(-0.96, ledge_top_y, -0.78),
        rot_z=math.pi * 0.5 + math.radians(-12.0),
        material_overrides={
            "metal": pal["aluminum_anodized"],
            "metaldark": pal["steel_black"],
            "metalmedium": pal["steel_brushed"],
        },
    )
    furniture.append(obj.name)

    obj = import_cc0_asset(
        assets_dir, "kenney/books.glb", "Loft_Console_Books", static_grp, pal,
        target_dims_blender=(0.24, 0.16, 0.16),
        location_three=(-0.96, ledge_top_y, -1.24),
        rot_z=math.pi * 0.5,
        material_overrides={
            "carpetdarker": pal["book_charcoal"],
            "carpetwhite": pal["book_cream"],
            "plant": pal["book_terracotta"],
            "metal": pal["brass"],
        },
    )
    furniture.append(obj.name)

    # Upper Walk-Out Roof Terrace: modern outdoor lounge chair (Furn_Terrace_LoungeChair) + side table
    obj = import_cc0_asset(
        assets_dir, "kenney/loungeChair.glb", "Terrace_Lounge_Chair", static_grp, pal,
        target_dims_blender=(0.74, 0.72, 0.76),
        location_three=(-3.20, loft_y, -2.00),
        rot_z=math.radians(16.0),  # Angled gracefully toward South-East view
        material_overrides={"wood": pal["teak_charred"], "carpet": pal["linen_oatmeal"]},
        smooth=True,
    )
    furniture.append(obj.name)

    obj = _build_terrace_side_table(static_grp, pal)
    furniture.append(obj.name)

    # =======================================================================
    # 4. WELLNESS & GEAR CORNER (floor Y = 0.28m)
    # =======================================================================

    mat_obj, mirror_obj, stand_obj, mat_top_y, stand_top_y = _build_wellness_mat_mirror_and_stand(static_grp, pal)
    furniture.extend([mat_obj.name, mirror_obj.name, stand_obj.name])

    # Low cushioned workout bench (Furn_Wellness_Bench: X[2.85..3.78], Z[1.32..1.66], top 0.72)
    # Sits flush atop rubber training mat (Y = mat_top_y = 0.295m)
    obj = import_cc0_asset(
        assets_dir, "kenney/benchCushionLow.glb", "Wellness_Workout_Bench", static_grp, pal,
        target_dims_blender=(0.93, 0.34, 0.72 - mat_top_y),
        location_three=(3.315, mat_top_y, 1.49),
        rot_z=0.0,
        material_overrides={
            "wood": pal["walnut"],
            "_defaultmat": pal["walnut_deep"],
            "carpet": pal["boucle_charcoal"],
        },
    )
    furniture.append(obj.name)

    # Indoor potted plant sitting flush on NE steel plant stand
    obj = import_cc0_asset(
        assets_dir, "kenney/plantSmall2.glb", "Wellness_Potted_Plant", static_grp, pal,
        uniform_height=0.38,
        location_three=(3.88, stand_top_y, 0.78),
        material_overrides={"wood": pal["ceramic_dark"], "plant": pal["botanical"]},
        smooth=True,
    )
    furniture.append(obj.name)

    # HERO PROP #6: Prop_Dumbbells (blackened-steel rack + 3 pairs hex/knurled dumbbells + kettlebell)
    p_db = _build_prop_dumbbells(layout, groups, pal)
    props_created["Prop_Dumbbells"] = p_db.name

    # =======================================================================
    # 5. DECK & GARDEN FURNITURE (deck top Y = 0.24m)
    # =======================================================================

    # Low round honed dark basalt terrace table (SE deck lounge, clear of sliding door & front steps)
    deck_tbl_x, deck_tbl_z = 4.25, 3.55
    deck_tbl_h = 0.45
    obj = import_cc0_asset(
        assets_dir, "quaternius/Table_RoundSmall.glb", "Deck_Round_Stone_Table", static_grp, pal,
        target_dims_blender=(0.72, 0.72, deck_tbl_h),
        location_three=(deck_tbl_x, deck_y, deck_tbl_z),
        material_overrides={"wood": pal["stone_basalt"]},
        smooth=True,
    )
    furniture.append(obj.name)

    # Architectural lantern with warm candle glow on Deck table
    obj = _build_deck_table_lantern(deck_tbl_x, deck_y + deck_tbl_h, deck_tbl_z, groups, pal, emissives)
    furniture.append(obj.name)

    # Two angled modern outdoor lounge chairs framing the round stone table
    chair_specs = [
        ("Deck_Lounge_Chair_West", 3.36, 3.82),
        ("Deck_Lounge_Chair_East", 5.10, 3.20),
    ]
    for cname, cx, cz in chair_specs:
        ang = rot_z_for_three_dir(deck_tbl_x - cx, deck_tbl_z - cz)
        obj = import_cc0_asset(
            assets_dir, "kenney/chairModernFrameCushion.glb", cname, static_grp, pal,
            target_dims_blender=(0.56, 0.56, 0.78),
            location_three=(cx, deck_y, cz),
            rot_z=ang,
            material_overrides={
                "metal": pal["steel_black"],
                "carpetblue": pal["linen_oatmeal"],
            },
            smooth=True,
        )
        furniture.append(obj.name)

    # HERO PROP #7: Prop_Weather_Station (SW deck corner, Emissive_Weather_Ring + Prop_Weather_Anemometer)
    p_wx = _build_prop_weather_station(layout, groups, pal, emissives)
    props_created["Prop_Weather_Station"] = p_wx.name

    bpy.context.view_layer.update()

    # Compute telemetry stats across all objects we added
    all_created: list[bpy.types.Object] = []
    for o in bpy.context.scene.objects:
        if o.parent in (static_grp, emissive_grp) or (o.parent and o.parent.name in props_created):
            all_created.append(o)
    tri_count = 0
    for o in all_created:
        if o.type == "MESH":
            tri_count += sum(max(0, len(p.vertices) - 2) for p in o.data.polygons)

    return {
        "props": props_created,
        "furniture": furniture,
        "emissives": emissives,
        "materials": sorted(m.name for m in pal.values()),
        "object_count": len(all_created),
        "triangle_count": tri_count,
    }


# ---------------------------------------------------------------------------
# Self-Test / Smoke Verification Harness
# ---------------------------------------------------------------------------


def _world_aabb_three(obj: bpy.types.Object) -> tuple[list[float], list[float]] | None:
    """Compute world-space AABB in Three.js coordinates for a mesh or Empty hierarchy."""
    meshes: list[bpy.types.Object] = []
    if obj.type == "MESH":
        meshes.append(obj)
    for child in obj.children_recursive:
        if child.type == "MESH":
            meshes.append(child)
    if not meshes:
        return None
    mins = [1e9, 1e9, 1e9]
    maxs = [-1e9, -1e9, -1e9]
    for m in meshes:
        mw = m.matrix_world
        for corner in m.bound_box:
            bw = mw @ Vector(corner)
            tx, ty, tz = blender_to_three(bw)
            mins[0] = min(mins[0], tx)
            mins[1] = min(mins[1], ty)
            mins[2] = min(mins[2], tz)
            maxs[0] = max(maxs[0], tx)
            maxs[1] = max(maxs[1], ty)
            maxs[2] = max(maxs[2], tz)
    return mins, maxs


def _box_overlap(a_min: list[float], a_max: list[float], b_min: list[float], b_max: list[float], eps: float = 0.005) -> bool:
    return (
        a_min[0] + eps < b_max[0]
        and a_max[0] - eps > b_min[0]
        and a_min[1] + eps < b_max[1]
        and a_max[1] - eps > b_min[1]
        and a_min[2] + eps < b_max[2]
        and a_max[2] - eps > b_min[2]
    )


def _run_self_test() -> None:
    script_dir = Path(__file__).resolve().parent
    layout_path = script_dir / "cabin_layout.json"
    assets_dir = script_dir / "assets_cc0"
    with open(layout_path, "r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    group_names = list(layout["structuralGroups"].keys())
    groups: dict[str, bpy.types.Object] = {}
    for gname in group_names:
        emp = bpy.data.objects.new(gname, None)
        emp.location = Vector((0.0, 0.0, 0.0))
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    result = build_interior(layout, groups, str(assets_dir))
    bpy.context.view_layer.update()

    # 1. Verify all 7 required interior/deck Prop_* objects exist at exact pivots
    expected_props = [
        "Prop_Vinyl_Player",
        "Prop_Study_PC",
        "Prop_Desk_Lamp",
        "Prop_Bedside_Lamp",
        "Prop_Pill_Box",
        "Prop_Dumbbells",
        "Prop_Weather_Station",
    ]
    errors: list[str] = []
    for pname in expected_props:
        obj = bpy.data.objects.get(pname)
        if obj is None:
            errors.append(f"Missing required prop object: {pname}")
            continue
        expected_piv = _get_prop_pivot(layout, pname, (0.0, 0.0, 0.0))
        actual_three = blender_to_three(obj.matrix_world.translation)
        dist = math.sqrt(sum((a - b) ** 2 for a, b in zip(actual_three, expected_piv)))
        if dist > 1e-3:
            errors.append(f"{pname} pivot mismatch: expected={expected_piv}, actual={actual_three} (err={dist:.4f}m)")

    # 2. Verify required child & emissive node names
    required_nodes = [
        "Prop_Vinyl_Platter",
        "Emissive_Vinyl_LED",
        "Emissive_PC_Screen_L",
        "Emissive_PC_Screen_R",
        "Emissive_Desk_Lamp",
        "Emissive_Bedside_Globe",
        "Prop_Pill_Box_Lid",
        "Emissive_Pill_LED",
        "Prop_Weather_Anemometer",
        "Emissive_Weather_Ring",
        "Emissive_Floor_Lamp_Bulb",
    ]
    for nname in required_nodes:
        if bpy.data.objects.get(nname) is None:
            errors.append(f"Missing required child/emissive node: {nname}")

    # 3. Verify zero wall clipping (testing against solid wall segments minus openings)
    solid_wall_boxes: list[tuple[str, list[float], list[float]]] = []
    for wall in layout["architecture"]["walls"]:
        wb_min = list(wall["box"]["min"])
        wb_max = list(wall["box"]["max"])
        openings = wall.get("openings", [])
        # Test only solid portions: if an object overlaps a wall box, verify it isn't in an opening
        solid_wall_boxes.append((wall["id"], wb_min, wb_max))
    # Also add chimney hearth & firebox
    chim = layout["architecture"]["chimney"]
    solid_wall_boxes.append(("Chimney_Hearth", chim["hearthBaseBox"]["min"], chim["hearthBaseBox"]["max"]))
    solid_wall_boxes.append(("Chimney_Firebox", chim["fireboxBox"]["min"], chim["fireboxBox"]["max"]))

    # Check every top-level interior object (furniture + props) for wall/chimney/stair clipping & NaNs
    checked_objs: list[bpy.types.Object] = []
    for o in bpy.context.scene.objects:
        if o.type == "MESH":
            if len(o.data.uv_layers) == 0:
                errors.append(f"Mesh missing UVMap: {o.name}")
            for v in o.data.vertices:
                if any(math.isnan(c) or math.isinf(c) for c in v.co):
                    errors.append(f"Mesh has NaN/Inf vertex: {o.name}")
                    break
        if o.parent in (groups["Cabin_Static"], groups["Lights_Emissive"]):
            checked_objs.append(o)

    # Check wall clipping
    for obj in checked_objs:
        bb = _world_aabb_three(obj)
        if bb is None:
            continue
        omin, omax = bb
        for wid, wmin, wmax in solid_wall_boxes:
            if _box_overlap(omin, omax, wmin, wmax, eps=0.008):
                errors.append(f"Wall/Chimney clip: {obj.name} ({[round(x,2) for x in omin]}..{[round(x,2) for x in omax]}) clips {wid} ({wmin}..{wmax})")

        # Check stair tread overlap
        for tread in layout["architecture"]["stairs"]["treads"]:
            if _box_overlap(omin, omax, tread["min"], tread["max"], eps=0.005):
                errors.append(f"Stair clip: {obj.name} overlaps stair tread #{tread['index']}")

    # 4. Verify walk corridors & doorway clearances (playerRadius = 0.34m)
    walk_corridors = [
        ("Door_Front_Entry_Approach", [-3.25, 0.35, 1.05], [-2.29, 2.20, 4.65]),
        ("Portal_Living_Study_Corridor", [0.15, 0.35, -2.75], [1.15, 2.20, -1.75]),
        ("Portal_Study_Wellness_Corridor", [1.15, 0.35, -0.10], [2.15, 2.20, 0.90]),
        ("Door_Patio_Sliding_Corridor", [1.15, 0.35, 1.40], [2.15, 2.20, 4.65]),
        ("Portal_Loft_Terrace_Corridor", [-1.90, 3.35, -2.75], [-0.40, 5.10, -1.75]),
    ]
    for cname, cmin, cmax in walk_corridors:
        for obj in checked_objs:
            bb = _world_aabb_three(obj)
            if bb is None:
                continue
            omin, omax = bb
            if _box_overlap(omin, omax, cmin, cmax, eps=0.01):
                errors.append(f"Walk corridor blocked: {obj.name} blocks {cname}")

    # 5. Verify zero floating objects on primary floor-standing items & table-mounted props
    expected_bottoms = {
        "Living_Area_Rug": 0.28,
        "Living_Sectional_Sofa": 0.295,
        "Living_Coffee_Table": 0.295,
        "Living_Vinyl_Console": 0.28,
        "Living_Speaker_West": 0.28,
        "Living_Speaker_East": 0.28,
        "Living_Floor_Lamp": 0.28,
        "Living_Houseplant_Tall": 0.28,
        "Living_Houseplant_Corner": 0.28,
        "Prop_Vinyl_Player": 1.06,
        "Study_Walnut_Desk": 0.28,
        "Study_Desk_Chair": 0.28,
        "Study_Bookshelf": 0.28,
        "Study_Keyboard": 1.035,
        "Study_Mouse": 1.035,
        "Study_Corner_Plant": 0.28,
        "Prop_Study_PC": 1.03,
        "Prop_Desk_Lamp": 1.03,
        "Loft_Round_Carpet": 3.28,
        "Loft_King_Bed": 3.3005,
        "Loft_Nightstand_West": 3.28,
        "Loft_Nightstand_East": 3.28,
        "Prop_Bedside_Lamp": 3.78,
        "Prop_Pill_Box": 3.78,
        "Loft_Ledge_Console": 3.28,
        "Terrace_Lounge_Chair": 3.28,
        "Terrace_Side_Table": 3.28,
        "Wellness_Training_Mat": 0.28,
        "Wellness_Workout_Bench": 0.295,
        "Wellness_Plant_Stand": 0.28,
        "Wellness_Potted_Plant": 0.56,
        "Prop_Dumbbells": 0.28,
        "Deck_Round_Stone_Table": 0.24,
        "Deck_Table_Lantern": 0.69,
        "Deck_Lounge_Chair_West": 0.24,
        "Deck_Lounge_Chair_East": 0.24,
        "Prop_Weather_Station": 0.24,
    }
    for oname, exp_y in expected_bottoms.items():
        obj = bpy.data.objects.get(oname)
        if obj is None:
            errors.append(f"Expected object missing: {oname}")
            continue
        bb = _world_aabb_three(obj)
        if bb is None:
            errors.append(f"Expected object has empty geometry: {oname}")
            continue
        min_y = bb[0][1]
        if abs(min_y - exp_y) > 0.005:
            errors.append(f"Surface snap error on {oname}: min_y={min_y:.4f}m vs expected={exp_y:.4f}m")

    # 6. Verify footprint alignment for major furniture pieces
    fp_map = {
        "Furn_Living_Rug": "Living_Area_Rug",
        "Furn_Living_CoffeeTable": "Living_Coffee_Table",
        "Furn_Living_VinylConsole": "Living_Vinyl_Console",
        "Furn_Study_Desk": "Study_Walnut_Desk",
        "Furn_Study_Chair": "Study_Desk_Chair",
        "Furn_Study_Bookshelf": "Study_Bookshelf",
        "Furn_Wellness_Mat": "Wellness_Training_Mat",
        "Furn_Wellness_Bench": "Wellness_Workout_Bench",
        "Furn_Wellness_DumbbellRack": "Prop_Dumbbells",
        "Furn_Loft_Bed": "Loft_King_Bed",
        "Furn_Loft_Nightstand_West": "Loft_Nightstand_West",
        "Furn_Loft_Nightstand_East": "Loft_Nightstand_East",
        "Furn_Loft_LedgeConsole": "Loft_Ledge_Console",
        "Furn_Terrace_LoungeChair": "Terrace_Lounge_Chair",
    }
    for fp in layout["architecture"]["furnitureFootprints"]:
        oname = fp_map.get(fp["id"])
        if not oname:
            continue
        obj = bpy.data.objects.get(oname)
        bb = _world_aabb_three(obj) if obj else None
        if bb is None:
            continue
        omin, omax = bb
        fmin, fmax = fp["min"], fp["max"]
        tol = 0.06  # allow tiny rotation corner overhang
        if (
            omin[0] < fmin[0] - tol
            or omax[0] > fmax[0] + tol
            or omin[2] < fmin[2] - tol
            or omax[2] > fmax[2] + tol
        ):
            errors.append(
                f"Footprint overflow: {oname} XZ=[{omin[0]:.2f}..{omax[0]:.2f}, {omin[2]:.2f}..{omax[2]:.2f}] "
                f"exceeds {fp['id']} XZ=[{fmin[0]:.2f}..{fmax[0]:.2f}, {fmin[2]:.2f}..{fmax[2]:.2f}]"
            )

    # 7. Verify non-overlapping pairs among floor-standing furniture (excluding rug/mat base layers)
    non_floor_objs = [
        o for o in checked_objs
        if o.name not in (
            "Living_Area_Rug",
            "Loft_Round_Carpet",
            "Wellness_Training_Mat",
            "Living_Sofa_Pillows",
            "Living_Sofa_Throw",
            "Living_CoffeeTable_Decor",
            "Study_Desk_And_Wall_Decor",
            "Study_Bookshelf_Decor",
            "Study_Bookshelf_Stack_Top",
            "Study_Keyboard",
            "Study_Mouse",
            "Loft_Console_Laptop",
            "Loft_Console_Books",
            "Deck_Table_Lantern",
            "Emissive_Deck_Lantern",
            "Emissive_Floor_Lamp_Bulb",
            "Prop_Vinyl_Player",
            "Prop_Study_PC",
            "Prop_Desk_Lamp",
            "Prop_Bedside_Lamp",
            "Prop_Pill_Box",
        )
    ]
    aabbs = [(o.name, _world_aabb_three(o)) for o in non_floor_objs]
    for i in range(len(aabbs)):
        n1, b1 = aabbs[i]
        if b1 is None:
            continue
        for j in range(i + 1, len(aabbs)):
            n2, b2 = aabbs[j]
            if b2 is None:
                continue
            # Special check for L-shaped sofa vs coffee table: check actual vertices instead of rectangular AABB
            if {n1, n2} == {"Living_Sectional_Sofa", "Living_Coffee_Table"}:
                sofa_obj = bpy.data.objects["Living_Sectional_Sofa"]
                ct_min, ct_max = b2 if n2 == "Living_Coffee_Table" else b1
                mw = sofa_obj.matrix_world
                hit = False
                for v in sofa_obj.data.vertices:
                    tx, ty, tz = blender_to_three(mw @ v.co)
                    if ct_min[0] + 0.01 < tx < ct_max[0] - 0.01 and ct_min[2] + 0.01 < tz < ct_max[2] - 0.01:
                        hit = True
                        break
                if hit:
                    errors.append("Geometry overlap: Living_Sectional_Sofa clips Living_Coffee_Table")
                continue
            if _box_overlap(b1[0], b1[1], b2[0], b2[1], eps=0.01):
                errors.append(f"Furniture overlap: {n1} overlaps {n2}")

    # 8. Smoke-test glTF export with export_yup=True to verify zero export exceptions
    tmp_glb = "/tmp/test_interior_smoke.glb"
    try:
        bpy.ops.export_scene.gltf(
            filepath=tmp_glb,
            export_format="GLB",
            export_yup=True,
            export_texcoords=True,
            export_normals=True,
            export_materials="EXPORT",
            export_lights=False,
            export_cameras=False,
            export_apply=False,
        )
        glb_size = os.path.getsize(tmp_glb)
    finally:
        if os.path.exists(tmp_glb):
            os.remove(tmp_glb)

    print("=== build_interior.py Self-Test Summary ===")
    print(f"Objects created:   {result['object_count']}")
    print(f"Triangles total:   {result['triangle_count']}")
    print(f"Materials count:   {len(result['materials'])}")
    print(f"Hero Props (7):    {sorted(result['props'].keys())}")
    print(f"Emissive Nodes:    {result['emissives']}")
    print(f"Smoke GLB size:    {glb_size / 1024.0:.1f} KB")

    if errors:
        print("ERRORS FOUND:")
        for e in errors:
            print(f"  - {e}")
        raise SystemExit(1)

    print("ALL CHECKS PASSED: 7/7 exact pivots, 0 floating objects, 0 wall/stair/furniture overlaps, clean GLB export!")


if __name__ == "__main__":
    _run_self_test()
