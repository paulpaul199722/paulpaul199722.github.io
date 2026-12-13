#!/usr/bin/env python3
"""Procedural seamless 512x512 Nordic oiled Walnut & Cedar flooring PBR generator.

Outputs (written beside this script in `home-src/blender/textures/cabin_pbr/`):
  - `Cabin_WalnutCedar_Albedo.png`    (512x512 8-bit RGB, sRGB)
  - `Cabin_WalnutCedar_Roughness.png` (512x512 8-bit RGB, Linear Non-Color)

Design highlights:
  - Strictly 100% periodic on both X and Y (`512x512` band-limited `irfft2` fields;
    course 0 wraps across top/bottom borders and wrapping planks use a continuous
    longitudinal parameter `t` across `u=0/1` so zero border seam can appear while
    every physical butt-joint cleanly separates two distinct boards).
  - 7 staggered Nordic architectural plank courses (`~73px` wide, 160-512px long)
    with crisp micro-bevel V-grooves and hairline end butt-joints.
  - Combines quarter-sawn soft straight/sweeping rift grain (~60% of boards) and
    elongated flat-sawn cathedral crown arches (~40% of boards), dense fine wood
    fibers, hairline elongated vascular pores (no thick stripes), and physically
    aligned roughness (`0.34-0.48` oiled wood face, `0.56-0.74` pores & seams).
  - Zero per-pixel white noise so WebP compression in `optimize-glb.mjs` stays compact.

Usage:
  /Applications/Blender.app/Contents/Resources/5.3/python/bin/python3.13 gen_pbr_02_walnut_cedar.py
  /opt/homebrew/bin/blender --background --factory-startup --python-exit-code 1 --python gen_pbr_02_walnut_cedar.py -- --preview /tmp/pbr02_2x2_preview.png
"""

from __future__ import annotations

import argparse
import struct
import sys
import zlib
from pathlib import Path
from typing import Iterable

import numpy as np

SIZE = 512
N_ROWS = 7
SEED = 20261214

# Staggered vertical butt-joints (normalized u in [0, 1)) across 7 courses.
# Mix of 1-joint full-tile boards (~512px) and 2-joint boards (~164-348px),
# keeping >= 0.11 away from u=0/1 and >= 0.15 separation between adjacent courses.
COURSE_JOINTS: tuple[tuple[float, ...], ...] = (
    (0.38,),
    (0.13, 0.69),
    (0.49,),
    (0.22, 0.81),
    (0.62,),
    (0.12, 0.48),
    (0.79,),
)


# ---------------------------------------------------------------------------
# Pure-Python Deterministic PNG Writer (no PIL dependency required)
# ---------------------------------------------------------------------------


def _png_chunk(tag: bytes, payload: bytes) -> bytes:
    crc = zlib.crc32(tag + payload) & 0xFFFFFFFF
    return struct.pack(">I", len(payload)) + tag + payload + struct.pack(">I", crc)


def write_png_rgb(path: Path, rgb_u8: np.ndarray, *, srgb: bool) -> None:
    """Write a 512x512 8-bit RGB PNG with explicit sRGB or Linear gAMA metadata."""
    if rgb_u8.dtype != np.uint8 or rgb_u8.ndim != 3 or rgb_u8.shape[2] != 3:
        raise ValueError(f"Expected uint8 (H, W, 3) array, got {rgb_u8.shape} {rgb_u8.dtype}")
    h, w, _ = rgb_u8.shape
    raw_rows = b"".join(b"\x00" + rgb_u8[y].tobytes() for y in range(h))
    compressed = zlib.compress(raw_rows, level=9)

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    chunks = [
        b"\x89PNG\r\n\x1a\n",
        _png_chunk(b"IHDR", ihdr),
    ]
    if srgb:
        chunks.append(_png_chunk(b"sRGB", b"\x00"))
        chunks.append(_png_chunk(b"gAMA", struct.pack(">I", 45455)))
    else:
        chunks.append(_png_chunk(b"gAMA", struct.pack(">I", 100000)))
    chunks.append(_png_chunk(b"IDAT", compressed))
    chunks.append(_png_chunk(b"IEND", b""))

    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(b"".join(chunks))


# ---------------------------------------------------------------------------
# Periodic Band-Limited Synthesis Helpers
# ---------------------------------------------------------------------------


def periodic_fbm(
    size: int,
    kx_max: int,
    ky_max: int,
    power: float,
    rng: np.random.Generator,
    *,
    kx_min: int = 0,
    ky_min: int = 0,
    aniso_x: float = 1.0,
    aniso_y: float = 1.0,
) -> np.ndarray:
    """Synthesize a smooth, zero-mean, strictly periodic band-limited 2D field in [-1, 1]."""
    ky_idx = np.fft.fftfreq(size, d=1.0 / size)
    kx_idx = np.fft.fftfreq(size, d=1.0 / size)
    ky2 = (ky_idx[:, None] / aniso_y) ** 2
    kx2 = (kx_idx[None, :] / aniso_x) ** 2
    r2 = ky2 + kx2

    ax = np.abs(kx_idx[None, :])
    ay = np.abs(ky_idx[:, None])
    mask = (ax >= kx_min) & (ax <= kx_max) & (ay >= ky_min) & (ay <= ky_max)
    mask[0, 0] = False

    amp = np.zeros((size, size), dtype=np.float32)
    amp[mask] = (r2[mask] + 0.5) ** (-power * 0.5)

    phases = rng.uniform(0.0, 2.0 * np.pi, size=(size, size)).astype(np.float32)
    gauss = rng.normal(0.0, 1.0, size=(size, size)).astype(np.float32)
    spec = amp * gauss * (np.cos(phases) + 1j * np.sin(phases))

    field = np.fft.ifft2(spec).real.astype(np.float32)
    std = float(np.std(field))
    if std > 1e-8:
        field /= std
    return np.tanh(field * 0.48).astype(np.float32)


def smoothstep(edge0: float, edge1: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def srgb_hex_to_float(hex_str: str) -> np.ndarray:
    h = hex_str.lstrip("#")
    return np.array([int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)], dtype=np.float32) / 255.0


# ---------------------------------------------------------------------------
# Wood Floorboards PBR Generator
# ---------------------------------------------------------------------------


def generate_walnut_cedar_maps(size: int = SIZE, seed: int = SEED) -> tuple[np.ndarray, np.ndarray]:
    """Generate 100% seamless 512x512 Albedo (sRGB uint8) & Roughness (Linear uint8)."""
    rng = np.random.default_rng(seed)

    u = np.linspace(0.0, 1.0, size, endpoint=False, dtype=np.float32)[None, :]
    v = np.linspace(0.0, 1.0, size, endpoint=False, dtype=np.float32)[:, None]

    # Shift courses by half a plank height so y=0 and y=size-1 stay inside course 0
    v_shift = (v + 0.5 / N_ROWS) % 1.0
    course_f = v_shift * N_ROWS
    course_id_1d = np.floor(course_f[:, 0]).astype(np.int32) % N_ROWS
    v_frac = course_f - np.floor(course_f)
    v_board = v_frac - 0.5  # [-0.5, 0.5] across each plank width

    px_per_course = float(size) / float(N_ROWS)
    dy_px = np.minimum(v_frac, 1.0 - v_frac) * px_per_course

    # Build staggered board IDs, continuous longitudinal `t_board in [0, 1)`, and butt-joint distance
    board_id = np.zeros((size, size), dtype=np.int32)
    t_board = np.zeros((size, size), dtype=np.float32)
    dx_joint_px = np.full((size, size), float(size), dtype=np.float32)
    board_spans: list[float] = []

    next_board_id = 0
    for r in range(N_ROWS):
        joints = sorted(COURSE_JOINTS[r])
        row_mask = course_id_1d == r
        u_row = u[0]

        seg_id_1d = np.zeros(size, dtype=np.int32)
        t_row_1d = np.zeros(size, dtype=np.float32)
        n_segs = len(joints)
        for s_idx in range(n_segs):
            j_start = joints[s_idx]
            if n_segs == 1:
                # Single continuous plank wrapping across u=1 -> u=0 and meeting at j_start
                in_seg = np.ones(size, dtype=bool)
                span = 1.0
                t_vals = (u_row - j_start) % 1.0
            else:
                j_end = joints[(s_idx + 1) % n_segs]
                if j_start < j_end:
                    in_seg = (u_row >= j_start) & (u_row < j_end)
                    span = j_end - j_start
                    t_vals = (u_row - j_start) / span
                else:
                    in_seg = (u_row >= j_start) | (u_row < j_end)
                    span = (1.0 - j_start) + j_end
                    t_vals = ((u_row - j_start) % 1.0) / span
            seg_id_1d[in_seg] = next_board_id
            t_row_1d[in_seg] = t_vals[in_seg]
            board_spans.append(span)
            next_board_id += 1

        board_id[row_mask, :] = seg_id_1d[None, :]
        t_board[row_mask, :] = t_row_1d[None, :]

        dist_u = np.ones(size, dtype=np.float32)
        for j in joints:
            d = np.abs(((u_row - j + 0.5) % 1.0) - 0.5)
            dist_u = np.minimum(dist_u, d)
        dx_joint_px[row_mask, :] = (dist_u * float(size))[None, :]

    n_boards = next_board_id

    # Periodic anisotropic band-limited & band-pass fields (zero low-freq pore blotches, compact WebP)
    n_bank = 6
    warp_lo_bank = [
        periodic_fbm(size, kx_max=4, ky_max=10, power=2.4, rng=rng, aniso_x=0.45, aniso_y=1.0)
        for _ in range(n_bank)
    ]
    warp_mid_bank = [
        periodic_fbm(size, kx_max=7, ky_max=28, power=2.0, rng=rng, aniso_x=0.30, aniso_y=1.0)
        for _ in range(n_bank)
    ]
    fiber_fine_bank = [
        periodic_fbm(size, kx_min=1, kx_max=7, ky_min=24, ky_max=175, power=1.15, rng=rng, aniso_x=0.09, aniso_y=1.0)
        for _ in range(n_bank)
    ]
    pore_bank = [
        periodic_fbm(size, kx_min=2, kx_max=14, ky_min=24, ky_max=108, power=1.05, rng=rng, aniso_x=0.14, aniso_y=1.0)
        for _ in range(n_bank)
    ]
    sheen_bank = [
        periodic_fbm(size, kx_max=4, ky_max=12, power=2.2, rng=rng, aniso_x=0.60, aniso_y=1.0)
        for _ in range(n_bank)
    ]

    latewood_field = np.zeros((size, size), dtype=np.float32)
    fiber_field = np.zeros((size, size), dtype=np.float32)
    pore_field = np.zeros((size, size), dtype=np.float32)
    board_tone = np.zeros((size, size), dtype=np.float32)
    board_warmth = np.zeros((size, size), dtype=np.float32)
    board_long_grad = np.zeros((size, size), dtype=np.float32)
    board_sheen_var = np.zeros((size, size), dtype=np.float32)

    # Balanced mix: 4 elongated cathedral boards + 6 soft straight/sweeping rift boards
    # Placed intentionally to avoid diagonal repetition across 2x2 tiling
    cathedral_flags = [False, True, False, True, False, False, True, False, True, False][:n_boards]
    # Cohesive organic board tones (avoids high-contrast checkerboard tiling while keeping warm depth)
    tone_levels = np.array([0.42, 0.58, 0.34, 0.66, 0.48, 0.38, 0.62, 0.50, 0.32, 0.56], dtype=np.float32)[:n_boards]

    for b in range(n_boards):
        mask = board_id == b
        if not np.any(mask):
            continue

        span = board_spans[b]
        bank_idx = b % n_bank
        sx = int(rng.integers(0, size))
        sy = int(rng.integers(0, size))

        w_lo = np.roll(warp_lo_bank[bank_idx], shift=(sy, sx), axis=(0, 1))
        w_mid = np.roll(warp_mid_bank[(bank_idx + 2) % n_bank], shift=(sy // 2, sx), axis=(0, 1))
        fib_f = np.roll(fiber_fine_bank[(bank_idx + 1) % n_bank], shift=(sy, sx // 2), axis=(0, 1))
        por_n = np.roll(pore_bank[(bank_idx + 3) % n_bank], shift=(sy // 2, sx // 2), axis=(0, 1))
        shn_n = np.roll(sheen_bank[bank_idx], shift=(sy, sx), axis=(0, 1))

        # `t_board` runs monotonically [0..1) from left joint to right joint without breaking across u=0/1
        t = t_board
        if cathedral_flags[b]:
            # Elongated parabolic cathedral crown arch (open-ended architectural veneer, never bullseye eggs)
            t_peak = float(rng.uniform(0.30, 0.70))
            v_off = float(rng.uniform(-0.08, 0.08))
            z_base = float(rng.uniform(0.04, 0.11))
            z_curve = float(rng.uniform(0.34, 0.62)) * (0.72 + 0.48 * span)
            z_slice = z_base + z_curve * ((t - t_peak) ** 2) + 0.075 * w_lo + 0.018 * w_mid
            y_slice = (v_board - v_off) * float(rng.uniform(0.88, 1.12)) + 0.065 * w_lo + 0.016 * w_mid
            ring_freq = float(rng.uniform(9.5, 12.8))
            ring_coord = np.sqrt(y_slice * y_slice + z_slice * z_slice) * ring_freq
        else:
            # Straight / gently sweeping quarter-sawn & rift-cut Nordic grain
            slope = float(rng.uniform(-0.72, 0.72)) * span
            bow = float(rng.uniform(-0.18, 0.18)) * np.sin(np.pi * t)
            ring_freq = float(rng.uniform(7.8, 11.2))
            ring_coord = (v_board + float(rng.uniform(-0.35, 0.35))) * ring_freq + slope * t + bow + 0.24 * w_lo + 0.075 * w_mid

        phase0 = float(rng.uniform(0.0, 2.0 * np.pi))
        theta = 2.0 * np.pi * ring_coord + phase0

        # Asymmetric earlywood/latewood ring profile with irregular organic ring strength
        skew = np.sin(theta + 0.45 * np.sin(theta))
        late_primary = np.clip(0.5 - 0.5 * skew, 0.0, 1.0) ** 1.25
        sub_ring = np.clip(0.5 + 0.5 * np.sin(theta * 2.0 + 0.85 * w_mid), 0.0, 1.0) ** 1.85
        vigor = 0.64 + 0.36 * np.sin(0.31 * theta + 1.6 * w_lo + float(rng.uniform(0.0, 6.28)))
        late = np.clip((0.76 * late_primary + 0.24 * sub_ring) * vigor, 0.0, 1.0)

        # Crisp fine longitudinal wood fibers following grain & natural fiber field
        fib_harm = 0.5 + 0.5 * np.sin(theta * 3.0 + 0.5 * w_mid)
        fib = np.clip(0.42 * fib_harm + 0.58 * (0.5 + 0.5 * fib_f), 0.0, 1.0)

        # Grain-following elongated vascular pores (sleek vessel dashes along rings)
        pore_track = np.clip(0.5 + 0.5 * np.cos(theta * 4.0 + 0.65 * fib_f), 0.0, 1.0) ** 4.0
        pore_dash = smoothstep(0.50, 0.80, 0.5 + 0.5 * por_n)
        pore_gate = 0.55 + 0.45 * (1.0 - late_primary)
        pore = np.clip(pore_track * pore_dash * pore_gate * 1.40, 0.0, 1.0)

        latewood_field[mask] = late[mask]
        fiber_field[mask] = fib[mask]
        pore_field[mask] = pore[mask]
        board_tone[mask] = tone_levels[b]
        board_warmth[mask] = float(rng.uniform(-0.022, 0.022))
        board_long_grad[mask] = np.clip(0.5 + 0.26 * (t - 0.5) * float(rng.choice([-1.0, 1.0])) + 0.36 * w_lo, 0.0, 1.0)[mask]
        board_sheen_var[mask] = shn_n[mask]

    # -----------------------------------------------------------------------
    # Albedo Composition (Calm Nordic Smoked Walnut #49382b..#755d49, lower orange chroma)
    # -----------------------------------------------------------------------
    c_deep_walnut = srgb_hex_to_float("#49382b")   # deep smoked Nordic walnut
    c_mid_walnut = srgb_hex_to_float("#5e4a3a")    # calm mid smoked walnut
    c_honey_cedar = srgb_hex_to_float("#755d49")   # warm muted smoked oak-walnut accent
    c_late_rich = srgb_hex_to_float("#3a2b20")     # rich dark walnut latewood ring accent
    c_pore_dark = srgb_hex_to_float("#31241b")     # subtle dark vascular pore
    c_seam_shadow = srgb_hex_to_float("#211812")   # crisp dark micro-bevel seam shadow

    board_base = (
        c_deep_walnut[None, None, :] * (1.0 - board_tone[:, :, None])
        + c_honey_cedar[None, None, :] * board_tone[:, :, None]
    )
    warmth_vec = np.array([0.016, 0.008, -0.012], dtype=np.float32)
    board_base = np.clip(board_base + board_warmth[:, :, None] * warmth_vec[None, None, :], 0.0, 1.0)

    col_early = np.clip(
        board_base * (0.94 + 0.14 * board_long_grad[:, :, None])
        + (c_honey_cedar[None, None, :] - board_base) * 0.28 * fiber_field[:, :, None],
        c_deep_walnut[None, None, :] * 0.92,
        c_honey_cedar[None, None, :] * 1.04,
    )
    col_late = np.clip(
        board_base * 0.66 + c_late_rich[None, None, :] * 0.34,
        c_late_rich[None, None, :],
        c_mid_walnut[None, None, :] * 0.92,
    )

    albedo = (
        col_early * (1.0 - latewood_field[:, :, None] * 0.74)
        + col_late * (latewood_field[:, :, None] * 0.74)
    )

    # Crisp fine wood fiber variation
    albedo *= 0.94 + 0.11 * fiber_field[:, :, None]

    # Delicate grain-aligned vascular pores
    albedo = albedo * (1.0 - pore_field[:, :, None] * 0.36) + c_pore_dark[None, None, :] * (
        pore_field[:, :, None] * 0.36
    )

    # Subtle end-grain oil absorption near butt-joints
    end_absorb = np.exp(-dx_joint_px / 3.5) * 0.08
    albedo *= 1.0 - end_absorb[:, :, None]

    # Crisp precision-milled micro-bevel plank seams (stronger dark groove separation)
    h_bevel = 1.0 - smoothstep(0.65, 2.50, dy_px)
    h_core = 1.0 - smoothstep(0.20, 1.05, dy_px)
    v_bevel = 1.0 - smoothstep(0.50, 1.95, dx_joint_px)
    v_core = 1.0 - smoothstep(0.20, 0.88, dx_joint_px)

    bevel_mask = np.maximum(h_bevel * 0.62, v_bevel * 0.54)
    core_mask = np.maximum(h_core * 0.95, v_core * 0.88)
    seam_strength = np.clip(np.maximum(bevel_mask, core_mask), 0.0, 1.0)

    albedo = albedo * (1.0 - seam_strength[:, :, None]) + c_seam_shadow[None, None, :] * seam_strength[:, :, None]
    albedo_u8 = np.clip(np.round(albedo * 255.0), 0, 255).astype(np.uint8)

    # -----------------------------------------------------------------------
    # Roughness Composition (Natural Hardwax-Oil Satin: [0.54..0.68] wood, [0.82..0.92] pores/seams)
    # -----------------------------------------------------------------------
    r_wood = (
        0.648
        - 0.095 * latewood_field
        - 0.036 * fiber_field
        + 0.026 * board_sheen_var
        + 0.020 * (0.5 - board_tone)
    )
    r_wood = np.clip(r_wood, 0.54, 0.68)

    # Grain-aligned hairline open pores step cleanly to matte 0.82-0.88
    pore_mask = smoothstep(0.20, 0.78, pore_field) * 0.90
    r_pore_target = 0.82 + 0.06 * pore_field
    rough = r_wood * (1.0 - pore_mask) + r_pore_target * pore_mask

    # Micro-bevel chamfers & recessed seams reach matte 0.82-0.92
    seam_rough_factor = np.clip(np.maximum(h_bevel * 0.84, v_bevel * 0.78), 0.0, 1.0)
    seam_rough_factor = np.maximum(seam_rough_factor, np.maximum(h_core, v_core * 0.95))
    r_seam_target = 0.82 + 0.09 * np.maximum(h_core, v_core * 0.92) + 0.03 * bevel_mask
    rough = rough * (1.0 - seam_rough_factor) + np.clip(r_seam_target, 0.82, 0.92) * seam_rough_factor

    rough = np.clip(rough, 0.54, 0.92)
    rough_gray_u8 = np.clip(np.round(rough * 255.0), 0, 255).astype(np.uint8)
    rough_u8 = np.repeat(rough_gray_u8[:, :, None], 3, axis=2)

    return albedo_u8, rough_u8


# ---------------------------------------------------------------------------
# Self-Verification & Preview
# ---------------------------------------------------------------------------


def _wrap_stats(arr: np.ndarray) -> tuple[float, float, float, float]:
    """Return mean and max abs edge delta across horizontal and vertical wrap seams."""
    a = arr.astype(np.float32)
    h_diff = np.abs(a[:, -1] - a[:, 0])
    v_diff = np.abs(a[-1, :] - a[0, :])
    return (
        float(np.mean(h_diff)),
        float(np.max(h_diff)),
        float(np.mean(v_diff)),
        float(np.max(v_diff)),
    )


def _interior_step_stats(arr: np.ndarray) -> tuple[float, float]:
    a = arr.astype(np.float32)
    hx = np.abs(a[:, 1:] - a[:, :-1])
    vy = np.abs(a[1:, :] - a[:-1, :])
    return float(np.mean(hx)), float(np.mean(vy))


def build_2x2_preview(albedo_u8: np.ndarray, rough_u8: np.ndarray, out_path: Path) -> None:
    """Create a 2x2 tiled side-by-side preview (left: Albedo 2x2, right: Roughness 2x2)."""
    alb_2x2 = np.tile(albedo_u8, (2, 2, 1))
    rgh_2x2 = np.tile(rough_u8, (2, 2, 1))
    divider = np.full((alb_2x2.shape[0], 8, 3), 24, dtype=np.uint8)
    combined = np.concatenate([alb_2x2, divider, rgh_2x2], axis=1)
    write_png_rgb(out_path, combined, srgb=True)


def parse_args(argv: Iterable[str]) -> argparse.Namespace:
    args_list = list(argv)
    if "--" in args_list:
        args_list = args_list[args_list.index("--") + 1 :]
    parser = argparse.ArgumentParser(description="Generate seamless 512x512 Cabin_WalnutCedar PBR maps.")
    parser.add_argument("--preview", type=Path, default=None, help="Optional 2x2 tiled preview PNG path.")
    return parser.parse_args(args_list)


def main(argv: Iterable[str] | None = None) -> int:
    opts = parse_args(sys.argv[1:] if argv is None else argv)
    out_dir = Path(__file__).resolve().parent
    albedo_path = out_dir / "Cabin_WalnutCedar_Albedo.png"
    rough_path = out_dir / "Cabin_WalnutCedar_Roughness.png"

    albedo_u8, rough_u8 = generate_walnut_cedar_maps(SIZE, SEED)

    assert albedo_u8.shape == (SIZE, SIZE, 3)
    assert rough_u8.shape == (SIZE, SIZE, 3)
    assert np.all(np.isfinite(albedo_u8)) and np.all(np.isfinite(rough_u8))

    r_norm = rough_u8[:, :, 0].astype(np.float32) / 255.0
    r_min, r_max = float(r_norm.min()), float(r_norm.max())
    assert 0.52 <= r_min <= 0.58, f"Unexpected roughness min {r_min:.3f}"
    assert 0.86 <= r_max <= 0.94, f"Unexpected roughness max {r_max:.3f}"

    ah_mean, ah_max, av_mean, av_max = _wrap_stats(albedo_u8)
    rh_mean, rh_max, rv_mean, rv_max = _wrap_stats(rough_u8)
    ix_mean, iy_mean = _interior_step_stats(albedo_u8)
    rx_mean, ry_mean = _interior_step_stats(rough_u8)
    p10 = np.percentile(albedo_u8.reshape(-1, 3), 10, axis=0).astype(int)
    p50 = np.percentile(albedo_u8.reshape(-1, 3), 50, axis=0).astype(int)
    p90 = np.percentile(albedo_u8.reshape(-1, 3), 90, axis=0).astype(int)

    write_png_rgb(albedo_path, albedo_u8, srgb=True)
    write_png_rgb(rough_path, rough_u8, srgb=False)

    print(
        f"[pbr02] Wrote {albedo_path.name} ({albedo_path.stat().st_size} B) & "
        f"{rough_path.name} ({rough_path.stat().st_size} B)"
    )
    print(
        f"[pbr02] Albedo sRGB percentiles: p10=#{p10[0]:02x}{p10[1]:02x}{p10[2]:02x}, "
        f"p50=#{p50[0]:02x}{p50[1]:02x}{p50[2]:02x}, p90=#{p90[0]:02x}{p90[1]:02x}{p90[2]:02x}"
    )
    print(
        f"[pbr02] Albedo wrap delta (u8): H mean={ah_mean:.2f} max={ah_max:.1f}, "
        f"V mean={av_mean:.2f} max={av_max:.1f} | interior step: H={ix_mean:.2f}, V={iy_mean:.2f}"
    )
    print(
        f"[pbr02] Roughness range: [{r_min:.3f}, {r_max:.3f}], mean={float(r_norm.mean()):.3f} | "
        f"wrap delta (u8): H mean={rh_mean:.2f} max={rh_max:.1f}, V mean={rv_mean:.2f} max={rv_max:.1f} "
        f"| interior step: H={rx_mean:.2f}, V={ry_mean:.2f}"
    )

    if opts.preview is not None:
        build_2x2_preview(albedo_u8, rough_u8, opts.preview)
        print(f"[pbr02] Wrote 2x2 preview -> {opts.preview}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
