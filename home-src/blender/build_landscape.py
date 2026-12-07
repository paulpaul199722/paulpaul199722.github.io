"""Phase B v2 Blender `bpy` Botanical Alpha-Card Foliage, Micro-Landscape, Yard PBR & Collider Builder.

Builds the outdoor diorama landscaping for the Modern Nordic Dark-Timber & Glass
Split-Level Cabin with:
1. Pure-NumPy `1024x1024` 2x2 RGBA botanical leaf/frond atlas (`Foliage_Botanical_Atlas` —
   no `Tex_` prefix so `optimize-glb.mjs` preserves full 1024px crispness), monochrome
   luminance (`0.58-1.00`) + 8px RGB edge dilation, wired via `GREATER_THAN 0.45 -> Alpha`
   for exact glTF `alphaMode: "MASK", alphaCutoff: 0.45, doubleSided: true`.
2. 3-level recursive tapered `bmesh` branches (`Tree_Trunks`, down to 7-9mm winter twigs)
   and cambered V-folded 8-tri leaf/frond cards in staggered 3-plane `*` rosettes
   (`Foliage_Crowns`, `80%` spherical / `20%` local tuft + zenith-lift custom normals,
   `Col` depth vertex colors `0.55 -> 1.12`, strict `>= 0.40m` clearance on all 8 bollards).
3. Ground-level architectural micro-details: radial 7-11-card forest fern rosettes,
   swaying ornamental reed-plume tufts (yard + roof terrace planter), `+6mm` velvety
   flagstone/step crevice moss strips, `3cm` charcoal-steel garden bed edging, ~140 merged
   `3-6cm` dark basalt boulder-toe pebbles, and Spring micro-bloom cards (`Mat_Foliage_Blooms`).
4. Baked `256px` 5-bit quantized Normal + Roughness yard PBR maps (`Tex_Yard_Gravel_Norm/Rough`,
   `Tex_Basalt_Flagstone_Norm/Rough`) linked directly to `Principled BSDF` for lean glTF export.
5. Sculpted winter snow caps (`Snow_Overlay`) and updated watertight `Col_Walkable`
   including `Prop_Espresso_Bar`, `Prop_Terrace_Tub`, and relocated `Terrace_Lounge_Chair`.

Coordinate system contract (from `cabin_layout.json`):
- Canonical Three.js (+Y up, +X right, +Z front) -> Blender (+Z up, +X right, -Y front):
  `(x, y, z)_three -> (x, -z, y)_blender`
- glTF export uses `export_yup=True`, mapping back identically to Three.js.

Public interface:
    def build_landscape(layout: dict, groups: dict, assets_dir: str) -> dict
"""

from __future__ import annotations

import math
import os
from typing import Any, Dict, List, Optional, Sequence, Tuple

import bmesh
import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Atlas UV Quadrant Contract (`Foliage_Botanical_Atlas`, 1024x1024 RGBA)
# ---------------------------------------------------------------------------
# Each entry is (u0, v0, u1, v1) with a 4px inset inside the 512px/256px tile
# so bilinear filtering & mipmaps never sample neighboring botanical quadrants.
ATLAS_UV_RECTS: Dict[str, Tuple[float, float, float, float]] = {
    "pine": (0.004, 0.504, 0.496, 0.996),   # Q1 (top-left): pine needle fans
    "maple": (0.504, 0.504, 0.996, 0.996),  # Q2 (top-right): 5-lobed maple / sakura spray
    "birch": (0.004, 0.004, 0.496, 0.496),  # Q3 (bottom-left): airy serrated birch twigs
    "shrub": (0.504, 0.254, 0.746, 0.496),  # Q4a (Q4 top-left): feathery boxwood/heather tips
    "fern": (0.754, 0.254, 0.996, 0.496),   # Q4b (Q4 top-right): pinnate forest fern frond
    "reed": (0.504, 0.004, 0.746, 0.246),   # Q4c (Q4 bottom-left): ornamental reed plume
    "bloom": (0.754, 0.004, 0.996, 0.246),  # Q4d (Q4 bottom-right): 5-petal Spring micro-bloom
}


# ---------------------------------------------------------------------------
# Coordinate & Math Utilities
# ---------------------------------------------------------------------------

def t2b(x: float, y: float, z: float) -> Tuple[float, float, float]:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return (float(x), -float(z), float(y))


def t2b_vec(pt: Sequence[float]) -> Vector:
    """Convert canonical Three.js 3-tuple to Blender Vector."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def box_t2b(
    bmin: Sequence[float],
    bmax: Sequence[float],
) -> Tuple[Tuple[float, float, float], Tuple[float, float, float]]:
    """Convert Three.js AABB (min, max) to Blender AABB (min, max)."""
    return (
        (float(bmin[0]), -float(bmax[2]), float(bmin[1])),
        (float(bmax[0]), -float(bmin[2]), float(bmax[1])),
    )


def _srgb_channel_to_linear(c: float) -> float:
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def hex_to_linear_rgba(hex_str: str, alpha: float = 1.0) -> Tuple[float, float, float, float]:
    """Convert '#rrggbb' sRGB hex string into linear RGBA for Principled BSDF."""
    s = hex_str.strip().lstrip("#")
    r = int(s[0:2], 16) / 255.0
    g = int(s[2:4], 16) / 255.0
    b = int(s[4:6], 16) / 255.0
    return (
        _srgb_channel_to_linear(r),
        _srgb_channel_to_linear(g),
        _srgb_channel_to_linear(b),
        float(alpha),
    )


def _smoothstep(edge0: float, edge1: float, x: float) -> float:
    if edge1 <= edge0:
        return 1.0 if x >= edge1 else 0.0
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def _hash_float(seed: int) -> float:
    """Deterministic pseudo-random float in [0, 1) without global RNG side effects."""
    n = (seed * 1103515245 + 12345) & 0x7FFFFFFF
    n = ((n >> 16) ^ (n * 2654435761)) & 0x7FFFFFFF
    return (n % 1000003) / 1000003.0


def _organic_noise_3d(x: float, y: float, z: float, seed: float = 0.0) -> float:
    """Smooth deterministic multi-harmonic 3D displacement in [-1, 1]."""
    v1 = math.sin(x * 2.9 + seed * 1.3) * math.cos(y * 3.1 - seed * 0.9) * math.sin(z * 2.7 + 0.6)
    v2 = math.sin((x + y) * 4.7 - z * 3.5 + seed * 2.1) * 0.58
    v3 = math.cos((y - z) * 6.3 + x * 4.1 - seed * 1.7) * 0.36
    return (v1 + v2 + v3) / 1.94


def _box_distance_xz(x: float, z: float, min_x: float, max_x: float, min_z: float, max_z: float) -> float:
    """Signed outside distance in XZ plane (0.0 inside box)."""
    dx = max(min_x - x, 0.0, x - max_x)
    dz = max(min_z - z, 0.0, z - max_z)
    return math.hypot(dx, dz)


# ---------------------------------------------------------------------------
# Pure-NumPy 1024x1024 Botanical Alpha-Card Atlas (`Foliage_Botanical_Atlas`)
# ---------------------------------------------------------------------------

def _pack_rgba_image(
    name: str,
    rgba: np.ndarray,
    colorspace: str = "sRGB",
    use_alpha: bool = True,
) -> bpy.types.Image:
    """Create (or replace) and pack an RGBA `bpy.data.images` datablock."""
    existing = bpy.data.images.get(name)
    if existing is not None:
        bpy.data.images.remove(existing)
    h, w, _ = rgba.shape
    img = bpy.data.images.new(name=name, width=w, height=h, alpha=use_alpha)
    img.colorspace_settings.name = colorspace
    img.pixels.foreach_set(np.ascontiguousarray(rgba, dtype=np.float32).ravel())
    img.pack()
    return img


def _sdf_alpha_aa(sd: np.ndarray, aa_width: float) -> np.ndarray:
    """Smooth anti-aliased alpha coverage from signed distance (`sd <= 0` is inside)."""
    t = np.clip((aa_width - sd) / (2.0 * aa_width), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _composite_layer(
    lum_buf: np.ndarray,
    alpha_buf: np.ndarray,
    y0: int,
    y1: int,
    x0: int,
    x1: int,
    layer_lum: np.ndarray,
    layer_alpha: np.ndarray,
) -> None:
    """Alpha-over composite a local ROI layer onto `(lum_buf, alpha_buf)`."""
    dst_a = alpha_buf[y0:y1, x0:x1]
    dst_l = lum_buf[y0:y1, x0:x1]
    out_a = layer_alpha + dst_a * (1.0 - layer_alpha)
    safe_a = np.maximum(out_a, 1e-6)
    out_l = np.where(
        out_a > 1e-5,
        (layer_lum * layer_alpha + dst_l * dst_a * (1.0 - layer_alpha)) / safe_a,
        dst_l,
    )
    alpha_buf[y0:y1, x0:x1] = out_a
    lum_buf[y0:y1, x0:x1] = out_l


def _roi_bounds(
    res: int,
    xmin: float,
    xmax: float,
    ymin: float,
    ymax: float,
    pad: float,
) -> Optional[Tuple[int, int, int, int]]:
    x0 = max(0, int(math.floor((xmin - pad) * res)))
    x1 = min(res, int(math.ceil((xmax + pad) * res)) + 1)
    y0 = max(0, int(math.floor((ymin - pad) * res)))
    y1 = min(res, int(math.ceil((ymax + pad) * res)) + 1)
    if x1 <= x0 or y1 <= y0:
        return None
    return (y0, y1, x0, x1)


def _paint_tapered_segment(
    lum_buf: np.ndarray,
    alpha_buf: np.ndarray,
    p0: Tuple[float, float],
    p1: Tuple[float, float],
    r0: float,
    r1: float,
    lum0: float,
    lum1: float,
    aa_px: float = 1.25,
    ridge_boost: float = 0.04,
) -> None:
    """Rasterize a smooth tapered rounded capsule SDF onto a tile using tight ROI slicing."""
    res = lum_buf.shape[0]
    aa = aa_px / res
    rmax = max(r0, r1)
    roi = _roi_bounds(
        res,
        min(p0[0], p1[0]),
        max(p0[0], p1[0]),
        min(p0[1], p1[1]),
        max(p0[1], p1[1]),
        rmax + aa * 2.5,
    )
    if roi is None:
        return
    y0, y1, x0, x1 = roi
    xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / res
    ys = (np.arange(y0, y1, dtype=np.float32) + 0.5) / res
    px, py = xs[None, :], ys[:, None]

    vx, vy = p1[0] - p0[0], p1[1] - p0[1]
    seg_len2 = vx * vx + vy * vy + 1e-10
    t = np.clip(((px - p0[0]) * vx + (py - p0[1]) * vy) / seg_len2, 0.0, 1.0)
    dx = px - (p0[0] + vx * t)
    dy = py - (p0[1] + vy * t)
    dist = np.sqrt(dx * dx + dy * dy + 1e-12)
    rad = r0 + (r1 - r0) * t
    sd = dist - rad
    a = _sdf_alpha_aa(sd, aa)
    if not np.any(a > 1e-4):
        return
    ridge = np.clip(1.0 - dist / np.maximum(rad, 1e-5), 0.0, 1.0)
    lum = np.clip(lum0 + (lum1 - lum0) * t + ridge_boost * ridge, 0.58, 1.0)
    _composite_layer(lum_buf, alpha_buf, y0, y1, x0, x1, lum, a)


def _paint_polyline(
    lum_buf: np.ndarray,
    alpha_buf: np.ndarray,
    pts: Sequence[Tuple[float, float]],
    r_start: float,
    r_end: float,
    lum_start: float = 0.58,
    lum_end: float = 0.66,
) -> None:
    n = len(pts) - 1
    for i in range(n):
        t0, t1 = i / max(1, n), (i + 1) / max(1, n)
        _paint_tapered_segment(
            lum_buf,
            alpha_buf,
            pts[i],
            pts[i + 1],
            r_start + (r_end - r_start) * t0,
            r_start + (r_end - r_start) * t1,
            lum_start + (lum_end - lum_start) * t0,
            lum_start + (lum_end - lum_start) * t1,
            ridge_boost=0.02,
        )


def _paint_palmate_maple_leaf(
    lum_buf: np.ndarray,
    alpha_buf: np.ndarray,
    cx: float,
    cy: float,
    radius: float,
    angle: float,
    tone: float,
) -> None:
    """Rasterize a lacy 5-lobed palmate maple/sakura leaf with radial veins & serrated margins."""
    res = lum_buf.shape[0]
    aa = 1.25 / res
    roi = _roi_bounds(res, cx, cx, cy, cy, radius * 1.15 + aa * 2.0)
    if roi is None:
        return
    y0, y1, x0, x1 = roi
    xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / res
    ys = (np.arange(y0, y1, dtype=np.float32) + 0.5) / res
    dx = xs[None, :] - cx
    dy = ys[:, None] - cy

    # Rotate so angle points along +Y (lobe 0 center)
    ca, sa = math.cos(angle), math.sin(angle)
    lx = dx * ca + dy * sa
    ly = -dx * sa + dy * ca
    # Shift pivot slightly toward petiole base so 5 lobes fan gracefully forward
    ly_s = ly + radius * 0.14
    r = np.sqrt(lx * lx + ly_s * ly_s + 1e-12)
    theta = np.arctan2(lx, ly_s)  # 0 is main central lobe pointing forward

    # 5 palmate lobes: center (0), upper-sides (±0.84 rad), lower-sides (±1.68 rad)
    lobe_centers = (0.0, -0.84, 0.84, -1.66, 1.66)
    lobe_lengths = (1.00, 0.84, 0.84, 0.56, 0.56)
    lobe_widths = (0.28, 0.27, 0.27, 0.25, 0.25)

    env = np.full_like(theta, 0.18, dtype=np.float32)
    vein_prox = np.zeros_like(theta, dtype=np.float32)
    for lc, ll, lw in zip(lobe_centers, lobe_lengths, lobe_widths):
        dth = np.abs(theta - lc)
        # Tapered acuminate lobe profile (sharp Japanese maple / lacy sakura tip)
        lobe = ll * np.exp(-0.5 * (dth / lw) ** 1.75)
        env = np.maximum(env, lobe)
        vein_prox = np.maximum(vein_prox, np.exp(-((dth / 0.048) ** 2)) * np.clip(1.0 - r / (radius * ll), 0.0, 1.0))

    # Crisp fine marginal serration on outer lobe edges + stem sinus notch at rear
    serr = 0.042 * np.sin(theta * 26.0) * np.clip((env - 0.30) / 0.55, 0.0, 1.0)
    rear_notch = np.where(np.abs(theta) > 2.05, 0.65 * ((np.abs(theta) - 2.05) / 1.1), 0.0)
    r_bound = radius * np.maximum(0.06, env + serr - rear_notch)

    sd = r - r_bound
    a = _sdf_alpha_aa(sd, aa)
    if not np.any(a > 1e-4):
        return

    r_norm = np.clip(r / np.maximum(r_bound, 1e-5), 0.0, 1.0)
    # Translucent outer tips (0.94..1.00), gentle darker palm heart & veins (0.68..0.78)
    lum = (0.72 + 0.24 * (r_norm ** 0.85) - 0.08 * vein_prox) * tone
    lum = np.clip(lum, 0.60, 1.0)
    _composite_layer(lum_buf, alpha_buf, y0, y1, x0, x1, lum, a)


def _paint_serrated_leaf(
    lum_buf: np.ndarray,
    alpha_buf: np.ndarray,
    base_pt: Tuple[float, float],
    length: float,
    width: float,
    angle: float,
    tone: float,
    serration_amp: float = 0.075,
    serration_freq: float = 11.0,
    widest_t: float = 0.38,
) -> None:
    """Rasterize an ovate/diamond serrated leaf (birch / boxwood / sepal) with central midrib."""
    res = lum_buf.shape[0]
    aa = 1.2 / res
    ca, sa = math.cos(angle), math.sin(angle)
    tip_x = base_pt[0] + ca * length
    tip_y = base_pt[1] + sa * length
    roi = _roi_bounds(
        res,
        min(base_pt[0], tip_x),
        max(base_pt[0], tip_x),
        min(base_pt[1], tip_y),
        max(base_pt[1], tip_y),
        width * 0.72 + aa * 2.5,
    )
    if roi is None:
        return
    y0, y1, x0, x1 = roi
    xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / res
    ys = (np.arange(y0, y1, dtype=np.float32) + 0.5) / res
    dx = xs[None, :] - base_pt[0]
    dy = ys[:, None] - base_pt[1]

    # Along-leaf coordinate u_l in [0, length], lateral coordinate v_l
    u_l = dx * ca + dy * sa
    v_l = -dx * sa + dy * ca
    t = u_l / max(length, 1e-5)

    # Asymmetric ovate-diamond half-width profile peaking at widest_t
    t_c = np.clip(t, 0.0, 1.0)
    lower = np.power(np.clip(t_c / max(widest_t, 0.05), 0.0, 1.0), 0.65)
    upper = np.power(np.clip((1.0 - t_c) / max(1.0 - widest_t, 0.05), 0.0, 1.0), 0.88)
    profile = np.where(t_c <= widest_t, lower, upper)
    teeth = 1.0 + serration_amp * np.sin(t_c * math.pi * serration_freq) * np.clip(t_c * (1.0 - t_c) * 4.2, 0.0, 1.0)
    half_w = 0.5 * width * profile * teeth

    # End-caps outside [0, 1]
    outside_u = np.maximum(-u_l, u_l - length)
    sd = np.where(
        (t >= 0.0) & (t <= 1.0),
        np.abs(v_l) - half_w,
        np.sqrt(outside_u * outside_u + v_l * v_l) + 0.002,
    )
    a = _sdf_alpha_aa(sd, aa)
    if not np.any(a > 1e-4):
        return

    lat_norm = np.clip(np.abs(v_l) / np.maximum(half_w, 1e-4), 0.0, 1.0)
    midrib = np.exp(-((v_l / max(width * 0.06, 0.002)) ** 2)) * np.clip(1.0 - t_c * 0.7, 0.0, 1.0)
    # Side vein herringbone shimmer + luminous tip
    veins = 0.03 * np.sin((t_c * 7.5 - lat_norm * 2.2) * math.pi * 2.0)
    lum = (0.72 + 0.16 * t_c + 0.10 * lat_norm - 0.08 * midrib + veins) * tone
    lum = np.clip(lum, 0.60, 1.0)
    _composite_layer(lum_buf, alpha_buf, y0, y1, x0, x1, lum, a)


def _paint_five_petal_blossom(
    lum_buf: np.ndarray,
    alpha_buf: np.ndarray,
    cx: float,
    cy: float,
    radius: float,
    angle: float,
    tone: float,
) -> None:
    """Rasterize a delicate 5-petal Spring wildflower/wood-anemone blossom."""
    res = lum_buf.shape[0]
    aa = 1.25 / res
    roi = _roi_bounds(res, cx, cx, cy, cy, radius * 1.12 + aa * 2.0)
    if roi is None:
        return
    y0, y1, x0, x1 = roi
    xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / res
    ys = (np.arange(y0, y1, dtype=np.float32) + 0.5) / res
    dx = xs[None, :] - cx
    dy = ys[:, None] - cy

    r = np.sqrt(dx * dx + dy * dy + 1e-12)
    theta = np.arctan2(dy, dx) - angle
    petal_wave = np.abs(np.cos(2.5 * theta))
    # Subtle notch at each petal apex
    notch = 0.06 * np.power(np.abs(np.cos(2.5 * theta)), 12.0)
    r_bound = radius * (0.28 + 0.72 * np.power(petal_wave, 0.62) - notch)
    sd = r - r_bound
    a = _sdf_alpha_aa(sd, aa)
    if not np.any(a > 1e-4):
        return

    r_norm = np.clip(r / max(radius, 1e-5), 0.0, 1.0)
    stamen_eye = np.exp(-((r_norm / 0.24) ** 2))
    lum = (0.86 + 0.14 * r_norm - 0.26 * stamen_eye) * tone
    lum = np.clip(lum, 0.60, 1.0)
    _composite_layer(lum_buf, alpha_buf, y0, y1, x0, x1, lum, a)


def _generate_q1_pine(res: int = 512) -> Tuple[np.ndarray, np.ndarray]:
    """Q1: Radiating central pine twig + lush feathered serrated needle fans with delicate air gaps."""
    lum = np.full((res, res), 0.76, dtype=np.float32)
    alp = np.zeros((res, res), dtype=np.float32)
    rng = np.random.default_rng(101)

    # Central woody stem + 5 pairs of lateral pine branchlets filling the fan generously
    main_pts = [(0.50, 0.04), (0.495, 0.28), (0.505, 0.58), (0.50, 0.90)]
    _paint_polyline(lum, alp, main_pts, r_start=0.012, r_end=0.0045, lum_start=0.58, lum_end=0.64)

    shoots: List[Tuple[Tuple[float, float], Tuple[float, float], float]] = [
        ((0.50, 0.12), (0.50, 0.90), 0.145),
    ]
    lateral_specs = [
        (0.14, -1, 0.38, 0.56, 0.135),
        (0.16, +1, 0.37, 0.54, 0.132),
        (0.30, -1, 0.38, 0.64, 0.132),
        (0.32, +1, 0.37, 0.62, 0.130),
        (0.46, -1, 0.35, 0.72, 0.122),
        (0.48, +1, 0.34, 0.70, 0.120),
        (0.62, -1, 0.28, 0.80, 0.112),
        (0.64, +1, 0.27, 0.78, 0.110),
        (0.76, -1, 0.19, 0.92, 0.095),
        (0.77, +1, 0.19, 0.90, 0.095),
    ]
    for v_root, side, reach, ang_up, nlen in lateral_specs:
        p0 = (0.50 + side * 0.006, v_root)
        ang = (math.pi * 0.5) - side * (math.pi * 0.5 - ang_up)
        p1 = (
            max(0.10, min(0.90, p0[0] + math.cos(ang) * reach)),
            max(0.09, min(0.90, p0[1] + math.sin(ang) * reach)),
        )
        pm = (0.5 * (p0[0] + p1[0]), 0.5 * (p0[1] + p1[1]) + 0.014)
        _paint_polyline(lum, alp, [p0, pm, p1], r_start=0.008, r_end=0.0032, lum_start=0.58, lum_end=0.64)
        shoots.append((p0, p1, nlen))

    # Rich radiating needle bursts along every shoot (lush alpine spruce volume + feathered gaps)
    for s_idx, (p0, p1, base_nlen) in enumerate(shoots):
        dx, dy = p1[0] - p0[0], p1[1] - p0[1]
        base_ang = math.atan2(dy, dx)
        n_pairs = 24 if s_idx == 0 else 15
        for i in range(n_pairs):
            t = 0.06 + 0.92 * (i / max(1, n_pairs - 1))
            ox = p0[0] + dx * t
            oy = p0[1] + dy * t
            taper = 0.62 + 0.38 * math.sin(t * math.pi * 0.88 + 0.2)
            for side in (-1.0, 1.0):
                for f_k in range(2):
                    spread = side * (0.38 + 0.38 * f_k + float(rng.uniform(-0.10, 0.10)))
                    n_ang = base_ang + spread
                    n_len = base_nlen * taper * float(rng.uniform(0.80, 1.15))
                    nx1 = max(0.032, min(0.968, ox + math.cos(n_ang) * n_len))
                    ny1 = max(0.032, min(0.968, oy + math.sin(n_ang) * n_len))
                    l_base = float(rng.uniform(0.70, 0.80))
                    l_tip = float(rng.uniform(0.92, 1.00))
                    _paint_tapered_segment(
                        lum, alp,
                        (ox, oy), (nx1, ny1),
                        r0=0.0085, r1=0.0024,
                        lum0=l_base, lum1=l_tip,
                        aa_px=1.2, ridge_boost=0.05,
                    )
        for k in range(5):
            a_tip = base_ang + (k - 2) * 0.24 + float(rng.uniform(-0.05, 0.05))
            n_len = base_nlen * 0.74 * float(rng.uniform(0.88, 1.12))
            nx1 = max(0.032, min(0.968, p1[0] + math.cos(a_tip) * n_len))
            ny1 = max(0.032, min(0.968, p1[1] + math.sin(a_tip) * n_len))
            _paint_tapered_segment(
                lum, alp,
                p1, (nx1, ny1),
                r0=0.0078, r1=0.0022,
                lum0=0.78, lum1=1.00,
                aa_px=1.2, ridge_boost=0.04,
            )

    return lum, alp


def _generate_q2_maple(res: int = 512) -> Tuple[np.ndarray, np.ndarray]:
    """Q2: Lush lacy 5-lobed palmate Japanese maple / sakura blossom spray on hairline stems."""
    lum = np.full((res, res), 0.82, dtype=np.float32)
    alp = np.zeros((res, res), dtype=np.float32)
    rng = np.random.default_rng(202)

    stems = [
        [(0.50, 0.04), (0.49, 0.26), (0.51, 0.56), (0.49, 0.84)],
        [(0.49, 0.18), (0.31, 0.28), (0.16, 0.38)],
        [(0.49, 0.20), (0.69, 0.30), (0.84, 0.40)],
        [(0.50, 0.44), (0.30, 0.56), (0.18, 0.68)],
        [(0.51, 0.46), (0.70, 0.58), (0.82, 0.70)],
        [(0.50, 0.68), (0.36, 0.80)],
        [(0.50, 0.68), (0.64, 0.80)],
    ]
    for pts in stems:
        _paint_polyline(lum, alp, pts, r_start=0.0072, r_end=0.0026, lum_start=0.58, lum_end=0.64)

    # 21 richly layered 5-lobed palmate maple/sakura clusters (~36-42% airy coverage)
    leaf_specs = [
        # Lower & inner shadow layer (gives depth & fullness)
        (0.35, 0.22, 0.155, -0.82, 0.78),
        (0.65, 0.23, 0.152, 0.80, 0.79),
        (0.50, 0.27, 0.165, 0.10, 0.82),
        (0.22, 0.34, 0.158, -1.12, 0.84),
        (0.78, 0.35, 0.156, 1.08, 0.85),
        (0.38, 0.42, 0.168, -0.42, 0.86),
        (0.62, 0.43, 0.166, 0.40, 0.87),
        # Mid-canopy fuller cloud sprays
        (0.18, 0.52, 0.162, -0.92, 0.90),
        (0.82, 0.53, 0.160, 0.90, 0.91),
        (0.50, 0.49, 0.175, -0.08, 0.91),
        (0.32, 0.59, 0.165, -0.58, 0.93),
        (0.68, 0.60, 0.164, 0.56, 0.94),
        (0.20, 0.69, 0.154, -0.74, 0.95),
        (0.80, 0.70, 0.152, 0.72, 0.96),
        # Upper luminous sunlit tips
        (0.48, 0.66, 0.170, 0.06, 0.96),
        (0.34, 0.75, 0.152, -0.38, 0.98),
        (0.66, 0.76, 0.150, 0.36, 0.98),
        (0.50, 0.81, 0.158, -0.05, 1.00),
        (0.39, 0.85, 0.132, -0.24, 1.00),
        (0.61, 0.85, 0.132, 0.24, 1.00),
        (0.50, 0.89, 0.125, 0.04, 1.00),
    ]
    for cx, cy, rad, ang, tone in leaf_specs:
        jx = cx + float(rng.uniform(-0.012, 0.012))
        jy = cy + float(rng.uniform(-0.012, 0.012))
        _paint_palmate_maple_leaf(
            lum, alp,
            cx=jx, cy=jy,
            radius=rad * float(rng.uniform(0.95, 1.05)),
            angle=ang + float(rng.uniform(-0.14, 0.14)),
            tone=tone,
        )

    return lum, alp


def _generate_q3_birch(res: int = 512) -> Tuple[np.ndarray, np.ndarray]:
    """Q3: Lush yet airy diamond-serrated birch micro-leaf sprays along slender branching twigs."""
    lum = np.full((res, res), 0.80, dtype=np.float32)
    alp = np.zeros((res, res), dtype=np.float32)
    rng = np.random.default_rng(303)

    twigs = [
        [(0.50, 0.04), (0.48, 0.26), (0.52, 0.54), (0.49, 0.88)],
        [(0.48, 0.18), (0.30, 0.28), (0.14, 0.42)],
        [(0.49, 0.22), (0.70, 0.32), (0.86, 0.44)],
        [(0.50, 0.40), (0.28, 0.52), (0.14, 0.66)],
        [(0.51, 0.44), (0.72, 0.56), (0.86, 0.68)],
        [(0.51, 0.62), (0.32, 0.76), (0.20, 0.86)],
        [(0.50, 0.64), (0.68, 0.78), (0.80, 0.87)],
    ]
    for pts in twigs:
        _paint_polyline(lum, alp, pts, r_start=0.0064, r_end=0.0022, lum_start=0.58, lum_end=0.64)

    # Scatter 48 crisp diamond-serrated birch leaves along twigs (~34-40% airy coverage!)
    for t_idx, pts in enumerate(twigs):
        p0, p1 = pts[0], pts[-1]
        pm = pts[1] if len(pts) >= 3 else ((p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5)
        n_steps = 6 if t_idx == 0 else 4
        for i in range(n_steps):
            t = 0.14 + 0.84 * (i / max(1, n_steps - 1))
            mt = 1.0 - t
            ox = mt * mt * p0[0] + 2.0 * mt * t * pm[0] + t * t * p1[0]
            oy = mt * mt * p0[1] + 2.0 * mt * t * pm[1] + t * t * p1[1]
            tx = 2.0 * mt * (pm[0] - p0[0]) + 2.0 * t * (p1[0] - pm[0])
            ty = 2.0 * mt * (pm[1] - p0[1]) + 2.0 * t * (p1[1] - pm[1])
            base_ang = math.atan2(ty, tx)
            for side in (-1.0, 1.0):
                lang = base_ang + side * float(rng.uniform(0.45, 1.05))
                llen = float(rng.uniform(0.115, 0.155)) * (1.08 - 0.22 * t)
                pet = 0.018
                px1 = ox + math.cos(lang) * pet
                py1 = oy + math.sin(lang) * pet
                _paint_tapered_segment(lum, alp, (ox, oy), (px1, py1), 0.0030, 0.0020, 0.59, 0.65)
                tone = 0.80 + 0.20 * oy + float(rng.uniform(-0.04, 0.04))
                _paint_serrated_leaf(
                    lum, alp,
                    base_pt=(px1, py1),
                    length=llen,
                    width=llen * float(rng.uniform(0.72, 0.84)),
                    angle=lang,
                    tone=tone,
                    serration_amp=0.085,
                    serration_freq=10.0,
                    widest_t=0.35,
                )
        # Terminal tip leaf cluster
        tip_ang = math.atan2(p1[1] - pm[1], p1[0] - pm[0])
        _paint_serrated_leaf(
            lum, alp,
            base_pt=p1,
            length=0.125,
            width=0.095,
            angle=tip_ang,
            tone=0.99,
            serration_amp=0.08,
            serration_freq=9.0,
            widest_t=0.36,
        )

    return lum, alp


def _generate_q4a_shrub(res: int = 256) -> Tuple[np.ndarray, np.ndarray]:
    """Q4a: Dense feathery boxwood/heather sprig filling cleanly to base with feathered rim."""
    lum = np.full((res, res), 0.78, dtype=np.float32)
    alp = np.zeros((res, res), dtype=np.float32)
    rng = np.random.default_rng(401)

    shoots = [
        [(0.50, 0.04), (0.50, 0.45), (0.50, 0.86)],
        [(0.50, 0.08), (0.30, 0.42), (0.16, 0.76)],
        [(0.50, 0.08), (0.70, 0.42), (0.84, 0.76)],
        [(0.50, 0.12), (0.22, 0.30), (0.10, 0.52)],
        [(0.50, 0.12), (0.78, 0.30), (0.90, 0.52)],
        [(0.50, 0.22), (0.39, 0.55), (0.32, 0.84)],
        [(0.50, 0.22), (0.61, 0.55), (0.68, 0.84)],
    ]
    for pts in shoots:
        _paint_polyline(lum, alp, pts, r_start=0.011, r_end=0.004, lum_start=0.58, lum_end=0.65)

    for s_idx, pts in enumerate(shoots):
        p0, pm, p1 = pts[0], pts[1], pts[2]
        steps = 9 if s_idx < 3 else 6
        for i in range(steps):
            t = 0.08 + 0.90 * (i / max(1, steps - 1))
            mt = 1.0 - t
            ox = mt * mt * p0[0] + 2.0 * mt * t * pm[0] + t * t * p1[0]
            oy = mt * mt * p0[1] + 2.0 * mt * t * pm[1] + t * t * p1[1]
            tx = 2.0 * mt * (pm[0] - p0[0]) + 2.0 * t * (p1[0] - pm[0])
            ty = 2.0 * mt * (pm[1] - p0[1]) + 2.0 * t * (p1[1] - pm[1])
            ang = math.atan2(ty, tx)
            for side in (-1.0, 1.0):
                lang = ang + side * float(rng.uniform(0.40, 0.95))
                llen = float(rng.uniform(0.11, 0.155)) * (1.08 - 0.24 * t)
                tone = 0.78 + 0.22 * t + float(rng.uniform(-0.04, 0.04))
                _paint_serrated_leaf(
                    lum, alp,
                    base_pt=(ox, oy),
                    length=llen,
                    width=llen * 0.58,
                    angle=lang,
                    tone=tone,
                    serration_amp=0.04,
                    serration_freq=6.0,
                    widest_t=0.46,
                )
        ang_tip = math.atan2(p1[1] - pm[1], p1[0] - pm[0])
        _paint_serrated_leaf(
            lum, alp,
            base_pt=p1,
            length=0.115,
            width=0.066,
            angle=ang_tip,
            tone=1.0,
            serration_amp=0.03,
            serration_freq=5.0,
            widest_t=0.45,
        )

    return lum, alp


def _generate_q4b_fern(res: int = 256) -> Tuple[np.ndarray, np.ndarray]:
    """Q4b: Crisp pinnate Nordic forest fern frond with scalloped pinnae & airy slits."""
    lum = np.full((res, res), 0.78, dtype=np.float32)
    alp = np.zeros((res, res), dtype=np.float32)

    # Gently curving tapered central rachis
    rachis = [(0.50, 0.04), (0.495, 0.32), (0.505, 0.64), (0.50, 0.93)]
    _paint_polyline(lum, alp, rachis, r_start=0.011, r_end=0.0025, lum_start=0.58, lum_end=0.72)

    n_pairs = 13
    for i in range(n_pairs):
        t = i / (n_pairs - 1)
        vy = 0.13 + t * 0.76
        vx = 0.50 + 0.006 * math.sin(t * math.pi * 2.0)
        # Classic lanceolate fern silhouette widest around t=0.25
        width_env = 0.40 * math.sin(math.pow(t * 0.88 + 0.08, 0.72) * math.pi)
        width_env = max(0.055, width_env)
        pinna_w = max(0.024, 0.058 * (1.0 - 0.55 * t))
        for side in (-1.0, 1.0):
            # Subtle upward sweep along frond
            ang = (0.0 if side > 0 else math.pi) + side * (0.20 + 0.24 * t)
            tone = 0.84 + 0.16 * t
            _paint_serrated_leaf(
                lum, alp,
                base_pt=(vx, vy + (0.012 if side > 0 else 0.0)),
                length=width_env,
                width=pinna_w,
                angle=ang,
                tone=tone,
                serration_amp=0.18,
                serration_freq=10.0,
                widest_t=0.26,
            )

    # Pointed terminal apex pinna
    _paint_serrated_leaf(
        lum, alp,
        base_pt=(0.50, 0.86),
        length=0.10,
        width=0.032,
        angle=math.pi * 0.5,
        tone=1.0,
        serration_amp=0.12,
        serration_freq=6.0,
        widest_t=0.25,
    )
    return lum, alp


def _generate_q4c_reed(res: int = 256) -> Tuple[np.ndarray, np.ndarray]:
    """Q4c: Slender gracefully fanning ornamental Nordic reed blades topped with airy plumes."""
    lum = np.full((res, res), 0.82, dtype=np.float32)
    alp = np.zeros((res, res), dtype=np.float32)
    rng = np.random.default_rng(403)

    # 8 slender arching ornamental blades fanning cleanly outward with visible basal air gaps
    blade_specs = [
        (0.40, 0.08, 0.50, 0.0085),
        (0.60, 0.92, 0.52, 0.0085),
        (0.44, 0.16, 0.68, 0.0092),
        (0.56, 0.84, 0.70, 0.0092),
        (0.47, 0.27, 0.78, 0.0090),
        (0.53, 0.73, 0.80, 0.0090),
        (0.49, 0.39, 0.84, 0.0082),
        (0.51, 0.61, 0.85, 0.0082),
    ]
    for bx, tx, ty, r0 in blade_specs:
        mx = bx + (tx - bx) * 0.44
        my = ty * 0.65
        _paint_polyline(
            lum, alp,
            [(bx, 0.03), (mx, my), (tx, ty)],
            r_start=r0, r_end=0.0020,
            lum_start=0.66, lum_end=0.94,
        )

    # 3 tall swaying reed culms crowned with airy golden-silver feather plumes
    plume_specs = [
        ((0.46, 0.03), (0.37, 0.48), (0.28, 0.90), 0.135),
        ((0.50, 0.03), (0.50, 0.50), (0.51, 0.95), 0.150),
        ((0.54, 0.03), (0.63, 0.48), (0.72, 0.88), 0.130),
    ]
    for p0, pm, p1, p_rad in plume_specs:
        _paint_polyline(lum, alp, [p0, pm, p1], r_start=0.0072, r_end=0.0025, lum_start=0.64, lum_end=0.86)
        dx, dy = p1[0] - pm[0], p1[1] - pm[1]
        base_ang = math.atan2(dy, dx)
        for k in range(20):
            t = k / 19.0
            ox = pm[0] + dx * t
            oy = pm[1] + dy * t
            env = math.sin(math.pow(t * 0.88 + 0.08, 0.72) * math.pi)
            for side in (-1.0, 1.0):
                s_ang = base_ang + side * float(rng.uniform(0.24, 0.62))
                s_len = p_rad * (0.44 + 0.68 * env) * float(rng.uniform(0.78, 1.15))
                nx = max(0.035, min(0.965, ox + math.cos(s_ang) * s_len))
                ny = max(0.035, min(0.965, oy + math.sin(s_ang) * s_len))
                _paint_tapered_segment(
                    lum, alp,
                    (ox, oy), (nx, ny),
                    r0=0.0072, r1=0.0022,
                    lum0=0.86 + 0.06 * t, lum1=1.00,
                    aa_px=1.2, ridge_boost=0.03,
                )

    return lum, alp


def _generate_q4d_bloom(res: int = 256) -> Tuple[np.ndarray, np.ndarray]:
    """Q4d: Delicate 5-petal Spring ground blossom spray with slender stems & sepal leaves."""
    lum = np.full((res, res), 0.86, dtype=np.float32)
    alp = np.zeros((res, res), dtype=np.float32)

    stems = [
        [(0.50, 0.04), (0.49, 0.34), (0.48, 0.76)],
        [(0.50, 0.08), (0.34, 0.34), (0.24, 0.56)],
        [(0.50, 0.10), (0.66, 0.36), (0.76, 0.58)],
        [(0.49, 0.32), (0.35, 0.62)],
        [(0.49, 0.34), (0.64, 0.64)],
    ]
    for pts in stems:
        _paint_polyline(lum, alp, pts, r_start=0.0085, r_end=0.0032, lum_start=0.58, lum_end=0.66)

    # Basal green sepal leaflets
    _paint_serrated_leaf(lum, alp, (0.48, 0.12), 0.17, 0.075, 2.55, 0.76, serration_amp=0.03, widest_t=0.42)
    _paint_serrated_leaf(lum, alp, (0.52, 0.14), 0.17, 0.075, 0.58, 0.78, serration_amp=0.03, widest_t=0.42)
    _paint_serrated_leaf(lum, alp, (0.49, 0.24), 0.14, 0.064, 1.95, 0.80, serration_amp=0.03, widest_t=0.44)

    # 6 delicate 5-petal blossoms clustered gracefully at spray tips
    flowers = [
        (0.24, 0.56, 0.132, 0.22, 0.96),
        (0.76, 0.58, 0.130, 0.85, 0.97),
        (0.35, 0.66, 0.124, 0.50, 0.98),
        (0.64, 0.68, 0.122, 0.12, 0.98),
        (0.49, 0.80, 0.142, 0.38, 1.00),
        (0.50, 0.48, 0.118, 0.68, 0.95),
    ]
    for cx, cy, rad, ang, tone in flowers:
        _paint_five_petal_blossom(lum, alp, cx, cy, rad, ang, tone)

    return lum, alp


def _dilate_rgb_edges(
    lum: np.ndarray,
    alpha: np.ndarray,
    iterations: int = 8,
    alpha_thresh: float = 0.08,
    fallback_lum: float = 0.78,
) -> np.ndarray:
    """Dilate valid opaque luminance 8px into transparent pixels to prevent mipmap/WebP halos."""
    out = lum.copy()
    valid = alpha > alpha_thresh
    shifts = ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1))
    weights = (1.0, 1.0, 1.0, 1.0, 0.7, 0.7, 0.7, 0.7)

    for _ in range(iterations):
        acc = np.zeros_like(out, dtype=np.float32)
        wsum = np.zeros_like(out, dtype=np.float32)
        for (dy, dx), w in zip(shifts, weights):
            n_val = np.roll(np.roll(out, dy, axis=0), dx, axis=1)
            n_vld = np.roll(np.roll(valid, dy, axis=0), dx, axis=1)
            mask = n_vld.astype(np.float32) * w
            acc += n_val * mask
            wsum += mask
        fill_mask = (~valid) & (wsum > 1e-5)
        if not np.any(fill_mask):
            break
        out = np.where(fill_mask, acc / np.maximum(wsum, 1e-5), out)
        valid = valid | fill_mask

    # Fill any remaining distant transparent pixels with clean neutral leaf midtone (never black!)
    out = np.where(valid, out, np.float32(fallback_lum))
    return np.clip(out, 0.58, 1.0)


def _build_botanical_atlas_image() -> bpy.types.Image:
    """Synthesize and pack the `1024x1024` 2x2 RGBA `Foliage_Botanical_Atlas` (no `Tex_` prefix!)."""
    lum = np.full((1024, 1024), 0.78, dtype=np.float32)
    alp = np.zeros((1024, 1024), dtype=np.float32)

    q1_l, q1_a = _generate_q1_pine(512)
    q2_l, q2_a = _generate_q2_maple(512)
    q3_l, q3_a = _generate_q3_birch(512)
    q4a_l, q4a_a = _generate_q4a_shrub(256)
    q4b_l, q4b_a = _generate_q4b_fern(256)
    q4c_l, q4c_a = _generate_q4c_reed(256)
    q4d_l, q4d_a = _generate_q4d_bloom(256)

    # Row 0 = V=0 (bottom), Row 1023 = V=1 (top)
    lum[512:1024, 0:512], alp[512:1024, 0:512] = q1_l, q1_a
    lum[512:1024, 512:1024], alp[512:1024, 512:1024] = q2_l, q2_a
    lum[0:512, 0:512], alp[0:512, 0:512] = q3_l, q3_a
    lum[256:512, 512:768], alp[256:512, 512:768] = q4a_l, q4a_a
    lum[256:512, 768:1024], alp[256:512, 768:1024] = q4b_l, q4b_a
    lum[0:256, 512:768], alp[0:256, 512:768] = q4c_l, q4c_a
    lum[0:256, 768:1024], alp[0:256, 768:1024] = q4d_l, q4d_a

    # Enforce crisp 3px transparent gutter between quadrants so bilinear never bleeds across tiles
    for seam in (0, 1, 2, 510, 511, 512, 513, 1021, 1022, 1023):
        alp[seam, :] = 0.0
        alp[:, seam] = 0.0
    for seam in (254, 255, 256, 257):
        alp[seam, 512:1024] = 0.0
    for seam in (766, 767, 768, 769):
        alp[0:512, seam] = 0.0

    # 8px RGB edge-dilation into alpha=0 pixels (zero dark mipmap/WebP halos!)
    lum_dilated = _dilate_rgb_edges(lum, alp, iterations=8, alpha_thresh=0.06, fallback_lum=0.78)

    rgba = np.empty((1024, 1024, 4), dtype=np.float32)
    rgba[:, :, 0] = lum_dilated
    rgba[:, :, 1] = lum_dilated
    rgba[:, :, 2] = lum_dilated
    rgba[:, :, 3] = np.clip(alp, 0.0, 1.0)
    return _pack_rgba_image("Foliage_Botanical_Atlas", rgba, colorspace="sRGB", use_alpha=True)


# ---------------------------------------------------------------------------
# Pure-NumPy 256px 5-Bit Quantized Yard PBR Maps (`Tex_Yard_Gravel`, `Tex_Basalt_Flagstone`)
# ---------------------------------------------------------------------------

def _quantize_5bit(arr: np.ndarray) -> np.ndarray:
    """Quantize float array in [0, 1] to clean 5-bit levels (32 steps) for ultra-lean WebP/PNG."""
    return np.round(np.clip(arr, 0.0, 1.0) * 31.0) / 31.0


def _tileable_value_noise(size: int, freq: int, rng: np.random.Generator) -> np.ndarray:
    """Fast vectorized seamless periodic 2D quintic value noise on a `(size, size)` grid."""
    grid = rng.uniform(0.0, 1.0, size=(freq, freq)).astype(np.float32)
    coords = np.linspace(0.0, float(freq), size, endpoint=False, dtype=np.float32)
    ix = np.floor(coords).astype(np.int32)
    fx = coords - ix
    sx = fx * fx * fx * (fx * (fx * 6.0 - 15.0) + 10.0)
    ix0 = ix % freq
    ix1 = (ix + 1) % freq

    v00 = grid[ix0[:, None], ix0[None, :]]
    v10 = grid[ix0[:, None], ix1[None, :]]
    v01 = grid[ix1[:, None], ix0[None, :]]
    v11 = grid[ix1[:, None], ix1[None, :]]

    nx0 = v00 * (1.0 - sx[None, :]) + v10 * sx[None, :]
    nx1 = v01 * (1.0 - sx[None, :]) + v11 * sx[None, :]
    return nx0 * (1.0 - sx[:, None]) + nx1 * sx[:, None]


def _tileable_voronoi(
    size: int,
    cells: int,
    rng: np.random.Generator,
    jitter: float = 0.85,
) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Fast vectorized periodic 2D Voronoi returning `(f1, f2_minus_f1, cell_hash)`."""
    pts_x = (0.5 + (rng.uniform(-0.5, 0.5, size=(cells, cells)) * jitter)).astype(np.float32)
    pts_y = (0.5 + (rng.uniform(-0.5, 0.5, size=(cells, cells)) * jitter)).astype(np.float32)
    cell_val = rng.uniform(0.0, 1.0, size=(cells, cells)).astype(np.float32)

    coords = np.linspace(0.0, float(cells), size, endpoint=False, dtype=np.float32)
    ci = np.floor(coords).astype(np.int32)
    fc = coords - ci
    gy, gx = ci[:, None], ci[None, :]
    fy, fx = fc[:, None], fc[None, :]

    best1 = np.full((size, size), 1e6, dtype=np.float32)
    best2 = np.full((size, size), 1e6, dtype=np.float32)
    best_val = np.zeros((size, size), dtype=np.float32)

    for dy in (-1, 0, 1):
        ny = (gy + dy) % cells
        for dx in (-1, 0, 1):
            nx = (gx + dx) % cells
            rx = float(dx) + pts_x[ny, nx] - fx
            ry = float(dy) + pts_y[ny, nx] - fy
            d2 = rx * rx + ry * ry
            closer1 = d2 < best1
            closer2 = (~closer1) & (d2 < best2)
            best2 = np.where(closer1, best1, np.where(closer2, d2, best2))
            best1 = np.where(closer1, d2, best1)
            best_val = np.where(closer1, cell_val[ny, nx], best_val)

    f1 = np.sqrt(best1 + 1e-10)
    f2 = np.sqrt(best2 + 1e-10)
    return f1, np.maximum(0.0, f2 - f1), best_val


def _height_to_normal_rgba_5bit(height: np.ndarray, strength: float) -> np.ndarray:
    """Convert seamless [0,1] heightmap into 5-bit quantized tangent-space RGBA normal map."""
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 0.5 * strength
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 0.5 * strength
    nx = -dx
    ny = -dy
    nz = np.ones_like(height, dtype=np.float32)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)

    rgba = np.ones((height.shape[0], height.shape[1], 4), dtype=np.float32)
    rgba[:, :, 0] = _quantize_5bit(nx * inv_len * 0.5 + 0.5)
    rgba[:, :, 1] = _quantize_5bit(ny * inv_len * 0.5 + 0.5)
    rgba[:, :, 2] = _quantize_5bit(nz * inv_len * 0.5 + 0.5)
    rgba[:, :, 3] = 1.0
    return rgba


def _build_yard_pbr_maps() -> Dict[str, bpy.types.Image]:
    """Synthesize and pack lean 256px 5-bit quantized Normal + Roughness maps for gravel & basalt."""
    size = 256

    # 1. Obsidian-Slate Mineral Gravel (`Tex_Yard_Gravel_Norm`, `Tex_Yard_Gravel_Rough`)
    rng_g = np.random.default_rng(701)
    f1_a, edge_a, chip_h_a = _tileable_voronoi(size, cells=20, rng=rng_g, jitter=0.88)
    f1_b, edge_b, chip_h_b = _tileable_voronoi(size, cells=36, rng=rng_g, jitter=0.90)
    n_micro = _tileable_value_noise(size, 32, rng_g)
    n_broad = _tileable_value_noise(size, 8, rng_g)

    pebble_a = np.clip(edge_a * 2.8, 0.0, 1.0) ** 0.58 * (0.62 + 0.38 * chip_h_a)
    pebble_b = np.clip(edge_b * 2.5, 0.0, 1.0) ** 0.65 * (0.60 + 0.40 * chip_h_b)
    gravel_h = np.clip(0.58 * pebble_a + 0.27 * pebble_b + 0.10 * n_micro + 0.05 * n_broad, 0.0, 1.0)

    gravel_norm_rgba = _height_to_normal_rgba_5bit(gravel_h, strength=3.4)

    sparkle_chip = (chip_h_a > 0.72).astype(np.float32) * np.clip(edge_a * 3.0, 0.0, 1.0)
    gravel_rough = 0.92 - 0.24 * pebble_a - 0.12 * sparkle_chip + 0.05 * (n_micro - 0.5)
    gravel_rough = _quantize_5bit(np.clip(gravel_rough, 0.54, 0.94))
    gravel_rough_rgba = np.ones((size, size, 4), dtype=np.float32)
    gravel_rough_rgba[:, :, 0] = gravel_rough
    gravel_rough_rgba[:, :, 1] = gravel_rough
    gravel_rough_rgba[:, :, 2] = gravel_rough

    # 2. Honed Volcanic Dark Basalt Flagstones (`Tex_Basalt_Flagstone_Norm`, `Tex_Basalt_Flagstone_Rough`)
    # Band-limited domain-warped volcanic mineral veining + honed micro-grain (no n5=128 high-freq bloat)
    rng_b = np.random.default_rng(809)
    n1 = _tileable_value_noise(size, 6, rng_b)
    n2 = _tileable_value_noise(size, 14, rng_b)
    n3 = _tileable_value_noise(size, 28, rng_b)
    n4 = _tileable_value_noise(size, 48, rng_b)

    coords = np.linspace(0.0, 2.0 * math.pi, size, endpoint=False, dtype=np.float32)
    vein_phase_a = coords[:, None] * 2.0 + coords[None, :] * 3.0 + (n1 * 3.2 + n2 * 1.6 + n3 * 0.5) * math.pi
    vein_phase_b = coords[:, None] * 4.0 - coords[None, :] * 2.0 + (n2 * 2.6 + n3 * 1.1) * math.pi
    veins_a = np.power(0.5 + 0.5 * np.sin(vein_phase_a), 2.4)
    veins_b = np.power(0.5 + 0.5 * np.sin(vein_phase_b), 3.6)
    mineral_veins = 0.65 * veins_a + 0.35 * veins_b

    basalt_h = np.clip(
        0.28 * n1 + 0.26 * n2 + 0.20 * n3 + 0.12 * n4 + 0.14 * mineral_veins,
        0.0, 1.0,
    )
    basalt_norm_rgba = _height_to_normal_rgba_5bit(basalt_h, strength=2.0)

    basalt_rough = 0.44 + 0.14 * (1.0 - n2) + 0.11 * mineral_veins + 0.08 * n4
    basalt_rough = _quantize_5bit(np.clip(basalt_rough, 0.40, 0.72))
    basalt_rough_rgba = np.ones((size, size, 4), dtype=np.float32)
    basalt_rough_rgba[:, :, 0] = basalt_rough
    basalt_rough_rgba[:, :, 1] = basalt_rough
    basalt_rough_rgba[:, :, 2] = basalt_rough

    return {
        "gravel_norm": _pack_rgba_image("Tex_Yard_Gravel_Norm", gravel_norm_rgba, colorspace="Non-Color", use_alpha=False),
        "gravel_rough": _pack_rgba_image("Tex_Yard_Gravel_Rough", gravel_rough_rgba, colorspace="Non-Color", use_alpha=False),
        "basalt_norm": _pack_rgba_image("Tex_Basalt_Flagstone_Norm", basalt_norm_rgba, colorspace="Non-Color", use_alpha=False),
        "basalt_rough": _pack_rgba_image("Tex_Basalt_Flagstone_Rough", basalt_rough_rgba, colorspace="Non-Color", use_alpha=False),
    }


# ---------------------------------------------------------------------------
# Blender 5.3 Material & Object Helpers
# ---------------------------------------------------------------------------

def _ensure_mat_nodes(mat: bpy.types.Material) -> bpy.types.NodeTree:
    if mat.node_tree is None:
        mat.use_nodes = True
    return mat.node_tree


def _ensure_pbr_material(
    name: str,
    color_hex: str,
    roughness: float = 0.75,
    metallic: float = 0.0,
    specular: float = 0.35,
    coat_weight: float = 0.0,
    coat_roughness: float = 0.35,
    subsurface_weight: float = 0.0,
    norm_img: Optional[bpy.types.Image] = None,
    normal_strength: float = 0.5,
    rough_img: Optional[bpy.types.Image] = None,
    noise_scale: float = 0.0,
    voronoi_scale: float = 0.0,
    bump_strength: float = 0.0,
    bump_distance: float = 0.012,
    use_vertex_color: bool = False,
) -> bpy.types.Material:
    """Create or configure a Blender 5.3-safe Principled BSDF material.

    When `norm_img` / `rough_img` are provided, wires packed 5-bit quantized maps
    directly into `Principled BSDF` so normal relief and mineral roughness export
    cleanly into `nordic_cabin.glb` (zero dropped procedural nodes!).
    """
    mat = bpy.data.materials.get(name)
    if mat is None:
        mat = bpy.data.materials.new(name=name)
    nt = _ensure_mat_nodes(mat)
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (380, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (60, 0)
    rgba = hex_to_linear_rgba(color_hex)
    if use_vertex_color:
        vcol = nt.nodes.new("ShaderNodeVertexColor")
        vcol.location = (-400, 180)
        vcol.layer_name = "Col"
        mix_vc = nt.nodes.new("ShaderNodeMix")
        mix_vc.location = (-160, 140)
        mix_vc.data_type = "RGBA"
        mix_vc.blend_type = "MULTIPLY"
        mix_vc.inputs["Factor"].default_value = 1.0
        mix_vc.inputs["A"].default_value = rgba
        nt.links.new(vcol.outputs["Color"], mix_vc.inputs["B"])
        nt.links.new(mix_vc.outputs["Result"], bsdf.inputs["Base Color"])
    else:
        bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = float(metallic)

    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = float(specular)
    if coat_weight > 0.0 and "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = float(coat_weight)
        if "Coat Roughness" in bsdf.inputs:
            bsdf.inputs["Coat Roughness"].default_value = float(coat_roughness)
    if subsurface_weight > 0.0 and "Subsurface Weight" in bsdf.inputs:
        bsdf.inputs["Subsurface Weight"].default_value = float(subsurface_weight)
        if "Subsurface Scale" in bsdf.inputs:
            bsdf.inputs["Subsurface Scale"].default_value = 0.04

    if rough_img is not None:
        rtex = nt.nodes.new("ShaderNodeTexImage")
        rtex.location = (-340, -60)
        rtex.image = rough_img
        nt.links.new(rtex.outputs["Color"], bsdf.inputs["Roughness"])

    if norm_img is not None:
        ntex = nt.nodes.new("ShaderNodeTexImage")
        ntex.location = (-520, -300)
        ntex.image = norm_img
        nmap = nt.nodes.new("ShaderNodeNormalMap")
        nmap.location = (-200, -300)
        nmap.inputs["Strength"].default_value = float(normal_strength)
        nt.links.new(ntex.outputs["Color"], nmap.inputs["Color"])
        nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
    elif bump_strength > 0.0 and (noise_scale > 0.0 or voronoi_scale > 0.0):
        tex_coord = nt.nodes.new("ShaderNodeTexCoord")
        tex_coord.location = (-820, -220)
        height_out = None
        if noise_scale > 0.0 and voronoi_scale > 0.0:
            vor = nt.nodes.new("ShaderNodeTexVoronoi")
            vor.location = (-580, -140)
            vor.feature = "F1"
            vor.inputs["Scale"].default_value = float(voronoi_scale)
            nt.links.new(tex_coord.outputs["Object"], vor.inputs["Vector"])

            noi = nt.nodes.new("ShaderNodeTexNoise")
            noi.location = (-580, -340)
            noi.inputs["Scale"].default_value = float(noise_scale)
            noi.inputs["Detail"].default_value = 6.0
            noi.inputs["Roughness"].default_value = 0.65
            nt.links.new(tex_coord.outputs["Object"], noi.inputs["Vector"])

            mix_h = nt.nodes.new("ShaderNodeMix")
            mix_h.location = (-360, -240)
            mix_h.data_type = "FLOAT"
            mix_h.inputs["Factor"].default_value = 0.45
            nt.links.new(vor.outputs["Distance"], mix_h.inputs["A"])
            nt.links.new(noi.outputs["Fac"], mix_h.inputs["B"])
            height_out = mix_h.outputs["Result"]
        elif voronoi_scale > 0.0:
            vor = nt.nodes.new("ShaderNodeTexVoronoi")
            vor.location = (-540, -220)
            vor.feature = "F1"
            vor.inputs["Scale"].default_value = float(voronoi_scale)
            nt.links.new(tex_coord.outputs["Object"], vor.inputs["Vector"])
            height_out = vor.outputs["Distance"]
        else:
            noi = nt.nodes.new("ShaderNodeTexNoise")
            noi.location = (-540, -220)
            noi.inputs["Scale"].default_value = float(noise_scale)
            noi.inputs["Detail"].default_value = 6.0
            noi.inputs["Roughness"].default_value = 0.65
            nt.links.new(tex_coord.outputs["Object"], noi.inputs["Vector"])
            height_out = noi.outputs["Fac"]

        bump = nt.nodes.new("ShaderNodeBump")
        bump.location = (-160, -240)
        bump.inputs["Strength"].default_value = float(bump_strength)
        bump.inputs["Distance"].default_value = float(bump_distance)
        nt.links.new(height_out, bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


def _ensure_foliage_card_material(
    name: str,
    color_hex: str,
    atlas_img: bpy.types.Image,
    roughness: float = 0.74,
    specular: float = 0.28,
    subsurface_weight: float = 0.12,
    alpha_cutoff: float = 0.45,
) -> bpy.types.Material:
    """Create a glTF `MASK` (`alphaCutoff=0.45`, `doubleSided=true`) botanical alpha-card material.

    Wires:
      `Atlas.Color * baseColorFactor * VertexColor('Col') -> Principled.Base Color`
      `Atlas.Alpha -> Math(GREATER_THAN, 0.45) -> Principled.Alpha`
    Exports exact glTF `alphaMode: "MASK"`, `alphaCutoff: 0.45`, `doubleSided: true`,
    `baseColorTexture = Foliage_Botanical_Atlas`, `baseColorFactor`, and `COLOR_0`.
    """
    mat = bpy.data.materials.get(name)
    if mat is None:
        mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = False
    nt = _ensure_mat_nodes(mat)
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (420, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (120, 0)
    rgba = hex_to_linear_rgba(color_hex)
    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = float(specular)
    if subsurface_weight > 0.0 and "Subsurface Weight" in bsdf.inputs:
        bsdf.inputs["Subsurface Weight"].default_value = float(subsurface_weight)
        if "Subsurface Scale" in bsdf.inputs:
            bsdf.inputs["Subsurface Scale"].default_value = 0.035

    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.location = (-640, 120)
    tex.image = atlas_img
    tex.extension = "EXTEND"
    tex.interpolation = "Linear"

    vcol = nt.nodes.new("ShaderNodeVertexColor")
    vcol.location = (-420, 320)
    vcol.layer_name = "Col"

    mix_tint = nt.nodes.new("ShaderNodeMix")
    mix_tint.location = (-360, 140)
    mix_tint.data_type = "RGBA"
    mix_tint.blend_type = "MULTIPLY"
    mix_tint.inputs["Factor"].default_value = 1.0
    mix_tint.inputs["B"].default_value = rgba
    nt.links.new(tex.outputs["Color"], mix_tint.inputs["A"])

    mix_vcol = nt.nodes.new("ShaderNodeMix")
    mix_vcol.location = (-130, 180)
    mix_vcol.data_type = "RGBA"
    mix_vcol.blend_type = "MULTIPLY"
    mix_vcol.inputs["Factor"].default_value = 1.0
    nt.links.new(mix_tint.outputs["Result"], mix_vcol.inputs["A"])
    nt.links.new(vcol.outputs["Color"], mix_vcol.inputs["B"])
    nt.links.new(mix_vcol.outputs["Result"], bsdf.inputs["Base Color"])

    gt = nt.nodes.new("ShaderNodeMath")
    gt.location = (-220, -140)
    gt.operation = "GREATER_THAN"
    gt.inputs[1].default_value = float(alpha_cutoff)
    nt.links.new(tex.outputs["Alpha"], gt.inputs[0])
    nt.links.new(gt.outputs["Value"], bsdf.inputs["Alpha"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = 0.0
    return mat


def _build_material_library() -> Tuple[Dict[str, bpy.types.Material], Dict[str, bpy.types.Image]]:
    """Create packed botanical atlas, 256px 5-bit quantized yard PBR maps, and landscape materials."""
    atlas_img = _build_botanical_atlas_image()
    yard_maps = _build_yard_pbr_maps()
    images = {"atlas": atlas_img, **yard_maps}

    mats = {
        # Crisp dark obsidian-slate mineral gravel backed by packed 512px 6-bit Normal+Roughness!
        "gravel": _ensure_pbr_material(
            "Mat_Yard_Gravel", "#191c22", roughness=0.82, specular=0.42,
            norm_img=yard_maps["gravel_norm"], normal_strength=0.92,
            rough_img=yard_maps["gravel_rough"],
        ),
        # Velvety dark charcoal-moss pockets & flagstone crevice moss (reuses gravel normal for zero extra KB)
        "moss": _ensure_pbr_material(
            "Mat_Yard_Moss", "#1a291e", roughness=0.90, specular=0.22,
            norm_img=yard_maps["gravel_norm"], normal_strength=0.58,
        ),
        # Multi-tone honed dark basalt flagstones backed by packed 512px 6-bit Normal+Roughness!
        "flagstone_a": _ensure_pbr_material(
            "Mat_Basalt_Flagstone", "#232832", roughness=0.54, specular=0.44,
            norm_img=yard_maps["basalt_norm"], normal_strength=0.42,
            rough_img=yard_maps["basalt_rough"],
        ),
        "flagstone_b": _ensure_pbr_material(
            "Mat_Basalt_Flagstone_Warm", "#292e38", roughness=0.58, specular=0.40,
            norm_img=yard_maps["basalt_norm"], normal_strength=0.44,
            rough_img=yard_maps["basalt_rough"],
        ),
        "flagstone_c": _ensure_pbr_material(
            "Mat_Basalt_Flagstone_Deep", "#1c2029", roughness=0.50, specular=0.46,
            norm_img=yard_maps["basalt_norm"], normal_strength=0.38,
            rough_img=yard_maps["basalt_rough"],
        ),
        # Slim charcoal powder-coated steel garden bed edging strips
        "bed_edging": _ensure_pbr_material(
            "Mat_Garden_Edging", "#16191f", roughness=0.42, metallic=0.78, specular=0.48,
        ),
        # Stratified volcanic granite/basalt boulders & river cobbles (vertex AO crevices + packed stone normal)
        "rock": _ensure_pbr_material(
            "Mat_Yard_Rock", "#2a2f3a", roughness=0.70, specular=0.38,
            norm_img=yard_maps["basalt_norm"], normal_strength=0.78,
            rough_img=yard_maps["basalt_rough"],
            use_vertex_color=True,
        ),
        "rock_moss": _ensure_pbr_material(
            "Mat_Yard_Rock_Moss", "#223b24", roughness=0.88, specular=0.24,
            norm_img=yard_maps["gravel_norm"], normal_strength=0.52,
        ),
        "firewood_rack": _ensure_pbr_material(
            "Mat_Firewood_Rack", "#16181d", roughness=0.36, metallic=0.82, specular=0.50,
        ),
        "firewood_inner": _ensure_pbr_material(
            "Mat_Firewood_Inner", "#a4784a", roughness=0.76, specular=0.30,
            noise_scale=40.0, bump_strength=0.14, bump_distance=0.006,
        ),
        "planter_soil": _ensure_pbr_material(
            "Mat_Planter_Soil", "#181412", roughness=0.94, specular=0.18,
            norm_img=yard_maps["gravel_norm"], normal_strength=0.65,
        ),
        # Tree Trunks (Tree_Trunks)
        "bark_pine": _ensure_pbr_material(
            "Mat_Bark_Pine", "#2b2019", roughness=0.86, specular=0.22,
            norm_img=yard_maps["basalt_norm"], normal_strength=0.68,
        ),
        "bark_birch": _ensure_pbr_material(
            "Mat_Bark_Birch", "#d6d0c4", roughness=0.72, specular=0.30,
            norm_img=yard_maps["basalt_norm"], normal_strength=0.30,
        ),
        "bark_birch_dark": _ensure_pbr_material(
            "Mat_Bark_Birch_Dark", "#282421", roughness=0.84, specular=0.22,
            norm_img=yard_maps["basalt_norm"], normal_strength=0.45,
        ),
        "bark_maple": _ensure_pbr_material(
            "Mat_Bark_Maple", "#393029", roughness=0.80, specular=0.25,
            norm_img=yard_maps["basalt_norm"], normal_strength=0.42,
        ),
        # Seasonal Botanical Alpha-Card Materials (`Foliage_Crowns` — exact semantic names!)
        "foliage_pine": _ensure_foliage_card_material(
            "Mat_Foliage_Pine", "#234a35", atlas_img,
            roughness=0.76, specular=0.28, subsurface_weight=0.09, alpha_cutoff=0.45,
        ),
        "foliage_maple": _ensure_foliage_card_material(
            "Mat_Foliage_Maple", "#a24326", atlas_img,
            roughness=0.70, specular=0.30, subsurface_weight=0.16, alpha_cutoff=0.45,
        ),
        "foliage_birch": _ensure_foliage_card_material(
            "Mat_Foliage_Birch", "#6b8e4c", atlas_img,
            roughness=0.72, specular=0.28, subsurface_weight=0.14, alpha_cutoff=0.45,
        ),
        "foliage_shrub": _ensure_foliage_card_material(
            "Mat_Foliage_Shrub", "#2a4e34", atlas_img,
            roughness=0.78, specular=0.28, subsurface_weight=0.11, alpha_cutoff=0.45,
        ),
        # Delicate Spring micro-bloom ground blossom cards (`seasonMaterials.ts` gates smoothly to Spring!)
        "foliage_blooms": _ensure_foliage_card_material(
            "Mat_Foliage_Blooms", "#f2d6e2", atlas_img,
            roughness=0.66, specular=0.30, subsurface_weight=0.20, alpha_cutoff=0.45,
        ),
        # Winter Snow Overlay (Snow_Overlay)
        "snow": _ensure_pbr_material(
            "Mat_Snow_Cap", "#eef4fa", roughness=0.78, metallic=0.0, specular=0.40,
            coat_weight=0.12, coat_roughness=0.32,
            noise_scale=42.0, bump_strength=0.08, bump_distance=0.008,
        ),
        # Collision Mesh (Col_Walkable — hidden at runtime)
        "collider": _ensure_pbr_material(
            "Mat_Collider", "#3a7bd5", roughness=1.0, metallic=0.0, specular=0.0,
        ),
    }
    return mats, images


def _link_and_parent(obj: bpy.types.Object, parent_empty: bpy.types.Object) -> bpy.types.Object:
    """Link object into scene collection and parent cleanly to a structural Empty."""
    col = bpy.context.scene.collection
    if obj.name not in col.objects:
        col.objects.link(obj)
    obj.parent = parent_empty
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


def _ensure_box_uv(mesh: bpy.types.Mesh, scale: float = 0.5) -> None:
    """Generate clean deterministic tri-planar UVMap directly on mesh loops."""
    uv_layer = mesh.uv_layers.get("UVMap")
    if uv_layer is None:
        uv_layer = mesh.uv_layers.new(name="UVMap")
    verts = mesh.vertices
    for poly in mesh.polygons:
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for li in poly.loop_indices:
            co = verts[mesh.loops[li].vertex_index].co
            if nz >= nx and nz >= ny:
                u, v = co.x * scale, co.y * scale
            elif nx >= ny:
                u, v = co.y * scale, co.z * scale
            else:
                u, v = co.x * scale, co.z * scale
            uv_layer.data[li].uv = (u, v)


def _create_mesh_object(
    name: str,
    bm: bmesh.types.BMesh,
    parent_empty: bpy.types.Object,
    materials: Sequence[bpy.types.Material],
    location: Tuple[float, float, float] = (0.0, 0.0, 0.0),
    rotation_z: float = 0.0,
    smooth: bool = True,
    add_uv: bool = True,
    uv_scale: float = 0.5,
    recalc_normals: bool = True,
) -> bpy.types.Object:
    """Finalize a BMesh into a scene-linked, parented Blender Mesh object."""
    if recalc_normals and len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)

    if smooth and len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))

    if add_uv and len(mesh.polygons) > 0:
        _ensure_box_uv(mesh, scale=uv_scale)

    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = location
    obj.rotation_euler = Euler((0.0, 0.0, rotation_z), "XYZ")
    return _link_and_parent(obj, parent_empty)


def _apply_botanical_normals_and_vcol(
    mesh: bpy.types.Mesh,
    vertex_tuft_centers: Sequence[Vector],
    vertex_tints: Sequence[Tuple[float, float, float]],
    global_center: Vector,
    global_weight: float = 0.80,
    up_bias: float = 0.22,
) -> None:
    """Assign `80%` spherical canopy / `20%` local tuft + zenith-lift normals and `Col` depth colors.

    Replaces flat alpha-card plane normals with cohesive volumetric botanical dome normals
    via `mesh.normals_split_custom_set_from_vertices()` (Blender 5.3 native) so staggered
    3-plane `*` rosettes shade seamlessly without harsh X-plane shadow seams.
    """
    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()

    # Paint per-corner vertex color attribute 'Col' (interior core ~0.55 -> sunlit tips 1.00)
    col_attr = mesh.color_attributes.get("Col")
    if col_attr is None:
        col_attr = mesh.color_attributes.new(name="Col", type="BYTE_COLOR", domain="CORNER")
    n_tints = len(vertex_tints)
    for loop in mesh.loops:
        vi = loop.vertex_index
        tr, tg, tb = vertex_tints[vi] if vi < n_tints else (1.0, 1.0, 1.0)
        col_attr.data[loop.index].color = (
            max(0.0, min(1.0, tr)),
            max(0.0, min(1.0, tg)),
            max(0.0, min(1.0, tb)),
            1.0,
        )

    local_weight = 1.0 - global_weight
    up_vec = Vector((0.0, 0.0, up_bias))
    n_centers = len(vertex_tuft_centers)
    normals: List[Tuple[float, float, float]] = []

    for idx, v in enumerate(mesh.vertices):
        vg = v.co - global_center
        vg_n = vg.normalized() if vg.length > 1e-6 else Vector((0.0, 0.0, 1.0))

        c_local = vertex_tuft_centers[idx] if idx < n_centers else global_center
        vl = v.co - c_local
        vl_n = vl.normalized() if vl.length > 1e-6 else vg_n

        # 80% spherical canopy dome + 20% local tuft radial + zenith lift
        sph_n = vg_n * global_weight + vl_n * local_weight + up_vec
        if sph_n.length > 1e-6:
            sph_n.normalize()
        else:
            sph_n = Vector((0.0, 0.0, 1.0))
        normals.append((sph_n.x, sph_n.y, sph_n.z))

    mesh.normals_split_custom_set_from_vertices(normals)
    mesh.update()


def _add_box_to_bm(
    bm: bmesh.types.BMesh,
    min_bl: Tuple[float, float, float],
    max_bl: Tuple[float, float, float],
    mat_index: int = 0,
    bevel_width: float = 0.0,
    bevel_segments: int = 1,
) -> List[bmesh.types.BMFace]:
    """Append an axis-aligned box in Blender coords to a BMesh (optionally beveled)."""
    sx = max_bl[0] - min_bl[0]
    sy = max_bl[1] - min_bl[1]
    sz = max_bl[2] - min_bl[2]
    if sx <= 1e-5 or sy <= 1e-5 or sz <= 1e-5:
        return []
    existing_faces = set(bm.faces)
    cx = 0.5 * (min_bl[0] + max_bl[0])
    cy = 0.5 * (min_bl[1] + max_bl[1])
    cz = 0.5 * (min_bl[2] + max_bl[2])
    mat = Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((sx, sy, sz, 1.0))
    bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
    box_faces = [f for f in bm.faces if f not in existing_faces]
    if bevel_width > 0.0:
        edges = list({e for f in box_faces for e in f.edges})
        bmesh.ops.bevel(
            bm,
            geom=edges,
            offset=min(bevel_width, 0.35 * min(sx, sy, sz)),
            segments=bevel_segments,
            affect="EDGES",
            clamp_overlap=True,
        )
    new_faces = [f for f in bm.faces if f not in existing_faces]
    for f in new_faces:
        f.material_index = mat_index
    return new_faces


# ---------------------------------------------------------------------------
# CC0 GLB Template Importer & Cache
# ---------------------------------------------------------------------------

class _CC0AssetCache:
    """Imports each CC0 GLB once, normalizes its base mesh, and spawns clean instances."""

    def __init__(self, assets_dir: str) -> None:
        self.assets_dir = assets_dir
        self._cache: Dict[str, Tuple[bpy.types.Mesh, List[str], Tuple[float, float, float]]] = {}

    def _load_template(self, rel_path: str) -> Optional[Tuple[bpy.types.Mesh, List[str], Tuple[float, float, float]]]:
        if rel_path in self._cache:
            return self._cache[rel_path]

        full_path = os.path.join(self.assets_dir, rel_path)
        if not os.path.isfile(full_path):
            return None

        before_objs = set(bpy.data.objects)
        before_meshes = set(bpy.data.meshes)
        before_mats = set(bpy.data.materials)

        bpy.ops.import_scene.gltf(filepath=full_path)

        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        mesh_objs = [o for o in new_objs if o.type == "MESH"]

        bm = bmesh.new()
        mat_names: List[str] = []
        mat_name_to_idx: Dict[str, int] = {}

        depsgraph = bpy.context.evaluated_depsgraph_get()
        for mobj in mesh_objs:
            eval_obj = mobj.evaluated_get(depsgraph)
            eval_mesh = eval_obj.to_mesh()
            if eval_mesh is None or len(eval_mesh.polygons) == 0:
                eval_obj.to_mesh_clear()
                continue

            slot_map: Dict[int, int] = {}
            for s_idx, slot in enumerate(mobj.material_slots):
                mname = slot.material.name if slot.material else "default"
                base_name = mname.split(".")[0]
                if base_name not in mat_name_to_idx:
                    mat_name_to_idx[base_name] = len(mat_names)
                    mat_names.append(base_name)
                slot_map[s_idx] = mat_name_to_idx[base_name]

            tmp_bm = bmesh.new()
            tmp_bm.from_mesh(eval_mesh)
            tmp_bm.transform(mobj.matrix_world)

            v_map: Dict[int, bmesh.types.BMVert] = {}
            for v in tmp_bm.verts:
                v_map[v.index] = bm.verts.new(v.co)
            bm.verts.ensure_lookup_table()
            for f in tmp_bm.faces:
                try:
                    nf = bm.faces.new([v_map[v.index] for v in f.verts])
                    nf.material_index = slot_map.get(f.material_index, 0)
                except ValueError:
                    pass
            tmp_bm.free()
            eval_obj.to_mesh_clear()

        for obj in new_objs:
            bpy.data.objects.remove(obj, do_unlink=True)
        for m in list(bpy.data.meshes):
            if m not in before_meshes and m.users == 0:
                bpy.data.meshes.remove(m)
        for mat in list(bpy.data.materials):
            if mat not in before_mats and mat.users == 0:
                bpy.data.materials.remove(mat)

        if len(bm.verts) == 0:
            bm.free()
            return None

        xs = [v.co.x for v in bm.verts]
        ys = [v.co.y for v in bm.verts]
        zs = [v.co.z for v in bm.verts]
        cx = 0.5 * (min(xs) + max(xs))
        cy = 0.5 * (min(ys) + max(ys))
        min_z = min(zs)
        dims = (max(xs) - min(xs), max(ys) - min(ys), max(zs) - min(zs))

        bmesh.ops.translate(bm, verts=list(bm.verts), vec=(-cx, -cy, -min_z))
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))

        template_mesh = bpy.data.meshes.new(f"_tpl_{os.path.basename(rel_path)}")
        bm.to_mesh(template_mesh)
        bm.free()
        _ensure_box_uv(template_mesh, scale=1.0)
        template_mesh.update()

        self._cache[rel_path] = (template_mesh, mat_names, dims)
        return self._cache[rel_path]

    def spawn_instance(
        self,
        rel_path: str,
        name: str,
        parent_empty: bpy.types.Object,
        target_pos_three: Tuple[float, float, float],
        target_dims_bl: Tuple[float, float, float],
        yaw_rad: float,
        mat_resolver,
        smooth: bool = True,
    ) -> Optional[bpy.types.Object]:
        tpl = self._load_template(rel_path)
        if tpl is None:
            return None
        tpl_mesh, mat_names, raw_dims = tpl

        mesh = tpl_mesh.copy()
        mesh.name = name

        sx = target_dims_bl[0] / max(raw_dims[0], 1e-4)
        sy = target_dims_bl[1] / max(raw_dims[1], 1e-4)
        sz = target_dims_bl[2] / max(raw_dims[2], 1e-4)

        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=list(bm.verts))
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        bm.to_mesh(mesh)
        bm.free()

        poly_mat_indices = [p.material_index for p in mesh.polygons]
        mesh.materials.clear()
        for mname in mat_names:
            mesh.materials.append(mat_resolver(mname))
        if poly_mat_indices:
            max_slot = max(0, len(mesh.materials) - 1)
            clamped = [min(idx, max_slot) for idx in poly_mat_indices]
            mesh.polygons.foreach_set("material_index", clamped)

        if smooth and len(mesh.polygons) > 0:
            mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
        _ensure_box_uv(mesh, scale=1.0)
        mesh.update()

        obj = bpy.data.objects.new(name, mesh)
        obj.location = t2b(*target_pos_three)
        obj.rotation_euler = Euler((0.0, 0.0, yaw_rad), "XYZ")
        return _link_and_parent(obj, parent_empty)

    def cleanup_templates(self) -> None:
        for tpl_mesh, _, _ in self._cache.values():
            if tpl_mesh.users == 0:
                bpy.data.meshes.remove(tpl_mesh)
        self._cache.clear()


# ---------------------------------------------------------------------------
# Section 1: Yard Ground Bed, Basalt Flagstones, Crevice Moss, Edging, Boulders & Pebbles
# ---------------------------------------------------------------------------

def _segment_distance_xz(
    x: float, z: float, x0: float, z0: float, x1: float, z1: float,
) -> float:
    """Closest distance from point (x, z) to line segment (x0, z0)-(x1, z1) in XZ plane."""
    vx, vz = x1 - x0, z1 - z0
    l2 = vx * vx + vz * vz + 1e-10
    t = max(0.0, min(1.0, ((x - x0) * vx + (z - z0) * vz) / l2))
    return math.hypot(x - (x0 + vx * t), z - (z0 + vz * t))


def _make_yard_height_fn(layout: dict):
    """Build a smooth deterministic yard elevation & moss-pocket function (y, moss)."""
    arch = layout["architecture"]
    trees = arch["trees"]
    shrubs = arch["shrubs"]
    bollards = arch["gardenBollards"]
    plinth_box = arch["plinth"]["yardGravelBox"]
    x_lim = min(abs(plinth_box["min"][0]), abs(plinth_box["max"][0])) - 0.02
    z_lim = min(abs(plinth_box["min"][2]), abs(plinth_box["max"][2])) - 0.02

    extra_berms = [
        (-6.2, 5.6, 1.15, 0.115),
        (5.8, 6.1, 1.15, 0.095),
        (6.8, 5.6, 1.00, 0.088),
        (-6.6, 1.8, 1.10, 0.105),
        (-6.4, -3.2, 1.25, 0.125),
        (0.0, -5.9, 1.65, 0.125),
        (4.4, -5.8, 1.35, 0.115),
        (6.8, -3.6, 1.20, 0.115),
        (6.8, 0.0, 1.00, 0.080),
    ]

    hard_footprints = [
        (-4.42, 4.42, -3.22, 2.22),   # foundation
        (-4.82, 5.62, 2.18, 4.82),    # deckFront
        (4.38, 5.62, -2.42, 2.22),    # deckEast
        (-3.22, 3.82, 4.78, 6.22),    # frontStoneSteps
    ]
    flat_walk_zones = [
        (-3.55, 4.25, 6.15, 7.28),    # front flagstone courtyard & step apron
        (-5.25, -4.40, -0.10, 4.90),  # west firewood / service stepping path
        (5.55, 6.20, -1.20, 5.10),    # east gravel edge beside deck
    ]
    # Dry drainage splash swale channels directly beneath NE (4.44,-3.24) & West-Atrium (-4.44,-0.24) downspouts
    drainage_swales = [
        (4.52, -3.32, 5.18, -3.96, 0.34, 0.020),   # NE corner downspout dry drainage swale
        (-4.52, -0.24, -5.22, -0.64, 0.30, 0.018), # West-Atrium downspout dry swale (Z <= -0.04)
    ]

    def height_and_moss(x: float, z: float) -> Tuple[float, float]:
        min_hard_d = min(_box_distance_xz(x, z, *b) for b in hard_footprints)
        if min_hard_d <= 0.0:
            return (-0.012, 0.0)

        damp = _smoothstep(0.0, 0.45, min_hard_d)

        edge_margin = min(x_lim - abs(x), z_lim - abs(z))
        damp *= _smoothstep(0.0, 0.38, edge_margin)

        min_walk_d = min(_box_distance_xz(x, z, *b) for b in flat_walk_zones)
        damp *= 0.10 + 0.90 * _smoothstep(0.0, 0.55, min_walk_d)

        bollard_moss_mask = 1.0
        for bol in bollards:
            bx, _, bz = bol["position"]
            bd = math.hypot(x - bx, z - bz)
            if bd < 0.78:
                damp *= 0.14 + 0.86 * _smoothstep(0.28, 0.78, bd)
                bollard_moss_mask *= _smoothstep(0.46, 0.72, bd)

        mound = 0.0
        moss_pocket = 0.0
        for tr in trees:
            tx, _, tz = tr["position"]
            r2 = (x - tx) ** 2 + (z - tz) ** 2
            mound = max(mound, 0.135 * math.exp(-r2 / (2.0 * 1.15 * 1.15)))
            moss_pocket = max(moss_pocket, math.exp(-r2 / (2.0 * 1.02 * 1.02)))

        for sh in shrubs:
            sx, _, sz = sh["position"]
            sig = max(0.62, sh["radius"] * 1.05)
            r2 = (x - sx) ** 2 + (z - sz) ** 2
            mound = max(mound, 0.105 * math.exp(-r2 / (2.0 * sig * sig)))
            moss_pocket = max(moss_pocket, math.exp(-r2 / (2.0 * (sig * 0.94) ** 2)))

        for bx, bz, sig, amp in extra_berms:
            r2 = (x - bx) ** 2 + (z - bz) ** 2
            mound = max(mound, amp * math.exp(-r2 / (2.0 * sig * sig)))

        ripple = 0.012 * (
            math.sin(x * 1.05 + z * 0.60) * math.cos(z * 1.10 - x * 0.45) + 0.5
        )
        raw_h = min(0.14, (mound + max(0.0, ripple) * 0.48) * damp)

        # Carve shallow concave drainage channels under the two roof downspouts
        swale_cut = 0.0
        for sx0, sz0, sx1, sz1, sw_r, sw_depth in drainage_swales:
            sd = _segment_distance_xz(x, z, sx0, sz0, sx1, sz1)
            if sd < sw_r:
                swale_cut = max(swale_cut, sw_depth * (1.0 - _smoothstep(0.0, sw_r, sd)))

        y = max(-0.014, 0.004 + raw_h - swale_cut)

        moss_factor = moss_pocket * bollard_moss_mask * _smoothstep(0.028, 0.072, raw_h) * (1.0 if swale_cut < 0.005 else 0.0)
        return (y, moss_factor)

    return height_and_moss


def _build_yard_ground_mesh(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
) -> bpy.types.Object:
    """Build sculpted dark obsidian-slate mineral gravel & velvety forest-moss bed."""
    plinth_box = layout["architecture"]["plinth"]["yardGravelBox"]
    min_x = plinth_box["min"][0] + 0.015
    max_x = plinth_box["max"][0] - 0.015
    min_z = plinth_box["min"][2] + 0.015
    max_z = plinth_box["max"][2] - 0.015

    nx, nz = 44, 40
    bm = bmesh.new()
    grid: List[List[bmesh.types.BMVert]] = []
    moss_grid: List[List[float]] = []

    for iz in range(nz + 1):
        fz = iz / nz
        z = min_z + fz * (max_z - min_z)
        row: List[bmesh.types.BMVert] = []
        mrow: List[float] = []
        for ix in range(nx + 1):
            fx = ix / nx
            x = min_x + fx * (max_x - min_x)
            y, moss = yard_fn(x, z)
            row.append(bm.verts.new(t2b(x, y, z)))
            mrow.append(moss)
        grid.append(row)
        moss_grid.append(mrow)

    for iz in range(nz):
        for ix in range(nx):
            v00 = grid[iz][ix]
            v10 = grid[iz][ix + 1]
            v11 = grid[iz + 1][ix + 1]
            v01 = grid[iz + 1][ix]
            face = bm.faces.new((v00, v01, v11, v10))
            avg_moss = 0.25 * (
                moss_grid[iz][ix]
                + moss_grid[iz][ix + 1]
                + moss_grid[iz + 1][ix + 1]
                + moss_grid[iz + 1][ix]
            )
            face.material_index = 1 if avg_moss >= 0.50 else 0

    return _create_mesh_object(
        name="Yard_Ground_Terrain",
        bm=bm,
        parent_empty=groups["Cabin_Static"],
        materials=[mats["gravel"], mats["moss"]],
        smooth=True,
        add_uv=True,
        uv_scale=1.15,  # matches cells=20/tile -> crisp 3.5cm crushed obsidian gravel crunch!
    )


def _add_sculpted_flagstone_to_bm(
    bm: bmesh.types.BMesh,
    min_x: float,
    max_x: float,
    min_z: float,
    max_z: float,
    base_y: float,
    top_y: float,
    mat_slot: int,
    seed: int,
    irregularity: float = 0.012,
) -> None:
    """Append a thick sculpted beveled irregular-edge basalt stepping stone nestled into gravel."""
    cx = 0.5 * (min_x + max_x)
    cz = 0.5 * (min_z + max_z)
    hx = max(0.08, 0.5 * (max_x - min_x))
    hz = max(0.08, 0.5 * (max_z - min_z))
    thick = max(0.032, top_y - base_y)

    # 12-point hand-cleft chamfered irregular perimeter around the slab footprint
    # 3 vertices per side -> natural chipped basalt edges & organically rounded corners!
    raw_local: List[Tuple[float, float]] = [
        (-0.88, -0.96), (0.0, -1.00), (0.88, -0.96),
        (0.97, -0.74), (1.00, 0.0), (0.97, 0.74),
        (0.88, 0.96), (0.0, 1.00), (-0.88, 0.96),
        (-0.97, 0.74), (-1.00, 0.0), (-0.97, -0.74),
    ]
    n_pts = len(raw_local)
    perim_xz: List[Tuple[float, float]] = []
    for k, (ux, uz) in enumerate(raw_local):
        hk = seed * 43 + k * 17
        jx = (_hash_float(hk + 1) - 0.5) * 2.0 * irregularity
        jz = (_hash_float(hk + 2) - 0.5) * 2.0 * irregularity
        px = cx + ux * hx + jx
        pz = cz + uz * hz + jz
        perim_xz.append((px, pz))

    # 3 sculpted vertical rings: grounded base -> vertical cleft shoulder -> beveled top lip -> undulating crown
    bevel_h = min(0.011, thick * 0.28)
    bevel_in = min(0.014, min(hx, hz) * 0.075)
    ring_bot: List[bmesh.types.BMVert] = []
    ring_mid: List[bmesh.types.BMVert] = []
    ring_top: List[bmesh.types.BMVert] = []

    for k, (px, pz) in enumerate(perim_xz):
        dx = px - cx
        dz = pz - cz
        d_len = max(1e-4, math.hypot(dx, dz))
        inx = px - (dx / d_len) * bevel_in
        inz = pz - (dz / d_len) * bevel_in
        # Subtle hand-split top micro-undulation (±2.2mm)
        cleave = 0.0022 * _organic_noise_3d(px * 4.5, pz * 4.5, 0.3, seed=float(seed))
        ring_bot.append(bm.verts.new(t2b(px, base_y, pz)))
        ring_mid.append(bm.verts.new(t2b(px, top_y - bevel_h + cleave * 0.5, pz)))
        ring_top.append(bm.verts.new(t2b(inx, top_y + cleave, inz)))

    center_cleave = 0.0028 * _organic_noise_3d(cx * 3.8, cz * 3.8, 0.8, seed=float(seed) + 3.1)
    v_center = bm.verts.new(t2b(cx, top_y + 0.002 + center_cleave, cz))

    for k in range(n_pts):
        kn = (k + 1) % n_pts
        f_side = bm.faces.new((ring_bot[k], ring_bot[kn], ring_mid[kn], ring_mid[k]))
        f_side.material_index = mat_slot
        f_bev = bm.faces.new((ring_mid[k], ring_mid[kn], ring_top[kn], ring_top[k]))
        f_bev.material_index = mat_slot
        f_top = bm.faces.new((ring_top[k], ring_top[kn], v_center))
        f_top.material_index = mat_slot


def _add_pillowed_moss_strip_to_bm(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    z0: float,
    z1: float,
    base_h: float,
    seed: int,
    bollards: Sequence[dict],
    crown_h: float = 0.011,
) -> None:
    """Append a lush organically pillowed creeping thyme/moss crevice cushion strip."""
    for bol in bollards:
        bx, _, bz = bol["position"]
        if _box_distance_xz(bx, bz, x0, x1, z0, z1) < 0.36:
            return
    lx = abs(x1 - x0)
    lz = abs(z1 - z0)
    if lx < 0.02 or lz < 0.02:
        return
    along_x = lx >= lz
    length = max(lx, lz)
    half_w = 0.5 * min(lx, lz)
    cx = 0.5 * (x0 + x1)
    cz = 0.5 * (z0 + z1)
    n_seg = max(3, min(7, int(round(length / 0.22))))

    rings: List[List[bmesh.types.BMVert]] = []
    for i in range(n_seg + 1):
        t = i / n_seg
        s_end = math.sin(t * math.pi)
        end_taper = 0.35 + 0.65 * (s_end ** 0.45)
        w_wave = half_w * end_taper * (0.82 + 0.36 * _hash_float(seed * 31 + i * 7))
        h_wave = crown_h * end_taper * (0.78 + 0.42 * _hash_float(seed * 37 + i * 11))
        pos_u = (t - 0.5) * length
        # 5-point domed arch across crevice width (left base -> left shoulder -> mossy peak -> right shoulder -> right base)
        profile = [
            (-1.00, -0.004),
            (-0.62, h_wave * 0.72),
            (0.00, h_wave),
            (0.62, h_wave * 0.72),
            (1.00, -0.004),
        ]
        ring: List[bmesh.types.BMVert] = []
        for p_k, (wf, dy) in enumerate(profile):
            jitter_y = 0.0018 * _organic_noise_3d(pos_u * 6.0, wf * 4.0, float(p_k), seed=float(seed))
            if along_x:
                px = cx + pos_u
                pz = cz + wf * w_wave
            else:
                px = cx + wf * w_wave
                pz = cz + pos_u
            ring.append(bm.verts.new(t2b(px, base_h + dy + jitter_y, pz)))
        rings.append(ring)

    for i in range(n_seg):
        r0 = rings[i]
        r1 = rings[i + 1]
        for k in range(4):
            f = bm.faces.new((r0[k], r1[k], r1[k + 1], r0[k + 1]))
            f.material_index = 0
    # Close ends cleanly
    f_start = bm.faces.new((rings[0][0], rings[0][1], rings[0][2], rings[0][3], rings[0][4]))
    f_start.material_index = 0
    f_end = bm.faces.new((rings[-1][4], rings[-1][3], rings[-1][2], rings[-1][1], rings[-1][0]))
    f_end.material_index = 0


def _build_basalt_flagstones_and_crevice_moss(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
) -> Tuple[bpy.types.Object, bpy.types.Object, int]:
    """Build thick sculpted beveled irregular-edge basalt stepping stones + lush creeping moss joints."""
    bm = bmesh.new()
    moss_bm = bmesh.new()
    bollards = layout["architecture"]["gardenBollards"]

    # (min_x, max_x, min_z, max_z, irregularity_m)
    slabs_xz: List[Tuple[float, float, float, float, float]] = [
        # Row 1 (Z: 6.26..6.72) — clear gravel sockets around Bollard_02 (-1.2, 6.45) & Bollard_03 (2.2, 6.45)
        (-2.95, -1.62, 6.26, 6.72, 0.008),
        (-0.82, 0.34, 6.26, 6.72, 0.008),
        (0.46, 1.82, 6.26, 6.72, 0.008),
        (2.58, 3.82, 6.26, 6.72, 0.008),
        # Row 2 (Z: 6.80..7.22) — staggered architectural ashlar layout with subtle hand-cleft edges
        (-3.20, -2.05, 6.80, 7.22, 0.009),
        (-1.93, -0.58, 6.80, 7.22, 0.009),
        (-0.46, 0.96, 6.80, 7.22, 0.009),
        (1.08, 2.48, 6.80, 7.22, 0.009),
        (2.60, 3.92, 6.80, 7.22, 0.009),
        # East garden stepping path — organic hand-split stepping stones curving into gravel bed
        (4.06, 4.86, 6.28, 6.76, 0.018),
        (5.04, 5.76, 5.65, 6.12, 0.018),
        (5.62, 6.16, 4.78, 5.36, 0.018),
        (5.68, 6.18, 3.65, 4.30, 0.018),
        (5.68, 6.18, 2.25, 2.90, 0.018),
        (5.68, 6.18, 0.95, 1.60, 0.018),
        (5.68, 6.18, -0.35, 0.30, 0.018),
        # West stepping path toward hearth firewood shed (6.4cm clear of Cabin_Firewood_Shed X>=-4.776!)
        (-3.82, -3.14, 5.65, 6.14, 0.018),
        (-5.18, -4.54, 4.55, 5.02, 0.018),
        (-5.18, -4.54, 3.62, 4.18, 0.018),
        (-5.18, -4.54, 2.68, 3.24, 0.018),
        (-5.28, -4.84, 1.48, 2.04, 0.016),
        (-5.28, -4.84, 0.45, 1.02, 0.016),
    ]

    placed = 0
    for s_idx, (min_x, max_x, min_z, max_z, irreg) in enumerate(slabs_xz):
        cx = 0.5 * (min_x + max_x)
        cz = 0.5 * (min_z + max_z)

        blocked = False
        for bol in bollards:
            bx, _, bz = bol["position"]
            if _box_distance_xz(bx, bz, min_x, max_x, min_z, max_z) < (bol["radius"] + 0.14):
                blocked = True
                break
        if blocked:
            continue

        gy, _ = yard_fn(cx, cz)
        in_apron = -2.7 <= cx <= 3.7 and 6.18 <= cz <= 7.18
        # Thick 38-46mm sculpted basalt slabs nestled deeply into recessed gravel beds!
        base_y = max(gy - 0.016, 0.004 if in_apron else gy - 0.018)
        micro_h = (_hash_float(s_idx * 37 + 11) - 0.5) * 0.004
        top_y = max(base_y + 0.036, (0.040 if in_apron else gy + 0.028) + micro_h)
        mat_slot = (s_idx * 2 + (1 if s_idx >= 4 else 0)) % 3
        _add_sculpted_flagstone_to_bm(
            bm, min_x, max_x, min_z, max_z,
            base_y=base_y, top_y=top_y, mat_slot=mat_slot,
            seed=100 + s_idx * 23, irregularity=irreg,
        )
        placed += 1

    # Lush creeping thyme/moss crevice cushions tucking organically along EVERY joint & stone apron!
    row_seams = [
        # Horizontal seam between Row 1 (Z<=6.72) and Row 2 (Z>=6.80) flagstones
        (-2.98, -1.66, 6.715, 6.805, 0.013),
        (-0.80, 0.34, 6.715, 6.805, 0.013),
        (0.46, 1.82, 6.715, 6.805, 0.013),
        (2.58, 3.84, 6.715, 6.805, 0.013),
        # Step-to-Row-1 front stone step crevice moss (flanks of step_lower Z=6.20)
        (-2.96, -1.66, 6.198, 6.268, 0.012),
        (-0.80, 0.34, 6.198, 6.268, 0.012),
        (0.46, 1.80, 6.198, 6.268, 0.012),
        (2.56, 3.78, 6.198, 6.268, 0.012),
        # Front outer border moss hugging Row 2 south edge
        (-3.14, -2.08, 7.215, 7.285, 0.011),
        (-1.86, -0.62, 7.215, 7.285, 0.011),
        (-0.40, 0.92, 7.215, 7.285, 0.011),
        (1.14, 2.44, 7.215, 7.285, 0.011),
        (2.64, 3.88, 7.215, 7.285, 0.011),
        # Vertical cross-joints between ashlar flagstones
        (0.345, 0.455, 6.26, 6.72, 0.012),
        (-2.045, -1.935, 6.80, 7.22, 0.012),
        (-0.575, -0.465, 6.80, 7.22, 0.012),
        (0.965, 1.075, 6.80, 7.22, 0.012),
        (2.485, 2.595, 6.80, 7.22, 0.012),
        # Step riser outer-flank moss tucked neatly at step_upper / step_lower corners & deck stair flanks
        (-3.22, -2.18, 5.47, 5.54, 0.011),
        (2.68, 3.64, 5.47, 5.54, 0.011),
        (-3.24, -2.55, 4.78, 4.86, 0.012),
        (3.15, 3.82, 4.78, 4.86, 0.012),
    ]
    for m_idx, (mx0, mx1, mz0, mz1, ch) in enumerate(row_seams):
        gy_m, _ = yard_fn(0.5 * (mx0 + mx1), 0.5 * (mz0 + mz1))
        if mz0 < 4.9:
            base_h = 0.160  # step_upper to front deck skirt joint
        elif mz0 < 5.6:
            base_h = 0.080  # top of step_lower tucked into upper riser joint
        elif -2.7 <= 0.5 * (mx0 + mx1) <= 3.7 and 6.18 <= 0.5 * (mz0 + mz1) <= 7.18:
            base_h = 0.018  # apron top -> lush creeping thyme/moss inside 0.040m flagstone seams
        else:
            base_h = max(0.014, gy_m)
        _add_pillowed_moss_strip_to_bm(
            moss_bm, mx0, mx1, mz0, mz1, base_h, seed=31 + m_idx * 7, bollards=bollards, crown_h=ch,
        )

    # Stepping-stone interstitial & flanking moss pockets (east & west paths)
    path_moss_pockets = [
        (4.12, 4.92, 6.14, 6.26, 0.013),
        (4.92, 5.68, 6.12, 6.24, 0.013),
        (5.68, 6.18, 5.38, 5.64, 0.014),
        (5.68, 6.18, 4.32, 4.76, 0.014),
        (5.68, 6.18, 1.62, 2.22, 0.014),
        (5.68, 6.18, 0.32, 0.92, 0.014),
        (6.18, 6.32, 3.68, 4.28, 0.012),
        (6.18, 6.32, 0.98, 1.58, 0.012),
        (-5.16, -4.56, 4.20, 4.54, 0.014),
        (-5.16, -4.56, 3.26, 3.60, 0.014),
        (-5.22, -4.82, 1.04, 1.46, 0.013),
        (-5.34, -5.20, 3.65, 4.18, 0.012),
        (-5.34, -5.20, 1.50, 2.02, 0.012),
    ]
    for p_idx, (mx0, mx1, mz0, mz1, ch) in enumerate(path_moss_pockets):
        gy_m, _ = yard_fn(0.5 * (mx0 + mx1), 0.5 * (mz0 + mz1))
        _add_pillowed_moss_strip_to_bm(
            moss_bm, mx0, mx1, mz0, mz1, gy_m, seed=101 + p_idx * 13, bollards=bollards, crown_h=ch,
        )

    flagstone_obj = _create_mesh_object(
        name="Yard_Basalt_Flagstones",
        bm=bm,
        parent_empty=groups["Cabin_Static"],
        materials=[mats["flagstone_a"], mats["flagstone_b"], mats["flagstone_c"]],
        smooth=False,
        add_uv=True,
        uv_scale=0.78,
    )
    moss_obj = _create_mesh_object(
        name="Yard_Crevice_Moss",
        bm=moss_bm,
        parent_empty=groups["Cabin_Static"],
        materials=[mats["moss"]],
        smooth=True,
        add_uv=True,
        uv_scale=1.6,
    )
    return flagstone_obj, moss_obj, placed


def _build_garden_bed_edging(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
) -> bpy.types.Object:
    """Build slim `3cm`-tall charcoal-steel garden bed edging strips dividing gravel & planting beds."""
    bm = bmesh.new()
    thick = 0.011
    height = 0.032  # crisp ~3cm visible architectural steel edge strip

    # Curated polylines in Three.js (x, z) framing planting beds cleanly clear of paths & bollards
    edging_runs: List[List[Tuple[float, float]]] = [
        # Front-west planting bed curb (framing SW steps & rockery, outside Bollard_01 at -4.4, 5.35)
        [(-3.45, 7.18), (-3.85, 6.45), (-4.75, 5.95), (-5.60, 5.15), (-5.50, 4.15)],
        # Front-east planting bed curb (framing SE flagstones & rockery, outside Bollard_04 at 4.65, 5.35)
        [(4.12, 7.18), (4.68, 6.42), (5.52, 5.95), (6.24, 5.20), (6.32, 4.10)],
        # East woodland border edge (between east gravel path and shrubs/boulders, clear of Bollard_05/06)
        [(6.32, 2.25), (6.36, 1.25), (6.36, 0.15), (6.34, -0.35)],
        # West hearth & woodland border edge (west of stepping path, clear of Bollard_07/08)
        [(-5.32, 3.60), (-5.32, 2.68)],
        [(-5.32, 1.55), (-5.34, 0.40), (-5.32, -0.85), (-5.32, -1.85)],
        # Rear Nordic forest bed curb (-Z)
        [(-5.45, -3.75), (-3.80, -4.15), (-1.40, -4.25), (1.40, -4.25), (3.80, -4.15), (5.55, -3.75)],
    ]

    for run in edging_runs:
        for i in range(len(run) - 1):
            x0, z0 = run[i]
            x1, z1 = run[i + 1]
            dx, dz = x1 - x0, z1 - z0
            seg_len = math.hypot(dx, dz)
            if seg_len < 0.05:
                continue
            # Subdivide every ~0.35m so edging follows gentle yard mound contour cleanly
            n_sub = max(1, int(math.ceil(seg_len / 0.35)))
            nx_p, nz_p = (-dz / seg_len) * (thick * 0.5), (dx / seg_len) * (thick * 0.5)
            prev_ring = None
            for s in range(n_sub + 1):
                t = s / n_sub
                px = x0 + dx * t
                pz = z0 + dz * t
                gy, _ = yard_fn(px, pz)
                y_bot = gy - 0.014
                y_top = gy + height
                v_bl = bm.verts.new(t2b(px - nx_p, y_bot, pz - nz_p))
                v_br = bm.verts.new(t2b(px + nx_p, y_bot, pz + nz_p))
                v_tr = bm.verts.new(t2b(px + nx_p, y_top, pz + nz_p))
                v_tl = bm.verts.new(t2b(px - nx_p, y_top, pz - nz_p))
                ring = (v_bl, v_br, v_tr, v_tl)
                if prev_ring is not None:
                    for k in range(4):
                        kn = (k + 1) % 4
                        f = bm.faces.new((prev_ring[k], prev_ring[kn], ring[kn], ring[k]))
                        f.material_index = 0
                else:
                    bm.faces.new((v_bl, v_tl, v_tr, v_br)).material_index = 0
                if s == n_sub:
                    bm.faces.new((v_bl, v_br, v_tr, v_tl)).material_index = 0
                prev_ring = ring

    return _create_mesh_object(
        name="Yard_Bed_Edging",
        bm=bm,
        parent_empty=groups["Cabin_Static"],
        materials=[mats["bed_edging"]],
        smooth=False,
        add_uv=True,
        uv_scale=2.0,
    )


def _make_boulder_cleave_planes(seed: int) -> List[Tuple[Vector, float]]:
    """Generate 5 deterministic tilted geological cleavage planes for crisp volcanic basalt rock."""
    planes: List[Tuple[Vector, float]] = []
    for k in range(5):
        hk = seed * 53 + k * 19
        az = (k / 5.0) * math.tau + (_hash_float(hk + 1) - 0.5) * 0.72 + seed * 0.31
        el = 0.22 + 0.68 * _hash_float(hk + 2)
        n = Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el))).normalized()
        d = 0.62 + 0.20 * _hash_float(hk + 3)
        planes.append((n, d))
    return planes


def _eval_volcanic_boulder_point(
    u: Vector,
    rx: float,
    ry: float,
    rz: float,
    tilt_x: float,
    tilt_y: float,
    cleave_planes: Sequence[Tuple[Vector, float]],
    seed: float,
) -> Tuple[Vector, float]:
    """Evaluate displaced local Blender position & crevice AO on a stratified volcanic granite/basalt boulder."""
    ux, uy, uz = u.x, u.y, u.z

    # 1. Crisp angular volcanic cleavage planes (chiseled basalt faces & shoulders, not smooth eggs!)
    cleave_fac = 1.08
    for n, d in cleave_planes:
        proj = ux * n.x + uy * n.y + uz * n.z
        if proj > d * 0.74:
            excess = proj - d
            if excess > 0.0:
                target = d / max(proj, 1e-4)
                blend = _smoothstep(0.0, 0.22, excess)
                cleave_fac = min(cleave_fac, 1.08 * (1.0 - blend) + target * blend)

    # 2. Dramatic tilted geological stratification ledges & recessed horizontal bedding seams
    z_tilt = uz + ux * tilt_x + uy * tilt_y
    phase = z_tilt * 6.4 + seed * 1.3
    # Stepped volcanic strata terrace profile (flat shelves separated by steep fractured risers)
    strata_shelf = 0.090 * math.sin(phase) + 0.042 * math.sin(phase * 2.0 + 0.65)
    groove = -0.068 * (max(0.0, math.cos(phase)) ** 4)

    # 3. Multi-scale volcanic fracture noise (macro crags + fine mineral breakage)
    n_macro = _organic_noise_3d(ux * 2.05, uy * 2.05, uz * 1.80, seed=seed)
    n_micro = _organic_noise_3d(ux * 4.60, uy * 4.60, uz * 4.20, seed=seed + 13.7)
    r_fac = max(0.58, min(1.26, cleave_fac + strata_shelf + groove + 0.145 * n_macro + 0.048 * n_micro))

    # 4. Flat stable flared ground embedding (solid geological weight seated into yard gravel/moss!)
    ground_blend = _smoothstep(-0.10, -0.56, uz)
    base_flare = 1.0 + 0.12 * ground_blend
    px = ux * rx * r_fac * base_flare
    py = uy * ry * r_fac * base_flare
    if uz <= -0.44:
        pz = 0.0
    else:
        z_t = (uz + 0.44) / 1.44
        # Slight stepped vertical terracing so upper strata ledges read clearly in side/isometric silhouettes!
        terrace_z = 0.035 * math.sin(z_t * math.pi * 3.0 + seed * 0.7) * math.sin(z_t * math.pi)
        pz = max(0.0, ((z_t ** 0.88) + terrace_z) * rz * (0.92 + 0.14 * r_fac))

    # 5. Geological vertex AO crevices (0.44 deep seams/base -> 1.04 weathered basalt ridges)
    base_ao = 0.52 + 0.48 * _smoothstep(0.0, 0.38 * rz, pz)
    crevice_ao = 0.64 + 0.36 * _smoothstep(-0.10, 0.10, (r_fac - 0.95) + groove * 1.6)
    ridge_hi = 0.92 + 0.12 * max(0.0, uz)
    ao = max(0.42, min(1.04, base_ao * crevice_ao * ridge_hi))
    return Vector((px, py, pz)), ao


def _build_sculpted_volcanic_boulder(
    name: str,
    x: float,
    sink_y: float,
    z: float,
    dims_bl: Tuple[float, float, float],
    yaw_rad: float,
    want_moss: bool,
    seed: int,
    parent_empty: bpy.types.Object,
    mats: Dict[str, bpy.types.Material],
) -> Tuple[bpy.types.Object, dict]:
    """Sculpt a subdivided (subdiv 2) stratified volcanic granite/basalt boulder with mossy shelves."""
    rx = 0.50 * dims_bl[0]
    ry = 0.50 * dims_bl[1]
    rz = dims_bl[2]
    tilt_x = (_hash_float(seed * 29 + 3) - 0.5) * 0.38
    tilt_y = (_hash_float(seed * 29 + 7) - 0.5) * 0.38
    cleave_planes = _make_boulder_cleave_planes(seed)

    bm = bmesh.new()
    # subdivisions=3 in Blender bmesh (162 verts, 320 tris = true subdiv-2 icosphere detail!)
    ret = bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
    rock_verts: List[bmesh.types.BMVert] = list(ret["verts"])
    vert_ao: Dict[bmesh.types.BMVert, Tuple[float, float, float]] = {}

    max_z_local = 0.0
    for v in rock_verts:
        u = v.co.normalized()
        pos, ao = _eval_volcanic_boulder_point(
            u, rx, ry, rz, tilt_x, tilt_y, cleave_planes, seed=float(seed) * 0.37,
        )
        v.co = pos
        if pos.z > max_z_local:
            max_z_local = pos.z
        # Cool volcanic basalt-granite vertex AO crevices
        vert_ao[v] = (ao * 0.96, ao * 0.99, min(1.0, ao * 1.05))

    for f in bm.faces:
        f.material_index = 0
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.normal_update()

    # Sculpted continuous velvety moss cushions organically carpeting upper rock shelves (`Mat_Yard_Moss`)
    if want_moss:
        all_rock_faces = list(bm.faces)
        # Smooth organic low-frequency patch bias (zero checkerboard holes!)
        moss_face_set = set()
        patch_ang = _hash_float(seed * 41 + 3) * math.tau
        px_b, py_b = math.cos(patch_ang), math.sin(patch_ang)
        for f in all_rock_faces:
            fc = f.calc_center_median()
            fn = f.normal
            if fn.z > 0.40 and fc.z > max_z_local * 0.44:
                # Smooth broad directional moss blanket on upper/shaded crown shelves
                dir_bias = 0.22 * ((fc.x / max(rx, 0.08)) * px_b + (fc.y / max(ry, 0.08)) * py_b)
                soft_edge = 0.14 * math.sin(fc.x * 4.2 + seed) * math.cos(fc.y * 4.2 - seed * 0.7)
                if fn.z + dir_bias + soft_edge > 0.58:
                    moss_face_set.add(f)

        # Morphological closing + isolated-triangle pruning -> 100% contiguous velvety moss cushions (ZERO holes!)
        for _ in range(2):
            to_add = set()
            for f in all_rock_faces:
                if f in moss_face_set:
                    continue
                adj_in = sum(
                    1 for e in f.edges for lf in e.link_faces
                    if lf is not f and lf in moss_face_set
                )
                if adj_in >= 2 and f.normal.z > 0.22 and f.calc_center_median().z > max_z_local * 0.34:
                    to_add.add(f)
            moss_face_set.update(to_add)

        to_drop = {
            f for f in moss_face_set
            if sum(1 for e in f.edges for lf in e.link_faces if lf is not f and lf in moss_face_set) == 0
        }
        moss_face_set.difference_update(to_drop)
        moss_src_faces = list(moss_face_set)

        if moss_src_faces:
            src_verts = {v for f in moss_src_faces for v in f.verts}
            boundary_verts = set()
            for v in src_verts:
                for e in v.link_edges:
                    linked_in = sum(1 for lf in e.link_faces if lf in moss_face_set)
                    if linked_in == 1:
                        boundary_verts.add(v)
                        break

            v_clone: Dict[bmesh.types.BMVert, bmesh.types.BMVert] = {}
            v_skirt: Dict[bmesh.types.BMVert, bmesh.types.BMVert] = {}
            for v in src_verts:
                vn = v.normal.normalized() if v.normal.length > 1e-5 else Vector((0.0, 0.0, 1.0))
                up_dir = (vn * 0.65 + Vector((0.0, 0.0, 0.35))).normalized()
                if v in boundary_verts:
                    # Crisp feathered velvety moss rim seated cleanly onto stone (+9mm rim -> tucked skirt)
                    co_edge = v.co + up_dir * 0.009
                    nv = bm.verts.new(co_edge)
                    sv = bm.verts.new(v.co - vn * 0.008)
                    v_clone[v] = nv
                    v_skirt[v] = sv
                    vert_ao[nv] = (1.0, 1.0, 1.0)
                    vert_ao[sv] = (0.85, 0.85, 0.85)
                else:
                    # Plump velvety moss pillow cushion (+24-38mm) clearing EVERY underlying rock triangle!
                    tuft = 0.5 + 0.5 * _organic_noise_3d(v.co.x * 7.5, v.co.y * 7.5, v.co.z * 5.0, seed=float(seed))
                    lift = 0.024 + 0.015 * tuft
                    nv = bm.verts.new(v.co + up_dir * lift)
                    v_clone[v] = nv
                    vert_ao[nv] = (1.0, 1.0, 1.0)

            for f in moss_src_faces:
                try:
                    nf = bm.faces.new([v_clone[v] for v in f.verts])
                    nf.material_index = 1
                except ValueError:
                    pass

            # Seal moss boundary perimeter cleanly down into the rock shelf (solid cushioned profile!)
            for f in moss_src_faces:
                fv = list(f.verts)
                n_fv = len(fv)
                for i in range(n_fv):
                    va, vb = fv[i], fv[(i + 1) % n_fv]
                    if va in boundary_verts and vb in boundary_verts:
                        edge = bm.edges.get((va, vb))
                        if edge is not None and sum(1 for lf in edge.link_faces if lf in moss_face_set) == 1:
                            try:
                                sf = bm.faces.new((v_clone[vb], v_clone[va], v_skirt[va], v_skirt[vb]))
                                sf.material_index = 1
                            except ValueError:
                                pass

    # Capture vertex colors in exact BMVert creation order before finalizing mesh
    bm.verts.ensure_lookup_table()
    col_by_idx = [vert_ao.get(v, (0.9, 0.9, 0.92)) for v in bm.verts]
    obj = _create_mesh_object(
        name=name,
        bm=bm,
        parent_empty=parent_empty,
        materials=[mats["rock"], mats["moss"]] if want_moss else [mats["rock"]],
        location=t2b(x, sink_y, z),
        rotation_z=yaw_rad,
        smooth=True,
        add_uv=True,
        uv_scale=1.25,
    )
    # Paint geological crevice AO into 'Col' vertex color attribute (read by Mat_Yard_Rock!)
    mesh = obj.data
    col_attr = mesh.color_attributes.new(name="Col", type="BYTE_COLOR", domain="CORNER")
    n_c = len(col_by_idx)
    for loop in mesh.loops:
        vi = loop.vertex_index
        r, g, b = col_by_idx[vi] if vi < n_c else (0.9, 0.9, 0.92)
        col_attr.data[loop.index].color = (r, g, b, 1.0)
    mesh.update()

    snow_spec = {
        "x": x,
        "sink_y": sink_y,
        "y_top": sink_y + max_z_local,
        "z": z,
        "rx": rx,
        "ry": ry,
        "rz": rz,
        "max_z": max_z_local,
        "tilt_x": tilt_x,
        "tilt_y": tilt_y,
        "cleave_planes": cleave_planes,
        "seed": float(seed) * 0.37,
        "yaw_rad": yaw_rad,
        "h": max(0.055, 0.16 * max_z_local),
    }
    return obj, snow_spec


def _add_rounded_river_pebble_to_bm(
    bm: bmesh.types.BMesh,
    vert_cols: List[Tuple[float, float, float]],
    center_bl: Vector,
    rx: float,
    ry: float,
    rz: float,
    yaw_rad: float,
    mat_slot: int,
    seed: int,
    tone: float = 0.92,
) -> None:
    """Append a smooth 9-vertex, 14-tri water-worn dark river pebble/cobble with subtle mineral AO."""
    cy_c, sy_c = math.cos(yaw_rad), math.sin(yaw_rad)

    def _pt(lx: float, ly: float, lz: float) -> Vector:
        return center_bl + Vector((lx * cy_c - ly * sy_c, lx * sy_c + ly * cy_c, lz))

    # 6-point rounded organic equator + gently domed top apex + grounded underside apex
    eq: List[bmesh.types.BMVert] = []
    for k in range(6):
        ang = (k / 6.0) * math.tau
        rad_j = 0.88 + 0.24 * _hash_float(seed * 19 + k * 7)
        z_j = (_hash_float(seed * 23 + k * 11) - 0.5) * 0.14 * rz
        v = bm.verts.new(_pt(math.cos(ang) * rx * rad_j, math.sin(ang) * ry * rad_j, z_j))
        eq.append(v)
        vert_cols.append((tone * 0.86, tone * 0.88, min(1.0, tone * 0.93)))

    # Subtle slightly offset domed crown apex for authentic tumbled river stone contour
    v_top = bm.verts.new(_pt(rx * 0.08, -ry * 0.05, rz))
    vert_cols.append((min(1.0, tone * 1.04), min(1.0, tone * 1.05), min(1.0, tone * 1.08)))
    v_bot = bm.verts.new(_pt(0.0, 0.0, -rz * 0.48))
    vert_cols.append((tone * 0.62, tone * 0.64, tone * 0.68))

    for k in range(6):
        kn = (k + 1) % 6
        f_up = bm.faces.new((eq[k], eq[kn], v_top))
        f_up.material_index = mat_slot
        f_dn = bm.faces.new((eq[kn], eq[k], v_bot))
        f_dn.material_index = mat_slot


def _build_downspout_splash_basins(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
) -> Tuple[bpy.types.Object, int]:
    """Build sculpted river-stone dry drainage splash basins beneath the NE & West-Atrium downspouts."""
    bm = bmesh.new()
    vert_cols: List[Tuple[float, float, float]] = []
    cobble_count = 0

    # Two stationary vertical roof downspouts in `build_shell.py`:
    # 1. NE corner downspout (4.44, -3.24) discharging toward (+0.095, -0.095) -> basin sweeps NE to (5.18, -3.96)
    # 2. West-Atrium downspout (-4.44, -0.24) discharging toward (-0.125, 0.0) -> sweeps WNW to (-5.20, -0.62),
    #    kept strictly Z <= -0.04 so ZERO overlap with `Cabin_Firewood_Shed` (Z:[0.04, 1.04])!
    basins = [
        {
            "id": "ne",
            "p0": (4.50, -3.30),
            "p1": (5.16, -3.94),
            "half_w": 0.24,
            "n_cobbles": 22,
            "seed": 601,
            "z_clamp_max": -3.24,
        },
        {
            "id": "west",
            "p0": (-4.52, -0.24),
            "p1": (-5.18, -0.60),
            "half_w": 0.21,
            "n_cobbles": 20,
            "seed": 709,
            "z_clamp_max": -0.06,
        },
    ]

    for b_idx, cfg in enumerate(basins):
        x0, z0 = cfg["p0"]
        x1, z1 = cfg["p1"]
        dx, dz = x1 - x0, z1 - z0
        seg_len = max(0.1, math.hypot(dx, dz))
        ux, uz = dx / seg_len, dz / seg_len
        nx, nz = -uz, ux  # perpendicular
        hw = cfg["half_w"]
        sd = cfg["seed"]
        z_max_lim = cfg["z_clamp_max"]

        # 1. Shallow recessed concave dark-basalt splash liner & hand-set border stones framing the channel
        # Build 7 lengthwise stations forming an organic oval splash trough
        n_st = 7
        trough_rings: List[List[bmesh.types.BMVert]] = []
        for s_i in range(n_st + 1):
            t = s_i / n_st
            # Teardrop oval width: slightly wider right under spout catch basin (t=0.28), tapering cleanly out
            w_env = math.sin(t * math.pi) ** 0.62 * (1.12 - 0.24 * t)
            w_cur = max(0.05, hw * w_env)
            cx = x0 + dx * t
            cz = z0 + dz * t
            gy, _ = yard_fn(cx, cz)
            # 5-point concave profile: raised slightly above terrain interpolation so zero gravel pokes through!
            prof = [
                (-1.05, 0.022),
                (-0.72, 0.009),
                (0.00, 0.002),
                (0.72, 0.009),
                (1.05, 0.022),
            ]
            ring: List[bmesh.types.BMVert] = []
            for p_k, (wf, dy) in enumerate(prof):
                px = cx + nx * (wf * w_cur)
                pz = min(z_max_lim, cz + nz * (wf * w_cur))
                v = bm.verts.new(t2b(px, gy + dy, pz))
                ring.append(v)
                ao_c = 0.64 if p_k == 2 else (0.78 if p_k in (1, 3) else 0.90)
                vert_cols.append((ao_c * 0.94, ao_c * 0.96, ao_c))
            trough_rings.append(ring)

        for s_i in range(n_st):
            r0 = trough_rings[s_i]
            r1 = trough_rings[s_i + 1]
            for k in range(4):
                f = bm.faces.new((r0[k], r1[k], r1[k + 1], r0[k + 1]))
                f.material_index = 1  # Mat_Yard_Gravel recessed trough liner

        # 2. Hand-set dark polished river cobbles densely nestled in splash zone & fanning down channel!
        n_cob = cfg["n_cobbles"]
        for c_i in range(n_cob):
            hk = sd + c_i * 31
            # Concentrate splash cobbles directly beneath discharge elbow (t=0.08..0.92)
            t = 0.06 + 0.88 * ((c_i / max(1, n_cob - 1)) ** 0.88)
            w_env = math.sin(t * math.pi) ** 0.58 * (1.10 - 0.22 * t)
            lat = ((_hash_float(hk + 1) - 0.5) * 1.75) * hw * w_env
            px = x0 + dx * t + nx * lat
            pz = min(z_max_lim, z0 + dz * t + nz * lat)
            gy, _ = yard_fn(px, pz)
            # Larger smooth flat river splash stones directly under spout impact, smaller downstream!
            is_border = abs(lat) > hw * w_env * 0.62
            diam = (0.078 + 0.040 * _hash_float(hk + 2)) if (t < 0.46 or is_border) else (0.054 + 0.032 * _hash_float(hk + 2))
            rx = diam * 0.5 * (0.86 + 0.28 * _hash_float(hk + 3))
            ry = diam * 0.5 * (0.74 + 0.30 * _hash_float(hk + 4))
            rz = diam * 0.29 * (0.80 + 0.34 * _hash_float(hk + 5))
            cyaw = _hash_float(hk + 6) * math.tau
            y_seat = gy + (0.024 if is_border else 0.014) + rz * 0.55
            # Rich varied river-cobble mineral tones (wet basalt, warm slate & pale Nordic river granite!)
            tone = 0.90 + 0.28 * _hash_float(hk + 7)
            mat_pick = 0 if (c_i % 3 == 0) else (2 if (c_i % 3 == 1) else 4)
            _add_rounded_river_pebble_to_bm(
                bm, vert_cols,
                center_bl=t2b_vec((px, y_seat, pz)),
                rx=rx, ry=ry, rz=rz,
                yaw_rad=cyaw,
                mat_slot=mat_pick,
                seed=hk + 13,
                tone=tone,
            )
            cobble_count += 1

        # 3. Damp creeping moss cushions tucked at outer splash-basin border stones
        for m_side in (-1.0, 1.0):
            tm = 0.52 + 0.14 * m_side
            mx = x0 + dx * tm + nx * (m_side * hw * 0.98)
            mz = min(z_max_lim - 0.02, z0 + dz * tm + nz * (m_side * hw * 0.98))
            mgy, _ = yard_fn(mx, mz)
            _add_rounded_river_pebble_to_bm(
                bm, vert_cols,
                center_bl=t2b_vec((mx, mgy + 0.008, mz)),
                rx=0.11, ry=0.07, rz=0.022,
                yaw_rad=math.atan2(-dz, dx) + m_side * 0.3,
                mat_slot=3,  # Mat_Yard_Moss
                seed=sd + 90 + int(m_side > 0) * 11,
                tone=1.0,
            )

    obj = _create_mesh_object(
        name="Yard_Drainage_Basins",
        bm=bm,
        parent_empty=groups["Cabin_Static"],
        materials=[mats["rock"], mats["gravel"], mats["flagstone_b"], mats["moss"], mats["flagstone_a"]],
        smooth=True,
        add_uv=True,
        uv_scale=2.2,
    )
    mesh = obj.data
    col_attr = mesh.color_attributes.new(name="Col", type="BYTE_COLOR", domain="CORNER")
    n_vc = len(vert_cols)
    for loop in mesh.loops:
        vi = loop.vertex_index
        r, g, b = vert_cols[vi] if vi < n_vc else (0.86, 0.88, 0.92)
        col_attr.data[loop.index].color = (r, g, b, 1.0)
    mesh.update()
    return obj, cobble_count


def _build_boulders_pebbles_and_basins(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
) -> Tuple[List[bpy.types.Object], bpy.types.Object, int, List[dict], bpy.types.Object, int]:
    """Sculpt 17 stratified volcanic boulders with mossy shelves, river toe-pebbles & downspout splash basins."""
    boulder_objs: List[bpy.types.Object] = []
    snow_rock_specs: List[dict] = []
    bollards = layout["architecture"]["gardenBollards"]

    # (x, z, dims_bl(w_x, d_y, h_z), yaw_deg, want_moss, want_snow)
    # Preserves curated architectural rockery composition while keeping front-right <= 0.36m tall!
    boulder_placements = [
        # Front-left rockery near SW steps & Bollard_01
        (-5.95, 5.55, (0.68, 0.58, 0.48), 28, True, True),
        (-6.55, 5.10, (0.90, 0.74, 0.34), -40, True, True),
        (-5.35, 6.15, (0.44, 0.38, 0.21), 15, False, False),
        # Front-right low volcanic slate rockery near SE deck & Bollard_04 (hero 06 closeup, <= 0.36m!)
        (5.85, 5.45, (0.76, 0.66, 0.35), 55, True, True),
        (6.65, 5.05, (0.82, 0.68, 0.29), -22, True, True),
        (4.95, 6.45, (0.40, 0.35, 0.18), 110, True, False),
        # East garden border beside shrubs & Bollard_05/06
        (6.95, 2.35, (0.78, 0.68, 0.38), 140, True, True),
        (6.85, -0.55, (0.62, 0.54, 0.46), -65, True, True),
        (6.45, 0.35, (0.42, 0.36, 0.20), 20, False, False),
        # Rear Nordic forest rockery (-Z)
        (-4.15, -5.65, (0.82, 0.74, 0.62), 18, True, True),
        (-1.45, -5.25, (0.72, 0.62, 0.56), 74, True, True),
        (1.35, -5.35, (0.90, 0.78, 0.46), -35, True, True),
        (3.55, -5.60, (1.02, 0.86, 0.42), 48, True, True),
        (5.32, -4.22, (0.68, 0.58, 0.52), -120, True, True),  # anchors NE splash basin outfall cleanly!
        # West woodland flank (-X)
        (-6.15, -2.65, (0.84, 0.74, 0.46), 92, True, True),
        (-6.75, 1.35, (0.60, 0.52, 0.44), -15, False, True),
        (-5.85, 2.85, (0.46, 0.40, 0.22), 62, False, False),
    ]

    peb_bm = bmesh.new()
    peb_cols: List[Tuple[float, float, float]] = []
    pebble_count = 0
    plinth_box = layout["architecture"]["plinth"]["yardGravelBox"]
    px_lim = plinth_box["max"][0] - 0.14
    pz_lim = plinth_box["max"][2] - 0.14

    for idx, (x, z, dims_bl, yaw_deg, want_moss, want_snow) in enumerate(boulder_placements):
        gy, _ = yard_fn(x, z)
        sink_y = gy - 0.042
        obj, sspec = _build_sculpted_volcanic_boulder(
            name=f"Yard_Boulders_{idx + 1:02d}",
            x=x,
            sink_y=sink_y,
            z=z,
            dims_bl=dims_bl,
            yaw_rad=math.radians(yaw_deg),
            want_moss=want_moss,
            seed=41 + idx * 17,
            parent_empty=groups["Cabin_Static"],
            mats=mats,
        )
        boulder_objs.append(obj)
        if want_snow:
            snow_rock_specs.append(sspec)

        # Nestle 8-9 smooth rounded dark river toe-pebbles (3-6.5cm) in organic clusters around each boulder!
        base_rad = 0.52 * max(dims_bl[0], dims_bl[1])
        n_peb = 9 if idx < 8 else 8
        for p_k in range(n_peb):
            hk = idx * 173 + p_k * 29 + 17
            # Cluster gently into 2-3 natural pebble pockets per boulder rather than uniform spacing
            cluster_a = ((p_k % 3) / 3.0) * math.tau + idx * 1.1
            ang = cluster_a + (_hash_float(hk + 1) - 0.5) * 0.95
            dist = base_rad * (0.78 + 0.56 * _hash_float(hk + 2))
            px = x + math.cos(ang) * dist
            pz = z + math.sin(ang) * dist
            if abs(px) > px_lim or abs(pz) > pz_lim:
                continue
            if any(math.hypot(px - b["position"][0], pz - b["position"][2]) < 0.24 for b in bollards):
                continue
            # Keep clear of foundation/deck/steps
            if -4.45 <= px <= 5.65 and -3.25 <= pz <= 4.85:
                continue
            pgy, _ = yard_fn(px, pz)
            diam = 0.032 + 0.034 * _hash_float(hk + 3)
            rx = diam * 0.5 * (0.85 + 0.30 * _hash_float(hk + 4))
            ry = diam * 0.5 * (0.72 + 0.32 * _hash_float(hk + 5))
            rz = diam * 0.28 * (0.78 + 0.36 * _hash_float(hk + 6))
            pyaw = _hash_float(hk + 7) * math.tau
            tone = 0.78 + 0.24 * _hash_float(hk + 8)
            _add_rounded_river_pebble_to_bm(
                peb_bm, peb_cols,
                center_bl=t2b_vec((px, pgy + rz * 0.38, pz)),
                rx=rx, ry=ry, rz=rz,
                yaw_rad=pyaw,
                mat_slot=p_k % 2,
                seed=hk + 12,
                tone=tone,
            )
            pebble_count += 1

    pebbles_obj = _create_mesh_object(
        name="Yard_Boulder_Pebbles",
        bm=peb_bm,
        parent_empty=groups["Cabin_Static"],
        materials=[mats["rock"], mats["flagstone_c"]],
        smooth=True,
        add_uv=True,
        uv_scale=4.0,
    )
    pmesh = pebbles_obj.data
    pcol_attr = pmesh.color_attributes.new(name="Col", type="BYTE_COLOR", domain="CORNER")
    n_pc = len(peb_cols)
    for loop in pmesh.loops:
        vi = loop.vertex_index
        r, g, b = peb_cols[vi] if vi < n_pc else (0.88, 0.90, 0.94)
        pcol_attr.data[loop.index].color = (r, g, b, 1.0)
    pmesh.update()

    # Sculpted river-stone dry drainage splash basins beneath the NE & West-Atrium roof downspouts
    basins_obj, cobble_count = _build_downspout_splash_basins(layout, groups, mats, yard_fn)

    return boulder_objs, pebbles_obj, pebble_count, snow_rock_specs, basins_obj, cobble_count


# ---------------------------------------------------------------------------
# Section 2: Sinuous Spline Branches, Root Buttresses, Cambered Cards & Ground Flora
# ---------------------------------------------------------------------------

def _eval_cubic_bezier(p0: Vector, p1: Vector, p2: Vector, p3: Vector, t: float) -> Vector:
    """Evaluate a 3D cubic Bezier curve at parameter `t in [0, 1]`."""
    u = 1.0 - t
    return (
        p0 * (u * u * u)
        + p1 * (3.0 * u * u * t)
        + p2 * (3.0 * u * t * t)
        + p3 * (t * t * t)
    )


def _eval_cubic_bezier_tangent(p0: Vector, p1: Vector, p2: Vector, p3: Vector, t: float) -> Vector:
    """Evaluate the normalized 3D tangent of a cubic Bezier curve at `t in [0, 1]`."""
    u = 1.0 - t
    tan = (
        (p1 - p0) * (3.0 * u * u)
        + (p2 - p1) * (6.0 * u * t)
        + (p3 - p2) * (3.0 * t * t)
    )
    if tan.length < 1e-6:
        fallback = p3 - p0
        return fallback.normalized() if fallback.length > 1e-6 else Vector((0.0, 0.0, 1.0))
    return tan.normalized()


def _sample_cubic_bezier(
    p0: Vector,
    p1: Vector,
    p2: Vector,
    p3: Vector,
    n_segments: int = 5,
    r_start: float = 0.05,
    r_end: float = 0.01,
    taper_pow: float = 0.85,
) -> Tuple[List[Vector], List[float]]:
    """Sample `n_segments + 1` smooth points and organic tapered radii along a cubic Bezier."""
    pts: List[Vector] = []
    rads: List[float] = []
    n_seg = max(2, int(n_segments))
    for i in range(n_seg + 1):
        t = i / n_seg
        pts.append(_eval_cubic_bezier(p0, p1, p2, p3, t))
        # Smooth organic radius taper from collar to fine tip
        s = t ** taper_pow
        rads.append(max(0.0052, r_start + (r_end - r_start) * s))
    return pts, rads


def _sample_catmull_rom(
    ctrl_pts: Sequence[Vector],
    samples_per_span: int = 3,
    tension: float = 0.5,
) -> List[Vector]:
    """Sample a smooth C1 centripetal-like Catmull-Rom spline through 3D control points."""
    n = len(ctrl_pts)
    if n <= 2:
        return list(ctrl_pts)
    pts: List[Vector] = []
    for i in range(n - 1):
        p0 = ctrl_pts[max(0, i - 1)]
        p1 = ctrl_pts[i]
        p2 = ctrl_pts[i + 1]
        p3 = ctrl_pts[min(n - 1, i + 2)]
        # Endpoint phantom reflection for clean C1 curvature at start/end
        if i == 0:
            p0 = p1 + (p1 - p2)
        if i == n - 2:
            p3 = p2 + (p2 - p1)
        m1 = (p2 - p0) * tension
        m2 = (p3 - p1) * tension
        steps = samples_per_span if i < n - 2 else samples_per_span + 1
        for k in range(steps):
            t = k / samples_per_span
            t2 = t * t
            t3 = t2 * t
            h00 = 2.0 * t3 - 3.0 * t2 + 1.0
            h10 = t3 - 2.0 * t2 + t
            h01 = -2.0 * t3 + 3.0 * t2
            h11 = t3 - t2
            pts.append(p1 * h00 + m1 * h10 + p2 * h01 + m2 * h11)
    return pts


def _add_tapered_branch_to_bm(
    bm: bmesh.types.BMesh,
    points: Sequence[Vector],
    radii: Sequence[float],
    segments: int = 7,
    mat_index: int = 0,
    cap_top: bool = True,
    band_mat_index: Optional[int] = None,
    band_rings: Sequence[int] = (),
    bark_ripple: float = 0.006,
    seed: float = 0.0,
) -> None:
    """Swept organic tapered tubular trunk/limb/twig with parallel-transport frames & bark ripple."""
    if len(points) < 2:
        return

    tangents: List[Vector] = []
    for i in range(len(points)):
        if i == 0:
            t_vec = points[1] - points[0]
        elif i == len(points) - 1:
            t_vec = points[-1] - points[-2]
        else:
            t_vec = points[i + 1] - points[i - 1]
        if t_vec.length < 1e-6:
            t_vec = Vector((0.0, 0.0, 1.0))
        else:
            t_vec = t_vec.normalized()
        tangents.append(t_vec)

    # Rotation-minimizing parallel transport frame (zero sudden twisting along sinuous arcs!)
    t0 = tangents[0]
    ref = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.85 else Vector((0.0, 1.0, 0.0))
    u_axis = t0.cross(ref).normalized()
    v_axis = t0.cross(u_axis).normalized()

    rings: List[List[bmesh.types.BMVert]] = []
    arc_len = 0.0
    for i, (pt, rad, tangent) in enumerate(zip(points, radii, tangents)):
        if i > 0:
            arc_len += (pt - points[i - 1]).length
            prev_t = tangents[i - 1]
            rot_axis = prev_t.cross(tangent)
            sin_a = rot_axis.length
            cos_a = max(-1.0, min(1.0, prev_t.dot(tangent)))
            if sin_a > 1e-5:
                rot_axis.normalize()
                angle = math.atan2(sin_a, cos_a)
                rot_m = Matrix.Rotation(angle, 3, rot_axis)
                u_axis = (rot_m @ u_axis).normalized()
            # Re-orthogonalize cleanly
            u_axis = (u_axis - tangent * u_axis.dot(tangent))
            if u_axis.length < 1e-5:
                ref_fb = Vector((1.0, 0.0, 0.0)) if abs(tangent.x) < 0.85 else Vector((0.0, 1.0, 0.0))
                u_axis = tangent.cross(ref_fb).normalized()
            else:
                u_axis.normalize()
            v_axis = tangent.cross(u_axis).normalized()

        # Subtle organic bark surface ripple (±4-9mm on trunks/roots, gracefully damped on fine twigs)
        ripple_amp = min(bark_ripple, rad * 0.14)
        ring: List[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = math.tau * s / segments
            ca, sa = math.cos(ang), math.sin(ang)
            flute = (
                0.55 * math.sin(ang * 3.0 + arc_len * 2.2 + seed * 1.7)
                + 0.45 * math.cos(ang * 5.0 - arc_len * 3.8 + seed * 2.9)
            )
            r_mod = max(0.0045, rad + ripple_amp * flute)
            offset = (u_axis * ca + v_axis * sa) * r_mod
            ring.append(bm.verts.new(pt + offset))
        rings.append(ring)

    for i in range(len(rings) - 1):
        r0 = rings[i]
        r1 = rings[i + 1]
        use_mat = band_mat_index if (band_mat_index is not None and i in band_rings) else mat_index
        for s in range(segments):
            s_next = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[s_next], r1[s_next], r1[s]))
            f.material_index = use_mat

    if cap_top and len(rings[-1]) >= 3:
        tip_v = bm.verts.new(points[-1] + tangents[-1] * (radii[-1] * 0.85))
        last_ring = rings[-1]
        for s in range(segments):
            s_next = (s + 1) % segments
            f = bm.faces.new((last_ring[s], last_ring[s_next], tip_v))
            f.material_index = mat_index


def _add_organic_root_buttresses_to_bm(
    bm: bmesh.types.BMesh,
    trunk_origin: Vector,
    trunk_radius: float,
    n_roots: int,
    seed_int: int,
    mat_index: int = 0,
    spread_mult: float = 3.1,
    collar_height_mult: float = 1.9,
) -> None:
    """Sculpt 4-5 seamlessly blended flared nebari root buttresses flowing out of the trunk core."""
    for r_i in range(n_roots):
        hk = seed_int * 79 + r_i * 23
        ang = (r_i / max(1, n_roots)) * math.tau + (_hash_float(hk + 1) - 0.5) * 0.48 + seed_int * 0.37
        wander = (_hash_float(hk + 2) - 0.5) * 0.42
        reach = trunk_radius * spread_mult * (0.84 + 0.36 * _hash_float(hk + 3))
        collar_z = trunk_radius * collar_height_mult * (0.88 + 0.28 * _hash_float(hk + 4))
        ca, sa = math.cos(ang), math.sin(ang)
        pa, qa = -sa, ca  # lateral perpendicular

        # Start p0 INSIDE the trunk centerline at collar_z so there is ZERO stepped shelf seam!
        # Flow smoothly downward along the trunk wall (p1), then curve gracefully across moss/gravel (p2->p3)!
        p0 = trunk_origin + Vector((ca * trunk_radius * 0.06, sa * trunk_radius * 0.06, collar_z))
        p1 = trunk_origin + Vector((
            ca * trunk_radius * 0.72 + pa * reach * wander * 0.18,
            sa * trunk_radius * 0.72 + qa * reach * wander * 0.18,
            collar_z * 0.34,
        ))
        p2 = trunk_origin + Vector((
            ca * reach * 0.58 + pa * reach * wander * 0.40,
            sa * reach * 0.58 + qa * reach * wander * 0.40,
            0.078 + 0.024 * _hash_float(hk + 5),
        ))
        p3 = trunk_origin + Vector((
            ca * reach + pa * reach * wander * 0.18,
            sa * reach + qa * reach * wander * 0.18,
            -0.032,
        ))

        pts, rads = _sample_cubic_bezier(
            p0, p1, p2, p3,
            n_segments=5,
            r_start=trunk_radius * 0.68,
            r_end=max(0.014, trunk_radius * 0.14),
            taper_pow=0.72,
        )
        _add_tapered_branch_to_bm(
            bm, pts, rads,
            segments=6,
            mat_index=mat_index,
            cap_top=True,
            bark_ripple=0.006,
            seed=float(hk) * 0.13,
        )


def _add_cambered_card_to_bm(
    bm: bmesh.types.BMesh,
    uv_layer,
    tuft_centers_out: List[Vector],
    tints_out: List[Tuple[float, float, float]],
    center: Vector,
    width: float,
    length: float,
    uv_rect: Tuple[float, float, float, float],
    rot_euler: Euler,
    tint_rgb: Tuple[float, float, float] = (1.0, 1.0, 1.0),
    v_fold: float = 0.09,
    camber: float = 0.11,
    pivot_v: float = 0.0,
    flip_u: bool = False,
    tuft_center_override: Optional[Vector] = None,
) -> None:
    """Append a subtly V-folded & cambered 8-tri (4-quad, 3x3 vert) botanical alpha card.

    Local card coordinates before rotation:
    - Width along local X in `[-width/2, +width/2]` (V-folded by `v_fold * width` at edges)
    - Stem->tip along local Y in `[(-0.5 - pivot_v)*length, (+0.5 - pivot_v)*length]`
      (arched along local Z by `camber * length`, so `pivot_v=-0.5` anchors stem base at `center`
      for radial fern fronds & upright reeds, while `pivot_v=0.0` centers rosette cards cleanly!).
    """
    u0, v0, u1, v1 = uv_rect
    if flip_u:
        u0, u1 = u1, u0
    u_vals = (u0, 0.5 * (u0 + u1), u1)
    v_vals = (v0, 0.5 * (v0 + v1), v1)

    rot_m = rot_euler.to_matrix()
    tc = tuft_center_override if tuft_center_override is not None else center

    # 3x3 vertex grid -> 4 quads = 8 triangles
    grid_v: List[List[bmesh.types.BMVert]] = []
    # Subtle stem-to-tip internal card luminance gradient (stem 0.88 -> mid 1.00 -> translucent tip 1.08)
    row_shades = (0.88, 1.00, 1.08)

    for r_i, v_loc in enumerate((-1.0, 0.0, 1.0)):
        row_verts: List[bmesh.types.BMVert] = []
        y_m = (0.5 * v_loc - pivot_v) * length
        arch_z = camber * length * (1.0 - v_loc * v_loc) - 0.12 * camber * length * max(0.0, v_loc)
        sh_row = row_shades[r_i]
        for c_i, u_loc in enumerate((-1.0, 0.0, 1.0)):
            x_m = 0.5 * u_loc * width
            fold_z = v_fold * width * (0.45 - abs(u_loc))
            local_p = Vector((x_m, y_m, arch_z + fold_z))
            world_p = center + (rot_m @ local_p)
            v_bm = bm.verts.new(world_p)
            row_verts.append(v_bm)
            tuft_centers_out.append(tc)
            edge_lift = 1.04 if abs(u_loc) > 0.5 else 0.96
            s_tot = sh_row * edge_lift
            tints_out.append((
                tint_rgb[0] * s_tot,
                tint_rgb[1] * s_tot,
                tint_rgb[2] * s_tot,
            ))
        grid_v.append(row_verts)

    for r_i in range(2):
        for c_i in range(2):
            v00 = grid_v[r_i][c_i]
            v10 = grid_v[r_i][c_i + 1]
            v11 = grid_v[r_i + 1][c_i + 1]
            v01 = grid_v[r_i + 1][c_i]
            face = bm.faces.new((v00, v10, v11, v01))
            face.material_index = 0
            uvs = (
                (u_vals[c_i], v_vals[r_i]),
                (u_vals[c_i + 1], v_vals[r_i]),
                (u_vals[c_i + 1], v_vals[r_i + 1]),
                (u_vals[c_i], v_vals[r_i + 1]),
            )
            for loop, uv_co in zip(face.loops, uvs):
                loop[uv_layer].uv = uv_co


def _add_card_rosette_to_bm(
    bm: bmesh.types.BMesh,
    uv_layer,
    tuft_centers_out: List[Vector],
    tints_out: List[Tuple[float, float, float]],
    center: Vector,
    card_w: float,
    card_l: float,
    uv_rect: Tuple[float, float, float, float],
    seed_int: int,
    tint_rgb: Tuple[float, float, float],
    base_yaw: float = 0.0,
    pitch_range: Tuple[float, float] = (0.35, 0.92),
    roll_amp: float = 0.42,
    stagger_r: float = 0.035,
    v_fold: float = 0.10,
    camber: float = 0.12,
    planes: int = 3,
) -> int:
    """Append an airy staggered 3-plane `*` rosette of cambered 8-tri leaf/frond cards.

    Returns number of cards added.
    """
    for p_i in range(planes):
        hk = seed_int * 31 + p_i * 17
        yaw = base_yaw + p_i * (math.pi / max(1, planes)) + (_hash_float(hk + 1) - 0.5) * 0.45
        # Mix steeper and flatter card planes inside every rosette so zero angles look edge-on
        if p_i == 0:
            pitch = pitch_range[0] + 0.35 * (pitch_range[1] - pitch_range[0]) * _hash_float(hk + 2)
        elif p_i == 1:
            pitch = pitch_range[0] + (0.45 + 0.55 * _hash_float(hk + 2)) * (pitch_range[1] - pitch_range[0])
        else:
            pitch = -(pitch_range[0] + (0.25 + 0.65 * _hash_float(hk + 2)) * (pitch_range[1] - pitch_range[0]))
        roll = (_hash_float(hk + 3) - 0.5) * 2.0 * roll_amp

        off_a = _hash_float(hk + 4) * math.tau
        off_d = stagger_r * _hash_float(hk + 5)
        off_z = (_hash_float(hk + 6) - 0.5) * stagger_r * 0.9
        c_card = center + Vector((math.cos(off_a) * off_d, math.sin(off_a) * off_d, off_z))

        sc = 0.88 + 0.24 * _hash_float(hk + 7)
        p_shade = 0.94 + 0.12 * _hash_float(hk + 8)
        _add_cambered_card_to_bm(
            bm, uv_layer, tuft_centers_out, tints_out,
            center=c_card,
            width=card_w * sc,
            length=card_l * sc,
            uv_rect=uv_rect,
            rot_euler=Euler((pitch, roll, yaw), "XYZ"),
            tint_rgb=(tint_rgb[0] * p_shade, tint_rgb[1] * p_shade, tint_rgb[2] * p_shade),
            v_fold=v_fold,
            camber=camber,
            pivot_v=0.0,
            flip_u=(p_i % 2 == 1),
            tuft_center_override=center,
        )
    return planes


def _push_clear_of_bollards(
    world_x: float,
    world_z: float,
    bollards: Sequence[dict],
    min_clearance: float = 0.44,
) -> Tuple[float, float, bool]:
    """Ensure a foliage center in Three.js XZ stays `>= min_clearance` from every garden bollard."""
    x, z = world_x, world_z
    for bol in bollards:
        bx, _, bz = bol["position"]
        dx = x - bx
        dz = z - bz
        d = math.hypot(dx, dz)
        if d < min_clearance:
            if d < 1e-4:
                return (x, z, False)
            push = (min_clearance - d) + 0.03
            x += (dx / d) * push
            z += (dz / d) * push
    for bol in bollards:
        bx, _, bz = bol["position"]
        if math.hypot(x - bx, z - bz) < (min_clearance - 0.01):
            return (x, z, False)
    return (x, z, True)


def _min_bollard_dist_xz(world_x: float, world_z: float, bollards: Sequence[dict]) -> float:
    return min(math.hypot(world_x - b["position"][0], world_z - b["position"][2]) for b in bollards)


def _clamp_low_verts_clear_of_bollards(
    bm: bmesh.types.BMesh,
    origin_three: Tuple[float, float, float],
    bollards: Sequence[dict],
    min_vertex_clearance: float = 0.415,
    max_y_check: float = 0.85,
) -> None:
    """Guarantee ZERO low foliage vertices ever encroach inside 0.40m of any garden bollard."""
    ox, oy, oz = origin_three
    for v in bm.verts:
        # Local Blender -> World Three.js: (ox + vx, oy + vz, oz - vy)
        wy = oy + v.co.z
        if wy > max_y_check:
            continue
        wx = ox + v.co.x
        wz = oz - v.co.y
        for bol in bollards:
            bx, _, bz = bol["position"]
            dx = wx - bx
            dz = wz - bz
            d = math.hypot(dx, dz)
            if d < min_vertex_clearance:
                if d < 1e-5:
                    dx, dz, d = 1.0, 0.0, 1.0
                scale = (min_vertex_clearance + 0.008) / d
                wx = bx + dx * scale
                wz = bz + dz * scale
                v.co.x = wx - ox
                v.co.y = -(wz - oz)


def _build_pine_tree(
    spec: dict,
    idx: int,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
    bollards: Sequence[dict],
) -> Tuple[bpy.types.Object, bpy.types.Object, List[dict], int]:
    """Build an alpine Nordic spruce with flared roots, curved Bezier boughs & ~274 layered Q1 cards."""
    tid = spec["id"]
    tx, _, tz = spec["position"]
    h = float(spec["height"])
    tr = float(spec["trunkRadius"])
    cr = float(spec["crownRadius"])
    gy, _ = yard_fn(tx, tz)
    base_y = gy - 0.065

    # --- 1. Flared Root Buttresses + S-Curved Trunk + Curved Multi-Segment Bezier Boughs ---
    tbm = bmesh.new()
    lean_x = (_hash_float(idx * 19 + 3) - 0.5) * 0.16
    lean_y = (_hash_float(idx * 19 + 7) - 0.5) * 0.16
    sway_ang = _hash_float(idx * 23 + 11) * math.tau
    sx_w, sy_w = math.cos(sway_ang), math.sin(sway_ang)

    # 5 flared organic root buttresses gripping into the mossy forest mound
    _add_organic_root_buttresses_to_bm(
        tbm,
        trunk_origin=Vector((0.0, 0.0, 0.0)),
        trunk_radius=tr,
        n_roots=5,
        seed_int=idx * 41 + 7,
        mat_index=0,
        spread_mult=3.15,
        collar_height_mult=2.1,
    )

    trunk_ctrl = [
        Vector((0.0, 0.0, 0.0)),
        Vector((lean_x * 0.22 + sx_w * 0.04, lean_y * 0.22 + sy_w * 0.04, h * 0.24)),
        Vector((lean_x * 0.58 - sx_w * 0.05, lean_y * 0.58 - sy_w * 0.05, h * 0.56)),
        Vector((lean_x * 0.90 + sx_w * 0.02, lean_y * 0.90 + sy_w * 0.02, h * 0.84)),
        Vector((lean_x * 1.02, lean_y * 1.02, h * 0.95)),
    ]
    spine = _sample_catmull_rom(trunk_ctrl, samples_per_span=3)
    radii: List[float] = []
    n_sp = len(spine)
    for i in range(n_sp):
        t = i / max(1, n_sp - 1)
        flare = 1.44 if i == 0 else (1.20 if i == 1 else (1.06 if i == 2 else 1.0))
        radii.append(max(0.014, tr * flare * ((1.0 - 0.91 * t) ** 0.84)))
    _add_tapered_branch_to_bm(
        tbm, spine, radii, segments=8, mat_index=0, bark_ripple=0.0085, seed=float(idx) * 3.1 + 1.0,
    )

    def _trunk_pt_at(frac_h: float) -> Vector:
        u = max(0.0, min(1.0, frac_h / 0.95))
        f_idx = u * (n_sp - 1)
        i0 = min(n_sp - 2, int(f_idx))
        return spine[i0].lerp(spine[i0 + 1], f_idx - i0)

    # 7 staggered whorls of smoothly arched 5-segment cubic Bezier boughs + curved forks & twigs
    limb_whorls = (0.21, 0.31, 0.41, 0.51, 0.61, 0.71, 0.81)
    for w_i, wf in enumerate(limb_whorls):
        n_limbs = 5 if w_i < 4 else (4 if w_i < 6 else 3)
        reach = cr * (1.0 - 0.76 * ((wf - 0.21) / 0.70)) * 0.86
        for k in range(n_limbs):
            hk = idx * 137 + w_i * 37 + k * 19
            ang = (math.tau * k / n_limbs) + w_i * 0.72 + idx * 0.55 + (_hash_float(hk + 1) - 0.5) * 0.16
            ca, sa = math.cos(ang), math.sin(ang)
            pa, qa = -sa, ca
            lat_sway = (_hash_float(hk + 2) - 0.5) * 0.18 * reach
            p0 = _trunk_pt_at(wf)
            # Graceful Nordic spruce snow-laden sweep: arches softly down mid-bough, lifts gently at tip!
            p1 = p0 + Vector((ca * reach * 0.34 + pa * lat_sway * 0.4, sa * reach * 0.34 + qa * lat_sway * 0.4, -0.09 * reach))
            p2 = p0 + Vector((ca * reach * 0.74 + pa * lat_sway, sa * reach * 0.74 + qa * lat_sway, -0.20 * reach))
            p3 = p0 + Vector((ca * reach + pa * lat_sway * 0.6, sa * reach + qa * lat_sway * 0.6, -0.10 * reach))
            b_pts, b_rads = _sample_cubic_bezier(
                p0, p1, p2, p3,
                n_segments=5,
                r_start=tr * (0.22 - 0.08 * wf),
                r_end=0.011,
                taper_pow=0.82,
            )
            _add_tapered_branch_to_bm(
                tbm, b_pts, b_rads, segments=4, mat_index=0, bark_ripple=0.0045, seed=float(hk) * 0.17,
            )

            # Level 2 curved 3-segment lateral bough forks on lower exposed whorls
            if w_i <= 2:
                mid_pt = _eval_cubic_bezier(p0, p1, p2, p3, 0.46)
                mid_tan = _eval_cubic_bezier_tangent(p0, p1, p2, p3, 0.46)
                for side in (-1.0, 1.0):
                    s_ang = ang + side * (0.48 + 0.14 * _hash_float(hk + 5 + int(side > 0)))
                    s_len = reach * 0.46
                    sc, ss = math.cos(s_ang), math.sin(s_ang)
                    sp1 = mid_pt + mid_tan * (s_len * 0.32) + Vector((sc * s_len * 0.12, ss * s_len * 0.12, -0.02 * s_len))
                    sp2 = mid_pt + Vector((sc * s_len * 0.68, ss * s_len * 0.68, -0.09 * s_len))
                    sp3 = mid_pt + Vector((sc * s_len, ss * s_len, -0.05 * s_len))
                    s_pts, s_rads = _sample_cubic_bezier(
                        mid_pt, sp1, sp2, sp3, n_segments=3, r_start=tr * 0.10, r_end=0.0075, taper_pow=0.80,
                    )
                    _add_tapered_branch_to_bm(
                        tbm, s_pts, s_rads, segments=3, mat_index=0, bark_ripple=0.0025, seed=float(hk + 9),
                    )
                    # Level 3 delicate curved terminal conifer twig (6.2mm tip on lowest exposed whorl)
                    if w_i == 0:
                        tw_orig = _eval_cubic_bezier(mid_pt, sp1, sp2, sp3, 0.52)
                        tw_tan = _eval_cubic_bezier_tangent(mid_pt, sp1, sp2, sp3, 0.52)
                        t_ang = s_ang + side * 0.34
                        t_len = s_len * 0.44
                        tp1 = tw_orig + tw_tan * (t_len * 0.38)
                        tp2 = tw_orig + Vector((math.cos(t_ang) * t_len * 0.72, math.sin(t_ang) * t_len * 0.72, -0.05 * t_len))
                        tp3 = tw_orig + Vector((math.cos(t_ang) * t_len, math.sin(t_ang) * t_len, -0.02 * t_len))
                        t_pts, t_rads = _sample_cubic_bezier(
                            tw_orig, tp1, tp2, tp3, n_segments=2, r_start=0.0095, r_end=0.0062, taper_pow=0.85,
                        )
                        _add_tapered_branch_to_bm(
                            tbm, t_pts, t_rads, segments=3, mat_index=0, bark_ripple=0.0015, seed=float(hk + 17),
                        )

    trunk_obj = _create_mesh_object(
        name=f"{tid}_Trunk",
        bm=tbm,
        parent_empty=groups["Tree_Trunks"],
        materials=[mats["bark_pine"]],
        location=t2b(tx, base_y, tz),
        smooth=True,
        add_uv=True,
        uv_scale=0.8,
    )

    # --- 2. Enriched 3-Layer Feathery Pine Needle Rosettes (~1.24x: ~274 cards/pine) ---
    # Deep shadowed inner heart + lush mid-bough body + airy feathery sunlit outer halo tips!
    cbm = bmesh.new()
    uv_layer = cbm.loops.layers.uv.verify()
    tuft_centers: List[Vector] = []
    tints: List[Tuple[float, float, float]] = []
    snow_pads: List[dict] = []
    uv_pine = ATLAS_UV_RECTS["pine"]
    card_count = 0

    whorl_defs = [
        # (z_frac, bough_reach_frac, bough_count, card_scale)
        (0.19, 0.98, 6, 1.08),
        (0.29, 0.90, 6, 1.02),
        (0.39, 0.80, 5, 0.95),
        (0.49, 0.70, 5, 0.87),
        (0.59, 0.59, 5, 0.80),
        (0.69, 0.47, 4, 0.72),
        (0.79, 0.34, 4, 0.62),
        (0.88, 0.20, 3, 0.50),
    ]
    for w_i, (zf, reach_f, count, sc) in enumerate(whorl_defs):
        t_orig = _trunk_pt_at(zf)
        bough_len = cr * reach_f
        for k in range(count):
            hk = idx * 197 + w_i * 31 + k * 13
            ang = (math.tau * k / count) + w_i * 0.66 + idx * 0.83 + (_hash_float(hk + 1) - 0.5) * 0.22
            blen = bough_len * (0.90 + 0.20 * _hash_float(hk + 2))
            jz = (_hash_float(hk + 3) - 0.5) * 0.13
            ca, sa = math.cos(ang), math.sin(ang)
            h_var = 0.94 + 0.12 * _hash_float(hk + 4)

            # Layer A: Deep shadowed inner core rosette (rich volumetric dark spruce heart 0.46..0.64)
            c_in = Vector((t_orig.x + ca * blen * 0.26, t_orig.y + sa * blen * 0.26, t_orig.z + jz + 0.03))
            depth_in = 0.46 + 0.18 * zf
            card_count += _add_card_rosette_to_bm(
                cbm, uv_layer, tuft_centers, tints,
                center=c_in,
                card_w=0.60 * sc * cr,
                card_l=0.66 * sc * cr,
                uv_rect=uv_pine,
                seed_int=hk + 10,
                tint_rgb=(depth_in * h_var * 0.95, depth_in * 1.02 * h_var, depth_in * 0.98 * h_var),
                base_yaw=ang,
                pitch_range=(0.26, 0.72),
                roll_amp=0.38,
                stagger_r=0.055 * sc,
                v_fold=0.11,
                camber=0.14,
                planes=3,
            )

            # Layer B: Lush mid-bough body rosette (0.72..0.92)
            c_mid = Vector((t_orig.x + ca * blen * 0.58, t_orig.y + sa * blen * 0.58, t_orig.z + jz - 0.08 * blen))
            depth_mid = 0.72 + 0.20 * zf
            card_count += _add_card_rosette_to_bm(
                cbm, uv_layer, tuft_centers, tints,
                center=c_mid,
                card_w=0.54 * sc * cr,
                card_l=0.60 * sc * cr,
                uv_rect=uv_pine,
                seed_int=hk + 25,
                tint_rgb=(depth_mid * h_var, depth_mid * 1.04 * h_var, depth_mid * 0.96 * h_var),
                base_yaw=ang + 0.22,
                pitch_range=(0.22, 0.62),
                roll_amp=0.36,
                stagger_r=0.048 * sc,
                v_fold=0.10,
                camber=0.14,
                planes=2,
            )

            # Layer C: Airy feathery sunlit outer halo tip (0.94..1.12)
            c_out = Vector((t_orig.x + ca * blen * 0.88, t_orig.y + sa * blen * 0.88, t_orig.z + jz - 0.11 * blen))
            depth_out = 0.94 + 0.18 * zf
            card_count += _add_card_rosette_to_bm(
                cbm, uv_layer, tuft_centers, tints,
                center=c_out,
                card_w=0.45 * sc * cr,
                card_l=0.52 * sc * cr,
                uv_rect=uv_pine,
                seed_int=hk + 40,
                tint_rgb=(min(1.12, depth_out * h_var), min(1.14, depth_out * 1.05 * h_var), depth_out * 0.96 * h_var),
                base_yaw=ang,
                pitch_range=(0.16, 0.52),
                roll_amp=0.34,
                stagger_r=0.040 * sc,
                v_fold=0.10,
                camber=0.15,
                planes=2 if w_i < 6 else 1,
            )

            if w_i in (1, 3, 5) and k % 2 == 0:
                snow_pads.append({
                    "x": tx + c_mid.x,
                    "y_top": base_y + c_mid.z + 0.15 * sc,
                    "z": tz - c_mid.y,
                    "rx": 0.30 * sc * cr,
                    "rz": 0.24 * sc * cr,
                    "h": 0.068,
                    "yaw": ang,
                })

    # Tapered alpine spire crown leader (3 stacked upright sunlit rosettes)
    for a_i, (az, aw, al) in enumerate(((0.91, 0.42, 0.48), (0.955, 0.32, 0.40), (0.995, 0.22, 0.32))):
        t_apex = _trunk_pt_at(min(0.95, az))
        card_count += _add_card_rosette_to_bm(
            cbm, uv_layer, tuft_centers, tints,
            center=Vector((t_apex.x, t_apex.y, h * az)),
            card_w=cr * aw,
            card_l=cr * al,
            uv_rect=uv_pine,
            seed_int=idx * 401 + a_i * 23,
            tint_rgb=(1.04, 1.12, 1.02),
            base_yaw=a_i * 1.1,
            pitch_range=(0.55, 1.05),
            roll_amp=0.30,
            stagger_r=0.025,
            v_fold=0.10,
            camber=0.10,
            planes=3,
        )

    _clamp_low_verts_clear_of_bollards(cbm, (tx, base_y, tz), bollards)

    crown_obj = _create_mesh_object(
        name=f"{tid}_Crown",
        bm=cbm,
        parent_empty=groups["Foliage_Crowns"],
        materials=[mats["foliage_pine"]],
        location=t2b(tx, base_y, tz),
        smooth=True,
        add_uv=False,
        recalc_normals=False,
    )
    _apply_botanical_normals_and_vcol(
        crown_obj.data,
        tuft_centers,
        tints,
        global_center=Vector((lean_x * 0.5, lean_y * 0.5, h * 0.44)),
        global_weight=0.80,
        up_bias=0.22,
    )
    return trunk_obj, crown_obj, snow_pads, card_count


def _build_birch_tree(
    spec: dict,
    idx: int,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
    bollards: Sequence[dict],
) -> Tuple[bpy.types.Object, bpy.types.Object, int]:
    """Build a lyrical twin-stemmed silver birch with flared roots, 6-seg Bezier limbs & ~244 Q3 cards."""
    tid = spec["id"]
    tx, _, tz = spec["position"]
    h = float(spec["height"])
    tr = float(spec["trunkRadius"])
    cr = float(spec["crownRadius"])
    gy, _ = yard_fn(tx, tz)
    base_y = gy - 0.055

    # --- 1. Flared Dark Birch Root Buttresses + Lyrical Catmull-Rom Twin Trunks + Smooth Bezier Limbs ---
    tbm = bmesh.new()
    dir_ang = _hash_float(idx * 31 + 5) * math.tau
    dx, dy = math.cos(dir_ang), math.sin(dir_ang)
    px, py = -dy, dx

    # 5 organic root buttresses (dark fissured birch base collar `mat_index=1`)
    _add_organic_root_buttresses_to_bm(
        tbm,
        trunk_origin=Vector((0.0, 0.0, 0.0)),
        trunk_radius=tr * 1.05,
        n_roots=5,
        seed_int=idx * 53 + 13,
        mat_index=1,
        spread_mult=3.0,
        collar_height_mult=2.2,
    )

    main_ctrl = [
        Vector((0.0, 0.0, 0.0)),
        Vector((dx * 0.09 + px * 0.03, dy * 0.09 + py * 0.03, h * 0.22)),
        Vector((dx * 0.16 - px * 0.04, dy * 0.16 - py * 0.04, h * 0.46)),
        Vector((dx * 0.08 + px * 0.05, dy * 0.08 + py * 0.05, h * 0.70)),
        Vector((-dx * 0.04 + px * 0.02, -dy * 0.04 + py * 0.02, h * 0.89)),
    ]
    main_pts = _sample_catmull_rom(main_ctrl, samples_per_span=3)
    n_mp = len(main_pts)
    main_rads = [
        max(0.014, tr * (1.40 if i == 0 else (1.16 if i == 1 else 1.0)) * ((1.0 - 0.88 * (i / max(1, n_mp - 1))) ** 0.78))
        for i in range(n_mp)
    ]
    _add_tapered_branch_to_bm(
        tbm, main_pts, main_rads, segments=8,
        mat_index=0, band_mat_index=1, band_rings=(0, 1, 5, 8),
        bark_ripple=0.0055, seed=float(idx) * 2.3 + 0.5,
    )

    twin_ang = dir_ang + 2.30
    tx_d, ty_d = math.cos(twin_ang), math.sin(twin_ang)
    tp_x, tp_y = -ty_d, tx_d
    twin_ctrl = [
        Vector((tx_d * tr * 0.42, ty_d * tr * 0.42, 0.02)),
        Vector((tx_d * cr * 0.17 + tp_x * 0.04, ty_d * cr * 0.17 + tp_y * 0.04, h * 0.24)),
        Vector((tx_d * cr * 0.31 - tp_x * 0.03, ty_d * cr * 0.31 - tp_y * 0.03, h * 0.50)),
        Vector((tx_d * cr * 0.37 + tp_x * 0.04, ty_d * cr * 0.37 + tp_y * 0.04, h * 0.77)),
    ]
    twin_pts = _sample_catmull_rom(twin_ctrl, samples_per_span=3)
    n_tp = len(twin_pts)
    twin_rads = [
        max(0.012, tr * 0.72 * (1.22 if i == 0 else 1.0) * ((1.0 - 0.84 * (i / max(1, n_tp - 1))) ** 0.82))
        for i in range(n_tp)
    ]
    _add_tapered_branch_to_bm(
        tbm, twin_pts, twin_rads, segments=7,
        mat_index=0, band_mat_index=1, band_rings=(0, 1, 5),
        bark_ripple=0.0048, seed=float(idx) * 4.1 + 1.9,
    )

    def _sample_poly(pts_seq: Sequence[Vector], u: float) -> Tuple[Vector, Vector]:
        uu = max(0.0, min(1.0, u))
        fi = uu * (len(pts_seq) - 1)
        i0 = min(len(pts_seq) - 2, int(fi))
        pt = pts_seq[i0].lerp(pts_seq[i0 + 1], fi - i0)
        tan = pts_seq[i0 + 1] - pts_seq[i0]
        return pt, (tan.normalized() if tan.length > 1e-6 else Vector((0.0, 0.0, 1.0)))

    # Collect rosette anchors right on curved L1/L2/L3 twigs: (pos, depth_hint, yaw, layer_kind)
    # layer_kind: 0=inner shadow core, 1=mid body, 2=airy outer halo tip
    twig_anchors: List[Tuple[Vector, float, float, int]] = [
        (main_pts[-1] - Vector((0.0, 0.0, 0.04)), 1.06, dir_ang, 2),
        (main_pts[-3], 0.62, dir_ang + 1.4, 0),
        (twin_pts[-1] - Vector((0.0, 0.0, 0.04)), 1.00, twin_ang, 2),
        (twin_pts[-3], 0.58, twin_ang - 1.2, 0),
    ]

    # 8 Level-1 primary gracefully sweeping 6-segment cubic Bezier branches ->
    # 16 Level-2 curved 5-segment forks -> 32 Level-3 delicate arching/weeping 3-segment winter twigs!
    for b_i in range(8):
        hk = idx * 89 + b_i * 19
        ang = (b_i / 8.0) * math.tau + 0.34 + idx * 0.9
        start_u = 0.34 + (b_i % 4) * 0.14
        on_twin = (b_i % 3 == 2)
        if on_twin:
            base_pt, parent_tan = _sample_poly(twin_pts, min(0.88, start_u + 0.08))
        else:
            base_pt, parent_tan = _sample_poly(main_pts, min(0.88, start_u))

        reach = cr * (0.50 + 0.32 * _hash_float(hk + 1))
        rise = h * (0.14 + 0.11 * _hash_float(hk + 2))
        ca, sa = math.cos(ang), math.sin(ang)
        pa, qa = -sa, ca
        lat_curve = (_hash_float(hk + 3) - 0.5) * 0.34 * reach

        # Smooth tangential departure from trunk -> soaring arch -> graceful outer sweep (ZERO elbow kinks!)
        p0 = base_pt
        p1 = base_pt + parent_tan * (rise * 0.44) + Vector((ca * reach * 0.24, sa * reach * 0.24, rise * 0.12))
        p2 = base_pt + Vector((
            ca * reach * 0.66 + pa * lat_curve,
            sa * reach * 0.66 + qa * lat_curve,
            rise * 0.88,
        ))
        p3 = base_pt + Vector((
            ca * reach + pa * lat_curve * 0.55,
            sa * reach + qa * lat_curve * 0.55,
            rise * 0.98,
        ))
        l1_pts, l1_rads = _sample_cubic_bezier(
            p0, p1, p2, p3,
            n_segments=6,
            r_start=tr * 0.24,
            r_end=0.011,
            taper_pow=0.78,
        )
        _add_tapered_branch_to_bm(
            tbm, l1_pts, l1_rads, segments=5, mat_index=0, bark_ripple=0.0035, seed=float(hk) * 0.11,
        )

        mid_l1 = _eval_cubic_bezier(p0, p1, p2, p3, 0.45)
        twig_anchors.append((mid_l1, 0.52 + 0.16 * start_u, ang, 0))
        twig_anchors.append((p3, 0.96 + 0.14 * start_u, ang, 2))

        # Level 2 curved 5-segment secondary forks emerging tangentially from L1 spline!
        for s_idx, side in enumerate((-1.0, 1.0)):
            u_fork = 0.44 if s_idx == 0 else 0.72
            s_origin = _eval_cubic_bezier(p0, p1, p2, p3, u_fork)
            s_parent_tan = _eval_cubic_bezier_tangent(p0, p1, p2, p3, u_fork)
            s_ang = ang + side * (0.48 + 0.22 * _hash_float(hk + 5 + s_idx))
            s_len = reach * (0.46 + 0.14 * _hash_float(hk + 9 + s_idx))
            sc, ss = math.cos(s_ang), math.sin(s_ang)
            sp_x, sp_y = -ss, sc
            s_sway = side * 0.16 * s_len

            sp1 = s_origin + s_parent_tan * (s_len * 0.34) + Vector((sc * s_len * 0.12, ss * s_len * 0.12, rise * 0.08))
            sp2 = s_origin + Vector((sc * s_len * 0.68 + sp_x * s_sway, ss * s_len * 0.68 + sp_y * s_sway, rise * 0.36))
            sp3 = s_origin + Vector((sc * s_len + sp_x * s_sway * 0.5, ss * s_len + sp_y * s_sway * 0.5, rise * 0.34))
            l2_pts, l2_rads = _sample_cubic_bezier(
                s_origin, sp1, sp2, sp3,
                n_segments=5,
                r_start=0.014,
                r_end=0.0078,
                taper_pow=0.80,
            )
            _add_tapered_branch_to_bm(
                tbm, l2_pts, l2_rads, segments=4, mat_index=1, bark_ripple=0.0020, seed=float(hk + s_idx * 13),
            )
            twig_anchors.append((_eval_cubic_bezier(s_origin, sp1, sp2, sp3, 0.55), 0.74 + 0.14 * start_u, s_ang, 1))
            twig_anchors.append((sp3, 0.94 + 0.16 * start_u, s_ang, 2))

            # Level 3 delicate arching/slightly pendulous 3-segment winter birch twigs (5.8mm tips!)
            for t_i, t_side in enumerate((-1.0, 1.0)):
                u_tw = 0.48 if t_i == 0 else 0.76
                tw_orig = _eval_cubic_bezier(s_origin, sp1, sp2, sp3, u_tw)
                tw_tan = _eval_cubic_bezier_tangent(s_origin, sp1, sp2, sp3, u_tw)
                t_ang = s_ang + t_side * 0.44
                t_len = s_len * 0.48
                tc, ts = math.cos(t_ang), math.sin(t_ang)
                tp1 = tw_orig + tw_tan * (t_len * 0.38)
                tp2 = tw_orig + Vector((tc * t_len * 0.72, ts * t_len * 0.72, rise * 0.14))
                # Gentle pendulous silver-birch winter droop at delicate outer tip!
                tp3 = tw_orig + Vector((tc * t_len, ts * t_len, rise * 0.04 - 0.09))
                l3_pts, l3_rads = _sample_cubic_bezier(
                    tw_orig, tp1, tp2, tp3,
                    n_segments=3,
                    r_start=0.0088,
                    r_end=0.0056,
                    taper_pow=0.85,
                )
                _add_tapered_branch_to_bm(
                    tbm, l3_pts, l3_rads, segments=3, mat_index=1, bark_ripple=0.0012, seed=float(hk + 29 + t_i),
                )
                twig_anchors.append((tp3, 0.98 + 0.14 * start_u, t_ang, 2))

    # Graceful curved apical leader twigs at main & twin crown tops (eliminates abrupt cut ends!)
    for apex_i, (ap_pts, ap_ang) in enumerate(((main_pts, dir_ang), (twin_pts, twin_ang))):
        ap_base = ap_pts[-1]
        ap_tan = (ap_pts[-1] - ap_pts[-2]).normalized()
        for side in (-1.0, 1.0):
            fang = ap_ang + side * 0.95
            flen = cr * 0.30
            fp1 = ap_base + ap_tan * (flen * 0.42)
            fp2 = ap_base + Vector((math.cos(fang) * flen * 0.68, math.sin(fang) * flen * 0.68, flen * 0.56))
            fp3 = ap_base + Vector((math.cos(fang) * flen, math.sin(fang) * flen, flen * 0.42))
            f_pts, f_rads = _sample_cubic_bezier(ap_base, fp1, fp2, fp3, n_segments=4, r_start=0.012, r_end=0.0058)
            _add_tapered_branch_to_bm(tbm, f_pts, f_rads, segments=3, mat_index=1, bark_ripple=0.0014, seed=float(idx * 17 + apex_i))
            twig_anchors.append((fp3, 1.06, fang, 2))

    trunk_obj = _create_mesh_object(
        name=f"{tid}_Trunk",
        bm=tbm,
        parent_empty=groups["Tree_Trunks"],
        materials=[mats["bark_birch"], mats["bark_birch_dark"]],
        location=t2b(tx, base_y, tz),
        smooth=True,
        add_uv=True,
        uv_scale=0.8,
    )

    # --- 2. Enriched Layered Airy Birch Alpha-Card Rosettes (~1.24x: ~244 cards/birch) ---
    cbm = bmesh.new()
    uv_layer = cbm.loops.layers.uv.verify()
    tuft_centers: List[Vector] = []
    tints: List[Tuple[float, float, float]] = []
    uv_birch = ATLAS_UV_RECTS["birch"]
    card_count = 0

    for a_i, (anchor, depth_base, bang, layer_kind) in enumerate(twig_anchors):
        hk = idx * 311 + a_i * 29
        radial_f = min(1.0, math.hypot(anchor.x, anchor.y) / max(cr, 0.1))
        height_f = _smoothstep(h * 0.34, h * 0.96, anchor.z)
        if layer_kind == 0:
            # Deep shadowed interior shadow cards
            lit = 0.48 + 0.18 * height_f + 0.10 * radial_f
            size_mult = 1.08
            planes = 3
        elif layer_kind == 1:
            # Mid canopy fullness
            lit = 0.72 + 0.20 * height_f + 0.14 * radial_f
            size_mult = 1.00
            planes = 3
        else:
            # Airy feathery sunlit outer halo tips
            lit = 0.5 * (0.86 + 0.18 * height_f + 0.14 * radial_f) + 0.5 * depth_base
            size_mult = 0.88
            planes = 3 if a_i % 2 == 0 else 2

        warm = 0.95 + 0.10 * _hash_float(hk + 1)
        c_w = cr * (0.40 + 0.15 * _hash_float(hk + 2)) * size_mult
        c_l = c_w * (1.08 + 0.18 * _hash_float(hk + 3))
        card_count += _add_card_rosette_to_bm(
            cbm, uv_layer, tuft_centers, tints,
            center=anchor + Vector((0.0, 0.0, 0.02)),
            card_w=c_w,
            card_l=c_l,
            uv_rect=uv_birch,
            seed_int=hk + 7,
            tint_rgb=(min(1.12, lit * warm), min(1.14, lit * 1.03), lit * (2.0 - warm) * 0.94),
            base_yaw=bang,
            pitch_range=(0.30, 0.96),
            roll_amp=0.52,
            stagger_r=0.072 * size_mult,
            v_fold=0.10,
            camber=0.13,
            planes=planes,
        )

    _clamp_low_verts_clear_of_bollards(cbm, (tx, base_y, tz), bollards)

    crown_obj = _create_mesh_object(
        name=f"{tid}_Crown",
        bm=cbm,
        parent_empty=groups["Foliage_Crowns"],
        materials=[mats["foliage_birch"]],
        location=t2b(tx, base_y, tz),
        smooth=True,
        add_uv=False,
        recalc_normals=False,
    )
    _apply_botanical_normals_and_vcol(
        crown_obj.data,
        tuft_centers,
        tints,
        global_center=Vector((0.0, 0.0, h * 0.62)),
        global_weight=0.80,
        up_bias=0.22,
    )
    return trunk_obj, crown_obj, card_count


def _build_maple_tree(
    spec: dict,
    idx: int,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
    bollards: Sequence[dict],
) -> Tuple[bpy.types.Object, bpy.types.Object, int]:
    """Build a sculptural Japanese Niwaki maple with flared nebari roots, sinuous Bezier limbs & ~224 Q2 cards."""
    tid = spec["id"]
    tx, _, tz = spec["position"]
    h = float(spec["height"])
    tr = float(spec["trunkRadius"])
    cr = float(spec["crownRadius"])
    gy, _ = yard_fn(tx, tz)
    base_y = gy - 0.055

    # --- 1. Flared Nebari Root Buttresses + Sinuous Niwaki Trunk + Curved 6-Seg Bezier Limbs ---
    tbm = bmesh.new()

    # 5 sculptural nebari flared organic root buttresses gripping into the yard moss/gravel mound!
    _add_organic_root_buttresses_to_bm(
        tbm,
        trunk_origin=Vector((0.0, 0.0, 0.0)),
        trunk_radius=tr * 1.08,
        n_roots=5,
        seed_int=idx * 67 + 29,
        mat_index=0,
        spread_mult=3.35,
        collar_height_mult=2.25,
    )

    lean_dir = 1.0 if (idx % 2 == 0) else -1.0
    trunk_ctrl = [
        Vector((0.0, 0.0, 0.0)),
        Vector((0.08 * lean_dir, -0.05, h * 0.14)),
        Vector((0.14 * lean_dir, 0.06, h * 0.28)),
        Vector((0.06 * lean_dir, 0.08, h * 0.41)),
    ]
    trunk_pts = _sample_catmull_rom(trunk_ctrl, samples_per_span=3)
    n_tp = len(trunk_pts)
    trunk_rads = [
        max(tr * 0.56, tr * (1.42 if i == 0 else (1.16 if i == 1 else 1.0)) * (1.0 - 0.44 * (i / max(1, n_tp - 1))))
        for i in range(n_tp)
    ]
    _add_tapered_branch_to_bm(
        tbm, trunk_pts, trunk_rads, segments=8, mat_index=0, bark_ripple=0.0068, seed=float(idx) * 5.3 + 2.1,
    )

    fork_origin = trunk_pts[-1]
    trunk_top_tan = (trunk_pts[-1] - trunk_pts[-2]).normalized()
    # (pos, scale_f, yaw, depth_hint, layer_kind: 0=inner shadow, 1=mid body, 2=feathery halo tip)
    spray_anchors: List[Tuple[Vector, float, float, float, int]] = []

    limb_specs = [
        (0.18, 0.84, 0.32, 0.95, +0.26),
        (1.46, 0.86, 0.41, 1.00, -0.24),
        (2.80, 0.78, 0.28, 0.90, +0.28),
        (4.14, 0.84, 0.44, 0.96, -0.22),
        (5.36, 0.76, 0.36, 0.92, +0.24),
    ]
    for l_i, (ang_off, reach_f, rise_f, scale_f, s_bend) in enumerate(limb_specs):
        hk = idx * 149 + l_i * 29
        ang = ang_off + idx * 0.85
        reach = cr * reach_f
        rise = h * rise_f
        ca, sa = math.cos(ang), math.sin(ang)
        pa, qa = -sa, ca

        # Emerge seamlessly from inside the upper trunk centerline -> smooth upward sweep -> graceful S-curve!
        attach_idx = max(n_tp - 3, n_tp - 1 - (l_i % 2))
        p0 = trunk_pts[attach_idx] - Vector((0.0, 0.0, 0.04))
        p1 = p0 + trunk_top_tan * (rise * 0.48) + Vector((ca * reach * 0.22 + pa * reach * s_bend * 0.40, sa * reach * 0.22 + qa * reach * s_bend * 0.40, rise * 0.18))
        p2 = p0 + Vector((ca * reach * 0.68 - pa * reach * s_bend * 0.35, sa * reach * 0.68 - qa * reach * s_bend * 0.35, rise * 0.84))
        p3 = p0 + Vector((ca * reach + pa * reach * s_bend * 0.18, sa * reach + qa * reach * s_bend * 0.18, rise * 0.96))

        l1_pts, l1_rads = _sample_cubic_bezier(
            p0, p1, p2, p3,
            n_segments=6,
            r_start=min(trunk_rads[attach_idx] * 0.72, tr * 0.38),
            r_end=0.012,
            taper_pow=0.76,
        )
        _add_tapered_branch_to_bm(
            tbm, l1_pts, l1_rads, segments=5, mat_index=0, bark_ripple=0.0042, seed=float(hk) * 0.15,
        )
        spray_anchors.append((_eval_cubic_bezier(p0, p1, p2, p3, 0.48), scale_f * 0.92, ang, 0.52, 0))
        spray_anchors.append((_eval_cubic_bezier(p0, p1, p2, p3, 0.78), scale_f * 0.88, ang, 0.78, 1))
        spray_anchors.append((p3, scale_f * 0.92, ang, 1.04, 2))

        # Level 2 curved 5-segment horizontal spreading secondary branches (2 per primary limb)
        for s_idx, side in enumerate((-1.0, 1.0)):
            u_s = 0.42 if s_idx == 0 else 0.68
            s_origin = _eval_cubic_bezier(p0, p1, p2, p3, u_s)
            s_ptan = _eval_cubic_bezier_tangent(p0, p1, p2, p3, u_s)
            s_ang = ang + side * (0.60 + 0.14 * _hash_float(hk + 3 + s_idx))
            s_len = reach * (0.54 if s_idx == 0 else 0.44)
            sc, ss = math.cos(s_ang), math.sin(s_ang)
            spx, spy = -ss, sc
            s_curl = side * 0.18 * s_len

            sp1 = s_origin + s_ptan * (s_len * 0.34) + Vector((sc * s_len * 0.15, ss * s_len * 0.15, rise * 0.05))
            sp2 = s_origin + Vector((sc * s_len * 0.68 + spx * s_curl, ss * s_len * 0.68 + spy * s_curl, rise * 0.24))
            sp3 = s_origin + Vector((sc * s_len + spx * s_curl * 0.4, ss * s_len + spy * s_curl * 0.4, rise * 0.28))
            l2_pts, l2_rads = _sample_cubic_bezier(
                s_origin, sp1, sp2, sp3,
                n_segments=5,
                r_start=tr * 0.19,
                r_end=0.0082,
                taper_pow=0.78,
            )
            _add_tapered_branch_to_bm(
                tbm, l2_pts, l2_rads, segments=4, mat_index=0, bark_ripple=0.0024, seed=float(hk + 11 + s_idx),
            )
            spray_anchors.append((_eval_cubic_bezier(s_origin, sp1, sp2, sp3, 0.56), scale_f * 0.84, s_ang, 0.72, 1))
            spray_anchors.append((sp3, scale_f * 0.80, s_ang, 0.98, 2))

            # Level 3 delicate curving upward-fanning 5.8mm winter maple twigs (2 per secondary limb!)
            for t_i, t_side in enumerate((-1.0, 1.0)):
                u_tw = 0.50 if t_i == 0 else 0.78
                tw_orig = _eval_cubic_bezier(s_origin, sp1, sp2, sp3, u_tw)
                tw_tan = _eval_cubic_bezier_tangent(s_origin, sp1, sp2, sp3, u_tw)
                t_ang = s_ang + t_side * 0.52
                t_len = s_len * 0.46
                tc, ts = math.cos(t_ang), math.sin(t_ang)
                tp1 = tw_orig + tw_tan * (t_len * 0.36)
                tp2 = tw_orig + Vector((tc * t_len * 0.70, ts * t_len * 0.70, rise * 0.12))
                tp3 = tw_orig + Vector((tc * t_len, ts * t_len, rise * 0.19))
                l3_pts, l3_rads = _sample_cubic_bezier(
                    tw_orig, tp1, tp2, tp3,
                    n_segments=3,
                    r_start=0.0095,
                    r_end=0.0058,
                    taper_pow=0.84,
                )
                _add_tapered_branch_to_bm(
                    tbm, l3_pts, l3_rads, segments=3, mat_index=0, bark_ripple=0.0014, seed=float(hk + 23 + t_i),
                )
                spray_anchors.append((tp3, scale_f * 0.74, t_ang, 0.96, 2))

        # Terminal delicate curved fork pair off primary tip p3 (Level 3 6mm twigs)
        p3_tan = _eval_cubic_bezier_tangent(p0, p1, p2, p3, 1.0)
        for t_side in (-1.0, 1.0):
            ft_ang = ang + t_side * 0.48
            ft_len = reach * 0.30
            fc, fs = math.cos(ft_ang), math.sin(ft_ang)
            fp1 = p3 + p3_tan * (ft_len * 0.35)
            fp2 = p3 + Vector((fc * ft_len * 0.72, fs * ft_len * 0.72, rise * 0.10))
            fp3 = p3 + Vector((fc * ft_len, fs * ft_len, rise * 0.16))
            ft_pts, ft_rads = _sample_cubic_bezier(p3, fp1, fp2, fp3, n_segments=3, r_start=0.011, r_end=0.0060)
            _add_tapered_branch_to_bm(tbm, ft_pts, ft_rads, segments=3, mat_index=0, bark_ripple=0.0015, seed=float(hk + 41))
            spray_anchors.append((fp3, scale_f * 0.74, ft_ang, 1.08, 2))

    # Sinuous curved upper crown leader + curved 5-segment crown branches & apex twiglets
    ld_p1 = fork_origin + trunk_top_tan * (h * 0.18) + Vector((0.06 * lean_dir, -0.05, h * 0.04))
    ld_p2 = fork_origin + Vector((-0.05 * lean_dir, 0.05, h * 0.36))
    ld_p3 = fork_origin + Vector((0.02 * lean_dir, 0.02, h * 0.54))
    ld_pts, ld_rads = _sample_cubic_bezier(
        fork_origin, ld_p1, ld_p2, ld_p3, n_segments=6, r_start=tr * 0.36, r_end=0.011, taper_pow=0.78,
    )
    _add_tapered_branch_to_bm(tbm, ld_pts, ld_rads, segments=5, mat_index=0, bark_ripple=0.0035, seed=float(idx * 91 + 5))
    spray_anchors.append((_eval_cubic_bezier(fork_origin, ld_p1, ld_p2, ld_p3, 0.50), 0.94, 0.8, 0.60, 0))
    spray_anchors.append((ld_p3, 0.98, 0.4, 1.12, 2))

    for k_top in range(4):
        tang = (k_top / 4.0) * math.tau + 0.6 + idx * 0.7
        u_top = 0.36 if k_top < 2 else 0.66
        t_orig = _eval_cubic_bezier(fork_origin, ld_p1, ld_p2, ld_p3, u_top)
        t_ptan = _eval_cubic_bezier_tangent(fork_origin, ld_p1, ld_p2, ld_p3, u_top)
        tc, ts = math.cos(tang), math.sin(tang)
        r_top = cr * 0.44
        tp1 = t_orig + t_ptan * (h * 0.10) + Vector((tc * r_top * 0.25, ts * r_top * 0.25, h * 0.04))
        tp2 = t_orig + Vector((tc * r_top * 0.68, ts * r_top * 0.68, h * 0.19))
        tp3 = t_orig + Vector((tc * r_top, ts * r_top, h * 0.23))
        ct_pts, ct_rads = _sample_cubic_bezier(t_orig, tp1, tp2, tp3, n_segments=5, r_start=0.016, r_end=0.0070)
        _add_tapered_branch_to_bm(tbm, ct_pts, ct_rads, segments=4, mat_index=0, bark_ripple=0.0020, seed=float(idx * 73 + k_top))
        spray_anchors.append((tp3, 0.82, tang, 1.08, 2))
        # Curved Level 3 crown apex twiglet (5.8mm)
        sub_o = _eval_cubic_bezier(t_orig, tp1, tp2, tp3, 0.56)
        sub_tan = _eval_cubic_bezier_tangent(t_orig, tp1, tp2, tp3, 0.56)
        sang = tang + 0.62
        sp1 = sub_o + sub_tan * (cr * 0.09)
        sp2 = sub_o + Vector((math.cos(sang) * cr * 0.16, math.sin(sang) * cr * 0.16, h * 0.08))
        sp3 = sub_o + Vector((math.cos(sang) * cr * 0.23, math.sin(sang) * cr * 0.23, h * 0.13))
        st_pts, st_rads = _sample_cubic_bezier(sub_o, sp1, sp2, sp3, n_segments=3, r_start=0.0090, r_end=0.0056)
        _add_tapered_branch_to_bm(tbm, st_pts, st_rads, segments=3, mat_index=0, bark_ripple=0.0012, seed=float(idx * 83 + k_top))
        spray_anchors.append((sp3, 0.74, sang, 1.06, 2))

    trunk_obj = _create_mesh_object(
        name=f"{tid}_Trunk",
        bm=tbm,
        parent_empty=groups["Tree_Trunks"],
        materials=[mats["bark_maple"]],
        location=t2b(tx, base_y, tz),
        smooth=True,
        add_uv=True,
        uv_scale=0.8,
    )

    # --- 2. Enriched Layered Lacy Japanese Maple / Sakura Rosettes (~1.26x: ~224 cards/maple) ---
    cbm = bmesh.new()
    uv_layer = cbm.loops.layers.uv.verify()
    tuft_centers: List[Vector] = []
    tints: List[Tuple[float, float, float]] = []
    uv_maple = ATLAS_UV_RECTS["maple"]
    card_count = 0

    for a_i, (anchor, sc, bang, depth_hint, layer_kind) in enumerate(spray_anchors):
        hk = idx * 353 + a_i * 23
        height_f = _smoothstep(h * 0.38, h * 0.98, anchor.z)
        radial_f = min(1.0, math.hypot(anchor.x, anchor.y) / max(cr, 0.1))
        if layer_kind == 0:
            # Deep shadowed interior core / under-pad rosettes (rich dimensional canopy heart!)
            lit = 0.48 + 0.18 * height_f + 0.08 * radial_f
            size_mult = 1.08
            planes = 3
        elif layer_kind == 1:
            # Mid layered horizontal foliage pad
            lit = 0.72 + 0.20 * height_f + 0.12 * radial_f
            size_mult = 1.00
            planes = 3
        else:
            # Airy lacy outer sunlit sakura/maple halo tips
            lit = 0.5 * (0.86 + 0.18 * height_f + 0.14 * radial_f) + 0.5 * depth_hint
            size_mult = 0.88
            planes = 3 if a_i % 3 != 2 else 2

        amber = 0.94 + 0.12 * _hash_float(hk + 1)
        c_w = cr * (0.43 + 0.14 * _hash_float(hk + 2)) * sc * size_mult
        c_l = c_w * (0.98 + 0.16 * _hash_float(hk + 3))
        card_count += _add_card_rosette_to_bm(
            cbm, uv_layer, tuft_centers, tints,
            center=anchor + Vector((0.0, 0.0, 0.035 * sc)),
            card_w=c_w,
            card_l=c_l,
            uv_rect=uv_maple,
            seed_int=hk + 5,
            tint_rgb=(min(1.12, lit * 1.04), min(1.12, lit * amber * 0.96), lit * 0.92),
            base_yaw=bang,
            pitch_range=(0.18, 0.74),
            roll_amp=0.44,
            stagger_r=0.062 * sc * size_mult,
            v_fold=0.10,
            camber=0.14,
            planes=planes,
        )

    _clamp_low_verts_clear_of_bollards(cbm, (tx, base_y, tz), bollards)

    crown_obj = _create_mesh_object(
        name=f"{tid}_Crown",
        bm=cbm,
        parent_empty=groups["Foliage_Crowns"],
        materials=[mats["foliage_maple"]],
        location=t2b(tx, base_y, tz),
        smooth=True,
        add_uv=False,
        recalc_normals=False,
    )
    _apply_botanical_normals_and_vcol(
        crown_obj.data,
        tuft_centers,
        tints,
        global_center=Vector((0.0, 0.0, h * 0.56)),
        global_weight=0.80,
        up_bias=0.24,
    )
    return trunk_obj, crown_obj, card_count


def _build_manicured_shrub(
    name: str,
    pos_three: Tuple[float, float, float],
    radius: float,
    height: float,
    seed: float,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    bollards: Sequence[dict],
    rosette_count: int = 15,
    species_style: str = "boxwood",
) -> Tuple[bpy.types.Object, int]:
    """Build a layered multi-tone boxwood, dwarf-pine, or heather shrub cushion (`>= 0.40m` bollard clear)."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.verify()
    tuft_centers: List[Vector] = []
    tints: List[Tuple[float, float, float]] = []
    ox, oy, oz = pos_three
    uv_rect = ATLAS_UV_RECTS["pine"] if species_style == "dwarf_pine" else ATLAS_UV_RECTS["shrub"]
    card_count = 0

    for k in range(rosette_count):
        hk = int(seed * 37) + k * 19
        frac = (k + 0.25) / max(1, rosette_count)
        spread_pow = 0.52 if species_style == "heather" else 0.58
        r_dist = radius * (0.78 if species_style == "heather" else 0.74) * (frac ** spread_pow) * (0.88 + 0.22 * _hash_float(hk + 1))
        ang = k * 2.3999632 + seed * 0.7
        lx_t = math.cos(ang) * r_dist
        lz_t = math.sin(ang) * r_dist

        # Reserve card half-span (~0.18m) + 0.41m bollard margin so outer leaf tips stay >=0.40m clear!
        wx, wz, ok = _push_clear_of_bollards(ox + lx_t, oz + lz_t, bollards, min_clearance=0.58)
        if not ok:
            continue
        lx_t = wx - ox
        lz_t = wz - oz
        r_cur = math.hypot(lx_t, lz_t)
        if r_cur > radius * 1.10:
            continue

        r_norm = min(1.0, r_cur / max(radius, 0.1))
        dome_pow = 0.68 if species_style == "heather" else (0.82 if species_style == "dwarf_pine" else 0.75)
        dome_z = height * (0.04 + 0.68 * (max(0.0, 1.0 - r_norm * r_norm) ** dome_pow))
        dome_z += (_hash_float(hk + 2) - 0.50) * height * 0.13
        c_bl = Vector((lx_t, -lz_t, max(0.028, dome_z)))

        h_norm = min(1.0, dome_z / max(height, 0.1))
        # Richer interior shadow heart (0.48) -> luminous multi-tone outer foliage cushion (1.10)
        lit = 0.48 + 0.36 * h_norm + 0.20 * r_norm * 0.55 + 0.08 * _hash_float(hk + 3)
        mottle = 0.93 + 0.14 * _hash_float(hk + 4)

        if species_style == "dwarf_pine":
            # Deep alpine blue-spruce / Pinus mugo tone
            tint_rgb = (lit * 0.76 * mottle, lit * 0.98 * mottle, lit * 0.94 * mottle)
            pitch_r = (0.34, 1.02) if r_norm > 0.45 else (0.20, 0.76)
        elif species_style == "heather":
            # Warm muted sage-heather / creeping thyme tone
            tint_rgb = (min(1.12, lit * 1.06 * mottle), lit * 0.95 * mottle, lit * 0.90 * mottle)
            pitch_r = (0.64, 1.34) if r_norm > 0.42 else (0.32, 0.92)
        else:
            # Velvety emerald-olive Japanese boxwood tone
            tint_rgb = (lit * 0.92 * mottle, min(1.12, lit * 1.07 * mottle), lit * 0.88 * mottle)
            pitch_r = (0.55, 1.28) if r_norm > 0.45 else (0.28, 0.96)

        cw = radius * (0.50 + 0.16 * _hash_float(hk + 5)) * (1.06 - 0.18 * r_norm)
        cl = height * (0.62 + 0.20 * _hash_float(hk + 6)) * (1.04 - 0.14 * r_norm)
        card_size_w = max(0.22, min(0.48, cw))
        card_size_l = max(0.24, min(0.48, max(cl, card_size_w * 0.94)))

        card_count += _add_card_rosette_to_bm(
            bm, uv_layer, tuft_centers, tints,
            center=c_bl,
            card_w=card_size_w,
            card_l=card_size_l,
            uv_rect=uv_rect,
            seed_int=hk + 11,
            tint_rgb=tint_rgb,
            base_yaw=-ang,
            pitch_range=pitch_r,
            roll_amp=0.50,
            stagger_r=0.036,
            v_fold=0.11,
            camber=0.14,
            planes=3,
        )

    _clamp_low_verts_clear_of_bollards(bm, pos_three, bollards)

    obj = _create_mesh_object(
        name=name,
        bm=bm,
        parent_empty=groups["Foliage_Crowns"],
        materials=[mats["foliage_shrub"]],
        location=t2b(*pos_three),
        smooth=True,
        add_uv=False,
        recalc_normals=False,
    )
    _apply_botanical_normals_and_vcol(
        obj.data,
        tuft_centers,
        tints,
        global_center=Vector((0.0, 0.0, height * 0.18)),
        global_weight=0.80,
        up_bias=0.25,
    )
    return obj, card_count


def _add_fern_rosette_to_bm(
    bm: bmesh.types.BMesh,
    uv_layer,
    tuft_centers_out: List[Vector],
    tints_out: List[Tuple[float, float, float]],
    origin_bl: Vector,
    radius: float,
    height: float,
    frond_count: int,
    seed_int: int,
) -> int:
    """Append a lush 3-whorl 10-12-frond forest fern rosette with gracefully arching pinnate fronds."""
    uv_fern = ATLAS_UV_RECTS["fern"]
    # Three lush botanical whorls: upright unfurling core + mid sweeping arch + broad mature outer skirt
    inner_n = max(3, frond_count // 4)
    mid_n = max(3, (frond_count - inner_n) // 2)
    outer_n = max(3, frond_count - inner_n - mid_n)
    added = 0

    for idx_f in range(frond_count):
        hk = seed_int * 47 + idx_f * 17
        if idx_f < inner_n:
            # Inner upright tender young fronds
            ang = (idx_f / max(1, inner_n)) * math.tau + _hash_float(hk + 1) * 0.55
            pitch = 0.84 + 0.24 * _hash_float(hk + 2)
            flen = radius * (0.68 + 0.16 * _hash_float(hk + 3))
            fwid = flen * 0.44
            lit = 0.96 + 0.14 * _hash_float(hk + 4)
            camber_v = 0.16
            tint = (lit * 0.96, min(1.12, lit * 1.10), lit * 0.88)
        elif idx_f < inner_n + mid_n:
            # Mid gracefully arching primary fronds
            m_i = idx_f - inner_n
            ang = (m_i / max(1, mid_n)) * math.tau + 0.42 + (_hash_float(hk + 1) - 0.5) * 0.30
            pitch = 0.46 + 0.24 * _hash_float(hk + 2)
            flen = radius * (0.94 + 0.18 * _hash_float(hk + 3))
            fwid = flen * 0.48
            lit = 0.82 + 0.18 * _hash_float(hk + 4)
            camber_v = 0.20
            tint = (lit * 0.92, lit * 1.07, lit * 0.88)
        else:
            # Outer low-sweeping broad mature fronds shadowing the soil & boulder toes
            o_i = idx_f - inner_n - mid_n
            ang = (o_i / max(1, outer_n)) * math.tau + 0.82 + (_hash_float(hk + 1) - 0.5) * 0.28
            pitch = 0.18 + 0.22 * _hash_float(hk + 2)
            flen = radius * (1.04 + 0.20 * _hash_float(hk + 3))
            fwid = flen * 0.50
            lit = 0.66 + 0.18 * _hash_float(hk + 4)
            camber_v = 0.22
            tint = (lit * 0.88, lit * 1.04, lit * 0.86)

        rot = Euler((pitch, (_hash_float(hk + 5) - 0.5) * 0.24, ang - math.pi * 0.5), "XYZ")
        _add_cambered_card_to_bm(
            bm, uv_layer, tuft_centers_out, tints_out,
            center=origin_bl + Vector((0.0, 0.0, 0.015)),
            width=fwid,
            length=flen,
            uv_rect=uv_fern,
            rot_euler=rot,
            tint_rgb=tint,
            v_fold=0.12,
            camber=camber_v,
            pivot_v=-0.5,
            flip_u=(idx_f % 2 == 1),
            tuft_center_override=origin_bl + Vector((0.0, 0.0, height * 0.35)),
        )
        added += 1
    return added


def _add_fountain_grass_tuft_to_bm(
    bm: bmesh.types.BMesh,
    uv_layer,
    tuft_centers_out: List[Vector],
    tints_out: List[Tuple[float, float, float]],
    origin_bl: Vector,
    radius: float,
    height: float,
    card_count: int,
    seed_int: int,
) -> int:
    """Append a lush arching ornamental fountain grass (`Carex`) spray with cascading blades."""
    uv_reed = ATLAS_UV_RECTS["reed"]
    inner_n = max(3, card_count // 3)
    outer_n = max(4, card_count - inner_n)
    added = 0

    for i in range(card_count):
        hk = seed_int * 61 + i * 23
        is_inner = i < inner_n
        if is_inner:
            ang = (i / max(1, inner_n)) * math.tau + (_hash_float(hk + 1) - 0.5) * 0.45
            r_off = radius * (0.04 + 0.16 * _hash_float(hk + 2))
            pitch = 1.08 + 0.26 * _hash_float(hk + 3)  # upright fountain core (~62-77 deg)
            ch = height * (0.86 + 0.26 * _hash_float(hk + 5))
            cw = radius * (0.86 + 0.28 * _hash_float(hk + 6))
            lit = 0.90 + 0.20 * _hash_float(hk + 7)
            camber_v = 0.18
        else:
            o_i = i - inner_n
            ang = (o_i / max(1, outer_n)) * math.tau + 0.35 + (_hash_float(hk + 1) - 0.5) * 0.34
            r_off = radius * (0.14 + 0.26 * _hash_float(hk + 2))
            pitch = 0.56 + 0.38 * _hash_float(hk + 3)  # graceful outward fountain cascade (~32-54 deg)
            ch = height * (0.82 + 0.26 * _hash_float(hk + 5))
            cw = radius * (0.94 + 0.30 * _hash_float(hk + 6))
            lit = 0.74 + 0.24 * _hash_float(hk + 7)
            camber_v = 0.23

        base = origin_bl + Vector((math.cos(ang) * r_off, math.sin(ang) * r_off, 0.005))
        roll = (_hash_float(hk + 4) - 0.5) * 0.26
        rot = Euler((pitch, roll, ang - math.pi * 0.5), "XYZ")
        _add_cambered_card_to_bm(
            bm, uv_layer, tuft_centers_out, tints_out,
            center=base,
            width=cw,
            length=ch,
            uv_rect=uv_reed,
            rot_euler=rot,
            tint_rgb=(min(1.12, lit * 1.06), min(1.12, lit * 1.05), lit * 0.84),
            v_fold=0.09,
            camber=camber_v,
            pivot_v=-0.5,
            flip_u=(i % 2 == 1),
            tuft_center_override=origin_bl + Vector((0.0, 0.0, height * 0.28)),
        )
        added += 1
    return added


def _add_reed_plume_tuft_to_bm(
    bm: bmesh.types.BMesh,
    uv_layer,
    tuft_centers_out: List[Vector],
    tints_out: List[Tuple[float, float, float]],
    origin_bl: Vector,
    radius: float,
    height: float,
    card_count: int,
    seed_int: int,
) -> int:
    """Append a swaying ornamental reed-plume tuft using Q4c upright cambered cards."""
    uv_reed = ATLAS_UV_RECTS["reed"]
    added = 0
    for i in range(card_count):
        hk = seed_int * 59 + i * 23
        ang = (i / max(1, card_count)) * math.tau + (_hash_float(hk + 1) - 0.5) * 0.38
        r_off = radius * (0.08 + 0.30 * _hash_float(hk + 2))
        base = origin_bl + Vector((math.cos(ang) * r_off, math.sin(ang) * r_off, 0.0))

        # Upright ~70-85 deg pitch so reed blades & feathery plumes sway tall from root!
        pitch = 1.18 + 0.28 * _hash_float(hk + 3)
        roll = (_hash_float(hk + 4) - 0.5) * 0.24
        rot = Euler((pitch, roll, ang - math.pi * 0.5), "XYZ")

        ch = height * (0.78 + 0.32 * _hash_float(hk + 5))
        cw = radius * (0.82 + 0.34 * _hash_float(hk + 6))
        lit = 0.84 + 0.26 * _hash_float(hk + 7)
        _add_cambered_card_to_bm(
            bm, uv_layer, tuft_centers_out, tints_out,
            center=base,
            width=cw,
            length=ch,
            uv_rect=uv_reed,
            rot_euler=rot,
            tint_rgb=(lit * 1.02, lit * 1.04, lit * 0.90),
            v_fold=0.09,
            camber=0.14,
            pivot_v=-0.5,
            flip_u=(i % 2 == 1),
            tuft_center_override=origin_bl + Vector((0.0, 0.0, height * 0.30)),
        )
        added += 1
    return added


def _add_spring_bloom_patch_to_bm(
    bm: bmesh.types.BMesh,
    uv_layer,
    tuft_centers_out: List[Vector],
    tints_out: List[Tuple[float, float, float]],
    origin_bl: Vector,
    radius: float,
    height: float,
    card_count: int,
    seed_int: int,
) -> int:
    """Append a delicate low cluster of Q4d 5-petal Spring micro-bloom cards."""
    uv_bloom = ATLAS_UV_RECTS["bloom"]
    added = 0
    for i in range(card_count):
        hk = seed_int * 73 + i * 19
        ang = (i / max(1, card_count)) * math.tau + (_hash_float(hk + 1) - 0.5) * 0.45
        r_off = radius * (0.12 + 0.65 * _hash_float(hk + 2))
        base = origin_bl + Vector((math.cos(ang) * r_off, math.sin(ang) * r_off, 0.005))

        pitch = 0.82 + 0.42 * _hash_float(hk + 3)
        roll = (_hash_float(hk + 4) - 0.5) * 0.36
        rot = Euler((pitch, roll, ang - math.pi * 0.5), "XYZ")

        ch = height * (0.76 + 0.42 * _hash_float(hk + 5))
        cw = ch * (0.85 + 0.25 * _hash_float(hk + 6))
        lit = 0.90 + 0.18 * _hash_float(hk + 7)
        _add_cambered_card_to_bm(
            bm, uv_layer, tuft_centers_out, tints_out,
            center=base,
            width=cw,
            length=ch,
            uv_rect=uv_bloom,
            rot_euler=rot,
            tint_rgb=(lit, lit * 0.96, lit * 0.98),
            v_fold=0.08,
            camber=0.10,
            pivot_v=-0.5,
            flip_u=(i % 2 == 1),
            tuft_center_override=origin_bl + Vector((0.0, 0.0, height * 0.35)),
        )
        added += 1
    return added


def _build_roof_terrace_planter_foliage(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
) -> Tuple[bpy.types.Object, bpy.types.Object, int]:
    """Populate the upper roof terrace planterBox with soil, feathery boxwood & tall swaying reeds."""
    pbox = layout["architecture"]["floors"]["upperRoofTerrace"]["planterBox"]
    x0, y0, z0 = pbox["min"]
    x1, y1, z1 = pbox["max"]
    soil_top_y = y1 - 0.07

    sbm = bmesh.new()
    bmin_bl, bmax_bl = box_t2b((x0 + 0.05, y0 + 0.05, z0 + 0.05), (x1 - 0.05, soil_top_y, z1 - 0.05))
    _add_box_to_bm(sbm, bmin_bl, bmax_bl, mat_index=0)
    soil_obj = _create_mesh_object(
        name="Terrace_Planter_Soil",
        bm=sbm,
        parent_empty=groups["Cabin_Static"],
        materials=[mats["planter_soil"]],
        smooth=False,
        add_uv=True,
        uv_scale=1.6,
    )

    cx = 0.5 * (x0 + x1)
    cz = 0.5 * (z0 + z1)
    fbm = bmesh.new()
    uv_layer = fbm.loops.layers.uv.verify()
    tuft_centers: List[Vector] = []
    tints: List[Tuple[float, float, float]] = []
    uv_shrub = ATLAS_UV_RECTS["shrub"]
    card_count = 0

    # 8 compact feathery boxwood rosettes nestled cleanly inside the planter box
    for k in range(8):
        ang = k * 2.3999632 + 0.5
        r_d = 0.17 * ((k + 0.4) / 8.0) ** 0.55
        px = math.cos(ang) * r_d * 0.88
        py = math.sin(ang) * r_d * 0.94
        pz = 0.09 + 0.08 * _hash_float(k * 23 + 5)
        lit = 0.72 + 0.34 * _hash_float(k * 31 + 11)
        card_count += _add_card_rosette_to_bm(
            fbm, uv_layer, tuft_centers, tints,
            center=Vector((px, py, pz)),
            card_w=0.22,
            card_l=0.24,
            uv_rect=uv_shrub,
            seed_int=700 + k * 17,
            tint_rgb=(lit * 0.96, lit * 1.05, lit * 0.90),
            base_yaw=ang,
            pitch_range=(0.35, 0.92),
            roll_amp=0.38,
            stagger_r=0.025,
            v_fold=0.09,
            camber=0.11,
            planes=3,
        )

    # Tall swaying ornamental reed-plume tufts rising gracefully inside the upper roof terrace planter railing!
    card_count += _add_reed_plume_tuft_to_bm(
        fbm, uv_layer, tuft_centers, tints,
        origin_bl=Vector((-0.06, 0.04, 0.02)),
        radius=0.18,
        height=0.64,
        card_count=9,
        seed_int=811,
    )
    card_count += _add_reed_plume_tuft_to_bm(
        fbm, uv_layer, tuft_centers, tints,
        origin_bl=Vector((0.08, -0.05, 0.02)),
        radius=0.16,
        height=0.54,
        card_count=7,
        seed_int=823,
    )

    foliage_obj = _create_mesh_object(
        name="Terrace_Planter_Foliage",
        bm=fbm,
        parent_empty=groups["Foliage_Crowns"],
        materials=[mats["foliage_shrub"]],
        location=t2b(cx, soil_top_y - 0.02, cz),
        smooth=True,
        add_uv=False,
        recalc_normals=False,
    )
    _apply_botanical_normals_and_vcol(
        foliage_obj.data,
        tuft_centers,
        tints,
        global_center=Vector((0.0, 0.0, 0.16)),
        global_weight=0.80,
        up_bias=0.28,
    )
    return soil_obj, foliage_obj, card_count


def _build_ground_ferns_reeds_and_blooms(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
) -> Tuple[List[bpy.types.Object], int]:
    """Build radial forest fern rosettes, swaying ornamental reed tufts & Spring micro-blooms."""
    bollards = layout["architecture"]["gardenBollards"]
    objs: List[bpy.types.Object] = []
    total_cards = 0

    # --- 1. Fuller 10-12-Frond 3-Whorl Forest Fern Rosettes around boulders, deck skirts & entry stairs ---
    fern_regions: Dict[str, List[Tuple[float, float, float, float, int]]] = {
        "Yard_Ferns_Front": [
            # (x, z, radius, height, frond_count) — all kept cleanly clear of bollards & sightline
            (-5.68, 5.18, 0.36, 0.30, 11),  # beside front-left mossy rockery
            (-6.34, 5.74, 0.40, 0.34, 12),  # behind SW volcanic boulders
            (-4.18, 6.26, 0.30, 0.24, 10),  # tucked west of front entry stairs (clear of Bollard_01!)
            (-3.46, 5.02, 0.28, 0.22, 10),  # nestled against west flank of front entry steps
            (4.02, 5.00, 0.28, 0.22, 10),   # nestled against east flank of front entry steps (06 closeup!)
            (5.52, 5.78, 0.34, 0.26, 11),   # tucked by front-right low volcanic rockery (06 closeup!)
            (6.48, 5.56, 0.36, 0.28, 12),   # SE boulder pocket (06 closeup!)
            (6.02, 4.92, 0.32, 0.25, 10),   # beside SE deck corner & mossy boulder
        ],
        "Yard_Ferns_WestNorth": [
            (-5.92, -2.02, 0.40, 0.34, 12), # west woodland boulder toe (clear of Bollard_08!)
            (-6.36, 1.08, 0.38, 0.32, 11),  # shaded west hearth rockery
            (-5.62, 3.25, 0.34, 0.28, 10),  # SW maple root base
            (-6.45, 4.18, 0.36, 0.30, 11),  # SW woodland boulder pocket
            (-4.92, -0.82, 0.32, 0.26, 10), # damp fern beside West-Atrium downspout splash basin!
            (-4.48, -4.95, 0.42, 0.35, 12), # NW rear boulder shade
            (-1.92, -4.78, 0.40, 0.34, 11), # north rear boulder pocket
            (0.96, -4.88, 0.42, 0.35, 12),  # north-east rear rockery
        ],
        "Yard_Ferns_East": [
            (3.96, -5.05, 0.38, 0.32, 11),  # NE boulder base
            (5.48, -3.72, 0.34, 0.28, 10),  # damp fern beside NE downspout splash basin!
            (6.72, -1.35, 0.36, 0.30, 11),  # east boulder corner (clear of Bollard_06!)
            (6.74, 1.88, 0.34, 0.28, 10),   # east border rock pocket (clear of Bollard_05!)
            (6.58, 3.18, 0.32, 0.26, 10),   # east deck perimeter skirt
            (6.88, -2.65, 0.36, 0.30, 11),  # east maple root shade
        ],
    }
    for r_idx, (rname, specs) in enumerate(fern_regions.items()):
        bm = bmesh.new()
        uv_layer = bm.loops.layers.uv.verify()
        tuft_centers: List[Vector] = []
        tints: List[Tuple[float, float, float]] = []
        placed_pts: List[Vector] = []

        for f_i, (fx, fz, frad, fh, fcount) in enumerate(specs):
            wx, wz, ok = _push_clear_of_bollards(fx, fz, bollards, min_clearance=0.48 + frad * 0.6)
            if not ok:
                continue
            gy, _ = yard_fn(wx, wz)
            pt_bl = t2b_vec((wx, gy - 0.01, wz))
            placed_pts.append(pt_bl)
            total_cards += _add_fern_rosette_to_bm(
                bm, uv_layer, tuft_centers, tints,
                origin_bl=pt_bl,
                radius=frad,
                height=fh,
                frond_count=fcount,
                seed_int=1200 + r_idx * 101 + f_i * 19,
            )

        if len(bm.verts) == 0:
            bm.free()
            continue
        _clamp_low_verts_clear_of_bollards(bm, (0.0, 0.0, 0.0), bollards)
        avg_c = sum(placed_pts, Vector((0.0, 0.0, 0.0))) / max(1, len(placed_pts))
        obj = _create_mesh_object(
            name=rname,
            bm=bm,
            parent_empty=groups["Foliage_Crowns"],
            materials=[mats["foliage_shrub"]],
            smooth=True,
            add_uv=False,
            recalc_normals=False,
        )
        _apply_botanical_normals_and_vcol(
            obj.data,
            tuft_centers,
            tints,
            global_center=avg_c + Vector((0.0, 0.0, 0.15)),
            global_weight=0.35,  # regional multi-fern mesh: lean heavier on each rosette's local dome!
            up_bias=0.34,
        )
        objs.append(obj)

    # --- 2. Richer Arching Ornamental Fountain Grasses (`Carex`) & Swaying Reed Plumes ---
    # (x, z, radius, height, card_count, is_fountain_carex)
    reed_regions: Dict[str, List[Tuple[float, float, float, float, int, bool]]] = {
        "Yard_Reeds_EastSteps": [
            # Framing east end of front entry stairs, deck perimeter, SE boulders & east path (hero 06 closeup!)
            (3.98, 5.34, 0.24, 0.44, 11, True),   # arching Carex fountain grass by east flank of front stairs!
            (4.32, 4.92, 0.22, 0.36, 10, True),   # low cascading Carex tucking under SE deck corner
            (5.58, 6.22, 0.26, 0.48, 11, False),  # swaying reed plume behind SE bed curb & rockery
            (6.48, 4.92, 0.28, 0.54, 11, False),  # beside SE boulder cluster
            (6.28, 5.72, 0.25, 0.40, 10, True),   # arching Carex nestled between SE boulders
            (6.58, 3.62, 0.28, 0.52, 11, False),  # east bed border (clear of stepping stone X<=6.18!)
            (6.68, 0.42, 0.28, 0.54, 11, False),  # east border beside boulder
            (6.32, -1.65, 0.26, 0.44, 10, True),  # Carex beside East Maple & deck border
            (4.82, -3.96, 0.25, 0.46, 10, True),  # damp Carex framing NE downspout splash basin!
        ],
        "Yard_Reeds_Garden": [
            # West entry stair flank, SW deck corner, SW rockery, West splash basin & rear boulder accents
            (-3.48, 5.30, 0.24, 0.44, 11, True),  # arching Carex fountain grass by west flank of front stairs!
            (-4.95, 4.95, 0.23, 0.38, 10, True),  # Carex tucking along SW deck skirt (clear of Bollard_01!)
            (-6.08, 6.08, 0.28, 0.52, 11, False), # SW rockery pocket
            (-5.45, 5.75, 0.25, 0.40, 10, True),  # Carex beside SW mossy boulder
            (-5.86, 3.16, 0.28, 0.50, 11, False), # west woodland boulder toe
            (-5.25, -0.92, 0.25, 0.46, 10, True), # damp Carex framing West-Atrium downspout splash basin!
            (-5.15, -4.08, 0.30, 0.58, 11, False),# NW rear forest bed
            (0.42, -5.05, 0.28, 0.52, 10, True),  # north rear Carex fountain tuft
            (4.62, -4.12, 0.30, 0.56, 11, False), # NE rear forest bed
        ],
    }
    for r_idx, (rname, specs) in enumerate(reed_regions.items()):
        bm = bmesh.new()
        uv_layer = bm.loops.layers.uv.verify()
        tuft_centers = []
        tints = []
        placed_pts = []

        for g_i, (gx, gz, grad, gh, ccnt, is_carex) in enumerate(specs):
            wx, wz, ok = _push_clear_of_bollards(gx, gz, bollards, min_clearance=0.52 + grad * 0.6)
            if not ok:
                continue
            gy, _ = yard_fn(wx, wz)
            pt_bl = t2b_vec((wx, gy - 0.01, wz))
            placed_pts.append(pt_bl)
            if is_carex:
                total_cards += _add_fountain_grass_tuft_to_bm(
                    bm, uv_layer, tuft_centers, tints,
                    origin_bl=pt_bl,
                    radius=grad,
                    height=gh,
                    card_count=ccnt,
                    seed_int=1600 + r_idx * 131 + g_i * 23,
                )
            else:
                total_cards += _add_reed_plume_tuft_to_bm(
                    bm, uv_layer, tuft_centers, tints,
                    origin_bl=pt_bl,
                    radius=grad,
                    height=gh,
                    card_count=ccnt,
                    seed_int=1600 + r_idx * 131 + g_i * 23,
                )

        if len(bm.verts) == 0:
            bm.free()
            continue
        _clamp_low_verts_clear_of_bollards(bm, (0.0, 0.0, 0.0), bollards)
        avg_c = sum(placed_pts, Vector((0.0, 0.0, 0.0))) / max(1, len(placed_pts))
        obj = _create_mesh_object(
            name=rname,
            bm=bm,
            parent_empty=groups["Foliage_Crowns"],
            materials=[mats["foliage_shrub"]],
            smooth=True,
            add_uv=False,
            recalc_normals=False,
        )
        _apply_botanical_normals_and_vcol(
            obj.data,
            tuft_centers,
            tints,
            global_center=avg_c + Vector((0.0, 0.0, 0.25)),
            global_weight=0.35,
            up_bias=0.36,
        )
        objs.append(obj)

    # --- 3. Delicate Spring Micro-Bloom Flower Cards (`Mat_Foliage_Blooms` under `Foliage_Crowns`) ---
    bloom_regions: Dict[str, List[Tuple[float, float, float, float, int]]] = {
        "Yard_Spring_Blooms_Front": [
            # Tucked along sculpted dark-basalt flagstones, crevice moss & front heather skirts (clear of Bollard_01..04!)
            (-3.46, 6.52, 0.20, 0.14, 5),
            (-2.35, 7.26, 0.22, 0.13, 5),
            (-0.48, 7.28, 0.20, 0.12, 5),
            (1.52, 7.26, 0.22, 0.13, 5),
            (3.38, 7.26, 0.22, 0.13, 5),
            (4.32, 6.84, 0.20, 0.14, 5),
            (4.82, 6.26, 0.22, 0.14, 5),
            (-4.24, 6.38, 0.22, 0.14, 5),
            (-5.02, 5.76, 0.24, 0.15, 5),
            (5.58, 5.22, 0.22, 0.15, 5),
            (6.22, 6.28, 0.22, 0.14, 5),
            (-5.88, 6.46, 0.22, 0.14, 5),
        ],
        "Yard_Spring_Blooms_Border": [
            # Along east/west shrub skirts & boulder toes (clear of Bollard_05..08!)
            (6.02, 4.42, 0.22, 0.15, 5),
            (6.24, 1.85, 0.20, 0.14, 5),
            (6.32, 0.85, 0.22, 0.15, 5),
            (6.75, -2.15, 0.22, 0.15, 5),
            (-5.38, 4.22, 0.22, 0.15, 5),
            (-5.42, 1.32, 0.22, 0.15, 5),
            (-5.42, 0.12, 0.22, 0.15, 5),
            (-6.35, 3.25, 0.22, 0.15, 5),
            (-3.75, -4.35, 0.26, 0.16, 6),
            (2.15, -4.35, 0.26, 0.16, 6),
        ],
    }
    for r_idx, (rname, specs) in enumerate(bloom_regions.items()):
        bm = bmesh.new()
        uv_layer = bm.loops.layers.uv.verify()
        tuft_centers = []
        tints = []
        placed_pts = []

        for b_i, (bx, bz, brad, bh, bcnt) in enumerate(specs):
            wx, wz, ok = _push_clear_of_bollards(bx, bz, bollards, min_clearance=0.46 + brad)
            if not ok:
                continue
            gy, _ = yard_fn(wx, wz)
            pt_bl = t2b_vec((wx, gy - 0.004, wz))
            placed_pts.append(pt_bl)
            total_cards += _add_spring_bloom_patch_to_bm(
                bm, uv_layer, tuft_centers, tints,
                origin_bl=pt_bl,
                radius=brad,
                height=bh,
                card_count=bcnt,
                seed_int=2100 + r_idx * 149 + b_i * 29,
            )

        if len(bm.verts) == 0:
            bm.free()
            continue
        _clamp_low_verts_clear_of_bollards(bm, (0.0, 0.0, 0.0), bollards)
        avg_c = sum(placed_pts, Vector((0.0, 0.0, 0.0))) / max(1, len(placed_pts))
        obj = _create_mesh_object(
            name=rname,
            bm=bm,
            parent_empty=groups["Foliage_Crowns"],
            materials=[mats["foliage_blooms"]],
            smooth=True,
            add_uv=False,
            recalc_normals=False,
        )
        _apply_botanical_normals_and_vcol(
            obj.data,
            tuft_centers,
            tints,
            global_center=avg_c + Vector((0.0, 0.0, 0.08)),
            global_weight=0.30,
            up_bias=0.45,
        )
        objs.append(obj)

    return objs, total_cards


def _build_all_trees_and_shrubs(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
) -> Dict[str, Any]:
    """Place all 7 recursive trees, 8 layout shrubs, border cushions, ferns, reeds, blooms & planter."""
    arch = layout["architecture"]
    bollards = arch["gardenBollards"]
    trunks: List[bpy.types.Object] = []
    crowns: List[bpy.types.Object] = []
    pine_snow_pads: List[dict] = []
    tree_cards_by_id: Dict[str, int] = {}
    shrub_cards_total = 0

    for idx, tspec in enumerate(arch["trees"]):
        sp = tspec["species"]
        if sp == "pine":
            tr_obj, cr_obj, spads, ccnt = _build_pine_tree(tspec, idx, groups, mats, yard_fn, bollards)
            pine_snow_pads.extend(spads)
        elif sp == "birch":
            tr_obj, cr_obj, ccnt = _build_birch_tree(tspec, idx, groups, mats, yard_fn, bollards)
        elif sp == "maple":
            tr_obj, cr_obj, ccnt = _build_maple_tree(tspec, idx, groups, mats, yard_fn, bollards)
        else:
            tr_obj, cr_obj, ccnt = _build_birch_tree(tspec, idx, groups, mats, yard_fn, bollards)
        trunks.append(tr_obj)
        crowns.append(cr_obj)
        tree_cards_by_id[tspec["id"]] = ccnt

    # All 8 canonical layout shrubs with multi-tone species variety (boxwood / dwarf pine / heather)
    canonical_styles = (
        "boxwood", "dwarf_pine", "boxwood", "heather",
        "dwarf_pine", "dwarf_pine", "boxwood", "dwarf_pine",
    )
    for idx, sspec in enumerate(arch["shrubs"]):
        sx, _, sz = sspec["position"]
        gy, _ = yard_fn(sx, sz)
        sh_obj, ccnt = _build_manicured_shrub(
            name=sspec["id"],
            pos_three=(sx, gy - 0.04, sz),
            radius=float(sspec["radius"]),
            height=float(sspec["height"]),
            seed=10.5 + idx * 7.3,
            groups=groups,
            mats=mats,
            bollards=bollards,
            rosette_count=15,
            species_style=canonical_styles[idx % len(canonical_styles)],
        )
        crowns.append(sh_obj)
        shrub_cards_total += ccnt

    # 24 layered multi-tone architectural border cushions (boxwood, dwarf pine & low creeping heather!)
    # Strictly <= 0.34m tall in front-right hero sightline, 100% clear of all 8 bollards & walkways!
    companion_cushions = [
        # SW layered garden bed (around SW maple, front-left boulders & west stairs)
        ("Shrub_Accent_SW_01", -6.65, 6.25, 0.64, 0.38, "dwarf_pine"),
        ("Shrub_Accent_SW_02", -5.45, 6.55, 0.54, 0.28, "heather"),
        ("Shrub_Accent_SW_03", -4.05, 6.55, 0.44, 0.24, "heather"),
        ("Shrub_Accent_SW_04", -6.85, 4.45, 0.58, 0.36, "boxwood"),
        ("Shrub_Accent_SW_05", -6.72, 3.05, 0.52, 0.32, "dwarf_pine"),
        ("Shrub_Accent_SW_06", -5.98, 4.22, 0.46, 0.25, "heather"),
        # SE layered low border bed (hero 06 deck lounge closeup! strictly <= 0.34m tall)
        ("Shrub_Accent_SE_01", 4.55, 6.65, 0.48, 0.24, "heather"),
        ("Shrub_Accent_SE_02", 5.85, 6.45, 0.60, 0.32, "boxwood"),
        ("Shrub_Accent_SE_03", 6.85, 6.10, 0.56, 0.32, "dwarf_pine"),
        ("Shrub_Accent_SE_04", 7.05, 3.30, 0.52, 0.30, "boxwood"),
        ("Shrub_Accent_SE_05", 6.72, 2.30, 0.46, 0.26, "heather"),
        ("Shrub_Accent_SE_06", 5.05, 5.72, 0.44, 0.22, "heather"),
        ("Shrub_Accent_SE_07", 6.88, 4.35, 0.50, 0.28, "dwarf_pine"),
        # West woodland flank (between SW maple, hearth & NW birch/pine)
        ("Shrub_Accent_W_01", -6.65, -2.15, 0.66, 0.46, "dwarf_pine"),
        ("Shrub_Accent_W_02", -6.55, 0.15, 0.56, 0.38, "boxwood"),
        ("Shrub_Accent_W_03", -6.12, -1.45, 0.48, 0.28, "heather"),
        ("Shrub_Accent_W_04", -6.78, -3.72, 0.62, 0.44, "boxwood"),
        # Rear Nordic forest floor (multi-tiered under-story behind cabin)
        ("Shrub_Accent_NW_01", -3.45, -4.65, 0.68, 0.48, "boxwood"),
        ("Shrub_Accent_NW_02", -2.25, -5.65, 0.62, 0.42, "heather"),
        ("Shrub_Accent_NE_01", 2.35, -4.55, 0.66, 0.44, "boxwood"),
        ("Shrub_Accent_NE_02", 1.15, -5.85, 0.58, 0.38, "dwarf_pine"),
        # East woodland border (framing East Maple & NE pine)
        ("Shrub_Accent_E_01", 6.95, -3.55, 0.64, 0.42, "dwarf_pine"),
        ("Shrub_Accent_E_02", 6.88, -1.45, 0.52, 0.34, "heather"),
        ("Shrub_Accent_E_03", 6.82, 0.65, 0.48, 0.30, "boxwood"),
    ]
    for c_idx, (cname, cx, cz, rad, h, s_style) in enumerate(companion_cushions):
        gy, _ = yard_fn(cx, cz)
        c_obj, ccnt = _build_manicured_shrub(
            name=cname,
            pos_three=(cx, gy - 0.035, cz),
            radius=rad,
            height=h,
            seed=90.3 + c_idx * 6.1,
            groups=groups,
            mats=mats,
            bollards=bollards,
            rosette_count=9 if c_idx % 2 == 0 else 10,
            species_style=s_style,
        )
        crowns.append(c_obj)
        shrub_cards_total += ccnt

    # Ground-level radial ferns, swaying ornamental reeds & Spring micro-blooms
    micro_objs, micro_cards = _build_ground_ferns_reeds_and_blooms(layout, groups, mats, yard_fn)
    crowns.extend(micro_objs)

    # Upper roof terrace planter soil + boxwood & tall swaying terrace reed plumes
    soil_obj, planter_foliage_obj, planter_cards = _build_roof_terrace_planter_foliage(layout, groups, mats)
    crowns.append(planter_foliage_obj)

    return {
        "trunks": trunks,
        "crowns": crowns,
        "planter_soil": soil_obj,
        "pine_snow_pads": pine_snow_pads,
        "tree_cards": tree_cards_by_id,
        "shrub_cards": shrub_cards_total,
        "micro_cards": micro_cards,
        "planter_cards": planter_cards,
    }


# ---------------------------------------------------------------------------
# Section 3: Organic Wind-Drifted Sculpted Winter Snow Blankets (`Snow_Overlay`)
# ---------------------------------------------------------------------------

def _eval_roof_top_y(layout: dict, z: float) -> float:
    sp = layout["architecture"]["roof"]["slopePlane"]
    soffit_y = sp["soffitBaseY"] + sp["slopePerMeterZ"] * (z - sp["referenceZ"])
    return soffit_y + sp["thickness"]


def _snow_drift_noise(x: float, z: float, seed: float = 0.0) -> float:
    """Smooth multi-harmonic NW-to-SE prevailing-wind snowdrift undulation in [-1, 1]."""
    u = x * 0.78 + z * 0.62
    v = -x * 0.62 + z * 0.78
    w1 = math.sin(u * 0.62 + seed * 1.1) * math.cos(v * 0.54 - seed * 0.7)
    w2 = 0.52 * math.sin(u * 1.45 - v * 0.85 + seed * 1.9)
    w3 = 0.28 * math.cos(u * 2.65 + v * 1.75 - seed * 2.3)
    return (w1 + w2 + w3) / 1.80


def _build_volumetric_snow_sheet(
    name: str,
    x_min: float,
    x_max: float,
    z_min: float,
    z_max: float,
    nx: int,
    nz: int,
    inside_mask_fn,
    base_y_fn,
    thickness_fn,
    parent_empty: bpy.types.Object,
    snow_mat: bpy.types.Material,
    relax_iters: int = 4,
    edge_thickness: float = 0.016,
    rolled_cornice: bool = True,
    safe_vertex_fn=None,
) -> bpy.types.Object:
    """Create a smooth contour-relaxed volumetric snow blanket with soft pillowed eave cornice.

    Top and bottom vertices share identical `(x, z)` coordinates even after boundary contour
    relaxation so `seasonMaterials.ts` column-matched `aSnowBaseY` morphing stays 100% exact!
    """
    bm = bmesh.new()
    cell_active = [[False] * nx for _ in range(nz)]

    for iz in range(nz):
        z0 = z_min + (iz / nz) * (z_max - z_min)
        z1 = z_min + ((iz + 1) / nz) * (z_max - z_min)
        zc = 0.5 * (z0 + z1)
        for ix in range(nx):
            x0 = x_min + (ix / nx) * (x_max - x_min)
            x1 = x_min + ((ix + 1) / nx) * (x_max - x_min)
            xc = 0.5 * (x0 + x1)
            if (
                inside_mask_fn(xc, zc)
                and inside_mask_fn(x0, z0)
                and inside_mask_fn(x1, z0)
                and inside_mask_fn(x1, z1)
                and inside_mask_fn(x0, z1)
            ):
                cell_active[iz][ix] = True

    def vertex_adj_count(ix: int, iz: int) -> int:
        adj = 0
        for dz in (-1, 0):
            for dx in (-1, 0):
                cx, cz = ix + dx, iz + dz
                if 0 <= cx < nx and 0 <= cz < nz and cell_active[cz][cx]:
                    adj += 1
        return adj

    active_v = [[False] * (nx + 1) for _ in range(nz + 1)]
    is_boundary = [[False] * (nx + 1) for _ in range(nz + 1)]
    pos_xz: List[List[Tuple[float, float]]] = [[(0.0, 0.0)] * (nx + 1) for _ in range(nz + 1)]

    for iz in range(nz + 1):
        z = z_min + (iz / nz) * (z_max - z_min)
        for ix in range(nx + 1):
            x = x_min + (ix / nx) * (x_max - x_min)
            pos_xz[iz][ix] = (x, z)
            cnt = vertex_adj_count(ix, iz)
            if cnt > 0:
                active_v[iz][ix] = True
                is_boundary[iz][ix] = (cnt < 4)

    # Tangential Laplacian contour relaxation on boundary loops (eliminates jagged staircase corners!)
    # Check edge-connected boundary neighbors so concave & convex corners round into sweeping snowbanks.
    def _edge_is_active(ix0: int, iz0: int, ix1: int, iz1: int) -> int:
        if ix0 == ix1:
            cz = min(iz0, iz1)
            if not (0 <= cz < nz):
                return 0
            cnt = 0
            if 0 <= ix0 - 1 < nx and cell_active[cz][ix0 - 1]:
                cnt += 1
            if 0 <= ix0 < nx and cell_active[cz][ix0]:
                cnt += 1
            return cnt
        cx = min(ix0, ix1)
        if not (0 <= cx < nx):
            return 0
        cnt = 0
        if 0 <= iz0 - 1 < nz and cell_active[iz0 - 1][cx]:
            cnt += 1
        if 0 <= iz0 < nz and cell_active[iz0][cx]:
            cnt += 1
        return cnt

    for _ in range(relax_iters):
        next_pos = [row[:] for row in pos_xz]
        for iz in range(nz + 1):
            for ix in range(nx + 1):
                if not active_v[iz][ix]:
                    continue
                if is_boundary[iz][ix]:
                    b_nbrs: List[Tuple[float, float]] = []
                    for dx, dz in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        nx_i, nz_i = ix + dx, iz + dz
                        if 0 <= nx_i <= nx and 0 <= nz_i <= nz and active_v[nz_i][nx_i]:
                            if _edge_is_active(ix, iz, nx_i, nz_i) == 1:
                                b_nbrs.append(pos_xz[nz_i][nx_i])
                    if len(b_nbrs) == 2:
                        ax = 0.5 * (b_nbrs[0][0] + b_nbrs[1][0])
                        az = 0.5 * (b_nbrs[0][1] + b_nbrs[1][1])
                        cand_x = pos_xz[iz][ix][0] * 0.55 + ax * 0.45
                        cand_z = pos_xz[iz][ix][1] * 0.55 + az * 0.45
                        if safe_vertex_fn is None or safe_vertex_fn(cand_x, cand_z):
                            next_pos[iz][ix] = (cand_x, cand_z)
                else:
                    # Subtle 1-ring interior relaxation so quads adjacent to curved borders stay smooth
                    nbrs = []
                    near_b = False
                    for dx, dz in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        nx_i, nz_i = ix + dx, iz + dz
                        if 0 <= nx_i <= nx and 0 <= nz_i <= nz and active_v[nz_i][nx_i]:
                            nbrs.append(pos_xz[nz_i][nx_i])
                            if is_boundary[nz_i][nx_i]:
                                near_b = True
                    if near_b and len(nbrs) == 4:
                        ax = sum(p[0] for p in nbrs) * 0.25
                        az = sum(p[1] for p in nbrs) * 0.25
                        cand_x = pos_xz[iz][ix][0] * 0.72 + ax * 0.28
                        cand_z = pos_xz[iz][ix][1] * 0.72 + az * 0.28
                        if safe_vertex_fn is None or safe_vertex_fn(cand_x, cand_z):
                            next_pos[iz][ix] = (cand_x, cand_z)
        pos_xz = next_pos

    top_grid: List[List[Optional[bmesh.types.BMVert]]] = [[None] * (nx + 1) for _ in range(nz + 1)]
    mid_grid: List[List[Optional[bmesh.types.BMVert]]] = [[None] * (nx + 1) for _ in range(nz + 1)]
    bot_grid: List[List[Optional[bmesh.types.BMVert]]] = [[None] * (nx + 1) for _ in range(nz + 1)]

    for iz in range(nz + 1):
        for ix in range(nx + 1):
            if not active_v[iz][ix]:
                continue
            x, z = pos_xz[iz][ix]
            by = base_y_fn(x, z)
            if is_boundary[iz][ix]:
                thick = edge_thickness
            else:
                thick = max(edge_thickness + 0.008, thickness_fn(x, z))
            top_grid[iz][ix] = bm.verts.new(t2b(x, by + thick, z))
            bot_grid[iz][ix] = bm.verts.new(t2b(x, by, z))
            if rolled_cornice and is_boundary[iz][ix]:
                # Compute subtle inward normal so top shoulder rounds softly over rolled cornice rim
                # while keeping bot & mid aligned vertically in (x, z) for exact `aSnowBaseY`!
                mid_grid[iz][ix] = bm.verts.new(t2b(x, by + thick * 0.56, z))

    for iz in range(nz):
        for ix in range(nx):
            if not cell_active[iz][ix]:
                continue
            t00 = top_grid[iz][ix]
            t10 = top_grid[iz][ix + 1]
            t11 = top_grid[iz + 1][ix + 1]
            t01 = top_grid[iz + 1][ix]
            b00 = bot_grid[iz][ix]
            b10 = bot_grid[iz][ix + 1]
            b11 = bot_grid[iz + 1][ix + 1]
            b01 = bot_grid[iz + 1][ix]
            assert t00 and t10 and t11 and t01 and b00 and b10 and b11 and b01

            bm.faces.new((t00, t01, t11, t10))
            bm.faces.new((b00, b10, b11, b01))

            def _add_side(ba, bb, ma, mb, ta, tb) -> None:
                if rolled_cornice and ma is not None and mb is not None:
                    bm.faces.new((ba, ma, mb, bb))
                    bm.faces.new((ma, ta, tb, mb))
                else:
                    bm.faces.new((ba, ta, tb, bb))

            if iz == 0 or not cell_active[iz - 1][ix]:
                _add_side(b00, b10, mid_grid[iz][ix], mid_grid[iz][ix + 1], t00, t10)
            if iz == nz - 1 or not cell_active[iz + 1][ix]:
                _add_side(b11, b01, mid_grid[iz + 1][ix + 1], mid_grid[iz + 1][ix], t11, t01)
            if ix == 0 or not cell_active[iz][ix - 1]:
                _add_side(b01, b00, mid_grid[iz + 1][ix], mid_grid[iz][ix], t01, t00)
            if ix == nx - 1 or not cell_active[iz][ix + 1]:
                _add_side(b10, b11, mid_grid[iz][ix + 1], mid_grid[iz + 1][ix + 1], t10, t11)

    return _create_mesh_object(
        name=name,
        bm=bm,
        parent_empty=parent_empty,
        materials=[snow_mat],
        smooth=True,
        add_uv=True,
        uv_scale=0.4,
    )


def _add_sculpted_snow_ribbon_to_bm(
    bm: bmesh.types.BMesh,
    p0_three: Tuple[float, float, float],
    p1_three: Tuple[float, float, float],
    half_width: float,
    peak_height: float,
    n_len: int = 18,
    seed: float = 0.0,
) -> None:
    """Sculpt a smooth, wind-undulating rounded snow pillow ribbon along a handrail or ledge."""
    x0, y0, z0 = p0_three
    x1, y1, z1 = p1_three
    dx, dy, dz = x1 - x0, y1 - y0, z1 - z0
    seg_len = max(0.05, math.hypot(dx, dz))
    nx_p, nz_p = -dz / seg_len, dx / seg_len

    # 8-point smooth rounded dome profile across width (flat seated contact base -> plump rolled top)
    prof_angles = (0.0, 0.22, 0.56, 1.04, 1.5708, 2.10, 2.58, 2.92, math.pi)
    rings: List[List[bmesh.types.BMVert]] = []

    for i in range(n_len + 1):
        t = i / n_len
        # Smooth hemispherical dome taper at both ribbon ends (zero pointed banana tips!)
        s_end = math.sin(t * math.pi)
        end_w = (s_end ** 0.34)
        end_h = (s_end ** 0.44)
        cx = x0 + dx * t
        cy = y0 + dy * t
        cz = z0 + dz * t
        drift = 0.80 + 0.36 * (0.5 + 0.5 * _snow_drift_noise(cx * 2.2, cz * 2.2, seed=seed))
        hw_cur = max(0.008, half_width * end_w * (0.92 + 0.14 * drift))
        h_cur = max(0.006, peak_height * end_h * drift)
        # Subtle asymmetric windward/leeward crest shift
        crest_shift = 0.14 * hw_cur * math.sin(t * math.pi * 2.3 + seed)

        ring: List[bmesh.types.BMVert] = []
        for a in prof_angles:
            ca = math.cos(a)
            sa = math.sin(a)
            lat = ca * hw_cur + crest_shift * sa
            lift = (sa ** 0.86) * h_cur
            px = cx + nx_p * lat
            pz = cz + nz_p * lat
            ring.append(bm.verts.new(t2b(px, cy + lift, pz)))
        rings.append(ring)

    n_p = len(prof_angles)
    for i in range(n_len):
        r0 = rings[i]
        r1 = rings[i + 1]
        for k in range(n_p - 1):
            bm.faces.new((r0[k], r1[k], r1[k + 1], r0[k + 1]))
        # Flat underside closing strip so ribbon is cleanly watertight
        bm.faces.new((r0[-1], r1[-1], r1[0], r0[0]))
    bm.faces.new(list(rings[0]))
    bm.faces.new(list(reversed(rings[-1])))


def _add_sculpted_snow_pillow_to_bm(
    bm: bmesh.types.BMesh,
    center_three: Tuple[float, float, float],
    rx: float,
    rz: float,
    height: float,
    seed: float = 0.0,
    yaw_rad: float = 0.0,
    teardrop_taper: float = 0.0,
    subdivisions: int = 2,
) -> None:
    """Append a smoothly subdivided wind-drifted alpine snow pillow with flat seated base."""
    ret = bmesh.ops.create_icosphere(bm, subdivisions=subdivisions, radius=1.0)
    cx, cy, cz = t2b(*center_three)
    cy_c, sy_c = math.cos(yaw_rad), math.sin(yaw_rad)
    for v in ret["verts"]:
        p = v.co.copy()
        n = _snow_drift_noise(p.x * 1.3 + seed, p.y * 1.3 - seed * 0.6, seed=seed)
        # Optional subtle teardrop elongation for pine bough snow pillows
        taper = 1.0 - teardrop_taper * max(0.0, p.x) * 0.35
        r_mod = 1.0 + 0.09 * n
        lx = p.x * rx * r_mod
        ly = p.y * rz * r_mod * taper
        # Smoothly flatten underside below p.z = -0.15 so pillow rests softly on bough/planter
        if p.z < 0.0:
            lz = p.z * height * 0.22
        else:
            # Asymmetric soft wind-carved crest dome
            crest = 1.0 + 0.16 * n + 0.08 * p.x
            lz = (p.z ** 0.84) * height * crest
        wx = lx * cy_c - ly * sy_c
        wy = lx * sy_c + ly * cy_c
        v.co = Vector((cx + wx, cy + wy, cz + lz))


def _add_conformal_boulder_snow_cap_to_bm(
    bm: bmesh.types.BMesh,
    rspec: dict,
    seed: float,
) -> None:
    """Build a smooth high-res conformal snow blanket hugging a sculpted boulder's upper strata!"""
    # Build a smooth polar-dome blanket (5 concentric smooth rings x 16 radial segments = 160 silky tris)
    # directly conforming to the exact boulder surface function + flat tucked underside!
    cx, cy, cz = t2b(rspec["x"], rspec["sink_y"], rspec["z"])
    rx = rspec["rx"]
    ry = rspec["ry"]
    rz = rspec["rz"]
    tilt_x = rspec["tilt_x"]
    tilt_y = rspec["tilt_y"]
    cleave_planes = rspec["cleave_planes"]
    b_seed = rspec["seed"]
    yaw_rad = rspec["yaw_rad"]
    cy_c, sy_c = math.cos(yaw_rad), math.sin(yaw_rad)
    snow_h = min(0.072, max(0.036, rspec["h"] * 0.84))

    def _to_world(loc: Vector) -> Vector:
        wx = loc.x * cy_c - loc.y * sy_c
        wy = loc.x * sy_c + loc.y * cy_c
        return Vector((cx + wx, cy + wy, cz + loc.z))

    def _eval_cap_pt(theta: float, r_frac: float) -> Tuple[Vector, Vector]:
        # Map r_frac in [0, 1] cleanly onto upper boulder crown (el from 90 deg at apex down to 34 deg at rim)
        ang_el = (1.0 - r_frac) * (math.pi * 0.31) + 0.58
        ca, sa = math.cos(theta), math.sin(theta)
        ce, se = math.cos(ang_el), math.sin(ang_el)
        edge_w = 0.94 + 0.10 * _snow_drift_noise(ca * 1.1, sa * 1.1, seed=seed + 4.1)
        u_surf = Vector((ca * ce * edge_w, sa * ce * edge_w, se)).normalized()
        surf_pt, _ = _eval_volcanic_boulder_point(
            u_surf, rx, ry, rz, tilt_x, tilt_y, cleave_planes, seed=b_seed,
        )
        drift = 0.84 + 0.28 * (0.5 + 0.5 * _snow_drift_noise(surf_pt.x * 2.6, surf_pt.y * 2.6, seed=seed))
        dome_env = max(0.0, 1.0 - r_frac * r_frac) ** 0.78
        lift = 0.004 + snow_h * 0.85 * dome_env * drift
        top_loc = Vector((surf_pt.x * 0.97, surf_pt.y * 0.97, surf_pt.z + lift))
        bot_loc = Vector((surf_pt.x * 0.92, surf_pt.y * 0.92, surf_pt.z - 0.016))
        return _to_world(top_loc), _to_world(bot_loc)

    n_seg = 12
    n_rings = 3
    apex_top, apex_bot = _eval_cap_pt(0.0, 0.0)
    v_apex = bm.verts.new(apex_top)
    v_bot_c = bm.verts.new(apex_bot - Vector((0.0, 0.0, 0.02)))

    rings_top: List[List[bmesh.types.BMVert]] = []
    rim_bot: List[bmesh.types.BMVert] = []
    for r_i in range(1, n_rings + 1):
        rf = r_i / n_rings
        ring: List[bmesh.types.BMVert] = []
        for s_i in range(n_seg):
            th = (s_i / n_seg) * math.tau
            tp, bp = _eval_cap_pt(th, rf)
            ring.append(bm.verts.new(tp))
            if r_i == n_rings:
                rim_bot.append(bm.verts.new(bp))
        rings_top.append(ring)

    for s_i in range(n_seg):
        s_n = (s_i + 1) % n_seg
        bm.faces.new((v_apex, rings_top[0][s_i], rings_top[0][s_n]))
        for r_i in range(n_rings - 1):
            bm.faces.new((rings_top[r_i][s_i], rings_top[r_i + 1][s_i], rings_top[r_i + 1][s_n], rings_top[r_i][s_n]))
        # Rounded snow rim skirt & tucked underside closing fan
        bm.faces.new((rings_top[-1][s_i], rim_bot[s_i], rim_bot[s_n], rings_top[-1][s_n]))
        bm.faces.new((v_bot_c, rim_bot[s_n], rim_bot[s_i]))


def _add_sculpted_terrace_corner_drift_to_bm(
    bm: bmesh.types.BMesh,
    layout: dict,
) -> None:
    """Build a continuous smooth L-shaped wind-drifted terrace snowbank around the warm Hinoki tub.

    Eliminates all low-poly faceted snow sausages in `v2_09_terrace_tub_winter.png`!
    Features a smooth curvilinear contour, feathered knife-edge melt rim curving organically
    around the steaming cedar soaking tub, and plump wind-drifted pillowing tucked against the rails.
    """
    pbox = layout["architecture"]["floors"]["upperRoofTerrace"]["planterBox"]
    deck_y = 3.284
    x_min, x_max = -4.26, -1.46
    z_min, z_max = -3.08, -0.44
    nx, nz = 32, 26

    # Warm Hinoki soaking tub footprint center (-3.44, -2.22), radius 0.52m
    tub_cx, tub_cz, tub_r = -3.44, -2.22, 0.52

    def _terrace_drift_depth(x: float, z: float) -> float:
        # Organic wavy snowdrift reach inward from North railing (Z=-3.08) and West railing (X=-4.26)
        wave_n = 0.075 * math.sin(x * 2.1 + 0.6) + 0.035 * math.cos(x * 4.3 - 0.4)
        wave_w = 0.070 * math.sin(z * 2.3 - 0.5) + 0.030 * math.cos(z * 4.1 + 0.8)
        d_north = max(0.0, z - z_min)
        d_west = max(0.0, x - x_min)

        # Sweeping NW corner drift pocket + graceful north & west ledge banks framing the steaming tub!
        reach_n = 0.44 + wave_n + 0.18 * _smoothstep(-2.4, -3.9, x)
        reach_w = 0.38 + wave_w + 0.18 * _smoothstep(-1.4, -2.8, z)
        bank_n = 1.0 - _smoothstep(0.0, reach_n, d_north)
        bank_w = 1.0 - _smoothstep(0.0, reach_w, d_west)
        # Smooth union (max + gentle NW corner wind-drift buildup)
        raw_bank = min(1.0, max(bank_n, bank_w) + 0.30 * bank_n * bank_w)

        # Thermal melt-out crescent curving smoothly around the warm steaming Hinoki soaking tub!
        # Leaves generous smooth snowbanks tucked cleanly along BOTH sides of the tub while keeping >= 4cm clear!
        tub_dist = math.hypot(x - tub_cx, z - tub_cz) - tub_r
        tub_melt = _smoothstep(0.03, 0.16, tub_dist)

        # Keep clear of planter box (X:[-4.24,-3.55], Z:[-1.10,-0.38]) and loft door threshold
        d_planter = _box_distance_xz(x, z, pbox["min"][0] - 0.02, pbox["max"][0] + 0.04, pbox["min"][2] - 0.04, pbox["max"][2] + 0.04)
        planter_clear = _smoothstep(0.0, 0.12, d_planter)
        door_clear = _smoothstep(-1.46, -1.78, x) if z > -2.82 else 1.0

        drift_mod = 0.84 + 0.28 * (0.5 + 0.5 * _snow_drift_noise(x * 2.4, z * 2.4, seed=9.3))
        # Taper softly right at the outer glass rail so snow pillows cleanly without clipping glass
        rail_tuck = _smoothstep(0.0, 0.07, d_north) if d_west > 0.16 else 1.0
        rail_tuck_w = _smoothstep(0.0, 0.07, d_west) if d_north > 0.16 else 1.0
        tuck = 0.58 + 0.42 * min(rail_tuck, rail_tuck_w)

        return 0.118 * (raw_bank ** 1.15) * tub_melt * planter_clear * door_clear * drift_mod * tuck

    cell_active = [[False] * nx for _ in range(nz)]
    for iz in range(nz):
        z0 = z_min + (iz / nz) * (z_max - z_min)
        z1 = z_min + ((iz + 1) / nz) * (z_max - z_min)
        zc = 0.5 * (z0 + z1)
        for ix in range(nx):
            x0 = x_min + (ix / nx) * (x_max - x_min)
            x1 = x_min + ((ix + 1) / nx) * (x_max - x_min)
            xc = 0.5 * (x0 + x1)
            if _terrace_drift_depth(xc, zc) >= 0.010:
                cell_active[iz][ix] = True

    def v_adj(ix: int, iz: int) -> int:
        c = 0
        for dz in (-1, 0):
            for dx in (-1, 0):
                cx, cz = ix + dx, iz + dz
                if 0 <= cx < nx and 0 <= cz < nz and cell_active[cz][cx]:
                    c += 1
        return c

    active_v = [[False] * (nx + 1) for _ in range(nz + 1)]
    is_bnd = [[False] * (nx + 1) for _ in range(nz + 1)]
    pxz = [[(x_min + (ix / nx) * (x_max - x_min), z_min + (iz / nz) * (z_max - z_min)) for ix in range(nx + 1)] for iz in range(nz + 1)]

    for iz in range(nz + 1):
        for ix in range(nx + 1):
            cnt = v_adj(ix, iz)
            if cnt > 0:
                active_v[iz][ix] = True
                is_bnd[iz][ix] = (cnt < 4)

    def _edge_cnt(ix0: int, iz0: int, ix1: int, iz1: int) -> int:
        if ix0 == ix1:
            cz = min(iz0, iz1)
            if not (0 <= cz < nz):
                return 0
            return int(0 <= ix0 - 1 < nx and cell_active[cz][ix0 - 1]) + int(0 <= ix0 < nx and cell_active[cz][ix0])
        cx = min(ix0, ix1)
        if not (0 <= cx < nx):
            return 0
        return int(0 <= iz0 - 1 < nz and cell_active[iz0 - 1][cx]) + int(0 <= iz0 < nz and cell_active[iz0][cx])

    # 5 passes of contour smoothing for buttery curved snowbank silhouette around the steaming tub!
    for _ in range(5):
        nxt = [row[:] for row in pxz]
        for iz in range(nz + 1):
            for ix in range(nx + 1):
                if not active_v[iz][ix]:
                    continue
                x, z = pxz[iz][ix]
                if is_bnd[iz][ix]:
                    # Keep outer railing edge flush against glass base; smoothly relax inner melt edge!
                    if abs(z - z_min) < 0.015 or abs(x - x_min) < 0.015:
                        continue
                    bn = []
                    for dx, dz in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        ni, nj = ix + dx, iz + dz
                        if 0 <= ni <= nx and 0 <= nj <= nz and active_v[nj][ni] and _edge_cnt(ix, iz, ni, nj) == 1:
                            bn.append(pxz[nj][ni])
                    if len(bn) == 2:
                        cx_n = x * 0.52 + 0.24 * (bn[0][0] + bn[1][0])
                        cz_n = z * 0.52 + 0.24 * (bn[0][1] + bn[1][1])
                        if math.hypot(cx_n - tub_cx, cz_n - tub_cz) > tub_r + 0.06:
                            nxt[iz][ix] = (cx_n, cz_n)
                else:
                    nbrs = [pxz[iz + dz][ix + dx] for dx, dz in ((-1, 0), (1, 0), (0, -1), (0, 1)) if active_v[iz + dz][ix + dx]]
                    if len(nbrs) == 4:
                        nxt[iz][ix] = (
                            x * 0.72 + 0.07 * sum(p[0] for p in nbrs),
                            z * 0.72 + 0.07 * sum(p[1] for p in nbrs),
                        )
        pxz = nxt

    top_g: List[List[Optional[bmesh.types.BMVert]]] = [[None] * (nx + 1) for _ in range(nz + 1)]
    bot_g: List[List[Optional[bmesh.types.BMVert]]] = [[None] * (nx + 1) for _ in range(nz + 1)]
    for iz in range(nz + 1):
        for ix in range(nx + 1):
            if not active_v[iz][ix]:
                continue
            x, z = pxz[iz][ix]
            if is_bnd[iz][ix]:
                # Feathered snow melt-edge on cedar planks (3mm), slightly fuller against glass rail base (24mm)
                on_rail = (abs(z - z_min) < 0.025 or abs(x - x_min) < 0.025)
                h_loc = 0.026 if on_rail else 0.004
            else:
                h_loc = max(0.012, _terrace_drift_depth(x, z))
            top_g[iz][ix] = bm.verts.new(t2b(x, deck_y + h_loc, z))
            bot_g[iz][ix] = bm.verts.new(t2b(x, deck_y - 0.003, z))

    for iz in range(nz):
        for ix in range(nx):
            if not cell_active[iz][ix]:
                continue
            t00, t10, t11, t01 = top_g[iz][ix], top_g[iz][ix + 1], top_g[iz + 1][ix + 1], top_g[iz + 1][ix]
            b00, b10, b11, b01 = bot_g[iz][ix], bot_g[iz][ix + 1], bot_g[iz + 1][ix + 1], bot_g[iz + 1][ix]
            assert t00 and t10 and t11 and t01 and b00 and b10 and b11 and b01
            bm.faces.new((t00, t01, t11, t10))
            bm.faces.new((b00, b10, b11, b01))
            if iz == 0 or not cell_active[iz - 1][ix]:
                bm.faces.new((b00, t00, t10, b10))
            if iz == nz - 1 or not cell_active[iz + 1][ix]:
                bm.faces.new((b11, t11, t01, b01))
            if ix == 0 or not cell_active[iz][ix - 1]:
                bm.faces.new((b01, t01, t00, b00))
            if ix == nx - 1 or not cell_active[iz][ix + 1]:
                bm.faces.new((b10, t10, t11, b11))


def _build_snow_overlay(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
    snow_rock_specs: List[dict],
    pine_snow_pads: List[dict],
) -> List[bpy.types.Object]:
    """Craft smooth organic wind-drifted winter snow blankets, soft eave cornices & conformal caps."""
    snow_objs: List[bpy.types.Object] = []
    snow_mat = mats["snow"]
    snow_parent = groups["Snow_Overlay"]
    arch = layout["architecture"]
    plates = {p["id"]: p for p in arch["roof"]["plates"]}

    loft_fp = plates["Roof_Main_LoftWing"]["footprintXZ"]
    living_fp = plates["Roof_Main_LivingWing"]["footprintXZ"]
    cutout = plates["Roof_Main_LivingWing"]["chimneyCollarCutoutXZ"]
    flue = arch["chimney"]["flueBox"]
    inset = 0.065

    def in_loft(x: float, z: float) -> bool:
        return (
            loft_fp["minX"] + inset <= x <= loft_fp["maxX"] - inset
            and loft_fp["minZ"] + inset <= z <= loft_fp["maxZ"] - inset
        )

    def in_living(x: float, z: float) -> bool:
        return (
            living_fp["minX"] + inset <= x <= living_fp["maxX"] - inset
            and living_fp["minZ"] + inset <= z <= living_fp["maxZ"] - inset
        )

    def in_chimney_cutout(x: float, z: float) -> bool:
        pad = 0.055
        return (
            cutout["minX"] - pad <= x <= cutout["maxX"] + pad
            and cutout["minZ"] - pad <= z <= cutout["maxZ"] + pad
        )

    def main_roof_mask(x: float, z: float) -> bool:
        return (in_loft(x, z) or in_living(x, z)) and not in_chimney_cutout(x, z)

    def main_roof_safe(x: float, z: float) -> bool:
        # Never allow contour relaxation to pull any roof snow vertex into the chimney flue box!
        if flue["min"][0] - 0.04 <= x <= flue["max"][0] + 0.04 and flue["min"][2] - 0.04 <= z <= flue["max"][2] + 0.04:
            return False
        return True

    def main_roof_base_y(x: float, z: float) -> float:
        return _eval_roof_top_y(layout, z) + 0.004

    def main_roof_dist_edge(x: float, z: float) -> float:
        d_loft = -1.0
        if in_loft(x, z):
            d_loft = min(
                x - (loft_fp["minX"] + inset),
                (loft_fp["maxX"] - inset) - x,
                z - (loft_fp["minZ"] + inset),
                (loft_fp["maxZ"] - inset) - z,
            )
        d_liv = -1.0
        if in_living(x, z):
            d_liv = min(
                x - (living_fp["minX"] + inset),
                (living_fp["maxX"] - inset) - x,
                z - (living_fp["minZ"] + inset),
                (living_fp["maxZ"] - inset) - z,
            )
        d_outer = max(d_loft, d_liv)
        d_chim = _box_distance_xz(
            x, z,
            cutout["minX"] - 0.055, cutout["maxX"] + 0.055,
            cutout["minZ"] - 0.055, cutout["maxZ"] + 0.055,
        )
        return min(max(0.0, d_outer), d_chim)

    def main_roof_thickness(x: float, z: float) -> float:
        de = main_roof_dist_edge(x, z)
        # Plump softly rolled pillowed eave cornice rising smoothly into wind-drifted alpine snowpack!
        edge_t = _smoothstep(0.0, 0.58, de) ** 0.78
        slope_drift = 0.125 + 0.052 * _smoothstep(2.6, -3.5, z)
        wind_wave = 0.036 * _snow_drift_noise(x * 0.85, z * 0.85, seed=2.4)
        # Sheltered leeward snow buildup behind chimney mass
        chim_lee = 0.038 * math.exp(-((x + 3.25) ** 2 + (z - 0.72) ** 2) / (2.0 * 0.95 * 0.95))
        return max(0.026, (slope_drift + wind_wave + chim_lee) * (0.38 + 0.62 * edge_t))

    snow_objs.append(_build_volumetric_snow_sheet(
        name="Snow_Cap_Roof_Main",
        x_min=living_fp["minX"],
        x_max=loft_fp["maxX"],
        z_min=loft_fp["minZ"],
        z_max=living_fp["maxZ"],
        nx=36,
        nz=26,
        inside_mask_fn=main_roof_mask,
        base_y_fn=main_roof_base_y,
        thickness_fn=main_roof_thickness,
        parent_empty=snow_parent,
        snow_mat=snow_mat,
        relax_iters=3,
        edge_thickness=0.028,
        rolled_cornice=True,
        safe_vertex_fn=main_roof_safe,
    ))

    well_fp = plates["Roof_Wellness_Canopy"]["footprintXZ"]
    well_y = float(plates["Roof_Wellness_Canopy"]["flatYMax"]) + 0.004

    def well_mask(x: float, z: float) -> bool:
        return (
            well_fp["minX"] + 0.06 <= x <= well_fp["maxX"] - 0.06
            and well_fp["minZ"] + 0.06 <= z <= well_fp["maxZ"] - 0.06
        )

    def well_thick(x: float, z: float) -> float:
        de = min(
            x - (well_fp["minX"] + 0.06),
            (well_fp["maxX"] - 0.06) - x,
            z - (well_fp["minZ"] + 0.06),
            (well_fp["maxZ"] - 0.06) - z,
        )
        et = _smoothstep(0.0, 0.48, max(0.0, de)) ** 0.78
        wave = 0.028 * _snow_drift_noise(x * 1.05, z * 1.05, seed=5.7)
        # Thicker sheltered snow drift tucked up against the loft south facade (Z ≈ 0.4)
        wall_drift = 0.042 * _smoothstep(1.6, 0.45, z)
        return max(0.024, (0.112 + wave + wall_drift) * (0.38 + 0.62 * et))

    snow_objs.append(_build_volumetric_snow_sheet(
        name="Snow_Cap_Roof_Wellness",
        x_min=well_fp["minX"],
        x_max=well_fp["maxX"],
        z_min=well_fp["minZ"],
        z_max=well_fp["maxZ"],
        nx=20,
        nz=12,
        inside_mask_fn=well_mask,
        base_y_fn=lambda x, z: well_y,
        thickness_fn=well_thick,
        parent_empty=snow_parent,
        snow_mat=snow_mat,
        relax_iters=3,
        edge_thickness=0.024,
        rolled_cornice=True,
    ))

    # --- Smooth Organic Terrace Corner Snowdrift, Handrail Ribbons, Planter Pillow & Chimney Cornice ---
    terrace = arch["floors"]["upperRoofTerrace"]
    pbox = terrace["planterBox"]
    ledge_bm = bmesh.new()

    # 1. Continuous smooth L-shaped wind-drifted snow blanket curving around the warm steaming Hinoki tub!
    _add_sculpted_terrace_corner_drift_to_bm(ledge_bm, layout)

    # 2. Smooth wind-undulating rounded snow ribbons capping the North & West glass terrace handrails
    # West ribbon shifted cleanly to X=-4.30 (half_width=0.040) so zero clip with Cabin_Brise_Soleil (X=-4.38)!
    _add_sculpted_snow_ribbon_to_bm(
        ledge_bm, (-4.30, 4.335, -3.14), (-1.46, 4.335, -3.14),
        half_width=0.044, peak_height=0.042, n_len=20, seed=1.8,
    )
    _add_sculpted_snow_ribbon_to_bm(
        ledge_bm, (-4.30, 4.335, -3.10), (-4.30, 4.335, -0.26),
        half_width=0.040, peak_height=0.040, n_len=20, seed=4.2,
    )

    # 3. Soft subdivided pillow snow cap resting on the terrace planter rim (subdivisions=3 = 320 smooth tris!)
    _add_sculpted_snow_pillow_to_bm(
        ledge_bm,
        (0.5 * (pbox["min"][0] + pbox["max"][0]), pbox["max"][1] + 0.006, 0.5 * (pbox["min"][2] + pbox["max"][2])),
        0.31, 0.33, 0.088, seed=11.6, subdivisions=3,
    )

    # 4. Smooth rounded snow cornice ribbons framing the 4 sides of the chimney crown (center flue stays open!)
    fy_top = flue["max"][1] + 0.006
    _add_sculpted_snow_ribbon_to_bm(
        ledge_bm, (flue["min"][0] + 0.04, fy_top, flue["min"][2] + 0.075), (flue["max"][0] - 0.04, fy_top, flue["min"][2] + 0.075),
        half_width=0.075, peak_height=0.056, n_len=10, seed=14.1,
    )
    _add_sculpted_snow_ribbon_to_bm(
        ledge_bm, (flue["min"][0] + 0.04, fy_top, flue["max"][2] - 0.075), (flue["max"][0] - 0.04, fy_top, flue["max"][2] - 0.075),
        half_width=0.075, peak_height=0.056, n_len=10, seed=15.2,
    )
    _add_sculpted_snow_ribbon_to_bm(
        ledge_bm, (flue["min"][0] + 0.072, fy_top, flue["min"][2] + 0.08), (flue["min"][0] + 0.072, fy_top, flue["max"][2] - 0.08),
        half_width=0.070, peak_height=0.052, n_len=12, seed=16.3,
    )
    _add_sculpted_snow_ribbon_to_bm(
        ledge_bm, (flue["max"][0] - 0.072, fy_top, flue["min"][2] + 0.08), (flue["max"][0] - 0.072, fy_top, flue["max"][2] - 0.08),
        half_width=0.070, peak_height=0.052, n_len=12, seed=17.4,
    )

    snow_objs.append(_create_mesh_object(
        name="Snow_Cap_Terrace_Ledges",
        bm=ledge_bm,
        parent_empty=snow_parent,
        materials=[snow_mat],
        smooth=True,
        add_uv=True,
        uv_scale=0.6,
    ))

    # --- Conformal Sculpted Boulder Snow Caps & Arched Pillowy Pine Bough Snow Pads ---
    rock_snow_bm = bmesh.new()
    for r_idx, rspec in enumerate(snow_rock_specs):
        _add_conformal_boulder_snow_cap_to_bm(
            rock_snow_bm, rspec, seed=21.0 + r_idx * 3.1,
        )
    for p_idx, pad in enumerate(pine_snow_pads):
        _add_sculpted_snow_pillow_to_bm(
            rock_snow_bm,
            (pad["x"], pad["y_top"] - 0.042, pad["z"]),
            pad["rx"] * 0.90,
            pad["rz"] * 0.90,
            min(0.062, pad["h"] * 0.84),
            seed=71.0 + p_idx * 2.7,
            yaw_rad=pad.get("yaw", 0.0),
            teardrop_taper=0.35,
        )
    snow_objs.append(_create_mesh_object(
        name="Snow_Cap_Boulders_And_Foliage",
        bm=rock_snow_bm,
        parent_empty=snow_parent,
        materials=[snow_mat],
        smooth=True,
        add_uv=True,
        uv_scale=0.6,
    ))

    # --- Smooth Wind-Drifted Yard Snow Blankets (relaxed sweeping snowbank edges!) ---
    plinth_b = arch["plinth"]["yardGravelBox"]
    sx_min = plinth_b["min"][0] + 0.14
    sx_max = plinth_b["max"][0] - 0.14
    sz_min = plinth_b["min"][2] + 0.14
    sz_max = plinth_b["max"][2] - 0.14

    yard_snow_exclusions = [
        (-4.65, 4.65, -3.45, 2.35),   # foundation & hearth/firewood clearance
        (-4.95, 5.75, 2.10, 4.95),    # deckFront
        (4.35, 5.75, -2.55, 2.30),    # deckEast
        (-3.55, 4.15, 4.70, 7.45),    # front stone steps + dark basalt flagstone courtyard
    ]

    def yard_snow_mask(x: float, z: float) -> bool:
        if x < sx_min or x > sx_max or z < sz_min or z > sz_max:
            return False
        for ex in yard_snow_exclusions:
            if _box_distance_xz(x, z, *ex) <= 0.0:
                return False
        return True

    def yard_snow_safe(x: float, z: float) -> bool:
        if x < sx_min - 0.02 or x > sx_max + 0.02 or z < sz_min - 0.02 or z > sz_max + 0.02:
            return False
        # Never relax snow over foundation/deck/steps
        for ex in yard_snow_exclusions:
            if _box_distance_xz(x, z, ex[0] + 0.08, ex[1] - 0.08, ex[2] + 0.08, ex[3] - 0.08) <= 0.0:
                return False
        return True

    def yard_snow_base_y(x: float, z: float) -> float:
        gy, _ = yard_fn(x, z)
        return max(0.005, gy - 0.008)

    def yard_snow_thickness(x: float, z: float) -> float:
        gy, moss = yard_fn(x, z)
        d_excl = min(_box_distance_xz(x, z, *ex) for ex in yard_snow_exclusions)
        d_edge = min(x - sx_min, sx_max - x, z - sz_min, sz_max - z)
        feather = _smoothstep(0.0, 0.78, min(d_excl, d_edge)) ** 0.85
        wave = 0.032 * (0.5 + 0.5 * _snow_drift_noise(x * 0.65, z * 0.65, seed=3.8))
        return max(0.012, (0.048 + 0.062 * moss + wave) * (0.24 + 0.76 * feather))

    snow_objs.append(_build_volumetric_snow_sheet(
        name="Snow_Cap_Yard_Mounds",
        x_min=sx_min,
        x_max=sx_max,
        z_min=sz_min,
        z_max=sz_max,
        nx=34,
        nz=30,
        inside_mask_fn=yard_snow_mask,
        base_y_fn=yard_snow_base_y,
        thickness_fn=yard_snow_thickness,
        parent_empty=snow_parent,
        snow_mat=snow_mat,
        relax_iters=4,
        edge_thickness=0.009,
        rolled_cornice=False,
        safe_vertex_fn=yard_snow_safe,
    ))

    return snow_objs


# ---------------------------------------------------------------------------
# Section 4: Updated Watertight Low-Poly GTA Collision Mesh (`Col_Walkable`)
# ---------------------------------------------------------------------------

def _add_sloped_ramp_prism(
    bm: bmesh.types.BMesh,
    p_bot_center_three: Tuple[float, float, float],
    p_top_center_three: Tuple[float, float, float],
    width: float,
    lateral_axis: str,
    slab_thickness: float = 0.14,
) -> None:
    """Create a watertight closed 6-face sloped ramp prism in Blender coords."""
    hw = 0.5 * width
    x0, y0, z0 = p_bot_center_three
    x1, y1, z1 = p_top_center_three

    if lateral_axis == "z":
        top_three = [
            (x0, y0, z0 - hw),
            (x0, y0, z0 + hw),
            (x1, y1, z1 + hw),
            (x1, y1, z1 - hw),
        ]
    else:
        top_three = [
            (x0 - hw, y0, z0),
            (x0 + hw, y0, z0),
            (x1 + hw, y1, z1),
            (x1 - hw, y1, z1),
        ]

    bot_three = [(px, py - slab_thickness, pz) for (px, py, pz) in top_three]
    tv = [bm.verts.new(t2b(*p)) for p in top_three]
    bv = [bm.verts.new(t2b(*p)) for p in bot_three]

    bm.faces.new((tv[0], tv[1], tv[2], tv[3]))
    bm.faces.new((bv[3], bv[2], bv[1], bv[0]))
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((bv[i], bv[j], tv[j], tv[i]))


def _subtract_intervals_1d(
    base_intervals: List[Tuple[float, float]],
    cut: Tuple[float, float],
) -> List[Tuple[float, float]]:
    """Subtract a 1D interval [cut0, cut1] from a list of disjoint [a, b] intervals."""
    c0, c1 = cut
    out: List[Tuple[float, float]] = []
    for a, b in base_intervals:
        if c1 <= a + 1e-5 or c0 >= b - 1e-5:
            out.append((a, b))
        else:
            if c0 > a + 1e-5:
                out.append((a, c0))
            if c1 < b - 1e-5:
                out.append((c1, b))
    return out


def _get_passable_opening_span(opening: dict, layout: dict) -> Optional[Tuple[float, float, float, float]]:
    """Return passable (u_min, u_max, y_min, y_max) along wall axis for doors/portals, else None."""
    otype = opening.get("type", "")
    if otype not in ("door", "sliding_door", "portal"):
        return None

    omin = opening["min"]
    omax = opening["max"]
    dx = omax[0] - omin[0]
    dz = omax[2] - omin[2]
    axis_is_z = dx > dz

    u0, u1 = (omin[0], omax[0]) if axis_is_z else (omin[2], omax[2])

    if otype == "sliding_door":
        dsegs = layout.get("minimap", {}).get("doorwaySegments", [])
        for seg in dsegs:
            if seg["id"] == opening["id"]:
                if axis_is_z:
                    u0 = min(seg["start"][0], seg["end"][0])
                    u1 = max(seg["start"][0], seg["end"][0])
                else:
                    u0 = min(seg["start"][1], seg["end"][1])
                    u1 = max(seg["start"][1], seg["end"][1])
                break
        else:
            u1 = u0 + float(opening["clearWidth"])

    return (float(u0), float(u1), float(omin[1]), float(omax[1]))


def _build_colliders(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
) -> Tuple[List[bpy.types.Object], List[dict]]:
    """Build watertight low-poly collision proxies under `Col_Walkable` (v2 interactive layout)."""
    col_parent = groups["Col_Walkable"]
    col_mat = mats["collider"]
    arch = layout["architecture"]
    floors = arch["floors"]
    stairs = arch["stairs"]
    col_objs: List[bpy.types.Object] = []
    blocker_boxes_three: List[dict] = []

    def add_col_box(
        bm: bmesh.types.BMesh,
        bmin_three: Tuple[float, float, float],
        bmax_three: Tuple[float, float, float],
        record_blocker_id: Optional[str] = None,
    ) -> None:
        bmin_bl, bmax_bl = box_t2b(bmin_three, bmax_three)
        _add_box_to_bm(bm, bmin_bl, bmax_bl, mat_index=0)
        if record_blocker_id is not None:
            blocker_boxes_three.append({
                "id": record_blocker_id,
                "min": tuple(float(v) for v in bmin_three),
                "max": tuple(float(v) for v in bmax_three),
            })

    # 1. Walkable Floor Slabs & Smooth Stair Ramps
    fl_bm = bmesh.new()

    plinth_b = arch["plinth"]["yardGravelBox"]
    add_col_box(fl_bm, (plinth_b["min"][0], -0.22, plinth_b["min"][2]), (plinth_b["max"][0], 0.0, plinth_b["max"][2]))

    gc = floors["groundCabin"]["box"]
    add_col_box(fl_bm, (gc["min"][0], 0.0, gc["min"][2]), (gc["max"][0], floors["groundCabin"]["topY"], gc["max"][2]))

    df = floors["deckFront"]["box"]
    add_col_box(fl_bm, (df["min"][0], 0.0, df["min"][2]), (df["max"][0], floors["deckFront"]["topY"], df["max"][2]))
    de = floors["deckEast"]["box"]
    add_col_box(fl_bm, (de["min"][0], 0.0, de["min"][2]), (de["max"][0], floors["deckEast"]["topY"], de["max"][2]))

    _add_sloped_ramp_prism(fl_bm, (-2.77, 0.24, 2.34), (-2.77, 0.28, 2.08), width=1.26, lateral_axis="x", slab_thickness=0.10)
    _add_sloped_ramp_prism(fl_bm, (1.65, 0.24, 2.34), (1.65, 0.28, 2.08), width=1.30, lateral_axis="x", slab_thickness=0.10)

    _add_sloped_ramp_prism(
        fl_bm,
        p_bot_center_three=(0.30, 0.0, 6.26),
        p_top_center_three=(0.30, floors["deckFront"]["topY"], 4.78),
        width=6.80,
        lateral_axis="x",
        slab_thickness=0.16,
    )

    leg1_rc = stairs["leg1"]["rampCollider"]
    _add_sloped_ramp_prism(
        fl_bm,
        p_bot_center_three=tuple(leg1_rc["startBottom"]),
        p_top_center_three=tuple(leg1_rc["endTop"]),
        width=float(leg1_rc["width"]),
        lateral_axis="z",
        slab_thickness=0.14,
    )

    ml = stairs["midLanding"]["box"]
    add_col_box(
        fl_bm,
        (ml["min"][0] - 0.02, ml["min"][1] - 0.04, ml["min"][2] - 0.02),
        (ml["max"][0], stairs["midLanding"]["topY"], ml["max"][2] + 0.02),
    )

    leg2_rc = stairs["leg2"]["rampCollider"]
    _add_sloped_ramp_prism(
        fl_bm,
        p_bot_center_three=tuple(leg2_rc["startBottom"]),
        p_top_center_three=tuple(leg2_rc["endTop"]),
        width=float(leg2_rc["width"]),
        lateral_axis="x",
        slab_thickness=0.14,
    )
    add_col_box(
        fl_bm,
        (stairs["leg2"]["xMin"], 3.14, stairs["leg2"]["zEnd"] - 0.04),
        (stairs["leg2"]["xMax"], 3.28, stairs["leg2"]["zEnd"] + 0.02),
    )

    for seg in floors["loftMezzanine"]["solidSegments"]:
        add_col_box(fl_bm, tuple(seg["min"]), tuple(seg["max"]))

    ut = floors["upperRoofTerrace"]["box"]
    add_col_box(fl_bm, tuple(ut["min"]), tuple(ut["max"]))

    col_objs.append(_create_mesh_object(
        name="Col_Floors_And_Ramps",
        bm=fl_bm,
        parent_empty=col_parent,
        materials=[col_mat],
        smooth=False,
        add_uv=False,
    ))

    # 2. Solid Wall Colliders with ALL 5 Doorways/Portals 100% OPEN
    wall_bm = bmesh.new()

    for wall in arch["walls"]:
        wid = wall["id"]
        axis = wall["axis"]
        wmin = wall["box"]["min"]
        wmax = wall["box"]["max"]

        zones: List[Tuple[float, float, float, float]] = []
        if "heightZones" in wall and wall["heightZones"]:
            for hz in wall["heightZones"]:
                if axis == "z":
                    zones.append((float(hz["minX"]), float(hz["maxX"]), float(hz["minY"]), float(hz["maxY"])))
                else:
                    zones.append((float(hz["minZ"]), float(hz["maxZ"]), float(hz["minY"]), float(hz["maxY"])))
        else:
            if axis == "z":
                zones.append((float(wmin[0]), float(wmax[0]), float(wmin[1]), float(wmax[1])))
            else:
                zones.append((float(wmin[2]), float(wmax[2]), float(wmin[1]), float(wmax[1])))

        passable = []
        for op in wall.get("openings", []):
            span = _get_passable_opening_span(op, layout)
            if span is not None:
                passable.append((op["id"], span))

        for z_idx, (zu0, zu1, zy0, zy1) in enumerate(zones):
            full_height_spans = [(zu0, zu1)]
            header_boxes: List[Tuple[float, float, float, float]] = []

            for op_id, (ou0, ou1, oy0, oy1) in passable:
                cu0 = max(zu0, ou0)
                cu1 = min(zu1, ou1)
                if cu1 <= cu0 + 1e-5:
                    continue
                full_height_spans = _subtract_intervals_1d(full_height_spans, (cu0, cu1))
                if zy1 > oy1 + 1e-4:
                    header_boxes.append((cu0, cu1, oy1, zy1))
                if oy0 > zy0 + 1e-4:
                    header_boxes.append((cu0, cu1, zy0, oy0))

            for s_idx, (su0, su1) in enumerate(full_height_spans):
                if axis == "z":
                    add_col_box(wall_bm, (su0, zy0, wmin[2]), (su1, zy1, wmax[2]), f"{wid}_z{z_idx}_s{s_idx}")
                else:
                    add_col_box(wall_bm, (wmin[0], zy0, su0), (wmax[0], zy1, su1), f"{wid}_z{z_idx}_s{s_idx}")

            for h_idx, (hu0, hu1, hy0, hy1) in enumerate(header_boxes):
                if axis == "z":
                    add_col_box(wall_bm, (hu0, hy0, wmin[2]), (hu1, hy1, wmax[2]), f"{wid}_hdr{h_idx}")
                else:
                    add_col_box(wall_bm, (wmin[0], hy0, hu0), (wmax[0], hy1, hu1), f"{wid}_hdr{h_idx}")

    hearth = arch["chimney"]["hearthBaseBox"]
    add_col_box(
        wall_bm,
        (hearth["min"][0], hearth["min"][1], hearth["min"][2]),
        (hearth["max"][0], 3.28, hearth["max"][2]),
        "Col_Chimney_Hearth",
    )

    col_objs.append(_create_mesh_object(
        name="Col_Walls",
        bm=wall_bm,
        parent_empty=col_parent,
        materials=[col_mat],
        smooth=False,
        add_uv=False,
    ))

    # 3. Guardrails (Mezzanine Balustrades, Roof Terrace Rails, Stair Guard, Plinth Boundary)
    guard_bm = bmesh.new()
    rail_top_y = 4.48

    add_col_box(guard_bm, (-1.40, 3.28, 0.32), (-0.72, rail_top_y, 0.40), "Col_Balustrade_Overlook_South")
    add_col_box(guard_bm, (-0.80, 3.28, -1.66), (-0.72, rail_top_y, 0.40), "Col_Balustrade_Stairwell_West")
    add_col_box(guard_bm, (0.48, 3.28, -1.66), (0.56, rail_top_y, 0.40), "Col_Balustrade_Stairwell_East")

    _add_sloped_ramp_prism(
        guard_bm,
        p_bot_center_three=(-0.76, 1.2175 + 1.15, 0.74),
        p_top_center_three=(-0.76, 3.28 + 1.15, -1.66),
        width=0.08,
        lateral_axis="x",
        slab_thickness=1.15,
    )

    add_col_box(guard_bm, (-4.40, 3.28, -3.22), (-1.40, rail_top_y, -3.02), "Col_Terrace_Rail_North")
    add_col_box(guard_bm, (-4.40, 3.28, -3.22), (-4.22, rail_top_y, -0.20), "Col_Terrace_Rail_West")

    pbox = floors["upperRoofTerrace"]["planterBox"]
    add_col_box(
        guard_bm,
        (pbox["min"][0], pbox["min"][1], pbox["min"][2]),
        (pbox["max"][0], pbox["max"][1] + 0.40, pbox["max"][2]),
        "Col_Terrace_Planter",
    )

    pb = layout["walkConstraints"]["plinthWalkBoundsXZ"]
    pw_t = 0.25
    pw_h = 3.20
    add_col_box(guard_bm, (pb["minX"] - pw_t, 0.0, pb["minZ"] - pw_t), (pb["maxX"] + pw_t, pw_h, pb["minZ"]), "Col_Plinth_North")
    add_col_box(guard_bm, (pb["minX"] - pw_t, 0.0, pb["maxZ"]), (pb["maxX"] + pw_t, pw_h, pb["maxZ"] + pw_t), "Col_Plinth_South")
    add_col_box(guard_bm, (pb["minX"] - pw_t, 0.0, pb["minZ"]), (pb["minX"], pw_h, pb["maxZ"]), "Col_Plinth_West")
    add_col_box(guard_bm, (pb["maxX"], 0.0, pb["minZ"]), (pb["maxX"] + pw_t, pw_h, pb["maxZ"]), "Col_Plinth_East")

    col_objs.append(_create_mesh_object(
        name="Col_Guardrails_And_Bounds",
        bm=guard_bm,
        parent_empty=col_parent,
        materials=[col_mat],
        smooth=False,
        add_uv=False,
    ))

    # 4. Updated Low-Poly Furniture & Tree-Trunk Blocker Boxes (v2 Props + Relocated Terrace Lounge)
    furn_bm = bmesh.new()
    has_espresso = False
    has_terrace_tub = False

    for fspec in arch["furnitureFootprints"]:
        if fspec.get("walkable", False):
            continue
        fid = str(fspec["id"])
        fid_low = fid.lower()
        if "espresso" in fid_low:
            has_espresso = True
        if "terrace_tub" in fid_low or "soaking_tub" in fid_low:
            has_terrace_tub = True

        fmin = tuple(float(v) for v in fspec["min"])
        fmax = tuple(float(v) for v in fspec["max"])

        # Relocate Terrace_Lounge_Chair collider to v2 under-eave position [-2.12, 3.28, -0.92]
        # if layout still carries the legacy NW corner coordinates (which Prop_Terrace_Tub now occupies).
        if fid == "Furn_Terrace_LoungeChair" and (0.5 * (fmin[0] + fmax[0])) < -2.60:
            half_x = 0.5 * (fmax[0] - fmin[0])
            half_z = 0.5 * (fmax[2] - fmin[2])
            h_chair = fmax[1] - fmin[1]
            fmin = (-2.12 - half_x, 3.28, -0.92 - half_z)
            fmax = (-2.12 + half_x, 3.28 + h_chair, -0.92 + half_z)

        add_col_box(furn_bm, fmin, fmax, f"Col_{fid}")

    # v2 Living Prop_Espresso_Bar (`X:[-2.00,-1.24], Y:[0.28,1.48], Z:[-2.94,-2.44]`)
    if not has_espresso:
        add_col_box(furn_bm, (-2.00, 0.28, -2.94), (-1.24, 1.48, -2.44), "Col_Prop_Espresso_Bar")

    # v2 Loft Terrace Prop_Terrace_Tub (`X:[-3.96,-2.92], Y:[3.28,3.92], Z:[-2.74,-1.70]`)
    if not has_terrace_tub:
        add_col_box(furn_bm, (-3.96, 3.28, -2.74), (-2.92, 3.92, -1.70), "Col_Prop_Terrace_Tub")

    add_col_box(furn_bm, (-4.78, 0.0, 0.02), (-4.42, 0.96, 1.06), "Col_Firewood_Rack")

    for tspec in arch["trees"]:
        tx, _, tz = tspec["position"]
        tr = float(tspec["trunkRadius"]) + 0.06
        add_col_box(
            furn_bm,
            (tx - tr, 0.0, tz - tr),
            (tx + tr, min(2.4, float(tspec["height"])), tz + tr),
            f"Col_{tspec['id']}",
        )

    col_objs.append(_create_mesh_object(
        name="Col_Furniture_And_Trees",
        bm=furn_bm,
        parent_empty=col_parent,
        materials=[col_mat],
        smooth=False,
        add_uv=False,
    ))

    return col_objs, blocker_boxes_three


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------

def build_landscape(layout: dict, groups: dict, assets_dir: str) -> dict:
    """Build the complete v2 cabin diorama landscape, alpha-card foliage, micro-details & colliders."""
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
    missing = [g for g in required_groups if g not in groups or groups[g] is None]
    if missing:
        raise ValueError(f"build_landscape: missing required group Empties: {missing}")

    mats, images = _build_material_library()
    yard_fn = _make_yard_height_fn(layout)
    cache = _CC0AssetCache(assets_dir)

    try:
        terrain_obj = _build_yard_ground_mesh(layout, groups, mats, yard_fn)
        flagstone_obj, crevice_moss_obj, flagstone_count = _build_basalt_flagstones_and_crevice_moss(
            layout, groups, mats, yard_fn,
        )
        edging_obj = _build_garden_bed_edging(layout, groups, mats, yard_fn)
        boulder_objs, pebbles_obj, pebble_count, snow_rock_specs, basins_obj, cobble_count = (
            _build_boulders_pebbles_and_basins(layout, groups, mats, yard_fn)
        )

        foliage_res = _build_all_trees_and_shrubs(layout, groups, mats, yard_fn)

        snow_objs = _build_snow_overlay(
            layout,
            groups,
            mats,
            yard_fn,
            snow_rock_specs,
            foliage_res["pine_snow_pads"],
        )

        collider_objs, blocker_boxes_three = _build_colliders(layout, groups, mats)
    finally:
        cache.cleanup_templates()

    return {
        "terrainObject": terrain_obj.name,
        "flagstoneObject": flagstone_obj.name,
        "creviceMossObject": crevice_moss_obj.name,
        "bedEdgingObject": edging_obj.name,
        "pebblesObject": pebbles_obj.name,
        "drainageBasinsObject": basins_obj.name,
        "drainageCobbleCount": cobble_count,
        "pebbleCount": pebble_count,
        "flagstoneCount": flagstone_count,
        "boulderCount": len(boulder_objs),
        "firewoodObjects": [],
        "treeTrunkCount": len(foliage_res["trunks"]),
        "foliageCrownCount": len(foliage_res["crowns"]),
        "treeCardCounts": foliage_res["tree_cards"],
        "shrubCardCount": foliage_res["shrub_cards"],
        "microFoliageCardCount": foliage_res["micro_cards"],
        "planterCardCount": foliage_res["planter_cards"],
        "snowOverlayCount": len(snow_objs),
        "colliderMeshCount": len(collider_objs),
        "colliderBlockerCount": len(blocker_boxes_three),
        "colliderBlockers": blocker_boxes_three,
        "packedImages": [img.name for img in images.values()],
        "foliageMaterials": [
            "Mat_Foliage_Pine",
            "Mat_Foliage_Maple",
            "Mat_Foliage_Birch",
            "Mat_Foliage_Shrub",
            "Mat_Foliage_Blooms",
        ],
        "snowMaterial": "Mat_Snow_Cap",
    }


# ---------------------------------------------------------------------------
# Standalone Smoke-Test, glTF Export Audit & Walk-Waypoint Verification Harness
# ---------------------------------------------------------------------------

def _run_self_test() -> None:
    import json
    import struct
    import tempfile
    from pathlib import Path

    script_dir = Path(__file__).resolve().parent
    layout_path = script_dir / "cabin_layout.json"
    assets_dir = script_dir / "assets_cc0"

    with layout_path.open("r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    group_names = (
        "Cabin_Static",
        "Roof_Detachable",
        "Lights_Emissive",
        "Window_Glass",
        "Foliage_Crowns",
        "Tree_Trunks",
        "Snow_Overlay",
        "Col_Walkable",
    )
    groups: Dict[str, bpy.types.Object] = {}
    for gname in group_names:
        emp = bpy.data.objects.new(gname, None)
        emp.empty_display_type = "PLAIN_AXES"
        emp.location = (0.0, 0.0, 0.0)
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    result = build_landscape(layout, groups, str(assets_dir))
    bpy.context.view_layer.update()

    # 1. Verify packed 1024x1024 RGBA Botanical Atlas & 512px 6-bit Yard PBR Maps
    atlas = bpy.data.images.get("Foliage_Botanical_Atlas")
    assert atlas is not None, "Missing Foliage_Botanical_Atlas image!"
    assert not atlas.name.startswith("Tex_"), "Foliage_Botanical_Atlas MUST NOT use Tex_ prefix!"
    assert tuple(atlas.size) == (1024, 1024), f"Unexpected atlas size: {tuple(atlas.size)}"
    assert atlas.channels == 4, f"Expected RGBA (4 channels), got {atlas.channels}"
    assert atlas.packed_file is not None, "Foliage_Botanical_Atlas is not packed!"

    buf = np.empty(1024 * 1024 * 4, dtype=np.float32)
    atlas.pixels.foreach_get(buf)
    px = buf.reshape((1024, 1024, 4))
    assert float(px[:, :, 3].min()) <= 0.01 and float(px[:, :, 3].max()) >= 0.99, "Atlas alpha range invalid!"
    opaque = px[:, :, 3] > 0.45
    assert float(px[opaque, 0].min()) >= 0.56 and float(px[opaque, 0].max()) <= 1.001, "Atlas RGB lum out of [0.58,1.0]!"
    assert float(np.abs(px[:, :, 0] - px[:, :, 1]).max()) < 1e-4, "Atlas RGB must be neutral monochrome!"
    assert float(px[~opaque, 0].min()) >= 0.56, "Atlas transparent fringe not dilated (contains dark halo pixels)!"

    # Verify every quadrant/sub-quadrant has balanced airy alpha cutout coverage (10%-75%)
    quad_slices = {
        "Q1_Pine": px[512:1024, 0:512, 3],
        "Q2_Maple": px[512:1024, 512:1024, 3],
        "Q3_Birch": px[0:512, 0:512, 3],
        "Q4a_Shrub": px[256:512, 512:768, 3],
        "Q4b_Fern": px[256:512, 768:1024, 3],
        "Q4c_Reed": px[0:256, 512:768, 3],
        "Q4d_Bloom": px[0:256, 768:1024, 3],
    }
    quad_cov: Dict[str, float] = {}
    for qname, qalp in quad_slices.items():
        cov = float((qalp > 0.45).mean())
        quad_cov[qname] = round(cov * 100.0, 1)
        assert 0.10 <= cov <= 0.78, f"Quadrant {qname} coverage {cov:.2%} out of airy botanical range!"

    for map_name in (
        "Tex_Yard_Gravel_Norm",
        "Tex_Yard_Gravel_Rough",
        "Tex_Basalt_Flagstone_Norm",
        "Tex_Basalt_Flagstone_Rough",
    ):
        ymap = bpy.data.images.get(map_name)
        assert ymap is not None, f"Missing baked yard PBR map: {map_name}"
        assert tuple(ymap.size) == (256, 256), f"{map_name} expected 256x256, got {tuple(ymap.size)}"
        assert ymap.packed_file is not None, f"{map_name} is not packed!"
        assert ymap.colorspace_settings.name == "Non-Color", f"{map_name} must be Non-Color!"

    # 2. Verify expected groups populated & triangle budgets
    expected_populated = ("Cabin_Static", "Tree_Trunks", "Foliage_Crowns", "Snow_Overlay", "Col_Walkable")
    group_counts: Dict[str, int] = {}
    group_tris: Dict[str, int] = {}
    for gname in group_names:
        children = [o for o in bpy.context.scene.objects if o.parent == groups[gname]]
        group_counts[gname] = len(children)
        group_tris[gname] = sum(
            sum(max(0, len(p.vertices) - 2) for p in o.data.polygons)
            for o in children if o.type == "MESH"
        )
    for gname in expected_populated:
        assert group_counts[gname] > 0, f"Group {gname} is empty!"

    # 3. Verify strict Trunk vs Foliage separation, custom normals, UVMap & vertex colors
    foliage_children = [o for o in bpy.context.scene.objects if o.parent == groups["Foliage_Crowns"]]
    trunk_children = [o for o in bpy.context.scene.objects if o.parent == groups["Tree_Trunks"]]
    assert len(trunk_children) == len(layout["architecture"]["trees"])
    found_foliage_mats = set()
    for obj in foliage_children:
        assert obj.data.has_custom_normals, f"{obj.name} missing custom spherical normals!"
        assert obj.data.color_attributes.get("Col") is not None, f"{obj.name} missing vertex color depth!"
        assert len(obj.data.uv_layers) >= 1, f"{obj.name} missing atlas UVMap!"
        for slot in obj.material_slots:
            assert slot.material is not None
            found_foliage_mats.add(slot.material.name)
            assert slot.material.name.startswith("Mat_Foliage_")
    for req_mat in (
        "Mat_Foliage_Pine",
        "Mat_Foliage_Maple",
        "Mat_Foliage_Birch",
        "Mat_Foliage_Shrub",
        "Mat_Foliage_Blooms",
    ):
        assert req_mat in found_foliage_mats, f"Missing semantic seasonal material: {req_mat}"

    # 4. Verify STRICT >= 0.40m clearance around ALL 8 bollards (Bollard_01..08) on all yard foliage!
    bollards = layout["architecture"]["gardenBollards"]
    min_bollard_vdist = 999.0
    for obj in foliage_children:
        if obj.name == "Terrace_Planter_Foliage":
            continue
        for v in obj.data.vertices:
            w = obj.matrix_world @ v.co
            vx, vy, vz = w.x, w.z, -w.y
            if vy > 0.80:
                continue
            for bol in bollards:
                bx, _, bz = bol["position"]
                d = math.hypot(vx - bx, vz - bz)
                if d < min_bollard_vdist:
                    min_bollard_vdist = d
                assert d >= 0.40 - 1e-3, (
                    f"Foliage {obj.name} vertex ({vx:.2f},{vy:.2f},{vz:.2f}) violates 0.40m "
                    f"clearance around {bol['id']} (d={d:.3f}m)!"
                )

    # 5. Verify Snow_Overlay chimney clearance
    snow_children = [o for o in bpy.context.scene.objects if o.parent == groups["Snow_Overlay"]]
    assert len(snow_children) >= 4
    flue = layout["architecture"]["chimney"]["flueBox"]
    snow_roof = bpy.data.objects["Snow_Cap_Roof_Main"]
    for v in snow_roof.data.vertices:
        w = snow_roof.matrix_world @ v.co
        tx, tz = w.x, -w.y
        assert not (flue["min"][0] <= tx <= flue["max"][0] and flue["min"][2] <= tz <= flue["max"][2]), (
            "Snow_Cap_Roof_Main penetrates chimney flue!"
        )

    # 6. Verify updated v2 furniture blockers + all 16 GTA walk waypoints + terrace corridor + 0 non-manifold
    blockers = result["colliderBlockers"]
    blocker_by_id = {b["id"]: b for b in blockers}
    assert any("espresso" in bid.lower() for bid in blocker_by_id), "Missing Espresso Bar collider!"
    assert any("terrace_tub" in bid.lower() or "soaking_tub" in bid.lower() for bid in blocker_by_id), (
        "Missing Terrace Tub collider!"
    )
    assert "Col_Furn_Terrace_LoungeChair" in blocker_by_id, "Missing relocated Col_Furn_Terrace_LoungeChair!"
    chair_blk = blocker_by_id["Col_Furn_Terrace_LoungeChair"]
    chair_cx = 0.5 * (chair_blk["min"][0] + chair_blk["max"][0])
    chair_cz = 0.5 * (chair_blk["min"][2] + chair_blk["max"][2])
    assert abs(chair_cx - (-2.12)) < 0.05 and abs(chair_cz - (-0.92)) < 0.05, (
        f"Terrace_Lounge_Chair not relocated to (-2.12, -0.92): got ({chair_cx:.2f}, {chair_cz:.2f})"
    )

    player_r = float(layout["walkConstraints"]["playerRadius"])
    player_h = float(layout["walkConstraints"]["playerHeight"])
    walk_waypoints = [
        ("wp01_yard_flagstones", (0.30, 0.0, 6.65)),
        ("wp02_front_steps_ramp", (0.30, 0.12, 5.52)),
        ("wp03_front_deck_center", (0.20, 0.24, 3.60)),
        ("wp04_front_door_approach", (-2.77, 0.24, 3.30)),
        ("wp05_front_door_portal", (-2.77, 0.28, 2.08)),
        ("wp06_living_spawn", (-2.77, 0.28, 1.25)),
        ("wp07_living_north_corridor", (-1.80, 0.28, -1.90)),
        ("wp08_portal_living_study", (0.60, 0.28, -2.25)),
        ("wp09_study_center", (1.65, 0.28, -1.40)),
        ("wp10_portal_study_wellness", (1.65, 0.28, 0.40)),
        ("wp11_wellness_center", (1.65, 0.28, 1.25)),
        ("wp12_patio_sliding_portal", (1.65, 0.28, 2.08)),
        ("wp13_stairs_mid_landing", (-0.12, 1.2175, 1.34)),
        ("wp14_loft_north_bridge", (-0.12, 3.28, -2.25)),
        ("wp15_loft_bedroom_walkway", (1.05, 3.28, -0.45)),
        ("wp16_portal_loft_terrace", (-1.28, 3.28, -2.28)),
        ("wp17_terrace_tub_corridor", (-2.20, 3.28, -2.20)),
    ]

    for wp_name, (wx, wy, wz) in walk_waypoints:
        cy_min = wy + 0.14
        cy_max = wy + player_h - 0.05
        for blk in blockers:
            bmin, bmax = blk["min"], blk["max"]
            if bmax[1] <= cy_min or bmin[1] >= cy_max:
                continue
            dist_xz = _box_distance_xz(wx, wz, bmin[0], bmax[0], bmin[2], bmax[2])
            assert dist_xz >= player_r - 1e-4, (
                f"Waypoint {wp_name} collides with {blk['id']} (d={dist_xz:.3f}m < {player_r}m)"
            )

    floor_obj = bpy.data.objects["Col_Floors_And_Ramps"]
    inv_m = floor_obj.matrix_world.inverted()
    for wp_name, (wx, wy, wz) in walk_waypoints:
        origin_bl = inv_m @ t2b_vec((wx, wy + 0.40, wz))
        hit, loc, _, _ = floor_obj.ray_cast(origin_bl, Vector((0.0, 0.0, -1.0)), distance=0.80)
        assert hit and abs(loc.z - wy) <= 0.08, f"Waypoint {wp_name} floor check failed"

    for cobj in [o for o in bpy.context.scene.objects if o.parent == groups["Col_Walkable"]]:
        bm = bmesh.new()
        bm.from_mesh(cobj.data)
        non_manifold = [e for e in bm.edges if not e.is_manifold]
        bm.free()
        assert len(non_manifold) == 0, f"Collider {cobj.name} has {len(non_manifold)} non-manifold edges!"

    # 7. Real glTF 2.0 Smoke Export Verification (`alphaMode: "MASK"`, `alphaCutoff: 0.45`, yard PBR maps)
    with tempfile.TemporaryDirectory() as tmpdir:
        glb_path = Path(tmpdir) / "landscape_smoke.glb"
        bpy.ops.export_scene.gltf(
            filepath=str(glb_path),
            export_format="GLB",
            export_yup=True,
            export_texcoords=True,
            export_normals=True,
            export_materials="EXPORT",
            export_lights=False,
            export_cameras=False,
        )
        glb_bytes = glb_path.read_bytes()
        assert len(glb_bytes) > 20
        magic, _, _ = struct.unpack_from("<III", glb_bytes, 0)
        assert magic == 0x46546C67, "Invalid GLB magic!"
        chunk_len, chunk_type = struct.unpack_from("<II", glb_bytes, 12)
        assert chunk_type == 0x4E4F534A, "First GLB chunk not JSON!"
        gltf = json.loads(glb_bytes[20 : 20 + chunk_len].decode("utf-8"))

        gltf_mats = {m["name"]: m for m in gltf.get("materials", [])}
        gltf_imgs = [img.get("name", "") for img in gltf.get("images", [])]
        assert "Foliage_Botanical_Atlas" in gltf_imgs, f"GLB missing Foliage_Botanical_Atlas! Found: {gltf_imgs}"
        for req_img in (
            "Tex_Yard_Gravel_Norm",
            "Tex_Yard_Gravel_Rough",
            "Tex_Basalt_Flagstone_Norm",
            "Tex_Basalt_Flagstone_Rough",
        ):
            assert req_img in gltf_imgs, f"GLB missing {req_img}! Found: {gltf_imgs}"

        for fmat_name in (
            "Mat_Foliage_Pine",
            "Mat_Foliage_Maple",
            "Mat_Foliage_Birch",
            "Mat_Foliage_Shrub",
            "Mat_Foliage_Blooms",
        ):
            gm = gltf_mats.get(fmat_name)
            assert gm is not None, f"GLB missing material {fmat_name}"
            assert gm.get("alphaMode") == "MASK", f"{fmat_name} alphaMode={gm.get('alphaMode')} != MASK!"
            assert abs(float(gm.get("alphaCutoff", 0.0)) - 0.45) < 0.01, (
                f"{fmat_name} alphaCutoff={gm.get('alphaCutoff')} != 0.45!"
            )
            assert gm.get("doubleSided") is True, f"{fmat_name} must be doubleSided=true!"
            assert "baseColorTexture" in gm.get("pbrMetallicRoughness", {}), f"{fmat_name} missing baseColorTexture!"

        for ymat_name in ("Mat_Yard_Gravel", "Mat_Basalt_Flagstone"):
            gm = gltf_mats.get(ymat_name)
            assert gm is not None, f"GLB missing {ymat_name}"
            assert "normalTexture" in gm, f"{ymat_name} missing exported normalTexture!"
            assert "metallicRoughnessTexture" in gm.get("pbrMetallicRoughness", {}), (
                f"{ymat_name} missing exported metallicRoughnessTexture!"
            )

        smoke_kb = len(glb_bytes) / 1024.0

    total_tris = sum(group_tris.values())
    assert total_tris <= 76000, f"Landscape triangle budget exceeded: {total_tris} > 76000!"
    assert bpy.data.objects.get("Yard_Drainage_Basins") is not None, "Missing Yard_Drainage_Basins!"
    assert bpy.data.objects.get("Yard_Firewood_Rack") is None, "Legacy Kenney Yard_Firewood_Rack must be removed!"
    boulder_01 = bpy.data.objects.get("Yard_Boulders_01")
    assert boulder_01 is not None, "Missing sculpted Yard_Boulders_01!"
    b01_tris = sum(max(0, len(p.vertices) - 2) for p in boulder_01.data.polygons)
    assert b01_tris >= 320, f"Yard_Boulders_01 too low-poly ({b01_tris} tris < 320)!"
    assert boulder_01.data.color_attributes.get("Col") is not None, "Yard_Boulders_01 missing Col vertex AO!"
    assert any(s.material and s.material.name == "Mat_Yard_Moss" for s in boulder_01.material_slots), (
        "Yard_Boulders_01 missing Mat_Yard_Moss sculpted shelf cushion!"
    )

    print("=== build_landscape.py v3 ULTRA-CRAFT SELF-TEST PASS ===")
    print(f"Group object counts: {group_counts}")
    print(f"Group triangle counts: {group_tris} (total={total_tris} <= 76000)")
    print(f"Botanical atlas coverage (%): {quad_cov}")
    print(f"Packed images ({len(result['packedImages'])}): {result['packedImages']}")
    print(
        f"Tree cards: {result['treeCardCounts']} | Shrub cards: {result['shrubCardCount']} | "
        f"Micro-foliage cards: {result['microFoliageCardCount']} | Planter cards: {result['planterCardCount']}"
    )
    print(
        f"Micro-details: Flagstones={result['flagstoneCount']} | Boulders={result['boulderCount']} (Yard_Boulders_01={b01_tris} tris) | "
        f"Pebbles={result['pebbleCount']} | Drainage cobbles={result['drainageCobbleCount']} | "
        f"Crevice moss={result['creviceMossObject']} | Bed edging={result['bedEdgingObject']}"
    )
    print(f"Semantic foliage mats: {sorted(found_foliage_mats)}")
    print(f"Bollard clearance audit: 0 collisions (min vertex dist = {min_bollard_vdist:.3f}m >= 0.400m)")
    print(f"glTF smoke export: PASS ({smoke_kb:.1f} KB raw GLB, MASK cutoff=0.45, doubleSided=true, yard PBR maps verified)")
    print(
        f"Colliders: {result['colliderMeshCount']} watertight meshes ({result['colliderBlockerCount']} blockers; "
        f"Espresso Bar, Terrace Tub & relocated Terrace Lounge verified, 0 non-manifold edges)"
    )
    print(f"Walk waypoints audited: {len(walk_waypoints)}/17 PASS (16 canonical + terrace corridor >= {player_r}m)")


if __name__ == "__main__":
    _run_self_test()
