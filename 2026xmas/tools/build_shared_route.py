#!/usr/bin/env python3
"""Build the shared Hong Kong pedestrian route asset from the official HKMapService network.

The CSDI/HKMapService PedRoute solver is public and does not require an API key.
It returns WGS84 polyline paths with Z elevation and M distance measures.  This
script preserves the 3D path in a compact local JSON asset consumed by both the
browser and Unreal build steps.  It deliberately fails closed when the official
network cannot resolve a segment rather than drawing a misleading straight line.
"""
from __future__ import annotations

import argparse
import csv
import io
import json
import math
import sys
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "hk-route.json"
ENDPOINT = "https://mapapi.hkmapservice.gov.hk/PedRoute/NAServer/route/solve"
TRAVEL_MODE = "3"  # Recommended Path, official HKMapService pedestrian network
DIRECTIONS_LANGUAGE = "zh-HK"
MTR_SOURCE_URL = "https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv"

# Existing itinerary anchors, in [latitude, longitude] for the authoring side.
ANCHORS: dict[str, dict[str, Any]] = {
    "airside": {"name": "Airside 啟德", "lat": 22.3298, "lng": 114.1985},
    "kaitak_station": {"name": "啟德站", "lat": 22.3286, "lng": 114.1943},
    "exhibition_station": {"name": "會展站", "lat": 22.2822, "lng": 114.1753},
    "leetung": {"name": "利東街 灣仔", "lat": 22.2743, "lng": 114.1722},
    "lee_gardens": {"name": "利園區 銅鑼灣", "lat": 22.2786, "lng": 114.1847},
    "causeway_bay_station": {"name": "銅鑼灣站", "lat": 22.2802, "lng": 114.1849},
    "central_station": {"name": "中環站", "lat": 22.2819, "lng": 114.1582},
    "fumi": {"name": "FUMI Izakaya 蘭桂坊", "lat": 22.2809, "lng": 114.1556},
    "wan_chai_station": {"name": "灣仔站", "lat": 22.2771, "lng": 114.1732},
    "statue_square": {"name": "皇后像廣場 中環", "lat": 22.2823, "lng": 114.1602},
}


# MTR station coordinates are the existing route anchors.  The official CSV is
# fetched during build to validate line/station codes and sequence numbers.
MTR_STATIONS = {
    "KAT": {"id": "kaitak_station", "nameZh": "啟德", "nameEn": "Kai Tak", "line": "TML", "lat": 22.3286, "lng": 114.1943, "z": -12.0},
    "SUW": {"id": "sung_wong_toi_station", "nameZh": "宋皇臺", "nameEn": "Sung Wong Toi", "line": "TML", "lat": 22.3258, "lng": 114.1914, "z": -12.0},
    "TKW": {"id": "to_kwa_wan_station", "nameZh": "土瓜灣", "nameEn": "To Kwa Wan", "line": "TML", "lat": 22.3172, "lng": 114.1878, "z": -12.0},
    "HOM": {"id": "ho_man_tin_station", "nameZh": "何文田", "nameEn": "Ho Man Tin", "line": "TML", "lat": 22.3092, "lng": 114.1831, "z": -12.0},
    "HUH": {"id": "hung_hom_station", "nameZh": "紅磡", "nameEn": "Hung Hom", "line": "TML/EAL", "lat": 22.3031, "lng": 114.1815, "z": -12.0},
    "EXC": {"id": "exhibition_station", "nameZh": "會展", "nameEn": "Exhibition Centre", "line": "EAL", "lat": 22.2822, "lng": 114.1753, "z": -15.0},
    "CAB": {"id": "causeway_bay_station", "nameZh": "銅鑼灣", "nameEn": "Causeway Bay", "line": "ISL", "lat": 22.2802, "lng": 114.1849, "z": -18.0},
    "WAC": {"id": "wan_chai_station", "nameZh": "灣仔", "nameEn": "Wan Chai", "line": "ISL", "lat": 22.2771, "lng": 114.1732, "z": -18.0},
    "ADM": {"id": "admiralty_station", "nameZh": "金鐘", "nameEn": "Admiralty", "line": "ISL", "lat": 22.2788, "lng": 114.1646, "z": -18.0},
    "CEN": {"id": "central_station", "nameZh": "中環", "nameEn": "Central", "line": "ISL", "lat": 22.2819, "lng": 114.1582, "z": -18.0},
}
MTR_RUNS = [
    ("mtr_tml_kai_tak_to_hung_hom", 2, "TML", ["KAT", "SUW", "TKW", "HOM", "HUH"]),
    ("mtr_eal_hung_hom_to_exhibition", 2, "EAL", ["HUH", "EXC"]),
    ("mtr_isl_causeway_bay_to_central", 5, "ISL", ["CAB", "WAC", "ADM", "CEN"]),
    ("mtr_isl_central_to_wan_chai", 7, "ISL", ["CEN", "ADM", "WAC"]),
    ("mtr_isl_wan_chai_to_central", 8, "ISL", ["WAC", "ADM", "CEN"]),
]

SEGMENTS = [
    ("walk_airside_to_kaitak", "airside", "kaitak_station", "walk"),
    ("walk_exhibition_to_leetung", "exhibition_station", "leetung", "walk"),
    ("walk_leetung_to_lee_gardens", "leetung", "lee_gardens", "walk"),
    ("walk_lee_gardens_to_causeway_bay", "lee_gardens", "causeway_bay_station", "walk"),
    ("walk_central_to_fumi", "central_station", "fumi", "walk"),
    ("walk_fumi_to_central", "fumi", "central_station", "walk"),
    ("walk_wan_chai_to_leetung", "wan_chai_station", "leetung", "walk"),
    ("walk_leetung_to_wan_chai", "leetung", "wan_chai_station", "walk"),
    ("walk_central_to_statue_square", "central_station", "statue_square", "walk"),
]


def request_json(url: str, timeout: float = 45.0) -> dict[str, Any]:
    request = urllib.request.Request(
        url,
        headers={
            "Accept": "application/json",
            "User-Agent": "2026xmas-route-builder/1.0 (local build)",
        },
    )
    with urllib.request.urlopen(request, timeout=timeout) as response:
        if response.status != 200:
            raise RuntimeError(f"official route service returned HTTP {response.status}")
        return json.load(response)


def make_stops(start: dict[str, Any], end: dict[str, Any]) -> str:
    payload = {
        "features": [
            {
                "attributes": {"Name": start["name"]},
                "geometry": {
                    "spatialReference": {"latestWkid": 4326},
                    "x": start["lng"],
                    "y": start["lat"],
                    "z": 0,
                },
            },
            {
                "attributes": {"Name": end["name"]},
                "geometry": {
                    "spatialReference": {"latestWkid": 4326},
                    "x": end["lng"],
                    "y": end["lat"],
                    "z": 0,
                },
            },
        ]
    }
    return json.dumps(payload, ensure_ascii=False, separators=(",", ":"))


def fetch_segment(start: dict[str, Any], end: dict[str, Any]) -> dict[str, Any]:
    params = {
        "stops": make_stops(start, end),
        "travelMode": TRAVEL_MODE,
        "directionsLanguage": DIRECTIONS_LANGUAGE,
        "outSR": "4326",
        "returnZ": "true",
        "f": "json",
    }
    url = f"{ENDPOINT}?{urllib.parse.urlencode(params)}"
    last_error: Exception | None = None
    for attempt in range(3):
        try:
            data = request_json(url)
            routes = data.get("routes", {})
            features = routes.get("features") or []
            if not features:
                raise RuntimeError(f"no official pedestrian route: {data.get('messages') or data}")
            path = (features[0].get("geometry") or {}).get("paths") or []
            if not path or not path[0]:
                raise RuntimeError("official pedestrian route returned an empty path")
            raw_points = path[0]
            coordinates: list[list[float]] = []
            measures: list[float | None] = []
            for point in raw_points:
                if len(point) < 2:
                    continue
                lng, lat = float(point[0]), float(point[1])
                z = float(point[2]) if len(point) >= 3 and point[2] is not None else 0.0
                m = float(point[3]) if len(point) >= 4 and point[3] is not None else None
                coordinates.append([lng, lat, z])
                measures.append(m)
            if len(coordinates) < 2:
                raise RuntimeError("official pedestrian route returned fewer than two usable points")
            attrs = features[0].get("attributes") or {}
            directions = data.get("directions") or []
            direction_features = directions[0].get("features", []) if directions else []
            return {
                "geometry": {"type": "LineString", "coordinates": coordinates},
                "measuresMeters": measures,
                "lengthMeters": float(attrs.get("Total_Length") or attrs.get("Shape_Length") or 0),
                "durationSeconds": float((directions[0].get("summary") or {}).get("totalTime") or 0) if directions else 0,
                "networkRouteName": attrs.get("Name"),
                "directions": [
                    {
                        "text": (item.get("attributes") or {}).get("text"),
                        "lengthMeters": float((item.get("attributes") or {}).get("length") or 0),
                        "timeSeconds": float((item.get("attributes") or {}).get("time") or 0),
                        "maneuverType": (item.get("attributes") or {}).get("maneuverType"),
                        "streetNames": [s.get("string") for s in item.get("strings", []) if s.get("string")],
                    }
                    for item in direction_features
                ],
                "serviceMessages": data.get("messages", []),
                "requestID": data.get("requestID"),
                "checksum": data.get("checksum"),
                "sourceURL": url,
            }
        except Exception as exc:  # noqa: PERF203
            last_error = exc
            if attempt < 2:
                time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"route fetch failed for {start['name']} -> {end['name']}: {last_error}")


def distance_meters(a: list[float], b: list[float]) -> float:
    lat = math.radians((a[1] + b[1]) * 0.5)
    dx = (b[0] - a[0]) * 111_320.0 * math.cos(lat)
    dy = (b[1] - a[1]) * 111_320.0
    return math.hypot(dx, dy)


def validate_segment(segment: dict[str, Any], start: dict[str, Any], end: dict[str, Any]) -> list[str]:
    errors: list[str] = []
    coords = segment["geometry"]["coordinates"]
    if len(coords) < 2:
        errors.append("fewer than two coordinates")
    if coords:
        if distance_meters(coords[0], [start["lng"], start["lat"], 0]) > 100:
            errors.append("route start is more than 100m from requested anchor")
        if distance_meters(coords[-1], [end["lng"], end["lat"], 0]) > 100:
            errors.append("route end is more than 100m from requested anchor")
    previous = None
    for index, point in enumerate(coords):
        lng, lat, z = point
        if not (113.7 <= lng <= 114.6 and 22.0 <= lat <= 22.6):
            errors.append(f"point {index} is outside Hong Kong bounds")
        if not math.isfinite(z) or z < -50 or z > 500:
            errors.append(f"point {index} has implausible Z={z}")
        if previous is not None and distance_meters(previous, point) > 250:
            errors.append(f"point {index} has a >250m jump")
        previous = point
    if segment["lengthMeters"] <= 0:
        errors.append("non-positive route length")
    return errors


def fetch_mtr_rows() -> dict[tuple[str, str], dict[str, str]]:
    request = urllib.request.Request(MTR_SOURCE_URL, headers={"Accept": "text/csv", "User-Agent": "2026xmas-route-builder/1.0 (local build)"})
    with urllib.request.urlopen(request, timeout=45) as response:
        text = response.read().decode("utf-8-sig")
    rows = list(csv.DictReader(io.StringIO(text)))
    return {(row["Line Code"], row["Station Code"]): row for row in rows}


def build_mtr_legs() -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    rows = fetch_mtr_rows()
    legs: list[dict[str, Any]] = []
    checks: list[dict[str, Any]] = []
    for run_id, step_id, line_code, station_codes in MTR_RUNS:
        station_rows = []
        missing = []
        sequence_numbers = []
        for code in station_codes:
            # Hung Hom appears on both TML and EAL.  Each run validates against
            # its own official line code.
            row = rows.get((line_code, code))
            if not row:
                missing.append(f"{line_code}:{code}")
                continue
            station_rows.append({
                "code": code,
                "lineCode": line_code,
                "stationId": row.get("Station ID"),
                "nameZh": row.get("Chinese Name"),
                "nameEn": row.get("English Name"),
                "officialSequence": int(float(row.get("Sequence", "0"))),
            })
            sequence_numbers.append(int(float(row.get("Sequence", "0"))))
        errors = []
        if missing:
            errors.append("missing official station rows: " + ", ".join(missing))
        # For a directional run, the station sequence is expected to move one
        # stop at a time in the official direction.  EAL/ISL runs are authored
        # in reverse order where required, so accept monotonic either direction.
        if sequence_numbers and any(abs(b - a) != 1 for a, b in zip(sequence_numbers, sequence_numbers[1:])):
            errors.append(f"non-adjacent official station sequence: {sequence_numbers}")
        checks.append({"id": run_id, "lineCode": line_code, "stations": station_codes, "errors": errors})
        if errors:
            raise RuntimeError(f"MTR metadata sanity check failed for {run_id}: {'; '.join(errors)}")
        coords = []
        for index, code in enumerate(station_codes):
            station = MTR_STATIONS[code]
            coords.append([station["lat"], station["lng"], station["z"]])
            # Explicitly mark the cross-harbour EAL section as a cinematic
            # schematic waypoint below Victoria Harbour.
            if run_id == "mtr_eal_hung_hom_to_exhibition" and index == 0:
                coords.append([22.2920, 114.1782, -42.0])
        horizontal_distance = sum(
            distance_meters([a[1], a[0], a[2]], [b[1], b[0], b[2]])
            for a, b in zip(coords, coords[1:])
        )
        legs.append({
            "id": run_id,
            "stepId": step_id,
            "mode": "mtr",
            "routeType": "mtr-schematic-undersea",
            "from": MTR_STATIONS[station_codes[0]]["id"],
            "to": MTR_STATIONS[station_codes[-1]]["id"],
            "source": "mtr-open-data-csv",
            "coords": coords,
            "distanceM": round(horizontal_distance, 1),
            "durationSec": round(max(90.0, (len(station_codes) - 1) * 110.0), 1),
            "stations": station_rows,
            "metadata": {
                "lineCode": line_code,
                "stationSequence": station_codes,
                "officialSourceURL": MTR_SOURCE_URL,
                "zIsSchematic": True,
                "distanceIsSchematic": True,
                "routeNote": "Underground/under-harbour route shown as cinematic schematic. Station order is official.",
                "transfer": "Hung Hom interchange" if run_id.startswith("mtr_eal") else None,
            },
        })
    return legs, checks


def build() -> dict[str, Any]:
    generated_at = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    result_segments: list[dict[str, Any]] = []
    validation: list[dict[str, Any]] = []
    for segment_id, start_id, end_id, mode in SEGMENTS:
        start, end = ANCHORS[start_id], ANCHORS[end_id]
        print(f"Fetching {segment_id}: {start['name']} -> {end['name']}", file=sys.stderr)
        resolved = fetch_segment(start, end)
        errors = validate_segment(resolved, start, end)
        validation.append({"segmentId": segment_id, "errors": errors})
        if errors:
            raise RuntimeError(f"geometry sanity check failed for {segment_id}: {'; '.join(errors)}")
        result_segments.append(
            {
                "id": segment_id,
                "mode": mode,
                "from": start_id,
                "to": end_id,
                "routeSource": "HKMapService PedRoute / CSDI official pedestrian network",
                "fallback": None,
                **resolved,
            }
        )
    # Public shared schema uses [latitude, longitude, elevationMeters] because the
    # existing 2026xmas authoring code stores places in that order.  Preserve the
    # official native [longitude, latitude, z] geometry inside each leg metadata.
    places = {
        key: {
            "id": key,
            "name": value["name"],
            "coords": [value["lat"], value["lng"], 0.0],
            "crs": "EPSG:4326",
        }
        for key, value in ANCHORS.items()
    }
    legs = []
    for segment in result_segments:
        coords = [[point[1], point[0], point[2]] for point in segment["geometry"]["coordinates"]]
        legs.append({
            "id": segment["id"],
            "stepId": None,
            "mode": segment["mode"],
            "routeType": "official-pedestrian-network",
            "from": segment["from"],
            "to": segment["to"],
            "source": "csdi-pedroute",
            "coords": coords,
            "distanceM": segment["lengthMeters"],
            "durationSec": segment["durationSeconds"],
            "metadata": {
                "networkRouteName": segment["networkRouteName"],
                "measuresMeters": segment["measuresMeters"],
                "directions": segment["directions"],
                "serviceMessages": segment["serviceMessages"],
                "requestID": segment["requestID"],
                "checksum": segment["checksum"],
                "sourceURL": segment["sourceURL"],
                "nativeCoordinateOrder": "[longitude, latitude, elevationMeters, measureMeters]",
                "fallback": segment["fallback"],
            },
        })
    mtr_legs, mtr_checks = build_mtr_legs()
    legs.extend(mtr_legs)
    return {
        "schemaVersion": "hk-route.v1",
        "generatedAt": generated_at,
        "coordinateReferenceSystem": "EPSG:4326 / WGS84",
        "coordinateOrder": "[latitude, longitude, elevationMeters]",
        "sources": [{
            "id": "csdi-pedroute",
            "provider": "Hong Kong Map Service PedRoute",
            "catalog": "CSDI official pedestrian network",
            "endpoint": ENDPOINT,
            "travelMode": TRAVEL_MODE,
            "travelModeName": "Recommended Path",
            "directionsLanguage": DIRECTIONS_LANGUAGE,
            "apiKeyRequired": False,
            "downloadedLocally": True,
            "routePolicy": "Official pedestrian network first. No straight-line geometry is generated.",
        }, {
            "id": "mtr-open-data-csv",
            "provider": "MTR Corporation Open Data",
            "catalog": "MTR lines and stations CSV",
            "endpoint": MTR_SOURCE_URL,
            "apiKeyRequired": False,
            "downloadedLocally": True,
            "routePolicy": "Official station order. Underground and under-harbour geometry is explicitly schematic.",
        }],
        "places": places,
        "legs": legs,
        "walkSegments": [leg["id"] for leg in legs if leg["mode"] == "walk"],
        "mtrSegments": [leg["id"] for leg in legs if leg["mode"] == "mtr"],
        "mtrValidation": mtr_checks,
        "validation": {
            "checks": [
                "coordinates are WGS84 longitude/latitude with official Z elevation",
                "route endpoints stay within 100m of requested anchors",
                "no consecutive coordinate jump exceeds 250m",
                "Hong Kong geographic bounds",
                "positive official route length",
            ],
            "results": validation,
            "allPassed": all(not item["errors"] for item in validation),
        },
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=OUT)
    args = parser.parse_args()
    payload = build()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    total = sum(leg["distanceM"] or 0 for leg in payload["legs"] if leg["mode"] == "walk")
    print(f"wrote {args.output} ({len(payload['walkSegments'])} official pedestrian + {len(payload['mtrSegments'])} MTR schematic legs, {total:.1f}m pedestrian)")


if __name__ == "__main__":
    main()
