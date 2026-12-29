#!/usr/bin/env python3
"""Fetch real OpenStreetMap data via Overpass API and bake 5 compact 100x100 island JSONs.

Owned files:
  - sleepless/tools/bake_osm.py
  - sleepless/data/{yamagata,ginzan,sendai,matsushima,fox}.json

Uses Python 3 standard library only.
Polygon winding convention: CCW in (x, z) with strictly positive signed area
  A = 0.5 * sum(x_i * z_{i+1} - x_{i+1} * z_i) > 0
where x in [0, 100] (W -> E) and z in [0, 100] (N -> S).
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import random
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

SEED = 20270127

OVERPASS_MIRRORS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://lz4.overpass-api.de/api/interpreter",
]

ISLAND_ORDER = ["yamagata", "ginzan", "sendai", "matsushima", "fox"]

# Calibrated centers, square sizes (meters), vertical scales (<= 3.0), and exact place anchors.
ISLAND_SPECS: dict[str, dict[str, Any]] = {
    "yamagata": {
        "lat": 38.24840,
        "lon": 140.32910,
        "bboxM": 560,
        "verticalScale": 2.55,
        "isTallIsland": True,
        "waterLevel": -3.0,
        "places": [
            {
                "id": "yamagata-east",
                "lat": 38.24840,
                "lon": 140.32825,
                "preferDir": [0.78, 0.63],
            },
            {
                "id": "yamagata-zao-bus",
                "lat": 38.24935,
                "lon": 140.32875,
                "preferDir": [0.85, -0.52],
            },
            {
                "id": "yamagata-yamagyu",
                "lat": 38.24830,
                "lon": 140.33035,
                "preferDir": [0.45, 0.89],
            },
        ],
    },
    "ginzan": {
        "lat": 38.56985,
        "lon": 140.53095,
        "bboxM": 320,
        "verticalScale": 2.75,
        "isTallIsland": False,
        "waterLevel": -3.0,
        "places": [
            {
                "id": "ginzan-onsen-st",
                "lat": 38.56950,
                "lon": 140.53135,
                "preferDir": [-0.55, -0.83],
            },
            {
                "id": "ginzan-romankan",
                "lat": 38.57055,
                "lon": 140.53015,
                "preferDir": [-0.50, -0.87],
            },
        ],
    },
    "sendai": {
        "lat": 38.25880,
        "lon": 140.87850,
        "bboxM": 650,
        "verticalScale": 2.70,
        "isTallIsland": True,
        "waterLevel": -3.0,
        "places": [
            {
                "id": "sendai-west",
                "lat": 38.25985,
                "lon": 140.88080,
                "preferDir": [0.35, -0.94],
            },
            {
                "id": "sendai-ichibancho",
                "lat": 38.26000,
                "lon": 140.87645,
                "preferDir": [-0.64, -0.77],
            },
            {
                "id": "sendai-morning",
                "lat": 38.25862,
                "lon": 140.87851,
                "preferDir": [0.75, -0.66],
            },
        ],
    },
    "matsushima": {
        "lat": 38.36945,
        "lon": 141.06580,
        "bboxM": 650,
        "verticalScale": 2.85,
        "isTallIsland": False,
        "waterLevel": -3.0,
        "places": [
            {
                "id": "matsushima-pier",
                "lat": 38.36955,
                "lon": 141.06310,
                "preferDir": [-0.30, 0.95],
            },
            {
                "id": "matsushima-godaido",
                "lat": 38.36995,
                "lon": 141.06490,
                "preferDir": [0.42, 0.91],
            },
        ],
    },
    "fox": {
        "lat": 38.04130,
        "lon": 140.53050,
        "bboxM": 340,
        "verticalScale": 2.85,
        "isTallIsland": False,
        "waterLevel": -3.0,
        "places": [
            {
                "id": "fox-morning",
                "lat": 38.04085,
                "lon": 140.53038,
                "preferDir": [-0.50, 0.86],
            },
            {
                "id": "fox-afternoon",
                "lat": 38.04175,
                "lon": 140.53060,
                "preferDir": [0.65, 0.76],
            },
        ],
    },
}


# ---------------------------------------------------------------------------
# Deterministic hashing helpers (never use Python's salted built-in hash())
# ---------------------------------------------------------------------------
def det_u32(*parts: Any) -> int:
    h = hashlib.md5("|".join(str(p) for p in parts).encode("utf-8")).digest()
    return int.from_bytes(h[:4], "big")


def det_float(*parts: Any) -> float:
    return det_u32(*parts) / 4294967296.0


def r1(v: float) -> float:
    val = round(float(v), 1)
    return 0.0 if val == -0.0 else val


def r2(v: float) -> float:
    val = round(float(v), 2)
    return 0.0 if val == -0.0 else val


def r3(v: float) -> float:
    val = round(float(v), 3)
    return 0.0 if val == -0.0 else val


# ---------------------------------------------------------------------------
# Overpass API fetching with mirror fallback, retries, and polite delays
# ---------------------------------------------------------------------------
def build_overpass_query(lat: float, lon: float, size_m: float) -> str:
    pad_m = size_m * 1.48
    dlat = (pad_m / 2.0) / 111320.0
    dlon = (pad_m / 2.0) / (111320.0 * math.cos(math.radians(lat)))
    s, w, n, e = lat - dlat, lon - dlon, lat + dlat, lon + dlon
    box = f"{s:.6f},{w:.6f},{n:.6f},{e:.6f}"
    return f"""[out:json][timeout:45];
(
  way["building"]({box});
  relation["building"]({box});
  way["building:part"]({box});
  way["highway"]({box});
  way["waterway"]({box});
  way["natural"~"water|coastline|wood|scrub|beach|bay"]({box});
  relation["natural"~"water|wood|bay"]({box});
  way["landuse"~"forest|grass|meadow|park|recreation_ground|village_green|orchard|cemetery"]({box});
  relation["landuse"~"forest|grass|meadow|park"]({box});
  way["leisure"~"park|garden|playground|pitch|nature_reserve"]({box});
  way["man_made"~"pier|bridge|breakwater|jetty"]({box});
  node["tourism"="hotel"]({box});
  node["amenity"~"restaurant|pub|bar|bus_station"]({box});
);
out body;
>;
out skel qt;"""


def fetch_osm_data(
    island_id: str,
    spec: dict[str, Any],
    cache_dir: Path | None = None,
    force_refresh: bool = False,
) -> dict[str, Any]:
    cache_path: Path | None = None
    if cache_dir is not None:
        cache_dir.mkdir(parents=True, exist_ok=True)
        for candidate in (
            cache_dir / f"osm_{island_id}.json",
            cache_dir / f"probe_{island_id}.json",
        ):
            if candidate.is_file() and not force_refresh:
                with candidate.open("r", encoding="utf-8") as fh:
                    return json.load(fh)
        cache_path = cache_dir / f"osm_{island_id}.json"

    query = build_overpass_query(spec["lat"], spec["lon"], spec["bboxM"])
    payload = urllib.parse.urlencode({"data": query}).encode("utf-8")
    last_err: Exception | None = None

    for attempt in range(6):
        url = OVERPASS_MIRRORS[attempt % len(OVERPASS_MIRRORS)]
        try:
            req = urllib.request.Request(
                url,
                data=payload,
                headers={"User-Agent": "sleepless-osm-baker/1.0 (+local-bake)"},
            )
            with urllib.request.urlopen(req, timeout=55) as resp:
                raw = resp.read().decode("utf-8")
            obj = json.loads(raw)
            if "elements" not in obj:
                raise RuntimeError("Invalid Overpass JSON (missing elements)")
            if cache_path is not None:
                with cache_path.open("w", encoding="utf-8") as fh:
                    json.dump(obj, fh)
            print(f"  [fetch] {island_id}: {len(obj['elements'])} elements from {url}")
            return obj
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, RuntimeError) as exc:
            last_err = exc
            wait_s = min(12.0, 2.0 * (attempt + 1))
            print(
                f"  [retry] {island_id} attempt {attempt + 1}/6 ({url}) failed: {exc}; waiting {wait_s:.1f}s",
                file=sys.stderr,
            )
            time.sleep(wait_s)

    raise RuntimeError(f"Failed to fetch Overpass data for {island_id}: {last_err}")


# ---------------------------------------------------------------------------
# 2D Geometry primitives: projection, clipping, simplification, validation
# ---------------------------------------------------------------------------
Point = tuple[float, float]


def project_latlon(lat: float, lon: float, clat: float, clon: float, bbox_m: float) -> Point:
    scale_m = bbox_m / 100.0
    m_per_lat = 111320.0
    m_per_lon = 111320.0 * math.cos(math.radians(clat))
    x = 50.0 + ((lon - clon) * m_per_lon) / scale_m
    z = 50.0 - ((lat - clat) * m_per_lat) / scale_m
    return (x, z)


def signed_area(poly: list[Point]) -> float:
    n = len(poly)
    if n < 3:
        return 0.0
    s = 0.0
    for i in range(n):
        x1, z1 = poly[i]
        x2, z2 = poly[(i + 1) % n]
        s += x1 * z2 - x2 * z1
    return 0.5 * s


def poly_centroid(poly: list[Point]) -> Point:
    a = signed_area(poly)
    if abs(a) < 1e-6:
        return (
            sum(p[0] for p in poly) / len(poly),
            sum(p[1] for p in poly) / len(poly),
        )
    cx = 0.0
    cz = 0.0
    n = len(poly)
    for i in range(n):
        x1, z1 = poly[i]
        x2, z2 = poly[(i + 1) % n]
        cross = x1 * z2 - x2 * z1
        cx += (x1 + x2) * cross
        cz += (z1 + z2) * cross
    inv = 1.0 / (6.0 * a)
    return (cx * inv, cz * inv)


def point_in_poly(pt: Point, poly: list[Point]) -> bool:
    px, pz = pt
    inside = False
    n = len(poly)
    j = n - 1
    for i in range(n):
        xi, zi = poly[i]
        xj, zj = poly[j]
        if ((zi > pz) != (zj > pz)) and (px < (xj - xi) * (pz - zi) / ((zj - zi) or 1e-12) + xi):
            inside = not inside
        j = i
    return inside


def point_seg_dist(pt: Point, a: Point, b: Point) -> float:
    px, pz = pt
    ax, az = a
    bx, bz = b
    dx, dz = bx - ax, bz - az
    l2 = dx * dx + dz * dz
    if l2 < 1e-12:
        return math.hypot(px - ax, pz - az)
    t = max(0.0, min(1.0, ((px - ax) * dx + (pz - az) * dz) / l2))
    return math.hypot(px - (ax + t * dx), pz - (az + t * dz))


def point_polyline_dist(pt: Point, line: list[Point]) -> float:
    best = 1e9
    for i in range(len(line) - 1):
        d = point_seg_dist(pt, line[i], line[i + 1])
        if d < best:
            best = d
    return best


def point_poly_boundary_dist(pt: Point, poly: list[Point]) -> float:
    best = 1e9
    n = len(poly)
    for i in range(n):
        d = point_seg_dist(pt, poly[i], poly[(i + 1) % n])
        if d < best:
            best = d
    return best


def segs_intersect_proper(a: Point, b: Point, c: Point, d: Point) -> bool:
    def orient(p: Point, q: Point, r: Point) -> float:
        return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])

    o1 = orient(a, b, c)
    o2 = orient(a, b, d)
    o3 = orient(c, d, a)
    o4 = orient(c, d, b)
    eps = 1e-7
    if (o1 > eps and o2 < -eps or o1 < -eps and o2 > eps) and (
        o3 > eps and o4 < -eps or o3 < -eps and o4 > eps
    ):
        return True
    return False


def has_self_intersection(poly: list[Point]) -> bool:
    n = len(poly)
    if n < 4:
        return False
    for i in range(n):
        a = poly[i]
        b = poly[(i + 1) % n]
        for j in range(i + 2, n):
            if i == 0 and j == n - 1:
                continue
            c = poly[j]
            d = poly[(j + 1) % n]
            if segs_intersect_proper(a, b, c, d):
                return True
    return False


def sutherland_hodgman_clip(
    poly: list[Point], xmin: float, ymin: float, xmax: float, ymax: float
) -> list[Point]:
    def clip_edge(
        pts: list[Point],
        inside_fn,
        intersect_fn,
    ) -> list[Point]:
        if not pts:
            return []
        out: list[Point] = []
        prev = pts[-1]
        prev_in = inside_fn(prev)
        for curr in pts:
            curr_in = inside_fn(curr)
            if curr_in:
                if not prev_in:
                    out.append(intersect_fn(prev, curr))
                out.append(curr)
            elif prev_in:
                out.append(intersect_fn(prev, curr))
            prev = curr
            prev_in = curr_in
        return out

    def ix_x(p1: Point, p2: Point, x_edge: float) -> Point:
        dx = p2[0] - p1[0]
        if abs(dx) < 1e-12:
            return (x_edge, p1[1])
        t = (x_edge - p1[0]) / dx
        return (x_edge, p1[1] + t * (p2[1] - p1[1]))

    def ix_y(p1: Point, p2: Point, y_edge: float) -> Point:
        dy = p2[1] - p1[1]
        if abs(dy) < 1e-12:
            return (p1[0], y_edge)
        t = (y_edge - p1[1]) / dy
        return (p1[0] + t * (p2[0] - p1[0]), y_edge)

    out = list(poly)
    out = clip_edge(out, lambda p: p[0] >= xmin, lambda a, b: ix_x(a, b, xmin))
    out = clip_edge(out, lambda p: p[0] <= xmax, lambda a, b: ix_x(a, b, xmax))
    out = clip_edge(out, lambda p: p[1] >= ymin, lambda a, b: ix_y(a, b, ymin))
    out = clip_edge(out, lambda p: p[1] <= ymax, lambda a, b: ix_y(a, b, ymax))
    return out


def clip_segment_rect(
    p0: Point, p1: Point, xmin: float, ymin: float, xmax: float, ymax: float
) -> tuple[Point, Point] | None:
    """Liang-Barsky line segment clipper."""
    x0, y0 = p0
    x1, y1 = p1
    dx = x1 - x0
    dy = y1 - y0
    t0, t1 = 0.0, 1.0
    for p, q in (
        (-dx, x0 - xmin),
        (dx, xmax - x0),
        (-dy, y0 - ymin),
        (dy, ymax - y0),
    ):
        if abs(p) < 1e-12:
            if q < 0:
                return None
        else:
            r = q / p
            if p < 0:
                if r > t1:
                    return None
                if r > t0:
                    t0 = r
            else:
                if r < t0:
                    return None
                if r < t1:
                    t1 = r
    return ((x0 + t0 * dx, y0 + t0 * dy), (x0 + t1 * dx, y0 + t1 * dy))


def clip_polyline_rect(
    pts: list[Point], xmin: float, ymin: float, xmax: float, ymax: float
) -> list[list[Point]]:
    if len(pts) < 2:
        return []
    pieces: list[list[Point]] = []
    current: list[Point] = []
    for i in range(len(pts) - 1):
        seg = clip_segment_rect(pts[i], pts[i + 1], xmin, ymin, xmax, ymax)
        if seg is None:
            if len(current) >= 2:
                pieces.append(current)
            current = []
            continue
        a, b = seg
        if not current:
            current = [a, b]
        else:
            if math.hypot(current[-1][0] - a[0], current[-1][1] - a[1]) < 1e-4:
                current.append(b)
            else:
                if len(current) >= 2:
                    pieces.append(current)
                current = [a, b]
    if len(current) >= 2:
        pieces.append(current)
    return pieces


def douglas_peucker(pts: list[Point], eps: float) -> list[Point]:
    if len(pts) <= 2:
        return list(pts)
    start, end = pts[0], pts[-1]
    max_d = -1.0
    idx = 0
    for i in range(1, len(pts) - 1):
        d = point_seg_dist(pts[i], start, end)
        if d > max_d:
            max_d = d
            idx = i
    if max_d > eps:
        left = douglas_peucker(pts[: idx + 1], eps)
        right = douglas_peucker(pts[idx:], eps)
        return left[:-1] + right
    return [start, end]


def simplify_closed_poly(pts: list[Point], eps: float) -> list[Point]:
    if len(pts) <= 4:
        return list(pts)
    # Split at the two farthest vertices so simplification is symmetric
    n = len(pts)
    best_d2 = -1.0
    a_idx, b_idx = 0, n // 2
    step = max(1, n // 32)
    for i in range(0, n, step):
        xi, zi = pts[i]
        for j in range(i + 1, n, step):
            d2 = (xi - pts[j][0]) ** 2 + (zi - pts[j][1]) ** 2
            if d2 > best_d2:
                best_d2 = d2
                a_idx, b_idx = i, j
    chain1 = pts[a_idx : b_idx + 1]
    chain2 = pts[b_idx:] + pts[: a_idx + 1]
    s1 = douglas_peucker(chain1, eps)
    s2 = douglas_peucker(chain2, eps)
    return s1[:-1] + s2[:-1]


def clean_polygon(
    raw_pts: list[Point],
    clip_min: float,
    clip_max: float,
    dp_eps: float,
    min_area: float,
) -> list[list[float]] | None:
    if len(raw_pts) < 3:
        return None
    pts = list(raw_pts)
    if math.hypot(pts[0][0] - pts[-1][0], pts[0][1] - pts[-1][1]) < 1e-6:
        pts = pts[:-1]
    if len(pts) < 3:
        return None

    clipped = sutherland_hodgman_clip(pts, clip_min, clip_min, clip_max, clip_max)
    if len(clipped) < 3:
        return None

    def finalize(cand: list[Point]) -> list[list[float]] | None:
        # Round to 1 decimal, remove duplicates & collinear points
        rounded = [(r1(p[0]), r1(p[1])) for p in cand]
        # Strip consecutive duplicates
        dedup: list[Point] = []
        for p in rounded:
            if not dedup or p != dedup[-1]:
                dedup.append(p)
        if len(dedup) >= 2 and dedup[0] == dedup[-1]:
            dedup.pop()
        if len(dedup) < 3:
            return None

        # Iteratively remove near-zero edges and collinear vertices
        changed = True
        while changed and len(dedup) >= 3:
            changed = False
            nxt: list[Point] = []
            m = len(dedup)
            for i in range(m):
                prev_p = dedup[(i - 1) % m]
                curr_p = dedup[i]
                next_p = dedup[(i + 1) % m]
                if curr_p == prev_p:
                    changed = True
                    continue
                ax, az = curr_p[0] - prev_p[0], curr_p[1] - prev_p[1]
                bx, bz = next_p[0] - curr_p[0], next_p[1] - curr_p[1]
                la = math.hypot(ax, az)
                lb = math.hypot(bx, bz)
                if la < 0.05 or lb < 0.05:
                    changed = True
                    continue
                cross = abs(ax * bz - az * bx)
                # Drop collinear point or zero-width spike
                if cross / (la + lb) < 0.015:
                    changed = True
                    continue
                nxt.append(curr_p)
            dedup = nxt

        if len(dedup) < 3:
            return None
        # Ensure no repeated vertices causing pinch
        if len(set(dedup)) < 3:
            return None
        a = signed_area(dedup)
        if abs(a) < min_area:
            return None
        if a < 0:
            dedup.reverse()
        if has_self_intersection(dedup):
            return None
        return [[p[0], p[1]] for p in dedup]

    # Try simplified first; if rounding caused self-intersection, fall back to gentler eps
    for eps in (dp_eps, dp_eps * 0.4, 0.0):
        cand = simplify_closed_poly(clipped, eps) if eps > 0 else clipped
        res = finalize(cand)
        if res is not None:
            return res
    return None


def polyline_length(pts: list[Point]) -> float:
    return sum(
        math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1])
        for i in range(len(pts) - 1)
    )


def clean_polyline(
    raw_pts: list[Point],
    clip_min: float,
    clip_max: float,
    dp_eps: float,
    min_len: float,
) -> list[list[list[float]]]:
    pieces = clip_polyline_rect(raw_pts, clip_min, clip_min, clip_max, clip_max)
    cleaned: list[list[list[float]]] = []
    for piece in pieces:
        simp = douglas_peucker(piece, dp_eps) if dp_eps > 0 else piece
        dedup: list[Point] = []
        for p in simp:
            rp = (r1(p[0]), r1(p[1]))
            if not dedup or rp != dedup[-1]:
                dedup.append(rp)
        if len(dedup) >= 2 and polyline_length(dedup) >= min_len:
            cleaned.append([[p[0], p[1]] for p in dedup])
    return cleaned


def buffer_polyline_to_polygon(centerline: list[Point], half_w: float) -> list[Point]:
    """Offset an open polyline on both sides with miter clamping to build a clean ribbon polygon."""
    pts: list[Point] = []
    for p in centerline:
        if not pts or math.hypot(p[0] - pts[-1][0], p[1] - pts[-1][1]) > 0.15:
            pts.append(p)
    if len(pts) < 2:
        return []

    left_pts: list[Point] = []
    right_pts: list[Point] = []
    n = len(pts)
    for i in range(n):
        if i == 0:
            tx = pts[1][0] - pts[0][0]
            tz = pts[1][1] - pts[0][1]
            tl = math.hypot(tx, tz) or 1.0
            nx, nz = -tz / tl, tx / tl
            scale = half_w
        elif i == n - 1:
            tx = pts[-1][0] - pts[-2][0]
            tz = pts[-1][1] - pts[-2][1]
            tl = math.hypot(tx, tz) or 1.0
            nx, nz = -tz / tl, tx / tl
            scale = half_w
        else:
            t1x, t1z = pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]
            l1 = math.hypot(t1x, t1z) or 1.0
            t1x, t1z = t1x / l1, t1z / l1
            t2x, t2z = pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]
            l2 = math.hypot(t2x, t2z) or 1.0
            t2x, t2z = t2x / l2, t2z / l2
            n1x, n1z = -t1z, t1x
            n2x, n2z = -t2z, t2x
            bx, bz = n1x + n2x, n1z + n2z
            bl = math.hypot(bx, bz)
            if bl < 1e-4:
                nx, nz = n1x, n1z
                scale = half_w
            else:
                nx, nz = bx / bl, bz / bl
                dot = max(0.45, nx * n1x + nz * n1z)
                scale = min(half_w * 1.45, half_w / dot)
        left_pts.append((pts[i][0] + nx * scale, pts[i][1] + nz * scale))
        right_pts.append((pts[i][0] - nx * scale, pts[i][1] - nz * scale))

    return left_pts + list(reversed(right_pts))


# ---------------------------------------------------------------------------
# OSM Relation ring stitching & height parsing
# ---------------------------------------------------------------------------
def stitch_relation_outers(
    rel: dict[str, Any], ways_by_id: dict[int, list[int]]
) -> list[list[int]]:
    chains: list[list[int]] = []
    for m in rel.get("members", []):
        if m.get("type") == "way" and m.get("role", "outer") in ("outer", ""):
            nds = ways_by_id.get(m["ref"])
            if nds and len(nds) >= 2:
                chains.append(list(nds))
    rings: list[list[int]] = []
    while chains:
        ring = chains.pop(0)
        progressed = True
        while progressed and ring[0] != ring[-1]:
            progressed = False
            for idx, seg in enumerate(chains):
                if seg[0] == ring[-1]:
                    ring.extend(seg[1:])
                    chains.pop(idx)
                    progressed = True
                    break
                elif seg[-1] == ring[-1]:
                    ring.extend(list(reversed(seg[:-1])))
                    chains.pop(idx)
                    progressed = True
                    break
                elif seg[-1] == ring[0]:
                    ring = seg[:-1] + ring
                    chains.pop(idx)
                    progressed = True
                    break
                elif seg[0] == ring[0]:
                    ring = list(reversed(seg[1:])) + ring
                    chains.pop(idx)
                    progressed = True
                    break
        if len(ring) >= 4 and ring[0] == ring[-1]:
            rings.append(ring)
    return rings


def parse_float_tag(raw: str | None) -> float | None:
    if not raw:
        return None
    s = str(raw).strip().lower()
    for sep in (";", ",", "/"):
        if sep in s:
            s = s.split(sep)[0].strip()
    if s.endswith("m"):
        s = s[:-1].strip()
    try:
        v = float(s)
        if math.isfinite(v) and v > 0:
            return v
    except ValueError:
        return None
    return None


# ---------------------------------------------------------------------------
# Height, palette, rooftop & district inference
# ---------------------------------------------------------------------------
TAG_BASE_HEIGHT_M: dict[str, tuple[float, float]] = {
    "hotel": (26.0, 40.0),
    "office": (24.0, 42.0),
    "apartments": (18.0, 32.0),
    "commercial": (16.0, 30.0),
    "retail": (10.0, 18.0),
    "train_station": (16.0, 24.0),
    "station": (16.0, 24.0),
    "public": (15.0, 24.0),
    "civic": (15.0, 24.0),
    "theatre": (16.0, 24.0),
    "school": (12.0, 18.0),
    "university": (14.0, 22.0),
    "hospital": (18.0, 28.0),
    "temple": (9.0, 14.0),
    "shrine": (8.0, 12.0),
    "church": (12.0, 18.0),
    "house": (6.5, 9.5),
    "detached": (6.5, 9.5),
    "residential": (7.5, 13.0),
    "roof": (5.0, 7.0),
    "hut": (4.5, 6.8),
    "shed": (4.2, 6.2),
    "cabin": (5.0, 7.5),
    "garage": (4.2, 5.8),
}


def infer_height_m(
    island_id: str,
    way_id: int,
    tags: dict[str, Any],
    area_m2: float,
    dist_center_norm: float,
    has_hotel_poi: bool,
) -> float:
    u = det_float(SEED, island_id, way_id, "h")
    u2 = det_float(SEED, island_id, way_id, "h2")
    btag = str(tags.get("building", "yes")).lower()
    if btag == "yes" and "building:part" in tags:
        btag = str(tags.get("building:part", "yes")).lower()

    # Priority 1: explicit OSM height
    h_tag = parse_float_tag(tags.get("height"))
    if h_tag is not None and h_tag >= 2.5:
        return h_tag

    # Priority 2: building:levels * 3.2m
    lv_tag = parse_float_tag(tags.get("building:levels"))
    if lv_tag is not None and lv_tag >= 1.0:
        return max(3.5, lv_tag * 3.2)

    # Island-aware architectural defaults when OSM height/levels are missing
    if island_id == "ginzan":
        # Historic 3-4 story wooden ryokans along the river gorge (~10-20m -> 8.5-17.2u)
        name = str(tags.get("name", ""))
        if any(k in name for k in ("能登屋", "藤屋", "古山閣", "昭和館", "永澤", "旅館")):
            return 15.0 + u * 4.5
        if btag in ("hotel", "ryokan") or area_m2 >= 180:
            return 13.5 + u * 5.8
        if btag in ("commercial", "retail") or area_m2 >= 90:
            return 10.5 + u * 4.8
        return 9.2 + u * 3.4

    if island_id == "fox":
        if btag == "roof":
            return 7.2 + u * 2.0
        if area_m2 >= 250:
            return 11.2 + u * 2.2
        return 8.0 + u * 2.6

    if island_id == "matsushima":
        name = str(tags.get("name", ""))
        if "五大堂" in name or btag in ("temple", "shrine"):
            return 22.0
        if has_hotel_poi or "ホテル" in name or "旅館" in name or btag == "hotel":
            return 26.0 + u * 11.0
        if area_m2 >= 800:
            return 22.0 + u * 10.0
        if area_m2 >= 220:
            return 15.0 + u * 6.5
        return 12.2 + u * 5.2

    # Priority 3: explicit building/POI tags on tall urban islands (yamagata, sendai)
    if has_hotel_poi and btag in ("yes", "commercial", "hotel"):
        return 42.0 + u * 24.0
    if tags.get("parking") == "multi-storey":
        return 24.0 + u * 10.0
    if tags.get("shop") == "mall":
        return 28.0 + u * 12.0
    if btag in TAG_BASE_HEIGHT_M:
        lo, hi = TAG_BASE_HEIGHT_M[btag]
        if island_id == "yamagata" and btag in ("hotel", "office", "apartments", "commercial"):
            lo *= 1.35
            hi *= 1.45
        return lo + u * (hi - lo)

    # Priority 4: footprint area + distance from center + seeded variation
    if island_id == "yamagata":
        center_boost = max(0.0, 1.0 - dist_center_norm)
        if area_m2 >= 1600:
            base = 30.0 + center_boost * 24.0 + u * 18.0
        elif area_m2 >= 650:
            base = 20.0 + center_boost * 18.0 + u * 14.0
        elif area_m2 >= 260:
            base = 13.0 + center_boost * 11.0 + u * 9.0
        else:
            base = 8.5 + center_boost * 5.0 + u * 5.5
        # Sleek station-front mid/high-rise towers near East Exit / Kasumicho
        if area_m2 >= 450 and center_boost > 0.40 and u2 > 0.78:
            base += 20.0 + u * 22.0
        return base

    # Sendai fallback (most Sendai buildings already have OSM height or levels!)
    center_boost = max(0.0, 1.0 - dist_center_norm)
    if area_m2 >= 900:
        return 20.0 + center_boost * 16.0 + u * 12.0
    if area_m2 >= 300:
        return 12.0 + center_boost * 10.0 + u * 8.0
    return 8.0 + center_boost * 5.0 + u * 5.0


def assign_palette(island_id: str, way_id: int, h_units: float, tags: dict[str, Any]) -> int:
    u = det_float(SEED, island_id, way_id, "pal")
    if island_id == "ginzan":
        # Warm wooden ryokan tones strictly 0, 1, 2
        if u < 0.42:
            return 0
        if u < 0.78:
            return 1
        return 2
    if island_id == "fox":
        # Warm mountain timber & earth tones 0, 1, 2
        if u < 0.50:
            return 0
        if u < 0.85:
            return 1
        return 2
    if island_id == "matsushima":
        name = str(tags.get("name", ""))
        if "五大堂" in name:
            return 0
        if u < 0.25:
            return 0
        if u < 0.55:
            return 1
        if u < 0.80:
            return 2
        return 3
    # Urban yamagata / sendai: modern tall towers favor 3,4,5; lower brick/stone favor 0..3
    if h_units >= 30.0:
        return [3, 4, 5, 4, 5][int(u * 5) % 5]
    if h_units >= 16.0:
        return [1, 2, 3, 4, 5][int(u * 5) % 5]
    return int(u * 6) % 6


# ---------------------------------------------------------------------------
# Island-specific geometry builders (water, bridges, roads, green, trees, special)
# ---------------------------------------------------------------------------
def build_matsushima_sea_and_islets(
    elements: list[dict[str, Any]],
    nodes: dict[int, tuple[float, float]],
    spec: dict[str, Any],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], list[list[Point]]]:
    """Build clean Matsushima Bay sea polygon from OSM coastline cut cleanly to S/E cake edges,
    carving out Fukuurajima and Oshima headlands where they touch the cake edges so pine islets
    sit on solid ground, plus return islet polygons for green & pine tree placement."""
    clat, clon, bbox_m = spec["lat"], spec["lon"], spec["bboxM"]
    water_polys: list[dict[str, Any]] = []
    islet_greens: list[dict[str, Any]] = []
    islet_polys_raw: list[list[Point]] = []

    main_coast_pts: list[Point] = []
    closed_islets: list[tuple[str, list[Point]]] = []
    extra_waters: list[list[Point]] = []

    for e in elements:
        if e["type"] != "way":
            continue
        tags = e.get("tags", {})
        nds = e.get("nodes", [])
        pts = [project_latlon(*nodes[nid], clat, clon, bbox_m) for nid in nds if nid in nodes]
        if len(pts) < 3:
            continue
        if tags.get("natural") == "coastline":
            is_closed = nds[0] == nds[-1]
            if is_closed:
                closed_islets.append((tags.get("name", ""), pts))
            elif len(pts) > len(main_coast_pts):
                main_coast_pts = pts
        elif tags.get("natural") == "water":
            extra_waters.append(pts)

    # Extract mainland coastline crossing [0, 100] from West/South to East
    if main_coast_pts:
        # Trim strictly to the section running through x in [-12, 112], z in [10, 112]
        idx_list = [
            i for i, (x, z) in enumerate(main_coast_pts) if -12 <= x <= 112 and 10 <= z <= 112
        ]
        if idx_list:
            i0 = max(0, idx_list[0] - 1)
            i1 = min(len(main_coast_pts) - 1, idx_list[-1] + 1)
            coast_seg = main_coast_pts[i0 : i1 + 1]
            # Ensure coast runs generally West -> East (land on north/left, sea on south/right)
            if coast_seg[0][0] > coast_seg[-1][0]:
                coast_seg.reverse()
            # Start cleanly from the last shoreline crossing near the west pier edge (z <= 52)
            # so any west-edge dock nub at z ~ 60..64 doesn't create a detached pillar on x = 0.
            pier_start = next(
                (i for i, p in enumerate(coast_seg) if p[0] >= 2.2 and p[1] <= 51.5),
                0,
            )
            if pier_start > 0:
                first_pt = coast_seg[pier_start]
                coast_seg = [(-15.0, first_pt[1]), (0.0, first_pt[1])] + coast_seg[pier_start:]

            # Collect closed islets; carve Fukuurajima out of the east sea edge so it sits on solid land
            fukuura_detour: list[Point] = []
            for name, ipts in closed_islets:
                clipped_islet = clean_polygon(ipts, 0.2, 99.8, 0.22, 1.5)
                if clipped_islet is not None:
                    islet_greens.append({"p": clipped_islet, "k": "islet"})
                    islet_polys_raw.append([(p[0], p[1]) for p in clipped_islet])
                    xs = [p[0] for p in clipped_islet]
                    zs = [p[1] for p in clipped_islet]
                    if max(xs) >= 99.0 and min(zs) > 45.0:
                        shore = [p for p in clipped_islet if p[0] < 99.7]
                        shore.sort(key=lambda p: p[1])
                        if len(shore) >= 2:
                            fukuura_detour = [(100.0, shore[0][1])] + [(p[0], p[1]) for p in shore] + [(100.0, shore[-1][1])]

            # Build closed sea polygon: coast W->E -> east edge (with Fukuurajima carved out) ->
            # SE corner (100,100) -> SW corner (0,100) -> west edge up to coast start
            sea_ring: list[Point] = list(coast_seg)
            sea_ring.append((115.0, coast_seg[-1][1]))
            if fukuura_detour:
                sea_ring.append((115.0, fukuura_detour[0][1]))
                sea_ring.extend(fukuura_detour)
                if fukuura_detour[-1][1] < 99.8:
                    sea_ring.append((100.0, 100.0))
            else:
                sea_ring.append((115.0, 115.0))
            sea_ring.append((-15.0, 115.0))
            sea_ring.append((-15.0, coast_seg[0][1]))

            sea_clean = clean_polygon(sea_ring, 0.0, 100.0, 0.24, 10.0)
            if sea_clean is None:
                simple_ring = (
                    list(coast_seg)
                    + [(115.0, coast_seg[-1][1]), (115.0, 115.0), (-15.0, 115.0), (-15.0, coast_seg[0][1])]
                )
                sea_clean = clean_polygon(simple_ring, 0.0, 100.0, 0.24, 10.0)
            if sea_clean is not None:
                water_polys.append({"p": sea_clean, "k": "sea"})

    # Keep interior ponds (like Zuiganji / coastal park ponds north of shoreline)
    for wpts in extra_waters:
        cleaned = clean_polygon(wpts, 0.4, 99.6, 0.2, 2.0)
        if cleaned is None:
            continue
        c = poly_centroid([(p[0], p[1]) for p in cleaned])
        # Avoid duplicating sea channels already merged or tiny slivers
        if water_polys and point_in_poly(c, [(p[0], p[1]) for p in water_polys[0]["p"]]):
            continue
        water_polys.append({"p": cleaned, "k": "pond"})

    return water_polys, islet_greens, islet_polys_raw


def build_ginzan_river_and_hills(
    elements: list[dict[str, Any]],
    nodes: dict[int, tuple[float, float]],
    spec: dict[str, Any],
    bldg_polys: list[list[Point]],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], list[Point]]:
    """Widen the real Ginzan River polyline into a clean 4.8-unit wide valley river polygon
    reaching the [0, 100] cake edges cleanly, and construct hillside forest green zones."""
    clat, clon, bbox_m = spec["lat"], spec["lon"], spec["bboxM"]
    river_segs: list[list[Point]] = []
    for e in elements:
        if e["type"] != "way":
            continue
        t = e.get("tags", {})
        if t.get("waterway") == "river" and ("銀山" in t.get("name", "") or e["id"] in (60522424, 60524316, 60522280)):
            pts = [project_latlon(*nodes[nid], clat, clon, bbox_m) for nid in e.get("nodes", []) if nid in nodes]
            if len(pts) >= 2:
                river_segs.append(pts)

    # Stitch river segments sharing endpoints
    stitched: list[Point] = []
    if river_segs:
        # Sort by z ascending (north -> south) and pick the main chain passing through [0, 100]
        chains = [list(s) for s in river_segs]
        merged = chains.pop(0)
        changed = True
        while changed and chains:
            changed = False
            for idx, seg in enumerate(chains):
                if math.hypot(merged[-1][0] - seg[0][0], merged[-1][1] - seg[0][1]) < 0.5:
                    merged.extend(seg[1:])
                    chains.pop(idx)
                    changed = True
                    break
                elif math.hypot(merged[-1][0] - seg[-1][0], merged[-1][1] - seg[-1][1]) < 0.5:
                    merged.extend(list(reversed(seg[:-1])))
                    chains.pop(idx)
                    changed = True
                    break
                elif math.hypot(merged[0][0] - seg[-1][0], merged[0][1] - seg[-1][1]) < 0.5:
                    merged = seg[:-1] + merged
                    chains.pop(idx)
                    changed = True
                    break
                elif math.hypot(merged[0][0] - seg[0][0], merged[0][1] - seg[0][1]) < 0.5:
                    merged = list(reversed(seg[1:])) + merged
                    chains.pop(idx)
                    changed = True
                    break
        stitched = merged

    water_polys: list[dict[str, Any]] = []
    river_center_in: list[Point] = []
    if len(stitched) >= 2:
        # Clip river centerline strictly inside [0, 100] first so bends outside z < 0 never
        # re-enter as north-edge spurs, then extrapolate both ends linearly by 5u past the edges.
        pieces = clip_polyline_rect(stitched, 0.0, 0.0, 100.0, 100.0)
        if pieces:
            main_line = max(pieces, key=polyline_length)
            if main_line[0][1] > main_line[-1][1]:
                main_line.reverse()
            simp_line = douglas_peucker(main_line, 0.55)
            river_center_in = list(simp_line)
            ext_line = list(simp_line)
            if len(ext_line) >= 2:
                d0x, d0z = ext_line[0][0] - ext_line[1][0], ext_line[0][1] - ext_line[1][1]
                l0 = math.hypot(d0x, d0z) or 1.0
                ext_line.insert(0, (ext_line[0][0] + d0x / l0 * 5.0, ext_line[0][1] + d0z / l0 * 5.0))
                d1x, d1z = ext_line[-1][0] - ext_line[-2][0], ext_line[-1][1] - ext_line[-2][1]
                l1 = math.hypot(d1x, d1z) or 1.0
                ext_line.append((ext_line[-1][0] + d1x / l1 * 5.0, ext_line[-1][1] + d1z / l1 * 5.0))
            # Widen to 4.6 units (half_w = 2.3; within 4-6 unit spec and fits cleanly between ryokans!)
            ribbon = buffer_polyline_to_polygon(ext_line, 2.3)
            cleaned = clean_polygon(ribbon, 0.0, 100.0, 0.25, 10.0)
            if cleaned is not None:
                water_polys.append({"p": cleaned, "k": "river"})

    # Construct two forested hillside polygons flanking the gorge on the NE and SW slopes
    green_polys: list[dict[str, Any]] = []
    if len(river_center_in) >= 2:
        # Build NE hillside green zone & SW hillside green zone offset away from the ryokan strip
        ne_hull = [(46.0, 0.5), (99.5, 0.5), (99.5, 84.0), (84.0, 62.0), (66.0, 34.0), (52.0, 14.0)]
        sw_hull = [(0.5, 30.0), (16.0, 48.0), (36.0, 72.0), (54.0, 99.5), (0.5, 99.5)]
        for poly in (ne_hull, sw_hull):
            cp = clean_polygon(poly, 0.5, 99.5, 0.2, 20.0)
            if cp is not None:
                green_polys.append({"p": cp, "k": "forest"})

    return water_polys, green_polys, river_center_in


def build_bridges(
    island_id: str,
    elements: list[dict[str, Any]],
    nodes: dict[int, tuple[float, float]],
    spec: dict[str, Any],
    water_polys: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    clat, clon, bbox_m = spec["lat"], spec["lon"], spec["bboxM"]
    bridges: list[dict[str, Any]] = []

    if island_id == "ginzan":
        # Real OSM bridges across Ginzan River, gently extended so every wooden footbridge spans bank-to-bank
        for e in elements:
            if e["type"] != "way":
                continue
            t = e.get("tags", {})
            if t.get("bridge") in (None, "no") and t.get("man_made") != "bridge":
                continue
            pts = [project_latlon(*nodes[nid], clat, clon, bbox_m) for nid in e.get("nodes", []) if nid in nodes]
            if len(pts) < 2:
                continue
            mid = pts[len(pts) // 2]
            if not (2.0 <= mid[0] <= 98.0 and 2.0 <= mid[1] <= 98.0):
                continue
            # Ensure bridge spans cleanly across the widened 4.6-unit river
            p0, p1 = pts[0], pts[-1]
            dx, dz = p1[0] - p0[0], p1[1] - p0[1]
            L = math.hypot(dx, dz)
            if L < 0.3:
                continue
            ux, uz = dx / L, dz / L
            target_len = max(L + 1.8, 6.2)
            ext = max(0.6, (target_len - L) * 0.5)
            new_pts = [(p0[0] - ux * ext, p0[1] - uz * ext)] + pts[1:-1] + [(p1[0] + ux * ext, p1[1] + uz * ext)]
            segs = clean_polyline(new_pts, 1.0, 99.0, 0.15, 2.0)
            w = 2.1 if t.get("highway") == "secondary" else 1.5
            for s in segs:
                bridges.append({"p": s, "w": r1(w), "style": "wood"})
        return bridges

    if island_id == "matsushima":
        # Real OSM Fukuura Bridge + Godaido Sukashi-bashi red bridges + sightseeing pier boardwalks
        for e in elements:
            if e["type"] != "way":
                continue
            t = e.get("tags", {})
            is_br = t.get("bridge") not in (None, "no") or t.get("man_made") == "bridge"
            is_pier = t.get("man_made") == "pier"
            if not (is_br or is_pier):
                continue
            pts = [project_latlon(*nodes[nid], clat, clon, bbox_m) for nid in e.get("nodes", []) if nid in nodes]
            if len(pts) < 2:
                continue
            segs = clean_polyline(pts, 0.5, 99.5, 0.2, 0.5)
            if not segs:
                continue
            name = t.get("name", "")
            for s in segs:
                cx = sum(p[0] for p in s) / len(s)
                cz = sum(p[1] for p in s) / len(s)
                if "福浦橋" in name or cx > 75.0:
                    bridges.append({"p": s, "w": 1.6, "style": "red-bridge"})
                elif is_br and 22.0 <= cx <= 42.0 and 30.0 <= cz <= 55.0:
                    # Godaido red Sukashi-bashi bridges (extend slightly so crisp over channels)
                    p0, p1 = s[0], s[-1]
                    dx, dz = p1[0] - p0[0], p1[1] - p0[1]
                    L = math.hypot(dx, dz) or 1.0
                    ux, uz = dx / L, dz / L
                    if L < 2.6:
                        ext = (2.8 - L) * 0.5
                        s = [
                            [r1(p0[0] - ux * ext), r1(p0[1] - uz * ext)],
                            [r1(p1[0] + ux * ext), r1(p1[1] + uz * ext)],
                        ]
                    bridges.append({"p": s, "w": 1.3, "style": "red-bridge"})
                elif is_pier:
                    bridges.append({"p": s, "w": 1.4, "style": "wood"})
        # Ensure a clean timber sightseeing boarding jetty sits beside the concrete pier quay
        has_pier_near_quay = any(
            b["style"] == "wood" and min(p[0] for p in b["p"]) >= 3.0 and max(p[0] for p in b["p"]) <= 28.0
            for b in bridges
        )
        if not has_pier_near_quay:
            bridges.append({"p": [[4.5, 50.4], [8.4, 58.0]], "w": 1.6, "style": "wood"})
        return bridges

    if island_id == "yamagata":
        # Keep only the clean main station pedestrian deck / major viaduct bridge spans
        for e in elements:
            if e["type"] != "way":
                continue
            t = e.get("tags", {})
            if t.get("bridge") in (None, "no"):
                continue
            hw = t.get("highway", "")
            if hw not in ("primary", "secondary", "pedestrian"):
                continue
            pts = [project_latlon(*nodes[nid], clat, clon, bbox_m) for nid in e.get("nodes", []) if nid in nodes]
            segs = clean_polyline(pts, 1.0, 99.0, 0.25, 3.0)
            w = 2.4 if hw in ("primary", "secondary") else 1.6
            for s in segs:
                bridges.append({"p": s, "w": w, "style": "stone"})
        return bridges[:6]

    if island_id == "sendai":
        # Keep only a curated handful of longest iconic Sendai Station West Exit pedestrian deck spans
        cands: list[tuple[float, dict[str, Any]]] = []
        for e in elements:
            if e["type"] != "way":
                continue
            t = e.get("tags", {})
            if t.get("bridge") in (None, "no"):
                continue
            hw = t.get("highway", "")
            if hw not in ("pedestrian", "footway"):
                continue
            pts = [project_latlon(*nodes[nid], clat, clon, bbox_m) for nid in e.get("nodes", []) if nid in nodes]
            segs = clean_polyline(pts, 1.5, 98.5, 0.25, 4.5)
            for s in segs:
                cx = sum(p[0] for p in s) / len(s)
                cz = sum(p[1] for p in s) / len(s)
                # Focus on the iconic West Exit elevated pedestrian deck (x > 66, z in 15..55)
                if cx >= 66.0 and 15.0 <= cz <= 55.0:
                    L = polyline_length([(p[0], p[1]) for p in s])
                    cands.append((L, {"p": s, "w": 1.6, "style": "stone"}))
        cands.sort(key=lambda item: item[0], reverse=True)
        return [item[1] for item in cands[:8]]

    return bridges


def build_roads(
    island_id: str,
    elements: list[dict[str, Any]],
    nodes: dict[int, tuple[float, float]],
    spec: dict[str, Any],
) -> list[dict[str, Any]]:
    clat, clon, bbox_m = spec["lat"], spec["lon"], spec["bboxM"]
    scale_m = bbox_m / 100.0
    dp_eps = max(0.14, 1.0 / scale_m)

    avenue_hw = {"motorway", "trunk", "primary", "secondary", "tertiary", "primary_link", "secondary_link", "trunk_link"}
    street_hw = {"residential", "unclassified", "pedestrian", "living_street"}
    path_hw = {"footway", "path", "cycleway", "track"}

    raw_roads: list[tuple[int, float, dict[str, Any]]] = []
    for e in elements:
        if e["type"] != "way":
            continue
        t = e.get("tags", {})
        hw = t.get("highway")
        if not hw:
            continue
        if t.get("indoor") == "yes" or t.get("tunnel") == "yes" or t.get("level") in ("-1", "-2", "-3"):
            continue
        if hw in ("steps", "corridor", "elevator", "platform", "crossing", "proposed", "construction"):
            continue
        # Skip bridge-tagged ways already placed in bridges on ginzan/matsushima so no double ribbon
        if island_id in ("ginzan", "matsushima") and t.get("bridge") not in (None, "no"):
            continue

        if hw in avenue_hw:
            k = "a"
            w = 2.6 if scale_m >= 5.0 else 2.8
            priority = 3
            min_len = 1.6
        elif hw in street_hw:
            k = "s"
            w = 1.5 if scale_m >= 5.0 else 1.8
            priority = 2
            min_len = 1.8
        elif hw in path_hw:
            if island_id == "sendai":
                # Keep footways only if long & outdoors (not micro crosswalk stubs)
                if t.get("footway") in ("crossing", "sidewalk", "access_aisle"):
                    continue
                min_len = 6.5
            elif island_id == "fox":
                min_len = 1.5
            elif island_id == "ginzan":
                min_len = 1.5
            else:
                if t.get("footway") in ("crossing", "sidewalk"):
                    continue
                min_len = 4.0
            k = "p"
            w = 0.9 if scale_m >= 5.0 else 1.2
            priority = 1
        elif hw == "service":
            svc = t.get("service", "")
            if island_id == "fox":
                # Include Fox Village entry/parking access lanes
                k = "s"
                w = 1.4
                priority = 2
                min_len = 2.0
            elif island_id in ("yamagata", "matsushima", "ginzan") and svc not in ("parking_aisle", "driveway", "emergency_access"):
                # In Japan OSM, lively shopping/dining side alleys (like Kasumicho Suzuran-dori) are often tagged service
                k = "s"
                w = 1.4 if scale_m >= 5.0 else 1.6
                priority = 2
                min_len = 2.6
            else:
                continue
        else:
            continue

        pts = [project_latlon(*nodes[nid], clat, clon, bbox_m) for nid in e.get("nodes", []) if nid in nodes]
        if len(pts) < 2:
            continue
        segs = clean_polyline(pts, 0.5, 99.5, dp_eps, min_len)
        for seg in segs:
            L = polyline_length([(p[0], p[1]) for p in seg])
            raw_roads.append((priority, L, {"p": seg, "w": r1(w), "k": k}))

    # Merge tiny duplicate segments & sort by priority then length
    cap = 200 if island_id == "sendai" else 180
    raw_roads.sort(key=lambda item: (item[0], item[1]), reverse=True)
    return [item[2] for item in raw_roads[:cap]]


def build_trees(
    island_id: str,
    spec: dict[str, Any],
    bldg_polys: list[list[Point]],
    water_polys: list[list[Point]],
    road_lines: list[list[Point]],
    green_polys: list[dict[str, Any]],
) -> list[list[Any]]:
    rng = random.Random(SEED + ISLAND_ORDER.index(island_id) * 997 + 13)
    trees: list[list[Any]] = []
    tree_pts: list[Point] = []

    bldg_bboxes = [
        (min(p[0] for p in bp), min(p[1] for p in bp), max(p[0] for p in bp), max(p[1] for p in bp))
        for bp in bldg_polys
    ]
    water_bboxes = [
        (min(p[0] for p in wp), min(p[1] for p in wp), max(p[0] for p in wp), max(p[1] for p in wp))
        for wp in water_polys
    ]

    islet_shapes_all = [[(p[0], p[1]) for p in g["p"]] for g in green_polys if g["k"] == "islet"]

    def can_place(
        x: float,
        z: float,
        min_tree_gap: float,
        road_margin: float,
        bldg_margin: float,
        allow_on_islet: bool = False,
    ) -> bool:
        if not (2.0 <= x <= 98.0 and 2.0 <= z <= 98.0):
            return False
        pt = (x, z)
        on_islet = allow_on_islet and any(
            point_in_poly(pt, ish) and point_poly_boundary_dist(pt, ish) >= 0.45
            for ish in islet_shapes_all
        )
        if not on_islet:
            for wp, (x0, z0, x1, z1) in zip(water_polys, water_bboxes):
                if x0 - 0.8 <= x <= x1 + 0.8 and z0 - 0.8 <= z <= z1 + 0.8:
                    if point_in_poly(pt, wp) or point_poly_boundary_dist(pt, wp) < 0.8:
                        return False
        for bp, (x0, z0, x1, z1) in zip(bldg_polys, bldg_bboxes):
            if x0 - bldg_margin <= x <= x1 + bldg_margin and z0 - bldg_margin <= z <= z1 + bldg_margin:
                if point_in_poly(pt, bp) or point_poly_boundary_dist(pt, bp) < bldg_margin:
                    return False
        for rl in road_lines:
            if point_polyline_dist(pt, rl) < road_margin:
                return False
        for tx, tz in tree_pts:
            if (x - tx) ** 2 + (z - tz) ** 2 < min_tree_gap * min_tree_gap:
                return False
        return True

    def add_tree(x: float, z: float, s_lo: float, s_hi: float) -> None:
        sc = r2(rng.uniform(s_lo, s_hi))
        sh = 0 if rng.random() < 0.55 else 1
        trees.append([r1(x), r1(z), sc, sh])
        tree_pts.append((x, z))

    if island_id == "fox":
        # Rich mountain cedar/evergreen woodland (240-260 trees)
        target = 250
        for _ in range(9000):
            if len(trees) >= target:
                break
            x = rng.uniform(2.5, 97.5)
            z = rng.uniform(2.5, 97.5)
            if 39.0 <= x <= 53.0 and 60.0 <= z <= 73.0 and rng.random() < 0.82:
                continue
            if can_place(x, z, min_tree_gap=3.1, road_margin=1.8, bldg_margin=1.6):
                add_tree(x, z, 0.80, 1.45)
        return trees

    if island_id == "ginzan":
        # Lush mountain forest hillsides flanking the historic ryokan gorge (160-190 trees)
        target = 175
        for _ in range(7000):
            if len(trees) >= target:
                break
            x = rng.uniform(2.5, 97.5)
            z = rng.uniform(2.5, 97.5)
            if can_place(x, z, min_tree_gap=3.2, road_margin=2.1, bldg_margin=1.9):
                add_tree(x, z, 0.80, 1.40)
        return trees

    if island_id == "matsushima":
        # Pine trees packed on real islets (Fukuurajima, Godaido islet, Oshima) + coastal green parks + hillside north
        islet_shapes = islet_shapes_all
        park_shapes = [[(p[0], p[1]) for p in g["p"]] for g in green_polys if g["k"] != "islet"]
        # 1) Dense pines on islets & Fukuurajima headland
        for ish in islet_shapes:
            xs = [p[0] for p in ish]
            zs = [p[1] for p in ish]
            for _ in range(600):
                x = rng.uniform(max(2.0, min(xs)), min(98.0, max(xs)))
                z = rng.uniform(max(2.0, min(zs)), min(98.0, max(zs)))
                if point_in_poly((x, z), ish) and can_place(
                    x, z, min_tree_gap=1.8, road_margin=1.0, bldg_margin=1.0, allow_on_islet=True
                ):
                    add_tree(x, z, 0.72, 1.25)
        # Godaido peninsula pines (around x=25..34, z=36..54)
        for _ in range(300):
            x = rng.uniform(25.0, 34.0)
            z = rng.uniform(36.0, 54.0)
            if can_place(x, z, min_tree_gap=1.8, road_margin=1.0, bldg_margin=0.9):
                add_tree(x, z, 0.70, 1.15)
        # 2) Coastal parks / forest
        for psh in park_shapes:
            xs = [p[0] for p in psh]
            zs = [p[1] for p in psh]
            for _ in range(300):
                if len(trees) >= 120:
                    break
                x = rng.uniform(max(2.2, min(xs)), min(97.8, max(xs)))
                z = rng.uniform(max(2.2, min(zs)), min(97.8, max(zs)))
                if point_in_poly((x, z), psh) and can_place(x, z, min_tree_gap=2.6, road_margin=1.5, bldg_margin=1.2):
                    add_tree(x, z, 0.75, 1.25)
        # 3) Scatter remaining coastal pines in open coastal land up to ~115 trees
        for _ in range(3500):
            if len(trees) >= 115:
                break
            x = rng.uniform(2.5, 97.5)
            z = rng.uniform(2.5, 56.0)
            if can_place(x, z, min_tree_gap=3.0, road_margin=1.5, bldg_margin=1.2):
                add_tree(x, z, 0.72, 1.22)
        return trees

    # Urban yamagata & sendai: park trees + neat avenue boulevard trees ("City of Trees")
    park_shapes = [[(p[0], p[1]) for p in g["p"]] for g in green_polys]
    for psh in park_shapes:
        xs = [p[0] for p in psh]
        zs = [p[1] for p in psh]
        for _ in range(220):
            if len(trees) >= 40:
                break
            x = rng.uniform(max(2.5, min(xs)), min(97.5, max(xs)))
            z = rng.uniform(max(2.5, min(zs)), min(97.5, max(zs)))
            if point_in_poly((x, z), psh) and can_place(x, z, min_tree_gap=2.6, road_margin=1.4, bldg_margin=1.0):
                add_tree(x, z, 0.70, 1.12)

    target = 76 if island_id == "sendai" else 60
    for rl in road_lines:
        if len(trees) >= target:
            break
        for i in range(len(rl) - 1):
            a, b = rl[i], rl[i + 1]
            dx, dz = b[0] - a[0], b[1] - a[1]
            L = math.hypot(dx, dz)
            if L < 3.5:
                continue
            nx, nz = -dz / L, dx / L
            steps = max(1, int(L // 6.0))
            for s in range(1, steps + 1):
                if len(trees) >= target:
                    break
                t = s / (steps + 1)
                bx = a[0] + dx * t
                bz = a[1] + dz * t
                for side in (1.0, -1.0):
                    for off in (2.0, 2.6):
                        tx = bx + nx * off * side
                        tz = bz + nz * off * side
                        if can_place(tx, tz, min_tree_gap=3.4, road_margin=1.35, bldg_margin=0.85):
                            add_tree(tx, tz, 0.68, 1.05)
                            break
    # Fill remaining urban open pockets/courtyards if still below target
    for _ in range(2500):
        if len(trees) >= target:
            break
        x = rng.uniform(3.0, 97.0)
        z = rng.uniform(3.0, 97.0)
        if can_place(x, z, min_tree_gap=4.2, road_margin=1.6, bldg_margin=1.1):
            add_tree(x, z, 0.68, 1.05)
    return trees


def build_special_features(
    island_id: str,
    buildings: list[dict[str, Any]],
    roads: list[dict[str, Any]],
    anchors: dict[str, dict[str, Any]],
    river_center: list[Point],
) -> dict[str, Any]:
    billboards: list[list[Any]] = []
    lantern_lines: list[list[list[float]]] = []

    if island_id == "sendai":
        # 12-15 bright emissive billboard panels on street-facing lower walls near sendai-ichibancho
        ich = anchors["sendai-ichibancho"]
        ix, iz = ich["x"], ich["z"]
        road_pts = [[(p[0], p[1]) for p in r["p"]] for r in roads]

        cands: list[tuple[float, list[Any]]] = []
        for bi, b in enumerate(buildings):
            pts = [(p[0], p[1]) for p in b["p"]]
            cx, cz = poly_centroid(pts)
            dist_ich = math.hypot(cx - ix, cz - iz)
            if dist_ich > 22.0 or b["h"] < 7.0:
                continue
            n = len(pts)
            best_edge = None
            best_score = 1e9
            for j in range(n):
                p0 = pts[j]
                p1 = pts[(j + 1) % n]
                elen = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
                if elen < 2.2:
                    continue
                mx, mz = (p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5
                # Outward normal for positive signed area CCW polygon in (x, z):
                # Edge (dx, dz), outward points to (dz, -dx) — verify against centroid!
                dx, dz = p1[0] - p0[0], p1[1] - p0[1]
                nx, nz = dz / elen, -dx / elen
                # Confirm outward points away from polygon interior
                test_pt = (mx + nx * 0.25, mz + nz * 0.25)
                if point_in_poly(test_pt, pts):
                    nx, nz = -nx, -nz
                # Distance from wall midpoint to nearest street
                d_rd = min((point_polyline_dist((mx, mz), rl) for rl in road_pts), default=99.0)
                if d_rd < 5.5 and d_rd < best_score:
                    best_score = d_rd
                    best_edge = (mx, mz, nx, nz, elen)
            if best_edge is not None:
                mx, mz, nx, nz, elen = best_edge
                bx = r1(mx + nx * 0.18)
                bz = r1(mz + nz * 0.18)
                # PlaneGeometry faces +Z; rotating by rotY around Y turns (0,0,1) -> (sin(rotY), 0, cos(rotY))
                rot_y = r2(math.atan2(nx, nz))
                w = r1(min(4.2, max(2.0, elen * 0.62)))
                h = r1(min(3.6, max(1.8, b["h"] * 0.26)))
                color_idx = det_u32(SEED, "bb", bi) % 6
                cands.append((dist_ich + best_score * 0.8, [bx, bz, rot_y, w, h, color_idx]))

        cands.sort(key=lambda item: item[0])
        chosen_pts: list[Point] = []
        for _, bb in cands:
            if len(billboards) >= 14:
                break
            if all(math.hypot(bb[0] - ox, bb[1] - oz) >= 3.0 for ox, oz in chosen_pts):
                billboards.append(bb)
                chosen_pts.append((bb[0], bb[1]))

    elif island_id == "yamagata":
        # 4-5 warm/red lantern lines strung across the main Kasumicho dining street near yamagata-yamagyu
        yg = anchors["yamagata-yamagyu"]
        yx, yz = yg["x"], yg["z"]
        near_segs: list[tuple[float, Point, Point]] = []
        # Prefer dining side-streets (k == 's') right near yamagata-yamagyu for authentic overhead lanterns
        for r in roads:
            pts = [(p[0], p[1]) for p in r["p"]]
            rk_bias = 0.0 if r["k"] == "s" else 5.0
            for i in range(len(pts) - 1):
                a, b = pts[i], pts[i + 1]
                L = math.hypot(b[0] - a[0], b[1] - a[1])
                if L < 1.4:
                    continue
                mx, mz = (a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5
                d = math.hypot(mx - yx, mz - yz)
                if d <= 15.0:
                    near_segs.append((d + rk_bias, a, b))
        near_segs.sort(key=lambda item: item[0])
        used_centers: list[Point] = []
        for _, a, b in near_segs:
            if len(lantern_lines) >= 5:
                break
            dx, dz = b[0] - a[0], b[1] - a[1]
            L = math.hypot(dx, dz) or 1.0
            nx, nz = -dz / L, dx / L
            for frac in (0.25, 0.55, 0.85):
                if len(lantern_lines) >= 5:
                    break
                cx = a[0] + dx * frac
                cz = a[1] + dz * frac
                if math.hypot(cx - yx, cz - yz) > 13.0:
                    continue
                if any(math.hypot(cx - ux, cz - uz) < 3.4 for ux, uz in used_centers):
                    continue
                span = 2.6
                p0 = [r1(max(2.0, min(98.0, cx - nx * span))), r1(max(2.0, min(98.0, cz - nz * span)))]
                p1 = [r1(max(2.0, min(98.0, cx + nx * span))), r1(max(2.0, min(98.0, cz + nz * span)))]
                lantern_lines.append([p0, p1])
                used_centers.append((cx, cz))
        if len(lantern_lines) < 4:
            for offset in (-5.0, -1.8, 1.8, 5.0):
                if len(lantern_lines) >= 4:
                    break
                lantern_lines.append([
                    [r1(yx - 2.6), r1(yz + offset)],
                    [r1(yx + 2.6), r1(yz + offset)],
                ])

    elif island_id == "ginzan":
        # 7 warm lantern lines strung across the iconic Ginzan River ryokan gorge,
        # ordered closest to ginzan-onsen-st first so hover on 溫泉街 illuminates them!
        ons = anchors["ginzan-onsen-st"]
        ox, oz = ons["x"], ons["z"]
        if len(river_center) >= 2:
            samples: list[tuple[Point, Point]] = []
            for i in range(len(river_center) - 1):
                a, b = river_center[i], river_center[i + 1]
                dx, dz = b[0] - a[0], b[1] - a[1]
                L = math.hypot(dx, dz)
                if L < 1.0:
                    continue
                steps = max(1, int(L // 4.0))
                for s in range(steps):
                    t = (s + 0.5) / steps
                    px = a[0] + dx * t
                    pz = a[1] + dz * t
                    if 22.0 <= pz <= 76.0:
                        nx, nz = -dz / L, dx / L
                        samples.append(((px, pz), (nx, nz)))
            samples.sort(key=lambda item: math.hypot(item[0][0] - ox, item[0][1] - oz))
            chosen: list[Point] = []
            for (px, pz), (nx, nz) in samples:
                if len(lantern_lines) >= 7:
                    break
                if any(math.hypot(px - ux, pz - uz) < 7.2 for ux, uz in chosen):
                    continue
                span = 3.6
                p0 = [r1(max(2.0, min(98.0, px - nx * span))), r1(max(2.0, min(98.0, pz - nz * span)))]
                p1 = [r1(max(2.0, min(98.0, px + nx * span))), r1(max(2.0, min(98.0, pz + nz * span)))]
                lantern_lines.append([p0, p1])
                chosen.append((px, pz))

    return {
        "billboards": billboards,
        "lanternLines": lantern_lines,
    }


def compute_dive_dir(
    ax: float,
    az: float,
    tallest_roof: float,
    prefer_dir: list[float],
    buildings: list[dict[str, Any]],
    water_polys: list[list[Point]],
    roads: list[dict[str, Any]],
) -> list[float]:
    """Choose a unit 2D vector [dx, dz] pointing from anchor BACK to an unobstructed drone spot 26u away."""
    pref_len = math.hypot(prefer_dir[0], prefer_dir[1]) or 1.0
    px, pz = prefer_dir[0] / pref_len, prefer_dir[1] / pref_len

    b_info = [
        (poly_centroid([(p[0], p[1]) for p in b["p"]]), b["h"], [(p[0], p[1]) for p in b["p"]])
        for b in buildings
    ]
    road_lines = [[(p[0], p[1]) for p in r["p"]] for r in roads]

    best_score = -1e9
    best_dir = (px, pz)
    cam_dist = 26.0

    for deg in range(0, 360, 10):
        rad = math.radians(deg)
        dx, dz = math.cos(rad), math.sin(rad)
        cx, cz = ax + dx * cam_dist, az + dz * cam_dist

        score = 0.0
        # Alignment with geographic/artistic preferred sightline
        score += (dx * px + dz * pz) * 24.0

        # Keep camera spot comfortably near/over the island block (gentle penalty if far outside)
        margin_x = max(0.0, 2.0 - cx, cx - 98.0)
        margin_z = max(0.0, 2.0 - cz, cz - 98.0)
        score -= (margin_x + margin_z) * 1.4

        # Strongly penalize looking off an empty outer edge (-dir should look INWARD across the island!)
        lx, lz = ax - dx * 32.0, az - dz * 32.0
        look_margin_x = max(0.0, 12.0 - lx, lx - 88.0)
        look_margin_z = max(0.0, 12.0 - lz, lz - 88.0)
        score -= (look_margin_x + look_margin_z) * 2.2

        # Check sightline from cam -> anchor for blocking tall towers
        cam_h = max(14.0, tallest_roof + 10.0)
        for (bx, bz), bh, bp in b_info:
            # Penalty if camera lands directly above a tall building
            if point_in_poly((cx, cz), bp):
                score -= max(10.0, bh * 1.2)
            # Project building centroid onto segment anchor -> cam
            vx, vz = bx - ax, bz - az
            proj = vx * dx + vz * dz
            if 3.0 < proj < cam_dist + 2.0:
                perp = abs(vx * (-dz) + vz * dx)
                if perp < 5.0 and bh > cam_h * 0.72:
                    score -= (bh - cam_h * 0.6) * 2.4
            # Reward having skyline/buildings BEHIND the anchor (-dir)
            if -42.0 < proj < -2.0:
                perp = abs(vx * (-dz) + vz * dx)
                if perp < 20.0:
                    score += min(2.2, bh * 0.08)

        # Bonus if camera hovers over water (Matsushima Bay / Ginzan River) or a wide road
        if any(point_in_poly((cx, cz), wp) for wp in water_polys):
            score += 14.0
        if any(point_polyline_dist((cx, cz), rl) < 3.0 for rl in road_lines):
            score += 6.0

        if score > best_score:
            best_score = score
            best_dir = (dx, dz)

    L = math.hypot(best_dir[0], best_dir[1]) or 1.0
    return [r3(best_dir[0] / L), r3(best_dir[1] / L)]


# ---------------------------------------------------------------------------
# Main per-island baker
# ---------------------------------------------------------------------------
def bake_island(
    island_id: str,
    spec: dict[str, Any],
    osm: dict[str, Any],
) -> dict[str, Any]:
    elements = osm.get("elements", [])
    clat, clon, bbox_m = spec["lat"], spec["lon"], spec["bboxM"]
    scale_m = bbox_m / 100.0
    v_scale = spec["verticalScale"]
    is_tall = spec["isTallIsland"]

    nodes: dict[int, tuple[float, float]] = {}
    ways_by_id: dict[int, list[int]] = {}
    hotel_pts: list[Point] = []

    for e in elements:
        if e["type"] == "node":
            nodes[e["id"]] = (e["lat"], e["lon"])
            t = e.get("tags", {})
            if t.get("tourism") == "hotel":
                hotel_pts.append(project_latlon(e["lat"], e["lon"], clat, clon, bbox_m))
        elif e["type"] == "way":
            ways_by_id[e["id"]] = e.get("nodes", [])

    # 1. Build water & green first (so buildings & trees know where water is)
    water_list: list[dict[str, Any]] = []
    green_list: list[dict[str, Any]] = []
    river_center: list[Point] = []

    if island_id == "matsushima":
        w_sea, g_islets, _ = build_matsushima_sea_and_islets(elements, nodes, spec)
        water_list.extend(w_sea)
        green_list.extend(g_islets)
    elif island_id == "ginzan":
        w_riv, g_hills, river_center = build_ginzan_river_and_hills(elements, nodes, spec, [])
        water_list.extend(w_riv)
        green_list.extend(g_hills)
    else:
        # Generic OSM water polygons (ponds/lakes)
        for e in elements:
            if e["type"] == "way":
                t = e.get("tags", {})
                if t.get("natural") == "water":
                    pts = [project_latlon(*nodes[n], clat, clon, bbox_m) for n in e.get("nodes", []) if n in nodes]
                    cp = clean_polygon(pts, 0.4, 99.6, 0.22, 1.5)
                    if cp is not None:
                        k = "pond" if t.get("water") in ("pond", "basin", "reservoir") else "river"
                        water_list.append({"p": cp, "k": k})

    # Generic OSM parks/forests/green polygons (plus relation multipolygons)
    for e in elements:
        t = e.get("tags", {})
        is_green = (
            t.get("natural") in ("wood", "scrub")
            or t.get("landuse") in ("forest", "grass", "meadow", "park", "recreation_ground", "village_green")
            or t.get("leisure") in ("park", "garden", "nature_reserve")
        )
        if not is_green:
            continue
        k = "forest" if (t.get("natural") == "wood" or t.get("landuse") == "forest") else "park"
        rings: list[list[int]] = []
        if e["type"] == "way":
            rings = [e.get("nodes", [])]
        elif e["type"] == "relation":
            rings = stitch_relation_outers(e, ways_by_id)
        for ring in rings:
            pts = [project_latlon(*nodes[n], clat, clon, bbox_m) for n in ring if n in nodes]
            cp = clean_polygon(pts, 0.4, 99.6, 0.28, 3.0)
            if cp is not None:
                # Skip giant full-square forest overlays on urban islands, keep crisp local parks
                area = abs(signed_area([(p[0], p[1]) for p in cp]))
                if island_id in ("yamagata", "sendai") and area > 2500:
                    continue
                green_list.append({"p": cp, "k": k})

    if island_id == "fox":
        # Ensure Fox Village reads as a lush mountain woodland sanctuary ground!
        if not any(abs(signed_area([(p[0], p[1]) for p in g["p"]])) > 1200 for g in green_list):
            # Mountain forest surrounding the village clearing
            forest_bg = clean_polygon([(0.5, 0.5), (99.5, 0.5), (99.5, 99.5), (0.5, 99.5)], 0.5, 99.5, 0.1, 100.0)
            if forest_bg is not None:
                green_list.insert(0, {"p": forest_bg, "k": "forest"})

    water_raw_polys = [[(p[0], p[1]) for p in w["p"]] for w in water_list]

    # 2. Extract buildings (ways + relations + tall distinct building:parts for stepped towers)
    raw_bldgs: list[dict[str, Any]] = []
    bpart_candidates: list[dict[str, Any]] = []

    def process_bldg_ring(eid: int, ring: list[int], tags: dict[str, Any], is_part: bool) -> None:
        pts = [project_latlon(*nodes[n], clat, clon, bbox_m) for n in ring if n in nodes]
        cp = clean_polygon(pts, 1.2, 98.8, 0.12, 0.5)
        if cp is None:
            return
        pt_tuples = [(p[0], p[1]) for p in cp]
        area_u2 = abs(signed_area(pt_tuples))
        cx, cz = poly_centroid(pt_tuples)
        # Skip buildings sunk inside sea/river water polygons
        if any(point_in_poly((cx, cz), wp) for wp in water_raw_polys):
            return
        area_m2 = area_u2 * (scale_m * scale_m)
        dist_center_norm = min(1.0, math.hypot(cx - 50.0, cz - 50.0) / 70.7)
        has_hotel = any(
            point_in_poly(hp, pt_tuples) or math.hypot(hp[0] - cx, hp[1] - cz) < 2.2
            for hp in hotel_pts
        )
        h_m = infer_height_m(island_id, eid, tags, area_m2, dist_center_norm, has_hotel)
        entry = {
            "eid": eid,
            "p": cp,
            "pts": pt_tuples,
            "area_u2": area_u2,
            "cx": cx,
            "cz": cz,
            "h_m": h_m,
            "tags": tags,
            "is_part": is_part,
        }
        if is_part:
            bpart_candidates.append(entry)
        else:
            raw_bldgs.append(entry)

    for e in elements:
        t = e.get("tags", {})
        if e["type"] == "way":
            if "building" in t and t.get("building") != "no":
                process_bldg_ring(e["id"], e.get("nodes", []), t, is_part=False)
            elif "building:part" in t and is_tall:
                # Only consider explicitly tall skyscraper parts (e.g., Sendai Trust Tower 37F core)
                if parse_float_tag(t.get("height")) is not None or (
                    (parse_float_tag(t.get("building:levels")) or 0) >= 18
                ):
                    process_bldg_ring(e["id"], e.get("nodes", []), t, is_part=True)
        elif e["type"] == "relation" and "building" in t and t.get("building") != "no":
            for idx, ring in enumerate(stitch_relation_outers(e, ways_by_id)):
                process_bldg_ring(e["id"] * 10 + idx, ring, t, is_part=False)

    # Integrate distinct tall skyscraper building:parts without overlapping/z-fighting
    if bpart_candidates:
        bpart_candidates.sort(key=lambda b: (b["h_m"], b["area_u2"]), reverse=True)
        kept_parts: list[dict[str, Any]] = []
        for bp in bpart_candidates:
            # Skip if nearly identical centroid to an already-kept tall part
            if any(math.hypot(bp["cx"] - kp["cx"], bp["cz"] - kp["cz"]) < 4.0 for kp in kept_parts):
                continue
            # Check enclosing base building
            enclosing = [
                rb for rb in raw_bldgs
                if point_in_poly((bp["cx"], bp["cz"]), rb["pts"])
            ]
            if enclosing:
                base = max(enclosing, key=lambda rb: rb["area_u2"])
                # Add as a distinct stepped tower core only if significantly taller & clearly inset
                if bp["h_m"] >= base["h_m"] + 25.0 and bp["area_u2"] <= base["area_u2"] * 0.65:
                    kept_parts.append(bp)
            elif bp["h_m"] >= 60.0:
                kept_parts.append(bp)
        raw_bldgs.extend(kept_parts)

    # Deduplicate overlapping identical buildings (keep taller one)
    raw_bldgs.sort(key=lambda b: (b["h_m"], b["area_u2"]), reverse=True)
    dedup_bldgs: list[dict[str, Any]] = []
    for rb in raw_bldgs:
        dup = False
        for kb in dedup_bldgs:
            if (
                math.hypot(rb["cx"] - kb["cx"], rb["cz"] - kb["cz"]) < 0.7
                and abs(rb["area_u2"] - kb["area_u2"]) / max(rb["area_u2"], kb["area_u2"], 0.1) < 0.18
            ):
                dup = True
                break
        if not dup:
            dedup_bldgs.append(rb)
    raw_bldgs = dedup_bldgs

    # Convert heights to scene units
    for rb in raw_bldgs:
        h_u = (rb["h_m"] / scale_m) * v_scale
        if is_tall:
            h_u = max(3.4, min(56.0, h_u))
        elif island_id == "ginzan":
            h_u = max(8.0, min(17.8, h_u))
        elif island_id == "fox":
            h_u = max(6.0, min(12.0, h_u))
        else:
            # Matsushima coastal town
            h_u = max(5.4, min(18.5, h_u))
        rb["h"] = r1(h_u)

    # Place anchor positions in [0, 100]
    place_coords: list[tuple[str, float, float, list[float]]] = []
    for pl in spec["places"]:
        px, pz = project_latlon(pl["lat"], pl["lon"], clat, clon, bbox_m)
        place_coords.append((pl["id"], r1(px), r1(pz), pl["preferDir"]))

    # District assignment: nearest place within 16u, fallback up to 24u ONLY if a place has <3 inside 16u
    assigned_d: list[int] = [-1] * len(raw_bldgs)
    counts_16 = [0] * len(place_coords)
    nearest_info: list[tuple[int, float]] = []
    for i, rb in enumerate(raw_bldgs):
        best_idx = -1
        best_dist = 1e9
        for pi, (_, px, pz, _) in enumerate(place_coords):
            d = math.hypot(rb["cx"] - px, rb["cz"] - pz)
            if d < best_dist:
                best_dist = d
                best_idx = pi
        nearest_info.append((best_idx, best_dist))
        if best_dist <= 16.0:
            assigned_d[i] = best_idx
            counts_16[best_idx] += 1

    # Fallback up to 24u only for places with <3 buildings within 16u
    for pi in range(len(place_coords)):
        if counts_16[pi] < 3:
            for i, (best_idx, best_dist) in enumerate(nearest_info):
                if assigned_d[i] == -1 and best_idx == pi and best_dist <= 24.0:
                    assigned_d[i] = pi

    # Spire assignment: tallest 3 buildings on isTallIsland: true ONLY
    spire_indices: set[int] = set()
    if is_tall:
        ranked = sorted(range(len(raw_bldgs)), key=lambda i: (raw_bldgs[i]["h"], raw_bldgs[i]["area_u2"]), reverse=True)
        for idx in ranked:
            if len(spire_indices) >= 3:
                break
            # Spread spires across distinct towers (>6u apart)
            if all(
                math.hypot(raw_bldgs[idx]["cx"] - raw_bldgs[si]["cx"], raw_bldgs[idx]["cz"] - raw_bldgs[si]["cz"]) >= 6.0
                for si in spire_indices
            ):
                spire_indices.add(idx)

    def compute_rendered_peak(h: float, st: int, wt: int, sp: int) -> float:
        """Match scene.js exact vertical peak height (walls + roof slab + setback + tank + crown/spire)."""
        tot = h + 0.25
        if st == 1:
            tot += max(2.6, h * 0.20) + 0.22
        if wt == 1:
            tot += 1.48
        if sp == 1:
            tot += max(1.8, min(3.8, h * 0.075)) + max(4.5, min(10.5, h * 0.16))
        return tot

    # Finalize building dicts
    buildings_out: list[dict[str, Any]] = []
    max_effective_h = 0.0
    for i, rb in enumerate(raw_bldgs):
        h = rb["h"]
        c = assign_palette(island_id, rb["eid"], h, rb["tags"])
        sp = 1 if i in spire_indices else 0
        st = 1 if (is_tall and h >= 28.0 and det_float(SEED, island_id, rb["eid"], "st") < 0.30) else 0
        # Prevent tallest spire tower from overshooting 72u when stacking both setback + crown + spire
        if sp == 1 and st == 1 and compute_rendered_peak(h, 1, 0, 1) > 70.5:
            st = 0
        # Water tanks on 15% of low urban buildings (skip traditional wooden ryokans/fox huts)
        wt_allowed = island_id in ("yamagata", "sendai", "matsushima") and rb["area_u2"] >= 1.5
        wt = 1 if (wt_allowed and h <= 18.0 and det_float(SEED, island_id, rb["eid"], "wt") < 0.15) else 0

        eff_h = compute_rendered_peak(h, st, wt, sp)
        if eff_h > max_effective_h:
            max_effective_h = eff_h

        buildings_out.append(
            {
                "p": rb["p"],
                "h": h,
                "c": c,
                "st": st,
                "wt": wt,
                "sp": sp,
                "d": assigned_d[i],
            }
        )

    # Ensure tall islands hit the 58..70 maxHeight target cleanly (tallest spire pierces SLEEPLESS title!)
    if is_tall and max_effective_h < 58.0 and buildings_out:
        top_idx = max(range(len(buildings_out)), key=lambda i: buildings_out[i]["h"])
        buildings_out[top_idx]["h"] = r1(max(buildings_out[top_idx]["h"], 50.0))
        btop = buildings_out[top_idx]
        max_effective_h = max(max_effective_h, compute_rendered_peak(btop["h"], btop["st"], btop["wt"], btop["sp"]))

    # 3. Roads & Bridges
    roads_out = build_roads(island_id, elements, nodes, spec)
    bridges_out = build_bridges(island_id, elements, nodes, spec, water_list)

    # 4. Anchors (exact place order, tallestRoof, unobstructed diveDir)
    anchors_out: dict[str, dict[str, Any]] = {}
    for pi, (pid, px, pz, pref_dir) in enumerate(place_coords):
        dist_bldgs = [b for b in buildings_out if b["d"] == pi]
        if dist_bldgs:
            tallest_roof = max(b["h"] for b in dist_bldgs)
        else:
            # Fallback to nearest building roof height
            near = sorted(
                buildings_out,
                key=lambda b: math.hypot(
                    sum(p[0] for p in b["p"]) / len(b["p"]) - px,
                    sum(p[1] for p in b["p"]) / len(b["p"]) - pz,
                ),
            )
            tallest_roof = near[0]["h"] if near else 10.0

        dive_dir = compute_dive_dir(
            px, pz, tallest_roof, pref_dir, buildings_out, water_raw_polys, roads_out
        )
        anchors_out[pid] = {
            "x": px,
            "z": pz,
            "diveDir": dive_dir,
            "tallestRoof": r1(tallest_roof),
        }

    # 5. Trees & Special features
    bldg_raw_polys = [[(p[0], p[1]) for p in b["p"]] for b in buildings_out]
    road_raw_lines = [[(p[0], p[1]) for p in r["p"]] for r in roads_out] + [
        [(p[0], p[1]) for p in br["p"]] for br in bridges_out
    ]
    trees_out = build_trees(island_id, spec, bldg_raw_polys, water_raw_polys, road_raw_lines, green_list)
    special_out = build_special_features(island_id, buildings_out, roads_out, anchors_out, river_center)

    return {
        "id": island_id,
        "bboxM": bbox_m,
        "scaleM": r2(scale_m),
        "verticalScale": r2(v_scale),
        "isTallIsland": is_tall,
        "maxHeight": r1(max_effective_h),
        "waterLevel": spec["waterLevel"],
        "anchors": anchors_out,
        "buildings": buildings_out,
        "roads": roads_out,
        "water": water_list,
        "green": green_list,
        "bridges": bridges_out,
        "trees": trees_out,
        "special": special_out,
    }


# ---------------------------------------------------------------------------
# Strict --check validator
# ---------------------------------------------------------------------------
def check_finite(obj: Any, path: str, errors: list[str]) -> None:
    if isinstance(obj, float):
        if not math.isfinite(obj):
            errors.append(f"{path}: non-finite float {obj}")
    elif isinstance(obj, list):
        for i, item in enumerate(obj):
            check_finite(item, f"{path}[{i}]", errors)
    elif isinstance(obj, dict):
        for k, v in obj.items():
            check_finite(v, f"{path}.{k}", errors)


def validate_polygon(
    poly: Any,
    label: str,
    bmin: float,
    bmax: float,
    min_area: float,
    errors: list[str],
) -> None:
    if not isinstance(poly, list) or len(poly) < 3:
        errors.append(f"{label}: polygon has < 3 vertices")
        return
    pts: list[Point] = []
    for idx, p in enumerate(poly):
        if not isinstance(p, list) or len(p) != 2:
            errors.append(f"{label}[{idx}]: invalid point")
            return
        x, z = float(p[0]), float(p[1])
        if x < bmin - 1e-6 or x > bmax + 1e-6 or z < bmin - 1e-6 or z > bmax + 1e-6:
            errors.append(f"{label}[{idx}]: out of bounds [{bmin},{bmax}]: ({x},{z})")
            return
        pts.append((x, z))
    if pts[0] == pts[-1]:
        errors.append(f"{label}: closing duplicate vertex")
    for i in range(len(pts) - 1):
        if pts[i] == pts[i + 1]:
            errors.append(f"{label}: consecutive duplicate vertex at {i}")
            break
    a = signed_area(pts)
    if a <= 0:
        errors.append(f"{label}: non-positive signed area {a:.3f} (must be CCW > 0)")
    elif a < min_area - 1e-6:
        errors.append(f"{label}: degenerate area {a:.3f} < {min_area}")
    if has_self_intersection(pts):
        errors.append(f"{label}: self-intersecting polygon")


def run_check(data_dir: Path) -> int:
    errors: list[str] = []
    total_bytes = 0
    print(f"Validating baked island JSONs in {data_dir} ...")
    print(
        f"{'Island':<11} {'Bldgs':>6} {'Roads':>6} {'Water':>6} {'Green':>6} "
        f"{'Brdg':>5} {'Trees':>6} {'MaxH':>6} {'KB':>7}"
    )
    print("-" * 68)

    for island_id in ISLAND_ORDER:
        spec = ISLAND_SPECS[island_id]
        path = data_dir / f"{island_id}.json"
        if not path.is_file():
            errors.append(f"Missing {path}")
            continue
        raw = path.read_text(encoding="utf-8")
        sz = len(raw.encode("utf-8"))
        total_bytes += sz

        for forbidden in ("OpenStreetMap", "MCC", "甘溜溜", "find one more hotel"):
            if forbidden in raw:
                errors.append(f"{island_id}: forbidden token {forbidden!r}")

        data = json.loads(raw)
        check_finite(data, island_id, errors)

        required = [
            "id", "bboxM", "scaleM", "verticalScale", "isTallIsland", "maxHeight",
            "waterLevel", "anchors", "buildings", "roads", "water", "green",
            "bridges", "trees", "special",
        ]
        for key in required:
            if key not in data:
                errors.append(f"{island_id}: missing key {key!r}")

        if data.get("id") != island_id:
            errors.append(f"{island_id}: mismatched id {data.get('id')!r}")
        if data.get("verticalScale", 99) > 3.0:
            errors.append(f"{island_id}: verticalScale {data.get('verticalScale')} > 3.0")
        if data.get("isTallIsland") != spec["isTallIsland"]:
            errors.append(f"{island_id}: isTallIsland mismatch")

        # Anchors exact IDs & order
        expected_pids = [p["id"] for p in spec["places"]]
        actual_pids = list(data.get("anchors", {}).keys())
        if actual_pids != expected_pids:
            errors.append(f"{island_id}: anchors order {actual_pids} != {expected_pids}")
        for pid, anc in data.get("anchors", {}).items():
            for ak in ("x", "z", "diveDir", "tallestRoof"):
                if ak not in anc:
                    errors.append(f"{island_id}.anchors.{pid}: missing {ak}")
            dd = anc.get("diveDir", [0, 0])
            dlen = math.hypot(dd[0], dd[1])
            if not (0.98 <= dlen <= 1.02):
                errors.append(f"{island_id}.anchors.{pid}: diveDir not unit length ({dlen:.3f})")
            if not (0 <= anc["x"] <= 100 and 0 <= anc["z"] <= 100):
                errors.append(f"{island_id}.anchors.{pid}: anchor outside [0,100]")

        # Buildings
        bldgs = data.get("buildings", [])
        min_bldgs = 5 if island_id == "fox" else 25
        if len(bldgs) < min_bldgs:
            errors.append(f"{island_id}: too few buildings ({len(bldgs)} < {min_bldgs})")
        spires = sum(1 for b in bldgs if b.get("sp") == 1)
        if spec["isTallIsland"]:
            if not (54.0 <= data.get("maxHeight", 0) <= 72.0):
                errors.append(f"{island_id}: tall maxHeight {data.get('maxHeight')} not in [54, 72]")
            if spires != 3:
                errors.append(f"{island_id}: tall island expected 3 spires, got {spires}")
        else:
            if not (6.0 <= data.get("maxHeight", 0) <= 24.5):
                errors.append(f"{island_id}: low maxHeight {data.get('maxHeight')} not in [6, 24.5]")
            if spires != 0:
                errors.append(f"{island_id}: low island must have 0 spires, got {spires}")

        for bi, b in enumerate(bldgs):
            validate_polygon(b.get("p"), f"{island_id}.buildings[{bi}]", 1.2, 98.8, 0.5, errors)
            if b.get("h", 0) <= 0:
                errors.append(f"{island_id}.buildings[{bi}]: non-positive height")
            if b.get("c") not in (0, 1, 2, 3, 4, 5):
                errors.append(f"{island_id}.buildings[{bi}]: invalid palette {b.get('c')}")
            if island_id == "ginzan" and b.get("c") not in (0, 1, 2):
                errors.append(f"ginzan.buildings[{bi}]: palette must be warm 0..2")
            if b.get("d") not in range(-1, len(expected_pids)):
                errors.append(f"{island_id}.buildings[{bi}]: invalid district {b.get('d')}")

        # Roads
        roads = data.get("roads", [])
        if len(roads) < 3:
            errors.append(f"{island_id}: too few roads ({len(roads)})")
        if island_id == "sendai" and len(roads) > 220:
            errors.append(f"sendai: roads {len(roads)} exceeds cap 220")
        for ri, rd in enumerate(roads):
            if len(rd.get("p", [])) < 2 or rd.get("w", 0) <= 0 or rd.get("k") not in ("a", "s", "p"):
                errors.append(f"{island_id}.roads[{ri}]: invalid road")

        # Water & Green
        waters = data.get("water", [])
        for wi, w in enumerate(waters):
            validate_polygon(w.get("p"), f"{island_id}.water[{wi}]", 0.0, 100.0, 0.5, errors)
        greens = data.get("green", [])
        for gi, g in enumerate(greens):
            validate_polygon(g.get("p"), f"{island_id}.green[{gi}]", 0.0, 100.0, 0.5, errors)

        # Bridges
        bridges = data.get("bridges", [])
        for bri, br in enumerate(bridges):
            if len(br.get("p", [])) < 2 or br.get("w", 0) <= 0:
                errors.append(f"{island_id}.bridges[{bri}]: invalid bridge")

        # Island-specific assertions
        trees = data.get("trees", [])
        sp_feat = data.get("special", {})
        if island_id == "yamagata" and not (3 <= len(sp_feat.get("lanternLines", [])) <= 6):
            errors.append(f"yamagata: expected 3-5 lanternLines, got {len(sp_feat.get('lanternLines', []))}")
        if island_id == "ginzan":
            if not any(w.get("k") == "river" for w in waters):
                errors.append("ginzan: missing river water polygon")
            if not any(br.get("style") == "wood" for br in bridges):
                errors.append("ginzan: missing wooden footbridges")
            if len(sp_feat.get("lanternLines", [])) < 3:
                errors.append("ginzan: missing river gorge lanternLines")
            if len(trees) < 100:
                errors.append(f"ginzan: too few hillside trees ({len(trees)})")
        if island_id == "sendai":
            bb_cnt = len(sp_feat.get("billboards", []))
            if not (10 <= bb_cnt <= 16):
                errors.append(f"sendai: expected 10-16 billboards, got {bb_cnt}")
        if island_id == "matsushima":
            sea = [w for w in waters if w.get("k") == "sea"]
            if not sea:
                errors.append("matsushima: missing sea water polygon")
            else:
                pts = sea[0]["p"]
                if not (any(p[0] >= 99.5 for p in pts) and any(p[1] >= 99.5 for p in pts)):
                    errors.append("matsushima: sea polygon does not extend to south/east cake edges")
            if not any(br.get("style") == "red-bridge" for br in bridges):
                errors.append("matsushima: missing red-bridge bridges")
        if island_id == "fox":
            if not (200 <= len(trees) <= 280):
                errors.append(f"fox: expected 200-280 trees, got {len(trees)}")

        print(
            f"{island_id:<11} {len(bldgs):>6} {len(roads):>6} {len(waters):>6} {len(greens):>6} "
            f"{len(bridges):>5} {len(trees):>6} {data.get('maxHeight', 0):>6.1f} {sz / 1024:>7.1f}"
        )

    total_kb = total_bytes / 1024.0
    print("-" * 68)
    print(f"Combined JSON size: {total_kb:.1f} KB ({total_bytes:,} bytes)")
    if total_kb > 650.0:
        errors.append(f"Combined size {total_kb:.1f} KB exceeds 650 KB budget")

    if errors:
        print(f"\nVALIDATION FAILED ({len(errors)} error(s)):", file=sys.stderr)
        for err in errors[:30]:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print("ALL CHECKS PASSED.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Bake 5 real OSM Japan trip islands for Sleepless.")
    parser.add_argument("--check", action="store_true", help="Validate baked JSON files without fetching.")
    parser.add_argument("--cache-dir", type=Path, default=None, help="Optional local cache dir for raw Overpass JSON.")
    parser.add_argument("--refresh", action="store_true", help="Ignore cache and re-fetch live from Overpass.")
    parser.add_argument("--only", choices=ISLAND_ORDER, default=None, help="Bake a single island only.")
    args = parser.parse_args()

    sleepless_dir = Path(__file__).resolve().parents[1]
    data_dir = sleepless_dir / "data"
    data_dir.mkdir(parents=True, exist_ok=True)

    if args.check:
        return run_check(data_dir)

    targets = [args.only] if args.only else ISLAND_ORDER
    for idx, island_id in enumerate(targets):
        spec = ISLAND_SPECS[island_id]
        print(f"[{idx + 1}/{len(targets)}] Baking {island_id} ({spec['lat']}, {spec['lon']}, {spec['bboxM']}m)...")
        osm = fetch_osm_data(island_id, spec, cache_dir=args.cache_dir, force_refresh=args.refresh)
        baked = bake_island(island_id, spec, osm)
        out_path = data_dir / f"{island_id}.json"
        out_text = json.dumps(baked, ensure_ascii=False, separators=(",", ":"))
        out_path.write_text(out_text, encoding="utf-8")
        print(
            f"  -> wrote {out_path.name}: {len(out_text.encode('utf-8')) / 1024:.1f} KB "
            f"(bldgs={len(baked['buildings'])}, roads={len(baked['roads'])}, "
            f"water={len(baked['water'])}, bridges={len(baked['bridges'])}, "
            f"trees={len(baked['trees'])}, maxH={baked['maxHeight']})"
        )
        if idx + 1 < len(targets) and args.cache_dir is None:
            time.sleep(1.5)

    return run_check(data_dir)


if __name__ == "__main__":
    raise SystemExit(main())
