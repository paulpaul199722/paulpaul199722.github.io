#!/usr/bin/env python3
"""Procedural seamless 512x512 PBR generator for Nordic Boucle & Woven Wool.

Generates two strictly periodic, tileable 512x512 PNG maps in this directory:
  - Cabin_BoucleWool_Albedo.png     (RGB sRGB, warm oatmeal #cfc8bc .. #e8e2d7)
  - Cabin_BoucleWool_Roughness.png  (RGB Linear, 0.80-0.86 loop crowns .. 0.92-0.98 crevices)

Compatible with both `/opt/homebrew/bin/python3.13` (NumPy + stdlib zlib/struct PNG)
and `/opt/homebrew/bin/blender --background --factory-startup --python ...`.
"""

from __future__ import annotations

import argparse
import math
import struct
import sys
import zlib
from pathlib import Path

import numpy as np


TEXTURE_SIZE = 512
SEED = 20260303


def _png_chunk(tag: bytes, data: bytes) -> bytes:
    crc = zlib.crc32(tag + data) & 0xFFFFFFFF
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)


def write_png_rgb(path: Path, rgb_u8: np.ndarray, *, srgb: bool = True) -> None:
    """Write a 3-channel uint8 (H, W, 3) array to a PNG via stdlib zlib with Sub filtering."""
    if rgb_u8.ndim != 3 or rgb_u8.shape[2] != 3 or rgb_u8.dtype != np.uint8:
        raise ValueError(f"Expected (H, W, 3) uint8 array, got {rgb_u8.shape} {rgb_u8.dtype}")

    height, width, _ = rgb_u8.shape
    raw_rows = bytearray()
    for y in range(height):
        row = rgb_u8[y]
        filtered = np.empty_like(row)
        filtered[0] = row[0]
        filtered[1:] = (row[1:].astype(np.int16) - row[:-1].astype(np.int16)) & 0xFF
        raw_rows.append(1)
        raw_rows.extend(filtered.tobytes())

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    chunks = [b"\x89PNG\r\n\x1a\n", _png_chunk(b"IHDR", ihdr)]
    if srgb:
        chunks.append(_png_chunk(b"sRGB", b"\x00"))
        chunks.append(_png_chunk(b"gAMA", struct.pack(">I", 45455)))
    else:
        chunks.append(_png_chunk(b"gAMA", struct.pack(">I", 100000)))

    chunks.append(_png_chunk(b"IDAT", zlib.compress(bytes(raw_rows), level=9)))
    chunks.append(_png_chunk(b"IEND", b""))

    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(b"".join(chunks))


def _smoothstep(edge0: float, edge1: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _periodic_fourier_field(
    u: np.ndarray,
    v: np.ndarray,
    rng: np.random.Generator,
    freq_min: int,
    freq_max: int,
    n_modes: int,
    falloff: float = 1.35,
) -> np.ndarray:
    """Zero-mean unit-std strictly 1-periodic smooth 2D Fourier field (zero white noise)."""
    two_pi = 2.0 * math.pi
    acc = np.zeros((v.shape[0], u.shape[1]), dtype=np.float32)
    for _ in range(n_modes):
        while True:
            kx = int(rng.integers(-freq_max, freq_max + 1))
            ky = int(rng.integers(-freq_max, freq_max + 1))
            k2 = kx * kx + ky * ky
            if freq_min * freq_min <= k2 <= freq_max * freq_max:
                break
        amp = (k2 ** (-0.5 * falloff)) * float(rng.uniform(0.65, 1.35))
        phase = float(rng.uniform(0.0, two_pi))
        acc += amp * np.cos(two_pi * (kx * u + ky * v) + phase)
    std = float(np.std(acc))
    if std > 1e-6:
        acc = (acc - float(np.mean(acc))) / std
    return acc


def _warp_wander(u: np.ndarray, v: np.ndarray) -> np.ndarray:
    two_pi = 2.0 * math.pi
    return (
        0.040 * np.sin(two_pi * (2.0 * v + 1.0 * u) + 0.4)
        + 0.024 * np.cos(two_pi * (4.0 * v - 1.0 * u) + 1.7)
        + 0.012 * np.sin(two_pi * (6.0 * v) + 2.5)
    )


def _weft_wander(u: np.ndarray, v: np.ndarray) -> np.ndarray:
    two_pi = 2.0 * math.pi
    return (
        0.040 * np.sin(two_pi * (2.0 * u - 1.0 * v) + 1.1)
        + 0.024 * np.cos(two_pi * (4.0 * u + 1.0 * v) + 0.6)
        + 0.012 * np.sin(two_pi * (6.0 * u) + 2.1)
    )


def _build_slub_weave(
    u: np.ndarray,
    v: np.ndarray,
    n_threads: int,
    rng: np.random.Generator,
) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """Synthesize crisp, tactile interlaced slub warp/weft yarns with spun wool ply striations.

    Returns (weave_height [0..1], weave_ao [0..1], yarn_shade [-1..1], yarn_crest_mask [0..1]).
    """
    two_pi = 2.0 * math.pi

    u_scaled = u * n_threads + _warp_wander(u, v)
    v_scaled = v * n_threads + _weft_wander(u, v)

    idx_warp = np.floor(u_scaled).astype(np.int32) % n_threads
    idx_weft = np.floor(v_scaled).astype(np.int32) % n_threads

    du = (u_scaled - np.floor(u_scaled)) - 0.5  # [-0.5, 0.5)
    dv = (v_scaled - np.floor(v_scaled)) - 0.5  # [-0.5, 0.5)

    warp_shade_lut = rng.uniform(-1.0, 1.0, n_threads).astype(np.float32)
    weft_shade_lut = rng.uniform(-1.0, 1.0, n_threads).astype(np.float32)
    warp_thick_lut = rng.uniform(0.84, 1.18, n_threads).astype(np.float32)
    weft_thick_lut = rng.uniform(0.86, 1.20, n_threads).astype(np.float32)
    warp_phase_lut = rng.uniform(0.0, two_pi, n_threads).astype(np.float32)
    weft_phase_lut = rng.uniform(0.0, two_pi, n_threads).astype(np.float32)

    warp_slub = warp_thick_lut[idx_warp] * (
        1.0
        + 0.22 * np.sin(two_pi * 3.0 * v + warp_phase_lut[idx_warp])
        + 0.12 * np.cos(two_pi * 7.0 * v + 1.7 * warp_phase_lut[idx_warp])
    )
    weft_slub = weft_thick_lut[idx_weft] * (
        1.0
        + 0.24 * np.sin(two_pi * 3.0 * u + weft_phase_lut[idx_weft])
        + 0.12 * np.cos(two_pi * 6.0 * u + 1.4 * weft_phase_lut[idx_weft])
    )

    half_w_warp = np.clip(0.36 * warp_slub, 0.24, 0.42)
    half_w_weft = np.clip(0.38 * weft_slub, 0.25, 0.43)

    d_warp = np.clip(np.abs(du) / half_w_warp, 0.0, 1.0)
    d_weft = np.clip(np.abs(dv) / half_w_weft, 0.0, 1.0)

    prof_warp = np.power(np.maximum(0.0, 1.0 - d_warp * d_warp), 0.56)
    prof_weft = np.power(np.maximum(0.0, 1.0 - d_weft * d_weft), 0.56)

    u_across = du / half_w_warp
    v_across = dv / half_w_weft
    ply_warp = 0.5 + 0.5 * np.cos(two_pi * (n_threads * 2) * v + 5.2 * u_across + warp_phase_lut[idx_warp])
    ply_weft = 0.5 + 0.5 * np.cos(two_pi * (n_threads * 2) * u + 5.2 * v_across + weft_phase_lut[idx_weft])
    fib_warp = 0.5 + 0.5 * np.cos(10.5 * u_across + 0.35 * two_pi * n_threads * v + warp_phase_lut[idx_warp])
    fib_weft = 0.5 + 0.5 * np.cos(10.5 * v_across + 0.35 * two_pi * n_threads * u + weft_phase_lut[idx_weft])

    strand_warp = 0.60 * ply_warp + 0.40 * fib_warp
    strand_weft = 0.60 * ply_weft + 0.40 * fib_weft

    # Crisp interlaced plain/slub over-under wave (1-periodic for even n_threads)
    over_under = np.cos(math.pi * u_scaled) * np.cos(math.pi * v_scaled)

    h_warp = prof_warp * (0.60 + 0.38 * over_under) * (0.70 + 0.30 * strand_warp)
    h_weft = prof_weft * (0.62 - 0.38 * over_under) * (0.70 + 0.30 * strand_weft)

    warp_wins = h_warp >= h_weft
    weave_h = np.clip(np.maximum(h_warp, h_weft), 0.0, 1.0).astype(np.float32)

    cross_gap = np.abs(h_warp - h_weft)
    crossing_ao = _smoothstep(0.0, 0.14, cross_gap)
    yarn_cover = np.maximum(prof_warp, prof_weft)
    weave_ao = np.clip(0.05 + 0.72 * weave_h + 0.23 * crossing_ao * yarn_cover, 0.0, 1.0).astype(np.float32)

    w_tint = warp_shade_lut[idx_warp] * prof_warp
    f_tint = weft_shade_lut[idx_weft] * prof_weft
    raw_tint = np.where(warp_wins, w_tint, f_tint)
    strand_sel = np.where(warp_wins, (strand_warp - 0.5) * prof_warp, (strand_weft - 0.5) * prof_weft)
    yarn_shade = (raw_tint * 0.50 + strand_sel * 1.05).astype(np.float32)

    crest_mask = np.clip(np.power(weave_h, 1.30), 0.0, 1.0).astype(np.float32)
    return weave_h, weave_ao, yarn_shade, crest_mask


def _solve_warp_center_x(size: int, idx_i: int, v_val: float, n_threads: int) -> float:
    u_guess = (idx_i + 0.5) / float(n_threads)
    w = float(_warp_wander(np.array([[u_guess]], dtype=np.float32), np.array([[v_val]], dtype=np.float32))[0, 0])
    return ((idx_i + 0.5 - w) / float(n_threads) * size) % size


def _solve_weft_center_y(size: int, idx_j: int, u_val: float, n_threads: int) -> float:
    v_guess = (idx_j + 0.5) / float(n_threads)
    w = float(_weft_wander(np.array([[u_val]], dtype=np.float32), np.array([[v_guess]], dtype=np.float32))[0, 0])
    return ((idx_j + 0.5 - w) / float(n_threads) * size) % size


def _generate_boucle_loops(
    size: int,
    n_threads: int,
    rng: np.random.Generator,
) -> list[dict[str, float]]:
    """Generate dense, lush curled wool boucle loops & tucked puffs anchored to slub yarns."""
    loops: list[dict[str, float]] = []

    for is_weft in (True, False):
        for t_idx in range(n_threads):
            n_sites = 18
            for s_idx in range(n_sites):
                # ~74% occupancy -> ~640 anchored boucle curls & wool puffs with breathable weave windows
                if rng.random() > 0.74:
                    continue

                along = (s_idx + rng.uniform(0.14, 0.86)) / float(n_sites)
                side = 1.0 if ((s_idx + t_idx) % 2 == 0) else -1.0
                if rng.random() < 0.25:
                    side = -side

                if is_weft:
                    cy_line = _solve_weft_center_y(size, t_idx, along, n_threads)
                    cx = (along * size) % size
                    lateral = side * float(rng.uniform(2.0, 5.8))
                    cy = (cy_line + lateral) % size
                    base_rot = (0.5 * math.pi) if side > 0 else (-0.5 * math.pi)
                else:
                    cx_line = _solve_warp_center_x(size, t_idx, along, n_threads)
                    cy = (along * size) % size
                    lateral = side * float(rng.uniform(2.0, 5.8))
                    cx = (cx_line + lateral) % size
                    base_rot = 0.0 if side > 0 else math.pi

                rot = base_rot + float(rng.uniform(-0.82, 0.82))

                roll = rng.random()
                if roll < 0.20:
                    # Hero plush curled boucle loop
                    rad = float(rng.uniform(5.6, 8.2))
                    tube_w = float(rng.uniform(3.4, 4.7))
                    aspect = float(rng.uniform(0.72, 1.18))
                    half_span = float(rng.uniform(math.radians(114.0), math.radians(154.0)))
                    core_fill = float(rng.uniform(0.14, 0.36))
                    z_base = float(rng.uniform(0.50, 0.74))
                    z_amp = float(rng.uniform(0.28, 0.37))
                elif roll < 0.62:
                    # Mid curled boucle yarn loop with tight wool eyelet
                    rad = float(rng.uniform(4.0, 6.2))
                    tube_w = float(rng.uniform(2.9, 4.1))
                    aspect = float(rng.uniform(0.74, 1.18))
                    half_span = float(rng.uniform(math.radians(118.0), math.radians(156.0)))
                    core_fill = float(rng.uniform(0.18, 0.44))
                    z_base = float(rng.uniform(0.45, 0.69))
                    z_amp = float(rng.uniform(0.27, 0.35))
                else:
                    # Plump twisted bouclé wool puff / pinched loop knot
                    rad = float(rng.uniform(2.4, 4.3))
                    tube_w = float(rng.uniform(3.0, 4.2))
                    aspect = float(rng.uniform(0.70, 1.14))
                    half_span = float(rng.uniform(math.radians(112.0), math.radians(156.0)))
                    core_fill = float(rng.uniform(0.46, 0.76))
                    z_base = float(rng.uniform(0.46, 0.70))
                    z_amp = float(rng.uniform(0.25, 0.34))

                loops.append(
                    {
                        "cx": cx,
                        "cy": cy,
                        "rad": rad,
                        "tube_w": tube_w,
                        "aspect": aspect,
                        "rot": rot,
                        "half_span": half_span,
                        "wobble_a": float(rng.uniform(-0.18, 0.18)),
                        "wobble_b": float(rng.uniform(-0.11, 0.11)),
                        "wobble_p": float(rng.uniform(0.0, 2.0 * math.pi)),
                        "ply_phase": float(rng.uniform(0.0, 2.0 * math.pi)),
                        "z_base": z_base,
                        "z_amp": z_amp,
                        "tint": float(rng.uniform(-0.80, 0.85)),
                        "tuck": float(rng.uniform(0.30, 0.54)),
                        "core_fill": core_fill,
                    }
                )

    loops.sort(key=lambda item: item["z_base"] + 0.5 * item["z_amp"])
    return loops


def _splat_boucle_loops(
    size: int,
    base_h: np.ndarray,
    base_ao: np.ndarray,
    base_shade: np.ndarray,
    base_crest: np.ndarray,
    fuzz_field: np.ndarray,
    loops: list[dict[str, float]],
) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """Composite anchored boucle wool loops smoothly onto the woven slub bed."""
    h_acc = (base_h * 0.76).astype(np.float32)
    ao_acc = (0.78 * base_ao + 0.08).astype(np.float32)
    shade_acc = base_shade.copy()
    crown_mask = (0.56 * base_crest).astype(np.float32)

    for lp in loops:
        rad = lp["rad"]
        tube_w = lp["tube_w"]
        aspect = lp["aspect"]
        max_reach = int(math.ceil(rad * max(aspect, 1.0 / aspect) * 1.45 + tube_w * 3.5)) + 4

        offs = np.arange(-max_reach, max_reach + 1, dtype=np.float32)
        cx_i = int(round(lp["cx"]))
        cy_i = int(round(lp["cy"]))
        sub_x = cx_i + offs - lp["cx"]
        sub_y = cy_i + offs - lp["cy"]
        dx_grid = sub_x[None, :]
        dy_grid = sub_y[:, None]

        ix = ((cx_i + offs.astype(np.int32)) % size)[None, :]
        iy = ((cy_i + offs.astype(np.int32)) % size)[:, None]
        local_fuzz = fuzz_field[iy, ix]

        c_rot = math.cos(lp["rot"])
        s_rot = math.sin(lp["rot"])
        lx = (c_rot * dx_grid + s_rot * dy_grid) / math.sqrt(aspect)
        ly = (-s_rot * dx_grid + c_rot * dy_grid) * math.sqrt(aspect)

        phi = np.arctan2(ly, lx)
        half_span = lp["half_span"]
        phi_c = np.clip(phi, -half_span, half_span)

        r_arc = rad * (
            1.0
            + lp["wobble_a"] * np.sin(2.0 * phi_c + lp["wobble_p"])
            + lp["wobble_b"] * np.cos(3.0 * phi_c - 0.7 * lp["wobble_p"])
        )
        px = r_arc * np.cos(phi_c)
        py = r_arc * np.sin(phi_c)

        arc_pos = phi_c / max(half_span, 1e-4)
        local_w = tube_w * (0.85 + 0.19 * np.cos(2.0 * phi_c + lp["ply_phase"]))
        dist = np.maximum(0.0, np.hypot(lx - px, ly - py) + 0.35 * local_fuzz)

        r_local = np.hypot(lx, ly)
        across = np.clip((r_local - r_arc) / local_w, -1.0, 1.0)

        t_tube = np.clip(dist / local_w, 0.0, 1.0)
        tube_only = np.power(np.maximum(0.0, 1.0 - t_tube * t_tube), 0.60)

        # Compact inner wool puff strictly within core_r (never leaks outside loop)
        core_r = max(1.5, rad * 0.88 + tube_w * 0.25)
        core_t = np.clip(r_local / core_r, 0.0, 1.0)
        core_puff = lp["core_fill"] * np.power(np.maximum(0.0, 1.0 - core_t * core_t), 0.88) * 0.78
        use_core = (core_t < 1.0) & (core_puff > tube_only)

        tube_profile = np.maximum(tube_only, core_puff)
        inside_loop = (t_tube < 1.0) | (core_t < 1.0)

        arch = lp["tuck"] + (1.0 - lp["tuck"]) * np.cos(0.5 * math.pi * arc_pos)

        s_along = phi_c * max(rad, 3.2)
        ply_wave = 0.5 + 0.5 * np.cos(1.05 * s_along + 3.2 * across + lp["ply_phase"])
        fiber_lines = 0.5 + 0.5 * np.cos(8.0 * across + 0.35 * s_along + 1.1 * lp["ply_phase"])
        wool_tex = 0.62 * ply_wave + 0.38 * fiber_lines

        cand_h = np.where(
            inside_loop,
            lp["z_base"] * (0.50 + 0.50 * arch) + lp["z_amp"] * arch * tube_profile * (0.72 + 0.28 * wool_tex),
            0.0,
        ).astype(np.float32)

        cur_h = h_acc[iy, ix]
        cur_ao = ao_acc[iy, ix]
        cur_sh = shade_acc[iy, ix]
        cur_crown = crown_mask[iy, ix]

        # Smooth contact AO skirt that strictly reaches 1.0 well inside the patch
        halo_t = np.clip((dist - local_w * 0.65) / (local_w * 1.15), 0.0, 1.0)
        halo_fade = 1.0 - _smoothstep(0.0, 1.0, halo_t)
        halo_ao = 1.0 - 0.28 * halo_fade * (0.50 + 0.50 * arch)
        cur_ao = cur_ao * halo_ao

        # Blend smoothly to zero at outer boundary of the loop (`tube_profile -> 0`)
        edge_feather = _smoothstep(0.0, 0.20, tube_profile)
        height_win = _smoothstep(-0.05, 0.08, cand_h - cur_h)
        blend = np.where(inside_loop, edge_feather * height_win, 0.0)

        new_h = np.maximum(cur_h, cand_h * blend + cur_h * (1.0 - blend))
        inner_cavity = np.where(r_local < r_arc * 0.85, _smoothstep(0.0, max(1.5, rad * 0.55), r_local), 1.0)
        loop_self_ao = np.clip((0.36 + 0.50 * tube_profile + 0.14 * wool_tex) * (0.85 + 0.15 * inner_cavity), 0.0, 1.0)
        new_ao = cur_ao * (1.0 - blend) + loop_self_ao * blend

        loop_local_shade = (lp["tint"] * 0.44 + (wool_tex - 0.5) * 1.05 + (tube_profile - 0.5) * 0.32) * tube_profile
        new_sh = cur_sh * (1.0 - blend) + loop_local_shade * blend

        crown_contrib = np.clip(tube_profile * arch * (0.82 + 0.18 * wool_tex), 0.0, 1.0)
        new_crown = np.maximum(cur_crown * (1.0 - 0.45 * blend), crown_contrib * blend)

        h_acc[iy, ix] = new_h
        ao_acc[iy, ix] = new_ao
        shade_acc[iy, ix] = new_sh
        crown_mask[iy, ix] = new_crown

    h_lo = float(np.percentile(h_acc, 0.8))
    h_hi = float(np.percentile(h_acc, 99.4))
    h_norm = np.clip((h_acc - h_lo) / max(1e-4, h_hi - h_lo), 0.0, 1.0)
    return (
        h_norm.astype(np.float32),
        np.clip(ao_acc, 0.0, 1.0).astype(np.float32),
        shade_acc.astype(np.float32),
        np.clip(crown_mask, 0.0, 1.0).astype(np.float32),
    )


def _splat_fiber_flecks(size: int, rng: np.random.Generator) -> np.ndarray:
    """Splat smooth band-limited curved raw-wool fiber flecks (zero high-freq white noise)."""
    flecks = np.zeros((size, size), dtype=np.float32)
    n_flecks = 360

    for _ in range(n_flecks):
        cx = float(rng.uniform(0.0, size))
        cy = float(rng.uniform(0.0, size))
        length = float(rng.uniform(3.4, 7.0))
        width = float(rng.uniform(1.35, 1.95))
        rot = float(rng.uniform(0.0, 2.0 * math.pi))
        bend = float(rng.uniform(-0.30, 0.30))
        polarity = -1.0 if rng.random() < 0.65 else 0.85
        strength = float(rng.uniform(0.42, 0.95)) * polarity

        reach = int(math.ceil(length * 0.75 + width * 3.2)) + 2
        offs = np.arange(-reach, reach + 1, dtype=np.float32)
        cx_i = int(round(cx))
        cy_i = int(round(cy))
        dx = (cx_i + offs - cx)[None, :]
        dy = (cy_i + offs - cy)[:, None]

        c_rot = math.cos(rot)
        s_rot = math.sin(rot)
        lx = c_rot * dx + s_rot * dy
        ly = -s_rot * dx + c_rot * dy

        sx = np.clip(lx, -0.5 * length, 0.5 * length)
        sy = bend * (sx * sx) / max(1.0, 0.25 * length * length) * length * 0.35
        d2 = (lx - sx) ** 2 + (ly - sy) ** 2
        profile = np.exp(-d2 / (width * width))

        ix = ((cx_i + offs.astype(np.int32)) % size)[None, :]
        iy = ((cy_i + offs.astype(np.int32)) % size)[:, None]
        flecks[iy, ix] += strength * profile

    return np.clip(flecks, -1.0, 1.0)


def generate_boucle_wool_maps(size: int = TEXTURE_SIZE, seed: int = SEED) -> tuple[np.ndarray, np.ndarray, dict[str, object]]:
    """Generate seamless 512x512 Albedo (RGB sRGB uint8) and Roughness (RGB Linear uint8)."""
    rng = np.random.default_rng(seed)

    coord = np.arange(size, dtype=np.float32) / float(size)
    u = coord[None, :]
    v = coord[:, None]

    macro_melange = _periodic_fourier_field(u, v, rng, freq_min=1, freq_max=4, n_modes=12, falloff=1.6)
    meso_melange = _periodic_fourier_field(u, v, rng, freq_min=5, freq_max=20, n_modes=26, falloff=1.35)
    fuzz_field = _periodic_fourier_field(u, v, rng, freq_min=22, freq_max=56, n_modes=46, falloff=1.25)

    # 1. Crisp interlaced slub warp/weft yarns (zero cell discontinuities)
    n_threads = 24
    weave_h, weave_ao, weave_shade, weave_crest = _build_slub_weave(u, v, n_threads, rng)

    # 2. Lush curled wool boucle loops anchored to warp & weft yarns
    loops = _generate_boucle_loops(size, n_threads, rng)
    height, ao, shade, crown = _splat_boucle_loops(
        size, weave_h, weave_ao, weave_shade, weave_crest, fuzz_field, loops
    )

    # 3. Natural curved raw-wool fleece flecks
    fiber_flecks = _splat_fiber_flecks(size, rng)

    # Subtle periodic tactile slope relief for physical yarn/loop rounding
    gx = np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)
    gy = np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)
    micro_relief = np.clip(-0.42 * gx - 0.54 * gy, -0.24, 0.24)

    # --- Albedo Synthesis (strictly warm neutral oatmeal #cfc8bc .. #e8e2d7) ---
    tone = (
        0.40 * height
        + 0.36 * ao
        + 0.14 * crown
        + 0.10 * np.clip(0.5 + 0.32 * shade, 0.0, 1.0)
    )
    tone = (
        tone
        + 0.006 * macro_melange
        + 0.016 * meso_melange
        + 0.024 * fuzz_field
        + 0.088 * fiber_flecks
        + 0.17 * micro_relief
    )

    lo = float(np.percentile(tone, 2.5))
    hi = float(np.percentile(tone, 97.5))
    t_norm = np.clip((tone - lo) / max(1e-5, hi - lo), 0.0, 1.0)
    t_shaped = 0.78 * t_norm + 0.22 * (t_norm * t_norm * (3.0 - 2.0 * t_norm))

    col_shadow = np.array([207.0, 200.0, 188.0], dtype=np.float32)  # #cfc8bc
    col_mid = np.array([220.0, 214.0, 202.0], dtype=np.float32)     # #dcd6ca
    col_crown = np.array([232.0, 226.0, 215.0], dtype=np.float32)   # #e8e2d7

    albedo_f = np.where(
        t_shaped[..., None] < 0.5,
        col_shadow + (col_mid - col_shadow) * (t_shaped[..., None] * 2.0),
        col_mid + (col_crown - col_mid) * ((t_shaped[..., None] - 0.5) * 2.0),
    )

    hue_shift = (0.18 * macro_melange + 0.38 * meso_melange + 0.44 * shade)[..., None]
    warm_cool = np.array([1.2, 0.4, -1.1], dtype=np.float32)
    albedo_f = albedo_f + hue_shift * warm_cool
    albedo_u8 = np.clip(np.rint(albedo_f), np.array([201, 194, 182]), np.array([235, 229, 218])).astype(np.uint8)

    # --- Roughness Synthesis (Linear: 0.80-0.86 loop crowns .. 0.92-0.98 crevices) ---
    elev = np.clip(
        0.46 * height + 0.32 * crown + 0.22 * ao + 0.022 * fuzz_field + 0.014 * meso_melange,
        0.0,
        1.0,
    )
    rough_f = 0.976 - 0.172 * np.power(elev, 0.90) + 0.010 * (-fiber_flecks)
    rough_f = np.clip(rough_f, 0.80, 0.98)
    rough_val_u8 = np.rint(rough_f * 255.0).astype(np.uint8)
    rough_u8 = np.repeat(rough_val_u8[..., None], 3, axis=2)

    crown_sel = height >= float(np.percentile(height, 85))
    crevice_sel = height <= float(np.percentile(height, 15))
    stats = {
        "loops_count": len(loops),
        "albedo_p05_rgb": [int(x) for x in np.percentile(albedo_u8, 5, axis=(0, 1))],
        "albedo_p50_rgb": [int(x) for x in np.percentile(albedo_u8, 50, axis=(0, 1))],
        "albedo_p95_rgb": [int(x) for x in np.percentile(albedo_u8, 95, axis=(0, 1))],
        "rough_crown_mean": float(rough_f[crown_sel].mean()),
        "rough_crevice_mean": float(rough_f[crevice_sel].mean()),
        "rough_p05": float(np.percentile(rough_f, 5)),
        "rough_p95": float(np.percentile(rough_f, 95)),
        "rough_min": float(rough_f.min()),
        "rough_max": float(rough_f.max()),
    }
    return albedo_u8, rough_u8, stats


def verify_periodicity(img_u8: np.ndarray, name: str) -> dict[str, float | str]:
    """Verify seam continuity by comparing wrap-around edge delta vs interior neighbor step."""
    arr = img_u8.astype(np.float32)
    h_wrap = np.abs(arr[:, 0] - arr[:, -1]).mean()
    v_wrap = np.abs(arr[0, :] - arr[-1, :]).mean()
    h_interior = np.abs(arr[:, 1:] - arr[:, :-1]).mean()
    v_interior = np.abs(arr[1:, :] - arr[:-1, :]).mean()
    h_max_wrap = np.abs(arr[:, 0] - arr[:, -1]).max()
    v_max_wrap = np.abs(arr[0, :] - arr[-1, :]).max()
    return {
        "name": name,
        "h_wrap_mean": float(h_wrap),
        "h_interior_mean": float(h_interior),
        "h_ratio": float(h_wrap / max(1e-6, h_interior)),
        "v_wrap_mean": float(v_wrap),
        "v_interior_mean": float(v_interior),
        "v_ratio": float(v_wrap / max(1e-6, v_interior)),
        "h_wrap_max": float(h_max_wrap),
        "v_wrap_max": float(v_max_wrap),
    }


def write_2x2_preview(albedo_u8: np.ndarray, rough_u8: np.ndarray, out_path: Path) -> None:
    """Create a 2x2 tiled preview (left: 2x2 Albedo, right: 2x2 Roughness) for visual inspection."""
    tile_albedo = np.tile(albedo_u8, (2, 2, 1))
    tile_rough = np.tile(rough_u8, (2, 2, 1))
    sep = np.full((tile_albedo.shape[0], 8, 3), 24, dtype=np.uint8)
    combined = np.concatenate([tile_albedo, sep, tile_rough], axis=1)
    write_png_rgb(out_path, combined, srgb=True)


def _parse_cli_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate seamless 512x512 Cabin BoucleWool PBR textures.")
    parser.add_argument(
        "--out-dir",
        type=Path,
        default=Path(__file__).resolve().parent,
        help="Output directory (defaults to script directory).",
    )
    parser.add_argument(
        "--preview",
        type=Path,
        default=None,
        help="Optional path to write a 2x2 tiled preview PNG (e.g. /tmp/pbr03_2x2_preview.png).",
    )
    argv = sys.argv[1:]
    if "--" in sys.argv:
        argv = sys.argv[sys.argv.index("--") + 1 :]
    elif "blender" in Path(sys.argv[0]).name.lower():
        argv = []
    return parser.parse_args(argv)


def main() -> None:
    args = _parse_cli_args()

    albedo_u8, rough_u8, stats = generate_boucle_wool_maps(size=TEXTURE_SIZE, seed=SEED)

    if np.isnan(albedo_u8).any() or np.isnan(rough_u8).any():
        raise RuntimeError("NaN detected in generated textures")

    albedo_path = args.out_dir / "Cabin_BoucleWool_Albedo.png"
    rough_path = args.out_dir / "Cabin_BoucleWool_Roughness.png"
    write_png_rgb(albedo_path, albedo_u8, srgb=True)
    write_png_rgb(rough_path, rough_u8, srgb=False)

    seam_a = verify_periodicity(albedo_u8, "Albedo")
    seam_r = verify_periodicity(rough_u8, "Roughness")

    if args.preview is not None:
        write_2x2_preview(albedo_u8, rough_u8, args.preview)

    print(f"Generated {albedo_path} ({albedo_path.stat().st_size} B, {albedo_u8.shape})")
    print(f"Generated {rough_path} ({rough_path.stat().st_size} B, {rough_u8.shape})")
    print(f"Stats: {stats}")
    print(f"Seam Albedo:    {seam_a}")
    print(f"Seam Roughness: {seam_r}")


if __name__ == "__main__":
    main()
