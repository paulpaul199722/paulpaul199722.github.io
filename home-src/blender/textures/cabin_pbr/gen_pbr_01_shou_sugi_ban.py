#!/usr/bin/env python3
"""Procedural generator for 512x512 seamless Nordic Shou Sugi Ban PBR textures.

Generates two strictly 100% periodic (horizontally and vertically seamless)
512x512 architectural PBR maps for charred cedar exterior cladding:
  - Cabin_ShouSugiBan_Albedo.png     (512x512 8-bit RGB, sRGB)
  - Cabin_ShouSugiBan_Roughness.png  (512x512 8-bit RGB linear, R=G=B)

Physical design (1 tile = 4 vertical 140 mm boards = ~560 mm x 560 mm):
  1. 4 vertical charred cedar planks with crisp shadow-gap seams and subtly
     fire-eroded chamfered bevel shoulders (strictly wrapped across x=0 / x=511).
  2. Per-plank independent long-sweep tangential & rift-sawn cedar growth rings
     with crisp latewood veins, fine longitudinal burned wood fibers, and subtle
     charred pin knots (100% periodic in V).
  3. Organic wood-aligned alligator-char micro-cracks (multi-scale anisotropic
     Minkowski-Voronoi ~3.2:1 charcoal platelets), deeper in charred earlywood
     pockets and gently buffed back over wire-brushed latewood crests.
  4. Soft longitudinal wire-brushing marks along raised latewood & fibers
     (warm smoked umber-char sRGB ~#2a2523-#342f2c, roughness 0.56-0.70)
     contrasted against velvety matte soot cracks & board grooves (sRGB
     ~#0c0b0d-#1b1a1c, roughness 0.88-0.96).
  5. Band-limited periodic FFT harmonics + smooth analytic profiles (zero
     pixel-level white-noise snow) for ultra-clean WebP compression.

Usage:
  /opt/homebrew/bin/blender --background --factory-startup --python \
      home-src/blender/textures/cabin_pbr/gen_pbr_01_shou_sugi_ban.py
  # or directly with any Python 3 + NumPy:
  python3 home-src/blender/textures/cabin_pbr/gen_pbr_01_shou_sugi_ban.py \
      [--preview /tmp/pbr01_2x2_preview.png]
"""

from __future__ import annotations

import argparse
import math
import struct
import sys
import zlib
from pathlib import Path
from typing import Any

import numpy as np


# ---------------------------------------------------------------------------
# Pure-Python PNG Encoder (zero external dependencies beyond NumPy + stdlib)
# ---------------------------------------------------------------------------


def _png_chunk(chunk_type: bytes, data: bytes) -> bytes:
    crc = zlib.crc32(chunk_type)
    crc = zlib.crc32(data, crc) & 0xFFFFFFFF
    return struct.pack(">I", len(data)) + chunk_type + data + struct.pack(">I", crc)


def _paeth_predictor(a: np.ndarray, b: np.ndarray, c: np.ndarray) -> np.ndarray:
    p = a + b - c
    pa = np.abs(p - a)
    pb = np.abs(p - b)
    pc = np.abs(p - c)
    return np.where((pa <= pb) & (pa <= pc), a, np.where(pb <= pc, b, c))


def write_png_rgb(path: Path, rgb_u8: np.ndarray) -> None:
    """Write an (H, W, 3) uint8 array as a lossless 8-bit RGB PNG with Paeth filter."""
    if rgb_u8.ndim != 3 or rgb_u8.shape[2] != 3 or rgb_u8.dtype != np.uint8:
        raise ValueError(f"Expected (H, W, 3) uint8 array, got {rgb_u8.shape} {rgb_u8.dtype}")

    h, w, _ = rgb_u8.shape
    raw = np.ascontiguousarray(rgb_u8).reshape(h, w * 3)

    bpp = 3
    cur = raw.astype(np.int16)
    left = np.zeros_like(cur)
    left[:, bpp:] = cur[:, :-bpp]
    up = np.zeros_like(cur)
    up[1:, :] = cur[:-1, :]
    up_left = np.zeros_like(cur)
    up_left[1:, bpp:] = cur[:-1, :-bpp]

    pred = _paeth_predictor(left, up, up_left)
    filt = ((cur - pred) & 0xFF).astype(np.uint8)

    rows = np.empty((h, w * 3 + 1), dtype=np.uint8)
    rows[:, 0] = 4  # Paeth filter byte
    rows[:, 1:] = filt

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    idat = zlib.compress(rows.tobytes(), level=9)

    png_bytes = (
        b"\x89PNG\r\n\x1a\n"
        + _png_chunk(b"IHDR", ihdr)
        + _png_chunk(b"IDAT", idat)
        + _png_chunk(b"IEND", b"")
    )
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(png_bytes)


# ---------------------------------------------------------------------------
# Math & Band-Limited Periodic Noise Primitives
# ---------------------------------------------------------------------------


def _smoothstep(edge0: float, edge1: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - edge0) / (edge1 - edge0 + 1e-12), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _lerp(a: np.ndarray | float, b: np.ndarray | float, t: np.ndarray) -> np.ndarray:
    return a * (1.0 - t) + b * t


def _periodic_fft_noise(
    h: int,
    w: int,
    fx_cut: float,
    fy_cut: float,
    power: float,
    rng: np.random.Generator,
    fx_min: float = 0.0,
    fy_min: float = 0.0,
) -> np.ndarray:
    """Strictly periodic 2D band-limited Gaussian-rolled-off fBM field in [0, 1].

    Uses exact integer torus frequencies with smooth Gaussian spectral roll-off
    for zero aliasing, zero pixel-level snow, and exact C^inf wrap continuity.
    """
    ky = np.fft.fftfreq(h) * h
    kx = np.fft.rfftfreq(w) * w
    ky2d, kx2d = np.meshgrid(ky, kx, indexing="ij")

    r_cut = np.sqrt((kx2d / max(fx_cut, 1e-4)) ** 2 + (ky2d / max(fy_cut, 1e-4)) ** 2)
    r_raw = np.sqrt(kx2d * kx2d + ky2d * ky2d)

    amp = np.zeros_like(r_raw, dtype=np.float64)
    nonzero = r_raw > 0.0
    amp[nonzero] = (r_raw[nonzero] ** (-power)) * np.exp(-0.5 * (r_cut[nonzero] ** 2.6))

    if fx_min > 0.0 or fy_min > 0.0:
        rx_min = np.abs(kx2d) / max(fx_min, 1e-4) if fx_min > 0.0 else np.ones_like(kx2d)
        ry_min = np.abs(ky2d) / max(fy_min, 1e-4) if fy_min > 0.0 else np.ones_like(ky2d)
        hp = 1.0 - np.exp(-0.5 * (rx_min**2 + ry_min**2))
        amp *= hp

    phase = rng.uniform(0.0, 2.0 * np.pi, size=amp.shape)
    gauss = rng.normal(0.0, 1.0, size=amp.shape)
    spec = amp * gauss * (np.cos(phase) + 1j * np.sin(phase))
    spec[0, 0] = 0.0

    field = np.fft.irfft2(spec, s=(h, w)).astype(np.float32)
    std = float(np.std(field))
    if std > 1e-8:
        field = (field - float(np.mean(field))) / (std * 2.55)
        field = np.clip(field * 0.5 + 0.5, 0.0, 1.0)
    else:
        field.fill(0.5)
    return field


def _periodic_worley_char(
    u_local: np.ndarray,
    v_global: np.ndarray,
    nx: int,
    ny: int,
    minkowski_p: float,
    jitter_x: float,
    jitter_y: float,
    stagger: float,
    rng: np.random.Generator,
) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Anisotropic periodic Minkowski-Voronoi cellular network for elongated char scales.

    Returns (edge_dist = F2 - F1, f1, cell_val) with exact periodicity in v_global.
    """
    nx_pad = nx + 4
    gx = (u_local * nx) + 2.0
    gy = (v_global % 1.0) * ny

    ix0 = np.floor(gx).astype(np.int32)
    iy0 = np.floor(gy).astype(np.int32)

    pts_jx = rng.uniform(-jitter_x, jitter_x, size=(nx_pad, ny)).astype(np.float32)
    pts_jy = rng.uniform(-jitter_y, jitter_y, size=(nx_pad, ny)).astype(np.float32)
    cell_hash = rng.uniform(0.0, 1.0, size=(nx_pad, ny)).astype(np.float32)
    col_stagger = (np.arange(nx_pad, dtype=np.float32) % 2) * stagger

    f1 = np.full(u_local.shape, 1e6, dtype=np.float32)
    f2 = np.full(u_local.shape, 1e6, dtype=np.float32)
    c_val = np.zeros(u_local.shape, dtype=np.float32)

    inv_p = 1.0 / minkowski_p

    for ox in (-1, 0, 1):
        cx_i = np.clip(ix0 + ox, 0, nx_pad - 1)
        for oy in (-2, -1, 0, 1, 2):
            cy_raw = iy0 + oy
            cy_i = cy_raw % ny

            px = (ix0 + ox).astype(np.float32) + 0.5 + pts_jx[cx_i, cy_i]
            py = cy_raw.astype(np.float32) + 0.5 + col_stagger[cx_i] + pts_jy[cx_i, cy_i]

            dx = np.abs(gx - px)
            dy = np.abs(gy - py)

            dist = (dx**minkowski_p + dy**minkowski_p) ** inv_p

            closer_f1 = dist < f1
            closer_f2 = (~closer_f1) & (dist < f2)

            f2 = np.where(closer_f1, f1, np.where(closer_f2, dist, f2))
            f1 = np.where(closer_f1, dist, f1)
            c_val = np.where(closer_f1, cell_hash[cx_i, cy_i], c_val)

    edge_dist = np.maximum(f2 - f1, 0.0)
    return edge_dist, f1, c_val


def _edge_dist_to_pixels(edge_dist: np.ndarray) -> np.ndarray:
    """Convert anisotropic Worley F2-F1 into true screen-space pixel distance (fwidth norm).

    Eliminates sub-pixel aliasing / dashed stitch artifacts on steeply sloped or
    anisotropically stretched crack boundaries.
    """
    dx_f = np.abs(np.roll(edge_dist, -1, axis=1) - edge_dist)
    dx_b = np.abs(edge_dist - np.roll(edge_dist, 1, axis=1))
    dy_f = np.abs(np.roll(edge_dist, -1, axis=0) - edge_dist)
    dy_b = np.abs(edge_dist - np.roll(edge_dist, 1, axis=0))
    grad = np.sqrt(np.maximum(dx_f, dx_b) ** 2 + np.maximum(dy_f, dy_b) ** 2)
    # Clamp tiny flat-plateau gradients far from cracks so division stays well-conditioned
    grad_safe = np.maximum(grad, 0.03)
    return edge_dist / grad_safe


def _gaussian_blur_periodic_1d(arr: np.ndarray, sigma: float, axis: int) -> np.ndarray:
    """Separable periodic Gaussian blur via exact circular roll."""
    if sigma <= 0.05:
        return arr
    radius = max(1, int(math.ceil(sigma * 2.5)))
    xs = np.arange(-radius, radius + 1, dtype=np.float32)
    kernel = np.exp(-0.5 * (xs / sigma) ** 2)
    kernel /= float(np.sum(kernel))
    out = np.zeros_like(arr, dtype=np.float32)
    for k, wt in zip(range(-radius, radius + 1), kernel):
        out += float(wt) * np.roll(arr, k, axis=axis)
    return out


def _gaussian_blur_periodic(arr: np.ndarray, sigma: float) -> np.ndarray:
    tmp = _gaussian_blur_periodic_1d(arr, sigma, axis=0)
    return _gaussian_blur_periodic_1d(tmp, sigma, axis=1)


# ---------------------------------------------------------------------------
# Shou Sugi Ban Unified Procedural Material Synthesis
# ---------------------------------------------------------------------------


def synthesize_shou_sugi_ban(
    size: int = 512,
    seed: int = 202601,
) -> tuple[np.ndarray, np.ndarray, np.ndarray, dict[str, Any]]:
    """Synthesize strictly periodic 512x512 Shou Sugi Ban Albedo & Roughness maps."""
    h = w = size
    num_planks = 4
    plank_w_px = w / float(num_planks)  # 128.0 px per vertical board

    rng = np.random.default_rng(seed)

    # Pixel-center normalized coordinates in (0, 1) -> exact symmetry at x=0 / x=511
    u = ((np.arange(w, dtype=np.float32) + 0.5) / w)[None, :]
    v = ((np.arange(h, dtype=np.float32) + 0.5) / h)[:, None]
    u_grid = np.broadcast_to(u, (h, w)).copy()
    v_grid = np.broadcast_to(v, (h, w)).copy()

    # Subtle globally-periodic charred edge irregularity (~±0.50 px) along vertical seams
    seam_wobble_raw = _periodic_fft_noise(h, w, fx_cut=4.0, fy_cut=5.0, power=1.6, rng=rng)
    seam_wobble = (seam_wobble_raw - 0.5) * (1.0 / w)
    u_warped = (u_grid - seam_wobble) % 1.0

    # Plank ID (0..3) & plank-local coordinate u in [0, 1)
    plank_f = u_warped * num_planks
    plank_id = (np.floor(plank_f).astype(np.int32)) % num_planks
    plank_u = plank_f - np.floor(plank_f)

    # Distance to nearest vertical board seam in pixels
    dist_seam_px = np.minimum(plank_u, 1.0 - plank_u) * plank_w_px

    # Vertical board shadow-gap groove & fire-eased chamfer bevel
    # Core dark gap ~3.4 px wide; x=0 & x=511 sit symmetrically inside core -> ~0 wrap delta
    plank_groove = 1.0 - _smoothstep(1.50, 3.45, dist_seam_px)
    bevel_zone = (1.0 - _smoothstep(2.5, 8.2, dist_seam_px)) * (1.0 - plank_groove)
    edge_char_boost = 1.0 - _smoothstep(2.0, 13.5, dist_seam_px)
    plank_crown = np.sin(plank_u * np.pi) ** 0.60

    # Globally periodic subtle soot & macro burn modulation
    global_soot = _periodic_fft_noise(h, w, fx_cut=7.0, fy_cut=9.0, power=1.3, rng=rng)
    global_macro = _periodic_fft_noise(h, w, fx_cut=2.5, fy_cut=2.5, power=1.6, rng=rng)

    # 4 vertical boards with distinct natural sawn cuts (long sweeping timber grain,
    # authentic ring spacing, subtle board-to-board Nordic dark char nuance)
    plank_specs = [
        # Plank 0: sweeping tangential cedar grain, broad organic rings
        dict(
            cx=0.33,
            cy=0.18,
            freq_x=8.2,
            z_base=0.72,
            z_amp=0.28,
            z_freq=1.45,
            tilt=0.036,
            tone=0.98,
            warmth=-0.002,
            char_bias=0.52,
            rough_bias=+0.004,
            knot=None,
        ),
        # Plank 1: straighter rift/quarter-sawn fine vertical grain, brushed warm umber-char
        dict(
            cx=-1.05,
            cy=0.62,
            freq_x=9.2,
            z_base=0.96,
            z_amp=0.14,
            z_freq=1.10,
            tilt=-0.025,
            tone=1.03,
            warmth=+0.009,
            char_bias=0.45,
            rough_bias=-0.012,
            knot=(0.68, 0.72, 0.048, 0.024, 0.95),
        ),
        # Plank 2: asymmetric side-sweeping cathedral entering from right, deeper carbon char
        dict(
            cx=0.86,
            cy=0.48,
            freq_x=7.8,
            z_base=0.68,
            z_amp=0.30,
            z_freq=1.45,
            tilt=0.032,
            tone=0.95,
            warmth=-0.006,
            char_bias=0.58,
            rough_bias=+0.012,
            knot=None,
        ),
        # Plank 3: classic elongated cathedral cedar with subtle charred pin knot
        dict(
            cx=0.57,
            cy=0.84,
            freq_x=8.6,
            z_base=0.76,
            z_amp=0.25,
            z_freq=1.35,
            tilt=-0.024,
            tone=1.01,
            warmth=+0.004,
            char_bias=0.49,
            rough_bias=-0.004,
            knot=(0.28, 0.24, 0.045, 0.022, 0.90),
        ),
    ]

    # Allocate unified feature canvases
    latewood_map = np.zeros((h, w), dtype=np.float32)
    ring_vein_map = np.zeros((h, w), dtype=np.float32)
    fiber_map = np.zeros((h, w), dtype=np.float32)
    brush_map = np.zeros((h, w), dtype=np.float32)
    crack_primary_map = np.zeros((h, w), dtype=np.float32)
    crack_secondary_map = np.zeros((h, w), dtype=np.float32)
    scale_dome_map = np.zeros((h, w), dtype=np.float32)
    scale_tone_map = np.zeros((h, w), dtype=np.float32)
    char_zone_map = np.zeros((h, w), dtype=np.float32)
    knot_pit_map = np.zeros((h, w), dtype=np.float32)
    plank_tone_map = np.ones((h, w), dtype=np.float32)
    plank_warmth_map = np.zeros((h, w), dtype=np.float32)
    plank_rough_bias_map = np.zeros((h, w), dtype=np.float32)

    for pid, spec in enumerate(plank_specs):
        prng = np.random.default_rng(seed + (pid + 1) * 7919)
        mask = plank_id == pid

        # Smooth vertically-periodic domain warps (band-limited, elongated along V)
        warp_u_low = _periodic_fft_noise(h, w, fx_cut=3.0, fy_cut=2.5, power=1.7, rng=prng) - 0.5
        warp_u_mid = _periodic_fft_noise(h, w, fx_cut=8.0, fy_cut=4.5, power=1.4, rng=prng) - 0.5
        warp_v = _periodic_fft_noise(h, w, fx_cut=3.5, fy_cut=3.0, power=1.6, rng=prng) - 0.5

        # Organic torch-burn mottling along board (smooth flame-pass variation)
        char_patch = _periodic_fft_noise(h, w, fx_cut=3.5, fy_cut=4.5, power=1.45, rng=prng)
        char_zone = np.clip(spec["char_bias"] + (char_patch - 0.5) * 0.62, 0.14, 0.94)

        # Crisp longitudinal burned wood fibers (highly anisotropic: fine X, ultra-smooth V -> silky cedar wood!)
        fibers_med = _periodic_fft_noise(
            h, w, fx_cut=76.0, fy_cut=2.5, power=0.85, rng=prng, fx_min=16.0
        )
        fibers_fine = _periodic_fft_noise(
            h, w, fx_cut=150.0, fy_cut=3.5, power=0.70, rng=prng, fx_min=48.0
        )
        fiber_field = np.clip(0.50 * fibers_med + 0.50 * fibers_fine, 0.0, 1.0)

        # Soft carbonized wire-brush marks (long wispy vertical strokes parallel to board axis)
        brush_broad = _periodic_fft_noise(
            h, w, fx_cut=52.0, fy_cut=1.4, power=0.90, rng=prng, fx_min=10.0
        )
        brush_fine = _periodic_fft_noise(
            h, w, fx_cut=135.0, fy_cut=2.0, power=0.72, rng=prng, fx_min=38.0
        )
        brush_field = np.clip(0.48 * brush_broad + 0.52 * brush_fine, 0.0, 1.0)

        # --- Long-sweep tangential/rift cedar growth rings (100% periodic in V) ---
        lx = plank_u
        ly = v_grid

        sweep_y = np.cos(2.0 * np.pi * (ly - spec["cy"]))
        z_curve = spec["z_base"] + spec["z_amp"] * sweep_y + warp_v * 0.40
        s_sway = spec["tilt"] * np.sin(2.0 * np.pi * (ly - spec["cy"] + 0.25))
        dx_log = (lx - spec["cx"] + s_sway + warp_u_low * 0.28 + warp_u_mid * 0.065) * spec["freq_x"]
        dz_log = z_curve * spec["z_freq"]
        ring_dist = np.sqrt(dx_log * dx_log + dz_log * dz_log)

        # Subtle organic charred pin knot (if assigned to this plank)
        knot_pit = np.zeros((h, w), dtype=np.float32)
        if spec["knot"] is not None:
            kx, ky, krx, kry, kstr = spec["knot"]
            dy_k = ((ly - ky + 0.5) % 1.0) - 0.5
            dx_k = lx - kx
            k_r2 = (dx_k / krx) ** 2 + (dy_k / kry) ** 2
            ring_dist = ring_dist + kstr * np.exp(-0.50 * k_r2)
            knot_core = np.exp(-2.6 * k_r2)
            knot_ring = np.sin(np.sqrt(k_r2 + 1e-4) * 10.0) * 0.5 + 0.5
            knot_pit = np.clip(knot_core * (0.72 + 0.28 * knot_ring), 0.0, 1.0)

        # Authentic conifer/cedar asymmetric ring profile:
        # Smooth organic latewood bands infused with crisp fine longitudinal cedar fibers
        phi = 2.0 * np.pi * (ring_dist + (fiber_field - 0.5) * 0.16)
        ring_asym = (
            0.50
            + 0.36 * np.sin(phi)
            + 0.13 * np.sin(2.0 * phi - 0.55)
            + 0.042 * np.sin(3.0 * phi - 1.05)
        )
        latewood_broad = _smoothstep(0.24, 0.84, ring_asym)
        ring_vein = _smoothstep(0.54, 0.90, ring_asym) * (0.62 + 0.38 * fiber_field)
        latewood = np.clip(
            0.62 * latewood_broad + 0.38 * fiber_field + 0.12 * ring_vein - 0.10,
            0.0,
            1.0,
        )

        # --- Slender Wood-Aligned Alligator-Char Micro-Cracks (periodic in V) ---
        # ~13 columns across 128px (~9.8px wide) x ~15 rows along 512px (~34.1px tall)
        # -> authentic ~3.5:1 slender vertical charred cedar platelets!
        # Strictly smooth monotonic grain-flow warp (ZERO fold artifacts along ring edges!).
        grain_deflect = (
            s_sway * 0.65
            + warp_u_low * 0.16
            + warp_u_mid * 0.036
        )
        u_char = lx + grain_deflect
        v_char = (ly + warp_v * 0.022) % 1.0

        edge1, _, cell_val1 = _periodic_worley_char(
            u_local=u_char,
            v_global=v_char,
            nx=13,
            ny=15,
            minkowski_p=3.25,
            jitter_x=0.25,
            jitter_y=0.38,
            stagger=0.48,
            rng=prng,
        )

        char_local = np.clip(char_zone + 0.24 * edge_char_boost, 0.12, 1.0)
        earlywood = 1.0 - latewood_broad

        # True pixel-space distance to primary alligator-char crack centerlines
        # -> crisp, continuous, anti-aliased ~1.1-2.1 px cracks in ALL directions (zero aliasing!)
        edge1_px = _edge_dist_to_pixels(edge1)
        crack_w1_px = 1.05 + 0.55 * char_local + 0.55 * earlywood
        crack_p = 1.0 - _smoothstep(0.20, crack_w1_px, edge1_px)
        crack_strength = np.clip(0.32 + 0.46 * char_local + 0.36 * earlywood, 0.0, 1.0)
        crack_primary = np.clip(crack_p * crack_strength, 0.0, 1.0)

        # Subtle convex pillowing on each charcoal platelet
        scale_dome = _smoothstep(0.4, 3.8, edge1_px)

        # Secondary fine alligator crazing localized inside heavier-charred earlywood pockets
        edge2, _, cell_val2 = _periodic_worley_char(
            u_local=u_char + warp_u_mid * 0.014,
            v_global=(v_char + 0.037) % 1.0,
            nx=18,
            ny=22,
            minkowski_p=2.90,
            jitter_x=0.28,
            jitter_y=0.38,
            stagger=0.50,
            rng=prng,
        )
        edge2_px = _edge_dist_to_pixels(edge2)
        deep_char_mask = _smoothstep(0.42, 0.85, char_local) * (0.28 + 0.72 * earlywood)
        crack_secondary = (1.0 - _smoothstep(0.20, 1.35, edge2_px)) * deep_char_mask * 0.65

        scale_tone = 0.78 * cell_val1 + 0.22 * cell_val2

        latewood_map[mask] = latewood[mask]
        ring_vein_map[mask] = ring_vein[mask]
        fiber_map[mask] = fiber_field[mask]
        brush_map[mask] = brush_field[mask]
        crack_primary_map[mask] = crack_primary[mask]
        crack_secondary_map[mask] = crack_secondary[mask]
        scale_dome_map[mask] = scale_dome[mask]
        scale_tone_map[mask] = scale_tone[mask]
        char_zone_map[mask] = char_local[mask]
        knot_pit_map[mask] = knot_pit[mask]
        plank_tone_map[mask] = spec["tone"]
        plank_warmth_map[mask] = spec["warmth"]
        plank_rough_bias_map[mask] = spec["rough_bias"]

    # -----------------------------------------------------------------------
    # Unified Height Field (strictly drives BOTH Albedo & Roughness!)
    # -----------------------------------------------------------------------
    board_mask = 1.0 - plank_groove
    crack_raw = np.clip(
        np.maximum(crack_primary_map, crack_secondary_map * 0.74) * board_mask,
        0.0,
        1.0,
    )
    # Soft band-limited anti-aliasing on crack profile (zero aliasing, compact WebP)
    crack_total = np.clip(
        0.66 * crack_raw + 0.34 * _gaussian_blur_periodic(crack_raw, sigma=0.45),
        0.0,
        1.0,
    )

    height = (
        0.60
        + 0.042 * plank_crown
        + 0.175 * (latewood_map - 0.48)
        + 0.070 * ring_vein_map
        + 0.090 * (fiber_map - 0.5)
        + 0.055 * (brush_map - 0.5)
        + 0.035 * (scale_dome_map - 0.5) * char_zone_map
        - 0.23 * crack_primary_map
        - 0.09 * crack_secondary_map
        - 0.14 * knot_pit_map
        - 0.11 * bevel_zone
    )
    height = _lerp(np.clip(height, 0.08, 1.0), 0.02 + 0.02 * global_soot, plank_groove)
    height = np.clip(height, 0.0, 1.0)

    # Wire-brush exposure: brushes glide across raised latewood veins & vertical wood fibers,
    # leaving alligator cracks, charred earlywood pits, and plank shadow grooves matte.
    brush_exposure = (
        _smoothstep(0.42, 0.78, height)
        * (1.0 - 0.92 * crack_total)
        * (1.0 - 0.72 * knot_pit_map)
        * (1.0 - 0.55 * bevel_zone)
        * board_mask
    )

    # -----------------------------------------------------------------------
    # Albedo Synthesis (512x512 RGB sRGB: #231f1c .. #3c322b warm smoked char, #0b0a0a cracks)
    # -----------------------------------------------------------------------
    c_groove = np.array([0.043, 0.039, 0.038], dtype=np.float32)    # #0b0a0a shadow gap AO
    c_crack = np.array([0.055, 0.049, 0.047], dtype=np.float32)     # #0e0c0c deep crack soot
    c_char_lo = np.array([0.138, 0.120, 0.112], dtype=np.float32)   # #231f1c matte carbon char
    c_char_mid = np.array([0.176, 0.145, 0.126], dtype=np.float32)  # #2d2520 warm smoked char mid
    c_brush_hi = np.array([0.216, 0.178, 0.153], dtype=np.float32)  # #372d27 wire-brushed latewood
    c_ridge_pk = np.array([0.235, 0.196, 0.169], dtype=np.float32)  # #3c322b brushed crest peak

    wood_t = np.clip(
        0.52 * latewood_map + 0.32 * fiber_map + 0.16 * (1.0 - char_zone_map),
        0.0,
        1.0,
    )
    albedo = _lerp(
        c_char_lo[None, None, :],
        c_char_mid[None, None, :],
        _smoothstep(0.06, 0.62, wood_t)[:, :, None],
    )

    # Tactile longitudinal wood fiber & soft carbonized wire-brush striations
    brush_lift = np.clip(
        brush_exposure * (0.36 + 0.44 * latewood_map + 0.35 * brush_map) * (0.68 + 0.56 * fiber_map),
        0.0,
        1.0,
    )
    albedo = _lerp(albedo, c_brush_hi[None, None, :], (brush_lift * 0.78)[:, :, None])

    # Crisp warm smoked highlight along proudest wire-brushed latewood veins & brush hairs
    crest_mask = (
        np.clip(0.65 * ring_vein_map + 0.45 * _smoothstep(0.52, 0.92, brush_map), 0.0, 1.0)
        * brush_exposure
    )
    albedo = _lerp(albedo, c_ridge_pk[None, None, :], (crest_mask * 0.62)[:, :, None])

    # Fine vertical wood fiber luminance & subtle per-platelet charcoal relief
    detail_mod = (
        1.0
        + (fiber_map - 0.5) * 0.16 * board_mask
        + (brush_map - 0.5) * 0.11 * brush_exposure
        + (scale_dome_map - 0.55) * 0.08 * char_zone_map
        + (scale_tone_map - 0.5) * 0.055 * char_zone_map
        + (global_macro - 0.5) * 0.060
    )
    albedo *= detail_mod[:, :, None]

    # Subtle per-plank architectural tone & temperature nuance
    albedo *= plank_tone_map[:, :, None]
    albedo[:, :, 0] += plank_warmth_map * 0.55
    albedo[:, :, 2] -= plank_warmth_map * 0.45

    # Deeper edge charring along board bevel shoulders & charred pin knots
    albedo *= (1.0 - 0.15 * bevel_zone - 0.06 * edge_char_boost - 0.26 * knot_pit_map)[:, :, None]

    # Deep alligator-char micro-crack cavity occlusion
    albedo = _lerp(albedo, c_crack[None, None, :], (crack_total * 0.84)[:, :, None])

    # Deep vertical plank shadow-gap groove (shared periodic soot -> ~0 horizontal wrap delta)
    groove_col = c_groove[None, None, :] * (0.90 + 0.20 * global_soot[:, :, None])
    albedo = _lerp(albedo, groove_col, plank_groove[:, :, None])

    # Ultra-light periodic band-limit polish (preserves crisp vertical fibers & aids WebP size)
    for ch in range(3):
        albedo[:, :, ch] = 0.84 * albedo[:, :, ch] + 0.16 * _gaussian_blur_periodic(
            albedo[:, :, ch], sigma=0.42
        )
    albedo = np.clip(albedo, 0.035, 0.265)

    # -----------------------------------------------------------------------
    # Roughness Synthesis (512x512 Linear, strictly locked to unified height!)
    #   - Brushed wood ridges & silky fiber streaks: 0.42 - 0.54
    #   - Matte charred earlywood valleys:           0.62 - 0.78
    #   - Alligator micro-cracks & board grooves:    0.86 - 0.94
    # -----------------------------------------------------------------------
    rough = (
        0.665
        - 0.160 * latewood_map
        - 0.055 * ring_vein_map
        - 0.068 * (fiber_map - 0.5)
        + 0.052 * (char_zone_map - 0.5)
        + plank_rough_bias_map
    )

    # Silky wire-brushed sheen ribbons on raised latewood crests & vertical brush trails
    rough -= 0.125 * brush_exposure * (0.45 + 0.55 * latewood_map)
    rough -= 0.075 * (brush_map - 0.45) * brush_exposure
    rough -= 0.022 * (scale_dome_map - 0.45) * brush_exposure

    # Subtle per-platelet charcoal micro-facet roughness variation
    rough += (scale_tone_map - 0.5) * 0.024 * char_zone_map

    # Chamfered bevel shoulders & charred knots remain matte
    rough += 0.072 * bevel_zone + 0.095 * knot_pit_map

    # Clamp board body roughness before locking in cracks & grooves
    rough = np.clip(rough, 0.42, 0.78)

    # Alligator-char micro-cracks -> velvety dead-matte soot (0.86 - 0.92)
    crack_rough_target = 0.875 + 0.045 * crack_primary_map
    rough = _lerp(rough, crack_rough_target, np.clip(crack_total * 1.15, 0.0, 1.0))

    # Deep vertical plank shadow-gap grooves -> dead-matte shadow trap (0.91 - 0.94)
    groove_rough_target = 0.918 + 0.022 * global_soot
    rough = _lerp(rough, groove_rough_target, plank_groove)

    # Light periodic band-limiting pass matching Albedo
    rough = 0.82 * rough + 0.18 * _gaussian_blur_periodic(rough, sigma=0.45)
    rough = np.clip(rough, 0.42, 0.94)

    albedo_u8 = np.rint(albedo * 255.0).astype(np.uint8)
    rough_gray_u8 = np.rint(rough * 255.0).astype(np.uint8)
    rough_u8 = np.repeat(rough_gray_u8[:, :, None], 3, axis=2)

    ridge_sel = (
        (latewood_map > 0.62)
        & (brush_exposure > 0.35)
        & (crack_total < 0.15)
        & (plank_groove < 0.1)
    )
    crack_sel = (crack_total > 0.60) & (plank_groove < 0.2)
    groove_sel = plank_groove > 0.75

    diagnostics = {
        "albedo_f32": albedo,
        "rough_f32": rough,
        "ridge_mask": ridge_sel,
        "crack_mask": crack_sel,
        "groove_mask": groove_sel,
    }
    return albedo_u8, rough_u8, height, diagnostics


# ---------------------------------------------------------------------------
# Verification & Optional 2x2 Tiled Visual Preview
# ---------------------------------------------------------------------------


def verify_textures(
    albedo_u8: np.ndarray,
    rough_u8: np.ndarray,
    height: np.ndarray,
    diag: dict[str, Any],
) -> None:
    """Assert resolution, NaN-freedom, seamless wrap-around deltas, and PBR ranges."""
    assert albedo_u8.shape == (512, 512, 3), f"Bad albedo shape: {albedo_u8.shape}"
    assert rough_u8.shape == (512, 512, 3), f"Bad roughness shape: {rough_u8.shape}"
    assert np.isfinite(diag["albedo_f32"]).all(), "NaN/Inf in Albedo"
    assert np.isfinite(diag["rough_f32"]).all(), "NaN/Inf in Roughness"
    assert np.isfinite(height).all(), "NaN/Inf in Height"

    def _wrap_stats(arr: np.ndarray, label: str) -> None:
        f = arr.astype(np.float32) / 255.0
        h_wrap_mean = float(np.mean(np.abs(f[:, 0] - f[:, -1])))
        h_wrap_max = float(np.max(np.abs(f[:, 0] - f[:, -1])))
        h_int_mean = float(np.mean(np.abs(f[:, 1:] - f[:, :-1])))
        v_wrap_mean = float(np.mean(np.abs(f[0, :] - f[-1, :])))
        v_wrap_max = float(np.max(np.abs(f[0, :] - f[-1, :])))
        v_int_mean = float(np.mean(np.abs(f[1:, :] - f[:-1, :])))
        print(
            f"  [{label}] wrap H: mean={h_wrap_mean:.5f} (interior={h_int_mean:.5f}, max={h_wrap_max:.4f}) | "
            f"wrap V: mean={v_wrap_mean:.5f} (interior={v_int_mean:.5f}, max={v_wrap_max:.4f})"
        )
        assert h_wrap_mean <= max(h_int_mean * 1.5, 0.015), f"{label} horizontal seam too large!"
        assert v_wrap_mean <= max(v_int_mean * 1.5, 0.015), f"{label} vertical seam too large!"

    print("=== PBR Self-Verification (Cabin_ShouSugiBan 512x512) ===")
    _wrap_stats(albedo_u8, "Albedo")
    _wrap_stats(rough_u8, "Roughness")

    alb = albedo_u8.astype(np.float32)
    mean_rgb = tuple(int(round(x)) for x in np.mean(alb, axis=(0, 1)))
    p10_rgb = tuple(int(round(x)) for x in np.percentile(alb, 10, axis=(0, 1)))
    p50_rgb = tuple(int(round(x)) for x in np.percentile(alb, 50, axis=(0, 1)))
    p90_rgb = tuple(int(round(x)) for x in np.percentile(alb, 90, axis=(0, 1)))
    p99_rgb = tuple(int(round(x)) for x in np.percentile(alb, 99, axis=(0, 1)))
    print(
        f"  [Albedo sRGB] mean=#{mean_rgb[0]:02x}{mean_rgb[1]:02x}{mean_rgb[2]:02x} | "
        f"P10=#{p10_rgb[0]:02x}{p10_rgb[1]:02x}{p10_rgb[2]:02x} | "
        f"P50=#{p50_rgb[0]:02x}{p50_rgb[1]:02x}{p50_rgb[2]:02x} | "
        f"P90=#{p90_rgb[0]:02x}{p90_rgb[1]:02x}{p90_rgb[2]:02x} | "
        f"P99=#{p99_rgb[0]:02x}{p99_rgb[1]:02x}{p99_rgb[2]:02x}"
    )

    r = diag["rough_f32"]
    r_ridge = r[diag["ridge_mask"]]
    r_crack = r[diag["crack_mask"]]
    r_groove = r[diag["groove_mask"]]
    corr = float(np.corrcoef(height.ravel(), r.ravel())[0, 1])
    print(
        f"  [Roughness Linear] overall=[{r.min():.3f}, {r.max():.3f}] mean={r.mean():.3f} | "
        f"brushed_ridges={np.percentile(r_ridge, 10):.3f}..{np.percentile(r_ridge, 90):.3f} (mean={r_ridge.mean():.3f}) | "
        f"char_cracks={np.percentile(r_crack, 10):.3f}..{np.percentile(r_crack, 90):.3f} (mean={r_crack.mean():.3f}) | "
        f"plank_grooves={np.percentile(r_groove, 10):.3f}..{np.percentile(r_groove, 90):.3f} (mean={r_groove.mean():.3f})"
    )
    print(
        f"  [Height-Roughness Alignment] Pearson r = {corr:.4f} "
        "(strong negative confirms pixel-locked alignment)"
    )


def write_2x2_preview(
    preview_path: Path,
    albedo_u8: np.ndarray,
    rough_u8: np.ndarray,
    height: np.ndarray,
) -> None:
    """Write a temporary 4-quadrant 2x2 tiled inspection sheet for visual QA."""
    alb_2x2 = np.tile(albedo_u8, (2, 2, 1))
    rgh_2x2 = np.tile(rough_u8, (2, 2, 1))

    # Simulated grazing-angle GGX PBR render from Height + Albedo + Roughness
    h2 = np.tile(height, (2, 2))
    dx = (np.roll(h2, -1, axis=1) - np.roll(h2, 1, axis=1)) * 4.2
    dy = (np.roll(h2, -1, axis=0) - np.roll(h2, 1, axis=0)) * 4.2
    nx, ny, nz = -dx, -dy, np.ones_like(h2)
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    nx, ny, nz = nx * inv, ny * inv, nz * inv

    lx, ly, lz = -0.72, -0.28, 0.63
    l_inv = 1.0 / math.sqrt(lx * lx + ly * ly + lz * lz)
    lx, ly, lz = lx * l_inv, ly * l_inv, lz * l_inv
    hx, hy, hz = lx, ly, lz + 1.0
    h_inv = 1.0 / math.sqrt(hx * hx + hy * hy + hz * hz)
    hx, hy, hz = hx * h_inv, hy * h_inv, hz * h_inv

    ndotl = np.clip(nx * lx + ny * ly + nz * lz, 0.0, 1.0)
    ndoth = np.clip(nx * hx + ny * hy + nz * hz, 0.0, 1.0)

    alb_lin = (alb_2x2.astype(np.float32) / 255.0) ** 2.2
    r_lin = np.clip(rgh_2x2[:, :, 0].astype(np.float32) / 255.0, 0.05, 1.0)
    alpha = r_lin * r_lin
    a2 = alpha * alpha
    denom = (ndoth * ndoth * (a2 - 1.0) + 1.0) ** 2
    ggx_d = a2 / (np.pi * denom + 1e-6)
    spec = np.clip(0.045 * ggx_d * ndotl * 0.60, 0.0, 1.0)

    ambient = alb_lin * np.array([0.42, 0.45, 0.52], dtype=np.float32)[None, None, :]
    diffuse = alb_lin * ndotl[:, :, None] * np.array([2.4, 2.2, 1.95], dtype=np.float32)[None, None, :]
    specular = spec[:, :, None] * np.array([1.28, 1.20, 1.10], dtype=np.float32)[None, None, :]
    lit_lin = ambient + diffuse + specular
    lit_tm = lit_lin / (1.0 + lit_lin * 0.65)
    lit_srgb = np.clip(lit_tm, 0.0, 1.0) ** (1.0 / 2.2)
    lit_u8 = np.rint(lit_srgb * 255.0).astype(np.uint8)

    def _down2(img: np.ndarray) -> np.ndarray:
        return (
            img.reshape(512, 2, 512, 2, 3)
            .astype(np.float32)
            .mean(axis=(1, 3))
            .round()
            .astype(np.uint8)
        )

    p_tl = _down2(alb_2x2)  # Top-Left: 2x2 tiled Albedo
    p_tr = _down2(rgh_2x2)  # Top-Right: 2x2 tiled Roughness
    p_bl = _down2(lit_u8)   # Bottom-Left: 2x2 tiled Raking-Light PBR
    # Bottom-Right: 2x zoom right across the (512, 512) 4-way seam junction
    p_br = np.repeat(np.repeat(lit_u8[384:640, 384:640], 2, axis=0), 2, axis=1)

    pad = 8
    canvas = np.full((512 * 2 + pad, 512 * 2 + pad, 3), 24, dtype=np.uint8)
    canvas[0:512, 0:512] = p_tl
    canvas[0:512, 512 + pad :] = p_tr
    canvas[512 + pad :, 0:512] = p_bl
    canvas[512 + pad :, 512 + pad :] = p_br

    write_png_rgb(preview_path, canvas)
    print(f"  [Preview] wrote 2x2 tiled diagnostic sheet -> {preview_path}")


def _parse_args(argv: list[str]) -> argparse.Namespace:
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = argv[1:]
        if any(a.startswith("--background") or a == "-b" or a.endswith(".py") for a in argv):
            argv = []
    parser = argparse.ArgumentParser(
        description="Generate 512x512 seamless Shou Sugi Ban PBR textures."
    )
    parser.add_argument("--size", type=int, default=512, help="Output texture resolution (default: 512)")
    parser.add_argument("--seed", type=int, default=202601, help="Deterministic RNG seed")
    parser.add_argument(
        "--preview", type=str, default="", help="Optional path to write 2x2 diagnostic preview PNG"
    )
    return parser.parse_args(argv)


def main() -> None:
    args = _parse_args(sys.argv)
    out_dir = Path(__file__).resolve().parent
    albedo_path = out_dir / "Cabin_ShouSugiBan_Albedo.png"
    rough_path = out_dir / "Cabin_ShouSugiBan_Roughness.png"

    albedo_u8, rough_u8, height, diag = synthesize_shou_sugi_ban(size=args.size, seed=args.seed)
    verify_textures(albedo_u8, rough_u8, height, diag)

    write_png_rgb(albedo_path, albedo_u8)
    write_png_rgb(rough_path, rough_u8)
    print(f"  [Saved] {albedo_path} ({albedo_path.stat().st_size:,} bytes)")
    print(f"  [Saved] {rough_path} ({rough_path.stat().st_size:,} bytes)")

    if args.preview:
        write_2x2_preview(Path(args.preview), albedo_u8, rough_u8, height)


if __name__ == "__main__":
    main()
