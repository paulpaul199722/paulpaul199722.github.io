#!/usr/bin/env python3
"""Audit official walking paths against nearby OSM building footprints.

This is an independent, lightweight audit. It never edits the route geometry.
The official CSDI/HKMapService path remains the source of truth. OpenStreetMap
building polygons are queried once around sampled route points to flag any point
that falls inside a mapped building footprint.
"""
from __future__ import annotations

import json
import math
import sys
import urllib.parse
import urllib.request
import time
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
ROUTE = ROOT / "assets" / "hk-route.json"
OUT = ROOT / "assets" / "hk-route-building-audit.json"
OVERPASS_ENDPOINTS = [
    "https://overpass.private.coffee/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass-api.de/api/interpreter",
]
SAMPLE_STRIDE = 6
RADIUS_M = 30
QUERY_BATCH_SIZE = 8
INDOOR_HINTS = ("站大堂", "地庫", "地下一層", "地下", "一樓", "二樓", "天橋", "平台", "出口", "電梯", "自動扶梯", "樓梯", "隧道")
OSM_MAP_ENDPOINT = "https://api.openstreetmap.org/api/0.6/map"


def point_in_ring(lat: float, lng: float, ring: list[list[float]]) -> bool:
    inside = False
    j = len(ring) - 1
    for i in range(len(ring)):
        yi, xi = ring[i][1], ring[i][0]
        yj, xj = ring[j][1], ring[j][0]
        intersects = ((yi > lat) != (yj > lat)) and (lng < (xj - xi) * (lat - yi) / ((yj - yi) or 1e-12) + xi)
        if intersects:
            inside = not inside
        j = i
    return inside


def osm_query(points: list[tuple[float, float]], endpoint: str) -> dict[str, Any]:
    clauses = "\n".join(f'way["building"](around:{RADIUS_M},{lat:.7f},{lng:.7f});' for lat, lng in points)
    query = f'[out:json][timeout:120];(\n{clauses}\n);out tags geom;'
    data = urllib.parse.urlencode({"data": query}).encode()
    request = urllib.request.Request(endpoint, data=data, headers={"User-Agent": "2026xmas-route-audit/1.0"})
    with urllib.request.urlopen(request, timeout=90) as response:
        if response.status != 200:
            raise RuntimeError(f"Overpass HTTP {response.status}")
        return json.load(response)


def osm_map_query(points: list[tuple[float, float]]) -> dict[str, Any]:
    """Download small OSM XML tiles as a no-key fallback when Overpass is busy."""
    # 0.01 degrees is well within the OSM map API bbox limit. Add a small
    # geographic margin so a route point near a tile edge keeps nearby buildings.
    cells = {(math.floor(lat / 0.01), math.floor(lng / 0.01)) for lat, lng in points}
    margin = 0.0005
    nodes: dict[int, tuple[float, float]] = {}
    ways: dict[int, dict[str, Any]] = {}
    for cell_lat, cell_lng in sorted(cells):
        south = cell_lat * 0.01 - margin
        west = cell_lng * 0.01 - margin
        north = (cell_lat + 1) * 0.01 + margin
        east = (cell_lng + 1) * 0.01 + margin
        query = urllib.parse.urlencode({"bbox": f"{west:.6f},{south:.6f},{east:.6f},{north:.6f}"})
        request = urllib.request.Request(f"{OSM_MAP_ENDPOINT}?{query}", headers={"User-Agent": "2026xmas-route-audit/1.0"})
        with urllib.request.urlopen(request, timeout=120) as response:
            root = ET.fromstring(response.read())
        for node in root.findall("node"):
            nodes[int(node.attrib["id"])] = (float(node.attrib["lat"]), float(node.attrib["lon"]))
        for way in root.findall("way"):
            tags = {tag.attrib.get("k", ""): tag.attrib.get("v", "") for tag in way.findall("tag")}
            if "building" not in tags:
                continue
            refs = [int(node.attrib["ref"]) for node in way.findall("nd")]
            ways[int(way.attrib["id"])] = {"type": "way", "id": int(way.attrib["id"]), "tags": tags, "refs": refs}
        time.sleep(0.5)
    elements = []
    for way in ways.values():
        geometry = [{"lat": nodes[ref][0], "lon": nodes[ref][1]} for ref in way.pop("refs") if ref in nodes]
        if len(geometry) >= 3:
            way["geometry"] = geometry
            elements.append(way)
    return {"elements": elements}


def main() -> None:
    route = json.loads(ROUTE.read_text())
    walk_legs = [leg for leg in route["legs"] if leg["mode"] == "walk"]
    samples: list[dict[str, Any]] = []
    for leg in walk_legs:
        for index, point in enumerate(leg["coords"]):
            if index % SAMPLE_STRIDE == 0 or index == len(leg["coords"]) - 1:
                samples.append({"legId": leg["id"], "index": index, "lat": point[0], "lng": point[1], "z": point[2]})
    unique = {(round(s["lat"], 7), round(s["lng"], 7)) for s in samples}
    print(f"querying {len(unique)} unique route samples near OSM buildings", file=sys.stderr)
    points = list(unique)
    osm_elements: dict[tuple[str, int], dict[str, Any]] = {}
    endpoint_errors: list[dict[str, str]] = []
    active_endpoint: str | None = None
    for endpoint in OVERPASS_ENDPOINTS:
        try:
            # Keep each request small enough for shared Overpass instances. If an
            # endpoint fails partway through, the next endpoint is tried cleanly.
            for start in range(0, len(points), QUERY_BATCH_SIZE):
                response = osm_query(points[start:start + QUERY_BATCH_SIZE], endpoint)
                for element in response.get("elements", []):
                    key = (str(element.get("type", "way")), int(element.get("id", 0)))
                    osm_elements[key] = element
            active_endpoint = endpoint
            break
        except Exception as exc:
            endpoint_errors.append({"endpoint": endpoint, "error": str(exc)})
            print(f"endpoint failed {endpoint}: {exc}", file=sys.stderr)
    if active_endpoint is None:
        try:
            print("Overpass unavailable, using public OSM map XML tiles", file=sys.stderr)
            osm = osm_map_query(points)
            active_endpoint = OSM_MAP_ENDPOINT
        except Exception as exc:
            endpoint_errors.append({"endpoint": OSM_MAP_ENDPOINT, "error": str(exc)})
            payload = {
                "schemaVersion": "hk-route-building-audit.v1",
                "status": "unknown",
                "reason": "All public OSM endpoints failed",
                "source": {"endpoints": OVERPASS_ENDPOINTS + [OSM_MAP_ENDPOINT], "errors": endpoint_errors},
                "routeAsset": str(ROUTE.relative_to(ROOT)),
            }
            OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n")
            print(f"audit unknown: {exc}", file=sys.stderr)
            return
    else:
        osm = {"elements": list(osm_elements.values())}

    buildings = []
    for element in osm.get("elements", []):
        geometry = element.get("geometry") or []
        if len(geometry) < 3:
            continue
        ring = [[float(p["lon"]), float(p["lat"])] for p in geometry if "lon" in p and "lat" in p]
        if len(ring) >= 3:
            buildings.append({"id": element.get("id"), "tags": element.get("tags") or {}, "ring": ring})

    hits: list[dict[str, Any]] = []
    leg_context: dict[str, dict[str, Any]] = {}
    for leg in walk_legs:
        directions = leg.get("metadata", {}).get("directions", [])
        names = [name for direction in directions for name in direction.get("streetNames", [])]
        hints = sorted({name for name in names if any(token in name for token in INDOOR_HINTS)})
        leg_context[leg["id"]] = {
            "indoorOrGradeSeparatedHints": hints,
            "hasIndoorOrGradeSeparatedHint": bool(hints),
        }
    for sample in samples:
        matching = []
        for building in buildings:
            if point_in_ring(sample["lat"], sample["lng"], building["ring"]):
                matching.append({"id": building["id"], "name": building["tags"].get("name"), "building": building["tags"].get("building")})
        if matching:
            context = leg_context.get(sample["legId"], {})
            hits.append({**sample, "context": context, "buildings": matching})

    by_leg = {}
    for hit in hits:
        by_leg.setdefault(hit["legId"], 0)
        by_leg[hit["legId"]] += 1
    status = "pass" if not hits else "review"
    payload = {
        "schemaVersion": "hk-route-building-audit.v1",
        "status": status,
        "routeAsset": str(ROUTE.relative_to(ROOT)),
        "source": {"provider": "OpenStreetMap via Overpass or map XML", "endpoint": active_endpoint, "endpointCandidates": OVERPASS_ENDPOINTS + [OSM_MAP_ENDPOINT], "radiusMeters": RADIUS_M, "sampleStride": SAMPLE_STRIDE, "queryBatchSize": QUERY_BATCH_SIZE},
        "method": "Sample official CSDI walking polyline points and test point-in-polygon against nearby OSM building footprints. This is an audit flag, not a replacement route solver.",
        "summary": {"walkLegs": len(walk_legs), "samples": len(samples), "osmBuildings": len(buildings), "insideBuildingSamples": len(hits), "insideByLeg": by_leg},
        "legContext": leg_context,
        "hits": hits,
        "limitations": [
            "OSM building coverage and indoor access tags are incomplete.",
            "A hit can represent a mapped indoor passage or grade-separated connection. Legs with indoorOrGradeSeparatedHints are expected to overlap some building footprints and still require visual review.",
            "No public API key is used. Public OSM responses are stored locally as an audit result only.",
        ],
    }
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n")
    print(f"audit {status}: {len(hits)} sampled points inside {len(buildings)} nearby OSM buildings")


if __name__ == "__main__":
    main()
