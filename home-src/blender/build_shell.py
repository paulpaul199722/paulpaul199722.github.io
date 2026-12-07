"""Architectural shell builder for the Modern Nordic Dark-Timber & Glass Cabin.

Generates the permanent architectural shell, beveled obsidian diorama plinth,
stone foundation, dual-finish walls (Shou Sugi Ban charred timber exterior with
modeled plank grooves + warm oiled Nordic honey-cedar interior), floor-to-ceiling
anodized mullions & tinted glass, double-height basalt fireplace & chimney,
floating L-turn walnut stairs, cantilevered slatted deck & illuminated stone steps,
detachable sloped standing-seam roof with recessed soffit downlights, and
interactive architectural props with exact pivot origins from `cabin_layout.json`.

Coordinate mapping:
    Three.js (x, y, z) [+Y up, +X right, +Z front]
    -> Blender (x, -z, y) [+Z up, +X right, -Y front]
    glTF export uses `export_yup=True`, mapping back identically to Three.js.

Public entrypoint:
    build_shell(layout: dict, groups: dict) -> dict
"""

from __future__ import annotations

import math
from typing import Callable, Dict, List, Optional, Sequence, Tuple

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector


# ---------------------------------------------------------------------------
# Coordinate & Slope Helpers
# ---------------------------------------------------------------------------


def t2b(pt: Sequence[float]) -> Vector:
    """Map Three.js (x, y, z) to Blender (x, -z, y)."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def box_t2b(mn: Sequence[float], mx: Sequence[float]) -> Tuple[Vector, Vector]:
    """Map a Three.js AABB [min, max] to Blender [bmin, bmax]."""
    bmin = Vector((float(mn[0]), -float(mx[2]), float(mn[1])))
    bmax = Vector((float(mx[0]), -float(mn[2]), float(mx[1])))
    return bmin, bmax


def roof_soffit_y(layout: dict, three_z: float) -> float:
    """Evaluate the exact Three.js Y elevation of the sloped roof soffit at Z."""
    sp = layout["architecture"]["roof"]["slopePlane"]
    return float(sp["soffitBaseY"]) + (float(three_z) - float(sp["referenceZ"])) * float(
        sp["slopePerMeterZ"]
    )


def get_prop_spec(layout: dict, node_name: str) -> dict:
    """Look up a prop definition in layout['props'] by exact nodeName."""
    for prop in layout.get("props", []):
        if prop.get("nodeName") == node_name:
            return prop
    raise KeyError(f"Prop '{node_name}' not found in layout['props']")


def _ensure_mat_nodes(mat: bpy.types.Material) -> bpy.types.NodeTree:
    """Blender 5.3-safe material node_tree guard."""
    if not mat.node_tree:
        mat.use_nodes = True
    return mat.node_tree


def _link_to_parent_collection(obj: bpy.types.Object, parent: Optional[bpy.types.Object]) -> None:
    """Link object into parent's collection (or active scene collection)."""
    target_col = None
    if parent is not None and parent.users_collection:
        target_col = parent.users_collection[0]
    if target_col is None:
        target_col = bpy.context.scene.collection
    if obj.name not in target_col.objects:
        target_col.objects.link(obj)


# ---------------------------------------------------------------------------
# Procedural Packed PBR Textures (Cycles + Three.js glTF compatible)
# ---------------------------------------------------------------------------


def _height_to_normal_rgba(height: np.ndarray, strength: float = 2.0) -> np.ndarray:
    """Convert a tileable [0, 1] 2D height field into tangent-space RGBA normal map."""
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 0.5 * strength
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 0.5 * strength
    nx = -dx
    ny = -dy
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    rgba = np.empty((height.shape[0], height.shape[1], 4), dtype=np.float32)
    rgba[:, :, 0] = np.clip(nx * inv_len * 0.5 + 0.5, 0.0, 1.0)
    rgba[:, :, 1] = np.clip(ny * inv_len * 0.5 + 0.5, 0.0, 1.0)
    rgba[:, :, 2] = np.clip(nz * inv_len * 0.5 + 0.5, 0.0, 1.0)
    rgba[:, :, 3] = 1.0
    return rgba


def _smooth_tile_noise(
    h: int, w: int, fy: int, fx: int, rng: np.random.Generator
) -> np.ndarray:
    """Generate smooth tileable periodic 2D value noise via Fourier harmonics."""
    yy = np.linspace(0.0, 2.0 * np.pi, h, endpoint=False)[:, None]
    xx = np.linspace(0.0, 2.0 * np.pi, w, endpoint=False)[None, :]
    acc = np.zeros((h, w), dtype=np.float32)
    amp_sum = 0.0
    for ky in range(1, fy + 1):
        for kx in range(1, fx + 1):
            amp = 1.0 / math.sqrt(ky * ky + kx * kx)
            p1 = float(rng.uniform(0.0, 2.0 * np.pi))
            p2 = float(rng.uniform(0.0, 2.0 * np.pi))
            acc += amp * np.sin(ky * yy + p1) * np.cos(kx * xx + p2)
            amp_sum += amp
    if amp_sum > 0:
        acc /= amp_sum
    mn, mx = float(acc.min()), float(acc.max())
    if mx > mn:
        acc = (acc - mn) / (mx - mn)
    return acc


def _pack_rgba_image(name: str, rgba: np.ndarray, colorspace: str = "sRGB") -> bpy.types.Image:
    """Create and pack an RGBA bpy.data.images datablock from a float32 (H, W, 4) array."""
    h, w, _ = rgba.shape
    img = bpy.data.images.new(name=name, width=w, height=h, alpha=(colorspace == "sRGB"))
    img.colorspace_settings.name = colorspace
    img.pixels.foreach_set(np.ascontiguousarray(rgba, dtype=np.float32).ravel())
    img.pack()
    return img


def _srgb_to_linear(c: Tuple[float, float, float]) -> Tuple[float, float, float]:
    """Convert sRGB triple in [0,1] to linear RGB."""
    out = []
    for v in c:
        if v <= 0.04045:
            out.append(v / 12.92)
        else:
            out.append(((v + 0.055) / 1.055) ** 2.4)
    return (out[0], out[1], out[2])


def _make_wood_textures(
    prefix: str,
    color_a_srgb: Tuple[float, float, float],
    color_b_srgb: Tuple[float, float, float],
    groove_srgb: Tuple[float, float, float],
    rough_min: float,
    rough_max: float,
    plank_rows: int,
    normal_strength: float,
    seed: int,
    w: int = 128,
    h: int = 128,
    make_aux: bool = True,
) -> Tuple[bpy.types.Image, Optional[bpy.types.Image], Optional[bpy.types.Image]]:
    """Synthesize lean seamless horizontal wood plank textures (PNG-friendly band-limited grain)."""
    rng = np.random.default_rng(seed)
    yy = np.linspace(0.0, 1.0, h, endpoint=False)[:, None]
    xx = np.linspace(0.0, 1.0, w, endpoint=False)[None, :]

    # Band-limited smooth anisotropic wood grain running horizontally along U (xx)
    low = _smooth_tile_noise(h, w, 4, 2, rng)
    mid = _smooth_tile_noise(h, w, 9, 3, rng)

    ring_phase = (yy * (plank_rows * 4.5) + low * 1.35 + mid * 0.40) * (2.0 * np.pi)
    grain = 0.5 + 0.36 * np.sin(ring_phase) + 0.14 * np.sin(ring_phase * 2.2 + mid * 1.8)
    grain = np.clip(grain, 0.0, 1.0)

    # Plank seams & per-plank subtle tonal variation
    plank_f = yy * plank_rows
    plank_id = np.floor(plank_f).astype(np.int32)
    plank_frac = plank_f - plank_id
    plank_tones = rng.uniform(0.86, 1.13, size=plank_rows).astype(np.float32)
    tone_map = plank_tones[plank_id % plank_rows]

    # Subtle staggered vertical butt-joints per plank
    joint_offsets = rng.uniform(0.15, 0.85, size=plank_rows).astype(np.float32)
    jx = np.abs(((xx - joint_offsets[plank_id % plank_rows]) + 0.5) % 1.0 - 0.5)
    v_groove = np.clip(1.0 - jx / 0.010, 0.0, 1.0)

    h_dist = np.minimum(plank_frac, 1.0 - plank_frac)
    h_groove = np.clip(1.0 - h_dist / 0.052, 0.0, 1.0)
    groove = np.maximum(h_groove, v_groove * 0.7)

    # Base color (in sRGB space for packed sRGB PNG)
    ca = np.array(color_a_srgb, dtype=np.float32)
    cb = np.array(color_b_srgb, dtype=np.float32)
    cg = np.array(groove_srgb, dtype=np.float32)

    col = ca[None, None, :] * (1.0 - grain[:, :, None]) + cb[None, None, :] * grain[:, :, None]
    col = np.clip(col * tone_map[:, :, None], 0.0, 1.0)
    col = col * (1.0 - groove[:, :, None] * 0.80) + cg[None, None, :] * (groove[:, :, None] * 0.80)

    col_rgba = np.ones((h, w, 4), dtype=np.float32)
    col_rgba[:, :, :3] = np.clip(col, 0.0, 1.0)
    col_img = _pack_rgba_image(f"Tex_{prefix}_Color", col_rgba, "sRGB")

    if not make_aux:
        return col_img, None, None

    # Roughness & normal maps (shared across wood family for tiny GLB size)
    rough = rough_min + (rough_max - rough_min) * (0.65 * (1.0 - grain) + 0.35 * mid)
    rough = np.clip(rough + groove * 0.20, 0.18, 0.94)
    rough_rgba = np.ones((h, w, 4), dtype=np.float32)
    rough_rgba[:, :, 0] = rough
    rough_rgba[:, :, 1] = rough
    rough_rgba[:, :, 2] = rough

    height = np.clip(0.72 + 0.24 * grain - 0.56 * groove, 0.0, 1.0)
    norm_rgba = _height_to_normal_rgba(height, strength=normal_strength)

    return (
        col_img,
        _pack_rgba_image(f"Tex_{prefix}_Rough", rough_rgba, "Non-Color"),
        _pack_rgba_image(f"Tex_{prefix}_Normal", norm_rgba, "Non-Color"),
    )


def _make_rift_cedar_textures(
    prefix: str,
    color_a_srgb: Tuple[float, float, float],
    color_b_srgb: Tuple[float, float, float],
    groove_srgb: Tuple[float, float, float],
    rough_min: float,
    rough_max: float,
    plank_rows: int = 12,
    normal_strength: float = 0.9,
    seed: int = 202,
    w: int = 256,
    h: int = 256,
) -> Tuple[bpy.types.Image, bpy.types.Image, bpy.types.Image]:
    """Synthesize fine, straight rift-cut Nordic tongue-and-groove cedar plank maps (zero zebra waves)."""
    rng = np.random.default_rng(seed)
    yy = np.linspace(0.0, 1.0, h, endpoint=False)[:, None]
    xx = np.linspace(0.0, 1.0, w, endpoint=False)[None, :]

    # Ultra-straight longitudinal rift-cut grain fibers running cleanly along X
    drift = _smooth_tile_noise(h, w, 2, 2, rng)
    fiber_a = np.sin((yy * 48.0 + drift * 0.045) * 2.0 * np.pi)
    fiber_b = np.sin((yy * 96.0 + xx * 1.0 + drift * 0.030) * 2.0 * np.pi)
    long_var = _smooth_tile_noise(h, w, 6, 1, rng)
    grain = np.clip(0.50 + 0.18 * fiber_a + 0.10 * fiber_b + 0.22 * (long_var - 0.5), 0.0, 1.0)

    # Crisp narrow horizontal tongue-and-groove plank courses (no heavy vertical drywall seams)
    plank_f = yy * plank_rows
    plank_id = np.floor(plank_f).astype(np.int32)
    plank_frac = plank_f - plank_id
    plank_tones = rng.uniform(0.92, 1.08, size=plank_rows).astype(np.float32)
    tone_map = plank_tones[plank_id % plank_rows]

    # Delicate shadow V-groove strictly at horizontal tongue-and-groove joints
    h_dist = np.minimum(plank_frac, 1.0 - plank_frac)
    h_groove = np.clip(1.0 - h_dist / 0.036, 0.0, 1.0)

    ca = np.array(color_a_srgb, dtype=np.float32)
    cb = np.array(color_b_srgb, dtype=np.float32)
    cg = np.array(groove_srgb, dtype=np.float32)

    col = ca[None, None, :] * (1.0 - grain[:, :, None]) + cb[None, None, :] * grain[:, :, None]
    col = np.clip(col * tone_map[:, :, None], 0.0, 1.0)
    col = col * (1.0 - h_groove[:, :, None] * 0.68) + cg[None, None, :] * (h_groove[:, :, None] * 0.68)

    col_rgba = np.ones((h, w, 4), dtype=np.float32)
    col_rgba[:, :, :3] = np.clip(col, 0.0, 1.0)

    rough = rough_min + (rough_max - rough_min) * (0.65 * (1.0 - grain) + 0.35 * drift)
    rough = np.clip(rough + h_groove * 0.18, 0.28, 0.88)
    rough_rgba = np.ones((h, w, 4), dtype=np.float32)
    rough_rgba[:, :, 0] = rough
    rough_rgba[:, :, 1] = rough
    rough_rgba[:, :, 2] = rough

    height = np.clip(0.76 + 0.08 * grain - 0.52 * h_groove, 0.0, 1.0)
    norm_rgba = _height_to_normal_rgba(height, strength=normal_strength)
    return (
        _pack_rgba_image(f"Tex_{prefix}_Color", col_rgba, "sRGB"),
        _pack_rgba_image(f"Tex_{prefix}_Rough", rough_rgba, "Non-Color"),
        _pack_rgba_image(f"Tex_{prefix}_Normal", norm_rgba, "Non-Color"),
    )


def _make_stone_textures(
    prefix: str,
    color_a_srgb: Tuple[float, float, float],
    color_b_srgb: Tuple[float, float, float],
    rough_min: float,
    rough_max: float,
    normal_strength: float,
    seed: int,
    size: int = 128,
    make_aux: bool = True,
) -> Tuple[bpy.types.Image, Optional[bpy.types.Image], Optional[bpy.types.Image]]:
    """Synthesize lean seamless matte obsidian/basalt mineral stone PBR maps."""
    rng = np.random.default_rng(seed)
    n1 = _smooth_tile_noise(size, size, 4, 4, rng)
    n2 = _smooth_tile_noise(size, size, 8, 8, rng)
    n3 = _smooth_tile_noise(size, size, 12, 12, rng)

    mix = np.clip(0.50 * n1 + 0.32 * n2 + 0.18 * n3, 0.0, 1.0)
    ca = np.array(color_a_srgb, dtype=np.float32)
    cb = np.array(color_b_srgb, dtype=np.float32)
    col = ca[None, None, :] * (1.0 - mix[:, :, None]) + cb[None, None, :] * mix[:, :, None]

    col_rgba = np.ones((size, size, 4), dtype=np.float32)
    col_rgba[:, :, :3] = np.clip(col, 0.0, 1.0)
    col_img = _pack_rgba_image(f"Tex_{prefix}_Color", col_rgba, "sRGB")

    if not make_aux:
        return col_img, None, None

    rough = np.clip(rough_min + (rough_max - rough_min) * (1.0 - mix * 0.72 + 0.15 * n2), 0.25, 0.92)
    rough_rgba = np.ones((size, size, 4), dtype=np.float32)
    rough_rgba[:, :, 0] = rough
    rough_rgba[:, :, 1] = rough
    rough_rgba[:, :, 2] = rough

    norm_rgba = _height_to_normal_rgba(mix, strength=normal_strength)
    return (
        col_img,
        _pack_rgba_image(f"Tex_{prefix}_Rough", rough_rgba, "Non-Color"),
        _pack_rgba_image(f"Tex_{prefix}_Normal", norm_rgba, "Non-Color"),
    )


def _create_textured_pbr_mat(
    name: str,
    col_img: bpy.types.Image,
    rough_img: bpy.types.Image,
    norm_img: bpy.types.Image,
    metallic: float = 0.0,
    normal_strength: float = 0.45,
    specular: float = 0.45,
) -> bpy.types.Material:
    """Build a Cycles + glTF-ready Principled BSDF material backed by packed images."""
    mat = bpy.data.materials.new(name=name)
    nt = _ensure_mat_nodes(mat)
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Metallic"].default_value = metallic
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = specular

    tex_col = nt.nodes.new("ShaderNodeTexImage")
    tex_col.image = col_img
    tex_col.location = (-520, 260)
    nt.links.new(tex_col.outputs["Color"], bsdf.inputs["Base Color"])

    tex_r = nt.nodes.new("ShaderNodeTexImage")
    tex_r.image = rough_img
    tex_r.location = (-520, 0)
    nt.links.new(tex_r.outputs["Color"], bsdf.inputs["Roughness"])

    tex_n = nt.nodes.new("ShaderNodeTexImage")
    tex_n.image = norm_img
    tex_n.location = (-520, -280)
    nmap = nt.nodes.new("ShaderNodeNormalMap")
    nmap.inputs["Strength"].default_value = normal_strength
    nmap.location = (-240, -280)
    nt.links.new(tex_n.outputs["Color"], nmap.inputs["Color"])
    nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def _create_solid_pbr_mat(
    name: str,
    color_srgb: Tuple[float, float, float],
    roughness: float = 0.5,
    metallic: float = 0.0,
    coat_weight: float = 0.0,
    coat_roughness: float = 0.1,
) -> bpy.types.Material:
    """Create a clean parametric Principled BSDF material."""
    mat = bpy.data.materials.new(name=name)
    nt = _ensure_mat_nodes(mat)
    bsdf = nt.nodes.get("Principled BSDF")
    lin = _srgb_to_linear(color_srgb)
    bsdf.inputs["Base Color"].default_value = (lin[0], lin[1], lin[2], 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if coat_weight > 0.0 and "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat_weight
        bsdf.inputs["Coat Roughness"].default_value = coat_roughness
    return mat


def _create_glass_mat(name: str) -> bpy.types.Material:
    """Crystal-clear ultra-low-roughness architectural glass (zero milky haze in Cycles + crisp BLEND in glTF)."""
    mat = bpy.data.materials.new(name=name)
    nt = _ensure_mat_nodes(mat)

    # 1. Default ALL output -> clean Principled BSDF exported to glTF/Three.js
    out_all = nt.nodes.get("Material Output")
    out_all.target = "ALL"
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (0.025, 0.042, 0.060, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.018
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["IOR"].default_value = 1.50
    bsdf.inputs["Alpha"].default_value = 0.13
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.75
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.70
        bsdf.inputs["Coat Roughness"].default_value = 0.012
    if hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"

    # 2. Dedicated CYCLES output -> physical Transparent + sharp Fresnel Glossy (0% milky diffuse scattering)
    out_cyc = nt.nodes.new("ShaderNodeOutputMaterial")
    out_cyc.target = "CYCLES"
    out_cyc.location = (620, -280)

    trans = nt.nodes.new("ShaderNodeBsdfTransparent")
    trans.inputs["Color"].default_value = (0.93, 0.96, 0.98, 1.0)
    trans.location = (-80, -220)

    glossy = nt.nodes.new("ShaderNodeBsdfGlossy")
    glossy.inputs["Color"].default_value = (0.92, 0.96, 1.0, 1.0)
    glossy.inputs["Roughness"].default_value = 0.015
    glossy.location = (-80, -380)

    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.085
    lw.location = (-280, -140)

    # Clamp Fresnel reflection softly between 0.03 (head-on) and 0.42 (grazing) for crisp dark-night glass
    map_r = nt.nodes.new("ShaderNodeMapRange")
    map_r.clamp = True
    map_r.inputs["From Min"].default_value = 0.0
    map_r.inputs["From Max"].default_value = 1.0
    map_r.inputs["To Min"].default_value = 0.025
    map_r.inputs["To Max"].default_value = 0.42
    map_r.location = (-80, -40)
    nt.links.new(lw.outputs["Fresnel"], map_r.inputs["Value"])

    mix_fg = nt.nodes.new("ShaderNodeMixShader")
    mix_fg.location = (180, -260)
    nt.links.new(map_r.outputs["Result"], mix_fg.inputs["Fac"])
    nt.links.new(trans.outputs["BSDF"], mix_fg.inputs[1])
    nt.links.new(glossy.outputs["BSDF"], mix_fg.inputs[2])

    # Shadow rays pass straight through glass so warm interior light floods cleanly outdoors
    lp = nt.nodes.new("ShaderNodeLightPath")
    lp.location = (180, -100)
    trans_sh = nt.nodes.new("ShaderNodeBsdfTransparent")
    trans_sh.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    trans_sh.location = (180, -420)
    mix_sh = nt.nodes.new("ShaderNodeMixShader")
    mix_sh.location = (420, -280)
    nt.links.new(lp.outputs["Is Shadow Ray"], mix_sh.inputs["Fac"])
    nt.links.new(mix_fg.outputs["Shader"], mix_sh.inputs[1])
    nt.links.new(trans_sh.outputs["BSDF"], mix_sh.inputs[2])
    nt.links.new(mix_sh.outputs["Shader"], out_cyc.inputs["Surface"])

    return mat


def _create_hearth_ember_mat(name: str) -> bpy.types.Material:
    """1800K volcanic glowing ember coals with charred ash pockets (zero pastel/white clipping under AgX)."""
    mat = bpy.data.materials.new(name=name)
    nt = _ensure_mat_nodes(mat)

    # Default ALL output -> clean deep volcanic crimson-orange for glTF/Three.js
    out_all = nt.nodes.get("Material Output")
    out_all.target = "ALL"
    bsdf = nt.nodes.get("Principled BSDF")
    lin_coal = _srgb_to_linear((0.06, 0.03, 0.02))
    lin_glow = _srgb_to_linear((1.0, 0.145, 0.010))
    bsdf.inputs["Base Color"].default_value = (lin_coal[0], lin_coal[1], lin_coal[2], 1.0)
    bsdf.inputs["Roughness"].default_value = 0.88
    bsdf.inputs["Emission Color"].default_value = (lin_glow[0], lin_glow[1], lin_glow[2], 1.0)
    bsdf.inputs["Emission Strength"].default_value = 5.2

    # Dedicated CYCLES output -> mottled volcanic incandescent coals with charred dark ash tops
    out_cyc = nt.nodes.new("ShaderNodeOutputMaterial")
    out_cyc.target = "CYCLES"
    out_cyc.location = (660, -260)

    tc = nt.nodes.new("ShaderNodeTexCoord")
    tc.location = (-560, -260)
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 26.0
    noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.65
    noise.location = (-360, -260)
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.location = (-120, -260)
    elts = ramp.color_ramp.elements
    elts[0].position = 0.28
    elts[0].color = (0.010, 0.004, 0.001, 1.0)  # charred dark ash pocket
    elts[1].position = 0.65
    elts[1].color = (1.0, 0.10, 0.0005, 1.0)    # 1800K deep molten ember orange-red (zero pink shift)
    e2 = ramp.color_ramp.elements.new(0.86)
    e2.color = (1.0, 0.30, 0.002, 1.0)          # hot glowing golden-orange coal core
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])

    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Strength"].default_value = 5.5
    em.location = (180, -320)
    nt.links.new(ramp.outputs["Color"], em.inputs["Color"])

    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
    diff.inputs["Color"].default_value = (0.012, 0.009, 0.008, 1.0)
    diff.inputs["Roughness"].default_value = 0.95
    diff.location = (180, -160)

    mask = nt.nodes.new("ShaderNodeMapRange")
    mask.clamp = True
    mask.inputs["From Min"].default_value = 0.34
    mask.inputs["From Max"].default_value = 0.64
    mask.location = (180, -20)
    nt.links.new(noise.outputs["Fac"], mask.inputs["Value"])

    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.location = (430, -260)
    nt.links.new(mask.outputs["Result"], mix.inputs["Fac"])
    nt.links.new(diff.outputs["BSDF"], mix.inputs[1])
    nt.links.new(em.outputs["Emission"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out_cyc.inputs["Surface"])

    return mat


def _create_hearth_flame_mat(name: str) -> bpy.types.Material:
    """Sculpted saturated amber flame tongues (#ff4d0a) preserving fiery orange under AgX."""
    mat = bpy.data.materials.new(name=name)
    nt = _ensure_mat_nodes(mat)

    # Default ALL output -> clean fiery #ff4d0a emissive for glTF/Three.js
    out_all = nt.nodes.get("Material Output")
    out_all.target = "ALL"
    bsdf = nt.nodes.get("Principled BSDF")
    lin_fl = _srgb_to_linear((1.0, 0.302, 0.039))  # #ff4d0a
    bsdf.inputs["Base Color"].default_value = (lin_fl[0], lin_fl[1], lin_fl[2], 1.0)
    bsdf.inputs["Roughness"].default_value = 0.4
    bsdf.inputs["Alpha"].default_value = 0.85
    bsdf.inputs["Emission Color"].default_value = (lin_fl[0], lin_fl[1], lin_fl[2], 1.0)
    bsdf.inputs["Emission Strength"].default_value = 4.2
    if hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"

    # Dedicated CYCLES output -> translucent wispy vertical-gradient amber flame tongues
    out_cyc = nt.nodes.new("ShaderNodeOutputMaterial")
    out_cyc.target = "CYCLES"
    out_cyc.location = (700, -280)

    tc = nt.nodes.new("ShaderNodeTexCoord")
    tc.location = (-620, -260)
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    sep.location = (-420, -200)
    nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])

    # Color gradient along vertical flame height Z (0 = hot golden-amber base, 1 = deep orange tip)
    cr_col = nt.nodes.new("ShaderNodeValToRGB")
    cr_col.location = (-160, -140)
    c0, c1 = cr_col.color_ramp.elements[0], cr_col.color_ramp.elements[1]
    c0.position = 0.06
    c0.color = (1.0, 0.42, 0.002, 1.0)    # rich warm golden-amber base (zero blue -> stays pure gold-orange in AgX)
    c1.position = 0.88
    c1.color = (0.90, 0.06, 0.0005, 1.0)  # deep fiery orange-crimson tip
    cm = cr_col.color_ramp.elements.new(0.42)
    cm.color = (1.0, 0.19, 0.001, 1.0)    # saturated fiery amber-orange mid flame
    nt.links.new(sep.outputs["Z"], cr_col.inputs["Fac"])

    # Soft feathered opacity at tip & grazing edges so flames look ethereal and layered
    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.45
    lw.location = (-420, -380)

    inv_z = nt.nodes.new("ShaderNodeMapRange")
    inv_z.clamp = True
    inv_z.inputs["From Min"].default_value = 0.12
    inv_z.inputs["From Max"].default_value = 0.96
    inv_z.inputs["To Min"].default_value = 0.88
    inv_z.inputs["To Max"].default_value = 0.0
    inv_z.location = (-160, -360)
    nt.links.new(sep.outputs["Z"], inv_z.inputs["Value"])

    # Facing edge softness: (1 - Facing) * vertical fade
    sub_f = nt.nodes.new("ShaderNodeMath")
    sub_f.operation = "SUBTRACT"
    sub_f.inputs[0].default_value = 1.0
    sub_f.location = (-160, -560)
    nt.links.new(lw.outputs["Facing"], sub_f.inputs[1])

    mul_op = nt.nodes.new("ShaderNodeMath")
    mul_op.operation = "MULTIPLY"
    mul_op.use_clamp = True
    mul_op.location = (100, -420)
    nt.links.new(inv_z.outputs["Result"], mul_op.inputs[0])
    nt.links.new(sub_f.outputs["Value"], mul_op.inputs[1])

    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Strength"].default_value = 4.5
    em.location = (140, -180)
    nt.links.new(cr_col.outputs["Color"], em.inputs["Color"])

    trans = nt.nodes.new("ShaderNodeBsdfTransparent")
    trans.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    trans.location = (140, -300)

    mix_fl = nt.nodes.new("ShaderNodeMixShader")
    mix_fl.location = (420, -280)
    nt.links.new(mul_op.outputs["Value"], mix_fl.inputs["Fac"])
    nt.links.new(trans.outputs["BSDF"], mix_fl.inputs[1])
    nt.links.new(em.outputs["Emission"], mix_fl.inputs[2])
    nt.links.new(mix_fl.outputs["Shader"], out_cyc.inputs["Surface"])

    return mat


def _create_emissive_mat(
    name: str,
    color_srgb: Tuple[float, float, float],
    strength: float,
) -> bpy.types.Material:
    """HDR warm emissive material exported with KHR_materials_emissive_strength."""
    mat = bpy.data.materials.new(name=name)
    nt = _ensure_mat_nodes(mat)
    bsdf = nt.nodes.get("Principled BSDF")
    lin = _srgb_to_linear(color_srgb)
    bsdf.inputs["Base Color"].default_value = (lin[0], lin[1], lin[2], 1.0)
    bsdf.inputs["Roughness"].default_value = 0.25
    bsdf.inputs["Emission Color"].default_value = (lin[0], lin[1], lin[2], 1.0)
    bsdf.inputs["Emission Strength"].default_value = float(strength)
    return mat


def create_shell_materials() -> Dict[str, bpy.types.Material]:
    """Create the complete Dark Nordic Luxury architectural PBR material palette.

    Shares band-limited wood & stone roughness/normal maps across material families so
    the glTF payload stays lean (~350 KB total textures) while delivering rich tactile grain.
    """
    mats: Dict[str, bpy.types.Material] = {}

    # 1. Shou Sugi Ban charred dark timber (#15171b - #232120, rough 0.42 - 0.65)
    # Generates shared architectural timber Rough + Normal maps
    c_ssb, wood_rough, wood_norm = _make_wood_textures(
        "ShouSugiBan",
        color_a_srgb=(0.088, 0.092, 0.106),
        color_b_srgb=(0.145, 0.136, 0.130),
        groove_srgb=(0.036, 0.038, 0.044),
        rough_min=0.42,
        rough_max=0.64,
        plank_rows=6,
        normal_strength=2.4,
        seed=101,
        make_aux=True,
    )
    mats["shou_sugi_ban"] = _create_textured_pbr_mat(
        "Mat_ShouSugiBan", c_ssb, wood_rough, wood_norm, metallic=0.0, normal_strength=0.58, specular=0.48
    )

    # 2. Warm oiled Nordic rift-cut honey-cedar interior tongue-and-groove slats (fine straight grain)
    c_ced, r_ced, n_ced = _make_rift_cedar_textures(
        "CedarInterior",
        color_a_srgb=(0.505, 0.320, 0.186),
        color_b_srgb=(0.615, 0.405, 0.242),
        groove_srgb=(0.255, 0.155, 0.088),
        rough_min=0.46,
        rough_max=0.58,
        plank_rows=12,
        normal_strength=0.85,
        seed=202,
    )
    mats["cedar_interior"] = _create_textured_pbr_mat(
        "Mat_Cedar_Interior", c_ced, r_ced, n_ced, metallic=0.0, normal_strength=0.22, specular=0.42
    )

    # 3. Wide warm smoked Nordic oak floorboards (refined straight grain)
    c_oak, _, _ = _make_rift_cedar_textures(
        "OakFloor",
        color_a_srgb=(0.425, 0.278, 0.172),
        color_b_srgb=(0.530, 0.355, 0.220),
        groove_srgb=(0.205, 0.128, 0.075),
        rough_min=0.40,
        rough_max=0.52,
        plank_rows=8,
        normal_strength=0.8,
        seed=303,
        w=128,
        h=128,
    )
    mats["oak_floor"] = _create_textured_pbr_mat(
        "Mat_Oak_Floor", c_oak, r_ced, n_ced, metallic=0.0, normal_strength=0.20, specular=0.45
    )

    # 4. Weathered dark-smoked cedar deck timber slats
    c_deck, _, _ = _make_wood_textures(
        "DeckTimber",
        color_a_srgb=(0.182, 0.132, 0.100),
        color_b_srgb=(0.268, 0.198, 0.150),
        groove_srgb=(0.075, 0.055, 0.042),
        rough_min=0.48,
        rough_max=0.64,
        plank_rows=4,
        normal_strength=1.8,
        seed=404,
        make_aux=False,
    )
    mats["deck_timber"] = _create_textured_pbr_mat(
        "Mat_Deck_Timber", c_deck, wood_rough, wood_norm, metallic=0.0, normal_strength=0.40, specular=0.46
    )

    # 5. Deep oiled dark walnut (floating stairs, baseboards, trims, loft blinds)
    c_wal, _, _ = _make_wood_textures(
        "WalnutTreads",
        color_a_srgb=(0.215, 0.132, 0.086),
        color_b_srgb=(0.312, 0.194, 0.125),
        groove_srgb=(0.108, 0.066, 0.042),
        rough_min=0.42,
        rough_max=0.54,
        plank_rows=3,
        normal_strength=1.4,
        seed=505,
        make_aux=False,
    )
    mats["walnut"] = _create_textured_pbr_mat(
        "Mat_Walnut_Treads", c_wal, wood_rough, wood_norm, metallic=0.0, normal_strength=0.28, specular=0.44
    )

    # 6. Matte obsidian-basalt diorama plinth (Roughness ~0.68) — generates shared Stone Rough + Normal
    c_obs, stone_rough, stone_norm = _make_stone_textures(
        "ObsidianPlinth",
        color_a_srgb=(0.072, 0.078, 0.095),
        color_b_srgb=(0.112, 0.122, 0.146),
        rough_min=0.63,
        rough_max=0.74,
        normal_strength=1.4,
        seed=606,
        make_aux=True,
    )
    mats["obsidian_plinth"] = _create_textured_pbr_mat(
        "Mat_Obsidian_Plinth", c_obs, stone_rough, stone_norm, metallic=0.0, normal_strength=0.28, specular=0.45
    )

    # 7. Honed dark basalt architectural stone (foundation, steps, hearth, curb)
    c_bas, _, _ = _make_stone_textures(
        "BasaltStone",
        color_a_srgb=(0.118, 0.128, 0.148),
        color_b_srgb=(0.175, 0.188, 0.214),
        rough_min=0.56,
        rough_max=0.68,
        normal_strength=1.6,
        seed=707,
        make_aux=False,
    )
    mats["basalt_stone"] = _create_textured_pbr_mat(
        "Mat_Basalt_Stone", c_bas, stone_rough, stone_norm, metallic=0.0, normal_strength=0.34, specular=0.48
    )

    # 8. Anodized matte-black / dark-bronze architectural aluminum & blackened steel
    mats["anodized_dark"] = _create_solid_pbr_mat(
        "Mat_Anodized_Dark", (0.088, 0.092, 0.105), roughness=0.28, metallic=0.88
    )

    # 9. Standing-seam dark architectural zinc roof
    mats["zinc_roof"] = _create_solid_pbr_mat(
        "Mat_Zinc_Roof", (0.112, 0.122, 0.142), roughness=0.40, metallic=0.68
    )

    # 10. Warm brushed architectural brass hardware
    mats["brushed_brass"] = _create_solid_pbr_mat(
        "Mat_Brushed_Brass", (0.788, 0.608, 0.337), roughness=0.24, metallic=0.92
    )

    # 11. Deep charred soot firewood logs & dark planter soil
    mats["charred_logs"] = _create_solid_pbr_mat(
        "Mat_Charred_Logs", (0.032, 0.024, 0.020), roughness=0.95, metallic=0.0
    )
    mats["soil_dark"] = _create_solid_pbr_mat(
        "Mat_Soil_Dark", (0.075, 0.062, 0.052), roughness=0.95, metallic=0.0
    )

    # 12. Architectural glass
    mats["glass"] = _create_glass_mat("Mat_Glass_Arch")

    # 13. HDR Emissive materials (selective bloom & Cycles warm spill)
    mats["emissive_soffit"] = _create_emissive_mat(
        "Mat_Emissive_Soffit", (1.0, 0.706, 0.388), strength=11.0
    )
    mats["emissive_step_led"] = _create_emissive_mat(
        "Mat_Emissive_Step_LED", (1.0, 0.665, 0.310), strength=11.5
    )
    mats["emissive_bollard"] = _create_emissive_mat(
        "Mat_Emissive_Bollard", (1.0, 0.725, 0.395), strength=10.5
    )
    mats["emissive_hearth"] = _create_hearth_ember_mat("Mat_Emissive_Hearth")
    mats["emissive_flames"] = _create_hearth_flame_mat("Mat_Emissive_Flames")
    mats["emissive_stair_cove"] = _create_emissive_mat(
        "Mat_Emissive_Stair_Cove", (1.0, 0.680, 0.335), strength=6.5
    )
    mats["emissive_dimmer"] = _create_emissive_mat(
        "Mat_Emissive_Dimmer", (1.0, 0.690, 0.300), strength=5.0
    )
    mats["emissive_ceiling_cove"] = _create_emissive_mat(
        "Mat_Emissive_Ceiling_Cove", (1.0, 0.720, 0.420), strength=6.0
    )

    return mats


# ---------------------------------------------------------------------------
# BMesh Architectural Primitives, Metric UVs & Crisp Weighted Normals
# ---------------------------------------------------------------------------


def apply_metric_box_uv(bm: bmesh.types.BMesh, scale: float = 0.5) -> None:
    """Assign clean world-metric tri-planar box-projected UVs into `UVMap`."""
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x * scale, co.y * scale
            elif ay >= ax and ay >= az:
                u, v = co.x * scale, co.z * scale
            else:
                u, v = co.y * scale, co.z * scale
            loop[uv_layer].uv = (u, v)


def _add_box_b(
    bm: bmesh.types.BMesh,
    bmin: Sequence[float],
    bmax: Sequence[float],
    mat_idx: int = 0,
    bevel: float = 0.0,
    bevel_segs: int = 1,
    mat_top: Optional[int] = None,
    mat_bottom: Optional[int] = None,
    mat_px: Optional[int] = None,
    mat_nx: Optional[int] = None,
    mat_py: Optional[int] = None,
    mat_ny: Optional[int] = None,
) -> List[bmesh.types.BMFace]:
    """Add an axis-aligned box in Blender space with optional per-face materials & bevel."""
    dx = float(bmax[0]) - float(bmin[0])
    dy = float(bmax[1]) - float(bmin[1])
    dz = float(bmax[2]) - float(bmin[2])
    if dx <= 1e-5 or dy <= 1e-5 or dz <= 1e-5:
        return []

    cx = 0.5 * (float(bmin[0]) + float(bmax[0]))
    cy = 0.5 * (float(bmin[1]) + float(bmax[1]))
    cz = 0.5 * (float(bmin[2]) + float(bmax[2]))

    mat_xf = Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((dx, dy, dz, 1.0))
    ret = bmesh.ops.create_cube(bm, size=1.0, matrix=mat_xf)
    verts = ret["verts"]
    vert_set = set(verts)
    faces = [f for f in bm.faces if all(v in vert_set for v in f.verts)]
    edges = [e for e in bm.edges if e.verts[0] in vert_set and e.verts[1] in vert_set]

    for f in faces:
        f.normal_update()
        n = f.normal
        idx = mat_idx
        if n.z > 0.7 and mat_top is not None:
            idx = mat_top
        elif n.z < -0.7 and mat_bottom is not None:
            idx = mat_bottom
        elif n.x > 0.7 and mat_px is not None:
            idx = mat_px
        elif n.x < -0.7 and mat_nx is not None:
            idx = mat_nx
        elif n.y > 0.7 and mat_py is not None:
            idx = mat_py
        elif n.y < -0.7 and mat_ny is not None:
            idx = mat_ny
        f.material_index = idx

    if bevel > 0.0:
        max_b = min(dx, dy, dz) * 0.35
        b_amt = min(bevel, max_b)
        if b_amt > 1e-4:
            res = bmesh.ops.bevel(
                bm,
                geom=edges,
                offset=b_amt,
                offset_type="OFFSET",
                segments=bevel_segs,
                profile=0.5,
                affect="EDGES",
                clamp_overlap=True,
            )
            faces = list(set(faces) | set(res.get("faces", [])))
    return faces


def _add_box_t(
    bm: bmesh.types.BMesh,
    tmin: Sequence[float],
    tmax: Sequence[float],
    mat_idx: int = 0,
    bevel: float = 0.0,
    bevel_segs: int = 1,
    mat_top: Optional[int] = None,
    mat_bottom: Optional[int] = None,
    mat_pos_x: Optional[int] = None,
    mat_neg_x: Optional[int] = None,
    mat_pos_z: Optional[int] = None,
    mat_neg_z: Optional[int] = None,
    offset_b: Optional[Vector] = None,
) -> List[bmesh.types.BMFace]:
    """Add a box specified in Three.js world coordinates (with optional Blender local offset)."""
    bmin, bmax = box_t2b(tmin, tmax)
    if offset_b is not None:
        bmin = bmin - offset_b
        bmax = bmax - offset_b
    # Three.js +Z maps to Blender -Y; Three.js -Z maps to Blender +Y
    return _add_box_b(
        bm,
        bmin,
        bmax,
        mat_idx=mat_idx,
        bevel=bevel,
        bevel_segs=bevel_segs,
        mat_top=mat_top,
        mat_bottom=mat_bottom,
        mat_px=mat_pos_x,
        mat_nx=mat_neg_x,
        mat_py=mat_neg_z,
        mat_ny=mat_pos_z,
    )


def _add_sloped_prism_t(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    z0: float,
    z1: float,
    y_bot_fn: Callable[[float], float],
    y_top_fn: Callable[[float], float],
    mat_idx: int = 0,
    mat_top: Optional[int] = None,
    mat_bottom: Optional[int] = None,
    mat_pos_x: Optional[int] = None,
    mat_neg_x: Optional[int] = None,
    mat_pos_z: Optional[int] = None,
    mat_neg_z: Optional[int] = None,
    bevel: float = 0.0,
    bevel_segs: int = 1,
) -> List[bmesh.types.BMFace]:
    """Create a watertight hexahedron in Three.js XZ whose bottom/top Y vary linearly with Z."""
    if x1 - x0 <= 1e-5 or z1 - z0 <= 1e-5:
        return []
    yb0, yt0 = y_bot_fn(z0), y_top_fn(z0)
    yb1, yt1 = y_bot_fn(z1), y_top_fn(z1)
    if min(yt0 - yb0, yt1 - yb1) <= 1e-5:
        return []

    # 8 corners mapped to Blender (x, -z, y)
    # Note z0 < z1 => by0 = -z0 > by1 = -z1
    p_000 = bm.verts.new((x0, -z1, yb1))  # minX, minBy(+Z), bot
    p_100 = bm.verts.new((x1, -z1, yb1))  # maxX, minBy(+Z), bot
    p_110 = bm.verts.new((x1, -z0, yb0))  # maxX, maxBy(-Z), bot
    p_010 = bm.verts.new((x0, -z0, yb0))  # minX, maxBy(-Z), bot

    p_001 = bm.verts.new((x0, -z1, yt1))  # minX, minBy(+Z), top
    p_101 = bm.verts.new((x1, -z1, yt1))  # maxX, minBy(+Z), top
    p_111 = bm.verts.new((x1, -z0, yt0))  # maxX, maxBy(-Z), top
    p_011 = bm.verts.new((x0, -z0, yt0))  # minX, maxBy(-Z), top

    f_bot = bm.faces.new((p_000, p_010, p_110, p_100))
    f_top = bm.faces.new((p_001, p_101, p_111, p_011))
    f_pz = bm.faces.new((p_000, p_100, p_101, p_001))  # Blender -Y == Three +Z
    f_nz = bm.faces.new((p_110, p_010, p_011, p_111))  # Blender +Y == Three -Z
    f_nx = bm.faces.new((p_010, p_000, p_001, p_011))  # -X
    f_px = bm.faces.new((p_100, p_110, p_111, p_101))  # +X

    f_bot.material_index = mat_bottom if mat_bottom is not None else mat_idx
    f_top.material_index = mat_top if mat_top is not None else mat_idx
    f_pz.material_index = mat_pos_z if mat_pos_z is not None else mat_idx
    f_nz.material_index = mat_neg_z if mat_neg_z is not None else mat_idx
    f_nx.material_index = mat_neg_x if mat_neg_x is not None else mat_idx
    f_px.material_index = mat_pos_x if mat_pos_x is not None else mat_idx

    faces = [f_bot, f_top, f_pz, f_nz, f_nx, f_px]
    bmesh.ops.recalc_face_normals(bm, faces=faces)

    if bevel > 0.0:
        vset = {p_000, p_100, p_110, p_010, p_001, p_101, p_111, p_011}
        edges = [e for e in bm.edges if e.verts[0] in vset and e.verts[1] in vset]
        max_b = min(x1 - x0, z1 - z0, yt0 - yb0, yt1 - yb1) * 0.3
        b_amt = min(bevel, max_b)
        if b_amt > 1e-4:
            res = bmesh.ops.bevel(
                bm,
                geom=edges,
                offset=b_amt,
                offset_type="OFFSET",
                segments=bevel_segs,
                profile=0.5,
                affect="EDGES",
                clamp_overlap=True,
            )
            faces = list(set(faces) | set(res.get("faces", [])))
    return faces


def _add_cylinder_b(
    bm: bmesh.types.BMesh,
    center: Sequence[float],
    radius: float,
    height: float,
    segments: int = 20,
    axis: str = "Z",
    mat_idx: int = 0,
    bevel: float = 0.0,
) -> List[bmesh.types.BMFace]:
    """Add a closed cylinder along X, Y, or Z in Blender coordinates."""
    rot = Matrix.Identity(4)
    if axis == "X":
        rot = Matrix.Rotation(math.pi * 0.5, 4, "Y")
    elif axis == "Y":
        rot = Matrix.Rotation(math.pi * 0.5, 4, "X")
    xf = Matrix.Translation(center) @ rot
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius,
        radius2=radius,
        depth=height,
        matrix=xf,
    )
    vset = set(ret["verts"])
    faces = [f for f in bm.faces if all(v in vset for v in f.verts)]
    for f in faces:
        f.material_index = mat_idx
    if bevel > 0.0:
        cap_edges = [
            e
            for e in bm.edges
            if e.verts[0] in vset
            and e.verts[1] in vset
            and len(e.link_faces) == 2
            and e.calc_face_angle(0.0) > math.radians(55.0)
        ]
        if cap_edges:
            bmesh.ops.bevel(
                bm,
                geom=cap_edges,
                offset=min(bevel, radius * 0.35, height * 0.35),
                offset_type="OFFSET",
                segments=1,
                affect="EDGES",
                clamp_overlap=True,
            )
    return faces


def _finalize_object(
    name: str,
    bm: bmesh.types.BMesh,
    parent: Optional[bpy.types.Object],
    materials: Sequence[bpy.types.Material],
    location: Optional[Vector] = None,
    uv_scale: float = 0.5,
    smooth_angle_deg: float = 38.0,
    weighted_normal: bool = True,
) -> bpy.types.Object:
    """Convert BMesh to Blender Object with clean UVs, materials, sharp edges, and weighted normals."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    apply_metric_box_uv(bm, scale=uv_scale)

    # Mark crisp architectural crease edges sharp before converting to Mesh
    sharp_rad = math.radians(smooth_angle_deg)
    for e in bm.edges:
        if len(e.link_faces) == 2:
            e.smooth = e.calc_face_angle(0.0) <= sharp_rad
        else:
            e.smooth = False
    for f in bm.faces:
        f.smooth = True

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for m in materials:
        mesh.materials.append(m)

    obj = bpy.data.objects.new(name, mesh)
    if location is not None:
        obj.location = location
    _link_to_parent_collection(obj, parent)
    if parent is not None:
        obj.parent = parent

    if weighted_normal and len(mesh.polygons) > 0:
        prev_active = bpy.context.view_layer.objects.active
        bpy.context.view_layer.objects.active = obj
        mod = obj.modifiers.new(name="WeightedNormal", type="WEIGHTED_NORMAL")
        mod.mode = "FACE_AREA"
        mod.weight = 80
        mod.keep_sharp = True
        try:
            bpy.ops.object.modifier_apply(modifier=mod.name)
        except RuntimeError:
            obj.modifiers.remove(mod)
        bpy.context.view_layer.objects.active = prev_active

    return obj


# ---------------------------------------------------------------------------
# 1. Beveled Obsidian Diorama Plinth & Raised Stone Foundation
# ---------------------------------------------------------------------------


def build_plinth_and_foundation(
    layout: dict, groups: dict, mats: Dict[str, bpy.types.Material]
) -> List[bpy.types.Object]:
    """Build the multi-tier beveled obsidian plinth, curb frame, and stone foundation."""
    created: List[bpy.types.Object] = []
    cabin_static = groups["Cabin_Static"]
    plinth = layout["architecture"]["plinth"]
    pmin = plinth["box"]["min"]
    pmax = plinth["box"]["max"]
    reveal = plinth["shadowReveal"]
    foot = plinth["baseFoot"]
    yard = plinth["yardGravelBox"]

    # --- Plinth_Base: multi-tier gallery pedestal with shadow reveal & beveled cap ---
    bm = bmesh.new()
    # 0 = obsidian_plinth, 1 = basalt_stone, 2 = anodized_dark
    plinth_mats = [mats["obsidian_plinth"], mats["basalt_stone"], mats["anodized_dark"]]

    # Recessed floating pedestal foot
    fi = float(foot["inset"])
    _add_box_t(
        bm,
        [pmin[0] + fi, foot["yMin"], pmin[2] + fi],
        [pmax[0] - fi, foot["yMax"], pmax[2] - fi],
        mat_idx=0,
        bevel=0.04,
        bevel_segs=2,
    )

    # Main obsidian plinth body up to shadow reveal
    _add_box_t(
        bm,
        [pmin[0], foot["yMax"], pmin[2]],
        [pmax[0], reveal["yMin"], pmax[2]],
        mat_idx=0,
        bevel=0.06,
        bevel_segs=2,
    )

    # Recessed horizontal shadow reveal band
    ri = float(reveal["inset"])
    _add_box_t(
        bm,
        [pmin[0] + ri, reveal["yMin"], pmin[2] + ri],
        [pmax[0] - ri, reveal["yMax"], pmax[2] - ri],
        mat_idx=2,
        bevel=0.008,
        bevel_segs=1,
    )

    # Upper beveled obsidian slab beneath yard basin (y: reveal.yMax -> -0.025)
    basin_y = float(yard["min"][1]) - 0.005
    _add_box_t(
        bm,
        [pmin[0], reveal["yMax"], pmin[2]],
        [pmax[0], basin_y, pmax[2]],
        mat_idx=0,
        bevel=0.045,
        bevel_segs=2,
    )

    # Crisp dark stone perimeter coping curb surrounding the recessed gravel yard
    curb_top = 0.028
    # North & South curbs
    _add_box_t(
        bm,
        [pmin[0], basin_y, pmin[2]],
        [pmax[0], curb_top, yard["min"][2]],
        mat_idx=1,
        bevel=0.018,
        bevel_segs=2,
    )
    _add_box_t(
        bm,
        [pmin[0], basin_y, yard["max"][2]],
        [pmax[0], curb_top, pmax[2]],
        mat_idx=1,
        bevel=0.018,
        bevel_segs=2,
    )
    # West & East curbs (strictly between North & South to avoid coplanar overlap)
    _add_box_t(
        bm,
        [pmin[0], basin_y, yard["min"][2]],
        [yard["min"][0], curb_top, yard["max"][2]],
        mat_idx=1,
        bevel=0.018,
        bevel_segs=2,
    )
    _add_box_t(
        bm,
        [yard["max"][0], basin_y, yard["min"][2]],
        [pmax[0], curb_top, yard["max"][2]],
        mat_idx=1,
        bevel=0.018,
        bevel_segs=2,
    )

    # Subtle slim satin anodized metallic accent bevel frame tucked into the top reveal
    _add_box_t(
        bm,
        [pmin[0] + 0.015, reveal["yMax"] - 0.008, pmin[2] + 0.015],
        [pmax[0] - 0.015, reveal["yMax"] + 0.006, pmax[2] - 0.015],
        mat_idx=2,
        bevel=0.004,
        bevel_segs=1,
    )

    created.append(
        _finalize_object(
            "Plinth_Base", bm, cabin_static, plinth_mats, uv_scale=0.35, smooth_angle_deg=35.0
        )
    )

    # --- Cabin_Foundation: raised dark basalt foundation with shadow reveal ---
    fnd = layout["architecture"]["foundation"]
    fmin, fmax = fnd["box"]["min"], fnd["box"]["max"]
    finset = float(fnd["baseRevealInset"])
    fh = float(fnd["baseRevealHeight"])

    bm_f = bmesh.new()
    # Recessed dark toe reveal (0.0 -> 0.08)
    _add_box_t(
        bm_f,
        [fmin[0] + finset, fmin[1], fmin[2] + finset],
        [fmax[0] - finset, fh, fmax[2] - finset],
        mat_idx=0,
        bevel=0.008,
        bevel_segs=1,
    )
    # Main basalt foundation plinth (0.08 -> 0.278, inset 2mm to stay clean under walls)
    _add_box_t(
        bm_f,
        [fmin[0], fh, fmin[2]],
        [fmax[0], fmax[1] - 0.002, fmax[2]],
        mat_idx=1,
        bevel=0.014,
        bevel_segs=2,
    )
    created.append(
        _finalize_object(
            "Cabin_Foundation",
            bm_f,
            cabin_static,
            [mats["obsidian_plinth"], mats["basalt_stone"]],
            uv_scale=0.5,
        )
    )
    return created


# ---------------------------------------------------------------------------
# 2. Interior Oak Floors, Mezzanine Slab & Upper Walk-Out Roof Terrace
# ---------------------------------------------------------------------------


def _add_planked_floor_top(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    z0: float,
    z1: float,
    y_bot: float,
    y_top: float,
    plank_width_z: float,
    mat_idx: int,
) -> None:
    """Add beveled wide architectural hardwood floor planks along X."""
    gap = 0.0035
    z = z0
    while z < z1 - 1e-4:
        zn = min(z + plank_width_z, z1)
        _add_box_t(
            bm,
            [x0, y_bot, z + gap * 0.5],
            [x1, y_top, zn - gap * 0.5],
            mat_idx=mat_idx,
            bevel=0.003,
            bevel_segs=1,
        )
        z = zn


def build_floors_and_terrace(
    layout: dict, groups: dict, mats: Dict[str, bpy.types.Material]
) -> List[bpy.types.Object]:
    """Build ground oak floor, loft mezzanine slab, and upper walk-out roof terrace."""
    created: List[bpy.types.Object] = []
    cabin_static = groups["Cabin_Static"]
    win_glass = groups["Window_Glass"]
    floors = layout["architecture"]["floors"]

    # --- Ground Floor: beveled wide Nordic oak planks ---
    gf = floors["groundCabin"]["box"]
    bm_g = bmesh.new()
    # Dark subfloor underneath plank V-grooves so zero gaps show
    _add_box_t(
        bm_g,
        [gf["min"][0] + 0.015, gf["min"][1], gf["min"][2] + 0.015],
        [gf["max"][0] - 0.015, gf["max"][1] - 0.018, gf["max"][2] - 0.015],
        mat_idx=1,
    )
    _add_planked_floor_top(
        bm_g,
        gf["min"][0] + 0.02,
        gf["max"][0] - 0.02,
        gf["min"][2] + 0.02,
        gf["max"][2] - 0.02,
        gf["max"][1] - 0.018,
        gf["max"][1],
        plank_width_z=0.22,
        mat_idx=0,
    )
    created.append(
        _finalize_object(
            "Floor_Ground_Oak",
            bm_g,
            cabin_static,
            [mats["oak_floor"], mats["walnut"]],
            uv_scale=0.55,
        )
    )

    # --- Loft Mezzanine Slab (3 solid segments around stairwell cutout) ---
    loft = floors["loftMezzanine"]
    bm_l = bmesh.new()
    # 0=oak_floor, 1=cedar_interior (ground ceiling), 2=walnut (fascia), 3=anodized_dark
    loft_mats = [mats["oak_floor"], mats["cedar_interior"], mats["walnut"], mats["anodized_dark"]]

    for seg in loft["solidSegments"]:
        smin, smax = seg["min"], seg["max"]
        # Inset exterior-touching edges slightly (0.012m) to avoid Z-fighting with exterior walls
        x0 = smin[0] + (0.012 if abs(smin[0] - (-1.4)) < 0.02 else 0.0)
        x1 = smax[0] - (0.012 if abs(smax[0] - 4.4) < 0.02 else 0.0)
        z0 = smin[2] + (0.012 if abs(smin[2] - (-3.2)) < 0.02 else 0.0)
        z1 = smax[2] - (0.012 if abs(smax[2] - 0.4) < 0.02 else 0.0)
        # Structural slab core with warm honey-cedar soffit underneath (Y: 3.04 -> 3.262)
        _add_box_t(
            bm_l,
            [x0, smin[1], z0],
            [x1, smax[1] - 0.018, z1],
            mat_idx=2,
            mat_bottom=1,
            mat_top=2,
            bevel=0.008,
            bevel_segs=1,
        )
        # Wide warm oak floor planks on top (Y: 3.262 -> 3.28)
        _add_planked_floor_top(
            bm_l,
            x0 + 0.005,
            x1 - 0.005,
            z0 + 0.005,
            z1 - 0.005,
            smax[1] - 0.018,
            smax[1],
            plank_width_z=0.22,
            mat_idx=0,
        )

    # Architectural blackened-steel fascia edge along stairwell & double-height overlook
    # Overlook south edge of west ledge: X[-1.4, -0.72] at Z=0.4
    _add_box_t(
        bm_l, [-1.40, 3.04, 0.375], [-0.71, 3.285, 0.408], mat_idx=3, bevel=0.005
    )
    # Stairwell west rim: X=-0.72, Z[-1.66, 0.40]
    _add_box_t(
        bm_l, [-0.745, 3.04, -1.665], [-0.715, 3.285, 0.405], mat_idx=3, bevel=0.005
    )
    # Stairwell east rim: X=0.48, Z[-1.66, 0.40]
    _add_box_t(
        bm_l, [0.475, 3.04, -1.665], [0.505, 3.285, 0.405], mat_idx=3, bevel=0.005
    )
    # Stairwell north header rim: X[-0.72, 0.48], Z=-1.66
    _add_box_t(
        bm_l, [-0.725, 3.04, -1.685], [0.485, 3.285, -1.655], mat_idx=3, bevel=0.005
    )

    created.append(
        _finalize_object(
            "Floor_Loft_Mezzanine", bm_l, cabin_static, loft_mats, uv_scale=0.55
        )
    )

    # --- Upper Walk-Out Roof Terrace ---
    terr = floors["upperRoofTerrace"]
    tmin, tmax = terr["box"]["min"], terr["box"]["max"]
    bm_t = bmesh.new()
    # 0=deck_timber, 1=cedar_interior (living nook ceiling below), 2=zinc_roof (coping), 3=anodized_dark
    terr_mats = [mats["deck_timber"], mats["cedar_interior"], mats["zinc_roof"], mats["anodized_dark"]]

    # Structural roof-terrace slab (inset 12mm at outer walls to prevent coplanar Z-fighting)
    _add_box_t(
        bm_t,
        [tmin[0] + 0.012, tmin[1], tmin[2] + 0.012],
        [tmax[0] - 0.002, tmax[1] - 0.032, tmax[2] - 0.012],
        mat_idx=3,
        mat_bottom=1,
        bevel=0.006,
    )
    # Individual beveled exterior dark timber slats on terrace deck (Y: 3.248 -> 3.28)
    slat_z = tmin[2] + 0.16
    while slat_z < tmax[2] - 0.16:
        zn = min(slat_z + 0.135, tmax[2] - 0.16)
        _add_box_t(
            bm_t,
            [tmin[0] + 0.16, tmax[1] - 0.032, slat_z + 0.006],
            [tmax[0] - 0.02, tmax[1], zn - 0.006],
            mat_idx=0,
            bevel=0.004,
            bevel_segs=1,
        )
        slat_z = zn

    # Crisp dark-zinc perimeter parapet coping cap around outer North & West terrace edges
    _add_box_t(
        bm_t,
        [tmin[0] - 0.02, tmax[1] - 0.04, tmin[2] - 0.02],
        [tmax[0] + 0.01, tmax[1] + 0.045, tmin[2] + 0.16],
        mat_idx=2,
        bevel=0.008,
    )
    _add_box_t(
        bm_t,
        [tmin[0] - 0.02, tmax[1] - 0.04, tmin[2] + 0.16],
        [tmin[0] + 0.16, tmax[1] + 0.045, tmax[2] + 0.01],
        mat_idx=2,
        bevel=0.008,
    )
    created.append(
        _finalize_object("Terrace_Upper_Roof", bm_t, cabin_static, terr_mats, uv_scale=0.55)
    )

    # --- Upper Roof Terrace Planter Box ---
    pb = terr["planterBox"]
    pmin, pmax = pb["min"], pb["max"]
    bm_p = bmesh.new()
    # 0=shou_sugi_ban, 1=anodized_dark, 2=soil_dark
    wall_t = 0.055
    # 4 planter walls
    _add_box_t(bm_p, [pmin[0], pmin[1], pmin[2]], [pmax[0], pmax[1], pmin[2] + wall_t], mat_idx=0, bevel=0.006)
    _add_box_t(bm_p, [pmin[0], pmin[1], pmax[2] - wall_t], [pmax[0], pmax[1], pmax[2]], mat_idx=0, bevel=0.006)
    _add_box_t(bm_p, [pmin[0], pmin[1], pmin[2] + wall_t], [pmin[0] + wall_t, pmax[1], pmax[2] - wall_t], mat_idx=0, bevel=0.006)
    _add_box_t(bm_p, [pmax[0] - wall_t, pmin[1], pmin[2] + wall_t], [pmax[0], pmax[1], pmax[2] - wall_t], mat_idx=0, bevel=0.006)
    # Dark anodized rim coping cap
    _add_box_t(bm_p, [pmin[0] - 0.008, pmax[1] - 0.025, pmin[2] - 0.008], [pmax[0] + 0.008, pmax[1] + 0.01, pmin[2] + wall_t + 0.006], mat_idx=1, bevel=0.004)
    _add_box_t(bm_p, [pmin[0] - 0.008, pmax[1] - 0.025, pmax[2] - wall_t - 0.006], [pmax[0] + 0.008, pmax[1] + 0.01, pmax[2] + 0.008], mat_idx=1, bevel=0.004)
    _add_box_t(bm_p, [pmin[0] - 0.008, pmax[1] - 0.025, pmin[2] + wall_t + 0.006], [pmin[0] + wall_t + 0.006, pmax[1] + 0.01, pmax[2] - wall_t - 0.006], mat_idx=1, bevel=0.004)
    _add_box_t(bm_p, [pmax[0] - wall_t - 0.006, pmax[1] - 0.025, pmin[2] + wall_t + 0.006], [pmax[0] + 0.008, pmax[1] + 0.01, pmax[2] - wall_t - 0.006], mat_idx=1, bevel=0.004)
    # Recessed dark soil bed
    _add_box_t(
        bm_p,
        [pmin[0] + wall_t, pmin[1] + 0.05, pmin[2] + wall_t],
        [pmax[0] - wall_t, pmax[1] - 0.07, pmax[2] - wall_t],
        mat_idx=2,
        bevel=0.005,
    )
    created.append(
        _finalize_object(
            "Terrace_Planter_Box",
            bm_p,
            cabin_static,
            [mats["shou_sugi_ban"], mats["anodized_dark"], mats["soil_dark"]],
            uv_scale=0.8,
        )
    )

    # --- Upper Roof Terrace Sleek Steel & Glass Parapet Railing ---
    rh = float(terr["railingHeight"])
    y0 = tmax[1] + 0.045
    y_top = tmax[1] + rh
    bm_rf = bmesh.new()
    bm_rg = bmesh.new()

    # North rail segment: Z = -3.12, X in [-4.32, -1.40]
    nz = tmin[2] + 0.08
    wx = tmin[0] + 0.08
    # Bottom U-channel shoes
    _add_box_t(bm_rf, [wx - 0.02, y0, nz - 0.02], [-1.40, y0 + 0.04, nz + 0.02], mat_idx=0, bevel=0.004)
    _add_box_t(bm_rf, [wx - 0.02, y0, nz + 0.02], [wx + 0.02, y0 + 0.04, tmax[2]], mat_idx=0, bevel=0.004)
    # Top slim rectangular dark steel handrail
    _add_box_t(bm_rf, [wx - 0.022, y_top - 0.032, nz - 0.022], [-1.39, y_top, nz + 0.022], mat_idx=0, bevel=0.004)
    _add_box_t(bm_rf, [wx - 0.022, y_top - 0.032, nz + 0.022], [wx + 0.022, y_top, tmax[2]], mat_idx=0, bevel=0.004)
    # Slim vertical steel stanchions
    for px in [-4.32, -3.35, -2.38, -1.42]:
        _add_box_t(bm_rf, [px - 0.016, y0, nz - 0.016], [px + 0.016, y_top - 0.03, nz + 0.016], mat_idx=0, bevel=0.003)
    for pz in [-2.15, -1.18, -0.22]:
        _add_box_t(bm_rf, [wx - 0.016, y0, pz - 0.016], [wx + 0.016, y_top - 0.03, pz + 0.016], mat_idx=0, bevel=0.003)

    # Frameless glass balustrade panels
    _add_box_t(bm_rg, [wx + 0.018, y0 + 0.035, nz - 0.009], [-1.42, y_top - 0.03, nz + 0.009], mat_idx=0)
    _add_box_t(bm_rg, [wx - 0.009, y0 + 0.035, nz + 0.018], [wx + 0.009, y_top - 0.03, tmax[2] - 0.02], mat_idx=0)

    created.append(
        _finalize_object("Terrace_Parapet_Railing", bm_rf, cabin_static, [mats["anodized_dark"]])
    )
    created.append(
        _finalize_object(
            "Glass_Terrace_Balustrade",
            bm_rg,
            win_glass,
            [mats["glass"]],
            weighted_normal=False,
        )
    )
    return created


# ---------------------------------------------------------------------------
# 3. Dual-Finish Walls (Shou Sugi Ban + Warm Cedar), Mullions & Glass Panes
# ---------------------------------------------------------------------------


def _subtract_2d_rects(
    solid_zones: List[Tuple[float, float, float, float]],
    holes: List[Tuple[float, float, float, float]],
) -> List[Tuple[float, float, float, float]]:
    """Exact 2D rectilinear subtraction: returns non-overlapping (u0, u1, y0, y1) cells."""
    us = set()
    ys = set()
    for u0, u1, y0, y1 in solid_zones:
        us.add(round(u0, 5))
        us.add(round(u1, 5))
        ys.add(round(y0, 5))
        ys.add(round(y1, 5))
    for u0, u1, y0, y1 in holes:
        us.add(round(u0, 5))
        us.add(round(u1, 5))
        ys.add(round(y0, 5))
        ys.add(round(y1, 5))
    u_sorted = sorted(us)
    y_sorted = sorted(ys)

    cells: List[Tuple[float, float, float, float]] = []
    for i in range(len(u_sorted) - 1):
        cu0, cu1 = u_sorted[i], u_sorted[i + 1]
        if cu1 - cu0 < 1e-4:
            continue
        um = 0.5 * (cu0 + cu1)
        for j in range(len(y_sorted) - 1):
            cy0, cy1 = y_sorted[j], y_sorted[j + 1]
            if cy1 - cy0 < 1e-4:
                continue
            ym = 0.5 * (cy0 + cy1)
            in_solid = any(
                su0 - 1e-5 <= um <= su1 + 1e-5 and sy0 - 1e-5 <= ym <= sy1 + 1e-5
                for su0, su1, sy0, sy1 in solid_zones
            )
            if not in_solid:
                continue
            in_hole = any(
                hu0 + 1e-5 < um < hu1 - 1e-5 and hy0 + 1e-5 < ym < hy1 - 1e-5
                for hu0, hu1, hy0, hy1 in holes
            )
            if not in_hole:
                cells.append((cu0, cu1, cy0, cy1))

    # Merge vertically adjacent cells sharing exact (u0, u1)
    cells.sort(key=lambda c: (c[0], c[1], c[2]))
    merged_v: List[Tuple[float, float, float, float]] = []
    for c in cells:
        if (
            merged_v
            and abs(merged_v[-1][0] - c[0]) < 1e-4
            and abs(merged_v[-1][1] - c[1]) < 1e-4
            and abs(merged_v[-1][3] - c[2]) < 1e-4
        ):
            prev = merged_v[-1]
            merged_v[-1] = (prev[0], prev[1], prev[2], c[3])
        else:
            merged_v.append(c)

    # Merge horizontally adjacent cells sharing exact (y0, y1) for continuous seamless wall courses
    merged_v.sort(key=lambda c: (c[2], c[3], c[0]))
    merged: List[Tuple[float, float, float, float]] = []
    for c in merged_v:
        if (
            merged
            and abs(merged[-1][2] - c[2]) < 1e-4
            and abs(merged[-1][3] - c[3]) < 1e-4
            and abs(merged[-1][1] - c[0]) < 1e-4
        ):
            prev = merged[-1]
            merged[-1] = (prev[0], c[1], prev[2], prev[3])
        else:
            merged.append(c)
    return merged


def _add_cladding_relief_on_cell(
    bm: bmesh.types.BMesh,
    axis: str,
    ext_coord: float,
    ext_dir: float,
    u0: float,
    u1: float,
    y0: float,
    y1_fn: Callable[[float], float],
    mat_idx: int,
    pitch: float = 0.28,
    depth: float = 0.013,
) -> None:
    """Add real 3D horizontal Shou Sugi Ban architectural timber plank boards with shadow channels."""
    y_max_end = max(y1_fn(u0), y1_fn(u1))
    gap = 0.014
    # Start on a global rhythmic pitch so courses align cleanly across openings & corners
    start_course = math.floor(y0 / pitch) * pitch
    yc = start_course
    while yc < y_max_end - 0.03:
        by0 = max(y0 + 0.004, yc + gap * 0.5)
        by1_cap = yc + pitch - gap * 0.5
        if by1_cap <= by0 + 0.022:
            yc += pitch
            continue

        # Clamp top to sloped wall height if near roof soffit
        def top_at(u_val: float, cap: float = by1_cap) -> float:
            return min(cap, y1_fn(u_val) - 0.006)

        if top_at(u0) <= by0 + 0.016 and top_at(u1) <= by0 + 0.016:
            yc += pitch
            continue

        t0 = ext_coord if ext_dir > 0 else ext_coord - depth
        t1 = ext_coord + depth if ext_dir > 0 else ext_coord

        if axis == "z":
            by1 = min(by1_cap, y1_fn(0.5 * (u0 + u1)) - 0.006)
            if by1 > by0 + 0.018:
                _add_box_t(
                    bm,
                    [u0 + 0.004, by0, t0],
                    [u1 - 0.004, by1, t1],
                    mat_idx=mat_idx,
                    bevel=0.0,
                )
        else:
            if min(top_at(u0), top_at(u1)) > by0 + 0.018:
                _add_sloped_prism_t(
                    bm,
                    t0,
                    t1,
                    u0 + 0.004,
                    u1 - 0.004,
                    lambda _z, b=by0: b,
                    top_at,
                    mat_idx=mat_idx,
                    bevel=0.0,
                )
        yc += pitch


def _add_window_mullions_and_glass(
    bm_mullion: bmesh.types.BMesh,
    bm_glass: bmesh.types.BMesh,
    axis: str,
    omin: Sequence[float],
    omax: Sequence[float],
    mullion_spec: dict,
    include_glass: bool = True,
    mat_mullion: int = 0,
    mat_glass: int = 0,
    is_sliding_door: bool = False,
) -> None:
    """Build anodized aluminum perimeter frame, intermediate mullions, transoms, and thin glass."""
    fw = float(mullion_spec["frameWidth"])
    fd = float(mullion_spec["frameDepth"])
    gt = float(mullion_spec["glassThickness"])
    max_sp = float(mullion_spec["verticalSpacingMax"])
    transom_y = float(mullion_spec["transomYGround"])

    y0, y1 = float(omin[1]), float(omax[1])
    if axis == "z":
        u0, u1 = float(omin[0]), float(omax[0])
        c_mid = 0.5 * (float(omin[2]) + float(omax[2]))
    else:
        u0, u1 = float(omin[2]), float(omax[2])
        c_mid = 0.5 * (float(omin[0]) + float(omax[0]))

    span = u1 - u0
    height = y1 - y0
    if span <= fw * 2.1 or height <= fw * 2.1:
        return

    def add_bar(bu0: float, bu1: float, by0: float, by1: float, depth: float, shift: float = 0.0) -> None:
        h_d = depth * 0.5
        if axis == "z":
            _add_box_t(
                bm_mullion,
                [bu0, by0, c_mid + shift - h_d],
                [bu1, by1, c_mid + shift + h_d],
                mat_idx=mat_mullion,
                bevel=0.004,
                bevel_segs=1,
            )
        else:
            _add_box_t(
                bm_mullion,
                [c_mid + shift - h_d, by0, bu0],
                [c_mid + shift + h_d, by1, bu1],
                mat_idx=mat_mullion,
                bevel=0.004,
                bevel_segs=1,
            )

    def add_pane(bu0: float, bu1: float, by0: float, by1: float, shift: float = 0.0) -> None:
        h_g = gt * 0.5
        if axis == "z":
            _add_box_t(
                bm_glass,
                [bu0, by0, c_mid + shift - h_g],
                [bu1, by1, c_mid + shift + h_g],
                mat_idx=mat_glass,
            )
        else:
            _add_box_t(
                bm_glass,
                [c_mid + shift - h_g, by0, bu0],
                [c_mid + shift + h_g, by1, bu1],
                mat_idx=mat_glass,
            )

    # Outer perimeter frame (head, sill, left & right jambs)
    add_bar(u0, u1, y1 - fw, y1, fd)  # head
    if not is_sliding_door:
        add_bar(u0, u1, y0, y0 + fw, fd)  # sill
    else:
        # Low-profile recessed sliding door threshold track (flush with floor)
        add_bar(u0, u1, y0, y0 + 0.018, fd + 0.04)
    add_bar(u0, u0 + fw, y0 + (0.018 if is_sliding_door else fw), y1 - fw, fd)  # left jamb
    add_bar(u1 - fw, u1, y0 + (0.018 if is_sliding_door else fw), y1 - fw, fd)  # right jamb

    if is_sliding_door:
        # Right fixed panel occupies the right half (X=[2.34, 3.68]); left panel is Prop_Patio_Door
        mid_u = u0 + 1.34
        fixed_shift = 0.036  # slightly toward exterior (+Z)
        pfw = 0.048
        add_bar(mid_u, u1 - fw, y0 + 0.02, y0 + 0.02 + pfw, 0.048, fixed_shift)
        add_bar(mid_u, u1 - fw, y1 - fw - pfw, y1 - fw, 0.048, fixed_shift)
        add_bar(mid_u, mid_u + pfw, y0 + 0.02 + pfw, y1 - fw - pfw, 0.048, fixed_shift)
        add_bar(u1 - fw - pfw, u1 - fw, y0 + 0.02 + pfw, y1 - fw - pfw, 0.048, fixed_shift)
        if include_glass:
            add_pane(mid_u + pfw - 0.004, u1 - fw - pfw + 0.004, y0 + 0.02 + pfw - 0.004, y1 - fw - pfw + 0.004, fixed_shift)
        return

    # Intermediate vertical mullions when span > verticalSpacingMax
    inner_u0, inner_u1 = u0 + fw, u1 - fw
    inner_y0, inner_y1 = y0 + fw, y1 - fw
    n_bays = max(1, int(math.ceil(span / max_sp)))
    if n_bays > 1:
        for k in range(1, n_bays):
            um = u0 + span * (k / n_bays)
            add_bar(um - fw * 0.42, um + fw * 0.42, inner_y0, inner_y1, fd * 0.85)

    # Horizontal transom bar on tall double-height windows
    if y0 < transom_y - 0.35 and y1 > transom_y + 0.35:
        add_bar(inner_u0, inner_u1, transom_y - fw * 0.48, transom_y + fw * 0.48, fd * 0.9)

    if include_glass:
        add_pane(inner_u0 - 0.004, inner_u1 + 0.004, inner_y0 - 0.004, inner_y1 + 0.004)


def build_walls_and_openings(
    layout: dict, groups: dict, mats: Dict[str, bpy.types.Material]
) -> List[bpy.types.Object]:
    """Build all exterior/interior walls with real cutouts, cladding relief, mullions, glass & balustrades."""
    created: List[bpy.types.Object] = []
    cabin_static = groups["Cabin_Static"]
    win_glass = groups["Window_Glass"]

    walls = layout["architecture"]["walls"]
    mullion_spec = layout["architecture"]["glassMullions"]

    bm_ext = bmesh.new()
    # 0=shou_sugi_ban, 1=cedar_interior, 2=anodized_dark (reveals), 3=walnut (baseboards)
    ext_mats = [mats["shou_sugi_ban"], mats["cedar_interior"], mats["anodized_dark"], mats["walnut"]]

    bm_int = bmesh.new()
    # 0=cedar_interior, 1=walnut (casings & baseboards)
    int_mats = [mats["cedar_interior"], mats["walnut"]]

    bm_mul = bmesh.new()
    bm_gls = bmesh.new()

    # Exterior direction lookup (which side faces outdoors for dual-finish wall split)
    ext_side_map = {
        "Wall_North_Exterior": -1.0,        # -Z exterior
        "Wall_West_Exterior": -1.0,         # -X exterior
        "Wall_South_Living_Facade": +1.0,   # +Z exterior
        "Wall_South_Wellness_Facade": +1.0, # +Z exterior
        "Wall_East_Exterior": +1.0,         # +X exterior
        "Wall_Loft_South_Panoramic": +1.0,  # +Z exterior
        "Wall_Loft_West_Terrace": -1.0,     # -X exterior (faces open roof terrace)
        "Wall_Atrium_North_Clerestory": -1.0,  # -Z exterior (faces open roof terrace)
    }

    # Exact corner trim bounds to eliminate coplanar wall overlaps
    u_trim_map = {
        "Wall_West_Exterior": (-2.96, 2.08),
        "Wall_South_Living_Facade": (-4.16, 0.60),
        "Wall_East_Exterior": (-2.96, 1.96),
        "Wall_Interior_Spine_Ground": (-2.96, 1.96),
        "Wall_Loft_West_Terrace": (-2.96, -0.20),
        "Wall_Atrium_North_Clerestory": (-4.16, -1.40),
    }

    for wall in walls:
        wid = wall["id"]
        kind = wall["kind"]
        axis = wall["axis"]
        wmin, wmax = wall["box"]["min"], wall["box"]["max"]
        openings = wall.get("openings", [])

        # Determine trimmed U span
        if axis == "z":
            raw_u0, raw_u1 = float(wmin[0]), float(wmax[0])
            c0, c1 = float(wmin[2]), float(wmax[2])
        else:
            raw_u0, raw_u1 = float(wmin[2]), float(wmax[2])
            c0, c1 = float(wmin[0]), float(wmax[0])
        u_min_trim, u_max_trim = u_trim_map.get(wid, (raw_u0, raw_u1))

        # Build solid zones in (u0, u1, y0, y1) and determine if top meets sloped roof
        zones: List[Tuple[float, float, float, float, bool]] = []
        if "heightZones" in wall:
            for hz in wall["heightZones"]:
                zu0 = max(u_min_trim, float(hz["minX"] if axis == "z" else hz["minZ"]))
                zu1 = min(u_max_trim, float(hz["maxX"] if axis == "z" else hz["maxZ"]))
                # Special trim on Wall_East_Exterior upper loft zone so it stops cleanly at Z=0.16
                if wid == "Wall_East_Exterior" and float(hz["maxY"]) > 4.0:
                    # Ground part of this zone runs to Z=0.40, upper part (>3.28) stops at Z=0.16
                    zones.append((zu0, min(zu1, 0.40), float(hz["minY"]), 3.28, False))
                    zones.append((zu0, min(zu1, 0.16), 3.28, float(hz["maxY"]), True))
                else:
                    meets_roof = float(hz["maxY"]) > 5.0
                    zones.append((zu0, zu1, float(hz["minY"]), float(hz["maxY"]), meets_roof))
        else:
            meets_roof = float(wmax[1]) > 5.0
            zones.append((u_min_trim, u_max_trim, float(wmin[1]), float(wmax[1]), meets_roof))

        # Opening hole rectangles in (u0, u1, y0, y1)
        holes: List[Tuple[float, float, float, float]] = []
        for op in openings:
            omin, omax = op["min"], op["max"]
            if axis == "z":
                holes.append((float(omin[0]), float(omax[0]), float(omin[1]), float(omax[1])))
            else:
                holes.append((float(omin[2]), float(omax[2]), float(omin[1]), float(omax[1])))

        # Subtract openings per zone
        for zu0, zu1, zy0, zy1, meets_roof in zones:
            if zu1 - zu0 < 1e-4 or zy1 - zy0 < 1e-4:
                continue
            cells = _subtract_2d_rects([(zu0, zu1, zy0, zy1)], holes)
            for cu0, cu1, cy0, cy1 in cells:
                # Top Y function: clip to exact sloped roof soffit when this cell reaches the roof
                is_roof_top = meets_roof and abs(cy1 - zy1) < 0.05

                if axis == "x" and is_roof_top:
                    def y_top_fn(z_val: float, fallback: float = cy1) -> float:
                        return min(fallback + 0.08, roof_soffit_y(layout, z_val) + 0.015)
                elif axis == "z" and is_roof_top:
                    roof_y_const = roof_soffit_y(layout, 0.5 * (c0 + c1)) + 0.015
                    def y_top_fn(_u: float, val: float = roof_y_const) -> float:
                        return val
                else:
                    def y_top_fn(_u: float, val: float = cy1) -> float:
                        return val

                if kind == "exterior":
                    ext_dir = ext_side_map[wid]
                    c_mid = 0.5 * (c0 + c1)
                    if ext_dir > 0:
                        ext_c0, ext_c1 = c_mid, c1
                        int_c0, int_c1 = c0, c_mid
                        ext_face_coord = c1
                    else:
                        ext_c0, ext_c1 = c0, c_mid
                        int_c0, int_c1 = c_mid, c1
                        ext_face_coord = c0

                    if axis == "z":
                        yt = y_top_fn(0.0)
                        _add_box_t(bm_ext, [cu0, cy0, ext_c0], [cu1, yt, ext_c1], mat_idx=0, bevel=0.0)
                        _add_box_t(bm_ext, [cu0, cy0, int_c0], [cu1, yt, int_c1], mat_idx=1, bevel=0.0)
                        # Interior baseboard on floor-touching segments
                        for fy in (0.28, 3.28):
                            if abs(cy0 - fy) < 0.02 and (yt - cy0) > 0.20:
                                bz0 = int_c0 - 0.012 if ext_dir > 0 else int_c1
                                bz1 = int_c0 if ext_dir > 0 else int_c1 + 0.012
                                _add_box_t(bm_ext, [cu0, fy, bz0], [cu1, fy + 0.085, bz1], mat_idx=3, bevel=0.002)
                    else:
                        _add_sloped_prism_t(
                            bm_ext, ext_c0, ext_c1, cu0, cu1,
                            lambda _z, b=cy0: b, y_top_fn, mat_idx=0, bevel=0.0
                        )
                        _add_sloped_prism_t(
                            bm_ext, int_c0, int_c1, cu0, cu1,
                            lambda _z, b=cy0: b, y_top_fn, mat_idx=1, bevel=0.0
                        )
                        # Interior baseboard
                        for fy in (0.28, 3.28):
                            if abs(cy0 - fy) < 0.02 and (y_top_fn(cu0) - cy0) > 0.20:
                                bx0 = int_c0 - 0.012 if ext_dir > 0 else int_c1
                                bx1 = int_c0 if ext_dir > 0 else int_c1 + 0.012
                                _add_box_t(bm_ext, [bx0, fy, cu0], [bx1, fy + 0.085, cu1], mat_idx=3, bevel=0.002)

                    # Modeled 3D Shou Sugi Ban horizontal timber plank boards on exterior face
                    _add_cladding_relief_on_cell(
                        bm_ext, axis, ext_face_coord, ext_dir, cu0, cu1, cy0, y_top_fn, mat_idx=0
                    )
                else:
                    # Interior partition wall (seamless rift-cut honey-cedar on both faces + baseboards)
                    if axis == "z":
                        yt = y_top_fn(0.0)
                        _add_box_t(bm_int, [cu0, cy0, c0], [cu1, yt, c1], mat_idx=0, bevel=0.0)
                        if abs(cy0 - 0.28) < 0.02:
                            _add_box_t(bm_int, [cu0, 0.28, c0 - 0.012], [cu1, 0.365, c0], mat_idx=1, bevel=0.002)
                            _add_box_t(bm_int, [cu0, 0.28, c1], [cu1, 0.365, c1 + 0.012], mat_idx=1, bevel=0.002)
                    else:
                        _add_sloped_prism_t(
                            bm_int, c0, c1, cu0, cu1,
                            lambda _z, b=cy0: b, y_top_fn, mat_idx=0, bevel=0.0
                        )
                        if abs(cy0 - 0.28) < 0.02:
                            _add_box_t(bm_int, [c0 - 0.012, 0.28, cu0], [c0, 0.365, cu1], mat_idx=1, bevel=0.002)
                            _add_box_t(bm_int, [c1, 0.28, cu0], [c1 + 0.012, 0.365, cu1], mat_idx=1, bevel=0.002)

        # Process openings: mullions, glass panes, door jambs, portal casings
        for op in openings:
            otype = op["type"]
            omin, omax = op["min"], op["max"]
            if otype == "window":
                _add_window_mullions_and_glass(
                    bm_mul, bm_gls, axis, omin, omax, mullion_spec, include_glass=True
                )
            elif otype == "sliding_door":
                _add_window_mullions_and_glass(
                    bm_mul,
                    bm_gls,
                    axis,
                    omin,
                    omax,
                    mullion_spec,
                    include_glass=True,
                    is_sliding_door=True,
                )
            elif otype == "door":
                # Sleek dark anodized front-door jamb casing (leaves >= 1.24m clear opening)
                jamb = 0.028
                if axis == "z":
                    _add_box_t(bm_mul, [omin[0], omin[1], omin[2] + 0.02], [omin[0] + jamb, omax[1], omax[2] - 0.02], mat_idx=0, bevel=0.004)
                    _add_box_t(bm_mul, [omax[0] - jamb, omin[1], omin[2] + 0.02], [omax[0], omax[1], omax[2] - 0.02], mat_idx=0, bevel=0.004)
                    _add_box_t(bm_mul, [omin[0], omax[1] - jamb, omin[2] + 0.02], [omax[0], omax[1], omax[2] - 0.02], mat_idx=0, bevel=0.004)
            elif otype == "portal":
                # Clean recessed dark walnut / anodized portal trim casing (zero reduction in clear width)
                trim_t = 0.018
                if kind == "exterior":
                    # Loft -> Roof Terrace walk-out doorway anodized threshold & jambs
                    _add_box_t(bm_mul, [omin[0] + 0.01, omin[1], omin[2]], [omax[0] - 0.01, omax[1], omin[2] + trim_t], mat_idx=0, bevel=0.003)
                    _add_box_t(bm_mul, [omin[0] + 0.01, omin[1], omax[2] - trim_t], [omax[0] - 0.01, omax[1], omax[2]], mat_idx=0, bevel=0.003)
                    _add_box_t(bm_mul, [omin[0] + 0.01, omax[1] - trim_t, omin[2]], [omax[0] - 0.01, omax[1], omax[2]], mat_idx=0, bevel=0.003)
                else:
                    # Interior warm-walnut portal liner
                    if axis == "x":
                        _add_box_t(bm_int, [omin[0] - 0.006, omin[1], omin[2]], [omax[0] + 0.006, omax[1], omin[2] + trim_t], mat_idx=1, bevel=0.003)
                        _add_box_t(bm_int, [omin[0] - 0.006, omin[1], omax[2] - trim_t], [omax[0] + 0.006, omax[1], omax[2]], mat_idx=1, bevel=0.003)
                        _add_box_t(bm_int, [omin[0] - 0.006, omax[1] - trim_t, omin[2]], [omax[0] + 0.006, omax[1], omax[2]], mat_idx=1, bevel=0.003)
                    else:
                        _add_box_t(bm_int, [omin[0], omin[1], omin[2] - 0.006], [omin[0] + trim_t, omax[1], omax[2] + 0.006], mat_idx=1, bevel=0.003)
                        _add_box_t(bm_int, [omax[0] - trim_t, omin[1], omin[2] - 0.006], [omax[0], omax[1], omax[2] + 0.006], mat_idx=1, bevel=0.003)
                        _add_box_t(bm_int, [omin[0], omax[1] - trim_t, omin[2] - 0.006], [omax[0], omax[1], omax[2] + 0.006], mat_idx=1, bevel=0.003)

    # --- Upper Living Atrium East Clerestory Gable Wall (encloses stairwell above Wellness Canopy) ---
    # Sits strictly above Roof_Wellness_Canopy (Y=3.36) up to sloped roof soffit at X:[0.48, 0.66], Z:[0.40, 1.96]
    atr_x0, atr_x1 = 0.48, 0.66
    atr_z0, atr_z1 = 0.40, 1.96
    atr_win_z0, atr_win_z1 = 0.56, 1.80
    atr_win_y0, atr_win_y1 = 3.52, 5.96
    # Bottom spandrel beam above wellness roof (3.36 -> 3.52)
    _add_box_t(bm_ext, [0.57, 3.36, atr_z0], [atr_x1, atr_win_y0, atr_z1], mat_idx=0, bevel=0.005)
    _add_box_t(bm_ext, [atr_x0, 3.36, atr_z0], [0.57, atr_win_y0, atr_z1], mat_idx=1, bevel=0.004)
    # North & South flanking piers
    for pz0, pz1 in ((atr_z0, atr_win_z0), (atr_win_z1, atr_z1)):
        _add_sloped_prism_t(
            bm_ext, 0.57, atr_x1, pz0, pz1,
            lambda _z: atr_win_y0, lambda z: roof_soffit_y(layout, z) + 0.015, mat_idx=0, bevel=0.005
        )
        _add_sloped_prism_t(
            bm_ext, atr_x0, 0.57, pz0, pz1,
            lambda _z: atr_win_y0, lambda z: roof_soffit_y(layout, z) + 0.015, mat_idx=1, bevel=0.004
        )
    # Sloped upper header above clerestory glass
    _add_sloped_prism_t(
        bm_ext, 0.57, atr_x1, atr_win_z0, atr_win_z1,
        lambda _z: atr_win_y1, lambda z: roof_soffit_y(layout, z) + 0.015, mat_idx=0, bevel=0.005
    )
    _add_sloped_prism_t(
        bm_ext, atr_x0, 0.57, atr_win_z0, atr_win_z1,
        lambda _z: atr_win_y1, lambda z: roof_soffit_y(layout, z) + 0.015, mat_idx=1, bevel=0.004
    )
    _add_window_mullions_and_glass(
        bm_mul,
        bm_gls,
        "x",
        [atr_x0, atr_win_y0, atr_win_z0],
        [atr_x1, atr_win_y1, atr_win_z1],
        mullion_spec,
        include_glass=True,
    )

    # --- Crisp Chamfered Architectural Corner Battens & SW Glass Corner Steel Post ---
    # SW double-height glass corner blackened-steel structural column
    _add_box_t(
        bm_mul,
        [-4.40, 0.28, 2.07],
        [-4.24, roof_soffit_y(layout, 2.16) + 0.01, 2.20],
        mat_idx=0,
        bevel=0.008,
        bevel_segs=2,
    )
    # Corner architectural vertical shadow trim battens at NW, NE, SE, Loft-SW
    corner_posts = [
        ([-4.418, 0.28, -3.218], [-4.365, 3.29, -3.165]),
        ([4.365, 0.28, -3.218], [4.418, roof_soffit_y(layout, -3.2) + 0.01, -3.165]),
        ([4.365, 0.28, 2.165], [4.418, 3.05, 2.218]),
        ([4.365, 3.28, 0.365], [4.418, roof_soffit_y(layout, 0.40) + 0.01, 0.418]),
        ([-1.415, 3.28, -0.215], [-1.365, roof_soffit_y(layout, -0.20) + 0.01, -0.165]),
        ([0.575, 0.28, 2.165], [0.635, roof_soffit_y(layout, 2.20) + 0.01, 2.218]),
    ]
    for cmin, cmax in corner_posts:
        _add_box_t(bm_ext, cmin, cmax, mat_idx=2, bevel=0.006, bevel_segs=1)

    created.append(
        _finalize_object("Cabin_Walls_Exterior", bm_ext, cabin_static, ext_mats, uv_scale=0.65)
    )
    created.append(
        _finalize_object("Cabin_Walls_Interior", bm_int, cabin_static, int_mats, uv_scale=0.65)
    )
    created.append(
        _finalize_object("Cabin_Window_Mullions", bm_mul, cabin_static, [mats["anodized_dark"]])
    )
    created.append(
        _finalize_object(
            "Glass_Exterior_Panes", bm_gls, win_glass, [mats["glass"]], weighted_normal=False
        )
    )

    # --- Mezzanine Frameless Glass Balustrade & Slim Dark Metal Handrail ---
    bal = mullion_spec["mezzanineBalustrade"]
    by0, by1 = float(bal["yMin"]), float(bal["yMax"])
    bgt = float(bal["glassThickness"])
    bm_bf = bmesh.new()
    bm_bg = bmesh.new()
    # 0=anodized_dark, 1=walnut (warm tactile top rail)
    for seg in bal["segments"]:
        s = seg["start"]
        e = seg["end"]
        sx, sz = float(s[0]), float(s[2])
        ex, ez = float(e[0]), float(e[2])
        if abs(sz - ez) < 1e-4:
            # X-aligned segment
            x0, x1 = min(sx, ex), max(sx, ex)
            _add_box_t(bm_bf, [x0, by0, sz - 0.022], [x1, by0 + 0.048, sz + 0.022], mat_idx=0, bevel=0.004)
            _add_box_t(bm_bf, [x0 - 0.015, by1 - 0.032, sz - 0.024], [x1 + 0.015, by1, sz + 0.024], mat_idx=1, bevel=0.005)
            _add_box_t(bm_bg, [x0 + 0.01, by0 + 0.045, sz - bgt * 0.5], [x1 - 0.01, by1 - 0.03, sz + bgt * 0.5], mat_idx=0)
        else:
            # Z-aligned segment
            z0, z1 = min(sz, ez), max(sz, ez)
            _add_box_t(bm_bf, [sx - 0.022, by0, z0], [sx + 0.022, by0 + 0.048, z1], mat_idx=0, bevel=0.004)
            _add_box_t(bm_bf, [sx - 0.024, by1 - 0.032, z0 - 0.015], [sx + 0.024, by1, z1 + 0.015], mat_idx=1, bevel=0.005)
            _add_box_t(bm_bg, [sx - bgt * 0.5, by0 + 0.045, z0 + 0.01], [sx + bgt * 0.5, by1 - 0.03, z1 - 0.01], mat_idx=0)

    # Corner slim blackened-steel stabilizer posts at balustrade junctions
    for px, pz in [(-1.40, 0.36), (-0.72, 0.36), (-0.72, -1.66), (0.48, 0.36), (0.48, -1.66)]:
        _add_box_t(bm_bf, [px - 0.018, by0, pz - 0.018], [px + 0.018, by1 - 0.03, pz + 0.018], mat_idx=0, bevel=0.004)

    created.append(
        _finalize_object(
            "Mezzanine_Balustrade_Frame",
            bm_bf,
            cabin_static,
            [mats["anodized_dark"], mats["walnut"]],
        )
    )
    created.append(
        _finalize_object(
            "Glass_Mezzanine_Balustrade",
            bm_bg,
            win_glass,
            [mats["glass"]],
            weighted_normal=False,
        )
    )

    return created


# ---------------------------------------------------------------------------
# 4. Double-Height Monolithic Basalt Fireplace, Logs, Embers & Chimney Flue
# ---------------------------------------------------------------------------


def build_fireplace_and_chimney(
    layout: dict, groups: dict, mats: Dict[str, bpy.types.Material]
) -> Tuple[List[bpy.types.Object], bpy.types.Object]:
    """Build Prop_Fireplace (at exact pivot), Chimney_Flue_Stack, and Emissive_Hearth_Embers."""
    created: List[bpy.types.Object] = []
    cabin_static = groups["Cabin_Static"]
    lights_emissive = groups["Lights_Emissive"]

    chim = layout["architecture"]["chimney"]
    hb = chim["hearthBaseBox"]
    fb = chim["fireboxBox"]
    fl = chim["flueBox"]

    prop_spec = get_prop_spec(layout, "Prop_Fireplace")
    pivot_b = t2b(prop_spec["animation"]["pivot"])

    # --- Prop_Fireplace: sculpted dark basalt hearth, deep recessed firebox, grate & charred logs ---
    bm = bmesh.new()
    # 0=basalt_stone, 1=obsidian_plinth, 2=anodized_dark (grate & liner), 3=charred_logs
    fp_mats = [mats["basalt_stone"], mats["obsidian_plinth"], mats["anodized_dark"], mats["charred_logs"]]

    # Recessed dark shadow toe kick under hearth bench (Y: 0.28 -> 0.34)
    _add_box_t(
        bm,
        [hb["min"][0], hb["min"][1], hb["min"][2] + 0.06],
        [hb["max"][0] - 0.06, hb["min"][1] + 0.06, hb["max"][2] - 0.06],
        mat_idx=1,
        bevel=0.006,
        offset_b=pivot_b,
    )
    # Monolithic cantilevered basalt hearth slab (Y: 0.34 -> 0.56)
    _add_box_t(
        bm,
        [hb["min"][0], hb["min"][1] + 0.06, hb["min"][2]],
        [hb["max"][0], hb["max"][1], hb["max"][2]],
        mat_idx=0,
        bevel=0.016,
        bevel_segs=2,
        offset_b=pivot_b,
    )

    # Firebox outer surround built as 4 solid monolithic walls leaving a deep open +X firebox cavity
    fx0, fy0, fz0 = fb["min"]
    fx1, fy1, fz1 = fb["max"]
    cav_z0, cav_z1 = fz0 + 0.14, fz1 - 0.14
    cav_y0, cav_y1 = fy0 + 0.04, fy1 - 0.14
    back_x = fx0 + 0.10

    # Back firebrick wall
    _add_box_t(bm, [fx0, fy0, fz0], [back_x, fy1, fz1], mat_idx=1, bevel=0.008, offset_b=pivot_b)
    # Left (-Z) & right (+Z) monolithic basalt jamb cheeks
    _add_box_t(bm, [back_x, fy0, fz0], [fx1, fy1, cav_z0], mat_idx=0, bevel=0.012, bevel_segs=2, offset_b=pivot_b)
    _add_box_t(bm, [back_x, fy0, cav_z1], [fx1, fy1, fz1], mat_idx=0, bevel=0.012, bevel_segs=2, offset_b=pivot_b)
    # Hearth floor ash lip & heavy stone lintel
    _add_box_t(bm, [back_x, fy0, cav_z0], [fx1, cav_y0, cav_z1], mat_idx=1, bevel=0.005, offset_b=pivot_b)
    _add_box_t(bm, [back_x, cav_y1, cav_z0], [fx1, fy1, cav_z1], mat_idx=0, bevel=0.012, bevel_segs=2, offset_b=pivot_b)

    # Crisp blackened-steel firebox bezel trim framing the hearth opening
    _add_box_t(bm, [fx1 - 0.03, cav_y0, cav_z0], [fx1 + 0.006, cav_y1, cav_z0 + 0.025], mat_idx=2, bevel=0.003, offset_b=pivot_b)
    _add_box_t(bm, [fx1 - 0.03, cav_y0, cav_z1 - 0.025], [fx1 + 0.006, cav_y1, cav_z1], mat_idx=2, bevel=0.003, offset_b=pivot_b)
    _add_box_t(bm, [fx1 - 0.03, cav_y1 - 0.025, cav_z0], [fx1 + 0.006, cav_y1, cav_z1], mat_idx=2, bevel=0.003, offset_b=pivot_b)

    # Blackened cast-iron log grate inside firebox
    for gz in [0.30, 0.42, 0.54, 0.66]:
        _add_box_t(
            bm,
            [back_x + 0.05, cav_y0 + 0.035, gz - 0.01],
            [fx1 - 0.08, cav_y0 + 0.055, gz + 0.01],
            mat_idx=2,
            bevel=0.002,
            offset_b=pivot_b,
        )
    for gx in [back_x + 0.09, fx1 - 0.12]:
        _add_box_t(
            bm,
            [gx - 0.012, cav_y0, 0.27],
            [gx + 0.012, cav_y0 + 0.038, 0.71],
            mat_idx=2,
            offset_b=pivot_b,
        )

    # Dark matte charred ash bed beneath grate so glowing volcanic coals sit in deep shadow
    _add_box_t(
        bm,
        [back_x + 0.02, cav_y0, cav_z0 + 0.04],
        [fx1 - 0.06, cav_y0 + 0.026, cav_z1 - 0.04],
        mat_idx=3,
        bevel=0.010,
        offset_b=pivot_b,
    )

    # Sculpted stacked charred firewood logs arranged in an authentic campfire pyramid
    log_defs = [
        # (center_three, radius, length, rot_euler_blender)
        ((-3.88, 0.695, 0.42), 0.044, 0.44, (0.06, 0.04, 0.22)),
        ((-3.83, 0.695, 0.59), 0.042, 0.42, (-0.05, 0.03, -0.24)),
        ((-3.91, 0.770, 0.50), 0.038, 0.40, (0.16, 0.22, 0.42)),
        ((-3.79, 0.760, 0.44), 0.035, 0.36, (-0.24, 0.16, -0.52)),
        ((-3.86, 0.825, 0.56), 0.032, 0.34, (0.28, -0.18, 0.30)),
    ]
    for c_t, rad, length, eul in log_defs:
        c_loc = t2b(c_t) - pivot_b
        rot_m = (
            Matrix.Rotation(eul[2], 4, "Z")
            @ Matrix.Rotation(eul[1], 4, "Y")
            @ Matrix.Rotation(eul[0], 4, "X")
            @ Matrix.Rotation(math.pi * 0.5, 4, "X")
        )
        ret = bmesh.ops.create_cone(
            bm,
            cap_ends=True,
            cap_tris=False,
            segments=10,
            radius1=rad,
            radius2=rad * 0.88,
            depth=length,
            matrix=Matrix.Translation(c_loc) @ rot_m,
        )
        vset = set(ret["verts"])
        for f in bm.faces:
            if all(v in vset for v in f.verts):
                f.material_index = 3

    prop_fp = _finalize_object(
        "Prop_Fireplace",
        bm,
        cabin_static,
        fp_mats,
        location=pivot_b,
        uv_scale=0.8,
        smooth_angle_deg=42.0,
    )
    created.append(prop_fp)

    # --- Emissive_Hearth_Embers (under Lights_Emissive): 1800K volcanic coals + sculpted amber flames ---
    bm_e = bmesh.new()
    # 0 = Mat_Emissive_Hearth (1800K molten ember coals), 1 = Mat_Emissive_Flames (sculpted #ff4d0a tongues)
    rng_fire = np.random.default_rng(777)

    # 22 individual angular glowing volcanic ember coals nestled strictly beneath & between the logs
    coal_coords = [
        (-3.86, 0.638, 0.36), (-3.80, 0.635, 0.40), (-3.92, 0.640, 0.44),
        (-3.84, 0.645, 0.46), (-3.76, 0.636, 0.48), (-3.90, 0.648, 0.50),
        (-3.82, 0.642, 0.52), (-3.74, 0.634, 0.54), (-3.88, 0.644, 0.56),
        (-3.81, 0.638, 0.60), (-3.86, 0.636, 0.64), (-3.78, 0.634, 0.44),
        (-3.87, 0.665, 0.48), (-3.83, 0.672, 0.53), (-3.89, 0.675, 0.42),
        (-3.79, 0.662, 0.57), (-3.85, 0.680, 0.50), (-3.82, 0.668, 0.45),
        (-3.93, 0.642, 0.54), (-3.77, 0.636, 0.62), (-3.85, 0.638, 0.33),
        (-3.83, 0.640, 0.67),
    ]
    for cx, cy, cz in coal_coords:
        rx = float(rng_fire.uniform(0.018, 0.036))
        ry = float(rng_fire.uniform(0.016, 0.034))
        rz = float(rng_fire.uniform(0.012, 0.024))
        yaw = float(rng_fire.uniform(0.0, math.pi * 2.0))
        xf = (
            Matrix.Translation(t2b((cx, cy, cz)))
            @ Matrix.Rotation(yaw, 4, "Z")
            @ Matrix.Diagonal((rx, ry, rz, 1.0))
        )
        ret = bmesh.ops.create_icosphere(bm_e, subdivisions=1, radius=1.0, matrix=xf)
        vset = set(ret["verts"])
        for f in bm_e.faces:
            if all(v in vset for v in f.verts):
                f.material_index = 0

    # 9 sculpted thin curved tapered flame tongues curling upward between the crossed charred logs
    flame_specs = [
        # (base_x, base_y, base_z, height, width, curl_x, curl_z, yaw_deg)
        (-3.85, 0.69, 0.50, 0.29, 0.058, 0.022, -0.018, 12.0),
        (-3.82, 0.70, 0.45, 0.24, 0.048, -0.018, 0.020, -28.0),
        (-3.88, 0.71, 0.55, 0.25, 0.050, 0.016, 0.022, 36.0),
        (-3.80, 0.68, 0.53, 0.19, 0.042, -0.020, -0.015, -52.0),
        (-3.87, 0.69, 0.43, 0.21, 0.044, 0.015, -0.022, 65.0),
        (-3.84, 0.73, 0.48, 0.22, 0.040, -0.014, 0.016, -15.0),
        (-3.86, 0.72, 0.58, 0.17, 0.036, 0.018, 0.012, 48.0),
        (-3.78, 0.68, 0.47, 0.15, 0.034, -0.012, -0.014, -70.0),
        (-3.89, 0.69, 0.49, 0.18, 0.038, 0.014, 0.018, 22.0),
    ]
    for fx, fy, fz, fh, fw, cx_off, cz_off, yaw_deg in flame_specs:
        base_b = t2b((fx, fy, fz))
        yaw = math.radians(yaw_deg)
        ca, sa = math.cos(yaw), math.sin(yaw)
        rings = []
        n_steps = 6
        n_seg = 6
        for si in range(n_steps):
            t = si / float(n_steps - 1)
            # Bulge slightly near base then taper smoothly to a delicate dancing tip
            rad_u = fw * (math.sin(t * math.pi * 0.85) * 0.75 + 0.35 * (1.0 - t)) * (1.0 - t * 0.92)
            rad_v = rad_u * 0.38  # thin ribbon-like architectural flame cross-section
            dx = cx_off * (t ** 1.6) * math.sin(t * math.pi * 1.3 + 0.5)
            dy = -cz_off * (t ** 1.6)
            dz = fh * t
            ring = []
            for k in range(n_seg):
                ang = 2.0 * math.pi * k / n_seg + t * 0.55  # subtle organic spiral twist
                lx = rad_u * math.cos(ang)
                ly = rad_v * math.sin(ang)
                wx = base_b.x + dx + lx * ca - ly * sa
                wy = base_b.y + dy + lx * sa + ly * ca
                wz = base_b.z + dz
                ring.append(bm_e.verts.new((wx, wy, wz)))
            rings.append(ring)
        tip = bm_e.verts.new((base_b.x + cx_off * 0.9, base_b.y - cz_off * 0.9, base_b.z + fh * 1.04))
        for si in range(n_steps - 1):
            r0, r1 = rings[si], rings[si + 1]
            for k in range(n_seg):
                kn = (k + 1) % n_seg
                face = bm_e.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
                face.material_index = 1
        top_r = rings[-1]
        for k in range(n_seg):
            kn = (k + 1) % n_seg
            face = bm_e.faces.new((top_r[k], top_r[kn], tip))
            face.material_index = 1

    created.append(
        _finalize_object(
            "Emissive_Hearth_Embers",
            bm_e,
            lights_emissive,
            [mats["emissive_hearth"], mats["emissive_flames"]],
            smooth_angle_deg=70.0,
            weighted_normal=False,
        )
    )

    # --- Chimney_Flue_Stack (double-height dark basalt & blackened-steel flue through roof collar) ---
    bm_c = bmesh.new()
    # 0=anodized_dark (blackened steel flue), 1=basalt_stone (lower architectural breast), 2=zinc_roof (cap)
    flx0, fly0, flz0 = fl["min"]
    flx1, fly1, flz1 = fl["max"]

    # Lower architectural basalt breast (Y: 1.38 -> 2.85) with sleek horizontal shadow reveals
    _add_box_t(bm_c, [flx0 + 0.02, fly0, flz0 + 0.02], [flx1 - 0.02, 2.82, flz1 - 0.02], mat_idx=1, bevel=0.015, bevel_segs=2)
    _add_box_t(bm_c, [flx0 + 0.04, 2.82, flz0 + 0.04], [flx1 - 0.04, 2.86, flz1 - 0.04], mat_idx=0, bevel=0.004)

    # Upper monolithic matte-blackened steel chimney flue shaft piercing cleanly through roof collar (4cm clearance!)
    _add_box_t(bm_c, [flx0, 2.86, flz0], [flx1, fly1, flz1], mat_idx=0, bevel=0.014, bevel_segs=2)

    # Recessed architectural band details along the tall double-height flue
    for band_y in (4.30, 5.72):
        _add_box_t(
            bm_c,
            [flx0 - 0.008, band_y, flz0 - 0.008],
            [flx1 + 0.008, band_y + 0.028, flz1 + 0.008],
            mat_idx=2,
            bevel=0.004,
        )

    # Chimney top louvered spark-arrestor hood & overhanging rain cap (Y: 7.25 -> 7.46)
    _add_box_t(bm_c, [flx0 + 0.08, fly1, flz0 + 0.08], [flx0 + 0.13, fly1 + 0.16, flz0 + 0.13], mat_idx=0)
    _add_box_t(bm_c, [flx1 - 0.13, fly1, flz0 + 0.08], [flx1 - 0.08, fly1 + 0.16, flz0 + 0.13], mat_idx=0)
    _add_box_t(bm_c, [flx0 + 0.08, fly1, flz1 - 0.13], [flx0 + 0.13, fly1 + 0.16, flz1 - 0.08], mat_idx=0)
    _add_box_t(bm_c, [flx1 - 0.13, fly1, flz1 - 0.13], [flx1 - 0.08, fly1 + 0.16, flz1 - 0.08], mat_idx=0)
    _add_box_t(
        bm_c,
        [flx0 - 0.05, fly1 + 0.15, flz0 - 0.05],
        [flx1 + 0.05, fly1 + 0.21, flz1 + 0.05],
        mat_idx=2,
        bevel=0.012,
        bevel_segs=2,
    )

    created.append(
        _finalize_object(
            "Chimney_Flue_Stack",
            bm_c,
            cabin_static,
            [mats["anodized_dark"], mats["basalt_stone"], mats["zinc_roof"]],
            uv_scale=0.5,
        )
    )
    return created, prop_fp


# ---------------------------------------------------------------------------
# 5. Floating L-Turn Timber Stairs & Warm Under-Tread Accent Strips
# ---------------------------------------------------------------------------


def _add_angled_beam_t(
    bm: bmesh.types.BMesh,
    p_start_t: Sequence[float],
    p_end_t: Sequence[float],
    width: float,
    depth: float,
    mat_idx: int = 0,
) -> None:
    """Add a clean rectangular steel stringer / handrail beam connecting two 3D Three.js points."""
    p0 = t2b(p_start_t)
    p1 = t2b(p_end_t)
    v = p1 - p0
    length = v.length
    if length < 1e-4:
        return
    z_axis = v.normalized()
    up_hint = Vector((0.0, 0.0, 1.0))
    if abs(z_axis.dot(up_hint)) > 0.99:
        up_hint = Vector((1.0, 0.0, 0.0))
    x_axis = up_hint.cross(z_axis).normalized()
    y_axis = z_axis.cross(x_axis).normalized()

    rot = Matrix((x_axis, y_axis, z_axis)).transposed().to_4x4()
    mid = 0.5 * (p0 + p1)
    xf = Matrix.Translation(mid) @ rot @ Matrix.Diagonal((width, depth, length, 1.0))
    ret = bmesh.ops.create_cube(bm, size=1.0, matrix=xf)
    vset = set(ret["verts"])
    edges = [e for e in bm.edges if e.verts[0] in vset and e.verts[1] in vset]
    for f in bm.faces:
        if all(vv in vset for vv in f.verts):
            f.material_index = mat_idx
    bmesh.ops.bevel(
        bm,
        geom=edges,
        offset=min(0.004, width * 0.2, depth * 0.2),
        offset_type="OFFSET",
        segments=1,
        affect="EDGES",
        clamp_overlap=True,
    )


def build_floating_stairs(
    layout: dict, groups: dict, mats: Dict[str, bpy.types.Material]
) -> List[bpy.types.Object]:
    """Build exact 14 floating dark-walnut treads, mid-landing, steel spine, handrail & LED coves."""
    created: List[bpy.types.Object] = []
    cabin_static = groups["Cabin_Static"]
    lights_emissive = groups["Lights_Emissive"]
    stairs = layout["architecture"]["stairs"]

    bm_s = bmesh.new()
    # 0=walnut (treads & landing), 1=anodized_dark (steel mono-stringer, brackets & handrail)
    bm_led = bmesh.new()

    # Floating treads (exact bounds from layout['architecture']['stairs']['treads'])
    for tr in stairs["treads"]:
        tmin, tmax = tr["min"], tr["max"]
        leg = int(tr["leg"])
        # Beveled solid dark walnut tread slab
        _add_box_t(bm_s, tmin, tmax, mat_idx=0, bevel=0.007, bevel_segs=2)

        # Slim blackened-steel support saddle bracket underneath each tread
        cx = 0.5 * (tmin[0] + tmax[0])
        cz = 0.5 * (tmin[2] + tmax[2])
        if leg == 1:
            _add_box_t(
                bm_s,
                [tmin[0] + 0.03, tmin[1] - 0.035, cz - 0.14],
                [tmax[0] - 0.03, tmin[1], cz + 0.14],
                mat_idx=1,
                bevel=0.003,
            )
            # Warm recessed LED strip under front nose (-X approach edge)
            _add_box_t(
                bm_led,
                [tmin[0] + 0.015, tmin[1] - 0.010, tmin[2] + 0.08],
                [tmin[0] + 0.035, tmin[1], tmax[2] - 0.08],
                mat_idx=0,
            )
        else:
            _add_box_t(
                bm_s,
                [cx - 0.14, tmin[1] - 0.035, tmin[2] + 0.03],
                [cx + 0.14, tmin[1], tmax[2] - 0.03],
                mat_idx=1,
                bevel=0.003,
            )
            # Warm recessed LED strip under front nose (+Z approach edge)
            _add_box_t(
                bm_led,
                [tmin[0] + 0.08, tmin[1] - 0.010, tmax[2] - 0.035],
                [tmax[0] - 0.08, tmin[1], tmax[2] - 0.015],
                mat_idx=0,
            )

    # Mid-landing platform
    ml = stairs["midLanding"]["box"]
    _add_box_t(bm_s, ml["min"], ml["max"], mat_idx=0, bevel=0.008, bevel_segs=2)
    # Structural blackened-steel frame tray under mid-landing + slim steel corner floor column
    _add_box_t(
        bm_s,
        [ml["min"][0] + 0.05, ml["min"][1] - 0.08, ml["min"][2] + 0.05],
        [ml["max"][0] - 0.05, ml["min"][1], ml["max"][2] - 0.05],
        mat_idx=1,
        bevel=0.005,
    )
    # Subtle warm cove LED under mid-landing outer edge
    _add_box_t(
        bm_led,
        [ml["min"][0] + 0.02, ml["min"][1] - 0.012, ml["min"][2] + 0.08],
        [ml["min"][0] + 0.045, ml["min"][1], ml["max"][2] - 0.08],
        mat_idx=0,
    )

    # Sculpted blackened-steel central mono-stringer spine (Leg 1 + Leg 2)
    _add_angled_beam_t(bm_s, [-1.64, 0.37, 1.34], [-0.52, 1.12, 1.34], width=0.14, depth=0.15, mat_idx=1)
    _add_angled_beam_t(bm_s, [-0.12, 1.10, 0.90], [-0.12, 3.16, -1.66], width=0.14, depth=0.16, mat_idx=1)
    # Vertical steel base anchor plate at foot of Leg 1 & corner support under mid-landing
    _add_box_t(bm_s, [-1.80, 0.28, 1.18], [-1.62, 0.30, 1.50], mat_idx=1, bevel=0.003)
    _add_box_t(bm_s, [0.32, 0.28, 1.78], [0.44, ml["min"][1] - 0.06, 1.90], mat_idx=1, bevel=0.006)

    # Sleek minimalist blackened-steel inner handrail following Leg 1 & Leg 2 up to mezzanine balustrade
    _add_angled_beam_t(bm_s, [-1.62, 1.34, 0.76], [-0.72, 2.04, 0.76], width=0.034, depth=0.034, mat_idx=1)
    _add_angled_beam_t(bm_s, [-0.72, 2.04, 0.76], [-0.72, 4.30, -1.66], width=0.034, depth=0.034, mat_idx=1)
    # Slim vertical handrail stanchions mounted neatly onto tread edges
    stanchions = [
        ([-1.60, 0.45, 0.76], 1.34),
        ([-0.72, 1.16, 0.76], 2.04),
        ([-0.72, 1.93, -0.10], 2.86),
        ([-0.72, 2.68, -1.06], 3.74),
    ]
    for base_t, top_y in stanchions:
        _add_box_t(
            bm_s,
            [base_t[0] - 0.012, base_t[1], base_t[2] - 0.012],
            [base_t[0] + 0.012, top_y, base_t[2] + 0.012],
            mat_idx=1,
            bevel=0.002,
        )

    created.append(
        _finalize_object(
            "Stairs_Floating_Timber",
            bm_s,
            cabin_static,
            [mats["walnut"], mats["anodized_dark"]],
            uv_scale=0.65,
        )
    )
    created.append(
        _finalize_object(
            "Emissive_Stair_LEDs",
            bm_led,
            lights_emissive,
            [mats["emissive_stair_cove"]],
            weighted_normal=False,
        )
    )
    return created


# ---------------------------------------------------------------------------
# 6. Cantilevered Slatted Timber Deck & Monolithic Stone Steps w/ LED Coves
# ---------------------------------------------------------------------------


def build_deck_and_steps(
    layout: dict, groups: dict, mats: Dict[str, bpy.types.Material]
) -> List[bpy.types.Object]:
    """Build cantilevered slatted dark-timber deck, monolithic stone steps, and step cove LEDs."""
    created: List[bpy.types.Object] = []
    cabin_static = groups["Cabin_Static"]
    lights_emissive = groups["Lights_Emissive"]
    floors = layout["architecture"]["floors"]

    df = floors["deckFront"]
    de = floors["deckEast"]
    df_min, df_max = df["box"]["min"], df["box"]["max"]
    de_min, de_max = de["box"]["min"], de["box"]["max"]
    c_inset = float(df["cantileverSupportInset"])

    bm_d = bmesh.new()
    # 0=deck_timber, 1=obsidian_plinth (cantilevered sub-base), 2=anodized_dark (perimeter fascia)

    # Recessed dark structural cantilever base (creates deep floating shadow beneath deck perimeter!)
    _add_box_t(
        bm_d,
        [df_min[0] + c_inset, 0.0, df_min[2]],
        [df_max[0] - c_inset, 0.145, df_max[2] - c_inset],
        mat_idx=1,
        bevel=0.008,
    )
    _add_box_t(
        bm_d,
        [de_min[0], 0.0, de_min[2] + c_inset],
        [de_max[0] - c_inset, 0.145, de_max[2]],
        mat_idx=1,
        bevel=0.008,
    )

    # Dark sub-frame tray (Y: 0.145 -> 0.205) so gaps between slats stay deep matte obsidian
    _add_box_t(
        bm_d,
        [df_min[0] + 0.04, 0.145, df_min[2] + 0.01],
        [df_max[0] - 0.04, 0.205, df_max[2] - 0.04],
        mat_idx=1,
    )
    _add_box_t(
        bm_d,
        [de_min[0] + 0.01, 0.145, de_min[2] + 0.04],
        [de_max[0] - 0.04, 0.205, de_max[2] + 0.01],
        mat_idx=1,
    )

    # Crisp dark anodized perimeter fascia edge band wrapping cantilevered deck
    band_t = 0.042
    _add_box_t(bm_d, [df_min[0], 0.14, df_max[2] - band_t], [df_max[0], 0.238, df_max[2]], mat_idx=2, bevel=0.006)
    _add_box_t(bm_d, [df_min[0], 0.14, df_min[2]], [df_min[0] + band_t, 0.238, df_max[2] - band_t], mat_idx=2, bevel=0.006)
    _add_box_t(bm_d, [df_max[0] - band_t, 0.14, de_min[2]], [df_max[0], 0.238, df_max[2] - band_t], mat_idx=2, bevel=0.006)
    _add_box_t(bm_d, [de_min[0], 0.14, de_min[2]], [de_max[0] - band_t, 0.238, de_min[2] + band_t], mat_idx=2, bevel=0.006)

    # Individual beveled dark-timber deck slats on Front Deck (running along X)
    slat_pitch = 0.155
    gap = 0.013
    z = df_min[2] + 0.012
    while z < df_max[2] - band_t - 0.01:
        zn = min(z + slat_pitch, df_max[2] - band_t - 0.006)
        _add_box_t(
            bm_d,
            [df_min[0] + band_t + 0.005, 0.205, z + gap * 0.5],
            [df_max[0] - band_t - 0.005, df_max[1], zn - gap * 0.5],
            mat_idx=0,
            bevel=0.004,
            bevel_segs=1,
        )
        z = zn

    # Individual beveled dark-timber deck slats on East Deck (running along Z for crisp visual miter)
    x = de_min[0] + 0.012
    while x < de_max[0] - band_t - 0.01:
        xn = min(x + slat_pitch, de_max[0] - band_t - 0.006)
        _add_box_t(
            bm_d,
            [x + gap * 0.5, 0.205, de_min[2] + band_t + 0.005],
            [xn - gap * 0.5, de_max[1], de_max[2] - 0.008],
            mat_idx=0,
            bevel=0.004,
            bevel_segs=1,
        )
        x = xn

    created.append(
        _finalize_object(
            "Cabin_Deck",
            bm_d,
            cabin_static,
            [mats["deck_timber"], mats["obsidian_plinth"], mats["anodized_dark"]],
            uv_scale=0.55,
        )
    )

    # --- Monolithic Dark-Basalt Front Stone Steps & Recessed Warm Cove LED Strips ---
    bm_st = bmesh.new()
    # 0=basalt_stone, 1=obsidian_plinth (recessed shadow riser)
    for st in floors["frontStoneSteps"]:
        sid = st["id"]
        smin, smax = st["box"]["min"], st["box"]["max"]
        if sid == "step_apron":
            _add_box_t(bm_st, smin, smax, mat_idx=0, bevel=0.006, bevel_segs=1)
        else:
            # Recessed dark shadow riser underneath monolithic floating stone tread
            tread_h = 0.042
            _add_box_t(
                bm_st,
                [smin[0] + 0.05, 0.0, smin[2]],
                [smax[0] - 0.05, smax[1] - tread_h, smax[2] - 0.055],
                mat_idx=1,
            )
            # Cantilevered beveled monolithic dark basalt tread slab
            _add_box_t(
                bm_st,
                [smin[0], smax[1] - tread_h, smin[2]],
                [smax[0], smax[1], smax[2]],
                mat_idx=0,
                bevel=0.011,
                bevel_segs=2,
            )

            # Warm glowing under-tread LED cove strip tucked cleanly behind cantilevered stone nose
            led_y = st.get("ledStripY")
            if led_y is not None:
                bm_l = bmesh.new()
                _add_box_t(
                    bm_l,
                    [smin[0] + 0.12, float(led_y) - 0.016, smax[2] - 0.044],
                    [smax[0] - 0.12, float(led_y), smax[2] - 0.014],
                    mat_idx=0,
                )
                led_name = f"Emissive_Step_LED_{sid.replace('step_', '').capitalize()}"
                created.append(
                    _finalize_object(
                        led_name,
                        bm_l,
                        lights_emissive,
                        [mats["emissive_step_led"]],
                        weighted_normal=False,
                    )
                )

    # Bonus warm recessed deck-front cove LED strip directly above step_upper
    bm_dl = bmesh.new()
    _add_box_t(
        bm_dl,
        [-3.06, 0.188, df_max[2] - 0.044],
        [3.46, 0.205, df_max[2] - 0.014],
        mat_idx=0,
    )
    created.append(
        _finalize_object(
            "Emissive_Step_LED_Deck",
            bm_dl,
            lights_emissive,
            [mats["emissive_step_led"]],
            weighted_normal=False,
        )
    )

    created.append(
        _finalize_object(
            "Cabin_Front_Steps",
            bm_st,
            cabin_static,
            [mats["basalt_stone"], mats["obsidian_plinth"]],
            uv_scale=0.45,
        )
    )
    return created


# ---------------------------------------------------------------------------
# 7. Detachable Sloped Standing-Seam Roof, Wellness Canopy & 10 Soffit Pods
# ---------------------------------------------------------------------------


def build_roof_detachable(
    layout: dict, groups: dict, mats: Dict[str, bpy.types.Material]
) -> List[bpy.types.Object]:
    """Build detachable unified monopitch roof (with chimney cutout & standing seams), canopy & 10 soffit lights."""
    created: List[bpy.types.Object] = []
    roof_group = groups["Roof_Detachable"]
    roof_spec = layout["architecture"]["roof"]
    sp = roof_spec["slopePlane"]
    thickness = float(sp["thickness"])
    snow_lip = float(sp["snowLipHeight"])

    plates_by_id = {p["id"]: p for p in roof_spec["plates"]}
    loft_fp = plates_by_id["Roof_Main_LoftWing"]["footprintXZ"]
    liv_fp = plates_by_id["Roof_Main_LivingWing"]["footprintXZ"]
    cut = plates_by_id["Roof_Main_LivingWing"]["chimneyCollarCutoutXZ"]
    well_p = plates_by_id["Roof_Wellness_Canopy"]

    # --- Upper Monopitch Roof: exact non-overlapping union of LoftWing + LivingWing minus chimney cutout ---
    solid_rects = [
        (float(loft_fp["minX"]), float(loft_fp["maxX"]), float(loft_fp["minZ"]), float(loft_fp["maxZ"])),
        (float(liv_fp["minX"]), float(liv_fp["maxX"]), float(liv_fp["minZ"]), float(liv_fp["maxZ"])),
    ]
    hole_rects = [
        (float(cut["minX"]), float(cut["maxX"]), float(cut["minZ"]), float(cut["maxZ"])),
    ]
    roof_cells = _subtract_2d_rects(solid_rects, hole_rects)

    bm_r = bmesh.new()
    # 0=zinc_roof (top & standing seams), 1=cedar_interior (warm honey-cedar soffit),
    # 2=shou_sugi_ban (dark architectural timber fascia), 3=anodized_dark (flashing & drip trim)
    roof_mats = [mats["zinc_roof"], mats["cedar_interior"], mats["shou_sugi_ban"], mats["anodized_dark"]]

    def y_sof(z_val: float) -> float:
        return roof_soffit_y(layout, z_val)

    def y_top(z_val: float) -> float:
        return roof_soffit_y(layout, z_val) + thickness

    for rx0, rx1, rz0, rz1 in roof_cells:
        _add_sloped_prism_t(
            bm_r,
            rx0,
            rx1,
            rz0,
            rz1,
            y_sof,
            y_top,
            mat_idx=2,
            mat_top=0,
            mat_bottom=1,
            bevel=0.008,
            bevel_segs=1,
        )

    # Raised standing-seam dark zinc ribs running along Z across the entire upper roof
    seam_pitch = 0.56
    seam_w = 0.026
    seam_h = 0.036
    x_min_all = min(float(loft_fp["minX"]), float(liv_fp["minX"]))
    x_max_all = max(float(loft_fp["maxX"]), float(liv_fp["maxX"]))
    xs = x_min_all + 0.28
    while xs < x_max_all - 0.16:
        # Intersect vertical seam line x=xs with our non-overlapping roof_cells
        z_segs: List[Tuple[float, float]] = []
        for rx0, rx1, rz0, rz1 in roof_cells:
            if rx0 + 0.05 <= xs <= rx1 - 0.05:
                z_segs.append((rz0 + 0.08, rz1 - 0.08))
        # Merge touching Z segments so ribs stay continuous
        z_segs.sort()
        merged_z: List[Tuple[float, float]] = []
        for zs0, zs1 in z_segs:
            if merged_z and zs0 <= merged_z[-1][1] + 0.18:
                merged_z[-1] = (merged_z[-1][0], max(merged_z[-1][1], zs1))
            else:
                merged_z.append((zs0, zs1))
        for zs0, zs1 in merged_z:
            if zs1 - zs0 > 0.15:
                _add_sloped_prism_t(
                    bm_r,
                    xs - seam_w * 0.5,
                    xs + seam_w * 0.5,
                    zs0,
                    zs1,
                    y_top,
                    lambda z_val: y_top(z_val) + seam_h,
                    mat_idx=0,
                    bevel=0.004,
                )
        xs += seam_pitch

    # Crisp dark-zinc perimeter parapet fascia cap / snow lip around the entire 8-edge outer polygon
    fascia_w = 0.095
    perim_strips = [
        # (x0, x1, z0, z1)
        (float(loft_fp["minX"]), float(loft_fp["maxX"]), float(loft_fp["minZ"]), float(loft_fp["minZ"]) + fascia_w),  # rear
        (float(loft_fp["maxX"]) - fascia_w, float(loft_fp["maxX"]), float(loft_fp["minZ"]), float(loft_fp["maxZ"])),  # east loft
        (float(liv_fp["maxX"]), float(loft_fp["maxX"]), float(loft_fp["maxZ"]) - fascia_w, float(loft_fp["maxZ"])),   # south loft
        (float(liv_fp["maxX"]) - fascia_w, float(liv_fp["maxX"]), float(loft_fp["maxZ"]) - fascia_w, float(liv_fp["maxZ"])),  # east living
        (float(liv_fp["minX"]), float(liv_fp["maxX"]), float(liv_fp["maxZ"]) - fascia_w, float(liv_fp["maxZ"])),      # front eave
        (float(liv_fp["minX"]), float(liv_fp["minX"]) + fascia_w, float(liv_fp["minZ"]), float(liv_fp["maxZ"])),      # west living
        (float(liv_fp["minX"]), float(loft_fp["minX"]) + fascia_w, float(liv_fp["minZ"]), float(liv_fp["minZ"]) + fascia_w),  # north terrace step
        (float(loft_fp["minX"]), float(loft_fp["minX"]) + fascia_w, float(loft_fp["minZ"]), float(liv_fp["minZ"]) + fascia_w),  # west loft
    ]
    for px0, px1, pz0, pz1 in perim_strips:
        _add_sloped_prism_t(
            bm_r,
            px0 - 0.012,
            px1 + 0.012,
            pz0 - 0.012,
            pz1 + 0.012,
            lambda z_val: y_top(z_val) - 0.02,
            lambda z_val: y_top(z_val) + snow_lip,
            mat_idx=3,
            bevel=0.008,
            bevel_segs=1,
        )

    # Raised blackened-steel chimney flashing collar lining the exact 4cm cutout
    cb = 0.045
    cx0, cx1, cz0, cz1 = float(cut["minX"]), float(cut["maxX"]), float(cut["minZ"]), float(cut["maxZ"])
    for fx0, fx1, fz0, fz1 in [
        (cx0 - cb, cx1 + cb, cz0 - cb, cz0),
        (cx0 - cb, cx1 + cb, cz1, cz1 + cb),
        (cx0 - cb, cx0, cz0, cz1),
        (cx1, cx1 + cb, cz0, cz1),
    ]:
        _add_sloped_prism_t(
            bm_r,
            fx0,
            fx1,
            fz0,
            fz1,
            lambda z_val: y_sof(z_val) - 0.015,
            lambda z_val: y_top(z_val) + 0.10,
            mat_idx=3,
            bevel=0.005,
        )

    created.append(
        _finalize_object("Roof_Upper_Main", bm_r, roof_group, roof_mats, uv_scale=0.45)
    )

    # --- Lower Roof_Wellness_Canopy (under Roof_Detachable) ---
    wfp = well_p["footprintXZ"]
    wy0, wy1 = float(well_p["flatYMin"]), float(well_p["flatYMax"])
    bm_w = bmesh.new()
    _add_box_t(
        bm_w,
        [float(wfp["minX"]), wy0, float(wfp["minZ"])],
        [float(wfp["maxX"]), wy1, float(wfp["maxZ"])],
        mat_idx=2,
        mat_top=0,
        mat_bottom=1,
        bevel=0.010,
        bevel_segs=2,
    )
    # Crisp raised dark anodized coping parapet rim on wellness canopy
    for rx0, rx1, rz0, rz1 in [
        (float(wfp["minX"]), float(wfp["maxX"]), float(wfp["maxZ"]) - 0.09, float(wfp["maxZ"]) + 0.01),
        (float(wfp["maxX"]) - 0.09, float(wfp["maxX"]) + 0.01, float(wfp["minZ"]), float(wfp["maxZ"])),
        (float(wfp["minX"]), float(wfp["maxX"]), float(wfp["minZ"]), float(wfp["minZ"]) + 0.08),
    ]:
        _add_box_t(bm_w, [rx0, wy1 - 0.01, rz0], [rx1, wy1 + 0.065, rz1], mat_idx=3, bevel=0.006)

    # Matching standing-seam zinc architectural ribs across wellness canopy foreground roof
    wx_s = float(wfp["minX"]) + 0.36
    while wx_s < float(wfp["maxX"]) - 0.22:
        _add_box_t(
            bm_w,
            [wx_s - 0.013, wy1, float(wfp["minZ"]) + 0.10],
            [wx_s + 0.013, wy1 + 0.032, float(wfp["maxZ"]) - 0.11],
            mat_idx=0,
            bevel=0.004,
        )
        wx_s += 0.56

    created.append(
        _finalize_object("Roof_Wellness_Canopy", bm_w, roof_group, roof_mats, uv_scale=0.5)
    )

    # --- 10 Recessed Architectural Soffit Downlight Pods (bezels + Emissive_Soffit_* under Roof_Detachable) ---
    bm_bez = bmesh.new()
    pitch_rad = math.radians(float(sp["pitchDegrees"]))

    for idx, dl in enumerate(layout["architecture"]["soffitDownlights"], start=1):
        dl_id = dl["id"]
        px, py_decl, pz = dl["position"]
        is_upper = py_decl > 4.5
        # Anchor cleanly flush against actual soffit elevation
        soffit_here = roof_soffit_y(layout, pz) if is_upper else wy0
        center_b = t2b((px, soffit_here, pz))
        # Tilt bezel to align flush with sloped roof soffit (+4.88° around Blender X -> rises toward -Y/+Z)
        tilt = Matrix.Rotation(-pitch_rad, 4, "X") if is_upper else Matrix.Identity(4)

        # Dark matte-black anodized recessed circular bezel ring (8-segment hollow collar)
        segs = 18
        r_out, r_in = 0.072, 0.048
        h_ring = 0.022
        xf_ring = Matrix.Translation(center_b) @ tilt
        # Build hollow ring cleanly via 2 rings of quads
        ring_v = []
        for s_i in range(segs):
            ang = 2.0 * math.pi * s_i / segs
            ca, sa = math.cos(ang), math.sin(ang)
            v0 = bm_bez.verts.new(xf_ring @ Vector((r_out * ca, r_out * sa, -0.005)))
            v1 = bm_bez.verts.new(xf_ring @ Vector((r_in * ca, r_in * sa, -0.005)))
            v2 = bm_bez.verts.new(xf_ring @ Vector((r_in * ca, r_in * sa, h_ring)))
            v3 = bm_bez.verts.new(xf_ring @ Vector((r_out * ca, r_out * sa, h_ring)))
            ring_v.append((v0, v1, v2, v3))
        for s_i in range(segs):
            a = ring_v[s_i]
            b = ring_v[(s_i + 1) % segs]
            bm_bez.faces.new((a[0], b[0], b[1], a[1]))  # bottom flange
            bm_bez.faces.new((a[1], b[1], b[2], a[2]))  # inner baffle wall
            bm_bez.faces.new((a[3], a[2], b[2], b[3]))  # top cap
            bm_bez.faces.new((a[0], a[3], b[3], b[0]))  # outer wall

        # Individual glowing warm recessed lens disc named Emissive_Soffit_* under Roof_Detachable
        bm_lens = bmesh.new()
        lens_xf = Matrix.Translation(Vector((0.0, 0.0, 0.002))) @ tilt
        bmesh.ops.create_cone(
            bm_lens,
            cap_ends=True,
            cap_tris=False,
            segments=18,
            radius1=r_in - 0.002,
            radius2=r_in - 0.002,
            depth=0.012,
            matrix=lens_xf,
        )
        lens_name = f"Emissive_{dl_id}" if dl_id.startswith("Soffit_") else f"Emissive_Soffit_{idx:02d}"
        created.append(
            _finalize_object(
                lens_name,
                bm_lens,
                roof_group,
                [mats["emissive_soffit"]],
                location=center_b,
                weighted_normal=False,
            )
        )

    created.append(
        _finalize_object("Roof_Soffit_Bezels", bm_bez, roof_group, [mats["anodized_dark"]])
    )
    return created


# ---------------------------------------------------------------------------
# 8. Interactive Architectural Props (Exact Pivots & Node Names)
# ---------------------------------------------------------------------------


def build_interactive_props(
    layout: dict, groups: dict, mats: Dict[str, bpy.types.Material]
) -> Tuple[List[bpy.types.Object], Dict[str, bpy.types.Object]]:
    """Build Prop_Front_Door, Prop_Patio_Door, Prop_Loft_Blinds, Prop_Main_Dimmer, Prop_Garden_Lights."""
    created: List[bpy.types.Object] = []
    prop_map: Dict[str, bpy.types.Object] = {}
    cabin_static = groups["Cabin_Static"]
    lights_emissive = groups["Lights_Emissive"]

    # -----------------------------------------------------------------------
    # A. Prop_Front_Door (hinge pivot [-3.38, 0.28, 2.08], swings inward +Y)
    # -----------------------------------------------------------------------
    fd_spec = get_prop_spec(layout, "Prop_Front_Door")
    fd_pivot = t2b(fd_spec["animation"]["pivot"])
    bm_fd = bmesh.new()
    # 0=shou_sugi_ban, 1=cedar_interior, 2=anodized_dark, 3=brushed_brass, 4=glass
    fd_mats = [
        mats["shou_sugi_ban"],
        mats["cedar_interior"],
        mats["anodized_dark"],
        mats["brushed_brass"],
        mats["glass"],
    ]
    # Local door spans X:[0.0, 1.22], Z:[0.012, 2.39], Y:[-0.038, +0.038] (Blender -Y = exterior +Z)
    dw, dh, dt = 1.215, 2.385, 0.074
    slit_x0, slit_x1 = 0.84, 0.98
    slit_z0, slit_z1 = 0.34, 2.08
    # Left solid panel (0 -> slit_x0)
    _add_box_b(bm_fd, (0.0, -dt * 0.5, 0.012), (slit_x0, 0.0, dh), mat_idx=0, bevel=0.005)
    _add_box_b(bm_fd, (0.0, 0.0, 0.012), (slit_x0, dt * 0.5, dh), mat_idx=1, bevel=0.004)
    # Right stile (slit_x1 -> dw)
    _add_box_b(bm_fd, (slit_x1, -dt * 0.5, 0.012), (dw, 0.0, dh), mat_idx=0, bevel=0.005)
    _add_box_b(bm_fd, (slit_x1, 0.0, 0.012), (dw, dt * 0.5, dh), mat_idx=1, bevel=0.004)
    # Below & above vertical glass slit
    _add_box_b(bm_fd, (slit_x0, -dt * 0.5, 0.012), (slit_x1, 0.0, slit_z0), mat_idx=0, bevel=0.004)
    _add_box_b(bm_fd, (slit_x0, 0.0, 0.012), (slit_x1, dt * 0.5, slit_z0), mat_idx=1, bevel=0.004)
    _add_box_b(bm_fd, (slit_x0, -dt * 0.5, slit_z1), (slit_x1, 0.0, dh), mat_idx=0, bevel=0.004)
    _add_box_b(bm_fd, (slit_x0, 0.0, slit_z1), (slit_x1, dt * 0.5, dh), mat_idx=1, bevel=0.004)

    # Exterior charred vertical plank grooves on front door slab
    for bx in [0.06, 0.25, 0.44, 0.63]:
        _add_box_b(bm_fd, (bx, -dt * 0.5 - 0.008, 0.04), (bx + 0.175, -dt * 0.5, dh - 0.03), mat_idx=0, bevel=0.003)

    # Slim anodized bezel around vertical warm glass vision slit + glass pane
    _add_box_b(bm_fd, (slit_x0, -dt * 0.52, slit_z0), (slit_x0 + 0.018, dt * 0.52, slit_z1), mat_idx=2, bevel=0.002)
    _add_box_b(bm_fd, (slit_x1 - 0.018, -dt * 0.52, slit_z0), (slit_x1, dt * 0.52, slit_z1), mat_idx=2, bevel=0.002)
    _add_box_b(bm_fd, (slit_x0, -dt * 0.52, slit_z0), (slit_x1, dt * 0.52, slit_z0 + 0.018), mat_idx=2, bevel=0.002)
    _add_box_b(bm_fd, (slit_x0, -dt * 0.52, slit_z1 - 0.018), (slit_x1, dt * 0.52, slit_z1), mat_idx=2, bevel=0.002)
    _add_box_b(bm_fd, (slit_x0 + 0.014, -0.011, slit_z0 + 0.014), (slit_x1 - 0.014, 0.011, slit_z1 - 0.014), mat_idx=4)

    # Tall architectural brushed-brass pull bar handle on BOTH exterior (-Y) & interior (+Y)
    hx = 1.095
    for side in (-1.0, 1.0):
        hy_bar = side * (dt * 0.5 + 0.055)
        _add_cylinder_b(bm_fd, (hx, hy_bar, 1.18), radius=0.013, height=0.88, segments=16, axis="Z", mat_idx=3, bevel=0.003)
        for hz in (0.86, 1.50):
            _add_cylinder_b(
                bm_fd, (hx, side * (dt * 0.5 + 0.028), hz), radius=0.010, height=0.056, segments=12, axis="Y", mat_idx=3
            )
    # Brushed-brass smart keypad lock escutcheon
    _add_box_b(bm_fd, (hx - 0.018, -dt * 0.5 - 0.014, 0.68), (hx + 0.018, -dt * 0.5, 0.78), mat_idx=3, bevel=0.003)

    front_door = _finalize_object(
        "Prop_Front_Door", bm_fd, cabin_static, fd_mats, location=fd_pivot, uv_scale=0.6
    )
    created.append(front_door)
    prop_map["Prop_Front_Door"] = front_door

    # -----------------------------------------------------------------------
    # B. Prop_Patio_Door (sliding pivot [1.0, 0.28, 2.08], slides +1.3m along +X)
    # -----------------------------------------------------------------------
    pd_spec = get_prop_spec(layout, "Prop_Patio_Door")
    pd_pivot = t2b(pd_spec["animation"]["pivot"])
    bm_pd = bmesh.new()
    # 0=anodized_dark, 1=glass, 2=brushed_brass
    pd_mats = [mats["anodized_dark"], mats["glass"], mats["brushed_brass"]]

    # Local leaf spans X:[0.025, 1.385], Z:[0.02, 2.365], offset slightly interior (+Y = +0.036 -> Three Z=2.044)
    pw0, pw1 = 0.025, 1.385
    pz0, pz1 = 0.020, 2.365
    py_c = 0.036
    fw = 0.054
    fd = 0.052
    # Perimeter anodized aluminum sliding leaf frame
    _add_box_b(bm_pd, (pw0, py_c - fd * 0.5, pz0), (pw1, py_c + fd * 0.5, pz0 + fw), mat_idx=0, bevel=0.004)
    _add_box_b(bm_pd, (pw0, py_c - fd * 0.5, pz1 - fw), (pw1, py_c + fd * 0.5, pz1), mat_idx=0, bevel=0.004)
    _add_box_b(bm_pd, (pw0, py_c - fd * 0.5, pz0 + fw), (pw0 + fw, py_c + fd * 0.5, pz1 - fw), mat_idx=0, bevel=0.004)
    _add_box_b(bm_pd, (pw1 - fw, py_c - fd * 0.5, pz0 + fw), (pw1, py_c + fd * 0.5, pz1 - fw), mat_idx=0, bevel=0.004)
    # Sliding glass pane
    _add_box_b(bm_pd, (pw0 + fw - 0.005, py_c - 0.011, pz0 + fw - 0.005), (pw1 - fw + 0.005, py_c + 0.011, pz1 - fw + 0.005), mat_idx=1)
    # Sleek vertical recessed brushed-brass pull handle on left opening stile (both sides)
    _add_box_b(bm_pd, (pw0 + 0.014, py_c - fd * 0.5 - 0.016, 0.94), (pw0 + 0.040, py_c - fd * 0.5, 1.32), mat_idx=2, bevel=0.004)
    _add_box_b(bm_pd, (pw0 + 0.014, py_c + fd * 0.5, 0.94), (pw0 + 0.040, py_c + fd * 0.5 + 0.016, 1.32), mat_idx=2, bevel=0.004)

    patio_door = _finalize_object(
        "Prop_Patio_Door", bm_pd, cabin_static, pd_mats, location=pd_pivot
    )
    created.append(patio_door)
    prop_map["Prop_Patio_Door"] = patio_door

    # -----------------------------------------------------------------------
    # C. Prop_Loft_Blinds (pivot [2.38, 5.72, 0.12], motorized cedar slats)
    # -----------------------------------------------------------------------
    bl_spec = get_prop_spec(layout, "Prop_Loft_Blinds")
    bl_pivot = t2b(bl_spec["animation"]["pivot"])

    bl_empty = bpy.data.objects.new("Prop_Loft_Blinds", None)
    bl_empty.empty_display_type = "PLAIN_AXES"
    bl_empty.empty_display_size = 0.25
    bl_empty.location = bl_pivot
    _link_to_parent_collection(bl_empty, cabin_static)
    bl_empty.parent = cabin_static
    created.append(bl_empty)
    prop_map["Prop_Loft_Blinds"] = bl_empty

    # Anodized motorized headrail + twin vertical ladder cords inside Prop_Loft_Blinds
    bm_bh = bmesh.new()
    span_half = 1.72
    _add_box_b(bm_bh, (-span_half, -0.032, 0.06), (span_half, 0.032, 0.145), mat_idx=0, bevel=0.005)
    # Subtle side end-caps & two thin ladder tapes dropping down 1.18m
    for cx in (-1.15, 0.0, 1.15):
        _add_box_b(bm_bh, (cx - 0.008, -0.012, -1.16), (cx + 0.008, 0.012, 0.06), mat_idx=0)
    # Bottom weighted dark-walnut hem bar
    _add_box_b(bm_bh, (-span_half, -0.022, -1.19), (span_half, 0.022, -1.15), mat_idx=1, bevel=0.004)
    created.append(
        _finalize_object(
            "Loft_Blinds_Headrail",
            bm_bh,
            bl_empty,
            [mats["anodized_dark"], mats["walnut"]],
        )
    )

    # 16 individually pivoted warm-cedar horizontal slats so Three.js can rotate slats cleanly
    # Covers upper ~45% of panoramic window (Z local 0.0 -> -1.125), tilted slightly open (18°)
    n_slats = 16
    slat_spacing = 0.074
    open_tilt = math.radians(18.0)
    for i in range(n_slats):
        z_off = -0.02 - i * slat_spacing
        bm_sl = bmesh.new()
        _add_box_b(
            bm_sl,
            (-span_half + 0.01, -0.024, -0.004),
            (span_half - 0.01, 0.024, 0.004),
            mat_idx=0,
            bevel=0.002,
            bevel_segs=1,
        )
        slat_obj = _finalize_object(
            f"Blind_Slat_{i:02d}",
            bm_sl,
            bl_empty,
            [mats["cedar_interior"]],
            location=Vector((0.0, 0.0, z_off)),
            uv_scale=0.6,
            weighted_normal=False,
        )
        slat_obj.rotation_euler = (open_tilt, 0.0, 0.0)
        created.append(slat_obj)

    # -----------------------------------------------------------------------
    # D. Prop_Main_Dimmer (pivot [0.46, 1.38, -1.52], rotary brass wall dial)
    # -----------------------------------------------------------------------
    dm_spec = get_prop_spec(layout, "Prop_Main_Dimmer")
    dm_pivot = t2b(dm_spec["animation"]["pivot"])

    # Matte-obsidian architectural wall control backplate flush on X=0.48 Living face
    bm_bp = bmesh.new()
    _add_box_t(
        bm_bp,
        [0.468, 1.32, -1.58],
        [0.482, 1.44, -1.46],
        mat_idx=0,
        bevel=0.004,
        bevel_segs=2,
    )
    created.append(
        _finalize_object("Dimmer_Backplate", bm_bp, cabin_static, [mats["anodized_dark"]])
    )

    # Subtle illuminated warm amber halo ring around the dimmer knob (Lights_Emissive)
    bm_dh = bmesh.new()
    _add_cylinder_b(bm_dh, dm_pivot + Vector((0.007, 0.0, 0.0)), radius=0.029, height=0.004, segments=20, axis="X", mat_idx=0)
    created.append(
        _finalize_object(
            "Emissive_Dimmer_Halo",
            bm_dh,
            lights_emissive,
            [mats["emissive_dimmer"]],
            weighted_normal=False,
        )
    )

    # Prop_Main_Dimmer: knurled brushed-brass rotary dial centered at exact pivot
    bm_dm = bmesh.new()
    # 0=brushed_brass, 1=anodized_dark
    _add_cylinder_b(bm_dm, (-0.008, 0.0, 0.0), radius=0.023, height=0.024, segments=24, axis="X", mat_idx=0, bevel=0.003)
    # Subtle indicator ridge on dial face so rotation is unmistakably readable
    _add_box_b(bm_dm, (-0.022, -0.0025, 0.004), (-0.018, 0.0025, 0.019), mat_idx=1, bevel=0.001)
    dimmer_obj = _finalize_object(
        "Prop_Main_Dimmer",
        bm_dm,
        cabin_static,
        [mats["brushed_brass"], mats["anodized_dark"]],
        location=dm_pivot,
    )
    created.append(dimmer_obj)
    prop_map["Prop_Main_Dimmer"] = dimmer_obj

    # -----------------------------------------------------------------------
    # E. Prop_Garden_Lights (parent Empty at exact pivot containing 8 bollards + Emissive_Bollard_0..7)
    # -----------------------------------------------------------------------
    gl_spec = get_prop_spec(layout, "Prop_Garden_Lights")
    gl_pivot = t2b(gl_spec["animation"]["pivot"])

    gl_empty = bpy.data.objects.new("Prop_Garden_Lights", None)
    gl_empty.empty_display_type = "PLAIN_AXES"
    gl_empty.empty_display_size = 0.25
    gl_empty.location = gl_pivot
    _link_to_parent_collection(gl_empty, cabin_static)
    gl_empty.parent = cabin_static
    created.append(gl_empty)
    prop_map["Prop_Garden_Lights"] = gl_empty

    for idx, bspec in enumerate(layout["architecture"]["gardenBollards"]):
        pos_t = bspec["position"]
        bh = float(bspec["height"])
        brad = float(bspec["radius"])
        lamp_y = float(bspec["lampY"])
        base_local = t2b(pos_t) - gl_pivot

        # Matte-black anodized architectural bollard housing
        bm_bh2 = bmesh.new()
        # Ground flange collar (extends -0.04m into gravel for seamless contact on mounded terrain)
        _add_cylinder_b(
            bm_bh2,
            base_local + Vector((0.0, 0.0, 0.005)),
            radius=brad * 1.18,
            height=0.09,
            segments=18,
            axis="Z",
            mat_idx=0,
            bevel=0.004,
        )
        # Main vertical cylindrical matte-black shaft (0.04 -> lamp_y - 0.08)
        shaft_top = lamp_y - 0.085
        _add_cylinder_b(
            bm_bh2,
            base_local + Vector((0.0, 0.0, 0.5 * (0.04 + shaft_top))),
            radius=brad * 0.80,
            height=shaft_top - 0.04,
            segments=18,
            axis="Z",
            mat_idx=0,
            bevel=0.003,
        )
        # 4 slim architectural lantern cage ribs framing the glowing lamp gallery
        gal_bot = shaft_top
        gal_top = bh - 0.042
        for k in range(4):
            ang = k * math.pi * 0.5 + math.pi * 0.25
            rx = math.cos(ang) * (brad * 0.84)
            ry = math.sin(ang) * (brad * 0.84)
            _add_box_b(
                bm_bh2,
                (base_local.x + rx - 0.006, base_local.y + ry - 0.006, base_local.z + gal_bot),
                (base_local.x + rx + 0.006, base_local.y + ry + 0.006, base_local.z + gal_top),
                mat_idx=0,
                bevel=0.001,
            )
        # Sleek beveled top reflector hood cap directing warm glow downward onto yard foliage
        _add_cylinder_b(
            bm_bh2,
            base_local + Vector((0.0, 0.0, gal_top + 0.022)),
            radius=brad * 1.05,
            height=0.044,
            segments=18,
            axis="Z",
            mat_idx=0,
            bevel=0.006,
        )
        created.append(
            _finalize_object(
                f"Garden_Bollard_Housing_{idx}",
                bm_bh2,
                gl_empty,
                [mats["anodized_dark"]],
            )
        )

        # Glowing frosted warm glass bollard head: Emissive_Bollard_0..7
        bm_blamp = bmesh.new()
        _add_cylinder_b(
            bm_blamp,
            (0.0, 0.0, 0.0),
            radius=brad * 0.68,
            height=gal_top - gal_bot - 0.012,
            segments=18,
            axis="Z",
            mat_idx=0,
            bevel=0.004,
        )
        lamp_local = base_local + Vector((0.0, 0.0, lamp_y - pos_t[1]))
        created.append(
            _finalize_object(
                f"Emissive_Bollard_{idx}",
                bm_blamp,
                gl_empty,
                [mats["emissive_bollard"]],
                location=lamp_local,
                weighted_normal=False,
            )
        )

    return created, prop_map


# ---------------------------------------------------------------------------
# 9. Architectural Interior Linear Ceiling Coves (Museum-Grade Warm Spill)
# ---------------------------------------------------------------------------


def build_interior_ceiling_coves(
    layout: dict, groups: dict, mats: Dict[str, bpy.types.Material]
) -> List[bpy.types.Object]:
    """Add minimalist recessed linear warm ceiling cove strips in ground rooms & loft."""
    created: List[bpy.types.Object] = []
    lights_emissive = groups["Lights_Emissive"]
    roof_group = groups["Roof_Detachable"]

    # Ground-floor ceiling coves recessed flush into Y=3.035 soffit (stay fixed in Cutaway!)
    bm_gc = bmesh.new()
    # Living room north vinyl-alcove cove
    _add_box_t(bm_gc, [-3.95, 3.028, -2.86], [-1.58, 3.040, -2.82], mat_idx=0)
    # Study warm ceiling cove along north bookshelf wall & east desk window
    _add_box_t(bm_gc, [1.05, 3.028, -2.86], [3.95, 3.040, -2.82], mat_idx=0)
    _add_box_t(bm_gc, [4.02, 3.028, -2.45], [4.06, 3.040, -0.25], mat_idx=0)
    # Wellness corner ceiling cove along interior study partition wall
    _add_box_t(bm_gc, [2.45, 3.028, 0.56], [3.95, 3.040, 0.60], mat_idx=0)
    # Subtle warm architectural recessed cove tucked under upper terrace planter rim
    _add_box_t(bm_gc, [-4.22, 3.30, -1.06], [-3.57, 3.318, -1.03], mat_idx=0)
    _add_box_t(bm_gc, [-3.58, 3.30, -1.06], [-3.55, 3.318, -0.40], mat_idx=0)

    created.append(
        _finalize_object(
            "Emissive_Ceiling_Coves",
            bm_gc,
            lights_emissive,
            [mats["emissive_ceiling_cove"]],
            weighted_normal=False,
        )
    )

    # Upper loft ceiling linear cove recessed along sloped north ceiling (lifts with Roof_Detachable!)
    bm_lc = bmesh.new()
    y_loft_cove = roof_soffit_y(layout, -2.80)
    _add_box_t(bm_lc, [0.95, y_loft_cove - 0.012, -2.82], [3.85, y_loft_cove, -2.78], mat_idx=0)
    created.append(
        _finalize_object(
            "Emissive_Loft_Ceiling_Cove",
            bm_lc,
            roof_group,
            [mats["emissive_ceiling_cove"]],
            weighted_normal=False,
        )
    )
    return created


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------


def build_shell(layout: dict, groups: dict) -> dict:
    """Build the complete architectural shell, plinth, roof, glazing, and architectural props.

    Args:
        layout: Parsed dictionary from `home-src/blender/cabin_layout.json`.
        groups: Dict mapping the 8 canonical root Empty node names
            (`Cabin_Static`, `Roof_Detachable`, `Lights_Emissive`, `Window_Glass`,
            `Foliage_Crowns`, `Tree_Trunks`, `Snow_Overlay`, `Col_Walkable`)
            to Blender Empty objects at (0, 0, 0).

    Returns:
        Summary dictionary with created object names, prop node map, material names,
        and triangle/object counts.
    """
    required_groups = (
        "Cabin_Static",
        "Roof_Detachable",
        "Lights_Emissive",
        "Window_Glass",
    )
    for gname in required_groups:
        if gname not in groups or groups[gname] is None:
            raise ValueError(f"groups dict missing required root Empty '{gname}'")

    mats = create_shell_materials()
    all_objects: List[bpy.types.Object] = []
    props_created: Dict[str, bpy.types.Object] = {}

    all_objects.extend(build_plinth_and_foundation(layout, groups, mats))
    all_objects.extend(build_floors_and_terrace(layout, groups, mats))
    all_objects.extend(build_walls_and_openings(layout, groups, mats))

    fp_objs, fp_prop = build_fireplace_and_chimney(layout, groups, mats)
    all_objects.extend(fp_objs)
    props_created["Prop_Fireplace"] = fp_prop

    all_objects.extend(build_floating_stairs(layout, groups, mats))
    all_objects.extend(build_deck_and_steps(layout, groups, mats))
    all_objects.extend(build_roof_detachable(layout, groups, mats))

    prop_objs, more_props = build_interactive_props(layout, groups, mats)
    all_objects.extend(prop_objs)
    props_created.update(more_props)

    all_objects.extend(build_interior_ceiling_coves(layout, groups, mats))

    # Compute mesh & triangle telemetry for downstream pipeline checks
    total_tris = 0
    total_verts = 0
    for obj in all_objects:
        if obj.type == "MESH" and obj.data is not None:
            obj.data.calc_loop_triangles()
            total_tris += len(obj.data.loop_triangles)
            total_verts += len(obj.data.vertices)

    return {
        "objects": [o.name for o in all_objects],
        "props": {k: v.name for k, v in props_created.items()},
        "materials": [m.name for m in mats.values()],
        "counts": {
            "objects": len(all_objects),
            "props": len(props_created),
            "materials": len(mats),
            "vertices": total_verts,
            "triangles": total_tris,
        },
    }
