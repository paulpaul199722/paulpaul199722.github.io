#!/usr/bin/env python3
"""Procedural 512x512 100% seamless PBR stone texture generator for Nordic Cabin (Wave 3B w60-pbr-04).

Generates two cinematic, strictly periodic (toroidal) 512x512 architectural stone PBR sets
with band-limited mineral detail (zero high-frequency white-noise speckle for lean WebP):

1. Split-Face Basalt Stone (Nordic fireplace & chimney masonry):
   - Cabin_BasaltStone_Albedo.png    (512x512 RGB sRGB, #25272b-#41444a volcanic charcoal cleft strata,
                                      subtle staggered dry-stack shadow joints, fine crystalline quartz flecks)
   - Cabin_BasaltStone_Roughness.png (512x512 Linear Grayscale, 0.74-0.82 mineral grains & cleaved facets,
                                      0.90-0.96 deep cleft fractures & joints)

2. Honed Roman Travertine (architectural slabs, trays, lamp base, bistro table):
   - Cabin_Travertine_Albedo.png     (512x512 RGB sRGB, #c7beb0-#dfd8cc warm ivory/camel sedimentary
                                      vein-cut flow + organic lacy elongated travertine pores)
   - Cabin_Travertine_Roughness.png  (512x512 Linear Grayscale, 0.36-0.46 silky honed face,
                                      0.64-0.82 rough matte elongated cavity interiors)

Zero third-party dependencies beyond NumPy (writes standards-compliant PNGs via stdlib zlib/struct).
"""

from __future__ import annotations

import argparse
import struct
import zlib
from pathlib import Path
from typing import Sequence, Tuple

import numpy as np

OUT_DIR = Path(__file__).resolve().parent
TEX_SIZE = 512


# ---------------------------------------------------------------------------
# Pure-Stdlib Deterministic PNG Writer (RGB sRGB & Grayscale Linear)
# ---------------------------------------------------------------------------


def _png_chunk(tag: bytes, data: bytes) -> bytes:
    crc = zlib.crc32(tag + data) & 0xFFFFFFFF
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)


def write_png(path: Path, arr: np.ndarray, is_srgb: bool) -> None:
    """Write an 8-bit RGB (H,W,3) or Grayscale (H,W) uint8 array as a standards-compliant PNG."""
    if arr.dtype != np.uint8:
        raise ValueError(f"Expected uint8 array, got {arr.dtype}")

    if arr.ndim == 2:
        h, w = arr.shape
        color_type = 0  # Grayscale
        flat = arr
    elif arr.ndim == 3 and arr.shape[2] == 3:
        h, w, _ = arr.shape
        color_type = 2  # Truecolor RGB
        flat = arr.reshape(h, w * 3)
    else:
        raise ValueError(f"Unsupported PNG array shape: {arr.shape}")

    # PNG Up filter (type 2) compresses smooth/band-limited textures compactly in pure NumPy
    up = np.empty((h, flat.shape[1] + 1), dtype=np.uint8)
    up[:, 0] = 2
    up[0, 1:] = flat[0]
    up[1:, 1:] = (flat[1:].astype(np.int16) - flat[:-1].astype(np.int16)) & 0xFF
    compressed = zlib.compress(up.tobytes(), level=9)

    ihdr = struct.pack(">IIBBBBB", w, h, 8, color_type, 0, 0, 0)
    chunks = [b"\x89PNG\r\n\x1a\n", _png_chunk(b"IHDR", ihdr)]
    if is_srgb:
        chunks.append(_png_chunk(b"sRGB", b"\x00"))
    chunks.append(_png_chunk(b"IDAT", compressed))
    chunks.append(_png_chunk(b"IEND", b""))

    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(b"".join(chunks))


# ---------------------------------------------------------------------------
# Strictly Periodic (Toroidal) Procedural Noise & Relief Primitives
# ---------------------------------------------------------------------------


def _fade(t: np.ndarray) -> np.ndarray:
    return t * t * t * (t * (t * 6.0 - 15.0) + 10.0)


def _smoothstep(e0: float | np.ndarray, e1: float | np.ndarray, x: np.ndarray) -> np.ndarray:
    denom = np.maximum(np.asarray(e1, dtype=np.float32) - np.asarray(e0, dtype=np.float32), 1e-6)
    t = np.clip((x - e0) / denom, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def periodic_perlin(
    h: int,
    w: int,
    nx: int,
    ny: int,
    rng: np.random.Generator,
) -> np.ndarray:
    """Exact C2-continuous toroidal 2D gradient Perlin noise in [-1, 1]."""
    angles = rng.uniform(0.0, 2.0 * np.pi, size=(ny, nx)).astype(np.float32)
    gx = np.cos(angles)
    gy = np.sin(angles)

    u = (np.arange(w, dtype=np.float32) / w) * nx
    v = (np.arange(h, dtype=np.float32) / h) * ny

    x0 = np.floor(u).astype(np.int32) % nx
    x1 = (x0 + 1) % nx
    y0 = np.floor(v).astype(np.int32) % ny
    y1 = (y0 + 1) % ny

    xf = (u - np.floor(u))[None, :]
    yf = (v - np.floor(v))[:, None]

    sf_x = _fade(xf)
    sf_y = _fade(yf)

    d00 = gx[y0[:, None], x0[None, :]] * xf + gy[y0[:, None], x0[None, :]] * yf
    d10 = gx[y0[:, None], x1[None, :]] * (xf - 1.0) + gy[y0[:, None], x1[None, :]] * yf
    d01 = gx[y1[:, None], x0[None, :]] * xf + gy[y1[:, None], x0[None, :]] * (yf - 1.0)
    d11 = gx[y1[:, None], x1[None, :]] * (xf - 1.0) + gy[y1[:, None], x1[None, :]] * (yf - 1.0)

    nx0 = d00 + sf_x * (d10 - d00)
    nx1 = d01 + sf_x * (d11 - d01)
    val = nx0 + sf_y * (nx1 - nx0)
    return np.clip(val * 1.4142135, -1.0, 1.0)


def periodic_fbm(
    h: int,
    w: int,
    octaves: Sequence[Tuple[int, int, float]],
    rng: np.random.Generator,
    ridged: bool = False,
    ridge_power: float = 1.6,
) -> np.ndarray:
    """Periodic multi-octave Perlin FBM (standard or ridged), normalized cleanly to [0, 1]."""
    acc = np.zeros((h, w), dtype=np.float32)
    w_sum = 0.0
    for nx, ny, wt in octaves:
        n = periodic_perlin(h, w, nx, ny, rng)
        if ridged:
            n = (1.0 - np.abs(n)) ** ridge_power
        else:
            n = 0.5 + 0.5 * n
        acc += wt * n
        w_sum += wt
    out = acc / max(w_sum, 1e-6)
    lo, hi = float(out.min()), float(out.max())
    if hi - lo > 1e-6:
        out = (out - lo) / (hi - lo)
    return out.astype(np.float32)


def periodic_fft_band_noise(
    h: int,
    w: int,
    k_min: float,
    k_max: float,
    beta: float,
    rng: np.random.Generator,
    aniso_x: float = 1.0,
    aniso_y: float = 1.0,
) -> np.ndarray:
    """C-infinity periodic band-limited anisotropic noise in [0, 1] via rFFT2.

    Zero spectral energy above k_max prevents high-frequency white-noise speckle
    and keeps WebP compression lightweight.
    """
    ky = np.fft.fftfreq(h, d=1.0 / h)[:, None]
    kx = np.fft.rfftfreq(w, d=1.0 / w)[None, :]
    kr = np.sqrt((kx / aniso_x) ** 2 + (ky / aniso_y) ** 2)

    low_pass = 1.0 - _smoothstep(k_max * 0.68, k_max, kr)
    high_pass = _smoothstep(max(0.5, k_min * 0.60), max(1.0, k_min * 1.15), kr)
    amp = low_pass * high_pass * np.power(np.maximum(kr, 1.0), -beta)
    amp[0, 0] = 0.0

    phase = rng.uniform(0.0, 2.0 * np.pi, size=kr.shape)
    spec = amp * (np.cos(phase) + 1j * np.sin(phase))
    field = np.fft.irfft2(spec, s=(h, w)).astype(np.float32)
    std = float(field.std())
    if std > 1e-6:
        field = field / (std * 2.8)
    return np.clip(0.5 + field * 0.5, 0.0, 1.0).astype(np.float32)


def periodic_blur(field: np.ndarray, sigma_x: float, sigma_y: float | None = None) -> np.ndarray:
    """Exact toroidal Gaussian blur via rFFT2 (100% periodic, zero edge seam)."""
    if sigma_y is None:
        sigma_y = sigma_x
    h, w = field.shape
    ky = np.fft.fftfreq(h)[:, None]
    kx = np.fft.rfftfreq(w)[None, :]
    kernel = np.exp(-2.0 * (np.pi ** 2) * ((kx * sigma_x) ** 2 + (ky * sigma_y) ** 2))
    return np.fft.irfft2(np.fft.rfft2(field) * kernel, s=(h, w)).astype(np.float32)


def warp_periodic_bicubic(field: np.ndarray, du: np.ndarray, dv: np.ndarray) -> np.ndarray:
    """Sample periodic 2D field at (u + du, v + dv) mod 1 using Catmull-Rom bicubic wrap."""
    h, w = field.shape
    x = (np.arange(w, dtype=np.float32)[None, :] + du * w) % w
    y = (np.arange(h, dtype=np.float32)[:, None] + dv * h) % h

    ix = np.floor(x).astype(np.int32)
    iy = np.floor(y).astype(np.int32)
    fx = x - ix
    fy = y - iy

    fx2 = fx * fx
    fx3 = fx2 * fx
    wx = (
        -0.5 * fx3 + fx2 - 0.5 * fx,
        1.5 * fx3 - 2.5 * fx2 + 1.0,
        -1.5 * fx3 + 2.0 * fx2 + 0.5 * fx,
        0.5 * fx3 - 0.5 * fx2,
    )
    fy2 = fy * fy
    fy3 = fy2 * fy
    wy = (
        -0.5 * fy3 + fy2 - 0.5 * fy,
        1.5 * fy3 - 2.5 * fy2 + 1.0,
        -1.5 * fy3 + 2.0 * fy2 + 0.5 * fy,
        0.5 * fy3 - 0.5 * fy2,
    )

    out = np.zeros((h, w), dtype=np.float32)
    xs = [(ix + dx) % w for dx in (-1, 0, 1, 2)]
    ys = [(iy + dy) % h for dy in (-1, 0, 1, 2)]
    for j in range(4):
        row = np.zeros((h, w), dtype=np.float32)
        yj = ys[j]
        for i in range(4):
            row += wx[i] * field[yj, xs[i]]
        out += wy[j] * row
    return out


def periodic_worley(
    h: int,
    w: int,
    nx: int,
    ny: int,
    rng: np.random.Generator,
    jitter: float = 0.84,
    u_field: np.ndarray | None = None,
    v_field: np.ndarray | None = None,
    metric_scale_y: float = 1.0,
) -> Tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """Toroidal 2D Worley/Voronoi noise on [0,1)^2 returning (f1, f2, edge=f2-f1, cell_rand)."""
    if u_field is None or v_field is None:
        u = np.arange(w, dtype=np.float32) / w
        v = np.arange(h, dtype=np.float32) / h
        uu = np.broadcast_to(u[None, :], (h, w))
        vv = np.broadcast_to(v[:, None], (h, w))
    else:
        uu = u_field % 1.0
        vv = v_field % 1.0

    pad = 0.5 * (1.0 - jitter)
    px = rng.uniform(pad, 1.0 - pad, size=(ny, nx)).astype(np.float32)
    py = rng.uniform(pad, 1.0 - pad, size=(ny, nx)).astype(np.float32)
    cell_val = rng.uniform(0.0, 1.0, size=(ny, nx)).astype(np.float32)

    gu = uu * nx
    gv = vv * ny
    ix = np.floor(gu).astype(np.int32) % nx
    iy = np.floor(gv).astype(np.int32) % ny
    fx = gu - np.floor(gu)
    fy = gv - np.floor(gv)

    d1 = np.full((h, w), 1e6, dtype=np.float32)
    d2 = np.full((h, w), 1e6, dtype=np.float32)
    best_val = np.zeros((h, w), dtype=np.float32)

    for oy in (-1, 0, 1):
        cy = (iy + oy) % ny
        for ox in (-1, 0, 1):
            cx = (ix + ox) % nx
            dx = (ox + px[cy, cx]) - fx
            dy = ((oy + py[cy, cx]) - fy) * metric_scale_y
            dist = np.sqrt(dx * dx + dy * dy)
            closer = dist < d1
            mid = (~closer) & (dist < d2)
            d2 = np.where(closer, d1, np.where(mid, dist, d2))
            d1 = np.where(closer, dist, d1)
            best_val = np.where(closer, cell_val[cy, cx], best_val)

    return d1, d2, d2 - d1, best_val


def _hex_to_srgb(h_str: str) -> np.ndarray:
    h_str = h_str.lstrip("#")
    return np.array(
        [int(h_str[0:2], 16), int(h_str[2:4], 16), int(h_str[4:6], 16)],
        dtype=np.float32,
    ) / 255.0


# ---------------------------------------------------------------------------
# 1. Split-Face Volcanic Basalt Stone (Cabin_BasaltStone_{Albedo,Roughness})
# ---------------------------------------------------------------------------


def generate_basalt_stone(size: int = TEX_SIZE, seed: int = 4041) -> Tuple[np.ndarray, np.ndarray, dict]:
    """Generate 512x512 seamless architectural split-face volcanic basalt masonry PBR maps."""
    rng = np.random.default_rng(seed)
    h = w = size
    u_lin = np.arange(w, dtype=np.float32) / w
    v_lin = np.arange(h, dtype=np.float32) / h
    uu, vv = np.meshgrid(u_lin, v_lin)

    # --- A. Architectural Dry-Stack Split-Face Basalt Ashlar Courses (6 organic courses) ---
    course_weights = np.array([1.08, 0.90, 1.14, 0.92, 1.06, 0.90], dtype=np.float32)
    course_heights = course_weights / course_weights.sum()
    course_edges = np.concatenate(([0.0], np.cumsum(course_heights)))

    # Hand-chiseled rocky edge warp (organic cleft profiles, zero ruler-straight lines)
    chisel_h = (
        0.0056 * periodic_perlin(h, w, 5, 4, rng)
        + 0.0028 * periodic_perlin(h, w, 12, 8, rng)
        + 0.0014 * periodic_perlin(h, w, 26, 16, rng)
    )
    chisel_v = (
        0.0044 * periodic_perlin(h, w, 4, 7, rng)
        + 0.0020 * periodic_perlin(h, w, 10, 16, rng)
        + 0.0009 * periodic_perlin(h, w, 22, 32, rng)
    )
    # Shift course origin off y=0 so the wrap border slices cleanly through solid basalt stone
    vv_j = (vv + 0.085 + chisel_h) % 1.0
    uu_j = (uu + chisel_v) % 1.0

    course_id = np.zeros((h, w), dtype=np.int32)
    dist_h_joint = np.ones((h, w), dtype=np.float32)
    course_local_v = np.zeros((h, w), dtype=np.float32)

    for c in range(len(course_heights)):
        y0, y1 = float(course_edges[c]), float(course_edges[c + 1])
        mask = (vv_j >= y0) & (vv_j < y1)
        course_id = np.where(mask, c, course_id)
        course_local_v = np.where(mask, (vv_j - y0) / max(y1 - y0, 1e-6), course_local_v)
        dist_h_joint = np.where(mask, np.minimum(np.abs(vv_j - y0), np.abs(y1 - vv_j)), dist_h_joint)

    # Irregular staggered dry-stack ashlar blocks (2-3 blocks/course, wrapping seamlessly across u=0)
    course_blocks = [
        [0.05, 0.44, 0.77],
        [0.21, 0.65],
        [0.09, 0.39, 0.72],
        [0.26, 0.59, 0.89],
        [0.14, 0.54],
        [0.02, 0.34, 0.68],
    ]

    block_id = np.zeros((h, w), dtype=np.int32)
    dist_v_joint = np.ones((h, w), dtype=np.float32)
    block_offset = 0
    block_meta: list[Tuple[float, float, float, float, float]] = []

    for c, starts in enumerate(course_blocks):
        c_mask = course_id == c
        starts_sorted = sorted(starts)
        nb = len(starts_sorted)
        for b in range(nb):
            s0 = starts_sorted[b]
            s1 = starts_sorted[(b + 1) % nb]
            if s1 > s0:
                b_mask = c_mask & (uu_j >= s0) & (uu_j < s1)
                d0 = uu_j - s0
                d1 = s1 - uu_j
            else:
                b_mask = c_mask & ((uu_j >= s0) | (uu_j < s1))
                d0 = np.where(uu_j >= s0, uu_j - s0, uu_j + (1.0 - s0))
                d1 = np.where(uu_j < s1, s1 - uu_j, (1.0 - uu_j) + s1)
            bid = block_offset + b
            block_id = np.where(b_mask, bid, block_id)
            dist_v_joint = np.where(b_mask, np.minimum(d0, d1), dist_v_joint)

            tone = float(rng.uniform(-0.11, 0.11))
            warmth = float(rng.uniform(-1.0, 1.0))
            ph_u = float(rng.uniform(0.0, 1.0))
            ph_v = float(rng.uniform(0.0, 1.0))
            protrude = float(rng.uniform(-0.24, 0.24))
            block_meta.append((tone, warmth, ph_u, ph_v, protrude))
        block_offset += nb

    meta_arr = np.array(block_meta, dtype=np.float32)
    blk_tone = meta_arr[block_id, 0]
    blk_warm = meta_arr[block_id, 1]
    blk_ph_u = meta_arr[block_id, 2]
    blk_ph_v = meta_arr[block_id, 3]
    blk_protrude = meta_arr[block_id, 4]

    # --- B. Sculptural Layered Cleft Basalt Strata & Split-Face Fracture Relief ---
    warp_u = (
        0.046 * periodic_perlin(h, w, 3, 4, rng)
        + 0.020 * periodic_perlin(h, w, 8, 10, rng)
        + 0.008 * periodic_perlin(h, w, 18, 20, rng)
    )
    warp_v = (
        0.034 * periodic_perlin(h, w, 4, 5, rng)
        + 0.015 * periodic_perlin(h, w, 10, 12, rng)
        + 0.006 * periodic_perlin(h, w, 22, 24, rng)
    )
    ru = (uu + blk_ph_u + warp_u) % 1.0
    rv = (vv + blk_ph_v + warp_v) % 1.0

    # 1. Strong horizontal lamellar basalt cleavage strata (chiseled volcanic shelves)
    strata_raw = periodic_fbm(
        h, w,
        [(2, 7, 0.36), (4, 16, 0.30), (8, 32, 0.22), (16, 56, 0.12)],
        rng,
        ridged=False,
    )
    strata_val = warp_periodic_bicubic(strata_raw, blk_ph_u + warp_u, blk_ph_v + warp_v)

    # Stepped conchoidal cleavage ledges (sharp stepped rock flakes characteristic of cleft basalt)
    k_step = 7.5
    strata_terrace = strata_val + 0.62 * np.sin(2.0 * np.pi * k_step * strata_val) / (2.0 * np.pi * k_step)
    strata_terrace = np.clip(strata_terrace, 0.0, 1.0)

    # 2. Angular split-face rock cleavage facets (domain-warped anisotropic Voronoi ledges)
    _, _, w1_edge, w1_cell = periodic_worley(
        h, w, nx=5, ny=15, rng=rng, jitter=0.84, u_field=ru, v_field=rv, metric_scale_y=0.90
    )
    _, _, w2_edge, w2_cell = periodic_worley(
        h, w, nx=11, ny=28, rng=rng, jitter=0.82, u_field=ru, v_field=rv, metric_scale_y=0.98
    )
    facet_plane = periodic_blur(0.60 * w1_cell + 0.40 * w2_cell, 1.25)

    # Sharp internal geological cleft fractures (delamination cracks & split ledges)
    ridge_raw = periodic_fbm(
        h, w,
        [(3, 11, 0.44), (6, 24, 0.34), (14, 46, 0.22)],
        rng,
        ridged=True,
        ridge_power=2.6,
    )
    ridge_val = warp_periodic_bicubic(ridge_raw, blk_ph_u + warp_u * 0.75, blk_ph_v + warp_v * 0.75)

    cleft_ridge = _smoothstep(0.58, 0.92, ridge_val)
    cleft_edge1 = (1.0 - _smoothstep(0.010, 0.095, w1_edge)) * _smoothstep(0.25, 0.80, strata_val)
    cleft_edge2 = (1.0 - _smoothstep(0.008, 0.072, w2_edge)) * 0.68

    # 3. Tactile Aphanitic Volcanic Stone Micro-Grain (strictly band-limited, ZERO white noise!)
    rock_coarse = periodic_fft_band_noise(h, w, k_min=8.0, k_max=32.0, beta=0.75, rng=rng, aniso_x=1.45, aniso_y=0.78)
    rock_med = periodic_fft_band_noise(h, w, k_min=18.0, k_max=64.0, beta=0.58, rng=rng, aniso_x=1.25, aniso_y=0.88)
    rock_fine = periodic_fft_band_noise(h, w, k_min=40.0, k_max=104.0, beta=0.45, rng=rng, aniso_x=1.0, aniso_y=1.0)
    rock_coarse_b = warp_periodic_bicubic(rock_coarse, blk_ph_u, blk_ph_v)
    rock_med_b = warp_periodic_bicubic(rock_med, blk_ph_u, blk_ph_v)
    rock_fine_b = warp_periodic_bicubic(rock_fine, blk_ph_u, blk_ph_v)
    macro_weather = periodic_fbm(h, w, [(2, 2, 0.55), (4, 4, 0.30), (8, 8, 0.15)], rng)

    # --- C. Tight Architectural Dry-Stack Stone Seams & Chipped Chisel Chamfers ---
    # Horizontal courses carry natural recessed ledger shadows; vertical end-joints stay hairline-tight!
    edge_chip = (rock_coarse_b - 0.5) * 0.0036 + (cleft_ridge - 0.5) * 0.0020
    h_joint_core = 1.0 - _smoothstep(0.0010, 0.0038 + np.maximum(edge_chip, -0.0008), dist_h_joint)
    v_joint_core = 1.0 - _smoothstep(0.0006, 0.0024 + np.maximum(edge_chip * 0.7, -0.0005), dist_v_joint)
    joint_core = np.maximum(h_joint_core, v_joint_core * 0.78)

    chamfer_h = _smoothstep(0.0020, 0.020, dist_h_joint)
    chamfer_v = _smoothstep(0.0014, 0.011, dist_v_joint)
    block_chamfer = chamfer_h * (0.35 + 0.65 * chamfer_v)

    # Soft shadow cast immediately under upper split-face course overhang
    under_ledge_ao = (
        _smoothstep(0.0, 0.018, course_local_v)
        * (1.0 - _smoothstep(0.018, 0.15, course_local_v))
        * (0.44 + 0.34 * np.clip(-blk_protrude, 0.0, 0.25) * 4.0)
    )

    # --- D. Unified Sculptural Split-Face Height, Curvature & Cavity AO ---
    internal_cleft = np.clip(
        0.66 * cleft_ridge + 0.52 * cleft_edge1 + 0.34 * cleft_edge2,
        0.0,
        1.0,
    )
    internal_cleft = periodic_blur(internal_cleft, 0.52)

    rock_height = (
        0.50
        + 0.30 * (strata_terrace - 0.5)
        + 0.22 * (facet_plane - 0.5)
        + 0.14 * (rock_coarse_b - 0.5)
        + 0.09 * (rock_med_b - 0.5)
        + 0.045 * (rock_fine_b - 0.5)
        + 0.15 * blk_protrude
        - 0.28 * internal_cleft
    )
    height = np.clip(rock_height * (0.66 + 0.34 * block_chamfer) - 0.46 * joint_core, 0.0, 1.0)

    # Multi-scale Curvature (convex cleaved basalt ridges) & Cavity AO (deep fracture crevices)
    h_blur_med = periodic_blur(height, 4.2)
    h_blur_fine = periodic_blur(height, 1.4)
    cavity_ao = np.clip((h_blur_med - height) * 5.2 + (h_blur_fine - height) * 4.0, 0.0, 1.0)
    ridge_wear = np.clip((height - h_blur_med) * 4.8 + (height - h_blur_fine) * 3.6, 0.0, 1.0)
    ridge_wear *= (1.0 - joint_core)

    # Grazing top-left micro-relief lighting makes cleft basalt ledges pop sculpturally
    dh_dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 0.5
    dh_dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 0.5
    ledge_light = np.clip(-dh_dy * 7.8 - dh_dx * 2.4, -0.60, 0.60) * (1.0 - joint_core)

    # --- E. Fine Volcanic Quartz / Plagioclase Micro-Specks (Subtle Crystalline Glints!) ---
    # Tight crisp mineral phenocrysts (band-limited 1.8-3px angular flecks, ~3% sparse coverage, zero polka dots!)
    crystal_a = periodic_fft_band_noise(h, w, k_min=52.0, k_max=114.0, beta=0.10, rng=rng)
    crystal_b = periodic_fft_band_noise(h, w, k_min=64.0, k_max=120.0, beta=0.06, rng=rng)
    mineral_vein_env = periodic_fbm(h, w, [(3, 5, 0.55), (8, 12, 0.45)], rng)

    speck_a = _smoothstep(0.79, 0.93, crystal_a) * (0.38 + 0.78 * mineral_vein_env)
    speck_b = _smoothstep(0.81, 0.95, crystal_b) * (0.42 + 0.72 * ridge_wear)
    quartz_specks = np.clip(np.maximum(speck_a, speck_b * 0.90), 0.0, 1.0)
    exposed_rock = (1.0 - np.clip(joint_core * 1.4 + internal_cleft * 0.75, 0.0, 1.0)) ** 1.6
    quartz_specks = np.clip(quartz_specks * exposed_rock * 1.12, 0.0, 1.0)

    # Exposed crystalline cleaved basalt facet sheen mask (high ledges + smooth split facets)
    cleaved_glint = np.clip(
        0.55 * ridge_wear + 0.35 * np.clip(ledge_light, 0.0, 0.60) / 0.60 + 0.25 * _smoothstep(0.58, 0.88, facet_plane),
        0.0,
        1.0,
    ) * exposed_rock

    # --- F. Albedo Color Synthesis (Deep Volcanic Charcoal #25272b ~ #41444a) ---
    c_joint = _hex_to_srgb("#1a1c20")    # tight deep dry-stack shadow seam
    c_dark = _hex_to_srgb("#25272b")     # volcanic charcoal basalt shadow
    c_mid = _hex_to_srgb("#32353b")      # split-face slate basalt midtone
    c_light = _hex_to_srgb("#41444a")    # exposed cleaved basalt shelf highlight
    c_iron = _hex_to_srgb("#373536")     # restrained warm volcanic iron-basalt mineral tone
    c_ash = _hex_to_srgb("#464a51")      # crisp cleaved edge mineral highlight
    c_quartz = _hex_to_srgb("#555a63")   # subtle pale crystalline quartz/plagioclase micro-speck

    rock_t = np.clip(
        0.48
        + 0.38 * (strata_terrace - 0.5)
        + 0.26 * (facet_plane - 0.5)
        + 0.18 * (rock_coarse_b - 0.5)
        + 0.14 * (rock_med_b - 0.5)
        + 0.10 * (rock_fine_b - 0.5)
        + 0.12 * (macro_weather - 0.5)
        + blk_tone
        + 0.26 * ledge_light
        + 0.16 * ridge_wear,
        0.0,
        1.0,
    )

    t_lo = np.clip(rock_t * 2.0, 0.0, 1.0)[:, :, None]
    t_hi = np.clip((rock_t - 0.5) * 2.0, 0.0, 1.0)[:, :, None]
    col_lo = c_dark[None, None, :] * (1.0 - t_lo) + c_mid[None, None, :] * t_lo
    col = np.where(
        rock_t[:, :, None] < 0.5,
        col_lo,
        c_mid[None, None, :] * (1.0 - t_hi) + c_light[None, None, :] * t_hi,
    )

    # Restrained natural iron-basalt geological color nuance
    iron_amt = np.clip(0.09 + 0.10 * blk_warm + 0.12 * (strata_val - 0.5), 0.0, 0.25)[:, :, None]
    col = col * (1.0 - iron_amt) + c_iron[None, None, :] * iron_amt

    # Crisp chiseled cleaved ridge highlight
    wear_mix = np.clip(ridge_wear * 0.32, 0.0, 0.30)[:, :, None]
    col = col * (1.0 - wear_mix) + c_ash[None, None, :] * wear_mix

    # Concave cleft fracture AO + course overhang shadow
    crevice_dark = np.clip(
        internal_cleft * 0.62 + cavity_ao * 0.56 + under_ledge_ao * 0.38 + (1.0 - block_chamfer) * 0.24,
        0.0,
        0.90,
    )[:, :, None]
    col = col * (1.0 - crevice_dark * 0.45) + c_dark[None, None, :] * (crevice_dark * 0.15)

    # Tight dark dry-stack mortar crevices
    j_mix = np.clip(joint_core * 0.88, 0.0, 0.90)[:, :, None]
    col = col * (1.0 - j_mix) + c_joint[None, None, :] * j_mix

    # Subtle crisp crystalline quartz/plagioclase micro-specks
    q_mix = np.clip(quartz_specks * 0.46, 0.0, 0.48)[:, :, None]
    col = col * (1.0 - q_mix) + c_quartz[None, None, :] * q_mix

    albedo_u8 = np.clip(np.round(col * 255.0), 0, 255).astype(np.uint8)

    # --- G. Linear Roughness Synthesis (0.62-0.74 volcanic mineral face, 0.90-0.95 joints/clefts) ---
    # Exposed cleaved rock facets & crystalline quartz specks: 0.62 - 0.68
    # Standard split-face volcanic basalt body: 0.66 - 0.74
    # Deep cleft crevices, concave fracture ledges & dry-stack joints: 0.90 - 0.95
    rough_face = (
        0.692
        - 0.056 * (rock_t - 0.5)
        - 0.058 * cleaved_glint
        + 0.022 * (1.0 - rock_med_b)
    )
    rough_face = np.clip(rough_face, 0.62, 0.74)
    # Mineral quartz/plagioclase crystal specks pull crisply into 0.62 - 0.66
    speck_target = 0.620 + 0.036 * (1.0 - quartz_specks)
    rough = rough_face * (1.0 - quartz_specks * 0.92) + speck_target * (quartz_specks * 0.92)

    # Deep cleft fissures, concave ledges & staggered masonry seams -> full matte 0.90 - 0.95
    deep_crevice = np.clip(np.maximum.reduce([joint_core, internal_cleft * 0.95, cavity_ao * 0.78]), 0.0, 1.0)
    matte_target = 0.900 + 0.050 * np.clip(joint_core * 0.75 + internal_cleft * 0.50 + cavity_ao * 0.35, 0.0, 1.0)
    rough = rough * (1.0 - deep_crevice) + matte_target * deep_crevice

    rough = np.clip(rough, 0.62, 0.95)
    rough_u8 = np.clip(np.round(rough * 255.0), 0, 255).astype(np.uint8)

    stats = {
        "name": "BasaltStone",
        "speck_pct": float((quartz_specks > 0.25).mean() * 100.0),
        "crevice_pct": float((deep_crevice > 0.50).mean() * 100.0),
        "rough_speck_mean": float(rough[quartz_specks > 0.35].mean()) if np.any(quartz_specks > 0.35) else 0.0,
        "rough_glint_p10": float(np.percentile(rough, 10)),
        "rough_seam_mean": float(rough[deep_crevice > 0.65].mean()) if np.any(deep_crevice > 0.65) else 0.0,
        "rough_min": float(rough_u8.min() / 255.0),
        "rough_max": float(rough_u8.max() / 255.0),
    }
    return albedo_u8, rough_u8, stats


# ---------------------------------------------------------------------------
# 2. Honed Roman Travertine (Cabin_Travertine_{Albedo,Roughness})
# ---------------------------------------------------------------------------


def generate_travertine(size: int = TEX_SIZE, seed: int = 4046) -> Tuple[np.ndarray, np.ndarray, dict]:
    """Generate 512x512 seamless vein-cut honed Roman travertine with organic elongated pores."""
    rng = np.random.default_rng(seed)
    h = w = size
    u_lin = np.arange(w, dtype=np.float32) / w
    v_lin = np.arange(h, dtype=np.float32) / h
    uu, vv = np.meshgrid(u_lin, v_lin)

    # --- A. Multi-Layer Fluid Sedimentary Bedding Coordinates (100% Periodic) ---
    w1_macro = 0.030 * periodic_perlin(h, w, 2, 2, rng) + 0.015 * periodic_perlin(h, w, 3, 2, rng)
    w1_med = 0.010 * periodic_perlin(h, w, 5, 4, rng) + 0.005 * periodic_perlin(h, w, 10, 7, rng)
    w1_fine = 0.0025 * periodic_perlin(h, w, 18, 14, rng)

    w2_macro = 0.025 * periodic_perlin(h, w, 2, 3, rng) + 0.012 * periodic_perlin(h, w, 4, 3, rng)
    w2_med = 0.008 * periodic_perlin(h, w, 7, 5, rng)

    s1 = (vv + w1_macro + w1_med + w1_fine) % 1.0
    s2 = (vv + w2_macro + w2_med + w1_fine * 0.7) % 1.0

    n_lut = 1024
    t_lut = np.linspace(0.0, 2.0 * np.pi, n_lut, endpoint=False, dtype=np.float32)

    def _make_1d_strata(harmonics: Sequence[Tuple[int, float]]) -> np.ndarray:
        prof = np.zeros(n_lut, dtype=np.float32)
        for k, amp in harmonics:
            ph = float(rng.uniform(0.0, 2.0 * np.pi))
            prof += amp * np.sin(k * t_lut + ph)
        lo, hi = float(prof.min()), float(prof.max())
        return (prof - lo) / max(hi - lo, 1e-6)

    def _sample_1d(lut: np.ndarray, s: np.ndarray) -> np.ndarray:
        idx_f = (s % 1.0) * len(lut)
        i0 = np.floor(idx_f).astype(np.int32) % len(lut)
        i1 = (i0 + 1) % len(lut)
        frac = idx_f - np.floor(idx_f)
        return lut[i0] * (1.0 - frac) + lut[i1] * frac

    prof_bed = _make_1d_strata([(1, 0.34), (2, 0.28), (3, 0.24), (5, 0.18), (8, 0.14), (13, 0.09)])
    prof_fibers = _make_1d_strata([
        (6, 0.22), (11, 0.24), (17, 0.22), (23, 0.20), (31, 0.18), (43, 0.14), (57, 0.10)
    ])
    prof_vein = _make_1d_strata([(4, 0.22), (7, 0.24), (12, 0.22), (19, 0.18), (29, 0.14), (41, 0.10)])
    prof_calcite = _make_1d_strata([(2, 0.24), (5, 0.24), (9, 0.22), (15, 0.18), (24, 0.12)])
    prof_porous = _make_1d_strata([(2, 0.22), (5, 0.30), (7, 0.28), (11, 0.24), (16, 0.16)])

    bed_a = _sample_1d(prof_bed, s1)
    bed_b = _sample_1d(prof_bed, (s2 + 0.37) % 1.0)
    fibers = _sample_1d(prof_fibers, s1)
    vein_raw = _sample_1d(prof_vein, s2)
    calcite_raw = _sample_1d(prof_calcite, s1)
    porous_horizon = _sample_1d(prof_porous, s1)

    cloud_blend = periodic_fbm(h, w, [(2, 3, 0.55), (4, 6, 0.30), (8, 12, 0.15)], rng)
    bed_band = bed_a * (0.45 + 0.55 * cloud_blend) + bed_b * (0.55 - 0.55 * cloud_blend)

    # Fine horizontal honed limestone micro-grain (strictly band-limited, ZERO white noise!)
    limestone_flow = periodic_fft_band_noise(
        h, w, k_min=8.0, k_max=54.0, beta=0.74, rng=rng, aniso_x=0.65, aniso_y=2.2
    )
    limestone_grain = periodic_fft_band_noise(
        h, w, k_min=18.0, k_max=84.0, beta=0.62, rng=rng, aniso_x=1.15, aniso_y=0.95
    )
    lateral_streak = periodic_fbm(h, w, [(2, 8, 0.45), (5, 20, 0.35), (10, 38, 0.20)], rng)

    vein_ridge = (1.0 - _smoothstep(0.06, 0.38, np.abs(vein_raw - 0.5) * 2.0)) * (0.35 + 0.65 * lateral_streak)
    calcite_ribbon = _smoothstep(0.58, 0.90, calcite_raw) * (0.38 + 0.62 * cloud_blend)

    # --- B. Organic Lacy Elongated Travertine Pores (Carved INTO Sedimentary Strata!) ---
    pore_u_warp = 0.018 * periodic_perlin(h, w, 8, 12, rng) + 0.007 * periodic_perlin(h, w, 20, 24, rng)
    pore_v_warp = (
        w1_macro
        + w1_med
        + 0.0042 * periodic_perlin(h, w, 14, 18, rng)
        + 0.0020 * periodic_perlin(h, w, 28, 32, rng)
    )
    pu = (uu + pore_u_warp) % 1.0
    pv = (vv + pore_v_warp) % 1.0

    erode_macro = periodic_fft_band_noise(
        h, w, k_min=10.0, k_max=46.0, beta=0.46, rng=rng, aniso_x=0.42, aniso_y=1.9
    )
    erode_fine = periodic_fft_band_noise(
        h, w, k_min=22.0, k_max=86.0, beta=0.38, rng=rng, aniso_x=0.72, aniso_y=1.45
    )
    erode_macro_w = warp_periodic_bicubic(erode_macro, pore_u_warp * 0.6, pore_v_warp)
    erode_fine_w = warp_periodic_bicubic(erode_fine, pore_u_warp * 0.4, pore_v_warp * 0.9)

    patch_a = periodic_fbm(h, w, [(2, 3, 0.50), (4, 7, 0.35), (8, 14, 0.15)], rng)
    patch_b = periodic_fbm(h, w, [(3, 5, 0.55), (6, 11, 0.45)], rng)

    porosity_env = (0.30 + 0.70 * _smoothstep(0.26, 0.84, porous_horizon)) * (1.0 - 0.58 * calcite_ribbon)

    # Layer 1: Slender elongated horizontal travertine channels & lacy fissures (~8% refined coverage!)
    slit_field = (
        0.54 * erode_macro_w
        + 0.46 * erode_fine_w
        + 0.24 * (porosity_env - 0.5)
        + 0.16 * (patch_a - 0.5)
    )
    shallow_slits = _smoothstep(0.71, 0.86, slit_field)
    deep_slits = _smoothstep(0.79, 0.93, slit_field)

    # Layer 2: Organic elongated Worley dissolution vugs (heavily edge-eroded)
    w1_f1, _, _, w1_id = periodic_worley(
        h, w, nx=6, ny=34, rng=rng, jitter=0.88, u_field=pu, v_field=pv, metric_scale_y=1.24
    )
    w1_eroded = w1_f1 + 0.26 * (erode_fine_w - 0.5) + 0.14 * (erode_macro_w - 0.5)
    w1_prob = w1_id * (0.38 + 0.62 * porosity_env) * (0.42 + 0.58 * patch_b)
    w1_rad = np.where(w1_prob > 0.41, 0.18 + 0.13 * np.clip((w1_prob - 0.41) / 0.50, 0.0, 1.0), 0.0)
    vug_hero = np.where(w1_rad > 0.0, 1.0 - _smoothstep(w1_rad * 0.35, w1_rad, w1_eroded), 0.0)

    # Layer 3: Fine elongated bedding micro-pores & pinpoint trails
    w2_f1, _, _, w2_id = periodic_worley(
        h, w, nx=14, ny=68, rng=rng, jitter=0.86, u_field=pu, v_field=pv, metric_scale_y=1.15
    )
    w2_eroded = w2_f1 + 0.22 * (erode_fine_w - 0.5)
    w2_prob = w2_id * (0.32 + 0.68 * porosity_env) * (0.38 + 0.62 * patch_a)
    w2_rad = np.where(w2_prob > 0.45, 0.16 + 0.12 * np.clip((w2_prob - 0.45) / 0.48, 0.0, 1.0), 0.0)
    vug_micro = np.where(w2_rad > 0.0, 1.0 - _smoothstep(w2_rad * 0.40, w2_rad, w2_eroded), 0.0)

    pore_raw = np.clip(
        np.maximum.reduce([
            shallow_slits * 0.50,
            deep_slits * 0.96,
            vug_hero * 0.95,
            vug_micro * 0.78,
        ]),
        0.0,
        1.0,
    )
    pore_smooth = periodic_blur(pore_raw, 0.40)
    pore_mask = _smoothstep(0.11, 0.38, pore_smooth)
    pore_deep = _smoothstep(0.38, 0.86, pore_smooth)

    # Subtle recessed top-wall micro-shadow inside cavity + creamy honed lip catchlight below
    pore_above = np.roll(pore_smooth, 2, axis=0)
    pore_below = np.roll(pore_smooth, -1, axis=0)
    inner_top_shadow = np.clip(pore_mask * (1.0 - pore_above) * 1.15, 0.0, 1.0)
    honed_lip_catch = np.clip((1.0 - pore_mask) * pore_below * 0.65, 0.0, 0.45)

    # --- C. Albedo Color Synthesis (Warm Ivory / Light Camel #c7beb0 ~ #dfd8cc) ---
    c_ivory = _hex_to_srgb("#dfd8cc")        # luminous honed cream-ivory calcite
    c_body = _hex_to_srgb("#d5cdc0")         # warm honed Roman travertine body
    c_camel = _hex_to_srgb("#c7beb0")        # warm light-camel / sand sedimentary layer
    c_vein = _hex_to_srgb("#beb4a4")         # delicate warm taupe-mineral sedimentary thread
    c_pore_shallow = _hex_to_srgb("#cbc1b2") # softened warm pale-taupe calcite pore interior (+15% warmer/lighter)
    c_pore_deep = _hex_to_srgb("#baae9c")    # refined warm greige cavity (zero muddy dark speckle on pedestal)

    stone_t = np.clip(
        0.50
        + 0.38 * (bed_band - 0.5)
        + 0.17 * (fibers - 0.5)
        + 0.16 * (limestone_flow - 0.5)
        + 0.10 * (limestone_grain - 0.5)
        + 0.15 * (cloud_blend - 0.5)
        + 0.18 * calcite_ribbon
        - 0.16 * vein_ridge
        + 0.07 * honed_lip_catch,
        0.0,
        1.0,
    )

    t_lo = np.clip(stone_t * 2.0, 0.0, 1.0)[:, :, None]
    t_hi = np.clip((stone_t - 0.5) * 2.0, 0.0, 1.0)[:, :, None]
    col_lo = c_camel[None, None, :] * (1.0 - t_lo) + c_body[None, None, :] * t_lo
    col = np.where(
        stone_t[:, :, None] < 0.5,
        col_lo,
        c_body[None, None, :] * (1.0 - t_hi) + c_ivory[None, None, :] * t_hi,
    )

    v_amt = np.clip(vein_ridge * 0.38, 0.0, 0.38)[:, :, None]
    col = col * (1.0 - v_amt) + c_vein[None, None, :] * v_amt

    pore_col = (
        c_pore_shallow[None, None, :] * (1.0 - pore_deep[:, :, None])
        + c_pore_deep[None, None, :] * pore_deep[:, :, None]
    )
    pore_col = pore_col * (1.0 - 0.10 * inner_top_shadow[:, :, None])
    pore_col = pore_col * (0.97 + 0.06 * erode_fine_w[:, :, None])

    p_mix = np.clip(pore_mask * 0.78, 0.0, 0.80)[:, :, None]
    col = col * (1.0 - p_mix) + pore_col * p_mix

    albedo_u8 = np.clip(np.round(col * 255.0), 0, 255).astype(np.uint8)

    # --- D. Linear Roughness Synthesis (Satin-Matte Honed: 0.48-0.58 honed, 0.86-0.92 pores) ---
    honed_rough = (
        0.530
        - 0.062 * (stone_t - 0.5)
        - 0.028 * calcite_ribbon
        + 0.024 * vein_ridge
        + 0.016 * (porosity_env - 0.5)
        + 0.014 * (1.0 - limestone_flow)
    )
    honed_rough = np.clip(honed_rough, 0.48, 0.58)

    pore_rough = 0.860 + 0.055 * pore_deep + 0.018 * (1.0 - erode_fine_w)
    pore_rough = np.clip(pore_rough, 0.86, 0.92)

    rough = honed_rough * (1.0 - pore_mask) + pore_rough * pore_mask
    rough = np.clip(rough, 0.48, 0.92)
    rough_u8 = np.clip(np.round(rough * 255.0), 0, 255).astype(np.uint8)

    stats = {
        "name": "Travertine",
        "pore_pct": float((pore_mask > 0.35).mean() * 100.0),
        "rough_honed_mean": float(rough[pore_mask < 0.05].mean()),
        "rough_honed_min": float(rough[pore_mask < 0.05].min()),
        "rough_honed_max": float(rough[pore_mask < 0.05].max()),
        "rough_pore_mean": float(rough[pore_mask > 0.65].mean()) if np.any(pore_mask > 0.65) else 0.0,
        "rough_min": float(rough_u8.min() / 255.0),
        "rough_max": float(rough_u8.max() / 255.0),
    }
    return albedo_u8, rough_u8, stats


# ---------------------------------------------------------------------------
# Strict Programmatic Verification & 2x2 Seamless Contact Sheet Preview
# ---------------------------------------------------------------------------


def verify_seamless(name: str, arr: np.ndarray) -> dict:
    """Verify exact 512x512 shape, zero NaN, C0/C1 toroidal seam continuity, and smoothness."""
    f = arr.astype(np.float32)
    if f.ndim == 2:
        f = f[:, :, None]

    col_dx = np.abs(f[:, 1:, :] - f[:, :-1, :]).mean(axis=(0, 2))
    row_dy = np.abs(f[1:, :, :] - f[:-1, :, :]).mean(axis=(1, 2))
    wrap_dx = float(np.abs(f[:, 0, :] - f[:, -1, :]).mean())
    wrap_dy = float(np.abs(f[0, :, :] - f[-1, :, :]).mean())

    int_dx = float(col_dx.mean())
    int_dy = float(row_dy.mean())
    local_dx = 0.5 * float(col_dx[0] + col_dx[-1])
    local_dy = 0.5 * float(row_dy[0] + row_dy[-1])

    # C1 second-derivative continuity right across x=511->0 and y=511->0
    d2_x_int = float(np.abs(f[:, 2:, :] - 2.0 * f[:, 1:-1, :] + f[:, :-2, :]).mean())
    d2_x_seam = float(np.abs(f[:, 1, :] - 2.0 * f[:, 0, :] + f[:, -1, :]).mean())
    d2_y_int = float(np.abs(f[2:, :, :] - 2.0 * f[1:-1, :, :] + f[:-2, :, :]).mean())
    d2_y_seam = float(np.abs(f[1, :, :] - 2.0 * f[0, :, :] + f[-1, :, :]).mean())

    lap = (
        np.roll(f, 1, axis=0)
        + np.roll(f, -1, axis=0)
        + np.roll(f, 1, axis=1)
        + np.roll(f, -1, axis=1)
        - 4.0 * f
    )
    hf_lap = float(np.abs(lap).mean())

    return {
        "name": name,
        "shape": arr.shape,
        "has_nan": bool(np.isnan(f).any()),
        "ratio_x": wrap_dx / max(int_dx, 1e-6),
        "ratio_y": wrap_dy / max(int_dy, 1e-6),
        "local_ratio_x": wrap_dx / max(local_dx, 1e-6),
        "local_ratio_y": wrap_dy / max(local_dy, 1e-6),
        "c1_ratio_x": d2_x_seam / max(d2_x_int, 1e-6),
        "c1_ratio_y": d2_y_seam / max(d2_y_int, 1e-6),
        "hf_laplacian": hf_lap,
        "min_u8": int(arr.min()),
        "max_u8": int(arr.max()),
        "p05_u8": float(np.percentile(arr, 5)),
        "p50_u8": float(np.percentile(arr, 50)),
        "p95_u8": float(np.percentile(arr, 95)),
    }


def save_2x2_preview(
    path: Path,
    bas_alb: np.ndarray,
    bas_rgh: np.ndarray,
    trv_alb: np.ndarray,
    trv_rgh: np.ndarray,
) -> None:
    """Save a 1:1 2x2 tiled seamless inspection sheet for all 4 textures (temp preview only)."""
    def _tile_2x2_rgb(img: np.ndarray) -> np.ndarray:
        if img.ndim == 2:
            img = np.repeat(img[:, :, None], 3, axis=2)
        return np.tile(img, (2, 2, 1))

    t_ba = _tile_2x2_rgb(bas_alb)
    t_br = _tile_2x2_rgb(bas_rgh)
    t_ta = _tile_2x2_rgb(trv_alb)
    t_tr = _tile_2x2_rgb(trv_rgh)

    q = t_ba.shape[0]  # 1024
    gap = 12
    canvas = np.full((q * 2 + gap * 3, q * 2 + gap * 3, 3), 24, dtype=np.uint8)
    canvas[gap : gap + q, gap : gap + q] = t_ba
    canvas[gap : gap + q, gap * 2 + q : gap * 2 + 2 * q] = t_br
    canvas[gap * 2 + q : gap * 2 + 2 * q, gap : gap + q] = t_ta
    canvas[gap * 2 + q : gap * 2 + 2 * q, gap * 2 + q : gap * 2 + 2 * q] = t_tr

    # Red seam-pointer ticks ONLY in the dark outer border pointing to x=512, y=512 wrap joins
    mid = gap + q // 2
    mid2 = gap * 2 + q + q // 2
    for m in (mid, mid2):
        canvas[0:gap, m - 1 : m + 2] = (220, 70, 50)
        canvas[-gap:, m - 1 : m + 2] = (220, 70, 50)
        canvas[m - 1 : m + 2, 0:gap] = (220, 70, 50)
        canvas[m - 1 : m + 2, -gap:] = (220, 70, 50)

    write_png(path, canvas, is_srgb=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate 512x512 seamless Basalt & Travertine PBR maps.")
    parser.add_argument("--out-dir", type=Path, default=OUT_DIR, help="Output directory for PNGs.")
    parser.add_argument("--preview", type=Path, default=None, help="Optional 2x2 tiled preview PNG path (e.g. /tmp/...).")
    args = parser.parse_args()

    out_dir: Path = args.out_dir
    bas_alb, bas_rgh, bas_stats = generate_basalt_stone(TEX_SIZE, seed=4041)
    trv_alb, trv_rgh, trv_stats = generate_travertine(TEX_SIZE, seed=4046)

    outputs = [
        ("Cabin_BasaltStone_Albedo.png", bas_alb, True),
        ("Cabin_BasaltStone_Roughness.png", bas_rgh, False),
        ("Cabin_Travertine_Albedo.png", trv_alb, True),
        ("Cabin_Travertine_Roughness.png", trv_rgh, False),
    ]

    for fname, arr, is_srgb in outputs:
        out_path = out_dir / fname
        write_png(out_path, arr, is_srgb=is_srgb)
        size_kb = out_path.stat().st_size / 1024.0
        v = verify_seamless(fname, arr)
        assert v["shape"][:2] == (TEX_SIZE, TEX_SIZE), f"Bad size: {v['shape']}"
        assert not v["has_nan"], f"NaN detected in {fname}"
        assert v["ratio_x"] < 1.50 and v["ratio_y"] < 1.50, (
            f"Global seam delta too high in {fname}: X={v['ratio_x']:.2f}, Y={v['ratio_y']:.2f}"
        )
        assert v["local_ratio_x"] < 1.45 and v["local_ratio_y"] < 1.45, (
            f"Local seam discontinuity in {fname}: X={v['local_ratio_x']:.2f}, Y={v['local_ratio_y']:.2f}"
        )
        assert v["c1_ratio_x"] < 1.65 and v["c1_ratio_y"] < 1.65, (
            f"C1 derivative discontinuity in {fname}: X={v['c1_ratio_x']:.2f}, Y={v['c1_ratio_y']:.2f}"
        )
        print(
            f"[OK] {fname:34s} | {v['shape']} | {size_kb:6.1f} KB | "
            f"wrap/int X={v['ratio_x']:.2f} Y={v['ratio_y']:.2f} "
            f"(loc X={v['local_ratio_x']:.2f} Y={v['local_ratio_y']:.2f}, C1 X={v['c1_ratio_x']:.2f} Y={v['c1_ratio_y']:.2f}) | "
            f"p05/p50/p95={v['p05_u8']:.0f}/{v['p50_u8']:.0f}/{v['p95_u8']:.0f} "
            f"[{v['min_u8']}..{v['max_u8']}] | lap={v['hf_laplacian']:.2f}"
        )

    print(
        f"BasaltStone stats: specks={bas_stats['speck_pct']:.1f}% (rough={bas_stats['rough_speck_mean']:.3f}), "
        f"glint_p10={bas_stats['rough_glint_p10']:.3f}, "
        f"crevices={bas_stats['crevice_pct']:.1f}% (rough={bas_stats['rough_seam_mean']:.3f}), "
        f"rough=[{bas_stats['rough_min']:.3f}..{bas_stats['rough_max']:.3f}]"
    )
    print(
        f"Travertine  stats: pores={trv_stats['pore_pct']:.1f}% (rough={trv_stats['rough_pore_mean']:.3f}), "
        f"honed=[{trv_stats['rough_honed_min']:.3f}..{trv_stats['rough_honed_max']:.3f}] "
        f"(mean={trv_stats['rough_honed_mean']:.3f}), "
        f"rough=[{trv_stats['rough_min']:.3f}..{trv_stats['rough_max']:.3f}]"
    )

    bas_lum = bas_alb.astype(np.float32).mean(axis=2)
    trv_lum = trv_alb.astype(np.float32).mean(axis=2)
    bas_corr = float(np.corrcoef(bas_lum.ravel(), bas_rgh.astype(np.float32).ravel())[0, 1])
    trv_corr = float(np.corrcoef(trv_lum.ravel(), trv_rgh.astype(np.float32).ravel())[0, 1])
    print(f"Albedo-Roughness alignment Pearson r: Basalt={bas_corr:+.3f}, Travertine={trv_corr:+.3f}")

    if args.preview is not None:
        save_2x2_preview(args.preview, bas_alb, bas_rgh, trv_alb, trv_rgh)
        print(f"[PREVIEW] Saved 2x2 tiled inspection sheet -> {args.preview}")


if __name__ == "__main__":
    main()
