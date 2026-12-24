#!/usr/bin/env python3
"""Retint the shared HK landmark GLB in Blender for the midnight-blue web palette.

This keeps the geometry and node count stable while moving the former burgundy
accent to a cool midnight-blue metal that reads consistently in Blender,
Unreal imports, and the Three.js runtime.
"""
from pathlib import Path
import bpy

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "hk-landmarks.glb"
OUTPUT = ROOT / "assets" / "hk-landmarks.blender.glb"
UE_OUTPUT = ROOT / "unreal" / "ChristmasEveRoute" / "Content" / "Landmarks" / "HKLandmarks_Source.blender.glb"

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(SOURCE))

for material in bpy.data.materials:
    if material.name.lower() in {"burgundy", "midnightblue"}:
        material.name = "MidnightBlue"
        material.diffuse_color = (0.055, 0.18, 0.30, 1.0)
        material.metallic = 0.58
        material.roughness = 0.30
        if material.use_nodes:
            nodes = material.node_tree.nodes
            principled = next((node for node in nodes if node.type == "BSDF_PRINCIPLED"), None)
            if principled:
                principled.inputs["Base Color"].default_value = (0.055, 0.18, 0.30, 1.0)
                principled.inputs["Metallic"].default_value = 0.58
                principled.inputs["Roughness"].default_value = 0.30

for obj in bpy.context.scene.objects:
    if obj.type == "MESH":
        for poly in obj.data.polygons:
            poly.use_smooth = True
        obj.data.set_sharp_from_angle(angle=0.785398) if hasattr(obj.data, "set_sharp_from_angle") else None

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=str(OUTPUT),
    export_format="GLB",
    export_materials="EXPORT",
    export_apply=True,
    export_yup=True,
    export_keep_originals=False,
)
UE_OUTPUT.parent.mkdir(parents=True, exist_ok=True)
UE_OUTPUT.write_bytes(OUTPUT.read_bytes())
print(f"BLENDER_RETINT_OK materials={[m.name for m in bpy.data.materials]} output={OUTPUT}")
