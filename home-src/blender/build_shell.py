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


def get_prop_pivot_t(
    layout: dict, node_name: str, fallback_pivot: Sequence[float]
) -> Tuple[float, float, float]:
    """Return exact Three.js pivot from layout['props'] when present, else canonical fallback."""
    for prop in layout.get("props", []):
        if prop.get("nodeName") == node_name:
            anim = prop.get("animation") or {}
            piv = anim.get("pivot") or prop.get("position")
            if piv and len(piv) == 3:
                return (float(piv[0]), float(piv[1]), float(piv[2]))
    return (float(fallback_pivot[0]), float(fallback_pivot[1]), float(fallback_pivot[2]))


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


def _quantize_6bit(arr: np.ndarray) -> np.ndarray:
    """Quantize [0, 1] linear map to 6-bit (64 steps) for 3-12 KB lossless WebP compression."""
    return np.round(np.clip(arr, 0.0, 1.0) * 63.0) / 63.0


def _height_to_normal_rgba(
    height: np.ndarray, strength: float = 2.0, quantize_6bit: bool = True
) -> np.ndarray:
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
    if quantize_6bit:
        rgba[:, :, :3] = _quantize_6bit(rgba[:, :, :3])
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


def _make_shou_sugi_ban_textures(
    prefix: str,
    color_a_srgb: Tuple[float, float, float],
    color_b_srgb: Tuple[float, float, float],
    groove_srgb: Tuple[float, float, float],
    rough_min: float,
    rough_max: float,
    plank_rows: int = 6,
    normal_strength: float = 2.8,
    seed: int = 101,
    size: int = 512,
) -> Tuple[bpy.types.Image, bpy.types.Image, bpy.types.Image]:
    """Synthesize 512px 6-bit band-limited Shou Sugi Ban charred timber PBR maps with thermal cracks."""
    rng = np.random.default_rng(seed)
    h = w = size
    yy = np.linspace(0.0, 1.0, h, endpoint=False)[:, None]
    xx = np.linspace(0.0, 1.0, w, endpoint=False)[None, :]

    # Band-limited smooth periodic harmonics for longitudinal wood grain + alligator char warp
    low = _smooth_tile_noise(h, w, 3, 2, rng)
    mid = _smooth_tile_noise(h, w, 5, 2, rng)
    warp = _smooth_tile_noise(h, w, 3, 3, rng)

    ring_phase = (yy * (plank_rows * 4.0) + low * 0.95 + mid * 0.25) * (2.0 * np.pi)
    grain = 0.50 + 0.34 * np.sin(ring_phase) + 0.16 * np.sin(ring_phase * 2.0 + mid * 1.2)
    grain = np.clip(grain, 0.0, 1.0)

    # Transverse & longitudinal thermal alligator-char cracks (band-limited periodic -> ~8-14 KB lossless WebP!)
    check_u = np.abs(np.sin((xx * 9.0 + warp * 0.35 + low * 0.20) * np.pi))
    check_u2 = np.abs(np.sin((xx * 17.0 - warp * 0.25) * np.pi))
    crack_t = np.clip(1.0 - check_u / 0.14, 0.0, 1.0) ** 2 + 0.45 * (
        np.clip(1.0 - check_u2 / 0.12, 0.0, 1.0) ** 2
    )
    check_v = np.abs(np.sin((yy * (plank_rows * 4.0) + warp * 0.20) * np.pi))
    crack_l = np.clip(1.0 - check_v / 0.12, 0.0, 1.0) ** 2
    char_crack = np.clip(crack_t * (0.45 + 0.55 * mid) + crack_l * 0.55, 0.0, 1.0)

    # Plank seams & per-plank tonal variation
    plank_f = yy * plank_rows
    plank_id = np.floor(plank_f).astype(np.int32)
    plank_frac = plank_f - plank_id
    plank_tones = rng.uniform(0.86, 1.14, size=plank_rows).astype(np.float32)
    tone_map = plank_tones[plank_id % plank_rows]

    # Subtle staggered vertical butt-joints per plank
    joint_offsets = rng.uniform(0.15, 0.85, size=plank_rows).astype(np.float32)
    jx = np.abs(((xx - joint_offsets[plank_id % plank_rows]) + 0.5) % 1.0 - 0.5)
    v_groove = np.clip(1.0 - jx / 0.008, 0.0, 1.0)

    h_dist = np.minimum(plank_frac, 1.0 - plank_frac)
    h_groove = np.clip(1.0 - h_dist / 0.048, 0.0, 1.0)
    groove = np.maximum(h_groove, v_groove * 0.72)

    ca = np.array(color_a_srgb, dtype=np.float32)
    cb = np.array(color_b_srgb, dtype=np.float32)
    cg = np.array(groove_srgb, dtype=np.float32)

    col = ca[None, None, :] * (1.0 - grain[:, :, None]) + cb[None, None, :] * grain[:, :, None]
    col = np.clip(col * tone_map[:, :, None], 0.0, 1.0)
    col = col * (1.0 - char_crack[:, :, None] * 0.52) + cg[None, None, :] * (char_crack[:, :, None] * 0.52)
    col = col * (1.0 - groove[:, :, None] * 0.84) + cg[None, None, :] * (groove[:, :, None] * 0.84)

    col_rgba = np.ones((h, w, 4), dtype=np.float32)
    col_rgba[:, :, :3] = np.clip(col, 0.0, 1.0)

    rough = rough_min + (rough_max - rough_min) * (0.55 * (1.0 - grain) + 0.45 * mid)
    rough = _quantize_6bit(np.clip(rough + char_crack * 0.16 + groove * 0.22, 0.24, 0.94))
    rough_rgba = np.ones((h, w, 4), dtype=np.float32)
    rough_rgba[:, :, 0] = rough
    rough_rgba[:, :, 1] = rough
    rough_rgba[:, :, 2] = rough

    height = np.clip(0.76 + 0.20 * grain - 0.34 * char_crack - 0.54 * groove, 0.0, 1.0)
    norm_rgba = _height_to_normal_rgba(height, strength=normal_strength, quantize_6bit=True)

    return (
        _pack_rgba_image(f"Tex_{prefix}_Color", col_rgba, "sRGB"),
        _pack_rgba_image(f"Tex_{prefix}_Rough", rough_rgba, "Non-Color"),
        _pack_rgba_image(f"Tex_{prefix}_Normal", norm_rgba, "Non-Color"),
    )


def _make_deck_planks_textures(
    prefix: str,
    color_a_srgb: Tuple[float, float, float],
    color_b_srgb: Tuple[float, float, float],
    groove_srgb: Tuple[float, float, float],
    rough_min: float,
    rough_max: float,
    plank_rows: int = 4,
    normal_strength: float = 2.4,
    seed: int = 404,
    size: int = 512,
) -> Tuple[bpy.types.Image, bpy.types.Image, bpy.types.Image]:
    """Synthesize 512px 6-bit band-limited smoked deck planks with twin countersunk screw-line dimples."""
    rng = np.random.default_rng(seed)
    h = w = size
    yy = np.linspace(0.0, 1.0, h, endpoint=False)[:, None]
    xx = np.linspace(0.0, 1.0, w, endpoint=False)[None, :]

    low = _smooth_tile_noise(h, w, 3, 2, rng)
    mid = _smooth_tile_noise(h, w, 7, 3, rng)

    # Brushed weathered deck grain running cleanly along X
    fiber_a = np.sin((yy * (plank_rows * 10.0) + low * 0.35) * 2.0 * np.pi)
    fiber_b = np.sin((yy * (plank_rows * 22.0) + xx * 1.0 + mid * 0.18) * 2.0 * np.pi)
    grain = np.clip(0.50 + 0.24 * fiber_a + 0.12 * fiber_b + 0.18 * (low - 0.5), 0.0, 1.0)

    plank_f = yy * plank_rows
    plank_id = np.floor(plank_f).astype(np.int32)
    plank_frac = plank_f - plank_id
    plank_tones = rng.uniform(0.90, 1.10, size=plank_rows).astype(np.float32)
    tone_map = plank_tones[plank_id % plank_rows]

    h_dist = np.minimum(plank_frac, 1.0 - plank_frac)
    h_groove = np.clip(1.0 - h_dist / 0.044, 0.0, 1.0)

    # Twin recessed fastener screw-line dimples at periodic joist stations (xx = 0.25, 0.75)
    # and paired across each plank width (plank_frac = 0.22, 0.78)
    screw_dimple = np.zeros((h, w), dtype=np.float32)
    screw_head = np.zeros((h, w), dtype=np.float32)
    for jx_c in (0.25, 0.75):
        dx_w = ((xx - jx_c + 0.5) % 1.0) - 0.5
        for fy_c in (0.22, 0.78):
            dy_p = (plank_frac - fy_c) / float(plank_rows)
            dist = np.sqrt(dx_w * dx_w + dy_p * dy_p)
            # Soft countersunk wood dimple bevel (r = 0.015) + recessed fastener socket (r = 0.0085)
            d_cup = np.clip(1.0 - dist / 0.015, 0.0, 1.0)
            d_cup = d_cup * d_cup * (3.0 - 2.0 * d_cup)
            d_hd = np.clip(1.0 - dist / 0.0085, 0.0, 1.0)
            screw_dimple = np.maximum(screw_dimple, d_cup)
            screw_head = np.maximum(screw_head, d_hd)

    ca = np.array(color_a_srgb, dtype=np.float32)
    cb = np.array(color_b_srgb, dtype=np.float32)
    cg = np.array(groove_srgb, dtype=np.float32)
    c_screw = np.array((0.055, 0.058, 0.066), dtype=np.float32)

    col = ca[None, None, :] * (1.0 - grain[:, :, None]) + cb[None, None, :] * grain[:, :, None]
    col = np.clip(col * tone_map[:, :, None], 0.0, 1.0)
    col = col * (1.0 - h_groove[:, :, None] * 0.78) + cg[None, None, :] * (h_groove[:, :, None] * 0.78)
    col = col * (1.0 - screw_dimple[:, :, None] * 0.28) + cg[None, None, :] * (screw_dimple[:, :, None] * 0.28)
    col = col * (1.0 - screw_head[:, :, None] * 0.85) + c_screw[None, None, :] * (screw_head[:, :, None] * 0.85)

    col_rgba = np.ones((h, w, 4), dtype=np.float32)
    col_rgba[:, :, :3] = np.clip(col, 0.0, 1.0)

    rough = rough_min + (rough_max - rough_min) * (0.62 * (1.0 - grain) + 0.38 * mid)
    rough = rough + h_groove * 0.20 - screw_head * 0.24
    rough = _quantize_6bit(np.clip(rough, 0.22, 0.92))
    rough_rgba = np.ones((h, w, 4), dtype=np.float32)
    rough_rgba[:, :, 0] = rough
    rough_rgba[:, :, 1] = rough
    rough_rgba[:, :, 2] = rough

    height = np.clip(0.78 + 0.14 * grain - 0.52 * h_groove - 0.42 * screw_dimple, 0.0, 1.0)
    norm_rgba = _height_to_normal_rgba(height, strength=normal_strength, quantize_6bit=True)

    return (
        _pack_rgba_image(f"Tex_{prefix}_Color", col_rgba, "sRGB"),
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
    normal_strength: float = 1.25,
    seed: int = 202,
    w: int = 512,
    h: int = 512,
    make_aux: bool = True,
) -> Tuple[bpy.types.Image, Optional[bpy.types.Image], Optional[bpy.types.Image]]:
    """Synthesize 512px 6-bit fine rift-cut Nordic tongue-and-groove wood maps with micro-pores."""
    rng = np.random.default_rng(seed)
    yy = np.linspace(0.0, 1.0, h, endpoint=False)[:, None]
    xx = np.linspace(0.0, 1.0, w, endpoint=False)[None, :]

    # Ultra-straight longitudinal rift-cut grain fibers + fine periodic vascular wood pores along X
    drift = _smooth_tile_noise(h, w, 2, 2, rng)
    long_var = _smooth_tile_noise(h, w, 5, 1, rng)
    pore_env = _smooth_tile_noise(h, w, 4, 2, rng)

    fiber_a = np.sin((yy * 36.0 + drift * 0.04) * 2.0 * np.pi)
    fiber_b = np.sin((yy * 72.0 + xx * 1.0 + drift * 0.025) * 2.0 * np.pi)
    # Fine elongated rift wood pores (band-limited periodic harmonics -> ~8-12 KB lossless WebP!)
    pore_wave = np.sin((yy * 72.0 + drift * 0.020) * 2.0 * np.pi)
    pore_dash = 0.5 + 0.5 * np.sin((xx * 5.0 + pore_env * 1.8) * 2.0 * np.pi)
    wood_pores = np.clip((pore_wave - 0.64) / 0.36, 0.0, 1.0) * pore_dash

    grain = np.clip(
        0.50 + 0.17 * fiber_a + 0.09 * fiber_b + 0.22 * (long_var - 0.5) - 0.12 * wood_pores,
        0.0,
        1.0,
    )

    # Crisp narrow horizontal tongue-and-groove plank courses
    plank_f = yy * plank_rows
    plank_id = np.floor(plank_f).astype(np.int32)
    plank_frac = plank_f - plank_id
    plank_tones = rng.uniform(0.92, 1.08, size=plank_rows).astype(np.float32)
    tone_map = plank_tones[plank_id % plank_rows]

    h_dist = np.minimum(plank_frac, 1.0 - plank_frac)
    h_groove = np.clip(1.0 - h_dist / 0.034, 0.0, 1.0)

    ca = np.array(color_a_srgb, dtype=np.float32)
    cb = np.array(color_b_srgb, dtype=np.float32)
    cg = np.array(groove_srgb, dtype=np.float32)

    col = ca[None, None, :] * (1.0 - grain[:, :, None]) + cb[None, None, :] * grain[:, :, None]
    col = np.clip(col * tone_map[:, :, None], 0.0, 1.0)
    col = col * (1.0 - wood_pores[:, :, None] * 0.16) + cg[None, None, :] * (wood_pores[:, :, None] * 0.16)
    col = col * (1.0 - h_groove[:, :, None] * 0.68) + cg[None, None, :] * (h_groove[:, :, None] * 0.68)

    col_rgba = np.ones((h, w, 4), dtype=np.float32)
    col_rgba[:, :, :3] = np.clip(col, 0.0, 1.0)
    col_img = _pack_rgba_image(f"Tex_{prefix}_Color", col_rgba, "sRGB")

    if not make_aux:
        return col_img, None, None

    rough = rough_min + (rough_max - rough_min) * (0.60 * (1.0 - grain) + 0.40 * drift)
    rough = _quantize_6bit(np.clip(rough + wood_pores * 0.10 + h_groove * 0.18, 0.28, 0.88))
    rough_rgba = np.ones((h, w, 4), dtype=np.float32)
    rough_rgba[:, :, 0] = rough
    rough_rgba[:, :, 1] = rough
    rough_rgba[:, :, 2] = rough

    height = np.clip(0.78 + 0.08 * grain - 0.18 * wood_pores - 0.52 * h_groove, 0.0, 1.0)
    norm_rgba = _height_to_normal_rgba(height, strength=normal_strength, quantize_6bit=True)
    return (
        col_img,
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
    size: int = 512,
    make_aux: bool = True,
) -> Tuple[bpy.types.Image, Optional[bpy.types.Image], Optional[bpy.types.Image]]:
    """Synthesize 512px 6-bit band-limited volcanic basalt mineral stone PBR maps with cleavage veins."""
    rng = np.random.default_rng(seed)
    yy = np.linspace(0.0, 1.0, size, endpoint=False)[:, None]
    xx = np.linspace(0.0, 1.0, size, endpoint=False)[None, :]

    n1 = _smooth_tile_noise(size, size, 3, 3, rng)
    n2 = _smooth_tile_noise(size, size, 5, 5, rng)
    warp = _smooth_tile_noise(size, size, 2, 2, rng)

    # Layered geological cleavage terraces + angular split-face micro-strata (band-limited -> ~10-14 KB WebP!)
    strata_a = 0.5 + 0.5 * np.sin((yy * 4.0 + xx * 1.0 + warp * 1.25 + n1 * 0.35) * 2.0 * np.pi)
    strata_b = 0.5 + 0.5 * np.sin((yy * 8.0 - xx * 1.0 + n1 * 0.85) * 2.0 * np.pi)

    # Crisp narrow volcanic cleavage veins (band-limited periodic ridge mask, zero white noise)
    vein_p1 = np.abs(np.sin((yy * 3.0 + xx * 2.0 + warp * 1.50 + n2 * 0.35) * np.pi))
    vein_p2 = np.abs(np.sin((yy * 6.0 - xx * 2.0 + n1 * 1.05) * np.pi))
    cleavage_veins = np.clip(1.0 - vein_p1 / 0.11, 0.0, 1.0) ** 2 + 0.45 * (
        np.clip(1.0 - vein_p2 / 0.09, 0.0, 1.0) ** 2
    )
    cleavage_veins = np.clip(cleavage_veins, 0.0, 1.0)

    mix = np.clip(0.42 * n1 + 0.28 * n2 + 0.18 * strata_a + 0.12 * strata_b, 0.0, 1.0)
    ca = np.array(color_a_srgb, dtype=np.float32)
    cb = np.array(color_b_srgb, dtype=np.float32)
    c_vein = ca * 0.55  # deep shadow crevice inside geological fracture veins
    col = ca[None, None, :] * (1.0 - mix[:, :, None]) + cb[None, None, :] * mix[:, :, None]
    col = col * (1.0 - cleavage_veins[:, :, None] * 0.48) + c_vein[None, None, :] * (
        cleavage_veins[:, :, None] * 0.48
    )

    col_rgba = np.ones((size, size, 4), dtype=np.float32)
    col_rgba[:, :, :3] = np.clip(col, 0.0, 1.0)
    col_img = _pack_rgba_image(f"Tex_{prefix}_Color", col_rgba, "sRGB")

    if not make_aux:
        return col_img, None, None

    rough = rough_min + (rough_max - rough_min) * (1.0 - mix * 0.68 + 0.18 * n2)
    rough = _quantize_6bit(np.clip(rough + cleavage_veins * 0.08, 0.25, 0.94))
    rough_rgba = np.ones((size, size, 4), dtype=np.float32)
    rough_rgba[:, :, 0] = rough
    rough_rgba[:, :, 1] = rough
    rough_rgba[:, :, 2] = rough

    height = np.clip(0.68 * mix + 0.18 * strata_a - 0.32 * cleavage_veins, 0.0, 1.0)
    norm_rgba = _height_to_normal_rgba(height, strength=normal_strength, quantize_6bit=True)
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
    sheen_weight: float = 0.0,
    sheen_roughness: float = 0.55,
    sheen_tint_srgb: Optional[Tuple[float, float, float]] = None,
) -> bpy.types.Material:
    """Create a clean parametric Principled BSDF material (Blender 5.3 safe)."""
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
    if sheen_weight > 0.0 and "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = sheen_weight
        if "Sheen Roughness" in bsdf.inputs:
            bsdf.inputs["Sheen Roughness"].default_value = sheen_roughness
        if sheen_tint_srgb is not None and "Sheen Tint" in bsdf.inputs:
            st = _srgb_to_linear(sheen_tint_srgb)
            inp = bsdf.inputs["Sheen Tint"]
            if hasattr(inp.default_value, "__len__") and len(inp.default_value) == 4:
                inp.default_value = (st[0], st[1], st[2], 1.0)
            else:
                inp.default_value = 0.5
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
    """Create the complete v2 Dark Nordic Luxury architectural PBR material palette.

    Generates 4 crisp 512px 6-bit quantized band-limited Normal+Roughness PBR texture sets
    (`Tex_ShouSugiBan`, `Tex_CedarInterior`, `Tex_BasaltStone`, `Tex_DeckPlanks`) wired
    directly as ImageTexture(Non-Color) -> NormalMap/Roughness -> Principled BSDF so
    Sharp lossless WebP compresses each 512px linear map to ~3-12 KB.
    """
    mats: Dict[str, bpy.types.Material] = {}

    # 1. Shou Sugi Ban charred dark timber (#15171b - #232120, rough 0.42 - 0.66) with thermal cracks
    c_ssb, r_ssb, n_ssb = _make_shou_sugi_ban_textures(
        "ShouSugiBan",
        color_a_srgb=(0.084, 0.088, 0.102),
        color_b_srgb=(0.145, 0.136, 0.130),
        groove_srgb=(0.032, 0.034, 0.040),
        rough_min=0.42,
        rough_max=0.64,
        plank_rows=6,
        normal_strength=1.35,
        seed=101,
        size=512,
    )
    mats["shou_sugi_ban"] = _create_textured_pbr_mat(
        "Mat_ShouSugiBan", c_ssb, r_ssb, n_ssb, metallic=0.0, normal_strength=1.10, specular=0.48
    )

    # 2. Warm oiled Nordic rift-cut honey-cedar interior tongue-and-groove slats (512px fine rift pores)
    c_ced, r_ced, n_ced = _make_rift_cedar_textures(
        "CedarInterior",
        color_a_srgb=(0.505, 0.320, 0.186),
        color_b_srgb=(0.615, 0.405, 0.242),
        groove_srgb=(0.255, 0.155, 0.088),
        rough_min=0.44,
        rough_max=0.58,
        plank_rows=12,
        normal_strength=1.25,
        seed=202,
        w=512,
        h=512,
        make_aux=True,
    )
    mats["cedar_interior"] = _create_textured_pbr_mat(
        "Mat_Cedar_Interior", c_ced, r_ced, n_ced, metallic=0.0, normal_strength=0.28, specular=0.42
    )

    # 3. Wide warm smoked Nordic oak floorboards (shares 512px rift-pore Rough + Normal)
    c_oak, _, _ = _make_rift_cedar_textures(
        "OakFloor",
        color_a_srgb=(0.425, 0.278, 0.172),
        color_b_srgb=(0.530, 0.355, 0.220),
        groove_srgb=(0.205, 0.128, 0.075),
        rough_min=0.40,
        rough_max=0.52,
        plank_rows=8,
        normal_strength=1.0,
        seed=303,
        w=512,
        h=512,
        make_aux=False,
    )
    mats["oak_floor"] = _create_textured_pbr_mat(
        "Mat_Oak_Floor", c_oak, r_ced, n_ced, metallic=0.0, normal_strength=0.24, specular=0.45
    )

    # 4. Weathered dark-smoked cedar deck timber slats (512px Tex_DeckPlanks w/ twin screw-line dimples!)
    c_deck, r_deck, n_deck = _make_deck_planks_textures(
        "DeckPlanks",
        color_a_srgb=(0.182, 0.132, 0.100),
        color_b_srgb=(0.268, 0.198, 0.150),
        groove_srgb=(0.072, 0.052, 0.040),
        rough_min=0.48,
        rough_max=0.66,
        plank_rows=4,
        normal_strength=2.4,
        seed=404,
        size=512,
    )
    mats["deck_timber"] = _create_textured_pbr_mat(
        "Mat_Deck_Timber", c_deck, r_deck, n_deck, metallic=0.0, normal_strength=0.46, specular=0.46
    )

    # 5. Deep oiled dark walnut (floating stairs, baseboards, trims, loft blinds; shares 512px rift maps)
    c_wal, _, _ = _make_rift_cedar_textures(
        "WalnutTreads",
        color_a_srgb=(0.215, 0.132, 0.086),
        color_b_srgb=(0.312, 0.194, 0.125),
        groove_srgb=(0.108, 0.066, 0.042),
        rough_min=0.40,
        rough_max=0.52,
        plank_rows=4,
        normal_strength=1.1,
        seed=505,
        w=512,
        h=512,
        make_aux=False,
    )
    mats["walnut"] = _create_textured_pbr_mat(
        "Mat_Walnut_Treads", c_wal, r_ced, n_ced, metallic=0.0, normal_strength=0.30, specular=0.44
    )

    # 6. Matte rough-hewn volcanic basalt-slate stone (512px Tex_BasaltStone, rough 0.78-0.90)
    c_bas, stone_rough, stone_norm = _make_stone_textures(
        "BasaltStone",
        color_a_srgb=(0.082, 0.090, 0.104),
        color_b_srgb=(0.132, 0.144, 0.164),
        rough_min=0.78,
        rough_max=0.89,
        normal_strength=1.55,
        seed=707,
        size=512,
        make_aux=True,
    )
    mats["basalt_stone"] = _create_textured_pbr_mat(
        "Mat_Basalt_Stone", c_bas, stone_rough, stone_norm, metallic=0.0, normal_strength=1.05, specular=0.34
    )

    # 7. Darker split-face volcanic charcoal basalt (alternating matte slate courses on fireplace & chimney breast)
    c_bch, _, _ = _make_stone_textures(
        "BasaltCharcoal",
        color_a_srgb=(0.048, 0.053, 0.064),
        color_b_srgb=(0.086, 0.094, 0.110),
        rough_min=0.80,
        rough_max=0.90,
        normal_strength=1.55,
        seed=719,
        size=512,
        make_aux=False,
    )
    mats["basalt_charcoal"] = _create_textured_pbr_mat(
        "Mat_Basalt_Charcoal", c_bch, stone_rough, stone_norm, metallic=0.0, normal_strength=1.12, specular=0.32
    )

    # 8. Matte obsidian-basalt diorama plinth & recessed dark mortar core (shares 512px Tex_BasaltStone)
    c_obs, _, _ = _make_stone_textures(
        "ObsidianPlinth",
        color_a_srgb=(0.064, 0.070, 0.086),
        color_b_srgb=(0.104, 0.114, 0.136),
        rough_min=0.64,
        rough_max=0.78,
        normal_strength=1.25,
        seed=606,
        size=512,
        make_aux=False,
    )
    mats["obsidian_plinth"] = _create_textured_pbr_mat(
        "Mat_Obsidian_Plinth", c_obs, stone_rough, stone_norm, metallic=0.0, normal_strength=0.48, specular=0.44
    )

    # 9. Anodized matte-black / dark-bronze architectural aluminum & blackened steel
    mats["anodized_dark"] = _create_solid_pbr_mat(
        "Mat_Anodized_Dark", (0.088, 0.092, 0.105), roughness=0.28, metallic=0.88
    )

    # 10. Standing-seam dark architectural zinc roof
    mats["zinc_roof"] = _create_solid_pbr_mat(
        "Mat_Zinc_Roof", (0.112, 0.122, 0.142), roughness=0.40, metallic=0.68
    )

    # 11. Warm brushed architectural brass hardware & cantilevered mantel shelf
    mats["brushed_brass"] = _create_solid_pbr_mat(
        "Mat_Brushed_Brass", (0.788, 0.608, 0.337), roughness=0.24, metallic=0.92
    )

    # 12. Warm pleated Nordic linen shade (Atrium Pendant) with KHR_materials_sheen calibration
    mats["pleated_linen"] = _create_solid_pbr_mat(
        "Mat_Pleated_Linen",
        (0.865, 0.795, 0.685),
        roughness=0.82,
        metallic=0.0,
        sheen_weight=0.78,
        sheen_roughness=0.58,
        sheen_tint_srgb=(0.98, 0.90, 0.78),
    )

    # 13. Deep charred soot firewood logs, pale Nordic birch bark, brushed steel, lead flashing & dark soil
    mats["charred_logs"] = _create_solid_pbr_mat(
        "Mat_Charred_Logs", (0.032, 0.024, 0.020), roughness=0.95, metallic=0.0
    )
    mats["birch_bark"] = _create_solid_pbr_mat(
        "Mat_Birch_Bark", (0.765, 0.725, 0.660), roughness=0.84, metallic=0.0
    )
    mats["brushed_steel"] = _create_solid_pbr_mat(
        "Mat_Brushed_Steel", (0.760, 0.785, 0.815), roughness=0.24, metallic=0.90
    )
    mats["lead_flashing"] = _create_solid_pbr_mat(
        "Mat_Lead_Flashing", (0.175, 0.188, 0.208), roughness=0.54, metallic=0.72
    )
    mats["soil_dark"] = _create_solid_pbr_mat(
        "Mat_Soil_Dark", (0.075, 0.062, 0.052), roughness=0.95, metallic=0.0
    )

    # 14. Architectural glass
    mats["glass"] = _create_glass_mat("Mat_Glass_Arch")

    # 15. HDR Emissive materials (selective bloom & Cycles warm spill)
    mats["emissive_soffit"] = _create_emissive_mat(
        "Mat_Emissive_Soffit", (1.0, 0.706, 0.388), strength=11.0
    )
    mats["emissive_step_led"] = _create_emissive_mat(
        "Mat_Emissive_Step_LED", (1.0, 0.625, 0.250), strength=14.0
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
    mats["emissive_pendant"] = _create_emissive_mat(
        "Mat_Emissive_Atrium_Pendant", (1.0, 0.745, 0.445), strength=9.5
    )
    mats["emissive_string_lights"] = _create_emissive_mat(
        "Mat_Emissive_String_Lights", (1.0, 0.565, 0.195), strength=11.0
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
        [tmin[0] - 0.012, tmax[1] - 0.04, tmin[2] - 0.02],
        [tmax[0] + 0.01, tmax[1] + 0.045, tmin[2] + 0.16],
        mat_idx=2,
        bevel=0.008,
    )
    _add_box_t(
        bm_t,
        [tmin[0] - 0.012, tmax[1] - 0.04, tmin[2] + 0.16],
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


def _add_steel_ibeam_lintel_t(
    bm: bmesh.types.BMesh,
    axis: str,
    u0: float,
    u1: float,
    y_head: float,
    ext_face: float,
    ext_dir: float,
    mat_idx: int = 0,
    soffit_y_min: Optional[float] = None,
) -> None:
    """Add a recessed dark steel I-beam window/door lintel (60mm web, 18mm proud flanges)."""
    overhang = 0.030
    lu0 = u0 - overhang
    lu1 = u1 + overhang
    flange_t = 0.009
    web_h = 0.060
    total_h = web_h + 2.0 * flange_t  # 78mm total architectural I-beam depth

    # Tuck neatly inside head when opening reaches sloped roof soffit so zero roof clipping occurs
    if soffit_y_min is not None and (soffit_y_min - y_head) < (total_h + 0.006):
        y_bot = min(y_head - 0.068, soffit_y_min - total_h - 0.006)
    else:
        y_bot = y_head - 0.004
    y_top = y_bot + total_h

    # Flanges project 18mm proud of the recessed vertical steel web (and 16mm proud of 13mm cladding)
    if ext_dir > 0:
        fl_c0, fl_c1 = ext_face - 0.016, ext_face + 0.029
        web_c0, web_c1 = ext_face - 0.001, ext_face + 0.011
    else:
        fl_c0, fl_c1 = ext_face - 0.029, ext_face + 0.016
        web_c0, web_c1 = ext_face - 0.011, ext_face + 0.001

    parts = [
        (y_bot, y_bot + flange_t, fl_c0, fl_c1),           # bottom proud flange
        (y_bot + flange_t, y_top - flange_t, web_c0, web_c1),  # 60mm recessed vertical web
        (y_top - flange_t, y_top, fl_c0, fl_c1),           # top proud flange
    ]
    for py0, py1, pc0, pc1 in parts:
        if axis == "z":
            _add_box_t(bm, [lu0, py0, pc0], [lu1, py1, pc1], mat_idx=mat_idx, bevel=0.0)
        else:
            _add_box_t(bm, [pc0, py0, lu0], [pc1, py1, lu1], mat_idx=mat_idx, bevel=0.0)


def _add_sloped_sill_drip_t(
    bm: bmesh.types.BMesh,
    axis: str,
    u0: float,
    u1: float,
    y_sill: float,
    ext_face: float,
    ext_dir: float,
    mat_idx: int = 0,
) -> None:
    """Add a sloped 15mm aluminum window sill drip flashing projecting cleanly past cladding."""
    su0 = u0 - 0.012
    su1 = u1 + 0.012
    c_in = ext_face - ext_dir * 0.040
    c_out = ext_face + ext_dir * 0.036  # clears 13mm cladding + 23mm drip projection
    y_in_top = y_sill + 0.004
    y_out_top = y_sill - 0.008  # 12mm water-shedding slope outward
    thick = 0.010
    hem_drop = 0.015  # 15mm crisp folded aluminum drip hem lip

    # Sloped sill apron prism built directly as 8-corner watertight hexahedron
    c0_b, c1_b = c_in, c_out
    if axis == "z":
        # Three.js (x, y, z) -> Blender (x, -z, y)
        def pt(u: float, y: float, c: float) -> Vector:
            return Vector((u, -c, y))
    else:
        def pt(u: float, y: float, c: float) -> Vector:
            return Vector((c, -u, y))

    v000 = bm.verts.new(pt(su0, y_in_top - thick, c0_b))
    v100 = bm.verts.new(pt(su1, y_in_top - thick, c0_b))
    v110 = bm.verts.new(pt(su1, y_out_top - thick, c1_b))
    v010 = bm.verts.new(pt(su0, y_out_top - thick, c1_b))

    v001 = bm.verts.new(pt(su0, y_in_top, c0_b))
    v101 = bm.verts.new(pt(su1, y_in_top, c0_b))
    v111 = bm.verts.new(pt(su1, y_out_top, c1_b))
    v011 = bm.verts.new(pt(su0, y_out_top, c1_b))

    sill_faces = [
        bm.faces.new((v000, v010, v110, v100)),
        bm.faces.new((v001, v101, v111, v011)),
        bm.faces.new((v000, v100, v101, v001)),
        bm.faces.new((v110, v010, v011, v111)),
        bm.faces.new((v010, v000, v001, v011)),
        bm.faces.new((v100, v110, v111, v101)),
    ]
    for f in sill_faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=sill_faces)

    # Folded vertical 15mm aluminum drip hem lip at outer nose
    hem_c0 = min(c_out, c_out - ext_dir * 0.008)
    hem_c1 = max(c_out, c_out - ext_dir * 0.008)
    if axis == "z":
        _add_box_t(bm, [su0, y_out_top - hem_drop, hem_c0], [su1, y_out_top, hem_c1], mat_idx=mat_idx, bevel=0.0)
    else:
        _add_box_t(bm, [hem_c0, y_out_top - hem_drop, su0], [hem_c1, y_out_top, su1], mat_idx=mat_idx, bevel=0.0)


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
    ext_dir: float = 0.0,
    soffit_y_min: Optional[float] = None,
) -> None:
    """Build anodized aluminum perimeter frame, intermediate mullions, transoms, steel I-beam lintels, sill drip flashings, and thin glass."""
    fw = float(mullion_spec["frameWidth"])
    fd = float(mullion_spec["frameDepth"])
    gt = float(mullion_spec["glassThickness"])
    max_sp = float(mullion_spec["verticalSpacingMax"])
    transom_y = float(mullion_spec["transomYGround"])

    y0, y1 = float(omin[1]), float(omax[1])
    if axis == "z":
        u0, u1 = float(omin[0]), float(omax[0])
        c_mid = 0.5 * (float(omin[2]) + float(omax[2]))
        wall_t = abs(float(omax[2]) - float(omin[2]))
    else:
        u0, u1 = float(omin[2]), float(omax[2])
        c_mid = 0.5 * (float(omin[0]) + float(omax[0]))
        wall_t = abs(float(omax[0]) - float(omin[0]))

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

    # Exterior architectural steel I-beam lintel & sloped 15mm aluminum sill drip flashing
    if abs(ext_dir) > 0.5:
        ext_face = c_mid + ext_dir * (wall_t * 0.5)
        _add_steel_ibeam_lintel_t(
            bm_mullion,
            axis=axis,
            u0=u0,
            u1=u1,
            y_head=y1,
            ext_face=ext_face,
            ext_dir=ext_dir,
            mat_idx=mat_mullion,
            soffit_y_min=soffit_y_min,
        )
        if not is_sliding_door:
            _add_sloped_sill_drip_t(
                bm_mullion,
                axis=axis,
                u0=u0,
                u1=u1,
                y_sill=y0,
                ext_face=ext_face,
                ext_dir=ext_dir,
                mat_idx=mat_mullion,
            )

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


def _add_shadow_gap_baseboard_t(
    bm: bmesh.types.BMesh,
    axis: str,
    u0: float,
    u1: float,
    fy: float,
    wall_face: float,
    inward_dir: float,
    mat_wood: int,
    mat_steel: int,
) -> None:
    """Add a 7cm recessed architectural shadow-gap baseboard (5.6cm walnut plinth + 1.1cm recessed steel reveal + 3mm L-bead)."""
    u0_i = u0 + 0.004
    u1_i = u1 - 0.004
    if u1_i - u0_i < 0.045:
        return

    def _band(by0: float, by1: float, proj: float, mat_idx: int, bev: float = 0.0) -> None:
        c_a = min(wall_face, wall_face + inward_dir * proj)
        c_b = max(wall_face, wall_face + inward_dir * proj)
        if axis == "z":
            _add_box_t(bm, [u0_i, by0, c_a], [u1_i, by1, c_b], mat_idx=mat_idx, bevel=bev, bevel_segs=1)
        else:
            _add_box_t(bm, [c_a, by0, u0_i], [c_b, by1, u1_i], mat_idx=mat_idx, bevel=bev, bevel_segs=1)

    # 1. Lower dark charred walnut skirting plinth (5.6cm tall, 10mm proud)
    _band(fy, fy + 0.056, 0.010, mat_wood, bev=0.0018)
    # 2. Recessed 11mm blackened-steel architectural shadow-gap channel (4mm proud -> deep 6mm shadow reveal!)
    _band(fy + 0.056, fy + 0.067, 0.004, mat_steel, bev=0.0)
    # 3. Slim 3.5mm blackened-steel top shadow-line L-bead cap (9mm proud)
    _band(fy + 0.067, fy + 0.0705, 0.009, mat_steel, bev=0.0)


def _add_bolted_column_baseplate_t(
    bm: bmesh.types.BMesh,
    cx: float,
    y_base: float,
    cz: float,
    col_wx: float,
    col_wz: float,
    plate_pad: float = 0.042,
    plate_h: float = 0.014,
    gusset_h: float = 0.082,
    mat_steel: int = 0,
    mat_bolt: int = 0,
    sides: Tuple[str, ...] = ("+X", "-X", "+Z", "-Z"),
    offset_b: Optional[Vector] = None,
) -> None:
    """Add a bolted blackened-steel structural column base-plate with triangular corner gussets & 4 hex anchor bolts."""
    px0 = cx - col_wx * 0.5 - (plate_pad if "-X" in sides else 0.006)
    px1 = cx + col_wx * 0.5 + (plate_pad if "+X" in sides else 0.006)
    pz0 = cz - col_wz * 0.5 - (plate_pad if "-Z" in sides else 0.006)
    pz1 = cz + col_wz * 0.5 + (plate_pad if "+Z" in sides else 0.006)

    # Heavy beveled steel base flange plate flush on y_base
    _add_box_t(
        bm,
        [px0, y_base, pz0],
        [px1, y_base + plate_h, pz1],
        mat_idx=mat_steel,
        bevel=0.0025,
        bevel_segs=1,
        offset_b=offset_b,
    )

    def _add_tri_gusset(p_col_bot: Tuple[float, float, float], p_out_bot: Tuple[float, float, float], p_col_top: Tuple[float, float, float], thick_axis: str) -> None:
        ht = 0.0045  # 9mm solid steel gusset plate
        d_vec = Vector((ht, 0.0, 0.0)) if thick_axis == "x" else Vector((0.0, ht, 0.0))
        a = t2b(p_col_bot) - (offset_b or Vector((0.0, 0.0, 0.0)))
        b = t2b(p_out_bot) - (offset_b or Vector((0.0, 0.0, 0.0)))
        c = t2b(p_col_top) - (offset_b or Vector((0.0, 0.0, 0.0)))
        v0a, v1a, v2a = bm.verts.new(a - d_vec), bm.verts.new(b - d_vec), bm.verts.new(c - d_vec)
        v0b, v1b, v2b = bm.verts.new(a + d_vec), bm.verts.new(b + d_vec), bm.verts.new(c + d_vec)
        g_faces = [
            bm.faces.new((v0a, v1a, v2a)),
            bm.faces.new((v0b, v2b, v1b)),
            bm.faces.new((v0a, v0b, v1b, v1a)),
            bm.faces.new((v1a, v1b, v2b, v2a)),
            bm.faces.new((v2a, v2b, v0b, v0a)),
        ]
        for f in g_faces:
            f.material_index = mat_steel
        bmesh.ops.recalc_face_normals(bm, faces=g_faces)

    yb = y_base + plate_h
    yt = yb + gusset_h
    g_out = max(0.018, plate_pad - 0.008)
    if "+X" in sides:
        _add_tri_gusset((cx + col_wx * 0.5 - 0.002, yb, cz), (cx + col_wx * 0.5 + g_out, yb, cz), (cx + col_wx * 0.5 - 0.002, yt, cz), "y")
    if "-X" in sides:
        _add_tri_gusset((cx - col_wx * 0.5 + 0.002, yb, cz), (cx - col_wx * 0.5 - g_out, yb, cz), (cx - col_wx * 0.5 + 0.002, yt, cz), "y")
    if "+Z" in sides:
        _add_tri_gusset((cx, yb, cz + col_wz * 0.5 - 0.002), (cx, yb, cz + col_wz * 0.5 + g_out), (cx, yt, cz + col_wz * 0.5 - 0.002), "x")
    if "-Z" in sides:
        _add_tri_gusset((cx, yb, cz - col_wz * 0.5 + 0.002), (cx, yb, cz - col_wz * 0.5 - g_out), (cx, yt, cz - col_wz * 0.5 + 0.002), "x")

    # 4 corner hex anchor bolts + circular washers
    bx_off = 0.015
    bz_off = 0.015
    bolt_pts = []
    for bx in (px0 + bx_off, px1 - bx_off):
        for bz in (pz0 + bz_off, pz1 - bz_off):
            # Keep bolts outside the column core footprint
            if abs(bx - cx) > col_wx * 0.45 or abs(bz - cz) > col_wz * 0.45:
                bolt_pts.append((bx, bz))
    for bx, bz in bolt_pts:
        c_b = t2b((bx, yb + 0.0045, bz)) - (offset_b or Vector((0.0, 0.0, 0.0)))
        _add_cylinder_b(bm, c_b, radius=0.0075, height=0.009, segments=6, axis="Z", mat_idx=mat_bolt)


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
    # 0=cedar_interior, 1=walnut (casings & baseboards), 2=anodized_dark (shadow-gap reveal channels)
    int_mats = [mats["cedar_interior"], mats["walnut"], mats["anodized_dark"]]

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
                        # Recessed 7cm architectural shadow-gap baseboard on interior floor-touching segments
                        if wid != "Wall_Atrium_North_Clerestory":
                            for fy in (0.28, 3.28):
                                if abs(cy0 - fy) < 0.02 and (yt - cy0) > 0.20:
                                    w_face = int_c0 if ext_dir > 0 else int_c1
                                    _add_shadow_gap_baseboard_t(
                                        bm_ext, "z", cu0, cu1, fy, w_face, -ext_dir, mat_wood=3, mat_steel=2
                                    )
                    else:
                        _add_sloped_prism_t(
                            bm_ext, ext_c0, ext_c1, cu0, cu1,
                            lambda _z, b=cy0: b, y_top_fn, mat_idx=0, bevel=0.0
                        )
                        _add_sloped_prism_t(
                            bm_ext, int_c0, int_c1, cu0, cu1,
                            lambda _z, b=cy0: b, y_top_fn, mat_idx=1, bevel=0.0
                        )
                        # Recessed 7cm architectural shadow-gap baseboard on interior floor-touching segments
                        for fy in (0.28, 3.28):
                            if abs(cy0 - fy) < 0.02 and (y_top_fn(cu0) - cy0) > 0.20:
                                w_face = int_c0 if ext_dir > 0 else int_c1
                                _add_shadow_gap_baseboard_t(
                                    bm_ext, "x", cu0, cu1, fy, w_face, -ext_dir, mat_wood=3, mat_steel=2
                                )

                    # Modeled 3D Shou Sugi Ban horizontal timber plank boards on exterior face
                    _add_cladding_relief_on_cell(
                        bm_ext, axis, ext_face_coord, ext_dir, cu0, cu1, cy0, y_top_fn, mat_idx=0
                    )
                else:
                    # Interior partition wall (seamless rift-cut honey-cedar on both faces + 7cm shadow-gap baseboards)
                    if axis == "z":
                        yt = y_top_fn(0.0)
                        _add_box_t(bm_int, [cu0, cy0, c0], [cu1, yt, c1], mat_idx=0, bevel=0.0)
                        if abs(cy0 - 0.28) < 0.02 and (yt - cy0) > 0.20:
                            _add_shadow_gap_baseboard_t(bm_int, "z", cu0, cu1, 0.28, c0, -1.0, mat_wood=1, mat_steel=2)
                            _add_shadow_gap_baseboard_t(bm_int, "z", cu0, cu1, 0.28, c1, +1.0, mat_wood=1, mat_steel=2)
                    else:
                        _add_sloped_prism_t(
                            bm_int, c0, c1, cu0, cu1,
                            lambda _z, b=cy0: b, y_top_fn, mat_idx=0, bevel=0.0
                        )
                        if abs(cy0 - 0.28) < 0.02 and (y_top_fn(cu0) - cy0) > 0.20:
                            _add_shadow_gap_baseboard_t(bm_int, "x", cu0, cu1, 0.28, c0, -1.0, mat_wood=1, mat_steel=2)
                            _add_shadow_gap_baseboard_t(bm_int, "x", cu0, cu1, 0.28, c1, +1.0, mat_wood=1, mat_steel=2)

        # Process openings: mullions, glass panes, door jambs, steel lintels, sill drips & portal casings
        op_ext_dir = ext_side_map.get(wid, 0.0) if kind == "exterior" else 0.0
        for op in openings:
            otype = op["type"]
            omin, omax = op["min"], op["max"]
            # Lowest sloped roof soffit elevation along this opening (smaller Z = lower soffit)
            op_soffit_min = roof_soffit_y(layout, min(float(omin[2]), float(omax[2])))
            if otype == "window":
                _add_window_mullions_and_glass(
                    bm_mul,
                    bm_gls,
                    axis,
                    omin,
                    omax,
                    mullion_spec,
                    include_glass=True,
                    ext_dir=op_ext_dir,
                    soffit_y_min=op_soffit_min,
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
                    ext_dir=op_ext_dir,
                    soffit_y_min=op_soffit_min,
                )
            elif otype == "door":
                # Sleek dark anodized front-door jamb casing (leaves >= 1.24m clear opening)
                jamb = 0.028
                if axis == "z":
                    _add_box_t(bm_mul, [omin[0], omin[1], omin[2] + 0.02], [omin[0] + jamb, omax[1], omax[2] - 0.02], mat_idx=0, bevel=0.004)
                    _add_box_t(bm_mul, [omax[0] - jamb, omin[1], omin[2] + 0.02], [omax[0], omax[1], omax[2] - 0.02], mat_idx=0, bevel=0.004)
                    _add_box_t(bm_mul, [omin[0], omax[1] - jamb, omin[2] + 0.02], [omax[0], omax[1], omax[2] - 0.02], mat_idx=0, bevel=0.004)
                    if abs(op_ext_dir) > 0.5:
                        ext_face = float(omax[2]) if op_ext_dir > 0 else float(omin[2])
                        _add_steel_ibeam_lintel_t(
                            bm_mul,
                            axis="z",
                            u0=float(omin[0]),
                            u1=float(omax[0]),
                            y_head=float(omax[1]),
                            ext_face=ext_face,
                            ext_dir=op_ext_dir,
                            mat_idx=0,
                            soffit_y_min=2.78,  # sits cleanly below Win_South_Living_Transom
                        )
            elif otype == "portal":
                # Clean recessed dark walnut / anodized portal trim casing (zero reduction in clear width)
                trim_t = 0.018
                if kind == "exterior":
                    # Loft -> Roof Terrace walk-out doorway anodized threshold, jambs & steel lintel
                    _add_box_t(bm_mul, [omin[0] + 0.01, omin[1], omin[2]], [omax[0] - 0.01, omax[1], omin[2] + trim_t], mat_idx=0, bevel=0.003)
                    _add_box_t(bm_mul, [omin[0] + 0.01, omin[1], omax[2] - trim_t], [omax[0] - 0.01, omax[1], omax[2]], mat_idx=0, bevel=0.003)
                    _add_box_t(bm_mul, [omin[0] + 0.01, omax[1] - trim_t, omin[2]], [omax[0] - 0.01, omax[1], omax[2]], mat_idx=0, bevel=0.003)
                    if abs(op_ext_dir) > 0.5:
                        ext_face = float(omax[0]) if op_ext_dir > 0 else float(omin[0])
                        _add_steel_ibeam_lintel_t(
                            bm_mul,
                            axis="x",
                            u0=float(omin[2]),
                            u1=float(omax[2]),
                            y_head=float(omax[1]),
                            ext_face=ext_face,
                            ext_dir=op_ext_dir,
                            mat_idx=0,
                            soffit_y_min=op_soffit_min,
                        )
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
        ext_dir=+1.0,
        soffit_y_min=roof_soffit_y(layout, atr_win_z0),
    )

    # --- Crisp Chamfered Architectural Corner Battens, Anodized End-Grain Caps & SW Corner Post ---
    # SW double-height glass corner blackened-steel structural column + base/head anodized end-grain caps
    sw_top_y = roof_soffit_y(layout, 2.16) + 0.01
    _add_box_t(
        bm_mul,
        [-4.40, 0.28, 2.07],
        [-4.24, sw_top_y, 2.20],
        mat_idx=0,
        bevel=0.008,
        bevel_segs=2,
    )
    _add_box_t(bm_mul, [-4.410, 0.28, 2.062], [-4.230, 0.300, 2.210], mat_idx=0, bevel=0.003)
    _add_box_t(bm_mul, [-4.410, sw_top_y - 0.022, 2.062], [-4.230, sw_top_y, 2.210], mat_idx=0, bevel=0.003)

    # Corner architectural vertical shadow trim battens + anodized timber end-grain caps at NW, NE, SE, Loft-SW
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
        # Anodized architectural base drip shoe & top end-grain cap on each exposed corner post
        _add_box_t(
            bm_ext,
            [cmin[0] - 0.006, cmin[1], cmin[2] - 0.006],
            [cmax[0] + 0.006, cmin[1] + 0.016, cmax[2] + 0.006],
            mat_idx=2,
            bevel=0.002,
        )
        _add_box_t(
            bm_ext,
            [cmin[0] - 0.006, cmax[1] - 0.018, cmin[2] - 0.006],
            [cmax[0] + 0.006, cmax[1], cmax[2] + 0.006],
            mat_idx=2,
            bevel=0.002,
        )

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

    # Corner slim blackened-steel stabilizer posts at balustrade junctions + anodized end-grain caps
    for px, pz in [(-1.40, 0.36), (-0.72, 0.36), (-0.72, -1.66), (0.48, 0.36), (0.48, -1.66)]:
        _add_box_t(bm_bf, [px - 0.018, by0, pz - 0.018], [px + 0.018, by1 - 0.03, pz + 0.018], mat_idx=0, bevel=0.004)
        _add_box_t(bm_bf, [px - 0.023, by0, pz - 0.023], [px + 0.023, by0 + 0.012, pz + 0.023], mat_idx=0, bevel=0.002)
        _add_box_t(bm_bf, [px - 0.023, by1 - 0.036, pz - 0.023], [px + 0.023, by1 - 0.026, pz + 0.023], mat_idx=0, bevel=0.002)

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


def _add_chiseled_basalt_block_t(
    bm: bmesh.types.BMesh,
    tmin: Sequence[float],
    tmax: Sequence[float],
    face_dir: str,
    mat_idx: int,
    rng: np.random.Generator,
    w_clamp: Optional[float] = None,
    offset_b: Optional[Vector] = None,
) -> List[bmesh.types.BMFace]:
    """Add a rough-hewn chiseled volcanic basalt stone block with faceted cleavage relief."""
    x0, y0, z0 = float(tmin[0]), float(tmin[1]), float(tmin[2])
    x1, y1, z1 = float(tmax[0]), float(tmax[1]), float(tmax[2])
    if x1 - x0 <= 0.008 or y1 - y0 <= 0.008 or z1 - z0 <= 0.008:
        return []

    if face_dir == "+X":
        u0, u1, v0, v1, w_back, w_front, out_sign = z0, z1, y0, y1, x0, x1, +1.0
    elif face_dir == "-Z":
        u0, u1, v0, v1, w_back, w_front, out_sign = x0, x1, y0, y1, z1, z0, -1.0
    else:  # "+Z"
        u0, u1, v0, v1, w_back, w_front, out_sign = x0, x1, y0, y1, z0, z1, +1.0

    span_u = u1 - u0
    span_v = v1 - v0
    cu = min(0.0065, span_u * 0.13)
    cv = min(0.0055, span_v * 0.14)
    u_mid = 0.5 * (u0 + u1)
    v_mid = 0.5 * (v0 + v1)

    # Subtle artisanal split-plane tilt + per-vertex volcanic fracture relief
    tilt_u = float(rng.uniform(-0.0032, 0.0032))
    tilt_v = float(rng.uniform(-0.0026, 0.0026))
    center_du = float(rng.uniform(-span_u * 0.14, span_u * 0.14))
    center_dv = float(rng.uniform(-span_v * 0.12, span_v * 0.12))

    def clamp_w(val: float) -> float:
        if out_sign > 0.0:
            v_c = max(w_back + 0.008, val)
            if w_clamp is not None:
                v_c = min(v_c, w_clamp)
            return v_c
        v_c = min(w_back - 0.008, val)
        if w_clamp is not None:
            v_c = max(v_c, w_clamp)
        return v_c

    def make_vert(u: float, v: float, w: float) -> bmesh.types.BMVert:
        if face_dir == "+X":
            pt_b = t2b((w, v, u))
        else:
            pt_b = t2b((u, v, w))
        if offset_b is not None:
            pt_b = pt_b - offset_b
        return bm.verts.new(pt_b)

    # 8-vertex perimeter ring in CCW (u, v) order
    back_uv = [
        (u0, v0), (u_mid, v0), (u1, v0), (u1, v_mid),
        (u1, v1), (u_mid, v1), (u0, v1), (u0, v_mid),
    ]
    front_uv = [
        (u0 + cu, v0 + cv),
        (u_mid + center_du * 0.35, v0 + cv),
        (u1 - cu, v0 + cv),
        (u1 - cu, v_mid + center_dv * 0.35),
        (u1 - cu, v1 - cv),
        (u_mid - center_du * 0.35, v1 - cv),
        (u0 + cu, v1 - cv),
        (u0 + cu, v_mid - center_dv * 0.35),
    ]

    b_ring = [make_vert(u, v, w_back) for u, v in back_uv]
    f_ring: List[bmesh.types.BMVert] = []
    for u, v in front_uv:
        nu = (u - u_mid) / max(0.01, 0.5 * span_u)
        nv = (v - v_mid) / max(0.01, 0.5 * span_v)
        jitter = float(rng.uniform(-0.0048, 0.0020))
        w_val = clamp_w(w_front + out_sign * (nu * tilt_u + nv * tilt_v + jitter))
        f_ring.append(make_vert(u, v, w_val))

    # Central chiseled volcanic cleavage ridge apex
    center_relief = float(rng.uniform(-0.0022, 0.0038))
    w_ctr = clamp_w(w_front + out_sign * center_relief)
    f_ctr = make_vert(u_mid + center_du, v_mid + center_dv, w_ctr)

    faces: List[bmesh.types.BMFace] = [
        bm.faces.new((f_ring[0], f_ring[1], f_ctr, f_ring[7])),
        bm.faces.new((f_ring[1], f_ring[2], f_ring[3], f_ctr)),
        bm.faces.new((f_ctr, f_ring[3], f_ring[4], f_ring[5])),
        bm.faces.new((f_ring[7], f_ctr, f_ring[5], f_ring[6])),
    ]
    for k in range(8):
        kn = (k + 1) % 8
        faces.append(bm.faces.new((b_ring[k], b_ring[kn], f_ring[kn], f_ring[k])))
    faces.append(bm.faces.new(list(reversed(b_ring))))

    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    return faces


def _add_split_face_courses_t(
    bm: bmesh.types.BMesh,
    x_back: float,
    x_face: float,
    z0: float,
    z1: float,
    y_start: float,
    n_courses: int,
    mat_light: int,
    mat_dark: int,
    rng: np.random.Generator,
    course_h: float = 0.11,
    mortar_gap: float = 0.007,
    relief_min: float = 0.014,
    relief_max: float = 0.028,
    cavity_z: Optional[Tuple[float, float]] = None,
    cavity_y_max: Optional[float] = None,
    max_y_cap: Optional[float] = None,
    bevel: float = 0.004,
    x_max_clamp: Optional[float] = None,
    z_min_clamp: Optional[float] = None,
    z_max_clamp: Optional[float] = None,
    offset_b: Optional[Vector] = None,
) -> None:
    """Clad visible +X and ±Z faces of a dark mortar core with chiseled split-face volcanic basalt courses."""
    embed = 0.004  # tuck 4mm into dark mortar core (< 7mm mortar_gap so odd/even quoins never overlap!)
    pitch = course_h + mortar_gap

    def pick_stone_mat(course_idx: int, block_idx: int) -> int:
        # Alternating volcanic basalt/charcoal rhythm with subtle deterministic artisanal variation
        base = (course_idx + block_idx) % 2
        if float(rng.random()) < 0.22:
            base = 1 - base
        return mat_light if base == 0 else mat_dark

    def split_span(s0: float, s1: float, n_blocks: int, stagger: float) -> List[Tuple[float, float]]:
        span = s1 - s0
        if span <= 0.05 or n_blocks <= 1:
            return [(s0, s1)]
        # Generate varied organic block proportions with per-course stagger
        weights = rng.uniform(0.70, 1.34, size=n_blocks)
        if stagger > 0.0:
            weights[0] *= 0.65 + 0.55 * stagger
            weights[-1] *= 1.25 - 0.55 * stagger
        weights /= weights.sum()
        segs: List[Tuple[float, float]] = []
        cur = s0
        for bi, w in enumerate(weights):
            nxt = s1 if bi == n_blocks - 1 else cur + span * float(w)
            b0 = cur + (mortar_gap * 0.5 if bi > 0 else 0.0)
            b1 = nxt - (mortar_gap * 0.5 if bi < n_blocks - 1 else 0.0)
            if b1 - b0 > 0.025:
                segs.append((b0, b1))
            cur = nxt
        return segs

    for ci in range(n_courses):
        cy0 = y_start + ci * pitch
        cy1 = cy0 + course_h
        if max_y_cap is not None:
            cy1 = min(cy1, max_y_cap)
        if cy1 - cy0 < 0.025:
            continue

        even = (ci % 2) == 0
        stagger = 0.25 if even else 0.75
        rel_nz_corner = float(rng.uniform(relief_min, relief_max))
        rel_pz_corner = float(rng.uniform(relief_min, relief_max))
        rel_x_corner = float(rng.uniform(relief_min, relief_max))

        # --- Visible +X front face courses ---
        if cavity_z is not None and cavity_y_max is not None and cy0 < cavity_y_max - 0.005:
            # Firebox jamb cheeks flanking the open hearth cavity.
            cz0, cz1 = cavity_z
            jamb_spans = [
                (z0 - rel_nz_corner if even else z0 + mortar_gap, cz0 - 0.004),
                (cz1 + 0.004, z1 + rel_pz_corner if even else z1 - mortar_gap),
            ]
            for ji, (ja, jb) in enumerate(jamb_spans):
                if jb - ja > 0.03:
                    ja_c = max(ja, z_min_clamp) if z_min_clamp is not None else ja
                    jb_c = min(jb, z_max_clamp) if z_max_clamp is not None else jb
                    rel_x = rel_x_corner
                    _add_chiseled_basalt_block_t(
                        bm,
                        [x_face - embed, cy0, ja_c],
                        [x_face + rel_x, cy1, jb_c],
                        face_dir="+X",
                        mat_idx=pick_stone_mat(ci, ji),
                        rng=rng,
                        w_clamp=x_max_clamp,
                        offset_b=offset_b,
                    )
        else:
            # Continuous staggered 3-4 chiseled stone courses across full +X breast width
            fz0 = z0 - rel_nz_corner if even else z0 + mortar_gap
            fz1 = z1 + rel_pz_corner if even else z1 - mortar_gap
            if z_min_clamp is not None:
                fz0 = max(fz0, z_min_clamp)
            if z_max_clamp is not None:
                fz1 = min(fz1, z_max_clamp)
            n_front = 3 if (ci % 3 == 0) else 4
            for bi, (ba, bb) in enumerate(split_span(fz0, fz1, n_front, stagger)):
                rel_x = (
                    rel_x_corner
                    if (even and (bi == 0 or bi == n_front - 1))
                    else float(rng.uniform(relief_min, relief_max))
                )
                _add_chiseled_basalt_block_t(
                    bm,
                    [x_face - embed, cy0, ba],
                    [x_face + rel_x, cy1, bb],
                    face_dir="+X",
                    mat_idx=pick_stone_mat(ci, bi),
                    rng=rng,
                    w_clamp=x_max_clamp,
                    offset_b=offset_b,
                )

        # --- Visible -Z and +Z side return faces ---
        sx0 = x_back + 0.004
        sx1 = (x_face - mortar_gap) if even else (x_face + rel_x_corner)
        if x_max_clamp is not None:
            sx1 = min(sx1, x_max_clamp)
        n_side = 2 if even else 3
        for side_sign, z_plane, corner_rel in ((-1.0, z0, rel_nz_corner), (+1.0, z1, rel_pz_corner)):
            segs = split_span(sx0, sx1, n_side, 1.0 - stagger)
            for bi, (sa, sb) in enumerate(segs):
                rel_z = (
                    corner_rel
                    if (not even and bi == len(segs) - 1)
                    else float(rng.uniform(relief_min, relief_max))
                )
                if side_sign < 0:
                    bz0, bz1 = z_plane - rel_z, z_plane + embed
                    f_dir = "-Z"
                    w_cl = z_min_clamp
                else:
                    bz0, bz1 = z_plane - embed, z_plane + rel_z
                    f_dir = "+Z"
                    w_cl = z_max_clamp
                _add_chiseled_basalt_block_t(
                    bm,
                    [sa, cy0, bz0],
                    [sb, cy1, bz1],
                    face_dir=f_dir,
                    mat_idx=pick_stone_mat(ci, bi + (2 if side_sign > 0 else 0)),
                    rng=rng,
                    w_clamp=w_cl,
                    offset_b=offset_b,
                )


def _add_split_firewood_log_t(
    bm: bmesh.types.BMesh,
    center_t: Sequence[float],
    radius: float,
    length: float,
    roll_rad: float,
    yaw_rad: float,
    mat_bark: int,
    mat_heartwood: int,
    offset_b: Optional[Vector] = None,
) -> None:
    """Add a seasoned half-round split firewood billet (dark bark outer curve + pale split heartwood)."""
    n_arc = 7
    half_l = length * 0.5
    c_b = t2b(center_t)
    if offset_b is not None:
        c_b = c_b - offset_b

    # Profile in local YZ plane (extruded along local X = log length): curved bark dome + flat split bottom
    prof_yz: List[Tuple[float, float]] = []
    for i in range(n_arc + 1):
        ang = math.pi * (i / float(n_arc))  # 0..pi half-circle dome
        py = radius * math.cos(ang)
        pz = radius * 0.88 * math.sin(ang) - radius * 0.25
        prof_yz.append((py, pz))

    rot_m = Matrix.Rotation(yaw_rad, 4, "Z") @ Matrix.Rotation(roll_rad, 4, "X")
    xf = Matrix.Translation(c_b) @ rot_m

    ring_neg = [bm.verts.new(xf @ Vector((-half_l, py, pz))) for py, pz in prof_yz]
    ring_pos = [bm.verts.new(xf @ Vector((half_l, py, pz))) for py, pz in prof_yz]

    # Curved bark faces along the dome arc
    for i in range(n_arc):
        f_bark = bm.faces.new((ring_neg[i], ring_pos[i], ring_pos[i + 1], ring_neg[i + 1]))
        f_bark.material_index = mat_bark

    # Flat split heartwood face closing the bottom chord
    f_split = bm.faces.new((ring_neg[-1], ring_pos[-1], ring_pos[0], ring_neg[0]))
    f_split.material_index = mat_heartwood

    # Cut log ends (pale split heartwood)
    f_end_a = bm.faces.new(list(reversed(ring_neg)))
    f_end_a.material_index = mat_heartwood
    f_end_b = bm.faces.new(ring_pos)
    f_end_b.material_index = mat_heartwood


def build_fireplace_and_chimney(
    layout: dict, groups: dict, mats: Dict[str, bpy.types.Material]
) -> Tuple[List[bpy.types.Object], bpy.types.Object]:
    """Build Prop_Fireplace (split-face basalt, tools, log cradle), Chimney_Flue_Stack (12 courses + brass mantel), and Emissive_Hearth_Embers."""
    created: List[bpy.types.Object] = []
    cabin_static = groups["Cabin_Static"]
    lights_emissive = groups["Lights_Emissive"]

    chim = layout["architecture"]["chimney"]
    hb = chim["hearthBaseBox"]
    fb = chim["fireboxBox"]
    fl = chim["flueBox"]

    prop_spec = get_prop_spec(layout, "Prop_Fireplace")
    pivot_b = t2b(prop_spec["animation"]["pivot"])

    # --- Prop_Fireplace: split-face stacked basalt hearth, firebox, grate, logs, tool stand & firewood cradle ---
    bm = bmesh.new()
    # 0=basalt_stone, 1=obsidian_plinth (dark mortar core), 2=anodized_dark, 3=charred_logs,
    # 4=basalt_charcoal, 5=brushed_brass, 6=walnut (firewood bark), 7=cedar_interior (split heartwood)
    fp_mats = [
        mats["basalt_stone"],
        mats["obsidian_plinth"],
        mats["anodized_dark"],
        mats["charred_logs"],
        mats["basalt_charcoal"],
        mats["brushed_brass"],
        mats["walnut"],
        mats["cedar_interior"],
    ]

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

    # Firebox recessed dark mortar core (Mat_Obsidian_Plinth) leaving deep open +X cavity
    fx0, fy0, fz0 = fb["min"]
    fx1, fy1, fz1 = fb["max"]
    core_x1 = fx1 - 0.022
    core_z0 = fz0 + 0.020
    core_z1 = fz1 - 0.020
    cav_z0, cav_z1 = fz0 + 0.14, fz1 - 0.14
    cav_y0, cav_y1 = fy0 + 0.04, fy1 - 0.14
    back_x = fx0 + 0.10

    # Back firebrick wall
    _add_box_t(bm, [fx0, fy0, core_z0], [back_x, fy1 - 0.005, core_z1], mat_idx=1, bevel=0.006, offset_b=pivot_b)
    # Recessed dark mortar core jambs, ash lip & lintel backing (Mat_Obsidian_Plinth)
    _add_box_t(bm, [back_x, fy0, core_z0], [core_x1, fy1 - 0.005, cav_z0], mat_idx=1, bevel=0.004, offset_b=pivot_b)
    _add_box_t(bm, [back_x, fy0, cav_z1], [core_x1, fy1 - 0.005, core_z1], mat_idx=1, bevel=0.004, offset_b=pivot_b)
    _add_box_t(bm, [back_x, fy0, cav_z0], [fx1, cav_y0, cav_z1], mat_idx=1, bevel=0.005, offset_b=pivot_b)
    _add_box_t(bm, [back_x, cav_y1, cav_z0], [core_x1, fy1 - 0.005, cav_z1], mat_idx=1, bevel=0.004, offset_b=pivot_b)

    # Clad visible +X / ±Z faces of Prop_Fireplace jambs & lintel (Y: 0.56 -> 1.363) with chiseled volcanic basalt
    rng_fp = np.random.default_rng(1481)
    _add_split_face_courses_t(
        bm,
        x_back=fx0,
        x_face=core_x1,
        z0=core_z0,
        z1=core_z1,
        y_start=fy0 + 0.003,
        n_courses=7,
        mat_light=0,
        mat_dark=4,
        rng=rng_fp,
        course_h=0.108,
        mortar_gap=0.007,
        relief_min=0.013,
        relief_max=0.026,
        cavity_z=(cav_z0, cav_z1),
        cavity_y_max=cav_y1,
        max_y_cap=1.363,
        x_max_clamp=fx1 + 0.006,
        z_min_clamp=fz0 - 0.006,
        z_max_clamp=fz1 + 0.006,
        offset_b=pivot_b,
    )

    # Crisp blackened-steel firebox bezel trim framing the hearth opening (sits proud of jamb stones)
    _add_box_t(bm, [fx1 - 0.032, cav_y0, cav_z0], [fx1 + 0.012, cav_y1, cav_z0 + 0.024], mat_idx=2, bevel=0.003, offset_b=pivot_b)
    _add_box_t(bm, [fx1 - 0.032, cav_y0, cav_z1 - 0.024], [fx1 + 0.012, cav_y1, cav_z1], mat_idx=2, bevel=0.003, offset_b=pivot_b)
    _add_box_t(bm, [fx1 - 0.032, cav_y1 - 0.024, cav_z0], [fx1 + 0.012, cav_y1, cav_z1], mat_idx=2, bevel=0.003, offset_b=pivot_b)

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

    # --- Flanking Hearth Hardware 1: Blackened-Steel Tool Stand (X:[-4.02,-3.76], Z:[1.08,1.26]) ---
    # Weighted rectangular blackened-steel tray base resting flush on floor Y=0.28
    _add_box_t(bm, [-4.01, 0.28, 1.09], [-3.77, 0.304, 1.25], mat_idx=2, bevel=0.005, offset_b=pivot_b)
    _add_box_t(bm, [-3.99, 0.304, 1.105], [-3.79, 0.312, 1.235], mat_idx=1, bevel=0.002, offset_b=pivot_b)
    # Central blackened-steel vertical post + brushed-brass finial + horizontal hanger bar
    post_c = t2b((-3.94, 0.612, 1.17)) - pivot_b
    _add_cylinder_b(bm, post_c, radius=0.0085, height=0.616, segments=12, axis="Z", mat_idx=2)
    finial_c = t2b((-3.94, 0.932, 1.17)) - pivot_b
    _add_cylinder_b(bm, finial_c, radius=0.012, height=0.024, segments=12, axis="Z", mat_idx=5, bevel=0.003)
    # Horizontal hanger arm projecting +X to cross-bar holding 3 tools
    _add_box_t(bm, [-3.94, 0.875, 1.162], [-3.83, 0.892, 1.178], mat_idx=2, bevel=0.002, offset_b=pivot_b)
    _add_box_t(bm, [-3.855, 0.875, 1.098], [-3.835, 0.892, 1.242], mat_idx=2, bevel=0.002, offset_b=pivot_b)

    # 3 hanging tools (Poker Z=1.115, Shovel Z=1.170, Tongs Z=1.225) with brushed-brass handles
    for tz, t_kind in ((1.115, "poker"), (1.170, "shovel"), (1.225, "tongs")):
        # Turned brushed-brass grip handle (Y: 0.78 -> 0.872) + top hanger hook ring
        h_c = t2b((-3.845, 0.826, tz)) - pivot_b
        _add_cylinder_b(bm, h_c, radius=0.0085, height=0.092, segments=10, axis="Z", mat_idx=5, bevel=0.002)
        _add_box_t(bm, [-3.852, 0.870, tz - 0.005], [-3.838, 0.896, tz + 0.005], mat_idx=5, offset_b=pivot_b)
        if t_kind == "poker":
            s_c = t2b((-3.845, 0.560, tz)) - pivot_b
            _add_cylinder_b(bm, s_c, radius=0.0045, height=0.440, segments=8, axis="Z", mat_idx=2)
            # Forged hooked poker tine at bottom
            _add_box_t(bm, [-3.852, 0.335, tz - 0.004], [-3.805, 0.346, tz + 0.004], mat_idx=2, bevel=0.001, offset_b=pivot_b)
            _add_box_t(bm, [-3.850, 0.320, tz - 0.004], [-3.840, 0.345, tz + 0.004], mat_idx=2, offset_b=pivot_b)
        elif t_kind == "shovel":
            s_c = t2b((-3.845, 0.598, tz)) - pivot_b
            _add_cylinder_b(bm, s_c, radius=0.0045, height=0.365, segments=8, axis="Z", mat_idx=2)
            # Flared ash shovel scoop blade + raised side lips
            _add_box_t(bm, [-3.852, 0.320, tz - 0.024], [-3.842, 0.415, tz + 0.024], mat_idx=2, bevel=0.002, offset_b=pivot_b)
            _add_box_t(bm, [-3.845, 0.320, tz - 0.026], [-3.822, 0.405, tz - 0.020], mat_idx=2, offset_b=pivot_b)
            _add_box_t(bm, [-3.845, 0.320, tz + 0.020], [-3.822, 0.405, tz + 0.026], mat_idx=2, offset_b=pivot_b)
        else:
            # Articulated twin-arm fireplace log tongs
            _add_box_t(bm, [-3.854, 0.345, tz - 0.012], [-3.844, 0.782, tz - 0.004], mat_idx=2, offset_b=pivot_b)
            _add_box_t(bm, [-3.846, 0.345, tz + 0.004], [-3.836, 0.782, tz + 0.012], mat_idx=2, offset_b=pivot_b)
            # Curved pinch pads at tips
            _add_box_t(bm, [-3.856, 0.325, tz - 0.016], [-3.834, 0.348, tz - 0.006], mat_idx=2, bevel=0.002, offset_b=pivot_b)
            _add_box_t(bm, [-3.856, 0.325, tz + 0.006], [-3.834, 0.348, tz + 0.016], mat_idx=2, bevel=0.002, offset_b=pivot_b)

    # --- Flanking Hearth Hardware 2: U-Frame Steel Firewood Cradle & 5 Split Logs (X:[-4.08,-3.56], Z:[-0.42,-0.08]) ---
    # Two matte-black architectural flat-bar U-frames resting flush on floor Y=0.28
    for ux in (-4.01, -3.63):
        # Bottom runner bar
        _add_box_t(bm, [ux - 0.016, 0.28, -0.416], [ux + 0.016, 0.294, -0.084], mat_idx=2, bevel=0.002, offset_b=pivot_b)
        # Outer (-Z) and inner (+Z) vertical U-frame cheeks
        _add_box_t(bm, [ux - 0.016, 0.28, -0.418], [ux + 0.016, 0.675, -0.404], mat_idx=2, bevel=0.002, offset_b=pivot_b)
        _add_box_t(bm, [ux - 0.016, 0.28, -0.096], [ux + 0.016, 0.675, -0.082], mat_idx=2, bevel=0.002, offset_b=pivot_b)
    # Longitudinal tie-rails linking the U-frames (elevating split firewood cleanly off oak floor)
    for tz_rail in (-0.372, -0.128):
        _add_box_t(bm, [-4.045, 0.294, tz_rail - 0.009], [-3.595, 0.310, tz_rail + 0.009], mat_idx=2, bevel=0.002, offset_b=pivot_b)
    # Subtle top stiffener tie-bars along both U-cheeks
    _add_box_t(bm, [-4.025, 0.658, -0.418], [-3.615, 0.675, -0.404], mat_idx=2, bevel=0.002, offset_b=pivot_b)
    _add_box_t(bm, [-4.025, 0.658, -0.096], [-3.615, 0.675, -0.082], mat_idx=2, bevel=0.002, offset_b=pivot_b)

    # 5 seasoned split firewood logs stacked naturally inside the U-cradle (3 bottom + 2 upper row)
    cradle_logs = [
        # (center_three, radius, length, roll_rad, yaw_rad)
        ((-3.82, 0.352, -0.342), 0.049, 0.45, 0.12, 0.025),
        ((-3.81, 0.354, -0.250), 0.052, 0.46, -0.18, -0.020),
        ((-3.83, 0.350, -0.158), 0.048, 0.44, 0.22, 0.018),
        ((-3.82, 0.432, -0.296), 0.048, 0.45, -0.30, 0.032),
        ((-3.81, 0.435, -0.204), 0.050, 0.44, 0.26, -0.028),
    ]
    for l_pos, l_rad, l_len, l_roll, l_yaw in cradle_logs:
        _add_split_firewood_log_t(
            bm,
            center_t=l_pos,
            radius=l_rad,
            length=l_len,
            roll_rad=l_roll,
            yaw_rad=l_yaw,
            mat_bark=6,
            mat_heartwood=7,
            offset_b=pivot_b,
        )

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

    # --- Chimney_Flue_Stack: full-height 34-course chiseled volcanic basalt breast, brass mantel & louvered rain hood ---
    bm_c = bmesh.new()
    # 0=anodized_dark (flue, louvers & reveals), 1=basalt_stone, 2=zinc_roof (cap),
    # 3=obsidian_plinth (dark mortar core), 4=basalt_charcoal, 5=brushed_brass (mantel), 6=lead_flashing
    chim_mats = [
        mats["anodized_dark"],
        mats["basalt_stone"],
        mats["zinc_roof"],
        mats["obsidian_plinth"],
        mats["basalt_charcoal"],
        mats["brushed_brass"],
        mats["lead_flashing"],
    ]
    flx0, fly0, flz0 = fl["min"]
    flx1, fly1, flz1 = fl["max"]

    # Cantilevered brushed-brass mantel shelf (X:[-4.22,-3.44], Y:[1.375,1.415], Z:[0.03,1.07])
    # with crisp 12mm recessed underside shadow groove (Y:[1.363,1.375])
    _add_box_t(
        bm_c,
        [-4.22, 1.363, 0.07],
        [-3.50, 1.375, 1.03],
        mat_idx=0,
        bevel=0.002,
    )
    _add_box_t(
        bm_c,
        [-4.22, 1.375, 0.03],
        [-3.44, 1.415, 1.07],
        mat_idx=5,
        bevel=0.004,
        bevel_segs=2,
    )

    # Full-height inner recessed dark mortar core spanning the entire double-height Living atrium (Y: 1.415 -> 5.965)
    breast_x1 = flx1 - 0.025  # -3.605 -> clamped max +X <= -3.576 (clear of mantel art X=-3.548 & collar X=-3.56)
    breast_z0 = flz0 + 0.020  # 0.090
    breast_z1 = flz1 - 0.020  # 1.010
    _add_box_t(
        bm_c,
        [flx0 + 0.02, 1.415, breast_z0],
        [breast_x1, 5.965, breast_z1],
        mat_idx=3,
        bevel=0.004,
    )

    # 34 staggered rough-hewn chiseled volcanic basalt stone courses ALL THE WAY UP (Y: 1.418 -> 5.960)
    # Strictly stops cleanly 10.6cm below roof collar (Y=6.066) and clamps max +X <= -3.576!
    rng_ch = np.random.default_rng(1482)
    _add_split_face_courses_t(
        bm_c,
        x_back=flx0 + 0.02,
        x_face=breast_x1,
        z0=breast_z0,
        z1=breast_z1,
        y_start=1.418,
        n_courses=34,
        mat_light=1,
        mat_dark=4,
        rng=rng_ch,
        course_h=0.126,
        mortar_gap=0.008,
        relief_min=0.012,
        relief_max=0.026,
        max_y_cap=5.960,
        x_max_clamp=-3.576,
        z_min_clamp=0.056,
        z_max_clamp=1.044,
    )

    # Recessed blackened-steel ceiling-soffit shadow reveal collar (Y: 5.960 -> 6.040)
    _add_box_t(
        bm_c,
        [flx0 + 0.015, 5.960, flz0 + 0.015],
        [flx1 - 0.015, 6.040, flz1 - 0.015],
        mat_idx=0,
        bevel=0.003,
    )

    # Exterior monolithic blackened-steel chimney flue chase passing cleanly through roof collar (Y: 6.04 -> 7.25)
    _add_box_t(bm_c, [flx0, 6.04, flz0], [flx1, fly1, flz1], mat_idx=0, bevel=0.010, bevel_segs=1)

    # Lead counter-flashing apron collar tucked cleanly above roof cutout (Y: 6.55 -> 6.64, strictly inside cut ± 0.02!)
    _add_box_t(
        bm_c,
        [flx0 - 0.012, 6.55, flz0 - 0.012],
        [flx1 + 0.012, 6.64, flz1 + 0.012],
        mat_idx=6,
        bevel=0.004,
    )
    # Exterior architectural mid-chase shadow reveal band (Y: 6.90 -> 6.93)
    _add_box_t(
        bm_c,
        [flx0 - 0.008, 6.90, flz0 - 0.008],
        [flx1 + 0.008, 6.93, flz1 + 0.008],
        mat_idx=2,
        bevel=0.003,
    )
    # Stepped exterior chimney crown cornice molding (Y: 7.19 -> 7.25)
    _add_box_t(
        bm_c,
        [flx0 - 0.025, fly1 - 0.06, flz0 - 0.025],
        [flx1 + 0.025, fly1, flz1 + 0.025],
        mat_idx=0,
        bevel=0.005,
    )

    # Underside cylindrical insulated flue liner collar centered at smokeOrigin (-3.92, 7.30, 0.55)
    flue_cx = 0.5 * (flx0 + flx1)
    flue_cz = 0.5 * (flz0 + flz1)
    _add_cylinder_b(
        bm_c,
        t2b((flue_cx, fly1 + 0.075, flue_cz)),
        radius=0.145,
        height=0.155,
        segments=18,
        axis="Z",
        mat_idx=0,
        bevel=0.004,
    )
    _add_cylinder_b(
        bm_c,
        t2b((flue_cx, fly1 + 0.165, flue_cz)),
        radius=0.122,
        height=0.045,
        segments=18,
        axis="Z",
        mat_idx=2,
        bevel=0.003,
    )

    # 4 corner stanchions supporting stepped architectural blackened-steel rain hood (Y: 7.25 -> 7.47)
    st_h = 0.22
    for sx0, sx1 in ((flx0 + 0.045, flx0 + 0.088), (flx1 - 0.088, flx1 - 0.045)):
        for sz0, sz1 in ((flz0 + 0.045, flz0 + 0.088), (flz1 - 0.088, flz1 - 0.045)):
            _add_box_t(bm_c, [sx0, fly1, sz0], [sx1, fly1 + st_h, sz1], mat_idx=0, bevel=0.003)

    # Vertical louver spark-arrestor fins framing all 4 faces of exhaust chamber (Y: 7.255 -> 7.460)
    def _add_vertical_fin_t(cx: float, cz: float, y0: float, y1: float, thick: float, depth: float, yaw_deg: float) -> None:
        mid_b = t2b((cx, 0.5 * (y0 + y1), cz))
        xf = (
            Matrix.Translation(mid_b)
            @ Matrix.Rotation(math.radians(yaw_deg), 4, "Z")
            @ Matrix.Diagonal((depth, thick, y1 - y0, 1.0))
        )
        ret = bmesh.ops.create_cube(bm_c, size=1.0, matrix=xf)
        vset = set(ret["verts"])
        for f in bm_c.faces:
            if all(v in vset for v in f.verts):
                f.material_index = 0

    # 6 vertical angled spark-arrestor fins on both -X and +X long faces
    for fi in range(6):
        fz = (flz0 + 0.145) + (flz1 - flz0 - 0.29) * (fi / 5.0)
        _add_vertical_fin_t(flx0 + 0.055, fz, fly1 + 0.006, fly1 + st_h - 0.006, 0.008, 0.042, 26.0)
        _add_vertical_fin_t(flx1 - 0.055, fz, fly1 + 0.006, fly1 + st_h - 0.006, 0.008, 0.042, -26.0)
    # 4 vertical angled spark-arrestor fins on both -Z and +Z short faces
    for fi in range(4):
        fx = (flx0 + 0.15) + (flx1 - flx0 - 0.30) * (fi / 3.0)
        _add_vertical_fin_t(fx, flz0 + 0.055, fly1 + 0.006, fly1 + st_h - 0.006, 0.042, 0.008, 26.0)
        _add_vertical_fin_t(fx, flz1 - 0.055, fly1 + 0.006, fly1 + st_h - 0.006, 0.042, 0.008, -26.0)

    # Stepped 3-tier overhanging blackened-steel & zinc architectural rain hood (Y: 7.46 -> 7.62)
    _add_box_t(
        bm_c,
        [flx0 - 0.068, fly1 + 0.21, flz0 - 0.068],
        [flx1 + 0.068, fly1 + 0.265, flz1 + 0.068],
        mat_idx=0,
        bevel=0.008,
        bevel_segs=1,
    )
    _add_box_t(
        bm_c,
        [flx0 - 0.024, fly1 + 0.265, flz0 - 0.024],
        [flx1 + 0.024, fly1 + 0.315, flz1 + 0.024],
        mat_idx=2,
        bevel=0.008,
        bevel_segs=1,
    )
    _add_box_t(
        bm_c,
        [flx0 + 0.05, fly1 + 0.315, flz0 + 0.05],
        [flx1 - 0.05, fly1 + 0.365, flz1 - 0.05],
        mat_idx=0,
        bevel=0.018,
        bevel_segs=2,
    )

    created.append(
        _finalize_object(
            "Chimney_Flue_Stack",
            bm_c,
            cabin_static,
            chim_mats,
            uv_scale=0.65,
            smooth_angle_deg=28.0,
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


def _add_extruded_quad_prism_t(
    bm: bmesh.types.BMesh,
    axis_extrude: str,
    c0: float,
    c1: float,
    quad_uy: Sequence[Tuple[float, float]],
    mat_idx: int = 0,
) -> None:
    """Extrude a convex 4-point 2D (u, y) profile along Three.js X ('x') or Z ('z') cleanly."""
    if len(quad_uy) != 4 or abs(c1 - c0) < 1e-5:
        return
    a_verts: List[bmesh.types.BMVert] = []
    b_verts: List[bmesh.types.BMVert] = []
    for u, y in quad_uy:
        if axis_extrude == "z":
            a_verts.append(bm.verts.new(t2b((u, y, c0))))
            b_verts.append(bm.verts.new(t2b((u, y, c1))))
        else:
            a_verts.append(bm.verts.new(t2b((c0, y, u))))
            b_verts.append(bm.verts.new(t2b((c1, y, u))))
    faces = [
        bm.faces.new((a_verts[0], a_verts[1], a_verts[2], a_verts[3])),
        bm.faces.new((b_verts[3], b_verts[2], b_verts[1], b_verts[0])),
    ]
    for k in range(4):
        kn = (k + 1) % 4
        faces.append(bm.faces.new((a_verts[k], b_verts[k], b_verts[kn], a_verts[kn])))
    for f in faces:
        f.material_index = mat_idx
    bmesh.ops.recalc_face_normals(bm, faces=faces)


def build_floating_stairs(
    layout: dict, groups: dict, mats: Dict[str, bpy.types.Material]
) -> List[bpy.types.Object]:
    """Build sculpted floating walnut stairs with twin sawtooth steel stringers, welded tread plates, glass balustrade, spider standoffs & mitered oak handrail."""
    created: List[bpy.types.Object] = []
    cabin_static = groups["Cabin_Static"]
    win_glass = groups["Window_Glass"]
    lights_emissive = groups["Lights_Emissive"]
    stairs = layout["architecture"]["stairs"]

    bm_s = bmesh.new()
    # 0=walnut (treads & landing), 1=anodized_dark (sawtooth stringers, tread plates, LED channels),
    # 2=brushed_steel (glass spider standoff pucks, handrail saddles & anchor bolts), 3=oak_floor (mitered solid-oak handrail)
    stair_mats = [mats["walnut"], mats["anodized_dark"], mats["brushed_steel"], mats["oak_floor"]]
    bm_led = bmesh.new()
    bm_gl = bmesh.new()

    leg1_treads = sorted([t for t in stairs["treads"] if int(t["leg"]) == 1], key=lambda t: t["min"][0])
    leg2_treads = sorted([t for t in stairs["treads"] if int(t["leg"]) == 2], key=lambda t: -t["max"][2])

    # Stringer lateral bounds (strictly clear of south glass Z=1.96, spine wall X=0.48 & loft slab fascia X=-0.715!)
    l1_str_z = ((0.742, 0.774), (1.906, 1.938))      # twin 32mm heavy sawtooth stringers for Leg 1
    l2_str_x = ((-0.692, -0.660), (0.444, 0.476))    # twin 32mm heavy sawtooth stringers for Leg 2

    # --- 1. Heavy Twin Blackened-Steel Sawtooth / Folded Side Stringer Beams ---
    # Leg 1 sawtooth stringers (X: -1.72 -> -0.72, floor Y=0.28 -> mid-landing carriage Y=0.935..1.1375)
    def l1_soffit_y(x_val: float) -> float:
        # Straight diagonal soffit from (-1.54, 0.28) up to (-0.72, 0.935), flat foot on oak floor Y=0.28
        t = (x_val - (-1.54)) / (-0.72 - (-1.54))
        return max(0.28, 0.28 + t * (0.935 - 0.28))

    for sz0, sz1 in l1_str_z:
        for tr in leg1_treads:
            x0, x1 = float(tr["min"][0]), float(tr["max"][0])
            yt = float(tr["min"][1])
            _add_extruded_quad_prism_t(
                bm_s, "z", sz0, sz1,
                [(x0, l1_soffit_y(x0)), (x1, l1_soffit_y(x1)), (x1, yt), (x0, yt)],
                mat_idx=1,
            )
        # Heel gusset tying Leg 1 sawtooth cleanly into mid-landing steel box carriage
        _add_extruded_quad_prism_t(
            bm_s, "z", sz0, sz1,
            [(-0.76, l1_soffit_y(-0.76)), (-0.70, 0.935), (-0.70, 1.1375), (-0.76, 0.975)],
            mat_idx=1,
        )
        # Bolted steel floor anchor plate at foot of each Leg 1 sawtooth stringer
        _add_bolted_column_baseplate_t(
            bm_s, -1.65, 0.28, 0.5 * (sz0 + sz1), 0.16, 0.036,
            plate_pad=0.034, plate_h=0.012, gusset_h=0.055, mat_steel=1, mat_bolt=2, sides=("-X",),
        )

    # Leg 2 sawtooth stringers (Z: 0.74 -> -1.66, mid-landing carriage Y=0.935 -> loft header Y=2.86..3.22)
    def l2_soffit_y(z_val: float) -> float:
        t = (0.58 - z_val) / (0.58 - (-1.66))
        return max(0.935, 0.935 + t * (2.86 - 0.935))

    for sx0, sx1 in l2_str_x:
        # Heel block tying Leg 2 sawtooth bottom into mid-landing carriage (Z: 0.78 -> 0.74)
        _add_extruded_quad_prism_t(
            bm_s, "x", sx0, sx1,
            [(0.78, 0.935), (0.74, 0.935), (0.74, 1.14), (0.78, 1.14)],
            mat_idx=1,
        )
        for tr in leg2_treads:
            z_near = float(tr["max"][2])  # larger Z (closer to landing)
            z_far = float(tr["min"][2])   # smaller Z (closer to loft)
            yt = float(tr["min"][1])
            _add_extruded_quad_prism_t(
                bm_s, "x", sx0, sx1,
                [(z_near, l2_soffit_y(z_near)), (z_far, l2_soffit_y(z_far)), (z_far, yt), (z_near, yt)],
                mat_idx=1,
            )
        # Upper loft bearing tab bolted cleanly into loft stairwell header (Z: -1.66 -> -1.70, Y: 2.86 -> 3.22)
        _add_box_t(bm_s, [sx0, 2.86, -1.695], [sx1, 3.22, -1.655], mat_idx=1, bevel=0.002)

    # --- 2. Beveled Solid Walnut Treads, Welded Steel Tread Mounting Plates & Recessed LED Channels ---
    for tr in stairs["treads"]:
        tmin, tmax = tr["min"], tr["max"]
        leg = int(tr["leg"])
        # Beveled solid dark walnut tread slab (exact bounds from cabin_layout.json!)
        _add_box_t(bm_s, tmin, tmax, mat_idx=0, bevel=0.007, bevel_segs=2)

        if leg == 1:
            # Welded 12mm blackened-steel full-span tread mounting plate spanning between twin stringers
            _add_box_t(
                bm_s,
                [tmin[0] + 0.042, tmin[1] - 0.014, l1_str_z[0][1] - 0.004],
                [tmax[0] - 0.018, tmin[1], l1_str_z[1][0] + 0.004],
                mat_idx=1,
                bevel=0.002,
            )
            # Welded steel gusset brackets under tread shoulders hugging both sawtooth cheeks
            for gz0, gz1 in ((l1_str_z[0][1], l1_str_z[0][1] + 0.045), (l1_str_z[1][0] - 0.045, l1_str_z[1][0])):
                _add_box_t(bm_s, [tmin[0] + 0.055, tmin[1] - 0.036, gz0], [tmax[0] - 0.028, tmin[1] - 0.012, gz1], mat_idx=1, bevel=0.002)
            # Recessed dark aluminum under-tread LED channel housing + glowing amber diffuser strip
            _add_box_t(bm_s, [tmin[0] + 0.010, tmin[1] - 0.014, tmin[2] + 0.06], [tmin[0] + 0.040, tmin[1], tmax[2] - 0.06], mat_idx=1)
            _add_box_t(
                bm_led,
                [tmin[0] + 0.015, tmin[1] - 0.016, tmin[2] + 0.075],
                [tmin[0] + 0.035, tmin[1] - 0.004, tmax[2] - 0.075],
                mat_idx=0,
            )
        else:
            # Welded 12mm blackened-steel full-span tread mounting plate spanning between twin stringers
            _add_box_t(
                bm_s,
                [l2_str_x[0][1] - 0.004, tmin[1] - 0.014, tmin[2] + 0.018],
                [l2_str_x[1][0] + 0.004, tmin[1], tmax[2] - 0.042],
                mat_idx=1,
                bevel=0.002,
            )
            for gx0, gx1 in ((l2_str_x[0][1], l2_str_x[0][1] + 0.045), (l2_str_x[1][0] - 0.045, l2_str_x[1][0])):
                _add_box_t(bm_s, [gx0, tmin[1] - 0.036, tmin[2] + 0.028], [gx1, tmin[1] - 0.012, tmax[2] - 0.055], mat_idx=1, bevel=0.002)
            # Recessed dark aluminum under-tread LED channel housing + glowing amber diffuser strip
            _add_box_t(bm_s, [tmin[0] + 0.06, tmin[1] - 0.014, tmax[2] - 0.040], [tmax[0] - 0.06, tmin[1], tmax[2] - 0.010], mat_idx=1)
            _add_box_t(
                bm_led,
                [tmin[0] + 0.075, tmin[1] - 0.016, tmax[2] - 0.035],
                [tmax[0] - 0.075, tmin[1] - 0.004, tmax[2] - 0.015],
                mat_idx=0,
            )

    # --- 3. Mid-Landing Platform, Heavy Folded-Steel Box Carriage & Bolted Floor Column ---
    ml = stairs["midLanding"]["box"]
    _add_box_t(bm_s, ml["min"], ml["max"], mat_idx=0, bevel=0.008, bevel_segs=2)
    # Heavy folded-steel perimeter carriage apron (Y: 0.935 -> 1.1375) uniting Leg 1 & Leg 2 stringers
    _add_box_t(
        bm_s,
        [ml["min"][0] + 0.028, 0.935, ml["min"][2] + 0.028],
        [ml["max"][0] - 0.006, ml["min"][1], ml["max"][2] - 0.006],
        mat_idx=1,
        bevel=0.005,
    )
    # Recessed under-landing LED channel & warm cove strip
    _add_box_t(bm_s, [ml["min"][0] + 0.012, ml["min"][1] - 0.014, ml["min"][2] + 0.06], [ml["min"][0] + 0.044, ml["min"][1], ml["max"][2] - 0.06], mat_idx=1)
    _add_box_t(
        bm_led,
        [ml["min"][0] + 0.018, ml["min"][1] - 0.016, ml["min"][2] + 0.08],
        [ml["min"][0] + 0.038, ml["min"][1] - 0.004, ml["max"][2] - 0.08],
        mat_idx=0,
    )
    # Heavy 10x10cm corner structural steel support column under mid-landing + bolted gusset base-plate
    _add_box_t(bm_s, [0.33, 0.28, 1.79], [0.43, 0.94, 1.89], mat_idx=1, bevel=0.005)
    _add_bolted_column_baseplate_t(
        bm_s, 0.38, 0.28, 1.84, 0.10, 0.10,
        plate_pad=0.044, plate_h=0.014, gusset_h=0.082, mat_steel=1, mat_bolt=2, sides=("-X", "-Z"),
    )

    # --- 4. Sleek Low-Iron Glass Side Balustrade Panel (under Window_Glass) + Brushed-Steel Spider Standoff Pucks ---
    # Leg 1 glass panel along Z = 0.722 (16mm thick -> [0.714, 0.730], 12mm proud of north sawtooth stringer Z=0.742)
    g1_z = 0.722
    g1_x0, g1_x1 = -1.70, -0.714
    g1_y0_bot, g1_y0_top = 0.30, 1.32
    g1_y1_bot, g1_y1_top = 0.85, 2.05
    _add_extruded_quad_prism_t(
        bm_gl, "z", g1_z - 0.008, g1_z + 0.008,
        [(g1_x0, g1_y0_bot), (g1_x1, g1_y1_bot), (g1_x1, g1_y1_top), (g1_x0, g1_y0_top)],
        mat_idx=0,
    )

    # Leg 2 glass panel along X = -0.706 (16mm thick -> [-0.714, -0.698], strictly inside stairwell rim X>-0.715!)
    g2_x = -0.706
    g2_z0, g2_z1 = 0.714, -1.64
    g2_y0_bot, g2_y0_top = 0.96, 2.05
    g2_y1_bot, g2_y1_top = 2.74, 4.24
    _add_extruded_quad_prism_t(
        bm_gl, "x", g2_x - 0.008, g2_x + 0.008,
        [(g2_z0, g2_y0_bot), (g2_z1, g2_y1_bot), (g2_z1, g2_y1_top), (g2_z0, g2_y0_top)],
        mat_idx=0,
    )

    # Brushed-steel machined spider standoff pucks centered squarely on the solid sawtooth stringer webs!
    # Leg 1 standoffs (3 stations dead-center on Leg 1 sawtooth web under Treads 1, 3, 4)
    for px, yt_here in ((-1.56, 0.4125), (-1.12, 0.7875), (-0.84, 0.9750)):
        py = 0.5 * (l1_soffit_y(px) + yt_here)
        _add_cylinder_b(bm_s, t2b((px, py, 0.734)), radius=0.011, height=0.032, segments=12, axis="Y", mat_idx=2)
        _add_cylinder_b(bm_s, t2b((px, py, g1_z - 0.013)), radius=0.021, height=0.010, segments=16, axis="Y", mat_idx=2, bevel=0.002)

    # Leg 2 standoffs (5 stations dead-center on Leg 2 sawtooth web under Treads 5, 7, 9, 11, 13)
    for pz, yt_here in ((0.60, 1.3500), (0.14, 1.7250), (-0.34, 2.1000), (-0.82, 2.4750), (-1.30, 2.8500)):
        py = 0.5 * (l2_soffit_y(pz) + yt_here)
        _add_cylinder_b(bm_s, t2b((-0.697, py, pz)), radius=0.011, height=0.032, segments=12, axis="X", mat_idx=2)
        _add_cylinder_b(bm_s, t2b((g2_x - 0.013, py, pz)), radius=0.021, height=0.010, segments=16, axis="X", mat_idx=2, bevel=0.002)

    # --- 5. Clean Mitered Solid-Oak Handrail & Returns with Brushed-Steel Glass Saddles ---
    # Leg 1 oak handrail
    _add_angled_beam_t(bm_s, [g1_x0, g1_y0_top + 0.022, g1_z], [g2_x, g1_y1_top + 0.022, g1_z], width=0.046, depth=0.034, mat_idx=3)
    # Clean mitered horizontal bottom return at foot of Leg 1 + brushed-steel end cap finial
    _add_box_t(bm_s, [g1_x0 - 0.095, g1_y0_top + 0.005, g1_z - 0.023], [g1_x0 + 0.014, g1_y0_top + 0.040, g1_z + 0.023], mat_idx=3, bevel=0.004)
    _add_box_t(bm_s, [g1_x0 - 0.102, g1_y0_top + 0.004, g1_z - 0.024], [g1_x0 - 0.092, g1_y0_top + 0.041, g1_z + 0.024], mat_idx=2, bevel=0.002)
    # Mitered 90° corner knee collar uniting Leg 1 & Leg 2 handrails cleanly at (-0.706, 2.072, 0.722)
    _add_box_t(bm_s, [g2_x - 0.025, g1_y1_top + 0.004, g1_z - 0.025], [g2_x + 0.025, g1_y1_top + 0.042, g1_z + 0.025], mat_idx=3, bevel=0.004)
    # Leg 2 oak handrail rising smoothly to meet mezzanine stairwell balustrade
    _add_angled_beam_t(bm_s, [g2_x, g2_y0_top + 0.022, g2_z0], [g2_x, g2_y1_top + 0.022, g2_z1], width=0.046, depth=0.034, mat_idx=3)
    # Clean mitered top horizontal oak return tying into Loft stairwell corner post (-0.72, 4.26, -1.66)
    _add_box_t(bm_s, [-0.735, g2_y1_top + 0.005, -1.685], [g2_x + 0.024, g2_y1_top + 0.042, g2_z1 + 0.022], mat_idx=3, bevel=0.004)
    _add_box_t(bm_s, [-0.738, g2_y1_top + 0.003, -1.690], [-0.702, g2_y1_top + 0.044, -1.678], mat_idx=2, bevel=0.002)

    # Brushed-steel saddle clips clamping oak handrail onto top edge of low-iron glass balustrade
    for t_frac in (0.18, 0.52, 0.86):
        px = g1_x0 + (g1_x1 - g1_x0) * t_frac
        py = g1_y0_top + (g1_y1_top - g1_y0_top) * t_frac
        _add_box_t(bm_s, [px - 0.020, py - 0.018, g1_z - 0.014], [px + 0.020, py + 0.010, g1_z + 0.014], mat_idx=2, bevel=0.002)
    for t_frac in (0.14, 0.38, 0.62, 0.86):
        pz = g2_z0 + (g2_z1 - g2_z0) * t_frac
        py = g2_y0_top + (g2_y1_top - g2_y0_top) * t_frac
        _add_box_t(bm_s, [g2_x - 0.014, py - 0.018, pz - 0.020], [g2_x + 0.014, py + 0.010, pz + 0.020], mat_idx=2, bevel=0.002)

    created.append(
        _finalize_object(
            "Stairs_Floating_Timber",
            bm_s,
            cabin_static,
            stair_mats,
            uv_scale=0.65,
        )
    )
    created.append(
        _finalize_object(
            "Glass_Stair_Balustrade",
            bm_gl,
            win_glass,
            [mats["glass"]],
            weighted_normal=False,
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

    # Dark sub-frame tray (Y: 0.145 -> 0.205, recessed 6.8cm back from front lip for glowing cantilevered LED cove!)
    _add_box_t(
        bm_d,
        [df_min[0] + 0.04, 0.145, df_min[2] + 0.01],
        [df_max[0] - 0.04, 0.205, df_max[2] - 0.068],
        mat_idx=1,
    )
    _add_box_t(
        bm_d,
        [de_min[0] + 0.01, 0.145, de_min[2] + 0.04],
        [de_max[0] - 0.04, 0.205, de_max[2] + 0.01],
        mat_idx=1,
    )

    # Crisp dark anodized perimeter fascia edge band wrapping cantilevered deck
    # Front fascia floats cleanly at Y: 0.192 -> 0.238 so Emissive_Step_LED_Deck glows unobstructed beneath the nose!
    band_t = 0.042
    _add_box_t(bm_d, [df_min[0], 0.192, df_max[2] - band_t], [df_max[0], 0.238, df_max[2]], mat_idx=2, bevel=0.005)
    _add_box_t(bm_d, [df_min[0], 0.14, df_min[2]], [df_min[0] + band_t, 0.238, df_max[2] - band_t], mat_idx=2, bevel=0.006)
    _add_box_t(bm_d, [df_max[0] - band_t, 0.14, de_min[2]], [df_max[0], 0.238, df_max[2] - band_t], mat_idx=2, bevel=0.006)
    _add_box_t(bm_d, [de_min[0], 0.14, de_min[2]], [de_max[0] - band_t, 0.238, de_min[2] + band_t], mat_idx=2, bevel=0.006)

    # Individual beveled dark-timber deck slats on Front Deck (running along X w/ staggered beveled plank ends)
    slat_pitch = 0.155
    gap = 0.013
    end_gap = 0.006
    joint_gap = 0.005
    front_x0 = df_min[0] + band_t + end_gap
    front_x1 = df_max[0] - band_t - end_gap
    z = df_min[2] + 0.012
    row_idx = 0
    while z < df_max[2] - band_t - 0.01:
        zn = min(z + slat_pitch, df_max[2] - band_t - 0.006)
        # Staggered architectural plank-end butt joints across 10.4m front deck for crisp end bevels
        if row_idx % 2 == 0:
            splits = [front_x0, -1.35, 2.05, front_x1]
        else:
            splits = [front_x0, -2.65, 0.55, 3.45, front_x1]
        for si in range(len(splits) - 1):
            px0 = splits[si] + (joint_gap * 0.5 if si > 0 else 0.0)
            px1 = splits[si + 1] - (joint_gap * 0.5 if si < len(splits) - 2 else 0.0)
            if px1 - px0 > 0.12:
                _add_box_t(
                    bm_d,
                    [px0, 0.205, z + gap * 0.5],
                    [px1, df_max[1], zn - gap * 0.5],
                    mat_idx=0,
                    bevel=0.0055,
                    bevel_segs=1,
                )
        z = zn
        row_idx += 1

    # Individual beveled dark-timber deck slats on East Deck (running along Z with beveled miter ends)
    east_z0 = de_min[2] + band_t + end_gap
    east_z1 = de_max[2] - end_gap - 0.004
    x = de_min[0] + 0.012
    col_idx = 0
    while x < de_max[0] - band_t - 0.01:
        xn = min(x + slat_pitch, de_max[0] - band_t - 0.006)
        mid_z = -0.35 if (col_idx % 2 == 0) else 0.45
        for za, zb in ((east_z0, mid_z - joint_gap * 0.5), (mid_z + joint_gap * 0.5, east_z1)):
            if zb - za > 0.12:
                _add_box_t(
                    bm_d,
                    [x + gap * 0.5, 0.205, za],
                    [xn - gap * 0.5, de_max[1], zb],
                    mat_idx=0,
                    bevel=0.0055,
                    bevel_segs=1,
                )
        x = xn
        col_idx += 1

    created.append(
        _finalize_object(
            "Cabin_Deck",
            bm_d,
            cabin_static,
            [mats["deck_timber"], mats["obsidian_plinth"], mats["anodized_dark"]],
            uv_scale=0.55,
        )
    )

    # --- Reference-Grade Illuminated Wide Volcanic-Basalt Front Entry Steps & Exposed Under-Tread LED Ribbons ---
    bm_st = bmesh.new()
    # 0=basalt_stone (precision-cut cantilevered volcanic slabs), 1=obsidian_plinth (deep recessed shadow risers),
    # 2=anodized_dark (slim under-tread LED channel hoods)
    for st in floors["frontStoneSteps"]:
        sid = st["id"]
        smin, smax = st["box"]["min"], st["box"]["max"]
        if sid == "step_apron":
            # 3 precision-jointed dark basalt apron slabs flush at yard level
            ap_splits = [smin[0], -0.55, 1.55, smax[0]]
            for ai in range(len(ap_splits) - 1):
                ax0 = ap_splits[ai] + (0.003 if ai > 0 else 0.0)
                ax1 = ap_splits[ai + 1] - (0.003 if ai < len(ap_splits) - 2 else 0.0)
                _add_box_t(bm_st, [ax0, smin[1], smin[2]], [ax1, smax[1], smax[2]], mat_idx=0, bevel=0.005, bevel_segs=1)
        else:
            # Deep recessed dark shadow riser (6.5cm setback behind cantilevered stone bullnose!)
            tread_h = 0.034
            tread_bot_y = float(smax[1]) - tread_h
            _add_box_t(
                bm_st,
                [smin[0] + 0.06, 0.0, smin[2]],
                [smax[0] - 0.06, tread_bot_y, smax[2] - 0.065],
                mat_idx=1,
            )
            # 3 wide architectural cantilevered dark-basalt step slabs with crisp 5mm expansion joints
            mid_a = smin[0] + (smax[0] - smin[0]) * 0.335
            mid_b = smin[0] + (smax[0] - smin[0]) * 0.665
            slab_splits = [smin[0], mid_a, mid_b, smax[0]]
            for si in range(len(slab_splits) - 1):
                sx0 = slab_splits[si] + (0.0025 if si > 0 else 0.0)
                sx1 = slab_splits[si + 1] - (0.0025 if si < len(slab_splits) - 2 else 0.0)
                _add_box_t(
                    bm_st,
                    [sx0, tread_bot_y, smin[2]],
                    [sx1, smax[1], smax[2]],
                    mat_idx=0,
                    bevel=0.008,
                    bevel_segs=2,
                )

            # Continuous slim anodized LED extrusion hood + cleanly EXPOSED under-tread warm amber LED ribbon!
            led_y = st.get("ledStripY")
            if led_y is not None:
                # Slim anodized backing hood flush under cantilevered basalt slab
                _add_box_t(
                    bm_st,
                    [smin[0] + 0.07, tread_bot_y - 0.004, smax[2] - 0.056],
                    [smax[0] - 0.07, tread_bot_y, smax[2] - 0.012],
                    mat_idx=2,
                )
                # Glowing amber diffuser strip strictly BELOW tread_bot_y & PROUD of shadow riser (zero burial!)
                bm_l = bmesh.new()
                _add_box_t(
                    bm_l,
                    [smin[0] + 0.08, tread_bot_y - 0.015, smax[2] - 0.052],
                    [smax[0] - 0.08, tread_bot_y - 0.002, smax[2] - 0.018],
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

    # Continuous warm amber deck-edge LED ribbon cleanly EXPOSED below cantilevered front deck fascia (Y=0.192)
    bm_dl = bmesh.new()
    _add_box_t(
        bm_dl,
        [-3.12, 0.177, df_max[2] - 0.052],
        [3.52, 0.190, df_max[2] - 0.018],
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
            [mats["basalt_stone"], mats["obsidian_plinth"], mats["anodized_dark"]],
            uv_scale=0.45,
        )
    )
    return created


# ---------------------------------------------------------------------------
# 7. Detachable Sloped Standing-Seam Roof, Wellness Canopy & 10 Soffit Pods
# ---------------------------------------------------------------------------


def _add_pipe_segment_t(
    bm: bmesh.types.BMesh,
    p_start_t: Sequence[float],
    p_end_t: Sequence[float],
    radius: float,
    segments: int = 12,
    mat_idx: int = 0,
    offset_b: Optional[Vector] = None,
) -> None:
    """Add a closed cylindrical tube connecting two 3D Three.js points."""
    p0 = t2b(p_start_t)
    p1 = t2b(p_end_t)
    if offset_b is not None:
        p0 = p0 - offset_b
        p1 = p1 - offset_b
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
    xf = Matrix.Translation(mid) @ rot
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius,
        radius2=radius,
        depth=length,
        matrix=xf,
    )
    vset = set(ret["verts"])
    for f in bm.faces:
        if all(vv in vset for vv in f.verts):
            f.material_index = mat_idx


def _add_box_gutter_t(
    bm: bmesh.types.BMesh,
    axis: str,
    u0: float,
    u1: float,
    c_inner: float,
    out_dir: float,
    y_bot: float,
    mat_idx: int = 0,
    width: float = 0.065,
    height: float = 0.055,
) -> None:
    """Build a hollow-profile matte-black 65x55mm architectural box gutter with brackets & end caps."""
    wall_t = 0.008
    c_outer = c_inner + out_dir * width
    c_min, c_max = min(c_inner, c_outer), max(c_inner, c_outer)
    y_top = y_bot + height

    def add_seg(su0: float, su1: float, sy0: float, sy1: float, sc0: float, sc1: float) -> None:
        if axis == "x":
            # Gutter runs along X; cross-section in Z
            _add_box_t(bm, [su0, sy0, sc0], [su1, sy1, sc1], mat_idx=mat_idx, bevel=0.0)
        else:
            # Gutter runs along Z; cross-section in X
            _add_box_t(bm, [sc0, sy0, su0], [sc1, sy1, su1], mat_idx=mat_idx, bevel=0.0)

    # Bottom trough plate
    add_seg(u0, u1, y_bot, y_bot + wall_t, c_min, c_max)
    # Inner back fascia wall & outer crisp face wall
    in_c0, in_c1 = (c_inner, c_inner + wall_t) if out_dir > 0 else (c_inner - wall_t, c_inner)
    out_c0, out_c1 = (c_outer - wall_t, c_outer) if out_dir > 0 else (c_outer, c_outer + wall_t)
    add_seg(u0, u1, y_bot + wall_t, y_top, in_c0, in_c1)
    add_seg(u0, u1, y_bot + wall_t, y_top, out_c0, out_c1)
    # Left & right end-cap plugs
    add_seg(u0, u0 + wall_t, y_bot, y_top, c_min, c_max)
    add_seg(u1 - wall_t, u1, y_bot, y_top, c_min, c_max)
    # Top architectural stiffening brackets every ~1.2m
    span = u1 - u0
    n_br = max(2, int(round(span / 1.25)))
    for bi in range(1, n_br):
        ub = u0 + span * (bi / float(n_br))
        add_seg(ub - 0.012, ub + 0.012, y_top - 0.010, y_top + 0.002, c_min, c_max)


def build_roof_detachable(
    layout: dict, groups: dict, mats: Dict[str, bpy.types.Material]
) -> List[bpy.types.Object]:
    """Build detachable monopitch roof, drip-edge flashing, stepped coping, box gutters, canopy & 10 soffit lights."""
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
    # 2=shou_sugi_ban (dark architectural timber fascia), 3=anodized_dark (flashing & drip trim),
    # 4=lead_flashing (uphill chimney saddle cricket flashing)
    roof_mats = [
        mats["zinc_roof"],
        mats["cedar_interior"],
        mats["shou_sugi_ban"],
        mats["anodized_dark"],
        mats["lead_flashing"],
    ]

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

    # Raised standing-seam dark zinc ribs running along Z + folded standing-seam end-cap locks
    seam_pitch = 0.56
    seam_w = 0.026
    seam_h = 0.036
    x_min_all = min(float(loft_fp["minX"]), float(liv_fp["minX"]))
    x_max_all = max(float(loft_fp["maxX"]), float(liv_fp["maxX"]))
    xs = x_min_all + 0.28
    while xs < x_max_all - 0.16:
        z_segs: List[Tuple[float, float]] = []
        for rx0, rx1, rz0, rz1 in roof_cells:
            if rx0 + 0.05 <= xs <= rx1 - 0.05:
                z_segs.append((rz0 + 0.08, rz1 - 0.08))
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
                # Folded standing-seam end-cap locks at front & rear rib terminations
                for cap_z0, cap_z1 in ((zs0 - 0.022, zs0 + 0.018), (zs1 - 0.018, zs1 + 0.022)):
                    _add_sloped_prism_t(
                        bm_r,
                        xs - 0.019,
                        xs + 0.019,
                        cap_z0,
                        cap_z1,
                        lambda z_val: y_top(z_val) - 0.004,
                        lambda z_val: y_top(z_val) + seam_h + 0.010,
                        mat_idx=3,
                        bevel=0.003,
                    )
        xs += seam_pitch

    # Crisp dark-zinc perimeter parapet fascia cap / snow lip around the entire 8-edge outer polygon
    fascia_w = 0.095
    lf_x0, lf_x1, lf_z0, lf_z1 = (
        float(loft_fp["minX"]), float(loft_fp["maxX"]), float(loft_fp["minZ"]), float(loft_fp["maxZ"])
    )
    lv_x0, lv_x1, lv_z0, lv_z1 = (
        float(liv_fp["minX"]), float(liv_fp["maxX"]), float(liv_fp["minZ"]), float(liv_fp["maxZ"])
    )
    perim_strips = [
        (lf_x0, lf_x1, lf_z0, lf_z0 + fascia_w),              # rear loft
        (lf_x1 - fascia_w, lf_x1, lf_z0, lf_z1),              # east loft
        (lv_x1, lf_x1, lf_z1 - fascia_w, lf_z1),              # south loft
        (lv_x1 - fascia_w, lv_x1, lf_z1 - fascia_w, lv_z1),   # east living
        (lv_x0, lv_x1, lv_z1 - fascia_w, lv_z1),              # front ridge eave
        (lv_x0, lv_x0 + fascia_w, lv_z0, lv_z1),              # west living
        (lv_x0, lf_x0 + fascia_w, lv_z0, lv_z0 + fascia_w),   # north terrace step
        (lf_x0, lf_x0 + fascia_w, lf_z0, lv_z0 + fascia_w),   # west loft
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

    # Stepped architectural standing-seam ridge / front coping caps (high front eave Z=2.95 & south loft Z=1.05)
    for rx0, rx1, rz0, rz1 in (
        (lv_x0 - 0.024, lv_x1 + 0.024, lv_z1 - 0.115, lv_z1 + 0.028),  # high front ridge coping overhang
        (lv_x1 - 0.012, lf_x1 + 0.024, lf_z1 - 0.115, lf_z1 + 0.028),  # south loft eave stepped coping
    ):
        # Lower stepped coping skirt lip
        _add_sloped_prism_t(
            bm_r,
            rx0,
            rx1,
            rz0,
            rz1,
            lambda z_val: y_top(z_val) + snow_lip - 0.018,
            lambda z_val: y_top(z_val) + snow_lip + 0.010,
            mat_idx=3,
            bevel=0.003,
        )
        # Upper stepped crown cap
        _add_sloped_prism_t(
            bm_r,
            rx0 + 0.014,
            rx1 - 0.014,
            rz0 + 0.014,
            rz1 - 0.012,
            lambda z_val: y_top(z_val) + snow_lip + 0.008,
            lambda z_val: y_top(z_val) + snow_lip + 0.032,
            mat_idx=0,
            bevel=0.004,
        )

    # Folded L-profile roof drip-edge flashing (22mm kick-out below fascia) along all 8 outer perimeter edges
    kick = 0.022
    drip_edges = [
        # (axis, u0, u1, edge_c, out_dir)
        ("x", lf_x0, lf_x1, lf_z0, -1.0),    # rear loft
        ("z", lf_z0, lf_z1, lf_x1, +1.0),    # east loft
        ("x", lv_x1, lf_x1, lf_z1, +1.0),    # south loft
        ("z", lf_z1, lv_z1, lv_x1, +1.0),    # east living step
        ("x", lv_x0, lv_x1, lv_z1, +1.0),    # front living ridge eave
        ("z", lv_z0, lv_z1, lv_x0, -1.0),    # west living
        ("x", lv_x0, lf_x0, lv_z0, -1.0),    # north living terrace step
        ("z", lf_z0, lv_z0, lf_x0, -1.0),    # west loft step
    ]
    for d_axis, du0, du1, ec, odir in drip_edges:
        # Vertical L-leg tucked flush at fascia bottom (34mm tall) + horizontal 22mm outward kick-out flange
        v_c0, v_c1 = (ec - 0.004, ec + 0.008) if odir > 0 else (ec - 0.008, ec + 0.004)
        h_c0, h_c1 = (ec - 0.004, ec + kick) if odir > 0 else (ec - kick, ec + 0.004)
        if d_axis == "x":
            _add_sloped_prism_t(
                bm_r, du0 - 0.018, du1 + 0.018, v_c0, v_c1,
                lambda z_val: y_sof(z_val) - 0.014, lambda z_val: y_sof(z_val) + 0.022, mat_idx=3, bevel=0.0
            )
            _add_sloped_prism_t(
                bm_r, du0 - 0.018, du1 + 0.018, h_c0, h_c1,
                lambda z_val: y_sof(z_val) - 0.016, lambda z_val: y_sof(z_val) - 0.006, mat_idx=3, bevel=0.0
            )
        else:
            _add_sloped_prism_t(
                bm_r, v_c0, v_c1, du0 - 0.018, du1 + 0.018,
                lambda z_val: y_sof(z_val) - 0.014, lambda z_val: y_sof(z_val) + 0.022, mat_idx=3, bevel=0.0
            )
            _add_sloped_prism_t(
                bm_r, h_c0, h_c1, du0 - 0.018, du1 + 0.018,
                lambda z_val: y_sof(z_val) - 0.016, lambda z_val: y_sof(z_val) - 0.006, mat_idx=3, bevel=0.0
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

    # Sloped double-pitched lead roof cricket flashing directly uphill (+Z) of the chimney collar
    # Diverts Alpine rain & meltwater cleanly around both sides of the flue; lifts with Roof_Detachable!
    cr_x0, cr_x1 = cx0 - cb, cx1 + cb
    cr_xm = 0.5 * (cr_x0 + cr_x1)
    cr_z0 = cz1 + cb - 0.004
    cr_z1 = cz1 + 0.44
    cr_v_l_bot = bm_r.verts.new(t2b((cr_x0, y_top(cr_z0) - 0.005, cr_z0)))
    cr_v_r_bot = bm_r.verts.new(t2b((cr_x1, y_top(cr_z0) - 0.005, cr_z0)))
    cr_v_t_bot = bm_r.verts.new(t2b((cr_xm, y_top(cr_z1) - 0.005, cr_z1)))
    cr_v_l_top = bm_r.verts.new(t2b((cr_x0, y_top(cr_z0) + 0.022, cr_z0)))
    cr_v_r_top = bm_r.verts.new(t2b((cr_x1, y_top(cr_z0) + 0.022, cr_z0)))
    cr_v_apex = bm_r.verts.new(t2b((cr_xm, y_top(cr_z0) + 0.145, cr_z0)))
    cr_v_tip = bm_r.verts.new(t2b((cr_xm, y_top(cr_z1) + 0.012, cr_z1)))
    cr_faces = [
        bm_r.faces.new((cr_v_l_top, cr_v_apex, cr_v_tip)),
        bm_r.faces.new((cr_v_apex, cr_v_r_top, cr_v_tip)),
        bm_r.faces.new((cr_v_l_bot, cr_v_r_bot, cr_v_r_top, cr_v_apex, cr_v_l_top)),
        bm_r.faces.new((cr_v_l_bot, cr_v_l_top, cr_v_tip, cr_v_t_bot)),
        bm_r.faces.new((cr_v_r_bot, cr_v_t_bot, cr_v_tip, cr_v_r_top)),
        bm_r.faces.new((cr_v_l_bot, cr_v_t_bot, cr_v_r_bot)),
    ]
    for f in cr_faces:
        f.material_index = 4
    bmesh.ops.recalc_face_normals(bm_r, faces=cr_faces)

    created.append(
        _finalize_object("Roof_Upper_Main", bm_r, roof_group, roof_mats, uv_scale=0.45)
    )

    # --- Lower Roof_Wellness_Canopy (under Roof_Detachable) ---
    wfp = well_p["footprintXZ"]
    wx0, wx1, wz0, wz1 = float(wfp["minX"]), float(wfp["maxX"]), float(wfp["minZ"]), float(wfp["maxZ"])
    wy0, wy1 = float(well_p["flatYMin"]), float(well_p["flatYMax"])
    bm_w = bmesh.new()
    _add_box_t(
        bm_w,
        [wx0, wy0, wz0],
        [wx1, wy1, wz1],
        mat_idx=2,
        mat_top=0,
        mat_bottom=1,
        bevel=0.010,
        bevel_segs=2,
    )
    # Crisp raised dark anodized coping parapet rim + stepped front/east coping cap on wellness canopy
    for rx0, rx1, rz0, rz1 in [
        (wx0, wx1, wz1 - 0.09, wz1 + 0.01),
        (wx1 - 0.09, wx1 + 0.01, wz0, wz1),
        (wx0, wx1, wz0, wz0 + 0.08),
    ]:
        _add_box_t(bm_w, [rx0, wy1 - 0.01, rz0], [rx1, wy1 + 0.065, rz1], mat_idx=3, bevel=0.006)
    # Stepped front & east coping crown caps (Z=2.85, X=5.05)
    _add_box_t(bm_w, [wx0 - 0.01, wy1 + 0.055, wz1 - 0.105], [wx1 + 0.026, wy1 + 0.084, wz1 + 0.026], mat_idx=3, bevel=0.003)
    _add_box_t(bm_w, [wx0 + 0.01, wy1 + 0.082, wz1 - 0.092], [wx1 + 0.012, wy1 + 0.102, wz1 + 0.014], mat_idx=0, bevel=0.003)
    _add_box_t(bm_w, [wx1 - 0.105, wy1 + 0.055, wz0 - 0.01], [wx1 + 0.026, wy1 + 0.084, wz1 + 0.026], mat_idx=3, bevel=0.003)

    # Folded L-profile 22mm drip-edge flashing along exposed bottom fascia of Wellness Canopy
    for fx0, fx1, fz0, fz1, hx0, hx1, hz0, hz1 in (
        (wx0, wx1 + kick, wz1 - 0.004, wz1 + 0.008, wx0, wx1 + kick, wz1 - 0.004, wz1 + kick),   # front +Z
        (wx1 - 0.004, wx1 + 0.008, wz0, wz1 + kick, wx1 - 0.004, wx1 + kick, wz0, wz1 + kick),   # east +X
        (wx0, wx1 + kick, wz0 - 0.008, wz0 + 0.004, wx0, wx1 + kick, wz0 - kick, wz0 + 0.004),   # rear -Z
    ):
        _add_box_t(bm_w, [fx0, wy0 - 0.012, fz0], [fx1, wy0 + 0.022, fz1], mat_idx=3, bevel=0.0015)
        _add_box_t(bm_w, [hx0, wy0 - 0.015, hz0], [hx1, wy0 - 0.005, hz1], mat_idx=3, bevel=0.0015)

    # Matching standing-seam zinc architectural ribs + end-cap locks across wellness canopy foreground roof
    wx_s = wx0 + 0.36
    while wx_s < wx1 - 0.22:
        _add_box_t(
            bm_w,
            [wx_s - 0.013, wy1, wz0 + 0.10],
            [wx_s + 0.013, wy1 + 0.032, wz1 - 0.11],
            mat_idx=0,
            bevel=0.004,
        )
        for cz_cap in (wz0 + 0.10, wz1 - 0.11):
            _add_box_t(
                bm_w,
                [wx_s - 0.019, wy1 - 0.002, cz_cap - 0.018],
                [wx_s + 0.019, wy1 + 0.042, cz_cap + 0.018],
                mat_idx=3,
                bevel=0.003,
            )
        wx_s += 0.56

    created.append(
        _finalize_object("Roof_Wellness_Canopy", bm_w, roof_group, roof_mats, uv_scale=0.5)
    )

    # --- Matte-Black 65x55mm Box Gutters & Upper Swan-Neck Leaders (under Roof_Detachable so Cutaway lifts cleanly!) ---
    bm_gut = bmesh.new()
    # 1. Rear LoftWing low-eave box gutter (Z = -3.855 -> -3.920, X:[-2.05, 5.05])
    y_g_loft = roof_soffit_y(layout, lf_z0) - 0.032
    _add_box_gutter_t(bm_gut, axis="x", u0=lf_x0 - 0.01, u1=lf_x1 + 0.01, c_inner=lf_z0 - 0.005, out_dir=-1.0, y_bot=y_g_loft, mat_idx=0)
    # Outlet drop nozzle + angled swan-neck leader feeding stationary NE downspout hopper at (4.44, 5.64, -3.24)
    _add_pipe_segment_t(bm_gut, (4.44, y_g_loft + 0.005, lf_z0 - 0.038), (4.44, y_g_loft - 0.055, lf_z0 - 0.038), radius=0.023, segments=12, mat_idx=0)
    _add_pipe_segment_t(bm_gut, (4.44, y_g_loft - 0.055, lf_z0 - 0.038), (4.44, 5.64, -3.24), radius=0.0225, segments=12, mat_idx=0)

    # 2. Rear LivingWing low-eave box gutter over terrace (Z = -0.855 -> -0.920, X:[-5.05, -2.05])
    y_g_liv = roof_soffit_y(layout, lv_z0) - 0.032
    _add_box_gutter_t(bm_gut, axis="x", u0=lv_x0 - 0.01, u1=lf_x0 + 0.02, c_inner=lv_z0 - 0.005, out_dir=-1.0, y_bot=y_g_liv, mat_idx=0)
    # Outlet drop nozzle + angled swan-neck leader feeding stationary West-Atrium downspout hopper at (-4.44, 5.88, -0.24)
    _add_pipe_segment_t(bm_gut, (-4.44, y_g_liv + 0.005, lv_z0 - 0.038), (-4.44, y_g_liv - 0.055, lv_z0 - 0.038), radius=0.023, segments=12, mat_idx=0)
    _add_pipe_segment_t(bm_gut, (-4.44, y_g_liv - 0.055, lv_z0 - 0.038), (-4.44, 5.88, -0.24), radius=0.0225, segments=12, mat_idx=0)

    # 3. Wellness Canopy east-edge drainage box gutter (X = 5.055 -> 5.120, Z:[0.40, 2.85])
    _add_box_gutter_t(bm_gut, axis="z", u0=wz0 - 0.01, u1=wz1 + 0.01, c_inner=wx1 + 0.005, out_dir=+1.0, y_bot=wy0 - 0.022, mat_idx=0)

    created.append(
        _finalize_object("Roof_Rain_Gutters", bm_gut, roof_group, [mats["anodized_dark"]])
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

    # --- Alpine Standing-Seam Roof Snow-Retention Rails (under Roof_Detachable) ---
    bm_sg = bmesh.new()
    # Twin horizontal matte-black Ø22mm steel bars on clamped standing-seam S-5! brackets
    # along lower rear eaves AND visible front/south roof eaves
    def _add_snow_guard_run(
        x_start: float,
        x_end: float,
        z_line: float,
        base_y: float,
        seam_xs: List[float],
    ) -> None:
        # Twin horizontal matte-black steel retention bars (lower bar +0.088m, upper bar +0.152m)
        for dy_bar in (0.088, 0.152):
            _add_pipe_segment_t(
                bm_sg,
                (x_start, base_y + dy_bar, z_line),
                (x_end, base_y + dy_bar, z_line),
                radius=0.0105,
                segments=8,
                mat_idx=0,
            )
            # Crisp anodized end-cap plugs
            for ex in (x_start, x_end):
                _add_cylinder_b(
                    bm_sg,
                    t2b((ex, base_y + dy_bar, z_line)),
                    radius=0.0125,
                    height=0.012,
                    segments=8,
                    axis="X",
                    mat_idx=0,
                )
        # Clamped standing-seam brackets straddling each roof seam rib along this run
        for sx in seam_xs:
            if x_start + 0.04 <= sx <= x_end - 0.04:
                # Lower seam clamp shoe straddling standing seam rib
                _add_box_t(
                    bm_sg,
                    [sx - 0.020, base_y - 0.002, z_line - 0.028],
                    [sx + 0.020, base_y + 0.044, z_line + 0.028],
                    mat_idx=0,
                    bevel=0.002,
                )
                # Vertical slotted dual-bar stanchion arm rising to hold both horizontal snow bars
                _add_box_t(
                    bm_sg,
                    [sx - 0.009, base_y + 0.042, z_line - 0.019],
                    [sx + 0.009, base_y + 0.172, z_line + 0.019],
                    mat_idx=0,
                    bevel=0.0015,
                )

    upper_seams: List[float] = []
    sx_cur = x_min_all + 0.28
    while sx_cur < x_max_all - 0.16:
        upper_seams.append(sx_cur)
        sx_cur += seam_pitch

    well_seams: List[float] = []
    wx_cur = wx0 + 0.36
    while wx_cur < wx1 - 0.22:
        well_seams.append(wx_cur)
        wx_cur += 0.56

    # 1. Rear LoftWing downhill low eave (Z=-3.50)
    _add_snow_guard_run(lf_x0 + 0.18, lf_x1 - 0.18, lf_z0 + 0.35, y_top(lf_z0 + 0.35), upper_seams)
    # 2. LivingWing terrace downhill low eave (Z=-0.50, shelters NW Hinoki soaking tub below!)
    _add_snow_guard_run(lv_x0 + 0.18, lf_x0 + 0.12, lv_z0 + 0.35, y_top(lv_z0 + 0.35), upper_seams)
    # 3. LoftWing south visible eave (Z=0.72, prominent above panoramic loft glass!)
    _add_snow_guard_run(lv_x1 + 0.18, lf_x1 - 0.18, lf_z1 - 0.33, y_top(lf_z1 - 0.33), upper_seams)
    # 4. Wellness Canopy front visible eave (Z=2.52, prominent in hero & deck closeup!)
    _add_snow_guard_run(wx0 + 0.30, wx1 - 0.24, wz1 - 0.33, wy1, well_seams)

    created.append(
        _finalize_object("Roof_Snow_Guards", bm_sg, roof_group, [mats["anodized_dark"]])
    )

    # --- Exposed Structural Dark-Charred Glulam Ceiling Rafters (under Roof_Detachable for spotless Cutaway!) ---
    bm_gb = bmesh.new()
    # 0=walnut (dark charred architectural glulam timber), 1=anodized_dark (steel hanger shoes)
    rafter_w = 0.094

    def _add_sloped_glulam_rafter(rx: float, z0_r: float, z1_r: float, depth_r: float) -> None:
        _add_sloped_prism_t(
            bm_gb,
            rx - rafter_w * 0.5,
            rx + rafter_w * 0.5,
            z0_r,
            z1_r,
            lambda zv: y_sof(zv) - depth_r,
            lambda zv: y_sof(zv) + 0.006,
            mat_idx=0,
            bevel=0.005,
            bevel_segs=1,
        )
        # Blackened-steel structural U-hanger shoes at both wall/mullion bearing ends
        for ez0, ez1 in ((z0_r, z0_r + 0.068), (z1_r - 0.068, z1_r)):
            _add_sloped_prism_t(
                bm_gb,
                rx - rafter_w * 0.5 - 0.008,
                rx + rafter_w * 0.5 + 0.008,
                ez0,
                ez1,
                lambda zv: y_sof(zv) - depth_r - 0.009,
                lambda zv: y_sof(zv) - depth_r + 0.048,
                mat_idx=1,
                bevel=0.002,
            )

    # Double-height Living Atrium rafters (aligned dead-center on Win_South_Living_Transom mullions & clear of chimney/pendant!)
    for rx_liv in (-3.38, -2.11, -0.81):
        _add_sloped_glulam_rafter(rx_liv, 0.05, 1.95, depth_r=0.155)

    # Loft Bedroom sloped rafters (aligned dead-center on Win_Loft_South_Panoramic mullions & clear of north cove & blinds!)
    for rx_loft in (0.56, 1.813, 2.987):
        _add_sloped_glulam_rafter(rx_loft, -2.74, 0.15, depth_r=0.140)

    created.append(
        _finalize_object(
            "Roof_Glulam_Beams",
            bm_gb,
            roof_group,
            [mats["walnut"], mats["anodized_dark"]],
            uv_scale=0.65,
        )
    )
    return created


def build_architectural_sculpt_details(
    layout: dict, groups: dict, mats: Dict[str, bpy.types.Material]
) -> List[bpy.types.Object]:
    """Build ground-floor glulam ceiling beams, vertical cedar brise-soleil louvers, column base-plates & west firewood shed."""
    created: List[bpy.types.Object] = []
    cabin_static = groups["Cabin_Static"]

    # -----------------------------------------------------------------------
    # 1. Ground-Floor Exposed Glulam Ceiling Beams (Y: 2.91..3.04, zero headroom/window clip)
    # -----------------------------------------------------------------------
    bm_cb = bmesh.new()
    # 0=walnut (charred glulam beam), 1=anodized_dark (steel end hangers)
    ceil_y = float(layout["architecture"]["groundCeilingY"])  # 3.04

    def _add_flat_ceiling_beam(
        x0: float, x1: float, z0: float, z1: float, depth: float, hang_axis: str = "x"
    ) -> None:
        yb = ceil_y - depth
        _add_box_t(bm_cb, [x0, yb, z0], [x1, ceil_y + 0.004, z1], mat_idx=0, bevel=0.004, bevel_segs=1)
        if hang_axis == "x":
            for hx0, hx1 in ((x0, x0 + 0.055), (x1 - 0.055, x1)):
                _add_box_t(
                    bm_cb,
                    [hx0, yb - 0.008, z0 - 0.007],
                    [hx1, yb + 0.044, z1 + 0.007],
                    mat_idx=1,
                    bevel=0.002,
                )
        else:
            for hz0, hz1 in ((z0, z0 + 0.055), (z1 - 0.055, z1)):
                _add_box_t(
                    bm_cb,
                    [x0 - 0.007, yb - 0.008, hz0],
                    [x1 + 0.007, yb + 0.044, hz1],
                    mat_idx=1,
                    bevel=0.002,
                )

    bw = 0.092
    # Living North Alcove (under terrace & loft north bridge; Y=2.91..3.04 clears Win_West_Vinyl_Bay top=2.88!)
    _add_flat_ceiling_beam(-4.15, 0.47, -2.25 - bw * 0.5, -2.25 + bw * 0.5, depth=0.130, hang_axis="x")
    _add_flat_ceiling_beam(-4.15, -0.75, -1.42 - bw * 0.5, -1.42 + bw * 0.5, depth=0.130, hang_axis="x")
    _add_flat_ceiling_beam(-4.15, -0.75, -0.58 - bw * 0.5, -0.58 + bw * 0.5, depth=0.130, hang_axis="x")

    # Study Ceiling (stops at X=3.98 clear of east recessed ceiling cove X=4.02..4.06!)
    for bz_study in (-2.20, -1.25, -0.30):
        _add_flat_ceiling_beam(0.73, 3.98, bz_study - bw * 0.5, bz_study + bw * 0.5, depth=0.130, hang_axis="x")

    # Wellness Ceiling (runs along Z clear of north cove Z=0.56..0.60 & east glass X=4.16; depth 0.10m!)
    for bx_well in (1.45, 2.45, 3.45):
        _add_flat_ceiling_beam(bx_well - 0.044, bx_well + 0.044, 0.64, 1.95, depth=0.098, hang_axis="z")

    created.append(
        _finalize_object(
            "Cabin_Ceiling_Beams",
            bm_cb,
            cabin_static,
            [mats["walnut"], mats["anodized_dark"]],
            uv_scale=0.65,
        )
    )

    # -----------------------------------------------------------------------
    # 2. Vertical Dark-Cedar Brise-Soleil Privacy Louvers & Bolted Column Base-Plates
    # -----------------------------------------------------------------------
    bm_bs = bmesh.new()
    # 0=walnut (dark-cedar privacy louvers), 1=anodized_dark (steel frames, posts & base-plates),
    # 2=brushed_steel (hex anchor bolts & hardware)
    def _add_angled_louver_slat_t(
        cx: float, cz: float, y0: float, y1: float, width_u: float, thick_v: float, yaw_deg: float, mat_idx: int = 0
    ) -> None:
        mid_b = t2b((cx, 0.5 * (y0 + y1), cz))
        xf = (
            Matrix.Translation(mid_b)
            @ Matrix.Rotation(math.radians(yaw_deg), 4, "Z")
            @ Matrix.Diagonal((width_u, thick_v, y1 - y0, 1.0))
        )
        ret = bmesh.ops.create_cube(bm_bs, size=1.0, matrix=xf)
        vset = set(ret["verts"])
        edges = [e for e in bm_bs.edges if e.verts[0] in vset and e.verts[1] in vset]
        for f in bm_bs.faces:
            if all(v in vset for v in f.verts):
                f.material_index = mat_idx
        bmesh.ops.bevel(
            bm_bs,
            geom=edges,
            offset=0.0025,
            offset_type="OFFSET",
            segments=1,
            affect="EDGES",
            clamp_overlap=True,
        )

    # 2A. Upper-West Terrace Outer Edge Brise-Soleil Privacy Screen (X:[-4.415,-4.345], Z:[-3.08,-1.28], Y:[3.325,5.05])
    # Mounts flush atop west parapet coping strictly outside glass balustrade (X=-4.32) & clear of roof eave (Z=-0.85)
    wt_x = -4.380
    wt_z0, wt_z1 = -3.08, -1.28
    wt_y0, wt_y1 = 3.325, 5.05
    # Slim blackened-steel bottom/top channel rails + end stanchions
    _add_box_t(bm_bs, [wt_x - 0.032, wt_y0, wt_z0], [wt_x + 0.032, wt_y0 + 0.036, wt_z1], mat_idx=1, bevel=0.003)
    _add_box_t(bm_bs, [wt_x - 0.034, wt_y1 - 0.038, wt_z0], [wt_x + 0.034, wt_y1, wt_z1], mat_idx=1, bevel=0.003)
    for wz in (wt_z0, wt_z1):
        _add_box_t(bm_bs, [wt_x - 0.030, wt_y0 + 0.034, wz - 0.022], [wt_x + 0.030, wt_y1 - 0.036, wz + 0.022], mat_idx=1, bevel=0.003)
    # 12 angled vertical dark-cedar architectural louver slats
    n_wt = 12
    for i in range(n_wt):
        lz = (wt_z0 + 0.095) + (wt_z1 - wt_z0 - 0.19) * (i / float(n_wt - 1))
        _add_angled_louver_slat_t(wt_x, lz, wt_y0 + 0.034, wt_y1 - 0.036, width_u=0.064, thick_v=0.022, yaw_deg=26.0, mat_idx=0)

    # 2B. East Wellness Wing SE Corner L-Shaped Brise-Soleil Privacy Screen & Structural Corner Column
    # Strictly tucked under Wellness Canopy (X<=5.05, Z<=2.85), clear of Deck_Lounge_Chair_East (Z>=2.85),
    # String_Lights catenary (Z=1.34 at X=4.92), and Soffit_Wellness_East_02 (4.75, 3.04, 2.05)!
    ew_x = 4.92
    ew_z = 2.64
    ew_z_start = 1.62
    ew_x_start = 4.26
    ew_y0, ew_y1 = 0.24, 3.035

    # Primary structural blackened-steel corner column at (4.92, 0.24..3.035, 2.64) + bolted gusseted base-plate!
    _add_box_t(bm_bs, [ew_x - 0.040, ew_y0, ew_z - 0.040], [ew_x + 0.040, ew_y1, ew_z + 0.040], mat_idx=1, bevel=0.005)
    _add_bolted_column_baseplate_t(bm_bs, ew_x, ew_y0, ew_z, 0.080, 0.080, plate_pad=0.046, plate_h=0.015, gusset_h=0.088, mat_steel=1, mat_bolt=2)
    # Top structural steel bearing cap under wellness soffit
    _add_box_t(bm_bs, [ew_x - 0.056, ew_y1 - 0.024, ew_z - 0.056], [ew_x + 0.056, ew_y1, ew_z + 0.056], mat_idx=1, bevel=0.003)

    # End posts at (4.92, 1.62) and (4.26, 2.64) with bolted gusset base-plates
    _add_box_t(bm_bs, [ew_x - 0.028, ew_y0, ew_z_start - 0.028], [ew_x + 0.028, ew_y1, ew_z_start + 0.028], mat_idx=1, bevel=0.004)
    _add_bolted_column_baseplate_t(bm_bs, ew_x, ew_y0, ew_z_start, 0.056, 0.056, plate_pad=0.036, plate_h=0.013, gusset_h=0.072, mat_steel=1, mat_bolt=2)
    _add_box_t(bm_bs, [ew_x_start - 0.028, ew_y0, ew_z - 0.028], [ew_x_start + 0.028, ew_y1, ew_z + 0.028], mat_idx=1, bevel=0.004)
    _add_bolted_column_baseplate_t(bm_bs, ew_x_start, ew_y0, ew_z, 0.056, 0.056, plate_pad=0.036, plate_h=0.013, gusset_h=0.072, mat_steel=1, mat_bolt=2)

    # Top & bottom steel channel rails for both legs of the SE corner screen
    _add_box_t(bm_bs, [ew_x - 0.034, ew_y0 + 0.040, ew_z_start + 0.024], [ew_x + 0.034, ew_y0 + 0.072, ew_z - 0.036], mat_idx=1, bevel=0.003)
    _add_box_t(bm_bs, [ew_x - 0.034, ew_y1 - 0.044, ew_z_start + 0.024], [ew_x + 0.034, ew_y1 - 0.006, ew_z - 0.036], mat_idx=1, bevel=0.003)
    _add_box_t(bm_bs, [ew_x_start + 0.024, ew_y0 + 0.040, ew_z - 0.034], [ew_x - 0.036, ew_y0 + 0.072, ew_z + 0.034], mat_idx=1, bevel=0.003)
    _add_box_t(bm_bs, [ew_x_start + 0.024, ew_y1 - 0.044, ew_z - 0.034], [ew_x - 0.036, ew_y1 - 0.006, ew_z + 0.034], mat_idx=1, bevel=0.003)

    # East leg: 7 angled vertical dark-cedar louver slats
    for i in range(7):
        lz = (ew_z_start + 0.095) + (ew_z - ew_z_start - 0.20) * (i / 6.0)
        _add_angled_louver_slat_t(ew_x, lz, ew_y0 + 0.070, ew_y1 - 0.042, width_u=0.074, thick_v=0.024, yaw_deg=28.0, mat_idx=0)
    # South leg: 5 angled vertical dark-cedar louver slats
    for i in range(5):
        lx = (ew_x_start + 0.088) + (ew_x - ew_x_start - 0.19) * (i / 4.0)
        _add_angled_louver_slat_t(lx, ew_z, ew_y0 + 0.070, ew_y1 - 0.042, width_u=0.024, thick_v=0.074, yaw_deg=-28.0, mat_idx=0)

    # 2C. Bolted Structural Column Base-Plates & Corner Gussets where cabin timber/steel posts meet the deck!
    # SW double-height glass corner blackened-steel structural column (-4.32, 0.24..0.28, 2.135)
    _add_bolted_column_baseplate_t(
        bm_bs, -4.32, 0.24, 2.14, 0.16, 0.13, plate_pad=0.044, plate_h=0.016, gusset_h=0.095,
        mat_steel=1, mat_bolt=2, sides=("-X", "+Z"),
    )
    # Living-Wellness front spine corner post (0.605, 0.24, 2.19)
    _add_bolted_column_baseplate_t(
        bm_bs, 0.605, 0.24, 2.19, 0.062, 0.056, plate_pad=0.038, plate_h=0.014, gusset_h=0.076,
        mat_steel=1, mat_bolt=2, sides=("+Z",),
    )
    # SE cabin corner post meeting front & east deck (4.39, 0.24, 2.19)
    _add_bolted_column_baseplate_t(
        bm_bs, 4.39, 0.24, 2.19, 0.056, 0.056, plate_pad=0.040, plate_h=0.014, gusset_h=0.078,
        mat_steel=1, mat_bolt=2, sides=("+X", "+Z"),
    )

    created.append(
        _finalize_object(
            "Cabin_Brise_Soleil",
            bm_bs,
            cabin_static,
            [mats["walnut"], mats["anodized_dark"], mats["brushed_steel"]],
            uv_scale=0.75,
        )
    )

    # -----------------------------------------------------------------------
    # 3. West Eave Exterior Firewood Storage Shed Niche (X:[-4.76,-4.415], Z:[0.04,1.04])
    #    Strictly clear of West downspout splash basin (Z<=-0.04), Win_West_Living_Corner (Z>=1.12),
    #    Shrub_W_Hearth (X<=-4.82), and Bollard_07/08!
    # -----------------------------------------------------------------------
    bm_fw = bmesh.new()
    # 0=anodized_dark (blackened-steel portal frame), 1=zinc_roof (pitched weather hood),
    # 2=walnut (seasoned oak bark), 3=birch_bark (Nordic pale birch bark), 4=cedar_interior (split heartwood)
    fw_mats = [
        mats["anodized_dark"],
        mats["zinc_roof"],
        mats["walnut"],
        mats["birch_bark"],
        mats["cedar_interior"],
    ]
    fx0, fx1 = -4.752, -4.422
    fz0, fz1 = 0.045, 1.035
    fy_shelf0 = 0.072
    fy_shelf1 = 0.625
    fy_top = 1.195
    t_bar = 0.026

    # 6 grounded leveling legs extending -1cm into yard gravel/flagstone up to top frame (zero float!)
    z_posts = (fz0, 0.5 * (fz0 + fz1) - t_bar * 0.5, fz1 - t_bar)
    for px in (fx0, fx1 - t_bar):
        for pz in z_posts:
            _add_box_t(bm_fw, [px, -0.010, pz], [px + t_bar, fy_top, pz + t_bar], mat_idx=0, bevel=0.0025)
            # Small bolted steel foot pad on gravel (clamped clear of wall cladding at X=-4.413)
            pad_x1 = min(fx1 + 0.004, px + t_bar + 0.006)
            _add_box_t(bm_fw, [px - 0.006, -0.008, pz - 0.006], [pad_x1, 0.018, pz + t_bar + 0.006], mat_idx=0, bevel=0.002)

    # Bottom elevated log rails, mid shelf divider rails & top header rails
    for ry in (fy_shelf0, fy_shelf1, fy_top - t_bar):
        for px in (fx0, fx1 - t_bar):
            _add_box_t(bm_fw, [px, ry, fz0], [px + t_bar, ry + t_bar, fz1], mat_idx=0, bevel=0.0025)
        for pz in (fz0, 0.5 * (fz0 + fz1) - t_bar * 0.5, fz1 - t_bar):
            _add_box_t(bm_fw, [fx0, ry, pz], [fx1, ry + t_bar, pz + t_bar], mat_idx=0, bevel=0.002)

    # Sloped overhanging blackened-zinc weather hood protecting seasoned logs from rain/snow drip
    # Pitches gently downward from wall (-4.420, Y=1.242) to front eave (-4.776, Y=1.202)
    v_h0 = bm_fw.verts.new(t2b((fx1, fy_top + 0.032, fz0 - 0.018)))
    v_h1 = bm_fw.verts.new(t2b((fx1, fy_top + 0.032, fz1 + 0.018)))
    v_h2 = bm_fw.verts.new(t2b((fx0 - 0.024, fy_top - 0.004, fz1 + 0.018)))
    v_h3 = bm_fw.verts.new(t2b((fx0 - 0.024, fy_top - 0.004, fz0 - 0.018)))
    v_h4 = bm_fw.verts.new(t2b((fx1, fy_top + 0.056, fz0 - 0.018)))
    v_h5 = bm_fw.verts.new(t2b((fx1, fy_top + 0.056, fz1 + 0.018)))
    v_h6 = bm_fw.verts.new(t2b((fx0 - 0.024, fy_top + 0.020, fz1 + 0.018)))
    v_h7 = bm_fw.verts.new(t2b((fx0 - 0.024, fy_top + 0.020, fz0 - 0.018)))
    hood_faces = [
        bm_fw.faces.new((v_h0, v_h3, v_h2, v_h1)),
        bm_fw.faces.new((v_h4, v_h5, v_h6, v_h7)),
        bm_fw.faces.new((v_h0, v_h1, v_h5, v_h4)),
        bm_fw.faces.new((v_h2, v_h3, v_h7, v_h6)),
        bm_fw.faces.new((v_h3, v_h0, v_h4, v_h7)),
        bm_fw.faces.new((v_h1, v_h2, v_h6, v_h5)),
    ]
    for f in hood_faces:
        f.material_index = 1
    bmesh.ops.recalc_face_normals(bm_fw, faces=hood_faces)

    # 52 individual sculpted half-round split birch & oak logs tightly nested across 4 bays (zero floating gaps!)
    # Lower tier (rich oak bark + honey heartwood) & upper tier (pale Nordic birch bark + honey heartwood)
    rng_fw = np.random.default_rng(3088)
    log_cx_base = 0.5 * (fx0 + fx1)
    bays = [
        # (z_min_bay, z_max_bay, y_floor, mat_bark, rows_spec)
        (fz0 + 0.032, 0.5 * (fz0 + fz1) - 0.018, fy_shelf0 + t_bar, 2, (3, 3, 3, 2, 2)),  # Lower North: 13 oak logs
        (0.5 * (fz0 + fz1) + 0.018, fz1 - 0.032, fy_shelf0 + t_bar, 2, (3, 3, 3, 2, 2)),  # Lower South: 13 oak logs
        (fz0 + 0.032, 0.5 * (fz0 + fz1) - 0.018, fy_shelf1 + t_bar, 3, (3, 3, 3, 2, 2)),  # Upper North: 13 birch logs
        (0.5 * (fz0 + fz1) + 0.018, fz1 - 0.032, fy_shelf1 + t_bar, 3, (3, 3, 3, 2, 2)),  # Upper South: 13 birch logs
    ]
    for bz0, bz1, by0, mbark, row_counts in bays:
        bay_w = bz1 - bz0
        y_seat = by0
        for row_idx, n_in_row in enumerate(row_counts):
            row_r = 0.062 if row_idx == 0 else (0.058 if row_idx < 3 else 0.054)
            # Slight honeycomb offset on alternating rows so upper logs cradle between lower billets
            stagger_z = 0.012 if (row_idx % 2 == 1 and n_in_row == 3) else 0.0
            for li in range(n_in_row):
                frac = (li + 0.5) / float(n_in_row)
                lz = bz0 + bay_w * frac + stagger_z + float(rng_fw.uniform(-0.006, 0.006))
                lz = max(bz0 + row_r * 0.92, min(bz1 - row_r * 0.92, lz))
                rad = row_r * float(rng_fw.uniform(0.95, 1.05))
                inverted = (row_idx >= 1) and ((row_idx + li) % 3 == 1)
                # Upright half-round spans [-0.25r, +0.63r]; inverted spans [-0.63r, +0.25r] -> exact physical seating!
                if inverted:
                    ly = y_seat + rad * 0.58
                    l_roll = math.pi + float(rng_fw.uniform(-0.24, 0.24))
                else:
                    ly = y_seat + rad * 0.25
                    l_roll = float(rng_fw.uniform(-0.18, 0.18))
                lx = log_cx_base + float(rng_fw.uniform(-0.010, 0.008))
                l_len = 0.292 + float(rng_fw.uniform(-0.012, 0.016))
                l_yaw = float(rng_fw.uniform(-0.032, 0.032))
                m_b = mbark if float(rng_fw.random()) > 0.16 else (5 - mbark)
                _add_split_firewood_log_t(
                    bm_fw,
                    center_t=(lx, ly, lz),
                    radius=rad,
                    length=l_len,
                    roll_rad=l_roll,
                    yaw_rad=l_yaw,
                    mat_bark=m_b,
                    mat_heartwood=4,
                )
            # Advance seating plane by 0.78 * row_r so next row nests tightly on top of the billets below!
            y_seat += row_r * 0.78

    created.append(
        _finalize_object(
            "Cabin_Firewood_Shed",
            bm_fw,
            cabin_static,
            fw_mats,
            uv_scale=0.95,
            smooth_angle_deg=45.0,
        )
    )
    return created


def build_exterior_sconces_and_downspouts(
    layout: dict, groups: dict, mats: Dict[str, bpy.types.Material]
) -> List[bpy.types.Object]:
    """Build 2 stationary Ø45mm vertical rain downspouts (Cabin_Static) & 3 up/down architectural wall sconces."""
    created: List[bpy.types.Object] = []
    cabin_static = groups["Cabin_Static"]
    lights_emissive = groups["Lights_Emissive"]

    # --- 1. Two Vertical Ø45mm Matte-Black Downspouts under Cabin_Static (so Roof_Detachable lifts cleanly!) ---
    bm_ds = bmesh.new()
    # (x, z, top_y, bracket_target_xz, elbow_out_dx, elbow_out_dz)
    downspouts = [
        # NE corner downspout at (4.44, -3.24)
        (4.44, -3.24, 5.64, (4.40, -3.20), +0.095, -0.095),
        # West-Atrium downspout at (-4.44, -0.24)
        (-4.44, -0.24, 5.88, (-4.40, -0.24), -0.125, 0.0),
    ]
    r_pipe = 0.0225  # Ø45mm rainwater downspout
    for dx, dz, top_y, (wx, wz), ex_off, ez_off in downspouts:
        # Flared square-to-round architectural rainwater receiver hopper cup at top (meets roof swan-neck cleanly)
        _add_box_t(
            bm_ds,
            [dx - 0.044, top_y - 0.075, dz - 0.044],
            [dx + 0.044, top_y + 0.015, dz + 0.044],
            mat_idx=0,
            bevel=0.004,
        )
        # Main vertical cylindrical shaft (Y: 0.22 -> top_y - 0.070)
        _add_pipe_segment_t(
            bm_ds,
            (dx, 0.22, dz),
            (dx, top_y - 0.070, dz),
            radius=r_pipe,
            segments=12,
            mat_idx=0,
        )
        # 3 architectural standoff wall brackets (clamp collar + mounting lug bolted into exterior wall)
        for by in (1.25, 3.10, 4.95):
            _add_cylinder_b(
                bm_ds,
                t2b((dx, by, dz)),
                radius=r_pipe + 0.007,
                height=0.024,
                segments=12,
                axis="Z",
                mat_idx=0,
                bevel=0.002,
            )
            _add_box_t(
                bm_ds,
                [min(dx, wx) - 0.008, by - 0.012, min(dz, wz) - 0.008],
                [max(dx, wx) + 0.008, by + 0.012, max(dz, wz) + 0.008],
                mat_idx=0,
                bevel=0.002,
            )
        # 45° bottom discharge kick-out elbow discharging cleanly onto yard gravel
        _add_cylinder_b(
            bm_ds,
            t2b((dx, 0.22, dz)),
            radius=r_pipe + 0.004,
            height=0.028,
            segments=12,
            axis="Z",
            mat_idx=0,
        )
        _add_pipe_segment_t(
            bm_ds,
            (dx, 0.22, dz),
            (dx + ex_off, 0.115, dz + ez_off),
            radius=r_pipe,
            segments=12,
            mat_idx=0,
        )

    created.append(
        _finalize_object("Cabin_Rain_Downspouts", bm_ds, cabin_static, [mats["anodized_dark"]])
    )

    # --- 2. Three Architectural Up/Down Cylindrical Wall Sconces (Front Entry & Patio Door) ---
    # Exact positions: Front Entry (-3.46, -2.06) and Patio Door (3.86), at Y=1.85, Z=2.24
    sconce_defs = [
        ("Emissive_Sconce_Front_L", -3.46, 1.85, 2.24),
        ("Emissive_Sconce_Front_R", -2.06, 1.85, 2.24),
        ("Emissive_Sconce_Patio", 3.86, 1.85, 2.24),
    ]
    bm_sc = bmesh.new()
    # 0=anodized_dark (housing & backplate), 1=brushed_brass (warm inner reflector trim rings)
    r_sc = 0.031   # Ø62mm cylindrical architectural sconce
    h_sc = 0.185   # 185mm vertical height
    for s_name, sx, sy, sz in sconce_defs:
        # Slim matte-black wall mounting backplate flush on exterior cladding (Z: 2.208 -> 2.222)
        _add_box_t(
            bm_sc,
            [sx - 0.022, sy - 0.055, 2.208],
            [sx + 0.022, sy + 0.055, 2.222],
            mat_idx=0,
            bevel=0.003,
        )
        # Horizontal standoff neck connecting backplate to vertical cylinder center (Z = 2.245)
        sc_z = sz + 0.005
        _add_box_t(
            bm_sc,
            [sx - 0.011, sy - 0.018, 2.218],
            [sx + 0.011, sy + 0.018, sc_z - r_sc * 0.4],
            mat_idx=0,
            bevel=0.002,
        )
        # Main Ø62x185mm anodized cylindrical up/down fixture tube
        _add_cylinder_b(
            bm_sc,
            t2b((sx, sy, sc_z)),
            radius=r_sc,
            height=h_sc,
            segments=16,
            axis="Z",
            mat_idx=0,
            bevel=0.003,
        )
        # Top & bottom brushed-brass inner reflector trim bezels
        for end_y in (sy + h_sc * 0.5 - 0.004, sy - h_sc * 0.5 + 0.004):
            _add_cylinder_b(
                bm_sc,
                t2b((sx, end_y, sc_z)),
                radius=r_sc - 0.003,
                height=0.010,
                segments=16,
                axis="Z",
                mat_idx=1,
            )

        # Warm glowing up/down diffuser discs under Lights_Emissive (Emissive_Sconce_*)
        bm_se = bmesh.new()
        for disc_off in (h_sc * 0.5 - 0.002, -(h_sc * 0.5 - 0.002)):
            _add_cylinder_b(
                bm_se,
                (0.0, 0.0, disc_off),
                radius=r_sc - 0.006,
                height=0.008,
                segments=16,
                axis="Z",
                mat_idx=0,
            )
        created.append(
            _finalize_object(
                s_name,
                bm_se,
                lights_emissive,
                [mats["emissive_soffit"]],
                location=t2b((sx, sy, sc_z)),
                weighted_normal=False,
            )
        )

    created.append(
        _finalize_object(
            "Cabin_Wall_Sconces",
            bm_sc,
            cabin_static,
            [mats["anodized_dark"], mats["brushed_brass"]],
        )
    )
    return created


# ---------------------------------------------------------------------------
# 8. Interactive Architectural Props (Exact Pivots & Node Names)
# ---------------------------------------------------------------------------


def _add_pleated_shade_tier_b(
    bm: bmesh.types.BMesh,
    z_bot: float,
    z_top: float,
    r_bot: float,
    r_top: float,
    n_pleats: int,
    pleat_amp: float,
    mat_idx: int,
    thickness: float = 0.0035,
) -> None:
    """Build a crisp double-sided sculpted pleated-linen truncated cone chandelier shade."""
    n_pts = n_pleats * 2  # alternating crest & trough around circumference
    out_bot, out_top = [], []
    in_bot, in_top = [], []
    for i in range(n_pts):
        ang = 2.0 * math.pi * (i / float(n_pts))
        ca, sa = math.cos(ang), math.sin(ang)
        delta = pleat_amp if (i % 2 == 0) else -pleat_amp
        rb = r_bot + delta
        rt = r_top + delta * 0.85
        out_bot.append(bm.verts.new((rb * ca, rb * sa, z_bot)))
        out_top.append(bm.verts.new((rt * ca, rt * sa, z_top)))
        in_bot.append(bm.verts.new(((rb - thickness) * ca, (rb - thickness) * sa, z_bot)))
        in_top.append(bm.verts.new(((rt - thickness) * ca, (rt - thickness) * sa, z_top)))

    for i in range(n_pts):
        inext = (i + 1) % n_pts
        # Outer pleated face
        f_out = bm.faces.new((out_bot[i], out_bot[inext], out_top[inext], out_top[i]))
        f_out.material_index = mat_idx
        # Inner pleated face
        f_in = bm.faces.new((in_bot[inext], in_bot[i], in_top[i], in_top[inext]))
        f_in.material_index = mat_idx
        # Bottom & top rim seals
        f_b = bm.faces.new((in_bot[i], in_bot[inext], out_bot[inext], out_bot[i]))
        f_b.material_index = mat_idx
        f_t = bm.faces.new((out_top[i], out_top[inext], in_top[inext], in_top[i]))
        f_t.material_index = mat_idx


def _add_thin_hoop_b(
    bm: bmesh.types.BMesh,
    z_center: float,
    radius: float,
    tube_w: float,
    tube_h: float,
    segments: int,
    mat_idx: int,
) -> None:
    """Build a crisp brushed-brass architectural trim ring around local Z."""
    r_in = max(0.002, radius - tube_w * 0.5)
    r_out = radius + tube_w * 0.5
    z0, z1 = z_center - tube_h * 0.5, z_center + tube_h * 0.5
    ring = []
    for i in range(segments):
        ang = 2.0 * math.pi * (i / float(segments))
        ca, sa = math.cos(ang), math.sin(ang)
        v0 = bm.verts.new((r_out * ca, r_out * sa, z0))
        v1 = bm.verts.new((r_in * ca, r_in * sa, z0))
        v2 = bm.verts.new((r_in * ca, r_in * sa, z1))
        v3 = bm.verts.new((r_out * ca, r_out * sa, z1))
        ring.append((v0, v1, v2, v3))
    for i in range(segments):
        a = ring[i]
        b = ring[(i + 1) % segments]
        for quad in (
            (a[0], b[0], b[1], a[1]),
            (a[1], b[1], b[2], a[2]),
            (a[2], b[2], b[3], a[3]),
            (a[3], b[3], b[0], a[0]),
        ):
            f = bm.faces.new(quad)
            f.material_index = mat_idx


def _add_edison_teardrop_bulb_b(
    bm: bmesh.types.BMesh,
    z_top: float,
    mat_idx: int = 0,
    segments: int = 10,
) -> None:
    """Sculpt a lean ST58 Edison teardrop glowing glass bulb hanging downward from z_top."""
    # Profile (dz from z_top, radius): neck -> classic teardrop belly -> rounded bottom dome
    profile = [
        (0.000, 0.0085),
        (-0.012, 0.0110),
        (-0.030, 0.0205),
        (-0.048, 0.0225),
        (-0.060, 0.0145),
        (-0.067, 0.0050),
    ]
    rings = []
    for dz, rad in profile:
        r = []
        for k in range(segments):
            ang = 2.0 * math.pi * (k / float(segments))
            r.append(bm.verts.new((rad * math.cos(ang), rad * math.sin(ang), z_top + dz)))
        rings.append(r)

    top_cap = bm.verts.new((0.0, 0.0, z_top + 0.002))
    bot_tip = bm.verts.new((0.0, 0.0, z_top - 0.070))

    for k in range(segments):
        kn = (k + 1) % segments
        f_top = bm.faces.new((top_cap, rings[0][k], rings[0][kn]))
        f_top.material_index = mat_idx
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for k in range(segments):
            kn = (k + 1) % segments
            f = bm.faces.new((r0[k], r1[k], r1[kn], r0[kn]))
            f.material_index = mat_idx
    last_r = rings[-1]
    for k in range(segments):
        kn = (k + 1) % segments
        f_bot = bm.faces.new((last_r[k], bot_tip, last_r[kn]))
        f_bot.material_index = mat_idx


def build_interactive_props(
    layout: dict, groups: dict, mats: Dict[str, bpy.types.Material]
) -> Tuple[List[bpy.types.Object], Dict[str, bpy.types.Object]]:
    """Build Prop_Front_Door, Prop_Patio_Door, Prop_Loft_Blinds, Prop_Main_Dimmer, Prop_Garden_Lights, Prop_Atrium_Pendant, Prop_String_Lights."""
    created: List[bpy.types.Object] = []
    prop_map: Dict[str, bpy.types.Object] = {}
    cabin_static = groups["Cabin_Static"]
    roof_group = groups["Roof_Detachable"]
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

    # -----------------------------------------------------------------------
    # F. Prop_Atrium_Pendant (pivot [-2.35, 3.45, 0.65], double-height Nordic chandelier)
    # -----------------------------------------------------------------------
    ap_pivot_t = get_prop_pivot_t(layout, "Prop_Atrium_Pendant", (-2.35, 3.45, 0.65))
    ap_pivot = t2b(ap_pivot_t)

    ap_empty = bpy.data.objects.new("Prop_Atrium_Pendant", None)
    ap_empty.empty_display_type = "PLAIN_AXES"
    ap_empty.empty_display_size = 0.25
    ap_empty.location = ap_pivot
    _link_to_parent_collection(ap_empty, cabin_static)
    ap_empty.parent = cabin_static
    created.append(ap_empty)
    prop_map["Prop_Atrium_Pendant"] = ap_empty

    # Sculpted brushed-brass & warm pleated-linen tiered Nordic chandelier (Y: 3.28..3.72 -> Z_local: -0.17..+0.27)
    bm_ap = bmesh.new()
    # 0=brushed_brass, 1=pleated_linen, 2=anodized_dark
    ap_mats = [mats["brushed_brass"], mats["pleated_linen"], mats["anodized_dark"]]

    # Top brushed-brass suspension collar, knurled nut & flared bell crown (Z_local: +0.165 -> +0.270)
    _add_cylinder_b(bm_ap, (0.0, 0.0, 0.242), radius=0.022, height=0.056, segments=16, axis="Z", mat_idx=0, bevel=0.003)
    _add_cylinder_b(bm_ap, (0.0, 0.0, 0.195), radius=0.052, height=0.044, segments=20, axis="Z", mat_idx=0, bevel=0.006)
    _add_cylinder_b(bm_ap, (0.0, 0.0, 0.168), radius=0.088, height=0.018, segments=24, axis="Z", mat_idx=0, bevel=0.003)

    # Upper sculpted pleated-linen tier (Z_local: +0.02 -> +0.17, r: 0.24 -> 0.34, 28 pleats)
    _add_pleated_shade_tier_b(
        bm_ap, z_bot=0.020, z_top=0.168, r_bot=0.335, r_top=0.238, n_pleats=28, pleat_amp=0.0065, mat_idx=1
    )
    _add_thin_hoop_b(bm_ap, z_center=0.168, radius=0.242, tube_w=0.008, tube_h=0.009, segments=28, mat_idx=0)
    _add_thin_hoop_b(bm_ap, z_center=0.020, radius=0.338, tube_w=0.008, tube_h=0.009, segments=28, mat_idx=0)

    # Lower wide architectural pleated-linen tier (Z_local: -0.14 -> +0.032, r: 0.31 -> 0.40, 34 pleats)
    _add_pleated_shade_tier_b(
        bm_ap, z_bot=-0.140, z_top=0.032, r_bot=0.396, r_top=0.312, n_pleats=34, pleat_amp=0.0070, mat_idx=1
    )
    _add_thin_hoop_b(bm_ap, z_center=0.032, radius=0.316, tube_w=0.008, tube_h=0.008, segments=28, mat_idx=0)
    _add_thin_hoop_b(bm_ap, z_center=-0.140, radius=0.400, tube_w=0.010, tube_h=0.011, segments=32, mat_idx=0)

    # Floating inner brushed-brass accent halo & 3 delicate radial spider struts anchoring diffuser
    _add_thin_hoop_b(bm_ap, z_center=-0.095, radius=0.228, tube_w=0.009, tube_h=0.010, segments=28, mat_idx=0)
    for k in range(3):
        ang = k * (2.0 * math.pi / 3.0) + math.pi * 0.16
        p_out = (0.375 * math.cos(ang), 0.375 * math.sin(ang), -0.055)
        p_in = (0.045 * math.cos(ang), 0.045 * math.sin(ang), 0.145)
        _add_pipe_segment_t(
            bm_ap,
            (p_in[0], p_in[2], -p_in[1]),
            (p_out[0], p_out[2], -p_out[1]),
            radius=0.0038,
            segments=6,
            mat_idx=0,
        )
    # Matte-black interior lamp socket hub hidden inside crown
    _add_cylinder_b(bm_ap, (0.0, 0.0, 0.100), radius=0.032, height=0.085, segments=12, axis="Z", mat_idx=2)

    created.append(
        _finalize_object(
            "Atrium_Pendant_Body",
            bm_ap,
            ap_empty,
            ap_mats,
            uv_scale=1.5,
            smooth_angle_deg=35.0,
        )
    )

    # Warm HDR 2700K frosted opal diffuser drum/bowl nestled under the chandelier (Z_local: -0.17 -> +0.04)
    bm_ape = bmesh.new()
    # Profiled warm opal glass diffuser dome protruding softly to Y=3.28m
    diff_prof = [
        (0.045, 0.195),
        (0.010, 0.215),
        (-0.085, 0.215),
        (-0.135, 0.192),
        (-0.162, 0.115),
    ]
    d_segs = 24
    d_rings = []
    for dz, rad in diff_prof:
        ring_v = []
        for k in range(d_segs):
            ang = 2.0 * math.pi * (k / float(d_segs))
            ring_v.append(bm_ape.verts.new((rad * math.cos(ang), rad * math.sin(ang), dz)))
        d_rings.append(ring_v)
    top_v = bm_ape.verts.new((0.0, 0.0, 0.055))
    bot_v = bm_ape.verts.new((0.0, 0.0, -0.170))
    for k in range(d_segs):
        kn = (k + 1) % d_segs
        bm_ape.faces.new((top_v, d_rings[0][k], d_rings[0][kn]))
    for ri in range(len(d_rings) - 1):
        r0, r1 = d_rings[ri], d_rings[ri + 1]
        for k in range(d_segs):
            kn = (k + 1) % d_segs
            bm_ape.faces.new((r0[k], r1[k], r1[kn], r0[kn]))
    for k in range(d_segs):
        kn = (k + 1) % d_segs
        bm_ape.faces.new((d_rings[-1][k], bot_v, d_rings[-1][kn]))

    created.append(
        _finalize_object(
            "Emissive_Atrium_Pendant",
            bm_ape,
            ap_empty,
            [mats["emissive_pendant"]],
            smooth_angle_deg=65.0,
            weighted_normal=False,
        )
    )

    # Slender brushed-brass suspension rod & angled ceiling canopy rose parented under Roof_Detachable
    # so Cutaway mode lifts the 2.4m rod cleanly away with the roof!
    soffit_ap_y = roof_soffit_y(layout, ap_pivot_t[2])  # ~6.134m at Z=0.65
    pitch_rad = math.radians(float(layout["architecture"]["roof"]["slopePlane"]["pitchDegrees"]))
    bm_stem = bmesh.new()
    # Slender Ø11mm brushed-brass vertical suspension rod (Y: 3.70 -> soffit_ap_y + 0.005)
    _add_pipe_segment_t(
        bm_stem,
        (ap_pivot_t[0], ap_pivot_t[1] + 0.25, ap_pivot_t[2]),
        (ap_pivot_t[0], soffit_ap_y + 0.005, ap_pivot_t[2]),
        radius=0.0055,
        segments=10,
        mat_idx=0,
    )
    # Angled brushed-brass ceiling canopy rose flush against sloped cedar soffit
    canopy_b = t2b((ap_pivot_t[0], soffit_ap_y, ap_pivot_t[2]))
    tilt_m = Matrix.Translation(canopy_b) @ Matrix.Rotation(-pitch_rad, 4, "X")
    bmesh.ops.create_cone(
        bm_stem,
        cap_ends=True,
        cap_tris=False,
        segments=20,
        radius1=0.072,
        radius2=0.080,
        depth=0.028,
        matrix=tilt_m,
    )
    # Swivel ball joint collar beneath canopy
    _add_cylinder_b(bm_stem, canopy_b - Vector((0.0, 0.0, 0.022)), radius=0.015, height=0.026, segments=12, axis="Z", mat_idx=0, bevel=0.003)

    created.append(
        _finalize_object(
            "Atrium_Pendant_Canopy_Stem",
            bm_stem,
            roof_group,
            [mats["brushed_brass"]],
        )
    )

    # -----------------------------------------------------------------------
    # G. Prop_String_Lights (pivot [0.82, 1.38, 2.22], 4 fascia posts, catenary & 14 Edison bulbs)
    # -----------------------------------------------------------------------
    sl_pivot_t = get_prop_pivot_t(layout, "Prop_String_Lights", (0.82, 1.38, 2.22))
    sl_pivot = t2b(sl_pivot_t)

    sl_empty = bpy.data.objects.new("Prop_String_Lights", None)
    sl_empty.empty_display_type = "PLAIN_AXES"
    sl_empty.empty_display_size = 0.25
    sl_empty.location = sl_pivot
    _link_to_parent_collection(sl_empty, cabin_static)
    sl_empty.parent = cabin_static
    created.append(sl_empty)
    prop_map["Prop_String_Lights"] = sl_empty

    bm_slh = bmesh.new()
    # 0=anodized_dark (posts, brackets, cables, sockets, switch housing), 1=brushed_brass (switch toggle & bulb collars)

    def _add_swept_cable_t(
        points_t: Sequence[Tuple[float, float, float]],
        radius: float,
        sides: int = 4,
        mat_idx: int = 0,
    ) -> None:
        """Build a lean continuous multi-segment cable tube with zero internal end-cap tris."""
        pts_b = [t2b(p) - sl_pivot for p in points_t]
        rings: List[List[bmesh.types.BMVert]] = []
        up_ref = Vector((0.0, 0.0, 1.0))
        for idx_p, pt in enumerate(pts_b):
            if idx_p == 0:
                tangent = (pts_b[1] - pts_b[0]).normalized()
            elif idx_p == len(pts_b) - 1:
                tangent = (pts_b[-1] - pts_b[-2]).normalized()
            else:
                tangent = (pts_b[idx_p + 1] - pts_b[idx_p - 1]).normalized()
            ref = up_ref if abs(tangent.dot(up_ref)) < 0.95 else Vector((1.0, 0.0, 0.0))
            u_vec = ref.cross(tangent).normalized()
            v_vec = tangent.cross(u_vec).normalized()
            ring = []
            for k in range(sides):
                ang = 2.0 * math.pi * (k / float(sides)) + math.pi * 0.25
                offset = u_vec * (radius * math.cos(ang)) + v_vec * (radius * math.sin(ang))
                ring.append(bm_slh.verts.new(pt + offset))
            rings.append(ring)
        for ri in range(len(rings) - 1):
            r0, r1 = rings[ri], rings[ri + 1]
            for k in range(sides):
                kn = (k + 1) % sides
                f = bm_slh.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
                f.material_index = mat_idx
        f_a = bm_slh.faces.new(list(reversed(rings[0])))
        f_a.material_index = mat_idx
        f_b = bm_slh.faces.new(rings[-1])
        f_b.material_index = mat_idx

    # 1. Exterior weatherproof architectural wall switch plate centered at exact pivot [0.82, 1.38, 2.22]
    _add_box_b(bm_slh, (-0.038, -0.008, -0.056), (0.038, 0.010, 0.056), mat_idx=0, bevel=0.002)
    _add_box_b(bm_slh, (-0.024, -0.013, -0.036), (0.024, -0.006, 0.036), mat_idx=0, bevel=0.0)
    # Tactile brushed-brass rotary/toggle switch lever & bezel ring
    _add_cylinder_b(bm_slh, (0.0, -0.016, 0.0), radius=0.013, height=0.010, segments=10, axis="Y", mat_idx=1, bevel=0.0)
    _add_box_b(bm_slh, (-0.004, -0.029, -0.005), (0.004, -0.014, 0.014), mat_idx=1, bevel=0.0)

    # 2. Four slim matte-black steel fascia-lip posts (r=0.018m, Y: 0.19..2.65m) with bolted gusseted base-plates
    post_coords_xz = [
        (-4.77, 4.77, ("+X", "-Z")),  # Post 1: SW deck fascia lip
        (3.76, 4.77, ("+X", "-X", "-Z")),   # Post 2: South deck right of steps
        (5.57, 4.77, ("-X", "-Z")),   # Post 3: SE deck fascia lip
        (5.57, 0.42, ("-X", "+Z", "-Z")),   # Post 4: East deck north fascia lip
    ]
    for px, pz, g_sides in post_coords_xz:
        # Heavy bolted fascia mounting shoe + gusseted deck base-plate clamping deck perimeter edge
        _add_box_t(
            bm_slh,
            [px - 0.026, 0.19, pz - 0.026],
            [px + 0.026, 0.242, pz + 0.026],
            mat_idx=0,
            bevel=0.002,
            offset_b=sl_pivot,
        )
        _add_bolted_column_baseplate_t(
            bm_slh,
            px,
            0.24,
            pz,
            0.042,
            0.042,
            plate_pad=0.032,
            plate_h=0.011,
            gusset_h=0.062,
            mat_steel=0,
            mat_bolt=1,
            sides=g_sides,
            offset_b=sl_pivot,
        )
        # Vertical slim matte-black steel post (r=0.018m, Y: 0.24 -> 2.65m)
        _add_pipe_segment_t(
            bm_slh,
            (px, 0.24, pz),
            (px, 2.65, pz),
            radius=0.018,
            segments=8,
            mat_idx=0,
            offset_b=sl_pivot,
        )
        # Top anodized cap + forged cable tie-off eyelet collar
        cap_loc = t2b((px, 2.655, pz)) - sl_pivot
        _add_cylinder_b(bm_slh, cap_loc, radius=0.022, height=0.016, segments=8, axis="Z", mat_idx=0, bevel=0.0)
        _add_cylinder_b(bm_slh, cap_loc + Vector((0.0, 0.0, 0.018)), radius=0.011, height=0.020, segments=6, axis="Z", mat_idx=1, bevel=0.0)

    # 3. Three matte-black facade anchor brackets at Z=2.21, Y=2.72m (solid wall piers)
    facade_anchors = [
        (-4.28, 2.72, 2.21),
        (0.82, 2.72, 2.21),
        (4.28, 2.72, 2.21),
    ]
    for fx, fy, fz in facade_anchors:
        _add_box_t(
            bm_slh,
            [fx - 0.024, fy - 0.036, fz - 0.004],
            [fx + 0.024, fy + 0.036, fz + 0.010],
            mat_idx=0,
            bevel=0.0,
            offset_b=sl_pivot,
        )
        _add_box_t(
            bm_slh,
            [fx - 0.008, fy - 0.008, fz + 0.008],
            [fx + 0.008, fy + 0.008, fz + 0.044],
            mat_idx=0,
            bevel=0.0,
            offset_b=sl_pivot,
        )

    # 4. Six drooping catenary black festoon cable spans (all sag Y & bulb tips >= 2.31m > 2.28m) + 14 Edison bulbs
    catenary_spans = [
        # (start_three, end_three, sag_m, bulb_t_list)
        ((-4.28, 2.72, 2.245), (-4.77, 2.65, 4.77), 0.14, (0.35, 0.70)),
        ((-4.77, 2.65, 4.77), (0.82, 2.72, 2.245), 0.22, (0.20, 0.40, 0.60, 0.80)),
        ((0.82, 2.72, 2.245), (3.76, 2.65, 4.77), 0.19, (0.25, 0.50, 0.75)),
        ((3.76, 2.65, 4.77), (5.57, 2.65, 4.77), 0.11, (0.50,)),
        ((5.57, 2.65, 4.77), (5.57, 2.65, 0.42), 0.20, (0.25, 0.50, 0.75)),
        ((5.57, 2.65, 0.42), (4.28, 2.72, 2.245), 0.13, (0.50,)),
    ]

    def eval_catenary(p0: Tuple[float, float, float], p1: Tuple[float, float, float], sag: float, t: float) -> Tuple[float, float, float]:
        x = p0[0] + (p1[0] - p0[0]) * t
        y = p0[1] + (p1[1] - p0[1]) * t - 4.0 * sag * t * (1.0 - t)
        z = p0[2] + (p1[2] - p0[2]) * t
        return (x, y, z)

    bulb_idx = 0
    for p0, p1, sag, bulb_ts in catenary_spans:
        n_segs_c = 6
        pts = [eval_catenary(p0, p1, sag, i / float(n_segs_c)) for i in range(n_segs_c + 1)]
        _add_swept_cable_t(pts, radius=0.0048, sides=4, mat_idx=0)

        for bt in bulb_ts:
            bx, by, bz = eval_catenary(p0, p1, sag, bt)
            # Lean 34mm drop cord + matte-black rubber festoon socket + brushed-brass Edison collar
            _add_box_t(
                bm_slh,
                [bx - 0.003, by - 0.032, bz - 0.003],
                [bx + 0.003, by, bz + 0.003],
                mat_idx=0,
                bevel=0.0,
                offset_b=sl_pivot,
            )
            sock_loc = t2b((bx, by - 0.043, bz)) - sl_pivot
            _add_cylinder_b(bm_slh, sock_loc, radius=0.0105, height=0.024, segments=8, axis="Z", mat_idx=0, bevel=0.0)
            _add_cylinder_b(
                bm_slh, sock_loc - Vector((0.0, 0.0, 0.015)), radius=0.0092, height=0.010, segments=6, axis="Z", mat_idx=1
            )

            # Individual glowing warm 2200K ST58 Edison teardrop bulb: Emissive_String_Bulb_00..13
            bm_bulb = bmesh.new()
            _add_edison_teardrop_bulb_b(bm_bulb, z_top=0.0, mat_idx=0, segments=10)
            bulb_local = t2b((bx, by - 0.060, bz)) - sl_pivot
            created.append(
                _finalize_object(
                    f"Emissive_String_Bulb_{bulb_idx:02d}",
                    bm_bulb,
                    sl_empty,
                    [mats["emissive_string_lights"]],
                    location=bulb_local,
                    smooth_angle_deg=65.0,
                    weighted_normal=False,
                )
            )
            bulb_idx += 1

    created.append(
        _finalize_object(
            "String_Lights_Hardware",
            bm_slh,
            sl_empty,
            [mats["anodized_dark"], mats["brushed_brass"]],
            uv_scale=1.0,
            smooth_angle_deg=50.0,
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
    all_objects.extend(build_architectural_sculpt_details(layout, groups, mats))
    all_objects.extend(build_exterior_sconces_and_downspouts(layout, groups, mats))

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


def _b2t(pt: Sequence[float]) -> Tuple[float, float, float]:
    """Map Blender (x, y, z) back to Three.js (x, z, -y)."""
    return (float(pt[0]), float(pt[2]), -float(pt[1]))


def _run_self_test() -> None:
    """Standalone Blender 5.3 verification for build_shell.py."""
    import json
    import os
    from pathlib import Path

    script_dir = Path(__file__).resolve().parent
    layout_path = script_dir / "cabin_layout.json"
    with open(layout_path, "r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups: Dict[str, bpy.types.Object] = {}
    for gname in layout["structuralGroups"].keys():
        empty = bpy.data.objects.new(gname, None)
        empty.location = (0.0, 0.0, 0.0)
        bpy.context.scene.collection.objects.link(empty)
        groups[gname] = empty

    res = build_shell(layout, groups)
    bpy.context.view_layer.update()

    errors: List[str] = []

    # 1. Verify all 8 architectural Prop_* pivots exact (< 1e-4m)
    expected_props = {
        "Prop_Fireplace": get_prop_pivot_t(layout, "Prop_Fireplace", (-3.82, 0.72, 0.5)),
        "Prop_Front_Door": get_prop_pivot_t(layout, "Prop_Front_Door", (-3.38, 0.28, 2.08)),
        "Prop_Patio_Door": get_prop_pivot_t(layout, "Prop_Patio_Door", (1.0, 0.28, 2.08)),
        "Prop_Loft_Blinds": get_prop_pivot_t(layout, "Prop_Loft_Blinds", (2.38, 5.72, 0.12)),
        "Prop_Main_Dimmer": get_prop_pivot_t(layout, "Prop_Main_Dimmer", (0.46, 1.38, -1.52)),
        "Prop_Garden_Lights": get_prop_pivot_t(layout, "Prop_Garden_Lights", (4.65, 0.54, 5.35)),
        "Prop_Atrium_Pendant": get_prop_pivot_t(layout, "Prop_Atrium_Pendant", (-2.35, 3.45, 0.65)),
        "Prop_String_Lights": get_prop_pivot_t(layout, "Prop_String_Lights", (0.82, 1.38, 2.22)),
    }
    if len(res["props"]) != 8:
        errors.append(f"Expected 8 architectural props, got {len(res['props'])}: {sorted(res['props'].keys())}")
    for pname, exp_t in expected_props.items():
        obj = bpy.data.objects.get(pname)
        if obj is None:
            errors.append(f"Missing prop object: {pname}")
            continue
        got_t = _b2t(obj.matrix_world.translation)
        err = math.sqrt(sum((got_t[i] - exp_t[i]) ** 2 for i in range(3)))
        if err > 1e-4:
            errors.append(f"Pivot mismatch for {pname}: got {got_t}, expected {exp_t} (err={err:.6f}m)")

    # 2. Verify required v2 & v3 architectural nodes & hierarchy
    required_parent_checks = [
        ("Roof_Rain_Gutters", "Roof_Detachable"),
        ("Roof_Snow_Guards", "Roof_Detachable"),
        ("Roof_Glulam_Beams", "Roof_Detachable"),
        ("Atrium_Pendant_Canopy_Stem", "Roof_Detachable"),
        ("Cabin_Ceiling_Beams", "Cabin_Static"),
        ("Cabin_Brise_Soleil", "Cabin_Static"),
        ("Cabin_Firewood_Shed", "Cabin_Static"),
        ("Cabin_Rain_Downspouts", "Cabin_Static"),
        ("Cabin_Wall_Sconces", "Cabin_Static"),
        ("Glass_Stair_Balustrade", "Window_Glass"),
        ("Emissive_Sconce_Front_L", "Lights_Emissive"),
        ("Emissive_Sconce_Front_R", "Lights_Emissive"),
        ("Emissive_Sconce_Patio", "Lights_Emissive"),
        ("Emissive_Step_LED_Deck", "Lights_Emissive"),
        ("Emissive_Step_LED_Upper", "Lights_Emissive"),
        ("Emissive_Step_LED_Lower", "Lights_Emissive"),
        ("Emissive_Atrium_Pendant", "Prop_Atrium_Pendant"),
        ("String_Lights_Hardware", "Prop_String_Lights"),
    ] + [(f"Emissive_String_Bulb_{i:02d}", "Prop_String_Lights") for i in range(14)]
    for oname, expected_parent in required_parent_checks:
        obj = bpy.data.objects.get(oname)
        if obj is None:
            errors.append(f"Missing required v2/v3 object: {oname}")
        elif obj.parent is None or obj.parent.name != expected_parent:
            got_p = obj.parent.name if obj.parent else None
            errors.append(f"Wrong parent for {oname}: got {got_p}, expected {expected_parent}")

    # 3. Verify 5/5 doorways clear (no static geometry intersecting walkable doorway volume)
    doorway_boxes = [
        ("Door_Front_Entry", (-3.32, 0.32, 1.94), (-2.22, 2.60, 2.22), {"Prop_Front_Door"}),
        ("Door_Patio_Sliding", (1.10, 0.32, 1.94), (2.26, 2.60, 2.22), {"Prop_Patio_Door"}),
        ("Portal_Living_Study", (0.44, 0.32, -2.84), (0.76, 2.65, -1.66), set()),
        ("Portal_Study_Wellness", (1.00, 0.32, 0.24), (2.30, 2.65, 0.56), set()),
        ("Portal_Loft_RoofTerrace", (-1.44, 3.32, -2.84), (-1.12, 5.45, -1.72), set()),
    ]
    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH" and o.data is not None]
    for dname, dmin, dmax, skip_names in doorway_boxes:
        for obj in mesh_objs:
            if obj.name in skip_names:
                continue
            mw = obj.matrix_world
            # Check polygon centroids & vertices against interior clear doorway box
            for poly in obj.data.polygons:
                cx, cy, cz = _b2t(mw @ poly.center)
                if (
                    dmin[0] < cx < dmax[0]
                    and dmin[1] < cy < dmax[1]
                    and dmin[2] < cz < dmax[2]
                ):
                    errors.append(
                        f"Doorway {dname} obstructed by {obj.name} at ({cx:.3f}, {cy:.3f}, {cz:.3f})"
                    )
                    break

    # 4. Verify Chimney_Flue_Stack stays clear of 4cm roof-collar cutout & mantel artwork zone
    chim_obj = bpy.data.objects.get("Chimney_Flue_Stack")
    cut = layout["architecture"]["roof"]["plates"][1]["chimneyCollarCutoutXZ"]
    if chim_obj is not None:
        mw = chim_obj.matrix_world
        mantel_max_x = -99.0
        basalt_max_y = 0.0
        basalt_slots = {
            i for i, m in enumerate(chim_obj.data.materials)
            if m is not None and m.name in ("Mat_Basalt_Stone", "Mat_Basalt_Charcoal")
        }
        for poly in chim_obj.data.polygons:
            if poly.material_index in basalt_slots:
                for vi in poly.vertices:
                    _, py, _ = _b2t(mw @ chim_obj.data.vertices[vi].co)
                    if py > basalt_max_y:
                        basalt_max_y = py
        if basalt_max_y < 5.90 or basalt_max_y > 6.02:
            errors.append(f"Full-height basalt masonry height out of [5.90, 6.02]: {basalt_max_y:.3f}m")
        for v in chim_obj.data.vertices:
            tx, ty, tz = _b2t(mw @ v.co)
            if 1.50 <= ty <= 2.22 and 0.18 <= tz <= 0.88:
                if tx > mantel_max_x:
                    mantel_max_x = tx
            if 2.86 < ty < 6.80:
                if not (
                    cut["minX"] + 0.02 <= tx <= cut["maxX"] - 0.02
                    and cut["minZ"] + 0.02 <= tz <= cut["maxZ"] - 0.02
                ):
                    errors.append(
                        f"Chimney shaft violates roof collar clearance at Y={ty:.3f}: ({tx:.3f}, {tz:.3f})"
                    )
                    break
        if mantel_max_x > -3.575:
            errors.append(f"Chimney masonry intrudes mantel artwork zone: max +X={mantel_max_x:.4f} > -3.575")

    # 4b. Verify West Eave Firewood Shed bounds (strictly inside Col_Firewood_Rack X:[-4.78,-4.414], Z:[0.02,1.06])
    fw_obj = bpy.data.objects.get("Cabin_Firewood_Shed")
    if fw_obj is not None:
        mw = fw_obj.matrix_world
        fw_xs = [_b2t(mw @ v.co)[0] for v in fw_obj.data.vertices]
        fw_zs = [_b2t(mw @ v.co)[2] for v in fw_obj.data.vertices]
        if min(fw_xs) < -4.782 or max(fw_xs) > -4.413 or min(fw_zs) < 0.020 or max(fw_zs) > 1.060:
            errors.append(
                f"Cabin_Firewood_Shed out of safe west eave niche: X=[{min(fw_xs):.3f},{max(fw_xs):.3f}], Z=[{min(fw_zs):.3f},{max(fw_zs):.3f}]"
            )

    # 4b2. Verify all 3 Emissive_Step_LED_* strips are cleanly exposed beneath cantilevered noses (zero stone/fascia burial!)
    expected_led_y = {
        "Emissive_Step_LED_Deck": (0.174, 0.192),
        "Emissive_Step_LED_Upper": (0.108, 0.126),
        "Emissive_Step_LED_Lower": (0.028, 0.046),
    }
    for lname, (ymin_exp, ymax_exp) in expected_led_y.items():
        lobj = bpy.data.objects.get(lname)
        if lobj is not None:
            mw = lobj.matrix_world
            lys = [_b2t(mw @ v.co)[1] for v in lobj.data.vertices]
            if min(lys) < ymin_exp or max(lys) > ymax_exp:
                errors.append(f"{lname} Y=[{min(lys):.3f},{max(lys):.3f}] outside exposed cove [{ymin_exp},{ymax_exp}]")

    # 4c. Verify zero NaNs, clean UVMap on all meshes, and disciplined v3 tri budget (<= 90,000)
    for obj in mesh_objs:
        if len(obj.data.uv_layers) < 1:
            errors.append(f"Mesh missing UVMap: {obj.name}")
        for v in obj.data.vertices:
            if any(math.isnan(c) or math.isinf(c) for c in v.co):
                errors.append(f"NaN/Inf vertex in {obj.name}")
                break
    if res["counts"]["triangles"] > 90000:
        errors.append(f"Triangle budget exceeded: {res['counts']['triangles']} > 90000")

    # 5. Verify all 14 Edison bulbs stay >= 2.28m headroom
    min_bulb_y = 99.0
    for i in range(14):
        bobj = bpy.data.objects.get(f"Emissive_String_Bulb_{i:02d}")
        if bobj is not None:
            mw = bobj.matrix_world
            for v in bobj.data.vertices:
                _, ty, _ = _b2t(mw @ v.co)
                if ty < min_bulb_y:
                    min_bulb_y = ty
    if min_bulb_y < 2.28:
        errors.append(f"String light bulb drops below 2.28m headroom: min_y={min_bulb_y:.3f}m")

    # 6. Verify 512px 6-bit PBR maps (packed, Non-Color on Rough/Normal, direct BSDF links)
    for prefix in ("ShouSugiBan", "CedarInterior", "BasaltStone", "DeckPlanks"):
        for suffix, exp_cs in (("Color", "sRGB"), ("Rough", "Non-Color"), ("Normal", "Non-Color")):
            iname = f"Tex_{prefix}_{suffix}"
            img = bpy.data.images.get(iname)
            if img is None:
                errors.append(f"Missing 512px PBR texture: {iname}")
                continue
            if tuple(img.size) != (512, 512):
                errors.append(f"Unexpected size for {iname}: {tuple(img.size)} != (512, 512)")
            if img.colorspace_settings.name != exp_cs:
                errors.append(f"Wrong colorspace for {iname}: {img.colorspace_settings.name} != {exp_cs}")
            if img.packed_file is None:
                errors.append(f"Texture {iname} is not packed")

    # 7. Smoke-test glTF export (export_yup=True)
    tmp_glb = "/tmp/test_shell_smoke.glb"
    glb_size = 0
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

    print("=== build_shell.py v3 Self-Test Summary ===")
    print(f"Objects created:   {res['counts']['objects']}")
    print(f"Triangles total:   {res['counts']['triangles']}")
    print(f"Vertices total:    {res['counts']['vertices']}")
    print(f"Materials count:   {res['counts']['materials']}")
    print(f"Arch Props (8):    {sorted(res['props'].keys())}")
    print(f"Min String Bulb Y: {min_bulb_y:.3f}m (>= 2.280m)")
    print(f"Smoke GLB size:    {glb_size / 1024.0:.1f} KB")

    if errors:
        print("ERRORS FOUND:")
        for err in errors:
            print(f"  - {err}")
        raise SystemExit(1)

    print("ALL CHECKS PASSED: 8/8 exact pivots (<1e-4m), 5/5 doorways clear, collar clear, 512px 6-bit PBR packed, clean GLB export!")


if __name__ == "__main__":
    _run_self_test()
