"""Blender 5.3 Japanese Sanctuary Terrain, Koi Pond, Arched Bridge, Bamboo Grove & Botanical Builder.

Builds the 36m x 34m Kyoto/Arashiyama Japanese Sanctuary terrain surrounding the
existing 16m x 15m Modern Nordic Cabin (strict central cutout `X in [-8.02, +8.02],
Z in [-7.52, +7.52]`, zero overlap, zero Z-fighting):

1. Expanded 36m x 34m beveled obsidian-basalt architectural plinth matching the Nordic
   Cabin diorama pedestal (`Y in [-0.95, 0.0]`), recessed basalt inner cutout curb,
   5 stone bridge thresholds, velvety mossy terrain, continuous circular `tobi-ishi`
   basalt stepping-stone loop, ~22 sculpted mossy volcanic perimeter boulders, and
   7 Yukimi / path stone lanterns (`Emissive_JP_Lantern_Path_0..6`).
2. Raised North-East Inari Shrine terrace (`X: [6.8, 16.4], Z: [-15.8, -8.4]`, flat top
   at exact `Y = 0.60m`), grand stone staircase (`X: [10.8, 13.6], Z: [-6.6, -8.4]`),
   and scenic west terrace steps.
3. Karesansui Zen raked white-grey Shirakawa gravel garden (`X: [9.0, 15.6], Z: [-5.2, -0.2]`)
   with sculpted concentric `bmesh` wave ridges and 3 poised mossy granite *iwakura* stones.
4. Sunken volcanic-stone Koi Pond (`X: [8.8, 15.4], Z: [1.0, 8.6]`), UV0-mapped
   `Japan_Koi_Pond_Water` (`Y = -0.16`) with 9 lotus lily pads & 3 pink lotus blossoms,
   walkable arched vermilion & hinoki Taiko-bashi footbridge (`Japan_Arch_Bridge`,
   `X: [8.2, 11.8], Z = 4.8`, crest `Y = +0.72m` landing cleanly on Tea Pavilion `Y = 0.32m`),
   and 5 sculpted swimming Koi fish (`Koi_Fish_0..4` under `Japan_Dynamic`).
5. Arashiyama Moso Bamboo Grove (`~34` segmented emerald culms + leaf cards keeping
   central path `X: [-12.6, -10.6]` clear), 2 iconic Weeping Sakura trees
   (`Weeping_Sakura_SW`, `Weeping_Sakura_NE`), and 6 Japanese Maple (*Momiji*) &
   Black Pine (*Kuromatsu*) perimeter trees using a pure-NumPy 512x512 RGBA botanical
   card atlas (`Japan_Foliage_Atlas`, `alphaMode: MASK`, `alphaCutoff: 0.45`,
   `doubleSided: true`) with spherical dome custom normals.
6. 8 sculpted glowing origami paper cranes (`Collectible_Crane_0..7` under `Japan_Dynamic`,
   material `Mat_JP_Emissive_Crane`) at exact contract coordinates.
7. Watertight low-poly floor & blocker collision meshes (`Col_Japan_Floors`,
   `Col_Japan_Blockers`) with zero non-manifold edges.

Coordinate contract:
  Canonical Three.js (+Y up, +X right, +Z front) -> Blender (+Z up, +X right, -Y front):
    `(x, y, z)_three -> (x, -z, y)_blender`

Public API:
    def build_japan_terrain(layout: dict | None, groups: dict[str, bpy.types.Object]) -> dict
"""

from __future__ import annotations

import math
from typing import Any, Dict, List, Optional, Sequence, Tuple

import bmesh
import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Canonical Master Spatial Constants (Three.js +Y up, +X right, +Z front)
# ---------------------------------------------------------------------------

OUTER_X_MIN, OUTER_X_MAX = -18.0, 18.0
OUTER_Z_MIN, OUTER_Z_MAX = -17.0, 17.0
PLINTH_TOP_Y = 0.0
PLINTH_BOT_Y = -0.95

# Strict central cutout around existing 16m x 15m Nordic Cabin (zero visible geometry inside!)
CUTOUT_X_MIN, CUTOUT_X_MAX = -8.02, 8.02
CUTOUT_Z_MIN, CUTOUT_Z_MAX = -7.52, 7.52

# Raised NE Inari Shrine terrace (flat top exact Y = 0.60m)
TERRACE_X_MIN, TERRACE_X_MAX = 6.8, 16.4
TERRACE_Z_MIN, TERRACE_Z_MAX = -15.8, -8.4
TERRACE_TOP_Y = 0.60

# Karesansui Zen gravel garden
ZEN_X_MIN, ZEN_X_MAX = 9.0, 15.6
ZEN_Z_MIN, ZEN_Z_MAX = -5.2, -0.2
ZEN_BASE_Y = 0.02

# Koi Pond basin & water
POND_X_MIN, POND_X_MAX = 8.8, 15.4
POND_Z_MIN, POND_Z_MAX = 1.0, 8.6
POND_WATER_Y = -0.16
POND_FLOOR_Y = -0.55

# Arched Taiko-bashi Bridge spanning X: [8.2, 11.8] at Z = 4.8
BRIDGE_X_START = 8.2
BRIDGE_X_END = 11.8
BRIDGE_Z_CENTER = 4.8
BRIDGE_WIDTH = 1.55
BRIDGE_CREST_Y = 0.72
TEA_PAVILION_DECK_Y = 0.32

# Onsen cutout region (built by build_japan_landmarks.py around [-12.6, 0.0, -10.8])
ONSEN_CENTER_X, ONSEN_CENTER_Z = -12.6, -10.8

# 7 Path Yukimi Stone Lanterns (base [x, y, z]; glowing core centered at y + 1.05m)
PATH_LANTERN_POSITIONS: Tuple[Tuple[float, float, float], ...] = (
    (-1.2, 0.0, 9.4),
    (6.4, 0.0, 8.8),
    (9.2, 0.0, 0.6),
    (11.0, 0.60, -8.8),
    (13.4, 0.60, -8.8),
    (-9.8, 0.0, 2.0),
    (-10.4, 0.0, -7.8),
)

# 8 Collectible Origami Paper Cranes (exact contract world coordinates)
DEFAULT_CRANE_POSITIONS: Tuple[Tuple[float, float, float], ...] = (
    (-4.2, 1.25, 14.4),
    (4.6, 1.25, 12.0),
    (-10.8, 1.25, 11.4),
    (10.1, 1.85, 4.8),
    (13.2, 1.35, -3.4),
    (14.8, 1.85, -13.6),
    (-12.2, 1.25, -1.8),
    (-14.2, 1.35, -12.6),
)

# 2x2 Quadrant UV rects inside 512x512 `Japan_Foliage_Atlas` (with 4px inset)
JP_ATLAS_UV_RECTS: Dict[str, Tuple[float, float, float, float]] = {
    "sakura": (0.008, 0.508, 0.492, 0.992),  # Q1 top-left: weeping sakura blossoms
    "bamboo": (0.508, 0.508, 0.992, 0.992),  # Q2 top-right: Moso bamboo lance leaves
    "maple": (0.008, 0.008, 0.492, 0.492),   # Q3 bottom-left: Japanese maple (Momiji) spray
    "pine": (0.508, 0.008, 0.992, 0.492),    # Q4 bottom-right: Japanese black pine needle fan
}


# ---------------------------------------------------------------------------
# Coordinate & Math Utilities
# ---------------------------------------------------------------------------

def t2b(x: float, y: float, z: float) -> Tuple[float, float, float]:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return (float(x), -float(z), float(y))


def t2b_vec(x: float, y: float, z: float) -> Vector:
    """Convert canonical Three.js (x, y, z) to Blender Vector."""
    return Vector((float(x), -float(z), float(y)))


def box_t2b(
    bmin: Sequence[float],
    bmax: Sequence[float],
) -> Tuple[Tuple[float, float, float], Tuple[float, float, float]]:
    """Convert Three.js AABB (min, max) to Blender AABB (min, max)."""
    return (
        (float(bmin[0]), -float(bmax[2]), float(bmin[1])),
        (float(bmax[0]), -float(bmin[2]), float(bmax[1])),
    )


def _srgb_to_linear(c: float) -> float:
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def hex_to_linear_rgba(hex_str: str, alpha: float = 1.0) -> Tuple[float, float, float, float]:
    s = hex_str.strip().lstrip("#")
    r = int(s[0:2], 16) / 255.0
    g = int(s[2:4], 16) / 255.0
    b = int(s[4:6], 16) / 255.0
    return (_srgb_to_linear(r), _srgb_to_linear(g), _srgb_to_linear(b), float(alpha))


def _smoothstep(edge0: float, edge1: float, x: float) -> float:
    if edge1 <= edge0:
        return 1.0 if x >= edge1 else 0.0
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def _hash_float(seed: int) -> float:
    """Deterministic pseudo-random float in [0, 1)."""
    n = (seed * 1103515245 + 12345) & 0x7FFFFFFF
    n = ((n >> 16) ^ (n * 2654435761)) & 0x7FFFFFFF
    return (n % 1000003) / 1000003.0


def _organic_noise_3d(x: float, y: float, z: float, seed: float = 0.0) -> float:
    v1 = math.sin(x * 2.9 + seed * 1.3) * math.cos(y * 3.1 - seed * 0.9) * math.sin(z * 2.7 + 0.6)
    v2 = math.sin((x + y) * 4.7 - z * 3.5 + seed * 2.1) * 0.58
    v3 = math.cos((y - z) * 6.3 + x * 4.1 - seed * 1.7) * 0.36
    return (v1 + v2 + v3) / 1.94


def _eval_bridge_y(x: float, west_y: float = 0.02, east_y: float = TEA_PAVILION_DECK_Y) -> float:
    """Smooth asymmetric parabolic/sine arch curve for the Taiko-bashi Footbridge.

    Spans `X = 8.2` (`west_y = 0.02m` / collider `0.00m`) over peak `Y = 0.72m`
    (around `X = 10.18m`) and lands seamlessly at `X = 11.8` (`east_y = 0.32m`,
    matching `Prop_Tea_Pavilion` floor deck height).
    """
    u = max(0.0, min(1.0, (x - BRIDGE_X_START) / (BRIDGE_X_END - BRIDGE_X_START)))
    # Solve peak of west_y + (east_y - west_y) * u + A * sin(pi * u) = 0.72
    base_y = west_y + (east_y - west_y) * u
    arch_amp = 0.542 if west_y > 0.005 else 0.550
    return base_y + arch_amp * math.sin(math.pi * u)


def _eval_bridge_slope(x: float, west_y: float = 0.02, east_y: float = TEA_PAVILION_DECK_Y) -> float:
    """Analytical dy/dx of the Taiko-bashi arch curve."""
    span = BRIDGE_X_END - BRIDGE_X_START
    u = max(0.0, min(1.0, (x - BRIDGE_X_START) / span))
    arch_amp = 0.542 if west_y > 0.005 else 0.550
    return ((east_y - west_y) + arch_amp * math.pi * math.cos(math.pi * u)) / span


# ---------------------------------------------------------------------------
# Pure-NumPy 512x512 RGBA Botanical Card Atlas (`Japan_Foliage_Atlas`)
# ---------------------------------------------------------------------------

def _pack_rgba_image(name: str, rgba: np.ndarray, colorspace: str = "sRGB") -> bpy.types.Image:
    existing = bpy.data.images.get(name)
    if existing is not None:
        bpy.data.images.remove(existing)
    h, w, _ = rgba.shape
    img = bpy.data.images.new(name=name, width=w, height=h, alpha=True)
    img.colorspace_settings.name = colorspace
    img.pixels.foreach_set(np.ascontiguousarray(rgba, dtype=np.float32).ravel())
    img.pack()
    return img


def _sdf_alpha_aa(sd: np.ndarray, aa_width: float) -> np.ndarray:
    t = np.clip((aa_width - sd) / (2.0 * aa_width), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _composite_layer(
    lum_buf: np.ndarray,
    alp_buf: np.ndarray,
    y0: int,
    y1: int,
    x0: int,
    x1: int,
    l_lum: np.ndarray,
    l_alp: np.ndarray,
) -> None:
    dst_a = alp_buf[y0:y1, x0:x1]
    dst_l = lum_buf[y0:y1, x0:x1]
    out_a = l_alp + dst_a * (1.0 - l_alp)
    safe_a = np.maximum(out_a, 1e-6)
    out_l = np.where(
        out_a > 1e-5,
        (l_lum * l_alp + dst_l * dst_a * (1.0 - l_alp)) / safe_a,
        dst_l,
    )
    alp_buf[y0:y1, x0:x1] = out_a
    lum_buf[y0:y1, x0:x1] = out_l


def _roi_bounds(
    res: int, xmin: float, xmax: float, ymin: float, ymax: float, pad: float
) -> Optional[Tuple[int, int, int, int]]:
    x0 = max(0, int(math.floor((xmin - pad) * res)))
    x1 = min(res, int(math.ceil((xmax + pad) * res)) + 1)
    y0 = max(0, int(math.floor((ymin - pad) * res)))
    y1 = min(res, int(math.ceil((ymax + pad) * res)) + 1)
    if x1 <= x0 or y1 <= y0:
        return None
    return (y0, y1, x0, x1)


def _paint_tapered_seg(
    lum_buf: np.ndarray,
    alp_buf: np.ndarray,
    p0: Tuple[float, float],
    p1: Tuple[float, float],
    r0: float,
    r1: float,
    lum0: float,
    lum1: float,
    aa: float,
) -> None:
    res = lum_buf.shape[0]
    pad = max(r0, r1) + aa * 2.5
    roi = _roi_bounds(res, min(p0[0], p1[0]), max(p0[0], p1[0]), min(p0[1], p1[1]), max(p0[1], p1[1]), pad)
    if roi is None:
        return
    y0, y1, x0, x1 = roi
    xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / res
    ys = (np.arange(y0, y1, dtype=np.float32) + 0.5) / res
    gx, gy = np.meshgrid(xs, ys)

    vx = p1[0] - p0[0]
    vy = p1[1] - p0[1]
    l2 = vx * vx + vy * vy
    if l2 < 1e-10:
        t = np.zeros_like(gx)
    else:
        t = np.clip(((gx - p0[0]) * vx + (gy - p0[1]) * vy) / l2, 0.0, 1.0)
    dx = gx - (p0[0] + t * vx)
    dy = gy - (p0[1] + t * vy)
    dist = np.sqrt(dx * dx + dy * dy + 1e-12)
    rad = r0 + (r1 - r0) * t
    layer_a = _sdf_alpha_aa(dist - rad, aa)
    if not np.any(layer_a > 1e-4):
        return
    ridge = 1.0 - 0.14 * np.clip(dist / np.maximum(rad, 1e-5), 0.0, 1.0)
    layer_l = (lum0 + (lum1 - lum0) * t) * ridge
    _composite_layer(lum_buf, alp_buf, y0, y1, x0, x1, layer_l, layer_a)


def _paint_lance_leaf(
    lum_buf: np.ndarray,
    alp_buf: np.ndarray,
    base: Tuple[float, float],
    angle: float,
    length: float,
    half_width: float,
    curve: float,
    lum_base: float,
    lum_tip: float,
    aa: float,
) -> None:
    """Paint a crisp pointed lance-shaped bamboo leaf with subtle arch & midrib highlight."""
    res = lum_buf.shape[0]
    ca, sa = math.cos(angle), math.sin(angle)
    tip_x = base[0] + ca * length - sa * curve * length
    tip_y = base[1] + sa * length + ca * curve * length
    pad = half_width + abs(curve) * length + aa * 2.5
    roi = _roi_bounds(
        res,
        min(base[0], tip_x),
        max(base[0], tip_x),
        min(base[1], tip_y),
        max(base[1], tip_y),
        pad,
    )
    if roi is None:
        return
    y0, y1, x0, x1 = roi
    xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / res
    ys = (np.arange(y0, y1, dtype=np.float32) + 0.5) / res
    gx, gy = np.meshgrid(xs, ys)

    rx = gx - base[0]
    ry = gy - base[1]
    u = (rx * ca + ry * sa) / max(length, 1e-5)
    v = (-rx * sa + ry * ca) / max(length, 1e-5)
    v_bent = v - curve * (u * u)

    u_c = np.clip(u, 0.0, 1.0)
    # Tapered bamboo leaf envelope: quick swell near base, razor-sharp pointed tip
    w_prof = (half_width / max(length, 1e-5)) * np.power(np.maximum(0.0, np.sin(np.pi * np.power(u_c, 0.72))), 0.82)
    out_u = np.maximum(-u, u - 1.0)
    sd = np.maximum(np.abs(v_bent) - w_prof, out_u) * length
    layer_a = _sdf_alpha_aa(sd, aa)
    if not np.any(layer_a > 1e-4):
        return
    midrib = np.exp(-np.square(v_bent / max(half_width / max(length, 1e-5) * 0.22, 1e-4)))
    layer_l = np.clip(lum_base + (lum_tip - lum_base) * u_c + 0.09 * midrib, 0.52, 1.0)
    _composite_layer(lum_buf, alp_buf, y0, y1, x0, x1, layer_l, layer_a)


def _paint_sakura_blossom(
    lum_buf: np.ndarray,
    alp_buf: np.ndarray,
    cx: float,
    cy: float,
    radius: float,
    rot: float,
    lum_scale: float,
    aa: float,
) -> None:
    """Paint a delicate 5-petal notched Kyoto cherry blossom with soft stamen core."""
    res = lum_buf.shape[0]
    roi = _roi_bounds(res, cx - radius, cx + radius, cy - radius, cy + radius, aa * 2.5)
    if roi is None:
        return
    y0, y1, x0, x1 = roi
    xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / res
    ys = (np.arange(y0, y1, dtype=np.float32) + 0.5) / res
    gx, gy = np.meshgrid(xs, ys)

    dx = gx - cx
    dy = gy - cy
    r = np.sqrt(dx * dx + dy * dy + 1e-12)
    ang = np.arctan2(dy, dx) - rot
    # 5 rounded petals with iconic tiny V-notch at each petal tip!
    cos5 = np.cos(5.0 * ang)
    notch = np.power(np.maximum(0.0, cos5), 8.0) * 0.13
    petal_r = radius * (0.58 + 0.42 * np.power(0.5 + 0.5 * cos5, 0.58) - notch)
    layer_a = _sdf_alpha_aa(r - petal_r, aa)
    if not np.any(layer_a > 1e-4):
        return
    rn = np.clip(r / max(radius, 1e-5), 0.0, 1.0)
    # Bright pearlescent petals with warm rose-tinted darker stamen center
    core_dip = 0.28 * np.exp(-np.square(rn / 0.28))
    layer_l = np.clip((0.92 + 0.08 * rn - core_dip) * lum_scale, 0.55, 1.0)
    _composite_layer(lum_buf, alp_buf, y0, y1, x0, x1, layer_l, layer_a)


def _paint_momiji_leaf(
    lum_buf: np.ndarray,
    alp_buf: np.ndarray,
    cx: float,
    cy: float,
    scale: float,
    rot: float,
    lum_scale: float,
    aa: float,
) -> None:
    """Paint a delicate 7-lobed star-like Japanese Momiji maple leaf."""
    res = lum_buf.shape[0]
    roi = _roi_bounds(res, cx - scale, cx + scale, cy - scale, cy + scale, aa * 2.5)
    if roi is None:
        return
    y0, y1, x0, x1 = roi
    xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / res
    ys = (np.arange(y0, y1, dtype=np.float32) + 0.5) / res
    gx, gy = np.meshgrid(xs, ys)

    ca, sa = math.cos(-rot), math.sin(-rot)
    dx = gx - cx
    dy = gy - cy
    lx = (dx * ca - dy * sa) / max(scale, 1e-5)
    ly = (dx * sa + dy * ca) / max(scale, 1e-5)

    # 7 slender radiating maple lobes
    lobe_specs = (
        (0.0, 1.00, 0.17),
        (0.68, 0.88, 0.155),
        (-0.68, 0.88, 0.155),
        (1.36, 0.72, 0.135),
        (-1.36, 0.72, 0.135),
        (2.05, 0.48, 0.11),
        (-2.05, 0.48, 0.11),
    )
    best_sd = np.full_like(lx, 10.0)
    vein_glow = np.zeros_like(lx)
    for ang_l, l_len, l_w in lobe_specs:
        cl, sl = math.cos(ang_l), math.sin(ang_l)
        # Rotate lobe axis (+Y is central lobe)
        u = lx * sl + ly * cl
        v = lx * cl - ly * sl
        u_n = np.clip(u / l_len, 0.0, 1.0)
        w = l_w * np.power(np.maximum(0.0, np.sin(np.pi * np.power(u_n, 0.65))), 0.78) * (1.0 + 0.08 * np.sin(u_n * 24.0))
        out_u = np.maximum(-u, u - l_len)
        sd_l = np.maximum(np.abs(v) - w, out_u)
        best_sd = np.minimum(best_sd, sd_l)
        vein_glow = np.maximum(vein_glow, np.exp(-np.square(v / 0.032)) * (u >= 0.0) * (u <= l_len))

    # Central palm core connecting lobes cleanly
    r_core = np.sqrt(lx * lx + (ly - 0.06) * (ly - 0.06) + 1e-12) - 0.18
    best_sd = np.minimum(best_sd, r_core) * scale
    layer_a = _sdf_alpha_aa(best_sd, aa)
    if not np.any(layer_a > 1e-4):
        return
    dist_c = np.sqrt(lx * lx + ly * ly + 1e-12)
    layer_l = np.clip((0.72 + 0.24 * np.clip(dist_c, 0.0, 1.0) + 0.08 * vein_glow) * lum_scale, 0.56, 1.0)
    _composite_layer(lum_buf, alp_buf, y0, y1, x0, x1, layer_l, layer_a)


def _dilate_rgb_edges(
    lum: np.ndarray,
    alp: np.ndarray,
    iterations: int = 8,
    alpha_thresh: float = 0.06,
    fallback_lum: float = 0.80,
) -> np.ndarray:
    """8px RGB edge dilation into transparent pixels so mipmaps/WebP have zero dark fringes."""
    out = lum.copy()
    valid = alp > alpha_thresh
    out[~valid] = fallback_lum
    for _ in range(iterations):
        acc = np.zeros_like(out)
        cnt = np.zeros_like(out)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dx == 0 and dy == 0:
                    continue
                sv = np.roll(np.roll(valid, dy, axis=0), dx, axis=1)
                sl = np.roll(np.roll(out, dy, axis=0), dx, axis=1)
                acc += np.where(sv, sl, 0.0)
                cnt += sv.astype(np.float32)
        fill = (~valid) & (cnt > 0.5)
        if not np.any(fill):
            break
        out[fill] = acc[fill] / np.maximum(cnt[fill], 1.0)
        valid[fill] = True
    return out


def _generate_q_sakura(res: int = 256) -> Tuple[np.ndarray, np.ndarray]:
    """Q1: Cascading weeping cherry blossom cluster on a delicate dark twig."""
    lum = np.zeros((res, res), dtype=np.float32)
    alp = np.zeros((res, res), dtype=np.float32)
    aa = 1.15 / res

    # Slender weeping twig spine running from top (0.50, 0.94) down to (0.52, 0.08)
    twig_pts = [(0.50, 0.95), (0.47, 0.72), (0.52, 0.48), (0.48, 0.26), (0.52, 0.09)]
    for i in range(len(twig_pts) - 1):
        _paint_tapered_seg(lum, alp, twig_pts[i], twig_pts[i + 1], 0.011 - i * 0.0015, 0.009 - i * 0.0015, 0.56, 0.58, aa)

    # Side branchlets
    branchlets = [
        ((0.48, 0.78), (0.24, 0.68)),
        ((0.49, 0.74), (0.76, 0.66)),
        ((0.51, 0.54), (0.20, 0.44)),
        ((0.51, 0.50), (0.80, 0.42)),
        ((0.49, 0.30), (0.28, 0.20)),
        ((0.49, 0.28), (0.74, 0.20)),
    ]
    for p0, p1 in branchlets:
        _paint_tapered_seg(lum, alp, p0, p1, 0.007, 0.004, 0.56, 0.60, aa)

    # Lush overlapping cluster of 16 five-petal notched cherry blossoms
    blossoms = [
        (0.50, 0.86, 0.110, 0.2, 0.94),
        (0.32, 0.78, 0.115, 0.8, 0.98),
        (0.68, 0.77, 0.112, 1.4, 0.96),
        (0.20, 0.64, 0.108, 0.4, 1.00),
        (0.42, 0.66, 0.125, 1.1, 0.96),
        (0.60, 0.64, 0.120, 2.0, 0.99),
        (0.80, 0.62, 0.105, 0.6, 0.95),
        (0.26, 0.47, 0.122, 1.7, 1.00),
        (0.49, 0.50, 0.132, 0.3, 0.98),
        (0.73, 0.46, 0.120, 2.4, 0.97),
        (0.18, 0.36, 0.095, 1.2, 0.93),
        (0.37, 0.33, 0.118, 0.5, 0.99),
        (0.62, 0.32, 0.122, 1.9, 0.96),
        (0.81, 0.34, 0.092, 0.9, 0.94),
        (0.34, 0.18, 0.105, 2.2, 0.97),
        (0.56, 0.16, 0.112, 0.7, 1.00),
        (0.69, 0.20, 0.096, 1.5, 0.95),
    ]
    for cx, cy, rad, rot, lsc in blossoms:
        _paint_sakura_blossom(lum, alp, cx, cy, rad, rot, lsc, aa)
    return lum, alp


def _generate_q_bamboo(res: int = 256) -> Tuple[np.ndarray, np.ndarray]:
    """Q2: Airy Moso bamboo lance-leaf fan spray."""
    lum = np.zeros((res, res), dtype=np.float32)
    alp = np.zeros((res, res), dtype=np.float32)
    aa = 1.15 / res

    # Slender branching bamboo twigs
    _paint_tapered_seg(lum, alp, (0.50, 0.08), (0.48, 0.78), 0.011, 0.005, 0.62, 0.72, aa)
    _paint_tapered_seg(lum, alp, (0.49, 0.32), (0.24, 0.60), 0.008, 0.004, 0.64, 0.74, aa)
    _paint_tapered_seg(lum, alp, (0.49, 0.38), (0.76, 0.64), 0.008, 0.004, 0.64, 0.74, aa)

    # 18 crisp radiating slender bamboo lance leaves
    leaves = [
        # Left cluster
        ((0.32, 0.48), 2.55, 0.30, 0.08, 0.72, 0.94),
        ((0.30, 0.54), 2.15, 0.34, 0.10, 0.76, 0.98),
        ((0.26, 0.58), 1.80, 0.32, -0.06, 0.74, 0.96),
        ((0.36, 0.42), 2.88, 0.28, 0.12, 0.68, 0.90),
        ((0.38, 0.36), 3.12, 0.26, 0.14, 0.66, 0.88),
        # Right cluster
        ((0.66, 0.52), 0.55, 0.32, -0.10, 0.74, 0.96),
        ((0.70, 0.58), 0.92, 0.34, -0.08, 0.76, 0.98),
        ((0.74, 0.62), 1.28, 0.30, 0.06, 0.74, 0.95),
        ((0.62, 0.44), 0.22, 0.28, -0.12, 0.68, 0.90),
        ((0.58, 0.38), -0.08, 0.26, -0.14, 0.66, 0.88),
        # Upper crown cluster
        ((0.48, 0.64), 1.98, 0.31, 0.06, 0.76, 0.99),
        ((0.49, 0.68), 1.62, 0.30, -0.04, 0.78, 1.00),
        ((0.50, 0.66), 1.24, 0.32, -0.08, 0.76, 0.98),
        ((0.48, 0.74), 2.30, 0.26, 0.08, 0.72, 0.94),
        ((0.50, 0.74), 0.85, 0.26, -0.08, 0.72, 0.94),
        # Lower fill leaves
        ((0.49, 0.24), 2.65, 0.27, 0.10, 0.66, 0.88),
        ((0.51, 0.24), 0.45, 0.27, -0.10, 0.66, 0.88),
        ((0.48, 0.52), 1.48, 0.28, 0.04, 0.75, 0.96),
    ]
    for base, ang, ln, crv, lb, lt in leaves:
        _paint_lance_leaf(lum, alp, base, ang, ln, 0.042, crv, lb, lt, aa)
    return lum, alp


def _generate_q_maple(res: int = 256) -> Tuple[np.ndarray, np.ndarray]:
    """Q3: Crisp 7-lobed Japanese Momiji maple frond spray."""
    lum = np.zeros((res, res), dtype=np.float32)
    alp = np.zeros((res, res), dtype=np.float32)
    aa = 1.15 / res

    _paint_tapered_seg(lum, alp, (0.50, 0.08), (0.50, 0.62), 0.011, 0.005, 0.58, 0.64, aa)
    _paint_tapered_seg(lum, alp, (0.50, 0.34), (0.28, 0.50), 0.008, 0.004, 0.60, 0.66, aa)
    _paint_tapered_seg(lum, alp, (0.50, 0.36), (0.72, 0.52), 0.008, 0.004, 0.60, 0.66, aa)

    leaves = [
        (0.50, 0.72, 0.225, 0.05, 1.00),
        (0.26, 0.56, 0.210, 0.62, 0.95),
        (0.74, 0.57, 0.210, -0.58, 0.96),
        (0.32, 0.30, 0.185, 1.05, 0.88),
        (0.68, 0.30, 0.185, -1.02, 0.90),
        (0.50, 0.44, 0.195, -0.15, 0.93),
    ]
    for cx, cy, sc, rot, lsc in leaves:
        _paint_momiji_leaf(lum, alp, cx, cy, sc, rot, lsc, aa)
    return lum, alp


def _generate_q_pine(res: int = 256) -> Tuple[np.ndarray, np.ndarray]:
    """Q4: Sculpted Japanese Black Pine (Kuromatsu) needle fan starburst cluster."""
    lum = np.zeros((res, res), dtype=np.float32)
    alp = np.zeros((res, res), dtype=np.float32)
    aa = 1.15 / res

    # Woody central shoot
    _paint_tapered_seg(lum, alp, (0.50, 0.10), (0.50, 0.62), 0.016, 0.009, 0.58, 0.64, aa)
    _paint_tapered_seg(lum, alp, (0.50, 0.38), (0.28, 0.58), 0.012, 0.007, 0.58, 0.64, aa)
    _paint_tapered_seg(lum, alp, (0.50, 0.40), (0.72, 0.58), 0.012, 0.007, 0.58, 0.64, aa)

    # 5 dense pine needle bursts
    bursts = [
        (0.50, 0.64, 0.25, 18, 1.00),
        (0.28, 0.56, 0.22, 16, 0.94),
        (0.72, 0.56, 0.22, 16, 0.95),
        (0.36, 0.34, 0.20, 14, 0.88),
        (0.64, 0.34, 0.20, 14, 0.89),
    ]
    for b_idx, (bx, by, rad, n_needles, lsc) in enumerate(bursts):
        for k in range(n_needles):
            hk = b_idx * 97 + k * 13
            # Fan predominantly upward & outward like authentic Kuromatsu cloud-pads
            ang = -0.35 + (k / max(1, n_needles - 1)) * (math.pi + 0.70) + (_hash_float(hk + 1) - 0.5) * 0.14
            ln = rad * (0.78 + 0.30 * _hash_float(hk + 2))
            p1 = (bx + math.cos(ang) * ln, by + math.sin(ang) * ln)
            _paint_tapered_seg(lum, alp, (bx, by), p1, 0.012, 0.0045, 0.66 * lsc, 0.96 * lsc, aa)
    return lum, alp


def _build_japan_foliage_atlas() -> bpy.types.Image:
    """Build and pack the 512x512 RGBA `Japan_Foliage_Atlas` (4 quadrants, 8px dilation)."""
    size = 512
    half = 256
    lum = np.zeros((size, size), dtype=np.float32)
    alp = np.zeros((size, size), dtype=np.float32)

    # Blender image origin is bottom-left (row 0 = v=0, row 511 = v=1)
    q_sakura_l, q_sakura_a = _generate_q_sakura(half)
    q_bamboo_l, q_bamboo_a = _generate_q_bamboo(half)
    q_maple_l, q_maple_a = _generate_q_maple(half)
    q_pine_l, q_pine_a = _generate_q_pine(half)

    lum[half:size, 0:half], alp[half:size, 0:half] = q_sakura_l, q_sakura_a   # Q1 top-left
    lum[half:size, half:size], alp[half:size, half:size] = q_bamboo_l, q_bamboo_a  # Q2 top-right
    lum[0:half, 0:half], alp[0:half, 0:half] = q_maple_l, q_maple_a           # Q3 bottom-left
    lum[0:half, half:size], alp[0:half, half:size] = q_pine_l, q_pine_a       # Q4 bottom-right

    # Enforce crisp 3px transparent gutter between quadrants
    for seam in (0, 1, 2, 254, 255, 256, 257, 509, 510, 511):
        alp[seam, :] = 0.0
        alp[:, seam] = 0.0

    lum_dil = _dilate_rgb_edges(lum, alp, iterations=8, alpha_thresh=0.06, fallback_lum=0.82)
    rgba = np.empty((size, size, 4), dtype=np.float32)
    rgba[:, :, 0] = lum_dil
    rgba[:, :, 1] = lum_dil
    rgba[:, :, 2] = lum_dil
    rgba[:, :, 3] = np.clip(alp, 0.0, 1.0)
    return _pack_rgba_image("Japan_Foliage_Atlas", rgba, colorspace="sRGB")


# ---------------------------------------------------------------------------
# Lightweight Principled BSDF Material Library (ZERO Coat/Sheen/Specular!)
# ---------------------------------------------------------------------------

def _make_lightweight_pbr(
    name: str,
    color_hex: str,
    roughness: float = 0.78,
    metallic: float = 0.0,
    use_vertex_color: bool = False,
    emission_hex: Optional[str] = None,
    emission_strength: float = 0.0,
) -> bpy.types.Material:
    """Create or reuse a pure lightweight Principled BSDF material.

    Strictly avoids setting `Coat Weight`, `Sheen Weight`, `Subsurface Weight`,
    or custom `Specular IOR Level` so glTF exports pure `MeshStandardMaterial`
    with ZERO `KHR_materials_clearcoat`/`sheen`/`specular` extensions!
    """
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    mat = bpy.data.materials.new(name=name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (360, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (60, 0)
    rgba = hex_to_linear_rgba(color_hex)

    if use_vertex_color:
        vcol = nt.nodes.new("ShaderNodeVertexColor")
        vcol.location = (-380, 160)
        vcol.layer_name = "Col"
        mix_vc = nt.nodes.new("ShaderNodeMix")
        mix_vc.location = (-160, 120)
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

    if emission_hex is not None and emission_strength > 0.0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = hex_to_linear_rgba(emission_hex)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = float(emission_strength)

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


def _make_foliage_mask_mat(
    name: str,
    color_hex: str,
    atlas_img: bpy.types.Image,
    roughness: float = 0.72,
    alpha_cutoff: float = 0.45,
) -> bpy.types.Material:
    """Create a pure lightweight glTF `MASK` (`alphaCutoff=0.45`, `doubleSided=true`) foliage card material."""
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing

    mat = bpy.data.materials.new(name=name)
    mat.use_backface_culling = False
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (400, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (100, 0)
    rgba = hex_to_linear_rgba(color_hex)
    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = 0.0

    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.location = (-600, 120)
    tex.image = atlas_img
    tex.extension = "EXTEND"
    tex.interpolation = "Linear"

    vcol = nt.nodes.new("ShaderNodeVertexColor")
    vcol.location = (-400, 300)
    vcol.layer_name = "Col"

    mix_tint = nt.nodes.new("ShaderNodeMix")
    mix_tint.location = (-340, 140)
    mix_tint.data_type = "RGBA"
    mix_tint.blend_type = "MULTIPLY"
    mix_tint.inputs["Factor"].default_value = 1.0
    mix_tint.inputs["B"].default_value = rgba
    nt.links.new(tex.outputs["Color"], mix_tint.inputs["A"])

    mix_vcol = nt.nodes.new("ShaderNodeMix")
    mix_vcol.location = (-130, 160)
    mix_vcol.data_type = "RGBA"
    mix_vcol.blend_type = "MULTIPLY"
    mix_vcol.inputs["Factor"].default_value = 1.0
    nt.links.new(mix_tint.outputs["Result"], mix_vcol.inputs["A"])
    nt.links.new(vcol.outputs["Color"], mix_vcol.inputs["B"])
    nt.links.new(mix_vcol.outputs["Result"], bsdf.inputs["Base Color"])

    gt = nt.nodes.new("ShaderNodeMath")
    gt.location = (-200, -140)
    gt.operation = "GREATER_THAN"
    gt.inputs[1].default_value = float(alpha_cutoff)
    nt.links.new(tex.outputs["Alpha"], gt.inputs[0])
    nt.links.new(gt.outputs["Value"], bsdf.inputs["Alpha"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = 0.0
    return mat


_TERRAIN_PBR_UV_SCALE: Dict[str, float] = {
    "Mat_JP_Moss_Ground": 0.28,
    "Mat_JP_Granite_Stone": 0.70,
    "Mat_JP_Granite_Dark": 0.70,
    "Mat_JP_Vermilion_Lacquer": 0.65,
    "Mat_JP_Cedar_Timber": 0.75,
    "Mat_JP_Cedar_Dark_Tex": 0.75,
    "Mat_JP_Kawara_Roof": 0.90,
    "Mat_JP_Bamboo_Stalk": 0.70,
}


def _build_materials() -> Tuple[Dict[str, bpy.types.Material], bpy.types.Image]:
    from build_japan_landmarks import get_or_create_japan_pbr_materials

    atlas_img = _build_japan_foliage_atlas()
    pbr = get_or_create_japan_pbr_materials()
    mats = {
        # Shared Nano Banana seamless PBR materials (ZERO COLOR_0, ZERO Coat/Sheen/Spec!)
        "basalt_dark": pbr["granite_dark"],
        "anodized_trim": pbr["granite_dark"],
        "stone_mossy": pbr["granite_stone"],
        "moss_ground": pbr["moss_ground"],
        "cedar_dark": pbr["cedar_dark_tex"],
        "hinoki_warm": pbr["cedar_timber"],
        "vermilion": pbr["vermilion_lacquer"],
        "gold_brass": _make_lightweight_pbr("Mat_JP_Gold_Brass", "#cfa24a", roughness=0.32, metallic=0.82),
        "bamboo_green": pbr["bamboo_stalk"],
        "bark_cherry": pbr["cedar_dark_tex"],
        "koi_water": _make_lightweight_pbr("Mat_JP_Koi_Water", "#142c30", roughness=0.14, metallic=0.05),
        "lotus_green": _make_lightweight_pbr("Mat_JP_Lotus_Green", "#386836", roughness=0.58),
        "lotus_pink": _make_lightweight_pbr("Mat_JP_Lotus_Pink", "#f0a6be", roughness=0.54, use_vertex_color=True),
        "koi_body": _make_lightweight_pbr("Mat_JP_Koi_Body", "#ffffff", roughness=0.32, use_vertex_color=True),
        # Botanical alpha-card foliage (shared 512x512 Japan_Foliage_Atlas)
        "sakura_blossom": _make_foliage_mask_mat("Mat_JP_Sakura_Blossom", "#f8c8d6", atlas_img, roughness=0.72),
        "maple_foliage": _make_foliage_mask_mat("Mat_JP_Maple_Foliage", "#c83b29", atlas_img, roughness=0.72),
        "bamboo_foliage": _make_foliage_mask_mat("Mat_JP_Bamboo_Foliage", "#4e7e3c", atlas_img, roughness=0.70),
        "pine_foliage": _make_foliage_mask_mat("Mat_JP_Pine_Foliage", "#2f5335", atlas_img, roughness=0.76),
        # Emissives & colliders
        "emissive_lantern": _make_lightweight_pbr(
            "Mat_JP_Emissive_Lantern", "#ffb65c", roughness=0.35,
            emission_hex="#ffb052", emission_strength=3.2,
        ),
        "collider": _make_lightweight_pbr("Mat_JP_Collider", "#444444", roughness=0.90),
    }
    return mats, atlas_img


# ---------------------------------------------------------------------------
# Mesh & Geometry Utilities
# ---------------------------------------------------------------------------

def _link_and_parent(obj: bpy.types.Object, parent_empty: bpy.types.Object) -> bpy.types.Object:
    col = bpy.context.scene.collection
    if obj.name not in col.objects:
        col.objects.link(obj)
    obj.parent = parent_empty
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


def _ensure_box_uv(mesh: bpy.types.Mesh, scale: float = 0.5) -> None:
    uv_layer = mesh.uv_layers.get("UVMap")
    if uv_layer is None:
        uv_layer = mesh.uv_layers.new(name="UVMap")
    mat_scales = [
        _TERRAIN_PBR_UV_SCALE.get(m.name if m is not None else "", scale)
        for m in mesh.materials
    ]
    verts = mesh.vertices
    for poly in mesh.polygons:
        p_scale = mat_scales[poly.material_index] if (0 <= poly.material_index < len(mat_scales)) else scale
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for li in poly.loop_indices:
            co = verts[mesh.loops[li].vertex_index].co
            if nz >= nx and nz >= ny:
                u, v = co.x * p_scale, co.y * p_scale
            elif nx >= ny:
                u, v = co.y * p_scale, co.z * p_scale
            else:
                u, v = co.x * p_scale, co.z * p_scale
            uv_layer.data[li].uv = (u, v)


def _paint_vertex_colors(
    mesh: bpy.types.Mesh,
    colors_by_vert_idx: Sequence[Tuple[float, float, float]],
    fallback: Tuple[float, float, float] = (1.0, 1.0, 1.0),
) -> None:
    col_attr = mesh.color_attributes.get("Col")
    if col_attr is None:
        col_attr = mesh.color_attributes.new(name="Col", type="BYTE_COLOR", domain="CORNER")
    n_c = len(colors_by_vert_idx)
    for loop in mesh.loops:
        vi = loop.vertex_index
        r, g, b = colors_by_vert_idx[vi] if vi < n_c else fallback
        col_attr.data[loop.index].color = (
            max(0.0, min(1.0, r)),
            max(0.0, min(1.0, g)),
            max(0.0, min(1.0, b)),
            1.0,
        )
    mesh.update()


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
    if recalc_normals and len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)
    if smooth and len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    if add_uv and len(mesh.polygons) > 0 and len(mesh.uv_layers) == 0:
        _ensure_box_uv(mesh, scale=uv_scale)
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = location
    obj.rotation_euler = Euler((0.0, 0.0, rotation_z), "XYZ")
    return _link_and_parent(obj, parent_empty)


def _add_box_t(
    bm: bmesh.types.BMesh,
    bmin_t: Sequence[float],
    bmax_t: Sequence[float],
    mat_idx: int = 0,
    bevel: float = 0.0,
    bevel_segs: int = 1,
) -> List[bmesh.types.BMFace]:
    """Append an axis-aligned box in Three.js coordinates (converted cleanly to Blender)."""
    min_bl, max_bl = box_t2b(bmin_t, bmax_t)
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
    if bevel > 0.0:
        edges = list({e for f in box_faces for e in f.edges})
        bmesh.ops.bevel(
            bm,
            geom=edges,
            offset=min(bevel, 0.35 * min(sx, sy, sz)),
            segments=bevel_segs,
            affect="EDGES",
            clamp_overlap=True,
        )
    new_faces = [f for f in bm.faces if f not in existing_faces]
    for f in new_faces:
        f.material_index = mat_idx
    return new_faces


def _add_hollow_frame_t(
    bm: bmesh.types.BMesh,
    ox0: float,
    ox1: float,
    oz0: float,
    oz1: float,
    ix0: float,
    ix1: float,
    iz0: float,
    iz1: float,
    y0: float,
    y1: float,
    mat_idx: int = 0,
    bevel: float = 0.0,
    bevel_segs: int = 1,
) -> None:
    """Append a watertight 4-bar hollow rectangular frame strictly outside [ix0..ix1, iz0..iz1]."""
    # South & North full-width bars
    _add_box_t(bm, (ox0, y0, iz1), (ox1, y1, oz1), mat_idx=mat_idx, bevel=bevel, bevel_segs=bevel_segs)
    _add_box_t(bm, (ox0, y0, oz0), (ox1, y1, iz0), mat_idx=mat_idx, bevel=bevel, bevel_segs=bevel_segs)
    # West & East middle bars (strictly between iz0 and iz1 -> zero overlap!)
    _add_box_t(bm, (ox0, y0, iz0), (ix0, y1, iz1), mat_idx=mat_idx, bevel=bevel, bevel_segs=bevel_segs)
    _add_box_t(bm, (ix1, y0, iz0), (ox1, y1, iz1), mat_idx=mat_idx, bevel=bevel, bevel_segs=bevel_segs)


def _add_extruded_ring_prism_t(
    bm: bmesh.types.BMesh,
    pts_xz: Sequence[Tuple[float, float]],
    y_bot: float,
    y_top: float,
    mat_idx: int = 0,
    top_inset: float = 0.0,
    bevel_h: float = 0.0,
) -> None:
    """Create a solid closed polygonal prism in Three.js XZ with optional beveled top shoulder."""
    n = len(pts_xz)
    if n < 3:
        return
    cx = sum(p[0] for p in pts_xz) / n
    cz = sum(p[1] for p in pts_xz) / n
    r_bot = [bm.verts.new(t2b(px, y_bot, pz)) for px, pz in pts_xz]
    if top_inset > 1e-4 and bevel_h > 1e-4:
        r_mid = [bm.verts.new(t2b(px, y_top - bevel_h, pz)) for px, pz in pts_xz]
        r_top = []
        for px, pz in pts_xz:
            dx, dz = px - cx, pz - cz
            dl = max(1e-4, math.hypot(dx, dz))
            r_top.append(bm.verts.new(t2b(px - (dx / dl) * top_inset, y_top, pz - (dz / dl) * top_inset)))
        for k in range(n):
            kn = (k + 1) % n
            bm.faces.new((r_bot[k], r_bot[kn], r_mid[kn], r_mid[k])).material_index = mat_idx
            bm.faces.new((r_mid[k], r_mid[kn], r_top[kn], r_top[k])).material_index = mat_idx
        bm.faces.new(tuple(r_top)).material_index = mat_idx
        bm.faces.new(tuple(reversed(r_bot))).material_index = mat_idx
    else:
        r_top = [bm.verts.new(t2b(px, y_top, pz)) for px, pz in pts_xz]
        for k in range(n):
            kn = (k + 1) % n
            bm.faces.new((r_bot[k], r_bot[kn], r_top[kn], r_top[k])).material_index = mat_idx
        bm.faces.new(tuple(r_top)).material_index = mat_idx
        bm.faces.new(tuple(reversed(r_bot))).material_index = mat_idx


def _add_lathe_profile_t(
    bm: bmesh.types.BMesh,
    center_t: Tuple[float, float, float],
    profile_ry: Sequence[Tuple[float, float]],
    sides: int = 8,
    mat_idx: int = 0,
    yaw: float = 0.0,
    cap_bottom: bool = True,
    cap_top: bool = True,
) -> None:
    """Revolve a `(radius, local_y)` profile around vertical Three.js +Y axis."""
    cx, cy, cz = center_t
    rings: List[List[bmesh.types.BMVert]] = []
    for rad, ly in profile_ry:
        ring: List[bmesh.types.BMVert] = []
        for s in range(sides):
            ang = yaw + math.tau * s / sides
            ring.append(bm.verts.new(t2b(cx + math.cos(ang) * rad, cy + ly, cz + math.sin(ang) * rad)))
        rings.append(ring)
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(sides):
            sn = (s + 1) % sides
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s])).material_index = mat_idx
    if cap_bottom and len(rings) > 0:
        bm.faces.new(tuple(reversed(rings[0]))).material_index = mat_idx
    if cap_top and len(rings) > 0:
        bm.faces.new(tuple(rings[-1])).material_index = mat_idx


# ---------------------------------------------------------------------------
# 1. Expanded 36m x 34m Beveled Volcanic Plinth, Inner Cutout Curb & Thresholds
# ---------------------------------------------------------------------------

def _build_estate_plinth_and_curbs(
    groups: Dict[str, bpy.types.Object],
    mats: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build outer 36m x 34m obsidian-basalt diorama plinth strictly outside [-8.02..+8.02, -7.52..+7.52]."""
    bm = bmesh.new()
    # 0 = basalt_dark, 1 = anodized_trim, 2 = stone_mossy
    ox0, ox1 = OUTER_X_MIN, OUTER_X_MAX
    oz0, oz1 = OUTER_Z_MIN, OUTER_Z_MAX
    ix0, ix1 = CUTOUT_X_MIN, CUTOUT_X_MAX
    iz0, iz1 = CUTOUT_Z_MIN, CUTOUT_Z_MAX

    # Recessed floating pedestal foot (Y: -0.95 -> -0.78, inset 0.15m on outer edges)
    _add_hollow_frame_t(
        bm, ox0 + 0.15, ox1 - 0.15, oz0 + 0.15, oz1 - 0.15,
        ix0, ix1, iz0, iz1, PLINTH_BOT_Y, -0.78, mat_idx=0, bevel=0.03, bevel_segs=1,
    )
    # Main obsidian plinth body (Y: -0.78 -> -0.20)
    _add_hollow_frame_t(
        bm, ox0, ox1, oz0, oz1,
        ix0, ix1, iz0, iz1, -0.78, -0.20, mat_idx=0, bevel=0.05, bevel_segs=2,
    )
    # Recessed dark-anodized shadow reveal band (Y: -0.20 -> -0.16, inset 0.04m on outer edges)
    _add_hollow_frame_t(
        bm, ox0 + 0.04, ox1 - 0.04, oz0 + 0.04, oz1 - 0.04,
        ix0, ix1, iz0, iz1, -0.20, -0.16, mat_idx=1, bevel=0.006, bevel_segs=1,
    )
    # Upper beveled obsidian slab beneath mossy terrain (Y: -0.16 -> -0.025)
    # Leave Koi Pond interior open beneath Y = -0.16 so deep pond basin sits cleanly!
    # Wait: outer frame down to Y = -0.56 surrounds pond cleanly; split upper slab around pond:
    # South strip (Z: iz1..oz1) — does NOT overlap pond (Z: 1.0..8.6)? WAIT: Z = 7.52..8.6 overlaps pond!
    # So keep upper slab top at Y = -0.58 inside pond X:[8.7..15.5], Z:[0.9..8.7] by building top slab around pond,
    # OR keep the main solid plinth top at Y = -0.58 under the pond!
    # Let's check: Koi Pond basin goes down to Y = -0.55! So putting the solid lower plinth body
    # up to Y = -0.58 everywhere, and putting a clean perimeter wall shell around the estate edges
    # (Y = -0.58 -> -0.025) + interior deck around the pond means ZERO plinth face cuts through the pond!
    # Let's clear the lower body above -0.58 cleanly — actually, let's rebuild `bm` with pond cutout above -0.58!
    bm.free()
    bm = bmesh.new()

    # 1a. Continuous lower pedestal foot (-0.95 -> -0.78) & lower body (-0.78 -> -0.58)
    _add_hollow_frame_t(
        bm, ox0 + 0.15, ox1 - 0.15, oz0 + 0.15, oz1 - 0.15,
        ix0, ix1, iz0, iz1, PLINTH_BOT_Y, -0.78, mat_idx=0, bevel=0.025, bevel_segs=1,
    )
    _add_hollow_frame_t(
        bm, ox0, ox1, oz0, oz1,
        ix0, ix1, iz0, iz1, -0.78, -0.57, mat_idx=0, bevel=0.035, bevel_segs=1,
    )

    # 1b. Perimeter architectural plinth fascia walls (-0.57 -> -0.20, reveal -0.20 -> -0.16, upper -0.16 -> -0.025)
    # Outer skirt thickness 1.2m around all 4 outer edges (clears Koi Pond X <= 15.4, Z <= 8.6 by > 1.4m!)
    skirt = 1.20
    _add_hollow_frame_t(
        bm, ox0, ox1, oz0, oz1, ox0 + skirt, ox1 - skirt, oz0 + skirt, oz1 - skirt,
        -0.57, -0.20, mat_idx=0, bevel=0.045, bevel_segs=2,
    )
    _add_hollow_frame_t(
        bm, ox0 + 0.04, ox1 - 0.04, oz0 + 0.04, oz1 - 0.04,
        ox0 + skirt, ox1 - skirt, oz0 + skirt, oz1 - skirt,
        -0.20, -0.16, mat_idx=1, bevel=0.006, bevel_segs=1,
    )
    _add_hollow_frame_t(
        bm, ox0, ox1, oz0, oz1, ox0 + skirt, ox1 - skirt, oz0 + skirt, oz1 - skirt,
        -0.16, -0.022, mat_idx=0, bevel=0.035, bevel_segs=2,
    )
    # Inner cutout architectural skirt (-0.57 -> -0.022) tightly hugging [-8.02..+8.02, -7.52..+7.52] on outside
    inner_w = 0.42
    _add_hollow_frame_t(
        bm, ix0 - inner_w, ix1 + inner_w, iz0 - inner_w, iz1 + inner_w,
        ix0, ix1, iz0, iz1, -0.57, -0.022, mat_idx=0, bevel=0.015, bevel_segs=1,
    )

    # 1c. Outer dark basalt coping rim framing the 36m x 34m estate edge (0.24m wide, Y: -0.022 -> +0.028)
    rim_w = 0.24
    _add_hollow_frame_t(
        bm, ox0, ox1, oz0, oz1, ox0 + rim_w, ox1 - rim_w, oz0 + rim_w, oz1 - rim_w,
        -0.022, 0.028, mat_idx=0, bevel=0.014, bevel_segs=1,
    )

    # 1d. Flush beveled dark-basalt inner courtyard border ring hugging the cabin's 16m x 15m edge
    # Strictly outside [-8.02..+8.02, -7.52..+7.52], top at Y = 0.022 (below cabin's 0.028 curb -> crisp reveal!)
    curb_w = 0.24
    _add_hollow_frame_t(
        bm, ix0 - curb_w, ix1 + curb_w, iz0 - curb_w, iz1 + curb_w,
        ix0, ix1, iz0, iz1, -0.025, 0.022, mat_idx=0, bevel=0.012, bevel_segs=1,
    )

    # 1e. 5 Generous Chiseled Stone-Bridge Thresholds connecting cabin yard outward (strictly >= 8.025 / 7.525!)
    thresholds = [
        # (x0, x1, z0, z1)
        (-5.20, -3.20, 7.525, 8.48),    # South -> Torii Plaza (X=-4.2, Z=+7.5)
        (2.45, 4.35, 7.525, 8.48),      # South-East -> Vending Machine (X=+3.4, Z=+7.5)
        (8.025, 8.62, 3.85, 5.75),      # East -> Taiko-bashi Bridge (X=+8.0, Z=+4.8)
        (-8.92, -8.025, -0.40, 1.40),   # West-Mid -> Bamboo Grove (X=-8.0, Z=+0.5)
        (-8.92, -8.025, -6.35, -4.65),  # West-NW -> Onsen/Bamboo (X=-8.0, Z=-5.5)
    ]
    for tx0, tx1, tz0, tz1 in thresholds:
        # Split each threshold into 2 wide dressed basalt slabs with crisp shadow joint
        if (tx1 - tx0) > (tz1 - tz0):
            mx = 0.5 * (tx0 + tx1)
            _add_box_t(bm, (tx0, -0.02, tz0), (mx - 0.018, 0.030, tz1), mat_idx=2, bevel=0.010, bevel_segs=1)
            _add_box_t(bm, (mx + 0.018, -0.02, tz0), (tx1, 0.030, tz1), mat_idx=2, bevel=0.010, bevel_segs=1)
        else:
            mz = 0.5 * (tz0 + tz1)
            _add_box_t(bm, (tx0, -0.02, tz0), (tx1, 0.030, mz - 0.018), mat_idx=2, bevel=0.010, bevel_segs=1)
            _add_box_t(bm, (tx0, -0.02, mz + 0.018), (tx1, 0.030, tz1), mat_idx=2, bevel=0.010, bevel_segs=1)

    obj = _create_mesh_object(
        name="Japan_Estate_Plinth",
        bm=bm,
        parent_empty=groups["Japan_Static"],
        materials=[mats["basalt_dark"], mats["anodized_trim"], mats["stone_mossy"]],
        smooth=False,
        add_uv=True,
        uv_scale=0.70,
    )
    return obj


# ---------------------------------------------------------------------------
# 2. Mossy Sanctuary Ground Plane (Strict Central Cutout & Pond/Onsen Cutouts)
# ---------------------------------------------------------------------------

def _is_inside_pond_basin_xz(x: float, z: float) -> bool:
    """Organic rounded pond footprint inside X:[8.8, 15.4], Z:[1.0, 8.6]."""
    cx, cz = 12.1, 4.8
    rx, rz = 3.20, 3.70
    nx = (x - cx) / rx
    nz = (z - cz) / rz
    ang = math.atan2(nz, nx)
    wobble = 1.0 + 0.07 * math.sin(ang * 3.0 + 0.4) + 0.05 * math.cos(ang * 2.0 - 0.7)
    return (nx * nx + nz * nz) < (wobble * wobble * 0.96)


def _build_mossy_ground(
    groups: Dict[str, bpy.types.Object],
    mats: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build clean quad mossy sanctuary ground outside cabin cutout, skipping pond & terrace core."""
    # Exact grid breakpoints aligning cleanly with cutout edges [-8.02, +8.02] & [-7.52, +7.52]
    xs = [
        -17.80, -16.6, -15.4, -14.2, -13.0, -11.8, -10.6, -9.4, -8.25, -8.02,
        -6.6, -5.0, -3.4, -1.7, 0.0, 1.7, 3.4, 5.0, 6.6,
        8.02, 8.25, 9.2, 10.2, 11.2, 12.2, 13.2, 14.2, 15.4, 16.6, 17.80,
    ]
    zs = [
        -16.80, -15.6, -14.4, -13.2, -12.0, -10.8, -9.6, -8.4, -7.75, -7.52,
        -6.0, -4.5, -3.0, -1.5, 0.0, 1.5, 3.0, 4.5, 6.0,
        7.52, 7.75, 8.9, 10.1, 11.3, 12.5, 13.7, 14.9, 16.0, 16.80,
    ]

    bm = bmesh.new()
    nx_n, nz_n = len(xs), len(zs)
    grid_verts: Dict[Tuple[int, int], bmesh.types.BMVert] = {}
    vert_cols: List[Tuple[float, float, float]] = []

    def cell_active(ix: int, iz: int) -> bool:
        x0, x1 = xs[ix], xs[ix + 1]
        z0, z1 = zs[iz], zs[iz + 1]
        mx, mz = 0.5 * (x0 + x1), 0.5 * (z0 + z1)
        # STRICT central cutout [-8.02..+8.02, -7.52..+7.52]
        if mx > CUTOUT_X_MIN + 1e-4 and mx < CUTOUT_X_MAX - 1e-4 and mz > CUTOUT_Z_MIN + 1e-4 and mz < CUTOUT_Z_MAX - 1e-4:
            return False
        # Skip interior of Koi Pond water basin (pond basin mesh forms the sunken bed)
        if _is_inside_pond_basin_xz(mx, mz) and x0 >= 8.6 and x1 <= 15.5 and z0 >= 0.8 and z1 <= 8.8:
            return False
        return True

    def ground_y_and_color(x: float, z: float) -> Tuple[float, Tuple[float, float, float]]:
        # Keep completely flat around cutout, landmarks, zen garden, pond rim, terrace, paths
        near_cutout = (
            abs(x) < 8.8 and abs(z) < 8.3
        )
        near_landmark = (
            (abs(x + 4.2) < 3.4 and abs(z - 12.2) < 2.6)      # Torii Plaza
            or (abs(x - 3.4) < 2.2 and abs(z - 10.6) < 2.2)   # Vending Machine
            or (abs(x + 11.8) < 2.4 and abs(z - 10.2) < 2.4)  # Jizo Shrine
            or (8.4 <= x <= 16.0 and -5.6 <= z <= 9.0)        # Zen Garden & Koi Pond
            or (6.4 <= x <= 16.8 and -16.2 <= z <= -6.4)      # Inari Terrace & Stairs
            or (-15.8 <= x <= -9.4 and -13.6 <= z <= -8.0)    # Onsen Pool
        )
        # Subtle organic moss micro-swell (<= 1.4cm) on outer garden beds only
        n1 = _organic_noise_3d(x * 0.22, z * 0.22, 0.4, seed=11.3)
        n2 = _organic_noise_3d(x * 0.55, z * 0.55, 1.1, seed=27.9)
        if near_cutout or near_landmark or abs(x) > 17.2 or abs(z) > 16.2:
            y = 0.0
        else:
            y = 0.012 * (0.5 + 0.5 * n1) + 0.005 * n2
            y = max(-0.004, min(0.016, y))

        # Lush Kyoto moss palette variation (deep temple shadow jade -> warm sunlit emerald moss)
        edge_ao = 1.0 - 0.16 * _smoothstep(15.2, 17.8, max(abs(x), abs(z) + 1.0))
        bamboo_shade = 0.86 if (-16.6 <= x <= -8.4 and -6.6 <= z <= 5.6) else 1.0
        moss_tone = 0.80 + 0.24 * (0.5 + 0.5 * n1) + 0.10 * n2
        r = max(0.35, min(1.0, moss_tone * 0.88 * edge_ao * bamboo_shade))
        g = max(0.42, min(1.0, moss_tone * 1.04 * edge_ao * bamboo_shade))
        b = max(0.35, min(1.0, moss_tone * 0.78 * edge_ao * bamboo_shade))
        return y, (r, g, b)

    def get_vert(ix: int, iz: int) -> bmesh.types.BMVert:
        key = (ix, iz)
        v = grid_verts.get(key)
        if v is None:
            x, z = xs[ix], zs[iz]
            y, col = ground_y_and_color(x, z)
            v = bm.verts.new(t2b(x, y, z))
            grid_verts[key] = v
            vert_cols.append(col)
        return v

    for iz in range(nz_n - 1):
        for ix in range(nx_n - 1):
            if not cell_active(ix, iz):
                continue
            v00 = get_vert(ix, iz)
            v10 = get_vert(ix + 1, iz)
            v11 = get_vert(ix + 1, iz + 1)
            v01 = get_vert(ix, iz + 1)
            # In Blender (x, -z, y): +iz means -y_bl, so CCW upward (+Z_bl) is (v00, v01, v11, v10)
            bm.faces.new((v00, v01, v11, v10)).material_index = 0

    # Guarantee 100% upward (+Z_bl = +Y_three) face normals on open ground sheet (recalc_face_normals flips open holes!)
    bm.normal_update()
    for f in bm.faces:
        if f.normal.z < 0.0:
            f.normal_flip()

    obj = _create_mesh_object(
        name="Japan_Moss_Ground",
        bm=bm,
        parent_empty=groups["Japan_Static"],
        materials=[mats["moss_ground"]],
        smooth=True,
        add_uv=True,
        uv_scale=0.28,
        recalc_normals=False,
    )
    return obj


# ---------------------------------------------------------------------------
# 3. Continuous `tobi-ishi` Hand-Cleft Basalt Stepping Stone Loop
# ---------------------------------------------------------------------------

def _add_tobi_ishi_stone(
    bm: bmesh.types.BMesh,
    cx: float,
    base_y: float,
    cz: float,
    rx: float,
    rz: float,
    yaw: float,
    seed: int,
    mat_idx: int = 0,
) -> None:
    """Sculpt an authentic 10-sided beveled hand-cleft dark basalt `tobi-ishi` stepping stone."""
    n_pts = 10
    thick = 0.044
    top_y = base_y + 0.026
    bot_y = top_y - thick
    bev_h = 0.009
    bev_in = min(0.022, min(rx, rz) * 0.09)
    cy_a, sy_a = math.cos(yaw), math.sin(yaw)

    perim: List[Tuple[float, float]] = []
    for k in range(n_pts):
        ang = math.tau * k / n_pts
        hk = seed * 37 + k * 13
        rad_j = 0.88 + 0.22 * _hash_float(hk + 1)
        lx = math.cos(ang) * rx * rad_j
        lz = math.sin(ang) * rz * rad_j
        px = cx + lx * cy_a - lz * sy_a
        pz = cz + lx * sy_a + lz * cy_a
        perim.append((px, pz))

    r_bot, r_mid, r_top = [], [], []
    for k, (px, pz) in enumerate(perim):
        dx, dz = px - cx, pz - cz
        dl = max(1e-4, math.hypot(dx, dz))
        inx = px - (dx / dl) * bev_in
        inz = pz - (dz / dl) * bev_in
        cleave = 0.002 * _organic_noise_3d(px * 4.0, pz * 4.0, 0.5, seed=float(seed))
        r_bot.append(bm.verts.new(t2b(px, bot_y, pz)))
        r_mid.append(bm.verts.new(t2b(px, top_y - bev_h + cleave * 0.5, pz)))
        r_top.append(bm.verts.new(t2b(inx, top_y + cleave, inz)))
    v_ctr = bm.verts.new(t2b(cx, top_y + 0.002, cz))

    for k in range(n_pts):
        kn = (k + 1) % n_pts
        bm.faces.new((r_bot[k], r_bot[kn], r_mid[kn], r_mid[k])).material_index = mat_idx
        bm.faces.new((r_mid[k], r_mid[kn], r_top[kn], r_top[k])).material_index = mat_idx
        bm.faces.new((r_top[k], r_top[kn], v_ctr)).material_index = mat_idx


def _sample_polyline_stones(
    waypoints: Sequence[Tuple[float, float, float]],
    spacing: float,
    skip_first: bool = False,
) -> List[Tuple[float, float, float, float]]:
    """Sample evenly spaced `(x, y, z, yaw)` positions along a 3D waypoint polyline."""
    out: List[Tuple[float, float, float, float]] = []
    if len(waypoints) < 2:
        return out
    carry = spacing * 0.5 if skip_first else 0.0
    for i in range(len(waypoints) - 1):
        p0 = waypoints[i]
        p1 = waypoints[i + 1]
        dx = p1[0] - p0[0]
        dy = p1[1] - p0[1]
        dz = p1[2] - p0[2]
        seg_len = math.hypot(dx, dz)
        if seg_len < 1e-4:
            continue
        yaw = math.atan2(dz, dx)
        d = carry
        while d <= seg_len + 1e-4:
            t = max(0.0, min(1.0, d / seg_len))
            out.append((p0[0] + dx * t, p0[1] + dy * t, p0[2] + dz * t, yaw))
            d += spacing
        carry = d - seg_len
    return out


def _build_stepping_stone_loop(
    groups: Dict[str, bpy.types.Object],
    mats: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build the continuous circular loop of ~72 dark basalt `tobi-ishi` stepping stones."""
    bm = bmesh.new()

    paths: List[Tuple[Sequence[Tuple[float, float, float]], float, bool]] = [
        # 1. Cabin South Threshold -> Torii Plaza -> South Spawn (Crane #0)
        ([(-4.2, 0.0, 9.0), (-4.2, 0.0, 12.2), (-4.2, 0.0, 14.8)], 0.92, False),
        # 2. Torii Plaza -> Vending Machine (curving past lantern [-1.2, 9.4])
        ([(-3.2, 0.0, 11.9), (-1.4, 0.0, 10.8), (0.8, 0.0, 10.4), (2.4, 0.0, 10.6)], 0.96, False),
        # 3. Cabin SE Threshold -> Vending Machine
        ([(3.4, 0.0, 8.95), (3.4, 0.0, 9.85)], 0.85, False),
        # 4. Vending Machine -> Koi Bridge West Approach
        ([(4.5, 0.0, 10.4), (6.4, 0.0, 9.8), (7.9, 0.0, 8.4), (8.38, 0.0, 6.4), (8.38, 0.0, 5.4)], 0.98, False),
        # 5. Koi Pond West Shore -> Zen Garden -> Inari Shrine Grand Stairs
        ([(8.38, 0.0, 3.8), (8.38, 0.0, 1.4), (8.55, 0.0, -0.6), (8.55, 0.0, -2.6),
          (8.60, 0.0, -4.6), (9.8, 0.0, -5.8), (12.2, 0.0, -6.1)], 0.98, False),
        # 6. Zen Garden Short Spur to Shishi-Odoshi ([12.0, -2.4])
        ([(9.4, 0.02, -2.4), (10.35, 0.02, -2.4), (11.15, 0.02, -2.4)], 0.85, False),
        # 7. Inari Terrace Top Courtyard (Grand Stairs -> Inari Shrine -> Ema Board -> West Steps)
        ([(12.2, 0.60, -8.9), (12.2, 0.60, -10.5)], 0.82, False),
        ([(11.2, 0.60, -9.8), (9.8, 0.60, -10.4), (8.2, 0.60, -11.9), (7.2, 0.60, -12.3)], 0.96, False),
        # 8. West Terrace Steps -> North Scenic Rim -> Onsen Approach
        ([(5.2, 0.0, -12.8), (3.4, 0.0, -13.8), (0.6, 0.0, -13.8), (-2.6, 0.0, -13.8),
          (-6.0, 0.0, -13.8), (-8.6, 0.0, -13.0), (-9.6, 0.0, -11.2)], 1.05, False),
        # 9. Onsen SE Entry -> Bamboo Grove Central Corridor -> Jizo Shrine -> Torii Plaza
        ([(-9.8, 0.0, -8.4), (-10.8, 0.0, -7.0), (-11.6, 0.0, -5.2), (-11.6, 0.0, -1.8),
          (-11.6, 0.0, 2.0), (-11.6, 0.0, 5.4), (-11.0, 0.0, 7.8), (-9.8, 0.0, 9.8),
          (-8.2, 0.0, 11.4), (-5.8, 0.0, 12.1)], 1.02, False),
        # 10. West-Mid & West-NW Cabin Threshold Spurs into Bamboo Grove
        ([(-9.45, 0.0, 0.5), (-10.55, 0.0, 0.5)], 0.90, False),
        ([(-9.50, 0.0, -5.5), (-10.55, 0.0, -5.5)], 0.90, False),
    ]

    seed = 101
    placed: List[Tuple[float, float]] = []
    for pts, sp, sk in paths:
        for px, py, pz, yaw in _sample_polyline_stones(pts, sp, skip_first=sk):
            # Strict clearance from central cabin cutout
            if abs(px) < CUTOUT_X_MAX + 0.30 and abs(pz) < CUTOUT_Z_MAX + 0.30:
                continue
            # Avoid duplicates where paths join
            if any(math.hypot(px - qx, pz - qz) < 0.62 for qx, qz in placed):
                continue
            placed.append((px, pz))
            # Organic staggered stepping stone offset & size
            seed += 1
            j_lat = (_hash_float(seed * 19 + 1) - 0.5) * 0.14
            px_j = px - math.sin(yaw) * j_lat
            pz_j = pz + math.cos(yaw) * j_lat
            if abs(px_j) < CUTOUT_X_MAX + 0.30 and abs(pz_j) < CUTOUT_Z_MAX + 0.30:
                px_j, pz_j = px, pz
            rx = 0.28 + 0.08 * _hash_float(seed * 19 + 2)
            rz = 0.24 + 0.07 * _hash_float(seed * 19 + 3)
            yaw_j = yaw + (_hash_float(seed * 19 + 4) - 0.5) * 0.45
            _add_tobi_ishi_stone(bm, px_j, py, pz_j, rx, rz, yaw_j, seed=seed, mat_idx=0)

    return _create_mesh_object(
        name="Japan_Stepping_Stones",
        bm=bm,
        parent_empty=groups["Japan_Static"],
        materials=[mats["stone_mossy"]],
        smooth=True,
        add_uv=True,
        uv_scale=0.70,
    )


# ---------------------------------------------------------------------------
# 4. Sculpted Stratified Mossy Volcanic Perimeter Boulders (~22 Boulders)
# ---------------------------------------------------------------------------

def _append_sculpted_boulder_to_bm(
    bm: bmesh.types.BMesh,
    vert_cols: List[Tuple[float, float, float]],
    center_t: Tuple[float, float, float],
    rx: float,
    ry_h: float,
    rz: float,
    yaw: float,
    seed: int,
    rock_mat_idx: int = 0,
    moss_mat_idx: int = 1,
    add_moss: bool = True,
    subdivisions: int = 2,
) -> None:
    """Append a stratified cleaved volcanic granite/basalt boulder + conformal upper moss cap."""
    # Generate 4 tilted geological cleavage planes
    planes: List[Tuple[Vector, float]] = []
    for k in range(4):
        hk = seed * 53 + k * 19
        az = (k / 4.0) * math.tau + (_hash_float(hk + 1) - 0.5) * 0.65 + seed * 0.29
        el = 0.25 + 0.62 * _hash_float(hk + 2)
        n = Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el))).normalized()
        d = 0.64 + 0.18 * _hash_float(hk + 3)
        planes.append((n, d))

    tilt_x = (_hash_float(seed * 29 + 3) - 0.5) * 0.36
    tilt_y = (_hash_float(seed * 29 + 7) - 0.5) * 0.36
    rot_m = Matrix.Rotation(yaw, 3, "Z")
    origin_bl = t2b_vec(*center_t)

    existing_faces = set(bm.faces)
    ret = bmesh.ops.create_icosphere(bm, subdivisions=subdivisions, radius=1.0)
    r_verts: List[bmesh.types.BMVert] = list(ret["verts"])
    local_pos: Dict[bmesh.types.BMVert, Vector] = {}
    max_z = 0.0

    for v in r_verts:
        u = v.co.normalized()
        ux, uy, uz = u.x, u.y, u.z
        cleave = 1.06
        for n, d in planes:
            proj = ux * n.x + uy * n.y + uz * n.z
            if proj > d * 0.76:
                ex = proj - d
                if ex > 0.0:
                    blend = _smoothstep(0.0, 0.22, ex)
                    cleave = min(cleave, 1.06 * (1.0 - blend) + (d / max(proj, 1e-4)) * blend)
        z_t = uz + ux * tilt_x + uy * tilt_y
        phase = z_t * 5.8 + seed * 1.1
        strata = 0.08 * math.sin(phase) - 0.05 * (max(0.0, math.cos(phase)) ** 4)
        noise = 0.12 * _organic_noise_3d(ux * 2.1, uy * 2.1, uz * 1.9, seed=float(seed) * 0.37)
        rf = max(0.58, min(1.24, cleave + strata + noise))

        flare = 1.0 + 0.12 * _smoothstep(-0.10, -0.52, uz)
        px = ux * rx * rf * flare
        py = uy * rz * rf * flare
        if uz <= -0.44:
            pz = -0.04
        else:
            zf = (uz + 0.44) / 1.44
            pz = max(-0.04, (zf ** 0.88) * ry_h * (0.92 + 0.12 * rf) - 0.03)
        lp = Vector((px, py, pz))
        local_pos[v] = lp
        if pz > max_z:
            max_z = pz
        v.co = origin_bl + (rot_m @ lp)

        ao_base = 0.56 + 0.44 * _smoothstep(0.0, 0.40 * ry_h, max(0.0, pz))
        ao_crv = 0.72 + 0.28 * _smoothstep(-0.08, 0.08, (rf - 0.95) + strata)
        ao = max(0.46, min(1.02, ao_base * ao_crv))
        vert_cols.append((ao * 0.96, ao * 0.99, min(1.0, ao * 1.03)))

    rock_faces = [f for f in bm.faces if f not in existing_faces]
    for f in rock_faces:
        f.material_index = rock_mat_idx

    # Optional velvety mossy cap draped over upper boulder faces with sealed perimeter skirt (zero jagged edge gaps!)
    if add_moss and max_z > 0.14:
        bmesh.ops.recalc_face_normals(bm, faces=rock_faces)
        bm.normal_update()
        moss_set = {
            f for f in rock_faces
            if f.normal.z > 0.44 and (f.calc_center_median().z - origin_bl.z) > max_z * 0.46
        }
        # Morphological fill to eliminate isolated jagged triangles
        to_add = set()
        for f in rock_faces:
            if f in moss_set:
                continue
            adj_in = sum(1 for e in f.edges for lf in e.link_faces if lf is not f and lf in moss_set)
            if adj_in >= 2 and f.normal.z > 0.25 and (f.calc_center_median().z - origin_bl.z) > max_z * 0.35:
                to_add.add(f)
        moss_set.update(to_add)
        moss_src = list(moss_set)

        if moss_src:
            src_verts = {v for f in moss_src for v in f.verts}
            boundary_verts = set()
            for v in src_verts:
                for e in v.link_edges:
                    if sum(1 for lf in e.link_faces if lf in moss_set) == 1:
                        boundary_verts.add(v)
                        break

            v_top: Dict[bmesh.types.BMVert, bmesh.types.BMVert] = {}
            v_skt: Dict[bmesh.types.BMVert, bmesh.types.BMVert] = {}
            for v in src_verts:
                vn = v.normal.normalized() if v.normal.length > 1e-5 else Vector((0.0, 0.0, 1.0))
                up_dir = (vn * 0.62 + Vector((0.0, 0.0, 0.38))).normalized()
                if v in boundary_verts:
                    v_top[v] = bm.verts.new(v.co + up_dir * 0.009)
                    v_skt[v] = bm.verts.new(v.co - vn * 0.012)
                    vert_cols.append((0.82, 0.94, 0.74))
                    vert_cols.append((0.68, 0.80, 0.62))
                else:
                    v_top[v] = bm.verts.new(v.co + up_dir * (0.018 + 0.010 * max(0.0, vn.z)))
                    vert_cols.append((0.90, 1.00, 0.82))

            for f in moss_src:
                try:
                    bm.faces.new([v_top[v] for v in f.verts]).material_index = moss_mat_idx
                except ValueError:
                    pass
            # Seal perimeter boundary cleanly down into granite surface
            for f in moss_src:
                fv = list(f.verts)
                nfv = len(fv)
                for i in range(nfv):
                    va, vb = fv[i], fv[(i + 1) % nfv]
                    if va in boundary_verts and vb in boundary_verts:
                        edge = bm.edges.get((va, vb))
                        if edge is not None and sum(1 for lf in edge.link_faces if lf in moss_set) == 1:
                            try:
                                bm.faces.new((v_top[vb], v_top[va], v_skt[va], v_skt[vb])).material_index = moss_mat_idx
                            except ValueError:
                                pass


def _build_perimeter_boulders(
    groups: Dict[str, bpy.types.Object],
    mats: Dict[str, bpy.types.Material],
) -> Tuple[bpy.types.Object, List[Tuple[float, float, float, float]]]:
    """Build 22 sculpted mossy granite perimeter boulders framing the 36m x 34m estate."""
    # (x, y, z, rx, ry_h, rz, yaw, add_moss) — strictly clear of paths, landmarks & cabin cutout!
    specs: List[Tuple[float, float, float, float, float, float, float, bool]] = [
        # South-West Torii & Jizo framing
        (-16.5, 0.0, 11.4, 0.85, 0.72, 0.72, 0.4, True),
        (-15.8, 0.0, 15.6, 0.92, 0.80, 0.78, 1.1, True),
        (-8.6, 0.0, 15.4, 0.82, 0.65, 0.68, 2.2, True),
        (-0.4, 0.0, 15.6, 0.88, 0.70, 0.74, 0.7, True),
        # South-East Vending & Corner framing
        (7.4, 0.0, 15.4, 0.95, 0.78, 0.76, 1.8, True),
        (13.2, 0.0, 15.4, 0.86, 0.72, 0.80, 0.3, True),
        (16.6, 0.0, 10.6, 0.78, 0.68, 0.84, 2.5, True),
        # East Pond & Zen Perimeter framing
        (16.7, 0.0, 2.2, 0.72, 0.64, 0.82, 1.4, True),
        (16.8, 0.0, -3.2, 0.75, 0.62, 0.78, 0.9, True),
        (16.7, 0.0, -7.2, 0.72, 0.58, 0.72, 2.1, True),
        # North-East Inari Terrace & North Rim framing
        (15.6, 0.60, -14.8, 0.68, 0.58, 0.66, 0.5, True),
        (8.0, 0.60, -14.9, 0.74, 0.62, 0.70, 1.9, True),
        (5.4, 0.0, -15.8, 0.88, 0.76, 0.76, 2.7, True),
        (1.6, 0.0, -15.8, 0.94, 0.82, 0.78, 0.6, True),
        (-5.2, 0.0, -15.8, 0.90, 0.74, 0.76, 1.5, True),
        (-9.6, 0.0, -15.6, 0.84, 0.70, 0.74, 2.4, True),
        # North-West Onsen & Bamboo Grove Perimeter framing
        (-16.6, 0.0, -12.6, 0.82, 0.74, 0.86, 0.8, True),
        (-16.8, 0.0, -7.2, 0.76, 0.66, 0.82, 1.7, True),
        (-16.7, 0.0, -2.0, 0.78, 0.68, 0.80, 2.9, True),
        (-16.7, 0.0, 3.6, 0.82, 0.72, 0.84, 0.2, True),
        (-16.5, 0.0, 7.8, 0.76, 0.62, 0.74, 1.3, True),
        # Gentle courtyard accent boulder near South-East garden edge
        (0.6, 0.0, 12.6, 0.52, 0.40, 0.46, 2.0, True),
    ]

    bm = bmesh.new()
    vert_cols: List[Tuple[float, float, float]] = []
    blocker_records: List[Tuple[float, float, float, float]] = []

    for idx, (x, y, z, rx, ry_h, rz, yaw, moss) in enumerate(specs):
        _append_sculpted_boulder_to_bm(
            bm, vert_cols, (x, y, z), rx, ry_h, rz, yaw, seed=401 + idx * 17,
            rock_mat_idx=0, moss_mat_idx=1, add_moss=moss, subdivisions=2,
        )
        blocker_records.append((x, y, z, max(rx, rz) * 0.92))

    obj = _create_mesh_object(
        name="Japan_Perimeter_Boulders",
        bm=bm,
        parent_empty=groups["Japan_Static"],
        materials=[mats["stone_mossy"], mats["moss_ground"]],
        smooth=True,
        add_uv=True,
        uv_scale=0.70,
    )
    return obj, blocker_records


# ---------------------------------------------------------------------------
# 5. 7 Warm Yukimi / Path Stone Lanterns + Emissive Cores
# ---------------------------------------------------------------------------

def _add_yukimi_lantern_to_bm(
    bm: bmesh.types.BMesh,
    vert_cols: List[Tuple[float, float, float]],
    base_t: Tuple[float, float, float],
    mat_idx: int = 0,
    yaw: float = 0.0,
) -> None:
    """Sculpt an authentic Yukimi-doro snow-viewing stone lantern with fire-box centered at base_y + 1.05m."""
    bx, by, bz = base_t
    v_start = len(bm.verts)

    # 3 gracefully arched stone legs supporting the hexagonal platform (Y: 0.0 -> 0.74)
    for leg_i in range(3):
        ang = yaw + leg_i * (math.tau / 3.0)
        ca, sa = math.cos(ang), math.sin(ang)
        # Tapered leg from outer foot (r=0.30, y=0.0) curving inward to platform collar (r=0.14, y=0.74)
        leg_pts = [
            (bx + ca * 0.28, by - 0.02, bz + sa * 0.28, 0.068),
            (bx + ca * 0.24, by + 0.36, bz + sa * 0.24, 0.056),
            (bx + ca * 0.14, by + 0.74, bz + sa * 0.14, 0.058),
        ]
        rings = []
        for lx, ly, lz, lr in leg_pts:
            ring = []
            for s in range(5):
                a = ang + math.tau * s / 5.0
                ring.append(bm.verts.new(t2b(lx + math.cos(a) * lr, ly, lz + math.sin(a) * lr)))
            rings.append(ring)
        for ri in range(len(rings) - 1):
            for s in range(5):
                sn = (s + 1) % 5
                bm.faces.new((rings[ri][s], rings[ri][sn], rings[ri + 1][sn], rings[ri + 1][s])).material_index = mat_idx
        bm.faces.new(tuple(reversed(rings[0]))).material_index = mat_idx
        bm.faces.new(tuple(rings[-1])).material_index = mat_idx

    # Hexagonal lower pedestal platform (`Chudai`, Y: 0.72 -> 0.88)
    _add_lathe_profile_t(
        bm,
        (bx, by, bz),
        [(0.22, 0.72), (0.31, 0.77), (0.31, 0.85), (0.25, 0.88)],
        sides=6,
        mat_idx=mat_idx,
        yaw=yaw,
    )

    # 6 slender corner mullions around the open fire-box (`Hibukuro`, Y: 0.88 -> 1.22, center = 1.05m!)
    for p_i in range(6):
        ang = yaw + p_i * (math.tau / 6.0)
        px = bx + math.cos(ang) * 0.175
        pz = bz + math.sin(ang) * 0.175
        _add_lathe_profile_t(
            bm,
            (px, by, pz),
            [(0.028, 0.87), (0.026, 1.23)],
            sides=4,
            mat_idx=mat_idx,
            yaw=ang,
        )

    # Broad flared hexagonal pagoda snow-viewing umbrella (`Kasa`, Y: 1.21 -> 1.48) + lotus jewel (`Hoju`, -> 1.62)
    _add_lathe_profile_t(
        bm,
        (bx, by, bz),
        [
            (0.24, 1.21),
            (0.46, 1.25),
            (0.44, 1.29),
            (0.26, 1.38),
            (0.11, 1.46),
            (0.06, 1.50),
            (0.09, 1.55),
            (0.015, 1.63),
        ],
        sides=6,
        mat_idx=mat_idx,
        yaw=yaw,
    )

    # Paint gentle bottom-to-top granite AO & lichen tint
    for _ in range(len(bm.verts) - v_start):
        vert_cols.append((0.86, 0.88, 0.84))


def _build_path_lanterns(
    groups: Dict[str, bpy.types.Object],
    mats: Dict[str, bpy.types.Material],
) -> Tuple[bpy.types.Object, List[bpy.types.Object]]:
    """Build 7 sculpted Yukimi stone lanterns + 7 named glowing cores (`Emissive_JP_Lantern_Path_0..6`)."""
    bm = bmesh.new()
    vert_cols: List[Tuple[float, float, float]] = []
    emissive_objs: List[bpy.types.Object] = []

    for idx, (lx, ly, lz) in enumerate(PATH_LANTERN_POSITIONS):
        yaw = 0.25 + idx * 0.52
        _add_yukimi_lantern_to_bm(bm, vert_cols, (lx, ly, lz), mat_idx=0, yaw=yaw)

        # Glowing warm paper/flame fire-box core at EXACT `y + 1.05m` matching japanWorld.ts halos!
        bm_e = bmesh.new()
        _add_lathe_profile_t(
            bm_e,
            (0.0, 0.0, 0.0),
            [(0.095, -0.13), (0.115, 0.0), (0.095, 0.13)],
            sides=6,
            mat_idx=0,
            yaw=yaw,
        )
        e_obj = _create_mesh_object(
            name=f"Emissive_JP_Lantern_Path_{idx}",
            bm=bm_e,
            parent_empty=groups["Japan_Emissive"],
            materials=[mats["emissive_lantern"]],
            location=t2b(lx, ly + 1.05, lz),
            smooth=True,
            add_uv=False,
        )
        emissive_objs.append(e_obj)

    lanterns_obj = _create_mesh_object(
        name="Japan_Path_Lanterns",
        bm=bm,
        parent_empty=groups["Japan_Static"],
        materials=[mats["stone_mossy"]],
        smooth=False,
        add_uv=True,
        uv_scale=0.70,
    )
    return lanterns_obj, emissive_objs


# ---------------------------------------------------------------------------
# 6. Raised North-East Inari Shrine Hill & Walkable Stone Stairs
# ---------------------------------------------------------------------------

def _build_inari_terrace_and_stairs(
    groups: Dict[str, bpy.types.Object],
    mats: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build stepped volcanic retaining terrace (`Y = 0.60m`) + grand south stairs + west steps."""
    bm = bmesh.new()
    # 0 = basalt_dark, 1 = stone_mossy, 2 = moss_ground
    x0, x1 = TERRACE_X_MIN, TERRACE_X_MAX
    z0, z1 = TERRACE_Z_MIN, TERRACE_Z_MAX
    top_y = TERRACE_TOP_Y

    # 3 stepped dry-laid volcanic retaining courses (subtle inward batter = monumental shrine masonry!)
    # Course 1 (lower footing, Y: -0.04 -> 0.22)
    _add_box_t(bm, (x0 - 0.14, -0.04, z0 - 0.14), (x1 + 0.14, 0.22, z1 + 0.14), mat_idx=0, bevel=0.025, bevel_segs=1)
    # Course 2 (mid stone tier, Y: 0.22 -> 0.44)
    _add_box_t(bm, (x0 - 0.07, 0.22, z0 - 0.07), (x1 + 0.07, 0.44, z1 + 0.07), mat_idx=1, bevel=0.022, bevel_segs=1)
    # Course 3 (upper coping & exact flat top platform at Y = 0.60m!)
    _add_box_t(bm, (x0, 0.44, z0), (x1, top_y, z1), mat_idx=0, bevel=0.018, bevel_segs=1)

    # Flush pale mossy stone sanctuary courtyard inlay atop terrace (inset 0.28m from wall edge, Y = 0.600)
    # Keep Y at 0.6015 (1.5mm proud -> zero Z-fighting while props sit visually flush at Y = 0.60!)
    _add_box_t(
        bm,
        (x0 + 0.30, top_y - 0.01, z0 + 0.30),
        (x1 - 0.30, top_y + 0.002, z1 - 0.30),
        mat_idx=2,
        bevel=0.0,
    )
    # Crisp central paved stone approach slab leading from grand stairs to Prop_Inari_Shrine & Prop_Ema_Board
    _add_box_t(bm, (10.75, top_y - 0.005, -13.6), (13.65, top_y + 0.006, -8.40), mat_idx=1, bevel=0.004, bevel_segs=1)
    _add_box_t(bm, (7.20, top_y - 0.005, -11.9), (10.75, top_y + 0.006, -9.80), mat_idx=1, bevel=0.004, bevel_segs=1)

    # Grand South Stone Staircase: X in [10.8, 13.6], Z: -6.6 -> -8.4 ascending Y = 0.0 -> 0.60 (5 wide granite treads)
    st_x0, st_x1 = 10.8, 13.6
    st_z_bot, st_z_top = -6.6, -8.4
    n_steps = 5
    dz_step = (st_z_top - st_z_bot) / n_steps  # negative
    dy_step = top_y / n_steps
    for i in range(n_steps):
        sz0 = st_z_bot + i * dz_step
        sz1 = st_z_top  # solid masonry under each riser
        sy_top = (i + 1) * dy_step
        sy_bot = max(-0.02, i * dy_step - 0.02)
        _add_box_t(bm, (st_x0, sy_bot, sz1), (st_x1, sy_top, sz0), mat_idx=1, bevel=0.014, bevel_segs=1)

    # Low stepped stone cheek walls flanking the grand staircase (X: 10.42..10.80 & 13.60..13.98)
    for cx0, cx1 in ((st_x0 - 0.36, st_x0), (st_x1, st_x1 + 0.36)):
        _add_box_t(bm, (cx0, -0.02, -7.25), (cx1, 0.32, -6.52), mat_idx=0, bevel=0.018, bevel_segs=1)
        _add_box_t(bm, (cx0, -0.02, -7.85), (cx1, 0.54, -7.25), mat_idx=0, bevel=0.018, bevel_segs=1)
        _add_box_t(bm, (cx0, -0.02, -8.52), (cx1, 0.76, -7.85), mat_idx=0, bevel=0.018, bevel_segs=1)

    # Secondary Scenic West Steps connecting North Rim directly onto Inari/Ema Terrace (X: 5.75..6.80, Z: -13.0..-11.6)
    wx_bot, wx_top = 5.75, 6.80
    wz0, wz1 = -13.0, -11.6
    n_wsteps = 4
    dx_ws = (wx_top - wx_bot) / n_wsteps
    dy_ws = top_y / n_wsteps
    for i in range(n_wsteps):
        sx0 = wx_bot + i * dx_ws
        sy_top = (i + 1) * dy_ws
        _add_box_t(bm, (sx0, max(-0.02, i * dy_ws - 0.02), wz0), (wx_top, sy_top, wz1), mat_idx=1, bevel=0.012, bevel_segs=1)

    obj = _create_mesh_object(
        name="Japan_Inari_Terrace",
        bm=bm,
        parent_empty=groups["Japan_Static"],
        materials=[mats["basalt_dark"], mats["stone_mossy"], mats["moss_ground"]],
        smooth=False,
        add_uv=True,
        uv_scale=0.70,
    )
    return obj


# ---------------------------------------------------------------------------
# 7. Karesansui Zen Raked Gravel Garden + 3 Standing Granite `Iwakura` Stones
# ---------------------------------------------------------------------------

def _build_zen_gravel_garden(
    groups: Dict[str, bpy.types.Object],
    mats: Dict[str, bpy.types.Material],
) -> Tuple[bpy.types.Object, bpy.types.Object]:
    """Build charcoal-timber-edged Karesansui garden with 2x2 UV0-mapped Shirakawa gravel waves + 3 iwakura stones."""
    from build_japan_enrichment import get_or_create_sanctuary_art_material, load_sanctuary_art_uv

    sanctuary_art_mat = get_or_create_sanctuary_art_material()
    art_uv = load_sanctuary_art_uv()
    u0, v0, u1, v1 = art_uv["karesansui_gravel"]

    x0, x1 = ZEN_X_MIN, ZEN_X_MAX
    z0, z1 = ZEN_Z_MIN, ZEN_Z_MAX
    by = ZEN_BASE_Y

    # 3 poised dark mossy standing granite iwakura stones (harmonious Kyoto triad, strictly clear of
    # Prop_Shishi_Odoshi at [12.0, -2.4])
    iwakura_specs = [
        (10.35, -1.15, 0.44, 0.72, 0.36, 0.35),  # Tall father stone (NW corner)
        (14.45, -1.30, 0.38, 0.48, 0.34, 1.40),  # Low reclining mother stone (NE)
        (14.35, -4.15, 0.40, 0.56, 0.34, 2.35),  # Attendant stone (SE)
    ]

    # 7a. Dedicated UV0-mapped Karesansui Shirakawa gravel wave mesh (`Japan_Zen_Gravel_Art`)
    # 38 x 28 grid (= 2,128 tris) split into exact 2x2 mirror-tiled sub-patches (19x14 cells each)
    # strictly within [uMin..uMax, vMin..vMax] of `karesansui_gravel` -> ZERO seams, ZERO atlas bleed, ZERO COLOR_0!
    bm_gravel = bmesh.new()
    uv_layer = bm_gravel.loops.layers.uv.new("UVMap")
    gx_cells, gz_cells = 38, 28
    gx_n, gz_n = gx_cells + 1, gz_cells + 1
    half_gx, half_gz = gx_cells // 2, gz_cells // 2  # 19, 14
    margin = 0.08
    g_verts: List[List[bmesh.types.BMVert]] = []
    for iz in range(gz_n):
        tz = iz / gz_cells
        pz = (z0 + margin) + tz * ((z1 - z0) - 2.0 * margin)
        row: List[bmesh.types.BMVert] = []
        for ix in range(gx_n):
            tx = ix / gx_cells
            px = (x0 + margin) + tx * ((x1 - x0) - 2.0 * margin)

            # Blend concentric stone ripples (close to each iwakura stone) with serene parallel flow waves
            d_min = 999.0
            for sx, sz, srx, _, srz, _ in iwakura_specs:
                d_s = math.hypot(px - sx, pz - sz) - 0.5 * (srx + srz)
                if d_s < d_min:
                    d_min = d_s
            ring_w = 1.0 - _smoothstep(0.65, 1.45, d_min)
            wave_ring = math.sin(max(0.0, d_min) * 26.0)
            wave_flow = math.sin((pz + 0.14 * math.sin(px * 0.95)) * 24.0)
            wave = ring_w * wave_ring + (1.0 - ring_w) * wave_flow

            # Flatten cleanly around Prop_Shishi_Odoshi [12.0, -2.4]
            d_shishi = math.hypot(px - 12.0, pz + 2.4)
            shishi_damp = _smoothstep(0.45, 0.95, d_shishi)
            edge_damp = (
                _smoothstep(0.0, 0.25, min(px - x0, x1 - px))
                * _smoothstep(0.0, 0.25, min(pz - z0, z1 - pz))
            )
            ridge_h = 0.016 * wave * edge_damp * shishi_damp
            row.append(bm_gravel.verts.new(t2b(px, by + ridge_h, pz)))
        g_verts.append(row)

    for iz in range(gz_cells):
        pz_patch = 0 if iz < half_gz else 1
        lz0 = (iz - pz_patch * half_gz) / half_gz
        lz1 = (iz + 1 - pz_patch * half_gz) / half_gz
        sz0, sz1 = (1.0 - lz0, 1.0 - lz1) if pz_patch == 1 else (lz0, lz1)
        va = v0 + (v1 - v0) * sz0
        vb = v0 + (v1 - v0) * sz1
        for ix in range(gx_cells):
            px_patch = 0 if ix < half_gx else 1
            lx0 = (ix - px_patch * half_gx) / half_gx
            lx1 = (ix + 1 - px_patch * half_gx) / half_gx
            sx0, sx1 = (1.0 - lx0, 1.0 - lx1) if px_patch == 1 else (lx0, lx1)
            ua = u0 + (u1 - u0) * sx0
            ub = u0 + (u1 - u0) * sx1

            v00 = g_verts[iz][ix]
            v10 = g_verts[iz][ix + 1]
            v11 = g_verts[iz + 1][ix + 1]
            v01 = g_verts[iz + 1][ix]
            face = bm_gravel.faces.new((v00, v01, v11, v10))
            face.material_index = 0
            for loop, uv_co in zip(face.loops, ((ua, va), (ua, vb), (ub, vb), (ub, va))):
                loop[uv_layer].uv = uv_co

    gravel_obj = _create_mesh_object(
        name="Japan_Zen_Gravel_Art",
        bm=bm_gravel,
        parent_empty=groups["Japan_Static"],
        materials=[sanctuary_art_mat],
        smooth=True,
        add_uv=False,
        recalc_normals=False,
    )
    # Strictly guarantee ZERO COLOR_0 on Mat_JP_Sanctuary_Art mesh
    while len(gravel_obj.data.color_attributes) > 0:
        gravel_obj.data.color_attributes.remove(gravel_obj.data.color_attributes[0])

    # 7b. Charcoal-timber rectangular edging frame + 3 sculpted standing iwakura stones + moss collars
    bm = bmesh.new()
    vert_cols: List[Tuple[float, float, float]] = []
    # 0 = cedar_dark, 1 = stone_mossy, 2 = moss_ground

    ew = 0.09
    ey0, ey1 = -0.015, by + 0.042
    _add_box_t(bm, (x0, ey0, z0), (x1, ey1, z0 + ew), mat_idx=0, bevel=0.008, bevel_segs=1)
    _add_box_t(bm, (x0, ey0, z1 - ew), (x1, ey1, z1), mat_idx=0, bevel=0.008, bevel_segs=1)
    _add_box_t(bm, (x0, ey0, z0 + ew), (x0 + ew, ey1, z1 - ew), mat_idx=0, bevel=0.008, bevel_segs=1)
    _add_box_t(bm, (x1 - ew, ey0, z0 + ew), (x1, ey1, z1 - ew), mat_idx=0, bevel=0.008, bevel_segs=1)
    for _ in range(len(bm.verts)):
        vert_cols.append((1.0, 1.0, 1.0))

    # 7c. 3 sculpted standing mossy granite iwakura stones + velvety moss collar islands
    for idx, (sx, sz, srx, sry, srz, syaw) in enumerate(iwakura_specs):
        v_b_moss = len(bm.verts)
        m_pts = [
            (
                sx + math.cos(math.tau * k / 10.0) * (srx * 1.48),
                sz + math.sin(math.tau * k / 10.0) * (srz * 1.48),
            )
            for k in range(10)
        ]
        _add_extruded_ring_prism_t(bm, m_pts, by - 0.01, by + 0.032, mat_idx=2, top_inset=0.07, bevel_h=0.022)
        for _ in range(len(bm.verts) - v_b_moss):
            vert_cols.append((0.76, 0.94, 0.72))

        _append_sculpted_boulder_to_bm(
            bm, vert_cols, (sx, by, sz), srx, sry, srz, syaw,
            seed=711 + idx * 31, rock_mat_idx=1, moss_mat_idx=2, add_moss=True, subdivisions=2,
        )

    zen_obj = _create_mesh_object(
        name="Japan_Zen_Garden",
        bm=bm,
        parent_empty=groups["Japan_Static"],
        materials=[mats["cedar_dark"], mats["stone_mossy"], mats["moss_ground"]],
        smooth=True,
        add_uv=True,
        uv_scale=0.70,
    )
    return zen_obj, gravel_obj


# ---------------------------------------------------------------------------
# 8. Sunken Koi Pond Basin, Water Plane, Lotus Pads & Blossoms
# ---------------------------------------------------------------------------

def _eval_pond_shore_pt(theta: float, scale: float = 1.0) -> Tuple[float, float]:
    """Evaluate organic rounded shore contour inside X:[8.8, 15.4], Z:[1.0, 8.6]."""
    cx, cz = 12.1, 4.8
    rx, rz = 3.22 * scale, 3.72 * scale
    wobble = 1.0 + 0.065 * math.sin(theta * 3.0 + 0.4) + 0.045 * math.cos(theta * 2.0 - 0.7)
    x = max(POND_X_MIN, min(POND_X_MAX, cx + math.cos(theta) * rx * wobble))
    z = max(POND_Z_MIN, min(POND_Z_MAX, cz + math.sin(theta) * rz * wobble))
    return (x, z)


def _build_koi_pond_and_lotus(
    groups: Dict[str, bpy.types.Object],
    mats: Dict[str, bpy.types.Material],
) -> Tuple[bpy.types.Object, bpy.types.Object, bpy.types.Object]:
    """Build sunken dark stone Koi Pond basin + rim, UV0 water plane, and 9 lotus pads + 3 blossoms."""
    # 8a. Sunken basin + carved volcanic rim stones (`Japan_Koi_Pond_Basin`)
    bm_b = bmesh.new()
    vert_cols_b: List[Tuple[float, float, float]] = []
    # 0 = basalt_dark, 1 = stone_mossy, 2 = moss_ground

    n_seg = 36
    ring_outer: List[bmesh.types.BMVert] = []
    ring_rim: List[bmesh.types.BMVert] = []
    ring_shelf: List[bmesh.types.BMVert] = []
    ring_floor: List[bmesh.types.BMVert] = []

    for i in range(n_seg):
        th = math.tau * i / n_seg
        ox, oz = _eval_pond_shore_pt(th, scale=1.08)
        rx, rz = _eval_pond_shore_pt(th, scale=0.98)
        sx, sz = _eval_pond_shore_pt(th, scale=0.86)
        fx, fz = _eval_pond_shore_pt(th, scale=0.68)
        # Keep east rim slightly lower beneath cantilevered Tea Pavilion deck (Y=0.32)
        rim_y = 0.025
        ring_outer.append(bm_b.verts.new(t2b(ox, -0.015, oz)))
        ring_rim.append(bm_b.verts.new(t2b(rx, rim_y, rz)))
        ring_shelf.append(bm_b.verts.new(t2b(sx, -0.26, sz)))
        ring_floor.append(bm_b.verts.new(t2b(fx, POND_FLOOR_Y, fz)))
        vert_cols_b.extend([(0.82, 0.84, 0.84)] * 4)

    v_floor_ctr = bm_b.verts.new(t2b(12.1, POND_FLOOR_Y - 0.02, 4.8))
    vert_cols_b.append((0.45, 0.48, 0.50))

    for i in range(n_seg):
        inext = (i + 1) % n_seg
        # Note: theta runs +X -> +Z (in Blender +X -> -Y, which is CW in Blender XY!)
        # So inward-facing upward normals use (r0[inext], r0[i], r1[i], r1[inext])
        bm_b.faces.new((ring_outer[inext], ring_outer[i], ring_rim[i], ring_rim[inext])).material_index = 0
        bm_b.faces.new((ring_rim[inext], ring_rim[i], ring_shelf[i], ring_shelf[inext])).material_index = 0
        bm_b.faces.new((ring_shelf[inext], ring_shelf[i], ring_floor[i], ring_floor[inext])).material_index = 0
        bm_b.faces.new((ring_floor[inext], ring_floor[i], v_floor_ctr)).material_index = 0

    # Sculpt 20 organic flat-topped volcanic pond coping boulders framing the shoreline
    # (Skip west bridge mouth X<9.6 & Z in [3.8..5.8], and keep low under Tea Pavilion X>11.3 & Z in [3.2..7.2])
    n_rim_stones = 22
    for k in range(n_rim_stones):
        th = math.tau * k / n_rim_stones + 0.11
        px, pz = _eval_pond_shore_pt(th, scale=1.01)
        if px < 9.55 and 3.75 <= pz <= 5.85:
            continue  # Bridge west approach clear
        under_pav = (px > 11.25 and 3.15 <= pz <= 7.25)
        r_h = 0.09 if under_pav else (0.14 + 0.08 * _hash_float(k * 23 + 5))
        _append_sculpted_boulder_to_bm(
            bm_b, vert_cols_b, (px, -0.02, pz),
            rx=0.44 + 0.14 * _hash_float(k * 23 + 1),
            ry_h=r_h,
            rz=0.40 + 0.14 * _hash_float(k * 23 + 2),
            yaw=th + 0.4,
            seed=901 + k * 13,
            rock_mat_idx=1,
            moss_mat_idx=2,
            add_moss=(not under_pav) and (k % 2 == 0),
            subdivisions=2,
        )

    basin_obj = _create_mesh_object(
        name="Japan_Koi_Pond_Basin",
        bm=bm_b,
        parent_empty=groups["Japan_Static"],
        materials=[mats["basalt_dark"], mats["stone_mossy"], mats["moss_ground"]],
        smooth=True,
        add_uv=True,
        uv_scale=0.70,
    )

    # 8b. Clean UV0-mapped water plane `Japan_Koi_Pond_Water` at Y = -0.16 under `Japan_Water`
    bm_w = bmesh.new()
    uv_w = bm_w.loops.layers.uv.new("UVMap")
    wx_n, wz_n = 11, 13
    wx0, wx1 = POND_X_MIN + 0.05, POND_X_MAX - 0.05
    wz0, wz1 = POND_Z_MIN + 0.05, POND_Z_MAX - 0.05
    w_grid: List[List[bmesh.types.BMVert]] = []
    for iz in range(wz_n):
        v_coord = iz / (wz_n - 1)
        pz = wz0 + v_coord * (wz1 - wz0)
        row: List[bmesh.types.BMVert] = []
        for ix in range(wx_n):
            u_coord = ix / (wx_n - 1)
            px = wx0 + u_coord * (wx1 - wx0)
            row.append(bm_w.verts.new(t2b(px, POND_WATER_Y, pz)))
        w_grid.append(row)

    for iz in range(wz_n - 1):
        for ix in range(wx_n - 1):
            mx = wx0 + ((ix + 0.5) / (wx_n - 1)) * (wx1 - wx0)
            mz = wz0 + ((iz + 0.5) / (wz_n - 1)) * (wz1 - wz0)
            # Keep every quad that overlaps the organic basin (tucks cleanly under rim!)
            cx_n = (mx - 12.1) / 3.30
            cz_n = (mz - 4.8) / 3.80
            if (cx_n * cx_n + cz_n * cz_n) > 1.12:
                continue
            v00 = w_grid[iz][ix]
            v10 = w_grid[iz][ix + 1]
            v11 = w_grid[iz + 1][ix + 1]
            v01 = w_grid[iz + 1][ix]
            f = bm_w.faces.new((v00, v01, v11, v10))
            f.material_index = 0
            uvs = (
                (ix / (wx_n - 1), iz / (wz_n - 1)),
                (ix / (wx_n - 1), (iz + 1) / (wz_n - 1)),
                ((ix + 1) / (wx_n - 1), (iz + 1) / (wz_n - 1)),
                ((ix + 1) / (wx_n - 1), iz / (wz_n - 1)),
            )
            for loop, uv_pt in zip(f.loops, uvs):
                loop[uv_w].uv = uv_pt

    # Prune any unused corner vertices outside the oval pond
    unused = [v for v in bm_w.verts if len(v.link_faces) == 0]
    if unused:
        bmesh.ops.delete(bm_w, geom=unused, context="VERTS")

    # Guarantee 100% upward (+Z_bl = +Y_three) normals on open Koi Pond water sheet!
    bm_w.normal_update()
    for f in bm_w.faces:
        if f.normal.z < 0.0:
            f.normal_flip()

    water_obj = _create_mesh_object(
        name="Japan_Koi_Pond_Water",
        bm=bm_w,
        parent_empty=groups["Japan_Water"],
        materials=[mats["koi_water"]],
        smooth=True,
        add_uv=False,  # explicit clean UV0 [0..1] already written!
        recalc_normals=False,
    )

    # 8c. 9 Floating Green Lotus Lily Pads & 3 Soft Pink Lotus Blossoms (strictly in open sunlit pond water!)
    bm_l = bmesh.new()
    vert_cols_l: List[Tuple[float, float, float]] = []
    # 0 = lotus_green, 1 = lotus_pink
    pad_specs = [
        # North sunlit pond lobe (Z: 1.6..3.2)
        (10.2, 2.3, 0.30, 0.4),
        (10.8, 1.9, 0.24, 2.1),
        (11.6, 2.5, 0.32, 1.2),
        (12.6, 2.0, 0.28, 3.8),
        (13.5, 2.4, 0.26, 5.1),
        # South sunlit pond lobe (Z: 6.4..8.0)
        (10.1, 6.8, 0.31, 1.9),
        (10.9, 7.5, 0.27, 4.4),
        (12.1, 7.7, 0.30, 0.8),
        (13.4, 7.6, 0.25, 2.9),
    ]
    for px, pz, rad, yaw in pad_specs:
        # Cupped circular lily pad with authentic pie-wedge V-notch!
        v_ctr = bm_l.verts.new(t2b(px, POND_WATER_Y + 0.008, pz))
        vert_cols_l.append((0.80, 0.96, 0.78))
        n_pad = 12
        rim_v: List[bmesh.types.BMVert] = []
        # Leave a 24-degree notch between angle 0 and 0.42 rad
        for k in range(n_pad + 1):
            ang = yaw + 0.21 + (k / n_pad) * (math.tau - 0.42)
            r_k = rad * (0.96 + 0.04 * math.sin(k * 2.3))
            rim_v.append(bm_l.verts.new(t2b(px + math.cos(ang) * r_k, POND_WATER_Y + 0.020, pz + math.sin(ang) * r_k)))
            vert_cols_l.append((0.92, 1.00, 0.86))
        for k in range(n_pad):
            bm_l.faces.new((v_ctr, rim_v[k + 1], rim_v[k])).material_index = 0

    # 3 Sculpted Multi-Tier Pink Lotus Blossoms resting on pads
    blossom_centers = [
        (11.6, 2.5, 0.145),
        (10.1, 6.8, 0.135),
        (12.1, 7.7, 0.140),
    ]
    for bx, bz, br in blossom_centers:
        by_b = POND_WATER_Y + 0.022
        # Golden stamen center bud
        v_s = len(bm_l.verts)
        _add_lathe_profile_t(
            bm_l,
            (bx, by_b, bz),
            [(0.025, 0.0), (0.042, 0.032), (0.022, 0.056)],
            sides=6,
            mat_idx=1,
        )
        for _ in range(len(bm_l.verts) - v_s):
            vert_cols_l.append((1.00, 0.86, 0.36))  # warm golden stamen heart!

        # 2 cupped rings of pointed lotus petals (8 outer + 6 inner = 14 petals)
        for tier, (n_pet, p_len, p_w, p_el, p_yaw, p_col) in enumerate((
            (8, br * 1.05, br * 0.34, 0.34, 0.0, (1.00, 0.84, 0.90)),
            (6, br * 0.78, br * 0.28, 0.78, 0.52, (1.00, 0.92, 0.96)),
        )):
            for k in range(n_pet):
                ang = p_yaw + math.tau * k / n_pet
                ca, sa = math.cos(ang), math.sin(ang)
                pa, qa = -sa, ca
                # 4-vertex cupped diamond petal (base, left mid, tip, right mid)
                v0 = bm_l.verts.new(t2b(bx + ca * 0.02, by_b + 0.005, bz + sa * 0.02))
                vl = bm_l.verts.new(t2b(
                    bx + ca * p_len * 0.52 + pa * p_w,
                    by_b + p_len * 0.45 * math.sin(p_el) + 0.014,
                    bz + sa * p_len * 0.52 + qa * p_w,
                ))
                vr = bm_l.verts.new(t2b(
                    bx + ca * p_len * 0.52 - pa * p_w,
                    by_b + p_len * 0.45 * math.sin(p_el) + 0.014,
                    bz + sa * p_len * 0.52 - qa * p_w,
                ))
                vt = bm_l.verts.new(t2b(
                    bx + ca * p_len * math.cos(p_el * 0.55),
                    by_b + p_len * math.sin(p_el),
                    bz + sa * p_len * math.cos(p_el * 0.55),
                ))
                bm_l.faces.new((v0, vl, vt, vr)).material_index = 1
                vert_cols_l.extend([p_col, p_col, (1.0, 0.97, 0.99), p_col])

    # Guarantee upward (+Z_bl) normals on all open lotus lily pad & petal faces!
    bm_l.normal_update()
    for f in bm_l.faces:
        if f.material_index == 0 and f.normal.z < 0.0:
            f.normal_flip()

    lotus_obj = _create_mesh_object(
        name="Japan_Koi_Lotus",
        bm=bm_l,
        parent_empty=groups["Japan_Static"],
        materials=[mats["lotus_green"], mats["lotus_pink"]],
        smooth=True,
        add_uv=True,
        uv_scale=2.0,
        recalc_normals=False,
    )
    _paint_vertex_colors(lotus_obj.data, vert_cols_l, fallback=(1.0, 1.0, 1.0))
    return basin_obj, water_obj, lotus_obj


# ---------------------------------------------------------------------------
# 9. Walkable Curved Taiko-bashi Footbridge (`Japan_Arch_Bridge`)
# ---------------------------------------------------------------------------

def _add_curved_beam_t(
    bm: bmesh.types.BMesh,
    xs: Sequence[float],
    ys: Sequence[float],
    z_center: float,
    half_w_z: float,
    half_h_y: float,
    mat_idx: int,
) -> None:
    """Sweep a rectangular beam along a curved (x, y) arch profile at constant z_center."""
    rings: List[List[bmesh.types.BMVert]] = []
    for x, y in zip(xs, ys):
        rings.append([
            bm.verts.new(t2b(x, y - half_h_y, z_center - half_w_z)),
            bm.verts.new(t2b(x, y - half_h_y, z_center + half_w_z)),
            bm.verts.new(t2b(x, y + half_h_y, z_center + half_w_z)),
            bm.verts.new(t2b(x, y + half_h_y, z_center - half_w_z)),
        ])
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(4):
            sn = (s + 1) % 4
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s])).material_index = mat_idx
    bm.faces.new(tuple(reversed(rings[0]))).material_index = mat_idx
    bm.faces.new(tuple(rings[-1])).material_index = mat_idx


def _build_taiko_bashi_bridge(
    groups: Dict[str, bpy.types.Object],
    mats: Dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Build walkable curved vermilion & hinoki Taiko-bashi footbridge (`Japan_Arch_Bridge`)."""
    bm = bmesh.new()
    # 0 = hinoki_warm, 1 = cedar_dark, 2 = vermilion, 3 = gold_brass
    zc = BRIDGE_Z_CENTER
    hw = 0.5 * BRIDGE_WIDTH  # 0.775m

    # 9a. Twin curved dark-cedar structural arch stringer beams underneath the deck
    n_arch = 17
    arch_xs = [BRIDGE_X_START + (i / (n_arch - 1)) * (BRIDGE_X_END - BRIDGE_X_START) for i in range(n_arch)]
    arch_ys = [_eval_bridge_y(x) - 0.11 for x in arch_xs]
    for dz_beam in (-hw + 0.14, 0.0, hw - 0.14):
        _add_curved_beam_t(bm, arch_xs, arch_ys, zc + dz_beam, half_w_z=0.055, half_h_y=0.085, mat_idx=1)

    # Dark basalt stone bridge abutments grounding the west & east ends cleanly (tucked under 0.32m Tea Pavilion deck)
    _add_box_t(bm, (BRIDGE_X_START - 0.14, -0.35, zc - hw - 0.06), (BRIDGE_X_START + 0.24, 0.02, zc + hw + 0.06), mat_idx=1, bevel=0.015)
    _add_box_t(bm, (BRIDGE_X_END - 0.24, -0.35, zc - hw - 0.06), (BRIDGE_X_END + 0.14, TEA_PAVILION_DECK_Y - 0.06, zc + hw + 0.06), mat_idx=1, bevel=0.015)

    # 9b. 22 individually angled & beveled warm hinoki deck planks following the exact arch tangent
    n_planks = 22
    plank_span = (BRIDGE_X_END - BRIDGE_X_START) / n_planks
    for i in range(n_planks):
        px = BRIDGE_X_START + (i + 0.5) * plank_span
        py = _eval_bridge_y(px)
        slope = _eval_bridge_slope(px)
        pitch = math.atan(slope)
        cp, sp = math.cos(pitch), math.sin(pitch)
        half_len = plank_span * 0.44
        thick = 0.044
        # Build oriented plank prism cleanly along tangent (x, y) and lateral z
        local_corners = [
            (-half_len, -thick), (half_len, -thick), (half_len, 0.0), (-half_len, 0.0),
        ]
        r_n = [bm.verts.new(t2b(px + lx * cp - ly * sp, py + lx * sp + ly * cp, zc - hw)) for lx, ly in local_corners]
        r_s = [bm.verts.new(t2b(px + lx * cp - ly * sp, py + lx * sp + ly * cp, zc + hw)) for lx, ly in local_corners]
        for s in range(4):
            sn = (s + 1) % 4
            bm.faces.new((r_n[s], r_n[sn], r_s[sn], r_s[s])).material_index = 0
        bm.faces.new(tuple(reversed(r_n))).material_index = 0
        bm.faces.new(tuple(r_s)).material_index = 0

    # 9c. Twin curved vermilion deck-edge curbs, 10 vertical posts (5 per side), curved rails & golden giboshi finials!
    curb_ys = [_eval_bridge_y(x) + 0.04 for x in arch_xs]
    top_rail_ys = [_eval_bridge_y(x) + 0.80 for x in arch_xs]
    mid_rail_ys = [_eval_bridge_y(x) + 0.44 for x in arch_xs]

    post_xs = [BRIDGE_X_START + 0.08 + (k / 4.0) * (BRIDGE_X_END - BRIDGE_X_START - 0.16) for k in range(5)]

    for side in (-1.0, 1.0):
        z_rail = zc + side * (hw - 0.05)
        # Side deck fascia / curb
        _add_curved_beam_t(bm, arch_xs, curb_ys, z_rail, half_w_z=0.055, half_h_y=0.055, mat_idx=2)
        # Curved vermilion handrail (top + mid horizontal rail)
        _add_curved_beam_t(bm, arch_xs, top_rail_ys, z_rail, half_w_z=0.048, half_h_y=0.038, mat_idx=2)
        _add_curved_beam_t(bm, arch_xs, mid_rail_ys, z_rail, half_w_z=0.032, half_h_y=0.026, mat_idx=2)

        # 5 vermilion railing posts + authentic golden onion-shaped *giboshi* finials
        for p_idx, px in enumerate(post_xs):
            py_base = _eval_bridge_y(px) - 0.06
            py_top = _eval_bridge_y(px) + 0.88
            pw = 0.052 if p_idx in (0, 4) else 0.044
            _add_box_t(
                bm,
                (px - pw, py_base, z_rail - pw),
                (px + pw, py_top, z_rail + pw),
                mat_idx=2,
                bevel=0.008,
                bevel_segs=1,
            )
            # Spun-brass *giboshi* onion finial crowning each post
            fin_s = 1.12 if p_idx in (0, 4) else 0.94
            _add_lathe_profile_t(
                bm,
                (px, py_top, z_rail),
                [
                    (0.050 * fin_s, 0.00),
                    (0.056 * fin_s, 0.028 * fin_s),
                    (0.042 * fin_s, 0.052 * fin_s),
                    (0.062 * fin_s, 0.100 * fin_s),
                    (0.044 * fin_s, 0.145 * fin_s),
                    (0.008 * fin_s, 0.190 * fin_s),
                ],
                sides=8,
                mat_idx=3,
            )

    return _create_mesh_object(
        name="Japan_Arch_Bridge",
        bm=bm,
        parent_empty=groups["Japan_Static"],
        materials=[mats["hinoki_warm"], mats["cedar_dark"], mats["vermilion"], mats["gold_brass"]],
        smooth=False,
        add_uv=True,
        uv_scale=0.8,
    )


# ---------------------------------------------------------------------------
# 10. 5 Sculpted Swimming Koi Fish (`Koi_Fish_0`..`Koi_Fish_4`)
# ---------------------------------------------------------------------------

def _build_swimming_koi_fish(
    groups: Dict[str, bpy.types.Object],
    mats: Dict[str, bpy.types.Material],
) -> List[bpy.types.Object]:
    """Build 5 distinct sculpted Koi fish centered at local origin facing +Z (~0.42m long)."""
    # 5 authentic Nishikigoi varieties: (base_rgb, spot1_rgb, spot2_rgb, initial_orbit_angle)
    varieties = [
        # 0: Kohaku (pearl white + crimson vermilion saddle patches)
        ((0.97, 0.95, 0.92), (0.86, 0.14, 0.08), (0.90, 0.20, 0.10), 0.3),
        # 1: Yamabuki Ogon (luminous metallic gold)
        ((0.98, 0.78, 0.24), (0.94, 0.62, 0.12), (1.00, 0.88, 0.42), 1.5),
        # 2: Taisho Sanke (white + crimson red + sumi ink black spots)
        ((0.96, 0.95, 0.93), (0.85, 0.13, 0.07), (0.10, 0.10, 0.12), 2.8),
        # 3: Showa (deep charcoal + bold scarlet + ivory accents)
        ((0.14, 0.14, 0.16), (0.88, 0.18, 0.08), (0.96, 0.94, 0.90), 4.1),
        # 4: Tancho Kohaku (pure snow white with iconic ruby crown spot)
        ((0.98, 0.97, 0.95), (0.88, 0.10, 0.08), (0.95, 0.94, 0.92), 5.3),
    ]

    koi_objs: List[bpy.types.Object] = []
    # Longitudinal Koi body profile from nose (+0.22) to tail peduncle (-0.14) -> forked tail (-0.22)
    # (z_three, half_width_x, half_height_y, s_curve_x)
    spine_profile = [
        (0.220, 0.010, 0.009, 0.000),   # Nose tip
        (0.188, 0.036, 0.032, 0.002),   # Snout
        (0.135, 0.058, 0.048, 0.006),   # Gill / broadest head
        (0.068, 0.066, 0.056, 0.005),   # Fore-shoulder (widest!)
        (0.000, 0.058, 0.052, -0.002),  # Mid body
        (-0.068, 0.040, 0.038, -0.008), # Hind taper
        (-0.120, 0.020, 0.024, -0.006), # Tail peduncle
        (-0.150, 0.011, 0.015, 0.002),  # Tail base
    ]

    for idx, (c_base, c_s1, c_s2, orb_ang) in enumerate(varieties):
        bm = bmesh.new()
        v_cols: List[Tuple[float, float, float]] = []

        def sample_koi_color(lz: float, lx: float, ly: float) -> Tuple[float, float, float]:
            # Subtle belly cream brightening
            if ly < -0.012:
                return (
                    min(1.0, c_base[0] * 0.95 + 0.05),
                    min(1.0, c_base[1] * 0.95 + 0.05),
                    min(1.0, c_base[2] * 0.95 + 0.05),
                )
            if idx == 4:
                # Tancho: iconic ruby red circle right on crown of head!
                if math.hypot(lz - 0.14, lx) < 0.046 and ly > 0.01:
                    return c_s1
                return c_base
            p1 = math.sin(lz * 24.0 + idx * 1.7 + lx * 14.0)
            p2 = math.cos(lz * 36.0 - idx * 2.3 - lx * 18.0)
            if p1 > 0.25:
                return c_s1
            if p2 > 0.55:
                return c_s2
            return c_base

        n_rad = 8
        rings: List[List[bmesh.types.BMVert]] = []
        for zt, hwx, hhy, scx in spine_profile:
            ring = []
            for s in range(n_rad):
                ang = math.tau * s / n_rad
                lx = scx + math.cos(ang) * hwx
                ly = math.sin(ang) * hhy
                ring.append(bm.verts.new(t2b(lx, ly, zt)))
                v_cols.append(sample_koi_color(zt, lx, ly))
            rings.append(ring)

        for i in range(len(rings) - 1):
            r0, r1 = rings[i], rings[i + 1]
            for s in range(n_rad):
                sn = (s + 1) % n_rad
                bm.faces.new((r0[s], r1[s], r1[sn], r0[sn])).material_index = 0
        # Nose cap
        v_nose = bm.verts.new(t2b(0.0, 0.0, 0.218))
        v_cols.append(c_base)
        for s in range(n_rad):
            sn = (s + 1) % n_rad
            bm.faces.new((rings[0][s], rings[0][sn], v_nose)).material_index = 0

        # Flowing forked caudal tail fin (solid thin double-sided wedge, z: -0.14 -> -0.215)
        for sign_x, dx_fin in ((1.0, 0.0025), (-1.0, -0.0025)):
            tb_t = bm.verts.new(t2b(0.002 + dx_fin, 0.014, -0.140))
            tb_b = bm.verts.new(t2b(0.002 + dx_fin, -0.014, -0.140))
            t_up = bm.verts.new(t2b(0.022 + dx_fin * 0.4, 0.048, -0.215))
            t_md = bm.verts.new(t2b(0.014 + dx_fin * 0.4, 0.000, -0.186))
            t_dn = bm.verts.new(t2b(0.022 + dx_fin * 0.4, -0.044, -0.212))
            v_cols.extend([c_base, c_base, c_s1, c_base, c_s1])
            tris = ((tb_t, t_up, t_md), (tb_t, t_md, tb_b), (tb_b, t_md, t_dn))
            for tri in tris:
                bm.faces.new(tri if sign_x > 0 else (tri[0], tri[2], tri[1])).material_index = 0

        # Flared paired pectoral fins (prominent silhouette from isometric view, top & bottom faces)
        for side in (-1.0, 1.0):
            fin_col = (0.98, 0.96, 0.92) if idx != 1 else (1.00, 0.88, 0.48)
            for sign_y, dy_fin in ((1.0, 0.002), (-1.0, -0.002)):
                p_a = bm.verts.new(t2b(side * 0.046, -0.014 + dy_fin, 0.095))
                p_b = bm.verts.new(t2b(side * 0.042, -0.016 + dy_fin, 0.035))
                p_c = bm.verts.new(t2b(side * 0.118, -0.022 + dy_fin * 0.4, 0.018))
                p_d = bm.verts.new(t2b(side * 0.105, -0.018 + dy_fin * 0.4, 0.072))
                v_cols.extend([fin_col] * 4)
                quad = (p_a, p_d, p_c, p_b) if (side * sign_y > 0) else (p_a, p_b, p_c, p_d)
                bm.faces.new(quad).material_index = 0

        # Dorsal ridge fin along top spine (left & right faces)
        for sign_x, dx_fin in ((1.0, 0.0022), (-1.0, -0.0022)):
            d0 = bm.verts.new(t2b(0.003 + dx_fin, 0.046, 0.055))
            d1 = bm.verts.new(t2b(-0.005 + dx_fin, 0.034, -0.055))
            d2 = bm.verts.new(t2b(-0.008 + dx_fin * 0.3, 0.070, -0.072))
            d3 = bm.verts.new(t2b(0.001 + dx_fin * 0.3, 0.076, 0.022))
            v_cols.extend([c_s1, c_base, c_s1, c_s1])
            bm.faces.new((d0, d3, d2, d1) if sign_x > 0 else (d0, d1, d2, d3)).material_index = 0

        # Place at natural initial orbit pose inside open Koi Pond (center [11.8, -0.22, 4.9])
        kx = 11.8 + math.cos(orb_ang) * 1.65
        kz = 4.9 + math.sin(orb_ang) * 2.05
        # Tangent heading along orbit in Three.js (+Z forward -> yaw around Y = atan2(dx, dz))
        dx_t = -math.sin(orb_ang) * 1.65
        dz_t = math.cos(orb_ang) * 2.05
        yaw_y = math.atan2(dx_t, dz_t)

        obj = _create_mesh_object(
            name=f"Koi_Fish_{idx}",
            bm=bm,
            parent_empty=groups["Japan_Dynamic"],
            materials=[mats["koi_body"]],
            location=t2b(kx, -0.22, kz),
            rotation_z=yaw_y,
            smooth=True,
            add_uv=True,
            uv_scale=2.0,
            recalc_normals=False,
        )
        _paint_vertex_colors(obj.data, v_cols, fallback=c_base)
        koi_objs.append(obj)

    return koi_objs


# ---------------------------------------------------------------------------
# 11. Botanical Alpha-Card & Curved Branch Helpers (Bamboo, Sakura, Maple, Pine)
# ---------------------------------------------------------------------------

def _eval_cubic_bezier(p0: Vector, p1: Vector, p2: Vector, p3: Vector, t: float) -> Vector:
    u = 1.0 - t
    return p0 * (u * u * u) + p1 * (3.0 * u * u * t) + p2 * (3.0 * u * t * t) + p3 * (t * t * t)


def _sample_bezier(
    p0: Vector, p1: Vector, p2: Vector, p3: Vector, n_seg: int, r0: float, r1: float
) -> Tuple[List[Vector], List[float]]:
    pts, rads = [], []
    for i in range(n_seg + 1):
        t = i / max(1, n_seg)
        pts.append(_eval_cubic_bezier(p0, p1, p2, p3, t))
        rads.append(max(0.008, r0 + (r1 - r0) * (t ** 0.85)))
    return pts, rads


def _add_swept_branch(
    bm: bmesh.types.BMesh,
    pts: Sequence[Vector],
    rads: Sequence[float],
    segments: int = 6,
    mat_idx: int = 0,
    cap_top: bool = True,
) -> None:
    """Rotation-minimizing parallel-transport tapered tree trunk/branch tube."""
    if len(pts) < 2:
        return
    tans: List[Vector] = []
    for i in range(len(pts)):
        if i == 0:
            t_v = pts[1] - pts[0]
        elif i == len(pts) - 1:
            t_v = pts[-1] - pts[-2]
        else:
            t_v = pts[i + 1] - pts[i - 1]
        tans.append(t_v.normalized() if t_v.length > 1e-6 else Vector((0.0, 0.0, 1.0)))

    t0 = tans[0]
    ref = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.85 else Vector((0.0, 1.0, 0.0))
    u_ax = t0.cross(ref).normalized()
    v_ax = t0.cross(u_ax).normalized()

    rings: List[List[bmesh.types.BMVert]] = []
    for i, (pt, rad, tan) in enumerate(zip(pts, rads, tans)):
        if i > 0:
            prev_t = tans[i - 1]
            axis = prev_t.cross(tan)
            sa = axis.length
            ca = max(-1.0, min(1.0, prev_t.dot(tan)))
            if sa > 1e-5:
                u_ax = (Matrix.Rotation(math.atan2(sa, ca), 3, axis.normalized()) @ u_ax).normalized()
            u_ax = u_ax - tan * u_ax.dot(tan)
            u_ax = u_ax.normalized() if u_ax.length > 1e-5 else tan.cross(Vector((0.0, 1.0, 0.0))).normalized()
            v_ax = tan.cross(u_ax).normalized()
        ring = []
        for s in range(segments):
            ang = math.tau * s / segments
            ring.append(bm.verts.new(pt + (u_ax * math.cos(ang) + v_ax * math.sin(ang)) * rad))
        rings.append(ring)

    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s])).material_index = mat_idx
    if cap_top:
        tip = bm.verts.new(pts[-1] + tans[-1] * (rads[-1] * 0.8))
        for s in range(segments):
            sn = (s + 1) % segments
            bm.faces.new((rings[-1][s], rings[-1][sn], tip)).material_index = mat_idx


def _add_cambered_alpha_card(
    bm: bmesh.types.BMesh,
    uv_layer,
    tuft_centers: List[Vector],
    tints: List[Tuple[float, float, float]],
    center: Vector,
    width: float,
    length: float,
    uv_rect: Tuple[float, float, float, float],
    rot_euler: Euler,
    tint_rgb: Tuple[float, float, float] = (1.0, 1.0, 1.0),
    v_fold: float = 0.08,
    camber: float = 0.10,
    pivot_v: float = 0.0,
    flip_u: bool = False,
    tuft_center: Optional[Vector] = None,
) -> None:
    """Append a cambered V-folded 8-tri (3x3 vertex) botanical alpha card with clean UV0."""
    u0, v0, u1, v1 = uv_rect
    if flip_u:
        u0, u1 = u1, u0
    us = (u0, 0.5 * (u0 + u1), u1)
    vs = (v0, 0.5 * (v0 + v1), v1)
    rot_m = rot_euler.to_matrix()
    tc = tuft_center if tuft_center is not None else center
    row_shades = (0.88, 1.00, 1.06)

    grid: List[List[bmesh.types.BMVert]] = []
    for ri, vl in enumerate((-1.0, 0.0, 1.0)):
        row = []
        ym = (0.5 * vl - pivot_v) * length
        az = camber * length * (1.0 - vl * vl)
        sh = row_shades[ri]
        for ci, ul in enumerate((-1.0, 0.0, 1.0)):
            xm = 0.5 * ul * width
            fz = v_fold * width * (0.45 - abs(ul))
            wp = center + (rot_m @ Vector((xm, ym, az + fz)))
            row.append(bm.verts.new(wp))
            tuft_centers.append(tc)
            tints.append((tint_rgb[0] * sh, tint_rgb[1] * sh, tint_rgb[2] * sh))
        grid.append(row)

    for ri in range(2):
        for ci in range(2):
            f = bm.faces.new((grid[ri][ci], grid[ri][ci + 1], grid[ri + 1][ci + 1], grid[ri + 1][ci]))
            f.material_index = 0
            uvs = ((us[ci], vs[ri]), (us[ci + 1], vs[ri]), (us[ci + 1], vs[ri + 1]), (us[ci], vs[ri + 1]))
            for loop, uv_co in zip(f.loops, uvs):
                loop[uv_layer].uv = uv_co


def _apply_botanical_normals_and_vcol(
    mesh: bpy.types.Mesh,
    tuft_centers: Sequence[Vector],
    tints: Sequence[Tuple[float, float, float]],
    global_center: Vector,
    global_weight: float = 0.72,
    up_bias: float = 0.24,
) -> None:
    """Assign volumetric spherical-dome custom normals + `Col` depth vertex colors."""
    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()
    _paint_vertex_colors(mesh, tints, fallback=(1.0, 1.0, 1.0))

    local_w = 1.0 - global_weight
    up_v = Vector((0.0, 0.0, up_bias))
    n_tc = len(tuft_centers)
    normals: List[Tuple[float, float, float]] = []
    for i, v in enumerate(mesh.vertices):
        vg = v.co - global_center
        vg_n = vg.normalized() if vg.length > 1e-6 else Vector((0.0, 0.0, 1.0))
        tc = tuft_centers[i] if i < n_tc else global_center
        vl = v.co - tc
        vl_n = vl.normalized() if vl.length > 1e-6 else vg_n
        sn = vg_n * global_weight + vl_n * local_w + up_v
        sn = sn.normalized() if sn.length > 1e-6 else Vector((0.0, 0.0, 1.0))
        normals.append((sn.x, sn.y, sn.z))
    mesh.normals_split_custom_set_from_vertices(normals)
    mesh.update()


# ---------------------------------------------------------------------------
# 12. Arashiyama Moso Bamboo Grove (~34 Culms + Layered Leaf Cards)
# ---------------------------------------------------------------------------

def _build_bamboo_grove(
    groups: Dict[str, bpy.types.Object],
    mats: Dict[str, bpy.types.Material],
) -> Tuple[bpy.types.Object, bpy.types.Object, List[Tuple[float, float, float]]]:
    """Build ~34 tall segmented Moso bamboo culms + delicate bamboo leaf-cluster cards."""
    bm_culm = bmesh.new()
    uv_culm = bm_culm.loops.layers.uv.new("UVMap")

    bm_leaf = bmesh.new()
    uv_leaf = bm_leaf.loops.layers.uv.new("UVMap")
    leaf_tcs: List[Vector] = []
    leaf_tints: List[Tuple[float, float, float]] = []

    # Hand-tuned Arashiyama grove positions (X: [-16.2, -8.8], Z: [-6.0, +5.2]):
    # - Central corridor X: [-12.6, -10.6] is 100% CLEAR for walking!
    # - Cabin West-Mid threshold (Z in [-0.6..+1.6], X > -10.6) & West-NW (Z in [-6.2..-4.6], X > -10.6) CLEAR!
    culm_coords: List[Tuple[float, float]] = [
        # West lush bank (19 culms, X: -16.1..-12.9)
        (-15.9, -5.6), (-14.7, -5.8), (-13.4, -5.4),
        (-15.6, -4.1), (-14.2, -4.3), (-13.1, -3.7),
        (-16.0, -2.5), (-14.8, -2.7), (-13.5, -2.1),
        (-15.5, -0.8), (-14.1, -1.0), (-13.0, -0.4),
        (-16.0, 0.9),  (-14.7, 0.7),  (-13.3, 1.3),
        (-15.6, 2.6),  (-14.2, 2.5),  (-13.1, 3.1),
        (-15.0, 4.4),  (-13.6, 4.6),
        # East inner grove bank (14 culms, X: -10.2..-8.85 — skips Z in [-0.5..1.5] & Z < -4.7!)
        (-10.1, -4.2), (-9.1, -3.8), (-9.8, -2.8), (-8.9, -2.2),
        (-10.2, -1.3), (-9.1, -1.0),
        (-10.1, 2.1),  (-9.0, 2.4),  (-9.6, 3.3),  (-8.9, 3.6),
        (-10.2, 4.3),  (-9.2, 4.8),
        # Additional deep NW/SW culms to reach 34 rich towering stalks
        (-15.8, 5.1),  (-12.9, 5.0),
    ]

    uv_bamboo = JP_ATLAS_UV_RECTS["bamboo"]
    n_sides = 6

    for idx, (bx, bz) in enumerate(culm_coords):
        hk = 1201 + idx * 31
        height = 4.6 + 2.5 * _hash_float(hk + 1)  # 4.6m - 7.1m towering Arashiyama stalks
        r_base = 0.052 + 0.022 * _hash_float(hk + 2)
        # Subtle graceful natural lean (east bank leans slightly west/away from cabin cutout!)
        lean_x = (-0.28 - 0.30 * _hash_float(hk + 3)) if bx > -10.8 else ((_hash_float(hk + 3) - 0.5) * 0.55)
        lean_z = (_hash_float(hk + 4) - 0.5) * 0.55
        n_nodes = 8

        # Build segmented culm with authentic slight flared bamboo node rings!
        rings: List[List[bmesh.types.BMVert]] = []
        node_world_pts: List[Vector] = []
        for seg_i in range(n_nodes + 1):
            t = seg_i / n_nodes
            curve = t * t
            cx = bx + lean_x * curve
            cz = bz + lean_z * curve
            cy = -0.04 + (height + 0.04) * t
            rad = r_base * (1.0 - 0.42 * t)
            # Subtle raised bamboo node ridge at intermediate rings
            node_bump = 1.12 if (0 < seg_i < n_nodes) else 1.0
            pt_bl = t2b_vec(cx, cy, cz)
            node_world_pts.append(pt_bl)

            # Color gradient: darker shadowed olive-emerald near base -> fresh jade sunlight at top
            shade = 0.72 + 0.34 * t
            ring_col = (
                min(1.0, shade * (0.90 + 0.14 * _hash_float(hk + 5))),
                min(1.0, shade * 1.04),
                min(1.0, shade * 0.84),
            )
            ring = []
            for s in range(n_sides):
                ang = math.tau * s / n_sides + idx * 0.3
                ring.append(bm_culm.verts.new(pt_bl + Vector((math.cos(ang) * rad * node_bump, math.sin(ang) * rad * node_bump, 0.0))))
            rings.append(ring)

        # Single-culm cylindrical UVs sampling one natural Moso bamboo stalk column from Japan_Bamboo_Albedo!
        col_i = idx % 14
        u_base = (col_i + 0.12) / 14.0
        u_span = 0.76 / 14.0
        v_scale = 0.65
        for i in range(len(rings) - 1):
            r0, r1 = rings[i], rings[i + 1]
            v0 = node_world_pts[i].z * v_scale
            v1 = node_world_pts[i + 1].z * v_scale
            for s in range(n_sides):
                sn = (s + 1) % n_sides
                t0 = abs((2.0 * s / n_sides) - 1.0)
                t1 = abs((2.0 * (s + 1) / n_sides) - 1.0)
                u0 = u_base + t0 * u_span
                u1 = u_base + t1 * u_span
                f_c = bm_culm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
                f_c.material_index = 0
                for lp, uv_pt in zip(f_c.loops, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))):
                    lp[uv_culm].uv = uv_pt
        f_cap = bm_culm.faces.new(tuple(rings[-1]))
        f_cap.material_index = 0
        for lp in f_cap.loops:
            lp[uv_culm].uv = (u_base + 0.5 * u_span, node_world_pts[-1].z * v_scale)

        # Attach 8 lush airy bamboo leaf-cluster cards on upper half (height > 2.2m -> lush emerald Arashiyama canopy!)
        for l_i in range(8):
            node_k = 4 + (l_i % (n_nodes - 3))
            anchor = node_world_pts[min(node_k, len(node_world_pts) - 1)]
            az = (l_i / 8.0) * math.tau + _hash_float(hk + 20 + l_i) * 0.85
            # Keep east-bank leaves strictly outside cabin cutout X = -8.02
            reach = 0.28 + 0.24 * _hash_float(hk + 40 + l_i)
            dx_l = math.cos(az) * reach
            if bx > -10.5 and (anchor.x + dx_l) > -8.58:
                dx_l = -abs(dx_l)
            card_pos = anchor + Vector((dx_l, math.sin(az) * reach, 0.08 + 0.16 * (l_i % 3)))
            pitch = 0.35 + 0.50 * _hash_float(hk + 60 + l_i)
            roll = (_hash_float(hk + 80 + l_i) - 0.5) * 0.55
            sh_l = 0.84 + 0.24 * (node_k / n_nodes)
            _add_cambered_alpha_card(
                bm_leaf, uv_leaf, leaf_tcs, leaf_tints,
                center=card_pos,
                width=0.92,
                length=1.06,
                uv_rect=uv_bamboo,
                rot_euler=Euler((pitch, roll, az), "XYZ"),
                tint_rgb=(sh_l * 0.94, sh_l * 1.05, sh_l * 0.86),
                v_fold=0.09,
                camber=0.16,
                flip_u=(l_i % 2 == 1),
                tuft_center=anchor + Vector((0.0, 0.0, 0.2)),
            )

    culms_obj = _create_mesh_object(
        name="Japan_Bamboo_Culms",
        bm=bm_culm,
        parent_empty=groups["Japan_Foliage"],
        materials=[mats["bamboo_green"]],
        smooth=True,
        add_uv=False,
    )

    leaves_obj = _create_mesh_object(
        name="Japan_Bamboo_Foliage",
        bm=bm_leaf,
        parent_empty=groups["Japan_Foliage"],
        materials=[mats["bamboo_foliage"]],
        smooth=True,
        add_uv=False,
        recalc_normals=False,
    )
    _apply_botanical_normals_and_vcol(
        leaves_obj.data, leaf_tcs, leaf_tints, global_center=t2b_vec(-12.5, 4.2, -0.5), global_weight=0.55, up_bias=0.38
    )

    # Return bamboo bank blocker centers (west & east grove edges, corridor strictly clear!)
    bank_blockers = [(-14.6, 0.0, -4.4), (-14.6, 0.0, -1.2), (-14.6, 0.0, 2.2), (-14.4, 0.0, 4.6), (-9.5, 0.0, -2.6), (-9.5, 0.0, 3.4)]
    return culms_obj, leaves_obj, bank_blockers


# ---------------------------------------------------------------------------
# 13. 2 Iconic Weeping Sakura Trees (`Weeping_Sakura_SW`, `Weeping_Sakura_NE`)
# ---------------------------------------------------------------------------

def _build_weeping_sakura_tree(
    name: str,
    base_t: Tuple[float, float, float],
    lean_dir_xz: Tuple[float, float],
    seed: int,
    groups: Dict[str, bpy.types.Object],
    mats: Dict[str, bpy.types.Material],
) -> Tuple[bpy.types.Object, bpy.types.Object]:
    """Build a gnarled weeping cherry tree with cascading pale-pink sakura blossom curtains."""
    bm_tr = bmesh.new()
    bm_bl = bmesh.new()
    uv_bl = bm_bl.loops.layers.uv.new("UVMap")
    bl_tcs: List[Vector] = []
    bl_tints: List[Tuple[float, float, float]] = []

    bx, by, bz = base_t
    lx_d, lz_d = lean_dir_xz
    ln_len = max(1e-4, math.hypot(lx_d, lz_d))
    lx_d, lz_d = lx_d / ln_len, lz_d / ln_len
    origin_bl = t2b_vec(bx, by, bz)
    lean_bl = Vector((lx_d, -lz_d, 0.0))
    perp_bl = Vector((-lean_bl.y, lean_bl.x, 0.0))

    # 13a. 4 flared sculptural nebari root buttresses
    for r_i in range(4):
        ang = r_i * (math.tau / 4.0) + 0.35 + seed * 0.2
        ca, sa = math.cos(ang), math.sin(ang)
        r_pts, r_rads = _sample_bezier(
            origin_bl + Vector((0.0, 0.0, 0.55)),
            origin_bl + Vector((ca * 0.28, sa * 0.28, 0.20)),
            origin_bl + Vector((ca * 0.58, sa * 0.58, 0.04)),
            origin_bl + Vector((ca * 0.85, sa * 0.85, -0.05)),
            n_seg=4, r0=0.16, r1=0.035,
        )
        _add_swept_branch(bm_tr, r_pts, r_rads, segments=5, mat_idx=0)

    # 13b. Gnarled curved main dark-cherry trunk arching up to Y = 3.2m
    tr_p0 = origin_bl + Vector((0.0, 0.0, -0.05))
    tr_p1 = origin_bl + lean_bl * 0.25 + perp_bl * 0.18 + Vector((0.0, 0.0, 1.15))
    tr_p2 = origin_bl + lean_bl * 0.72 - perp_bl * 0.12 + Vector((0.0, 0.0, 2.35))
    tr_p3 = origin_bl + lean_bl * 1.10 + Vector((0.0, 0.0, 3.20))
    tr_pts, tr_rads = _sample_bezier(tr_p0, tr_p1, tr_p2, tr_p3, n_seg=7, r0=0.25, r1=0.13)
    _add_swept_branch(bm_tr, tr_pts, tr_rads, segments=7, mat_idx=0)

    # 13c. 6 dramatic arching primary limbs + secondary weeping branches
    uv_sak = JP_ATLAS_UV_RECTS["sakura"]
    crown_center = tr_p3 + lean_bl * 0.55 + Vector((0.0, 0.0, 0.55))

    limb_specs = [
        (0.00, 2.35, 1.35, 0.55, 0.115),   # Hero overhanging weeping bough toward landmark!
        (0.95, 2.05, 1.45, 0.65, 0.105),
        (-0.95, 2.00, 1.30, 0.50, 0.105),
        (2.05, 1.75, 1.40, 0.72, 0.095),
        (-2.05, 1.70, 1.25, 0.65, 0.095),
        (3.10, 1.55, 1.55, 0.90, 0.090),
    ]
    base_ang = math.atan2(lean_bl.y, lean_bl.x)

    for b_i, (d_ang, reach, arch_h, tip_drop, r_start) in enumerate(limb_specs):
        ang = base_ang + d_ang
        dir_v = Vector((math.cos(ang), math.sin(ang), 0.0))
        start_pt = tr_pts[5 if b_i < 3 else 6]
        p1 = start_pt + dir_v * (reach * 0.35) + Vector((0.0, 0.0, arch_h * 0.72))
        p2 = start_pt + dir_v * (reach * 0.75) + Vector((0.0, 0.0, arch_h * 0.95))
        p3 = start_pt + dir_v * reach + Vector((0.0, 0.0, tip_drop))
        l_pts, l_rads = _sample_bezier(start_pt, p1, p2, p3, n_seg=6, r0=r_start, r1=0.022)
        _add_swept_branch(bm_tr, l_pts, l_rads, segments=5, mat_idx=0)

        # Secondary weeping sub-branches & cascading curtains of sakura blossom alpha-cards!
        for s_k in range(1, 6):
            hk = seed * 101 + b_i * 41 + s_k * 13
            anchor = l_pts[s_k + 1]
            # Keep generous headroom over paths (cards hang down to >= 2.25m above base)
            curtain_drops = 3 if s_k >= 3 else 2
            for d_k in range(curtain_drops):
                drop_z = -0.34 * d_k + (_hash_float(hk + d_k * 7) - 0.5) * 0.16
                # Clamp lowest blossom card cleanly above walking head height
                z_clamped = max(origin_bl.z + 2.25, anchor.z + drop_z)
                off_r = 0.22 + 0.28 * _hash_float(hk + d_k * 11 + 1)
                off_a = ang + (_hash_float(hk + d_k * 11 + 2) - 0.5) * 2.4
                c_pos = Vector((anchor.x + math.cos(off_a) * off_r, anchor.y + math.sin(off_a) * off_r, z_clamped))

                # 2 crossed hanging weeping blossom curtains per cluster (reads lush from every angle!)
                for plane_i in range(2):
                    yaw_c = off_a + plane_i * (math.pi * 0.5) + (_hash_float(hk + plane_i * 5) - 0.5) * 0.4
                    # Slightly drooping vertical-leaning curtain orientation (weeping shidarezakura silhouette!)
                    pitch_c = 1.15 + (_hash_float(hk + plane_i * 9 + 3) - 0.5) * 0.42
                    roll_c = (_hash_float(hk + plane_i * 13 + 4) - 0.5) * 0.35
                    cw = 0.72 + 0.24 * _hash_float(hk + plane_i + 1)
                    cl = 0.88 + 0.28 * _hash_float(hk + plane_i + 2)
                    # Pearlescent sunlit pink outer crown vs warmer rose inner depth
                    h_frac = _smoothstep(origin_bl.z + 2.0, origin_bl.z + 4.8, c_pos.z)
                    sh = 0.80 + 0.24 * h_frac
                    _add_cambered_alpha_card(
                        bm_bl, uv_bl, bl_tcs, bl_tints,
                        center=c_pos,
                        width=cw,
                        length=cl,
                        uv_rect=uv_sak,
                        rot_euler=Euler((pitch_c, roll_c, yaw_c), "XYZ"),
                        tint_rgb=(min(1.0, sh * 1.04), min(1.0, sh * 0.97), min(1.0, sh * 1.00)),
                        v_fold=0.10,
                        camber=0.14,
                        flip_u=((d_k + plane_i) % 2 == 1),
                        tuft_center=anchor,
                    )

    # Crown summit blossom clusters crowning the arching dome
    for c_i in range(14):
        hk = seed * 211 + c_i * 17
        az = (c_i / 14.0) * math.tau + 0.2
        rad = 0.35 + 1.05 * _hash_float(hk + 1)
        c_pos = crown_center + Vector((math.cos(az) * rad, math.sin(az) * rad, (_hash_float(hk + 2) - 0.3) * 0.85))
        _add_cambered_alpha_card(
            bm_bl, uv_bl, bl_tcs, bl_tints,
            center=c_pos,
            width=0.86,
            length=0.86,
            uv_rect=uv_sak,
            rot_euler=Euler((0.55 + 0.55 * _hash_float(hk + 3), (_hash_float(hk + 4) - 0.5) * 0.4, az), "XYZ"),
            tint_rgb=(1.00, 0.98, 1.00),
            v_fold=0.09,
            camber=0.12,
            flip_u=(c_i % 2 == 0),
            tuft_center=crown_center,
        )

    trunk_obj = _create_mesh_object(
        name=name,
        bm=bm_tr,
        parent_empty=groups["Japan_Foliage"],
        materials=[mats["bark_cherry"]],
        smooth=True,
        add_uv=True,
        uv_scale=0.8,
    )
    blossom_obj = _create_mesh_object(
        name=f"{name}_Blossoms",
        bm=bm_bl,
        parent_empty=groups["Japan_Foliage"],
        materials=[mats["sakura_blossom"]],
        smooth=True,
        add_uv=False,
        recalc_normals=False,
    )
    _apply_botanical_normals_and_vcol(
        blossom_obj.data, bl_tcs, bl_tints, global_center=crown_center, global_weight=0.78, up_bias=0.25
    )
    return trunk_obj, blossom_obj


# ---------------------------------------------------------------------------
# 14. 6 Japanese Maple (`Momiji`) & Black Pine (`Kuromatsu`) Perimeter Trees
# ---------------------------------------------------------------------------

def _build_perimeter_maple_and_pine_trees(
    groups: Dict[str, bpy.types.Object],
    mats: Dict[str, bpy.types.Material],
) -> Tuple[bpy.types.Object, bpy.types.Object, bpy.types.Object, List[Tuple[float, float, float]]]:
    """Build 3 Japanese Maples (Momiji) & 3 sculpted Black Pines (Kuromatsu) framing perimeter corners."""
    bm_tr = bmesh.new()
    bm_maple = bmesh.new()
    uv_maple = bm_maple.loops.layers.uv.new("UVMap")
    maple_tcs: List[Vector] = []
    maple_tints: List[Tuple[float, float, float]] = []

    bm_pine = bmesh.new()
    uv_pine = bm_pine.loops.layers.uv.new("UVMap")
    pine_tcs: List[Vector] = []
    pine_tints: List[Tuple[float, float, float]] = []

    # Exact 6 perimeter positions from contract (note [16.0, -15.0] sits on Inari terrace Y = 0.60!)
    tree_specs: List[Tuple[str, float, float, float, float, float, int]] = [
        # (kind, x, y, z, height, lean_angle_rad, seed)
        ("maple", -16.0, 0.0, 14.5, 4.4, -0.7, 2101),
        ("pine",  15.5, 0.0, 13.8, 4.7, 2.3,  2203),
        ("maple", 16.0, 0.60, -15.0, 4.2, 2.4, 2309),
        ("pine", -16.2, 0.0, -14.8, 4.9, -0.8, 2411),
        ("maple", -2.5, 0.0, -14.8, 4.3, 1.5,  2521),
        ("pine",   4.5, 0.0, -14.5, 4.6, 1.7,  2633),
    ]

    trunk_blockers: List[Tuple[float, float, float]] = []

    for kind, tx, ty, tz, height, lean_a, seed in tree_specs:
        trunk_blockers.append((tx, ty, tz))
        org = t2b_vec(tx, ty, tz)
        l_dir = Vector((math.cos(lean_a), math.sin(lean_a), 0.0))

        # 3 nebari roots
        for r_i in range(3):
            ra = lean_a + r_i * (math.tau / 3.0) + 0.4
            pts_r, rads_r = _sample_bezier(
                org + Vector((0.0, 0.0, 0.42)),
                org + Vector((math.cos(ra) * 0.26, math.sin(ra) * 0.26, 0.14)),
                org + Vector((math.cos(ra) * 0.50, math.sin(ra) * 0.50, 0.02)),
                org + Vector((math.cos(ra) * 0.68, math.sin(ra) * 0.68, -0.05)),
                n_seg=3, r0=0.13, r1=0.03,
            )
            _add_swept_branch(bm_tr, pts_r, rads_r, segments=5, mat_idx=0)

        # Sinuous sculpted main trunk
        p0 = org + Vector((0.0, 0.0, -0.04))
        p1 = org + l_dir * 0.35 + Vector((0.0, 0.0, height * 0.34))
        p2 = org - l_dir * 0.12 + Vector((0.0, 0.0, height * 0.70))
        p3 = org + l_dir * 0.28 + Vector((0.0, 0.0, height * 0.96))
        t_pts, t_rads = _sample_bezier(p0, p1, p2, p3, n_seg=6, r0=0.20, r1=0.06)
        _add_swept_branch(bm_tr, t_pts, t_rads, segments=6, mat_idx=0)

        # 5 sculptural primary limbs
        for b_i in range(5):
            hk = seed + b_i * 37
            ang = lean_a + (b_i / 5.0) * math.tau + (_hash_float(hk + 1) - 0.5) * 0.45
            b_dir = Vector((math.cos(ang), math.sin(ang), 0.0))
            t_idx = 3 + (b_i % 3)
            st = t_pts[t_idx]
            reach = (1.55 if kind == "maple" else 1.70) * (0.82 + 0.32 * _hash_float(hk + 2))
            lift = (0.75 if kind == "maple" else 0.40) * (0.80 + 0.35 * _hash_float(hk + 3))
            b_pts, b_rads = _sample_bezier(
                st,
                st + b_dir * (reach * 0.42) + Vector((0.0, 0.0, lift * 0.65)),
                st + b_dir * (reach * 0.78) + Vector((0.0, 0.0, lift * 0.92)),
                st + b_dir * reach + Vector((0.0, 0.0, lift * 0.85)),
                n_seg=4, r0=0.085, r1=0.018,
            )
            _add_swept_branch(bm_tr, b_pts, b_rads, segments=5, mat_idx=0)

            # Attach layered foliage pads (Momiji starry fronds OR Kuromatsu cloud-pruned niwaki pads!)
            if kind == "maple":
                bm_f, uv_f, tcs_f, tints_f = bm_maple, uv_maple, maple_tcs, maple_tints
                uv_rect = JP_ATLAS_UV_RECTS["maple"]
            else:
                bm_f, uv_f, tcs_f, tints_f = bm_pine, uv_pine, pine_tcs, pine_tints
                uv_rect = JP_ATLAS_UV_RECTS["pine"]

            # 22 cards per limb (5 limbs × 22 = 110 cards + 18 summit cards = 128 lush cards per tree!)
            for c_i in range(22):
                ck = hk * 17 + c_i * 23
                anchor = b_pts[1 + (c_i % 4)]
                az_c = (c_i / 22.0) * math.tau + _hash_float(ck + 1) * 0.65
                rad_c = 0.16 + 0.68 * _hash_float(ck + 2)
                dz_c = (_hash_float(ck + 3) - 0.32) * (0.64 if kind == "maple" else 0.40)
                c_pos = anchor + Vector((math.cos(az_c) * rad_c, math.sin(az_c) * rad_c, dz_c))
                # Keep inside estate rim cleanly
                c_pos.x = max(-17.4, min(17.4, c_pos.x))
                c_pos.y = max(-16.4, min(16.4, c_pos.y))

                pitch_c = (0.38 + 0.68 * _hash_float(ck + 4)) if kind == "maple" else (0.18 + 0.52 * _hash_float(ck + 4))
                roll_c = (_hash_float(ck + 5) - 0.5) * 0.48
                sh = 0.76 + 0.28 * _smoothstep(org.z + 1.8, org.z + height + 0.8, c_pos.z)
                if kind == "maple":
                    tint = (min(1.0, sh * 1.06), min(1.0, sh * (0.76 + 0.24 * _hash_float(ck + 6))), sh * 0.66)
                else:
                    tint = (sh * 0.88, min(1.0, sh * 1.04), sh * 0.90)

                _add_cambered_alpha_card(
                    bm_f, uv_f, tcs_f, tints_f,
                    center=c_pos,
                    width=1.06 if kind == "maple" else 1.18,
                    length=1.06 if kind == "maple" else 1.12,
                    uv_rect=uv_rect,
                    rot_euler=Euler((pitch_c, roll_c, az_c), "XYZ"),
                    tint_rgb=tint,
                    v_fold=0.10,
                    camber=0.14,
                    flip_u=(c_i % 2 == 1),
                    tuft_center=anchor,
                )

        # 18 summit crown cards capping each tree into a lush Kyoto garden silhouette
        bm_f, uv_f, tcs_f, tints_f = (
            (bm_maple, uv_maple, maple_tcs, maple_tints)
            if kind == "maple"
            else (bm_pine, uv_pine, pine_tcs, pine_tints)
        )
        uv_rect = JP_ATLAS_UV_RECTS[kind]
        for s_i in range(18):
            sk = seed * 31 + s_i * 19
            az_s = (s_i / 18.0) * math.tau
            rad_s = 0.22 + 0.85 * _hash_float(sk + 1)
            c_pos = p3 + Vector((math.cos(az_s) * rad_s, math.sin(az_s) * rad_s, 0.08 + 0.55 * _hash_float(sk + 2)))
            _add_cambered_alpha_card(
                bm_f, uv_f, tcs_f, tints_f,
                center=c_pos,
                width=1.14,
                length=1.14,
                uv_rect=uv_rect,
                rot_euler=Euler((0.36 + 0.46 * _hash_float(sk + 3), (_hash_float(sk + 4) - 0.5) * 0.35, az_s), "XYZ"),
                tint_rgb=(1.0, 0.94, 0.88) if kind == "maple" else (0.92, 1.0, 0.92),
                v_fold=0.10,
                camber=0.14,
                flip_u=(s_i % 2 == 0),
                tuft_center=p3,
            )

    trunks_obj = _create_mesh_object(
        name="Japan_Perimeter_Trunks",
        bm=bm_tr,
        parent_empty=groups["Japan_Foliage"],
        materials=[mats["bark_cherry"]],
        smooth=True,
        add_uv=True,
        uv_scale=0.8,
    )
    maple_obj = _create_mesh_object(
        name="Japan_Maple_Foliage",
        bm=bm_maple,
        parent_empty=groups["Japan_Foliage"],
        materials=[mats["maple_foliage"]],
        smooth=True,
        add_uv=False,
        recalc_normals=False,
    )
    _apply_botanical_normals_and_vcol(
        maple_obj.data, maple_tcs, maple_tints, global_center=Vector((0.0, 0.0, 3.6)), global_weight=0.28, up_bias=0.35
    )

    pine_obj = _create_mesh_object(
        name="Japan_Pine_Foliage",
        bm=bm_pine,
        parent_empty=groups["Japan_Foliage"],
        materials=[mats["pine_foliage"]],
        smooth=True,
        add_uv=False,
        recalc_normals=False,
    )
    _apply_botanical_normals_and_vcol(
        pine_obj.data, pine_tcs, pine_tints, global_center=Vector((0.0, 0.0, 3.8)), global_weight=0.28, up_bias=0.35
    )
    return trunks_obj, maple_obj, pine_obj, trunk_blockers


# ---------------------------------------------------------------------------
# 15. 8 Sculpted Glowing Origami Paper Cranes (`Collectible_Crane_0`..`7`)
# ---------------------------------------------------------------------------

def _build_origami_crane_mesh(
    name: str,
    world_pos_t: Tuple[float, float, float],
    yaw: float,
    parent_empty: bpy.types.Object,
    mat: bpy.types.Material,
) -> bpy.types.Object:
    """Sculpt a crisp faceted geometric origami crane (~0.38m wingspan) centered at local origin."""
    bm = bmesh.new()

    # Faceted folded origami crane geometry (local Three.js coords: +Z forward/head, +Y up, ±X wingspan ~0.38m)
    # Central hollow-feel pleated diamond body
    v_top = bm.verts.new(t2b(0.0, 0.068, 0.005))       # Dorsal fold apex
    v_bot = bm.verts.new(t2b(0.0, -0.052, 0.005))      # Belly keel
    v_fwd = bm.verts.new(t2b(0.0, 0.004, 0.092))       # Breast / neck base
    v_aft = bm.verts.new(t2b(0.0, 0.004, -0.092))      # Tail base
    v_shl = bm.verts.new(t2b(-0.048, 0.012, 0.005))    # Left wing root hinge
    v_shr = bm.verts.new(t2b(0.048, 0.012, 0.005))     # Right wing root hinge

    # Body diamond facets (8 crisp origami triangles)
    for tri in (
        (v_top, v_fwd, v_shr), (v_top, v_shr, v_aft), (v_top, v_aft, v_shl), (v_top, v_shl, v_fwd),
        (v_bot, v_shr, v_fwd), (v_bot, v_aft, v_shr), (v_bot, v_shl, v_aft), (v_bot, v_fwd, v_shl),
    ):
        bm.faces.new(tri).material_index = 0

    # Swept angled wings (~0.38m total wingspan: -0.19m to +0.19m) with crisp center crease ridge!
    for side in (-1.0, 1.0):
        sh = v_shr if side > 0 else v_shl
        w_lead = bm.verts.new(t2b(side * 0.115, 0.055, 0.048))   # Mid leading crease
        w_trail = bm.verts.new(t2b(side * 0.105, 0.036, -0.058)) # Mid trailing crease
        w_tip = bm.verts.new(t2b(side * 0.192, 0.088, -0.022))   # Pointed swept wingtip!
        w_mid_b = bm.verts.new(t2b(side * 0.110, 0.036, 0.000))  # Underside thickness crease

        if side > 0:
            faces_w = (
                (sh, v_fwd, w_lead), (sh, w_lead, w_trail), (sh, w_trail, v_aft),
                (w_lead, w_tip, w_trail),
                # Underside facets for watertight crisp origami fold volume
                (v_bot, w_lead, v_fwd), (v_bot, w_mid_b, w_lead), (v_bot, w_trail, w_mid_b), (v_bot, v_aft, w_trail),
                (w_lead, w_mid_b, w_tip), (w_mid_b, w_trail, w_tip),
            )
        else:
            faces_w = (
                (sh, w_lead, v_fwd), (sh, w_trail, w_lead), (sh, v_aft, w_trail),
                (w_lead, w_trail, w_tip),
                (v_bot, v_fwd, w_lead), (v_bot, w_lead, w_mid_b), (v_bot, w_mid_b, w_trail), (v_bot, w_trail, v_aft),
                (w_lead, w_tip, w_mid_b), (w_mid_b, w_tip, w_trail),
            )
        for tri in faces_w:
            bm.faces.new(tri).material_index = 0

    # Slender ascending pleated neck + folded downward beak (+Z)
    n_l = bm.verts.new(t2b(-0.015, 0.012, 0.082))
    n_r = bm.verts.new(t2b(0.015, 0.012, 0.082))
    n_b = bm.verts.new(t2b(0.0, -0.026, 0.068))
    h_top = bm.verts.new(t2b(0.0, 0.148, 0.132))
    h_l = bm.verts.new(t2b(-0.010, 0.130, 0.128))
    h_r = bm.verts.new(t2b(0.010, 0.130, 0.128))
    beak = bm.verts.new(t2b(0.0, 0.118, 0.184))

    for tri in (
        (n_l, h_top, h_l), (n_l, v_fwd, h_top), (v_fwd, n_r, h_top), (n_r, h_r, h_top),
        (n_l, h_l, n_b), (n_b, h_l, h_r), (n_b, h_r, n_r),
        (h_top, h_r, beak), (h_top, beak, h_l), (h_l, beak, h_r),
    ):
        bm.faces.new(tri).material_index = 0

    # Upturned pointed origami tail (-Z)
    t_l = bm.verts.new(t2b(-0.015, 0.012, -0.082))
    t_r = bm.verts.new(t2b(0.015, 0.012, -0.082))
    t_b = bm.verts.new(t2b(0.0, -0.026, -0.068))
    t_tip = bm.verts.new(t2b(0.0, 0.142, -0.172))
    for tri in (
        (t_l, t_tip, v_aft), (v_aft, t_tip, t_r), (t_l, t_b, t_tip), (t_b, t_r, t_tip),
    ):
        bm.faces.new(tri).material_index = 0

    return _create_mesh_object(
        name=name,
        bm=bm,
        parent_empty=parent_empty,
        materials=[mat],
        location=t2b(*world_pos_t),
        rotation_z=yaw,
        smooth=False,  # Crisp razor-sharp folded origami facets!
        add_uv=False,
    )


def _build_collectible_cranes(
    layout: Optional[dict],
    groups: Dict[str, bpy.types.Object],
    mats: Dict[str, bpy.types.Material],
) -> List[bpy.types.Object]:
    """Pure Kyoto architectural cinema mode: omit floating game-pickup cranes (-8 draw calls)."""
    del layout, groups, mats
    return []


# ---------------------------------------------------------------------------
# 16. Watertight Collision Geometry (`Col_Japan_Floors`, `Col_Japan_Blockers`)
# ---------------------------------------------------------------------------

def _add_sloped_ramp_prism_t(
    bm: bmesh.types.BMesh,
    p_bot_t: Tuple[float, float, float],
    p_top_t: Tuple[float, float, float],
    width: float,
    lateral_axis: str,
    slab_thickness: float = 0.16,
) -> None:
    """Create a watertight closed 6-face sloped ramp prism with upward top face normals."""
    hw = 0.5 * width
    x0, y0, z0 = p_bot_t
    x1, y1, z1 = p_top_t
    if lateral_axis == "z":
        top_t = [(x0, y0, z0 - hw), (x0, y0, z0 + hw), (x1, y1, z1 + hw), (x1, y1, z1 - hw)]
    else:
        top_t = [(x0 - hw, y0, z0), (x0 + hw, y0, z0), (x1 + hw, y1, z1), (x1 - hw, y1, z1)]
    bot_t = [(px, py - slab_thickness, pz) for px, py, pz in top_t]
    tv = [bm.verts.new(t2b(*p)) for p in top_t]
    bv = [bm.verts.new(t2b(*p)) for p in bot_t]
    bm.faces.new((tv[0], tv[1], tv[2], tv[3])).material_index = 0
    bm.faces.new((bv[3], bv[2], bv[1], bv[0])).material_index = 0
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((bv[i], bv[j], tv[j], tv[i])).material_index = 0


def _build_colliders(
    groups: Dict[str, bpy.types.Object],
    mats: Dict[str, bpy.types.Material],
    boulder_blockers: Sequence[Tuple[float, float, float, float]],
    bamboo_blockers: Sequence[Tuple[float, float, float]],
    tree_blockers: Sequence[Tuple[float, float, float]],
) -> Tuple[List[bpy.types.Object], List[bpy.types.Object]]:
    """Build watertight low-poly `Col_Japan_Floors` & `Col_Japan_Blockers` meshes (0 non-manifold edges!)."""
    col_mat = mats["collider"]
    floor_objs: List[bpy.types.Object] = []
    blocker_objs: List[bpy.types.Object] = []

    # --- A. Walkable Floors (`Col_Japan_Floors`) ---
    # 1. Outer 36m x 34m ground floor (Y = 0.0) seamlessly joining cabin yard collider ([-7.85..+7.85, -7.35..+7.35])
    #    with zero gap at the coping curb, and cleanly cutting out Koi Pond water, Onsen water & Inari Terrace footprint!
    bm_fl = bmesh.new()
    # Clean non-overlapping floor rectangles covering X:[-17.8, +17.8], Z:[-16.8, +16.8]:
    # Note: keep a 3cm overlap with cabin's Col_Walkable at ±7.82 / ±7.32 so floor raycast never drops through curb!
    floor_rects = [
        # South Sanctuary (Torii Plaza, Vending Machine, Jizo) — Z: [7.32, 16.80]
        # Cut around south lobe of Koi Pond (X: [8.8, 15.4], Z: [7.32, 8.65])
        (-17.80, 8.80, 7.32, 16.80),
        (8.80, 15.40, 8.65, 16.80),
        (15.40, 17.80, 7.32, 16.80),

        # East Strip (between cabin X=7.82 and Koi Pond X=8.80, plus east shore behind pond X=15.40..17.80)
        (7.82, 8.80, 1.00, 7.32),
        (15.40, 17.80, 1.00, 7.32),

        # East-North Zen Garden & Stairs Approach — X: [7.82, 17.80], Z: [-8.40, 1.00]
        (7.82, 17.80, -8.40, 1.00),
        # East edge outside Inari Terrace (X: [16.40, 17.80], Z: [-16.80, -8.40])
        (16.40, 17.80, -16.80, -8.40),
        # Far North edge behind Inari Terrace (X: [6.80, 16.40], Z: [-16.80, -15.80])
        (6.80, 16.40, -16.80, -15.80),

        # North Central Scenic Rim (west of Inari Terrace) — X: [-10.80, 6.80], Z: [-16.80, -7.32]
        (-10.80, 6.80, -16.80, -7.32),
        # Gap between cabin North (Z=-7.32) and Inari Terrace South (Z=-8.40) for X: [6.80, 7.82]
        (6.80, 7.82, -8.40, -7.32),

        # North-West around Onsen Water Basin (cutout Onsen water core X: [-14.2, -11.0], Z: [-12.0, -9.6])
        (-17.80, -10.80, -16.80, -12.00),  # North & NW of Onsen (covers Crane #7 at [-14.2, -12.6]!)
        (-17.80, -14.20, -12.00, -9.60),   # West of Onsen
        (-17.80, -10.80, -9.60, -7.32),    # South of Onsen (SE entry!)
        (-11.00, -10.80, -12.00, -9.60),   # East edge sliver

        # West Sanctuary (Bamboo Grove + West Cabin Thresholds) — X: [-17.80, -7.82], Z: [-7.32, 7.32]
        (-17.80, -7.82, -7.32, 7.32),
    ]
    for fx0, fx1, fz0, fz1 in floor_rects:
        _add_box_t(bm_fl, (fx0, -0.22, fz0), (fx1, 0.0, fz1), mat_idx=0)

    # 2. Raised Inari Shrine Terrace Top Floor (exact Y = 0.60m, X: [6.80, 16.40], Z: [-15.80, -8.40])
    _add_box_t(bm_fl, (TERRACE_X_MIN, 0.36, TERRACE_Z_MIN), (TERRACE_X_MAX, TERRACE_TOP_Y, TERRACE_Z_MAX), mat_idx=0)

    floor_objs.append(
        _create_mesh_object(
            name="Col_Japan_Ground_Floors",
            bm=bm_fl,
            parent_empty=groups["Col_Japan_Floors"],
            materials=[col_mat],
            smooth=False,
            add_uv=False,
        )
    )

    # 3. Smooth Arched Taiko-bashi Bridge Walkable Ramp (`X=8.1..11.9, Z=4.0..5.6, Y=0.0->0.72->0.32`)
    bm_br = bmesh.new()
    n_rseg = 12
    rx_start, rx_end = 8.05, 11.95
    r_xs = [rx_start + (i / n_rseg) * (rx_end - rx_start) for i in range(n_rseg + 1)]
    r_ys = []
    for x in r_xs:
        if x <= BRIDGE_X_START:
            r_ys.append(0.0)
        elif x >= BRIDGE_X_END:
            r_ys.append(TEA_PAVILION_DECK_Y)
        else:
            r_ys.append(_eval_bridge_y(x, west_y=0.0, east_y=TEA_PAVILION_DECK_Y))

    # Extrude one watertight closed arched ramp ribbon across Z in [4.0, 5.6]
    z_a, z_b = 4.0, 5.6
    slab_t = 0.16
    top_a = [bm_br.verts.new(t2b(x, y, z_a)) for x, y in zip(r_xs, r_ys)]
    top_b = [bm_br.verts.new(t2b(x, y, z_b)) for x, y in zip(r_xs, r_ys)]
    bot_a = [bm_br.verts.new(t2b(x, y - slab_t, z_a)) for x, y in zip(r_xs, r_ys)]
    bot_b = [bm_br.verts.new(t2b(x, y - slab_t, z_b)) for x, y in zip(r_xs, r_ys)]

    for i in range(n_rseg):
        bm_br.faces.new((top_a[i], top_b[i], top_b[i + 1], top_a[i + 1])).material_index = 0
        bm_br.faces.new((bot_a[i], bot_a[i + 1], bot_b[i + 1], bot_b[i])).material_index = 0
        bm_br.faces.new((bot_a[i], top_a[i], top_a[i + 1], bot_a[i + 1])).material_index = 0
        bm_br.faces.new((bot_b[i], bot_b[i + 1], top_b[i + 1], top_b[i])).material_index = 0
    # Close West & East end caps cleanly
    bm_br.faces.new((bot_a[0], bot_b[0], top_b[0], top_a[0])).material_index = 0
    bm_br.faces.new((bot_a[-1], top_a[-1], top_b[-1], bot_b[-1])).material_index = 0

    floor_objs.append(
        _create_mesh_object(
            name="Col_Japan_Bridge_Ramp",
            bm=bm_br,
            parent_empty=groups["Col_Japan_Floors"],
            materials=[col_mat],
            smooth=False,
            add_uv=False,
        )
    )

    # 4. Inari Shrine Stone Staircase Ramps (Grand South Stairs + Scenic West Steps)
    bm_st = bmesh.new()
    # Grand staircase ramp: X: 10.8..13.6 (width 2.8m), Z: -6.5 -> -8.5, Y: 0.0 -> 0.60
    _add_sloped_ramp_prism_t(
        bm_st,
        p_bot_t=(12.2, 0.0, -6.5),
        p_top_t=(12.2, TERRACE_TOP_Y, -8.5),
        width=2.80,
        lateral_axis="x",
        slab_thickness=0.18,
    )
    # Scenic west terrace ramp: X: 5.65 -> 6.88, Z: -13.0..-11.6 (width 1.40m), Y: 0.0 -> 0.60
    _add_sloped_ramp_prism_t(
        bm_st,
        p_bot_t=(5.65, 0.0, -12.3),
        p_top_t=(6.88, TERRACE_TOP_Y, -12.3),
        width=1.40,
        lateral_axis="z",
        slab_thickness=0.18,
    )
    floor_objs.append(
        _create_mesh_object(
            name="Col_Japan_Stairs_Ramps",
            bm=bm_st,
            parent_empty=groups["Col_Japan_Floors"],
            materials=[col_mat],
            smooth=False,
            add_uv=False,
        )
    )

    # --- B. Invisible Blockers (`Col_Japan_Blockers`) ---
    # 1. Perimeter Cliff Boundary Walls at X = ±17.7, Z = ±16.7
    bm_perim = bmesh.new()
    wall_h = 2.6
    _add_box_t(bm_perim, (-18.10, -0.2, -17.10), (-17.70, wall_h, 17.10), mat_idx=0)  # West cliff
    _add_box_t(bm_perim, (17.70, -0.2, -17.10), (18.10, wall_h, 17.10), mat_idx=0)    # East cliff
    _add_box_t(bm_perim, (-17.70, -0.2, -17.10), (17.70, wall_h, -16.70), mat_idx=0)  # North cliff
    _add_box_t(bm_perim, (-17.70, -0.2, 16.70), (17.70, wall_h, 17.10), mat_idx=0)    # South cliff
    blocker_objs.append(
        _create_mesh_object(
            name="Col_Japan_Perimeter_Walls",
            bm=bm_perim,
            parent_empty=groups["Col_Japan_Blockers"],
            materials=[col_mat],
            smooth=False,
            add_uv=False,
        )
    )

    # 2. Feature Blockers: Koi Pond rim (bridge & Tea Pavilion openings clear!), Bridge side railings,
    #    Inari Terrace retaining walls (both staircases clear!), lanterns, boulders & tree trunks!
    bm_blk = bmesh.new()

    # Koi Pond Rim Guard Walls (prevent walking into deep water while leaving west bridge Z:3.9..5.7
    # AND cantilevered Tea Pavilion X:11.4..15.5, Z:3.2..7.2 completely open!)
    _add_box_t(bm_blk, (8.80, -0.2, 1.00), (15.40, 1.4, 1.28), mat_idx=0)   # Pond North rim
    _add_box_t(bm_blk, (8.80, -0.2, 8.32), (15.40, 1.4, 8.60), mat_idx=0)   # Pond South rim
    _add_box_t(bm_blk, (8.80, -0.2, 1.28), (9.08, 1.4, 3.85), mat_idx=0)    # Pond West-North rim
    _add_box_t(bm_blk, (8.80, -0.2, 5.75), (9.08, 1.4, 8.32), mat_idx=0)    # Pond West-South rim
    _add_box_t(bm_blk, (15.12, -0.2, 1.28), (15.40, 1.4, 3.20), mat_idx=0)  # Pond East-North rim
    _add_box_t(bm_blk, (15.12, -0.2, 7.20), (15.40, 1.4, 8.32), mat_idx=0)  # Pond East-South rim

    # Arched Bridge Side Railing Blockers (keep Z in [4.15, 5.45] completely open for smooth crossing!)
    _add_box_t(bm_blk, (8.20, 0.0, 3.88), (11.80, 1.95, 4.10), mat_idx=0)   # Bridge North railing
    _add_box_t(bm_blk, (8.20, 0.0, 5.50), (11.80, 1.95, 5.72), mat_idx=0)   # Bridge South railing

    # Inari Shrine Terrace Retaining Wall Blockers (leaving grand stairs X:10.8..13.6 & west steps Z:-13.0..-11.6 CLEAR!)
    _add_box_t(bm_blk, (6.72, -0.1, -8.56), (10.72, 1.45, -8.32), mat_idx=0)   # Terrace South-West wall
    _add_box_t(bm_blk, (13.68, -0.1, -8.56), (16.48, 1.45, -8.32), mat_idx=0)  # Terrace South-East wall
    _add_box_t(bm_blk, (6.72, -0.1, -11.55), (6.96, 1.45, -8.56), mat_idx=0)   # Terrace West-South wall
    _add_box_t(bm_blk, (6.72, -0.1, -15.88), (6.96, 1.45, -13.05), mat_idx=0)  # Terrace West-North wall
    _add_box_t(bm_blk, (6.72, -0.1, -15.88), (16.48, 1.45, -15.62), mat_idx=0) # Terrace North wall
    _add_box_t(bm_blk, (16.24, -0.1, -15.88), (16.48, 1.45, -8.32), mat_idx=0) # Terrace East wall
    # Staircase cheek wall guards
    _add_box_t(bm_blk, (10.42, -0.1, -8.45), (10.78, 1.15, -6.55), mat_idx=0)
    _add_box_t(bm_blk, (13.62, -0.1, -8.45), (13.98, 1.15, -6.55), mat_idx=0)

    # Path Yukimi Lantern base blockers (compact 0.44m boxes)
    for lx, ly, lz in PATH_LANTERN_POSITIONS:
        _add_box_t(bm_blk, (lx - 0.24, ly, lz - 0.24), (lx + 0.24, ly + 1.55, lz + 0.24), mat_idx=0)

    # Major Perimeter Boulders blockers
    for bx, by, bz, brad in boulder_blockers:
        r = max(0.32, min(0.85, brad))
        _add_box_t(bm_blk, (bx - r, by, bz - r), (bx + r, by + 1.35, bz + r), mat_idx=0)

    # Major Tree Trunks (2 Weeping Sakura + 6 Maple/Pine) blockers
    all_trunks: List[Tuple[float, float, float]] = [
        (-13.6, 0.0, 12.6),
        (15.8, TERRACE_TOP_Y, -9.8),
        *tree_blockers,
    ]
    for tx, ty, tz in all_trunks:
        _add_box_t(bm_blk, (tx - 0.34, ty, tz - 0.34), (tx + 0.34, ty + 2.2, tz + 0.34), mat_idx=0)

    # Bamboo Grove Outer Bank Blockers (strictly outside central walking corridor X:[-12.6..-10.6]!)
    for bmx, bmy, bmz in bamboo_blockers:
        _add_box_t(bm_blk, (bmx - 0.55, bmy, bmz - 0.75), (bmx + 0.55, bmy + 2.2, bmz + 0.75), mat_idx=0)

    blocker_objs.append(
        _create_mesh_object(
            name="Col_Japan_Feature_Blockers",
            bm=bm_blk,
            parent_empty=groups["Col_Japan_Blockers"],
            materials=[col_mat],
            smooth=False,
            add_uv=False,
        )
    )

    return floor_objs, blocker_objs


# ---------------------------------------------------------------------------
# Public Entry Point
# ---------------------------------------------------------------------------

def _mesh_tri_count(obj: bpy.types.Object) -> int:
    if obj.type != "MESH" or obj.data is None:
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def build_japan_terrain(
    layout: dict | None,
    groups: dict[str, bpy.types.Object],
) -> dict:
    """Build all Japanese Sanctuary terrain, water, bridge, foliage, koi, cranes & colliders."""
    required_groups = (
        "Japan_Static",
        "Japan_Foliage",
        "Japan_Emissive",
        "Japan_Water",
        "Japan_Dynamic",
        "Col_Japan_Floors",
        "Col_Japan_Blockers",
    )
    for gname in required_groups:
        if gname not in groups or groups[gname] is None:
            emp = bpy.data.objects.new(gname, None)
            emp.empty_display_type = "PLAIN_AXES"
            bpy.context.scene.collection.objects.link(emp)
            groups[gname] = emp

    mats, atlas_img = _build_materials()
    created_objs: List[bpy.types.Object] = []

    # 1. Outer 36m x 34m Plinth, Inner Cutout Curb, Stone Thresholds & Mossy Ground
    plinth_obj = _build_estate_plinth_and_curbs(groups, mats)
    ground_obj = _build_mossy_ground(groups, mats)
    stones_obj = _build_stepping_stone_loop(groups, mats)
    boulders_obj, boulder_blockers = _build_perimeter_boulders(groups, mats)
    lanterns_obj, lantern_emissives = _build_path_lanterns(groups, mats)
    created_objs.extend([plinth_obj, ground_obj, stones_obj, boulders_obj, lanterns_obj, *lantern_emissives])

    # 2. Raised NE Inari Shrine Terrace & Walkable Stairs
    terrace_obj = _build_inari_terrace_and_stairs(groups, mats)
    created_objs.append(terrace_obj)

    # 3. Karesansui Zen Raked Gravel Garden (`Mat_JP_Sanctuary_Art`) & 3 Iwakura Standing Stones
    zen_obj, zen_gravel_obj = _build_zen_gravel_garden(groups, mats)
    created_objs.extend([zen_obj, zen_gravel_obj])

    # 4. Sunken Koi Pond, Water Plane, Lotus Pads/Blossoms, Arched Bridge & 5 Koi Fish
    pond_basin, pond_water, pond_lotus = _build_koi_pond_and_lotus(groups, mats)
    bridge_obj = _build_taiko_bashi_bridge(groups, mats)
    koi_objs = _build_swimming_koi_fish(groups, mats)
    created_objs.extend([pond_basin, pond_water, pond_lotus, bridge_obj, *koi_objs])

    # 5. Arashiyama Moso Bamboo Grove, 2 Weeping Sakura & 6 Maple/Black Pine Trees
    bamboo_culms, bamboo_leaves, bamboo_blockers = _build_bamboo_grove(groups, mats)
    sakura_sw_tr, sakura_sw_bl = _build_weeping_sakura_tree(
        "Weeping_Sakura_SW", (-13.6, 0.0, 12.6), (0.85, -0.55), seed=1501, groups=groups, mats=mats
    )
    sakura_ne_tr, sakura_ne_bl = _build_weeping_sakura_tree(
        "Weeping_Sakura_NE", (15.8, TERRACE_TOP_Y, -9.8), (-0.75, -0.65), seed=1607, groups=groups, mats=mats
    )
    perim_trunks, maple_fol, pine_fol, tree_blockers = _build_perimeter_maple_and_pine_trees(groups, mats)
    created_objs.extend([
        bamboo_culms, bamboo_leaves,
        sakura_sw_tr, sakura_sw_bl,
        sakura_ne_tr, sakura_ne_bl,
        perim_trunks, maple_fol, pine_fol,
    ])

    # 6. 8 Glowing Origami Paper Cranes
    crane_objs = _build_collectible_cranes(layout, groups, mats)
    created_objs.extend(crane_objs)

    # 7. Watertight Collision Geometry (`Col_Japan_Floors`, `Col_Japan_Blockers`)
    col_floors, col_blockers = _build_colliders(
        groups, mats, boulder_blockers, bamboo_blockers, tree_blockers
    )
    created_objs.extend([*col_floors, *col_blockers])

    # Collect per-object & total triangle metrics
    tri_by_obj = {o.name: _mesh_tri_count(o) for o in created_objs}
    total_tris = sum(tri_by_obj.values())

    return {
        "objects": [o.name for o in created_objs],
        "koi_names": [o.name for o in koi_objs],
        "crane_names": [o.name for o in crane_objs],
        "lantern_emissive_names": [o.name for o in lantern_emissives],
        "water_name": pond_water.name,
        "bridge_name": bridge_obj.name,
        "atlas_name": atlas_img.name,
        "material_count": len(mats),
        "total_tris": total_tris,
        "tris_by_object": tri_by_obj,
    }


# ---------------------------------------------------------------------------
# Standalone Smoke Verification (`blender --background --factory-startup`)
# ---------------------------------------------------------------------------

def _run_standalone_verification() -> None:
    """Comprehensive standalone build & geometry/material/cutout/manifold verification."""
    # Clear default startup cube/light/camera
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    group_names = (
        "Japan_Static",
        "Japan_Foliage",
        "Japan_Emissive",
        "Japan_Water",
        "Japan_Dynamic",
        "Col_Japan_Floors",
        "Col_Japan_Blockers",
    )
    groups: Dict[str, bpy.types.Object] = {}
    for gname in group_names:
        emp = bpy.data.objects.new(gname, None)
        emp.empty_display_type = "PLAIN_AXES"
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    report = build_japan_terrain(None, groups)
    bpy.context.view_layer.update()

    # 1. Verify required objects exist
    required_names = [
        "Japan_Estate_Plinth",
        "Japan_Moss_Ground",
        "Japan_Stepping_Stones",
        "Japan_Perimeter_Boulders",
        "Japan_Path_Lanterns",
        "Japan_Inari_Terrace",
        "Japan_Zen_Garden",
        "Japan_Zen_Gravel_Art",
        "Japan_Koi_Pond_Basin",
        "Japan_Koi_Pond_Water",
        "Japan_Koi_Lotus",
        "Japan_Arch_Bridge",
        "Japan_Bamboo_Culms",
        "Japan_Bamboo_Foliage",
        "Weeping_Sakura_SW",
        "Weeping_Sakura_NE",
        "Japan_Maple_Foliage",
        "Japan_Pine_Foliage",
        *(f"Koi_Fish_{i}" for i in range(5)),
        *(f"Emissive_JP_Lantern_Path_{i}" for i in range(7)),
    ]
    missing = [n for n in required_names if bpy.data.objects.get(n) is None]
    assert not missing, f"Missing required objects: {missing}"

    # 2. Verify STRICT central cutout on ALL visible objects ([-8.02..+8.02, -7.52..+7.52] in Three.js!)
    cutout_violations: List[str] = []
    for obj in bpy.data.objects:
        if obj.type != "MESH":
            continue
        if obj.parent and obj.parent.name in ("Col_Japan_Floors", "Col_Japan_Blockers"):
            continue
        mw = obj.matrix_world
        for v in obj.data.vertices:
            wp = mw @ v.co
            tx, tz = wp.x, -wp.y
            if abs(tx) < CUTOUT_X_MAX - 1e-4 and abs(tz) < CUTOUT_Z_MAX - 1e-4:
                cutout_violations.append(f"{obj.name}@({tx:.3f},{wp.z:.3f},{tz:.3f})")
                break
    assert not cutout_violations, f"Central cutout violations: {cutout_violations}"

    # 3. Verify pure lightweight Principled BSDF materials (NO Coat/Sheen/custom Specular!)
    mat_violations: List[str] = []
    for mat in bpy.data.materials:
        if mat.node_tree is None:
            continue
        for node in mat.node_tree.nodes:
            if node.type == "BSDF_PRINCIPLED":
                if "Coat Weight" in node.inputs and node.inputs["Coat Weight"].default_value > 1e-5:
                    mat_violations.append(f"{mat.name}:CoatWeight={node.inputs['Coat Weight'].default_value}")
                if "Sheen Weight" in node.inputs and node.inputs["Sheen Weight"].default_value > 1e-5:
                    mat_violations.append(f"{mat.name}:SheenWeight={node.inputs['Sheen Weight'].default_value}")
                if "Specular IOR Level" in node.inputs and abs(node.inputs["Specular IOR Level"].default_value - 0.5) > 1e-5:
                    mat_violations.append(f"{mat.name}:Specular={node.inputs['Specular IOR Level'].default_value}")
    assert not mat_violations, f"Lightweight material violations: {mat_violations}"

    # 4. Verify Japan_Koi_Pond_Water UV0 & Y height
    w_obj = bpy.data.objects["Japan_Koi_Pond_Water"]
    assert len(w_obj.data.uv_layers) >= 1, "Japan_Koi_Pond_Water missing UV0"
    w_ys = [v.co.z for v in w_obj.data.vertices]
    assert abs(min(w_ys) - POND_WATER_Y) < 1e-4 and abs(max(w_ys) - POND_WATER_Y) < 1e-4, f"Water Y mismatch: {w_ys[:4]}"

    # 5. Verify floating game-pickup cranes are omitted for pure Kyoto cinema mode
    assert len(report["crane_names"]) == 0, f"Expected 0 floating game cranes, got {report['crane_names']}"
    g_obj = bpy.data.objects["Japan_Zen_Gravel_Art"]
    assert g_obj.data.materials[0].name == "Mat_JP_Sanctuary_Art"
    assert len(g_obj.data.color_attributes) == 0, "Japan_Zen_Gravel_Art must not carry COLOR_0"

    # 6. Verify 5 Koi Fish local origin centering & length (~0.42m along +Z Three.js / -Y Blender)
    for idx in range(5):
        k_obj = bpy.data.objects[f"Koi_Fish_{idx}"]
        zs_three = [-v.co.y for v in k_obj.data.vertices]
        length_z = max(zs_three) - min(zs_three)
        assert 0.36 <= length_z <= 0.48, f"Koi {idx} length out of range: {length_z:.3f}m"

    # 7. Verify watertight colliders (0 non-manifold edges on ALL Col_Japan_Floors & Col_Japan_Blockers)
    for col_group_name in ("Col_Japan_Floors", "Col_Japan_Blockers"):
        children = [o for o in bpy.data.objects if o.parent and o.parent.name == col_group_name]
        assert len(children) >= 1, f"{col_group_name} has no meshes"
        for c_obj in children:
            bm_chk = bmesh.new()
            bm_chk.from_mesh(c_obj.data)
            non_manifold = sum(1 for e in bm_chk.edges if not e.is_manifold)
            bm_chk.free()
            assert non_manifold == 0, f"{c_obj.name} has {non_manifold} non-manifold edges!"

    # 8. Verify triangle count budget (target ~32,000-48,000, strict ceiling <= 50,000)
    total_tris = report["total_tris"]
    print(f"[build_japan_terrain] VERIFIED OK | total_tris={total_tris:,} | materials={report['material_count']}")
    for k, v in sorted(report["tris_by_object"].items(), key=lambda kv: -kv[1]):
        print(f"  - {k:32s}: {v:6,d} tris")
    assert 30000 <= total_tris <= 50000, f"Total tris {total_tris} outside target range [30000..50000]"


if __name__ == "__main__":
    _run_standalone_verification()
