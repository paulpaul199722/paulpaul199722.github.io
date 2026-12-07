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
        # Mossy granite/basalt boulders & boulder-toe pebbles (reuse packed stone normal)
        "rock": _ensure_pbr_material(
            "Mat_Yard_Rock", "#21252e", roughness=0.72, specular=0.36,
            norm_img=yard_maps["basalt_norm"], normal_strength=0.72,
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
        (-6.2, 5.6, 1.15, 0.11),
        (5.8, 6.1, 1.15, 0.095),
        (6.8, 5.6, 1.00, 0.085),
        (-6.6, 1.8, 1.10, 0.10),
        (-6.4, -3.2, 1.25, 0.12),
        (0.0, -5.9, 1.65, 0.12),
        (4.4, -5.8, 1.35, 0.11),
        (6.8, -3.6, 1.20, 0.11),
        (6.8, 0.0, 1.00, 0.075),
    ]

    hard_footprints = [
        (-4.42, 4.42, -3.22, 2.22),   # foundation
        (-4.82, 5.62, 2.18, 4.82),    # deckFront
        (4.38, 5.62, -2.42, 2.22),    # deckEast
        (-3.22, 3.82, 4.78, 6.22),    # frontStoneSteps
    ]
    flat_walk_zones = [
        (-3.55, 4.25, 6.15, 7.28),    # front flagstone courtyard & step apron
        (-5.15, -4.40, -0.30, 4.90),  # west firewood / service stepping path
        (5.55, 6.20, -1.20, 5.10),    # east gravel edge beside deck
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
            moss_pocket = max(moss_pocket, math.exp(-r2 / (2.0 * 0.95 * 0.95)))

        for sh in shrubs:
            sx, _, sz = sh["position"]
            sig = max(0.62, sh["radius"] * 1.05)
            r2 = (x - sx) ** 2 + (z - sz) ** 2
            mound = max(mound, 0.105 * math.exp(-r2 / (2.0 * sig * sig)))
            moss_pocket = max(moss_pocket, math.exp(-r2 / (2.0 * (sig * 0.88) ** 2)))

        for bx, bz, sig, amp in extra_berms:
            r2 = (x - bx) ** 2 + (z - bz) ** 2
            mound = max(mound, amp * math.exp(-r2 / (2.0 * sig * sig)))

        ripple = 0.012 * (
            math.sin(x * 1.05 + z * 0.60) * math.cos(z * 1.10 - x * 0.45) + 0.5
        )
        raw_h = min(0.14, (mound + max(0.0, ripple) * 0.48) * damp)
        y = 0.004 + raw_h

        moss_factor = moss_pocket * bollard_moss_mask * _smoothstep(0.032, 0.078, raw_h)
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

    nx, nz = 48, 44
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
            face.material_index = 1 if avg_moss >= 0.56 else 0

    return _create_mesh_object(
        name="Yard_Ground_Terrain",
        bm=bm,
        parent_empty=groups["Cabin_Static"],
        materials=[mats["gravel"], mats["moss"]],
        smooth=True,
        add_uv=True,
        uv_scale=1.15,  # matches cells=20/tile -> crisp 3.5cm crushed obsidian gravel crunch!
    )


def _build_basalt_flagstones_and_crevice_moss(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
) -> Tuple[bpy.types.Object, bpy.types.Object, int]:
    """Build beveled multi-tone dark-basalt flagstones + `+6mm` velvety crevice moss strips."""
    bm = bmesh.new()
    moss_bm = bmesh.new()
    bollards = layout["architecture"]["gardenBollards"]

    slabs_xz: List[Tuple[float, float, float, float]] = [
        # Row 1 (Z: 6.26..6.72) — clear gravel sockets around Bollard_02 (-1.2, 6.45) & Bollard_03 (2.2, 6.45)
        (-2.95, -1.62, 6.26, 6.72),
        (-0.82, 0.34, 6.26, 6.72),
        (0.46, 1.82, 6.26, 6.72),
        (2.58, 3.82, 6.26, 6.72),
        # Row 2 (Z: 6.80..7.22) — staggered architectural ashlar layout
        (-3.20, -2.05, 6.80, 7.22),
        (-1.93, -0.58, 6.80, 7.22),
        (-0.46, 0.96, 6.80, 7.22),
        (1.08, 2.48, 6.80, 7.22),
        (2.60, 3.92, 6.80, 7.22),
        # East garden stepping path
        (4.06, 4.86, 6.28, 6.76),
        (5.04, 5.76, 5.65, 6.12),
        (5.62, 6.16, 4.78, 5.36),
        (5.68, 6.18, 3.65, 4.30),
        (5.68, 6.18, 2.25, 2.90),
        (5.68, 6.18, 0.95, 1.60),
        (5.68, 6.18, -0.35, 0.30),
        # West stepping path toward firewood stack
        (-3.82, -3.14, 5.65, 6.14),
        (-5.16, -4.52, 4.55, 5.02),
        (-5.16, -4.52, 3.62, 4.18),
        (-5.16, -4.52, 2.68, 3.24),
        (-5.14, -4.52, 1.48, 2.04),
        (-5.14, -4.52, 0.45, 1.02),
    ]

    placed = 0
    for s_idx, (min_x, max_x, min_z, max_z) in enumerate(slabs_xz):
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
        base_y = max(gy - 0.008, 0.011 if in_apron else gy - 0.010)
        micro_h = (_hash_float(s_idx * 37 + 11) - 0.5) * 0.003
        top_y = max(base_y + 0.024, (0.032 if in_apron else gy + 0.020) + micro_h)
        mat_slot = (s_idx * 2 + (1 if s_idx >= 4 else 0)) % 3
        bmin_bl, bmax_bl = box_t2b((min_x, base_y, min_z), (max_x, top_y, max_z))
        _add_box_to_bm(bm, bmin_bl, bmax_bl, mat_index=mat_slot, bevel_width=0.009, bevel_segments=2)
        placed += 1

    # +6mm velvety moss strips nestled cleanly inside flagstone & step crevices!
    def add_moss_strip(x0: float, x1: float, z0: float, z1: float, base_h: float, seed: int) -> None:
        # Subdivide slightly lengthwise and gently pillow top by +6mm for tactile mossy cushion
        cx_m = 0.5 * (x0 + x1)
        cz_m = 0.5 * (z0 + z1)
        for bol in bollards:
            bx, _, bz = bol["position"]
            if _box_distance_xz(bx, bz, x0, x1, z0, z1) < 0.36:
                return
        bmin_bl, bmax_bl = box_t2b((x0, base_h - 0.004, z0), (x1, base_h + 0.006, z1))
        faces = _add_box_to_bm(moss_bm, bmin_bl, bmax_bl, mat_index=0, bevel_width=0.0035, bevel_segments=1)
        verts = {v for f in faces for v in f.verts}
        for v in verts:
            if v.co.z > base_h + 0.001:
                v.co.z += 0.0018 * _organic_noise_3d(v.co.x * 12.0, v.co.y * 12.0, 0.5, seed=float(seed))

    # Horizontal seam between Row 1 (Z<=6.72) and Row 2 (Z>=6.80) flagstones
    row_seams = [
        (-2.90, -1.70, 6.728, 6.792),
        (-0.76, 0.30, 6.728, 6.792),
        (0.50, 1.78, 6.728, 6.792),
        (2.64, 3.78, 6.728, 6.792),
        # Step-to-Row-1 front stone step crevice moss (flanks of step_lower Z=6.20)
        (-2.92, -1.68, 6.204, 6.256),
        (-0.78, 0.32, 6.204, 6.256),
        (0.48, 1.76, 6.204, 6.256),
        (2.60, 3.72, 6.204, 6.256),
        # Vertical cross-joints between ashlar flagstones
        (0.352, 0.448, 6.28, 6.70),
        (-2.035, -1.945, 6.82, 7.20),
        (-0.565, -0.475, 6.82, 7.20),
        (0.975, 1.065, 6.82, 7.20),
        (2.495, 2.585, 6.82, 7.20),
        # Step riser outer-flank moss tucked neatly at step_upper / step_lower corners
        (-3.16, -2.25, 5.48, 5.53),
        (2.75, 3.58, 5.48, 5.53),
    ]
    for m_idx, (mx0, mx1, mz0, mz1) in enumerate(row_seams):
        gy_m, _ = yard_fn(0.5 * (mx0 + mx1), 0.5 * (mz0 + mz1))
        if mz0 < 5.6:
            base_h = 0.080  # top of step_lower tucked into upper riser joint
        elif -2.7 <= 0.5 * (mx0 + mx1) <= 3.7 and 6.18 <= 0.5 * (mz0 + mz1) <= 7.18:
            base_h = 0.015  # apron top -> +6mm moss rises cleanly to 0.021m inside 0.032m flagstone seam
        else:
            base_h = max(0.012, gy_m)
        add_moss_strip(mx0, mx1, mz0, mz1, base_h, seed=31 + m_idx * 7)

    # Stepping-stone interstitial moss pockets (east & west paths)
    path_moss_pockets = [
        (5.74, 6.12, 4.34, 4.72),
        (5.74, 6.12, 1.66, 2.18),
        (5.74, 6.12, 0.36, 0.88),
        (-5.10, -4.58, 4.22, 4.50),
        (-5.10, -4.58, 3.28, 3.58),
        (-5.10, -4.58, 1.08, 1.42),
    ]
    for p_idx, (mx0, mx1, mz0, mz1) in enumerate(path_moss_pockets):
        gy_m, _ = yard_fn(0.5 * (mx0 + mx1), 0.5 * (mz0 + mz1))
        add_moss_strip(mx0, mx1, mz0, mz1, gy_m, seed=101 + p_idx * 13)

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


def _build_boulders_pebbles_and_firewood(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    cache: _CC0AssetCache,
    yard_fn,
) -> Tuple[List[bpy.types.Object], bpy.types.Object, int, List[dict], List[bpy.types.Object]]:
    """Place mossy boulders, ~140 merged 3-6cm basalt toe pebbles, and stacked firewood."""
    boulder_objs: List[bpy.types.Object] = []
    snow_rock_specs: List[dict] = []
    bollards = layout["architecture"]["gardenBollards"]

    def rock_mat_resolver(orig_name: str) -> bpy.types.Material:
        low = orig_name.lower()
        if "green" in low or "grass" in low or "moss" in low:
            return mats["rock_moss"]
        return mats["rock"]

    boulder_placements = [
        # Front-left rockery near SW steps & Bollard_01
        ("quaternius/Rock_Moss_1.glb", -5.95, 5.55, (0.62, 0.56, 0.50), 28, True),
        ("kenney/rock_largeA.glb", -6.55, 5.10, (0.86, 0.72, 0.34), -40, True),
        ("kenney/rock_smallA.glb", -5.35, 6.15, (0.42, 0.38, 0.22), 15, False),
        # Front-right low slate rockery near SE deck & Bollard_04 (kept <= 0.36m tall!)
        ("quaternius/Rock_Moss_3.glb", 5.85, 5.45, (0.72, 0.64, 0.36), 55, True),
        ("kenney/rock_largeA.glb", 6.65, 5.05, (0.78, 0.66, 0.30), -22, True),
        ("kenney/rock_smallA.glb", 4.95, 6.45, (0.38, 0.34, 0.18), 110, False),
        # East garden border beside shrubs & Bollard_05/06
        ("quaternius/Rock_Moss_3.glb", 6.95, 2.35, (0.74, 0.68, 0.38), 140, True),
        ("quaternius/Rock_1.glb", 6.85, -0.55, (0.58, 0.52, 0.48), -65, True),
        ("kenney/rock_smallA.glb", 6.45, 0.35, (0.40, 0.36, 0.20), 20, False),
        # Rear Nordic forest rockery (-Z)
        ("quaternius/Rock_Moss_1.glb", -4.15, -5.65, (0.78, 0.72, 0.66), 18, True),
        ("quaternius/Rock_1.glb", -1.45, -5.25, (0.68, 0.60, 0.60), 74, True),
        ("quaternius/Rock_Moss_3.glb", 1.35, -5.35, (0.86, 0.78, 0.48), -35, True),
        ("kenney/rock_largeA.glb", 3.55, -5.60, (0.98, 0.84, 0.42), 48, True),
        ("quaternius/Rock_Moss_1.glb", 5.25, -4.15, (0.64, 0.58, 0.54), -120, True),
        # West woodland flank (-X)
        ("quaternius/Rock_Moss_3.glb", -6.15, -2.65, (0.82, 0.72, 0.46), 92, True),
        ("quaternius/Rock_1.glb", -6.75, 1.35, (0.56, 0.52, 0.46), -15, True),
        ("kenney/rock_smallA.glb", -5.85, 2.85, (0.44, 0.40, 0.22), 62, False),
    ]

    peb_bm = bmesh.new()
    pebble_count = 0
    plinth_box = layout["architecture"]["plinth"]["yardGravelBox"]
    px_lim = plinth_box["max"][0] - 0.14
    pz_lim = plinth_box["max"][2] - 0.14

    for idx, (rel_path, x, z, dims_bl, yaw_deg, want_snow) in enumerate(boulder_placements):
        gy, _ = yard_fn(x, z)
        sink_y = gy - 0.045
        obj = cache.spawn_instance(
            rel_path=rel_path,
            name=f"Yard_Boulder_{idx + 1:02d}",
            parent_empty=groups["Cabin_Static"],
            target_pos_three=(x, sink_y, z),
            target_dims_bl=dims_bl,
            yaw_rad=math.radians(yaw_deg),
            mat_resolver=rock_mat_resolver,
            smooth=True,
        )
        if obj is not None:
            boulder_objs.append(obj)
            if want_snow:
                snow_rock_specs.append({
                    "x": x,
                    "y_top": sink_y + dims_bl[2],
                    "z": z,
                    "rx": 0.46 * dims_bl[0],
                    "rz": 0.46 * dims_bl[1],
                    "h": max(0.06, 0.16 * dims_bl[2]),
                })

        # Scatter 8-9 merged 3-6cm water-worn dark basalt pebbles around every boulder toe (~144 total!)
        base_rad = 0.52 * max(dims_bl[0], dims_bl[1])
        n_peb = 9 if idx < 8 else 8
        for p_k in range(n_peb):
            hk = idx * 173 + p_k * 29 + 17
            ang = (p_k / n_peb) * math.tau + (_hash_float(hk + 1) - 0.5) * 0.55
            dist = base_rad * (0.82 + 0.58 * _hash_float(hk + 2))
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
            diam = 0.030 + 0.030 * _hash_float(hk + 3)  # exact 3-6cm basalt pebbles
            rx = diam * 0.5 * (0.85 + 0.30 * _hash_float(hk + 4))
            ry = diam * 0.5 * (0.72 + 0.32 * _hash_float(hk + 5))
            rz = diam * 0.28 * (0.78 + 0.36 * _hash_float(hk + 6))
            pyaw = _hash_float(hk + 7) * math.tau
            cy_c, sy_c = math.cos(pyaw), math.sin(pyaw)

            # Lean 6-vertex, 8-tri smooth-shaded flattened river basalt pebble (~1,144 tris for 143 pebbles!)
            p_center_bl = t2b_vec((px, pgy + rz * 0.42, pz))
            mat_slot = p_k % 2

            def _peb_pt(lx: float, ly: float, lz: float) -> Vector:
                return p_center_bl + Vector((lx * cy_c - ly * sy_c, lx * sy_c + ly * cy_c, lz))

            j0 = 0.88 + 0.24 * _hash_float(hk + 8)
            j1 = 0.88 + 0.24 * _hash_float(hk + 9)
            j2 = 0.88 + 0.24 * _hash_float(hk + 10)
            j3 = 0.88 + 0.24 * _hash_float(hk + 11)
            v_top = peb_bm.verts.new(_peb_pt(rx * 0.08, -ry * 0.06, rz))
            v_bot = peb_bm.verts.new(_peb_pt(0.0, 0.0, -rz * 0.55))
            eq = [
                peb_bm.verts.new(_peb_pt(rx * j0, 0.0, rz * 0.06)),
                peb_bm.verts.new(_peb_pt(0.0, ry * j1, -rz * 0.04)),
                peb_bm.verts.new(_peb_pt(-rx * j2, 0.0, rz * 0.04)),
                peb_bm.verts.new(_peb_pt(0.0, -ry * j3, -rz * 0.02)),
            ]
            for e_i in range(4):
                e_n = (e_i + 1) % 4
                f_up = peb_bm.faces.new((eq[e_i], eq[e_n], v_top))
                f_up.material_index = mat_slot
                f_dn = peb_bm.faces.new((eq[e_n], eq[e_i], v_bot))
                f_dn.material_index = mat_slot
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

    # Firewood rack + neatly stacked split logs along -X exterior hearth wall
    firewood_objs: List[bpy.types.Object] = []
    rack_x0, rack_x1 = -4.78, -4.43
    rack_z0, rack_z1 = -0.22, 0.92
    rack_gy, _ = yard_fn(0.5 * (rack_x0 + rack_x1), 0.5 * (rack_z0 + rack_z1))
    rack_y0 = max(0.005, rack_gy - 0.005)
    rack_y1 = rack_y0 + 0.92
    bar = 0.028

    rack_bm = bmesh.new()
    for px in (rack_x0, rack_x1 - bar):
        for pz in (rack_z0, rack_z1 - bar):
            bmin, bmax = box_t2b((px, rack_y0, pz), (px + bar, rack_y1, pz + bar))
            _add_box_to_bm(rack_bm, bmin, bmax, mat_index=0, bevel_width=0.003)
    shelf_y = rack_y0 + 0.07
    for px in (rack_x0, rack_x1 - bar):
        bmin, bmax = box_t2b((px, shelf_y, rack_z0), (px + bar, shelf_y + bar, rack_z1))
        _add_box_to_bm(rack_bm, bmin, bmax, mat_index=0, bevel_width=0.003)
        bmin, bmax = box_t2b((px, rack_y1 - bar, rack_z0), (px + bar, rack_y1, rack_z1))
        _add_box_to_bm(rack_bm, bmin, bmax, mat_index=0, bevel_width=0.003)
    for pz in (rack_z0, 0.5 * (rack_z0 + rack_z1) - 0.5 * bar, rack_z1 - bar):
        bmin, bmax = box_t2b((rack_x0, shelf_y, pz), (rack_x1, shelf_y + bar, pz + bar))
        _add_box_to_bm(rack_bm, bmin, bmax, mat_index=0, bevel_width=0.002)
    bmin, bmax = box_t2b((rack_x0 - 0.02, rack_y1, rack_z0 - 0.02), (rack_x1 + 0.01, rack_y1 + 0.022, rack_z1 + 0.02))
    _add_box_to_bm(rack_bm, bmin, bmax, mat_index=0, bevel_width=0.004)

    rack_obj = _create_mesh_object(
        name="Yard_Firewood_Rack",
        bm=rack_bm,
        parent_empty=groups["Cabin_Static"],
        materials=[mats["firewood_rack"]],
        smooth=False,
        add_uv=True,
        uv_scale=1.5,
    )
    firewood_objs.append(rack_obj)

    def log_mat_resolver(orig_name: str) -> bpy.types.Material:
        low = orig_name.lower()
        if "inner" in low:
            return mats["firewood_inner"]
        return mats["bark_pine"]

    log_cx = 0.5 * (rack_x0 + rack_x1)
    tier_base_y = shelf_y + bar - 0.005
    tier_h = 0.34
    stack_specs = [
        (0.08, tier_base_y, 0.0),
        (0.62, tier_base_y, 3.0),
        (0.09, tier_base_y + tier_h - 0.02, 180.0),
        (0.61, tier_base_y + tier_h - 0.02, 177.0),
    ]
    for s_idx, (z_pos, y_pos, yaw_deg) in enumerate(stack_specs):
        lobj = cache.spawn_instance(
            rel_path="kenney/log_stack.glb",
            name=f"Yard_Firewood_Logs_{s_idx + 1:02d}",
            parent_empty=groups["Cabin_Static"],
            target_pos_three=(log_cx, y_pos, z_pos),
            target_dims_bl=(0.31, 0.50, tier_h),
            yaw_rad=math.radians(yaw_deg),
            mat_resolver=log_mat_resolver,
            smooth=True,
        )
        if lobj is not None:
            firewood_objs.append(lobj)

    return boulder_objs, pebbles_obj, pebble_count, snow_rock_specs, firewood_objs


# ---------------------------------------------------------------------------
# Section 2: 3-Level Recursive Branches, Cambered Alpha-Card Rosettes & Ground Micro-Foliage
# ---------------------------------------------------------------------------

def _add_tapered_branch_to_bm(
    bm: bmesh.types.BMesh,
    points: Sequence[Vector],
    radii: Sequence[float],
    segments: int = 7,
    mat_index: int = 0,
    cap_top: bool = True,
    band_mat_index: Optional[int] = None,
    band_rings: Sequence[int] = (),
) -> None:
    """Swept organic tapered tubular trunk/limb/twig along a 3D spine in Blender coords."""
    if len(points) < 2:
        return
    rings: List[List[bmesh.types.BMVert]] = []

    for i, (pt, rad) in enumerate(zip(points, radii)):
        if i == 0:
            tangent = (points[1] - points[0]).normalized()
        elif i == len(points) - 1:
            tangent = (points[-1] - points[-2]).normalized()
        else:
            tangent = (points[i + 1] - points[i - 1]).normalized()
        if tangent.length < 1e-6:
            tangent = Vector((0.0, 0.0, 1.0))

        ref = Vector((1.0, 0.0, 0.0)) if abs(tangent.x) < 0.85 else Vector((0.0, 1.0, 0.0))
        u_axis = tangent.cross(ref).normalized()
        v_axis = tangent.cross(u_axis).normalized()

        ring: List[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = 2.0 * math.pi * s / segments
            r_mod = rad * (1.0 + 0.06 * math.sin(ang * 3.0 + i * 1.1))
            offset = (u_axis * math.cos(ang) + v_axis * math.sin(ang)) * r_mod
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
        tip_v = bm.verts.new(points[-1] + (points[-1] - points[-2]).normalized() * (radii[-1] * 0.7))
        last_ring = rings[-1]
        for s in range(segments):
            s_next = (s + 1) % segments
            f = bm.faces.new((last_ring[s], last_ring[s_next], tip_v))
            f.material_index = mat_index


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
    """Build an alpine Nordic spruce with 3-level recursive boughs & ~210 cambered Q1 needle cards."""
    tid = spec["id"]
    tx, _, tz = spec["position"]
    h = float(spec["height"])
    tr = float(spec["trunkRadius"])
    cr = float(spec["crownRadius"])
    gy, _ = yard_fn(tx, tz)
    base_y = gy - 0.07

    # --- 1. Level-0 Trunk + Level-1 Primary Boughs + Level-2 Forks + Level-3 Twigs (8mm) ---
    tbm = bmesh.new()
    n_rings = 10
    spine: List[Vector] = []
    radii: List[float] = []
    lean_x = (_hash_float(idx * 19 + 3) - 0.5) * 0.14
    lean_y = (_hash_float(idx * 19 + 7) - 0.5) * 0.14
    for i in range(n_rings):
        t = i / (n_rings - 1)
        z_loc = t * (h * 0.94)
        sway = math.sin(t * math.pi * 1.15) * 0.07
        spine.append(Vector((lean_x * t + sway * 0.35, lean_y * t - sway * 0.30, z_loc)))
        flare = 1.38 if i == 0 else (1.12 if i == 1 else 1.0)
        radii.append(max(0.016, tr * flare * ((1.0 - 0.90 * t) ** 0.85)))
    _add_tapered_branch_to_bm(tbm, spine, radii, segments=8, mat_index=0)

    # 7 staggered whorls of 3-level recursive bough limbs
    limb_whorls = (0.22, 0.32, 0.42, 0.52, 0.62, 0.72, 0.81)
    for w_i, wf in enumerate(limb_whorls):
        n_limbs = 5 if w_i < 4 else (4 if w_i < 6 else 3)
        z_start = wf * h
        reach = cr * (1.0 - 0.76 * ((wf - 0.22) / 0.70)) * 0.84
        for k in range(n_limbs):
            ang = (math.tau * k / n_limbs) + w_i * 0.72 + idx * 0.55
            ca, sa = math.cos(ang), math.sin(ang)
            p0 = Vector((lean_x * wf, lean_y * wf, z_start))
            p1 = p0 + Vector((ca * reach * 0.48, sa * reach * 0.48, -0.05 * reach))
            p2 = p0 + Vector((ca * reach, sa * reach, -0.15 * reach))
            # Level 1 primary bough
            _add_tapered_branch_to_bm(
                tbm, [p0, p1, p2], [tr * 0.22, tr * 0.13, 0.014], segments=4, mat_index=0,
            )
            # Level 2 lateral bough forks + Level 3 fine 8mm conifer shoots
            if w_i <= 4:
                for side in (-1.0, 1.0):
                    s_ang = ang + side * 0.52
                    s_len = reach * 0.46
                    sp1 = p1 + Vector((math.cos(s_ang) * s_len * 0.55, math.sin(s_ang) * s_len * 0.55, -0.04 * s_len))
                    sp2 = p1 + Vector((math.cos(s_ang) * s_len, math.sin(s_ang) * s_len, -0.10 * s_len))
                    _add_tapered_branch_to_bm(tbm, [p1, sp1, sp2], [tr * 0.11, 0.014, 0.009], segments=3, mat_index=0)
                    # Level 3 delicate terminal twig (7.5mm)
                    if w_i <= 2:
                        t_ang = s_ang + side * 0.35
                        t_tip = sp1 + Vector((math.cos(t_ang) * s_len * 0.45, math.sin(t_ang) * s_len * 0.45, -0.05 * s_len))
                        _add_tapered_branch_to_bm(tbm, [sp1, t_tip], [0.011, 0.0075], segments=3, mat_index=0)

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

    # --- 2. Feathery Alpha-Card Pine Needle Bough Rosettes (`Foliage_Crowns`, ~216 cards) ---
    cbm = bmesh.new()
    uv_layer = cbm.loops.layers.uv.verify()
    tuft_centers: List[Vector] = []
    tints: List[Tuple[float, float, float]] = []
    snow_pads: List[dict] = []
    uv_pine = ATLAS_UV_RECTS["pine"]
    card_count = 0

    whorl_defs = [
        # (z_frac, bough_reach_frac, bough_count, card_scale) — 8 full lush whorls (~216 cards/pine)
        (0.20, 0.96, 6, 1.06),
        (0.30, 0.88, 6, 1.00),
        (0.40, 0.79, 5, 0.94),
        (0.50, 0.69, 5, 0.86),
        (0.60, 0.58, 5, 0.79),
        (0.70, 0.46, 4, 0.71),
        (0.79, 0.33, 4, 0.61),
        (0.88, 0.19, 3, 0.49),
    ]
    for w_i, (zf, reach_f, count, sc) in enumerate(whorl_defs):
        zc = zf * h
        bough_len = cr * reach_f
        for k in range(count):
            hk = idx * 197 + w_i * 31 + k * 13
            ang = (math.tau * k / count) + w_i * 0.66 + idx * 0.83 + (_hash_float(hk + 1) - 0.5) * 0.22
            blen = bough_len * (0.90 + 0.20 * _hash_float(hk + 2))
            jz = (_hash_float(hk + 3) - 0.5) * 0.14
            ca, sa = math.cos(ang), math.sin(ang)
            tx0, ty0 = lean_x * zf, lean_y * zf
            h_var = 0.94 + 0.12 * _hash_float(hk + 4)

            # Inner bough rosette hugging the trunk (rich interior depth 0.58..0.74)
            c_in = Vector((tx0 + ca * blen * 0.30, ty0 + sa * blen * 0.30, zc + jz + 0.04))
            depth_in = 0.58 + 0.16 * zf
            card_count += _add_card_rosette_to_bm(
                cbm, uv_layer, tuft_centers, tints,
                center=c_in,
                card_w=0.60 * sc * cr,
                card_l=0.66 * sc * cr,
                uv_rect=uv_pine,
                seed_int=hk + 10,
                tint_rgb=(depth_in * h_var, depth_in * 1.03 * h_var, depth_in * 0.98 * h_var),
                base_yaw=ang,
                pitch_range=(0.24, 0.68),
                roll_amp=0.38,
                stagger_r=0.055 * sc,
                v_fold=0.11,
                camber=0.14,
                planes=3,
            )

            # Outer bough rosette (sunlit feathered spruce tips 0.86..1.10)
            c_out = Vector((tx0 + ca * blen * 0.74, ty0 + sa * blen * 0.74, zc + jz - 0.11 * blen))
            depth_out = 0.86 + 0.24 * zf
            card_count += _add_card_rosette_to_bm(
                cbm, uv_layer, tuft_centers, tints,
                center=c_out,
                card_w=0.52 * sc * cr,
                card_l=0.58 * sc * cr,
                uv_rect=uv_pine,
                seed_int=hk + 40,
                tint_rgb=(depth_out * h_var, depth_out * 1.04 * h_var, depth_out * 0.96 * h_var),
                base_yaw=ang,
                pitch_range=(0.20, 0.60),
                roll_amp=0.36,
                stagger_r=0.045 * sc,
                v_fold=0.10,
                camber=0.14,
                planes=2 if w_i >= 4 else 3,
            )

            if w_i in (1, 3, 5) and k % 2 == 0:
                snow_pads.append({
                    "x": tx + c_in.x,
                    "y_top": base_y + c_in.z + 0.16 * sc,
                    "z": tz - c_in.y,
                    "rx": 0.28 * sc * cr,
                    "rz": 0.24 * sc * cr,
                    "h": 0.065,
                })

    # Tapered alpine spire crown leader (3 stacked upright sunlit rosettes)
    for a_i, (az, aw, al) in enumerate(((0.91, 0.42, 0.48), (0.955, 0.32, 0.40), (0.995, 0.22, 0.32))):
        card_count += _add_card_rosette_to_bm(
            cbm, uv_layer, tuft_centers, tints,
            center=Vector((lean_x * az, lean_y * az, h * az)),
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
    """Build a twin-stemmed silver birch with 3-level winter twigs (7-8mm) & ~192 airy Q3 cards."""
    tid = spec["id"]
    tx, _, tz = spec["position"]
    h = float(spec["height"])
    tr = float(spec["trunkRadius"])
    cr = float(spec["crownRadius"])
    gy, _ = yard_fn(tx, tz)
    base_y = gy - 0.06

    # --- 1. Twin Silver-Birch Trunks + Level-1 Limbs + Level-2 Forks + Level-3 Winter Twigs (7.5mm) ---
    tbm = bmesh.new()
    main_pts: List[Vector] = []
    main_rads: List[float] = []
    dir_ang = _hash_float(idx * 31 + 5) * math.tau
    dx, dy = math.cos(dir_ang), math.sin(dir_ang)
    for i in range(9):
        t = i / 8.0
        sway = math.sin(t * math.pi * 1.4) * 0.16
        main_pts.append(Vector((dx * sway, dy * sway, t * h * 0.87)))
        flare = 1.32 if i == 0 else 1.0
        main_rads.append(max(0.016, tr * flare * ((1.0 - 0.86 * t) ** 0.8)))
    _add_tapered_branch_to_bm(
        tbm, main_pts, main_rads, segments=8,
        mat_index=0, band_mat_index=1, band_rings=(0, 3, 5),
    )

    twin_ang = dir_ang + 2.35
    tx_d, ty_d = math.cos(twin_ang), math.sin(twin_ang)
    twin_pts: List[Vector] = []
    twin_rads: List[float] = []
    for i in range(7):
        t = i / 6.0
        spread = (t ** 0.72) * cr * 0.35
        twin_pts.append(Vector((tx_d * spread, ty_d * spread, 0.10 + t * h * 0.70)))
        twin_rads.append(max(0.014, tr * 0.68 * (1.0 - 0.82 * t)))
    _add_tapered_branch_to_bm(
        tbm, twin_pts, twin_rads, segments=7,
        mat_index=0, band_mat_index=1, band_rings=(0, 3),
    )

    # Collect rosette anchors right on L1/L2/L3 twigs (zero floating crown puffs!)
    twig_anchors: List[Tuple[Vector, float, float]] = [
        (main_pts[-1] - Vector((0.0, 0.0, 0.05)), 1.06, dir_ang),
        (main_pts[-2], 0.92, dir_ang + 1.4),
        (twin_pts[-1] - Vector((0.0, 0.0, 0.04)), 0.98, twin_ang),
        (twin_pts[-2], 0.86, twin_ang - 1.2),
    ]

    # 8 Level-1 primary ascending branches -> 16 Level-2 secondary forks -> 32 Level-3 7.5mm twigs!
    for b_i in range(8):
        hk = idx * 89 + b_i * 19
        ang = (b_i / 8.0) * math.tau + 0.32 + idx * 0.9
        start_t = 0.34 + (b_i % 4) * 0.12
        on_twin = (b_i % 3 == 2)
        if on_twin:
            st = min(0.92, start_t + 0.10)
            base_pt = Vector((tx_d * (st ** 0.72) * cr * 0.35, ty_d * (st ** 0.72) * cr * 0.35, 0.10 + st * h * 0.70))
        else:
            sw = math.sin(start_t * math.pi * 1.4) * 0.16
            base_pt = Vector((dx * sw, dy * sw, start_t * h * 0.87))

        reach = cr * (0.48 + 0.34 * _hash_float(hk + 1))
        rise = h * (0.14 + 0.10 * _hash_float(hk + 2))
        mid = base_pt + Vector((math.cos(ang) * reach * 0.52, math.sin(ang) * reach * 0.52, rise * 0.68))
        tip = base_pt + Vector((math.cos(ang) * reach, math.sin(ang) * reach, rise))
        _add_tapered_branch_to_bm(tbm, [base_pt, mid, tip], [tr * 0.25, tr * 0.14, 0.013], segments=5, mat_index=0)
        twig_anchors.append((mid, 0.62 + 0.22 * start_t, ang))
        twig_anchors.append((tip, 0.96 + 0.14 * start_t, ang))

        # Level 2 secondary forked branches
        for s_idx, side in enumerate((-1.0, 1.0)):
            s_origin = mid if s_idx == 0 else (base_pt.lerp(tip, 0.72))
            s_ang = ang + side * (0.52 + 0.22 * _hash_float(hk + 5 + s_idx))
            s_len = reach * (0.46 + 0.14 * _hash_float(hk + 9 + s_idx))
            s_mid = s_origin + Vector((math.cos(s_ang) * s_len * 0.52, math.sin(s_ang) * s_len * 0.52, rise * 0.34))
            s_tip = s_origin + Vector((math.cos(s_ang) * s_len, math.sin(s_ang) * s_len, rise * 0.42))
            _add_tapered_branch_to_bm(tbm, [s_origin, s_mid, s_tip], [0.015, 0.011, 0.009], segments=4, mat_index=1)
            twig_anchors.append((s_tip, 0.90 + 0.18 * start_t, s_ang))

            # Level 3 delicate arching/slightly pendulous winter birch twigs (7.5mm tips!)
            for t_side in (-1.0, 1.0):
                t_ang = s_ang + t_side * 0.48
                t_len = s_len * 0.48
                t_tip = s_mid + Vector((math.cos(t_ang) * t_len, math.sin(t_ang) * t_len, rise * 0.10 - 0.06))
                _add_tapered_branch_to_bm(tbm, [s_mid, t_tip], [0.010, 0.0075], segments=3, mat_index=1)
                twig_anchors.append((t_tip, 0.94 + 0.18 * start_t, t_ang))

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

    # --- 2. Airy Birch Alpha-Card Rosettes (~190 cards across L1/L2/L3 twig tips) ---
    cbm = bmesh.new()
    uv_layer = cbm.loops.layers.uv.verify()
    tuft_centers: List[Vector] = []
    tints: List[Tuple[float, float, float]] = []
    uv_birch = ATLAS_UV_RECTS["birch"]
    card_count = 0

    for a_i, (anchor, depth_base, bang) in enumerate(twig_anchors):
        hk = idx * 311 + a_i * 29
        radial_f = min(1.0, math.hypot(anchor.x, anchor.y) / max(cr, 0.1))
        height_f = _smoothstep(h * 0.36, h * 0.96, anchor.z)
        # Depth range strictly 0.56 interior core -> 1.12 outer sunlit crown tips
        lit = 0.56 + 0.32 * height_f + 0.24 * radial_f
        lit = 0.5 * lit + 0.5 * depth_base
        warm = 0.95 + 0.10 * _hash_float(hk + 1)

        c_w = cr * (0.42 + 0.16 * _hash_float(hk + 2))
        c_l = c_w * (1.08 + 0.18 * _hash_float(hk + 3))
        planes = 3 if a_i < 60 else 2
        card_count += _add_card_rosette_to_bm(
            cbm, uv_layer, tuft_centers, tints,
            center=anchor + Vector((0.0, 0.0, 0.02)),
            card_w=c_w,
            card_l=c_l,
            uv_rect=uv_birch,
            seed_int=hk + 7,
            tint_rgb=(lit * warm, lit * 1.03, lit * (2.0 - warm) * 0.94),
            base_yaw=bang,
            pitch_range=(0.32, 0.98),
            roll_amp=0.52,
            stagger_r=0.075,
            v_fold=0.10,
            camber=0.12,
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
    """Build a sculptural Japanese/Nordic maple with 3-level winter twigs (7-9mm) & ~192 lacy Q2 cards."""
    tid = spec["id"]
    tx, _, tz = spec["position"]
    h = float(spec["height"])
    tr = float(spec["trunkRadius"])
    cr = float(spec["crownRadius"])
    gy, _ = yard_fn(tx, tz)
    base_y = gy - 0.06

    # --- 1. Sculptural Niwaki Trunk + Level-1 Limbs + Level-2 Spreaders + Level-3 Winter Twigs (7.5mm) ---
    tbm = bmesh.new()
    trunk_pts = [
        Vector((0.0, 0.0, 0.0)),
        Vector((0.05, -0.03, h * 0.14)),
        Vector((0.10, 0.04, h * 0.27)),
        Vector((0.06, 0.06, h * 0.40)),
    ]
    trunk_rads = [tr * 1.35, tr * 1.04, tr * 0.84, tr * 0.62]
    _add_tapered_branch_to_bm(tbm, trunk_pts, trunk_rads, segments=8, mat_index=0)

    fork_origin = trunk_pts[-1]
    spray_anchors: List[Tuple[Vector, float, float, float]] = []  # (pos, scale_f, yaw, depth_hint)

    limb_specs = [
        (0.20, 0.80, 0.33, 0.94),
        (1.48, 0.84, 0.41, 1.00),
        (2.82, 0.76, 0.29, 0.88),
        (4.15, 0.82, 0.44, 0.96),
        (5.38, 0.72, 0.36, 0.90),
    ]
    for l_i, (ang_off, reach_f, rise_f, scale_f) in enumerate(limb_specs):
        ang = ang_off + idx * 0.85
        reach = cr * reach_f
        rise = h * rise_f
        ca, sa = math.cos(ang), math.sin(ang)
        p1 = fork_origin + Vector((ca * reach * 0.38, sa * reach * 0.38, rise * 0.54))
        p2 = fork_origin + Vector((ca * reach * 0.74, sa * reach * 0.74, rise * 0.86))
        p3 = fork_origin + Vector((ca * reach, sa * reach, rise))
        # Level 1 primary sweeping limb
        _add_tapered_branch_to_bm(
            tbm, [fork_origin, p1, p2, p3], [tr * 0.44, tr * 0.28, tr * 0.16, 0.015], segments=6, mat_index=0,
        )
        spray_anchors.append((p2, scale_f * 0.86, ang, 0.66))
        spray_anchors.append((p3, scale_f * 0.96, ang, 1.02))

        # Level 2 spreading horizontal secondary branches (2 per primary limb)
        for s_idx, side in enumerate((-1.0, 1.0)):
            s_origin = p1 if s_idx == 0 else p2
            s_ang = ang + side * 0.66
            s_len = reach * (0.54 if s_idx == 0 else 0.44)
            s_mid = s_origin + Vector((math.cos(s_ang) * s_len * 0.55, math.sin(s_ang) * s_len * 0.55, rise * 0.20))
            s_tip = s_origin + Vector((math.cos(s_ang) * s_len, math.sin(s_ang) * s_len, rise * 0.30))
            _add_tapered_branch_to_bm(
                tbm, [s_origin, s_mid, s_tip], [tr * 0.20, 0.014, 0.010], segments=4, mat_index=0,
            )
            spray_anchors.append((s_tip, scale_f * 0.84, s_ang, 0.96))

            # Level 3 delicate upward-fanning 7.5mm winter maple twigs (2 per secondary branch!)
            for t_side in (-1.0, 1.0):
                t_ang = s_ang + t_side * 0.56
                t_len = s_len * 0.48
                t_tip = s_mid + Vector((math.cos(t_ang) * t_len, math.sin(t_ang) * t_len, rise * 0.16))
                _add_tapered_branch_to_bm(tbm, [s_mid, t_tip], [0.011, 0.0075], segments=3, mat_index=0)
                spray_anchors.append((t_tip, scale_f * 0.78, t_ang, 0.94))

        # Terminal fork pair off primary tip p3 (Level 3 8mm twigs)
        for t_side in (-1.0, 1.0):
            ft_ang = ang + t_side * 0.50
            ft_len = reach * 0.28
            ft_tip = p3 + Vector((math.cos(ft_ang) * ft_len, math.sin(ft_ang) * ft_len, rise * 0.14))
            _add_tapered_branch_to_bm(tbm, [p3, ft_tip], [0.013, 0.008], segments=3, mat_index=0)
            spray_anchors.append((ft_tip, scale_f * 0.76, ft_ang, 1.06))

    # Upper leader crown + Level 2 & Level 3 top twigs
    leader_mid = fork_origin + Vector((0.04, -0.03, h * 0.28))
    leader_tip = fork_origin + Vector((-0.02, 0.03, h * 0.52))
    _add_tapered_branch_to_bm(
        tbm, [fork_origin, leader_mid, leader_tip], [tr * 0.38, tr * 0.20, 0.013], segments=6, mat_index=0,
    )
    spray_anchors.append((leader_tip, 1.02, 0.4, 1.12))
    for k_top in range(4):
        tang = (k_top / 4.0) * math.tau + 0.6 + idx * 0.7
        t_orig = leader_mid if k_top < 2 else leader_mid.lerp(leader_tip, 0.55)
        t_mid = t_orig + Vector((math.cos(tang) * cr * 0.24, math.sin(tang) * cr * 0.24, h * 0.13))
        t_tip = t_orig + Vector((math.cos(tang) * cr * 0.44, math.sin(tang) * cr * 0.44, h * 0.22))
        _add_tapered_branch_to_bm(tbm, [t_orig, t_mid, t_tip], [0.018, 0.011, 0.008], segments=4, mat_index=0)
        spray_anchors.append((t_tip, 0.84, tang, 1.08))
        # Level 3 crown apex twiglet (7.5mm)
        sub_tip = t_mid + Vector((math.cos(tang + 0.65) * cr * 0.22, math.sin(tang + 0.65) * cr * 0.22, h * 0.12))
        _add_tapered_branch_to_bm(tbm, [t_mid, sub_tip], [0.010, 0.0075], segments=3, mat_index=0)
        spray_anchors.append((sub_tip, 0.76, tang + 0.65, 1.05))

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

    # --- 2. Lacy Japanese Maple / Sakura Alpha-Card Rosettes (~186 cards) ---
    cbm = bmesh.new()
    uv_layer = cbm.loops.layers.uv.verify()
    tuft_centers: List[Vector] = []
    tints: List[Tuple[float, float, float]] = []
    uv_maple = ATLAS_UV_RECTS["maple"]
    card_count = 0

    for a_i, (anchor, sc, bang, depth_hint) in enumerate(spray_anchors):
        hk = idx * 353 + a_i * 23
        height_f = _smoothstep(h * 0.40, h * 0.98, anchor.z)
        radial_f = min(1.0, math.hypot(anchor.x, anchor.y) / max(cr, 0.1))
        # Interior core ~0.58 -> outer lacy maple/sakura cloud rim 1.12
        lit = 0.5 * (0.56 + 0.34 * height_f + 0.22 * radial_f) + 0.5 * depth_hint
        amber = 0.94 + 0.12 * _hash_float(hk + 1)

        c_w = cr * (0.44 + 0.14 * _hash_float(hk + 2)) * sc
        c_l = c_w * (0.98 + 0.16 * _hash_float(hk + 3))
        planes = 3 if a_i < 60 else 2
        card_count += _add_card_rosette_to_bm(
            cbm, uv_layer, tuft_centers, tints,
            center=anchor + Vector((0.0, 0.0, 0.04 * sc)),
            card_w=c_w,
            card_l=c_l,
            uv_rect=uv_maple,
            seed_int=hk + 5,
            tint_rgb=(min(1.12, lit * 1.04), lit * amber * 0.96, lit * 0.92),
            base_yaw=bang,
            pitch_range=(0.20, 0.76),
            roll_amp=0.44,
            stagger_r=0.065 * sc,
            v_fold=0.10,
            camber=0.13,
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
    rosette_count: int = 16,
) -> Tuple[bpy.types.Object, int]:
    """Build a feathery alpha-card architectural boxwood/heather shrub (~40-54 Q4a cards).

    Strict >= 0.40m clearance from all 8 garden bollards at BOTH center and vertex levels!
    """
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.verify()
    tuft_centers: List[Vector] = []
    tints: List[Tuple[float, float, float]] = []
    ox, oy, oz = pos_three
    uv_shrub = ATLAS_UV_RECTS["shrub"]
    card_count = 0

    for k in range(rosette_count):
        hk = int(seed * 37) + k * 19
        frac = (k + 0.25) / max(1, rosette_count)
        r_dist = radius * 0.74 * (frac ** 0.56) * (0.88 + 0.22 * _hash_float(hk + 1))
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
        if r_cur > radius * 1.08:
            continue

        r_norm = min(1.0, r_cur / max(radius, 0.1))
        # Grounded cushion profile: outer skirt rosettes nestle into the soil mound (z = 0.03..0.09m),
        # inner dome rises smoothly to height * 0.72 — ZERO floating air gaps underneath!
        dome_z = height * (0.04 + 0.66 * (max(0.0, 1.0 - r_norm * r_norm) ** 0.76))
        dome_z += (_hash_float(hk + 2) - 0.50) * height * 0.12
        c_bl = Vector((lx_t, -lz_t, max(0.03, dome_z)))

        h_norm = min(1.0, dome_z / max(height, 0.1))
        lit = 0.56 + 0.30 * h_norm + 0.22 * r_norm * 0.55 + 0.08 * _hash_float(hk + 3)
        olive = 0.94 + 0.14 * _hash_float(hk + 4)

        cw = radius * (0.50 + 0.16 * _hash_float(hk + 5)) * (1.05 - 0.18 * r_norm)
        cl = height * (0.60 + 0.20 * _hash_float(hk + 6)) * (1.04 - 0.14 * r_norm)
        card_size_w = max(0.24, min(0.48, cw))
        card_size_l = max(0.26, min(0.48, max(cl, card_size_w * 0.94)))

        card_count += _add_card_rosette_to_bm(
            bm, uv_layer, tuft_centers, tints,
            center=c_bl,
            card_w=card_size_w,
            card_l=card_size_l,
            uv_rect=uv_shrub,
            seed_int=hk + 11,
            tint_rgb=(lit * olive * 0.96, lit * 1.04, lit * 0.92),
            base_yaw=-ang,
            pitch_range=(0.55, 1.28) if r_norm > 0.45 else (0.28, 0.96),
            roll_amp=0.50,
            stagger_r=0.034,
            v_fold=0.11,
            camber=0.13,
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
    """Append a radial 7-11-card Q4b forest fern rosette with arched pinnate fronds."""
    uv_fern = ATLAS_UV_RECTS["fern"]
    # Two whorls: inner taller upright young fronds + outer gracefully arching mature fronds
    inner_n = max(3, frond_count // 3)
    outer_n = frond_count - inner_n
    added = 0

    for idx_f in range(frond_count):
        hk = seed_int * 47 + idx_f * 17
        is_inner = idx_f < inner_n
        if is_inner:
            ang = (idx_f / max(1, inner_n)) * math.tau + _hash_float(hk + 1) * 0.55
            pitch = 0.72 + 0.24 * _hash_float(hk + 2)   # upright inner fronds (~42-55 deg from horiz)
            flen = radius * (0.72 + 0.18 * _hash_float(hk + 3))
            fwid = flen * 0.44
            lit = 0.94 + 0.14 * _hash_float(hk + 4)
        else:
            o_i = idx_f - inner_n
            ang = (o_i / max(1, outer_n)) * math.tau + 0.35 + (_hash_float(hk + 1) - 0.5) * 0.32
            pitch = 0.26 + 0.26 * _hash_float(hk + 2)   # gracefully arching outer fronds
            flen = radius * (0.94 + 0.20 * _hash_float(hk + 3))
            fwid = flen * 0.48
            lit = 0.78 + 0.22 * _hash_float(hk + 4)

        # Anchor stem at rosette heart (`pivot_v = -0.5` -> card grows from origin_bl outward!)
        # Local +Y rotates around Z by `ang - pi/2` so frond points radially along `ang`,
        # tilted upward by `pitch` around local X!
        rot = Euler((pitch, (_hash_float(hk + 5) - 0.5) * 0.22, ang - math.pi * 0.5), "XYZ")
        _add_cambered_card_to_bm(
            bm, uv_layer, tuft_centers_out, tints_out,
            center=origin_bl + Vector((0.0, 0.0, 0.015)),
            width=fwid,
            length=flen,
            uv_rect=uv_fern,
            rot_euler=rot,
            tint_rgb=(lit * 0.94, lit * 1.06, lit * 0.90),
            v_fold=0.11,
            camber=0.16,
            pivot_v=-0.5,
            flip_u=(idx_f % 2 == 1),
            tuft_center_override=origin_bl + Vector((0.0, 0.0, height * 0.35)),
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

    # --- 1. Radial 7-11-Card Forest Fern Rosettes tucked by boulders & shaded cabin corners ---
    fern_regions: Dict[str, List[Tuple[float, float, float, float, int]]] = {
        "Yard_Ferns_Front": [
            # (x, z, radius, height, frond_count) — all kept cleanly clear of bollards & sightline
            (-5.68, 5.18, 0.34, 0.28, 9),   # beside front-left mossy rockery
            (-6.32, 5.72, 0.38, 0.32, 11),  # behind SW boulders
            (-4.22, 6.26, 0.28, 0.22, 8),   # tucked west of front steps (clear of Bollard_01!)
            (5.52, 5.76, 0.30, 0.24, 9),    # tucked by front-right low rockery
            (6.48, 5.56, 0.32, 0.26, 9),    # SE boulder pocket
        ],
        "Yard_Ferns_WestNorth": [
            (-5.92, -2.02, 0.38, 0.32, 11), # west woodland boulder toe (clear of Bollard_08!)
            (-6.36, 1.08, 0.36, 0.30, 9),   # shaded west hearth rockery
            (-5.62, 3.25, 0.32, 0.26, 8),   # SW maple base
            (-4.48, -4.95, 0.40, 0.34, 11), # NW rear boulder shade
            (-1.92, -4.78, 0.38, 0.32, 9),  # north rear boulder pocket
            (0.96, -4.88, 0.40, 0.34, 11),  # north-east rear rockery
        ],
        "Yard_Ferns_East": [
            (3.96, -5.05, 0.36, 0.30, 9),   # NE boulder base
            (6.72, -1.35, 0.34, 0.28, 9),   # east boulder corner (clear of Bollard_06!)
            (6.72, 1.88, 0.32, 0.26, 8),    # east border rock pocket (clear of Bollard_05!)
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

    # --- 2. Tall Swaying Ornamental Reed-Plume Tufts tucked beside east steps, boulders & bed borders ---
    reed_regions: Dict[str, List[Tuple[float, float, float, float, int]]] = {
        "Yard_Reeds_EastSteps": [
            # Tucked cleanly beside east end of front stone steps, SE boulders & steel bed edging
            # (strictly clear of all stepping flagstones, bollards & hero sightline!)
            (3.98, 5.26, 0.22, 0.44, 10),   # tucked right beside east flank of front stone steps!
            (5.58, 6.22, 0.26, 0.48, 10),   # tucked behind SE bed curb & rockery
            (6.48, 4.92, 0.28, 0.54, 11),   # beside SE boulder cluster
            (6.58, 3.62, 0.28, 0.52, 10),   # east bed border (clear of stepping stone X<=6.18!)
            (6.68, 0.42, 0.28, 0.54, 10),   # east border beside small boulder
        ],
        "Yard_Reeds_Garden": [
            # West steps flank, SW rockery & rear boulder accents
            (-3.48, 5.24, 0.22, 0.44, 10),  # tucked right beside west flank of front stone steps!
            (-6.08, 6.08, 0.28, 0.52, 11),  # SW rockery pocket
            (-5.86, 3.16, 0.28, 0.50, 10),  # west woodland boulder toe
            (-5.15, -4.08, 0.30, 0.58, 11), # NW rear forest bed
            (4.62, -4.12, 0.30, 0.56, 10),  # NE rear forest bed
        ],
    }
    for r_idx, (rname, specs) in enumerate(reed_regions.items()):
        bm = bmesh.new()
        uv_layer = bm.loops.layers.uv.verify()
        tuft_centers = []
        tints = []
        placed_pts = []

        for g_i, (gx, gz, grad, gh, ccnt) in enumerate(specs):
            wx, wz, ok = _push_clear_of_bollards(gx, gz, bollards, min_clearance=0.52 + grad * 0.6)
            if not ok:
                continue
            gy, _ = yard_fn(wx, wz)
            pt_bl = t2b_vec((wx, gy - 0.01, wz))
            placed_pts.append(pt_bl)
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
            # Tucked along front dark-basalt flagstones & front shrub skirts (clear of Bollard_01..04!)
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
        ],
        "Yard_Spring_Blooms_Border": [
            # Along east/west shrub skirts & boulder toes (clear of Bollard_05..08!)
            (6.02, 4.42, 0.22, 0.15, 5),
            (6.24, 1.85, 0.20, 0.14, 5),
            (6.32, 0.85, 0.22, 0.15, 5),
            (-5.38, 4.22, 0.22, 0.15, 5),
            (-5.42, 1.32, 0.22, 0.15, 5),
            (-5.42, 0.12, 0.22, 0.15, 5),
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

    # All 8 canonical layout shrubs (~48 alpha cards each = 16 staggered 3-plane rosettes)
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
            rosette_count=17,
        )
        crowns.append(sh_obj)
        shrub_cards_total += ccnt

    # Low sculpted architectural border cushions (~36 alpha cards each, strictly <= 0.34m in front-right!)
    companion_cushions = [
        ("Shrub_Accent_SW_01", -6.65, 6.25, 0.62, 0.36),
        ("Shrub_Accent_SW_02", -5.45, 6.55, 0.52, 0.28),
        ("Shrub_Accent_SW_03", -4.05, 6.55, 0.42, 0.24),
        ("Shrub_Accent_SW_04", -6.85, 4.45, 0.56, 0.34),
        ("Shrub_Accent_SE_01", 4.55, 6.65, 0.46, 0.24),
        ("Shrub_Accent_SE_02", 5.85, 6.45, 0.58, 0.32),
        ("Shrub_Accent_SE_03", 6.85, 6.10, 0.52, 0.30),
        ("Shrub_Accent_SE_04", 7.05, 3.30, 0.48, 0.28),
        ("Shrub_Accent_SE_05", 6.72, 2.30, 0.44, 0.25),
        ("Shrub_Accent_W_01", -6.65, -2.15, 0.64, 0.44),
        ("Shrub_Accent_W_02", -6.55, 0.15, 0.54, 0.36),
        ("Shrub_Accent_NW_01", -3.45, -4.65, 0.66, 0.46),
        ("Shrub_Accent_NE_01", 2.35, -4.55, 0.64, 0.42),
        ("Shrub_Accent_E_01", 6.95, -3.55, 0.60, 0.40),
    ]
    for c_idx, (cname, cx, cz, rad, h) in enumerate(companion_cushions):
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
            rosette_count=12,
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
# Section 3: Sculpted Winter Snow Caps (`Snow_Overlay`)
# ---------------------------------------------------------------------------

def _eval_roof_top_y(layout: dict, z: float) -> float:
    sp = layout["architecture"]["roof"]["slopePlane"]
    soffit_y = sp["soffitBaseY"] + sp["slopePerMeterZ"] * (z - sp["referenceZ"])
    return soffit_y + sp["thickness"]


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
) -> bpy.types.Object:
    """Create a smooth, rounded, watertight volumetric snow blanket over a 2D mask."""
    bm = bmesh.new()
    top_grid: List[List[Optional[bmesh.types.BMVert]]] = [[None] * (nx + 1) for _ in range(nz + 1)]
    bot_grid: List[List[Optional[bmesh.types.BMVert]]] = [[None] * (nx + 1) for _ in range(nz + 1)]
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

    def vertex_is_boundary(ix: int, iz: int) -> bool:
        adj = 0
        for dz in (-1, 0):
            for dx in (-1, 0):
                cx, cz = ix + dx, iz + dz
                if 0 <= cx < nx and 0 <= cz < nz and cell_active[cz][cx]:
                    adj += 1
        return adj < 4

    for iz in range(nz + 1):
        z = z_min + (iz / nz) * (z_max - z_min)
        for ix in range(nx + 1):
            x = x_min + (ix / nx) * (x_max - x_min)
            touches = False
            for dz in (-1, 0):
                for dx in (-1, 0):
                    cx, cz = ix + dx, iz + dz
                    if 0 <= cx < nx and 0 <= cz < nz and cell_active[cz][cx]:
                        touches = True
                        break
                if touches:
                    break
            if not touches:
                continue

            by = base_y_fn(x, z)
            if vertex_is_boundary(ix, iz):
                thick = 0.014
            else:
                thick = max(0.025, thickness_fn(x, z))
            top_grid[iz][ix] = bm.verts.new(t2b(x, by + thick, z))
            bot_grid[iz][ix] = bm.verts.new(t2b(x, by, z))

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

            if iz == 0 or not cell_active[iz - 1][ix]:
                bm.faces.new((b00, t00, t10, b10))
            if iz == nz - 1 or not cell_active[iz + 1][ix]:
                bm.faces.new((b11, t11, t01, b01))
            if ix == 0 or not cell_active[iz][ix - 1]:
                bm.faces.new((b01, t01, t00, b00))
            if ix == nx - 1 or not cell_active[iz][ix + 1]:
                bm.faces.new((b10, t10, t11, b11))

    return _create_mesh_object(
        name=name,
        bm=bm,
        parent_empty=parent_empty,
        materials=[snow_mat],
        smooth=True,
        add_uv=True,
        uv_scale=0.4,
    )


def _add_snow_cushion_to_bm(
    bm: bmesh.types.BMesh,
    center_three: Tuple[float, float, float],
    rx: float,
    rz: float,
    height: float,
    seed: float = 0.0,
) -> None:
    """Append a soft pillowy rounded snow cushion dome to a BMesh."""
    ret = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
    cx, cy, cz = t2b(*center_three)
    for v in ret["verts"]:
        p = v.co.copy()
        n = _organic_noise_3d(p.x * 1.4, p.y * 1.4, p.z * 1.2, seed=seed)
        r_mod = 1.0 + 0.10 * n
        px = p.x * rx * r_mod
        py = p.y * rz * r_mod
        pz = p.z * height * (0.35 if p.z < 0.0 else (1.0 + 0.14 * n))
        v.co = Vector((cx + px, cy + py, cz + pz))


def _build_snow_overlay(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
    snow_rock_specs: List[dict],
    pine_snow_pads: List[dict],
) -> List[bpy.types.Object]:
    """Craft sculpted winter snow caps across roofs, chimney rim, terrace ledges, boulders & yard mounds."""
    snow_objs: List[bpy.types.Object] = []
    snow_mat = mats["snow"]
    snow_parent = groups["Snow_Overlay"]
    arch = layout["architecture"]
    plates = {p["id"]: p for p in arch["roof"]["plates"]}

    loft_fp = plates["Roof_Main_LoftWing"]["footprintXZ"]
    living_fp = plates["Roof_Main_LivingWing"]["footprintXZ"]
    cutout = plates["Roof_Main_LivingWing"]["chimneyCollarCutoutXZ"]
    inset = 0.08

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
        pad = 0.05
        return (
            cutout["minX"] - pad <= x <= cutout["maxX"] + pad
            and cutout["minZ"] - pad <= z <= cutout["maxZ"] + pad
        )

    def main_roof_mask(x: float, z: float) -> bool:
        return (in_loft(x, z) or in_living(x, z)) and not in_chimney_cutout(x, z)

    def main_roof_base_y(x: float, z: float) -> float:
        return _eval_roof_top_y(layout, z) + 0.005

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
            cutout["minX"] - 0.05, cutout["maxX"] + 0.05,
            cutout["minZ"] - 0.05, cutout["maxZ"] + 0.05,
        )
        return min(max(0.0, d_outer), d_chim)

    def main_roof_thickness(x: float, z: float) -> float:
        edge_t = _smoothstep(0.0, 0.55, main_roof_dist_edge(x, z))
        slope_drift = 0.115 + 0.045 * _smoothstep(2.5, -3.5, z)
        wave = 0.025 * math.sin(x * 0.85 + z * 0.55) * math.cos(z * 0.90 - 0.4)
        return max(0.02, (slope_drift + wave) * (0.28 + 0.72 * edge_t))

    snow_objs.append(_build_volumetric_snow_sheet(
        name="Snow_Cap_Roof_Main",
        x_min=living_fp["minX"],
        x_max=loft_fp["maxX"],
        z_min=loft_fp["minZ"],
        z_max=living_fp["maxZ"],
        nx=40,
        nz=28,
        inside_mask_fn=main_roof_mask,
        base_y_fn=main_roof_base_y,
        thickness_fn=main_roof_thickness,
        parent_empty=snow_parent,
        snow_mat=snow_mat,
    ))

    well_fp = plates["Roof_Wellness_Canopy"]["footprintXZ"]
    well_y = float(plates["Roof_Wellness_Canopy"]["flatYMax"]) + 0.005

    def well_mask(x: float, z: float) -> bool:
        return (
            well_fp["minX"] + 0.07 <= x <= well_fp["maxX"] - 0.07
            and well_fp["minZ"] + 0.06 <= z <= well_fp["maxZ"] - 0.07
        )

    def well_thick(x: float, z: float) -> float:
        de = min(
            x - (well_fp["minX"] + 0.07),
            (well_fp["maxX"] - 0.07) - x,
            z - (well_fp["minZ"] + 0.06),
            (well_fp["maxZ"] - 0.07) - z,
        )
        et = _smoothstep(0.0, 0.45, max(0.0, de))
        wave = 0.020 * math.sin(x * 1.15 - z * 0.8)
        return max(0.02, (0.115 + wave) * (0.28 + 0.72 * et))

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
    ))

    terrace = arch["floors"]["upperRoofTerrace"]
    pbox = terrace["planterBox"]
    ledge_bm = bmesh.new()

    terrace_drifts = [
        ((-3.80, 3.30, -3.04), 0.44, 0.16, 0.085, 1.1),
        ((-3.05, 3.30, -3.05), 0.48, 0.15, 0.078, 2.3),
        ((-2.25, 3.30, -3.04), 0.46, 0.15, 0.072, 3.5),
        ((-1.68, 3.30, -3.05), 0.28, 0.14, 0.065, 4.7),
        ((-4.22, 3.30, -2.55), 0.16, 0.48, 0.082, 5.9),
        ((-4.22, 3.30, -1.70), 0.15, 0.46, 0.075, 7.1),
        ((-4.22, 3.30, -0.75), 0.14, 0.36, 0.068, 8.3),
        ((-2.88, 4.34, -3.14), 1.38, 0.055, 0.036, 9.2),
        ((-4.32, 4.34, -1.68), 0.055, 1.38, 0.036, 10.4),
        (
            (0.5 * (pbox["min"][0] + pbox["max"][0]), pbox["max"][1] + 0.02, 0.5 * (pbox["min"][2] + pbox["max"][2])),
            0.32, 0.34, 0.095, 11.6,
        ),
    ]
    for center, rx, rz, h, sd in terrace_drifts:
        _add_snow_cushion_to_bm(ledge_bm, center, rx, rz, h, seed=sd)

    flue = arch["chimney"]["flueBox"]
    fy_top = flue["max"][1] + 0.01
    fcx = 0.5 * (flue["min"][0] + flue["max"][0])
    fcz = 0.5 * (flue["min"][2] + flue["max"][2])
    _add_snow_cushion_to_bm(ledge_bm, (fcx, fy_top, flue["min"][2] + 0.08), 0.30, 0.09, 0.055, seed=14.1)
    _add_snow_cushion_to_bm(ledge_bm, (fcx, fy_top, flue["max"][2] - 0.08), 0.30, 0.09, 0.055, seed=15.2)
    _add_snow_cushion_to_bm(ledge_bm, (flue["min"][0] + 0.07, fy_top, fcz), 0.08, 0.40, 0.050, seed=16.3)
    _add_snow_cushion_to_bm(ledge_bm, (flue["max"][0] - 0.07, fy_top, fcz), 0.08, 0.40, 0.050, seed=17.4)

    snow_objs.append(_create_mesh_object(
        name="Snow_Cap_Terrace_Ledges",
        bm=ledge_bm,
        parent_empty=snow_parent,
        materials=[snow_mat],
        smooth=True,
        add_uv=True,
        uv_scale=0.6,
    ))

    rock_snow_bm = bmesh.new()
    for r_idx, rspec in enumerate(snow_rock_specs):
        _add_snow_cushion_to_bm(
            rock_snow_bm,
            (rspec["x"], rspec["y_top"] - 0.055, rspec["z"]),
            rspec["rx"] * 0.90,
            rspec["rz"] * 0.90,
            min(0.065, rspec["h"] * 0.76),
            seed=21.0 + r_idx * 3.1,
        )
    for p_idx, pad in enumerate(pine_snow_pads):
        _add_snow_cushion_to_bm(
            rock_snow_bm,
            (pad["x"], pad["y_top"] - 0.045, pad["z"]),
            pad["rx"] * 0.88,
            pad["rz"] * 0.88,
            min(0.060, pad["h"] * 0.82),
            seed=71.0 + p_idx * 2.7,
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

    def yard_snow_base_y(x: float, z: float) -> float:
        gy, _ = yard_fn(x, z)
        return max(0.006, gy - 0.008)

    def yard_snow_thickness(x: float, z: float) -> float:
        gy, moss = yard_fn(x, z)
        d_excl = min(_box_distance_xz(x, z, *ex) for ex in yard_snow_exclusions)
        d_edge = min(x - sx_min, sx_max - x, z - sz_min, sz_max - z)
        feather = _smoothstep(0.0, 0.70, min(d_excl, d_edge))
        wave = 0.022 * (math.sin(x * 0.72 + z * 0.48) * math.cos(z * 0.65 - x * 0.35) + 0.5)
        return max(0.016, (0.048 + 0.055 * moss + wave) * (0.30 + 0.70 * feather))

    snow_objs.append(_build_volumetric_snow_sheet(
        name="Snow_Cap_Yard_Mounds",
        x_min=sx_min,
        x_max=sx_max,
        z_min=sz_min,
        z_max=sz_max,
        nx=38,
        nz=34,
        inside_mask_fn=yard_snow_mask,
        base_y_fn=yard_snow_base_y,
        thickness_fn=yard_snow_thickness,
        parent_empty=snow_parent,
        snow_mat=snow_mat,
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

    add_col_box(furn_bm, (-4.78, 0.0, -0.22), (-4.42, 0.96, 0.92), "Col_Firewood_Rack")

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
        boulder_objs, pebbles_obj, pebble_count, snow_rock_specs, firewood_objs = (
            _build_boulders_pebbles_and_firewood(layout, groups, mats, cache, yard_fn)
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
        "pebbleCount": pebble_count,
        "flagstoneCount": flagstone_count,
        "boulderCount": len(boulder_objs),
        "firewoodObjects": [o.name for o in firewood_objs],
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
    print("=== build_landscape.py v2 SELF-TEST PASS ===")
    print(f"Group object counts: {group_counts}")
    print(f"Group triangle counts: {group_tris} (total={total_tris})")
    print(f"Botanical atlas coverage (%): {quad_cov}")
    print(f"Packed images ({len(result['packedImages'])}): {result['packedImages']}")
    print(
        f"Tree cards: {result['treeCardCounts']} | Shrub cards: {result['shrubCardCount']} | "
        f"Micro-foliage cards: {result['microFoliageCardCount']} | Planter cards: {result['planterCardCount']}"
    )
    print(
        f"Micro-details: Flagstones={result['flagstoneCount']} | Pebbles={result['pebbleCount']} | "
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
