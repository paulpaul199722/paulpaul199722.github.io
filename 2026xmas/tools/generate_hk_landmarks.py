#!/usr/bin/env python3
"""Generate compact, stylised Hong Kong landmark glTF assets.

The meshes are intentionally authored as a small procedural kit so the same
source can be imported into Unreal for desktop renders and loaded by the web
Three.js layer as a mobile-safe fallback.
"""

from __future__ import annotations

import json
import math
import struct
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
WEB_OUT = ROOT / "assets" / "hk-landmarks.glb"
UE_OUT = ROOT / "unreal" / "ChristmasEveRoute" / "Content" / "Landmarks" / "HKLandmarks_Source.glb"
METERS_PER_LAT = 111320.0
ORIGIN = (22.2817, 114.1602)

MATERIALS = [
    ("Brass", (0.902, 0.773, 0.522, 1.0), (0.0, 0.0, 0.0), 0.72, 0.28),
    ("MidnightBlue", (0.055, 0.18, 0.30, 1.0), (0.01, 0.04, 0.08), 0.58, 0.30),
    ("WarmGlow", (1.0, 0.78, 0.34, 1.0), (1.0, 0.42, 0.05), 0.32, 0.08),
    ("HarbourBlue", (0.12, 0.33, 0.50, 1.0), (0.02, 0.06, 0.12), 0.42, 0.18),
    ("NightGlass", (0.08, 0.16, 0.24, 1.0), (0.01, 0.04, 0.08), 0.2, 0.64),
    ("Evergreen", (0.08, 0.31, 0.20, 1.0), (0.01, 0.08, 0.03), 0.84, 0.04),
    ("Concrete", (0.56, 0.63, 0.70, 1.0), (0.0, 0.0, 0.0), 0.9, 0.02),
    ("Snow", (0.86, 0.93, 0.96, 1.0), (0.08, 0.14, 0.18), 0.58, 0.02),
]


def local_position(lat: float, lng: float) -> tuple[float, float, float]:
    cos_lat = math.cos(math.radians((lat + ORIGIN[0]) * 0.5))
    return ((lng - ORIGIN[1]) * METERS_PER_LAT * cos_lat, 0.0, (lat - ORIGIN[0]) * METERS_PER_LAT)


def box(cx: float, cy: float, cz: float, sx: float, sy: float, sz: float, material: int):
    x0, x1 = cx - sx / 2, cx + sx / 2
    y0, y1 = cy - sy / 2, cy + sy / 2
    z0, z1 = cz - sz / 2, cz + sz / 2
    faces = [
        ((0, 0, -1), [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0)]),
        ((0, 0, 1), [(x1, y0, z1), (x0, y0, z1), (x0, y1, z1), (x1, y1, z1)]),
        ((-1, 0, 0), [(x0, y0, z1), (x0, y0, z0), (x0, y1, z0), (x0, y1, z1)]),
        ((1, 0, 0), [(x1, y0, z0), (x1, y0, z1), (x1, y1, z1), (x1, y1, z0)]),
        ((0, -1, 0), [(x0, y0, z1), (x1, y0, z1), (x1, y0, z0), (x0, y0, z0)]),
        ((0, 1, 0), [(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)]),
    ]
    positions, normals, indices = [], [], []
    for normal, verts in faces:
        base = len(positions) // 3
        for v in verts:
            positions.extend(v)
            normals.extend(normal)
        indices.extend((base, base + 1, base + 2, base, base + 2, base + 3))
    return positions, normals, indices, material


def cylinder(cx: float, cy: float, cz: float, radius: float, height: float, sides: int, material: int):
    positions, normals, indices = [], [], []
    y0, y1 = cy - height / 2, cy + height / 2
    for cap_y, normal_y in ((y0, -1.0), (y1, 1.0)):
        center = len(positions) // 3
        positions.extend((cx, cap_y, cz))
        normals.extend((0.0, normal_y, 0.0))
        for i in range(sides):
            a = (i / sides) * math.tau
            positions.extend((cx + math.cos(a) * radius, cap_y, cz + math.sin(a) * radius))
            normals.extend((0.0, normal_y, 0.0))
        for i in range(sides):
            a = center + 1 + i
            b = center + 1 + ((i + 1) % sides)
            indices.extend((center, b, a) if normal_y < 0 else (center, a, b))
    side_base = len(positions) // 3
    for i in range(sides):
        a = (i / sides) * math.tau
        x, z = math.cos(a) * radius, math.sin(a) * radius
        positions.extend((cx + x, y0, cz + z, cx + x, y1, cz + z))
        normals.extend((math.cos(a), 0.0, math.sin(a), math.cos(a), 0.0, math.sin(a)))
    for i in range(sides):
        a = side_base + i * 2
        b = side_base + ((i + 1) % sides) * 2
        indices.extend((a, b, a + 1, b, b + 1, a + 1))
    return positions, normals, indices, material


def cone(cx: float, cy: float, cz: float, radius: float, height: float, sides: int, material: int):
    positions, normals, indices = [], [], []
    y0, y1 = cy - height / 2, cy + height / 2
    center = len(positions) // 3
    positions.extend((cx, y0, cz))
    normals.extend((0.0, -1.0, 0.0))
    for i in range(sides):
        a = (i / sides) * math.tau
        positions.extend((cx + math.cos(a) * radius, y0, cz + math.sin(a) * radius))
        normals.extend((0.0, -1.0, 0.0))
    for i in range(sides):
        a = center + 1 + i
        b = center + 1 + ((i + 1) % sides)
        indices.extend((center, a, b))
    apex = len(positions) // 3
    positions.extend((cx, y1, cz))
    normals.extend((0.0, 1.0, 0.0))
    slope = radius / height
    for i in range(sides):
        a = (i / sides) * math.tau
        nx, nz = math.cos(a), math.sin(a)
        positions.extend((cx + nx * radius, y0, cz + nz * radius))
        normal = (nx, slope, nz)
        length = math.sqrt(sum(x * x for x in normal))
        normals.extend(tuple(x / length for x in normal))
    for i in range(sides):
        a = apex + 1 + i
        b = apex + 1 + ((i + 1) % sides)
        indices.extend((apex, b, a))
    return positions, normals, indices, material


def landmark(name: str, lat: float, lng: float, parts):
    return {"name": name, "translation": local_position(lat, lng), "parts": parts}


def build_landmarks():
    return [
        landmark(
            "KaiTak_Airside",
            22.3298,
            114.1985,
            [
                box(0, 2, 0, 34, 4, 24, 6),
                box(0, 7, 0, 26, 6, 18, 4),
                box(0, 11, -2, 18, 2, 15, 0),
                cylinder(0, 13, 0, 3.4, 7, 12, 1),
                cone(0, 18, 0, 4.2, 5, 8, 0),
                box(-11, 8, 9.2, 7, 0.45, 0.2, 2),
                box(-3, 8, 9.2, 7, 0.45, 0.2, 2),
                box(5, 8, 9.2, 7, 0.45, 0.2, 2),
            ],
        ),
        landmark(
            "Victoria_Harbour",
            22.2960,
            114.1750,
            [
                box(0, -0.6, 0, 44, 1.2, 25, 3),
                box(-12, 8, -2, 6, 16, 6, 4),
                box(-3, 13, 0, 8, 26, 8, 4),
                box(7, 10, 2, 7, 20, 7, 4),
                box(15, 6, 1, 5, 12, 5, 4),
                box(0, 1.4, -9, 20, 1, 4, 0),
                cone(0, 5.5, -9, 2.2, 8, 8, 2),
            ],
        ),
        landmark(
            "WanChai_LeeTung",
            22.2743,
            114.1722,
            [
                box(0, 1.5, 0, 23, 3, 15, 1),
                box(-8, 7, 0, 3, 12, 3, 4),
                box(8, 7, 0, 3, 12, 3, 4),
                box(0, 12, 0, 20, 1.2, 2, 0),
                cylinder(-6, 10, 0, 0.34, 4, 10, 2),
                cylinder(0, 10, 0, 0.34, 4, 10, 2),
                cylinder(6, 10, 0, 0.34, 4, 10, 2),
                box(0, 5, 6.2, 17, 7, 0.35, 5),
            ],
        ),
        landmark(
            "Central_StatueSquare",
            22.2817,
            114.1602,
            [
                box(0, 0.6, 0, 32, 1.2, 24, 6),
                box(-10, 8, -1, 6, 16, 6, 4),
                box(-2, 13, 1, 7, 26, 7, 4),
                box(8, 10, 0, 6, 20, 6, 4),
                cylinder(0, 2.2, 0, 2.0, 3.2, 12, 1),
                cone(0, 5.4, 0, 8.2, 5.5, 18, 5),
                cone(0, 9.2, 0, 6.1, 4.4, 18, 5),
                cone(0, 12.5, 0, 4.2, 3.6, 18, 5),
                cone(0, 15.2, 0, 2.4, 3.0, 18, 5),
                cylinder(0, 18.0, 0, 0.28, 2.2, 8, 0),
                cone(0, 19.6, 0, 1.35, 2.4, 6, 0),
            ],
        ),
    ]


def add_accessor(gltf, blob: bytearray, values, component_type: int, count: int, type_name: str, target: int, minimum=None, maximum=None):
    while len(blob) % 4:
        blob.append(0)
    offset = len(blob)
    if component_type == 5126:
        blob.extend(struct.pack(f"<{len(values)}f", *values))
        item_size = 4
    elif component_type == 5125:
        blob.extend(struct.pack(f"<{len(values)}I", *values))
        item_size = 4
    else:
        raise ValueError(component_type)
    view = {"buffer": 0, "byteOffset": offset, "byteLength": len(values) * item_size, "target": target}
    view_index = len(gltf["bufferViews"])
    gltf["bufferViews"].append(view)
    accessor = {"bufferView": view_index, "componentType": component_type, "count": count, "type": type_name}
    if minimum is not None:
        accessor["min"] = minimum
    if maximum is not None:
        accessor["max"] = maximum
    accessor_index = len(gltf["accessors"])
    gltf["accessors"].append(accessor)
    return accessor_index


def write_glb(path: Path):
    gltf = {
        "asset": {"version": "2.0", "generator": "2026xmas procedural Hong Kong landmarks"},
        "scene": 0,
        "scenes": [{"name": "ChristmasEveRoute", "nodes": []}],
        "nodes": [],
        "meshes": [],
        "materials": [],
        "accessors": [],
        "bufferViews": [],
        "buffers": [],
    }
    for name, color, emissive, roughness, metallic in MATERIALS:
        gltf["materials"].append(
            {
                "name": name,
                "pbrMetallicRoughness": {
                    "baseColorFactor": list(color),
                    "metallicFactor": metallic,
                    "roughnessFactor": roughness,
                },
                "emissiveFactor": list(emissive),
            }
        )

    blob = bytearray()
    for item in build_landmarks():
        primitives = []
        for positions, normals, indices, material in item["parts"]:
            min_pos = [min(positions[i::3]) for i in range(3)]
            max_pos = [max(positions[i::3]) for i in range(3)]
            position_accessor = add_accessor(gltf, blob, positions, 5126, len(positions) // 3, "VEC3", 34962, min_pos, max_pos)
            normal_accessor = add_accessor(gltf, blob, normals, 5126, len(normals) // 3, "VEC3", 34962)
            index_accessor = add_accessor(gltf, blob, indices, 5125, len(indices), "SCALAR", 34963, [min(indices)], [max(indices)])
            primitives.append({"attributes": {"POSITION": position_accessor, "NORMAL": normal_accessor}, "indices": index_accessor, "material": material})
        mesh_index = len(gltf["meshes"])
        gltf["meshes"].append({"name": item["name"], "primitives": primitives})
        node_index = len(gltf["nodes"])
        gltf["nodes"].append({"name": item["name"], "mesh": mesh_index, "translation": list(item["translation"])})
        gltf["scenes"][0]["nodes"].append(node_index)

    while len(blob) % 4:
        blob.append(0)
    gltf["buffers"].append({"byteLength": len(blob)})
    json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(json_bytes) % 4:
        json_bytes += b" "
    header = struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(json_bytes) + 8 + len(blob))
    chunks = struct.pack("<II", len(json_bytes), 0x4E4F534A) + json_bytes
    chunks += struct.pack("<II", len(blob), 0x004E4942) + blob
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(header + chunks)


if __name__ == "__main__":
    write_glb(WEB_OUT)
    write_glb(UE_OUT)
    print(f"wrote {WEB_OUT} and {UE_OUT}")
