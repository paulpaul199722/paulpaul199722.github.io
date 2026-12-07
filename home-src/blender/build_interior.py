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
import sys
from pathlib import Path
from typing import Any

import bmesh
import bpy
import numpy as np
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
    if mat.node_tree is None:
        mat.use_nodes = True
    return mat.node_tree


def _set_bsdf_input(bsdf: bpy.types.Node, name: str, value: Any) -> None:
    inp = bsdf.inputs.get(name)
    if inp is not None:
        inp.default_value = value


# ---------------------------------------------------------------------------
# 512px 6-Bit Quantized Periodic Harmonic PBR Micro-Maps (WebP-Friendly Tex_*)
# ---------------------------------------------------------------------------


def _quantize_6bit(arr: np.ndarray) -> np.ndarray:
    """Quantize [0, 1] float array to 6-bit levels (64 steps) for ~3-12KB lossless WebP."""
    return np.round(np.clip(arr, 0.0, 1.0) * 63.0) / 63.0


def _height_to_normal_rgba_6bit(height: np.ndarray, strength: float = 1.6) -> np.ndarray:
    """Convert periodic [0, 1] 2D height field to 6-bit quantized tangent-space RGBA normal map."""
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 0.5 * strength
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 0.5 * strength
    nx = -dx
    ny = -dy
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    rgba = np.ones((height.shape[0], height.shape[1], 4), dtype=np.float32)
    rgba[:, :, 0] = _quantize_6bit(nx * inv_len * 0.5 + 0.5)
    rgba[:, :, 1] = _quantize_6bit(ny * inv_len * 0.5 + 0.5)
    rgba[:, :, 2] = _quantize_6bit(nz * inv_len * 0.5 + 0.5)
    return rgba


def _rough_to_rgba_6bit(rough: np.ndarray) -> np.ndarray:
    """Pack 6-bit quantized scalar roughness [0, 1] into Non-Color RGBA."""
    q = _quantize_6bit(rough).astype(np.float32)
    rgba = np.ones((rough.shape[0], rough.shape[1], 4), dtype=np.float32)
    rgba[:, :, 0] = q
    rgba[:, :, 1] = q
    rgba[:, :, 2] = q
    return rgba


def _pack_non_color_tex(name: str, rgba: np.ndarray) -> bpy.types.Image:
    """Create (or reuse) a packed Non-Color bpy.data.images datablock."""
    existing = bpy.data.images.get(name)
    if existing is not None:
        return existing
    h, w, _ = rgba.shape
    img = bpy.data.images.new(name=name, width=w, height=h, alpha=False)
    img.colorspace_settings.name = "Non-Color"
    img.pixels.foreach_set(np.ascontiguousarray(rgba, dtype=np.float32).ravel())
    img.pack()
    return img


def _build_interior_micro_textures(size: int = 512) -> dict[str, tuple[bpy.types.Image, bpy.types.Image]]:
    """Synthesize 4 sets of seamless 512px 6-bit quantized periodic harmonic Normal+Roughness maps.

    All maps use strictly periodic integer harmonics (zero per-pixel white noise) quantized to
    6-bit levels so Sharp lossless WebP in `optimize-glb.mjs` compresses each 512px map to a few KB.
    """
    yy = np.linspace(0.0, 2.0 * np.pi, size, endpoint=False, dtype=np.float32)[:, None]
    xx = np.linspace(0.0, 2.0 * np.pi, size, endpoint=False, dtype=np.float32)[None, :]

    # 1. Tex_BoucleFabric: 48x48 staggered yarn-loop bouclé weave (rough 0.82-0.95)
    # Use harmonics divisible by 4 (gcd(48, 4)=4 -> 4x4 128px repeating super-tiles in 512px)
    # so VP8L lossless WebP compresses cleanly to ~10-20 KB while remaining seamless & organic.
    warp_mod = 0.26 * np.sin(4.0 * yy + 0.7) + 0.14 * np.cos(8.0 * xx - 1.1)
    weft_mod = 0.26 * np.sin(4.0 * xx - 0.5) + 0.14 * np.cos(8.0 * yy + 0.9)
    loop_a = (0.5 + 0.5 * np.cos(48.0 * xx + warp_mod)) * (0.5 + 0.5 * np.sin(48.0 * yy))
    loop_b = (0.5 + 0.5 * np.cos(48.0 * yy + weft_mod)) * (0.5 + 0.5 * np.cos(48.0 * xx))
    slub = (
        0.50
        + 0.24 * np.sin(4.0 * xx + 4.0 * yy + 0.4)
        + 0.16 * np.cos(8.0 * yy - 4.0 * xx + 1.2)
        + 0.10 * np.sin(8.0 * xx + 8.0 * yy)
    )
    h_boucle = np.clip(0.56 * np.maximum(loop_a, loop_b) + 0.24 * 0.5 * (loop_a + loop_b) + 0.20 * slub, 0.0, 1.0)
    r_boucle = 0.82 + 0.13 * (1.0 - h_boucle)  # 0.82 (loop crown) .. 0.95 (crevice)
    boucle_norm = _pack_non_color_tex("Tex_BoucleFabric_Normal", _height_to_normal_rgba_6bit(h_boucle, strength=1.55))
    boucle_rough = _pack_non_color_tex("Tex_BoucleFabric_Rough", _rough_to_rgba_6bit(r_boucle))

    # 2. Tex_WoolRug: ribbed woven Nordic wool weft (rough 0.88-0.96)
    rib_drift = 0.16 * np.sin(4.0 * xx + 0.4) + 0.10 * np.cos(8.0 * xx - 0.9)
    weft_rib = 0.5 + 0.5 * np.cos(36.0 * yy + rib_drift)
    warp_tie = 0.5 + 0.5 * np.cos(16.0 * xx + 0.42 * np.sin(36.0 * yy))
    pile_var = 0.5 + 0.28 * np.sin(4.0 * xx + 4.0 * yy) + 0.22 * np.cos(8.0 * yy - 4.0 * xx + 1.5)
    h_rug = np.clip(0.62 * weft_rib + 0.22 * warp_tie + 0.16 * pile_var, 0.0, 1.0)
    r_rug = 0.88 + 0.08 * (1.0 - h_rug)  # 0.88 .. 0.96
    rug_norm = _pack_non_color_tex("Tex_WoolRug_Normal", _height_to_normal_rgba_6bit(h_rug, strength=1.75))
    rug_rough = _pack_non_color_tex("Tex_WoolRug_Rough", _rough_to_rgba_6bit(r_rug))

    # 3. Tex_WalnutInterior: fine oiled walnut wood fibers & elongated open pores (rough 0.34-0.50)
    cathedral = 0.32 * np.sin(4.0 * xx + 0.5) + 0.16 * np.cos(8.0 * xx - 0.8) + 0.08 * np.sin(4.0 * yy + 4.0 * xx)
    fiber_lo = 0.5 + 0.5 * np.sin(16.0 * yy + cathedral * 2.2)
    fiber_hi = 0.5 + 0.5 * np.sin(40.0 * yy + cathedral * 2.8 + 0.25 * np.sin(4.0 * xx))
    # Elongated longitudinal wood pores (band-limited periodic dashes along X)
    pore_carrier = (0.5 + 0.5 * np.cos(56.0 * yy + cathedral * 2.0)) ** 2
    pore_dash = (0.5 + 0.5 * np.cos(8.0 * xx + 2.2 * np.sin(12.0 * yy))) ** 3
    pores = pore_carrier * pore_dash
    h_walnut = np.clip(0.55 + 0.22 * fiber_lo + 0.13 * fiber_hi - 0.44 * pores, 0.0, 1.0)
    r_walnut = 0.34 + 0.16 * np.clip(0.35 * (1.0 - fiber_lo) + 0.65 * pores, 0.0, 1.0)
    walnut_norm = _pack_non_color_tex("Tex_WalnutInterior_Normal", _height_to_normal_rgba_6bit(h_walnut, strength=1.20))
    walnut_rough = _pack_non_color_tex("Tex_WalnutInterior_Rough", _rough_to_rgba_6bit(r_walnut))

    # 4. Tex_BrushedBrass: fine anisotropic hairline brushed-metal grain (rough 0.22-0.34)
    brush_drift = 0.08 * np.sin(4.0 * xx + 0.3) + 0.05 * np.cos(8.0 * xx - 0.6)
    streak = (
        0.50
        + 0.20 * np.sin(24.0 * yy + brush_drift)
        + 0.16 * np.sin(56.0 * yy + 4.0 * xx + 0.8)
        + 0.14 * np.cos(96.0 * yy - 4.0 * xx + 1.7)
    )
    h_brass = np.clip(streak, 0.0, 1.0)
    r_brass = 0.22 + 0.12 * (1.0 - h_brass)
    brass_norm = _pack_non_color_tex("Tex_BrushedBrass_Normal", _height_to_normal_rgba_6bit(h_brass, strength=0.68))
    brass_rough = _pack_non_color_tex("Tex_BrushedBrass_Rough", _rough_to_rgba_6bit(r_brass))

    return {
        "boucle": (boucle_norm, boucle_rough),
        "wool_rug": (rug_norm, rug_rough),
        "walnut": (walnut_norm, walnut_rough),
        "brushed_brass": (brass_norm, brass_rough),
    }


# ---------------------------------------------------------------------------
# Dark Nordic Luxury PBR Material Palette (Blender 5.x KHR_materials_*)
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
    sheen_roughness: float = 0.58,
    sheen_tint_hex: str | None = None,
    specular_ior: float | None = None,
    specular_tint_hex: str | None = None,
    normal_img: bpy.types.Image | None = None,
    normal_strength: float = 0.40,
    rough_img: bpy.types.Image | None = None,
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
    _set_bsdf_input(bsdf, "Metallic", metallic)
    _set_bsdf_input(bsdf, "Coat Weight", coat)
    _set_bsdf_input(bsdf, "Coat Roughness", coat_roughness)
    _set_bsdf_input(bsdf, "Sheen Weight", sheen)
    _set_bsdf_input(bsdf, "Sheen Roughness", sheen_roughness)
    if sheen_tint_hex is not None:
        _set_bsdf_input(bsdf, "Sheen Tint", hex_to_linear_rgba(sheen_tint_hex, 1.0))
    if specular_ior is not None:
        _set_bsdf_input(bsdf, "Specular IOR Level", specular_ior)
    if specular_tint_hex is not None:
        _set_bsdf_input(bsdf, "Specular Tint", hex_to_linear_rgba(specular_tint_hex, 1.0))
    _set_bsdf_input(bsdf, "Alpha", alpha)
    if alpha < 0.999 and hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"

    # Direct glTF-clean ImageTexture -> Principled BSDF wiring (no Math/ColorRamp nodes)
    if rough_img is not None:
        tex_r = nt.nodes.new("ShaderNodeTexImage")
        tex_r.image = rough_img
        tex_r.interpolation = "Linear"
        tex_r.location = (-460, -40)
        nt.links.new(tex_r.outputs["Color"], bsdf.inputs["Roughness"])
    else:
        _set_bsdf_input(bsdf, "Roughness", roughness)

    if normal_img is not None:
        tex_n = nt.nodes.new("ShaderNodeTexImage")
        tex_n.image = normal_img
        tex_n.interpolation = "Linear"
        tex_n.location = (-620, -320)
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.space = "TANGENT"
        nm.inputs["Strength"].default_value = normal_strength
        nm.location = (-300, -320)
        nt.links.new(tex_n.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])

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
    _set_bsdf_input(bsdf, "Coat Weight", 0.65)
    _set_bsdf_input(bsdf, "Coat Roughness", 0.12)
    return mat


def build_material_palette() -> dict[str, bpy.types.Material]:
    """Create the unified Dark Nordic Luxury PBR material library with 512px micro-maps
    and calibrated Blender 5.x KHR_materials_sheen / KHR_materials_clearcoat / KHR_materials_specular.
    """
    micro = _build_interior_micro_textures(size=512)
    boucle_n, boucle_r = micro["boucle"]
    rug_n, rug_r = micro["wool_rug"]
    walnut_n, walnut_r = micro["walnut"]
    brass_n, brass_r = micro["brushed_brass"]

    return {
        # Bouclé, linen & woven upholstery (Sheen Weight 0.75-0.85, Sheen Roughness 0.58)
        "boucle_charcoal": _make_pbr_material(
            "Mat_Int_Boucle_Charcoal",
            "#26282d",
            sheen=0.82,
            sheen_roughness=0.58,
            sheen_tint_hex="#6c6b69",
            specular_ior=0.26,
            normal_img=boucle_n,
            normal_strength=0.48,
            rough_img=boucle_r,
        ),
        "boucle_obsidian": _make_pbr_material(
            "Mat_Int_Boucle_Obsidian",
            "#1b1d22",
            sheen=0.78,
            sheen_roughness=0.58,
            sheen_tint_hex="#595b62",
            specular_ior=0.25,
            normal_img=boucle_n,
            normal_strength=0.45,
            rough_img=boucle_r,
        ),
        "linen_oatmeal": _make_pbr_material(
            "Mat_Int_Linen_Oatmeal",
            "#c2b9ac",
            sheen=0.80,
            sheen_roughness=0.58,
            sheen_tint_hex="#e0d8cc",
            specular_ior=0.28,
            normal_img=boucle_n,
            normal_strength=0.34,
            rough_img=boucle_r,
        ),
        "linen_ivory": _make_pbr_material(
            "Mat_Int_Linen_Ivory",
            "#d4ccc0",
            sheen=0.78,
            sheen_roughness=0.58,
            sheen_tint_hex="#ece6dc",
            specular_ior=0.28,
            normal_img=boucle_n,
            normal_strength=0.30,
            rough_img=boucle_r,
        ),
        "curtain_sheer": _make_pbr_material(
            "Mat_Int_Curtain_Sheer_Linen",
            "#dfd8cc",
            sheen=0.76,
            sheen_roughness=0.58,
            sheen_tint_hex="#f2ede4",
            specular_ior=0.25,
            normal_img=boucle_n,
            normal_strength=0.22,
            rough_img=boucle_r,
            alpha=0.58,
        ),
        "throw_camel": _make_pbr_material(
            "Mat_Int_Throw_Camel",
            "#7b5a3f",
            sheen=0.85,
            sheen_roughness=0.58,
            sheen_tint_hex="#b89574",
            specular_ior=0.26,
            normal_img=boucle_n,
            normal_strength=0.52,
            rough_img=boucle_r,
        ),
        "pillow_cognac": _make_pbr_material(
            "Mat_Int_Pillow_Cognac",
            "#8a5230",
            sheen=0.78,
            sheen_roughness=0.58,
            sheen_tint_hex="#bf8966",
            specular_ior=0.30,
            normal_img=boucle_n,
            normal_strength=0.40,
            rough_img=boucle_r,
        ),
        "pillow_moss": _make_pbr_material(
            "Mat_Int_Pillow_Moss",
            "#2b3b30",
            sheen=0.82,
            sheen_roughness=0.58,
            sheen_tint_hex="#687a6d",
            specular_ior=0.26,
            normal_img=boucle_n,
            normal_strength=0.44,
            rough_img=boucle_r,
        ),
        "towel_charcoal": _make_pbr_material(
            "Mat_Int_Towel_Charcoal",
            "#2d3138",
            sheen=0.84,
            sheen_roughness=0.58,
            sheen_tint_hex="#6d727a",
            specular_ior=0.24,
            normal_img=boucle_n,
            normal_strength=0.55,
            rough_img=boucle_r,
        ),
        "rug_cream": _make_pbr_material(
            "Mat_Int_Wool_Rug_Cream",
            "#c8bfb2",
            sheen=0.82,
            sheen_roughness=0.58,
            sheen_tint_hex="#e2dad0",
            specular_ior=0.24,
            normal_img=rug_n,
            normal_strength=0.60,
            rough_img=rug_r,
        ),
        "rug_border": _make_pbr_material(
            "Mat_Int_Wool_Rug_Border",
            "#45403a",
            sheen=0.76,
            sheen_roughness=0.58,
            sheen_tint_hex="#7d766d",
            specular_ior=0.24,
            normal_img=rug_n,
            normal_strength=0.56,
            rough_img=rug_r,
        ),
        # Oiled interior walnut, charred teak & Japanese Hinoki cedar
        "walnut": _make_pbr_material(
            "Mat_Int_Walnut_Oiled",
            "#5c3b23",
            coat=0.20,
            coat_roughness=0.28,
            specular_ior=0.48,
            normal_img=walnut_n,
            normal_strength=0.42,
            rough_img=walnut_r,
        ),
        "walnut_deep": _make_pbr_material(
            "Mat_Int_Walnut_Deep",
            "#432a19",
            coat=0.16,
            coat_roughness=0.30,
            specular_ior=0.46,
            normal_img=walnut_n,
            normal_strength=0.40,
            rough_img=walnut_r,
        ),
        "teak_charred": _make_pbr_material(
            "Mat_Int_Teak_Charred",
            "#35261c",
            specular_ior=0.42,
            normal_img=walnut_n,
            normal_strength=0.48,
            rough_img=walnut_r,
        ),
        "hinoki_cedar": _make_pbr_material(
            "Mat_Int_Hinoki_Cedar",
            "#bd8e5c",
            coat=0.22,
            coat_roughness=0.26,
            specular_ior=0.48,
            normal_img=walnut_n,
            normal_strength=0.38,
            rough_img=walnut_r,
        ),
        "hinoki_wet": _make_pbr_material(
            "Mat_Int_Hinoki_Cedar_Wet",
            "#91673c",
            coat=0.65,
            coat_roughness=0.12,
            specular_ior=0.54,
            normal_img=walnut_n,
            normal_strength=0.34,
            rough_img=walnut_r,
        ),
        # Brushed metals (anisotropic hairline Tex_BrushedBrass)
        "steel_black": _make_pbr_material(
            "Mat_Int_Steel_Blackened",
            "#1b1d22",
            metallic=0.86,
            specular_ior=0.54,
            normal_img=brass_n,
            normal_strength=0.18,
            rough_img=brass_r,
        ),
        "steel_brushed": _make_pbr_material(
            "Mat_Int_Steel_Brushed",
            "#a6acb4",
            metallic=0.92,
            specular_ior=0.62,
            normal_img=brass_n,
            normal_strength=0.30,
            rough_img=brass_r,
        ),
        "aluminum_anodized": _make_pbr_material(
            "Mat_Int_Aluminum_Anodized",
            "#363b44",
            metallic=0.84,
            specular_ior=0.54,
            normal_img=brass_n,
            normal_strength=0.22,
            rough_img=brass_r,
        ),
        "brass": _make_pbr_material(
            "Mat_Int_Brass_Brushed",
            "#c99b56",
            metallic=0.92,
            specular_ior=0.60,
            normal_img=brass_n,
            normal_strength=0.34,
            rough_img=brass_r,
        ),
        # Glazed ceramics, lacquer & vinyl (Coat Weight 0.65, Coat Roughness 0.12)
        "ceramic_dark": _make_pbr_material(
            "Mat_Int_Ceramic_Dark",
            "#1f2228",
            roughness=0.36,
            coat=0.65,
            coat_roughness=0.12,
            specular_ior=0.55,
            specular_tint_hex="#ffffff",
        ),
        "ceramic_stone": _make_pbr_material(
            "Mat_Int_Ceramic_Stone",
            "#b5ada0",
            roughness=0.46,
            coat=0.65,
            coat_roughness=0.12,
            specular_ior=0.52,
            specular_tint_hex="#fffaf2",
        ),
        "ceramic_matte_vase": _make_pbr_material(
            "Mat_Int_Ceramic_Matte_Stone",
            "#c6bdb1",
            roughness=0.74,
            specular_ior=0.38,
        ),
        "espresso_crema": _make_pbr_material(
            "Mat_Int_Espresso_Crema",
            "#3d1f0e",
            roughness=0.18,
            coat=0.65,
            coat_roughness=0.12,
            specular_ior=0.56,
        ),
        "glass_carafe": _make_pbr_material(
            "Mat_Int_Glass_Carafe",
            "#d9e4ea",
            roughness=0.06,
            coat=0.65,
            coat_roughness=0.08,
            specular_ior=0.72,
            alpha=0.28,
        ),
        "stone_basalt": _make_pbr_material(
            "Mat_Int_Stone_Basalt", "#23262d", roughness=0.50, specular_ior=0.45
        ),
        "rubber_mat": _make_pbr_material(
            "Mat_Int_Rubber_Mat", "#1c1e23", roughness=0.82, specular_ior=0.30
        ),
        "foam_slate": _make_pbr_material(
            "Mat_Int_Foam_Slate", "#3e4853", roughness=0.84, specular_ior=0.28
        ),
        "leather_dark": _make_pbr_material(
            "Mat_Int_Leather_Dark", "#211f21", roughness=0.48, coat=0.18, coat_roughness=0.30, specular_ior=0.46
        ),
        "vinyl_black": _make_pbr_material(
            "Mat_Int_Vinyl_Black",
            "#0d0e11",
            roughness=0.18,
            metallic=0.04,
            coat=0.65,
            coat_roughness=0.12,
            specular_ior=0.58,
            specular_tint_hex="#ffffff",
        ),
        "vinyl_label": _make_pbr_material(
            "Mat_Int_Vinyl_Label", "#b66832", roughness=0.52, specular_ior=0.40
        ),
        "botanical": _make_pbr_material(
            "Mat_Int_Botanical_Green", "#243e2a", roughness=0.54, sheen=0.18, sheen_roughness=0.62, specular_ior=0.42
        ),
        "soil": _make_pbr_material(
            "Mat_Int_Soil_Dark", "#241b13", roughness=0.95, specular_ior=0.20
        ),
        "mirror": _make_pbr_material(
            "Mat_Int_Mirror_Glass", "#dce3ec", roughness=0.03, metallic=0.96, coat=0.65, coat_roughness=0.06
        ),
        # v3 Ultra-Craft calibrated architectural materials (zero extra texture bloat)
        "mirror_reflective": _make_pbr_material(
            "Mat_Mirror_Reflective",
            "#c4ced8",
            roughness=0.05,
            metallic=0.94,
            coat=0.45,
            coat_roughness=0.04,
        ),
        "travertine": _make_pbr_material(
            "Mat_Int_Honed_Travertine",
            "#d6cec1",
            roughness=0.42,
            specular_ior=0.44,
        ),
        "saddle_leather": _make_pbr_material(
            "Mat_Int_Saddle_Leather",
            "#6b3f24",
            roughness=0.36,
            coat=0.25,
            coat_roughness=0.22,
            sheen=0.18,
            sheen_roughness=0.56,
            sheen_tint_hex="#a66e46",
            specular_ior=0.46,
        ),
        "terracotta_ribbed": _make_pbr_material(
            "Mat_Int_Terracotta_Ribbed",
            "#9e563b",
            roughness=0.78,
            specular_ior=0.34,
        ),
        "teak_outdoor": _make_pbr_material(
            "Mat_Int_Teak_Outdoor",
            "#7c5636",
            coat=0.14,
            coat_roughness=0.30,
            specular_ior=0.46,
            normal_img=walnut_n,
            normal_strength=0.42,
            rough_img=walnut_r,
        ),
        "chrome_steel": _make_pbr_material(
            "Mat_Int_Chrome_Steel",
            "#d8dde2",
            roughness=0.14,
            metallic=0.96,
            specular_ior=0.65,
        ),
        "porcelain_white": _make_pbr_material(
            "Mat_Int_Porcelain_White",
            "#e9e5de",
            roughness=0.16,
            coat=0.72,
            coat_roughness=0.08,
            specular_ior=0.56,
        ),
        "foliage_indoor": _make_pbr_material(
            "Mat_Int_Foliage_Indoor",
            "#29442b",
            roughness=0.34,
            coat=0.30,
            coat_roughness=0.22,
            specular_ior=0.46,
        ),
        "smoked_lid": _make_pbr_material(
            "Mat_Int_Smoked_Acrylic",
            "#181c24",
            roughness=0.14,
            metallic=0.10,
            coat=0.65,
            coat_roughness=0.12,
            specular_ior=0.60,
        ),
        "beeswax": _make_pbr_material(
            "Mat_Int_Beeswax_Candle", "#e0c896", roughness=0.58, coat=0.16, coat_roughness=0.32, specular_ior=0.42
        ),
        "clock_dial": _make_pbr_material(
            "Mat_Int_Clock_Dial", "#1d2026", roughness=0.60, specular_ior=0.36
        ),
        "clock_second": _make_pbr_material(
            "Mat_Int_Clock_Second_Hand",
            "#cf6632",
            roughness=0.32,
            metallic=0.30,
            coat=0.65,
            coat_roughness=0.12,
        ),
        "tub_water": _make_pbr_material(
            "Mat_Terrace_Tub_Water",
            "#102a30",
            roughness=0.06,
            coat=0.80,
            coat_roughness=0.04,
            specular_ior=0.72,
            alpha=0.70,
        ),
        "book_charcoal": _make_pbr_material("Mat_Int_Book_Charcoal", "#25282e", roughness=0.72),
        "book_cream": _make_pbr_material("Mat_Int_Book_Cream", "#cfc6b8", roughness=0.74),
        "book_pages": _make_pbr_material("Mat_Int_Book_Pages", "#e6dfd2", roughness=0.82),
        "book_terracotta": _make_pbr_material("Mat_Int_Book_Terracotta", "#7e452e", roughness=0.72),
        "book_slate": _make_pbr_material("Mat_Int_Book_Slate", "#33424e", roughness=0.72),
        "book_ochre": _make_pbr_material("Mat_Int_Book_Ochre", "#9c723b", roughness=0.72),
        "pill_mint": _make_pbr_material("Mat_Int_Pill_Mint", "#66c7b8", roughness=0.30, coat=0.65, coat_roughness=0.12),
        "pill_cream": _make_pbr_material("Mat_Int_Pill_Cream", "#dfd7c8", roughness=0.30, coat=0.65, coat_roughness=0.12),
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
        "emissive_espresso_led": _make_pbr_material(
            "Mat_Emissive_Espresso_LED",
            "#ffb652",
            roughness=0.20,
            emission_hex="#ff9e2c",
            emission_strength=6.0,
        ),
        "emissive_tub_amber": _make_pbr_material(
            "Mat_Emissive_Tub_LED",
            "#ffb25a",
            roughness=0.22,
            emission_hex="#ff9a32",
            emission_strength=6.2,
        ),
        "gallery_paper": _make_pbr_material(
            "Mat_Int_Gallery_Paper", "#ddd6ca", roughness=0.88, specular_ior=0.22
        ),
        "emissive_wellness_halo": _make_pbr_material(
            "Mat_Emissive_Wellness_Halo",
            "#fff0d8",
            roughness=0.25,
            emission_hex="#ffd29a",
            emission_strength=8.0,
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

    # Stationary gimbal mounting collar & parked arm rest clip on plinth (+X, +Y rear-right)
    gx, gy = 0.195, 0.095
    _bm_add_cylinder(bm, 0.026, 0.024, 0.008, center=(gx, gy, plinth_z1 + 0.004), segments=20, mat_idx=1)
    # Parked tonearm cradle clip resting at (gx, -0.045) directly under resting arm
    _bm_add_cylinder(bm, 0.004, 0.004, 0.017, center=(gx, -0.045, plinth_z1 + 0.0085), segments=10, mat_idx=1)
    _bm_add_box(bm, (0.012, 0.007, 0.006), center=(gx, -0.045, plinth_z1 + 0.017), bevel=0.001, mat_idx=3)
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

    # 2. Independently pivoted child tonearm: Prop_Vinyl_Tonearm
    # Origin sits strictly at gimbal pivot base (gx, gy, plinth_z1 + 0.008) in Prop_Vinyl_Player local space.
    # At rest (rotation.y = 0 in Three.js / rotation.z = 0 in Blender), the arm lies parallel to the
    # platter edge along -Y_bl (+Z_three), clear of the 0.152m platter (tip r=0.208m).
    # Rotating -22 deg (-0.384 rad) around Three.js +Y (Blender +Z) swings the cartridge stylus cleanly
    # onto the outer playable LP groove at r = 0.136m (LP radius 0.148m, label radius 0.050m).
    bm_arm = bmesh.new()
    arm_mats = [pal["steel_black"], pal["steel_brushed"], pal["brass"]]
    # Gimbal pivot pillar & cross-yoke
    _bm_add_cylinder(bm_arm, 0.011, 0.011, 0.026, center=(0.0, 0.0, 0.013), segments=18, mat_idx=1)
    _bm_add_box(bm_arm, (0.026, 0.018, 0.012), center=(0.0, 0.0, 0.023), bevel=0.002, mat_idx=0)
    # Brushed-brass counterweight drum behind gimbal (+Y_bl / -Z_three)
    _bm_add_cylinder(
        bm_arm, 0.0135, 0.0135, 0.024,
        center=(0.0, 0.042, 0.023),
        rot=(math.radians(90), 0.0, 0.0),
        segments=18, bevel=0.0015, mat_idx=2,
    )
    # Tonearm wand resting parallel to platter edge along -Y_bl with classic subtle S-tip offset
    arm_pts = [
        Vector((0.0, 0.040, 0.023)),
        Vector((0.0, 0.0, 0.023)),
        Vector((0.0, -0.095, 0.022)),
        Vector((-0.003, -0.155, 0.019)),
        Vector((-0.011, -0.188, 0.016)),
    ]
    for a, b in zip(arm_pts, arm_pts[1:]):
        _bm_add_tube(bm_arm, a, b, 0.0032, segments=10, mat_idx=1)
    # Cartridge headshell, stylus tip & brass finger lift
    _bm_add_box(
        bm_arm, (0.016, 0.032, 0.010),
        center=(-0.014, -0.198, 0.015),
        rot=(0.0, 0.0, math.radians(-18)),
        bevel=0.002, segments=1, mat_idx=0,
    )
    # Brass finger lift protruding slightly +X from headshell
    _bm_add_tube(
        bm_arm,
        Vector((-0.007, -0.194, 0.018)),
        Vector((0.009, -0.198, 0.020)),
        0.0016, segments=8, mat_idx=2,
    )
    # Micro stylus cantilever beneath headshell (hovers 1mm above LP top z=0.016 -> local z=0.009)
    _bm_add_cylinder(
        bm_arm, 0.0016, 0.0007, 0.004,
        center=(-0.015, -0.201, 0.009),
        segments=8, mat_idx=2,
    )
    _bmesh_to_object(
        bm_arm,
        "Prop_Vinyl_Tonearm",
        arm_mats,
        root,
        location=(gx, gy, plinth_z1 + 0.008),
        smooth=True,
    )

    # 3. Spinning turntable platter child: Prop_Vinyl_Platter (centered at local 0,0,0!)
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
            bevel=0.004, segments=1, mat_idx=0,
        )
        # Tapered A-frame vertical uprights (front & rear struts meeting at top)
        _bm_add_tube(
            bm,
            (lx, -0.10, z_floor + 0.022),
            (lx, -0.035, z_floor + rack_h),
            0.015, segments=8, mat_idx=0,
        )
        _bm_add_tube(
            bm,
            (lx, +0.10, z_floor + 0.022),
            (lx, +0.035, z_floor + rack_h),
            0.015, segments=8, mat_idx=0,
        )
        # Top cap plate
        _bm_add_box(
            bm, (0.044, 0.105, 0.018),
            center=(lx, 0.0, z_floor + rack_h),
            bevel=0.003, segments=1, mat_idx=0,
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
                mat_idx=0,
            )
            # Brass end-bolt accent on outer uprights
            for side in (-1, 1):
                _bm_add_box(
                    bm, (0.008, 0.011, 0.011),
                    center=(rack_cx + side * (rack_w * 0.45 + 0.022), ry, tz),
                    mat_idx=2,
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
                segments=8, mat_idx=1,
            )
            # Twin brushed-brass weight collar rings + hexagonal matte-obsidian bells
            for end in (-1, 1):
                collar_x = dx + end * (h_len * 0.5 - 0.008)
                _bm_add_cylinder(
                    bm, 0.021, 0.021, 0.012,
                    center=(collar_x, 0.0, db_z),
                    rot=(0.0, math.radians(90), 0.0),
                    segments=8, mat_idx=2,
                )
                bell_x = dx + end * (h_len * 0.5 + b_wid * 0.48)
                _bm_add_cylinder(
                    bm, b_rad, b_rad, b_wid,
                    center=(bell_x, 0.0, db_z),
                    rot=(0.0, math.radians(90), 0.0),
                    segments=6, mat_idx=3,
                )

    # Matte-black cast-iron kettlebell sitting flush on floor right beside rack (local x=-0.36)
    kb_x, kb_y = -0.36, -0.01
    kb_r = 0.088
    # Flat-bottom kettlebell body (sphere + flat base puck so it never floats or tips)
    _bm_add_cylinder(
        bm, kb_r * 0.72, kb_r * 0.86, 0.024,
        center=(kb_x, kb_y, z_floor + 0.012),
        segments=12, mat_idx=3,
    )
    _bm_add_sphere(
        bm, (kb_r, kb_r, kb_r * 0.94),
        center=(kb_x, kb_y, z_floor + kb_r * 0.96),
        u_segments=12, v_segments=8, mat_idx=3,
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
        _bm_add_tube(bm, a, b, 0.0145, segments=8, mat_idx=1)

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
        bevel=0.006, segments=1, mat_idx=1,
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
    _bm_add_cylinder(bm, 0.056, 0.044, 0.08, center=(0.0, 0.0, z_deck + 0.072), segments=16, mat_idx=1)
    mast_z0 = z_deck + 0.112
    mast_z1 = -0.025
    mast_h = mast_z1 - mast_z0
    _bm_add_cylinder(
        bm, 0.032, 0.020, mast_h,
        center=(0.0, 0.0, mast_z0 + mast_h * 0.5),
        segments=16, mat_idx=0,
    )

    # Sculpted Stevenson solar-radiation shield louver stack (6 crisp discs)
    for i in range(6):
        lz = -0.37 + i * 0.026
        _bm_add_cylinder(
            bm, 0.074, 0.068, 0.012,
            center=(0.0, 0.0, lz),
            segments=18, mat_idx=2 if i % 2 == 0 else 0,
        )

    # Telemetry sensor collar housing (surrounding Emissive_Weather_Ring at z = -0.17)
    _bm_add_cylinder(bm, 0.048, 0.048, 0.034, center=(0.0, 0.0, -0.205), segments=18, mat_idx=1)
    _bm_add_cylinder(bm, 0.048, 0.044, 0.032, center=(0.0, 0.0, -0.135), segments=18, mat_idx=1)

    # Aerodynamic directional wind vane fin at z = -0.085
    _bm_add_cylinder(bm, 0.024, 0.024, 0.022, center=(0.0, 0.0, -0.085), segments=14, mat_idx=0)
    _bm_add_tube(bm, (-0.11, 0.0, -0.085), (0.12, 0.0, -0.085), 0.0045, segments=8, mat_idx=2)
    # Tail fin blade (+X) & arrow counterweight (-X)
    _bm_add_box(bm, (0.075, 0.005, 0.048), center=(0.105, 0.0, -0.078), mat_idx=1)
    _bm_add_cylinder(
        bm, 0.011, 0.002, 0.034,
        center=(-0.115, 0.0, -0.085),
        rot=(0.0, math.radians(-90), 0.0),
        segments=8, mat_idx=2,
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


def _bm_add_hollow_ring(
    bm: bmesh.types.BMesh,
    r_inner: float,
    r_outer: float,
    height: float,
    center: tuple[float, float, float] = (0.0, 0.0, 0.0),
    *,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    segments: int = 36,
    mat_idx: int = 0,
) -> list[bmesh.types.BMFace]:
    """Create a watertight hollow cylindrical ring (annular tube) centered at `center`."""
    prev_faces = set(bm.faces)
    hz = height * 0.5
    bi: list[bmesh.types.BMVert] = []
    bo: list[bmesh.types.BMVert] = []
    ti: list[bmesh.types.BMVert] = []
    to: list[bmesh.types.BMVert] = []
    for i in range(segments):
        ang = (2.0 * math.pi * i) / segments
        ca, sa = math.cos(ang), math.sin(ang)
        bi.append(bm.verts.new((ca * r_inner, sa * r_inner, -hz)))
        bo.append(bm.verts.new((ca * r_outer, sa * r_outer, -hz)))
        ti.append(bm.verts.new((ca * r_inner, sa * r_inner, +hz)))
        to.append(bm.verts.new((ca * r_outer, sa * r_outer, +hz)))

    for i in range(segments):
        j = (i + 1) % segments
        # Outer wall, inner wall, top cap, bottom cap
        bm.faces.new((bo[i], bo[j], to[j], to[i]))
        bm.faces.new((bi[j], bi[i], ti[i], ti[j]))
        bm.faces.new((ti[i], to[i], to[j], ti[j]))
        bm.faces.new((bo[i], bi[i], bi[j], bo[j]))

    new_fs = [f for f in bm.faces if f not in prev_faces]
    all_v = list({v for f in new_fs for v in f.verts})
    xform = Matrix.Translation(Vector(center)) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=xform, verts=all_v)
    for f in new_fs:
        f.material_index = mat_idx
    return new_fs


def _build_prop_espresso_bar(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Bespoke Prop_Espresso_Bar (Living, pivot [-1.62, 1.06, -2.69]):
    oiled walnut coffee counter (X:[-2.00,-1.24], Z:[-2.94,-2.44], Y:[0.28,1.06]),
    brushed-steel architectural espresso machine with portafilter & brass steam wand,
    pour-over glass carafe, ceramic espresso cup at [-1.62, 1.12, -2.62], and
    warm brew indicator LED Emissive_Espresso_LED.
    """
    pivot = _get_prop_pivot(layout, "Prop_Espresso_Bar", (-1.62, 1.06, -2.69))
    ground_y = float(layout["architecture"]["groundFloorY"])  # 0.28
    z_floor = ground_y - pivot[1]  # -0.780m; counter top is local z = 0.000m

    root = _create_empty("Prop_Espresso_Bar", pivot, groups["Cabin_Static"])

    bm = bmesh.new()
    mats = [
        pal["walnut"],          # 0
        pal["walnut_deep"],     # 1
        pal["steel_black"],     # 2
        pal["steel_brushed"],   # 3
        pal["brass"],           # 4
        pal["ceramic_dark"],    # 5
        pal["ceramic_stone"],   # 6
        pal["espresso_crema"],  # 7
        pal["stone_basalt"],    # 8
        pal["clock_dial"],      # 9
    ]

    # 1. Oiled walnut coffee counter (0.76m W x 0.50m D x 0.78m H, flush on ground floor)
    cw, cd = 0.76, 0.50
    leg_h = 0.14
    top_t = 0.028
    cab_h = (0.0 - z_floor) - leg_h - top_t  # 0.612m
    cab_z0 = z_floor + leg_h
    cab_zc = cab_z0 + cab_h * 0.5

    # Slim blackened-steel architectural leg frame & stretcher rails
    for lx in (-cw * 0.44, +cw * 0.44):
        for ly in (-cd * 0.42, +cd * 0.42):
            _bm_add_box(bm, (0.024, 0.024, leg_h), center=(lx, ly, z_floor + leg_h * 0.5), bevel=0.002, mat_idx=2)
        _bm_add_box(bm, (0.020, cd * 0.84, 0.020), center=(lx, 0.0, z_floor + 0.055), mat_idx=2)
    _bm_add_box(bm, (cw * 0.88, 0.020, 0.020), center=(0.0, +cd * 0.42, z_floor + 0.055), mat_idx=2)

    # Main oiled-walnut cabinet carcass (left closed cabinet + right open cubby shelf)
    # Rear back panel + left side + right side + center divider + bottom & mid shelf
    panel_t = 0.024
    _bm_add_box(bm, (cw - 0.012, panel_t, cab_h), center=(0.0, cd * 0.5 - panel_t * 0.5 - 0.006, cab_zc), mat_idx=1)
    _bm_add_box(bm, (panel_t, cd - 0.016, cab_h), center=(-cw * 0.5 + panel_t * 0.5 + 0.004, 0.0, cab_zc), bevel=0.002, mat_idx=0)
    _bm_add_box(bm, (panel_t, cd - 0.016, cab_h), center=(+cw * 0.5 - panel_t * 0.5 - 0.004, 0.0, cab_zc), bevel=0.002, mat_idx=0)
    _bm_add_box(bm, (cw - 0.016, cd - 0.016, panel_t), center=(0.0, 0.0, cab_z0 + panel_t * 0.5), bevel=0.002, mat_idx=0)
    # Left enclosed door body & clean vertical shadow reveal + right open display cubby
    _bm_add_box(
        bm, (cw * 0.50, cd - 0.036, cab_h - 0.020),
        center=(-cw * 0.22, 0.004, cab_zc),
        bevel=0.003, segments=2, mat_idx=0,
    )
    # Subtle drawer/door front faces on left (-Y_bl front) with sleek brushed-brass bar pulls
    _bm_add_box(
        bm, (cw * 0.48, 0.018, cab_h * 0.26),
        center=(-cw * 0.22, -cd * 0.5 + 0.017, cab_z0 + cab_h * 0.85),
        bevel=0.002, mat_idx=0,
    )
    _bm_add_box(
        bm, (cw * 0.48, 0.018, cab_h * 0.68),
        center=(-cw * 0.22, -cd * 0.5 + 0.017, cab_z0 + cab_h * 0.35),
        bevel=0.002, mat_idx=0,
    )
    # Horizontal brass drawer pull & vertical brass door pull
    _bm_add_box(bm, (0.11, 0.012, 0.010), center=(-cw * 0.22, -cd * 0.5 + 0.004, cab_z0 + cab_h * 0.85), bevel=0.002, mat_idx=4)
    _bm_add_box(bm, (0.010, 0.012, 0.13), center=(-0.015, -cd * 0.5 + 0.004, cab_z0 + cab_h * 0.52), bevel=0.002, mat_idx=4)

    # Right open cubby mid-shelf + curated ceramic cups & coffee bean tin
    shelf_z = cab_z0 + cab_h * 0.48
    _bm_add_box(bm, (cw * 0.42, cd - 0.044, 0.020), center=(+cw * 0.25, 0.0, shelf_z), bevel=0.002, segments=1, mat_idx=1)
    for k, cx_c in enumerate((0.12, 0.22)):
        _bm_add_cylinder(bm, 0.030, 0.034, 0.070, center=(cx_c, -0.05, shelf_z + 0.010 + 0.035), segments=14, mat_idx=6 if k == 0 else 5)
    _bm_add_cylinder(bm, 0.046, 0.046, 0.135, center=(0.28, 0.06, cab_z0 + panel_t + 0.0675), segments=16, mat_idx=5)
    _bm_add_cylinder(bm, 0.047, 0.047, 0.016, center=(0.28, 0.06, cab_z0 + panel_t + 0.143), segments=16, mat_idx=4)

    # Thick beveled oiled-walnut countertop slab (top flush at local z = 0.000m -> Three Y = 1.06m)
    _bm_add_box(
        bm, (cw, cd, top_t),
        center=(0.0, 0.0, -top_t * 0.5),
        bevel=0.004, segments=1, mat_idx=0,
    )

    # 2. Architectural Brushed-Steel Espresso Machine (aligned so grouphead & cup sit at local x=0, y=-0.070)
    mx, my = -0.045, 0.055
    mw, md, mh = 0.29, 0.25, 0.34
    drip_h = 0.026

    # Low rubberized feet + brushed-steel drip tray extending forward under cup (local y: -0.13..+0.01)
    _bm_add_box(
        bm, (mw - 0.01, 0.16, drip_h),
        center=(mx, -0.055, drip_h * 0.5),
        bevel=0.003, segments=1, mat_idx=3,
    )
    # Dark perforated drip-tray grate top at z = 0.026
    _bm_add_box(
        bm, (mw - 0.036, 0.125, 0.004),
        center=(mx, -0.065, drip_h + 0.001),
        mat_idx=2,
    )
    # Main brushed-steel machine chassis (z: 0.026..0.366)
    _bm_add_box(
        bm, (mw, md, mh),
        center=(mx, my, drip_h + mh * 0.5),
        bevel=0.006, segments=1, mat_idx=3,
    )
    # Oiled-walnut architectural side cheek panels
    for side in (-1, 1):
        _bm_add_box(
            bm, (0.012, md - 0.024, mh - 0.026),
            center=(mx + side * (mw * 0.5 + 0.004), my, drip_h + mh * 0.5),
            bevel=0.003, segments=1, mat_idx=0,
        )
    # Top brushed-brass cup-warmer guard rail + 2 inverted stoneware demitasse cups
    rail_z = drip_h + mh + 0.016
    for rx in (mx - mw * 0.42, mx + mw * 0.42):
        _bm_add_cylinder(bm, 0.0035, 0.0035, 0.022, center=(rx, my - md * 0.38, rail_z - 0.006), segments=8, mat_idx=4)
        _bm_add_cylinder(bm, 0.0035, 0.0035, 0.022, center=(rx, my + md * 0.38, rail_z - 0.006), segments=8, mat_idx=4)
        _bm_add_tube(bm, (rx, my - md * 0.38, rail_z), (rx, my + md * 0.38, rail_z), 0.0035, segments=8, mat_idx=4)
    _bm_add_tube(bm, (mx - mw * 0.42, my + md * 0.38, rail_z), (mx + mw * 0.42, my + md * 0.38, rail_z), 0.0035, segments=8, mat_idx=4)
    for k, cx_w in enumerate((mx - 0.055, mx + 0.045)):
        _bm_add_cylinder(bm, 0.028, 0.021, 0.048, center=(cx_w, my + 0.03, drip_h + mh + 0.024), segments=14, mat_idx=6 if k == 0 else 5)

    # Iconic E61 chrome/brushed-steel brew grouphead protruding over cup (local x=0.00, y=-0.070)
    gx, gy = 0.00, -0.070
    _bm_add_box(bm, (0.076, 0.056, 0.095), center=(gx, gy + 0.020, 0.255), bevel=0.004, segments=1, mat_idx=3)
    _bm_add_cylinder(bm, 0.036, 0.033, 0.088, center=(gx, gy, 0.238), segments=18, mat_idx=3)
    # Brass brew-lever cap on top of grouphead
    _bm_add_cylinder(bm, 0.015, 0.013, 0.018, center=(gx, gy, 0.290), segments=12, mat_idx=4)
    # Locked-in stainless portafilter basket + twin downward spouts + walnut handle
    _bm_add_cylinder(bm, 0.034, 0.031, 0.032, center=(gx, gy, 0.178), segments=18, mat_idx=3)
    for spx in (-0.010, +0.010):
        _bm_add_cylinder(bm, 0.0045, 0.0035, 0.024, center=(gx + spx, gy, 0.152), segments=8, mat_idx=3)
    # Portafilter handle extending forward-left (-Y_bl, -X)
    pf_p0 = Vector((gx - 0.014, gy - 0.028, 0.178))
    pf_p1 = Vector((gx - 0.032, gy - 0.068, 0.172))
    pf_p2 = Vector((gx - 0.058, gy - 0.128, 0.162))
    _bm_add_tube(bm, pf_p0, pf_p1, 0.0075, segments=10, mat_idx=3)
    _bm_add_tube(bm, pf_p1, pf_p2, 0.0125, segments=10, mat_idx=0)
    _bm_add_sphere(bm, 0.0125, center=tuple(pf_p2), u_segments=10, v_segments=6, mat_idx=4)

    # Brushed-brass articulated steam wand & rotary knob on front-left of machine
    sw0 = Vector((mx - 0.092, my - md * 0.5, 0.255))
    sw1 = Vector((mx - 0.106, my - md * 0.5 - 0.034, 0.238))
    sw2 = Vector((mx - 0.118, my - md * 0.5 - 0.044, 0.115))
    _bm_add_cylinder(
        bm, 0.018, 0.016, 0.024,
        center=(mx - 0.092, my - md * 0.5 - 0.012, 0.295),
        rot=(math.radians(90), 0.0, 0.0),
        segments=14, mat_idx=4,
    )
    _bm_add_tube(bm, sw0, sw1, 0.0045, segments=8, mat_idx=4)
    _bm_add_tube(bm, sw1, sw2, 0.0040, segments=8, mat_idx=4)
    _bm_add_cylinder(bm, 0.0055, 0.0045, 0.014, center=tuple(sw2), segments=8, mat_idx=4)

    # Twin analog pressure gauge bezels on upper machine face (-Y_bl)
    for g_off in (-0.032, +0.066):
        _bm_add_cylinder(
            bm, 0.020, 0.020, 0.010,
            center=(mx + g_off, my - md * 0.5 - 0.004, 0.312),
            rot=(math.radians(90), 0.0, 0.0),
            segments=16, mat_idx=4,
        )
        _bm_add_cylinder(
            bm, 0.016, 0.016, 0.004,
            center=(mx + g_off, my - md * 0.5 - 0.008, 0.312),
            rot=(math.radians(90), 0.0, 0.0),
            segments=16, mat_idx=9,
        )

    # 3. Ceramic Espresso Cup centered at EXACT world [-1.62, 1.12, -2.62] -> local (0.00, -0.070, +0.060)
    # Rests flush on drip tray grate (z = 0.028m); cup height 0.062m -> center z = 0.059m (Three Y = 1.119m)
    cup_z0 = drip_h + 0.002
    cup_h = 0.062
    _bm_add_cylinder(bm, 0.042, 0.046, 0.005, center=(gx, gy, cup_z0 + 0.0025), segments=18, mat_idx=6)
    _bm_add_cylinder(bm, 0.022, 0.030, cup_h, center=(gx, gy, cup_z0 + 0.005 + cup_h * 0.5), segments=18, mat_idx=6)
    # Glossy dark espresso crema disc tucked inside cup rim
    _bm_add_cylinder(bm, 0.0265, 0.0265, 0.004, center=(gx, gy, cup_z0 + 0.005 + cup_h - 0.005), segments=16, mat_idx=7)
    # Delicate ceramic cup ear handle
    ch0 = Vector((gx + 0.027, gy, cup_z0 + 0.022))
    ch1 = Vector((gx + 0.044, gy, cup_z0 + 0.038))
    ch2 = Vector((gx + 0.029, gy, cup_z0 + 0.054))
    _bm_add_tube(bm, ch0, ch1, 0.0042, segments=8, mat_idx=6)
    _bm_add_tube(bm, ch1, ch2, 0.0042, segments=8, mat_idx=6)

    # 4. Pour-Over Station Base, V60 Dripper Cone, Coffee Liquid & Bean Canister (right side of counter)
    px, py = 0.23, -0.025
    # Honed dark basalt coaster + dark coffee pool inside carafe + matte-black V60 pour-over cone
    _bm_add_cylinder(bm, 0.066, 0.066, 0.007, center=(px, py, 0.0035), segments=18, mat_idx=8)
    _bm_add_cylinder(bm, 0.050, 0.044, 0.058, center=(px, py, 0.011 + 0.029), segments=18, mat_idx=7)
    # Brass collar ring & matte-black V60 pour-over cone perched atop carafe rim (z = 0.148..0.228)
    _bm_add_cylinder(bm, 0.042, 0.042, 0.008, center=(px, py, 0.150), segments=18, mat_idx=4)
    _bm_add_cylinder(bm, 0.016, 0.054, 0.078, center=(px, py, 0.154 + 0.039), segments=18, mat_idx=5)

    # Tamper mat & brass espresso tamper on front-right edge
    _bm_add_box(bm, (0.14, 0.11, 0.004), center=(0.24, -0.155, 0.002), mat_idx=8)
    _bm_add_cylinder(bm, 0.026, 0.026, 0.012, center=(0.22, -0.155, 0.010), segments=14, mat_idx=3)
    _bm_add_cylinder(bm, 0.011, 0.016, 0.062, center=(0.22, -0.155, 0.016 + 0.031), segments=14, mat_idx=0)

    # Dark stoneware coffee bean canister behind pour-over
    _bm_add_cylinder(bm, 0.046, 0.046, 0.135, center=(0.24, 0.135, 0.0675), segments=16, mat_idx=5)
    _bm_add_cylinder(bm, 0.048, 0.046, 0.016, center=(0.24, 0.135, 0.143), segments=16, mat_idx=0)

    _bmesh_to_object(bm, "Espresso_Bar_Counter", mats, root, smooth=False)

    # 5. Low-alpha Fresnel Pour-Over Glass Carafe (separate smooth translucent object, NO transmission)
    bm_gl = bmesh.new()
    _bm_add_cylinder(bm_gl, 0.056, 0.038, 0.138, center=(px, py, 0.008 + 0.069), segments=28, bevel=0.004, mat_idx=0)
    # Sculpted curved glass carafe handle
    gh0 = Vector((px + 0.042, py, 0.125))
    gh1 = Vector((px + 0.072, py, 0.090))
    gh2 = Vector((px + 0.052, py, 0.032))
    _bm_add_tube(bm_gl, gh0, gh1, 0.0055, segments=10, mat_idx=0)
    _bm_add_tube(bm_gl, gh1, gh2, 0.0055, segments=10, mat_idx=0)
    _bmesh_to_object(bm_gl, "Espresso_Glass_Carafe", [pal["glass_carafe"]], root, smooth=True)

    # 6. Warm Brew Indicator LED: Emissive_Espresso_LED
    bm_led = bmesh.new()
    _bm_add_cylinder(
        bm_led, 0.0065, 0.0065, 0.006,
        center=(mx - 0.105, my - md * 0.5 - 0.004, 0.342),
        rot=(math.radians(90), 0.0, 0.0),
        segments=14, mat_idx=0,
    )
    _bm_add_box(
        bm_led, (0.042, 0.005, 0.005),
        center=(mx + 0.015, my - md * 0.5 - 0.003, 0.342),
        bevel=0.001, mat_idx=0,
    )
    _bmesh_to_object(bm_led, "Emissive_Espresso_LED", [pal["emissive_espresso_led"]], root, smooth=True)
    emissives.append("Emissive_Espresso_LED")

    return root


def _build_prop_wall_clock(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Bespoke Prop_Wall_Clock (Study Spine Wall, pivot [0.745, 1.88, -0.68], facing +X):
    minimalist blackened-brass architectural wall clock (r=0.22m, 12 brass hour indices)
    with 3 independently pivoted child hand nodes at center (Clock_Hand_Hour,
    Clock_Hand_Minute, Clock_Hand_Second).

    Exact rotation axis contract (Blender <-> Three.js export_yup=True):
    - Dial faces +X (identical in Blender and Three.js).
    - All 3 hand meshes point straight UP toward 12 o'clock (+Z Blender / +Y Three.js) at 0 rad.
    - Rotate clockwise around local +X (`hand.rotation.x = -clockwiseAngleRad` in Three.js):
      0 = 12:00, -pi/2 = 3:00 (-Z Three), -pi = 6:00 (-Y Three), -3*pi/2 = 9:00 (+Z Three).
    - Default static object rotation_euler is set to 10:10:25 for Cycles renders; Three.js
      overwrites `hand.rotation.x = -angle` directly with zero offset.
    """
    pivot = _get_prop_pivot(layout, "Prop_Wall_Clock", (0.745, 1.88, -0.68))
    root = _create_empty("Prop_Wall_Clock", pivot, groups["Cabin_Static"])

    r_outer = 0.220
    r_inner = 0.204

    # 1. Blackened-brass drum case, recessed matte charcoal dial & 12 brushed-brass hour indices
    bm = bmesh.new()
    mats = [pal["steel_black"], pal["clock_dial"], pal["brass"]]

    # Outer hollow architectural bezel rim facing +X (local x: -0.023..+0.021 -> 2mm clear of Spine Wall X=0.720)
    _bm_add_hollow_ring(
        bm, r_inner, r_outer, 0.044,
        center=(-0.001, 0.0, 0.0),
        rot=(0.0, math.radians(90), 0.0),
        segments=48, mat_idx=0,
    )
    # Recessed backplate & matte charcoal clock dial face at x = +0.002
    _bm_add_cylinder(
        bm, r_inner + 0.002, r_inner + 0.002, 0.025,
        center=(-0.0105, 0.0, 0.0),
        rot=(0.0, math.radians(90), 0.0),
        segments=48, mat_idx=1,
    )
    # Subtle brushed-brass front bezel hairline rim
    _bm_add_hollow_ring(
        bm, r_outer - 0.005, r_outer + 0.0005, 0.004,
        center=(+0.020, 0.0, 0.0),
        rot=(0.0, math.radians(90), 0.0),
        segments=48, mat_idx=2,
    )
    # 12 sculpted brushed-brass hour tick indices around dial (+Z_bl = 12 o'clock, +Y_bl = 3 o'clock)
    for hr in range(12):
        ang = hr * (2.0 * math.pi / 12.0)  # clockwise from 12 o'clock (+Z_bl toward +Y_bl)
        is_cardinal = (hr % 3 == 0)
        tick_len = 0.030 if is_cardinal else 0.019
        tick_w = 0.0068 if is_cardinal else 0.0042
        r_mid = 0.174 if is_cardinal else 0.179
        ty = math.sin(ang) * r_mid
        tz = math.cos(ang) * r_mid
        # Rotate around +X by -ang so local +Z aligns radially outward at clockwise angle `ang`
        _bm_add_box(
            bm, (0.004, tick_w, tick_len),
            center=(0.004, ty, tz),
            rot=(-ang, 0.0, 0.0),
            bevel=0.0008, segments=1, mat_idx=2,
        )
    # Center brushed-brass arbor cap covering hand pivots
    _bm_add_cylinder(
        bm, 0.012, 0.010, 0.006,
        center=(0.0205, 0.0, 0.0),
        rot=(0.0, math.radians(90), 0.0),
        segments=20, bevel=0.001, mat_idx=2,
    )
    _bmesh_to_object(bm, "Wall_Clock_Case", mats, root, smooth=True)

    # 2. Independently pivoted hands centered strictly at local (0, 0, 0)
    # Default 10:10:25 watchmaker pose via object rotation_euler.x = -clockwise_rad
    hour_ang = -math.radians((10.0 + 10.0 / 60.0) / 12.0 * 360.0)   # -305 deg (+55 deg)
    min_ang = -math.radians(10.0 / 60.0 * 360.0)                    # -60 deg
    sec_ang = -math.radians(25.0 / 60.0 * 360.0)                    # -150 deg

    # Clock_Hand_Hour (points straight UP +Z_bl at rotation.x = 0)
    bm_hr = bmesh.new()
    _bm_add_box(bm_hr, (0.0032, 0.0095, 0.136), center=(0.0095, 0.0, 0.046), bevel=0.0008, segments=1, mat_idx=0)
    _bm_add_cylinder(
        bm_hr, 0.009, 0.009, 0.004,
        center=(0.0095, 0.0, 0.0),
        rot=(0.0, math.radians(90), 0.0),
        segments=16, mat_idx=0,
    )
    _bmesh_to_object(bm_hr, "Clock_Hand_Hour", [pal["brass"]], root, rotation=(hour_ang, 0.0, 0.0), smooth=False)

    # Clock_Hand_Minute (points straight UP +Z_bl at rotation.x = 0)
    bm_min = bmesh.new()
    _bm_add_box(bm_min, (0.0028, 0.0064, 0.190), center=(0.0135, 0.0, 0.068), bevel=0.0006, segments=1, mat_idx=0)
    _bm_add_cylinder(
        bm_min, 0.0075, 0.0075, 0.0036,
        center=(0.0135, 0.0, 0.0),
        rot=(0.0, math.radians(90), 0.0),
        segments=16, mat_idx=0,
    )
    _bmesh_to_object(bm_min, "Clock_Hand_Minute", [pal["brass"]], root, rotation=(min_ang, 0.0, 0.0), smooth=False)

    # Clock_Hand_Second (slender copper-terracotta needle pointing UP +Z_bl at rotation.x = 0)
    bm_sec = bmesh.new()
    _bm_add_box(bm_sec, (0.0020, 0.0028, 0.214), center=(0.0172, 0.0, 0.068), bevel=0.0004, segments=1, mat_idx=0)
    _bm_add_cylinder(
        bm_sec, 0.0068, 0.0068, 0.0028,
        center=(0.0172, 0.0, -0.032),
        rot=(0.0, math.radians(90), 0.0),
        segments=14, mat_idx=0,
    )
    _bmesh_to_object(bm_sec, "Clock_Hand_Second", [pal["clock_second"]], root, rotation=(sec_ang, 0.0, 0.0), smooth=True)

    return root


def _build_prop_terrace_tub(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Bespoke Prop_Terrace_Tub (Loft NW Open-Sky Terrace, pivot [-3.44, 3.28, -2.22]):
    sculpted circular Hinoki Cedar Stave Soaking Tub (r=0.52m, Y:[3.28, 3.92]) with
    28 beveled cedar staves, 2 blackened-stainless tension hoops, inner cedar soaking bench,
    wooden step stool, recessed water disc Terrace_Tub_Water (Y=3.80m, clean centered UV0),
    and concealed underwater amber LED ring Emissive_Tub_LED.
    """
    pivot = _get_prop_pivot(layout, "Prop_Terrace_Tub", (-3.44, 3.28, -2.22))
    root = _create_empty("Prop_Terrace_Tub", pivot, groups["Cabin_Static"])

    r_outer = 0.520
    r_inner = 0.464
    tub_h = 0.640  # top at Y = 3.28 + 0.64 = 3.92m
    water_z = 3.80 - pivot[1]  # +0.520m

    # 1. Hinoki Cedar Stave Barrel, Tension Hoops, Inner Soaking Bench, Brass Filler & Step Stool
    bm = bmesh.new()
    mats = [
        pal["hinoki_cedar"],   # 0
        pal["hinoki_wet"],     # 1
        pal["steel_black"],    # 2
        pal["brass"],          # 3
    ]

    # Recessed blackened-steel drainage plinth ring (flush at local z = 0.000m -> Y = 3.28m)
    _bm_add_cylinder(bm, 0.486, 0.490, 0.024, center=(0.0, 0.0, 0.012), segments=36, bevel=0.002, mat_idx=2)
    # Wet Hinoki cedar inner floor slab
    _bm_add_cylinder(bm, r_inner + 0.008, r_inner + 0.008, 0.044, center=(0.0, 0.0, 0.024 + 0.022), segments=36, mat_idx=1)

    # 28 individual vertical beveled Hinoki cedar staves around perimeter
    n_staves = 28
    r_stave_mid = 0.5 * (r_inner + r_outer)  # 0.492m
    stave_thick = r_outer - r_inner          # 0.056m
    stave_w = (2.0 * math.pi * r_stave_mid / n_staves) - 0.0025  # crisp 2.5mm shadow seam
    stave_h = tub_h - 0.022
    for i in range(n_staves):
        ang = (2.0 * math.pi * i) / n_staves
        sx = math.cos(ang) * r_stave_mid
        sy = math.sin(ang) * r_stave_mid
        _bm_add_box(
            bm, (stave_thick, stave_w, stave_h),
            center=(sx, sy, 0.006 + stave_h * 0.5),
            rot=(0.0, 0.0, ang),
            bevel=0.0035, segments=1, mat_idx=0,
        )

    # Sculpted continuous Hinoki top coping lip ring (z: 0.622..0.640 -> exact top Y = 3.92m)
    _bm_add_hollow_ring(
        bm, r_inner - 0.004, r_outer + 0.002, 0.018,
        center=(0.0, 0.0, tub_h - 0.009),
        segments=40, mat_idx=0,
    )

    # 2 Blackened-stainless steel tension hoops + brushed-brass turnbuckle tension lugs
    for hz in (0.175, 0.475):
        _bm_add_hollow_ring(
            bm, r_outer - 0.001, r_outer + 0.005, 0.025,
            center=(0.0, 0.0, hz),
            segments=40, mat_idx=2,
        )
        # Brass tension lug & threaded bolt on West exterior seam (x = -0.525)
        for dy in (-0.020, +0.020):
            _bm_add_box(bm, (0.018, 0.012, 0.028), center=(-r_outer - 0.008, dy, hz), bevel=0.002, mat_idx=3)
        _bm_add_cylinder(
            bm, 0.0045, 0.0045, 0.064,
            center=(-r_outer - 0.010, 0.0, hz),
            rot=(math.radians(90), 0.0, 0.0),
            segments=10, mat_idx=3,
        )

    # Inner submerged wet-Hinoki cedar soaking bench along NW arc (visible beneath translucent water)
    bench_z = 0.285
    bench_ang = math.radians(135.0)  # NW quadrant (-X, +Y_bl)
    bx = math.cos(bench_ang) * 0.24
    by = math.sin(bench_ang) * 0.24
    _bm_add_box(
        bm, (0.24, 0.56, 0.036),
        center=(bx, by, bench_z),
        rot=(0.0, 0.0, bench_ang),
        bevel=0.004, segments=2, mat_idx=1,
    )
    # 2 submerged bench support legs resting on inner floor (z = 0.068)
    for off_t in (-0.21, +0.21):
        lx = bx - math.sin(bench_ang) * off_t
        ly = by + math.cos(bench_ang) * off_t
        _bm_add_box(
            bm, (0.20, 0.034, bench_z - 0.018 - 0.068),
            center=(lx, ly, 0.068 + (bench_z - 0.018 - 0.068) * 0.5),
            rot=(0.0, 0.0, bench_ang),
            bevel=0.002, mat_idx=1,
        )

    # Minimalist brushed-brass bath filler pillar & spout mounted on North-West rim
    sp_ang = math.radians(118.0)
    sp_x = math.cos(sp_ang) * r_stave_mid
    sp_y = math.sin(sp_ang) * r_stave_mid
    _bm_add_cylinder(bm, 0.022, 0.018, 0.088, center=(sp_x, sp_y, tub_h + 0.044), segments=18, bevel=0.002, mat_idx=3)
    inward = Vector((-math.cos(sp_ang), -math.sin(sp_ang), 0.0))
    _bm_add_tube(
        bm,
        Vector((sp_x, sp_y, tub_h + 0.072)),
        Vector((sp_x, sp_y, tub_h + 0.066)) + inward * 0.115,
        0.0095, segments=12, mat_idx=3,
    )
    _bm_add_cylinder(
        bm, 0.014, 0.014, 0.020,
        center=(sp_x - math.sin(sp_ang) * 0.045, sp_y + math.cos(sp_ang) * 0.045, tub_h + 0.010),
        segments=16, bevel=0.002, mat_idx=3,
    )

    # Sculpted slatted Hinoki wooden step stool tucked neatly along SE approach (flush on z=0.000)
    # Centered at (+0.37, -0.37) rotated -45 deg -> outer corners stay within ~3.5cm of tub bounding box
    st_cx, st_cy = 0.37, -0.37
    st_rot = math.radians(-45.0)
    st_h = 0.22
    st_w, st_d = 0.34, 0.18
    rot_m = Euler((0.0, 0.0, st_rot), "XYZ").to_matrix()
    # 4 corner legs flush on terrace floor z = 0.000
    for lx in (-st_w * 0.42, +st_w * 0.42):
        for ly in (-st_d * 0.38, +st_d * 0.38):
            wp = Vector((st_cx, st_cy, 0.0)) + rot_m @ Vector((lx, ly, (st_h - 0.022) * 0.5))
            _bm_add_box(bm, (0.028, 0.028, st_h - 0.022), center=tuple(wp), rot=(0.0, 0.0, st_rot), bevel=0.002, mat_idx=0)
    # 3 beveled slatted Hinoki top treads
    for sl in (-0.056, 0.0, +0.056):
        wp = Vector((st_cx, st_cy, 0.0)) + rot_m @ Vector((0.0, sl, st_h - 0.011))
        _bm_add_box(bm, (st_w, 0.048, 0.022), center=tuple(wp), rot=(0.0, 0.0, st_rot), bevel=0.003, mat_idx=0)

    _bmesh_to_object(bm, "Terrace_Tub_Body", mats, root, smooth=False)

    # 2. Recessed Water Surface Disc: Terrace_Tub_Water (exact Y = 3.80m -> local z = +0.520m)
    # Radial subdivided disc with explicit centered planar UV0 [0,1]x[0,1] for WebGL ripple shader!
    bm_w = bmesh.new()
    uv_layer = bm_w.loops.layers.uv.new("UVMap")
    r_water = r_inner + 0.004  # 0.468m tucks 4mm cleanly into inner stave wall (zero gap)
    n_rings = 5
    n_seg = 40
    center_v = bm_w.verts.new((0.0, 0.0, water_z))
    rings: list[list[bmesh.types.BMVert]] = []
    for ri in range(1, n_rings + 1):
        rad = r_water * (ri / n_rings)
        row: list[bmesh.types.BMVert] = []
        for si in range(n_seg):
            ang = (2.0 * math.pi * si) / n_seg
            row.append(bm_w.verts.new((math.cos(ang) * rad, math.sin(ang) * rad, water_z)))
        rings.append(row)

    # Center triangle fan (CCW -> +Z normal)
    for si in range(n_seg):
        sj = (si + 1) % n_seg
        f = bm_w.faces.new((center_v, rings[0][si], rings[0][sj]))
        f.material_index = 0
    # Concentric quad rings (CCW -> +Z normal)
    for ri in range(n_rings - 1):
        for si in range(n_seg):
            sj = (si + 1) % n_seg
            f = bm_w.faces.new((rings[ri][si], rings[ri + 1][si], rings[ri + 1][sj], rings[ri][sj]))
            f.material_index = 0

    for f in bm_w.faces:
        for loop in f.loops:
            co = loop.vert.co
            u = 0.5 + co.x / (2.0 * r_water)
            v = 0.5 + co.y / (2.0 * r_water)
            loop[uv_layer].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, v)))

    _bmesh_to_object(bm_w, "Terrace_Tub_Water", [pal["tub_water"]], root, smooth=True, ensure_uv=False)

    # 3. Concealed Underwater 2400K Amber LED Ring: Emissive_Tub_LED (submerged at z = 0.34m)
    bm_led = bmesh.new()
    _bm_add_hollow_ring(
        bm_led, r_inner - 0.016, r_inner - 0.003, 0.014,
        center=(0.0, 0.0, 0.34),
        segments=40, mat_idx=0,
    )
    _bmesh_to_object(bm_led, "Emissive_Tub_LED", [pal["emissive_tub_amber"]], root, smooth=True)
    emissives.append("Emissive_Tub_LED")

    return root


def _build_prop_wellness_mirror(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Bespoke Prop_Wellness_Mirror (Wellness, pivot [3.10, 1.90, 0.538]):
    upgrades the wall-mounted dark-frame mirror into an interactive backlit mirror
    floating +14mm clear of the interior cedar slats (Z=0.526) with concealed
    perimeter halo Emissive_Wellness_Halo in the open shadow gap (Z=[0.529, 0.537])
    plus subtle glowing lower-right corner touch puck.
    """
    pivot = _get_prop_pivot(layout, "Prop_Wellness_Mirror", (3.10, 1.90, 0.538))
    root = _create_empty("Prop_Wellness_Mirror", pivot, groups["Cabin_Static"])

    mw, mh, md = 1.18, 1.38, 0.024
    # Three.js Z -> local Blender Y: y_bl = -(z_three - pivot[2])
    # Cedar slats reach Z=0.526 (y_bl=+0.012); mirror frame sits forward at Z=[0.540, 0.564] (y_bl=[-0.026, -0.002])
    frame_y_bl = -(0.552 - pivot[2])   # -0.014m -> Z=[0.540, 0.564]
    chassis_y_bl = -(0.533 - pivot[2]) # +0.005m -> Z=[0.526, 0.540] (inset rear mount)
    halo_y_bl = -(0.533 - pivot[2])    # +0.005m -> Z=[0.529, 0.537] (open air gap!)

    # 1. Mirror frame, inset rear mounting standoff & lower-right brass touch puck bezel
    bm = bmesh.new()
    mats = [pal["steel_black"], pal["brass"]]
    # Slim outer blackened-steel frame offset forward +14mm (Z=[0.540, 0.564])
    _bm_add_box(bm, (mw, md, mh), center=(0.0, frame_y_bl, 0.0), bevel=0.004, segments=1, mat_idx=0)
    # Inset rear wall-mount chassis anchored cleanly against cedar slats (Z=[0.526, 0.540])
    _bm_add_box(bm, (mw - 0.22, 0.014, mh - 0.22), center=(0.0, chassis_y_bl, 0.0), mat_idx=0)
    # Top & bottom brushed-brass mounting cleats
    for dx in (-0.42, 0.42):
        _bm_add_box(bm, (0.042, 0.014, 0.010), center=(dx, frame_y_bl, -mh * 0.5 - 0.005), mat_idx=1)
        _bm_add_box(bm, (0.042, 0.014, 0.010), center=(dx, frame_y_bl, +mh * 0.5 + 0.005), mat_idx=1)
    # Lower-right corner touch puck brushed-brass outer bezel ring on mirror face
    tx, tz = +0.47, -0.57
    puck_y_bl = frame_y_bl - md * 0.5 - 0.0045
    _bm_add_hollow_ring(
        bm, 0.016, 0.023, 0.003,
        center=(tx, puck_y_bl, tz),
        rot=(math.radians(90), 0.0, 0.0),
        segments=20, mat_idx=1,
    )
    _bmesh_to_object(bm, "Wellness_Mirror_Frame", mats, root, smooth=False)

    # 1b. Dedicated high-metallic reflective mirror pane (excluded from UV2 matte lightmap overwrite)
    bm_m = bmesh.new()
    _bm_add_box(bm_m, (mw - 0.044, 0.005, mh - 0.044), center=(0.0, frame_y_bl - md * 0.5 - 0.0005, 0.0), mat_idx=0)
    _bmesh_to_object(bm_m, "Wellness_Mirror_Reflective", [pal["mirror_reflective"]], root, smooth=False)

    # 2. Concealed perimeter backlit halo mesh cleanly in open air gap Z=[0.529, 0.537] + corner touch puck
    bm_halo = bmesh.new()
    hw_out, hh_out = mw - 0.004, mh - 0.004  # 1.176 x 1.376m: warm glow wraps cleanly around all 4 edges!
    strip_w = 0.028
    strip_d = 0.008  # spans exact Z=[0.529, 0.537] (3mm clear of slats & mirror back)
    # Top & bottom horizontal halo diffuser bars
    _bm_add_box(bm_halo, (hw_out, strip_d, strip_w), center=(0.0, halo_y_bl, +(hh_out - strip_w) * 0.5), mat_idx=0)
    _bm_add_box(bm_halo, (hw_out, strip_d, strip_w), center=(0.0, halo_y_bl, -(hh_out - strip_w) * 0.5), mat_idx=0)
    # Left & right vertical halo diffuser bars
    _bm_add_box(bm_halo, (strip_w, strip_d, hh_out - 2.0 * strip_w), center=(-(hw_out - strip_w) * 0.5, halo_y_bl, 0.0), mat_idx=0)
    _bm_add_box(bm_halo, (strip_w, strip_d, hh_out - 2.0 * strip_w), center=(+(hw_out - strip_w) * 0.5, halo_y_bl, 0.0), mat_idx=0)
    # Subtle glowing corner touch puck inner disc on mirror front
    _bm_add_cylinder(
        bm_halo, 0.014, 0.014, 0.0025,
        center=(tx, puck_y_bl + 0.0003, tz),
        rot=(math.radians(90), 0.0, 0.0),
        segments=16, mat_idx=0,
    )
    _bmesh_to_object(bm_halo, "Emissive_Wellness_Halo", [pal["emissive_wellness_halo"]], root, smooth=True)
    emissives.append("Emissive_Wellness_Halo")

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
    mats = [pal["leather_dark"], pal["ceramic_dark"], pal["brass"], pal["steel_black"], pal["gallery_paper"], pal["book_terracotta"]]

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
            _bm_add_box(bm, (bw, bd, bh), center=tuple(loc), bevel=0.002, segments=1, mat_idx=(b_idx + s_idx * 2) % 5)
            cur_x += bw + 0.005

        # Curated sculptural ceramic vessel or brass orb on the open half of each shelf
        dec_x = inner_x1 - 0.22 if s_idx % 2 == 0 else inner_x0 + 0.18
        if s_idx % 3 == 0:
            # Matte dark ceramic architectural vase
            loc = three_to_blender((dec_x, y_top + 0.105, shelf_center_z + 0.02))
            _bm_add_cylinder(bm, 0.056, 0.034, 0.21, center=tuple(loc), segments=12, mat_idx=5)
        elif s_idx % 3 == 1:
            # Sculpted warm stone bottle + brass sphere accent
            loc1 = three_to_blender((dec_x, y_top + 0.085, shelf_center_z + 0.02))
            _bm_add_cylinder(bm, 0.046, 0.026, 0.17, center=tuple(loc1), segments=12, mat_idx=6)
            loc2 = three_to_blender((dec_x + 0.11, y_top + 0.042, shelf_center_z + 0.04))
            _bm_add_sphere(bm, 0.042, center=tuple(loc2), u_segments=10, v_segments=7, mat_idx=7)
        else:
            # Horizontal book stack + small dark ceramic dish
            loc = three_to_blender((dec_x, y_top + 0.014, shelf_center_z + 0.02))
            _bm_add_box(bm, (0.20, 0.16, 0.028), center=tuple(loc), mat_idx=1)
            loc2 = three_to_blender((dec_x, y_top + 0.028 + 0.022, shelf_center_z + 0.02))
            _bm_add_cylinder(bm, 0.036, 0.054, 0.044, center=tuple(loc2), segments=12, mat_idx=5)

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
    relocated to [-2.82, 3.28, -0.68] beside the lounge chair (clear of tub, planter & portal).
    """
    floor_y = 3.28
    tx, tz = -2.82, -0.68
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


def _build_living_mantel_decor(
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    emissives: list[str],
) -> bpy.types.Object:
    """Architectural Living Fireplace Mantel styling:
    - Framed minimalist Nordic abstract artwork (X:-3.54, Y:1.52-2.18, Z:0.20-0.86),
      proud of split-face basalt flue cladding (+28mm relief -> X=-3.552).
    - 3 staggered-height beeswax pillar candles resting flush on brass mantel (Y=1.415)
      with tiny glowing flame wicks in Emissive_Mantel_Candles.
    - Matte ceramic sculptural vase with delicate botanical stems flush on mantel (Y=1.415).
    """
    static_grp = groups["Cabin_Static"]
    emissive_grp = groups["Lights_Emissive"]
    mantel_y = 1.415

    bm = bmesh.new()
    mats = [
        pal["walnut"],             # 0 - artwork gallery frame
        pal["steel_black"],        # 1 - float liner & candle saucers
        pal["gallery_paper"],      # 2 - clean matte archival gallery paper mat (zero bouclé normal)
        pal["book_charcoal"],      # 3 - Nordic abstract arch
        pal["book_terracotta"],    # 4 - Nordic abstract terracotta disc
        pal["book_ochre"],         # 5 - Nordic abstract ochre bar
        pal["brass"],              # 6 - artwork brass geometric accent
        pal["beeswax"],            # 7 - beeswax pillar candles
        pal["ceramic_matte_vase"], # 8 - matte sculptural stoneware vase
        pal["botanical"],          # 9 - delicate botanical twigs
    ]

    # 1. Framed minimalist Nordic abstract artwork (X: -3.548..-3.524, Y: 1.52..2.18, Z: 0.20..0.86)
    art_x = -3.536
    art_y = 1.85  # 1.52..2.18 -> height 0.66m
    art_z = 0.53  # 0.20..0.86 -> width 0.66m
    fw, fh, fd = 0.66, 0.66, 0.024
    border = 0.022
    # 4 chamfered oiled-walnut outer gallery frame rails
    _bm_add_box(bm, (fd, fw, border), center=tuple(three_to_blender((art_x, art_y + fh * 0.5 - border * 0.5, art_z))), bevel=0.002, segments=1, mat_idx=0)
    _bm_add_box(bm, (fd, fw, border), center=tuple(three_to_blender((art_x, art_y - fh * 0.5 + border * 0.5, art_z))), bevel=0.002, segments=1, mat_idx=0)
    _bm_add_box(bm, (fd, border, fh - 2.0 * border), center=tuple(three_to_blender((art_x, art_y, art_z - fw * 0.5 + border * 0.5))), bevel=0.002, segments=1, mat_idx=0)
    _bm_add_box(bm, (fd, border, fh - 2.0 * border), center=tuple(three_to_blender((art_x, art_y, art_z + fw * 0.5 - border * 0.5))), bevel=0.002, segments=1, mat_idx=0)
    # Recessed dark shadow backing + clean matte cotton-rag gallery paper mat
    _bm_add_box(bm, (0.008, fw - 2.0 * border, fh - 2.0 * border), center=tuple(three_to_blender((art_x - 0.006, art_y, art_z))), mat_idx=1)
    _bm_add_box(bm, (0.006, fw - 0.068, fh - 0.068), center=tuple(three_to_blender((art_x + 0.002, art_y, art_z))), mat_idx=2)
    # Layered minimalist Nordic geometric relief composition facing +X
    _bm_add_box(bm, (0.004, 0.20, 0.34), center=tuple(three_to_blender((art_x + 0.007, art_y - 0.04, art_z - 0.09))), mat_idx=3)
    _bm_add_cylinder(
        bm, 0.115, 0.115, 0.004,
        center=tuple(three_to_blender((art_x + 0.009, art_y + 0.08, art_z + 0.07))),
        rot=(0.0, math.radians(90), 0.0),
        segments=24, mat_idx=4,
    )
    _bm_add_box(bm, (0.004, 0.16, 0.12), center=tuple(three_to_blender((art_x + 0.008, art_y - 0.14, art_z + 0.11))), mat_idx=5)
    _bm_add_box(bm, (0.004, 0.014, 0.42), center=tuple(three_to_blender((art_x + 0.010, art_y + 0.02, art_z + 0.01))), mat_idx=6)

    # 2. 3 staggered-height beeswax pillar candles resting flush on North third of brass mantel (Y=1.415)
    candle_specs = [
        # (x_three, z_three, radius, height)
        (-3.498, 0.115, 0.021, 0.132),
        (-3.482, 0.168, 0.019, 0.094),
        (-3.504, 0.214, 0.017, 0.064),
    ]
    bm_wicks = bmesh.new()
    for cx, cz, cr, ch in candle_specs:
        # Thin blackened-steel drip plate flush on mantel (Y = 1.415..1.418)
        _bm_add_cylinder(
            bm, cr + 0.005, cr + 0.006, 0.003,
            center=tuple(three_to_blender((cx, mantel_y + 0.0015, cz))),
            segments=14, mat_idx=1,
        )
        # Beeswax pillar body
        _bm_add_cylinder(
            bm, cr, cr * 0.96, ch,
            center=tuple(three_to_blender((cx, mantel_y + 0.003 + ch * 0.5, cz))),
            segments=16, mat_idx=7,
        )
        # Tiny dark wick stem
        wick_base_y = mantel_y + 0.003 + ch
        _bm_add_cylinder(
            bm, 0.0014, 0.0012, 0.007,
            center=tuple(three_to_blender((cx, wick_base_y + 0.0035, cz))),
            segments=6, mat_idx=1,
        )
        # Warm glowing teardrop candle flame in Emissive_Mantel_Candles
        _bm_add_sphere(
            bm_wicks, (0.0048, 0.0048, 0.0115),
            center=tuple(three_to_blender((cx, wick_base_y + 0.014, cz))),
            u_segments=12, v_segments=8, mat_idx=0,
        )

    # 3. Matte ceramic sculptural vase resting flush on South third of brass mantel (Y=1.415)
    vx, vz = -3.494, 0.945
    # Sculpted multi-tiered Nordic stoneware amphora (total H=0.215m, max r=0.043m -> stays inside X[-3.537..-3.451])
    _bm_add_cylinder(bm, 0.028, 0.043, 0.088, center=tuple(three_to_blender((vx, mantel_y + 0.044, vz))), segments=24, bevel=0.004, mat_idx=8)
    _bm_add_cylinder(bm, 0.043, 0.018, 0.072, center=tuple(three_to_blender((vx, mantel_y + 0.088 + 0.036, vz))), segments=24, bevel=0.004, mat_idx=8)
    _bm_add_cylinder(bm, 0.018, 0.024, 0.055, center=tuple(three_to_blender((vx, mantel_y + 0.160 + 0.0275, vz))), segments=24, bevel=0.003, mat_idx=8)
    # 2 delicate curved botanical stems rising naturally from vase mouth
    stem_a = [
        three_to_blender((vx, mantel_y + 0.205, vz)),
        three_to_blender((vx + 0.012, mantel_y + 0.305, vz - 0.025)),
        three_to_blender((vx + 0.020, mantel_y + 0.385, vz - 0.055)),
    ]
    stem_b = [
        three_to_blender((vx, mantel_y + 0.205, vz)),
        three_to_blender((vx + 0.008, mantel_y + 0.290, vz + 0.028)),
        three_to_blender((vx + 0.014, mantel_y + 0.355, vz + 0.048)),
    ]
    for pts in (stem_a, stem_b):
        for p0, p1 in zip(pts, pts[1:]):
            _bm_add_tube(bm, p0, p1, 0.0024, segments=8, mat_idx=9)
        _bm_add_sphere(bm, (0.010, 0.006, 0.014), center=tuple(pts[-1]), u_segments=10, v_segments=6, mat_idx=9)

    decor_obj = _bmesh_to_object(bm, "Living_Mantel_Decor", mats, static_grp, smooth=True)
    _bmesh_to_object(bm_wicks, "Emissive_Mantel_Candles", [pal["emissive_candle"]], emissive_grp, smooth=True)
    emissives.append("Emissive_Mantel_Candles")
    return decor_obj


def _build_loft_sheer_curtains(
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Sheer softly pleated linen curtains flanking Win_Loft_South_Panoramic
    (X:[0.66, 1.02] and [3.78, 4.14], centered Z=0.212, Y:3.35-5.88), strictly clear
    of Prop_Loft_Blinds (Z=0.12) and exterior window mullions (Z>=0.235).
    """
    bm = bmesh.new()
    mats = [pal["curtain_sheer"], pal["steel_black"]]

    z_center = 0.212  # Strictly in 8.3cm pocket between blinds (<=0.152) and mullions (>=0.235)
    y_bot = 3.350     # 1cm clear above window sill (Y=3.34)
    y_top = 5.875     # Below ceiling track inside reveal (Y=5.90)

    # Slim matte-black ceiling curtain track tucked inside top window reveal
    _bm_add_box(
        bm, (3.48, 0.016, 0.014),
        center=tuple(three_to_blender((2.40, 5.886, z_center))),
        bevel=0.002, mat_idx=1,
    )

    # Build two manifold softly pleated sinusoidal sheer linen panels
    nx = 16
    ny = 12
    thick = 0.0032
    for panel_idx, (x0, x1) in enumerate(((0.66, 1.02), (3.78, 4.14))):
        front_grid: list[list[bmesh.types.BMVert]] = []
        back_grid: list[list[bmesh.types.BMVert]] = []
        phase = 0.0 if panel_idx == 0 else math.pi * 0.5
        for j in range(ny + 1):
            vf = j / ny  # 0 at bottom -> 1 at top rail
            wy = y_bot + vf * (y_top - y_bot)
            # Gentle gravity fullness toward bottom hem & crisp top pinch pleats
            pleat_amp = 0.0135 * (0.82 + 0.26 * (1.0 - vf))
            f_row: list[bmesh.types.BMVert] = []
            b_row: list[bmesh.types.BMVert] = []
            for i in range(nx + 1):
                uf = i / nx
                # Slight organic inward billow toward lower inner hem
                inward_edge = uf if panel_idx == 0 else (1.0 - uf)
                hem_flare = (1.0 - vf) * (1.0 - vf) * 0.012 * inward_edge * (1.0 if panel_idx == 0 else -1.0)
                wx = x0 + uf * (x1 - x0) + hem_flare
                pleat_z = pleat_amp * math.sin(uf * 4.5 * math.pi * 2.0 + phase + 0.35 * math.sin(vf * math.pi))
                wz = z_center + pleat_z
                f_row.append(bm.verts.new(three_to_blender((wx, wy, wz - thick * 0.5))))
                b_row.append(bm.verts.new(three_to_blender((wx, wy, wz + thick * 0.5))))
            front_grid.append(f_row)
            back_grid.append(b_row)

        # Front & back curtain faces
        for j in range(ny):
            for i in range(nx):
                f1 = bm.faces.new((front_grid[j][i], front_grid[j][i + 1], front_grid[j + 1][i + 1], front_grid[j + 1][i]))
                f2 = bm.faces.new((back_grid[j][i], back_grid[j + 1][i], back_grid[j + 1][i + 1], back_grid[j][i + 1]))
                f1.material_index = 0
                f2.material_index = 0
        # Watertight stitched hems (bottom, top, left, right)
        for i in range(nx):
            fb = bm.faces.new((front_grid[0][i], back_grid[0][i], back_grid[0][i + 1], front_grid[0][i + 1]))
            ft = bm.faces.new((front_grid[ny][i + 1], back_grid[ny][i + 1], back_grid[ny][i], front_grid[ny][i]))
            fb.material_index = 0
            ft.material_index = 0
        for j in range(ny):
            fl = bm.faces.new((front_grid[j + 1][0], back_grid[j + 1][0], back_grid[j][0], front_grid[j][0]))
            fr = bm.faces.new((front_grid[j][nx], back_grid[j][nx], back_grid[j + 1][nx], front_grid[j + 1][nx]))
            fl.material_index = 0
            fr.material_index = 0

    return _bmesh_to_object(bm, "Loft_Sheer_Curtains", mats, parent, smooth=True)


def _build_loft_nightstand_east_decor(
    ns_top_y: float,
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Open hardcover book with sculpted pages & ribbon bookmark plus ceramic tea mug
    resting flush on Loft_Nightstand_East (Y=3.78, strictly clear of Prop_Bedside_Lamp).
    """
    bm = bmesh.new()
    mats = [
        pal["book_charcoal"],   # 0 - hardcover boards
        pal["book_pages"],      # 1 - open cream pages
        pal["book_terracotta"], # 2 - bookmark ribbon
        pal["ceramic_stone"],   # 3 - ceramic mug
        pal["brass"],           # 4 - coaster
        pal["espresso_crema"],  # 5 - warm tea surface
    ]

    # 1. Open hardcover book at West-rear of Loft_Nightstand_East (X=3.555, Z=-2.805, strictly inside nightstand & clear of lamp)
    bx, bz = 3.555, -2.805
    yaw = math.radians(14.0)
    rot_z = Euler((0.0, 0.0, yaw), "XYZ").to_matrix()
    b_origin = three_to_blender((bx, ns_top_y, bz))

    def _book_pt(lx: float, ly: float, lz: float) -> tuple[float, float, float]:
        return tuple(b_origin + rot_z @ Vector((lx, ly, lz)))

    # Left & right open cloth hardcover boards resting flush on nightstand top (min_z = 0.000)
    _bm_add_box(bm, (0.088, 0.130, 0.004), center=_book_pt(-0.047, 0.0, 0.0044), rot=(0.0, math.radians(-3.0), yaw), bevel=0.001, segments=1, mat_idx=0)
    _bm_add_box(bm, (0.088, 0.130, 0.004), center=_book_pt(+0.047, 0.0, 0.0044), rot=(0.0, math.radians(+3.0), yaw), bevel=0.001, segments=1, mat_idx=0)
    # Spine bridge flush on nightstand (z: 0.000..0.005)
    _bm_add_box(bm, (0.016, 0.130, 0.005), center=_book_pt(0.0, 0.0, 0.0025), rot=(0.0, 0.0, yaw), mat_idx=0)
    # Sculpted subtly arched open left & right page blocks
    _bm_add_box(bm, (0.080, 0.122, 0.012), center=_book_pt(-0.043, 0.0, 0.0124), rot=(0.0, math.radians(-5.0), yaw), bevel=0.002, segments=1, mat_idx=1)
    _bm_add_box(bm, (0.080, 0.122, 0.012), center=_book_pt(+0.043, 0.0, 0.0124), rot=(0.0, math.radians(+5.0), yaw), bevel=0.002, segments=1, mat_idx=1)
    # Terracotta silk ribbon bookmark resting across spine & peeking out front edge
    _bm_add_box(bm, (0.008, 0.144, 0.002), center=_book_pt(0.004, -0.010, 0.0175), rot=(0.0, 0.0, yaw + math.radians(-6.0)), mat_idx=2)

    # 2. Ceramic tea mug on brushed-brass coaster at East corner of nightstand (X=3.855, Z=-2.705)
    mx, mz = 3.855, -2.705
    _bm_add_cylinder(bm, 0.040, 0.040, 0.004, center=tuple(three_to_blender((mx, ns_top_y + 0.002, mz))), segments=20, mat_idx=4)
    _bm_add_cylinder(bm, 0.028, 0.032, 0.076, center=tuple(three_to_blender((mx, ns_top_y + 0.004 + 0.038, mz))), segments=22, bevel=0.0025, mat_idx=3)
    _bm_add_cylinder(bm, 0.027, 0.027, 0.003, center=tuple(three_to_blender((mx, ns_top_y + 0.074, mz))), segments=20, mat_idx=5)
    mh0 = three_to_blender((mx + 0.029, ns_top_y + 0.024, mz))
    mh1 = three_to_blender((mx + 0.047, ns_top_y + 0.042, mz))
    mh2 = three_to_blender((mx + 0.030, ns_top_y + 0.062, mz))
    _bm_add_tube(bm, mh0, mh1, 0.0042, segments=8, mat_idx=3)
    _bm_add_tube(bm, mh1, mh2, 0.0042, segments=8, mat_idx=3)

    return _bmesh_to_object(bm, "Loft_Nightstand_East_Decor", mats, parent, smooth=True)


def _build_wellness_towel_rack_and_roller(
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, bpy.types.Object]:
    """Wellness Corner storytelling gear:
    1. Sleek wall-mounted blackened-steel towel bar with rolled charcoal waffle towels
       on Spine Wall ([0.76, 1.38, 1.18], clear of Spine Wall X=0.720 & corridors).
    2. Matte-slate ribbed EVA foam roller in blackened-steel & walnut cradle ([0.90, 0.28, 1.74]).
    """
    # 1. Wall-mounted towel rack on Spine Wall East face (X = 0.720 -> starts at X = 0.722)
    bm_tr = bmesh.new()
    tr_mats = [pal["steel_black"], pal["brass"], pal["towel_charcoal"]]
    rx, ry, rz = 0.76, 1.38, 1.18
    bar_len = 0.56  # Z: [0.90, 1.46]

    # Twin vertical wall-mounted blackened-steel mounting bars + 4 standoff arms
    for dz in (-bar_len * 0.44, +bar_len * 0.44):
        _bm_add_box(bm_tr, (0.008, 0.028, 0.30), center=tuple(three_to_blender((0.726, ry, rz + dz))), bevel=0.0015, mat_idx=0)
        for dy in (-0.11, +0.10):
            _bm_add_tube(
                bm_tr,
                three_to_blender((0.728, ry + dy, rz + dz)),
                three_to_blender((0.822, ry + dy, rz + dz)),
                0.0065, segments=10, mat_idx=0,
            )
            _bm_add_cylinder(
                bm_tr, 0.009, 0.009, 0.008,
                center=tuple(three_to_blender((0.824, ry + dy, rz + dz))),
                rot=(0.0, math.radians(90), 0.0),
                segments=12, mat_idx=1,
            )
    # Upper towel bar (Y = 1.48) + lower twin cradle rails (Y = 1.27) for rolled towels
    _bm_add_tube(bm_tr, three_to_blender((0.822, ry + 0.10, rz - bar_len * 0.5)), three_to_blender((0.822, ry + 0.10, rz + bar_len * 0.5)), 0.0075, segments=12, mat_idx=0)
    _bm_add_tube(bm_tr, three_to_blender((0.822, ry - 0.11, rz - bar_len * 0.5)), three_to_blender((0.822, ry - 0.11, rz + bar_len * 0.5)), 0.0065, segments=12, mat_idx=0)
    _bm_add_tube(bm_tr, three_to_blender((0.752, ry - 0.11, rz - bar_len * 0.5)), three_to_blender((0.752, ry - 0.11, rz + bar_len * 0.5)), 0.0065, segments=12, mat_idx=0)

    # 3 rolled charcoal waffle towels resting cleanly on lower cradle rails (oriented along Z? Or perpendicular along X? Along Z fits 2 bottom + 1 top nicely inside 0.11m depth!)
    roll_specs = [
        (0.785, ry - 0.068, rz - 0.11),
        (0.785, ry - 0.068, rz + 0.11),
        (0.782, ry + 0.005, rz),
    ]
    for tx, ty, tz in roll_specs:
        _bm_add_cylinder(
            bm_tr, 0.044, 0.044, 0.19,
            center=tuple(three_to_blender((tx, ty, tz))),
            rot=(math.radians(90), 0.0, 0.0),
            segments=20, bevel=0.008, mat_idx=2,
        )
    # Draped folded waffle hand towel hanging softly over upper bar (Z: 1.05..1.31)
    _bm_add_cylinder(
        bm_tr, 0.014, 0.014, 0.24,
        center=tuple(three_to_blender((0.822, ry + 0.102, rz + 0.02))),
        rot=(math.radians(90), 0.0, 0.0),
        segments=16, mat_idx=2,
    )
    _bm_add_box(
        bm_tr, (0.018, 0.24, 0.24),
        center=tuple(three_to_blender((0.822, ry - 0.02, rz + 0.02))),
        bevel=0.004, segments=2, mat_idx=2,
    )
    towel_obj = _bmesh_to_object(bm_tr, "Wellness_Towel_Rack", tr_mats, parent, smooth=True)

    # 2. Matte-slate EVA foam roller in blackened-steel & walnut vertical floor cradle ([0.90, 0.28, 1.74])
    floor_y = 0.28
    fx, fz = 0.90, 1.74
    bm_fr = bmesh.new()
    fr_mats = [pal["steel_black"], pal["walnut"], pal["brass"], pal["foam_slate"]]

    # Weighted blackened-steel & oiled-walnut circular floor cradle (r = 0.102m, flush at Y = 0.28m)
    _bm_add_cylinder(bm_fr, 0.102, 0.098, 0.018, center=tuple(three_to_blender((fx, floor_y + 0.009, fz))), segments=20, mat_idx=0)
    _bm_add_cylinder(bm_fr, 0.088, 0.088, 0.010, center=tuple(three_to_blender((fx, floor_y + 0.023, fz))), segments=20, mat_idx=1)
    # 3 vertical retainer struts + brushed-brass top keeper ring at Y = 0.50m
    for k in range(3):
        ang = k * (2.0 * math.pi / 3.0) + math.radians(30.0)
        px = fx + math.cos(ang) * 0.086
        pz = fz + math.sin(ang) * 0.086
        _bm_add_tube(bm_fr, three_to_blender((px, floor_y + 0.018, pz)), three_to_blender((px, floor_y + 0.24, pz)), 0.0055, segments=8, mat_idx=0)
    _bm_add_hollow_ring(
        bm_fr, 0.081, 0.091, 0.014,
        center=tuple(three_to_blender((fx, floor_y + 0.24, fz))),
        segments=20, mat_idx=2,
    )
    # Matte-slate ribbed hollow-core EVA foam roller standing upright inside cradle (Y: 0.308..0.788)
    roller_h = 0.48
    roller_y0 = floor_y + 0.028
    _bm_add_hollow_ring(
        bm_fr, 0.044, 0.070, roller_h,
        center=tuple(three_to_blender((fx, roller_y0 + roller_h * 0.5, fz))),
        segments=20, mat_idx=3,
    )
    # Subtle tactile circumferential EVA grip ribs along foam roller body
    for ri in range(6):
        ry_rib = roller_y0 + 0.068 + ri * 0.068
        _bm_add_hollow_ring(
            bm_fr, 0.069, 0.0735, 0.016,
            center=tuple(three_to_blender((fx, ry_rib, fz))),
            segments=20, mat_idx=3,
        )
    roller_obj = _bmesh_to_object(bm_fr, "Wellness_Foam_Roller", fr_mats, parent, smooth=True)
    return towel_obj, roller_obj


def _build_wellness_mat_and_stand(
    parent: bpy.types.Object,
    pal: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, bpy.types.Object, float, float]:
    """Build Wellness Corner matte-charcoal rubber training mat and sleek steel plant stand.
    (The wall mirror is upgraded into interactive Prop_Wellness_Mirror.)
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

    # 2. Minimalist blackened-steel plant stand in NE Wellness corner (X=3.88, Z=0.78)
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

    return mat_obj, stand_obj, mat_top_y, stand_top_y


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
# v2 CC0 Fallback Builders (used ONLY if a v3 sculpt_*.py module is absent)
# ---------------------------------------------------------------------------


def _build_living_v2_fallback(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    assets_dir: str,
    props: dict[str, bpy.types.Object],
    furniture: list[str],
    emissives: list[str],
) -> None:
    """v2 Living & Hearth fallback when `sculpt_living.py` is not present."""
    static_grp = groups["Cabin_Static"]
    emissive_grp = groups["Lights_Emissive"]
    ground_y = float(layout["architecture"]["groundFloorY"])  # 0.28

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

    # Living Fireplace Mantel artwork, 3 beeswax pillar candles (Emissive_Mantel_Candles) & matte ceramic vase
    obj = _build_living_mantel_decor(groups, pal, emissives)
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

    # HERO PROP #1: Prop_Vinyl_Player (spinning Prop_Vinyl_Platter + pivoted Prop_Vinyl_Tonearm)
    props["Prop_Vinyl_Player"] = _build_prop_vinyl_player(layout, groups, pal, emissives)

    # HERO PROP #2: Prop_Espresso_Bar (North wall walnut coffee bar beside vinyl console)
    props["Prop_Espresso_Bar"] = _build_prop_espresso_bar(layout, groups, pal, emissives)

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

    # Tall potted fiddle-leaf houseplant relocated cleanly east of Espresso Bar ([-0.92, 0.28, -2.66])
    obj = import_cc0_asset(
        assets_dir, "quaternius/Houseplant_1.glb", "Living_Houseplant_Tall", static_grp, pal,
        target_dims_blender=(0.42, 0.42, 0.98),
        location_three=(-0.92, ground_y, -2.66),
        rot_z=math.radians(18.0),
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


def _build_rooms_v2_fallback(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    assets_dir: str,
    props: dict[str, bpy.types.Object],
    furniture: list[str],
    emissives: list[str],
) -> None:
    """v2 Study, Loft Bedroom & Wellness fallback when `sculpt_rooms.py` is not present."""
    static_grp = groups["Cabin_Static"]
    arch = layout["architecture"]
    ground_y = float(arch["groundFloorY"])  # 0.28
    loft_y = float(arch["loftFloorY"])      # 3.28

    # --- STUDY & WORKBENCH (floor Y = 0.28m) ---
    desk_top_y = 1.03
    obj = import_cc0_asset(
        assets_dir, "kenney/desk.glb", "Study_Walnut_Desk", static_grp, pal,
        target_dims_blender=(2.00, 0.84, desk_top_y - ground_y),
        location_three=(3.68, ground_y, -1.40),
        rot_z=-math.pi * 0.5,
        material_overrides={"wood": pal["walnut"], "metal": pal["brass"]},
    )
    furniture.append(obj.name)

    obj = import_cc0_asset(
        assets_dir, "kenney/chairDesk.glb", "Study_Desk_Chair", static_grp, pal,
        target_dims_blender=(0.56, 0.58, 0.92),
        location_three=(2.84, ground_y, -1.40),
        rot_z=math.pi * 0.5 + math.radians(8.0),
        material_overrides={"carpet": pal["boucle_charcoal"], "metalmedium": pal["steel_black"]},
        smooth=True,
    )
    furniture.append(obj.name)

    shelf_h = 2.20
    obj = import_cc0_asset(
        assets_dir, "quaternius/Bookshelf.glb", "Study_Bookshelf", static_grp, pal,
        target_dims_blender=(1.40, 0.38, shelf_h),
        location_three=(2.40, ground_y, -2.75),
        rot_z=0.0,
        material_overrides={"white": pal["walnut_deep"]},
    )
    furniture.append(obj.name)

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

    obj = _build_study_desk_accents(desk_top_y, static_grp, pal)
    furniture.append(obj.name)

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

    obj = import_cc0_asset(
        assets_dir, "kenney/pottedPlant.glb", "Study_Corner_Plant", static_grp, pal,
        uniform_height=0.92,
        location_three=(3.84, ground_y, -0.02),
        material_overrides={"wood": pal["ceramic_dark"], "wooddark": pal["soil"], "plant": pal["botanical"]},
        smooth=True,
    )
    furniture.append(obj.name)

    props["Prop_Study_PC"] = _build_prop_study_pc(layout, groups, pal, emissives)
    props["Prop_Desk_Lamp"] = _build_prop_desk_lamp(layout, groups, pal, emissives)
    props["Prop_Wall_Clock"] = _build_prop_wall_clock(layout, groups, pal)

    # --- LOFT BEDROOM (floor Y = 3.28m) ---
    loft_rug_h = 0.018
    obj = import_cc0_asset(
        assets_dir, "quaternius/Carpet_Round.glb", "Loft_Round_Carpet", static_grp, pal,
        target_dims_blender=(2.20, 2.20, loft_rug_h),
        location_three=(2.40, loft_y, -1.65),
        material_overrides={"lightorange": pal["rug_cream"], "darkred": pal["rug_border"]},
        smooth=True,
    )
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

    obj = _build_loft_nightstand_east_decor(ns_top_y, static_grp, pal)
    furniture.append(obj.name)

    obj = _build_loft_sheer_curtains(static_grp, pal)
    furniture.append(obj.name)

    props["Prop_Bedside_Lamp"] = _build_prop_bedside_lamp(layout, groups, pal, emissives)
    props["Prop_Pill_Box"] = _build_prop_pill_box(layout, groups, pal, emissives)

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

    # --- WELLNESS & GEAR CORNER (floor Y = 0.28m) ---
    mat_obj, stand_obj, mat_top_y, stand_top_y = _build_wellness_mat_and_stand(static_grp, pal)
    furniture.extend([mat_obj.name, stand_obj.name])

    towel_obj, roller_obj = _build_wellness_towel_rack_and_roller(static_grp, pal)
    furniture.extend([towel_obj.name, roller_obj.name])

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

    obj = import_cc0_asset(
        assets_dir, "kenney/plantSmall2.glb", "Wellness_Potted_Plant", static_grp, pal,
        uniform_height=0.38,
        location_three=(3.88, stand_top_y, 0.78),
        material_overrides={"wood": pal["ceramic_dark"], "plant": pal["botanical"]},
        smooth=True,
    )
    furniture.append(obj.name)

    props["Prop_Wellness_Mirror"] = _build_prop_wellness_mirror(layout, groups, pal, emissives)
    props["Prop_Dumbbells"] = _build_prop_dumbbells(layout, groups, pal)


def _build_outdoor_v2_fallback(
    layout: dict[str, Any],
    groups: dict[str, bpy.types.Object],
    pal: dict[str, bpy.types.Material],
    assets_dir: str,
    props: dict[str, bpy.types.Object],
    furniture: list[str],
    emissives: list[str],
) -> None:
    """v2 Upper Terrace & Front Deck fallback when `sculpt_outdoor.py` is not present."""
    static_grp = groups["Cabin_Static"]
    arch = layout["architecture"]
    loft_y = float(arch["loftFloorY"])                   # 3.28
    deck_y = float(arch["floors"]["deckFront"]["topY"])  # 0.24

    # --- UPPER WALK-OUT ROOF TERRACE (Y = 3.28m) ---
    props["Prop_Terrace_Tub"] = _build_prop_terrace_tub(layout, groups, pal, emissives)

    obj = import_cc0_asset(
        assets_dir, "kenney/loungeChair.glb", "Terrace_Lounge_Chair", static_grp, pal,
        target_dims_blender=(0.74, 0.72, 0.76),
        location_three=(-2.12, loft_y, -0.92),
        rot_z=math.radians(-18.0),
        material_overrides={"wood": pal["teak_charred"], "carpet": pal["linen_oatmeal"]},
        smooth=True,
    )
    furniture.append(obj.name)

    obj = _build_terrace_side_table(static_grp, pal)
    furniture.append(obj.name)

    # --- DECK & GARDEN FURNITURE (deck top Y = 0.24m) ---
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

    obj = _build_deck_table_lantern(deck_tbl_x, deck_y + deck_tbl_h, deck_tbl_z, groups, pal, emissives)
    furniture.append(obj.name)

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

    props["Prop_Weather_Station"] = _build_prop_weather_station(layout, groups, pal, emissives)


# ---------------------------------------------------------------------------
# Public Entrypoint (Modular v3 Orchestrator + Seamless v2 Fallback)
# ---------------------------------------------------------------------------


def _try_import_sculptor(module_name: str) -> Any | None:
    """Import a sibling v3 `sculpt_*.py` module if present; raise on internal errors."""
    script_dir = str(Path(__file__).resolve().parent)
    if script_dir not in sys.path:
        sys.path.insert(0, script_dir)
    try:
        return __import__(module_name)
    except ModuleNotFoundError as exc:
        if exc.name == module_name:
            return None
        raise


def build_interior(layout: dict[str, Any], groups: dict[str, bpy.types.Object], assets_dir: str) -> dict[str, Any]:
    """Assemble cohesive Dark Nordic Luxury interior furnishings, storytelling details,
    512px micro-PBR shaders, and all 11 interactive interior/terrace/deck hero props
    into the canonical structural groups.

    Delegates Living, Study/Loft/Wellness, and Outdoor Terrace/Deck construction to
    `sculpt_living`, `sculpt_rooms`, and `sculpt_outdoor` whenever present, falling
    back cleanly to v2 builders only for any missing module in isolated worktrees.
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
    existing_objs_before = set(bpy.context.scene.objects)

    pal = build_material_palette()
    furniture: list[str] = []
    emissives: list[str] = []
    props_map: dict[str, bpy.types.Object] = {}
    sculptors_used: list[str] = []

    delegates = (
        ("sculpt_living", "build_living_sculpted_furniture", _build_living_v2_fallback),
        ("sculpt_rooms", "build_rooms_sculpted_furniture", _build_rooms_v2_fallback),
        ("sculpt_outdoor", "build_outdoor_sculpted_furniture", _build_outdoor_v2_fallback),
    )

    for mod_name, fn_name, fallback_fn in delegates:
        mod = _try_import_sculptor(mod_name)
        builder_fn = getattr(mod, fn_name, None) if mod is not None else None
        if callable(builder_fn):
            before_mod = set(bpy.context.scene.objects)
            print(f"[build_interior] Delegating to v3 {mod_name}.{fn_name}()...")
            builder_fn(layout, groups, pal, props_map, emissives)
            sculptors_used.append(mod_name)
            for o in bpy.context.scene.objects:
                if o not in before_mod and o.parent == static_grp and o.name not in props_map and not o.name.startswith("Prop_"):
                    furniture.append(o.name)
        else:
            print(f"[build_interior] {mod_name}.py not found; using v2 fallback.")
            fallback_fn(layout, groups, pal, assets_dir, props_map, furniture, emissives)

    bpy.context.view_layer.update()

    # Normalize props dict to JSON-serializable node names while supporting Object or str entries
    props_created: dict[str, str] = {
        k: (v.name if hasattr(v, "name") else str(v))
        for k, v in props_map.items()
    }

    # Compute telemetry stats strictly across objects created by build_interior()
    all_created: list[bpy.types.Object] = [
        o for o in bpy.context.scene.objects if o not in existing_objs_before
    ]

    # Ensure any Emissive_* mesh created by a sculptor is represented once in emissives
    emissives_dedup: list[str] = []
    seen_em: set[str] = set()
    for em_name in emissives:
        if em_name not in seen_em:
            seen_em.add(em_name)
            emissives_dedup.append(em_name)
    for o in all_created:
        if o.name.startswith("Emissive_") and o.name not in seen_em:
            seen_em.add(o.name)
            emissives_dedup.append(o.name)

    tri_count = 0
    for o in all_created:
        if o.type == "MESH" and o.data is not None:
            tri_count += sum(max(0, len(p.vertices) - 2) for p in o.data.polygons)

    return {
        "props": props_created,
        "furniture": furniture,
        "emissives": emissives_dedup,
        "materials": sorted(m.name for m in pal.values()),
        "sculptors": sculptors_used,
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


def _box_inside(inner_min: list[float], inner_max: list[float], outer_min: list[float], outer_max: list[float], eps: float = 0.004) -> bool:
    return (
        inner_min[0] >= outer_min[0] - eps
        and inner_max[0] <= outer_max[0] + eps
        and inner_min[1] >= outer_min[1] - eps
        and inner_max[1] <= outer_max[1] + eps
        and inner_min[2] >= outer_min[2] - eps
        and inner_max[2] <= outer_max[2] + eps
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

    # 1. Verify all 11 required interior/terrace/deck Prop_* objects exist at exact pivots
    expected_prop_fallbacks: dict[str, tuple[float, float, float]] = {
        "Prop_Vinyl_Player": (-3.05, 1.09, -2.67),
        "Prop_Espresso_Bar": (-1.62, 1.06, -2.69),
        "Prop_Study_PC": (3.82, 1.38, -1.40),
        "Prop_Desk_Lamp": (3.78, 1.48, -2.18),
        "Prop_Wall_Clock": (0.745, 1.88, -0.68),
        "Prop_Bedside_Lamp": (3.68, 3.98, -2.66),
        "Prop_Pill_Box": (1.26, 3.84, -2.76),
        "Prop_Terrace_Tub": (-3.44, 3.28, -2.22),
        "Prop_Wellness_Mirror": (3.10, 1.90, 0.538),
        "Prop_Dumbbells": (3.05, 0.72, 0.71),
        "Prop_Weather_Station": (-4.55, 1.52, 4.55),
    }
    errors: list[str] = []
    for pname, fallback_piv in expected_prop_fallbacks.items():
        obj = bpy.data.objects.get(pname)
        if obj is None:
            errors.append(f"Missing required prop object: {pname}")
            continue
        expected_piv = _get_prop_pivot(layout, pname, fallback_piv)
        actual_three = blender_to_three(obj.matrix_world.translation)
        dist = math.sqrt(sum((a - b) ** 2 for a, b in zip(actual_three, expected_piv)))
        if dist > 1e-3:
            errors.append(f"{pname} pivot mismatch: expected={expected_piv}, actual={actual_three} (err={dist:.4f}m)")

    # 2. Verify required animated child, water & emissive node names
    required_nodes = [
        "Prop_Vinyl_Platter",
        "Prop_Vinyl_Tonearm",
        "Emissive_Vinyl_LED",
        "Emissive_Espresso_LED",
        "Emissive_PC_Screen_L",
        "Emissive_PC_Screen_R",
        "Emissive_Desk_Lamp",
        "Clock_Hand_Hour",
        "Clock_Hand_Minute",
        "Clock_Hand_Second",
        "Emissive_Bedside_Globe",
        "Prop_Pill_Box_Lid",
        "Emissive_Pill_LED",
        "Terrace_Tub_Water",
        "Emissive_Tub_LED",
        "Emissive_Wellness_Halo",
        "Emissive_Mantel_Candles",
        "Prop_Weather_Anemometer",
        "Emissive_Weather_Ring",
        "Emissive_Floor_Lamp_Bulb",
    ]
    for nname in required_nodes:
        if bpy.data.objects.get(nname) is None:
            errors.append(f"Missing required child/emissive node: {nname}")

    # 2b. Verify 512px 6-bit quantized Tex_* micro-maps exist, are packed & Non-Color
    expected_micro_tex = [
        "Tex_BoucleFabric_Normal",
        "Tex_BoucleFabric_Rough",
        "Tex_WoolRug_Normal",
        "Tex_WoolRug_Rough",
        "Tex_WalnutInterior_Normal",
        "Tex_WalnutInterior_Rough",
        "Tex_BrushedBrass_Normal",
        "Tex_BrushedBrass_Rough",
    ]
    for tname in expected_micro_tex:
        img = bpy.data.images.get(tname)
        if img is None:
            errors.append(f"Missing 512px micro-texture: {tname}")
        else:
            if tuple(img.size) != (512, 512):
                errors.append(f"Micro-texture {tname} size {tuple(img.size)} != (512, 512)")
            if img.colorspace_settings.name != "Non-Color":
                errors.append(f"Micro-texture {tname} colorspace {img.colorspace_settings.name} != Non-Color")
            if img.packed_file is None:
                errors.append(f"Micro-texture {tname} is not packed")

    # 2b2. Verify calibrated v3 luxury materials exist in palette
    expected_v3_mats = [
        "Mat_Mirror_Reflective",
        "Mat_Int_Honed_Travertine",
        "Mat_Int_Saddle_Leather",
        "Mat_Int_Terracotta_Ribbed",
        "Mat_Int_Teak_Outdoor",
        "Mat_Int_Chrome_Steel",
        "Mat_Int_Porcelain_White",
        "Mat_Int_Foliage_Indoor",
    ]
    for mname in expected_v3_mats:
        if bpy.data.materials.get(mname) is None:
            errors.append(f"Missing calibrated v3 material: {mname}")

    # 2c. Verify Prop_Vinyl_Tonearm swing math (-22 deg around +Z_bl / +Y_three lands on LP groove)
    arm_obj = bpy.data.objects.get("Prop_Vinyl_Tonearm")
    if arm_obj is not None:
        if arm_obj.parent is None or arm_obj.parent.name != "Prop_Vinyl_Player":
            errors.append("Prop_Vinyl_Tonearm must be a direct child of Prop_Vinyl_Player")
        # Lowest-Y vertex in local arm coords is headshell/stylus tip
        tip_local = min((v.co.copy() for v in arm_obj.data.vertices), key=lambda p: p.y)
        gx, gy = arm_obj.location.x, arm_obj.location.y
        rest_r = math.hypot(gx + tip_local.x, gy + tip_local.y)
        ang = math.radians(-22.0)
        rx = tip_local.x * math.cos(ang) - tip_local.y * math.sin(ang)
        ry = tip_local.x * math.sin(ang) + tip_local.y * math.cos(ang)
        play_r = math.hypot(gx + rx, gy + ry)
        if rest_r <= 0.155:
            errors.append(f"Prop_Vinyl_Tonearm rest tip overlaps platter: rest_r={rest_r:.3f}m <= 0.155m")
        if not (0.060 <= play_r <= 0.146):
            errors.append(f"Prop_Vinyl_Tonearm -22 deg swing misses LP groove [0.060..0.146]: play_r={play_r:.3f}m")

    # 2d. Verify Terrace_Tub_Water elevation (Y=3.80m) & clean centered [0,1] UV0
    water_obj = bpy.data.objects.get("Terrace_Tub_Water")
    if water_obj is not None:
        wbb = _world_aabb_three(water_obj)
        if wbb is None or abs(wbb[0][1] - 3.80) > 0.002 or abs(wbb[1][1] - 3.80) > 0.002:
            errors.append(f"Terrace_Tub_Water elevation mismatch: {wbb}")
        uv_l = water_obj.data.uv_layers.get("UVMap")
        if uv_l is None:
            errors.append("Terrace_Tub_Water missing UVMap")
        else:
            us = [d.uv.x for d in uv_l.data]
            vs = [d.uv.y for d in uv_l.data]
            if min(us) < -1e-4 or max(us) > 1.0001 or min(vs) < -1e-4 or max(vs) > 1.0001:
                errors.append(f"Terrace_Tub_Water UVMap out of [0,1]: u=[{min(us):.3f},{max(us):.3f}] v=[{min(vs):.3f},{max(vs):.3f}]")

    # 2e. Verify Loft_Sheer_Curtains strictly clear of Prop_Loft_Blinds (Z=0.12, spans <=0.152) and mullions (>=0.235)
    curtain_obj = bpy.data.objects.get("Loft_Sheer_Curtains")
    if curtain_obj is not None:
        cbb = _world_aabb_three(curtain_obj)
        if cbb is not None and (cbb[0][2] < 0.165 or cbb[1][2] > 0.234):
            errors.append(f"Loft_Sheer_Curtains Z=[{cbb[0][2]:.3f}..{cbb[1][2]:.3f}] violates clear reveal pocket [0.165..0.234]")

    # 3. Verify zero wall clipping (testing against solid wall boxes minus declared openings)
    wall_entries: list[tuple[str, list[float], list[float], list[dict[str, Any]]]] = []
    for wall in layout["architecture"]["walls"]:
        wall_entries.append((wall["id"], list(wall["box"]["min"]), list(wall["box"]["max"]), wall.get("openings", [])))
    chim = layout["architecture"]["chimney"]
    wall_entries.append(("Chimney_Hearth", chim["hearthBaseBox"]["min"], chim["hearthBaseBox"]["max"], []))
    wall_entries.append(("Chimney_Firebox", chim["fireboxBox"]["min"], chim["fireboxBox"]["max"], []))
    wall_entries.append(("Chimney_Flue", chim["flueBox"]["min"], chim["flueBox"]["max"], []))

    # Check every mesh for UVMap and NaNs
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

    # Check solid wall / chimney / stair clipping
    for obj in checked_objs:
        bb = _world_aabb_three(obj)
        if bb is None:
            continue
        omin, omax = bb
        for wid, wmin, wmax, openings in wall_entries:
            if _box_overlap(omin, omax, wmin, wmax, eps=0.008):
                # Compute intersection box; permit only if strictly inside a declared wall opening
                ix_min = [max(omin[k], wmin[k]) for k in range(3)]
                ix_max = [min(omax[k], wmax[k]) for k in range(3)]
                in_opening = any(
                    _box_inside(ix_min, ix_max, op["min"], op["max"], eps=0.004)
                    for op in openings
                )
                if not in_opening:
                    errors.append(
                        f"Wall/Chimney clip: {obj.name} ({[round(x,2) for x in omin]}..{[round(x,2) for x in omax]}) "
                        f"clips {wid} ({wmin}..{wmax})"
                    )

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

    # 5. Verify zero floating objects on primary floor-standing, counter, mantel & table-mounted items
    expected_bottoms = {
        "Living_Area_Rug": 0.28,
        "Living_Sectional_Sofa": 0.295,
        "Living_Coffee_Table": 0.295,
        "Living_Mantel_Decor": 1.415,
        "Living_Vinyl_Console": 0.28,
        "Living_Speaker_West": 0.28,
        "Living_Speaker_East": 0.28,
        "Living_Floor_Lamp": 0.28,
        "Living_Houseplant_Tall": 0.28,
        "Living_Houseplant_Corner": 0.28,
        "Prop_Vinyl_Player": 1.06,
        "Prop_Espresso_Bar": 0.28,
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
        "Loft_Nightstand_East_Decor": 3.78,
        "Prop_Bedside_Lamp": 3.78,
        "Prop_Pill_Box": 3.78,
        "Loft_Ledge_Console": 3.28,
        "Prop_Terrace_Tub": 3.28,
        "Terrace_Lounge_Chair": 3.28,
        "Terrace_Side_Table": 3.28,
        "Wellness_Training_Mat": 0.28,
        "Wellness_Workout_Bench": 0.295,
        "Wellness_Plant_Stand": 0.28,
        "Wellness_Potted_Plant": 0.56,
        "Wellness_Foam_Roller": 0.28,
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

    # 6. Verify footprint alignment for major furniture pieces & new v2 floor props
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
        # Handle pre-merge v1 cabin_layout.json gracefully for relocated Terrace_Lounge_Chair
        fmin, fmax = list(fp["min"]), list(fp["max"])
        if fp["id"] == "Furn_Terrace_LoungeChair" and fmin[0] < -3.0:
            fmin, fmax = [-2.62, 3.28, -1.42], [-1.62, 4.08, -0.42]
        obj = bpy.data.objects.get(oname)
        bb = _world_aabb_three(obj) if obj else None
        if bb is None:
            continue
        omin, omax = bb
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

    # Explicitly verify new v2 Prop_Espresso_Bar and Prop_Terrace_Tub footprints
    v2_footprints = {
        "Prop_Espresso_Bar": ([-2.00, 0.28, -2.94], [-1.24, 1.48, -2.44]),
        "Prop_Terrace_Tub": ([-3.96, 3.28, -2.74], [-2.92, 4.05, -1.70]),
    }
    for pname, (fmin, fmax) in v2_footprints.items():
        obj = bpy.data.objects.get(pname)
        bb = _world_aabb_three(obj) if obj else None
        if bb is not None:
            omin, omax = bb
            tol = 0.06
            if (
                omin[0] < fmin[0] - tol
                or omax[0] > fmax[0] + tol
                or omin[2] < fmin[2] - tol
                or omax[2] > fmax[2] + tol
            ):
                errors.append(
                    f"v2 Footprint overflow: {pname} XZ=[{omin[0]:.2f}..{omax[0]:.2f}, {omin[2]:.2f}..{omax[2]:.2f}] "
                    f"exceeds XZ=[{fmin[0]:.2f}..{fmax[0]:.2f}, {fmin[2]:.2f}..{fmax[2]:.2f}]"
                )

    # 7. Verify non-overlapping pairs among floor-standing furniture (excluding rug/mat/surface & wall-mounted decor)
    non_floor_objs = [
        o for o in checked_objs
        if o.name not in (
            "Living_Area_Rug",
            "Loft_Round_Carpet",
            "Wellness_Training_Mat",
            "Living_Sofa_Pillows",
            "Living_Sofa_Throw",
            "Living_CoffeeTable_Decor",
            "Living_Mantel_Decor",
            "Emissive_Mantel_Candles",
            "Study_Acoustic_Slat_Wall",
            "Study_Desk_And_Wall_Decor",
            "Study_Bookshelf_Decor",
            "Study_Bookshelf_Stack_Top",
            "Study_Keyboard",
            "Study_Mouse",
            "Loft_Headboard_Slat_Wall",
            "Loft_Console_Laptop",
            "Loft_Console_Books",
            "Loft_Nightstand_East_Decor",
            "Loft_Sheer_Curtains",
            "Wellness_Towel_Rack",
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
                sofa_meshes = [sofa_obj] if sofa_obj.type == "MESH" else [
                    c for c in sofa_obj.children_recursive if c.type == "MESH"
                ]
                hit = False
                for sm in sofa_meshes:
                    mw = sm.matrix_world
                    for v in sm.data.vertices:
                        tx, ty, tz = blender_to_three(mw @ v.co)
                        if ct_min[0] + 0.01 < tx < ct_max[0] - 0.01 and ct_min[2] + 0.01 < tz < ct_max[2] - 0.01:
                            hit = True
                            break
                    if hit:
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
    print(f"Sculptors active:  {result['sculptors'] or ['<v2-fallback>']}")
    print(f"Objects created:   {result['object_count']}")
    print(f"Triangles total:   {result['triangle_count']}")
    print(f"Materials count:   {len(result['materials'])}")
    print(f"Hero Props (11):   {sorted(result['props'].keys())}")
    print(f"Emissive Nodes:    {result['emissives']}")
    print(f"Smoke GLB size:    {glb_size / 1024.0:.1f} KB")

    if errors:
        print("ERRORS FOUND:")
        for e in errors:
            print(f"  - {e}")
        raise SystemExit(1)

    print("ALL CHECKS PASSED: 11/11 exact pivots, 8/8 512px 6-bit micro-maps, 0 floating objects, 0 overlaps, clean GLB export!")


if __name__ == "__main__":
    _run_self_test()
