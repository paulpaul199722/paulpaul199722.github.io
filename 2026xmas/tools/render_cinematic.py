#!/usr/bin/env python3
"""Render a lightweight route cinematic frame stream for desktop playback.

The output is deliberately small and silent. It is used as the optional desktop
intro/finale while the live Three.js scene remains the primary interactive view.
"""

from __future__ import annotations

import math
import random
import subprocess
import sys
from pathlib import Path


WIDTH, HEIGHT, FPS, FRAMES = 720, 404, 18, 180
OUT = Path(__file__).resolve().parents[1] / "assets" / "christmas-eve-cinematic.mp4"


def put_pixel(buf: bytearray, x: int, y: int, color: tuple[int, int, int]):
    if 0 <= x < WIDTH and 0 <= y < HEIGHT:
        index = (y * WIDTH + x) * 3
        buf[index:index + 3] = bytes(color)


def rect(buf: bytearray, x0: int, y0: int, x1: int, y1: int, color: tuple[int, int, int]):
    x0, x1 = max(0, x0), min(WIDTH, x1)
    y0, y1 = max(0, y0), min(HEIGHT, y1)
    row = bytes(color) * max(0, x1 - x0)
    for y in range(y0, y1):
        start = (y * WIDTH + x0) * 3
        buf[start:start + len(row)] = row


def circle(buf: bytearray, cx: int, cy: int, radius: int, color: tuple[int, int, int]):
    r2 = radius * radius
    for y in range(cy - radius, cy + radius + 1):
        for x in range(cx - radius, cx + radius + 1):
            if (x - cx) ** 2 + (y - cy) ** 2 <= r2:
                put_pixel(buf, x, y, color)


def line(buf: bytearray, a: tuple[float, float], b: tuple[float, float], color: tuple[int, int, int], width: int = 2):
    x0, y0 = a
    x1, y1 = b
    length = max(1, int(math.hypot(x1 - x0, y1 - y0)))
    for i in range(length + 1):
        t = i / length
        circle(buf, int(x0 + (x1 - x0) * t), int(y0 + (y1 - y0) * t), width, color)


def route_point(t: float):
    points = [(80, 306), (238, 279), (390, 247), (530, 204), (655, 142)]
    lengths = [math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]) for i in range(len(points) - 1)]
    total = sum(lengths)
    target = max(0.0, min(1.0, t)) * total
    for i, segment in enumerate(lengths):
        if target <= segment:
            a, b = points[i], points[i + 1]
            p = target / segment
            return (a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p)
        target -= segment
    return points[-1]


def make_frame(frame_index: int) -> bytes:
    t = frame_index / max(1, FRAMES - 1)
    buf = bytearray(WIDTH * HEIGHT * 3)
    for y in range(HEIGHT):
        p = y / (HEIGHT - 1)
        if p < 0.67:
            q = p / 0.67
            color = (int(10 + 34 * q), int(18 + 19 * q), int(39 + 33 * q))
        else:
            q = (p - 0.67) / 0.33
            color = (int(21 - 8 * q), int(25 - 12 * q), int(45 - 18 * q))
        row = bytes(color) * WIDTH
        start = y * WIDTH * 3
        buf[start:start + len(row)] = row

    # Harbour band and a quiet moon reflection.
    rect(buf, 0, 286, WIDTH, HEIGHT, (12, 24, 38))
    for y in range(294, HEIGHT):
        width = int(18 + 42 * (1 - (y - 294) / (HEIGHT - 294)))
        cx = 518 + int(math.sin(frame_index * 0.04 + y * 0.08) * 7)
        rect(buf, cx - width, y, cx + width, y + 1, (46, 68, 83))

    random.seed(20261224)
    skyline = []
    for i in range(28):
        x = -8 + i * 28 + random.randint(-9, 8)
        w = random.randint(15, 32)
        h = random.randint(34, 126)
        skyline.append((x, w, h, random.choice([(17, 29, 43), (20, 32, 49), (24, 37, 53)])))
    parallax = int((t - 0.5) * 18)
    for x, w, h, color in skyline:
        x += parallax
        rect(buf, x, 292 - h, x + w, 292, color)
        for wx in range(x + 4, x + w - 2, 7):
            for wy in range(300 - h + 9, 286, 12):
                if (wx + wy + frame_index) % 5 == 0:
                    rect(buf, wx, wy, wx + 2, wy + 3, (214, 170, 92))

    anchors = [(80, 306), (238, 279), (390, 247), (530, 204), (655, 142)]
    for a, b in zip(anchors, anchors[1:]):
        line(buf, a, b, (111, 73, 44), 4)
        line(buf, a, b, (229, 186, 102), 1)
    for index, p in enumerate(anchors):
        circle(buf, p[0], p[1], 4, (247, 222, 156))
        if index in (0, 2, 4):
            circle(buf, p[0], p[1], 9, (112, 83, 44))

    mover = route_point(min(1.0, max(0.0, (t - 0.12) / 0.74)))
    glow_radius = int(10 + 5 * math.sin(frame_index * 0.24) ** 2)
    circle(buf, int(mover[0]), int(mover[1]), glow_radius, (96, 71, 44))
    circle(buf, int(mover[0]), int(mover[1]), 4, (255, 239, 184))

    # Snow motes and a soft starfield.
    for i in range(75):
        x = (i * 83 + frame_index * (i % 3 + 1) * 2) % WIDTH
        y = (i * 47 + frame_index * (i % 4 + 1)) % 276
        circle(buf, x, y, 1 if i % 4 else 2, (200, 218, 225))

    return b"P6\n%d %d\n255\n" % (WIDTH, HEIGHT) + bytes(buf)


def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    command = [
        "ffmpeg", "-y", "-f", "image2pipe", "-vcodec", "ppm", "-r", str(FPS), "-i", "-",
        "-c:v", "libx264", "-profile:v", "main", "-pix_fmt", "yuv420p", "-crf", "24", "-movflags", "+faststart", str(OUT),
    ]
    process = subprocess.Popen(command, stdin=subprocess.PIPE)
    assert process.stdin is not None
    for frame in range(FRAMES):
        process.stdin.write(make_frame(frame))
    process.stdin.close()
    code = process.wait()
    if code:
        raise SystemExit(code)
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
